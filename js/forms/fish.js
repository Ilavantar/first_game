// Fish form: swims freely in any direction, no gravity, no oxygen limit. Water only.
import { input } from '../input.js';
import { waterAt } from '../level.js';
import { FISH, SWIM } from '../config.js';
import { approach } from '../physics.js';
import { steerX, inputY, controlLocked } from './common.js';

export default {
  id: 'fish',
  w: FISH.w, h: FISH.h,
  breathesWater: true,
  hurtKnockY: 0,

  update(p, dt) {
    const pool = waterAt(p.x, p.y - p.h / 2);
    p.inWater = !!pool;
    p.headUnder = p.inWater;

    // Out of water (e.g. knocked out): flop back to human.
    if (!pool) return 'human';

    steerX(p, FISH.speed, FISH.accel, dt);
    if (!controlLocked(p)) p.vy = approach(p.vy, inputY() * FISH.speed, FISH.accel, dt);

    // Stay below the surface; jump at the surface leaps out as a human.
    const nearSurface = p.y - p.h <= pool.y + 4;
    if (nearSurface && input.pressed('jump')) {
      p.vy = -SWIM.waterJump;
      p.canCutJump = false;
      return 'human';
    }
    if (p.y - p.h < pool.y && p.vy < 0) p.vy = 0;
  },

  afterMove(p) {
    // Keep the fish's top edge at or below the surface.
    const pool = waterAt(p.x, p.y - p.h / 2);
    if (pool && p.y - p.h < pool.y) p.y = pool.y + p.h;
  },

  draw(ctx, p, time) {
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
  },
};
