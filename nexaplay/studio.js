"use strict";
/* Nexa Studio — clean-room original editor for NexaPlay (Babylon.js core).
   World format: legacy fields kept (projectName, terrainSeed, env, objects[]
   with id/type/name/pos/rot/scale/color/metallic/roughness/emissive/opacity/
   visible/castShadow/solid/script/light). New OPTIONAL fields: shape, material,
   anchored, tag, tagData, scriptBlock, groupId, groupName; state-level:
   terrainFlat, terrain{edits,paint}, game, avatar, animation; env.skyColor,
   env.fogOn, env.ambient, env.shadows. Old app ignores unknown fields and
   renders every part type used here except type:"sound" (skipped, harmless).
   v5 additions (all OPTIONAL / backward-compatible): scriptBlock.event
   ("touch" default | "timer" | "join"), scriptBlock.seconds, scriptBlock.repeat;
   publish postMessage gains a top-level `thumbnail` data URL and the project
   clone gains project.thumbnail (old app ignores both; see publishWorld). */

const $ = (s) => document.querySelector(s);
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
let _uid = 1;
const uid = () => "o" + Date.now().toString(36) + (_uid++).toString(36);
const clone = (o) => JSON.parse(JSON.stringify(o));
const rad = (d) => d * Math.PI / 180;
const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

/* ---------------- Terrain base height (legacy seed hills) ---------------- */
function terrainHeightFor(x, z, seed) {
  function hash(ix, iz) {
    let h = (ix * 374761393 + iz * 668265263 + seed * 1442695041) | 0;
    h = (h ^ (h >> 13)) | 0; h = Math.imul(h, 1274126177);
    return ((h ^ (h >> 16)) >>> 0) / 4294967295;
  }
  function noise(x, z) {
    const ix = Math.floor(x), iz = Math.floor(z);
    const fx = x - ix, fz = z - iz;
    const sx = fx * fx * (3 - 2 * fx), sz = fz * fz * (3 - 2 * fz);
    return lerp(lerp(hash(ix, iz), hash(ix + 1, iz), sx),
                lerp(hash(ix, iz + 1), hash(ix + 1, iz + 1), sx), sz) * 2 - 1;
  }
  const d = Math.sqrt(x * x + z * z);
  const wild = clamp((d - 13) / 34, 0, 1);
  let h = (noise(x * 0.045, z * 0.045) * 3.4 + noise(x * 0.14, z * 0.14) * 0.9) * wild;
  h += Math.max(0, d - 46) * 0.16;
  const px = x - 21, pz = z - 17;
  h -= 1.7 * Math.exp(-(px * px + pz * pz) / 90);
  return h;
}

/* ---------------- Types & materials ---------------- */
const TYPES = {
  cube:       { label:"Block",       glyph:"■", color:"#b8bcc4", scale:[2,1,2],    yOff:0.5,  solid:true },
  sphere:     { label:"Sphere",      glyph:"●", color:"#c96f4a", scale:[1.4,1.4,1.4], yOff:0.7, solid:true },
  cylinder:   { label:"Cylinder",    glyph:"▮", color:"#7d94a8", scale:[1.2,1.6,1.2], yOff:0.8, solid:true },
  plane:      { label:"Plane",       glyph:"▭", color:"#8a9a7b", scale:[4,0.1,4],  yOff:0.05, solid:false },
  cone:       { label:"Cone",        glyph:"▲", color:"#a85d68", scale:[1.4,1.8,1.4], yOff:0.9, solid:true },
  torus:      { label:"Ring",        glyph:"◎", color:"#5d7fa8", scale:[1.4,1.4,1.4], yOff:0.8, solid:false },
  tree:       { label:"Tree",        glyph:"♣", color:"#2f7d3a", scale:[1,1,1],    yOff:0,    solid:true },
  rock:       { label:"Rock",        glyph:"◆", color:"#8b8d90", scale:[1.4,1,1.2], yOff:0.45, solid:true },
  house:      { label:"House",       glyph:"⌂", color:"#c9ae84", scale:[1,1,1],    yOff:0,    solid:true },
  coin:       { label:"Coin",        glyph:"◉", color:"#f0b23e", scale:[1,1,1],    yOff:0.95, solid:false },
  trigger:    { label:"Trigger Zone",glyph:"▣", color:"#3fae6a", scale:[3,2.4,3],  yOff:1.2,  solid:false },
  pointLight: { label:"Point Light", glyph:"✦", color:"#ffd9a0", scale:[1,1,1],    yOff:2.4,  solid:false },
  spotLight:  { label:"Spot Light",  glyph:"▼", color:"#fff2cc", scale:[1,1,1],    yOff:4,    solid:false },
  camera:     { label:"Camera",      glyph:"▸", color:"#5d7fa8", scale:[1,1,1],    yOff:1.6,  solid:false },
  playerStart:{ label:"Spawn Point", glyph:"⚑", color:"#3fae6a", scale:[1,1,1],    yOff:0,    solid:false },
  water:      { label:"Water",       glyph:"≈", color:"#1f7fbf", scale:[8,0.3,6],  yOff:0.15, solid:false },
  fire:       { label:"Fire",        glyph:"♨", color:"#e07b39", scale:[1,1,1],    yOff:0.1,  solid:false },
  smoke:      { label:"Smoke",       glyph:"☁", color:"#9aa0ab", scale:[1,1,1],    yOff:0.1,  solid:false },
  sparks:     { label:"Sparks",      glyph:"✧", color:"#ffd97a", scale:[1,1,1],    yOff:0.6,  solid:false },
  sound:      { label:"Sound",       glyph:"♪", color:"#8b5cf6", scale:[1,1,1],    yOff:1.2,  solid:false },
};
const MATERIALS = {
  plastic:{ label:"Plastic", metallic:0.05, roughness:0.55, emissive:0 },
  wood:   { label:"Wood",    metallic:0.0,  roughness:0.9,  emissive:0 },
  metal:  { label:"Metal",   metallic:0.9,  roughness:0.32, emissive:0 },
  glass:  { label:"Glass",   metallic:0.1,  roughness:0.12, emissive:0, opacity:0.35 },
  neon:   { label:"Neon",    metallic:0.0,  roughness:0.4,  emissive:1.25 },
  stone:  { label:"Stone",   metallic:0.0,  roughness:1.0,  emissive:0 },
  rubber: { label:"Rubber",  metallic:0.0,  roughness:0.95, emissive:0 },
  ice:    { label:"Ice",     metallic:0.15, roughness:0.18, emissive:0.08, opacity:0.72 },
};
const NO_MATERIAL = ["pointLight","spotLight","camera","playerStart","trigger","fire","smoke","sparks","sound"];
const SWATCHES = ["#ffffff","#16161c","#dc2626","#f97316","#f0b23e","#16a34a","#0ea5e9","#2563eb","#7c3aed","#ec4899","#8a5a3b","#9ca3af"];
const SCRIPT_ACTIONS = [
  ["none","Nothing"], ["coins","Give coins"], ["message","Show message"],
  ["teleportSpawn","Teleport to spawn"], ["kill","Kill / respawn"],
  ["win","Win message"],
];
/* Script block events. Missing event = "touch" (every pre-v5 world). */
const SCRIPT_EVENTS = [
  ["touch","On touch (player steps on it)"],
  ["timer","On timer (every X seconds)"],
  ["join","On join (when game starts)"],
];

function newObjectData(type, name, pos, extra) {
  const t = TYPES[type] || TYPES.cube;
  const d = {
    id: uid(), type, name: name || t.label,
    pos: pos || [0, t.yOff, 0], rot: [0,0,0], scale: t.scale.slice(),
    color: t.color, metallic: type === "coin" ? 0.85 : 0.05,
    roughness: type === "coin" ? 0.3 : 0.6, emissive: type === "coin" ? 0.3 : 0,
    opacity: type === "water" ? 0.65 : 1,
    visible: true, castShadow: !["plane","water","trigger","coin","sound"].includes(type),
    solid: t.solid, script: "",
    light: { color:"#ffd9a0", intensity: type === "spotLight" ? 35 : 9, range:18, angle:50 },
    material: "plastic", anchored: true, tag: null, tagData: {},
    scriptBlock: { action:"none", value:5, text:"", event:"touch", seconds:5, repeat:true },
    groupId: null, groupName: null,
  };
  if (type === "coin") d.tag = "coin";
  if (type === "playerStart") d.tag = "spawn";
  if (type === "water") d.tag = "water";
  if (type === "sound") { d.tag = "sound"; d.tagData = { tone:660 }; }
  if (extra) Object.assign(d, extra);
  return d;
}
function normalizeObject(d) {
  const t = TYPES[d.type] || TYPES.cube;
  d.pos = d.pos || [0, t.yOff, 0]; d.rot = d.rot || [0,0,0]; d.scale = d.scale || t.scale.slice();
  d.color = d.color || t.color;
  if (d.metallic == null) d.metallic = 0.05;
  if (d.roughness == null) d.roughness = 0.6;
  if (d.emissive == null) d.emissive = 0;
  if (d.opacity == null) d.opacity = 1;
  if (d.visible == null) d.visible = true;
  if (d.castShadow == null) d.castShadow = true;
  if (d.solid == null) d.solid = t.solid;
  d.script = d.script || "";
  d.light = d.light || { color:"#ffd9a0", intensity:9, range:18, angle:50 };
  d.material = d.material || "plastic";
  if (d.anchored == null) d.anchored = true;
  if (!("tag" in d)) d.tag = d.type === "coin" ? "coin" : d.type === "playerStart" ? "spawn" : d.type === "water" ? "water" : null;
  d.tagData = d.tagData || {};
  d.scriptBlock = d.scriptBlock || { action:"none", value:5, text:"" };
  if (!d.scriptBlock.event) d.scriptBlock.event = "touch";
  if (d.scriptBlock.seconds == null) d.scriptBlock.seconds = 5;
  if (d.scriptBlock.repeat == null) d.scriptBlock.repeat = true;
  if (!("groupId" in d)) d.groupId = null;
  if (!("groupName" in d)) d.groupName = null;
  return d;
}
function defaultEnv() {
  return { timeOfDay:10.5, fog:0.0045, fogOn:true, skyColor:null, ambient:1, shadows:true,
    bloomOn:true, bloom:0.55, shadowQuality:"medium", preset:"medium", rain:false, grid:true };
}
function normalizeState(s) {
  s.projectName = s.projectName || "My World";
  if (s.terrainSeed == null) s.terrainSeed = 7;
  if (s.terrainFlat == null) s.terrainFlat = true;
  s.terrain = s.terrain || { edits:{}, paint:{} };
  s.terrain.edits = s.terrain.edits || {}; s.terrain.paint = s.terrain.paint || {};
  s.env = Object.assign(defaultEnv(), s.env || {});
  s.game = Object.assign({ description:"", maxPlayers:8, genre:"Adventure" }, s.game || {});
  s.avatar = Object.assign({ walkSpeed:7, jumpPower:8.6, health:100 }, s.avatar || {});
  s.animation = s.animation || { keyframes:[] };
  s.objects = (s.objects || []).map(normalizeObject);
  return s;
}
function starterState() {
  const objs = [];
  const add = (type, name, x, y, z, extra) => { const o = newObjectData(type, name, [x,y,z], extra); objs.push(o); return o; };
  add("playerStart","Spawn Point",0,0,9,{ rot:[0,180,0] });
  add("house","House",-8,0,-4,{ rot:[0,24,0] });
  add("tree","Tree",-13,0,3); add("tree","Tree 2",9,0,-9); add("tree","Tree 3",14,0,3); add("tree","Tree 4",-4,0,-12);
  add("cube","Crate",3.5,0.5,1,{ scale:[1,1,1], color:"#a67c52", rot:[0,18,0], material:"wood" });
  add("cube","Crate 2",4.6,1.45,0.2,{ scale:[1,1,1], color:"#96703f", rot:[0,-12,0], material:"wood" });
  add("sphere","Ball",-4,0.7,6,{ color:"#c2504a", material:"rubber" });
  add("cube","Platform",0,0.25,-5,{ scale:[5,0.5,5], color:"#5d7fa8" });
  add("coin","Coin",0,0.95,4); add("coin","Coin 2",0,1.45,-5); add("coin","Coin 3",3,0.95,-3);
  add("coin","Coin 4",-6,0.95,1); add("coin","Coin 5",12,0.95,10);
  add("fire","Campfire",7.5,0.1,8);
  return normalizeState({ projectName:"My First Game", terrainSeed:7, terrainFlat:true,
    env:defaultEnv(), objects:objs });
}

/* ---------------- Global state ---------------- */
let state = starterState();
let selectedId = null, selectedGroupId = null;
/* v5 multi-select: selectedIds holds every individually picked part;
   selectedId stays the primary (last tapped) for Properties/back-compat.
   A group selection (selectedGroupId) still wins over the set. */
const selectedIds = new Set();
let multiSelectMode = false;       // tap-to-add toggle (Explorer + viewport)
let mode = "move";                 // move | scale | rotate (step bar AND drag)
let dragMove = false;              // Drag toggle: one-finger drag transforms selection (orbit off)
let dragAxis = "free";             // free | x | z | y  (axis lock while dragging)
let snapSize = 0.5;                // 0.1 | 0.5 | 1 (move/scale snap; rotate maps to 5/15/30 deg)
let clipboardParts = null, pasteCount = 0;   // copy/paste (cloned part data)
let lastThumbnail = null;          // last captured publish thumbnail data URL
let openTabName = null;
let playing = false, serverTest = false;
const runtime = new Map();
const undoStack = [], redoStack = [];
const LS_KEY = "nexaengine-project-v1";
const collapsedGroups = new Set();
let groupPickMode = false; const groupPick = new Set();
let terrainTool = "off", brushSize = 4, paintColor = "#58a447";
/* Editor prefs (snap + brush) live outside the world so published format
   is untouched; restored on load. */
const PREFS_KEY = "nexastudio-editor-prefs-v1";
function saveEditorPrefs(){
  try { localStorage.setItem(PREFS_KEY, JSON.stringify({ snapSize, brushSize })); } catch(e){}
}
try {
  const prefs = JSON.parse(localStorage.getItem(PREFS_KEY) || "null");
  if (prefs){
    if ([0.1,0.5,1].includes(prefs.snapSize)) snapSize = prefs.snapSize;
    if (prefs.brushSize >= 1 && prefs.brushSize <= 16) brushSize = prefs.brushSize;
  }
} catch(e){}

/* ---------------- Output console ---------------- */
const outputLines = [];
function logMsg(kind, msg) {
  outputLines.push({ kind, msg:String(msg), t:new Date() });
  if (outputLines.length > 240) outputLines.shift();
  const box = $("#outputLog");
  if (box) {
    const div = document.createElement("div");
    div.className = "log-" + kind;
    div.textContent = "[" + outputLines[outputLines.length-1].t.toTimeString().slice(0,8) + "] " + msg;
    box.appendChild(div);
    while (box.children.length > 240) box.removeChild(box.firstChild);
    box.scrollTop = box.scrollHeight;
  }
}
const logInfo = m => logMsg("info", m), logOk = m => logMsg("ok", m);
const logWarn = m => logMsg("warn", m), logError = m => logMsg("error", m);
let toastTimer = null;
function studioToast(msg) {
  const t = $("#studioToast");
  t.textContent = msg; t.classList.remove("hidden");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.add("hidden"), 2600);
  logInfo(msg);
}
window.addEventListener("error", e => logError("Error: " + e.message));

/* ---------------- Babylon setup ---------------- */
const canvas = $("#renderCanvas");
const engine = new BABYLON.Engine(canvas, true, { preserveDrawingBuffer:true, stencil:true });
const scene = new BABYLON.Scene(engine);
scene.clearColor = new BABYLON.Color4(0.55,0.72,0.88,1);
scene.fogMode = BABYLON.Scene.FOGMODE_EXP2;
const camera = new BABYLON.ArcRotateCamera("editorCam", rad(138), rad(55), 24,
  new BABYLON.Vector3(0,1.2,0), scene);
camera.fov = 1.05;
camera.lowerRadiusLimit = 3; camera.upperRadiusLimit = 160;
camera.upperBetaLimit = rad(89);
camera.wheelDeltaPercentage = 0.01;
camera.panningSensibility = 90;
camera.attachControl(canvas, true);
camera.inputs.removeByType("ArcRotateCameraKeyboardMoveInput");
const hemi = new BABYLON.HemisphericLight("hemi", new BABYLON.Vector3(0,1,0), scene);
const sun = new BABYLON.DirectionalLight("sun", new BABYLON.Vector3(-0.5,-1,-0.35), scene);
sun.position = new BABYLON.Vector3(40,60,25);
sun.shadowMinZ = 1; sun.shadowMaxZ = 220;
let shadowGen = null;
const sunDisc = BABYLON.MeshBuilder.CreateSphere("sunDisc", { diameter:7, segments:16 }, scene);
sunDisc.material = new BABYLON.StandardMaterial("sunDiscMat", scene);
sunDisc.material.disableLighting = true;
sunDisc.isPickable = false;
function makeSpriteTexture() {
  const dt = new BABYLON.DynamicTexture("spriteTex", { width:64, height:64 }, scene, false);
  const ctx = dt.getContext();
  const g = ctx.createRadialGradient(32,32,2,32,32,30);
  g.addColorStop(0,"rgba(255,255,255,1)"); g.addColorStop(0.55,"rgba(255,255,255,0.55)");
  g.addColorStop(1,"rgba(255,255,255,0)");
  ctx.fillStyle = g; ctx.fillRect(0,0,64,64); dt.update();
  return dt;
}
const spriteTex = makeSpriteTexture();
const cloudGroup = new BABYLON.TransformNode("clouds", scene);
(function makeClouds(){
  const mat = new BABYLON.StandardMaterial("cloudMat", scene);
  mat.diffuseColor = new BABYLON.Color3(1,1,1);
  mat.emissiveColor = new BABYLON.Color3(0.55,0.57,0.6); mat.alpha = 0.82;
  let s = 12345; const rnd = () => (s = (s*16807) % 2147483647) / 2147483647;
  for (let i=0;i<9;i++){
    const cloud = new BABYLON.TransformNode("cloud"+i, scene);
    cloud.parent = cloudGroup;
    cloud.position.set((rnd()-0.5)*220, 42+rnd()*16, (rnd()-0.5)*220);
    const puffs = 3+Math.floor(rnd()*3);
    for (let p=0;p<puffs;p++){
      const m = BABYLON.MeshBuilder.CreateSphere("puff",{diameter:7+rnd()*8,segments:10},scene);
      m.parent = cloud; m.position.set(p*5-puffs*2.2, rnd()*1.6, (rnd()-0.5)*5);
      m.scaling.y = 0.42; m.material = mat; m.isPickable = false;
    }
  }
})();
let gridMesh = null;
function buildGrid() {
  if (gridMesh) gridMesh.dispose();
  const lines = [], colors = [], N = 32, step = 2;
  for (let i=-N;i<=N;i+=step){
    const c = i%10===0 ? new BABYLON.Color4(0.16,0.3,0.16,1) : new BABYLON.Color4(0.28,0.48,0.28,1);
    lines.push([new BABYLON.Vector3(i,0,-N), new BABYLON.Vector3(i,0,N)]);
    lines.push([new BABYLON.Vector3(-N,0,i), new BABYLON.Vector3(N,0,i)]);
    colors.push([c,c],[c,c]);
  }
  gridMesh = BABYLON.MeshBuilder.CreateLineSystem("grid",{lines,colors},scene);
  gridMesh.position.y = 0.06; gridMesh.isPickable = false;
  gridMesh.setEnabled(state.env.grid && !playing);
}
const selBox = BABYLON.MeshBuilder.CreateBox("selBox",{size:1},scene);
selBox.material = new BABYLON.StandardMaterial("selBoxMat",scene);
selBox.material.wireframe = true;
selBox.material.emissiveColor = new BABYLON.Color3(0.62,0.32,1);
selBox.material.disableLighting = true;
selBox.isPickable = false; selBox.setEnabled(false);
/* translucent fill + ground ring so the selection is obvious on a small phone screen */
const selFill = BABYLON.MeshBuilder.CreateBox("selFill",{size:1},scene);
selFill.material = new BABYLON.StandardMaterial("selFillMat",scene);
selFill.material.emissiveColor = new BABYLON.Color3(0.5,0.28,0.95);
selFill.material.disableLighting = true;
selFill.material.alpha = 0.14;
selFill.material.depthWrite = false;
selFill.isPickable = false; selFill.setEnabled(false);
const selRing = BABYLON.MeshBuilder.CreateTorus("selRing",
  { diameter:1, thickness:0.045, tessellation:40 }, scene);
selRing.rotation.x = Math.PI/2;
selRing.material = new BABYLON.StandardMaterial("selRingMat",scene);
selRing.material.emissiveColor = new BABYLON.Color3(0.62,0.32,1);
selRing.material.disableLighting = true;
selRing.isPickable = false; selRing.setEnabled(false);

/* ---------------- Terrain (flat/hills + brush edits + paint) ---------------- */
const EDIT_STEP = 2;
function editHeightAt(x, z) {
  const edits = state.terrain.edits;
  const gx = x/EDIT_STEP, gz = z/EDIT_STEP;
  const x0 = Math.floor(gx), z0 = Math.floor(gz), fx = gx-x0, fz = gz-z0;
  const g = (i,j) => edits[i+","+j] || 0;
  return lerp(lerp(g(x0,z0), g(x0+1,z0), fx), lerp(g(x0,z0+1), g(x0+1,z0+1), fx), fz);
}
function groundHeightAt(x, z) {
  const base = state.terrainFlat ? 0 : terrainHeightFor(x, z, state.terrainSeed);
  return base + editHeightAt(x, z);
}
function paintAt(x, z) {
  const key = Math.round(x/EDIT_STEP)+","+Math.round(z/EDIT_STEP);
  return state.terrain.paint[key] || null;
}
let terrainMesh = null;
function buildTerrain() {
  if (terrainMesh) { terrainMesh.dispose(); terrainMesh = null; }
  const size = 150, sub = 64;
  const ground = BABYLON.MeshBuilder.CreateGround("terrain",
    { width:size, height:size, subdivisions:sub, updatable:true }, scene);
  const pos = ground.getVerticesData(BABYLON.VertexBuffer.PositionKind);
  const colors = new Float32Array((pos.length/3)*4);
  const hexRgb = h => { const c = BABYLON.Color3.FromHexString(h); return [c.r,c.g,c.b]; };
  for (let i=0;i<pos.length;i+=3){
    const x = pos[i], z = pos[i+2], h = groundHeightAt(x,z);
    pos[i+1] = h;
    let c;
    const painted = paintAt(x,z);
    if (painted) c = hexRgb(painted);
    else if (!state.terrainFlat && h < -0.55 && Math.hypot(x-21,z-17) < 17) c = [0.76,0.68,0.5];
    else if (h < 2.4) c = ((Math.floor(x/4)+Math.floor(z/4))%2===0) ? [0.34,0.58,0.32] : [0.4,0.64,0.35];
    else if (h < 5.2) c = [0.48,0.47,0.46];
    else c = [0.92,0.94,0.96];
    const vi = (i/3)*4;
    colors[vi]=c[0]; colors[vi+1]=c[1]; colors[vi+2]=c[2]; colors[vi+3]=1;
  }
  ground.updateVerticesData(BABYLON.VertexBuffer.PositionKind, pos);
  ground.setVerticesData(BABYLON.VertexBuffer.ColorKind, colors);
  ground.createNormals(true);
  const mat = new BABYLON.StandardMaterial("terrainMat", scene);
  mat.diffuseColor = new BABYLON.Color3(1,1,1);
  mat.specularColor = new BABYLON.Color3(0.04,0.04,0.04);
  ground.material = mat; ground.receiveShadows = true; ground.isPickable = true;
  ground.metadata = { terrain:true };
  terrainMesh = ground;
}
function applyTerrainBrush(cx, cz) {
  if (terrainTool === "off") return;
  pushHistory();
  const r = brushSize, steps = Math.ceil(r/EDIT_STEP);
  const cgx = Math.round(cx/EDIT_STEP), cgz = Math.round(cz/EDIT_STEP);
  for (let i=cgx-steps;i<=cgx+steps;i++) for (let j=cgz-steps;j<=cgz+steps;j++){
    const wx = i*EDIT_STEP, wz = j*EDIT_STEP;
    const dist = Math.hypot(wx-cx, wz-cz);
    if (dist > r) continue;
    const fall = Math.cos(clamp(dist/r,0,1)*Math.PI/2);
    const key = i+","+j;
    if (terrainTool === "raise") state.terrain.edits[key] = (state.terrain.edits[key]||0) + 0.55*fall;
    else if (terrainTool === "lower") state.terrain.edits[key] = (state.terrain.edits[key]||0) - 0.55*fall;
    else if (terrainTool === "paint") state.terrain.paint[key] = paintColor;
    if (Math.abs(state.terrain.edits[key]||0) < 0.01) delete state.terrain.edits[key];
  }
  buildTerrain(); scheduleSave();
  logInfo("Terrain " + terrainTool + " at " + Math.round(cx) + "," + Math.round(cz));
}

/* ---------------- Object runtime ---------------- */
function pbrMat(name){ /* StandardMaterial for phone perf; metallic/roughness fields still stored in world data */
  const m = new BABYLON.StandardMaterial(name,scene); return m; }
function stdMat(name,hex,emissive){
  const m = new BABYLON.StandardMaterial(name,scene);
  m.diffuseColor = BABYLON.Color3.FromHexString(hex);
  if (emissive) m.emissiveColor = BABYLON.Color3.FromHexString(hex).scale(emissive);
  m.specularColor = new BABYLON.Color3(0.08,0.08,0.08);
  return m;
}
function makeParticles(kind, root){
  const count = kind==="smoke"?180:kind==="fire"?260:200;
  const ps = new BABYLON.ParticleSystem(kind+"PS",count,scene);
  ps.particleTexture = spriteTex; ps.emitter = root;
  ps.minEmitBox = new BABYLON.Vector3(-0.28,0,-0.28);
  ps.maxEmitBox = new BABYLON.Vector3(0.28,0.1,0.28);
  if (kind==="fire"){
    ps.color1=new BABYLON.Color4(1,0.72,0.25,0.95); ps.color2=new BABYLON.Color4(0.92,0.32,0.08,0.9);
    ps.colorDead=new BABYLON.Color4(0.25,0.08,0.04,0); ps.minSize=0.35; ps.maxSize=0.85;
    ps.minLifeTime=0.35; ps.maxLifeTime=0.8; ps.emitRate=110;
    ps.direction1=new BABYLON.Vector3(-0.25,2.2,-0.25); ps.direction2=new BABYLON.Vector3(0.25,3.4,0.25);
    ps.minEmitPower=0.7; ps.maxEmitPower=1.3; ps.blendMode=BABYLON.ParticleSystem.BLENDMODE_ADD;
  } else if (kind==="smoke"){
    ps.color1=new BABYLON.Color4(0.55,0.56,0.6,0.32); ps.color2=new BABYLON.Color4(0.72,0.73,0.76,0.22);
    ps.colorDead=new BABYLON.Color4(0.8,0.8,0.82,0); ps.minSize=0.7; ps.maxSize=1.7;
    ps.minLifeTime=1.6; ps.maxLifeTime=3.2; ps.emitRate=36;
    ps.direction1=new BABYLON.Vector3(-0.3,1.4,-0.3); ps.direction2=new BABYLON.Vector3(0.55,2.1,0.3);
    ps.minEmitPower=0.6; ps.maxEmitPower=1.1;
  } else {
    ps.color1=new BABYLON.Color4(1,0.88,0.45,1); ps.color2=new BABYLON.Color4(1,0.6,0.2,1);
    ps.colorDead=new BABYLON.Color4(0.6,0.25,0.05,0); ps.minSize=0.05; ps.maxSize=0.14;
    ps.minLifeTime=0.5; ps.maxLifeTime=1.3; ps.emitRate=80;
    ps.direction1=new BABYLON.Vector3(-1.6,2.4,-1.6); ps.direction2=new BABYLON.Vector3(1.6,4.2,1.6);
    ps.minEmitPower=0.8; ps.maxEmitPower=1.6; ps.gravity=new BABYLON.Vector3(0,-6.5,0);
    ps.blendMode=BABYLON.ParticleSystem.BLENDMODE_ADD;
  }
  ps.start(); return ps;
}
function wedgeMesh(name){
  /* unit wedge: slope rises from front (+Z bottom) to back (-Z top) */
  const p = [
    -0.5,0,0.5,  0.5,0,0.5,  0.5,0,-0.5,  -0.5,0,-0.5,      // bottom 0-3
    -0.5,1,-0.5, 0.5,1,-0.5,                                // top back 4-5
  ];
  const idx = [0,2,1, 0,3,2,  3,5,2, 3,4,5,  0,1,5, 0,5,4,  0,4,3,  1,2,5];
  const normals = [];
  BABYLON.VertexData.ComputeNormals(p, idx, normals);
  const vd = new BABYLON.VertexData();
  vd.positions = p; vd.indices = idx; vd.normals = normals;
  const mesh = new BABYLON.Mesh(name, scene);
  vd.applyToMesh(mesh);
  mesh.position.y = -0.5;
  const wrap = new BABYLON.TransformNode(name+"Wrap", scene);
  mesh.parent = wrap;
  return { wrap, mesh };
}
function createRuntime(data){
  const root = new BABYLON.TransformNode(data.id, scene);
  root.metadata = { id:data.id };
  const rt = { data, root, meshes:[], colorMats:[], markerMeshes:[], light:null, particles:null, waterTex:null };
  const main = pbrMat(data.id+"_mat");
  const addMesh = (mesh, mat, isColor, isMarker) => {
    mesh.parent = root;
    if (mat && mesh.material !== undefined) mesh.material = mat;
    if (mesh.receiveShadows !== undefined) mesh.receiveShadows = true;
    mesh.metadata = { id:data.id };
    if (mesh instanceof BABYLON.Mesh) rt.meshes.push(mesh);
    if (isColor && mat && !rt.colorMats.includes(mat)) rt.colorMats.push(mat);
    if (isMarker && mesh instanceof BABYLON.Mesh) rt.markerMeshes.push(mesh);
    return mesh;
  };
  const B = BABYLON.MeshBuilder;
  if (data.shape === "wedge"){
    const w = wedgeMesh("m");
    w.wrap.parent = root;
    w.mesh.material = main; w.mesh.receiveShadows = true;
    w.mesh.metadata = { id:data.id };
    rt.meshes.push(w.mesh); rt.colorMats.push(main);
    main.sideOrientation = BABYLON.Mesh.DOUBLESIDE;
  } else switch (data.type){
    case "cube": addMesh(B.CreateBox("m",{size:1},scene), main, true); break;
    case "sphere": addMesh(B.CreateSphere("m",{diameter:1,segments:22},scene), main, true); break;
    case "cylinder": addMesh(B.CreateCylinder("m",{diameter:1,height:1,tessellation:22},scene), main, true); break;
    case "plane": { const m = addMesh(B.CreateGround("m",{width:1,height:1},scene), main, true);
      main.sideOrientation = BABYLON.Mesh.DOUBLESIDE; break; }
    case "cone": addMesh(B.CreateCylinder("m",{diameterTop:0,diameterBottom:1,height:1,tessellation:22},scene), main, true); break;
    case "torus": addMesh(B.CreateTorus("m",{diameter:1.1,thickness:0.34,tessellation:26},scene), main, true); break;
    case "tree": {
      const trunk = addMesh(B.CreateCylinder("trunk",{diameterTop:0.26,diameterBottom:0.4,height:1.7,tessellation:10},scene),
        stdMat(data.id+"_trunk","#6b4a2f")); trunk.position.y = 0.85;
      const leaf2 = pbrMat(data.id+"_leaf2");
      for (const [x,y,z,d,mat] of [[0,2.6,0,2.3,main],[0.75,2.0,0.3,1.5,leaf2],[-0.7,2.1,-0.25,1.4,leaf2],[0.1,3.4,-0.2,1.5,main]]){
        const m = addMesh(B.CreateSphere("leaf",{diameter:d,segments:12},scene), mat, true);
        m.position.set(x,y,z); m.scaling.y = 0.88;
      } break; }
    case "rock": {
      const m = addMesh(B.CreateIcoSphere("m",{radius:0.62,subdivisions:1,flat:true},scene), main, true);
      const pos = m.getVerticesData(BABYLON.VertexBuffer.PositionKind);
      let s = 0; for (const ch of data.id) s += ch.charCodeAt(0);
      for (let i=0;i<pos.length;i+=3){
        const j = 0.82 + (((Math.sin(pos[i]*12.9+pos[i+1]*78.2+s)*43758.5)%1)+1)%1*0.36;
        pos[i]*=j; pos[i+1]*=j*0.85; pos[i+2]*=j;
      }
      m.updateVerticesData(BABYLON.VertexBuffer.PositionKind,pos); m.createNormals(true);
      break; }
    case "house": {
      const body = addMesh(B.CreateBox("body",{width:5,height:3,depth:4.2},scene), main, true); body.position.y=1.5;
      const roof = addMesh(B.CreateCylinder("roof",{diameterTop:0,diameterBottom:4.6,height:1.9,tessellation:4},scene),
        stdMat(data.id+"_roof","#7c4234"));
      roof.position.y=3.95; roof.rotation.y=Math.PI/4; roof.scaling.set(1.28,1,1.06);
      const door = addMesh(B.CreateBox("door",{width:0.95,height:1.9,depth:0.1},scene), stdMat(data.id+"_door","#5a4030"));
      door.position.set(-1.1,0.95,2.13);
      for (const wx of [1.2,-1.9]){
        const win = addMesh(B.CreateBox("win",{width:0.95,height:0.95,depth:0.08},scene), stdMat(data.id+"_win","#ffe2a8",0.55));
        win.position.set(wx,1.85,2.13);
      }
      const step = addMesh(B.CreateBox("step",{width:5.6,height:0.22,depth:4.8},scene), stdMat(data.id+"_step","#9a958c"));
      step.position.y=0.11; break; }
    case "coin": {
      const m = addMesh(B.CreateCylinder("m",{diameter:0.9,height:0.13,tessellation:26},scene), main, true);
      m.rotation.x = Math.PI/2;
      const inner = addMesh(B.CreateCylinder("inner",{diameter:0.62,height:0.16,tessellation:22},scene), main, true);
      inner.rotation.x = Math.PI/2; break; }
    case "trigger": {
      const m = addMesh(B.CreateBox("m",{size:1},scene), null, false, true);
      const tm = new BABYLON.StandardMaterial(data.id+"_trig",scene);
      tm.alpha = 0.16; tm.disableLighting = true; m.material = tm; m.receiveShadows = false;
      rt.colorMats.push(tm); break; }
    case "sound": {
      const m = addMesh(B.CreateSphere("marker",{diameter:0.5,segments:14},scene),
        stdMat(data.id+"_snd","#8b5cf6",0.9), false, true);
      m.receiveShadows = false;
      const ring = addMesh(B.CreateTorus("ring",{diameter:0.95,thickness:0.06,tessellation:24},scene),
        stdMat(data.id+"_ring","#8b5cf6",0.7), false, true);
      ring.rotation.x = Math.PI/2; ring.position.y = -0.45; ring.receiveShadows = false;
      break; }
    case "pointLight": case "spotLight": {
      const marker = addMesh(B.CreateSphere("marker",{diameter:0.34,segments:14},scene),
        stdMat(data.id+"_marker","#ffd9a0",1.4), false, true);
      marker.receiveShadows = false;
      if (data.type==="pointLight") rt.light = new BABYLON.PointLight(data.id+"_light",new BABYLON.Vector3(0,0,0),scene);
      else {
        rt.light = new BABYLON.SpotLight(data.id+"_light",new BABYLON.Vector3(0,0,0),
          new BABYLON.Vector3(0,-1,0.25),rad(50),2,scene);
        const cone = addMesh(B.CreateCylinder("cone",{diameterTop:0.12,diameterBottom:1.5,height:2.4,tessellation:18,cap:BABYLON.Mesh.NO_CAP},scene),
          null,false,true);
        const cm = new BABYLON.StandardMaterial(data.id+"_cone",scene);
        cm.diffuseColor=new BABYLON.Color3(1,0.92,0.7); cm.alpha=0.13;
        cm.disableLighting=true; cm.sideOrientation=BABYLON.Mesh.DOUBLESIDE;
        cone.material=cm; cone.position.y=-1.2; cone.receiveShadows=false;
      }
      rt.light.parent = root; break; }
    case "camera": {
      addMesh(B.CreateBox("body",{width:0.62,height:0.42,depth:0.85},scene), stdMat(data.id+"_cam","#3c414b"), false, true);
      const lens = addMesh(B.CreateCylinder("lens",{diameter:0.34,height:0.4,tessellation:16},scene),
        stdMat(data.id+"_lens","#5d7fa8",0.4), false, true);
      lens.rotation.x=Math.PI/2; lens.position.z=0.6; break; }
    case "playerStart": {
      const cap = addMesh(B.CreateCapsule("cap",{radius:0.36,height:1.75,tessellation:14},scene), null, false, true);
      const cm = new BABYLON.StandardMaterial(data.id+"_ps",scene);
      cm.diffuseColor=BABYLON.Color3.FromHexString("#3fae6a");
      cm.emissiveColor=BABYLON.Color3.FromHexString("#3fae6a").scale(0.35); cm.alpha=0.55;
      cap.material=cm; cap.position.y=0.9; cap.receiveShadows=false;
      const ring = addMesh(B.CreateTorus("ring",{diameter:1.5,thickness:0.07,tessellation:30},scene),
        stdMat(data.id+"_ring","#3fae6a",0.7), false, true);
      ring.rotation.x=Math.PI/2; ring.position.y=0.05; ring.receiveShadows=false;
      const arrow = addMesh(B.CreateCylinder("arrow",{diameterTop:0,diameterBottom:0.42,height:0.7,tessellation:14},scene),
        stdMat(data.id+"_arrow","#3fae6a",0.7), false, true);
      arrow.rotation.x=Math.PI/2; arrow.position.set(0,0.12,1.15); arrow.receiveShadows=false;
      break; }
    case "water": {
      const m = addMesh(B.CreateGround("m",{width:1,height:1,subdivisions:8},scene), main, true);
      m.receiveShadows=false; main.sideOrientation=BABYLON.Mesh.DOUBLESIDE;
      main.specularColor=new BABYLON.Color3(0.5,0.5,0.5); main.specularPower=80; break; }
    case "fire": case "smoke": case "sparks": {
      const base = addMesh(B.CreateCylinder("base",{diameter:0.85,height:0.22,tessellation:14},scene),
        stdMat(data.id+"_base", data.type==="smoke"?"#6a6e76":"#4c3a2c"), false, data.type!=="fire");
      base.position.y=0.08;
      rt.particles = makeParticles(data.type, root); break; }
    default: addMesh(B.CreateBox("m",{size:1},scene), main, true); break;
  }
  applyData(rt);
  return rt;
}
function applyData(rt){
  const d = rt.data;
  rt.root.position.set(d.pos[0],d.pos[1],d.pos[2]);
  rt.root.rotation.set(rad(d.rot[0]),rad(d.rot[1]),rad(d.rot[2]));
  rt.root.scaling.set(d.scale[0],d.scale[1],d.scale[2]);
  rt.root.setEnabled(d.visible);
  let col;
  try { col = BABYLON.Color3.FromHexString(d.color); } catch(e){ col = new BABYLON.Color3(0.7,0.7,0.7); }
  for (const m of rt.colorMats){
    if (m instanceof BABYLON.StandardMaterial && d.type!=="trigger"){
      m.diffuseColor = col;
      m.emissiveColor = col.scale(d.emissive);
      m.alpha = d.opacity;
      const spec = 0.08 + d.metallic*0.55;
      m.specularColor = new BABYLON.Color3(spec,spec,spec);
      m.specularPower = 8 + (1-d.roughness)*90;
    } else {
      m.diffuseColor = col;
      m.emissiveColor = col.scale(Math.max(0.4,d.emissive));
      if (d.type==="trigger") m.alpha = 0.16;
    }
  }
  for (const mesh of rt.meshes){
    const isMarker = rt.markerMeshes.includes(mesh);
    mesh.castShadow = d.castShadow && !isMarker && d.visible && state.env.shadows;
    if (shadowGen){
      if (mesh.castShadow) shadowGen.addShadowCaster(mesh);
      else shadowGen.removeShadowCaster(mesh);
    }
  }
  if (rt.light){
    try { rt.light.diffuse = BABYLON.Color3.FromHexString(d.light.color); } catch(e){}
    rt.light.intensity = d.light.intensity; rt.light.range = d.light.range;
    if (rt.light instanceof BABYLON.SpotLight) rt.light.angle = rad(d.light.angle);
    rt.light.setEnabled(d.visible);
  }
  if (rt.particles){ if (d.visible) rt.particles.start(); else rt.particles.stop(); }
}
function disposeRuntime(rt){
  if (rt.particles) rt.particles.dispose();
  if (rt.light) rt.light.dispose();
  for (const m of rt.meshes){ if (shadowGen) shadowGen.removeShadowCaster(m); m.dispose(false,true); }
  rt.root.dispose();
}
let rainPS = null;
function setRain(on){
  if (on && !rainPS){
    rainPS = new BABYLON.ParticleSystem("rainPS",2200,scene);
    rainPS.particleTexture = spriteTex;
    rainPS.emitter = new BABYLON.Vector3(0,26,0);
    rainPS.minEmitBox = new BABYLON.Vector3(-34,0,-34);
    rainPS.maxEmitBox = new BABYLON.Vector3(34,4,34);
    rainPS.color1=new BABYLON.Color4(0.75,0.85,1,0.55); rainPS.color2=new BABYLON.Color4(0.65,0.78,0.95,0.4);
    rainPS.colorDead=new BABYLON.Color4(0.7,0.8,0.95,0);
    rainPS.minSize=0.05; rainPS.maxSize=0.11; rainPS.minLifeTime=0.9; rainPS.maxLifeTime=1.25;
    rainPS.emitRate=1300;
    rainPS.direction1=new BABYLON.Vector3(-1.2,-26,0); rainPS.direction2=new BABYLON.Vector3(-0.6,-30,0.4);
    rainPS.minEmitPower=0.9; rainPS.maxEmitPower=1.1; rainPS.gravity=new BABYLON.Vector3(0,-9,0);
    rainPS.start();
  } else if (!on && rainPS){ rainPS.dispose(); rainPS=null; }
}

/* ---------------- Environment / lighting service ---------------- */
const SHADOW_SIZES = { low:512, medium:1024, high:2048, ultra:2048 };
function rebuildShadows(){
  if (shadowGen){ shadowGen.dispose(); shadowGen=null; }
  shadowGen = new BABYLON.ShadowGenerator(SHADOW_SIZES[state.env.shadowQuality]||1024, sun);
  shadowGen.usePoissonSampling = true; shadowGen.bias = 0.0006;
  sun.shadowEnabled = state.env.shadows;
  for (const rt of runtime.values()) applyData(rt);
}
function applyEnvironment(){
  const env = state.env, t = env.timeOfDay;
  const sunAngle = ((t-6)/12)*Math.PI, elev = Math.sin(sunAngle);
  const dayF = clamp(elev*1.6+0.25,0,1);
  const duskF = clamp(1-Math.abs(elev)*3.2,0,1)*(elev>-0.25?1:0);
  const sx = Math.cos(sunAngle)*90, sy = Math.max(elev,-0.35)*95+6, sz = 38;
  sun.position.set(sx,sy,sz);
  sun.direction = new BABYLON.Vector3(-sx,-sy,-sz).normalize();
  sun.intensity = lerp(0.14,2.05,dayF);
  sun.diffuse = BABYLON.Color3.Lerp(new BABYLON.Color3(1,0.55,0.32),
    new BABYLON.Color3(1,0.96,0.88), clamp(elev*2.2,0,1));
  if (elev < -0.08) sun.diffuse = new BABYLON.Color3(0.55,0.65,0.9);
  sun.shadowEnabled = env.shadows;
  hemi.intensity = lerp(0.16,0.55,dayF) * (env.ambient==null?1:env.ambient);
  hemi.diffuse = BABYLON.Color3.Lerp(new BABYLON.Color3(0.4,0.48,0.72), new BABYLON.Color3(0.85,0.92,1), dayF);
  hemi.groundColor = BABYLON.Color3.Lerp(new BABYLON.Color3(0.1,0.1,0.14), new BABYLON.Color3(0.42,0.46,0.36), dayF);
  let sky = BABYLON.Color3.Lerp(new BABYLON.Color3(0.05,0.07,0.16), new BABYLON.Color3(0.45,0.68,0.9), dayF);
  sky = BABYLON.Color3.Lerp(sky, new BABYLON.Color3(0.96,0.58,0.36), duskF*0.55);
  if (env.skyColor){ try { sky = BABYLON.Color3.FromHexString(env.skyColor); } catch(e){} }
  scene.clearColor = new BABYLON.Color4(sky.r,sky.g,sky.b,1);
  scene.fogColor = BABYLON.Color3.Lerp(sky, new BABYLON.Color3(1,1,1), 0.22);
  scene.fogDensity = env.fogOn ? env.fog : 0;
  sunDisc.position.set(sx*2.6, sy*2.6, sz*2.6);
  sunDisc.setEnabled(elev > -0.12);
  sunDisc.material.emissiveColor = BABYLON.Color3.Lerp(
    new BABYLON.Color3(1,0.5,0.25), new BABYLON.Color3(1,0.92,0.66), clamp(elev*2.4,0,1));
  setRain(env.rain);
  if (gridMesh) gridMesh.setEnabled(env.grid && !playing);
}
function applyPreset(name){
  state.env.preset = name;
  const scaling = { low:1.8, medium:1.3, high:1.0, ultra:0.8 }[name] || 1.3;
  engine.setHardwareScalingLevel(scaling/Math.min(window.devicePixelRatio||1,2));
  state.env.shadowQuality = name;
  rebuildShadows(); applyEnvironment();
}

/* ---------------- History / save ---------------- */
function serialize(){ return JSON.stringify(state); }
function pushHistory(){
  undoStack.push(serialize());
  if (undoStack.length>60) undoStack.shift();
  redoStack.length = 0; refreshUndoButtons();
}
function refreshUndoButtons(){
  $("#undoBtn").disabled = undoStack.length===0;
  $("#redoBtn").disabled = redoStack.length===0;
}
function restoreFrom(json){
  state = normalizeState(JSON.parse(json));
  if (!state.objects.some(o=>o.id===selectedId)) selectedId = null;
  for (const id of [...selectedIds])
    if (!state.objects.some(o=>o.id===id)) selectedIds.delete(id);
  if (selectedId && !selectedGroupId) selectedIds.add(selectedId);
  if (selectedGroupId && !state.objects.some(o=>o.groupId===selectedGroupId)) selectedGroupId = null;
  rebuildAll(); scheduleSave();
}
function undo(){ if(!undoStack.length)return; redoStack.push(serialize()); restoreFrom(undoStack.pop()); refreshUndoButtons(); logInfo("Undo"); }
function redo(){ if(!redoStack.length)return; undoStack.push(serialize()); restoreFrom(redoStack.pop()); refreshUndoButtons(); logInfo("Redo"); }
let saveTimer = null;
function scheduleSave(){
  $("#saveStatus").textContent = "Saving…";
  clearTimeout(saveTimer);
  saveTimer = setTimeout(()=>saveDraft(false), 350);
}
function saveDraft(announce){
  try {
    localStorage.setItem(LS_KEY, serialize());
    const t = new Date();
    $("#saveStatus").textContent = "Saved " + String(t.getHours()).padStart(2,"0")+":"+String(t.getMinutes()).padStart(2,"0");
    if (announce) studioToast("Draft saved on this device.");
  } catch(e){
    $("#saveStatus").textContent = "Save failed";
    logWarn("Autosave failed: " + e.message);
  }
}

/* ---------------- Scene rebuild / selection ---------------- */
function rebuildAll(){
  for (const rt of runtime.values()) disposeRuntime(rt);
  runtime.clear();
  buildTerrain(); buildGrid();
  for (const data of state.objects) runtime.set(data.id, createRuntime(data));
  $("#projectName").value = state.projectName;
  document.title = state.projectName + " — Nexa Studio";
  applyEnvironment(); refreshSelectionUI();
  if (openTabName) renderSheet(openTabName);
}
const getData = id => state.objects.find(o=>o.id===id);
const groupParts = gid => state.objects.filter(o=>o.groupId===gid);
function selectedParts(){
  if (selectedGroupId) return groupParts(selectedGroupId);
  const parts = [...selectedIds].map(getData).filter(Boolean);
  if (parts.length) return parts;
  const d = getData(selectedId);
  return d ? [d] : [];
}
function selectionLabel(parts){
  if (!parts.length) return "";
  if (selectedGroupId) return parts[0].groupName || "Group";
  if (parts.length > 1) return parts.length + " parts";
  return parts[0].name;
}
function select(id){
  selectedId = id; selectedGroupId = null;
  selectedIds.clear(); if (id) selectedIds.add(id);
  refreshSelectionUI();
  if (openTabName==="explorer" || openTabName==="edit") renderSheet(openTabName);
}
function selectGroup(gid){
  selectedGroupId = gid; selectedId = null; selectedIds.clear();
  refreshSelectionUI();
  if (openTabName==="explorer" || openTabName==="edit") renderSheet(openTabName);
}
/* Tap-to-add: toggles one part in/out of the multi-selection. Starting
   from a group selection keeps the whole group then toggles the part. */
function toggleSelect(id){
  if (!getData(id)) return;
  if (selectedGroupId){
    for (const p of groupParts(selectedGroupId)) selectedIds.add(p.id);
    selectedGroupId = null;
  }
  if (selectedIds.has(id)) selectedIds.delete(id); else selectedIds.add(id);
  selectedId = selectedIds.has(id) ? id : ([...selectedIds].pop() || null);
  refreshSelectionUI();
  if (openTabName==="explorer" || openTabName==="edit") renderSheet(openTabName);
}
function selectMany(ids){
  selectedGroupId = null;
  selectedIds.clear();
  for (const id of ids) if (getData(id)) selectedIds.add(id);
  selectedId = [...selectedIds].pop() || null;
  refreshSelectionUI();
  if (openTabName==="explorer" || openTabName==="edit") renderSheet(openTabName);
}
function setMultiSelectMode(on){
  multiSelectMode = !!on;
  const btn = $("#multiToggle");
  if (btn){
    btn.textContent = multiSelectMode ? "＋ Multi: On" : "＋ Multi: Off";
    btn.classList.toggle("on", multiSelectMode);
    btn.setAttribute("aria-pressed", multiSelectMode ? "true" : "false");
  }
  refreshSelectionUI();
}
function refreshSelectionUI(){
  const has = selectedParts().length>0 && !playing;
  if (!has && dragMove) setDragMove(false);
  /* keep the bar (Multi toggle) reachable while multi-select is armed */
  $("#modeBar").classList.toggle("hidden", !has && !(multiSelectMode && !playing));
  $("#stepBar").classList.toggle("hidden", !has);
  if (has) renderStepBar();
  updateViewportHint();
}
function updateViewportHint(){
  const hint = $("#viewportHint");
  if (!hint) return;
  if (dragMove) hint.textContent = "Drag: " + mode + " part · tap Drag: orbit";
  else if (multiSelectMode && !playing) hint.textContent = "Multi on: tap parts to add / remove";
  else if (selectedParts().length && !playing) hint.textContent = "Drag: orbit · tap ✋ Drag to " + mode + " part";
  else hint.textContent = "Drag: orbit · Pinch: zoom · Tap object: select";
}
function setMode(next){
  if (!["move","scale","rotate"].includes(next)) return;
  mode = next;
  document.querySelectorAll("#modeBar [data-mode]").forEach(b =>
    b.classList.toggle("active", b.dataset.mode === mode));
  renderStepBar(); updateDragReadout(); updateViewportHint();
}
function setSnapSize(v){
  if (![0.1,0.5,1].includes(v)) return;
  snapSize = v; saveEditorPrefs();
  document.querySelectorAll("[data-snap]").forEach(b =>
    b.classList.toggle("active", parseFloat(b.dataset.snap) === snapSize));
  updateDragReadout();
}
const rotateSnapDeg = ()=> snapSize === 0.1 ? 5 : snapSize === 1 ? 30 : 15;
function setDragMove(on){
  dragMove = !!on && !playing && selectedParts().length>0;
  const btn = $("#dragToggle");
  if (btn){
    btn.textContent = dragMove ? "✋ Drag: On" : "✋ Drag: Off";
    btn.classList.toggle("on", dragMove);
    btn.setAttribute("aria-pressed", dragMove ? "true" : "false");
  }
  const axisBar = $("#axisBar");
  if (axisBar) axisBar.classList.toggle("hidden", !dragMove);
  /* Camera must not orbit while a finger is moving the part. Detaching is the
     reliable switch; pinch-zoom also pauses until Drag is turned back off. */
  if (dragMove) camera.detachControl(canvas);
  else if (!playing) camera.attachControl(canvas, true);
  updateDragReadout();
  updateViewportHint();
}
function setDragAxis(axis){
  if (!["free","x","z","y"].includes(axis)) return;
  dragAxis = axis;
  document.querySelectorAll("#axisBar button").forEach(b =>
    b.classList.toggle("active", b.dataset.axis===axis));
  updateDragReadout();
}
function updateDragReadout(){
  const box = $("#dragReadout");
  if (!box) return;
  const parts = selectedParts();
  if (!dragMove || !parts.length || playing){ box.classList.add("hidden"); return; }
  const c = partsCenter(parts);
  const name = selectionLabel(parts);
  const lock = dragAxis==="free" ? "" : " · " + dragAxis.toUpperCase() + " only";
  let detail;
  if (mode === "scale"){
    const s = parts[0].scale;
    detail = "size " + s[0].toFixed(1) + "×" + s[1].toFixed(1) + "×" + s[2].toFixed(1) +
      (parts.length>1 ? " (first part)" : "");
  } else if (mode === "rotate"){
    const r = parts[0].rot;
    detail = "rot X " + Math.round(r[0]) + "° Y " + Math.round(r[1]) + "° Z " + Math.round(r[2]) + "°";
  } else {
    detail = "X " + c[0].toFixed(1) + "  Y " + c[1].toFixed(1) + "  Z " + c[2].toFixed(1);
  }
  box.textContent = name + " · " + mode + "  " + detail + lock + " · snap " + snapSize;
  box.classList.remove("hidden");
}
function focusParts(parts){
  if (!parts.length) return;
  const c = partsCenter(parts);
  camera.target.set(c[0], c[1]+0.6, c[2]);
  camera.radius = clamp(camera.radius, 8, 20);
}
function partsCenter(parts){
  const c = [0,0,0];
  for (const p of parts){ c[0]+=p.pos[0]; c[1]+=p.pos[1]; c[2]+=p.pos[2]; }
  return c.map(v=>v/parts.length);
}
function uniqueName(base){
  const names = new Set(state.objects.map(o=>o.name));
  if (!names.has(base)) return base;
  let i=2; while (names.has(base+" "+i)) i++;
  return base+" "+i;
}
function insertOrigin(){
  const t = camera.target;
  const x = Math.round(t.x*2)/2, z = Math.round(t.z*2)/2;
  return [x, groundHeightAt(x,z), z];
}
function addObject(type, extra){
  pushHistory();
  const [x,gy,z] = insertOrigin();
  const label = extra && extra.shape==="wedge" ? "Wedge" : TYPES[type].label;
  const data = newObjectData(type, uniqueName(label),
    [x, gy + TYPES[type].yOff, z], extra);
  if (type==="water") data.pos[1] = gy + 0.18;
  state.objects.push(data);
  runtime.set(data.id, createRuntime(data));
  select(data.id); scheduleSave();
  logOk("Inserted " + data.name);
  return data;
}
/* spec: [type,name,dx,dy,dz,sx,sy,sz,color,extra] dy = centre height above origin ground */
function specToData(spec, origin, groupId, groupName){
  const [type,name,dx,dy,dz,sx,sy,sz,color,extra] = spec;
  const d = newObjectData(type, name, [origin[0]+dx, origin[1]+dy, origin[2]+dz], extra||{});
  d.scale = [sx,sy,sz];
  if (color) d.color = color;
  d.groupId = groupId; d.groupName = groupName;
  return d;
}
function addModel(modelName, specs, origin){
  pushHistory();
  const gid = "g"+uid();
  const parts = specs.map(s => specToData(s, origin, gid, modelName));
  for (const d of parts){ state.objects.push(d); runtime.set(d.id, createRuntime(d)); }
  selectGroup(gid); scheduleSave();
  logOk("Inserted " + modelName + " (" + parts.length + " parts)");
  return gid;
}
/* Clone parts with fresh ids, offset by (dx,dz). Grouped sources keep a
   group (new id per source group); a lone part copied out of a group
   becomes ungrouped. Returns the new part data (not yet inserted). */
function clonePartsOffset(parts, dx, dz){
  const gidMap = new Map();
  const groupCounts = new Map();
  for (const p of parts) if (p.groupId) groupCounts.set(p.groupId, (groupCounts.get(p.groupId)||0)+1);
  const taken = new Set(state.objects.map(o=>o.name));
  return parts.map(src=>{
    const c = clone(src);
    c.id = uid();
    let nm = src.name+" copy", i = 2;
    while (taken.has(nm)) nm = src.name+" copy "+(i++);
    taken.add(nm); c.name = nm;
    c.pos = [clamp(src.pos[0]+dx,-70,70), src.pos[1], clamp(src.pos[2]+dz,-70,70)];
    if (src.groupId && groupCounts.get(src.groupId) > 1){
      if (!gidMap.has(src.groupId)) gidMap.set(src.groupId, "g"+uid());
      c.groupId = gidMap.get(src.groupId);
      c.groupName = (src.groupName||"Group")+" copy";
    } else { c.groupId = null; c.groupName = null; }
    return c;
  });
}
function insertClones(copies){
  for (const c of copies){ state.objects.push(c); runtime.set(c.id, createRuntime(c)); }
  const gids = [...new Set(copies.map(c=>c.groupId).filter(Boolean))];
  if (copies.length > 1 && gids.length === 1 && copies.every(c=>c.groupId===gids[0]))
    selectGroup(gids[0]);
  else selectMany(copies.map(c=>c.id));
}
function duplicateSelection(){
  const parts = selectedParts();
  if (!parts.length) return;
  pushHistory();
  const copies = clonePartsOffset(parts, 1.8, 1.8);
  insertClones(copies);
  scheduleSave(); logOk("Duplicated " + copies.length + " part(s)");
}
function copySelection(){
  const parts = selectedParts();
  if (!parts.length){ studioToast("Select a part first, then Copy."); return false; }
  clipboardParts = parts.map(p=>clone(p));
  pasteCount = 0;
  studioToast("Copied " + parts.length + " part(s). Tap Paste to place a copy.");
  if (openTabName==="explorer") renderSheet("explorer");
  return true;
}
function pasteSelection(){
  if (!clipboardParts || !clipboardParts.length){
    studioToast("Nothing copied yet. Select a part and tap Copy."); return false;
  }
  pushHistory();
  pasteCount++;
  const off = 1.8 * pasteCount;
  const copies = clonePartsOffset(clipboardParts, off, off);
  insertClones(copies);
  scheduleSave(); logOk("Pasted " + copies.length + " part(s)");
  return true;
}
/* Turn the current multi-selection into a named group (existing group
   system: groupId/groupName on each part). */
function groupSelection(){
  const parts = selectedParts();
  if (parts.length < 2){ studioToast("Select 2 or more parts first (Multi)."); return; }
  pushHistory();
  const gid = "g"+uid();
  const name = uniqueName("Group");
  for (const p of parts){ p.groupId = gid; p.groupName = name; }
  selectGroup(gid); scheduleSave();
  studioToast("Grouped " + parts.length + " parts as " + name + ".");
}
function deleteSelection(){
  const parts = selectedParts();
  if (!parts.length) return;
  pushHistory();
  const ids = new Set(parts.map(p=>p.id));
  for (const p of parts){ const rt = runtime.get(p.id); if (rt){ disposeRuntime(rt); runtime.delete(p.id); } }
  state.objects = state.objects.filter(o=>!ids.has(o.id));
  selectedId = null; selectedGroupId = null; selectedIds.clear();
  refreshSelectionUI(); scheduleSave();
  if (openTabName) renderSheet(openTabName);
  logInfo("Deleted " + parts.length + " part(s)");
}
function ungroupSelection(){
  const parts = selectedGroupId ? groupParts(selectedGroupId) : [];
  if (!parts.length) return;
  pushHistory();
  for (const p of parts){ p.groupId = null; p.groupName = null; }
  selectMany(parts.map(p=>p.id));
  scheduleSave();
  if (openTabName) renderSheet(openTabName);
  logOk("Ungrouped " + parts.length + " parts");
}
function applyMaterialTo(parts, matName){
  const m = MATERIALS[matName]; if (!m) return;
  for (const d of parts){
    d.material = matName; d.metallic = m.metallic; d.roughness = m.roughness; d.emissive = m.emissive;
    if (m.opacity!=null) d.opacity = m.opacity;
    else if (d.opacity<1 && matName!=="glass" && matName!=="ice") d.opacity = 1;
    const rt = runtime.get(d.id); if (rt) applyData(rt);
  }
}

/* ---------------- Toolbox models (original, built from parts) ---------------- */
/* extra helpers */
const X = (o)=>o;
const TOOLBOX = [
  { id:"house", icon:"⌂", label:"House", desc:"Walls, roof, door", specs:()=>[
    ["cube","Floor",0,0.15,0,7,0.3,6,"#9a958c",{material:"stone"}],
    ["cube","Back Wall",0,1.8,-2.8,7,3.3,0.4,"#e8dcc4"],
    ["cube","Left Wall",-3.3,1.8,0,0.4,3.3,6,"#e8dcc4"],
    ["cube","Right Wall",3.3,1.8,0,0.4,3.3,6,"#e8dcc4"],
    ["cube","Front Wall L",-2.2,1.8,2.8,2.6,3.3,0.4,"#e8dcc4"],
    ["cube","Front Wall R",2.2,1.8,2.8,2.6,3.3,0.4,"#e8dcc4"],
    ["cube","Front Top",0,3.05,2.8,1.8,0.8,0.4,"#e8dcc4"],
    ["cube","Door",0,1.35,2.8,1.5,2.4,0.18,"#8a5a3b",{material:"wood",tag:"door"}],
    ["cube","Window L",-2.2,2.1,2.85,1.2,1.1,0.1,"#bfe3ff",{material:"glass",solid:false,opacity:0.4}],
    ["cube","Window R",2.2,2.1,2.85,1.2,1.1,0.1,"#bfe3ff",{material:"glass",solid:false,opacity:0.4}],
    ["cube","Roof L",-1.85,4.15,0,4.3,0.28,6.8,"#b04a38",{shape:"wedge",rot:[0,90,0]}],
    ["cube","Roof R",1.85,4.15,0,4.3,0.28,6.8,"#b04a38",{shape:"wedge",rot:[0,-90,0]}],
  ]},
  { id:"tree", icon:"♣", label:"Tree", desc:"Trunk + leaves", specs:()=>[
    ["cylinder","Trunk",0,1,0,0.55,2,0.55,"#6b4a2f",{material:"wood"}],
    ["sphere","Leaves",0,3.1,0,2.6,2.4,2.6,"#2f7d3a"],
    ["sphere","Leaves L",-0.9,2.4,0.3,1.6,1.5,1.6,"#359145"],
    ["sphere","Leaves R",0.9,2.5,-0.3,1.5,1.4,1.5,"#2a7034"],
  ]},
  { id:"car", icon:"▭", label:"Car", desc:"With driver seat", specs:()=>[
    ["cube","Car Body",0,0.75,0,2.1,0.75,4.2,"#2563eb",{material:"metal"}],
    ["cube","Car Cabin",0,1.45,-0.2,1.8,0.75,2,"#bfe3ff",{material:"glass",opacity:0.45}],
    ["cube","Driver Seat",0,1.15,0.4,0.9,0.35,0.9,"#16161c",{tag:"seat",solid:false}],
    ["cylinder","Wheel FL",-1.05,0.42,1.35,0.85,0.35,0.85,"#16161c",{rot:[0,0,90],material:"rubber"}],
    ["cylinder","Wheel FR",1.05,0.42,1.35,0.85,0.35,0.85,"#16161c",{rot:[0,0,90],material:"rubber"}],
    ["cylinder","Wheel BL",-1.05,0.42,-1.35,0.85,0.35,0.85,"#16161c",{rot:[0,0,90],material:"rubber"}],
    ["cylinder","Wheel BR",1.05,0.42,-1.35,0.85,0.35,0.85,"#16161c",{rot:[0,0,90],material:"rubber"}],
    ["cube","Headlight L",-0.65,0.85,2.12,0.45,0.3,0.08,"#fff2cc",{material:"neon",emissive:1,solid:false}],
    ["cube","Headlight R",0.65,0.85,2.12,0.45,0.3,0.08,"#fff2cc",{material:"neon",emissive:1,solid:false}],
  ]},
  { id:"chair", icon:"⌐", label:"Chair / Seat", desc:"Tap in Play to sit", specs:()=>[
    ["cube","Seat",0,0.85,0,1.15,0.22,1.15,"#8a5a3b",{material:"wood",tag:"seat"}],
    ["cube","Backrest",0,1.55,-0.52,1.15,1.25,0.18,"#8a5a3b",{material:"wood"}],
    ["cube","Leg FL",-0.45,0.4,0.45,0.16,0.8,0.16,"#6b4a2f",{material:"wood"}],
    ["cube","Leg FR",0.45,0.4,0.45,0.16,0.8,0.16,"#6b4a2f",{material:"wood"}],
    ["cube","Leg BL",-0.45,0.4,-0.45,0.16,0.8,0.16,"#6b4a2f",{material:"wood"}],
    ["cube","Leg BR",0.45,0.4,-0.45,0.16,0.8,0.16,"#6b4a2f",{material:"wood"}],
  ]},
  { id:"ladder", icon:"☰", label:"Ladder", desc:"Climb in Play", specs:()=>{
    const s = [
      ["cube","Ladder Rail L",-0.45,2.5,0,0.16,5,0.16,"#a67c52",{material:"wood",tag:"ladder",solid:false}],
      ["cube","Ladder Rail R",0.45,2.5,0,0.16,5,0.16,"#a67c52",{material:"wood",tag:"ladder",solid:false}],
    ];
    for (let i=0;i<6;i++) s.push(["cylinder","Rung "+(i+1),0,0.55+i*0.8,0,0.13,0.95,0.13,"#c9a06a",{rot:[0,0,90],material:"wood",solid:false}]);
    s.push(["cube","Top Platform",0,5.05,-1.1,2.2,0.25,2.2,"#8a9a7b",{}]);
    return s;
  }},
  { id:"pool", icon:"≈", label:"Water Pool", desc:"Swim in Play", specs:()=>[
    ["cube","Pool Floor",0,0.12,0,8,0.24,6,"#7dd3fc",{material:"stone"}],
    ["cube","Pool Wall N",0,0.55,-3,8,1.1,0.4,"#e5e7eb",{material:"stone"}],
    ["cube","Pool Wall S",0,0.55,3,8,1.1,0.4,"#e5e7eb",{material:"stone"}],
    ["cube","Pool Wall W",-4,0.55,0,0.4,1.1,6,"#e5e7eb",{material:"stone"}],
    ["cube","Pool Wall E",4,0.55,0,0.4,1.1,6,"#e5e7eb",{material:"stone"}],
    ["water","Pool Water",0,0.78,0,7.4,0.3,5.4,"#1f7fbf",{tag:"water",opacity:0.65}],
  ]},
  { id:"coin", icon:"◉", label:"Coin", desc:"+1 coin on touch", specs:()=>[
    ["coin","Coin",0,0.95,0,1,1,1,"#f0b23e",{tag:"coin"}],
  ]},
  { id:"spawn", icon:"⚑", label:"Spawn Point", desc:"Players start here", specs:()=>[
    ["cube","Spawn Pad",0,0.12,0,2.4,0.24,2.4,"#3fae6a",{material:"neon",emissive:0.5}],
    ["playerStart","Spawn Point",0,0.24,0,1,1,1,"#3fae6a",{tag:"spawn"}],
  ]},
  { id:"checkpoint", icon:"⚐", label:"Checkpoint", desc:"Respawn here", specs:()=>[
    ["cube","Checkpoint Pad",0,0.14,0,2.6,0.28,2.6,"#f0b23e",{material:"neon",emissive:0.55,tag:"checkpoint"}],
    ["cylinder","Flag Pole",1,1.7,-1,0.12,3.2,0.12,"#9ca3af",{material:"metal",solid:false}],
    ["cube","Flag",1.55,3,-1,1.05,0.65,0.06,"#f0b23e",{solid:false}],
  ]},
  { id:"kill", icon:"✕", label:"Kill Brick", desc:"Touch = respawn", specs:()=>[
    ["cube","Kill Brick",0,0.3,0,3,0.6,3,"#dc2626",{material:"neon",emissive:0.9,tag:"kill"}],
  ]},
  { id:"trampoline", icon:"⇑", label:"Trampoline", desc:"Bounce high", specs:()=>[
    ["cube","Trampoline Base",0,0.25,0,3.2,0.5,3.2,"#2563eb",{}],
    ["cube","Trampoline Pad",0,0.62,0,2.7,0.28,2.7,"#16161c",{material:"rubber",tag:"trampoline",tagData:{power:16}}],
  ]},
  { id:"door", icon:"▯", label:"Door", desc:"Opens near player", specs:()=>[
    ["cube","Door Frame L",-1.05,1.5,0,0.35,3,0.45,"#6b4a2f",{material:"wood"}],
    ["cube","Door Frame R",1.05,1.5,0,0.35,3,0.45,"#6b4a2f",{material:"wood"}],
    ["cube","Door Frame Top",0,3.1,0,2.45,0.35,0.45,"#6b4a2f",{material:"wood"}],
    ["cube","Door",0,1.45,0,1.75,2.9,0.16,"#a67c52",{material:"wood",tag:"door"}],
    ["sphere","Door Knob",0.65,1.45,0.18,0.22,0.22,0.22,"#f0b23e",{material:"metal",solid:false}],
  ]},
  { id:"table", icon:"⊓", label:"Table", desc:"Wooden table", specs:()=>[
    ["cube","Table Top",0,1.05,0,2.6,0.18,1.5,"#a67c52",{material:"wood"}],
    ["cube","Table Leg 1",-1.15,0.5,0.6,0.16,1,0.16,"#6b4a2f",{material:"wood"}],
    ["cube","Table Leg 2",1.15,0.5,0.6,0.16,1,0.16,"#6b4a2f",{material:"wood"}],
    ["cube","Table Leg 3",-1.15,0.5,-0.6,0.16,1,0.16,"#6b4a2f",{material:"wood"}],
    ["cube","Table Leg 4",1.15,0.5,-0.6,0.16,1,0.16,"#6b4a2f",{material:"wood"}],
  ]},
  { id:"lamp", icon:"✦", label:"Lamp Post", desc:"Real light", specs:()=>[
    ["cylinder","Lamp Pole",0,1.9,0,0.18,3.8,0.18,"#374151",{material:"metal"}],
    ["sphere","Lamp Bulb",0,3.95,0,0.55,0.55,0.55,"#ffd9a0",{material:"neon",emissive:1.4,solid:false}],
    ["pointLight","Lamp Light",0,3.95,0,1,1,1,"#ffd9a0",{light:{color:"#ffd9a0",intensity:7,range:16,angle:50}}],
  ]},
];
function insertToolbox(id){
  const item = TOOLBOX.find(t=>t.id===id);
  if (!item) return;
  addModel(item.label, item.specs(), insertOrigin());
  closeSheet();
  studioToast(item.label + " inserted. Use Move steps or Edit tab.");
}

/* ---------------- Templates ---------------- */
function templateState(name, specs, envExtra, game){
  const objs = [];
  let curGroup = null;
  for (const s of specs){
    const groupName = s[10] || null;
    if (groupName && groupName !== (curGroup && curGroup.name)) curGroup = { name:groupName, id:"g"+uid() };
    const d = specToData(s.slice(0,10), [0,0,0], groupName?curGroup.id:null, groupName);
    objs.push(d);
  }
  return normalizeState({ projectName:name, terrainSeed:7, terrainFlat:true,
    env:Object.assign(defaultEnv(), envExtra||{}),
    game:game||{description:"",maxPlayers:8,genre:"Adventure"}, objects:objs });
}
const TEMPLATES = [
  { id:"obby", icon:"⇪", label:"Obby", desc:"Jump course + checkpoints", build:()=>{
    const s = [
      ["cube","Start Pad",0,0.25,14,7,0.5,7,"#3fae6a",{},"Course"],
      ["playerStart","Spawn Point",0,0.5,15,1,1,1,"#3fae6a",{tag:"spawn",rot:[0,180,0]},"Course"],
      ["cube","Sign Post",2.6,1.6,14,0.2,2.4,0.2,"#6b4a2f",{material:"wood"},"Course"],
      ["cube","Sign",2.6,2.6,14,2.2,1,0.12,"#f0b23e",{scriptBlock:{action:"message",value:0,text:"Jump across! Red = danger."}},"Course"],
    ];
    const cols = ["#2563eb","#7c3aed","#ec4899","#f97316","#0ea5e9","#16a34a","#dc2626","#f0b23e"];
    for (let i=0;i<8;i++){
      const z = 8 - i*4.2, x = (i%2===0?-1:1)*(i%3), y = 0.8 + i*0.55;
      s.push(["cube","Platform "+(i+1),x,y,z,3.2,0.45,3.2,cols[i],{},"Course"]);
      if (i%2===0) s.push(["coin","Coin",x,y+1.1,z,1,1,1,"#f0b23e",{tag:"coin"},"Course"]);
    }
    s.push(["cube","Kill Floor",0,0.18,-8,16,0.36,26,"#dc2626",{material:"neon",emissive:0.7,tag:"kill"},"Course"]);
    s.push(["cube","Checkpoint Pad",1,3.35,-17.5,3.4,0.4,3.4,"#f0b23e",{material:"neon",emissive:0.55,tag:"checkpoint"},"Course"]);
    s.push(["cube","Trampoline Base",1,3.75,-21.5,3.2,0.5,3.2,"#2563eb",{},"Course"]);
    s.push(["cube","Trampoline Pad",1,4.12,-21.5,2.7,0.28,2.7,"#16161c",{material:"rubber",tag:"trampoline",tagData:{power:17}},"Course"]);
    s.push(["cube","Win Pad",1,6.4,-27,5,0.5,5,"#16a34a",{material:"neon",emissive:0.7,
      scriptBlock:{action:"win",value:0,text:"You finished the Obby!"}},"Course"]);
    s.push(["coin","Win Coin",1,7.7,-27,1.3,1.3,1.3,"#f0b23e",{tag:"coin"},"Course"]);
    return templateState("My Obby", s, {}, {description:"Jump across the platforms and reach the green win pad!",maxPlayers:8,genre:"Obby"});
  }},
  { id:"tycoon", icon:"▦", label:"Tycoon Base", desc:"Dropper + collector", build:()=>{
    const s = [
      ["cube","Baseplate",0,0.2,0,26,0.4,26,"#9ca3af",{material:"stone"},"Tycoon"],
      ["playerStart","Spawn Point",0,0.4,10,1,1,1,"#3fae6a",{tag:"spawn",rot:[0,180,0]},"Tycoon"],
      ["cube","Back Wall",0,2.2,-12.6,26,3.6,0.5,"#e8dcc4",{},"Tycoon"],
      ["cube","Left Wall",-12.6,2.2,0,0.5,3.6,26,"#e8dcc4",{},"Tycoon"],
      ["cube","Right Wall",12.6,2.2,0,0.5,3.6,26,"#e8dcc4",{},"Tycoon"],
      ["cube","Dropper",-7,4.6,-9,3,1.6,3,"#374151",{material:"metal"},"Tycoon"],
      ["cube","Dropper Pipe",-7,3.2,-9,1.2,1.4,1.2,"#6b7280",{material:"metal"},"Tycoon"],
      ["cube","Conveyor",-7,0.75,-3,2.4,0.5,10,"#16161c",{material:"rubber"},"Tycoon"],
      ["cube","Collector Pad",-7,0.65,3.4,3.4,0.5,3,"#16a34a",{material:"neon",emissive:0.6,
        scriptBlock:{action:"coins",value:10,text:""}},"Tycoon"],
      ["cube","Money Sign",-7,2.4,3.4,3,1.1,0.15,"#f0b23e",{scriptBlock:{action:"message",value:0,text:"Step on green to collect +10 coins!"}},"Tycoon"],
      ["cube","Shop Counter",6,1.1,-8,6,1.4,1.6,"#a67c52",{material:"wood"},"Tycoon"],
      ["coin","Coin",6,2.3,-8,1,1,1,"#f0b23e",{tag:"coin"},"Tycoon"],
      ["cube","Upgrade Pad 1",3,0.6,4,3,0.4,3,"#2563eb",{material:"neon",emissive:0.5,
        scriptBlock:{action:"message",value:0,text:"Upgrade pad — build your next machine here!"}},"Tycoon"],
      ["cube","Upgrade Pad 2",8,0.6,4,3,0.4,3,"#7c3aed",{material:"neon",emissive:0.5,
        scriptBlock:{action:"message",value:0,text:"Second upgrade pad — add a dropper from Toolbox."}},"Tycoon"],
    ];
    const house = TOOLBOX.find(t=>t.id==="house").specs();
    for (const h of house){ const c = h.slice(); c[2]+=7.5; c[4]+=9.5; c[10]="Tycoon House"; s.push(c); }
    return templateState("My Tycoon", s, {}, {description:"Collect coins from your dropper and grow your base!",maxPlayers:4,genre:"Tycoon"});
  }},
  { id:"racing", icon:"◎", label:"Racing Track", desc:"Oval track + car", build:()=>{
    const s = [
      ["cube","Start Pad",0,0.22,16,7,0.44,5,"#16161c",{material:"rubber"},"Track"],
      ["cube","Start Line",0,0.48,13.6,7,0.1,0.8,"#ffffff",{solid:false},"Track"],
      ["playerStart","Spawn Point",0,0.44,17.5,1,1,1,"#3fae6a",{tag:"spawn",rot:[0,180,0]},"Track"],
    ];
    const R = 17;
    for (let i=0;i<20;i++){
      const a = (i/20)*Math.PI*2;
      const x = Math.sin(a)*R, z = Math.cos(a)*R;
      const yaw = Math.atan2(Math.cos(a), -Math.sin(a))*180/Math.PI;
      s.push(["cube","Track "+(i+1),x,0.2,z,6.4,0.4,5.6, i%2?"#374151":"#2b2f36",
        {material:"rubber",rot:[0,yaw,0]},"Track"]);
      s.push(["cube","Barrier "+(i+1),Math.sin(a)*(R+3.6),0.75,Math.cos(a)*(R+3.6),0.5,1.1,5.4,
        i%2?"#dc2626":"#ffffff",{rot:[0,yaw,0]},"Track"]);
      if (i%5===2) s.push(["cube","Checkpoint Pad",x,0.5,z,5.6,0.22,1.4,"#f0b23e",
        {material:"neon",emissive:0.55,tag:"checkpoint",rot:[0,yaw,0]},"Track"]);
      if (i%4===0) s.push(["coin","Coin",x,1.35,z,1,1,1,"#f0b23e",{tag:"coin"},"Track"]);
    }
    const car = TOOLBOX.find(t=>t.id==="car").specs();
    for (const c of car){ const cc = c.slice(); cc[2]+=-1.6; cc[3]+=0.44; cc[4]+=15.5; cc[10]="Race Car"; s.push(cc); }
    const tree = TOOLBOX.find(t=>t.id==="tree").specs();
    for (const [tx,tz] of [[-24,10],[24,-8],[-22,-16],[0,0]]){
      for (const t of tree){ const tc=t.slice(); tc[2]+=tx; tc[4]+=tz; tc[10]="Tree"; s.push(tc); }
    }
    return templateState("My Racing Track", s, {}, {description:"Race around the oval track and hit every checkpoint!",maxPlayers:6,genre:"Racing"});
  }},
  { id:"house", icon:"⌂", label:"House", desc:"Home + garden + pool", build:()=>{
    const s = [
      ["cube","Garden Path",0,0.12,10,2.4,0.24,10,"#d6c7a8",{material:"stone"},"Garden"],
      ["playerStart","Spawn Point",0,0.24,14,1,1,1,"#3fae6a",{tag:"spawn",rot:[0,180,0]},"Garden"],
    ];
    const house = TOOLBOX.find(t=>t.id==="house").specs();
    for (const h of house){ const c=h.slice(); c[2]*=1.5; c[3]*=1.35; c[4]*=1.5; c[5]*=1.5; c[6]*=1.35; c[7]*=1.5; c[10]="House"; s.push(c); }
    const chair = TOOLBOX.find(t=>t.id==="chair").specs();
    for (const c of chair){ const cc=c.slice(); cc[2]+=-2.6; cc[3]+=0.4; cc[4]+=0.5; cc[10]="Chair"; s.push(cc); }
    const table = TOOLBOX.find(t=>t.id==="table").specs();
    for (const t of table){ const tc=t.slice(); tc[2]+=0.4; tc[3]+=0.4; tc[4]+=0.5; tc[10]="Table"; s.push(tc); }
    const pool = TOOLBOX.find(t=>t.id==="pool").specs();
    for (const p of pool){ const pc=p.slice(); pc[2]+=11; pc[4]+=6; pc[10]="Water Pool"; s.push(pc); }
    const tree = TOOLBOX.find(t=>t.id==="tree").specs();
    for (const [tx,tz] of [[-9,6],[9,-6],[-10,-7]]){
      for (const t of tree){ const tc=t.slice(); tc[2]+=tx; tc[4]+=tz; tc[10]="Tree"; s.push(tc); }
    }
    const lamp = TOOLBOX.find(t=>t.id==="lamp").specs();
    for (const l of lamp){ const lc=l.slice(); lc[2]+=2.4; lc[4]+=9; lc[10]="Lamp Post"; s.push(lc); }
    s.push(["coin","Coin",0,1.2,5,1,1,1,"#f0b23e",{tag:"coin"},"Garden"]);
    s.push(["coin","Coin 2",11,1.6,6,1,1,1,"#f0b23e",{tag:"coin"},"Garden"]);
    return templateState("My House", s, {timeOfDay:16.5}, {description:"A cosy house with garden and pool. Make it yours!",maxPlayers:8,genre:"Roleplay"});
  }},
];
function applyTemplate(id){
  const t = TEMPLATES.find(x=>x.id===id);
  if (!t) return;
  if (!confirm("Create a new world from the " + t.label + " template? Your current world will be replaced (Undo can bring it back).")) return;
  pushHistory();
  if (playing) stopPlay();
  state = t.build();
  selectedId = null; selectedGroupId = null; selectedIds.clear();
  rebuildAll(); scheduleSave(); closeSheet();
  camera.target.set(0,1.2,0); camera.radius = 27;
  studioToast(t.label + " template created. Tap Play to test it!");
  logOk("Template applied: " + t.label + " (" + state.objects.length + " parts)");
}

/* ---------------- Sheet UI ---------------- */
const TAB_TITLES = { home:"Home", model:"Model", explorer:"Explorer", edit:"Properties", test:"Test", view:"View — Lighting & Terrain" };
function openSheet(tab){
  if (openTabName === tab){ closeSheet(); return; }
  openTabName = tab;
  $("#sheet").classList.remove("hidden");
  document.querySelectorAll("#bottomTabs button").forEach(b=>b.classList.toggle("active", b.dataset.tab===tab));
  renderSheet(tab);
}
function closeSheet(){
  openTabName = null;
  $("#sheet").classList.add("hidden");
  document.querySelectorAll("#bottomTabs button").forEach(b=>b.classList.remove("active"));
}
function renderSheet(tab){
  $("#sheetTitle").textContent = TAB_TITLES[tab] || tab;
  const body = $("#sheetBody");
  body.innerHTML = "";
  ({ home:renderHome, model:renderModel, explorer:renderExplorer,
     edit:renderEdit, test:renderTest, view:renderView }[tab] || renderHome)(body);
}
const el = (html)=>{ const d=document.createElement("div"); d.innerHTML=html; return d; };
function fieldHtml(label, inner){ return '<div class="field"><label>'+label+'</label>'+inner+'</div>'; }
function sliderHtml(key, value, min, max, step, fmt){
  return '<div class="slider-row"><input type="range" data-slider="'+key+'" min="'+min+'" max="'+max+
    '" step="'+step+'" value="'+value+'"><span class="val" data-val="'+key+'">'+fmt(value)+'</span></div>';
}

/* ----- Home: templates, game settings, asset manager, share code ----- */
const ASSETS_KEY = "nexastudio-assets-v1", WORLDS_KEY = "nexastudio-worlds-v1";
const loadList = k => { try { return JSON.parse(localStorage.getItem(k)) || []; } catch(e){ return []; } };
const saveList = (k,v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch(e){ logWarn("Storage full: "+e.message); } };
function renderHome(body){
  body.appendChild(el(
    '<div class="section-title">Templates — one tap, fully editable</div>' +
    '<div class="card-grid wide">' + TEMPLATES.map(t =>
      '<button type="button" class="card" data-template="'+t.id+'"><span class="card-ico">'+t.icon+'</span>'+t.label+
      '<small>'+t.desc+'</small></button>').join("") + '</div>' +
    '<div class="section-title">Game Settings</div>' +
    fieldHtml("Game name", '<input type="text" id="gsName" style="width:100%">') +
    fieldHtml("Description", '<textarea id="gsDesc" style="min-height:56px" placeholder="Tell players about your game"></textarea>') +
    fieldHtml("Genre", '<select id="gsGenre">' +
      ["Adventure","Obby","Tycoon","Racing","Roleplay","Simulator","Horror","Other"].map(g =>
        '<option'+(state.game.genre===g?" selected":"")+'>'+g+'</option>').join("") + '</select>') +
    fieldHtml("Max players", sliderHtml("maxPlayers", state.game.maxPlayers, 1, 20, 1, v=>Math.round(v))) +
    '<div class="btn-row"><button type="button" class="btn" id="homeSave">Save draft</button>' +
    '<button type="button" class="btn btn-accent" id="homePublish">Publish to Home</button></div>' +
    '<div class="section-title">Publish thumbnail</div>' +
    '<p class="hint">Publishing auto-captures the 3D view as the game thumbnail. Frame your world first, or preview the shot here:</p>' +
    (lastThumbnail ? '<img id="thumbPreview" alt="Publish thumbnail preview" src="'+lastThumbnail+'">' : '') +
    '<div class="btn-row"><button type="button" class="btn" id="thumbCaptureBtn">Capture thumbnail preview</button></div>' +
    '<div class="section-title">Asset Manager — my models</div>' +
    '<p class="hint">Select a part or group, then save it as a reusable model on this device.</p>' +
    '<div class="btn-row"><button type="button" class="btn" id="saveModelBtn">Save selected as model</button></div>' +
    '<div id="assetList"></div>' +
    '<div class="section-title">My saved worlds (this device)</div>' +
    '<div class="btn-row"><button type="button" class="btn" id="saveWorldBtn">Save world snapshot</button></div>' +
    '<div id="worldList"></div>' +
    '<div class="section-title">Team Create — share world code</div>' +
    '<p class="hint">Honest local sharing: copy this code and send it to a friend. They paste it in their Studio to get an editable copy. No live co-editing yet.</p>' +
    '<textarea id="shareCode" placeholder="World code appears here / paste a code to import"></textarea>' +
    '<div class="btn-row"><button type="button" class="btn" id="exportCodeBtn">Create code</button>' +
    '<button type="button" class="btn" id="copyCodeBtn">Copy</button>' +
    '<button type="button" class="btn" id="importCodeBtn">Import code</button></div>' +
    '<div class="section-title">File</div>' +
    '<div class="btn-row"><button type="button" class="btn" id="exportJsonBtn">Export JSON</button>' +
    '<button type="button" class="btn" id="importJsonBtn">Import JSON</button>' +
    '<button type="button" class="btn btn-danger" id="newWorldBtn">New blank</button></div>' +
    '<input type="file" id="importFile" accept=".json,application/json" class="hidden">'
  ));
  body.querySelectorAll("[data-template]").forEach(b =>
    b.addEventListener("click", ()=>applyTemplate(b.dataset.template)));
  const gsName = body.querySelector("#gsName"); gsName.value = state.projectName;
  gsName.addEventListener("input", ()=>{ state.projectName = gsName.value; $("#projectName").value = gsName.value; });
  const gsDesc = body.querySelector("#gsDesc"); gsDesc.value = state.game.description || "";
  gsDesc.addEventListener("input", ()=>{ state.game.description = gsDesc.value; scheduleSave(); });
  body.querySelector("#gsGenre").addEventListener("change", e=>{ state.game.genre = e.target.value; scheduleSave(); });
  body.querySelector('[data-slider="maxPlayers"]').addEventListener("input", e=>{
    state.game.maxPlayers = parseInt(e.target.value,10);
    body.querySelector('[data-val="maxPlayers"]').textContent = state.game.maxPlayers;
    scheduleSave();
  });
  body.querySelector("#homeSave").addEventListener("click", ()=>saveDraft(true));
  body.querySelector("#homePublish").addEventListener("click", publishWorld);
  body.querySelector("#thumbCaptureBtn").addEventListener("click", ()=>{
    closeSheet();
    setTimeout(()=>{ captureThumbnail(); openSheet("home"); }, 60);
  });
  body.querySelector("#saveModelBtn").addEventListener("click", ()=>{
    const parts = selectedParts();
    if (!parts.length){ studioToast("Select a part or group first (Explorer)."); return; }
    const name = selectedGroupId ? (parts[0].groupName||"Model") : parts[0].name;
    const c = partsCenter(parts);
    const saved = parts.map(p=>{ const q = clone(p);
      q.pos = [p.pos[0]-c[0], p.pos[1]-c[1], p.pos[2]-c[2]]; return q; });
    const assets = loadList(ASSETS_KEY);
    assets.unshift({ name, ts:Date.now(), parts:saved });
    saveList(ASSETS_KEY, assets.slice(0,40));
    studioToast("Model saved: " + name);
    renderSheet("home");
  });
  const assetList = body.querySelector("#assetList");
  const assets = loadList(ASSETS_KEY);
  assetList.innerHTML = assets.length ? "" : '<p class="hint">No saved models yet.</p>';
  assets.forEach((a,i)=>{
    const row = el('<div class="asset-row"><div class="grow"><b>'+esc(a.name)+'</b><small>'+
      a.parts.length+' part(s) · '+new Date(a.ts).toLocaleDateString()+'</small></div>'+
      '<button type="button" class="btn">Insert</button><button type="button" class="btn btn-danger">Delete</button></div>');
    const [ins, del] = row.querySelectorAll("button");
    ins.addEventListener("click", ()=>{
      pushHistory();
      const origin = insertOrigin();
      const gid = a.parts.length>1 ? "g"+uid() : null;
      const minY = Math.min(...a.parts.map(p=>p.pos[1]-p.scale[1]/2));
      const made = a.parts.map(p=>{ const q = clone(p); q.id = uid();
        q.pos = [origin[0]+p.pos[0], origin[1]+(p.pos[1]-minY), origin[2]+p.pos[2]];
        q.groupId = gid; q.groupName = gid ? a.name : null; return q; });
      for (const q of made){ state.objects.push(q); runtime.set(q.id, createRuntime(q)); }
      if (gid) selectGroup(gid); else select(made[0].id);
      scheduleSave(); closeSheet(); studioToast("Inserted model: " + a.name);
    });
    del.addEventListener("click", ()=>{
      const list = loadList(ASSETS_KEY); list.splice(i,1); saveList(ASSETS_KEY,list);
      renderSheet("home"); logInfo("Deleted saved model: " + a.name);
    });
    assetList.appendChild(row);
  });
  body.querySelector("#saveWorldBtn").addEventListener("click", ()=>{
    const worlds = loadList(WORLDS_KEY);
    worlds.unshift({ name:state.projectName, ts:Date.now(), state:clone(state) });
    saveList(WORLDS_KEY, worlds.slice(0,20));
    studioToast("World snapshot saved: " + state.projectName);
    renderSheet("home");
  });
  const worldList = body.querySelector("#worldList");
  const worlds = loadList(WORLDS_KEY);
  worldList.innerHTML = worlds.length ? "" : '<p class="hint">No world snapshots yet.</p>';
  worlds.forEach((w,i)=>{
    const row = el('<div class="asset-row"><div class="grow"><b>'+esc(w.name)+'</b><small>'+
      (w.state.objects||[]).length+' parts · '+new Date(w.ts).toLocaleString()+'</small></div>'+
      '<button type="button" class="btn">Open</button><button type="button" class="btn btn-danger">Delete</button></div>');
    const [open, del] = row.querySelectorAll("button");
    open.addEventListener("click", ()=>{
      if (!confirm("Open snapshot \""+w.name+"\"? Current world will be replaced (Undo can bring it back).")) return;
      pushHistory(); state = normalizeState(clone(w.state));
      selectedId=null; selectedGroupId=null; selectedIds.clear(); rebuildAll(); scheduleSave(); closeSheet();
      studioToast("Opened: " + w.name);
    });
    del.addEventListener("click", ()=>{
      const list = loadList(WORLDS_KEY); list.splice(i,1); saveList(WORLDS_KEY,list); renderSheet("home");
    });
    worldList.appendChild(row);
  });
  const shareBox = body.querySelector("#shareCode");
  body.querySelector("#exportCodeBtn").addEventListener("click", ()=>{
    shareBox.value = "NEXA1." + btoa(unescape(encodeURIComponent(serialize())));
    shareBox.select();
    logOk("Share code created (" + shareBox.value.length + " characters).");
  });
  body.querySelector("#copyCodeBtn").addEventListener("click", async ()=>{
    if (!shareBox.value){ studioToast("Create a code first."); return; }
    try { await navigator.clipboard.writeText(shareBox.value); studioToast("Code copied."); }
    catch(e){ shareBox.select(); studioToast("Copy failed — long-press the code to copy."); }
  });
  body.querySelector("#importCodeBtn").addEventListener("click", ()=>{
    try {
      const raw = shareBox.value.trim().replace(/^NEXA1\./,"");
      const parsed = JSON.parse(decodeURIComponent(escape(atob(raw))));
      if (!parsed || !Array.isArray(parsed.objects)) throw new Error("not a Nexa world code");
      if (!confirm("Import this world? Current world will be replaced (Undo can bring it back).")) return;
      pushHistory(); state = normalizeState(parsed);
      selectedId=null; selectedGroupId=null; selectedIds.clear(); rebuildAll(); scheduleSave(); closeSheet();
      studioToast("World imported: " + state.projectName);
    } catch(e){ studioToast("Import failed: " + e.message); }
  });
  body.querySelector("#exportJsonBtn").addEventListener("click", ()=>{
    const blob = new Blob([JSON.stringify(state,null,2)],{type:"application/json"});
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = (state.projectName||"nexa-world").replace(/[^\w\- ]+/g,"").trim().replace(/\s+/g,"-").toLowerCase() + ".nexa.json";
    a.click(); setTimeout(()=>URL.revokeObjectURL(a.href),4000);
    logOk("Project JSON exported.");
  });
  const fileInput = body.querySelector("#importFile");
  body.querySelector("#importJsonBtn").addEventListener("click", ()=>fileInput.click());
  fileInput.addEventListener("change", ()=>{
    const f = fileInput.files[0]; if (!f) return;
    const reader = new FileReader();
    reader.onload = ()=>{
      try {
        const parsed = JSON.parse(reader.result);
        if (!parsed || !Array.isArray(parsed.objects)) throw new Error("not a Nexa project file");
        pushHistory(); state = normalizeState(parsed);
        selectedId=null; selectedGroupId=null; selectedIds.clear(); rebuildAll(); scheduleSave(); closeSheet();
        studioToast("Imported: " + state.projectName);
      } catch(e){ studioToast("Import failed: " + e.message); }
    };
    reader.readAsText(f);
  });
  body.querySelector("#newWorldBtn").addEventListener("click", ()=>{
    if (!confirm("Start a new blank world? Current world will be replaced (Undo can bring it back).")) return;
    pushHistory();
    state = normalizeState({ projectName:"My New World", terrainSeed:7, terrainFlat:true, env:defaultEnv(),
      objects:[ newObjectData("playerStart","Spawn Point",[0,0,8],{rot:[0,180,0]}) ] });
    selectedId=null; selectedGroupId=null; selectedIds.clear(); rebuildAll(); scheduleSave(); closeSheet();
    studioToast("New blank world created.");
  });
}
/* Capture the 3D viewport as a 480x270 JPEG thumbnail (centre-cropped).
   Engine was created with preserveDrawingBuffer:true, so reading the
   canvas right after a fresh render is reliable. Selection helpers are
   hidden for the shot. Returns a data URL or null (never throws). */
function captureThumbnail(){
  try {
    selBox.setEnabled(false); selFill.setEnabled(false); selRing.setEnabled(false);
    scene.render();
    const src = canvas;
    if (!src.width || !src.height) return null;
    const W = 480, H = 270, target = W/H;
    let sw = src.width, sh = src.height, sx = 0, sy = 0;
    if (sw/sh > target){ sw = Math.round(sh*target); sx = Math.round((src.width-sw)/2); }
    else { sh = Math.round(sw/target); sy = Math.round((src.height-sh)/2); }
    const out = document.createElement("canvas");
    out.width = W; out.height = H;
    out.getContext("2d").drawImage(src, sx, sy, sw, sh, 0, 0, W, H);
    let url = out.toDataURL("image/jpeg", 0.82);
    if (url.length > 220000) url = out.toDataURL("image/jpeg", 0.6);
    lastThumbnail = url;
    logInfo("Thumbnail captured (" + Math.round(url.length*3/4/1024) + " KB).");
    return url;
  } catch(e){
    logWarn("Thumbnail capture failed: " + e.message);
    return null;
  }
}
function publishWorld(){
  saveDraft(false);
  const thumbnail = captureThumbnail();
  /* Backward-compatible bridge: same type + project as before, plus two
     OPTIONAL additions old app.js safely ignores — top-level `thumbnail`
     and `project.thumbnail`. To display it, app.js closeStudio only needs:
       if (project.thumbnail) studioWorld.thumb = project.thumbnail;
     (thumbHTML already renders world.thumb). The thumbnail is attached to
     the clone only, so the autosaved draft does not grow. */
  const project = clone(state);
  if (thumbnail) project.thumbnail = thumbnail;
  if (window.parent && window.parent !== window){
    window.parent.postMessage(
      { type:"nexaplay-studio-publish", project, thumbnail: thumbnail || null }, "*");
    logOk("Published to NexaPlay Home: " + state.projectName +
      (thumbnail ? " (with thumbnail)" : ""));
  } else {
    studioToast(thumbnail
      ? "Draft saved + thumbnail captured. Open Studio from NexaPlay Create to publish to Home."
      : "Draft saved. Open Studio from NexaPlay Create to publish to Home.");
    if (openTabName === "home") renderSheet("home");
  }
}

/* ----- Model: command bar, insert parts, toolbox, material manager ----- */
const INSERT_PARTS = [
  ["cube","■","Block"],["sphere","●","Sphere"],["cylinder","▮","Cylinder"],
  ["wedge","◣","Wedge"],["plane","▭","Plane"],["cone","▲","Cone"],
  ["torus","◎","Ring"],["coin","◉","Coin"],["playerStart","⚑","Spawn"],
  ["water","≈","Water"],["trigger","▣","Trigger"],["sound","♪","Sound"],
  ["pointLight","✦","Light"],["spotLight","▼","Spot Light"],["tree","♣","Tree"],
  ["rock","◆","Rock"],["fire","♨","Fire"],["sparks","✧","Sparks"],
];
function renderModel(body){
  body.appendChild(el(
    '<div class="section-title">Command Bar</div>' +
    '<div class="cmd-row"><input id="cmdInput" placeholder="help · insert block · color red · tp 0 5 0 · print hi" autocomplete="off">' +
    '<button type="button" class="btn btn-accent" id="cmdRun">Run</button></div>' +
    '<p class="hint">Commands: insert &lt;part/model&gt;, color &lt;name/#hex&gt;, material &lt;name&gt;, tp x y z, print &lt;text&gt;, duplicate, delete, speed &lt;n&gt;, jump &lt;n&gt;, time &lt;hour&gt;, play, stop.</p>' +
    '<div class="section-title">Insert Part</div>' +
    '<div class="card-grid">' + INSERT_PARTS.map(p =>
      '<button type="button" class="card" data-insert="'+p[0]+'"><span class="card-ico">'+p[1]+'</span>'+p[2]+'</button>').join("") + '</div>' +
    '<div class="section-title">Toolbox — ready models</div>' +
    '<div class="card-grid">' + TOOLBOX.map(t =>
      '<button type="button" class="card" data-toolbox="'+t.id+'"><span class="card-ico">'+t.icon+'</span>'+t.label+
      '<small>'+t.desc+'</small></button>').join("") + '</div>' +
    '<div class="section-title">Material Manager — tap to apply to selected</div>' +
    '<div class="card-grid">' + Object.keys(MATERIALS).map(m =>
      '<button type="button" class="card" data-material="'+m+'"><span class="card-ico">▦</span>'+MATERIALS[m].label+'</button>').join("") + '</div>'
  ));
  const cmd = body.querySelector("#cmdInput");
  const run = ()=>{ runCommand(cmd.value); cmd.value = ""; };
  body.querySelector("#cmdRun").addEventListener("click", run);
  cmd.addEventListener("keydown", e=>{ if (e.key==="Enter") run(); });
  body.querySelectorAll("[data-insert]").forEach(b => b.addEventListener("click", ()=>{
    const kind = b.dataset.insert;
    if (kind==="wedge") addObject("cube", { shape:"wedge", scale:[2,2,2] });
    else addObject(kind);
    closeSheet();
    studioToast("Inserted. Use Move/Scale/Rotate steps below.");
  }));
  body.querySelectorAll("[data-toolbox]").forEach(b =>
    b.addEventListener("click", ()=>insertToolbox(b.dataset.toolbox)));
  body.querySelectorAll("[data-material]").forEach(b => b.addEventListener("click", ()=>{
    const parts = selectedParts();
    if (!parts.length){ studioToast("Select a part or group first."); return; }
    pushHistory();
    applyMaterialTo(parts, b.dataset.material);
    scheduleSave();
    studioToast(MATERIALS[b.dataset.material].label + " applied to " + parts.length + " part(s).");
  }));
}
const COLOR_NAMES = { red:"#dc2626", green:"#16a34a", blue:"#2563eb", yellow:"#f0b23e",
  orange:"#f97316", purple:"#7c3aed", pink:"#ec4899", black:"#16161c", white:"#ffffff",
  grey:"#9ca3af", gray:"#9ca3af", brown:"#8a5a3b", cyan:"#0ea5e9" };
function runCommand(raw){
  const text = String(raw||"").trim();
  if (!text) return;
  logInfo("> " + text);
  const parts = text.split(/\s+/), cmd = parts[0].toLowerCase(), arg = parts.slice(1).join(" ");
  try {
    if (cmd==="help") logInfo("insert block|sphere|cylinder|wedge|coin|house|car|tree|chair|ladder|pool|checkpoint|kill|trampoline|door · color red/#hex · material neon · tp x y z · print text · duplicate · delete · speed n · jump n · time hour · play · stop");
    else if (cmd==="print") logOk(arg || "(empty)");
    else if (cmd==="insert"){
      const name = arg.toLowerCase();
      const tool = TOOLBOX.find(t=>t.id===name || t.label.toLowerCase()===name);
      if (tool){ insertToolbox(tool.id); return; }
      if (name==="wedge"){ addObject("cube",{shape:"wedge",scale:[2,2,2]}); closeSheet(); return; }
      const type = Object.keys(TYPES).find(t=>t.toLowerCase()===name || TYPES[t].label.toLowerCase()===name);
      if (type){ addObject(type); closeSheet(); return; }
      logWarn("Unknown insert: " + arg);
    }
    else if (cmd==="color"){
      const sel = selectedParts();
      if (!sel.length){ logWarn("Select a part first."); return; }
      const hex = COLOR_NAMES[arg.toLowerCase()] || (/^#[0-9a-f]{6}$/i.test(arg) ? arg : null);
      if (!hex){ logWarn("Unknown color: " + arg); return; }
      pushHistory();
      for (const d of sel){ d.color = hex; const rt=runtime.get(d.id); if (rt) applyData(rt); }
      scheduleSave(); logOk("Color set to " + hex);
    }
    else if (cmd==="material"){
      const sel = selectedParts();
      if (!sel.length || !MATERIALS[arg.toLowerCase()]){ logWarn("Select a part and use: material " + Object.keys(MATERIALS).join("|")); return; }
      pushHistory(); applyMaterialTo(sel, arg.toLowerCase()); scheduleSave();
      logOk("Material: " + arg.toLowerCase());
    }
    else if (cmd==="tp"){
      const n = parts.slice(1).map(Number);
      if (n.length<3 || n.some(isNaN)){ logWarn("Use: tp x y z"); return; }
      if (playing && player){ player.mesh.position.set(n[0],n[1],n[2]); player.velY=0; logOk("Teleported player."); }
      else {
        const sel = selectedParts();
        if (!sel.length){ camera.target.set(n[0],n[1],n[2]); logOk("Camera moved."); return; }
        pushHistory();
        const c = partsCenter(sel);
        for (const d of sel){
          d.pos = [d.pos[0]+n[0]-c[0], d.pos[1]+n[1]-c[1], d.pos[2]+n[2]-c[2]];
          const rt=runtime.get(d.id); if (rt) applyData(rt);
        }
        scheduleSave(); logOk("Moved selection to " + n.join(", "));
      }
    }
    else if (cmd==="duplicate") duplicateSelection();
    else if (cmd==="copy") copySelection();
    else if (cmd==="paste") pasteSelection();
    else if (cmd==="group") groupSelection();
    else if (cmd==="snap"){
      const v = parseFloat(arg);
      if ([0.1,0.5,1].includes(v)){ setSnapSize(v); logOk("Snap " + v); }
      else logWarn("Use: snap 0.1 | 0.5 | 1");
    }
    else if (cmd==="delete") deleteSelection();
    else if (cmd==="speed"){ state.avatar.walkSpeed = clamp(parseFloat(arg)||7,1,30); scheduleSave(); logOk("Walk speed " + state.avatar.walkSpeed); }
    else if (cmd==="jump"){ state.avatar.jumpPower = clamp(parseFloat(arg)||8.6,1,30); scheduleSave(); logOk("Jump power " + state.avatar.jumpPower); }
    else if (cmd==="time"){ state.env.timeOfDay = clamp(parseFloat(arg)||12,0,24); applyEnvironment(); scheduleSave(); logOk("ClockTime " + state.env.timeOfDay); }
    else if (cmd==="play"){ closeSheet(); startPlay(false); }
    else if (cmd==="stop") stopPlay();
    else logWarn("Unknown command. Type: help");
  } catch(e){ logError("Command failed: " + e.message); }
}

/* ----- Explorer tree ----- */
function renderExplorer(body){
  const wrap = el(
    '<div class="tree-root">🌍 ' + esc(state.projectName) + ' <span class="tree-tag">' + state.objects.length + ' parts</span></div>' +
    '<div class="sheet-actions">' +
    '<button type="button" class="btn'+(multiSelectMode?" btn-accent":"")+'" id="multiBtn">＋ Multi: '+(multiSelectMode?"On":"Off")+'</button>' +
    '<button type="button" class="btn" id="copyBtn">Copy</button>' +
    '<button type="button" class="btn" id="pasteBtn"'+(clipboardParts?"":" disabled")+'>Paste</button>' +
    '<button type="button" class="btn" id="groupSelBtn">Group selected</button>' +
    '<button type="button" class="btn" id="groupPickBtn">' + (groupPickMode ? "Cancel grouping" : "Group parts…") + '</button>' +
    (groupPickMode ? '<button type="button" class="btn btn-accent" id="groupMakeBtn">Make group ('+groupPick.size+')</button>' : '') +
    '<button type="button" class="btn" id="dupBtn">Duplicate</button>' +
    '<button type="button" class="btn btn-danger" id="delBtn">Delete</button></div>' +
    (groupPickMode ? '<p class="hint">Tick 2 or more parts, then tap Make group.</p>' :
      multiSelectMode ? '<p class="hint">Multi ON ('+selectedParts().length+' selected): tap parts here or in the 3D view to add / remove. Copy, Paste, Duplicate, Group and Drag all work on the whole selection.</p>' :
      '<p class="hint">Tap to select · ＋ Multi = tap-to-add many parts · eye = show/hide · pencil = rename · double-tap focuses camera.</p>') +
    '<div id="tree"></div>'
  );
  body.appendChild(wrap);
  wrap.querySelector("#groupPickBtn").addEventListener("click", ()=>{
    groupPickMode = !groupPickMode; groupPick.clear(); renderSheet("explorer");
  });
  const makeBtn = wrap.querySelector("#groupMakeBtn");
  if (makeBtn) makeBtn.addEventListener("click", ()=>{
    if (groupPick.size<2){ studioToast("Tick at least 2 parts."); return; }
    pushHistory();
    const gid = "g"+uid();
    const name = uniqueName("Group");
    for (const id of groupPick){ const d=getData(id); if (d){ d.groupId=gid; d.groupName=name; } }
    groupPickMode=false; groupPick.clear();
    selectGroup(gid); scheduleSave();
    studioToast("Grouped as " + name + ". Rename it with the pencil.");
  });
  wrap.querySelector("#dupBtn").addEventListener("click", duplicateSelection);
  wrap.querySelector("#delBtn").addEventListener("click", deleteSelection);
  wrap.querySelector("#multiBtn").addEventListener("click", ()=>{
    setMultiSelectMode(!multiSelectMode); renderSheet("explorer");
  });
  wrap.querySelector("#copyBtn").addEventListener("click", copySelection);
  wrap.querySelector("#pasteBtn").addEventListener("click", pasteSelection);
  wrap.querySelector("#groupSelBtn").addEventListener("click", groupSelection);
  const tree = wrap.querySelector("#tree");
  const seenGroups = [];
  for (const o of state.objects) if (o.groupId && !seenGroups.includes(o.groupId)) seenGroups.push(o.groupId);
  const partRow = (o, inGroup)=>{
    const row = document.createElement("div");
    const isSel = selectedGroupId ? o.groupId===selectedGroupId : selectedIds.has(o.id);
    row.className = "tree-item" + (inGroup?" in-group":"") + (isSel?" selected":"") + (o.visible?"":" is-hidden");
    row.dataset.partId = o.id;
    row.innerHTML =
      (groupPickMode ? '<input type="checkbox" '+(groupPick.has(o.id)?"checked":"")+'>' :
        multiSelectMode ? '<span class="multi-check'+(isSel?" on":"")+'">'+(isSel?"✓":"＋")+'</span>' : '') +
      '<span class="glyph">'+(o.shape==="wedge"?"◣":(TYPES[o.type]||TYPES.cube).glyph)+'</span>' +
      '<span class="tree-name">'+esc(o.name)+'</span>' +
      (o.tag ? '<span class="tree-tag">'+esc(o.tag)+'</span>' : '') +
      '<button type="button" class="mini-btn" title="Rename">✎</button>' +
      '<button type="button" class="eye-btn" title="Show / hide">'+(o.visible?"👁":"🚫")+'</button>';
    const [renameBtn, eyeBtn] = row.querySelectorAll("button");
    const check = row.querySelector("input[type=checkbox]");
    if (check) check.addEventListener("change", ()=>{
      if (check.checked) groupPick.add(o.id); else groupPick.delete(o.id);
      renderSheet("explorer");
    });
    row.addEventListener("click", e=>{
      if (e.target.closest("button,input")) return;
      if (multiSelectMode && !groupPickMode) toggleSelect(o.id);
      else select(o.id);
    });
    row.addEventListener("dblclick", ()=>focusParts([o]));
    eyeBtn.addEventListener("click", ()=>{
      pushHistory(); o.visible = !o.visible;
      const rt=runtime.get(o.id); if (rt) applyData(rt);
      scheduleSave(); renderSheet("explorer");
    });
    renameBtn.addEventListener("click", ()=>startRename(row, o.name, name=>{
      pushHistory(); o.name = name; scheduleSave(); renderSheet("explorer");
    }));
    return row;
  };
  for (const gid of seenGroups){
    const parts = groupParts(gid);
    const gname = parts[0].groupName || "Group";
    const anyVisible = parts.some(p=>p.visible);
    const head = document.createElement("div");
    head.className = "tree-group" + (gid===selectedGroupId?" selected":"");
    head.innerHTML = '<span>'+(collapsedGroups.has(gid)?"▸":"▾")+'</span><span class="tree-name">▦ '+esc(gname)+
      ' <span class="tree-tag">'+parts.length+'</span></span>' +
      '<button type="button" class="mini-btn" title="Rename group">✎</button>' +
      '<button type="button" class="eye-btn" title="Show / hide group">'+(anyVisible?"👁":"🚫")+'</button>';
    const [renameBtn, eyeBtn] = head.querySelectorAll("button");
    head.addEventListener("click", e=>{
      if (e.target.closest("button")) return;
      if (multiSelectMode && !groupPickMode){
        const allIn = parts.every(p=>selectedIds.has(p.id)) && !selectedGroupId;
        if (selectedGroupId){ for (const p of groupParts(selectedGroupId)) selectedIds.add(p.id); selectedGroupId = null; }
        for (const p of parts){ if (allIn) selectedIds.delete(p.id); else selectedIds.add(p.id); }
        selectedId = [...selectedIds].pop() || null;
        refreshSelectionUI(); renderSheet("explorer");
        return;
      }
      if (gid===selectedGroupId){
        if (collapsedGroups.has(gid)) collapsedGroups.delete(gid); else collapsedGroups.add(gid);
        renderSheet("explorer");
      } else selectGroup(gid);
    });
    eyeBtn.addEventListener("click", ()=>{
      pushHistory();
      for (const p of parts){ p.visible = !anyVisible; const rt=runtime.get(p.id); if (rt) applyData(rt); }
      scheduleSave(); renderSheet("explorer");
    });
    renameBtn.addEventListener("click", ()=>startRename(head, gname, name=>{
      pushHistory();
      for (const p of parts) p.groupName = name;
      scheduleSave(); renderSheet("explorer");
    }));
    tree.appendChild(head);
    if (!collapsedGroups.has(gid)) for (const p of parts) tree.appendChild(partRow(p, true));
  }
  for (const o of state.objects) if (!o.groupId) tree.appendChild(partRow(o, false));
  if (!state.objects.length) tree.innerHTML = '<p class="empty-note">Empty world. Insert parts from the Model tab.</p>';
}
function startRename(row, current, commit){
  const nameEl = row.querySelector(".tree-name");
  const input = document.createElement("input");
  input.className = "rename-input"; input.value = current;
  nameEl.replaceWith(input);
  input.focus(); input.select();
  let done = false;
  const finish = save=>{
    if (done) return; done = true;
    if (save && input.value.trim()) commit(input.value.trim().slice(0,48));
    else if (openTabName) renderSheet(openTabName);
  };
  input.addEventListener("keydown", e=>{
    if (e.key==="Enter") finish(true);
    if (e.key==="Escape") finish(false);
    e.stopPropagation();
  });
  input.addEventListener("blur", ()=>finish(true));
  input.addEventListener("click", e=>e.stopPropagation());
}

/* ----- Edit / Properties ----- */
function vec3Html(key, values, step){
  return '<div class="vec3">' + ["X","Y","Z"].map((axis,i)=>
    '<div class="axis"><span>'+axis+'</span>' +
    '<button type="button" class="step" data-step="'+key+':'+i+':'+(-step)+'">−</button>' +
    '<input type="number" step="'+step+'" data-vec="'+key+'" data-axis="'+i+'" value="'+(+values[i].toFixed(3))+'">' +
    '<button type="button" class="step" data-step="'+key+':'+i+':'+step+'">+</button></div>').join("") + '</div>';
}
function renderEdit(body){
  const parts = selectedParts();
  if (!parts.length){
    body.appendChild(el('<p class="empty-note">Nothing selected.<br><br>Tap a part in the 3D view or in Explorer, or insert one from Model. Then edit its position, size, colour, material, behaviour and script here.</p>'));
    return;
  }
  if (selectedGroupId){
    const gname = parts[0].groupName || "Group";
    body.appendChild(el(
      '<div class="type-line">▦ ' + esc(gname) + '</div>' +
      '<p class="hint">' + parts.length + ' parts. Close this sheet and use Move / Scale / Rotate steps to transform the whole group.</p>' +
      fieldHtml("Group name", '<input type="text" id="groupName" style="width:100%">') +
      '<div class="section-title">Apply to all parts</div>' +
      fieldHtml("Colour", '<div class="color-row"><input type="color" id="groupColor" value="#7c3aed"></div>') +
      fieldHtml("Material", '<select id="groupMaterial">' + Object.keys(MATERIALS).map(m =>
        '<option value="'+m+'">'+MATERIALS[m].label+'</option>').join("") + '</select>') +
      '<div class="btn-row"><button type="button" class="btn" id="groupFocus">Focus camera</button>' +
      '<button type="button" class="btn" id="groupDup">Duplicate</button></div>' +
      '<div class="btn-row"><button type="button" class="btn" id="groupUngroup">Ungroup</button>' +
      '<button type="button" class="btn btn-danger" id="groupDel">Delete group</button></div>'
    ));
    const nameInput = body.querySelector("#groupName"); nameInput.value = gname;
    nameInput.addEventListener("change", ()=>{
      pushHistory();
      for (const p of parts) p.groupName = nameInput.value.trim() || gname;
      scheduleSave();
    });
    body.querySelector("#groupColor").addEventListener("input", e=>{
      for (const p of parts){ p.color = e.target.value; const rt=runtime.get(p.id); if (rt) applyData(rt); }
      scheduleSave();
    });
    body.querySelector("#groupMaterial").addEventListener("change", e=>{
      pushHistory(); applyMaterialTo(parts, e.target.value); scheduleSave();
      studioToast(MATERIALS[e.target.value].label + " applied to group.");
    });
    body.querySelector("#groupFocus").addEventListener("click", ()=>{ focusParts(parts); closeSheet(); });
    body.querySelector("#groupDup").addEventListener("click", duplicateSelection);
    body.querySelector("#groupUngroup").addEventListener("click", ungroupSelection);
    body.querySelector("#groupDel").addEventListener("click", deleteSelection);
    return;
  }
  if (parts.length > 1){
    body.appendChild(el(
      '<div class="type-line">＋ ' + parts.length + ' parts selected</div>' +
      '<p class="hint">' + parts.map(p=>esc(p.name)).join(" · ") +
      '<br>Close this sheet and use Move / Scale / Rotate + ✋ Drag to transform them together.</p>' +
      '<div class="section-title">Apply to all parts</div>' +
      fieldHtml("Colour", '<div class="color-row"><input type="color" id="multiColor" value="#7c3aed"></div>') +
      fieldHtml("Material", '<select id="multiMaterial">' + Object.keys(MATERIALS).map(m =>
        '<option value="'+m+'">'+MATERIALS[m].label+'</option>').join("") + '</select>') +
      '<div class="btn-row"><button type="button" class="btn" id="multiFocus">Focus camera</button>' +
      '<button type="button" class="btn" id="multiGroup">Group these</button></div>' +
      '<div class="btn-row"><button type="button" class="btn" id="multiCopy">Copy</button>' +
      '<button type="button" class="btn" id="multiPaste">Paste</button>' +
      '<button type="button" class="btn" id="multiDup">Duplicate</button></div>' +
      '<div class="btn-row"><button type="button" class="btn btn-danger" id="multiDel">Delete all</button></div>'
    ));
    body.querySelector("#multiColor").addEventListener("input", e=>{
      for (const p of parts){ p.color = e.target.value; const rt=runtime.get(p.id); if (rt) applyData(rt); }
      scheduleSave();
    });
    body.querySelector("#multiMaterial").addEventListener("change", e=>{
      pushHistory(); applyMaterialTo(parts, e.target.value); scheduleSave();
      studioToast(MATERIALS[e.target.value].label + " applied to " + parts.length + " parts.");
    });
    body.querySelector("#multiFocus").addEventListener("click", ()=>{ focusParts(parts); closeSheet(); });
    body.querySelector("#multiGroup").addEventListener("click", groupSelection);
    body.querySelector("#multiCopy").addEventListener("click", copySelection);
    body.querySelector("#multiPaste").addEventListener("click", pasteSelection);
    body.querySelector("#multiDup").addEventListener("click", duplicateSelection);
    body.querySelector("#multiDel").addEventListener("click", deleteSelection);
    return;
  }
  const d = parts[0];
  const label = d.shape==="wedge" ? "Wedge" : (TYPES[d.type]||TYPES.cube).label;
  const isLight = d.type==="pointLight" || d.type==="spotLight";
  let h = '<div class="type-line">' + (d.shape==="wedge"?"◣":(TYPES[d.type]||TYPES.cube).glyph) + ' ' + label +
    (d.tag ? ' <span class="tree-tag">'+esc(d.tag)+'</span>' : '') + '</div>';
  h += '<div class="field name-field"><label>Name</label>' +
    '<input type="text" id="inspName"></div>';
  h += '<div class="section-title">Transform</div>';
  h += fieldHtml("Position", vec3Html("pos", d.pos, 0.5));
  h += fieldHtml("Size (scale)", vec3Html("scale", d.scale, 0.25));
  h += fieldHtml("Rotation (degrees)", vec3Html("rot", d.rot, 15));
  if (!NO_MATERIAL.includes(d.type)){
    h += '<div class="section-title">Appearance</div>';
    h += fieldHtml("Colour", '<div class="color-row"><input type="color" id="inspColor" value="'+esc(d.color)+'">' +
      '<span id="inspColorHex">'+esc(d.color)+'</span></div>' +
      '<div class="swatches">' + SWATCHES.map(c =>
        '<button type="button" class="swatch'+(d.color===c?" active":"")+'" data-swatch="'+c+'" style="background:'+c+'" title="'+c+'"></button>').join("") + '</div>');
    h += fieldHtml("Material", '<select id="inspMaterial">' + Object.keys(MATERIALS).map(m =>
      '<option value="'+m+'"'+(d.material===m?" selected":"")+'>'+MATERIALS[m].label+'</option>').join("") + '</select>');
    h += fieldHtml("Transparency", sliderHtml("transparency", Math.round((1-d.opacity)*100), 0, 95, 1, v=>Math.round(v)+"%"));
    h += fieldHtml("Glow (emissive)", sliderHtml("emissive", d.emissive, 0, 2, 0.05, v=>(+v).toFixed(2)));
  }
  if (isLight){
    h += '<div class="section-title">Light</div>';
    h += fieldHtml("Light colour", '<div class="color-row"><input type="color" id="inspLightColor" value="'+esc(d.light.color)+'"></div>');
    h += fieldHtml("Intensity", sliderHtml("lightIntensity", d.light.intensity, 0, 60, 1, v=>Math.round(v)));
    h += fieldHtml("Range", sliderHtml("lightRange", d.light.range, 2, 60, 1, v=>Math.round(v)+" m"));
    if (d.type==="spotLight") h += fieldHtml("Cone angle", sliderHtml("lightAngle", d.light.angle, 10, 120, 1, v=>Math.round(v)+"°"));
  }
  if (d.tag==="trampoline")
    h += fieldHtml("Bounce power", sliderHtml("tagPower", d.tagData.power||16, 6, 30, 1, v=>Math.round(v)));
  if (d.tag==="sound"){
    h += fieldHtml("Tone (Hz)", sliderHtml("tagTone", d.tagData.tone||660, 200, 1400, 20, v=>Math.round(v)+" Hz"));
    h += '<div class="btn-row"><button type="button" class="btn" id="soundPreview">▶ Preview sound</button></div>';
  }
  h += '<div class="section-title">Behaviour</div>';
  h += '<label class="check-row"><input type="checkbox" id="inspCollide"'+(d.solid?" checked":"")+'> Can collide (solid in Play)</label>';
  h += '<label class="check-row"><input type="checkbox" id="inspAnchored"'+(d.anchored?" checked":"")+'> Anchored (off = falls in Play)</label>';
  h += '<label class="check-row"><input type="checkbox" id="inspVisible"'+(d.visible?" checked":"")+'> Visible</label>';
  h += '<label class="check-row"><input type="checkbox" id="inspShadow"'+(d.castShadow?" checked":"")+'> Cast shadow</label>';
  h += '<div class="section-title">Script Block (no code)</div>';
  h += fieldHtml("Event — when it runs", '<select id="scriptBlockEvent">' +
    SCRIPT_EVENTS.map(a=>'<option value="'+a[0]+'"'+((d.scriptBlock.event||"touch")===a[0]?" selected":"")+'>'+a[1]+'</option>').join("") + '</select>');
  h += fieldHtml("Action — what happens", '<select id="scriptBlockAction">' +
    SCRIPT_ACTIONS.map(a=>'<option value="'+a[0]+'"'+(d.scriptBlock.action===a[0]?" selected":"")+'>'+a[1]+'</option>').join("") + '</select>');
  h += '<div id="scriptTimerFields"'+((d.scriptBlock.event==="timer")?"":' class="hidden"')+'>' +
    fieldHtml("Timer — every how many seconds", '<input type="number" id="scriptBlockSeconds" min="1" max="300" value="'+(d.scriptBlock.seconds||5)+'" style="width:100%">') +
    '<label class="check-row"><input type="checkbox" id="scriptBlockRepeat"'+(d.scriptBlock.repeat!==false?" checked":"")+'> Repeat (off = run once)</label></div>';
  h += '<p class="hint" id="scriptEventHint">' +
    (d.scriptBlock.event==="join" ? "Runs once when the game starts — good for a welcome message." :
     d.scriptBlock.event==="timer" ? "Runs on a timer in Play, no touching needed." :
     "Runs when the player steps on this part.") + '</p>';
  h += fieldHtml("Coins amount", '<input type="number" id="scriptBlockValue" min="1" max="999" value="'+(d.scriptBlock.value||5)+'" style="width:100%">');
  h += fieldHtml("Message text", '<input type="text" id="scriptBlockText" placeholder="e.g. You win!" style="width:100%">');
  h += '<div class="section-title">Script Editor (JavaScript, runs in Play)</div>';
  h += '<textarea id="scriptEditor" spellcheck="false" placeholder="// obj.rotation.y += dt;"></textarea>';
  h += '<div class="chip-row">' +
    '<button type="button" class="chip" data-preset="spin">Spin</button>' +
    '<button type="button" class="chip" data-preset="bob">Bob up/down</button>' +
    '<button type="button" class="chip" data-preset="key">Move on keys</button>' +
    '<button type="button" class="chip" id="scriptCheck">Check script</button></div>';
  h += '<p class="hint">API: obj.position · obj.rotation · obj.scale · obj.startY · dt · time · input.up/down/left/right/jump · log("msg") → Output (Test tab). Errors stop only this script.</p>';
  h += '<div class="btn-row"><button type="button" class="btn" id="inspFocus">Focus</button>' +
    '<button type="button" class="btn" id="inspDup">Duplicate</button>' +
    '<button type="button" class="btn btn-danger" id="inspDel">Delete</button></div>';
  body.appendChild(el(h));

  const apply = ()=>{ const rt=runtime.get(d.id); if (rt) applyData(rt); };
  const nameInput = body.querySelector("#inspName"); nameInput.value = d.name;
  nameInput.addEventListener("input", ()=>{ d.name = nameInput.value; });
  nameInput.addEventListener("change", scheduleSave);
  body.querySelectorAll("[data-vec]").forEach(inp => inp.addEventListener("input", ()=>{
    const v = parseFloat(inp.value); if (isNaN(v)) return;
    d[inp.dataset.vec][+inp.dataset.axis] = inp.dataset.vec==="scale" ? Math.max(0.05,v) : v;
    apply(); scheduleSave();
  }));
  body.querySelectorAll("[data-step]").forEach(btn => bindHoldRepeat(btn, isFirst => {
    const [key, axis, delta] = btn.dataset.step.split(":");
    if (isFirst) pushHistory();
    d[key][+axis] = Math.round((d[key][+axis] + parseFloat(delta))*100)/100;
    if (key==="scale") d[key][+axis] = Math.max(0.05, d[key][+axis]);
    apply(); scheduleSave(); updateDragReadout();
    const inp = body.querySelector('[data-vec="'+key+'"][data-axis="'+axis+'"]');
    if (inp) inp.value = +d[key][+axis].toFixed(3);
  }));
  const colorInput = body.querySelector("#inspColor");
  if (colorInput) colorInput.addEventListener("input", ()=>{
    d.color = colorInput.value;
    body.querySelector("#inspColorHex").textContent = d.color;
    apply(); scheduleSave();
  });
  body.querySelectorAll("[data-swatch]").forEach(b => b.addEventListener("click", ()=>{
    pushHistory(); d.color = b.dataset.swatch; apply(); scheduleSave(); renderSheet("edit");
  }));
  const matSel = body.querySelector("#inspMaterial");
  if (matSel) matSel.addEventListener("change", ()=>{
    pushHistory(); applyMaterialTo([d], matSel.value); scheduleSave(); renderSheet("edit");
  });
  const fmtMap = { transparency:v=>Math.round(v)+"%", emissive:v=>(+v).toFixed(2),
    lightIntensity:v=>Math.round(v), lightRange:v=>Math.round(v)+" m", lightAngle:v=>Math.round(v)+"°",
    tagPower:v=>Math.round(v), tagTone:v=>Math.round(v)+" Hz" };
  body.querySelectorAll("[data-slider]").forEach(inp => inp.addEventListener("input", ()=>{
    const key = inp.dataset.slider, v = parseFloat(inp.value);
    if (key==="transparency") d.opacity = 1 - v/100;
    else if (key==="lightIntensity") d.light.intensity = v;
    else if (key==="lightRange") d.light.range = v;
    else if (key==="lightAngle") d.light.angle = v;
    else if (key==="tagPower") d.tagData.power = v;
    else if (key==="tagTone") d.tagData.tone = v;
    else d[key] = v;
    const valEl = body.querySelector('[data-val="'+key+'"]');
    if (valEl) valEl.textContent = fmtMap[key](v);
    apply(); scheduleSave();
  }));
  const lightColor = body.querySelector("#inspLightColor");
  if (lightColor) lightColor.addEventListener("input", ()=>{ d.light.color = lightColor.value; apply(); scheduleSave(); });
  const preview = body.querySelector("#soundPreview");
  if (preview) preview.addEventListener("click", ()=>playTone(d.tagData.tone||660));
  body.querySelector("#inspCollide").addEventListener("change", e=>{ d.solid = e.target.checked; scheduleSave(); });
  body.querySelector("#inspAnchored").addEventListener("change", e=>{ d.anchored = e.target.checked; scheduleSave(); });
  body.querySelector("#inspVisible").addEventListener("change", e=>{ d.visible = e.target.checked; apply(); scheduleSave(); });
  body.querySelector("#inspShadow").addEventListener("change", e=>{ d.castShadow = e.target.checked; apply(); scheduleSave(); });
  body.querySelector("#scriptBlockEvent").addEventListener("change", e=>{
    d.scriptBlock.event = e.target.value; scheduleSave();
    logInfo("Script block event on " + d.name + ": " + e.target.value);
    renderSheet("edit");
  });
  body.querySelector("#scriptBlockSeconds").addEventListener("change", e=>{
    d.scriptBlock.seconds = clamp(parseInt(e.target.value,10)||5,1,300);
    e.target.value = d.scriptBlock.seconds; scheduleSave();
  });
  body.querySelector("#scriptBlockRepeat").addEventListener("change", e=>{
    d.scriptBlock.repeat = e.target.checked; scheduleSave();
  });
  body.querySelector("#scriptBlockAction").addEventListener("change", e=>{
    pushHistory(); d.scriptBlock.action = e.target.value; scheduleSave();
    logInfo("Script block on " + d.name + ": " + e.target.value);
  });
  body.querySelector("#scriptBlockValue").addEventListener("change", e=>{
    d.scriptBlock.value = clamp(parseInt(e.target.value,10)||5,1,999); scheduleSave();
  });
  const sbText = body.querySelector("#scriptBlockText"); sbText.value = d.scriptBlock.text || "";
  sbText.addEventListener("input", ()=>{ d.scriptBlock.text = sbText.value; scheduleSave(); });
  const scriptEd = body.querySelector("#scriptEditor"); scriptEd.value = d.script || "";
  scriptEd.addEventListener("input", ()=>{ d.script = scriptEd.value; scheduleSave(); });
  const PRESETS = {
    spin:"// Spin around Y axis\nobj.rotation.y += dt * 1.6;",
    bob:"// Bob up and down\nobj.position.y = obj.startY + Math.sin(time * 2.2) * 0.45;",
    key:"// Move with WASD / arrows\nconst speed = 6;\nif (input.left) obj.position.x -= speed * dt;\nif (input.right) obj.position.x += speed * dt;\nif (input.up) obj.position.z += speed * dt;\nif (input.down) obj.position.z -= speed * dt;",
  };
  body.querySelectorAll("[data-preset]").forEach(b => b.addEventListener("click", ()=>{
    pushHistory(); d.script = PRESETS[b.dataset.preset]; scriptEd.value = d.script; scheduleSave();
    studioToast("Script inserted. Press Play to run it.");
  }));
  body.querySelector("#scriptCheck").addEventListener("click", ()=>{
    try {
      new Function("obj","dt","time","input","log", d.script || "");
      studioToast("Script OK — no syntax errors.");
      logOk("Script check passed: " + d.name);
    } catch(e){
      studioToast("Script error: " + e.message);
      logError("Script error in " + d.name + ": " + e.message);
    }
  });
  body.querySelector("#inspFocus").addEventListener("click", ()=>{ focusParts([d]); closeSheet(); });
  body.querySelector("#inspDup").addEventListener("click", duplicateSelection);
  body.querySelector("#inspDel").addEventListener("click", deleteSelection);
}

/* ----- Test: play solo / server bot, avatar, output, animation ----- */
let previewChar = null, pose = { armL:0, armR:0, legL:0, legR:0, head:0 }, poseAnim = null;
function renderTest(body){
  body.appendChild(el(
    '<div class="btn-row"><button type="button" class="btn btn-accent" id="playSoloBtn">▶ Play Solo</button>' +
    '<button type="button" class="btn" id="playServerBtn">▶ Server Test (bot)</button></div>' +
    '<p class="hint">Play Solo tests your world as one player. Server Test adds a dummy bot player wandering the world, so you can check spawn, collisions and space. Real online rooms run in NexaPlay Play.</p>' +
    '<div class="section-title">Avatar / Character Settings</div>' +
    fieldHtml("Walk speed", sliderHtml("walkSpeed", state.avatar.walkSpeed, 2, 20, 0.5, v=>(+v).toFixed(1))) +
    fieldHtml("Jump power", sliderHtml("jumpPower", state.avatar.jumpPower, 3, 20, 0.2, v=>(+v).toFixed(1))) +
    fieldHtml("Health", sliderHtml("health", state.avatar.health, 10, 500, 10, v=>Math.round(v))) +
    '<div class="section-title">Output</div>' +
    '<div id="outputLog"></div>' +
    '<div class="btn-row"><button type="button" class="btn" id="clearOutputBtn">Clear output</button>' +
    '<span class="hint" id="statsLine" style="align-self:center"></span></div>' +
    '<div class="section-title">Animation Editor (basic poses)</div>' +
    '<p class="hint">Show the preview character, move the pose sliders, save keyframes, then play the animation. Keyframes are saved in the world.</p>' +
    '<div class="btn-row"><button type="button" class="btn" id="previewBtn">'+(previewChar?"Hide preview character":"Show preview character")+'</button></div>' +
    ["armL","armR","legL","legR","head"].map(k =>
      '<div class="pose-row"><label>'+({armL:"Left arm",armR:"Right arm",legL:"Left leg",legR:"Right leg",head:"Head turn"})[k]+'</label>' +
      '<input type="range" data-pose="'+k+'" min="-160" max="160" step="5" value="'+pose[k]+'">' +
      '<span class="val" data-pose-val="'+k+'">'+pose[k]+'°</span></div>').join("") +
    '<div class="btn-row"><button type="button" class="btn" id="addKeyframeBtn">+ Keyframe ('+state.animation.keyframes.length+')</button>' +
    '<button type="button" class="btn" id="playAnimBtn">▶ Play animation</button>' +
    '<button type="button" class="btn btn-danger" id="clearAnimBtn">Clear</button></div>'
  ));
  body.querySelector("#playSoloBtn").addEventListener("click", ()=>{ closeSheet(); startPlay(false); });
  body.querySelector("#playServerBtn").addEventListener("click", ()=>{ closeSheet(); startPlay(true); });
  const fmt = { walkSpeed:v=>(+v).toFixed(1), jumpPower:v=>(+v).toFixed(1), health:v=>Math.round(v) };
  body.querySelectorAll("[data-slider]").forEach(inp => inp.addEventListener("input", ()=>{
    state.avatar[inp.dataset.slider] = parseFloat(inp.value);
    body.querySelector('[data-val="'+inp.dataset.slider+'"]').textContent = fmt[inp.dataset.slider](inp.value);
    scheduleSave();
  }));
  const out = body.querySelector("#outputLog");
  for (const line of outputLines){
    const div = document.createElement("div");
    div.className = "log-" + line.kind;
    div.textContent = "[" + line.t.toTimeString().slice(0,8) + "] " + line.msg;
    out.appendChild(div);
  }
  out.scrollTop = out.scrollHeight;
  body.querySelector("#clearOutputBtn").addEventListener("click", ()=>{ outputLines.length=0; out.innerHTML=""; });
  body.querySelector("#statsLine").textContent =
    state.objects.length + " parts · FPS " + Math.round(engine.getFps());
  body.querySelector("#previewBtn").addEventListener("click", ()=>{
    if (previewChar){ disposeCharacter(previewChar); previewChar = null; }
    else {
      const o = insertOrigin();
      previewChar = makeCharacter({ shirt:"#2563eb", pants:"#374151", skin:"#f2c79b", hair:"#3b2a1a" });
      previewChar.root.position.set(o[0], o[1], o[2]);
      applyPose(previewChar, pose);
      camera.target.set(o[0], o[1]+1.2, o[2]); camera.radius = 9;
      logInfo("Preview character shown. Pose it with the sliders.");
    }
    renderSheet("test");
  });
  body.querySelectorAll("[data-pose]").forEach(inp => inp.addEventListener("input", ()=>{
    pose[inp.dataset.pose] = parseInt(inp.value,10);
    body.querySelector('[data-pose-val="'+inp.dataset.pose+'"]').textContent = pose[inp.dataset.pose] + "°";
    if (previewChar) applyPose(previewChar, pose);
  }));
  body.querySelector("#addKeyframeBtn").addEventListener("click", ()=>{
    pushHistory();
    state.animation.keyframes.push(clone(pose));
    scheduleSave(); renderSheet("test");
    logOk("Keyframe " + state.animation.keyframes.length + " saved.");
  });
  body.querySelector("#playAnimBtn").addEventListener("click", ()=>{
    if (!previewChar){ studioToast("Show the preview character first."); return; }
    if (state.animation.keyframes.length<2){ studioToast("Save at least 2 keyframes."); return; }
    poseAnim = { t:0 };
    logInfo("Playing animation (" + state.animation.keyframes.length + " keyframes, looping). Hide preview to stop.");
  });
  body.querySelector("#clearAnimBtn").addEventListener("click", ()=>{
    pushHistory(); state.animation.keyframes = []; poseAnim = null; scheduleSave(); renderSheet("test");
  });
}
function applyPose(char, p){
  char.armL.rotation.x = rad(p.armL); char.armR.rotation.x = rad(p.armR);
  char.legL.rotation.x = rad(p.legL); char.legR.rotation.x = rad(p.legR);
  char.head.rotation.y = rad(p.head);
}

/* ----- View: lighting service + terrain ----- */
function renderView(body){
  const env = state.env;
  const hh = Math.floor(env.timeOfDay), mm = Math.floor((env.timeOfDay-hh)*60);
  const timeLabel = String(hh).padStart(2,"0")+":"+String(mm).padStart(2,"0");
  body.appendChild(el(
    '<div class="section-title">Lighting</div>' +
    fieldHtml("ClockTime — " + timeLabel, sliderHtml("timeOfDay", env.timeOfDay, 0, 24, 0.1, v=>{
      const H=Math.floor(v), M=Math.floor((v-H)*60);
      return String(H).padStart(2,"0")+":"+String(M).padStart(2,"0"); })) +
    '<label class="check-row"><input type="checkbox" id="fogOn"'+(env.fogOn?" checked":"")+'> Fog on</label>' +
    fieldHtml("Fog density", sliderHtml("fog", env.fog*1000, 0, 30, 0.5, v=>(+v).toFixed(1))) +
    fieldHtml("Ambient light", sliderHtml("ambient", env.ambient, 0, 2, 0.05, v=>(+v).toFixed(2))) +
    fieldHtml("Sky colour", '<div class="color-row"><input type="color" id="skyColor" value="'+(env.skyColor||"#73aee6")+'">' +
      '<button type="button" class="btn" id="skyAuto">Auto sky</button></div>') +
    '<label class="check-row"><input type="checkbox" id="shadowsOn"'+(env.shadows?" checked":"")+'> Shadows</label>' +
    '<label class="check-row"><input type="checkbox" id="rainOn"'+(env.rain?" checked":"")+'> Rain</label>' +
    '<label class="check-row"><input type="checkbox" id="gridOn"'+(env.grid?" checked":"")+'> Editor grid</label>' +
    fieldHtml("Graphics quality", '<div class="chip-row">' +
      ["low","medium","high"].map(q=>'<button type="button" class="chip'+(env.preset===q?" active":"")+'" data-quality="'+q+'">'+q[0].toUpperCase()+q.slice(1)+'</button>').join("") + '</div>') +
    '<div class="section-title">Editor snap</div>' +
    '<p class="hint">How far Move / Scale drags and steps jump. Rotate snap: 0.1 → 5°, 0.5 → 15°, 1 → 30°.</p>' +
    '<div class="chip-row">' +
      [0.1,0.5,1].map(v=>'<button type="button" class="chip'+(snapSize===v?" active":"")+'" data-snap="'+v+'">Snap '+v+'</button>').join("") + '</div>' +
    '<div class="section-title">Terrain</div>' +
    '<div class="chip-row">' +
      [["off","Off"],["raise","Raise"],["lower","Lower"],["paint","Paint"]].map(t =>
        '<button type="button" class="chip'+(terrainTool===t[0]?" active":"")+'" data-terrain="'+t[0]+'">'+t[1]+'</button>').join("") + '</div>' +
    '<p class="hint">Pick Raise / Lower / Paint, close this sheet, then tap the ground. Or apply at the camera centre:</p>' +
    fieldHtml("Brush size", sliderHtml("brush", brushSize, 1, 16, 1, v=>Math.round(v)+" m")) +
    '<div class="chip-row">' +
      [2,4,8,12,16].map(v=>'<button type="button" class="chip'+(brushSize===v?" active":"")+'" data-brush="'+v+'">'+v+' m</button>').join("") + '</div>' +
    fieldHtml("Paint colour", '<div class="color-row"><input type="color" id="paintColor" value="'+paintColor+'"></div>') +
    '<div class="btn-row"><button type="button" class="btn" id="brushCentre">Apply at centre</button>' +
    '<button type="button" class="btn" id="terrainReset">Reset terrain</button></div>' +
    '<label class="check-row"><input type="checkbox" id="flatTerrain"'+(state.terrainFlat?" checked":"")+'> Flat terrain (off = seed hills)</label>' +
    '<div class="section-title">Studio</div>' +
    '<div class="btn-row"><button type="button" class="btn" id="themeToggle">White / dark theme</button>' +
    '<button type="button" class="btn" id="camReset">Reset camera</button></div>'
  ));
  body.querySelectorAll("[data-slider]").forEach(inp => inp.addEventListener("input", ()=>{
    const key = inp.dataset.slider, v = parseFloat(inp.value);
    if (key==="fog") state.env.fog = v/1000;
    else if (key==="brush"){ brushSize = v; saveEditorPrefs();
      body.querySelectorAll("[data-brush]").forEach(b =>
        b.classList.toggle("active", parseFloat(b.dataset.brush)===brushSize)); }
    else state.env[key] = v;
    const valEl = body.querySelector('[data-val="'+key+'"]');
    if (valEl){
      if (key==="timeOfDay"){
        const H=Math.floor(v), M=Math.floor((v-H)*60);
        valEl.textContent = String(H).padStart(2,"0")+":"+String(M).padStart(2,"0");
      } else if (key==="fog") valEl.textContent = v.toFixed(1);
      else if (key==="brush") valEl.textContent = Math.round(v)+" m";
      else valEl.textContent = v.toFixed(2);
    }
    applyEnvironment(); scheduleSave();
  }));
  body.querySelector("#fogOn").addEventListener("change", e=>{ state.env.fogOn=e.target.checked; applyEnvironment(); scheduleSave(); });
  body.querySelector("#skyColor").addEventListener("input", e=>{ state.env.skyColor=e.target.value; applyEnvironment(); scheduleSave(); });
  body.querySelector("#skyAuto").addEventListener("click", ()=>{ state.env.skyColor=null; applyEnvironment(); scheduleSave(); studioToast("Sky back to auto (follows ClockTime)."); });
  body.querySelector("#shadowsOn").addEventListener("change", e=>{
    state.env.shadows=e.target.checked; applyEnvironment();
    for (const rt of runtime.values()) applyData(rt);
    scheduleSave();
  });
  body.querySelector("#rainOn").addEventListener("change", e=>{ state.env.rain=e.target.checked; applyEnvironment(); scheduleSave(); });
  body.querySelector("#gridOn").addEventListener("change", e=>{ state.env.grid=e.target.checked; applyEnvironment(); scheduleSave(); });
  body.querySelectorAll("[data-quality]").forEach(b => b.addEventListener("click", ()=>{
    pushHistory(); applyPreset(b.dataset.quality); scheduleSave(); renderSheet("view");
    logOk("Graphics quality: " + b.dataset.quality);
  }));
  body.querySelectorAll("[data-terrain]").forEach(b => b.addEventListener("click", ()=>{
    terrainTool = b.dataset.terrain; renderSheet("view");
    if (terrainTool!=="off") studioToast("Terrain " + terrainTool + " armed — close sheet and tap the ground.");
  }));
  body.querySelectorAll("[data-snap]").forEach(b => b.addEventListener("click", ()=>{
    setSnapSize(parseFloat(b.dataset.snap));
    studioToast("Snap " + snapSize + " — drags and steps jump by " + snapSize + ".");
  }));
  body.querySelectorAll("[data-brush]").forEach(b => b.addEventListener("click", ()=>{
    brushSize = parseFloat(b.dataset.brush); saveEditorPrefs(); renderSheet("view");
  }));
  body.querySelector("#paintColor").addEventListener("input", e=>{ paintColor = e.target.value; });
  body.querySelector("#brushCentre").addEventListener("click", ()=>{
    if (terrainTool==="off"){ studioToast("Pick Raise, Lower or Paint first."); return; }
    applyTerrainBrush(camera.target.x, camera.target.z);
  });
  body.querySelector("#terrainReset").addEventListener("click", ()=>{
    pushHistory(); state.terrain = { edits:{}, paint:{} };
    buildTerrain(); scheduleSave(); studioToast("Terrain reset.");
  });
  body.querySelector("#flatTerrain").addEventListener("change", e=>{
    pushHistory(); state.terrainFlat = e.target.checked; buildTerrain(); scheduleSave();
    logInfo("Terrain mode: " + (state.terrainFlat ? "flat" : "seed hills"));
  });
  body.querySelector("#themeToggle").addEventListener("click", toggleTheme);
  body.querySelector("#camReset").addEventListener("click", ()=>{
    camera.alpha = rad(138); camera.beta = rad(55); camera.radius = 24;
    camera.target.set(0,1.2,0); closeSheet();
  });
}
function toggleTheme(){
  const dark = document.body.classList.toggle("dark");
  try { localStorage.setItem("nexastudio-theme", dark?"dark":"white"); } catch(e){}
  logInfo("Theme: " + (dark?"dark":"white"));
}

/* ----- Hold-to-repeat for stepper buttons (touch friendly) -----
   fn(isFirst): first step happens on press; holding repeats after 380ms,
   then every 90ms. Callers push ONE history entry on isFirst, so a whole
   hold is a single Undo. Keyboard Enter/Space (click without pointer) works. */
function bindHoldRepeat(btn, fn){
  let delayTimer = null, repeatTimer = null, lastPointerAt = 0;
  let startAt = 0, applied = 0;
  const stop = ()=>{ clearTimeout(delayTimer); clearInterval(repeatTimer);
    delayTimer = repeatTimer = null; startAt = 0; };
  /* Catch-up by elapsed time: on a slow phone the render loop can starve
     timers, so count steps from hold duration, not timer firings. */
  const catchUp = ()=>{
    if (!startAt) return;
    const held = performance.now() - startAt;
    if (held < 380) return;
    const desired = 1 + Math.floor((held - 380) / 90) + 1;
    while (applied < desired && applied < 200){ fn(false); applied++; }
  };
  btn.addEventListener("pointerdown", e=>{
    if (e.button !== undefined && e.button > 0) return;
    e.preventDefault();
    lastPointerAt = performance.now();
    try { btn.setPointerCapture(e.pointerId); } catch(err){}
    stop();
    startAt = performance.now(); applied = 1;
    fn(true);
    delayTimer = setTimeout(()=>{ catchUp();
      repeatTimer = setInterval(catchUp, 90); }, 380);
  });
  btn.addEventListener("pointerup", ()=>{
    lastPointerAt = performance.now(); catchUp(); stop();
  });
  ["pointercancel","lostpointercapture"].forEach(ev =>
    btn.addEventListener(ev, ()=>{ lastPointerAt = performance.now(); stop(); }));
  btn.addEventListener("contextmenu", e=>e.preventDefault());
  btn.addEventListener("click", e=>{
    if (performance.now() - lastPointerAt < 700) return; /* already handled on pointerdown */
    fn(true);
  });
}

/* ----- Transform step bar ----- */
function renderStepBar(){
  const bar = $("#stepBar");
  const parts = selectedParts();
  const axes = ["X","Y","Z"];
  let h = "";
  if (mode==="move") h = axes.map(a =>
    '<button type="button" data-xform="move:'+a+':-1">'+a+'−</button><button type="button" data-xform="move:'+a+':1">'+a+'+</button>').join("");
  else if (mode==="scale") h = axes.map(a =>
    '<button type="button" data-xform="scale:'+a+':-1">'+a+'−</button><button type="button" data-xform="scale:'+a+':1">'+a+'+</button>').join("");
  else h = (parts.length>1 ? ["Y"] : axes).map(a =>
    '<button type="button" data-xform="rotate:'+a+':-1">'+a+'⟲</button><button type="button" data-xform="rotate:'+a+':1">'+a+'⟳</button>').join("");
  h += '<button type="button" data-xform="copy">Copy</button><button type="button" data-xform="paste">Paste</button>' +
       '<button type="button" data-xform="dup">Dup</button><button type="button" data-xform="del">Del</button>';
  bar.innerHTML = h;
  bar.querySelectorAll("[data-xform]").forEach(b => bindHoldRepeat(b, isFirst => {
    const [op, axis, dir] = b.dataset.xform.split(":");
    if (op==="copy"){ if (isFirst) copySelection(); return; }
    if (op==="paste"){ if (isFirst) pasteSelection(); return; }
    if (op==="dup"){ if (isFirst) duplicateSelection(); return; }
    if (op==="del"){ if (isFirst) deleteSelection(); return; }
    transformSelection(op, axis, parseInt(dir,10), !isFirst);
  }));
}
function transformSelection(op, axis, dir, skipHistory){
  const parts = selectedParts();
  if (!parts.length) return;
  if (!skipHistory) pushHistory();
  const ai = "XYZ".indexOf(axis);
  if (op==="move"){
    for (const d of parts){ d.pos[ai] = Math.round((d.pos[ai]+dir*snapSize)*100)/100; }
  } else if (op==="scale"){
    if (parts.length>1){
      const c = partsCenter(parts), f = dir>0 ? 1.15 : 1/1.15;
      for (const d of parts){
        d.pos[ai] = c[ai] + (d.pos[ai]-c[ai])*f;
        d.scale[ai] = Math.max(0.05, d.scale[ai]*f);
      }
    } else {
      const step = snapSize===0.1 ? 0.1 : 0.25;
      parts[0].scale[ai] = Math.max(0.05, Math.round((parts[0].scale[ai]+dir*step)*100)/100);
    }
  } else if (op==="rotate"){
    const deg = dir * rotateSnapDeg();
    if (parts.length>1 && axis==="Y"){
      const c = partsCenter(parts), a = rad(deg);
      const cos = Math.cos(a), sin = Math.sin(a);
      for (const d of parts){
        const dx = d.pos[0]-c[0], dz = d.pos[2]-c[2];
        d.pos[0] = c[0] + dx*cos + dz*sin;
        d.pos[2] = c[2] - dx*sin + dz*cos;
        d.rot[1] = (d.rot[1] + deg) % 360;
      }
    } else {
      for (const d of parts) d.rot[ai] = (d.rot[ai] + deg) % 360;
    }
  }
  for (const d of parts){ const rt=runtime.get(d.id); if (rt) applyData(rt); }
  scheduleSave(); updateDragReadout();
  if (openTabName==="edit" && !skipHistory) renderSheet("edit");
}

/* ---------------- Character (original blocky avatar) ---------------- */
function makeCharacter(colors){
  const root = new BABYLON.TransformNode("char", scene);
  const B = BABYLON.MeshBuilder;
  const part = (mesh, parent, x,y,z, color)=>{
    mesh.parent = parent; mesh.position.set(x,y,z);
    mesh.material = stdMat("cm"+Math.random(), color);
    mesh.castShadow = true; mesh.isPickable = false;
    if (shadowGen) shadowGen.addShadowCaster(mesh);
    return mesh;
  };
  const torso = part(B.CreateBox("torso",{width:0.95,height:1.05,depth:0.5},scene), root, 0,1.35,0, colors.shirt);
  const headPivot = new BABYLON.TransformNode("headPivot",scene); headPivot.parent=root; headPivot.position.set(0,1.9,0);
  part(B.CreateBox("head",{width:0.72,height:0.68,depth:0.66},scene), headPivot, 0,0.34,0, colors.skin);
  part(B.CreateBox("hair",{width:0.78,height:0.22,depth:0.72},scene), headPivot, 0,0.72,-0.02, colors.hair);
  part(B.CreateBox("eyeL",{width:0.09,height:0.13,depth:0.03},scene), headPivot, -0.16,0.36,0.34, "#16161c");
  part(B.CreateBox("eyeR",{width:0.09,height:0.13,depth:0.03},scene), headPivot, 0.16,0.36,0.34, "#16161c");
  part(B.CreateBox("smile",{width:0.3,height:0.05,depth:0.03},scene), headPivot, 0,0.14,0.34, "#16161c");
  const mkLimb = (x,y,w,len,color)=>{
    const pivot = new BABYLON.TransformNode("limb",scene);
    pivot.parent = root; pivot.position.set(x,y,0);
    part(B.CreateBox("limbMesh",{width:w,height:len,depth:w},scene), pivot, 0,-len/2,0, color);
    return pivot;
  };
  const armL = mkLimb(-0.66,1.82,0.34,0.95,colors.shirt);
  const armR = mkLimb(0.66,1.82,0.34,0.95,colors.shirt);
  const legL = mkLimb(-0.26,0.85,0.4,0.85,colors.pants);
  const legR = mkLimb(0.26,0.85,0.4,0.85,colors.pants);
  return { root, head:headPivot, armL, armR, legL, legR, torso };
}
function disposeCharacter(char){
  char.root.getChildMeshes().forEach(m=>{ if (shadowGen) shadowGen.removeShadowCaster(m); m.dispose(false,true); });
  char.root.dispose();
}
function animateCharacter(char, t, speed, airborne, sitting){
  if (sitting){
    char.legL.rotation.x = rad(-88); char.legR.rotation.x = rad(-88);
    char.armL.rotation.x = rad(-18); char.armR.rotation.x = rad(-18);
    return;
  }
  if (airborne){
    char.armL.rotation.x = rad(-150); char.armR.rotation.x = rad(-150);
    char.legL.rotation.x = rad(-25); char.legR.rotation.x = rad(20);
    return;
  }
  const swing = clamp(speed/7,0,1.4) * 0.75;
  const s = Math.sin(t*9) * swing;
  char.armL.rotation.x = s; char.armR.rotation.x = -s;
  char.legL.rotation.x = -s; char.legR.rotation.x = s;
}

/* ---------------- Sound (WebAudio tones, original) ---------------- */
let audioCtx = null;
function playTone(freq, seconds){
  try {
    audioCtx = audioCtx || new (window.AudioContext||window.webkitAudioContext)();
    if (audioCtx.state==="suspended") audioCtx.resume();
    const o = audioCtx.createOscillator(), g = audioCtx.createGain();
    o.type = "sine"; o.frequency.value = freq || 660;
    g.gain.setValueAtTime(0.16, audioCtx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + (seconds||0.35));
    o.connect(g).connect(audioCtx.destination);
    o.start(); o.stop(audioCtx.currentTime + (seconds||0.35));
  } catch(e){ logWarn("Sound unavailable: " + e.message); }
}

/* ---------------- Play test ---------------- */
const keys = {};
const joyVec = { x:0, y:0 };
let player = null, bot = null;
let coinsCollected = 0, coinsTotal = 0, health = 100;
let respawnPoint = null, spawnPoint = null;
const collectedCoins = new Set(), firedBlocks = new Set(), soundCooldown = new Map();
let playScripts = [], playTime = 0, editorCamState = null;
let scriptTimers = [];   // { data, nextAt } for timer/join script blocks
let scriptEventsFired = 0;
let scriptClockStart = 0; // wall-clock: "every 5 seconds" means real seconds,
                          // even when a slow phone caps the frame dt
let doorStates = [], fallingParts = [];
function showToast(msg){
  const t = $("#toast");
  t.textContent = msg; t.classList.remove("hidden");
  clearTimeout(showToast._t);
  showToast._t = setTimeout(()=>t.classList.add("hidden"), 2800);
  logInfo(msg);
}
function updateHud(){
  $("#coinHud").textContent = "Coins " + coinsCollected + " / " + coinsTotal;
  $("#healthHud").textContent = "Health " + Math.max(0, Math.round(health));
}
function compileScripts(){
  playScripts = [];
  for (const d of state.objects){
    if (!d.script || !d.script.trim()) continue;
    const rt = runtime.get(d.id); if (!rt) continue;
    try {
      const fn = new Function("obj","dt","time","input","log", d.script);
      playScripts.push({ data:d, fn, dead:false, obj:{
        name:d.name, position:rt.root.position, rotation:rt.root.rotation,
        scale:rt.root.scaling, startY:d.pos[1], mesh:rt.root }});
    } catch(e){ logError("Script compile error in " + d.name + ": " + e.message); }
  }
  if (playScripts.length) logInfo(playScripts.length + " object script(s) running.");
}
function findSpawn(){
  const s = state.objects.find(o=>o.type==="playerStart" || o.tag==="spawn");
  if (s) return { x:s.pos[0], y:Math.max(groundHeightAt(s.pos[0],s.pos[2]), s.pos[1]||0), z:s.pos[2], yaw:rad(s.rot[1]||0) };
  return { x:0, y:groundHeightAt(0,8), z:8, yaw:Math.PI };
}
/* Run one script block's action. Shared by touch / timer / join events.
   Returns "respawned" when the player was moved (caller should stop). */
function fireScriptBlock(d, source){
  const sb = d.scriptBlock;
  if (!sb || sb.action==="none" || !player) return null;
  scriptEventsFired++;
  logInfo("Script block [" + source + "] " + d.name + ": " + sb.action);
  const p = player.mesh.position;
  if (sb.action==="coins"){
    coinsCollected += sb.value||5; updateHud(); playTone(880,0.2);
    showToast("+" + (sb.value||5) + " coins!");
  } else if (sb.action==="message"){
    showToast(sb.text || d.name);
  } else if (sb.action==="teleportSpawn"){
    p.set(spawnPoint.x, spawnPoint.y+0.1, spawnPoint.z); player.velY = 0;
    showToast("Teleported to spawn"); playTone(600,0.2);
  } else if (sb.action==="kill"){
    health = 0; updateHud(); respawn(sb.text || "Respawned");
    return "respawned";
  } else if (sb.action==="win"){
    showToast("🏆 " + (sb.text || "You win!")); playTone(784,0.3);
    setTimeout(()=>playTone(1046,0.4), 220);
    logOk("Win triggered by " + d.name);
  }
  return null;
}
function scheduleScriptEvents(){
  scriptTimers = [];
  scriptEventsFired = 0;
  scriptClockStart = performance.now();
  for (const d of state.objects){
    const sb = d.scriptBlock;
    if (!d.visible || !sb || sb.action==="none") continue;
    if (sb.event==="join") scriptTimers.push({ data:d, nextAt:0.7, once:true, source:"join" });
    else if (sb.event==="timer")
      scriptTimers.push({ data:d, nextAt:clamp(sb.seconds||5,1,300),
        once:sb.repeat===false, source:"timer" });
  }
  if (scriptTimers.length)
    logInfo(scriptTimers.length + " timer/join script block(s) armed.");
}
function updateScriptEvents(){
  const elapsed = (performance.now() - scriptClockStart) / 1000;
  for (const t of scriptTimers){
    if (elapsed < t.nextAt) continue;
    const sb = t.data.scriptBlock;
    t.nextAt = t.once ? Infinity : elapsed + clamp(sb.seconds||5,1,300);
    if (fireScriptBlock(t.data, t.source) === "respawned") return;
  }
}
function startPlay(withBot){
  if (playing) return;
  playing = true; serverTest = !!withBot;
  playTime = 0; coinsCollected = 0; health = state.avatar.health;
  collectedCoins.clear(); firedBlocks.clear(); soundCooldown.clear();
  coinsTotal = state.objects.filter(o=>o.tag==="coin" && o.visible).length;
  spawnPoint = findSpawn(); respawnPoint = clone(spawnPoint);
  const char = makeCharacter({ shirt:"#16a34a", pants:"#2563eb", skin:"#f2c79b", hair:"#3b2a1a" });
  char.root.position.set(spawnPoint.x, spawnPoint.y+0.05, spawnPoint.z);
  char.root.rotation.y = spawnPoint.yaw;
  player = { char, mesh:char.root, velY:0, grounded:false, sitting:null, climbing:false, inWater:false, walkT:0 };
  bot = null;
  if (serverTest){
    const bchar = makeCharacter({ shirt:"#ec4899", pants:"#374151", skin:"#e8b48c", hair:"#16161c" });
    bchar.root.position.set(spawnPoint.x+3, spawnPoint.y+0.05, spawnPoint.z);
    bot = { char:bchar, mesh:bchar.root, target:null, wait:0, velY:0, walkT:0 };
    logOk("Server test: bot player joined.");
    showToast("Bot player joined (server test)");
  }
  editorCamState = { alpha:camera.alpha, beta:camera.beta, radius:camera.radius, target:camera.target.clone() };
  camera.target.copyFrom(char.root.position).addInPlace(new BABYLON.Vector3(0,1.8,0));
  camera.radius = 10; camera.beta = rad(64);
  camera.alpha = Math.atan2(-Math.cos(spawnPoint.yaw), -Math.sin(spawnPoint.yaw));
  for (const rt of runtime.values()){
    for (const m of rt.markerMeshes) m.setEnabled(false);
    if (rt.data.type==="playerStart" || rt.data.type==="trigger" || rt.data.type==="sound") rt.root.setEnabled(false);
  }
  if (gridMesh) gridMesh.setEnabled(false);
  selBox.setEnabled(false); selFill.setEnabled(false); selRing.setEnabled(false);
  if (dragMove) setDragMove(false);
  camera.attachControl(canvas, true);
  $("#modeBar").classList.add("hidden"); $("#stepBar").classList.add("hidden");
  doorStates = state.objects.filter(o=>o.tag==="door" && o.visible)
    .map(d=>({ data:d, closed:d.rot[1], open:0 }));
  fallingParts = state.objects.filter(o=>!o.anchored && o.visible)
    .map(d=>({ data:d, velY:0 }));
  compileScripts();
  scheduleScriptEvents();
  $("#playHud").classList.remove("hidden");
  $("#viewportHint").classList.add("hidden");
  const btn = $("#playBtn");
  btn.innerHTML = "&#9632; Stop"; btn.classList.add("playing");
  closeSheet(); updateHud();
  logOk((serverTest?"Server test":"Play Solo") + " started — joystick/WASD move, JUMP/Space jump, Esc stop.");
  if (coinsTotal) showToast("Collect " + coinsTotal + " coins!");
}
function stopPlay(){
  if (!playing) return;
  playing = false; serverTest = false;
  if (player){ disposeCharacter(player.char); player = null; }
  if (bot){ disposeCharacter(bot.char); bot = null; }
  playScripts = []; doorStates = []; fallingParts = []; scriptTimers = [];
  for (const rt of runtime.values()){
    applyData(rt);
    for (const m of rt.markerMeshes) m.setEnabled(true);
  }
  if (editorCamState){
    camera.alpha = editorCamState.alpha; camera.beta = editorCamState.beta;
    camera.radius = editorCamState.radius; camera.target.copyFrom(editorCamState.target);
  }
  if (gridMesh) gridMesh.setEnabled(state.env.grid);
  $("#playHud").classList.add("hidden");
  $("#viewportHint").classList.remove("hidden");
  const btn = $("#playBtn");
  btn.innerHTML = "&#9654; Play"; btn.classList.remove("playing");
  refreshSelectionUI();
  logInfo("Back to editor. World unchanged. Coins: " + coinsCollected + "/" + coinsTotal);
}
function respawn(reason){
  if (!player) return;
  player.mesh.position.set(respawnPoint.x, respawnPoint.y+0.1, respawnPoint.z);
  player.velY = 0; player.sitting = null; health = state.avatar.health;
  updateHud();
  showToast(reason || "Respawned");
  playTone(320, 0.25);
}
function partAABB(d){
  /* manual AABB from data (hierarchy bounds are unreliable for scaled roots) */
  let sx=d.scale[0], sy=d.scale[1], sz=d.scale[2], cy=d.pos[1];
  if (d.type==="house"){ sx*=5.6; sy*=4.9; sz*=4.8; cy=d.pos[1]+sy/2; }
  else if (d.type==="tree"){ sx*=2.8; sy*=4.3; sz*=2.8; cy=d.pos[1]+sy/2; }
  else if (d.type==="coin"){ sx=0.9; sy=0.95; sz=0.9; }
  else if (d.type==="playerStart"){ sx=1.5; sy=1.8; sz=1.5; cy=d.pos[1]+0.9; }
  else if (d.type==="fire"||d.type==="smoke"||d.type==="sparks"){ sx=0.9; sy=1.4; sz=0.9; cy=d.pos[1]+0.7; }
  else if (d.type==="sound"){ sx=0.95; sy=0.95; sz=0.95; }
  const yaw=rad(d.rot[1]||0), cos=Math.abs(Math.cos(yaw)), sin=Math.abs(Math.sin(yaw));
  const hx=(cos*sx+sin*sz)/2, hz=(sin*sx+cos*sz)/2;
  const hy=sy/2 + (Math.abs(Math.sin(rad(d.rot[0]||0)))*sz + Math.abs(Math.sin(rad(d.rot[2]||0)))*sx)/4;
  return { min:new BABYLON.Vector3(d.pos[0]-hx, cy-hy, d.pos[2]-hz),
           max:new BABYLON.Vector3(d.pos[0]+hx, cy+hy, d.pos[2]+hz) };
}
function solidAABBs(){
  const boxes = [];
  for (const d of state.objects){
    if (!d.solid || !d.visible) continue;
    const bb = partAABB(d);
    boxes.push({ min:bb.min, max:bb.max, data:d });
  }
  return boxes;
}
let cachedSolids = [], solidsTimer = 0;
const overlaps = (p, bb, pad)=> p.x>bb.min.x-pad && p.x<bb.max.x+pad &&
  p.z>bb.min.z-pad && p.z<bb.max.z+pad && p.y+1.7>bb.min.y && p.y<bb.max.y+pad;
function updatePlayer(dt){
  if (!player) return;
  const input = {
    up:!!(keys["KeyW"]||keys["ArrowUp"]), down:!!(keys["KeyS"]||keys["ArrowDown"]),
    left:!!(keys["KeyA"]||keys["ArrowLeft"]), right:!!(keys["KeyD"]||keys["ArrowRight"]),
    jump:!!keys["Space"],
  };
  const p = player.mesh.position;
  /* behaviour zones */
  let ladder = null, water = null, seatNear = null;
  for (const d of state.objects){
    if (!d.visible || !d.tag) continue;
    if (d.tag==="ladder" && overlaps(p, partAABB(d), 0.55)) ladder = d;
    else if (d.tag==="water" && overlaps(p, partAABB(d), 0.1)) water = d;
    else if (d.tag==="seat" && Math.hypot(p.x-d.pos[0], p.z-d.pos[2])<0.85 &&
             Math.abs(p.y-(d.pos[1]+d.scale[1]/2))<1.1) seatNear = d;
  }
  player.inWater = !!water;
  player.climbing = !!ladder;
  if (player.sitting){
    if (input.jump){
      player.sitting = null; player.velY = state.avatar.jumpPower*0.75; p.y += 0.3;
      showToast("Stood up");
    } else {
      animateCharacter(player.char, playTime, 0, false, true);
      followCamera(dt); runPlayScripts(dt, input); return;
    }
  } else if (seatNear && player.grounded && !input.jump){
    player.sitting = seatNear;
    p.set(seatNear.pos[0], seatNear.pos[1]+seatNear.scale[1]/2+0.02, seatNear.pos[2]);
    player.mesh.rotation.y = rad(seatNear.rot[1]||0);
    player.velY = 0;
    showToast("Sitting. Tap JUMP to stand.");
    animateCharacter(player.char, playTime, 0, false, true);
    followCamera(dt); runPlayScripts(dt, input); return;
  }
  let mx = (input.right?1:0)-(input.left?1:0)+joyVec.x;
  let mz = (input.up?1:0)-(input.down?1:0)-joyVec.y;
  const len = Math.hypot(mx,mz);
  if (len>1){ mx/=len; mz/=len; }
  const fwd = camera.target.subtract(camera.position); fwd.y = 0; fwd.normalize();
  const right = new BABYLON.Vector3(-fwd.z,0,fwd.x);
  const move = right.scale(mx).add(fwd.scale(mz));
  const speed = state.avatar.walkSpeed * (player.inWater?0.55:1) * (player.climbing?0.35:1);
  p.x += move.x*speed*dt; p.z += move.z*speed*dt;
  if (len>0.12){
    const targetYaw = Math.atan2(move.x,move.z);
    let diff = targetYaw - player.mesh.rotation.y;
    while (diff>Math.PI) diff-=Math.PI*2;
    while (diff<-Math.PI) diff+=Math.PI*2;
    player.mesh.rotation.y += diff*Math.min(1,dt*12);
    player.walkT += dt*speed;
  }
  /* vertical */
  if (player.climbing){
    const climbInput = (input.up?1:0)-(input.down?1:0)-joyVec.y;
    player.velY = climbInput*3.4;
    p.y += player.velY*dt;
    if (input.jump){ player.velY = state.avatar.jumpPower*0.8; p.y += 0.2; }
    player.grounded = false;
  } else if (player.inWater){
    player.velY -= 7*dt;
    player.velY = clamp(player.velY,-2.2,3.4);
    if (input.jump) player.velY = 3.2;
    p.y += player.velY*dt;
    player.grounded = false;
  } else {
    player.velY -= 24*dt;
    p.y += player.velY*dt;
  }
  let groundY = groundHeightAt(p.x,p.z);
  solidsTimer -= dt;
  if (solidsTimer<=0){ cachedSolids = solidAABBs(); solidsTimer = 0.35; }
  const R = 0.38;
  let standingOn = null;
  for (const b of cachedSolids){
    if (!(p.x>b.min.x-R && p.x<b.max.x+R && p.z>b.min.z-R && p.z<b.max.z+R)) continue;
    if (p.y >= b.max.y-0.5 && player.velY <= 0.6){
      if (b.max.y > groundY){ groundY = b.max.y; standingOn = b.data; }
    } else if (p.y+1.6 > b.min.y && p.y < b.max.y-0.5 && !player.climbing){
      const pushL=(p.x+R)-b.min.x, pushR=b.max.x-(p.x-R), pushB=(p.z+R)-b.min.z, pushF=b.max.z-(p.z-R);
      const m = Math.min(pushL,pushR,pushB,pushF);
      if (m===pushL) p.x=b.min.x-R; else if (m===pushR) p.x=b.max.x+R;
      else if (m===pushB) p.z=b.min.z-R; else p.z=b.max.z+R;
    }
  }
  if (p.y <= groundY){
    p.y = groundY; player.velY = 0; player.grounded = true;
    if (standingOn && standingOn.tag==="trampoline"){
      player.velY = standingOn.tagData.power || 16;
      player.grounded = false; p.y += 0.1;
      playTone(520,0.18); showToast("Boing!");
    }
  } else player.grounded = false;
  if (input.jump && player.grounded && !player.climbing && !player.inWater){
    player.velY = state.avatar.jumpPower; player.grounded = false;
  }
  p.x = clamp(p.x,-72,72); p.z = clamp(p.z,-72,72);
  if (p.y < -14) respawn("You fell — respawned");
  animateCharacter(player.char, player.walkT, len>0.12?speed:0, !player.grounded && !player.climbing, false);
  followCamera(dt);
  checkTouchBehaviours(p);
  runPlayScripts(dt, input);
  updateBot(dt);
  updateDoors(dt, p);
  updateFalling(dt);
}
function followCamera(dt){
  const p = player.mesh.position;
  const target = p.clone().add(new BABYLON.Vector3(0,1.8,0));
  camera.target.copyFrom(BABYLON.Vector3.Lerp(camera.target, target, Math.min(1,dt*9)));
}
function checkTouchBehaviours(p){
  for (const d of state.objects){
    if (!d.visible) continue;
    const dx = p.x-d.pos[0], dz = p.z-d.pos[2];
    if (d.tag==="coin" && !collectedCoins.has(d.id)){
      if (dx*dx+dz*dz<1.8 && Math.abs(p.y+0.95-d.pos[1])<2){
        collectedCoins.add(d.id); coinsCollected++;
        const rt = runtime.get(d.id); if (rt) rt.root.setEnabled(false);
        updateHud(); playTone(990,0.15);
        showToast(coinsCollected===coinsTotal && coinsTotal>0
          ? "All coins collected. Well done!" : "Coin " + coinsCollected + " / " + coinsTotal);
      }
      continue;
    }
    if (!d.tag && (!d.scriptBlock || d.scriptBlock.action==="none")) continue;
    if (!overlaps(p, partAABB(d), 0.35)) continue;
    if (d.tag==="kill"){ health = 0; updateHud(); respawn("Ouch! Kill brick — respawned"); return; }
    if (d.tag==="checkpoint"){
      const nx = d.pos[0], nz = d.pos[2];
      if (Math.hypot(respawnPoint.x-nx, respawnPoint.z-nz) > 0.5){
        respawnPoint = { x:nx, y:d.pos[1]+d.scale[1]/2, z:nz, yaw:player.mesh.rotation.y };
        showToast("Checkpoint saved!"); playTone(740,0.2);
      }
    }
    if (d.tag==="sound"){
      const last = soundCooldown.get(d.id) || 0;
      if (playTime-last > 1.2){ soundCooldown.set(d.id, playTime); playTone(d.tagData.tone||660); }
    }
    const sb = d.scriptBlock;
    /* timer/join blocks never fire on touch */
    if (sb && sb.action!=="none" && (!sb.event || sb.event==="touch") && !firedBlocks.has(d.id)){
      firedBlocks.add(d.id);
      const cooldown = sb.action==="teleportSpawn" ? 1500 :
        (sb.action==="coins" || sb.action==="message") ? 4000 : 0;
      if (cooldown) setTimeout(()=>firedBlocks.delete(d.id), cooldown);
      if (fireScriptBlock(d, "touch") === "respawned") return;
    }
  }
}
function updateDoors(dt, p){
  for (const door of doorStates){
    const d = door.data, rt = runtime.get(d.id); if (!rt) continue;
    const near = Math.hypot(p.x-d.pos[0], p.z-d.pos[2]) < 2.6;
    door.open = clamp(door.open + (near?dt*2.2:-dt*2.2), 0, 1);
    rt.root.rotation.y = rad(door.closed + door.open*105);
  }
}
function updateFalling(dt){
  for (const f of fallingParts){
    const rt = runtime.get(f.data.id); if (!rt) continue;
    const floor = groundHeightAt(rt.root.position.x, rt.root.position.z) + f.data.scale[1]/2;
    if (rt.root.position.y > floor+0.02){
      f.velY -= 24*dt;
      rt.root.position.y = Math.max(floor, rt.root.position.y + f.velY*dt);
    } else f.velY = 0;
  }
}
function updateBot(dt){
  if (!bot) return;
  const p = bot.mesh.position;
  bot.wait -= dt;
  if (!bot.target || Math.hypot(p.x-bot.target[0], p.z-bot.target[1])<0.8){
    if (bot.wait<=0){
      bot.target = [spawnPoint.x + (Math.random()*20-10), spawnPoint.z + (Math.random()*20-10)];
      bot.wait = 1+Math.random()*2;
    }
  }
  let speed = 0;
  if (bot.target && bot.wait<1.6){
    const dx = bot.target[0]-p.x, dz = bot.target[1]-p.z;
    const len = Math.hypot(dx,dz) || 1;
    speed = 4.6;
    p.x += dx/len*speed*dt; p.z += dz/len*speed*dt;
    bot.mesh.rotation.y = Math.atan2(dx,dz);
    bot.walkT += dt*speed;
  }
  bot.velY -= 24*dt; p.y += bot.velY*dt;
  const gy = groundHeightAt(p.x,p.z);
  if (p.y<=gy){ p.y=gy; bot.velY=0; if (Math.random()<dt*0.25) bot.velY=7.5; }
  animateCharacter(bot.char, bot.walkT, speed, p.y>gy+0.05, false);
}
function runPlayScripts(dt, input){
  playTime += dt;
  updateScriptEvents();
  for (const s of playScripts){
    if (s.dead) continue;
    try { s.fn(s.obj, dt, playTime, input, m=>logInfo("["+s.data.name+"] "+m)); }
    catch(e){ s.dead = true; logError("Script error in " + s.data.name + " (stopped): " + e.message); }
  }
}

/* ---------------- Input: keyboard, joystick, picking ---------------- */
window.addEventListener("keydown", e=>{
  const tag = (document.activeElement||{}).tagName;
  const typing = tag==="INPUT"||tag==="TEXTAREA"||tag==="SELECT";
  keys[e.code] = true;
  if (playing && ["Space","ArrowUp","ArrowDown","ArrowLeft","ArrowRight"].includes(e.code)) e.preventDefault();
  if (e.code==="Escape"){
    if (playing) stopPlay(); else closeSheet();
    return;
  }
  if (typing || playing) return;
  if ((e.ctrlKey||e.metaKey) && e.code==="KeyZ" && !e.shiftKey){ e.preventDefault(); undo(); }
  else if ((e.ctrlKey||e.metaKey) && (e.code==="KeyY" || (e.shiftKey && e.code==="KeyZ"))){ e.preventDefault(); redo(); }
  else if ((e.ctrlKey||e.metaKey) && e.code==="KeyD"){ e.preventDefault(); duplicateSelection(); }
  else if ((e.ctrlKey||e.metaKey) && e.code==="KeyC"){ e.preventDefault(); copySelection(); }
  else if ((e.ctrlKey||e.metaKey) && e.code==="KeyV"){ e.preventDefault(); pasteSelection(); }
  else if (e.code==="Delete" || e.code==="Backspace") deleteSelection();
});
window.addEventListener("keyup", e=>{ keys[e.code] = false; });
(function setupTouch(){
  const joy = $("#joystick"), knob = $("#joystickKnob");
  let joyId = null;
  const setKnob = (dx,dy)=>{ knob.style.transform =
    "translate(calc(-50% + "+dx+"px), calc(-50% + "+dy+"px))"; };
  function move(e){
    const r = joy.getBoundingClientRect();
    let dx = e.clientX-(r.left+r.width/2), dy = e.clientY-(r.top+r.height/2);
    const max = r.width/2-8, len = Math.hypot(dx,dy);
    if (len>max){ dx=dx/len*max; dy=dy/len*max; }
    joyVec.x = dx/max; joyVec.y = dy/max; setKnob(dx,dy);
  }
  joy.addEventListener("pointerdown", e=>{ joyId=e.pointerId; joy.setPointerCapture(joyId); move(e); });
  joy.addEventListener("pointermove", e=>{ if (e.pointerId===joyId) move(e); });
  const end = e=>{ if (e.pointerId!==joyId) return; joyId=null; joyVec.x=0; joyVec.y=0; setKnob(0,0); };
  joy.addEventListener("pointerup", end); joy.addEventListener("pointercancel", end);
  const jump = $("#jumpBtn");
  jump.addEventListener("pointerdown", e=>{ e.preventDefault(); keys["Space"]=true; });
  ["pointerup","pointercancel","pointerleave"].forEach(ev =>
    jump.addEventListener(ev, ()=>{ keys["Space"]=false; }));
})();
(function setupPicking(){
  let downX=0, downY=0, downT=0;
  canvas.addEventListener("pointerdown", e=>{ downX=e.clientX; downY=e.clientY; downT=performance.now(); });
  canvas.addEventListener("pointerup", e=>{
    if (playing) return;
    if (Math.hypot(e.clientX-downX, e.clientY-downY)>7) return;
    if (performance.now()-downT>500) return;
    const rect = canvas.getBoundingClientRect();
    const pick = scene.pick(e.clientX-rect.left, e.clientY-rect.top,
      m=>m.isPickable && m.isEnabled() && m!==selBox);
    if (pick && pick.hit && pick.pickedMesh){
      const meta = pick.pickedMesh.metadata;
      if (meta && meta.terrain){
        if (terrainTool!=="off" && pick.pickedPoint) applyTerrainBrush(pick.pickedPoint.x, pick.pickedPoint.z);
        else if (!multiSelectMode) select(null);
        return;
      }
      if (meta && meta.id){
        if (multiSelectMode) toggleSelect(meta.id); else select(meta.id);
        return;
      }
    }
    if (!multiSelectMode) select(null);
  });
})();

/* ----- Drag transform (Drag toggle ON; camera detached) -----
   One finger anywhere on the canvas transforms the selection in the
   current mode: Move slides on a horizontal plane through its centre
   (axis lock Free/X/Z, Y = vertical finger for height), Scale grows /
   shrinks (right/up = bigger; axis lock scales one axis, Free uniform),
   Rotate spins (Free/Y around Y, X/Z tilt). All snapped (snapSize;
   rotate 5/15/30 deg), live readout, ONE Undo entry per gesture.
   Tap (no movement) still selects via picking. */
(function setupDragMove(){
  let drag = null;
  const planePoint = (clientX, clientY, planeY)=>{
    const rect = canvas.getBoundingClientRect();
    const ray = scene.createPickingRay(clientX-rect.left, clientY-rect.top,
      BABYLON.Matrix.Identity(), camera);
    if (Math.abs(ray.direction.y) < 1e-5) return null;
    const t = (planeY - ray.origin.y) / ray.direction.y;
    if (t <= 0) return null;
    return ray.origin.add(ray.direction.scale(t));
  };
  const syncEditInputs = ()=>{
    if (openTabName !== "edit" || selectedGroupId || selectedParts().length !== 1) return;
    const d = getData(selectedId); if (!d) return;
    for (const key of ["pos","scale","rot"])
      document.querySelectorAll('[data-vec="'+key+'"]').forEach(inp => {
        inp.value = +d[key][+inp.dataset.axis].toFixed(3);
      });
  };
  const snapVal = v => Math.round(v / snapSize) * snapSize;
  canvas.addEventListener("pointerdown", e=>{
    if (!dragMove || playing) return;
    if (e.button !== undefined && e.button > 0) return;
    const parts = selectedParts();
    if (!parts.length) return;
    if (drag){ drag = null; return; } /* second finger: stop dragging */
    const centre = partsCenter(parts);
    const start = planePoint(e.clientX, e.clientY, centre[1]);
    if (!start && mode === "move" && dragAxis !== "y") return;
    drag = {
      pointerId: e.pointerId, mode, axis: dragAxis,
      planeY: centre[1], startPoint: start, centre,
      startClientX: e.clientX, startClientY: e.clientY,
      start: parts.map(d => ({ id:d.id, pos:d.pos.slice(),
        scale:d.scale.slice(), rot:d.rot.slice() })),
      historyPushed: false, moved: false,
    };
    try { canvas.setPointerCapture(e.pointerId); } catch(err){}
  });
  canvas.addEventListener("pointermove", e=>{
    if (!drag || e.pointerId !== drag.pointerId || playing) return;
    const px = e.clientX - drag.startClientX;
    const py = e.clientY - drag.startClientY;
    /* Compute the gesture amount first; below the snap threshold nothing
       changes and no Undo entry is created (a tap stays a tap). */
    let apply = null;
    if (drag.mode === "move"){
      let dx = 0, dy = 0, dz = 0;
      if (drag.axis === "y"){
        const perPx = Math.max(0.02, camera.radius * 0.0012);
        dy = -py * perPx;
      } else {
        const now = planePoint(e.clientX, e.clientY, drag.planeY);
        if (!now || !drag.startPoint) return;
        dx = now.x - drag.startPoint.x;
        dz = now.z - drag.startPoint.z;
        if (drag.axis === "x") dz = 0;
        if (drag.axis === "z") dx = 0;
      }
      dx = snapVal(dx); dy = snapVal(dy); dz = snapVal(dz);
      if (!dx && !dy && !dz && !drag.moved) return;
      apply = (d, s)=>{
        d.pos[0] = clamp(s.pos[0] + dx, -70, 70);
        d.pos[1] = clamp(s.pos[1] + dy, -5, 80);
        d.pos[2] = clamp(s.pos[2] + dz, -70, 70);
      };
    } else if (drag.mode === "scale"){
      /* Drag right / up = bigger, left / down = smaller. The resulting
         size is snapped to snapSize; axis lock scales only that axis
         (Free = uniform). Groups/multi scale around their centre. */
      const raw = 1 + (px - py) / 220;
      const axes = drag.axis === "free" ? [0,1,2] : ["xyz".indexOf(drag.axis)];
      const ref = drag.start[0].scale[axes[0]];
      const snappedRef = Math.max(snapSize, snapVal(ref * clamp(raw, 0.1, 8)));
      const factor = clamp(snappedRef / ref, 0.05, 10);
      if (Math.abs(factor - 1) < 1e-6 && !drag.moved) return;
      const c = drag.centre;
      apply = (d, s)=>{
        for (const ai of axes){
          d.scale[ai] = clamp(s.scale[ai] * factor, 0.05, 60);
          if (drag.start.length > 1)
            d.pos[ai] = clamp(c[ai] + (s.pos[ai] - c[ai]) * factor, -70, 70);
        }
      };
    } else { /* rotate */
      /* Horizontal drag spins: Free/Y = around Y (groups orbit their
         centre), X/Z locks tilt around that axis. Snapped to
         5/15/30 degrees following the snap setting. */
      const step = rotateSnapDeg();
      const deg = Math.round((px * 0.5) / step) * step;
      if (!deg && !drag.moved) return;
      const ai = drag.axis === "x" ? 0 : drag.axis === "z" ? 2 : 1;
      const c = drag.centre, a = rad(deg);
      const cos = Math.cos(a), sin = Math.sin(a);
      apply = (d, s)=>{
        d.rot[ai] = (s.rot[ai] + deg) % 360;
        if (ai === 1 && drag.start.length > 1){
          const dx = s.pos[0] - c[0], dz = s.pos[2] - c[2];
          d.pos[0] = clamp(c[0] + dx*cos + dz*sin, -70, 70);
          d.pos[2] = clamp(c[2] - dx*sin + dz*cos, -70, 70);
        }
      };
    }
    if (!drag.historyPushed){ pushHistory(); drag.historyPushed = true; }
    drag.moved = true;
    for (const s of drag.start){
      const d = getData(s.id); if (!d) continue;
      apply(d, s);
      const rt = runtime.get(d.id); if (rt) applyData(rt);
    }
    updateDragReadout(); syncEditInputs();
  });
  const endDrag = e=>{
    if (!drag || e.pointerId !== drag.pointerId) return;
    const wasMoved = drag.moved, doneMode = drag.mode;
    drag = null;
    if (wasMoved){
      scheduleSave(); updateDragReadout(); syncEditInputs();
      const parts = selectedParts();
      if (parts.length){
        const c = partsCenter(parts);
        logInfo(doneMode[0].toUpperCase() + doneMode.slice(1) + " drag: " +
          selectionLabel(parts) + " at X " + c[0].toFixed(1) +
          " Y " + c[1].toFixed(1) + " Z " + c[2].toFixed(1));
      }
      if (openTabName === "edit") renderSheet("edit");
    }
  };
  canvas.addEventListener("pointerup", endDrag);
  canvas.addEventListener("pointercancel", endDrag);
})();

/* ---------------- Render loop ---------------- */
let lastT = performance.now();
engine.runRenderLoop(()=>{
  const now = performance.now();
  const dt = Math.min(0.05, (now-lastT)/1000);
  lastT = now;
  const t = now/1000;
  for (const rt of runtime.values()){
    if (rt.data.tag==="coin" && rt.root.isEnabled() && !(playing && collectedCoins.has(rt.data.id)))
      rt.root.rotation.y += dt*2.4;
  }
  cloudGroup.position.x = Math.sin(t*0.008)*9;
  if (rainPS) rainPS.emitter = camera.target.clone().add(new BABYLON.Vector3(0,26,0));
  if (playing) updatePlayer(dt);
  if (previewChar && poseAnim && state.animation.keyframes.length>=2){
    poseAnim.t += dt;
    const frames = state.animation.keyframes;
    const seg = 0.65, total = seg*frames.length;
    const tt = poseAnim.t % total;
    const idx = Math.floor(tt/seg), frac = (tt-idx*seg)/seg;
    const a = frames[idx], b = frames[(idx+1)%frames.length];
    const smooth = frac*frac*(3-2*frac);
    const p = {};
    for (const k of ["armL","armR","legL","legR","head"]) p[k] = lerp(a[k]||0, b[k]||0, smooth);
    applyPose(previewChar, p);
  }
  const parts = selectedParts();
  if (parts.length && !playing){
    let min = null, max = null;
    for (const d of parts){
      const bb = partAABB(d);
      if (!isFinite(bb.min.x)) continue;
      if (!min){ min = bb.min.clone(); max = bb.max.clone(); }
      else { min = BABYLON.Vector3.Minimize(min,bb.min); max = BABYLON.Vector3.Maximize(max,bb.max); }
    }
    if (min){
      const size = max.subtract(min);
      const pulse = 0.5 + 0.5*Math.sin(t*4.2);
      const pad = 0.16 + pulse*0.1;
      selBox.position = min.add(max).scale(0.5);
      selBox.scaling.set(Math.max(size.x,0.1)+pad, Math.max(size.y,0.1)+pad, Math.max(size.z,0.1)+pad);
      selBox.material.emissiveColor.set(0.5+pulse*0.3, 0.24+pulse*0.16, 1);
      selBox.setEnabled(true);
      selFill.position.copyFrom(selBox.position);
      selFill.scaling.copyFrom(selBox.scaling);
      selFill.material.alpha = dragMove ? 0.2 : 0.1 + pulse*0.07;
      selFill.setEnabled(true);
      selRing.position.set(selBox.position.x, min.y + 0.07, selBox.position.z);
      selRing.scaling.set(Math.max(size.x,0.4)+0.7, Math.max(size.z,0.4)+0.7, 1);
      selRing.material.emissiveColor.copyFrom(selBox.material.emissiveColor);
      selRing.setEnabled(true);
    } else { selBox.setEnabled(false); selFill.setEnabled(false); selRing.setEnabled(false); }
  } else { selBox.setEnabled(false); selFill.setEnabled(false); selRing.setEnabled(false); }
  scene.render();
});
window.addEventListener("resize", ()=>engine.resize());

/* ---------------- UI wiring + init ---------------- */
let preEditSnapshot = null;
function wireUI(){
  document.querySelectorAll("#bottomTabs button").forEach(b =>
    b.addEventListener("click", ()=>openSheet(b.dataset.tab)));
  $("#sheetClose").addEventListener("click", closeSheet);
  document.querySelectorAll("#modeBar [data-mode]").forEach(b => b.addEventListener("click", ()=>{
    setMode(b.dataset.mode);
    if (dragMove) studioToast("Drag mode: " + mode + " — slide one finger to " + mode + " the selection.");
  }));
  $("#dragToggle").addEventListener("click", ()=>{
    setDragMove(!dragMove);
    if (dragMove) studioToast("Drag ON (" + mode + ") — slide one finger to " + mode +
      " the selection. Tap Drag again for orbit/zoom.");
  });
  document.querySelectorAll("#axisBar button").forEach(b =>
    b.addEventListener("click", ()=>setDragAxis(b.dataset.axis)));
  const multiBtn = $("#multiToggle");
  if (multiBtn) multiBtn.addEventListener("click", ()=>{
    setMultiSelectMode(!multiSelectMode);
    studioToast(multiSelectMode
      ? "Multi ON — tap parts in the 3D view or Explorer to add / remove."
      : "Multi OFF — tap selects one part.");
    if (openTabName==="explorer") renderSheet("explorer");
  });
  document.querySelectorAll("#snapBar button").forEach(b =>
    b.addEventListener("click", ()=>setSnapSize(parseFloat(b.dataset.snap))));
  (function setupSheetResize(){
    const handle = $("#sheetHandle"), sheet = $("#sheet");
    if (!handle || !sheet) return;
    let startY = 0, startH = 0, activeId = null;
    handle.addEventListener("pointerdown", e=>{
      activeId = e.pointerId; startY = e.clientY;
      startH = sheet.getBoundingClientRect().height;
      try { handle.setPointerCapture(activeId); } catch(err){}
      e.preventDefault();
    });
    handle.addEventListener("pointermove", e=>{
      if (e.pointerId !== activeId) return;
      const mainH = $("#main").getBoundingClientRect().height;
      const h = clamp(startH + (startY - e.clientY), mainH*0.3, mainH*0.82);
      sheet.style.height = h + "px";
    });
    const end = e=>{ if (e.pointerId === activeId) activeId = null; };
    handle.addEventListener("pointerup", end);
    handle.addEventListener("pointercancel", end);
  })();
  $("#playBtn").addEventListener("click", ()=> playing ? stopPlay() : startPlay(false));
  $("#stopPlayBtn").addEventListener("click", stopPlay);
  $("#undoBtn").addEventListener("click", undo);
  $("#redoBtn").addEventListener("click", redo);
  $("#saveBtn").addEventListener("click", ()=>saveDraft(true));
  $("#themeBtn").addEventListener("click", toggleTheme);
  $("#npPublish").addEventListener("click", publishWorld);
  $("#npBack").addEventListener("click", ()=>{
    saveDraft(false);
    if (window.parent && window.parent!==window)
      window.parent.postMessage({ type:"nexaplay-studio-close", project:clone(state) }, "*");
    else studioToast("Draft saved. (Back works inside NexaPlay.)");
  });
  const nameInput = $("#projectName");
  nameInput.addEventListener("focus", ()=>{ if (preEditSnapshot===null) preEditSnapshot = serialize(); });
  nameInput.addEventListener("input", ()=>{
    state.projectName = nameInput.value;
    document.title = state.projectName + " — Nexa Studio";
  });
  nameInput.addEventListener("change", ()=>{
    if (preEditSnapshot!==null && preEditSnapshot!==serialize()){
      undoStack.push(preEditSnapshot); redoStack.length=0; refreshUndoButtons();
    }
    preEditSnapshot = null; scheduleSave();
  });
  const sheetBody = $("#sheetBody");
  sheetBody.addEventListener("focusin", ()=>{ if (preEditSnapshot===null) preEditSnapshot = serialize(); });
  sheetBody.addEventListener("change", ()=>{
    if (preEditSnapshot!==null && preEditSnapshot!==serialize()){
      undoStack.push(preEditSnapshot);
      if (undoStack.length>60) undoStack.shift();
      redoStack.length = 0; refreshUndoButtons();
    }
    preEditSnapshot = null; scheduleSave();
  });
}
function init(){
  try {
    if (localStorage.getItem("nexastudio-theme")==="dark") document.body.classList.add("dark");
  } catch(e){}
  let loaded = false;
  try {
    const saved = localStorage.getItem(LS_KEY);
    if (saved){
      const parsed = JSON.parse(saved);
      if (parsed && Array.isArray(parsed.objects) && parsed.env){
        state = normalizeState(parsed); loaded = true;
      }
    }
  } catch(e){ logWarn("Saved project could not be loaded: " + e.message); }
  wireUI();
  setSnapSize(snapSize);
  rebuildShadows();
  applyPreset(state.env.preset || "medium");
  rebuildAll();
  refreshUndoButtons();
  engine.resize();
  logOk("Nexa Studio ready — " + (loaded ? "your saved project was restored." : "starter scene loaded."));
  logInfo("Model = insert parts & toolbox · Explorer = tree · Edit = properties & scripts · Test = Play Solo, bot, Output · View = lighting & terrain.");
  scheduleSave();
}
init();

/* API for automated tests + app bridge compatibility */
window.NexaEngine = {
  get state(){ return state; },
  get playing(){ return playing; },
  addObject, insertToolbox, applyTemplate, select, selectGroup, startPlay, stopPlay,
  setDragMove, setDragAxis, setMode, setSnapSize, setMultiSelectMode,
  toggleSelect, selectMany, copySelection, pasteSelection, duplicateSelection,
  groupSelection, captureThumbnail, selectedParts,
  get dragMove(){ return dragMove; },
  get dragAxis(){ return dragAxis; },
  get mode(){ return mode; },
  get snapSize(){ return snapSize; },
  get brushSize(){ return brushSize; },
  set brushSize(v){ brushSize = clamp(v,1,16); saveEditorPrefs(); },
  get multiSelectMode(){ return multiSelectMode; },
  get selectedId(){ return selectedId; },
  get selectedIds(){ return [...selectedIds]; },
  get lastThumbnail(){ return lastThumbnail; },
  get scriptEventsFired(){ return scriptEventsFired; },
  get scriptTimers(){ return scriptTimers.map(t=>({ name:t.data.name, source:t.source, nextAt:t.nextAt })); },
  get undoDepth(){ return undoStack.length; },
  undo, redo, runCommand, openSheet, closeSheet, publishWorld,
  objectCount: ()=>state.objects.length,
  coins: ()=>({ collected:coinsCollected, total:coinsTotal }),
  playerPos: ()=> player ? player.mesh.position.asArray() : null,
  botPos: ()=> bot ? bot.mesh.position.asArray() : null,
  scene, engine, camera,
};
window.NexaStudio = window.NexaEngine;
