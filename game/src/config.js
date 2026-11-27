// Turkey Run — tuning constants and the three escape stages.
// The run starts in the farmyard, crosses the barn, and ends in the kitchen
// where the oven waits. Each stage is faster and throws harder hazards.
export const VIEW_W = 960;
export const VIEW_H = 540;
export const GROUND_Y = 452;
export const GRAVITY = 2600;
export const ESCAPE_DISTANCE = 1000; // metres to freedom

export const STAGES = [
  {
    name: 'THE FARMYARD',
    from: 0,
    sky: ['#f7c873', '#f2a95c'],
    ground: '#8a5a2b',
    grass: '#7fae4c',
    hint: 'Run, Tom! The farmer is coming!',
  },
  {
    name: 'THE BARN',
    from: 350,
    sky: ['#e8a34c', '#d97f36'],
    ground: '#6e4520',
    grass: '#c98f3d',
    hint: 'Through the barn — mind the hay bales!',
  },
  {
    name: 'THE KITCHEN',
    from: 700,
    sky: ['#c96f3f', '#a34d2c'],
    ground: '#5d3a22',
    grass: '#b0713a',
    hint: 'The oven! Jump it and you are free!',
  },
];

export function stageFor(distance) {
  let stage = STAGES[0];
  for (const s of STAGES) if (distance >= s.from) stage = s;
  return stage;
}

// Speed in px/s grows with distance so the chase tightens as you run.
export function runSpeed(distance) {
  return Math.min(560, 330 + distance * 0.24);
}

export const TURKEY = {
  x: 170,
  w: 62,
  h: 66,
  duckH: 40,
  jumpV: -880,
  doubleJumpV: -780,
};

export const FARMER = {
  // The farmer trails behind the turkey. Every stumble lets him close in;
  // every clean stretch of running opens the gap again.
  catchGap: 46,
  farGap: 210,
  closeRate: 34,
  openRate: 12,
};

export const LIVES_START = 3;
export const SCORE_CORN = 25;
export const SCORE_PIE = 150;
export const SCORE_PER_METRE = 2;
