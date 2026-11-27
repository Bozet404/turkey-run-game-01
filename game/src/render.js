// Gobble Run — everything drawn: the autumn farm, the hazards, the HUD
// and the title / pause / end screens. All art is drawn from shapes here;
// the game ships no image files at all.
import { VIEW_W, VIEW_H, GROUND_Y, STAGES, GOAL_DISTANCE, OBSTACLE_DEFS } from './config.js';
import { drawTurkey } from './turkey.js';
import { drawFarmer } from './farmer.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawHeart(ctx, x, y, s, filled) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = filled ? '#e23b3b' : 'rgba(255,255,255,0.35)';
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(0, 6);
  ctx.bezierCurveTo(-11, -4, -6, -12, 0, -6);
  ctx.bezierCurveTo(6, -12, 11, -4, 0, 6);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

export function drawBackground(ctx, stage, scrollX, time) {
  const st = STAGES[stage];
  const sky = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  sky.addColorStop(0, st.skyTop);
  sky.addColorStop(0.7, st.skyBottom);
  sky.addColorStop(1, '#fff3d6');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);

  // Sun.
  ctx.fillStyle = '#fff2b0';
  ctx.beginPath();
  ctx.arc(1080, 110, 52, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,242,176,0.35)';
  ctx.beginPath();
  ctx.arc(1080, 110, 76, 0, Math.PI * 2);
  ctx.fill();

  // Drifting clouds.
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  for (let i = 0; i < 3; i++) {
    const cx = ((i * 520 - scrollX * 0.12 + time * 6) % 1500 + 1500) % 1500 - 120;
    const cy = 70 + i * 46;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 64, 20, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 44, cy + 6, 44, 16, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Far hills.
  ctx.fillStyle = st.hill;
  ctx.beginPath();
  ctx.moveTo(0, 520);
  for (let x = 0; x <= VIEW_W; x += 80) {
    const wx = x + scrollX * 0.3;
    ctx.lineTo(x, 500 - Math.sin(wx * 0.004) * 34 - Math.sin(wx * 0.011) * 12);
  }
  ctx.lineTo(VIEW_W, 560);
  ctx.lineTo(0, 560);
  ctx.closePath();
  ctx.fill();

  // Trees and barn silhouettes, parallax 0.55.
  for (let i = 0; i < 9; i++) {
    const wx = i * 340 + 120;
    const sx = wx - (scrollX * 0.55) % 3060;
    const tx = sx < -120 ? sx + 3060 : sx;
    drawTree(ctx, tx, 520, stage);
  }
  const barnX = 700 - (scrollX * 0.55) % 3060;
  drawBarn(ctx, barnX < -200 ? barnX + 3060 : barnX, 470);

  // Ground.
  ctx.fillStyle = st.ground;
  ctx.fillRect(0, GROUND_Y, VIEW_W, VIEW_H - GROUND_Y);
  ctx.fillStyle = st.grass;
  ctx.fillRect(0, GROUND_Y, VIEW_W, 14);
  // Dirt speckles scrolling with the world.
  ctx.fillStyle = 'rgba(0,0,0,0.12)';
  for (let i = 0; i < 26; i++) {
    const wx = i * 97 + 40;
    const sx = ((wx - scrollX) % 1400 + 1400) % 1400 - 60;
    ctx.beginPath();
    ctx.ellipse(sx, GROUND_Y + 34 + (i % 5) * 16, 12, 4, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Fence posts along the ground, scrolling 1:1.
  ctx.fillStyle = '#8a5a2b';
  for (let i = 0; i < 10; i++) {
    const wx = i * 180;
    const sx = ((wx - scrollX) % 1800 + 1800) % 1800 - 90;
    ctx.fillRect(sx, GROUND_Y - 42, 8, 42);
  }
  ctx.fillStyle = '#a9713a';
  ctx.fillRect(0, GROUND_Y - 34, VIEW_W, 6);
}

function drawTree(ctx, x, baseY, stage) {
  const colors = ['#c96a1e', '#d98a2b', '#b3541e'];
  ctx.fillStyle = '#6e4526';
  ctx.fillRect(x - 5, baseY - 60, 10, 60);
  ctx.fillStyle = colors[stage % 3];
  ctx.beginPath();
  ctx.arc(x, baseY - 84, 34, 0, Math.PI * 2);
  ctx.arc(x - 24, baseY - 62, 22, 0, Math.PI * 2);
  ctx.arc(x + 24, baseY - 62, 22, 0, Math.PI * 2);
  ctx.fill();
}

function drawBarn(ctx, x, baseY) {
  ctx.fillStyle = '#a83c2a';
  ctx.fillRect(x, baseY, 130, 90);
  ctx.beginPath();
  ctx.moveTo(x - 8, baseY);
  ctx.lineTo(x + 65, baseY - 46);
  ctx.lineTo(x + 138, baseY);
  ctx.closePath();
  ctx.fillStyle = '#7e2a1e';
  ctx.fill();
  ctx.strokeStyle = '#fff';
  ctx.lineWidth = 3;
  ctx.strokeRect(x + 46, baseY + 34, 38, 56);
  ctx.beginPath();
  ctx.moveTo(x + 46, baseY + 34);
  ctx.lineTo(x + 84, baseY + 90);
  ctx.moveTo(x + 84, baseY + 34);
  ctx.lineTo(x + 46, baseY + 90);
  ctx.stroke();
}

function drawFence(ctx, sx, y, w, h) {
  ctx.fillStyle = '#8a5a2b';
  ctx.fillRect(sx, y, 8, h);
  ctx.fillRect(sx + w - 8, y, 8, h);
  ctx.fillStyle = '#a9713a';
  ctx.fillRect(sx - 4, y + 10, w + 8, 10);
  ctx.fillRect(sx - 4, y + 34, w + 8, 10);
}

function drawHay(ctx, sx, y, w, h) {
  ctx.fillStyle = '#e0aa4e';
  ctx.beginPath();
  ctx.ellipse(sx + w / 2, y + h / 2, w / 2, h / 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#b57f2a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(sx + w / 2, y + h / 2, w / 2 - 10, h / 2 - 8, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(sx + 14, y + 12);
  ctx.lineTo(sx + w - 14, y + 12);
  ctx.moveTo(sx + 10, y + h - 12);
  ctx.lineTo(sx + w - 10, y + h - 12);
  ctx.stroke();
}

function drawPumpkin(ctx, sx, y, w, h) {
  ctx.fillStyle = '#e8722a';
  ctx.beginPath();
  ctx.ellipse(sx + w / 2, y + h / 2 + 4, w / 2, h / 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#c85a17';
  ctx.lineWidth = 3;
  for (const dx of [-16, 0, 16]) {
    ctx.beginPath();
    ctx.ellipse(sx + w / 2 + dx * 0.4, y + h / 2 + 4, 10, h / 2 - 4, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = '#5d8a2a';
  ctx.fillRect(sx + w / 2 - 3, y - 6, 7, 12);
  ctx.fillStyle = '#1d1d1d';
  ctx.beginPath();
  ctx.moveTo(sx + 14, y + 20);
  ctx.lineTo(sx + 22, y + 28);
  ctx.lineTo(sx + 30, y + 20);
  ctx.closePath();
  ctx.moveTo(sx + w - 30, y + 20);
  ctx.lineTo(sx + w - 22, y + 28);
  ctx.lineTo(sx + w - 14, y + 20);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(sx + 14, y + 38);
  ctx.lineTo(sx + w - 14, y + 38);
  ctx.lineTo(sx + w / 2, y + 46);
  ctx.closePath();
  ctx.fill();
}

function drawOven(ctx, sx, y, w, h, time) {
  // A brick oven with a hungry fire inside and a chimney.
  ctx.fillStyle = '#8a4a3a';
  ctx.fillRect(sx + w - 34, y - 52, 26, 52);
  ctx.fillStyle = '#6e3527';
  ctx.fillRect(sx + w - 34, y - 52, 26, 8);
  ctx.fillStyle = '#a85a44';
  roundRect(ctx, sx, y, w, h, 8);
  ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  ctx.lineWidth = 2;
  for (let r = 0; r < 4; r++) {
    ctx.beginPath();
    ctx.moveTo(sx + 4, y + 18 + r * 30);
    ctx.lineTo(sx + w - 4, y + 18 + r * 30);
    ctx.stroke();
  }
  // Fire mouth.
  const flick = Math.sin(time * 11) * 4;
  ctx.fillStyle = '#3a1d12';
  ctx.beginPath();
  ctx.arc(sx + w / 2, y + h - 26, 30, Math.PI, 0);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ff7a1e';
  ctx.beginPath();
  ctx.moveTo(sx + w / 2 - 20, y + h - 8);
  ctx.quadraticCurveTo(sx + w / 2 - 14, y + h - 40 - flick, sx + w / 2, y + h - 52 - flick);
  ctx.quadraticCurveTo(sx + w / 2 + 14, y + h - 40 - flick, sx + w / 2 + 20, y + h - 8);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffd94a';
  ctx.beginPath();
  ctx.moveTo(sx + w / 2 - 10, y + h - 8);
  ctx.quadraticCurveTo(sx + w / 2, y + h - 34 - flick, sx + w / 2 + 10, y + h - 8);
  ctx.closePath();
  ctx.fill();
}

function drawKnife(ctx, sx, y, w, h, time, low) {
  // A carving knife. Low ones hang at head height (slide under);
  // tall ones stand blade-up in the dirt (jump over).
  ctx.save();
  ctx.translate(sx, y);
  if (low) {
    // A blade hung from a wooden gallows frame at head height: slide under it.
    // The whole frame stays above the slide lane, so sliding never clips it.
    const sway = Math.sin(time * 3 + sx * 0.01) * 2;
    ctx.fillStyle = '#5d3a1a';
    ctx.fillRect(-8, -110, w + 16, 10);
    ctx.fillRect(-2, -110, 7, 122);
    ctx.fillRect(w - 5, -110, 7, 122);
    ctx.save();
    ctx.translate(0, sway);
    ctx.fillStyle = '#3a2a1a';
    ctx.fillRect(-8, 2, w + 16, 10);
    ctx.fillStyle = '#dfe6ea';
    ctx.beginPath();
    ctx.moveTo(-8, 12);
    ctx.lineTo(w + 16, 12);
    ctx.lineTo(w + 4, 40);
    ctx.lineTo(-8, 40);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.fillRect(6, 16, w - 12, 3);
    ctx.restore();
  } else {
    ctx.fillStyle = '#5d3a1a';
    ctx.fillRect(w / 2 - 14, h - 26, 28, 26);
    ctx.fillStyle = '#dfe6ea';
    ctx.beginPath();
    ctx.moveTo(w / 2 - 12, h - 26);
    ctx.lineTo(w / 2 + 12, h - 26);
    ctx.lineTo(w / 2 + 2, 8);
    ctx.lineTo(w / 2 - 6, 8);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.fillRect(w / 2 - 8, 20, 4, h - 56);
  }
  ctx.restore();
}

function drawCorn(ctx, sx, y, time, bob) {
  const yy = y + Math.sin(time * 3 + bob) * 4;
  ctx.fillStyle = '#ffd94a';
  ctx.beginPath();
  ctx.ellipse(sx, yy, 11, 17, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f2b705';
  for (let r = -1; r <= 1; r++) {
    ctx.beginPath();
    ctx.ellipse(sx + r * 5, yy, 2, 12, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#7fae4c';
  ctx.beginPath();
  ctx.moveTo(sx - 8, yy + 12);
  ctx.lineTo(sx, yy + 24);
  ctx.lineTo(sx + 8, yy + 12);
  ctx.closePath();
  ctx.fill();
}

function drawFeather(ctx, sx, y, time) {
  const yy = y + Math.sin(time * 2.5) * 8;
  ctx.save();
  ctx.translate(sx, yy);
  ctx.rotate(Math.sin(time * 2) * 0.2);
  ctx.fillStyle = '#ff9d5c';
  ctx.beginPath();
  ctx.ellipse(0, 0, 10, 22, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffd94a';
  ctx.beginPath();
  ctx.ellipse(0, -6, 5, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#e8722a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 20);
  ctx.lineTo(0, -22);
  ctx.stroke();
  ctx.restore();
}

export function drawWorld(ctx, game, time) {
  const world = game.world;
  for (const o of world.obstacles) {
    const sx = o.x - world.scrollX;
    if (sx < -160 || sx > VIEW_W + 160) continue;
    if (o.kind === 'fence') drawFence(ctx, sx, o.y, o.w, o.h);
    else if (o.kind === 'hay') drawHay(ctx, sx, o.y, o.w, o.h);
    else if (o.kind === 'pumpkin') drawPumpkin(ctx, sx, o.y, o.w, o.h);
    else if (o.kind === 'oven') drawOven(ctx, sx, o.y, o.w, o.h, time);
    else if (o.kind === 'knifeLow') drawKnife(ctx, sx, o.y, o.w, o.h, time, true);
    else if (o.kind === 'knifeHigh') drawKnife(ctx, sx, o.y, o.w, o.h, time, false);
  }
  for (const p of world.pickups) {
    const sx = p.x - world.scrollX;
    if (sx < -40 || sx > VIEW_W + 40) continue;
    if (p.kind === 'corn') drawCorn(ctx, sx, p.y, time, p.bob);
    else drawFeather(ctx, sx, p.y, time);
  }
  for (const pt of world.particles) {
    ctx.globalAlpha = Math.max(0, pt.life * 1.6);
    ctx.fillStyle = pt.color;
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

export function drawHUD(ctx, game, input) {
  const buttons = [];
  ctx.save();
  // Top bar.
  ctx.fillStyle = 'rgba(40,20,8,0.55)';
  roundRect(ctx, 16, 12, VIEW_W - 32, 64, 12);
  ctx.fill();

  // Hearts.
  for (let i = 0; i < 3; i++) {
    drawHeart(ctx, 52 + i * 36, 44, 1.5, i < game.hearts);
  }

  // Score.
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 26px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('SCORE ' + game.score, 170, 45);

  // Distance progress.
  const barX = 400;
  const barW = 520;
  const frac = Math.min(1, game.distance / GOAL_DISTANCE);
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  roundRect(ctx, barX, 30, barW, 16, 8);
  ctx.fill();
  ctx.fillStyle = '#7fae4c';
  roundRect(ctx, barX, 30, barW * frac, 16, 8);
  ctx.fill();
  // Forest gate at the end of the bar.
  ctx.fillStyle = '#2e6b34';
  ctx.fillRect(barX + barW - 4, 18, 6, 30);
  ctx.fillStyle = '#ffd94a';
  ctx.beginPath();
  ctx.arc(barX + barW + 8, 30, 7, 0, Math.PI * 2);
  ctx.fill();
  // Turkey dot on the bar.
  ctx.fillStyle = '#7a4a22';
  ctx.beginPath();
  ctx.arc(barX + barW * frac, 38, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 20px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(Math.floor(game.distance) + ' m / ' + GOAL_DISTANCE + ' m', barX + barW / 2, 62);

  // Stage name.
  ctx.textAlign = 'right';
  ctx.font = 'bold 20px system-ui, sans-serif';
  ctx.fillStyle = '#ffd94a';
  ctx.fillText(STAGES[game.world.stage].name, VIEW_W - 190, 36);
  ctx.fillStyle = '#fff';
  ctx.font = '16px system-ui, sans-serif';
  ctx.fillText('Speed ' + Math.round(game.speed * 0.36) + ' km/h', VIEW_W - 190, 60);

  // Pause + mute buttons (mouse clickable).
  buttons.push({ id: 'pause', x: VIEW_W - 116, y: 20, w: 44, h: 44, label: 'II' });
  buttons.push({ id: 'mute', x: VIEW_W - 64, y: 20, w: 44, h: 44, label: game.muted ? 'X' : '♪' });
  for (const b of buttons) {
    const hover = input.hover === b.id;
    ctx.fillStyle = hover ? 'rgba(255,255,255,0.45)' : 'rgba(255,255,255,0.25)';
    roundRect(ctx, b.x, b.y, b.w, b.h, 8);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 22px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(b.label, b.x + b.w / 2, b.y + b.h / 2 + 1);
  }

  // Stage toast.
  if (game.world.toastT > 0) {
    ctx.globalAlpha = Math.min(1, game.world.toastT);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 30px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(game.world.toast, VIEW_W / 2, 130);
    ctx.globalAlpha = 1;
  }
  ctx.restore();
  return buttons;
}

function menuButton(ctx, input, buttons, id, x, y, w, h, label, primary) {
  const hover = input.hover === id;
  ctx.fillStyle = primary ? (hover ? '#ff9d2e' : '#e8722a') : (hover ? '#6b8f3e' : '#557a2e');
  roundRect(ctx, x, y, w, h, 12);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.6)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 26px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, x + w / 2, y + h / 2 + 1);
  buttons.push({ id, x, y, w, h, label });
}

export function drawTitle(ctx, game, input, time) {
  drawBackground(ctx, 0, time * 20, time);
  // Big turkey mascot.
  ctx.save();
  ctx.translate(300, 470);
  ctx.scale(2.1, 2.1);
  drawTurkey(ctx, { x: 0, y: 0, sliding: false, invulnT: 0, runPhase: time * 2, grounded: true }, time);
  ctx.restore();
  drawFarmer(ctx, 360, 3, time, 200);

  ctx.fillStyle = 'rgba(40,20,8,0.45)';
  roundRect(ctx, VIEW_W / 2 - 330, 60, 660, 220, 18);
  ctx.fill();
  ctx.fillStyle = '#ffd94a';
  ctx.font = 'bold 84px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('GOBBLE RUN', VIEW_W / 2, 128);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 28px system-ui, sans-serif';
  ctx.fillText('Escape the farm — don\'t become dinner!', VIEW_W / 2, 194);
  ctx.font = '20px system-ui, sans-serif';
  ctx.fillStyle = '#ffe3a3';
  ctx.fillText('The farmer is behind you. Jump the fences, slide under the knives,', VIEW_W / 2, 230);
  ctx.fillText('dodge the oven — and reach the forest gate 1200 m away.', VIEW_W / 2, 256);

  const buttons = [];
  menuButton(ctx, input, buttons, 'start', VIEW_W / 2 - 140, 330, 280, 64, '▶  START RUN', true);
  menuButton(ctx, input, buttons, 'howto', VIEW_W / 2 - 140, 410, 280, 52, 'HOW TO PLAY', false);
  menuButton(ctx, input, buttons, 'mute', VIEW_W / 2 - 140, 474, 280, 52, game.muted ? 'SOUND: OFF' : 'SOUND: ON', false);

  ctx.fillStyle = 'rgba(40,20,8,0.5)';
  roundRect(ctx, VIEW_W / 2 - 440, 548, 880, 66, 12);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = '18px system-ui, sans-serif';
  ctx.fillText('SPACE / ↑ jump (twice = double jump)   •   ↓ / S slide   •   ← → speed   •   P pause   •   M sound', VIEW_W / 2, 570);
  ctx.fillStyle = '#ffe3a3';
  ctx.fillText('Corn +10  •  Golden feather +50  •  3 hearts — the farmer closes in every time you stumble', VIEW_W / 2, 600);

  if (game.showHow) {
    ctx.fillStyle = 'rgba(20,10,4,0.82)';
    roundRect(ctx, 290, 150, 700, 380, 16);
    ctx.fill();
    ctx.fillStyle = '#ffd94a';
    ctx.font = 'bold 30px system-ui, sans-serif';
    ctx.fillText('HOW TO PLAY', VIEW_W / 2, 196);
    ctx.fillStyle = '#fff';
    ctx.font = '20px system-ui, sans-serif';
    const lines = [
      'You are the turkey. Thanksgiving is coming.',
      'Run, jump and slide your way to the forest gate.',
      '',
      'SPACE / W / ↑  — jump, press again mid-air to flap twice',
      'S / ↓  — slide under low-hanging carving knives',
      '← / →  — ease off or push the pace',
      'P  — pause      M  — sound on / off',
      '',
      'Fences, hay bales and pumpkins: jump them.',
      'The brick oven: jump it — never touch the fire.',
      'Low knives: slide under. Tall knives: jump.',
      'Every stumble costs a heart and the farmer gains on you.',
      'Lose all 3 hearts and you are dinner. Reach 1200 m and you are free.',
    ];
    lines.forEach((l, i) => ctx.fillText(l, VIEW_W / 2, 240 + i * 26));
    // Only the overlay button is clickable while it is open.
    const overlayButtons = [];
    menuButton(ctx, input, overlayButtons, 'closeHow', VIEW_W / 2 - 90, 470, 180, 48, 'GOT IT', true);
    return overlayButtons;
  }
  return buttons;
}

export function drawPause(ctx, game, input) {
  ctx.fillStyle = 'rgba(20,10,4,0.6)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 64px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('PAUSED', VIEW_W / 2, 220);
  ctx.font = '22px system-ui, sans-serif';
  ctx.fillText('The farmer waits. He is patient. He is also hungry.', VIEW_W / 2, 280);
  const buttons = [];
  menuButton(ctx, input, buttons, 'resume', VIEW_W / 2 - 140, 330, 280, 60, '▶  RESUME', true);
  menuButton(ctx, input, buttons, 'restart', VIEW_W / 2 - 140, 404, 280, 52, 'RESTART RUN', false);
  menuButton(ctx, input, buttons, 'title', VIEW_W / 2 - 140, 468, 280, 52, 'BACK TO TITLE', false);
  return buttons;
}

export function drawEnd(ctx, game, input, escaped) {
  ctx.fillStyle = escaped ? 'rgba(20,60,25,0.55)' : 'rgba(60,10,5,0.6)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = escaped ? '#b8f0a0' : '#ffb3a0';
  ctx.font = 'bold 76px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(escaped ? 'ESCAPED!' : 'CAUGHT!', VIEW_W / 2, 190);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 28px system-ui, sans-serif';
  ctx.fillText(
    escaped
      ? 'You made it to the forest. Freedom tastes sweet.'
      : 'The farmer got you. Tonight, you are dinner.',
    VIEW_W / 2, 258,
  );
  ctx.font = '26px system-ui, sans-serif';
  ctx.fillText('Score: ' + game.score + '    •    Distance: ' + Math.floor(game.distance) + ' m', VIEW_W / 2, 320);
  ctx.fillText('Corn eaten: ' + game.corn + '    •    Feathers: ' + game.feathers, VIEW_W / 2, 360);
  if (game.score > game.best) {
    ctx.fillStyle = '#ffd94a';
    ctx.font = 'bold 24px system-ui, sans-serif';
    ctx.fillText('★ New best score! ★', VIEW_W / 2, 404);
  }
  const buttons = [];
  menuButton(ctx, input, buttons, 'restart', VIEW_W / 2 - 140, 440, 280, 60, '↻  RUN AGAIN', true);
  menuButton(ctx, input, buttons, 'title', VIEW_W / 2 - 140, 514, 280, 52, 'BACK TO TITLE', false);
  return buttons;
}

export { roundRect };
