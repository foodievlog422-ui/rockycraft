# Rockycraft sound mapping (owner-supplied, verified by analysis 14 Dec)
Analysis method: duration, spectral centroid, zero-crossing, onset count, spectrogram — not filename.
- stone-break.mp3: low thud, centroid ~633Hz, single hit. Use: stone/cobble/ore/brick break + hit (pitch vary 0.9-1.1).
- wood-break.mp3: single mid crack ~992Hz at 0.74s (trimmed, normalized; original very quiet). Use: log/planks/workbench/chest break + hit.
- sand-dig.mp3: broadband hiss, centroid ~4197Hz, high zero-crossing. Use: sand/dirt/gravel/grass-block dig + place (softer gain for place).
- block-place.mp3: loud low-mid thump with ring. Use: generic block place, chest close.
- ice-break-1/2.mp3: two separate shatter bursts cut from the 14.6s file (11 bursts; the two uploaded ice files were byte-identical duplicates). Use: ice/packed-ice/glass break, alternate randomly.
Missing still: grass/leaves rustle, water splash, footsteps per material, eat, hurt, level-up, mob sounds, music — Step 5.

## Per-block variants (pitch/EQ from base sounds, 14 Dec)
Stone family: stone (base), cobble 0.88+bass (rough/heavy), ore 1.12+treble (metallic ring), bedrock 0.75+bass+lowpass (very heavy, hit only), brick 1.25 (clack), sandstone 1.05 soft, furnace 0.8 heavy.
Wood family: log 0.85 (deep), planks 1.15 (light), workbench 1.0, chest 0.92, torch 1.45 quiet tap.
Soft family: sand (base hiss), dirt 0.8 lowpass, grass 0.9, gravel 0.72 crunch, snow 0.65 very soft, leaves 1.35 highpass rustle quiet, clay 0.75.
Ice family: ice 1/2 alternate, glass 1.3 brighter, packed ice 0.82 heavier.
Place: block-place base, stone-place 0.9, wood-place 1.1, soft blocks use their dig sound at lower gain.
Rule in game: hit sound = break sound at lower gain + pitch 0.95-1.05 random; break = full gain pitch 0.9-1.1 random.
