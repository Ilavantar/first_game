// The giant wolves' land in the wolfwood: where it begins and ends, what you're told on the way in, and what stands in it
// (`wolfLands` in the level data: area, props). The wolves themselves are in giantWolves.js, the guard in wolfFolk.js.
import { TILE } from './level.js';
import { progress } from './progress.js';
import { onScreen } from './view.js';
import { stamp } from './sprites.js';
import { GLYPHS, traceGlyph } from './languages.js';

const TAU = Math.PI * 2;
let area = null, wood = null, road = null, props = [];
let here = null, toldWood = false, toldRoad = false;

export function setupWolfLands(level) {
  const L = level.wolfLands, region = (id) => { const g = level.regions?.find((x) => x.id === id); return g && { x: g.c * TILE, y: g.r * TILE, w: g.w * TILE, h: g.h * TILE }; };
  area = L?.area ? { x: L.area[0] * TILE, y: L.area[2] * TILE, w: L.area[1] * TILE, h: (L.area[3] - L.area[2]) * TILE } : null;
  wood = region('wolfwood'); road = region('rootways');
  here = null;
  props = (L?.props ?? []).map(([c, r, kind, size = 1], i) => {
    if (!PROPS[kind]) throw new Error(`wolfLands: unknown prop '${kind}'`);
    return { x: c * TILE, y: r * TILE, kind, size, seed: i };
  });
}

const inside = (a, p) => !!a && p.x >= a.x && p.x < a.x + a.w && p.y > a.y && p.y <= a.y + a.h;
export const inWolfLands = (p) => inside(area, p);
export const intruding = (p) => inWolfLands(p) && !progress.friends.wolves && !(p.vanish > 0);

// A message as you come to the wood, cross the border, or reach the road below; otherwise null.
export function wolfLandsNote(p) {
  const at = inWolfLands(p) ? 'land' : inside(wood, p) ? 'wood' : inside(road, p) ? 'road' : null;
  if (at === here) return null;
  const from = here;
  here = at;
  if (at === 'land') {
    if (progress.friends.wolves) return from === 'wood' ? 'The land of the giant wolves. The pack knows you' : null;
    return p.vanish > 0 ? 'The land of the giant wolves. They can\'t see you, for now' : 'You\'re in the giant wolves\' land without their leave: the pack is coming for you!';
  }
  if (at === 'wood' && from !== 'land' && !toldWood) { toldWood = true; return 'The wolfwood. There are claw marks on every tree: this forest belongs to somebody'; }
  if (at === 'road' && !toldRoad) { toldRoad = true; return 'The wolf road. It runs under the roots of the great tree, down to the caves'; }
  return null;
}

export function drawWolfLands(ctx, time) {
  for (const p of props) {
    const P = PROPS[p.kind], [l, t, w, h] = P.box;
    if (!onScreen(p.x, p.y, 130, 160)) continue;
    const s = p.size;
    stamp(ctx, `wolfland ${p.kind} ${s} ${P.vary ? p.seed : ''}`, p.x, p.y, [l * s, t * s, w * s, h * s], (c) => { c.scale(s, s); P.draw(c, p.seed); });
    P.lights?.(ctx, p, time);
  }
}

const poly = (ctx, color, ...pts) => { ctx.fillStyle = color; ctx.beginPath(); pts.forEach(([x, y], i) => ctx[i ? 'lineTo' : 'moveTo'](x, y)); ctx.fill(); };
const SIGN_AT = [[-4, -96], [3, -70], [-2, -44]]; // the signs cut into a standing stone

const PROPS = {
  // A standing stone of the border: taller than you, clawed, with the wolves' signs cut into it.
  stone: {
    box: [-34, -132, 68, 136],
    draw(ctx) {
      poly(ctx, '#4a4c5c', [-25, 2], [-21, -96], [-6, -128], [13, -118], [22, -84], [26, 2]);
      poly(ctx, '#62657a', [-25, 2], [-21, -96], [-6, -128], [2, -122], [6, -60], [2, 2]);
      poly(ctx, '#7c8094', [-21, -96], [-6, -128], [13, -118], [-4, -112]);
      ctx.strokeStyle = '#2c2d3a'; ctx.lineWidth = 3; ctx.lineCap = 'round';
      for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(4 + i * 5, -106 + i * 4); ctx.quadraticCurveTo(-1 + i * 5, -88 + i * 3, -7 + i * 5, -74 + i * 3); ctx.stroke(); }
      ctx.fillStyle = '#5f8f56'; for (const [x, y, r] of [[-18, -2, 7], [-9, 0, 8], [14, -1, 8], [-17, -60, 4], [19, -40, 5]]) { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); }
    },
    lights(ctx, p, time) {
      const k = 0.55 + 0.25 * Math.sin(time * 1.4 + p.seed), friend = progress.friends.wolves;
      ctx.strokeStyle = friend ? `rgba(150, 240, 200, ${k})` : `rgba(255, 176, 90, ${k})`;
      SIGN_AT.forEach(([x, y], i) => traceGlyph(ctx, GLYPHS[(p.seed * 3 + i * 5) % GLYPHS.length], p.x + x * p.size, p.y + y * p.size, 19 * p.size));
    },
  },
  // A skull on a post, with feathers: a warning anybody can read.
  skull: {
    box: [-26, -84, 52, 88],
    draw(ctx) {
      poly(ctx, '#4a3426', [-3, 2], [-2.500, -58], [2.5, -58], [3.5, 2]);
      ctx.strokeStyle = '#8a6a48'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-5, -46); ctx.lineTo(5, -43); ctx.moveTo(5, -47); ctx.lineTo(-5, -42); ctx.stroke();
      for (const [d, col] of [[-1, '#8c4038'], [1, '#c8ccd8']]) { ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(d * 9, -35, 3, 10, -d * 0.45, 0, TAU); ctx.fill(); }
      ctx.fillStyle = '#d8d0bc'; ctx.beginPath(); ctx.moveTo(-9, -72); ctx.quadraticCurveTo(0, -82, 9, -72); ctx.lineTo(6, -60); ctx.lineTo(4, -47); ctx.lineTo(-4, -47); ctx.lineTo(-6, -60); ctx.fill();
      ctx.strokeStyle = '#c0b69e'; ctx.lineWidth = 3; ctx.lineCap = 'round'; // a stag's
      for (const d of [-1, 1]) { ctx.beginPath(); ctx.moveTo(d * 7, -74); ctx.quadraticCurveTo(d * 20, -70, d * 21, -82); ctx.moveTo(d * 15, -71); ctx.lineTo(d * 13, -81); ctx.stroke(); }
      ctx.fillStyle = '#241d22'; for (const d of [-1, 1]) { ctx.beginPath(); ctx.ellipse(d * 4.5, -66, 2.4, 3, 0, 0, TAU); ctx.fill(); }
    },
  },
  bones: {
    box: [-40, -30, 80, 34],
    draw(ctx) {
      ctx.strokeStyle = '#cfc6b0'; ctx.lineWidth = 3; ctx.lineCap = 'round';
      for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(-22 + i * 8, 0); ctx.quadraticCurveTo(-29 + i * 8, -20, -13 + i * 8, -23 + i); ctx.stroke(); }
      ctx.beginPath(); ctx.moveTo(-20, -22); ctx.lineTo(22, -17); ctx.moveTo(-36, -2); ctx.lineTo(-27, -5); ctx.moveTo(26, -2); ctx.lineTo(37, -1); ctx.stroke();
    },
  },
  // Where a wolf sleeps: old leaves, moss and shed fur, trodden flat.
  bed: {
    box: [-72, -14, 144, 20],
    draw(ctx) {
      for (const [color, w, h, y] of [['#3c3328', 66, 9, 1], ['#57493a', 60, 7, -1], ['#6f6a5c', 48, 4.5, -4]]) { ctx.fillStyle = color; ctx.beginPath(); ctx.ellipse(0, y, w, h, 0, Math.PI, TAU); ctx.fill(); ctx.fillRect(-w, y - 0.5, w * 2, 3); }
      ctx.strokeStyle = '#8a8272'; ctx.lineWidth = 1.4; for (let i = 0; i < 16; i++) { const x = -58 + i * 7.6; ctx.beginPath(); ctx.moveTo(x, -1); ctx.lineTo(x + (i % 3 - 1) * 5, -8 - i % 4); ctx.stroke(); }
    },
  },
  // Pictures in ochre on the den's wall: wolves running under a moon, and the great tree with its roots.
  paint: {
    box: [-100, -176, 200, 130],
    draw(ctx) {
      ctx.strokeStyle = ctx.fillStyle = 'rgba(205, 116, 66, 0.72)'; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
      for (const [x, y, s] of [[-66, -92, 1], [-26, -100, 0.85], [-60, -66, 0.7]]) {
        ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
        ctx.beginPath(); ctx.moveTo(-16, -3); ctx.quadraticCurveTo(0, -12, 13, -7); ctx.lineTo(25, -10); ctx.lineTo(16, -1); ctx.quadraticCurveTo(0, 5, -16, -3); ctx.fill();
        ctx.beginPath(); ctx.moveTo(-14, -2); ctx.lineTo(-23, 9); ctx.moveTo(-9, 0); ctx.lineTo(-4, 11); ctx.moveTo(9, 0); ctx.lineTo(5, 11); ctx.moveTo(13, -2); ctx.lineTo(23, 8); ctx.moveTo(-16, -4); ctx.lineTo(-27, -9); ctx.moveTo(14, -9); ctx.lineTo(15, -14); ctx.stroke();
        ctx.restore();
      }
      ctx.beginPath(); ctx.arc(-46, -136, 11, 0.6, 5.2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(44, -62); ctx.quadraticCurveTo(50, -92, 46, -122); ctx.moveTo(56, -62); ctx.quadraticCurveTo(52, -92, 55, -122); // the tree
      for (const [x, y] of [[28, -132], [72, -132], [50, -146]]) { ctx.moveTo(50, -116); ctx.lineTo(x, y); }
      for (const x of [22, 36, 64, 80]) { ctx.moveTo(50, -66); ctx.quadraticCurveTo(x, -66, x - 2, -50); }
      ctx.stroke();
      for (const [x, y] of [[24, -136], [76, -136], [50, -150], [37, -146], [64, -146]]) { ctx.beginPath(); ctx.arc(x, y, 6.5, 0, TAU); ctx.fill(); }
    },
  },
};
