// The flyers of the high hunting grounds (levels/hunting/heights.js), besides the hunters and spitters of the
// ground below. Each wants to be fought in its own way. Numbers are in HIGH_FLYERS in config.js.
//
//   glimmer:  a glimmerwing, a golden moth full of energy. It never fights: when it sees you it flees, jinking, a
//             little faster than a bird flies, but it tires every couple of seconds and flutters slowly for a while.
//             It doesn't stray far from home, so it can be cornered.
//   ironwing: an armoured beetle. Blows from the front glance off. It lines up with you, rears up with a glowing horn
//             (your warning), and charges straight ahead. Get behind it while it brakes (it's slow to turn), or
//             let it crash into an island: it hangs there dazed, open from every side.
//   shade:    mist with eyes. Nothing can touch it while it's mist, and it does no harm. It drifts round you, turns
//             solid with glowing claws (your warning) and strikes. It stays solid for a moment: that's when to hit it.
//   warden:   a pale lantern that keeps its distance and never fights, but every hunter in its light is warded: no
//             blow gets through (but the mightiest). Beat it first, or hit it: its wards fail for a moment.
//
// Each kind is an entry in enemies.js's KINDS: update(e, dt, t) moves it (t: the player's middle, or null), draw()
// draws it, blocks(e, fromX, power) says if a blow glances off, touchable(e) if anything can touch it, touch(e) the
// health it costs to bump into it.
import { HIGH_FLYERS, HUNTER } from './config.js';
import { burst } from './effects.js';
import { circle, clear, blocked, dist, fly, goHome, pick, slow, steer } from './flyerMoves.js';

const { glimmer: G, ironwing: I, shade: S, warden: W } = HIGH_FLYERS;
const TAU = Math.PI * 2;
const set = (e, state, t = 0) => { e.state = state; e.stateT = t; };

// What the three that hunt share: noticing you, and giving up. Returns true when that's all for this frame.
function watch(e, dt, t, K) {
  e.stateT -= dt;
  const d = t ? dist(e.x, e.y, t.x, t.y) : Infinity, strayed = dist(e.x, e.y, e.cx, e.cy);
  if ((e.state === 'stalk' || e.state === 'recover' || e.state === 'windup') && (!t || d > HUNTER.loseRange || strayed > HUNTER.leash)) set(e, 'home');
  if (e.state === 'circle') {
    circle(e, dt);
    if (d < K.sight) set(e, 'notice', HUNTER.noticeTime);
    return true;
  }
  if (e.state === 'home') {
    goHome(e, dt);
    if (e.state === 'home' && d < K.sight * 0.8 && strayed < HUNTER.leash * 0.5) set(e, 'notice', HUNTER.noticeTime * 0.5);
    return true;
  }
  if (e.state === 'notice') {
    if (!t) set(e, 'home');
    else if (e.stateT <= 0) stalk(e, t, K);
    return true;
  }
  return false;
}

function stalk(e, t, K) {
  if (!t) { set(e, 'home'); return; }
  set(e, 'stalk', K.stalkTime ? pick(K.stalkTime) : 0);
  e.side = e.x < t.x ? -1 : 1;
  e.drift = (Math.random() < 0.5 ? -1 : 1) * (0.7 + Math.random() * 0.7);
  e.ring = Math.atan2(e.y - t.y, e.x - t.x);
}

// ---- Glimmerwing ----

function updateGlimmer(e, dt, t) {
  e.stateT -= dt;
  e.weaveT += dt;
  const d = t ? dist(e.x, e.y, t.x, t.y) : Infinity;
  if (e.state === 'circle' || e.state === 'home') {
    if (e.state === 'circle') circle(e, dt); else goHome(e, dt);
    if (d < G.sight && clear(e.x, e.y, t.x, t.y)) { set(e, 'flee', G.burst); burst(e.x, e.y, '#ffe07a', 6); }
    return;
  }
  if (d > G.safe) { set(e, 'home'); return; }
  if (e.stateT <= 0) e.state === 'flee' ? set(e, 'tired', G.tired) : set(e, 'flee', G.burst);
  // Away from you, jinking up and down, but back toward home the further it has strayed.
  const away = Math.atan2(e.y - t.y, e.x - t.x) + Math.sin(e.weaveT * 5) * 0.5;
  const home = Math.atan2(e.cy - e.y, e.cx - e.x), pull = Math.min(1.6, (dist(e.x, e.y, e.cx, e.cy) / G.leash) ** 3 * 1.4);
  const round = away + (Math.sin(home - away) >= 0 ? 1 : -1) * Math.PI / 2; // so it goes round you, not into your arms
  const sum = (f) => f(away) + f(home) * pull + f(round) * pull * 0.8;
  const go = Math.atan2(sum(Math.sin), sum(Math.cos));
  let a = go;
  for (let i = 1; i < 8 && blocked(e, e.x + Math.cos(a) * 44, e.y + Math.sin(a) * 44); i++) a = go + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 0.7; // round what's in its way
  steer(e, e.x + Math.cos(a) * 100, e.y + Math.sin(a) * 100, e.state === 'flee' ? G.speed : G.tiredSpeed, dt, 5);
}

// ---- Ironwing ----

function updateIronwing(e, dt, t) {
  if (watch(e, dt, t, I)) {
    if (e.state === 'notice' && t) e.facing = t.x > e.x ? 1 : -1;
    else if (Math.abs(e.vx) > 10) e.facing = e.vx > 0 ? 1 : -1;
    return;
  }
  if (e.state === 'stalk') {
    // It's slow to turn round: get past it and its back is open.
    const want = t.x > e.x ? 1 : -1;
    e.turnT = want === e.facing ? 0 : e.turnT + dt;
    if (e.turnT > I.turn) { e.facing = want; e.turnT = 0; e.side = -want; }
    e.weaveT += dt;
    steer(e, t.x - e.facing * I.range, t.y + Math.sin(e.weaveT * 2.5) * 10, I.speed, dt);
    const dx = (t.x - e.x) * e.facing;
    if (e.stateT <= 0 && dx > 60 && dx < I.range * 1.9 && Math.abs(t.y - e.y) < I.line && clear(e.x, e.y, t.x, t.y)) set(e, 'windup', I.windup);
  } else if (e.state === 'windup') {
    slow(e, dt, 6); fly(e, dt);
    if (e.stateT <= 0) {
      const dx = Math.max(40, (t.x - e.x) * e.facing), slope = Math.max(-I.slope, Math.min(I.slope, (t.y - e.y) / dx)), n = Math.hypot(1, slope);
      e.vx = (e.facing / n) * I.chargeSpeed; e.vy = (slope / n) * I.chargeSpeed;
      set(e, 'lunge', I.chargeTime);
    }
  } else if (e.state === 'lunge') {
    fly(e, dt);
    if (e.vx === 0) { // head first into rock
      burst(e.x + e.facing * e.r, e.y, '#c8b48a', 18); burst(e.x + e.facing * e.r, e.y, '#d8f4ff', 8);
      e.vx = -e.facing * 90; e.vy = 0;
      set(e, 'stunned', I.stun);
    } else if (e.stateT <= 0) set(e, 'recover', I.recover);
  } else if (e.state === 'stunned' || e.state === 'recover') {
    slow(e, dt, 3); fly(e, dt);
    if (e.stateT <= 0) { e.turnT = 0; stalk(e, t, I); }
  }
}

// ---- Shade ----

const solid = (e) => e.state === 'windup' || e.state === 'lunge' || e.state === 'recover' || e.frozenT > 0;

function updateShade(e, dt, t) {
  if (watch(e, dt, t, S)) return;
  e.weaveT += dt;
  if (e.state === 'stalk') {
    e.ring += e.drift * dt * 1.6;
    steer(e, t.x + Math.cos(e.ring) * S.range, t.y + Math.sin(e.ring) * S.range * 0.75, S.speed, dt);
    if (e.stateT <= 0 && dist(e.x, e.y, t.x, t.y) < S.range * 1.6 && clear(e.x, e.y, t.x, t.y)) set(e, 'windup', S.windup);
  } else if (e.state === 'windup') {
    slow(e, dt, 8); fly(e, dt);
    e.aimX = t.x - e.x; e.aimY = t.y - e.y;
    if (e.stateT <= 0) {
      const ax = e.aimX + (t.vx ?? 0) * 0.2, ay = e.aimY + (t.vy ?? 0) * 0.12, n = Math.hypot(ax, ay) || 1;
      e.vx = (ax / n) * S.lungeSpeed; e.vy = (ay / n) * S.lungeSpeed;
      set(e, 'lunge', S.lungeTime);
    }
  } else if (e.state === 'lunge') {
    fly(e, dt);
    if (e.stateT <= 0) set(e, 'recover', S.recover);
  } else if (e.state === 'recover') {
    slow(e, dt, 3); fly(e, dt);
    if (e.stateT <= 0) stalk(e, t, S);
  }
}

// ---- Warden ----

function updateWarden(e, dt, t) {
  if (watch(e, dt, t, W)) return;
  e.weaveT += dt;
  if (e.state === 'stalk') { // hangs back, above you and to the side it's on
    if (Math.abs(e.x - t.x) > 30) e.side = Math.sign(e.x - t.x);
    steer(e, t.x + e.side * W.range, t.y - W.height + Math.sin(e.weaveT * 2) * 14, W.speed, dt);
  } else {
    slow(e, dt, 3); fly(e, dt);
    if (e.stateT <= 0) stalk(e, t, W);
  }
}

// The wardens whose light is up this frame. Frozen ones aren't among them (they don't move either).
let wardens = [];
export function setWardens(moving) {
  wardens = moving.filter((e) => e.kind === 'warden' && e.alive && (e.state === 'circle' || e.state === 'notice' || e.state === 'stalk'));
}
const wardenOf = (e) => (HIGH_KINDS[e.kind]?.noWard || e.kind === 'bat' ? null
  : wardens.find((w) => w.alive && w.state !== 'recover' && dist(w.x, w.y, e.x, e.y) < W.ward));
// Does a warden's light turn this blow aside?
export const warded = (e, power) => power < W.breakPower && !!wardenOf(e);

// ---- What enemies.js needs to know of each ----

const kind = (K, more) => ({ hunts: true, hp: K.hp, energy: K.energy, r: K.radius, hurtTime: K.hurtTime, ...more });
export const HIGH_KINDS = {
  glimmer: kind(G, { hunts: false, noWard: true, update: updateGlimmer, draw: drawGlimmer, touch: () => 0,
    note: 'A glimmerwing! It\'s full of energy, but it flees from you. It tires after a while' }),
  ironwing: kind(I, { update: updateIronwing, draw: drawIronwing,
    touch: (e) => (e.state === 'stunned' ? 0 : e.state === 'lunge' ? I.damage : I.touch),
    blocks: (e, fromX, power) => e.state !== 'stunned' && power < I.breakPower && !(e.frozenT > 0) && (fromX - e.x) * e.facing > 0,
    note: 'An ironwing! Blows from the front glance off. Get behind it, or let it crash into an island' }),
  shade: kind(S, { update: updateShade, draw: drawShade, touchable: solid,
    touch: (e) => (e.state === 'lunge' ? S.damage : 0),
    note: 'A shade! Nothing can touch it while it\'s mist. Hit it when it turns solid to strike' }),
  warden: kind(W, { noWard: true, update: updateWarden, draw: drawWarden, touch: () => 0,
    note: 'A warden! Its light shields the hunters near it from every blow. Beat it first' }),
};

// ---- Drawing ----

const disc = (ctx, color, x, y, r) => { ctx.fillStyle = color; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); };
const oval = (ctx, color, x, y, rx, ry, a = 0) => { ctx.fillStyle = color; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, a, 0, TAU); ctx.fill(); };
const shape = (ctx, color, ...pts) => { ctx.fillStyle = color; ctx.beginPath(); pts.forEach(([x, y], i) => ctx[i ? 'lineTo' : 'moveTo'](x, y)); ctx.fill(); };

function healthBar(ctx, e, hp) {
  if (e.hp >= hp) return;
  const w = 30, x = e.x - w / 2, y = e.y - e.r - 20;
  ctx.fillStyle = 'rgba(10, 10, 20, 0.75)'; ctx.fillRect(x - 2, y - 2, w + 4, 8);
  ctx.fillStyle = '#ff8a5a'; ctx.fillRect(x, y, w * Math.max(0, e.hp / hp), 4);
}

// A golden moth: four glowing wings, feathery feelers, and sparks falling behind it.
function drawGlimmer(ctx, e, time) {
  const tired = e.state === 'tired', flee = e.state === 'flee', { x, y } = e;
  const beat = Math.sin(time * (flee ? 38 : tired ? 9 : 14) + e.cx), open = 0.45 + 0.55 * Math.abs(beat);
  for (let i = 0; i < 5; i++) { // sparks
    const k = (time * 0.9 + i * 0.2 + e.cx * 0.01) % 1;
    ctx.fillStyle = `rgba(255, 226, 120, ${0.8 * (1 - k)})`;
    ctx.fillRect(x + Math.sin(i * 2.4 + e.cx) * 12 - e.vx * k * 0.16, y + 6 + k * 26 - e.vy * k * 0.1, 2.2, 2.2);
  }
  const glow = ctx.createRadialGradient(x, y, 2, x, y, 34);
  glow.addColorStop(0, `rgba(255, 222, 110, ${tired ? 0.3 : 0.55})`); glow.addColorStop(1, 'rgba(255, 200, 80, 0)');
  ctx.fillStyle = glow; ctx.fillRect(x - 34, y - 34, 68, 68);
  ctx.save(); ctx.translate(x, y); ctx.rotate(Math.max(-0.5, Math.min(0.5, e.vx * 0.0018)));
  for (const s of [-1, 1]) {
    ctx.save(); ctx.scale(s * open, 1);
    oval(ctx, '#e8a02a', 8, 6, 8, 6, 0.6); oval(ctx, '#ffd45a', 8, 6, 5, 3.6, 0.6);
    oval(ctx, '#f0ae30', 12, -6, 12, 8, -0.5); oval(ctx, '#ffe28a', 12, -6, 8.5, 5.2, -0.5);
    disc(ctx, '#b8641a', 15, -7, 2.6); disc(ctx, '#fff8d8', 15, -7, 1.2);
    ctx.restore();
  }
  oval(ctx, '#7a4a1a', 0, 1, 3, 9); oval(ctx, '#fff0b8', 0, -4, 3.4, 4);
  ctx.strokeStyle = '#ffe28a'; ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.moveTo(-1, -8); ctx.quadraticCurveTo(-3, -15, -8, -17); ctx.moveTo(1, -8); ctx.quadraticCurveTo(3, -15, 8, -17); ctx.stroke();
  ctx.fillStyle = '#3a1a04'; ctx.fillRect(-2.6, -6, 1.8, 2.4); ctx.fillRect(0.8, -6, 1.8, 2.4);
  ctx.restore();
}

// A steel-blue beetle with a great horn. Its shell covers its head and front; under the wing cases at the back it's
// soft and glows, which is where to strike.
function drawIronwing(ctx, e, time) {
  const wind = e.state === 'windup', stunned = e.state === 'stunned', charge = e.state === 'lunge', open = stunned || e.state === 'recover';
  const flash = e.flashT > 0, k = wind ? 1 - Math.max(0, e.stateT) / I.windup : 0;
  const shake = wind || e.state === 'notice' ? Math.sin(time * 70) * 1.8 : 0;
  if (charge) for (let i = 1; i < 4; i++) oval(ctx, `rgba(150, 200, 255, ${0.28 - i * 0.07})`, e.x - e.vx * i * 0.03, e.y - e.vy * i * 0.03, 20, 12);
  ctx.save(); ctx.translate(e.x + shake - e.facing * k * 7, e.y + (stunned ? Math.sin(time * 4) * 3 : 0)); ctx.scale(e.facing, 1);
  ctx.rotate(wind ? -0.35 * k : charge ? 0.12 + e.vy * 0.0006 : stunned ? 0.35 : Math.sin(time * 3 + e.cx) * 0.06);
  const buzz = Math.sin(time * 70) * 5;
  oval(ctx, 'rgba(210, 230, 255, 0.5)', -9, -17 + buzz * 0.4, 6, 14, -0.7); oval(ctx, 'rgba(210, 230, 255, 0.5)', 0, -18 - buzz * 0.4, 6, 14, -0.2); // wings
  ctx.strokeStyle = '#20283a'; ctx.lineWidth = 2.6; ctx.beginPath(); // legs
  for (const lx of [-8, 0, 8]) { ctx.moveTo(lx, 9); ctx.lineTo(lx - 4, 16); ctx.lineTo(lx - 1, 20); } ctx.stroke();
  oval(ctx, flash ? '#fff' : open ? '#ffb070' : '#c87850', -13, 3, 9, 9); // its soft back
  ctx.fillStyle = `rgba(255, 170, 90, ${open ? 0.45 + 0.2 * Math.sin(time * 12) : 0.16})`; ctx.beginPath(); ctx.arc(-15, 3, 13, 0, TAU); ctx.fill();
  oval(ctx, flash ? '#fff' : '#3c5478', 0, 0, 17, 13); // shell
  oval(ctx, flash ? '#fff' : '#6484ac', 1, -5, 12, 5.5, -0.1);
  ctx.strokeStyle = '#263650'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(-14, -5); ctx.quadraticCurveTo(-2, 3, 9, 9); ctx.moveTo(-4, -13); ctx.quadraticCurveTo(1, 0, -4, 13); ctx.stroke();
  oval(ctx, flash ? '#fff' : '#2c3e5c', 14, 2, 9, 9.5); // head, and a plate over it
  shape(ctx, flash ? '#fff' : '#8aa6c8', [8, -9], [18, -9], [24, -1], [22, 6], [15, -2]);
  shape(ctx, wind ? `rgb(255, ${Math.round(230 - 90 * k)}, ${Math.round(200 - 140 * k)})` : '#d8e4f0', [19, -5], [27, -9], [38, -20], [32, -3], [22, 3]); // horn
  if (wind) disc(ctx, `rgba(255, 140, 60, ${0.5 * k})`, 34, -14, 9 + 4 * k);
  disc(ctx, stunned ? '#56627a' : '#ffd24a', 17, 3, 2.8);
  ctx.restore();
  if (stunned) for (let i = 0; i < 3; i++) { // seeing stars
    const a = time * 4 + (i * TAU) / 3, sx = e.x + Math.cos(a) * 18, sy = e.y - 26 + Math.sin(a) * 5;
    ctx.fillStyle = '#ffe07a'; ctx.fillRect(sx - 2, sy - 2, 4, 4); ctx.fillRect(sx - 3.5, sy - 0.8, 7, 1.6);
  }
  healthBar(ctx, e, I.hp);
}

// Mist with two pale eyes; to strike it gathers into a cloaked thing with long glowing claws.
function drawShade(ctx, e, time) {
  const { x, y } = e, firm = e.state === 'windup' ? 1 - Math.max(0, e.stateT) / S.windup : solid(e) ? 1 : 0;
  for (let i = 0; i < 6; i++) { // mist
    const a = time * (0.8 + i * 0.13) + i * 1.05 + e.cx, d = 11 - firm * 5;
    disc(ctx, `rgba(${firm ? '86, 58, 128' : '150, 140, 190'}, ${firm ? 0.3 : 0.17})`, x + Math.cos(a) * d, y + Math.sin(a * 1.3) * d * 0.7, 13 + (i % 3) * 3);
  }
  const lx = Math.abs(e.aimX) + Math.abs(e.aimY) > 1 && firm ? Math.sign(e.aimX) : Math.sign(e.vx) || 1;
  ctx.save();
  if (firm) {
    ctx.globalAlpha = 0.3 + 0.7 * firm;
    ctx.translate(x + (e.state === 'windup' ? Math.sin(time * 70) * 1.8 : 0), y); ctx.scale(lx, 1);
    if (e.state === 'lunge') ctx.rotate(0.25);
    const wave = Math.sin(time * 10) * 3, body = e.flashT > 0 ? '#fff' : '#3a2458';
    ctx.fillStyle = body; ctx.beginPath(); ctx.moveTo(3, -19); ctx.quadraticCurveTo(17, -12, 13, 5); // cloak, in tatters
    ctx.lineTo(9, 17 + wave); ctx.lineTo(4, 10); ctx.lineTo(-3, 22 - wave); ctx.lineTo(-6, 11); ctx.lineTo(-15, 18 + wave); ctx.quadraticCurveTo(-16, -12, 3, -19); ctx.fill();
    oval(ctx, e.flashT > 0 ? '#fff' : '#5e3f8a', 1, -9, 9, 8, 0.2); oval(ctx, '#160c26', 5, -7, 7, 6.5, 0.2);
    const reach = e.state === 'lunge' ? 13 : e.state === 'windup' ? -4 : 3;
    ctx.strokeStyle = e.state === 'recover' ? '#b8a0e0' : '#ff8ae0'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
    ctx.beginPath(); for (const cy of [-1, 4, 9]) { ctx.moveTo(8 + reach * 0.6, cy); ctx.quadraticCurveTo(16 + reach, cy - 6, 22 + reach, cy + 3); } ctx.stroke();
    ctx.fillStyle = e.state === 'recover' ? '#e8dcff' : '#ff9ae8'; ctx.beginPath(); ctx.ellipse(4, -8, 2.2, 1.5, 0.3, 0, TAU); ctx.ellipse(9, -7, 2.2, 1.5, -0.3, 0, TAU); ctx.fill();
  } else {
    ctx.fillStyle = `rgba(240, 232, 255, ${0.65 + 0.25 * Math.sin(time * 3 + e.cx)})`;
    ctx.beginPath(); ctx.ellipse(x - 4 + lx * 3, y - 3, 2.6, 1.7, 0.2, 0, TAU); ctx.ellipse(x + 4 + lx * 3, y - 3, 2.6, 1.7, -0.2, 0, TAU); ctx.fill();
  }
  ctx.restore();
  healthBar(ctx, e, S.hp);
}

// A pale bell of a creature with a lantern's flame in it and trailing ribbons.
function drawWarden(ctx, e, time) {
  const out = e.state === 'recover' || e.frozenT > 0, flash = e.flashT > 0, bob = Math.sin(time * 2.2 + e.cx) * 2, x = e.x, y = e.y + bob;
  const glow = ctx.createRadialGradient(x, y, 3, x, y, 46);
  glow.addColorStop(0, `rgba(130, 245, 255, ${out ? 0.12 : 0.5})`); glow.addColorStop(1, 'rgba(110, 220, 255, 0)');
  ctx.fillStyle = glow; ctx.fillRect(x - 46, y - 46, 92, 92);
  ctx.strokeStyle = 'rgba(190, 236, 246, 0.85)'; ctx.lineWidth = 2; ctx.lineCap = 'round'; ctx.beginPath();
  for (let i = -2; i <= 2; i++) { const s = Math.sin(time * 3 + i) * 5; ctx.moveTo(x + i * 5, y + 8); ctx.quadraticCurveTo(x + i * 6 + s, y + 19, x + i * 5 - s, y + 28 - Math.abs(i) * 3); }
  ctx.stroke(); ctx.lineCap = 'butt';
  ctx.fillStyle = flash ? '#fff' : '#cfeaf2'; ctx.beginPath(); ctx.moveTo(x - 16, y + 9); ctx.quadraticCurveTo(x - 17, y - 17, x, y - 18); ctx.quadraticCurveTo(x + 17, y - 17, x + 16, y + 9); ctx.quadraticCurveTo(x, y + 3, x - 16, y + 9); ctx.fill();
  oval(ctx, flash ? '#fff' : '#7fb4c8', x, y - 1, 10, 9); disc(ctx, out ? '#4a6a7a' : '#d8ffff', x, y, 5.5 + (out ? 0 : Math.sin(time * 6)));
  ctx.fillStyle = '#1c3a4a'; ctx.fillRect(x - 5, y - 3, 2.4, 4); ctx.fillRect(x + 2.6, y - 3, 2.4, 4);
  ctx.strokeStyle = '#ffd98a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x - 7, y - 19); ctx.quadraticCurveTo(x, y - 27, x + 7, y - 19); ctx.stroke(); // a golden crest
  healthBar(ctx, e, W.hp);
}

// The wards: a shell of light round every hunter in a warden's light, and the thread that feeds it.
export function drawWards(ctx, enemies, time) {
  if (!wardens.length) return;
  for (const e of enemies) {
    const w = e.alive && wardenOf(e);
    if (!w || (e.kind === 'shade' && !solid(e))) continue;
    const a = 0.65 + 0.2 * Math.sin(time * 5 + e.cx);
    ctx.strokeStyle = `rgba(140, 245, 255, ${a * 0.45})`; ctx.lineWidth = 1.4; ctx.setLineDash([5, 6]); ctx.lineDashOffset = -time * 30;
    ctx.beginPath(); ctx.moveTo(w.x, w.y); ctx.lineTo(e.x, e.y); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = 'rgba(140, 240, 255, 0.16)'; ctx.strokeStyle = `rgba(190, 252, 255, ${a})`; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(e.x, e.y, e.r + 11, 0, TAU); ctx.fill(); ctx.stroke();
  }
}
