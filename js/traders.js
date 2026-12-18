// Traders: people at a market stall who buy what's in your bag for energy. Walk up to one and
// they speak to you (a speech bubble over their head); push up while they're talking to open
// their stall (tradeMenu.js). There's one in the forest people's village and one in the brass
// harbour. They're placed in `traders` in the level data: [column, ground row, kind], and each
// kind (below) has its own look and words. What they pay is in TRADE in config.js.
import { TILE, TRADE } from './config.js';
import { boxOf } from './physics.js';
import { input } from './input.js';
import { onScreen, view } from './view.js';
import { drawVillager } from './village.js';
import { drawFolk } from './steamCity.js';

export const TRADER_KINDS = {
  forest: {
    name: 'Forest trader',
    lines: [
      'The merchants of the sky city used to trade with me. They brought me drake eggs, baskets of them!',
      'But up there drake eggs became a delicacy, and now they keep every one for their own tables.',
      'Find me some, and I\'ll pay you well.',
    ],
    stall: (ctx, t, time) => drawForestStall(ctx, t, time),
    person: (ctx, t, time) => drawVillager(ctx, { x: t.x, y: t.y, dir: t.dir, size: 1.2, pause: 1, step: 0, home: t.x,
      hood: '#a8803a', cloak: '#6a4a2a' }, time),
    color: '160, 220, 120',
  },
  steam: {
    name: 'Harbour trader',
    lines: [
      'Pearls, friend, that\'s what I\'m after. The ocean under us is full of them.',
      'Dive in and find the giant clams down in the deep. Bring me their pearls and I\'ll pay you for every one!',
    ],
    stall: (ctx, t, time) => drawSteamStall(ctx, t, time),
    person: (ctx, t) => drawFolk(ctx, { x: t.x, y: t.y, dir: t.dir, pause: 1, step: 0, coat: '#3a4a6a', hat: true }),
    color: '232, 192, 112',
  },
};

export let traders = [];

// Called whenever a map is loaded (most maps have none).
export function setupTraders(level) {
  traders = (level.traders ?? []).map(([c, r, kind]) => ({
    x: c * TILE, y: r * TILE, kind, ...TRADER_KINDS[kind], prices: TRADE.prices[kind] ?? {},
    dir: -1, near: false, talk: 0, // talk: how far the speech bubble has faded in (0-1)
  }));
}

// Each frame: who's talking to the player. Returns the trader to trade with when the player
// pushes up beside one, otherwise null.
export function updateTraders(p, dt) {
  const b = boxOf(p);
  let used = null, talking = false;
  for (const t of traders) {
    t.near = Math.abs(p.x - t.x) < TRADE.near * TILE && b.y < t.y && b.y + b.h > t.y - 3 * TILE;
    if (t.near) t.dir = p.x < t.x ? -1 : 1;
    t.talk = Math.max(0, Math.min(1, t.talk + (t.near ? dt * 4 : -dt * 3)));
    talking ||= t.near;
    if (t.near && input.pressed('enter')) used = t;
  }
  // While a trader talks, messages show at the bottom of the screen so they don't cover the bubble.
  document.body.classList.toggle('trader-talk', talking);
  return used;
}

// Drawn behind the player, in world coordinates.
export function drawTraders(ctx, time) {
  for (const t of traders) {
    if (!onScreen(t.x, t.y, 80, 120)) continue;
    t.stall(ctx, t, time);
    t.person(ctx, t, time);
  }
}

// Speech bubbles, drawn over everything else in the world (after the player).
export function drawTraderTalk(ctx) {
  for (const t of traders) if (t.talk > 0 && onScreen(t.x, t.y, 200, 300)) drawBubble(ctx, t);
}

const FONT = 11, LINE = 14, PAD = 9, MAX_W = 220;

// Splits text into lines no wider than `w`.
function wrap(ctx, text, w) {
  const out = [];
  let line = '';
  for (const word of text.split(' ')) {
    const next = line ? `${line} ${word}` : word;
    if (line && ctx.measureText(next).width > w) { out.push(line); line = word; } else line = next;
  }
  if (line) out.push(line);
  return out;
}

function drawBubble(ctx, t) {
  ctx.save();
  ctx.globalAlpha = t.talk;
  ctx.font = `${FONT}px system-ui, sans-serif`;
  // Wrapped once, then kept (the font never changes).
  t.wrapped ??= t.lines.flatMap((l, i) => [...(i ? [''] : []), ...wrap(ctx, l, MAX_W - PAD * 2)]);
  const lines = t.wrapped;
  const w = Math.min(MAX_W, Math.max(...lines.map((l) => ctx.measureText(l).width)) + PAD * 2);
  const hintH = 16;
  const h = lines.reduce((s, l) => s + (l ? LINE : LINE * 0.45), 0) + PAD * 2 + hintH;
  const tipY = t.y - 52 - (1 - t.talk) * 6; // rises a little as it fades in
  const top = tipY - 8 - h;
  // Keep it on screen (portrait screens are narrow).
  const x = Math.max(view.x + 6, Math.min(view.x + view.w - w - 6, t.x - w / 2));
  const y = Math.max(view.y + 6, top);
  ctx.fillStyle = 'rgba(14, 18, 34, 0.88)';
  ctx.strokeStyle = `rgba(${t.color}, 0.8)`;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 8);
  ctx.fill(); ctx.stroke();
  // The tail, pointing down at the speaker.
  const tx = Math.max(x + 12, Math.min(x + w - 12, t.x));
  ctx.beginPath();
  ctx.moveTo(tx - 6, y + h - 0.5); ctx.lineTo(t.x, Math.max(y + h + 8, tipY)); ctx.lineTo(tx + 6, y + h - 0.5);
  ctx.fillStyle = 'rgba(14, 18, 34, 0.88)'; ctx.fill();
  ctx.beginPath();
  ctx.moveTo(tx - 6, y + h); ctx.lineTo(t.x, Math.max(y + h + 8, tipY)); ctx.lineTo(tx + 6, y + h);
  ctx.stroke();
  ctx.textBaseline = 'top';
  let ly = y + PAD;
  ctx.fillStyle = '#f2efe6';
  for (const l of lines) { if (l) ctx.fillText(l, x + PAD, ly); ly += l ? LINE : LINE * 0.45; }
  ctx.font = `bold ${FONT}px system-ui, sans-serif`;
  ctx.fillStyle = `rgb(${t.color})`;
  ctx.fillText('Push up to trade', x + PAD, ly + 3);
  ctx.restore();
}

// A wooden stall with a leaf-thatched roof, baskets of forest goods and an empty egg nest.
function drawForestStall(ctx, t, time) {
  const x = t.x, y = t.y;
  // Posts
  ctx.fillStyle = '#5a3a22';
  ctx.fillRect(x - 38, y - 60, 4, 60); ctx.fillRect(x + 34, y - 60, 4, 60);
  // Thatched roof, two layers of leaves
  ctx.fillStyle = '#3f6e34';
  ctx.beginPath(); ctx.moveTo(x - 48, y - 54); ctx.quadraticCurveTo(x, y - 82, x + 48, y - 54); ctx.lineTo(x + 44, y - 48); ctx.lineTo(x - 44, y - 48); ctx.fill();
  ctx.fillStyle = '#5c9e4a';
  for (let i = 0; i < 8; i++) {
    const lx = x - 42 + i * 12, ly = y - 52 + Math.sin(time * 1.5 + i) * 0.6;
    ctx.beginPath(); ctx.ellipse(lx, ly, 7, 3.5, 0.3, 0, Math.PI * 2); ctx.fill();
  }
  // Counter (the trader stands behind it, so it's drawn low and the trader shows above)
  ctx.fillStyle = '#7a5232';
  ctx.fillRect(x + 10, y - 20, 34, 20);
  ctx.fillStyle = '#9a6a3e';
  ctx.fillRect(x + 8, y - 22, 38, 4);
  ctx.fillRect(x - 44, y - 22, 26, 4);
  ctx.fillStyle = '#7a5232';
  ctx.fillRect(x - 42, y - 18, 22, 18);
  // Goods: a basket of berries, a basket of mushrooms, and an empty twig nest waiting for eggs
  ctx.fillStyle = '#a8803a';
  ctx.beginPath(); ctx.ellipse(x + 18, y - 25, 7, 4, 0, 0, Math.PI); ctx.fill();
  ctx.fillStyle = '#b8304a';
  for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(x + 14 + i * 2.8, y - 26 - (i % 2), 2, 0, Math.PI * 2); ctx.fill(); }
  ctx.fillStyle = '#c8b090';
  ctx.beginPath(); ctx.arc(x - 36, y - 25, 3.5, Math.PI, 0); ctx.arc(x - 29, y - 24, 3, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#6a4a2a';
  ctx.beginPath(); ctx.ellipse(x + 35, y - 24, 8, 4, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#3a2a1e';
  ctx.beginPath(); ctx.ellipse(x + 35, y - 25, 5, 2, 0, 0, Math.PI * 2); ctx.fill();
  // An egg painted on the front of the counter
  ctx.fillStyle = '#c8d8e8'; ctx.beginPath(); ctx.ellipse(x + 27, y - 10, 4, 5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#6a86a8'; ctx.beginPath(); ctx.arc(x + 26, y - 9, 1, 0, Math.PI * 2); ctx.arc(x + 28.5, y - 12, 0.9, 0, Math.PI * 2); ctx.fill();
}

// A brass-and-iron kiosk with a striped awning, a pair of scales and a pearl on its counter.
function drawSteamStall(ctx, t, time) {
  const x = t.x, y = t.y;
  ctx.fillStyle = '#2e3038'; // iron posts
  ctx.fillRect(x - 40, y - 62, 4, 62); ctx.fillRect(x + 36, y - 62, 4, 62);
  // Striped awning
  for (let i = 0; i < 8; i++) {
    ctx.fillStyle = i % 2 ? '#e8dcc0' : '#b8473a';
    ctx.beginPath(); ctx.moveTo(x - 46 + i * 11.5, y - 64); ctx.lineTo(x - 46 + (i + 1) * 11.5, y - 64);
    ctx.lineTo(x - 46 + (i + 1) * 11.5, y - 54); ctx.arc(x - 46 + (i + 0.5) * 11.5, y - 54, 5.75, 0, Math.PI); ctx.fill();
  }
  ctx.fillStyle = '#c89b4a'; ctx.fillRect(x - 47, y - 66, 94, 3);
  // Counter
  ctx.fillStyle = '#4a4e58'; ctx.fillRect(x + 8, y - 20, 36, 20); ctx.fillRect(x - 44, y - 20, 26, 20);
  ctx.fillStyle = '#c89b4a'; ctx.fillRect(x + 6, y - 22, 40, 3); ctx.fillRect(x - 46, y - 22, 30, 3);
  ctx.fillStyle = '#8a6a30';
  for (const rx of [x + 12, x + 40, x - 40, x - 22]) { ctx.beginPath(); ctx.arc(rx, y - 12, 1.5, 0, Math.PI * 2); ctx.fill(); }
  // Brass scales, tipping gently
  const tip = Math.sin(time * 1.2) * 2;
  ctx.fillStyle = '#c89b4a';
  ctx.fillRect(x + 25, y - 38, 2, 16);
  ctx.strokeStyle = '#c89b4a'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(x + 16, y - 37 + tip); ctx.lineTo(x + 36, y - 37 - tip); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(x + 16, y - 31 + tip, 5, 1.5, 0, 0, Math.PI * 2); ctx.ellipse(x + 36, y - 31 - tip, 5, 1.5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.moveTo(x + 16, y - 37 + tip); ctx.lineTo(x + 16, y - 32 + tip); ctx.moveTo(x + 36, y - 37 - tip); ctx.lineTo(x + 36, y - 32 - tip); ctx.stroke();
  ctx.fillStyle = '#f2ecf8'; ctx.beginPath(); ctx.arc(x + 36, y - 34 - tip, 2.2, 0, Math.PI * 2); ctx.fill();
  // A glass jar of pearls on the other counter
  ctx.fillStyle = 'rgba(180, 220, 230, 0.35)'; ctx.fillRect(x - 38, y - 36, 12, 14);
  ctx.fillStyle = '#c89b4a'; ctx.fillRect(x - 39, y - 38, 14, 3);
  ctx.fillStyle = '#ece4f4';
  for (const [px, py] of [[-35, -25], [-30, -25], [-33, -29], [-28, -29]]) { ctx.beginPath(); ctx.arc(x + px, y + py, 2, 0, Math.PI * 2); ctx.fill(); }
  // A brass plate on the counter with a pearl in a shell
  ctx.fillStyle = '#2e3038'; ctx.fillRect(x + 17, y - 17, 20, 13);
  ctx.strokeStyle = '#c89b4a'; ctx.lineWidth = 1; ctx.strokeRect(x + 17, y - 17, 20, 13);
  ctx.fillStyle = '#c8b090'; ctx.beginPath(); ctx.arc(x + 27, y - 7, 6, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#f2ecf8'; ctx.beginPath(); ctx.arc(x + 27, y - 9, 2.5, 0, Math.PI * 2); ctx.fill();
}
