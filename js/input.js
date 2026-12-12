// Unified keyboard + touch input.
// `held` is true while a control is down; `pressed` is true for one frame after it goes down.

const KEYMAP = {
  ArrowLeft: 'left', KeyA: 'left',
  ArrowRight: 'right', KeyD: 'right',
  ArrowUp: 'jump', KeyW: 'jump', Space: 'jump',
  KeyJ: 'sword', KeyX: 'sword',
  KeyK: 'fire', KeyC: 'fire',
};

const held = {};
const pressedQueue = new Set();
let pressed = new Set();

function down(name) {
  if (!held[name]) pressedQueue.add(name);
  held[name] = true;
}
function up(name) { held[name] = false; }

export function initInput() {
  addEventListener('keydown', (e) => {
    const name = KEYMAP[e.code];
    if (!name) return;
    e.preventDefault();
    if (!e.repeat) down(name);
  });
  addEventListener('keyup', (e) => {
    const name = KEYMAP[e.code];
    if (name) up(name);
  });
  addEventListener('blur', () => { for (const k in held) held[k] = false; });

  // Touch buttons: each finger is tracked so several buttons can be held at once.
  const isTouch = matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window;
  if (isTouch) document.body.classList.add('touch');

  for (const btn of document.querySelectorAll('#pad .btn')) {
    const name = btn.dataset.key;
    const pointers = new Set();
    const release = (e) => {
      pointers.delete(e.pointerId);
      if (pointers.size === 0) { up(name); btn.classList.remove('on'); }
    };
    btn.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      try { btn.setPointerCapture(e.pointerId); } catch {}
      pointers.add(e.pointerId);
      down(name);
      btn.classList.add('on');
    });
    btn.addEventListener('pointerup', release);
    btn.addEventListener('pointercancel', release);
    btn.addEventListener('lostpointercapture', release);
  }
  addEventListener('contextmenu', (e) => e.preventDefault());
}

// Call once at the start of every frame.
export function pollInput() {
  pressed = new Set(pressedQueue);
  pressedQueue.clear();
}

export const input = {
  held: (name) => !!held[name],
  pressed: (name) => pressed.has(name),
};
