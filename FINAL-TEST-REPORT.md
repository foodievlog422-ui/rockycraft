# Rockycraft — Final Test Report (2026-12-14)

Headless Chromium (Playwright, SwiftShader, Low preset, 844×390).
Page errors: 0. Console errors: 0. Emoji in game file: 0. Syntax: OK.
Raw results: `final-test-results.json`. Registry: `FEATURE-REGISTRY.md`.
Counts: 569 blocks / 188 items / 407 recipes / 71 mobs / 31 enchantments /
26 achievements / 3 dimensions / 1,272 ID-list entries.

## Suite: 13/13 PASS (after 2 bug fixes + retest)
| # | Test | Result | Evidence |
|---|---|---|---|
| 1 | Fresh world + safe spawn | PASS (fixed) | Was: spawn fell into river 4/5 seeds. Fix: river-column rejection + generated-ground verification. Retest 5/5 seeds grass, onGround, fall 0, health 20 |
| 2 | Save/reload | PASS | Edit, hotbar diamond×5, health/hunger/level, stats preserved after real reload |
| 3 | Multiple seeds + determinism | PASS | 3 seeds distinct hashes; same seed identical regardless of gen order |
| 4 | Chunk border place/break/light | PASS (fixed) | Was: torch light blocked by opaque border cell (0). Fix: seed all border cells in range. Retest light east of wall 0.667 |
| 5 | Dimension transitions | PASS | Overworld→Nether→Overworld→End→Overworld, inventory preserved |
| 6 | Inventory duplication | PASS | Craft/chest/shulker counts conserved, merge caps correct |
| 7 | Mob AI/drops | PASS | Pig drop + kill stat; Night Walker chase 10.0→3.71 blocks |
| 8 | Recipe correctness ×10 | PASS | Pattern→result id+count exact |
| 9 | Old save migration v2→v4 | PASS | Mode/edit/shulker/potion variant migrated |
| 10 | Low FPS preset prompt | PASS | 10 FPS → prompt → tap → Low |
| 11 | Exploit input | PASS | Chat XSS escaped, malformed imports rejected, long name/seed safe (seed input has no maxlength — minor) |
| 12 | Adventure/Spectator | PASS | Break/place blocked; spectator fly-through, no damage |
| 13 | Achievements | PASS | 26 total, unlocks during suite |

Extra fixes this pass: dragon boss bar no longer persists in Overworld;
main menu buttons fit 844×390 landscape.

## New systems verified (RockyFinal hooks)
Achievements/statistics, Adventure/Spectator, trial chamber worldgen
(2 seeds), raid via Bad Omen end-to-end, shulker per-box contents,
extended/strong potions, elytra durability/repair, villager schedules,
guardian beam + mining fatigue, warden sonic through wall, friends
host-world snapshot roundtrip (21,216 chars), accessibility
(button size/high contrast) + EN/Hindi fallback labels, recipe viewer
page (407 recipes, used-in lookup).

## Honest limitations
- Friends multiplayer: code-complete + serialization-tested; live 2-peer
  and real-phone FPS still need owner phone test. Not server-authoritative.
- Performance headless: gen ~10 ms, mesh ~62 ms, light ~8 ms per chunk
  (SwiftShader); phone numbers will differ.
- Structures: mansion/monument simplified; redstone comparator modes
  simplified; stair collision full-block; fluid levels not saved.
- Google sign-in blocked on owner OAuth Client ID. Marketplace placeholder.
- Hindi labels Roman Hinglish, main screens only.
- No "100% parity" claim. Audited scope = FEATURE-REGISTRY.md.

## Screenshots
shots/final-menu.png, final-overworld.png, final-nether.png,
final-end.png, final-village.png, final-achievements.png,
final-spectator.png — all visually verified.
