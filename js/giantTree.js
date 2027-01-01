// The great tree at the west edge of the world, and who lives in it: the city of the bough folk in its lower crown, and
// the court of the simurgh at its top. The way up is laid out in levels/meadow/ (greatTrunk, boughCity, highBoughs,
// westCrown, courtTerrace, simurghCourt), with everything here under `giantTree`; the tree itself is painted in treeArt.js.
//
// Nothing hunts you in the city or the court: main.js hides you from everything while inTreeHaven() is true.
// The falling leaves that carry you down are exits in those files (kind 'leaves'), drawn here. The bough folk's trader and the simurgh
// herself are traders (traders.js), drawn here too.
import { TILE, setFarBackdrop, setTreePainter } from './level.js';
import { onScreen, view } from './view.js';
import { stamp } from './sprites.js';
import { exits } from './landmarks.js';
import { setTreeShape, drawTree, drawFarTree } from './treeArt.js';

const TAU = Math.PI * 2;
const WOOD = '#6e4f38', WOOD_DARK = '#46322a', WOOD_LIGHT = '#94704c', LEAF = '#3f8a57', LEAF_LIGHT = '#74b866', LEAF_DARK = '#22543f', WARM = '255, 206, 120', LAMP = '#ffe2a0';
const GOLD = '#d8a03c', GOLD_LIGHT = '#ffe08c', TURQUOISE = '#2f9c98', TURQUOISE_LIGHT = '#6fd8cc', LAPIS = '#2c4a8c', IVORY = '#f4ead0';

// What you're told the first time you come to each part of it.
const NOTES = {
  rootwood: 'The rootwood. The great tree goes up into the clouds here: only a High jump or wings will get you onto its boughs',
  greatTrunk: 'The great trunk. Mind what grows on the boughs, and what only looks like bark',
  highBoughs: 'The high boughs, over the city. The court of the simurgh is further up',
  hollow: 'The storm hollow, where the thunder eagles keep watch. The way to the court is out through the leaves in the west, and up',
  westCrown: 'The west crown. A frog could climb these boughs all the way to the court, leap by leap',
  gulf: 'The storm gulf, right under the court. Nothing to rest on, and the thunder eagles don\'t like wings',
};
const HAVENS = {
  city: ['The city of the bough folk. You\'re safe here', 'The city of the bough folk'],
  terrace: ['The terrace of the court. You\'re safe here: the simurgh is in the east', 'The terrace of the court'],
  court: ['The court of the simurgh. Nothing hunts here', 'The court of the simurgh'],
};

let havens = [], areas = [], here = null, east = 0; // east: the tree's east edge
let buildings = [], lanterns = [], folk = [], birds = [], nests = [];
const told = new Set();

export function setupGiantTree(level) {
  const G = level.giantTree;
  const box = ([c, w, top, bottom, name]) => ({ name, x: c * TILE, y: top * TILE, w: w * TILE, h: (bottom - top) * TILE });
  havens = (G?.havens ?? []).map(box);
  areas = [];
  here = null;
  for (const g of G ? level.regions : []) {
    if (!NOTES[g.id]) continue;
    areas.push({ name: g.id, x: g.c * TILE, y: g.r * TILE, w: g.w * TILE, h: g.h * TILE });
    if (g.id === 'highBoughs') areas.unshift({ name: 'hollow', x: g.c * TILE, y: g.r * TILE, w: g.w * TILE, h: 22 * TILE });
    if (g.id === 'westCrown') areas.unshift({ name: 'gulf', x: (g.c + 67) * TILE, y: g.r * TILE, w: 44 * TILE, h: 95 * TILE });
  }
  buildings = (G?.buildings ?? []).map(([c, r, kind, size = 1], i) => {
    if (!KINDS[kind]) throw new Error(`giantTree: unknown building '${kind}'`);
    return { x: c * TILE, y: r * TILE, kind, size, seed: i * 1.7 };
  });
  lanterns = (G?.lanterns ?? []).map(([c, r], i) => ({ x: c * TILE, y: r * TILE, len: 14 + (i * 7) % 18, seed: i * 2.3 }));
  nests = (G?.nests ?? []).map(([c, r, kind]) => ({ x: c * TILE, y: r * TILE, kind }));
  birds = (G?.birds ?? []).map(([c, r, look], i) => ({ x: c * TILE, y: r * TILE, look, dir: i % 2 ? 1 : -1, seed: i * 1.9 }));
  folk = (G?.folk ?? []).map(([c, r, range], i) => ({ x: c * TILE, home: c * TILE, y: r * TILE, range: range * TILE, dir: i % 2 ? 1 : -1, speed: 20 + (i * 7) % 15,
    pause: (i * 0.7) % 3, step: 0, ...FOLK[i % FOLK.length], size: 1 + ((i * 3) % 4) * 0.06 }));
  const at = (list) => list.map(([c, r, w]) => [c * TILE, r * TILE, w * TILE]).sort((a, b) => a[1] - b[1]);
  east = Math.max(0, ...areas.map((a) => a.x + a.w));
  setTreeShape({ trunks: [at(G?.limb ?? []), at(G?.trunk ?? [])], boughs: (G?.boughs ?? []).map(([c, r, dc, dr, w]) => ({ x: c * TILE, y: r * TILE, dx: dc * TILE, dy: dr * TILE, w: w * TILE })) },
    east);
  setTreePainter(G ? drawTree : null);
  setFarBackdrop(G ? drawFarTree : null);
}

const inside = (a, p, m = 0) => p.x > a.x + m && p.x < a.x + a.w - m && p.y > a.y + m && p.y < a.y + a.h - m;
export const inTreeHaven = (p) => havens.some((a) => p.x > a.x && p.x < a.x + a.w && p.y > a.y && p.y < a.y + a.h + 4);

// A message when you come into the city or the court, and the first time in each other part; otherwise null.
export function giantTreeNote(p) {
  if (!areas.length) return null;
  const haven = havens.find((a) => p.x > a.x && p.x < a.x + a.w && p.y > a.y && p.y <= a.y + a.h);
  const at = haven ?? areas.find((a) => inside(a, p, 2 * TILE));
  if (!at || at === here) return null; // on a border, nothing changes
  here = at;
  const first = !told.has(at.name);
  told.add(at.name);
  return haven ? HAVENS[at.name][first ? 0 : 1] : first ? NOTES[at.name] : null;
}

export function updateGiantTree(dt) {
  for (const v of folk) {
    if (v.pause > 0) { v.pause -= dt; continue; }
    v.x += v.dir * v.speed * dt;
    v.step += dt * v.speed * 0.25;
    const off = v.x - v.home;
    if (Math.abs(off) > v.range) { v.x = v.home + Math.sign(off) * v.range; v.dir = -Math.sign(off); v.pause = 1.5 + Math.random() * 3; }
    else if (Math.random() < dt * 0.15) { v.pause = 1 + Math.random() * 2; if (Math.random() < 0.5) v.dir = -v.dir; }
  }
}

// ---- Small tools ----

const rect = (ctx, color, x, y, w, h) => { ctx.fillStyle = color; ctx.fillRect(x, y, w, h); };
const disc = (ctx, color, x, y, r) => { ctx.fillStyle = color; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); };
const oval = (ctx, color, x, y, w, h, turn = 0) => { ctx.fillStyle = color; ctx.beginPath(); ctx.ellipse(x, y, w, h, turn, 0, TAU); ctx.fill(); };
const poly = (ctx, color, ...pts) => { ctx.fillStyle = color; ctx.beginPath(); pts.forEach(([x, y], i) => ctx[i ? 'lineTo' : 'moveTo'](x, y)); ctx.fill(); };
// A pointed arch standing on (x, y).
const arch = (ctx, color, x, y, w, h) => {
  ctx.fillStyle = color; ctx.beginPath(); ctx.moveTo(x - w / 2, y); ctx.lineTo(x - w / 2, y - h * 0.52);
  ctx.quadraticCurveTo(x - w * 0.48, y - h * 0.82, x, y - h); ctx.quadraticCurveTo(x + w * 0.48, y - h * 0.82, x + w / 2, y - h * 0.52); ctx.lineTo(x + w / 2, y); ctx.fill();
};
function halo(ctx, x, y, r, rgb, a) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, `rgba(${rgb}, ${a})`); g.addColorStop(1, `rgba(${rgb}, 0)`);
  ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
}
const leafAt = (ctx, color, x, y, l, turn) => oval(ctx, color, x, y, l, l * 0.42, turn);
// Overlapping leaves laid like tiles along a roof, from (x0, y0) to (x1, y1).
function thatch(ctx, x0, y0, x1, y1, n, len, turn) {
  for (let i = 0; i < n; i++) { const t = n > 1 ? i / (n - 1) : 0; leafAt(ctx, i % 2 ? LEAF : LEAF_LIGHT, x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, len, turn); }
}

// ---- The city's buildings, and the court's ----

// Each kind: box(size) is how far it reaches [left, top, width, height] round the spot it stands on (or hangs from),
// draw(ctx, size) paints it round (0, 0), once (see sprites.js); lights(ctx, b, time) is what moves on it.
const window_ = (ctx, x, y, r) => { disc(ctx, WOOD_DARK, x, y, r + 3); disc(ctx, LAMP, x, y, r); rect(ctx, WOOD_DARK, x - 1, y - r, 2, r * 2); rect(ctx, WOOD_DARK, x - r, y - 1, r * 2, 2); };
const KINDS = {
  hut: { // a round house woven of branches, under a roof of leaves
    box: (s) => [-62 * s, -112 * s, 124 * s, 114 * s],
    draw(ctx, s) {
      ctx.scale(s, s);
      ctx.fillStyle = WOOD; ctx.beginPath(); ctx.moveTo(-38, 0); ctx.quadraticCurveTo(-48, -32, -36, -56); ctx.lineTo(36, -56); ctx.quadraticCurveTo(48, -32, 38, 0); ctx.fill();
      ctx.strokeStyle = WOOD_LIGHT; ctx.lineWidth = 2; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(-43, -8 - i * 11); ctx.quadraticCurveTo(0, -2 - i * 11, 43, -8 - i * 11); ctx.stroke(); }
      ctx.strokeStyle = WOOD_DARK; for (let i = -3; i <= 3; i++) { ctx.beginPath(); ctx.moveTo(i * 11, 0); ctx.quadraticCurveTo(i * 13.5, -30, i * 10.5, -56); ctx.stroke(); }
      arch(ctx, WOOD_DARK, -8, 0, 31, 44); arch(ctx, '#7a3f2c', -8, 0, 24, 38); disc(ctx, GOLD, 0, -17, 2);
      window_(ctx, 25, -31, 7);
      poly(ctx, LEAF_DARK, [-58, -50], [0, -108], [58, -50], [0, -40]);
      for (let i = 0; i < 4; i++) { const y = -54 - i * 13, w = 50 - i * 12; thatch(ctx, -w, y, 0, y + 5, 6 - i, 13, 0.7); thatch(ctx, w, y, 0, y + 5, 6 - i, 13, -0.7); }
      disc(ctx, GOLD, 0, -108, 3.5);
    },
    lights: (ctx, b, time) => halo(ctx, b.x + 25 * b.size, b.y - 31 * b.size, 26 * b.size, WARM, 0.32 + 0.06 * Math.sin(time * 2 + b.seed)),
  },
  tall: { // a slender house two floors high, with a balcony and an upturned roof
    box: (s) => [-56 * s, -178 * s, 112 * s, 180 * s],
    draw(ctx, s) {
      ctx.scale(s, s);
      poly(ctx, WOOD, [-27, 0], [-23, -128], [23, -128], [27, 0]);
      for (let i = -2; i <= 2; i++) rect(ctx, i % 2 ? WOOD_LIGHT : WOOD_DARK, i * 10 - 1, -126, 2, 126);
      arch(ctx, WOOD_DARK, 0, 0, 30, 46); arch(ctx, '#35614a', 0, 0, 23, 40); disc(ctx, GOLD, 7, -17, 2);
      rect(ctx, WOOD_DARK, -42, -70, 84, 5); rect(ctx, WOOD_LIGHT, -42, -72, 84, 3); // the balcony
      for (let i = -4; i <= 4; i++) rect(ctx, WOOD_LIGHT, i * 10 - 1, -84, 2, 12);
      rect(ctx, WOOD_LIGHT, -42, -86, 84, 2.5);
      arch(ctx, WOOD_DARK, 0, -72, 24, 40); arch(ctx, LAMP, 0, -72, 17, 34); rect(ctx, WOOD_DARK, -1, -104, 2, 32);
      for (const [y, w, h] of [[-120, 50, 30], [-140, 34, 34]]) { // two roofs, their eaves turned up
        ctx.fillStyle = LEAF_DARK; ctx.beginPath(); ctx.moveTo(-w - 4, y - 4); ctx.quadraticCurveTo(-w * 0.6, y - 4, 0, y - h - 4); ctx.quadraticCurveTo(w * 0.6, y - 4, w + 4, y - 4); ctx.quadraticCurveTo(0, y + 12, -w - 4, y - 4); ctx.fill();
        for (let i = 0; i < 2; i++) { thatch(ctx, -w + 5 + i * 10, y - 3 - i * 8, -3, y + 1 - i * 10, 5 - i, 11, 0.5); thatch(ctx, w - 5 - i * 10, y - 3 - i * 8, 3, y + 1 - i * 10, 5 - i, 11, -0.5); }
      }
      disc(ctx, GOLD, 0, -174, 3.5);
    },
    lights: (ctx, b, time) => halo(ctx, b.x, b.y - 90 * b.size, 34 * b.size, WARM, 0.32 + 0.06 * Math.sin(time * 1.7 + b.seed)),
  },
  pod: { // a house like a seed, hanging on ropes
    box: (s) => [-46 * s, -2 * s, 92 * s, 140 * s],
    draw(ctx, s) {
      ctx.scale(s, s);
      ctx.strokeStyle = '#b89868'; ctx.lineWidth = 3; for (const dx of [-7, 0, 7]) { ctx.beginPath(); ctx.moveTo(dx * 0.4, -2); ctx.lineTo(dx, 36); ctx.stroke(); }
      ctx.fillStyle = WOOD; ctx.beginPath(); ctx.moveTo(0, 28); ctx.bezierCurveTo(48, 44, 50, 108, 0, 134); ctx.bezierCurveTo(-50, 108, -48, 44, 0, 28); ctx.fill();
      ctx.strokeStyle = WOOD_LIGHT; ctx.lineWidth = 2; for (let i = 0; i < 5; i++) { const w = 28 + Math.sin((i + 1) * 0.6) * 9; ctx.beginPath(); ctx.moveTo(-w, 58 + i * 13); ctx.quadraticCurveTo(0, 68 + i * 13, w, 58 + i * 13); ctx.stroke(); }
      disc(ctx, WOOD_DARK, 0, 84, 17); disc(ctx, '#2a1c1a', 0, 84, 14); arch(ctx, LAMP, 0, 96, 17, 24);
      rect(ctx, WOOD_LIGHT, -17, 101, 34, 3.5);
      for (let i = 0; i < 3; i++) { thatch(ctx, -34 + i * 9, 56 - i * 9, -3, 52 - i * 10, 4 - i, 13, 0.6); thatch(ctx, 34 - i * 9, 56 - i * 9, 3, 52 - i * 10, 4 - i, 13, -0.6); }
      ctx.strokeStyle = LEAF_DARK; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(0, 130); ctx.lineTo(0, 138); ctx.stroke();
    },
    lights: (ctx, b, time) => halo(ctx, b.x, b.y + 86 * b.size, 34 * b.size, WARM, 0.3 + 0.07 * Math.sin(time * 2.1 + b.seed)),
  },
  hall: { // the hall of the elders, cut into the trunk itself
    box: (s) => [-190 * s, -330 * s, 380 * s, 332 * s],
    draw(ctx, s) {
      ctx.scale(s, s);
      arch(ctx, WOOD_DARK, 0, 0, 250, 300); arch(ctx, WOOD_LIGHT, 0, 0, 236, 288); arch(ctx, '#2c1e1c', 0, 0, 212, 268);
      for (let i = 0; i < 9; i++) { const a = Math.PI * (0.08 + i * 0.105); leafAt(ctx, i % 2 ? GOLD : LEAF_LIGHT, -Math.cos(a) * 112, -136 - Math.sin(a) * 118, 14, Math.PI / 2 - a); }
      arch(ctx, '#d8963c', 0, -118, 150, 134); arch(ctx, LAMP, 0, -118, 138, 124); // a great window: a tree with a bird over it
      ctx.fillStyle = WOOD_DARK; ctx.beginPath(); ctx.moveTo(-9, -118); ctx.quadraticCurveTo(-3, -150, -4, -176); ctx.lineTo(4, -176); ctx.quadraticCurveTo(3, -150, 9, -118); ctx.fill();
      for (const [x, y, r] of [[0, -188, 21], [-26, -172, 15], [26, -172, 15]]) disc(ctx, LEAF, x, y, r);
      poly(ctx, '#b8443a', [-20, -222], [-3, -214], [0, -220], [3, -214], [20, -222], [4, -206], [0, -198], [-4, -206]);
      for (const d of [-1, 1]) { // two doors, a feather carved on each
        poly(ctx, WOOD, [d * 2, 0], [d * 2, -108], [d * 62, -108], [d * 62, 0]); poly(ctx, WOOD_LIGHT, [d * 7, -5], [d * 7, -102], [d * 57, -102], [d * 57, -5]);
        poly(ctx, WOOD, [d * 10, -8], [d * 10, -99], [d * 54, -99], [d * 54, -8]);
        ctx.strokeStyle = GOLD; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(d * 32, -14); ctx.lineTo(d * 32, -92); for (let i = 0; i < 6; i++) for (const q of [-1, 1]) { ctx.moveTo(d * 32, -22 - i * 11); ctx.lineTo(d * 32 + q * (13 - i), -32 - i * 11); } ctx.stroke();
        disc(ctx, GOLD_LIGHT, d * 8, -48, 4);
        rect(ctx, WOOD_DARK, d * 88 - 12, -112, 24, 112); rect(ctx, WOOD_LIGHT, d * 88 - 8, -112, 5, 112); rect(ctx, GOLD, d * 88 - 14, -118, 28, 7); rect(ctx, GOLD, d * 88 - 14, -6, 28, 6);
        for (const y of [-150, -206]) { arch(ctx, WOOD_DARK, d * 154, y + 34, 34, 54); arch(ctx, LAMP, d * 154, y + 32, 24, 44); rect(ctx, WOOD_DARK, d * 154 - 1, y - 12, 2, 44); }
      }
      disc(ctx, GOLD, 0, -302, 14); disc(ctx, GOLD_LIGHT, 0, -302, 9); for (let i = 0; i < 8; i++) leafAt(ctx, GOLD, Math.cos(i * TAU / 8) * 20, -302 + Math.sin(i * TAU / 8) * 20, 8, i * TAU / 8);
    },
    lights(ctx, b, time) { halo(ctx, b.x, b.y - 176, 130, WARM, 0.28 + 0.04 * Math.sin(time * 1.3)); for (const d of [-1, 1]) for (const y of [-150, -206]) halo(ctx, b.x + d * 154, b.y + y + 10, 32, WARM, 0.25); },
  },
  font: { // golden sap welling up into a carved bowl
    box: (s) => [-60 * s, -76 * s, 120 * s, 78 * s],
    draw(ctx, s) {
      ctx.scale(s, s);
      poly(ctx, WOOD_DARK, [-46, 0], [-54, -20], [54, -20], [46, 0]); poly(ctx, WOOD_LIGHT, [-50, -16], [-54, -22], [54, -22], [50, -16]); oval(ctx, '#f2b030', 0, -22, 48, 5); oval(ctx, '#ffe08c', -8, -23, 30, 2);
      poly(ctx, WOOD, [-7, -20], [-4, -54], [4, -54], [7, -20]); poly(ctx, WOOD_LIGHT, [-20, -58], [-13, -50], [13, -50], [20, -58]); oval(ctx, '#f2b030', 0, -58, 18, 3);
      leafAt(ctx, LEAF_LIGHT, -7, -65, 10, 0.8); leafAt(ctx, LEAF, 7, -65, 10, -0.8);
    },
    lights(ctx, b, time) {
      halo(ctx, b.x, b.y - 30 * b.size, 62 * b.size, '255, 190, 70', 0.3);
      for (const d of [-1, 1]) for (let i = 0; i < 4; i++) { const t = (time * 0.7 + i / 4) % 1; oval(ctx, '#ffc850', b.x + d * (17 + t * 6) * b.size, b.y - (57 - t * t * 34) * b.size, 1.8, 4.5); }
    },
  },
  totem: { // three birds, one on another
    box: () => [-44, -150, 88, 152],
    draw(ctx) {
      rect(ctx, WOOD_DARK, -17, -8, 34, 8);
      ['#7a4a34', '#6a5a38', '#7a4a34'].forEach((color, i) => {
        const y = -8 - i * 42; rect(ctx, color, -14, y - 42, 28, 42); rect(ctx, WOOD_DARK, -14, y - 42, 28, 3);
        for (const d of [-1, 1]) { disc(ctx, IVORY, d * 6.5, y - 27, 5); disc(ctx, '#241a18', d * 6.5, y - 27, 2.4); poly(ctx, i === 1 ? '#3f8a8a' : '#b8443a', [d * 14, y - 24], [d * 14, y - 8], [d * (26 + i * 4), y - 30]); }
        poly(ctx, GOLD, [-5, y - 21], [5, y - 21], [0, y - 8]);
      });
      for (const [d, l] of [[-0.5, 20], [0, 26], [0.5, 20]]) leafAt(ctx, d ? '#b8443a' : GOLD, Math.sin(d) * l * 0.6, -134 - Math.cos(d) * l * 0.35, l * 0.55, d - Math.PI / 2);
    },
  },
  garden: { // beds of flowers and berries (size: tiles)
    box: (s) => [-s * 16 - 8, -44, s * 32 + 16, 46],
    draw(ctx, s) {
      const w = s * 32; rect(ctx, WOOD_DARK, -w / 2, -10, w, 10); rect(ctx, WOOD_LIGHT, -w / 2, -12, w, 3);
      for (let i = 0; i < s * 4; i++) { const x = -w / 2 + 6 + i * 8, h = 9 + (i * 7) % 14; disc(ctx, i % 2 ? LEAF : LEAF_DARK, x, -12 - h * 0.4, 7); rect(ctx, LEAF_LIGHT, x - 0.7, -12 - h, 1.4, h); disc(ctx, ['#f28aa0', '#ffd85a', '#a8c4ff', '#ff9a5a'][i % 4], x, -13 - h, 3.2); disc(ctx, '#fff6d8', x, -13 - h, 1.1); }
    },
  },
  // The court of the simurgh.
  arch: { // the great arch over her nest, tiled in turquoise and gold
    box: () => [-270, -432, 540, 436],
    draw(ctx) {
      arch(ctx, WOOD, 0, 0, 500, 424); arch(ctx, GOLD, 0, 0, 470, 402); arch(ctx, TURQUOISE, 0, 0, 454, 388); arch(ctx, GOLD, 0, 0, 372, 330); arch(ctx, LAPIS, 0, 0, 360, 320);
      for (let i = 0; i < 25; i++) { // the frieze: flowers of gold all along the arch
        const t = i / 24, u = Math.abs(t - 0.5) * 2, x = (t < 0.5 ? -1 : 1) * (u > 0.45 ? 206 : 206 * (1 - (1 - u / 0.45) ** 1.6)), y = u > 0.45 ? -(1 - u) / 0.55 * 200 : -200 - (1 - u / 0.45) ** 0.75 * 158;
        for (let k = 0; k < 6; k++) leafAt(ctx, k % 2 ? GOLD_LIGHT : IVORY, x + Math.cos(k * TAU / 6) * 6, y + Math.sin(k * TAU / 6) * 6, 5, k * TAU / 6); disc(ctx, '#b8443a', x, y, 2.6);
      }
      ctx.save(); // inside it: a star of many points on lapis, and rows of little arches
      ctx.translate(0, -186); for (let i = 0; i < 16; i++) { ctx.rotate(TAU / 16); poly(ctx, i % 2 ? '#3a62ac' : '#35589c', [0, 0], [-17, -92], [0, -126], [17, -92]); ctx.strokeStyle = GOLD; ctx.lineWidth = 1.4; ctx.stroke(); }
      disc(ctx, GOLD, 0, 0, 44); disc(ctx, '#f8dc94', 0, 0, 38); ctx.restore();
      for (let i = -4; i <= 4; i++) { arch(ctx, GOLD, i * 38, 0, 34, 66); arch(ctx, i % 2 ? TURQUOISE : '#24407c', i * 38, 0, 27, 58); }
      for (const d of [-1, 1]) { rect(ctx, IVORY, d * 238 - 20, -224, 40, 224); rect(ctx, TURQUOISE, d * 238 - 14, -214, 28, 208); for (let i = 0; i < 7; i++) poly(ctx, i % 2 ? GOLD : IVORY, [d * 238, -206 + i * 29], [d * 238 + 11, -192 + i * 29], [d * 238, -178 + i * 29], [d * 238 - 11, -192 + i * 29]); rect(ctx, GOLD, d * 238 - 25, -234, 50, 10); oval(ctx, TURQUOISE, d * 238, -248, 18, 17); poly(ctx, GOLD, [d * 238 - 3, -262], [d * 238 + 3, -262], [d * 238, -282]); }
    },
    lights(ctx, b, time) { halo(ctx, b.x, b.y - 186, 210, '255, 226, 150', 0.3 + 0.05 * Math.sin(time * 0.9)); },
  },
  column: { // a living column, inlaid with turquoise (size: height in tiles)
    box: (h) => [-46, -h * 32, 92, h * 32 + 2],
    draw(ctx, h) {
      const H = h * 32; poly(ctx, IVORY, [-15, 0], [-11, -H + 46], [11, -H + 46], [15, 0]); poly(ctx, '#d2bd8c', [6, 0], [4, -H + 46], [11, -H + 46], [15, 0]);
      ctx.strokeStyle = TURQUOISE; ctx.lineWidth = 4; for (let y = -26; y > -H + 60; y -= 28) { ctx.beginPath(); ctx.moveTo(-13, y); ctx.lineTo(13, y - 18); ctx.stroke(); }
      rect(ctx, GOLD, -21, -14, 42, 14); rect(ctx, GOLD_LIGHT, -21, -14, 42, 3); rect(ctx, GOLD, -16, -H + 42, 32, 8);
      for (let i = 0; i < 3; i++) { const w = 18 + i * 12, y = -H + 34 - i * 13; for (let k = -1.5 - i * 0.5; k <= 1.5 + i * 0.5; k++) arch(ctx, Math.round(k * 2 + i) % 4 ? TURQUOISE : GOLD, k * (w * 2 / (4 + i)), y + 13, w * 2 / (4 + i), 17); }
    },
  },
  basin: { // a pool of light, for the birds to bathe in
    box: () => [-62, -40, 124, 42],
    draw(ctx) { poly(ctx, IVORY, [-46, 0], [-58, -18], [58, -18], [46, 0]); rect(ctx, TURQUOISE, -50, -12, 100, 5); rect(ctx, GOLD, -60, -21, 120, 4); oval(ctx, '#a8f0e8', 0, -21, 52, 4.5); },
    lights(ctx, b, time) { halo(ctx, b.x, b.y - 26, 64, '170, 245, 235', 0.35); for (let i = 0; i < 5; i++) { const t = (time * 0.3 + i / 5) % 1; disc(ctx, `rgba(230, 255, 250, ${0.9 * (1 - t)})`, b.x + Math.sin(i * 2.4 + time) * 26, b.y - 24 - t * 46, 1.8); } },
  },
  roses: { // a hedge of roses (size: tiles)
    box: (s) => [-s * 16 - 12, -48, s * 32 + 24, 50],
    draw(ctx, s) { for (let i = 0; i < s * 4; i++) { const x = -s * 16 + 5 + i * 8, h = 16 + (i * 11) % 15; disc(ctx, i % 2 ? LEAF_DARK : LEAF, x, -h * 0.6, 11); } for (let i = 0; i < s * 4; i++) { const x = -s * 16 + 4 + i * 8, h = 12 + (i * 11) % 22; disc(ctx, i % 3 ? '#d8445a' : '#f4a8a8', x, -h, 4.6); disc(ctx, i % 3 ? '#f07a88' : '#fff0e4', x - 0.6, -h - 0.8, 2); } },
  },
};

// ---- Who lives here ----

const FOLK = [
  { robe: '#4f7f45', sash: '#e0b050', crest: '#b8443a', skin: '#c8956c' }, { robe: '#a8623a', sash: '#ffe2a0', crest: '#3f8a8a', skin: '#8a5a40' }, { robe: '#3f6a7a', sash: '#d8a03c', crest: '#ffd85a', skin: '#d8ac84' },
  { robe: '#7a5a8a', sash: '#a8d88c', crest: '#e08a3c', skin: '#a87450' }, { robe: '#8a8438', sash: '#b8443a', crest: '#6fd8cc', skin: '#7a4e38' },
];
// One of the bough folk: a robe, a shawl of feathers like folded wings, and a crest of feathers in their hair.
export function drawBoughFolk(ctx, v, time) {
  const walking = !(v.pause > 0), swing = walking ? Math.sin(v.step) * 3 : 0, bob = walking ? Math.abs(Math.sin(v.step)) : Math.sin(time * 2 + v.home) * 0.4;
  ctx.save(); ctx.translate(v.x, v.y); ctx.scale(v.dir * (v.size ?? 1), v.size ?? 1);
  rect(ctx, '#3a2a22', -4 + swing, -6, 3, 6); rect(ctx, '#3a2a22', 1 - swing, -6, 3, 6);
  poly(ctx, v.robe, [-8, -5], [-5, -23 - bob], [5, -23 - bob], [8, -5]); rect(ctx, v.sash, -6, -14 - bob, 12, 2.4);
  for (let i = 0; i < 4; i++) leafAt(ctx, i % 2 ? v.crest : v.sash, -5 - i * 1.4, -20 + i * 4 - bob, 6.5, 1.1 + i * 0.12); // the shawl
  disc(ctx, v.skin, 1, -28 - bob, 5.4); disc(ctx, '#2c1e1a', -0.8, -30 - bob, 5.2); disc(ctx, v.skin, 2.2, -27.6 - bob, 4.2);
  rect(ctx, '#1c1412', 3.6, -28.6 - bob, 1.5, 1.8);
  for (let i = 0; i < 3; i++) leafAt(ctx, i === 1 ? v.crest : v.sash, -3 - i * 2.2, -36 + i * 2.6 - bob, 5.5, 0.9 - i * 0.35);
  ctx.restore();
}

// Their trader's stall: a counter under a great leaf, with jars of sap, a basket of skyberries and plumes on a string.
export function drawBoughStall(ctx, t, time) {
  const { x, y } = t;
  rect(ctx, WOOD, x - 42, y - 64, 5, 64); rect(ctx, WOOD, x + 37, y - 64, 5, 64);
  ctx.fillStyle = LEAF_DARK; ctx.beginPath(); ctx.moveTo(x - 60, y - 52); ctx.quadraticCurveTo(x - 20, y - 98, x + 62, y - 60); ctx.quadraticCurveTo(x, y - 58, x - 60, y - 52); ctx.fill();
  ctx.fillStyle = LEAF; ctx.beginPath(); ctx.moveTo(x - 54, y - 55); ctx.quadraticCurveTo(x - 18, y - 90, x + 58, y - 61); ctx.quadraticCurveTo(x, y - 64, x - 54, y - 55); ctx.fill();
  ctx.strokeStyle = LEAF_LIGHT; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(x - 56, y - 54); ctx.quadraticCurveTo(x, y - 72, x + 60, y - 61); ctx.stroke();
  for (const [l, w] of [[-46, 28], [12, 34]]) { rect(ctx, WOOD, x + l, y - 20, w, 20); rect(ctx, WOOD_LIGHT, x + l - 2, y - 23, w + 4, 4); }
  for (let i = 0; i < 2; i++) { rect(ctx, '#f2b030', x - 42 + i * 12, y - 33, 8, 10); rect(ctx, '#ffe08c', x - 41 + i * 12, y - 31, 2, 7); rect(ctx, WOOD_DARK, x - 43 + i * 12, y - 36, 10, 3); }
  ctx.fillStyle = '#a8803a'; ctx.beginPath(); ctx.ellipse(x + 29, y - 26, 10, 5, 0, 0, Math.PI); ctx.fill(); for (let i = 0; i < 6; i++) disc(ctx, i % 2 ? '#7a8cf0' : '#5a68d8', x + 22 + i * 2.9, y - 28 - (i % 3), 2.7);
  for (let i = 0; i < 4; i++) leafAt(ctx, ['#c89058', '#e8d8b0', '#8ab8ff', '#c89058'][i], x - 24 + i * 15, y - 51 + Math.sin(time * 1.5 + i), 8, 1.4 + Math.sin(time * 1.2 + i) * 0.15);
}

const BIRDS = [
  { body: '#2f8a9c', wing: '#1f5f78', belly: '#f0a850', tail: 22, crest: '#ffd85a' }, { body: '#c8443a', wing: '#8a2a34', belly: '#ffd08a', tail: 26, crest: null },
  { body: '#f4ead8', wing: '#d8c4a0', belly: '#ffffff', tail: 12, crest: '#e08a5a' }, { body: '#5a9a4a', wing: '#356a3c', belly: '#ffe27a', tail: 24, crest: null }, { body: '#5a5ab8', wing: '#383a84', belly: '#b8d0ff', tail: 34, crest: '#8af0e0' },
];
function drawBird(ctx, b, time) {
  const K = BIRDS[b.look % BIRDS.length], look = Math.sin(time * 0.5 + b.seed), peck = Math.max(0, Math.sin(time * 0.8 + b.seed * 3) - 0.8) * 4;
  ctx.save(); ctx.translate(b.x, b.y); ctx.scale(b.dir * 1.15, 1.15);
  ctx.strokeStyle = '#a87a3c'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(-2, -6); ctx.lineTo(-2, 0); ctx.moveTo(2, -6); ctx.lineTo(2, 0); ctx.stroke();
  poly(ctx, K.wing, [-6, -12], [-10 - K.tail, 2 + K.tail * 0.2], [-6 - K.tail, 6 + K.tail * 0.2], [-2, -6]);
  oval(ctx, K.body, 0, -11, 10, 7, -0.35); oval(ctx, K.belly, 4, -9, 5.5, 4.4, -0.35); oval(ctx, K.wing, -3, -12, 8, 4.4, 0.25);
  ctx.save(); ctx.translate(7, -17); ctx.rotate(peck); ctx.scale(look > 0.75 ? -1 : 1, 1);
  disc(ctx, K.body, 0, -2, 5); poly(ctx, '#f0b040', [4, -4], [11, -1.5], [4, 0]); disc(ctx, '#1a1418', 1.6, -3, 1.2);
  if (K.crest) for (let i = 0; i < 3; i++) leafAt(ctx, K.crest, -3 - i * 1.5, -8 + i * 1.4, 4.5, 1 - i * 0.3);
  ctx.restore(); ctx.restore();
}

// The simurgh on her nest: a bird as big as a house, the colours of copper, turquoise and dusk, older than the tree.
// Her tail hangs down over the steps, and moves as if under water.
export function drawSimurghNest(ctx, t) {
  stamp(ctx, 'simurgh nest', t.x, t.y, [-140, -44, 280, 48], (c) => {
    for (let i = 0; i < 46; i++) { const a = i * 2.4, x = Math.cos(a) * (60 + (i * 13) % 62), y = -9 - ((i * 7) % 24); c.strokeStyle = [WOOD, GOLD, WOOD_LIGHT, WOOD_DARK][i % 4]; c.lineWidth = 3; c.beginPath(); c.moveTo(x - 24, y + (i % 7) - 3); c.quadraticCurveTo(x, y + 6, x + 24, y - (i % 5) + 2); c.stroke(); }
  });
}
export function drawSimurgh(ctx, t, time) {
  const breath = Math.sin(time * 1.1), d = t.dir, sway = (i) => Math.sin(time * 0.7 + i * 0.6);
  halo(ctx, t.x, t.y - 118, 170, '255, 220, 140', 0.3 + 0.05 * breath);
  ctx.save(); ctx.translate(t.x, t.y - 18);
  ctx.lineCap = 'round';
  for (let i = 0; i < 7; i++) { // tail feathers, each ending in an eye
    const side = i - 3, x1 = side * 34 + (side < 0 ? -58 : 58) * (side === 0 ? 0 : 1), y1 = 8 + Math.abs(side) * 3, cx = side * 40, cy = -64 + Math.abs(side) * 6;
    const ex = x1 + sway(i) * 7, ey = y1;
    for (const [w, color] of [[9, ['#a8482c', '#1f6f7c', '#c87a30'][i % 3]], [3, GOLD_LIGHT]]) { ctx.strokeStyle = color; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(side * 5, -34); ctx.quadraticCurveTo(cx, cy, ex, ey); ctx.stroke(); }
    oval(ctx, '#a8482c', ex, ey, 14, 10, side * 0.3); oval(ctx, GOLD_LIGHT, ex, ey, 10.5, 7.5, side * 0.3); oval(ctx, TURQUOISE, ex, ey, 7, 5.4, side * 0.3); disc(ctx, LAPIS, ex, ey, 3);
  }
  ctx.scale(d, 1);
  const wing = (dx, colors) => { // folded wings: three rows of long feathers
    colors.forEach((color, row) => { for (let i = 0; i < 7 - row; i++) { const a = 0.75 + i * 0.12 + row * 0.05; ctx.save(); ctx.translate(dx - 6 + row * 6, -92 + row * 4 - breath); ctx.rotate(a); leafAt(ctx, i % 2 ? color[0] : color[1], -(56 - row * 15) * 0.9, 6, 48 - row * 13, 0); ctx.restore(); } });
  };
  ctx.save(); ctx.scale(-1, 1); wing(2, [['#7a3424', '#8a3e28'], ['#1a5a68', '#1f6876'], ['#a86a28', '#b87a30']]); ctx.restore();
  ctx.fillStyle = '#b4552f'; ctx.beginPath(); ctx.ellipse(0, -62, 44, 55 + breath, 0, 0, TAU); ctx.fill();
  for (let r = 0; r < 6; r++) for (let i = -3; i <= 3; i++) { // her breast, all in little feathers
    const x = i * 10.5 + (r % 2 ? 5 : 0), y = -96 + r * 14; if ((x / 38) ** 2 + ((y + 62) / 50) ** 2 > 1) continue;
    ctx.fillStyle = [GOLD_LIGHT, '#f0b45c', '#e08c48', '#c8683a', '#2f9c98', '#24788a'][r]; ctx.beginPath(); ctx.arc(x, y, 8, -0.2, Math.PI + 0.2); ctx.fill();
  }
  wing(-20, [['#93402a', '#a8482c'], ['#24788a', '#2f9c98'], ['#c88a34', '#e0a848']]);
  const nod = Math.sin(time * 0.45) * 0.05; // her neck and head
  ctx.save(); ctx.translate(6, -100 - breath); ctx.rotate(nod);
  ctx.strokeStyle = '#b4552f'; ctx.lineWidth = 27; ctx.beginPath(); ctx.moveTo(-2, 8); ctx.quadraticCurveTo(-6, -28, 10, -48); ctx.stroke();
  ctx.strokeStyle = '#2f9c98'; ctx.lineWidth = 15; ctx.beginPath(); ctx.moveTo(5, 6); ctx.quadraticCurveTo(1, -26, 13, -44); ctx.stroke();
  for (let i = 0; i < 4; i++) { ctx.strokeStyle = GOLD; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.arc(2, -6 - i * 9, 14 - i, 0.3, Math.PI - 0.3); ctx.stroke(); }
  for (let i = 0; i < 6; i++) { // her crest
    const a = -2.75 + i * 0.27 + sway(i) * 0.03, l = 40 + (i % 2) * 14; ctx.strokeStyle = i % 2 ? '#2f9c98' : '#c8583a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(10, -58); ctx.quadraticCurveTo(10 + Math.cos(a) * l * 0.6, -62 + Math.sin(a) * l * 0.8, 10 + Math.cos(a) * l, -58 + Math.sin(a) * l); ctx.stroke();
    disc(ctx, GOLD_LIGHT, 10 + Math.cos(a) * l, -58 + Math.sin(a) * l, 4); disc(ctx, LAPIS, 10 + Math.cos(a) * l, -58 + Math.sin(a) * l, 1.9);
  }
  oval(ctx, '#c8683a', 16, -54, 20, 16, 0.1); oval(ctx, '#f0c878', 21, -48, 13, 9, 0.2);
  ctx.fillStyle = '#e8b040'; ctx.beginPath(); ctx.moveTo(29, -61); ctx.quadraticCurveTo(48, -60, 50, -43); ctx.quadraticCurveTo(40, -48, 29, -46); ctx.fill();
  const blink = Math.sin(time * 0.9) > 0.985; // a calm eye, painted round with dark
  poly(ctx, '#2a1a20', [12, -60], [22, -66], [33, -58], [22, -54]); if (!blink) { disc(ctx, '#ffe27a', 23, -60, 4.6); disc(ctx, '#1a1018', 24, -60, 2.4); disc(ctx, '#fff', 25, -61.4, 0.9); }
  disc(ctx, TURQUOISE_LIGHT, 13, -70, 4); disc(ctx, GOLD, 13, -70, 2);
  ctx.restore(); ctx.restore(); ctx.lineCap = 'butt';
}

// ---- Everything in it, in world coordinates, behind the player ----

export function drawGiantTree(ctx, time) {
  if (!areas.length || view.x > east) return;
  const court = havens.find((a) => a.name === 'court');
  if (court && view.y < court.y + court.h + 200) shafts(ctx, court, time);
  for (const n of nests) if (onScreen(n.x, n.y, 70, 60)) stamp(ctx, 'tree nest ' + n.kind, n.x, n.y, [-60, -26, 120, 84], n.kind === 'hornet' ? drawHornetNest : drawEyrie);
  for (const b of buildings) {
    const K = KINDS[b.kind], [l, t, w, h] = K.box(b.size);
    if (!onScreen(b.x + l + w / 2, b.y + t + h / 2, w / 2 + 40, h / 2 + 40)) continue;
    stamp(ctx, `tree-${b.kind}-${b.size}`, b.x, b.y, K.box(b.size), (c) => K.draw(c, b.size));
    K.lights?.(ctx, b, time);
  }
  for (const l of lanterns) if (onScreen(l.x, l.y, 50, 80)) drawLantern(ctx, l, time);
  for (const e of exits) if (e.kind === 'leaves' && onScreen(e.x + e.w / 2, e.y + e.h / 2, 100, e.h / 2 + 60)) drawLeafFall(ctx, e, time);
  for (const b of birds) if (onScreen(b.x, b.y, 50, 50)) drawBird(ctx, b, time);
  for (const v of folk) if (onScreen(v.x, v.y, 20, 60)) drawBoughFolk(ctx, v, time);
  drift(ctx, time);
}

// Sunlight falling through the dome of the court.
function shafts(ctx, a, time) {
  for (let i = 0; i < 9; i++) {
    const x = a.x + a.w * (0.24 + i * 0.066), y = a.y + 60, len = a.h - 60, glow = 0.13 + 0.05 * Math.sin(time * 0.4 + i * 1.9);
    if (!onScreen(x - 60, y + len / 2, 260, len / 2)) continue;
    const g = ctx.createLinearGradient(0, y, 0, y + len);
    g.addColorStop(0, 'rgba(255, 240, 180, 0)'); g.addColorStop(0.25, `rgba(255, 240, 180, ${glow})`); g.addColorStop(1, 'rgba(255, 240, 180, 0.02)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 30 + (i % 3) * 16, y); ctx.lineTo(x - 80 + (i % 3) * 30, y + len); ctx.lineTo(x - 170, y + len); ctx.fill();
  }
}

// Leaves always falling somewhere, and fireflies between them: laid out over the screen, but they move with the world.
const mod = (v, n) => ((v % n) + n) % n;
function drift(ctx, time) {
  const top = areas.reduce((m, a) => Math.min(m, a.y), Infinity), floor = Math.max(...areas.map((a) => a.y + a.h)), W = view.w + 80, H = view.h + 80;
  for (let i = 0; i < 16; i++) {
    const x = view.x - 40 + mod(i * 137.3 + Math.sin(time * 0.8 + i) * 22 - time * 9 - view.x, W), y = view.y - 40 + mod(i * 91.7 + time * (20 + (i % 4) * 7) - view.y, H);
    if (x > east - 60 || y < top + 40 * TILE || y > floor) continue; // none up in the court: its air is still. None in the caves
    leafAt(ctx, ['#86c874', '#c8b850', '#4a9a5c', '#d8904a'][i % 4], x, y, 4.5, time * 1.3 + i);
  }
  for (const a of havens) for (let i = 0; i < 14; i++) {
    const x = view.x - 40 + mod(i * 211.1 + Math.sin(time * 0.5 + i * 2) * 30 - view.x, W), y = view.y - 40 + mod(i * 77.3 + Math.cos(time * 0.4 + i) * 24 - view.y, H);
    if (x > a.x + 200 && x < a.x + a.w - 200 && y > a.y + 90 && y < a.y + a.h) disc(ctx, `rgba(255, 236, 150, ${0.3 + 0.5 * Math.max(0, Math.sin(time * 1.6 + i * 1.3))})`, x, y, 1.7);
  }
}

function drawLantern(ctx, l, time) {
  const a = Math.sin(time * 1.1 + l.seed) * 0.06;
  ctx.save(); ctx.translate(l.x, l.y - 2); ctx.rotate(a);
  rect(ctx, '#8a7048', -0.7, 0, 1.4, l.len);
  halo(ctx, 0, l.len + 9, 34, WARM, 0.34 + 0.05 * Math.sin(time * 3 + l.seed));
  oval(ctx, '#ffb84a', 0, l.len + 9, 7, 9); oval(ctx, '#fff0c0', 0, l.len + 10, 3.6, 5.4);
  leafAt(ctx, LEAF_DARK, -3.5, l.len + 1, 6, 0.6); leafAt(ctx, LEAF, 3.5, l.len + 1, 6, -0.6);
  ctx.restore();
}

// The way down: a column of leaves, always falling, round and round.
function drawLeafFall(ctx, e, time) {
  const x = e.x + e.w / 2, y = e.y + e.h, h = e.h + 30;
  const g = ctx.createLinearGradient(0, y - h, 0, y);
  g.addColorStop(0, 'rgba(200, 240, 150, 0)'); g.addColorStop(0.4, 'rgba(200, 240, 150, 0.2)'); g.addColorStop(1, 'rgba(220, 250, 170, 0.34)');
  ctx.fillStyle = g; ctx.fillRect(x - 38, y - h, 76, h);
  for (let i = 0; i < 26; i++) {
    const t = (time * 0.34 + i / 26) % 1, a = time * 2.2 + i * 2.4, fade = Math.min(1, t * 5, (1 - t) * 6);
    ctx.globalAlpha = Math.max(0, fade); leafAt(ctx, ['#a8dc7a', '#ffd86a', '#5cae62', '#f09a4a'][i % 4], x + Math.cos(a) * (18 + t * 18), y - h + t * h, 6, a);
  }
  ctx.globalAlpha = 1;
  ctx.strokeStyle = 'rgba(240, 255, 210, 0.75)'; ctx.lineWidth = 2; for (let i = 0; i < 2; i++) { ctx.beginPath(); ctx.ellipse(x, y - 4, 26 + i * 10, 5 + i * 2, 0, time * 2 + i, time * 2 + i + 4.2); ctx.stroke(); }
}

function drawEyrie(ctx) { // an eagles' nest of branches, a few plumes in it
  for (let i = 0; i < 30; i++) { const x = ((i * 37) % 84) - 42, y = -4 - ((i * 7) % 16); ctx.strokeStyle = [WOOD, WOOD_DARK, '#a8845c'][i % 3]; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.moveTo(x - 15, y + (i % 5) - 2); ctx.lineTo(x + 15, y - (i % 4) + 1); ctx.stroke(); }
  leafAt(ctx, '#e8d8b0', -20, -19, 9, -0.7); leafAt(ctx, '#8a5a34', 24, -18, 8, 0.6);
}
function drawHornetNest(ctx) { // a paper nest, hanging, with a dark hole
  ctx.fillStyle = '#b89a6a'; ctx.beginPath(); ctx.moveTo(-8, -2); ctx.bezierCurveTo(-34, 10, -28, 50, 0, 56); ctx.bezierCurveTo(28, 50, 34, 10, 8, -2); ctx.fill();
  ctx.strokeStyle = '#84683f'; ctx.lineWidth = 2.2; for (let i = 0; i < 6; i++) { const w = [14, 22, 25, 24, 20, 12][i]; ctx.beginPath(); ctx.moveTo(-w, 5 + i * 8); ctx.quadraticCurveTo(0, 12 + i * 8, w, 5 + i * 8); ctx.stroke(); }
  oval(ctx, '#d8bc88', -10, 20, 5, 9, 0.2); oval(ctx, '#2c1c14', 5, 38, 7, 6);
}
