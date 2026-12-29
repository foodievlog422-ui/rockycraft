/* ============================================================
   NexaPlay built-in games (original, clean-room) — games.js
   ------------------------------------------------------------
   FORMAT (same world format app Play + Studio already use):
     window.NEXA_GAMES = [ game, ... ]
     game = { id, title, name, desc, category, genre, ageLabel,
              thumb, creator, published, builtin,
              objective, howToPlay[], rules{...}, cameraHint,
              world, project }        // world === project (same object)
     world/project = { projectName, terrainSeed, env{...}, objects[] }
     object = { id, type, name, pos:[x,y,z], rot:[0,degY,0],
                scale:[w,h,d], color:"#rrggbb", metallic, roughness,
                emissive, opacity, visible, castShadow, solid,
                script:"", light:{...}, tags:[...], behaviour:{...}|null }
   Types used are only ones current Play renders:
     cube plane sphere cylinder cone torus tree rock house coin
     water fire trigger pointLight playerStart
   Current Play facts these worlds are built around:
     - playerStart: only x,z are used; spawn height is always y=0,
       so every spawn sits on ground or a pad with top <= 0.5.
     - Jump height ~1.37, run speed 6.2: every required step up is
       <= 1.0 and every required edge-to-edge gap is <= ~2.6.
     - coin collects when its centre is within 1.25 of player+1y,
       so coins sit ~1.0 above the surface you stand on.
     - water is drawn at fixed y=0.12 (pos y / scale y ignored),
       fire at fixed y=0.55, tree/house ignore pos y.
     - Solid collision is an axis-aligned box (rot Y is visual only),
       so no rotated solid is ever required to stand on.
   TAGS / BEHAVIOUR (wired in current Play, app.js checkBehaviours):
     tags:["checkpoint"] behaviour:{checkpointIndex, respawn:[x,y,z]}
     tags:["kill"]       behaviour:{kill:true}   (touch -> respawn)
                         behaviour:{kill:true, onlyBelowY:n} (fall plane)
     tags:["win"]        behaviour:{win:true}
     tags:["trampoline"] behaviour:{bounceVelocity:13}
     tags:["water","swim"] behaviour:{swim:true, swimSpeed:3.4}
     tags:["flyRing"]    behaviour:{flySeconds:8, boost:[x,y,z]}
     tags:["ladder"]     behaviour:{climb:true}
   Play also reads rules.timeLimitSec (countdown HUD), rules.coinGoal
   and game.objective (start banner), and records per-game best
   {coins, bestTimeSec, wins} on every win — that bestTimeSec is the
   leaderboard metric each game declares in `leaderboard` below.
   v5 DATA Play does not read yet (coordinator hook needed in app.js):
     tags:["gate"]       behaviour:{gateIndex, orderRequired:true}
                         + win behaviour:{requiresGates:n}
                         -> count gates crossed in order (XZ crossing,
                            any height), show "Gate k/6" HUD, only let
                            the win pad fire once all gates are done.
                            Until then Racing Sprint's walled S-corridor
                            forces the same order by geometry.
     tags:["lava"]       behaviour:{risingLava:{startY,endY,delaySec,
                            riseSec,killBelowOffset}}
                         -> animate that mesh's y from startY to endY
                            after delaySec over riseSec and kill when
                            player.y < lavaTop + killBelowOffset.
                            Until then Lava Tower's lava is a static
                            kill plane (onlyBelowY) + the 150s timer.
     rules.allowFly      -> hide/disable the free Fly button when false
                            (ring-granted flight still works). Until
                            then free flight can skip any course.
     rules.timeLimitSec expiry currently only shows "Time up" — a win
     pad touched afterwards still records a win; hook should block it.
   No ratings, player counts or play counts are stored here — the app
   must only ever show numbers it measured itself.
   ============================================================ */
(function () {
  "use strict";
  var root = typeof window !== "undefined" ? window : globalThis;

  var SOLID_DEFAULT = { cube:1, sphere:1, cylinder:1, cone:1, tree:1, rock:1, house:1 };
  var seq = 0, prefix = "game";

  function O(type, name, pos, scale, color, opts) {
    opts = opts || {};
    seq += 1;
    return {
      id: prefix + "-" + seq,
      type: type, name: name,
      pos: pos, rot: [opts.rotX || 0, opts.rotY || 0, opts.rotZ || 0],
      scale: scale || [1, 1, 1],
      color: color || "#b8bcc4",
      metallic: opts.metallic != null ? opts.metallic : 0.05,
      roughness: opts.roughness != null ? opts.roughness : 0.75,
      emissive: opts.emissive || 0,
      opacity: opts.opacity != null ? opts.opacity : 1,
      visible: true,
      castShadow: opts.castShadow != null ? opts.castShadow
        : !["plane","water","trigger","coin"].includes(type),
      solid: opts.solid != null ? opts.solid : !!SOLID_DEFAULT[type],
      script: "",
      light: { color: opts.lightColor || "#ffd9a0", intensity: 9, range: 18, angle: 50 },
      tags: opts.tags || [],
      behaviour: opts.behaviour || null
    };
  }
  /* solid platform whose TOP surface is at `top` */
  function plat(name, x, top, z, w, d, color, opts) {
    opts = opts || {};
    return O("cube", name, [x, top - 0.25, z], [w, 0.5, d], color, opts);
  }
  /* thin non-solid pad lying on a surface at height `top` */
  function pad(name, x, top, z, w, d, color, opts) {
    opts = opts || {}; opts.solid = false;
    return O("cube", name, [x, top + 0.06, z], [w, 0.12, d], color, opts);
  }
  function coin(name, x, y, z) {
    return O("coin", name, [x, y, z], [1, 1, 1], "#f0b23e",
      { metallic: 0.85, roughness: 0.3, emissive: 0.25, tags: ["coin"] });
  }
  function checkpoint(list, index, x, top, z, label) {
    list.push(pad("Checkpoint " + index + " Pad", x, top, z, 2.4, 2.4, "#22c55e",
      { emissive: 0.45, tags: ["checkpoint"],
        behaviour: { checkpointIndex: index, label: label || ("Checkpoint " + index),
                     respawn: [x, top, z] } }));
    list.push(O("torus", "Checkpoint " + index + " Arch", [x, top + 1.7, z],
      [3.4, 1, 1], "#16a34a", { solid: false, emissive: 0.3, rotX: 90, tags: ["checkpointArch"] }));
  }
  /* wide racing gate: checkpoint pad spanning the lane + posts + bar.
     dir "x" = pad wide in x (crossed heading north/south),
     dir "z" = pad wide in z (crossed heading east/west). */
  function gate(list, index, x, z, dir, color) {
    var w = dir === "x" ? 7 : 2.4, d = dir === "x" ? 2.4 : 7;
    list.push(pad("Gate " + index + " Pad", x, 0, z, w, d, color,
      { emissive: 0.5, tags: ["checkpoint", "gate"],
        behaviour: { checkpointIndex: index, gateIndex: index,
                     label: "Gate " + index, orderRequired: true,
                     respawn: [x, 0, z] } }));
    var off = 3.4;
    [[dir === "x" ? x - off : x, dir === "x" ? z : z - off],
     [dir === "x" ? x + off : x, dir === "x" ? z : z + off]].forEach(function (p, i) {
      list.push(O("cylinder", "Gate " + index + " Post " + (i + 1), [p[0], 1.6, p[1]],
        [0.45, 3.2, 0.45], color, { emissive: 0.35, tags: ["gatePost"] }));
    });
    list.push(O("cube", "Gate " + index + " Bar", [x, 3.3, z],
      dir === "x" ? [7.4, 0.45, 0.45] : [0.45, 0.45, 7.4], color,
      { solid: false, emissive: 0.45, tags: ["gatePost"] }));
  }
  function env(sky, fog, timeOfDay) {
    return { timeOfDay: timeOfDay, fog: fog, bloomOn: true, bloom: 0.55,
             shadowQuality: "medium", preset: "medium", rain: false, grid: true,
             sky: sky };
  }
  function game(g) { g.name = g.title; g.project = g.world; return g; }

  /* ==========================================================
     1. SKY OBBY — rising parkour course over a void
     ========================================================== */
  function skyObby() {
    prefix = "sky-obby";
    var o = [];
    o.push(O("playerStart", "Player Start", [0, 0, 17], [1, 1, 1], "#3fae6a"));
    /* void floor: falling here = respawn at last checkpoint (tag: kill) */
    o.push(O("cube", "Sky Void", [0, 0.06, -14], [38, 0.12, 62], "#2b1055",
      { solid: false, emissive: 0.35, tags: ["kill", "void"],
        behaviour: { kill: true, onlyBelowY: 0.4 } }));

    /* main route: [x, top, z, w, d, colour] — steps up 0.8, gaps <= 2.6 */
    var route = [
      [0, 0.5, 16, 8, 6, "#38bdf8"],      // start island
      [0, 1.3, 11, 4, 4, "#f472b6"],
      [-4, 2.1, 8, 3.6, 3.6, "#fbbf24"],
      [-7.5, 2.9, 4.5, 3.6, 3.6, "#34d399"],
      [-4, 3.7, 1, 3.6, 3.6, "#60a5fa"],
      [0.5, 4.5, -1.5, 5.5, 5.5, "#a78bfa"],   // checkpoint 1
      [5, 5.3, -4.5, 3.2, 3.2, "#fb7185"],
      [8.5, 6.1, -8, 3.2, 3.2, "#f59e0b"],
      [5, 6.9, -11.5, 3, 3, "#2dd4bf"],
      [1, 7.7, -14, 3, 3, "#f472b6"],
      [-3, 8.5, -16.5, 5.5, 5.5, "#818cf8"],   // checkpoint 2
      [-7.5, 9.3, -19.5, 3, 3, "#34d399"],
      [-11, 10.1, -23, 1.8, 5, "#fbbf24"],     // narrow beam (along z)
      [-7.5, 10.9, -26.5, 2.8, 2.8, "#60a5fa"],
      [-3, 11.7, -29, 2.8, 2.8, "#fb7185"],
      [1.5, 12.5, -30.5, 5.5, 5.5, "#a78bfa"], // checkpoint 3
      [6, 13.3, -33.5, 2.6, 2.6, "#2dd4bf"],
      [10, 14.1, -36.5, 2.6, 2.6, "#f59e0b"],
      [6.5, 14.9, -39.5, 2.6, 2.6, "#f472b6"],
      [2.5, 15.7, -42, 2.6, 2.6, "#34d399"],
      [-2, 16.5, -45, 8, 8, "#facc15"]         // win island
    ];
    route.forEach(function (p, i) {
      o.push(plat(i === 0 ? "Start Island" : i === route.length - 1 ? "Win Island"
        : "Platform " + i, p[0], p[1], p[2], p[3], p[4], p[5],
        { tags: ["platform", "route"], behaviour: { routeIndex: i } }));
    });
    /* support pillars under the big islands (visual only) */
    [[0.5, 4.5, -1.5], [-3, 8.5, -16.5], [1.5, 12.5, -30.5], [-2, 16.5, -45]]
      .forEach(function (p, i) {
        o.push(O("cylinder", "Island Pillar " + (i + 1), [p[0], p[1] / 2, p[2]],
          [1.4, p[1], 1.4], "#e0e7ff", { solid: false, opacity: 0.85, tags: ["decor"] }));
      });
    checkpoint(o, 0, 0, 0.5, 16, "Start");
    checkpoint(o, 1, 0.5, 4.5, -1.5);
    checkpoint(o, 2, -3, 8.5, -16.5);
    checkpoint(o, 3, 1.5, 12.5, -30.5);
    /* win pad + trophy */
    o.push(pad("Win Pad", -2, 16.5, -45, 3, 3, "#f59e0b",
      { emissive: 0.7, tags: ["win"], behaviour: { win: true } }));
    o.push(O("cone", "Trophy Cone", [-2, 17.6, -47.5], [1.6, 2.2, 1.6], "#f59e0b",
      { solid: false, emissive: 0.5, tags: ["decor"] }));
    o.push(O("sphere", "Trophy Orb", [-2, 19.1, -47.5], [1.1, 1.1, 1.1], "#fde68a",
      { solid: false, emissive: 0.8, tags: ["decor"] }));
    o.push(O("pointLight", "Win Light", [-2, 19, -45], [1, 1, 1], "#ffd9a0",
      { lightColor: "#ffd9a0", tags: ["decor"] }));
    /* kill bricks: red strips to jump over (touch = respawn once wired) */
    [[8.5, 6.1, -8], [-11, 10.1, -23], [10, 14.1, -36.5], [-4, 3.7, 1], [6, 13.3, -33.5]]
      .forEach(function (p, i) {
        o.push(O("cube", "Kill Brick " + (i + 1), [p[0], p[1] + 0.18, p[2]],
          [i === 1 ? 1.8 : 2.2, 0.36, 0.7], "#dc2626",
          { emissive: 0.55, tags: ["kill"], behaviour: { kill: true } }));
      });
    /* coins along the route, ~1 above each platform top */
    [[0, 2.3, 11], [-4, 3.1, 8], [-7.5, 3.9, 4.5], [5, 6.3, -4.5], [5, 7.9, -11.5],
     [1, 8.7, -14], [-7.5, 10.3, -19.5], [-11, 11.1, -23], [-3, 12.7, -29],
     [6.5, 15.9, -39.5], [2.5, 16.7, -42], [-2, 17.5, -43.4]]
      .forEach(function (p, i) { o.push(coin("Coin " + (i + 1), p[0], p[1], p[2])); });
    /* clouds drifting beside the course (visual only) */
    [[-9, 3, 10], [9, 5, 2], [-12, 8, -12], [11, 10, -20], [-13, 13, -32],
     [12, 15, -42], [6, 18, -48], [-10, 17, -40]]
      .forEach(function (p, i) {
        o.push(O("sphere", "Cloud " + (i + 1), p, [4.5, 1.6, 2.8], "#ffffff",
          { solid: false, opacity: 0.92, castShadow: false, tags: ["decor"] }));
      });
    /* bonus side platform with a coin, reachable from checkpoint 2 */
    o.push(plat("Bonus Platform", -9.5, 8.5, -13.5, 2.6, 2.6, "#fde68a",
      { tags: ["platform", "bonus"] }));
    o.push(coin("Bonus Coin", -9.5, 9.5, -13.5));

    return game({
      id: "sky-obby", title: "Sky Obby",
      desc: "Jump across floating islands high above the void. Touch every green checkpoint, dodge the red kill bricks, and reach the golden win pad at the top.",
      category: "Obby", genre: "Parkour", ageLabel: "All ages",
      thumb: "thumbs/sky-obby.png", creator: "NexaPlay",
      published: true, builtin: true,
      objective: "Reach the golden win pad on the last island.",
      howToPlay: ["Use the joystick to move and JUMP to jump.",
        "Green pads are checkpoints — falling sends you back to the last one.",
        "Red bricks and the dark void below end your run back to a checkpoint.",
        "Collect coins on the way for your balance.",
        "Your fastest win is saved as your best time."],
      leaderboard: { metric: "bestTimeSec", label: "Fastest win", lowerIsBetter: true },
      rules: { mode: "obby", timeLimitSec: null, coinGoal: null,
               winCondition: "touchWinPad", respawnAtCheckpoint: true,
               fallToVoidRespawns: true, checkpoints: 4, allowFly: false },
      cameraHint: { pos: [17, 15, 34], target: [-1, 7, -16] },
      world: { projectName: "Sky Obby", terrainSeed: 11,
               env: env("#7dd3fc", 0.004, 10.5), objects: o }
    });
  }

  /* ==========================================================
     2. COIN RUSH — walled arena, 30 coins, 90-second goal
     ========================================================== */
  function coinRush() {
    prefix = "coin-rush";
    var o = [];
    o.push(O("playerStart", "Player Start", [0, 0, 13], [1, 1, 1], "#3fae6a"));
    o.push(pad("Start Pad", 0, 0, 13, 3, 3, "#22c55e",
      { emissive: 0.4, tags: ["checkpoint"],
        behaviour: { checkpointIndex: 0, label: "Start", respawn: [0, 0, 13] } }));
    /* arena floor + coloured zones (visual, ground stays y=0) */
    o.push(O("cube", "Arena Floor", [0, 0.03, 0], [32, 0.06, 32], "#fef3c7",
      { solid: false, tags: ["decor"] }));
    [[-8, -8, "#fde68a"], [8, -8, "#bfdbfe"], [-8, 8, "#fecdd3"], [8, 8, "#bbf7d0"]]
      .forEach(function (p, i) {
        o.push(O("cube", "Zone " + (i + 1), [p[0], 0.07, p[1]], [15, 0.04, 15], p[2],
          { solid: false, tags: ["decor"] }));
      });
    /* perimeter walls, top y=2 (too high to jump out) */
    o.push(O("cube", "Wall North", [0, 1, -16.5], [34, 2, 1], "#f59e0b", { tags: ["wall"] }));
    o.push(O("cube", "Wall South", [0, 1, 16.5], [34, 2, 1], "#f59e0b", { tags: ["wall"] }));
    o.push(O("cube", "Wall West", [-16.5, 1, 0], [1, 2, 34], "#fb923c", { tags: ["wall"] }));
    o.push(O("cube", "Wall East", [16.5, 1, 0], [1, 2, 34], "#fb923c", { tags: ["wall"] }));
    [[-16.5, -16.5], [16.5, -16.5], [-16.5, 16.5], [16.5, 16.5]].forEach(function (p, i) {
      o.push(O("sphere", "Corner Ball " + (i + 1), [p[0], 2.6, p[1]], [1.6, 1.6, 1.6],
        "#dc2626", { solid: false, tags: ["decor"] }));
    });
    /* central tower: steps spiral up to a top platform at y=5.6 */
    var tower = [
      [4.5, 0.8, 4.5], [4.5, 1.6, 0], [4.5, 2.4, -4.5], [0, 3.2, -4.5],
      [-4.5, 4.0, -4.5], [-4.5, 4.8, 0]
    ];
    tower.forEach(function (p, i) {
      o.push(plat("Tower Step " + (i + 1), p[0], p[1], p[2], 3.4, 3.4,
        ["#38bdf8", "#34d399", "#fbbf24", "#f472b6", "#a78bfa", "#fb7185"][i],
        { tags: ["platform", "route"], behaviour: { routeIndex: i } }));
    });
    o.push(O("cube", "Tower Top", [0, 2.8, 0], [5.6, 5.6, 5.6], "#818cf8",
      { tags: ["platform"], behaviour: { routeIndex: 6 } })); // top y=5.6
    o.push(pad("Tower Crown Pad", 0, 5.6, 0, 2.6, 2.6, "#f59e0b",
      { emissive: 0.6, tags: ["goal"], behaviour: { label: "Tower top" } }));
    o.push(O("pointLight", "Tower Light", [0, 8, 0], [1, 1, 1], "#ffd9a0",
      { lightColor: "#ffd9a0", tags: ["decor"] }));
    /* corner platforms (two heights, step between them) */
    [[-12, -12], [12, -12], [-12, 12], [12, 12]].forEach(function (p, i) {
      o.push(plat("Corner Platform " + (i + 1), p[0], 1.2, p[1], 5, 5,
        ["#34d399", "#38bdf8", "#f472b6", "#fbbf24"][i], { tags: ["platform"] }));
      o.push(plat("Corner Step " + (i + 1), p[0] * 0.72, 0.6, p[1] * 0.72, 3, 3,
        "#e7e5e4", { tags: ["platform"] }));
    });
    /* high ledges: trampoline is the fast way up; each is also climbable
       from its 1.2 corner platform, so all 30 coins work today */
    [[-12, -12], [12, -12], [-12, 12], [12, 12]].forEach(function (p, i) {
      o.push(plat("High Ledge " + (i + 1), p[0], 2.4, p[1] + (p[1] < 0 ? 4.6 : -4.6),
        4, 3, "#a78bfa", { tags: ["platform"] }));
    });
    /* trampolines */
    [[-12, -4.6], [12, -4.6], [-12, 4.6], [12, 4.6]].forEach(function (p, i) {
      o.push(O("cylinder", "Trampoline " + (i + 1), [p[0], 0.18, p[1]],
        [2.4, 0.36, 2.4], "#dc2626",
        { emissive: 0.35, tags: ["trampoline"],
          behaviour: { bounceVelocity: 13 } }));
    });
    /* crates + balls to weave around */
    [[-7, 3], [7, 6], [-6, -7], [8, -3]].forEach(function (p, i) {
      o.push(O("cube", "Crate " + (i + 1), [p[0], 0.55, p[1]], [1.1, 1.1, 1.1],
        "#a67c52", { rotY: i * 18, tags: ["obstacle"] }));
    });
    o.push(O("sphere", "Big Ball", [-9, 0.9, 0], [1.8, 1.8, 1.8], "#c2504a", { tags: ["obstacle"] }));
    o.push(O("sphere", "Big Ball 2", [9, 0.9, 1], [1.8, 1.8, 1.8], "#2563eb", { tags: ["obstacle"] }));

    /* 30 coins: ground ring, tower, corners, ledges, trampoline arcs */
    var coins = [];
    for (var i = 0; i < 10; i++) {
      var a = i / 10 * Math.PI * 2;
      coins.push([Math.round(Math.cos(a) * 11 * 10) / 10, 1.0,
                  Math.round(Math.sin(a) * 11 * 10) / 10]);
    }
    tower.forEach(function (p) { coins.push([p[0], p[1] + 1.0, p[2]]); }); // 6
    coins.push([0, 6.6, 0], [-1.6, 6.6, 1.6], [1.6, 6.6, -1.6]);            // tower top 3
    [[-12, -12], [12, -12], [-12, 12], [12, 12]].forEach(function (p) {
      coins.push([p[0], 2.2, p[1]]);                                        // corners 4
    });
    [[-12, -7.4], [12, -7.4], [-12, 7.4], [12, 7.4]].forEach(function (p) {
      coins.push([p[0], 3.4, p[1]]);                                        // ledges 4
    });
    [[-12, -4.6], [12, -4.6], [0, 13]].forEach(function (p) {
      coins.push([p[0], 3.4, p[1]]);                                        // bounce arcs 3
    });
    coins.forEach(function (p, i) { o.push(coin("Coin " + (i + 1), p[0], p[1], p[2])); });

    return game({
      id: "coin-rush", title: "Coin Rush",
      desc: "Thirty coins are scattered around the arena — on the ground, up the tower and above the trampolines. Grab 25 coins before the 90-second timer ends.",
      category: "Adventure", genre: "Arcade", ageLabel: "All ages",
      thumb: "thumbs/coin-rush.png", creator: "NexaPlay",
      published: true, builtin: true,
      objective: "Collect 25 of the 30 coins within 90 seconds.",
      howToPlay: ["Run with the joystick, JUMP to hop onto platforms.",
        "Climb the tower steps in the middle for the richest coins.",
        "Red trampolines bounce you up to the high ledges.",
        "Every coin adds 1 coin to your balance.",
        "Your best coin count in one play is saved."],
      leaderboard: { metric: "coins", label: "Most coins in one play", lowerIsBetter: false },
      rules: { mode: "coinRush", timeLimitSec: 90, coinGoal: 25, coinTotal: 30,
               winCondition: "coinGoalBeforeTime", respawnAtCheckpoint: false, allowFly: false },
      cameraHint: { pos: [18, 16, 24], target: [0, 1, 0] },
      world: { projectName: "Coin Rush", terrainSeed: 23,
               env: env("#bae6fd", 0.003, 11), objects: o }
    });
  }

  /* ==========================================================
     3. ISLAND SWIM & FLY — lagoon, towers, fly rings, far island
     ========================================================== */
  function islandSwimFly() {
    prefix = "island-swim-fly";
    var o = [];
    o.push(O("playerStart", "Player Start", [-6, 0, 12], [1, 1, 1], "#3fae6a"));
    /* main island: sand disc + grass disc, tops at y=0.5 so spawn works */
    o.push(O("cylinder", "Island Sand", [-8, 0, 2], [30, 1, 30], "#f2d492",
      { tags: ["ground"] }));                                    // top 0.5
    o.push(O("cylinder", "Island Grass", [-8, 0.26, 2], [23, 0.52, 23], "#58a447",
      { tags: ["ground"] }));                                    // top 0.52
    /* lagoon east of the island (water draws at fixed y=0.12) */
    o.push(O("water", "Lagoon", [14, 0.12, 4], [20, 1, 22], "#1f7fbf",
      { opacity: 0.65, tags: ["water", "swim"],
        behaviour: { swim: true, swimSpeed: 3.4, buoyancyY: 0.35 } }));
    o.push(O("cube", "Lagoon Sand Bed", [14, 0.02, 4], [21, 0.04, 23], "#e8cf9a",
      { solid: false, tags: ["decor"] }));
    /* plank bridge across the lagoon to the far island */
    for (var i = 0; i < 6; i++) {
      o.push(plat("Bridge Plank " + (i + 1), 5.5 + i * 3.1, 0.7, 12, 2.6, 2.2,
        "#a67c52", { tags: ["platform", "bridge"] }));
    }
    /* far island */
    o.push(O("cylinder", "Far Island Sand", [26, 0, 12], [13, 1, 13], "#f2d492",
      { tags: ["ground"] }));                                    // top 0.5
    o.push(O("house", "Beach House", [27, 0, 8], [0.9, 0.9, 0.9], "#c9ae84",
      { rotY: -20, tags: ["decor"] }));
    checkpoint(o, 0, -6, 0.52, 12, "Beach");
    checkpoint(o, 2, 24, 0.5, 14, "Far Island");
    o.push(pad("Explorer Win Pad", 26, 0.5, 15.5, 2.6, 2.6, "#f59e0b",
      { emissive: 0.6, tags: ["win"], behaviour: { win: true } }));

    /* Tower A (west): body top y=4.1, spiral steps + ladder rails */
    o.push(O("cube", "Tower A", [-16, 2.05, -6], [5, 4.1, 5], "#d6c7a8",
      { tags: ["platform", "tower"] }));
    o.push(O("cone", "Tower A Roof", [-16, 5.6, -6], [6.4, 3, 6.4], "#9c4a2f",
      { solid: false, tags: ["decor"] }));
    [[-12.2, 1.3, -6], [-12.2, 2.1, -9.4], [-16, 2.9, -10.2], [-19.8, 3.7, -9.4]]
      .forEach(function (p, i) {
        o.push(plat("Tower A Step " + (i + 1), p[0], p[1], p[2], 2.6, 2.6, "#b08968",
          { tags: ["platform", "ladder"], behaviour: { climb: true } }));
      });
    o.push(pad("Tower A Lookout Pad", -16, 4.1, -6, 2.2, 2.2, "#38bdf8",
      { emissive: 0.4, tags: ["goal"], behaviour: { label: "Tower A top" } }));

    /* Lighthouse Tower B (north): body top y=7, spiral steps all the way */
    o.push(O("cylinder", "Lighthouse", [2, 3.5, -14], [4.6, 7, 4.6], "#f8fafc",
      { tags: ["platform", "tower"] }));
    o.push(O("cylinder", "Lighthouse Stripe", [2, 5.2, -14], [4.75, 1.1, 4.75], "#dc2626",
      { solid: false, tags: ["decor"] }));
    o.push(O("cone", "Lighthouse Roof", [2, 8.4, -14], [5.6, 2.8, 5.6], "#334155",
      { solid: false, tags: ["decor"] }));
    o.push(O("pointLight", "Lighthouse Light", [2, 7.8, -14], [1, 1, 1], "#ffd9a0",
      { lightColor: "#ffd9a0", tags: ["decor"] }));
    var lhSteps = [[6.2, 1.3, -14], [6.2, 2.1, -10.2], [2, 2.9, -9.4], [-2.2, 3.7, -10.2],
                   [-2.2, 4.5, -14], [-2.2, 5.3, -17.8], [2, 6.1, -18.6], [6.2, 6.9, -17.8]];
    lhSteps.forEach(function (p, i) {
      o.push(plat("Lighthouse Step " + (i + 1), p[0], p[1], p[2], 2.6, 2.6, "#94a3b8",
        { tags: ["platform", "ladder"], behaviour: { climb: true } }));
    });
    checkpoint(o, 1, 2, 7, -14, "Lighthouse Top");

    /* fly rings: from the lighthouse top, over the lagoon, to far island.
       Touching one grants flight (tag) — today they are jump-through gates
       with a coin in the middle of the reachable ones. */
    var rings = [[8, 7.6, -10], [13, 7.2, -4], [17, 6.4, 3], [21, 5.4, 9], [24.5, 4.2, 13]];
    rings.forEach(function (p, i) {
      o.push(O("torus", "Fly Ring " + (i + 1), p, [3.6, 1, 1], "#f59e0b",
        { solid: false, emissive: 0.65, rotX: 90, rotY: 35, tags: ["flyRing"],
          behaviour: { flySeconds: 8, boost: [2.5, 1.2, 2.5] } }));
    });
    /* trampoline by the lagoon: bounce up toward ring 3 */
    o.push(O("cylinder", "Beach Trampoline", [10, 0.18, 3], [2.6, 0.36, 2.6], "#2563eb",
      { emissive: 0.35, tags: ["trampoline"], behaviour: { bounceVelocity: 14 } }));

    /* trees, rocks, campfire */
    [[-13, 8], [-3, -4], [-18, 3], [-6, -10], [28, 16], [-11, 13]].forEach(function (p, i) {
      o.push(O("tree", "Palm Tree " + (i + 1), [p[0], 0, p[1]], [1, 1.15, 1], "#2f8f4e",
        { tags: ["decor"] }));
    });
    [[-1, 7, 1.4], [8, -6, 1.1], [19, 12, 1.2]].forEach(function (p, i) {
      o.push(O("rock", "Rock " + (i + 1), [p[0], 0.35, p[1]], [p[2], 0.9, p[2]], "#8b8d90",
        { tags: ["decor"] }));
    });
    o.push(O("fire", "Campfire", [-9, 0.1, 9], [1, 1, 1], "#e07b39", { tags: ["decor"] }));

    /* coins: beach, lagoon swim line, towers, rings, far island */
    [[-6, 1.5, 8], [-10, 1.5, 2], [-2, 1.5, 12],
     [9, 1.0, 0], [13, 1.0, 4], [17, 1.0, 8],
     [-16, 5.1, -6], [-12.2, 3.1, -9.4],
     [2, 8.0, -12.4], [6.2, 7.9, -17.8],
     [13, 7.2, -4], [17, 6.4, 3], [21, 5.4, 9],
     [24, 1.5, 11], [26, 1.5, 15.5]]
      .forEach(function (p, i) { o.push(coin("Coin " + (i + 1), p[0], p[1], p[2])); });

    return game({
      id: "island-swim-fly", title: "Island Swim & Fly",
      desc: "Explore a sunny island, swim across the lagoon, climb the lighthouse, then fly through the golden rings to the far island and its beach house.",
      category: "Adventure", genre: "Exploration", ageLabel: "All ages",
      thumb: "thumbs/island-swim-fly.png", creator: "NexaPlay",
      published: true, builtin: true,
      objective: "Reach the golden Explorer pad on the far island.",
      howToPlay: ["Explore with the joystick and JUMP.",
        "Swim in the blue lagoon, or cross on the plank bridge.",
        "Climb the tower and lighthouse steps to the top.",
        "Golden rings give you flight — follow them to the far island.",
        "Your fastest trip to the Explorer pad is saved as your best time."],
      leaderboard: { metric: "bestTimeSec", label: "Fastest win", lowerIsBetter: true },
      rules: { mode: "explore", timeLimitSec: null, coinGoal: null,
               winCondition: "touchWinPad", respawnAtCheckpoint: true,
               swimEnabled: true, flyRings: 5, checkpoints: 3, allowFly: true },
      cameraHint: { pos: [2, 21, 44], target: [4, 1, -2] },
      world: { projectName: "Island Swim & Fly", terrainSeed: 37,
               env: env("#7dd3fc", 0.0035, 10), objects: o }
    });
  }


  /* ==========================================================
     4. LAVA TOWER — spiral climb over a lava lake, 150s timer
     Route: 22 platforms spiralling around the rock column,
     +0.72 height and 40 degrees per jump, checkpoints on
     platforms 5 / 11 / 17, win pad on the top island (y=18).
     The lava cube is the kill plane (onlyBelowY 0.75) and carries
     the risingLava data for the app.js hook described up top.
     ========================================================== */
  function lavaTower() {
    prefix = "lava-tower";
    var o = [];
    var LAVA = { startY: 0.3, endY: 17.4, delaySec: 10, riseSec: 140, killBelowOffset: 0.45 };
    o.push(O("playerStart", "Player Start", [0, 1, 21.5], [1, 1, 1], "#3fae6a"));
    /* dark rock plain under everything (visual) + lava lake */
    o.push(O("cube", "Rock Plain", [0, -0.03, 0], [92, 0.04, 92], "#292524",
      { solid: false, tags: ["decor"] }));
    o.push(O("cube", "Lava Lake", [0, 0.15, 0], [46, 0.3, 46], "#9a3412",
      { solid: false, emissive: 0.3, tags: ["kill", "lava", "void"],
        behaviour: { kill: true, onlyBelowY: 0.75, risingLava: LAVA } }));
    o.push(O("cube", "Lava Heart", [0, 0.32, 0], [36, 0.04, 36], "#c2410c",
      { solid: false, emissive: 0.35, tags: ["decor"] }));
    /* lava bubbles + half-sunk rocks (visual only, never solid) */
    [[-14, -9], [11, -15], [16, 7], [-17, 12], [7, 17], [-9, -18], [19, -4], [-20, -2]]
      .forEach(function (p, i) {
        o.push(O("sphere", "Lava Bubble " + (i + 1), [p[0], 0.35, p[1]],
          [2.2, 0.7, 2.2], "#fbbf24", { solid: false, emissive: 0.8, tags: ["decor"] }));
      });
    [[-12, 4, 3], [13, -8, 4], [-6, -15, 2.6], [15, 14, 3.2]].forEach(function (p, i) {
      o.push(O("cone", "Lava Rock " + (i + 1), [p[0], 0.7, p[1]], [p[2], 1.8, p[2]],
        "#44403c", { solid: false, tags: ["decor"] }));
    });
    /* volcanoes on the plain outside the lake */
    [[-33, -26, 15, 13], [34, -20, 11, 10], [-30, 24, 9, 8]].forEach(function (p, i) {
      o.push(O("cone", "Volcano " + (i + 1), [p[0], p[3] / 2 - 0.5, p[1]], [p[2], p[3], p[2]],
        "#57534e", { solid: false, tags: ["decor"] }));
      o.push(O("sphere", "Volcano Glow " + (i + 1), [p[0], p[3] - 0.4, p[1]],
        [2.6, 0.8, 2.6], "#f97316", { solid: false, emissive: 0.9, tags: ["decor"] }));
    });
    [[-21, -21], [21, -21], [-21, 21], [21, 21]].forEach(function (p, i) {
      o.push(O("fire", "Lava Fire " + (i + 1), [p[0], 0.1, p[1]], [1.4, 1.4, 1.4],
        "#e07b39", { tags: ["decor"] }));
    });
    o.push(O("pointLight", "Lava Light", [0, 9, 20], [1, 1, 1], "#fb923c",
      { lightColor: "#fb923c", tags: ["decor"] }));

    /* spawn island (top y=1, safely above the kill plane) + entry steps */
    o.push(plat("Spawn Island", 0, 1, 20, 8, 6, "#44403c", { tags: ["platform"] }));
    o.push(O("cylinder", "Spawn Pillar", [0, 0.4, 20], [3, 1.2, 3], "#57534e",
      { solid: false, tags: ["decor"] }));
    checkpoint(o, 0, 0, 1, 20, "Start");
    o.push(plat("Entry Step 1", 0, 1.35, 15.6, 3.4, 3.4, "#f97316",
      { tags: ["platform", "route"], behaviour: { routeIndex: -2 } }));
    o.push(plat("Entry Step 2", 0, 1.9, 11.9, 3.4, 3.4, "#fbbf24",
      { tags: ["platform", "route"], behaviour: { routeIndex: -1 } }));

    /* central rock column with glowing bands */
    o.push(O("cylinder", "Tower Column", [0, 8.75, 0], [7, 17.5, 7], "#78716c",
      { tags: ["tower"] }));                                     // top 17.5
    [4, 8, 12, 16].forEach(function (y, i) {
      o.push(O("cylinder", "Column Band " + (i + 1), [0, y, 0], [7.3, 0.55, 7.3],
        "#f97316", { solid: false, emissive: 0.65, tags: ["decor"] }));
    });

    /* spiral route */
    var palette = ["#f97316", "#fbbf24", "#fb7185", "#a78bfa", "#38bdf8", "#34d399"];
    var route = [];
    for (var i = 0; i < 22; i++) {
      var a = i * 40 * Math.PI / 180;
      route.push([Math.round(Math.sin(a) * 6.8 * 100) / 100,
                  Math.round((2.2 + i * 0.72) * 100) / 100,
                  Math.round(Math.cos(a) * 6.8 * 100) / 100]);
    }
    route.forEach(function (p, i) {
      o.push(plat("Tower Platform " + (i + 1), p[0], p[1], p[2], 3.2, 3.2,
        palette[i % palette.length],
        { tags: ["platform", "route"], behaviour: { routeIndex: i } }));
    });
    checkpoint(o, 1, route[5][0], route[5][1], route[5][2], "Checkpoint 1");
    checkpoint(o, 2, route[11][0], route[11][1], route[11][2], "Checkpoint 2");
    checkpoint(o, 3, route[17][0], route[17][1], route[17][2], "Checkpoint 3");
    /* kill strips to jump over, one per stretch between checkpoints */
    [8, 14, 20].forEach(function (ri, i) {
      var p = route[ri];
      o.push(O("cube", "Kill Strip " + (i + 1), [p[0], p[1] + 0.18, p[2]],
        [2.4, 0.36, 0.7], "#dc2626",
        { emissive: 0.55, tags: ["kill"], behaviour: { kill: true } }));
    });
    /* coins: entry, every second platform, top island */
    o.push(coin("Coin 1", 0, 2.35, 15.6));
    var coinN = 1;
    route.forEach(function (p, i) {
      if (i % 2 === 1) { coinN += 1; o.push(coin("Coin " + coinN, p[0], p[1] + 1, p[2])); }
    });
    o.push(coin("Coin " + (coinN + 1), -2.6, 19, 2.6));
    o.push(coin("Coin " + (coinN + 2), 2.6, 19, -2.6));

    /* top island + win pad + trophy */
    o.push(plat("Top Island", 0, 18, 0, 9, 9, "#facc15", { tags: ["platform"] }));
    o.push(pad("Win Pad", 0, 18, 0, 3, 3, "#f59e0b",
      { emissive: 0.7, tags: ["win"], behaviour: { win: true } }));
    o.push(O("cone", "Trophy Cone", [0, 19.1, -3.4], [1.6, 2.2, 1.6], "#f59e0b",
      { solid: false, emissive: 0.5, tags: ["decor"] }));
    o.push(O("sphere", "Trophy Orb", [0, 20.6, -3.4], [1.1, 1.1, 1.1], "#fde68a",
      { solid: false, emissive: 0.8, tags: ["decor"] }));
    o.push(O("pointLight", "Win Light", [0, 20, 0], [1, 1, 1], "#ffd9a0",
      { lightColor: "#ffd9a0", tags: ["decor"] }));
    [[-6, 20.5, -5], [6.5, 21.5, 4], [0, 22.5, -8]].forEach(function (p, i) {
      o.push(O("sphere", "Smoke Cloud " + (i + 1), p, [4.5, 1.7, 3], "#e7e5e4",
        { solid: false, opacity: 0.75, castShadow: false, tags: ["decor"] }));
    });

    return game({
      id: "lava-tower", title: "Lava Tower",
      desc: "Climb the spiral platforms around the rock tower above a lake of lava. Touch every green checkpoint, jump the red kill strips, and reach the golden pad at the top before the timer ends.",
      category: "Obby", genre: "Survival", ageLabel: "All ages",
      thumb: "thumbs/lava-tower.png", creator: "NexaPlay",
      published: true, builtin: true,
      objective: "Climb to the golden win pad at the top of the tower before the 150-second timer ends.",
      howToPlay: ["Use the joystick to move and JUMP to jump from platform to platform.",
        "Green pads are checkpoints — falling in the lava sends you back to the last one.",
        "Red strips on platforms end your run back to a checkpoint — jump over them.",
        "Keep climbing: the 150-second timer is your race to the top.",
        "Your fastest win is saved as your best time."],
      leaderboard: { metric: "bestTimeSec", label: "Fastest win", lowerIsBetter: true },
      rules: { mode: "lavaTower", timeLimitSec: 150, coinGoal: null,
               winCondition: "touchWinPad", respawnAtCheckpoint: true,
               fallToVoidRespawns: true, checkpoints: 4, allowFly: false,
               risingLava: LAVA },
      cameraHint: { pos: [26, 16, 34], target: [0, 8, 0] },
      world: { projectName: "Lava Tower", terrainSeed: 41,
               env: env("#f2a56b", 0.004, 17.8), objects: o }
    });
  }

  /* ==========================================================
     5. RACING SPRINT — walled S-track, 6 gates in order, 60s
     Corridor is 7 wide everywhere; divider blocks force the
     route A (north) -> top turn -> B (south) -> bottom turn ->
     C (north) -> finish, so gates are met in order by geometry
     today and by gateIndex data once the app.js hook lands.
     ========================================================== */
  function racingSprint() {
    prefix = "racing-sprint";
    var o = [];
    o.push(O("playerStart", "Player Start", [-12, 0, 15], [1, 1, 1], "#3fae6a"));
    /* grass + asphalt slabs (visual; floor stays y=0) */
    o.push(O("cube", "Grass", [0, -0.02, 0], [48, 0.04, 54], "#58a447",
      { solid: false, tags: ["decor"] }));
    function slab(name, x, z, w, d) {
      o.push(O("cube", name, [x, 0.03, z], [w, 0.06, d], "#3f4756",
        { solid: false, tags: ["track"] }));
    }
    slab("Track A", -12, 0, 7, 36);
    slab("Track Top Turn", -6, -14, 19, 7);
    slab("Track B", 0, -2, 7, 32);
    slab("Track Bottom Turn", 6, 10, 19, 7);
    slab("Track C", 12, -2.25, 7, 31.5);
    /* centre dashes */
    [[-12, 11], [-12, 3], [-12, -3], [-12, -11], [-9, -14], [-3, -14],
     [0, -11], [0, -6], [0, 7], [3, 10], [9, 10], [12, 7], [12, -5.5]]
      .forEach(function (p, i) {
        o.push(pad("Dash " + (i + 1), p[0], 0.06, p[1], 0.5, 1.8, "#f8fafc",
          { tags: ["decor"] }));
      });
    /* walls: outer rectangle + two divider blocks (top y=2.2) */
    function wall(name, x, z, w, d, color) {
      o.push(O("cube", name, [x, 1.1, z], [w, 2.2, d], color, { tags: ["wall"] }));
    }
    wall("Wall West", -16, 0, 1, 37, "#dc2626");
    wall("Wall East", 16, -2, 1, 33, "#dc2626");
    wall("Wall North", 0, -18, 33, 1, "#f8fafc");
    wall("Wall South Start", -9.75, 18, 12.5, 1, "#f8fafc");
    wall("Wall South Turn", 6.25, 14, 19.5, 1, "#f8fafc");
    wall("Divider Block 1", -6, 3.75, 5, 28.5, "#e7e5e4");
    wall("Divider Block 2", 6, -5.75, 5, 24.5, "#e7e5e4");
    o.push(pad("Divider 1 Stripe", -6, 2.2, 3.75, 1.6, 28.5, "#fb923c", { tags: ["decor"] }));
    o.push(pad("Divider 2 Stripe", 6, 2.2, -5.75, 1.6, 24.5, "#38bdf8", { tags: ["decor"] }));
    /* tyre stacks + trees outside the walls */
    [[-6, -8], [-6, 14], [6, -15], [6, 4]].forEach(function (p, i) {
      o.push(O("cylinder", "Tyre Stack " + (i + 1), [p[0], 2.55, p[1]], [1.5, 0.7, 1.5],
        "#1f2937", { tags: ["decor"] }));
      o.push(O("cylinder", "Tyre Stack Top " + (i + 1), [p[0], 3.15, p[1]], [1.3, 0.5, 1.3],
        "#f8fafc", { tags: ["decor"] }));
    });
    [[-20, -10], [-20, 8], [20, -6], [20, 10], [-8, 23], [10, -23]].forEach(function (p, i) {
      o.push(O("tree", "Tree " + (i + 1), [p[0], 0, p[1]], [1.15, 1.25, 1.15], "#2f8f4e",
        { tags: ["decor"] }));
    });
    /* corner cones */
    [[-14.6, -11.4], [2.4, -16.4], [-2.4, 12.4], [14.6, 7.6]].forEach(function (p, i) {
      o.push(O("cone", "Cone " + (i + 1), [p[0], 0.7, p[1]], [1.1, 1.4, 1.1], "#f97316",
        { emissive: 0.25, tags: ["obstacle"] }));
    });
    /* start pad + checkered lines */
    o.push(pad("Start Pad", -12, 0, 15, 3, 2.4, "#22c55e",
      { emissive: 0.4, tags: ["checkpoint"],
        behaviour: { checkpointIndex: 0, label: "Start", respawn: [-12, 0, 15] } }));
    function checkers(name, cx, z) {
      for (var i = 0; i < 7; i++) {
        o.push(pad(name + " " + (i + 1), cx - 3 + i, 0.06, z, 1, 1,
          i % 2 ? "#111827" : "#f8fafc", { tags: ["decor"] }));
      }
    }
    checkers("Start Line", -12, 13);
    checkers("Finish Line", 12, -13.8);
    /* 6 gates in order */
    gate(o, 1, -12, 6, "x", "#22c55e");
    gate(o, 2, -12, -6, "x", "#38bdf8");
    gate(o, 3, -6, -14, "z", "#a78bfa");
    gate(o, 4, 0, -2, "x", "#f472b6");
    gate(o, 5, 6, 10, "z", "#f59e0b");
    gate(o, 6, 12, -2, "x", "#dc2626");
    /* hurdles (jump or run around the gap) + one kill strip */
    [[-13.5, 0], [1.5, 4], [10.5, -9]].forEach(function (p, i) {
      o.push(O("cube", "Hurdle " + (i + 1), [p[0], 0.4, p[1]], [4, 0.8, 0.6],
        "#f59e0b", { tags: ["obstacle"] }));
      o.push(pad("Hurdle Stripe " + (i + 1), p[0], 0.8, p[1], 4, 0.6, "#111827",
        { tags: ["decor"] }));
    });
    o.push(O("cube", "Kill Strip", [12, 0.18, -12], [6.6, 0.36, 0.8], "#dc2626",
      { emissive: 0.55, tags: ["kill"], behaviour: { kill: true } }));
    /* coins on the racing line */
    [[-12, 10], [-10, 0], [-12, -9.5], [-9, -14], [-2, -10], [0, 1],
     [-1.5, 10], [6, 8.5], [12, 4], [13.5, -9]].forEach(function (p, i) {
      o.push(coin("Coin " + (i + 1), p[0], 1, p[1]));
    });
    /* finish pad + flag poles */
    o.push(pad("Finish Pad", 12, 0, -15.8, 5, 3, "#f59e0b",
      { emissive: 0.7, tags: ["win"],
        behaviour: { win: true, requiresGates: 6 } }));
    [[9.2, -15.8], [14.8, -15.8]].forEach(function (p, i) {
      o.push(O("cylinder", "Finish Pole " + (i + 1), [p[0], 2, p[1]], [0.35, 4, 0.35],
        "#334155", { tags: ["decor"] }));
      o.push(O("sphere", "Finish Ball " + (i + 1), [p[0], 4.3, p[1]], [0.9, 0.9, 0.9],
        "#facc15", { solid: false, emissive: 0.7, tags: ["decor"] }));
    });
    o.push(O("pointLight", "Finish Light", [12, 5, -15.8], [1, 1, 1], "#ffd9a0",
      { lightColor: "#ffd9a0", tags: ["decor"] }));

    return game({
      id: "racing-sprint", title: "Racing Sprint",
      desc: "Sprint the walled S-track: north, hairpin, south, hairpin, then north to the finish. Pass all 6 coloured gates in order, jump the hurdles, and cross the checkered finish before the timer ends.",
      category: "Racing", genre: "Racing", ageLabel: "All ages",
      thumb: "thumbs/racing-sprint.png", creator: "NexaPlay",
      published: true, builtin: true,
      objective: "Pass all 6 gates in order and cross the finish pad before the 60-second timer ends.",
      howToPlay: ["Run with the joystick — full tilt is your sprint. JUMP hops hurdles.",
        "Pass the coloured gates in order: green, blue, purple, pink, orange, red.",
        "Each gate saves your respawn point if you touch the red kill strip.",
        "Cross the checkered finish pad before the 60-second timer ends.",
        "Your fastest finish is saved as your best time."],
      leaderboard: { metric: "bestTimeSec", label: "Fastest finish", lowerIsBetter: true },
      rules: { mode: "racing", timeLimitSec: 60, coinGoal: null,
               winCondition: "gatesThenWinPad", respawnAtCheckpoint: true,
               gates: 6, laps: 1, checkpoints: 7, allowFly: false },
      cameraHint: { pos: [20, 24, 26], target: [0, 0, -2] },
      world: { projectName: "Racing Sprint", terrainSeed: 53,
               env: env("#7dd3fc", 0.003, 10.5), objects: o }
    });
  }

  root.NEXA_GAMES = [skyObby(), coinRush(), islandSwimFly(), lavaTower(), racingSprint()];
  root.NEXA_GAME_FORMAT = { version: 2, objectFormat: "nexaplay-studio-v1",
    features: ["checkpoint", "kill", "win", "trampoline", "flyRing", "gate", "risingLava", "leaderboard"] };

  /* ==========================================================
     Badges (platform data). `condition.type` values the app can
     evaluate from stats it already tracks or will track in Play:
       wins            stats.wins            >= value
       coinsCollected  stats.coinsCollected  >= value (lifetime in worlds)
       gamesPlayed     stats.gamesPlayed     >= value (distinct games)
       checkpoints     stats.checkpoints     >= value (lifetime touched)
       trampolines     stats.trampolines     >= value (lifetime bounces)
       flyRings        stats.flyRings        >= value (lifetime rings)
       gameWin         stats.winsByGame[gameId] >= 1
       coinRushGoal    stats.coinRushGoalWins >= 1 (25 coins in 90s)
       worldsPublished stats.worldsPublished >= value
       roomsJoined     stats.roomsJoined     >= value
     NEXA_EVALUATE_BADGES(stats, ownedIds) -> [newlyEarnedBadgeIds]
     Pure function: no storage, no side effects. The app owns saving
     owned badge ids on the profile and showing the toast.
     ========================================================== */
  root.NEXA_BADGES = [
    { id: "first-win", title: "First Win", icon: "★",
      desc: "Win any game for the first time.",
      condition: { type: "wins", value: 1 } },
    { id: "sky-master", title: "Sky Master", icon: "☁",
      desc: "Reach the win pad in Sky Obby.",
      condition: { type: "gameWin", gameId: "sky-obby" } },
    { id: "coin-rush-pro", title: "Coin Rush Pro", icon: "◉",
      desc: "Collect 25 coins in Coin Rush before time runs out.",
      condition: { type: "coinRushGoal" } },
    { id: "island-explorer", title: "Island Explorer", icon: "⚑",
      desc: "Reach the Explorer pad in Island Swim & Fly.",
      condition: { type: "gameWin", gameId: "island-swim-fly" } },
    { id: "lava-survivor", title: "Lava Survivor", icon: "▲",
      desc: "Reach the top of Lava Tower before the timer ends.",
      condition: { type: "gameWin", gameId: "lava-tower" } },
    { id: "sprint-champion", title: "Sprint Champion", icon: "»",
      desc: "Pass all 6 gates and finish Racing Sprint.",
      condition: { type: "gameWin", gameId: "racing-sprint" } },
    { id: "play-them-all", title: "Play Them All", icon: "5",
      desc: "Play 5 different games.",
      condition: { type: "gamesPlayed", value: 5 } },
    { id: "champion", title: "Champion", icon: "♛",
      desc: "Win 5 games in total.",
      condition: { type: "wins", value: 5 } },
    { id: "coin-collector", title: "Coin Collector", icon: "◎",
      desc: "Collect 25 coins while playing worlds.",
      condition: { type: "coinsCollected", value: 25 } },
    { id: "coin-hoarder", title: "Coin Hoarder", icon: "⬢",
      desc: "Collect 100 coins while playing worlds.",
      condition: { type: "coinsCollected", value: 100 } },
    { id: "explorer", title: "Explorer", icon: "✦",
      desc: "Play 3 different games.",
      condition: { type: "gamesPlayed", value: 3 } },
    { id: "checkpoint-champ", title: "Checkpoint Champ", icon: "✔",
      desc: "Touch 10 checkpoints.",
      condition: { type: "checkpoints", value: 10 } },
    { id: "trampoline-star", title: "Trampoline Star", icon: "↑",
      desc: "Bounce on trampolines 10 times.",
      condition: { type: "trampolines", value: 10 } },
    { id: "ring-flyer", title: "Ring Flyer", icon: "◎",
      desc: "Fly through 5 golden rings.",
      condition: { type: "flyRings", value: 5 } },
    { id: "world-builder", title: "World Builder", icon: "■",
      desc: "Publish your first world from Studio.",
      condition: { type: "worldsPublished", value: 1 } },
    { id: "play-together", title: "Play Together", icon: "♥",
      desc: "Join a room with a friend's code.",
      condition: { type: "roomsJoined", value: 1 } }
  ];

  root.NEXA_EVALUATE_BADGES = function (stats, ownedIds) {
    stats = stats || {};
    var owned = {};
    (ownedIds || []).forEach(function (id) { owned[id] = true; });
    var earned = [];
    root.NEXA_BADGES.forEach(function (b) {
      if (owned[b.id]) return;
      var c = b.condition, ok = false;
      if (c.type === "gameWin") ok = !!((stats.winsByGame || {})[c.gameId] >= 1);
      else if (c.type === "coinRushGoal") ok = (stats.coinRushGoalWins || 0) >= 1;
      else ok = (stats[c.type] || 0) >= c.value;
      if (ok) earned.push(b.id);
    });
    return earned;
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = { NEXA_GAMES: root.NEXA_GAMES, NEXA_BADGES: root.NEXA_BADGES,
                       NEXA_EVALUATE_BADGES: root.NEXA_EVALUATE_BADGES,
                       NEXA_GAME_FORMAT: root.NEXA_GAME_FORMAT };
  }
})();
