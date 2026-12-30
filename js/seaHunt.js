// What the hunters of the sea (sharks.js, seaMonsters.js) know about hunting something as fast and as strong as
// a kraken (the squid form). To them it's a rival, not prey: while you're one they notice you from further off,
// swim faster, aim at where you're going to be and swerve out of the way of your water lance. Everyone else meets
// the calmer hunters they always did. The numbers are SHARK_RIVAL and MONSTERS.rival in config.js.

// Where the target will be once something going `speed` from (x, y) gets there. foresee: how much of its way
// is allowed for (0: aim at where it is now, 1: all of it), so a sharp turn still shakes off a well-aimed lunge.
export function foreseen(x, y, t, speed, foresee = 0) {
  const time = Math.min(1, Math.hypot(t.x - x, t.y - y) / speed) * foresee;
  return { x: t.x + (t.vx ?? 0) * time, y: t.y + (t.vy ?? 0) * time };
}

// Which way to swerve from the first shot about to hit `e`, as a unit vector across its path, or null.
export function swerve(e, shots, range) {
  for (const f of shots) {
    if (f.ux === undefined) continue;
    const dx = e.x - f.x, dy = e.y - f.y;
    const ahead = dx * f.ux + dy * f.uy, side = dy * f.ux - dx * f.uy;
    if (ahead <= 0 || ahead > range || Math.abs(side) > e.r + f.r + 10) continue;
    const s = side < 0 ? -1 : 1; // to the side it's already on
    return { x: -f.uy * s, y: f.ux * s };
  }
  return null;
}
