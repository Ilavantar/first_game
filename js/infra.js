// The town's infrastructure: buildings the constructor (a trader kind in traders.js, menu 'build')
// puts up for energy: the alchemist laboratory, where you brew potions and make items (alchemy.js, its
// window labMenu.js), and the storage chest, where you keep what you've collected (chestMenu.js). Each building has a plot in the level data, `infra`:
// [column, ground row, kind]. Before it's built the plot is a building site; once built, push up
// beside it to use it. Upgrading it (at the constructor) makes it bigger and does more.
// Levels live in progress.infra, costs in INFRA in config.js.
import { TILE, INFRA } from './config.js';
import { progress, spendEnergy } from './progress.js';
import { boxOf } from './physics.js';
import { input } from './input.js';
import { onScreen } from './view.js';

const FLASK_ICON = '<svg viewBox="0 0 24 24"><path d="M9 2h6v2h-1v5l5.5 9.5c.8 1.4-.2 3.5-1.9 3.5H6.4c-1.7 0-2.7-2.1-1.9-3.5L10 9V4H9z"/></svg>';
const CHEST_ICON = '<svg viewBox="0 0 24 24"><path d="M6 4h12a4 4 0 0 1 4 4v3h-7V9.5H9V11H2V8a4 4 0 0 1 4-4zM2 12.5h7V15h6v-2.5h7V20H2zM10.5 11h3v2.5h-3z"/></svg>';

export const INFRA_KINDS = {
  lab: {
    name: 'Alchemist laboratory',
    site: 'an alchemist laboratory',
    about: 'Brew potions and make items from what you gather, to sell at the traders. A higher level teaches new recipes.',
    icon: FLASK_ICON,
    color: '120, 230, 170',
    prompt: 'Push up to brew', // the sign over it once it's built
    draw: drawLab,
    drawSite: drawLabSite,
    signHeight: (level) => level >= 4 ? 176 : 122, // over the roof (or the tower)
  },
  chest: {
    name: 'Storage chest',
    site: 'a storage chest',
    about: 'Keep what you collect safe: when you die your bag spills, but the chest doesn\'t.',
    icon: CHEST_ICON,
    color: '230, 180, 100',
    prompt: 'Push up to open',
    draw: drawChest,
    drawSite: drawChestSite,
    signHeight: () => 74,
  },
};

export const infraMax = (id) => INFRA[id].costs.length;
export const infraLevel = (id) => progress.infra[id] ?? 0;
// Energy to build it (or upgrade it to the next level), or null at the top level.
export const infraCost = (id) => INFRA[id].costs[infraLevel(id)] ?? null;

// Builds the building, or upgrades it one level. Returns why it can't, or null when done.
export function buildInfra(id) {
  const cost = infraCost(id);
  if (cost == null) return `The ${INFRA_KINDS[id].name.toLowerCase()} is as grand as it gets`;
  if (!spendEnergy(cost)) return `Not enough energy (${cost} needed)`;
  progress.infra[id] = infraLevel(id) + 1;
  return null;
}

let plots = [];

// Called whenever a map is loaded.
export function setupInfra(level) {
  plots = (level.infra ?? []).map(([c, r, kind]) => {
    if (!INFRA_KINDS[kind]) throw new Error(`infra: unknown kind '${kind}'`);
    return { x: c * TILE, y: r * TILE, kind, ...INFRA_KINDS[kind], reach: (INFRA[kind].near ?? INFRA.near) * TILE, near: false, sign: 0 };
  });
}

// Each frame. Returns { use: the building to open } when the player pushes up beside a built one,
// and { note } the first time they walk up to an empty building site.
export function updateInfra(p, dt) {
  const b = boxOf(p);
  let out = null, usedAt = Infinity;
  for (const t of plots) {
    const near = Math.abs(p.x - t.x) < t.reach && b.y < t.y && b.y + b.h > t.y - 4 * TILE;
    const built = infraLevel(t.kind) > 0;
    if (near && !t.near && !built) out = { note: `A building site for ${t.site}: ask the constructor to build it` };
    t.near = near;
    t.sign = Math.max(0, Math.min(1, t.sign + (near && built ? dt * 4 : -dt * 3)));
    const d = Math.abs(p.x - t.x);
    if (near && built && d < usedAt && input.pressed('enter')) { out = { use: t }; usedAt = d; } // between two: the nearest
  }
  return out;
}

export function drawInfra(ctx, time) {
  for (const t of plots) {
    if (!onScreen(t.x, t.y, 110, 170)) continue;
    const level = infraLevel(t.kind);
    if (level) t.draw(ctx, t.x, t.y, level, time, t.sign); else t.drawSite(ctx, t.x, t.y);
  }
}

// "Push up to brew", over the building (drawn after the player, like the traders' signs).
export function drawInfraSigns(ctx) {
  for (const t of plots) {
    if (t.sign <= 0 || !onScreen(t.x, t.y, 100, 200)) continue;
    ctx.save();
    ctx.globalAlpha = t.sign;
    ctx.font = 'bold 10px system-ui, sans-serif';
    const text = t.prompt, w = ctx.measureText(text).width + 22, h = 17;
    const x = t.x - w / 2, y = t.y - t.signHeight(infraLevel(t.kind)) - (1 - t.sign) * 5;
    ctx.fillStyle = 'rgba(14, 18, 34, 0.82)';
    ctx.strokeStyle = `rgba(${t.color}, 0.8)`;
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.roundRect(x, y, w, h, h / 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = `rgb(${t.color})`;
    ctx.beginPath(); ctx.moveTo(x + 8, y + 11.5); ctx.lineTo(x + 11.5, y + 5.5); ctx.lineTo(x + 15, y + 11.5); ctx.fill();
    ctx.fillStyle = '#f2efe6';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, x + 18, y + h / 2 + 0.5);
    ctx.restore();
  }
}

// ---- Pictures ----

// The laboratory's empty plot: corner stakes with a rope, a pile of bricks, planks and a sign with a flask on it.
function drawLabSite(ctx, x, y) {
  ctx.fillStyle = '#6a4a2a';
  for (const sx of [-64, -22, 22, 64]) ctx.fillRect(x + sx - 1.5, y - 16, 3, 16);
  ctx.strokeStyle = '#d8c090'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(x - 64, y - 13);
  for (const sx of [-22, 22, 64]) ctx.quadraticCurveTo(x + sx - 21, y - 9, x + sx, y - 13);
  ctx.stroke();
  // Bricks
  ctx.fillStyle = '#9a4e34';
  for (let row = 0; row < 3; row++) for (let i = 0; i < 4 - row; i++) ctx.fillRect(x - 52 + i * 9 + row * 4.5, y - 5 - row * 5, 8, 4);
  // Planks
  ctx.fillStyle = '#b08850'; ctx.fillRect(x + 28, y - 4, 30, 4);
  ctx.fillStyle = '#9a7442'; ctx.fillRect(x + 31, y - 8, 26, 4);
  // Sign on a post
  ctx.fillStyle = '#5a3a22'; ctx.fillRect(x - 1.5, y - 34, 3, 34);
  ctx.fillStyle = '#c8a46a'; ctx.fillRect(x - 13, y - 44, 26, 16);
  ctx.strokeStyle = '#6a4a2a'; ctx.strokeRect(x - 13, y - 44, 26, 16);
  ctx.fillStyle = '#3a8a5a';
  ctx.beginPath(); ctx.moveTo(x - 2, y - 42); ctx.lineTo(x + 2, y - 42); ctx.lineTo(x + 2, y - 39); ctx.lineTo(x + 6, y - 31);
  ctx.lineTo(x - 6, y - 31); ctx.lineTo(x - 2, y - 39); ctx.fill();
}

function puff(ctx, x, y, time, seed, color, size = 1) {
  for (let i = 0; i < 5; i++) {
    const t = (time * 0.3 + i / 5 + seed) % 1;
    ctx.fillStyle = `rgba(${color}, ${(1 - t) * 0.4})`;
    ctx.beginPath();
    ctx.arc(x + t * 18 * size + Math.sin(t * 6 + seed * 9) * 3, y - t * 54 * size, (3 + t * 9) * size, 0, Math.PI * 2);
    ctx.fill();
  }
}

// A flask (or a jar) on a shelf, bubbling now and then.
function flask(ctx, x, y, color, time, seed, s = 1) {
  ctx.fillStyle = 'rgba(220, 240, 250, 0.35)';
  ctx.beginPath(); ctx.arc(x, y - 4 * s, 4 * s, 0, Math.PI * 2); ctx.fill();
  ctx.fillRect(x - 1.3 * s, y - 11 * s, 2.6 * s, 5 * s);
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.arc(x, y - 4 * s, 3.2 * s, 0, Math.PI); ctx.fill();
  const b = (time * 0.8 + seed) % 1;
  ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
  ctx.beginPath(); ctx.arc(x + Math.sin(seed * 5) * s, y - 4 * s - b * 9 * s, 0.9 * s, 0, Math.PI * 2); ctx.fill();
}

// The alchemist laboratory, in the brass harbour's style: brick walls under a slate roof, a big round
// window glowing green with bubbling flasks, a chimney puffing coloured smoke. It grows with its level:
//   2  a copper still beside it, 3  a glass greenhouse for herbs, 4  a brass tower with a second
//   chimney, 5  a great crystal over the tower, ringed with light.
function drawLab(ctx, x, y, L, time) {
  const BRICK = '#8a4a34', BRICK_DARK = '#6a3424', BRASS = '#c89b4a', SLATE = '#3e4658';
  // Level 3: the greenhouse, to the left
  if (L >= 3) {
    ctx.fillStyle = 'rgba(190, 235, 220, 0.25)';
    ctx.beginPath(); ctx.moveTo(x - 82, y); ctx.lineTo(x - 82, y - 22); ctx.arc(x - 66, y - 22, 16, Math.PI, 0); ctx.lineTo(x - 50, y); ctx.fill();
    ctx.strokeStyle = BRASS; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(x - 82, y); ctx.lineTo(x - 82, y - 22); ctx.arc(x - 66, y - 22, 16, Math.PI, 0); ctx.lineTo(x - 50, y);
    ctx.moveTo(x - 66, y); ctx.lineTo(x - 66, y - 38); ctx.moveTo(x - 82, y - 20); ctx.lineTo(x - 50, y - 20); ctx.stroke();
    ctx.fillStyle = '#4e9a5a';
    for (const [px, h] of [[-77, 12], [-71, 16], [-61, 10], [-55, 14]]) {
      ctx.beginPath(); ctx.ellipse(x + px, y - h / 2, 3, h / 2, 0, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = '#d23a2c'; ctx.beginPath(); ctx.arc(x - 71, y - 15, 2.5, Math.PI, 0); ctx.fill();
    ctx.fillStyle = '#b39ad8'; ctx.beginPath(); ctx.arc(x - 55, y - 14, 1.6, 0, Math.PI * 2); ctx.fill();
  }
  // Level 4: a brass tower rising behind the left of the roof, with its own chimney
  if (L >= 4) {
    ctx.fillStyle = '#5a4a3a'; ctx.fillRect(x - 46, y - 118, 26, 70);
    ctx.fillStyle = BRASS; ctx.fillRect(x - 49, y - 120, 32, 4); ctx.fillRect(x - 49, y - 90, 32, 3);
    ctx.fillStyle = 'rgba(200, 150, 255, 0.8)';
    ctx.beginPath(); ctx.arc(x - 33, y - 104, 5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = BRASS; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.fillStyle = SLATE; ctx.fillRect(x - 30, y - 132, 7, 14);
    puff(ctx, x - 26, y - 134, time, 0.5, '200, 160, 255', 0.9);
  }
  // Level 5: a crystal floating over the tower, ringed with light
  if (L >= 5) {
    const cy = y - 140 + Math.sin(time * 1.6) * 2.5, cx = x - 33;
    ctx.fillStyle = 'rgba(255, 220, 120, 0.18)';
    ctx.beginPath(); ctx.arc(cx, cy, 15, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = `rgba(255, 220, 120, ${0.5 + 0.3 * Math.sin(time * 3)})`; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.ellipse(cx, cy, 13, 4, Math.sin(time) * 0.3, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#ffe08a';
    ctx.beginPath(); ctx.moveTo(cx, cy - 9); ctx.lineTo(cx + 5, cy); ctx.lineTo(cx, cy + 9); ctx.lineTo(cx - 5, cy); ctx.fill();
    ctx.fillStyle = '#fff6d0';
    ctx.beginPath(); ctx.moveTo(cx, cy - 9); ctx.lineTo(cx + 5, cy); ctx.lineTo(cx, cy); ctx.fill();
  }
  // Chimney, then the house
  ctx.fillStyle = BRICK_DARK; ctx.fillRect(x + 20, y - 96, 11, 30);
  ctx.fillStyle = SLATE; ctx.fillRect(x + 18, y - 99, 15, 4);
  puff(ctx, x + 25, y - 101, time, 0, '140, 230, 160');
  ctx.fillStyle = BRICK; ctx.fillRect(x - 46, y - 58, 88, 58);
  ctx.fillStyle = BRICK_DARK; // brick courses
  for (let r = 0; r < 7; r++) for (let i = 0; i < 6; i++) {
    const bx = x - 46 + i * 16 + (r % 2 ? 8 : 0);
    if (bx < x + 38) ctx.fillRect(bx, y - 56 + r * 8, 1.2, 6);
  }
  for (let r = 0; r < 7; r++) ctx.fillRect(x - 46, y - 50 + r * 8, 88, 1);
  // Roof
  ctx.fillStyle = SLATE;
  ctx.beginPath(); ctx.moveTo(x - 52, y - 56); ctx.lineTo(x - 2, y - 86); ctx.lineTo(x + 48, y - 56); ctx.fill();
  ctx.fillStyle = BRASS; ctx.fillRect(x - 53, y - 58, 102, 3);
  // Round window with bubbling flasks behind the glass
  const wx = x - 20, wy = y - 34;
  ctx.fillStyle = '#1e3a2e'; ctx.beginPath(); ctx.arc(wx, wy, 13, 0, Math.PI * 2); ctx.fill();
  const glow = 0.45 + 0.15 * Math.sin(time * 2.3);
  ctx.fillStyle = `rgba(120, 255, 170, ${glow})`; ctx.beginPath(); ctx.arc(wx, wy, 13, 0, Math.PI * 2); ctx.fill();
  flask(ctx, wx - 5, wy + 8, '#ff7060', time, 0.2, 0.9);
  flask(ctx, wx + 5, wy + 8, '#60c0ff', time, 0.7, 0.9);
  ctx.strokeStyle = BRASS; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(wx, wy, 13, 0, Math.PI * 2); ctx.stroke();
  ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(wx - 13, wy); ctx.lineTo(wx + 13, wy); ctx.moveTo(wx, wy - 13); ctx.lineTo(wx, wy + 13); ctx.stroke();
  // Door, with a hanging sign: a flask
  ctx.fillStyle = '#4a2e1a'; ctx.beginPath(); ctx.moveTo(x + 6, y); ctx.lineTo(x + 6, y - 28); ctx.arc(x + 16, y - 28, 10, Math.PI, 0); ctx.lineTo(x + 26, y); ctx.fill();
  ctx.fillStyle = BRASS; ctx.beginPath(); ctx.arc(x + 22, y - 14, 1.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = BRASS; ctx.fillRect(x + 30, y - 52, 12, 2);
  const swing = Math.sin(time * 1.4) * 0.08;
  ctx.save(); ctx.translate(x + 38, y - 50); ctx.rotate(swing);
  ctx.fillStyle = '#2e3038'; ctx.fillRect(-7, 3, 14, 14);
  ctx.strokeStyle = BRASS; ctx.lineWidth = 1; ctx.strokeRect(-7, 3, 14, 14);
  ctx.fillStyle = '#78e6aa';
  ctx.beginPath(); ctx.moveTo(-1.5, 5); ctx.lineTo(1.5, 5); ctx.lineTo(1.5, 8); ctx.lineTo(5, 15); ctx.lineTo(-5, 15); ctx.lineTo(-1.5, 8); ctx.fill();
  ctx.restore();
  // A pipe from the roof into the chimney, with a gauge
  ctx.strokeStyle = BRASS; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x - 40, y - 58); ctx.lineTo(x - 40, y - 64); ctx.lineTo(x + 20, y - 76); ctx.stroke();
  // Level 2: a copper still on the right, a coil dripping into a jar
  if (L >= 2) {
    const sx = x + 58;
    ctx.fillStyle = '#b8683a'; ctx.beginPath(); ctx.arc(sx, y - 12, 11, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#d88a52'; ctx.beginPath(); ctx.arc(sx - 3, y - 15, 4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#2e3038'; ctx.fillRect(sx - 9, y - 4, 18, 4);
    ctx.fillStyle = `rgba(255, 150, 60, ${0.6 + 0.3 * Math.sin(time * 9)})`; ctx.fillRect(sx - 5, y - 3, 10, 2); // the burner
    ctx.strokeStyle = '#b8683a'; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.moveTo(sx, y - 23); ctx.lineTo(sx, y - 30); ctx.quadraticCurveTo(sx + 12, y - 34, sx + 14, y - 22); ctx.stroke();
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.ellipse(sx + 14, y - 20 + i * 3, 3.5, 1.2, 0, 0, Math.PI * 2); ctx.stroke(); }
    flask(ctx, sx + 14, y, '#78e6aa', time, 0.4, 0.9);
    const d = (time * 1.3) % 1;
    ctx.fillStyle = 'rgba(120, 230, 170, 0.9)'; ctx.beginPath(); ctx.arc(sx + 14, y - 12 + d * 4, 1, 0, Math.PI * 2); ctx.fill();
  }
  // A bench by the door with jars on it
  ctx.fillStyle = '#7a5232'; ctx.fillRect(x - 4, y - 10, 8, 2); ctx.fillRect(x - 3, y - 8, 1.5, 8); ctx.fillRect(x + 2, y - 8, 1.5, 8);
  if (L >= 2) flask(ctx, x - 1, y - 10, '#ffd24a', time, 0.9, 0.7);
}

// The chest's empty plot: a stack of planks, a coil of brass band and a sign with a chest on it.
function drawChestSite(ctx, x, y) {
  ctx.fillStyle = '#6a4a2a';
  for (const sx of [-28, 28]) ctx.fillRect(x + sx - 1.5, y - 14, 3, 14);
  ctx.strokeStyle = '#d8c090'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(x - 28, y - 11); ctx.quadraticCurveTo(x, y - 6, x + 28, y - 11); ctx.stroke();
  for (let i = 0; i < 3; i++) { ctx.fillStyle = i % 2 ? '#9a7442' : '#b08850'; ctx.fillRect(x - 24 + i * 2, y - 4 - i * 4, 22 - i * 3, 3.5); }
  ctx.strokeStyle = '#c89b4a'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(x + 17, y - 5, 4, 0, Math.PI * 2); ctx.stroke();
  // Sign on a post
  ctx.fillStyle = '#5a3a22'; ctx.fillRect(x - 1.5, y - 34, 3, 34);
  ctx.fillStyle = '#c8a46a'; ctx.fillRect(x - 13, y - 44, 26, 16);
  ctx.strokeStyle = '#6a4a2a'; ctx.lineWidth = 1; ctx.strokeRect(x - 13, y - 44, 26, 16);
  ctx.fillStyle = '#7a4a26';
  ctx.beginPath(); ctx.roundRect(x - 8, y - 41, 16, 4.5, [3, 3, 0, 0]); ctx.fill(); ctx.fillRect(x - 8, y - 35.5, 16, 5);
  ctx.fillStyle = '#f0c860'; ctx.fillRect(x - 1.5, y - 37.5, 3, 4);
}

// The storage chest: a big oak chest with brass bands. Its lid swings up as you come near (open: 0-1),
// and light shines out when there's something in it.
function drawChest(ctx, x, y, L, time, open) {
  const OAK = '#8a5a30', OAK_DARK = '#6a4222', BRASS = '#c89b4a', W = 46, H = 22;
  const x0 = x - W / 2, top = y - 3 - H;
  // The lid: closed, its front is a dome over the body; open, it stands up behind, showing its inside.
  const o = open * open * (3 - 2 * open);
  const gap = o * 9, lidH = 13;
  if (o > 0.02) { // the dark inside, between the body and the lid
    ctx.fillStyle = '#241408'; ctx.fillRect(x0 + 1, top - gap, W - 2, gap + 1);
    if (Object.values(progress.chest).some((n) => n > 0)) {
      const glow = o * (0.75 + 0.15 * Math.sin(time * 2.5));
      const g = ctx.createRadialGradient(x, top - 2, 2, x, top - 2, 34);
      g.addColorStop(0, `rgba(255, 220, 130, ${glow})`); g.addColorStop(1, 'rgba(255, 220, 130, 0)');
      ctx.fillStyle = g; ctx.fillRect(x - 34, top - 36, 68, 38);
      const loot = [['#ece4f4', -13, 4], ['#5fd38a', -5, 4.5], ['#d23a2c', 4, 4.5], ['#f0a020', 13, 4]]; // things peeping out
      for (const [c, dx, r] of loot) { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x + dx, top + 1, r * o, Math.PI, 0); ctx.fill(); }
    }
  }
  const ly = top - gap;
  ctx.fillStyle = OAK; ctx.beginPath(); ctx.roundRect(x0 - 1, ly - lidH, W + 2, lidH, [9, 9, 0, 0]); ctx.fill();
  ctx.fillStyle = OAK_DARK; ctx.fillRect(x0 + 2, ly - 7, W - 4, 1);
  ctx.fillStyle = BRASS; ctx.fillRect(x0 - 1, ly - 2.5, W + 2, 2.5);
  for (const bx of [x0 + 6, x0 + W - 10]) ctx.fillRect(bx, ly - lidH + 0.5, 4, lidH);
  // The body, on two feet
  ctx.fillStyle = OAK_DARK; ctx.fillRect(x0 + 2, y - 3, 7, 3); ctx.fillRect(x0 + W - 9, y - 3, 7, 3);
  ctx.fillStyle = OAK; ctx.fillRect(x0, top, W, H);
  ctx.fillStyle = OAK_DARK; ctx.fillRect(x0, top + 7, W, 1); ctx.fillRect(x0, top + 14, W, 1);
  ctx.fillStyle = BRASS;
  for (const bx of [x0 + 6, x0 + W - 10]) ctx.fillRect(bx, top, 4, H);
  ctx.fillRect(x0, y - 5, W, 2); ctx.fillRect(x0, top, W, 1.5);
  ctx.fillStyle = '#7a5a20';
  for (const bx of [x0 + 8, x0 + W - 8]) for (const by of [top + 5, top + 16]) { ctx.beginPath(); ctx.arc(bx, by, 1, 0, Math.PI * 2); ctx.fill(); }
  // The lock
  ctx.fillStyle = '#f0c860'; ctx.beginPath(); ctx.roundRect(x - 4.5, top - 1, 9, 10, 2); ctx.fill();
  ctx.fillStyle = '#3a2410'; ctx.beginPath(); ctx.arc(x, top + 3, 1.6, 0, Math.PI * 2); ctx.fill(); ctx.fillRect(x - 0.7, top + 3, 1.4, 4);
}
