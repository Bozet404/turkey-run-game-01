// Gobble Run — the world: stages, obstacle patterns, pickups and hits.
// Obstacles live in world coordinates (metres travelled * px); the screen
// shows them at x minus the scroll. Spawns are picked from per-stage
// pattern tables so the run gets denser from farmyard to kitchen yard.
import {
  GROUND_Y, STAGES, OBSTACLE_DEFS, GOAL_DISTANCE,
  CORN_SCORE, FEATHER_SCORE,
} from './config.js';
import { pick, range } from './rng.js';
import { turkeyHitbox } from './turkey.js';

const PATTERNS = {
  0: ['fence', 'fenceCorn', 'hay', 'fenceHay', 'pumpkin', 'cornArc', 'cornRow'],
  1: ['fence', 'pumpkin', 'pumpkinPair', 'knifeLow', 'hay', 'cornArc', 'featherHigh', 'fencePumpkin'],
  2: ['oven', 'knifeLow', 'knifeHigh', 'ovenKnife', 'pumpkinPair', 'knifePair', 'featherHigh', 'cornArc'],
};

export function stageFor(distance) {
  for (let i = STAGES.length - 1; i >= 0; i--) {
    if (distance >= STAGES[i].from) return i;
  }
  return 0;
}

export function makeWorld(rng) {
  return {
    rng,
    scrollX: 0,
    obstacles: [],
    pickups: [],
    particles: [],
    nextSpawnAt: 1300,
    stage: 0,
    toast: '',
    toastT: 0,
    ovenWarned: false,
  };
}

function addObstacle(world, kind, atX) {
  const def = OBSTACLE_DEFS[kind];
  const y = kind === 'knifeLow' ? GROUND_Y - def.hang - def.h : GROUND_Y - def.h;
  world.obstacles.push({ kind, x: atX, y, w: def.w, h: def.h, hit: false, passed: false });
  if (kind === 'oven' && !world.ovenWarned) {
    world.ovenWarned = true;
    world.toast = 'The oven! Double-jump it — SPACE twice!';
    world.toastT = 3;
  }
}

function addCorn(world, atX, y) {
  world.pickups.push({ kind: 'corn', x: atX, y, taken: false, bob: Math.random() * 6 });
}

function addFeather(world, atX, y) {
  world.pickups.push({ kind: 'feather', x: atX, y, taken: false, bob: 0 });
}

// Every pattern returns how far it reaches past its start, so the next
// pattern can be placed a fair gap after its last obstacle — never on top
// of it. Inside a pattern the obstacles sit 360 px apart: after clearing
// one with a jump, the bird has landed and can jump the next.
function spawnPattern(world, atX) {
  const table = PATTERNS[world.stage];
  const name = pick(world.rng, table);
  switch (name) {
    case 'fence': addObstacle(world, 'fence', atX); return 46;
    case 'hay': addObstacle(world, 'hay', atX); return 70;
    case 'pumpkin': addObstacle(world, 'pumpkin', atX); return 58;
    case 'oven': addObstacle(world, 'oven', atX); return 118;
    case 'knifeLow': addObstacle(world, 'knifeLow', atX); return 90;
    case 'knifeHigh': addObstacle(world, 'knifeHigh', atX); return 60;
    case 'fenceHay':
      addObstacle(world, 'fence', atX);
      addObstacle(world, 'hay', atX + 360);
      return 430;
    case 'fencePumpkin':
      addObstacle(world, 'fence', atX);
      addObstacle(world, 'pumpkin', atX + 360);
      return 418;
    case 'pumpkinPair':
      addObstacle(world, 'pumpkin', atX);
      addObstacle(world, 'pumpkin', atX + 360);
      return 418;
    case 'ovenKnife':
      // Wide gap: the oven needs a double jump, and the bird must be back
      // on the ground with time to slide under the low knife that follows.
      addObstacle(world, 'oven', atX);
      addObstacle(world, 'knifeLow', atX + 500);
      return 590;
    case 'knifePair':
      addObstacle(world, 'knifeLow', atX);
      addObstacle(world, 'knifeHigh', atX + 360);
      return 420;
    case 'fenceCorn':
      addObstacle(world, 'fence', atX);
      addCorn(world, atX + 130, GROUND_Y - 120);
      addCorn(world, atX + 180, GROUND_Y - 150);
      addCorn(world, atX + 230, GROUND_Y - 120);
      return 250;
    case 'cornArc':
      for (let i = 0; i < 5; i++) {
        const arc = Math.sin((i / 4) * Math.PI);
        addCorn(world, atX + i * 55, GROUND_Y - 70 - arc * 110);
      }
      return 240;
    case 'cornRow':
      for (let i = 0; i < 4; i++) addCorn(world, atX + i * 60, GROUND_Y - 80);
      return 200;
    case 'featherHigh':
      addObstacle(world, 'pumpkin', atX);
      addFeather(world, atX + 60, GROUND_Y - 260);
      return 118;
    default: addObstacle(world, 'fence', atX); return 46;
  }
}

export function worldUpdate(world, game, dt) {
  const stage = stageFor(game.distance);
  if (stage !== world.stage) {
    world.stage = stage;
    world.toast = STAGES[stage].name + ' — it gets harder now!';
    world.toastT = 2.4;
    game.sounds.stageUp();
  }
  if (world.toastT > 0) world.toastT -= dt;

  world.scrollX += game.speed * dt;

  // Spawn ahead of the right edge.
  const spawnX = world.scrollX + 1400;
  if (spawnX >= world.nextSpawnAt && game.distance < GOAL_DISTANCE - 120) {
    const span = spawnPattern(world, world.nextSpawnAt);
    const st = STAGES[world.stage];
    world.nextSpawnAt += span + range(world.rng, st.gapMin, st.gapMax);
  }

  // Drop what fell behind.
  world.obstacles = world.obstacles.filter((o) => o.x + o.w > world.scrollX - 240);
  world.pickups = world.pickups.filter((p) => p.x > world.scrollX - 200);

  // Particles.
  for (const p of world.particles) {
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 900 * dt;
    p.life -= dt;
  }
  world.particles = world.particles.filter((p) => p.life > 0);

  // Collisions.
  const box = turkeyHitbox(game.turkey);
  const tLeft = box.x + world.scrollX;
  for (const o of world.obstacles) {
    if (o.hit || o.passed) continue;
    const oRight = o.x + o.w;
    if (oRight < tLeft) {
      o.passed = true;
      continue;
    }
    const overlapX = o.x < tLeft + box.w && oRight > tLeft;
    const oTop = o.y;
    const oBottom = o.y + o.h;
    const bTop = box.y;
    const bBottom = box.y + box.h;
    if (overlapX && oTop < bBottom && oBottom > bTop) {
      o.hit = true;
      hitTurkey(game, o);
    }
  }
  for (const p of world.pickups) {
    if (p.taken) continue;
    const dx = p.x - (tLeft + box.w / 2);
    const dy = p.y - (box.y + box.h / 2);
    if (Math.abs(dx) < 46 && Math.abs(dy) < 52) {
      p.taken = true;
      if (p.kind === 'corn') {
        game.score += CORN_SCORE;
        game.corn += 1;
        game.sounds.pickup();
        burst(world, p.x - world.scrollX, p.y, '#ffd94a', 8);
      } else {
        game.score += FEATHER_SCORE;
        game.feathers += 1;
        game.sounds.feather();
        burst(world, p.x - world.scrollX, p.y, '#ff9d5c', 14);
      }
    }
  }
  world.pickups = world.pickups.filter((p) => !p.taken);
}

function hitTurkey(game, obstacle) {
  const t = game.turkey;
  if (t.invulnT > 0) return;
  game.hearts -= 1;
  t.invulnT = 1.4;
  game.shakeT = 0.35;
  game.speed = Math.max(200, game.speed - 60);
  game.sounds.hit();
  game.sounds.gobble();
  burst(game.world, t.x, t.y - 40, '#ffffff', 12);
  if (game.hearts <= 0) {
    game.state = 'caught';
    game.sounds.caught();
  }
}

export function burst(world, x, y, color, n) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2;
    const sp = 60 + Math.random() * 160;
    world.particles.push({
      x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 80,
      life: 0.5 + Math.random() * 0.4, color, size: 3 + Math.random() * 4,
    });
  }
}

export function dustPuff(world, x, y) {
  world.particles.push({
    x, y, vx: -30 - Math.random() * 40, vy: -20 - Math.random() * 30,
    life: 0.4, color: '#d8c49a', size: 4 + Math.random() * 3,
  });
}
