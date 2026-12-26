// The high hunting grounds' far sky, and its name when you first fly in (`heights` in the level data:
// { area: [first column, width, top row, bottom row] }). The islands themselves are `H` tiles in the map.
import { TILE, setHighBackdrop } from './level.js';

const TAU = Math.PI * 2;
let area = null, inside = false;

export function setupHeights(level) {
  const a = level.heights?.area;
  area = a ? { x: a[0] * TILE, w: a[1] * TILE, y: a[2] * TILE, h: (a[3] - a[2] + 1) * TILE } : null;
  inside = false;
  if (area) setHighBackdrop(drawSky);
}

// A message when you fly in, otherwise null. Dropping a little way out and back in doesn't repeat it.
export function heightsNote(p) {
  if (!area) return null;
  const bottom = area.y + area.h;
  if (p.y > bottom + 6 * TILE) inside = false;
  if (inside || p.y > bottom - 3 * TILE) return null;
  inside = true;
  return 'The high hunting grounds. The further east you fly, the harder it gets';
}

const mod = (a, n) => ((a % n) + n) % n;
const clamp = (k) => Math.max(0, Math.min(1, k));

// Screen coordinates: the last of the sunset under a huge moon, over banks of cloud. The further east, the darker and redder.
function drawSky(ctx, cam, viewW, viewH) {
  const mid = cam.y + viewH / 2, up = clamp((area.y + area.h + 2 * TILE - mid) / (9 * TILE));
  if (up <= 0) return;
  const east = clamp((cam.x + viewW / 2 - area.x) / area.w), time = performance.now() / 1000;
  const mix = (a, b) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * east)).join(', ')})`;
  ctx.save();
  ctx.globalAlpha = up;
  const g = ctx.createLinearGradient(0, 0, 0, viewH);
  g.addColorStop(0, mix([38, 28, 74], [18, 10, 28])); g.addColorStop(0.55, mix([122, 66, 104], [84, 22, 44])); g.addColorStop(1, mix([232, 142, 92], [176, 54, 44]));
  ctx.fillStyle = g; ctx.fillRect(0, 0, viewW, viewH);
  ctx.fillStyle = 'rgba(255, 244, 226, 0.6)';
  for (let i = 0; i < 34; i++) ctx.fillRect(mod(i * 97.3 - cam.x * 0.03, viewW), mod(i * 53.7, viewH * 0.5), 1.6, 1.6);
  const mx = viewW * (0.74 - east * 0.44), my = viewH * 0.3 - (mid - area.y - area.h / 2) * 0.06, r = 46; // the moon
  const halo = ctx.createRadialGradient(mx, my, r * 0.8, mx, my, r * 2.6);
  halo.addColorStop(0, 'rgba(255, 226, 190, 0.3)'); halo.addColorStop(1, 'rgba(255, 210, 170, 0)');
  ctx.fillStyle = halo; ctx.fillRect(mx - r * 3, my - r * 3, r * 6, r * 6);
  ctx.fillStyle = mix([250, 230, 200], [240, 132, 104]); ctx.beginPath(); ctx.arc(mx, my, r, 0, TAU); ctx.fill();
  ctx.fillStyle = mix([230, 204, 176], [206, 98, 82]);
  for (const [dx, dy, s] of [[-16, -12, 9], [12, 6, 12], [-8, 20, 6], [20, -20, 5]]) { ctx.beginPath(); ctx.arc(mx + dx, my + dy, s, 0, TAU); ctx.fill(); }
  // Banks of cloud, the nearer ones lower and faster.
  for (const [slip, base, size, a, b] of [[0.08, 0.66, 44, [150, 84, 116], [92, 30, 52]], [0.16, 0.8, 58, [190, 108, 112], [116, 36, 48]], [0.28, 0.96, 76, [224, 146, 118], [70, 20, 36]]]) {
    ctx.fillStyle = mix(a, b);
    const y = viewH * base - (mid - area.y - area.h / 2) * slip * 0.5, step = size * 1.1, shift = cam.x * slip + time * slip * 14;
    ctx.beginPath();
    for (let i = Math.floor(shift / step) - 1; i * step - shift < viewW + size; i++) {
      const x = i * step - shift, s = size * (0.72 + 0.3 * Math.sin(i * 2.7) * Math.cos(i * 1.3));
      ctx.moveTo(x + s, y); ctx.ellipse(x, y, s, s * 0.52, 0, 0, TAU);
    }
    ctx.fill();
    ctx.fillRect(0, y, viewW, Math.max(0, viewH - y));
  }
  ctx.restore();
}
