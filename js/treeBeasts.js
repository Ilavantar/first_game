// What waits on the ground and the boughs of the great tree (levels/meadow/rootwood.js, greatTrunk.js, highBoughs.js). They're ordinary
// beasts (beasts.js keeps them, brings them back and takes your blows; `beasts` in the level data), with their own ways of moving:
//   stalker   a bark stalker: a long-legged hunter that looks like a dead branch until you're close. It unfolds and raises its
//             scythes (your warning), then rushes and slashes. After a slash it's off balance: hit it then.
//             Hit hard before it wakes, it takes double.
//   snapjaw   a snapping plant, rooted to its spot. When you come near, its head draws back (your warning) and shoots out at you on
//             its long neck. Stretched out, it can be hit all along the neck. Out of its reach it can do nothing.
// The numbers are STALKER and SNAPJAW in config.js. For what a kind is made of, see deepBeasts.js.
import { TILE, isSolid } from './level.js';
import { STALKER, SNAPJAW } from './config.js';
import { sign, pick, inSight, move, patrol, goHome } from './beastMoves.js';
import { burst } from './effects.js';

const TAU = Math.PI * 2;

// ---------------------------------------------------------------------------------------------
// Bark stalkers: still -> unfold -> stalk -> raise -> slash -> recover -> stalk ... -> return -> still

function updateStalker(b, dt, t) {
  const K = STALKER, dx = t ? t.x - b.x : 0, dy = t ? t.y - b.y : 0;
  const level = t && Math.abs(dy) < K.senseHeight && inSight(b, t), lost = !t || Math.abs(dx) > K.loseRange || Math.abs(dy) > 5 * TILE || Math.abs(b.x - b.home) > K.leash;
  switch (b.state) {
    case 'unfold':
      move(b, dt, 0);
      if (b.stateT <= 0) b.state = lost ? 'return' : 'stalk';
      break;
    case 'stalk':
      if (lost) { b.state = 'return'; break; }
      if (Math.abs(dx) > 12) b.facing = sign(dx, b.facing);
      if (move(b, dt, Math.abs(dx) < 26 ? 0 : K.runSpeed, 2) && b.onGround) b.vy = -K.jumpSpeed; // up a step
      if (b.onGround && level && Math.abs(dx) < K.strikeRange) { b.state = 'raise'; b.stateT = K.raise; }
      break;
    case 'raise': // your cue: get back, or over it
      move(b, dt, 0);
      if (b.stateT <= 0) { b.state = 'slash'; b.stateT = K.slash; b.vx = b.facing * K.dash; b.knockT = K.slash; }
      break;
    case 'slash':
      move(b, dt, 0);
      if (b.stateT <= 0) { b.state = 'recover'; b.stateT = pick(K.recover); }
      break;
    case 'recover':
      move(b, dt, 0);
      if (b.stateT <= 0) b.state = lost ? 'return' : 'stalk';
      break;
    case 'return':
      if (goHome(b, dt, K.runSpeed * 0.6)) { b.state = 'walk'; b.stateT = pick(K.still); }
      else if (level && Math.abs(dx) < K.senseRange) b.state = 'stalk';
      break;
    default: // 'walk': a dead branch. Now and then it takes a few steps, when nobody is near
      if (level && Math.abs(dx) < K.senseRange) { b.state = 'unfold'; b.stateT = K.unfold; b.facing = sign(dx, b.facing); burst(b.x, b.y - b.h * 0.6, '#8a6a4c', 8); break; }
      if (b.stateT < -1.6) b.stateT = pick(K.still);
      if (b.stateT < 0 && Math.abs(dx) > K.senseRange * 1.6) patrol(b, dt); else move(b, dt, 0);
  }
}

const branch = (b) => b.state === 'walk';

function drawStalker(ctx, b, time) {
  const still = branch(b), k = b.state === 'unfold' ? 1 - Math.max(0, b.stateT) / STALKER.unfold : still ? 0 : 1; // how far it has unfolded
  const flash = b.flashT > 0, raise = b.state === 'raise', slash = b.state === 'slash', tired = b.state === 'recover';
  const wood = flash ? '#fff' : '#7a5a40', dark = flash ? '#e8e0d8' : '#4a3428', moss = flash ? '#fff' : '#6fa858';
  const walk = Math.abs(b.vx) > 12 && b.onGround ? Math.sin(b.step * 2) : 0;
  ctx.save();
  ctx.translate(b.x + (raise ? Math.sin(time * 60) * 1.2 : 0), b.y); ctx.scale(b.facing, 1);
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const H = 16 + 14 * k + (tired ? -5 : 0);
  ctx.strokeStyle = dark; ctx.lineWidth = 3.6; // four long legs
  for (const [i, x] of [[0, -20], [1, -9], [2, 5], [3, 13]]) {
    const s = (i % 2 ? walk : -walk) * 7;
    ctx.beginPath(); ctx.moveTo(-6 + i * 3, -H); ctx.lineTo(x * (0.8 + k * 0.6) + s * 0.4, -H - 8 * k - 3); ctx.lineTo(x * (1 + k * 0.7) + s, 0); ctx.stroke();
  }
  ctx.strokeStyle = wood; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(-26, -H + 5); ctx.quadraticCurveTo(-8, -H - 4, 6, -H - 6 * k); ctx.stroke(); // its body, a branch
  ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(4, -H - 3 * k); ctx.lineTo(12 - 2 * k, -H - 20 * k - 2); ctx.stroke();
  ctx.strokeStyle = dark; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(-24, -H + 4); ctx.quadraticCurveTo(-8, -H - 2, 6, -H - 2); ctx.stroke();
  ctx.fillStyle = moss; for (const [x, y, r] of [[-17, -H - 4, 5], [-6, -H - 7, 4]]) { ctx.beginPath(); ctx.ellipse(x, y, r * 1.5, r * 0.7, -0.15, 0, TAU); ctx.fill(); }
  ctx.save(); ctx.translate(-14, -H - 8); ctx.rotate(-0.5 + Math.sin(time * 2 + b.home) * 0.05); ctx.fillStyle = moss; ctx.beginPath(); ctx.ellipse(0, -7, 3, 8, 0, 0, TAU); ctx.fill(); ctx.restore(); // a leaf still on it
  const hx = 13 - 2 * k, hy = -H - 24 * k - 2; // a narrow head with two great eyes
  ctx.fillStyle = wood; ctx.beginPath(); ctx.moveTo(hx - 8, hy - 7); ctx.lineTo(hx + 9, hy - 6); ctx.lineTo(hx + 5, hy + 7); ctx.fill();
  if (k > 0.3) { ctx.fillStyle = raise || slash ? '#ff5a3a' : '#ffd24a'; ctx.beginPath(); ctx.ellipse(hx - 4, hy - 5, 3.2, 4, -0.4, 0, TAU); ctx.ellipse(hx + 6, hy - 4.5, 3, 3.8, 0.4, 0, TAU); ctx.fill(); }
  else { ctx.fillStyle = dark; ctx.fillRect(hx - 5, hy - 3, 4, 1.6); }
  ctx.strokeStyle = dark; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.moveTo(hx, hy - 7); ctx.quadraticCurveTo(hx + 3, hy - 18, hx + 11, hy - 19 - k * 4); ctx.moveTo(hx - 4, hy - 7); ctx.quadraticCurveTo(hx - 5, hy - 18, hx + 2, hy - 22 - k * 3); ctx.stroke();
  for (const far of [1, 0]) { // the scythes: folded, up, or out
    const sx = 7 - far * 3, sy = -H - 12 * k, a = slash ? 0.15 : raise ? -1.5 - far * 0.15 : tired ? 0.9 : -0.55 + (1 - k) * 0.4;
    ctx.save(); ctx.translate(sx, sy); ctx.rotate(a); ctx.strokeStyle = far ? dark : wood; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(16 * (0.6 + k * 0.4), 0); ctx.stroke();
    ctx.translate(16 * (0.6 + k * 0.4), 0); ctx.rotate(slash ? 0.2 : 1.7); ctx.fillStyle = flash ? '#fff' : far ? '#a88a68' : '#e8d4a8'; ctx.beginPath(); ctx.moveTo(-2, -3); ctx.quadraticCurveTo(16, -7, 28, 5); ctx.quadraticCurveTo(12, 1, -2, 4); ctx.fill(); ctx.restore();
  }
  if (slash) { ctx.strokeStyle = 'rgba(255, 244, 210, 0.85)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(10, -H - 4, 42, -1.1, 0.7); ctx.stroke(); }
  ctx.restore(); ctx.lineJoin = 'miter'; ctx.lineCap = 'butt';
}

// ---------------------------------------------------------------------------------------------
// Snapjaws: wait -> draw (back) -> snap -> hold -> pull (in) -> wait
// b is the plant's foot; its head is at the end of b.reach units of neck, at the angle b.aim.

const mouth = (b) => ({ x: b.x + Math.cos(b.aim) * b.reach, y: b.y - 34 + Math.sin(b.aim) * b.reach });

function updateSnapjaw(b, dt, t) {
  const K = SNAPJAW, dx = t ? t.x - b.x : 0, dy = t ? t.y - t.h / 2 - (b.y - 34) : 0, d = t ? Math.hypot(dx, dy) : Infinity;
  const sees = d < K.senseRange && dy < 60 && inSight(b, t);
  b.x = b.home; b.y = b.homeY; b.vx = b.vy = 0; b.onGround = true;
  const calm = 30, rest = -1.2 + 0.25 * Math.sin(b.home + (b.sway = (b.sway ?? 0) + dt) * 1.4);
  switch (b.state) {
    case 'draw': // the warning: its head draws back, and its jaws open
      b.reach += (14 - b.reach) * Math.min(1, dt * 9);
      if (t && b.stateT > K.lock) { b.aim = Math.atan2(dy, dx); b.facing = sign(dx, b.facing); } // then it can't turn any more
      if (b.stateT <= 0) b.state = 'snap';
      break;
    case 'snap': {
      b.reach += K.snapSpeed * dt;
      const m = mouth(b);
      if (b.reach >= K.neck || isSolid(m.x, m.y)) { b.reach = Math.min(b.reach, K.neck); b.state = 'hold'; b.stateT = K.hold; }
      break;
    }
    case 'hold':
      if (b.stateT <= 0) b.state = 'pull';
      break;
    case 'pull': case 'recover': case 'return':
      b.reach = Math.max(calm, b.reach - K.pullSpeed * dt);
      if (b.reach <= calm) { b.state = 'walk'; b.stateT = K.rest; }
      break;
    default: // 'walk': it nods in the wind
      b.reach += (calm - b.reach) * Math.min(1, dt * 4);
      b.aim += (rest - b.aim) * Math.min(1, dt * 4);
      if (sees && b.stateT <= 0) { b.state = 'draw'; b.stateT = K.draw; b.aim = Math.atan2(dy, dx); }
  }
}

function drawSnapjaw(ctx, b, time) {
  const flash = b.flashT > 0, m = mouth(b), out = b.state === 'snap' || b.state === 'hold', open = b.state === 'draw' || b.state === 'snap';
  const x = b.x, y = b.y, shake = b.state === 'draw' ? Math.sin(time * 60) * 1.6 : 0;
  ctx.fillStyle = flash ? '#fff' : '#2f6e3e'; // a rosette of leaves at its foot
  for (let i = 0; i < 6; i++) { const a = -Math.PI * (0.06 + i * 0.176); ctx.beginPath(); ctx.ellipse(x + Math.cos(a) * 19, y - 5 + Math.sin(a) * 11, 17, 5.5, a, 0, TAU); ctx.fill(); }
  ctx.lineCap = 'round'; // the neck, ringed with thorns
  const sag = out ? 0 : 14, cx = (x + m.x) / 2 - Math.sign(Math.cos(b.aim)) * sag, cy = (y - 10 + m.y) / 2 - 6;
  for (const [w, c] of [[13, '#2c5e38'], [8, '#58a04c']]) { ctx.strokeStyle = flash ? '#fff' : c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x, y - 4); ctx.quadraticCurveTo(cx, cy, m.x + shake, m.y); ctx.stroke(); }
  ctx.fillStyle = '#e8dcae';
  for (let i = 1; i < 6; i++) { const q = i / 6, px = (1 - q) ** 2 * x + 2 * q * (1 - q) * cx + q * q * m.x, py = (1 - q) ** 2 * (y - 4) + 2 * q * (1 - q) * cy + q * q * m.y, s = i % 2 ? 1 : -1; ctx.beginPath(); ctx.moveTo(px - 2, py - 3); ctx.lineTo(px + s * 11, py - 1); ctx.lineTo(px + 2, py + 3); ctx.fill(); }
  ctx.lineCap = 'butt';
  ctx.save(); ctx.translate(m.x + shake, m.y); ctx.rotate(b.aim); if (Math.cos(b.aim) < 0) ctx.scale(1, -1);
  const gape = open ? 0.62 : b.state === 'hold' ? 0.04 : 0.16 + 0.05 * Math.sin(time * 2 + b.home);
  for (const s of [-1, 1]) { // two jaws, red inside, with teeth like a comb
    ctx.save(); ctx.rotate(s * gape);
    ctx.fillStyle = flash ? '#fff' : '#d8405a'; ctx.beginPath(); ctx.moveTo(-8, 0); ctx.lineTo(29, 0); ctx.quadraticCurveTo(26, s * 17, -4, s * 14); ctx.fill();
    ctx.fillStyle = flash ? '#fff' : '#3f8a46'; ctx.beginPath(); ctx.moveTo(-9, s * 2); ctx.quadraticCurveTo(16, s * 7, 31, 0); ctx.quadraticCurveTo(27, s * 21, -5, s * 17); ctx.fill();
    ctx.fillStyle = '#fbf2d2'; for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.moveTo(2 + i * 5, s * 1.5); ctx.lineTo(7 + i * 5, s * 1.5); ctx.lineTo(5 + i * 5, -s * 6); ctx.fill(); }
    ctx.restore();
  }
  ctx.fillStyle = flash ? '#fff' : '#ffd24a'; for (const [ex, ey] of [[-2, -13], [6, -15]]) { ctx.beginPath(); ctx.arc(ex, ey, 2.3, 0, TAU); ctx.fill(); }
  ctx.restore();
}

export const TREE_BEASTS = {
  stalker: {
    K: STALKER, reset(b) { b.stateT = pick(STALKER.still); }, update: updateStalker, draw: drawStalker, lights() {},
    damage: (b) => (b.state === 'slash' ? STALKER.slashDamage : branch(b) || b.state === 'unfold' ? 0 : STALKER.damage),
    reach: (b) => (b.state === 'slash' ? { x: b.x + (b.facing > 0 ? 4 : -4 - STALKER.reach), y: b.y - 58, w: STALKER.reach, h: 54 } : null),
    hitPlayer(b) { if (b.state !== 'walk') { b.state = 'recover'; b.stateT = pick(STALKER.recover); } },
    blocks(b, fromX, power) { if (branch(b)) b.hp -= power; return false; }, // caught asleep, it takes double
    hurt(b, fromX) { b.vx = sign(b.x - fromX) * 170; b.vy = -140; b.onGround = false; b.knockT = 0.28; b.state = 'recover'; b.stateT = 0.4; b.facing = sign(fromX - b.x, b.facing); },
  },
  snapjaw: {
    K: SNAPJAW, reset(b) { b.reach = 30; b.aim = -1.2; b.state = 'walk'; }, update: updateSnapjaw, draw: drawSnapjaw, lights() {},
    damage: (b) => (b.state === 'snap' || b.state === 'hold' ? SNAPJAW.damage : SNAPJAW.touch),
    reach(b) { if (b.state !== 'snap' && b.state !== 'hold') return null; const m = mouth(b); return { x: m.x - 15, y: m.y - 14, w: 30, h: 28 }; },
    body(b) { // from its foot to its head: all of it can be hit
      const m = mouth(b), x0 = Math.min(b.x - b.w / 2, m.x - 13), x1 = Math.max(b.x + b.w / 2, m.x + 13), y0 = Math.min(b.y - b.h, m.y - 13), y1 = Math.max(b.y, m.y + 13);
      return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
    },
    hitPlayer(b) { if (b.state === 'snap' || b.state === 'hold') b.state = 'pull'; },
    hurt(b) { b.state = 'pull'; },
  },
};
