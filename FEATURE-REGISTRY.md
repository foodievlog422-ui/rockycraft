# Rockycraft — Canonical Feature Registry (Final Gap Audit)

Merged from: DIMENSION-PROMPT.md, WORLDGEN-PHYSICS-MOB-SKIN-SPEC.md,
MISSING-FEATURES-BLUEPRINT.md, FINAL-GAP-AUDIT.md, POSTER-PREVIEW.png categories.
Build audited: `index.html` 9,932 lines, single-file Babylon.js voxel game.
Counts: **569 blocks / 188 items / 407 recipes / 71 mobs / 31 enchantments /
26 achievements / 3 dimensions / 1,272 ID-list entries.**
Statuses: COMPLETE / PARTIAL / MISSING / BLOCKED. Evidence = code hook, test,
or screenshot in `shots/`. Date: 2026-12-14.

## Poster categories
| Category | Status | Evidence | Known gaps / dependencies |
|---|---|---|---|
| Blocks | COMPLETE | 569 registered, detailed procedural textures, shots/blocks-detailed.png | Shaped-block collision full-block for stairs; no waterlogging |
| Items | COMPLETE | 188 items, icons, stack/durability/metadata | Bundle simplified |
| Tools & Armor | COMPLETE | 6 tiers incl netherite, armor, shield/crossbow/trident, elytra durability 432 | Trim cosmetic only |
| Mobs | COMPLETE | 71 mobs, models/textures/AI/drops/spawn tables | Some catalogue mobs identification-only in ID list |
| Animals | COMPLETE | breeding, babies, taming, riding, bee honey | No leash physics |
| Bosses | COMPLETE | Void Dragon + crystals + victory, Deep Warden sonic, Wither-like via raid/trial | Dragon phases simplified |
| Dimensions | COMPLETE | Overworld/Nether/End, portals 8:1, save per dimension | End gateway simplified |
| Biomes | COMPLETE | 9 overworld + 5 nether + end regions, climate equations | Some catalogue biomes merged |
| Structures | PARTIAL | village, fortress, bastion-lite, stronghold, end city/ship, trial chamber worldgen, ruins, igloo, pyramid | Mansion/monument simplified/absent |
| Caves & Dungeons | COMPLETE | caves, lush/dripstone/deep dark, mineshaft-lite, dungeon, trial chamber | Ancient city simplified |
| Farming & Food | COMPLETE | wheat/carrot/potato/beetroot/cocoa/berry, saturation, fishing | Bee pollination simplified |
| Redstone & Automation | PARTIAL | signal 0-15, repeater/comparator/observer, piston+sticky, hopper/dispenser/dropper, daylight sensor, tripwire, TNT | No quasi-connectivity; comparator modes simplified |
| Crafting Stations | COMPLETE | table, furnace, blast, smoker, enchanting, brewing, anvil, grindstone, smithing, stonecutter, loom, cartography, fletching, crafter | Station UIs simplified |
| Transportation | COMPLETE | boat, minecart+powered rails, horse, elytra+firework | No chest-minecart entity |
| Enchantments | COMPLETE | 31 registry, table/anvil/grindstone/books, effects in combat/mining | Treasure enchants via loot only |
| Potions & Effects | COMPLETE | brewing, splash, extended (redstone), strong II (glowstone), effect HUD | Lingering simplified |
| Weather & Nature | COMPLETE | rain/snow/thunder, clouds 3D, day/night, shader packs | No rainbow (poster only) |
| Dimension Features | COMPLETE | nether/end portals, end city, gateway | — |
| UI & Menus | COMPLETE | menu/worlds/settings/inventory/pause/achievements/statistics, landscape lock | Marketplace = honest placeholder (BLOCKED: no payment backend) |
| Game Modes | COMPLETE | Survival/Creative/Adventure/Spectator/Hardcore, /gamemode cheats | Adventure can-break list not per-item |

## Systems audit (FINAL-GAP-AUDIT sections A–S)
| System | Status | Evidence | Bugs / dependencies |
|---|---|---|---|
| Block registry/interaction | COMPLETE | stable IDs, hardness/tool/drops, chunk-border light | Stair collision full-block |
| Item registry/behavior | COMPLETE | metadata preserved save/load, duplication test | — |
| Player experience | COMPLETE | spawn/respawn/bed, tutorial objectives, emotes, skins import 64x64/64x32 | Controller partial |
| Achievements/statistics | COMPLETE | 26 achievements, counters persisted, shots/final-achievements.png | — |
| World/dimensions | COMPLETE | seeded deterministic, salted streams, versioned save v4 | Old worlds keep generator version |
| Structures/exploration | PARTIAL | region candidates, spacing/separation, loot seeds | Mansion/monument gaps |
| Mobs/NPC/boss | COMPLETE | AI states, villager schedules/trades, raid via Bad Omen, guardian beam, warden sonic | Pathfinding voxel-step, not full A* |
| Crafting/brewing/enchanting | COMPLETE | 407 recipes, recipe viewer page id-list/recipes.html | — |
| Automation/fluids | PARTIAL | flowing water/lava, fire, signal BFS | Fluid levels not saved |
| Combat/balance | COMPLETE | melee/ranged/projectiles/armor/effects, difficulty scaling | Peaceful blocks guardian/warden damage (by design) |
| Economy/farming/progression | COMPLETE | villager trades, hero discount, full progression to dragon | — |
| UI/accessibility | PARTIAL | button-size slider, high contrast, colorblind shape icons, EN/Hindi fallback labels | Hindi = Roman Hinglish, main screens only |
| Audio/art | COMPLETE | per-block sound variants, generated ambience, detailed textures | Music generated loops only |
| Multiplayer | PARTIAL | PeerJS room codes, skin/chat/edit sync, host-world snapshot auto-load (roundtrip tested) | Not server-authoritative; live 2-peer untested headless; snapshot cap 180k chars |
| Creator/commands/packs | PARTIAL | chat commands, shader pack import, resource tint, creative picker | No mod API (BLOCKED: single-file browser build; alternative = shader/resource packs) |
| Save/performance | PARTIAL | autosave, backup recovery, export/import, chunk queue budgets, light cache | Headless mesh ~62ms/chunk; real-phone FPS owner test pending |
| Google sign-in | BLOCKED | button + GIS flow ready | Needs owner OAuth Client ID |
| APK | PARTIAL | Rockycraft.apk exists in repo | Owner paused APK work; final APK after his word |

## Intentionally excluded
- Copied textures/models/sounds/branding from any other game (original assets only).
- Marketplace payments, server-authoritative multiplayer, mod API — no backend.
- "100% parity / 0% difference" claim — not made; scope above is the audited scope.
