// The temple complex in the soul palace: the temple (the shrine in the code) behind the soul obelisk,
// and the six tower slots, three on each side. What's built comes from `progress` (see buildings.js);
// this file only draws it, bigger than life (SOUL in config.js), and makes new buildings rise out of
// the ground. Slot positions are data in levels/soul.js (`towerSlots`). The temple carries the
// markings of the woken obelisks (drawMarkings).
import { TILE } from './level.js';
import { SOUL } from './config.js';
import { progress } from './progress.js';
import { isSlotOpen, SCHOOLS, SLOT_LAYER, soulLayers } from './buildings.js';
import { burst } from './effects.js';
import { onScreen } from './view.js';

const RISE = 1.4; // seconds a new building (or level) takes to rise
let center = null, slots = [];
let shrine = { level: 0, from: 0, t: RISE };
let towers = [];

// Called whenever a map is loaded (only the soul palace has the complex).
export function setupShrine(level) {
  const ob = level.obelisk;
  center = ob && level.towerSlots ? { x: (ob[0] + 0.5) * TILE, y: ob[1] * TILE } : null;
  slots = center ? level.towerSlots.map((c) => (c + 0.5) * TILE) : [];
  // Whatever was built while away is simply standing there.
  shrine = { level: progress.shrine, from: progress.shrine, t: RISE };
  towers = progress.towers.map((t) => ({ level: t?.level ?? 0, from: t?.level ?? 0, t: RISE }));
}

// Notices new levels and starts them rising (the menu pauses the game, so this runs after it closes).
export function updateShrine(dt) {
  if (!center) return;
  const grow = (s, level, x, color) => {
    if (level !== s.level) {
      Object.assign(s, { from: s.level, level, t: 0 });
      burst(x, center.y - 10, color, 24);
    }
    s.t = Math.min(RISE, s.t + dt);
    if (s.t < RISE && Math.random() < dt * 30) burst(x + (Math.random() - 0.5) * 60, center.y - 2, '#b8a888', 2); // dust
  };
  grow(shrine, progress.shrine, center.x, '#ffe7a0');
  progress.towers.forEach((t, i) => grow(towers[i], t?.level ?? 0, slots[i], t ? `rgb(${SCHOOLS[t.school].color})` : '#fff'));
}

const eased = (s) => 1 - (1 - s.t / RISE) ** 3;

// Draws a building of height `h` (now) / `h0` (before this level) standing at x on the ground,
// `scale` times life size, rising out of the ground. `draw` draws it at life size with its foot at 0, 0.
function rising(ctx, s, x, scale, halfW, h, h0, draw) {
  ctx.save();
  ctx.translate(x, center.y); ctx.scale(scale, scale);
  if (s.t < RISE) {
    ctx.beginPath(); ctx.rect(-halfW - 20, -400, halfW * 2 + 40, 400); ctx.clip(); // nothing shows below ground
    ctx.translate(0, (h - h0) * (1 - eased(s)) + Math.sin(s.t * 60) * 0.8 * (1 - eased(s)));
  }
  draw();
  ctx.restore();
}

export function drawShrine(ctx, cam, viewW, time) {
  if (!center) return;
  if (!onScreen(center.x, center.y, 1000, 800)) return;
  const layers = soulLayers();
  slots.forEach((x, i) => {
    const t = progress.towers[i], s = towers[i];
    if (!onScreen(x, center.y, 80, 400)) return;
    if (!t) {
      // An open slot has a foundation ready to build on; a closed one a sleeping rune plate
      // (dimmer still past the veil of a layer that's not awake yet).
      ctx.save(); ctx.translate(x, center.y); ctx.scale(SOUL.towerScale, SOUL.towerScale);
      drawFoundation(ctx, 0, 0, time, isSlotOpen(i), SLOT_LAYER[i] <= layers);
      ctx.restore();
      return;
    }
    const h = towerHeight(t.level), h0 = s.from ? towerHeight(s.from) : 0;
    rising(ctx, s, x, SOUL.towerScale, 22, h, h0, () => drawTower(ctx, 0, 0, t.school, t.level, time));
  });
  if (shrine.level > 0) {
    const L = look(shrine.level), from = shrine.from && look(shrine.from);
    rising(ctx, shrine, center.x, SOUL.templeScale, shrineHalfW(L), shrineHeight(L), from ? shrineHeight(from) : 0,
      () => drawShrineAt(ctx, 0, 0, L, time, Math.max(0, shrine.level - 10)));
  } else drawSleepingDais(ctx, time);
}

// Before the soul obelisk wakes: only a round dais of soul stone, its runes asleep, where the temple will rise.
function drawSleepingDais(ctx, time) {
  const { x, y } = center, S = SOUL.templeScale;
  ctx.fillStyle = '#3d3170'; ctx.fillRect(x - 60 * S, y - 5, 120 * S, 5);
  ctx.fillStyle = '#4b3d86'; ctx.fillRect(x - 54 * S, y - 9, 108 * S, 4);
  ctx.fillStyle = `rgba(190, 170, 255, ${0.2 + 0.1 * Math.sin(time * 1.5)})`;
  for (let i = -3; i <= 3; i++) ctx.fillRect(x + i * 14 * S - 3, y - 4, 6, 2);
}

// ---- The temple: a sanctum of moonstone and light. Slender crystal pillars hold a floating lintel
// (the markings ride on it), and above it an ogee dome of pale translucent crystal; the bigger looks
// add floating tiers with lit windows, a spire whose crystal hangs free in the air, halo rings
// turning round it, shards of stone orbiting the dome and veils of light hanging between the pillars.
// Nothing quite touches: a thin seam of light runs between the parts. It has 12 levels but 4 looks:
// levels 1-2, 3-5, 6-9, and 10 up (the great temple; levels 11 and 12 each add a halo ring).
const look = (level) => (level >= 10 ? 4 : level >= 6 ? 3 : level >= 3 ? 2 : 1);

const shrineHalfW = (L) => 40 + 20 * (L - 1);
const colHeight = (L) => 54 + 14 * (L - 1);
const domeHeight = (L) => 26 + 8 * L;
const shrineHeight = (L) => 4 * L + colHeight(L) + 15 + domeHeight(L) + (L >= 3 ? 36 : 0) + (L >= 4 ? 40 : 0);

const MOON = '#e4defa', MOON_SHADE = '#b3a8e0', MOON_DEEP = '#7d70bf', SEAM = '200, 235, 255';

// An ogee dome of crystal from (x - half, base) up to its tip, lit from the left.
function dome(ctx, x, base, half, h, alpha = 0.92) {
  const path = () => {
    ctx.beginPath(); ctx.moveTo(x - half, base);
    ctx.bezierCurveTo(x - half, base - h * 0.6, x - half * 0.12, base - h * 0.55, x, base - h);
    ctx.bezierCurveTo(x + half * 0.12, base - h * 0.55, x + half, base - h * 0.6, x + half, base);
    ctx.closePath();
  };
  const g = ctx.createLinearGradient(x - half, 0, x + half, 0);
  g.addColorStop(0, `rgba(245, 240, 255, ${alpha})`); g.addColorStop(0.55, `rgba(184, 170, 240, ${alpha})`); g.addColorStop(1, `rgba(110, 96, 190, ${alpha})`);
  ctx.fillStyle = g; path(); ctx.fill();
  // Ribs of light up the dome
  ctx.strokeStyle = `rgba(${SEAM}, 0.55)`; ctx.lineWidth = 1;
  for (const f of [-0.5, 0, 0.5]) {
    ctx.beginPath(); ctx.moveTo(x + f * half, base);
    ctx.quadraticCurveTo(x + f * half * 0.7, base - h * 0.6, x, base - h); ctx.stroke();
  }
  ctx.fillStyle = `rgba(${SEAM}, 0.8)`; ctx.fillRect(x - half - 2, base - 1.5, half * 2 + 4, 1.5);
}

// A seam of light between two floating parts.
const seam = (ctx, x, y, half, pulse) => {
  ctx.fillStyle = `rgba(${SEAM}, ${0.45 + 0.3 * pulse})`; ctx.fillRect(x - half, y - 1, half * 2, 2);
};

function drawShrineAt(ctx, x, ground, L, time, halos = 0) {
  const hw = shrineHalfW(L), pulse = 0.5 + 0.5 * Math.sin(time * 1.5);
  const bob = (k) => Math.sin(time * 1.2 + k) * 1.2; // the floating parts drift a little
  // A soft aura behind the whole temple
  const auraH = shrineHeight(L);
  const aura = ctx.createRadialGradient(x, ground - auraH * 0.45, 4, x, ground - auraH * 0.45, auraH * 0.75);
  aura.addColorStop(0, `rgba(170, 140, 255, ${0.22 + 0.08 * pulse})`); aura.addColorStop(1, 'rgba(170, 140, 255, 0)');
  ctx.fillStyle = aura; ctx.fillRect(x - auraH, ground - auraH * 1.2, auraH * 2, auraH * 1.2);
  // The dais: rounded moonstone tiers, one per level, each rimmed with light
  for (let i = 0; i < L; i++) {
    const w = hw + 10 - i * 4, y = ground - 4 * (i + 1);
    ctx.fillStyle = i % 2 ? MOON_SHADE : MOON;
    ctx.beginPath(); ctx.ellipse(x, y + 2, w, 3, 0, 0, Math.PI * 2); ctx.fill(); ctx.fillRect(x - w, y + 2, w * 2, 2);
    ctx.fillStyle = `rgba(${SEAM}, 0.6)`; ctx.fillRect(x - w + 3, y + 3.5, w * 2 - 6, 1);
  }
  const floor = ground - 4 * L, ch = colHeight(L), top = floor - ch;
  // The sanctum: a pointed arch of deep violet light, glowing from within (behind the obelisk)
  const aw = hw - 4;
  ctx.beginPath();
  ctx.moveTo(x - aw, floor); ctx.lineTo(x - aw, top + aw * 0.5);
  ctx.quadraticCurveTo(x - aw, top, x, top - 2); ctx.quadraticCurveTo(x + aw, top, x + aw, top + aw * 0.5);
  ctx.lineTo(x + aw, floor); ctx.closePath();
  const hall = ctx.createLinearGradient(0, top, 0, floor);
  hall.addColorStop(0, 'rgba(40, 26, 90, 0.92)'); hall.addColorStop(1, 'rgba(70, 46, 140, 0.85)');
  ctx.fillStyle = hall; ctx.fill();
  const glow = ctx.createRadialGradient(x, floor - ch * 0.45, 2, x, floor - ch * 0.45, ch * 0.7);
  glow.addColorStop(0, `rgba(215, 200, 255, ${0.5 + 0.2 * pulse})`); glow.addColorStop(1, 'rgba(160, 130, 255, 0)');
  ctx.fillStyle = glow; ctx.fill();
  // Rising motes inside
  ctx.fillStyle = 'rgba(235, 230, 255, 0.8)';
  for (let i = 0; i < 4 + L; i++) {
    const t = (time * 0.25 + i * 0.37) % 1;
    ctx.fillRect(x - aw * 0.7 + ((i * 53) % (aw * 1.4)), floor - t * ch * 0.9, 1.5, 1.5);
  }
  // Crystal pillars: tapering moonstone with a glowing core, each crowned by a crystal floating free
  const n = L + 1;
  for (let i = 0; i < n; i++) {
    const cx = x - hw + 6 + (i * (hw * 2 - 12)) / (n - 1);
    ctx.fillStyle = MOON;
    ctx.beginPath(); ctx.moveTo(cx - 4.5, floor); ctx.lineTo(cx - 3, top + 6); ctx.lineTo(cx + 3, top + 6); ctx.lineTo(cx + 4.5, floor); ctx.fill();
    ctx.fillStyle = MOON_SHADE;
    ctx.beginPath(); ctx.moveTo(cx + 1, floor); ctx.lineTo(cx + 0.8, top + 6); ctx.lineTo(cx + 3, top + 6); ctx.lineTo(cx + 4.5, floor); ctx.fill();
    ctx.fillStyle = `rgba(${SEAM}, ${0.5 + 0.3 * Math.sin(time * 2 + i)})`; ctx.fillRect(cx - 0.5, top + 10, 1, ch - 14);
    const cy = top + 2 + bob(i) * 0.6;
    ctx.fillStyle = MOON;
    ctx.beginPath(); ctx.moveTo(cx, cy - 4); ctx.lineTo(cx + 4, cy); ctx.lineTo(cx, cy + 3); ctx.lineTo(cx - 4, cy); ctx.fill();
    ctx.fillStyle = 'rgba(200, 235, 255, 0.35)';
    ctx.beginPath(); ctx.arc(cx, cy, 5, 0, Math.PI * 2); ctx.fill();
  }
  // Veils of light hanging between the outer pillars (the grander looks)
  if (L >= 3) {
    for (const d of [-1, 1]) {
      const vx = x + d * (hw - 6 - (hw * 2 - 12) / (n - 1) / 2);
      const sway = Math.sin(time * 1.4 + d) * 2;
      const vg = ctx.createLinearGradient(0, top + 4, 0, top + ch * 0.7);
      vg.addColorStop(0, 'rgba(220, 210, 255, 0.45)'); vg.addColorStop(1, 'rgba(220, 210, 255, 0)');
      ctx.fillStyle = vg;
      ctx.beginPath(); ctx.moveTo(vx - 7, top + 4); ctx.lineTo(vx + 7, top + 4);
      ctx.quadraticCurveTo(vx + 7 + sway, top + ch * 0.4, vx + 5 + sway, top + ch * 0.7);
      ctx.lineTo(vx - 5 + sway, top + ch * 0.7); ctx.quadraticCurveTo(vx - 7 + sway, top + ch * 0.4, vx - 7, top + 4); ctx.fill();
    }
  }
  // The floating lintel, carrying the markings of the woken obelisks
  const ly = top - 4 + bob(0);
  seam(ctx, x, top - 1, hw - 2, pulse);
  ctx.fillStyle = MOON; ctx.fillRect(x - hw - 4, ly - 12, hw * 2 + 8, 12);
  ctx.fillStyle = MOON_SHADE; ctx.fillRect(x - hw - 4, ly - 3, hw * 2 + 8, 3);
  ctx.fillStyle = `rgba(${SEAM}, 0.7)`; ctx.fillRect(x - hw - 4, ly - 12, hw * 2 + 8, 1);
  ctx.save(); ctx.translate(0, ly - top);
  drawMarkings(ctx, x, hw, top, floor, n, time);
  ctx.restore();
  let base = ly - 12;
  if (L >= 3) {
    // A floating drum with lit lancet windows, then the dome over it
    const uw = hw * 0.62, uh = 30, ub = base - 6 + bob(1);
    seam(ctx, x, base - 3, uw, pulse);
    ctx.fillStyle = MOON; ctx.fillRect(x - uw, ub - uh, uw * 2, uh);
    ctx.fillStyle = MOON_SHADE; ctx.fillRect(x + uw * 0.35, ub - uh, uw * 0.65, uh);
    ctx.fillStyle = `rgba(${SEAM}, 0.7)`; ctx.fillRect(x - uw, ub - uh, uw * 2, 1); ctx.fillRect(x - uw, ub - 1, uw * 2, 1);
    for (let i = -1; i <= 1; i++) {
      const wx = x + i * uw * 0.55;
      ctx.fillStyle = `rgba(215, 200, 255, ${0.6 + 0.3 * pulse})`;
      ctx.beginPath(); ctx.moveTo(wx - 3, ub - 6); ctx.lineTo(wx - 3, ub - 18); ctx.lineTo(wx, ub - 23); ctx.lineTo(wx + 3, ub - 18); ctx.lineTo(wx + 3, ub - 6); ctx.fill();
    }
    base = ub - uh;
  }
  const dh = domeHeight(L), dw = L >= 3 ? hw * 0.62 + 6 : hw * 0.8;
  dome(ctx, x, base, dw, dh);
  let tip = base - dh;
  // Shards of stone orbiting the dome
  for (let i = 0; i < L + 1; i++) {
    const a = time * 0.5 + (i * Math.PI * 2) / (L + 1), r = dw + 10;
    const sx = x + Math.cos(a) * r, sy = base - dh * 0.4 + Math.sin(a) * 7;
    if (Math.sin(a) < 0 && sy < base) ctx.globalAlpha = 0.55; // behind: fainter
    ctx.fillStyle = i % 2 ? MOON : MOON_SHADE;
    ctx.beginPath(); ctx.moveTo(sx, sy - 3.5); ctx.lineTo(sx + 2.5, sy); ctx.lineTo(sx, sy + 3.5); ctx.lineTo(sx - 2.5, sy); ctx.fill();
    ctx.globalAlpha = 1;
  }
  if (L >= 4) {
    // A slender spire, its crystal hanging free above it, with two halo rings turning round it
    ctx.fillStyle = MOON; ctx.beginPath(); ctx.moveTo(x - 3, tip + 4); ctx.lineTo(x, tip - 26); ctx.lineTo(x + 3, tip + 4); ctx.fill();
    tip -= 26;
  }
  const cy = tip - 14 + Math.sin(time * 2) * 2.5;
  const cg = ctx.createRadialGradient(x, cy, 0, x, cy, 16 + 2 * L);
  cg.addColorStop(0, `rgba(230, 220, 255, ${0.55 + 0.2 * pulse})`); cg.addColorStop(1, 'rgba(170, 140, 255, 0)');
  ctx.fillStyle = cg; ctx.fillRect(x - 30, cy - 30, 60, 60);
  ctx.fillStyle = '#f6f2ff';
  ctx.beginPath(); ctx.moveTo(x, cy - 8 - L); ctx.lineTo(x + 4 + L * 0.5, cy); ctx.lineTo(x, cy + 6 + L); ctx.lineTo(x - 4 - L * 0.5, cy); ctx.fill();
  ctx.fillStyle = '#9fe8ff';
  ctx.beginPath(); ctx.moveTo(x, cy - 8 - L); ctx.lineTo(x + 4 + L * 0.5, cy); ctx.lineTo(x, cy + 6 + L); ctx.fill();
  if (L >= 2) {
    ctx.strokeStyle = `rgba(${SEAM}, 0.6)`; ctx.lineWidth = 1;
    for (let k = 0; k < (L >= 4 ? 2 + halos : 1); k++) {
      ctx.beginPath(); ctx.ellipse(x, cy, 14 + k * 7, 4 + k, Math.sin(time * 0.8 + k * 2) * 0.35, 0, Math.PI * 2); ctx.stroke();
    }
  }
}

// ---- Towers: spires of floating crystal blocks, one stacked over another with seams of light
// between them, one block more per level; a lancet door of light at the foot, a rune ring turning
// round the middle, and the school's own crystal, orb or seed of leaves floating over the tip.

const towerBody = (lv) => 70 + 22 * (lv - 1);
export const towerHeight = (lv) => towerBody(lv) + 40; // body + spire and ornament

const LOOK = {
  nature: { stone: '#d6f0dc', shade: '#9cc9a8', deep: '#5e9a72', spire: '#7fe0a0', glow: '170, 255, 170' },
  water: { stone: '#e0f0fb', shade: '#a2c6e0', deep: '#5d8fb8', spire: '#7cc4ff', glow: '130, 215, 255' },
  skies: { stone: '#faf5e4', shade: '#ddd0a6', deep: '#b39a5a', spire: '#ffe08a', glow: '255, 235, 160' },
};

function drawTower(ctx, x, ground, school, lv, time) {
  const c = LOOK[school], body = towerBody(lv), top = ground - 6 - body;
  const pulse = 0.5 + 0.5 * Math.sin(time * 2 + school.length);
  // A glow on the ground, and a round moonstone plinth
  const g = ctx.createRadialGradient(x, ground - 4, 2, x, ground - 4, 30);
  g.addColorStop(0, `rgba(${c.glow}, 0.3)`); g.addColorStop(1, `rgba(${c.glow}, 0)`);
  ctx.fillStyle = g; ctx.fillRect(x - 30, ground - 34, 60, 34);
  ctx.fillStyle = MOON_SHADE; ctx.beginPath(); ctx.ellipse(x, ground - 3, 19, 3.5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = MOON; ctx.fillRect(x - 17, ground - 7, 34, 4);
  // The floating blocks, narrowing upwards
  const n = lv + 1, gap = 3, seg = (body - gap * n) / n;
  for (let i = 0; i < n; i++) {
    const b = ground - 6 - i * (seg + gap) - gap + (i ? Math.sin(time * 1.3 + i * 1.7) * 1 : 0), t = b - seg;
    const wb = 14 - (i / n) * 4, wt = 14 - ((i + 1) / n) * 4;
    ctx.fillStyle = `rgba(${c.glow}, ${0.35 + 0.35 * pulse})`; ctx.fillRect(x - wb + 2, b, (wb - 2) * 2, gap); // the seam under it
    ctx.fillStyle = c.stone;
    ctx.beginPath(); ctx.moveTo(x - wb, b); ctx.lineTo(x - wt, t + 3); ctx.lineTo(x - wt + 3, t); ctx.lineTo(x + wt - 3, t); ctx.lineTo(x + wt, t + 3); ctx.lineTo(x + wb, b); ctx.fill();
    ctx.fillStyle = c.shade;
    ctx.beginPath(); ctx.moveTo(x + 3, b); ctx.lineTo(x + 2, t); ctx.lineTo(x + wt - 3, t); ctx.lineTo(x + wt, t + 3); ctx.lineTo(x + wb, b); ctx.fill();
    // Its glowing rune (the bottom block has the door instead)
    ctx.fillStyle = `rgba(${c.glow}, ${0.55 + 0.4 * pulse})`;
    if (i === 0) {
      ctx.beginPath(); ctx.moveTo(x - 4.5, b); ctx.lineTo(x - 4.5, b - seg * 0.55); ctx.lineTo(x, b - seg * 0.75); ctx.lineTo(x + 4.5, b - seg * 0.55); ctx.lineTo(x + 4.5, b); ctx.fill();
    } else {
      const m = (b + t) / 2;
      ctx.beginPath(); ctx.moveTo(x, m - 5); ctx.lineTo(x + 3, m); ctx.lineTo(x, m + 5); ctx.lineTo(x - 3, m); ctx.fill();
    }
  }
  // A rune ring turning round the middle of the tower
  const ry = ground - 6 - body * 0.55;
  ctx.strokeStyle = `rgba(${c.glow}, 0.5)`; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.ellipse(x, ry, 20, 4, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = `rgba(${c.glow}, 0.9)`;
  for (let k = 0; k < 4; k++) {
    const a = time * 1.1 + (k * Math.PI) / 2;
    ctx.fillRect(x + Math.cos(a) * 20 - 1.5, ry + Math.sin(a) * 4 - 1.5, 3, 3);
  }
  // The spire: a tall crystal floating just over the top block
  const sb = top - 3 + Math.sin(time * 1.6) * 1.2;
  ctx.fillStyle = c.spire;
  ctx.beginPath(); ctx.moveTo(x - 8, sb); ctx.lineTo(x, sb - 30); ctx.lineTo(x + 8, sb); ctx.lineTo(x, sb + 5); ctx.fill();
  ctx.fillStyle = c.deep;
  ctx.beginPath(); ctx.moveTo(x, sb + 5); ctx.lineTo(x, sb - 30); ctx.lineTo(x + 8, sb); ctx.fill();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.6)'; ctx.fillRect(x - 3, sb - 18, 1.5, 14);
  const tip = sb - 30;
  if (school === 'nature') drawNatureCrown(ctx, x, tip, ground, top, lv, time);
  else if (school === 'water') drawWaterOrb(ctx, x, tip, time);
  else drawSkyCrystal(ctx, x, tip, time);
}

// Tendrils of green light winding up the tower, and a glowing seed of leaves floating over the tip.
function drawNatureCrown(ctx, x, tip, ground, top, lv, time) {
  ctx.strokeStyle = 'rgba(150, 255, 160, 0.55)'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(x - 13, ground - 6);
  for (let y = ground - 6; y > top + 6; y -= 6) ctx.lineTo(x + Math.sin(y * 0.12 + time) * 12, y);
  ctx.stroke();
  const y = tip - 12 + Math.sin(time * 1.8) * 2;
  const g = ctx.createRadialGradient(x, y, 0, x, y, 12 + lv);
  g.addColorStop(0, 'rgba(180, 255, 170, 0.5)'); g.addColorStop(1, 'rgba(120, 230, 130, 0)');
  ctx.fillStyle = g; ctx.fillRect(x - 20, y - 20, 40, 40);
  for (let k = 0; k < 5; k++) {
    const a = time * 0.6 + (k * Math.PI * 2) / 5;
    ctx.fillStyle = k % 2 ? '#7fe08a' : '#b6f5a0';
    ctx.beginPath(); ctx.ellipse(x + Math.cos(a) * 5, y + Math.sin(a) * 4, 4 + lv * 0.3, 2, a, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = '#efffe0'; ctx.beginPath(); ctx.arc(x, y, 2.5, 0, Math.PI * 2); ctx.fill();
}

// A floating ball of water circled by a ring.
function drawWaterOrb(ctx, x, tip, time) {
  const y = tip - 12 + Math.sin(time * 2 + x) * 2;
  ctx.fillStyle = 'rgba(120, 210, 255, 0.25)';
  ctx.beginPath(); ctx.arc(x, y, 12, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#4aa8ff';
  ctx.beginPath(); ctx.arc(x, y, 6, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#d6f0ff';
  ctx.beginPath(); ctx.arc(x - 2, y - 2, 2, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(200, 240, 255, 0.7)'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.ellipse(x, y, 11, 3, Math.sin(time) * 0.3, 0, Math.PI * 2); ctx.stroke();
}

// A golden crystal floating over the roof, with little clouds drifting by.
function drawSkyCrystal(ctx, x, tip, time) {
  const y = tip - 14 + Math.sin(time * 2.4 + x) * 3;
  ctx.fillStyle = 'rgba(255, 235, 150, 0.3)';
  ctx.beginPath(); ctx.arc(x, y, 11, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffe9a0';
  ctx.beginPath(); ctx.moveTo(x, y - 9); ctx.lineTo(x + 5, y); ctx.lineTo(x, y + 9); ctx.lineTo(x - 5, y); ctx.fill();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
  for (let i = 0; i < 2; i++) {
    const cx = x - 16 + ((time * 8 + i * 20) % 32);
    ctx.beginPath(); ctx.arc(cx, y + 6 + i * 6, 3, 0, Math.PI * 2); ctx.arc(cx + 4, y + 5 + i * 6, 4, 0, Math.PI * 2); ctx.fill();
  }
}

// A building slot: a flat stone foundation with a rune, glowing gold while it's open to build on,
// a dim violet while it waits for the temple to grow (and dimmer still in a layer still asleep).
function drawFoundation(ctx, x, ground, time, open, awake) {
  ctx.fillStyle = open ? '#b3a8e0' : '#3f3670'; ctx.beginPath(); ctx.ellipse(x, ground - 3, 20, 3.5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = open ? '#e4defa' : '#4d4384'; ctx.fillRect(x - 17, ground - 7, 34, 3);
  const a = (open ? 0.3 : awake ? 0.14 : 0.07) + (open ? 0.2 : 0.06) * Math.sin(time * 2 + x);
  ctx.fillStyle = open ? `rgba(255, 225, 150, ${a})` : `rgba(190, 170, 255, ${a})`;
  ctx.fillRect(x - 6, ground - 4, 12, 2); ctx.fillRect(x - 1, ground - 6, 2, 5);
}

// ---- The markings of the woken obelisks, on the temple's beam: one sigil for each of the four
// obelisks, in its colour, glowing once it's woken and only faintly carved while it sleeps. From each
// lit sigil an energy line runs down the column below it to the floor, and lit sigils are joined
// along the beam by a flowing thread of light. The town obelisk's own (gold) is next to the middle.
const MARKS = [
  { id: 'nature', at: -0.62, rgb: '150, 255, 120', glyph: 'leaf' },
  { id: 'town', at: -0.2, rgb: '255, 225, 140', glyph: 'eye' },
  { id: 'water', at: 0.2, rgb: '110, 210, 255', glyph: 'drop' },
  { id: 'skies', at: 0.62, rgb: '255, 240, 190', glyph: 'wind' },
];
function drawMarkings(ctx, x, hw, top, floor, cols, time) {
  const y = top - 6, lit = MARKS.filter((m) => progress.obelisks[m.id]);
  const pulse = (i) => 0.65 + 0.35 * Math.sin(time * 2.4 + i * 1.3);
  // The thread joining the lit sigils, with sparks running along it
  if (lit.length > 1) {
    const a = x + lit[0].at * hw, b = x + lit[lit.length - 1].at * hw;
    ctx.fillStyle = 'rgba(230, 220, 255, 0.55)'; ctx.fillRect(a, y - 0.5, b - a, 1);
    for (let i = 0; i < 3; i++) {
      const t = (time * 0.35 + i / 3) % 1;
      ctx.fillStyle = 'rgba(255, 255, 255, 0.9)'; ctx.fillRect(a + (b - a) * t - 1, y - 1, 2, 2);
    }
  }
  MARKS.forEach((m, i) => {
    const mx = x + m.at * hw, on = !!progress.obelisks[m.id];
    if (on) {
      // The energy line down to the floor (the nearest column), flowing downwards
      const col = Math.round(((mx - (x - hw + 6)) / (hw * 2 - 12)) * (cols - 1));
      const cx = x - hw + 6 + (col * (hw * 2 - 12)) / (cols - 1);
      ctx.fillStyle = `rgba(${m.rgb}, 0.5)`;
      ctx.fillRect(mx - 0.5, y + 4, 1, 4); ctx.fillRect(Math.min(mx, cx), y + 7, Math.abs(cx - mx) + 1, 1);
      ctx.fillRect(cx - 0.5, y + 7, 1, floor - y - 7);
      for (let k = 0; k < 2; k++) {
        const t = (time * 0.5 + k / 2 + i * 0.17) % 1;
        ctx.fillStyle = `rgba(${m.rgb}, ${0.9 * (1 - t)})`; ctx.fillRect(cx - 1, y + 7 + (floor - y - 7) * t, 2, 3);
      }
      ctx.fillStyle = `rgba(${m.rgb}, ${0.22 * pulse(i)})`;
      ctx.beginPath(); ctx.arc(mx, y, 8, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = on ? '#2a2246' : 'rgba(0, 0, 0, 0.18)';
    ctx.beginPath(); ctx.arc(mx, y, 4.6, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = on ? `rgba(${m.rgb}, ${pulse(i)})` : 'rgba(80, 74, 66, 0.45)';
    ctx.fillStyle = ctx.strokeStyle;
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.arc(mx, y, 4.6, 0, Math.PI * 2); ctx.stroke();
    drawGlyph(ctx, m.glyph, mx, y);
  });
}

function drawGlyph(ctx, glyph, x, y) {
  ctx.beginPath();
  if (glyph === 'leaf') { ctx.moveTo(x, y - 3); ctx.quadraticCurveTo(x + 3, y, x, y + 3); ctx.quadraticCurveTo(x - 3, y, x, y - 3); ctx.fill(); }
  else if (glyph === 'drop') { ctx.moveTo(x, y - 3); ctx.lineTo(x + 2, y + 0.5); ctx.arc(x, y + 1, 2, 0, Math.PI); ctx.lineTo(x, y - 3); ctx.fill(); }
  else if (glyph === 'eye') { ctx.ellipse(x, y, 3, 1.6, 0, 0, Math.PI * 2); ctx.stroke(); ctx.beginPath(); ctx.arc(x, y, 0.9, 0, Math.PI * 2); ctx.fill(); }
  else { ctx.moveTo(x - 3, y - 1); ctx.quadraticCurveTo(x, y - 3, x + 3, y - 1); ctx.moveTo(x - 3, y + 1.5); ctx.quadraticCurveTo(x, y - 0.5, x + 3, y + 1.5); ctx.stroke(); }
}

// A beam of light over a woken obelisk (the forest and sunken ones, and the town one).
// `len` is how far up from topY it reaches; start it inside the obelisk (drawn over it) to hide its foot.
export function drawWokenBeam(ctx, x, topY, rgb, time, len = 220) {
  const pulse = 0.5 + 0.5 * Math.sin(time * 2);
  const g = ctx.createLinearGradient(0, topY, 0, topY - len);
  g.addColorStop(0, `rgba(${rgb}, ${0.35 + 0.15 * pulse})`);
  g.addColorStop(1, `rgba(${rgb}, 0)`);
  ctx.fillStyle = g;
  ctx.fillRect(x - 5, topY - len, 10, len);
  ctx.fillStyle = `rgba(${rgb}, 0.8)`;
  for (let i = 0; i < 4; i++) {
    const t = (time * 0.4 + i * 0.25) % 1;
    ctx.fillRect(x - 1 + Math.sin(time * 3 + i * 2) * 4, topY - t * 200, 2, 2);
  }
}
