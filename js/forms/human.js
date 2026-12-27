// Human form: runs, jumps, swims (with limited breath) and swings the sword.
import { input } from '../input.js';
import { waterAt } from '../level.js';
import { HUMAN, SWIM, SWORD, LEVITATION } from '../config.js';
import { approach } from '../physics.js';
import { steerX, inputY, controlLocked, breakCover } from './common.js';
import { swingingBlade, bladeBox, drawBlade } from '../blades.js';

// The sword's hit box while swinging, or null.
export function swordBox(p) {
  if (p.swordT <= 0 || (p.form !== 'human' && p.form !== 'god')) return null; // God mode keeps the sword
  if (swingingBlade(p)) return bladeBox(p);
  const x = p.facing > 0 ? p.x + p.w / 2 - 4 : p.x - p.w / 2 + 4 - SWORD.reach;
  return { x, y: p.y - p.h + 4, w: SWORD.reach, h: 26 };
}

function swingSword(p) {
  if (!input.pressed('sword') || p.swordCd > 0) return;
  p.blade = null;
  breakCover(p);
  p.swordT = SWORD.time;
  p.swordCd = SWORD.cooldown;
}

// The Levitation spell: float in any direction (jump rises too), hovering when you let go.
function levitate(p, dt) {
  steerX(p, LEVITATION.speed, LEVITATION.accel, dt);
  const dy = input.held('jump') ? -1 : inputY();
  // After a hit you can't steer, but the spell still steadies you.
  const target = controlLocked(p) || !dy ? 0 : dy < 0 ? -LEVITATION.climb : LEVITATION.sink;
  p.vy = approach(p.vy, target, LEVITATION.accel, dt);
  swingSword(p);
}

// Levitation's glow: soft light round the body and rings of wind turning under the feet.
// It flickers when the spell is about to run out.
function drawLevitation(ctx, p, time) {
  if (p.levitate < LEVITATION.warnTime && Math.floor(time * 8) % 2) return;
  const cy = p.y - p.h / 2, r = p.h * 0.85 + Math.sin(time * 3) * 2;
  const glow = ctx.createRadialGradient(p.x, cy, 4, p.x, cy, r);
  glow.addColorStop(0, 'rgba(215, 200, 255, 0.45)');
  glow.addColorStop(1, 'rgba(190, 165, 255, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(p.x, cy, r, 0, Math.PI * 2); ctx.fill();
  ctx.lineWidth = 2;
  for (let i = 0; i < 3; i++) {
    const a = time * (5 - i) + i * 2, w = 17 - i * 4;
    ctx.strokeStyle = `rgba(235, 225, 255, ${0.9 - i * 0.22})`;
    ctx.beginPath(); ctx.ellipse(p.x, p.y + 4 + i * 5, w, w * 0.25, 0, a, a + 4.4); ctx.stroke();
  }
}

export default {
  id: 'human',
  w: HUMAN.w, h: HUMAN.h,
  canSword: true,

  update(p, dt) {
    // Water: the body counts as in water when its middle is submerged.
    p.inWater = !!waterAt(p.x, p.y - p.h / 2);
    p.headUnder = !!waterAt(p.x, p.y - p.h + 4);
    const feetInWater = !!waterAt(p.x, p.y - 2);
    if (p.levitate > 0 && !p.inWater) { levitate(p, dt); return; }

    steerX(p, p.inWater ? SWIM.speed : HUMAN.runSpeed, p.inWater ? HUMAN.accel * SWIM.accelFactor : HUMAN.accel, dt);

    // Jump / swim stroke
    if (input.pressed('jump')) {
      if (p.inWater || feetInWater) {
        p.vy = p.headUnder ? -SWIM.stroke : -SWIM.waterJump;
        p.onGround = false;
        p.canCutJump = false; // a quick tap still leaps fully out of the water
      } else if (p.onGround) {
        p.vy = -HUMAN.jumpSpeed;
        p.onGround = false;
        p.canCutJump = true;
      }
    }
    if (p.canCutJump && !input.held('jump') && p.vy < -HUMAN.shortHopSpeed) p.vy = -HUMAN.shortHopSpeed;
    // High jump spell: holding the spell button gives the full leap; letting go cuts it short.
    if (p.leapCut && (p.vy >= 0 || p.inWater)) p.leapCut = false;
    if (p.leapCut && !input.held('cast')) { p.leapCut = false; p.vy = Math.max(p.vy, -HUMAN.shortHopSpeed); }

    swingSword(p);

    if (p.inWater) {
      p.vy += SWIM.gravity * dt;
      if (p.vy > SWIM.maxSink) p.vy = Math.max(SWIM.maxSink, p.vy - 1200 * dt); // water slows a fall
      p.vy *= 1 - Math.min(1, dt * 1.5); // drag
    } else {
      p.vy = Math.min(p.vy + HUMAN.gravity * dt, HUMAN.maxFall);
    }
  },

  draw(ctx, p, time) {
    const W = p.w, H = p.h;
    const left = p.x - W / 2, top = p.y - H;
    if (p.levitate > 0) drawLevitation(ctx, p, time);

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

    // Water breathing: a bubble of air round the head, flickering as it's about to run out
    if (p.form === 'human' && p.waterBreath > 0 && (p.waterBreath > 5 || Math.floor(time * 6) % 2)) {
      const r = 13 + Math.sin(time * 3) * 0.6;
      ctx.fillStyle = 'rgba(150, 255, 225, 0.18)';
      ctx.strokeStyle = 'rgba(200, 255, 240, 0.8)';
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(p.x, top + 6, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(p.x, top + 6, r - 3.5, -2.6, -1.8); ctx.stroke(); // a glint
    }

    const sb = !swingingBlade(p) && swordBox(p); // a magic blade is drawn in drawLights
    if (sb) {
      const t = 1 - p.swordT / SWORD.time;
      ctx.save();
      ctx.translate(p.x + p.facing * 6, top + 18);
      ctx.scale(p.facing, 1);
      ctx.rotate(-1.3 + t * 2.0); // swing from up to forward-down
      ctx.fillStyle = p.ambush ? '#c9b4ff' : '#d8e4f0'; // violet: struck from hiding
      ctx.fillRect(4, -3, SWORD.reach, 6);
      ctx.fillStyle = '#7a5a2a';
      ctx.fillRect(-2, -5, 7, 10);
      ctx.restore();
      // Swipe arc
      ctx.strokeStyle = 'rgba(220,235,255,0.5)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      const cx = p.x + p.facing * 6, cy = top + 18;
      if (p.facing > 0) ctx.arc(cx, cy, SWORD.reach + 6, -1.3, -1.3 + t * 2.0);
      else ctx.arc(cx, cy, SWORD.reach + 6, Math.PI + 1.3 - t * 2.0, Math.PI + 1.3);
      ctx.stroke();
    } else {
      // Sheathed sword on the back
      ctx.fillStyle = '#9aa8b8';
      ctx.fillRect(p.facing > 0 ? left - 2 : left + W - 2, top + 10, 4, 20);
    }
  },

  drawLights: drawBlade,
};
