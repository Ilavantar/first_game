// Magma mole form (nature school level 10, see spells/magmaMoleForm.js): the giant mole's great cousin from the roots of
// the fire mountains, plated in black rock with embers in the cracks. It digs like the giant mole, swims in lava as if it
// were water, rakes with burning claws, and its hide burns whatever touches it.
// How it moves is in digger.js; its numbers are MAGMA_MOLE in config.js.
import { MAGMA_MOLE } from '../config.js';
import { makeDigger, drawHand } from './digger.js';

const C = { hide: '#3a2c30', dark: '#241a1f', plate: '#54424a', plateLight: '#75606a', skin: '#a8492c', claw: '#ffcf70' };
// The cracks between its plates, where the fire shows.
const CRACKS = [[[-25, -20], [-19, -28], [-20, -38]], [[-12, -10], [-9, -24], [-11, -43]], [[2, -10], [4, -24], [2, -43]], [[14, -12], [15, -24], [13, -37]], [[-19, -28], [-9, -24], [4, -24], [15, -24]]];
const cracks = (ctx) => { ctx.beginPath(); for (const l of CRACKS) l.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke(); };
const bobOf = (pose) => (pose.move && !pose.dig ? Math.abs(Math.sin(pose.walk)) * 2 : Math.sin(pose.time * 1.7) * 0.6);

export default makeDigger(MAGMA_MOLE, {
  id: 'magmaMole',
  lavaProof: true,
  canSword: true,
  attackName: 'Burning claws',
  attackIcon: '<svg viewBox="0 0 24 24"><path d="M4 3c1 6 1 11-1 18 4-5 5-11 4-18zm6 0c1 7 1 12-1 18 4-5 5-11 4-18zm6 0c1 6 1 11-1 18 4-5 6-11 5-18z"/></svg>',
  attackPower: MAGMA_MOLE.attackPower,
  poison: MAGMA_MOLE.poison, // burning, rather
  art(ctx, pose) {
    const bob = bobOf(pose);
    drawHand(ctx, pose, { x: 14, y: -14, ph: Math.PI, size: 1.5, limb: C.dark, palm: '#7a3626', claw: '#d08a48' });
    const f = pose.move ? Math.sin(pose.walk) * 5 : 0;
    ctx.fillStyle = C.skin; ctx.beginPath(); ctx.ellipse(-18 + f, -3, 9, 3.6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = C.plate; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-27, -17); ctx.lineTo(-36, -22); ctx.stroke();
    ctx.save(); ctx.translate(0, -bob);
    ctx.fillStyle = C.hide;
    ctx.beginPath(); ctx.moveTo(-31, -16); ctx.bezierCurveTo(-32, -42, -8, -48, 8, -43); ctx.bezierCurveTo(22, -39, 30, -28, 33, -17);
    ctx.bezierCurveTo(24, -6, 10, -3, -8, -3); ctx.bezierCurveTo(-22, -3, -30, -7, -31, -16); ctx.fill();
    // Plates of cooled rock over its back, each with a jagged crest
    for (const [x, y, w, h] of [[-27, -36, 14, 17], [-18, -43, 14, 20], [-8, -46, 14, 23], [4, -44, 13, 21]]) {
      ctx.fillStyle = C.plate;
      ctx.beginPath(); ctx.moveTo(x, y + h); ctx.lineTo(x + 1, y + 5); ctx.lineTo(x + 5, y - 4); ctx.lineTo(x + w - 2, y + 4); ctx.lineTo(x + w - 1, y + h); ctx.fill();
      ctx.fillStyle = C.plateLight; ctx.beginPath(); ctx.moveTo(x + 1, y + 5); ctx.lineTo(x + 5, y - 4); ctx.lineTo(x + 7, y + 3); ctx.fill();
    }
    ctx.strokeStyle = '#ff7a2a'; ctx.lineWidth = 2; cracks(ctx);
    // The snout, tipped with a horn of rock
    ctx.fillStyle = C.skin; ctx.beginPath(); ctx.moveTo(23, -29); ctx.quadraticCurveTo(35, -26, 42, -18); ctx.quadraticCurveTo(36, -10, 24, -11); ctx.fill();
    ctx.fillStyle = C.plateLight; ctx.beginPath(); ctx.moveTo(30, -26); ctx.lineTo(39, -35); ctx.lineTo(38, -22); ctx.fill();
    ctx.fillStyle = C.dark; ctx.beginPath(); ctx.arc(41, -17, 2.6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffd86a'; ctx.beginPath(); ctx.arc(21, -30, 2.4, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    if (pose.attack >= 0) drawSwipe(ctx, pose.attack);
    else drawHand(ctx, pose, { x: 8, y: -13, ph: 0, size: 1.7, limb: C.hide, palm: C.skin, claw: C.claw });
  },
  glow(ctx, pose) {
    const k = 0.7 + 0.3 * Math.sin(pose.time * 3);
    const g = ctx.createRadialGradient(0, -24, 6, 0, -24, 74);
    g.addColorStop(0, `rgba(255, 120, 40, ${0.26 * k})`); g.addColorStop(1, 'rgba(255, 110, 30, 0)');
    ctx.fillStyle = g; ctx.fillRect(-74, -98, 148, 148);
    ctx.save(); ctx.translate(0, -bobOf(pose));
    ctx.strokeStyle = `rgba(255, 170, 70, ${0.85 * k})`; ctx.lineWidth = 1.6; cracks(ctx);
    ctx.fillStyle = '#fff0a0'; ctx.beginPath(); ctx.arc(21, -30, 1.9, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    if (pose.attack >= 0) drawSwipe(ctx, pose.attack);
  },
});

// Four burning streaks, raking down in front of it.
function drawSwipe(ctx, k) {
  ctx.save();
  ctx.globalAlpha *= Math.sin(Math.PI * Math.min(1, k + 0.1));
  for (let i = 0; i < 4; i++) {
    const r = 26 + i * 8, from = -1.25, to = from + 2.3 * Math.min(1, k * 1.5);
    ctx.strokeStyle = i % 2 ? '#ffd070' : '#ff8a30'; ctx.lineWidth = 4 - i * 0.4;
    ctx.beginPath(); ctx.arc(20, -22, r, from, to); ctx.stroke();
  }
  ctx.restore();
}
