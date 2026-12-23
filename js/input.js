// Unified keyboard + touch input.
// `held` is true while a control is down; `pressed` is true for one frame after it goes down.
// Controls: left, right, up, down, jump, sword, cast, nextSpell, spell1..spell9, and enter:
// a deliberate push up (to use the obelisks and go through exits), which on the joystick needs
// a firm push close to straight up, so running with the stick tilted a little up never counts.

const KEYMAP = {
  ArrowLeft: ['left'], KeyA: ['left'],
  ArrowRight: ['right'], KeyD: ['right'],
  ArrowUp: ['up', 'jump', 'enter'], KeyW: ['up', 'jump', 'enter'],
  ArrowDown: ['down'], KeyS: ['down'],
  Space: ['jump'],
  KeyJ: ['sword'], KeyX: ['sword'],
  KeyK: ['cast'], KeyC: ['cast'],
  KeyQ: ['nextSpell'], Tab: ['nextSpell'],
};
for (let i = 1; i <= 9; i++) KEYMAP['Digit' + i] = ['spell' + i];

const held = {};
const pressedQueue = new Set();
let pressed = new Set();

export function down(name) {
  if (!held[name]) pressedQueue.add(name);
  held[name] = true;
}
export function up(name) { held[name] = false; }

const isTextBox = (el) => el?.tagName === 'TEXTAREA';

export function initInput() {
  addEventListener('keydown', (e) => {
    if (isTextBox(e.target)) return; // typing or pasting a backup code
    const names = KEYMAP[e.code];
    if (!names) return;
    e.preventDefault();
    if (!e.repeat) names.forEach(down);
  });
  addEventListener('keyup', (e) => {
    const names = KEYMAP[e.code];
    if (names) names.forEach(up);
  });
  addEventListener('blur', () => { for (const k in held) held[k] = false; });

  const isTouch = matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window;
  if (isTouch) document.body.classList.add('touch');

  // Action buttons: each finger is tracked so several buttons can be held at once.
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

  initJoystick();
  addEventListener('contextmenu', (e) => { if (!isTextBox(e.target)) e.preventDefault(); }); // but a text box needs its Paste menu
}

// Virtual joystick: drag the knob in any direction. Left/right always move;
// up/down steer when swimming as a fish.
function initJoystick() {
  const base = document.getElementById('stick');
  if (!base) return;
  const knob = base.querySelector('.knob');
  const DEAD = 0.3; // fraction of the radius before a direction counts
  const ENTER_PUSH = 0.55; // 'enter' needs the knob pushed up at least this far...
  const ENTER_SLANT = 0.4; // ...and no more sideways than this much of the upward push (about 22 degrees)
  let id = null;

  const set = (dx, dy) => {
    const r = base.clientWidth / 2 || 1;
    const len = Math.hypot(dx, dy);
    const max = r * 0.6;
    const k = len > max ? max / len : 1;
    knob.style.transform = `translate(${dx * k}px, ${dy * k}px)`;
    const nx = dx / r, ny = dy / r;
    nx < -DEAD ? down('left') : up('left');
    nx > DEAD ? down('right') : up('right');
    ny < -DEAD ? down('up') : up('up');
    ny > DEAD ? down('down') : up('down');
    ny < -ENTER_PUSH && Math.abs(nx) < -ny * ENTER_SLANT ? down('enter') : up('enter');
    const n = Math.hypot(nx, ny);
    stick.x = n > DEAD ? nx / n : 0; stick.y = n > DEAD ? ny / n : 0;
  };
  const move = (e) => {
    if (e.pointerId !== id) return;
    const b = base.getBoundingClientRect();
    set(e.clientX - (b.left + b.width / 2), e.clientY - (b.top + b.height / 2));
  };
  const end = (e) => {
    if (e.pointerId !== id) return;
    id = null;
    set(0, 0);
    base.classList.remove('on');
  };
  base.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    if (id !== null) return;
    id = e.pointerId;
    try { base.setPointerCapture(e.pointerId); } catch {}
    base.classList.add('on');
    move(e);
  });
  base.addEventListener('pointermove', move);
  base.addEventListener('pointerup', end);
  base.addEventListener('pointercancel', end);
  base.addEventListener('lostpointercapture', end);
}

// Call once at the start of every frame.
export function pollInput() {
  pressed = new Set(pressedQueue);
  pressedQueue.clear();
}

// The joystick's direction as a unit vector ({0, 0} when centred), for aiming.
const stick = { x: 0, y: 0 };

export const input = {
  stick,
  held: (name) => !!held[name],
  pressed: (name) => pressed.has(name),
};
