// Bird of paradise form (sky school, see spells/paradiseForm.js): the traveller among the sky
// creatures. It can't attack at all: no sword, no charge, no shots. Instead it's the quickest of the
// small flyers, its wings last longest, and its spells (PARADISE in config.js) get it past danger:
//   Rainbow dash  a long rush where the joystick points (p.dash counts it down)
//   Tailwind      flies much faster for a while, and its wings don't tire (p.tailwind)
//   Sun veil      nothing can hurt it for a few seconds (p.veil, see isImmune in player.js)
// All three end when it changes form (setForm).
import { waterAt } from '../level.js';
import { PARADISE } from '../config.js';
import { makeFlyer } from './bird.js';
import { controlLocked } from './common.js';

const flyer = makeFlyer({
  id: 'paradise',
  flightTime: PARADISE.flightTime,
  pace: (p) => (p.tailwind > 0 ? PARADISE.tailwindPace : PARADISE.pace),
  tireless: (p) => p.tailwind > 0,
});

const RAINBOW = ['255, 90, 110', '255, 170, 70', '255, 235, 110', '110, 230, 140', '100, 180, 255', '190, 130, 255'];
const TRAIL_LIFE = 0.4;
let trail = []; // where it just was while dashing or riding a tailwind: { x, y, age }

export default {
  ...flyer,
  spells: ['rainbowDash', 'tailwind', 'sunVeil'], // its own spell bar (plus turning back)

  update(p, dt) {
    for (const t of trail) t.age += dt;
    trail = trail.filter((t) => t.age < TRAIL_LIFE);
    p.tailwind = Math.max(0, p.tailwind - dt);
    p.veil = Math.max(0, p.veil - dt);
    if (p.dash > 0 || p.tailwind > 0) trail.push({ x: p.x, y: p.y - p.h / 2, age: 0 });

    if (p.dash > 0) {
      p.dash -= dt;
      if (waterAt(p.x, p.y - p.h / 2)) return 'human';
      if (controlLocked(p)) { p.dash = 0; return; } // a hit knocks it out of the dash
      if (p.dash > 0) {
        p.vx = p.dashDx * PARADISE.dashSpeed;
        p.vy = p.dashDy * PARADISE.dashSpeed;
        return;
      }
      p.vx *= 0.35; p.vy *= 0.35; // just ended: ease out of the rush
    }
    return flyer.update(p, dt);
  },

  draw(ctx, p, time) {
    drawTrail(ctx);
    drawBird(ctx, p, time);
    if (p.veil > 0) drawVeil(ctx, p, time);
  },
};

// Bands of colour along the way it came, fading and closing up behind it.
function drawTrail(ctx) {
  if (trail.length < 2) return;
  ctx.lineWidth = 3;
  for (let i = 1; i < trail.length; i++) {
    const a = trail[i - 1], b = trail[i];
    const dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy);
    if (len < 0.5 || len > 120) continue; // hovering, or a leftover from another flight
    const k = 1 - b.age / TRAIL_LIFE;
    const nx = -dy / len, ny = dx / len, s = nx * dx < 0 || (nx === 0 && ny < 0) ? -1 : 1;
    RAINBOW.forEach((c, n) => {
      const o = (n - 2.5) * 2.6 * (0.4 + 0.6 * k) * (dx < 0 ? -1 : 1) * s;
      ctx.strokeStyle = `rgba(${c}, ${0.7 * k})`;
      ctx.beginPath();
      ctx.moveTo(a.x + nx * o, a.y + ny * o); ctx.lineTo(b.x + nx * o, b.y + ny * o);
      ctx.stroke();
    });
  }
}

function drawBird(ctx, p, time) {
  const perched = p.onGround;
  const rushing = p.dash > 0;
  const tired = p.stamina < 1.5 && Math.floor(time * 8) % 2;
  const flap = perched ? 0.15 : rushing ? -0.5 : Math.sin(time * (p.tailwind > 0 ? 26 : p.vy < -20 ? 20 : 11));
  const speed = Math.min(1, Math.abs(p.vx) / 220);
  const tilt = perched ? 0 : rushing ? Math.atan2(p.dashDy, Math.abs(p.dashDx)) * 0.8 : Math.max(-0.4, Math.min(0.4, p.vy / 600));

  ctx.save();
  ctx.translate(p.x, p.y - p.h / 2 - 1);
  ctx.scale(p.facing, 1);
  ctx.rotate(tilt);
  ctx.lineCap = 'round';

  // Two long tail wires, each ending in an emerald curl.
  ctx.strokeStyle = '#3a2430';
  ctx.lineWidth = 1.2;
  for (let i = 0; i < 2; i++) {
    const sway = Math.sin(time * 3 + i * 1.7) * 3;
    const ex = perched ? -35 - i * 7 : -46 - i * 6 - speed * 6;
    const ey = perched ? 1 - i * 8 + sway * 0.3 : 10 - i * 13 + sway - speed * 3;
    ctx.beginPath();
    ctx.moveTo(-9, 1); ctx.quadraticCurveTo(-26, perched ? -16 - i * 6 : ey * 1.6, ex, ey);
    ctx.stroke();
    ctx.fillStyle = '#1fbf86';
    ctx.beginPath(); ctx.arc(ex, ey, 3.2, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#a8ffd8';
    ctx.beginPath(); ctx.arc(ex - 0.6, ey - 0.8, 1.2, 0, Math.PI * 2); ctx.fill();
  }

  drawWing(ctx, -flap * 0.8, '#5a2630', '#7a3640');

  // The great cascade of golden flank plumes: streaming behind in flight, a fountain when perched.
  const gold = ctx.createLinearGradient(-6, 0, -44, 0);
  gold.addColorStop(0, '#ff9a2a');
  gold.addColorStop(0.45, '#ffd34a');
  gold.addColorStop(1, 'rgba(255, 250, 225, 0.75)');
  ctx.strokeStyle = gold;
  for (let i = 0; i < 11; i++) {
    const u = i / 10 - 0.5; // -0.5 top plume ... 0.5 bottom one
    const sway = Math.sin(time * 4 - i * 0.5) * (perched ? 1 : 2.5);
    ctx.lineWidth = 2.8 - Math.abs(u) * 1.6;
    ctx.beginPath();
    ctx.moveTo(-3, 1 + u * 4);
    if (perched) {
      const ex = -40 + Math.abs(u) * 14 + sway;
      ctx.quadraticCurveTo(-20, -13 + u * 26, ex, Math.min(8, 1 + u * 16 + sway));
    } else {
      const spread = 26 - speed * 12; // fans out when hovering, sleek at speed
      ctx.quadraticCurveTo(-20, u * spread * 0.9 - 3, -36 - speed * 8 + Math.abs(u) * 12, u * spread + 3 + sway + (1 - speed) * 5);
    }
    ctx.stroke();
  }

  // Body
  ctx.fillStyle = tired ? '#ffb4a0' : '#8a3b3f';
  ctx.beginPath(); ctx.ellipse(0, 0, 11, 6.5, -0.1, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#5a2630';
  ctx.beginPath(); ctx.ellipse(4, 2.5, 6, 3.6, -0.3, 0, Math.PI * 2); ctx.fill();
  // Yellow head, emerald throat, pale beak
  ctx.fillStyle = '#8fb4c8';
  ctx.beginPath(); ctx.moveTo(12, -7); ctx.quadraticCurveTo(18, -6.5, 21, -3); ctx.lineTo(12, -3); ctx.fill();
  ctx.fillStyle = '#ffd84a';
  ctx.beginPath(); ctx.arc(9, -5, 5.2, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#12a874';
  ctx.beginPath(); ctx.ellipse(10, -1.8, 4.6, 3, 0.25, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#7dffc8';
  ctx.beginPath(); ctx.ellipse(11, -2, 2, 1.1, 0.25, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#20141a';
  ctx.beginPath(); ctx.arc(11, -6, 1.4, 0, Math.PI * 2); ctx.fill();
  // A little crest
  ctx.strokeStyle = '#ffe98a';
  ctx.lineWidth = 1.4;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(7 - i, -9.5); ctx.quadraticCurveTo(5 - i * 2, -14, 1 - i * 3, -14 + i * 2.2 + Math.sin(time * 6 + i) * 0.6);
    ctx.stroke();
  }

  drawWing(ctx, flap, '#a8484a', '#d8784e');

  if (perched) {
    ctx.fillStyle = '#c99a7a';
    ctx.fillRect(-2, 6, 2, 4);
    ctx.fillRect(3, 6, 2, 4);
  }
  ctx.restore();
}

// A wing hinged at the shoulder, with long rounded flight feathers; flap goes from -1 (down) to 1 (up).
function drawWing(ctx, flap, color, tip) {
  ctx.save();
  ctx.translate(1, -2);
  ctx.rotate(-flap * 0.95 + 0.1);
  ctx.fillStyle = tip;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.ellipse(-9 - i * 1.6, -9 + i * 3.2, 9 - i, 2.3, 0.75 - i * 0.25, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(1, 1);
  ctx.quadraticCurveTo(-2, -12, -12, -13);
  ctx.quadraticCurveTo(-11, -4, -7, 2);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

// The Sun veil: a shell of golden light with rays turning round it. It flickers when it's about to end.
function drawVeil(ctx, p, time) {
  if (p.veil < PARADISE.veilWarn && Math.floor(time * 10) % 2) return;
  const cx = p.x, cy = p.y - p.h / 2, r = 27 + Math.sin(time * 5) * 1.2;
  const glow = ctx.createRadialGradient(cx, cy, 6, cx, cy, r + 9);
  glow.addColorStop(0, 'rgba(255, 250, 210, 0.1)');
  glow.addColorStop(0.72, 'rgba(255, 225, 120, 0.4)');
  glow.addColorStop(1, 'rgba(255, 190, 70, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(cx, cy, r + 9, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(255, 246, 200, 0.95)';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = 'rgba(255, 226, 120, 0.9)';
  for (let i = 0; i < 12; i++) {
    const a = time * 0.9 + (i / 12) * Math.PI * 2, len = i % 2 ? 6 : 11;
    const c = Math.cos(a), s = Math.sin(a);
    ctx.beginPath();
    ctx.moveTo(cx + c * (r + 2) - s * 2.6, cy + s * (r + 2) + c * 2.6);
    ctx.lineTo(cx + c * (r + 2 + len), cy + s * (r + 2 + len));
    ctx.lineTo(cx + c * (r + 2) + s * 2.6, cy + s * (r + 2) - c * 2.6);
    ctx.fill();
  }
}
