// The gates of the sea passage: the drowned road and the blind deep (levels/meadow/) are shut at every end, in the
// crystal grotto, below the quay of the dwarves and at the city of the deep folk. An old bronze wheel in that city, beside its
// gate, opens them all, for good (`progress.opened.seaPassage`). So the passage can only be opened from the bottom of the sea.
//
// `seaGates` in the level data: gates: [first column, width, top row, bottom row, note], all of `G` tiles, which are rock while the
// gates are shut and cave water once they're open (setGates in level.js). wheel: [column, floor row].
import { TILE, setGates } from './level.js';
import { boxOf } from './physics.js';
import { input } from './input.js';
import { onScreen } from './view.js';
import { progress } from './progress.js';

const RISE = 2.4; // seconds a gate takes to slide up out of sight; you can swim through right away
const NEAR = 1.5 * TILE; // how close to a shut gate its note shows
let gates = [], wheel = null, rise = 1; // rise: 0 shut, 1 all the way up

const open = () => progress.opened.seaPassage === true;

// Called whenever a map is loaded, right after loadLevel.
export function setupSeaGates(level) {
  const D = level.seaGates ?? {};
  gates = (D.gates ?? []).map(([c, w, top, bottom, note]) => ({ x: c * TILE, y: top * TILE, w: w * TILE, h: (bottom - top) * TILE, note, near: false }));
  wheel = D.wheel ? { x: D.wheel[0] * TILE, y: D.wheel[1] * TILE, near: false } : null;
  rise = open() ? 1 : 0;
  if (gates.length) setGates(open());
}

export function updateSeaGates(dt) {
  if (open() && rise < 1) rise = Math.min(1, rise + dt / RISE);
}

const touches = (a, b, m) => a.x < b.x + b.w + m && a.x + a.w > b.x - m && a.y < b.y + b.h + m && a.y + a.h > b.y - m;

// A message when you come up to a shut gate or to the wheel, otherwise null.
export function seaGatesNote(p) {
  const b = boxOf(p);
  let msg = null;
  for (const g of gates) {
    const near = !open() && touches(b, g, NEAR);
    if (near && !g.near) msg = g.note;
    g.near = near;
  }
  if (wheel) {
    const near = touches(b, { x: wheel.x - 26, y: wheel.y - 84, w: 52, h: 84 }, 8);
    if (near && !wheel.near) msg = open() ? 'The wheel of the sea passage. Its gates stand open' : 'The wheel of the sea passage: push up to turn it and open its gates';
    wheel.near = near;
  }
  return msg;
}

// Pushing up at the wheel opens the gates. Returns true when it just did.
export function turnWheel() {
  if (!wheel?.near || open() || !input.pressed('enter')) return false;
  progress.opened.seaPassage = true;
  setGates(true);
  return true;
}

const BRONZE = '#8a6a34', BRONZE_DARK = '#4e3c22', BRONZE_LIGHT = '#d0a458', STONE = '#2f6a7c', STONE_LIGHT = '#5fa8b2';

export function drawSeaGates(ctx, time) {
  for (const g of gates) if (onScreen(g.x + g.w / 2, g.y + g.h / 2, g.w, g.h)) drawGate(ctx, g);
  if (wheel && onScreen(wheel.x, wheel.y - 40, 60, 70)) drawWheel(ctx, time);
}

function drawGate(ctx, g) {
  const { x, y, w, h } = g;
  ctx.save();
  ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip(); // it slides up into the rock
  if (rise < 1) {
    const top = y - rise * h;
    ctx.fillStyle = BRONZE; ctx.fillRect(x + 4, top, w - 8, h);
    ctx.fillStyle = BRONZE_LIGHT; ctx.fillRect(x + 4, top, 4, h);
    ctx.fillStyle = BRONZE_DARK; ctx.fillRect(x + w - 10, top, 6, h);
    for (let i = 0; i <= 5; i++) { // bands with rivets
      const by = top + 2 + i * (h - 14) / 5;
      ctx.fillStyle = BRONZE_DARK; ctx.fillRect(x + 4, by, w - 8, 10);
      ctx.fillStyle = BRONZE_LIGHT;
      for (let k = 0; k < 3; k++) ctx.fillRect(x + 12 + k * (w - 28) / 2, by + 3, 4, 4);
    }
    const cx = x + w / 2, cy = top + h / 2; // the seal, over the middle: a trident in a ring
    ctx.fillStyle = BRONZE_DARK; ctx.beginPath(); ctx.arc(cx, cy, 23, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = BRONZE_LIGHT; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(cx, cy, 21, 0, Math.PI * 2); ctx.stroke();
    trident(ctx, cx, cy, '#6ed8cc');
  }
  // The stone frame it slides in stays, top and bottom.
  ctx.fillStyle = STONE; ctx.fillRect(x, y, w, 7); ctx.fillRect(x, y + h - 5, w, 5);
  ctx.fillStyle = STONE_LIGHT; ctx.fillRect(x, y + 7, w, 2); ctx.fillRect(x, y + h - 7, w, 2);
  ctx.restore();
}

function trident(ctx, x, y, color) {
  ctx.strokeStyle = color; ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(x, y + 14); ctx.lineTo(x, y - 14);
  ctx.moveTo(x - 8, y - 12); ctx.lineTo(x - 8, y - 5); ctx.quadraticCurveTo(x - 7, y + 1, x, y + 1); ctx.quadraticCurveTo(x + 7, y + 1, x + 8, y - 5); ctx.lineTo(x + 8, y - 12);
  ctx.stroke();
}

function drawWheel(ctx, time) {
  const { x, y } = wheel, cy = y - 50;
  ctx.fillStyle = STONE; ctx.beginPath(); ctx.moveTo(x - 20, y); ctx.lineTo(x - 9, cy); ctx.lineTo(x + 9, cy); ctx.lineTo(x + 20, y); ctx.fill();
  ctx.fillStyle = STONE_LIGHT; ctx.fillRect(x - 24, y - 7, 48, 7);
  if (!open()) { // it wants to be noticed
    const g = ctx.createRadialGradient(x, cy, 0, x, cy, 58);
    g.addColorStop(0, `rgba(255, 224, 150, ${(wheel.near ? 0.5 : 0.3) + 0.1 * Math.sin(time * 2.4)})`); g.addColorStop(1, 'rgba(255, 224, 150, 0)');
    ctx.fillStyle = g; ctx.fillRect(x - 58, cy - 58, 116, 116);
  }
  ctx.save();
  ctx.translate(x, cy); ctx.rotate(rise * Math.PI * 1.5);
  ctx.strokeStyle = BRONZE_DARK; ctx.lineWidth = 9; ctx.beginPath(); ctx.arc(0, 0, 25, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = BRONZE_LIGHT; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(0, 0, 25, 0, Math.PI * 2); ctx.stroke();
  ctx.lineWidth = 4;
  for (let i = 0; i < 6; i++) {
    const a = i * Math.PI / 3, c = Math.cos(a), s = Math.sin(a);
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(c * 33, s * 33); ctx.stroke();
  }
  ctx.fillStyle = BRONZE; ctx.beginPath(); ctx.arc(0, 0, 8, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#6ed8cc'; ctx.beginPath(); ctx.arc(0, 0, 3.5, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

// The seal of a shut gate glows a little in the dark, so you don't take it for rock. Drawn over the dark.
export function drawSeaGateLights(ctx, time) {
  if (rise >= 1) return;
  const a = (1 - rise) * (0.55 + 0.15 * Math.sin(time * 1.8));
  for (const g of gates) {
    const x = g.x + g.w / 2, y = g.y + g.h / 2 - rise * g.h;
    if (!onScreen(x, y, 60, 60) || y < g.y) continue;
    const glow = ctx.createRadialGradient(x, y, 0, x, y, 50);
    glow.addColorStop(0, `rgba(110, 250, 230, ${a * 0.4})`); glow.addColorStop(1, 'rgba(110, 250, 230, 0)');
    ctx.fillStyle = glow; ctx.fillRect(x - 50, y - 50, 100, 100);
    trident(ctx, x, y, `rgba(140, 255, 235, ${a})`);
  }
}
