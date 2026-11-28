// Gobble Dash II — Toby the Turkey, the player.
// One clear job: Toby's body, physics and mood. He runs, jumps twice with a
// feather burst, slides low, dashes forward, and kicks up a Dust Cloak that
// makes the farmer lose his trail. All of Toby's art is drawn here in code.

import {
  TOBY_X,
  FLOOR_Y,
  GRAVITY,
  JUMP_V,
  JUMP2_V,
  SLIDE_MS,
  DASH_MS,
  DASH_PUSH,
  CLOAK_MS,
  CLOAK_COOLDOWN_MS,
  PALETTE,
} from './tuning.js';

export class Toby {
  constructor() {
    this.x = TOBY_X;
    this.y = FLOOR_Y;
    this.vy = 0;
    this.grounded = true;
    this.jumps = 0;
    this.slideT = 0;
    this.dashT = 0;
    this.dashCd = 0;
    this.cloakT = 0;
    this.cloakCd = 0;
    this.hidden = false;
    this.stumbleT = 0;
    this.featherT = 0;
    this.runPhase = 0;
    this.squash = 1;
    this.scared = false;
    this.width = 92;
    this.height = 108;
  }

  reset() {
    this.y = FLOOR_Y;
    this.vy = 0;
    this.grounded = true;
    this.jumps = 0;
    this.slideT = 0;
    this.dashT = 0;
    this.dashCd = 0;
    this.cloakT = 0;
    this.cloakCd = 0;
    this.hidden = false;
    this.stumbleT = 0;
    this.featherT = 0;
    this.runPhase = 0;
    this.squash = 1;
    this.scared = false;
  }

  hop() {
    if (!this.grounded) return false;
    // Jumping stands Toby up: a slide held into the jump no longer keeps
    // his low box (and low pose) in the air.
    this.slideT = 0;
    this.vy = -JUMP_V;
    this.grounded = false;
    this.jumps = 1;
    this.squash = 1.25;
    return true;
  }

  hopAgain() {
    const maxJumps = this.featherT > 0 ? 3 : 2;
    if (this.grounded || this.jumps >= maxJumps) return false;
    this.slideT = 0;
    this.vy = -JUMP2_V;
    this.jumps += 1;
    this.squash = 1.3;
    return true;
  }

  grantFeather() {
    this.featherT = 6;
  }

  dash() {
    if (this.dashCd > 0 || this.dashT > 0) return false;
    this.dashT = DASH_MS / 1000;
    this.dashCd = 0.9;
    return true;
  }

  cloak() {
    if (this.cloakCd > 0 || this.cloakT > 0) return false;
    this.cloakT = CLOAK_MS / 1000;
    this.cloakCd = CLOAK_COOLDOWN_MS / 1000;
    return true;
  }

  stumble() {
    this.stumbleT = 0.45;
    this.scared = true;
  }

  hide() {
    this.hidden = true;
  }

  unhide() {
    this.hidden = false;
  }

  get cloaked() {
    return this.cloakT > 0;
  }

  get sliding() {
    return this.slideT > 0;
  }

  get cloakFrac() {
    if (this.cloakT > 0) return 1;
    return Math.max(0, 1 - this.cloakCd / (CLOAK_COOLDOWN_MS / 1000));
  }

  box() {
    if (this.sliding) return { x: this.x - 46, y: this.y - 52, w: 96, h: 52 };
    return { x: this.x - 40, y: this.y - this.height, w: 84, h: this.height };
  }

  update(dt, slideHeld) {
    this.runPhase += dt * 11;
    if (this.stumbleT > 0) this.stumbleT -= dt;
    if (this.featherT > 0) this.featherT -= dt;
    if (this.dashT > 0) this.dashT -= dt;
    if (this.dashCd > 0) this.dashCd -= dt;
    if (this.cloakT > 0) this.cloakT -= dt;
    if (this.cloakCd > 0) this.cloakCd -= dt;
    if (slideHeld && this.grounded) {
      this.slideT = SLIDE_MS / 1000;
    } else if (this.slideT > 0) {
      this.slideT -= dt;
    }
    this.vy += GRAVITY * dt;
    this.y += this.vy * dt;
    if (this.y >= FLOOR_Y) {
      if (!this.grounded && this.vy > 500) this.squash = 0.72;
      this.y = FLOOR_Y;
      this.vy = 0;
      this.grounded = true;
      this.jumps = 0;
    }
    this.squash += (1 - this.squash) * Math.min(1, dt * 10);
  }

  get dashBoost() {
    return this.dashT > 0 ? DASH_PUSH : 0;
  }

  draw(ctx) {
    const bob = this.grounded ? Math.sin(this.runPhase) * 3 : 0;
    const top = this.y - this.height * this.squash + bob;
    const cx = this.x;
    ctx.save();
    if (this.hidden) ctx.globalAlpha = 0.25;
    if (this.cloaked) ctx.globalAlpha = 0.75;

    // Tail fan: five feathers fanned behind the body.
    ctx.fillStyle = PALETTE.tobyFeather;
    for (let i = -2; i <= 2; i += 1) {
      ctx.save();
      ctx.translate(cx - 34, top + 62);
      ctx.rotate(i * 0.42 - 0.15);
      ctx.beginPath();
      ctx.ellipse(0, -26, 11, 30, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = PALETTE.tobyFeatherTip;
      ctx.beginPath();
      ctx.ellipse(0, -48, 7, 12, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = PALETTE.tobyFeather;
      ctx.restore();
    }

    // Legs, pumping while running.
    const legSwing = this.grounded ? Math.sin(this.runPhase) * 14 : 8;
    ctx.strokeStyle = PALETTE.tobyLeg;
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx - 12, top + 96);
    ctx.lineTo(cx - 12 + legSwing, this.y + 2);
    ctx.moveTo(cx + 12, top + 96);
    ctx.lineTo(cx + 12 - legSwing, this.y + 2);
    ctx.stroke();

    // Body: a big round belly, squash and stretch with the jump.
    const bodyH = 62 * this.squash;
    ctx.fillStyle = PALETTE.tobyBody;
    ctx.beginPath();
    ctx.ellipse(cx, top + 66, 46, bodyH / 2 + 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.tobyBelly;
    ctx.beginPath();
    ctx.ellipse(cx + 8, top + 74, 28, 20, 0, 0, Math.PI * 2);
    ctx.fill();

    // Wing, tucked while running, raised while sliding.
    ctx.fillStyle = PALETTE.tobyFeather;
    ctx.save();
    ctx.translate(cx - 6, top + 58);
    ctx.rotate(this.sliding ? -0.9 : -0.25 + Math.sin(this.runPhase) * 0.08);
    ctx.beginPath();
    ctx.ellipse(0, 0, 26, 13, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Head, beak, wattle and a very worried eye.
    const headX = cx + 30;
    const headY = top + 18;
    ctx.fillStyle = PALETTE.tobyHead;
    ctx.beginPath();
    ctx.arc(headX, headY, 17, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.tobyBeak;
    ctx.beginPath();
    ctx.moveTo(headX + 12, headY - 2);
    ctx.lineTo(headX + 34, headY + 4);
    ctx.lineTo(headX + 12, headY + 10);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.tobyWattle;
    ctx.beginPath();
    ctx.ellipse(headX + 8, headY + 16, 6, 10, 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(headX + 4, headY - 5, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1a1210';
    ctx.beginPath();
    ctx.arc(headX + 6, headY - 5, 3, 0, Math.PI * 2);
    ctx.fill();
    if (this.scared) {
      ctx.strokeStyle = '#1a1210';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(headX - 6, headY - 13);
      ctx.lineTo(headX + 2, headY - 10);
      ctx.moveTo(headX + 10, headY - 12);
      ctx.lineTo(headX + 14, headY - 8);
      ctx.stroke();
    }

    // Dust Cloak: a golden dust cloud swirling around Toby.
    if (this.cloaked) {
      ctx.fillStyle = 'rgba(217, 196, 154, 0.55)';
      for (let i = 0; i < 6; i += 1) {
        const a = (i / 6) * Math.PI * 2 + this.runPhase * 0.6;
        ctx.beginPath();
        ctx.arc(cx + Math.cos(a) * 52, top + 55 + Math.sin(a) * 34, 13, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }
}
