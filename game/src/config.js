// Feathered Fugitive — tuning, stages and palette.
// One job: every number the game balances on lives here, so tuning never
// hides inside the physics or the renderer.

export const VIEW = { w: 960, h: 540 };
export const GROUND_Y = 452;
export const GOAL_DISTANCE = 1000; // metres to the forest gate
export const TURKEY_X = 190; // the turkey's fixed screen x while running

export const TUNING = {
  gravity: 2500,
  jumpVelocity: -820,
  baseSpeed: 265, // px per second at the farmyard gate
  maxSpeed: 445, // px per second in the final forest sprint
  dashSpeed: 640,
  dashTime: 0.34, // seconds of burst
  dashCooldown: 1.15, // seconds before the next dash
  staminaMax: 100,
  dashCost: 34,
  staminaRegen: 26, // per second while not dashing
  hideTime: 1.7, // seconds tucked inside a haystack
  hideBonus: 15,
  cornScore: 10,
  goldCornScore: 50,
  nearMissScore: 5,
  metreScore: 1, // one point per metre run
  startGap: 20, // metres between the turkey and the farmer
  hitGapLoss: 4.5, // metres the farmer gains on a hit
  tripGapGain: 6, // metres won when the farmer trips
  knifeThrowMin: 3.4, // seconds between throws, shrinking with distance
  knifeThrowMax: 5.2,
  maxLives: 3,
};

// The escape runs through four stages; each one changes the scenery, the
// hazards on the ground and how hard the farmer pushes.
export const STAGES = [
  {
    name: 'THE FARMYARD',
    from: 0,
    to: 250,
    skyTop: '#f7b733',
    skyBottom: '#fde9c8',
    hill: '#c98a3d',
    ground: '#a9712f',
    grass: '#7fae4e',
    hazards: ['fence'],
    hayChance: 0.34,
    cornChance: 0.5,
    spawnGap: [300, 460],
  },
  {
    name: 'THE CORNFIELD',
    from: 250,
    to: 550,
    skyTop: '#f59a3c',
    skyBottom: '#fbe3b0',
    hill: '#b57a2e',
    ground: '#96682a',
    grass: '#6f9c3f',
    hazards: ['fence', 'fence'],
    hayChance: 0.26,
    cornChance: 0.55,
    spawnGap: [270, 420],
  },
  {
    name: 'THE KITCHEN YARD',
    from: 550,
    to: 800,
    skyTop: '#e2703a',
    skyBottom: '#f8d9a0',
    hill: '#9c5f28',
    ground: '#7d4f22',
    grass: '#5f8a37',
    hazards: ['fence', 'oven'],
    hayChance: 0.16,
    cornChance: 0.45,
    spawnGap: [240, 380],
  },
  {
    name: 'THE FOREST EDGE',
    from: 800,
    to: 1000,
    skyTop: '#c95f2e',
    skyBottom: '#f2c98f',
    hill: '#7d5a26',
    ground: '#6b4423',
    grass: '#4f7a30',
    hazards: ['fence', 'oven', 'fence'],
    hayChance: 0.22,
    cornChance: 0.5,
    spawnGap: [220, 340],
  },
];

export function stageFor(distance) {
  for (const stage of STAGES) {
    if (distance < stage.to) return stage;
  }
  return STAGES[STAGES.length - 1];
}

export function speedFor(distance) {
  const t = Math.min(1, distance / GOAL_DISTANCE);
  return TUNING.baseSpeed + (TUNING.maxSpeed - TUNING.baseSpeed) * t;
}

export const COLORS = {
  turkeyBody: '#8a5a2b',
  turkeyDark: '#6b421e',
  turkeyHead: '#e8b04b',
  turkeyWattle: '#d43d2a',
  turkeyBeak: '#f2a541',
  farmerShirt: '#4a7ec2',
  farmerOveralls: '#3a5a8c',
  farmerHat: '#d8b25c',
  farmerSkin: '#e8b58a',
  knifeBlade: '#dfe6ea',
  knifeHandle: '#5a3a22',
  ovenBody: '#3f3a36',
  ovenFire: '#ff7a1a',
  cornYellow: '#ffd23f',
  goldCorn: '#ffe98a',
  hay: '#e0aa4e',
  uiPanel: 'rgba(43, 24, 8, 0.72)',
  uiCream: '#fff3d6',
  uiAccent: '#ffb02e',
  danger: '#e23b2e',
  good: '#7ed957',
};
