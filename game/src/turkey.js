// Gobble Run — the turkey: physics, poses and its hand-drawn look.
// The bird is drawn fresh from shapes every frame: a round brown body,
// a fanned tail, a red wattle and two scrambling legs.
import { GROUND_Y, JUMP_VY, DOUBLE_JUMP_VY, SLIDE_TIME, TURKEY_X } from './config.js';

export function makeTurkey() {
  return {
    x: TURKEY_X,
    y: GROUND_Y,
    vy: 0,
    grounded: true,
    jumps: 0,
    sliding: false,
    slideT: 0,
    invulnT: 0,
    runPhase: 0,
    dustT: 0,
  };
}

export function turkeyHitbox(t) {
  if (t.sliding) return { x: t.x - 34, y: t.y - 34, w: 72, h: 34 };
  return { x: t.x - 30, y: t.y - 66, w: 62, h: 66 };
}

export function turkeyJump(t, sounds) {
  if (t.grounded) {
    // Jumping cancels a slide: the bird can always leap out of a slide.
    t.sliding = false;
    t.slideT = 0;
    t.vy = JUMP_VY;
    t.grounded = false;
    t.jumps = 1;
    sounds.jump();
    return true;
  }
  if (t.jumps < 2) {
    t.vy = DOUBLE_JUMP_VY;
    t.jumps = 2;
    sounds.flap();
    return true;
  }
  return false;
}

export function turkeySlide(t) {
  if (!t.grounded) return;
  t.sliding = true;
  t.slideT = SLIDE_TIME;
}

export function turkeyUpdate(t, dt, speed) {
  t.runPhase += dt * (speed / 26);
  if (t.invulnT > 0) t.invulnT -= dt;
  if (t.slideT > 0) {
    t.slideT -= dt;
    if (t.slideT <= 0) t.sliding = false;
  }
  if (!t.grounded) {
    t.vy += 2300 * dt;
    t.y += t.vy * dt;
    if (t.y >= GROUND_Y) {
      t.y = GROUND_Y;
      t.vy = 0;
      t.grounded = true;
      t.jumps = 0;
    }
  }
  t.dustT -= dt;
}

function leg(ctx, x, y, swing, color) {
  ctx.strokeStyle = color;
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + swing, y + 16);
  ctx.lineTo(x + swing * 1.4, y + 26);
  ctx.stroke();
}

export function drawTurkey(ctx, t, time) {
  const blink = t.invulnT > 0 && Math.floor(time * 14) % 2 === 0;
  ctx.save();
  if (blink) ctx.globalAlpha = 0.35;
  ctx.translate(t.x, t.y);

  const runSwing = t.grounded && !t.sliding ? Math.sin(t.runPhase) * 14 : 0;
  const airTuck = !t.grounded;

  // Tail fan: five feathers fanning out behind.
  ctx.save();
  ctx.translate(-26, -46);
  ctx.rotate(t.sliding ? -0.9 : -0.35);
  for (let i = -2; i <= 2; i++) {
    const a = (i * Math.PI) / 9;
    ctx.save();
    ctx.rotate(a);
    ctx.fillStyle = i % 2 === 0 ? '#8a5a2b' : '#a9713a';
    ctx.beginPath();
    ctx.ellipse(0, -26, 9, 26, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#5d3a1a';
    ctx.beginPath();
    ctx.ellipse(0, -40, 4, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();

  // Legs.
  const legY = t.sliding ? -16 : -26;
  if (airTuck) {
    leg(ctx, -8, -26, 6, '#e8a13c');
    leg(ctx, 8, -26, -4, '#d18f2e');
  } else {
    leg(ctx, -10, legY, runSwing, '#e8a13c');
    leg(ctx, 10, legY, -runSwing, '#d18f2e');
  }

  // Body.
  ctx.save();
  if (t.sliding) {
    ctx.translate(4, -18);
    ctx.scale(1.35, 0.62);
  }
  ctx.fillStyle = '#7a4a22';
  ctx.beginPath();
  ctx.ellipse(0, -42, 34, 30, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#96602f';
  ctx.beginPath();
  ctx.ellipse(4, -46, 24, 20, 0, 0, Math.PI * 2);
  ctx.fill();
  // Wing.
  ctx.fillStyle = '#5d3a1a';
  ctx.beginPath();
  ctx.ellipse(-6, -40, 18, 13, -0.5 + (t.sliding ? 0.4 : Math.sin(t.runPhase) * 0.12), 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Head, beak and wattle.
  const headX = t.sliding ? 30 : 24;
  const headY = t.sliding ? -30 : -76;
  ctx.fillStyle = '#8a5a2b';
  ctx.beginPath();
  ctx.arc(headX, headY, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f2a541';
  ctx.beginPath();
  ctx.moveTo(headX + 10, headY - 2);
  ctx.lineTo(headX + 26, headY + 3);
  ctx.lineTo(headX + 10, headY + 7);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#d63a2f';
  ctx.beginPath();
  ctx.ellipse(headX + 12, headY + 12, 4, 8, 0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(headX + 4, headY - 4, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1d1d1d';
  ctx.beginPath();
  ctx.arc(headX + 5, headY - 4, 2.2, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}
