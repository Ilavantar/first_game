// The part of the world on screen this frame, in world units. main.js sets it before drawing,
// so every module can skip what's off screen, above or below as well as to the sides.
// (The world stacks areas on top of each other: the drake skies over the harbour over the sea city.)
export const view = { x: 0, y: 0, w: 0, h: 0 };

export function setView(cam, w, h) {
  view.x = cam.x; view.y = cam.y; view.w = w; view.h = h;
}

// Could something at (x, y) show on screen? It may reach `w` to either side and `h` above or below.
// Be generous: a margin too big only costs a little drawing, one too small makes things pop in.
export const onScreen = (x, y, w, h = 600) =>
  x + w > view.x && x - w < view.x + view.w && y + h > view.y && y - h < view.y + view.h;
