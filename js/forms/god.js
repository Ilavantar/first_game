// God mode form (Test mode only, see spells/godMode.js): a glowing human who flies in any
// direction with no stamina limit, hovers when you let go, goes under water without needing
// air, and can't be hurt. The sword still works. Cast again to turn back into a human.
import { input } from '../input.js';
import { GOD, HUMAN, SWORD } from '../config.js';
import { approach } from '../physics.js';
import { steerX, inputY, controlLocked } from './common.js';
import human from './human.js';

export default {
  id: 'god',
  w: HUMAN.w, h: HUMAN.h,
  canSword: true,
  breathesWater: true,
  immortal: true,
  windproof: true,

  update(p, dt) {
    p.inWater = false;
    p.headUnder = false;
    steerX(p, GOD.speed, GOD.accel, dt);
    let dy = inputY();
    if (input.held('jump')) dy = -1;
    if (!controlLocked(p)) p.vy = approach(p.vy, dy * GOD.speed, GOD.accel, dt); // no input: hover in place

    if (input.pressed('sword') && p.swordCd <= 0) {
      p.swordT = SWORD.time;
      p.swordCd = SWORD.cooldown;
    }
  },

  draw(ctx, p, time) {
    const cx = p.x, cy = p.y - p.h / 2;
    // Golden aura, gently pulsing
    const r = p.h * 0.9 + Math.sin(time * 4) * 3;
    const glow = ctx.createRadialGradient(cx, cy, 4, cx, cy, r);
    glow.addColorStop(0, 'rgba(255, 230, 140, 0.55)');
    glow.addColorStop(1, 'rgba(255, 200, 80, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();

    human.draw(ctx, p, time);

    // Halo above the head
    ctx.strokeStyle = '#ffe08a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(p.x, p.y - p.h - 5 + Math.sin(time * 3) * 1.5, 8, 2.5, 0, 0, Math.PI * 2);
    ctx.stroke();
  },
};
