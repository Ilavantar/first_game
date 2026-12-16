// The city of the sea people, on the floor of the deep sea east of the brass harbour, and the
// deep sea around it. Domed houses and spiral shell towers of pearly nacre stand on terraces
// (`C` tiles, drawn in level.js) around a palace with three domes and a great glowing pearl;
// kelp sways, coral grows in clumps, jellyfish drift overhead and merfolk swim about (they
// don't talk yet). Glowing crystals light the grottos in the cliffs on the way down.
//
// Deep down it gets dark: drawSeaDark dims everything but a pool of light round the player,
// less so in the city, and drawSeaLights then draws everything that glows on top.
// Everything here is scenery. The layout is data in levels/meadow/deepSea.js (`seaCity`).
import { TILE } from './level.js';
import { boxOf } from './physics.js';

const at = ([c, r]) => ({ x: c * TILE, y: r * TILE });
let area = null, inCity = false, dark = null;
let buildings = [], lamps = [], folk = [], jellies = [], coral = [], kelp = [], crystals = [], schools = [], vents = [];

const NACRE = '#c8c0dc', NACRE_LIGHT = '#ece6f6', NACRE_DARK = '#8c86a6', SHEEN = '#8ad8d0';
const PEARL = '230, 250, 255', GLOW = '120, 240, 230';
const CORAL = ['#e0708a', '#e89a50', '#a070d0', '#50c0b0', '#f0c060'];
const TAILS = [['#3a9a8a', '#62c8b0'], ['#3a6aa8', '#6aa0d8'], ['#7a5aa8', '#a88ad8'], ['#2a8a6a', '#58b890']];
const SKIN = ['#a8d8d0', '#b8c8e0', '#c8d8c0'];
const HAIR = ['#205a6a', '#5a2a5a', '#e0e8f0', '#2a3a6a'];

// Called whenever a map is loaded (most maps have no sea city).
export function setupSeaCity(level) {
  const S = level.seaCity ?? {};
  area = S.area && { x: S.area[0] * TILE, w: S.area[1] * TILE, top: S.area[2] * TILE };
  inCity = false;
  // [row where the dark begins, row where it's darkest, the middle column of the city's glow]
  dark = S.dark && { y0: S.dark[0] * TILE, y1: S.dark[1] * TILE };
  buildings = (S.buildings ?? []).map(([c, r, kind, size], i) => ({ ...at([c, r]), kind, size: size ?? 1, seed: i * 1.37 }));
  lamps = (S.lamps ?? []).map((p, i) => ({ ...at(p), phase: i * 1.1 }));
  jellies = (S.jellies ?? []).map(([c, r, size], i) => ({ ...at([c, r]), size: size ?? 1, phase: i * 2.3 }));
  coral = (S.coral ?? []).map(([c, r, size], i) => ({ ...at([c, r]), size: size ?? 1, color: CORAL[i % CORAL.length], seed: i }));
  kelp = (S.kelp ?? []).map(([c, r, h], i) => ({ ...at([c, r]), h: h * TILE, phase: i * 0.9 }));
  crystals = (S.crystals ?? []).map(([c, r, size, hang], i) => ({ ...at([c, r]), size: size ?? 1, hang: !!hang, phase: i * 1.7 }));
  schools = (S.fish ?? []).map(([c, r, range], i) => ({ ...at([c, r]), range: range * TILE, phase: i * 2.9 }));
  vents = (S.vents ?? []).map((p, i) => ({ ...at(p), phase: i * 0.6 }));
  folk = (S.folk ?? []).map(([c, r, range], i) => ({
    home: c * TILE, x: c * TILE, y: r * TILE, range: range * TILE,
    dir: i % 2 ? -1 : 1, speed: 26 + (i * 7) % 14, pause: (i * 0.7) % 2, t: i,
    tail: TAILS[i % TAILS.length], skin: SKIN[i % SKIN.length], hair: HAIR[i % HAIR.length], spear: i % 3 === 0,
  }));
}

export function updateSeaCity(dt) {
  for (const f of folk) {
    f.t += dt;
    if (f.pause > 0) { f.pause -= dt; continue; } // treading water
    f.x += f.dir * f.speed * dt;
    const off = f.x - f.home;
    if (Math.abs(off) > f.range) {
      f.x = f.home + Math.sign(off) * f.range;
      f.dir = -Math.sign(off);
      f.pause = 1 + Math.random() * 2;
    } else if (Math.random() < dt * 0.15) {
      f.pause = 0.8 + Math.random() * 1.5;
      if (Math.random() < 0.5) f.dir = -f.dir;
    }
  }
}

// A message when you first swim down into the city, otherwise null.
export function seaCityNote(p) {
  if (!area) return null;
  const b = boxOf(p);
  const inside = b.x + b.w > area.x && b.x < area.x + area.w && b.y > area.top;
  const msg = inside && !inCity ? 'The city of the sea people, at the bottom of the deep sea' : null;
  inCity = inside;
  return msg;
}

const onScreen = (x, w, cam, viewW) => x + w > cam.x && x - w < cam.x + viewW;

// Drawn behind the player and the water, in world coordinates.
export function drawSeaCity(ctx, cam, viewW, time) {
  for (const k of kelp) if (onScreen(k.x, 30, cam, viewW)) drawKelp(ctx, k, time, true);
  for (const s of schools) if (onScreen(s.x, s.range + 40, cam, viewW)) drawSchool(ctx, s, time);
  for (const c of crystals) if (onScreen(c.x, 30, cam, viewW)) drawCrystal(ctx, c, false);
  for (const b of buildings) {
    if (!onScreen(b.x, 300, cam, viewW)) continue;
    if (b.kind === 'dome') drawDome(ctx, b, time, false);
    else if (b.kind === 'tower') drawTower(ctx, b, time, false);
    else if (b.kind === 'palace') drawPalace(ctx, b, time, false);
    else if (b.kind === 'gate') drawGate(ctx, b, time, false);
    else if (b.kind === 'statue') drawStatue(ctx, b, time, false);
  }
  for (const c of coral) if (onScreen(c.x, 30, cam, viewW)) drawCoral(ctx, c, time);
  for (const l of lamps) if (onScreen(l.x, 20, cam, viewW)) drawLampPost(ctx, l);
  for (const f of folk) if (onScreen(f.x, 40, cam, viewW)) drawMerfolk(ctx, f);
  for (const k of kelp) if (onScreen(k.x, 30, cam, viewW)) drawKelp(ctx, k, time, false);
}

// The dark of the deep: drawn over everything once the water is drawn, deeper means darker,
// with a pool of light round the player, and the city's own glow lifting it a little.
export function drawSeaDark(ctx, cam, viewW, viewH, p) {
  if (!dark) return;
  const py = p.y - p.h / 2;
  const depth = Math.max(0, Math.min(1, (py - dark.y0) / (dark.y1 - dark.y0)));
  if (depth <= 0) return;
  let glow = 0;
  if (area) {
    const out = Math.max(0, Math.abs(p.x - (area.x + area.w / 2)) - area.w / 2);
    glow = Math.max(0, 1 - out / (14 * TILE)) * Math.max(0, Math.min(1, (py - area.top + 6 * TILE) / (8 * TILE)));
  }
  const a = 0.66 * depth * (1 - 0.5 * glow);
  const sx = p.x, sy = py;
  const g = ctx.createRadialGradient(sx, sy, 40, sx, sy, 230);
  g.addColorStop(0, 'rgba(0, 4, 12, 0)');
  g.addColorStop(1, `rgba(0, 4, 12, ${a})`);
  ctx.fillStyle = g;
  ctx.fillRect(cam.x, cam.y, viewW, viewH);
}

// Everything that glows, drawn over the water and the dark.
export function drawSeaLights(ctx, cam, viewW, time) {
  for (const c of crystals) if (onScreen(c.x, 60, cam, viewW)) drawCrystal(ctx, c, true, time);
  for (const b of buildings) {
    if (!onScreen(b.x, 300, cam, viewW)) continue;
    if (b.kind === 'dome') drawDome(ctx, b, time, true);
    else if (b.kind === 'tower') drawTower(ctx, b, time, true);
    else if (b.kind === 'palace') drawPalace(ctx, b, time, true);
    else if (b.kind === 'gate') drawGate(ctx, b, time, true);
    else if (b.kind === 'statue') drawStatue(ctx, b, time, true);
  }
  for (const l of lamps) if (onScreen(l.x, 40, cam, viewW)) drawLampLight(ctx, l, time);
  for (const v of vents) if (onScreen(v.x, 30, cam, viewW)) drawBubbles(ctx, v, time);
  for (const j of jellies) if (onScreen(j.x, 40, cam, viewW)) drawJelly(ctx, j, time);
  for (const f of folk) if (onScreen(f.x, 40, cam, viewW)) drawMerfolkGlint(ctx, f, time);
}

function halo(ctx, x, y, r, rgb, a) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, `rgba(${rgb}, ${a})`);
  g.addColorStop(1, `rgba(${rgb}, 0)`);
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
}

// A round window: dark in the first pass, glowing in the light pass.
function porthole(ctx, x, y, r, lit, time, seed) {
  if (!lit) {
    ctx.fillStyle = NACRE_DARK; ctx.beginPath(); ctx.arc(x, y, r + 2, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#1a2a3a'; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    return;
  }
  const f = 0.7 + 0.3 * Math.sin(time * 1.7 + seed);
  ctx.fillStyle = `rgba(${GLOW}, ${0.75 * f})`;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  halo(ctx, x, y, r * 3, GLOW, 0.18 * f);
}

// A domed house: a round wall with portholes and an arched door, a ribbed pearly dome on top
// and a little shell finial.
function drawDome(ctx, b, time, lit) {
  const s = b.size, x = b.x, y = b.y, w = 64 * s, wall = 30 * s, r = w / 2;
  if (lit) {
    porthole(ctx, x - w * 0.27, y - wall * 0.55, 4.5 * s, true, time, b.seed);
    porthole(ctx, x + w * 0.27, y - wall * 0.55, 4.5 * s, true, time, b.seed + 2);
    porthole(ctx, x, y - wall - r * 0.45, 3.5 * s, true, time, b.seed + 4);
    ctx.fillStyle = `rgba(${GLOW}, 0.35)`; // light in the doorway
    ctx.fillRect(x - 6 * s, y - 16 * s, 12 * s, 16 * s);
    return;
  }
  ctx.fillStyle = NACRE_DARK; ctx.fillRect(x - w / 2 - 3, y - 4, w + 6, 4);
  ctx.fillStyle = NACRE; ctx.fillRect(x - w / 2, y - wall, w, wall);
  ctx.fillStyle = SHEEN; ctx.fillRect(x - w / 2, y - wall, w, 3);
  // the dome, with ribs
  ctx.fillStyle = NACRE_LIGHT;
  ctx.beginPath(); ctx.ellipse(x, y - wall, r, r * 0.85, 0, Math.PI, 0); ctx.fill();
  ctx.strokeStyle = '#b8b0d0'; ctx.lineWidth = 1.5;
  for (const k of [-0.6, -0.25, 0.25, 0.6]) {
    ctx.beginPath(); ctx.moveTo(x + k * r, y - wall); ctx.quadraticCurveTo(x + k * r * 0.6, y - wall - r * 0.75, x, y - wall - r * 0.85); ctx.stroke();
  }
  ctx.fillStyle = '#f0b8c8'; // shell finial
  ctx.beginPath(); ctx.arc(x, y - wall - r * 0.85, 5 * s, Math.PI, 0); ctx.lineTo(x, y - wall - r * 0.85 + 4); ctx.fill();
  // door
  ctx.fillStyle = '#1a2a3a';
  ctx.beginPath(); ctx.moveTo(x - 7 * s, y); ctx.lineTo(x - 7 * s, y - 12 * s); ctx.arc(x, y - 12 * s, 7 * s, Math.PI, 0); ctx.lineTo(x + 7 * s, y); ctx.fill();
  porthole(ctx, x - w * 0.27, y - wall * 0.55, 4.5 * s, false);
  porthole(ctx, x + w * 0.27, y - wall * 0.55, 4.5 * s, false);
  porthole(ctx, x, y - wall - r * 0.45, 3.5 * s, false);
}

// A tall spiral shell tower, tapering to a point with a pearl at the tip. size: height in tiles.
function drawTower(ctx, b, time, lit) {
  const x = b.x, y = b.y, h = b.size * TILE, base = 20, top = y - h;
  const winAt = [];
  for (let yy = y - 26; yy > top + 30; yy -= 34) winAt.push(yy);
  if (lit) {
    for (const [i, wy] of winAt.entries()) porthole(ctx, x + (i % 2 ? 4 : -4), wy, 3.5, true, time, b.seed + i);
    const p = 0.6 + 0.4 * Math.sin(time * 1.3 + b.seed);
    halo(ctx, x, top - 4, 26, PEARL, 0.35 * p);
    ctx.fillStyle = `rgba(${PEARL}, ${0.8 + 0.2 * p})`;
    ctx.beginPath(); ctx.arc(x, top - 4, 4, 0, Math.PI * 2); ctx.fill();
    return;
  }
  ctx.fillStyle = NACRE;
  ctx.beginPath(); ctx.moveTo(x - base, y); ctx.quadraticCurveTo(x - base * 0.7, y - h * 0.6, x, top); ctx.quadraticCurveTo(x + base * 0.7, y - h * 0.6, x + base, y); ctx.fill();
  ctx.save(); ctx.clip();
  ctx.strokeStyle = '#a8a0c4'; ctx.lineWidth = 5;
  for (let yy = y; yy > top - 20; yy -= 22) { ctx.beginPath(); ctx.moveTo(x - base, yy); ctx.lineTo(x + base, yy - 14); ctx.stroke(); }
  ctx.fillStyle = 'rgba(90, 80, 130, 0.3)'; ctx.fillRect(x + 4, top, base, h); // shaded side
  ctx.restore();
  for (const [i, wy] of winAt.entries()) porthole(ctx, x + (i % 2 ? 4 : -4), wy, 3.5, false);
  ctx.fillStyle = NACRE_DARK; ctx.fillRect(x - base - 3, y - 4, base * 2 + 6, 4);
}

// The palace: a wide colonnaded hall under a great dome flanked by two smaller ones, a spire
// rising from the great dome with a big glowing pearl, and a tall arched doorway.
function drawPalace(ctx, b, time, lit) {
  const x = b.x, y = b.y, w = 600, wall = 92;
  const domes = [[-190, 62], [0, 104], [190, 62]];
  const windows = [];
  for (let i = -5; i <= 5; i++) if (Math.abs(i) > 1) windows.push(x + i * 50);
  if (lit) {
    for (const [i, wx] of windows.entries()) {
      const f = 0.7 + 0.3 * Math.sin(time * 1.4 + i);
      ctx.fillStyle = `rgba(${GLOW}, ${0.6 * f})`;
      ctx.beginPath(); ctx.moveTo(wx - 8, y - 22); ctx.lineTo(wx - 8, y - 56); ctx.arc(wx, y - 56, 8, Math.PI, 0); ctx.lineTo(wx + 8, y - 22); ctx.fill();
      halo(ctx, wx, y - 40, 30, GLOW, 0.12 * f);
    }
    ctx.fillStyle = `rgba(${GLOW}, 0.45)`; // the great doorway
    ctx.beginPath(); ctx.moveTo(x - 22, y - 8); ctx.lineTo(x - 22, y - 50); ctx.arc(x, y - 50, 22, Math.PI, 0); ctx.lineTo(x + 22, y - 8); ctx.fill();
    for (const [dx, r] of domes) porthole(ctx, x + dx, y - wall - 8 - r * 0.45, r * 0.12, true, time, dx);
    // the great pearl atop the spire
    const p = 0.6 + 0.4 * Math.sin(time * 0.9);
    const py = y - wall - 104 * 0.9 - 64;
    halo(ctx, x, py, 110, PEARL, 0.28 * p);
    halo(ctx, x, py, 40, PEARL, 0.5);
    ctx.fillStyle = '#f4fbff'; ctx.beginPath(); ctx.arc(x, py, 11, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(180, 220, 255, 0.7)'; ctx.beginPath(); ctx.arc(x + 3, py + 3, 6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(x - 4, py - 4, 3, 0, Math.PI * 2); ctx.fill();
    return;
  }
  // steps and base
  ctx.fillStyle = NACRE_DARK; ctx.fillRect(x - w / 2 - 8, y - 8, w + 16, 8);
  ctx.fillStyle = NACRE; ctx.fillRect(x - w / 2, y - wall, w, wall - 8);
  ctx.fillStyle = '#a8a0c4'; ctx.fillRect(x - w / 2, y - wall + 10, w, 4);
  // domes, back to front
  for (const [dx, r] of domes) {
    const cx = x + dx, cy = y - wall - 8;
    ctx.fillStyle = NACRE_DARK; ctx.fillRect(cx - r - 6, cy, r * 2 + 12, 10); // drum
    ctx.fillStyle = r > 80 ? '#d8e8f0' : NACRE_LIGHT;
    ctx.beginPath(); ctx.ellipse(cx, cy, r, r * 0.9, 0, Math.PI, 0); ctx.fill();
    ctx.strokeStyle = '#a8b8d0'; ctx.lineWidth = 2;
    for (const k of [-0.7, -0.35, 0, 0.35, 0.7]) {
      ctx.beginPath(); ctx.moveTo(cx + k * r, cy); ctx.quadraticCurveTo(cx + k * r * 0.6, cy - r * 0.8, cx, cy - r * 0.9); ctx.stroke();
    }
    ctx.fillStyle = SHEEN; ctx.fillRect(cx - r, cy - 2, r * 2, 3);
    porthole(ctx, cx, cy - r * 0.45, r * 0.12, false);
  }
  // the spire on the great dome
  const sy = y - wall - 8 - 104 * 0.9;
  ctx.fillStyle = NACRE_LIGHT;
  ctx.beginPath(); ctx.moveTo(x - 9, sy + 4); ctx.lineTo(x, sy - 52); ctx.lineTo(x + 9, sy + 4); ctx.fill();
  ctx.strokeStyle = '#a8a0c4'; ctx.lineWidth = 2;
  for (let i = 1; i < 5; i++) { ctx.beginPath(); ctx.moveTo(x - 9 + i * 1.8, sy + 4 - i * 11); ctx.lineTo(x + 9 - i * 1.8, sy - 4 - i * 11); ctx.stroke(); }
  // colonnade: columns between arched windows
  for (let i = -6; i <= 6; i++) {
    const cx = x + i * 50 + 25;
    if (cx > x + w / 2 - 10) continue;
    ctx.fillStyle = NACRE_LIGHT; ctx.fillRect(cx - 5, y - wall + 16, 10, wall - 24);
    ctx.fillStyle = SHEEN; ctx.fillRect(cx - 7, y - wall + 14, 14, 4);
  }
  for (const wx of windows) {
    ctx.fillStyle = '#1a2a3a';
    ctx.beginPath(); ctx.moveTo(wx - 9, y - 21); ctx.lineTo(wx - 9, y - 56); ctx.arc(wx, y - 56, 9, Math.PI, 0); ctx.lineTo(wx + 9, y - 21); ctx.fill();
  }
  ctx.fillStyle = '#1a2a3a'; // the great doorway, with a shell above it
  ctx.beginPath(); ctx.moveTo(x - 24, y - 8); ctx.lineTo(x - 24, y - 50); ctx.arc(x, y - 50, 24, Math.PI, 0); ctx.lineTo(x + 24, y - 8); ctx.fill();
  ctx.fillStyle = '#f0b8c8';
  ctx.beginPath(); ctx.arc(x, y - 80, 12, Math.PI, 0); ctx.lineTo(x, y - 74); ctx.fill();
  ctx.strokeStyle = '#d890a8'; ctx.lineWidth = 1.5;
  for (const a of [-0.6, 0, 0.6]) { ctx.beginPath(); ctx.moveTo(x, y - 75); ctx.lineTo(x + Math.sin(a) * 11, y - 80 - Math.cos(a) * 11); ctx.stroke(); }
}

// The city gate: two twisted coral pillars joined by an arch, with a pearl hanging from it.
function drawGate(ctx, b, time, lit) {
  const x = b.x, y = b.y, half = 46, h = 118;
  const sway = Math.sin(time * 0.8 + b.seed) * 3;
  if (lit) {
    const p = 0.6 + 0.4 * Math.sin(time * 1.5);
    halo(ctx, x + sway, y - h + 34, 34, PEARL, 0.35 * p);
    ctx.fillStyle = `rgba(${PEARL}, 0.95)`; ctx.beginPath(); ctx.arc(x + sway, y - h + 34, 6, 0, Math.PI * 2); ctx.fill();
    return;
  }
  for (const side of [-1, 1]) {
    const px = x + side * half;
    ctx.fillStyle = '#c85a72'; ctx.fillRect(px - 9, y - h + 10, 18, h - 10);
    ctx.strokeStyle = '#e88aa0'; ctx.lineWidth = 4;
    for (let yy = y - 6; yy > y - h + 14; yy -= 14) { ctx.beginPath(); ctx.moveTo(px - 9, yy); ctx.lineTo(px + 9, yy - 8); ctx.stroke(); }
    ctx.fillStyle = '#e88aa0'; // little branches
    ctx.fillRect(px + side * 9, y - h * 0.55, side * 10, 4); ctx.fillRect(px + side * 17, y - h * 0.55 - 10, 4 * side, 12);
  }
  ctx.strokeStyle = '#c85a72'; ctx.lineWidth = 16;
  ctx.beginPath(); ctx.arc(x, y - h + 10, half, Math.PI, 0); ctx.stroke();
  ctx.strokeStyle = '#e88aa0'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(x, y - h + 10, half + 6, Math.PI, 0); ctx.stroke();
  ctx.strokeStyle = NACRE_LIGHT; ctx.lineWidth = 1; // the pearl's string
  ctx.beginPath(); ctx.moveTo(x, y - h - 36); ctx.lineTo(x + sway, y - h + 28); ctx.stroke();
}

// A statue of a sea king on a plinth, raising a trident whose tips glow.
function drawStatue(ctx, b, time, lit) {
  const x = b.x, y = b.y;
  if (lit) {
    const p = 0.6 + 0.4 * Math.sin(time * 2);
    for (const dx of [-6, 0, 6]) halo(ctx, x + 22 + dx, y - 132, 12, GLOW, 0.5 * p);
    ctx.fillStyle = `rgba(${GLOW}, 0.9)`; ctx.fillRect(x - 7, y - 101, 4, 2); ctx.fillRect(x + 3, y - 101, 4, 2);
    return;
  }
  ctx.fillStyle = NACRE_DARK; ctx.fillRect(x - 24, y - 26, 48, 26);
  ctx.fillStyle = NACRE; ctx.fillRect(x - 20, y - 30, 40, 6);
  const stone = '#9aa4b8';
  ctx.fillStyle = stone; // tail curling on the plinth
  ctx.beginPath(); ctx.moveTo(x - 10, y - 30); ctx.quadraticCurveTo(x - 30, y - 34, x - 22, y - 48); ctx.lineTo(x - 14, y - 44);
  ctx.quadraticCurveTo(x - 18, y - 38, x, y - 40); ctx.lineTo(x + 10, y - 30); ctx.fill();
  ctx.beginPath(); ctx.moveTo(x - 22, y - 48); ctx.lineTo(x - 32, y - 58); ctx.lineTo(x - 20, y - 54); ctx.lineTo(x - 14, y - 62); ctx.fill(); // fluke
  ctx.fillRect(x - 10, y - 90, 20, 50); // body
  ctx.beginPath(); ctx.arc(x, y - 98, 10, 0, Math.PI * 2); ctx.fill(); // head
  ctx.fillStyle = '#c8b070'; // crown
  for (const dx of [-8, -3, 2, 7]) ctx.fillRect(x + dx - 1, y - 114, 3, 8);
  ctx.fillRect(x - 9, y - 108, 18, 3);
  ctx.fillStyle = stone; ctx.fillRect(x + 8, y - 84, 14, 6); ctx.fillRect(x + 18, y - 96, 6, 16); // raised arm
  ctx.fillStyle = '#7a8498'; ctx.fillRect(x + 20, y - 132, 4, 104); // trident
  ctx.fillRect(x + 14, y - 126, 16, 3);
  for (const dx of [-6, 0, 6]) ctx.fillRect(x + 21 + dx, y - 134, 2.5, 10);
  ctx.fillStyle = '#5a6478'; ctx.fillRect(x - 6, y - 100, 4, 2); ctx.fillRect(x + 2, y - 100, 4, 2); // eyes
}

// Kelp: a tall strand with leaves, swaying; one layer behind the city and one in front.
function drawKelp(ctx, k, time, back) {
  const n = 10, off = back ? -8 : 6;
  ctx.strokeStyle = back ? '#1e4a3a' : '#3a7a4a'; ctx.lineWidth = back ? 4 : 3;
  ctx.fillStyle = back ? '#1e4a3a' : '#4a8a50';
  let px = k.x + off, py = k.y;
  ctx.beginPath(); ctx.moveTo(px, py);
  const pts = [];
  for (let i = 1; i <= n; i++) {
    const t = i / n;
    px = k.x + off + Math.sin(time * 0.9 + k.phase + t * 2.5 + (back ? 1 : 0)) * 12 * t;
    py = k.y - k.h * t * (back ? 1.1 : 1);
    ctx.lineTo(px, py); pts.push([px, py, i]);
  }
  ctx.stroke();
  for (const [lx, ly, i] of pts) {
    if (i % 2) continue;
    const side = i % 4 ? 1 : -1;
    ctx.beginPath(); ctx.ellipse(lx + side * 6, ly + 2, 7, 3, side * 0.6, 0, Math.PI * 2); ctx.fill();
  }
}

// Coral: a branching clump in one of a few colours, or a fan (every third one).
function drawCoral(ctx, c, time) {
  const s = c.size, x = c.x, y = c.y;
  ctx.strokeStyle = c.color; ctx.fillStyle = c.color; ctx.lineCap = 'round';
  if (c.seed % 3 === 2) { // a sea fan
    ctx.globalAlpha = 0.9;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.ellipse(x, y - 18 * s, 18 * s, 18 * s, 0, Math.PI * 1.05, Math.PI * 1.95); ctx.closePath(); ctx.fill();
    ctx.globalAlpha = 1;
    ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 1;
    for (const a of [-0.9, -0.45, 0, 0.45, 0.9]) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.sin(a) * 18 * s, y - 18 * s - Math.cos(a) * 16 * s); ctx.stroke(); }
    ctx.lineCap = 'butt';
    return;
  }
  ctx.lineWidth = 4 * s;
  const branch = (bx, by, ang, len, depth) => {
    const ex = bx + Math.sin(ang) * len, ey = by - Math.cos(ang) * len;
    ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(ex, ey); ctx.stroke();
    if (depth > 0) { branch(ex, ey, ang - 0.5, len * 0.7, depth - 1); branch(ex, ey, ang + 0.45, len * 0.65, depth - 1); }
    else { ctx.beginPath(); ctx.arc(ex, ey, 2.5 * s, 0, Math.PI * 2); ctx.fill(); }
  };
  branch(x, y, Math.sin(time * 0.5 + c.seed) * 0.05, 12 * s, 2);
  ctx.lineCap = 'butt';
}

function drawLampPost(ctx, l) {
  ctx.fillStyle = NACRE_DARK; ctx.fillRect(l.x - 1.5, l.y - 30, 3, 30);
  ctx.fillStyle = NACRE; ctx.fillRect(l.x - 5, l.y - 4, 10, 4);
  ctx.strokeStyle = NACRE_DARK; ctx.lineWidth = 2; // a cupped shell holding the pearl
  ctx.beginPath(); ctx.arc(l.x, l.y - 34, 6, 0.1 * Math.PI, 0.9 * Math.PI); ctx.stroke();
}
function drawLampLight(ctx, l, time) {
  const p = 0.7 + 0.3 * Math.sin(time * 1.8 + l.phase);
  halo(ctx, l.x, l.y - 35, 40, PEARL, 0.3 * p);
  ctx.fillStyle = `rgba(${PEARL}, ${0.9 * p + 0.1})`;
  ctx.beginPath(); ctx.arc(l.x, l.y - 35, 4, 0, Math.PI * 2); ctx.fill();
}

// A glowing crystal cluster growing up from a floor, or hanging from a ceiling (hang).
function drawCrystal(ctx, c, lit, time) {
  const s = c.size, dir = c.hang ? 1 : -1;
  const shards = [[-9, 22, -0.3], [0, 34, 0], [8, 26, 0.35], [-3, 16, -0.6]];
  if (lit) {
    const p = 0.6 + 0.4 * Math.sin(time * 1.2 + c.phase);
    halo(ctx, c.x, c.y + dir * 18 * s, 70 * s, '150, 120, 255', 0.3 * p);
    ctx.fillStyle = `rgba(200, 170, 255, ${0.5 * p})`;
  } else ctx.fillStyle = '#6a50b0';
  for (const [dx, len, tilt] of shards) {
    const bx = c.x + dx * s, l = len * s, tx = bx + Math.sin(tilt) * l, ty = c.y + dir * Math.cos(tilt) * l;
    ctx.beginPath(); ctx.moveTo(bx - 4 * s, c.y); ctx.lineTo(tx, ty); ctx.lineTo(bx + 4 * s, c.y); ctx.fill();
  }
}

function drawBubbles(ctx, v, time) {
  ctx.strokeStyle = 'rgba(200, 240, 255, 0.6)'; ctx.lineWidth = 1;
  for (let i = 0; i < 6; i++) {
    const t = (time * 0.2 + i / 6 + v.phase) % 1;
    ctx.beginPath(); ctx.arc(v.x + Math.sin(time * 2 + i * 1.7) * 4, v.y - t * 260, 1.5 + (i % 3), 0, Math.PI * 2); ctx.stroke();
  }
}

// A jellyfish pulsing slowly up and drifting down again, glowing softly.
function drawJelly(ctx, j, time) {
  const t = time * 1.4 + j.phase, s = j.size;
  const x = j.x + Math.sin(time * 0.3 + j.phase) * 20, y = j.y + Math.sin(time * 0.4 + j.phase) * 24;
  const squeeze = 1 + Math.sin(t) * 0.12;
  halo(ctx, x, y, 34 * s, '255, 140, 220', 0.18);
  ctx.fillStyle = 'rgba(255, 170, 230, 0.55)';
  ctx.beginPath(); ctx.ellipse(x, y, 12 * s / squeeze, 9 * s * squeeze, 0, Math.PI, 0); ctx.fill();
  ctx.strokeStyle = 'rgba(255, 190, 240, 0.5)'; ctx.lineWidth = 1.2;
  for (let i = 0; i < 5; i++) {
    const tx = x - 8 * s + i * 4 * s;
    ctx.beginPath(); ctx.moveTo(tx, y);
    ctx.quadraticCurveTo(tx + Math.sin(t + i) * 4, y + 10 * s, tx + Math.sin(t * 0.7 + i) * 5, y + 22 * s); ctx.stroke();
  }
}

// A school of little fish circling back and forth.
function drawSchool(ctx, s, time) {
  ctx.fillStyle = 'rgba(170, 200, 230, 0.8)';
  const a = time * 0.4 + s.phase, dir = Math.cos(a) > 0 ? -1 : 1;
  for (let i = 0; i < 9; i++) {
    const x = s.x + Math.sin(a) * s.range + ((i * 37) % 50) - 25, y = s.y + ((i * 23) % 30) - 15 + Math.sin(time * 2 + i) * 3;
    ctx.beginPath(); ctx.ellipse(x, y, 5, 2, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(x - dir * 4, y); ctx.lineTo(x - dir * 9, y - 3); ctx.lineTo(x - dir * 9, y + 3); ctx.fill();
  }
}

// One of the sea people: a fish tail that sways as they swim, a long-haired upper body,
// a shell crown, and sometimes a spear.
function drawMerfolk(ctx, f) {
  const d = f.dir, swim = f.pause > 0 ? 1.5 : 5, t = f.t * swim;
  const x = f.x, y = f.y + Math.sin(f.t * 1.3) * 4;
  ctx.save(); ctx.translate(x, y); ctx.scale(d, 1);
  // tail, swaying behind them, then the fluke
  const wag = Math.sin(t) * 5;
  ctx.fillStyle = f.tail[0];
  ctx.beginPath(); ctx.moveTo(-2, -7); ctx.quadraticCurveTo(-14, -6 + wag * 0.4, -24, wag); ctx.lineTo(-24, wag + 3); ctx.quadraticCurveTo(-14, 6 + wag * 0.4, -2, 6); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-23, wag + 1.5); ctx.lineTo(-33, wag - 8); ctx.lineTo(-30, wag + 1.5); ctx.lineTo(-33, wag + 10); ctx.fill();
  ctx.fillStyle = f.tail[1]; // scales
  for (const sx of [-6, -11, -16]) { ctx.beginPath(); ctx.arc(sx, wag * (-sx / 24) * 0.6, 2, 0, Math.PI * 2); ctx.fill(); }
  // upper body, leaning forward as they swim
  ctx.fillStyle = f.skin;
  ctx.beginPath(); ctx.moveTo(-3, -7); ctx.lineTo(8, -12); ctx.lineTo(10, -4); ctx.lineTo(-2, 6); ctx.fill();
  ctx.beginPath(); ctx.arc(13, -13, 5.5, 0, Math.PI * 2); ctx.fill(); // head
  ctx.fillStyle = f.hair; // hair streaming back
  ctx.beginPath(); ctx.moveTo(15, -18); ctx.quadraticCurveTo(4, -20, -6 + Math.sin(t * 0.7) * 2, -12); ctx.quadraticCurveTo(4, -14, 9, -10); ctx.lineTo(11, -16); ctx.fill();
  ctx.fillStyle = '#f0c8d8'; // shell crown
  ctx.beginPath(); ctx.arc(13, -18, 3, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#1a2a3a'; ctx.fillRect(15, -14.5, 1.5, 1.5); // eye
  ctx.strokeStyle = f.skin; ctx.lineWidth = 2.5; // arm
  ctx.beginPath(); ctx.moveTo(6, -9); ctx.lineTo(14 + Math.sin(t * 0.5) * 2, -3); ctx.stroke();
  if (f.spear) {
    ctx.strokeStyle = '#c8b070'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(4, 4); ctx.lineTo(26, -10); ctx.stroke();
    ctx.fillStyle = '#e8e0c0'; ctx.beginPath(); ctx.moveTo(26, -13); ctx.lineTo(31, -12); ctx.lineTo(26, -8); ctx.fill();
  }
  ctx.restore();
}
function drawMerfolkGlint(ctx, f, time) { // their shell crowns catch the light
  const y = f.y + Math.sin(f.t * 1.3) * 4;
  ctx.fillStyle = `rgba(${PEARL}, ${0.5 + 0.3 * Math.sin(time * 3 + f.home)})`;
  ctx.beginPath(); ctx.arc(f.x + f.dir * 13, y - 19, 1.6, 0, Math.PI * 2); ctx.fill();
}
