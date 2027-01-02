// Small particle bursts (enemy defeat, fireball impact).

const particles = [];

// Words that float up from a blow that was of just the right type, or the wrong one (types.js). One at a time over each
// creature, so a tornado doesn't write a book.
const labels = []; // { of, x, y, text, color: 'r, g, b', t }
const LABEL_TIME = 0.9;
export function label(of, x, y, text, color) {
  if (labels.some((l) => l.of === of && l.t < LABEL_TIME * 0.7)) return;
  labels.push({ of, x, y, text, color, t: 0 });
}

export function burst(x, y, color, count = 12) {
  for (let i = 0; i < count; i++) {
    const a = Math.random() * Math.PI * 2;
    const s = 60 + Math.random() * 160;
    particles.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 0.4 + Math.random() * 0.3, color });
  }
}

export function updateEffects(dt) {
  for (const p of particles) {
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 400 * dt;
    p.life -= dt;
  }
  for (const l of labels) { l.t += dt; l.y -= dt * 34; }
  for (let i = labels.length - 1; i >= 0; i--) if (labels[i].t > LABEL_TIME) labels.splice(i, 1);
  for (let i = particles.length - 1; i >= 0; i--) if (particles[i].life <= 0) particles.splice(i, 1);
}

export function drawEffects(ctx) {
  for (const p of particles) {
    ctx.globalAlpha = Math.min(1, p.life * 3);
    ctx.fillStyle = p.color;
    ctx.fillRect(p.x - 2, p.y - 2, 4, 4);
  }
  ctx.globalAlpha = 1;
  if (!labels.length) return;
  ctx.save();
  ctx.font = '700 13px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.lineJoin = 'round';
  ctx.lineWidth = 3.5;
  for (const l of labels) {
    const a = Math.min(1, (LABEL_TIME - l.t) * 4);
    ctx.strokeStyle = `rgba(12, 14, 30, ${0.8 * a})`; ctx.strokeText(l.text, l.x, l.y);
    ctx.fillStyle = `rgba(${l.color}, ${a})`; ctx.fillText(l.text, l.x, l.y);
  }
  ctx.restore();
}
