// Giant mole form (nature school level 7, see spells/moleForm.js): a mole as long as a man, all velvet and claws. It
// digs through loose ground any way it likes, but it can't fight: the sword button does nothing.
// How it moves is in digger.js; its numbers are MOLE in config.js.
import { MOLE } from '../config.js';
import { makeDigger, drawHand } from './digger.js';

const C = { fur: '#4e4552', dark: '#372f3c', light: '#6c6272', skin: '#e6a0a0', skinDark: '#c07a80', claw: '#f4ead6' };

export default makeDigger(MOLE, {
  id: 'mole',
  art(ctx, pose) {
    const bob = pose.move && !pose.dig ? Math.abs(Math.sin(pose.walk)) * 1.6 : Math.sin(pose.time * 2) * 0.4;
    drawHand(ctx, pose, { x: 9, y: -9, ph: Math.PI, size: 1, limb: C.dark, palm: C.skinDark, claw: '#cfc2ac' });
    // Hind foot and stub of a tail
    ctx.strokeStyle = C.skinDark; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-20, -11); ctx.quadraticCurveTo(-26, -13, -28, -17 + Math.sin(pose.time * 5) * 1.5); ctx.stroke();
    const f = pose.move ? Math.sin(pose.walk) * 4 : 0;
    ctx.fillStyle = C.skin; ctx.beginPath(); ctx.ellipse(-13 + f, -2, 6, 2.4, 0, 0, Math.PI * 2); ctx.fill();
    ctx.save(); ctx.translate(0, -bob);
    // One plump barrel of a body, running into the head without a neck
    ctx.fillStyle = C.fur;
    ctx.beginPath(); ctx.moveTo(-23, -10); ctx.bezierCurveTo(-24, -27, -4, -31, 8, -27); ctx.bezierCurveTo(17, -25, 23, -17, 25, -10);
    ctx.bezierCurveTo(18, -4, 8, -2, -6, -2); ctx.bezierCurveTo(-16, -2, -22, -4, -23, -10); ctx.fill();
    ctx.fillStyle = C.dark; ctx.beginPath(); ctx.ellipse(-3, -4.5, 17, 3, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = C.light; ctx.lineWidth = 2; // sheen along the back
    ctx.beginPath(); ctx.moveTo(-16, -21); ctx.quadraticCurveTo(-6, -27, 7, -24.5); ctx.stroke();
    // The snout: long, pink and never still
    const sniff = Math.sin(pose.time * 9) * 0.9;
    ctx.fillStyle = C.skin; ctx.beginPath(); ctx.moveTo(18, -17); ctx.quadraticCurveTo(26, -15, 31, -11 + sniff); ctx.quadraticCurveTo(27, -6, 19, -7); ctx.fill();
    ctx.fillStyle = '#c4586a'; ctx.beginPath(); ctx.arc(30.5, -10.5 + sniff, 2.6, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(240, 230, 230, 0.6)'; ctx.lineWidth = 0.8;
    ctx.beginPath(); for (const d of [-3, 0, 3]) { ctx.moveTo(24, -10); ctx.lineTo(27, -4 + d); } ctx.stroke();
    ctx.fillStyle = '#14101a'; ctx.beginPath(); ctx.arc(15.5, -17.5, 1.3, 0, Math.PI * 2); ctx.fill(); // a pinprick of an eye
    ctx.restore();
    drawHand(ctx, pose, { x: 5, y: -8, ph: 0, size: 1.15, limb: C.fur, palm: C.skin, claw: C.claw });
  },
});
