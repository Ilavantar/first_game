// Trade goods: what the merchants of each city sell, to carry somewhere else and sell for more. They're ordinary
// items (inventory.js puts them in ITEMS), but heavy: `kg` each, while what you gather and brew weighs next to nothing.
// `price` is what one costs at home on an ordinary day, `from` the market that sells it (a kind of trader, see MARKETS).
// What the other cities pay is worked out in market.js. Also the magic bags, which let you carry more.
//
// To add one: a line in GOODS. Never rename or remove one without a migration in saves.js.
// Only plain data here, so the tools can read it without a browser.

// The markets: the traders who buy and sell trade goods, one in each city, by trader kind.
export const MARKETS = {
  forest: { city: 'Forest village' },
  steam: { city: 'Brass harbour' },
  sky: { city: 'Sky city' },
  sea: { city: 'Pearl city' },
  dwarf: { city: 'City of the dwarves' },
  deep: { city: 'City of the deep folk' },
  bough: { city: 'Bough city' },
  hoard: { city: 'Dragon kingdom' },
};

const svg = (body) => `<svg viewBox="0 0 24 24">${body}</svg>`;
const good = (from, name, plural, kg, price, color, description, body) => ({ from, name, plural, kg, price, color, description, tier: 'goods', icon: svg(body) });

export const GOODS = {
  // The forest village
  honey: good('forest', 'Pot of forest honey', 'Pots of forest honey', 4, 14, '240, 176, 60', 'Dark and slow. The bees were not asked.',
    '<path d="M5 9h14c2 3 2.5 9-1 13H6C2.5 18 3 12 5 9z" fill="#c8743a"/><path d="M4.5 6h15v3.5h-15z" fill="#f2e2b8"/><path d="M6 9.5h12c0 2-1.5 2-1.5 4s-2 2-2 0-1.5-1.5-1.5.5-2 2-2 0S6 12 6 9.5z" fill="#ffc23a"/><path d="M12 14.5l3 1.7v3.4L12 21.3l-3-1.7v-3.4z" fill="#f0a020" stroke="#7a3e14"/><path d="M9 6c0-3 6-3 6 0" stroke="#a87a4a" stroke-width="1.4" fill="none"/>'),
  woodCarving: good('forest', 'Wood carving', 'Wood carvings', 3, 18, '190, 130, 80', 'A deer, whittled by the fire on a long evening.',
    '<path d="M4 23v-2.5h16V23z" fill="#6a4428"/><path d="M7 20.5V13c-2-1-2-4 0-5l1.5-1 2.5 4h6c2 0 2.5 1.5 2.5 3v6.5h-2V16h-7v4.5z" fill="#b8793e"/><path d="M7.5 7.5C5 7 4 5 4 2M5 4.8 2.5 4M8.5 7c1-1.5 3-2.5 3-5M10.8 4.5l2.7-.5" stroke="#8a5a2c" stroke-width="1.5" fill="none" stroke-linecap="round"/><circle cx="7.5" cy="9.8" r=".9" fill="#3a2414"/><path d="M12 13.5h5M13 15h3" stroke="#e0a868"/>'),
  furs: good('forest', 'Bundle of furs', 'Bundles of furs', 6, 26, '180, 140, 110', 'Shed in spring, combed and tied up. Warm all the way through.',
    '<path d="M2 11c3-3 17-3 20 0 1.5 3 1.5 7 0 10-4 2.5-16 2.5-20 0-1.5-3-1.5-7 0-10z" fill="#8a5a3a"/><path d="M2 11c3-3 17-3 20 0-3 3-17 3-20 0z" fill="#c89868"/><path d="M4 15l1 2M8 16l.5 2.5M12.5 16l.5 2.5M17 16l.5 2M20 14.5l.5 2M6 19l.5 1.5M15 19.5l.5 1.5" stroke="#5a3620" stroke-width="1.2"/><path d="M8 8.9V22.5M16 8.9V22.5" stroke="#f0dca4" stroke-width="1.6"/><path d="M12 9c-2-3-6-5-6-2s4 2 6 2zm0 0c2-3 6-5 6-2s-4 2-6 2z" fill="#f0dca4"/>'),
  cider: good('forest', 'Keg of cider', 'Kegs of cider', 9, 34, '210, 120, 60', 'Pressed from windfall apples. It has been asleep for a year, and wakes up quickly.',
    '<ellipse cx="12" cy="13" rx="9.5" ry="9" fill="#9a5f30"/><path d="M8 5v16M12 4v18M16 5v16" stroke="#7a4622"/><path d="M4.5 8.5c4-1.5 11-1.5 15 0M4.5 17.5c4 1.5 11 1.5 15 0" stroke="#4a4e58" stroke-width="2" fill="none"/><circle cx="12" cy="13" r="3.3" fill="#d8443a"/><path d="M12 10.5c0-1.5 1-2.5 2-2.5" stroke="#3a6a2c" stroke-width="1.4" fill="none"/><path d="M4 22h4M16 22h4" stroke="#5a3a22" stroke-width="2.5"/>'),
  // The brass harbour
  clockToy: good('steam', 'Clockwork bird', 'Clockwork birds', 3, 42, '232, 180, 90', 'Wind it up and it sings. It knows one song.',
    '<path d="M4 13c0-5 4-7 8-7 3 0 5 1.5 5.5 4L22 11l-4 2c0 5-3 7-7 7-5 0-7-3-7-7z" fill="#d8a040"/><path d="M7 13c2-2 6-2 7 0-1 4-5 5-8 3z" fill="#8a5a24"/><circle cx="15" cy="9.5" r="1.4" fill="#1e2a3a"/><path d="M10 6V3M7.5 3h5" stroke="#8a8a96" stroke-width="1.8"/><path d="M9 20v3M13 19.5V23M7 23h8" stroke="#6a4a20" stroke-width="1.4"/><circle cx="9.5" cy="14.3" r="1.2" fill="#ffe08a"/>'),
  brassGears: good('steam', 'Crate of brass gears', 'Crates of brass gears', 8, 48, '216, 160, 72', 'Every size from a coin to a cartwheel. Something will need one.',
    '<g fill="#d8a848"><circle cx="8" cy="9" r="5"/><path d="M7 2.5h2V15H7zM1.5 8h13v2h-13zM3.7 3.3l1.4-1.4 8.7 11.2-1.4 1.4zM12.3 2.7l1.4 1.4L4 14l-1.4-1.4z"/><circle cx="17" cy="9" r="3.6"/><path d="M16.2 4.5h1.6v9h-1.6zM12.5 8.2h9v1.6h-9z"/></g><circle cx="8" cy="9" r="2" fill="#5a3a18"/><circle cx="17" cy="9" r="1.4" fill="#5a3a18"/><path d="M2 13h20v10H2z" fill="#9a6a3e"/><path d="M2 16.3h20M2 19.6h20" stroke="#6a4426"/><path d="M4 13v10M20 13v10" stroke="#6a4426" stroke-width="1.8"/>'),
  steamKettle: good('steam', 'Self-boiling kettle', 'Self-boiling kettles', 6, 64, '220, 130, 90', 'It boils when it feels like it, which is most of the time.',
    '<path d="M5 12c0-4 3-6 7-6s7 2 7 6l1 8c0 2-2 2-3 2H7c-1 0-3 0-3-2z" fill="#c86a40"/><path d="M18.5 13 23 9.5l-.5 3-3 4z" fill="#a04e2a"/><path d="M6 8C4 1 20 1 18 8" stroke="#3a3e48" stroke-width="1.7" fill="none"/><path d="M4.5 17h15" stroke="#f0b080" stroke-width="1.3"/><circle cx="12" cy="13" r="2.7" fill="#f4ead8"/><path d="M12 13l1.3-1.6" stroke="#c02a20"/><path d="M22 7c-1-1.5 1-2 0-4" stroke="#fff" stroke-width="1.2" fill="none" opacity=".8"/>'),
  spyglass: good('steam', 'Spyglass', 'Spyglasses', 2, 85, '240, 200, 110', 'Good enough to see who is coming, and to be out when they arrive.',
    '<path d="M2 17.5l3 4.5 6-3.8-3-4.8z" fill="#7a3a2a"/><path d="M7.5 13l3.5 5.5 5.5-3.5L13 9.5z" fill="#d8a848"/><path d="M12.5 8.5l4 6.5 6-4L18.5 4z" fill="#a8783a"/><path d="M18 3.5l1.5-1 4 7-1.5 1z" fill="#ffe08a"/><path d="M4 16.2l3 4.5M9.5 12l3 5M15 7l3.7 6" stroke="#5a3a18"/><path d="M20.5 4.5l2 3.5" stroke="#bfe8ff" stroke-width="1.3"/>'),
  // The sky city
  windChimes: good('sky', 'Set of wind chimes', 'Sets of wind chimes', 2, 38, '200, 220, 250', 'Tuned to the west wind. In any other wind they complain.',
    '<path d="M12 1v3" stroke="#d8b040" stroke-width="1.3"/><path d="M4 7c0-2 4-3.5 8-3.5S20 5 20 7z" fill="#e8eef8"/><path d="M3.5 7h17v1.5h-17z" fill="#d8b040"/><path d="M5.5 8.5V19M9.7 8.5v13M14.3 8.5V20M18.5 8.5V17" stroke="#a8c4ec" stroke-width="2.3" stroke-linecap="round"/><path d="M5 10v7M9.2 10v9" stroke="#fff" stroke-width=".7"/><path d="M12 8.5V17" stroke="#d8b040" stroke-width=".8"/><path d="M12 17l2 2.5-2 3-2-3z" fill="#f0c84a"/>'),
  cloudWool: good('sky', 'Bale of cloud wool', 'Bales of cloud wool', 5, 56, '225, 235, 250', 'Combed out of passing clouds. Tie it down.',
    '<path d="M3 16c-3-3 0-7 3-6 0-5 7-7 9-3 4-1 7 3 5 6 3 3 1 7-3 7H7c-4 0-5-2-4-4z" fill="#eef4fc"/><path d="M6 17c-1-2 0-4 2-4M12 9c2-1 4 0 4 2M15 16c2 0 3-1 3-3" stroke="#a8bede" stroke-width="1.2" fill="none" stroke-linecap="round"/><path d="M9 5.5V20M15.5 7V20" stroke="#6a86c8" stroke-width="1.5"/><path d="M2 14.5h19.5" stroke="#6a86c8" stroke-width="1.5"/>'),
  starChart: good('sky', 'Star chart', 'Star charts', 1.5, 78, '130, 150, 230', 'Every star that is still where it was.',
    '<path d="M4 5h16v15H4z" fill="#22306a"/><path d="M2.5 2.5h19v3.2h-19zM2.5 19h19v3.2h-19z" fill="#e8d8a8"/><path d="M2.5 4.1h19M2.5 20.6h19" stroke="#b89a58"/><path d="M7 16l3-6 5 2 2.5-4" stroke="#8aa8f0" stroke-width=".9" fill="none"/><g fill="#ffe9a0"><circle cx="7" cy="16" r="1.2"/><circle cx="10" cy="10" r="1.5"/><circle cx="15" cy="12" r="1.2"/><circle cx="17.5" cy="8" r="1.4"/><circle cx="13" cy="16.5" r=".7"/><circle cx="6.5" cy="8.5" r=".7"/></g>'),
  skyMarble: good('sky', 'Block of sky marble', 'Blocks of sky marble', 14, 110, '210, 220, 240', 'It floated until somebody carved a price on it.',
    '<path d="M2 9l10-5 10 5-10 5z" fill="#ffffff"/><path d="M2 9l10 5v9L2 18z" fill="#c4d0e8"/><path d="M22 9l-10 5v9l10-5z" fill="#94a6cc"/><path d="M5 10.5l3 5-1 4M9 8l5 .5 3-1.5M19 11l-3 4 .5 4" stroke="#d8b040" stroke-width="1" fill="none"/>'),
  // The pearl city, of the sea people
  seaSalt: good('sea', 'Sack of blue salt', 'Sacks of blue salt', 7, 32, '130, 190, 240', 'From a sea older than this one. Use half as much as you think.',
    '<path d="M6 10c-4 3-5 9-3 12h18c2-3 1-9-3-12z" fill="#d8c49a"/><path d="M5 10c0-4 3-6 7-6s7 2 7 6c-3 1.5-11 1.5-14 0z" fill="#8ac4f4"/><path d="M8 8l2-3 2 2 2-3 3 4" stroke="#fff" stroke-width="1.2" fill="none"/><path d="M5 10c3 1.5 11 1.5 14 0" stroke="#a88e58" stroke-width="1.6" fill="none"/><path d="M12 13.5l3 4-3 3-3-3z" fill="#5a9ae0"/>'),
  kelpCloth: good('sea', 'Roll of kelp cloth', 'Rolls of kelp cloth', 4, 46, '90, 190, 140', 'Never dries out, never wears out, and smells of low tide only a little.',
    '<path d="M7 6h13c2 0 2 6 0 6H7z" fill="#3f9a6a"/><path d="M7 6h13M7 8h14M7 10h14" stroke="#7ad8a0" stroke-width=".7"/><ellipse cx="6.5" cy="9" rx="3" ry="4" fill="#2c7a52"/><ellipse cx="6.5" cy="9" rx="1.4" ry="2" fill="#d8c49a"/><path d="M8 12.5h12V22c-2-1.5-4 1.5-6 0s-4 1.5-6 0z" fill="#58b884"/><path d="M10 14c2 1.5 4-1.5 8 0M10 17.5c2 1.5 4-1.5 8 0" stroke="#c0f0d0" stroke-width="1" fill="none"/>'),
  nacreBowl: good('sea', 'Nacre bowl', 'Nacre bowls', 5, 62, '235, 200, 230', 'Cut from one shell. Soup looks better in it, and so do you.',
    '<path d="M2 9h20c0 7-4 11-7 11.5V22H9v-1.5C6 20 2 16 2 9z" fill="#e8c8e4"/><path d="M4 11c1 5 4 8 8 8" stroke="#fff" stroke-width="1.5" fill="none" opacity=".8"/><ellipse cx="12" cy="9" rx="10" ry="3.2" fill="#b8e0ec"/><ellipse cx="12" cy="9.3" rx="7.5" ry="2" fill="#f8e8f4"/><path d="M9 14c2 1.5 4 1.5 7-.5" stroke="#98c8e0" stroke-width="1.2" fill="none"/>'),
  shellHarp: good('sea', 'Shell harp', 'Shell harps', 9, 135, '250, 190, 160', 'Strung with something the sea people won\'t name. It plays best wet.',
    '<path d="M5 22C1 14 3 5 9 2c0 3 2 4 5 4s6-1 7 2c-3 1-3 3-5 6s-4 7-8 8z" fill="none" stroke="#f0a888" stroke-width="2.8" stroke-linejoin="round"/><path d="M8 6v14M11 7.5V18M14 8v7M17 8v4" stroke="#fff4d8" stroke-width=".9"/><circle cx="9" cy="2.5" r="1.7" fill="#f4eefa"/><circle cx="21" cy="8" r="1.5" fill="#f4eefa"/><path d="M3 22h9" stroke="#c87858" stroke-width="2.4" stroke-linecap="round"/>'),
  // The city of the dwarves
  stoneAle: good('dwarf', 'Cask of stone ale', 'Casks of stone ale', 9, 52, '210, 160, 90', 'Filtered through a mountain. So is whoever drinks it.',
    '<path d="M5 6h14c2 5 2 11 0 16H5C3 17 3 11 5 6z" fill="#8c8696"/><path d="M4.2 9.5h15.6M4.2 18.5h15.6" stroke="#4a4654" stroke-width="2"/><path d="M4 6c-1-3 2-4 3-3 1-2 4-2 5 0 2-2 5-1 5 1 2-.5 4 1 2.5 3-3 1.5-13 1.5-15.5-1z" fill="#fff4d8"/><path d="M12 11l3 3-3 3-3-3z" fill="#e0b050"/><path d="M17 5.5V9" stroke="#fff4d8" stroke-width="2" stroke-linecap="round"/>'),
  dwarfTools: good('dwarf', 'Set of dwarven tools', 'Sets of dwarven tools', 11, 88, '180, 190, 210', 'Guaranteed for four hundred years, or your grandchildren\'s money back.',
    '<path d="M5 22 17 7" stroke="#8a5a34" stroke-width="2.6" stroke-linecap="round"/><path d="M12 3l8 6.5-2.5 3L9.5 6z" fill="#a8b0c4"/><path d="M19 22 8 9" stroke="#8a5a34" stroke-width="2.6" stroke-linecap="round"/><path d="M2 9c2-4 7-6 11-4-3 1-5 2.5-8 6z" fill="#cfd8e8"/><path d="M8 13.5h8" stroke="#b83a30" stroke-width="2.6"/>'),
  goldChain: good('dwarf', 'Gold chain', 'Gold chains', 3, 145, '255, 205, 90', 'Every link stamped with the name of the smith. It\'s a long chain.',
    '<g fill="none" stroke="#f0b830" stroke-width="2"><ellipse cx="6" cy="5.5" rx="3.5" ry="2.2" transform="rotate(50 6 5.5)"/><ellipse cx="8" cy="11" rx="3.5" ry="2.2" transform="rotate(75 8 11)"/><ellipse cx="11" cy="16" rx="3.5" ry="2.2" transform="rotate(30 11 16)"/><ellipse cx="16" cy="13.5" rx="3.5" ry="2.2" transform="rotate(-60 16 13.5)"/><ellipse cx="18" cy="7" rx="3.5" ry="2.2" transform="rotate(-75 18 7)"/></g><circle cx="12.5" cy="20.5" r="2.6" fill="#ffe08a" stroke="#a87010"/><path d="M12.5 19v3M11 20.5h3" stroke="#a87010" stroke-width=".9"/>'),
  cutGems: good('dwarf', 'Case of cut gems', 'Cases of cut gems', 4, 195, '230, 120, 160', 'Cut by lamplight, by people who don\'t blink.',
    '<path d="M2 13h20v9H2z" fill="#5a2a3a"/><path d="M2 13 4 5h16l2 8z" fill="#3a1a28"/><path d="M4 14.5h16v5H4z" fill="#f0e0e8"/><path d="M5 12l1.5-4h3L11 12z" fill="#ff5a6a"/><path d="M12.5 12 14 8h3l1.5 4z" fill="#5ac8ff"/><path d="M6.5 8 8 12l1.5-4M14 8l1.5 4L17 8" stroke="#fff" stroke-width=".7" fill="none"/><path d="M5.5 17l2-2 2 2-2 2zM10 17l2-2 2 2-2 2zM14.5 17l2-2 2 2-2 2z" fill="#7a4ad0"/>'),
  // The city of the deep folk
  abyssInk: good('deep', 'Jar of abyssal ink', 'Jars of abyssal ink', 3, 92, '130, 120, 220', 'Written words stay wet for a hundred years. Choose them well.',
    '<path d="M6 9h12l2 4v7c0 2-1 2.5-2 2.5H6c-1 0-2-.5-2-2.5v-7z" fill="#a8b8e8" opacity=".6"/><path d="M5 14c3-1.5 5 1 7 0s4-1 7 0v6c0 1-.5 1.5-1.5 1.5h-11C5.5 21.5 5 21 5 20z" fill="#1c1440"/><path d="M8 5h8v4H8z" fill="#d8a848"/><path d="M14 13 21 1c1 4-1 8-6 12z" fill="#7ae0d8"/><circle cx="9" cy="18" r=".9" fill="#7ae0d8"/><circle cx="14" cy="19" r=".7" fill="#7ae0d8"/>'),
  glassMask: good('deep', 'Black glass mask', 'Black glass masks', 5, 130, '90, 100, 160', 'The deep folk wear them so that nobody sees them smile.',
    '<path d="M4 4c5-3 11-3 16 0 1 9-2 16-8 19C6 20 3 13 4 4z" fill="#1c1c34"/><path d="M5 5c3-2 5-2.5 7-2.5V22C7 19 4 13 5 5z" fill="#3a3c68"/><path d="M6.5 10c1.5-1.5 3.5-1 4 1-1.5 1-3.5.5-4-1zM17.5 10c-1.5-1.5-3.5-1-4 1 1.5 1 3.5.5 4-1z" fill="#78f5e1"/><path d="M9.5 17c1.5 1 3.5 1 5 0" stroke="#d8a848" stroke-width="1.2" fill="none"/><path d="M12 3v4M10 4.5l2 2.5 2-2.5" stroke="#d8a848" stroke-width="1" fill="none"/>'),
  silentBell: good('deep', 'Silent bell', 'Silent bells', 10, 180, '110, 200, 200', 'Ring it, and everything else goes quiet.',
    '<path d="M10 4a2 2 0 1 1 4 0" stroke="#d8a848" stroke-width="1.5" fill="none"/><path d="M12 5c5 0 6 5 6.5 9 .3 2 1 3 2.5 4.5H3C4.5 17 5.2 16 5.5 14 6 10 7 5 12 5z" fill="#2a7a80"/><path d="M3 18.5h18v2H3z" fill="#184a54"/><circle cx="12" cy="22" r="1.5" fill="#d8a848"/><path d="M8.5 9c-.8 2-1 4-1.3 6" stroke="#a0f0e8" stroke-width="1.3" fill="none"/><path d="M10 12h4M10.5 14.5h3" stroke="#d8a848" stroke-width="1.1"/>'),
  whaleAmber: good('deep', 'Lump of whale amber', 'Lumps of whale amber', 4, 215, '230, 210, 170', 'Smells dreadful for a year, and then of heaven for the rest of time.',
    '<path d="M3 17c-1-6 3-11 9-12 6 0 10 5 9 11-1 5-6 6-10 6s-7-1-8-5z" fill="#c8b48a"/><path d="M6 15c0-4 3-7 6-7" stroke="#fff4d8" stroke-width="1.8" fill="none" stroke-linecap="round"/><path d="M10 17c2-2 5-2 8-1M12 20c2-1 4-1 5-2" stroke="#8a744a" stroke-width="1.2" fill="none"/><circle cx="16" cy="11" r="1.3" fill="#8a744a"/><path d="M8 4c-1-1.5 1-2 0-3M13 3.5c-1-1.5 1-2 0-3" stroke="#f0dca4" stroke-width="1" fill="none"/>'),
  // The city of the bough folk
  leafTea: good('bough', 'Tin of leaf tea', 'Tins of leaf tea', 2, 32, '150, 200, 110', 'Picked from the top of the tree, where the leaves have the best view.',
    '<path d="M5 8h14v14H5z" fill="#4a7a4a"/><path d="M4.5 5h15v3.5h-15z" fill="#d8b048"/><path d="M9 5c0-3 6-3 6 0" fill="#b88a30"/><path d="M7 11h10v8H7z" fill="#f0e8c8"/><path d="M12 18c-3-1-3-4 0-6 3 2 3 5 0 6z" fill="#6ab04a"/><path d="M12 18v-4.5" stroke="#2f5a24"/>'),
  vineRope: good('bough', 'Coil of vine rope', 'Coils of vine rope', 8, 44, '170, 160, 90', 'It holds up a city. It will hold up your washing.',
    '<g fill="none" stroke-width="2.6"><ellipse cx="12" cy="18" rx="9" ry="4" stroke="#7a7034"/><ellipse cx="12" cy="14.5" rx="9" ry="4" stroke="#968a44"/><ellipse cx="12" cy="11" rx="9" ry="4" stroke="#b8aa5a"/></g><path d="M20 10c2-3 0-6-3-7" stroke="#b8aa5a" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M17 3c-2-1-4 0-4 2 2 1 4 0 4-2zM6 9c-2-1-4 0-4 2 2 1 4 0 4-2z" fill="#6ab04a"/>'),
  paintedMask: good('bough', 'Painted mask', 'Painted masks', 3, 68, '240, 130, 90', 'A bird, a storm or somebody\'s aunt, depending on the light.',
    '<path d="M5 8c0-4 3-5 7-5s7 1 7 5c0 8-3 14-7 14S5 16 5 8z" fill="#a85a34"/><path d="M12 9l3 6-3 2.5L9 15z" fill="#ffd05a"/><path d="M7 9.5c1-1.5 3-1.5 4 0-1 1.5-3 1.5-4 0zM17 9.5c-1-1.5-3-1.5-4 0 1 1.5 3 1.5 4 0z" fill="#fff"/><circle cx="9" cy="9.5" r=".9"/><circle cx="15" cy="9.5" r=".9"/><path d="M6 13l2 1M6.8 16l2 .5M18 13l-2 1M17.2 16l-2 .5" stroke="#3ac0b0" stroke-width="1.4"/><path d="M7 4 4 .5M10 3 9 0M14 3l1-3M17 4l3-3.5" stroke="#6fd8cc" stroke-width="1.8" stroke-linecap="round"/>'),
  downQuilt: good('bough', 'Eagle-down quilt', 'Eagle-down quilts', 6, 98, '230, 190, 150', 'You sink in at dusk and are found again at noon.',
    '<path d="M3 5c6-2 12 2 18 0v15c-6 2-12-2-18 0z" fill="#e8c8a0"/><path d="M3 10c6-2 12 2 18 0M3 15c6-2 12 2 18 0M9 5v15M15 6v14.5" stroke="#b07a4c" stroke-width="1.1" fill="none"/><path d="M3 5h6v5c-2-.5-4-.5-6 0zM15 11c2 .3 4 .3 6-1v5c-2 1-4 1-6 0z" fill="#c8584a"/><path d="M9 10.5c2 .5 4 .7 6 .7v4.5c-2 0-4-.2-6-.7z" fill="#4a8a8a"/><path d="M17 3c1-2 3-2.5 5-2 0 2-2 3.5-4 3.5z" fill="#fff"/>'),
  // The dragon kingdom
  incense: good('hoard', 'Box of dragon incense', 'Boxes of dragon incense', 3, 125, '230, 140, 110', 'Lit by a very small sneeze.',
    '<path d="M4 14h16l-2 8H6z" fill="#7a2e3a"/><path d="M3 12h18v3H3z" fill="#e0b050"/><path d="M8 12V5M12 12V3.5M16 12V5" stroke="#a87048" stroke-width="1.7"/><path d="M8 5V4M12 3.5v-1M16 5V4" stroke="#ff7a34" stroke-width="2"/><path d="M8 3c-2-1 1-2 0-3M16 3c2-1-1-2 0-3" stroke="#e8e0f0" fill="none" opacity=".8"/><path d="M12 16.5l1.7 2-1.7 2-1.7-2z" fill="#e0b050"/>'),
  flameGlass: good('hoard', 'Dragon-blown vase', 'Dragon-blown vases', 7, 190, '255, 150, 90', 'Blown in one breath. The breath was on fire at the time.',
    '<path d="M9 2h6c0 4-1 4-1 6 4 1 6 4 6 8 0 4-3 6-5 6.5H9C7 22 4 20 4 16c0-4 2-7 6-8 0-2-1-2-1-6z" fill="#ff8a4a"/><path d="M12 9c5 3 5 8 0 12-5-4-5-9 0-12z" fill="#ffd85a"/><path d="M12 13c2 1.5 2 4 0 6-2-2-2-4.5 0-6z" fill="#fff6d0"/><path d="M8.5 2h7" stroke="#a82c2c" stroke-width="1.8"/><path d="M6.5 14c.5-2 1.5-3 3-3.7" stroke="#fff" stroke-width="1.2" fill="none"/>'),
  shedScales: good('hoard', 'Bale of dragon scales', 'Bales of dragon scales', 12, 260, '200, 90, 80', 'Shed, not taken. The kingdom is firm about the difference.',
    '<g stroke="#5e1a1a" stroke-width=".9"><path d="M2 6c3-3 6-3 9 0-1 4-3 6-4.5 7C5 12 3 10 2 6zM13 6c3-3 6-3 9 0-1 4-3 6-4.5 7-1.5-1-3.5-3-4.5-7z" fill="#a83a34"/><path d="M7.5 9c3-3 6-3 9 0-1 4-3 6-4.5 7-1.5-1-3.5-3-4.5-7z" fill="#d85a44"/><path d="M2 14c3-3 6-3 9 0-1 4-3 7-4.5 8C5 21 3 18 2 14zM13 14c3-3 6-3 9 0-1 4-3 7-4.5 8-1.5-1-3.5-4-4.5-8z" fill="#c84a3c"/></g><path d="M12 9.5v4M6.5 14.5v4M17.5 14.5v4" stroke="#ffc08a" stroke-width="1.1"/>'),
  goldIdol: good('hoard', 'Golden idol', 'Golden idols', 15, 340, '255, 215, 90', 'From the third king\'s hoard. The twelfth one isn\'t counting.',
    '<path d="M5 20h14v3H5z" fill="#6a4a18"/><path d="M7 20c-1-4 0-7 2-8-2-2-2-7 3-8 5 1 5 6 3 8 2 1 3 4 2 8z" fill="#f2c040"/><path d="M8 5 4 1.5 7 9zM16 5l4-3.5L17 9z" fill="#d89a28"/><path d="M7.5 14C4 12 3 14 2.5 17L7 18zM16.5 14c3.5-2 4.5 0 5 3L17 18z" fill="#d89a28"/><circle cx="10.3" cy="7.8" r="1" fill="#c82a3a"/><circle cx="13.7" cy="7.8" r="1" fill="#c82a3a"/><path d="M9.5 15h5M9.5 17.5h5" stroke="#a87010" stroke-width="1.1"/><path d="M9 6.5C9.5 5.5 10.5 5 11.5 5" stroke="#fff6c8" stroke-width="1"/>'),
};

// Magic bags: each adds `kg` to what you can carry, for good. You own each at most once (progress.bags), and never lose one.
// `at`: the market that sells it.
const bag = (cloth, trim, extra = '') => svg(`<path d="M9 3h6l-1.5 4h-3z" fill="${cloth}"/><path d="M8.5 7.5h7C19.5 10 21.5 14 20.5 18c-.8 3-4 4.5-8.5 4.5S4.3 21 3.5 18c-1-4 1-8 5-10.5z" fill="${cloth}"/><path d="M8 7h8v2H8z" fill="${trim}"/><path d="M6.5 13c.7-1.5 1.7-2.5 3-3.2" stroke="#fff" stroke-width="1.2" fill="none" stroke-linecap="round" opacity=".6"/>${extra}`);
export const BAGS = {
  fernSatchel: { at: 'forest', name: 'Fern satchel', kg: 10, price: 60, color: '140, 200, 110', about: 'Woven from ferns that never stopped growing.',
    icon: bag('#4f8a44', '#d8c080', '<path d="M12 20v-8M12 14l-3-2M12 14l3-2M12 17l-3.5-2M12 17l3.5-2" stroke="#c8f0a0" stroke-width="1.2" fill="none"/>') },
  gasbagPack: { at: 'steam', name: 'Gasbag pack', kg: 20, price: 200, color: '232, 176, 96', about: 'A small airship you wear on your back.',
    icon: bag('#b8702c', '#e8c070', '<path d="M4 15.5h16.5" stroke="#e8c070" stroke-width="1.5"/><circle cx="12" cy="15.5" r="2.6" fill="#e8c070"/><circle cx="12" cy="15.5" r="1.2" fill="#6a3a14"/>') },
  nestPouch: { at: 'bough', name: 'Nest of pockets', kg: 20, price: 260, color: '200, 150, 100', about: 'There is always one more pocket inside.',
    icon: bag('#8a5a3a', '#6fd8cc', '<path d="M7 13h10v2.5H7zM8 17h8v2.3H8z" fill="#c89058"/><path d="M12 13v2.5M12 17v2.3" stroke="#5a3620"/>') },
  cloudSack: { at: 'sky', name: 'Cloud sack', kg: 25, price: 420, color: '190, 215, 250', about: 'Lighter the more you put in it, up to a point.',
    icon: bag('#a8c4ec', '#d8b040', '<path d="M7 18c-2-2 0-4.5 2-4 .5-2.5 4.5-2.5 5 0 2.5-.5 4 2 2 4z" fill="#fff"/>') },
  clamBag: { at: 'sea', name: 'Clam of holding', kg: 30, price: 650, color: '240, 180, 210', about: 'It swallows whatever you give it, and gives it back if you ask nicely.',
    icon: svg('<path d="M12 21C6 21 2 16 1.5 12c4 2 17 2 21 0C22 16 18 21 12 21z" fill="#e8a8c0"/><path d="M12 13C6 13 2 11 1.5 9 3 5 7 3 12 3s9 2 10.5 6c-.5 2-4.5 4-10.5 4z" fill="#c878a0"/><path d="M12 3v9M7 4l2 8M17 4l-2 8M3.5 7 6 11M20.5 7 18 11" stroke="#f8d8e8" stroke-width="1"/><circle cx="12" cy="13.5" r="2.4" fill="#fff"/>') },
  minerPack: { at: 'dwarf', name: 'Bottomless miner\'s pack', kg: 40, price: 950, color: '200, 170, 140', about: 'The bottom is somewhere under the mountain. The top is here.',
    icon: bag('#5c5866', '#e0b050', '<path d="M12 12v7M12 12.5l3 2.5-3 2.5" stroke="#7ae0ff" stroke-width="1.5" fill="none"/>') },
  abyssPurse: { at: 'deep', name: 'Purse of the abyss', kg: 50, price: 1400, color: '150, 130, 230', about: 'Look into it, and it checks what you\'re carrying.',
    icon: bag('#2a2050', '#d8a848', '<ellipse cx="12" cy="15.5" rx="4.5" ry="2.6" fill="#78f5e1"/><ellipse cx="12" cy="15.5" rx="1.1" ry="2.4" fill="#1a1030"/>') },
  pocketHoard: { at: 'hoard', name: 'Pocket hoard', kg: 75, price: 2400, color: '255, 200, 110', about: 'A whole dragon\'s cave, folded eleven times.',
    icon: bag('#8a2a34', '#f2c040', '<path d="M6.5 20c1-4 3.5-5.5 5.5-5.5s4.5 1.5 5.5 5.5z" fill="#f2c040"/><circle cx="12" cy="13" r="1.5" fill="#4ac0e0"/>') },
};
