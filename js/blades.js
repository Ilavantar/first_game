// The sky school's magic swords (Sky blade and Storm blade, see spells/): one cast is one broad swing of
// a blade of light, from behind your head down to the ground in front of you, much longer than your own
// sword's. Both work the same; their numbers are in BLADES in config.js. While one swings, p.blade says
// which, and p.swordT counts it down, just like the sword, so it hits (and cuts shots) the same way.
import { BLADES } from './config.js';
import { breakCover } from './forms/common.js';

export const swingingBlade = (p) => (p.form === 'human' && p.swordT > 0 && p.blade ? BLADES[p.blade] : null);

export function swingBlade(p, id) {
  p.blade = id;
  breakCover(p);
  p.swordT = BLADES[id].time;
  p.swordCd = BLADES[id].time; // your own sword waits until it's done
}

// The hand it turns round, and the angle it's at now (0 straight ahead, -PI/2 straight up).
const hand = (p) => ({ x: p.x + p.facing * 6, y: p.y - p.h + 18 });
const angle = (p, B) => B.from + (B.to - B.from) * (1 - p.swordT / B.time);

// What it strikes right now: a box round the slice it has just swept through. Over the whole swing these
// boxes follow the blade round, so little more than what it passes is hit.
export function bladeBox(p) {
  const B = swingingBlade(p), h = hand(p), a = angle(p, B);
  const xs = [h.x], ys = [h.y];
  for (const b of [a, a - B.trail / 2, a - B.trail]) {
    const c = Math.max(B.from, b);
    xs.push(h.x + p.facing * Math.cos(c) * B.reach);
    ys.push(h.y + Math.sin(c) * B.reach);
  }
  const x = Math.min(...xs) - 4, y = Math.min(...ys) - 4;
  return { x, y, w: Math.max(...xs) + 4 - x, h: Math.max(...ys) + 4 - y };
}

// Drawn over the water and the dark: it's made of light.
export function drawBlade(ctx, p) {
  const B = swingingBlade(p);
  if (!B) return;
  const h = hand(p), a = angle(p, B), R = B.reach, storm = p.blade === 'storm';
  ctx.save();
  ctx.translate(h.x, h.y);
  ctx.scale(p.facing, 1);
  // The light it leaves behind it, brightest right behind the blade
  const slices = 10, sweep = Math.min(1.7, a - B.from);
  for (let i = 0; i < slices; i++) {
    const a1 = a - (sweep * i) / slices, a0 = a - (sweep * (i + 1)) / slices, k = 1 - i / slices;
    ctx.fillStyle = `rgba(${B.glow}, ${0.42 * k * k})`;
    ctx.beginPath(); ctx.arc(0, 0, R, a0, a1 + 0.01); ctx.arc(0, 0, R * (0.75 - 0.4 * k), a1 + 0.01, a0, true); ctx.fill();
    ctx.strokeStyle = `rgba(${B.edge}, ${0.9 * k})`;
    ctx.lineWidth = 1 + 3 * k;
    ctx.beginPath(); ctx.arc(0, 0, R - 1, a0, a1 + 0.01); ctx.stroke();
  }
  // The blade
  ctx.rotate(a);
  const w = storm ? 8 : 5.5;
  const shape = (s) => {
    ctx.beginPath(); ctx.moveTo(6, -w * s); ctx.lineTo(R * 0.86, -w * 0.75 * s); ctx.lineTo(R, 0);
    ctx.lineTo(R * 0.86, w * 0.75 * s); ctx.lineTo(6, w * s); ctx.closePath();
  };
  ctx.fillStyle = `rgba(${B.glow}, 0.45)`; shape(1.9); ctx.fill();
  ctx.fillStyle = `rgb(${B.glow})`; shape(1); ctx.fill();
  ctx.fillStyle = `rgb(${B.edge})`; shape(0.45); ctx.fill();
  if (storm) { // lightning crawling along it, forked anew every frame
    ctx.lineJoin = 'round';
    for (const [lw, color] of [[4, 'rgba(150, 130, 255, 0.6)'], [1.6, '#fffbe0']]) {
      ctx.strokeStyle = color; ctx.lineWidth = lw;
      ctx.beginPath(); ctx.moveTo(8, 0);
      for (let x = 22; x < R; x += 14) ctx.lineTo(x, (Math.random() - 0.5) * 30);
      ctx.lineTo(R + 6, 0); ctx.stroke();
    }
  }
  // The golden hilt
  ctx.fillStyle = '#ffe08a'; ctx.fillRect(3, -w - 4, 4, w * 2 + 8);
  ctx.fillStyle = '#b3873a'; ctx.fillRect(-5, -2.5, 8, 5);
  ctx.restore();
}
