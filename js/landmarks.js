// Landmarks: the town obelisk and the passages to other maps.
// They don't do anything yet beyond showing where they are and naming themselves when touched.
import LEVEL from './levels/meadow.js';
import { TILE, heightY } from './level.js';
import { boxOf } from './physics.js';

const ob = LEVEL.obelisk;
export const obelisk = ob && { x: (ob.col + 0.5) * TILE, y: heightY(0), w: 26, h: 96, near: false };

export const exits = (LEVEL.exits ?? []).map(({ id, name, kind, area: [c, w, bottom, top] }) => ({
  id, name, kind, x: c * TILE, y: heightY(top), w: w * TILE, h: (top - bottom) * TILE, inside: false,
}));

const touches = (a, b, m = 0) =>
  a.x < b.x + b.w + m && a.x + a.w > b.x - m && a.y < b.y + b.h + m && a.y + a.h > b.y - m;

// Returns a message to show when the player first touches a landmark, otherwise null.
export function updateLandmarks(p) {
  const b = boxOf(p);
  let msg = null;
  if (obelisk) {
    const near = touches(b, { x: obelisk.x - obelisk.w / 2, y: obelisk.y - obelisk.h, w: obelisk.w, h: obelisk.h }, 24);
    if (near && !obelisk.near) msg = 'The obelisk: city upgrades, coming soon';
    obelisk.near = near;
  }
  for (const e of exits) {
    const inside = touches(b, e);
    if (inside && !e.inside) msg = `${e.name}: leads to another map (coming soon)`;
    e.inside = inside;
  }
  return msg;
}

export function drawLandmarks(ctx, time) {
  if (obelisk) drawObelisk(ctx, obelisk, time);
  for (const e of exits) {
    if (e.kind === 'path') drawForestPath(ctx, e, time);
    else if (e.kind === 'sky') drawSkyGate(ctx, e, time);
    else drawSunkenGate(ctx, e, time);
  }
}

function drawObelisk(ctx, o, time) {
  const { x, y, h } = o;
  const pulse = 0.55 + 0.45 * Math.sin(time * 2.2);
  // Glow when the player is close
  if (o.near) {
    ctx.fillStyle = `rgba(120, 230, 255, ${0.12 + 0.08 * pulse})`;
    ctx.beginPath(); ctx.ellipse(x, y - h / 2, 40, h / 2 + 18, 0, 0, Math.PI * 2); ctx.fill();
  }
  // Plinth
  ctx.fillStyle = '#5b6480';
  ctx.fillRect(x - 22, y - 10, 44, 10);
  ctx.fillStyle = '#7d88a8';
  ctx.fillRect(x - 18, y - 16, 36, 7);
  // Tapered shaft with a pointed cap
  ctx.fillStyle = '#8f9bc0';
  ctx.beginPath();
  ctx.moveTo(x - 11, y - 16); ctx.lineTo(x + 11, y - 16);
  ctx.lineTo(x + 7, y - h + 10); ctx.lineTo(x, y - h); ctx.lineTo(x - 7, y - h + 10);
  ctx.fill();
  ctx.fillStyle = '#6c7697'; // shaded side
  ctx.beginPath();
  ctx.moveTo(x + 3, y - 16); ctx.lineTo(x + 11, y - 16); ctx.lineTo(x + 7, y - h + 10); ctx.lineTo(x, y - h);
  ctx.fill();
  // Glowing runes
  ctx.fillStyle = `rgba(140, 240, 255, ${0.5 + 0.5 * pulse})`;
  ctx.fillRect(x - 3, y - 70, 6, 2); ctx.fillRect(x - 1, y - 74, 2, 10);
  ctx.fillRect(x - 4, y - 52, 8, 2); ctx.fillRect(x - 4, y - 48, 2, 6); ctx.fillRect(x + 2, y - 48, 2, 6);
  ctx.fillRect(x - 2, y - 34, 4, 4);
}

// A trail into the dark woods at the left edge, with a signpost.
function drawForestPath(ctx, e, time) {
  const g = ctx.createLinearGradient(e.x, 0, e.x + e.w + 30, 0);
  g.addColorStop(0, 'rgba(10, 12, 20, 0.95)');
  g.addColorStop(1, 'rgba(10, 12, 20, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(e.x, e.y - 20, e.w + 30, e.h + 20);
  // Trail on the ground
  ctx.fillStyle = '#8a6a44';
  ctx.fillRect(e.x, e.y + e.h - 3, e.w + 24, 4);
  // Fireflies drifting in the opening
  ctx.fillStyle = 'rgba(255, 240, 150, 0.8)';
  for (let i = 0; i < 4; i++) {
    const fx = e.x + 10 + ((i * 17 + time * 6) % (e.w - 10));
    const fy = e.y + 30 + i * 18 + Math.sin(time * 2 + i) * 6;
    ctx.fillRect(fx, fy, 2, 2);
  }
  // Signpost pointing left
  const sx = e.x + e.w + 36, sy = e.y + e.h;
  ctx.fillStyle = '#6e4526';
  ctx.fillRect(sx - 2, sy - 34, 4, 34);
  ctx.fillStyle = '#a8703f';
  ctx.beginPath();
  ctx.moveTo(sx - 18, sy - 28); ctx.lineTo(sx - 10, sy - 35); ctx.lineTo(sx + 12, sy - 35);
  ctx.lineTo(sx + 12, sy - 21); ctx.lineTo(sx - 10, sy - 21);
  ctx.fill();
}

// A stone archway with a shimmering light, standing on the top sky platform.
function drawSkyGate(ctx, e, time) {
  const cx = e.x + e.w / 2, bottom = e.y + e.h;
  const pulse = 0.5 + 0.5 * Math.sin(time * 3);
  ctx.fillStyle = `rgba(255, 236, 170, ${0.18 + 0.12 * pulse})`;
  ctx.beginPath();
  ctx.ellipse(cx, bottom - e.h / 2 + 4, e.w / 2 - 10, e.h / 2 - 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#c9d2ea';
  ctx.fillRect(e.x + 4, e.y + 18, 10, e.h - 18);
  ctx.fillRect(e.x + e.w - 14, e.y + 18, 10, e.h - 18);
  ctx.strokeStyle = '#c9d2ea';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(cx, e.y + 22, e.w / 2 - 9, Math.PI, 0);
  ctx.stroke();
  ctx.fillStyle = '#fff5c8';
  for (let i = 0; i < 5; i++) {
    const a = time * 1.5 + i * 1.26;
    ctx.fillRect(cx + Math.cos(a) * 16 - 1, bottom - e.h / 2 + Math.sin(a) * 22 - 1, 3, 3);
  }
}

// A sunken archway in the rock at the end of the underwater tunnel.
function drawSunkenGate(ctx, e, time) {
  const pulse = 0.5 + 0.5 * Math.sin(time * 2);
  ctx.fillStyle = `rgba(80, 255, 210, ${0.25 + 0.25 * pulse})`;
  ctx.fillRect(e.x + 14, e.y + 10, e.w - 14, e.h - 10);
  ctx.fillStyle = '#4a5a6a';
  ctx.fillRect(e.x + 6, e.y + 8, 8, e.h - 8);
  ctx.fillRect(e.x + 6, e.y + 2, e.w - 6, 8);
  // Rising bubbles
  ctx.strokeStyle = 'rgba(200, 255, 240, 0.7)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 4; i++) {
    const by = e.y + e.h - ((time * 30 + i * 22) % (e.h - 12));
    ctx.beginPath();
    ctx.arc(e.x + 26 + i * 8, by, 2 + (i % 2), 0, Math.PI * 2);
    ctx.stroke();
  }
}
