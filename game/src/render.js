// Feathered Fugitive — everything the player sees.
// One job: paint the world, the HUD and the menus, and remember where the
// clickable buttons are so the game can answer mouse clicks.

import { VIEW, GROUND_Y, GOAL_DISTANCE, TUNING, stageFor } from './config.js';
import { drawTurkey, drawFarmer, drawKnife, drawOven, drawHaystack, drawCorn, drawFence, drawTree, drawBarn, drawGate, drawCloud } from './sprites.js';

export class Renderer {
  constructor(ctx) {
    this.ctx = ctx;
    this.buttons = []; // {id, x, y, w, h} rebuilt every frame
  }

  button(id, x, y, w, h, label, sub) {
    const ctx = this.ctx;
    this.buttons.push({ id, x, y, w, h });
    const hover = this.mouse && this.mouse.x >= x && this.mouse.x <= x + w && this.mouse.y >= y && this.mouse.y <= y + h;
    ctx.save();
    ctx.fillStyle = hover ? '#ffb02e' : '#ff8c1a';
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 12);
    ctx.fill();
    ctx.strokeStyle = '#7a3d0a';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = '#2b1808';
    ctx.textAlign = 'center';
    ctx.font = 'bold 24px sans-serif';
    ctx.fillText(label, x + w / 2, y + (sub ? 30 : 36));
    if (sub) {
      ctx.font = '15px sans-serif';
      ctx.fillText(sub, x + w / 2, y + 52);
    }
    ctx.restore();
  }

  panel(x, y, w, h) {
    const ctx = this.ctx;
    ctx.fillStyle = 'rgba(43, 24, 8, 0.78)';
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 14);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 176, 46, 0.7)';
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  draw(game, world, mouse) {
    const ctx = this.ctx;
    this.mouse = mouse;
    this.buttons = [];
    ctx.save();
    if (game.shake > 0) {
      ctx.translate((Math.random() - 0.5) * game.shake, (Math.random() - 0.5) * game.shake);
    }
    this.drawSky(game, world);
    this.drawGround(game, world);
    this.drawEntities(game, world);
    drawFarmer(ctx, game.farmer.x, GROUND_Y, game.farmer.runPhase, game.farmer.pose);
    const t = game.turkey;
    drawTurkey(ctx, t.x, t.y, t.runPhase, {
      hidden: t.hidden,
      dashing: game.dash.active,
      invulnerable: game.invuln > 0,
      blink: game.time,
    });
    this.drawParticles(game);
    ctx.restore();

    if (game.state === 'playing' || game.state === 'paused') this.drawHud(game);
    if (game.state === 'title') this.drawTitle(game);
    if (game.state === 'paused') this.drawPaused(game);
    if (game.state === 'caught') this.drawEnd(game, false);
    if (game.state === 'escaped') this.drawEnd(game, true);

    if (game.flash > 0) {
      ctx.fillStyle = `rgba(226, 59, 46, ${game.flash * 0.45})`;
      ctx.fillRect(0, 0, VIEW.w, VIEW.h);
    }
  }

  drawSky(game, world) {
    const ctx = this.ctx;
    const stage = stageFor(game.distance);
    const grad = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
    grad.addColorStop(0, stage.skyTop);
    grad.addColorStop(1, stage.skyBottom);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, VIEW.w, GROUND_Y + 4);

    // Sun.
    ctx.fillStyle = '#fff0b8';
    ctx.beginPath();
    ctx.arc(830, 66, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 240, 184, 0.4)';
    ctx.beginPath();
    ctx.arc(830, 66, 48, 0, Math.PI * 2);
    ctx.fill();

    for (const c of world.clouds) drawCloud(ctx, c.x, c.y, c.s);

    // Rolling hills, two layers of parallax.
    ctx.fillStyle = stage.hill;
    ctx.beginPath();
    ctx.moveTo(0, GROUND_Y);
    for (let x = 0; x <= VIEW.w; x += 60) {
      ctx.lineTo(x, GROUND_Y - 70 - Math.sin((x + game.distance * 9) * 0.006) * 26);
    }
    ctx.lineTo(VIEW.w, GROUND_Y);
    ctx.closePath();
    ctx.fill();

    for (const b of world.barns) drawBarn(ctx, b.x, GROUND_Y, 0.9);
    for (const tr of world.trees) drawTree(ctx, tr.x, GROUND_Y + 4, tr.s, tr.tint);
  }

  drawGround(game, world) {
    const ctx = this.ctx;
    const stage = stageFor(game.distance);
    ctx.fillStyle = stage.ground;
    ctx.fillRect(0, GROUND_Y, VIEW.w, VIEW.h - GROUND_Y);
    ctx.fillStyle = stage.grass;
    ctx.fillRect(0, GROUND_Y, VIEW.w, 12);
    // Dirt speckles scrolling with the world.
    ctx.fillStyle = 'rgba(0,0,0,0.12)';
    const off = (game.distance * 28) % 48;
    for (let x = -off; x < VIEW.w; x += 48) {
      ctx.fillRect(x, GROUND_Y + 34, 18, 4);
      ctx.fillRect(x + 24, GROUND_Y + 62, 12, 4);
    }
    // Stage signpost at each boundary.
    const stageStarts = [0, 250, 550, 800];
    for (const s of stageStarts) {
      const px = 960 - (game.distance - s) * 28;
      if (px > -40 && px < VIEW.w + 40 && game.distance >= s) {
        ctx.fillStyle = '#5a3a22';
        ctx.fillRect(px - 3, GROUND_Y - 64, 6, 64);
        ctx.fillStyle = '#fff3d6';
        ctx.beginPath();
        ctx.roundRect(px - 52, GROUND_Y - 92, 104, 26, 5);
        ctx.fill();
        ctx.fillStyle = '#2b1808';
        ctx.font = 'bold 12px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(stageFor(s).name, px, GROUND_Y - 74);
      }
    }
  }

  drawEntities(game, world) {
    const ctx = this.ctx;
    for (const e of world.entities) {
      if (e.taken) continue;
      if (e.kind === 'fence') drawFence(ctx, e.x, e.y);
      else if (e.kind === 'oven') drawOven(ctx, e.x, e.y, game.time);
      else if (e.kind === 'hay') drawHaystack(ctx, e.x, e.y, game.time);
      else if (e.kind === 'corn') drawCorn(ctx, e.x, e.y, e.golden, game.time);
      else if (e.kind === 'knife') drawKnife(ctx, e.x, e.y, e.rot);
      else if (e.kind === 'gate') drawGate(ctx, e.x, e.y, game.time);
    }
    // The farmer's thrown knife telegraph: a red "!" over his head.
    if (game.farmer.telegraph > 0) {
      ctx.fillStyle = '#e23b2e';
      ctx.font = 'bold 30px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('!', game.farmer.x, GROUND_Y - 130);
    }
    // "HIDE!" hint above a nearby haystack when the farmer is about to throw.
    if (game.state === 'playing' && game.farmer.throwTimer < 1.1) {
      const hay = world.entities.find((e) => e.kind === 'hay' && e.x > 120 && e.x < 560);
      if (hay) {
        ctx.fillStyle = '#fff3d6';
        ctx.font = 'bold 16px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('HIDE! (DOWN)', hay.x, GROUND_Y - 76);
      }
    }
  }

  drawParticles(game) {
    const ctx = this.ctx;
    for (const p of game.particles) {
      ctx.globalAlpha = Math.max(0, p.life / p.max);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  drawHud(game) {
    const ctx = this.ctx;
    const t = game.turkey;
    ctx.textAlign = 'left';

    // Score panel.
    this.panel(14, 12, 218, 74);
    ctx.fillStyle = '#fff3d6';
    ctx.font = 'bold 13px sans-serif';
    ctx.fillText('SCORE', 28, 32);
    ctx.font = 'bold 30px sans-serif';
    ctx.fillText(String(game.score), 28, 64);
    ctx.font = 'bold 13px sans-serif';
    ctx.fillStyle = '#ffb02e';
    ctx.fillText(`${Math.floor(game.distance)} m / ${GOAL_DISTANCE} m`, 130, 32);

    // Distance progress bar to the forest gate.
    const bx = 248, bw = 430;
    ctx.fillStyle = 'rgba(43, 24, 8, 0.72)';
    ctx.beginPath();
    ctx.roundRect(bx - 8, 14, bw + 16, 30, 10);
    ctx.fill();
    ctx.fillStyle = '#5a3a22';
    ctx.beginPath();
    ctx.roundRect(bx, 22, bw, 14, 7);
    ctx.fill();
    ctx.fillStyle = '#7ed957';
    ctx.beginPath();
    ctx.roundRect(bx, 22, Math.max(14, (bw * game.distance) / GOAL_DISTANCE), 14, 7);
    ctx.fill();
    ctx.fillStyle = '#fff3d6';
    ctx.font = 'bold 13px sans-serif';
    ctx.fillText('FOREST GATE →', bx + 6, 33);
    // Stage markers.
    ctx.fillStyle = '#fff3d6';
    for (const s of [250, 550, 800]) {
      const mx = bx + (bw * s) / GOAL_DISTANCE;
      ctx.fillRect(mx, 20, 2, 18);
    }
    ctx.fillStyle = 'rgba(43, 24, 8, 0.72)';
    ctx.beginPath();
    ctx.roundRect(bx - 8, 46, 190, 22, 8);
    ctx.fill();
    ctx.fillStyle = '#ffb02e';
    ctx.font = 'bold 13px sans-serif';
    ctx.fillText(stageFor(game.distance).name, bx, 60);

    // Lives: hearts.
    ctx.font = '26px sans-serif';
    let hearts = '';
    for (let i = 0; i < TUNING.maxLives; i++) hearts += i < game.lives ? '♥ ' : '♡ ';
    ctx.fillStyle = '#ff5a4a';
    ctx.fillText(hearts, 700, 42);

    // Farmer gap meter: how close dinner is.
    this.panel(700, 52, 246, 34);
    ctx.fillStyle = '#ffb02e';
    ctx.font = 'bold 12px sans-serif';
    ctx.fillText('FARMER', 712, 66);
    ctx.fillStyle = '#5a3a22';
    ctx.beginPath();
    ctx.roundRect(772, 58, 150, 12, 6);
    ctx.fill();
    const gapFrac = Math.max(0, Math.min(1, game.gap / TUNING.startGap));
    ctx.fillStyle = game.gap < 6 ? '#e23b2e' : '#7ed957';
    ctx.beginPath();
    ctx.roundRect(772, 58, 150 * gapFrac, 12, 6);
    ctx.fill();
    ctx.fillStyle = '#fff3d6';
    ctx.font = 'bold 12px sans-serif';
    ctx.fillText(`${game.gap.toFixed(0)}m`, 928, 68);

    // Stamina bar for the dash.
    this.panel(14, 96, 218, 30);
    ctx.fillStyle = '#ffb02e';
    ctx.font = 'bold 12px sans-serif';
    ctx.fillText('DASH', 28, 116);
    ctx.fillStyle = '#5a3a22';
    ctx.beginPath();
    ctx.roundRect(78, 104, 140, 12, 6);
    ctx.fill();
    ctx.fillStyle = game.dash.cooldown > 0 ? '#8a8a8a' : '#37b6ff';
    ctx.beginPath();
    ctx.roundRect(78, 104, 140 * (game.stamina / TUNING.staminaMax), 12, 6);
    ctx.fill();
    if (game.dash.cooldown > 0) {
      ctx.fillStyle = '#fff3d6';
      ctx.fillText('…', 224, 116);
    }

    // Dash hint at the start of a run.
    if (game.distance < 60 && game.state === 'playing') {
      ctx.fillStyle = 'rgba(43, 24, 8, 0.8)';
      ctx.beginPath();
      ctx.roundRect(330, 470, 300, 34, 10);
      ctx.fill();
      ctx.fillStyle = '#fff3d6';
      ctx.font = 'bold 15px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('SPACE jump · SHIFT dash · ↓ hide in hay', 480, 492);
    }
    ctx.textAlign = 'left';
  }

  drawTitle(game) {
    const ctx = this.ctx;
    ctx.fillStyle = 'rgba(43, 24, 8, 0.45)';
    ctx.fillRect(0, 0, VIEW.w, VIEW.h);
    ctx.textAlign = 'center';

    ctx.fillStyle = '#fff3d6';
    ctx.font = 'bold 64px sans-serif';
    ctx.shadowColor = '#7a3d0a';
    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 4;
    ctx.fillText('FEATHERED', 480, 130);
    ctx.fillText('FUGITIVE', 480, 196);
    ctx.shadowOffsetY = 0;
    ctx.fillStyle = '#ffb02e';
    ctx.font = 'bold 22px sans-serif';
    ctx.fillText('— Escape the Thanksgiving Table —', 480, 232);

    this.panel(200, 252, 560, 108);
    ctx.fillStyle = '#fff3d6';
    ctx.font = '16px sans-serif';
    ctx.fillText('Thanksgiving is coming and YOU are the main course.', 480, 282);
    ctx.fillText('Outrun the farmer, dodge his carving knives,', 480, 306);
    ctx.fillText('leap the ovens and reach the forest gate, 1000 m away.', 480, 330);
    ctx.fillStyle = '#ffb02e';
    ctx.font = 'bold 15px sans-serif';
    ctx.fillText('SPACE / CLICK jump · SHIFT dash · DOWN hide in haystacks', 480, 352);

    this.button('start', 360, 382, 240, 56, '▶  START THE ESCAPE');
    ctx.fillStyle = '#fff3d6';
    ctx.font = '15px sans-serif';
    ctx.fillText('Best score: ' + game.best + '   ·   M mute · P pause', 480, 466);
    ctx.fillStyle = '#ffe9b0';
    ctx.font = 'italic 14px sans-serif';
    ctx.fillText('A 100% original game — drawn, scored and coded from scratch.', 480, 492);
    ctx.textAlign = 'left';
  }

  drawPaused(game) {
    const ctx = this.ctx;
    ctx.fillStyle = 'rgba(43, 24, 8, 0.55)';
    ctx.fillRect(0, 0, VIEW.w, VIEW.h);
    ctx.textAlign = 'center';
    this.panel(330, 180, 300, 150);
    ctx.fillStyle = '#fff3d6';
    ctx.font = 'bold 34px sans-serif';
    ctx.fillText('PAUSED', 480, 232);
    ctx.font = '16px sans-serif';
    ctx.fillText('The farmer waits for no turkey.', 480, 264);
    ctx.fillText('Press P or click Resume to keep running.', 480, 288);
    this.button('resume', 390, 300, 180, 44, 'RESUME');
    ctx.textAlign = 'left';
  }

  drawEnd(game, escaped) {
    const ctx = this.ctx;
    ctx.fillStyle = escaped ? 'rgba(20, 60, 20, 0.5)' : 'rgba(60, 10, 5, 0.55)';
    ctx.fillRect(0, 0, VIEW.w, VIEW.h);
    ctx.textAlign = 'center';
    const s = game.endStats || { score: game.score, distance: Math.floor(game.distance), best: game.best, stage: '' };

    this.panel(200, 96, 560, 300);
    ctx.fillStyle = escaped ? '#7ed957' : '#ff8a70';
    ctx.font = 'bold 52px sans-serif';
    ctx.fillText(escaped ? 'ESCAPED!' : 'CAUGHT!', 480, 162);
    ctx.fillStyle = '#fff3d6';
    ctx.font = '20px sans-serif';
    ctx.fillText(
      escaped ? 'You burst through the forest gate — free at last!' : game.endReason || 'Dinner is served…',
      480, 198,
    );
    ctx.font = 'bold 22px sans-serif';
    ctx.fillText(`SCORE  ${s.score}`, 480, 246);
    ctx.fillStyle = '#ffe9b0';
    ctx.font = '16px sans-serif';
    ctx.fillText(`Distance  ${s.distance} m  ·  Best  ${s.best}  ·  Reached ${s.stage}`, 480, 276);
    ctx.fillStyle = '#fff3d6';
    ctx.font = '16px sans-serif';
    ctx.fillText(
      escaped ? 'The farmer is still searching the cornfield. Run again?' : 'The farmer is already sharpening his knives. Run again?',
      480, 306,
    );
    this.button('restart', 360, 326, 240, 52, '↻  RUN AGAIN  (R)');
    ctx.textAlign = 'left';
  }
}
