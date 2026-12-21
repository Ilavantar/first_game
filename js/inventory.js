// The bag: everything you've picked up that isn't energy (pearls from the giant clams, drake eggs
// from the nests, and the plants and other finds of forage.js). Its button sits on the spell bar
// next to the spellbook; tap it (or press I) to see what you carry.
// The game pauses while it's open. Counts live in progress.inventory.
import { progress } from './progress.js';

const PEARL_ICON = `<svg viewBox="0 0 24 24"><defs><radialGradient id="pearlG" cx=".38" cy=".35" r=".7">
  <stop offset="0" stop-color="#fff"/><stop offset=".5" stop-color="#ece4f4"/><stop offset="1" stop-color="#a99cc6"/></radialGradient></defs>
  <circle cx="12" cy="12" r="8" fill="url(#pearlG)"/></svg>`;
const EGG_ICON = `<svg viewBox="0 0 24 24"><path d="M12 3c4 0 7 6 7 11a7 7 0 0 1-14 0c0-5 3-11 7-11z" fill="#c8d8e8"/>
  <path d="M8 9c1-3 2-4 3-4" stroke="#fff" stroke-width="1.5" fill="none" stroke-linecap="round" opacity=".8"/>
  <circle cx="10" cy="13" r="1.1" fill="#6a86a8"/><circle cx="14.5" cy="10.5" r=".9" fill="#6a86a8"/>
  <circle cx="13.5" cy="16" r="1.2" fill="#6a86a8"/><circle cx="9" cy="17.5" r=".8" fill="#6a86a8"/></svg>`;
const BAG_ICON = '<svg viewBox="0 0 24 24"><path d="M9 4h6l-1.5 3h-3zM8.5 8h7C19 10 21 14 20 17.5 19.3 20 16.5 21 12 21s-7.3-1-8-3.5C3 14 5 10 8.5 8z"/></svg>';

// Things that grow (or lie) out in the world, picked up by touch (see forage.js). Each icon is drawn
// on a 24 x 24 grid with its foot on the bottom edge: forage.js draws the same picture in the world.
const REDCAP_ICON = `<svg viewBox="0 0 24 24"><path d="M10 13h4l1 10H9z" fill="#f2e8d6"/>
  <path d="M2.5 14C3 7 7.5 3.5 12 3.5S21 7 21.5 14z" fill="#d23a2c"/><path d="M2.5 14h19" stroke="#8e2018" stroke-width="1.4"/>
  <circle cx="8" cy="9" r="1.6" fill="#fff4e8"/><circle cx="13.5" cy="6.5" r="1.3" fill="#fff4e8"/><circle cx="16.5" cy="11" r="1.5" fill="#fff4e8"/>
  <circle cx="11.5" cy="11.5" r="1" fill="#fff4e8"/></svg>`;
const SAGE_ICON = `<svg viewBox="0 0 24 24"><path d="M12 24V6" stroke="#6f8a5a" stroke-width="1.6"/>
  <g fill="#9cb58a"><ellipse cx="8" cy="18" rx="4.5" ry="2.2" transform="rotate(-30 8 18)"/><ellipse cx="16" cy="17" rx="4.5" ry="2.2" transform="rotate(30 16 17)"/>
  <ellipse cx="8.5" cy="12" rx="3.8" ry="2" transform="rotate(-35 8.5 12)"/><ellipse cx="15.5" cy="11" rx="3.8" ry="2" transform="rotate(35 15.5 11)"/>
  <ellipse cx="12" cy="5" rx="2" ry="3.4"/></g><g fill="#b39ad8"><circle cx="12" cy="2.6" r="1.2"/><circle cx="10.8" cy="7" r=".9"/><circle cx="13.2" cy="7.6" r=".9"/></g></svg>`;
const MINT_ICON = `<svg viewBox="0 0 24 24"><path d="M12 24V5M12 18l-5-3M12 13l5-3" stroke="#3f8a52" stroke-width="1.6" fill="none"/>
  <g fill="#5cc07a"><ellipse cx="6" cy="14.5" rx="4" ry="2.8" transform="rotate(25 6 14.5)"/><ellipse cx="17.5" cy="9.5" rx="4" ry="2.8" transform="rotate(-25 17.5 9.5)"/>
  <ellipse cx="17" cy="19" rx="3.6" ry="2.5" transform="rotate(-20 17 19)"/></g>
  <g fill="#c9a6f0"><circle cx="12" cy="2.5" r="1.4"/><circle cx="12" cy="5" r="1.6"/><circle cx="12" cy="7.6" r="1.5"/></g></svg>`;
const LETTUCE_ICON = `<svg viewBox="0 0 24 24"><g fill="#4fcf6e" stroke="#2c9a4a" stroke-width=".8">
  <path d="M12 24C6 22 3 15 5 9c2 3 3 6 4 9 0-5 0-10 3-15 3 5 3 10 3 15 1-3 2-6 4-9 2 6-1 13-7 15z"/></g>
  <path d="M12 23V6M12 19l-4-6M12 18l4-6" stroke="#b8f5c4" stroke-width=".9" fill="none" opacity=".8"/></svg>`;
const GLOWCAP_ICON = `<svg viewBox="0 0 24 24"><defs><radialGradient id="glowcapG" cx=".5" cy=".7" r=".7">
  <stop offset="0" stop-color="#d4fff4"/><stop offset="1" stop-color="#36d0b8"/></radialGradient></defs>
  <path d="M7 15h2l.6 9H6.4zM15.2 12h2.2l.7 12h-3.6z" fill="#cdeee6"/>
  <path d="M2.5 16c0-4 2.5-6.5 5.5-6.5s5.5 2.5 5.5 6.5z" fill="url(#glowcapG)"/>
  <path d="M10 13c0-5 3-8.5 6.3-8.5S22.5 8 22.5 13z" fill="url(#glowcapG)"/>
  <circle cx="14" cy="8.5" r="1" fill="#fff"/><circle cx="18.5" cy="7.6" r=".8" fill="#fff"/><circle cx="6.5" cy="12.5" r=".8" fill="#fff"/></svg>`;
const CLOUDBELL_ICON = `<svg viewBox="0 0 24 24"><path d="M12 24V8C12 5 9 3.5 6.5 4M12 9c0-3 3-4.5 5.5-4" stroke="#7aa77e" stroke-width="1.4" fill="none"/>
  <path d="M13 21c-3-1-6 0-7.5 2M12 18c3-1 5.5 0 7 2" stroke="#7aa77e" stroke-width="1.3" fill="none"/>
  <g fill="#dcecff" stroke="#9ec0ec" stroke-width=".7"><path d="M3 12c0-4 1.5-6.5 3.5-6.5S10 8 10 12l-1.2-1-1.1 1-1.2-1-1.2 1-1.1-1z"/>
  <path d="M14 13c0-4 1.5-6.5 3.5-6.5S21 9 21 13l-1.2-1-1.1 1-1.2-1-1.2 1-1.1-1z"/></g>
  <circle cx="6.5" cy="12.3" r=".9" fill="#ffe8a0"/><circle cx="17.5" cy="13.3" r=".9" fill="#ffe8a0"/></svg>`;
const FEATHER_ICON = `<svg viewBox="0 0 24 24"><path d="M6 23C8 15 12 7 20 2c1 6-2 13-9 17z" fill="#eef1f5" stroke="#aab4c2" stroke-width=".8"/>
  <path d="M6 23C10 15 14 9 19 4" stroke="#8a96a8" stroke-width="1.1" fill="none"/>
  <path d="M15 5l2 3M12.5 9l2.4 2.4M10.5 13l2.3 2" stroke="#c4ccd8" stroke-width=".8"/><path d="M17.5 3.2c1 .5 2 .3 2.5-1.2" stroke="#6b7486" stroke-width="1.2" fill="none"/></svg>`;
const GRAPES_ICON = `<svg viewBox="0 0 24 24"><defs><radialGradient id="grapeG" cx=".35" cy=".35" r=".7">
  <stop offset="0" stop-color="#dcffd0"/><stop offset=".6" stop-color="#5fd38a"/><stop offset="1" stop-color="#2d8a5a"/></radialGradient></defs>
  <path d="M12 24V4M12 12 7 8M12 16l5-4M12 20l-5-3" stroke="#3e7a52" stroke-width="1.3" fill="none"/>
  <g fill="url(#grapeG)"><circle cx="12" cy="3.5" r="2.2"/><circle cx="7" cy="7.5" r="2.2"/><circle cx="9.5" cy="10" r="2"/>
  <circle cx="17" cy="11.5" r="2.2"/><circle cx="14.6" cy="14" r="2"/><circle cx="6.5" cy="16.5" r="2.2"/><circle cx="9.3" cy="19" r="2"/></g></svg>`;
const TRUFFLE_ICON = `<svg viewBox="0 0 24 24"><defs><radialGradient id="truffleG" cx=".4" cy=".35" r=".75">
  <stop offset="0" stop-color="#8a6448"/><stop offset="1" stop-color="#2e1c14"/></radialGradient></defs>
  <path d="M3 18c-1-5 2-9 5-10 1-3 6-4 8-1 4 0 6 4 5 8 1 4-2 8-6 8H8c-3 0-5-2-5-5z" fill="url(#truffleG)"/>
  <g fill="#e8c060"><circle cx="9" cy="12" r=".9"/><circle cx="14" cy="10" r=".8"/><circle cx="16.5" cy="15" r="1"/><circle cx="11" cy="17" r=".8"/>
  <circle cx="6.5" cy="17.5" r=".7"/></g><g fill="#5a3e2e"><circle cx="12" cy="13.5" r="1.4"/><circle cx="18" cy="11" r="1.1"/><circle cx="8" cy="20.5" r="1.1"/></g></svg>`;
const CORAL_ICON = `<svg viewBox="0 0 24 24"><g stroke="#ff8a5c" stroke-width="2.6" stroke-linecap="round" fill="none">
  <path d="M12 24V11M12 17 6 12V7M12 14l6-5V4M6 12 3 10M18 9l3-1"/></g>
  <g fill="#ffe27a"><path d="M6 2.5l1 2.2 2.3.3-1.7 1.6.5 2.3L6 7.8 3.9 8.9l.5-2.3L2.7 5l2.3-.3z"/>
  <path d="M18 .5l.8 1.8 1.9.2-1.4 1.3.4 1.9-1.7-1-1.7 1 .4-1.9L15.3 2.5l1.9-.2z"/><circle cx="12" cy="10.5" r="1.6"/><circle cx="3" cy="10" r="1.2"/><circle cx="21" cy="8" r="1.2"/></g></svg>`;
const ORCHID_ICON = `<svg viewBox="0 0 24 24"><path d="M12 24c0-5 1-8 0-12" stroke="#4e7a5a" stroke-width="1.5" fill="none"/>
  <path d="M12 22c-4 0-7-2-8-4 3 0 6 1 8 4zM12 21c3-1 6-1 8 0-2 2-5 2-8 0z" fill="#5f9a6a"/>
  <g fill="#9a6ae8"><ellipse cx="12" cy="4.5" rx="2.6" ry="4"/><ellipse cx="6" cy="9" rx="4.2" ry="2.4" transform="rotate(-20 6 9)"/>
  <ellipse cx="18" cy="9" rx="4.2" ry="2.4" transform="rotate(20 18 9)"/></g>
  <path d="M8.5 11c1 4 6 4 7 0-1.5 1-5.5 1-7 0z" fill="#e2c8ff"/><path d="M12.6 6 10.8 9.4h1.8l-1.2 3 3-4.2h-1.9l1.2-2.2z" fill="#ffe25a"/></svg>`;

// Every kind of thing the bag can hold, in the order they're shown. tier: how rare it is, shown in
// the bag ('common' things grow where anyone can walk or dive, 'uncommon' ones need a spell or a form
// to reach, 'rare' ones grow by the most dangerous places).
export const ITEMS = {
  pearl: { name: 'Pearl', plural: 'Pearls', icon: PEARL_ICON, color: '230, 220, 245',
    description: 'From the giant clams in the sharks\' waters. Take one while the clam is open.' },
  drakeEgg: { name: 'Drake egg', plural: 'Drake eggs', icon: EGG_ICON, color: '200, 216, 232',
    description: 'Taken from a drake nest in the ruins of the old sky city.' },
  redcap: { name: 'Redcap', plural: 'Redcaps', icon: REDCAP_ICON, color: '220, 90, 70', tier: 'common',
    description: 'A red-capped mushroom from the forest floor.' },
  sage: { name: 'Wild sage', plural: 'Wild sage', icon: SAGE_ICON, color: '160, 190, 140', tier: 'common',
    description: 'A fragrant herb that grows in open ground.' },
  waterMint: { name: 'Water mint', plural: 'Water mint', icon: MINT_ICON, color: '110, 200, 140', tier: 'common',
    description: 'Grows on the bottom of the lake and in quiet pools.' },
  seaLettuce: { name: 'Sea lettuce', plural: 'Sea lettuce', icon: LETTUCE_ICON, color: '90, 210, 120', tier: 'common',
    description: 'Frilly green weed from the shallow sea by the shore.' },
  glowcap: { name: 'Glowcap', plural: 'Glowcaps', icon: GLOWCAP_ICON, color: '80, 220, 200', tier: 'uncommon',
    description: 'A softly glowing mushroom that only grows in the dark, in caves and tiny tunnels.' },
  cloudbell: { name: 'Cloudbell', plural: 'Cloudbells', icon: CLOUDBELL_ICON, color: '170, 200, 245', tier: 'uncommon',
    description: 'A pale flower that grows high up, where the wind blows clouds past.' },
  gullFeather: { name: 'Gull feather', plural: 'Gull feathers', icon: FEATHER_ICON, color: '210, 216, 226', tier: 'uncommon',
    description: 'Found up on the brass harbour\'s airships and towers.' },
  seaGrapes: { name: 'Sea grapes', plural: 'Sea grapes', icon: GRAPES_ICON, color: '100, 210, 140', tier: 'uncommon',
    description: 'Bubbly sea weed from the deep caves and ledges, too deep for one breath.' },
  starCoral: { name: 'Star coral', plural: 'Star coral', icon: CORAL_ICON, color: '255, 160, 90', tier: 'rare',
    description: 'Glowing coral from around the city of the sea people, where the sharks swim.' },
  giantTruffle: { name: 'Giant\'s truffle', plural: 'Giant\'s truffles', icon: TRUFFLE_ICON, color: '170, 120, 80', tier: 'rare',
    description: 'Grows only in the ground the giants tread. Good luck digging it up.' },
  stormOrchid: { name: 'Storm orchid', plural: 'Storm orchids', icon: ORCHID_ICON, color: '170, 120, 240', tier: 'rare',
    description: 'Blooms on the ruins of the old sky city, among the drakes.' },
};
const TIER_NAMES = { common: 'Common', uncommon: 'Uncommon', rare: 'Rare' };

let ui = null;
let open = false;
let openedAt = 0;
export const isInventoryOpen = () => open;

export function initInventory() {
  const bar = document.getElementById('spells');
  const btn = document.createElement('div');
  btn.className = 'slot bag-btn';
  btn.setAttribute('aria-label', 'Bag');
  btn.innerHTML = BAG_ICON;
  btn.addEventListener('pointerdown', (e) => { e.preventDefault(); openBag(); });
  bar.appendChild(btn);

  const bag = document.getElementById('bag');
  bag.innerHTML = `
    <div class="panel" role="dialog" aria-label="Bag">
      <header><h2>Bag</h2><button class="close" aria-label="Close">✕</button></header>
      <div class="grid"></div>
      <p class="empty">Nothing here yet. Mushrooms and herbs grow all over the land, pearls hide in the giant clams under the sea, and drakes keep eggs in their nests.</p>
    </div>`;
  const grid = bag.querySelector('.grid');
  const cards = Object.entries(ITEMS).map(([id, it]) => {
    const el = document.createElement('div');
    el.className = 'card';
    el.style.setProperty('--item', it.color);
    const tier = it.tier ? ` <em class="tier ${it.tier}">${TIER_NAMES[it.tier]}</em>` : '';
    el.innerHTML = `<span class="icon">${it.icon}</span><span class="text"><b>${it.plural}${tier}</b><small>${it.description}</small></span><span class="count"></span>`;
    grid.appendChild(el);
    return { id, el };
  });
  const fresh = () => performance.now() - openedAt < 400; // ignore the tap that opened it
  bag.querySelector('.close').addEventListener('click', () => { if (!fresh()) closeBag(); });
  bag.addEventListener('click', (e) => { if (e.target === bag && !fresh()) closeBag(); });
  addEventListener('keydown', (e) => {
    if (e.code === 'Escape' && open) closeBag();
    else if (e.code === 'KeyI' && !e.repeat) open ? closeBag() : openBag();
  });
  ui = { btn, bag, cards, empty: bag.querySelector('.empty') };
}

function openBag() {
  openedAt = performance.now();
  open = true;
  ui.btn.classList.remove('attention');
  ui.bag.classList.add('open');
  let any = false;
  for (const { id, el } of ui.cards) {
    const n = progress.inventory[id] ?? 0;
    el.hidden = n === 0;
    el.querySelector('.count').textContent = `×${n}`;
    any ||= n > 0;
  }
  ui.empty.hidden = any;
}

function closeBag() {
  open = false;
  ui.bag.classList.remove('open');
}

// Puts n of an item in the bag and makes the bag button glow. Returns how many you have now.
export function addItem(id, n = 1) {
  progress.inventory[id] = (progress.inventory[id] ?? 0) + n;
  ui?.btn.classList.add('attention');
  return progress.inventory[id];
}
