// What the moles (the giant mole and the magma mole) share: walking, scrambling up one-block ledges, and digging.
// Loose ground (`g` tiles) holds them up like any other until they push into it: then they move through it any way
// they like, as if swimming, and stay where they are when you let go. It closes up behind them (tunnels.js draws that).
// A lava-proof one swims in lava too, floating with its back out of it.
// Falls don't hurt them; water deep enough to swim in turns them back.
import { input } from '../input.js';
import { waterAt, looseIn, lavaAt, lavaTop } from '../level.js';
import { HUMAN } from '../config.js';
import { approach, boxOf, roomFor } from '../physics.js';
import { steerX, inputX, inputY, controlLocked } from './common.js';

const TOUCH = 4; // how close loose ground must be to start digging into it

// The form's own state, kept on the player while it's one of these. The spells clear it.
const init = () => ({ walk: 0, lift: 0, want: 0, dt: 0, tilt: 0, leap: 0, lava: false });

// K: its numbers (config.js). look: { art(ctx, pose), ...anything else the form has }, where art draws the animal
// facing right with its feet at (0, 0). pose: { move, air, dig, lava, walk, attack (0 to 1 while attacking, else -1), time }
export function makeDigger(K, { art, glow, ...rest }) {
  const place = (ctx, p, g) => {
    const mid = p.h / 2;
    ctx.translate(p.x, p.y + g.lift - mid);
    ctx.scale(p.facing, 1);
    ctx.rotate(g.tilt);
    ctx.translate(0, mid);
    ctx.lineCap = ctx.lineJoin = 'round';
  };
  const poseOf = (p, g, time) => ({
    move: Math.hypot(p.vx, p.digging || g.lava ? p.vy : 0) > 15, air: !p.onGround && !p.digging && !g.lava, dig: p.digging, lava: g.lava,
    walk: g.walk, attack: p.swordT > 0 ? 1 - p.swordT / K.attackTime : -1, time,
  });
  return {
    w: K.w, h: K.h,
    digs: true,
    damageTaken: K.damageTaken,
    ...rest,

    update(p, dt) {
      p.inWater = p.headUnder = false;
      const g = p.mole ??= init();
      if (waterAt(p.x, p.y - p.h / 2)) return 'human';
      g.dt = dt;
      g.leap = Math.max(0, g.leap - dt);
      const locked = controlLocked(p);
      const sx = inputX(p) * !locked, sy = inputY() * !locked;
      g.want = sx;

      if (p.digging = digsNow(p, sx, sy)) {
        g.lava = false;
        p.digs = true;
        p.canCutJump = false;
        const n = Math.hypot(sx, sy) || 1;
        p.vx = approach(p.vx, (sx / n) * K.digSpeed, 1500, dt);
        p.vy = approach(p.vy, (sy / n) * K.digSpeed, 1500, dt);
      } else {
        p.digs = looseIn(boxOf(p)); // only grazing it: don't be thrown out of it
        g.lava = !!K.lavaSpeed && lavaAt(p.x, p.y - 1);
        steerX(p, g.lava ? K.lavaSpeed : K.walkSpeed, K.accel, dt);
        if (input.pressed('jump') && (p.onGround || g.lava)) {
          p.vy = -K.jumpSpeed;
          p.onGround = false;
          p.canCutJump = true;
          g.leap = 0.25;
        }
        if (p.canCutJump && !input.held('jump') && p.vy < -HUMAN.shortHopSpeed) p.vy = -HUMAN.shortHopSpeed;
        if (g.lava && g.leap <= 0) { // dives if you push down, else floats up
          const rise = (lavaTop(p.x, p.y - 1) + p.h * K.float - p.y) * 7;
          p.vy = approach(p.vy, sy > 0 ? K.lavaSpeed : Math.max(-K.lavaSpeed, Math.min(K.lavaSpeed, rise)), 2200, dt);
        } else p.vy = Math.min(HUMAN.maxFall, p.vy + HUMAN.gravity * dt);
      }

      if (K.attackTime && input.pressed('sword') && p.swordCd <= 0 && !locked) {
        p.swordT = K.attackTime;
        p.swordCd = K.attackCooldown;
      }
    },

    afterMove(p) {
      const g = p.mole;
      // Walking into a ledge one block high, or up the bank out of lava, it scrambles onto it.
      // The body moves at once; the drawing catches up (lift).
      if (g.want && !p.digging && (p.onGround || g.lava) && Math.abs(p.vx) < 1) {
        const nx = p.x + g.want * 4, room = (x, y) => roomFor(x, y, p.w, p.h, false, p.digs);
        if (!room(nx, p.y) && room(p.x, p.y - K.stepUp) && room(nx, p.y - K.stepUp)) {
          p.y -= K.stepUp;
          p.x = nx;
          g.lift += K.stepUp;
          if (g.lava) p.vy = 0;
        }
      }
      g.lift = Math.max(0, g.lift - g.dt * 190);
      const v = p.digging || g.lava ? Math.hypot(p.vx, p.vy) : p.onGround ? Math.abs(p.vx) : 0;
      g.walk += (v * g.dt) / 11;
      // Nose first: it leans the way it digs.
      const lean = p.digging && v > 30 ? Math.atan2(p.vy, Math.abs(p.vx) + 1) : 0;
      g.tilt += (Math.max(-1.35, Math.min(1.35, lean)) - g.tilt) * Math.min(1, g.dt * 12);
    },

    ...(K.attackTime && {
      attackBox(p) {
        if (p.swordT <= 0) return null;
        const x = p.facing > 0 ? p.x + p.w / 2 - 10 : p.x - p.w / 2 + 10 - K.attackReach;
        return { x, y: p.y - p.h / 2 - K.attackHeight / 2, w: K.attackReach, h: K.attackHeight };
      },
    }),

    draw(ctx, p, time) {
      const g = p.mole ??= init();
      ctx.save();
      place(ctx, p, g);
      art(ctx, poseOf(p, g, time));
      ctx.restore();
    },

    ...(glow && {
      drawLights(ctx, p, time) { // over the dark, and over the lava it swims in
        const g = p.mole ??= init();
        ctx.save();
        place(ctx, p, g);
        glow(ctx, poseOf(p, g, time));
        ctx.restore();
      },
    }),
  };
}

// Is it digging? Well inside loose ground, always. With only an edge in it, or up against it, when it pushes on.
function digsNow(p, sx, sy) {
  const b = boxOf(p);
  if (looseIn(b)) return !!(sx || sy) || looseIn({ x: b.x + b.w * 0.25, y: b.y + b.h * 0.25, w: b.w * 0.5, h: b.h * 0.5 });
  return (sx && looseIn({ x: sx > 0 ? b.x + b.w : b.x - TOUCH, y: b.y + 4, w: TOUCH, h: b.h - 8 }))
    || (sy > 0 && looseIn({ x: b.x + 4, y: p.y, w: b.w - 8, h: TOUCH }))
    || (sy < 0 && looseIn({ x: b.x + 4, y: b.y - TOUCH, w: b.w - 8, h: TOUCH }));
}

// A stubby leg with a great digging hand: a broad palm and long claws. (x, y): the shoulder. ph: where it is in the stride.
export function drawHand(ctx, pose, { x, y, ph, size: s, limb, palm, claw }) {
  const a = pose.walk + ph;
  let fx = x + 5 * s, fy = -2 * s;
  if (pose.dig) { fx = x + (8 + Math.cos(a * 1.3) * 7) * s; fy = y + (3 + Math.sin(a * 1.3) * 7) * s; } // scooping
  else if (pose.move) { fx += Math.sin(a) * 6 * s; fy -= Math.max(0, Math.cos(a)) * 4 * s; }
  ctx.strokeStyle = limb; ctx.lineWidth = 7 * s;
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(fx - 2 * s, fy - 2 * s); ctx.stroke();
  ctx.fillStyle = palm;
  ctx.beginPath(); ctx.ellipse(fx, fy - 0.5 * s, 5 * s, 3.4 * s, 0.1, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = claw; ctx.lineWidth = 1.8 * s;
  ctx.beginPath();
  for (let i = 0; i < 4; i++) { ctx.moveTo(fx + 3 * s, fy + (i * 1.6 - 3) * s); ctx.lineTo(fx + (8.5 - i * 0.6) * s, fy + (i * 1.7 - 2.5) * s); }
  ctx.stroke();
}
