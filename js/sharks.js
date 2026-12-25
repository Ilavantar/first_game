// Sharks: the guards of the deep. Schools of them patrol a ring round the city of the sea people,
// so whichever way you swim down to it (straight down from the surface, through the crystal grotto,
// or along the floor from the east grotto) you have to get past one.
//
// Each shark cruises back and forth along its own stretch of its school's lane until you swim near.
// Then:
//   notice: it turns to face you and shakes (your warning), and the rest of its school comes too.
//   circle: it circles you, faster than a fish can swim, picking its moment. Sharks on the hunt
//           keep a little apart, so a school comes at you from all sides.
//   aim -> lunge: it holds still while its eyes flare, then lunges straight at where you are.
//           Only the lunge bites: swerve out of its way and it shoots past.
//   home:   leave the water, get far enough away, or lure it too far from home and it swims back.
// Fish form can't fight back and can't outswim them (a lanternfish can, but not their lunge), and a human can't hold their breath this deep
// for long: getting past them takes stronger magic under water. A water bolt or a sword hit while
// it lines up a lunge stops the lunge.
//
// Laid out in the level data as `sharks`: one entry per school, [column, row of the lane, how far
// the lane reaches to each side in tiles, how many sharks]. Numbers are in SHARK in config.js.
// tools/check-levels.mjs checks that the schools really close every way down to the city.
import { TILE, waterAt } from './level.js';
import { SHARK } from './config.js';
import { onScreen } from './view.js';

// Where each shark of each school lives, in tiles: { c, r, half } (half: how far it cruises to each
// side of its home). The school's sharks share its lane out evenly. Used by tools/check-levels.mjs too.
export function sharkHomes(schools = []) {
  const out = [];
  for (const [c, r, w, n = 1] of schools) {
    const part = (2 * w) / n;
    for (let i = 0; i < n; i++) out.push({ c: c - w + part * (i + 0.5), r, half: part * 0.35, school: out.length - i });
  }
  return out;
}

// Each map keeps its own sharks (and their wounds) while you're away.
export let sharks = [];
const sharksByMap = new Map();
let warned = false; // the first shark that spots you says what they are

export function setupSharks(mapId, level) {
  if (!sharksByMap.has(mapId)) {
    sharksByMap.set(mapId, sharkHomes(level.sharks).map((h, i) => ({
      hx: h.c * TILE, hy: h.r * TILE, half: h.half * TILE, school: h.school,
      x: h.c * TILE, y: h.r * TILE, vx: 0, vy: 0, r: SHARK.radius,
      heading: i % 2 ? Math.PI : 0, dir: i % 2 ? -1 : 1, phase: i * 1.9,
      hp: SHARK.hp, alive: true, respawnT: 0,
      state: 'patrol', stateT: 0, orbit: i % 2 ? 1 : -1, hitT: 0, flashT: 0, tail: i,
    })));
  }
  sharks = sharksByMap.get(mapId);
}

function reset(s) {
  Object.assign(s, { alive: true, hp: SHARK.hp, x: s.hx, y: s.hy, vx: 0, vy: 0, state: 'patrol', stateT: 0 });
}

// Defeated sharks come back after a long wait, and only while their home is out of view.
export function updateSharkRespawns(dt, mapId, isHidden) {
  for (const [id, list] of sharksByMap) {
    for (const s of list) {
      if (s.alive) continue;
      s.respawnT -= dt;
      if (s.respawnT <= 0 && (id !== mapId || isHidden(s))) reset(s);
    }
  }
}

const dist = (ax, ay, bx, by) => Math.hypot(bx - ax, by - ay);
const gap = () => SHARK.attackGap[0] + Math.random() * (SHARK.attackGap[1] - SHARK.attackGap[0]);

// tgt: the player's middle, and whether they're in the water ({ x, y, inWater }) and lit up by the Light spell (lit), or null.
// isNear(s): only sharks near the player move. Returns a message the first time one spots you.
export function updateSharks(dt, tgt, isNear) {
  let note = null;
  const spotted = [];
  for (const s of sharks) {
    if (!s.alive || !isNear(s)) continue;
    s.flashT -= dt; s.hitT -= dt; s.stateT -= dt;
    s.tail += dt * (2 + Math.hypot(s.vx, s.vy) / 40);
    const t = tgt && tgt.inWater ? tgt : null;
    const sight = SHARK.sightRange * (t?.lit ? SHARK.lit : 1);
    const toPlayer = t ? dist(s.x, s.y, t.x, t.y) : Infinity;
    const hunting = s.state !== 'patrol' && s.state !== 'home';
    if (hunting && (!t || toPlayer > SHARK.loseRange || dist(s.x, s.y, s.hx, s.hy) > SHARK.leash)) s.state = 'home';

    if (s.state === 'patrol') {
      patrol(s, dt);
      if (toPlayer < sight) { notice(s); spotted.push(s); }
    } else if (s.state === 'home') {
      steer(s, s.hx, s.hy, SHARK.returnSpeed, 3, dt);
      if (dist(s.x, s.y, s.hx, s.hy) < 10) { s.state = 'patrol'; s.vx = s.vy = 0; }
      else if (toPlayer < sight * 0.8 && dist(s.x, s.y, s.hx, s.hy) < SHARK.leash * 0.5) { notice(s); spotted.push(s); }
    } else if (s.state === 'notice') {
      slow(s, dt, 5);
      face(s, t.x - s.x, t.y - s.y, dt, 8);
      if (s.stateT <= 0) { s.state = 'circle'; s.stateT = gap(); }
    } else if (s.state === 'circle') {
      // Circle round you at a distance, on its own side, then line up.
      const a = Math.atan2(s.y - t.y, s.x - t.x) + s.orbit * 0.7;
      steer(s, t.x + Math.cos(a) * SHARK.circleDist, t.y + Math.sin(a) * SHARK.circleDist, SHARK.circleSpeed, 4, dt);
      if (s.stateT <= 0 && toPlayer < SHARK.circleDist * 1.8) { s.state = 'aim'; s.stateT = SHARK.aimTime; }
    } else if (s.state === 'aim') {
      slow(s, dt, 6);
      face(s, t.x - s.x, t.y - s.y, dt, 14);
      if (s.stateT <= 0) {
        const d = toPlayer || 1;
        s.vx = ((t.x - s.x) / d) * SHARK.lungeSpeed;
        s.vy = ((t.y - s.y) / d) * SHARK.lungeSpeed;
        s.state = 'lunge'; s.stateT = SHARK.lungeTime;
      }
    } else if (s.state === 'lunge') {
      // Straight on: it can't turn while lunging, so swerve out of its way.
      if (!swim(s, dt) || s.stateT <= 0) endLunge(s);
    }
  }
  // A shark that spots you brings its whole school.
  for (const s of spotted) {
    for (const o of sharks) {
      if (o.alive && o.school === s.school && (o.state === 'patrol' || o.state === 'home')) notice(o, Math.random() * 0.3);
    }
    if (!warned) { warned = true; note = 'Sharks! Faster than any fish: you\'ll need stronger magic under water'; }
  }
  spreadOut(dt);
  return note;
}

function notice(s, late = 0) {
  s.state = 'notice';
  s.stateT = SHARK.noticeTime + late;
}

function endLunge(s) {
  s.state = 'circle';
  s.stateT = gap();
  s.orbit = Math.random() < 0.5 ? 1 : -1; // comes round from either side next time
}

// Cruise back and forth along its stretch of the lane, rising and sinking a little.
function patrol(s, dt) {
  s.phase += dt;
  const tx = s.hx + s.dir * s.half;
  const ty = s.hy + Math.sin(s.phase * 0.9) * SHARK.bob * TILE;
  steer(s, tx, ty, SHARK.patrolSpeed, 1.5, dt);
  if (Math.abs(tx - s.x) < 8) s.dir = -s.dir;
}

// Turn the velocity toward (tx, ty) at the given top speed, then swim.
function steer(s, tx, ty, speed, turn, dt) {
  const dx = tx - s.x, dy = ty - s.y, d = Math.hypot(dx, dy) || 1;
  const k = Math.min(1, dt * turn);
  s.vx += ((dx / d) * Math.min(speed, d * 3) - s.vx) * k;
  s.vy += ((dy / d) * Math.min(speed, d * 3) - s.vy) * k;
  swim(s, dt);
}

function slow(s, dt, k) {
  const f = Math.max(0, 1 - dt * k);
  s.vx *= f; s.vy *= f;
}

// Point its nose toward (dx, dy), turning at most `rate` radians a second.
function face(s, dx, dy, dt, rate) {
  let diff = Math.atan2(dy, dx) - s.heading;
  diff = Math.atan2(Math.sin(diff), Math.cos(diff));
  s.heading += Math.max(-rate * dt, Math.min(rate * dt, diff));
}

// Move, staying in the water: it slides along rock and never leaves the sea. Returns false if it
// was stopped short.
const wet = (x, y) => !!waterAt(x, y);
function swim(s, dt) {
  const r = s.r - 4, nx = s.x + s.vx * dt, ny = s.y + s.vy * dt;
  const ok = (x, y) => wet(x - r, y) && wet(x + r, y) && wet(x, y - r) && wet(x, y + r);
  let free = true;
  if (ok(nx, s.y)) s.x = nx; else { s.vx = 0; free = false; }
  if (ok(s.x, ny)) s.y = ny; else { s.vy = 0; free = false; }
  const sp = Math.hypot(s.vx, s.vy);
  if (sp > 20 && s.state !== 'notice' && s.state !== 'aim') face(s, s.vx, s.vy, dt, 6);
  return free;
}

// The kraken's maelstrom at (x, y) drags every shark in range toward its eye, whirling round it.
// They're too dizzy to line up or finish a lunge. Call before updateSharks.
export function pullSharks(x, y, range, speed) {
  for (const s of sharks) {
    if (!s.alive) continue;
    const dx = x - s.x, dy = y - s.y, d = Math.hypot(dx, dy) || 1;
    if (d > range) continue;
    if (s.state !== 'home') { s.state = 'circle'; s.stateT = Math.max(s.stateT, 0.5); }
    const k = Math.min(1, d / 30) * speed, turn = speed * 0.5;
    s.vx = (dx / d) * k - (dy / d) * turn;
    s.vy = (dy / d) * k + (dx / d) * turn;
  }
}

// Sharks on the hunt push away from each other, so a school surrounds you instead of piling up.
function spreadOut(dt) {
  for (let i = 0; i < sharks.length; i++) {
    const a = sharks[i];
    if (!a.alive || a.state === 'patrol') continue;
    for (let j = i + 1; j < sharks.length; j++) {
      const b = sharks[j];
      if (!b.alive || b.state === 'patrol') continue;
      const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy);
      if (d >= SHARK.spacing || d < 0.01) continue;
      const push = Math.min(SHARK.spacing - d, 160 * dt) / 2;
      a.x -= (dx / d) * push; a.y -= (dy / d) * push;
      b.x += (dx / d) * push; b.y += (dy / d) * push;
    }
  }
}

// Only a lunge bites.
export const sharkBites = (s) => s.state === 'lunge';
// Where its jaws are: a lunge is checked there, not at its middle.
export function sharkJaws(s) {
  return { x: s.x + Math.cos(s.heading) * 22, y: s.y + Math.sin(s.heading) * 22, r: 14 };
}

// It just bit the player: it shoots on past and circles round again.
export function sharkHitPlayer(s) {
  endLunge(s);
}

// The player hit it (sword or water bolt), from point (fromX, fromY).
// Returns 'killed', 'hurt', or null when it was just hit and can't be hit again yet.
export function hitShark(s, fromX, fromY, power = 1) { // power: how many ordinary hits this blow counts as
  if (s.hitT > 0) return null;
  s.hp -= power;
  if (s.hp <= 0) { s.alive = false; s.respawnT = SHARK.respawnTime; return 'killed'; }
  s.hitT = SHARK.hitGuard;
  s.flashT = 0.25;
  const dx = s.x - fromX, dy = s.y - fromY, d = Math.hypot(dx, dy) || 1;
  s.vx = (dx / d) * SHARK.knockback;
  s.vy = (dy / d) * SHARK.knockback;
  // A hit stops a lunge it's lining up, and wakes a cruising one (and its school).
  if (s.state !== 'home') { s.state = 'circle'; s.stateT = gap(); }
  for (const o of sharks) if (o.alive && o.school === s.school && o.state === 'patrol') notice(o, Math.random() * 0.3);
  return 'hurt';
}

const SIZE = 1.3; // drawing scale: about 2 blocks from snout to tail

// The body: slate-blue on top, pale underneath, drawn along its heading. Under the dark of the deep.
export function drawSharks(ctx, time) {
  for (const s of sharks) {
    if (!s.alive || !onScreen(s.x, s.y, 80, 60)) continue;
    const shake = s.state === 'notice' ? Math.sin(time * 60) * 1.5 : 0;
    const left = Math.cos(s.heading) < 0;
    ctx.save();
    ctx.translate(s.x + shake, s.y);
    ctx.rotate(s.heading);
    ctx.scale(SIZE, left ? -SIZE : SIZE); // keep its back on top whichever way it swims
    const sweep = Math.sin(s.tail * 3) * (s.state === 'lunge' ? 0.5 : 0.3);
    const top = s.flashT > 0 ? '#ffffff' : '#5a6f8c', fin = s.flashT > 0 ? '#ffffff' : '#42536c';
    // Tail fin, sweeping
    ctx.save();
    ctx.translate(-24, 0);
    ctx.rotate(sweep);
    ctx.fillStyle = fin;
    ctx.beginPath();
    ctx.moveTo(2, 0); ctx.lineTo(-14, -14); ctx.lineTo(-9, 0); ctx.lineTo(-12, 10); ctx.closePath();
    ctx.fill();
    ctx.restore();
    // Back fin and the fins underneath
    ctx.fillStyle = fin;
    ctx.beginPath();
    ctx.moveTo(-6, -8); ctx.lineTo(0, -21); ctx.lineTo(7, -8);
    ctx.moveTo(2, 6); ctx.lineTo(-6, 15); ctx.lineTo(9, 7);
    ctx.moveTo(-16, 4); ctx.lineTo(-20, 9); ctx.lineTo(-13, 5);
    ctx.fill();
    // Body: a long torpedo, pointed snout
    ctx.fillStyle = top;
    ctx.beginPath();
    ctx.moveTo(28, 1);
    ctx.quadraticCurveTo(22, -9, 4, -9);
    ctx.quadraticCurveTo(-16, -8, -26, -1);
    ctx.quadraticCurveTo(-16, 7, 4, 8);
    ctx.quadraticCurveTo(22, 8, 28, 1);
    ctx.fill();
    // Pale belly
    ctx.fillStyle = s.flashT > 0 ? '#ffffff' : '#c4ccd6';
    ctx.beginPath();
    ctx.moveTo(26, 3);
    ctx.quadraticCurveTo(14, 8, 2, 8);
    ctx.quadraticCurveTo(-14, 7, -22, 2);
    ctx.quadraticCurveTo(0, 4, 26, 3);
    ctx.fill();
    // Gills
    ctx.strokeStyle = '#2a3646';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    for (const gx of [9, 12, 15]) { ctx.moveTo(gx, -4); ctx.lineTo(gx - 1.5, 3); }
    ctx.stroke();
    // Jaws: open while it lines up and lunges
    if (s.state === 'aim' || s.state === 'lunge') {
      ctx.fillStyle = '#3a0e14';
      ctx.beginPath();
      ctx.moveTo(28, 2); ctx.lineTo(15, 4); ctx.lineTo(25, 7);
      ctx.fill();
      ctx.fillStyle = '#f4f4f0';
      ctx.beginPath();
      for (const tx of [18, 21, 24]) { ctx.moveTo(tx, 3.4); ctx.lineTo(tx + 1, 5.2); ctx.lineTo(tx + 2, 3.2); }
      ctx.fill();
    }
    ctx.restore();
  }
}

// What glows: its eyes (and, while it hunts, a faint line down its side), drawn over the dark
// of the deep so you can see sharks coming before you're in your own pool of light.
export function drawSharkLights(ctx, time) {
  for (const s of sharks) {
    if (!s.alive || !onScreen(s.x, s.y, 80, 60)) continue;
    const left = Math.cos(s.heading) < 0;
    const fierce = s.state === 'aim' || s.state === 'lunge' || s.state === 'notice';
    const hunting = fierce || s.state === 'circle';
    ctx.save();
    ctx.translate(s.x, s.y);
    ctx.rotate(s.heading);
    ctx.scale(SIZE, left ? -SIZE : SIZE);
    const rgb = fierce ? '255, 90, 60' : '200, 255, 120';
    const pulse = fierce ? 0.75 + 0.25 * Math.sin(time * 30) : 0.7;
    const g = ctx.createRadialGradient(18, -3, 0, 18, -3, fierce ? 14 : 9);
    g.addColorStop(0, `rgba(${rgb}, ${0.55 * pulse})`);
    g.addColorStop(1, `rgba(${rgb}, 0)`);
    ctx.fillStyle = g;
    ctx.fillRect(4, -17, 28, 28);
    ctx.fillStyle = `rgba(${rgb}, ${pulse})`;
    ctx.beginPath(); ctx.arc(18, -3, 2.2, 0, Math.PI * 2); ctx.fill();
    if (hunting) {
      ctx.strokeStyle = `rgba(${rgb}, 0.35)`;
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(10, -1); ctx.quadraticCurveTo(-6, 0, -22, -1); ctx.stroke();
    }
    ctx.restore();
  }
}
