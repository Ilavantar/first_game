// How the monsters of the abyss look (seaMonsters.js moves them). Two passes: their bodies, drawn under the dark,
// so you only see them by the Light or Night vision spells, and whatever glows on them, drawn over the dark.
import { MONSTERS } from './config.js';
import { monsters, inkShots, armOut } from './seaMonsters.js';
import { onScreen } from './view.js';

const TAU = Math.PI * 2;
const alarmed = (m) => m.state === 'aim' || m.state === 'lunge' || m.state === 'notice';
const REACH = { leviathan: 700, elderKraken: 480, megalodon: 160 };
const seen = (m) => m.alive && onScreen(m.x, m.y, REACH[m.kind] ?? 130, REACH[m.kind] ?? 130);

export function drawMonsters(ctx, time) {
  for (const m of monsters) if (seen(m)) BODY[m.kind](ctx, m, time, m.flashT > 0);
}

export function drawMonsterLights(ctx, time) {
  for (const m of monsters) {
    if (!seen(m)) continue;
    LIGHTS[m.kind](ctx, m, time);
    if (m.K.huge && m.hp < m.K.hp) drawHealth(ctx, m);
  }
  for (const s of inkShots) {
    halo(ctx, s.x, s.y, 24, '255, 110, 200', 0.55);
    disc(ctx, s.x, s.y, s.r, '#ff7ad0'); disc(ctx, s.x, s.y, s.r * 0.5, '#ffe0f4');
  }
}

function drawHealth(ctx, m) {
  const w = m.kind === 'elderKraken' ? 170 : 120, x = m.x - w / 2, y = m.y - (m.kind === 'elderKraken' ? 165 : 74);
  ctx.fillStyle = 'rgba(8, 10, 22, 0.8)'; ctx.fillRect(x - 2, y - 2, w + 4, 9);
  ctx.fillStyle = '#ff5a4a'; ctx.fillRect(x, y, w * Math.max(0, m.hp / m.K.hp), 5);
}

function disc(ctx, x, y, r, color) { ctx.fillStyle = color; ctx.beginPath(); ctx.arc(x, y, Math.max(0, r), 0, TAU); ctx.fill(); }
function halo(ctx, x, y, r, rgb, a) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, `rgba(${rgb}, ${a})`); g.addColorStop(1, `rgba(${rgb}, 0)`);
  ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
}
// Draws around the monster, nose to the right, its back always up. shake: it trembles as it notices you.
function facing(ctx, m, time, draw) {
  ctx.save();
  ctx.translate(m.x + (m.state === 'notice' ? Math.sin(time * 60) * 1.5 : 0), m.y);
  ctx.rotate(m.heading);
  ctx.scale(1, Math.cos(m.heading) < 0 ? -1 : 1);
  draw();
  ctx.restore();
}
// A tapering body along a chain of points: [x, y, half its width] each.
function ribbon(ctx, pts, color, inset = 0) {
  const l = [], r = [];
  pts.forEach(([x, y, w], i) => {
    const [ax, ay] = pts[Math.max(0, i - 1)], [bx, by] = pts[Math.min(pts.length - 1, i + 1)];
    const n = Math.hypot(bx - ax, by - ay) || 1, nx = -(by - ay) / n, ny = (bx - ax) / n, k = Math.max(0.5, w - inset);
    l.push([x + nx * k, y + ny * k]); r.push([x - nx * k, y - ny * k]);
  });
  ctx.fillStyle = color;
  ctx.beginPath();
  l.forEach(([x, y], i) => ctx[i ? 'lineTo' : 'moveTo'](x, y));
  for (let i = r.length - 1; i >= 0; i--) ctx.lineTo(r[i][0], r[i][1]);
  ctx.closePath(); ctx.fill();
}
const teeth = (ctx, x0, y0, x1, y1, n, len) => { // a row of them from one point to the other, pointing `len` down (or up)
  ctx.fillStyle = '#eef0e4';
  ctx.beginPath();
  for (let i = 0; i < n; i++) {
    const a = i / n, b = (i + 0.9) / n, m = (a + b) / 2;
    ctx.moveTo(x0 + (x1 - x0) * a, y0 + (y1 - y0) * a); ctx.lineTo(x0 + (x1 - x0) * m, y0 + (y1 - y0) * m + len); ctx.lineTo(x0 + (x1 - x0) * b, y0 + (y1 - y0) * b);
  }
  ctx.fill();
};

const BODY = {
  jelly() {}, // all of it glows

  gulper(ctx, m, time, white) {
    const pts = [[m.x, m.y, 10], ...m.body.map((b, i) => [b.x, b.y, 8.5 * (1 - i / m.body.length) + 1])];
    ribbon(ctx, pts, white ? '#ffffff' : '#3a2140');
    ribbon(ctx, pts, white ? '#ffffff' : '#5a3560', 3.5);
    facing(ctx, m, time, () => {
      const a = 0.12 + m.open * 0.65;
      ctx.fillStyle = '#1c0a1e'; // the pouch of its throat, swelling
      ctx.beginPath(); ctx.ellipse(8, 5 + m.open * 5, 18, 8 + m.open * 11, 0, 0, TAU); ctx.fill();
      for (const s of [-1, 1]) {
        ctx.save(); ctx.translate(-8, 0); ctx.rotate(s * a);
        ctx.fillStyle = white ? '#ffffff' : s < 0 ? '#5a3560' : '#4a2a50';
        ctx.beginPath(); ctx.moveTo(0, s * 9); ctx.quadraticCurveTo(20, s * 10, 42, 0); ctx.lineTo(0, 0); ctx.fill();
        teeth(ctx, 12, 0, 40, 0, 6, -s * 5);
        ctx.restore();
      }
      disc(ctx, 0, -9, 2.5, '#e8d8a0');
    });
  },

  angler(ctx, m, time, white) {
    facing(ctx, m, time, () => {
      const wag = Math.sin(m.swim * 2) * 4, o = m.open * 13;
      ctx.fillStyle = white ? '#ffffff' : '#2c2430'; // tail and fins
      ctx.beginPath(); ctx.moveTo(-24, 0); ctx.lineTo(-46, -15 + wag); ctx.lineTo(-40, wag); ctx.lineTo(-46, 14 + wag); ctx.fill();
      ctx.beginPath(); ctx.moveTo(-18, -20); ctx.lineTo(-12, -38); ctx.lineTo(-5, -27); ctx.lineTo(1, -38); ctx.lineTo(5, -24); ctx.fill();
      ctx.beginPath(); ctx.moveTo(-6, 10); ctx.lineTo(-20, 27 + wag); ctx.lineTo(2, 20); ctx.fill();
      ctx.fillStyle = white ? '#ffffff' : '#463a48';
      ctx.beginPath(); ctx.ellipse(-3, 0, 29, 25, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = white ? '#ffffff' : '#594a58'; // warts
      for (const [x, y] of [[-16, -9], [-8, 9], [-20, 4], [-4, -16], [-12, 16]]) { ctx.beginPath(); ctx.arc(x, y, 3, 0, TAU); ctx.fill(); }
      ctx.fillStyle = '#1a0508'; // the mouth, up to its eyes
      ctx.beginPath(); ctx.moveTo(-2, 3); ctx.quadraticCurveTo(14, -10 - o, 33, -7 - o); ctx.lineTo(33, 9 + o); ctx.quadraticCurveTo(14, 18 + o, -2, 3); ctx.fill();
      ctx.fillStyle = white ? '#ffffff' : '#463a48'; // jaws
      ctx.beginPath(); ctx.moveTo(0, -6); ctx.quadraticCurveTo(16, -22 - o, 36, -10 - o); ctx.lineTo(33, -6 - o); ctx.quadraticCurveTo(16, -12 - o, 0, 1); ctx.fill();
      ctx.beginPath(); ctx.moveTo(0, 7); ctx.quadraticCurveTo(18, 30 + o, 38, 11 + o); ctx.lineTo(34, 7 + o); ctx.quadraticCurveTo(16, 18 + o, 0, 3); ctx.fill();
      teeth(ctx, 8, -8 - o * 0.7, 35, -7 - o, 6, 11); teeth(ctx, 8, 11 + o * 0.7, 36, 9 + o, 6, -12);
      disc(ctx, 7, -15, 4, '#d8e0c0'); disc(ctx, 8, -15, 1.8, '#10080c');
      ctx.strokeStyle = '#463a48'; ctx.lineWidth = 2.5;
      const L = lureAt(m, time);
      ctx.beginPath(); ctx.moveTo(-2, -23); ctx.quadraticCurveTo(12, -54, L.x, L.y); ctx.stroke();
    });
  },

  squid(ctx, m, time, white) {
    ctx.save(); ctx.translate(m.x, m.y + Math.sin(m.swim) * 2);
    const flap = Math.sin(m.swim * 1.6) * 4;
    ctx.fillStyle = white ? '#ffffff' : '#5a1a34'; // the cloak between its arms
    ctx.beginPath(); ctx.moveTo(-13, 0);
    for (let i = 0; i <= 6; i++) { const x = -20 + i * 6.6, y = 26 + (i % 2 ? -7 : 2) + Math.sin(m.swim * 1.6 + i) * 2.5; ctx.lineTo(x, y); }
    ctx.lineTo(13, 0); ctx.fill();
    ctx.fillStyle = white ? '#ffffff' : '#8a2c4c';
    ctx.beginPath(); ctx.moveTo(-14, 4); ctx.quadraticCurveTo(-17, -24, 0, -30); ctx.quadraticCurveTo(17, -24, 14, 4); ctx.fill();
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(s * 9, -20); ctx.quadraticCurveTo(s * 26, -30 + flap, s * 24, -14 + flap); ctx.lineTo(s * 11, -10); ctx.fill(); }
    ctx.restore();
  },

  megalodon(ctx, m, time, white) {
    facing(ctx, m, time, () => {
      const wag = Math.sin(m.swim * 1.8) * (m.state === 'lunge' ? 0.4 : 0.22), o = m.open * 20;
      const back = white ? '#ffffff' : '#46566c', dark = white ? '#ffffff' : '#334052', belly = white ? '#ffffff' : '#a8b2bc';
      ctx.save(); ctx.translate(-88, 0); ctx.rotate(wag);
      ctx.fillStyle = dark;
      ctx.beginPath(); ctx.moveTo(12, -9); ctx.lineTo(-44, -58); ctx.lineTo(-28, -2); ctx.lineTo(-40, 38); ctx.lineTo(12, 9); ctx.fill();
      ctx.restore();
      ctx.beginPath(); ctx.moveTo(-26, -30); ctx.lineTo(-20, -76); ctx.lineTo(24, -32); ctx.moveTo(18, 20); ctx.lineTo(-22, 66); ctx.lineTo(42, 26);
      ctx.moveTo(-60, -16); ctx.lineTo(-62, -30); ctx.lineTo(-46, -18); ctx.moveTo(-52, 16); ctx.lineTo(-64, 32); ctx.lineTo(-38, 20); ctx.fill();
      ctx.fillStyle = back;
      ctx.beginPath(); ctx.moveTo(106, -6 - o * 0.5); ctx.quadraticCurveTo(66, -38 - o * 0.3, 10, -38); ctx.quadraticCurveTo(-60, -30, -100, -4);
      ctx.quadraticCurveTo(-50, 26, 10, 32); ctx.quadraticCurveTo(44, 32, 60, 14 + o * 0.4); ctx.lineTo(56, 4); ctx.closePath(); ctx.fill();
      ctx.fillStyle = belly;
      ctx.beginPath(); ctx.moveTo(56, 8); ctx.quadraticCurveTo(0, 14, -84, 2); ctx.quadraticCurveTo(-44, 26, 10, 32); ctx.quadraticCurveTo(44, 32, 60, 14 + o * 0.4); ctx.fill();
      // jaws
      ctx.fillStyle = '#4a0c14'; ctx.beginPath(); ctx.moveTo(50, 4); ctx.lineTo(102, -3 - o * 0.5); ctx.lineTo(90, 14 + o); ctx.lineTo(54, 18 + o * 0.4); ctx.fill();
      ctx.fillStyle = belly; ctx.beginPath(); ctx.moveTo(46, 14); ctx.lineTo(92, 12 + o); ctx.quadraticCurveTo(74, 30 + o, 40, 30); ctx.fill();
      teeth(ctx, 56, 3, 102, -3 - o * 0.5, 8, 9); teeth(ctx, 56, 16 + o * 0.35, 92, 12 + o, 7, -9);
      ctx.strokeStyle = '#26303e'; ctx.lineWidth = 2.5; ctx.beginPath();
      for (let i = 0; i < 5; i++) { ctx.moveTo(38 - i * 8, -14); ctx.quadraticCurveTo(32 - i * 8, 0, 37 - i * 8, 13); } ctx.stroke();
      ctx.strokeStyle = '#8492a4'; ctx.lineWidth = 2; ctx.beginPath(); // old scars
      ctx.moveTo(-6, -30); ctx.lineTo(-26, -12); ctx.moveTo(2, -26); ctx.lineTo(-16, -9); ctx.moveTo(74, -24); ctx.lineTo(62, -8); ctx.stroke();
      disc(ctx, 70, -15, 4.5, '#0a0c12');
    });
  },

  leviathan(ctx, m, time, white) {
    const n = m.body.length;
    const wide = (i) => 27 * Math.min(1, 0.72 + i * 0.09) * (1 - (i / (n + 1)) ** 2.2) + 2;
    const pts = [[m.x, m.y, 20], ...m.body.map((b, i) => [b.x, b.y, wide(i)])];
    // fins along its back, behind the body
    ctx.fillStyle = white ? '#ffffff' : '#1f6a6c';
    ctx.beginPath();
    for (let i = 1; i < pts.length - 1; i++) {
      const [x, y, w] = pts[i], [ax, ay] = pts[i - 1], [bx, by] = pts[i + 1], d = Math.hypot(ax - bx, ay - by) || 1;
      let nx = -(ay - by) / d, ny = (ax - bx) / d; if (ny > 0) { nx = -nx; ny = -ny; } // up its back
      ctx.moveTo(ax + nx * w * 0.6, ay + ny * w * 0.6); ctx.lineTo(x + nx * (w + 22) + (bx - ax) * 0.35, y + ny * (w + 22) + (by - ay) * 0.35); ctx.lineTo(bx + nx * w * 0.6, by + ny * w * 0.6);
    }
    ctx.fill();
    const [tx, ty] = pts[n], [ux, uy] = pts[n - 1], ta = Math.atan2(ty - uy, tx - ux); // tail fluke
    ctx.beginPath(); ctx.moveTo(ux, uy); ctx.lineTo(tx + Math.cos(ta - 0.6) * 54, ty + Math.sin(ta - 0.6) * 54); ctx.lineTo(tx + Math.cos(ta) * 20, ty + Math.sin(ta) * 20); ctx.lineTo(tx + Math.cos(ta + 0.6) * 54, ty + Math.sin(ta + 0.6) * 54); ctx.fill();
    ribbon(ctx, pts, white ? '#ffffff' : '#16323e');
    ribbon(ctx, pts, white ? '#ffffff' : '#2a5a68', 5);
    ctx.strokeStyle = white ? '#ffffff' : '#1c4552'; ctx.lineWidth = 3; // plates
    ctx.beginPath();
    for (let i = 1; i < pts.length - 1; i++) {
      const [x, y, w] = pts[i], [ax, ay] = pts[i - 1], d = Math.hypot(ax - x, ay - y) || 1, dx = (ax - x) / d, dy = (ay - y) / d;
      ctx.moveTo(x - dy * (w - 3), y + dx * (w - 3)); ctx.quadraticCurveTo(x - dx * 12, y - dy * 12, x + dy * (w - 3), y - dx * (w - 3));
    }
    ctx.stroke();
    facing(ctx, m, time, () => {
      const o = m.open * 0.5;
      ctx.fillStyle = white ? '#ffffff' : '#1f6a6c'; // frills
      for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(-4, s * 14); ctx.lineTo(-44, s * 48); ctx.lineTo(-34, s * 27); ctx.lineTo(-58, s * 26); ctx.lineTo(-26, s * 10); ctx.fill(); }
      ctx.fillStyle = '#3a0a18'; ctx.beginPath(); ctx.moveTo(-4, -8); ctx.lineTo(56, -20 * m.open); ctx.lineTo(54, 22 * m.open); ctx.lineTo(-4, 10); ctx.fill();
      for (const s of [1, -1]) {
        ctx.save(); ctx.translate(-6, 0); ctx.rotate(s * o);
        ctx.fillStyle = white ? '#ffffff' : s < 0 ? '#2f6674' : '#255260';
        ctx.beginPath(); ctx.moveTo(-16, s * 22); ctx.quadraticCurveTo(24, s * 27, 50, s * 13); ctx.quadraticCurveTo(72, s * 9, 72, 0); ctx.lineTo(-16, 0); ctx.fill();
        teeth(ctx, 14, 0, 70, 0, 8, -s * 10);
        ctx.restore();
      }
      ctx.strokeStyle = white ? '#ffffff' : '#c8d8b8'; ctx.lineCap = 'round'; // horns and whiskers
      for (const [x, l, w] of [[-10, 46, 6], [4, 30, 4.5]]) { ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x, -20); ctx.quadraticCurveTo(x - l * 0.4, -36, x - l, -34 - w); ctx.stroke(); }
      ctx.strokeStyle = '#5ab8b0'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(58, 8); ctx.quadraticCurveTo(50, 34, 20 + Math.sin(time * 2) * 8, 44); ctx.stroke();
      ctx.lineCap = 'butt';
    });
  },

  elderKraken(ctx, m, time, white) {
    const { K } = m, C = white ? ['#ffffff', '#ffffff', '#ffffff'] : ['#3a1220', '#6a2434', '#8f3a44'];
    ctx.save(); ctx.translate(m.x, m.y);
    // Eight arms, coiling when they rest
    for (let i = 0; i < 8; i++) {
      const s = i % 2 ? 1 : -1, k = Math.floor(i / 2), base = Math.PI / 2 - s * (0.25 + k * 0.42), pts = [];
      let x = s * (12 + k * 13), y = 44, a = base;
      for (let j = 0; j <= 12; j++) {
        pts.push([x, y, 15 * (1 - j / 13) + 2]);
        a += (Math.sin(time * 0.9 + i * 1.3 - j * 0.45) * 0.16) - s * (j > 6 ? 0.24 : -0.03);
        x += Math.cos(a) * 20; y += Math.sin(a) * 20;
      }
      ribbon(ctx, pts, C[0]); ribbon(ctx, pts, C[1], 3);
      ctx.fillStyle = '#d89a90';
      for (let j = 2; j < 11; j += 2) { ctx.beginPath(); ctx.arc(pts[j][0], pts[j][1], pts[j][2] * 0.32, 0, TAU); ctx.fill(); }
    }
    ctx.restore();
    for (const arm of m.arms) drawStrike(ctx, m, arm, C);
    ctx.save(); ctx.translate(m.x, m.y);
    const pull = m.state === 'aim' ? Math.sin(time * 40) * 2 : 0, b = Math.sin(time * 1.1) * 4;
    ctx.fillStyle = C[0]; // fins
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(s * 20, -140); ctx.quadraticCurveTo(s * 96, -150 + b * 2, s * 88, -92 + b * 2); ctx.quadraticCurveTo(s * 66, -74, s * 44, -76); ctx.fill(); }
    const g = ctx.createLinearGradient(-60, -120, 50, 50);
    g.addColorStop(0, C[2]); g.addColorStop(0.6, C[1]); g.addColorStop(1, C[0]);
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.moveTo(pull, -168);
    ctx.bezierCurveTo(48 + b, -140, 66 + b, -70, 54, -18); ctx.bezierCurveTo(72, 18, 52, 60, 0, 60);
    ctx.bezierCurveTo(-52, 60, -72, 18, -54, -18); ctx.bezierCurveTo(-66 - b, -70, -48 - b, -140, pull, -168); ctx.fill();
    ctx.fillStyle = C[0]; // barnacles and scars
    for (const [x, y, r] of [[-30, -84, 6], [-20, -96, 4], [28, -58, 5], [36, -70, 3.5], [-38, -40, 4], [10, -120, 5]]) { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); }
    ctx.restore();
  },
};

function drawStrike(ctx, m, arm, C) {
  const k = armOut(MONSTERS.elderKraken, arm);
  if (k <= 0) return;
  const len = arm.len * k, cx = Math.cos(arm.a), cy = Math.sin(arm.a), pts = [];
  for (let j = 0; j <= 14; j++) {
    const l = 30 + (len - 30) * (j / 14), sway = Math.sin(j * 0.8 + arm.t * 9) * 9 * (1 - k * 0.7) * (j / 14);
    pts.push([m.x + cx * l - cy * sway, m.y + cy * l + cx * sway, 20 * (1 - j / 18) + (j > 12 ? 5 : 0)]);
  }
  ribbon(ctx, pts, C[0]); ribbon(ctx, pts, C[2], 4);
  ctx.fillStyle = '#f0b8a8';
  for (let j = 2; j < 15; j++) { ctx.beginPath(); ctx.arc(pts[j][0], pts[j][1], pts[j][2] * 0.3, 0, TAU); ctx.fill(); }
}

function lureAt(m, time) { return { x: 40 + Math.sin(time * 1.3 + m.i) * 4, y: -30 + Math.sin(time * 1.9 + m.i) * 4 }; }

const LIGHTS = {
  jelly(ctx, m, time) {
    const { K } = m, swell = m.state === 'aim' ? 1 - Math.max(0, m.stateT) / K.aim : 0;
    const t = m.swim * 1.3, q = 1 + Math.sin(t) * 0.13 + swell * 0.35, rgb = swell ? '220, 255, 150' : '110, 200, 255';
    halo(ctx, m.x, m.y, 46 + swell * 50, rgb, 0.28 + swell * 0.45);
    ctx.strokeStyle = `rgba(${rgb}, 0.7)`; ctx.lineWidth = 1.6; // stinging threads
    ctx.beginPath();
    for (let i = 0; i < 7; i++) {
      const x = m.x - 12 + i * 4;
      ctx.moveTo(x, m.y + 2); ctx.bezierCurveTo(x + Math.sin(t + i) * 7, m.y + 16, x - Math.sin(t * 0.8 + i) * 8, m.y + 30, x + Math.sin(t * 0.7 + i * 2) * 7, m.y + 44);
    }
    ctx.stroke();
    ctx.fillStyle = m.flashT > 0 ? '#ffffff' : `rgba(${rgb}, 0.6)`;
    ctx.beginPath(); ctx.ellipse(m.x, m.y + 3, 17 * q, 16 / q * (1 + swell * 0.6), 0, Math.PI, 0); ctx.quadraticCurveTo(m.x, m.y + 9, m.x - 17 * q, m.y + 3); ctx.fill();
    ctx.fillStyle = 'rgba(240, 255, 255, 0.8)';
    for (const dx of [-7, 0, 7]) { ctx.beginPath(); ctx.arc(m.x + dx * q, m.y - 4 - (dx ? 0 : 3), 2.2, 0, TAU); ctx.fill(); }
    if (m.shockT > 0) {
      const k = 1 - m.shockT / K.shockTime, r = K.shock * Math.min(1, 0.4 + k);
      halo(ctx, m.x, m.y, r * 1.15, '210, 255, 170', 0.7 * (1 - k));
      ctx.strokeStyle = `rgba(240, 255, 210, ${1 - k * 0.6})`; ctx.lineWidth = 2;
      ctx.beginPath();
      for (let i = 0; i < 9; i++) {
        const a = (i / 9) * TAU + Math.floor(time * 24) * 0.7;
        ctx.moveTo(m.x + Math.cos(a) * 14, m.y + Math.sin(a) * 14); ctx.lineTo(m.x + Math.cos(a + 0.22) * r * 0.55, m.y + Math.sin(a + 0.22) * r * 0.55); ctx.lineTo(m.x + Math.cos(a) * r, m.y + Math.sin(a) * r);
      }
      ctx.stroke();
    }
  },

  gulper(ctx, m, time) {
    const tip = m.body[m.body.length - 1], hot = alarmed(m), rgb = hot ? '255, 70, 50' : '255, 90, 120';
    halo(ctx, tip.x, tip.y, 22, rgb, 0.6 + 0.3 * Math.sin(time * 3 + m.i)); disc(ctx, tip.x, tip.y, 3, `rgb(${rgb})`);
    if (m.state === 'patrol' || m.state === 'home') return;
    facing(ctx, m, time, () => { halo(ctx, 0, -9, hot ? 16 : 9, rgb, 0.8); disc(ctx, 0, -9, 2.4, '#ffe0c0'); });
  },

  angler(ctx, m, time) {
    facing(ctx, m, time, () => {
      const L = lureAt(m, time), hot = alarmed(m), p = 0.8 + 0.2 * Math.sin(time * 2.4 + m.i);
      halo(ctx, L.x, L.y, hot ? 70 : 52, hot ? '255, 150, 70' : '255, 225, 130', 0.55 * p);
      disc(ctx, L.x, L.y, 5.5, '#ffe9a0'); disc(ctx, L.x, L.y, 2.6, '#ffffff');
      if (m.open > 0.1) { ctx.globalAlpha = m.open; teeth(ctx, 8, -8 - m.open * 9, 35, -7 - m.open * 13, 6, 11); teeth(ctx, 8, 11 + m.open * 9, 36, 9 + m.open * 13, 6, -12); ctx.globalAlpha = 1; } // caught in its own light
      if (hot || m.state === 'chase') { halo(ctx, 7, -15, 14, '255, 80, 60', 0.7); disc(ctx, 7, -15, 2.6, '#ffd0b0'); }
    });
  },

  squid(ctx, m, time) {
    const y = m.y + Math.sin(m.swim) * 2, charge = m.state === 'aim' ? 1 - Math.max(0, m.stateT) / m.K.aim : 0;
    for (const s of [-1, 1]) { halo(ctx, m.x + s * 6, y - 2, 13, '120, 170, 255', 0.6); disc(ctx, m.x + s * 6, y - 2, 3, '#cfe0ff'); }
    ctx.fillStyle = `rgba(150, 190, 255, ${0.5 + 0.3 * Math.sin(time * 4 + m.i)})`;
    for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.arc(m.x - 10 + i * 5, y + 18 + (i % 2) * 5, 1.8, 0, TAU); ctx.fill(); }
    if (charge > 0) { halo(ctx, m.x + Math.cos(m.heading) * 18, y + Math.sin(m.heading) * 18, 12 + 28 * charge, '255, 110, 200', 0.8 * charge); }
  },

  megalodon(ctx, m, time) {
    facing(ctx, m, time, () => {
      const hot = alarmed(m), rgb = hot ? '255, 70, 40' : '190, 220, 255';
      halo(ctx, 70, -15, hot ? 34 : 14, rgb, hot ? 0.8 : 0.4); disc(ctx, 70, -15, hot ? 5 : 3, `rgb(${rgb})`);
      if (m.open > 0.1) { ctx.globalAlpha = m.open * 0.8; const o = m.open * 20; teeth(ctx, 56, 3, 102, -3 - o * 0.5, 8, 9); teeth(ctx, 56, 16 + o * 0.35, 92, 12 + o, 7, -9); ctx.globalAlpha = 1; }
    });
  },

  leviathan(ctx, m, time) {
    const hot = alarmed(m), rgb = hot ? '255, 90, 60' : '90, 255, 220';
    for (let j = 0; j < m.body.length - 1; j += 1) { // lights running down its sides
      const b = m.body[j], a = m.body[j - 1] ?? m, d = Math.hypot(a.x - b.x, a.y - b.y) || 1, nx = -(a.y - b.y) / d, ny = (a.x - b.x) / d;
      const k = 0.45 + 0.55 * Math.max(0, Math.sin(time * (hot ? 9 : 2.4) - j * 0.5)), w = 15 * (1 - j / m.body.length);
      if (j % 2 === 0) halo(ctx, b.x, b.y, 30 - j * 0.7, rgb, 0.32 * k);
      ctx.fillStyle = `rgba(${rgb}, ${k})`;
      for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(b.x + nx * w * s, b.y + ny * w * s, 3.4 - j * 0.09, 0, TAU); ctx.fill(); }
    }
    facing(ctx, m, time, () => {
      halo(ctx, 20, -14, hot ? 40 : 22, hot ? '255, 90, 60' : '230, 255, 130', 0.75);
      ctx.fillStyle = hot ? '#ffe0a0' : '#f0ffb0'; ctx.beginPath(); ctx.ellipse(20, -14, 7, 4.5, 0.2, 0, TAU); ctx.fill();
      ctx.fillStyle = '#10141a'; ctx.beginPath(); ctx.ellipse(21, -14, 1.6, 4.2, 0, 0, TAU); ctx.fill();
    });
  },

  elderKraken(ctx, m, time) {
    const { K } = m, asleep = m.state === 'patrol' || m.state === 'home', hot = m.state === 'aim' || m.arms.length;
    for (const arm of m.arms) { // where an arm is about to strike
      if (arm.t >= K.aim) continue;
      const k = arm.t / K.aim, len = arm.len * Math.min(1, k * 2.5);
      ctx.save(); ctx.translate(m.x, m.y); ctx.rotate(arm.a);
      const g = ctx.createLinearGradient(0, -22, 0, 22);
      g.addColorStop(0, 'rgba(255, 70, 50, 0)'); g.addColorStop(0.5, `rgba(255, 90, 60, ${0.25 + 0.5 * k})`); g.addColorStop(1, 'rgba(255, 70, 50, 0)');
      ctx.fillStyle = g; ctx.fillRect(50, -22, Math.max(0, len - 50), 44);
      ctx.restore();
    }
    ctx.save(); ctx.translate(m.x, m.y);
    const a = asleep ? 0.3 : 0.9, rgb = hot ? '255, 90, 50' : '255, 170, 90';
    ctx.strokeStyle = `rgba(${rgb}, ${a * (0.6 + 0.3 * Math.sin(time * 2.5))})`; ctx.lineWidth = 4; ctx.lineCap = 'round'; // old runes, burned into its mantle
    ctx.beginPath(); ctx.moveTo(0, -140); ctx.lineTo(0, -56); ctx.moveTo(-24, -122); ctx.quadraticCurveTo(-24, -84, 0, -84); ctx.quadraticCurveTo(24, -84, 24, -122);
    ctx.moveTo(-16, -64); ctx.lineTo(16, -64); ctx.stroke(); ctx.lineCap = 'butt';
    for (const s of [-1, 1]) {
      const open = asleep ? 0.22 : 1;
      halo(ctx, s * 28, 6, asleep ? 26 : 56, rgb, asleep ? 0.4 : 0.7);
      ctx.save(); ctx.translate(s * 28, 6); ctx.rotate(s * -0.3);
      ctx.fillStyle = '#ffd87a'; ctx.beginPath(); ctx.ellipse(0, 0, 18, 13 * open, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = '#1c0608'; ctx.beginPath(); ctx.ellipse(0, 0, 13, 4 * open, 0, 0, TAU); ctx.fill();
      ctx.restore();
    }
    if (m.state === 'aim') halo(ctx, 0, 0, K.shock * (1 - Math.max(0, m.stateT) / K.inkAim), '255, 80, 60', 0.45);
    if (m.shockT > 0) {
      const k = 1 - m.shockT / K.shockTime;
      halo(ctx, 0, 0, K.shock * Math.min(1, 0.4 + k), '255, 120, 60', 0.8 * (1 - k * 0.6));
      ctx.strokeStyle = `rgba(255, 220, 160, ${1 - k})`; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(0, 0, K.shock * Math.min(1, 0.3 + k), 0, TAU); ctx.stroke();
    }
    ctx.restore();
  },
};
