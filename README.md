# first_game

The start of a metroidvania that runs in the browser, with touch controls for phones.

Play it at https://ilavantar.github.io/first_game/

## Controls

- Touch: joystick on the left moves (and steers up/down as a fish or bird). On the right: jump, sword, and the big spell button.
- Spells: tap a quick slot to pick the spell the spell button casts. Tap the book (or an empty slot) to open the spellbook, which lists every spell: tap a slot, then a spell, to put it there. The game pauses while the book is open, and your slots are remembered. The arrow at the start of the spell bar folds the quick slots away to save space (the book stays); tap it again to bring them back.
- While transformed, the spell button turns you back into a human.
- Keyboard: arrows/WASD move, Space jump, J sword, 1-4 or Q pick spell, K cast, B spellbook, Esc close.

## Spells

- Fireball: shoots forward.
- Fish form: only in water. Swim in any direction at full speed, no gravity, no oxygen limit. Jump at the surface to leap out as a human.
- Bird form: fly in any direction (jump also flaps up). Wings tire after a few seconds in the air (yellow bar); land on anything to rest them. Touching water turns you back.

## The first level

From left to right:

- **Hill**: at the far left, 9 blocks tall and far too high to jump onto. A **tiny tunnel** runs through its base; nobody fits through it yet (a mouse form will, later).
- **Woods**, where a **forest path** turns away between the trees, deeper into the forest, at the village's left edge. Stand in it and push up (joystick up, or the up arrow) to go to the hunting grounds.
- **Village** of the forest people: huts (round, on stilts, and one built around a huge old tree), a green **forest obelisk** in the middle (a mossy standing stone with a glowing rune and a crystal on top; it only names itself for now), a campfire, strings of lanterns, and masked villagers with yellow eyes who wander about. They don't talk yet.
- **Forest** between the village and town.
- **Town**: open ground for the player's town (to be built later). For now it holds the obelisk, where city upgrades will happen. You start here.
- **Lake**: a big, deep lake with sky platforms above it that only bird form can reach. A **sky gate** stands on the highest platform. In the bottom right corner, an underwater tunnel leads to the **sunken gate**. The tunnel is too long to swim on one breath as a human, so you need fish form. On the lake floor lie the ruins of a **sunken temple** (columns, a gateway, broken walls, a great stone head) around the third obelisk, the **sunken obelisk**: a spiralling pearl spire with rings of light rising around it. Like the forest obelisk, it only names itself for now.

The gates only say where they lead for now. There are five gems: four on sky platforms and one in the underwater tunnel.

## The hunting grounds

Through the forest path, under a dusk sky. You arrive at the west end, at the forest edge, where the same path leads back to the village. Heading east:

- open grass and a lookout, with a **lone red hunter** that shows you what they do,
- a **dip** with stones in it, guarded by a **pair**,
- a **high ridge** with a pack of **three**,
- the **hunters' camp** (hide tents, a campfire, drying racks and a lookout) with another **three**,
- a rock outcrop, then a low hill with a pack of **four**,
- a **pond** with a gem on its floor, guarded by a **pair**,
- stepping stones up onto a **forest cliff**, with a gem on top,
- past the cliff, the **green hunters' woods**: a lone **green hunter**, a pair over a **creek** (with a gem in it), a mixed pack of two red and two green on a rise, and three greens before
- the **great rock**, with steps up and down it and a gem on top,
- the **giants' ground**: three **giants** guard the way east.

**Giants** pace up and down their patch of ground and turn on you when you come near. When you get close they raise their club (that's your warning to back off) and smash it down in front of them, sweeping high enough to catch a low-flying bird. One hit from a giant, club or body, takes all your health. Each has a long health bar of 400 hits (a sword hit or a fireball takes 1), and they slowly heal when you leave them alone, so beating one is all but hopeless. Their numbers are in `GIANT` in `js/config.js`; they're placed in `giants` in the level data and live in `js/giants.js`.

**Green hunters** hunt just like the red ones, but take two hits (sword or fireball) to defeat. The first hit flashes them white, knocks them back and cracks their shell.

**Red hunters** circle like the purple bats until you come within about 5 blocks, then freeze and flash for a moment and fly straight at you, sliding along the ground and walls rather than through them. When one spots you, the rest of its pack comes too, and they keep a little apart so they come at you from a few sides. After hitting you they bounce off and back away before diving again. They're slower than you run, and give up when you get far enough away, flying back to their spots. Like the bats, they drop 3 energy orbs and come back after 2 minutes. Their numbers are in `HUNTER` in `js/config.js`.

If you fall in the hunting grounds, you come back at its forest path. Each map remembers its own gems and defeated enemies.

## Code layout

The game is built so new content is added, not rewritten:

- `js/config.js`: every tuning number (speeds, jump height, flight time, cooldowns...).
- `js/levels/index.js`: every map by id. An exit with `to: [map id, entry]` leads to that map's named entry spot (`entries`).
- `js/levels/meadow.js`: the first map as plain data. `map` is a grid of tiles drawn as text, one string per row (`.` air, `,` cave air, `#` earth, `B` earth block, `=` floating stone, `~` water, `w` cave water, `m` tiny tunnel, solid until a mouse form exists). Gems, enemies, trees, the obelisk, the exits and the start are listed as `[column, row]` positions in tiles. To grow the world, add columns or rows to the map.
- `js/levels/hunting.js`: the hunting grounds. Enemies take a 4th value, `'hunter'` for the red ones. A map can set its own `sky` colours.
- `js/level.js`: builds the tile grid of the loaded map (`loadLevel`) and draws it. Collision, water checks and drawing only look at the tiles near the player or on screen, and enemies away from the screen pause, so the world can grow without slowing the game down.
- `js/landmarks.js`: the obelisk and the exits to other maps (drawn, and named when you touch them).
- `js/temple.js`: the sunken temple ruins and obelisk, listed in `temple` in the level data.
- `js/giants.js`: the giants: patrol, club smash, health bar.
- `js/camp.js`: the hunting grounds' scenery (tents, fire, racks, lookouts, skulls, tall grass), listed in `camp` in the level data.
- `js/village.js`: the forest people's village. Its huts, obelisk, campfire, lanterns and villagers are listed in `village` in the level data.
- `js/spells/`: one file per spell, listed in `spells/index.js`. A spell is `{ id, name, description, color, icon, cooldown, cast(player) }`. Add a file and one line to the list; the spellbook and slots pick it up.
- `js/forms/`: one file per player form (human, fish, bird), listed in `forms/index.js`. A form is `{ id, w, h, update, draw, ... }`. A shape-shift spell just calls `setForm(player, 'id')`.
- `js/physics.js`: shared body physics. Any body `{ x, y, w, h, vx, vy }` can move and collide with the level.
- `js/spellUI.js`: quick slots, spellbook, casting.
- `js/player.js`: player state, form switching, hits, breath and wing stamina bars.
- `js/main.js`: canvas, game loop, collisions, camera.
- `tools/stamp.mjs`: run `node tools/stamp.mjs` after changing any JS or CSS. It adds content-hash URLs in `index.html` so phones always load the latest code instead of a cached mix.
- `js/input.js`: keyboard, touch buttons and joystick.
- `js/enemies.js`, `js/projectiles.js`, `js/pickups.js`, `js/effects.js`: enemies, fireballs, gems and energy orbs, particles.
- `js/progress.js`: what the player has earned (`progress.energy`, and `progress.upgrades` for the upgrade system to come), with `addEnergy` and `spendEnergy`.

## Enemies and energy

Defeated enemies burst into 3 golden energy orbs that fly to you when you come near. Each gem gives 10 energy. The gold counter in the top-left shows your energy, which will pay for upgrades later. You keep it when you die.

A defeated enemy stays gone for 2 minutes, and then only comes back while its spot is out of view. The numbers are in `ENEMY` and `ENERGY` in `js/config.js`.

## Health

The red bar in the top-left corner is your health (100). You lose it:

- 20 when an enemy hits you,
- from long falls as a human: falls of up to 5 blocks are safe, then it's 10 per extra block (water, and bird or fish form, break a fall),
- 15 per second while drowning, once the oxygen bar is empty.

At 0 you respawn at the start with full health. The amounts are in `PLAYER` in `js/config.js`.

## Water

Swimming is slower than running. Tap jump under water to swim up; at the surface, jump leaps out.
The oxygen bar drains while your head is under water and refills in air. When it runs out you start losing health.
