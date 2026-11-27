// Turkey Run — the world: spawning hazards and treats, moving them, and
// deciding what Tom runs into. Hazards: fences, hay bales, puddles, falling
// carving knives and (in the kitchen) the oven. Treats: corn and pie.
// A seeded RNG keeps screenshot runs deterministic.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function makeWorld(seed) {
  return {
    rng: mulberry32(seed),
    obstacles: [],
    pickups: [],
    knives: [],
    spawnIn: 1.1,
    knifeIn: 2.2,
    nextId: 1,
  };
}

function pickHazard(rng, distance) {
  const kitchen = distance >= 700;
  const roll = rng();
  if (kitchen && roll < 0.22) return 'oven';
  if (roll < 0.42) return 'fence';
  if (roll < 0.62) return 'hay';
  if (roll < 0.80) return 'puddle';
  if (kitchen) return 'oven';
  return 'fence';
}

const HAZARD_SIZE = {
  fence: { w: 66, h: 58 },
  hay: { w: 74, h: 64 },
  puddle: { w: 84, h: 12 },
  oven: { w: 96, h: 108 },
};

export function updateWorld(world, dt, distance, speed, groundY) {
  // Spawn hazards ahead of the screen, spaced by speed so gaps stay fair.
  world.spawnIn -= dt;
  if (world.spawnIn <= 0) {
    const kind = pickHazard(world.rng, distance);
    const size = HAZARD_SIZE[kind];
    const y = kind === 'oven' ? groundY : groundY;
    world.obstacles.push({
      id: world.nextId++,
      kind,
      x: 1020,
      y,
      w: size.w,
      h: size.h,
      passed: false,
    });
    const gap = 0.72 + world.rng() * 0.55 - Math.min(0.22, distance / 6000);
    world.spawnIn = Math.max(0.55, gap);
    // Corn trail over / around the hazard, pie rarely.
    if (world.rng() < 0.75) {
      const n = 3;
      for (let i = 0; i < n; i++) {
        world.pickups.push({
          id: world.nextId++,
          kind: 'corn',
          x: 1020 + i * 44,
          y: groundY - (kind === 'hay' || kind === 'oven' ? 132 : 74),
          r: 13,
          got: false,
        });
      }
    }
    if (world.rng() < 0.14) {
      world.pickups.push({
        id: world.nextId++,
        kind: 'pie',
        x: 1020 + 130,
        y: groundY - 150,
        r: 18,
        got: false,
      });
    }
  }

  // Falling carving knives from above, telegraphed by their shadow.
  world.knifeIn -= dt;
  if (world.knifeIn <= 0 && distance > 60) {
    world.knives.push({
      id: world.nextId++,
      x: 420 + world.rng() * 480,
      y: -60,
      vy: 520 + world.rng() * 160 + distance * 0.12,
      angle: (world.rng() - 0.5) * 0.9,
      stuck: false,
      stuckT: 0,
    });
    world.knifeIn = Math.max(1.1, 2.6 - distance / 900 + world.rng() * 0.8);
  }

  const dx = speed * dt;
  for (const o of world.obstacles) o.x -= dx;
  for (const p of world.pickups) p.x -= dx;
  for (const k of world.knives) {
    if (!k.stuck) {
      k.y += k.vy * dt;
      if (k.y >= groundY - 30) {
        k.y = groundY - 30;
        k.stuck = true;
      }
    } else {
      k.stuckT += dt;
      k.x -= dx * 0.6;
    }
  }
  world.obstacles = world.obstacles.filter((o) => o.x > -160);
  world.pickups = world.pickups.filter((p) => p.x > -60 && !p.got);
  world.knives = world.knives.filter((k) => k.x > -80 && k.stuckT < 2.4);
}

export function turkeyHitsObstacle(turkey, o) {
  // Shrink the boxes a touch: near misses should feel fair, not cheap.
  const shrinkX = 8;
  const shrinkY = o.kind === 'puddle' ? 2 : 6;
  return (
    turkey.x + turkey.w - shrinkX > o.x &&
    turkey.x + shrinkX < o.x + o.w &&
    turkey.y + turkey.h - shrinkY > o.y - o.h &&
    turkey.y < o.y
  );
}

export function turkeyHitsKnife(turkey, k) {
  const kw = 34;
  const kh = 64;
  return (
    turkey.x + turkey.w - 10 > k.x - kw / 2 &&
    turkey.x + 10 < k.x + kw / 2 &&
    turkey.y + turkey.h - 6 > k.y - kh / 2 &&
    turkey.y < k.y + kh / 2
  );
}
