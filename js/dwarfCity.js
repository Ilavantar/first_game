// The city of the dwarves, at the bottom of the deep caves: one huge carved cavern, lit by braziers, by the lava
// of the great forge and by a chandelier of crystal as big as a house. Houses stand on its terraces and
// balconies, two colossi guard the king's hall, and behind it all the far wall of the cavern is carved with
// more of the city, windows by the hundred. The dwarves go about their business; they don't talk yet, but for
// the trader (traders.js). No beast comes in here.
// Everything here is scenery, laid out in levels/meadow/dwarfCity.js (`dwarfCity`). The lift is an exit there.
import { TILE, setCaveBackdrop } from './level.js';
import { boxOf } from './physics.js';
import { onScreen } from './view.js';
import { stamp } from './sprites.js';

const TAU = Math.PI * 2;
let area = null, inCity = false;
let buildings = [], lamps = [], folk = [];

const STONE = '#6a6474', STONE_DARK = '#4a4552', STONE_LIGHT = '#8c8696', BRASS = '#b88a40', GOLD = '#e0b050', WOOD = '#6a4a30', WOOD_DARK = '#46301f';
const FIRE = '255, 170, 80', WINDOW = '255, 200, 110', RUNE = '110, 215, 255';
const COATS = ['#8a3a30', '#3a5a7a', '#5a6a3a', '#7a5a2e', '#5a3a6a'];
const BEARDS = ['#c86a2a', '#e8d8b0', '#5a3a24', '#a8a0a0', '#d8a040'];

export function setupDwarfCity(level) {
  const D = level.dwarfCity ?? {};
  area = D.area ? { x: D.area[0] * TILE, y: D.area[2] * TILE, w: D.area[1] * TILE, h: (D.area[3] - D.area[2]) * TILE } : null;
  inCity = false;
  setCaveBackdrop(area ? drawFarWall : null);
  buildings = (D.buildings ?? []).map(([c, r, kind, size], i) => {
    if (!KINDS[kind]) throw new Error(`dwarfCity: unknown building '${kind}'`);
    return { x: c * TILE, y: r * TILE, kind, size: size ?? 1, seed: i * 1.7 };
  });
  lamps = (D.lamps ?? []).map(([c, r], i) => ({ x: c * TILE, y: r * TILE, seed: i * 2.1 }));
  folk = (D.folk ?? []).map(([c, r, range], i) => ({
    home: c * TILE, x: c * TILE, y: r * TILE, range: range * TILE, dir: i % 2 ? 1 : -1, speed: 20 + (i * 7) % 11, pause: i % 3, step: i,
    coat: COATS[i % COATS.length], beard: BEARDS[(i * 3) % BEARDS.length], tool: ['axe', 'pick', 'mug', 'none'][i % 4],
  }));
}

export function updateDwarfCity(dt) {
  for (const f of folk) {
    if (f.pause > 0) { f.pause -= dt; continue; }
    f.x += f.dir * f.speed * dt;
    f.step += dt * 8;
    if ((f.x - f.home) * f.dir > f.range) { f.dir = -f.dir; f.pause = 1 + Math.random() * 3; }
    else if (Math.random() < dt * 0.12) f.pause = 1 + Math.random() * 2;
  }
}

// A message when you first come into the city, otherwise null.
export function dwarfCityNote(p) {
  if (!area) return null;
  const b = boxOf(p);
  const inside = b.x > area.x && b.x + b.w < area.x + area.w && b.y > area.y && b.y < area.y + area.h;
  const msg = inside && !inCity ? 'The city of the dwarves, at the heart of the deep. You\'re safe here' : null;
  inCity = inside;
  return msg;
}

// How much of the city's light reaches (x, y): 1 inside it, fading to 0 a few steps outside the gate.
export function cityGlow(x, y) {
  if (!area) return 0;
  const dx = Math.max(area.x - x, x - area.x - area.w, 0), dy = Math.max(area.y - y, y - area.y - area.h, 0);
  return Math.max(0, 1 - Math.hypot(dx, dy) / (9 * TILE));
}

// ---- The far wall, behind the tiles: it moves slower than the city as you walk, so the cavern feels deep ----

function drawFarWall(ctx, cam, viewW, viewH) {
  if (!area) return;
  const x0 = Math.max(area.x, cam.x), x1 = Math.min(area.x + area.w, cam.x + viewW);
  const y0 = Math.max(area.y, cam.y), y1 = Math.min(area.y + area.h, cam.y + viewH);
  if (x0 >= x1 || y0 >= y1) return;
  ctx.save();
  ctx.beginPath(); ctx.rect(x0, y0, x1 - x0, y1 - y0); ctx.clip();
  const g = ctx.createLinearGradient(0, area.y, 0, area.y + area.h);
  g.addColorStop(0, '#120f1a'); g.addColorStop(0.55, '#2a1c22'); g.addColorStop(1, '#5a2f1c');
  ctx.fillStyle = g; ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
  // Terraces of the city carved in the far wall, their windows lit
  const far = cam.x * 0.55, base = area.y + area.h;
  for (let i = Math.floor((x0 - far) / 150) - 1; far + i * 150 < x1; i++) {
    const h = hash(i), x = far + i * 150, tall = 330 + (h % 5) * 70, w = 118 + (h >> 4) % 30, y = base - tall;
    ctx.fillStyle = '#241a22'; ctx.fillRect(x, y, w, tall);
    ctx.fillStyle = '#30222a'; ctx.fillRect(x - 5, y, w + 10, 7); ctx.fillRect(x - 5, y + tall * 0.45, w + 10, 5);
    ctx.fillStyle = 'rgba(255, 180, 90, 0.5)';
    for (let wy = y + 22; wy < base - 60; wy += 34) {
      for (let k = 0; k < 4; k++) if ((h >> ((k + wy / 34) % 13)) & 1) ctx.fillRect(x + 14 + k * 26, wy, 6, 11);
    }
  }
  // Falls of lava down the far wall
  for (const k of [0.2, 0.47, 0.8]) {
    const x = far * 0.9 + (area.x + area.w * k) * 0.505, w = 20;
    if (x + 60 < x0 || x - 60 > x1) continue;
    const glow = ctx.createLinearGradient(x - 60, 0, x + 60, 0);
    glow.addColorStop(0, 'rgba(255, 110, 30, 0)'); glow.addColorStop(0.5, 'rgba(255, 110, 30, 0.4)'); glow.addColorStop(1, 'rgba(255, 110, 30, 0)');
    ctx.fillStyle = glow; ctx.fillRect(x - 60, area.y, 120, area.h);
    ctx.fillStyle = '#e8641e'; ctx.fillRect(x - w / 2, area.y, w, area.h);
    ctx.fillStyle = '#ffc050'; ctx.fillRect(x - 4, area.y, 5, area.h);
  }
  // Nearer: pillars as thick as houses, floor to roof, with bands of brass
  const near = cam.x * 0.3;
  for (let i = Math.floor((x0 - near) / 420) - 1; near + i * 420 < x1; i++) {
    const x = near + i * 420;
    ctx.fillStyle = '#1c1620'; ctx.fillRect(x, area.y, 74, area.h);
    ctx.fillStyle = '#33283a'; ctx.fillRect(x, area.y, 10, area.h);
    ctx.fillStyle = '#6a4c28';
    for (let y = area.y + 120; y < base; y += 230) { ctx.fillRect(x - 5, y, 84, 8); ctx.fillRect(x - 5, y + 16, 84, 3); }
  }
  ctx.restore();
}
const hash = (i) => ((i * 73856093) ^ 0x5bd1e995) >>> 3;

// ---- Buildings ----

export function drawDwarfCity(ctx, time) {
  for (const b of buildings) {
    const K = KINDS[b.kind], [l, t, w, h] = K.box(b.size);
    if (!onScreen(b.x, b.y, Math.max(-l, l + w) + 8, Math.max(-t, t + h) + 8)) continue;
    stamp(ctx, `dwarf ${b.kind} ${b.size}`, b.x, b.y, [l, t, w, h], (c) => K.draw(c, b.size));
    K.live?.(ctx, b, time);
  }
  for (const l of lamps) if (onScreen(l.x, l.y, 20, 60)) stamp(ctx, 'dwarf brazier', l.x, l.y, [-12, -34, 24, 35], drawBrazier);
  for (const f of folk) if (onScreen(f.x, f.y, 30, 60)) drawDwarf(ctx, f);
}

// What glows, drawn over the dark.
export function drawDwarfCityLights(ctx, time) {
  for (const b of buildings) if (KINDS[b.kind].lights && onScreen(b.x, b.y, 320, 420)) KINDS[b.kind].lights(ctx, b, time);
  for (const l of lamps) {
    if (!onScreen(l.x, l.y, 60, 100)) continue;
    const k = 0.85 + 0.15 * Math.sin(time * 7 + l.seed);
    halo(ctx, l.x, l.y - 38, 62, FIRE, 0.4 * k);
    flame(ctx, l.x, l.y - 32, 7 * k, time + l.seed);
  }
}

function halo(ctx, x, y, r, rgb, a) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, `rgba(${rgb}, ${a})`); g.addColorStop(1, `rgba(${rgb}, 0)`);
  ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
}
function flame(ctx, x, y, r, time) {
  const sway = Math.sin(time * 9) * r * 0.25;
  ctx.fillStyle = '#ff8a2a'; ctx.beginPath(); ctx.moveTo(x - r, y); ctx.quadraticCurveTo(x - r, y - r, x + sway, y - r * 2.4); ctx.quadraticCurveTo(x + r, y - r, x + r, y); ctx.fill();
  ctx.fillStyle = '#ffe08a'; ctx.beginPath(); ctx.moveTo(x - r * 0.5, y); ctx.quadraticCurveTo(x - r * 0.5, y - r * 0.6, x + sway * 0.6, y - r * 1.4); ctx.quadraticCurveTo(x + r * 0.5, y - r * 0.6, x + r * 0.5, y); ctx.fill();
}

function drawBrazier(ctx) {
  ctx.fillStyle = STONE_DARK; ctx.fillRect(-7, -4, 14, 4); ctx.fillRect(-2.5, -24, 5, 22);
  ctx.fillStyle = BRASS; ctx.beginPath(); ctx.moveTo(-10, -33); ctx.lineTo(10, -33); ctx.lineTo(6, -23); ctx.lineTo(-6, -23); ctx.fill();
  ctx.fillStyle = GOLD; ctx.fillRect(-11, -34, 22, 2.5);
}

// A dwarven king in stone, `s` tiles tall, standing at (0, 0): a horned helm, a beard to his belt, and both
// hands on the haft of a great axe. The road to the gate has two smaller ones (delve.js).
export function drawColossus(ctx, s) {
  const k = (s * TILE) / 200; // drawn 200 tall
  ctx.scale(k, k);
  ctx.fillStyle = STONE_DARK; ctx.fillRect(-62, -20, 124, 20); // plinth
  ctx.fillStyle = STONE_LIGHT; ctx.fillRect(-66, -24, 132, 6);
  ctx.fillStyle = BRASS; ctx.fillRect(-62, -10, 124, 3);
  ctx.fillStyle = STONE_DARK; ctx.fillRect(-36, -60, 28, 38); ctx.fillRect(8, -60, 28, 38); // legs
  ctx.fillStyle = STONE; ctx.fillRect(-36, -60, 18, 38); ctx.fillRect(8, -60, 18, 38);
  ctx.beginPath(); ctx.moveTo(-42, -52); ctx.lineTo(-52, -130); ctx.lineTo(-30, -146); ctx.lineTo(30, -146); ctx.lineTo(52, -130); ctx.lineTo(42, -52); ctx.fill(); // body
  ctx.fillStyle = STONE_DARK; ctx.beginPath(); ctx.moveTo(16, -146); ctx.lineTo(30, -146); ctx.lineTo(52, -130); ctx.lineTo(42, -52); ctx.lineTo(20, -52); ctx.fill();
  ctx.fillStyle = BRASS; ctx.fillRect(-45, -76, 90, 9);
  ctx.fillStyle = STONE_LIGHT; ctx.beginPath(); ctx.ellipse(-44, -132, 17, 13, -0.3, 0, TAU); ctx.ellipse(44, -132, 17, 13, 0.3, 0, TAU); ctx.fill(); // shoulders
  ctx.fillStyle = STONE; ctx.fillRect(-21, -176, 42, 34); // head
  ctx.fillStyle = '#2a2630'; ctx.fillRect(-14, -164, 10, 4); ctx.fillRect(4, -164, 10, 4);
  ctx.fillStyle = STONE_LIGHT; ctx.fillRect(-4, -164, 8, 13);
  ctx.beginPath(); ctx.moveTo(-25, -154); ctx.lineTo(25, -154); ctx.lineTo(19, -104); ctx.lineTo(0, -80); ctx.lineTo(-19, -104); ctx.fill(); // beard
  ctx.strokeStyle = STONE; ctx.lineWidth = 2;
  for (const x of [-13, -5, 5, 13]) { ctx.beginPath(); ctx.moveTo(x, -148); ctx.lineTo(x * 0.5, -90); ctx.stroke(); }
  ctx.fillStyle = BRASS; ctx.beginPath(); ctx.moveTo(-26, -168); ctx.quadraticCurveTo(0, -204, 26, -168); ctx.fill(); ctx.fillRect(-28, -171, 56, 6); // helm
  ctx.fillStyle = '#d8ccb4'; // horns
  for (const d of [-1, 1]) { ctx.beginPath(); ctx.moveTo(d * 24, -176); ctx.quadraticCurveTo(d * 46, -176, d * 44, -199); ctx.quadraticCurveTo(d * 36, -184, d * 23, -184); ctx.fill(); }
  ctx.fillStyle = STONE_DARK; ctx.fillRect(-4, -112, 8, 90); // the axe, head down, its haft up to his hands
  ctx.fillStyle = STONE_LIGHT; ctx.beginPath(); ctx.moveTo(-4, -50); ctx.quadraticCurveTo(-30, -56, -32, -26); ctx.quadraticCurveTo(-16, -34, -4, -30); ctx.moveTo(4, -50); ctx.quadraticCurveTo(30, -56, 32, -26); ctx.quadraticCurveTo(16, -34, 4, -30); ctx.fill();
  ctx.fillStyle = STONE; ctx.beginPath(); ctx.ellipse(-3, -106, 12, 8, 0.2, 0, TAU); ctx.ellipse(4, -94, 12, 8, -0.2, 0, TAU); ctx.fill();
}

// Where the windows of each house are, so the stamped picture and the light over it agree.
const HOUSE_WINDOWS = [[-26, -40], [26, -40], [0, -66]];
const HALL_WINDOWS = [-226, -174, -122, 122, 174, 226];

const KINDS = {
  // A squat house of cut stone with a round door and a heavy stepped gable.
  house: {
    box: (s) => [-52 * s, -98 * s, 104 * s, 99 * s],
    draw(ctx, s) {
      ctx.scale(s, s);
      ctx.fillStyle = STONE_DARK; ctx.fillRect(30, -92, 11, 34); // chimney
      ctx.fillStyle = STONE; ctx.fillRect(-42, -56, 84, 56);
      ctx.fillStyle = STONE_DARK; for (const y of [-14, -28, -42]) ctx.fillRect(-42, y, 84, 1.5);
      ctx.fillStyle = STONE_LIGHT; // the gable
      ctx.beginPath(); ctx.moveTo(-50, -54); ctx.lineTo(-50, -62); ctx.lineTo(-32, -62); ctx.lineTo(-32, -72); ctx.lineTo(-17, -72); ctx.lineTo(-17, -82); ctx.lineTo(17, -82); ctx.lineTo(17, -72); ctx.lineTo(32, -72); ctx.lineTo(32, -62); ctx.lineTo(50, -62); ctx.lineTo(50, -54); ctx.fill();
      ctx.fillStyle = BRASS; ctx.fillRect(-50, -56, 100, 3);
      ctx.fillStyle = BRASS; ctx.beginPath(); ctx.arc(0, -16, 17, 0, TAU); ctx.fill();
      ctx.fillStyle = WOOD; ctx.beginPath(); ctx.arc(0, -16, 14, 0, TAU); ctx.fill();
      ctx.fillStyle = WOOD_DARK; ctx.fillRect(-1, -30, 2, 28); ctx.fillRect(-14, -17, 28, 2);
      ctx.fillStyle = STONE_DARK; ctx.fillRect(-18, -4, 36, 4);
      for (const [x, y] of HOUSE_WINDOWS) { ctx.fillStyle = BRASS; ctx.fillRect(x - 8, y - 8, 16, 16); ctx.fillStyle = '#3a2618'; ctx.fillRect(x - 6, y - 6, 12, 12); }
    },
    lights(ctx, b, time) {
      for (const [i, [x, y]] of HOUSE_WINDOWS.entries()) window_(ctx, b.x + x * b.size, b.y + y * b.size, 12 * b.size, 12 * b.size, time, b.seed + i);
    },
  },
  // The alehouse: long and low, great barrels for walls, a mug on its sign.
  alehouse: {
    box: () => [-98, -122, 204, 123],
    draw(ctx) {
      ctx.fillStyle = STONE; ctx.fillRect(-88, -72, 176, 72);
      ctx.fillStyle = WOOD_DARK; ctx.beginPath(); ctx.moveTo(-98, -70); ctx.lineTo(-70, -104); ctx.lineTo(70, -104); ctx.lineTo(98, -70); ctx.fill();
      ctx.fillStyle = BRASS; ctx.fillRect(-98, -73, 196, 4); ctx.fillRect(-70, -106, 140, 4);
      for (const x of [-62, 62]) { // barrel ends set in the wall
        ctx.fillStyle = WOOD; ctx.beginPath(); ctx.arc(x, -30, 25, 0, TAU); ctx.fill();
        ctx.strokeStyle = BRASS; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, -30, 23, 0, TAU); ctx.stroke(); ctx.beginPath(); ctx.arc(x, -30, 13, 0, TAU); ctx.stroke();
        ctx.fillStyle = GOLD; ctx.fillRect(x - 3, -22, 6, 9);
      }
      ctx.fillStyle = BRASS; ctx.beginPath(); ctx.moveTo(-22, 0); ctx.lineTo(-22, -34); ctx.arc(0, -34, 22, Math.PI, 0); ctx.lineTo(22, 0); ctx.fill();
      ctx.fillStyle = WOOD_DARK; ctx.beginPath(); ctx.moveTo(-18, 0); ctx.lineTo(-18, -34); ctx.arc(0, -34, 18, Math.PI, 0); ctx.lineTo(18, 0); ctx.fill();
      ctx.fillStyle = '#2a2630'; ctx.fillRect(84, -98, 22, 3); // the sign
      ctx.fillStyle = WOOD; ctx.fillRect(86, -92, 19, 19);
      ctx.fillStyle = GOLD; ctx.fillRect(90, -86, 9, 10); ctx.fillRect(99, -84, 3, 6); ctx.fillStyle = '#fff4d8'; ctx.fillRect(89, -89, 11, 4);
    },
    lights(ctx, b, time) {
      for (const [i, x] of [-44, -14, 16, 46].entries()) window_(ctx, b.x + x, b.y - 88, 13, 12, time, b.seed + i);
      const k = 0.8 + 0.2 * Math.sin(time * 5);
      ctx.fillStyle = `rgba(${WINDOW}, ${0.45 * k})`; ctx.beginPath(); ctx.moveTo(b.x - 18, b.y); ctx.lineTo(b.x - 18, b.y - 34); ctx.arc(b.x, b.y - 34, 18, Math.PI, 0); ctx.lineTo(b.x + 18, b.y); ctx.fill();
    },
  },
  // The king's hall: a colonnade under a stepped pediment, golden doors three times your height, runes along
  // the frieze, and a crowned hammer over it all.
  hall: {
    box: () => [-292, -282, 584, 283],
    draw(ctx) {
      ctx.fillStyle = STONE_DARK; ctx.fillRect(-288, -10, 576, 10); ctx.fillRect(-270, -186, 540, 180);
      ctx.fillStyle = STONE; ctx.fillRect(-280, -200, 560, 26);
      ctx.beginPath(); ctx.moveTo(-250, -200); ctx.lineTo(-250, -216); ctx.lineTo(-176, -216); ctx.lineTo(-176, -234); ctx.lineTo(-100, -234); ctx.lineTo(-100, -252); ctx.lineTo(100, -252); ctx.lineTo(100, -234); ctx.lineTo(176, -234); ctx.lineTo(176, -216); ctx.lineTo(250, -216); ctx.lineTo(250, -200); ctx.fill();
      ctx.fillStyle = STONE_LIGHT; ctx.fillRect(-286, -204, 572, 5); ctx.fillRect(-100, -254, 200, 4);
      ctx.fillStyle = BRASS; ctx.fillRect(-280, -178, 560, 5); ctx.fillRect(-250, -218, 74, 3); ctx.fillRect(176, -218, 74, 3); ctx.fillRect(-176, -236, 76, 3); ctx.fillRect(100, -236, 76, 3);
      for (const x of HALL_WINDOWS) { ctx.fillStyle = BRASS; ctx.fillRect(x - 11, -138, 22, 86); ctx.fillStyle = '#3a2618'; ctx.fillRect(x - 8, -135, 16, 80); }
      for (const x of [-252, -200, -148, -96, 96, 148, 200, 252]) { // columns
        ctx.fillStyle = STONE; ctx.fillRect(x - 11, -174, 22, 166);
        ctx.fillStyle = STONE_LIGHT; ctx.fillRect(x - 11, -174, 5, 166); ctx.fillRect(x - 15, -174, 30, 9); ctx.fillRect(x - 15, -20, 30, 11);
        ctx.fillStyle = BRASS; ctx.fillRect(x - 12, -96, 24, 5);
      }
      // The doors
      ctx.fillStyle = STONE_LIGHT; ctx.beginPath(); ctx.moveTo(-66, -8); ctx.lineTo(-66, -112); ctx.lineTo(-36, -160); ctx.lineTo(36, -160); ctx.lineTo(66, -112); ctx.lineTo(66, -8); ctx.fill();
      ctx.fillStyle = BRASS; ctx.beginPath(); ctx.moveTo(-54, -8); ctx.lineTo(-54, -108); ctx.lineTo(-29, -148); ctx.lineTo(29, -148); ctx.lineTo(54, -108); ctx.lineTo(54, -8); ctx.fill();
      ctx.fillStyle = GOLD; ctx.fillRect(-48, -100, 42, 40); ctx.fillRect(6, -100, 42, 40); ctx.fillRect(-48, -54, 42, 40); ctx.fillRect(6, -54, 42, 40);
      ctx.fillStyle = '#6a4a20'; ctx.fillRect(-1.5, -148, 3, 140);
      ctx.beginPath(); ctx.arc(-9, -57, 4, 0, TAU); ctx.arc(9, -57, 4, 0, TAU); ctx.fill();
      // The crowned hammer
      ctx.fillStyle = GOLD; ctx.fillRect(-4, -246, 8, 38); ctx.fillRect(-19, -248, 38, 15);
      ctx.beginPath(); ctx.moveTo(-15, -256); ctx.lineTo(-17, -274); ctx.lineTo(-7, -264); ctx.lineTo(0, -280); ctx.lineTo(7, -264); ctx.lineTo(17, -274); ctx.lineTo(15, -256); ctx.fill();
    },
    lights(ctx, b, time) {
      for (const [i, x] of HALL_WINDOWS.entries()) window_(ctx, b.x + x, b.y - 95, 16, 80, time, i);
      halo(ctx, b.x, b.y - 80, 150, WINDOW, 0.26);
      for (let i = 0; i < 20; i++) { // runes along the frieze, a slow light running through them
        const k = 0.45 + 0.45 * Math.sin(time * 1.5 - i * 0.5), x = b.x - 256 + i * 27;
        ctx.fillStyle = `rgba(${RUNE}, ${Math.max(0.15, k)})`;
        ctx.fillRect(x, b.y - 195, 2.5, 13); ctx.fillRect(x + 2, b.y - 195 + (i * 5) % 9, 6, 2.5);
      }
      const p = 0.7 + 0.3 * Math.sin(time * 1.1);
      halo(ctx, b.x, b.y - 262, 44, '255, 215, 120', 0.4 * p);
    },
  },
  colossus: {
    box: (s) => [-s * TILE * 0.36, -s * TILE, s * TILE * 0.72, s * TILE + 1],
    draw: (ctx, s) => drawColossus(ctx, s),
    lights(ctx, b, time) {
      const k = (b.size * TILE) / 200, a = 0.6 + 0.4 * Math.sin(time * 0.9 + b.seed);
      ctx.fillStyle = `rgba(${RUNE}, ${a})`; ctx.fillRect(b.x - 14 * k, b.y - 164 * k, 10 * k, 3.5 * k); ctx.fillRect(b.x + 4 * k, b.y - 164 * k, 10 * k, 3.5 * k);
    },
  },
  // The great forge: a furnace with a dragon's mouth full of lava, a hood and chimney, and a trip hammer that never stops.
  forge: {
    box: () => [-136, -198, 272, 199],
    draw(ctx) {
      ctx.fillStyle = STONE_DARK; ctx.fillRect(-26, -196, 52, 80);
      ctx.fillStyle = STONE; ctx.beginPath(); ctx.moveTo(-88, 0); ctx.lineTo(-88, -84); ctx.lineTo(-40, -132); ctx.lineTo(40, -132); ctx.lineTo(88, -84); ctx.lineTo(88, 0); ctx.fill();
      ctx.fillStyle = STONE_LIGHT; ctx.fillRect(-94, -88, 188, 6); ctx.fillRect(-42, -136, 84, 6);
      ctx.fillStyle = BRASS; ctx.fillRect(-88, -78, 176, 4); ctx.fillRect(-28, -170, 56, 5);
      ctx.fillStyle = '#2a1410'; ctx.beginPath(); ctx.moveTo(-50, 0); ctx.lineTo(-50, -34); ctx.arc(0, -34, 50, Math.PI, 0); ctx.lineTo(50, 0); ctx.fill();
      ctx.fillStyle = STONE_LIGHT; for (let i = 0; i < 6; i++) { const x = -40 + i * 16; ctx.beginPath(); ctx.moveTo(x - 6, -72 + Math.abs(i - 2.5) * 8); ctx.lineTo(x + 6, -72 + Math.abs(i - 2.5) * 8); ctx.lineTo(x, -54 + Math.abs(i - 2.5) * 6); ctx.fill(); }
      ctx.fillStyle = '#4a3a34'; ctx.fillRect(98, -14, 32, 14); ctx.fillRect(108, -22, 26, 9); // anvil block of the trip hammer
      ctx.fillStyle = WOOD_DARK; ctx.fillRect(100, -70, 8, 58);
    },
    live(ctx, b, time) { // the trip hammer: up slowly, down all at once
      const t = (time * 0.7) % 1, a = t < 0.75 ? -0.55 * (t / 0.75) : -0.55 * (1 - (t - 0.75) / 0.06);
      ctx.save(); ctx.translate(b.x + 104, b.y - 58); ctx.rotate(Math.min(0, a) + 0.45);
      ctx.fillStyle = WOOD; ctx.fillRect(-26, -4, 50, 8);
      ctx.fillStyle = '#8a8694'; ctx.fillRect(10, -10, 16, 32);
      ctx.restore();
    },
    lights(ctx, b, time) {
      const k = 0.85 + 0.15 * Math.sin(time * 4);
      halo(ctx, b.x, b.y - 30, 190, '255, 120, 40', 0.45 * k);
      const g = ctx.createLinearGradient(0, b.y - 50, 0, b.y);
      g.addColorStop(0, 'rgba(255, 120, 30, 0.2)'); g.addColorStop(1, '#ffb040');
      ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(b.x - 46, b.y); ctx.lineTo(b.x - 46, b.y - 30); ctx.quadraticCurveTo(b.x, b.y - 62 - 6 * k, b.x + 46, b.y - 30); ctx.lineTo(b.x + 46, b.y); ctx.fill();
      for (let i = 0; i < 4; i++) flame(ctx, b.x - 33 + i * 22, b.y, 9 + 2 * Math.sin(time * 6 + i * 2), time + i);
      const t = (time * 0.7) % 1;
      if (t > 0.8) { ctx.fillStyle = `rgba(255, 220, 120, ${1 - (t - 0.8) / 0.2})`; for (let i = 0; i < 7; i++) { const d = (t - 0.8) * 160; ctx.fillRect(b.x + 121 + Math.cos(i * 0.9 - 0.2) * d, b.y - 24 - Math.sin(i * 0.5) * d, 2.5, 2.5); } }
      ctx.fillStyle = 'rgba(255, 170, 80, 0.8)';
      for (let i = 0; i < 6; i++) { const u = (time * 0.35 + i / 6) % 1; ctx.fillRect(b.x + Math.sin(u * 8 + i) * 14, b.y - 196 - u * 80, 2.2, 2.2); }
    },
  },
  anvil: {
    box: () => [-20, -30, 40, 31],
    draw(ctx) {
      ctx.fillStyle = WOOD_DARK; ctx.fillRect(-9, -12, 18, 12);
      ctx.fillStyle = '#7a7686'; ctx.fillRect(-6, -18, 12, 7); ctx.beginPath(); ctx.moveTo(-18, -26); ctx.lineTo(14, -26); ctx.lineTo(14, -18); ctx.lineTo(-8, -18); ctx.fill();
      ctx.fillStyle = '#a8a4b4'; ctx.fillRect(-18, -27, 32, 2);
    },
  },
  // The lift: a brass cage in a shaft that runs up through the roof. Push up in it (it's an exit in the level data).
  lift: {
    box: () => [-52, -270, 104, 271],
    draw(ctx) {
      ctx.fillStyle = '#17131c'; ctx.fillRect(-36, -270, 72, 270);
      ctx.fillStyle = STONE; ctx.fillRect(-50, -132, 14, 132); ctx.fillRect(36, -132, 14, 132);
      ctx.fillStyle = STONE_LIGHT; ctx.fillRect(-52, -140, 104, 10);
      ctx.fillStyle = BRASS; ctx.fillRect(-50, -36, 14, 4); ctx.fillRect(36, -36, 14, 4); ctx.fillRect(-34, -270, 3, 270); ctx.fillRect(31, -270, 3, 270);
      ctx.fillStyle = '#5a5664'; ctx.fillRect(-1.5, -270, 3, 190);
      ctx.fillStyle = WOOD; ctx.fillRect(-30, -6, 60, 6);
      ctx.fillStyle = BRASS; ctx.fillRect(-30, -84, 60, 6); ctx.fillRect(-30, -84, 3, 80); ctx.fillRect(27, -84, 3, 80);
      ctx.strokeStyle = BRASS; ctx.lineWidth = 1.5;
      ctx.beginPath(); for (let i = 0; i < 4; i++) { ctx.moveTo(-28 + i * 14, -78); ctx.lineTo(-14 + i * 14, -58); ctx.moveTo(-14 + i * 14, -78); ctx.lineTo(-28 + i * 14, -58); } ctx.stroke();
      ctx.fillStyle = GOLD; ctx.beginPath(); ctx.arc(0, -92, 11, 0, TAU); ctx.fill(); ctx.fillStyle = '#17131c'; ctx.beginPath(); ctx.arc(0, -92, 4, 0, TAU); ctx.fill();
    },
    lights(ctx, b, time) {
      halo(ctx, b.x, b.y - 60, 54, WINDOW, 0.34);
      const k = (time * 0.8) % 1; // arrows of light running up the shaft
      ctx.strokeStyle = `rgba(${RUNE}, ${0.9 * (1 - k)})`; ctx.lineWidth = 2.5;
      for (let i = 0; i < 3; i++) { const y = b.y - 112 - (i + k) * 26; ctx.beginPath(); ctx.moveTo(b.x - 9, y + 7); ctx.lineTo(b.x, y); ctx.lineTo(b.x + 9, y + 7); ctx.stroke(); }
    },
  },
  // The chandelier: a mass of crystal bigger than a house hanging from the roof on chains. Size: how many tiles of chain.
  chandelier: {
    box: (s) => [-94, -40, 188, s * TILE + 172],
    draw(ctx, s) {
      const y = s * TILE;
      ctx.strokeStyle = '#8a6a34'; ctx.lineWidth = 4;
      ctx.beginPath(); for (const d of [-1, 0, 1]) { ctx.moveTo(d * 14, -40); ctx.lineTo(d * 66, y); } ctx.stroke();
      ctx.fillStyle = BRASS; ctx.beginPath(); ctx.ellipse(0, y + 4, 88, 13, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = '#4a3820'; ctx.beginPath(); ctx.ellipse(0, y + 2, 76, 8, 0, 0, TAU); ctx.fill();
      for (const [x, w, h] of CHANDELIER) {
        ctx.fillStyle = '#7aa8d8'; ctx.beginPath(); ctx.moveTo(x - w, y); ctx.lineTo(x, y + h); ctx.lineTo(x + w, y); ctx.fill();
        ctx.fillStyle = '#c8e8ff'; ctx.beginPath(); ctx.moveTo(x - w, y); ctx.lineTo(x, y + h); ctx.lineTo(x - w * 0.2, y); ctx.fill();
      }
    },
    lights(ctx, b, time) {
      const y = b.y + b.size * TILE, k = 0.85 + 0.15 * Math.sin(time * 0.8);
      halo(ctx, b.x, y + 40, 280, '170, 215, 255', 0.42 * k);
      ctx.fillStyle = `rgba(235, 248, 255, ${0.6 * k})`;
      for (const [x, w, h] of CHANDELIER) { ctx.beginPath(); ctx.moveTo(b.x + x - w * 0.6, y + 4); ctx.lineTo(b.x + x, y + h * 0.9); ctx.lineTo(b.x + x + w * 0.5, y + 4); ctx.fill(); }
    },
  },
};
const CHANDELIER = [[-62, 13, 56], [62, 13, 56], [-36, 17, 92], [36, 17, 92], [0, 24, 136]]; // [x, half width, length]

function window_(ctx, x, y, w, h, time, seed) {
  const k = 0.8 + 0.2 * Math.sin(time * 2.3 + seed * 3);
  ctx.fillStyle = `rgba(${WINDOW}, ${0.85 * k})`; ctx.fillRect(x - w / 2, y - h / 2, w, h);
  ctx.fillStyle = 'rgba(60, 36, 20, 0.8)'; ctx.fillRect(x - 0.8, y - h / 2, 1.6, h); ctx.fillRect(x - w / 2, y - 0.8, w, 1.6);
}

// One of the dwarves: short and broad, a beard to the belt, a pointed hood or a helm, something in hand.
export function drawDwarf(ctx, f) {
  const { x, y, dir: d } = f, step = f.pause > 0 ? 0 : Math.sin(f.step) * 2.5;
  ctx.fillStyle = '#2e2430'; ctx.fillRect(x - 7 + step, y - 6, 6, 6); ctx.fillRect(x + 1 - step, y - 6, 6, 6);
  ctx.fillStyle = f.coat; ctx.beginPath(); ctx.moveTo(x - 10, y - 5); ctx.lineTo(x - 9, y - 19); ctx.lineTo(x + 9, y - 19); ctx.lineTo(x + 10, y - 5); ctx.fill();
  ctx.fillStyle = BRASS; ctx.fillRect(x - 10, y - 10, 20, 2.5);
  ctx.fillStyle = '#d8a480'; ctx.beginPath(); ctx.arc(x + d, y - 23, 6, 0, TAU); ctx.fill();
  ctx.fillStyle = f.beard; ctx.beginPath(); ctx.moveTo(x + d - 6.5, y - 23); ctx.lineTo(x + d + 6.5, y - 23); ctx.lineTo(x + d * 3 + 2, y - 10); ctx.lineTo(x + d * 3 - 3, y - 10); ctx.fill();
  ctx.fillStyle = '#c08060'; ctx.beginPath(); ctx.arc(x + d * 5, y - 23, 2, 0, TAU); ctx.fill(); // nose
  ctx.fillStyle = '#1e1a22'; ctx.fillRect(x + d * 3.5 - 0.8, y - 26, 1.6, 1.8);
  if (f.helm) { ctx.fillStyle = BRASS; ctx.beginPath(); ctx.arc(x + d, y - 26, 7, Math.PI, 0); ctx.fill(); ctx.fillRect(x + d - 8, y - 27, 16, 2); }
  else { ctx.fillStyle = f.coat; ctx.beginPath(); ctx.moveTo(x + d - 7, y - 25); ctx.lineTo(x - d * 5, y - 37); ctx.lineTo(x + d + 7, y - 26); ctx.fill(); }
  const hx = x + d * 10, hy = y - 13;
  if (f.tool === 'axe' || f.tool === 'pick') {
    ctx.fillStyle = WOOD; ctx.fillRect(hx - 1, hy - 14, 2, 22);
    ctx.fillStyle = '#a8a4b4';
    if (f.tool === 'axe') { ctx.beginPath(); ctx.moveTo(hx, hy - 14); ctx.quadraticCurveTo(hx + d * 9, hy - 16, hx + d * 9, hy - 4); ctx.lineTo(hx, hy - 7); ctx.fill(); }
    else { ctx.beginPath(); ctx.moveTo(hx - 9, hy - 9); ctx.quadraticCurveTo(hx, hy - 18, hx + 9, hy - 9); ctx.quadraticCurveTo(hx, hy - 14, hx - 9, hy - 9); ctx.fill(); }
  } else if (f.tool === 'mug') { ctx.fillStyle = GOLD; ctx.fillRect(hx - 3, hy - 3, 6, 7); ctx.fillStyle = '#fff4d8'; ctx.fillRect(hx - 3.5, hy - 5, 7, 3); }
}
