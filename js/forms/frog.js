// Frog form (nature school level 8, see spells/frogForm.js): a giant tree frog, made for climbing the great tree. It leaps
// from bough to bough, swims, and only a very long fall hurts it (safeFall, see player.js). The sword button flicks out its
// tongue where you aim (straight ahead if the joystick is centred), and its skin is poison: what touches it is hurt (poison.js).
import { input } from '../input.js';
import { waterAt, isSolid } from '../level.js';
import { FROG as K, HUMAN, SWIM } from '../config.js';
import { approach } from '../physics.js';
import { steerX, inputY, aimDir, controlLocked } from './common.js';

const TAU = Math.PI * 2;
const C = { skin: '#5cc43c', dark: '#378a2a', belly: '#f2eeb0', spot: '#1f6fd0', toe: '#ff8a2a', eye: '#e8402a', tongue: '#ff7a94' };

// The form's own state: where the tongue shoots, how it lands. The spell clears it.
const init = () => ({ aim: { x: 1, y: 0 }, len: 0, hop: 0, squash: 0, air: false });

const mouth = (p) => ({ x: p.x + p.facing * 11, y: p.y - 21 });
// How far out the tongue is right now, 0 to its full length.
const reachNow = (p) => Math.sin(Math.PI * Math.max(0, Math.min(1, 1 - p.swordT / K.tongueTime))) * (p.frog?.len ?? 0);

function flick(p) {
  const g = p.frog, m = (g.aim = aimDir(p), mouth(p)); // aiming may turn it round first
  const most = K.tongueReach - 11;
  g.len = 12;
  while (g.len < most && !isSolid(m.x + g.aim.x * (g.len + 4), m.y + g.aim.y * (g.len + 4))) g.len += 6; // walls stop it
  p.swordT = K.tongueTime;
  p.swordCd = K.tongueCooldown;
}

export default {
  id: 'frog', w: K.w, h: K.h,
  canSword: true,
  attackName: 'Tongue',
  attackIcon: '<svg viewBox="0 0 24 24"><path d="M2 8c3-3 7-3 9 0l1 3c3 1 5 0 7-1a3 3 0 1 1 1.5 2.8c-3 2-6 2.5-9.5 1.2C9 17 5 17 2 15z"/><circle cx="6" cy="6" r="2.5"/></svg>',
  attackPower: K.attackPower,
  damageTaken: K.damageTaken,
  safeFall: K.safeFall,
  poison: K.poison,

  update(p, dt) {
    const g = p.frog ??= init();
    p.inWater = !!waterAt(p.x, p.y - p.h / 2);
    p.headUnder = !!waterAt(p.x, p.y - p.h + 4);
    const facing = p.facing;
    steerX(p, p.inWater ? K.swimSpeed : K.runSpeed, K.accel, dt);
    if (p.swordT > 0) p.facing = facing; // it can't turn round while its tongue is out

    if (input.pressed('jump')) {
      if (p.inWater || waterAt(p.x, p.y - 2)) {
        p.vy = p.headUnder ? -K.stroke : -SWIM.waterJump;
        p.onGround = p.canCutJump = false;
      } else if (p.onGround) {
        p.vy = -K.jumpSpeed;
        p.onGround = false;
        p.canCutJump = true;
        g.squash = -0.25;
      }
    }
    if (p.canCutJump && !input.held('jump') && p.vy < -HUMAN.shortHopSpeed) p.vy = -HUMAN.shortHopSpeed;

    if (input.pressed('sword') && p.swordCd <= 0) flick(p);

    if (p.inWater) {
      const dir = controlLocked(p) ? 0 : inputY();
      if (dir && (p.headUnder || dir > 0)) p.vy = approach(p.vy, dir * K.swimSpeed, K.accel * 0.6, dt);
      else p.vy = Math.min(p.vy + SWIM.gravity * dt, Math.max(SWIM.maxSink, p.vy - 1200 * dt)) * (1 - Math.min(1, dt * 1.5));
    } else p.vy = Math.min(p.vy + HUMAN.gravity * dt, HUMAN.maxFall);

    g.hop += Math.abs(p.vx) * dt / 26;
    g.squash *= Math.max(0, 1 - dt * 10);
  },

  afterMove(p) {
    const g = p.frog;
    if (p.onGround && g.air) g.squash = 0.3; // it lands softly
    g.air = !p.onGround;
  },

  // The sticky tip of the tongue.
  attackBox(p) {
    if (p.swordT <= 0 || !p.frog) return null;
    const m = mouth(p), r = reachNow(p), s = K.tongueSize;
    return { x: m.x + p.frog.aim.x * r - s / 2, y: m.y + p.frog.aim.y * r - s / 2, w: s, h: s };
  },

  draw(ctx, p, time) {
    const g = p.frog ??= init();
    const run = p.onGround && Math.abs(p.vx) > 20, air = !p.onGround && !p.inWater, swim = p.inWater && !p.onGround;
    const hop = run ? Math.abs(Math.sin(g.hop)) : 0; // on the ground it moves in little hops
    const kick = swim ? 0.5 + 0.5 * Math.sin(time * 7) : 0;
    const legs = air ? 1 : swim ? kick : hop * 0.7;  // how far the hind legs are stretched

    // The poison: a faint green vapour round it.
    for (let i = 0; i < 4; i++) {
      const k = (time * 0.6 + i / 4) % 1, a = i * 2.4 + time * 0.5;
      ctx.fillStyle = `rgba(190, 120, 255, ${0.35 * (1 - k)})`;
      ctx.beginPath(); ctx.arc(p.x + Math.cos(a) * 17, p.y - 12 - k * 24, 2 + k * 2.5, 0, TAU); ctx.fill();
    }

    if (p.swordT > 0) drawTongue(ctx, p);
    ctx.save();
    ctx.translate(p.x, p.y - hop * 7);
    ctx.scale(p.facing, 1);
    ctx.lineCap = ctx.lineJoin = 'round';
    if (air || swim) { ctx.translate(0, -15); ctx.rotate(Math.max(-0.6, Math.min(0.5, p.vy / 1100))); ctx.translate(0, 15); }
    const sq = g.squash;
    ctx.scale(1 + sq * 0.6, 1 - sq + (p.onGround && !run ? Math.sin(time * 2.6) * 0.015 : 0));

    leg(ctx, C.dark, legs, -3); // the far hind leg
    ctx.fillStyle = C.skin; // body: a fat drop, nose up
    ctx.beginPath(); ctx.moveTo(-17, -9);
    ctx.bezierCurveTo(-17, -20, -4, -27, 7, -27); ctx.bezierCurveTo(17, -27, 20, -20, 18, -16);
    ctx.bezierCurveTo(16, -8, 8, -3, -2, -3); ctx.bezierCurveTo(-11, -3, -17, -4, -17, -9); ctx.fill();
    const throat = 1 + (run || air ? 0 : 0.12 * Math.max(0, Math.sin(time * 4)));
    ctx.fillStyle = C.belly;
    ctx.beginPath(); ctx.ellipse(8, -10, 9 * throat, 6 * throat, -0.45, 0, TAU); ctx.fill();
    ctx.fillStyle = C.spot; // bright spots: a warning
    for (const [x, y, r] of [[-10, -14, 2.6], [-4, -20, 2.9], [-3, -11, 1.9], [3, -22, 1.8]]) { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); }
    ctx.strokeStyle = C.dark; ctx.lineWidth = 1.6; // a wide mouth
    ctx.beginPath(); ctx.moveTo(18.5, -17); ctx.quadraticCurveTo(12, -14, 5, -16.5); ctx.stroke();
    for (const [x, s] of [[5, 0.85], [10, 1]]) { // two great eyes on top
      ctx.fillStyle = C.skin; ctx.beginPath(); ctx.arc(x, -28, 5.6 * s, 0, TAU); ctx.fill();
      ctx.fillStyle = C.eye; ctx.beginPath(); ctx.arc(x + 1, -28.5, 4 * s, 0, TAU); ctx.fill();
      ctx.fillStyle = '#190b08'; ctx.beginPath(); ctx.ellipse(x + 1.8, -28.5, 1.1, 3 * s, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.fillRect(x + 2.4, -31, 1.3, 1.3);
    }
    leg(ctx, C.skin, legs, 0);
    // Front leg: under the chest, or reaching forward in a leap.
    const fx = air || swim ? 21 : 11 + hop * 6, fy = air || swim ? -5 : -1.5;
    ctx.strokeStyle = C.skin; ctx.lineWidth = 4.5;
    ctx.beginPath(); ctx.moveTo(6, -9); ctx.lineTo(fx - 2, fy - 4); ctx.lineTo(fx, fy); ctx.stroke();
    toes(ctx, fx, fy, 1);
    ctx.restore();
  },
};

// A hind leg, folded (k = 0) or stretched out behind (k = 1).
function leg(ctx, color, k, off) {
  const kx = -4 - k * 9 + off, ky = -13 + k * 7, fx = -9 - k * 17 + off, fy = -1.5 + k * 3;
  ctx.strokeStyle = color; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(-11 + off, -8); ctx.lineTo(kx, ky); ctx.stroke();
  ctx.lineWidth = 4.5;
  ctx.beginPath(); ctx.moveTo(kx, ky); ctx.lineTo(fx, fy); ctx.stroke();
  toes(ctx, fx, fy, k > 0.6 ? -1 : 1);
}

function toes(ctx, x, y, d) {
  ctx.fillStyle = C.toe;
  for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(x + d * (i * 3.2 - 1), y + (i === 1 ? 0.6 : 0), 2, 0, TAU); ctx.fill(); }
}

function drawTongue(ctx, p) {
  const m = mouth(p), a = p.frog.aim, r = reachNow(p), x = m.x + a.x * r, y = m.y + a.y * r;
  ctx.save();
  ctx.lineCap = 'round';
  ctx.strokeStyle = '#c84a68'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(m.x, m.y); ctx.lineTo(x, y); ctx.stroke();
  ctx.strokeStyle = C.tongue; ctx.lineWidth = 3.6; ctx.stroke();
  ctx.fillStyle = C.tongue; ctx.beginPath(); ctx.arc(x, y, 7, 0, TAU); ctx.fill();
  ctx.fillStyle = '#ffc4d0'; ctx.beginPath(); ctx.arc(x - 2, y - 2, 2.4, 0, TAU); ctx.fill();
  ctx.restore();
}
