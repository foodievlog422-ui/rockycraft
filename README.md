# Rockycraft v0.1 — Part 1 + playable foundation

Deadline: 1 Jan 2027 (parts me ban raha hai, spec: `~/workspace/goals/rockycraft-voxel-survival-game/files/VIDEO-SPEC-NOTES.md`).
Sab assets original hain — textures code se procedural 16x16 pixel, sounds WebAudio se generated, naam/logo apna.

## Engine division (owner order: teeno tools, har ek apni jagah)
- **Babylon.js** — main game runtime. Custom voxel engine usi par hai: chunk meshes
  `BABYLON.Mesh` + `VertexData`, texture atlas NEAREST sampling, fog, hemispheric +
  directional light. Code-first hai isliye phone browser me turant test ho jata hai.
- **PlayCanvas** — visual prototyping: mob/character/block models, material/lighting
  aur panorama preview (khaas taur par Part 5), wahan se glTF export karke Babylon me aayega.
- **Godot** — Part 8 me native Android APK packaging/offline build path + animation tests.
- Ek hi game hai, teen baar nahi ban raha. Godot-only route isliye nahi liya kyunki
  GDScript voxel meshing + APK-only iteration 1 Jan tak bahut slow padta; PlayCanvas
  cloud-editor code-first automation/versioning ke liye kamzor hai.

## Chalao kaise
Koi build step nahi. Folder ko kisi static server se serve karo (module import ke liye file:// nahi chalega):

```
cd ~/workspace/rockycraft && python3 -m http.server 8765
```

Phone browser me kholo. Babylon.js `vendor/babylon.js` local hai — internet nahi chahiye.

## Is version me kya hai
- Splash (ROCKY STUDIO) → loading → main menu, peeche ghumta hua ice-spikes panorama (asli 3D voxel scene), peeli splash text
- Play / Settings / Online Worlds (honest placeholder) / Skin Gallery, Profile naam, Dressing Room skin/shirt colors
- Settings ke saare 12 categories; har control asli kaam karta hai aur localStorage me save hota hai
  (FOV, brightness, render distance, GUI scale, camera shake, block outline, auto jump, sneak/sprint toggle,
  touch sensitivity, button size/opacity, joystick, 3 control modes, volumes, EN/Hindi labels,
  key rebinding, storage size + delete, reset defaults)
- Graphics presets Low/Medium/High/Ultra + Auto: pehli baar phone ki RAM/cores/GPU + menu FPS probe
  dekh kar recommend popup; preset se render distance, pixel ratio, AO, particles, clouds, fancy leaves badalte hain
- Worlds list (thumbnail, search, rename, delete), Create New World (Survival/Creative, difficulty,
  hardcore, seed, flat, biome incl. Ice Spikes, cheats toggles, multiplayer choices save, experiments)
- World loading screen tips ke saath, pehli baar control-mode chooser (3 options)
- Gameplay: chunked voxel world (16x16, height 48), merged mesh per chunk, face culling, vertex AO,
  seeded terrain (pahad, paani, beach, ped, ice spikes), blocky clouds, fog, din-raat cycle,
  AABB physics (gravity/jump/sprint/sneak/swim/creative fly), DDA raycast highlight,
  hold-to-break crack progress + particles, block place, 9-slot hotbar, hearts/hunger/XP HUD,
  first-person haath swing, mobile joystick + buttons, desktop WASD + pointer lock,
  pause menu, chat commands (/time day, /gamemode, /seed), emote wheel (toast),
  world edits + player + hotbar localStorage me save, dobara khulne par wahi duniya

## Controls
- Phone: left joystick, screen drag = dekho, ⬆ jump (creative me double-tap = fly), ⬇ sneak,
  ⚡ sprint, ⛏ hold = todo, 🧱 = lagao, hotbar tap = block chuno
- Desktop: WASD, mouse (click karke pointer lock), left click hold = todo, right click = lagao,
  1-9 / scroll = hotbar, Space jump, Shift sneak, Ctrl sprint, F fly (creative), Esc pause

## Agle parts (spec ke hisaab se)
Part 2 mile-jule biomes/caves/ores gehrai par · Part 3 paper doll, poora HUD polish ·
Part 4 inventory/crafting/tools/furnace · Part 5 mobs/combat/difficulty asar ·
Part 6 save polish · Part 7 sounds/music/baarish/torch roshni/asli chat ·
Part 8 optimization + APK. Multiplayer online 1 Jan ke baad ka phase hai.

## Step 2 — World generation equations (sab kuch equation se)
Coordinates Minecraft-familiar hain: bedrock Y=-64 ke paas, sea level Y=63,
surface aam taur par Y=64-90, pahad usse upar. Internal storage y=0..191,
world Y = y-64. Chunk column 16x192x16, streaming player ke aas-paas,
door ke chunk unload (edits alag save rehte hain).

- Terrain height: `h(x,z) = 129 + 9*cont(x,z) + 2.6*hills(x,z) + 42*max(0,mount(x,z)-0.12)^2`
  jahan cont/hills/mount seeded Perlin-style value noise ke octave sums hain:
  `fbm(x,z) = sum(a_i * noise(f_i*x, f_i*z)) / sum(a_i)`, a_i aadha, f_i dugna har octave.
  Desert me dune term `sin(0.09x+0.05z)` judta hai. Same seed = same world, hamesha.
- Biome: `temp(x,z)` aur `moist(x,z)` do alag noise functions (scale ~260 block).
  temp < -0.34 -> snow (moist > 0.02 -> ice spikes); temp > 0.34 aur moist < 0.08 -> desert;
  moist > 0.24 -> forest; warna plains. Create World ka biome choice sirf
  starting preference hai (temp/moist me halka bias + spawn us biome me dhundha jata hai),
  duniya phir bhi mixed rehti hai.
- Trees: jittered grid spacing — har cell (plains 8, forest 5, snow 6 block) me
  ek hi candidate point `hash(cell,seed)` se chuna jata hai, isliye do trunk
  paas-paas nahi aate. Cactus desert me, flowers/tall grass plains/forest me,
  dead bush desert me — sab seeded hash probability se.
- Caves: 3D value noise threshold `|fbm3(0.030x, 0.052y, 0.030z)| < 0.075` = tunnel,
  dusra 3D noise `> 0.46` (Y<8) = badi cavern. Entrance kabhi-kabhi surface tak.
  Gehri cave ke floor par lava pools (Y lagbhag -60..-50).
- Ores: probability world Y ki Gaussian function hai
  `P(Y) = A * exp(-(Y-mu)^2 / (2*sigma^2))`, vein center Y usi distribution se
  seeded RNG (Box-Muller) se sample hota hai, phir ellipsoid equation
  `(dx/a)^2 + (dy/b)^2 + (dz/c)^2 <= 1` se vein bharta hai (sirf stone me).
  Deterministic: same seed + same chunk = same veins. Vein chunk border par kat sakta hai.

| Ore | Peak Y (mu) | Sigma | Vein size | Note |
|---|---|---|---|---|
| Coal | 96 (dusra -20) | 26 / 34 | 8-17 | pahadon me bhi |
| Copper | 48 | 20 | 4-10 | |
| Iron | 16 (dusra 96) | 22 / 18 | 4-9 | |
| Lapis | 0 | 16 | 3-7 | |
| Gold | -16 | 18 | 4-9 | |
| Redstone | -59 | 13 | 4-8 | bedrock ke paas |
| Diamond | -59 | 11 | 3-8 | bedrock ke paas |
| Emerald | 90 | 26 | 1-3 | sirf unche pahad (surface Y>84) |

## Hotbar (owner order)
8 item boxes + 9th box inventory button (three dots). Tap karne par inventory
panel khulta hai (Step 2 me shell: hotbar list; poori inventory/crafting Step 3).
Keys 1-8, scroll 8 boxes me ghumta hai. Hearts/hunger/XP 8-box width se aligned.

## Block registry
Grass, dirt, stone, cobble, sand, gravel, log, planks, leaves, glass, brick,
workbench, furnace, chest, torch, glow block, snow, ice, packed ice, bedrock,
coal/iron/gold/diamond/redstone/lapis/copper/emerald ore, cactus, flower,
tall grass, dead bush, sandstone, water, lava — sab original procedural textures.

## Step 3 (14 Dec)
Inventory (three-dots button / E), armor slots + defense, 2x2 and workbench 3x3 shaped crafting with recipe book auto-fill, tools (5 tiers, durability, mining speed, correct-tool drop rules), furnace smelting with fuel + offline progress, chest storage, item drops with magnet pickup, food eating, Creative item list with search. Survival starts with an empty hotbar. Owner-supplied per-block sounds in assets/sounds/ (27 variants, hit/break/place mapping in SOUNDS.md), pitch variation, volume settings respected, generated-beep fallback.

## Step 4 (14 Dec) — Mobs + combat + survival
Original blocky mobs (box parts, leg swing, head look): Pig, Cow, Chicken, Sheep
(passive, daylight grass); Night Walker, Bone Archer (keeps distance, shoots
arrows), Cave Spider (fast, climbs), Boom Bug (fuse hiss, flash, explosion
damages blocks + player) hostile at night / in dark caves. Spawning caps by
graphics preset (Low 6 / Medium 10 / High 14 / Ultra 18), difficulty scales
hostile count + damage, Peaceful = no hostiles, mob-spawning cheat toggle
respected, far despawn. AI: wander, avoid water/lava, AABB voxel collision,
1-block step-up/jump, chase, attack cooldown + knockback.
Combat: attack button / left click hits mobs before block breaking, damage by
sword tier (fist 1), red flash, death poof + drops (raw meat, leather,
feather, wool, rotten meat, bone, arrow, string, gunpowder) + XP orbs.
Bow + arrow items craftable and usable. Wool and Bed blocks added; bed recipe
3 wool + 3 planks, sleep skips night and sets spawn.
Survival: hunger drains with sprint/movement/mining, regen at high hunger,
starve damage, fall damage, lava + fire, drowning air bubbles HUD, armor
defense reduction, death screen with score (Respawn / Title Screen), hardcore
= Spectate / Delete World / Title Screen, keep-inventory cheat respected.
Mob sounds are generated WebAudio placeholders (grunt/moo/cluck/groan/rattle/
hiss/explosion) until owner supplies real sounds.
PlayCanvas model preview: tools/playcanvas-mob-preview.html (PlayCanvas engine
CDN with local vendor/playcanvas.min.js fallback, drag to turn, same mob
proportions/colors as in-game). Godot role remains APK packaging in final step.

## Step 5 — Lighting, weather, sound/polish
- Per-voxel sky light + block light (0-15) with BFS propagation; smooth per-vertex
  lighting (Medium+), flat on Low. Night ground is truly dark; torch (14), glow
  block/lava (15) and lit furnace (13) cast warm light pools. Caves are dark.
- Square sun/moon, stars at night, sunset/sunrise sky tint, clouds drift and
  darken at night/rain.
- Weather cycle: rain streaks + splashes + generated rain sound, snow in cold
  biomes, thunder flash + delayed thunder sound. Chat: /weather clear|rain|snow|thunder.
- Animated water texture, underwater blue fog, splash particles/sound.
- Fire particles at torch/lava, XP orb glow pulse, explosion shockwave ring.
- Footsteps per material (owner sound variants, low gain), landing thud, eat,
  hurt, level-up chime, UI click — all generated or owner-supplied, no copied audio.
- Mob pixel-pattern canvas textures (original): pig snout, cow patches, sheep
  wool, walker torn shirt, archer ribs, spider red eyes, boom bug pattern.
  Mobs tint by local light. Hand sleeve follows dressing-room shirt colour.
- Presets gate: Low = flat light, few rain streaks; Medium = smooth light;
  High/Ultra = blob shadows under player/mobs, more rain/particles.
- Beginner objective chain (top-left box, English, hide in Settings > Accessibility):
  punch tree -> planks -> workbench -> sticks + wooden pickaxe -> cobblestone ->
  stone tools -> food -> coal + torches -> shelter/bed -> survive the night.
  Real events tracked, progress saved per world.
- Wooden door: 6 planks craft 3 doors, 2 blocks high, tap to open/close with
  swing animation + sound; closed door blocks player and mobs.
- Farming: hoe tiers, till dirt/grass near water into farmland, plant seeds,
  wheat grows in 3 stages (faster near water), harvest wheat + seeds,
  bone meal (from bone) speeds growth.

## Step 6 — Save robustness + optimization
- Versioned save (v2): block edits stored as diff per chunk (`chunkEdits`) plus flat
  `edits` for compatibility; player, inventory, armor, chests, furnaces, doors, crops,
  objectives, time, weather and spawn all save. Autosave every 30s, on pause,
  Save & Exit, tab hide and page close. Small "Saving.../Saved" indicator on HUD.
- Corrupted save fallback: previous valid save kept in `rocky_worlds_backup`;
  if the main save is damaged it is restored from backup with a toast.
- Export world as `.rockycraft.json` (world list + Storage settings) and
  Import World from file on the Play screen. Storage shows per-world size and date.
- Optimization: chunk gen/mesh/light timing profile (`RockyStep6.perfReport()`),
  greedy merge of water/lava top faces, dirty-chunk remesh queue, time-sliced chunk
  queue (4-10ms budget by preset), light propagation across chunk borders,
  frustum culling via bounding spheres, geometry dispose on unload, single texture
  atlas material, low-FPS suggestion button (tap to drop one graphics preset),
  fall-through-world respawn safety.
- Deploy bundle in `dist/`: index.html loads Babylon.js from CDN with local
  `vendor/babylon.js` fallback, plus `assets/sounds/`. Serve the folder statically.

## Rockycraft v1.0 — final
Original voxel survival game. English UI, no emoji. Engines by role:
Babylon.js = game runtime, PlayCanvas = mob model preview
(tools/playcanvas-mob-preview.html), Godot = animation-test/packaging
research (godot/). Android APK = WebView shell (android/) bundling the
game offline; build with android/build-apk.sh (manual aapt2/javac/d8/
zipalign/apksigner, Gradle cannot run in this VM).
Keystore: keystore/rockycraft.keystore, password in
keystore/KEYSTORE-INFO.txt (chmod 600). BACK UP THE KEYSTORE — losing it
means the APK can never be updated with the same signature.

### Controls
Mobile: left joystick move, drag look, jump/sneak/sprint/break/place
buttons, 8 hotbar boxes + three-dots inventory, chat/emote/menu top-centre.
Desktop: WASD, mouse look, left break, right place, E inventory, 1-8 hotbar.

### How to play (first day)
Punch a tree -> planks -> workbench -> sticks + wooden pickaxe ->
cobblestone -> stone tools -> food -> coal + torches -> shelter with a
door or a bed before night -> survive the night. In-game objectives guide
you. Farm: hoe, till near water, plant seeds, harvest wheat.

### Ore depths (best Y)
Diamond -59, Redstone -59, Gold -16, Lapis 0, Iron 16, Copper 48,
Coal 96, Emerald high mountains only. Bedrock -64, sea level 63.

## Overnight update (14 Dec 2026) — 22-point verification

Verified headless (Playwright, software GPU): syntax OK, emoji grep = 0,
331 blocks registered, 208 recipes, 9 biomes, 9 skins, 8 emotes, 5 shader packs.
Screenshots: shots/update-blocks.png, update-biomes.png, update-character.png,
update-water-clouds.png, update-clouds.png, update-shader.png, update-friends.png,
update-landscape.png.

Done: 331 placeable blocks (stone/dirt/wood x9 types, 16-color terracotta/concrete/
wool/stained glass/carpet/beds, slabs/stairs/fences/walls x10 materials, redstone
basics, TNT explodes, piston pushes, lever/button/pressure plate, rails, ladder,
editable sign, painting, cake, nether/end/ocean blocks) with detailed original
16x16 procedural textures; 208 shaped recipes + smelting; 9 biomes (plains, forest,
desert, snow, ice spikes, jungle, ocean, mountain, mushroom swamp) with story toast,
seeded structures (huts, pyramid ruin, igloo, witch hut) and biome mobs (Sun Walker,
Frost Walker, Parrot, Reef Fish, Mountain Goat, Swamp Frog/Witch); original character
Rocky (teal shirt, purple pants) third-person F5, 9 Dressing Room outfits, 8 animated
emotes (Wave says Hi, Dance, Sit, Clap, Point, Sleep, Mine, Build); flowing water/lava
(level spread + current push), 3D blocky clouds with toggle, chunk limit slider
(25-361, default 121) in Settings > Video; isometric 3D cube icons in hotbar/inventory;
landscape-only with English rotate screen in portrait; shader packs (Vanilla, Vibrant,
Golden Sunset, Night Vision, Retro + import custom Rockycraft JSON shader pack);
Play with Friends room codes via PeerJS WebRTC (position/skin/emote/chat/block edits);
Google sign-in button (Google Identity Services when owner pastes a Client ID —
honest setup note otherwise, no fake login); all data local on phone (localStorage).

Honest partials: not literally every Bedrock/Java block (major palette covered);
stairs are a stepped box, shaped-block collision is full-block; redstone is basic
signal (no full circuit simulation); minecart is rails only; biome sky/water tint is
partial; fish/parrot use ground physics; fluid levels are not saved; friends mode
shares seed as a note (joining does not auto-load host world yet); Minecraft shader
packs do not run as-is — Rockycraft JSON shader format only; Google sign-in needs the
owner's Client ID + authorized origin; real-phone FPS still to confirm. APK remains
temporarily closed on owner order.

## Skin-compatible character (64x64 / legacy 64x32)

The character is built to the standard skin layout, so any standard skin file
can be worn directly — it is never resized or repainted. Proportions in skin
pixels (32px tall = 1.8 blocks): head 8x8x8, torso 8x12x4, arms 4x12x4
(Classic) or 3x12x4 (Slim), legs 4x12x4, with shoulder/hip/neck pivots for
walk swing and emotes. Exact UV regions: head (0,0), hat overlay (32,0),
torso (16,16), jacket (16,32), right arm (40,16), right sleeve (40,32),
left arm (32,48), left sleeve (48,48), right leg (4,16), right pants (4,32),
left leg (16,48), left pants (0,48); each box unwraps top/bottom/right/
front/left/back in the standard offsets. Overlay layers are slightly larger
boxes (+0.5px) with alpha cutout and nearest-neighbour sampling. Legacy
64x32 skins work too: left limbs mirror the right arm/leg, no limb overlays.

Dressing Room: Import Skin (PNG/JPG, exactly 64x64 or 64x32), Classic/Slim
arm toggle, rotating 3D preview, remove custom skin. The imported skin is
stored locally on the phone (localStorage) and synced to a friend in
Play with Friends (hello + live skin-change messages; the friend model wears
the same skin). Built-in outfits are generated as proper 64x64 skin-format
textures and worn through the same system. F5 cycles first person / third
person (back) / front view.

Note: JPEG skins have no transparency, so their overlay layers arrive solid
black. If a skin file has zero transparent pixels, pure-black overlay pixels
are treated as transparent when rendering (otherwise the hat layer would
cover the face); the stored file itself is unchanged. PNG skins with real
alpha are used pixel-for-pixel as-is.

Verified headless (no page errors, emoji grep 0): owner-supplied 64x64 test skin
worn in front view with Wave emote (test screenshot in shots/, test only —
not bundled in dist; default shipped skin stays original Rocky), synthetic
labelled-face 64x64 skin proving front/back/left/right/top mapping
(shots/skin-uv-test.png), legacy 64x32 load with mirrored left limbs, slim
arms, dressing-room preview/import UI, and skin persistence across reload.

## Dimension Phase A — Nether + Portal (2026-12-14)

Save format v3: per-dimension edits/containers/doors/crops/player position
(`dims.overworld` / `dims.nether`), v2 saves migrate automatically.
Inventory, armor and XP carry across travel. Counts after Phase A:
383 blocks, 252 recipes, 25 mob types.

Portal: obsidian frame minimum 4x5 (2x3 interior, up to 8 wide / 8 tall),
lit with Flint and Steel (iron + flint; flint drops from gravel). Animated
purple portal blocks, particles, generated sound, purple screen overlay,
stand-in delay (survival 1.15s, creative 0.35s), 8:1 coordinate scale,
safe-landing search, return portal auto-built if none recorded within 96
blocks, 4s cooldown, portal positions saved per dimension. Breaking the
frame puts the portal out. Beds explode in the Nether.

Nether terrain (seeded): cavern world with bedrock floor and ceiling,
netherrack terrain, lava ocean at low Y, glowstone ceiling clusters, lava
falls, quartz/gold ore veins, rare deep ancient debris. Five noise biomes:
Nether Wastes, Soul Sand Valley (soul sand/soil, bone pillars, soul fire),
Crimson Forest (nylium, stems, wart canopy, vines), Warped Forest (warped
variants), Basalt Deltas (basalt columns, blackstone, magma). Dark-red fog,
no day cycle, ember particles, generated ambient rumble.

Blocks/items: nether bricks + red/cracked/chiseled, soul sand (slow walk),
soul soil, glowstone/shroomlight (light 15), magma block (standing damage),
quartz ore -> quartz, gold ore -> nuggets, ancient debris -> smelt
netherite scrap, basalt/polished/smooth, blackstone/polished/gilded,
crimson/warped nylium/stem/planks, wart blocks, bone block, nether wart
crop on soul sand, climbable vines, slab/stairs/fence/wall variants,
flint, flint and steel, blaze rod/powder, ghast tear, magma cream, fire
charge, glowstone dust, ender pearl. Recipes + creative list included.

Mobs: Ember Blaze (flies, fireballs, blaze rod), Wail Ghast (flies,
explosive fireball, ghast tear), Magma Cube (hops, splits, magma cream),
Ash Skeleton (wither touch, coal/bone), Gold Piglin (neutral; gold ingot
barter for random loot; hostile if attacked or no gold armor worn),
Gold Walker, Gold Brute, Tusk Hog (charges), Lava Strider (walks on lava),
Void Walker (teleports when hurt, ender pearl). Biome spawn tables + caps.

Structures (seeded): Nether Fortress (nether-brick bridges, towers, blaze
spawners, wart room, loot chests), Bastion (blackstone, gold blocks, loot),
Ruined Portal in both dimensions (broken frame, crying obsidian, loot).

Netherite: 4 scrap + 4 gold ingots = netherite ingot; smithing table UI
upgrades diamond tools/armor/hoe to netherite (better stats/durability).

Verified headless (844x390, zero page errors): portal lit, travel to
Nether with inventory preserved, return portal auto-created at 8:1,
fortress generated (1420 nether bricks, 2 spawners, 2 chests in scan),
barter consumed gold, netherite ingot recipe matches, save v3 reload
stays in Nether, travel back at 8:1. Screenshots: shots/portal.png,
shots/nether.png, shots/nether-fortress.png.

Honest gaps: crimson/warped wood has no fire-spread system to be
fireproof against (fire only persists on netherrack/soul soil/magma and
burns out elsewhere); wart crop growth is timer-based with one visual
stage; Ash Skeleton wither is a close-range aura, not only on hit;
bastion piglin guards come from biome spawning, not structure-placed;
real-phone FPS still unconfirmed. End dimension and brewing are the next
phase, not built yet.

## Phase B+C: Brewing + Stronghold + The End + Void Dragon (2026-12-14)

Counts after this phase: 402 blocks, 270 recipes, 30 mobs, 136 items,
14 potions (+ splash variants). Save v4 (per-dimension state now includes
the End; v2/v3 saves migrate).

Brewing: Brewing Stand block + UI (3 bottle slots, ingredient slot,
Blaze Powder fuel = 20 brews), Glass Bottle (3 from glass), Water Bottle
(fill at water or cauldron), Cauldron block. Ingredients: Nether Wart,
Blaze Powder, Magma Cream, Ghast Tear, Sugar, Spider Eye, Fermented
Spider Eye, Golden Carrot, Rabbit Foot, Pufferfish, Glistering Melon
Slice, Redstone, Glowstone Dust, Gunpowder. Chain: Water + Wart =
Awkward; Awkward + melon = Healing, ghast tear = Regeneration, magma
cream = Fire Resistance, blaze powder = Strength, sugar = Swiftness,
golden carrot = Night Vision, pufferfish = Water Breathing, rabbit foot
= Leaping, spider eye = Poison; Fermented Spider Eye corrupts (Water =
Weakness, Night Vision = Invisibility, Swiftness/Leaping = Slowness,
Healing = Poison); Gunpowder = splash variant (throw, AoE). Slow
Falling brews from Awkward + feather. Drinking applies the effect with
a HUD timer chip; bottle returns empty. Effects actually change
movement (swiftness/slowness/leaping/slow falling/levitation), damage
(strength/weakness), fire damage, air, mob hostility (invisibility),
night vision sky, regen/poison ticks.

Stronghold: seeded ring placement (150-220 blocks from origin,
deterministic per seed), underground stone-brick halls/corridors,
library (bookshelves + loot), storage rooms, portal room with 12 End
Portal Frame blocks, lava pools, Silverfish spawner, loot chests.
Eye of Void (Void Pearl + Blaze Powder): throw it and it flies toward
the stronghold portal room with particles and a distance toast; 80%
drops back, 20% shatters. Fill all 12 frames with Eyes of Void and the
starfield End Portal opens.

The End: void star sky, central end-stone island, 10 obsidian pillars
with End Crystals that beam-heal the dragon (destroy them - they
explode), outer islands past the void gap with chorus plants/flowers,
End Cities (purpur towers, bridges, end rods, loot, Shulkers) and a
rare End Ship with Elytra + Void Dragon Head. Blocks: End Stone Bricks,
Purpur Pillar/Slab/Stairs, End Rod (light 14), Chorus Plant/Flower,
Void Dragon Egg, Ender Chest (shared storage everywhere), End Gateway
(opens after victory, teleports to outer islands). Chorus Fruit eats =
random safe teleport. Mobs: Void Walker, Void Mite (from thrown pearls
too), Shulker (shell opens/closes, levitation projectiles, drops shell
-> Shulker Box portable storage), Silverfish, Rabbit (rabbit foot).
Falling into the void damages and kills in survival.

Void Dragon boss: large animated flying model (body/neck/head/wings/
tail), circles the island, dives at the player, breath attack, contact
damage, boss health bar at top, crystal healing beams. Defeat:
explosion particles, XP shower, exit portal fountain, dragon egg,
gateway opens, exact message "ROCKYCRAFT - THE END HAS BEEN
CONQUERED!", return portal to overworld spawn, world stays playable,
defeat state saved. Resummon with 4 placed End Crystals (craft: glass
+ Eye of Void + Ghast Tear).

Endgame: Elytra (chest slot, glide with jump held, Firework boost),
Void Dragon Head, Shulker Box, End Crystal, Chorus Fruit/Popped Chorus.

Verified headless (844x390, zero page errors, full progression):
brew Water->Awkward->Healing->Splash Healing in the stand UI state,
drink Healing (health up, empty bottle back), Eye of Void recipe,
stronghold generated (12 frames, 4 chests, 1 spawner, 24 bookshelves),
12 frames filled -> 9 portal blocks, entered End (dragon 200 HP,
10 crystals), dragon healed by crystals after test damage, crystals
destroyed, dragon killed -> victory message exact, exit portal + egg +
gateway present, returned to overworld, save v4 stored (3 dimensions,
12 eyes, ender chest contents), reload stays in overworld with elytra
and ender chest intact. Screenshots: shots/brewing.png,
shots/stronghold.png, shots/end.png, shots/dragon.png.

Honest gaps: Redstone/Glowstone Dust in brewing return the same potion
(extended/strong variants not yet separate items); Shulker Box contents
are one shared storage, not per-box; brewing UI is button-based, not a
drag grid; dragon breath is a damage cloud, not lingering puddles;
End City/Ship placement is seeded-chance, not guaranteed near the
gateway; elytra durability not tracked; real-phone FPS unconfirmed.

## Worldgen/Physics/Mob-Skin (generator 2.0.0)

- Deterministic salted subsystems: stable hash H(seed, dimension, chunk, salt) with independent salts for terrain, biome, caves, ores, trees, structures, vegetation, loot, mob population, weather and decor. Same seed + generator version produces the same chunks regardless of visit order (verified by chunk-hash test). Generator/feature/dimension-settings versions are stored in the save; pre-2.0 worlds keep generator 1.0.0 behaviour.
- Climate biomes: temperature, humidity, continentalness, erosion and weirdness fields with domain warp and weighted climate-distance scoring. 35 surface biome kinds observed across 20 seeds (ocean variants, beaches, savanna, cherry grove, birch/dark/flower forest, taiga, badlands, bamboo jungle, mangrove swamp, windswept hills, stony/jagged/frozen peaks, snowy slopes) plus lush caves, dripstone caves and deep dark underground. Rivers carve connected paths to sea level.
- Structures use region candidate placement (spacing/separation), biome validation and major-structure overlap rejection: village (houses, paths, well, farm, beds, workstations, villagers + golem), desert pyramid, jungle temple, swamp hut, igloo, shipwreck, ocean ruins, mineshaft, dungeon, geode, fossil, woodland mansion (simplified), pillager outpost (simplified). Chest loot is deterministic per chest position.
- Mob spawning mathematics: weighted biome/night/underground tables, per-category caps (passive/hostile/aquatic/ambient), herd group sizes, light/ground/water rules. Roster is 71 mobs with original models and detailed textures; entity texture/UV/emissive/metadata assets for every mob live in assets/entities/ (rc_entity_<id>_*, manifest.json).
- Physics: falling sand/gravel/red sand/anvil (anvil hurts), fire spread and burnout, bounded fluid updates, anti-tunnel movement substeps, ice/soul-sand/honey friction, ladder/vine/scaffolding climbing, and redstone signal 0-15 through dust with repeater/comparator/observer boosting, lever/button/pressure-plate sources, lamp and piston outputs on deterministic ticks.
- Test report: WORLDGEN-TEST-REPORT.md. Screenshots: shots/worldgen-village.png, shots/worldgen-biomes.png, shots/worldgen-mobs.png.

## Missing Features Blueprint pass (14 Dec)
Audit in AUDIT.md. Added: block families to 569 blocks (stripped wood, fence
gates, trapdoors, wood buttons/plates, hanging signs, candles, bells, banners,
item frames, armor stands, copper oxidation/waxed/cut/grate/bulb/door),
functional stations (blast furnace, smoker, stonecutter, loom, cartography,
fletching, crafter, note block, jukebox discs, daylight sensor, tripwire),
redstone automation (hopper transfer, dispenser/dropper firing, observer pulse,
sticky piston pull, powered doors/gates/trapdoors, signal TNT), farming
(carrot/potato/beetroot/cocoa/berry/melon/pumpkin crops, saturation, breeding
with babies, wolf/cat taming, bee honey, fishing), villagers (8 professions,
emerald trade UI with stock, wandering trader, raid waves, hero discount),
combat (shield block, crossbow incl. multishot, trident throw/loyalty return,
armor trims), enchanting (31 enchantments, table UI with lapis+XP and 3 choices,
anvil rename/repair/combine books, grindstone XP return, effects applied in
combat/mining/drops/damage), transport (boats, minecart + powered rails, horse
saddle riding), ocean (swim sprint, conduit water breathing, bubble columns,
drowned trident throws, treasure map), archaeology (brush, suspicious
sand/gravel, sherds, decorated pot) and trial chambers (trial spawner waves,
trial key, vault loot). Item metadata (enchantments/name/trim) now survives
save/load. Counts: 569 blocks, 187 items, 406 recipes, 71 mobs.
Verified headless (rocky-features-verify.mjs): zero page errors, emoji 0,
screenshots shots/features-{enchant,village-trade,farm,redstone}.png.
Honest gaps: stations use simplified modal UIs; trial chamber is a simplified
single-room structure (placeable/buildable, not yet worldgen-placed); raid
triggers via ominous bottle/hook, not village bad-omen; boat/cart/horse
movement is simplified physics; multiplayer remains PeerJS room-code sync,
not server-authoritative; achievements/statistics unchanged.

## Final gap pass (14 Dec)
Counts: 569 blocks / 188 items / 407 recipes / 71 mobs / 31 enchantments /
26 achievements / 3 dimensions. Save stays v4-compatible: all new state is
under `currentWorld.features`, old saves load unchanged (verified headless,
including shared-shulker migration into the first opened box).

- Achievements + Statistics: counters (broken/placed/kills/deaths/crafted/
  distance/play time/dimensions/glide) persisted in the save, 26 achievements
  with unlock toast, pause menu screen lists locked/unlocked + statistics.
- Game modes: create-world selector now Survival/Creative/Adventure/Spectator.
  Adventure cannot break/place blocks but can interact, attack and eat.
  Spectator flies through blocks, takes no damage/hunger, mobs ignore it,
  cannot interact. `/gamemode ...` works in cheats worlds. Mode persists.
- Trial chambers generate underground (seeded region candidate, y=36) with
  trial spawner, vault, loot chests and an entrance tunnel.
- Bad Omen raids: raid captains (banner pillagers on patrol) grant Bad Omen;
  entering a village starts raid waves; winning grants Hero of the Village.
- Shulker boxes hold per-box 27 slots keyed by position; breaking keeps the
  contents in the item, placing restores them.
- Potions: redstone = Extended (double duration), glowstone = Strong
  (level II) where applicable, with name/badge and real level effects.
- Elytra: 432 durability, drains while gliding, breaks at 0, repaired with
  Phantom Membrane in an anvil (+108) or crafting; HUD bar shows durability.
- Villagers follow schedules: workstation by day, bell/well gathering in the
  evening, indoors/bed at night, and flee hostiles.
- Guardians charge a visible beam for 2s then damage on line of sight;
  elder guardians curse Mining Fatigue. Deep Warden fires a sonic boom
  through blocks with darkness pulse and cooldown.
- Friends: on join, the host sends seed + mode + chunkEdits snapshot
  (capped at 180k chars, honest toast if too large) and the guest loads the
  same world locally with edits applied.
- Accessibility/localization: button-size slider + high-contrast toggle +
  colorblind shape-icon note in Settings > Accessibility; English/Hindi
  selector for main menu/pause/settings labels with English fallback.
- Performance: chunk gen ~28-34 ms/chunk, gen+mesh ~160-182 ms/chunk in
  headless swiftshader (software GL, slower than a phone GPU); in-game PERF
  averages during the final verify run: gen 10.1 ms, mesh 62.3 ms, light
  8.3 ms per chunk. Streaming queue is time-sliced by preset
  (Low 4 / Medium 6 / High 8 / Ultra 10 ms per frame), AO is skipped on Low,
  and the light lookup cache now uses per-chunk versions instead of a full
  clear on every remesh.
- ID List: Recipe Viewer at `id-list/recipes.html` (407 recipes exported from
  the game registry by `id-list/export-recipes.mjs`, 3x3 grid, used-in
  reverse lookup), linked from the ID List header. ID List now 1,272 entries.

## Model quality overhaul (dragon, player, all 71 mobs)
- Void Dragon rebuilt as a 133-part segmented model: snout + opening jaw
  with teeth/tongue, segmented horns, glowing purple eyes, forehead
  crystal, 4-segment neck, chest/mid/hip body with belly plates and spine
  spikes, two wings with arm + outer segment + 4 finger bones + membrane
  panels (flap with outer-wing lag), clawed legs, 6-segment waving tail
  with fin. Banking/pitch follow flight velocity; jaw opens on dive.
  Boss bar unchanged.
- All 71 mobs rebuilt with species proportions and segmented parts:
  quadrupeds (chest/belly/hips, neck+head, snout/nostrils, ears, horns,
  mane/humps/wool/shell bands, knee legs with hooves, tails), humanoids
  (elbow arms, knee legs, nose, hats/hoods/robes, villager robe, golem
  long arms + vines, warden horns + glowing chest, skeleton ribcage,
  piglin snout/tusks/gold), birds (beak/comb/crest, layered wings, tail
  feathers), fish (segmented body, fins, forked tail), spider (8
  three-segment legs, fangs, 8 glowing eyes), slime/magma translucent
  core cubes, blaze orbiting rods, ghast tentacles, shulker opening
  shell, squid/guardian/breeze/bee/bat/phantom and more.
- Per-face canvas pixel textures: face (eyes/nose/mouth/teeth/brows) only
  on the front cell, markings (spots/stripes/scales/feathers/wool/shell/
  bones/robe/armor/crust/membrane) on sides/top/back. No flat
  single-color boxes. Geometries/materials/textures are cached and
  shared; hurt flash swaps materials so shared materials stay clean.
- Animation: diagonal gait with knee bend, arm swing, head look/graze,
  ear twitch, tail wag, wing flap, fish tail, squid/ghast tentacles,
  blaze rod orbit, slime squash, spider scuttle, shulker shell,
  baby head scaling, death fall-over. Player: idle breathing, crouch,
  swim and elytra poses; first-person arm now uses the actual skin
  texture (base + sleeve overlay, classic/slim, legacy skins too).
  Skin UV system unchanged.
- Verified headless (844x390): all 71 mob models build (5-133 parts),
  lineup screenshots shots/models-dragon.png, models-player.png,
  models-mobs1.png, models-mobs2.png, models-mobs3.png, hurt flash +
  baby scaling + death fall checked, zero page errors, syntax OK,
  no emoji in game UI. Mob caps unchanged.

## Full playthrough + bug hunt (2026-12-15)
- Scripted-but-real full-world playthrough recorded: menu -> create world -> punch tree -> tools -> mine coal/iron/diamond -> furnace -> house/door/bed/farm -> night fight -> sleep -> village trade -> enchanting -> Nether portal -> fortress blaze -> brewing -> Eye of Void -> stronghold -> End -> crystals -> Void Dragon kill -> return -> Wave emote.
- 275 frames captured headless (SwiftShader ~1-2 FPS, so frame-sequence recording), assembled to a 67s 1280x592 MP4 with English chapter title cards: `~/workspace/your_files/rockycraft-full-playthrough.mp4`. Key screenshots: `shots/play-*.png`. Checks: 44/45 pass, 0 page errors (only miss: harvested wheat count 1 vs target 2 in the scripted farm segment).
- Bugs found and fixed during the hunt:
  1. Mesh leak: disposed Babylon meshes stayed in `_allMeshes` forever and were re-synced every frame (also vehicle/mob/group children never disposed). Added `Mesh.dispose()` and routed `Scene.remove`/`Group.clear`/`removeMob` through it.
  2. Inventory panel overflowed 390px-high landscape phones (hotbar row + Close button below the fold). Compact slots/tabs/avatar under `max-height:500px` and sticky Close button.
  3. Break-progress bar stayed visible after dimension travel. `travelTo` now clears break state/bar/crack box.
  4. Boss health bar overlapped the toast (both at top ~64px). Boss bar moved to top:124px.
- Remaining known limits: headless FPS is not phone-representative; portal/drop timers use clamped dt so they run slow only at extreme low FPS; real-phone FPS and 2-peer friends test still pending owner.

## Controls redesign (owner screenshot layout)
- Hearts top-left, hunger top-right; top-centre square buttons in order: Emote, Chat, Menu.
- Left: large square translucent joystick pad with square thumb. Right: square grey
  translucent buttons — Jump (top-right), Sprint (below-left), Sneak (below jump),
  Attack/Break sword (below-left), Place plus (bottom-right). Pressed state darkens.
- Hotbar 8 + inventory bottom-centre, XP bar directly above it with level number.
- Objective tracker below hearts, boss bar below the top buttons, effect chips and
  air bubbles below hunger. Button size/opacity settings and all three control
  modes (Joystick & Tap / Crosshair / Classic D-Pad) and desktop keys unchanged.
- Screenshots: shots/controls-new.png, shots/controls-night.png.
