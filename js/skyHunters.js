// What hunts whatever flies, in the gaps of the great tree's crown (levels/meadow/westCrown.js). They're `skyFoes` in the level
// data, like the other flyers of the tree (treeFlyers.js), and skyFoes.js keeps them. Numbers are in SKY_FOES in config.js.
//
//   falcon   a storm falcon. It only cares about what has wings (or levitates): it climbs over you, folds its wings (your warning: a
//            line shows where it's looking) and drops on you, faster than anything else in the sky. The blow throws you down a few blocks.
//            Sit down on something and it waits over you. Too quick to outfly: dodge, and hit it while it gets its breath.
//   weaver   a spider as big as you, hanging on its thread under the leaves. It spits nets, straight at where you're going
//            (your warning: silk gleaming between its legs). A net sticks to wings (`web`): for a moment they can't lift you, and tire
//            fast. Nobody on foot is worth a net: just don't touch it. A blow cuts nets, and a phoenix's charge or a Rainbow dash tears free.
//
// Each kind has the same shape as in treeFlyers.js. web in SKY_FOES: what share of the net's time each form stays caught (1 if not given).
import { TILE, isSolid } from './level.js';
import { set, between, goHome, steer, brake, clear } from './skyMoves.js';
import { hover, rush, patrol } from './flyerWays.js';
import { burst } from './effects.js';
import { onScreen } from './view.js';

const TAU = Math.PI * 2;
export const nets = []; // in flight: { x, y, vx, vy, r, life, spin, K, dead }

// ---- Storm falcons ----

function updateFalcon(e, dt, t, d) {
  const { K } = e;
  switch (e.state) {
    case 'patrol': patrol(e, dt); break;
    case 'wake':
      brake(e, dt, 4);
      if (e.stateT <= 0) { set(e, 'keep'); e.side = e.x < t?.x ? -1 : 1; e.attackT = 0.2 + (e.i % 3) * 0.4; }
      break;
    case 'keep':
      hover(e, dt, t, K.dist, K.height, K.speed);
      if (e.attackT > 0 || !t.aloft || t.y - e.y < K.above || d > K.strike) break;
      if (clear(e.x, e.y, t.x, t.y)) set(e, 'aim', K.aim); else e.attackT = 0.3;
      break;
    case 'aim':
      brake(e, dt, 6);
      if (e.stateT <= 0) rush(e, t, d, 'lunge', K.lunge, K.lungeTime);
      break;
    case 'lunge':
      if (e.stateT <= 0 || e.bumped) { set(e, 'recover', K.recover); e.attackT = K.recover + between(K.gap); }
      break;
    case 'recover':
      brake(e, dt, 2.5);
      if (e.stateT <= 0) { set(e, t ? 'keep' : 'home'); if (Math.random() < 0.5) e.side = -e.side; }
      break;
    case 'home': goHome(e, dt, K.speed * 0.8, 'patrol'); break;
  }
}

// ---- Weavers ----

function updateWeaver(e, dt, t, d) {
  const { K } = e;
  // Up and down its thread, a little to the side as it swings.
  if (e.state !== 'home') steer(e, e.hx + Math.sin(e.phase * 0.8) * 8, e.hy + Math.sin(e.phase * 0.6 + e.i) * 14, K.speed, 3, dt);
  switch (e.state) {
    case 'wake': if (e.stateT <= 0) { set(e, 'keep'); e.attackT = 0.1; } break;
    case 'keep':
      if (e.attackT > 0 || d > K.strike) break;
      if (clear(e.x, e.y, t.x, t.y)) set(e, 'aim', K.aim); else e.attackT = 0.3;
      break;
    case 'aim':
      if (e.stateT <= 0) { spit(e, t, d); set(e, 'keep'); e.attackT = between(K.gap); }
      break;
    case 'recover': if (e.stateT <= 0) { set(e, t ? 'keep' : 'home'); e.attackT = Math.max(e.attackT, 0.5); } break;
    case 'home': goHome(e, dt, K.speed, 'patrol'); break;
  }
}

function spit(e, t, d) {
  const { K } = e, lead = Math.min(K.lead, d / K.net), dx = t.x + t.vx * lead - e.x, dy = t.y + t.vy * lead - e.y, n = Math.hypot(dx, dy) || 1;
  nets.push({ x: e.x, y: e.y, vx: (dx / n) * K.net, vy: (dy / n) * K.net, r: 8, life: K.netLife, spin: 0, K, dead: false });
  burst(e.x, e.y, '#f2f6ff', 6);
}

export function updateNets(dt) {
  for (const b of nets) {
    b.x += b.vx * dt; b.y += b.vy * dt; b.life -= dt; b.spin += dt * 5;
    b.r = Math.min(b.K.netSize, b.r + dt * 40); // it opens as it flies
    if (b.life <= 0) b.dead = true;
    else if (isSolid(b.x, b.y)) { b.dead = true; burst(b.x, b.y, '#dfe6f4', 6); }
  }
  for (let i = nets.length - 1; i >= 0; i--) if (nets[i].dead) nets.splice(i, 1);
}

function falconBounce(e) {
  if (e.state !== 'lunge') return;
  set(e, 'recover', e.K.recover); e.vx *= -0.3; e.vy = -220; e.attackT = e.K.recover + between(e.K.gap);
}

export const HUNTERS = {
  falcon: {
    warning: 'A storm falcon! It hunts whatever flies: when it folds its wings, get out from under it', update: updateFalcon, draw: drawFalcon, hitPlayer: falconBounce,
    bite: (e) => (e.state === 'lunge' ? { r: e.r, damage: e.K.damage } : null),
  },
  weaver: {
    warning: 'A weaver! Its nets stick to wings. Cut them, or keep away', update: updateWeaver, draw: drawWeaver, hitPlayer() {},
    bite: (e) => ({ r: e.r - 3, damage: e.K.touch }),
  },
};

// ---- Drawing ----

function drawFalcon(ctx, e, time) {
  const flash = e.flashT > 0, dive = e.state === 'lunge', aim = e.state === 'aim';
  const body = flash ? '#fff' : '#5a6488', dark = flash ? '#fff' : '#343c5e', pale = flash ? '#fff' : '#e6ecf8', gold = flash ? '#fff' : '#ffd24a';
  if (aim) {
    ctx.fillStyle = `rgba(255, 110, 60, ${0.22 + 0.16 * Math.sin(time * 34)})`; ctx.beginPath(); ctx.arc(e.x, e.y, e.r + 14, 0, TAU); ctx.fill();
    if (e.look) { ctx.strokeStyle = 'rgba(255, 150, 90, 0.5)'; ctx.lineWidth = 1.5; ctx.setLineDash([5, 8]); ctx.beginPath(); ctx.moveTo(e.x, e.y); ctx.lineTo(e.look.x, e.look.y); ctx.stroke(); ctx.setLineDash([]); }
  }
  ctx.save(); ctx.translate(e.x, e.y); ctx.scale(e.facing * 1.25, 1.25);
  ctx.rotate(dive ? Math.atan2(e.vy, Math.abs(e.vx)) : aim ? 0.5 : Math.max(-0.35, Math.min(0.35, e.vy * 0.0013)));
  if (dive) { ctx.strokeStyle = 'rgba(230, 240, 255, 0.55)'; ctx.lineWidth = 1.6; ctx.beginPath(); for (const y of [-9, -3, 4, 10]) { ctx.moveTo(-18, y); ctx.lineTo(-52 + Math.abs(y) * 2, y * 0.8); } ctx.stroke(); }
  const folded = dive || aim, up = folded ? 0 : Math.sin(e.phase * (e.state === 'patrol' ? 6 : 15));
  const wing = (fill, dx) => { // long and pointed, or folded back along its body
    ctx.fillStyle = fill; ctx.beginPath(); ctx.moveTo(dx + 6, -3);
    if (folded) { ctx.quadraticCurveTo(dx - 6, -10, dx - 28, -1); ctx.quadraticCurveTo(dx - 8, 5, dx + 2, 3); }
    else { ctx.quadraticCurveTo(dx + 2, -8 - up * 20, dx - 22, -6 - up * 27); ctx.quadraticCurveTo(dx - 6, -2 - up * 9, dx - 8, 4); }
    ctx.fill();
  };
  wing(dark, 3);
  ctx.fillStyle = dark; ctx.beginPath(); ctx.moveTo(-9, -3); ctx.lineTo(-25, -4); ctx.lineTo(-23, 5); ctx.lineTo(-9, 4); ctx.fill();
  ctx.fillStyle = body; ctx.beginPath(); ctx.ellipse(0, 0, 13, 6.5, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = pale; ctx.beginPath(); ctx.ellipse(3, 2.6, 9, 3.6, 0, 0, TAU); ctx.fill();
  ctx.strokeStyle = dark; ctx.lineWidth = 1; ctx.beginPath(); for (let i = 0; i < 4; i++) { ctx.moveTo(-3 + i * 3.4, 1.5); ctx.lineTo(-4 + i * 3.4, 5); } ctx.stroke();
  ctx.fillStyle = body; ctx.beginPath(); ctx.arc(12, -3, 5.4, 0, TAU); ctx.fill();
  ctx.fillStyle = pale; ctx.beginPath(); ctx.arc(13.5, -0.8, 3, 0, TAU); ctx.fill();
  ctx.fillStyle = gold; ctx.beginPath(); ctx.moveTo(16, -5); ctx.quadraticCurveTo(23, -4, 21, 2); ctx.lineTo(16.5, -1); ctx.fill();
  ctx.fillStyle = aim || dive ? '#ff5a3a' : gold; ctx.beginPath(); ctx.arc(13.6, -4.6, 1.8, 0, TAU); ctx.fill();
  ctx.fillStyle = gold; if (!folded) { ctx.fillRect(-2, 5, 2, 4); ctx.fillRect(3, 5, 2, 4); }
  wing(body, 0);
  if (!folded) { ctx.strokeStyle = gold; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(-3, -5 - up * 12); ctx.lineTo(-20, -6 - up * 25); ctx.stroke(); }
  ctx.restore();
}

// Where its thread is tied: the first wood or leaves over it.
function tied(e) {
  let y = e.hy;
  while (e.hy - y < 16 * TILE && !isSolid(e.hx, y)) y -= 8;
  return y + 6;
}

function drawWeaver(ctx, e, time) {
  const flash = e.flashT > 0, aim = e.state === 'aim', top = (e.top ??= tied(e));
  const shell = flash ? '#fff' : '#7a3f78', dark = flash ? '#eee' : '#38203e', mark = flash ? '#fff' : '#f0c84a';
  ctx.strokeStyle = 'rgba(236, 242, 255, 0.75)'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(e.hx, top); ctx.lineTo(e.x, e.y - 14); ctx.stroke();
  ctx.strokeStyle = 'rgba(236, 242, 255, 0.34)'; ctx.lineWidth = 1; // a wheel of silk where the thread is tied
  ctx.beginPath(); for (let i = 0; i <= 6; i++) { const a = (i / 6) * Math.PI; ctx.moveTo(e.hx, top - 4); ctx.lineTo(e.hx + Math.cos(a) * 62, top - 4 + Math.sin(a) * 46); } ctx.stroke();
  for (const q of [0.35, 0.65, 0.92]) { ctx.beginPath(); for (let i = 0; i <= 6; i++) { const a = (i / 6) * Math.PI; ctx.lineTo(e.hx + Math.cos(a) * 62 * q, top - 4 + Math.sin(a) * 46 * q); } ctx.stroke(); }
  ctx.save(); ctx.translate(e.x, e.y);
  ctx.strokeStyle = dark; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) {
    const w = Math.sin(time * 2.4 + i * 1.3 + e.i) * 2, hold = aim && i > 1; // it holds the net between its lower legs
    const kx = s * (17 + i * 2.5), ky = -15 + i * 8 + w, fx = s * (hold ? 9 : 27 - Math.abs(i - 1.5) * 3), fy = hold ? 24 : -21 + i * 15 + w;
    ctx.beginPath(); ctx.moveTo(s * 5, -4 + i * 3); ctx.lineTo(kx, ky); ctx.lineTo(fx, fy); ctx.stroke();
  }
  ctx.fillStyle = shell; ctx.beginPath(); ctx.ellipse(0, -6, 14, 15, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = mark; for (const [x, y, r] of [[0, -14, 3.2], [-6, -7, 2.8], [6, -7, 2.8], [0, -1, 2.6]]) { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); }
  ctx.fillStyle = dark; ctx.beginPath(); ctx.arc(0, 11, 8, 0, TAU); ctx.fill();
  ctx.fillStyle = aim ? '#ff6a4a' : '#9ff4c8'; for (const [x, y, r] of [[-3.4, 12, 1.9], [3.4, 12, 1.9], [-6, 9.4, 1.1], [6, 9.4, 1.1]]) { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); }
  ctx.restore(); ctx.lineCap = 'butt'; ctx.lineJoin = 'miter';
  if (aim) drawWeb(ctx, e.x, e.y + 26, 5 + 9 * (1 - e.stateT / e.K.aim), time * 6, 0.95);
}

// A round net of silk.
function drawWeb(ctx, x, y, r, turn, a) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(turn);
  ctx.fillStyle = `rgba(230, 238, 255, ${a * 0.2})`; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill();
  ctx.strokeStyle = `rgba(246, 249, 255, ${a})`; ctx.lineWidth = 1.5; ctx.beginPath();
  for (let i = 0; i < 4; i++) { const q = (i * Math.PI) / 4; ctx.moveTo(-Math.cos(q) * r, -Math.sin(q) * r); ctx.lineTo(Math.cos(q) * r, Math.sin(q) * r); }
  for (const k of [0.5, 0.95]) for (let i = 0; i <= 8; i++) { const q = (i * Math.PI) / 4; ctx[i ? 'lineTo' : 'moveTo'](Math.cos(q) * r * k, Math.sin(q) * r * k); }
  ctx.stroke(); ctx.restore();
}

export function drawNets(ctx) {
  for (const b of nets) if (onScreen(b.x, b.y, 40, 40)) drawWeb(ctx, b.x, b.y, b.r, b.spin, 0.95);
}

// Silk clinging to you: p.webT seconds of it left.
export function drawWebbed(ctx, p, time) {
  if (!(p.webT > 0)) return;
  drawWeb(ctx, p.x, p.y - p.h / 2, Math.max(p.w, p.h) * 0.7 + Math.sin(time * 30) * 1.5, Math.sin(time * 9) * 0.3, Math.min(1, p.webT * 2));
}
