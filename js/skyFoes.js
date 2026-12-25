// What hunts in the high skies between the drake skies and the dragon kingdom (levels/meadow/brokenStair.js and
// shatteredSky.js), besides the drakes. Numbers are in SKY_FOES in config.js.
//
//   gargoyle: a stone beast crouching on a ruin, just another broken statue until you come near. Its eyes light
//             up and the stone cracks (your warning), then it's after you, stopping to aim before each swoop. Lose it
//             and it flies back to its perch and turns to stone again. Asleep, only a mighty blow gets through.
//   wyvern:   a storm wyvern. It keeps its distance, rears up, and calls down lightning where you're going: a thin
//             line of light shows where (your warning: get out of it). Below half health it calls three at once.
//   wisp:     a ball of storm light drifting back and forth, mostly in the passages between the dense ruins. It
//             doesn't care about you: it swells and crackles (your warning), lets off a shock all round, and calms
//             down again. Only the shock hurts, and not through rock: wait for it, then slip past.
//
// Laid out in the level data as `skyFoes`: [column, row, kind, how far it ranges to each side in tiles]. A gargoyle's
// row is the one it perches on. None of them follows you into the dragon kingdom (dragonKingdom.js).
import { TILE, isSolid } from './level.js';
import { SKY_FOES } from './config.js';
import { burst } from './effects.js';
import { onScreen } from './view.js';

export let skyFoes = [];
export const bolts = []; // the wyverns' lightning: { x, y0, y1, mark (seconds until it strikes), live (seconds it still burns) }
const byMap = new Map();
const told = new Set();
const TAU = Math.PI * 2;

const WARNINGS = {
  gargoyle: 'That statue moved! A gargoyle',
  wyvern: 'A storm wyvern! Keep out of the lines of light: lightning strikes there',
};

export function setupSkyFoes(mapId, level) {
  bolts.length = 0;
  if (!byMap.has(mapId)) {
    byMap.set(mapId, (level.skyFoes ?? []).map(([c, r, kind, range = 0], i) => {
      const K = SKY_FOES[kind];
      if (!K?.radius) throw new Error(`skyFoes: unknown kind '${kind}'`);
      const e = { kind, K, hx: c * TILE, hy: r * TILE - (kind === 'gargoyle' ? K.radius : 0), range: range * TILE, r: K.radius, i, respawnT: 0 };
      reset(e);
      return e;
    }));
  }
  skyFoes = byMap.get(mapId);
}

const REST = { gargoyle: 'stone', wyvern: 'patrol', wisp: 'calm' };
function reset(e) {
  Object.assign(e, { alive: true, hp: e.K.hp, x: e.hx, y: e.hy, vx: 0, vy: 0, facing: e.i % 2 ? 1 : -1, state: REST[e.kind],
    stateT: e.kind === 'wisp' ? (e.i * 0.7) % e.K.calm : 0, phase: e.i * 1.7, dir: e.i % 2 ? 1 : -1, side: 1, attackT: 0,
    hitT: 0, flashT: 0, frozenT: 0, lookT: 0, stuckT: 0, buried: e.kind === 'gargoyle' }); // buried: spells that seek out enemies pass it over
}

// Beaten ones come back after a long wait, only out of view.
export function updateSkyFoeRespawns(dt, mapId, isHidden) {
  for (const [id, list] of byMap) {
    for (const e of list) {
      if (e.alive) continue;
      e.respawnT -= dt;
      if (e.respawnT <= 0 && (id !== mapId || isHidden(e))) reset(e);
    }
  }
}

const set = (e, state, t = 0) => { e.state = state; e.stateT = t; };
const between = ([a, b]) => a + Math.random() * (b - a);
const angry = (e) => e.hp <= e.K.hp * (e.K.rage ?? 0);

// t: the player's middle { x, y, vx, vy }, or null (dead, or safe in the dragon kingdom). isNear(e): only those near the
// player move. Returns a message the first time a kind comes after you.
export function updateSkyFoes(dt, t, isNear) {
  let note = null;
  for (const e of skyFoes) {
    if (!e.alive || !isNear(e)) continue;
    e.hitT -= dt; e.flashT -= dt; e.stateT -= dt; e.attackT -= dt; e.lookT -= dt;
    e.phase += dt;
    const d = t ? Math.hypot(t.x - e.x, t.y - e.y) : Infinity;
    if (e.kind === 'wisp') { wisp(e, dt); continue; }
    if (e.state === REST[e.kind]) {
      e.hp = Math.min(e.K.hp, e.hp + 0.1 * dt);
      if (d < e.K.sight && e.lookT <= 0) {
        e.lookT = 0.2;
        if (clear(e.x, e.y, t.x, t.y)) {
          rouse(e);
          if (!told.has(e.kind)) { told.add(e.kind); note = WARNINGS[e.kind]; }
        }
      }
    } else if (e.state !== 'home' && e.state !== 'lunge' && e.state !== 'recover' && (!t || d > e.K.lose || Math.hypot(e.x - e.hx, e.y - e.hy) > e.K.leash)) set(e, 'home');
    if (t && e.state !== 'home' && e.state !== REST[e.kind] && e.state !== 'lunge') e.facing = t.x > e.x ? 1 : -1;
    if (e.kind === 'gargoyle') gargoyle(e, dt, t, d);
    else wyvern(e, dt, t);
    move(e, dt);
  }
  spreadOut(dt);
  for (const b of bolts) {
    if (b.mark > 0) { b.mark -= dt; if (b.mark <= 0) { b.live = SKY_FOES.wyvern.strike; burst(b.x, b.y1, '#d8d0ff', 10); } }
    else b.live -= dt;
  }
  for (let i = bolts.length - 1; i >= 0; i--) if (bolts[i].mark <= 0 && bolts[i].live <= 0) bolts.splice(i, 1);
  return note;
}

function rouse(e) { set(e, 'wake', e.K.wake); e.buried = false; }

// ---- How they move ----

function gargoyle(e, dt, t, d) {
  const { K } = e;
  switch (e.state) {
    case 'stone': e.vx = e.vy = 0; break;
    case 'wake':
      if (e.stateT <= 0) { set(e, 'chase'); e.vy = -150; }
      break;
    case 'chase':
      steer(e, t.x - e.facing * 60, t.y - 70 + Math.sin(e.phase * 3) * 20, K.speed, 3, dt);
      if (d < K.strike && e.attackT <= 0 && clear(e.x, e.y, t.x, t.y)) set(e, 'aim', K.aim);
      break;
    case 'aim':
      brake(e, dt, 7);
      if (e.stateT <= 0) {
        const lead = Math.min(0.35, d / K.lunge), dx = t.x + t.vx * lead - e.x, dy = t.y + t.vy * lead * 0.5 - e.y, n = Math.hypot(dx, dy) || 1;
        e.vx = (dx / n) * K.lunge; e.vy = (dy / n) * K.lunge;
        e.facing = dx > 0 ? 1 : -1;
        set(e, 'lunge', K.lungeTime);
      }
      break;
    case 'lunge':
      if (e.stateT <= 0 || e.bumped) { set(e, 'recover', K.recover); e.attackT = K.recover + 0.4; }
      break;
    case 'recover': // it shoots past, slows down and turns round (or a Tornado has it)
      brake(e, dt, 3);
      if (e.stateT <= 0) set(e, t ? 'chase' : 'home');
      break;
    case 'home': goHome(e, dt, K.speed); break;
  }
}

function wyvern(e, dt, t) {
  const { K } = e;
  switch (e.state) {
    case 'patrol': {
      const tx = e.hx + Math.cos(e.phase * 0.45) * e.range, ty = e.hy + Math.sin(e.phase * 0.9) * 26;
      steer(e, tx, ty, K.patrol, 2, dt);
      if (Math.abs(e.vx) > 8) e.facing = e.vx > 0 ? 1 : -1;
      break;
    }
    case 'wake':
      brake(e, dt, 4);
      if (e.stateT <= 0) { set(e, 'keep'); e.side = t && e.x < t.x ? -1 : 1; e.attackT = 0.5; }
      break;
    case 'keep': { // off to one side and above, out of your reach
      let ty = t.y - K.height + Math.sin(e.phase * 1.6) * 24;
      const tx = t.x + e.side * K.dist;
      for (let i = 0; i < 6 && isSolid(tx, ty); i++) ty += TILE;
      steer(e, tx, ty, K.speed * (angry(e) ? 1.15 : 1), 2.6, dt);
      e.stuckT = e.bumped ? e.stuckT + dt : 0;
      if (e.stuckT > 0.8) { e.stuckT = 0; e.side = -e.side; }
      if (e.attackT <= 0) { if (clear(e.x, e.y, t.x, t.y)) set(e, 'aim', K.aim); else e.attackT = 0.3; }
      break;
    }
    case 'aim':
      brake(e, dt, 5);
      if (e.stateT <= 0) {
        for (const off of angry(e) ? [-96, 0, 96] : [0]) callBolt(t, off);
        set(e, 'keep'); e.attackT = between(K.gap) * (angry(e) ? 0.75 : 1);
        if (Math.random() < 0.35) e.side = -e.side;
      }
      break;
    case 'recover':
      brake(e, dt, 3);
      if (e.stateT <= 0) { set(e, t ? 'keep' : 'home'); e.attackT = Math.max(e.attackT, 0.5); }
      break;
    case 'home': goHome(e, dt, K.speed * 0.8); break;
  }
}

// Lightning where you'll be when it falls, from the rock above you (or high up) to the rock below.
function callBolt(t, off) {
  const { mark, reach } = SKY_FOES.wyvern;
  const x = t.x + Math.max(-130, Math.min(130, t.vx * mark * 0.6)) + off;
  if (isSolid(x, t.y)) return;
  let y0 = t.y, y1 = t.y;
  while (t.y - y0 < reach && !isSolid(x, y0 - 8)) y0 -= 8;
  while (y1 - t.y < reach * 0.8 && !isSolid(x, y1 + 8)) y1 += 8;
  bolts.push({ x, y0, y1, mark, live: 0, seed: Math.random() * 100 });
}

function wisp(e, dt) {
  const { K } = e;
  if (e.state === 'recover') { // a Tornado has it, or it was hit
    brake(e, dt, 3); move(e, dt);
    if (e.stateT <= 0) set(e, 'calm', K.calm);
    return;
  }
  // Back and forth over its own stretch, holding still while it lets off its shock.
  if (e.state === 'calm') {
    const tx = e.hx + e.dir * e.range;
    if ((tx - e.x) * e.dir < 6 || e.bumped) e.dir = e.x > e.hx ? -1 : 1;
    steer(e, e.hx + e.dir * e.range, e.hy + Math.sin(e.phase * 2) * 3, K.patrol, 3, dt);
    if (e.stateT <= 0) set(e, 'swell', K.swell);
  } else {
    brake(e, dt, 6);
    if (e.stateT <= 0) e.state === 'swell' ? set(e, 'shock', K.shock) : set(e, 'calm', K.calm);
  }
  move(e, dt);
}

// Back to where it lives. If rock is in the way for long, it flies straight through: nobody's there to see it.
function goHome(e, dt, speed) {
  steer(e, e.hx, e.hy, speed, 3, dt);
  if (Math.abs(e.vx) > 8) e.facing = e.vx > 0 ? 1 : -1;
  e.stuckT = e.bumped ? e.stuckT + dt : Math.max(0, e.stuckT - dt * 0.2);
  if (Math.hypot(e.x - e.hx, e.y - e.hy) > 10) return;
  e.x = e.hx; e.y = e.hy; e.vx = e.vy = e.stuckT = 0;
  set(e, REST[e.kind]);
  if (e.kind === 'gargoyle') { e.buried = true; e.lookT = 1.5; }
}

function steer(e, tx, ty, speed, turn, dt) {
  const dx = tx - e.x, dy = ty - e.y, n = Math.hypot(dx, dy) || 1, s = Math.min(speed, n * 3), k = Math.min(1, dt * turn);
  e.vx += ((dx / n) * s - e.vx) * k;
  e.vy += ((dy / n) * s - e.vy) * k;
}
function brake(e, dt, k) { const f = Math.max(0, 1 - dt * k); e.vx *= f; e.vy *= f; }

function move(e, dt) {
  const r = e.r - 3, nx = e.x + e.vx * dt, ny = e.y + e.vy * dt;
  const blocked = (x, y) => isSolid(x - r, y) || isSolid(x + r, y) || isSolid(x, y - r) || isSolid(x, y + r);
  e.bumped = false;
  if (e.state === 'home' && e.stuckT > 1) { e.x = nx; e.y = ny; return; }
  if (!blocked(nx, e.y)) e.x = nx; else { e.vx = 0; e.bumped = true; }
  if (!blocked(e.x, ny)) e.y = ny; else { e.vy = 0; e.bumped = true; }
}

// Hunting ones keep a little apart.
function spreadOut(dt) {
  const up = skyFoes.filter((e) => e.alive && !e.buried && e.kind !== 'wisp' && e.state !== 'patrol' && e.state !== 'home');
  for (let i = 0; i < up.length; i++) {
    for (let j = i + 1; j < up.length; j++) {
      const a = up[i], b = up[j], dx = b.x - a.x, dy = b.y - a.y, n = Math.hypot(dx, dy) || 1;
      if (n >= SKY_FOES.spacing) continue;
      const push = 260 * dt;
      a.vx -= (dx / n) * push; a.vy -= (dy / n) * push; b.vx += (dx / n) * push; b.vy += (dy / n) * push;
    }
  }
}

function clear(ax, ay, bx, by) {
  const n = Math.ceil(Math.hypot(bx - ax, by - ay) / 12);
  for (let i = 1; i < n; i++) if (isSolid(ax + ((bx - ax) * i) / n, ay + ((by - ay) * i) / n)) return false;
  return true;
}

// ---- Hits, both ways (main.js) ----

// What of it hurts right now, as { r, damage }, or null.
export function skyFoeBite(e, px, py) {
  const { K } = e;
  if (e.kind === 'wisp') return e.state === 'shock' && clear(e.x, e.y, px, py) ? { r: K.reach, damage: K.damage } : null;
  if (e.state === 'stone' || e.state === 'wake') return null;
  return { r: e.r - 3, damage: e.state === 'lunge' ? K.damage : K.touch };
}

// It hurt you: a gargoyle bounces off.
export function skyFoeHitPlayer(e) {
  if (e.kind === 'wisp') return;
  if (e.state === 'lunge') { set(e, 'recover', e.K.recover); e.vx *= -0.4; e.vy = -140; e.attackT = e.K.recover + 0.5; }
}

export const boltBox = (b) => ({ x: b.x - SKY_FOES.wyvern.width / 2, y: b.y0, w: SKY_FOES.wyvern.width, h: b.y1 - b.y0 });

// You hit it, from (fromX, fromY). Returns 'killed', 'hurt', 'blocked' (off a sleeping gargoyle's stone), or null just after a hit.
export function hitSkyFoe(e, fromX, fromY, power = 1) {
  if (!e.alive || e.hitT > 0) return null;
  e.hitT = SKY_FOES.hitGuard;
  if (e.state === 'stone') {
    rouse(e); // it's awake now
    if (power < e.K.breakPower) return 'blocked';
  }
  e.hp -= power;
  e.flashT = 0.15;
  if (e.hp <= 0) { e.alive = false; e.respawnT = e.K.respawn; return 'killed'; }
  if (e.state !== 'wake' && e.state !== 'lunge') {
    const dx = e.x - fromX, dy = e.y - fromY, n = Math.hypot(dx, dy) || 1;
    set(e, 'recover', 0.4); // a hit breaks its aim
    e.vx = (dx / n) * 190; e.vy = (dy / n) * 190 - 30;
  }
  return 'hurt';
}

// ---- Drawing ----

export function drawSkyFoes(ctx, time) {
  for (const b of bolts) if (b.mark > 0 && onScreen(b.x, (b.y0 + b.y1) / 2, 40)) drawMark(ctx, b, time);
  for (const e of skyFoes) {
    if (!e.alive || !onScreen(e.x, e.y, 110, 110)) continue;
    if (e.kind === 'gargoyle') drawGargoyle(ctx, e, time);
    else if (e.kind === 'wyvern') drawWyvern(ctx, e, time);
    else drawWisp(ctx, e, time);
    if (e.hp < e.K.hp - 0.5 && e.kind !== 'wisp') drawHealthBar(ctx, e);
  }
  for (const b of bolts) if (b.mark <= 0 && onScreen(b.x, (b.y0 + b.y1) / 2, 60)) drawBolt(ctx, b);
}

function drawHealthBar(ctx, e) {
  const w = 40, x = e.x - w / 2, y = e.y - e.r - 26;
  ctx.fillStyle = 'rgba(10, 10, 20, 0.75)'; ctx.fillRect(x - 2, y - 2, w + 4, 9);
  ctx.fillStyle = '#3a1c4a'; ctx.fillRect(x, y, w, 5);
  ctx.fillStyle = angry(e) ? '#ff6a8a' : '#b48aff'; ctx.fillRect(x, y, w * Math.max(0, e.hp / e.K.hp), 5);
}

// Where lightning is about to fall: a thin line that brightens, between two sparks.
function drawMark(ctx, b, time) {
  const k = 1 - b.mark / SKY_FOES.wyvern.mark, w = SKY_FOES.wyvern.width;
  ctx.fillStyle = `rgba(200, 180, 255, ${0.07 + 0.14 * k})`; ctx.fillRect(b.x - w / 2, b.y0, w, b.y1 - b.y0);
  ctx.fillStyle = `rgba(240, 232, 255, ${0.35 + 0.5 * k * (0.6 + 0.4 * Math.sin(time * 40))})`; ctx.fillRect(b.x - 1, b.y0, 2, b.y1 - b.y0);
  for (const y of [b.y0, b.y1]) { ctx.beginPath(); ctx.arc(b.x, y, 3 + 4 * k, 0, TAU); ctx.fill(); }
}

function drawBolt(ctx, b) {
  const a = Math.max(0, b.live / SKY_FOES.wyvern.strike), w = SKY_FOES.wyvern.width;
  ctx.fillStyle = `rgba(190, 170, 255, ${0.4 * a})`; ctx.fillRect(b.x - w, b.y0, w * 2, b.y1 - b.y0);
  ctx.lineJoin = 'round';
  for (const [lw, color] of [[9, `rgba(190, 160, 255, ${0.7 * a})`], [3.5, `rgba(255, 255, 255, ${a})`]]) {
    ctx.strokeStyle = color; ctx.lineWidth = lw;
    ctx.beginPath(); ctx.moveTo(b.x, b.y0);
    for (let y = b.y0 + 22, i = 0; y < b.y1; y += 22, i++) ctx.lineTo(b.x + Math.sin(b.seed + i * 2.3 + Math.floor(b.live * 25) * 1.9) * 11, y);
    ctx.lineTo(b.x, b.y1); ctx.stroke();
  }
  ctx.lineJoin = 'miter';
}

// A horned stone beast with bat wings: folded in a crouch asleep, spread wide awake.
function drawGargoyle(ctx, e, time) {
  const asleep = e.state === 'stone', waking = e.state === 'wake', flash = e.flashT > 0;
  const body = flash ? '#ffffff' : asleep ? '#8a8498' : '#767088', dark = flash ? '#e8e8f0' : asleep ? '#5e596c' : '#4a4560', light = flash ? '#fff' : asleep ? '#aaa4b8' : '#9a94b0';
  const shake = waking || e.state === 'aim' ? Math.sin(time * 70) * 1.6 : 0;
  if (e.state === 'aim') { ctx.fillStyle = `rgba(255, 90, 40, ${0.28 + 0.18 * Math.sin(time * 30)})`; ctx.beginPath(); ctx.arc(e.x, e.y, e.r + 13, 0, TAU); ctx.fill(); }
  ctx.save();
  ctx.translate(e.x + shake, e.y); ctx.scale(e.facing, 1);
  const flying = !asleep && !waking;
  if (flying) ctx.rotate(e.state === 'lunge' ? Math.atan2(e.vy, Math.abs(e.vx)) * 0.8 : Math.max(-0.3, Math.min(0.3, e.vy * 0.0012)));
  const flap = flying ? Math.sin(e.phase * (e.state === 'lunge' ? 4 : 11)) : 0;
  const wing = (dx, fill) => {
    ctx.fillStyle = fill;
    ctx.beginPath();
    if (flying) {
      const up = 6 + flap * 24;
      ctx.moveTo(dx + 4, -6); ctx.lineTo(dx - 8, -10 - up); ctx.lineTo(dx - 36, -4 - up * 0.8); ctx.quadraticCurveTo(dx - 26, 0 - up * 0.3, dx - 24, 5 - up * 0.2);
      ctx.quadraticCurveTo(dx - 15, 0, dx - 12, 6); ctx.lineTo(dx - 2, 5);
    } else { ctx.moveTo(dx + 1, -9); ctx.lineTo(dx - 5, -27); ctx.quadraticCurveTo(dx - 20, -15, dx - 19, 15); ctx.lineTo(dx - 12, 6); ctx.lineTo(dx - 7, 15); ctx.lineTo(dx - 1, 4); }
    ctx.fill();
    ctx.strokeStyle = dark; ctx.lineWidth = 1.5; ctx.stroke();
  };
  wing(-2, dark);
  ctx.strokeStyle = dark; ctx.lineWidth = 4; ctx.lineCap = 'round'; // tail
  ctx.beginPath(); ctx.moveTo(-8, 9); ctx.quadraticCurveTo(-22, 15, flying ? -30 : -21, flying ? 9 + flap * 4 : 16); ctx.stroke(); ctx.lineCap = 'butt';
  ctx.fillStyle = body; // crouched body, haunch and forelegs
  ctx.beginPath(); ctx.ellipse(-1, 2, 13, 11, -0.4, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.ellipse(-6, 9, 8, 7, 0, 0, TAU); ctx.fill();
  if (flying) { ctx.fillRect(4, 8, 5, 9); ctx.fillRect(-7, 11, 5, 8); }
  else { ctx.fillRect(6, 3, 5, 14); ctx.fillRect(-10, 12, 11, 5); ctx.fillRect(5, 14, 9, 3); }
  ctx.fillStyle = light; ctx.beginPath(); ctx.ellipse(-3, -3, 7, 3, -0.5, 0, TAU); ctx.fill();
  ctx.fillStyle = body; ctx.beginPath(); ctx.arc(10, -9, 8, 0, TAU); ctx.fill(); // head: a heavy brow, a snout, two horns
  ctx.beginPath(); ctx.moveTo(12, -13); ctx.lineTo(23, -8); ctx.lineTo(21, -3); ctx.lineTo(10, -2); ctx.fill();
  ctx.fillStyle = light; ctx.beginPath(); ctx.moveTo(8, -15); ctx.quadraticCurveTo(4, -25, -4, -25); ctx.quadraticCurveTo(1, -19, 3, -12); ctx.fill();
  ctx.beginPath(); ctx.moveTo(12, -16); ctx.quadraticCurveTo(13, -25, 8, -29); ctx.quadraticCurveTo(8, -21, 7, -15); ctx.fill();
  ctx.fillStyle = '#efeaf6'; ctx.beginPath(); ctx.moveTo(15, -3); ctx.lineTo(17, 2); ctx.lineTo(19, -3); ctx.fill();
  if (asleep) { ctx.fillStyle = dark; ctx.fillRect(12, -11, 5, 1.5); ctx.fillStyle = '#5f8a5a'; ctx.fillRect(-9, -7, 8, 2.5); ctx.fillRect(-12, 14, 6, 3); } // eyes shut, moss on its back
  else {
    const g = waking ? 1 - e.stateT / e.K.wake : 1;
    ctx.fillStyle = `rgba(255, 120, 40, ${0.35 * g})`; ctx.beginPath(); ctx.arc(14, -10, 7, 0, TAU); ctx.fill();
    ctx.fillStyle = `rgba(255, 190, 80, ${g})`; ctx.beginPath(); ctx.arc(14, -10, 2.6, 0, TAU); ctx.fill();
    ctx.strokeStyle = `rgba(255, 140, 50, ${0.8 * g})`; ctx.lineWidth = 1.3; // fire showing through the cracks
    ctx.beginPath(); ctx.moveTo(-9, 0); ctx.lineTo(-3, 4); ctx.lineTo(-5, 9); ctx.moveTo(-1, -5); ctx.lineTo(3, 0); ctx.lineTo(1, 6); ctx.stroke();
  }
  wing(1, asleep || waking || flash ? body : '#645e7a');
  ctx.restore();
}

// A lean two-legged dragon the colour of a storm: long wings, a whip of a tail, lightning crawling over it.
function drawWyvern(ctx, e, time) {
  const flash = e.flashT > 0, aiming = e.state === 'aim';
  const body = flash ? '#fff' : '#5c5a9c', dark = flash ? '#e8e8f8' : '#34325f', skin = flash ? '#fff' : '#8a82d0', pale = flash ? '#fff' : '#d8d4f4';
  if (aiming) {
    const g = ctx.createRadialGradient(e.x, e.y - 14, 4, e.x, e.y - 14, 62);
    g.addColorStop(0, `rgba(220, 200, 255, ${0.5 + 0.25 * Math.sin(time * 40)})`); g.addColorStop(1, 'rgba(170, 140, 255, 0)');
    ctx.fillStyle = g; ctx.fillRect(e.x - 62, e.y - 76, 124, 124);
  }
  ctx.save();
  ctx.translate(e.x, e.y); ctx.scale(e.facing * 1.25, 1.25);
  ctx.rotate(aiming || e.state === 'wake' ? -0.4 : Math.max(-0.25, Math.min(0.25, e.vy * 0.0012)));
  const lift = Math.sin(e.phase * (e.state === 'patrol' ? 5 : 8));
  const wing = (dx, up, bone, fill) => {
    const wx = dx - 2, wy = -14 - up * 26, tx = dx - 46, ty = -6 - up * 34;
    ctx.fillStyle = fill;
    ctx.beginPath(); ctx.moveTo(dx + 6, -5); ctx.lineTo(wx, wy); ctx.lineTo(tx, ty);
    ctx.quadraticCurveTo(dx - 32, ty * 0.4 + 2, dx - 30, 3 - up * 8); ctx.quadraticCurveTo(dx - 20, 0, dx - 15, 6 - up * 2); ctx.lineTo(dx - 5, 4); ctx.fill();
    ctx.strokeStyle = bone; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(dx + 6, -5); ctx.lineTo(wx, wy); ctx.lineTo(tx, ty); ctx.stroke();
    ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(wx, wy); ctx.lineTo(dx - 30, 3 - up * 8); ctx.moveTo(wx, wy); ctx.lineTo(dx - 15, 6 - up * 2); ctx.stroke();
  };
  wing(-5, lift * 0.85, dark, dark);
  const sw = Math.sin(time * 3 + e.i) * 7;
  ctx.strokeStyle = body; ctx.lineCap = 'round'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-12, 2); ctx.quadraticCurveTo(-28, 6 + sw * 0.5, -40, 1 + sw); ctx.stroke();
  ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-40, 1 + sw); ctx.quadraticCurveTo(-52, -3 + sw, -62, 6 - sw * 0.6); ctx.stroke();
  ctx.fillStyle = pale; ctx.beginPath(); ctx.moveTo(-60, 2 - sw * 0.6); ctx.lineTo(-73, 8 - sw * 0.6); ctx.lineTo(-59, 11 - sw * 0.6); ctx.fill();
  ctx.strokeStyle = dark; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-4, 6); ctx.lineTo(-10, 14); ctx.lineTo(-5, 18); ctx.moveTo(3, 7); ctx.lineTo(-1, 15); ctx.lineTo(4, 18); ctx.stroke(); // two legs
  ctx.fillStyle = body; ctx.beginPath(); ctx.ellipse(-1, 0, 17, 8.5, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = pale; ctx.beginPath(); ctx.ellipse(3, 4, 11, 3.6, 0, 0, TAU); ctx.fill();
  ctx.strokeStyle = body; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(11, -2); ctx.quadraticCurveTo(23, -4, 25, -15); ctx.stroke(); ctx.lineCap = 'butt'; // neck
  ctx.fillStyle = body; ctx.beginPath(); ctx.ellipse(28, -17, 8, 5.5, 0.1, 0, TAU); ctx.fill();
  const jaw = aiming || e.state === 'wake' ? 5 : 0;
  ctx.beginPath(); ctx.moveTo(29, -21); ctx.lineTo(43, -16); ctx.lineTo(30, -13); ctx.fill();
  ctx.fillStyle = dark; ctx.beginPath(); ctx.moveTo(28, -13); ctx.lineTo(40, -13 + jaw); ctx.lineTo(27, -11); ctx.fill();
  ctx.strokeStyle = pale; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(25, -21); ctx.quadraticCurveTo(17, -25, 11, -33); ctx.moveTo(23, -18); ctx.quadraticCurveTo(15, -20, 8, -25); ctx.stroke();
  ctx.fillStyle = pale; for (let i = 0; i < 5; i++) { const x = -13 + i * 6; ctx.beginPath(); ctx.moveTo(x, -6); ctx.lineTo(x - 1, -13); ctx.lineTo(x + 4, -7); ctx.fill(); }
  ctx.fillStyle = angry(e) ? '#ff5a7a' : '#c8fbff'; ctx.beginPath(); ctx.arc(31, -18, 2.2, 0, TAU); ctx.fill();
  wing(2, lift, body, skin);
  if (Math.sin(time * 9 + e.i * 3) > 0.3 || aiming) { // sparks running along its back
    ctx.strokeStyle = 'rgba(230, 225, 255, 0.9)'; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(-20, -4); for (let i = 1; i < 7; i++) ctx.lineTo(-20 + i * 7, -7 + Math.sin(time * 50 + i * 2.7) * 5); ctx.stroke();
  }
  ctx.restore();
}

function drawWisp(ctx, e, time) {
  const { K } = e, swell = e.state === 'swell' ? 1 - e.stateT / K.swell : e.state === 'shock' ? 1 : 0;
  const jitter = swell > 0 ? Math.sin(time * 60) * swell * 1.5 : 0, r = K.radius * (0.8 + 0.7 * swell);
  const halo = 20 + swell * 22;
  const g = ctx.createRadialGradient(e.x, e.y, 1, e.x, e.y, halo);
  g.addColorStop(0, `rgba(200, 240, 255, ${0.5 + 0.4 * swell})`); g.addColorStop(1, 'rgba(120, 170, 255, 0)');
  ctx.fillStyle = g; ctx.fillRect(e.x - halo, e.y - halo, halo * 2, halo * 2);
  if (swell > 0 && e.state === 'swell') { // how far the shock will reach
    ctx.strokeStyle = `rgba(190, 220, 255, ${0.25 + 0.45 * swell})`; ctx.lineWidth = 1.5; ctx.setLineDash([5, 6]);
    ctx.beginPath(); ctx.arc(e.x, e.y, K.reach, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
  }
  if (e.state === 'shock') {
    const k = 1 - Math.max(0, e.stateT) / K.shock;
    ctx.fillStyle = `rgba(190, 225, 255, ${0.35 * (1 - k)})`; ctx.beginPath(); ctx.arc(e.x, e.y, K.reach, 0, TAU); ctx.fill();
    ctx.strokeStyle = `rgba(255, 255, 255, ${1 - k * 0.6})`; ctx.lineWidth = 2;
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * TAU + e.i;
      ctx.beginPath(); ctx.moveTo(e.x, e.y);
      for (let j = 1; j <= 4; j++) { const q = a + Math.sin(time * 45 + i * 3 + j * 2) * 0.28, l = (K.reach * j) / 4; ctx.lineTo(e.x + Math.cos(q) * l, e.y + Math.sin(q) * l); }
      ctx.stroke();
    }
  }
  ctx.fillStyle = e.flashT > 0 ? '#fff' : '#a8d8ff'; ctx.beginPath(); ctx.arc(e.x + jitter, e.y, r, 0, TAU); ctx.fill();
  ctx.fillStyle = '#f4fcff'; ctx.beginPath(); ctx.arc(e.x + jitter - 1, e.y - 1, r * 0.55, 0, TAU); ctx.fill();
  ctx.strokeStyle = 'rgba(230, 245, 255, 0.9)'; ctx.lineWidth = 1.3; // little arcs running round it
  for (let i = 0; i < 2; i++) { const a = time * (5 + i * 2) + i * 3 + e.i; ctx.beginPath(); ctx.arc(e.x + jitter, e.y, r + 3 + i * 2, a, a + 1.2); ctx.stroke(); }
}
