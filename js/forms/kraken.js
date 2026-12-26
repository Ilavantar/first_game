// Kraken form (water school level 7, see spells/krakenForm.js): a young kraken, a sorcerer of the deep,
// the water school's counterpart to the earth golem and the blue phoenix. Water only. It swims mantle
// first with its eight tentacles streaming behind, and hangs upright in the water when it stops,
// tentacles curling. The sword button lashes with its two long arms, and its own spells are Water
// lance and Maelstrom. It sees in the dark (seesDark, see sight.js), and its runes and eyes glow there
// (drawLights, over the water).
import { input } from '../input.js';
import { KRAKEN } from '../config.js';
import { swimFreely, stayUnder, controlLocked } from './common.js';

const C = {
  back: '#5b2a9c', skin: '#9a52e0', light: '#cf8cf5', edge: '#3a1870',
  sucker: '#ffd3ec', eye: '#ffe27a', rune: '140, 245, 255',
};
const UP = -Math.PI / 2;
// Tentacles: [x where it joins the body, how far it splays (-1 to 1), length]; the first four are behind.
const ARMS = [[-9, -0.95, 40], [9, 0.95, 40], [-4, -0.3, 46], [4, 0.3, 46], [-12, -0.7, 44], [12, 0.7, 44], [-6, -0.45, 50], [6, 0.45, 50]];
const JOINTS = 9;

// The kraken's own state, kept on the player while it's this form.
const init = () => ({ aim: UP, stream: 0, phase: 0, castT: 0, dt: 0 });

export default {
  id: 'kraken',
  w: KRAKEN.w, h: KRAKEN.h,
  canSword: true,                      // the sword button lashes its tentacles (attackBox below)
  attackName: 'Tentacle lash',
  attackIcon: '<svg viewBox="0 0 24 24"><path d="M3 21C4 12 9 9 14 9c4 0 6-3 4-5-1.5-1.5-4 0-3 2" fill="none" stroke="#f4efe6" stroke-width="3.5" stroke-linecap="round"/><circle cx="8" cy="16.5" r="1.2"/><circle cx="12" cy="13.5" r="1.2"/><circle cx="16.5" cy="12.5" r="1.2"/></svg>',
  attackPower: KRAKEN.lashPower,
  spells: ['waterLance', 'maelstrom'], // its own spell bar (plus turning back)
  damageTaken: KRAKEN.damageTaken,
  breathesWater: true,
  seesDark: true,
  hurtKnockY: 0,

  update(p, dt) {
    const k = p.kraken ??= init();
    k.dt = dt;
    const next = swimFreely(p, dt, KRAKEN);
    if (next) return next;
    if (input.pressed('sword') && p.swordCd <= 0 && !controlLocked(p)) {
      p.swordT = KRAKEN.lashTime;
      p.swordCd = KRAKEN.lashCooldown;
    }
  },

  afterMove(p) {
    stayUnder(p);
    const k = p.kraken, dt = k.dt, v = Math.hypot(p.vx, p.vy);
    // Turn the mantle the way it swims; hanging still, back upright.
    const want = v > 40 ? Math.atan2(p.vy, p.vx) : UP;
    const diff = Math.atan2(Math.sin(want - k.aim), Math.cos(want - k.aim));
    k.aim += diff * Math.min(1, dt * 7);
    k.stream += (Math.min(1, v / KRAKEN.speed) - k.stream) * Math.min(1, dt * 6);
    k.phase += dt * (2.4 + v / 45);
    k.castT -= dt;
  },

  // The long arms: a big sweep in front of it, from above its head to below its body.
  attackBox(p) {
    if (p.swordT <= 0) return null;
    const K = KRAKEN;
    const x = p.facing > 0 ? p.x : p.x - K.lashReach;
    return { x, y: p.y - p.h / 2 - K.lashHeight / 2, w: K.lashReach, h: K.lashHeight };
  },

  draw(ctx, p, time) {
    const k = p.kraken ??= init();
    const cx = p.x, cy = p.y - p.h / 2, cast = Math.max(0, Math.min(1, k.castT * 4));
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.translate(cx, cy);
    if (p.swordT > 0) drawLash(ctx, p, 0.8);
    ctx.save();
    ctx.rotate(k.aim - UP); // drawn upright: the mantle up, the tentacles down
    ARMS.forEach((arm, i) => drawArm(ctx, arm, i, k, cast, i < 4));
    drawMantle(ctx, k, time);
    ctx.restore();
    if (p.swordT > 0) drawLash(ctx, p, 1);
    ctx.restore();
  },

  drawLights(ctx, p, time) {
    const k = p.kraken;
    if (!k) return;
    const cast = Math.max(0, Math.min(1, k.castT * 4)), pulse = 0.6 + 0.2 * Math.sin(time * 2.5) + 0.3 * cast;
    ctx.save();
    ctx.translate(p.x, p.y - p.h / 2);
    const R = 46 + cast * 26;
    const glow = ctx.createRadialGradient(0, 0, 4, 0, 0, R);
    glow.addColorStop(0, `rgba(170, 120, 255, ${0.2 + 0.3 * cast})`);
    glow.addColorStop(1, 'rgba(120, 120, 255, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(0, 0, R, 0, Math.PI * 2); ctx.fill();
    ctx.rotate(k.aim - UP);
    ctx.lineCap = 'round';
    for (const [w, a] of [[4.5, 0.3], [1.6, 1]]) {
      ctx.strokeStyle = `rgba(${C.rune}, ${Math.min(1, a * pulse)})`;
      ctx.lineWidth = w;
      runes(ctx);
    }
    eyes(ctx, time);
    ctx.restore();
  },
};

// One tentacle as a tapering ribbon that ripples from root to tip, with suckers on the near ones.
// Swimming, they stream out behind; hanging still, they splay and curl; casting, they flare wide.
function drawArm(ctx, [x0, splay, length], i, k, cast, far) {
  const spread = splay * (1.0 - 0.75 * k.stream + 0.9 * cast);
  const curl = splay * (1 - k.stream) * 0.2 - Math.sign(splay) * cast * 0.12;
  const wave = 0.32 - 0.14 * k.stream;
  const step = (length * (1 + 0.15 * k.stream)) / JOINTS;
  let x = x0, y = 8;
  const mid = [];
  for (let j = 0; j <= JOINTS; j++) {
    const a = Math.PI / 2 - spread - curl * j * 0.6 + Math.sin(k.phase - j * 0.65 + i * 1.7) * wave * (j / JOINTS) * 2.2;
    const r = 5.2 * (1 - j / JOINTS) ** 0.8 + 0.7;
    mid.push({ x, y, nx: -Math.sin(a), ny: Math.cos(a), r });
    x += Math.cos(a) * step; y += Math.sin(a) * step;
  }
  ctx.beginPath();
  mid.forEach((m, j) => ctx[j ? 'lineTo' : 'moveTo'](m.x + m.nx * m.r, m.y + m.ny * m.r));
  for (let j = JOINTS; j >= 0; j--) { const m = mid[j]; ctx.lineTo(m.x - m.nx * m.r, m.y - m.ny * m.r); }
  ctx.closePath();
  ctx.fillStyle = far ? C.back : C.skin;
  ctx.fill();
  ctx.strokeStyle = C.edge;
  ctx.lineWidth = 0.8;
  ctx.stroke();
  if (far) return;
  ctx.fillStyle = C.sucker;
  const side = splay < 0 ? -1 : 1; // on the inner side
  ctx.beginPath();
  for (let j = 1; j < JOINTS; j++) {
    const m = mid[j], r = Math.max(0.5, m.r * 0.34), sx = m.x + m.nx * m.r * 0.45 * side, sy = m.y + m.ny * m.r * 0.45 * side;
    ctx.moveTo(sx + r, sy); ctx.arc(sx, sy, r, 0, Math.PI * 2);
  }
  ctx.fill();
}

// The mantle: a tall pointed dome with two swimming fins, which swells as it breathes.
function drawMantle(ctx, k, time) {
  const b = Math.sin(time * 2.2) * 0.8, flap = Math.sin(k.phase * 1.3) * 3;
  ctx.fillStyle = C.back; // fins at the tip
  ctx.strokeStyle = C.edge;
  ctx.lineWidth = 1;
  for (const s of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(s * 3, -36); ctx.quadraticCurveTo(s * 20, -36 + flap, s * 21, -22 + flap); ctx.quadraticCurveTo(s * 15, -17, s * 10, -16);
    ctx.closePath(); ctx.fill(); ctx.stroke();
  }
  const g = ctx.createLinearGradient(-16, -30, 14, 12);
  g.addColorStop(0, C.light); g.addColorStop(0.45, C.skin); g.addColorStop(1, C.back);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(0, -40);
  ctx.bezierCurveTo(12 + b, -34, 17 + b, -18, 13, -4);
  ctx.bezierCurveTo(17, 4, 13, 13, 0, 13);
  ctx.bezierCurveTo(-13, 13, -17, 4, -13, -4);
  ctx.bezierCurveTo(-17 - b, -18, -12 - b, -34, 0, -40);
  ctx.fill(); ctx.stroke();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.28)'; // a shine
  ctx.beginPath(); ctx.ellipse(-7, -23, 2.6, 7, 0.25, 0, Math.PI * 2); ctx.fill();
  eyes(ctx, time);
}

// Two big slanted eyes, glaring; they blink now and then.
function eyes(ctx, time) {
  const open = time % 4.3 < 0.12 ? 0.15 : 1;
  for (const s of [-1, 1]) {
    ctx.save();
    ctx.translate(s * 7, 2);
    ctx.rotate(s * -0.35);
    ctx.fillStyle = C.eye;
    ctx.beginPath(); ctx.ellipse(0, 0, 4.4, 3.2 * open, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#1c0a33';
    ctx.beginPath(); ctx.ellipse(0, 0, 1.3, 3 * open, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
}

// The runes on its mantle: a trident of light, the mark of its magic.
function runes(ctx) {
  ctx.beginPath();
  ctx.moveTo(0, -31); ctx.lineTo(0, -9);
  ctx.moveTo(-6, -26); ctx.quadraticCurveTo(-6, -17, 0, -17); ctx.quadraticCurveTo(6, -17, 6, -26);
  ctx.stroke();
}

// The two long arms whipping round in front of it, from overhead down (one a little behind the other).
function drawLash(ctx, p, late) {
  const t = Math.min(1, (1 - p.swordT / KRAKEN.lashTime) * late);
  const a = -1.25 + t * 2.3, L = KRAKEN.lashReach * (0.65 + 0.35 * Math.sin(Math.PI * t));
  ctx.save();
  ctx.scale(p.facing, 1);
  const tip = { x: Math.cos(a) * L, y: Math.sin(a) * L };
  const bend = { x: Math.cos(a + 0.55) * L * 0.6, y: Math.sin(a + 0.55) * L * 0.6 };
  if (late === 1) { // the swipe through the water
    ctx.strokeStyle = 'rgba(225, 240, 255, 0.55)';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(0, 0, L, -1.25, a); ctx.stroke();
  }
  for (const [w, color] of [[8, C.edge], [6.2, late === 1 ? C.light : C.skin]]) {
    ctx.strokeStyle = color;
    ctx.lineWidth = w;
    ctx.beginPath(); ctx.moveTo(6, 6); ctx.quadraticCurveTo(bend.x, bend.y, tip.x, tip.y); ctx.stroke();
  }
  ctx.fillStyle = C.sucker; // the broad club at its end
  ctx.beginPath(); ctx.arc(tip.x, tip.y, 3, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}
