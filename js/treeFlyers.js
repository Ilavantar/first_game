// What flies round the great tree (levels/meadow/greatTrunk.js, highBoughs.js). They're `skyFoes` in the level data, and
// skyFoes.js keeps them, brings them back and takes your blows. Numbers are in SKY_FOES in config.js.
//
//   eagle         a giant eagle: it circles its nest, and screeches when it sees you (your warning). It hangs over you, draws in
//                 its wings, talons out (another warning), and dives where you're going. Then it has to climb again: hit it then.
//   scholar       a storm scholar, a guard of the simurgh's court: an eagle twice as big, learned in mystic magic, and never alone. It keeps
//                 its distance and calls down mystic light in a row, one bolt after another (thin lines of light show where); or it gathers its magic in
//                 its feathers until it glows, and shoots straight through where you were. Come too close and it claps its wings: a ring
//                 of mystic force. Below half its health all of it comes faster. Nothing you do breaks its aim.
//   hornet        a leaf hornet, small and never alone: it zigzags round you, stops dead for a moment, and stings.
//
// What hunts only things that fly (storm falcons and weavers) is in skyHunters.js.
//
// Each kind is { warning, update(e, dt, t, d), bite(e, px, py), hitPlayer(e), draw(ctx, e, time) }. t: your middle, or null;
// d: how far away you are.
import { set, between, angry, callBolt, goHome, steer, brake, clear } from './skyMoves.js';
import { patrol, rush, hover } from './flyerWays.js';
import { HUNTERS } from './skyHunters.js';
import { burst } from './effects.js';

const TAU = Math.PI * 2;

// ---- Giant eagles ----

function updateEagle(e, dt, t, d) {
  const { K } = e;
  switch (e.state) {
    case 'patrol': patrol(e, dt); break;
    case 'wake':
      brake(e, dt, 4);
      if (e.stateT <= 0) { set(e, 'keep'); e.side = t && e.x < t.x ? -1 : 1; e.attackT = 0.4; }
      break;
    case 'keep':
      hover(e, dt, t, K.dist, K.height, K.speed);
      if (e.attackT <= 0 && d < K.strike) { if (clear(e.x, e.y, t.x, t.y)) set(e, 'aim', K.aim); else e.attackT = 0.3; }
      break;
    case 'aim':
      brake(e, dt, 6);
      if (e.stateT <= 0) rush(e, t, d, 'lunge', K.lunge, K.lungeTime);
      break;
    case 'lunge':
      if (e.stateT <= 0 || e.bumped) { set(e, 'recover', K.recover); e.attackT = K.recover + between(K.gap); if (Math.random() < 0.5) e.side = -e.side; }
      break;
    case 'recover':
      brake(e, dt, 2.5);
      if (e.stateT <= 0) set(e, t ? 'keep' : 'home');
      break;
    case 'home': goHome(e, dt, K.speed * 0.8, 'patrol'); break;
  }
}

// ---- Storm scholars ----

function updateScholar(e, dt, t, d) {
  const { K } = e, fast = angry(e) ? 0.72 : 1;
  switch (e.state) {
    case 'patrol': patrol(e, dt); break;
    case 'wake':
      brake(e, dt, 4);
      if (e.stateT <= 0) { set(e, 'keep'); e.side = t && e.x < t.x ? -1 : 1; e.attackT = 0.1 + (e.i % 3) * 0.45; e.turn = e.i; } // not all at the same instant
      break;
    case 'keep':
      hover(e, dt, t, K.dist, K.height, K.speed / fast);
      if (d < K.clapRange && e.clapT <= 0) { set(e, 'swell', K.swell * fast); break; }
      if (e.attackT > 0) break;
      if (!clear(e.x, e.y, t.x, t.y)) { e.attackT = 0.3; break; }
      e.turn = (e.turn ?? 0) + 1;
      set(e, e.turn % 2 ? 'aim' : 'gather', (e.turn % 2 ? K.aim : K.gather) * fast);
      break;
    case 'aim': { // a row of bolts, running after you
      brake(e, dt, 5);
      if (e.stateT > 0) break;
      const n = angry(e) ? K.volley[1] : K.volley[0], dir = Math.sign(t.vx) || (Math.random() < 0.5 ? -1 : 1);
      for (let i = 0; i < n; i++) callBolt(t, dir * (i - 1) * K.spread, K, i * K.beat);
      set(e, 'keep'); e.attackT = between(K.gap) * fast;
      if (Math.random() < 0.4) e.side = -e.side;
      break;
    }
    case 'gather':
      brake(e, dt, 5);
      if (e.stateT <= 0) rush(e, t, d, 'charge', K.charge, K.chargeTime);
      break;
    case 'charge':
      if (Math.random() < dt * 40) burst(e.x, e.y, '#a0ffdc', 1);
      if (e.stateT <= 0 || e.bumped) { set(e, 'recover', K.recover); e.attackT = K.recover + between(K.gap) * fast; e.side = e.vx > 0 ? 1 : -1; }
      break;
    case 'swell': // its wings go up...
      brake(e, dt, 6);
      if (e.stateT <= 0) { set(e, 'clap', K.clap); burst(e.x, e.y, '#a0ffdc', 14); }
      break;
    case 'clap': // ...and come together
      brake(e, dt, 6);
      if (e.stateT <= 0) { set(e, 'keep'); e.clapT = K.clapRest; e.attackT = Math.max(e.attackT, 0.8); }
      break;
    case 'recover':
      brake(e, dt, 2.5);
      if (e.stateT <= 0) { set(e, t ? 'keep' : 'home'); e.attackT = Math.max(e.attackT, 0.4); }
      break;
    case 'home': goHome(e, dt, K.speed * 0.8, 'patrol'); break;
  }
  e.clapT = (e.clapT ?? 0) - dt;
}

// ---- Leaf hornets ----

function updateHornet(e, dt, t, d) {
  const { K } = e;
  switch (e.state) {
    case 'patrol': steer(e, e.hx + Math.cos(e.phase * 1.3) * e.range, e.hy + Math.sin(e.phase * 2.3) * 22, K.patrol, 4, dt); if (Math.abs(e.vx) > 8) e.facing = e.vx > 0 ? 1 : -1; break;
    case 'wake':
      brake(e, dt, 5);
      if (e.stateT <= 0) { set(e, 'keep'); e.side = e.i % 2 ? 1 : -1; e.attackT = 0.3 + (e.i % 3) * 0.5; }
      break;
    case 'keep': {
      const a = e.phase * 2.2 * e.side + e.i * 2.1;
      steer(e, t.x + Math.cos(a) * K.dist + Math.sin(e.phase * 9) * 14, t.y - 26 + Math.sin(a) * K.dist * 0.6, K.speed, 5, dt);
      if (e.attackT <= 0 && d < K.strike) { if (clear(e.x, e.y, t.x, t.y)) set(e, 'aim', K.aim); else e.attackT = 0.3; }
      break;
    }
    case 'aim':
      brake(e, dt, 9);
      if (e.stateT <= 0) rush(e, t, d, 'lunge', K.lunge, K.lungeTime);
      break;
    case 'lunge':
      if (e.stateT <= 0 || e.bumped) { set(e, 'recover', K.recover); e.attackT = K.recover + between(K.gap); }
      break;
    case 'recover':
      brake(e, dt, 4);
      if (e.stateT <= 0) set(e, t ? 'keep' : 'home');
      break;
    case 'home': goHome(e, dt, K.speed * 0.8, 'patrol'); break;
  }
}

// ---- Hits ----

const bodyBite = (e) => (e.state === 'wake' || e.state === 'patrol' ? null : { r: e.r - 3, damage: e.state === 'lunge' ? e.K.damage : e.K.touch });
function bounce(e) {
  if (e.state !== 'lunge' && e.state !== 'charge') return;
  set(e, 'recover', e.K.recover); e.vx *= -0.35; e.vy = -150; e.attackT = e.K.recover + between(e.K.gap);
}

export const TREE_FLYERS = {
  eagle: { warning: 'A giant eagle! It draws in its wings before it dives', update: updateEagle, draw: drawEagle, hitPlayer: bounce, bite: bodyBite },
  scholar: {
    warning: 'Storm scholars, the guards of the simurgh! Their mystic magic is made to bring wings down',
    update: updateScholar, draw: drawScholar, hitPlayer: bounce,
    bite(e, px, py) {
      if (e.state === 'clap') return clear(e.x, e.y, px, py) ? { r: e.K.clapReach, damage: e.K.clapDamage } : null;
      return e.state === 'charge' ? { r: e.r, damage: e.K.damage } : bodyBite(e);
    },
  },
  ...HUNTERS,
  hornet: { warning: 'Leaf hornets! Their nest must be near', update: updateHornet, draw: drawHornet, hitPlayer: bounce, bite: (e) => (e.state === 'lunge' ? { r: e.r, damage: e.K.damage } : null) },
};

// ---- Drawing ----

const EAGLE = { body: '#7a4e2e', dark: '#4e3020', light: '#a8733e', tip: '#d8b47a', head: '#f4ead2', beak: '#f0a828', eye: '#ffd84a' };
const SCHOLAR = { body: '#2f4a70', dark: '#1e2c50', light: '#5f9ab0', tip: '#7af0cc', head: '#e8f6f2', beak: '#ffc83a', eye: '#a8ffe4', glasses: '#ffd86a' };
const WHITE = { body: '#fff', dark: '#e8e8f0', light: '#fff', tip: '#fff', head: '#fff', beak: '#fff', eye: '#fff' };
const POSES = 10; // wingbeats are drawn once per pose, and stamped (sprites.js)

// An eagle in flight, seen from the side, about 100 across. pose: how high its wings are (-1 to 1), or 'dive'.
function eaglePose(ctx, C, pose, talons) {
  const dive = pose === 'dive', up = dive ? 0.9 : pose;
  const wing = (dx, dy, body, tip) => {
    ctx.save(); ctx.translate(dx, dy); if (dive) ctx.rotate(-0.5);
    const y = -30 * up, len = dive ? 44 : 52;
    for (let i = 0; i < 6; i++) { // long feathers at the wing's end, spread like fingers
      const a = Math.atan2(y, -len) + (i - 1.5) * 0.17 * (up >= 0 ? -1 : 1), l = len - i * 6 + 6;
      ctx.fillStyle = i % 2 ? tip : body; ctx.beginPath(); ctx.ellipse(Math.cos(a) * l * 0.62, Math.sin(a) * l * 0.62, l * 0.42, 4.6, a, 0, TAU); ctx.fill();
    }
    ctx.fillStyle = body; ctx.beginPath(); ctx.moveTo(8, -3); ctx.quadraticCurveTo(-8, y * 0.75 - 6, -34, y * 0.8 - 2); ctx.quadraticCurveTo(-20, y * 0.3 + 9, -8, 8); ctx.fill();
    ctx.restore();
  };
  wing(4, -4, C.dark, C.dark);
  for (let i = -1; i <= 1; i++) { ctx.fillStyle = i ? C.dark : C.tip; ctx.beginPath(); ctx.ellipse(-27, 4 + i * 4, 13, 4, 0.12 + i * 0.22, 0, TAU); ctx.fill(); } // tail
  ctx.fillStyle = C.body; ctx.beginPath(); ctx.ellipse(-2, 1, 21, 10.5, dive ? 0.12 : -0.08, 0, TAU); ctx.fill();
  ctx.fillStyle = C.light; for (let i = 0; i < 7; i++) { ctx.beginPath(); ctx.arc(-10 + i * 4, 6 - (i % 2) * 3, 3, 0, Math.PI); ctx.fill(); }
  ctx.strokeStyle = C.beak; ctx.lineWidth = 2.8; ctx.lineCap = 'round'; ctx.beginPath(); // legs: tucked in, or talons out
  for (const x of [-4, 5]) { if (talons) { ctx.moveTo(x, 8); ctx.lineTo(x + 6, 17); for (const q of [-5, 0, 5]) { ctx.moveTo(x + 6, 17); ctx.lineTo(x + 8 + q, 23 - Math.abs(q) * 0.3); } } else { ctx.moveTo(x - 4, 9); ctx.lineTo(x - 9, 11); } }
  ctx.stroke(); ctx.lineCap = 'butt';
  ctx.fillStyle = C.head; ctx.beginPath(); ctx.ellipse(19, -5, 10, 8, -0.15, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.moveTo(14, -12); ctx.lineTo(3, -13); ctx.lineTo(10, -4); ctx.fill();
  ctx.beginPath(); ctx.moveTo(12, 1); ctx.lineTo(5, 6); ctx.lineTo(16, 4); ctx.fill();
  ctx.fillStyle = C.beak; ctx.beginPath(); ctx.moveTo(26, -10); ctx.quadraticCurveTo(38, -9, 36, 2); ctx.quadraticCurveTo(32, -3, 26, -2); ctx.fill();
  ctx.fillStyle = C.eye; ctx.beginPath(); ctx.arc(22, -7, 2.5, 0, TAU); ctx.fill(); ctx.fillStyle = '#1a1014'; ctx.beginPath(); ctx.arc(22.6, -6.8, 1.3, 0, TAU); ctx.fill(); ctx.fillRect(18, -11, 8, 1.8);
  if (C.glasses) { // a scholar's spectacles, and the strap that keeps them on in a dive
    ctx.strokeStyle = C.glasses; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(22.3, -6.6, 4.4, 0, TAU); ctx.moveTo(17.9, -6.6); ctx.lineTo(9, -8); ctx.moveTo(26.6, -7.6); ctx.lineTo(29, -8.6); ctx.stroke();
  }
  wing(-2, -2, C.body, C.tip);
  ctx.fillStyle = C.light; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.ellipse(-3 - i * 6, -5 - 30 * up * (0.1 + i * 0.12), 6, 3, Math.atan2(-30 * up, -52), 0, TAU); ctx.fill(); }
}

function flyingEagle(ctx, e, C, name, size) {
  const flash = e.flashT > 0, diving = e.state === 'lunge' || e.state === 'charge', aiming = e.state === 'aim' || e.state === 'gather';
  const pose = diving ? 'dive' : e.state === 'swell' ? 1 : e.state === 'clap' ? -1 : Math.sin(Math.round(((e.phase * (aiming ? 14 : 7)) % TAU) / TAU * POSES) / POSES * TAU);
  const talons = diving || e.state === 'aim';
  ctx.save();
  ctx.translate(e.x, e.y); ctx.scale(e.facing * size, size);
  ctx.rotate(diving ? Math.atan2(e.vy, Math.abs(e.vx)) * 0.85 : e.state === 'wake' ? -0.35 : Math.max(-0.3, Math.min(0.3, e.vy * 0.0013)));
  const key = `${name} ${diving ? 'd' : pose.toFixed(2)} ${+talons}${+flash}`;
  turned(ctx, key, [-70, -52, 116, 96], (c) => eaglePose(c, flash ? WHITE : C, pose, talons));
  ctx.restore();
}

// stamp() draws upright pictures only; this one keeps the canvas's turn and mirroring.
function turned(ctx, key, box, draw) {
  const m = ctx.getTransform(), s = Math.hypot(m.a, m.b);
  let pic = pictures.get(key);
  if (!pic || Math.abs(pic.s - s) > 1e-3) {
    const c = document.createElement('canvas');
    c.width = Math.ceil(box[2] * s); c.height = Math.ceil(box[3] * s);
    const g = c.getContext('2d'); g.setTransform(s, 0, 0, s, -box[0] * s, -box[1] * s); draw(g);
    if (pictures.size > 60) pictures.delete(pictures.keys().next().value);
    pictures.set(key, pic = { c, s });
  }
  ctx.drawImage(pic.c, box[0], box[1], pic.c.width / s, pic.c.height / s);
}
const pictures = new Map();

function drawEagle(ctx, e, time) {
  if (e.state === 'aim') { ctx.fillStyle = `rgba(255, 120, 50, ${0.2 + 0.14 * Math.sin(time * 30)})`; ctx.beginPath(); ctx.arc(e.x, e.y, e.r + 16, 0, TAU); ctx.fill(); }
  if (e.state === 'wake') cry(ctx, e, '255, 236, 190');
  if (e.state === 'lunge') streaks(ctx, e, '255, 240, 210');
  flyingEagle(ctx, e, EAGLE, 'eagle', 1);
}

// Its cry, as rings going out from its beak; and the air torn behind it as it dives.
function cry(ctx, e, rgb) {
  const k = 1 - Math.max(0, e.stateT) / e.K.wake;
  ctx.lineWidth = 2;
  for (let i = 0; i < 3; i++) { const q = k - i * 0.2; if (q <= 0) continue; ctx.strokeStyle = `rgba(${rgb}, ${0.8 * (1 - q)})`; ctx.beginPath(); ctx.arc(e.x + e.facing * 30, e.y - 8, 6 + q * 46, 0, TAU); ctx.stroke(); }
}
function streaks(ctx, e, rgb) {
  const n = Math.hypot(e.vx, e.vy) || 1, dx = e.vx / n, dy = e.vy / n;
  ctx.lineWidth = 2;
  for (let i = -2; i <= 2; i++) { const x = e.x - dx * 24 - dy * i * 9, y = e.y - dy * 24 + dx * i * 9; ctx.strokeStyle = `rgba(${rgb}, ${0.5 - Math.abs(i) * 0.12})`; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - dx * (62 - Math.abs(i) * 12), y - dy * (62 - Math.abs(i) * 12)); ctx.stroke(); }
}

function drawScholar(ctx, e, time) {
  const { K } = e, S = 1.55, hot = e.state === 'charge' ? 1 : e.state === 'gather' ? 1 - e.stateT / K.gather : e.state === 'aim' ? 0.7 : e.state === 'swell' ? 1 - e.stateT / K.swell : 0.15;
  const r = 60 + hot * 34, g = ctx.createRadialGradient(e.x, e.y, 6, e.x, e.y, r);
  g.addColorStop(0, `rgba(160, 255, 222, ${0.25 + hot * 0.5})`); g.addColorStop(0.5, `rgba(90, 210, 200, ${0.12 + hot * 0.24})`); g.addColorStop(1, 'rgba(80, 190, 190, 0)');
  ctx.fillStyle = g; ctx.fillRect(e.x - r, e.y - r, r * 2, r * 2);
  if (e.state === 'wake') cry(ctx, e, '170, 245, 220');
  if (e.state === 'charge') streaks(ctx, e, '150, 255, 220');
  if (e.state === 'swell') { ctx.strokeStyle = `rgba(150, 255, 220, ${0.3 + 0.5 * hot})`; ctx.lineWidth = 1.6; ctx.setLineDash([6, 7]); ctx.beginPath(); ctx.arc(e.x, e.y, K.clapReach, 0, TAU); ctx.stroke(); ctx.setLineDash([]); } // how far the thunder will reach
  if (e.state === 'clap') {
    const k = 1 - Math.max(0, e.stateT) / K.clap;
    ctx.fillStyle = `rgba(140, 250, 215, ${0.26 * (1 - k)})`; ctx.beginPath(); ctx.arc(e.x, e.y, K.clapReach, 0, TAU); ctx.fill();
    for (let i = 0; i < 3; i++) { ctx.strokeStyle = `rgba(215, 255, 242, ${0.9 * (1 - k)})`; ctx.lineWidth = 5 - i * 1.4; ctx.beginPath(); ctx.arc(e.x, e.y, K.clapReach * Math.max(0.1, Math.min(1, 0.4 + k - i * 0.16)), 0, TAU); ctx.stroke(); }
  }
  if (hot > 0.15) { // the signs of its art, turning round it
    ctx.save(); ctx.translate(e.x, e.y); ctx.rotate(time * 0.9 * e.facing);
    ctx.strokeStyle = `rgba(150, 255, 220, ${0.25 + 0.5 * hot})`; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(0, 0, 58, 0, TAU); ctx.stroke();
    for (let i = 0; i < 6; i++) { ctx.rotate(TAU / 6); ctx.beginPath(); ctx.moveTo(0, -66); ctx.lineTo(0, -52); ctx.moveTo(-4, -62); ctx.lineTo(4, i % 2 ? -62 : -56); ctx.arc(0, -70, 2.6, Math.PI / 2, Math.PI * 2.5); ctx.stroke(); }
    ctx.restore();
  }
  flyingEagle(ctx, e, SCHOLAR, 'scholar', S);
  if (hot > 0.5 || Math.sin(time * 7 + e.i * 2.3) > 0.4) { // sparks running along its wings
    ctx.strokeStyle = `rgba(170, 255, 226, ${0.5 + hot * 0.5})`; ctx.lineWidth = 1.6;
    for (let i = 0; i < 2 + hot * 3; i++) {
      const a = time * 13 + i * 2.2; let x = e.x + Math.cos(a) * 34, y = e.y + Math.sin(a * 1.3) * 16;
      ctx.beginPath(); ctx.moveTo(x, y); for (let j = 0; j < 4; j++) { x += Math.sin(a * 7 + j * 2.7) * 13; y += Math.cos(a * 5 + j * 3.1) * 11; ctx.lineTo(x, y); } ctx.stroke();
    }
  }
}

function drawHornet(ctx, e, time) {
  const flash = e.flashT > 0, sting = e.state === 'lunge' || e.state === 'aim', y = e.y + Math.sin(time * 20 + e.i) * 1.5;
  if (e.state === 'aim') { ctx.fillStyle = `rgba(255, 90, 40, ${0.25 + 0.15 * Math.sin(time * 40)})`; ctx.beginPath(); ctx.arc(e.x, y, e.r + 9, 0, TAU); ctx.fill(); }
  ctx.save(); ctx.translate(e.x, y); ctx.scale(e.facing * 1.15, 1.15); ctx.rotate(e.state === 'lunge' ? Math.atan2(e.vy, Math.abs(e.vx)) : 0.15);
  const beat = Math.sin(time * 70 + e.i) * 0.5; // wings like two leaves
  for (const [a, c] of [[-1.9 + beat, 'rgba(150, 220, 150, 0.55)'], [-1.2 - beat, 'rgba(200, 245, 180, 0.65)']]) { ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(-1 + Math.cos(a) * 9, -4 + Math.sin(a) * 9, 10, 4, a, 0, TAU); ctx.fill(); }
  ctx.strokeStyle = '#2a2018'; ctx.lineWidth = 1.2; ctx.beginPath(); for (let i = 0; i < 3; i++) { ctx.moveTo(1 + i * 3, 4); ctx.lineTo(-1 + i * 3, 10); } ctx.stroke();
  ctx.save(); ctx.translate(-4, 1); ctx.rotate(sting ? 0.9 : 0.25); // its tail end curls under to sting
  ctx.fillStyle = flash ? '#fff' : '#e8a82a'; ctx.beginPath(); ctx.ellipse(-7, 0, 9.5, 5.5, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = flash ? '#fff' : '#33241c'; for (const x of [-13, -8.5, -4]) ctx.fillRect(x, -5, 2.4, 10);
  ctx.beginPath(); ctx.moveTo(-15, -1.6); ctx.lineTo(-23, 0); ctx.lineTo(-15, 1.6); ctx.fill(); ctx.restore();
  ctx.fillStyle = flash ? '#fff' : '#5a7a34'; ctx.beginPath(); ctx.arc(1, 0, 5.4, 0, TAU); ctx.fill();
  ctx.fillStyle = flash ? '#fff' : '#d8922a'; ctx.beginPath(); ctx.arc(8, 0, 4.6, 0, TAU); ctx.fill();
  ctx.fillStyle = sting ? '#ff4a3a' : '#2a1414'; ctx.beginPath(); ctx.ellipse(9.5, -1.2, 2, 2.7, 0.3, 0, TAU); ctx.fill();
  ctx.strokeStyle = '#33241c'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(9, -4); ctx.lineTo(13, -9); ctx.moveTo(11, -3); ctx.lineTo(16, -6); ctx.stroke();
  ctx.restore();
}
