// What the four-legged land forms (the wolf, the mountain lion) share: running, jumping, bounding up
// one-block ledges without slowing down, the sword-button attack, and how their legs move.
// Falls don't hurt them (only a human falls hard); water deep enough to swim in turns them back.
import { input } from '../input.js';
import { waterAt } from '../level.js';
import { HUMAN } from '../config.js';
import { roomFor } from '../physics.js';
import { steerX, inputX, controlLocked } from './common.js';

// The form's own state, kept on the player while it's one of these. The spells clear it.
const init = () => ({ stride: 0, lift: 0, want: 0, vx: 0, dt: 0 });

// Builds a form. K: its numbers (config.js). look: { id, attackName, attackIcon, art(ctx, pose) }, where
// art draws the animal facing right with its feet at (0, 0).
// pose: { run, air, stride, attack (0 to 1 while attacking, else -1), time }
export function makeRunner(K, { id, attackName, attackIcon, art }) {
  return {
    id, w: K.w, h: K.h,
    canSword: true,
    attackName, attackIcon,
    attackPower: K.attackPower,

    update(p, dt) {
      p.inWater = false;
      p.headUnder = false;
      const g = p.runner ??= init();
      if (waterAt(p.x, p.y - p.h / 2)) return 'human';

      g.dt = dt;
      g.want = controlLocked(p) ? 0 : inputX(p);
      steerX(p, K.runSpeed, K.accel, dt);
      if (input.pressed('jump') && p.onGround) {
        p.vy = -K.jumpSpeed;
        p.onGround = false;
        p.canCutJump = true;
      }
      if (p.canCutJump && !input.held('jump') && p.vy < -HUMAN.shortHopSpeed) p.vy = -HUMAN.shortHopSpeed;
      p.vy = Math.min(HUMAN.maxFall, p.vy + HUMAN.gravity * dt);

      if (input.pressed('sword') && p.swordCd <= 0) {
        p.swordT = K.attackTime;
        p.swordCd = K.attackCooldown;
      }
      g.vx = p.vx;
    },

    afterMove(p) {
      const g = p.runner;
      // Running into a ledge one block high, it bounds up onto it and keeps its speed.
      // The body moves at once; the drawing catches up (lift).
      if (g.want && p.onGround && p.vx === 0) {
        const nx = p.x + g.want * 4;
        if (!roomFor(nx, p.y, p.w, p.h) && roomFor(p.x, p.y - K.stepUp, p.w, p.h) && roomFor(nx, p.y - K.stepUp, p.w, p.h)) {
          p.y -= K.stepUp;
          p.x = nx;
          p.vx = g.vx;
          g.lift = Math.min(K.stepUp, g.lift + K.stepUp);
        }
      }
      g.lift *= Math.max(0, 1 - g.dt * 18);
      if (p.onGround) g.stride += Math.abs(p.vx) * g.dt / 17;
    },

    attackBox(p) {
      if (p.swordT <= 0) return null;
      const x = p.facing > 0 ? p.x + p.w / 2 - 6 : p.x - p.w / 2 + 6 - K.attackReach;
      return { x, y: p.y - p.h / 2 - K.attackHeight / 2, w: K.attackReach, h: K.attackHeight };
    },

    draw(ctx, p, time) {
      const g = p.runner ??= init();
      const run = p.onGround && Math.abs(p.vx) > 20, air = !p.onGround;
      const attack = p.swordT > 0 ? 1 - p.swordT / K.attackTime : -1;
      ctx.save();
      ctx.translate(p.x, p.y + g.lift);
      ctx.scale(p.facing, 1);
      ctx.lineCap = ctx.lineJoin = 'round';
      if (air) { // nose up as it leaps, down as it falls
        ctx.translate(0, -16);
        ctx.rotate(Math.max(-0.35, Math.min(0.3, p.vy / 1500)));
        ctx.translate(0, 16);
      }
      art(ctx, { run, air, stride: g.stride, attack, time });
      ctx.restore();
    },
  };
}

// How far the body rises and rocks with each bound of the gallop.
export const bodyBob = ({ run, stride, time }) => (run ? -Math.abs(Math.sin(stride)) * 2.5 : Math.sin(time * 2.2) * 0.4);
export const bodyRock = ({ run, stride }) => (run ? Math.sin(stride) * 0.06 : 0);

// One leg, from the hip or shoulder (x, y) to the paw on the ground. ph: where it is in the stride.
// hind legs bend backwards at the hock. thick: its width at the top.
export function drawLeg(ctx, pose, { x, y, hind = false, ph = 0, thick = 6, color, paw, reach = 0, raise = 0 }) {
  let fx = x + (hind ? -2 : 1), fy = -2;
  if (pose.run) {
    const a = pose.stride + ph + (hind ? Math.PI * 0.8 : 0);
    fx += Math.sin(a) * 11;
    fy -= Math.max(0, Math.cos(a)) * 7;
  } else if (pose.air) { // stretched out in a leap
    fx += hind ? -10 : 10;
    fy -= 4 + ph * 4;
  }
  fx += reach; fy -= raise;
  const kx = (x + fx) / 2 + (hind ? -4 : 1.5), ky = (y + fy) / 2 + (hind ? 1 : 0);
  ctx.strokeStyle = color;
  ctx.lineWidth = thick;
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(kx, ky); ctx.stroke();
  ctx.lineWidth = thick * 0.62;
  ctx.beginPath(); ctx.moveTo(kx, ky); ctx.lineTo(fx, fy); ctx.stroke();
  ctx.fillStyle = paw;
  ctx.beginPath(); ctx.ellipse(fx + 1.5, fy + 0.2, 3.4, 2, 0, 0, Math.PI * 2); ctx.fill();
}

// The red scarf that shows it's you (the colour of your cape), its ends streaming behind.
export function drawScarf(ctx, pose, x, y) {
  const wave = Math.sin(pose.time * (pose.run || pose.air ? 14 : 3)) * (pose.run || pose.air ? 2.5 : 1);
  const back = pose.run || pose.air ? 13 : 5, drop = pose.run || pose.air ? 1 : 9;
  ctx.strokeStyle = '#8e2c39';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(x - 4, y - 4); ctx.quadraticCurveTo(x - 4 - back / 2, y - 6 + wave, x - 4 - back, y - 4 + drop - wave); ctx.stroke();
  ctx.strokeStyle = '#b23a48';
  ctx.lineWidth = 4.5;
  ctx.beginPath(); ctx.moveTo(x - 5, y - 5); ctx.quadraticCurveTo(x + 1, y + 1, x + 5, y + 6); ctx.stroke();
}
