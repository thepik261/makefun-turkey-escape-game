// Turkey Run — the game itself: state machine, physics, the farmer's chase,
// collisions, scoring and the stage announcements.
import {
  VIEW_W, VIEW_H, GROUND_Y, GRAVITY, ESCAPE_DISTANCE,
  TURKEY, FARMER, LIVES_START, SCORE_CORN, SCORE_PIE, SCORE_PER_METRE,
  stageFor, runSpeed,
} from './config.js';
import {
  drawBackground, drawTurkey, drawFarmer, drawOven, drawKnife,
  drawCorn, drawPie, drawHaystack, drawFence, drawPuddle,
} from './sprites.js';
import { drawHud, drawTitle, drawPause, drawCaught, drawEscaped, drawToast } from './render.js';
import { makeWorld, updateWorld, turkeyHitsObstacle, turkeyHitsKnife } from './world.js';
import * as sfx from './audio.js';

export const PHASE = { TITLE: 'title', PLAY: 'play', PAUSED: 'paused', CAUGHT: 'caught', ESCAPED: 'escaped' };

export function makeGame(canvas) {
  const ctx = canvas.getContext('2d');
  const state = {
    phase: PHASE.TITLE,
    t: 0,
    frame: 0,
    score: 0,
    distance: 0,
    lives: LIVES_START,
    corn: 0,
    best: 0,
    farmerGap: FARMER.farGap,
    turkey: { x: TURKEY.x, y: GROUND_Y - TURKEY.h, w: TURKEY.w, h: TURKEY.h, vy: 0, jumps: 0, ducking: false, invincibleT: 0 },
    world: makeWorld(20261127),
    scroll: 0,
    toast: '',
    toastT: 0,
    stage: stageFor(0),
    stageAnnounced: '',
    muted: false,
    hiding: false,
    hideT: 0,
  };
  try {
    state.best = Number(window.localStorage.getItem('turkey-run-best') || 0) || 0;
  } catch { state.best = 0; }

  function saveBest() {
    if (state.distance > state.best) {
      state.best = state.distance;
      try { window.localStorage.setItem('turkey-run-best', String(Math.floor(state.best))); } catch { /* offline play: storage may be off */ }
    }
  }

  function startRun(seed) {
    state.phase = PHASE.PLAY;
    state.score = 0;
    state.distance = 0;
    state.lives = LIVES_START;
    state.corn = 0;
    state.farmerGap = FARMER.farGap;
    state.turkey = { x: TURKEY.x, y: GROUND_Y - TURKEY.h, w: TURKEY.w, h: TURKEY.h, vy: 0, jumps: 0, ducking: false, invincibleT: 0 };
    state.world = makeWorld(seed ?? (Date.now() % 2147483647));
    state.scroll = 0;
    state.stage = stageFor(0);
    state.stageAnnounced = '';
    state.hiding = false;
    state.hideT = 0;
    showToast('RUN, TOM! 🦃');
    sfx.soundGobble();
  }

  function showToast(text, seconds = 2) {
    state.toast = text;
    state.toastT = seconds;
  }

  function loseLife(reason) {
    const tk = state.turkey;
    if (tk.invincibleT > 0) return;
    state.lives -= 1;
    tk.invincibleT = 1.6;
    state.farmerGap = Math.max(FARMER.catchGap + 6, state.farmerGap - 70);
    if (state.lives <= 0) {
      state.phase = PHASE.CAUGHT;
      saveBest();
      sfx.soundCaught();
    } else {
      sfx.soundHit();
      showToast(reason);
    }
  }

  function update(dt) {
    state.t += dt;
    state.frame += dt;
    if (state.toastT > 0) state.toastT -= dt;
    if (state.phase === PHASE.TITLE || state.phase === PHASE.CAUGHT || state.phase === PHASE.ESCAPED) {
      state.scroll += 24 * dt;
      return;
    }
    if (state.phase !== PHASE.PLAY) return;

    const tk = state.turkey;
    const speed = runSpeed(state.distance);
    state.distance += (speed * dt) / 18; // ~18 px per metre
    state.score += SCORE_PER_METRE * speed * dt / 18;
    state.scroll += speed * dt;

    const stage = stageFor(state.distance);
    if (stage !== state.stage) {
      state.stage = stage;
      showToast(`${stage.name} — ${stage.hint}`, 2.6);
      sfx.soundGobble();
    }

    // Farmer: closes in whenever Tom stumbles, drifts back on clean running.
    if (tk.invincibleT > 0) {
      state.farmerGap = Math.max(FARMER.catchGap, state.farmerGap - FARMER.closeRate * dt * 1.6);
    } else if (state.hiding) {
      state.farmerGap = Math.min(FARMER.farGap, state.farmerGap + FARMER.openRate * dt * 2.5);
    } else {
      state.farmerGap = Math.min(FARMER.farGap, state.farmerGap + FARMER.openRate * dt);
    }
    if (state.farmerGap <= FARMER.catchGap) {
      state.phase = PHASE.CAUGHT;
      saveBest();
      sfx.soundCaught();
      return;
    }

    // Turkey physics.
    tk.vy += GRAVITY * dt;
    tk.y += tk.vy * dt;
    if (tk.y >= GROUND_Y - tk.h) {
      tk.y = GROUND_Y - tk.h;
      tk.vy = 0;
      tk.jumps = 0;
    }
    if (tk.invincibleT > 0) tk.invincibleT -= dt;
    tk.ducking = false;
    state.hiding = false;

    updateWorld(state.world, dt, state.distance, speed, GROUND_Y);

    // Ducking / hiding: only on the ground, inside a haystack's shadow.
    const duckHeld = game.input.duckHeld;
    if (duckHeld && tk.y >= GROUND_Y - tk.h - 1) {
      tk.ducking = true;
      const nearHay = state.world.obstacles.some(
        (o) => o.kind === 'hay' && Math.abs(o.x + o.w / 2 - (tk.x + tk.w / 2)) < 70);
      if (nearHay) {
        state.hiding = true;
        state.hideT += dt;
        if (state.hideT > 0.4) {
          state.farmerGap = Math.min(FARMER.farGap, state.farmerGap + 26 * dt);
        }
      }
    } else {
      state.hideT = 0;
    }

    const height = tk.ducking ? TURKEY.duckH : TURKEY.h;
    const hitBox = { x: tk.x, y: tk.y + (TURKEY.h - height), w: tk.w, h: height };

    // Obstacle collisions.
    for (const o of state.world.obstacles) {
      if (!o.passed && o.x + o.w < tk.x) {
        o.passed = true;
        state.score += 10;
      }
      if (o.kind === 'puddle') {
        if (turkeyHitsObstacle(hitBox, o) && tk.vy === 0) {
          state.farmerGap = Math.max(FARMER.catchGap + 4, state.farmerGap - 46);
          sfx.soundStumble();
          showToast('Slipped in the mud! The farmer gains!');
          o.x = -9999; // one stumble per puddle
        }
        continue;
      }
      if (turkeyHitsObstacle(hitBox, o)) {
        if (state.hiding && o.kind === 'hay') continue;
        loseLife(o.kind === 'oven' ? 'TOO HOT! The oven singed your feathers!' : 'Ouch! That hurt!');
        o.x = -9999;
        if (state.phase !== PHASE.PLAY) return;
      }
    }
    // Falling knives.
    for (const k of state.world.knives) {
      if (turkeyHitsKnife(hitBox, k)) {
        loseLife('A carving knife! Dodge the falling blades!');
        k.stuckT = 99;
        if (state.phase !== PHASE.PLAY) return;
      }
    }
    // Pickups.
    for (const p of state.world.pickups) {
      if (p.got) continue;
      const dx = p.x - (tk.x + tk.w / 2);
      const dy = p.y - (tk.y + tk.h / 2);
      if (Math.abs(dx) < 42 && Math.abs(dy) < 46) {
        p.got = true;
        if (p.kind === 'corn') {
          state.corn += 1;
          state.score += SCORE_CORN;
          sfx.soundCorn();
        } else {
          state.lives = Math.min(3, state.lives + 1);
          state.score += SCORE_PIE;
          showToast('Pumpkin pie! +1 life, +150!');
          sfx.soundPie();
        }
      }
    }

    if (state.distance >= ESCAPE_DISTANCE) {
      state.phase = PHASE.ESCAPED;
      saveBest();
      sfx.soundEscaped();
    }
    // Score stays a float while running (floored only for display): flooring
    // it here every frame would erase the sub-point gain from each metre.
  }

  function render() {
    const tk = state.turkey;
    drawBackground(ctx, state.stage, state.scroll, VIEW_W, VIEW_H, GROUND_Y);
    // Pickups and hazards.
    for (const p of state.world.pickups) {
      if (p.kind === 'corn') drawCorn(ctx, p.x, p.y, p.r, state.t);
      else drawPie(ctx, p.x, p.y, p.r, state.t);
    }
    for (const o of state.world.obstacles) {
      if (o.kind === 'fence') drawFence(ctx, o.x, GROUND_Y, o.w, o.h);
      else if (o.kind === 'hay') drawHaystack(ctx, o.x, GROUND_Y, o.w, o.h);
      else if (o.kind === 'puddle') drawPuddle(ctx, o.x, GROUND_Y, o.w);
      else if (o.kind === 'oven') drawOven(ctx, o.x, GROUND_Y, o.w, o.h, state.t);
    }
    for (const k of state.world.knives) {
      drawKnife(ctx, k.x, k.y, 52, 20, k.angle);
    }
    // Farmer chases from the left; Tom runs ahead of him.
    const farmerX = tk.x - state.farmerGap;
    if (state.phase !== PHASE.TITLE) {
      drawFarmer(ctx, farmerX, GROUND_Y, 58, 92, state.frame);
    }
    if (!state.hiding) {
      // drawTurkey takes the feet as y; the turkey's top is tk.y.
      const h = tk.ducking ? TURKEY.duckH : TURKEY.h;
      drawTurkey(ctx, tk.x, tk.y + TURKEY.h, TURKEY.w, h, state.frame, tk.ducking, tk.invincibleT > 0);
    } else {
      // Hidden in the hay: only a tail feather pokes out.
      ctx.save();
      ctx.fillStyle = '#b4551f';
      ctx.beginPath();
      ctx.ellipse(tk.x + 10, GROUND_Y - 46, 8, 20, 0.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    if (state.phase === PHASE.PLAY || state.phase === PHASE.PAUSED) {
      drawHud(ctx, {
        score: Math.floor(state.score),
        distance: state.distance,
        lives: state.lives,
        farmerGap: state.farmerGap,
        stage: state.stage,
        muted: state.muted,
      });
      drawToast(ctx, state.toastT > 0 ? state.toast : '');
    }
    if (state.phase === PHASE.TITLE) drawTitle(ctx, state.best, state.t);
    if (state.phase === PHASE.PAUSED) drawPause(ctx);
    if (state.phase === PHASE.CAUGHT) drawCaught(ctx, state);
    if (state.phase === PHASE.ESCAPED) drawEscaped(ctx, state);
  }

  function jump() {
    const tk = state.turkey;
    if (state.phase === PHASE.TITLE) { startRun(); return; }
    if (state.phase === PHASE.CAUGHT || state.phase === PHASE.ESCAPED) { startRun(); return; }
    if (state.phase === PHASE.PAUSED) return;
    if (tk.jumps === 0 && tk.y >= GROUND_Y - tk.h - 1) {
      tk.vy = TURKEY.jumpV;
      tk.jumps = 1;
      sfx.soundJump();
    } else if (tk.jumps === 1) {
      tk.vy = TURKEY.doubleJumpV;
      tk.jumps = 2;
      sfx.soundDoubleJump();
    }
  }

  const game = {
    state,
    input: null,
    jump,
    startRun,
    setMuted(m) { state.muted = m; },
    togglePause() {
      if (state.phase === PHASE.PLAY) state.phase = PHASE.PAUSED;
      else if (state.phase === PHASE.PAUSED) state.phase = PHASE.PLAY;
    },
    // Deterministic scenes for screenshots (?shot=start|play|end|escaped).
    applyShot(shot, seed) {
      state.frozen = true; // screenshots must not drift while the page sits
      if (shot === 'start') {
        state.phase = PHASE.TITLE;
        state.best = 412;
      } else if (shot === 'play') {
        startRun(seed ?? 7);
        // Fast-forward the run so the shot shows a busy mid-game scene.
        // A simple autopilot jumps the near hazards, so the scene stays
        // a clean run with lives and score intact.
        const step = 1 / 60;
        for (let i = 0; i < 60 * 14; i++) {
          const tk = state.turkey;
          const near = state.world.obstacles.find(
            (o) => o.x > tk.x - 10 && o.x < tk.x + 250 && o.kind !== 'puddle');
          const knifeNear = state.world.knives.some(
            (k) => !k.stuck && k.y > 180 && Math.abs(k.x - (tk.x + 30)) < 60);
          if ((near || knifeNear) && tk.y >= GROUND_Y - tk.h - 1) jump();
          update(step);
          if (state.phase !== PHASE.PLAY) startRun(seed ?? 7);
        }
        // Settle the turkey back on the ground so the still reads as a run.
        for (let i = 0; i < 40; i++) {
          const tk = state.turkey;
          if (tk.y >= GROUND_Y - tk.h - 1) break;
          const near = state.world.obstacles.find(
            (o) => o.x > tk.x - 10 && o.x < tk.x + 250 && o.kind !== 'puddle');
          if (near) jump();
          update(step);
          if (state.phase !== PHASE.PLAY) break;
        }
        state.toast = 'Grab the corn! +25';
        state.toastT = 5;
      } else if (shot === 'end') {
        startRun(seed ?? 11);
        const step = 1 / 60;
        for (let i = 0; i < 60 * 6; i++) update(step);
        state.lives = 0;
        state.phase = PHASE.CAUGHT;
        state.score = 1840;
        state.distance = 512;
        state.corn = 14;
      } else if (shot === 'escaped') {
        startRun(seed ?? 3);
        state.distance = ESCAPE_DISTANCE;
        state.score = 9840;
        state.corn = 31;
        state.phase = PHASE.ESCAPED;
      }
    },
    frame(now) {
      const dt = Math.min(0.05, (now - (game._last ?? now)) / 1000 || 0.016);
      game._last = now;
      if (!state.frozen) {
        if (game.input && game.input.consumeJump()) jump();
        update(dt);
      }
      render();
    },
  };
  return game;
}
