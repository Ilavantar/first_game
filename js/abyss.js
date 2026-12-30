// The abyss: the dark under the sea, from the great rift in the ruin field down to the hall of the elder kraken.
// The light of the surface fades over the first rows (ABYSS.fade in config.js) and then it's completely dark: you see
// only what glows, and yourself. The Light and Night vision spells are for this (sight.js); what hunts here is in
// seaMonsters.js, and the bright city at the bottom in deepCity.js.
//
// Laid out in the level data as `abyss`:
//   areas   where it's dark: [first column, width, top row, bottom row, what to say on the way in], one for each region.
//   flooded the same, for flooded caves that aren't part of the way down (the drowned road and the tunnels to it): dark from
//           end to end, but for the glow of the cities they lead to. One more value says where the outside comes in:
//           'east' (the grey of the deep sea) or 'top' (daylight).
//   props   scenery: [column, floor row, kind, size]. Size is a scale.
// Things that never change are stamped (sprites.js), so a phone only copies a picture.
import { TILE, setDeepBackdrop } from './level.js';
import { ABYSS } from './config.js';
import { onScreen } from './view.js';
import { stamp } from './sprites.js';
import { drawDark } from './sight.js';
import { cityGlow } from './dwarfCity.js';
import { deepCityGlow, drawFarCity, inDeepCity, cityFloor } from './deepCity.js';

const TAU = Math.PI * 2;
let areas = [], props = [], top = 0, entered = null;

// Called whenever a map is loaded (most have no abyss).
export function setupAbyss(level) {
  const A = level.abyss ?? {};
  const read = (list, flooded) => (list ?? []).map(([c, w, r0, r1, note, mouth]) => ({ x: c * TILE, y: r0 * TILE, w: w * TILE, h: (r1 - r0 + 1) * TILE, note, mouth, flooded }));
  areas = read(A.areas, false);
  top = Math.min(...areas.map((a) => a.y));
  props = (A.props ?? []).map(([c, r, kind, size], i) => {
    if (!PROPS[kind]) throw new Error(`abyss: unknown prop '${kind}'`);
    return { x: c * TILE, y: r * TILE, kind, size: size ?? 1, seed: i * 1.3 };
  });
  entered = null;
  setDeepBackdrop(areas.length ? drawFar : null);
  areas.push(...read(A.flooded, true));
}

const areaAt = (x, y) => areas.find((a) => x >= a.x && x < a.x + a.w && y >= a.y && y < a.y + a.h);

// How far down it's worth looking from here, for the camera in main.js: in the dark you need to see what's below
// you, but there's nothing under the floor of the city.
export function depthBelow(p) {
  return inDeepCity(p) ? cityFloor() + 1.5 * TILE - p.y : areaAt(p.x, p.y - p.h / 2) ? Infinity : 0;
}

// What to say when you come into the next part of it, otherwise null.
export function abyssNote(p) {
  const a = areaAt(p.x, p.y - p.h / 2);
  if (!a || a === entered) return null;
  entered = a;
  return a.note;
}

// ---- Far off behind the water: walls of rock, one behind the other ----

function drawFar(ctx, cam, viewW, viewH) {
  const y0 = Math.max(cam.y, top), y1 = cam.y + viewH;
  if (y1 <= y0) return;
  const g = ctx.createLinearGradient(0, top, 0, top + 14 * TILE);
  g.addColorStop(0, '#050d22'); g.addColorStop(1, '#0b1a34');
  ctx.fillStyle = g; ctx.fillRect(cam.x, y0, viewW, y1 - y0);
  ctx.save();
  ctx.beginPath(); ctx.rect(cam.x, y0, viewW, y1 - y0); ctx.clip();
  for (const [slip, step, wide, color] of [[0.7, 190, 120, '#101f3c'], [0.45, 270, 130, '#15284a']]) {
    const ox = cam.x * slip, oy = cam.y * slip * 0.6;
    for (let i = Math.floor((cam.x - ox) / step) - 1; ox + i * step < cam.x + viewW + wide; i++) {
      const h = hash(i + step), x = ox + i * step + (h % 60);
      ctx.fillStyle = color;
      ctx.beginPath(); ctx.moveTo(x, y0 - 40);
      for (let k = 0; k <= 8; k++) ctx.lineTo(x + wide * (0.75 + 0.25 * Math.sin(k * 1.7 + h + (y0 - oy) * 0.006)), y0 + (k / 8) * (y1 - y0));
      for (let k = 8; k >= 0; k--) ctx.lineTo(x + wide * 0.22 * Math.sin(k * 1.3 + h * 2 + (y0 - oy) * 0.007), y0 + (k / 8) * (y1 - y0));
      ctx.fill();
    }
  }
  const t = ctx.createLinearGradient(0, top, 0, top + 9 * TILE); // out of the dark water of the deep sea above
  t.addColorStop(0, '#01040c'); t.addColorStop(1, 'rgba(1, 4, 12, 0)');
  ctx.fillStyle = t; ctx.fillRect(cam.x, y0, viewW, Math.max(0, top + 9 * TILE - y0));
  ctx.restore();
  drawFarCity(ctx, cam, viewW, viewH); // over them, at the bottom
}
const hash = (i) => ((i * 73856093) ^ 0x5bd1e995) >>> 5;

// ---- Scenery ----

export function drawAbyss(ctx) {
  for (const p of props) {
    const P = PROPS[p.kind], [l, t, w, h] = P.box;
    const s = p.size, box = [l * s, t * s, w * s, h * s];
    if (!onScreen(p.x, p.y, Math.max(-box[0], box[0] + box[2]) + 8, Math.max(-box[1], box[1] + box[3]) + 8)) continue;
    stamp(ctx, `abyss ${p.kind} ${s}`, p.x, p.y, box, (c) => { c.scale(s, s); P.draw(c); });
  }
}

// The dark, drawn over everything but what glows. Returns false if the player isn't down there.
export function drawAbyssDark(ctx, cam, viewW, viewH, p) {
  const py = p.y - p.h / 2, glow = deepCityGlow(p.x, py);
  const area = areaAt(p.x, py);
  if (!glow && !area) return false;
  if (area?.flooded) {
    const { mouth } = area, lit = Math.max(cityGlow(p.x, py), glow), from = mouth === 'top' ? 0 : 0.66;
    const k = mouth ? Math.min(1, (mouth === 'top' ? py - area.y : area.x + area.w - p.x) / (8 * TILE)) : 1;
    drawDark(ctx, cam, viewW, viewH, p.x, py, '1, 3, 10', (from + (ABYSS.dark - from) * k) * (1 - lit), 40 - 26 * k, 230 + (ABYSS.reach - 230) * k * (1 - lit));
    return true;
  }
  // It goes on from where the dark of the deep sea leaves off (drawSeaDark in seaCity.js).
  const k = Math.min(1, (py - top) / (ABYSS.fade * TILE));
  const a = (0.66 + (ABYSS.dark - 0.66) * k) * (1 - glow), outer = 230 + (ABYSS.reach - 230) * k;
  drawDark(ctx, cam, viewW, viewH, p.x, py, '1, 3, 10', a, 40 - 26 * k, outer);
  return true;
}

// What glows, drawn over the dark.
export function drawAbyssLights(ctx, time) {
  for (const p of props) {
    const P = PROPS[p.kind];
    if (P.lights && onScreen(p.x, p.y, 220 * p.size, 320 * p.size)) P.lights(ctx, p, p.size, time);
  }
}

function halo(ctx, x, y, r, rgb, a) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, `rgba(${rgb}, ${a})`); g.addColorStop(1, `rgba(${rgb}, 0)`);
  ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
}

const CORAL = [[-26, 34, -0.35], [-10, 58, -0.1], [8, 48, 0.14], [26, 30, 0.42]]; // [x, height, lean]
const WORMS = [[-26, 34], [-18, 52], [-9, 40], [0, 60], [9, 46], [18, 56], [27, 32]]; // [x, height]

// Every kind of scenery: its box round its foot, draw (at 0, 0), and lights if it glows.
const PROPS = {
  // Coral that makes its own light: the friendly lights of the caves.
  glowcoral: {
    box: [-54, -76, 108, 78],
    draw(ctx) {
      ctx.strokeStyle = '#2a7a8a'; ctx.lineCap = 'round';
      for (const [x, h, lean] of CORAL) {
        ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(x * 0.5, 0); ctx.quadraticCurveTo(x, -h * 0.5, x + lean * h * 0.5, -h); ctx.stroke();
        ctx.lineWidth = 4.5; ctx.beginPath(); ctx.moveTo(x * 0.9, -h * 0.45); ctx.lineTo(x - 11, -h * 0.75); ctx.moveTo(x, -h * 0.55); ctx.lineTo(x + 12, -h * 0.85); ctx.stroke();
      }
    },
    lights(ctx, p, s, time) {
      const k = 0.7 + 0.3 * Math.sin(time * 1.1 + p.seed);
      halo(ctx, p.x, p.y - 34 * s, 105 * s, '70, 220, 230', 0.3 * k);
      ctx.fillStyle = `rgba(160, 255, 245, ${0.85 * k})`;
      for (const [x, h, lean] of CORAL) for (const [dx, y, r] of [[lean * h * 0.5, h, 4.5], [-11, h * 0.75, 3], [12, h * 0.85, 3]]) { ctx.beginPath(); ctx.arc(p.x + (x + dx) * s, p.y - y * s, r * s, 0, TAU); ctx.fill(); }
    },
  },
  // Tube worms, swaying out of their white tubes.
  tubeworms: {
    box: [-34, -52, 68, 54],
    draw(ctx) {
      for (const [x, h] of WORMS) {
        ctx.fillStyle = '#b8b4a4'; ctx.fillRect(x - 3, -h * 0.78, 6, h * 0.78);
        ctx.fillStyle = '#8a8678'; for (let y = 6; y < h * 0.78; y += 8) ctx.fillRect(x - 3, -y, 6, 1.5);
      }
    },
    lights(ctx, p, s, time) {
      halo(ctx, p.x, p.y - 44 * s, 58 * s, '255, 80, 90', 0.2);
      for (const [i, [x, h]] of WORMS.entries()) {
        const sway = Math.sin(time * 1.4 + i + p.seed) * 5 * s, bx = p.x + x * s, by = p.y - h * 0.78 * s;
        ctx.fillStyle = '#e8485a'; ctx.beginPath(); ctx.moveTo(bx - 2.5 * s, by); ctx.quadraticCurveTo(bx - 7 * s + sway, by - 11 * s, bx + sway, by - 18 * s); ctx.quadraticCurveTo(bx + 7 * s + sway, by - 11 * s, bx + 2.5 * s, by); ctx.fill();
      }
    },
  },
  // An idol of the deep folk, with its hands pointing the way: down.
  idol: {
    box: [-30, -112, 60, 114],
    draw(ctx) {
      ctx.fillStyle = '#26404e'; ctx.fillRect(-28, -10, 56, 10);
      ctx.fillStyle = '#3c6272'; ctx.beginPath(); ctx.moveTo(-20, -10); ctx.quadraticCurveTo(-24, -58, -13, -74); ctx.lineTo(13, -74); ctx.quadraticCurveTo(24, -58, 20, -10); ctx.fill();
      ctx.fillStyle = '#4d7a8a'; ctx.beginPath(); ctx.ellipse(0, -86, 13, 16, 0, 0, TAU); ctx.fill();
      ctx.beginPath(); ctx.moveTo(-12, -92); ctx.lineTo(-26, -108); ctx.lineTo(-7, -100); ctx.lineTo(0, -112); ctx.lineTo(7, -100); ctx.lineTo(26, -108); ctx.lineTo(12, -92); ctx.fill(); // crown of fins
      ctx.strokeStyle = '#4d7a8a'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-17, -64); ctx.lineTo(-13, -40); ctx.lineTo(0, -26); ctx.lineTo(13, -40); ctx.lineTo(17, -64); ctx.stroke();
      ctx.fillStyle = '#c89a40'; ctx.fillRect(-19, -16, 38, 3); ctx.fillRect(-13, -74, 26, 3);
    },
    lights(ctx, p, s, time) {
      const k = 0.65 + 0.35 * Math.sin(time * 1.5 + p.seed);
      halo(ctx, p.x, p.y - 60 * s, 85 * s, '90, 245, 225', 0.3 * k);
      ctx.fillStyle = `rgba(150, 255, 240, ${0.5 + 0.5 * k})`;
      for (const x of [-6, 6]) { ctx.beginPath(); ctx.ellipse(p.x + x * s, p.y - 87 * s, 3.6 * s, 2.2 * s, x * 0.05, 0, TAU); ctx.fill(); }
      const drop = ((time * 0.5 + p.seed) % 1) * 7 * s; // an arrow of light, sinking
      ctx.beginPath(); ctx.moveTo(p.x - 8 * s, p.y - 24 * s + drop); ctx.lineTo(p.x + 8 * s, p.y - 24 * s + drop); ctx.lineTo(p.x, p.y - 13 * s + drop); ctx.fill();
    },
  },
  // A ship that never came home, on its side.
  wreck: {
    box: [-150, -150, 300, 154],
    draw(ctx) {
      ctx.save(); ctx.rotate(-0.12);
      ctx.fillStyle = '#3a2f2c'; ctx.beginPath(); ctx.moveTo(-128, -64); ctx.quadraticCurveTo(-112, 12, -50, 20); ctx.lineTo(70, 20); ctx.quadraticCurveTo(120, 6, 140, -58); ctx.lineTo(104, -46); ctx.lineTo(-96, -46); ctx.fill();
      ctx.strokeStyle = '#564640'; ctx.lineWidth = 3; ctx.beginPath(); for (let i = 0; i < 4; i++) { ctx.moveTo(-112 + i * 7, -34 + i * 14); ctx.lineTo(124 - i * 10, -34 + i * 14); } ctx.stroke();
      ctx.fillStyle = '#0c0d14'; ctx.beginPath(); ctx.moveTo(6, -30); ctx.lineTo(24, -36); ctx.lineTo(44, -22); ctx.lineTo(50, 2); ctx.lineTo(22, 8); ctx.lineTo(8, -8); ctx.fill(); // the hole that sank her
      ctx.fillStyle = '#4a3c36'; ctx.save(); ctx.translate(-28, -46); ctx.rotate(0.2); ctx.fillRect(-5, -84, 10, 86); ctx.fillRect(-38, -68, 76, 5); ctx.restore();
      ctx.save(); ctx.translate(62, -46); ctx.rotate(0.5); ctx.fillRect(-5, -46, 10, 48); ctx.restore();
      ctx.fillStyle = 'rgba(130, 130, 120, 0.5)'; ctx.beginPath(); ctx.moveTo(-50, -106); ctx.lineTo(24, -96); ctx.quadraticCurveTo(12, -80, 18, -62); ctx.lineTo(-2, -70); ctx.lineTo(-18, -56); ctx.lineTo(-46, -74); ctx.fill(); // rags of a sail
      ctx.restore();
    },
    lights(ctx, p, s, time) { // something lives in there now
      if ((time + p.seed) % 5 < 0.3) return;
      ctx.fillStyle = 'rgba(255, 210, 120, 0.8)'; for (const x of [20, 29]) { ctx.beginPath(); ctx.arc(p.x + x * s, p.y - 16 * s, 2.4 * s, 0, TAU); ctx.fill(); }
    },
  },
  // Where a whale came to rest, long ago.
  whalefall: {
    box: [-190, -106, 380, 110],
    draw(ctx) {
      ctx.strokeStyle = '#a8a694'; ctx.lineCap = 'round';
      ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(-70, -26); ctx.quadraticCurveTo(40, -44, 176, -6); ctx.stroke();
      for (let i = 0; i < 9; i++) {
        const x = -58 + i * 21, h = 82 * Math.sin(((i + 2) / 11) * Math.PI);
        ctx.lineWidth = 5.5; ctx.strokeStyle = i % 2 ? '#a8a694' : '#918f7e';
        ctx.beginPath(); ctx.moveTo(x, -30); ctx.bezierCurveTo(x - 18, -h - 14, x + 14, -h - 22, x + 25, -h * 0.35); ctx.stroke();
      }
      ctx.fillStyle = '#b8b6a2'; ctx.beginPath(); ctx.moveTo(-74, -8); ctx.quadraticCurveTo(-78, -58, -108, -58); ctx.quadraticCurveTo(-134, -54, -184, -8); ctx.lineTo(-120, -16); ctx.fill();
      ctx.beginPath(); ctx.moveTo(-182, 0); ctx.quadraticCurveTo(-124, -16, -76, 0); ctx.fill();
      ctx.fillStyle = '#1a1c24'; ctx.beginPath(); ctx.ellipse(-100, -34, 9, 7, 0.4, 0, TAU); ctx.fill();
    },
    lights(ctx, p, s, time) { // little glowing things, still feeding
      for (let i = 0; i < 7; i++) {
        ctx.fillStyle = `rgba(150, 200, 255, ${0.35 + 0.35 * Math.sin(time * 1.7 + i * 2 + p.seed)})`;
        ctx.beginPath(); ctx.arc(p.x + (-140 + i * 44 + Math.sin(time * 0.6 + i) * 9) * s, p.y - (14 + ((i * 29) % 46) + Math.sin(time + i * 2) * 5) * s, 2.2 * s, 0, TAU); ctx.fill();
      }
    },
  },
  // A chimney of black rock, breathing hot smoke.
  smoker: {
    box: [-40, -120, 80, 122],
    draw(ctx) {
      ctx.fillStyle = '#2c2630'; ctx.beginPath(); ctx.moveTo(-38, 0); ctx.lineTo(-20, -44); ctx.lineTo(-17, -86); ctx.lineTo(-10, -118); ctx.lineTo(6, -114); ctx.lineTo(12, -70); ctx.lineTo(24, -48); ctx.lineTo(38, 0); ctx.fill();
      ctx.fillStyle = '#443a42'; ctx.beginPath(); ctx.moveTo(-20, -44); ctx.lineTo(-17, -86); ctx.lineTo(-10, -118); ctx.lineTo(-5, -116); ctx.lineTo(-8, -60); ctx.lineTo(-22, 0); ctx.lineTo(-34, 0); ctx.fill();
      ctx.fillStyle = '#2c2630'; ctx.beginPath(); ctx.moveTo(14, -30); ctx.lineTo(20, -76); ctx.lineTo(31, -74); ctx.lineTo(34, -8); ctx.fill();
    },
    lights(ctx, p, s, time) {
      const glow = 0.75 + 0.25 * Math.sin(time * 3 + p.seed);
      for (const [x, y, r] of [[-2, 114, 50], [26, 74, 30]]) {
        halo(ctx, p.x + x * s, p.y - y * s, r * s, '255, 110, 40', 0.5 * glow);
        for (let i = 0; i < 6; i++) {
          const k = (time * 0.22 + i / 6 + p.seed) % 1;
          ctx.fillStyle = `rgba(70, 62, 78, ${0.5 * (1 - k)})`;
          ctx.beginPath(); ctx.arc(p.x + (x + Math.sin(k * 5 + i) * 13 * k) * s, p.y - (y + k * 120) * s, (5 + k * 17) * s, 0, TAU); ctx.fill();
        }
        ctx.fillStyle = `rgba(255, 170, 80, ${glow})`; ctx.beginPath(); ctx.ellipse(p.x + x * s, p.y - y * s, 6 * s, 2.5 * s, 0, 0, TAU); ctx.fill();
      }
      for (let y = 20; y < 100; y += 26) { ctx.fillStyle = `rgba(255, 100, 40, ${0.5 * glow})`; ctx.fillRect(p.x + (Math.sin(y) * 9 - 4) * s, p.y - y * s, 3 * s, 9 * s); } // cracks
    },
  },
};
