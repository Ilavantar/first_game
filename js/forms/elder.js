// Elder dragon form (sky school level 21, see spells/elderForm.js): a huge, heavy four-legged
// dragon with great bat wings, horns and a spiked tail, the opposite of the sky dragon's
// slender serpent. Its whole body is solid (ELDER.w x ELDER.h): it bumps into things and can be
// hit anywhere. It flies on slow, mighty wing beats as long as you like and hovers when you let
// go; on the ground it stalks on all fours with its wings folded. Hits barely hurt it and never
// knock it back. The sword button rakes its claws in a huge sweep, and its own spells are
// Inferno and Dragon roar. Everything it hits with counts many times over (ELDER.clawPower,
// INFERNO.power, ROAR.power).
import { input } from '../input.js';
import { waterAt } from '../level.js';
import { ELDER } from '../config.js';
import { approach } from '../physics.js';
import { steerX, inputY, controlLocked } from './common.js';

const RED = {
  back: '#5e1616', body: '#9c2a22', light: '#d0523a', belly: '#e6b25a', plate: '#b9873a',
  wing: '#b8452a', wingFar: '#6e2018', bone: '#3d1010', horn: '#efe0bd', claw: '#f6ecd0',
  eye: '#ffd23a', ember: '255, 140, 40',
};
let C = RED; // the colours being drawn with (see drawDragon)

const mix = (a, b, k) => a + (b - a) * k;
const ease = (k) => k * k * (3 - 2 * k);
const rot = (x, y, a) => ({ x: x * Math.cos(a) - y * Math.sin(a), y: x * Math.sin(a) + y * Math.cos(a) });

// The dragon's own state, kept on the player while it's this form.
function init(p) {
  return { phase: 0, air: p.onGround ? 0 : 1, jaw: 0, mouthT: 0, walk: 0, dt: 0 };
}

const form = {
  id: 'elder',
  w: ELDER.w, h: ELDER.h,
  canSword: true,                  // the sword button rakes its claws (attackBox below)
  attackName: 'Claws',
  attackIcon: '<svg viewBox="0 0 24 24"><path d="M4 3c5 3 8 8 8 15l-2 2C10 13 8 8 4 3zM10 2c5 3 8 8 8 15l-2 2c0-7-2-12-6-17zM16 3c4 3 6 7 6 12l-2 2c0-5-1-10-4-14z"/></svg>',
  attackPower: ELDER.clawPower,     // one claw strike counts as many sword hits
  spells: ['inferno', 'dragonRoar'], // its own spell bar (plus turning back)
  damageTaken: ELDER.damageTaken,   // hits barely hurt it...
  steady: true,                     // ...and never knock it back

  update(p, dt) {
    p.inWater = false;
    p.headUnder = false;
    if (!p.elder) p.elder = init(p);
    p.elder.dt = dt;
    if (waterAt(p.x, p.y - p.h / 2)) return 'human';

    steerX(p, p.onGround ? ELDER.walkSpeed : ELDER.speed, ELDER.accel, dt);
    let dy = inputY();
    if (input.held('jump')) dy = -1;
    if (!controlLocked(p)) {
      // No stick: hover where it is in the air, or stand on the ground.
      const target = dy < 0 ? -ELDER.climb : dy > 0 ? ELDER.dive : p.onGround ? 60 : 0;
      p.vy = approach(p.vy, target, ELDER.accel, dt);
    }

    if (input.pressed('sword') && p.swordCd <= 0 && !controlLocked(p)) {
      p.swordT = ELDER.clawTime;
      p.swordCd = ELDER.clawCooldown;
    }
  },

  afterMove(p) {
    const d = p.elder;
    if (!d) return;
    const dt = d.dt;
    d.air = approach(d.air, p.onGround ? 0 : 1, 3.5, dt);
    // Wing beats: slow when hovering, quicker climbing.
    const climbing = Math.max(0, -p.vy) / ELDER.climb;
    d.phase += dt * (4.2 + climbing * 2.5) * d.air;
    if (p.onGround) d.walk += dt * Math.abs(p.vx) / 14;
    d.mouthT -= dt;
    d.jaw = approach(d.jaw, p.swordT > 0 || d.mouthT > 0 ? 1 : 0, 7, dt);
  },

  // The claws: a huge box in front of the body, reaching above and below it.
  attackBox(p) {
    if (p.swordT <= 0) return null;
    const x = p.facing > 0 ? p.x + p.w / 2 - 20 : p.x - p.w / 2 + 20 - ELDER.clawReach;
    return { x, y: p.y - p.h / 2 - ELDER.clawHeight / 2, w: ELDER.clawReach, h: ELDER.clawHeight };
  },

  draw(ctx, p, time) {
    if (!p.elder) p.elder = init(p);
    const d = p.elder;
    const air = ease(d.air);
    const f = p.facing;
    const cx = p.x, cy = p.y - p.h / 2;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(f, 1);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // Body sway: it bobs with each wing beat in the air, and breathes on the ground.
    const beat = Math.sin(d.phase);
    const bob = air * -beat * 4 + (1 - air) * Math.sin(time * 1.8) * 1;
    // Body tilt: nose up climbing, down diving.
    const tilt = air * Math.max(-0.22, Math.min(0.22, p.vy / 1200));
    ctx.translate(0, bob);
    ctx.rotate(tilt);

    // A faint heat haze round it: it's huge and burning inside.
    const glow = ctx.createRadialGradient(10, 0, 10, 10, 0, 110);
    glow.addColorStop(0, `rgba(${C.ember}, 0.18)`);
    glow.addColorStop(1, `rgba(${C.ember}, 0)`);
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(10, 0, 110, 0, Math.PI * 2); ctx.fill();

    // Beating in the air; on the ground folded up along the back (fold: 0 open, 1 folded).
    const flap = 0.8 + 0.55 * beat, fold = 1 - air;
    drawWing(ctx, { x: 2, y: -18 }, flap + 0.1, 0.9, true, fold, time);
    drawLegs(ctx, p, d, air, time, true);
    drawTail(ctx, d, air, time);
    drawTorso(ctx, d, time);
    const head = drawNeck(ctx, air, p, time);
    drawHead(ctx, head, d, time);
    drawLegs(ctx, p, d, air, time, false);
    drawWing(ctx, { x: 10, y: -20 }, flap, 1, false, fold, time);
    if (p.swordT > 0) drawSlash(ctx, 1 - p.swordT / ELDER.clawTime);
    ctx.restore();
  },
};

export default form;

// The same dragon for others of its kind (the dragon kingdom's, see dragonKingdom.js), standing with its feet at (x, y).
// look: its colours, the same keys as RED. d: { facing, scale, air (0 standing, 1 flying), phase (of its wing beats), walk (of
// its steps), vx, jaw (0-1 open), lying }.
export function drawDragon(ctx, x, y, d, look, time) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(d.scale, d.scale);
  C = look;
  try {
    form.draw(ctx, { x: 0, y: 0, w: ELDER.w, h: d.lying ? 48 : ELDER.h, vx: d.vx ?? 0, vy: 0, facing: d.facing, swordT: 0,
      elder: { phase: d.phase ?? 0, air: d.air ?? 0, jaw: d.jaw ?? 0, walk: d.walk ?? 0 } }, time);
  } finally { C = RED; }
  ctx.restore();
}

// One great bat wing, seen from the side. It's laid out along two axes: the span (from the
// shoulder out to the wingtip) and the chord (from the arm back towards the tail). Seen from the
// side, the span swings up and down as it beats and looks shorter the flatter it is (raise: its
// height above level, in radians); the chord always runs back along the body. The membrane joins
// the back just behind the shoulder, so the inner part of the wing stays narrow.
// size: 1 for the near wing, a little less for the far one.
// Folded (fold 1), the forearm swings up so the wrist stands as a knuckle over the shoulder, and
// the fingers lie back along the spine with the membrane gathered between them, draped over the
// flank. In between, every joint eases from one pose to the other.
const FOLDED = { // relative to the shoulder, in local units (x forward, y down)
  E: { x: -16, y: 8 }, W: { x: 4, y: -30 },
  tips: [{ x: -100, y: -18 }, { x: -94, y: -8 }, { x: -84, y: 1 }, { x: -70, y: 8 }],
  root: { x: -48, y: 10 },
};
function drawWing(ctx, S, raise, size, far, fold = 0, time = 0) {
  const span = 160 * size, chord = 82 * size;
  const U = { x: -0.18 * span, y: -Math.sin(raise) * span }; // shoulder to wingtip
  const V = { x: -chord, y: 0.1 * chord };                       // towards the tail
  const at = (s, c) => ({ x: S.x + U.x * s + V.x * c, y: S.y + U.y * s + V.y * c });
  const E = at(0.32, 0.12), W = at(0.58, -0.12);                 // elbow, wrist
  const tips = [at(1, 0.12), at(0.86, 0.42), at(0.64, 0.64), at(0.38, 0.74)];
  const root = at(0.02, 0.56);                                   // where the membrane meets the back
  if (fold > 0) {
    const k = ease(Math.min(1, fold));
    const breathe = Math.sin(time * 1.8) * 1.2; // the folded wing rises and falls with its breath
    const to = (q, F) => { q.x = mix(q.x, S.x + F.x * size, k); q.y = mix(q.y, S.y + F.y * size + breathe * (F.y < 0 ? 1 : 0.5), k); };
    to(E, FOLDED.E); to(W, FOLDED.W); to(root, FOLDED.root);
    tips.forEach((t, i) => to(t, FOLDED.tips[i]));
  }
  ctx.fillStyle = far ? C.wingFar : C.wing;
  ctx.globalAlpha = far ? 1 : 0.95;
  ctx.beginPath();
  ctx.moveTo(S.x, S.y);
  ctx.lineTo(E.x, E.y);
  ctx.lineTo(W.x, W.y);
  ctx.lineTo(tips[0].x, tips[0].y);
  for (let k = 1; k <= tips.length; k++) { // the trailing edge: scalloped between the fingers
    const a = tips[k - 1], b = k < tips.length ? tips[k] : root;
    const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
    ctx.quadraticCurveTo(mx + (W.x - mx) * 0.22, my + (W.y - my) * 0.22, b.x, b.y);
  }
  ctx.closePath();
  ctx.fill();
  ctx.globalAlpha = 1;
  // Veins in the membrane, a touch lighter, then the bones.
  if (!far) {
    ctx.strokeStyle = 'rgba(255, 170, 110, 0.25)';
    ctx.lineWidth = 1;
    for (let k = 0; k < tips.length - 1; k++) {
      const a = tips[k], b = tips[k + 1], m = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
      ctx.beginPath(); ctx.moveTo(mix(W.x, m.x, 0.25), mix(W.y, m.y, 0.25)); ctx.lineTo(mix(W.x, m.x, 0.85), mix(W.y, m.y, 0.85)); ctx.stroke();
    }
  }
  ctx.strokeStyle = far ? '#2a0a0a' : C.bone;
  ctx.lineWidth = 6 * size;
  ctx.beginPath(); ctx.moveTo(S.x, S.y); ctx.lineTo(E.x, E.y); ctx.lineTo(W.x, W.y); ctx.stroke();
  for (const [k, t] of tips.entries()) {
    ctx.lineWidth = (3 - k * 0.4) * size;
    ctx.beginPath(); ctx.moveTo(W.x, W.y); ctx.lineTo(t.x, t.y); ctx.stroke();
  }
  // The thumb claw at the wrist, hooked forward.
  ctx.fillStyle = C.claw;
  ctx.beginPath(); ctx.moveTo(W.x - 3, W.y + 1); ctx.quadraticCurveTo(W.x + 4, W.y - 4, W.x + 9, W.y - 2); ctx.lineTo(W.x + 2, W.y + 3); ctx.fill();
}

// A thick body part drawn as a tapering tube through pts, with radius r(u) (u: 0 to 1 along it).
function tube(ctx, pts, r, fill, outline) {
  const n = pts.length, left = [], right = [];
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)];
    const l = Math.hypot(b.x - a.x, b.y - a.y) || 1, nx = -(b.y - a.y) / l, ny = (b.x - a.x) / l, R = r(i / (n - 1));
    left.push({ x: pts[i].x + nx * R, y: pts[i].y + ny * R });
    right.push({ x: pts[i].x - nx * R, y: pts[i].y - ny * R });
  }
  ctx.beginPath();
  left.forEach((q, i) => (i ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y)));
  for (let i = n - 1; i >= 0; i--) ctx.lineTo(right[i].x, right[i].y);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  if (outline) { ctx.strokeStyle = outline; ctx.lineWidth = 2; ctx.stroke(); }
  return { left, right };
}

// The long, heavy tail with a spade at the tip: streaming back and swaying in flight, lying
// along the ground with the tip curled up when it stands.
function drawTail(ctx, d, air, time) {
  const pts = [];
  const N = 18;
  for (let i = 0; i < N; i++) {
    const u = i / (N - 1), s = u * 130;
    const flyY = 4 + Math.sin(u * 4 - d.phase * 0.5) * 9 * u + u * 6;
    const groundY = mix(6, 27, Math.min(1, u * 2.2)) - Math.max(0, u - 0.8) * 60 + Math.sin(time * 1.5 + u * 3) * 1.5 * u;
    pts.push({ x: -30 - s * mix(0.95, 1, air), y: mix(groundY, flyY, air) });
  }
  const sides = tube(ctx, pts, (u) => 15 * (1 - u * 0.88), C.body, C.back);
  // Spikes along the top.
  ctx.fillStyle = C.back;
  for (let i = 1; i < N - 2; i += 2) {
    const a = sides.right[i], b = sides.right[i + 1], h = 8 * (1 - i / N);
    const nx = (a.x + b.x) / 2 - pts[i].x, ny = (a.y + b.y) / 2 - pts[i].y, l = Math.hypot(nx, ny) || 1;
    ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo((a.x + b.x) / 2 + nx / l * h, (a.y + b.y) / 2 + ny / l * h); ctx.lineTo(b.x, b.y); ctx.fill();
  }
  // Spade-shaped tip.
  const T = pts[N - 1], P = pts[N - 3], ang = Math.atan2(T.y - P.y, T.x - P.x);
  ctx.save();
  ctx.translate(T.x, T.y);
  ctx.rotate(ang);
  ctx.fillStyle = C.back;
  ctx.beginPath(); ctx.moveTo(-4, 0); ctx.lineTo(6, -9); ctx.lineTo(18, 0); ctx.lineTo(6, 9); ctx.closePath(); ctx.fill();
  ctx.restore();
}

// The great barrel of a body, with a golden plated belly and a fire glowing in its chest.
function drawTorso(ctx, d, time) {
  ctx.fillStyle = C.back;
  ctx.beginPath(); ctx.ellipse(-2, -1, 46, 27, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = C.body;
  ctx.beginPath(); ctx.ellipse(-2, -1, 44, 25, 0, 0, Math.PI * 2); ctx.fill();
  // Sheen along the back.
  ctx.strokeStyle = C.light;
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(-2, -1, 36, 18, 0, Math.PI * 1.15, Math.PI * 1.8); ctx.stroke();
  // Belly plates.
  ctx.save();
  ctx.beginPath(); ctx.ellipse(-2, -1, 44, 25, 0, 0, Math.PI * 2); ctx.clip();
  ctx.fillStyle = C.belly;
  ctx.beginPath(); ctx.ellipse(2, 18, 42, 15, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = C.plate;
  ctx.lineWidth = 1.2;
  for (let x = -34; x <= 38; x += 8) { ctx.beginPath(); ctx.moveTo(x, 4 + Math.abs(x) * 0.08); ctx.lineTo(x + 2, 26); ctx.stroke(); }
  // The fire inside, glowing through the chest, brighter as it opens its jaws.
  const k = 0.35 + d.jaw * 0.5 + Math.sin(time * 3) * 0.08;
  const g = ctx.createRadialGradient(28, 8, 2, 28, 8, 26);
  g.addColorStop(0, `rgba(255, 220, 120, ${k})`);
  g.addColorStop(1, `rgba(${C.ember}, 0)`);
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(28, 8, 26, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  // Spikes down the spine.
  ctx.fillStyle = C.back;
  for (let i = 0; i < 6; i++) {
    const a = Math.PI * (1.18 + i * 0.1), x = -2 + Math.cos(a) * 44, y = -1 + Math.sin(a) * 25;
    ctx.beginPath(); ctx.moveTo(x - 5, y + 2); ctx.lineTo(x - 1, y - 11 + i * 0.5); ctx.lineTo(x + 5, y + 2); ctx.fill();
  }
}

// The thick neck rising from the chest to the head. Returns where the head sits.
function drawNeck(ctx, air, p, time) {
  const breathe = (1 - air) * Math.sin(time * 1.8) * 1.5;
  const head = { x: mix(58, 70, air), y: mix(-44, -20, air) + breathe };
  const c1 = { x: 40, y: mix(-10, -2, air) }, c2 = { x: mix(40, 56, air), y: mix(-40, -22, air) };
  const base = { x: 24, y: -4 }, pts = [];
  for (let i = 0; i <= 10; i++) {
    const t = i / 10, u = 1 - t;
    pts.push({
      x: u * u * u * base.x + 3 * u * u * t * c1.x + 3 * u * t * t * c2.x + t * t * t * head.x,
      y: u * u * u * base.y + 3 * u * u * t * c1.y + 3 * u * t * t * c2.y + t * t * t * head.y,
    });
  }
  const sides = tube(ctx, pts, (u) => mix(20, 11, u), C.body, C.back);
  // Golden throat plates along the underside.
  ctx.strokeStyle = C.belly;
  ctx.lineWidth = 5;
  ctx.beginPath();
  for (let i = 1; i < 10; i++) { const q = { x: mix(pts[i].x, sides.left[i].x, 0.7), y: mix(pts[i].y, sides.left[i].y, 0.7) }; i === 1 ? ctx.moveTo(q.x, q.y) : ctx.lineTo(q.x, q.y); }
  ctx.stroke();
  // Spines down the back of the neck.
  ctx.fillStyle = C.back;
  for (let i = 2; i < 10; i += 2) {
    const q = sides.right[i], dx = q.x - pts[i].x, dy = q.y - pts[i].y, l = Math.hypot(dx, dy) || 1;
    ctx.beginPath(); ctx.moveTo(q.x - 3, q.y); ctx.lineTo(q.x + dx / l * 9 - 3, q.y + dy / l * 9); ctx.lineTo(q.x + 3, q.y + 2); ctx.fill();
  }
  const n = pts[8];
  return { x: head.x, y: head.y, ang: Math.atan2(head.y - n.y, head.x - n.x) * 0.35 };
}

// A big horned head: a heavy skull, a long snout, jaws full of teeth that open to breathe fire,
// and burning eyes.
function drawHead(ctx, h, d, time) {
  ctx.save();
  ctx.translate(h.x, h.y);
  ctx.rotate(h.ang);
  // Two great horns sweeping back, and a smaller pair below.
  ctx.fillStyle = C.horn;
  ctx.beginPath(); ctx.moveTo(-6, -8); ctx.quadraticCurveTo(-22, -22, -40, -20); ctx.quadraticCurveTo(-24, -16, -10, -2); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-8, 2); ctx.quadraticCurveTo(-20, 2, -28, 10); ctx.quadraticCurveTo(-18, 4, -6, 7); ctx.fill();
  // Inside of the mouth, the lower jaw (hinged under the back of the skull, opening to breathe
  // fire) and the fire inside. Drawn before the skull, so the hinge tucks under it.
  const open = d.jaw * 0.42;
  const jawTip = rot(31, 1, open);
  if (d.jaw > 0.05) {
    ctx.fillStyle = '#3a0606';
    ctx.beginPath(); ctx.moveTo(-4, 5); ctx.lineTo(31, 5); ctx.lineTo(jawTip.x - 4, jawTip.y + 5); ctx.closePath(); ctx.fill();
    ctx.fillStyle = `rgba(255, 190, 70, ${d.jaw * 0.85})`;
    ctx.beginPath(); ctx.ellipse(14, 9 + open * 8, 11 * d.jaw, 3.5 * d.jaw, open * 0.6, 0, Math.PI * 2); ctx.fill();
  }
  ctx.save();
  ctx.translate(-4, 5);
  ctx.rotate(open);
  ctx.fillStyle = '#ffffff'; // lower teeth, with a big fang at the front
  for (let x = 9; x < 26; x += 5) { ctx.beginPath(); ctx.moveTo(x, 0.5); ctx.lineTo(x + 1.3, -3.5); ctx.lineTo(x + 2.6, 0.5); ctx.fill(); }
  ctx.beginPath(); ctx.moveTo(27, 0.5); ctx.lineTo(28.5, -6); ctx.lineTo(30, 0.5); ctx.fill();
  ctx.fillStyle = C.body;
  ctx.strokeStyle = C.back;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(-2, -1); ctx.lineTo(31, 0); ctx.quadraticCurveTo(34, 3, 30, 5.5);
  ctx.quadraticCurveTo(16, 8.5, -2, 11); ctx.closePath();
  ctx.fill(); ctx.stroke();
  ctx.fillStyle = C.belly; // golden scales under the chin
  ctx.beginPath(); ctx.moveTo(2, 9.5); ctx.quadraticCurveTo(16, 7.5, 27, 5); ctx.quadraticCurveTo(16, 6, 2, 7); ctx.fill();
  ctx.restore();
  // Skull and snout.
  ctx.fillStyle = C.back;
  ctx.beginPath(); ctx.ellipse(0, 0, 15, 13, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.moveTo(4, -10); ctx.quadraticCurveTo(22, -10, 34, -2); ctx.quadraticCurveTo(36, 4, 32, 6); ctx.lineTo(4, 7); ctx.fill();
  ctx.fillStyle = C.body;
  ctx.beginPath(); ctx.ellipse(0, 0, 13.5, 11.5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.moveTo(4, -8.5); ctx.quadraticCurveTo(21, -8.5, 32, -1.5); ctx.quadraticCurveTo(33.5, 3, 30, 4.5); ctx.lineTo(4, 6.5); ctx.fill();
  // Brow ridge and nose horn.
  ctx.fillStyle = C.back;
  ctx.beginPath(); ctx.moveTo(-6, -11); ctx.quadraticCurveTo(6, -15, 14, -8); ctx.lineTo(4, -7); ctx.fill();
  ctx.fillStyle = C.horn;
  ctx.beginPath(); ctx.moveTo(26, -5); ctx.lineTo(29, -12); ctx.lineTo(31, -3); ctx.fill();
  // Upper teeth.
  ctx.fillStyle = '#ffffff';
  for (let x = 10; x < 32; x += 5) { ctx.beginPath(); ctx.moveTo(x, 5); ctx.lineTo(x + 1.5, 9); ctx.lineTo(x + 3, 5); ctx.fill(); }
  // Nostril with a wisp of smoke, and a burning eye.
  ctx.fillStyle = '#2a0808';
  ctx.beginPath(); ctx.ellipse(30, -2, 2, 1.2, 0.3, 0, Math.PI * 2); ctx.fill();
  const t = (time * 0.8) % 1;
  ctx.fillStyle = `rgba(90, 80, 80, ${0.35 * (1 - t)})`;
  ctx.beginPath(); ctx.arc(33 + t * 8, -5 - t * 14, 2 + t * 4, 0, Math.PI * 2); ctx.fill();
  const eg = ctx.createRadialGradient(6, -4, 1, 6, -4, 9);
  eg.addColorStop(0, 'rgba(255, 200, 60, 0.6)');
  eg.addColorStop(1, 'rgba(255, 140, 40, 0)');
  ctx.fillStyle = eg;
  ctx.beginPath(); ctx.arc(6, -4, 9, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = C.eye;
  ctx.beginPath(); ctx.ellipse(6, -4, 4, 2.6, -0.15, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#1a0505';
  ctx.fillRect(5.5, -6.3, 1.2, 4.6);
  ctx.restore();
}

// Four thick legs with big claws. Standing, they plant the feet on the ground (stepping as it
// walks); flying, the hind legs tuck back and the forelegs hang ready to strike (and rake
// forward with the claws).
function drawLegs(ctx, p, d, air, time, far) {
  const ground = p.h / 2; // the feet, in local coordinates (the body's centre is 0)
  const clawing = p.swordT > 0 ? Math.sin(Math.PI * (1 - p.swordT / ELDER.clawTime)) : 0;
  const legs = [
    { hip: { x: -24, y: 6 }, thick: 13, stand: -26, fly: { x: -50, y: 20 }, hind: true },
    { hip: { x: 22, y: 8 }, thick: 10, stand: 24, fly: { x: 34, y: 26 }, hind: false },
  ];
  for (const [i, L] of legs.entries()) {
    const stepPh = d.walk + i * Math.PI + (far ? Math.PI / 2 : 0);
    const lift = Math.abs(p.vx) > 10 ? Math.max(0, Math.sin(stepPh)) * 7 : 0;
    const standFoot = { x: L.stand + (far ? 6 : 0) + Math.cos(stepPh) * (Math.abs(p.vx) > 10 ? 6 : 0), y: ground - lift };
    let flyFoot = { ...L.fly };
    if (!L.hind && clawing) flyFoot = { x: mix(flyFoot.x, 62, clawing), y: mix(flyFoot.y, 0, clawing) };
    flyFoot.y += Math.sin(time * 2 + i) * 1.5;
    const foot = { x: mix(standFoot.x, flyFoot.x, air) + (far ? -4 : 0), y: mix(standFoot.y, flyFoot.y, air) };
    if (!L.hind && clawing && air < 0.5) { foot.x = mix(foot.x, 58, clawing); foot.y = mix(foot.y, 2, clawing); }
    const hip = { x: L.hip.x + (far ? -4 : 0), y: L.hip.y };
    // Knee: hind legs bend forward, forelegs back.
    const kx = (hip.x + foot.x) / 2 + (L.hind ? 9 : -6), ky = (hip.y + foot.y) / 2;
    ctx.strokeStyle = far ? C.back : C.body;
    ctx.lineWidth = L.thick;
    ctx.beginPath(); ctx.moveTo(hip.x, hip.y); ctx.quadraticCurveTo(kx, ky, foot.x, foot.y); ctx.stroke();
    if (!far && L.hind) { // a heavy thigh
      ctx.fillStyle = C.body;
      ctx.beginPath(); ctx.ellipse(hip.x, hip.y + 2, 17, 13, 0.3, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = C.back; ctx.lineWidth = 1.5; ctx.stroke();
    }
    // Foot and three hooked claws.
    ctx.fillStyle = far ? C.back : C.body;
    ctx.beginPath(); ctx.ellipse(foot.x + 3, foot.y - 3, 8, 4.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = C.claw;
    for (let c = 0; c < 3; c++) {
      const x = foot.x + 4 + c * 4;
      ctx.beginPath(); ctx.moveTo(x, foot.y - 3); ctx.quadraticCurveTo(x + 5, foot.y - 2, x + 4, foot.y + 1.5); ctx.lineTo(x + 1, foot.y); ctx.fill();
    }
  }
}

// Three bright claw marks sweeping through the air in front of it.
function drawSlash(ctx, k) {
  ctx.save();
  ctx.globalAlpha = Math.sin(Math.PI * k);
  ctx.strokeStyle = '#ffe6b0';
  ctx.lineWidth = 4;
  for (let j = 0; j < 3; j++) {
    ctx.beginPath();
    ctx.arc(46 + j * 9, -4, 52, -1.1 + k * 0.4, -1.1 + k * 0.4 + 1.4 * Math.min(1, k * 2));
    ctx.stroke();
  }
  ctx.restore();
}
