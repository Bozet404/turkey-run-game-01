// Gobble Run — tuning constants.
// One place for every number the game balances on, so the feel can be
// retuned without touching the logic in the other files.
export const VIEW_W = 1280;
export const VIEW_H = 720;
export const GROUND_Y = 600;
export const TURKEY_X = 300;
export const GOAL_DISTANCE = 1200;

export const GRAVITY = 2300;
export const JUMP_VY = -950;
export const DOUBLE_JUMP_VY = -720;
export const SLIDE_TIME = 0.95;

export const BASE_SPEED = 270;
export const MAX_SPEED = 430;
export const SPEED_RAMP = 0.16; // extra px/s per metre run

export const START_HEARTS = 3;
export const HIT_INVULN = 1.4; // seconds of no further hits after a hit
export const FARMER_GAP_PER_HEART = 55;
export const FARMER_GAP_MIN = 45;

export const CORN_SCORE = 10;
export const FEATHER_SCORE = 50;
export const METRE_SCORE = 1;

export const STAGES = [
  {
    name: 'Farmyard',
    from: 0,
    to: 400,
    skyTop: '#ffb347',
    skyBottom: '#ffe3a3',
    hill: '#c98f4e',
    ground: '#a4713a',
    grass: '#7fae4c',
    speed: 270,
    gapMin: 280,
    gapMax: 360,
  },
  {
    name: 'Pumpkin Patch',
    from: 400,
    to: 800,
    skyTop: '#ff8c42',
    skyBottom: '#ffd9a0',
    hill: '#b06a35',
    ground: '#8f5a2e',
    grass: '#c97b2d',
    speed: 320,
    gapMin: 320,
    gapMax: 400,
  },
  {
    name: 'Kitchen Yard',
    from: 800,
    to: 1200,
    skyTop: '#e2603f',
    skyBottom: '#ffc98a',
    hill: '#8a4a30',
    ground: '#6e4526',
    grass: '#a35a2e',
    speed: 380,
    gapMin: 370,
    gapMax: 450,
  },
];

export const OBSTACLE_DEFS = {
  fence: { w: 46, h: 74, kind: 'jump' },
  hay: { w: 70, h: 66, kind: 'jump' },
  pumpkin: { w: 58, h: 56, kind: 'jump' },
  oven: { w: 118, h: 120, kind: 'jump' },
  knifeLow: { w: 90, h: 44, kind: 'slide', hang: 40 },
  knifeHigh: { w: 60, h: 90, kind: 'jump' },
};
