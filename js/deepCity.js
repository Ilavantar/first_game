// The city of the deep folk, at the bottom of the world: one cavern as wide as the sea over it, lit by the Heart of
// the Sea, a pearl as big as a house that hangs over the throne. Towers of green marble and gold stand along a great avenue
// and hang from the roof, two colossi hold up their tridents to the Heart, and behind it all the rest of the city fades
// off into the blue, with a whale of light swimming over it. The deep folk go about their business; they don't talk
// yet, but for the trader (traders.js). Nothing hunts here, and the Heart keeps the water alive: anyone can breathe it.
// Everything here is scenery, laid out in levels/meadow/deepCity.js (`deepCity`). The rising tide is an exit there.
import { TILE } from './level.js';
import { boxOf } from './physics.js';
import { onScreen } from './view.js';
import { stamp } from './sprites.js';
import { exits } from './landmarks.js';

const TAU = Math.PI * 2;
let area = null, heart = null, inCity = false, known = false;
let buildings = [], lamps = [], coral = [], folk = [], riders = [];

const DARK = '#173c4e', STONE = '#2f6a7c', LIGHT = '#5fa8b2', PALE = '#b4e4de', GOLD = '#d8a848', GOLD_LIGHT = '#ffe09a', DEEP = '#0c2230';
const GLOW = '110, 250, 230', WARM = '255, 224, 150', PEARL = '225, 250, 255';
const ROBES = ['#2a7a8c', '#6a4a9a', '#b8863a', '#a8465e', '#3a8a64'];
const SKIN = ['#8cc8d0', '#a8b4e0', '#98d0b8'];
const CORAL = [['#e0608a', '255, 130, 180'], ['#e8a040', '255, 200, 110'], ['#8a6ae0', '180, 150, 255'], ['#3ac0a8', '110, 250, 220']];

export function setupDeepCity(level) {
  const D = level.deepCity ?? {};
  area = D.area ? { x: D.area[0] * TILE, y: D.area[2] * TILE, w: D.area[1] * TILE, h: (D.area[3] - D.area[2]) * TILE } : null;
  heart = D.heart ? { x: D.heart[0] * TILE, y: D.heart[1] * TILE } : null;
  inCity = false;
  buildings = (D.buildings ?? []).map(([c, r, kind, size], i) => {
    if (!KINDS[kind]) throw new Error(`deepCity: unknown building '${kind}'`);
    return { x: c * TILE, y: r * TILE, kind, size: size ?? 1, seed: i * 1.7 };
  });
  lamps = (D.lamps ?? []).map(([c, r], i) => ({ x: c * TILE, y: r * TILE, seed: i * 2.1 }));
  coral = (D.coral ?? []).map(([c, r, size], i) => ({ x: c * TILE, y: r * TILE, size: size ?? 1, hue: i % CORAL.length, seed: i * 1.9 }));
  const swimmer = (speed) => ([c, r, range], i) => ({
    home: c * TILE, x: c * TILE, y: r * TILE, range: range * TILE, dir: i % 2 ? 1 : -1, speed: speed + (i * 7) % 13, pause: i % 3, t: i * 1.7,
    robe: ROBES[i % ROBES.length], skin: SKIN[i % SKIN.length], staff: i % 3 === 0,
  });
  folk = (D.folk ?? []).map(swimmer(24));
  riders = (D.riders ?? []).map(swimmer(70));
}

export function updateDeepCity(dt) {
  for (const f of folk) swim(f, dt, 1);
  for (const f of riders) swim(f, dt, 0);
}
function swim(f, dt, rests) {
  f.t += dt;
  if (f.pause > 0) { f.pause -= dt; return; }
  f.x += f.dir * f.speed * dt;
  if ((f.x - f.home) * f.dir > f.range) { f.dir = -f.dir; f.pause = rests * (1 + Math.random() * 3); }
  else if (rests && Math.random() < dt * 0.12) f.pause = 1 + Math.random() * 2;
}

export const inDeepCity = (p) => {
  if (!area) return false;
  const b = boxOf(p);
  return b.x + b.w > area.x && b.x < area.x + area.w && b.y > area.y && b.y < area.y + area.h;
};

export const cityFloor = () => area.y + area.h;

// A message when you come into the city, otherwise null.
export function deepCityNote(p) {
  const inside = inDeepCity(p);
  const msg = !inside || inCity ? null : known ? 'The city of the deep folk. You\'re safe here'
    : 'The city of the deep folk, at the bottom of the world. You\'re safe here, and the water is good to breathe';
  if (msg) known = true;
  inCity = inside;
  return msg;
}

// How much of the city's light reaches (x, y): 1 inside it, fading to 0 on the way out through the roof.
export function deepCityGlow(x, y) {
  if (!area) return 0;
  const dx = Math.max(area.x - x, x - area.x - area.w, 0), dy = Math.max(area.y + 5 * TILE - y, y - area.y - area.h, 0);
  return Math.max(0, 1 - Math.hypot(dx, dy) / (12 * TILE));
}

function halo(ctx, x, y, r, rgb, a) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, `rgba(${rgb}, ${a})`); g.addColorStop(1, `rgba(${rgb}, 0)`);
  ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
}
const poly = (ctx, color, ...pts) => { ctx.fillStyle = color; ctx.beginPath(); pts.forEach(([x, y], i) => ctx[i ? 'lineTo' : 'moveTo'](x, y)); ctx.fill(); };
const rect = (ctx, color, x, y, w, h) => { ctx.fillStyle = color; ctx.fillRect(x, y, w, h); };
// An arched opening standing on (x, y).
const arch = (ctx, color, x, y, w, h) => { ctx.fillStyle = color; ctx.beginPath(); ctx.moveTo(x - w / 2, y); ctx.lineTo(x - w / 2, y - h + w / 2); ctx.arc(x, y - h + w / 2, w / 2, Math.PI, 0); ctx.lineTo(x + w / 2, y); ctx.fill(); };
const hash = (i) => ((i * 73856093) ^ 0x5bd1e995) >>> 3;

// ---- The far city, behind the tiles. It moves slower than the city as you swim, so the cavern feels endless ----

export function drawFarCity(ctx, cam, viewW, viewH) {
  if (!area) return;
  const y0 = Math.max(area.y - 3 * TILE, cam.y), y1 = cam.y + viewH, x0 = cam.x, x1 = cam.x + viewW;
  if (y0 >= y1) return;
  const base = area.y + area.h, time = performance.now() / 1000;
  ctx.save();
  ctx.beginPath(); ctx.rect(x0, y0, viewW, y1 - y0); ctx.clip();
  const g = ctx.createLinearGradient(0, area.y - 3 * TILE, 0, base);
  g.addColorStop(0, 'rgba(11, 26, 52, 0)'); g.addColorStop(0.12, '#0c2644'); g.addColorStop(0.35, '#0f3350'); g.addColorStop(0.75, '#1d6478'); g.addColorStop(1, '#2f8a92');
  ctx.fillStyle = g; ctx.fillRect(x0, y0, viewW, y1 - y0);
  // The light of the Heart, on the water behind it
  if (onScreen(heart.x, heart.y, 1150, 1150)) halo(ctx, heart.x, heart.y, 1100, '150, 240, 240', 0.34);
  // Two rows of towers, the further one paler
  for (const [slip, step, low, tall, body, edge, lit] of [[0.72, 104, 330, 90, '#24707f', '#2f8391', 0.3], [0.5, 168, 260, 120, '#174f63', '#226a7c', 0.6]]) {
    const ox = cam.x * slip;
    for (let i = Math.floor((x0 - ox) / step) - 1; ox + i * step < x1 + 80; i++) {
      const h = hash(i + step), x = ox + i * step + h % 40, H = low + (h >> 3) % 6 * tall, w = 34 + (h >> 6) % 34, y = base - H;
      ctx.fillStyle = body;
      ctx.beginPath(); ctx.moveTo(x - w / 2, base); ctx.lineTo(x - w / 2 + 4, y + w); ctx.quadraticCurveTo(x - w * 0.42, y + 6, x, y - w * 0.9); ctx.quadraticCurveTo(x + w * 0.42, y + 6, x + w / 2 - 4, y + w); ctx.lineTo(x + w / 2, base); ctx.fill();
      ctx.fillStyle = edge; for (let k = 0.2; k < 1; k += 0.27) ctx.fillRect(x - w / 2 - 3, y + H * k, w + 6, 5);
      ctx.fillStyle = `rgba(${h & 1 ? WARM : GLOW}, ${lit})`;
      for (let wy = y + w + 14, n = 0; wy < base - 40; wy += 26, n++) if (![0.2, 0.47, 0.74].some((b) => wy < y + H * b + 9 && wy + 8 > y + H * b - 4)) for (let k = -1; k <= 1; k++) if ((h >> ((n + k + 1) % 14)) & 1) ctx.fillRect(x + k * w * 0.26 - 1.5, wy, 3, 8);
    }
    if (slip > 0.6) drawWhale(ctx, cam, viewW, time);
  }
  // Shoals of light drifting between the towers
  ctx.fillStyle = `rgba(${PEARL}, 0.5)`;
  for (let i = 0; i < 26; i++) {
    const x = x0 + (((i * 137 + time * 9 - cam.x * 0.35) % (viewW + 40)) + viewW + 40) % (viewW + 40) - 20, y = area.y + 90 + ((i * 211) % (area.h - 160)) + Math.sin(time * 0.6 + i) * 14;
    ctx.fillRect(x, y, 2, 2);
  }
  ctx.restore();
}

// A whale of light, crossing the cavern behind the first towers, over and over.
function drawWhale(ctx, cam, viewW, time) {
  const lap = 3600, at = ((time * 26) % lap) - lap / 2, x = heart.x + at + (cam.x + viewW / 2 - heart.x) * 0.6, y = area.y + 430 + Math.sin(time * 0.2) * 70;
  if (!onScreen(x, y, 260, 160)) return;
  const wag = Math.sin(time * 0.9);
  ctx.save(); ctx.translate(x, y); ctx.rotate(Math.cos(time * 0.2) * 0.08);
  halo(ctx, 0, 0, 250, '150, 235, 255', 0.24);
  ctx.fillStyle = 'rgba(165, 230, 245, 0.6)';
  ctx.beginPath(); ctx.moveTo(150, 4); ctx.bezierCurveTo(140, -46, 40, -58, -40, -30); ctx.quadraticCurveTo(-100, -12, -146, wag * 16); ctx.quadraticCurveTo(-90, 14, -40, 26); ctx.bezierCurveTo(30, 50, 130, 44, 150, 4); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-138, wag * 15); ctx.lineTo(-196, -28 + wag * 26); ctx.lineTo(-172, wag * 21); ctx.lineTo(-196, 26 + wag * 26); ctx.fill();
  ctx.beginPath(); ctx.moveTo(56, 26); ctx.quadraticCurveTo(24, 66 + wag * 14, -10, 78 + wag * 18); ctx.quadraticCurveTo(14, 46, 26, 28); ctx.fill();
  ctx.strokeStyle = 'rgba(230, 255, 255, 0.55)'; ctx.lineWidth = 2;
  ctx.beginPath(); for (let i = 0; i < 5; i++) { ctx.moveTo(140 - i * 5, 12 + i * 5); ctx.quadraticCurveTo(80, 22 + i * 6, 10, 18 + i * 5); } ctx.stroke();
  ctx.fillStyle = '#eafcff'; ctx.beginPath(); ctx.arc(104, 0, 3, 0, TAU); ctx.fill();
  for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.arc(80 - i * 22, -28 + Math.abs(i - 3) * 3, 1.8, 0, TAU); ctx.fill(); }
  ctx.restore();
}

// ---- The city itself ----

export function drawDeepCity(ctx, time) {
  if (!area || !onScreen(area.x + area.w / 2, area.y + area.h / 2, area.w / 2 + 400, area.h / 2 + 300)) return;
  if (onScreen(heart.x, heart.y, 900, 1200)) drawHeart(ctx, heart, time);
  for (const b of buildings) { // each with its own lights, so whatever stands in front of a building covers those too
    const K = KINDS[b.kind], [l, t, w, h] = K.box(b.size);
    if (!onScreen(b.x, b.y, Math.max(-l, l + w) + 60, Math.max(-t, t + h) + 60)) continue;
    stamp(ctx, `deep ${b.kind} ${b.size}`, b.x, b.y, [l, t, w, h], (c) => K.draw(c, b.size));
    K.lights(ctx, b, time);
  }
  for (const c of coral) if (onScreen(c.x, c.y, 90, 130)) stamp(ctx, `deep coral ${c.hue} ${c.size}`, c.x, c.y, [-62 * c.size, -104 * c.size, 124 * c.size, 106 * c.size], (k) => { k.scale(c.size, c.size); drawCoralTree(k, CORAL[c.hue][0]); });
  for (const l of lamps) if (onScreen(l.x, l.y, 30, 90)) stamp(ctx, 'deep lamp', l.x, l.y, [-14, -66, 28, 67], drawLamp);
  for (const f of riders) if (onScreen(f.x, f.y, 90, 90)) drawRider(ctx, f);
  for (const f of folk) if (onScreen(f.x, f.y, 50, 70)) drawDeepFolk(ctx, f);
}

// What glows, drawn over the water.
export function drawDeepCityLights(ctx, time) {
  if (!area || !onScreen(area.x + area.w / 2, area.y + area.h / 2, area.w / 2 + 400, area.h / 2 + 300)) return;
  for (const l of lamps) {
    if (!onScreen(l.x, l.y, 70, 130)) continue;
    const k = 0.8 + 0.2 * Math.sin(time * 1.6 + l.seed);
    halo(ctx, l.x, l.y - 56, 60, WARM, 0.36 * k);
    ctx.fillStyle = '#fff6d8'; ctx.beginPath(); ctx.arc(l.x, l.y - 56, 6, 0, TAU); ctx.fill();
  }
  for (const c of coral) {
    if (!onScreen(c.x, c.y, 120, 180)) continue;
    const k = 0.7 + 0.3 * Math.sin(time * 0.9 + c.seed), rgb = CORAL[c.hue][1], s = c.size;
    halo(ctx, c.x, c.y - 66 * s, 88 * s, rgb, 0.26 * k);
    ctx.fillStyle = `rgba(${rgb}, ${0.9 * k})`;
    for (const [x, y] of TWIGS) { ctx.beginPath(); ctx.arc(c.x + x * s, c.y - y * s, 3.4 * s, 0, TAU); ctx.fill(); }
  }
  for (const f of folk) if (onScreen(f.x, f.y, 50, 70)) { ctx.fillStyle = `rgba(${GLOW}, 0.9)`; const y = f.y + Math.sin(f.t * 1.2) * 4; ctx.beginPath(); ctx.arc(f.x + f.dir * 8, y - 31, 2, 0, TAU); ctx.fill(); if (f.staff) { halo(ctx, f.x + f.dir * 18, y - 36, 16, GLOW, 0.6); ctx.beginPath(); ctx.arc(f.x + f.dir * 18, y - 36, 3.4, 0, TAU); ctx.fill(); } }
  for (const e of exits) if (e.kind === 'tide' && onScreen(e.x + e.w / 2, e.y, 160, 700)) drawTide(ctx, e, time);
}

// The Heart of the Sea: a pearl as big as a house in turning rings of gold, with its light coming down in shafts.
function drawHeart(ctx, h, time) {
  const beat = 0.5 + 0.5 * Math.sin(time * 0.9) ** 3, R = 78;
  ctx.save(); ctx.translate(h.x, h.y);
  for (let i = 0; i < 9; i++) { // shafts of light
    const a = -0.95 + i * 0.2375 + Math.sin(time * 0.13 + i) * 0.05, w = 0.035 + 0.02 * Math.sin(time * 0.4 + i * 2.1), L = 1050;
    const g = ctx.createRadialGradient(0, 0, 60, 0, 0, L);
    g.addColorStop(0, `rgba(${PEARL}, ${0.17 + 0.05 * beat})`); g.addColorStop(1, `rgba(${PEARL}, 0)`);
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.sin(a - w) * L, Math.cos(a - w) * L); ctx.lineTo(Math.sin(a + w) * L, Math.cos(a + w) * L); ctx.fill();
  }
  halo(ctx, 0, 0, 300 + 40 * beat, '170, 245, 245', 0.5);
  halo(ctx, 0, 0, 150, '255, 255, 255', 0.5 + 0.2 * beat);
  const ring = (r, tilt, spin, front) => {
    ctx.save(); ctx.rotate(tilt); ctx.strokeStyle = front ? GOLD_LIGHT : '#9a7430'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.ellipse(0, 0, r, r * (0.2 + 0.12 * Math.sin(time * spin)), 0, front ? 0 : Math.PI, front ? Math.PI : TAU); ctx.stroke(); ctx.restore();
  };
  ring(136, 0.35 + Math.sin(time * 0.2) * 0.2, 0.5, false); ring(112, -0.6 + Math.sin(time * 0.17) * 0.2, 0.7, false);
  const g = ctx.createRadialGradient(-24, -28, 6, 0, 0, R);
  g.addColorStop(0, '#ffffff'); g.addColorStop(0.45, '#dcf8fa'); g.addColorStop(0.8, '#9adfe6'); g.addColorStop(1, '#7ab4e0');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, R + 3 * beat, 0, TAU); ctx.fill();
  ctx.strokeStyle = 'rgba(255, 190, 230, 0.5)'; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(0, 0, R - 14, 0.3, 1.7); ctx.stroke();
  ctx.strokeStyle = 'rgba(190, 255, 210, 0.45)'; ctx.beginPath(); ctx.arc(0, 0, R - 24, 0.6, 2.1); ctx.stroke();
  ring(136, 0.35 + Math.sin(time * 0.2) * 0.2, 0.5, true); ring(112, -0.6 + Math.sin(time * 0.17) * 0.2, 0.7, true);
  ctx.restore();
}

// The rising tide: a pillar of bubbling light between two horns of gold, going up.
function drawTide(ctx, e, time) {
  const x = e.x + e.w / 2, y = e.y + e.h, h = 370, w = e.w / 2;
  const g = ctx.createLinearGradient(0, y, 0, y - h);
  g.addColorStop(0, 'rgba(190, 255, 250, 0.7)'); g.addColorStop(1, 'rgba(120, 230, 255, 0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x - w, y); ctx.quadraticCurveTo(x - w * 0.5, y - 90, x - w * 0.55, y - h); ctx.lineTo(x + w * 0.55, y - h); ctx.quadraticCurveTo(x + w * 0.5, y - 90, x + w, y); ctx.fill();
  ctx.strokeStyle = 'rgba(240, 255, 255, 0.8)'; ctx.lineWidth = 1.6;
  for (let i = 0; i < 16; i++) { const k = (time * 0.45 + i / 16) % 1; ctx.globalAlpha = 1 - k; ctx.beginPath(); ctx.arc(x + Math.sin(k * 9 + i * 2.4) * w * 0.6, y - k * h, 2 + (i % 4) * 1.6, 0, TAU); ctx.stroke(); }
  ctx.globalAlpha = 1;
  for (const s of [-1, 1]) {
    ctx.fillStyle = GOLD; ctx.beginPath(); ctx.moveTo(x + s * (w + 16), y); ctx.quadraticCurveTo(x + s * (w + 26), y - 74, x + s * (w - 12), y - 104); ctx.quadraticCurveTo(x + s * (w + 8), y - 62, x + s * (w - 2), y); ctx.fill();
  }
  for (let i = 0; i < 3; i++) { const k = (time * 0.7 + i / 3) % 1, ay = y - 40 - k * 90; ctx.fillStyle = `rgba(255, 255, 255, ${Math.sin(k * Math.PI) * 0.9})`; ctx.beginPath(); ctx.moveTo(x - 11, ay); ctx.lineTo(x, ay - 11); ctx.lineTo(x + 11, ay); ctx.lineTo(x, ay - 5); ctx.fill(); }
}

function drawLamp(ctx) {
  rect(ctx, DARK, -9, -5, 18, 5); rect(ctx, GOLD, -2, -46, 4, 42);
  ctx.strokeStyle = GOLD; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, -56, 9, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
  poly(ctx, GOLD, [-11, -54], [-8, -52], [-10, -65]); poly(ctx, GOLD, [11, -54], [8, -52], [10, -65]);
}

const TWIGS = [[-46, 66], [-30, 92], [-12, 78], [4, 100], [22, 82], [38, 90], [52, 62], [-54, 44], [34, 58]];
function drawCoralTree(ctx, color) {
  ctx.strokeStyle = color; ctx.lineCap = 'round';
  ctx.lineWidth = 11; ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-5, -24, 0, -44); ctx.stroke();
  for (const [x, y] of TWIGS) { ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(0, -30); ctx.quadraticCurveTo(x * 0.35, -y * 0.8, x, -y); ctx.stroke(); }
}

// One of the deep folk: tall, robed, with fins for a crown. Some carry a staff with a light on it.
export function drawDeepFolk(ctx, f) {
  const y = f.y + Math.sin(f.t * 1.2) * 4, wave = Math.sin(f.t * (f.pause > 0 ? 1.6 : 4.5)) * 4;
  ctx.save(); ctx.translate(f.x, y); ctx.scale(f.dir, 1);
  ctx.fillStyle = f.robe; // the robe, trailing into fins
  ctx.beginPath(); ctx.moveTo(-7, -23); ctx.lineTo(7, -23); ctx.quadraticCurveTo(10, -4, 0, 10); ctx.quadraticCurveTo(-10, 20, -24, 22 + wave); ctx.quadraticCurveTo(-14, 10, -18, 4 + wave); ctx.quadraticCurveTo(-9, 0, -7, -23); ctx.fill();
  ctx.fillStyle = GOLD; ctx.fillRect(-7, -12, 16, 2.5); ctx.fillRect(-7, -24, 14, 2);
  ctx.strokeStyle = f.skin; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(4, -20); ctx.lineTo(12, -13); ctx.lineTo(18, -18 + wave * 0.3); ctx.stroke(); ctx.lineCap = 'butt';
  if (f.staff) { ctx.fillStyle = GOLD_LIGHT; ctx.fillRect(17, -36, 2, 42); }
  ctx.fillStyle = f.skin; ctx.beginPath(); ctx.ellipse(3, -31, 6, 7.5, 0.1, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-1, -36); ctx.lineTo(-12, -46); ctx.lineTo(-4, -41); ctx.lineTo(-2, -50); ctx.lineTo(3, -40); ctx.lineTo(9, -46); ctx.lineTo(8, -36); ctx.fill();
  ctx.fillStyle = '#0c2230'; ctx.fillRect(6, -33, 2.5, 2.2);
  ctx.restore();
}

// A rider on a great ray, off along the avenue.
function drawRider(ctx, f) {
  const y = f.y + Math.sin(f.t * 0.9) * 10, flap = Math.sin(f.t * 2.4) * 13;
  ctx.save(); ctx.translate(f.x, y); ctx.scale(f.dir, 1);
  ctx.strokeStyle = '#1a4458'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-34, 2); ctx.quadraticCurveTo(-60, 6 + flap * 0.4, -86, -flap * 0.4); ctx.stroke();
  ctx.fillStyle = '#1f5268'; ctx.beginPath(); ctx.moveTo(44, 0); ctx.quadraticCurveTo(12, -12, -40, 2); ctx.quadraticCurveTo(6, 16, 44, 0); ctx.fill();
  ctx.fillStyle = '#2f7288'; ctx.beginPath(); ctx.moveTo(30, -2); ctx.quadraticCurveTo(4, 4 + flap, -22, 26 + flap * 1.7); ctx.quadraticCurveTo(-18, 6, -32, 2); ctx.fill();
  ctx.fillStyle = `rgba(${GLOW}, 0.9)`; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(24 - i * 14, -1, 1.7, 0, TAU); ctx.fill(); }
  ctx.fillStyle = GOLD; ctx.fillRect(-9, -9, 16, 4);
  ctx.restore();
  drawDeepFolk(ctx, { x: f.x - f.dir * 2, y: y - 14 - Math.sin(f.t * 1.2) * 4, t: f.t, dir: f.dir, pause: 1, robe: f.robe, skin: f.skin, staff: true });
}

// ---- Buildings: a box round the foot, draw (at 0, 0), and the lights ----

// A window in a frame of gold, standing on (x, y). Which light burns in it (or none) depends on i.
const PANES = ['#ffdf94', '#ffdf94', '#6ee8d8', '#ffdf94', '#1b4a5c', '#6ee8d8', '#ffdf94'];
function pane(ctx, x, y, w, h, i = 0) {
  arch(ctx, GOLD, x, y + 1, w + 4, h + 3); arch(ctx, PANES[i % PANES.length], x, y, w, h);
  rect(ctx, GOLD, x - w / 2 - 4, y, w + 8, 3);
}
// Rows of windows that fit between two galleries, evenly spaced: the foot of each, counted up from lo.
function rows(lo, hi, h, gap) {
  const n = Math.floor((hi - lo + gap) / (h + gap)), left = hi - lo - n * h;
  return Array.from({ length: Math.max(0, n) }, (_, i) => lo + left * (i + 1) / (n + 1) + h * i);
}
const spireWide = (H, y) => (36 + H * 0.022) * (1 - 0.62 * (y / H) ** 1.4);
const HALL = [-352, -300, -248, -196, 196, 248, 300, 352]; // the throne hall's windows
const TOWERS = [[-392, 470, 34], [392, 470, 34], [-262, 580, 40], [262, 580, 40], [-134, 690, 44], [134, 690, 44]]; // its towers: [x, height, half width]

// Half the width of the great shell in front of them, this far up.
const shellWide = (y) => { if (y < 330) return 150; if (y > 600) return 0; const t = (y - 330) / 270; return 150 * Math.sqrt(1 - t * t * 0.9) * (1 - t * 0.35) + 6; };

const KINDS = {
  // A tower, tapering in tiers with rings of gold. Size: height in tiles.
  spire: {
    box: (s) => [-74, -s * TILE - 46, 148, s * TILE + 47],
    draw(ctx, s) {
      const H = s * TILE, w = (y) => spireWide(H, y);
      ctx.beginPath(); ctx.moveTo(-w(0), 0);
      for (let i = 0; i <= 20; i++) ctx.lineTo(-w(H * i / 20), -H * i / 20);
      for (let i = 20; i >= 0; i--) ctx.lineTo(w(H * i / 20), -H * i / 20);
      ctx.fillStyle = STONE; ctx.fill();
      ctx.save(); ctx.clip();
      ctx.fillStyle = DARK; ctx.beginPath(); ctx.moveTo(w(0), 0); for (let i = 0; i <= 20; i++) ctx.lineTo(w(H * i / 20) * 0.74, -H * i / 20); ctx.lineTo(w(0), -H); ctx.fill();
      ctx.fillStyle = LIGHT; ctx.beginPath(); ctx.moveTo(-w(0), 0); ctx.lineTo(-w(0) + 7, 0); ctx.lineTo(-w(H) + 4, -H); ctx.lineTo(-w(0), -H); ctx.fill();
      ctx.strokeStyle = 'rgba(180, 235, 230, 0.25)'; ctx.lineWidth = 1; ctx.beginPath(); for (let y = 24; y < H; y += 22) { ctx.moveTo(-80, -y); ctx.lineTo(80, -y - 6); } ctx.stroke();
      ctx.restore();
      for (let k = 0.24; k < 0.95; k += 0.24) { // galleries
        const y = -H * k, r = w(H * k) + 9;
        poly(ctx, DARK, [-r, y], [r, y], [r - 10, y + 15], [-r + 10, y + 15]); rect(ctx, GOLD, -r - 2, y - 5, r * 2 + 4, 5); rect(ctx, GOLD_LIGHT, -r - 2, y - 5, r * 2 + 4, 1.5);
      }
      for (let t = 0, i = Math.round(s); t < 4; t++) for (const y of rows(t ? H * 0.24 * t + 12 : 62, H * 0.24 * (t + 1) - 22, 24, 20)) {
        for (const x of w(y + 24) > 27 ? [-0.42, 0.42] : [0]) pane(ctx, x * w(y + 12), -y, 9, 21, i++);
      }
      poly(ctx, GOLD, [-w(H) - 5, -H], [w(H) + 5, -H], [3, -H - 34], [-3, -H - 34]);
      arch(ctx, GOLD, 0, 0, 30, 50); arch(ctx, '#c9a868', 0, 0, 22, 44); rect(ctx, DARK, -w(0) - 9, -9, w(0) * 2 + 18, 9); rect(ctx, GOLD, -w(0) - 9, -12, w(0) * 2 + 18, 3);
    },
    lights(ctx, b, time) {
      const H = b.size * TILE, k = 0.7 + 0.3 * Math.sin(time * 1.1 + b.seed);
      halo(ctx, b.x, b.y - H - 40, 52, PEARL, 0.55 * k); ctx.fillStyle = '#f4feff'; ctx.beginPath(); ctx.arc(b.x, b.y - H - 40, 6, 0, TAU); ctx.fill();
    },
  },
  // A spire growing down from the roof of the cavern, a lantern at its tip. Size: height in tiles.
  hanging: {
    box: (s) => [-68, -20, 136, s * TILE + 40],
    draw(ctx, s) {
      const H = s * TILE;
      poly(ctx, DARK, [-62, -20], [62, -20], [50, 12], [-50, 12]);
      ctx.fillStyle = STONE; ctx.beginPath(); ctx.moveTo(-46, 10); ctx.quadraticCurveTo(-40, H * 0.55, 0, H); ctx.quadraticCurveTo(40, H * 0.55, 46, 10); ctx.fill();
      ctx.fillStyle = DARK; ctx.beginPath(); ctx.moveTo(32, 10); ctx.quadraticCurveTo(28, H * 0.55, 0, H); ctx.quadraticCurveTo(40, H * 0.55, 46, 10); ctx.fill();
      for (const k of [0.1, 0.38, 0.66]) { const r = 47 * (1 - k ** 1.7) + 6; rect(ctx, GOLD, -r, H * k, r * 2, 6); poly(ctx, DARK, [-r, H * k + 6], [r, H * k + 6], [r - 9, H * k + 16], [-r + 9, H * k + 16]); }
      for (let t = 0, i = Math.round(s); t < 2; t++) for (const y of rows(H * (0.1 + 0.28 * t) + 22, H * (0.38 + 0.28 * t) - 8, 24, 16)) {
        for (const x of t || y > H * 0.3 ? [0] : [-15, 15]) pane(ctx, x, y + 22, 9, 20, i++);
      }
      rect(ctx, GOLD, -2, H - 4, 4, 14);
    },
    lights(ctx, b, time) {
      const H = b.size * TILE;
      halo(ctx, b.x, b.y + H + 12, 70, WARM, 0.45); ctx.fillStyle = '#fff6d8'; ctx.beginPath(); ctx.arc(b.x, b.y + H + 12, 7, 0, TAU); ctx.fill();
    },
  },
  // A house under a great shell of a dome. Size: a scale.
  dome: {
    box: (s) => [-126 * s, -186 * s, 252 * s, 187 * s],
    draw(ctx, s) {
      ctx.scale(s, s);
      rect(ctx, STONE, -108, -70, 216, 70); rect(ctx, DARK, 30, -70, 78, 70);
      for (let i = -4; i <= 4; i++) { rect(ctx, LIGHT, i * 26 - 4, -70, 8, 70); rect(ctx, GOLD, i * 26 - 6, -72, 12, 5); }
      for (let i = -4; i < 4; i++) if (i !== 0 && i !== -1) pane(ctx, i * 26 + 13, -14, 9, 38, i + 5);
      ctx.fillStyle = LIGHT; ctx.beginPath(); ctx.ellipse(0, -78, 102, 88, 0, Math.PI, 0); ctx.fill();
      ctx.fillStyle = STONE; ctx.beginPath(); ctx.moveTo(22, -78); ctx.quadraticCurveTo(30, -140, 0, -166); ctx.quadraticCurveTo(92, -156, 102, -78); ctx.fill();
      ctx.strokeStyle = PALE; ctx.lineWidth = 2.5; for (const k of [-0.75, -0.45, -0.15, 0.15, 0.45, 0.75]) { ctx.beginPath(); ctx.moveTo(k * 102, -78); ctx.quadraticCurveTo(k * 78, -146, 0, -166); ctx.stroke(); }
      rect(ctx, GOLD, -112, -82, 224, 9); rect(ctx, GOLD_LIGHT, -112, -82, 224, 2);
      poly(ctx, GOLD, [-10, -162], [10, -162], [0, -186]);
      arch(ctx, GOLD, 0, 0, 38, 62); arch(ctx, '#c9a868', 0, 0, 30, 56); rect(ctx, DARK, -120, -7, 240, 7);
    },
    lights(ctx, b, time) {
      const s = b.size;
      halo(ctx, b.x, b.y - 30 * s, 90 * s, WARM, 0.2);
      for (let i = -4; i <= 4; i++) { ctx.fillStyle = `rgba(${GLOW}, ${0.5 + 0.4 * Math.sin(time * 1.2 - i * 0.7)})`; ctx.beginPath(); ctx.arc(b.x + i * 26 * s, b.y - 77 * s, 2.6 * s, 0, TAU); ctx.fill(); }
    },
  },
  // An arch over the avenue, two sea serpents of gold meeting on its top.
  gate: {
    box: () => [-150, -300, 300, 301],
    draw(ctx) {
      for (const s of [-1, 1]) {
        rect(ctx, STONE, s * 104 - 26, -190, 52, 190); rect(ctx, s < 0 ? LIGHT : DARK, s * 104 - 26, -190, 7, 190);
        rect(ctx, DARK, s * 104 - 34, -14, 68, 14); rect(ctx, GOLD, s * 104 - 34, -18, 68, 4); rect(ctx, GOLD, s * 104 - 32, -196, 64, 8);
        pane(ctx, s * 104, -46, 18, 70); pane(ctx, s * 104, -138, 11, 32, 2);
      }
      ctx.strokeStyle = STONE; ctx.lineWidth = 44; ctx.beginPath(); ctx.arc(0, -190, 104, Math.PI, 0); ctx.stroke();
      ctx.strokeStyle = LIGHT; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(0, -190, 124, Math.PI, 0); ctx.stroke();
      ctx.strokeStyle = GOLD; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(0, -190, 83, Math.PI, 0); ctx.stroke();
      ctx.lineWidth = 11; ctx.lineCap = 'round';
      for (const s of [-1, 1]) {
        ctx.strokeStyle = GOLD; ctx.beginPath(); ctx.moveTo(s * 130, -204); ctx.bezierCurveTo(s * 150, -268, s * 86, -258, s * 78, -276); ctx.bezierCurveTo(s * 64, -300, s * 40, -286, s * 26, -276); ctx.stroke();
        poly(ctx, GOLD_LIGHT, [s * 34, -286], [s * 12, -278], [s * 14, -270], [s * 34, -266]); // heads
      }
    },
    lights(ctx, b, time) {
      halo(ctx, b.x, b.y - 284, 60, PEARL, 0.5); ctx.fillStyle = '#f4feff'; ctx.beginPath(); ctx.arc(b.x, b.y - 284, 10, 0, TAU); ctx.fill();
      for (let i = 0; i < 9; i++) { const a = Math.PI + (i + 0.5) * Math.PI / 9; ctx.fillStyle = `rgba(${GLOW}, ${0.5 + 0.45 * Math.sin(time * 1.6 - i * 0.6)})`; ctx.beginPath(); ctx.arc(b.x + Math.cos(a) * 104, b.y - 190 + Math.sin(a) * 104, 5, 0, TAU); ctx.fill(); }
    },
  },
  // Columns under a shell, on the balconies. Size: a scale.
  pavilion: {
    box: (s) => [-150 * s, -168 * s, 300 * s, 169 * s],
    draw(ctx, s) {
      ctx.scale(s, s);
      rect(ctx, DARK, -140, -10, 280, 10); rect(ctx, GOLD, -140, -13, 280, 3);
      for (let i = 0; i < 6; i++) { const x = -115 + i * 46; rect(ctx, STONE, x - 7, -100, 14, 90); rect(ctx, LIGHT, x - 7, -100, 5, 90); rect(ctx, GOLD, x - 10, -104, 20, 6); rect(ctx, GOLD, x - 9, -16, 18, 4); }
      for (const x of [-92, 0, 92]) rect(ctx, GOLD, x - 1, -104, 2, 32); // the lamps hang from the roof
      ctx.fillStyle = LIGHT; ctx.beginPath(); ctx.moveTo(-148, -104); ctx.quadraticCurveTo(-120, -160, 0, -166); ctx.quadraticCurveTo(120, -160, 148, -104); ctx.fill();
      ctx.strokeStyle = STONE; ctx.lineWidth = 3; for (let i = -5; i <= 5; i++) { ctx.beginPath(); ctx.moveTo(i * 27, -104); ctx.quadraticCurveTo(i * 20, -140, i * 7, -164); ctx.stroke(); }
      for (let i = -5; i < 6; i++) { ctx.fillStyle = PALE; ctx.beginPath(); ctx.arc(i * 27, -104, 13, 0, Math.PI); ctx.fill(); }
    },
    lights(ctx, b, time) {
      const s = b.size;
      for (const i of [0, 2, 4]) { const x = b.x + (-92 + i * 46) * s; halo(ctx, x, b.y - 70 * s, 44 * s, WARM, 0.4); ctx.fillStyle = '#fff2c8'; ctx.beginPath(); ctx.arc(x, b.y - 70 * s, (5 + 0.5 * Math.sin(time * 2 + i)) * s, 0, TAU); ctx.fill(); }
    },
  },
  // One of the two sea kings, as tall as a hill, holding a trident up to the Heart. Size: 1 looks right, -1 left.
  colossus: {
    box: () => [-190, -640, 380, 641],
    draw(ctx, dir) {
      ctx.scale(dir, 1);
      rect(ctx, DARK, -95, -34, 190, 34); rect(ctx, STONE, -86, -66, 172, 34); rect(ctx, GOLD, -95, -38, 190, 5); rect(ctx, GOLD, -86, -70, 172, 5);
      const G = ctx.createLinearGradient(-80, 0, 110, 0); G.addColorStop(0, '#76b8bc'); G.addColorStop(0.5, '#3f7f8e'); G.addColorStop(1, '#1f5264');
      ctx.fillStyle = G;
      // the tail, coiled round the plinth, and its fluke
      ctx.beginPath(); ctx.moveTo(-60, -300); ctx.bezierCurveTo(-104, -210, -112, -120, -78, -70); ctx.lineTo(84, -70); ctx.bezierCurveTo(108, -130, 92, -220, 62, -300); ctx.fill();
      ctx.beginPath(); ctx.moveTo(60, -72); ctx.bezierCurveTo(130, -76, 150, -110, 146, -150); ctx.lineTo(182, -196); ctx.lineTo(140, -182); ctx.lineTo(104, -206); ctx.lineTo(122, -152); ctx.bezierCurveTo(118, -122, 100, -110, 62, -110); ctx.fill();
      // body, neck and head
      ctx.beginPath(); ctx.moveTo(-60, -296); ctx.lineTo(-88, -430); ctx.quadraticCurveTo(-60, -462, -22, -466); ctx.lineTo(26, -466); ctx.quadraticCurveTo(66, -462, 88, -430); ctx.lineTo(62, -296); ctx.fill();
      ctx.fillRect(-18, -488, 38, 30); ctx.beginPath(); ctx.ellipse(4, -514, 33, 40, 0, 0, TAU); ctx.fill();
      ctx.strokeStyle = 'rgba(10, 40, 54, 0.5)'; ctx.lineWidth = 3; // chest and scales
      ctx.beginPath(); ctx.moveTo(-54, -404); ctx.quadraticCurveTo(-24, -388, 0, -406); ctx.quadraticCurveTo(26, -388, 54, -404); ctx.moveTo(0, -448); ctx.lineTo(0, -316);
      for (let r = 0; r < 8; r++) for (let i = -3; i <= 3; i++) { const x = i * 24 + (r % 2) * 12, y = -272 + r * 26; ctx.moveTo(x - 12, y); ctx.arc(x, y, 12, Math.PI, 0, true); } ctx.stroke();
      rect(ctx, GOLD, -66, -306, 134, 13); // belt
      poly(ctx, GOLD, [-90, -432], [-60, -462], [-34, -462], [-50, -418]); poly(ctx, GOLD, [90, -432], [62, -462], [36, -462], [50, -418]);
      // beard, brow and crown
      ctx.fillStyle = PALE; ctx.beginPath(); ctx.moveTo(-28, -508); ctx.quadraticCurveTo(-26, -440, 6, -414); ctx.quadraticCurveTo(34, -444, 36, -508); ctx.quadraticCurveTo(6, -486, -28, -508); ctx.fill();
      ctx.fillStyle = DARK; ctx.fillRect(-17, -528, 17, 6); ctx.fillRect(12, -528, 17, 6);
      poly(ctx, GOLD, [-34, -536], [-46, -590], [-20, -562], [-10, -606], [4, -566], [18, -606], [28, -562], [54, -590], [42, -536]);
      // the arm that holds the trident, and the one on his hip
      ctx.strokeStyle = '#4a8c98'; ctx.lineWidth = 34; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.beginPath(); ctx.moveTo(76, -428); ctx.lineTo(118, -392); ctx.lineTo(140, -470); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-76, -428); ctx.lineTo(-116, -360); ctx.lineTo(-62, -312); ctx.stroke();
      rect(ctx, GOLD, 135, -596, 11, 524);
      ctx.strokeStyle = GOLD; ctx.lineWidth = 10; ctx.lineCap = 'butt'; ctx.beginPath(); ctx.moveTo(110, -628); ctx.quadraticCurveTo(108, -578, 140, -576); ctx.quadraticCurveTo(172, -578, 170, -628); ctx.stroke();
      poly(ctx, GOLD_LIGHT, [133, -594], [148, -594], [140, -640]);
    },
    lights(ctx, b, time) {
      const d = b.size, k = 0.65 + 0.35 * Math.sin(time * 0.9 + b.seed);
      ctx.fillStyle = `rgba(${GLOW}, ${k})`; for (const x of [-9, 20]) { ctx.beginPath(); ctx.ellipse(b.x + d * x, b.y - 516, 7, 3.5, 0, 0, TAU); ctx.fill(); }
      halo(ctx, b.x + d * 5, b.y - 516, 50, GLOW, 0.35 * k);
      halo(ctx, b.x + d * 140, b.y - 616, 95, PEARL, 0.5 * k);
    },
  },
  // The throne of the deep: a hall of towers rising in steps to the seat under the Heart. The way in is as tall as the
  // houses are.
  throne: {
    box: () => [-470, -800, 940, 801],
    draw(ctx) {
      for (const [x, h, w] of TOWERS) { // back to front, outside in
        rect(ctx, x < 0 ? STONE : DARK, x - w, -h, w * 2, h); rect(ctx, x < 0 ? LIGHT : STONE, x - w, -h, 9, h);
        for (let y = 120; y < h; y += 116) { rect(ctx, GOLD, x - w - 5, -y, w * 2 + 10, 6); rect(ctx, DEEP, x - w, -y + 6, w * 2, 3); }
        ctx.fillStyle = LIGHT; ctx.beginPath(); ctx.moveTo(x - w - 7, -h); ctx.quadraticCurveTo(x - w * 0.7, -h - w * 1.5, x, -h - w * 2.4); ctx.quadraticCurveTo(x + w * 0.7, -h - w * 1.5, x + w + 7, -h); ctx.fill();
        ctx.fillStyle = STONE; ctx.beginPath(); ctx.moveTo(x + 5, -h); ctx.lineTo(x, -h - w * 2.4); ctx.quadraticCurveTo(x + w * 0.7, -h - w * 1.5, x + w + 7, -h); ctx.fill();
        rect(ctx, GOLD, x - w - 9, -h - 4, w * 2 + 18, 8);
        // Only where neither the hall nor the great shell in front would cut a window in two
        for (let y = 250, i = Math.round(h / 10); y < h - 44; y += 58) for (const k of [-0.45, 0.45]) { const wx = x + k * w; if (Math.abs(wx) - 12 > shellWide(y - 6)) pane(ctx, wx, -y, 10, 30, i++); }
      }
      // the hall
      rect(ctx, STONE, -440, -196, 880, 196); rect(ctx, DARK, -440, -196, 880, 30); rect(ctx, GOLD, -452, -204, 904, 9); rect(ctx, GOLD_LIGHT, -452, -204, 904, 2);
      for (const x of HALL) { pane(ctx, x, -30, 20, 104, 0); }
      for (const x of [-430, -326, -274, -222, -170, 170, 222, 274, 326, 430, -378, 378]) { rect(ctx, LIGHT, x - 9, -164, 18, 146); rect(ctx, PALE, x - 9, -164, 5, 146); rect(ctx, GOLD, x - 13, -168, 26, 8); rect(ctx, GOLD, x - 13, -24, 26, 6); }
      // the great front: a shell of marble as tall as a tower, standing open
      ctx.fillStyle = LIGHT; ctx.beginPath(); ctx.moveTo(-150, 0); ctx.lineTo(-150, -330); ctx.bezierCurveTo(-140, -470, -64, -560, 0, -600); ctx.bezierCurveTo(64, -560, 140, -470, 150, -330); ctx.lineTo(150, 0); ctx.fill();
      const rib = (k) => { ctx.lineTo(k * 150, -330); ctx.bezierCurveTo(k * 140, -470, k * 64, -560, 0, -600); }; // k: how far out from the middle, -1 to 1
      ctx.fillStyle = STONE; ctx.beginPath(); ctx.moveTo(30, 0); rib(0.2); ctx.bezierCurveTo(64, -560, 140, -470, 150, -330); ctx.lineTo(150, 0); ctx.fill();
      ctx.strokeStyle = PALE; ctx.lineWidth = 4; for (const k of [-0.85, -0.52, -0.2, 0.2, 0.52, 0.85]) { ctx.beginPath(); ctx.moveTo(k * 150, 0); rib(k); ctx.stroke(); }
      arch(ctx, GOLD, 0, 0, 212, 326); arch(ctx, DARK, 0, 0, 190, 314); arch(ctx, DEEP, 0, 0, 168, 302);
      // the throne inside, on its steps
      for (let i = 0; i < 5; i++) rect(ctx, i % 2 ? STONE : LIGHT, -80 + i * 11, -14 - i * 13, 160 - i * 22, 14);
      ctx.fillStyle = GOLD; ctx.beginPath(); ctx.moveTo(-24, -66); ctx.lineTo(-31, -150); ctx.quadraticCurveTo(-44, -206, 0, -232); ctx.quadraticCurveTo(44, -206, 31, -150); ctx.lineTo(24, -66); ctx.fill();
      ctx.fillStyle = '#7a2e4a'; ctx.beginPath(); ctx.moveTo(-15, -86); ctx.lineTo(-20, -150); ctx.quadraticCurveTo(0, -200, 20, -150); ctx.lineTo(15, -86); ctx.fill(); rect(ctx, GOLD_LIGHT, -30, -100, 60, 8);
      // the mast of gold up to the Heart
      poly(ctx, GOLD, [-13, -590], [13, -590], [3, -800], [-3, -800]);
      ctx.strokeStyle = GOLD; ctx.lineWidth = 9; ctx.beginPath(); ctx.arc(0, -720, 48, 0.12 * Math.PI, 0.88 * Math.PI); ctx.stroke(); ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(0, -668, 70, 0.14 * Math.PI, 0.86 * Math.PI); ctx.stroke();
      rect(ctx, DARK, -462, -16, 320, 16); rect(ctx, DARK, 142, -16, 320, 16); rect(ctx, GOLD, -462, -20, 320, 4); rect(ctx, GOLD, 142, -20, 320, 4);
    },
    lights(ctx, b, time) {
      for (const [x, h, w] of TOWERS) halo(ctx, b.x + x, b.y - h - w * 2.4, 40, PEARL, 0.5);
      halo(ctx, b.x, b.y - 150, 190, WARM, 0.4); // the light inside, on the throne
      for (let i = 0; i < 30; i++) if (Math.abs(i - 14.5) > 5.5) { ctx.fillStyle = `rgba(${GLOW}, ${0.4 + 0.5 * Math.max(0, Math.sin(time * 1.4 - Math.abs(i - 14.5) * 0.45))})`; ctx.fillRect(b.x - 428 + i * 29.5, b.y - 187, 14, 5); }
      for (let i = 0; i < 6; i++) { const k = (time * 0.12 + i / 6) % 1; ctx.fillStyle = `rgba(${PEARL}, ${Math.sin(k * Math.PI) * 0.8})`; ctx.beginPath(); ctx.arc(b.x + Math.sin(k * 8 + i * 2) * 10, b.y - 610 - k * 260, 3, 0, TAU); ctx.fill(); } // light running up the mast
    },
  },
};
