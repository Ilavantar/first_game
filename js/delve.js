// The deep caves under the burrows, down to the city of the dwarves: the dark, and the scenery in it.
// Laid out in the level data as `delve`:
//   areas   where it's dark: [first column, width, top row, bottom row], one for each region down there.
//           The deeper, the darker, but for a pool of light round you, whatever glows, and the city.
//   props   scenery: [column, floor row, kind, size]. For webs, the first open row under the rock.
//           A size is a scale, or for timbers, pillars, statues and the gate a height in tiles.
// Things that never change are stamped (sprites.js), so a phone only copies a picture.
import { TILE } from './level.js';
import { DELVE } from './config.js';
import { onScreen } from './view.js';
import { stamp } from './sprites.js';
import { drawColossus, cityGlow } from './dwarfCity.js';

const TAU = Math.PI * 2;
let areas = [], props = [], depth = null;

// Called whenever a map is loaded (most have no deep caves).
export function setupDelve(level) {
  const D = level.delve ?? {};
  areas = (D.areas ?? []).map(([c, w, top, bottom]) => ({ x: c * TILE, y: top * TILE, w: w * TILE, h: (bottom - top + 1) * TILE }));
  depth = areas.length ? { top: Math.min(...areas.map((a) => a.y)), bottom: Math.max(...areas.map((a) => a.y + a.h)) } : null;
  props = (D.props ?? []).map(([c, r, kind, size], i) => {
    if (!PROPS[kind]) throw new Error(`delve: unknown prop '${kind}'`);
    return { x: c * TILE, y: r * TILE, kind, size: size ?? 1, seed: i };
  });
}

// Drawn behind the player and the beasts.
export function drawDelve(ctx, time) {
  for (const p of props) {
    const P = PROPS[p.kind], [l, t, w, h] = P.box(p.size);
    if (!onScreen(p.x, p.y, Math.max(-l, l + w) + 8, Math.max(-t, t + h) + 8)) continue;
    stamp(ctx, `delve ${p.kind} ${p.size}`, p.x, p.y, [l, t, w, h], (c) => P.draw(c, p.size));
  }
}

// The dark, drawn over everything but what glows. Returns false if the player isn't down there.
export function drawDelveDark(ctx, cam, viewW, viewH, p) {
  const py = p.y - p.h / 2;
  if (!areas.some((a) => p.x >= a.x && p.x < a.x + a.w && py >= a.y && py < a.y + a.h)) return false;
  const down = Math.min(1, ((py - depth.top) / (depth.bottom - depth.top)) * 1.5);
  let a = DELVE.darkTop + (DELVE.darkBottom - DELVE.darkTop) * down;
  a += (DELVE.city - a) * cityGlow(p.x, py);
  const g = ctx.createRadialGradient(p.x, py, 60, p.x, py, DELVE.light);
  g.addColorStop(0, 'rgba(6, 3, 10, 0)');
  g.addColorStop(1, `rgba(6, 3, 10, ${a})`);
  ctx.fillStyle = g;
  ctx.fillRect(cam.x, cam.y, viewW, viewH);
  return true;
}

// What glows, drawn over the dark.
export function drawDelveLights(ctx, time) {
  for (const p of props) {
    const P = PROPS[p.kind];
    if (P.lights && onScreen(p.x, p.y, 200, 420)) P.lights(ctx, p, time);
  }
}

function halo(ctx, x, y, r, rgb, a) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, `rgba(${rgb}, ${a})`); g.addColorStop(1, `rgba(${rgb}, 0)`);
  ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
}

const STONE = '#5c5866', STONE_DARK = '#403c4a', STONE_LIGHT = '#7a7486', BRASS = '#a8803c', WOOD = '#5a4230', WOOD_DARK = '#3e2c20';
const RUNE = '110, 215, 255';

// Every kind of scenery: box(size) around its foot, draw (at 0, 0), and lights if it glows.
const PROPS = {
  // What the beasts left: a rib cage, a skull, a few long bones.
  bones: {
    box: (s) => [-26 * s, -22 * s, 52 * s, 24 * s],
    draw(ctx, s) {
      ctx.scale(s, s);
      ctx.strokeStyle = '#a89e8a'; ctx.lineWidth = 2; ctx.lineCap = 'round';
      for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(-14 + i * 5, 0); ctx.quadraticCurveTo(-18 + i * 5, -14, -8 + i * 5, -15); ctx.stroke(); }
      ctx.beginPath(); ctx.moveTo(-12, -15); ctx.lineTo(13, -14); ctx.moveTo(-24, -1); ctx.lineTo(-16, -4); ctx.stroke();
      ctx.fillStyle = '#b8ae9a'; ctx.beginPath(); ctx.arc(18, -5, 5.5, 0, TAU); ctx.fill(); ctx.fillRect(15, -3, 7, 3.5);
      ctx.fillStyle = '#1e1a22'; ctx.fillRect(16, -6.5, 2, 2.5); ctx.fillRect(20, -6.5, 2, 2.5);
    },
  },
  // A web across the roof, sagging from the rock.
  web: {
    box: (s) => [-62 * s, -2, 124 * s, 66 * s],
    draw(ctx, s) {
      ctx.scale(s, s);
      ctx.strokeStyle = 'rgba(215, 218, 240, 0.42)'; ctx.lineWidth = 1;
      const spokes = [[-60, 0], [-44, 24], [-24, 42], [0, 58], [26, 40], [46, 22], [60, 0]];
      for (const [x, y] of spokes) { ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(x, y); ctx.stroke(); }
      for (const k of [0.3, 0.5, 0.72, 0.95]) {
        ctx.beginPath(); ctx.moveTo(spokes[0][0] * k, 0);
        for (let i = 1; i < spokes.length; i++) {
          const [ax, ay] = spokes[i - 1], [bx, by] = spokes[i];
          ctx.quadraticCurveTo(((ax + bx) / 2) * k * 0.86, ((ay + by) / 2) * k * 0.86, bx * k, by * k);
        }
        ctx.stroke();
      }
    },
  },
  // Something wrapped up for later, standing against the wall.
  cocoon: {
    box: (s) => [-14 * s, -46 * s, 28 * s, 48 * s],
    draw(ctx, s) {
      ctx.scale(s, s);
      ctx.fillStyle = '#a8a4b8'; ctx.beginPath(); ctx.ellipse(0, -21, 11, 22, 0.08, 0, TAU); ctx.fill();
      ctx.strokeStyle = '#d4d0e0'; ctx.lineWidth = 1.3;
      for (let i = 0; i < 7; i++) { ctx.beginPath(); ctx.moveTo(-10, -36 + i * 5); ctx.quadraticCurveTo(0, -31 + i * 5, 10, -38 + i * 5); ctx.stroke(); }
      ctx.fillStyle = 'rgba(50, 44, 66, 0.4)'; ctx.beginPath(); ctx.ellipse(4, -20, 5, 19, 0.08, 0, TAU); ctx.fill();
    },
  },
  // Great cave mushrooms, softly glowing.
  mushroom: {
    box: (s) => [-34 * s, -62 * s, 68 * s, 64 * s],
    draw(ctx, s) {
      ctx.scale(s, s);
      for (const [x, h, r] of [[-14, 30, 14], [8, 50, 20], [22, 20, 9]]) {
        ctx.fillStyle = '#7a8a9a'; ctx.beginPath(); ctx.moveTo(x - 3, -h); ctx.lineTo(x + 3, -h); ctx.lineTo(x + 5, 0); ctx.lineTo(x - 5, 0); ctx.fill();
        ctx.fillStyle = '#3e6a8a'; ctx.beginPath(); ctx.ellipse(x, -h, r, r * 0.6, 0, Math.PI, 0); ctx.fill();
        ctx.fillStyle = '#8ac8d8'; ctx.fillRect(x - r, -h - 1, r * 2, 2.5);
      }
    },
    lights(ctx, p, time) {
      const s = p.size, k = 0.7 + 0.3 * Math.sin(time * 1.1 + p.seed);
      halo(ctx, p.x + 6 * s, p.y - 42 * s, 62 * s, '110, 210, 240', 0.3 * k);
      ctx.fillStyle = `rgba(170, 240, 255, ${0.6 * k})`;
      for (const [x, h, r] of [[-14, 30, 14], [8, 50, 20], [22, 20, 9]]) ctx.fillRect(p.x + (x - r) * s, p.y - (h + 1) * s, r * 2 * s, 2);
    },
  },
  // An old dwarven waymark: a carved stone with a bearded face, an arrow of light pointing east and down.
  waymark: {
    box: () => [-30, -92, 60, 94],
    draw(ctx) {
      ctx.fillStyle = STONE_DARK; ctx.fillRect(-26, -8, 52, 8);
      ctx.fillStyle = STONE; ctx.beginPath(); ctx.moveTo(-19, -8); ctx.lineTo(-16, -78); ctx.lineTo(0, -90); ctx.lineTo(16, -78); ctx.lineTo(19, -8); ctx.fill();
      ctx.fillStyle = STONE_LIGHT; ctx.fillRect(-16, -78, 32, 3);
      ctx.fillStyle = STONE_DARK; ctx.fillRect(-9, -70, 6, 3); ctx.fillRect(3, -70, 6, 3); ctx.fillRect(-2, -68, 4, 8);
      ctx.fillStyle = STONE_LIGHT; ctx.beginPath(); ctx.moveTo(-11, -58); ctx.lineTo(11, -58); ctx.lineTo(6, -42); ctx.lineTo(0, -36); ctx.lineTo(-6, -42); ctx.fill();
      ctx.fillStyle = BRASS; ctx.fillRect(-18, -13, 36, 3);
    },
    lights(ctx, p, time) {
      const k = 0.6 + 0.4 * Math.sin(time * 1.6);
      halo(ctx, p.x, p.y - 28, 50, RUNE, 0.28 * k);
      ctx.strokeStyle = `rgba(${RUNE}, ${0.6 + 0.4 * k})`; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(p.x - 9, p.y - 31); ctx.lineTo(p.x + 8, p.y - 20); ctx.moveTo(p.x + 9, p.y - 28); ctx.lineTo(p.x + 9, p.y - 19); ctx.lineTo(p.x, p.y - 18); ctx.stroke();
    },
  },
  // A crack in the floor that breathes sparks.
  vent: {
    box: (s) => [-24 * s, -14 * s, 48 * s, 16 * s],
    draw(ctx, s) {
      ctx.scale(s, s);
      ctx.fillStyle = '#3a2a26';
      ctx.beginPath(); ctx.moveTo(-22, 0); ctx.lineTo(-10, -12); ctx.lineTo(-4, -8); ctx.lineTo(4, -9); ctx.lineTo(10, -13); ctx.lineTo(22, 0); ctx.fill();
      ctx.fillStyle = '#d8541e'; ctx.beginPath(); ctx.ellipse(0, -8, 6, 2.5, 0, 0, TAU); ctx.fill();
    },
    lights(ctx, p, time) {
      halo(ctx, p.x, p.y - 10, 44, '255, 120, 40', 0.34 + 0.08 * Math.sin(time * 3 + p.seed));
      ctx.fillStyle = 'rgba(255, 190, 90, 0.9)';
      for (let i = 0; i < 5; i++) { const k = (time * 0.5 + i * 0.2 + p.seed * 0.3) % 1; ctx.fillRect(p.x + Math.sin(k * 7 + i * 2) * 8, p.y - 12 - k * 70, 2 * (1 - k) + 0.6, 2 * (1 - k) + 0.6); }
    },
  },
  // Pit props of the old mine: two posts and a beam. Size: height in tiles.
  timber: {
    box: (s) => [-50, -s * TILE, 100, s * TILE + 1],
    draw(ctx, s) {
      const h = s * TILE;
      ctx.fillStyle = WOOD; ctx.fillRect(-38, -h + 8, 9, h - 8); ctx.fillRect(29, -h + 8, 9, h - 8);
      ctx.fillStyle = WOOD_DARK; ctx.fillRect(-31, -h + 8, 2, h - 8); ctx.fillRect(36, -h + 8, 2, h - 8);
      ctx.fillStyle = '#6a4e38'; ctx.fillRect(-48, -h, 96, 10);
      ctx.strokeStyle = WOOD; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(-32, -h + 34); ctx.lineTo(-12, -h + 8); ctx.moveTo(32, -h + 34); ctx.lineTo(12, -h + 8); ctx.stroke();
    },
  },
  // A mine cart off its rails, still half full of ore.
  cart: {
    box: (s) => [-34 * s, -40 * s, 68 * s, 42 * s],
    draw(ctx, s) {
      ctx.scale(s, s);
      ctx.fillStyle = '#4a3a2c'; ctx.fillRect(-32, -3, 64, 3);
      ctx.fillStyle = '#7e8ca4'; for (const [x, y, r] of [[-10, -31, 7], [2, -33, 8], [13, -30, 6]]) { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); }
      ctx.fillStyle = '#c8dcf4'; ctx.fillRect(-12, -36, 3, 3); ctx.fillRect(3, -39, 3, 3); ctx.fillRect(12, -34, 2, 2);
      ctx.fillStyle = '#4e4a50'; ctx.beginPath(); ctx.moveTo(-25, -30); ctx.lineTo(25, -30); ctx.lineTo(19, -9); ctx.lineTo(-19, -9); ctx.fill();
      ctx.fillStyle = '#8a5a3a'; ctx.fillRect(-26, -32, 52, 4); ctx.fillRect(-2, -28, 4, 19);
      ctx.fillStyle = '#2a2830'; for (const x of [-12, 12]) { ctx.beginPath(); ctx.arc(x, -7, 6, 0, TAU); ctx.fill(); }
      ctx.fillStyle = '#7a7486'; for (const x of [-12, 12]) { ctx.beginPath(); ctx.arc(x, -7, 2, 0, TAU); ctx.fill(); }
    },
  },
  // A pillar holding up the road's roof, banded in brass. Size: height in tiles.
  pillar: {
    box: (s) => [-24, -s * TILE, 48, s * TILE + 1],
    draw(ctx, s) {
      const h = s * TILE;
      ctx.fillStyle = STONE_DARK; ctx.fillRect(-15, -h, 30, h);
      ctx.fillStyle = STONE; ctx.fillRect(-15, -h, 19, h);
      ctx.fillStyle = STONE_LIGHT; ctx.fillRect(-22, -h, 44, 10); ctx.fillRect(-22, -12, 44, 12); ctx.fillRect(-15, -h, 3, h);
      ctx.fillStyle = BRASS; for (const y of [-h + 14, -h * 0.5, -20]) ctx.fillRect(-16, y, 32, 4);
    },
    lights(ctx, p, time) { rune(ctx, p.x, p.y - p.size * TILE * 0.72, time, p.seed); rune(ctx, p.x, p.y - p.size * TILE * 0.3, time, p.seed + 2); },
  },
  // What's left of one that fell.
  stump: {
    box: (s) => [-54 * s, -46 * s, 108 * s, 48 * s],
    draw(ctx, s) {
      ctx.scale(s, s);
      ctx.fillStyle = STONE; ctx.beginPath(); ctx.moveTo(-15, 0); ctx.lineTo(-15, -36); ctx.lineTo(-6, -44); ctx.lineTo(2, -34); ctx.lineTo(9, -40); ctx.lineTo(15, -28); ctx.lineTo(15, 0); ctx.fill();
      ctx.fillStyle = STONE_LIGHT; ctx.fillRect(-22, -10, 44, 10);
      ctx.fillStyle = BRASS; ctx.fillRect(-16, -18, 32, 3);
      ctx.fillStyle = STONE_DARK; ctx.beginPath(); ctx.ellipse(40, -11, 11, 11, 0, 0, TAU); ctx.fill(); ctx.fillRect(28, -22, 12, 22);
      ctx.fillStyle = STONE; ctx.beginPath(); ctx.ellipse(29, -11, 5, 11, 0, 0, TAU); ctx.fill();
    },
  },
  rubble: {
    box: (s) => [-42 * s, -30 * s, 84 * s, 32 * s],
    draw(ctx, s) {
      ctx.scale(s, s);
      for (const [x, y, w, a, col] of [[-26, -8, 20, 0.2, STONE_DARK], [20, -9, 22, -0.3, STONE_DARK], [-6, -11, 24, 0.1, STONE], [6, -22, 14, 0.5, STONE], [32, -5, 12, 0.1, STONE]]) {
        ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.fillStyle = col; ctx.fillRect(-w / 2, -w * 0.4, w, w * 0.8);
        ctx.fillStyle = STONE_LIGHT; ctx.fillRect(-w / 2, -w * 0.4, w, 2); ctx.restore();
      }
    },
  },
  // A dwarven king in stone, leaning on his axe. Size: height in tiles.
  statue: {
    box: (s) => [-s * TILE * 0.36, -s * TILE, s * TILE * 0.72, s * TILE + 1],
    draw: (ctx, s) => drawColossus(ctx, s),
  },
  // The gate of the city: two great pylons and a lintel with a king's face over the way in, which is a
  // little to its east. Size: height in tiles.
  gate: {
    box: (s) => [-108, -s * TILE - 4, 216, s * TILE + 5],
    draw(ctx, s) {
      const h = s * TILE;
      ctx.fillStyle = '#16121c'; ctx.fillRect(-58, -h * 0.6, 166, h * 0.6); // the way in, dark
      ctx.fillStyle = '#4a3426'; ctx.fillRect(-58, -h * 0.6, 166, 4);
      for (const x of [-82, 82]) {
        ctx.fillStyle = STONE_DARK; ctx.fillRect(x - 25, -h * 0.72, 50, h * 0.72);
        ctx.fillStyle = STONE; ctx.fillRect(x - 25, -h * 0.72, 32, h * 0.72);
        ctx.fillStyle = STONE_LIGHT; ctx.fillRect(x - 25, -h * 0.72, 4, h * 0.72); ctx.fillRect(x - 26, -14, 52, 14);
        ctx.fillStyle = BRASS; for (const k of [0.1, 0.34, 0.58]) ctx.fillRect(x - 26, -h * k - 12, 52, 5);
      }
      ctx.fillStyle = STONE; ctx.beginPath(); ctx.moveTo(-108, -h * 0.6); ctx.lineTo(-108, -h * 0.8); ctx.lineTo(-46, -h); ctx.lineTo(46, -h); ctx.lineTo(108, -h * 0.8); ctx.lineTo(108, -h * 0.6); ctx.fill();
      ctx.fillStyle = STONE_LIGHT; ctx.fillRect(-46, -h, 92, 5); ctx.fillRect(-108, -h * 0.6 - 6, 216, 6);
      ctx.fillStyle = BRASS; ctx.fillRect(-108, -h * 0.6 - 14, 216, 4);
      // The face: brows, nose, and a beard hanging down over the arch
      const fy = -h * 0.84;
      ctx.fillStyle = STONE_DARK; ctx.beginPath(); ctx.ellipse(0, fy, 36, 34, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = STONE_LIGHT; ctx.fillRect(-28, fy - 14, 23, 7); ctx.fillRect(5, fy - 14, 23, 7); ctx.fillRect(-6, fy - 9, 12, 18);
      ctx.fillStyle = BRASS; ctx.beginPath(); ctx.moveTo(-36, fy - 18); ctx.lineTo(-34, fy - 40); ctx.lineTo(-17, fy - 27); ctx.lineTo(0, fy - 45); ctx.lineTo(17, fy - 27); ctx.lineTo(34, fy - 40); ctx.lineTo(36, fy - 18); ctx.fill();
      ctx.fillStyle = STONE_LIGHT;
      for (let i = -3; i <= 3; i++) { ctx.beginPath(); ctx.moveTo(i * 10 - 6, fy + 12); ctx.lineTo(i * 10 + 6, fy + 12); ctx.lineTo(i * 8, fy + 74 - Math.abs(i) * 13); ctx.fill(); }
    },
    lights(ctx, p, time) {
      const h = p.size * TILE, k = 0.75 + 0.25 * Math.sin(time * 1.2), fy = p.y - h * 0.84;
      halo(ctx, p.x + 96, p.y - 70, 150, '255, 180, 90', 0.34); // the city's light through the doorway
      ctx.fillStyle = `rgba(${RUNE}, ${k})`; ctx.fillRect(p.x - 22, fy - 5, 11, 4); ctx.fillRect(p.x + 11, fy - 5, 11, 4);
      halo(ctx, p.x, fy - 3, 46, RUNE, 0.3 * k);
      for (const x of [-82, 82]) for (let i = 0; i < 4; i++) rune(ctx, p.x + x, p.y - 40 - i * h * 0.15, time, i + x);
    },
  },
};

// A glowing rune: a few strokes, a different one for each seed.
function rune(ctx, x, y, time, seed) {
  const s = Math.abs(Math.round(seed)) % 4;
  ctx.strokeStyle = `rgba(${RUNE}, ${0.5 + 0.3 * Math.sin(time * 1.4 + seed)})`; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x, y - 8); ctx.lineTo(x, y + 8);
  if (s === 0) { ctx.moveTo(x, y - 7); ctx.lineTo(x + 6, y - 2); ctx.lineTo(x, y + 2); }
  else if (s === 1) { ctx.moveTo(x - 5, y - 4); ctx.lineTo(x + 5, y + 4); }
  else if (s === 2) { ctx.moveTo(x - 5, y - 8); ctx.lineTo(x, y - 2); ctx.lineTo(x + 5, y - 8); }
  else { ctx.moveTo(x, y - 2); ctx.lineTo(x + 5, y - 7); ctx.moveTo(x, y + 3); ctx.lineTo(x + 5, y - 2); }
  ctx.stroke();
}
