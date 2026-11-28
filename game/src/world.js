// Feathered Fugitive — the road ahead: spawning, scenery, stages.
// One job: own every entity on the ground and in the sky, decide what
// appears next from the stage table, and move the world past the turkey.

import { GROUND_Y, GOAL_DISTANCE, stageFor } from './config.js';

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function random() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export class World {
  constructor(seed = 20261128) {
    this.random = mulberry32(seed);
    this.entities = []; // {kind, x, y, w, h, ...}
    this.clouds = [];
    this.trees = [];
    this.barns = [];
    this.nextSpawnX = 700;
    this.gateSpawned = false;
    this.distance = 0;
    for (let i = 0; i < 6; i++) {
      this.clouds.push({ x: this.random() * 1000, y: 30 + this.random() * 90, s: 0.7 + this.random() * 0.8, v: 6 + this.random() * 10 });
    }
    for (let i = 0; i < 14; i++) {
      this.trees.push({ x: this.random() * 1200, s: 0.8 + this.random() * 0.9, tint: ['#c96a1e', '#d88a2a', '#b8521a'][i % 3] });
    }
    this.barns.push({ x: 420 });
    this.barns.push({ x: 1500 });
  }

  reset(seed) {
    const fresh = new World(seed);
    this.random = fresh.random;
    this.entities = fresh.entities;
    this.clouds = fresh.clouds;
    this.trees = fresh.trees;
    this.barns = fresh.barns;
    this.nextSpawnX = fresh.nextSpawnX;
    this.gateSpawned = false;
    this.distance = 0;
  }

  spawnAhead() {
    const stage = stageFor(this.distance);
    const r = this.random;
    const x = this.nextSpawnX;
    const roll = r();

    if (!this.gateSpawned && this.distance > GOAL_DISTANCE - 120) {
      this.entities.push({ kind: 'gate', x: x + 240, y: GROUND_Y, w: 116, h: 132 });
      this.gateSpawned = true;
      this.nextSpawnX = x + 700;
      return;
    }

    if (roll < stage.hayChance) {
      this.entities.push({ kind: 'hay', x, y: GROUND_Y, w: 92, h: 56 });
      if (r() < 0.5) this.entities.push({ kind: 'corn', x: x + 110, y: GROUND_Y - 46, golden: r() < 0.12 });
    } else if (roll < stage.hayChance + 0.34) {
      const hazard = stage.hazards[Math.floor(r() * stage.hazards.length)];
      if (hazard === 'fence') {
        this.entities.push({ kind: 'fence', x, y: GROUND_Y, w: 52, h: 58 });
        if (r() < 0.4) this.entities.push({ kind: 'fence', x: x + 96, y: GROUND_Y, w: 52, h: 58 });
      } else {
        this.entities.push({ kind: 'oven', x, y: GROUND_Y, w: 68, h: 84 });
      }
      if (r() < stage.cornChance) {
        this.entities.push({ kind: 'corn', x: x - 90, y: GROUND_Y - 46, golden: r() < 0.12 });
      }
    } else if (roll < stage.hayChance + 0.34 + stage.cornChance) {
      const n = 1 + Math.floor(r() * 3);
      for (let i = 0; i < n; i++) {
        const high = r() < 0.35;
        this.entities.push({
          kind: 'corn',
          x: x + i * 64,
          y: high ? GROUND_Y - 130 : GROUND_Y - 46,
          golden: r() < 0.12,
        });
      }
    } else {
      // A breather stretch: a lone corn or two, nothing to jump.
      this.entities.push({ kind: 'corn', x, y: GROUND_Y - 46, golden: r() < 0.2 });
    }

    const gap = stage.spawnGap[0] + r() * (stage.spawnGap[1] - stage.spawnGap[0]);
    this.nextSpawnX = x + gap;
  }

  update(dt, speed, distance) {
    this.distance = distance;
    const dx = speed * dt;
    for (const e of this.entities) e.x -= dx;
    for (const k of this.entities) {
      if (k.kind === 'knife') {
        k.x += k.vx * dt;
        k.y += k.vy * dt;
        k.vy += 900 * dt;
        k.rot += k.spin * dt;
      }
    }
    this.entities = this.entities.filter((e) => e.x > -220);
    for (const c of this.clouds) {
      c.x -= (c.v + speed * 0.02) * dt;
      if (c.x < -90) { c.x = 1000; c.y = 30 + this.random() * 90; }
    }
    for (const t of this.trees) {
      t.x -= speed * 0.35 * dt;
      if (t.x < -80) { t.x = 1000 + this.random() * 120; t.s = 0.8 + this.random() * 0.9; }
    }
    for (const b of this.barns) {
      b.x -= speed * 0.18 * dt;
      if (b.x < -220) b.x = 1400 + this.random() * 300;
    }
    while (this.nextSpawnX < 1100) this.spawnAhead();
  }

  throwKnife(fromX, fromY, targetX, targetY) {
    const flight = 0.85;
    const vx = (targetX - fromX) / flight;
    const vy = (targetY - fromY - 0.5 * 900 * flight * flight) / flight;
    this.entities.push({
      kind: 'knife', x: fromX, y: fromY, w: 40, h: 12,
      vx, vy, rot: 0, spin: 9,
    });
  }
}
