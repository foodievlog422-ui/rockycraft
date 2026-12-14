# Rockycraft Worldgen Test Report (generator 2.0.0)

Counts: 410 blocks, 71 mobs, 46 biome infos, 272 recipes.

## Determinism (chunk order independence)
- alpha-seed equal: True hashes ['be7dd5f7', 'c106ee6a', '37bcd3bd', 'a6285c52', '61563e46']
- beta-seed-99 equal: True hashes ['7208a565', 'bbb1cc24', '8f3f6f2f', '70af9993', '924fa533']

## Biome distribution (20 seeds, 50000 samples, 35 kinds)
- plains: 10100 (20.2%)
- meadow: 5244 (10.5%)
- taiga: 4075 (8.2%)
- birch_forest: 3856 (7.7%)
- beach: 3390 (6.8%)
- windswept_hills: 3352 (6.7%)
- savanna: 3214 (6.4%)
- forest: 3151 (6.3%)
- sunflower_plains: 2779 (5.6%)
- cherry_grove: 2038 (4.1%)
- mountain: 1966 (3.9%)
- ocean: 1580 (3.2%)
- snowy_plains: 1069 (2.1%)
- flower_forest: 821 (1.6%)
- lukewarm_ocean: 536 (1.1%)
- grove: 536 (1.1%)
- cold_ocean: 349 (0.7%)
- jungle: 289 (0.6%)
- badlands: 286 (0.6%)
- dark_forest: 258 (0.5%)
- snow: 253 (0.5%)
- desert: 195 (0.4%)
- stony_peaks: 188 (0.4%)
- stony_shore: 94 (0.2%)
- deep_ocean: 77 (0.2%)
- snowy_beach: 72 (0.1%)
- warm_ocean: 68 (0.1%)
- snowy_slopes: 60 (0.1%)
- bamboo_jungle: 36 (0.1%)
- swamp: 24 (0.0%)
- frozen_ocean: 22 (0.0%)
- mangrove_swamp: 10 (0.0%)
- ice: 9 (0.0%)
- jagged_peaks: 2 (0.0%)
- frozen_peaks: 1 (0.0%)

## Structures (seed rockycraft-worldgen)
- village: x=-168 z=392 biome=snowy_plains
- pyramid: x=-344 z=232 biome=badlands
- jungle_temple: x=-568 z=-312 biome=jungle
- mansion: x=296 z=2952 biome=dark_forest
- outpost: x=-392 z=232 biome=savanna
- mineshaft: x=56 z=104 biome=flower_forest
- dungeon: x=88 z=72 biome=taiga
- geode: x=56 z=88 biome=birch_forest
- shipwreck: x=-216 z=296 biome=cold_ocean
- ocean_ruins: x=312 z=120 biome=ocean
- igloo: x=152 z=1144 biome=snow
- swamp_hut: not found within search radius
- fossil: x=120 z=2568 biome=badlands
- major overlap check: 400 chunk samples, 0 overlaps
- stronghold: {'x': 194, 'z': 24, 'y': 42, 'ang': 0.12206640386996993, 'radius': 195.8554561319761}
- loot deterministic: True

## Physics / save
- falling sand fell: True; redstone lamp lit: True; signal at dust: 13/15
- old world generatorVersion kept: 1.0.0; fresh world: 2.0.0
- horse spawn: True; page errors: 0

Screenshots: shots/worldgen-village.png, shots/worldgen-biomes.png, shots/worldgen-mobs.png
Verify script: ~/workspace/exn-apk/shots-tool/rocky-worldgen-verify.mjs
