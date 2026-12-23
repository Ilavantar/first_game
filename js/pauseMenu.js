// The menu button in the top-left corner (or P): pauses the game, and goes back to the main menu, where
// you can switch to another playthrough. Going back loads the page afresh, so nothing of one playthrough can
// leak into the next (and it picks up a new version of the game, if there is one).
import { progress } from './progress.js';
import { currentSlot, saveNow } from './saveGame.js';
import { isMainMenuOpen, playTimeText } from './mainMenu.js';

let el = null, open = false, stuck = false;

export const isPauseMenuOpen = () => open;

// blocked(): whether another window is already open.
export function initPauseMenu(blocked) {
  el = document.getElementById('pause');
  const btn = document.getElementById('menuBtn');
  btn.innerHTML = '<svg viewBox="0 0 24 24"><path d="M4 6h16v2.4H4zm0 4.8h16v2.4H4zm0 4.8h16V18H4z"/></svg>';
  const toggle = () => {
    btn.blur(); // so Space jumps instead of pressing it again
    if (open) { if (!stuck) close(); return; }
    if (isMainMenuOpen() || blocked()) return;
    open = true;
    render();
  };
  btn.addEventListener('click', toggle);
  addEventListener('keydown', (e) => {
    if (e.code === 'KeyP' && !e.repeat) toggle();
    else if (e.code === 'Escape' && open && !stuck) close();
  });
  el.addEventListener('click', (e) => {
    const act = e.target.closest('[data-act]')?.dataset.act;
    if (act === 'resume') close();
    else if (act === 'leave') location.reload();
    else if (act === 'quit') {
      if (saveNow()) location.reload();
      else if (!stuck) render('The browser wouldn\'t save your progress. If you leave now, you lose what you did since the last save.');
    }
  });
}

function close() {
  open = false;
  el.classList.remove('open');
}

function render(problem = '') {
  const slot = currentSlot();
  el.innerHTML = `<div class="panel" role="dialog" aria-label="Game menu">
    <h1>Paused</h1>
    <p class="hint">${problem || (slot ? `Slot ${slot} · ${playTimeText(progress.playTime)} played. The game saves by itself.` : 'Test mode isn\'t saved.')}</p>
    <button class="play" data-act="resume">Resume</button>
    ${problem || !slot ? '<button data-act="leave">Leave without saving</button>' : '<button data-act="quit">Save and go to main menu</button>'}</div>`;
  el.classList.add('open');
}

// This playthrough was opened in another tab: this one stops, so the two don't write over each other.
export function showTaken() {
  open = stuck = true;
  el.innerHTML = `<div class="panel" role="alertdialog" aria-label="Playthrough open elsewhere">
    <h1>Open in another tab</h1>
    <p class="hint">This playthrough was opened or deleted in another tab, so it stopped here.</p>
    <button class="play" data-act="leave">Main menu</button></div>`;
  el.classList.add('open');
}
