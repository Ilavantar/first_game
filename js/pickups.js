// Gems placed in the level (on sky platforms, for now). Touch one to collect it.
import { GEM_SPAWNS } from './level.js';
import { boxOf } from './physics.js';
import { burst } from './effects.js';

const R = 9;
export const gems = GEM_SPAWNS.map((g) => ({ ...g, taken: false }));

// Returns true when a gem was picked up this frame.
export function updateGems(p) {
  const b = boxOf(p);
  let got = false;
  for (const g of gems) {
    if (g.taken) continue;
    if (g.x + R > b.x && g.x - R < b.x + b.w && g.y + R > b.y && g.y - R < b.y + b.h) {
      g.taken = true;
      got = true;
      burst(g.x, g.y, '#7ff5d0', 18);
    }
  }
  return got;
}

export function drawGems(ctx, time) {
  for (const g of gems) {
    if (g.taken) continue;
    const y = g.y + Math.sin(time * 3 + g.x) * 3;
    ctx.fillStyle = 'rgba(127, 245, 208, 0.25)';
    ctx.beginPath(); ctx.arc(g.x, y, R + 5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#3fd6a6';
    ctx.beginPath();
    ctx.moveTo(g.x, y - R); ctx.lineTo(g.x + R * 0.75, y); ctx.lineTo(g.x, y + R); ctx.lineTo(g.x - R * 0.75, y);
    ctx.fill();
    ctx.fillStyle = '#c9fff0';
    ctx.beginPath();
    ctx.moveTo(g.x, y - R + 3); ctx.lineTo(g.x + 3, y - 1); ctx.lineTo(g.x, y + 1); ctx.lineTo(g.x - 3, y - 1);
    ctx.fill();
  }
}

// Counter in the top-left corner (a page element, so it respects the phone's notch).
let shown = -1;
export function syncGemCount() {
  const n = gems.filter((g) => g.taken).length;
  if (n === shown) return;
  shown = n;
  document.getElementById('gemCount').textContent = `${n} / ${gems.length}`;
}
