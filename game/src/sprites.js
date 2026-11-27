// Turkey Run — all art is drawn with canvas paths (original art, no images).
// Tom the turkey, Farmer Gus, the oven, the carving knife, corn, pie,
// haystacks and the autumn farm scenery live here.

export function drawBackground(ctx, stage, scroll, w, h, groundY) {
  const sky = ctx.createLinearGradient(0, 0, 0, groundY);
  sky.addColorStop(0, stage.sky[0]);
  sky.addColorStop(1, stage.sky[1]);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, groundY + 2);

  // Sun with a sleepy Thanksgiving face, low enough to clear the HUD.
  const sunX = w - 100;
  const sunY = 168;
  ctx.fillStyle = '#ffe9a3';
  ctx.beginPath();
  ctx.arc(sunX, sunY, 42, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#f2b64c';
  ctx.lineWidth = 4;
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(sunX + Math.cos(a) * 48, sunY + Math.sin(a) * 48);
    ctx.lineTo(sunX + Math.cos(a) * 58, sunY + Math.sin(a) * 58);
    ctx.stroke();
  }

  // Drifting clouds.
  ctx.fillStyle = 'rgba(255, 246, 224, 0.9)';
  for (let i = 0; i < 4; i++) {
    const cx = ((i * 280 - scroll * 0.12) % (w + 240) + w + 240) % (w + 240) - 120;
    const cy = 132 + i * 30;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 52, 18, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 34, cy + 6, 38, 14, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Rolling hills, fence line and falling leaves.
  ctx.fillStyle = '#a87c3a';
  ctx.beginPath();
  ctx.moveTo(0, groundY - 58);
  ctx.quadraticCurveTo(w * 0.3, groundY - 118, w * 0.6, groundY - 62);
  ctx.quadraticCurveTo(w * 0.85, groundY - 96, w, groundY - 56);
  ctx.lineTo(w, groundY);
  ctx.lineTo(0, groundY);
  ctx.fill();

  ctx.strokeStyle = '#6e4520';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(0, groundY - 44);
  ctx.lineTo(w, groundY - 44);
  ctx.moveTo(0, groundY - 22);
  ctx.lineTo(w, groundY - 22);
  ctx.stroke();
  ctx.fillStyle = '#7a4a21';
  for (let x = 20 - (scroll % 90); x < w + 90; x += 90) {
    ctx.fillRect(x, groundY - 58, 8, 58);
  }

  // Ground and grass.
  ctx.fillStyle = stage.ground;
  ctx.fillRect(0, groundY, w, h - groundY);
  ctx.fillStyle = stage.grass;
  ctx.fillRect(0, groundY, w, 10);
  ctx.fillStyle = 'rgba(0,0,0,0.12)';
  for (let x = 30 - (scroll % 70); x < w; x += 70) {
    ctx.beginPath();
    ctx.ellipse(x, groundY + 34, 16, 5, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

// Tom the turkey. `frame` drives the leg cycle; `ducking` squashes him low.
export function drawTurkey(ctx, x, y, w, h, frame, ducking, invincible) {
  ctx.save();
  if (invincible && Math.floor(frame * 14) % 2 === 0) ctx.globalAlpha = 0.45;
  ctx.translate(x, y);
  const squash = ducking ? 0.62 : 1;
  ctx.scale(1, squash);

  // Fanned tail feathers.
  const tailColors = ['#b4551f', '#d97b29', '#e8a33c', '#8a3b12', '#c96a24'];
  for (let i = 0; i < 5; i++) {
    const a = -Math.PI * 0.78 + (i * Math.PI * 0.39) / 2;
    ctx.fillStyle = tailColors[i];
    ctx.save();
    ctx.translate(-w * 0.32, -h * 0.42);
    ctx.rotate(a);
    ctx.beginPath();
    ctx.ellipse(0, -h * 0.42, w * 0.13, h * 0.42, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  // Body.
  ctx.fillStyle = '#7a4a21';
  ctx.beginPath();
  ctx.ellipse(0, -h * 0.32, w * 0.42, h * 0.36, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#8a5a2b';
  ctx.beginPath();
  ctx.ellipse(0, -h * 0.30, w * 0.30, h * 0.26, 0, 0, Math.PI * 2);
  ctx.fill();
  // Wing, flapping with the run cycle.
  const flap = Math.sin(frame * 12) * 0.25;
  ctx.fillStyle = '#5d3a1a';
  ctx.save();
  ctx.translate(-w * 0.05, -h * 0.34);
  ctx.rotate(-0.5 + flap);
  ctx.beginPath();
  ctx.ellipse(0, 0, w * 0.26, h * 0.16, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  // Neck and head.
  ctx.strokeStyle = '#c96a24';
  ctx.lineWidth = w * 0.14;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(w * 0.26, -h * 0.55);
  ctx.quadraticCurveTo(w * 0.42, -h * 0.78, w * 0.38, -h * 0.95);
  ctx.stroke();
  ctx.fillStyle = '#d97b29';
  ctx.beginPath();
  ctx.arc(w * 0.38, -h * 0.98, w * 0.17, 0, Math.PI * 2);
  ctx.fill();
  // Beak, wattle and panicked eye.
  ctx.fillStyle = '#e8b13c';
  ctx.beginPath();
  ctx.moveTo(w * 0.50, -h * 1.0);
  ctx.lineTo(w * 0.68, -h * 0.94);
  ctx.lineTo(w * 0.50, -h * 0.90);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#c0392b';
  ctx.beginPath();
  ctx.ellipse(w * 0.47, -h * 0.86, w * 0.05, h * 0.09, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(w * 0.42, -h * 1.02, w * 0.07, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1a1a1a';
  ctx.beginPath();
  ctx.arc(w * 0.44, -h * 1.02, w * 0.035, 0, Math.PI * 2);
  ctx.fill();
  // Legs, mid-stride.
  const step = Math.sin(frame * 14) * h * 0.12;
  ctx.strokeStyle = '#e8a33c';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-w * 0.08, -h * 0.06);
  ctx.lineTo(-w * 0.08 + step, 0);
  ctx.moveTo(w * 0.10, -h * 0.06);
  ctx.lineTo(w * 0.10 - step, 0);
  ctx.stroke();
  ctx.restore();
}

// Farmer Gus, red-faced, apron on, cleaver in hand, hot on Tom's tail.
export function drawFarmer(ctx, x, y, w, h, frame) {
  ctx.save();
  ctx.translate(x, y);
  const bob = Math.abs(Math.sin(frame * 10)) * 4;
  ctx.translate(0, -bob);
  // Legs.
  const step = Math.sin(frame * 10) * 10;
  ctx.strokeStyle = '#3a2c1e';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-8, -h * 0.42);
  ctx.lineTo(-8 + step, 0);
  ctx.moveTo(10, -h * 0.42);
  ctx.lineTo(10 - step, 0);
  ctx.stroke();
  // Overalls and shirt.
  ctx.fillStyle = '#2e5fa3';
  ctx.fillRect(-w * 0.30, -h * 0.62, w * 0.60, h * 0.24);
  ctx.fillStyle = '#c0392b';
  ctx.fillRect(-w * 0.32, -h * 0.88, w * 0.64, h * 0.30);
  ctx.fillStyle = '#f2ead8';
  ctx.fillRect(-w * 0.26, -h * 0.62, w * 0.52, h * 0.22);
  // Head, hat and moustache.
  ctx.fillStyle = '#e8b98a';
  ctx.beginPath();
  ctx.arc(0, -h * 0.96, w * 0.24, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f2e3c2';
  ctx.beginPath();
  ctx.ellipse(0, -h * 1.12, w * 0.34, h * 0.07, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-w * 0.16, -h * 1.30, w * 0.32, h * 0.16);
  ctx.fillStyle = '#5d3a1a';
  ctx.beginPath();
  ctx.ellipse(2, -h * 0.90, w * 0.12, h * 0.035, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(-w * 0.10, -h * 1.0, 3, 0, Math.PI * 2);
  ctx.arc(w * 0.10, -h * 1.0, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1a1a1a';
  ctx.beginPath();
  ctx.arc(-w * 0.10, -h * 1.0, 1.6, 0, Math.PI * 2);
  ctx.arc(w * 0.10, -h * 1.0, 1.6, 0, Math.PI * 2);
  ctx.fill();
  // Cleaver arm, raised and waving.
  const wave = Math.sin(frame * 8) * 0.3;
  ctx.save();
  ctx.translate(w * 0.30, -h * 0.80);
  ctx.rotate(-0.7 + wave);
  ctx.strokeStyle = '#e8b98a';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(16, -14);
  ctx.stroke();
  ctx.fillStyle = '#c8ccd2';
  ctx.fillRect(12, -34, 26, 22);
  ctx.fillStyle = '#5d3a1a';
  ctx.fillRect(8, -14, 8, 12);
  ctx.restore();
  ctx.restore();
}

export function drawOven(ctx, x, y, w, h, t) {
  ctx.save();
  ctx.translate(x, y);
  // Hot glowing oven with a turkey-shaped roast pan on top.
  const glow = 0.5 + Math.sin(t * 6) * 0.2;
  ctx.fillStyle = `rgba(255, 110, 30, ${0.25 + glow * 0.25})`;
  ctx.beginPath();
  ctx.ellipse(w / 2, -h * 0.1, w * 0.62, h * 0.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3c3c46';
  ctx.fillRect(0, -h, w, h);
  ctx.fillStyle = '#23232b';
  ctx.fillRect(w * 0.08, -h * 0.92, w * 0.84, h * 0.55);
  ctx.fillStyle = '#ff7a1a';
  ctx.beginPath();
  ctx.ellipse(w * 0.5, -h * 0.64, w * 0.30, h * 0.16, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffd23c';
  ctx.beginPath();
  ctx.ellipse(w * 0.5, -h * 0.64, w * 0.16, h * 0.08, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#c8ccd2';
  ctx.fillRect(w * 0.08, -h * 0.30, w * 0.84, h * 0.08);
  for (let i = 0; i < 3; i++) {
    ctx.fillStyle = '#ff5a3c';
    ctx.beginPath();
    ctx.arc(w * (0.25 + i * 0.25), -h * 0.26, 5, 0, Math.PI * 2);
    ctx.fill();
  }
  // Danger sign.
  ctx.fillStyle = '#f2e3c2';
  ctx.fillRect(w * 0.30, -h * 1.14, w * 0.40, h * 0.16);
  ctx.fillStyle = '#c0392b';
  ctx.font = `bold ${Math.round(h * 0.11)}px Trebuchet MS, sans-serif`;
  ctx.textAlign = 'center';
  ctx.fillText('HOT!', w * 0.5, -h * 1.01);
  ctx.restore();
}

export function drawKnife(ctx, x, y, w, h, angle) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = '#5d3a1a';
  ctx.fillRect(-w * 0.5, -h * 0.12, w * 0.34, h * 0.24);
  ctx.fillStyle = '#e8ecf2';
  ctx.beginPath();
  ctx.moveTo(-w * 0.16, -h * 0.30);
  ctx.lineTo(w * 0.5, 0);
  ctx.lineTo(-w * 0.16, h * 0.30);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#b8bec8';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-w * 0.10, 0);
  ctx.lineTo(w * 0.38, 0);
  ctx.stroke();
  ctx.restore();
}

export function drawCorn(ctx, x, y, r, t) {
  const bob = Math.sin(t * 5 + x * 0.05) * 3;
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.fillStyle = '#f2c230';
  ctx.beginPath();
  ctx.ellipse(0, 0, r * 0.62, r, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d9a41f';
  for (let i = -1; i <= 1; i++) {
    ctx.fillRect(i * 5 - 1, -r * 0.7, 2, r * 1.4);
  }
  ctx.fillStyle = '#7fae4c';
  ctx.beginPath();
  ctx.ellipse(-r * 0.5, r * 0.8, r * 0.5, r * 0.3, -0.6, 0, Math.PI * 2);
  ctx.ellipse(r * 0.5, r * 0.8, r * 0.5, r * 0.3, 0.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawPie(ctx, x, y, r, t) {
  const bob = Math.sin(t * 4 + x * 0.03) * 3;
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.fillStyle = '#e8862e';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.arc(0, 0, r, -Math.PI * 0.15, Math.PI * 0.55);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f2e3c2';
  ctx.beginPath();
  ctx.arc(0, 0, r, -Math.PI * 0.15, Math.PI * 0.55);
  ctx.arc(0, 0, r * 0.72, Math.PI * 0.55, -Math.PI * 0.15, true);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#c0392b';
  ctx.beginPath();
  ctx.arc(r * 0.28, r * 0.18, r * 0.12, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawHaystack(ctx, x, y, w, h) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#d9a41f';
  ctx.beginPath();
  ctx.moveTo(-w / 2, 0);
  ctx.quadraticCurveTo(-w * 0.42, -h * 0.9, 0, -h);
  ctx.quadraticCurveTo(w * 0.42, -h * 0.9, w / 2, 0);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#b8860b';
  ctx.lineWidth = 2;
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath();
    ctx.moveTo(i * w * 0.16, -h * 0.08);
    ctx.quadraticCurveTo(i * w * 0.20, -h * 0.55, i * w * 0.10, -h * 0.88);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawFence(ctx, x, y, w, h) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#8a5a2b';
  ctx.fillRect(0, -h * 0.55, w, h * 0.12);
  ctx.fillRect(0, -h * 0.28, w, h * 0.12);
  for (let i = 0; i <= 2; i++) {
    const px = (i / 2) * w;
    ctx.fillRect(px - 4, -h, 8, h);
  }
  ctx.restore();
}

export function drawPuddle(ctx, x, y, w) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#7a9cc6';
  ctx.beginPath();
  ctx.ellipse(w / 2, 0, w / 2, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  ctx.beginPath();
  ctx.ellipse(w * 0.35, -2, w * 0.16, 2.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}
