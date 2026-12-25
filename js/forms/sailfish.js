// Sailfish form (water school level 5, see spells/sailfishForm.js): the fastest thing in the sea, with
// big golden eyes that see in the dark of the deep (seesDark, see sight.js). It can't attack and has no
// spells of its own: it gets away from trouble instead. Water only. Its great violet sail stands up when it
// drifts and folds flat along its back at full speed. Its eyes and the line along its side glow in the dark.
import { SAILFISH } from '../config.js';
import { swimFreely, stayUnder } from './common.js';

const C = { back: '#2a3fae', side: '#7cc0ff', belly: '#f4fbff', sail: '#7a5cf0', edge: '#d9ccff', ray: '#3a2a9c', spot: '#e4dcff', eye: '#ffd95a', glow: '140, 225, 255' };

// 0 drifting, 1 at full speed.
const pace = (p) => Math.min(1, Math.hypot(p.vx, p.vy) / SAILFISH.speed);

// Moves the canvas to its middle, turned the way it swims. It's drawn facing right.
function place(ctx, p) {
  ctx.translate(p.x, p.y - p.h / 2);
  ctx.scale(p.facing, 1);
  ctx.rotate(Math.atan2(p.vy, Math.abs(p.vx) + 40));
}

export default {
  id: 'sailfish',
  w: SAILFISH.w, h: SAILFISH.h,
  breathesWater: true,
  seesDark: true,
  hurtKnockY: 0,

  update: (p, dt) => swimFreely(p, dt, SAILFISH),
  afterMove: stayUnder,

  draw(ctx, p, time) {
    const v = pace(p), wag = Math.sin(time * (5 + v * 17)), up = 1 - v * 0.8;
    ctx.save();
    place(ctx, p);
    ctx.lineCap = ctx.lineJoin = 'round';
    if (v > 0.7) { // the water streaming past
      ctx.strokeStyle = `rgba(215, 240, 255, ${(v - 0.7) * 1.4})`;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      for (const [y, x, len] of [[-10, -14, 20], [0, -34, 26], [9, -12, 22]]) {
        const slip = (time * 90 + y * 7) % 14;
        ctx.moveTo(x - slip, y); ctx.lineTo(x - slip - len, y);
      }
      ctx.stroke();
    }
    // Tail: a tall crescent
    ctx.save();
    ctx.translate(-20, 0);
    ctx.scale(1 - 0.25 * Math.abs(wag), 1); // seen from the side, a beat makes it look shorter
    ctx.rotate(wag * 0.16);
    ctx.fillStyle = C.sail;
    ctx.beginPath();
    ctx.moveTo(3, 0);
    ctx.quadraticCurveTo(-4, -4, -11, -14); ctx.quadraticCurveTo(-7, -4, -7, 0);
    ctx.quadraticCurveTo(-7, 4, -11, 14); ctx.quadraticCurveTo(-4, 4, 3, 0);
    ctx.fill();
    ctx.restore();
    // Sail
    const ripple = (i) => Math.sin(time * 4 - i * 0.9) * 1.2 * up;
    const tips = [[7, -8], [3, -19], [-4, -22], [-10, -18], [-14, -9]].map(([x, y], i) => [x - v * 5 + ripple(i), -4 + (y + 4) * up]);
    const roots = [[8, -4], [4, -5], [-2, -5], [-8, -4], [-14, -2]];
    ctx.fillStyle = C.sail;
    ctx.beginPath();
    ctx.moveTo(9, -3);
    tips.forEach(([x, y]) => ctx.lineTo(x, y));
    ctx.lineTo(-15, -1);
    ctx.fill();
    ctx.strokeStyle = C.ray;
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    tips.forEach(([x, y], i) => { ctx.moveTo(...roots[i]); ctx.lineTo(x, y); });
    ctx.stroke();
    ctx.strokeStyle = C.edge; // its rim catches the light
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    tips.forEach(([x, y]) => ctx.lineTo(x, y));
    ctx.stroke();
    if (up > 0.5) {
      ctx.fillStyle = C.spot;
      for (const [x, y] of [[2, -11], [-3, -15], [-7, -11], [-2, -9]]) { ctx.beginPath(); ctx.arc(x - v * 4, y * up, 1, 0, Math.PI * 2); ctx.fill(); }
    }
    // Body, tapering into the long bill
    const g = ctx.createLinearGradient(0, -7, 0, 7);
    g.addColorStop(0, C.back); g.addColorStop(0.45, C.side); g.addColorStop(0.7, C.belly); g.addColorStop(1, '#b9d3ea');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(33, -1);
    ctx.quadraticCurveTo(20, -2, 16, -4);
    ctx.quadraticCurveTo(4, -9, -20, -1.6);
    ctx.lineTo(-20, 1.6);
    ctx.quadraticCurveTo(2, 9, 14, 4);
    ctx.quadraticCurveTo(18, 1.5, 33, -1);
    ctx.fill();
    // Mouth, gill, and the long fin under its chest
    ctx.strokeStyle = C.ray;
    ctx.lineWidth = 0.8;
    ctx.beginPath(); ctx.moveTo(20, 0.6); ctx.lineTo(14, 1.6); ctx.moveTo(8, -3); ctx.quadraticCurveTo(5.5, 0, 8, 3.5); ctx.stroke();
    ctx.fillStyle = C.sail;
    ctx.beginPath(); ctx.moveTo(6, 3); ctx.quadraticCurveTo(0, 6 + 5 * up, -7, 7 + 5 * up); ctx.quadraticCurveTo(-2, 5, 1, 3); ctx.fill();
    eye(ctx);
    ctx.restore();
  },

  drawLights(ctx, p, time) {
    ctx.save();
    place(ctx, p);
    ctx.lineCap = 'round';
    for (const [w, a] of [[3.5, 0.2], [1, 0.75]]) { // the line along its side
      ctx.strokeStyle = `rgba(${C.glow}, ${a * (0.8 + 0.2 * Math.sin(time * 3))})`;
      ctx.lineWidth = w;
      ctx.beginPath(); ctx.moveTo(6, -1); ctx.quadraticCurveTo(-6, -2, -18, 0); ctx.stroke();
    }
    const g = ctx.createRadialGradient(12, -2, 1, 12, -2, 11);
    g.addColorStop(0, 'rgba(255, 220, 110, 0.5)'); g.addColorStop(1, 'rgba(255, 220, 110, 0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(12, -2, 11, 0, Math.PI * 2); ctx.fill();
    eye(ctx);
    ctx.restore();
  },
};

function eye(ctx) {
  ctx.fillStyle = C.eye;
  ctx.beginPath(); ctx.arc(12, -2, 2.8, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#10142c';
  ctx.beginPath(); ctx.arc(12.5, -2, 1.5, 0, Math.PI * 2); ctx.fill();
}
