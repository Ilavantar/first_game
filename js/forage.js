// Things to gather: mushrooms, herbs, water plants, coral, feathers... scattered over the maps, for
// crafting and trade later. Touch one to pick it; it goes into your bag (see inventory.js) and
// grows back after a while, the rarer the slower (REGROW in config.js).
//
// The rarer a kind, the harder the place it grows: redcaps and sage by the paths, water mint on the
// lake floor (one breath is enough), glowcaps in caves and the mouse tunnel, cloudbells on sky
// platforms and the hill top, star coral around the sea city among the sharks, giant's truffles
// right where the giants stand, storm orchids among the drakes,
// moonsilver and rune stones far down on the way to the dwarves (see ITEMS for the list).
//
// Laid out in the level data as `forage`: [column, row of the ground it grows on, kind, size].
// Size is optional (1 is about 26 units tall); a small one fits in a tiny tunnel.
import { TILE, waterAt } from './level.js';
import { REGROW } from './config.js';
import { ITEMS } from './inventory.js';
import { boxOf } from './physics.js';
import { burst } from './effects.js';
import { takenKey, isTaken, take, regrow } from './progress.js';
import { onScreen } from './view.js';

const SIZE = 26;
// Which kinds glow, and in what colour. They're drawn again over the water, the dark of the deep sea
// and the tall grass, so they shine through (a truffle's golden flecks show it in the grass).
const GLOW = {
  glowcap: '120, 255, 225', starCoral: '255, 190, 110', stormOrchid: '200, 160, 255', seaGrapes: '150, 255, 180',
  giantTruffle: '255, 215, 120', caveAmber: '255, 180, 60',
  fireOpal: '255, 120, 60', moonsilver: '170, 215, 255', runeStone: '120, 220, 255', caveSilk: '235, 235, 255',
  lanternKelp: '255, 220, 110', ghostLily: '180, 205, 255', blackPearl: '170, 130, 255', leviathanScale: '80, 240, 210',
  cloudglass: '180, 225, 255', sunfireLily: '255, 150, 60', starShard: '255, 236, 160',
  goldenSap: '255, 200, 90', skyberry: '150, 160, 255', heartwood: '255, 160, 90', thunderPlume: '160, 200, 255', simurghFeather: '255, 220, 130',
};
// Rarer kinds twinkle more, so they catch the eye.
const SPARKLE = { common: 0.25, uncommon: 0.5, rare: 1, legendary: 1.3 };

// Each icon (an SVG) drawn once into a small canvas, then copied into the world each frame.
const pictures = {};
export function itemPicture(kind) {
  if (kind in pictures) return pictures[kind];
  pictures[kind] = null; // until it's loaded
  const svg = ITEMS[kind].icon.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" ');
  const img = new Image();
  img.onload = () => {
    const c = document.createElement('canvas');
    c.width = c.height = 64;
    c.getContext('2d').drawImage(img, 0, 0, 64, 64);
    pictures[kind] = c;
  };
  img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  return null;
}

let finds = [];
const findsByMap = new Map();

const waitFor = (f) => REGROW[ITEMS[f.kind].tier];

export function setupForage(mapId, level) {
  if (!findsByMap.has(mapId)) {
    findsByMap.set(mapId, (level.forage ?? []).map(([c, r, kind, size = 1], i) => {
      if (!ITEMS[kind]) throw new Error(`forage: unknown kind '${kind}'`);
      const key = takenKey(mapId, kind, c, r);
      return { x: c * TILE, y: r * TILE, kind, s: SIZE * size, phase: i * 1.7, key, get taken() { return isTaken(key); }, wet: false };
    }));
  }
  finds = findsByMap.get(mapId);
  for (const f of finds) regrow(f.key, waitFor(f));
  for (const f of finds) f.wet = !!waterAt(f.x, f.y - 4);
  for (const f of finds) itemPicture(f.kind);
}

// Returns the finds picked this frame, as { kind: how many }, or null.
export function updateForage(p) {
  if (!finds.length) return null;
  const b = boxOf(p);
  let got = null;
  for (const f of finds) {
    if (f.taken) {
      if (!onScreen(f.x, f.y, f.s + 40, f.s + 40)) regrow(f.key, waitFor(f));
      continue;
    }
    const r = f.s * 0.4, cy = f.y - f.s / 2;
    if (f.x + r > b.x && f.x - r < b.x + b.w && cy + r > b.y && cy - r < b.y + b.h) {
      take(f.key);
      (got ??= {})[f.kind] = (got[f.kind] ?? 0) + 1;
      burst(f.x, cy, `rgb(${ITEMS[f.kind].color})`, 12);
    }
  }
  return got;
}

export function drawForage(ctx, time) {
  for (const f of finds) {
    if (f.taken || !onScreen(f.x, f.y, f.s, f.s + 20)) continue;
    drawFind(ctx, f, time);
  }
}

function drawFind(ctx, f, time) {
  const pic = pictures[f.kind];
  if (!pic) { itemPicture(f.kind); return; }
  // A gentle sway from the foot: slow under water, a light breeze on land.
  const sway = f.wet ? Math.sin(time * 1.3 + f.phase) * 0.12 : Math.sin(time * 2 + f.phase) * 0.04;
  ctx.save();
  ctx.translate(f.x, f.y);
  ctx.rotate(sway);
  ctx.drawImage(pic, -f.s / 2, -f.s, f.s, f.s);
  ctx.restore();
}

// Drawn over the water and the dark of the deep: the glow of the kinds that glow, and a twinkle over
// every find now and then (more often the rarer it is), so you spot them.
export function drawForageLights(ctx, time) {
  for (const f of finds) {
    if (f.taken || !onScreen(f.x, f.y, f.s + 40, f.s + 40)) continue;
    const cy = f.y - f.s / 2;
    const glow = GLOW[f.kind];
    if (glow) {
      const a = 0.3 + 0.12 * Math.sin(time * 2.2 + f.phase), r = f.s * 1.2;
      const g = ctx.createRadialGradient(f.x, cy, 2, f.x, cy, r);
      g.addColorStop(0, `rgba(${glow}, ${a})`);
      g.addColorStop(1, `rgba(${glow}, 0)`);
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(f.x, cy, r, 0, Math.PI * 2); ctx.fill();
    }
    // Glowing kinds shine through whatever is in front; plants under water show through it, a little dimmed.
    if (glow || f.wet) {
      ctx.globalAlpha = glow ? 1 : 0.7;
      drawFind(ctx, f, time);
      ctx.globalAlpha = 1;
    }
    // The twinkle: a little four-pointed star that flares and fades over the top of the find.
    const every = 3.2 - 1.6 * (SPARKLE[ITEMS[f.kind].tier] ?? 0.25);
    const t = (time + f.phase) % every;
    if (t > 0.5) continue;
    const k = Math.sin((t / 0.5) * Math.PI), sx = f.x + f.s * 0.22, sy = f.y - f.s * 0.8, len = 3 + 5 * k;
    ctx.fillStyle = `rgba(255, 255, 240, ${0.9 * k})`;
    ctx.beginPath();
    ctx.moveTo(sx, sy - len); ctx.lineTo(sx + 1.4, sy - 1.4); ctx.lineTo(sx + len, sy); ctx.lineTo(sx + 1.4, sy + 1.4);
    ctx.lineTo(sx, sy + len); ctx.lineTo(sx - 1.4, sy + 1.4); ctx.lineTo(sx - len, sy); ctx.lineTo(sx - 1.4, sy - 1.4);
    ctx.fill();
  }
}
