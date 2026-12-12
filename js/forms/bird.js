// Bird form: flies in any direction with the joystick (jump also flaps upward).
// Flying tires the wings: stamina drains in the air and refills while perched.
// When it runs out, or the bird touches water, you turn back into a human.
import { input } from '../input.js';
import { waterAt } from '../level.js';
import { BIRD } from '../config.js';
import { approach } from '../physics.js';
import { steerX, inputY, controlLocked } from './common.js';

export default {
  id: 'bird',
  w: BIRD.w, h: BIRD.h,

  update(p, dt) {
    p.inWater = false;
    p.headUnder = false;
    if (waterAt(p.x, p.y - p.h / 2)) return 'human';

    steerX(p, BIRD.speed, BIRD.accel, dt);
    let dy = inputY();
    if (input.held('jump')) dy = -1;
    if (!controlLocked(p)) {
      const target = dy < 0 ? -BIRD.climb : dy > 0 ? BIRD.dive : BIRD.glide;
      p.vy = approach(p.vy, target, BIRD.accel, dt);
    }

    if (!p.onGround) {
      p.stamina = Math.max(0, p.stamina - dt);
      if (p.stamina <= 0) {
        p.vy = Math.min(p.vy, 0);
        return 'human';
      }
    }
  },

  draw(ctx, p, time) {
    const cx = p.x, cy = p.y - p.h / 2 - 1;
    const perched = p.onGround;
    const tired = p.stamina < 1.5 && Math.floor(time * 8) % 2;
    const flapRate = p.vy < -20 ? 22 : 12;
    const flap = perched ? 0.15 : Math.sin(time * flapRate);
    const tilt = perched ? 0 : Math.max(-0.4, Math.min(0.4, p.vy / 600));

    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(p.facing, 1);
    ctx.rotate(tilt);

    // Tail
    ctx.fillStyle = '#2f5d9a';
    ctx.beginPath();
    ctx.moveTo(-9, -1); ctx.lineTo(-18, -5); ctx.lineTo(-18, 4); ctx.lineTo(-9, 3);
    ctx.fill();
    // Far wing (behind the body)
    ctx.fillStyle = '#3e6fb0';
    drawWing(ctx, -flap * 0.8, -1);
    // Body
    ctx.fillStyle = tired ? '#d9e6ff' : '#6aa5f0';
    ctx.beginPath();
    ctx.ellipse(0, 0, 11, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    // Belly
    ctx.fillStyle = '#e8f1ff';
    ctx.beginPath();
    ctx.ellipse(2, 3, 7, 3, 0, 0, Math.PI * 2);
    ctx.fill();
    // Head, beak, eye
    ctx.fillStyle = '#6aa5f0';
    ctx.beginPath();
    ctx.arc(9, -4, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffc24a';
    ctx.beginPath();
    ctx.moveTo(13, -5); ctx.lineTo(19, -3); ctx.lineTo(13, -1);
    ctx.fill();
    ctx.fillStyle = '#111';
    ctx.beginPath(); ctx.arc(10.5, -5, 1.4, 0, Math.PI * 2); ctx.fill();
    // Near wing
    ctx.fillStyle = '#4a82cc';
    drawWing(ctx, flap, 1);
    // Feet when perched
    if (perched) {
      ctx.fillStyle = '#ffc24a';
      ctx.fillRect(-3, 6, 2, 4);
      ctx.fillRect(3, 6, 2, 4);
    }
    ctx.restore();
  },
};

// A wing hinged at the shoulder; flap goes from -1 (down) to 1 (up).
function drawWing(ctx, flap, side) {
  ctx.save();
  ctx.translate(-1, -2 + side);
  ctx.rotate(-flap * 0.9);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(-6, -14, -16, -10);
  ctx.quadraticCurveTo(-8, -4, -6, 2);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}
