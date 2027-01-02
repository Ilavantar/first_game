// What hunts in the dark under the sea (the rift, the lantern caves, the bone trench and the elder kraken's hall),
// from stinging jellies to monsters bigger than houses. Numbers are in MONSTERS in config.js.
//
// They live in the dark and hardly see you there, least of all a human. The Light spell changes that: they come
// from far off. Lose them by getting away, or by putting out your light. Most of them hunt the same way:
//   patrol -> notice (your warning) -> chase -> aim (it stops, jaws open: the cue to swerve) -> lunge -> recover
// The jelly lets off a shock instead of lunging, the lantern squid keeps away and spits, and the elder kraken
// strikes with its arms along a line that glows first.
//
// A kraken (the squid form) they take for a rival, and hunt it in earnest: see seaHunt.js, and MONSTERS.rival in config.js.
//
// Laid out in the level data as `monsters`: [column, row, kind, how far it patrols to each side in tiles].
// They never leave the water, and never swim into the city of the deep folk (deepCity.js).
// How they look is in monsterArt.js.
import { TILE, waterAt } from './level.js';
import { MONSTERS } from './config.js';
import { isSolid } from './level.js';
import { foreseen, swerve } from './seaHunt.js';

export let monsters = [];
export const inkShots = []; // the lantern squid's: { x, y, vx, vy, r, t, dead, from }
const byMap = new Map();
let floorY = Infinity; // the top of the deep city: no monster goes below it
const told = new Set();

const WARNINGS = {
  jelly: 'A stinging jelly! When it swells and brightens, keep away',
  gulper: 'A gulper eel! Swerve when its jaws open',
  angler: 'An anglerfish! Its light is only bait',
  squid: 'A lantern squid! Keep moving, or cut its burning ink with your sword',
  megalodon: 'A megalodon has noticed you!',
  leviathan: 'The leviathan has noticed you! When its lights turn red, move',
  elderKraken: 'The elder kraken wakes! Keep out of the glowing lines',
};

// How each kind hunts a kraken: its own numbers, made fiercer.
const R = MONSTERS.rival, FIERCE = {};
for (const kind of Object.keys(WARNINGS)) {
  const K = MONSTERS[kind], F = { ...K, foresee: R.foresee, ahead: R.ahead, shots: R.shots, again: K.huge ? R.again : 0, drawBack: R.drawBack, sated: R.sated };
  for (const k of ['sight', 'sightLit', 'lose', 'loseLit', 'leash', 'chase', 'recover', 'aim', 'reload', 'gap']) {
    const by = R[k.replace('Lit', '')];
    if (Array.isArray(K[k])) F[k] = K[k].map((v) => v * by);
    else if (K[k]) F[k] = K[k] * by;
  }
  if (K.lunge) F.turn = (K.turn ?? 0) + R.turn;
  if (kind === 'elderKraken') { F.aim = K.aim; F.leash = K.leash; F.gap = K.gap.map((v) => v * R.gap); }
  FIERCE[kind] = Object.assign(F, R[kind]);
}

export function setupMonsters(mapId, level) {
  inkShots.length = 0;
  floorY = level.deepCity ? level.deepCity.area[2] * TILE : Infinity;
  if (!byMap.has(mapId)) {
    byMap.set(mapId, (level.monsters ?? []).map(([c, r, kind, reach = 0], i) => {
      const K = MONSTERS[kind];
      if (!WARNINGS[kind]) throw new Error(`monsters: unknown kind '${kind}'`);
      const m = { kind, K, calmK: K, hx: c * TILE, hy: r * TILE, reach: reach * TILE, r: K.radius, i, phase: i * 1.9, respawnT: 0 };
      reset(m);
      return m;
    }));
  }
  monsters = byMap.get(mapId);
}

function reset(m) {
  const dir = m.i % 2 ? -1 : 1;
  Object.assign(m, {
    alive: true, hp: m.K.hp, x: m.hx, y: m.hy, vx: 0, vy: 0, heading: dir > 0 ? 0 : Math.PI, dir,
    state: 'patrol', stateT: 0, hitT: 0, flashT: 0, frozenT: 0, calmT: 0, lookT: 0, dodgeT: 0, again: false, sees: false, swim: m.i, open: 0, arms: [], shockT: 0, orbit: dir,
  });
  // The leviathan's (and the gulper's) body trails behind its head, joint after joint.
  const joints = m.K.joints ?? (m.kind === 'gulper' ? 9 : 0), gap = m.K.gap > 0 ? m.K.gap : 9;
  m.body = Array.from({ length: joints }, (_, j) => ({ x: m.x - dir * gap * (j + 1), y: m.y }));
}

// Beaten ones come back after a long wait, only out of view.
export function updateMonsterRespawns(dt, mapId, isHidden) {
  for (const [id, list] of byMap) {
    for (const m of list) {
      if (m.alive) continue;
      m.respawnT -= dt;
      if (m.respawnT <= 0 && (id !== mapId || isHidden(m))) reset(m);
    }
  }
}

const between = ([a, b]) => a + Math.random() * (b - a);
const set = (m, state, t = 0) => { m.state = state; m.stateT = t; };

// tgt: the player's middle, { x, y, vx, vy, inWater, lit (the Light spell burns), quiet (a human without it),
// rival (a kraken) }, or null. isNear(m): only monsters near the player move. shots: what the player has fired, to dodge. Returns a message the first time a kind notices you.
export function updateMonsters(dt, tgt, isNear, shots = []) {
  let note = null;
  for (const m of monsters) {
    if (!m.alive || !isNear(m)) continue;
    const t = tgt?.inWater && tgt.y < floorY ? tgt : null;
    const K = m.K = t?.rival ? FIERCE[m.kind] : m.calmK;
    m.hitT -= dt; m.flashT -= dt; m.stateT -= dt; m.lookT -= dt; m.calmT -= dt; m.shockT -= dt; m.dodgeT -= dt;
    m.phase += dt;
    m.swim += dt * (1.5 + Math.hypot(m.vx, m.vy) / 45);
    const d = t ? Math.hypot(t.x - m.x, t.y - m.y) : Infinity;
    const far = Math.hypot(m.x - m.hx, m.y - m.hy);
    const calm = m.state === 'patrol' || m.state === 'home';
    if (calm) {
      if (K.huge && m.calmT <= 0) m.hp = Math.min(K.hp, m.hp + MONSTERS.heal * dt);
      const sight = !t ? 0 : t.lit ? K.sightLit : K.sight * (t.quiet ? MONSTERS.quiet : 1);
      if (d < sight && far < K.leash * 0.8 && m.lookT <= 0) {
        m.lookT = 0.2;
        if (clear(m.x, m.y, t.x, t.y)) {
          wake(m);
          if (t.rival) call(m, isNear);
          if (!told.has(m.kind)) { told.add(m.kind); note = WARNINGS[m.kind]; }
        }
      }
    } else if (m.state !== 'lunge' && (!t || d > (t.lit ? K.loseLit : K.lose * (t.quiet ? MONSTERS.forget : 1)) || far > K.leash)) { set(m, 'home'); m.arms = []; }
    if (!(t?.rival && !K.huge && dodge(m, dt, shots))) (MOVES[m.kind] ?? hunt)(m, dt, t, d);
    const gape = m.state === 'aim' || m.state === 'lunge' ? 1 : 0;
    m.open += (gape - m.open) * Math.min(1, dt * 12);
    trail(m);
  }
  spreadOut(dt);
  for (const s of inkShots) {
    s.t += dt; s.x += s.vx * dt; s.y += s.vy * dt;
    if (s.t > MONSTERS.squid.shotLife || !waterAt(s.x, s.y)) s.dead = true;
  }
  for (let i = inkShots.length - 1; i >= 0; i--) if (inkShots[i].dead) inkShots.splice(i, 1);
  return note;
}

function wake(m) { set(m, m.K.notice ? 'notice' : 'chase', m.K.notice ?? 0); }

// One that notices a kraken rouses the others near it (but never the elder kraken, which only wakes for itself).
function call(m, isNear) {
  for (const o of monsters) {
    if (o === m || !o.alive || o.kind === 'elderKraken' || !isNear(o) || (o.state !== 'patrol' && o.state !== 'home')) continue;
    if (Math.hypot(o.x - m.x, o.y - m.y) < MONSTERS.rival.call && clear(m.x, m.y, o.x, o.y)) wake(o);
  }
}

// The small ones swerve out of the way of a kraken's water lance, unless they're busy striking. True while they do.
function dodge(m, dt, shots) {
  if (m.state !== 'chase') return false;
  const away = m.dodgeT <= 0 ? swerve(m, shots, R.dodgeRange) : null;
  if (away) { m.vx = away.x * R.dodgeSpeed; m.vy = away.y * R.dodgeSpeed; m.dodgeT = R.dodgeCooldown; }
  if (m.dodgeT <= R.dodgeCooldown - R.dodgeTime) return false;
  swim(m, dt);
  return true;
}

// Where to swim to catch t: ahead of a kraken, to cut it off (but not round a corner). Anyone else, straight at them.
function cutOff(m, t) {
  const s = m.K.ahead ?? 0;
  if (!s) return t;
  const x = t.x + t.vx * s, y = t.y + t.vy * s;
  return clear(t.x, t.y, x, y) ? { x, y } : t;
}

// ---- How they move ----

// What every kind does until it has noticed you, and on its way home. Returns true if that was all.
function idle(m, dt) {
  const { K } = m;
  if (m.state === 'patrol') {
    const tx = m.hx + m.dir * m.reach, ty = m.hy + Math.sin(m.phase * (K.rise ? 0.35 : 0.7)) * (K.rise ?? 0.5) * TILE;
    const bumped = !steer(m, m.reach ? tx : m.hx + Math.sin(m.phase * 0.5) * 18, ty, K.patrol, 1.2, dt);
    if (m.reach && ((tx - m.x) * m.dir < 12 || (bumped && Math.abs(m.vx) < 5))) m.dir = (m.x > m.hx ? -1 : 1);
    return true;
  }
  if (m.state === 'home') {
    steer(m, m.hx, m.hy, Math.max(60, K.chase * 0.7), 2.5, dt);
    m.stuckT = Math.hypot(m.vx, m.vy) < 12 ? (m.stuckT ?? 0) + dt : 0;
    if (Math.hypot(m.x - m.hx, m.y - m.hy) < 30 || m.stuckT > 1.5) { m.stuckT = 0; set(m, 'patrol'); }
    return true;
  }
  return false;
}

// The gulper, the angler, the megalodon and the leviathan.
function hunt(m, dt, t, d) {
  const { K } = m;
  if (idle(m, dt)) return;
  if (m.state === 'notice') {
    slow(m, dt, 4); face(m, t.x - m.x, t.y - m.y, dt, 6);
    if (m.stateT <= 0) set(m, 'chase', K.huge ? 0.5 : 0);
  } else if (m.state === 'chase') {
    // The big ones come round in a curve, the small ones straight.
    const a = Math.atan2(m.y - t.y, m.x - t.x) + (K.huge ? m.orbit * 0.6 : 0), keep = K.huge ? K.strike * 0.7 : 0, to = cutOff(m, t);
    steer(m, to.x + Math.cos(a) * keep, to.y + Math.sin(a) * keep, K.chase, 3, dt);
    if (d < K.strike && m.stateT <= 0 && clear(m.x, m.y, t.x, t.y)) set(m, 'aim', K.aim);
  } else if (m.state === 'aim') {
    slow(m, dt, 5); face(m, t.x - m.x, t.y - m.y, dt, 10);
    if (m.stateT <= 0) {
      const to = foreseen(m.x, m.y, t, K.lunge, K.foresee), n = Math.hypot(to.x - m.x, to.y - m.y) || 1;
      m.vx = ((to.x - m.x) / n) * K.lunge; m.vy = ((to.y - m.y) / n) * K.lunge;
      set(m, 'lunge', K.lungeTime);
    }
  } else if (m.state === 'lunge') {
    if (K.turn && t) { // bends its way a little
      const a = Math.atan2(m.vy, m.vx), b = a + Math.max(-K.turn * dt, Math.min(K.turn * dt, wrap(Math.atan2(t.y - m.y, t.x - m.x) - a)));
      m.vx = Math.cos(b) * K.lunge; m.vy = Math.sin(b) * K.lunge;
    }
    if (!swim(m, dt) || m.stateT <= 0) {
      // A huge one that missed a kraken may wheel round and lunge again at once, but only once.
      if (t && K.again && !m.again && d < K.strike && Math.random() < K.again) { m.again = true; set(m, 'aim', K.aim * 0.7); return; }
      m.again = false;
      set(m, 'recover', K.recover);
      m.orbit = Math.random() < 0.5 ? 1 : -1;
    }
  } else { // recover
    slow(m, dt, 1.6); swim(m, dt);
    if (m.stateT <= 0) set(m, 'chase', K.huge ? 0.4 : 0);
  }
}

const MOVES = {
  jelly(m, dt, t, d) {
    const { K } = m;
    if (idle(m, dt)) return;
    if (m.state === 'chase') {
      const to = cutOff(m, t);
      steer(m, to.x, to.y, K.chase, 1.5, dt);
      // At a kraken it starts to swell early, for when it swims by.
      const near = K.ahead ? Math.min(d, Math.hypot(t.x + t.vx * K.aim - m.x, t.y + t.vy * K.aim - m.y)) : d;
      if (near < K.shock * 0.85 && m.shockT <= 0) set(m, 'aim', K.aim);
    } else if (m.state === 'aim') {
      slow(m, dt, 3);
      if (m.stateT <= 0) { m.shockT = K.shockTime; set(m, 'recover', K.recover); }
    } else {
      slow(m, dt, 2); swim(m, dt);
      if (m.stateT <= 0) set(m, 'chase');
    }
  },

  squid(m, dt, t, d) {
    const { K } = m;
    if (idle(m, dt)) return;
    if (m.state === 'notice') {
      slow(m, dt, 5); face(m, t.x - m.x, t.y - m.y, dt, 8);
      if (m.stateT <= 0) set(m, 'chase', between(K.reload) * 0.5);
    } else if (m.state === 'chase') { // hovers off to one side, a little above
      const a = Math.atan2(m.y - t.y, m.x - t.x);
      steer(m, t.x + Math.cos(a + 0.35 * m.orbit) * K.range, t.y + Math.sin(a + 0.35 * m.orbit) * K.range - 20, K.chase, 2.5, dt);
      if (m.stateT <= 0 && clear(m.x, m.y, t.x, t.y)) set(m, 'aim', K.aim);
    } else if (m.state === 'aim') {
      slow(m, dt, 5); face(m, t.x - m.x, t.y - m.y, dt, 10);
      if (m.stateT <= 0) {
        const to = K.foresee ? foreseen(m.x, m.y, t, K.shotSpeed, K.foresee) : { x: t.x + t.vx * K.lead, y: t.y + t.vy * K.lead };
        const tx = to.x - m.x, ty = to.y - m.y, n = Math.hypot(tx, ty) || 1, shots = K.shots ?? 1;
        for (let i = 0; i < shots; i++) { // at a kraken, a fan of them
          const a = Math.atan2(ty, tx) + (i - (shots - 1) / 2) * R.spread, ux = Math.cos(a), uy = Math.sin(a);
          inkShots.push({ x: m.x + ux * 18, y: m.y + uy * 18, vx: ux * K.shotSpeed, vy: uy * K.shotSpeed, r: K.shotRadius, t: 0, dead: false, from: m });
        }
        m.vx = -(tx / n) * 120; m.vy = -(ty / n) * 120; // the spit throws it back
        m.orbit = Math.random() < 0.5 ? 1 : -1;
        set(m, 'recover', 0.35);
      }
    } else {
      slow(m, dt, 2); swim(m, dt);
      if (m.stateT <= 0) set(m, 'chase', between(K.reload));
    }
  },

  // Its arms strike along a line, one after another: { a (angle), t, len }. The line glows for K.aim seconds first.
  elderKraken(m, dt, t, d) {
    const { K } = m;
    for (const arm of m.arms) {
      const before = arm.t;
      arm.t += dt;
      if (before < K.aim && arm.t >= K.aim) arm.len = openWay(m.x, m.y, arm.a, K.reach); // stops at rock
    }
    m.arms = m.arms.filter((a) => a.t < K.aim + K.whip + K.hold + K.back);
    m.heading = Math.PI / 2;
    if (idle(m, dt)) return;
    if (m.state === 'notice') { slow(m, dt, 3); if (m.stateT <= 0) set(m, 'chase', 0.3); return; }
    if (m.state === 'aim') { // drawing in to let off its ink
      slow(m, dt, 4);
      if (m.stateT <= 0) { m.shockT = K.shockTime; set(m, 'recover', 1); }
      return;
    }
    if (m.state === 'recover') { slow(m, dt, 3); if (m.stateT <= 0) set(m, 'chase', 0.4); return; }
    const strayed = Math.hypot(m.x - m.hx, m.y - m.hy) > K.leash * 0.7;
    steer(m, strayed ? m.hx : t.x, strayed ? m.hy : t.y, d > K.close ? K.chase : 0, 1.2, dt);
    if (m.stateT > 0) return;
    if (d < K.close) { set(m, 'aim', K.inkAim); return; }
    m.stateT = between(K.gap) * (m.hp < K.hp / 2 ? 0.65 : 1); // hurt, it strikes faster
    if (d >= K.reach) return;
    const strikeAt = (s) => m.arms.push({ a: Math.atan2(t.y + t.vy * s - m.y, t.x + t.vx * s - m.x), t: 0, len: K.reach, i: m.arms.length });
    strikeAt(0.25);
    if (K.foresee && Math.hypot(t.vx, t.vy) > 60) strikeAt(K.aim * K.foresee); // and a second arm to where a kraken will be
  },
};

// How far out an arm is, 0 to 1.
export function armOut(K, arm) {
  const t = arm.t - K.aim;
  if (t <= 0) return 0;
  if (t < K.whip) return t / K.whip;
  return t < K.whip + K.hold ? 1 : Math.max(0, 1 - (t - K.whip - K.hold) / K.back);
}

const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));

function steer(m, tx, ty, speed, turn, dt) {
  const dx = tx - m.x, dy = ty - m.y, d = Math.hypot(dx, dy) || 1, k = Math.min(1, dt * turn), v = Math.min(speed, d * 3);
  m.vx += ((dx / d) * v - m.vx) * k;
  m.vy += ((dy / d) * v - m.vy) * k;
  return swim(m, dt);
}
function slow(m, dt, k) { const f = Math.max(0, 1 - dt * k); m.vx *= f; m.vy *= f; }
function face(m, dx, dy, dt, rate) { m.heading += Math.max(-rate * dt, Math.min(rate * dt, wrap(Math.atan2(dy, dx) - m.heading))); }

// Move, sliding along rock, always in water. Returns false if it was stopped short.
function swim(m, dt) {
  const r = m.r - 4, nx = m.x + m.vx * dt, ny = m.y + m.vy * dt;
  const wet = (x, y) => y < floorY - 40 && !!waterAt(x, y);
  const ok = (x, y) => wet(x - r, y) && wet(x + r, y) && wet(x, y - r) && wet(x, y + r);
  let free = true;
  if (ok(nx, m.y)) m.x = nx; else { m.vx = 0; free = false; }
  if (ok(m.x, ny)) m.y = ny; else { m.vy = 0; free = false; }
  if (Math.hypot(m.vx, m.vy) > 12 && m.state !== 'notice' && m.state !== 'aim') face(m, m.vx, m.vy, dt, m.K.huge ? 2.6 : 5);
  return free;
}

// Each joint keeps its distance from the one before it.
export function trail(m) {
  const gap = m.K.joints ? m.K.gap : 9;
  let px = m.x, py = m.y;
  for (const b of m.body) {
    const dx = b.x - px, dy = b.y - py, d = Math.hypot(dx, dy) || 1;
    b.x = px + (dx / d) * gap; b.y = py + (dy / d) * gap;
    px = b.x; py = b.y;
  }
}

function spreadOut(dt) {
  const up = monsters.filter((m) => m.alive && !m.K.huge && m.state !== 'patrol');
  for (let i = 0; i < up.length; i++) for (let j = i + 1; j < up.length; j++) {
    const a = up[i], b = up[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy);
    if (d >= MONSTERS.spacing || d < 0.01) continue;
    const push = Math.min(MONSTERS.spacing - d, 140 * dt) / 2;
    if (waterAt(a.x - (dx / d) * (push + a.r), a.y - (dy / d) * (push + a.r))) { a.x -= (dx / d) * push; a.y -= (dy / d) * push; }
    if (waterAt(b.x + (dx / d) * (push + b.r), b.y + (dy / d) * (push + b.r))) { b.x += (dx / d) * push; b.y += (dy / d) * push; }
  }
}

function openWay(x, y, a, reach) {
  let l = 40;
  while (l < reach && !isSolid(x + Math.cos(a) * l, y + Math.sin(a) * l)) l += 12;
  return Math.min(l, reach);
}
function clear(ax, ay, bx, by) {
  const n = Math.ceil(Math.hypot(bx - ax, by - ay) / 16);
  for (let i = 1; i < n; i++) if (isSolid(ax + ((bx - ax) * i) / n, ay + ((by - ay) * i) / n)) return false;
  return true;
}

// ---- Hitting and being hit ----

const along = (m, off) => ({ x: m.x + Math.cos(m.heading) * off, y: m.y + Math.sin(m.heading) * off });

// The circles of its body that can be hit: { x, y, r }. The big ones have many.
export function monsterParts(m) {
  if (m.kind === 'megalodon') return [{ ...along(m, 50), r: 30 }, { ...along(m, 0), r: 38 }, { ...along(m, -52), r: 26 }];
  if (m.kind === 'leviathan') return [{ x: m.x, y: m.y, r: 36 }, ...m.body.filter((_, j) => j % 2 && j < 18).map((b, j) => ({ x: b.x, y: b.y, r: 27 - j * 1.6 }))];
  if (m.kind === 'elderKraken') return [{ x: m.x, y: m.y + 6, r: 60 }, { x: m.x, y: m.y - 66, r: 46 }];
  return [m];
}

// What hurts right now: circles { x, y, r, damage, shock (what it sets off, not its body) }.
export function monsterBites(m) {
  const { K } = m, out = [];
  if (K.shock && m.shockT > 0) out.push({ x: m.x, y: m.y, r: K.shock * Math.min(1, 1.3 - m.shockT / K.shockTime), damage: K.shockDamage ?? K.damage, shock: true });
  if (K.lunge && m.state === 'lunge') out.push({ ...along(m, m.r * 0.9), r: m.r * 0.85, damage: K.damage });
  if (m.kind === 'elderKraken') {
    for (const arm of m.arms) {
      const k = armOut(K, arm);
      if (arm.t < K.aim || arm.t > K.aim + K.whip + K.hold) continue;
      for (let l = 60; l <= arm.len * k; l += 26) out.push({ x: m.x + Math.cos(arm.a) * l, y: m.y + Math.sin(arm.a) * l, r: 18, damage: K.damage });
    }
  }
  if (K.touch) for (const p of monsterParts(m)) out.push({ x: p.x, y: p.y, r: p.r - 8, damage: K.touch });
  return out;
}

// It just caught the player: a lunge is over.
export function monsterHitPlayer(m) {
  if (m.state === 'lunge') set(m, 'recover', m.K.sated ?? m.K.recover * 0.8);
  // A kraken gets a moment to swim clear before anything near strikes again.
  if (m.K.drawBack) for (const o of monsters) if (o.alive && o.state === 'chase') o.stateT = Math.max(o.stateT, o === m ? m.K.sated : m.K.drawBack);
}

// The player hit it, from (fromX, fromY). Returns 'killed', 'hurt', or null when it was hit a moment ago.
export function hitMonster(m, fromX, fromY, power = 1) {
  if (m.hitT > 0) return null;
  m.hp -= power;
  m.calmT = MONSTERS.calm;
  if (m.hp <= 0) { m.alive = false; m.respawnT = m.K.respawn; return 'killed'; }
  m.hitT = MONSTERS.hitGuard;
  m.flashT = 0.2;
  if (m.state === 'patrol' || m.state === 'home') wake(m);
  if (!m.K.huge) { // knocked back, and it loses its aim
    const dx = m.x - fromX, dy = m.y - fromY, d = Math.hypot(dx, dy) || 1;
    m.vx = (dx / d) * 220; m.vy = (dy / d) * 220;
    if (m.state !== 'notice') set(m, 'recover', 0.45);
  }
  return 'hurt';
}

// The Maelstrom spell drags the smaller ones in, too dizzy to strike.
export function pullMonsters(x, y, range, speed) {
  for (const m of monsters) {
    if (!m.alive || m.K.huge) continue;
    const dx = x - m.x, dy = y - m.y, d = Math.hypot(dx, dy) || 1;
    if (d > range) continue;
    set(m, 'recover', 0.4);
    const k = Math.min(1, d / 30) * speed;
    m.vx = (dx / d) * k - (dy / d) * speed * 0.5; m.vy = (dy / d) * k + (dx / d) * speed * 0.5;
  }
}
