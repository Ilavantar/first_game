// What the player has earned: energy now, upgrades later. Kept in one place so an upgrade
// screen (or the obelisk) can read and spend it without touching the rest of the game.
// It lasts for the session and is kept when the player dies.

export const progress = {
  energy: 0,     // current energy, ready to spend
  earned: 0,     // total ever collected (for stats or unlocks)
  upgrades: {},  // id -> level, filled in by the future upgrade system
};

export function addEnergy(n) {
  progress.energy += n;
  progress.earned += n;
  bump = true;
}

// Returns false (and spends nothing) if there isn't enough.
export function spendEnergy(n) {
  if (progress.energy < n) return false;
  progress.energy -= n;
  return true;
}

// Counter in the top-left HUD.
let shown = -1, bump = false;
export function syncEnergyCount() {
  if (progress.energy === shown) return;
  shown = progress.energy;
  const el = document.getElementById('energyCount');
  el.textContent = progress.energy;
  if (bump) { // little pop when energy comes in
    bump = false;
    el.classList.remove('gain'); void el.offsetWidth; el.classList.add('gain');
  }
}
