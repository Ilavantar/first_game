// Mouse form: a tiny body that fits through the tiny tunnels ('m' tiles) and slips past the
// giants unseen. It runs and hops but can't swim: touching water turns you back into a human.
import { input } from '../input.js';
import { waterAt } from '../level.js';
import { MOUSE, HUMAN } from '../config.js';
import { steerX } from './common.js';

export default {
  id: 'mouse',
  w: MOUSE.w, h: MOUSE.h,
  tiny: true, // fits through tiny tunnels (see solidsIn in level.js)

  update(p, dt) {
    p.inWater = false;
    p.headUnder = false;
    if (waterAt(p.x, p.y - 2)) return 'human';
    steerX(p, MOUSE.speed, MOUSE.accel, dt);
    if (input.pressed('jump') && p.onGround) { p.vy = -MOUSE.jumpSpeed; p.onGround = false; }
    p.vy = Math.min(HUMAN.maxFall, p.vy + HUMAN.gravity * dt);
  },

  draw(ctx, p, time) {
    const running = Math.abs(p.vx) > 20 && p.onGround;
    const bob = running ? Math.abs(Math.sin(time * 22)) * 1.2 : 0;
    ctx.save();
    ctx.translate(p.x, p.y - bob);
    ctx.scale(p.facing, 1);
    // Tail, curling behind
    ctx.strokeStyle = '#c98a8a'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(-7, -3);
    ctx.quadraticCurveTo(-14, -2 + Math.sin(time * 6) * 2, -16, -8); ctx.stroke();
    // Body and head
    ctx.fillStyle = '#9a9aa6';
    ctx.beginPath(); ctx.ellipse(-1, -4.5, 8, 4.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(6, -4, 4, 3.2, 0.3, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#c4c4ce'; // belly
    ctx.beginPath(); ctx.ellipse(0, -2, 5, 2, 0, 0, Math.PI * 2); ctx.fill();
    // Ear, eye, nose
    ctx.fillStyle = '#e4a8b4';
    ctx.beginPath(); ctx.arc(4, -8, 2.4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#111';
    ctx.fillRect(7, -6, 1.5, 1.5);
    ctx.fillStyle = '#e48a9a';
    ctx.fillRect(9.5, -4.5, 1.5, 1.5);
    // Feet
    const step = running ? Math.sin(time * 22) * 2 : 0;
    ctx.fillStyle = '#e4a8b4';
    ctx.fillRect(-5 + step, -1, 2, 1); ctx.fillRect(3 - step, -1, 2, 1);
    ctx.restore();
  },
};
