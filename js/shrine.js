// The temple complex around the town obelisk: the shrine behind it, and the six tower slots,
// three on each side. What's built comes from `progress` (see buildings.js); this file only
// draws it, and makes new buildings rise out of the ground. Slot positions are data in
// levels/meadow/town.js (`towerSlots`).
import { TILE } from './level.js';
import { progress } from './progress.js';
import { isSlotOpen, SCHOOLS } from './buildings.js';
import { burst } from './effects.js';
import { onScreen } from './view.js';

const RISE = 1.4; // seconds a new building (or level) takes to rise
let center = null, slots = [];
let shrine = { level: 0, from: 0, t: RISE };
let towers = [];

// Called whenever a map is loaded (only the town has the complex).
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

// Draws a building of height `h` (now) / `h0` (before this level), rising out of the ground.
function rising(ctx, s, x, halfW, h, h0, draw) {
  if (s.t >= RISE) { draw(); return; }
  ctx.save();
  ctx.beginPath(); ctx.rect(x - halfW - 20, center.y - 400, halfW * 2 + 40, 400); ctx.clip(); // nothing shows below ground
  ctx.translate(0, (h - h0) * (1 - eased(s)) + Math.sin(s.t * 60) * 0.8 * (1 - eased(s)));
  draw();
  ctx.restore();
}

export function drawShrine(ctx, cam, viewW, time) {
  if (!center || !progress.obelisks.town) return;
  if (!onScreen(center.x, center.y, 400, 800)) return;
  slots.forEach((x, i) => {
    const t = progress.towers[i], s = towers[i];
    if (!t) { if (isSlotOpen(i)) drawFoundation(ctx, x, center.y, time); return; }
    const h = towerHeight(t.level), h0 = s.from ? towerHeight(s.from) : 0;
    rising(ctx, s, x, 22, h, h0, () => drawTower(ctx, x, center.y, t.school, t.level, time));
  });
  if (shrine.level > 0) {
    const L = look(shrine.level), from = shrine.from && look(shrine.from);
    rising(ctx, shrine, center.x, shrineHalfW(L), shrineHeight(L), from ? shrineHeight(from) : 0,
      () => drawShrineAt(ctx, center.x, center.y, L, time));
  }
}

// ---- The shrine: a small columned shrine, growing to a great tiered temple. It has 10 levels
// but 4 looks: levels 1-2, 3-5, 6-9, and 10 (the great shrine).
const look = (level) => (level >= 10 ? 4 : level >= 6 ? 3 : level >= 3 ? 2 : 1);

const shrineHalfW = (L) => 40 + 20 * (L - 1);
const colHeight = (L) => 54 + 14 * (L - 1);
const shrineHeight = (L) => 4 * L + colHeight(L) + 8 + 16 + 6 * L + (L >= 3 ? 40 : 0) + (L >= 4 ? 30 : 0);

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
  // Beam across the columns, then the roof
  ctx.fillStyle = STONE; ctx.fillRect(x - hw - 3, top - 8, hw * 2 + 6, 8);
  ctx.fillStyle = trim; ctx.fillRect(x - hw - 3, top - 2, hw * 2 + 6, 2);
  let roofBase = top - 8;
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

// An open building slot: a flat stone foundation with a faint rune.
function drawFoundation(ctx, x, ground, time) {
  ctx.fillStyle = '#8f8878'; ctx.fillRect(x - 20, ground - 5, 40, 5);
  ctx.fillStyle = '#a9a291'; ctx.fillRect(x - 17, ground - 7, 34, 2);
  ctx.fillStyle = `rgba(255, 225, 150, ${0.3 + 0.2 * Math.sin(time * 2 + x)})`;
  ctx.fillRect(x - 6, ground - 4, 12, 2); ctx.fillRect(x - 1, ground - 6, 2, 5);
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
