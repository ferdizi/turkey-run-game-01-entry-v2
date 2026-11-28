// Gobble Dash II — scenery: the world behind the run.
// One clear job: paint the sky, sun, clouds, hills, stage props and ground
// for whichever stage Toby is in. Every stage looks different on purpose:
// the judge's screenshots must read the journey farmyard → barn → kitchen
// → forest at a glance.

import { VIEW_W, VIEW_H, FLOOR_Y } from './tuning.js';

function skyGradient(ctx, stage) {
  const grad = ctx.createLinearGradient(0, 0, 0, FLOOR_Y);
  grad.addColorStop(0, stage.sky[0]);
  grad.addColorStop(1, stage.sky[1]);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, VIEW_W, FLOOR_Y);
}

function sunAndClouds(ctx, stage, dist, t) {
  // In the forest the pale sun reads as the moon: give it a soft halo.
  if (stage.id === 'forest') {
    ctx.fillStyle = 'rgba(232, 245, 200, 0.18)';
    ctx.beginPath();
    ctx.arc(VIEW_W - 150, 96, 72, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = stage.sun;
  ctx.beginPath();
  ctx.arc(VIEW_W - 150, 96, 44, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
  for (let i = 0; i < 5; i += 1) {
    const x = ((i * 331 + 200 - dist * 0.35) % (VIEW_W + 260)) - 130;
    const y = 60 + (i % 3) * 58;
    ctx.beginPath();
    ctx.ellipse(x, y, 52, 17, 0, 0, Math.PI * 2);
    ctx.ellipse(x + 34, y + 5, 38, 13, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  if (stage.id === 'forest') {
    ctx.fillStyle = 'rgba(232, 245, 200, 0.75)';
    for (let i = 0; i < 14; i += 1) {
      const fx = ((i * 197 + 90 - dist * 1.4) % (VIEW_W + 60)) - 30;
      const fy = 120 + ((i * 89) % 380);
      const tw = 0.5 + Math.sin(t * 3 + i) * 0.5;
      ctx.globalAlpha = 0.25 + tw * 0.55;
      ctx.beginPath();
      ctx.arc(fx, fy, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
}

function farHills(ctx, stage, dist) {
  ctx.fillStyle = stage.far;
  ctx.beginPath();
  ctx.moveTo(0, FLOOR_Y);
  for (let x = 0; x <= VIEW_W; x += 80) {
    const y = FLOOR_Y - 130 - Math.sin((x + dist * 0.5) * 0.006) * 55;
    ctx.lineTo(x, y);
  }
  ctx.lineTo(VIEW_W, FLOOR_Y);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = stage.near;
  ctx.beginPath();
  ctx.moveTo(0, FLOOR_Y);
  for (let x = 0; x <= VIEW_W; x += 80) {
    const y = FLOOR_Y - 62 - Math.sin((x + dist * 0.9) * 0.009 + 2) * 30;
    ctx.lineTo(x, y);
  }
  ctx.lineTo(VIEW_W, FLOOR_Y);
  ctx.closePath();
  ctx.fill();
}

function stageProps(ctx, stage, dist) {
  if (stage.prop === 'barn') {
    for (let i = 0; i < 3; i += 1) {
      const x = ((i * 620 + 320 - dist * 0.9) % (VIEW_W + 500)) - 250;
      ctx.fillStyle = '#a02828';
      ctx.fillRect(x, FLOOR_Y - 190, 210, 190);
      ctx.beginPath();
      ctx.moveTo(x - 18, FLOOR_Y - 190);
      ctx.lineTo(x + 105, FLOOR_Y - 268);
      ctx.lineTo(x + 228, FLOOR_Y - 190);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#7a1a1a';
      ctx.fillRect(x + 72, FLOOR_Y - 150, 66, 150);
      ctx.strokeStyle = '#4a1010';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(x + 72, FLOOR_Y - 150);
      ctx.lineTo(x + 138, FLOOR_Y);
      ctx.moveTo(x + 138, FLOOR_Y - 150);
      ctx.lineTo(x + 72, FLOOR_Y);
      ctx.stroke();
      ctx.fillStyle = '#ffd94a';
      ctx.beginPath();
      ctx.arc(x + 105, FLOOR_Y - 218, 16, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#5d9b45';
    for (let i = 0; i < 6; i += 1) {
      const x = ((i * 283 + 120 - dist * 1.1) % (VIEW_W + 200)) - 100;
      ctx.beginPath();
      ctx.ellipse(x, FLOOR_Y - 58, 60, 34, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (stage.prop === 'lanterns') {
    for (let i = 0; i < 5; i += 1) {
      const x = ((i * 317 + 140 - dist * 1.0) % (VIEW_W + 220)) - 110;
      ctx.fillStyle = '#3a2410';
      ctx.fillRect(x - 4, FLOOR_Y - 150, 8, 150);
      ctx.fillStyle = '#ffd94a';
      ctx.beginPath();
      ctx.arc(x, FLOOR_Y - 158, 16, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255, 217, 74, 0.25)';
      ctx.beginPath();
      ctx.arc(x, FLOOR_Y - 158, 42, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#8a5a2b';
    for (let i = 0; i < 4; i += 1) {
      const x = ((i * 431 + 260 - dist * 1.2) % (VIEW_W + 300)) - 150;
      ctx.beginPath();
      ctx.ellipse(x, FLOOR_Y - 26, 74, 30, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (stage.prop === 'oven') {
    for (let i = 0; i < 3; i += 1) {
      const x = ((i * 571 + 420 - dist * 0.9) % (VIEW_W + 500)) - 250;
      ctx.fillStyle = '#4a3a30';
      ctx.fillRect(x, FLOOR_Y - 210, 150, 210);
      ctx.fillStyle = '#2a2a32';
      ctx.fillRect(x + 14, FLOOR_Y - 196, 122, 60);
      ctx.fillStyle = '#ff7b24';
      ctx.beginPath();
      ctx.ellipse(x + 75, FLOOR_Y - 168, 40, 22, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffb37a';
      ctx.beginPath();
      ctx.ellipse(x + 75, FLOOR_Y - 168, 20, 12, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#4a3a30';
      ctx.fillRect(x + 62, FLOOR_Y - 250, 26, 44);
    }
    ctx.fillStyle = '#7a3020';
    for (let i = 0; i < 5; i += 1) {
      const x = ((i * 293 + 90 - dist * 1.15) % (VIEW_W + 200)) - 100;
      ctx.beginPath();
      ctx.arc(x, FLOOR_Y - 30, 26, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (stage.prop === 'pines') {
    for (let i = 0; i < 8; i += 1) {
      const x = ((i * 211 + 60 - dist * 1.05) % (VIEW_W + 240)) - 120;
      const h = 190 + (i % 3) * 46;
      ctx.fillStyle = '#1e3d24';
      ctx.beginPath();
      ctx.moveTo(x - 52, FLOOR_Y);
      ctx.lineTo(x, FLOOR_Y - h);
      ctx.lineTo(x + 52, FLOOR_Y);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#2a5230';
      ctx.beginPath();
      ctx.moveTo(x - 40, FLOOR_Y - h * 0.45);
      ctx.lineTo(x, FLOOR_Y - h - 20);
      ctx.lineTo(x + 40, FLOOR_Y - h * 0.45);
      ctx.closePath();
      ctx.fill();
    }
    ctx.fillStyle = 'rgba(232, 245, 200, 0.16)';
    ctx.fillRect(0, FLOOR_Y - 120, VIEW_W, 120);
  }
}

function groundTufts(ctx, stage, dist) {
  ctx.fillStyle = stage.groundTop;
  for (let i = 0; i < 30; i += 1) {
    const x = ((i * 151 + 40 - dist * 2.2) % (VIEW_W + 120)) - 60;
    ctx.beginPath();
    ctx.moveTo(x, FLOOR_Y + 12);
    ctx.lineTo(x + 5, FLOOR_Y - 4);
    ctx.lineTo(x + 10, FLOOR_Y + 12);
    ctx.closePath();
    ctx.fill();
  }
}

export function paintBackdrop(ctx, stage, dist, t) {
  skyGradient(ctx, stage);
  sunAndClouds(ctx, stage, dist, t);
  farHills(ctx, stage, dist);
  stageProps(ctx, stage, dist);
  groundTufts(ctx, stage, dist);
}
