// Gobble Run — the game loop and state machine.
// States: title → playing ⇄ paused → caught | escaped.
// Shot mode (?shot=title|play|caught|escaped) stages a fixed scene with a
// fixed seed so the screenshots are reproducible renders of this code.
import {
  VIEW_W, VIEW_H, GROUND_Y, GOAL_DISTANCE, BASE_SPEED, MAX_SPEED,
  SPEED_RAMP, START_HEARTS, STAGES,
} from './config.js';
import { makeRng } from './rng.js';
import { makeSoundBox } from './audio.js';
import { makeInput } from './input.js';
import { makeTurkey, turkeyJump, turkeySlide, turkeyUpdate, drawTurkey } from './turkey.js';
import { drawFarmer } from './farmer.js';
import { makeWorld, worldUpdate, dustPuff } from './world.js';
import {
  drawBackground, drawWorld, drawHUD, drawTitle, drawPause, drawEnd,
} from './render.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const SHOT = params.get('shot');
const SEED = Number(params.get('seed') || 7);

const sounds = makeSoundBox();
let game;

function freshGame() {
  const rng = makeRng(SEED + Math.floor(Math.random() * 100000));
  return {
    state: 'title',
    time: 0,
    distance: 0,
    score: 0,
    corn: 0,
    feathers: 0,
    hearts: START_HEARTS,
    speed: BASE_SPEED,
    best: 0,
    muted: false,
    showHow: false,
    shakeT: 0,
    turkey: makeTurkey(),
    world: makeWorld(rng),
    sounds,
  };
}

game = freshGame();

function startRun() {
  const best = game.best;
  const muted = game.muted;
  game = freshGame();
  game.best = best;
  game.muted = muted;
  game.state = 'playing';
  sounds.gobble();
}

function backToTitle() {
  const best = game.best;
  const muted = game.muted;
  game = freshGame();
  game.best = best;
  game.muted = muted;
  game.state = 'title';
}

function toggleMute() {
  game.muted = !game.muted;
  sounds.muted = game.muted;
  if (!game.muted) sounds.click();
}

const input = makeInput(canvas, (kind, code) => {
  if (kind === 'click') {
    handleButton(code);
    return;
  }
  // Key actions.
  if (code === 'KeyM') toggleMute();
  if (game.state === 'title') {
    if (code === 'Enter' || code === 'Space') startRun();
    return;
  }
  if (game.state === 'playing') {
    if (code === 'Space' || code === 'ArrowUp' || code === 'KeyW') turkeyJump(game.turkey, sounds);
    if (code === 'ArrowDown' || code === 'KeyS') turkeySlide(game.turkey);
    if (code === 'KeyP') game.state = 'paused';
    return;
  }
  if (game.state === 'paused') {
    if (code === 'KeyP' || code === 'Enter') game.state = 'playing';
    return;
  }
  if (game.state === 'caught' || game.state === 'escaped') {
    if (code === 'Enter' || code === 'KeyR' || code === 'Space') startRun();
  }
});

function handleButton(id) {
  if (!id) return;
  sounds.click();
  switch (id) {
    case 'start': startRun(); break;
    case 'howto': game.showHow = true; break;
    case 'closeHow': game.showHow = false; break;
    case 'mute': toggleMute(); break;
    case 'pause':
      if (game.state === 'playing') game.state = 'paused';
      break;
    case 'resume': game.state = 'playing'; break;
    case 'restart': startRun(); break;
    case 'title': backToTitle(); break;
    default: break;
  }
}

function step(dt) {
  game.time += dt;
  if (game.state !== 'playing') return;

  // Speed grows with distance; arrow keys nudge it.
  const target = Math.min(MAX_SPEED, STAGES[game.world.stage].speed + game.distance * SPEED_RAMP * 0.1);
  let want = target;
  if (input.isDown('ArrowLeft', 'KeyA')) want = target * 0.7;
  if (input.isDown('ArrowRight', 'KeyD')) want = target * 1.12;
  game.speed += (want - game.speed) * Math.min(1, dt * 2);

  const t = game.turkey;
  if (input.isDown('ArrowDown', 'KeyS')) turkeySlide(t);
  turkeyUpdate(t, dt, game.speed);

  const before = game.distance;
  game.distance += (game.speed * dt) / 14;
  game.score += Math.floor(game.distance) - Math.floor(before);
  if (game.distance >= GOAL_DISTANCE) {
    game.distance = GOAL_DISTANCE;
    game.state = 'escaped';
    game.best = Math.max(game.best, game.score);
    sounds.escape();
    return;
  }

  worldUpdate(game.world, game, dt);

  if (game.state === 'caught') {
    game.best = Math.max(game.best, game.score);
  }

  // Running dust.
  if (t.grounded && !t.sliding) {
    t.dustT -= dt;
    if (t.dustT <= 0) {
      t.dustT = 0.16;
      dustPuff(game.world, t.x - 30, GROUND_Y - 4);
    }
  }
  if (game.shakeT > 0) game.shakeT -= dt;
}

function render() {
  ctx.save();
  if (game.shakeT > 0) {
    ctx.translate((Math.random() - 0.5) * game.shakeT * 30, (Math.random() - 0.5) * game.shakeT * 30);
  }
  input.buttons = [];
  const time = game.time;

  if (game.state === 'title') {
    input.buttons = drawTitle(ctx, game, input, time);
  } else {
    drawBackground(ctx, game.world.stage, game.world.scrollX, time);
    drawWorld(ctx, game, time);
    drawTurkey(ctx, game.turkey, time);
    drawFarmer(ctx, game.turkey.x, game.hearts, time, game.speed);
    if (game.state === 'playing' || game.state === 'paused') {
      input.buttons = drawHUD(ctx, game, input);
    }
    if (game.state === 'paused') {
      input.buttons = input.buttons.concat(drawPause(ctx, game, input));
    }
    if (game.state === 'caught') {
      input.buttons = drawEnd(ctx, game, input, false);
    }
    if (game.state === 'escaped') {
      input.buttons = drawEnd(ctx, game, input, true);
    }
  }
  ctx.restore();
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  step(dt);
  render();
  requestAnimationFrame(frame);
}

// Read-only handle for live testing (used by the CDP test driver).
window.__gobbleRun = {
  get state() { return game.state; },
  get score() { return game.score; },
  get distance() { return game.distance; },
  get hearts() { return game.hearts; },
  get turkeyY() { return game.turkey.y; },
  get sliding() { return game.turkey.sliding; },
  get muted() { return game.muted; },
  get showHow() { return game.showHow; },
};

// Play the game forward with scripted inputs, used only for screenshots.
// With auto=true the turkey plays itself: it jumps jumpable hazards and
// slides under low knives, so the staged run stays alive. Sounds are
// silenced during the simulation.
function simulateRun(seconds, script, auto) {
  const silent = {
    jump() {}, flap() {}, pickup() {}, feather() {}, hit() {}, gobble() {},
    caught() {}, escape() {}, click() {}, stageUp() {},
  };
  const realSounds = game.sounds;
  game.sounds = silent;
  let simT = 0;
  const steps = Math.round(seconds * 60);
  for (let i = 0; i < steps; i++) {
    simT += 1 / 60;
    for (const s of script) {
      if (!s.done && simT >= s.at) {
        s.done = true;
        if (s.do === 'jump') turkeyJump(game.turkey, silent);
        else turkeySlide(game.turkey);
      }
    }
    if (auto) {
      const t = game.turkey;
      // sx is the obstacle's screen x; the turkey stands at ~300, so an
      // obstacle "arrives" when sx nears 330, not 0. React while it is
      // still a jump's travel ahead of the bird. An obstacle whose right
      // edge already passed the bird's left edge is done — ignore it,
      // or the bird jumps at ghosts and lands on the next hazard.
      const ahead = game.world.obstacles
        .map((o) => ({ o, sx: o.x - game.world.scrollX }))
        .filter((e) => e.sx + e.o.w > 270 && e.sx < 520)
        .sort((a, b) => a.sx - b.sx)[0];
      if (ahead && t.grounded) {
        if (ahead.o.kind === 'knifeLow') {
          if (ahead.sx < 350) turkeySlide(t);
        } else {
          // Tall hazards need the jump a touch earlier: the bird must
          // already be above their top when they reach it.
          // Jumping also cancels a slide, so a tall knife after a low
          // one is still jumpable.
          const trigger = ahead.o.kind === 'oven' ? 400 : 390;
          if (ahead.sx < trigger) turkeyJump(t, silent);
        }
      }
      // The brick oven is wide and tall: a single jump cannot stay above
      // it for the whole pass, so flap again at the top of the jump.
      if (ahead && !t.grounded && t.jumps === 1 && t.vy > -80 &&
          ahead.o.kind === 'oven' && ahead.sx < 300) {
        turkeyJump(t, silent);
      }
    }
    step(1 / 60);
    if (game.state !== 'playing') break;
  }
  game.sounds = realSounds;
}

// --- Screenshot staging: deterministic scenes from this same code. ---
function stageShot() {
  const rng = makeRng(SEED);
  game = freshGame();
  game.world = makeWorld(rng);
  if (SHOT === 'title') {
    game.state = 'title';
  } else if (SHOT === 'play') {
    game.state = 'playing';
    // 7 seconds in: the bird is mid-jump over the first fence, the best
    // action frame of the run.
    simulateRun(7, [], true);
  } else if (SHOT === 'caught') {
    game.state = 'playing';
    simulateRun(7, [], true);
    // The farmer finally catches the bird: no hearts left, right on top.
    game.state = 'caught';
    game.hearts = 0;
    game.best = 0;
  } else if (SHOT === 'escaped') {
    game.state = 'escaped';
    game.distance = GOAL_DISTANCE;
    game.score = 1480;
    game.corn = 24;
    game.feathers = 3;
    game.world.scrollX = GOAL_DISTANCE * 14;
    game.best = 0;
  }
  game.time = SHOT === 'play' ? 7 : 1.2;
  render();
  window.__shotReady = true;
}

if (SHOT) {
  stageShot();
} else {
  requestAnimationFrame(frame);
}
