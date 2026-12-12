import { input } from './input.js';
import { solids, LEVEL_WIDTH, PLAYER_START, waterAt } from './level.js';
import { spawnFireball } from './projectiles.js';

const W = 22, H = 36;
const RUN_SPEED = 200;
const ACCEL = 1600;
const GRAVITY = 1500;
const JUMP_SPEED = 600; // reaches about 3.7 tiles: enough for the tallest hills
const SWORD_TIME = 0.2;
const SWORD_COOLDOWN = 0.3;
const FIRE_COOLDOWN = 0.4;
export const SWORD_REACH = 38;

// Swimming
const SWIM_SPEED = 95;        // horizontal top speed in water (land is RUN_SPEED)
const WATER_GRAVITY = 260;    // slow sinking
const MAX_SINK = 80;
const SWIM_STROKE = 210;      // upward push per jump press under water
const WATER_JUMP = 470;       // leap out when the head is above the surface
export const MAX_OXYGEN = 6;  // seconds of breath

export function createPlayer() {
  return {
    x: PLAYER_START.x, y: PLAYER_START.y, // x = centre, y = feet
    vx: 0, vy: 0, w: W, h: H,
    facing: 1, onGround: false, canCutJump: false,
    swordT: 0, swordCd: 0, fireCd: 0,
    hurtT: 0,
    inWater: false, headUnder: false, oxygen: MAX_OXYGEN,
  };
}

// The sword's hit box while swinging, or null.
export function swordBox(p) {
  if (p.swordT <= 0) return null;
  const x = p.facing > 0 ? p.x + W / 2 - 4 : p.x - W / 2 + 4 - SWORD_REACH;
  return { x, y: p.y - H + 4, w: SWORD_REACH, h: 26 };
}

export function updatePlayer(p, dt) {
  // Water: the body counts as in water when its middle is submerged.
  p.inWater = !!waterAt(p.x, p.y - H / 2);
  p.headUnder = !!waterAt(p.x, p.y - H + 4);
  const feetInWater = !!waterAt(p.x, p.y - 2);

  // Horizontal movement
  let dir = 0;
  if (input.held('left')) dir -= 1;
  if (input.held('right')) dir += 1;
  if (dir) p.facing = dir;
  if (p.hurtT > 0.25) dir = 0; // brief loss of control on knockback
  const target = dir * (p.inWater ? SWIM_SPEED : RUN_SPEED);
  const dv = (p.inWater ? ACCEL * 0.4 : ACCEL) * dt;
  if (p.hurtT <= 0.25) p.vx += Math.max(-dv, Math.min(dv, target - p.vx));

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

  // Attacks
  p.swordCd -= dt; p.fireCd -= dt; p.swordT -= dt; p.hurtT -= dt;
  if (input.pressed('sword') && p.swordCd <= 0) {
    p.swordT = SWORD_TIME;
    p.swordCd = SWORD_COOLDOWN;
  }
  if (input.pressed('fire') && p.fireCd <= 0) {
    p.fireCd = FIRE_COOLDOWN;
    spawnFireball(p.x + p.facing * (W / 2 + 6), p.y - H * 0.55, p.facing);
  }

  // Integrate one axis at a time, pushing out of solid blocks.
  if (p.inWater) {
    p.vy += WATER_GRAVITY * dt;
    if (p.vy > MAX_SINK) p.vy = Math.max(MAX_SINK, p.vy - 1200 * dt); // water slows a fall
    p.vy *= 1 - Math.min(1, dt * 1.5); // drag
  } else {
    p.vy = Math.min(p.vy + GRAVITY * dt, 900);
  }
  p.x += p.vx * dt;
  p.x = Math.max(W / 2, Math.min(LEVEL_WIDTH - W / 2, p.x));
  for (const s of solids) {
    if (!overlaps(p, s)) continue;
    if (p.vx > 0 || (p.vx === 0 && p.x < s.x + s.w / 2)) p.x = s.x - W / 2;
    else p.x = s.x + s.w + W / 2;
    p.vx = 0;
  }

  p.y += p.vy * dt;
  p.onGround = false;
  for (const s of solids) {
    if (!overlaps(p, s)) continue;
    if (p.vy >= 0) { p.y = s.y; p.onGround = true; }
    else p.y = s.y + s.h + H;
    p.vy = 0;
  }
}

function overlaps(p, s) {
  const eps = 0.001;
  return p.x + W / 2 > s.x + eps && p.x - W / 2 < s.x + s.w - eps &&
         p.y > s.y + eps && p.y - H < s.y + s.h - eps;
}

export function hurtPlayer(p, fromX) {
  if (p.hurtT > 0) return;
  p.hurtT = 0.9;
  p.vx = (p.x < fromX ? -1 : 1) * 260;
  p.vy = -300;
  p.onGround = false;
}

export function drawPlayer(ctx, p) {
  // Blink while invulnerable
  if (p.hurtT > 0 && Math.floor(p.hurtT * 20) % 2) return;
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

// Oxygen bar above the player's head; shown in water and while refilling.
export function drawOxygen(ctx, p) {
  if (!p.inWater && p.oxygen >= MAX_OXYGEN) return;
  const w = 40, h = 6, x = p.x - w / 2, y = p.y - H - 16;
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
