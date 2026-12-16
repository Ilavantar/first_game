// The sunken temple on the lake floor: the ruins of an underwater temple complex around the
// third obelisk. Scenery for now (nothing here is solid). Laid out as data in levels/meadow/lake.js
// (`temple`), and drawn before the water so the lake tints it. The deep sea's drowned ruins
// (`seaRuins`, in levels/meadow/deepSea.js) use the same pieces.
import { TILE } from './level.js';
import { boxOf } from './physics.js';
import { input } from './input.js';
import { progress } from './progress.js';
import { wakeSchool } from './buildings.js';
import { drawWokenBeam } from './shrine.js';

const at = ([c, r]) => ({ x: c * TILE, y: r * TILE });
let obelisk = null, ruins = [], seaweed = [];

// Called whenever a map is loaded (most maps have no temple).
export function setupTemple(level) {
  const T = level.temple ?? {};
  obelisk = T.obelisk && { ...at(T.obelisk), near: false };
  // The deep sea's drowned ruins (`seaRuins`) are drawn the same way as the temple's.
  const D = level.seaRuins ?? {};
  ruins = [...(T.ruins ?? []), ...(D.ruins ?? [])].map((p) => ({ ...p, ...at(p.at), w: (p.w ?? 1) * TILE, h: (p.h ?? 1) * TILE }));
  seaweed = [...(T.seaweed ?? []), ...(D.seaweed ?? [])].map(([c, r, h]) => ({ ...at([c, r]), h: h * TILE }));
}

// A message when the player first reaches the sunken obelisk, otherwise null.
// Pushing up there wakes it, so water towers can be built at the town obelisk.
export function templeNote(p) {
  if (!obelisk) return null;
  const b = boxOf(p);
  const near = b.x < obelisk.x + 44 && b.x + b.w > obelisk.x - 44 && b.y < obelisk.y && b.y + b.h > obelisk.y - 150;
  let msg = null;
  if (near && input.pressed('enter') && wakeSchool('water')) msg = 'The sunken obelisk wakes: water towers can now be built in town';
  else if (near && !obelisk.near) {
    msg = progress.obelisks.water ? 'The sunken obelisk: its water magic flows to your town' : 'The sunken obelisk: push up to wake it';
  }
  obelisk.near = near;
  return msg;
}

const STONE = '#8a95a8', STONE_DARK = '#5f6a80', STONE_LIGHT = '#b4bfd0', MOSS = '#3f7a6a';

export function drawTemple(ctx, cam, viewW, time) {
  const left = cam.x - 200, right = cam.x + viewW + 200;
  for (const s of seaweed) if (s.x > left && s.x < right) drawSeaweed(ctx, s, time, true);
  for (const r of ruins) {
    if (r.x + r.w < left || r.x > right) continue;
    if (r.kind === 'column') drawColumn(ctx, r);
    else if (r.kind === 'arch') drawArch(ctx, r);
    else if (r.kind === 'wall') drawWall(ctx, r);
    else if (r.kind === 'steps') drawSteps(ctx, r);
    else if (r.kind === 'fallen') drawFallen(ctx, r);
    else if (r.kind === 'block') drawBlock(ctx, r);
    else if (r.kind === 'head') drawHead(ctx, r);
  }
  if (obelisk && obelisk.x > left && obelisk.x < right) drawSunkenObelisk(ctx, obelisk, time);
  for (const s of seaweed) if (s.x > left && s.x < right) drawSeaweed(ctx, s, time, false);
}

// The glowing bits, drawn after the water so the lake doesn't dim them.
export function drawTempleLights(ctx, cam, viewW, time) {
  const left = cam.x - 200, right = cam.x + viewW + 200;
  for (const r of ruins) {
    if (r.kind !== 'head' || r.x < left || r.x > right) continue;
    ctx.fillStyle = `rgba(120, 255, 230, ${0.5 + 0.3 * Math.sin(time * 1.2)})`;
    ctx.fillRect(r.x - 13, r.y - 30, 8, 3); ctx.fillRect(r.x + 5, r.y - 30, 8, 3);
  }
  if (!obelisk || obelisk.x < left || obelisk.x > right) return;
  const x = obelisk.x, base = obelisk.y - 12, h = 150, top = base - h;
  const pulse = 0.5 + 0.5 * Math.sin(time * 1.6);
  if (progress.obelisks.water) drawWokenBeam(ctx, x, top, '120, 255, 235', time);
  // Light at the tip
  ctx.fillStyle = `rgba(150, 255, 240, ${0.7 + 0.3 * pulse})`;
  ctx.beginPath(); ctx.arc(x, top + 2, 4 + pulse * 2, 0, Math.PI * 2); ctx.fill();
  // Rings of light slowly rising around it
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 3; i++) {
    const t = (time * 0.12 + i / 3) % 1;
    const ry = base - 10 - t * (h - 30), rw = 14 * (1 - t * 0.7) + 10;
    ctx.strokeStyle = `rgba(120, 255, 230, ${Math.sin(t * Math.PI) * 0.9})`;
    ctx.beginPath(); ctx.ellipse(x, ry, rw, rw * 0.25, 0, 0, Math.PI * 2); ctx.stroke();
  }
}

// Fluted column on a base with a capital; `broken` snaps it off at a jagged angle.
function drawColumn(ctx, r) {
  const x = r.x, y = r.y, h = r.h, w = 18;
  ctx.fillStyle = STONE_DARK;
  ctx.fillRect(x - w / 2 - 5, y - 6, w + 10, 6); // base
  ctx.fillStyle = STONE;
  ctx.beginPath();
  ctx.moveTo(x - w / 2, y - 6);
  if (r.broken) {
    ctx.lineTo(x - w / 2, y - h + 8); ctx.lineTo(x - 3, y - h); ctx.lineTo(x + 2, y - h + 10); ctx.lineTo(x + w / 2, y - h + 4);
  } else {
    ctx.lineTo(x - w / 2, y - h + 10); ctx.lineTo(x + w / 2, y - h + 10);
  }
  ctx.lineTo(x + w / 2, y - 6);
  ctx.fill();
  ctx.fillStyle = STONE_DARK; // flutes
  for (const fx of [-5, 0, 5]) ctx.fillRect(x + fx - 0.75, y - h + 14, 1.5, h - 22);
  if (!r.broken) {
    ctx.fillStyle = STONE_LIGHT; // capital
    ctx.fillRect(x - w / 2 - 6, y - h + 2, w + 12, 8);
    ctx.fillStyle = STONE;
    ctx.fillRect(x - w / 2 - 3, y - h + 10, w + 6, 3);
  }
  ctx.fillStyle = MOSS; // moss on the base
  ctx.fillRect(x - w / 2 - 5, y - 8, 9, 3);
}

// A tall gateway: two square pillars and a lintel, with a crack through the middle.
function drawArch(ctx, r) {
  const { x, y, w, h } = r, p = 16;
  ctx.fillStyle = STONE;
  ctx.fillRect(x, y - h, p, h); ctx.fillRect(x + w - p, y - h, p, h);
  ctx.fillStyle = STONE_LIGHT;
  ctx.beginPath();
  ctx.moveTo(x - 8, y - h); ctx.lineTo(x + w / 2 - 3, y - h); ctx.lineTo(x + w / 2 + 2, y - h - 16);
  ctx.lineTo(x - 8, y - h - 16);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x + w / 2 + 3, y - h + 4); ctx.lineTo(x + w + 8, y - h); ctx.lineTo(x + w + 8, y - h - 16); ctx.lineTo(x + w / 2 + 6, y - h - 12);
  ctx.fill();
  ctx.fillStyle = STONE_DARK;
  ctx.fillRect(x + 4, y - h + 10, 3, h - 16); ctx.fillRect(x + w - 8, y - h + 10, 3, h - 16);
  // Carved wave band on the lintel
  ctx.strokeStyle = STONE_DARK; ctx.lineWidth = 1.5;
  ctx.beginPath();
  for (let i = 0; i < w / 12; i++) ctx.arc(x + 4 + i * 12, y - h - 7, 4, Math.PI, 0);
  ctx.stroke();
}

// A ruined wall with a doorway and a jagged broken top.
function drawWall(ctx, r) {
  const { x, y, w, h } = r;
  ctx.fillStyle = STONE_DARK;
  ctx.beginPath();
  ctx.moveTo(x, y);
  const steps = Math.round(w / 16);
  for (let i = 0; i <= steps; i++) {
    const tx = x + (i / steps) * w;
    const th = h * (0.55 + 0.45 * Math.abs(Math.sin(i * 1.7 + x)));
    ctx.lineTo(tx, y - th);
  }
  ctx.lineTo(x + w, y);
  ctx.fill();
  ctx.strokeStyle = '#4c566a'; ctx.lineWidth = 1; // brick lines
  for (let yy = y - 10; yy > y - h; yy -= 10) { ctx.beginPath(); ctx.moveTo(x, yy); ctx.lineTo(x + w, yy); ctx.stroke(); }
  // Doorway
  const dx = x + w * 0.35;
  ctx.fillStyle = '#121a2a';
  ctx.beginPath(); ctx.moveTo(dx, y); ctx.lineTo(dx, y - 36); ctx.arc(dx + 13, y - 36, 13, Math.PI, 0); ctx.lineTo(dx + 26, y); ctx.fill();
}

// Wide temple steps leading up to the dais.
function drawSteps(ctx, r) {
  const { x, y, w } = r, n = 3, sh = 8;
  for (let i = 0; i < n; i++) {
    const inset = i * 14;
    ctx.fillStyle = i % 2 ? STONE : STONE_LIGHT;
    ctx.fillRect(x + inset, y - (i + 1) * sh, w - inset * 2, sh);
    ctx.fillStyle = STONE_DARK;
    ctx.fillRect(x + inset, y - (i + 1) * sh + sh - 2, w - inset * 2, 2);
  }
}

// A column lying on the floor in pieces.
function drawFallen(ctx, r) {
  const { x, y, w } = r;
  ctx.fillStyle = STONE;
  ctx.fillRect(x, y - 16, w * 0.55, 16);
  ctx.save(); ctx.translate(x + w * 0.6, y); ctx.rotate(-0.12);
  ctx.fillRect(0, -16, w * 0.38, 16);
  ctx.restore();
  ctx.fillStyle = STONE_DARK;
  for (let fx = x + 6; fx < x + w * 0.55; fx += 8) ctx.fillRect(fx, y - 13, 1.5, 10);
  ctx.fillStyle = MOSS;
  ctx.fillRect(x + 10, y - 17, 18, 3);
}

function drawBlock(ctx, r) {
  const { x, y } = r;
  ctx.fillStyle = STONE_DARK;
  ctx.fillRect(x, y - 14, 20, 14);
  ctx.fillStyle = STONE;
  ctx.fillRect(x + 2, y - 12, 16, 9);
}

// A great stone head of an old sea god, half buried, with faintly glowing eyes.
function drawHead(ctx, r) {
  const { x, y } = r;
  ctx.fillStyle = STONE;
  ctx.beginPath();
  ctx.moveTo(x - 24, y); ctx.lineTo(x - 22, y - 34); ctx.quadraticCurveTo(x, y - 52, x + 22, y - 34); ctx.lineTo(x + 24, y);
  ctx.fill();
  ctx.fillStyle = STONE_DARK; // crown of fins
  for (const fx of [-14, -5, 5, 14]) {
    ctx.beginPath(); ctx.moveTo(x + fx - 4, y - 40); ctx.lineTo(x + fx, y - 54 + Math.abs(fx) * 0.5); ctx.lineTo(x + fx + 4, y - 40); ctx.fill();
  }
  ctx.fillRect(x - 3, y - 24, 6, 10); // nose
  ctx.fillStyle = '#2a3346'; // eye sockets (they glow, see drawTempleLights)
  ctx.fillRect(x - 13, y - 30, 8, 3); ctx.fillRect(x + 5, y - 30, 8, 3);
  ctx.fillStyle = STONE_DARK;
  ctx.fillRect(x - 8, y - 9, 16, 2); // mouth
  ctx.fillStyle = MOSS;
  ctx.fillRect(x - 24, y - 6, 14, 6); ctx.fillRect(x + 12, y - 4, 12, 4);
}

// The sunken obelisk: a spiralling shell-like spire of pale pearl on a round dais,
// circled by glowing rings, with a cyan light at its tip and bubbles rising off it.
function drawSunkenObelisk(ctx, o, time) {
  const { x, y } = o, h = 150;
  const pulse = 0.5 + 0.5 * Math.sin(time * 1.6);
  const glow = ctx.createRadialGradient(x, y - 80, 0, x, y - 80, 110);
  glow.addColorStop(0, `rgba(90, 255, 230, ${(o.near ? 0.35 : 0.22) + 0.1 * pulse})`);
  glow.addColorStop(1, 'rgba(90, 255, 230, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(x - 110, y - 190, 220, 190);
  // Round dais
  ctx.fillStyle = STONE_DARK;
  ctx.beginPath(); ctx.ellipse(x, y - 4, 34, 8, 0, Math.PI, 0); ctx.lineTo(x + 34, y); ctx.lineTo(x - 34, y); ctx.fill();
  ctx.fillStyle = STONE_LIGHT;
  ctx.beginPath(); ctx.ellipse(x, y - 10, 26, 6, 0, Math.PI, 0); ctx.lineTo(x + 26, y - 4); ctx.lineTo(x - 26, y - 4); ctx.fill();
  // The spire: tapering, with spiral bands
  const base = y - 12, top = base - h;
  ctx.fillStyle = '#d7e8ea';
  ctx.beginPath();
  ctx.moveTo(x - 14, base); ctx.quadraticCurveTo(x - 12, base - h * 0.5, x, top); ctx.quadraticCurveTo(x + 12, base - h * 0.5, x + 14, base);
  ctx.fill();
  ctx.save();
  ctx.clip();
  ctx.strokeStyle = '#8fb8c4'; ctx.lineWidth = 4;
  for (let i = 0; i < 9; i++) {
    const yy = base - i * (h / 9);
    ctx.beginPath(); ctx.moveTo(x - 16, yy); ctx.lineTo(x + 16, yy - 12); ctx.stroke();
  }
  ctx.fillStyle = 'rgba(120, 180, 200, 0.35)'; // shaded side
  ctx.fillRect(x + 3, top, 14, h);
  ctx.restore();
  // Bubbles
  ctx.strokeStyle = 'rgba(210, 250, 255, 0.7)'; ctx.lineWidth = 1;
  for (let i = 0; i < 5; i++) {
    const t = (time * 0.25 + i * 0.21) % 1;
    ctx.beginPath(); ctx.arc(x - 10 + i * 5 + Math.sin(time * 2 + i) * 3, base - 20 - t * 160, 1.5 + (i % 2), 0, Math.PI * 2); ctx.stroke();
  }
}

// Seaweed swaying in the current; one strand drawn behind the ruins and one in front.
function drawSeaweed(ctx, s, time, back) {
  const off = back ? -6 : 4;
  ctx.strokeStyle = back ? '#245a48' : '#3f8a5a';
  ctx.lineWidth = back ? 3 : 2.5;
  ctx.beginPath();
  ctx.moveTo(s.x + off, s.y);
  const n = 6;
  for (let i = 1; i <= n; i++) {
    const t = i / n;
    ctx.lineTo(s.x + off + Math.sin(time * 1.3 + s.x * 0.05 + t * 3 + (back ? 1 : 0)) * 6 * t, s.y - s.h * t * (back ? 1.15 : 1));
  }
  ctx.stroke();
}
