// Gobble Dash II — tuning, stages and palette.
// One clear job: every number the game balances and every colour it paints
// lives here, so tuning the game never means hunting through the physics,
// the spawner or the renderer.

export const VIEW_W = 1280;
export const VIEW_H = 720;
export const FLOOR_Y = 596;
export const TOBY_X = 250;

// Physics, in pixels and seconds.
export const GRAVITY = 2500;
export const JUMP_V = 1120;
export const JUMP2_V = 940;
export const SLIDE_MS = 600;
export const DASH_MS = 240;
export const DASH_PUSH = 380;

// The farmer's chase. gap is the pixels between the farmer and Toby: it
// shrinks when Toby stumbles and grows when Toby runs clean or hides.
export const FARMER_GAP_START = 230;
export const FARMER_GAP_CAUGHT = 48;
export const FARMER_GAP_SAFE = 300;
export const FARMER_CLOSE_WARN = 120;

// Dust Cloak: Toby kicks up feed dust and the farmer loses the trail.
export const CLOAK_MS = 3000;
export const CLOAK_COOLDOWN_MS = 8000;
export const CLOAK_GAP_GAIN = 170;

// Haystack hide: slide into a haystack and the farmer runs straight past.
export const HIDE_GAP_RESET = 400;
export const HIDE_POINTS = 150;

// Corn Combo: corn picked without a miss in between raises the multiplier.
export const COMBO_WINDOW_MS = 2600;
export const COMBO_MAX = 5;

// The run ends in the forest: reach this distance and Toby escapes.
export const ESCAPE_M = 1500;
export const MAX_HEARTS = 3;

// Scoring.
export const POINTS_PER_M = 10;
export const CORN_POINTS = 50;
export const GOLD_CORN_POINTS = 250;
export const FEATHER_POINTS = 200;

// Stages, by distance in metres. Speed and spawn density ramp with each
// stage, and every stage paints a different world so the run reads at a
// glance: golden morning, dusk barnyard, hot kitchen, deep forest.
export const STAGES = [
  {
    id: 'farmyard',
    name: 'FARMYARD',
    from: 0,
    speed: 340,
    gap: [0.9, 1.35],
    sky: ['#6fc3f2', '#ffe9a8'],
    sun: '#fff3b0',
    far: '#8fbf6a',
    near: '#5d9b45',
    ground: '#b98a4a',
    groundTop: '#7fae4e',
    accent: '#e8a94e',
    prop: 'barn',
  },
  {
    id: 'barnyard',
    name: 'BARNYARD',
    from: 400,
    speed: 410,
    gap: [0.8, 1.2],
    sky: ['#ff9a5c', '#7a4a8a'],
    sun: '#ffd9a0',
    far: '#9c6a4a',
    near: '#6b4423',
    ground: '#8a5a2b',
    groundTop: '#c98a3e',
    accent: '#ffd94a',
    prop: 'lanterns',
  },
  {
    id: 'kitchen',
    name: 'KITCHEN',
    from: 900,
    speed: 480,
    gap: [0.7, 1.1],
    sky: ['#ff7b4a', '#a02828'],
    sun: '#ffb37a',
    far: '#b0503a',
    near: '#7a3020',
    ground: '#6b3a24',
    groundTop: '#c96a3a',
    accent: '#ff7b24',
    prop: 'oven',
  },
  {
    id: 'forest',
    name: 'FOREST',
    from: 1300,
    speed: 530,
    gap: [0.66, 1.05],
    sky: ['#2f6b33', '#a8c686'],
    sun: '#e8f5c8',
    far: '#2a5230',
    near: '#1e3d24',
    ground: '#3d5a2e',
    groundTop: '#5d8a3e',
    accent: '#ffe9a8',
    prop: 'pines',
  },
];

// Autumn palette, shared by every drawing file.
export const PALETTE = {
  tobyBody: '#7a4a22',
  tobyBelly: '#a8763e',
  tobyFeather: '#c98a3e',
  tobyFeatherTip: '#f2c14e',
  tobyHead: '#e08a3e',
  tobyWattle: '#d9382b',
  tobyBeak: '#f2b705',
  tobyLeg: '#e8a94e',
  farmerSkin: '#e8b88a',
  farmerShirt: '#c94a3a',
  farmerOveralls: '#3a5a8a',
  farmerHat: '#e8c96a',
  farmerBoot: '#4a2e1a',
  ovenBody: '#3a3a42',
  ovenFire: '#ff7b24',
  ovenGlow: '#ffb37a',
  knifeBlade: '#e8eef2',
  knifeHandle: '#5a2e1a',
  corn: '#ffd94a',
  goldCorn: '#ff9f1c',
  hay: '#e8c96a',
  dust: '#d9c49a',
  pumpkin: '#ff7b24',
  pumpkinFace: '#2a1a0a',
  featherGold: '#ffd94a',
  heart: '#e83a4a',
  ink: '#2a1a0a',
  panel: 'rgba(42, 26, 10, 0.72)',
  cream: '#fff3d6',
};
