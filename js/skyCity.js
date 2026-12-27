// The flying city of the sky people, above the plains east of the lake: floating islands of
// pale rock (the `S` tiles in the map, drawn in level.js) with marble halls, towers, windmills
// and gardens on top, clouds drifting under them, and the sky obelisk on the central plaza.
// Waking that obelisk lets sky towers be built in the soul palace. Everything here is scenery: only the
// islands themselves are solid. The layout is data in levels/meadow/skyCity.js.
import { TILE } from './level.js';
import { boxOf } from './physics.js';
import { input } from './input.js';
import { progress } from './progress.js';
import { wakeSchool } from './buildings.js';
import { drawWokenBeam } from './shrine.js';
import { onScreen } from './view.js';

const at = ([c, r]) => ({ x: c * TILE, y: r * TILE });
let obelisk = null, area = null, buildings = [], folk = [], lamps = [], clouds = [];
let inCity = false;

// Colours of the sky people's buildings (the sky towers in the soul palace use the same stone and gold).
const STONE = '#e8e2d2', SHADE = '#c0b8a4', DARK = '#9a927e', GOLD = '#d8b040', GOLD_DARK = '#b08c2c';
const ROOF = '#7fa8d8', ROOF_DARK = '#5c84b8', WINDOW = '255, 225, 150';
const ROBES = ['#f0ece0', '#cfe0f2', '#e8dcc0', '#dfe8f5'];
const SASHES = ['#7fa8d8', '#d8b040', '#5c84b8', '#c98a3a'];

// Called whenever a map is loaded (most maps have no sky city).
export function setupSkyCity(level) {
  const S = level.skyCity ?? {};
  obelisk = S.obelisk && { ...at(S.obelisk), near: false };
  area = S.area && { x: S.area[0] * TILE, w: S.area[1] * TILE, bottom: S.area[2] * TILE, top: (S.area[3] ?? -999) * TILE };
  inCity = false;
  buildings = (S.buildings ?? []).map(([c, r, kind, size]) => ({ ...at([c, r]), kind, size: size ?? 1 }));
  lamps = (S.lamps ?? []).map((p, i) => ({ ...at(p), phase: i * 1.7 }));
  clouds = (S.clouds ?? []).map(([c, r, size], i) => ({ ...at([c, r]), size, phase: i * 2.3 }));
  folk = (S.folk ?? []).map(([c, r, range], i) => ({
    home: c * TILE, x: c * TILE, y: r * TILE, range: range * TILE,
    dir: i % 2 ? -1 : 1, speed: 16 + (i * 5) % 10, pause: (i * 0.9) % 2, step: 0, phase: i * 1.3,
    robe: ROBES[i % ROBES.length], sash: SASHES[i % SASHES.length],
  }));
}

export function updateSkyCity(dt) {
  for (const f of folk) {
    if (f.pause > 0) { f.pause -= dt; continue; }
    f.x += f.dir * f.speed * dt;
    f.step += dt * f.speed * 0.25;
    const off = f.x - f.home;
    if (Math.abs(off) > f.range) {
      f.x = f.home + Math.sign(off) * f.range;
      f.dir = -Math.sign(off);
      f.pause = 1.2 + Math.random() * 2.5;
    } else if (Math.random() < dt * 0.15) {
      f.pause = 1 + Math.random() * 2;
      if (Math.random() < 0.5) f.dir = -f.dir;
    }
  }
}

// A message when the player first sets foot in the city or comes up to the sky obelisk,
// otherwise null. Pushing up at the obelisk wakes it, so sky towers can be built in the soul palace.
export function skyCityNote(p) {
  if (!obelisk) return null;
  const b = boxOf(p);
  let msg = null;
  if (area) {
    const inside = b.x + b.w > area.x && b.x < area.x + area.w && b.y + b.h < area.bottom && b.y > area.top;
    if (inside && !inCity && p.onGround) msg = 'The city in the clouds, home of the sky people';
    if (p.onGround || !inside) inCity = inside;
  }
  const near = b.x < obelisk.x + 44 && b.x + b.w > obelisk.x - 44 && b.y < obelisk.y && b.y + b.h > obelisk.y - 160;
  if (near && input.pressed('enter') && wakeSchool('skies')) msg = 'The sky obelisk wakes: sky towers can now be built in your soul palace';
  else if (near && !obelisk.near) {
    msg = progress.obelisks.skies ? 'The sky obelisk: its wind magic flows into your soul' : 'The sky obelisk: push up to wake it';
  }
  obelisk.near = near;
  return msg;
}


// Drawn behind the player, in world coordinates.
export function drawSkyCity(ctx, cam, viewW, time) {
  for (const c of clouds) if (onScreen(c.x, c.y, 120 * c.size)) drawCloud(ctx, c, time);
  for (const b of buildings) {
    if (!onScreen(b.x, b.y, 140)) continue;
    if (b.kind === 'temple') drawTemple(ctx, b, time);
    else if (b.kind === 'tower') drawTower(ctx, b, time);
    else if (b.kind === 'house') drawHouse(ctx, b, time);
    else if (b.kind === 'windmill') drawWindmill(ctx, b, time);
    else if (b.kind === 'gate') drawGate(ctx, b, time);
    else if (b.kind === 'garden') drawGarden(ctx, b, time);
    else if (b.kind === 'statue') drawStatue(ctx, b, time);
  }
  if (obelisk && onScreen(obelisk.x, obelisk.y, 90)) drawSkyObelisk(ctx, obelisk, time);
  for (const l of lamps) if (onScreen(l.x, l.y, 20, 200)) drawLamp(ctx, l, time);
  for (const f of folk) if (onScreen(f.x, f.y, 20, 120)) drawFolk(ctx, f, time);
}

// A soft cloud drifting a little from side to side.
function drawCloud(ctx, c, time) {
  const x = c.x + Math.sin(time * 0.15 + c.phase) * 14, y = c.y, s = c.size;
  ctx.fillStyle = 'rgba(225, 232, 250, 0.22)';
  ctx.beginPath();
  ctx.ellipse(x, y, 70 * s, 16 * s, 0, 0, Math.PI * 2);
  ctx.ellipse(x - 30 * s, y - 8 * s, 30 * s, 16 * s, 0, 0, Math.PI * 2);
  ctx.ellipse(x + 22 * s, y - 12 * s, 36 * s, 20 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(245, 248, 255, 0.18)';
  ctx.beginPath(); ctx.ellipse(x + 10 * s, y - 14 * s, 28 * s, 11 * s, 0, 0, Math.PI * 2); ctx.fill();
}

function litWindow(ctx, x, y, w, h, time, seed) {
  const flicker = 0.75 + 0.25 * Math.sin(time * 2 + seed);
  ctx.fillStyle = '#3a3550';
  ctx.beginPath(); ctx.moveTo(x, y + h); ctx.lineTo(x, y + w / 2); ctx.arc(x + w / 2, y + w / 2, w / 2, Math.PI, 0); ctx.lineTo(x + w, y + h); ctx.fill();
  ctx.fillStyle = `rgba(${WINDOW}, ${0.8 * flicker})`;
  ctx.beginPath(); ctx.moveTo(x + 1, y + h - 1); ctx.lineTo(x + 1, y + w / 2); ctx.arc(x + w / 2, y + w / 2, w / 2 - 1, Math.PI, 0); ctx.lineTo(x + w - 1, y + h - 1); ctx.fill();
}

function pennant(ctx, x, y, time, color = GOLD) {
  ctx.fillStyle = DARK; ctx.fillRect(x - 1, y - 22, 2, 22);
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.moveTo(x + 1, y - 22);
  for (let i = 0; i <= 4; i++) ctx.lineTo(x + 1 + i * 4, y - 20 + Math.sin(time * 5 - i) * 1.5 + i * 0.5);
  ctx.lineTo(x + 1, y - 15); ctx.fill();
}

// The great hall: steps, a row of columns and a golden dome with a spire.
function drawTemple(ctx, b, time) {
  const { x, y } = b, w = 168;
  ctx.fillStyle = SHADE; ctx.fillRect(x - w / 2, y - 6, w, 6);
  ctx.fillStyle = STONE; ctx.fillRect(x - w / 2 + 6, y - 12, w - 12, 6);
  // back wall with a doorway
  ctx.fillStyle = SHADE; ctx.fillRect(x - w / 2 + 12, y - 70, w - 24, 58);
  ctx.fillStyle = '#3a3550';
  ctx.beginPath(); ctx.moveTo(x - 12, y - 12); ctx.lineTo(x - 12, y - 40); ctx.arc(x, y - 40, 12, Math.PI, 0); ctx.lineTo(x + 12, y - 12); ctx.fill();
  ctx.fillStyle = `rgba(${WINDOW}, ${0.35 + 0.15 * Math.sin(time * 1.5)})`;
  ctx.fillRect(x - 9, y - 40, 18, 28);
  // columns
  for (let i = 0; i < 6; i++) {
    const cx = x - w / 2 + 20 + i * ((w - 40) / 5);
    if (Math.abs(cx - x) < 18) continue;
    ctx.fillStyle = STONE; ctx.fillRect(cx - 5, y - 70, 10, 58);
    ctx.fillStyle = SHADE; ctx.fillRect(cx + 2, y - 70, 3, 58);
    ctx.fillStyle = STONE; ctx.fillRect(cx - 7, y - 74, 14, 5); ctx.fillRect(cx - 7, y - 16, 14, 4);
  }
  // entablature with a gold band
  ctx.fillStyle = STONE; ctx.fillRect(x - w / 2 + 4, y - 86, w - 8, 14);
  ctx.fillStyle = GOLD; ctx.fillRect(x - w / 2 + 4, y - 78, w - 8, 3);
  ctx.fillStyle = SHADE; ctx.fillRect(x - w / 2 + 4, y - 74, w - 8, 2);
  // drum and dome
  ctx.fillStyle = STONE; ctx.fillRect(x - 44, y - 100, 88, 14);
  for (let i = -3; i <= 3; i++) { ctx.fillStyle = '#3a3550'; ctx.fillRect(x + i * 12 - 2, y - 97, 4, 8); }
  ctx.fillStyle = GOLD;
  ctx.beginPath(); ctx.ellipse(x, y - 100, 46, 42, 0, Math.PI, 0); ctx.fill();
  ctx.fillStyle = GOLD_DARK;
  ctx.beginPath(); ctx.ellipse(x + 10, y - 100, 36, 40, 0, Math.PI * 1.5, 0); ctx.lineTo(x + 10, y - 100); ctx.fill();
  ctx.fillStyle = 'rgba(255, 245, 200, 0.5)';
  ctx.beginPath(); ctx.ellipse(x - 20, y - 122, 6, 12, -0.5, 0, Math.PI * 2); ctx.fill();
  // spire with a glowing tip
  ctx.fillStyle = GOLD; ctx.fillRect(x - 2, y - 162, 4, 22);
  ctx.fillStyle = `rgba(${WINDOW}, ${0.7 + 0.3 * Math.sin(time * 2.4)})`;
  ctx.beginPath(); ctx.arc(x, y - 164, 4, 0, Math.PI * 2); ctx.fill();
}

// A slender white tower with lit windows, a balcony and a pointed roof with a pennant.
function drawTower(ctx, b, time) {
  const { x, y } = b, h = b.size * TILE, w = 30;
  ctx.fillStyle = STONE; ctx.fillRect(x - w / 2, y - h, w, h);
  ctx.fillStyle = SHADE; ctx.fillRect(x + 6, y - h, w / 2 - 6, h);
  ctx.fillStyle = SHADE; ctx.fillRect(x - w / 2 - 3, y - 6, w + 6, 6);
  for (let wy = y - 34, i = 0; wy > y - h + 30; wy -= 34, i++) litWindow(ctx, x - 5, wy, 10, 16, time, i + x);
  ctx.fillStyle = GOLD; ctx.fillRect(x - w / 2, y - h + 16, w, 3);
  // balcony
  ctx.fillStyle = STONE; ctx.fillRect(x - w / 2 - 6, y - h, w + 12, 6);
  ctx.fillStyle = SHADE; for (let i = 0; i < 5; i++) ctx.fillRect(x - w / 2 - 5 + i * 10, y - h - 8, 2, 8);
  ctx.fillStyle = STONE; ctx.fillRect(x - w / 2 - 6, y - h - 10, w + 12, 3);
  // roof
  ctx.fillStyle = ROOF;
  ctx.beginPath(); ctx.moveTo(x - w / 2 - 2, y - h - 10); ctx.lineTo(x, y - h - 52); ctx.lineTo(x + w / 2 + 2, y - h - 10); ctx.fill();
  ctx.fillStyle = ROOF_DARK;
  ctx.beginPath(); ctx.moveTo(x, y - h - 10); ctx.lineTo(x, y - h - 52); ctx.lineTo(x + w / 2 + 2, y - h - 10); ctx.fill();
  ctx.fillStyle = GOLD; ctx.fillRect(x - w / 2 - 2, y - h - 12, w + 4, 3);
  pennant(ctx, x, y - h - 50, time);
}

// A small house with a pointed blue roof, an arched door and a round lit window.
function drawHouse(ctx, b, time) {
  const { x, y } = b, w = 54, h = 44;
  ctx.fillStyle = STONE; ctx.fillRect(x - w / 2, y - h, w, h);
  ctx.fillStyle = SHADE; ctx.fillRect(x + 10, y - h, w / 2 - 10, h);
  ctx.fillStyle = '#6a5a48';
  ctx.beginPath(); ctx.moveTo(x - 17, y); ctx.lineTo(x - 17, y - 18); ctx.arc(x - 10, y - 18, 7, Math.PI, 0); ctx.lineTo(x - 3, y); ctx.fill();
  ctx.fillStyle = GOLD; ctx.fillRect(x - 6, y - 12, 2, 2);
  const glow = 0.7 + 0.3 * Math.sin(time * 1.8 + x);
  ctx.fillStyle = '#3a3550'; ctx.beginPath(); ctx.arc(x + 12, y - 26, 7, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = `rgba(${WINDOW}, ${0.85 * glow})`; ctx.beginPath(); ctx.arc(x + 12, y - 26, 5.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#3a3550'; ctx.fillRect(x + 11, y - 32, 2, 12); ctx.fillRect(x + 6, y - 27, 12, 2);
  ctx.fillStyle = ROOF;
  ctx.beginPath(); ctx.moveTo(x - w / 2 - 6, y - h); ctx.lineTo(x, y - h - 30); ctx.lineTo(x + w / 2 + 6, y - h); ctx.fill();
  ctx.fillStyle = ROOF_DARK;
  ctx.beginPath(); ctx.moveTo(x, y - h); ctx.lineTo(x, y - h - 30); ctx.lineTo(x + w / 2 + 6, y - h); ctx.fill();
  ctx.fillStyle = GOLD; ctx.fillRect(x - w / 2 - 6, y - h - 2, w + 12, 3);
  ctx.beginPath(); ctx.arc(x, y - h - 31, 3, 0, Math.PI * 2); ctx.fill();
}

// A round tower with cloth sails turning in the wind.
function drawWindmill(ctx, b, time) {
  const { x, y } = b, h = 92;
  ctx.fillStyle = STONE;
  ctx.beginPath(); ctx.moveTo(x - 22, y); ctx.lineTo(x - 15, y - h); ctx.lineTo(x + 15, y - h); ctx.lineTo(x + 22, y); ctx.fill();
  ctx.fillStyle = SHADE;
  ctx.beginPath(); ctx.moveTo(x + 6, y); ctx.lineTo(x + 5, y - h); ctx.lineTo(x + 15, y - h); ctx.lineTo(x + 22, y); ctx.fill();
  litWindow(ctx, x - 5, y - 60, 10, 14, time, 3);
  ctx.fillStyle = '#6a5a48';
  ctx.beginPath(); ctx.moveTo(x - 7, y); ctx.lineTo(x - 7, y - 14); ctx.arc(x, y - 14, 7, Math.PI, 0); ctx.lineTo(x + 7, y); ctx.fill();
  ctx.fillStyle = GOLD;
  ctx.beginPath(); ctx.moveTo(x - 19, y - h); ctx.quadraticCurveTo(x, y - h - 30, x + 19, y - h); ctx.fill();
  // sails
  const hx = x, hy = y - h + 4, spin = time * 0.9;
  for (let i = 0; i < 6; i++) {
    const a = spin + (i * Math.PI) / 3, ca = Math.cos(a), sa = Math.sin(a);
    ctx.strokeStyle = DARK; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(hx + ca * 44, hy + sa * 44); ctx.stroke();
    ctx.fillStyle = i % 2 ? 'rgba(240, 236, 224, 0.92)' : 'rgba(207, 224, 242, 0.92)';
    ctx.beginPath();
    ctx.moveTo(hx + ca * 10, hy + sa * 10); ctx.lineTo(hx + ca * 44, hy + sa * 44);
    ctx.lineTo(hx + ca * 42 - sa * 11, hy + sa * 42 + ca * 11); ctx.lineTo(hx + ca * 12 - sa * 7, hy + sa * 12 + ca * 7);
    ctx.fill();
  }
  ctx.fillStyle = GOLD; ctx.beginPath(); ctx.arc(hx, hy, 4, 0, Math.PI * 2); ctx.fill();
}

// The city gate: two pillars and an arch crowned with golden wings.
function drawGate(ctx, b, time) {
  const { x, y } = b, w = 60, h = 70;
  ctx.fillStyle = STONE; ctx.fillRect(x - w / 2, y - h, 12, h); ctx.fillRect(x + w / 2 - 12, y - h, 12, h);
  ctx.fillStyle = SHADE; ctx.fillRect(x - w / 2 + 8, y - h, 4, h); ctx.fillRect(x + w / 2 - 4, y - h, 4, h);
  ctx.strokeStyle = STONE; ctx.lineWidth = 10;
  ctx.beginPath(); ctx.arc(x, y - h + 4, w / 2 - 6, Math.PI, 0); ctx.stroke();
  ctx.strokeStyle = GOLD; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(x, y - h + 4, w / 2 - 1, Math.PI, 0); ctx.stroke();
  drawWings(ctx, x, y - h - 26, 1, time, GOLD, GOLD_DARK);
}

// A pair of spread wings, like the sky people's emblem.
function drawWings(ctx, x, y, s, time, light, dark) {
  const lift = Math.sin(time * 1.5) * 1.5;
  for (const d of [-1, 1]) {
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = i % 2 ? dark : light;
      const len = (22 - i * 4) * s;
      ctx.beginPath();
      ctx.moveTo(x + d * 3 * s, y + i * 4 * s);
      ctx.quadraticCurveTo(x + d * len * 0.6, y - (8 - i * 2) * s - lift, x + d * len, y - (4 - i * 3) * s - lift);
      ctx.quadraticCurveTo(x + d * len * 0.6, y + (i * 4 + 2) * s, x + d * 3 * s, y + (i * 4 + 4) * s);
      ctx.fill();
    }
  }
  ctx.fillStyle = light; ctx.beginPath(); ctx.arc(x, y + 4 * s, 4 * s, 0, Math.PI * 2); ctx.fill();
}

// Low hedges and small trees with pale blossom, and a little fountain.
function drawGarden(ctx, b, time) {
  const { x, y } = b, w = b.size * TILE;
  ctx.fillStyle = '#5f9a6a';
  for (let i = 0; i < w; i += 14) { ctx.beginPath(); ctx.arc(x - w / 2 + i + 7, y - 4, 8, Math.PI, 0); ctx.fill(); }
  for (const [dx, s] of [[-w / 2 + 14, 1], [w / 2 - 14, 0.85]]) {
    ctx.fillStyle = '#8a7058'; ctx.fillRect(x + dx - 2, y - 30 * s, 4, 30 * s);
    ctx.fillStyle = '#7fb889';
    ctx.beginPath(); ctx.arc(x + dx, y - 36 * s, 15 * s, 0, Math.PI * 2); ctx.arc(x + dx - 10 * s, y - 28 * s, 10 * s, 0, Math.PI * 2); ctx.arc(x + dx + 10 * s, y - 28 * s, 10 * s, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff1d6';
    for (let k = 0; k < 7; k++) ctx.fillRect(x + dx + Math.cos(k * 2.4) * 11 * s - 1, y - 33 * s + Math.sin(k * 2.4) * 8 * s - 1, 3, 3);
  }
  // fountain
  ctx.fillStyle = STONE; ctx.fillRect(x - 14, y - 10, 28, 10);
  ctx.fillStyle = SHADE; ctx.fillRect(x - 3, y - 24, 6, 14);
  ctx.fillStyle = STONE; ctx.fillRect(x - 8, y - 26, 16, 3);
  ctx.fillStyle = 'rgba(150, 210, 255, 0.8)';
  ctx.fillRect(x - 12, y - 9, 24, 3);
  for (let i = 0; i < 6; i++) {
    const t = (time * 0.9 + i / 6) % 1, d = i % 2 ? 1 : -1;
    ctx.fillRect(x + d * t * 10 - 1, y - 28 - Math.sin(t * Math.PI) * 8 + t * 14, 2, 2);
  }
}

// A winged figure on a pedestal, looking out over the edge.
function drawStatue(ctx, b, time) {
  const { x, y } = b;
  ctx.fillStyle = SHADE; ctx.fillRect(x - 12, y - 20, 24, 20);
  ctx.fillStyle = STONE; ctx.fillRect(x - 14, y - 22, 28, 4); ctx.fillRect(x - 14, y - 4, 28, 4);
  drawWings(ctx, x, y - 52, 1.1, 0, '#d9d3c2', '#b8b09c');
  ctx.fillStyle = STONE;
  ctx.beginPath(); ctx.moveTo(x - 8, y - 22); ctx.lineTo(x - 5, y - 50); ctx.lineTo(x + 5, y - 50); ctx.lineTo(x + 8, y - 22); ctx.fill();
  ctx.beginPath(); ctx.arc(x, y - 56, 6, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = GOLD; ctx.beginPath(); ctx.moveTo(x + 4, y - 58); ctx.lineTo(x + 10, y - 55); ctx.lineTo(x + 4, y - 53); ctx.fill();
  ctx.fillStyle = SHADE; ctx.fillRect(x + 1, y - 48, 4, 26);
}

// A floating lantern, bobbing on the wind.
function drawLamp(ctx, l, time) {
  const y = l.y + Math.sin(time * 1.2 + l.phase) * 4, x = l.x;
  const g = ctx.createRadialGradient(x, y, 0, x, y, 22);
  g.addColorStop(0, `rgba(${WINDOW}, 0.45)`); g.addColorStop(1, `rgba(${WINDOW}, 0)`);
  ctx.fillStyle = g; ctx.fillRect(x - 22, y - 22, 44, 44);
  ctx.fillStyle = GOLD_DARK; ctx.fillRect(x - 5, y - 9, 10, 3); ctx.fillRect(x - 4, y + 6, 8, 2);
  ctx.fillStyle = `rgba(${WINDOW}, ${0.8 + 0.2 * Math.sin(time * 3 + l.phase)})`;
  ctx.beginPath(); ctx.ellipse(x, y - 1, 5, 7, 0, 0, Math.PI * 2); ctx.fill();
}

// The sky people: robed, with golden beaked masks and small wings that flutter now and then.
// They hover a hand's breadth above the ground.
export { drawFolk as drawSkyFolk };
function drawFolk(ctx, f, time) {
  const hover = 3 + Math.sin(time * 2 + f.phase) * 1.5;
  const x = f.x, y = f.y - hover, d = f.dir;
  const walking = f.pause <= 0;
  ctx.fillStyle = 'rgba(30, 30, 50, 0.25)';
  ctx.beginPath(); ctx.ellipse(x, f.y - 1, 8, 2, 0, 0, Math.PI * 2); ctx.fill();
  // wings behind
  const flap = Math.sin(time * (walking ? 3 : 1.2) + f.phase) * 0.25 + (Math.sin(time * 0.7 + f.phase) > 0.9 ? Math.sin(time * 18) * 0.5 : 0);
  ctx.save(); ctx.translate(x - d * 3, y - 24); ctx.scale(-d, 1); ctx.rotate(-0.5 - flap);
  ctx.fillStyle = '#f5f2ea';
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(14, -10, 20, 2); ctx.quadraticCurveTo(12, 4, 0, 8); ctx.fill();
  ctx.fillStyle = '#d8d2c2'; ctx.beginPath(); ctx.moveTo(2, 4); ctx.quadraticCurveTo(12, 2, 17, 6); ctx.quadraticCurveTo(10, 8, 2, 8); ctx.fill();
  ctx.restore();
  // robe, swaying as they drift along
  const sway = walking ? Math.sin(f.step) * 2 : 0;
  ctx.fillStyle = f.robe;
  ctx.beginPath(); ctx.moveTo(x - 6, y - 26); ctx.lineTo(x + 6, y - 26); ctx.lineTo(x + 9 + sway, y); ctx.lineTo(x - 9 + sway, y); ctx.fill();
  ctx.fillStyle = f.sash; ctx.fillRect(x - 7, y - 17, 14, 3);
  // head and mask
  ctx.fillStyle = f.robe; ctx.beginPath(); ctx.arc(x, y - 30, 6, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = GOLD;
  ctx.beginPath(); ctx.arc(x + d * 1.5, y - 31, 4.5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.moveTo(x + d * 4, y - 32); ctx.lineTo(x + d * 10, y - 29); ctx.lineTo(x + d * 4, y - 27); ctx.fill();
  ctx.fillStyle = '#2a3a6a'; ctx.fillRect(x + d * 2.5 - 1, y - 33, 2, 2);
  ctx.fillStyle = '#7fa8d8'; // a feather in the hood
  ctx.beginPath(); ctx.ellipse(x - d * 4, y - 38, 2, 5, -d * 0.5, 0, Math.PI * 2); ctx.fill();
}

// The sky obelisk: a crystal spire floating above a round marble dais, ringed by two slowly
// turning bands of light and wisps of wind. It glows gold once woken.
function drawSkyObelisk(ctx, o, time) {
  const awake = progress.obelisks.skies;
  const x = o.x, base = o.y, pulse = 0.5 + 0.5 * Math.sin(time * 1.8);
  const bob = Math.sin(time * 1.1) * 4;
  const bottom = base - 30 + bob, h = 118, top = bottom - h;
  if (awake) drawWokenBeam(ctx, x, top, '240, 205, 110', time);
  if (o.near) {
    ctx.fillStyle = `rgba(255, 235, 160, ${0.1 + 0.08 * pulse})`;
    ctx.beginPath(); ctx.ellipse(x, base - 80, 46, 92, 0, 0, Math.PI * 2); ctx.fill();
  }
  // dais
  ctx.fillStyle = SHADE; ctx.fillRect(x - 34, base - 6, 68, 6);
  ctx.fillStyle = STONE; ctx.fillRect(x - 28, base - 12, 56, 6);
  ctx.fillStyle = GOLD; ctx.fillRect(x - 28, base - 13, 56, 2);
  ctx.fillStyle = STONE; ctx.fillRect(x - 18, base - 18, 36, 6);
  // light pooling on the dais under the spire
  const glow = ctx.createRadialGradient(x, base - 18, 0, x, base - 18, 30);
  glow.addColorStop(0, awake ? `rgba(255, 225, 140, ${0.55 + 0.2 * pulse})` : `rgba(170, 210, 255, ${0.25 + 0.1 * pulse})`);
  glow.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = glow; ctx.fillRect(x - 30, base - 48, 60, 36);

  const ringY = [bottom - h * 0.3, bottom - h * 0.62];
  const ring = (i, front) => {
    const a = time * (i ? -0.8 : 0.6), rx = 26 - i * 6;
    ctx.strokeStyle = awake ? `rgba(255, 220, 130, ${0.7 + 0.2 * pulse})` : 'rgba(190, 215, 255, 0.45)';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(x, ringY[i], rx, 6, Math.sin(a) * 0.15, front ? 0 : Math.PI, front ? Math.PI : Math.PI * 2); ctx.stroke();
    const m = (a % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2); // a bead of light running round the ring
    if ((m < Math.PI) === front) {
      ctx.fillStyle = awake ? '#fff3c0' : '#d8e8ff';
      ctx.beginPath(); ctx.arc(x + Math.cos(m) * rx, ringY[i] + Math.sin(m) * 6, 2.5, 0, Math.PI * 2); ctx.fill();
    }
  };
  ring(0, false); ring(1, false);
  // the crystal: a long diamond, lit on one side
  ctx.fillStyle = awake ? '#f6edd0' : '#c8d6ee';
  ctx.beginPath(); ctx.moveTo(x, top); ctx.lineTo(x + 12, top + 26); ctx.lineTo(x + 8, bottom - 14); ctx.lineTo(x, bottom); ctx.lineTo(x - 8, bottom - 14); ctx.lineTo(x - 12, top + 26); ctx.fill();
  ctx.fillStyle = awake ? '#dcc690' : '#9fb2d6';
  ctx.beginPath(); ctx.moveTo(x, top); ctx.lineTo(x + 12, top + 26); ctx.lineTo(x + 8, bottom - 14); ctx.lineTo(x, bottom); ctx.fill();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
  ctx.beginPath(); ctx.moveTo(x - 3, top + 12); ctx.lineTo(x - 8, top + 28); ctx.lineTo(x - 6, top + 60); ctx.lineTo(x - 3, top + 28); ctx.fill();
  // gold bands and a wind rune
  ctx.fillStyle = GOLD; ctx.fillRect(x - 11, top + 26, 23, 3); ctx.fillRect(x - 9, bottom - 18, 18, 3);
  ctx.strokeStyle = awake ? `rgba(255, 200, 80, ${0.7 + 0.3 * pulse})` : `rgba(120, 170, 255, ${0.35 + 0.25 * pulse})`;
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(x, top + 58, 5, Math.PI * 0.2, Math.PI * 1.7); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x - 6, top + 72); ctx.quadraticCurveTo(x, top + 66, x + 6, top + 72); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x - 6, top + 80); ctx.quadraticCurveTo(x, top + 74, x + 6, top + 80); ctx.stroke();
  // light at the tip
  ctx.fillStyle = awake ? `rgba(255, 240, 180, ${0.7 + 0.3 * pulse})` : `rgba(200, 225, 255, ${0.4 + 0.3 * pulse})`;
  ctx.beginPath(); ctx.arc(x, top - 2, 3 + pulse * 2, 0, Math.PI * 2); ctx.fill();
  ring(0, true); ring(1, true);
  // wisps of wind curling around it
  ctx.strokeStyle = awake ? 'rgba(255, 240, 200, 0.5)' : 'rgba(220, 235, 255, 0.35)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 3; i++) {
    const t = (time * 0.35 + i / 3) % 1, wy = bottom - t * h, side = i % 2 ? 1 : -1;
    const wx = x + side * (18 + Math.sin(t * Math.PI * 2) * 6);
    ctx.globalAlpha = Math.sin(t * Math.PI);
    ctx.beginPath(); ctx.moveTo(wx - side * 10, wy + 4); ctx.quadraticCurveTo(wx, wy - 4, wx + side * 8, wy + 2); ctx.stroke();
  }
  ctx.globalAlpha = 1;
}
