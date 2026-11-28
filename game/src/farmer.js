// Gobble Dash II — the Farmer, the chaser.
// One clear job: the farmer's hunt. He has three visible moods — SEARCH
// (he lost the trail, "?" over his head), CHASE ("!" and closing fast) and
// CORNER (a lunge that ends the run if Toby is too slow). His gap to Toby
// is the run's real health bar: stumbles let him close in, cloaks and hides
// push him back. He always stays fully inside the frame.

import {
  FLOOR_Y,
  FARMER_GAP_START,
  FARMER_GAP_CAUGHT,
  FARMER_GAP_SAFE,
  CLOAK_GAP_GAIN,
  HIDE_GAP_RESET,
  PALETTE,
} from './tuning.js';

export class Farmer {
  constructor() {
    this.gap = FARMER_GAP_START;
    this.mode = 'chase';
    this.modeT = 0;
    this.caught = false;
    this.lungeT = 0;
    this.runPhase = 0;
    this.pressure = 0;
    this.height = 168;
  }

  reset() {
    this.gap = FARMER_GAP_START;
    this.mode = 'chase';
    this.modeT = 0;
    this.caught = false;
    this.lungeT = 0;
    this.runPhase = 0;
    this.pressure = 0;
  }

  loseTrail() {
    this.mode = 'search';
    this.modeT = 2.4;
    this.gap = Math.min(FARMER_GAP_SAFE, this.gap + CLOAK_GAP_GAIN);
  }

  hideFrom() {
    this.mode = 'search';
    this.modeT = 3.0;
    this.gap = HIDE_GAP_RESET;
  }

  corner() {
    if (this.mode !== 'corner') {
      this.mode = 'corner';
      this.lungeT = 0.7;
    }
  }

  press() {
    if (this.mode === 'search') {
      this.mode = 'chase';
      this.modeT = 0;
    }
    this.gap = Math.max(60, this.gap - 46);
    this.pressure = 1.2;
  }

  update(dt, tobyX, speedMul) {
    this.runPhase += dt * 10;
    if (this.pressure > 0) this.pressure -= dt;
    if (this.modeT > 0) this.modeT -= dt;
    if (this.mode === 'search' && this.modeT <= 0) {
      this.mode = 'chase';
    }
    if (this.mode === 'corner') {
      this.lungeT -= dt;
      this.gap = Math.max(FARMER_GAP_CAUGHT, this.gap - 320 * dt);
      if (this.lungeT <= 0) this.mode = 'chase';
    } else if (this.mode === 'chase') {
      // Running clean lets Toby pull away slowly; a stumble lets the
      // farmer close in hard for a second afterwards. Both sides scale
      // with stage speed, so the chase feels the same in every stage.
      const drift = this.pressure > 0 ? -52 * speedMul : 20 * speedMul;
      this.gap = Math.max(70, Math.min(FARMER_GAP_SAFE, this.gap + drift * dt));
    } else {
      this.gap = Math.min(FARMER_GAP_SAFE, this.gap + 60 * dt);
    }
    if (this.gap <= FARMER_GAP_CAUGHT) this.caught = true;
  }

  draw(ctx, tobyX) {
    const x = Math.max(96, tobyX - this.gap);
    const top = FLOOR_Y - this.height;
    const swing = Math.sin(this.runPhase) * 16;
    const lean = this.mode === 'corner' ? 0.22 : 0.08;

    ctx.save();
    ctx.translate(x, 0);
    ctx.rotate(lean * 0.3);

    // Legs: overalls and boots, pumping.
    ctx.strokeStyle = PALETTE.farmerOveralls;
    ctx.lineWidth = 13;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-14, top + 118);
    ctx.lineTo(-14 + swing, FLOOR_Y + 2);
    ctx.moveTo(14, top + 118);
    ctx.lineTo(14 - swing, FLOOR_Y + 2);
    ctx.stroke();
    ctx.fillStyle = PALETTE.farmerBoot;
    ctx.fillRect(-24 + swing, FLOOR_Y - 6, 22, 10);
    ctx.fillRect(4 - swing, FLOOR_Y - 6, 22, 10);

    // Body: shirt and overalls.
    ctx.fillStyle = PALETTE.farmerShirt;
    ctx.beginPath();
    ctx.roundRect(-34, top + 58, 68, 66, 12);
    ctx.fill();
    ctx.fillStyle = PALETTE.farmerOveralls;
    ctx.fillRect(-30, top + 96, 60, 30);
    ctx.fillRect(-30, top + 58, 14, 44);
    ctx.fillRect(16, top + 58, 14, 44);

    // Arm reaching forward with the pitchfork.
    ctx.strokeStyle = PALETTE.farmerSkin;
    ctx.lineWidth = 11;
    ctx.beginPath();
    ctx.moveTo(24, top + 72);
    ctx.lineTo(58, top + 96);
    ctx.stroke();
    ctx.strokeStyle = '#8a6b3a';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(52, top + 40);
    ctx.lineTo(72, top + 150);
    ctx.stroke();
    ctx.strokeStyle = '#dfe6ea';
    ctx.lineWidth = 4;
    for (let i = -1; i <= 1; i += 1) {
      ctx.beginPath();
      ctx.moveTo(52 + i * 9, top + 40);
      ctx.lineTo(58 + i * 9, top + 16);
      ctx.stroke();
    }

    // Head, moustache and straw hat.
    ctx.fillStyle = PALETTE.farmerSkin;
    ctx.beginPath();
    ctx.arc(0, top + 34, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#6b4423';
    ctx.beginPath();
    ctx.ellipse(6, top + 44, 14, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1a1210';
    ctx.beginPath();
    ctx.arc(8, top + 28, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(-8, top + 28, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.farmerHat;
    ctx.beginPath();
    ctx.ellipse(0, top + 14, 34, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(0, top + 4, 20, 12, 0, Math.PI, 0);
    ctx.fill();

    // Mood bubble: "?" while searching, "!" while chasing.
    if (this.mode !== 'corner') {
      const bubble = this.mode === 'search' ? '?' : '!';
      const colour = this.mode === 'search' ? '#ffd94a' : '#ff4a3a';
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(34, top - 22, 17, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = colour;
      ctx.font = 'bold 26px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(bubble, 34, top - 20);
    }
    ctx.restore();
  }
}
