// Turkey Run — the HUD and the screens: title, pause, caught and escaped.
// Everything is drawn on the same canvas so screenshots show the real game.
import { VIEW_W, VIEW_H, GROUND_Y, ESCAPE_DISTANCE } from './config.js';

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = 'rgba(43, 26, 18, 0.82)';
  ctx.strokeStyle = '#f2b64c';
  ctx.lineWidth = 3;
  roundRect(ctx, x, y, w, h, 16);
  ctx.fill();
  ctx.stroke();
}

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function centreText(ctx, text, y, size, color, bold = true) {
  ctx.fillStyle = color;
  ctx.font = `${bold ? 'bold ' : ''}${size}px Trebuchet MS, Verdana, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, VIEW_W / 2, y);
}

export function drawHud(ctx, state) {
  const { score, distance, lives, farmerGap, stage, muted } = state;
  ctx.save();
  // Top bar.
  ctx.fillStyle = 'rgba(43, 26, 18, 0.72)';
  roundRect(ctx, 12, 10, VIEW_W - 24, 56, 12);
  ctx.fill();
  ctx.fillStyle = '#ffd98a';
  ctx.font = 'bold 24px Trebuchet MS, Verdana, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(`SCORE ${score}`, 28, 38);
  ctx.fillStyle = '#f6e3c2';
  ctx.font = 'bold 20px Trebuchet MS, Verdana, sans-serif';
  ctx.fillText(`${Math.floor(distance)} m / ${ESCAPE_DISTANCE} m`, 300, 38);
  // Lives as hearts.
  for (let i = 0; i < 3; i++) {
    const hx = 560 + i * 34;
    ctx.fillStyle = i < lives ? '#e63946' : 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    ctx.arc(hx, 34, 9, 0, Math.PI * 2);
    ctx.arc(hx + 14, 34, 9, 0, Math.PI * 2);
    ctx.moveTo(hx - 8, 38);
    ctx.lineTo(hx + 7, 52);
    ctx.lineTo(hx + 22, 38);
    ctx.closePath();
    ctx.fill();
  }
  // Stage badge.
  ctx.fillStyle = '#f2b64c';
  ctx.font = 'bold 17px Trebuchet MS, Verdana, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(stage.name, VIEW_W - 28, 30);
  ctx.fillStyle = muted ? '#e63946' : '#d9b98a';
  ctx.font = '15px Trebuchet MS, Verdana, sans-serif';
  ctx.fillText(muted ? 'MUTED (M)' : 'SOUND ON (M)', VIEW_W - 28, 52);
  // Distance progress bar.
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  roundRect(ctx, 28, 74, 300, 10, 5);
  ctx.fill();
  ctx.fillStyle = '#7fae4c';
  roundRect(ctx, 28, 74, 300 * Math.min(1, distance / ESCAPE_DISTANCE), 10, 5);
  ctx.fill();
  // Farmer proximity: the closer the red bar, the closer Gus is.
  ctx.fillStyle = 'rgba(43, 26, 18, 0.72)';
  roundRect(ctx, VIEW_W - 268, 74, 240, 26, 8);
  ctx.fill();
  ctx.fillStyle = '#f6e3c2';
  ctx.font = 'bold 13px Trebuchet MS, Verdana, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('FARMER', VIEW_W - 258, 87);
  const danger = 1 - Math.min(1, Math.max(0, (farmerGap - 46) / 164));
  ctx.fillStyle = danger > 0.66 ? '#e63946' : danger > 0.33 ? '#f2a93b' : '#7fae4c';
  roundRect(ctx, VIEW_W - 178, 79, 140 * danger, 16, 6);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 12px Trebuchet MS, Verdana, sans-serif';
  ctx.textAlign = 'center';
  const label = danger > 0.66 ? 'HE IS RIGHT BEHIND YOU!' : danger > 0.33 ? 'HE IS GAINING!' : 'KEEP RUNNING!';
  const lw = ctx.measureText(label).width + 20;
  ctx.fillStyle = 'rgba(43, 26, 18, 0.72)';
  roundRect(ctx, VIEW_W - 28 - lw, 106, lw, 22, 8);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.fillText(label, VIEW_W - 28 - lw / 2, 118);
  ctx.restore();
}

export function drawTitle(ctx, best, t) {
  ctx.save();
  ctx.fillStyle = 'rgba(43, 26, 18, 0.45)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  panel(ctx, VIEW_W / 2 - 330, 56, 660, 428);
  centreText(ctx, '🦃 TURKEY RUN 🦃', 108, 46, '#ffd98a');
  centreText(ctx, 'The Great Thanksgiving Escape', 152, 24, '#f6e3c2');
  centreText(ctx, 'Tom the turkey is on the menu tonight.', 196, 19, '#f6e3c2', false);
  centreText(ctx, 'Outrun Farmer Gus, dodge the oven and', 222, 19, '#f6e3c2', false);
  centreText(ctx, 'the carving knives — and reach freedom 1000 m away!', 248, 19, '#f6e3c2', false);
  centreText(ctx, 'JUMP  Space / ↑ / Click    •    DUCK  ↓', 300, 20, '#ffd98a');
  centreText(ctx, 'Double-jump to clear the oven. Duck under knives.', 330, 17, '#d9b98a', false);
  centreText(ctx, 'Grab corn +25, pumpkin pie +150. Hide in the hay!', 356, 17, '#d9b98a', false);
  const pulse = 0.7 + Math.sin(t * 4) * 0.3;
  ctx.fillStyle = `rgba(255, 217, 138, ${pulse})`;
  ctx.font = 'bold 26px Trebuchet MS, Verdana, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('▶  PRESS SPACE OR CLICK TO RUN  ◀', VIEW_W / 2, 412);
  if (best > 0) centreText(ctx, `Best escape so far: ${Math.floor(best)} m`, 452, 17, '#d9b98a', false);
  ctx.restore();
}

export function drawPause(ctx) {
  ctx.save();
  ctx.fillStyle = 'rgba(43, 26, 18, 0.55)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  panel(ctx, VIEW_W / 2 - 220, VIEW_H / 2 - 80, 440, 160);
  centreText(ctx, 'PAUSED', VIEW_H / 2 - 30, 40, '#ffd98a');
  centreText(ctx, 'Press P to keep running', VIEW_H / 2 + 24, 19, '#f6e3c2', false);
  ctx.restore();
}

export function drawCaught(ctx, state) {
  ctx.save();
  ctx.fillStyle = 'rgba(60, 10, 10, 0.55)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  panel(ctx, VIEW_W / 2 - 330, 70, 660, 400);
  centreText(ctx, 'CAUGHT!', 126, 52, '#ff6b5e');
  centreText(ctx, 'Farmer Gus got you — dinner is served.', 178, 21, '#f6e3c2', false);
  centreText(ctx, 'Well… almost. Tom wiggled free once before.', 206, 17, '#d9b98a', false);
  centreText(ctx, `SCORE  ${Math.floor(state.score)}`, 268, 30, '#ffd98a');
  centreText(ctx, `DISTANCE  ${Math.floor(state.distance)} m  •  CORN  ${state.corn}`, 306, 20, '#f6e3c2');
  centreText(ctx, `BEST  ${Math.floor(Math.max(state.best, state.distance))} m`, 336, 20, '#f6e3c2');
  const pulse = 0.7 + Math.sin(state.t * 4) * 0.3;
  ctx.fillStyle = `rgba(255, 217, 138, ${pulse})`;
  ctx.font = 'bold 24px Trebuchet MS, Verdana, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('PRESS R OR CLICK TO RUN AGAIN', VIEW_W / 2, 410);
  ctx.restore();
}

export function drawEscaped(ctx, state) {
  ctx.save();
  ctx.fillStyle = 'rgba(20, 50, 20, 0.45)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  panel(ctx, VIEW_W / 2 - 330, 70, 660, 400);
  centreText(ctx, '🎉 ESCAPED! 🎉', 126, 50, '#8fe388');
  centreText(ctx, 'Tom cleared the kitchen, leapt the fence', 178, 21, '#f6e3c2', false);
  centreText(ctx, 'and vanished into the autumn woods. No turkey dinner tonight!', 206, 21, '#f6e3c2', false);
  centreText(ctx, `SCORE  ${Math.floor(state.score)}`, 268, 30, '#ffd98a');
  centreText(ctx, `DISTANCE  ${Math.floor(state.distance)} m  •  CORN  ${state.corn}`, 306, 20, '#f6e3c2');
  centreText(ctx, `BEST  ${Math.floor(Math.max(state.best, state.distance))} m`, 336, 20, '#f6e3c2');
  const pulse = 0.7 + Math.sin(state.t * 4) * 0.3;
  ctx.fillStyle = `rgba(255, 217, 138, ${pulse})`;
  ctx.font = 'bold 24px Trebuchet MS, Verdana, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('PRESS R OR CLICK TO RUN AGAIN', VIEW_W / 2, 410);
  ctx.restore();
}

export function drawToast(ctx, text) {
  if (!text) return;
  ctx.save();
  ctx.font = 'bold 22px Trebuchet MS, Verdana, sans-serif';
  ctx.textAlign = 'center';
  const w = ctx.measureText(text).width + 36;
  ctx.fillStyle = 'rgba(43, 26, 18, 0.8)';
  roundRect(ctx, VIEW_W / 2 - w / 2, 132, w, 40, 10);
  ctx.fill();
  ctx.fillStyle = '#ffd98a';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, VIEW_W / 2, 153);
  ctx.restore();
}
