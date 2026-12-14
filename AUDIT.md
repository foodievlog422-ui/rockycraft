# Rockycraft Missing Features Blueprint — Audit

Audited against `MISSING-FEATURES-BLUEPRINT.md` (27 sections) by inspecting
`index.html` (single-file Babylon.js game, ~7,600 lines before this pass).
States below are the state **before** this implementation pass; the final
column records what this pass did about it.

| # | Blueprint section | Before | Evidence in code | This pass |
|---|---|---|---|---|
| 1 | Master audit method | MISSING | No audit doc existed | This file; dependency-ordered implementation |
| 2 | Block/building system | PARTIAL | 410 blocks, wood/stone/color families, slabs/stairs/fences/walls; missing stripped wood, fence gates, trapdoors, wood buttons/plates, hanging signs, candles, bells, banners, item frames, armor stands, copper oxidation, blast furnace/smoker/stonecutter/loom/cartography/fletching/crafter/note/jukebox/daylight sensor | Implemented all listed families + recipes |
| 3 | Redstone logic/automation | PARTIAL | Signal BFS 0-15, lever/button/plate, repeater/comparator/observer blocks, lamp, piston push; hopper/dispenser/dropper inert, no sticky pull, no daylight sensor/tripwire, TNT not signal-lit | Hopper transfer, dispenser/dropper firing, observer pulse output, sticky pull, powered door/trapdoor, signal TNT, daylight sensor, tripwire |
| 4 | Farming/food/ecology | PARTIAL | Wheat farming, farmland hydration, bone meal, composter block inert; carrot item only; no potato/beetroot/cocoa/berry crops, no breeding/taming/riding, bees decorative, no fishing, no saturation | Crops, breeding+babies, taming, horse riding, bee honey, fishing, saturation |
| 5 | Villagers/trading/raids | PARTIAL | Villager/trader/golem mobs + village structures exist; no professions, trades, raids | Professions, trade UI + emerald economy, wandering trader trades, raid waves, hero discount |
| 6 | Mob/creature content | COMPLETE-ish | 71 mobs with models/textures/AI/drops/spawn tables | Breeding/taming/riding added; raid pillagers reused |
| 7 | Combat/equipment/effects | PARTIAL | Tool/armor tiers, bow, effects HUD from brewing; no shield/crossbow/trident, no trims | Shield block, crossbow, trident throw/return, trim cosmetic, effect HUD kept |
| 8 | Enchanting/progression | MISSING | Enchanting table/anvil/grindstone blocks exist but inert; no enchantments | Full registry, table UI (lapis+XP, 3 choices), anvil combine/repair/rename, grindstone, books, effects applied in combat/mining/drops |
| 9 | Transportation | PARTIAL | Rails block, elytra glide; no boat/minecart/horse riding | Boat, minecart + powered rails, horse saddle riding |
| 10 | Ocean/underwater | PARTIAL | Ocean biomes, conduit block inert, drowned mob, swimming | Swim sprint, conduit effect, bubble columns, drowned trident drop/throw, treasure map |
| 11 | Archaeology | MISSING | No brush/suspicious blocks/sherds | Brush, suspicious sand/gravel, sherds, decorated pot, trail-ruin loot generation hook |
| 12 | Trial chambers | MISSING | No trial spawner/vault | Trial spawner waves + vault reward structure (simplified, placeable + generated) |
| 13 | Bosses/beacons/endgame | PARTIAL | Dragon boss, crystals, beacon block, deep warden | Unchanged (already functional); trial/raid add repeatable challenges |
| 14 | Inventory/storage/item data | PARTIAL | Inventory/hotbar/armor/crafting, chest/barrel/shulker/ender storage; item metadata stripped on load | Slot metadata (enchantments, custom name, trim) preserved through save/load; bundle item |
| 15 | Crafting/workstations | PARTIAL | Crafting/furnace/brewing/smithing; blast/smoker/stonecutter/loom/cartography/fletching/crafter missing or inert | All stations functional (simplified UIs) |
| 16 | Game modes/settings/commands | PARTIAL | Survival/creative/hardcore, world options, basic chat commands | Unchanged this pass |
| 17 | Multiplayer/social | PARTIAL | PeerJS room-code friends sync (position/skin/emote/chat/edits) | Unchanged; not server-authoritative (documented gap) |
| 18 | Customization/cosmetics | COMPLETE-ish | Skin import 64x64/64x32, outfits, emotes, friends skin sync | Armor trim cosmetic added |
| 19 | Achievements/statistics | PARTIAL | Beginner objective chain | Unchanged this pass |
| 20 | Weather/time/sky | COMPLETE-ish | Day/night, rain/snow/thunder, clouds, shader packs | Daylight sensor reads world time |
| 21 | Audio/VFX/accessibility | PARTIAL | Per-block sounds, volumes, captions option, GUI scale | Note block + jukebox discs added |
| 22 | Resource packs/modding | PARTIAL | Shader pack import, resource tint packs | Unchanged this pass |
| 23 | UI/settings | PARTIAL | Menu/worlds/settings/inventory/furnace/brewing screens | Trade/enchant/anvil/station screens added |
| 24 | Performance/save/reliability | PARTIAL | Save v4, autosave, backup recovery, chunk queue budgets | Feature state saved in world save; metadata migration |
| 25 | QA/acceptance | PARTIAL | Headless verify scripts per phase | New headless feature tests + 4 screenshots |
| 26 | Implementation priority | — | Phases 0-3 largely done in earlier passes | This pass = remaining Phase 1-3 items |
| 27 | Final deliverables | — | — | Audit + code + tests + README + honest gaps |

## Dependencies / order used
Item metadata preservation -> block/item registries + recipes -> station UIs ->
redstone outputs -> farming/animals -> villagers/raids -> combat/enchanting
effects -> transport/ocean -> archaeology/trial -> tests/screenshots.

## Risks
- Single-file architecture: new systems hook existing functions
  (doPlace/damage/damageMob/dropFor/doBreak/updateStep5) instead of rewriting.
- Save compatibility: all new state lives under `currentWorld.features`
  (created lazily), slot metadata is additive; old saves load unchanged.
- Performance: feature tick is interval-based (100 ms) and scans only a
  small radius around the player, with per-tick caps.
