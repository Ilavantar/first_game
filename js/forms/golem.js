// Earth golem form (nature school level 7, see spells/golemForm.js): a hulking golem of mossy
// stone with glowing green runes. It plods along slowly and can't jump (it can only heave itself
// up a ledge one block high as it walks into it), but it's hard to hurt and never knocked back,
// and every shot fired at it (quills, globs, drake fire) bounces off its stone. The sword button
// slams a stone fist, and its own spells are Earthquake and Boulder. Its blows count many times
// over (GOLEM.punchPower, QUAKE.power, BOULDER.power).
import { input } from '../input.js';
import { waterAt } from '../level.js';
import { GOLEM, HUMAN } from '../config.js';
import { approach, roomFor } from '../physics.js';
import { inputX, controlLocked } from './common.js';

const C = {
  stone: '#8a8577', dark: '#5a564c', deep: '#3e3b34', light: '#aaa594',
  moss: '#5d8c36', mossLight: '#8cc152', flower: '#f2d14a', rune: '140, 255, 150',
};

const mix = (a, b, k) => a + (b - a) * k;
const SCALE = GOLEM.h / 58; // the drawing is laid out 58 tall

// The golem's own state, kept on the player while it's this form.
function init() {
  return { walk: 0, want: 0, lift: 0, slamT: 0, throwT: 0, dt: 0 };
}

export default {
  id: 'golem',
  w: GOLEM.w, h: GOLEM.h,
  canSword: true,                     // the sword button slams a fist (attackBox below)
  attackName: 'Stone fist',
  attackIcon: '<svg viewBox="0 0 24 24"><path d="M5 9c0-2 1-3 3-3h9c2 0 3 1 3 3v6c0 3-2 5-5 5H9c-2 0-4-2-4-4zm3-1v4h2V8zm4 0v4h2V8zm4 0v4h2V8z" fill-rule="evenodd"/><path d="M1 12h3M1 8l3 2M1 16l3-2" stroke="#f4efe6" stroke-width="1.6"/></svg>',
  attackPower: GOLEM.punchPower,      // one punch counts as many sword hits
  spells: ['earthquake', 'boulder'],  // its own spell bar (plus turning back)
  damageTaken: GOLEM.damageTaken,     // hits barely hurt it...
  steady: true,                       // ...it's never knocked back...
  shotProof: true,                    // ...and shots fired at it bounce off its stone

  update(p, dt) {
    p.inWater = false;
    p.headUnder = false;
    if (!p.golem) p.golem = init();
    const g = p.golem;
    g.dt = dt;
    if (waterAt(p.x, p.y - p.h / 2)) return 'human';

    // A slow plod. No jumping: the jump button does nothing.
    const dir = inputX(p);
    g.want = controlLocked(p) ? 0 : dir;
    if (!controlLocked(p)) p.vx = approach(p.vx, dir * GOLEM.walkSpeed, GOLEM.accel, dt);
    p.vy = Math.min(HUMAN.maxFall, p.vy + HUMAN.gravity * dt);

    if (input.pressed('sword') && p.swordCd <= 0 && !controlLocked(p)) {
      p.swordT = GOLEM.punchTime;
      p.swordCd = GOLEM.punchCooldown;
    }
  },

  afterMove(p) {
    const g = p.golem;
    if (!g) return;
    const dt = g.dt;
    // Walking into a ledge one block high, it heaves itself up onto it (no higher: it can't jump).
    // The body moves at once; the drawing catches up (lift), so it looks like a climb.
    if (g.want && p.onGround && Math.abs(p.vx) < 1) {
      const nx = p.x + g.want * 4;
      if (!roomFor(nx, p.y, p.w, p.h) && roomFor(nx, p.y - GOLEM.stepUp, p.w, p.h)) {
        p.y -= GOLEM.stepUp;
        p.x = nx;
        g.lift += GOLEM.stepUp;
      }
    }
    g.lift = Math.max(0, g.lift - dt * 140);
    if (p.onGround) g.walk += dt * Math.abs(p.vx) / 13;
    g.slamT -= dt;
    g.throwT -= dt;
  },

  // The fist: a big box in front of its body, from above its head down to its feet.
  attackBox(p) {
    if (p.swordT <= 0) return null;
    const x = p.facing > 0 ? p.x + p.w / 2 - 10 : p.x - p.w / 2 + 10 - GOLEM.punchReach;
    return { x, y: p.y - p.h / 2 - GOLEM.punchHeight / 2, w: GOLEM.punchReach, h: GOLEM.punchHeight };
  },

  draw(ctx, p, time) {
    if (!p.golem) p.golem = init();
    const g = p.golem;
    const moving = p.onGround && Math.abs(p.vx) > 8;
    const step = moving ? Math.sin(g.walk) : 0;
    ctx.save();
    ctx.translate(p.x, p.y + g.lift);
    ctx.scale(p.facing * SCALE, SCALE); // drawn at 58 tall, scaled up to its body
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // Each heavy step jolts the body; standing, it breathes slowly (a grinding of stone).
    const bob = moving ? Math.abs(step) * 2.2 : Math.sin(time * 1.4) * 0.6;
    // Slamming the ground (Earthquake): it rears up, then crouches as both fists come down.
    const slam = g.slamT > 0 ? 1 - g.slamT / 0.45 : -1;
    const crouch = slam >= 0 ? (slam < 0.4 ? -3 * (slam / 0.4) : 6 * Math.sin(Math.PI * Math.min(1, (slam - 0.4) / 0.6))) : 0;

    drawLeg(ctx, -9, step, moving, true);
    // The far arm, behind the body.
    const farHand = handPos(g, p, -1, step, slam);
    drawArm(ctx, { x: -14, y: -44 + bob + crouch }, farHand, true);

    ctx.save();
    ctx.translate(0, bob + crouch);
    drawBody(ctx, time);
    ctx.restore();

    drawLeg(ctx, 7, -step, moving, false);
    const nearHand = handPos(g, p, 1, step, slam);
    drawArm(ctx, { x: 10, y: -42 + bob + crouch }, nearHand, false);
    // The head, sunk low between its shoulders, in front of them.
    ctx.save();
    ctx.translate(0, bob + crouch);
    drawHead(ctx, time, g);
    ctx.restore();
    if (p.swordT > 0) drawImpact(ctx, 1 - p.swordT / GOLEM.punchTime);
    ctx.restore();
  },
};

// Where a hand is (local coordinates, facing right): hanging low and swinging with each step,
// thrust forward in a punch, raised over its head to throw a boulder, or brought down in a slam.
function handPos(g, p, side, step, slam) {
  let hand = { x: side > 0 ? 16 - step * 4 : -10 + step * 4, y: -14 };
  if (side > 0 && p.swordT > 0) {
    const k = Math.sin(Math.PI * (1 - p.swordT / GOLEM.punchTime));
    hand = { x: mix(hand.x, 46, k), y: mix(hand.y, -32, k) };
  }
  if (side > 0 && g.throwT > 0) {
    const k = 1 - g.throwT / 0.4; // up behind the head, then hurled forward
    hand = k < 0.5 ? { x: mix(16, -4, k * 2), y: mix(-14, -76, k * 2) } : { x: mix(-4, 36, (k - 0.5) * 2), y: mix(-76, -46, (k - 0.5) * 2) };
  }
  if (slam >= 0) {
    const up = slam < 0.4 ? slam / 0.4 : 1 - (slam - 0.4) / 0.6; // raised, then pounded into the ground
    hand = { x: mix(side > 0 ? 18 : 10, side > 0 ? 8 : 2, up), y: slam < 0.4 ? mix(-14, -78, up) : mix(-2, -78, up) };
  }
  return hand;
}

// A rough lump of rock: a rounded box with its corners knocked off unevenly.
function rock(ctx, x, y, w, h, r, fill, edge) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r * 0.7, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r * 0.8);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r * 0.8, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r * 0.7);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  if (edge) { ctx.strokeStyle = edge; ctx.lineWidth = 2; ctx.stroke(); }
}

// A stumpy pillar of a leg with a broad stone foot, lifted a little on each step.
function drawLeg(ctx, x, step, moving, far) {
  const lift = moving ? Math.max(0, step) * 4 : 0;
  const fx = x + (moving ? step * 5 : 0);
  rock(ctx, fx - 7, -22 - lift, 14, 18, 4, far ? C.dark : C.stone, C.deep);
  rock(ctx, fx - 8, -7 - lift, 19, 7, 3, far ? C.deep : C.dark, C.deep); // the foot
}

// A thick arm of stacked stones from the shoulder to a huge fist.
function drawArm(ctx, S, H, far) {
  const E = { x: (S.x + H.x) / 2 + (far ? -2 : -5), y: (S.y + H.y) / 2 + 2 }; // elbow
  ctx.strokeStyle = C.deep;
  ctx.lineWidth = 15;
  ctx.beginPath(); ctx.moveTo(S.x, S.y); ctx.lineTo(E.x, E.y); ctx.lineTo(H.x, H.y); ctx.stroke();
  ctx.strokeStyle = far ? C.dark : C.stone;
  ctx.lineWidth = 11;
  ctx.beginPath(); ctx.moveTo(S.x, S.y); ctx.lineTo(E.x, E.y); ctx.lineTo(H.x, H.y); ctx.stroke();
  // A boulder for a shoulder, mossy on top (the near one).
  rock(ctx, S.x - 10, S.y - 9, 20, 17, 6, far ? C.dark : C.stone, C.deep);
  if (!far) {
    ctx.fillStyle = C.moss;
    ctx.beginPath(); ctx.ellipse(S.x, S.y - 7, 10, 4, 0, Math.PI, 0); ctx.fill();
    ctx.fillStyle = C.mossLight;
    ctx.beginPath(); ctx.ellipse(S.x - 2, S.y - 8, 5, 2, 0, Math.PI, 0); ctx.fill();
  }
  // The fist: a great square stone with knuckle lines.
  rock(ctx, H.x - 9, H.y - 9, 18, 18, 5, far ? C.dark : C.light, C.deep);
  if (!far) {
    ctx.strokeStyle = C.dark;
    ctx.lineWidth = 1.2;
    for (let i = -3; i <= 3; i += 3) { ctx.beginPath(); ctx.moveTo(H.x + 4, H.y + i); ctx.lineTo(H.x + 8, H.y + i); ctx.stroke(); }
  }
}

// The great boulder of a chest and belly, cracked, with glowing green runes, moss and a flower.
function drawBody(ctx, time) {
  rock(ctx, -18, -50, 36, 34, 10, C.stone, C.deep);
  // Lighter face of the stone, and the cracks.
  ctx.fillStyle = C.light;
  ctx.beginPath(); ctx.moveTo(-12, -46); ctx.lineTo(10, -47); ctx.lineTo(14, -38); ctx.lineTo(-8, -36); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = C.dark;
  ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.moveTo(-16, -30); ctx.lineTo(-9, -27); ctx.lineTo(-11, -20); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(16, -26); ctx.lineTo(11, -24); ctx.stroke();
  // The runes on its chest pulse with the magic that holds it together.
  const k = 0.55 + Math.sin(time * 2.2) * 0.25;
  ctx.strokeStyle = `rgba(${C.rune}, ${k * 0.35})`;
  ctx.lineWidth = 5;
  runes(ctx);
  ctx.strokeStyle = `rgba(${C.rune}, ${k})`;
  ctx.lineWidth = 1.6;
  runes(ctx);
  // Moss over the top of the back, and a little yellow flower in it.
  ctx.fillStyle = C.moss;
  ctx.beginPath(); ctx.moveTo(-18, -38); ctx.quadraticCurveTo(-18, -51, -6, -51); ctx.lineTo(-4, -46); ctx.quadraticCurveTo(-12, -46, -14, -36); ctx.closePath(); ctx.fill();
  ctx.fillStyle = C.mossLight;
  ctx.beginPath(); ctx.ellipse(-13, -46, 4, 2, -0.6, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = C.moss;
  ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.moveTo(-15, -49); ctx.lineTo(-16, -55); ctx.stroke();
  ctx.fillStyle = C.flower;
  for (let i = 0; i < 5; i++) {
    const a = i * Math.PI * 0.4 + time * 0.3;
    ctx.beginPath(); ctx.arc(-16 + Math.cos(a) * 2, -56 + Math.sin(a) * 2, 1.4, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = '#c27a1a';
  ctx.beginPath(); ctx.arc(-16, -56, 1, 0, Math.PI * 2); ctx.fill();
}

function runes(ctx) {
  ctx.beginPath();
  ctx.moveTo(2, -40); ctx.lineTo(8, -34); ctx.lineTo(2, -28); ctx.lineTo(-4, -34); ctx.closePath(); // a diamond
  ctx.moveTo(2, -40); ctx.lineTo(2, -22);
  ctx.moveTo(-10, -26); ctx.lineTo(-6, -22); ctx.lineTo(-10, -18);
  ctx.moveTo(12, -22); ctx.lineTo(14, -19);
  ctx.stroke();
}

// A small, heavy head sunk between the shoulders, with a jutting brow and eyes of green fire.
function drawHead(ctx, time, g) {
  rock(ctx, -2, -60, 17, 13, 4, C.stone, C.deep);
  ctx.fillStyle = C.dark; // the brow
  ctx.beginPath(); ctx.moveTo(-2, -55); ctx.lineTo(16, -57); ctx.lineTo(15, -53); ctx.lineTo(-1, -52); ctx.closePath(); ctx.fill();
  const angry = g.slamT > 0 || g.throwT > 0;
  const k = angry ? 1 : 0.75 + Math.sin(time * 2.2) * 0.2;
  const eg = ctx.createRadialGradient(11, -51, 0.5, 11, -51, 7);
  eg.addColorStop(0, `rgba(${C.rune}, ${0.7 * k})`);
  eg.addColorStop(1, `rgba(${C.rune}, 0)`);
  ctx.fillStyle = eg;
  ctx.beginPath(); ctx.arc(11, -51, 7, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = `rgba(220, 255, 200, ${k})`;
  ctx.fillRect(9, -52, 4, 2);
  ctx.fillRect(3, -52, 3, 2);
}

// Dust and chips of stone flying off the fist as it lands.
function drawImpact(ctx, k) {
  if (k < 0.35) return;
  const a = Math.sin(Math.PI * (k - 0.35) / 0.65);
  ctx.save();
  ctx.globalAlpha = a;
  ctx.strokeStyle = '#e8dcc0';
  ctx.lineWidth = 3;
  for (let j = 0; j < 3; j++) {
    ctx.beginPath();
    ctx.arc(52, -32, 10 + j * 7 + k * 6, -0.9, 0.9);
    ctx.stroke();
  }
  ctx.restore();
}
