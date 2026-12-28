# NexaPlay v2

Original clean-room game platform app (no third-party game assets/branding).
Live: https://foodievlog422-ui.github.io/rockycraft/nexaplay/

## Structure
- Bottom nav: Home, Moments, Chat, Me (avatar headshot).
- Home: drawer hamburger + logo, search, coins, notifications; For you / Charts tabs,
  friends row, Recommended large tile, 2-column grid, Continue row, Your Worlds.
- Drawer: profile, Earn coins, Favorites, Continue Playing, Friends, Communities,
  Inventory, Messages, Settings (white/dark), Help & Safety, Learn, Create (Studio),
  Switch accounts, Quick sign-in (export/import code), Sign out (Google).
- Moments: real captures only (avatar Share to Moments, Play Capture, device upload),
  caption, like, local comments, linked world Play.
- Chat: party banner, Start party (MQTT presence), Communities, DM threads
  (MQTT topic per friend pair + local history).
- Me: Marketplace | Customize. Customize = 3D character on blocky-city background,
  Share to Moments, bottom-sheet tabs All/Avatars/Backgrounds/Body/Clothing.
  Items cost coins, owned items go to Inventory, equip changes the character.
- Character: owner's Blender script (Bacon_Hair_Character) exported to GLB
  (character.glb, 433 KB; shipped base64 in character-data.js for GitHub Pages),
  loaded in Babylon for Me, Play and remote players; procedural fallback if the
  model cannot load. Colour customisation tints named materials; face/hair-style
  options beyond smile/spiky/flat/none use the procedural character.
- Google login: Firebase Auth (owner's existing project), Continue with Google
  (popup, redirect fallback) + Continue as Guest. Google profile data is stored
  per Google uid in localStorage; session persists; Sign out in drawer/Settings.
- Studio create -> publish -> play, room multiplayer + chat over MQTT, PWA.
- English only UI, white (light) + dark mode toggle saved per profile.

## Honest state
- Data (worlds, coins, friends, moments, communities) is local to the device
  profile; no cloud catalogue/accounts sync yet. Multiplayer/chat/party use
  public MQTT brokers and need two real devices to verify end to end.
- Tests: test-v2.mjs (flows) + test-tail.mjs (Play capture, dark mode, reload)
  headless 360x640; screenshots in shots/v2-*.png.
