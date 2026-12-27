// Lanternfish form (water school level 9, see spells/lanternfishForm.js): a small, harmless fish of the deep,
// faster than anything that hunts there, with huge golden eyes that see in the dark (seesDark, see sight.js).
// It can't attack: it gets away from trouble instead, and its own spell, Vanish, makes it invisible. Water only. The row of
// little lights along its belly, and its eyes, glow in the dark.
import { LANTERNFISH } from '../config.js';
import { swimFreely, stayUnder } from './common.js';

const C = { back: '#5a4bc4', side: '#a9b4ff', belly: '#f6f4ff', fin: '#8f7ff0', line: '#3d3294', eye: '#ffd95a', glow: '130, 240, 255' };
const LIGHTS = [[9, 5], [4.5, 6], [0, 5.9], [-4.5, 5], [-8.5, 3.6], [-12, 2.3]];

// 0 drifting, 1 at full speed.
const pace = (p) => Math.min(1, Math.hypot(p.vx, p.vy) / LANTERNFISH.speed);

// Moves the canvas to its middle, turned the way it swims. It's drawn facing right.
function place(ctx, p) {
  ctx.translate(p.x, p.y - p.h / 2);
  ctx.scale(p.facing, 1);
  ctx.rotate(Math.atan2(p.vy, Math.abs(p.vx) + 40));
}

export default {
  id: 'lanternfish',
  w: LANTERNFISH.w, h: LANTERNFISH.h,
  spells: ['vanish'], // its own spell bar (plus turning back)
  breathesWater: true,
  seesDark: true,
  hurtKnockY: 0,

  update: (p, dt) => swimFreely(p, dt, LANTERNFISH),
  afterMove: stayUnder,

  draw(ctx, p, time) {
    const v = pace(p), wag = Math.sin(time * (5 + v * 19)), open = 1 - v * 0.6; // its fins fold back at speed
    ctx.save();
    place(ctx, p);
    ctx.lineCap = ctx.lineJoin = 'round';
    if (v > 0.7) { // the water streaming past
      ctx.strokeStyle = `rgba(215, 240, 255, ${(v - 0.7) * 1.4})`;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      for (const [y, x, len] of [[-9, -12, 20], [0, -30, 26], [9, -11, 22]]) {
        const slip = (time * 90 + y * 7) % 14;
        ctx.moveTo(x - slip, y); ctx.lineTo(x - slip - len, y);
      }
      ctx.stroke();
    }
    ctx.fillStyle = C.fin;
    // Tail: two soft, rounded lobes
    ctx.save();
    ctx.translate(-15, 0);
    ctx.rotate(wag * 0.22);
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(-5, s * 4, 7, 3, s * -0.65, 0, Math.PI * 2); ctx.fill(); }
    ctx.restore();
    // Back fin, round as a shell
    ctx.beginPath();
    ctx.moveTo(5, -6); ctx.quadraticCurveTo(0, -7 - 8 * open, -7, -6 - 5 * open); ctx.quadraticCurveTo(-8, -5, -6, -3);
    ctx.fill();
    // Body: plump at the front, slim at the tail
    const g = ctx.createLinearGradient(0, -8, 0, 8);
    g.addColorStop(0, C.back); g.addColorStop(0.5, C.side); g.addColorStop(1, C.belly);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(17, 0);
    ctx.bezierCurveTo(17, -7, 9, -8.5, 3, -7.5);
    ctx.bezierCurveTo(-5, -6.5, -11, -3, -17, -1.8);
    ctx.lineTo(-17, 1.8);
    ctx.bezierCurveTo(-11, 3.5, -5, 7.5, 3, 7.8);
    ctx.bezierCurveTo(10, 8, 17, 6, 17, 0);
    ctx.fill();
    // Side fin, paddling
    ctx.save();
    ctx.translate(1, 2);
    ctx.rotate(0.35 * open + wag * 0.2);
    ctx.fillStyle = C.fin;
    ctx.beginPath(); ctx.ellipse(-4.5, 0, 5, 2.4, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    // A small smile
    ctx.strokeStyle = C.line;
    ctx.lineWidth = 0.9;
    ctx.beginPath(); ctx.moveTo(16, 2.4); ctx.quadraticCurveTo(14, 4.4, 11.5, 3.6); ctx.stroke();
    lights(ctx, 1, 0.9);
    eye(ctx);
    ctx.restore();
  },

  drawLights(ctx, p, time) {
    ctx.save();
    place(ctx, p);
    const pulse = 0.8 + 0.2 * Math.sin(time * 3);
    lights(ctx, 3, 0.25 * pulse);
    lights(ctx, 1.1, pulse);
    const g = ctx.createRadialGradient(9, -1.5, 2, 9, -1.5, 13);
    g.addColorStop(0, 'rgba(255, 220, 110, 0.4)'); g.addColorStop(1, 'rgba(255, 220, 110, 0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(9, -1.5, 13, 0, Math.PI * 2); ctx.fill();
    eye(ctx);
    ctx.restore();
  },
};

// The little lights along its belly.
function lights(ctx, r, a) {
  ctx.fillStyle = `rgba(${C.glow}, ${a})`;
  for (const [x, y] of LIGHTS) { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); }
}

function eye(ctx) {
  ctx.fillStyle = C.eye;
  ctx.beginPath(); ctx.arc(9, -1.5, 4.3, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#10142c';
  ctx.beginPath(); ctx.arc(9.6, -1.5, 2.7, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.arc(10.5, -2.6, 0.9, 0, Math.PI * 2); ctx.fill();
}
