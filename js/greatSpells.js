// The schools' great spells, two for each, cast as a human (numbers in config.js; the spells
// themselves are in spells/). They live in the same list as every other projectile (projectiles.js),
// so main.js checks their hits the same way. This file holds how they move and what they look like.
//   comet, meteor, fireRain: fly like any shot, then explode where they end (`blast`)
//   bramble:        one clump of giant thorns, standing for a while
//   seeker:         a thorn that hunts an enemy down
//   tidal, tornado: roll along the ground, up and down its steps
//   frost:          a growing ring that freezes what it reaches
//   bolt:           a stroke of lightning
import { TILE, isSolid, waterAt } from './level.js';
import { COMET, METEOR, BRAMBLE, SWARM, TIDAL, FREEZE, THUNDER, TORNADO, FIRE_RAIN } from './config.js';
import { spawnFireball } from './projectiles.js';
import { inkShots } from './seaMonsters.js';
import { foesNear, freeze, sweepUp } from './foes.js';
import { enemyShots } from './enemies.js';
import { quills } from './beasts.js';
import { drakeFire } from './drakes.js';
import { burst } from './effects.js';

const ever = { pierce: Infinity, range: Infinity, speed: 0, great: true, patient: true }; // strikes all it touches
export const GREAT_KINDS = {
  comet: { ...COMET, pierce: 0, inWater: false, patient: true },
  meteor: { ...METEOR, range: 1200, pierce: 0, inWater: false, patient: true },
  fireRain: { ...FIRE_RAIN, range: 1200, pierce: 0, inWater: false, patient: true },
  explosion: { ...ever, radius: 20, life: 0.35 },
  bramble: { ...ever, ...BRAMBLE, radius: 18 },
  seeker: { ...SWARM, pierce: 0, great: true, patient: true },
  tidal: { ...ever, ...TIDAL, radius: TIDAL.height / 2 },
  frost: { ...ever, ...FREEZE, range: Infinity, radius: 10, life: FREEZE.spread },
  bolt: { ...ever, ...THUNDER, range: Infinity },
  tornado: { ...ever, ...TORNADO },
};

// ---- Finding the way ----

// The highest open spot above (x, y), up to `height` up: under a cave's roof, if there is one.
export function skyOver(x, y, height) {
  let up = 0;
  while (isSolid(x, y - up) && up < height) up += 8; // inside a hill: come out on top first
  while (up < height && !isSolid(x, y - up - 24)) up += 8;
  return y - up;
}

// The top of the ground at x, if it's within 2 blocks above or below `foot`, else null.
export function groundNear(x, foot) {
  let y = foot;
  for (let i = 0; i < 3 && isSolid(x, y - 4); i++) y -= TILE;
  if (isSolid(x, y - 4)) return null;
  for (let i = 0; i < 3; i++) if (isSolid(x, y + i * TILE + 4)) return Math.floor((y + i * TILE + 4) / TILE) * TILE;
  return null;
}

// Move along the ground: up ledges no higher than `step`, down any drop, and level through or over
// water. f.foot is where it touches the ground. Returns false when a wall stops it.
function roll(f, dt, step, fall) {
  const x = f.x + f.dir * f.speed * dt;
  let foot = f.foot;
  while (isSolid(x, foot - 4)) {
    foot = Math.floor((foot - 4) / TILE) * TILE;
    if (f.foot - foot > step) return false;
  }
  if (!isSolid(x, foot + 2) && !waterAt(x, foot)) {
    foot += fall * dt;
    if (isSolid(x, foot)) foot = Math.floor(foot / TILE) * TILE;
  }
  f.x = x; f.foot = foot;
  f.dist += f.speed * dt;
  return true;
}

// How much room there is above (x, foot), up to `most`.
function headroom(x, foot, most) {
  let h = 16;
  while (h < most && !isSolid(x, foot - h - 8)) h += 8;
  return Math.min(h, most);
}

// ---- Moving ----

export function updateGreat(f, dt) {
  f.t += dt;
  if (f.t > f.life || f.dist > f.range) { f.dead = true; return; }
  if (f.hitEvery) { // strikes again and again
    const beat = Math.floor(f.t / f.hitEvery);
    if (beat !== f.beat) { f.beat = beat; f.hits.clear(); }
  }
  if (f.kind === 'explosion') f.r = f.reach * Math.min(1, 0.4 + f.t * 6);
  else if (f.kind === 'bramble') {
    const h = BRAMBLE.height * grown(f);
    f.hw = 4; f.hh = Math.max(0, h / 2 - f.r);
    f.y = f.foot - h / 2;
  } else if (f.kind === 'seeker') seek(f, dt);
  else if (f.kind === 'tidal') {
    if (!roll(f, dt, TIDAL.step, 520)) { f.dead = true; burst(f.x, f.foot - f.r, '#cfeeff', 30); return; }
    f.r = headroom(f.x, f.foot, TIDAL.height) / 2 * Math.min(1, 0.4 + f.t * 4);
    f.y = f.foot - f.r;
  } else if (f.kind === 'tornado') {
    if (!roll(f, dt, TORNADO.step, 220)) f.dir = f.ux = -f.dir; // turns back at a wall
    f.tall = headroom(f.x, f.foot, TORNADO.height) * Math.min(1, 0.3 + f.t * 2);
    f.hh = Math.max(0, f.tall / 2 - f.r);
    f.y = f.foot - f.tall / 2;
    sweepUp(f.x, f.y, TORNADO.pullRange, TORNADO.pull, f.t);
  } else if (f.kind === 'frost') {
    f.r = 10 + FREEZE.range * Math.min(1, f.t / FREEZE.spread);
    for (const o of foesNear(f.x, f.y, f.r)) {
      if (f.froze?.has(o.e)) continue;
      (f.froze ??= new Set()).add(o.e);
      freeze(o);
    }
  }
  if (f.kind === 'bramble' || f.kind === 'tidal' || f.kind === 'tornado' || f.kind === 'frost') stopShots(f);
}

// How far up a clump of bramble stands (0 to 1): it shoots up, then withers at the end.
const grown = (f) => Math.max(0.05, Math.min(1, f.t / BRAMBLE.grow, (BRAMBLE.life - f.t) / 0.5));

// Enemies' quills, globs and fire can't get through.
function stopShots(f) {
  for (const list of [enemyShots, quills, drakeFire, inkShots]) {
    for (const b of list) {
      const dx = Math.max(0, Math.abs(b.x - f.x) - f.hw), dy = Math.max(0, Math.abs(b.y - f.y) - f.hh);
      if (!b.dead && dx * dx + dy * dy < (f.r + b.r) ** 2) { b.dead = true; burst(b.x, b.y, '#e8f0e0', 5); }
    }
  }
}

// A thorn of the swarm: it fans out, then turns after an enemy, picking the one the fewest others are after.
const chased = new WeakMap(); // enemy -> how many thorns have gone after it lately
function seek(f, dt) {
  f.lookT = (f.lookT ?? SWARM.wait) - dt;
  if (f.lookT <= 0) {
    f.lookT = 0.2;
    if (!f.prey?.alive) {
      const near = foesNear(f.x, f.y, SWARM.sight, true).filter((o) => !waterAt(o.x, o.y));
      const score = (o) => o.d + (chased.get(o.e) ?? 0) * 90;
      f.prey = near.sort((a, b) => score(a) - score(b))[0]?.e ?? null;
      if (f.prey) { const e = f.prey; chased.set(e, (chased.get(e) ?? 0) + 1); }
    }
  }
  const e = f.prey;
  if (e?.alive) {
    const a = Math.atan2(f.uy, f.ux);
    let diff = Math.atan2((e.h ? e.y - e.h / 2 : e.y) - f.y, e.x - f.x) - a;
    diff = Math.atan2(Math.sin(diff), Math.cos(diff));
    const b = a + Math.max(-SWARM.turn * dt, Math.min(SWARM.turn * dt, diff));
    f.ux = Math.cos(b); f.uy = Math.sin(b);
    f.dir = Math.sign(f.ux) || f.dir;
  }
  f.x += f.ux * f.speed * dt; f.y += f.uy * f.speed * dt;
  f.dist += f.speed * dt;
  if (isSolid(f.x, f.y) || waterAt(f.x, f.y)) f.dead = true;
}

// A comet or meteor has struck something: whatever it hit has had its share, the blast is for the rest.
export function explode(f) {
  const b = spawnFireball(f.x, f.y, f.dir, 'explosion');
  b.reach = f.blast; b.power = f.power; b.hits = new Set(f.hits);
  if (f.kind === 'fireRain') { burst(f.x, f.y, '#ffb050', 5); return; } // so many of them: fewer sparks each
  burst(f.x, f.y, '#ff8a3a', 16);
  burst(f.x, f.y, '#ffe08a', 8);
}

// ---- Drawing ----

const disc = (ctx, x, y, r, color) => { ctx.fillStyle = color; ctx.beginPath(); ctx.arc(x, y, Math.max(0, r), 0, Math.PI * 2); ctx.fill(); };

export function drawGreat(ctx, f) {
  if (f.kind === 'comet' || f.kind === 'meteor') drawComet(ctx, f);
  else if (f.kind === 'fireRain') drawFireDrop(ctx, f);
  else if (f.kind === 'explosion') drawExplosion(ctx, f);
  else if (f.kind === 'bramble') drawBramble(ctx, f);
  else if (f.kind === 'seeker') drawSeeker(ctx, f);
  else if (f.kind === 'tornado') drawTornado(ctx, f);
  else if (f.kind === 'bolt' && !f.deep) drawBolt(ctx, f);
}

// Water's great spells glow, so they're drawn over the water and the dark of the deep.
export function drawGreatOverWater(ctx, f) {
  if (f.kind === 'tidal') drawTidal(ctx, f);
  else if (f.kind === 'frost') drawFrost(ctx, f);
  else if (f.kind === 'bolt' && f.deep) drawBolt(ctx, f); // under water
}

// A ball of molten rock with a long tail of flame; meteors show more of the rock.
function drawComet(ctx, f) {
  const r = f.r;
  ctx.save();
  ctx.translate(f.x, f.y);
  ctx.rotate(Math.atan2(f.uy, f.ux));
  for (const [len, w, color] of [[6.5, 1.25, 'rgba(255, 80, 30, 0.35)'], [4.6, 0.95, 'rgba(255, 150, 50, 0.55)'], [3, 0.6, 'rgba(255, 230, 150, 0.8)']]) {
    const tip = -r * len * (0.9 + 0.1 * Math.sin(f.t * 40 + len));
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, -r * w); ctx.quadraticCurveTo(-r * 2, -r * w * 0.7, tip, Math.sin(f.t * 25) * 3);
    ctx.quadraticCurveTo(-r * 2, r * w * 0.7, 0, r * w);
    ctx.fill();
  }
  disc(ctx, 0, 0, r * 1.25, 'rgba(255, 110, 40, 0.7)');
  disc(ctx, 0, 0, r, '#ffb03a');
  if (f.kind === 'meteor') {
    disc(ctx, 0, 0, r * 0.8, '#5a3226');
    disc(ctx, r * 0.3, -r * 0.2, r * 0.3, '#ff8a2a');
    disc(ctx, -r * 0.3, r * 0.3, r * 0.2, '#ff8a2a');
  } else disc(ctx, r * 0.2, 0, r * 0.6, '#fff4c0');
  ctx.restore();
}

// A drop of the fire rain: a long streak of flame with a white-hot head.
function drawFireDrop(ctx, f) {
  const r = f.r;
  ctx.save();
  ctx.translate(f.x, f.y);
  ctx.rotate(Math.atan2(f.uy, f.ux));
  for (const [len, w, color] of [[8, 1.1, 'rgba(255, 70, 20, 0.4)'], [5, 0.75, 'rgba(255, 170, 60, 0.75)']]) {
    ctx.fillStyle = color;
    ctx.beginPath(); ctx.moveTo(0, -r * w); ctx.lineTo(-r * len * (0.9 + 0.1 * Math.sin(f.t * 40)), 0); ctx.lineTo(0, r * w); ctx.fill();
  }
  disc(ctx, 0, 0, r, '#ff9a30');
  disc(ctx, r * 0.15, 0, r * 0.55, '#fff4c0');
  ctx.restore();
}

function drawExplosion(ctx, f) {
  const k = 1 - f.t / f.life;
  disc(ctx, f.x, f.y, f.r, `rgba(255, 90, 30, ${0.45 * k})`);
  disc(ctx, f.x, f.y, f.r * 0.72, `rgba(255, 165, 60, ${0.6 * k})`);
  disc(ctx, f.x, f.y, f.r * 0.4 * k, `rgba(255, 245, 200, ${0.9 * k})`);
  ctx.strokeStyle = `rgba(255, 225, 160, ${k})`;
  ctx.lineWidth = 1 + 4 * k;
  ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2); ctx.stroke();
}

// Three curved stalks tapering to a point, with hooked thorns down their sides.
function drawBramble(ctx, f) {
  const H = BRAMBLE.height * grown(f);
  ctx.save();
  ctx.translate(f.x, f.foot + 3);
  for (let i = 0; i < 3; i++) {
    const seed = Math.sin(f.x * 1.7 + i * 2.3); // each clump a little different, but steady
    const x = (i - 1) * 13, h = H * (0.82 + 0.18 * seed) * (i === 1 ? 1 : 0.78), lean = (i - 1) * 12 + seed * 14 + Math.sin(f.t * 2 + i) * 1.5;
    ctx.fillStyle = i === 1 ? '#3f7a35' : '#2f5f2b';
    ctx.beginPath();
    ctx.moveTo(x - 7, 0); ctx.quadraticCurveTo(x - 5 - lean * 0.4, -h * 0.6, x + lean, -h);
    ctx.quadraticCurveTo(x + 6 - lean * 0.4, -h * 0.55, x + 7, 0);
    ctx.fill();
    ctx.fillStyle = '#c9e29a'; // thorns
    for (let j = 1; j <= 4; j++) {
      const u = j / 5.2, y = -h * u, s = j % 2 ? 1 : -1, w = 6 * (1 - u), bx = x + lean * u * u + s * w * 0.8;
      ctx.beginPath(); ctx.moveTo(bx, y - 4); ctx.lineTo(bx + s * 10, y - 7); ctx.lineTo(bx, y + 4); ctx.fill();
    }
  }
  ctx.restore();
}

// A living thorn: a bright green dart on two little leaf wings, with a glowing trail.
function drawSeeker(ctx, f) {
  ctx.save();
  ctx.translate(f.x, f.y);
  ctx.rotate(Math.atan2(f.uy, f.ux));
  ctx.fillStyle = 'rgba(190, 255, 110, 0.35)';
  ctx.beginPath(); ctx.moveTo(4, -4); ctx.lineTo(-34, 0); ctx.lineTo(4, 4); ctx.fill();
  const flap = 0.5 + 0.35 * Math.sin(f.t * 45);
  ctx.fillStyle = '#4f9f3a';
  ctx.beginPath(); ctx.ellipse(-4, -5, 7, 3, flap, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(-4, 5, 7, 3, -flap, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#d6ff8a';
  ctx.beginPath(); ctx.moveTo(13, 0); ctx.lineTo(-7, -4); ctx.lineTo(-7, 4); ctx.fill();
  ctx.restore();
}

// A wall of water leaning forward, its foaming crest curling over.
function drawTidal(ctx, f) {
  const h = f.r * 2, fade = Math.min(1, (TIDAL.range - f.dist) / 120);
  ctx.save();
  ctx.translate(f.x, f.foot);
  ctx.scale(f.dir, 1);
  ctx.globalAlpha = Math.max(0, fade);
  const body = (s, color) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(-95 * s, 2);
    ctx.bezierCurveTo(-50 * s, -h * 0.15, -38 * s, -h * s, 4, -h * s);
    ctx.bezierCurveTo(34 * s, -h * s, 44 * s, -h * 0.72 * s, 36 * s, -h * 0.55 * s);
    ctx.bezierCurveTo(28 * s, -h * 0.75 * s, 6 * s, -h * 0.68 * s, 8 * s, -h * 0.38 * s);
    ctx.bezierCurveTo(10 * s, -h * 0.15, 24 * s, 0, 40 * s, 2);
    ctx.fill();
  };
  body(1, 'rgba(60, 140, 235, 0.75)');
  body(0.8, 'rgba(120, 195, 255, 0.55)');
  ctx.strokeStyle = 'rgba(245, 252, 255, 0.95)';
  ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-28, -h * 0.75); ctx.bezierCurveTo(-14, -h, 0, -h, 4, -h); ctx.bezierCurveTo(34, -h, 44, -h * 0.72, 36, -h * 0.55); ctx.stroke();
  for (let i = 0; i < 9; i++) { // foam thrown off the crest and churning at its foot
    const u = (f.t * 2.2 + i * 0.37) % 1;
    if (i < 5) disc(ctx, 34 - u * 60 + i * 5, -h * (0.6 + 0.45 * Math.sin(u * Math.PI)), 3.5 - u * 2, '#f4fbff');
    else disc(ctx, 42 - (i - 5) * 9, -3 - Math.sin(u * Math.PI) * 9, 5, 'rgba(240, 250, 255, 0.85)');
  }
  ctx.restore();
}

// The ring of cold: a pale front with frost needles growing out of it.
function drawFrost(ctx, f) {
  const k = 1 - f.t / f.life;
  disc(ctx, f.x, f.y, f.r, `rgba(170, 230, 255, ${0.28 * k})`);
  ctx.save();
  ctx.translate(f.x, f.y);
  ctx.strokeStyle = `rgba(240, 252, 255, ${0.3 + 0.7 * k})`;
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(0, 0, f.r, 0, Math.PI * 2); ctx.stroke();
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), r0 = f.r * 0.8, r1 = f.r + 10, m = f.r * 0.92;
    ctx.moveTo(c * r0, s * r0); ctx.lineTo(c * r1, s * r1);
    ctx.moveTo(Math.cos(a - 0.05) * r1, Math.sin(a - 0.05) * r1); ctx.lineTo(c * m, s * m); ctx.lineTo(Math.cos(a + 0.05) * r1, Math.sin(a + 0.05) * r1);
  }
  ctx.stroke();
  ctx.restore();
}

// Lightning from the sky to the enemy, re-forked every frame, with a flash where it lands.
function drawBolt(ctx, f) {
  const rgb = f.type === 'mystic' ? '110, 240, 200' : '255, 225, 110'; // a tame storm scholar's, or true lightning
  const k = 1 - f.t / f.life, top = f.top ?? f.y - 200, n = Math.max(3, Math.round((f.y - top) / 26));
  ctx.save();
  ctx.lineJoin = 'round';
  const pts = Array.from({ length: n + 1 }, (_, i) => [f.x + (i === n ? 0 : (Math.random() - 0.5) * 26), top + ((f.y - top) * i) / n]);
  for (const [w, color] of [[12, `rgba(${rgb}, ${0.3 * k})`], [5, `rgba(${rgb}, ${0.8 * k})`], [2, `rgba(255, 255, 255, ${k})`]]) {
    ctx.strokeStyle = color; ctx.lineWidth = w;
    ctx.beginPath(); pts.forEach(([x, y], i) => ctx[i ? 'lineTo' : 'moveTo'](x, y)); ctx.stroke();
  }
  ctx.lineWidth = 1.5; // forks
  ctx.beginPath();
  for (let i = 1; i < n; i += 2) { const [x, y] = pts[i], s = i % 4 === 1 ? 1 : -1; ctx.moveTo(x, y); ctx.lineTo(x + s * 14, y + 14); ctx.lineTo(x + s * 18, y + 30); }
  ctx.stroke();
  disc(ctx, f.x, f.y, f.r * 1.5 * k, `rgba(${rgb}, ${0.6 * k})`);
  ctx.restore();
}

// A funnel of turning rings of wind, narrow at the foot, with leaves and dust whirled round in it.
function drawTornado(ctx, f) {
  const H = f.tall ?? 40, fade = Math.min(1, (f.life - f.t) * 2);
  const at = (u) => [f.x + Math.sin(f.t * 3 + u * 4) * 8 * u, f.foot - H * u, 9 + (TORNADO.radius + 12) * u ** 1.3];
  ctx.save();
  ctx.globalAlpha = Math.max(0, fade);
  ctx.fillStyle = 'rgba(205, 220, 232, 0.4)'; // the funnel
  ctx.beginPath();
  for (let i = 0; i <= 10; i++) { const [x, y, w] = at(i / 10); ctx[i ? 'lineTo' : 'moveTo'](x - w, y); }
  for (let i = 10; i >= 0; i--) { const [x, y, w] = at(i / 10); ctx.lineTo(x + w, y); }
  ctx.fill();
  ctx.lineCap = 'round';
  for (let i = 0; i <= 11; i++) {
    const [x, y, w] = at(i / 11), a = f.t * (13 - i * 0.5) * f.dir + i * 1.3;
    ctx.strokeStyle = i % 2 ? 'rgba(248, 252, 255, 0.9)' : 'rgba(150, 175, 198, 0.85)';
    ctx.lineWidth = 2 + i * 0.15;
    ctx.beginPath(); ctx.ellipse(x, y, w, w * 0.24, 0, a, a + 4); ctx.stroke();
  }
  for (let i = 0; i < 10; i++) {
    const u = (f.t * 0.5 + i * 0.1) % 1, [x, y, w] = at(u), a = f.t * 9 + i * 2;
    ctx.fillStyle = i % 2 ? '#7a9a4a' : '#8a7458';
    ctx.fillRect(x + Math.cos(a) * w * 1.1 - 2, y + Math.sin(a) * w * 0.25 - 2, 4, 3);
  }
  ctx.restore();
}
