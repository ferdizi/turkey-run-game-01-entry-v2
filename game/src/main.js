// Gobble Dash II — the game itself, wired together.
// One clear job: own the state machine (title → playing → paused → caught /
// escaped), run the loop, and hand each frame to Toby, the farmer, the
// field, the particles and the screens. Demo states for screenshots come
// from the URL: ?shot=title|play|caught|escaped&seed=N — the game starts in
// that state so its maker can capture it, and a normal visit always opens
// on the title. In ?shot=play the page title carries live telemetry
// (state, distance, lives, score) for play-testing.

import { VIEW_W, VIEW_H, FLOOR_Y, ESCAPE_M, MAX_HEARTS } from './tuning.js';
import { Controls } from './controls.js';
import { SoundBank } from './sound.js';
import { Toby } from './turkey.js';
import { Farmer } from './farmer.js';
import { Field } from './hazards.js';
import { Puffs } from './particles.js';
import { paintBackdrop } from './scenery.js';
import { drawHud, drawTitle, drawPause, drawEnding } from './screens.js';

const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed') || '20261128') || 20261128;
const shot = params.get('shot') || '';
const freeze = params.get('freeze') === '1';

const canvas = document.getElementById('game');
canvas.width = VIEW_W;
canvas.height = VIEW_H;
const ctx = canvas.getContext('2d');

const controls = new Controls(canvas);
const sound = new SoundBank();
const toby = new Toby();
const farmer = new Farmer();
const field = new Field(seed);
const puffs = new Puffs();

const game = {
  state: 'title',
  time: 0,
  lives: MAX_HEARTS,
  best: 0,
  endReason: '',
  warned: false,
  shakeT: 0,
  hiddenT: 0,
  teleT: 0,
  hits: [],
};

try {
  game.best = Number(window.localStorage.getItem('gobble-dash-2-best') || '0') || 0;
} catch (error) {
  game.best = 0;
}

function saveBest() {
  if (field.score > game.best) {
    game.best = Math.floor(field.score);
    try {
      window.localStorage.setItem('gobble-dash-2-best', String(game.best));
    } catch (error) {
      // Best score is nice to have, never required.
    }
  }
}

function startRun() {
  toby.reset();
  farmer.reset();
  field.reset(seed);
  puffs.list = [];
  game.lives = MAX_HEARTS;
  game.state = 'playing';
  game.endReason = '';
  game.shakeT = 0;
  game.hiddenT = 0;
  sound.resume();
  sound.gobble();
  sound.startMusic();
}

function endRun(won, reason) {
  game.state = won ? 'escaped' : 'caught';
  game.endReason = reason || '';
  saveBest();
  sound.stopMusic();
  if (won) {
    sound.escaped();
    puffs.confetti(toby.x + 60, 240, 60);
  } else {
    sound.caught();
  }
}

function hitObstacle(type) {
  game.lives -= 1;
  game.shakeT = 0.35;
  game.hits.push(`${type}@${Math.floor(field.distance)}m`);
  toby.stumble();
  farmer.press();
  sound.thud();
  puffs.feathers(toby.x, toby.y - 60, 8);
  if (type === 'oven' || type === 'ovenfire') sound.spotted();
  if (game.lives <= 0) {
    endRun(false, 'Three strikes — the farmer caught up with you.');
  }
}

function autopilot() {
  // Plays the way a decent player would, looking one obstacle ahead: jump
  // the fences, ovens, pumpkins, knives and landed drop-knives, slide under
  // the beams, dash past a knife that is still falling. Used by the demo
  // fast-forward and by the live ?shot=play run, so the play screenshot
  // shows the game being played well instead of a turkey running into fences.
  const ahead = field.obstacles.filter((o) => o.x > toby.x - 20 && o.x < toby.x + 280);
  const next = ahead[0];
  if (next) {
    const dist = next.x - toby.x;
    // Time to contact, in seconds: jumping by distance alone jumps too
    // early on slow stages (Toby lands on the fence's trailing edge) and
    // too late on fast ones, so every reaction is timed, not spaced.
    const ttc = dist / field.speed;
    if (next.kind === 'dropknife' && next.armed && next.y < FLOOR_Y - 120) {
      // Still falling: it lands just past Toby's nose, so keep running and
      // jump it once it has landed.
    } else if (next.kind === 'beam' || next.kind === 'knife') {
      if (ttc < 0.4) toby.slideT = Math.max(toby.slideT, 0.45);
    } else if (ttc < 0.45) {
      if (toby.grounded) toby.hop();
      else toby.hopAgain();
    }
  }
  if (farmer.gap < 80 && toby.cloakFrac >= 1 && toby.cloak()) {
    farmer.loseTrail();
  }
}

function demoStep() {
  autopilot();
  const events = field.update(1 / 60, toby, puffs);
  toby.update(1 / 60, toby.sliding);
  farmer.update(1 / 60, toby.x, field.stageIdx + 1);
  puffs.update(1 / 60);
  if (events.hit) {
    game.lives -= 1;
    toby.stumble();
    farmer.press();
  }
}

function update(dt) {
  game.time += dt;
  if (game.shakeT > 0) game.shakeT -= dt;
  if (game.hiddenT > 0) {
    game.hiddenT -= dt;
    if (game.hiddenT <= 0) toby.unhide();
  }

  if (controls.consumeMute()) {
    const muted = sound.toggleMute();
    document.title = muted ? 'Gobble Dash II (muted)' : 'Gobble Dash II';
  }

  if (game.state === 'title') {
    if (controls.consumeJump() || controls.consumeAny()) startRun();
    return;
  }
  if (game.state === 'paused') {
    if (controls.consumePause() || controls.consumeJump()) game.state = 'playing';
    return;
  }
  if (game.state === 'caught' || game.state === 'escaped') {
    if (controls.consumeRestart() || controls.consumeJump()) startRun();
    return;
  }

  if (controls.consumePause()) {
    game.state = 'paused';
    return;
  }
  if (shot === 'play') autopilot();
  if (controls.consumeJump()) {
    if (!toby.hop()) {
      if (toby.hopAgain()) {
        sound.hopAgain();
        puffs.feathers(toby.x - 20, toby.y - 40, 6);
      }
    } else {
      sound.hop();
    }
  }
  if (controls.consumeCloak()) {
    if (toby.cloak()) {
      sound.cloak();
      puffs.dust(toby.x, toby.y - 20, 12);
      farmer.loseTrail();
    }
  }
  if (controls.consumeDash()) {
    if (toby.dash()) {
      sound.dash();
      puffs.dust(toby.x - 30, toby.y - 10, 8);
    }
  }

  const events = field.update(dt, toby, puffs);
  if (events.hit) hitObstacle(events.hit);
  if (events.corn > 0) {
    sound.coin();
    puffs.sparks(toby.x + 30, toby.y - 60, 4);
  }
  if (events.gold > 0) sound.gold();
  if (events.feather) {
    sound.feather();
    toby.grantFeather();
    puffs.feathers(toby.x, toby.y - 60, 12);
  }
  if (events.hidden) {
    game.hiddenT = 1.2;
    toby.hide();
    farmer.hideFrom();
    sound.cloak();
    puffs.dust(toby.x, toby.y - 20, 14);
  }
  if (events.stageUp) sound.gold();

  toby.update(dt, controls.sliding() || toby.sliding);
  farmer.update(dt, toby.x, field.stageIdx + 1);
  puffs.update(dt);

  if (toby.hidden && farmer.mode === 'chase') farmer.loseTrail();
  if (farmer.gap < 95 && farmer.mode === 'chase') farmer.corner();
  if (farmer.gap < 120 && !game.warned) {
    game.warned = true;
    sound.warn();
  } else if (farmer.gap >= 170) {
    game.warned = false;
  }
  if (farmer.caught) {
    endRun(false, 'The farmer grabbed you by the tail feathers.');
    return;
  }
  if (field.distance >= ESCAPE_M) {
    endRun(true, '');
  }

  if (shot === 'play') {
    game.teleT += dt;
    if (game.teleT > 1) {
      game.teleT = 0;
      document.title = `${game.state} | ${Math.floor(field.distance)}m | lives ${game.lives} | score ${Math.floor(field.score)}`;
    }
  }
}

function render() {
  ctx.save();
  if (game.shakeT > 0) {
    const mag = game.shakeT * 22;
    ctx.translate((Math.random() - 0.5) * mag, (Math.random() - 0.5) * mag);
  }
  ctx.clearRect(-30, -30, VIEW_W + 60, VIEW_H + 60);
  paintBackdrop(ctx, field.stage, field.distance, game.time);
  field.drawGround(ctx);
  field.draw(ctx);
  puffs.draw(ctx);
  farmer.draw(ctx, toby.x);
  toby.draw(ctx);
  if (game.state === 'playing' || game.state === 'paused') {
    drawHud(ctx, {
      score: field.score,
      distance: field.distance,
      lives: game.lives,
      stageName: field.stage.name,
      cloakFrac: toby.cloakFrac,
      cloakReady: toby.cloakFrac >= 1,
      combo: field.combo,
      farmerGap: farmer.gap,
      farmerMode: farmer.mode,
      banner: field.stageBanner,
      bannerT: field.bannerT,
    });
  }
  if (game.state === 'title') drawTitle(ctx, game.time, game.best);
  if (game.state === 'paused') drawPause(ctx);
  if (game.state === 'caught') {
    drawEnding(ctx, false, {
      score: field.score,
      distance: field.distance,
      best: game.best,
      reason: game.endReason,
      time: game.time,
      stage: field.stage.name,
      escape: ESCAPE_M,
    });
  }
  if (game.state === 'escaped') {
    drawEnding(ctx, true, {
      score: field.score,
      distance: field.distance,
      best: game.best,
      reason: '',
      time: game.time,
      stage: field.stage.name,
      escape: ESCAPE_M,
    });
  }
  ctx.restore();
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  // The frozen play shot holds one staged frame so the screenshot shows the
  // kitchen at its busiest instead of a run that may already have ended.
  if (!(shot === 'play' && freeze)) update(dt);
  render();
  requestAnimationFrame(frame);
}

// Demo states, for the screenshots the maker takes. A normal visit (no
// ?shot=) always opens on the title screen.
function stageKitchenShot() {
  game.lives = MAX_HEARTS;
  field.distance = 965;
  field.stageIdx = 2;
  field.stageBanner = 'KITCHEN';
  field.bannerT = 2.2;
  field.obstacles = [];
  field.pickups = [];
  field.haystacks = [];
  field.layHazard('oven');
  field.obstacles[field.obstacles.length - 1].x = 820;
  field.layHazard('knife');
  field.obstacles[field.obstacles.length - 1].x = 1060;
  field.layHazard('fence');
  field.obstacles[field.obstacles.length - 1].x = 1240;
  field.pickups.push({ kind: 'corn', x: 560, y: FLOOR_Y - 150, got: false });
  field.pickups.push({ kind: 'corn', x: 612, y: FLOOR_Y - 190, got: false });
  field.pickups.push({ kind: 'corn', x: 664, y: FLOOR_Y - 150, got: false });
  field.pickups.push({ kind: 'goldcorn', x: 900, y: FLOOR_Y - 170, got: false });
  field.combo = 3;
  field.comboT = 2600;
  field.score = 8420;
  farmer.gap = 170;
  farmer.mode = 'chase';
  toby.y = FLOOR_Y;
  toby.vy = 0;
  toby.grounded = true;
  toby.jumps = 0;
}

if (shot === 'play') {
  startRun();
  for (let i = 0; i < 150; i++) demoStep();
  game.time = 2.5;
  // The kitchen staging is only for the screenshot; a full playtest skips
  // it with ?full=1 and runs the whole farmyard-to-forest run instead.
  if (!params.get('full')) stageKitchenShot();
} else if (shot === 'caught') {
  startRun();
  for (let i = 0; i < 200; i++) demoStep();
  game.lives = 0;
  farmer.gap = 54;
  toby.stumbleT = 0.5;
  endRun(false, 'The farmer grabbed you by the tail feathers.');
} else if (shot === 'escaped') {
  startRun();
  field.distance = ESCAPE_M;
  field.stageIdx = 3;
  field.score = 18450;
  puffs.confetti(toby.x + 200, 200, 50);
  endRun(true, '');
}

// Step driver for play-testing: headless Chrome stops firing
// requestAnimationFrame on an idle page, so the playtest calls this instead
// of waiting on the frame loop. Only present in the ?shot=play demo mode.
if (shot === 'play') {
  window.__gobble = {
    step(seconds) {
      const steps = Math.round(seconds * 60);
      for (let i = 0; i < steps; i += 1) {
        update(1 / 60);
        render();
      }
      return `${game.state} | ${Math.floor(field.distance)}m | lives ${game.lives} | score ${Math.floor(field.score)} | hits [${game.hits.join(', ')}]`;
    },
  };
}

requestAnimationFrame(frame);
