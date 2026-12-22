// Water creature form (water school level 7, see spells/waterCreature.js): PLACEHOLDER for the
// water school's magical creature. It already plays as one (fast, tough, bites, water only); the
// drawing is a simple glowing shape to be replaced once the creature is designed. To give it spells
// of its own, add `spells: [...]` here and list them in FORM_SPELLS (spells/index.js).
import { input } from '../input.js';
import { WATER_CREATURE } from '../config.js';
import { swimFreely, stayUnder, controlLocked } from './common.js';

export default {
  id: 'waterCreature',
  w: WATER_CREATURE.w, h: WATER_CREATURE.h,
  canSword: true, // the sword button bites (attackBox below)
  attackName: 'Bite',
  attackIcon: '<svg viewBox="0 0 24 24"><path d="M2 5c6-3 14-3 20 0v4l-3 4-2-4-3 5-2-5-2 5-3-5-2 4-3-4z"/><path d="M4 17l2-3 3 4 3-4 3 4 3-4 2 3c-4 4-12 4-16 0z"/></svg>',
  attackPower: WATER_CREATURE.bitePower,
  damageTaken: WATER_CREATURE.damageTaken,
  breathesWater: true,
  hurtKnockY: 0,

  update(p, dt) {
    const next = swimFreely(p, dt, WATER_CREATURE);
    if (next) return next;
    if (input.pressed('sword') && p.swordCd <= 0 && !controlLocked(p)) {
      p.swordT = WATER_CREATURE.biteTime;
      p.swordCd = WATER_CREATURE.biteCooldown;
    }
  },

  afterMove: stayUnder,

  attackBox(p) {
    if (p.swordT <= 0) return null;
    const K = WATER_CREATURE;
    const x = p.facing > 0 ? p.x + p.w / 2 - 12 : p.x - p.w / 2 + 12 - K.biteReach;
    return { x, y: p.y - p.h / 2 - K.biteHeight / 2, w: K.biteReach, h: K.biteHeight };
  },

  draw(ctx, p, time) {
    const tilt = Math.max(-0.5, Math.min(0.5, Math.atan2(p.vy, Math.abs(p.vx) + 60)));
    const wag = Math.sin(time * (4 + Math.hypot(p.vx, p.vy) / 40)) * 0.3;
    const pulse = 0.5 + 0.5 * Math.sin(time * 3);
    ctx.save();
    ctx.translate(p.x, p.y - p.h / 2);
    ctx.scale(p.facing, 1);
    ctx.rotate(tilt);
    // A soft magical glow
    const glow = ctx.createRadialGradient(0, 0, 6, 0, 0, 44);
    glow.addColorStop(0, `rgba(120, 180, 255, ${0.35 + 0.15 * pulse})`);
    glow.addColorStop(1, 'rgba(90, 140, 255, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(0, 0, 44, 0, Math.PI * 2); ctx.fill();
    // Tail
    ctx.save();
    ctx.translate(-18, 0);
    ctx.rotate(wag);
    ctx.fillStyle = '#3f63c9';
    ctx.beginPath();
    ctx.moveTo(4, -5); ctx.quadraticCurveTo(-10, -4, -20, -13); ctx.quadraticCurveTo(-14, 0, -20, 13); ctx.quadraticCurveTo(-10, 4, 4, 5);
    ctx.fill();
    ctx.restore();
    // Body
    ctx.fillStyle = '#5a8cff';
    ctx.beginPath(); ctx.ellipse(0, 0, 25, 12, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#c4dcff';
    ctx.beginPath(); ctx.ellipse(3, 5, 16, 5, 0, 0, Math.PI * 2); ctx.fill();
    // Three glowing spots along its side
    ctx.fillStyle = `rgba(190, 240, 255, ${0.5 + 0.5 * pulse})`;
    for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(-12 + i * 8, -3, 2, 0, Math.PI * 2); ctx.fill(); }
    // Eye
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(16, -3, 3.4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#101a3a';
    ctx.beginPath(); ctx.arc(17, -3, 1.7, 0, Math.PI * 2); ctx.fill();
    // The bite: two arcs snapping shut in front of it
    if (p.swordT > 0) {
      const gape = (p.swordT / WATER_CREATURE.biteTime) * 0.7;
      ctx.strokeStyle = 'rgba(225, 240, 255, 0.9)';
      ctx.lineWidth = 3;
      for (const s of [-1, 1]) {
        ctx.save();
        ctx.translate(20, 0);
        ctx.rotate(s * gape);
        ctx.beginPath(); ctx.moveTo(4, s * 3); ctx.quadraticCurveTo(18, s * 13, 30, 0); ctx.stroke();
        ctx.restore();
      }
    }
    ctx.restore();
  },
};
