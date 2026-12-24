// Wolf form (nature school level 3, see spells/wolfForm.js): a silver wolf, the fastest thing on land.
// The sword button bites. How it moves is in runner.js.
import { WOLF_FORM } from '../config.js';
import { makeRunner, bodyBob, bodyRock, drawLeg, drawScarf } from './runner.js';

const C = { fur: '#929dad', back: '#5f6a7b', far: '#6d7787', pale: '#dfe5ec', dark: '#2b303a', eye: '#7fe0ff' };

export default makeRunner(WOLF_FORM, {
  id: 'wolf',
  attackName: 'Bite',
  attackIcon: '<svg viewBox="0 0 24 24"><path d="M2 4h20v4l-2.5 5L17 8.500l-2.5 3.500L12 8.5 9.5 12 7 8.5 4.5 13 2 8zM2 20h20v-3l-3-3.5-2.5 3L14 14l-2 2.500L10 14l-2.5 2.5-2.5-3L2 17z"/></svg>',
  art(ctx, pose) {
    const { run, air, attack, time } = pose;
    const y = bodyBob(pose), snap = attack >= 0 ? Math.sin(Math.PI * attack) : 0;
    drawLeg(ctx, pose, { x: -13, y: -15 + y, hind: true, ph: 0.6, color: C.far, paw: C.far });
    drawLeg(ctx, pose, { x: 13, y: -14 + y, ph: 0.6, thick: 5, color: C.far, paw: C.far });
    ctx.save();
    ctx.translate(0, y);
    ctx.rotate(bodyRock(pose));

    // A bushy tail, streaming behind as it runs.
    const lift = run || air ? 7 : 0, wag = Math.sin(time * (run ? 12 : 2.5)) * 2;
    ctx.fillStyle = C.back;
    ctx.beginPath(); ctx.moveTo(-16, -24);
    ctx.quadraticCurveTo(-27, -27 + wag, -37, -11 - lift + wag);
    ctx.quadraticCurveTo(-27, -9 - lift + wag, -17, -17); ctx.fill();
    ctx.fillStyle = C.pale;
    ctx.beginPath(); ctx.moveTo(-31.5, -18.5 - lift * 0.6 + wag); ctx.lineTo(-37, -11 - lift + wag); ctx.lineTo(-29, -11.5 - lift + wag); ctx.fill();

    // Deep chest, belly tucked up, dark along the back.
    ctx.fillStyle = C.fur;
    ctx.beginPath(); ctx.moveTo(-19, -20);
    ctx.bezierCurveTo(-18, -28, -4, -26, 6, -27);
    ctx.bezierCurveTo(16, -29, 20, -20, 17, -13);
    ctx.bezierCurveTo(13, -6, 4, -8, -3, -11);
    ctx.bezierCurveTo(-10, -13, -19, -9, -19, -20); ctx.fill();
    ctx.fillStyle = C.back;
    ctx.beginPath(); ctx.moveTo(-19, -20);
    ctx.bezierCurveTo(-18, -28, -4, -26, 6, -28);
    ctx.lineTo(12, -26); ctx.lineTo(8, -21); ctx.lineTo(4, -23); ctx.lineTo(0, -19.5); ctx.lineTo(-5, -22); ctx.lineTo(-10, -19); ctx.lineTo(-14, -21); ctx.closePath(); ctx.fill();
    ctx.fillStyle = C.pale;
    ctx.beginPath(); ctx.ellipse(12, -11, 6, 3.5, -0.4, 0, Math.PI * 2); ctx.fill();

    // Neck with a shaggy ruff.
    ctx.fillStyle = C.fur;
    ctx.beginPath(); ctx.moveTo(3, -27); ctx.lineTo(12, -33); ctx.lineTo(23, -25); ctx.lineTo(20, -18); ctx.lineTo(17.5, -19); ctx.lineTo(16, -13); ctx.lineTo(12, -16); ctx.lineTo(8, -13); ctx.closePath(); ctx.fill();
    drawScarf(ctx, pose, 13, -22);
    drawHead(ctx, snap);
    ctx.restore();
    drawLeg(ctx, pose, { x: -14, y: -17 + y, hind: true, thick: 8, color: C.fur, paw: C.pale });
    drawLeg(ctx, pose, { x: 11, y: -14 + y, color: C.fur, paw: C.pale });
    if (snap > 0) drawBite(ctx, attack);
  },
});

// snap: how far its jaws are open (0 to 1), the head thrust forward with them.
function drawHead(ctx, snap) {
  ctx.save();
  ctx.translate(19 + snap * 5, -27 + snap * 2);
  // Ears: the far one, then the near one.
  ctx.fillStyle = C.back;
  ctx.beginPath(); ctx.moveTo(-1, -4); ctx.lineTo(2.5, -12); ctx.lineTo(5, -3); ctx.fill();
  // Lower jaw, dropping open.
  ctx.save();
  ctx.translate(3, 2); ctx.rotate(snap * 0.55);
  ctx.fillStyle = C.pale;
  ctx.beginPath(); ctx.moveTo(-3, -1); ctx.lineTo(10, 0); ctx.quadraticCurveTo(10, 2.5, 6, 2.8); ctx.lineTo(-3, 3); ctx.fill();
  if (snap > 0.2) { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(6, 0); ctx.lineTo(7.5, -3); ctx.lineTo(9, 0); ctx.fill(); }
  ctx.restore();
  // Skull and a long muzzle, pale underneath.
  ctx.rotate(-snap * 0.2);
  ctx.fillStyle = C.fur;
  ctx.beginPath(); ctx.moveTo(-7, 1);
  ctx.bezierCurveTo(-7, -7, 2, -8, 6, -4);
  ctx.lineTo(14, -1.5); ctx.quadraticCurveTo(16, 0.5, 13.5, 2.5);
  ctx.lineTo(4, 3.5); ctx.quadraticCurveTo(-4, 6, -7, 1); ctx.fill();
  ctx.fillStyle = C.pale;
  ctx.beginPath(); ctx.moveTo(14, 1); ctx.lineTo(13, 2.6); ctx.lineTo(4, 3.6); ctx.quadraticCurveTo(-1, 5, -3, 2); ctx.quadraticCurveTo(4, 2, 14, 1); ctx.fill();
  if (snap > 0.2) { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(10, 2.5); ctx.lineTo(11.5, 6); ctx.lineTo(13, 2.5); ctx.fill(); }
  ctx.fillStyle = C.dark;
  ctx.beginPath(); ctx.arc(14.2, -0.8, 1.7, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = C.fur;
  ctx.beginPath(); ctx.moveTo(-5, -3); ctx.lineTo(-3, -13); ctx.lineTo(2.5, -5); ctx.fill();
  ctx.fillStyle = C.dark;
  ctx.beginPath(); ctx.moveTo(-3.5, -5); ctx.lineTo(-2.7, -10); ctx.lineTo(0.3, -5.5); ctx.fill();
  ctx.beginPath(); ctx.ellipse(5, -1.8, 2.6, 1.7, 0.2, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = C.eye;
  ctx.beginPath(); ctx.arc(5.2, -1.9, 1.2, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

// Two rows of fangs flashing shut in the air in front of it.
function drawBite(ctx, k) {
  const gap = 13 * (1 - k);
  ctx.save();
  ctx.globalAlpha = Math.sin(Math.PI * k) * 0.85;
  ctx.strokeStyle = '#f2f7ff';
  ctx.lineWidth = 2.5;
  for (const s of [-1, 1]) {
    ctx.beginPath(); ctx.moveTo(32, -22 + s * (gap + 5)); ctx.quadraticCurveTo(48, -22 + s * (gap + 7), 53, -22 + s * gap * 0.6); ctx.stroke();
  }
  ctx.restore();
}
