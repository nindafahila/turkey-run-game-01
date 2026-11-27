// The game world: the turkey, the farmer, the obstacles and the pickups, all in
// metres along the escape route. The renderer turns metres into screen pixels;
// nothing here knows about the canvas.
import {
  ESCAPE_DISTANCE, FARMER, LIVES, OBSTACLE, OVEN, PICKUP, PLAYER, STAGES, STEP,
} from './config.js';
import { pick, randInt } from './random.js';

export const EVENT_HIT = 1;
export const EVENT_OVER = 2;
export const EVENT_ESCAPED = 4;
export const EVENT_PICKUP = 8;
export const EVENT_THROW = 16;
export const EVENT_HIDE = 32;
export const EVENT_CAUGHT = 64;
export const EVENT_PIE = 128;

/** Pixels per metre, used by the renderer to place world things on screen. */
export const PX_PER_M = 40;

const KIND_FENCE = 'fence';
const KIND_HAYBALE = 'haybale';
const KIND_MUD = 'mud';
const KIND_PUMPKIN = 'pumpkin';
const KIND_CRATE = 'crate';
const KIND_LANTERN = 'lantern';
const KIND_POT = 'pot';
const KIND_OVEN = 'oven';
const KIND_HAYSTACK = 'haystack';

// Height above the ground (px) of each obstacle's top, and whether it is jumped
// over (tall) or ducked under (hanging low).
const SHAPES = {
  [KIND_FENCE]: { w: 1.3, h: 56, jump: true },
  [KIND_HAYBALE]: { w: 1.7, h: 72, jump: true },
  [KIND_MUD]: { w: 2.6, h: 10, jump: false, slow: true },
  [KIND_PUMPKIN]: { w: 1.3, h: 42, jump: true },
  [KIND_CRATE]: { w: 1.5, h: 66, jump: true },
  [KIND_LANTERN]: { w: 1.1, h: 0, hang: true, top: 150, bottom: 40 },
  [KIND_POT]: { w: 1.2, h: 0, hang: true, top: 150, bottom: 40 },
  [KIND_OVEN]: { w: 1.8, h: 58, jump: true, oven: true },
  [KIND_HAYSTACK]: { w: 2.1, h: 78, jump: true, hide: true },
};

const STAGE_KINDS = [
  [KIND_FENCE, KIND_HAYBALE, KIND_MUD, KIND_PUMPKIN],
  [KIND_FENCE, KIND_HAYBALE, KIND_MUD, KIND_PUMPKIN, KIND_CRATE, KIND_LANTERN],
  [KIND_CRATE, KIND_LANTERN, KIND_POT, KIND_OVEN, KIND_HAYBALE, KIND_MUD],
];

export function createWorld(random) {
  const state = {
    distance: 0,
    score: 0,
    lives: LIVES,
    stageIndex: 0,
    gap: FARMER.startGap,
    time: 0,
    over: false,
    escaped: false,
    player: {
      y: 0, vy: 0, ducking: false, hiding: false, hideTimer: 0, invuln: 0,
    },
    obstacles: [],
    pickups: [],
    knives: [],
    particles: [],
    shake: 0,
    flash: 0,
    lastHit: '',
  };

  let nextObstacleAt = 14;
  let nextHaystackAt = 95;
  let nextCornAt = 8;
  let nextFeatherAt = 130;
  let nextPieAt = 210;
  let throwTimer = FARMER.throwInterval;
  let spawnSeed = 0;

  function stage() {
    return STAGES[state.stageIndex];
  }

  function addParticles(x, y, color, count, spread) {
    for (let i = 0; i < count; i += 1) {
      state.particles.push({
        x, y,
        vx: (random() - 0.5) * spread,
        vy: -random() * spread * 0.7,
        life: 0.5 + random() * 0.4,
        maxLife: 0.9,
        color,
        size: 3 + random() * 4,
      });
    }
  }

  function spawnObstacle(at) {
    const kinds = STAGE_KINDS[state.stageIndex];
    const kind = pick(random, kinds);
    const shape = SHAPES[kind];
    const ob = { kind, x: at, w: shape.w, h: shape.h, hit: false, phase: random() * Math.PI * 2 };
    if (kind === KIND_OVEN) {
      ob.ovenTimer = random() * OVEN.cycle;
      ob.burning = false;
      ob.warning = false;
    }
    state.obstacles.push(ob);
  }

  function spawnCorn(at, high) {
    const n = 3 + randInt(random, 0, 2);
    for (let i = 0; i < n; i += 1) {
      state.pickups.push({
        kind: 'corn', x: at + i * 1.1, y: high ? 120 + randInt(random, -10, 10) : 26,
        taken: false,
      });
    }
  }

  function spawnPickup(kind, at, y) {
    state.pickups.push({ kind, x: at, y, taken: false });
  }

  function playerBox() {
    const height = state.player.ducking ? PLAYER.duckHeight : PLAYER.height;
    return {
      x: 0, w: 1.5, // the turkey is 1.5 m wide in world terms
      top: state.player.y + height,
      bottom: state.player.y,
    };
  }

  function overlaps(box, ob) {
    // `ob.x` is relative to the turkey here (metres ahead of it), not absolute.
    const shape = SHAPES[ob.kind];
    if (ob.x + ob.w < box.x || ob.x > box.x + box.w) return false;
    if (shape.hang) {
      // Hanging things occupy a band above the ground: a ducking turkey passes under.
      return box.top > shape.bottom;
    }
    const height = ob.kind === KIND_OVEN && ob.burning ? 90 : shape.h;
    return box.bottom < height;
  }

  function hurt(events, cause) {
    if (state.player.invuln > 0 || state.player.hiding) return events;
    state.lastHit = cause;
    state.lives -= 1;
    state.player.invuln = PLAYER.invulnerable;
    state.gap = Math.max(0, state.gap - FARMER.stumbleCost);
    state.shake = 0.35;
    state.flash = 0.35;
    addParticles(0, state.player.y + 30, '#e5534b', 14, 260);
    addParticles(0, state.player.y + 30, '#ffd94a', 8, 200);
    if (state.lives <= 0) {
      state.over = true;
      return events | EVENT_HIT | EVENT_OVER | (cause === 'farmer' ? EVENT_CAUGHT : 0);
    }
    return events | EVENT_HIT | (cause === 'farmer' ? EVENT_CAUGHT : 0);
  }

  function reset() {
    state.distance = 0;
    state.score = 0;
    state.lives = LIVES;
    state.stageIndex = 0;
    state.gap = FARMER.startGap;
    state.time = 0;
    state.over = false;
    state.escaped = false;
    state.player.y = 0;
    state.player.vy = 0;
    state.player.ducking = false;
    state.player.hiding = false;
    state.player.hideTimer = 0;
    state.player.invuln = 0;
    state.obstacles = [];
    state.pickups = [];
    state.knives = [];
    state.particles = [];
    state.shake = 0;
    state.flash = 0;
    state.lastHit = '';
    nextObstacleAt = 14;
    nextHaystackAt = 95;
    nextCornAt = 8;
    nextFeatherAt = 130;
    nextPieAt = 210;
    throwTimer = FARMER.throwInterval;
    spawnSeed = 0;
  }

  /**
   * Advance the world one fixed step.
   * `input` is { steer: -1|0|1, duck: bool, jump: bool }.
   * `attract` runs the title-screen demo: the turkey runs, nothing can hurt it.
   * Returns a bitmask of EVENT_* flags.
   */
  function step(dt, input, attract) {
    let events = 0;
    state.time += dt;
    spawnSeed += 1;

    if (state.player.hideTimer > 0) {
      state.player.hideTimer -= dt;
      if (state.player.hideTimer <= 0) {
        state.player.hiding = false;
        state.gap = FARMER.maxGap;
      }
      // The world holds its breath while the turkey hides.
      return events;
    }

    const st = stage();
    let speed = st.baseSpeed;
    if (!attract) {
      if (input.steer > 0) speed *= PLAYER.speedUp;
      else if (input.steer < 0) speed *= PLAYER.slowDown;
      if (state.player.ducking) speed *= 0.8;
    }

    // Mud underfoot slows the turkey.
    const box = playerBox();
    for (const ob of state.obstacles) {
      const dx = ob.x - state.distance;
      if (ob.kind === KIND_MUD && !ob.hit && dx <= box.x + box.w && dx + ob.w >= box.x
        && state.player.y < 12) {
        speed *= 0.5;
        break;
      }
    }

    state.distance += speed * dt;
    state.score += speed * dt;

    // The farmer: faster than a dawdling turkey, slower than a clean run.
    state.gap += (speed - st.baseSpeed * FARMER.speedFactor) * dt;
    if (state.gap > FARMER.maxGap) state.gap = FARMER.maxGap;
    if (state.gap <= 0 && !attract) {
      state.gap = FARMER.startGap;
      events = hurt(events, 'farmer');
      if (state.over) return events;
    }

    // Stage changes as the turkey runs on.
    if (state.stageIndex < STAGES.length - 1 && state.distance >= STAGES[state.stageIndex + 1].from) {
      state.stageIndex += 1;
    }

    // Jump / duck.
    const p = state.player;
    if (!attract && input.jump && p.y === 0 && !p.ducking) {
      p.vy = PLAYER.jumpVelocity;
    }
    p.ducking = !attract && input.duck && p.y === 0;
    if (p.vy !== 0 || p.y > 0) {
      p.vy -= PLAYER.gravity * dt;
      p.y += p.vy * dt;
      if (p.y <= 0) {
        p.y = 0;
        p.vy = 0;
      }
    }
    if (p.invuln > 0) p.invuln -= dt;
    if (state.shake > 0) state.shake -= dt;
    if (state.flash > 0) state.flash -= dt;

    // Spawning ahead of the turkey.
    const ahead = state.distance + OBSTACLE.spawnAhead;
    while (nextObstacleAt < ahead) {
      spawnObstacle(nextObstacleAt);
      nextObstacleAt += (12 + random() * 7) * st.spawnGap;
    }
    while (nextHaystackAt < ahead) {
      state.obstacles.push({
        kind: KIND_HAYSTACK, x: nextHaystackAt, w: SHAPES[KIND_HAYSTACK].w,
        h: SHAPES[KIND_HAYSTACK].h, hit: false, phase: random() * Math.PI * 2,
      });
      nextHaystackAt += 95 + random() * 55;
    }
    while (nextCornAt < ahead) {
      spawnCorn(nextCornAt, random() < 0.35);
      nextCornAt += 26 + random() * 18;
    }
    while (nextFeatherAt < ahead) {
      spawnPickup('feather', nextFeatherAt, 150 + randInt(random, -20, 30));
      nextFeatherAt += 140 + random() * 90;
    }
    while (nextPieAt < ahead) {
      spawnPickup('pie', nextPieAt, 26);
      nextPieAt += 190 + random() * 90;
    }

    // The farmer throws a carving knife from stage 2 on.
    if (!attract && state.stageIndex >= FARMER.throwFromStage) {
      throwTimer -= dt;
      if (throwTimer <= 0) {
        throwTimer = FARMER.throwInterval + random() * 3;
        const flight = 0.85;
        const fromX = state.distance - state.gap;
        const fromY = 110;
        // Aim where the turkey will be when the knife arrives, not where it is now,
        // so a turkey that keeps its pace must jump or change speed to dodge.
        const targetX = state.distance + st.baseSpeed * flight;
        const targetY = 30;
        state.knives.push({
          x: fromX,
          y: fromY,
          vx: (targetX - fromX) / flight,
          vy: (targetY - fromY + 0.5 * PLAYER.gravity * 0.55 * flight * flight) / flight,
          spin: 0,
          stuck: false,
          stickTimer: 0,
        });
        events |= EVENT_THROW;
      }
    }

    // Thrown knives fly, spin and stick in the ground.
    for (const k of state.knives) {
      if (k.stuck) {
        k.stickTimer -= dt;
        continue;
      }
      k.vy -= PLAYER.gravity * 0.55 * dt;
      k.x += k.vx * dt;
      k.y += k.vy * dt;
      k.spin += dt * 14;
      if (k.y <= 0) {
        k.y = 0;
        k.stuck = true;
        k.stickTimer = 1.2;
      }
    }
    state.knives = state.knives.filter((k) => k.stickTimer > -0.6 && k.x > state.distance - 30);

    // Oven flame jets: warn, then burn, then rest.
    for (const ob of state.obstacles) {
      if (ob.kind !== KIND_OVEN) continue;
      ob.ovenTimer -= dt;
      if (ob.ovenTimer <= 0) {
        if (!ob.warning && !ob.burning) {
          ob.warning = true;
          ob.ovenTimer = OVEN.warn;
        } else if (ob.warning) {
          ob.warning = false;
          ob.burning = true;
          ob.ovenTimer = OVEN.burn;
        } else {
          ob.burning = false;
          ob.ovenTimer = OVEN.cycle + random() * 0.8;
        }
      }
    }

    // Collisions with obstacles (not in attract mode).
    if (!attract) {
      const pb = playerBox();
      for (const ob of state.obstacles) {
        if (ob.hit || ob.x > state.distance + 4 || ob.x + ob.w < state.distance - 2) continue;
        const rel = { ...ob, x: ob.x - state.distance };
        if (ob.kind === KIND_HAYSTACK) {
          if (p.ducking && overlaps(pb, rel)) {
            p.hiding = true;
            p.hideTimer = PLAYER.hideTime;
            ob.hit = true;
            events |= EVENT_HIDE;
          }
          continue;
        }
        if (ob.kind === KIND_MUD) continue;
        if (ob.kind === KIND_OVEN) {
          if (ob.burning && overlaps(pb, rel)) {
            ob.hit = true;
            events = hurt(events, 'oven');
          }
          continue;
        }
        if (overlaps(pb, rel)) {
          ob.hit = true;
          events = hurt(events, 'obstacle');
          if (state.over) return events;
        }
      }

      // Knives in flight.
      for (const k of state.knives) {
        if (k.stuck) continue;
        const dx = k.x - state.distance;
        if (dx > -0.8 && dx < 0.9) {
          const ky = k.y;
          const top = state.player.y + (p.ducking ? PLAYER.duckHeight : PLAYER.height);
          if (ky < top && ky > state.player.y - 6) {
            k.stuck = true;
            k.stickTimer = 1.2;
            events = hurt(events, 'knife');
            if (state.over) return events;
          }
        }
      }

      // Pickups.
      for (const pk of state.pickups) {
        if (pk.taken) continue;
        const dx = pk.x - state.distance;
        if (dx > -0.9 && dx < 0.9) {
          const top = state.player.y + PLAYER.height;
          if (pk.y > state.player.y - 10 && pk.y < top + 14) {
            pk.taken = true;
            if (pk.kind === 'corn') {
              state.score += PICKUP.cornPoints;
              events |= EVENT_PICKUP;
              addParticles(pk.x - state.distance, pk.y, '#f2c94c', 6, 120);
            } else if (pk.kind === 'feather') {
              state.score += PICKUP.featherPoints;
              events |= EVENT_PICKUP;
              addParticles(pk.x - state.distance, pk.y, '#ffd94a', 10, 180);
            } else if (pk.kind === 'pie') {
              state.score += PICKUP.piePoints;
              if (state.lives < LIVES) state.lives += 1;
              events |= EVENT_PIE;
              addParticles(pk.x - state.distance, pk.y, '#c96f2e', 10, 180);
            }
          }
        }
      }
    }

    // Prune what fell behind.
    const behind = state.distance - 34;
    state.obstacles = state.obstacles.filter((ob) => ob.x + ob.w > behind);
    state.pickups = state.pickups.filter((pk) => !pk.taken && pk.x > behind);

    // Particles drift in screen space, relative to the turkey.
    for (const pt of state.particles) {
      pt.life -= dt;
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.vy += 300 * dt;
    }
    state.particles = state.particles.filter((pt) => pt.life > 0);

    // Escape!
    if (state.distance >= ESCAPE_DISTANCE) {
      state.escaped = true;
      state.over = true;
      return events | EVENT_ESCAPED;
    }
    return events;
  }

  reset();
  return { state, step, reset };
}
