// The screenshot scenes behind ?shot=title|farm|kitchen|escape. Each one plays the real
// rules forward from a fresh world for a fixed number of steps, steered by a simple
// autopilot (jump when a jumpable obstacle is close, duck under hanging things, hide
// when the farmer is near and a haystack is at hand), so the frame is what a short
// game really looks like and the same seed always gives the same frame.
import { PLAYER, STAGES, STEP } from './config.js';
import { EVENT_ESCAPED, EVENT_OVER } from './world.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

const TITLE_SECONDS = 4;
const FARM_SECONDS = 34;
const KITCHEN_SECONDS = 118;
const ESCAPE_LIMIT_SECONDS = 600;

/**
 * The turkey's jump clears a low obstacle from ~0.08 s after take-off, a 56 px fence
 * from ~0.10 s, a 72 px hay bale from ~0.12 s and a 90 px oven flame from ~0.16 s
 * (discrete 1/60 s steps). So the jump must start about (rise time x speed) before
 * the obstacle's front edge, plus the turkey's own 1.5 m: jumping too early lands
 * the turkey on it, jumping too late clips its front.
 */
function jumpDistance(state, steer, riseTime) {
  const base = STAGES[state.stageIndex].baseSpeed;
  const speed = base * (steer > 0 ? PLAYER.speedUp : steer < 0 ? PLAYER.slowDown : 1);
  return riseTime * speed + 1.9;
}

/** Jump rise time for each jumpable obstacle, in seconds (see jumpDistance). */
function riseTimeFor(kind) {
  if (kind === 'oven') return 0.12;
  if (kind === 'haybale' || kind === 'crate') return 0.09;
  if (kind === 'pumpkin') return 0.05;
  return 0.07;
}

function nearestThreat(state) {
  let best = null;
  for (const ob of state.obstacles) {
    if (ob.hit) continue;
    const dx = ob.x - state.distance;
    if (dx < -1 || dx > 16) continue;
    if (ob.kind === 'mud') continue;
    if (best === null || dx < best.dx) best = { ob, dx };
  }
  return best;
}

function autopilot(state) {
  const threat = nearestThreat(state);
  let steer = 1; // run fast by default: it pulls away from the farmer
  let duck = false;
  let jump = false;
  if (threat) {
    const { ob, dx } = threat;
    if (ob.kind === 'haystack') {
      // Hide when the farmer is close and the haystack is right there.
      if (state.gap < 14 && dx < 1.2 && dx > -0.5) duck = true;
    } else if (ob.kind === 'lantern' || ob.kind === 'pot') {
      if (dx < 2.6) duck = true;
    } else if (ob.kind === 'oven') {
      // Speed through: a jump at full pace clears the flame, a slow one cannot.
      if (dx < 8) steer = 1;
      if (ob.burning && dx < jumpDistance(state, steer, riseTimeFor('oven'))) jump = true;
    } else if (dx < 5) {
      // Speed up for the jump: more pace means more airtime distance.
      steer = 1;
      if (dx < jumpDistance(state, steer, riseTimeFor(ob.kind)) && state.player.y === 0) jump = true;
    }
  }
  // Slow down if a thrown knife is about to land on the turkey.
  for (const k of state.knives) {
    if (!k.stuck && k.x - state.distance > -0.5 && k.x - state.distance < 3.0 && k.y < 120) {
      steer = -1;
    }
  }
  return { steer, duck, jump };
}

/**
 * Set `world` to the named scene and return the screen to draw over it and the
 * best score to show. Names: title, farm, kitchen, escape (any other name is title).
 */
export function stageShot(name, world) {
  world.reset();
  const state = world.state;
  if (name !== 'farm' && name !== 'kitchen' && name !== 'escape') {
    for (let i = 0; i < TITLE_SECONDS / STEP; i += 1) {
      world.step(STEP, { steer: 0, duck: false, jump: false }, true);
    }
    return { screen: SCREEN_TITLE, best: 0 };
  }
  const limit = name === 'farm' ? FARM_SECONDS : name === 'kitchen' ? KITCHEN_SECONDS : ESCAPE_LIMIT_SECONDS;
  for (let i = 0; i < limit / STEP; i += 1) {
    const events = world.step(STEP, autopilot(state), false);
    if (events & EVENT_ESCAPED) break;
    if (events & EVENT_OVER) break;
  }
  const over = state.over;
  return { screen: over ? SCREEN_OVER : SCREEN_PLAY, best: Math.floor(state.score) };
}
