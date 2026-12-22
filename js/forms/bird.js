// Bird form: flies in any direction with the joystick (jump also flaps upward).
// Flying tires the wings: stamina drains in the air and refills while perched.
// When it runs out, or the bird touches water, you turn back into a human.
// makeFlyer() builds other flying forms (the white raven) with their own look and stamina drain.
import { input } from '../input.js';
import { waterAt } from '../level.js';
import { BIRD } from '../config.js';
import { approach } from '../physics.js';
import { steerX, inputY, controlLocked } from './common.js';

const BLUE = {
  tail: '#2f5d9a', farWing: '#3e6fb0', body: '#6aa5f0', tired: '#d9e6ff',
  belly: '#e8f1ff', beak: '#ffc24a', eye: '#111', nearWing: '#4a82cc', feet: '#ffc24a',
};

export default makeFlyer({ id: 'bird', flightTime: BIRD.maxStamina, colors: BLUE });

// A flying form. flightTime: seconds of flight on full stamina (the bar is shared with the bird,
// so a longer flight time just drains it more slowly). Optional: `tail(ctx)` draws a different tail,
// `pace(p)` how many times the bird's speed it flies at, `tireless(p)` whether its wings are resting in flight
// right now (both: the paradise bird).
export function makeFlyer({ id, flightTime, colors: c, tail, pace = () => 1, tireless = () => false }) {
  const drain = BIRD.maxStamina / flightTime;
  return {
    id,
    w: BIRD.w, h: BIRD.h,
    flies: true,

    update(p, dt) {
      p.inWater = false;
      p.headUnder = false;
      if (waterAt(p.x, p.y - p.h / 2)) return 'human';

      const k = pace(p);
      steerX(p, BIRD.speed * k, BIRD.accel * k, dt);
      let dy = inputY();
      if (input.held('jump')) dy = -1;
      if (!controlLocked(p)) {
        const target = dy < 0 ? -BIRD.climb * k : dy > 0 ? BIRD.dive * k : BIRD.glide;
        p.vy = approach(p.vy, target, BIRD.accel * k, dt);
      }

      if (!p.onGround && !tireless(p)) {
        p.stamina = Math.max(0, p.stamina - dt * drain);
        if (p.stamina <= 0) {
          p.vy = Math.min(p.vy, 0);
          return 'human';
        }
      }
    },

    draw(ctx, p, time) {
      const cx = p.x, cy = p.y - p.h / 2 - 1;
      const perched = p.onGround;
      const tired = p.stamina < BIRD.maxStamina / 4 && Math.floor(time * 8) % 2;
      const flapRate = p.vy < -20 ? 22 : 12;
      const flap = perched ? 0.15 : Math.sin(time * flapRate);
      const tilt = perched ? 0 : Math.max(-0.4, Math.min(0.4, p.vy / 600));

      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(p.facing, 1);
      ctx.rotate(tilt);

      // Tail
      ctx.fillStyle = c.tail;
      if (tail) tail(ctx);
      else {
        ctx.beginPath();
        ctx.moveTo(-9, -1); ctx.lineTo(-18, -5); ctx.lineTo(-18, 4); ctx.lineTo(-9, 3);
        ctx.fill();
      }
      // Far wing (behind the body)
      ctx.fillStyle = c.farWing;
      drawWing(ctx, -flap * 0.8, -1);
      // Body
      ctx.fillStyle = tired ? c.tired : c.body;
      ctx.beginPath();
      ctx.ellipse(0, 0, 11, 7, 0, 0, Math.PI * 2);
      ctx.fill();
      // Belly
      ctx.fillStyle = c.belly;
      ctx.beginPath();
      ctx.ellipse(2, 3, 7, 3, 0, 0, Math.PI * 2);
      ctx.fill();
      // Head, beak, eye
      ctx.fillStyle = c.body;
      ctx.beginPath();
      ctx.arc(9, -4, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = c.beak;
      ctx.beginPath();
      ctx.moveTo(13, -5); ctx.lineTo(19, -3); ctx.lineTo(13, -1);
      ctx.fill();
      ctx.fillStyle = c.eye;
      ctx.beginPath(); ctx.arc(10.5, -5, 1.4, 0, Math.PI * 2); ctx.fill();
      // Near wing
      ctx.fillStyle = c.nearWing;
      drawWing(ctx, flap, 1);
      // Feet when perched
      if (perched) {
        ctx.fillStyle = c.feet;
        ctx.fillRect(-3, 6, 2, 4);
        ctx.fillRect(3, 6, 2, 4);
      }
      ctx.restore();
    },
  };
}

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
