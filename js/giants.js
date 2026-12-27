// Giants: huge brutes that guard a stretch of ground and block the way.
// They walk back and forth on their patch and come after you when you come near. Shoot one
// from afar and it charges, faster than you can run. Get far enough away and it walks home,
// shrugging off hits and healing fully. Up close they swing their club: a slow wind-up (your warning), then a smash that reaches
// in front of them and high above their heads. One hit from a giant (club or body) takes
// all your health. Their health bar is so long that beating one is nearly hopeless, and
// they slowly heal when left alone. Laid out in the level data as `giants`:
// [column, ground row, how far they patrol each way in tiles]. Numbers are in GIANT in config.js.
import { TILE } from './level.js';
import { moveAndCollide, boxOf } from './physics.js';
import { GIANT } from './config.js';
import { burst } from './effects.js';
import { onScreen } from './view.js';
import { isTamed } from './tamed.js';

// Each map keeps its own giants (and their wounds) while you're away.
export let giants = [];
const giantsByMap = new Map();

export function setupGiants(mapId, level) {
  if (!giantsByMap.has(mapId)) {
    giantsByMap.set(mapId, (level.giants ?? []).map(([c, r, patrol], i) => ({
      home: c * TILE, homeY: r * TILE, range: patrol * TILE,
      x: c * TILE, y: r * TILE, w: GIANT.w, h: GIANT.h, vx: 0, vy: 0, onGround: false,
      facing: i % 2 ? 1 : -1,
      hp: GIANT.hp, alive: true, respawnT: 0,
      state: 'walk', stateT: 0, // walk -> windup -> smash -> recover -> walk
      hitT: 0, flashT: 0, calmT: 0, step: Math.random() * 6,
    })));
  }
  giants = giantsByMap.get(mapId);
}

// Giants in maps you're not in only count down their return.
export function updateGiantRespawns(dt, mapId, isHidden) {
  for (const [id, list] of giantsByMap) {
    for (const g of list) {
      if (g.alive) continue;
      g.respawnT -= dt;
      if (g.respawnT <= 0 && (id !== mapId || isHidden(g))) {
        Object.assign(g, { alive: true, hp: GIANT.hp, x: g.home, vx: 0, vy: 0, state: 'walk' });
      }
    }
  }
}

// target: the player's box, or null when there's nobody to fight.
// States: walk (pacing its patch) -> chase (you came near or hit it) -> windup -> smash -> recover.
// Shot from a distance, it charges at you faster than you can run. If you get far enough away,
// it walks home, shrugging off any hits and healing fully on the way.
let target = null;
export function updateGiants(dt, tgt) {
  target = tgt;
  for (const g of giants) {
    if (!g.alive || isTamed(g)) continue; // taming.js moves a tamed one
    g.hitT -= dt; g.flashT -= dt; g.stateT -= dt; g.calmT -= dt;
    if (g.state === 'return') g.hp = Math.min(GIANT.hp, g.hp + GIANT.returnHeal * dt);
    else if (g.calmT <= 0) g.hp = Math.min(GIANT.hp, g.hp + GIANT.regen * dt); // heals when left alone
    const dx = target ? target.x + target.w / 2 - g.x : 0;
    const sees = target && Math.abs(dx) < GIANT.sightRange && target.y + target.h > g.y - GIANT.sightUp;
    const fromHome = g.x - g.home;
    const lost = !target || Math.abs(dx) > GIANT.loseRange || Math.abs(fromHome) > GIANT.leash;
    const inReach = target && Math.abs(dx) < GIANT.reach + 10 && target.y + target.h > g.y - GIANT.smashHeight;
    let speed = 0;
    if (g.state === 'walk') {
      speed = GIANT.walkSpeed;
      if (Math.abs(fromHome) > g.range && Math.sign(fromHome) === g.facing) g.facing = -g.facing;
      if (sees) g.state = 'chase';
    } else if (g.state === 'chase' || g.state === 'charge') {
      if (g.state === 'charge' && g.stateT <= 0) g.state = 'chase';
      if (lost && g.state === 'chase') g.state = 'return';
      else if (inReach) { g.state = 'windup'; g.stateT = GIANT.windup; }
      else {
        g.facing = dx > 0 ? 1 : -1;
        speed = g.state === 'charge' ? GIANT.chargeSpeed : GIANT.chaseSpeed;
        if (Math.abs(dx) < GIANT.reach * 0.6) speed = 0; // you're right above it: wait for you
      }
    } else if (g.state === 'return') {
      g.facing = fromHome > 0 ? -1 : 1;
      speed = GIANT.returnSpeed;
      if (Math.abs(fromHome) < 8) g.state = 'walk';
      else if (sees && Math.abs(fromHome) < GIANT.leash * 0.6) g.state = 'chase';
    } else if (g.state === 'windup' && g.stateT <= 0) {
      g.state = 'smash'; g.stateT = GIANT.smashTime; g.smashed = false;
      burst(g.x + g.facing * GIANT.reach * 0.8, g.y - 4, '#a08a6a', 14); // dust where the club lands
    } else if (g.state === 'smash' && g.stateT <= 0) {
      g.state = 'recover'; g.stateT = GIANT.recover;
    } else if (g.state === 'recover' && g.stateT <= 0) {
      g.state = target ? 'chase' : 'return';
    }
    g.vx = g.facing * speed;
    g.vy += GIANT.gravity * dt;
    const wasX = g.x;
    moveAndCollide(g, dt);
    if (speed > 0 && Math.abs(g.x - wasX) < speed * dt * 0.5 && g.state === 'walk') g.facing = -g.facing; // bumped a wall
    if (speed > 0) g.step += dt * speed * 0.08;
  }
}

// Where a giant hurts you this frame: its body always, and its club while it smashes.
export function giantHitBoxes(g) {
  const body = boxOf(g);
  if (g.state !== 'smash') return [body];
  const front = g.facing > 0 ? g.x : g.x - GIANT.reach;
  return [body, { x: front, y: g.y - GIANT.smashHeight, w: GIANT.reach, h: GIANT.smashHeight }];
}

// The player hit a giant. Returns 'killed', 'hurt', or null if it can't be hit yet (one swing = one hit).
// Returns 'blocked' when it's walking home: then it shrugs hits off.
export function hitGiant(g, power = 1) { // power: how many ordinary hits this blow counts as
  if (!g.alive || g.hitT > 0) return null;
  g.hitT = GIANT.hitGuard;
  if (g.state === 'return') return 'blocked';
  g.flashT = 0.12;
  g.calmT = GIANT.calmTime;
  // Hit from out of its reach (a fireball from afar): it charges at you.
  const far = target && Math.abs(target.x + target.w / 2 - g.x) > GIANT.reach * 1.5;
  if (far && (g.state === 'walk' || g.state === 'chase' || g.state === 'charge')) { g.state = 'charge'; g.stateT = GIANT.chargeTime; }
  else if (g.state === 'walk') g.state = 'chase';
  g.hp -= power;
  if (g.hp > 0) return 'hurt';
  g.alive = false;
  g.respawnT = GIANT.respawnTime;
  return 'killed';
}

export function drawGiants(ctx, cam, viewW, time) {
  for (const g of giants) {
    if (!g.alive || !onScreen(g.x, g.y, 120)) continue;
    drawGiant(ctx, g, time);
    drawHealthBar(ctx, g);
  }
}

const SKIN = '#7d8c9c', SKIN_DARK = '#5a6676', FUR = '#6a4a30', FUR_DARK = '#4a321f';

function drawGiant(ctx, g, time) {
  const { x, y, facing: f } = g;
  const flash = g.flashT > 0;
  const swing = Math.sin(g.step) * 6; // legs while walking
  const breathe = Math.sin(time * 2) * 1.5;
  // Legs
  ctx.fillStyle = flash ? '#fff' : SKIN_DARK;
  ctx.fillRect(x - 20 + swing * 0.5, y - 38, 15, 38);
  ctx.fillRect(x + 5 - swing * 0.5, y - 38, 15, 38);
  ctx.fillStyle = FUR_DARK; // feet wraps
  ctx.fillRect(x - 23 + swing * 0.5, y - 8, 20, 8);
  ctx.fillRect(x + 3 - swing * 0.5, y - 8, 20, 8);
  // Body
  const top = y - g.h + breathe;
  ctx.fillStyle = flash ? '#fff' : SKIN;
  ctx.beginPath();
  ctx.ellipse(x, y - 68 + breathe * 0.5, 32, 38, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = FUR; // fur loincloth and a pelt over one shoulder
  ctx.fillRect(x - 30, y - 50, 60, 16);
  ctx.beginPath(); ctx.moveTo(x - 30, y - 34); ctx.lineTo(x - 22, y - 26); ctx.lineTo(x - 12, y - 34);
  ctx.lineTo(x - 2, y - 25); ctx.lineTo(x + 8, y - 34); ctx.lineTo(x + 18, y - 26); ctx.lineTo(x + 30, y - 34); ctx.fill();
  ctx.beginPath(); ctx.moveTo(x - 28 * f, y - 90); ctx.lineTo(x + 6 * f, y - 104); ctx.lineTo(x + 26 * f, y - 52); ctx.lineTo(x + 10 * f, y - 52); ctx.fill();
  // Head: small, low between the shoulders, with tusks and one deep-set eye
  const hx = x + 6 * f, hy = top + 18;
  ctx.fillStyle = flash ? '#fff' : SKIN;
  ctx.beginPath(); ctx.arc(hx, hy, 15, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = SKIN_DARK; // heavy brow
  ctx.fillRect(hx - 13, hy - 7, 26, 5);
  ctx.fillStyle = g.state === 'walk' || g.state === 'return' ? '#ffd23a' : '#ff5a3a';
  ctx.beginPath(); ctx.arc(hx + 4 * f, hy - 1, 3.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#efe6cc'; // tusks
  ctx.beginPath(); ctx.moveTo(hx - 6, hy + 8); ctx.lineTo(hx - 4, hy + 1); ctx.lineTo(hx - 2, hy + 8); ctx.fill();
  ctx.beginPath(); ctx.moveTo(hx + 6, hy + 8); ctx.lineTo(hx + 8, hy + 1); ctx.lineTo(hx + 10, hy + 8); ctx.fill();
  // Club arm: hangs down while walking, raised high behind the head in the wind-up,
  // and slammed down in front in the smash.
  // Club direction: 0 points straight down, PI/2 straight ahead, PI straight up.
  const UP = Math.PI * 1.15, DOWN = Math.PI * 0.4;
  let angle = 0.3 + Math.sin(g.step) * 0.1;
  if (g.state === 'windup') angle = 0.3 + (UP - 0.3) * Math.min(1, 1 - g.stateT / GIANT.windup);
  else if (g.state === 'smash') angle = UP + (DOWN - UP) * Math.min(1, 1 - g.stateT / GIANT.smashTime);
  else if (g.state === 'recover') angle = DOWN;
  const sx = x + 22 * f, sy = y - 92 + breathe; // shoulder
  const dirX = Math.sin(angle) * f, dirY = Math.cos(angle);
  ctx.strokeStyle = flash ? '#fff' : SKIN;
  ctx.lineWidth = 12; ctx.lineCap = 'round';
  const hand = { x: sx + dirX * 34, y: sy + dirY * 34 };
  ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(hand.x, hand.y); ctx.stroke();
  // The club: a tree trunk with knots
  ctx.strokeStyle = '#5a3a22'; ctx.lineWidth = 9;
  const end = { x: hand.x + dirX * 50, y: hand.y + dirY * 50 };
  ctx.beginPath(); ctx.moveTo(hand.x - dirX * 6, hand.y - dirY * 6); ctx.lineTo(end.x, end.y); ctx.stroke();
  ctx.fillStyle = '#4a2f1c';
  ctx.beginPath(); ctx.arc(end.x, end.y, 9, 0, Math.PI * 2); ctx.fill();
  ctx.lineCap = 'butt';
  // Other arm, hanging
  ctx.strokeStyle = flash ? '#fff' : SKIN_DARK;
  ctx.lineWidth = 11;
  ctx.beginPath(); ctx.moveTo(x - 24 * f, y - 90 + breathe); ctx.lineTo(x - 30 * f, y - 56); ctx.stroke();
}

// A long health bar over the giant's head: one hit barely dents it.
function drawHealthBar(ctx, g) {
  const w = 110, h = 7, x = g.x - w / 2, y = g.y - g.h - 26;
  ctx.fillStyle = 'rgba(10, 10, 20, 0.75)';
  ctx.fillRect(x - 2, y - 2, w + 4, h + 4);
  ctx.fillStyle = '#5a1414';
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = '#e0402a';
  ctx.fillRect(x, y, w * (g.hp / GIANT.hp), h);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.25)';
  ctx.fillRect(x, y, w * (g.hp / GIANT.hp), 2);
}
