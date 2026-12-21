// Sprite cache: draw something that looks the same frame after frame (a tree, a wolf in one pose)
// once into a small canvas, then stamp that picture every frame with one drawImage instead of
// filling all its shapes again. On a phone, filling many curved shapes is what costs the most.
//
// stamp(ctx, key, x, y, box, draw):
//   key   anything that names what is drawn (same key = same picture)
//   x, y  where its origin goes, in world units
//   box   [left, top, width, height] of the picture around its origin, in world units
//   draw  draw(c) draws it around (0, 0) in world units; only called the first time
// The picture is drawn at the canvas's current scale, so it stays as sharp as drawing directly,
// and it's redrawn when that scale changes (the game turns its sharpness down on a slow phone).

const MAX = 160; // pictures kept; the least recently used go first
const cache = new Map();
let cacheScale = 0;

export function stamp(ctx, key, x, y, box, draw) {
  const m = ctx.getTransform(), s = m.a; // pixels per world unit
  if (Math.abs(s - cacheScale) > 1e-3) { cache.clear(); cacheScale = s; }
  const [left, top, w, h] = box;
  let pic = cache.get(key);
  if (pic) {
    cache.delete(key); // move it to the back: most recently used
  } else {
    pic = document.createElement('canvas');
    pic.width = Math.max(1, Math.ceil(w * s));
    pic.height = Math.max(1, Math.ceil(h * s));
    const c = pic.getContext('2d');
    c.setTransform(s, 0, 0, s, -left * s, -top * s);
    draw(c);
    if (cache.size >= MAX) cache.delete(cache.keys().next().value);
  }
  cache.set(key, pic);
  // Line it up with whole screen pixels, so it isn't blurred by being drawn between them.
  const px = Math.round((x + left) * s + m.e), py = Math.round((y + top) * s + m.f);
  ctx.drawImage(pic, (px - m.e) / s, (py - m.f) / s, pic.width / s, pic.height / s);
}
