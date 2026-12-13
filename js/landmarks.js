// Landmarks: the town obelisk and the passages to other maps.
// They don't do anything yet beyond showing where they are and naming themselves when touched.
import LEVEL from './levels/meadow.js';
import { TILE } from './level.js';
import { boxOf } from './physics.js';

const ob = LEVEL.obelisk;
export const obelisk = ob && { x: (ob[0] + 0.5) * TILE, y: ob[1] * TILE, w: 26, h: 96, near: false };

export const exits = (LEVEL.exits ?? []).map(({ id, name, kind, note, area: [c, w, top, bottom] }) => ({
  id, name, kind, note, x: c * TILE, y: top * TILE, w: w * TILE, h: (bottom - top) * TILE, inside: false,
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
    if (inside && !e.inside) msg = e.note ?? `${e.name}: leads to another map (coming soon)`;
    e.inside = inside;
  }
  return msg;
}

export function drawLandmarks(ctx, time) {
  if (obelisk) drawObelisk(ctx, obelisk, time);
  for (const e of exits) {
    if (e.kind === 'path') drawForestPath(ctx, e, time);
    else if (e.kind === 'sky') drawSkyGate(ctx, e, time);
    else if (e.kind === 'sunken') drawSunkenGate(ctx, e, time);
    // 'burrow': the tunnel is drawn by the level tiles (see 'm' in levels/meadow.js).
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

// A gap between the trees where the trail turns away from you and winds deeper into the woods:
// arches of leaves, each smaller and darker than the last, with the trail narrowing into them.
const mixDark = (t) => `rgb(${Math.round(42 - 30 * t)}, ${Math.round(34 - 20 * t)}, ${Math.round(30 - 16 * t)})`;
function drawForestPath(ctx, e, time) {
  const cx = e.x + e.w / 2, ground = e.y + e.h;
  const arch = (w, h, base, color) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(cx - w / 2, base);
    ctx.lineTo(cx - w / 2, base - h + w / 2);
    ctx.arc(cx, base - h + w / 2, w / 2, Math.PI, 0);
    ctx.lineTo(cx + w / 2, base);
    ctx.fill();
  };
  // Leafy walls around the opening, then ever deeper (smaller, darker) arches inside it.
  arch(e.w + 70, e.h + 40, ground, '#1f3a2c');
  const layers = ['#18291f', '#121e18', '#0d1512', '#090e0d'];
  layers.forEach((color, i) => {
    const s = 1 - i * 0.2;
    arch(e.w * 1.15 * s, e.h * 0.95 * s, ground - 6 - i * 9, color);
  });
  // The forest floor inside the opening, rising and darkening as it goes away from you.
  const far = ground - 48;
  const floor = ctx.createLinearGradient(0, ground, 0, far);
  floor.addColorStop(0, '#2c4a2a');
  floor.addColorStop(1, '#0b120f');
  ctx.fillStyle = floor;
  ctx.beginPath();
  ctx.moveTo(cx - e.w * 0.58, ground + 2); ctx.lineTo(cx - e.w * 0.3, far); ctx.lineTo(cx + e.w * 0.3, far); ctx.lineTo(cx + e.w * 0.58, ground + 2);
  ctx.fill();
  // Tree trunks along the path, smaller and dimmer the further away they stand.
  for (let i = 3; i >= 0; i--) {
    const t = i / 4, base = ground - 4 - t * 40, h = 70 * (1 - t * 0.7), w = 7 * (1 - t * 0.6);
    const spread = e.w * (0.55 - t * 0.27);
    ctx.fillStyle = mixDark(t);
    ctx.fillRect(cx - spread - w / 2, base - h, w, h);
    ctx.fillRect(cx + spread * 0.85 - w / 2, base - h * 0.9, w, h * 0.9);
  }
  // A faint light far down the path.
  const glow = ctx.createRadialGradient(cx + 14, far - 8, 0, cx + 14, far - 8, 24);
  glow.addColorStop(0, 'rgba(200, 230, 150, 0.4)');
  glow.addColorStop(1, 'rgba(200, 230, 150, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(cx - 12, far - 34, 52, 52);
  // The trail: wide at your feet, then bending right and narrowing as it goes in.
  const dirt = ctx.createLinearGradient(0, ground, 0, far);
  dirt.addColorStop(0, '#8a6a44');
  dirt.addColorStop(1, '#3a2c20');
  ctx.fillStyle = dirt;
  ctx.beginPath();
  ctx.moveTo(cx - 40, ground + 3);
  ctx.bezierCurveTo(cx - 20, ground - 18, cx - 22, far + 14, cx + 6, far + 2);
  ctx.lineTo(cx + 16, far + 2);
  ctx.bezierCurveTo(cx + 2, far + 16, cx + 18, ground - 16, cx + 40, ground + 3);
  ctx.fill();
  // A bush hides where the trail turns away.
  ctx.fillStyle = '#16261c';
  ctx.beginPath(); ctx.arc(cx + 24, far + 2, 9, Math.PI, 0); ctx.arc(cx + 34, far + 3, 6, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#a5845a'; // stepping stones
  ctx.fillRect(cx - 10, ground - 5, 9, 3); ctx.fillRect(cx - 4, ground - 18, 6, 2); ctx.fillRect(cx + 2, ground - 30, 4, 2);
  // Fireflies drifting in the opening
  ctx.fillStyle = 'rgba(255, 240, 150, 0.8)';
  for (let i = 0; i < 5; i++) {
    const fx = cx - 30 + ((i * 17 + time * 6) % 60);
    const fy = ground - 40 - i * 12 + Math.sin(time * 2 + i) * 6;
    ctx.fillRect(fx, fy, 2, 2);
  }
  // Leaves hanging over the top of the opening
  ctx.fillStyle = '#2f6b45';
  const top = ground - e.h - 20;
  for (let i = 0; i < 6; i++) {
    ctx.beginPath();
    ctx.arc(cx - 62 + i * 25, top + (i % 2) * 8 + 6, 18 + (i % 3) * 3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#3f8a57';
  for (let i = 0; i < 3; i++) {
    ctx.beginPath(); ctx.arc(cx - 40 + i * 38, top + 2, 10, 0, Math.PI * 2); ctx.fill();
  }
  // Signpost on the village side, pointing into the woods
  const sx = e.x + e.w + 14, sy = ground;
  ctx.fillStyle = '#6e4526';
  ctx.fillRect(sx - 2, sy - 34, 4, 34);
  ctx.fillStyle = '#a8703f';
  ctx.beginPath();
  ctx.moveTo(sx + 12, sy - 35); ctx.lineTo(sx - 10, sy - 35); ctx.lineTo(sx - 18, sy - 28);
  ctx.lineTo(sx - 10, sy - 21); ctx.lineTo(sx + 12, sy - 21);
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
