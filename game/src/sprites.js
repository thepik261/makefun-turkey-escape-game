// Feathered Fugitive — all art is drawn on the canvas, no image files.
// One job: draw the turkey, the farmer, the hazards and the scenery with
// plain canvas shapes in one coherent autumn palette.

import { COLORS } from './config.js';

function ellipse(ctx, x, y, rx, ry, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function circle(ctx, x, y, r, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

function poly(ctx, points, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath();
  ctx.fill();
}

// The turkey. runPhase drives the legs and the tail bob; hidden draws it
// tucked low with only the tail fan peeking out of the hay.
export function drawTurkey(ctx, x, y, runPhase, opts = {}) {
  const { hidden = false, dashing = false, invulnerable = false, blink = 0 } = opts;
  if (invulnerable && Math.floor(blink * 14) % 2 === 0) ctx.globalAlpha = 0.45;
  ctx.save();
  ctx.translate(x, y);
  if (dashing) ctx.scale(1.14, 0.88);

  const legSwing = Math.sin(runPhase) * 9;
  const bodyY = hidden ? 8 : Math.abs(Math.sin(runPhase)) * -2;

  // Legs.
  ctx.strokeStyle = '#f2a541';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-6, -8 + bodyY);
  ctx.lineTo(-6 + legSwing, 0);
  ctx.moveTo(6, -8 + bodyY);
  ctx.lineTo(6 - legSwing, 0);
  ctx.stroke();

  // Tail fan: five feathers fanned behind.
  ctx.save();
  ctx.translate(-20, -16 + bodyY);
  for (let i = -2; i <= 2; i++) {
    ctx.save();
    ctx.rotate(i * 0.32 - 0.5);
    ellipse(ctx, -12, 0, 13, 5, i % 2 === 0 ? COLORS.turkeyBody : COLORS.turkeyDark);
    circle(ctx, -23, 0, 3.5, '#e8b04b');
    ctx.restore();
  }
  ctx.restore();

  // Body.
  ellipse(ctx, 0, -16 + bodyY, 22, 17, COLORS.turkeyBody);
  ellipse(ctx, 0, -10 + bodyY, 16, 10, '#a9712f');
  // Wing.
  ctx.save();
  ctx.translate(-2, -16 + bodyY);
  ctx.rotate(dashing ? -0.9 : -0.25 + Math.sin(runPhase) * 0.12);
  ellipse(ctx, -6, 0, 13, 8, COLORS.turkeyDark);
  ctx.restore();

  if (!hidden) {
    // Neck and head.
    ctx.strokeStyle = COLORS.turkeyDark;
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(14, -26 + bodyY);
    ctx.quadraticCurveTo(24, -34 + bodyY, 22, -42 + bodyY);
    ctx.stroke();
    circle(ctx, 22, -44 + bodyY, 10, COLORS.turkeyHead);
    // Beak.
    poly(ctx, [[30, -47 + bodyY], [42, -43 + bodyY], [30, -40 + bodyY]], COLORS.turkeyBeak);
    // Wattle.
    ellipse(ctx, 27, -35 + bodyY, 3.5, 6, COLORS.turkeyWattle);
    // Eye: wide and worried.
    circle(ctx, 25, -47 + bodyY, 3.2, '#fff');
    circle(ctx, 26, -47 + bodyY, 1.7, '#222');
    // Snood.
    ctx.strokeStyle = COLORS.turkeyWattle;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(28, -52 + bodyY);
    ctx.lineTo(30, -45 + bodyY);
    ctx.stroke();
  } else {
    // Tucked in: just the tail fan and a nervous eye above the straw.
    circle(ctx, 20, -30 + bodyY, 4, '#fff');
    circle(ctx, 21, -30 + bodyY, 2, '#222');
  }
  ctx.restore();
  ctx.globalAlpha = 1;
}

// The farmer. throwPose raises his arm with a knife; searching shows him
// scratching his head; tripped lays him flat.
export function drawFarmer(ctx, x, y, runPhase, pose = 'chase') {
  ctx.save();
  ctx.translate(x, y);
  const legSwing = Math.sin(runPhase) * 10;

  if (pose === 'tripped') {
    ctx.rotate(-1.35);
    ellipse(ctx, 0, -8, 30, 13, COLORS.farmerOveralls);
    circle(ctx, 34, -12, 11, COLORS.farmerSkin);
    ellipse(ctx, 34, -22, 13, 5, COLORS.farmerHat);
    ctx.restore();
    return;
  }

  // Legs.
  ctx.strokeStyle = COLORS.farmerOveralls;
  ctx.lineWidth = 8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-5, -34);
  ctx.lineTo(-5 + legSwing, 0);
  ctx.moveTo(5, -34);
  ctx.lineTo(5 - legSwing, 0);
  ctx.stroke();

  // Body: overalls over a checked shirt.
  poly(ctx, [[-16, -62], [16, -62], [12, -32], [-12, -32]], COLORS.farmerShirt);
  ctx.fillStyle = COLORS.farmerOveralls;
  ctx.fillRect(-13, -52, 26, 22);
  ctx.fillStyle = '#f2d06b';
  ctx.fillRect(-13, -52, 26, 4);
  // Buttons.
  circle(ctx, -6, -44, 2, '#f2d06b');
  circle(ctx, 6, -44, 2, '#f2d06b');

  // Arms.
  ctx.strokeStyle = COLORS.farmerShirt;
  ctx.lineWidth = 7;
  ctx.beginPath();
  if (pose === 'throw') {
    ctx.moveTo(8, -56);
    ctx.lineTo(26, -78);
    ctx.moveTo(-8, -56);
    ctx.lineTo(-20, -40);
  } else if (pose === 'search') {
    ctx.moveTo(8, -56);
    ctx.lineTo(20, -72);
    ctx.moveTo(-8, -56);
    ctx.lineTo(-18, -72);
  } else {
    ctx.moveTo(8, -56);
    ctx.lineTo(20 + Math.sin(runPhase) * 4, -40);
    ctx.moveTo(-8, -56);
    ctx.lineTo(-20 - Math.sin(runPhase) * 4, -40);
  }
  ctx.stroke();

  // Head, hat, moustache.
  circle(ctx, 0, -72, 12, COLORS.farmerSkin);
  ellipse(ctx, 0, -82, 16, 5, COLORS.farmerHat);
  ctx.fillStyle = COLORS.farmerHat;
  ctx.fillRect(-9, -96, 18, 13);
  circle(ctx, -5, -68, 1.8, '#222');
  circle(ctx, 5, -68, 1.8, '#222');
  ctx.strokeStyle = '#7a5230';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-7, -63);
  ctx.quadraticCurveTo(0, -59, 7, -63);
  ctx.stroke();
  if (pose === 'search') {
    ctx.fillStyle = '#2b1808';
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText('?', 16, -92);
  }
  ctx.restore();
}

export function drawKnife(ctx, x, y, rot) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  poly(ctx, [[-14, -4], [10, -4], [18, 0], [10, 4], [-14, 4]], COLORS.knifeBlade);
  ctx.fillStyle = COLORS.knifeHandle;
  ctx.fillRect(-24, -5, 11, 10);
  circle(ctx, -24, 0, 3, '#7a4a22');
  ctx.restore();
}

export function drawOven(ctx, x, y, t) {
  // A squat wood-fired oven, door glowing, steam curling up.
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = COLORS.ovenBody;
  ctx.beginPath();
  ctx.roundRect(-34, -58, 68, 58, 8);
  ctx.fill();
  ctx.fillStyle = '#2b2724';
  ctx.fillRect(-34, -66, 68, 10);
  // Fire door.
  const flicker = 0.75 + Math.sin(t * 9) * 0.25;
  ctx.fillStyle = COLORS.ovenFire;
  ctx.globalAlpha = flicker;
  ctx.beginPath();
  ctx.arc(0, -30, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#ffb347';
  ctx.beginPath();
  ctx.arc(0, -30, 9, 0, Math.PI * 2);
  ctx.fill();
  // Chimney + steam.
  ctx.fillStyle = '#57504a';
  ctx.fillRect(14, -84, 12, 20);
  ctx.strokeStyle = 'rgba(255,255,255,0.65)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  for (let i = 0; i < 3; i++) {
    const sy = -88 - i * 10 - ((t * 30 + i * 17) % 30);
    ctx.moveTo(20 + Math.sin(t * 2 + i) * 3, sy + 8);
    ctx.quadraticCurveTo(24 + Math.sin(t * 2 + i + 1) * 4, sy, 20, sy - 8);
  }
  ctx.stroke();
  ctx.restore();
}

export function drawHaystack(ctx, x, y, t) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = COLORS.hay;
  ctx.beginPath();
  ctx.moveTo(-46, 0);
  ctx.quadraticCurveTo(-40, -52, 0, -56);
  ctx.quadraticCurveTo(40, -52, 46, 0);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#b57f2e';
  ctx.lineWidth = 2;
  for (let i = -3; i <= 3; i++) {
    ctx.beginPath();
    ctx.moveTo(i * 12, -8 - Math.abs(i) * 2);
    ctx.quadraticCurveTo(i * 14, -30, i * 9, -48 + Math.abs(i) * 3);
    ctx.stroke();
  }
  // A couple of loose straws waving.
  ctx.strokeStyle = '#e8c268';
  ctx.beginPath();
  ctx.moveTo(-8, -54);
  ctx.quadraticCurveTo(-14 + Math.sin(t * 3) * 4, -66, -20, -70);
  ctx.stroke();
  ctx.restore();
}

export function drawCorn(ctx, x, y, golden, t) {
  ctx.save();
  ctx.translate(x, y + Math.sin(t * 3 + x) * 3);
  ctx.rotate(Math.sin(t * 2 + x) * 0.08);
  ellipse(ctx, 0, 0, 9, 16, golden ? COLORS.goldCorn : COLORS.cornYellow);
  ctx.fillStyle = golden ? '#fff3b0' : '#ffe98a';
  for (let r = -1; r <= 1; r++) {
    for (let c = -1; c <= 1; c++) {
      circle(ctx, c * 4.5, r * 8, 1.6, golden ? '#fff3b0' : '#ffe98a');
    }
  }
  ctx.fillStyle = '#5f8a37';
  poly(ctx, [[-4, 12], [0, 22], [4, 12]], '#5f8a37');
  ctx.restore();
}

export function drawFence(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#8a6a42';
  ctx.fillRect(-20, -52, 7, 52);
  ctx.fillRect(13, -52, 7, 52);
  ctx.fillStyle = '#a87f4e';
  ctx.fillRect(-26, -46, 52, 7);
  ctx.fillRect(-26, -28, 52, 7);
  ctx.fillStyle = '#c9a06a';
  ctx.beginPath();
  ctx.moveTo(-20, -58);
  ctx.lineTo(-13, -58);
  ctx.lineTo(-16.5, -52);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(13, -58);
  ctx.lineTo(20, -58);
  ctx.lineTo(16.5, -52);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function drawTree(ctx, x, y, s, tint) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = '#6b4423';
  ctx.fillRect(-5, -34, 10, 34);
  const cols = [tint || '#c96a1e', '#d88a2a', '#b8521a'];
  for (let i = 0; i < 3; i++) {
    circle(ctx, (i - 1) * 12, -44 - i * 8, 20 - i * 3, cols[i]);
  }
  ctx.restore();
}

export function drawBarn(ctx, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = '#a03d2a';
  ctx.fillRect(-70, -90, 140, 90);
  ctx.fillStyle = '#7d2d1e';
  ctx.beginPath();
  ctx.moveTo(-80, -90);
  ctx.lineTo(0, -140);
  ctx.lineTo(80, -90);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#fff3d6';
  ctx.lineWidth = 4;
  ctx.strokeRect(-22, -52, 44, 52);
  ctx.beginPath();
  ctx.moveTo(-22, -52);
  ctx.lineTo(22, 0);
  ctx.moveTo(22, -52);
  ctx.lineTo(-22, 0);
  ctx.stroke();
  ctx.restore();
}

export function drawGate(ctx, x, y, t) {
  // The forest gate: two posts, a vine-wrapped arch, a "FREE!" sign.
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#5a3a22';
  ctx.fillRect(-58, -120, 12, 120);
  ctx.fillRect(46, -120, 12, 120);
  ctx.fillStyle = '#7a5230';
  ctx.beginPath();
  ctx.roundRect(-64, -132, 128, 16, 8);
  ctx.fill();
  ctx.fillStyle = '#4f7a30';
  for (let i = 0; i < 6; i++) {
    const lx = -56 + i * 22;
    ellipse(ctx, lx, -128 + Math.sin(t * 2 + i) * 2, 10, 6, i % 2 ? '#5f8a37' : '#4f7a30');
  }
  ctx.fillStyle = '#fff3d6';
  ctx.beginPath();
  ctx.roundRect(-44, -108, 88, 26, 6);
  ctx.fill();
  ctx.fillStyle = '#2b1808';
  ctx.font = 'bold 17px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('FREEDOM!', 0, -90);
  ctx.restore();
}

export function drawCloud(ctx, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = 'rgba(255, 248, 235, 0.9)';
  ellipse(ctx, 0, 0, 34, 16, 'rgba(255, 248, 235, 0.9)');
  ellipse(ctx, -22, 6, 22, 12, 'rgba(255, 248, 235, 0.9)');
  ellipse(ctx, 24, 6, 24, 13, 'rgba(255, 248, 235, 0.9)');
  ctx.restore();
}
