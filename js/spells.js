// Spells: the list of spells, the spell bar UI, and casting.
// Pick a spell on the spell bar (tap it, or keys 1-9 / Q to cycle), then press Cast.
// While in fish form the Cast button turns you back into a human instead.
import { input } from './input.js';
import { spawnFireball } from './projectiles.js';
import { setForm, canBecomeFish } from './player.js';
import { burst } from './effects.js';

const ICONS = {
  fireball: '<svg viewBox="0 0 24 24"><path d="M12 2c1 4 6 6 6 12a6 6 0 0 1-12 0c0-3 2-5 3-6 0 2 1 3 2 3 0-4 1-6 1-9z"/></svg>',
  fish: '<svg viewBox="0 0 24 24"><path d="M2 12c3-5 9-6 14-3l5-4v14l-5-4c-5 3-11 2-14-3zm5-1.5a1.3 1.3 0 1 0 0 2.6 1.3 1.3 0 0 0 0-2.6z" fill-rule="evenodd"/></svg>',
  human: '<svg viewBox="0 0 24 24"><circle cx="12" cy="5" r="3"/><path d="M8 9h8l-1 7h-2v6h-2v-6H9z"/></svg>',
};

export const SPELLS = [
  {
    id: 'fireball', name: 'Fireball', cooldown: 0.4,
    cast(p) {
      spawnFireball(p.x + p.facing * (p.w / 2 + 6), p.y - p.h * 0.55, p.facing);
    },
  },
  {
    id: 'fish', name: 'Fish form', cooldown: 0.5,
    cast(p) {
      if (!canBecomeFish(p)) return 'Fish form needs water';
      setForm(p, 'fish');
      burst(p.x, p.y - p.h / 2, '#9fe8ff', 16);
    },
  },
];

let selected = 0;
let cooldown = 0;
let ui = null;

export function initSpells() {
  const bar = document.getElementById('spells');
  const slots = SPELLS.map((s, i) => {
    const el = document.createElement('div');
    el.className = `slot spell-${s.id}`;
    el.setAttribute('aria-label', s.name);
    el.innerHTML = ICONS[s.id] + `<span class="num">${i + 1}</span>`;
    el.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      if (!bar.classList.contains('locked')) select(i); // can't switch spells while a fish
    });
    bar.appendChild(el);
    return el;
  });
  ui = {
    bar, slots,
    cast: document.querySelector('#pad .btn.cast'),
    sword: document.querySelector('#pad .btn.sword'),
    toast: document.getElementById('toast'),
    state: '',
  };
}

function select(i) {
  if (i < 0 || i >= SPELLS.length) return;
  selected = i;
}

let toastTimer = 0;
export function toast(msg) {
  ui.toast.textContent = msg;
  ui.toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => ui.toast.classList.remove('show'), 1400);
}

export function resetSpells() { cooldown = 0; }

export function updateSpells(p, dt) {
  cooldown -= dt;
  const isFish = p.form === 'fish';

  // Choosing a spell (the bar is locked while you're a fish).
  if (!isFish) {
    for (let i = 0; i < SPELLS.length; i++) if (input.pressed('spell' + (i + 1))) select(i);
    if (input.pressed('nextSpell')) select((selected + 1) % SPELLS.length);
  }

  if (input.pressed('cast') && cooldown <= 0) {
    if (isFish) {
      setForm(p, 'human');
      burst(p.x, p.y - p.h / 2, '#ffe0b0', 16);
      cooldown = 0.3;
    } else {
      const s = SPELLS[selected];
      const fail = s.cast(p);
      if (fail) { toast(fail); burst(p.x, p.y - p.h / 2, '#888', 6); cooldown = 0.15; }
      else cooldown = s.cooldown;
    }
  }

  syncUI(isFish);
}

// Update the DOM only when something changed.
function syncUI(isFish) {
  const state = `${selected}|${isFish}`;
  if (state === ui.state) return;
  ui.state = state;
  ui.slots.forEach((el, i) => el.classList.toggle('selected', i === selected));
  ui.bar.classList.toggle('locked', isFish);
  const shown = isFish ? 'human' : SPELLS[selected].id;
  ui.cast.className = ui.cast.className.replace(/\bspell-\S+/g, '').trim() + ` spell-${shown}`;
  ui.cast.innerHTML = ICONS[shown];
  ui.cast.setAttribute('aria-label', isFish ? 'Turn back into a human' : 'Cast ' + SPELLS[selected].name);
  ui.sword.classList.toggle('disabled', isFish);
}
