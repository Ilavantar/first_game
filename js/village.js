// The forest people's village: huts, a campfire, lanterns and villagers who wander about.
// It's scenery for now (no talking yet). The layout is data in levels/meadow.js (`village`).
import { TILE } from './level.js';
import { boxOf } from './physics.js';
import { input } from './input.js';
import { progress } from './progress.js';
import { wakeSchool } from './buildings.js';
import { drawWokenBeam } from './shrine.js';

let huts = [], fire = null, obelisk = null, lanterns = [], villagers = [];

// Each villager gets its own colours, size and pace, picked from these.
const HOODS = ['#5c9e4a', '#8fb84a', '#c9782e', '#6f8f3a', '#b0a040', '#4f8a6a'];
const CLOAKS = ['#3f6e34', '#5e7a30', '#8a5426', '#4a6328', '#7a6e2c', '#35614a'];

// Called whenever a map is loaded (a map without a village just has none of these).
export function setupVillage(level) {
  const V = level.village ?? {};
  huts = (V.huts ?? []).map(([c, r, style]) => ({ x: c * TILE, y: r * TILE, style }));
  fire = V.fire && { x: V.fire[0] * TILE, y: V.fire[1] * TILE };
  obelisk = V.obelisk && { x: V.obelisk[0] * TILE, y: V.obelisk[1] * TILE, near: false };
  lanterns = (V.lanterns ?? []).map(([a, b, r]) => ({ x1: a * TILE, x2: b * TILE, y: r * TILE }));
  villagers = (V.villagers ?? []).map(([c, r, range], i) => ({
    home: c * TILE, x: c * TILE, y: r * TILE, range: range * TILE,
    dir: i % 2 ? 1 : -1, speed: 18 + (i * 7) % 14, pause: (i * 0.7) % 2, step: 0,
    hood: HOODS[i % HOODS.length], cloak: CLOAKS[i % CLOAKS.length], size: 1.05 + ((i * 3) % 4) * 0.07,
  }));
}

export function updateVillage(dt) {
  for (const v of villagers) {
    if (v.pause > 0) { v.pause -= dt; continue; }
    v.x += v.dir * v.speed * dt;
    v.step += dt * v.speed * 0.25;
    const off = v.x - v.home;
    if (Math.abs(off) > v.range) { // end of their stroll: stop for a moment, then turn back
      v.x = v.home + Math.sign(off) * v.range;
      v.dir = -Math.sign(off);
      v.pause = 1 + Math.random() * 2.5;
    } else if (Math.random() < dt * 0.15) { // now and then they stop to look around
      v.pause = 0.8 + Math.random() * 2;
      if (Math.random() < 0.5) v.dir = -v.dir;
    }
  }
}

// A message when the player first comes up to the forest obelisk, otherwise null.
// Pushing up there wakes it, so nature towers can be built at the town obelisk.
export function villageNote(p) {
  if (!obelisk) return null;
  const b = boxOf(p);
  const near = b.x < obelisk.x + 40 && b.x + b.w > obelisk.x - 40 && b.y < obelisk.y && b.y + b.h > obelisk.y - 120;
  let msg = null;
  if (near && input.pressed('enter') && wakeSchool('nature')) msg = 'The forest obelisk wakes: nature towers can now be built in town';
  else if (near && !obelisk.near) {
    msg = progress.obelisks.nature ? 'The forest obelisk: its nature magic flows to your town' : 'The forest obelisk: push up to wake it';
  }
  obelisk.near = near;
  return msg;
}

const onScreen = (x, w, cam, viewW) => x + w > cam.x && x - w < cam.x + viewW;

// Drawn behind the player, in world coordinates.
export function drawVillage(ctx, cam, viewW, time) {
  for (const l of lanterns) if (onScreen((l.x1 + l.x2) / 2, (l.x2 - l.x1) / 2 + 40, cam, viewW)) drawLanternPoles(ctx, l);
  for (const h of huts) {
    if (!onScreen(h.x, 120, cam, viewW)) continue;
    if (h.style === 'stilt') drawStiltHut(ctx, h.x, h.y, time);
    else if (h.style === 'tree') drawTreeHouse(ctx, h.x, h.y, time);
    else drawRoundHut(ctx, h.x, h.y, time);
  }
  for (const l of lanterns) if (onScreen((l.x1 + l.x2) / 2, (l.x2 - l.x1) / 2 + 40, cam, viewW)) drawLanterns(ctx, l, time);
  if (obelisk && onScreen(obelisk.x, 80, cam, viewW)) {
    if (progress.obelisks.nature) drawWokenBeam(ctx, obelisk.x - 3, obelisk.y - 118, '160, 255, 130', time);
    drawForestObelisk(ctx, obelisk, time);
  }
  if (fire && onScreen(fire.x, 60, cam, viewW)) drawFire(ctx, fire.x, fire.y, time);
  for (const v of villagers) if (onScreen(v.x, 20, cam, viewW)) drawVillager(ctx, v, time);
}

// A warm window light that flickers a little.
function windowLight(ctx, x, y, w, h, time, seed) {
  const f = 0.8 + 0.2 * Math.sin(time * 5 + seed) * Math.sin(time * 3.3 + seed * 2);
  ctx.fillStyle = `rgba(255, 200, 110, ${f})`;
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = '#4a3020';
  ctx.fillRect(x + w / 2 - 1, y, 2, h);
}

// Layered leaf thatch: a triangle roof covered in rows of rounded leaves.
function leafRoof(ctx, cx, base, w, h, dark, light) {
  ctx.fillStyle = dark;
  ctx.beginPath();
  ctx.moveTo(cx - w / 2, base); ctx.lineTo(cx, base - h); ctx.lineTo(cx + w / 2, base);
  ctx.fill();
  ctx.fillStyle = light;
  for (let row = 0; row < 3; row++) {
    const y = base - row * (h / 3.2);
    const half = (w / 2) * (1 - row / 3.2);
    for (let x = cx - half + 6; x <= cx + half - 6; x += 10) {
      ctx.beginPath(); ctx.arc(x, y - 2, 5, Math.PI, 0); ctx.fill();
    }
  }
  ctx.fillStyle = dark; // a little leaf tuft on the tip
  ctx.beginPath(); ctx.ellipse(cx + 3, base - h - 3, 3, 7, 0.5, 0, Math.PI * 2); ctx.fill();
}

function drawRoundHut(ctx, x, ground, time) {
  // Walls of woven branches
  ctx.fillStyle = '#7a5636';
  ctx.beginPath();
  ctx.moveTo(x - 32, ground); ctx.lineTo(x - 30, ground - 34); ctx.lineTo(x + 30, ground - 34); ctx.lineTo(x + 32, ground);
  ctx.fill();
  ctx.strokeStyle = '#5e4028';
  ctx.lineWidth = 1.5;
  for (let y = ground - 28; y < ground; y += 7) {
    ctx.beginPath(); ctx.moveTo(x - 31, y); ctx.lineTo(x + 31, y); ctx.stroke();
  }
  // Door and window
  ctx.fillStyle = '#2a1c14';
  ctx.beginPath();
  ctx.moveTo(x - 8, ground); ctx.lineTo(x - 8, ground - 16); ctx.arc(x, ground - 16, 8, Math.PI, 0); ctx.lineTo(x + 8, ground);
  ctx.fill();
  windowLight(ctx, x + 15, ground - 25, 9, 8, time, x);
  leafRoof(ctx, x, ground - 30, 86, 44, '#3f6e34', '#5c9e4a');
}

function drawStiltHut(ctx, x, ground, time) {
  const floor = ground - 28;
  // Stilts and a ladder up to the door
  ctx.fillStyle = '#5e4028';
  for (const sx of [-24, -8, 8, 24]) ctx.fillRect(x + sx - 2, floor, 4, 28);
  ctx.fillStyle = '#7a5636';
  ctx.fillRect(x - 30, floor - 3, 60, 5);
  ctx.strokeStyle = '#8a6440';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x - 4, floor); ctx.lineTo(x - 14, ground);
  ctx.moveTo(x + 6, floor); ctx.lineTo(x - 4, ground);
  for (let i = 1; i < 4; i++) {
    const t = i / 4;
    ctx.moveTo(x - 4 - 10 * t, floor + 28 * t); ctx.lineTo(x + 6 - 10 * t, floor + 28 * t);
  }
  ctx.stroke();
  // Walls of upright planks
  ctx.fillStyle = '#8a6440';
  ctx.fillRect(x - 25, floor - 30, 50, 27);
  ctx.fillStyle = '#6e4e30';
  for (let px = x - 25; px < x + 25; px += 8) ctx.fillRect(px, floor - 30, 1.5, 27);
  ctx.fillStyle = '#2a1c14';
  ctx.fillRect(x - 5, floor - 20, 12, 17);
  windowLight(ctx, x - 20, floor - 24, 9, 8, time, x);
  leafRoof(ctx, x, floor - 26, 72, 38, '#6e6230', '#a09040');
}

function drawTreeHouse(ctx, x, ground, time) {
  // A huge old tree with a door in its roots and a hut built around its trunk.
  ctx.fillStyle = '#4a3326';
  ctx.beginPath();
  ctx.moveTo(x - 30, ground); ctx.quadraticCurveTo(x - 16, ground - 20, x - 15, ground - 150);
  ctx.lineTo(x + 15, ground - 150); ctx.quadraticCurveTo(x + 16, ground - 20, x + 30, ground);
  ctx.fill();
  ctx.fillStyle = '#3a271c';
  ctx.fillRect(x - 6, ground - 140, 3, 120);
  ctx.fillRect(x + 7, ground - 120, 2, 80);
  // Round door in the roots, with light behind it
  ctx.fillStyle = '#2a1c14';
  ctx.beginPath(); ctx.arc(x, ground - 11, 11, Math.PI, 0); ctx.lineTo(x + 11, ground); ctx.lineTo(x - 11, ground); ctx.fill();
  windowLight(ctx, x - 4, ground - 16, 8, 6, time, x + 3);
  // Canopy
  ctx.fillStyle = '#2f6b45';
  const cy = ground - 165;
  ctx.beginPath();
  ctx.arc(x, cy, 52, 0, Math.PI * 2);
  ctx.arc(x - 44, cy + 22, 36, 0, Math.PI * 2);
  ctx.arc(x + 44, cy + 22, 36, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3f8a57';
  ctx.beginPath(); ctx.arc(x - 14, cy - 16, 26, 0, Math.PI * 2); ctx.fill();
  // The hut around the trunk, on a deck with a railing
  const deck = ground - 74;
  ctx.fillStyle = '#7a5636';
  ctx.fillRect(x - 40, deck, 80, 5);
  ctx.strokeStyle = '#7a5636';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x - 40, deck - 10); ctx.lineTo(x - 24, deck - 10);
  for (const px of [-40, -32, -24]) { ctx.moveTo(x + px, deck); ctx.lineTo(x + px, deck - 10); }
  ctx.moveTo(x - 30, deck + 5); ctx.lineTo(x - 18, deck + 22); // braces into the trunk
  ctx.moveTo(x + 30, deck + 5); ctx.lineTo(x + 18, deck + 22);
  ctx.stroke();
  ctx.fillStyle = '#8a6440';
  ctx.fillRect(x - 20, deck - 26, 52, 26);
  windowLight(ctx, x + 14, deck - 20, 9, 8, time, x + 7);
  ctx.fillStyle = '#2a1c14';
  ctx.fillRect(x - 14, deck - 18, 10, 18);
  leafRoof(ctx, x + 6, deck - 22, 70, 30, '#3f6e34', '#5c9e4a');
  // Rope ladder down to the ground
  ctx.strokeStyle = '#b09060';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(x - 36, deck + 5); ctx.lineTo(x - 36, ground);
  ctx.moveTo(x - 28, deck + 5); ctx.lineTo(x - 28, ground);
  for (let y = deck + 12; y < ground; y += 9) { ctx.moveTo(x - 36, y); ctx.lineTo(x - 28, y); }
  ctx.stroke();
}

// Poles that hold up a lantern string (drawn before the huts, so they rise out of the roofs).
function drawLanternPoles(ctx, l) {
  ctx.fillStyle = '#5e4028';
  for (const x of [l.x1, l.x2]) ctx.fillRect(x - 1.5, l.y, 3, 60);
}

function drawLanterns(ctx, l, time) {
  const sag = 22, mid = (l.x1 + l.x2) / 2;
  ctx.strokeStyle = '#3a2a1e';
  ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(l.x1, l.y); ctx.quadraticCurveTo(mid, l.y + sag * 2, l.x2, l.y); ctx.stroke();
  const n = Math.max(2, Math.round((l.x2 - l.x1) / 48));
  for (let i = 1; i < n; i++) {
    const t = i / n;
    const x = (1 - t) ** 2 * l.x1 + 2 * (1 - t) * t * mid + t * t * l.x2;
    const y = l.y + 2 * (1 - t) * t * sag * 2;
    const f = 0.75 + 0.25 * Math.sin(time * 4 + i * 1.7);
    ctx.fillStyle = `rgba(255, 190, 90, ${0.18 * f})`;
    ctx.beginPath(); ctx.arc(x, y + 7, 11, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = i % 2 ? `rgba(255, 200, 100, ${f})` : `rgba(160, 240, 160, ${f})`;
    ctx.beginPath(); ctx.ellipse(x, y + 7, 3.5, 5, 0, 0, Math.PI * 2); ctx.fill();
  }
}

function drawFire(ctx, x, ground, time) {
  const glow = ctx.createRadialGradient(x, ground - 10, 0, x, ground - 10, 70);
  glow.addColorStop(0, 'rgba(255, 170, 80, 0.35)');
  glow.addColorStop(1, 'rgba(255, 170, 80, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(x - 70, ground - 80, 140, 84);
  ctx.fillStyle = '#6b6470'; // ring of stones
  for (const sx of [-16, -8, 8, 16]) { ctx.beginPath(); ctx.arc(x + sx, ground - 2, 4, Math.PI, 0); ctx.fill(); }
  ctx.fillStyle = '#5e4028'; // logs
  ctx.save(); ctx.translate(x, ground - 3);
  ctx.rotate(0.3); ctx.fillRect(-12, -2, 24, 4);
  ctx.rotate(-0.6); ctx.fillRect(-12, -2, 24, 4);
  ctx.restore();
  // Flames: a few flickering tongues
  const tongues = [['#ff7a30', 10, 22], ['#ffb040', 7, 16], ['#fff0a0', 4, 9]];
  for (const [color, w, h] of tongues) {
    ctx.fillStyle = color;
    for (let i = -1; i <= 1; i++) {
      const fh = h * (0.75 + 0.25 * Math.sin(time * 9 + i * 2.1 + w)) * (i ? 0.7 : 1);
      const fx = x + i * w * 0.7;
      ctx.beginPath();
      ctx.moveTo(fx - w / 2, ground - 4);
      ctx.quadraticCurveTo(fx - w / 3, ground - 4 - fh * 0.6, fx + Math.sin(time * 7 + i) * 2, ground - 4 - fh);
      ctx.quadraticCurveTo(fx + w / 3, ground - 4 - fh * 0.6, fx + w / 2, ground - 4);
      ctx.fill();
    }
  }
  // Sparks floating up
  ctx.fillStyle = 'rgba(255, 210, 120, 0.9)';
  for (let i = 0; i < 4; i++) {
    const t = (time * 0.6 + i * 0.25) % 1;
    ctx.fillRect(x + Math.sin(time * 2 + i * 3) * 6 - 1, ground - 20 - t * 50, 2, 2);
  }
}

// The forest obelisk: a rough green standing stone on a mossy cairn, wrapped in vines,
// with a glowing leaf rune, a crystal on top and leaves drifting around it.
function drawForestObelisk(ctx, o, time) {
  const { x, y } = o, h = 118;
  const pulse = 0.5 + 0.5 * Math.sin(time * 1.8);
  // Soft green glow, stronger when the player is near
  const glow = ctx.createRadialGradient(x, y - 60, 0, x, y - 60, 90);
  glow.addColorStop(0, `rgba(140, 255, 140, ${(o.near ? 0.28 : 0.14) + 0.08 * pulse})`);
  glow.addColorStop(1, 'rgba(140, 255, 140, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(x - 90, y - 150, 180, 150);
  // Cairn of mossy stones
  const stones = [[-24, 7, 11], [-8, 9, 13], [10, 8, 12], [25, 6, 9], [-15, 17, 9], [12, 18, 10]];
  for (const [sx, sy, r] of stones) {
    ctx.fillStyle = '#4c5a4e';
    ctx.beginPath(); ctx.ellipse(x + sx, y - sy + r * 0.4, r, r * 0.75, 0, Math.PI, 0); ctx.fill();
    ctx.fillStyle = '#5f9a4c';
    ctx.beginPath(); ctx.ellipse(x + sx, y - sy - r * 0.2, r * 0.7, 3, 0, Math.PI, 0); ctx.fill();
  }
  // The stone: uneven, leaning slightly, with a bevelled shaded side
  const base = y - 18;
  ctx.fillStyle = '#2f6a3e';
  ctx.beginPath();
  ctx.moveTo(x - 15, base); ctx.lineTo(x - 18, base - 40); ctx.lineTo(x - 12, base - h + 30);
  ctx.lineTo(x - 3, base - h + 14); ctx.lineTo(x + 10, base - h + 24); ctx.lineTo(x + 15, base - 50); ctx.lineTo(x + 16, base);
  ctx.fill();
  ctx.fillStyle = '#245433';
  ctx.beginPath();
  ctx.moveTo(x + 4, base); ctx.lineTo(x + 3, base - h + 20); ctx.lineTo(x + 10, base - h + 24); ctx.lineTo(x + 15, base - 50); ctx.lineTo(x + 16, base);
  ctx.fill();
  ctx.fillStyle = '#3f8a52'; // lighter cracks and chips
  ctx.fillRect(x - 13, base - 70, 2, 14); ctx.fillRect(x - 9, base - 30, 6, 2); ctx.fillRect(x + 7, base - 84, 2, 10);
  // Glowing leaf rune
  const rune = `rgba(190, 255, 120, ${0.55 + 0.45 * pulse})`;
  ctx.strokeStyle = rune; ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(x - 4, base - 58, 6, 14, 0, 0, Math.PI * 2);
  ctx.moveTo(x - 4, base - 40); ctx.lineTo(x - 4, base - 74);
  ctx.moveTo(x - 4, base - 54); ctx.lineTo(x + 1, base - 60);
  ctx.moveTo(x - 4, base - 62); ctx.lineTo(x - 9, base - 68);
  ctx.stroke();
  ctx.fillStyle = rune; // dots below the rune
  ctx.fillRect(x - 9, base - 34, 3, 3); ctx.fillRect(x - 5, base - 30, 3, 3); ctx.fillRect(x - 1, base - 34, 3, 3);
  // Vines winding up the stone
  ctx.strokeStyle = '#4f8f3a'; ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x + 15, base);
  ctx.bezierCurveTo(x - 20, base - 20, x + 22, base - 50, x - 14, base - 86);
  ctx.stroke();
  ctx.fillStyle = '#6fbf5a';
  for (const [lx, ly] of [[8, -12], [-6, -28], [10, -46], [-2, -64], [-12, -80]]) {
    ctx.beginPath(); ctx.ellipse(x + lx, base + ly, 4, 2, 0.6, 0, Math.PI * 2); ctx.fill();
  }
  // A crystal resting on the top
  const top = base - h + 14, cy = top - 8 + Math.sin(time * 1.5) * 2;
  ctx.fillStyle = `rgba(160, 255, 150, ${0.75 + 0.25 * pulse})`;
  ctx.beginPath();
  ctx.moveTo(x - 3, cy - 14); ctx.lineTo(x + 4, cy - 2); ctx.lineTo(x - 3, cy + 6); ctx.lineTo(x - 10, cy - 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(235, 255, 220, 0.9)';
  ctx.beginPath(); ctx.moveTo(x - 3, cy - 14); ctx.lineTo(x - 1, cy - 2); ctx.lineTo(x - 3, cy + 6); ctx.lineTo(x - 6, cy - 2); ctx.fill();
  // Leaves drifting around it
  for (let i = 0; i < 5; i++) {
    const a = time * 0.7 + i * 1.257;
    const lx = x + Math.cos(a) * 34, ly = base - 60 + Math.sin(a * 1.3) * 40;
    ctx.fillStyle = `rgba(170, 255, 130, ${0.5 + 0.4 * Math.sin(a * 2)})`;
    ctx.beginPath(); ctx.ellipse(lx, ly, 3, 1.5, a, 0, Math.PI * 2); ctx.fill();
  }
}

// Each villager wears a carved wooden mask; these are the shapes and paint colours.
const MASK_WOOD = ['#3a2a20', '#2c3528', '#40262a', '#2a2a38']; // dark, so the yellow eyes stand out
const MASK_PAINT = ['#c8673f', '#6aa7c4', '#a98bd0', '#7fbf6a'];

// A small forest person: a leaf hood, a leafy cloak, and a carved mask with yellow eyes.
function drawVillager(ctx, v, time) {
  const s = v.size, x = v.x, y = v.y, d = v.dir;
  const walking = v.pause <= 0;
  const swing = walking ? Math.sin(v.step) * 3 : 0;
  const bob = walking ? Math.abs(Math.sin(v.step)) * 1 : Math.sin(time * 2 + v.home) * 0.4;
  const k = Math.round(v.home / TILE) % 4;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(d * s, s);
  // Legs
  ctx.fillStyle = '#3a2a1e';
  ctx.fillRect(-4 + swing, -7, 3, 7);
  ctx.fillRect(1 - swing, -7, 3, 7);
  // Cloak
  ctx.fillStyle = v.cloak;
  ctx.beginPath();
  ctx.moveTo(-8, -6 - bob); ctx.lineTo(-5, -19 - bob); ctx.lineTo(5, -19 - bob); ctx.lineTo(8, -6 - bob);
  ctx.fill();
  // Dark face under the hood
  ctx.fillStyle = '#1c1812';
  ctx.beginPath(); ctx.arc(0, -23 - bob, 6, 0, Math.PI * 2); ctx.fill();
  // Leaf hood, its tip curling back
  ctx.fillStyle = v.hood;
  ctx.beginPath();
  ctx.moveTo(-7, -18 - bob);
  ctx.quadraticCurveTo(-9, -31 - bob, -1, -32 - bob);
  ctx.quadraticCurveTo(-9, -37 - bob, -14, -34 - bob); // the tip
  ctx.quadraticCurveTo(-6, -39 - bob, 6, -29 - bob);
  ctx.lineTo(3, -27 - bob);
  ctx.quadraticCurveTo(-4, -28 - bob, -4, -18 - bob);
  ctx.fill();
  // The mask: long and pointed, or round, with painted marks
  const my = -23 - bob;
  ctx.fillStyle = MASK_WOOD[k];
  ctx.beginPath();
  if (k % 2) { ctx.ellipse(3, my, 5, 6, 0, 0, Math.PI * 2); }
  else { ctx.moveTo(-1, my - 6); ctx.lineTo(8, my - 5); ctx.lineTo(7, my + 3); ctx.lineTo(3, my + 9); ctx.lineTo(-1, my + 3); }
  ctx.fill();
  ctx.fillStyle = MASK_PAINT[k];
  if (k % 2) { ctx.fillRect(0, my + 2, 7, 1.5); ctx.fillRect(3, my - 6, 1.5, 3); }
  else { ctx.fillRect(0, my + 1, 1.5, 4); ctx.fillRect(6, my + 1, 1.5, 3); ctx.fillRect(2.5, my - 5, 3, 1.5); }
  // Solid yellow eyes (they blink now and then)
  const blink = (time + v.home * 0.01) % 4 < 0.12;
  ctx.fillStyle = '#ffd83a';
  if (blink) { ctx.fillRect(0.2, my - 1.2, 3, 0.9); ctx.fillRect(4.2, my - 1.2, 3, 0.9); }
  else { ctx.fillRect(0.2, my - 2.6, 3, 3); ctx.fillRect(4.2, my - 2.6, 3, 3); }
  ctx.restore();
}
