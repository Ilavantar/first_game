// Every kind of enemy in one list, for spells that seek them out (Thunderbolt, Thorn swarm, Tornado),
// and what those spells do to them: freezing (Deep freeze) and sweeping up (Tornado).
import { isSolid } from './level.js';
import { FREEZE } from './config.js';
import { beasts } from './beasts.js';
import { drakes } from './drakes.js';
import { sharks } from './sharks.js';
import { giants } from './giants.js';
import { monsters } from './seaMonsters.js';
import { skyFoes } from './skyFoes.js';
import { onScreen } from './view.js';

let flyers = []; // this map's bats, hunters and spitters (main.js keeps them)
export function setFoes(enemies) { flyers = enemies; }

const round = (kind) => (e) => ({ e, kind, x: e.x, y: e.y, r: e.r });
const walker = (kind) => (e) => ({ e, kind, x: e.x, y: e.y - e.h / 2, r: Math.max(e.w, e.h) / 2 });

// Living enemies within `range` of (x, y), nearest first: { e, kind, x, y (its middle), r, d }.
// inSight: only those with no rock on the straight line between.
export function foesNear(x, y, range, inSight = false) {
  const out = [];
  const add = (list, as) => {
    for (const e of list) {
      if (!e.alive || e.buried || Math.abs(e.x - x) > range + 100) continue;
      const o = as(e);
      o.d = Math.hypot(o.x - x, o.y - y);
      if (o.d < range + o.r && (!inSight || clear(x, y, o.x, o.y))) out.push(o);
    }
  };
  add(flyers, round('flyer'));
  add(drakes, round('drake'));
  add(sharks, round('shark'));
  add(beasts, walker('beast'));
  add(giants, walker('giant'));
  add(monsters, round('monster'));
  add(skyFoes, round('skyFoe'));
  return out.sort((a, b) => a.d - b.d);
}

function clear(ax, ay, bx, by) {
  const n = Math.ceil(Math.hypot(bx - ax, by - ay) / 14);
  for (let i = 1; i < n; i++) if (isSolid(ax + ((bx - ax) * i) / n, ay + ((by - ay) * i) / n)) return false;
  return true;
}

// ---- Deep freeze: a frozen enemy hangs still in a block of ice and can't hurt you (main.js skips it) ----

const frozen = new Map(); // enemy -> its entry from foesNear (for its size)
export const thawed = (e) => !(e.frozenT > 0);

export function freeze(o) {
  if (o.kind === 'giant' || o.e.K?.huge) return; // too big
  o.e.frozenT = FREEZE.time;
  frozen.set(o.e, o);
}

export function thawAll() {
  for (const e of frozen.keys()) e.frozenT = 0;
  frozen.clear();
}

export function updateFrozen(dt) {
  for (const e of frozen.keys()) {
    e.frozenT -= dt;
    e.hitT -= dt; e.flashT -= dt; // its own update, which counts these down, is skipped
    if (!e.alive) e.frozenT = 0;
    if (e.frozenT <= 0) frozen.delete(e);
  }
}

// How hard a blow lands: frozen enemies are brittle (but the cold itself doesn't shatter them).
export const brittle = (e, power) => (thawed(e) ? power : power * FREEZE.brittle);
export const blow = (e, f) => (f.kind === 'frost' ? f.power : brittle(e, f.power));

export function drawFrozen(ctx, time) {
  for (const [e, o] of frozen) {
    if (!e.alive || !onScreen(o.x, o.y, 80, 80)) continue;
    const w = (e.w ? e.w / 2 : o.r) + 9, h = (e.h ? e.h / 2 : o.r) + 9;
    const shake = e.frozenT < 1 ? Math.sin(time * 60) * 1.5 : 0; // about to break free
    ctx.save();
    ctx.translate(e.x + shake, e.h ? e.y - e.h / 2 : e.y);
    ctx.beginPath(); // a rough-cut block of ice
    ctx.moveTo(-w, -h * 0.5); ctx.lineTo(-w * 0.55, -h); ctx.lineTo(w * 0.6, -h * 0.95); ctx.lineTo(w, -h * 0.4);
    ctx.lineTo(w * 0.95, h * 0.6); ctx.lineTo(w * 0.5, h); ctx.lineTo(-w * 0.6, h * 0.95); ctx.lineTo(-w, h * 0.45);
    ctx.closePath();
    ctx.fillStyle = 'rgba(150, 220, 255, 0.5)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(235, 250, 255, 0.95)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.beginPath(); // glints
    ctx.moveTo(-w * 0.7, -h * 0.3); ctx.lineTo(-w * 0.35, -h * 0.7);
    ctx.moveTo(-w * 0.65, h * 0.1); ctx.lineTo(-w * 0.05, -h * 0.65);
    ctx.stroke();
    ctx.restore();
  }
}

// ---- Tornado: whirls what's near its eye (x, y) round and round, too dizzy to attack ----

export function sweepUp(x, y, range, speed, t) {
  foesNear(x, y, range).forEach(({ e, kind, d, ...o }, i) => {
    if (kind === 'giant' || kind === 'shark' || kind === 'monster' || e.kind === 'thornback' || e.kind === 'worm' || e.kind === 'sentinel' || e.kind === 'amberhide' || !thawed(e)) return; // too heavy, or out of its reach
    if (kind === 'flyer' && e.kind === 'bat') return; // bats only ever circle their spot
    const a = t * 6 + i * 2.1, dx = x + Math.cos(a) * 34 - o.x, dy = y + Math.sin(a) * 40 - o.y;
    const n = Math.hypot(dx, dy) || 1, k = Math.min(1, n / 30) * speed;
    e.vx = (dx / n) * k; e.vy = (dy / n) * k;
    if (kind === 'drake') { e.state = 'stunned'; e.stateT = 0.3; }
    else {
      e.state = 'recover'; e.stateT = 0.4;
      if (kind === 'beast') { e.knockT = 0.2; e.onGround = false; }
    }
  });
}
