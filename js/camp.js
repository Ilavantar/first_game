// Scenery of the hunting grounds: the hunters' camp (hide tents, drying racks, a lookout,
// a campfire), antlered skulls on posts, and tall grass. Nothing here is solid.
// Laid out as data in levels/hunting.js (`camp`): [column, ground row, kind, size].
import { TILE } from './level.js';
import { onScreen } from './view.js';

let props = [];

// Called whenever a map is loaded (maps without a camp have none of these).
export function setupCamp(level) {
  props = (level.camp ?? []).map(([c, r, kind, size]) => ({ x: c * TILE, y: r * TILE, kind, size: size ?? 1 }));
}

const DRAW = { tent: drawTent, fire: drawFire, rack: drawRack, stand: drawStand, skull: drawSkull };

// Drawn behind the player, in world coordinates.
export function drawCamp(ctx, cam, viewW, time) {
  for (const p of props) {
    const half = p.kind === 'grass' ? p.size * TILE : 90;
    if (!onScreen(p.x, p.y, half)) continue;
    if (p.kind !== 'grass') DRAW[p.kind]?.(ctx, p, time);
  }
}

// Tall grass goes in front of the player, so you wade through it.
export function drawCampFront(ctx, cam, viewW, time) {
  for (const p of props) {
    if (p.kind !== 'grass') continue;
    const w = p.size * TILE;
    if (!onScreen(p.x + w / 2, p.y, w / 2 + 20)) continue;
    drawGrass(ctx, p, w, time);
  }
}

// A hide tent: two crossed poles, stitched skins and a dark doorway.
function drawTent(ctx, { x, y, size: s }) {
  const w = 34 * s, h = 52 * s;
  ctx.strokeStyle = '#4a2e1a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x - 6 * s, y - h - 8 * s); ctx.lineTo(x + 4 * s, y - h + 6 * s);
  ctx.moveTo(x + 6 * s, y - h - 8 * s); ctx.lineTo(x - 4 * s, y - h + 6 * s);
  ctx.stroke();
  ctx.fillStyle = '#9a6e48';
  ctx.beginPath(); ctx.moveTo(x, y - h); ctx.lineTo(x + w, y); ctx.lineTo(x - w, y); ctx.fill();
  ctx.fillStyle = '#7d5636'; // the shaded side
  ctx.beginPath(); ctx.moveTo(x, y - h); ctx.lineTo(x + w, y); ctx.lineTo(x + w * 0.35, y); ctx.fill();
  ctx.strokeStyle = '#5e3e26'; // seams between the skins
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(x - w * 0.5, y); ctx.lineTo(x - w * 0.12, y - h * 0.7);
  ctx.moveTo(x + w * 0.62, y); ctx.lineTo(x + w * 0.15, y - h * 0.7);
  ctx.stroke();
  ctx.fillStyle = '#21140d'; // doorway
  ctx.beginPath(); ctx.moveTo(x - 1, y - h * 0.48); ctx.lineTo(x + 10 * s, y); ctx.lineTo(x - 11 * s, y); ctx.fill();
  ctx.fillStyle = '#c8a070'; // a painted band
  ctx.fillRect(x - w * 0.52, y - h * 0.38, 4, 3); ctx.fillRect(x - w * 0.34, y - h * 0.38, 4, 3); ctx.fillRect(x + w * 0.44, y - h * 0.38, 4, 3);
}

// A small fire ringed with stones.
function drawFire(ctx, { x, y }, time) {
  const glow = ctx.createRadialGradient(x, y - 10, 2, x, y - 10, 60);
  glow.addColorStop(0, 'rgba(255, 170, 80, 0.35)');
  glow.addColorStop(1, 'rgba(255, 170, 80, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(x - 60, y - 70, 120, 70);
  ctx.fillStyle = '#4a3326';
  ctx.fillRect(x - 12, y - 4, 24, 4);
  for (let i = 0; i < 3; i++) {
    const f = Math.sin(time * 9 + i * 2.1);
    ctx.fillStyle = i === 1 ? '#ffd166' : '#ff7b2e';
    ctx.beginPath();
    ctx.moveTo(x - 8 + i * 8 - 5, y - 3);
    ctx.lineTo(x - 8 + i * 8 + f * 2, y - (i === 1 ? 22 : 14) - f * 3);
    ctx.lineTo(x - 8 + i * 8 + 5, y - 3);
    ctx.fill();
  }
  ctx.fillStyle = '#6a6470';
  for (const dx of [-15, -9, 9, 15]) { ctx.beginPath(); ctx.arc(x + dx, y - 2, 3.5, Math.PI, 0); ctx.fill(); }
}

// A drying rack: two forked posts, a crossbar, and hides hanging from it.
function drawRack(ctx, { x, y }, time) {
  ctx.fillStyle = '#5a3a22';
  ctx.fillRect(x - 26, y - 46, 4, 46); ctx.fillRect(x + 22, y - 46, 4, 46);
  ctx.fillRect(x - 28, y - 46, 56, 3);
  const sway = Math.sin(time * 1.3) * 1.5;
  const hides = [[-16, 22, '#b08458'], [0, 28, '#8d6040'], [14, 18, '#c49a6a']];
  for (const [dx, len, color] of hides) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(x + dx - 6, y - 43); ctx.lineTo(x + dx + 6, y - 43);
    ctx.lineTo(x + dx + 7 + sway, y - 43 + len); ctx.lineTo(x + dx + sway, y - 43 + len - 4); ctx.lineTo(x + dx - 7 + sway, y - 43 + len);
    ctx.fill();
  }
}

// A hunters' lookout: a platform on four legs, with a railing and a ladder.
function drawStand(ctx, { x, y }) {
  const top = y - 92;
  ctx.fillStyle = '#3e2818'; // back legs
  ctx.fillRect(x - 18, top, 4, 92); ctx.fillRect(x + 16, top, 4, 92);
  ctx.strokeStyle = '#4a2f1c'; // cross braces
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x - 22, y - 8); ctx.lineTo(x + 22, top + 14); ctx.moveTo(x + 22, y - 8); ctx.lineTo(x - 22, top + 14); ctx.stroke();
  ctx.fillStyle = '#5a3a22'; // front legs, splayed
  ctx.beginPath(); ctx.moveTo(x - 24, top); ctx.lineTo(x - 20, top); ctx.lineTo(x - 26, y); ctx.lineTo(x - 31, y); ctx.fill();
  ctx.beginPath(); ctx.moveTo(x + 20, top); ctx.lineTo(x + 24, top); ctx.lineTo(x + 31, y); ctx.lineTo(x + 26, y); ctx.fill();
  ctx.fillStyle = '#7a5230'; // platform
  ctx.fillRect(x - 30, top - 4, 60, 7);
  ctx.fillStyle = '#5a3a22'; // railing
  ctx.fillRect(x - 30, top - 24, 3, 20); ctx.fillRect(x + 27, top - 24, 3, 20); ctx.fillRect(x - 30, top - 24, 60, 3);
  ctx.fillRect(x - 2, top - 24, 3, 20);
  ctx.fillStyle = '#6e4a2c'; // ladder
  ctx.fillRect(x - 46, top + 4, 3, 90); ctx.fillRect(x - 36, top + 4, 3, 88);
  for (let i = 0; i < 7; i++) ctx.fillRect(x - 46, top + 14 + i * 12, 13, 2);
}

// An antlered skull on a post, marking the hunters' grounds.
function drawSkull(ctx, { x, y }) {
  ctx.fillStyle = '#5a3a22';
  ctx.fillRect(x - 2, y - 44, 4, 44);
  ctx.strokeStyle = '#d8cdb4';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  for (const d of [-1, 1]) {
    ctx.moveTo(x + 4 * d, y - 52); ctx.quadraticCurveTo(x + 14 * d, y - 60, x + 16 * d, y - 74);
    ctx.moveTo(x + 11 * d, y - 59); ctx.lineTo(x + 20 * d, y - 64);
    ctx.moveTo(x + 15 * d, y - 68); ctx.lineTo(x + 10 * d, y - 76);
  }
  ctx.stroke();
  ctx.fillStyle = '#e6dcc4';
  ctx.beginPath(); ctx.moveTo(x - 7, y - 54); ctx.lineTo(x + 7, y - 54); ctx.lineTo(x + 3, y - 38); ctx.lineTo(x - 3, y - 38); ctx.fill();
  ctx.fillStyle = '#2a1e18';
  ctx.fillRect(x - 5, y - 50, 3, 3); ctx.fillRect(x + 2, y - 50, 3, 3);
}

// Tall grass that sways in the wind.
function drawGrass(ctx, { x, y }, w, time) {
  ctx.strokeStyle = 'rgba(122, 150, 70, 0.9)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let gx = x; gx < x + w; gx += 5) {
    const h = 16 + ((gx * 7) % 13);
    const bend = Math.sin(time * 1.8 + gx * 0.05) * 4;
    ctx.moveTo(gx, y + 2);
    ctx.quadraticCurveTo(gx + bend * 0.4, y - h * 0.5, gx + bend, y - h);
  }
  ctx.stroke();
}
