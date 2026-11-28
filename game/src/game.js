// Feathered Fugitive — the game itself: state, physics, the farmer's hunt.
// One job: run the escape. Everything the player can do, everything that
// can catch them, and the score they chase lives in this file.

import { GROUND_Y, GOAL_DISTANCE, TUNING, TURKEY_X, speedFor, stageFor } from './config.js';
import { World } from './world.js';

const TURKEY_W = 44;
const TURKEY_H = 46;

export class Game {
  constructor(audio, seed = 20261128) {
    this.audio = audio;
    this.seed = seed;
    this.world = new World(seed);
    this.best = 0;
    try {
      this.best = Number(window.localStorage.getItem('feathered-fugitive-best') || 0) || 0;
    } catch (err) { this.best = 0; }
    this.reset();
  }

  reset() {
    this.state = 'title'; // title | playing | paused | caught | escaped
    this.time = 0;
    this.distance = 0;
    this.score = 0;
    this.lives = TUNING.maxLives;
    this.stamina = TUNING.staminaMax;
    this.gap = TUNING.startGap; // metres to the farmer; 0 means caught
    this.turkey = { x: TURKEY_X, y: GROUND_Y, vy: 0, onGround: true, hidden: false, hideTimer: 0, runPhase: 0 };
    this.dash = { active: false, timer: 0, cooldown: 0 };
    this.farmer = { x: 40, runPhase: 0, pose: 'chase', throwTimer: 3.2, telegraph: 0, tripTimer: 0, searchTimer: 0 };
    this.particles = [];
    this.shake = 0;
    this.flash = 0;
    this.invuln = 0;
    this.speed = TUNING.baseSpeed;
    this.endReason = '';
    this.endStats = null;
    this.autopilot = false;
    this.demo = false; // attract mode behind the title screen
    this.world.reset(this.seed);
  }

  startRun() {
    const best = this.best;
    this.reset();
    this.best = best;
    this.state = 'playing';
    this.audio.unlock();
    this.audio.startMusic();
    this.audio.gobble();
  }

  togglePause() {
    if (this.state === 'playing') {
      this.state = 'paused';
    } else if (this.state === 'paused') {
      this.state = 'playing';
    }
  }

  // ---- particles & feedback ----
  burst(x, y, n, color, speed = 160) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const v = speed * (0.4 + Math.random() * 0.8);
      this.particles.push({
        x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60,
        life: 0.5 + Math.random() * 0.5, max: 1, size: 2 + Math.random() * 4, color,
      });
    }
  }

  feathers(x, y) { this.burst(x, y, 18, '#8a5a2b', 220); this.burst(x, y, 8, '#fff3d6', 180); }
  dust(x, y) { this.burst(x, y, 4, '#d8c49a', 60); }
  sparkle(x, y) { this.burst(x, y, 8, '#ffd23f', 120); }

  loseLife(reason) {
    if (this.invuln > 0 || this.state !== 'playing') return;
    this.lives -= 1;
    this.gap = Math.max(0, this.gap - TUNING.hitGapLoss);
    this.invuln = 1.4;
    this.shake = 14;
    this.flash = 0.5;
    this.audio.hit();
    this.feathers(this.turkey.x, this.turkey.y - 30);
    if (this.lives <= 0 || this.gap <= 0) this.getCaught(reason);
  }

  getCaught(reason) {
    if (this.state !== 'playing') return;
    this.state = 'caught';
    this.endReason = reason;
    this.audio.stopMusic();
    this.audio.caught();
    this.shake = 18;
    this.finishRun();
  }

  escape() {
    if (this.state !== 'playing') return;
    this.state = 'escaped';
    this.audio.stopMusic();
    this.audio.win();
    this.audio.gobble();
    this.burst(this.turkey.x, this.turkey.y - 40, 30, '#7ed957', 260);
    this.burst(this.turkey.x, this.turkey.y - 40, 20, '#ffd23f', 220);
    this.finishRun();
  }

  finishRun() {
    const metres = Math.floor(this.distance);
    if (this.score > this.best) {
      this.best = this.score;
      try { window.localStorage.setItem('feathered-fugitive-best', String(this.best)); } catch (err) {}
    }
    this.endStats = {
      score: this.score,
      distance: metres,
      best: this.best,
      stage: stageFor(this.distance).name,
    };
  }

  // ---- farmer AI ----
  updateFarmer(dt) {
    const f = this.farmer;
    const t = this.turkey;
    f.runPhase += dt * (this.state === 'playing' ? 11 : 4);

    if (f.tripTimer > 0) {
      f.tripTimer -= dt;
      if (f.tripTimer <= 0) f.pose = 'chase';
      return;
    }
    if (f.searchTimer > 0) {
      f.searchTimer -= dt;
      f.pose = 'search';
      if (f.searchTimer <= 0) f.pose = 'chase';
      return;
    }

    // The farmer gains when the turkey jogs and loses ground when it
    // sprints: at farmyard speed he closes about 0.8 m a second, at a full
    // dash the turkey pulls away. Standing still is a slow defeat.
    const pull = (this.speed - 300) * 0.006;
    this.gap += (pull - 0.55) * dt;
    if (t.hidden) this.gap += 1.1 * dt; // tucked away, he loses the trail
    this.gap = Math.min(30, Math.max(0, this.gap));
    if (this.gap <= 0 && this.state === 'playing') {
      this.getCaught('The farmer grabbed you by the tail feathers!');
      return;
    }

    // Throwing knives: a telegraph first, then the throw.
    if (this.state === 'playing' && !t.hidden) {
      f.throwTimer -= dt;
      const throwEvery = Math.max(2.2, TUNING.knifeThrowMax - this.distance / 500);
      if (f.throwTimer <= 0 && f.telegraph <= 0) {
        f.telegraph = 0.55;
        f.pose = 'throw';
        this.audio.knifeThrow();
      }
      if (f.telegraph > 0) {
        f.telegraph -= dt;
        if (f.telegraph <= 0) {
          f.pose = 'chase';
          f.throwTimer = throwEvery * (0.8 + Math.random() * 0.5);
          this.world.throwKnife(f.x + 30, GROUND_Y - 90, t.x, t.y - 20);
        }
      }
    }

    // Comic relief: sometimes he trips over his own feet.
    if (this.state === 'playing' && Math.random() < dt * 0.02 && this.gap < 14) {
      f.pose = 'tripped';
      f.tripTimer = 1.1;
      this.gap = Math.min(30, this.gap + TUNING.tripGapGain);
      this.audio.trip();
      this.burst(f.x, GROUND_Y - 10, 8, '#d8c49a', 120);
    }
  }

  // ---- autopilot: drives the turkey for the title demo and screenshots ----
  autopilotInput() {
    const t = this.turkey;
    const ahead = this.world.entities
      .filter((e) => (e.kind === 'fence' || e.kind === 'oven') && e.x > t.x - 10 && e.x < t.x + 190)
      .sort((a, b) => a.x - b.x)[0];
    const knife = this.world.entities
      .filter((e) => e.kind === 'knife' && e.x > t.x - 30 && e.x < t.x + 200)
      .sort((a, b) => a.x - b.x)[0];
    const hay = this.world.entities.find((e) => e.kind === 'hay' && Math.abs(e.x - t.x) < 60);
    if (t.onGround && ahead && ahead.x - t.x < 120) return 'jump';
    if (knife && knife.y > t.y - 90) return 'dash';
    if (hay && this.farmer.throwTimer < 1.2) return 'hide';
    return null;
  }

  doJump() {
    const t = this.turkey;
    if (this.state !== 'playing' || !t.onGround || t.hidden) return;
    t.vy = TUNING.jumpVelocity;
    t.onGround = false;
    this.audio.jump();
    this.dust(t.x, GROUND_Y);
  }

  doDash() {
    if (this.state !== 'playing' || this.dash.cooldown > 0 || this.stamina < TUNING.dashCost) return;
    this.dash.active = true;
    this.dash.timer = TUNING.dashTime;
    this.dash.cooldown = TUNING.dashCooldown;
    this.stamina -= TUNING.dashCost;
    this.audio.dash();
  }

  tryHide() {
    const t = this.turkey;
    if (this.state !== 'playing' || !t.onGround || t.hidden) return false;
    const hay = this.world.entities.find((e) => e.kind === 'hay' && Math.abs(e.x + 46 - t.x) < 70);
    if (!hay) return false;
    t.hidden = true;
    t.hideTimer = TUNING.hideTime;
    this.hideHay = hay;
    this.audio.hide();
    return true;
  }

  // ---- main update ----
  update(dt, input) {
    dt = Math.min(dt, 0.05);
    this.time += dt;
    if (this.shake > 0) this.shake = Math.max(0, this.shake - dt * 30);
    if (this.flash > 0) this.flash = Math.max(0, this.flash - dt * 1.6);
    if (this.invuln > 0) this.invuln -= dt;

    for (const p of this.particles) {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 320 * dt;
      p.life -= dt;
    }
    this.particles = this.particles.filter((p) => p.life > 0);

    if (this.state === 'title' && this.demo) {
      // The attract-mode turkey jumps on its own, so the title never shows
      // it running straight through a fence.
      const t = this.turkey;
      const move = this.autopilotInput();
      if (move === 'jump' && t.onGround) {
        t.vy = TUNING.jumpVelocity;
        t.onGround = false;
        this.dust(t.x, GROUND_Y);
      }
      this.runWorld(dt, true);
      return;
    }
    if (this.state !== 'playing') return;

    // Input.
    if (input.wasPressed('Space', 'ArrowUp', 'KeyW')) this.doJump();
    if (input.wasPressed('ShiftLeft', 'ShiftRight', 'KeyX')) this.doDash();
    if (input.isDown('ArrowDown', 'KeyS')) this.tryHide();
    for (const c of input.takeClicks()) {
      if (c.button === 2) this.doDash();
      else if (c.y > 420) this.tryHide();
      else this.doJump();
    }
    if (this.autopilot) {
      const move = this.autopilotInput();
      if (move === 'jump') this.doJump();
      if (move === 'dash') this.doDash();
      if (move === 'hide') this.tryHide();
    }

    this.runWorld(dt, false);

    // Hiding: the haystack carries the turkey along, then pops it out.
    const t = this.turkey;
    if (t.hidden) {
      t.hideTimer -= dt;
      if (this.hideHay) t.x = this.hideHay.x;
      if (t.hideTimer <= 0) {
        t.hidden = false;
        this.hideHay = null;
        t.x = TURKEY_X;
        this.audio.popOut();
        this.score += TUNING.hideBonus;
        this.farmer.searchTimer = 1.6;
        this.burst(t.x, t.y - 30, 8, '#e0aa4e', 120);
        this.dust(t.x, GROUND_Y);
      }
    }

    // Dash state and stamina.
    if (this.dash.active) {
      this.dash.timer -= dt;
      if (this.dash.timer <= 0) this.dash.active = false;
    }
    if (this.dash.cooldown > 0) this.dash.cooldown -= dt;
    if (!this.dash.active) this.stamina = Math.min(TUNING.staminaMax, this.stamina + TUNING.staminaRegen * dt);

    // Reaching the gate wins the run.
    if (this.distance >= GOAL_DISTANCE) this.escape();
  }

  runWorld(dt, demoMode) {
    const t = this.turkey;
    this.speed = this.dash.active ? TUNING.dashSpeed : speedFor(this.distance);
    const prevDistance = this.distance;
    // Tucked in the hay, the turkey makes no progress toward the forest.
    if (!t.hidden) this.distance += (this.speed * dt) / 28; // 28 px per metre
    this.score += Math.floor(this.distance) - Math.floor(prevDistance);
    if (!demoMode) this.score = Math.max(this.score, Math.floor(this.distance));

    // Turkey vertical physics.
    t.runPhase += dt * (this.speed / 24);
    if (!t.onGround) {
      t.vy += TUNING.gravity * dt;
      t.y += t.vy * dt;
      if (t.y >= GROUND_Y) {
        t.y = GROUND_Y;
        t.vy = 0;
        t.onGround = true;
        this.dust(t.x, GROUND_Y);
      }
    }

    // Farmer's screen position follows the gap: 14 px per metre.
    this.farmer.x = Math.max(-60, t.x - 60 - this.gap * 14);
    this.updateFarmer(dt);
    if (demoMode) this.gap = 12; // keep the farmer in frame behind the title
    this.world.update(dt, this.speed, this.distance);

    if (demoMode) return; // the demo never collides, scores or dies
    this.collide();
  }

  collide() {
    const t = this.turkey;
    if (t.hidden) return; // tucked in the hay, nothing can reach the turkey
    const box = { x: t.x - TURKEY_W / 2 + 6, y: t.y - TURKEY_H, w: TURKEY_W - 12, h: TURKEY_H };
    for (const e of this.world.entities) {
      if (e.x < -100) continue;
      if (e.kind === 'corn') {
        const cx = e.x;
        const cy = e.y;
        if (Math.abs(cx - t.x) < 34 && Math.abs(cy - (t.y - 26)) < 44 && !e.taken) {
          e.taken = true;
          this.score += e.golden ? TUNING.goldCornScore : TUNING.cornScore;
          this.stamina = Math.min(TUNING.staminaMax, this.stamina + (e.golden ? 25 : 8));
          this.audio.pickup(e.golden);
          this.sparkle(cx, cy);
        }
      } else if (e.kind === 'fence' || e.kind === 'oven') {
        const ex = e.x - e.w / 2;
        const ey = e.y - e.h;
        const overlap = box.x < ex + e.w && box.x + box.w > ex && box.y < ey + e.h && box.y + box.h > ey;
        if (overlap && !e.hit) {
          e.hit = true;
          if (this.dash.active) {
            // Smashing through a fence mid-dash: no damage, just feathers.
            this.burst(e.x, e.y - 30, 10, '#a87f4e', 200);
            this.audio.trip();
          } else {
            this.loseLife(e.kind === 'oven' ? 'The oven singed your tail feathers!' : 'You tripped over a fence!');
          }
        }
      } else if (e.kind === 'knife') {
        if (!e.hit && Math.abs(e.x - t.x) < 26 && Math.abs(e.y - (t.y - 24)) < 34) {
          e.hit = true;
          if (this.dash.active) {
            this.score += TUNING.nearMissScore;
            this.audio.trip();
          } else if (!t.hidden) {
            this.loseLife('A carving knife caught your wing!');
          }
        }
      } else if (e.kind === 'gate') {
        if (e.x - t.x < 40) this.escape();
      }
    }
    this.world.entities = this.world.entities.filter((e) => !e.taken);
  }
}
