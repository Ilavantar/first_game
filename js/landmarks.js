// Landmarks: the town obelisk, the soul obelisk and the passages to other maps.
// An exit with `to` takes you to another map when you push up inside it; the others only
// name themselves when touched for now. Both obelisks are an `obelisk` in their map's data:
//   - the town obelisk, in the material world (levels/meadow/town.js): push up to wake it (for energy,
//     in buildMenu.js). Waking it opens your soul: until then the meditation shrines stay shut (soul.js).
//   - the soul obelisk, at the heart of the soul palace (levels/soul.js, a map with `soul`): push up
//     to open the build menu for the temple complex. It shares the town obelisk's 'town' awake flag.
import { TILE } from './level.js';
import { boxOf } from './physics.js';
import { input } from './input.js';
import { progress } from './progress.js';
import { BUILD, SOUL } from './config.js';
import { drawWokenBeam } from './shrine.js';
import { FORMS } from './forms/index.js';

export let obelisk = null;
export let exits = [];

// Called whenever a map is loaded.
export function setupLandmarks(level) {
  const ob = level.obelisk;
  const S = level.soul ? SOUL.obeliskScale : 1;
  obelisk = ob && { x: (ob[0] + 0.5) * TILE, y: ob[1] * TILE, w: 26 * S, h: 96 * S, scale: S, soul: !!level.soul, near: false };
  exits = (level.exits ?? []).map(({ id, name, kind, note, mouseNote, to, sign, area: [c, w, top, bottom] }) => ({
    id, name, kind, note, mouseNote, to, sign: sign ?? 'right',
    x: c * TILE, y: top * TILE, w: w * TILE, h: (bottom - top) * TILE, inside: false,
  }));
}

// The exit the player is asking to go through this frame (standing in it and pushing up), or null.
export function exitTaken(p) {
  if (!input.pressed('enter')) return null;
  const b = boxOf(p);
  return exits.find((e) => e.to && touches(b, e)) ?? null;
}

// When the player is at an obelisk and pushing up: 'menu' to open the obelisk menu (to wake the town
// obelisk, or to build at the soul obelisk), 'awake' at the town obelisk once it's woken; else null.
export function obeliskUsed() {
  if (!obelisk?.near || !input.pressed('enter')) return null;
  return obelisk.soul || !progress.obelisks.town ? 'menu' : 'awake';
}

const touches = (a, b, m = 0) =>
  a.x < b.x + b.w + m && a.x + a.w > b.x - m && a.y < b.y + b.h + m && a.y + a.h > b.y - m;

// Returns a message to show when the player first touches a landmark, otherwise null.
export function updateLandmarks(p) {
  const b = boxOf(p);
  let msg = null;
  if (obelisk) {
    const near = touches(b, { x: obelisk.x - obelisk.w / 2, y: obelisk.y - obelisk.h, w: obelisk.w, h: obelisk.h }, 24);
    if (near && !obelisk.near) {
      msg = obelisk.soul ? 'The soul obelisk: push up to build'
        : progress.obelisks.town ? 'The town obelisk is awake: meditate at a shrine to enter your soul palace'
        : `The town obelisk sleeps: push up to wake it (${BUILD.activateCost} energy)`;
    }
    obelisk.near = near;
  }
  for (const e of exits) {
    const inside = touches(b, e);
    if (inside && !e.inside) msg = (p.tiny && e.mouseNote) || (FORMS[p.form].digs && e.moleNote) || e.note || (e.to ? `${e.name}: push up to enter` : `${e.name}: leads to another map (coming soon)`);
    e.inside = inside;
  }
  return msg;
}

export function drawLandmarks(ctx, time) {
  if (obelisk) drawObelisk(ctx, obelisk, time);
  for (const e of exits) {
    if (e.kind === 'path') drawForestPath(ctx, e, time);
    else if (e.kind === 'sky') drawSkyGate(ctx, e, time);
    else if (e.kind === 'hatch') drawHatch(ctx, e);
    // The dwarves' 'lift', the deep folk's 'tide' the dragons' 'wind' and the great tree's 'leaves' are drawn with their cities (dwarfCity.js, deepCity.js, dragonKingdom.js, giantTree.js).
    // 'burrow': the tunnel is drawn by the level tiles (see 'm' in levels/meadow/hill.js).
  }
}

// The soul obelisk is drawn bigger than life (SOUL.obeliskScale), in moonstone; the town one at life
// size in grey stone. The shapes below are at life size, scaled about its foot.
function drawObelisk(ctx, o, time) {
  const S = o.scale;
  ctx.save();
  ctx.translate(o.x, o.y); ctx.scale(S, S);
  drawObeliskAt(ctx, { x: 0, y: 0, h: o.h / S, near: o.near, soul: o.soul }, time);
  ctx.restore();
}

function drawObeliskAt(ctx, o, time) {
  const { x, y, h } = o;
  const C = o.soul ? ['#7d70bf', '#b3a8e0', '#e4defa', '#a99ddc'] : ['#5b6480', '#7d88a8', '#8f9bc0', '#6c7697'];
  const pulse = 0.55 + 0.45 * Math.sin(time * 2.2);
  const awake = progress.obelisks.town;
  // The beam starts halfway down the shaft, behind it, so its foot is hidden and it rises from the tip.
  if (awake) drawWokenBeam(ctx, x, y - h * 0.5, '255, 225, 150', time, 220 + h * 0.5);
  // Glow when the player is close
  if (o.near) {
    ctx.fillStyle = `rgba(120, 230, 255, ${0.12 + 0.08 * pulse})`;
    ctx.beginPath(); ctx.ellipse(x, y - h / 2, 40, h / 2 + 18, 0, 0, Math.PI * 2); ctx.fill();
  }
  // Plinth
  ctx.fillStyle = C[0];
  ctx.fillRect(x - 22, y - 10, 44, 10);
  ctx.fillStyle = C[1];
  ctx.fillRect(x - 18, y - 16, 36, 7);
  // Tapered shaft with a pointed cap
  ctx.fillStyle = C[2];
  ctx.beginPath();
  ctx.moveTo(x - 11, y - 16); ctx.lineTo(x + 11, y - 16);
  ctx.lineTo(x + 7, y - h + 10); ctx.lineTo(x, y - h); ctx.lineTo(x - 7, y - h + 10);
  ctx.fill();
  ctx.fillStyle = C[3]; // shaded side
  ctx.beginPath();
  ctx.moveTo(x + 3, y - 16); ctx.lineTo(x + 11, y - 16); ctx.lineTo(x + 7, y - h + 10); ctx.lineTo(x, y - h);
  ctx.fill();
  // Runes: a faint flicker while it sleeps, bright gold once woken
  ctx.fillStyle = awake ? `rgba(255, 225, 140, ${0.6 + 0.4 * pulse})` : `rgba(140, 240, 255, ${0.15 + 0.15 * pulse})`;
  ctx.fillRect(x - 3, y - 70, 6, 2); ctx.fillRect(x - 1, y - 74, 2, 10);
  ctx.fillRect(x - 4, y - 52, 8, 2); ctx.fillRect(x - 4, y - 48, 2, 6); ctx.fillRect(x + 2, y - 48, 2, 6);
  ctx.fillRect(x - 2, y - 34, 4, 4);
}

// A gap between two trees where the trail turns away from you and winds deeper into the
// woods: a darker forest floor, distant trunks getting smaller, and the trail narrowing into them.
// The trees on either side are ordinary level trees (see `trees` in levels/meadow/woods.js).
const mixDark = (t) => `rgb(${Math.round(42 - 30 * t)}, ${Math.round(34 - 20 * t)}, ${Math.round(30 - 16 * t)})`;
function drawForestPath(ctx, e, time) {
  const cx = e.x + e.w / 2, ground = e.y + e.h, far = ground - 30;
  // Shade deeper in the woods, fading out softly (no hard edge)
  const shade = ctx.createRadialGradient(cx + 8, ground - 34, 4, cx + 8, ground - 34, 80);
  shade.addColorStop(0, 'rgba(6, 10, 9, 0.95)');
  shade.addColorStop(0.55, 'rgba(10, 18, 14, 0.6)');
  shade.addColorStop(1, 'rgba(10, 18, 14, 0)');
  ctx.fillStyle = shade;
  ctx.fillRect(cx - 72, ground - 114, 160, 114);
  // The forest floor rising away from you, darker as it goes
  const floor = ctx.createLinearGradient(0, ground, 0, far);
  floor.addColorStop(0, 'rgba(44, 74, 42, 0.95)');
  floor.addColorStop(1, 'rgba(11, 18, 15, 0)');
  ctx.fillStyle = floor;
  ctx.beginPath();
  ctx.moveTo(cx - e.w * 0.6, ground + 2);
  ctx.quadraticCurveTo(cx - e.w * 0.35, far + 6, cx, far);
  ctx.quadraticCurveTo(cx + e.w * 0.35, far + 6, cx + e.w * 0.6, ground + 2);
  ctx.fill();
  // Tree trunks along the path, smaller and dimmer the further away they stand.
  for (let i = 3; i >= 1; i--) {
    const t = i / 4, base = ground - 4 - t * 40, h = 60 * (1 - t * 0.7), w = 6 * (1 - t * 0.6);
    const spread = e.w * (0.5 - t * 0.25);
    ctx.fillStyle = mixDark(t);
    ctx.fillRect(cx - spread - w / 2, base - h, w, h);
    ctx.fillRect(cx + spread * 0.85 - w / 2, base - h * 0.9, w, h * 0.9);
  }
  // A faint light far down the path.
  const glow = ctx.createRadialGradient(cx + 14, far - 6, 0, cx + 14, far - 6, 22);
  glow.addColorStop(0, 'rgba(200, 230, 150, 0.35)');
  glow.addColorStop(1, 'rgba(200, 230, 150, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(cx - 10, far - 30, 48, 48);
  // The trail: wide at your feet, then bending right and narrowing as it goes in.
  const dirt = ctx.createLinearGradient(0, ground, 0, far);
  dirt.addColorStop(0, '#8a6a44');
  dirt.addColorStop(1, '#3a2c20');
  ctx.fillStyle = dirt;
  ctx.beginPath();
  ctx.moveTo(cx - 44, ground + 3);
  ctx.bezierCurveTo(cx - 24, ground - 10, cx - 14, far + 8, cx + 8, far + 1);
  ctx.lineTo(cx + 22, far + 1);
  ctx.bezierCurveTo(cx + 8, far + 10, cx + 22, ground - 10, cx + 44, ground + 3);
  ctx.fill();
  // A bush hides where the trail turns away.
  ctx.fillStyle = '#16261c';
  ctx.beginPath(); ctx.arc(cx + 24, far + 2, 9, Math.PI, 0); ctx.arc(cx + 34, far + 3, 6, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#a5845a'; // stepping stones
  ctx.fillRect(cx - 10, ground - 4, 9, 3); ctx.fillRect(cx - 2, ground - 13, 6, 2); ctx.fillRect(cx + 6, ground - 21, 4, 2);
  // Fireflies drifting over the path
  ctx.fillStyle = 'rgba(255, 240, 150, 0.8)';
  for (let i = 0; i < 5; i++) {
    const fx = cx - 30 + ((i * 17 + time * 6) % 60);
    const fy = ground - 40 - i * 12 + Math.sin(time * 2 + i) * 6;
    ctx.fillRect(fx, fy, 2, 2);
  }
  // Signpost beside the path ('right' or 'left' of it, from exit.sign), pointing into the woods
  const d = e.sign === 'left' ? -1 : 1;
  const sx = d > 0 ? e.x + e.w + 14 : e.x - 14, sy = ground;
  ctx.fillStyle = '#6e4526';
  ctx.fillRect(sx - 2, sy - 34, 4, 34);
  ctx.fillStyle = '#a8703f';
  ctx.beginPath();
  ctx.moveTo(sx + 12 * d, sy - 35); ctx.lineTo(sx - 10 * d, sy - 35); ctx.lineTo(sx - 18 * d, sy - 28);
  ctx.lineTo(sx - 10 * d, sy - 21); ctx.lineTo(sx + 12 * d, sy - 21);
  ctx.fill();
}

// The top of the dwarves' lift: a round bronze hatch set in a ring of cut stone, half sunk in the ground,
// with a rune on it. It only opens from below.
function drawHatch(ctx, e) {
  const x = e.x + e.w / 2, y = e.y + e.h;
  ctx.fillStyle = '#4e4a58'; ctx.beginPath(); ctx.ellipse(x, y, 33, 17, 0, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#7a7486'; ctx.beginPath(); ctx.ellipse(x, y, 33, 17, 0, Math.PI, 0); ctx.ellipse(x, y, 27, 12, 0, 0, Math.PI, true); ctx.fill();
  ctx.fillStyle = '#a8803c'; ctx.beginPath(); ctx.ellipse(x, y, 25, 11, 0, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#d8b060'; ctx.fillRect(x - 17, y - 4, 34, 2);
  ctx.fillStyle = '#5a4220'; ctx.fillRect(x - 1, y - 10, 2, 8); ctx.fillRect(x - 5, y - 8, 10, 1.5);
  for (const dx of [-28, 28]) { ctx.fillStyle = '#5c5868'; ctx.fillRect(x + dx - 3, y - 13, 6, 13); ctx.fillStyle = '#c89a48'; ctx.fillRect(x + dx - 3, y - 15, 6, 2); }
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
