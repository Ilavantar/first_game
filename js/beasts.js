// Beasts: enemies that walk the ground, in the lands west of the hill. Each paces its own patch until
// it notices you, then comes after you on foot. They never walk off a drop or into water, and when you
// get far enough away they go home. Laid out in the level data as `beasts`:
// [column, row of the ground it stands on, kind, how far it paces each way in tiles].
//   crawler:   a pale armoured cave crawler of the burrows. Blind: it feels you through the ground, so
//              it only notices you close to its own level. It rattles (the warning), then charges along
//              the floor faster than you run and bites. Jump over it, then hit it while it gets its breath.
//   wolf:      a shadow wolf of the deepwood. Packs: one that sees you howls and the rest come. They run
//              faster than you, crouch (your cue), and pounce, leaping up at you even on a ledge.
//   thornback: a huge armoured beast of the mesas with a back full of quills. It holds its ground
//              and lobs volleys of quills high through the air at where you're going (its quills rise and
//              glow first). Up close it bristles and sprays quills all round. Your sword cuts quills.
// The numbers are in CRAWLER, WOLF and THORNBACK in config.js.
import { TILE, isSolid, waterAt } from './level.js';
import { moveAndCollide, boxOf } from './physics.js';
import { CRAWLER, WOLF, THORNBACK } from './config.js';
import { burst } from './effects.js';
import { onScreen } from './view.js';
import { stamp } from './sprites.js';

const KINDS = { crawler: CRAWLER, wolf: WOLF, thornback: THORNBACK };
const GRAVITY = 1500;

// Each map keeps its own beasts (and their wounds) while you're away.
export let beasts = [];
const beastsByMap = new Map();
export const quills = []; // thornbacks' quills in flight: { x, y, vx, vy, r, life, dead }

export function setupBeasts(mapId, level) {
  if (!beastsByMap.has(mapId)) {
    beastsByMap.set(mapId, (level.beasts ?? []).map(([c, r, kind, patrol = 2], i) => {
      const K = KINDS[kind];
      if (!K) throw new Error(`beasts: unknown kind '${kind}'`);
      return {
        kind, K, home: c * TILE, homeY: r * TILE, range: patrol * TILE,
        x: c * TILE, y: r * TILE, w: K.w, h: K.h, vx: 0, vy: 0, onGround: false,
        facing: i % 2 ? 1 : -1, hp: K.hp, alive: true, respawnT: 0,
        state: 'walk', stateT: 0, hitT: 0, flashT: 0, knockT: 0, step: Math.random() * 6,
        unseenT: 0, // how long it has gone without seeing (or feeling) you while it hunts
      };
    }));
  }
  beasts = beastsByMap.get(mapId);
  quills.length = 0;
}

// Beaten beasts come back after a while, at home, where you can't see them appear.
// Beasts in maps you're not in only count down.
export function updateBeastRespawns(dt, mapId, isHidden) {
  for (const [id, list] of beastsByMap) {
    for (const b of list) {
      if (b.alive) continue;
      b.respawnT -= dt;
      if (b.respawnT <= 0 && (id !== mapId || isHidden(b))) {
        Object.assign(b, { alive: true, hp: b.K.hp, x: b.home, y: b.homeY, vx: 0, vy: 0, state: 'walk', stateT: 0 });
      }
    }
  }
}

// target: the player as { x, y (feet), w, h, vx, vy }, or null when there's nobody to hunt.
// isNear(b): only the beasts near you move.
export function updateBeasts(dt, target, isNear) {
  const howls = [];
  for (const b of beasts) {
    if (!b.alive || !isNear(b)) continue;
    b.hitT -= dt; b.flashT -= dt; b.stateT -= dt; b.knockT -= dt;
    const before = b.state;
    if (b.kind === 'crawler') updateCrawler(b, dt, target);
    else if (b.kind === 'wolf') updateWolf(b, dt, target);
    else updateThornback(b, dt, target);
    if (b.kind === 'wolf' && b.state === 'howl' && before !== 'howl') howls.push(b);
  }
  // A wolf that howls calls its pack: the wolves whose homes are close to its own.
  for (const h of howls) {
    for (const b of beasts) {
      if (!b.alive || b.kind !== 'wolf' || !(b.state === 'walk' || b.state === 'return')) continue;
      if (Math.abs(b.home - h.home) > WOLF.packRange || Math.abs(b.homeY - h.homeY) > 4 * TILE) continue;
      b.state = 'howl';
      b.stateT = WOLF.howl * 0.6 + Math.random() * 0.25; // not all at the same instant
      if (target) b.facing = target.x > b.x ? 1 : -1;
    }
  }
  updateQuills(dt);
}

// A new map: no quills left flying from the last one.
export function clearQuills() { quills.length = 0; }

const GIVE_UP = 3; // seconds without a sight (or feel) of you before a hunting beast goes home

const sign = (v, d = 1) => (v > 0 ? 1 : v < 0 ? -1 : d);
const pick = ([lo, hi]) => lo + Math.random() * (hi - lo);

// Can it see (or feel) you? Nothing solid on the straight line between its head and your middle.
function inSight(b, t) {
  const ax = b.x, ay = b.y - b.h * 0.7, bx = t.x, by = t.y - t.h / 2;
  const n = Math.ceil(Math.hypot(bx - ax, by - ay) / 14);
  for (let i = 1; i < n; i++) if (isSolid(ax + ((bx - ax) * i) / n, ay + ((by - ay) * i) / n)) return false;
  return true;
}

// Is the way ahead blocked by a drop deeper than `maxDrop` tiles, or by water?
function dropAhead(b, maxDrop) {
  const ax = b.x + b.facing * (b.w / 2 + 4);
  if (waterAt(ax, b.y - 4) || waterAt(ax, b.y + 6)) return true;
  for (let d = 0; d <= maxDrop; d++) if (isSolid(ax, b.y + 6 + d * TILE)) return false;
  return true;
}

// Walk (or run) at `speed` the way it faces, with gravity. Stops at a drop deeper than maxDrop tiles.
// Returns true if it bumped into a wall.
function move(b, dt, speed, maxDrop = 0) {
  if (b.onGround && b.knockT <= 0) {
    if (speed > 0 && dropAhead(b, maxDrop)) speed = 0;
    b.vx = b.facing * speed;
  } else if (b.onGround) b.vx *= Math.max(0, 1 - dt * 6); // sliding after a knock
  else if (speed > 0 && b.knockT <= 0) b.vx = b.facing * speed;  // jumping up a step: keep going
  b.vy = Math.min(900, b.vy + GRAVITY * dt);
  const wasX = b.x;
  moveAndCollide(b, dt);
  if (speed > 0) b.step += dt * speed * 0.09;
  return speed > 0 && b.onGround && Math.abs(b.x - wasX) < speed * dt * 0.5;
}

// Pace up and down its patch, turning at the ends, at walls and at drops.
function patrol(b, dt) {
  const fromHome = b.x - b.home;
  if (Math.abs(fromHome) > b.range && sign(fromHome) === b.facing) b.facing = -b.facing;
  if (b.onGround && dropAhead(b, 0)) b.facing = -b.facing;
  if (move(b, dt, b.K.walkSpeed)) b.facing = -b.facing;
}

// Walk home; true once it's there.
function goHome(b, dt, speed) {
  const d = b.home - b.x;
  if (Math.abs(d) < 8) return true;
  b.facing = sign(d);
  if (move(b, dt, speed, 3) && b.onGround) b.vy = -(b.kind === 'wolf' ? WOLF.jumpSpeed : 420); // hop up a step on the way
  return false;
}

// ---------------------------------------------------------------------------------------------
// Cave crawlers: walk -> rattle -> charge -> recover -> (rattle again | seek | return)

function updateCrawler(b, dt, t) {
  const K = CRAWLER;
  const dx = t ? t.x - b.x : 0, dy = t ? t.y - b.y : 0;
  const senses = t && Math.abs(dx) < K.senseRange && Math.abs(dy) < K.senseHeight && inSight(b, t);
  b.unseenT = senses ? 0 : b.unseenT + dt;
  const lost = !t || Math.abs(dx) > K.loseRange || Math.abs(b.x - b.home) > K.leash || b.unseenT > GIVE_UP;
  const rattle = (time) => { b.state = 'rattle'; b.stateT = time; b.facing = sign(dx, b.facing); };
  switch (b.state) {
    case 'walk':
      patrol(b, dt);
      if (senses) rattle(K.rattle);
      break;
    case 'rattle': // the warning: it shakes and its antennae flare
      move(b, dt, 0);
      if (b.stateT <= 0) {
        if (!t) b.state = 'return';
        else { b.state = 'charge'; b.stateT = K.chargeTime; }
      }
      break;
    case 'charge': { // straight ahead, no turning: jump over it
      const bumped = move(b, dt, K.chargeSpeed);
      if (b.stateT <= 0 || bumped || (b.onGround && dropAhead(b, 0))) {
        if (bumped) burst(b.x + b.facing * b.w / 2, b.y - 8, '#9aa6b4', 6);
        b.state = 'recover'; b.stateT = K.recover;
      }
      break;
    }
    case 'recover': // out of breath: your moment
      move(b, dt, 0);
      if (b.stateT <= 0) {
        if (lost) b.state = 'return';
        else if (senses) rattle(K.rattle * 0.7);
        else b.state = 'seek';
      }
      break;
    case 'seek': // it lost the feel of you: creep your way until it finds you again
      b.facing = sign(dx, b.facing);
      move(b, dt, K.walkSpeed * 2);
      if (lost) b.state = 'return';
      else if (senses) rattle(K.rattle * 0.7);
      break;
    case 'return':
      if (goHome(b, dt, K.walkSpeed * 1.6)) b.state = 'walk';
      else if (senses && Math.abs(b.x - b.home) < K.leash * 0.6) rattle(K.rattle);
      break;
  }
}

// ---------------------------------------------------------------------------------------------
// Shadow wolves: walk -> howl -> chase -> crouch -> pounce -> recover -> chase ... -> return

function updateWolf(b, dt, t) {
  const K = WOLF;
  const dx = t ? t.x - b.x : 0, dy = t ? t.y - b.y : 0;
  const sees = t && Math.abs(dx) < K.sightRange && dy > -K.sightUp && dy < 3 * TILE && inSight(b, t);
  if (b.state === 'walk') b.unseenT = 0;
  else b.unseenT = t && Math.abs(dx) < K.loseRange && inSight(b, t) ? 0 : b.unseenT + dt; // once hunting, it follows you further
  const lost = !t || Math.abs(dx) > K.loseRange || Math.abs(b.x - b.home) > K.leash || b.unseenT > GIVE_UP;
  switch (b.state) {
    case 'walk':
      patrol(b, dt);
      if (sees) { b.state = 'howl'; b.stateT = K.howl; b.facing = sign(dx, b.facing); }
      break;
    case 'howl': // the warning: head up, howling, and the pack comes
      move(b, dt, 0);
      if (b.stateT <= 0) b.state = t ? 'chase' : 'return';
      break;
    case 'chase': {
      if (lost) { b.state = 'return'; break; }
      if (Math.abs(dx) > 10) b.facing = sign(dx);
      // Right under you (up a tree, on a ledge): wait for you to come down, or pounce up.
      const speed = Math.abs(dx) < 24 ? 0 : K.runSpeed;
      const bumped = move(b, dt, speed, 3);
      if (bumped && b.onGround) b.vy = -K.jumpSpeed; // leap up a step
      if (b.onGround && Math.abs(dx) < K.pounceRange && dy > -5 * TILE && inSight(b, t)) {
        b.state = 'crouch'; b.stateT = K.crouch;
      }
      break;
    }
    case 'crouch': // your cue: it flattens, then springs
      move(b, dt, 0);
      if (t) b.facing = sign(dx, b.facing);
      if (b.stateT <= 0) {
        if (!t) { b.state = 'return'; break; }
        pounce(b, t);
      }
      break;
    case 'pounce': // in the air: no steering
      move(b, dt, 0);
      if (b.onGround && b.stateT <= 0) { b.state = 'recover'; b.stateT = pick(K.recover); }
      break;
    case 'recover':
      move(b, dt, 0);
      if (b.stateT <= 0) b.state = lost ? 'return' : 'chase';
      break;
    case 'return':
      if (goHome(b, dt, K.runSpeed * 0.5)) b.state = 'walk';
      else if (sees && Math.abs(b.x - b.home) < K.leash * 0.6) b.state = 'chase';
      break;
  }
}

// Leap at where you'll be in a moment, high enough to reach you on a ledge.
function pounce(b, t) {
  const K = WOLF;
  const tx = t.x + (t.vx ?? 0) * 0.2, ty = t.y - t.h / 2;
  const dist = tx - b.x;
  const T = Math.max(0.28, Math.min(0.6, Math.abs(dist) / K.pounceSpeed));
  b.vx = Math.max(-560, Math.min(560, dist / T));
  b.vy = Math.max(-760, Math.min(-220, (ty - (b.y - b.h / 2)) / T - 0.5 * GRAVITY * T));
  b.facing = sign(b.vx, b.facing);
  b.onGround = false;
  b.knockT = 0;
  b.state = 'pounce';
  b.stateT = 0.12; // in the air for at least this long
}

// ---------------------------------------------------------------------------------------------
// Thornbacks: walk -> aim -> (volley) -> reload -> aim ...; up close: bristle -> (spray) -> reload

function updateThornback(b, dt, t) {
  const K = THORNBACK;
  const dx = t ? t.x - b.x : 0, dy = t ? t.y - b.y : 0;
  const sees = t && Math.abs(dx) < K.sightRange && dy > -K.sightUp && dy < 6 * TILE && inSight(b, t);
  const close = t && Math.abs(dx) < K.closeRange && Math.abs(dy) < 3 * TILE;
  if (t && (sees || close) && b.state !== 'walk') b.facing = sign(dx, b.facing);
  switch (b.state) {
    case 'walk':
      patrol(b, dt);
      if (close) { b.state = 'bristle'; b.stateT = K.bristle; }
      else if (sees) { b.state = 'aim'; b.stateT = K.aim; b.facing = sign(dx, b.facing); }
      break;
    case 'aim': // quills rise and glow: the warning
      move(b, dt, 0);
      if (b.stateT <= 0) {
        if (sees) volley(b, t);
        b.state = 'reload'; b.stateT = pick(K.reload);
      }
      break;
    case 'bristle':
      move(b, dt, 0);
      if (b.stateT <= 0) { spray(b); b.state = 'reload'; b.stateT = pick(K.reload) * 0.8; }
      break;
    case 'reload': // it shuffles about its patch, keeping an eye on you
      if (sees) move(b, dt, 0); else patrol(b, dt);
      if (b.stateT <= 0) {
        if (close) { b.state = 'bristle'; b.stateT = K.bristle; }
        else if (sees) { b.state = 'aim'; b.stateT = K.aim; }
        else b.state = 'walk';
      }
      break;
  }
}

// Where quills leave from: the top of its back.
const back = (b) => ({ x: b.x - b.facing * 6, y: b.y - b.h - 4 });

// A volley: quills lobbed high, to land around where you'll be.
function volley(b, t) {
  const K = THORNBACK, o = back(b);
  const tx = t.x + (t.vx ?? 0) * K.lead, ty = t.y - t.h / 2;
  const T = Math.max(K.flight[0], Math.min(K.flight[1], Math.hypot(tx - o.x, ty - o.y) / 420));
  for (let i = 0; i < K.volley; i++) {
    const k = i - (K.volley - 1) / 2;
    lob(o.x, o.y, tx + k * 40, ty, T * (1 + k * 0.07));
  }
  burst(o.x, o.y, '#ff9a3a', 8);
}

function lob(x, y, tx, ty, T) {
  const g = THORNBACK.quillGravity;
  quills.push({ x, y, vx: (tx - x) / T, vy: (ty - y) / T - 0.5 * g * T, r: THORNBACK.quillRadius, life: THORNBACK.quillLife, dead: false });
}

// A spray: quills flung out all round its top half.
function spray(b) {
  const K = THORNBACK, o = back(b);
  for (let i = 0; i < K.spray; i++) {
    const a = -Math.PI * (0.06 + (0.88 * i) / (K.spray - 1));
    quills.push({ x: o.x, y: o.y + 6, vx: Math.cos(a) * K.quillSpeed, vy: Math.sin(a) * K.quillSpeed,
                  r: K.quillRadius, life: K.quillLife, dead: false });
  }
  burst(o.x, o.y, '#ff9a3a', 14);
}

function updateQuills(dt) {
  for (const q of quills) {
    q.vy += THORNBACK.quillGravity * dt;
    q.x += q.vx * dt; q.y += q.vy * dt; q.life -= dt;
    if (isSolid(q.x, q.y) || waterAt(q.x, q.y)) { q.dead = true; burst(q.x, q.y, '#c8a070', 4); }
    else if (q.life <= 0) q.dead = true;
  }
  for (let i = quills.length - 1; i >= 0; i--) if (quills[i].dead) quills.splice(i, 1);
}

// ---------------------------------------------------------------------------------------------
// Fighting

// How much it hurts when it touches you this frame (a wolf's pounce bites harder).
export const beastDamage = (b) => (b.kind === 'wolf' && b.state === 'pounce' ? WOLF.pounceDamage : b.K.damage);

// It just hurt you: a wolf or a crawler backs off for a moment, so it doesn't sit on top of you.
export function beastHitPlayer(b) {
  if (b.kind === 'thornback') return;
  b.state = 'recover';
  b.stateT = b.kind === 'wolf' ? pick(WOLF.recover) : CRAWLER.recover;
}

// You hit it (sword or spell) from (fromX): returns 'killed', 'hurt', or null if it was just hit
// (one sword swing counts once). power: how many ordinary hits the blow counts as.
export function hitBeast(b, fromX, power = 1) {
  if (!b.alive || b.hitT > 0) return null;
  b.hitT = b.K.hitGuard;
  b.flashT = 0.15;
  b.hp -= power;
  if (b.hp <= 0) { b.alive = false; b.respawnT = b.K.respawn; return 'killed'; }
  if (b.kind === 'thornback') {
    // Too heavy to knock back; it turns on you and gets ready to shoot.
    if (b.state === 'walk') { b.state = 'aim'; b.stateT = THORNBACK.aim; }
    b.facing = sign(fromX - b.x, b.facing);
  } else {
    // Knocked back and stunned for a moment, then it's angry: it comes for you.
    b.vx = sign(b.x - fromX) * 200;
    b.vy = -180;
    b.onGround = false;
    b.knockT = 0.3;
    b.state = 'recover';
    b.stateT = 0.45;
    b.facing = sign(fromX - b.x, b.facing);
  }
  return 'hurt';
}

// ---------------------------------------------------------------------------------------------
// Drawing

export function drawBeasts(ctx, time) {
  for (const q of quills) if (onScreen(q.x, q.y, 30, 30)) drawQuill(ctx, q);
  for (const b of beasts) {
    if (!b.alive || !onScreen(b.x, b.y, 90, 120)) continue;
    if (b.kind === 'crawler') drawCrawler(ctx, b, time);
    else if (b.kind === 'wolf') drawWolf(ctx, b, time);
    else drawThornback(ctx, b, time);
    if (b.hp < b.K.hp && b.K.hp > 3) drawHealthBar(ctx, b);
  }
}

// A cave crawler: a low, pale, segmented shell with glowing spots, a fringe of little legs,
// pincers in front and two long feelers with glowing tips. Rattling, it shakes and its feelers flare.
function drawCrawler(ctx, b, time) {
  const f = b.facing, flash = b.flashT > 0;
  const rattling = b.state === 'rattle';
  const charging = b.state === 'charge';
  const x = b.x + (rattling ? Math.sin(time * 80) * 1.8 : 0), y = b.y;
  const legT = b.step * (charging ? 2.2 : 1.4);
  // Legs: six on the near side
  ctx.strokeStyle = '#6a7480'; ctx.lineWidth = 2; ctx.lineCap = 'round';
  for (let i = 0; i < 6; i++) {
    const lx = x + (i - 2.5) * 6 * f;
    const swing = Math.sin(legT + i * 1.3) * 3;
    ctx.beginPath(); ctx.moveTo(lx, y - 6); ctx.lineTo(lx + swing + 2 * f, y - 1); ctx.lineTo(lx + swing + 3 * f, y); ctx.stroke();
  }
  ctx.lineCap = 'butt';
  // Shell: four overlapping plates, back to front
  const low = charging ? 2 : 0;
  for (let i = 0; i < 4; i++) {
    const sx = x + (i - 1.8) * 8 * f, sy = y - 9 + low + Math.abs(i - 1.5) * 0.8;
    ctx.fillStyle = flash ? '#fff' : i % 2 ? '#aab6c2' : '#97a3b0';
    ctx.beginPath(); ctx.ellipse(sx, sy, 9, 8 - Math.abs(i - 1.5) * 0.8, 0, Math.PI, 0); ctx.fill();
    ctx.fillRect(sx - 9, sy - 0.5, 18, 4);
    ctx.strokeStyle = '#5e6874'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.ellipse(sx, sy, 9, 8 - Math.abs(i - 1.5) * 0.8, 0, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
  }
  // Glowing spots along the back
  const pulse = 0.55 + 0.45 * Math.sin(time * 3 + b.home);
  ctx.fillStyle = `rgba(120, 240, 255, ${rattling || charging ? 1 : pulse})`;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath(); ctx.arc(x + (i - 1.8) * 8 * f, y - 13 + low, 1.7, 0, Math.PI * 2); ctx.fill();
  }
  // Head with pincers
  const hx = x + 17 * f, hy = y - 7 + low;
  ctx.fillStyle = flash ? '#fff' : '#7c8794';
  ctx.beginPath(); ctx.ellipse(hx, hy, 6, 5, 0, 0, Math.PI * 2); ctx.fill();
  const bite = charging ? Math.abs(Math.sin(time * 30)) * 3 : 1;
  ctx.strokeStyle = '#d8dde4'; ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(hx + 4 * f, hy - 2); ctx.quadraticCurveTo(hx + 11 * f, hy - 3 - bite, hx + 10 * f, hy + 1);
  ctx.moveTo(hx + 4 * f, hy + 2); ctx.quadraticCurveTo(hx + 11 * f, hy + 4 + bite, hx + 10 * f, hy + 1);
  ctx.stroke();
  // Feelers, waving; raised and bright when it feels you
  const up = rattling || charging ? 1 : 0.4;
  ctx.strokeStyle = '#b8c2cc'; ctx.lineWidth = 1.2;
  for (const k of [0, 1]) {
    const wave = Math.sin(time * (rattling ? 25 : 4) + k * 2) * 3;
    const tx = hx + (16 + k * 4) * f, ty = hy - 10 * up - 6 - k * 3 + wave;
    ctx.beginPath(); ctx.moveTo(hx + 2 * f, hy - 3); ctx.quadraticCurveTo(hx + 8 * f, ty - 4, tx, ty); ctx.stroke();
    ctx.fillStyle = `rgba(150, 250, 255, ${rattling || charging ? 1 : 0.7})`;
    ctx.beginPath(); ctx.arc(tx, ty, rattling ? 2.8 : 1.8, 0, Math.PI * 2); ctx.fill();
  }
  if (rattling) {
    ctx.fillStyle = `rgba(120, 240, 255, ${0.25 + 0.2 * Math.sin(time * 40)})`;
    ctx.beginPath(); ctx.ellipse(x, y - 9, 28, 14, 0, 0, Math.PI * 2); ctx.fill();
  }
}

// A shadow wolf: lean and near-black, with a ragged ruff, pointed ears and glowing eyes (amber while
// it roams, red once it hunts). Howling it throws its head back; crouching it flattens; pouncing it
// stretches out with its jaws open.
function drawWolf(ctx, b, time) {
  const f = b.facing, flash = b.flashT > 0;
  const hunting = b.state !== 'walk' && b.state !== 'return';
  const crouch = b.state === 'crouch', air = b.state === 'pounce' || !b.onGround, howl = b.state === 'howl';
  const run = Math.abs(b.vx) > 20 && b.onGround;
  // The wolf itself is stamped from a picture of its pose (see sprites.js): a phone can't fill a
  // whole pack's worth of shapes every frame. Its running stride is rounded to one of STRIDES steps.
  const step = run ? Math.round(((b.step % TAU) + TAU) % TAU / TAU * STRIDES) % STRIDES : 0;
  const wag = hunting ? -6 : Math.round(Math.sin(time * 3) * 2);
  const pose = { f, flash, hunting, crouch, air, howl, run, step: (step / STRIDES) * TAU, wag };
  stamp(ctx, `wolf ${f} ${+flash}${+hunting}${+crouch}${+air}${+howl}${+run} ${step} ${wag}`, b.x, b.y, [-40, -48, 80, 52],
    (c) => drawWolfPose(c, pose));
  // Its eyes glow in the dark of the forest; brighter as it crouches to pounce
  const y = b.y + (crouch ? 5 : 0) + (run ? -Math.abs(Math.sin(pose.step)) * 2 : 0);
  const hx = b.x + (howl ? 14 : 18) * f, hy = y - (howl ? 27 : crouch ? 15 : 21);
  ctx.fillStyle = `rgba(255, ${hunting ? 60 : 170}, 40, ${crouch ? 0.45 + 0.25 * Math.sin(time * 40) : 0.18})`;
  ctx.beginPath(); ctx.arc(hx + 4 * f, hy - 2, crouch ? 9 : 6, 0, Math.PI * 2); ctx.fill();
  if (howl) { // rings of sound
    const k = (time * 2.5) % 1;
    ctx.strokeStyle = `rgba(220, 220, 255, ${0.5 * (1 - k)})`; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(hx + 8 * f, hy - 10, 8 + k * 26, -Math.PI * 0.9, -Math.PI * 0.1); ctx.stroke();
  }
}
const TAU = Math.PI * 2, STRIDES = 8;

// One wolf pose, standing at (0, 0).
function drawWolfPose(ctx, { f, flash, hunting, crouch, air, howl, run, step, wag }) {
  const x = 0, y = (crouch ? 5 : 0) + (run ? -Math.abs(Math.sin(step)) * 2 : 0);
  const body = flash ? '#fff' : '#23232e', dark = flash ? '#ddd' : '#15151c';
  // Legs: four, swinging while it runs, tucked or stretched in the air
  ctx.strokeStyle = dark; ctx.lineWidth = 4; ctx.lineCap = 'round';
  const legs = [[-11, 0], [-6, 2], [8, 1], [12, 3]];
  for (const [lx, ph] of legs) {
    let ex = 0, ey = crouch ? 6 : 12;
    if (run) { ex = Math.sin(step * 1.6 + ph) * 6; ey = 12 - Math.max(0, Math.cos(step * 1.6 + ph)) * 3; }
    if (air) { ex = (lx > 0 ? 9 : -9); ey = 9; }
    ctx.beginPath(); ctx.moveTo(x + lx * f, -12 + (crouch ? 5 : 0)); ctx.lineTo(x + (lx + ex) * f, y - 12 + ey); ctx.stroke();
  }
  ctx.lineCap = 'butt';
  // Tail
  ctx.strokeStyle = body; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x - 15 * f, y - 16); ctx.quadraticCurveTo(x - 26 * f, y - 18 + wag, x - 30 * f, y - 10 + wag * 0.5); ctx.stroke();
  ctx.lineCap = 'butt';
  // Body, with a ragged ruff over the shoulders
  ctx.fillStyle = body;
  ctx.beginPath(); ctx.ellipse(x, y - 15, air ? 20 : 17, crouch ? 6 : 8, air ? -0.15 * f : 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x + 2 * f, y - 22); ctx.lineTo(x + 6 * f, y - 27); ctx.lineTo(x + 9 * f, y - 22); ctx.lineTo(x + 12 * f, y - 26);
  ctx.lineTo(x + 15 * f, y - 19); ctx.lineTo(x + 8 * f, y - 9); ctx.closePath(); ctx.fill();
  // Head: thrown back to howl, low and forward otherwise
  const hx = x + (howl ? 14 : 18) * f, hy = y - (howl ? 27 : crouch ? 15 : 21);
  const tilt = howl ? -1.0 : air ? -0.2 : crouch ? 0.15 : 0;
  ctx.save();
  ctx.translate(hx, hy); ctx.scale(f, 1); ctx.rotate(tilt);
  ctx.fillStyle = body;
  ctx.beginPath(); ctx.ellipse(0, 0, 8, 6.5, 0, 0, Math.PI * 2); ctx.fill();
  // Snout and jaw (open when it howls or pounces)
  const open = howl || air ? 3.5 : crouch ? 1 : 0;
  ctx.beginPath(); ctx.moveTo(4, -3); ctx.lineTo(15, -1); ctx.lineTo(15, 1); ctx.lineTo(5, 3); ctx.fill();
  ctx.fillStyle = dark;
  ctx.beginPath(); ctx.moveTo(5, 3); ctx.lineTo(13, 2 + open); ctx.lineTo(5, 5); ctx.fill();
  if (open > 1) { ctx.fillStyle = '#e8e4dc'; ctx.fillRect(9, 1, 1.5, 2); ctx.fillRect(12, 1, 1.5, 2); }
  // Ears
  ctx.fillStyle = body;
  ctx.beginPath(); ctx.moveTo(-5, -4); ctx.lineTo(-3, -13); ctx.lineTo(1, -5); ctx.fill();
  ctx.beginPath(); ctx.moveTo(0, -5); ctx.lineTo(3, -13); ctx.lineTo(5, -4); ctx.fill();
  // Eye
  ctx.fillStyle = hunting ? '#ff3a24' : '#ffb43a';
  ctx.beginPath(); ctx.ellipse(4, -2, 2.2, 1.5, -0.2, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

// A thornback: a huge, low, armoured beast, sand-brown with dark bands, a back covered in long red
// quills, stubby legs and a heavy horned head. Aiming, its quills rise and their tips glow.
function drawThornback(ctx, b, time) {
  const f = b.facing, flash = b.flashT > 0;
  const aiming = b.state === 'aim' || b.state === 'bristle';
  const charge = aiming ? 1 - Math.max(0, b.stateT) / (b.state === 'aim' ? THORNBACK.aim : THORNBACK.bristle) : 0;
  const shake = b.state === 'bristle' ? Math.sin(time * 70) * 2 : 0;
  const x = b.x + shake, y = b.y;
  const aware = b.state !== 'walk';
  // Legs
  ctx.fillStyle = flash ? '#fff' : '#5e4630';
  const walk = Math.sin(b.step) * 3;
  for (const [lx, s] of [[-22, 1], [-10, -1], [10, 1], [22, -1]]) ctx.fillRect(x + lx * f - 5 + walk * s, y - 12, 10, 12);
  // Quills: a fan of long spikes over the back, raised as it aims
  const n = 13;
  for (let i = 0; i < n; i++) {
    const k = i / (n - 1);
    const bx = x + (k - 0.5) * 50 * f, by = y - 26 - Math.sin(k * Math.PI) * 12;
    const lean = (0.5 - k) * 1.1 * f - f * 0.35 * (1 - charge);
    const len = 16 + Math.sin(k * Math.PI) * 10 + charge * 8 + (i % 2) * 4;
    const a = -Math.PI / 2 - lean;
    const tx = bx + Math.cos(a) * len, ty = by + Math.sin(a) * len;
    ctx.strokeStyle = flash ? '#fff' : '#6e1a14'; ctx.lineWidth = 3.2;
    ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(tx, ty); ctx.stroke();
    ctx.strokeStyle = aiming ? `rgba(255, ${150 + 100 * charge}, 60, ${0.6 + 0.4 * charge})` : '#e8d0a8'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(bx + (tx - bx) * 0.7, by + (ty - by) * 0.7); ctx.lineTo(tx, ty); ctx.stroke();
    if (aiming && charge > 0.3) {
      ctx.fillStyle = `rgba(255, 190, 80, ${0.35 * charge})`;
      ctx.beginPath(); ctx.arc(tx, ty, 4 + charge * 3, 0, Math.PI * 2); ctx.fill();
    }
  }
  // Body: a heavy armoured dome with bands
  ctx.fillStyle = flash ? '#fff' : '#9a7650';
  ctx.beginPath(); ctx.ellipse(x, y - 18, 33, 18, 0, Math.PI, 0); ctx.fill();
  ctx.fillRect(x - 33, y - 18.5, 66, 7);
  ctx.strokeStyle = '#6a4e32'; ctx.lineWidth = 2;
  for (const k of [-0.55, -0.15, 0.25, 0.6]) {
    ctx.beginPath(); ctx.moveTo(x + k * 33, y - 12); ctx.quadraticCurveTo(x + k * 28, y - 30, x + k * 20, y - 34); ctx.stroke();
  }
  ctx.fillStyle = flash ? '#eee' : '#c8a878'; // pale belly edge
  ctx.fillRect(x - 31, y - 13, 62, 3);
  // Head: low and heavy, with a horn on the snout
  const hx = x + 34 * f, hy = y - 14;
  ctx.fillStyle = flash ? '#fff' : '#86643f';
  ctx.beginPath(); ctx.ellipse(hx, hy, 12, 9, 0.15 * f, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e8dcc0';
  ctx.beginPath(); ctx.moveTo(hx + 6 * f, hy - 5); ctx.lineTo(hx + 16 * f, hy - 15); ctx.lineTo(hx + 11 * f, hy - 3); ctx.fill();
  ctx.fillStyle = aware ? '#ff4a2a' : '#ffd23a';
  ctx.beginPath(); ctx.arc(hx + 3 * f, hy - 3, 2.4, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#3a2614'; // brow
  ctx.fillRect(hx - 2 + (f < 0 ? -5 : 0), hy - 7, 9, 2);
}

// A quill in flight: a dark red spike pointing the way it flies, with a pale glowing tip.
function drawQuill(ctx, q) {
  const s = Math.hypot(q.vx, q.vy) || 1, ux = q.vx / s, uy = q.vy / s;
  ctx.strokeStyle = 'rgba(255, 170, 80, 0.35)'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(q.x - ux * 16, q.y - uy * 16); ctx.lineTo(q.x, q.y); ctx.stroke();
  ctx.strokeStyle = '#7a1e16'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(q.x - ux * 13, q.y - uy * 13); ctx.lineTo(q.x + ux * 2, q.y + uy * 2); ctx.stroke();
  ctx.strokeStyle = '#ffe0a0'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(q.x - ux * 2, q.y - uy * 2); ctx.lineTo(q.x + ux * 5, q.y + uy * 5); ctx.stroke();
}

function drawHealthBar(ctx, b) {
  const w = 50, h = 5, x = b.x - w / 2, y = b.y - b.h - 34;
  ctx.fillStyle = 'rgba(10, 10, 20, 0.75)';
  ctx.fillRect(x - 1, y - 1, w + 2, h + 2);
  ctx.fillStyle = '#5a1414';
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = '#e0402a';
  ctx.fillRect(x, y, w * (b.hp / b.K.hp), h);
}
