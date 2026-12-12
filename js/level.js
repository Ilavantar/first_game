// The level: rolling hills described by a height map.
// Ground height is defined by control points and smoothly interpolated between them.

export const LEVEL_WIDTH = 3200;
export const VIEW_HEIGHT = 360; // world units visible vertically
const BASE = 320;              // flat ground level (y grows downward)

// [x, groundY] control points. Smaller y = higher hill.
const POINTS = [
  [0, BASE], [300, BASE], [450, 260], [560, 250], [700, BASE],
  [900, BASE], [1050, 220], [1150, 200], [1250, 230], [1400, BASE],
  [1550, 290], [1700, 300], [1850, 180], [1950, 170], [2100, 280],
  [2250, BASE], [2400, 250], [2550, 240], [2700, BASE], [3200, BASE],
];

// Cosine interpolation gives smooth, rounded hills.
export function groundY(x) {
  if (x <= POINTS[0][0]) return POINTS[0][1];
  for (let i = 1; i < POINTS.length; i++) {
    const [x1, y1] = POINTS[i];
    if (x <= x1) {
      const [x0, y0] = POINTS[i - 1];
      const t = (x - x0) / (x1 - x0);
      const s = (1 - Math.cos(t * Math.PI)) / 2;
      return y0 + (y1 - y0) * s;
    }
  }
  return POINTS[POINTS.length - 1][1];
}

// Where enemies circle: centre of each orbit and its radius.
// Each orbit dips to about chest height so both sword and fireball can reach it.
export const ENEMY_SPAWNS = [
  { x: 620, y: 207, r: 50 },
  { x: 1150, y: 120, r: 60 },
  { x: 1700, y: 235, r: 45 },
  { x: 2000, y: 123, r: 55 },
  { x: 2500, y: 173, r: 50 },
];

export const PLAYER_START = { x: 120, y: BASE - 40 };

export function drawLevel(ctx, cam, viewW, viewH) {
  // Sky
  const g = ctx.createLinearGradient(0, 0, 0, viewH);
  g.addColorStop(0, '#24305a');
  g.addColorStop(1, '#5a4a78');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, viewW, viewH);
  const skyOffset = -cam.y; // screen-space shift when extra sky is shown

  // Distant parallax hills
  ctx.fillStyle = '#3a3a66';
  ctx.beginPath();
  ctx.moveTo(0, viewH);
  for (let sx = 0; sx <= viewW + 20; sx += 20) {
    const wx = sx + cam.x * 0.4;
    ctx.lineTo(sx, skyOffset + 230 + Math.sin(wx * 0.006) * 30 + Math.sin(wx * 0.017) * 12);
  }
  ctx.lineTo(viewW, viewH);
  ctx.fill();

  // Ground
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  const x0 = Math.max(0, Math.floor(cam.x / 8) * 8);
  const x1 = Math.min(LEVEL_WIDTH, cam.x + viewW + 8);
  ctx.beginPath();
  ctx.moveTo(x0, VIEW_HEIGHT + 800);
  for (let x = x0; x <= x1; x += 8) ctx.lineTo(x, groundY(x));
  ctx.lineTo(x1, VIEW_HEIGHT + 800);
  ctx.closePath();
  ctx.fillStyle = '#4a3a2c';
  ctx.fill();
  // Grass edge
  ctx.beginPath();
  for (let x = x0; x <= x1; x += 8) ctx.lineTo(x, groundY(x));
  ctx.strokeStyle = '#6fbf5a';
  ctx.lineWidth = 6;
  ctx.stroke();

  // Level edge walls
  ctx.fillStyle = '#2a2236';
  ctx.fillRect(-200, -200, 200, VIEW_HEIGHT + 1200);
  ctx.fillRect(LEVEL_WIDTH, -200, 200, VIEW_HEIGHT + 1200);
  ctx.restore();
}
