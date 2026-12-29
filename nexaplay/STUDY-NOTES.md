# NexaPlay / Nexa Studio — Study Notes (clean-room)

Method (owner order 2026-12-29): study official public docs + owner screenshots, note the
workflow/feature, then implement our own version. No code copied, no API/env files, no
decompiling, no Roblox assets/name/logo/thumbnails/text. Original NexaPlay branding/art.

Sources: Roblox Creator Hub docs (create.roblox.com/docs) feature inventory; owner mobile
screenshots 2026-12-28 (Home, drawer, Moments, Chat, Me).

Status key: ✅ implemented · 🟡 partial · ⏳ pending/planned

## App workflow (from owner screenshots)
| Feature | NexaPlay | Notes |
|---|---|---|
| Home: For you / Charts tabs | ✅ | Charts ranked by real local plays |
| Friends row + Add friends | ✅ | Real saved friends only, no fake |
| Recommended large tile + grid | ✅ | Original thumbnails |
| Continue playing | ✅ | Real recent plays |
| Left drawer menu | ✅ | Favorites/Friends/Communities/Inventory/Messages/Settings/Create/Switch accounts/Quick sign-in |
| Coins + Earn (no real money) | ✅ | No purchase button |
| Moments feed | ✅🟡 | Real captures/uploads, like/comment local; no public video feed |
| Chat + party + communities | ✅🟡 | MQTT rooms/DM, local history; no cloud chat |
| Me: Marketplace \| Customize | ✅ | 3D character, items cost coins, equip |
| Avatar emotes | 🟡 v3 | Wave/Dance/Cheer/Punch/Kick/Sit buttons |
| Game detail: Play/About/Servers | ✅🟡 | Real room codes; badges/leaderboard local in v3 |
| Search games/people | 🟡 | Local catalogue/people |
| Notifications | ✅🟡 | Real local events only |
| Profile page | 🟡 v3 | Avatar, friends, creations, badges |
| Google login | ✅🟡 | Firebase Auth; real popup owner-phone test pending |
| Cloud save/sync | ⏳ | Firestore attempt v3; local fallback |
| Voice chat | ⏳ | Needs moderation + infra, not faked |
| Real-money economy | ⏳ | Owner/Rs.0 decision, not faked |
| Public catalogue/moderation | ⏳ | Needs backend + moderation |
| Age/content labels | 🟡 v3 | Original labels on games |

## Studio workflow (official docs inventory)
| Studio feature | Nexa Studio | Notes |
|---|---|---|
| Viewport 3D editing | ✅ | Babylon, phone touch camera |
| Ribbon tabs (Home/Model/Avatar/Test/View) | 🟡 v3 | Original labels, phone toolbar |
| Explorer hierarchy (services>objects) | 🟡 v3 | World>parts/groups tree, select/rename/visibility |
| Properties panel | 🟡 v3 | Position/size/rotation/color/material/transparency/can-collide/anchored |
| Toolbox (models/assets) | 🟡 v3 | Original ready models: house/tree/car/seat/ladder/water/coin/spawn/checkpoint/kill/trampoline/door |
| Insert Part (block/sphere/cylinder/wedge) | 🟡 v3 | + move/scale/rotate, duplicate/delete/group |
| Terrain Editor (generate/sculpt/paint/sea level) | 🟡 v3 | Raise/lower/paint simple; full sculpt pending |
| Lighting (ClockTime/fog/ambient/shadows) | 🟡 v3 | Time of day, fog, sky colour |
| Material Manager | 🟡 v3 | Plastic/wood/metal/glass/neon presets |
| Script Editor + events | 🟡 v3 | Script blocks (on touch: coins/teleport/kill/win/message) + per-part JS |
| Output panel | 🟡 v3 | Playtest logs + script errors |
| Command Bar | 🟡 v3 | Simple commands insert/color/tp/print |
| Asset Manager | 🟡 v3 | My saved models/worlds insert/delete |
| Templates (Obby/Tycoon/Baseplate...) | 🟡 v3 | Obby, Tycoon base, Racing, House |
| Play Solo test | ✅🟡 | In-Studio play test |
| Play Server / multiplayer test | 🟡 v3 | Dummy second player if feasible; real rooms via MQTT in app |
| Team Create | 🟡 | World export/import code (honest local, no live co-edit) |
| Avatar settings (speed/jump/health) | 🟡 v3 | Game settings panel |
| Game Settings (name/desc/max players) | 🟡 v3 | Stored in world data |
| Sound insert | 🟡 v3 | WebAudio tones, no copyrighted audio |
| Animation Editor | ⏳ | 16 clips pre-made; in-Studio keyframe editor pending |
| Undo/redo | 🟡 v3 | |
| Publish to platform | ✅ | Publish -> Home, playable |
| Plugins | ⏳ | Not built, not faked |
| Luau scripting | ⏳ | JS/script-blocks instead; Luau is open-source, study-only for now |
| Creator Store / selling assets | ⏳ | Needs backend/economy/moderation |

## Character animation set (own rig, blocky parts)
Idle, Walk, Run, Jump, Fall, Sit, Climb, Swim, Fly, Crouch, Wave, Dance, Punch, Kick,
Death, Cheer — 16 clips in roblox-animated.glb (owner-supplied model, coloured by us).

Updated: 2026-12-29 overnight v3 build. Statuses marked v3 are being built tonight and
will be re-marked after integration testing.
