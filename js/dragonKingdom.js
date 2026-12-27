// The dragon kingdom, at the very top of the world, and the far sky of the regions on the way up to it.
//
// Dragons of the old kind live here: great wings, four legs, horns, fire in the chest. They walk the terraces, doze on
// their ledges and fly between the towers, and leave you alone. Their king is a usurper. He was thrown out of the
// celestial realm, fell through the sky (which is why it's shattered, and where the star shards come from) and took the
// throne of the dragons. He lies on his hoard in the great hall, right under the sealed gate he fell through, and wants
// to go back up. You can talk and trade with him and with the keeper of his hoard (traders.js); both are drawn here.
//
// Nothing hunts you in the kingdom: main.js hides you from everything while inDragonKingdom() is true.
// The scenery is laid out in levels/meadow/dragonKingdom.js (`dragonKingdom`). The king's wind is an exit there.
// `highSkies.areas` ([first column, width, top row, bottom row, name]) names the regions below, for AREAS.
import { TILE, setHighBackdrop } from './level.js';
import { onScreen } from './view.js';
import { stamp } from './sprites.js';
import { exits } from './landmarks.js';
import { drawDragon } from './forms/elder.js';

const TAU = Math.PI * 2;
const DARK = '#2c1c30', STONE = '#5a3850', LIGHT = '#86586c', PALE = '#c49a94', GOLD = '#d8a03c', GOLD_LIGHT = '#ffe08c', WINE = '#7a1f3a', NIGHT = '#1a1020';
const FIRE = '255, 170, 80', WARM = '255, 214, 130', STAR = '200, 230, 255';

const AREAS = {
  stair: 'The broken stair. It gets rougher the higher you go',
  shattered: 'The shattered sky. Some gaps are too small for a great dragon, but not for a bird',
};

// The colours a dragon can have (see drawDragon in forms/elder.js).
const LOOKS = [
  { back: '#5e2414', body: '#a8481f', light: '#e08438', belly: '#f0c878', plate: '#b98338', wing: '#c86a2c', wingFar: '#74341a', bone: '#40180c', horn: '#f2e2bc', claw: '#f6ecd0', eye: '#ffe04a', ember: '255, 150, 50' }, // copper
  { back: '#173a44', body: '#2a6a74', light: '#58a8a4', belly: '#d8dca8', plate: '#8a9a68', wing: '#3a8a88', wingFar: '#1c4a52', bone: '#0e262e', horn: '#e8ecd8', claw: '#f0f4e4', eye: '#ffd84a', ember: '120, 230, 210' }, // sea green
  { back: '#2a3c1c', body: '#54702c', light: '#92a848', belly: '#ecd68c', plate: '#a88c40', wing: '#728c34', wingFar: '#3a4c20', bone: '#1a2610', horn: '#efe4c0', claw: '#f6f0d4', eye: '#ffb03a', ember: '220, 220, 80' }, // moss
  { back: '#6a5638', body: '#c4a468', light: '#f0dca4', belly: '#fff2d0', plate: '#c89c54', wing: '#dcbc78', wingFar: '#8a7048', bone: '#4a3a24', horn: '#fff8e4', claw: '#fffaf0', eye: '#4ac0e0', ember: '255, 220, 150' }, // sand
  { back: '#2a3560', body: '#4a5e9c', light: '#8aa0d8', belly: '#dce4f4', plate: '#8a98c4', wing: '#6478bc', wingFar: '#343f70', bone: '#1a2240', horn: '#eef2ff', claw: '#f4f8ff', eye: '#ffd86a', ember: '150, 180, 255' }, // slate blue
];
const KING = { back: '#1a1424', body: '#3c3158', light: '#8c7cc4', belly: '#f0d08a', plate: '#b08a3c', wing: '#5c4098', wingFar: '#31244e', bone: '#120c1c', horn: '#fff0c8', claw: '#ffe6a0', eye: '#9ff0ff', ember: '170, 210, 255' };
const KEEPER = { ...LOOKS[2], back: '#4a1c38', body: '#8a3a5c', light: '#cc7a94', wing: '#a4506e', wingFar: '#5a2640', bone: '#30101f', eye: '#ffe04a', ember: '255, 170, 120' };

let area = null, seal = null, regions = [], here = null, known = false;
let buildings = [], braziers = [], dragons = [], flyers = [];

export function setupDragonKingdom(level) {
  const D = level.dragonKingdom ?? {};
  const box = ([c, w, top, bottom, name]) => ({ name, x: c * TILE, y: top * TILE, w: w * TILE, h: (bottom - top + 1) * TILE });
  area = D.area ? box(D.area) : null;
  seal = D.seal ? { x: D.seal[0] * TILE, y: D.seal[1] * TILE } : null;
  regions = (level.highSkies?.areas ?? []).map(box);
  here = null;
  buildings = (D.buildings ?? []).map(([c, r, kind, size = 1], i) => {
    if (!KINDS[kind]) throw new Error(`dragonKingdom: unknown building '${kind}'`);
    return { x: c * TILE, y: r * TILE, kind, size, seed: i * 1.7 };
  });
  braziers = (D.braziers ?? []).map(([c, r], i) => ({ x: c * TILE, y: r * TILE, seed: i * 2.3 }));
  const dragon = ([c, r, range, scale, look], i) => ({ x: c * TILE, home: c * TILE, y: r * TILE, range: range * TILE, look: LOOKS[look],
    scale, facing: i % 2 ? 1 : -1, vx: 0, walk: i, phase: i * 1.9, pause: i % 4, t: i * 2.7, lying: !range, air: 0, jaw: 0 });
  dragons = (D.dragons ?? []).map(dragon);
  flyers = (D.flyers ?? []).map(dragon).map((f) => ({ ...f, air: 1, lying: false }));
  setHighBackdrop(area || regions.length ? drawFarSky : null);
}

export const inDragonKingdom = (p) => !!area && p.x > area.x && p.x < area.x + area.w && p.y < area.y + area.h;

// A message when you come into the kingdom, or one of the regions below it, otherwise null.
export function dragonKingdomNote(p) {
  const at = (area && [area, ...regions].find((a) => p.x > a.x && p.x < a.x + a.w && p.y > a.y + 2 * TILE && p.y < a.y + a.h - 2 * TILE)) || null;
  if (!at) { if (regions.length && p.y > Math.max(...regions.map((a) => a.y + a.h)) + 2 * TILE) here = null; return null; } // on a border, nothing changes
  if (at === here) return null;
  here = at;
  if (at !== area) return AREAS[at.name] ?? null;
  const first = !known;
  known = true;
  return first ? 'The dragon kingdom, right under the celestial realm. You\'re safe here' : 'The dragon kingdom. You\'re safe here';
}

export function updateDragonKingdom(dt) {
  for (const d of dragons) {
    d.t += dt;
    d.jaw = d.lying ? Math.max(0, Math.sin(d.t * 0.35) - 0.93) * 12 : 0; // a yawn now and then
    if (d.lying) continue;
    if (d.pause > 0) { d.pause -= dt; d.vx = 0; continue; }
    const speed = 26 * d.scale + 8;
    d.x += d.facing * speed * dt;
    d.vx = speed / d.scale; d.walk += (dt * speed) / d.scale / 14;
    if ((d.x - d.home) * d.facing > d.range) { d.facing = -d.facing; d.pause = 2 + Math.random() * 4; }
    else if (Math.random() < dt * 0.08) d.pause = 2 + Math.random() * 3;
  }
  for (const f of flyers) {
    f.t += dt; f.phase += dt * 3.6;
    const w = 62 / f.range;
    f.x = f.home + Math.sin(f.t * w) * f.range;
    f.facing = Math.cos(f.t * w) > 0 ? 1 : -1;
  }
}

// ---- Small tools ----

function halo(ctx, x, y, r, rgb, a) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, `rgba(${rgb}, ${a})`); g.addColorStop(1, `rgba(${rgb}, 0)`);
  ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
}
const poly = (ctx, color, ...pts) => { ctx.fillStyle = color; ctx.beginPath(); pts.forEach(([x, y], i) => ctx[i ? 'lineTo' : 'moveTo'](x, y)); ctx.fill(); };
const rect = (ctx, color, x, y, w, h) => { ctx.fillStyle = color; ctx.fillRect(x, y, w, h); };
// A pointed arch standing on (x, y).
const arch = (ctx, color, x, y, w, h) => {
  ctx.fillStyle = color; ctx.beginPath(); ctx.moveTo(x - w / 2, y); ctx.lineTo(x - w / 2, y - h * 0.6);
  ctx.quadraticCurveTo(x - w / 2, y - h * 0.86, x, y - h); ctx.quadraticCurveTo(x + w / 2, y - h * 0.86, x + w / 2, y - h * 0.6); ctx.lineTo(x + w / 2, y); ctx.fill();
};
const disc = (ctx, color, x, y, r) => { ctx.fillStyle = color; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); };
const mod = (a, n) => ((a % n) + n) % n;
const hash = (i) => ((i * 73856093) ^ 0x5bd1e995) >>> 3;
const clamp = (k) => Math.max(0, Math.min(1, k));

// The king's sign: a crown with its middle point broken off.
function emblem(ctx, x, y, s, color = GOLD_LIGHT) {
  poly(ctx, color, [x - 12 * s, y + 8 * s], [x - 14 * s, y - 8 * s], [x - 6 * s, y], [x - 3 * s, y - 6 * s], [x + 1 * s, y - 2 * s], [x + 6 * s, y], [x + 14 * s, y - 8 * s], [x + 12 * s, y + 8 * s]);
}

// ---- The far sky ----

// Screen coordinates. Up through the shattered sky it's a storm; in the kingdom, a golden evening over a sea of
// clouds, with more of the dragons' towers far off.
function drawFarSky(ctx, cam, viewW, viewH) {
  const mid = cam.y + viewH / 2, x = cam.x + viewW / 2, time = performance.now() / 1000;
  const any = area ?? regions[0];
  const side = clamp((x - any.x + 14 * TILE) / (14 * TILE)); // it fades out to the west, over the rest of the map
  if (side <= 0) return;
  const dusk = area ? clamp((area.y + area.h + 3 * TILE - mid) / (9 * TILE)) : 0;
  const storm = regions.find((r) => r.name === 'shattered');
  const gloom = storm ? clamp((storm.y + storm.h + 14 * TILE - mid) / (30 * TILE)) * (1 - dusk) : 0;
  if (gloom > 0) {
    ctx.globalAlpha = gloom * side;
    const g = ctx.createLinearGradient(0, 0, 0, viewH);
    g.addColorStop(0, '#1c1a38'); g.addColorStop(0.55, '#38325e'); g.addColorStop(1, '#5c4a78');
    ctx.fillStyle = g; ctx.fillRect(0, 0, viewW, viewH);
    clouds(ctx, cam, viewW, viewH, time, [[0.12, 'rgba(70, 62, 112, 0.55)', 90], [0.24, 'rgba(94, 80, 138, 0.4)', 130]]);
    ctx.globalAlpha = 1;
  }
  if (dusk <= 0) return;
  ctx.globalAlpha = dusk * side;
  const g = ctx.createLinearGradient(0, 0, 0, viewH);
  g.addColorStop(0, '#3a2a5e'); g.addColorStop(0.4, '#9a4e70'); g.addColorStop(0.72, '#ec9a62'); g.addColorStop(1, '#ffdc98');
  ctx.fillStyle = g; ctx.fillRect(0, 0, viewW, viewH);
  // Rays from the celestial realm
  for (let i = 0; i < 6; i++) {
    const rx = mod(i * 173 - cam.x * 0.18, viewW + 260) - 130, w = 26 + (i % 3) * 18, a = 0.1 + 0.05 * Math.sin(time * 0.4 + i * 2);
    ctx.fillStyle = `rgba(255, 240, 200, ${a})`;
    ctx.beginPath(); ctx.moveTo(rx, 0); ctx.lineTo(rx + w, 0); ctx.lineTo(rx + w * 2.2 - 110, viewH); ctx.lineTo(rx - w - 110, viewH); ctx.fill();
  }
  // Far towers on their own floating crags, two rows
  const drop = (mid - area.y - area.h * 0.55) * 0.12;
  for (const [slip, step, body, edge, s] of [[0.14, 210, '#a8606e', '#c87c74', 0.7], [0.28, 330, '#7c4460', '#a05c6a', 1]]) {
    for (let i = Math.floor((cam.x * slip) / step) - 1; i * step - cam.x * slip < viewW + 120; i++) {
      const h = hash(i * 7 + step), tx = i * step - cam.x * slip + (h % 90), ty = viewH * (0.62 + ((h >> 4) % 5) * 0.05) - drop * (1 + slip * 2);
      ctx.fillStyle = body;
      ctx.beginPath(); ctx.moveTo(tx - 70 * s, ty); ctx.lineTo(tx + 70 * s, ty); ctx.quadraticCurveTo(tx + 34 * s, ty + 30 * s, tx + 6 * s, ty + 74 * s); ctx.quadraticCurveTo(tx - 30 * s, ty + 30 * s, tx - 70 * s, ty); ctx.fill();
      for (let k = 0; k < 3; k++) {
        const bx = tx + (k - 1) * 36 * s + ((h >> k) % 8), bh = (44 + ((h >> (k * 3 + 2)) % 5) * 18) * s, bw = 11 * s;
        ctx.fillStyle = body; ctx.fillRect(bx - bw, ty - bh, bw * 2, bh + 1);
        poly(ctx, body, [bx - bw - 5 * s, ty - bh], [bx, ty - bh - 34 * s], [bx + bw + 5 * s, ty - bh]);
        ctx.fillStyle = edge; ctx.fillRect(bx - bw, ty - bh, 4 * s, bh);
        ctx.fillStyle = 'rgba(255, 226, 150, 0.85)'; ctx.fillRect(bx - 2 * s, ty - bh + 12 * s, 4 * s, 8 * s);
      }
    }
  }
  clouds(ctx, cam, viewW, viewH, time, [[0.2, 'rgba(255, 214, 180, 0.4)', 80], [0.36, 'rgba(255, 232, 206, 0.42)', 120]]);
  ctx.globalAlpha = 1;
}

function clouds(ctx, cam, viewW, viewH, time, rows) {
  for (const [slip, color, size] of rows) {
    ctx.fillStyle = color;
    const lap = viewW + size * 4;
    for (let i = 0; i < 6; i++) {
      const x = mod(i * lap / 6 + ((i * 97) % 60) - cam.x * slip - time * 5 * slip * 4, lap) - size * 2;
      const y = mod(((i * 137) % viewH) - cam.y * slip * 0.6, viewH + size) - size * 0.4;
      ctx.beginPath(); ctx.ellipse(x, y, size * 1.3, size * 0.24, 0, 0, TAU); ctx.ellipse(x - size * 0.3, y - size * 0.14, size * 0.6, size * 0.26, 0, 0, TAU); ctx.ellipse(x + size * 0.4, y - size * 0.1, size * 0.5, size * 0.2, 0, 0, TAU); ctx.fill();
    }
  }
}

// ---- The kingdom itself, in world coordinates, behind the player ----

export function drawDragonKingdom(ctx, time) {
  if (!area || !onScreen(area.x + area.w / 2, area.y + area.h / 2, area.w / 2 + 200, area.h / 2 + 200)) return;
  if (seal && onScreen(seal.x, seal.y, 260, 420)) drawSeal(ctx, seal, time);
  const fly = (near) => { for (const f of flyers) if ((f.scale > 0.6) === near && onScreen(f.x, f.y, 170 * f.scale, 170 * f.scale)) drawDragon(ctx, f.x, f.y + Math.sin(f.t * 0.8) * 14, f, f.look, time); };
  fly(false); // the small ones are further off, behind the buildings
  for (const b of buildings) {
    const K = KINDS[b.kind], [l, t, w, h] = K.box(b.size);
    if (!onScreen(b.x + l + w / 2, b.y + t + h / 2, w / 2 + 40, h / 2 + 40)) continue;
    stamp(ctx, `dragon-${b.kind}-${b.size}`, b.x, b.y, K.box(b.size), (c) => K.draw(c, b.size));
    K.lights?.(ctx, b, time);
  }
  for (const b of braziers) if (onScreen(b.x, b.y, 70, 110)) drawBrazier(ctx, b, time);
  for (const e of exits) if (e.kind === 'wind' && onScreen(e.x + e.w / 2, e.y + e.h / 2, 120, e.h / 2 + 60)) drawWind(ctx, e, time);
  for (const d of dragons) if (onScreen(d.x, d.y - 40 * d.scale, 190 * d.scale, 130 * d.scale)) drawDragon(ctx, d.x, d.y + 1, d, d.look, time);
  fly(true);
}

// The gate of the celestial realm, hanging shut in the celestial wind (wind.js): rings of gold round two doors of light, chained.
function drawSeal(ctx, s, time) {
  const beat = 0.5 + 0.5 * Math.sin(time * 0.8);
  ctx.save(); ctx.translate(s.x, s.y);
  halo(ctx, 0, 0, 230, STAR, 0.4 + 0.15 * beat);
  for (let i = 0; i < 5; i++) { // a little of its light leaks out, down onto the throne
    const a = -0.32 + i * 0.16, g = ctx.createLinearGradient(0, 40, 0, 520);
    g.addColorStop(0, `rgba(${STAR}, ${0.2 + 0.06 * Math.sin(time * 0.7 + i * 2)})`); g.addColorStop(1, `rgba(${STAR}, 0)`);
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(a * 90 - 5, 40); ctx.lineTo(a * 90 + 5, 40); ctx.lineTo(a * 620 + 32, 520); ctx.lineTo(a * 620 - 32, 520); ctx.fill();
  }
  disc(ctx, GOLD, 0, 0, 78); disc(ctx, '#8a5c1c', 0, 0, 69); disc(ctx, '#dcecff', 0, 0, 62);
  const g = ctx.createRadialGradient(0, 0, 4, 0, 0, 62);
  g.addColorStop(0, '#ffffff'); g.addColorStop(0.6, '#bcd8fa'); g.addColorStop(1, '#7c9ee0');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 60, 0, TAU); ctx.fill();
  ctx.save(); ctx.rotate(time * 0.06); // the outer ring of runes turns, very slowly
  ctx.strokeStyle = GOLD_LIGHT; ctx.lineWidth = 3;
  for (let i = 0; i < 12; i++) { ctx.rotate(TAU / 12); ctx.beginPath(); ctx.moveTo(0, -70); ctx.lineTo(i % 3 ? 4 : 0, -76); ctx.moveTo(-4, -73); ctx.lineTo(4, -73); ctx.stroke(); }
  ctx.restore();
  ctx.strokeStyle = GOLD; ctx.lineWidth = 4; // the doors, with a star of eight points on them
  ctx.beginPath(); ctx.moveTo(0, -60); ctx.lineTo(0, 60); ctx.stroke();
  ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(0, 0, 40, 0, TAU); ctx.stroke();
  ctx.fillStyle = GOLD_LIGHT; ctx.beginPath();
  for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU, r = i % 2 ? 9 : i % 4 ? 22 : 34; ctx[i ? 'lineTo' : 'moveTo'](Math.sin(a) * r, -Math.cos(a) * r); }
  ctx.fill();
  ctx.strokeStyle = '#6a4a78'; ctx.lineWidth = 6; ctx.setLineDash([9, 4]); // two chains across it
  ctx.beginPath(); ctx.moveTo(-66, -44); ctx.lineTo(66, 44); ctx.moveTo(66, -44); ctx.lineTo(-66, 44); ctx.stroke(); ctx.setLineDash([]);
  disc(ctx, '#4a2f58', 0, 0, 13); disc(ctx, GOLD_LIGHT, 0, 0, 5);
  ctx.restore();
}

// A bowl of dragon fire on three claws.
function drawBrazier(ctx, b, time) {
  const f = 0.85 + 0.15 * Math.sin(time * 9 + b.seed) * Math.sin(time * 5.3 + b.seed);
  halo(ctx, b.x, b.y - 44, 62, FIRE, 0.38 * f);
  stamp(ctx, 'dragon-brazier', b.x, b.y, [-18, -42, 36, 44], (c) => {
    c.strokeStyle = DARK; c.lineWidth = 4; c.lineCap = 'round';
    c.beginPath(); c.moveTo(-3, -26); c.quadraticCurveTo(-14, -12, -10, -1); c.moveTo(3, -26); c.quadraticCurveTo(14, -12, 10, -1); c.moveTo(0, -26); c.lineTo(0, -2); c.stroke();
    c.fillStyle = STONE; c.beginPath(); c.moveTo(-15, -38); c.quadraticCurveTo(-10, -22, 0, -22); c.quadraticCurveTo(10, -22, 15, -38); c.fill();
    rect(c, GOLD, -16, -40, 32, 4);
  });
  for (const [w, h, color] of [[11, 27, '#ff7a2c'], [7.5, 19, '#ffb240'], [4, 11, '#fff0b0']]) {
    const s = Math.sin(time * 7 + b.seed + w) * 3, H = h * f;
    ctx.fillStyle = color; ctx.beginPath(); ctx.moveTo(b.x - w, b.y - 39); ctx.quadraticCurveTo(b.x - w, b.y - 39 - H * 0.5, b.x + s, b.y - 39 - H); ctx.quadraticCurveTo(b.x + w, b.y - 39 - H * 0.5, b.x + w, b.y - 39); ctx.fill();
  }
}

// The king's wind: a shaft of violet air rushing down through a ring of dragon horns.
function drawWind(ctx, e, time) {
  const x = e.x + e.w / 2, y = e.y + e.h, w = e.w / 2;
  const g = ctx.createLinearGradient(x - w, 0, x + w, 0);
  g.addColorStop(0, 'rgba(190, 160, 255, 0)'); g.addColorStop(0.5, 'rgba(214, 196, 255, 0.42)'); g.addColorStop(1, 'rgba(190, 160, 255, 0)');
  ctx.fillStyle = g; ctx.fillRect(x - w, e.y, w * 2, e.h);
  ctx.lineWidth = 2;
  for (let i = 0; i < 22; i++) { // streaks, going down
    const k = (time * (0.35 + (i % 4) * 0.06) + i * 0.137) % 1, sx = x + Math.sin(i * 2.4 + k * 5) * w * 0.75, sy = e.y + k * (e.h - 30);
    ctx.strokeStyle = `rgba(250, 244, 255, ${0.75 * Math.sin(k * Math.PI)})`; ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx + 2, sy + 26); ctx.stroke();
  }
  for (let i = 0; i < 3; i++) { const k = (time * 0.7 + i / 3) % 1, ay = y - 130 + k * 84; ctx.fillStyle = `rgba(255, 246, 214, ${Math.sin(k * Math.PI) * 0.95})`; ctx.beginPath(); ctx.moveTo(x - 12, ay - 11); ctx.lineTo(x, ay); ctx.lineTo(x + 12, ay - 11); ctx.lineTo(x, ay - 5); ctx.fill(); }
  ctx.fillStyle = 'rgba(200, 176, 255, 0.55)'; ctx.beginPath(); ctx.ellipse(x, y - 2, w + 4, 7, 0, 0, TAU); ctx.fill();
  for (const s of [-1, 1]) {
    ctx.fillStyle = DARK; ctx.fillRect(x + s * (w + 12) - 13, y - 14, 26, 14); ctx.fillStyle = GOLD; ctx.fillRect(x + s * (w + 12) - 13, y - 17, 26, 4);
    ctx.fillStyle = '#efe0c0'; ctx.beginPath(); ctx.moveTo(x + s * (w + 20), y - 17); ctx.quadraticCurveTo(x + s * (w + 30), y - 74, x + s * (w - 8), y - 100); ctx.quadraticCurveTo(x + s * (w + 12), y - 64, x + s * (w + 4), y - 17); ctx.fill();
  }
}

// A round-shouldered tower with a roof like folded wings, standing on (x, 0).
function tower(c, x, w, h) {
  rect(c, STONE, x - w / 2, -h, w, h); rect(c, LIGHT, x - w / 2, -h, w * 0.24, h); rect(c, DARK, x + w * 0.3, -h, w * 0.2, h);
  for (let y = 46; y < h - 20; y += 64) rect(c, DARK, x - w / 2, -y, w, 3);
  poly(c, DARK, [x - w / 2 - 12, -h], [x - w / 2 - 6, -h - 12], [x + w / 2 + 6, -h - 12], [x + w / 2 + 12, -h]);
  rect(c, GOLD, x - w / 2 - 9, -h - 14, w + 18, 4);
  c.fillStyle = WINE; c.beginPath(); c.moveTo(x - w / 2 - 14, -h - 14); c.quadraticCurveTo(x - w * 0.14, -h - w * 0.8, x, -h - 24 - w * 1.8); c.quadraticCurveTo(x + w * 0.14, -h - w * 0.8, x + w / 2 + 14, -h - 14); c.fill();
  c.fillStyle = '#a03850'; c.beginPath(); c.moveTo(x - w / 2 - 14, -h - 14); c.quadraticCurveTo(x - w * 0.14, -h - w * 0.8, x, -h - 24 - w * 1.8); c.quadraticCurveTo(x - w * 0.06, -h - w * 0.6, x - w * 0.12, -h - 14); c.fill();
  for (const s of [-1, 1]) { c.fillStyle = '#efe0c0'; c.beginPath(); c.moveTo(x + s * (w / 2 + 4), -h - 14); c.quadraticCurveTo(x + s * (w / 2 + 28), -h - 22, x + s * (w / 2 + 22), -h - 48); c.quadraticCurveTo(x + s * (w / 2 + 16), -h - 28, x + s * (w / 2 - 6), -h - 20); c.fill(); }
  disc(c, GOLD_LIGHT, x, -h - 26 - w * 1.8, 4);
}
const window_ = (c, x, y, w, h) => { arch(c, GOLD, x, y + 3, w + 7, h + 9); arch(c, '#4a1a20', x, y, w, h); arch(c, '#ffb858', x, y, w - 3, h - 3); arch(c, '#ffe6a4', x, y, w * 0.45, h * 0.62); };
function goldHeap(c, w, h) {
  c.fillStyle = '#a8741c'; c.beginPath(); c.moveTo(-w / 2, 0); c.quadraticCurveTo(-w * 0.3, -h * 0.9, 0, -h); c.quadraticCurveTo(w * 0.3, -h * 0.9, w / 2, 0); c.fill();
  for (let i = 0; i < w * h / 34; i++) {
    const u = ((hash(i) % 997) / 997) * 2 - 1, top = h * (1 - Math.abs(u) ** 1.7), y = -((hash(i * 3 + 1) % 991) / 991) * top;
    c.fillStyle = [GOLD, '#f0c050', GOLD_LIGHT, '#c88a28'][i % 4]; c.beginPath(); c.ellipse(u * w * 0.48, y - 1, 4, 2.4, (i % 5) * 0.5 - 1, 0, TAU); c.fill();
    if (i % 17 === 0) poly(c, ['#e04060', '#4ac0e0', '#7ae08a', '#c07af0'][(i / 17) % 4], [u * w * 0.48 - 4, y - 3], [u * w * 0.48, y - 8], [u * w * 0.48 + 4, y - 3], [u * w * 0.48, y + 2]);
  }
}

// Each kind: box(size) of its picture round its foot, draw() (once, then stamped) and lights() every frame.
const KINDS = {
  gate: { // two stone dragons' necks leaning together over the road
    box: () => [-150, -310, 300, 312],
    draw(c) {
      for (const s of [-1, 1]) {
        c.save(); c.scale(s, 1);
        rect(c, DARK, 82, -34, 58, 34); rect(c, GOLD, 78, -38, 66, 5);
        c.fillStyle = STONE; c.beginPath(); c.moveTo(88, -36); c.bezierCurveTo(98, -130, 146, -160, 118, -226); c.bezierCurveTo(108, -256, 74, -272, 50, -262); c.bezierCurveTo(88, -252, 86, -214, 98, -196); c.bezierCurveTo(116, -160, 128, -130, 136, -36); c.fill();
        c.fillStyle = LIGHT; c.beginPath(); c.moveTo(88, -36); c.bezierCurveTo(98, -130, 146, -160, 118, -226); c.bezierCurveTo(132, -160, 112, -130, 104, -36); c.fill();
        for (let i = 0; i < 6; i++) poly(c, DARK, [122 + i * 2, -60 - i * 28], [142 + Math.sin(i * 0.8) * 5, -72 - i * 28], [122 + i, -80 - i * 28]);
        c.fillStyle = STONE; c.beginPath(); c.ellipse(66, -254, 26, 18, -0.15, 0, TAU); c.fill(); poly(c, STONE, [62, -270], [18, -248], [20, -236], [62, -238]);
        poly(c, DARK, [58, -238], [22, -230], [58, -230]);
        poly(c, '#efe0c0', [74, -266], [104, -304], [116, -300], [88, -258]); poly(c, '#efe0c0', [30, -238], [33, -228], [37, -238]); disc(c, GOLD_LIGHT, 56, -256, 4);
        c.restore();
      }
    },
    lights(ctx, b, time) { for (const s of [-1, 1]) halo(ctx, b.x + s * 56, b.y - 256, 18, WARM, 0.6 + 0.3 * Math.sin(time * 2 + s)); },
  },
  den: { // a dragon's house: a dome of stone with a mouth big enough to walk in with your wings folded
    box: () => [-118, -176, 236, 178],
    draw(c) {
      c.fillStyle = STONE; c.beginPath(); c.moveTo(-112, 0); c.quadraticCurveTo(-108, -128, 0, -136); c.quadraticCurveTo(108, -128, 112, 0); c.fill();
      c.fillStyle = LIGHT; c.beginPath(); c.moveTo(-112, 0); c.quadraticCurveTo(-108, -128, 0, -136); c.quadraticCurveTo(-84, -112, -88, 0); c.fill();
      for (let i = 0; i < 5; i++) { const a = -0.8 + i * 0.4, x = Math.sin(a) * 104, y = -Math.cos(a) * 112 - 18; poly(c, WINE, [x - 13, y + 12], [x + Math.sin(a) * 20, y - 24], [x + 13, y + 12]); }
      arch(c, GOLD, 0, 0, 118, 104); arch(c, DARK, 0, 0, 106, 97); arch(c, '#6a2a24', 0, 0, 84, 74); arch(c, '#c86a34', 0, 0, 52, 44);
      for (const s of [-1, 1]) window_(c, s * 80, -46, 14, 30);
      emblem(c, 0, -116, 0.8);
    },
    lights(ctx, b, time) { halo(ctx, b.x, b.y - 26, 58, FIRE, 0.45 + 0.1 * Math.sin(time * 5 + b.seed)); },
  },
  spire: { // size: its height in tiles
    box: (n) => [-62, -n * TILE - 140, 124, n * TILE + 142],
    draw(c, n) { const h = n * TILE; tower(c, 0, 58, h); for (let y = 70; y < h - 16; y += 64) window_(c, 0, -y + 14, 15, 32); arch(c, GOLD, 0, 0, 32, 47); arch(c, NIGHT, 0, 0, 25, 42); },
    lights(ctx, b, time) { halo(ctx, b.x, b.y - b.size * TILE - 130, 24, WARM, 0.6 + 0.25 * Math.sin(time * 1.6 + b.seed)); },
  },
  hall: { // where the usurper king lies: open at the front, as wide as thirty-four tiles. It stands two tiles under its
    // deck row, behind the two steps of his dais.
    box: () => [-548, -456, 1096, 522],
    draw(c) {
      c.beginPath(); c.rect(-548, -456, 1096, 456); c.rect(-548, 0, 260, 32); c.rect(288, 0, 260, 32); c.rect(-548, 32, 196, 34); c.rect(352, 32, 196, 34); c.clip();
      c.translate(0, 64);
      for (const [x, w, h] of [[-490, 62, 330], [490, 62, 330], [-392, 48, 398], [392, 48, 398]]) { tower(c, x, w, h); for (let y = 90; y < h - 16; y += 64) window_(c, x, -y + 14, 15, 32); }
      // the back wall and its vault
      c.fillStyle = STONE; c.beginPath(); c.moveTo(-360, 0); c.lineTo(-360, -310); c.quadraticCurveTo(-200, -420, 0, -470); c.quadraticCurveTo(200, -420, 360, -310); c.lineTo(360, 0); c.fill();
      const g = c.createRadialGradient(0, -90, 30, 0, -140, 390); g.addColorStop(0, '#a04a34'); g.addColorStop(0.5, '#5c2234'); g.addColorStop(1, '#2c1428');
      c.fillStyle = g; c.beginPath(); c.moveTo(-338, 0); c.lineTo(-338, -296); c.quadraticCurveTo(-190, -396, 0, -442); c.quadraticCurveTo(190, -396, 338, -296); c.lineTo(338, 0); c.fill();
      for (const [x, h] of [[-226, 214], [226, 214], [-118, 262], [118, 262]]) { // tall windows, full of evening
        arch(c, GOLD, x, -52, 62, h); arch(c, '#ffb466', x, -55, 52, h - 9); arch(c, '#ffe4a8', x, -55, 30, h - 70); rect(c, DARK, x - 2, -h - 40, 4, h - 14); rect(c, DARK, x - 27, -150, 54, 4);
      }
      // the old kings, scratched out, and over them his own broken crown in the round window
      disc(c, GOLD, 0, -344, 54); disc(c, '#2a1c4c', 0, -344, 47); emblem(c, 0, -342, 2.3);
      for (let i = 0; i < 8; i++) { const a = i * TAU / 8; disc(c, GOLD_LIGHT, Math.cos(a) * 41, -344 + Math.sin(a) * 41, 2.5); }
      for (const x of [-338, -172, 172, 338]) { // columns, each with a stone dragon's claw round its foot
        rect(c, LIGHT, x - 17, -306, 34, 306); rect(c, PALE, x - 17, -306, 9, 306); rect(c, STONE, x + 8, -306, 9, 306);
        rect(c, GOLD, x - 24, -312, 48, 10); rect(c, GOLD, x - 22, -14, 44, 14);
        for (let i = -1; i <= 1; i++) poly(c, '#efe0c0', [x + i * 13 - 6, -14], [x + i * 13 + 6, -14], [x + i * 15, 0]);
      }
      for (const x of [-282, 282, -62, 62]) { // long banners
        const y = Math.abs(x) > 100 ? -306 : -266, h = Math.abs(x) > 100 ? 170 : 128;
        rect(c, GOLD, x - 24, y, 48, 5); poly(c, WINE, [x - 20, y + 5], [x + 20, y + 5], [x + 20, y + h], [x, y + h - 18], [x - 20, y + h]); rect(c, '#a03850', x - 20, y + 5, 6, h - 14); emblem(c, x, y + 46, 1.1);
      }
      rect(c, GOLD, -362, -6, 724, 6);
      c.strokeStyle = GOLD; c.lineWidth = 8; c.beginPath(); c.moveTo(-366, -312); c.quadraticCurveTo(-200, -424, 0, -474); c.quadraticCurveTo(200, -424, 366, -312); c.stroke();
      for (const s of [-1, 1]) { c.fillStyle = '#efe0c0'; c.beginPath(); c.moveTo(s * 6, -474); c.quadraticCurveTo(s * 56, -478, s * 66, -518); c.quadraticCurveTo(s * 84, -470, s * 30, -452); c.fill(); }
    },
    lights(ctx, b, time) {
      halo(ctx, b.x, b.y - 90, 330, FIRE, 0.26 + 0.03 * Math.sin(time * 3));
      for (let i = 0; i < 16; i++) { const k = (time * 0.05 + i / 16) % 1; ctx.fillStyle = `rgba(${WARM}, ${Math.sin(k * Math.PI) * 0.8})`; ctx.fillRect(b.x + Math.sin(i * 2.4 + k * 4) * 290, b.y - k * 300, 2, 2); } // embers
    },
  },
  hoard: { // the treasury, its doors open on a heap of gold
    box: () => [-124, -216, 248, 218],
    draw(c) {
      rect(c, STONE, -112, -132, 224, 132); rect(c, LIGHT, -112, -132, 28, 132); rect(c, GOLD, -118, -138, 236, 7);
      c.fillStyle = WINE; c.beginPath(); c.moveTo(-124, -138); c.quadraticCurveTo(-40, -160, 0, -212); c.quadraticCurveTo(40, -160, 124, -138); c.fill();
      emblem(c, 0, -156, 1.3);
      arch(c, GOLD, 0, 0, 134, 124); arch(c, NIGHT, 0, 0, 120, 116); c.save(); c.beginPath(); c.rect(-60, -116, 120, 116); c.clip(); goldHeap(c, 130, 62); c.restore();
      for (const s of [-1, 1]) { rect(c, GOLD, s * 88 - 10, -92, 20, 60); rect(c, DARK, s * 88 - 7, -89, 14, 54); }
    },
    lights(ctx, b, time) {
      halo(ctx, b.x, b.y - 34, 74, WARM, 0.5);
      for (let i = 0; i < 5; i++) { const k = (time * 0.6 + i * 0.37) % 1, x = b.x + Math.sin(i * 4.1) * 46, y = b.y - 12 - (i % 3) * 13, r = Math.sin(k * Math.PI) * 5; ctx.fillStyle = 'rgba(255, 250, 220, 0.95)'; ctx.fillRect(x - r, y - 0.7, r * 2, 1.4); ctx.fillRect(x - 0.7, y - r, 1.4, r * 2); }
    },
  },
  statue: { // the kings before him: every one has lost its head
    box: () => [-60, -170, 120, 172],
    draw(c) {
      rect(c, DARK, -46, -34, 92, 34); rect(c, STONE, -42, -46, 84, 14); rect(c, GOLD, -46, -36, 92, 4);
      c.fillStyle = LIGHT; c.beginPath(); c.moveTo(-34, -46); c.quadraticCurveTo(-40, -92, -4, -104); c.lineTo(6, -140); c.lineTo(14, -134); c.lineTo(20, -142); c.lineTo(28, -128); c.quadraticCurveTo(32, -80, 30, -46); c.fill();
      c.fillStyle = PALE; c.beginPath(); c.moveTo(8, -128); c.quadraticCurveTo(24, -90, 18, -46); c.lineTo(30, -46); c.quadraticCurveTo(34, -90, 27, -128); c.fill();
      c.fillStyle = STONE; c.beginPath(); c.moveTo(-4, -100); c.lineTo(-28, -166); c.quadraticCurveTo(-52, -120, -54, -66); c.quadraticCurveTo(-42, -82, -36, -62); c.quadraticCurveTo(-26, -78, -12, -62); c.fill();
      c.strokeStyle = LIGHT; c.lineWidth = 3; c.beginPath(); c.moveTo(-28, -166); c.lineTo(-36, -62); c.moveTo(-28, -166); c.lineTo(-12, -62); c.stroke();
      rect(c, LIGHT, 14, -60, 12, 14); rect(c, LIGHT, -30, -56, 16, 10);
      c.strokeStyle = DARK; c.lineWidth = 1.5; c.beginPath(); c.moveTo(8, -120); c.lineTo(14, -106); c.lineTo(8, -92); c.lineTo(13, -78); c.stroke();
    },
  },
  roost: { // a tall crooked perch with a nest of branches, for the young ones
    box: () => [-84, -206, 168, 208],
    draw(c) {
      c.strokeStyle = DARK; c.lineCap = 'round'; c.lineWidth = 17; c.beginPath(); c.moveTo(-8, 0); c.quadraticCurveTo(10, -60, -6, -126); c.stroke();
      c.lineWidth = 9; c.beginPath(); c.moveTo(0, -62); c.quadraticCurveTo(34, -78, 52, -112); c.moveTo(-6, -120); c.lineTo(-46, -148); c.moveTo(-6, -120); c.lineTo(34, -146); c.stroke();
      c.strokeStyle = STONE; c.lineWidth = 4; c.beginPath(); c.moveTo(-13, -4); c.quadraticCurveTo(4, -60, -11, -122); c.stroke();
      for (let i = 0; i < 26; i++) { const h = hash(i); c.strokeStyle = ['#8a5a34', '#6a4028', '#b07c48'][i % 3]; c.lineWidth = 4; const y = -146 - (h % 20), x = ((h >> 5) % 60) - 30; c.beginPath(); c.moveTo(x - 36, y - 6 + ((h >> 9) % 8)); c.quadraticCurveTo(x, y + 10, x + 36, y - 4); c.stroke(); }
      for (const [x, color] of [[-20, '#5a8ab8'], [2, '#d88a3c'], [22, '#8ab058']]) { c.fillStyle = color; c.beginPath(); c.ellipse(x, -170, 11, 15, 0, 0, TAU); c.fill(); c.fillStyle = 'rgba(255, 255, 255, .4)'; c.beginPath(); c.ellipse(x - 4, -176, 3, 5, 0.3, 0, TAU); c.fill(); }
    },
  },
  garden: { // size: its width in tiles
    box: (n) => [-n * 16 - 8, -84, n * 32 + 16, 86],
    draw(c, n) {
      const w = n * 32;
      rect(c, DARK, -w / 2, -16, w, 16); rect(c, GOLD, -w / 2 - 4, -19, w + 8, 4);
      for (let i = 0; i < n * 5; i++) {
        const x = -w / 2 + 10 + (i / (n * 5)) * (w - 16), h = 20 + (hash(i + n) % 40), lean = ((hash(i * 5) % 13) - 6);
        c.strokeStyle = i % 2 ? '#7a8a3c' : '#5a6e38'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(x, -18); c.quadraticCurveTo(x, -18 - h * 0.6, x + lean, -18 - h); c.stroke();
        for (let k = -2; k <= 2; k++) { c.save(); c.translate(x + lean, -18 - h); c.rotate(k * 0.42); c.fillStyle = ['#ff7a2c', '#ffa83a', '#e8506a'][i % 3]; c.beginPath(); c.moveTo(-3, 0); c.quadraticCurveTo(-4, -9, 0, -15); c.quadraticCurveTo(4, -9, 3, 0); c.fill(); c.restore(); }
        disc(c, '#fff0b0', x + lean, -20 - h, 2);
      }
    },
  },
  banner: {
    box: () => [-30, -190, 60, 192],
    draw(c) {
      rect(c, DARK, -8, -8, 16, 8); rect(c, GOLD, -2.5, -176, 5, 170); poly(c, GOLD_LIGHT, [-6, -176], [0, -188], [6, -176]);
      rect(c, GOLD, -24, -168, 48, 4); poly(c, WINE, [-21, -164], [21, -164], [21, -66], [0, -82], [-21, -66]); rect(c, '#a03850', -21, -164, 6, 96); emblem(c, 0, -128, 1.15);
    },
  },
};

// ---- The two who talk (traders.js) ----

const HEAD = { x: 58, y: -44 }; // where drawDragon puts the head of a dragon that isn't flying, from the middle of its body
const breath = (time) => Math.sin(time * 1.8) * 2.5;

// The usurper king on his hoard: near-black, with a halo that broke when he fell and a crown that isn't his.
export function drawKingsHoard(ctx, t) {
  stamp(ctx, 'dragon-kings-hoard', t.x, t.y, [-250, -60, 500, 62], (c) => goldHeap(c, 490, 40));
}
export function drawKing(ctx, t, time) {
  const s = 2.1, x = t.x + 46, y = t.y - 26, f = -1;
  const hx = x + f * HEAD.x * s, hy = y + (-24 + HEAD.y + breath(time)) * s;
  halo(ctx, hx, hy - 14, 130, STAR, 0.34);
  ctx.save(); ctx.translate(hx + 12, hy - 24); ctx.rotate(-0.25 + Math.sin(time * 0.5) * 0.05); // the broken halo, behind his horns
  ctx.lineCap = 'butt';
  for (const [w, color] of [[9, '#8a6420'], [5, GOLD_LIGHT]]) { ctx.strokeStyle = color; ctx.lineWidth = w; ctx.beginPath(); ctx.arc(0, 0, 66, 0.1, 4.1); ctx.stroke(); ctx.beginPath(); ctx.arc(3, -6, 66, 4.5, 5.5); ctx.stroke(); }
  for (let i = 0; i < 9; i++) { const a = 0.3 + i * 0.44; ctx.fillStyle = `rgba(${STAR}, ${0.6 + 0.4 * Math.sin(time * 2 + i)})`; ctx.beginPath(); ctx.arc(Math.cos(a) * 76, Math.sin(a) * 76, 2.6, 0, TAU); ctx.fill(); }
  ctx.restore();
  const jaw = t.near ? 0.3 + 0.25 * Math.max(0, Math.sin(time * 3.4)) : Math.max(0, Math.sin(time * 0.5) - 0.9) * 6;
  drawDragon(ctx, x, y, { facing: f, scale: s, lying: true, jaw }, KING, time);
  // Stars still burn in his hide, and the crown sits between his horns.
  for (let i = 0; i < 12; i++) { ctx.fillStyle = `rgba(230, 240, 255, ${0.35 + 0.35 * Math.sin(time * 1.7 + i * 2.1)})`; ctx.beginPath(); ctx.arc(x + Math.sin(i * 2.4) * 74, y - 62 + Math.cos(i * 3.7) * 30, 1.7, 0, TAU); ctx.fill(); }
  ctx.save(); ctx.translate(hx + 8, hy - 26); ctx.rotate(0.1); ctx.scale(1.35, 1.35);
  poly(ctx, '#a8741c', [-17, 4], [-20, -20], [-10, -8], [-5, -17], [0, -10], [9, -8], [20, -20], [17, 4]);
  poly(ctx, GOLD_LIGHT, [-15, 0], [-18, -16], [-10, -5], [-5, -13], [0, -7], [9, -5], [18, -16], [15, 0]); rect(ctx, GOLD, -17, 0, 34, 5);
  disc(ctx, '#e04060', -10, 2.5, 2); disc(ctx, '#9ff0ff', 0, 2.5, 2.4); disc(ctx, '#e04060', 10, 2.5, 2); disc(ctx, '#fff', -19, -20, 2); disc(ctx, '#fff', 19, -20, 2);
  ctx.restore();
}

// The keeper of the hoard: a small old dragon with spectacles, by a counter with scales on it.
export function drawHoardStall(ctx, t) {
  stamp(ctx, 'dragon-hoard-stall', t.x, t.y, [-64, -66, 128, 68], (c) => {
    c.save(); c.translate(42, 0); goldHeap(c, 40, 14); c.restore();
    rect(c, DARK, -58, -24, 40, 24); rect(c, WINE, -58, -20, 40, 12); rect(c, GOLD, -61, -28, 46, 5); // the counter, and scales for weighing gold
    rect(c, GOLD, -39, -54, 3, 27); rect(c, GOLD, -54, -54, 33, 3);
    c.strokeStyle = GOLD_LIGHT; c.lineWidth = 1; c.beginPath(); c.moveTo(-53, -52); c.lineTo(-58, -40); c.moveTo(-53, -52); c.lineTo(-48, -40); c.moveTo(-22, -52); c.lineTo(-27, -36); c.moveTo(-22, -52); c.lineTo(-17, -36); c.stroke();
    c.fillStyle = GOLD; c.beginPath(); c.arc(-53, -40, 6, 0, Math.PI); c.fill(); c.beginPath(); c.arc(-22, -36, 6, 0, Math.PI); c.fill(); disc(c, '#4ac0e0', -53, -41, 3);
  });
}
// The oldest of the dragons, who teaches the skies' last spells (teachers.js): ash grey, with embers still in it.
const FLAME_KEEPER = { ...LOOKS[2], back: '#2e2a30', body: '#5e5660', light: '#a89ea4', belly: '#ffb05a', plate: '#c8743a', wing: '#8a4a3a', wingFar: '#4a2a2a', bone: '#1c181c', eye: '#ffc04a', ember: '255, 140, 60' };
export const drawFlameKeeper = (ctx, t, time) =>
  drawDragon(ctx, t.x, t.y + 1, { facing: t.dir, scale: 0.78, jaw: t.near ? 0.2 + 0.2 * Math.max(0, Math.sin(time * 3)) : 0 }, FLAME_KEEPER, time);

// The alchemist of the kingdom (shopkeepers.js): slate blue, with a taste for gold.
const BREWER = { ...LOOKS[4], belly: '#ffd89a', plate: '#d8a848', eye: '#ffb03a', ember: '255, 220, 130' };
export const drawBrewDragon = (ctx, t, time) =>
  drawDragon(ctx, t.x + 6, t.y + 1, { facing: t.dir, scale: 0.55, jaw: t.near ? 0.2 + 0.2 * Math.max(0, Math.sin(time * 3.4)) : 0 }, BREWER, time);

export function drawHoardKeeper(ctx, t, time) {
  const s = 0.62, x = t.x + 8, f = t.dir;
  drawDragon(ctx, x, t.y + 1, { facing: f, scale: s, jaw: t.near ? 0.25 + 0.25 * Math.max(0, Math.sin(time * 4)) : 0 }, KEEPER, time);
  const hx = x + f * (HEAD.x + 7) * s, hy = t.y + 1 + (-30 + HEAD.y - 4 + breath(time)) * s; // spectacles on the snout
  ctx.strokeStyle = GOLD_LIGHT; ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.arc(hx, hy, 4.4, 0, TAU); ctx.moveTo(hx + f * 4.4, hy); ctx.lineTo(hx + f * 9, hy + 0.5); ctx.moveTo(hx - f * 4.4, hy); ctx.lineTo(hx - f * 10, hy - 2); ctx.stroke();
}
