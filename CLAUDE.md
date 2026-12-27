# Notes for working on this repo

- After changing any file in `js/` or `style.css`, run `node tools/stamp.mjs` and commit the updated `index.html`.
  It gives every file a content-hash URL so phones never run a stale mix of old and new code
  (GitHub Pages lets browsers cache files for 10 minutes). CI fails if the stamps are out of date.
- New spells go in `js/spells/` (one file each, listed in `js/spells/index.js`), with a teacher and a price in `js/lessons.js`; new player forms in `js/forms/`;
  levels are data in `js/levels/` (the first map is split into region files in `js/levels/meadow/`, the hunting grounds in `js/levels/hunting/`, with positions local to each region; run `node tools/check-levels.mjs` after changing a map); tuning numbers in `js/config.js`. See README.md.
- Players have saves that must keep working: new state to remember goes in `progress`; never rename or remove a region, map, item, spell or form
  without a migration in `js/saves.js`. Run `node tools/check-saves.mjs`. See Saves in README.md.
- The game is played on a phone: check touch layouts in portrait and landscape.
