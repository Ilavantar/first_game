// Giant clams: they sit on rock ledges out in the sharks' waters, each with a pearl inside. A clam
// opens and shuts slowly, on its own rhythm; while it gapes, swim into it to take the pearl, which
// goes into your bag (see inventory.js). An empty clam keeps opening and shutting, and
// has a new pearl after a while (REGROW.pearl).
//
// Laid out in the level data as `clams`: [column, row of the ledge it sits on]. Timing is in CLAM in
// config.js.
import { TILE } from './level.js';
import { CLAM, REGROW } from './config.js';
import { boxOf } from './physics.js';
import { burst } from './effects.js';
import { takenKey, isTaken, take, regrow } from './progress.js';
import { onScreen } from './view.js';

let clams = [];
const clamsByMap = new Map();
let time = 0;

export function setupClams(mapId, level) {
  if (!clamsByMap.has(mapId)) {
    clamsByMap.set(mapId, (level.clams ?? []).map(([c, r], i) => {
      const key = takenKey(mapId, 'pearl', c, r);
      return { x: c * TILE, y: r * TILE, key, get pearl() { return !isTaken(key); }, phase: i * 2.3 + (i % 3) * 0.7 };
    }));
  }
  clams = clamsByMap.get(mapId);
  for (const cl of clams) regrow(cl.key, REGROW.pearl);
}

// How far open a clam is, 0 (shut) to 1 (wide open): shut, then it eases open, gapes for a while,
// and snaps shut again.
function openness(cl) {
  const { shut, opening, open, closing } = CLAM;
  const t = (time + cl.phase) % (shut + opening + open + closing);
  if (t < shut) return 0;
  if (t < shut + opening) return ease((t - shut) / opening);
  if (t < shut + opening + open) return 1;
  return 1 - (t - shut - opening - open) / closing;
}
const ease = (k) => k * k * (3 - 2 * k);

// Returns how many pearls the player took this frame.
export function updateClams(p, dt) {
  time += dt;
  if (!clams.length) return 0;
  const b = boxOf(p);
  let got = 0;
  for (const cl of clams) {
    if (!cl.pearl && !onScreen(cl.x, cl.y, 60, 80)) regrow(cl.key, REGROW.pearl);
    if (!cl.pearl || openness(cl) < CLAM.takeFrom) continue;
    const px = cl.x, py = cl.y - 12;
    if (px + 10 > b.x && px - 10 < b.x + b.w && py + 10 > b.y && py - 10 < b.y + b.h) {
      take(cl.key);
      got++;
      burst(px, py, '#f4f0ff', 16);
    }
  }
  return got;
}

const SHELL = '#7c6a9a', SHELL_DARK = '#4e4068', SHELL_LIGHT = '#a896c4', INSIDE = '#e8d8ec', FLESH = '#d89aa8';

export function drawClams(ctx, time) {
  for (const cl of clams) {
    if (!onScreen(cl.x, cl.y, 60, 80)) continue;
    const k = openness(cl);
    const { x, y } = cl;
    const W = 26; // half the shell's width
    // Lower shell: a scalloped dish resting on the rock.
    ctx.fillStyle = SHELL_DARK;
    ctx.beginPath(); ctx.ellipse(x, y - 8, W, 9, 0, 0, Math.PI); ctx.fill();
    ctx.fillRect(x - W, y - 9, W * 2, 2);
    // Inside: pale nacre and soft flesh, and the pearl, only seen when it opens.
    if (k > 0.05) {
      ctx.fillStyle = INSIDE;
      ctx.beginPath(); ctx.ellipse(x, y - 9, W - 3, 5, 0, 0, Math.PI); ctx.fill();
      ctx.fillStyle = FLESH;
      ctx.beginPath(); ctx.ellipse(x, y - 8, W - 8, 3, 0, 0, Math.PI); ctx.fill();
      if (cl.pearl) {
        const py = y - 12;
        const g = ctx.createRadialGradient(x - 2, py - 2, 1, x, py, 6);
        g.addColorStop(0, '#ffffff'); g.addColorStop(0.5, '#efe8f6'); g.addColorStop(1, '#b8acd0');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(x, py, 6, 0, Math.PI * 2); ctx.fill();
      }
    }
    // Ridges on the lower shell
    ctx.strokeStyle = SHELL; ctx.lineWidth = 2;
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath(); ctx.moveTo(x + i * 5, y - 8); ctx.lineTo(x + i * 9, y - 1); ctx.stroke();
    }
    // Upper shell: hinged at the back (the left), swinging up as it opens.
    ctx.save();
    ctx.translate(x - W, y - 9);
    ctx.rotate(-k * 0.75);
    ctx.fillStyle = SHELL;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    // scalloped rim along the bottom edge
    for (let i = 0; i <= 6; i++) ctx.quadraticCurveTo(i * (W / 3) - W / 6, 3, i * (W / 3), 0);
    ctx.ellipse(W, 0, W, 13, 0, 0, Math.PI, true);
    ctx.fill();
    ctx.strokeStyle = SHELL_LIGHT; ctx.lineWidth = 2;
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath(); ctx.moveTo(W + i * 4, -10); ctx.lineTo(W + i * 9, -1); ctx.stroke();
    }
    ctx.restore();
  }
}

// The pearls' soft glow, drawn over the water so it shines through the dark of the deep: a closed
// clam with a pearl shows a faint gleam at its lips, an open one a brighter halo.
export function drawClamLights(ctx, time) {
  for (const cl of clams) {
    if (!cl.pearl || !onScreen(cl.x, cl.y, 60, 80)) continue;
    const k = openness(cl);
    const a = (0.12 + 0.4 * k) * (0.85 + 0.15 * Math.sin(time * 3 + cl.phase));
    const py = cl.y - 12, r = 16 + 22 * k;
    const g = ctx.createRadialGradient(cl.x, py, 2, cl.x, py, r);
    g.addColorStop(0, `rgba(245, 240, 255, ${a})`);
    g.addColorStop(1, 'rgba(200, 190, 255, 0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(cl.x, py, r, 0, Math.PI * 2); ctx.fill();
  }
}
