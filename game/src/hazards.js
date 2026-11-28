// Gobble Dash II — the Field: hazards, pickups and stages.
// One clear job: everything Toby runs through. It spawns the fences, beams,
// spinning knives, ovens, falling knives and rolling pumpkins, the corn
// arcs, golden corn, golden feathers and haystacks, moves the world, checks
// every collision and keeps the run's distance, score and combo.

import {
  VIEW_W,
  VIEW_H,
  FLOOR_Y,
  STAGES,
  ESCAPE_M,
  POINTS_PER_M,
  CORN_POINTS,
  GOLD_CORN_POINTS,
  FEATHER_POINTS,
  HIDE_POINTS,
  COMBO_WINDOW_MS,
  COMBO_MAX,
  PALETTE,
} from './tuning.js';

function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const HAZARD_SETS = {
  farmyard: ['fence', 'fence', 'beam', 'beam'],
  barnyard: ['fence', 'beam', 'knife', 'knife', 'fence'],
  kitchen: ['oven', 'knife', 'oven', 'dropknife', 'beam', 'fence'],
  forest: ['pumpkin', 'pumpkin', 'knife', 'dropknife', 'oven', 'fence', 'beam'],
};

export class Field {
  constructor(seed) {
    this.rng = mulberry32(seed);
    this.seed = seed;
    this.reset(seed);
  }

  reset(seed) {
    this.rng = mulberry32(seed);
    this.seed = seed;
    this.distance = 0;
    this.score = 0;
    this.combo = 1;
    this.comboT = 0;
    this.stageIdx = 0;
    this.speed = STAGES[0].speed;
    this.obstacles = [];
    this.pickups = [];
    this.haystacks = [];
    this.spawnT = 1.1;
    this.cornT = 0.7;
    this.hayT = 6;
    this.stageBanner = '';
    this.bannerT = 0;
    this.flamePhase = 0;
  }

  get stage() {
    return STAGES[this.stageIdx];
  }

  stageAt(distance) {
    let idx = 0;
    for (let i = 0; i < STAGES.length; i += 1) {
      if (distance >= STAGES[i].from) idx = i;
    }
    return idx;
  }

  pickHazard() {
    const set = HAZARD_SETS[this.stage.id];
    return set[Math.floor(this.rng() * set.length)];
  }

  layHazard(kind) {
    const x = VIEW_W + 60;
    if (kind === 'fence') {
      this.obstacles.push({ kind, x, w: 46, h: 74, y: FLOOR_Y - 74 });
    } else if (kind === 'beam') {
      this.obstacles.push({ kind, x, w: 120, h: 26, y: FLOOR_Y - 96 });
    } else if (kind === 'knife') {
      // A spinning blade on a post, high enough to slide under: its bite is
      // the top 50 px, so a standing turkey is hit and a sliding one passes.
      this.obstacles.push({ kind, x, w: 56, h: 50, y: FLOOR_Y - 120, spin: this.rng() * 6 });
    } else if (kind === 'oven') {
      this.obstacles.push({ kind, x, w: 110, h: 128, y: FLOOR_Y - 128, jet: 0 });
    } else if (kind === 'dropknife') {
      this.obstacles.push({ kind, x, w: 40, h: 90, y: -90, vy: 0, armed: true });
    } else if (kind === 'pumpkin') {
      this.obstacles.push({ kind, x, w: 64, h: 58, y: FLOOR_Y - 58, roll: 0 });
    }
  }

  layCornArc() {
    const baseX = VIEW_W + 80;
    const high = this.rng() > 0.5;
    for (let i = 0; i < 4; i += 1) {
      const y = high ? FLOOR_Y - 190 - Math.sin((i / 3) * Math.PI) * 60 : FLOOR_Y - 70;
      this.pickups.push({ kind: 'corn', x: baseX + i * 52, y, got: false });
    }
    if (this.rng() > 0.72) {
      this.pickups.push({ kind: 'goldcorn', x: baseX + 110, y: FLOOR_Y - 150, got: false });
    }
    if (this.rng() > 0.9) {
      this.pickups.push({ kind: 'feather', x: baseX + 60, y: FLOOR_Y - 210, got: false });
    }
  }

  layHaystack() {
    this.haystacks.push({ x: VIEW_W + 80, w: 96, h: 62, y: FLOOR_Y - 62 });
  }

  update(dt, toby, fx) {
    const events = { hit: null, corn: 0, gold: 0, feather: false, hidden: false, stageUp: null };
    this.flamePhase += dt;
    this.speed = this.stage.speed + toby.dashBoost;
    const step = (this.speed * dt) / 10;
    this.distance += step;
    this.score += POINTS_PER_M * step;
    if (this.comboT > 0) {
      this.comboT -= dt * 1000;
      if (this.comboT <= 0) this.combo = 1;
    }
    if (this.bannerT > 0) this.bannerT -= dt;

    const nextStage = this.stageAt(this.distance);
    if (nextStage !== this.stageIdx) {
      this.stageIdx = nextStage;
      this.stageBanner = this.stage.name;
      this.bannerT = 2.2;
      events.stageUp = this.stage.name;
    }

    this.spawnT -= dt;
    if (this.spawnT <= 0) {
      this.layHazard(this.pickHazard());
      const [lo, hi] = this.stage.gap;
      this.spawnT = lo + this.rng() * (hi - lo);
    }
    this.cornT -= dt;
    if (this.cornT <= 0) {
      this.layCornArc();
      this.cornT = 2.6 + this.rng() * 2.2;
    }
    this.hayT -= dt;
    if (this.hayT <= 0) {
      this.layHaystack();
      this.hayT = 9 + this.rng() * 6;
    }

    const move = this.speed * dt;
    for (const o of this.obstacles) {
      o.x -= move;
      if (o.kind === 'knife') o.spin += dt * 9;
      if (o.kind === 'pumpkin') o.roll += dt * 7;
      if (o.kind === 'oven') o.jet = Math.max(0, Math.sin(this.flamePhase * 2.2 + o.x * 0.01));
      if (o.kind === 'dropknife' && o.armed) {
        // It starts falling far ahead and lands just past Toby's nose, so a
        // player who keeps running is safe; it then sits as a blade to jump.
        if (o.x < toby.x + 460 && o.x > toby.x - 40) {
          o.vy += 2600 * dt;
          o.y += o.vy * dt;
          if (o.y > FLOOR_Y - 90) {
            o.y = FLOOR_Y - 90;
            o.armed = false;
          }
        }
      }
    }
    for (const p of this.pickups) p.x -= move;
    for (const h of this.haystacks) h.x -= move;
    this.obstacles = this.obstacles.filter((o) => o.x > -220);
    this.pickups = this.pickups.filter((p) => p.x > -80);
    this.haystacks = this.haystacks.filter((h) => h.x > -160);

    const box = toby.box();
    for (const o of this.obstacles) {
      const hit = box.x < o.x + o.w && box.x + box.w > o.x && box.y < o.y + o.h && box.y + box.h > o.y;
      if (hit && !events.hit) {
        // Toby's feet are the box bottom: if they are above the obstacle's
        // top lip he grazed it, not crashed into it.
        if (o.kind === 'oven' && toby.y < o.y + 30) {
          // Cleared the oven's lip: no hit, keep running.
        } else {
          events.hit = o.kind;
        }
        o.x = -9999;
      }
    }
    for (const p of this.pickups) {
      if (p.got) continue;
      const near = Math.abs(p.x - (toby.x + 10)) < 52 && Math.abs(p.y - (toby.y - 54)) < 62;
      if (near) {
        p.got = true;
        if (p.kind === 'corn') {
          events.corn += 1;
          if (this.comboT <= 0) this.combo = 1;
          this.score += CORN_POINTS * this.combo;
          this.combo = Math.min(COMBO_MAX, this.combo + 1);
          this.comboT = COMBO_WINDOW_MS;
        } else if (p.kind === 'goldcorn') {
          events.gold += 1;
          this.score += GOLD_CORN_POINTS;
        } else if (p.kind === 'feather') {
          events.feather = true;
          this.score += FEATHER_POINTS;
        }
      }
    }
    for (const h of this.haystacks) {
      const inside = toby.sliding && box.x < h.x + h.w && box.x + box.w > h.x;
      if (inside && !toby.hidden) {
        events.hidden = true;
        this.score += HIDE_POINTS;
        h.x = -9999;
      }
    }
    return events;
  }

  drawGround(ctx) {
    const stage = this.stage;
    ctx.fillStyle = stage.ground;
    ctx.fillRect(0, FLOOR_Y, VIEW_W, VIEW_H - FLOOR_Y);
    ctx.fillStyle = stage.groundTop;
    ctx.fillRect(0, FLOOR_Y, VIEW_W, 14);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.18)';
    for (let i = 0; i < 26; i += 1) {
      const x = ((i * 173 + this.distance * 7) % (VIEW_W + 80)) - 40;
      ctx.fillRect(x, FLOOR_Y + 26 + (i % 4) * 22, 26, 5);
    }
  }

  drawObstacle(ctx, o) {
    if (o.kind === 'fence') {
      ctx.fillStyle = '#7a4a22';
      ctx.fillRect(o.x, o.y, 10, o.h);
      ctx.fillRect(o.x + o.w - 10, o.y, 10, o.h);
      ctx.fillRect(o.x - 6, o.y + 14, o.w + 12, 9);
      ctx.fillRect(o.x - 6, o.y + 40, o.w + 12, 9);
    } else if (o.kind === 'beam') {
      ctx.fillStyle = '#5a3a1a';
      ctx.fillRect(o.x, o.y + 52, 12, 46);
      ctx.fillRect(o.x + o.w - 12, o.y + 52, 12, 46);
      ctx.fillStyle = '#8a5a2b';
      ctx.fillRect(o.x - 8, o.y, o.w + 16, 26);
      ctx.fillStyle = '#ffd94a';
      ctx.fillRect(o.x - 8, o.y + 10, o.w + 16, 5);
    } else if (o.kind === 'knife') {
      ctx.save();
      ctx.translate(o.x + o.w / 2, o.y + o.h / 2);
      ctx.rotate(o.spin);
      ctx.fillStyle = PALETTE.knifeBlade;
      ctx.beginPath();
      ctx.moveTo(-26, 0);
      ctx.lineTo(26, -12);
      ctx.lineTo(30, 0);
      ctx.lineTo(26, 12);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = PALETTE.knifeHandle;
      ctx.fillRect(-34, -6, 14, 12);
      ctx.restore();
      ctx.fillStyle = '#5a3a1a';
      ctx.fillRect(o.x + o.w / 2 - 4, o.y + o.h, 8, FLOOR_Y - (o.y + o.h));
    } else if (o.kind === 'oven') {
      ctx.fillStyle = PALETTE.ovenBody;
      ctx.beginPath();
      ctx.roundRect(o.x, o.y, o.w, o.h, 8);
      ctx.fill();
      ctx.fillStyle = '#2a2a32';
      ctx.fillRect(o.x + 8, o.y + 8, o.w - 16, 20);
      ctx.fillStyle = PALETTE.ovenFire;
      const flick = 0.7 + Math.sin(this.flamePhase * 9 + o.x) * 0.3;
      ctx.globalAlpha = flick;
      ctx.beginPath();
      ctx.ellipse(o.x + o.w / 2, o.y + 66, 30, 34, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.fillStyle = PALETTE.ovenGlow;
      ctx.beginPath();
      ctx.ellipse(o.x + o.w / 2, o.y + 66, 16, 20, 0, 0, Math.PI * 2);
      ctx.fill();
      if (o.jet > 0.6) {
        ctx.fillStyle = 'rgba(255, 123, 36, 0.85)';
        ctx.beginPath();
        ctx.moveTo(o.x + 14, o.y);
        ctx.lineTo(o.x + o.w / 2, o.y - 46 * o.jet);
        ctx.lineTo(o.x + o.w - 14, o.y);
        ctx.closePath();
        ctx.fill();
      }
      ctx.fillStyle = '#2a2a32';
      ctx.fillRect(o.x + o.w / 2 - 10, o.y - 26, 20, 26);
    } else if (o.kind === 'dropknife') {
      if (o.armed && o.y < 0) {
        ctx.fillStyle = 'rgba(255, 60, 40, 0.35)';
        ctx.beginPath();
        ctx.ellipse(o.x + o.w / 2, FLOOR_Y - 4, 34, 10, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = PALETTE.knifeBlade;
      ctx.beginPath();
      ctx.moveTo(o.x + 4, o.y);
      ctx.lineTo(o.x + o.w - 4, o.y);
      ctx.lineTo(o.x + o.w / 2, o.y + o.h);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = PALETTE.knifeHandle;
      ctx.fillRect(o.x + 6, o.y - 14, o.w - 12, 16);
    } else if (o.kind === 'pumpkin') {
      ctx.save();
      ctx.translate(o.x + o.w / 2, o.y + o.h / 2);
      ctx.rotate(o.roll);
      ctx.fillStyle = PALETTE.pumpkin;
      ctx.beginPath();
      ctx.ellipse(0, 0, 32, 28, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#c65a10';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(0, 0, 18, 26, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = PALETTE.pumpkinFace;
      ctx.beginPath();
      ctx.moveTo(-14, -8);
      ctx.lineTo(-6, -2);
      ctx.lineTo(-14, 2);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(14, -8);
      ctx.lineTo(6, -2);
      ctx.lineTo(14, 2);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-12, 10);
      ctx.lineTo(-4, 16);
      ctx.lineTo(4, 10);
      ctx.lineTo(12, 16);
      ctx.lineTo(12, 8);
      ctx.lineTo(-12, 8);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
  }

  draw(ctx) {
    for (const h of this.haystacks) {
      ctx.fillStyle = PALETTE.hay;
      ctx.beginPath();
      ctx.moveTo(h.x, h.y + h.h);
      ctx.quadraticCurveTo(h.x + h.w / 2, h.y - 26, h.x + h.w, h.y + h.h);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#c9a13e';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(h.x + 18, h.y + h.h - 8);
      ctx.quadraticCurveTo(h.x + h.w / 2, h.y + 6, h.x + h.w - 18, h.y + h.h - 8);
      ctx.stroke();
    }
    for (const p of this.pickups) {
      if (p.got) continue;
      if (p.kind === 'corn') {
        ctx.fillStyle = PALETTE.corn;
        ctx.beginPath();
        ctx.ellipse(p.x, p.y, 9, 16, 0.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#c9a13e';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(p.x - 5, p.y - 8);
        ctx.lineTo(p.x - 5, p.y + 8);
        ctx.moveTo(p.x + 3, p.y - 8);
        ctx.lineTo(p.x + 3, p.y + 8);
        ctx.stroke();
      } else if (p.kind === 'goldcorn') {
        ctx.fillStyle = PALETTE.goldCorn;
        ctx.beginPath();
        ctx.ellipse(p.x, p.y, 12, 20, 0.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(255, 223, 120, 0.5)';
        ctx.beginPath();
        ctx.ellipse(p.x, p.y, 18, 26, 0.2, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.kind === 'feather') {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(Math.sin(this.flamePhase * 3) * 0.25);
        ctx.fillStyle = PALETTE.featherGold;
        ctx.beginPath();
        ctx.ellipse(0, 0, 9, 24, 0.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#c9a13e';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, -22);
        ctx.lineTo(0, 22);
        ctx.stroke();
        ctx.restore();
      }
    }
    for (const o of this.obstacles) this.drawObstacle(ctx, o);
  }
}
