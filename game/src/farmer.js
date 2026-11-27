// Gobble Run — the farmer: the chase pressure.
// He runs behind the turkey; how close he is drawn depends on how many
// hearts the turkey has left. Lose a heart and he lunges visibly closer.
import { GROUND_Y, FARMER_GAP_PER_HEART, FARMER_GAP_MIN } from './config.js';

export function farmerGap(hearts) {
  return FARMER_GAP_MIN + hearts * FARMER_GAP_PER_HEART;
}

export function drawFarmer(ctx, turkeyX, hearts, time, speed) {
  const gap = farmerGap(hearts);
  const x = turkeyX - gap;
  const runPhase = time * (speed / 24);
  const bob = Math.abs(Math.sin(runPhase)) * 4;

  ctx.save();
  ctx.translate(x, GROUND_Y - bob);

  const swing = Math.sin(runPhase) * 16;
  // Legs: blue overalls.
  ctx.strokeStyle = '#3a5a8a';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-6, -52);
  ctx.lineTo(-6 + swing, -6);
  ctx.moveTo(8, -52);
  ctx.lineTo(8 - swing, -6);
  ctx.stroke();
  // Body: red checked shirt.
  ctx.fillStyle = '#b03a2e';
  ctx.fillRect(-20, -108, 42, 58);
  ctx.fillStyle = '#d98873';
  ctx.fillRect(-20, -88, 42, 6);
  ctx.fillRect(-20, -70, 42, 6);
  // Overall straps.
  ctx.fillStyle = '#3a5a8a';
  ctx.fillRect(-14, -108, 7, 26);
  ctx.fillRect(8, -108, 7, 26);
  // Arms pumping forward, reaching for the turkey.
  ctx.strokeStyle = '#b03a2e';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(16, -98);
  ctx.lineTo(38 + swing * 0.4, -84);
  ctx.moveTo(16, -92);
  ctx.lineTo(36 - swing * 0.4, -70);
  ctx.stroke();
  // Head.
  ctx.fillStyle = '#f0c297';
  ctx.beginPath();
  ctx.arc(2, -124, 15, 0, Math.PI * 2);
  ctx.fill();
  // Straw hat.
  ctx.fillStyle = '#e8c85a';
  ctx.beginPath();
  ctx.ellipse(2, -134, 26, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-12, -152, 28, 18);
  ctx.fillStyle = '#a4713a';
  ctx.fillRect(-12, -138, 28, 5);
  // Angry eyes and moustache.
  ctx.strokeStyle = '#1d1d1d';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-4, -128);
  ctx.lineTo(4, -126);
  ctx.moveTo(12, -126);
  ctx.lineTo(6, -128);
  ctx.stroke();
  ctx.fillStyle = '#6e4526';
  ctx.fillRect(-4, -116, 18, 4);
  // The net he carries on his back.
  ctx.strokeStyle = '#8a8a8a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(-26, -96, 12, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-26, -84);
  ctx.lineTo(-20, -108);
  ctx.stroke();

  ctx.restore();
}
