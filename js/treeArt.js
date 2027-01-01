// How the great tree itself looks: its trunk and boughs, the leafy dark inside its crown, and every tile it's made of
// (living wood `W`, leaves `F`, planks `J`, the hollow `h` and the crown's air `l`: see levels/meadow/index.js).
//
// It's far too big and too detailed to paint every frame, so it's painted a square at a time, each once, and the squares
// on screen are stamped every frame. Shapes that reach over a square's edge are painted in both, so no seam shows.
import { TILE, letterAt, isSolid } from './level.js';
import { view } from './view.js';

const TAU = Math.PI * 2;
const SIDE = 256;  // a square, in world units (8 x 8 tiles)
const KEEP = 26;   // squares kept; the least recently seen go first
const BARK = '#5f4532', BARK_DARK = '#3d2b24', BARK_LIGHT = '#7f6046', MOSS = '#6fae58', MOSS_DARK = '#477a45';
const LEAF = '#2f6e48', LEAF_DARK = '#1e4c3a', LEAF_DEEP = '#173b32', LEAF_LIGHT = '#4a9a5c', LEAF_TIP = '#86c874';

let trunks = [], boughs = [], right = 0; // right: the tree's east edge, in world units
let squares = new Map(), scale = 0;

// shape: { trunks: its stems (the last is the great one), each [[x, y, half width]...] from the top down, boughs: [{ x, y, dx, dy, w }] }, in world units.
export function setTreeShape(shape, edge) {
  ({ trunks, boughs } = shape);
  right = edge;
  squares.clear();
}

const hash = (a, b) => { let h = (a * 374761393 + b * 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return (h ^ (h >>> 16)) >>> 0; };

// The crown's inside, by height: golden light in the court, storm in the hollow, green dusk further down. [world row, r, g, b]
const AIR = [[12, 116, 140, 92], [34, 92, 128, 92], [45, 62, 92, 84], [50, 36, 52, 68], [68, 34, 52, 66], [80, 32, 62, 60], [100, 36, 66, 58], [118, 58, 80, 58], [136, 62, 74, 54]];
function airAt(row, k = 1) {
  let i = 1;
  while (i < AIR.length - 1 && AIR[i][0] < row) i++;
  const a = AIR[i - 1], b = AIR[i], t = Math.max(0, Math.min(1, (row - a[0]) / (b[0] - a[0])));
  return `rgb(${[1, 2, 3].map((j) => Math.round((a[j] + (b[j] - a[j]) * t) * k)).join(',')})`;
}

export function drawTree(ctx) {
  if (view.x > right) return;
  const m = ctx.getTransform(), s = m.a;
  if (Math.abs(s - scale) > 1e-3) { squares.clear(); scale = s; }
  const x1 = Math.min(right, view.x + view.w), y1 = view.y + view.h;
  for (let j = Math.floor(view.y / SIDE); j * SIDE < y1; j++) {
    for (let i = Math.max(0, Math.floor(view.x / SIDE)); i * SIDE < x1; i++) {
      const key = i + ' ' + j;
      let pic = squares.get(key);
      if (pic === undefined) {
        pic = paintSquare(i * SIDE, j * SIDE, s);
        if (squares.size >= KEEP) squares.delete(squares.keys().next().value);
      } else squares.delete(key);
      squares.set(key, pic);
      if (!pic) continue;
      const px = Math.round(i * SIDE * s + m.e), py = Math.round(j * SIDE * s + m.f);
      ctx.drawImage(pic, (px - m.e) / s, (py - m.f) / s, pic.width / s, pic.height / s);
    }
  }
}

function paintSquare(x, y, s) {
  const c0 = x / TILE - 2, r0 = y / TILE - 2, n = SIDE / TILE + 4, tiles = [];
  for (let r = r0; r < r0 + n; r++) for (let c = c0; c < c0 + n; c++) {
    const k = letterAt(c, r);
    if ('WFJhl'.includes(k)) tiles.push({ c, r, x: c * TILE, y: r * TILE, k });
  }
  const wood = trunks.some((t) => [0, 0.5, 1].some((k) => { const p = at(t, y + SIDE * k); return p && p.x + p.w + 300 > x && p.x - p.w - 300 < x + SIDE; }));
  if (!tiles.length && !wood) return null;
  const pic = document.createElement('canvas');
  pic.width = pic.height = Math.ceil(SIDE * s) + 1;
  const ctx = pic.getContext('2d');
  ctx.setTransform(s, 0, 0, s, -x * s, -y * s);
  const box = { x: x - 70, y: y - 70, w: SIDE + 140, h: SIDE + 140 };
  crownAir(ctx, tiles);
  drawBoughs(ctx, box, false);
  for (const t of trunks) drawTrunk(ctx, box, t);
  drawBoughs(ctx, box, true);
  hollow(ctx, tiles.filter((t) => t.k === 'h' || (t.k === 'W' && inHollow(t))));
  leaves(ctx, tiles.filter((t) => t.k === 'F'));
  for (const t of tiles) if (t.k === 'W') wooden(ctx, t);
  for (const t of tiles) if (t.k === 'J') deck(ctx, t);
  return pic;
}

const open = (c, r) => !isSolid(c * TILE + 1, r * TILE + 1);
const inHollow = (t) => letterAt(t.c + 1, t.r) === 'h' || letterAt(t.c - 1, t.r) === 'h' || letterAt(t.c, t.r - 1) === 'h' || letterAt(t.c, t.r + 1) === 'h';
const blob = (ctx, color, x, y, r) => { ctx.fillStyle = color; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); };

// ---- Behind the tiles ----

// The dark of leaves behind leaves, inside the crown.
function crownAir(ctx, tiles) {
  const inside = tiles.filter((t) => t.k !== 'h' && !(t.k === 'W' && letterAt(t.c, t.r - 1) !== 'l'));
  for (const t of inside) {
    if (t.k !== 'l' && t.k !== 'W' && !(letterAt(t.c, t.r - 1) === 'l' || letterAt(t.c - 1, t.r) === 'l' || letterAt(t.c + 1, t.r) === 'l' || letterAt(t.c, t.r + 1) === 'l')) continue;
    ctx.fillStyle = airAt(t.r); ctx.fillRect(t.x - 0.5, t.y - 0.5, TILE + 1, TILE + 1);
  }
  for (const [k, size] of [[0.84, 22], [1, 18]]) { // where the sky shows through, its edge is all leaves
    for (const t of inside) if (t.k === 'l') for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      if (letterAt(t.c + dc, t.r + dr) !== '.') continue;
      const h = hash(t.c * 5 + dc, t.r * 3 + dr), off = ((h >> 3) % 15) - 7;
      blob(ctx, airAt(t.r, k), t.x + 16 + dc * 15 + dr * off, t.y + 16 + dr * 15 + dc * off, size + (h >> 8) % 7);
    }
  }
  for (const [mod, k, size] of [[5, 0.86, 44], [4, 1.13, 26], [7, 1.28, 13]]) {
    for (const t of inside) {
      const h = hash(t.c * 3 + mod, t.r);
      if (h % mod || t.k !== 'l' || letterAt(t.c, t.r + 2) === '.') continue;
      const x = t.x + (h >> 4) % TILE, y = t.y + (h >> 9) % TILE, r = size * (0.7 + ((h >> 14) % 10) / 16);
      ctx.fillStyle = airAt(t.r, k);
      ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.arc(x + r * 0.8, y + r * 0.35, r * 0.7, 0, TAU); ctx.arc(x - r * 0.7, y + r * 0.4, r * 0.65, 0, TAU); ctx.fill();
    }
  }
}

// Half a stem's width at a height, and its middle (null where there's none).
function at(trunk, y) {
  if (!trunk.length || y < trunk[0][1] || y > trunk[trunk.length - 1][1]) return null;
  let i = 1;
  while (i < trunk.length - 1 && trunk[i][1] < y) i++;
  const a = trunk[i - 1], b = trunk[i], t = (y - a[1]) / (b[1] - a[1] || 1);
  return { x: a[0] + (b[0] - a[0]) * t, w: a[2] + (b[2] - a[2]) * t };
}

function drawTrunk(ctx, box, trunk) {
  const step = 16, ys = [];
  for (let y = Math.floor(box.y / step) * step; y <= box.y + box.h + step; y += step) if (at(trunk, y)) ys.push(y);
  if (ys.length < 2) return;
  const wave = (y, i) => Math.sin(y * 0.011 + i * 2.1) * 9 + Math.sin(y * 0.031 + i) * 4;
  const strip = (k0, k1, color, i) => { // a strip of it, from one fraction of its width to another
    ctx.fillStyle = color; ctx.beginPath();
    ys.forEach((y, n) => { const p = at(trunk, y); ctx[n ? 'lineTo' : 'moveTo'](p.x + p.w * k0 + wave(y, i), y); });
    for (const y of [...ys].reverse()) { const p = at(trunk, y); ctx.lineTo(p.x + p.w * k1 + wave(y, i + 1), y); }
    ctx.fill();
  };
  strip(-1, 1, BARK, 0);
  strip(-1, -0.72, BARK_LIGHT, 0); strip(0.62, 1, BARK_DARK, 1); strip(0.4, 0.66, '#4e382b', 1);
  ctx.lineCap = 'round';
  for (let i = 0; i < 19; i++) { // the furrows of its bark
    const k = -0.94 + i * 0.104;
    ctx.strokeStyle = i % 3 ? 'rgba(40, 26, 22, 0.55)' : 'rgba(150, 118, 86, 0.32)'; ctx.lineWidth = 2 + (i * 7) % 5;
    ctx.beginPath();
    let on = false;
    for (const y of ys) {
      if (hash(i, Math.floor(y / 96)) % 6 === 0) { on = false; continue; }
      const p = at(trunk, y), x = p.x + p.w * k + wave(y, i * 1.7);
      ctx[on ? 'lineTo' : 'moveTo'](x, y); on = true;
    }
    ctx.stroke();
  }
  for (let j = Math.floor(box.y / 190); j * 190 < box.y + box.h + 190; j++) { // knots, shelves of fungus, patches of moss
    for (let q = 0; q < 2; q++) {
      const h = hash(j, q + 5), y = j * 190 + (h % 150), p = at(trunk, y);
      if (!p || p.w < 60) continue;
      const x = p.x + p.w * (((h >> 8) % 150) / 100 - 0.75), kind = (h >> 5) % 3;
      if (kind === 0) {
        ctx.fillStyle = BARK_DARK; ctx.beginPath(); ctx.ellipse(x, y, 17, 25, 0.1, 0, TAU); ctx.fill();
        ctx.strokeStyle = BARK_LIGHT; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(x, y, 21, 30, 0.1, 0, TAU); ctx.stroke();
        ctx.fillStyle = '#221814'; ctx.beginPath(); ctx.ellipse(x + 2, y + 3, 9, 15, 0.1, 0, TAU); ctx.fill();
      } else if (kind === 1) for (let i = 0; i < 3; i++) {
        ctx.fillStyle = '#8c5a3a'; ctx.beginPath(); ctx.ellipse(x + (i % 2) * 14, y + i * 15, 20 - i * 3, 7, 0, Math.PI, 0); ctx.fill();
        ctx.fillStyle = '#e0b070'; ctx.fillRect(x + (i % 2) * 14 - 20 + i * 3, y + i * 15 - 1, 40 - i * 6, 2.5);
      } else for (let i = 0; i < 5; i++) blob(ctx, i % 2 ? 'rgba(90, 150, 80, 0.5)' : 'rgba(70, 116, 66, 0.55)', x + ((h >> i) % 40) - 20, y + i * 9, 11 - i);
    }
  }
}

// Boughs growing out of it, behind everything you climb on. front: the ones that leave the trunk on this side of it.
function drawBoughs(ctx, box, front) {
  boughs.forEach((b, n) => {
    if ((n % 2 === 0) !== front) return;
    const x0 = Math.min(b.x, b.x + b.dx) - 90, x1 = Math.max(b.x, b.x + b.dx) + 90, y0 = Math.min(b.y, b.y + b.dy) - 90, y1 = Math.max(b.y, b.y + b.dy) + 90;
    if (x1 < box.x || x0 > box.x + box.w || y1 < box.y || y0 > box.y + box.h) return;
    const spot = (t) => [b.x + b.dx * t, b.y + b.dy * (1 - (1 - t) ** 1.7) + Math.sin(t * 9 + n) * 7 * t, b.w * (1 - t * 0.82)];
    const line = (off, wide, color) => {
      ctx.fillStyle = color; ctx.beginPath();
      for (let i = 0; i <= 20; i++) { const [x, y, w] = spot(i / 20); ctx[i ? 'lineTo' : 'moveTo'](x, y + w * (off - wide)); }
      for (let i = 20; i >= 0; i--) { const [x, y, w] = spot(i / 20); ctx.lineTo(x, y + w * (off + wide)); }
      ctx.fill();
    };
    for (const [r, color, dy] of [[0.5, BARK_DARK, 0], [0.36, '#4e382b', -0.1]]) blob(ctx, color, b.x, b.y + dy * b.w, r * b.w); // where it leaves the trunk
    line(0, 0.5, BARK_DARK); line(-0.1, 0.36, '#4e382b'); line(-0.3, 0.12, BARK);
    const [tx, ty] = spot(1), out = letterAt(Math.floor(tx / TILE), Math.floor(ty / TILE)) === '.';
    for (let i = 0; i < 9; i++) { // leaves at its end and along it
      const h = hash(n, i), t = i < 5 ? 1 : 0.35 + i * 0.07, [x, y] = spot(t), r = i < 5 ? 26 + h % 18 : 13 + h % 8;
      const bx = x + (i < 5 ? Math.cos(i * 1.3) * 34 : 0), by = y + (i < 5 ? Math.sin(i * 1.3) * 22 : -8);
      blob(ctx, out ? LEAF_DARK : 'rgba(24, 58, 46, 0.9)', bx, by + 4, r); blob(ctx, out ? LEAF : 'rgba(40, 88, 62, 0.9)', bx - 4, by - 5, r * 0.72);
    }
  });
}

// Inside the trunk: dark wood, its grain running up, sap glowing in the cracks.
function hollow(ctx, tiles) {
  for (const t of tiles) { ctx.fillStyle = '#2a1c1a'; ctx.fillRect(t.x - 0.5, t.y - 0.5, TILE + 1, TILE + 1); }
  for (const t of tiles) {
    if (t.k !== 'h') continue;
    const h = hash(t.c, Math.floor((t.r + (t.c * 5) % 9) / 9)), x = t.x + 4 + h % 22;
    ctx.fillStyle = h % 2 ? '#38261f' : '#22161a'; ctx.fillRect(x, t.y, 4 + (h >> 6) % 5, TILE);
    if (h % 9 === 0) { ctx.fillStyle = 'rgba(255, 180, 70, 0.10)'; ctx.fillRect(x - 5, t.y, 12, TILE); ctx.fillStyle = '#c8882c'; ctx.fillRect(x + 1, t.y, 2, TILE); }
    if (!open(t.c, t.r - 1)) { ctx.fillStyle = 'rgba(10, 6, 8, 0.45)'; ctx.fillRect(t.x, t.y, TILE, 9); }
  }
}

// ---- The tiles ----

// Leaves, thick enough to stand on: one soft mass, like the thunderclouds (level.js), lit along its top.
function leaves(ctx, tiles) {
  const T = tiles.map((t) => ({ ...t, h: hash(t.c, t.r), up: open(t.c, t.r - 1), down: open(t.c, t.r + 1), left: open(t.c - 1, t.r), right: open(t.c + 1, t.r) }));
  for (const { x, y, h, down } of T) if (down) { blob(ctx, LEAF_DEEP, x + 8, y + 24, 14 + (h >> 5) % 6); blob(ctx, LEAF_DARK, x + 25, y + 22, 14 + (h >> 7) % 5); }
  for (const { x, y, h, left, right: rt } of T) { if (left) blob(ctx, LEAF_DARK, x + 7, y + 14, 14 + (h >> 4) % 5); if (rt) blob(ctx, LEAF_DARK, x + 25, y + 18, 14 + (h >> 6) % 5); }
  for (const { x, y, h, up } of T) if (up) { blob(ctx, LEAF_LIGHT, x + 8, y + 10, 12 + h % 4); blob(ctx, LEAF_LIGHT, x + 24, y + 11, 12 + (h >> 3) % 4); }
  for (const { x, y, h, up } of T) if (up) { blob(ctx, LEAF, x + 8, y + 15, 12 + h % 4); blob(ctx, LEAF, x + 24, y + 16, 12 + (h >> 3) % 4); }
  for (const { x, y, up, down, left, right: rt } of T) {
    const l = left ? 8 : -1, t = up ? 14 : -1;
    ctx.fillStyle = LEAF; ctx.fillRect(x + l, y + t, TILE + (rt ? -8 : 1) - l, TILE + (down ? -8 : 1) - t);
  }
  for (const { x, y, h, up, down } of T) { // clumps, across the tiles
    if (up || down || h % 3) continue;
    const s = 13 + (h >> 4) % 10, bx = x + (h >> 2) % TILE, by = y + 8 + (h >> 7) % 18;
    blob(ctx, LEAF_DARK, bx + 2, by + 5, s); blob(ctx, h % 2 ? '#37794f' : '#2b6644', bx, by, s * 0.9);
  }
  for (const { x, y, h, up } of T) { // single leaves
    for (let i = 0; i < 3; i++) {
      const lx = x + (h >> (i * 5)) % TILE, ly = y + (up && i === 0 ? 1 : 12) + (h >> (i * 4 + 3)) % (up && i === 0 ? 6 : 18);
      ctx.fillStyle = up && i === 0 ? LEAF_TIP : i % 2 ? LEAF_LIGHT : LEAF_DARK;
      ctx.beginPath(); ctx.ellipse(lx, ly, 5, 2.3, (h >> i) % 3 - 1, 0, TAU); ctx.fill();
    }
  }
}

// Living wood: a mossy bough where it's one row thick, otherwise solid trunk.
function wooden(ctx, t) {
  const { c, r, x, y } = t, h = hash(c, r);
  const up = open(c, r - 1), down = open(c, r + 1), left = open(c - 1, r), rt = open(c + 1, r);
  if (up && down) {
    const thin = left || rt ? 15 : 0, u = y + 25; // its ends are rounder, and point up a little
    ctx.fillStyle = BARK_DARK; ctx.beginPath(); ctx.moveTo(x - 0.5, y + 1); ctx.lineTo(x + TILE + 0.5, y + 1);
    ctx.lineTo(x + TILE + 0.5, rt ? y + 10 : u); ctx.quadraticCurveTo(x + 16, u + 7 - thin * 0.2, x - 0.5, left ? y + 10 : u); ctx.fill();
    ctx.fillStyle = BARK; ctx.fillRect(x + (left ? 2 : -0.5), y + 2, TILE + (left ? -2 : 1) - (rt ? 2 : 0), 14 - thin * 0.3);
    ctx.fillStyle = BARK_LIGHT; ctx.fillRect(x + h % 12, y + 9 + h % 4, 13, 1.6);
    if (h % 4 === 0) { ctx.strokeStyle = MOSS_DARK; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(x + 14, y + 24); ctx.quadraticCurveTo(x + 18, y + 36, x + 12, y + 40 + h % 16); ctx.stroke(); } // a creeper
    if (left || rt) for (const [dx, dy, s] of [[3, 6, 9], [-6, 12, 7], [-3, 0, 7]]) blob(ctx, dy ? LEAF : LEAF_LIGHT, left ? x + 4 + dx : x + TILE - 4 - dx, y + dy + 6, s);
  } else {
    ctx.fillStyle = BARK; ctx.fillRect(x - 0.5, y - 0.5, TILE + 1, TILE + 1);
    const g = hash(c, Math.floor(r / 2));
    ctx.fillStyle = BARK_DARK; ctx.fillRect(x + g % 20, y, 3 + g % 3, TILE);
    ctx.fillStyle = BARK_LIGHT; ctx.fillRect(x + (g >> 4) % 26, y, 2, TILE);
    ctx.fillStyle = BARK_DARK;
    if (left) ctx.fillRect(x, y, 4, TILE);
    if (rt) ctx.fillRect(x + TILE - 4, y, 4, TILE);
    if (down) { ctx.fillRect(x, y + TILE - 5, TILE, 5); ctx.beginPath(); ctx.moveTo(x + h % 14, y + TILE); ctx.lineTo(x + 12 + h % 14, y + TILE); ctx.lineTo(x + 5 + h % 14, y + TILE + 6 + h % 12); ctx.fill(); }
  }
  if (up) {
    ctx.fillStyle = MOSS_DARK; ctx.fillRect(x - 0.5, y, TILE + 1, 6);
    for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(x + 5 + i * 11, y + 6, 4 + (h >> i) % 3, 0, Math.PI); ctx.fill(); }
    ctx.fillStyle = MOSS; ctx.fillRect(x - 0.5, y - 1, TILE + 1, 4);
    if (h % 3 === 0) { ctx.fillRect(x + (h >> 4) % 24, y - 4, 2, 4); ctx.fillRect(x + 4 + (h >> 4) % 24, y - 6, 2, 6); }
  }
}

// Planks: a deck on beams, or a rope bridge where it's one row thick.
function deck(ctx, t) {
  const { c, r, x, y } = t, h = hash(c, r);
  const up = open(c, r - 1), down = open(c, r + 1), left = open(c - 1, r), rt = open(c + 1, r);
  const gold = r < 48; // the court's floor is laid with turquoise and gold
  if (!up) {
    ctx.fillStyle = gold ? '#6a5236' : '#54402e'; ctx.fillRect(x - 0.5, y - 0.5, TILE + 1, TILE + 1);
    ctx.fillStyle = gold ? '#7e6442' : '#66503a'; ctx.fillRect(x, y + 3, TILE, 11); ctx.fillRect(x, y + 18, TILE, 11);
  } else {
    ctx.fillStyle = gold ? '#8a6a3e' : '#5e4630'; ctx.fillRect(x - 0.5, y, TILE + 1, down ? 20 : TILE + 0.5);
    ctx.fillStyle = gold ? '#a8844e' : ['#8a6a46', '#94724c', '#806040'][h % 3];
    ctx.fillRect(x + 0.7, y + 4, 14.6, 10); ctx.fillStyle = gold ? '#b8945a' : ['#94724c', '#806040', '#8a6a46'][h % 3]; ctx.fillRect(x + 16.7, y + 4, 14.6, 10);
    if (gold) {
      ctx.fillStyle = '#e8c468'; ctx.fillRect(x - 0.5, y, TILE + 1, 4);
      ctx.fillStyle = '#2f9c98'; for (let i = 0; i < 2; i++) { ctx.beginPath(); ctx.moveTo(x + 8 + i * 16, y + 5); ctx.lineTo(x + 13 + i * 16, y + 9.5); ctx.lineTo(x + 8 + i * 16, y + 14); ctx.lineTo(x + 3 + i * 16, y + 9.5); ctx.fill(); }
      ctx.fillStyle = '#c89a40'; ctx.fillRect(x - 0.5, y + 14.5, TILE + 1, 2.5);
    } else { ctx.fillStyle = '#c4a070'; ctx.fillRect(x - 0.5, y, TILE + 1, 3); }
    if (down) {
      ctx.strokeStyle = '#3e2e22'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x, y + 20); ctx.quadraticCurveTo(x + 16, y + 28, x + TILE, y + 20); ctx.stroke();
      if (h % 5 === 0) for (let i = 0; i < 3; i++) { ctx.fillStyle = i % 2 ? LEAF_LIGHT : LEAF; ctx.beginPath(); ctx.ellipse(x + 12 + (i % 2) * 5, y + 27 + i * 6, 5, 2.6, i % 2 ? 0.6 : -0.6, 0, TAU); ctx.fill(); }
    }
    if (!gold) { // a rope to hold on to, between posts
      ctx.fillStyle = '#5e4630'; if (c % 3 === 0) { ctx.fillRect(x + 14, y - 17, 4, 17); ctx.fillStyle = '#d8b070'; ctx.fillRect(x + 13, y - 19, 6, 3); }
      ctx.strokeStyle = '#b89868'; ctx.lineWidth = 1.5; ctx.beginPath();
      const sag = (q) => -14 + Math.sin(((((c % 3) + 3) % 3) * TILE + q - 16) / 96 * Math.PI) ** 2 * 6;
      for (let q = left ? 14 : 0; q <= (rt ? 18 : TILE); q += 4) ctx.lineTo(x + q, y + sag(q));
      ctx.stroke();
    }
  }
  if (left) { ctx.fillStyle = gold ? '#c89a40' : '#3e2e22'; ctx.fillRect(x, y, 3, up && down ? 18 : TILE); }
  if (rt) { ctx.fillStyle = gold ? '#c89a40' : '#3e2e22'; ctx.fillRect(x + TILE - 3, y, 3, up && down ? 18 : TILE); }
}

// ---- From far away ----

// The whole tree on the horizon, seen from the lands to the east, behind the hills: screen coordinates. It moves as
// slowly as something that far off does, and fades away as you come near enough to see the real one.
const FAR = 0.055;
export function drawFarTree(ctx, cam, viewW, viewH) {
  const trunk = trunks[trunks.length - 1];
  if (!trunk?.length) return;
  const near = Math.min(1, (cam.x - right - 6 * TILE) / (22 * TILE)); // 0 where the real tree is in view
  const base = trunk[trunk.length - 1], x = viewW / 2 + (base[0] - cam.x - viewW / 2) * FAR + 6, S = FAR * TILE;
  if (near <= 0 || x < -180) return;
  const y = (row) => viewH * 0.66 + (row * TILE - cam.y - viewH * 0.66) * FAR;
  ctx.save();
  ctx.globalAlpha = near;
  const g = ctx.createLinearGradient(0, y(10), 0, y(236));
  g.addColorStop(0, '#46587a'); g.addColorStop(0.55, '#364668'); g.addColorStop(1, '#3a3a62');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.moveTo(x - 13 * S, y(120)); ctx.quadraticCurveTo(x - 15 * S, y(200), x - 25 * S, y(240)); ctx.lineTo(x - 25 * S, viewH); ctx.lineTo(x + 25 * S, viewH); ctx.lineTo(x + 25 * S, y(240)); ctx.quadraticCurveTo(x + 15 * S, y(200), x + 13 * S, y(120)); ctx.fill();
  for (const [dx, row, r] of [[0, 40, 30], [-26, 52, 28], [27, 54, 28], [-44, 76, 27], [46, 78, 26], [0, 80, 40], [-50, 104, 24], [50, 104, 24], [-26, 112, 26], [28, 112, 26], [0, 114, 26], [-140, 44, 24], [-112, 40, 22], [-142, 74, 25], [-144, 104, 25], [-134, 124, 20]]) {
    ctx.beginPath(); ctx.arc(x + dx * S, y(row), r * S, 0, TAU); ctx.fill();
  }
  ctx.beginPath(); ctx.moveTo(x - 10 * S, y(196)); ctx.quadraticCurveTo(x - 80 * S, y(160), x - 138 * S, y(112)); ctx.lineTo(x - 126 * S, y(108)); ctx.quadraticCurveTo(x - 70 * S, y(146), x - 6 * S, y(170)); ctx.fill(); // the limb of its west crown
  ctx.fillStyle = 'rgba(130, 160, 180, 0.28)'; // light along its crown
  for (const [dx, row, r] of [[-8, 34, 20], [-34, 56, 17], [18, 48, 16], [-52, 86, 13], [38, 80, 14], [-8, 74, 18], [-146, 38, 15], [-148, 96, 15]]) { ctx.beginPath(); ctx.arc(x + dx * S, y(row), r * S, 0, TAU); ctx.fill(); }
  ctx.fillStyle = 'rgba(255, 214, 130, 0.8)'; // the lights of the city
  for (let i = 0; i < 9; i++) ctx.fillRect(x + (i * 13 % 90 - 45) * S, y(110 + (i * 7) % 22), 1.6, 1.6);
  ctx.restore();
}
