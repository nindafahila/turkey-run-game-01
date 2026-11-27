// Every tuning number and colour for Turkey Run: The Great Thanksgiving Escape.
// The playfield is a fixed 1280x720 logical area; the renderer scales it to the
// window, so no rule below depends on the screen size.
export const FIELD = { width: 1280, height: 720, groundY: 600 };

// The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate.
export const STEP = 1 / 60;

// How far the turkey must run to reach the forest gate and escape, in metres.
export const ESCAPE_DISTANCE = 1500;

// Three stages of the escape, each with its own scenery, obstacles and pace.
export const STAGES = [
  { name: 'FARMYARD', from: 0, to: 500, baseSpeed: 7.5, spawnGap: 1.15 },
  { name: 'BARN', from: 500, to: 1000, baseSpeed: 8.6, spawnGap: 0.95 },
  { name: 'KITCHEN', from: 1000, to: 1500, baseSpeed: 9.8, spawnGap: 0.8 },
];

export const PLAYER = {
  // Screen position the turkey runs at; the world scrolls past it.
  screenX: 360,
  width: 64,
  height: 58,
  duckHeight: 34,
  jumpVelocity: 900,
  gravity: 2800,
  // Speed multiplier while the player holds right / left.
  speedUp: 1.25,
  slowDown: 0.55,
  invulnerable: 2.0,
  // How long the turkey stays hidden in a haystack, in seconds.
  hideTime: 2.5,
};

export const LIVES = 3;

// The farmer trails the turkey. `gap` is in metres: when it hits zero he grabs the turkey.
export const FARMER = {
  startGap: 28,
  maxGap: 34,
  // The farmer runs a little slower than the turkey's base speed, so a clean run
  // pulls away from him; every stumble lets him close in.
  speedFactor: 0.94,
  stumbleCost: 9,
  slowCostPerSecond: 2.2,
  throwInterval: 7.0,
  throwFromStage: 1,
};

export const OBSTACLE = {
  // Minimum seconds between spawned obstacles; the stage's spawnGap scales it.
  minGap: 0.85,
  // How far ahead of the turkey (in metres) obstacles appear.
  spawnAhead: 46,
};

export const PICKUP = {
  cornPoints: 10,
  featherPoints: 50,
  piePoints: 25,
  cornInterval: 2.6,
  featherInterval: 17,
  pieInterval: 26,
};

// Oven flame jets (kitchen stage): how long the warning glow lasts, then the burn.
export const OVEN = { warn: 0.55, burn: 0.8, cycle: 2.4 };

export const PALETTE = {
  skyTop: '#f7b733',
  skyMid: '#fcb95a',
  skyBottom: '#f9d976',
  sun: '#fff3b0',
  hillFar: '#c98a4b',
  hillNear: '#a86532',
  groundFarm: '#b5773a',
  groundDirt: '#8a5a28',
  barnWood: '#8b3a2a',
  barnRoof: '#6e2b1f',
  kitchenWall: '#e8d5b0',
  kitchenFloor: '#b98d5f',
  turkeyBody: '#8a5230',
  turkeyWing: '#6e3f22',
  turkeyTail: ['#a0522d', '#d2691e', '#e8a33c', '#c0392b'],
  turkeyHead: '#dfe6f2',
  turkeyWattle: '#e5534b',
  turkeyBeak: '#f2a93b',
  farmerShirt: '#4a6fa5',
  farmerOveralls: '#3b4a6b',
  farmerHat: '#d9c08a',
  farmerSkin: '#e8b98a',
  knifeBlade: '#dfe3ea',
  knifeHandle: '#5a3a22',
  flame: ['#ffdd55', '#ff9933', '#ff5522'],
  corn: '#f2c94c',
  featherGold: '#ffd94a',
  pie: '#c96f2e',
  hay: '#e0b64f',
  panel: '#2b1d12',
  panelEdge: '#6b4a2a',
  text: '#fff6e6',
  muted: '#d9c1a0',
  danger: '#e5534b',
  good: '#7bc96f',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** Where the best score is kept between visits (this browser only). */
export const BEST_KEY = 'turkey-run.best';
