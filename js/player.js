import { input } from './input.js';
import { solids, LEVEL_WIDTH, PLAYER_START, waterAt } from './level.js';

// Human form
const HUMAN = { w: 22, h: 36 };
const RUN_SPEED = 200;
const ACCEL = 1600;
const GRAVITY = 1500;
const JUMP_SPEED = 600; // reaches about 3.7 tiles: enough for the tallest hills
const SWORD_TIME = 0.2;
const SWORD_COOLDOWN = 0.3;
export const SWORD_REACH = 38;

// Human swimming
const SWIM_SPEED = 95;        // horizontal top speed in water (land is RUN_SPEED)
const WATER_GRAVITY = 260;    // slow sinking
const MAX_SINK = 80;
const SWIM_STROKE = 210;      // upward push per jump press under water
const WATER_JUMP = 470;       // leap out when the head is above the surface
export const MAX_OXYGEN = 6;  // seconds of breath

// Fish form: swims freely in any direction, no gravity, no oxygen limit.
const FISH = { w: 28, h: 14 };
const FISH_SPEED = RUN_SPEED;
const FISH_ACCEL = 900;

export function createPlayer() {
  return {
    x: PLAYER_START.x, y: PLAYER_START.y, // x = centre, y = feet (bottom)
    vx: 0, vy: 0, w: HUMAN.w, h: HUMAN.h,
    form: 'human',
    facing: 1, onGround: false, canCutJump: false,
    swordT: 0, swordCd: 0,
    hurtT: 0,
    inWater: false, headUnder: false, oxygen: MAX_OXYGEN,
  };
}

// Fish form can only be entered with the body in water.
export function canBecomeFish(p) {
  return !!waterAt(p.x, p.y - p.h / 2);
}

// Switch between 'human' and 'fish', keeping the body centred where it was.
export function setForm(p, form) {
  if (p.form === form) return;
  const cy = p.y - p.h / 2;
  const size = form === 'fish' ? FISH : HUMAN;
  p.form = form;
  p.w = size.w; p.h = size.h;
  p.y = cy + p.h / 2;
  p.swordT = 0;
  // Turning human under a low ceiling or beside a wall: nudge out of any block.
  pushOut(p);
}

// The sword's hit box while swinging, or null.
export function swordBox(p) {
  if (p.swordT <= 0 || p.form !== 'human') return null;
  const x = p.facing > 0 ? p.x + p.w / 2 - 4 : p.x - p.w / 2 + 4 - SWORD_REACH;
  return { x, y: p.y - p.h + 4, w: SWORD_REACH, h: 26 };
}

export function updatePlayer(p, dt) {
  p.swordCd -= dt; p.swordT -= dt; p.hurtT -= dt;
  if (p.form === 'fish') updateFish(p, dt);
  else updateHuman(p, dt);
  moveAndCollide(p, dt);
}

function steerX(p, top, accel, dt) {
  let dir = 0;
  if (input.held('left')) dir -= 1;
  if (input.held('right')) dir += 1;
  if (dir) p.facing = dir;
  if (p.hurtT > 0.25) return; // brief loss of control on knockback
  const dv = accel * dt;
  p.vx += Math.max(-dv, Math.min(dv, dir * top - p.vx));
}

function updateHuman(p, dt) {
  // Water: the body counts as in water when its middle is submerged.
  p.inWater = !!waterAt(p.x, p.y - p.h / 2);
  p.headUnder = !!waterAt(p.x, p.y - p.h + 4);
  const feetInWater = !!waterAt(p.x, p.y - 2);

  steerX(p, p.inWater ? SWIM_SPEED : RUN_SPEED, p.inWater ? ACCEL * 0.4 : ACCEL, dt);

  // Jump / swim stroke
  if (input.pressed('jump')) {
    if (p.inWater || feetInWater) {
      p.vy = p.headUnder ? -SWIM_STROKE : -WATER_JUMP;
      p.onGround = false;
      p.canCutJump = false; // a quick tap still leaps fully out of the water
    } else if (p.onGround) {
      p.vy = -JUMP_SPEED;
      p.onGround = false;
      p.canCutJump = true;
    }
  }
  if (p.canCutJump && !input.held('jump') && p.vy < -200) p.vy = -200; // short hop on early release

  // Oxygen: drains while the head is under water, refills quickly in air.
  if (p.headUnder) p.oxygen = Math.max(0, p.oxygen - dt);
  else p.oxygen = Math.min(MAX_OXYGEN, p.oxygen + dt * 3);

  if (input.pressed('sword') && p.swordCd <= 0) {
    p.swordT = SWORD_TIME;
    p.swordCd = SWORD_COOLDOWN;
  }

  if (p.inWater) {
    p.vy += WATER_GRAVITY * dt;
    if (p.vy > MAX_SINK) p.vy = Math.max(MAX_SINK, p.vy - 1200 * dt); // water slows a fall
    p.vy *= 1 - Math.min(1, dt * 1.5); // drag
  } else {
    p.vy = Math.min(p.vy + GRAVITY * dt, 900);
  }
}

function updateFish(p, dt) {
  const pool = waterAt(p.x, p.y - p.h / 2);
  p.inWater = !!pool;
  p.headUnder = p.inWater;
  p.oxygen = MAX_OXYGEN; // fish breathe water

  // Out of water (e.g. knocked out): flop back to human.
  if (!pool) { setForm(p, 'human'); return; }

  steerX(p, FISH_SPEED, FISH_ACCEL, dt);
  let dy = 0;
  if (input.held('up')) dy -= 1;
  if (input.held('down')) dy += 1;
  if (p.hurtT <= 0.25) {
    const dv = FISH_ACCEL * dt;
    p.vy += Math.max(-dv, Math.min(dv, dy * FISH_SPEED - p.vy));
  }

  // Stay below the surface; jump at the surface leaps out as a human.
  const surface = pool.y;
  const nearSurface = p.y - p.h <= surface + 4;
  if (nearSurface && input.pressed('jump')) {
    setForm(p, 'human');
    p.vy = -WATER_JUMP;
    p.canCutJump = false;
    return;
  }
  if (p.y - p.h < surface && p.vy < 0) p.vy = 0;
}

// Integrate one axis at a time, pushing out of solid blocks.
function moveAndCollide(p, dt) {
  p.x += p.vx * dt;
  p.x = Math.max(p.w / 2, Math.min(LEVEL_WIDTH - p.w / 2, p.x));
  for (const s of solids) {
    if (!overlaps(p, s)) continue;
    if (p.vx > 0 || (p.vx === 0 && p.x < s.x + s.w / 2)) p.x = s.x - p.w / 2;
    else p.x = s.x + s.w + p.w / 2;
    p.vx = 0;
  }

  p.y += p.vy * dt;
  p.onGround = false;
  for (const s of solids) {
    if (!overlaps(p, s)) continue;
    if (p.vy >= 0) { p.y = s.y; p.onGround = true; }
    else p.y = s.y + s.h + p.h;
    p.vy = 0;
  }
  if (p.form === 'fish') {
    // Keep the fish's top edge at or below the surface after moving.
    const pool = waterAt(p.x, p.y - p.h / 2);
    if (pool && p.y - p.h < pool.y) p.y = pool.y + p.h;
  }
}

// After a size change: if the body overlaps a block, move it up onto / beside it.
function pushOut(p) {
  for (const s of solids) {
    if (!overlaps(p, s)) continue;
    const up = p.y - s.y;                        // lift so feet rest on top
    const left = p.x + p.w / 2 - s.x;             // shift left of block
    const right = s.x + s.w - (p.x - p.w / 2);    // shift right of block
    const m = Math.min(up, left, right);
    if (m === up) p.y = s.y;
    else if (m === left) p.x -= left;
    else p.x += right;
  }
}

function overlaps(p, s) {
  const eps = 0.001;
  return p.x + p.w / 2 > s.x + eps && p.x - p.w / 2 < s.x + s.w - eps &&
         p.y > s.y + eps && p.y - p.h < s.y + s.h - eps;
}

export function hurtPlayer(p, fromX) {
  if (p.hurtT > 0) return;
  p.hurtT = 0.9;
  p.vx = (p.x < fromX ? -1 : 1) * 260;
  p.vy = p.form === 'fish' ? 0 : -300;
  p.onGround = false;
}

export function drawPlayer(ctx, p, time) {
  // Blink while invulnerable
  if (p.hurtT > 0 && Math.floor(p.hurtT * 20) % 2) return;
  if (p.form === 'fish') drawFish(ctx, p, time);
  else drawHuman(ctx, p);
}

function drawFish(ctx, p, time) {
  const cx = p.x, cy = p.y - p.h / 2;
  // Tilt toward the swim direction.
  const tilt = Math.max(-0.6, Math.min(0.6, Math.atan2(p.vy, Math.abs(p.vx) + 40)));
  const wag = Math.sin(time * (6 + Math.hypot(p.vx, p.vy) / 25)) * 0.35;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(p.facing, 1);
  ctx.rotate(tilt);
  // Tail
  ctx.save();
  ctx.translate(-11, 0);
  ctx.rotate(wag);
  ctx.fillStyle = '#2f9a8e';
  ctx.beginPath();
  ctx.moveTo(0, 0); ctx.lineTo(-10, -8); ctx.lineTo(-10, 8);
  ctx.fill();
  ctx.restore();
  // Body
  ctx.fillStyle = '#4fd1c0';
  ctx.beginPath();
  ctx.ellipse(0, 0, 14, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  // Fin and belly
  ctx.fillStyle = '#2f9a8e';
  ctx.beginPath();
  ctx.moveTo(-3, -6); ctx.lineTo(4, -11); ctx.lineTo(6, -6);
  ctx.fill();
  ctx.fillStyle = '#c9f5ee';
  ctx.beginPath();
  ctx.ellipse(1, 3, 9, 3, 0, 0, Math.PI * 2);
  ctx.fill();
  // Eye
  ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.arc(8, -2, 2.6, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#111';
  ctx.beginPath(); ctx.arc(8.8, -2, 1.3, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function drawHuman(ctx, p) {
  const W = p.w, H = p.h;
  const left = p.x - W / 2, top = p.y - H;

  // Body
  ctx.fillStyle = '#e8d6b0';
  ctx.fillRect(left, top + 12, W, H - 12);
  // Cape
  ctx.fillStyle = '#b23a48';
  ctx.fillRect(p.facing > 0 ? left - 4 : left + W, top + 14, 4, 18);
  // Head
  ctx.fillStyle = '#f2c79a';
  ctx.fillRect(left + 3, top, W - 6, 13);
  // Eye
  ctx.fillStyle = '#222';
  ctx.fillRect(p.facing > 0 ? left + W - 9 : left + 6, top + 4, 3, 3);

  // Sword
  const sb = swordBox(p);
  if (sb) {
    const t = 1 - p.swordT / SWORD_TIME;
    ctx.save();
    ctx.translate(p.x + p.facing * 6, top + 18);
    ctx.scale(p.facing, 1);
    ctx.rotate(-1.3 + t * 2.0); // swing from up to forward-down
    ctx.fillStyle = '#d8e4f0';
    ctx.fillRect(4, -3, SWORD_REACH, 6);
    ctx.fillStyle = '#7a5a2a';
    ctx.fillRect(-2, -5, 7, 10);
    ctx.restore();
    // Swipe arc
    ctx.strokeStyle = 'rgba(220,235,255,0.5)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    const cx = p.x + p.facing * 6, cy = top + 18;
    if (p.facing > 0) ctx.arc(cx, cy, SWORD_REACH + 6, -1.3, -1.3 + t * 2.0);
    else ctx.arc(cx, cy, SWORD_REACH + 6, Math.PI + 1.3 - t * 2.0, Math.PI + 1.3);
    ctx.stroke();
  } else {
    // Sheathed sword on the back
    ctx.fillStyle = '#9aa8b8';
    ctx.fillRect(p.facing > 0 ? left - 2 : left + W - 2, top + 10, 4, 20);
  }
}

// Oxygen bar above the player's head; shown in water and while refilling (never for the fish).
export function drawOxygen(ctx, p) {
  if (p.form === 'fish') return;
  if (!p.inWater && p.oxygen >= MAX_OXYGEN) return;
  const w = 40, h = 6, x = p.x - w / 2, y = p.y - p.h - 16;
  const f = p.oxygen / MAX_OXYGEN;
  ctx.fillStyle = 'rgba(10, 20, 40, 0.7)';
  ctx.fillRect(x - 2, y - 2, w + 4, h + 4);
  ctx.fillStyle = f > 0.3 ? '#7fd8ff' : (Math.floor(performance.now() / 150) % 2 ? '#ff5a5a' : '#ffb0b0');
  ctx.fillRect(x, y, w * f, h);
  // bubble icon
  ctx.strokeStyle = '#cdeeff';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(x - 9, y + h / 2, 4, 0, Math.PI * 2);
  ctx.stroke();
}
