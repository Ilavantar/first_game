// How the giant wolves look: the pack (giantWolves.js), the guard at the border (wolfFolk.js) and the old wolf who
// teaches their tongue (teachers.js). Each pose is painted once and then stamped (sprites.js).
// Drawn facing right with its paws at (0, 0), about 100 wide and 80 tall: a human comes up to its chest.
import { stamp } from './sprites.js';

const TAU = Math.PI * 2, STRIDES = 8;

// fur: its sides, back: dark along the spine, far: the legs on the far side, pale: muzzle, chest and belly, eye.
// marks: war paint on its shoulder and brow. old: grizzled, one torn ear, a collar of leaves and beads.
export const LOOKS = {
  grey: { fur: '#5d6675', back: '#343b49', far: '#3f4654', pale: '#a9b2bf', eye: '#ffc94a' },
  brown: { fur: '#6a5a50', back: '#3b302c', far: '#483c37', pale: '#b8a593', eye: '#ffc94a' },
  ash: { fur: '#7b8290', back: '#4a505e', far: '#565c6a', pale: '#c6ccd6', eye: '#ffb03a' },
  leader: { fur: '#2b2d3a', back: '#15161f', far: '#1c1d28', pale: '#6f7488', eye: '#ff7a3a', scar: true },
  guard: { fur: '#c3c9d4', back: '#8a93a4', far: '#8f97a7', pale: '#f0f3f7', eye: '#8fe0ff', marks: '#3f7fd0' },
  old: { fur: '#b9b2a8', back: '#8b8379', far: '#938b81', pale: '#ece7de', eye: '#a8e08a', old: true },
};

// w: { x, y, dir, look, scale (1 if left out), flash, pose, step }. pose: 'stand', 'walk', 'run', 'crouch', 'leap',
// 'bite', 'snap' (jaws open, up at someone over it), 'howl', 'sit' or 'lie'. step: how far it has walked, for its stride.
export function drawGiantWolf(ctx, w, time) {
  const s = w.scale ?? 1, moving = w.pose === 'walk' || w.pose === 'run';
  const stride = moving ? Math.floor((((w.step / TAU) % 1) + 1) % 1 * STRIDES) : 0;
  const breath = w.pose === 'lie' || w.pose === 'sit' || w.pose === 'stand' ? Math.round(Math.sin(time * 1.6 + w.x) + 1) : 0;
  stamp(ctx, `gwolf ${w.look} ${w.dir} ${w.pose} ${stride} ${breath} ${s} ${+!!w.flash}`, w.x, w.y, [-104 * s, -120 * s, 208 * s, 124 * s], (c) => {
    c.scale(s * w.dir, s);
    paint(c, LOOKS[w.look], w.pose, (stride / STRIDES) * TAU, breath, w.flash);
  });
}

// Where its eye is, for its glow in the dark.
export function eyeOf(w) {
  const P = POSES[w.pose] ?? POSES.stand, s = w.scale ?? 1;
  const [ex, ey] = turn(9, -5, P.tilt);
  return { x: w.x + w.dir * s * (P.head[0] + ex), y: w.y + s * (P.head[1] + ey) };
}
const turn = (x, y, a) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];

// How each pose holds itself: hip and chest [x, y] (the middle of its rump and its shoulders), head [x, y] and its tilt,
// jaw (0 shut, 1 wide open), and the tail's tip.
const POSES = {
  stand: { hip: [-27, -40], chest: [20, -43], head: [46, -65], tilt: 0.05, jaw: 0, tail: [-62, -22] },
  walk: { hip: [-27, -40], chest: [20, -42], head: [48, -56], tilt: 0.12, jaw: 0, tail: [-64, -26] },
  run: { hip: [-30, -38], chest: [23, -39], head: [54, -50], tilt: 0.05, jaw: 0.35, tail: [-74, -44] },
  crouch: { hip: [-29, -36], chest: [22, -25], head: [50, -31], tilt: 0, jaw: 0.25, tail: [-68, -38] },
  leap: { hip: [-36, -33], chest: [20, -46], head: [52, -57], tilt: -0.12, jaw: 1, tail: [-80, -28] },
  bite: { hip: [-24, -38], chest: [27, -38], head: [59, -43], tilt: 0.1, jaw: 0.9, tail: [-64, -44] },
  snap: { hip: [-27, -36], chest: [19, -48], head: [36, -80], tilt: -0.85, jaw: 1, tail: [-64, -34] },
  howl: { hip: [-27, -39], chest: [19, -45], head: [36, -79], tilt: -1.05, jaw: 0.6, tail: [-62, -22] },
  sit: { hip: [-22, -21], chest: [13, -45], head: [34, -71], tilt: 0.08, jaw: 0, tail: [-58, -6] },
  lie: { hip: [-29, -17], chest: [16, -18], head: [45, -20], tilt: 0.16, jaw: 0, tail: [-62, -5] },
};

function paint(ctx, L, pose, step, breath, flash) {
  const P = POSES[pose] ?? POSES.stand, c = (color) => (flash ? '#fff' : color);
  const moving = pose === 'walk' || pose === 'run', bob = moving ? Math.abs(Math.sin(step)) * (pose === 'run' ? 4 : 1.5) : 0;
  const [hx, hy] = [P.hip[0], P.hip[1] - bob], [sx, sy] = [P.chest[0], P.chest[1] - (moving ? Math.abs(Math.cos(step)) * (pose === 'run' ? 4 : 1.5) : 0) - breath * 0.6];
  ctx.lineJoin = ctx.lineCap = 'round';
  legs(ctx, pose, [hx, hy], [sx, sy], step, c(L.far), c(L.far), true);
  // Tail: a great brush
  const [tx, ty] = [P.tail[0], P.tail[1] + (moving ? Math.sin(step) * 3 : breath * 0.5)], mx = (hx - 16 + tx) / 2, my = Math.min(hy, ty) + 3;
  ctx.fillStyle = c(L.back);
  ctx.beginPath(); ctx.moveTo(hx - 13, hy - 9); ctx.quadraticCurveTo(mx, my - 11, tx, ty); ctx.quadraticCurveTo(mx + 3, my + 19, hx - 12, hy + 6); ctx.fill();
  ctx.fillStyle = c(L.pale);
  ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(tx + 14, ty - 5); ctx.lineTo(tx + 12, ty + 1); ctx.lineTo(tx + 15, ty + 6); ctx.fill();
  // Body: a deep chest, the belly drawn up, a heavy rump
  ctx.fillStyle = c(L.fur);
  ctx.beginPath(); ctx.moveTo(hx - 17, hy + 2);
  ctx.bezierCurveTo(hx - 18, hy - 19, hx + 6, hy - 18, (hx + sx) / 2, (hy + sy) / 2 - 15);
  ctx.bezierCurveTo(sx - 8, sy - 19, sx + 18, sy - 22, sx + 21, sy - 2);
  ctx.bezierCurveTo(sx + 21, sy + 17, sx - 4, sy + 22, sx - 13, sy + 14);
  ctx.bezierCurveTo((hx + sx) / 2, (hy + sy) / 2 + 9, hx + 12, hy + 14, hx, hy + 14);
  ctx.bezierCurveTo(hx - 12, hy + 14, hx - 17, hy + 10, hx - 17, hy + 2); ctx.fill();
  ctx.fillStyle = c(L.pale); // belly and chest
  ctx.beginPath(); ctx.moveTo(sx + 17, sy + 6); ctx.quadraticCurveTo(sx + 6, sy + 20, sx - 13, sy + 14); ctx.quadraticCurveTo((hx + sx) / 2, (hy + sy) / 2 + 10, hx + 8, hy + 13); ctx.quadraticCurveTo((hx + sx) / 2, (hy + sy) / 2 + 3, sx + 17, sy + 6); ctx.fill();
  // The dark along its spine, hanging down in ragged locks
  ctx.fillStyle = c(L.back);
  ctx.beginPath(); ctx.moveTo(hx - 17, hy + 1); ctx.bezierCurveTo(hx - 18, hy - 20, hx + 6, hy - 19, (hx + sx) / 2, (hy + sy) / 2 - 16); ctx.bezierCurveTo(sx - 8, sy - 20, sx + 4, sy - 23, sx + 14, sy - 18);
  const N = 9;
  for (let i = 0; i <= N; i++) { const t = i / N, x = sx + 12 + (hx - 14 - sx - 12) * t, y = sy + (hy - sy) * t; ctx.lineTo(x + 3, y - 5 + (i % 2) * 2); ctx.lineTo(x - 3, y - 10); }
  ctx.fill();
  legs(ctx, pose, [hx, hy], [sx, sy], step, c(L.fur), c(L.pale), false);
  // Neck, under a mane of long fur
  const [nx, ny] = [P.head[0], P.head[1] - bob * 0.6 - breath * 0.6], dx = nx - sx, dy = ny - sy, d = Math.hypot(dx, dy), ux = dx / d, uy = dy / d;
  const side = (k, along) => [sx + ux * along - uy * k, sy + uy * along + ux * k];
  ctx.fillStyle = c(L.fur);
  ctx.beginPath(); ctx.moveTo(...side(-19, -6)); ctx.lineTo(...side(-13, d)); ctx.lineTo(...side(10, d)); ctx.lineTo(...side(21, 4)); ctx.lineTo(...side(14, -12)); ctx.fill();
  ctx.fillStyle = c(L.back);
  ctx.beginPath(); ctx.moveTo(...side(-12, d + 1));
  for (let i = 0; i < 5; i++) { ctx.lineTo(...side(-24 + i * 0.6, d - 7 - i * 9)); ctx.lineTo(...side(-15, d - 10 - i * 9)); }
  ctx.lineTo(...side(-4, -14)); ctx.lineTo(...side(-2, d * 0.4)); ctx.fill();
  ctx.fillStyle = c(L.pale); // the ruff under its throat
  ctx.beginPath(); ctx.moveTo(...side(8, d));
  for (let i = 0; i < 4; i++) { ctx.lineTo(...side(19 + i, d - 9 - i * 8)); ctx.lineTo(...side(13, d - 11 - i * 8)); }
  ctx.lineTo(...side(7, d * 0.3)); ctx.fill();
  if (L.marks) { // painted by the pack: three strokes on its shoulder
    ctx.strokeStyle = c(L.marks); ctx.lineWidth = 3;
    for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(sx - 6 + i * 7, sy - 9); ctx.lineTo(sx - 10 + i * 7, sy + 6); ctx.stroke(); }
  }
  if (L.old) { // the bough folk's collar
    ctx.strokeStyle = c('#7a4a2c'); ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(...side(-17, d * 0.5)); ctx.quadraticCurveTo(...side(4, d * 0.24), ...side(17, d * 0.46)); ctx.stroke();
    [[-11, '#f0c050'], [-3, '#58b0a0'], [5, '#c8483a'], [12, '#f0c050']].forEach(([k, color]) => { const [bx, by] = side(k, d * 0.36); ctx.fillStyle = c(color); ctx.beginPath(); ctx.arc(bx, by, 3, 0, TAU); ctx.fill(); });
  }
  ctx.save(); ctx.translate(nx, ny); ctx.rotate(P.tilt); head(ctx, L, P.jaw, pose, c); ctx.restore();
}

// Two hind legs and two front legs, the far ones or the near ones. Each is a thigh, a shank and a paw.
function legs(ctx, pose, [hx, hy], [sx, sy], step, color, paw, far) {
  const o = far ? 7 : 0;
  const limb = (x, y, kx, ky, ax, ay, thick) => {
    ctx.strokeStyle = ctx.fillStyle = color;
    ctx.beginPath(); ctx.ellipse(x, y, thick, thick * 1.25, 0, 0, TAU); ctx.fill();
    ctx.lineWidth = thick * 1.25; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(kx, ky); ctx.stroke();
    ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(kx, ky); ctx.lineTo(ax, ay - 4); ctx.stroke();
    ctx.fillStyle = paw; ctx.beginPath(); ctx.ellipse(ax + 4, ay - 3.5, 8, 4, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(20, 18, 26, 0.55)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(ax + 6, ay - 1); ctx.lineTo(ax + 7, ay - 4); ctx.moveTo(ax + 9.5, ay - 1); ctx.lineTo(ax + 10, ay - 4); ctx.stroke();
  };
  const hind = (dx, lift = 0) => limb(hx - 1 + o, hy + 4, hx - 9 + o + dx * 0.6, hy + (0 - hy) * 0.6 - lift, hx - 3 + o + dx, -lift, 11);
  const front = (dx, lift = 0) => limb(sx + 5 + o, sy + 8, sx + 5 + o + dx * 0.35 + (lift ? 5 : 0), sy + (0 - sy) * 0.58 - lift * 0.6, sx + 4 + o + dx, -lift, 8);
  if (pose === 'walk' || pose === 'run') {
    const big = pose === 'run', reach = big ? 24 : 11, up = big ? 13 : 6, ph = step + (far ? (big ? 0.7 : Math.PI) : 0);
    hind(Math.sin(ph) * reach, Math.max(0, Math.cos(ph)) * up);
    front(Math.sin(ph + (big ? 2.4 : Math.PI / 2)) * reach, Math.max(0, Math.cos(ph + (big ? 2.4 : Math.PI / 2))) * up);
  } else if (pose === 'leap') { // stretched out, in the air
    limb(hx + o * 0.6, hy + 4, hx - 17 + o, hy + 15, hx - 37 + o, hy + 27, 11);
    limb(sx + 6 + o * 0.6, sy + 6, sx + 24 + o, sy + 14, sx + 43 + o, sy + 15, 8);
  } else if (pose === 'sit') {
    limb(hx + 3 + o * 0.5, hy + 4, hx + 14 + o * 0.5, -10, hx + 11 + o, 0, 13);
    front(0);
  } else if (pose === 'lie') { // legs folded under it, front paws out ahead
    limb(hx + 2 + o * 0.4, hy + 5, hx + 13, -5, hx + 9 + o, 0, 11);
    limb(sx + 3, sy + 9, sx + 13 + o * 0.5, -5, sx + 32 + o, 0, 7);
  } else if (pose === 'crouch') { hind(-5); front(9); }
  else { hind(pose === 'bite' ? -10 : 0); front(pose === 'bite' ? 7 : 0); }
}

// Its head at (0, 0) looking right: ears, a broad brow, a long muzzle and the jaw under it.
function head(ctx, L, jaw, pose, c) {
  const poly = (color, ...pts) => { ctx.fillStyle = color; ctx.beginPath(); pts.forEach(([x, y], i) => ctx[i ? 'lineTo' : 'moveTo'](x, y)); ctx.fill(); };
  const back = pose === 'run' || pose === 'crouch' || pose === 'bite' || pose === 'leap' || pose === 'snap'; // ears laid back
  poly(c(L.back), [-3, -9], back ? [-13, -21] : [2, -28], [8, -9]); // the far ear
  if (jaw > 0.05) { // inside its mouth, and the lower jaw
    ctx.save(); ctx.translate(4, 5); ctx.rotate(jaw * 0.62);
    poly(c('#7a1f28'), [-3, -5], [24, -3], [22, 2], [-3, 3]);
    ctx.fillStyle = c(L.pale); ctx.beginPath(); ctx.moveTo(-5, 0); ctx.lineTo(23, 0); ctx.quadraticCurveTo(25, 4, 19, 5); ctx.lineTo(-4, 6); ctx.fill();
    for (const x of [8, 13, 20]) poly(c('#fffaf0'), [x - 2, 0.5], [x, x === 20 ? -7 : -4], [x + 2, 0.5]);
    ctx.restore();
  }
  ctx.fillStyle = c(L.fur); // skull and muzzle
  ctx.beginPath(); ctx.moveTo(-13, 3); ctx.bezierCurveTo(-15, -13, 0, -17, 10, -11); ctx.lineTo(18, -6); ctx.lineTo(32, -3.5); ctx.quadraticCurveTo(36, 0, 32, 5); ctx.lineTo(10, 8); ctx.quadraticCurveTo(-8, 14, -13, 3); ctx.fill();
  ctx.fillStyle = c(L.pale); // cheek and lips
  ctx.beginPath(); ctx.moveTo(33, 1.5); ctx.lineTo(32, 5); ctx.lineTo(10, 8.5); ctx.lineTo(5, 14); ctx.lineTo(2, 9); ctx.lineTo(-4, 14); ctx.lineTo(-5, 6); ctx.quadraticCurveTo(8, 2, 33, 1.5); ctx.fill();
  if (jaw > 0.05) for (const x of [14, 20, 29]) poly(c('#fffaf0'), [x - 2, 5], [x, x === 29 ? 13 : 9], [x + 2, 5]);
  else { ctx.strokeStyle = c('#23212b'); ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(32, 5); ctx.quadraticCurveTo(20, 6.5, 11, 5); ctx.stroke(); }
  poly(c(L.back), [-9, -8], [2, -14], [12, -10.500], [18, -6], [6, -8]); // the dark of its brow
  ctx.fillStyle = c('#15131b'); ctx.beginPath(); ctx.ellipse(32.5, -2.5, 3.6, 2.8, 0.2, 0, TAU); ctx.fill();
  // The near ear, torn if it's old
  poly(c(L.fur), [-12, -6], back ? [-23, -17] : [-7, -29], [4, -11]);
  if (back) poly(c(L.far), [-10, -8], [-18, -14.500], [-1, -10.5]); else poly(c(L.far), [-8, -9], [-6, -23], [0.5, -11.5]);
  if (L.old) { poly(c(L.back), [-9.500, -20], [-3, -19], [-7.5, -15]); }
  // Eye
  if (pose === 'lie') { ctx.strokeStyle = c('#15131b'); ctx.lineWidth = 1.8; ctx.beginPath(); ctx.arc(9, -6, 3.4, 0.25, Math.PI - 0.25); ctx.stroke(); }
  else {
    ctx.fillStyle = c('#15131b'); ctx.beginPath(); ctx.ellipse(9, -5, 4.6, 3, 0.25, 0, TAU); ctx.fill();
    ctx.fillStyle = L.eye; ctx.beginPath(); ctx.ellipse(9.4, -5, 2.6, 2.1, 0.2, 0, TAU); ctx.fill();
  }
  if (L.scar) { ctx.strokeStyle = c('#c88a86'); ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(4, -13); ctx.lineTo(13, 2); ctx.moveTo(9, -14); ctx.lineTo(17, -1); ctx.stroke(); }
  if (L.marks) { ctx.fillStyle = c(L.marks); ctx.beginPath(); ctx.arc(1, -10, 2.4, 0, TAU); ctx.fill(); ctx.fillRect(14, -6, 9, 2.2); }
}
