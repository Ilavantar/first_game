# first_game

The start of a metroidvania that runs in the browser, with touch controls for phones.

Play it at https://ilavantar.github.io/first_game/

## Controls

- Touch: joystick on the left moves (and steers up/down as a fish or bird). On the right: jump, sword, and the big spell button.
- Spells: tap a quick slot to pick the spell the spell button casts. Tap the book (or an empty slot) to open the spellbook, which lists every spell: tap a slot, then a spell, to put it there. The game pauses while the book is open, and your slots are remembered.
- While transformed, the spell button turns you back into a human.
- Keyboard: arrows/WASD move, Space jump, J sword, 1-4 or Q pick spell, K cast, B spellbook, Esc close.

## Spells

- Fireball: shoots forward.
- Fish form: only in water. Swim in any direction at full speed, no gravity, no oxygen limit. Jump at the surface to leap out as a human.
- Bird form: fly in any direction (jump also flaps up). Wings tire after a few seconds in the air (yellow bar); land on anything to rest them. Touching water turns you back.

## The first level

From left to right:

- **Forest**, with a path at the far left edge that will lead to another map.
- **Town**: open ground for the player's town (to be built later). For now it holds the obelisk, where city upgrades will happen. You start here.
- **Lake**: a big, deep lake with sky platforms above it that only bird form can reach. A **sky gate** stands on the highest platform. In the bottom right corner, an underwater tunnel leads to the **sunken gate**. The tunnel is too long to swim on one breath as a human, so you need fish form. There is room on the lake floor for a faction's underwater structures later.

The gates and the forest path only say where they lead for now. There are five gems: four on sky platforms and one in the underwater tunnel.

## Code layout

The game is built so new content is added, not rewritten:

- `js/config.js`: every tuning number (speeds, jump height, flight time, cooldowns...).
- `js/levels/meadow.js`: the level as plain data (hills, the lake, underwater tunnels, sky platforms, trees, gems, enemies, the obelisk and the exits to other maps). `js/level.js` builds and draws it.
- `js/landmarks.js`: the obelisk and the exits to other maps (drawn, and named when you touch them).
- `js/spells/`: one file per spell, listed in `spells/index.js`. A spell is `{ id, name, description, color, icon, cooldown, cast(player) }`. Add a file and one line to the list; the spellbook and slots pick it up.
- `js/forms/`: one file per player form (human, fish, bird), listed in `forms/index.js`. A form is `{ id, w, h, update, draw, ... }`. A shape-shift spell just calls `setForm(player, 'id')`.
- `js/physics.js`: shared body physics. Any body `{ x, y, w, h, vx, vy }` can move and collide with the level.
- `js/spellUI.js`: quick slots, spellbook, casting.
- `js/player.js`: player state, form switching, hits, breath and wing stamina bars.
- `js/main.js`: canvas, game loop, collisions, camera.
- `tools/stamp.mjs`: run `node tools/stamp.mjs` after changing any JS or CSS. It adds content-hash URLs in `index.html` so phones always load the latest code instead of a cached mix.
- `js/input.js`: keyboard, touch buttons and joystick.
- `js/enemies.js`, `js/projectiles.js`, `js/pickups.js`, `js/effects.js`: enemies, fireballs, gems, particles.

## Water

Swimming is slower than running. Tap jump under water to swim up; at the surface, jump leaps out.
The oxygen bar drains while your head is under water and refills in air. When it runs out you respawn at the start.
