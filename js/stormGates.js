// The storm gates: curtains of lightning across the thunder throat, the passage up to the court of the simurgh
// (levels/meadow/highBoughs.js). Each keeps its own steady rhythm: calm, then sparks (your warning: you can still slip through), then
// it burns, and nothing gets past. It hurts, and throws back whoever touches it: the biggest dragon too, and whoever was hit just
// before. Only God mode flies through.
//
// `stormGates` in the level data: [first column, width, top row, bottom row, seconds into its rhythm it starts]. One wider
// than it is tall lies flat, and throws you up or down. Numbers are in STORM_GATE in config.js.
import { TILE, STORM_GATE as K } from './config.js';
import { boxOf, roomFor } from './physics.js';
import { formOf, thunderPlayer } from './player.js';
import { onScreen } from './view.js';
import { burst } from './effects.js';

const CYCLE = K.calm + K.warn + K.burn, NEAR = 5 * TILE;
let gates = [], told = false;

export function setupStormGates(level) {
  gates = (level.stormGates ?? []).map(([c, w, top, bottom, t = 0]) => ({ x: c * TILE, y: top * TILE, w: w * TILE, h: (bottom - top) * TILE, flat: w > bottom - top, t: t % CYCLE, side: 0 }));
}

const burning = (g) => g.t >= K.calm + K.warn;
const touches = (a, b, m = 0) => a.x < b.x + b.w + m && a.x + a.w > b.x - m && a.y < b.y + b.h + m && a.y + a.h > b.y - m;

// p: the player, or null. Returns a message the first time you come near one.
export function updateStormGates(dt, p) {
  let note = null;
  for (const g of gates) {
    g.t = (g.t + dt) % CYCLE;
    if (!p) continue;
    const body = boxOf(p);
    if (!told && touches(body, g, NEAR)) { told = true; note = 'A storm gate! It opens and shuts in a steady rhythm: slip through while it\'s quiet'; }
    const past = g.flat ? p.y - p.h / 2 - g.y - g.h / 2 : p.x - g.x - g.w / 2;
    if (!touches(body, g)) { g.side = 0; if (touches(body, g, NEAR)) g.side = past < 0 ? -1 : 1; continue; }
    if (burning(g) && !formOf(p).immortal) throwBack(g, p, g.side || (past < 0 ? -1 : 1));
  }
  return note;
}

// Back out on the side you came from.
function throwBack(g, p, side) {
  const x = g.flat ? p.x : side < 0 ? g.x - p.w / 2 - 1 : g.x + g.w + p.w / 2 + 1;
  const y = !g.flat ? p.y : side < 0 ? g.y - 1 : g.y + g.h + p.h + 1;
  if (p.hurtT <= 0) {
    burst(p.x, p.y - p.h / 2, '#e8e0ff', 16);
    thunderPlayer(p, g.x + g.w / 2, K.damage);
  }
  if (roomFor(x, y, p.w, p.h, p.tiny)) { p.x = x; p.y = y; }
  if (g.flat) p.vy = side * K.push; else p.vx = side * K.push;
  p.dash = 0;
}

// ---- Drawing ----

export function drawStormGates(ctx, time) {
  for (const g of gates) {
    if (!onScreen(g.x + g.w / 2, g.y + g.h / 2, g.w / 2 + 40, g.h / 2 + 40)) continue;
    ctx.save();
    // Drawn upright, `len` long and `wide` across; a flat one is turned on its side.
    const len = g.flat ? g.w : g.h, wide = g.flat ? g.h : g.w;
    ctx.translate(g.x + g.w / 2, g.y + g.h / 2);
    if (g.flat) ctx.rotate(Math.PI / 2);
    drawGate(ctx, g, len, wide, time);
    ctx.restore();
  }
}

function drawGate(ctx, g, len, wide, time) {
  const burn = burning(g), warn = burn ? 1 : Math.max(0, (g.t - K.calm) / K.warn), top = -len / 2;
  if (burn) {
    ctx.fillStyle = 'rgba(150, 170, 255, 0.35)'; ctx.fillRect(-wide / 2 - 5, top, wide + 10, len);
    ctx.fillStyle = 'rgba(255, 240, 180, 0.3)'; ctx.fillRect(-wide / 2, top, wide, len);
  } else { // where it will burn
    ctx.fillStyle = `rgba(190, 200, 255, ${0.07 + 0.16 * warn})`; ctx.fillRect(-wide / 2, top, wide, len);
  }
  ctx.lineJoin = 'round';
  const strands = burn ? 3 : warn > 0 ? 1 : 0;
  for (let i = 0; i < strands; i++) {
    const beat = Math.floor(time * 22) + i * 7;
    ctx.beginPath(); ctx.moveTo((i - (strands - 1) / 2) * wide * 0.3, top);
    for (let y = 16; y < len; y += 16) ctx.lineTo(Math.sin(beat * 2.7 + y * 1.3 + i * 2) * wide * (burn ? 0.48 : 0.2), top + y);
    ctx.lineTo((i - (strands - 1) / 2) * wide * 0.3, top + len);
    if (burn) { ctx.strokeStyle = 'rgba(150, 180, 255, 0.7)'; ctx.lineWidth = 7; ctx.stroke(); }
    ctx.strokeStyle = burn ? '#fffbe0' : `rgba(255, 250, 220, ${0.25 + 0.55 * warn})`; ctx.lineWidth = burn ? 2.6 : 1.4; ctx.stroke();
  }
  // A golden thunder stone at each end, brighter as it wakes.
  for (const y of [top, -top]) {
    ctx.fillStyle = `rgba(255, 226, 122, ${0.15 + 0.35 * warn})`; ctx.beginPath(); ctx.arc(0, y, wide * 0.55 + 8 * warn, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#8a6420'; ctx.beginPath(); ctx.moveTo(-11, y); ctx.lineTo(0, y - 11); ctx.lineTo(11, y); ctx.lineTo(0, y + 11); ctx.fill();
    ctx.fillStyle = warn > 0 ? '#fff6c8' : '#ffd05a'; ctx.beginPath(); ctx.moveTo(-6, y); ctx.lineTo(0, y - 6); ctx.lineTo(6, y); ctx.lineTo(0, y + 6); ctx.fill();
  }
}
