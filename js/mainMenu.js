// The main menu, shown when the game starts. The world is drawn behind it but stands
// still until a button is picked:
//   Play       the normal game.
//   Test mode  the same game, starting with ENERGY.testModeStart energy so you can try
//              building without collecting it first. A "TEST" tag shows next to the HUD.
import { ENERGY } from './config.js';
import { progress } from './progress.js';

let open = true;
export const isMainMenuOpen = () => open;

export function initMainMenu() {
  const el = document.getElementById('menu');
  el.innerHTML = `
    <div class="panel" role="dialog" aria-label="Main menu">
      <h1>Metroidvania</h1>
      <button class="play" autofocus>Play</button>
      <button class="test">Test mode</button>
      <p class="hint">Test mode starts with ${ENERGY.testModeStart.toLocaleString('en')} energy</p>
    </div>`;
  el.classList.add('open');
  const start = (test) => {
    if (!open) return;
    open = false;
    el.classList.remove('open');
    if (test) {
      progress.energy += ENERGY.testModeStart; // not counted in `earned`: it wasn't collected
      document.body.classList.add('test-mode');
    }
  };
  el.querySelector('.play').addEventListener('click', () => start(false));
  el.querySelector('.test').addEventListener('click', () => start(true));
  el.querySelector('.play').focus();
}
