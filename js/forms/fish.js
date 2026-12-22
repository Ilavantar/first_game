// Fish form: swims freely in any direction, no gravity, no oxygen limit. Water only.
import { FISH } from '../config.js';
import { swimFreely, stayUnder } from './common.js';

export default {
  id: 'fish',
  w: FISH.w, h: FISH.h,
  breathesWater: true,
  hurtKnockY: 0,

  update: (p, dt) => swimFreely(p, dt, FISH),
  afterMove: stayUnder,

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
