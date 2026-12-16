// Blue phoenix form (sky school, see spells/phoenixForm.js): flies like the raven but its wings
// last twice as long (PHOENIX in config.js). It has no sword: the sword button makes it charge,
// a short burst of speed (aim it with the joystick) that strikes what it flies through, like a
// sword hit. While a phoenix, the spell bar holds just its own spell (Phoenix flame) and turning back.
import { input } from '../input.js';
import { waterAt } from '../level.js';
import { BIRD, PHOENIX } from '../config.js';
import { makeFlyer } from './bird.js';
import { inputX, inputY, controlLocked } from './common.js';
import { burst } from '../effects.js';

const flyer = makeFlyer({
  id: 'phoenix',
  flightTime: PHOENIX.flightTime,
  colors: {
    tail: '#6fc8ff', farWing: '#2058c8', body: '#3a86f0', tired: '#ffb4a0',
    belly: '#bfe6ff', beak: '#ffd24a', eye: '#ffffff', nearWing: '#4fa2ff', feet: '#ffd24a',
  },
  // Long flowing tail plumes.
  tail(ctx) {
    ctx.beginPath();
    ctx.moveTo(-9, -2); ctx.quadraticCurveTo(-20, -9, -28, -4); ctx.quadraticCurveTo(-20, -3, -9, 1);
    ctx.moveTo(-9, 0); ctx.quadraticCurveTo(-20, 1, -31, 4); ctx.quadraticCurveTo(-20, 6, -9, 3);
    ctx.fill();
  },
});

const drain = BIRD.maxStamina / PHOENIX.flightTime;

export default {
  ...flyer,
  spells: ['phoenixFlame'], // its own spell bar (plus turning back)
  canCharge: true,          // the sword button charges

  update(p, dt) {
    // Charging: rush on in a straight line until it ends (p.swordT counts it down).
    if (p.swordT > 0) {
      p.inWater = false;
      p.headUnder = false;
      if (waterAt(p.x, p.y - p.h / 2)) return 'human';
      p.vx = p.chargeDx * PHOENIX.chargeSpeed;
      p.vy = p.chargeDy * PHOENIX.chargeSpeed;
      if (!p.onGround) p.stamina = Math.max(0, p.stamina - dt * drain);
      return;
    }
    if (p.charging) { // just ended: ease out of the rush
      p.charging = false;
      p.vx *= 0.35; p.vy *= 0.35;
    }
    if (input.pressed('sword') && p.swordCd <= 0 && !controlLocked(p)) {
      inputX(p); // turn to the stick first
      let dx = p.facing, dy = inputY();
      const len = Math.hypot(dx, dy);
      p.chargeDx = dx / len; p.chargeDy = dy / len;
      p.swordT = PHOENIX.chargeTime;
      p.swordCd = PHOENIX.chargeCooldown;
      p.charging = true;
      p.onGround = false;
      burst(p.x, p.y - p.h / 2, '#9fd8ff', 12);
      return;
    }
    return flyer.update(p, dt);
  },

  // While charging, the whole body (and a little around it) strikes like a sword.
  attackBox(p) {
    if (p.swordT <= 0) return null;
    const r = PHOENIX.chargeReach;
    return { x: p.x - p.w / 2 - r, y: p.y - p.h - r, w: p.w + r * 2, h: p.h + r * 2 };
  },

  draw(ctx, p, time) {
    const cx = p.x, cy = p.y - p.h / 2;
    // A cool blue glow, brighter while charging, with a streak of fire behind a charge.
    const charging = p.swordT > 0;
    if (charging) {
      for (let i = 1; i <= 5; i++) {
        ctx.fillStyle = `rgba(90, 170, 255, ${0.4 - i * 0.07})`;
        ctx.beginPath();
        ctx.arc(cx - p.chargeDx * i * 9, cy - p.chargeDy * i * 9, 12 - i, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    const r = (charging ? 30 : 22) + Math.sin(time * 5) * 2;
    const glow = ctx.createRadialGradient(cx, cy, 3, cx, cy, r);
    glow.addColorStop(0, charging ? 'rgba(200, 235, 255, 0.6)' : 'rgba(120, 190, 255, 0.4)');
    glow.addColorStop(1, 'rgba(60, 140, 255, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();

    flyer.draw(ctx, p, time);

    // Flame crest on the head, flickering.
    ctx.save();
    ctx.translate(cx, cy - 1);
    ctx.scale(p.facing, 1);
    ctx.fillStyle = '#8fd6ff';
    for (let i = 0; i < 3; i++) {
      const h = 6 + Math.sin(time * 14 + i * 2) * 1.5;
      ctx.beginPath();
      ctx.moveTo(6 + i * 2, -7); ctx.lineTo(4 + i * 2.5, -7 - h); ctx.lineTo(9 + i * 2, -7);
      ctx.fill();
    }
    ctx.restore();
    // A few sparks drifting off.
    ctx.fillStyle = '#cfeeff';
    for (let i = 0; i < 3; i++) {
      const t = (time * 1.6 + i / 3) % 1;
      ctx.globalAlpha = 1 - t;
      ctx.fillRect(cx - p.facing * (10 + t * 18) + Math.sin(time * 7 + i) * 3, cy + 2 - t * 12, 2, 2);
    }
    ctx.globalAlpha = 1;
  },
};
