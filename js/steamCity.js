// The brass harbour: a steampunk city on floating iron platforms over the sea, east of the sky
// city, with airships (wooden decks hung under striped balloons) moored between them.
// Workshops, a clock tower, a boiler house, a lookout tower, a factory, a gasometer and a beacon
// stand on the platforms, propellers spin underneath them, chimneys smoke, and engineers in
// goggles stroll about. They don't talk yet. Everything here is scenery: only the platforms and
// decks (`P` tiles, drawn in level.js) are solid. The layout is data in levels/meadow/harbour.js
// (`steamCity`).
import { TILE } from './level.js';
import { boxOf } from './physics.js';
import { onScreen } from './view.js';

const at = ([c, r]) => ({ x: c * TILE, y: r * TILE });
let area = null, inCity = false, buildings = [], airships = [], propellers = [], lamps = [], folk = [], clouds = [];

const BRASS = '#c89b4a', BRASS_LIGHT = '#e8c070', BRASS_DARK = '#8a6a30', COPPER = '#b8693a', COPPER_DARK = '#7e4526';
const IRON = '#4a4e58', IRON_DARK = '#2e3038', IRON_LIGHT = '#6a6f7c', BRICK = '#8a4a36', BRICK_DARK = '#6a3628';
const WOOD = '#7a5232', WOOD_DARK = '#5a3a22', GLOW = '255, 200, 110';
const COATS = ['#6a4a30', '#4a5a6a', '#7a3a2a', '#5a5a3a'];

// Called whenever a map is loaded (most maps have no harbour).
export function setupSteamCity(level) {
  const S = level.steamCity ?? {};
  area = S.area && { x: S.area[0] * TILE, w: S.area[1] * TILE, bottom: S.area[2] * TILE, top: (S.area[3] ?? -999) * TILE };
  inCity = false;
  buildings = (S.buildings ?? []).map(([c, r, kind, size], i) => ({ ...at([c, r]), kind, size: size ?? 1, seed: i * 0.37 }));
  airships = (S.airships ?? []).map(([c0, c1, r], i) => ({ x0: c0 * TILE, x1: (c1 + 1) * TILE, y: r * TILE, phase: i * 1.9 }));
  propellers = (S.propellers ?? []).map((p, i) => ({ ...at(p), phase: i * 0.8 }));
  lamps = (S.lamps ?? []).map((p, i) => ({ ...at(p), phase: i * 1.3 }));
  clouds = (S.clouds ?? []).map(([c, r, size], i) => ({ ...at([c, r]), size, phase: i * 2.1 }));
  folk = (S.folk ?? []).map(([c, r, range], i) => ({
    home: c * TILE, x: c * TILE, y: r * TILE, range: range * TILE,
    dir: i % 2 ? -1 : 1, speed: 18 + (i * 7) % 10, pause: (i * 0.7) % 2, step: 0,
    coat: COATS[i % COATS.length], hat: i % 3 !== 1,
  }));
}

export function updateSteamCity(dt) {
  for (const f of folk) {
    if (f.pause > 0) { f.pause -= dt; continue; }
    f.x += f.dir * f.speed * dt;
    f.step += dt * f.speed * 0.3;
    const off = f.x - f.home;
    if (Math.abs(off) > f.range) {
      f.x = f.home + Math.sign(off) * f.range;
      f.dir = -Math.sign(off);
      f.pause = 1 + Math.random() * 2.5;
    } else if (Math.random() < dt * 0.2) {
      f.pause = 0.8 + Math.random() * 2;
      if (Math.random() < 0.5) f.dir = -f.dir;
    }
  }
}

// A message the first time you set foot in the harbour, otherwise null.
export function steamCityNote(p) {
  if (!area) return null;
  const b = boxOf(p);
  const inside = b.x + b.w > area.x && b.x < area.x + area.w && b.y + b.h < area.bottom && b.y > area.top;
  const msg = inside && !inCity && p.onGround ? 'The brass harbour: a floating city of engines and airships' : null;
  if (p.onGround || !inside) inCity = inside;
  return msg;
}


// Drawn behind the player, in world coordinates.
export function drawSteamCity(ctx, cam, viewW, time) {
  for (const c of clouds) if (onScreen(c.x, c.y, 120 * c.size)) drawCloud(ctx, c, time);
  for (const s of airships) if (onScreen((s.x0 + s.x1) / 2, s.y, (s.x1 - s.x0) / 2 + 80)) drawAirship(ctx, s, time);
  for (const p of propellers) if (onScreen(p.x, p.y, 40, 200)) drawPropeller(ctx, p, time);
  for (const b of buildings) {
    if (!onScreen(b.x, b.y, 160)) continue;
    if (b.kind === 'workshop') drawWorkshop(ctx, b, time);
    else if (b.kind === 'house') drawHouse(ctx, b, time);
    else if (b.kind === 'clock') drawClock(ctx, b, time);
    else if (b.kind === 'boiler') drawBoiler(ctx, b, time);
    else if (b.kind === 'lookout') drawLookout(ctx, b, time);
    else if (b.kind === 'factory') drawFactory(ctx, b, time);
    else if (b.kind === 'gasometer') drawGasometer(ctx, b, time);
    else if (b.kind === 'beacon') drawBeacon(ctx, b, time);
  }
  for (const l of lamps) if (onScreen(l.x, l.y, 20, 200)) drawLamp(ctx, l, time);
  for (const f of folk) if (onScreen(f.x, f.y, 20, 120)) drawFolk(ctx, f);
}

// ---- Pieces ----

// A soft cloud, a little sooty from the chimneys, drifting from side to side.
function drawCloud(ctx, c, time) {
  const x = c.x + Math.sin(time * 0.12 + c.phase) * 16, y = c.y, s = c.size;
  ctx.fillStyle = 'rgba(215, 215, 228, 0.2)';
  ctx.beginPath();
  ctx.ellipse(x, y, 70 * s, 16 * s, 0, 0, Math.PI * 2);
  ctx.ellipse(x - 26 * s, y - 10 * s, 34 * s, 16 * s, 0, 0, Math.PI * 2);
  ctx.ellipse(x + 22 * s, y - 13 * s, 38 * s, 18 * s, 0, 0, Math.PI * 2);
  ctx.fill();
}

// Puffs of smoke (or steam) rising and drifting from (x, y).
function smoke(ctx, x, y, time, seed, color = '200, 200, 210', size = 1) {
  for (let i = 0; i < 5; i++) {
    const t = (time * 0.35 + i / 5 + seed) % 1;
    ctx.fillStyle = `rgba(${color}, ${(1 - t) * 0.35})`;
    ctx.beginPath();
    ctx.arc(x + t * 26 * size + Math.sin(t * 6 + seed) * 4, y - t * 70 * size, (4 + t * 11) * size, 0, Math.PI * 2);
    ctx.fill();
  }
}

function gear(ctx, x, y, r, angle, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  const teeth = Math.max(6, Math.round(r * 0.9));
  for (let i = 0; i < teeth * 2; i++) {
    const a = angle + (i * Math.PI) / teeth, rr = i % 2 ? r * 0.78 : r;
    ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
  }
  ctx.fill();
  ctx.fillStyle = IRON_DARK;
  ctx.beginPath(); ctx.arc(x, y, r * 0.3, 0, Math.PI * 2); ctx.fill();
}

function roundWindow(ctx, x, y, r, time, seed) {
  ctx.fillStyle = BRASS;
  ctx.beginPath(); ctx.arc(x, y, r + 2, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = `rgba(${GLOW}, ${0.75 + 0.15 * Math.sin(time * 2 + seed)})`;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
}

function chimney(ctx, x, top, bottom, w, time, seed) {
  ctx.fillStyle = BRICK_DARK;
  ctx.fillRect(x - w / 2, top, w, bottom - top);
  ctx.fillStyle = IRON_DARK;
  ctx.fillRect(x - w / 2 - 2, top, w + 4, 4);
  smoke(ctx, x, top - 4, time, seed);
}

// An airship: a wooden hull under its deck, a striped balloon above, ropes between them,
// and a spinning propeller at the stern.
function drawAirship(ctx, s, time) {
  const { x0, x1, y } = s, mid = (x0 + x1) / 2, w = x1 - x0;
  const bob = Math.sin(time * 0.9 + s.phase) * 3;
  // Hull under the deck
  const top = y + TILE - 2, keel = y + TILE + 28;
  ctx.fillStyle = WOOD_DARK;
  ctx.beginPath();
  ctx.moveTo(x0 - 12, y + 4); ctx.lineTo(x1 + 22, y + 4);
  ctx.quadraticCurveTo(x1 + 6, keel - 6, x1 - 18, keel);
  ctx.lineTo(x0 + 18, keel); ctx.quadraticCurveTo(x0 - 4, keel - 8, x0 - 12, y + 4);
  ctx.fill();
  ctx.strokeStyle = WOOD; ctx.lineWidth = 2;
  for (let i = 1; i <= 2; i++) {
    ctx.beginPath(); ctx.moveTo(x0, top + i * 9); ctx.lineTo(x1 - 4, top + i * 9); ctx.stroke();
  }
  ctx.fillStyle = BRASS; ctx.fillRect(x0 - 12, y + 2, w + 34, 3); // brass gunwale
  for (let px = x0 + 22; px < x1 - 16; px += 34) roundWindow(ctx, px, top + 9, 4, time, px);
  // Stern propeller
  const spin = Math.cos(time * 18 + s.phase);
  ctx.fillStyle = IRON_DARK; ctx.fillRect(x0 - 26, top + 6, 16, 4);
  ctx.fillStyle = IRON_LIGHT;
  ctx.beginPath(); ctx.ellipse(x0 - 28, top + 8, 3 + Math.abs(spin) * 2, 16 * Math.abs(spin) + 3, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = BRASS; ctx.beginPath(); ctx.arc(x0 - 28, top + 8, 3.5, 0, Math.PI * 2); ctx.fill();
  // Balloon over the deck
  const by = y - 4.2 * TILE + bob, rx = w / 2 + 26, ry = 1.55 * TILE;
  ctx.strokeStyle = '#5a4a3a'; ctx.lineWidth = 1.5; // rigging
  for (const [dx, ex] of [[-0.75, x0 + 6], [-0.3, x0 + w * 0.35], [0.3, x1 - w * 0.35], [0.75, x1 - 6]]) {
    ctx.beginPath(); ctx.moveTo(mid + dx * rx, by + ry * 0.62); ctx.lineTo(ex, y - 2); ctx.stroke();
  }
  ctx.fillStyle = '#d9c9a8';
  ctx.beginPath(); ctx.ellipse(mid, by, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
  ctx.save();
  ctx.beginPath(); ctx.ellipse(mid, by, rx, ry, 0, 0, Math.PI * 2); ctx.clip();
  ctx.fillStyle = '#b8473a'; // red gores
  for (let i = -3; i <= 3; i += 2) {
    ctx.beginPath(); ctx.ellipse(mid + i * rx * 0.25, by, rx * 0.09, ry, 0, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = 'rgba(0, 0, 0, 0.18)'; // shade underneath
  ctx.fillRect(mid - rx, by + ry * 0.35, rx * 2, ry);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.18)';
  ctx.beginPath(); ctx.ellipse(mid - rx * 0.2, by - ry * 0.45, rx * 0.5, ry * 0.25, 0, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  ctx.strokeStyle = BRASS_DARK; ctx.lineWidth = 3; // brass bands round the balloon
  ctx.beginPath(); ctx.ellipse(mid, by, rx, ry * 0.12, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = BRASS; // nose and tail caps
  ctx.beginPath(); ctx.arc(mid + rx, by, 5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.moveTo(mid - rx + 4, by); ctx.lineTo(mid - rx - 14, by - 14); ctx.lineTo(mid - rx - 14, by + 14); ctx.fill(); // fin
}

// A propeller under a platform, holding it up.
function drawPropeller(ctx, p, time) {
  const { x, y } = p;
  ctx.fillStyle = IRON_DARK; ctx.fillRect(x - 3, y, 6, 18);
  ctx.fillStyle = BRASS; ctx.fillRect(x - 7, y + 14, 14, 6);
  const s = Math.sin(time * 20 + p.phase);
  ctx.fillStyle = 'rgba(170, 180, 195, 0.85)';
  ctx.beginPath(); ctx.ellipse(x, y + 24, 30 * Math.abs(s) + 4, 4, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(200, 210, 230, 0.15)'; // the blur of the blades
  ctx.beginPath(); ctx.ellipse(x, y + 24, 34, 5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = BRASS_LIGHT; ctx.beginPath(); ctx.arc(x, y + 24, 3, 0, Math.PI * 2); ctx.fill();
}

// A brick workshop with a sawtooth glass roof, a big turning gear and a smoking chimney.
function drawWorkshop(ctx, b, time) {
  const w = 4 * TILE, h = 2.4 * TILE, x = b.x - w / 2, y = b.y - h;
  chimney(ctx, x + w - 18, y - 46, y + 4, 12, time, b.seed);
  ctx.fillStyle = BRICK; ctx.fillRect(x, y, w, h);
  ctx.fillStyle = BRICK_DARK;
  for (let r = 1; r < 6; r++) ctx.fillRect(x, y + r * 13, w, 1.5);
  ctx.fillStyle = IRON; // sawtooth roof
  ctx.beginPath(); ctx.moveTo(x - 4, y);
  for (let i = 0; i < 4; i++) { ctx.lineTo(x + i * w / 4, y - 18); ctx.lineTo(x + (i + 1) * w / 4, y); }
  ctx.lineTo(x + w + 4, y); ctx.fill();
  ctx.fillStyle = `rgba(${GLOW}, 0.55)`;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath(); ctx.moveTo(x + i * w / 4 + 3, y - 2); ctx.lineTo(x + i * w / 4 + 3, y - 14); ctx.lineTo(x + (i + 1) * w / 4 - 8, y - 2); ctx.fill();
  }
  // Big doors and a window
  ctx.fillStyle = WOOD_DARK; ctx.fillRect(x + 12, b.y - 40, 30, 40);
  ctx.fillStyle = BRASS; ctx.fillRect(x + 26, b.y - 40, 2, 40);
  ctx.fillStyle = `rgba(${GLOW}, 0.8)`; ctx.fillRect(x + 54, y + 14, 22, 16);
  ctx.fillStyle = IRON_DARK; ctx.fillRect(x + 64, y + 14, 2, 16);
  // The gear on its side wall
  gear(ctx, x + w - 22, y + 30, 16, time * 0.8, BRASS);
  gear(ctx, x + w - 2, y + 48, 9, -time * 1.4, COPPER);
}

// A narrow house with a copper dome, round windows and a pipe.
function drawHouse(ctx, b, time) {
  const w = 2.2 * TILE, h = 2.2 * TILE, x = b.x - w / 2, y = b.y - h;
  ctx.fillStyle = '#5a6a74'; ctx.fillRect(x, y, w, h);
  ctx.fillStyle = IRON_DARK; ctx.fillRect(x, y, w, 4);
  ctx.fillStyle = COPPER; // dome
  ctx.beginPath(); ctx.ellipse(b.x, y, w / 2 + 4, 26, 0, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#6aa08a'; // verdigris streaks
  ctx.fillRect(b.x - 16, y - 20, 3, 18); ctx.fillRect(b.x + 10, y - 16, 3, 14);
  ctx.fillStyle = BRASS; ctx.fillRect(b.x - 1.5, y - 38, 3, 14);
  ctx.beginPath(); ctx.arc(b.x, y - 40, 4, 0, Math.PI * 2); ctx.fill();
  roundWindow(ctx, x + 18, y + 22, 7, time, b.seed);
  roundWindow(ctx, x + w - 18, y + 22, 7, time, b.seed + 1);
  ctx.fillStyle = WOOD_DARK; ctx.fillRect(b.x - 9, b.y - 30, 18, 30);
  ctx.fillStyle = BRASS; ctx.beginPath(); ctx.arc(b.x + 5, b.y - 15, 2, 0, Math.PI * 2); ctx.fill();
  // A pipe running up the side, puffing steam
  ctx.fillStyle = COPPER_DARK; ctx.fillRect(x + w - 2, y + 10, 6, h - 10);
  ctx.fillRect(x + w - 2, y + 6, 14, 6);
  smoke(ctx, x + w + 12, y + 4, time, b.seed + 0.5, '235, 240, 245', 0.6);
}

// A tall clock tower with a working clock.
function drawClock(ctx, b, time) {
  const w = 1.8 * TILE, h = b.size * TILE, x = b.x - w / 2, y = b.y - h;
  ctx.fillStyle = BRICK; ctx.fillRect(x, y, w, h);
  ctx.fillStyle = BRICK_DARK;
  for (let r = 1; r < h / 14; r++) ctx.fillRect(x, y + r * 14, w, 1.5);
  ctx.fillStyle = BRASS_DARK; ctx.fillRect(x - 4, y, w + 8, 6); // cornice
  ctx.fillStyle = IRON; // pointed roof and spire
  ctx.beginPath(); ctx.moveTo(x - 6, y); ctx.lineTo(b.x, y - 40); ctx.lineTo(x + w + 6, y); ctx.fill();
  ctx.fillStyle = BRASS; ctx.fillRect(b.x - 1.5, y - 58, 3, 20);
  gear(ctx, b.x, y - 60, 6, time, BRASS);
  // The clock face
  const cy = y + 30;
  ctx.fillStyle = BRASS; ctx.beginPath(); ctx.arc(b.x, cy, 20, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#f2e8cc'; ctx.beginPath(); ctx.arc(b.x, cy, 16, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = IRON_DARK;
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6;
    ctx.fillRect(b.x + Math.cos(a) * 13 - 1, cy + Math.sin(a) * 13 - 1, 2, 2);
  }
  ctx.strokeStyle = IRON_DARK; ctx.lineCap = 'round';
  const hour = time * 0.05 - Math.PI / 2, minute = time * 0.6 - Math.PI / 2;
  ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(b.x, cy); ctx.lineTo(b.x + Math.cos(hour) * 8, cy + Math.sin(hour) * 8); ctx.stroke();
  ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(b.x, cy); ctx.lineTo(b.x + Math.cos(minute) * 12, cy + Math.sin(minute) * 12); ctx.stroke();
  ctx.lineCap = 'butt';
  // Tall windows lower down, and a door
  ctx.fillStyle = `rgba(${GLOW}, 0.7)`;
  for (let wy = cy + 34; wy < b.y - 50; wy += 34) ctx.fillRect(b.x - 5, wy, 10, 18);
  ctx.fillStyle = WOOD_DARK; ctx.fillRect(b.x - 10, b.y - 32, 20, 32);
}

// A boiler house: a huge riveted tank on its side, pipes, a pressure gauge and steam.
function drawBoiler(ctx, b, time) {
  const w = 3.6 * TILE, x = b.x - w / 2, cy = b.y - 30;
  ctx.fillStyle = IRON_DARK; ctx.fillRect(x + 10, b.y - 12, 10, 12); ctx.fillRect(x + w - 20, b.y - 12, 10, 12);
  ctx.fillStyle = COPPER;
  ctx.beginPath(); ctx.ellipse(b.x, cy, w / 2, 24, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.15)'; ctx.fillRect(x + 12, cy - 16, w - 24, 5);
  ctx.fillStyle = COPPER_DARK;
  for (const bx of [x + 26, b.x, x + w - 26]) ctx.fillRect(bx - 2, cy - 23, 4, 46);
  ctx.fillStyle = BRASS_LIGHT; // rivets
  for (let rx = x + 16; rx < x + w - 12; rx += 10) { ctx.fillRect(rx, cy - 20, 2, 2); ctx.fillRect(rx, cy + 18, 2, 2); }
  // Pipes up to a steam valve
  ctx.fillStyle = IRON; ctx.fillRect(b.x + 20, cy - 60, 8, 40); ctx.fillRect(b.x + 20, cy - 60, 26, 8);
  smoke(ctx, b.x + 46, cy - 62, time, b.seed, '235, 240, 245', 0.8);
  // Pressure gauge, its needle twitching
  ctx.fillStyle = BRASS; ctx.beginPath(); ctx.arc(b.x - 26, cy - 34, 10, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#f2e8cc'; ctx.beginPath(); ctx.arc(b.x - 26, cy - 34, 7, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = IRON; ctx.fillRect(b.x - 27, cy - 24, 2, 6);
  const a = -2.4 + 1.5 + Math.sin(time * 3) * 0.25;
  ctx.strokeStyle = '#b8473a'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(b.x - 26, cy - 34); ctx.lineTo(b.x - 26 + Math.cos(a) * 6, cy - 34 + Math.sin(a) * 6); ctx.stroke();
  // Firebox glow at one end
  ctx.fillStyle = `rgba(255, 120, 40, ${0.6 + 0.3 * Math.sin(time * 9)})`;
  ctx.fillRect(x + 4, cy - 6, 10, 12);
}

// The lookout: an iron lattice tower up to the small platform at its top (`size` tiles up, counting the
// deck row it stands on).
function drawLookout(ctx, b, time) {
  const topY = b.y - (b.size - 1) * TILE, w = 3 * TILE - 16, x = b.x - w / 2 + TILE / 2;
  const cx = x + w / 2;
  ctx.strokeStyle = IRON; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(x, b.y); ctx.lineTo(x + 10, topY); ctx.moveTo(x + w, b.y); ctx.lineTo(x + w - 10, topY); ctx.stroke();
  ctx.lineWidth = 2; ctx.strokeStyle = IRON_LIGHT;
  const n = Math.round((b.y - topY) / 40);
  for (let i = 0; i < n; i++) { // cross bracing
    const y0 = b.y - (i * (b.y - topY)) / n, y1 = b.y - ((i + 1) * (b.y - topY)) / n;
    const in0 = (10 * (b.y - y0)) / (b.y - topY), in1 = (10 * (b.y - y1)) / (b.y - topY);
    ctx.beginPath();
    ctx.moveTo(x + in0, y0); ctx.lineTo(x + w - in1, y1);
    ctx.moveTo(x + w - in0, y0); ctx.lineTo(x + in1, y1);
    ctx.moveTo(x + in1, y1); ctx.lineTo(x + w - in1, y1);
    ctx.stroke();
  }
  // A brass telescope and a little flag on the top
  ctx.fillStyle = BRASS;
  ctx.save(); ctx.translate(cx + 20, topY - TILE - 10); ctx.rotate(-0.4 + Math.sin(time * 0.4) * 0.15);
  ctx.fillRect(-4, -3, 26, 6); ctx.fillRect(20, -4, 6, 8); ctx.restore();
  ctx.fillStyle = IRON_DARK; ctx.fillRect(cx + 18, topY - TILE - 10, 3, 10);
  ctx.fillRect(cx - 24, topY - TILE - 40, 2, 40);
  ctx.fillStyle = '#b8473a';
  const f = Math.sin(time * 5) * 3;
  ctx.beginPath(); ctx.moveTo(cx - 22, topY - TILE - 40); ctx.lineTo(cx - 4, topY - TILE - 35 + f); ctx.lineTo(cx - 22, topY - TILE - 28); ctx.fill();
}

// A long factory hall with three smoking stacks and glowing windows.
function drawFactory(ctx, b, time) {
  const w = 6 * TILE, h = 2.6 * TILE, x = b.x - w / 2, y = b.y - h;
  for (let i = 0; i < 3; i++) chimney(ctx, x + 30 + i * 60, y - 60 - i * 8, y + 4, 14, time, b.seed + i * 0.33);
  ctx.fillStyle = BRICK; ctx.fillRect(x, y, w, h);
  ctx.fillStyle = BRICK_DARK;
  for (let r = 1; r < 7; r++) ctx.fillRect(x, y + r * 12, w, 1.5);
  ctx.fillStyle = IRON; // sawtooth roof
  ctx.beginPath(); ctx.moveTo(x - 4, y);
  for (let i = 0; i < 6; i++) { ctx.lineTo(x + i * w / 6, y - 14); ctx.lineTo(x + (i + 1) * w / 6, y); }
  ctx.lineTo(x + w + 4, y); ctx.fill();
  for (let i = 0; i < 6; i++) { // arched windows
    const wx = x + 10 + i * (w - 20) / 6;
    ctx.fillStyle = `rgba(${GLOW}, ${0.6 + 0.25 * Math.sin(time * 1.5 + i)})`;
    ctx.beginPath(); ctx.moveTo(wx, y + 46); ctx.lineTo(wx, y + 22); ctx.arc(wx + 9, y + 22, 9, Math.PI, 0); ctx.lineTo(wx + 18, y + 46); ctx.fill();
    ctx.fillStyle = IRON_DARK; ctx.fillRect(wx + 8, y + 14, 2, 32);
  }
  gear(ctx, x + w - 26, y + 68, 12, -time, BRASS);
  ctx.fillStyle = WOOD_DARK; ctx.fillRect(b.x - 16, b.y - 30, 32, 30);
}

// A gasometer: a gas holder dome inside an iron frame, rising and falling a little.
function drawGasometer(ctx, b, time) {
  const w = 3 * TILE, h = 3.2 * TILE, x = b.x - w / 2, y = b.y - h;
  const rise = Math.sin(time * 0.3 + b.seed) * 8;
  ctx.fillStyle = '#6a7a6a';
  ctx.fillRect(x + 8, y + 26 + rise, w - 16, h - 26 - rise);
  ctx.beginPath(); ctx.ellipse(b.x, y + 26 + rise, w / 2 - 8, 12, 0, Math.PI, 0); ctx.fill();
  ctx.fillStyle = 'rgba(0, 0, 0, 0.15)';
  for (let i = 1; i < 4; i++) ctx.fillRect(x + 8, y + 26 + rise + i * 18, w - 16, 2);
  ctx.strokeStyle = IRON_DARK; ctx.lineWidth = 4; // the frame
  for (const fx of [x + 2, b.x, x + w - 2]) { ctx.beginPath(); ctx.moveTo(fx, b.y); ctx.lineTo(fx, y); ctx.stroke(); }
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + w, y); ctx.moveTo(x, y + h / 2); ctx.lineTo(x + w, y + h / 2); ctx.stroke();
}

// A beacon tower at the harbour's end, its lamp turning.
function drawBeacon(ctx, b, time) {
  const w = 1.6 * TILE, h = 3.4 * TILE, x = b.x - w / 2, y = b.y - h;
  ctx.fillStyle = '#d8d0c0';
  ctx.beginPath(); ctx.moveTo(x, b.y); ctx.lineTo(x + 8, y); ctx.lineTo(x + w - 8, y); ctx.lineTo(x + w, b.y); ctx.fill();
  ctx.fillStyle = '#b8473a';
  ctx.fillRect(x + 3, y + h * 0.3, w - 6, 12); ctx.fillRect(x + 1, y + h * 0.65, w - 2, 12);
  ctx.fillStyle = BRASS; ctx.fillRect(x + 2, y - 4, w - 4, 6);
  ctx.fillStyle = `rgba(255, 230, 150, 0.95)`; ctx.fillRect(b.x - 9, y - 24, 18, 20);
  ctx.fillStyle = IRON_DARK; ctx.fillRect(b.x - 11, y - 26, 22, 3);
  ctx.beginPath(); ctx.moveTo(b.x - 13, y - 26); ctx.lineTo(b.x, y - 40); ctx.lineTo(b.x + 13, y - 26); ctx.fill();
  // The turning beam
  const a = Math.cos(time * 1.2);
  ctx.fillStyle = `rgba(255, 235, 160, ${0.18 + 0.15 * Math.abs(a)})`;
  ctx.beginPath(); ctx.moveTo(b.x, y - 14);
  ctx.lineTo(b.x + a * 260, y - 14 - 40); ctx.lineTo(b.x + a * 260, y - 14 + 40); ctx.fill();
}

function drawLamp(ctx, l, time) {
  const { x, y } = l;
  ctx.fillStyle = IRON_DARK; ctx.fillRect(x - 1.5, y - 40, 3, 40); ctx.fillRect(x - 5, y - 4, 10, 4);
  ctx.fillRect(x - 1, y - 42, 10, 2);
  const g = 0.75 + 0.15 * Math.sin(time * 3 + l.phase);
  ctx.fillStyle = `rgba(${GLOW}, ${g * 0.25})`; ctx.beginPath(); ctx.arc(x + 8, y - 34, 12, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = BRASS; ctx.fillRect(x + 4, y - 42, 8, 3);
  ctx.fillStyle = `rgba(${GLOW}, ${g})`; ctx.fillRect(x + 5, y - 39, 6, 9);
}

// An engineer: long coat, goggles on a top hat (or on the forehead), little boots.
export function drawFolk(ctx, f) {
  const { x, y } = f, step = f.pause > 0 ? 0 : Math.sin(f.step) * 2, d = f.dir;
  ctx.fillStyle = IRON_DARK;
  ctx.fillRect(x - 5 + step, y - 6, 4, 6); ctx.fillRect(x + 1 - step, y - 6, 4, 6);
  ctx.fillStyle = f.coat;
  ctx.beginPath(); ctx.moveTo(x - 7, y - 5); ctx.lineTo(x - 5, y - 22); ctx.lineTo(x + 5, y - 22); ctx.lineTo(x + 7, y - 5); ctx.fill();
  ctx.fillStyle = BRASS; ctx.fillRect(x - 1, y - 20, 2, 2); ctx.fillRect(x - 1, y - 15, 2, 2);
  ctx.fillStyle = '#e0b890'; ctx.beginPath(); ctx.arc(x, y - 27, 5.5, 0, Math.PI * 2); ctx.fill();
  if (f.hat) { ctx.fillStyle = IRON_DARK; ctx.fillRect(x - 6, y - 32, 12, 2); ctx.fillRect(x - 4, y - 40, 8, 8); }
  ctx.fillStyle = BRASS; // goggles
  ctx.beginPath(); ctx.arc(x + d * 1, y - (f.hat ? 34 : 30), 2.5, 0, Math.PI * 2); ctx.arc(x + d * 5, y - (f.hat ? 34 : 30), 2.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#9fd8ff';
  ctx.fillRect(x + d * 1 - 1, y - (f.hat ? 35 : 31), 2, 2); ctx.fillRect(x + d * 5 - 1, y - (f.hat ? 35 : 31), 2, 2);
}
