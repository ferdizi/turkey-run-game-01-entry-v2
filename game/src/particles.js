// Gobble Dash II — particles: dust, feathers, sparks and confetti.
// One clear job: every little burst that makes a jump, a hit, a cloak and
// an escape feel alive. Particles never affect gameplay, only the feel.

import { PALETTE } from './tuning.js';

export class Puffs {
  constructor() {
    this.list = [];
  }

  burst(x, y, kind, n) {
    for (let i = 0; i < n; i += 1) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 40 + Math.random() * 160;
      // max is the particle's own starting life, so its alpha fades from
      // full to nothing instead of popping in half-transparent.
      const life = 0.5 + Math.random() * 0.5;
      this.list.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 60,
        life,
        max: life,
        size: 4 + Math.random() * 8,
        kind,
        spin: Math.random() * 6,
      });
    }
    if (this.list.length > 220) this.list.splice(0, this.list.length - 220);
  }

  dust(x, y, n) {
    this.burst(x, y, 'dust', n || 6);
  }

  feathers(x, y, n) {
    this.burst(x, y, 'feather', n || 10);
  }

  sparks(x, y, n) {
    this.burst(x, y, 'spark', n || 12);
  }

  confetti(x, y, n) {
    this.burst(x, y, 'confetti', n || 40);
  }

  update(dt) {
    for (const p of this.list) {
      p.life -= dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 320 * dt;
      p.vx *= 1 - dt * 1.5;
      p.spin += dt * 5;
    }
    this.list = this.list.filter((p) => p.life > 0);
  }

  draw(ctx) {
    for (const p of this.list) {
      const alpha = Math.max(0, p.life / p.max);
      if (p.kind === 'dust') {
        ctx.fillStyle = `rgba(217, 196, 154, ${alpha * 0.8})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.kind === 'feather') {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.spin);
        ctx.fillStyle = `rgba(242, 193, 78, ${alpha})`;
        ctx.beginPath();
        ctx.ellipse(0, 0, p.size, p.size / 2.4, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else if (p.kind === 'spark') {
        ctx.fillStyle = `rgba(255, 123, 36, ${alpha})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size / 2, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.kind === 'confetti') {
        const colours = ['#ffd94a', '#ff7b24', '#e83a4a', '#7fae4e', '#6fc3f2'];
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.spin);
        ctx.fillStyle = colours[Math.floor(p.spin * 7) % colours.length];
        ctx.globalAlpha = alpha;
        ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
        ctx.restore();
        ctx.globalAlpha = 1;
      }
    }
  }
}
