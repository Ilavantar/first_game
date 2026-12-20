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
      () => drawShrineAt(ctx, 0, 0, L, time));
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

// ---- The shrine: a small columned shrine, growing to a great tiered temple. It has 10 levels
// but 4 looks: levels 1-2, 3-5, 6-9, and 10 (the great shrine).
const look = (level) => (level >= 10 ? 4 : level >= 6 ? 3 : level >= 3 ? 2 : 1);

const shrineHalfW = (L) => 40 + 20 * (L - 1);
const colHeight = (L) => 54 + 14 * (L - 1);
const shrineHeight = (L) => 4 * L + colHeight(L) + 12 + 16 + 6 * L + (L >= 3 ? 40 : 0) + (L >= 4 ? 30 : 0);

function drawShrineAt(ctx, x, ground, L, time) {
  const hw = shrineHalfW(L), pulse = 0.5 + 0.5 * Math.sin(time * 1.5);
  const STONE = '#cfc8b6', SHADE = '#a39c8a', DARK = '#3a3550', ROOF = '#5b6480', ROOF_SHADE = '#47506c';
  const trim = L >= 4 ? '#e8c25a' : '#b7b0a0';
  // Steps: one per level
  for (let i = 0; i < L; i++) {
    const w = hw + 8 - i * 4;
    ctx.fillStyle = i % 2 ? SHADE : STONE;
    ctx.fillRect(x - w, ground - 4 * (i + 1), w * 2, 4);
  }
  const floor = ground - 4 * L, ch = colHeight(L), top = floor - ch;
  // Dark hall inside, with a warm light at the back (behind the obelisk)
  ctx.fillStyle = DARK;
  ctx.fillRect(x - hw + 4, top, hw * 2 - 8, ch);
  const glow = ctx.createRadialGradient(x, floor - ch * 0.45, 2, x, floor - ch * 0.45, ch * 0.7);
  glow.addColorStop(0, `rgba(255, 225, 150, ${0.45 + 0.2 * pulse})`);
  glow.addColorStop(1, 'rgba(255, 225, 150, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(x - hw + 4, top, hw * 2 - 8, ch);
  // Columns
  const n = L + 1;
  for (let i = 0; i < n; i++) {
    const cx = x - hw + 6 + (i * (hw * 2 - 12)) / (n - 1);
    ctx.fillStyle = STONE; ctx.fillRect(cx - 4, top, 8, ch);
    ctx.fillStyle = SHADE; ctx.fillRect(cx + 1, top, 3, ch);
    ctx.fillStyle = trim; ctx.fillRect(cx - 5, top, 10, 3); ctx.fillRect(cx - 5, floor - 3, 10, 3);
  }
  // Beam across the columns, carrying the markings of the woken obelisks, then the roof
  ctx.fillStyle = STONE; ctx.fillRect(x - hw - 3, top - 12, hw * 2 + 6, 12);
  ctx.fillStyle = trim; ctx.fillRect(x - hw - 3, top - 2, hw * 2 + 6, 2);
  drawMarkings(ctx, x, hw, top, floor, n, time);
  let roofBase = top - 12;
  const roof = (half, rh) => {
    ctx.fillStyle = ROOF;
    ctx.beginPath(); ctx.moveTo(x - half, roofBase); ctx.lineTo(x, roofBase - rh); ctx.lineTo(x + half, roofBase); ctx.fill();
    ctx.fillStyle = ROOF_SHADE;
    ctx.beginPath(); ctx.moveTo(x, roofBase); ctx.lineTo(x, roofBase - rh); ctx.lineTo(x + half, roofBase); ctx.fill();
    ctx.fillStyle = trim; ctx.fillRect(x - half, roofBase - 2, half * 2, 2);
  };
  if (L < 3) {
    roof(hw + 8, 16 + 6 * L);
    roofBase -= 16 + 6 * L;
  } else {
    // A second, narrower storey with small glowing windows
    roof(hw + 8, 12);
    const uw = hw * 0.55, uh = 28, ut = roofBase - 6 - uh;
    ctx.fillStyle = STONE; ctx.fillRect(x - uw, ut, uw * 2, uh + 6);
    ctx.fillStyle = SHADE; ctx.fillRect(x + uw * 0.4, ut, uw * 0.6, uh + 6);
    ctx.fillStyle = `rgba(255, 225, 150, ${0.6 + 0.3 * pulse})`;
    for (let i = -1; i <= 1; i++) ctx.fillRect(x + i * uw * 0.55 - 3, ut + 8, 6, 12);
    roofBase = ut;
    roof(uw + 8, 16 + 6 * L - 12);
    roofBase -= 16 + 6 * L - 12;
  }
  if (L >= 4) {
    // A slender spire with a floating crystal, and banners on the outer columns
    ctx.fillStyle = STONE; ctx.fillRect(x - 3, roofBase - 22, 6, 24);
    const cy = roofBase - 32 + Math.sin(time * 2) * 2;
    ctx.fillStyle = `rgba(255, 230, 140, ${0.25 + 0.2 * pulse})`;
    ctx.beginPath(); ctx.arc(x, cy, 12, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff2b8';
    ctx.beginPath(); ctx.moveTo(x, cy - 9); ctx.lineTo(x + 5, cy); ctx.lineTo(x, cy + 9); ctx.lineTo(x - 5, cy); ctx.fill();
    for (const d of [-1, 1]) {
      const bx = x + d * (hw - 6), sway = Math.sin(time * 2 + d) * 2;
      ctx.fillStyle = '#8a2f3c';
      ctx.beginPath(); ctx.moveTo(bx - 6, top + 4); ctx.lineTo(bx + 6, top + 4);
      ctx.lineTo(bx + 6 + sway, top + 40); ctx.lineTo(bx + sway, top + 34); ctx.lineTo(bx - 6 + sway, top + 40); ctx.fill();
      ctx.fillStyle = trim; ctx.fillRect(bx - 2 + sway * 0.5, top + 16, 4, 4);
    }
  }
}

// ---- Towers: one look per school, taller with each level.

const towerBody = (lv) => 70 + 22 * (lv - 1);
export const towerHeight = (lv) => towerBody(lv) + 30; // body + roof and ornament

const LOOK = {
  nature: { stone: '#7f8c6a', shade: '#606c50', roof: '#3f7a3a', roofShade: '#2f5e2c', glow: '190, 255, 120' },
  water: { stone: '#b9cad6', shade: '#8ba0b2', roof: '#3a6a9a', roofShade: '#2c5278', glow: '120, 210, 255' },
  skies: { stone: '#e8e2d2', shade: '#c0b8a4', roof: '#d8b040', roofShade: '#b08c2c', glow: '255, 235, 150' },
};

function drawTower(ctx, x, ground, school, lv, time) {
  const c = LOOK[school], body = towerBody(lv), top = ground - 6 - body;
  const pulse = 0.5 + 0.5 * Math.sin(time * 2 + x);
  // Plinth and a slightly tapered body
  ctx.fillStyle = c.shade; ctx.fillRect(x - 20, ground - 6, 40, 6);
  ctx.fillStyle = c.stone;
  ctx.beginPath(); ctx.moveTo(x - 15, ground - 6); ctx.lineTo(x - 12, top); ctx.lineTo(x + 12, top); ctx.lineTo(x + 15, ground - 6); ctx.fill();
  ctx.fillStyle = c.shade;
  ctx.beginPath(); ctx.moveTo(x + 5, ground - 6); ctx.lineTo(x + 4, top); ctx.lineTo(x + 12, top); ctx.lineTo(x + 15, ground - 6); ctx.fill();
  // Stone courses
  ctx.fillStyle = 'rgba(0, 0, 0, 0.12)';
  for (let y = ground - 20; y > top + 6; y -= 14) ctx.fillRect(x - 14, y, 28, 1);
  // A door, and a glowing window for each level
  ctx.fillStyle = '#2a2638';
  ctx.beginPath(); ctx.moveTo(x - 5, ground - 6); ctx.lineTo(x - 5, ground - 18); ctx.arc(x, ground - 18, 5, Math.PI, 0); ctx.lineTo(x + 5, ground - 6); ctx.fill();
  ctx.fillStyle = `rgba(${c.glow}, ${0.6 + 0.35 * pulse})`;
  for (let i = 0; i < lv; i++) {
    const wy = ground - 36 - i * 22;
    ctx.fillRect(x - 3, wy - 10, 6, 10);
    ctx.beginPath(); ctx.arc(x, wy - 10, 3, Math.PI, 0); ctx.fill();
  }
  // Battlement ring, then a pointed roof
  ctx.fillStyle = c.stone; ctx.fillRect(x - 15, top - 6, 30, 6);
  ctx.fillStyle = c.shade;
  for (let i = 0; i < 4; i++) ctx.fillRect(x - 15 + i * 8, top - 10, 5, 4);
  const rt = top - 6;
  ctx.fillStyle = c.roof;
  ctx.beginPath(); ctx.moveTo(x - 17, rt); ctx.lineTo(x, rt - 26); ctx.lineTo(x + 17, rt); ctx.fill();
  ctx.fillStyle = c.roofShade;
  ctx.beginPath(); ctx.moveTo(x, rt); ctx.lineTo(x, rt - 26); ctx.lineTo(x + 17, rt); ctx.fill();
  const tip = rt - 26;
  if (school === 'nature') drawNatureCrown(ctx, x, tip, ground, top, lv, time);
  else if (school === 'water') drawWaterOrb(ctx, x, tip, time);
  else drawSkyCrystal(ctx, x, tip, time);
}

// Vines up the walls and a little leafy tree growing from the roof.
function drawNatureCrown(ctx, x, tip, ground, top, lv, time) {
  ctx.strokeStyle = '#4f8f3a'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x - 14, ground - 6);
  for (let y = ground - 6; y > top + 10; y -= 10) ctx.lineTo(x - 12 + Math.sin(y * 0.3) * 3, y);
  ctx.stroke();
  ctx.fillStyle = '#5fae46';
  for (let y = ground - 16; y > top + 10; y -= 18) { ctx.beginPath(); ctx.ellipse(x - 11, y, 3, 2, 0.5, 0, Math.PI * 2); ctx.fill(); }
  ctx.fillStyle = '#6e4a2a'; ctx.fillRect(x - 1, tip - 6, 2, 8);
  const sway = Math.sin(time * 1.5 + x) * 1.5;
  ctx.fillStyle = '#3f8f3a';
  ctx.beginPath(); ctx.arc(x + sway, tip - 10, 7 + lv, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#6fbf4a';
  ctx.beginPath(); ctx.arc(x - 3 + sway, tip - 13, 4 + lv * 0.6, 0, Math.PI * 2); ctx.fill();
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
  ctx.fillStyle = open ? '#8f8878' : '#3f3670'; ctx.fillRect(x - 20, ground - 5, 40, 5);
  ctx.fillStyle = open ? '#a9a291' : '#4d4384'; ctx.fillRect(x - 17, ground - 7, 34, 2);
  const a = (open ? 0.3 : awake ? 0.14 : 0.07) + (open ? 0.2 : 0.06) * Math.sin(time * 2 + x);
  ctx.fillStyle = open ? `rgba(255, 225, 150, ${a})` : `rgba(190, 170, 255, ${a})`;
  ctx.fillRect(x - 6, ground - 4, 12, 2); ctx.fillRect(x - 1, ground - 6, 2, 5);
}

// ---- The markings of the woken obelisks, on the temple's beam: one sigil for each of the four
// obelisks, in its colour, glowing once it's woken and only faintly carved while it sleeps. From each
// lit sigil an energy line runs down the column below it to the floor, and lit sigils are joined
// along the beam by a flowing thread of light. The soul obelisk's own (gold) is in the middle.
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
export function drawWokenBeam(ctx, x, topY, rgb, time) {
  const pulse = 0.5 + 0.5 * Math.sin(time * 2);
  const g = ctx.createLinearGradient(0, topY, 0, topY - 220);
  g.addColorStop(0, `rgba(${rgb}, ${0.35 + 0.15 * pulse})`);
  g.addColorStop(1, `rgba(${rgb}, 0)`);
  ctx.fillStyle = g;
  ctx.fillRect(x - 5, topY - 220, 10, 220);
  ctx.fillStyle = `rgba(${rgb}, 0.8)`;
  for (let i = 0; i < 4; i++) {
    const t = (time * 0.4 + i * 0.25) % 1;
    ctx.fillRect(x - 1 + Math.sin(time * 3 + i * 2) * 4, topY - t * 200, 2, 2);
  }
}
