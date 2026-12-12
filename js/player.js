import { input } from './input.js';
import { groundY, LEVEL_WIDTH, PLAYER_START } from './level.js';
import { spawnFireball } from './projectiles.js';

const W = 22, H = 36;
const RUN_SPEED = 200;
const ACCEL = 1600;
const GRAVITY = 1500;
const JUMP_SPEED = 560;
const SWORD_TIME = 0.2;
const SWORD_COOLDOWN = 0.3;
const FIRE_COOLDOWN = 0.4;
export const SWORD_REACH = 38;

export function createPlayer() {
  return {
    x: PLAYER_START.x, y: PLAYER_START.y, // x = centre, y = feet
    vx: 0, vy: 0, w: W, h: H,
    facing: 1, onGround: false,
    swordT: 0, swordCd: 0, fireCd: 0,
    hurtT: 0,
  };
}

// The sword's hit box while swinging, or null.
export function swordBox(p) {
  if (p.swordT <= 0) return null;
  const x = p.facing > 0 ? p.x + W / 2 - 4 : p.x - W / 2 + 4 - SWORD_REACH;
  return { x, y: p.y - H + 4, w: SWORD_REACH, h: 26 };
}

export function updatePlayer(p, dt) {
  // Horizontal movement
  let dir = 0;
  if (input.held('left')) dir -= 1;
  if (input.held('right')) dir += 1;
  if (dir) p.facing = dir;
  if (p.hurtT > 0.25) dir = 0; // brief loss of control on knockback
  const target = dir * RUN_SPEED;
  const dv = ACCEL * dt;
  if (p.hurtT <= 0.25) p.vx += Math.max(-dv, Math.min(dv, target - p.vx));

  // Jump
  if (input.pressed('jump') && p.onGround) {
    p.vy = -JUMP_SPEED;
    p.onGround = false;
  }
  if (!input.held('jump') && p.vy < -200) p.vy = -200; // short hop on early release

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

  // Integrate
  p.vy += GRAVITY * dt;
  p.x += p.vx * dt;
  p.y += p.vy * dt;

  // Level bounds
  p.x = Math.max(W / 2, Math.min(LEVEL_WIDTH - W / 2, p.x));

  // Hills: stand on the ground under the player's centre.
  const gy = groundY(p.x);
  const wasOnGround = p.onGround;
  if (p.y >= gy) {
    p.y = gy;
    if (p.vy > 0) p.vy = 0;
    p.onGround = true;
  } else if (wasOnGround && p.vy >= 0 && p.y > gy - 10) {
    // Stick to the ground when walking down a slope.
    p.y = gy;
    p.vy = 0;
  } else {
    p.onGround = false;
  }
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
