// Sky dragon form (sky school level 15, see spells/dragonForm.js): a huge wingless serpent
// dragon, long like the dragons of old Chinese paintings and the wyrms of European tales.
// It rides the wind, so it never tires: it flies in any direction and hovers when you let go.
// Only its head and neck are a body (DRAGON.w x DRAGON.h): the rest trails behind along the
// path the head took, rippling as it goes. Standing still on the ground it settles and coils
// its body into bends and a loop; when it moves off, the body uncoils along that same shape.
// The sword button bites. Its own spell is Lightning breath.
import { input } from '../input.js';
import { waterAt } from '../level.js';
import { DRAGON } from '../config.js';
import { approach } from '../physics.js';
import { steerX, inputY, controlLocked } from './common.js';

const STEP = 5;                                  // spacing of the body's sample points
const N = Math.round(DRAGON.length / STEP) + 1;  // sample points from head to tail tip
const HEAD_FWD = 10;                             // the head sits this far ahead of the body's centre

const C = {
  back: '#2f78b8', body: '#4ea6e0', light: '#8fd0f5', belly: '#f3d98a', 
  fin: '#eaf6ff', mane: '#f4fbff', horn: '#ffd45e', claw: '#fff3c4', eye: '#ffe066',
};

// The settled pose, in local units: x forward (towards where it faces), y up from the feet (negative).
// The head held high on an S-bent neck, then the body bends down to the ground and rises in two
// arches, and the tail runs along the ground to a curl. Smoothed into a curve and cut to length when used.
const SIT = [
  [HEAD_FWD + 2, -40], [2, -44], [-8, -40], [-14, -30], [-14, -20], [-19, -17], [-28, -17],
  [-38, -32], [-48, -40], [-58, -32], [-66, -16], [-76, -15], [-86, -26], [-96, -30], [-106, -22],
  [-112, -8], [-130, -6], [-142, -12], [-144, -24], [-136, -28], [-131, -21],
];

// Body radius at a share u (0 head, 1 tail tip) of the length.
function radius(u) {
  const R = DRAGON.thickness;
  if (u < 0.1) return R * (0.72 + u * 2);           // a slimmer neck
  if (u < 0.35) return R;
  return R * (1 - Math.pow((u - 0.35) / 0.65, 1.2) * 0.86); // tapering to the tail
}

// Catmull-Rom through pts, then resampled every STEP along the curve: N points.
function resample(pts) {
  const dense = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
    for (let t = 0; t < 1; t += 0.125) {
      const t2 = t * t, t3 = t2 * t;
      dense.push({
        x: 0.5 * (2 * p1.x + (-p0.x + p2.x) * t + (2 * p0.x - 5 * p1.x + 4 * p2.x - p3.x) * t2 + (-p0.x + 3 * p1.x - 3 * p2.x + p3.x) * t3),
        y: 0.5 * (2 * p1.y + (-p0.y + p2.y) * t + (2 * p0.y - 5 * p1.y + 4 * p2.y - p3.y) * t2 + (-p0.y + 3 * p1.y - 3 * p2.y + p3.y) * t3),
      });
    }
  }
  dense.push(pts[pts.length - 1]);
  return alongPath(dense, null);
}

// N points every STEP along a polyline (head first). Past its end, the body runs straight on
// the way the polyline was heading (or straight back, away from `facing`).
function alongPath(path, facing) {
  const out = [{ x: path[0].x, y: path[0].y }];
  let i = 0, carry = 0;
  for (let n = 1; n < N; n++) {
    let need = STEP;
    while (i < path.length - 1) {
      const a = path[i], b = path[i + 1];
      const d = Math.hypot(b.x - a.x, b.y - a.y) - carry;
      if (d >= need) {
        carry += need;
        const seg = Math.hypot(b.x - a.x, b.y - a.y) || 1, t = carry / seg;
        out.push({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
        need = 0;
        break;
      }
      need -= d; carry = 0; i++;
    }
    if (need > 0) { // ran out of path
      const a = out[out.length - 1], b = out[out.length - 2] ?? { x: a.x + (facing ?? 1), y: a.y };
      const dx = a.x - b.x, dy = a.y - b.y, l = Math.hypot(dx, dy) || 1;
      out.push({ x: a.x + dx / l * STEP, y: a.y + dy / l * STEP });
    }
  }
  return out;
}

// Where the head is. Turning round, it swings over in an arc, so the body follows in a U-turn.
// Where the head is drawn: just ahead of the body's centre, or out on its turning loop.
const headPos = (p, d) => ({ x: p.x + d.offX, y: p.y - p.h / 2 - 3 + d.offY });

// Turning round in the air, the head swims a half-loop up and over (like an eel turning) and
// the body follows it round, so it never folds back over itself; then the head eases back
// down to the dragon. Only the drawing loops: the dragon itself (what collides and gets hit)
// turns on the spot as before. Turning on the ground, the head just swings round.
function steerHead(p, d, dt) {
  if (p.facing !== d.lastFacing) {
    d.lastFacing = p.facing;
    d.loop = p.onGround ? null
      : { t: 0, sx: d.offX, sy: d.offY, oldF: -p.facing, endX: p.facing * HEAD_FWD };
  }
  const L = d.loop;
  if (!L) {
    d.offX = approach(d.offX, p.facing * HEAD_FWD, 80, dt);
    d.offY = approach(d.offY, 0, 160, dt);
    return;
  }
  const R = DRAGON.loopRadius, T = DRAGON.loopTime, D = DRAGON.loopDrop;
  L.t += dt;
  if (L.t < T) {
    const a = Math.PI * L.t / T;
    d.offX = L.sx + L.oldF * R * Math.sin(a) + (L.endX - L.sx) * (1 - Math.cos(a)) / 2;
    d.offY = L.sy - R * (1 - Math.cos(a));
  } else if (L.t < T + D) {
    const u = (L.t - T) / D, e = u * u * (3 - 2 * u);
    d.offX = L.endX;
    d.offY = (L.sy - 2 * R) * (1 - e);
  } else {
    d.loop = null;
    d.offX = L.endX;
    d.offY = 0;
  }
}

// Hovering in the air (no stick for a moment): stretched out behind in a lazy, swaying S.
function hoverPose(p, d, time) {
  const h = headPos(p, d), f = d.sitFacing, out = [];
  for (let n = 0; n < N; n++) {
    const s = n * STEP, env = Math.min(1, s / 50);
    out.push({ x: h.x - f * s * 0.93, y: h.y + (Math.sin(s / 42 - 0.6) * 15 + Math.sin(s / 30 - time * 2.4) * 5) * env });
  }
  return out;
}

// The pose it rests in: coiled on the ground, or floating in the air.
const restPose = (p, d, time) => (d.resting === 'sit' ? sitPose(p, d, time) : hoverPose(p, d, time));

function sitPose(p, d, time) {
  const f = d.sitFacing;
  const breathe = Math.sin(time * 2.2) * 1.2;
  return resample(SIT.map(([x, y], i) => ({
    x: p.x + f * x,
    y: p.y + y + (i < 5 ? breathe * (1 - i / 5) : 0), // the head and neck rise and fall a little
  })));
}

// The dragon's own state, kept on the player while it's a dragon.
function init(p, time) {
  const d = {
    offX: p.facing * HEAD_FWD, offY: 0, lastFacing: p.facing, loop: null, headF: p.facing, sitK: 0, resting: 'sit', stillT: 0, sitFacing: p.facing, headAng: 0, dt: 0, phase: 0, jaw: 0, trail: null,
  };
  if (p.onGround) { // cast on the ground: it appears already coiled
    d.sitK = 1;
    d.trail = sitPose(p, d, time);
  } else { // in the air: stretched out behind, in a lazy curve
    const h = headPos(p, d);
    d.trail = [];
    for (let n = 0; n < N; n++) {
      const s = n * STEP;
      d.trail.push({ x: h.x - p.facing * s * 0.95, y: h.y + Math.sin(s / 45) * 14 });
    }
  }
  return d;
}

let clock = 0; // time, for the pose made when the dragon appears

export default {
  id: 'dragon',
  w: DRAGON.w, h: DRAGON.h,
  canSword: true,                  // the sword button bites (attackBox below)
  attackName: 'Bite',
  attackIcon: '<svg viewBox="0 0 24 24"><path d="M2 8c3-4 9-5 14-3l6 3-5 1 2 2-6-1-3 2-2-2-3 1zM2 16c3 3 9 4 14 2l5-3-5-1 1-2-5 1-3-2-2 2-3-1z"/></svg>',
  spells: ['lightning', 'dragonFire'], // its own spell bar (plus turning back)
  damageTaken: DRAGON.damageTaken,  // tough: every hit does far less

  update(p, dt) {
    p.inWater = false;
    p.headUnder = false;
    if (!p.dragon) p.dragon = init(p, clock);
    const d = p.dragon;
    d.dt = dt;
    if (waterAt(p.x, p.y - p.h / 2)) return 'human';

    steerX(p, DRAGON.speed, DRAGON.accel, dt);
    let dy = inputY();
    if (input.held('jump')) dy = -1;
    if (!controlLocked(p)) {
      // No stick: hover where it is in the air, or stay settled on the ground.
      const target = dy < 0 ? -DRAGON.climb : dy > 0 ? DRAGON.dive : p.onGround ? 60 : 0;
      p.vy = approach(p.vy, target, DRAGON.accel, dt);
    }

    if (input.pressed('sword') && p.swordCd <= 0 && !controlLocked(p)) {
      p.swordT = DRAGON.biteTime;
      p.swordCd = DRAGON.biteCooldown;
    }
  },

  // After moving: the head drags the body along, and the dragon settles or rises.
  afterMove(p) {
    const d = p.dragon;
    if (!d) return;
    const dt = d.dt;
    steerHead(p, d, dt);
    const h = headPos(p, d);
    const last = d.trail[0];
    if (Math.hypot(h.x - last.x, h.y - last.y) > 120) { p.dragon = init(p, clock); return; } // moved by magic
    if (Math.hypot(h.x - last.x, h.y - last.y) > 1) d.trail.unshift(h);
    else d.trail[0] = h;
    // Keep just enough path for the body.
    let len = 0;
    for (let i = 1; i < d.trail.length; i++) {
      len += Math.hypot(d.trail[i].x - d.trail[i - 1].x, d.trail[i].y - d.trail[i - 1].y);
      if (len > DRAGON.length + 40) { d.trail.length = i + 1; break; }
    }
    // Settle: still for a moment, it coils up on the ground or floats in a lazy S in the air.
    const resting = p.onGround ? 'sit' : 'hover';
    // Turned round, or moved between ground and air: let go of the old pose first (it eases back
    // into the trailing body), then settle into the new one.
    const still = Math.abs(p.vx) < 15 && Math.abs(p.vy) < (p.onGround ? 80 : 15) && p.swordT <= 0 &&
      (d.sitK === 0 || (resting === d.resting && p.facing === d.sitFacing));
    d.stillT = still ? d.stillT + dt : 0;
    if (d.stillT > DRAGON.sitDelay) {
      if (d.sitK === 0) { d.sitFacing = p.facing; d.resting = resting; }
      d.sitK = Math.min(1, d.sitK + dt / DRAGON.sitTime);
    } else d.sitK = Math.max(0, d.sitK - dt / (DRAGON.sitTime * 0.6));
    d.jaw = approach(d.jaw, p.swordT > 0 ? 1 : 0, 9, dt);
    // The ripple's phase moves on faster the faster it flies. Kept as a running total, so a change
    // of speed (stopping, turning) never makes it jump.
    d.phase += dt * (3 + Math.min(1, Math.hypot(p.vx, p.vy) / 200) * 3);
  },

  // The bite: a big box in front of the head.
  attackBox(p) {
    if (p.swordT <= 0) return null;
    const x = p.facing > 0 ? p.x + p.w / 2 - 8 : p.x - p.w / 2 + 8 - DRAGON.biteReach;
    return { x, y: p.y - p.h / 2 - DRAGON.biteHeight / 2, w: DRAGON.biteReach, h: DRAGON.biteHeight };
  },

  draw(ctx, p, time) {
    clock = time;
    if (!p.dragon) p.dragon = init(p, time);
    const d = p.dragon;
    const pts = body(p, d, time);
    d.shown = pts;
    if (d.sitK >= 1) d.trail = pts.map((q) => ({ ...q })); // fully settled: the body will move off along this shape
    drawBody(ctx, p, d, pts, time);
  },
};

// Round off sharp corners in the path (where the head doubled back on itself), so the body
// swings through a turn instead of whipping round a point.
function smooth(pts, passes) {
  for (let k = 0; k < passes; k++) {
    const prev = pts.map((q) => ({ ...q }));
    for (let i = 2; i < pts.length - 1; i++) {
      pts[i].x = (prev[i - 1].x + prev[i].x * 2 + prev[i + 1].x) / 4;
      pts[i].y = (prev[i - 1].y + prev[i].y * 2 + prev[i + 1].y) / 4;
    }
  }
  return pts;
}

// The body's points this frame: the trailing path (rippling) blended with the coiled pose.
function body(p, d, time) {
  const fly = smooth(alongPath(d.trail, p.facing), 3);
  const k = d.sitK * d.sitK * (3 - 2 * d.sitK); // ease in and out
  const moving = Math.min(1, Math.hypot(p.vx, p.vy) / 200);
  const amp = (4 + moving * 5) * (1 - k);
  const sit = k > 0 ? restPose(p, d, time) : null;
  return fly.map((q, i) => {
    const s = i * STEP;
    // A ripple runs down the body, none at the head.
    const env = Math.min(1, s / 60);
    const a = fly[Math.max(0, i - 1)], b = fly[Math.min(N - 1, i + 1)];
    const tx = b.x - a.x, ty = b.y - a.y, l = Math.hypot(tx, ty) || 1;
    // ...but not round tight bends (a U-turn), where it would flip from side to side as the body slides through.
    const a2 = fly[Math.max(0, i - 3)], b2 = fly[Math.min(N - 1, i + 3)];
    const ux = q.x - a2.x, uy = q.y - a2.y, vx = b2.x - q.x, vy = b2.y - q.y;
    const straight = Math.max(0, (ux * vx + uy * vy) / ((Math.hypot(ux, uy) * Math.hypot(vx, vy)) || 1));
    const w = Math.sin(s / 34 - d.phase) * amp * env * straight;
    let x = q.x - ty / l * w, y = q.y + tx / l * w;
    if (sit) { x += (sit[i].x - x) * k; y += (sit[i].y - y) * k; }
    return { x, y };
  });
}

function drawBody(ctx, p, d, pts, time) {
  const f = p.facing;
  // Unit tangent (towards the tail) and the belly side at each point.
  const tan = pts.map((q, i) => {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(N - 1, i + 1)];
    const l = Math.hypot(b.x - a.x, b.y - a.y) || 1;
    return { x: (b.x - a.x) / l, y: (b.y - a.y) / l };
  });
  // The underside: always the side facing down, whichever way it flies or turns (no twisting).
  // Where the body runs straight up or down (round a loop), the golden belly slides across from
  // one edge to the other at its full width, as if we were seeing it from the front.
  const down = (i) => { const s = tan[i].x <= 0 ? 1 : -1; return { x: tan[i].y * s, y: -tan[i].x * s }; }; // unit normal, downward side
  const unit = (i) => ({ x: tan[i].y, y: -tan[i].x });
  // How far the belly is on the unit-normal side (+1) or the other (-1). It eases over gradually
  // and is smoothed along the body, so round a loop the belly slides across over a long stretch.
  const rolls = pts.map((q, i) => { const v = Math.max(-1, Math.min(1, unit(i).y * 1.6)); return v * (1.5 - 0.5 * v * v); });
  for (let pass = 0; pass < 6; pass++) {
    const prev = rolls.slice();
    for (let i = 1; i < N - 1; i++) rolls[i] = (prev[i - 1] + prev[i] * 2 + prev[i + 1]) / 4;
  }
  // Where an offset s across the body (in radii, + belly side, - back) ends up on the unit normal.
  // The belly band keeps its full width and the same order of edges, so it never pinches; things on
  // the back (crest, scales) move across with it.
  const across = (i, s) => {
    const k = rolls[i];
    return s >= 0 ? 0.6 * k + (s - 0.6) : s * k;
  };
  const r = (i) => radius(i / (N - 1));
  const legK = d.resting === 'sit' ? d.sitK * d.sitK * (3 - 2 * d.sitK) : 0; // how far the legs have planted

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Far legs (behind the body).
  drawLegs(ctx, pts, tan, down, r, f, time, legK, p.y, true);

  // Tail tuft: a flame-like fin at the tip.
  const T = pts[N - 1], tt = tan[N - 1];
  ctx.fillStyle = C.fin;
  ctx.globalAlpha = 0.9;
  for (let j = -1; j <= 1; j++) {
    const sway = Math.sin(time * 5 + j) * 0.35 + j * 0.55;
    const ang = Math.atan2(tt.y, tt.x) + sway;
    ctx.beginPath();
    ctx.moveTo(T.x - tt.x * 6, T.y - tt.y * 6);
    ctx.quadraticCurveTo(T.x + Math.cos(ang - 0.4) * 10, T.y + Math.sin(ang - 0.4) * 10, T.x + Math.cos(ang) * 18, T.y + Math.sin(ang) * 18);
    ctx.quadraticCurveTo(T.x + Math.cos(ang + 0.4) * 8, T.y + Math.sin(ang + 0.4) * 8, T.x - tt.x * 6, T.y - tt.y * 6);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // The body in short pieces, from the tail up, so where it crosses itself the nearer piece
  // (towards the head) draws over the one behind, outline and all.
  // The belly, back sheen and crest follow the belly side; the outline keeps the body's full width.
  const edge = (i, s) => off(pts[i], unit(i), across(i, s) * r(i));
  const rim = (i, s) => off(pts[i], { x: tan[i].y, y: -tan[i].x }, s * r(i));
  const strip = (i0, i1, s0, s1, at = edge) => { // a band between two offsets (in body radii) across the body
    ctx.beginPath();
    for (let i = i0; i <= i1; i++) { const q = at(i, s0); i === i0 ? ctx.moveTo(q.x, q.y) : ctx.lineTo(q.x, q.y); }
    for (let i = i1; i >= i0; i--) { const q = at(i, s1); ctx.lineTo(q.x, q.y); }
    ctx.closePath();
  };
  const line = (i0, i1, s, at = edge) => {
    ctx.beginPath();
    for (let i = i0; i <= i1; i++) { const q = at(i, s); i === i0 ? ctx.moveTo(q.x, q.y) : ctx.lineTo(q.x, q.y); }
    ctx.stroke();
  };
  const PIECE = 6;
  for (let i1 = N - 1; i1 > 0; i1 -= PIECE) {
    const i0 = Math.max(0, i1 - PIECE);
    if (i1 === N - 1) { ctx.fillStyle = C.back; ctx.beginPath(); ctx.arc(pts[i1].x, pts[i1].y, r(i1) + 1, 0, Math.PI * 2); ctx.fill(); }
    // Crest fins along the back, behind the body's edge.
    ctx.fillStyle = C.fin;
    for (let i = i0; i <= i1; i++) {
      if (i % 2 || i < 4 || i > N - 4) continue;
      const bn = down(i), t = tan[i], top = edge(i, -0.8), hgt = 3 + r(i) * 0.45 + Math.sin(time * 6 - i * 0.5) * 0.8;
      ctx.beginPath();
      ctx.moveTo(top.x - t.x * 3.5, top.y - t.y * 3.5);
      ctx.lineTo(top.x - bn.x * hgt + t.x * 3, top.y - bn.y * hgt + t.y * 3);
      ctx.lineTo(top.x + t.x * 3.5, top.y + t.y * 3.5);
      ctx.fill();
    }
    // Each piece reaches one point into the piece behind it, so they overlap without a seam.
    const j1 = Math.min(N - 1, i1 + 1);
    ctx.fillStyle = C.body;
    strip(i0, j1, -1, 1, rim);
    ctx.fill();
    ctx.fillStyle = C.belly; // a smooth golden belly, reaching one point further still to cover the blue's edge
    strip(i0, Math.min(N - 1, i1 + 2), 0.25, 0.95);
    ctx.fill();
    // Sheen along the back, in the middle of the blue beside the belly; it fades out where the
    // belly faces us (body upright), rather than jumping to the other side.
    ctx.strokeStyle = C.light;
    ctx.lineWidth = 2;
    for (let i = i0; i < j1; i++) {
      const k = (rolls[i] + rolls[i + 1]) / 2;
      ctx.globalAlpha = Math.min(1, Math.abs(k) * 2);
      if (ctx.globalAlpha < 0.05) continue;
      const sg = k >= 0 ? 1 : -1, at = (j) => off(pts[j], unit(j), (0.6 * rolls[j] - sg * 1.35) / 2 * r(j));
      seg(ctx, at(i), at(i + 1));
    }
    ctx.globalAlpha = 1;
    // Faint lines between the belly plates, see-through so they hint at plates without breaking
    // up the smooth belly.
    ctx.lineWidth = 0.8;
    for (let i = i0; i < j1; i++) {
      if (r(i) < 3 || i < 3) continue;
      if (i % 2 === 0) {
        ctx.strokeStyle = 'rgba(170, 130, 50, 0.3)';
        const a = edge(i, 0.35), b = edge(i, 0.85);
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      }
    }
    // Dark outline down both sides.
    ctx.strokeStyle = C.back;
    ctx.lineWidth = 1.6;
    line(i0, j1, -1, rim);
    line(i0, j1, 1, rim);
  }

  // Near legs.
  drawLegs(ctx, pts, tan, down, r, f, time, legK, p.y, false);

  // Head, turned the way the neck runs (never upside down): it faces the way it's going along
  // its loop, and flips over only once the neck has clearly turned.
  const h = pts[0], n = pts[3];
  if (Math.abs(h.x - n.x) > 2) d.headF = Math.sign(h.x - n.x);
  else if (!d.loop && d.sitK > 0) d.headF = f;
  const hf = d.headF;
  let ang = Math.atan2(h.y - n.y, (h.x - n.x) * hf);
  ang = Math.max(-1.3, Math.min(1.3, ang));
  if (hf !== d.drawnF) { d.drawnF = hf; d.headAng = ang; } // just flipped: no swing from the old angle
  d.headAng += (ang - d.headAng) * Math.min(1, (d.dt || 0.016) * 10);
  drawHead(ctx, h, hf, d.headAng, d.jaw, time, p.swordT > 0);
  ctx.restore();
}

const seg = (ctx, a, b) => { ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); };
const off = (q, n, s) => ({ x: q.x + n.x * s, y: q.y + n.y * s });

// Where the legs are along the body: flying, a quarter and half way down; settled, the two
// stretches of body that rest low over the ground (found in the settled pose), so they stand on it.
const FLY_LEGS = [Math.round(N * 0.17), Math.round(N * 0.5)];
const SIT_LEGS = (() => {
  const pose = resample(SIT.map(([x, y]) => ({ x, y })));
  return [-23, -71].map((x) => pose.reduce((best, q, i) => (Math.abs(q.x - x) < Math.abs(pose[best].x - x) ? i : best), 0));
})();

// Two pairs of short legs with golden claws. Flying, they paddle; settled on the ground (k: how
// far it has settled), they stand straight down with the feet flat on the ground (groundY).
function drawLegs(ctx, pts, tan, down, r, f, time, k, groundY, far) {
  for (let leg = 0; leg < 2; leg++) {
    const fi = FLY_LEGS[leg], si = SIT_LEGS[leg];
    // Flying leg: out from the belly, swept back along the body, paddling.
    const q = pts[fi], bn = down(fi), t = tan[fi], R = r(fi);
    const swing = Math.sin(time * 5 + leg * 1.7 + (far ? Math.PI : 0)) * 0.6;
    const side = far ? 3 : -3;
    const fs = { x: q.x + bn.x * R * 0.4 + t.x * side, y: q.y + bn.y * R * 0.4 + t.y * side };
    const fe = { x: fs.x + bn.x * 11 + t.x * (5 + swing * 7), y: fs.y + bn.y * 11 + t.y * (5 + swing * 7) };
    const fk = { x: (fs.x + fe.x) / 2 - t.x * 4, y: (fs.y + fe.y) / 2 - t.y * 4 };
    // Standing leg: from the low body straight down, knee a little forward, foot on the ground.
    const sq = pts[si], sR = r(si);
    const ss = { x: sq.x + (far ? 4 : -4) * f, y: sq.y + sR * 0.3 };
    const se = { x: ss.x + 3 * f, y: groundY - 2 };
    const sk = { x: (ss.x + se.x) / 2 + 4 * f, y: (ss.y + se.y) / 2 };
    const mix = (a, b) => ({ x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k });
    const S = mix(fs, ss), K = mix(fk, sk), E = mix(fe, se);
    ctx.strokeStyle = far ? C.back : C.body;
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(S.x, S.y); ctx.quadraticCurveTo(K.x, K.y, E.x, E.y); ctx.stroke();
    // Foot and claws: spread flat forward on the ground when standing, hooked back in flight.
    ctx.fillStyle = far ? C.back : C.body;
    ctx.beginPath(); ctx.arc(E.x, E.y, 2.8, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = C.claw;
    ctx.lineWidth = 1.5;
    for (let c = -1; c <= 1; c++) {
      const flyTip = { x: E.x + f * (3 + c * 0.5) - t.x * 2, y: E.y + 3 + c * 1.5 };
      const sitTip = { x: E.x + f * (4 + c * 1.8), y: groundY - 0.5 - (c + 1) * 0.6 };
      const tip = mix(flyTip, sitTip);
      ctx.beginPath(); ctx.moveTo(E.x, E.y); ctx.lineTo(tip.x, tip.y); ctx.stroke();
    }
  }
}

function drawHead(ctx, h, f, ang, jaw, time, biting) {
  ctx.save();
  ctx.translate(h.x, h.y);
  ctx.scale(f, 1);
  ctx.rotate(ang);
  if (biting) ctx.translate(4, 0); // lunge

  // Flowing white mane behind the head.
  ctx.fillStyle = C.mane;
  for (let j = 0; j < 5; j++) {
    const wave = Math.sin(time * 6 + j * 1.3) * 3;
    ctx.beginPath();
    ctx.moveTo(-2, -6 + j * 2.5);
    ctx.quadraticCurveTo(-14, -12 + j * 4 + wave, -24 - j * 1.5, -10 + j * 5 + wave * 1.4);
    ctx.quadraticCurveTo(-12, -4 + j * 3, -2, -2 + j * 2.5);
    ctx.fill();
  }

  // Antler horns, swept back.
  ctx.strokeStyle = C.horn;
  ctx.lineCap = 'round';
  for (const [dy, w] of [[0, 2.6], [2.5, 2]]) {
    ctx.lineWidth = w;
    ctx.beginPath();
    ctx.moveTo(-1, -8 + dy); ctx.quadraticCurveTo(-8, -18 + dy, -18, -20 + dy);
    ctx.moveTo(-9, -16 + dy); ctx.lineTo(-10, -23 + dy);
    ctx.stroke();
  }

  // Lower jaw (opens when biting).
  ctx.save();
  ctx.translate(-2, 3);
  ctx.rotate(jaw * 0.55);
  ctx.fillStyle = C.body;
  ctx.beginPath();
  ctx.moveTo(0, -1); ctx.lineTo(19, 1); ctx.quadraticCurveTo(19, 5, 14, 5); ctx.lineTo(0, 5);
  ctx.fill();
  ctx.fillStyle = C.belly;
  ctx.fillRect(2, 3, 13, 2);
  ctx.fillStyle = '#ffffff'; // teeth
  for (let x = 6; x < 18; x += 4) { ctx.beginPath(); ctx.moveTo(x, -0.5); ctx.lineTo(x + 1, -3); ctx.lineTo(x + 2, -0.5); ctx.fill(); }
  ctx.restore();
  // Beard under the chin.
  ctx.fillStyle = C.mane;
  ctx.beginPath();
  ctx.moveTo(2, 7); ctx.quadraticCurveTo(-2, 14 + Math.sin(time * 5) * 2, -6, 16); ctx.quadraticCurveTo(0, 12, 6, 7);
  ctx.fill();

  // Skull and long snout.
  ctx.fillStyle = C.back;
  ctx.beginPath();
  ctx.ellipse(-1, -1, 10.5, 9.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = C.body;
  ctx.beginPath();
  ctx.ellipse(-1, -1, 9.5, 8.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(4, -7); ctx.quadraticCurveTo(14, -7, 22, -2); ctx.quadraticCurveTo(24, 1, 21, 3); ctx.lineTo(4, 4);
  ctx.fill();
  // Brow ridge and nose ridge
  ctx.strokeStyle = C.light;
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-3, -8); ctx.quadraticCurveTo(4, -10, 9, -6); ctx.lineTo(20, -2.5); ctx.stroke();
  // Upper teeth
  ctx.fillStyle = '#ffffff';
  for (let x = 8; x < 21; x += 4) { ctx.beginPath(); ctx.moveTo(x, 3); ctx.lineTo(x + 1, 5.5); ctx.lineTo(x + 2, 3); ctx.fill(); }
  // Nostril and glowing eye
  ctx.fillStyle = C.back;
  ctx.beginPath(); ctx.arc(19.5, -2, 1.2, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255, 230, 120, 0.35)';
  ctx.beginPath(); ctx.arc(4, -4, 4.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = C.eye;
  ctx.beginPath(); ctx.ellipse(4, -4, 2.8, 2, -0.2, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#1a1a2a';
  ctx.fillRect(3.7, -5.6, 1, 3.2);

  // Long whiskers from the snout, trailing and waving.
  ctx.strokeStyle = C.horn;
  ctx.lineWidth = 1.2;
  for (const [y0, k] of [[-1, 0], [1, 1.5]]) {
    const w = Math.sin(time * 4 + k) * 5;
    ctx.beginPath();
    ctx.moveTo(17, y0);
    ctx.bezierCurveTo(14, y0 + 10 + w, -4, y0 + 4 - w, -16, y0 + 12 + w);
    ctx.stroke();
  }
  ctx.restore();
}
