// Mountain lion form (nature school level 6, see spells/lionForm.js): a tawny cougar. A little slower
// than the wolf, but it leaps far higher and its claws hit harder. How it moves is in runner.js.
import { LION } from '../config.js';
import { makeRunner, bodyBob, bodyRock, drawLeg, drawScarf } from './runner.js';

const C = { fur: '#cf9f60', back: '#ad7c42', far: '#a67a45', pale: '#f3e3c4', dark: '#4a3322', eye: '#b8e04a', nose: '#c9737a' };

export default makeRunner(LION, {
  id: 'lion',
  attackName: 'Claws',
  attackIcon: '<svg viewBox="0 0 24 24"><path d="M4 3c5 3 8 8 8 15l-2 2C10 13 8 8 4 3zM10 2c5 3 8 8 8 15l-2 2c0-7-2-12-6-17zM16 3c4 3 6 7 6 12l-2 2c0-5-1-10-4-14z"/></svg>',
  art(ctx, pose) {
    const { run, air, attack, time } = pose;
    const y = bodyBob(pose), swipe = attack >= 0 ? Math.sin(Math.PI * attack) : 0;
    drawLeg(ctx, pose, { x: -13, y: -14 + y, hind: true, ph: 0.6, thick: 7, color: C.far, paw: C.far });
    drawLeg(ctx, pose, { x: 13, y: -13 + y, ph: 0.6, thick: 6, color: C.far, paw: C.far });
    ctx.save();
    ctx.translate(0, y);
    ctx.rotate(bodyRock(pose));

    // A long, thick tail curling up to a dark tip.
    const sway = Math.sin(time * (run ? 9 : 1.8)) * 3, up = run || air ? 8 : 0;
    const tail = (from) => {
      ctx.beginPath();
      for (let i = from; i <= 12; i++) { // a cubic curve, drawn from part of the way along for the tip
        const t = i / 12, u = 1 - t;
        const tx = u * u * u * -17 + 3 * u * u * t * -28 + 3 * u * t * t * -31 + t * t * t * -43;
        const ty = u * u * u * -20 + 3 * u * u * t * (-18 - up) + 3 * u * t * t * (-2 - up + sway) + t * t * t * (-13 - up + sway);
        if (i === from) ctx.moveTo(tx, ty); else ctx.lineTo(tx, ty);
      }
      ctx.stroke();
    };
    ctx.strokeStyle = C.back; ctx.lineWidth = 4.5; tail(0);
    ctx.strokeStyle = C.dark; ctx.lineWidth = 5; tail(10);

    // Long, low, powerful body: high haunches, heavy shoulders.
    ctx.fillStyle = C.fur;
    ctx.beginPath(); ctx.moveTo(-20, -18);
    ctx.bezierCurveTo(-20, -28, -9, -26, -2, -23.5);
    ctx.bezierCurveTo(4, -23, 9, -28, 15, -25);
    ctx.bezierCurveTo(21, -21, 19, -12, 15, -10);
    ctx.bezierCurveTo(8, -6, 0, -9, -6, -9.5);
    ctx.bezierCurveTo(-13, -8, -20, -9, -20, -18); ctx.fill();
    ctx.strokeStyle = C.back; ctx.lineWidth = 2.5; // darker along the spine
    ctx.beginPath(); ctx.moveTo(-18.5, -22); ctx.bezierCurveTo(-16, -26.5, -8, -25, -2, -22.5); ctx.bezierCurveTo(4, -22, 8, -26, 13, -25); ctx.stroke();
    ctx.fillStyle = C.pale;
    ctx.beginPath(); ctx.ellipse(3, -9.3, 12, 2.2, -0.05, 0, Math.PI * 2); ctx.fill();

    // A strong neck.
    ctx.fillStyle = C.fur;
    ctx.beginPath(); ctx.moveTo(6, -25); ctx.quadraticCurveTo(12, -33, 21, -30); ctx.lineTo(23, -20); ctx.quadraticCurveTo(19, -13, 14, -13); ctx.closePath(); ctx.fill();
    drawScarf(ctx, pose, 14, -21);
    drawHead(ctx, swipe);
    ctx.restore();
    drawLeg(ctx, pose, { x: -13, y: -16 + y, hind: true, thick: 10, color: C.fur, paw: C.pale });
    // The near front paw does the clawing: up and out in front.
    drawLeg(ctx, pose, { x: 11, y: -14 + y, thick: 7, color: C.fur, paw: C.pale, reach: swipe * 19, raise: swipe * 15 });
    if (swipe > 0) drawClaws(ctx, attack);
  },
});

// A round cat's head with a short pale muzzle. open: its jaws, snarling as it strikes (0 to 1).
function drawHead(ctx, open) {
  ctx.save();
  ctx.translate(21 + open * 2, -26);
  ctx.fillStyle = C.back; // the far ear
  ctx.beginPath(); ctx.arc(3, -6.5, 3, 0, Math.PI * 2); ctx.fill();
  if (open > 0.1) { // the open mouth and lower jaw
    ctx.fillStyle = '#7a2a2e';
    ctx.beginPath(); ctx.ellipse(6, 3.5 + open * 1.5, 4, 1 + open * 2.5, 0.15, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = C.pale;
    ctx.beginPath(); ctx.ellipse(5, 4.5 + open * 3, 4, 1.6, 0.15, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = C.fur;
  ctx.beginPath(); ctx.ellipse(0, -1, 8, 7, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.moveTo(3, -6.5); ctx.quadraticCurveTo(9, -4, 11, -0.5); ctx.lineTo(8, 4); ctx.lineTo(0, 4); ctx.fill();
  ctx.fillStyle = C.pale;
  ctx.beginPath(); ctx.ellipse(7, 2, 4.3, 2.8, 0.1, 0, Math.PI * 2); ctx.fill();
  if (open > 0.2) {
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.moveTo(7, 4); ctx.lineTo(8, 7.5); ctx.lineTo(9.2, 4); ctx.fill();
  }
  ctx.strokeStyle = C.dark; ctx.lineWidth = 1.2; // the dark mark beside its muzzle, and whiskers
  ctx.beginPath(); ctx.moveTo(4.2, -0.5); ctx.quadraticCurveTo(2.8, 2, 4, 4); ctx.stroke();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.8)'; ctx.lineWidth = 0.6;
  for (const s of [0, 1.8]) { ctx.beginPath(); ctx.moveTo(6, 2 + s * 0.5); ctx.lineTo(-1, 2.5 + s); ctx.stroke(); }
  ctx.fillStyle = C.nose;
  ctx.beginPath(); ctx.ellipse(10.6, -0.3, 1.7, 1.3, 0.3, 0, Math.PI * 2); ctx.fill();
  // The near ear, round with a dark back.
  ctx.fillStyle = C.dark;
  ctx.beginPath(); ctx.arc(-4, -7, 3.6, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = C.pale;
  ctx.beginPath(); ctx.arc(-3.4, -6.4, 2.2, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = C.dark;
  ctx.beginPath(); ctx.ellipse(4, -3, 2.5, 1.7, 0.15, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = C.eye;
  ctx.beginPath(); ctx.arc(4.3, -3, 1.2, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

// Three claw marks raking down through the air.
function drawClaws(ctx, k) {
  ctx.save();
  ctx.globalAlpha = Math.sin(Math.PI * k);
  ctx.strokeStyle = '#fff6e0';
  ctx.lineWidth = 2.8;
  for (let i = 0; i < 3; i++) {
    const a0 = -1.25, a1 = a0 + 2.1 * Math.min(1, k * 1.5);
    ctx.beginPath(); ctx.arc(24, -17, 20 + i * 7, a0 + i * 0.08, a1 - i * 0.08); ctx.stroke();
  }
  ctx.restore();
}
