"use strict";
/* NexaEngine Phase 1 — browser game engine editor (Babylon.js core).
   Own name/branding; every control in this file is wired to real behaviour. */

const $ = (s) => document.querySelector(s);
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
let _uid = 1;
const uid = () => "o" + Date.now().toString(36) + (_uid++).toString(36);
const clone = (o) => JSON.parse(JSON.stringify(o));
const deg = (r) => r * 180 / Math.PI;
const rad = (d) => d * Math.PI / 180;

/* ---------------- Terrain height (shared with exported game) ---------------- */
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
  function lerp(a, b, t) { return a + (b - a) * t; }
  const d = Math.sqrt(x * x + z * z);
  const wild = clamp((d - 13) / 34, 0, 1);           // flat building area in centre
  let h = (noise(x * 0.045, z * 0.045) * 3.4 + noise(x * 0.14, z * 0.14) * 0.9) * wild;
  h += Math.max(0, d - 46) * 0.16;                    // rim hills
  const px = x - 21, pz = z - 17;                     // pond dip
  h -= 1.7 * Math.exp(-(px * px + pz * pz) / 90);
  return h;
}

/* ---------------- Object types ---------------- */
const TYPES = {
  cube:       { label: "Cube",        glyph: "■", color: "#b8bcc4", scale: [1, 1, 1],       yOff: 0.5,  solid: true },
  sphere:     { label: "Sphere",      glyph: "●", color: "#c96f4a", scale: [1, 1, 1],       yOff: 0.5,  solid: true },
  cylinder:   { label: "Cylinder",    glyph: "▮", color: "#7d94a8", scale: [1, 1, 1],       yOff: 0.5,  solid: true },
  plane:      { label: "Plane",       glyph: "▭", color: "#8a9a7b", scale: [4, 1, 4],       yOff: 0.02, solid: false },
  cone:       { label: "Cone",        glyph: "▲", color: "#a85d68", scale: [1, 1.4, 1],     yOff: 0.7,  solid: true },
  torus:      { label: "Torus",       glyph: "◎", color: "#5d7fa8", scale: [1, 1, 1],       yOff: 0.65, solid: false },
  tree:       { label: "Tree",        glyph: "♣", color: "#2f5d34", scale: [1, 1, 1],       yOff: 0,    solid: true },
  rock:       { label: "Rock",        glyph: "◆", color: "#8b8d90", scale: [1.2, 0.9, 1],   yOff: 0.35, solid: true },
  house:      { label: "House",       glyph: "⌂", color: "#c9ae84", scale: [1, 1, 1],       yOff: 0,    solid: true },
  coin:       { label: "Coin",        glyph: "◉", color: "#f0b23e", scale: [1, 1, 1],       yOff: 0.9,  solid: false },
  trigger:    { label: "Trigger Zone",glyph: "▣", color: "#3fae6a", scale: [3, 2, 3],       yOff: 1,    solid: false },
  pointLight: { label: "Point Light", glyph: "✦", color: "#ffd9a0", scale: [1, 1, 1],       yOff: 2.2,  solid: false },
  spotLight:  { label: "Spot Light",  glyph: "▼", color: "#fff2cc", scale: [1, 1, 1],       yOff: 4,    solid: false },
  camera:     { label: "Camera",      glyph: "▸", color: "#5d7fa8", scale: [1, 1, 1],       yOff: 1.6,  solid: false },
  playerStart:{ label: "Player Start",glyph: "⚑", color: "#3fae6a", scale: [1, 1, 1],       yOff: 0,    solid: false },
  water:      { label: "Water",       glyph: "≈", color: "#1f5f8a", scale: [18, 1, 14],     yOff: 0.1,  solid: false },
  fire:       { label: "Fire",        glyph: "♨", color: "#e07b39", scale: [1, 1, 1],       yOff: 0.1,  solid: false },
  smoke:      { label: "Smoke",       glyph: "☁", color: "#9aa0ab", scale: [1, 1, 1],       yOff: 0.1,  solid: false },
  sparks:     { label: "Sparks",      glyph: "✧", color: "#ffd97a", scale: [1, 1, 1],       yOff: 0.6,  solid: false },
};
const ADD_ORDER = ["cube","sphere","cylinder","plane","cone","torus","tree","rock","house",
  "coin","trigger","pointLight","spotLight","camera","playerStart","water","fire","smoke","sparks"];
const NO_MATERIAL = ["pointLight","spotLight","camera","playerStart","trigger","fire","smoke","sparks"];

function newObjectData(type, name, pos) {
  const t = TYPES[type];
  return {
    id: uid(), type, name: name || t.label,
    pos: pos || [0, t.yOff, 0], rot: [0, 0, 0], scale: t.scale.slice(),
    color: t.color, metallic: type === "coin" ? 0.85 : 0.05,
    roughness: type === "coin" ? 0.3 : 0.75, emissive: type === "coin" ? 0.25 : 0,
    opacity: type === "water" ? 0.62 : 1,
    visible: true, castShadow: !["plane","water","trigger","coin"].includes(type),
    solid: t.solid, script: "",
    light: { color: t.color, intensity: type === "spotLight" ? 35 : 9, range: 18, angle: 50 },
  };
}

function starterState() {
  const objs = [];
  const add = (type, name, x, z, extra) => {
    const seed = 7;
    const o = newObjectData(type, name, [x, 0, z]);
    o.pos[1] = terrainHeightFor(x, z, seed) + TYPES[type].yOff;
    if (extra) Object.assign(o, extra);
    objs.push(o); return o;
  };
  const pStart = add("playerStart", "Player Start", 0, 9); pStart.rot[1] = 180;
  const house = add("house", "House", -8, -4); house.rot[1] = 24;
  add("tree", "Tree", -13, 3); add("tree", "Tree 2", -5, -11);
  add("tree", "Tree 3", 9, -9); add("tree", "Tree 4", 14, 2);
  add("tree", "Tree 5", -16, -8); add("tree", "Tree 6", 4, 15);
  add("rock", "Rock", 6, 5); add("rock", "Rock 2", -3, -6);
  const crate = add("cube", "Crate", 3.5, 1); crate.color = "#a67c52"; crate.rot[1] = 18;
  const crate2 = add("cube", "Crate 2", 4.6, 0.2); crate2.color = "#96703f"; crate2.pos[1] += 0.95; crate2.rot[1] = -12;
  const ball = add("sphere", "Ball", -4, 6); ball.color = "#c2504a";
  const water = add("water", "Pond Water", 21, 17); water.pos[1] = -0.55;
  add("coin", "Coin", 0, 4); add("coin", "Coin 2", 0, 0);
  add("coin", "Coin 3", 3, -3); add("coin", "Coin 4", -6, 1);
  add("coin", "Coin 5", 12, 10);
  const lamp = add("pointLight", "Lamp Light", -6.2, -1.5); lamp.light.intensity = 4; lamp.pos[1] = terrainHeightFor(-6.2, -1.5, 7) + 2.4;
  const fire = add("fire", "Campfire", 7.5, 8);
  return {
    projectName: "My First Game", terrainSeed: 7,
    env: { timeOfDay: 10.5, fog: 0.0045, bloomOn: true, bloom: 0.55,
           shadowQuality: "medium", preset: "medium", rain: false, grid: true },
    objects: objs,
  };
}

/* ---------------- Global state ---------------- */
let state = starterState();
let selectedId = null;
const runtime = new Map();       // id -> {data, root, meshes, colorMats, light, particles, spinMesh, markerMeshes}
let playing = false;
const undoStack = [], redoStack = [];
const LS_KEY = "nexaengine-project-v1";

/* ---------------- Console ---------------- */
function logMsg(kind, msg) {
  const box = $("#consoleLog");
  const line = document.createElement("div");
  line.className = "log-line log-" + kind;
  const t = new Date();
  const ts = [t.getHours(), t.getMinutes(), t.getSeconds()].map(n => String(n).padStart(2, "0")).join(":");
  line.innerHTML = '<span class="log-time">' + ts + "</span>";
  line.appendChild(document.createTextNode(String(msg)));
  box.appendChild(line);
  while (box.children.length > 220) box.removeChild(box.firstChild);
  box.scrollTop = box.scrollHeight;
}
const logInfo = (m) => logMsg("info", m);
const logOk = (m) => logMsg("ok", m);
const logWarn = (m) => logMsg("warn", m);
const logError = (m) => logMsg("error", m);
window.addEventListener("error", (e) => logError("Error: " + e.message));

/* ---------------- Babylon setup ---------------- */
const canvas = $("#renderCanvas");
const engine = new BABYLON.Engine(canvas, true, { preserveDrawingBuffer: true, stencil: true });
const scene = new BABYLON.Scene(engine);
scene.clearColor = new BABYLON.Color4(0.55, 0.72, 0.88, 1);
scene.fogMode = BABYLON.Scene.FOGMODE_EXP2;
scene.fogDensity = state.env.fog;
scene.fogColor = new BABYLON.Color3(0.72, 0.82, 0.92);

const camera = new BABYLON.ArcRotateCamera("editorCam", rad(-38), rad(58), 34,
  new BABYLON.Vector3(0, 1.5, 0), scene);
camera.lowerRadiusLimit = 3; camera.upperRadiusLimit = 160;
camera.upperBetaLimit = rad(89);
camera.wheelDeltaPercentage = 0.01;
camera.panningSensibility = 90;
camera.attachControl(canvas, true);
camera.inputs.removeByType("ArcRotateCameraKeyboardMoveInput"); // WASD/arrows move the player, not the camera

const hemi = new BABYLON.HemisphericLight("hemi", new BABYLON.Vector3(0, 1, 0), scene);
hemi.intensity = 0.75;
const sun = new BABYLON.DirectionalLight("sun", new BABYLON.Vector3(-0.5, -1, -0.35), scene);
sun.intensity = 2.4;
sun.position = new BABYLON.Vector3(40, 60, 25);
sun.shadowMinZ = 1; sun.shadowMaxZ = 220;
let shadowGen = null;

const sunDisc = BABYLON.MeshBuilder.CreateSphere("sunDisc", { diameter: 7, segments: 16 }, scene);
sunDisc.material = new BABYLON.StandardMaterial("sunDiscMat", scene);
sunDisc.material.emissiveColor = new BABYLON.Color3(1, 0.9, 0.62);
sunDisc.material.disableLighting = true;
sunDisc.isPickable = false;

/* soft round sprite texture for particles */
function makeSpriteTexture() {
  const dt = new BABYLON.DynamicTexture("spriteTex", { width: 64, height: 64 }, scene, false);
  const ctx = dt.getContext();
  const g = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
  g.addColorStop(0, "rgba(255,255,255,1)");
  g.addColorStop(0.55, "rgba(255,255,255,0.55)");
  g.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = g; ctx.fillRect(0, 0, 64, 64);
  dt.update();
  return dt;
}
const spriteTex = makeSpriteTexture();

/* clouds */
const cloudGroup = new BABYLON.TransformNode("clouds", scene);
(function makeClouds() {
  const mat = new BABYLON.StandardMaterial("cloudMat", scene);
  mat.diffuseColor = new BABYLON.Color3(1, 1, 1);
  mat.emissiveColor = new BABYLON.Color3(0.55, 0.57, 0.6);
  mat.alpha = 0.82; mat.disableLighting = false;
  let s = 12345; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 9; i++) {
    const cloud = new BABYLON.TransformNode("cloud" + i, scene);
    cloud.parent = cloudGroup;
    cloud.position.set((rnd() - 0.5) * 220, 42 + rnd() * 16, (rnd() - 0.5) * 220);
    const puffs = 3 + Math.floor(rnd() * 3);
    for (let p = 0; p < puffs; p++) {
      const m = BABYLON.MeshBuilder.CreateSphere("puff", { diameter: 7 + rnd() * 8, segments: 10 }, scene);
      m.parent = cloud;
      m.position.set(p * 5 - puffs * 2.2, rnd() * 1.6, (rnd() - 0.5) * 5);
      m.scaling.y = 0.42;
      m.material = mat; m.isPickable = false;
    }
  }
})();

/* editor grid (line system, hidden in play) */
let gridMesh = null;
function buildGrid() {
  if (gridMesh) gridMesh.dispose();
  const lines = [], colors = [];
  const N = 30, step = 2;
  for (let i = -N; i <= N; i += step) {
    const major = i % 10 === 0;
    const c = major ? new BABYLON.Color4(1, 1, 1, 0.2) : new BABYLON.Color4(1, 1, 1, 0.07);
    lines.push([new BABYLON.Vector3(i, 0, -N), new BABYLON.Vector3(i, 0, N)]);
    lines.push([new BABYLON.Vector3(-N, 0, i), new BABYLON.Vector3(N, 0, i)]);
    colors.push([c, c], [c, c]);
  }
  gridMesh = BABYLON.MeshBuilder.CreateLineSystem("grid", { lines, colors }, scene);
  gridMesh.position.y = 0.06;
  gridMesh.isPickable = false;
  gridMesh.setEnabled(state.env.grid && !playing);
}
buildGrid();

/* selection outline box */
const selBox = BABYLON.MeshBuilder.CreateBox("selBox", { size: 1 }, scene);
selBox.material = new BABYLON.StandardMaterial("selBoxMat", scene);
selBox.material.wireframe = true;
selBox.material.emissiveColor = new BABYLON.Color3(0.94, 0.7, 0.24);
selBox.material.disableLighting = true;
selBox.isPickable = false;
selBox.setEnabled(false);

/* ---------------- Terrain ---------------- */
let terrainMesh = null;
function buildTerrain() {
  if (terrainMesh) { terrainMesh.dispose(); terrainMesh = null; }
  const size = 150, sub = 110, seed = state.terrainSeed;
  const ground = BABYLON.MeshBuilder.CreateGround("terrain",
    { width: size, height: size, subdivisions: sub, updatable: true }, scene);
  const pos = ground.getVerticesData(BABYLON.VertexBuffer.PositionKind);
  const colors = new Float32Array((pos.length / 3) * 4);
  const cSand = [0.76, 0.68, 0.5], cGrass = [0.32, 0.52, 0.3], cGrass2 = [0.42, 0.6, 0.33],
        cRock = [0.48, 0.47, 0.46], cSnow = [0.92, 0.94, 0.96];
  for (let i = 0; i < pos.length; i += 3) {
    const x = pos[i], z = pos[i + 2];
    const h = terrainHeightFor(x, z, seed);
    pos[i + 1] = h;
    let c;
    if (h < -0.55 && Math.hypot(x - 21, z - 17) < 17) c = cSand;
    else if (h < 2.2) c = ((Math.floor(x / 3.5) + Math.floor(z / 3.5)) % 2 === 0) ? cGrass : cGrass2;
    else if (h < 5.2) c = cRock;
    else c = cSnow;
    const vi = (i / 3) * 4;
    colors[vi] = c[0]; colors[vi + 1] = c[1]; colors[vi + 2] = c[2]; colors[vi + 3] = 1;
  }
  ground.updateVerticesData(BABYLON.VertexBuffer.PositionKind, pos);
  ground.setVerticesData(BABYLON.VertexBuffer.ColorKind, colors);
  ground.createNormals(true);
  const mat = new BABYLON.StandardMaterial("terrainMat", scene);
  mat.diffuseColor = new BABYLON.Color3(1, 1, 1);
  mat.specularColor = new BABYLON.Color3(0.04, 0.04, 0.04);
  ground.material = mat;
  ground.receiveShadows = true;
  ground.isPickable = true;
  ground.metadata = { terrain: true };
  terrainMesh = ground;
}
const groundHeightAt = (x, z) => terrainHeightFor(x, z, state.terrainSeed);

/* ---------------- Object construction ---------------- */
function pbrMat(name) {
  const m = new BABYLON.PBRMaterial(name, scene);
  m.metallic = 0.05; m.roughness = 0.75;
  return m;
}
function stdMat(name, hex, emissive) {
  const m = new BABYLON.StandardMaterial(name, scene);
  m.diffuseColor = BABYLON.Color3.FromHexString(hex);
  if (emissive) m.emissiveColor = BABYLON.Color3.FromHexString(hex).scale(emissive);
  m.specularColor = new BABYLON.Color3(0.08, 0.08, 0.08);
  return m;
}

function makeParticles(kind, root) {
  const count = kind === "smoke" ? 220 : kind === "fire" ? 320 : 260;
  const ps = new BABYLON.ParticleSystem(kind + "PS", count, scene);
  ps.particleTexture = spriteTex;
  ps.emitter = root;
  ps.minEmitBox = new BABYLON.Vector3(-0.28, 0, -0.28);
  ps.maxEmitBox = new BABYLON.Vector3(0.28, 0.1, 0.28);
  if (kind === "fire") {
    ps.color1 = new BABYLON.Color4(1, 0.72, 0.25, 0.95);
    ps.color2 = new BABYLON.Color4(0.92, 0.32, 0.08, 0.9);
    ps.colorDead = new BABYLON.Color4(0.25, 0.08, 0.04, 0);
    ps.minSize = 0.35; ps.maxSize = 0.85;
    ps.minLifeTime = 0.35; ps.maxLifeTime = 0.8;
    ps.emitRate = 130;
    ps.direction1 = new BABYLON.Vector3(-0.25, 2.2, -0.25);
    ps.direction2 = new BABYLON.Vector3(0.25, 3.4, 0.25);
    ps.minEmitPower = 0.7; ps.maxEmitPower = 1.3;
    ps.blendMode = BABYLON.ParticleSystem.BLENDMODE_ADD;
  } else if (kind === "smoke") {
    ps.color1 = new BABYLON.Color4(0.55, 0.56, 0.6, 0.32);
    ps.color2 = new BABYLON.Color4(0.72, 0.73, 0.76, 0.22);
    ps.colorDead = new BABYLON.Color4(0.8, 0.8, 0.82, 0);
    ps.minSize = 0.7; ps.maxSize = 1.7;
    ps.minLifeTime = 1.6; ps.maxLifeTime = 3.2;
    ps.emitRate = 42;
    ps.direction1 = new BABYLON.Vector3(-0.3, 1.4, -0.3);
    ps.direction2 = new BABYLON.Vector3(0.55, 2.1, 0.3);
    ps.minEmitPower = 0.6; ps.maxEmitPower = 1.1;
  } else { /* sparks */
    ps.color1 = new BABYLON.Color4(1, 0.88, 0.45, 1);
    ps.color2 = new BABYLON.Color4(1, 0.6, 0.2, 1);
    ps.colorDead = new BABYLON.Color4(0.6, 0.25, 0.05, 0);
    ps.minSize = 0.05; ps.maxSize = 0.14;
    ps.minLifeTime = 0.5; ps.maxLifeTime = 1.3;
    ps.emitRate = 90;
    ps.direction1 = new BABYLON.Vector3(-1.6, 2.4, -1.6);
    ps.direction2 = new BABYLON.Vector3(1.6, 4.2, 1.6);
    ps.minEmitPower = 0.8; ps.maxEmitPower = 1.6;
    ps.gravity = new BABYLON.Vector3(0, -6.5, 0);
    ps.blendMode = BABYLON.ParticleSystem.BLENDMODE_ADD;
  }
  ps.start();
  return ps;
}

function createRuntime(data) {
  const root = new BABYLON.TransformNode(data.id, scene);
  root.metadata = { id: data.id };
  const rt = { data, root, meshes: [], colorMats: [], markerMeshes: [], light: null, particles: null, spinMesh: null };
  const main = pbrMat(data.id + "_mat");
  const addMesh = (mesh, mat, isColorMat, isMarker) => {
    mesh.parent = root;
    if (mat) mesh.material = mat;
    mesh.receiveShadows = true;
    mesh.metadata = { id: data.id };
    rt.meshes.push(mesh);
    if (isColorMat && mat && !rt.colorMats.includes(mat)) rt.colorMats.push(mat);
    if (isMarker) rt.markerMeshes.push(mesh);
    return mesh;
  };
  const B = BABYLON.MeshBuilder;
  switch (data.type) {
    case "cube": addMesh(B.CreateBox("m", { size: 1 }, scene), main, true); break;
    case "sphere": addMesh(B.CreateSphere("m", { diameter: 1, segments: 24 }, scene), main, true); break;
    case "cylinder": addMesh(B.CreateCylinder("m", { diameter: 1, height: 1, tessellation: 24 }, scene), main, true); break;
    case "plane": {
      const m = addMesh(B.CreateGround("m", { width: 1, height: 1 }, scene), main, true);
      main.sideOrientation = BABYLON.Mesh.DOUBLESIDE;
      m.receiveShadows = true;
      break;
    }
    case "cone": addMesh(B.CreateCylinder("m", { diameterTop: 0, diameterBottom: 1, height: 1, tessellation: 24 }, scene), main, true); break;
    case "torus": addMesh(B.CreateTorus("m", { diameter: 1.1, thickness: 0.34, tessellation: 28 }, scene), main, true); break;
    case "tree": {
      const trunk = addMesh(B.CreateCylinder("trunk", { diameterTop: 0.26, diameterBottom: 0.4, height: 1.7, tessellation: 10 }, scene),
        stdMat(data.id + "_trunk", "#6b4a2f"));
      trunk.position.y = 0.85;
      const leaf2 = pbrMat(data.id + "_leaf2");
      const blobs = [[0, 2.6, 0, 2.3, main], [0.75, 2.0, 0.3, 1.5, leaf2], [-0.7, 2.1, -0.25, 1.4, leaf2], [0.1, 3.4, -0.2, 1.5, main]];
      for (const [x, y, z, d, mat] of blobs) {
        const m = addMesh(B.CreateSphere("leaf", { diameter: d, segments: 12 }, scene), mat, true);
        m.position.set(x, y, z); m.scaling.y = 0.88;
      }
      break;
    }
    case "rock": {
      const m = addMesh(B.CreateIcoSphere("m", { radius: 0.62, subdivisions: 1, flat: true }, scene), main, true);
      const pos = m.getVerticesData(BABYLON.VertexBuffer.PositionKind);
      let s = 0; for (const ch of data.id) s += ch.charCodeAt(0);
      for (let i = 0; i < pos.length; i += 3) {
        const j = 0.82 + (((Math.sin(pos[i] * 12.9 + pos[i + 1] * 78.2 + s) * 43758.5) % 1) + 1) % 1 * 0.36;
        pos[i] *= j; pos[i + 1] *= j * 0.85; pos[i + 2] *= j;
      }
      m.updateVerticesData(BABYLON.VertexBuffer.PositionKind, pos);
      m.createNormals(true);
      break;
    }
    case "house": {
      const body = addMesh(B.CreateBox("body", { width: 5, height: 3, depth: 4.2 }, scene), main, true);
      body.position.y = 1.5;
      const roof = addMesh(B.CreateCylinder("roof", { diameterTop: 0, diameterBottom: 4.6, height: 1.9, tessellation: 4 }, scene),
        stdMat(data.id + "_roof", "#7c4234"));
      roof.position.y = 3.95; roof.rotation.y = Math.PI / 4; roof.scaling.set(1.28, 1, 1.06);
      const door = addMesh(B.CreateBox("door", { width: 0.95, height: 1.9, depth: 0.1 }, scene),
        stdMat(data.id + "_door", "#5a4030"));
      door.position.set(-1.1, 0.95, 2.13);
      for (const wx of [1.2, -1.9]) {
        const win = addMesh(B.CreateBox("win", { width: 0.95, height: 0.95, depth: 0.08 }, scene),
          stdMat(data.id + "_win", "#ffe2a8", 0.55));
        win.position.set(wx, 1.85, 2.13);
      }
      const step = addMesh(B.CreateBox("step", { width: 5.6, height: 0.22, depth: 4.8 }, scene),
        stdMat(data.id + "_step", "#9a958c"));
      step.position.y = 0.11;
      break;
    }
    case "coin": {
      const m = addMesh(B.CreateCylinder("m", { diameter: 0.9, height: 0.13, tessellation: 28 }, scene), main, true);
      m.rotation.x = Math.PI / 2;
      const inner = addMesh(B.CreateCylinder("inner", { diameter: 0.62, height: 0.16, tessellation: 24 }, scene), main, true);
      inner.rotation.x = Math.PI / 2;
      rt.spinMesh = root; // whole coin spins around Y in render loop (visual only)
      break;
    }
    case "trigger": {
      const m = addMesh(B.CreateBox("m", { size: 1 }, scene), null, false, true);
      const tm = new BABYLON.StandardMaterial(data.id + "_trig", scene);
      tm.diffuseColor = BABYLON.Color3.FromHexString(data.color);
      tm.emissiveColor = BABYLON.Color3.FromHexString(data.color).scale(0.5);
      tm.alpha = 0.16; tm.disableLighting = true;
      m.material = tm; m.receiveShadows = false;
      rt.colorMats.push(tm);
      break;
    }
    case "pointLight": case "spotLight": {
      const marker = addMesh(B.CreateSphere("marker", { diameter: 0.34, segments: 14 }, scene),
        stdMat(data.id + "_marker", "#ffd9a0", 1.4), false, true);
      marker.receiveShadows = false;
      if (data.type === "pointLight") {
        rt.light = new BABYLON.PointLight(data.id + "_light", new BABYLON.Vector3(0, 0, 0), scene);
      } else {
        rt.light = new BABYLON.SpotLight(data.id + "_light", new BABYLON.Vector3(0, 0, 0),
          new BABYLON.Vector3(0, -1, 0.25), rad(50), 2, scene);
        const cone = addMesh(B.CreateCylinder("cone", { diameterTop: 0.12, diameterBottom: 1.5, height: 2.4, tessellation: 18, cap: BABYLON.Mesh.NO_CAP }, scene),
          null, false, true);
        const cm = new BABYLON.StandardMaterial(data.id + "_cone", scene);
        cm.diffuseColor = new BABYLON.Color3(1, 0.92, 0.7); cm.alpha = 0.13;
        cm.disableLighting = true; cm.sideOrientation = BABYLON.Mesh.DOUBLESIDE;
        cone.material = cm; cone.position.y = -1.2; cone.receiveShadows = false;
      }
      rt.light.parent = root;
      break;
    }
    case "camera": {
      const body = addMesh(B.CreateBox("body", { width: 0.62, height: 0.42, depth: 0.85 }, scene),
        stdMat(data.id + "_cam", "#3c414b"), false, true);
      const lens = addMesh(B.CreateCylinder("lens", { diameter: 0.34, height: 0.4, tessellation: 16 }, scene),
        stdMat(data.id + "_lens", "#5d7fa8", 0.4), false, true);
      lens.rotation.x = Math.PI / 2; lens.position.z = 0.6;
      break;
    }
    case "playerStart": {
      const cap = addMesh(B.CreateCapsule("cap", { radius: 0.36, height: 1.75, tessellation: 14 }, scene), null, false, true);
      const cm = new BABYLON.StandardMaterial(data.id + "_ps", scene);
      cm.diffuseColor = BABYLON.Color3.FromHexString("#3fae6a");
      cm.emissiveColor = BABYLON.Color3.FromHexString("#3fae6a").scale(0.35);
      cm.alpha = 0.55;
      cap.material = cm; cap.position.y = 0.9; cap.receiveShadows = false;
      const ring = addMesh(B.CreateTorus("ring", { diameter: 1.5, thickness: 0.07, tessellation: 32 }, scene),
        stdMat(data.id + "_ring", "#3fae6a", 0.7), false, true);
      ring.rotation.x = Math.PI / 2; ring.position.y = 0.05; ring.receiveShadows = false;
      const arrow = addMesh(B.CreateCylinder("arrow", { diameterTop: 0, diameterBottom: 0.42, height: 0.7, tessellation: 14 }, scene),
        stdMat(data.id + "_arrow", "#3fae6a", 0.7), false, true);
      arrow.rotation.x = Math.PI / 2; arrow.position.set(0, 0.12, 1.15); arrow.receiveShadows = false;
      break;
    }
    case "water": {
      const m = addMesh(B.CreateGround("m", { width: 1, height: 1, subdivisions: 24 }, scene), main, true);
      m.receiveShadows = false;
      const dt = new BABYLON.DynamicTexture(data.id + "_waterTex", { width: 256, height: 256 }, scene, true);
      const ctx = dt.getContext();
      ctx.fillStyle = "#ffffff"; ctx.fillRect(0, 0, 256, 256);
      ctx.strokeStyle = "rgba(190,225,245,0.85)"; ctx.lineWidth = 3;
      for (let i = 0; i < 26; i++) {
        const y = (i * 37) % 256, x = (i * 61) % 200;
        ctx.beginPath();
        for (let px = 0; px <= 56; px += 8) ctx.lineTo(x + px, y + Math.sin(px * 0.35 + i) * 3.2);
        ctx.stroke();
      }
      dt.update();
      dt.uScale = 3; dt.vScale = 3;
      dt.wrapU = dt.wrapV = BABYLON.Texture.WRAP_ADDRESSMODE;
      main.albedoTexture = dt;
      main.metallic = 0.1; main.roughness = 0.16;
      rt.waterTex = dt;
      break;
    }
    case "fire": case "smoke": case "sparks": {
      const base = addMesh(B.CreateCylinder("base", { diameter: 0.85, height: 0.22, tessellation: 14 }, scene),
        stdMat(data.id + "_base", data.type === "smoke" ? "#6a6e76" : "#4c3a2c"), false, data.type !== "fire");
      base.position.y = 0.08;
      rt.particles = makeParticles(data.type, root);
      break;
    }
  }
  applyData(rt);
  return rt;
}

function applyData(rt) {
  const d = rt.data;
  rt.root.position.set(d.pos[0], d.pos[1], d.pos[2]);
  rt.root.rotation.set(rad(d.rot[0]), rad(d.rot[1]), rad(d.rot[2]));
  rt.root.scaling.set(d.scale[0], d.scale[1], d.scale[2]);
  rt.root.setEnabled(d.visible);
  const col = BABYLON.Color3.FromHexString(d.color);
  for (const m of rt.colorMats) {
    if (m instanceof BABYLON.PBRMaterial) {
      m.albedoColor = col;
      m.metallic = d.metallic;
      m.roughness = d.roughness;
      m.emissiveColor = col.scale(d.emissive);
      m.alpha = d.opacity;
      m.transparencyMode = d.opacity < 1 ? BABYLON.PBRMaterial.PBRMATERIAL_ALPHABLEND : BABYLON.PBRMaterial.PBRMATERIAL_OPAQUE;
    } else {
      m.diffuseColor = col;
      m.emissiveColor = col.scale(Math.max(0.4, d.emissive));
      if (d.type === "trigger") m.alpha = 0.16;
    }
  }
  for (const mesh of rt.meshes) {
    const isMarker = rt.markerMeshes.includes(mesh);
    mesh.castShadow = d.castShadow && !isMarker && d.visible;
    if (shadowGen) {
      if (mesh.castShadow) shadowGen.addShadowCaster(mesh);
      else shadowGen.removeShadowCaster(mesh);
    }
  }
  if (rt.light) {
    rt.light.diffuse = BABYLON.Color3.FromHexString(d.light.color);
    rt.light.intensity = d.light.intensity;
    rt.light.range = d.light.range;
    if (rt.light instanceof BABYLON.SpotLight) {
      rt.light.angle = rad(d.light.angle);
      const q = BABYLON.Quaternion.FromEulerAngles(rad(d.rot[0]), rad(d.rot[1]), rad(d.rot[2]));
      rt.light.direction = new BABYLON.Vector3(0, -1, 0.25).applyRotationQuaternion(q).normalize();
    }
    rt.light.setEnabled(d.visible);
  }
  if (rt.particles) {
    if (d.visible) rt.particles.start(); else rt.particles.stop();
  }
}

function disposeRuntime(rt) {
  if (rt.particles) rt.particles.dispose();
  if (rt.light) rt.light.dispose();
  for (const m of rt.meshes) { if (shadowGen) shadowGen.removeShadowCaster(m); m.dispose(false, true); }
  rt.root.dispose();
}

/* rain (environment) */
let rainPS = null;
function setRain(on) {
  if (on && !rainPS) {
    rainPS = new BABYLON.ParticleSystem("rainPS", 2600, scene);
    rainPS.particleTexture = spriteTex;
    rainPS.emitter = new BABYLON.Vector3(0, 26, 0);
    rainPS.minEmitBox = new BABYLON.Vector3(-34, 0, -34);
    rainPS.maxEmitBox = new BABYLON.Vector3(34, 4, 34);
    rainPS.color1 = new BABYLON.Color4(0.75, 0.85, 1, 0.55);
    rainPS.color2 = new BABYLON.Color4(0.65, 0.78, 0.95, 0.4);
    rainPS.colorDead = new BABYLON.Color4(0.7, 0.8, 0.95, 0);
    rainPS.minSize = 0.05; rainPS.maxSize = 0.11;
    rainPS.minLifeTime = 0.9; rainPS.maxLifeTime = 1.25;
    rainPS.emitRate = 1500;
    rainPS.direction1 = new BABYLON.Vector3(-1.2, -26, 0);
    rainPS.direction2 = new BABYLON.Vector3(-0.6, -30, 0.4);
    rainPS.minEmitPower = 0.9; rainPS.maxEmitPower = 1.1;
    rainPS.gravity = new BABYLON.Vector3(0, -9, 0);
    rainPS.start();
  } else if (!on && rainPS) {
    rainPS.dispose(); rainPS = null;
  }
}

/* ---------------- Environment / quality ---------------- */
let pipeline = null;
function rebuildPipeline() {
  if (pipeline) { pipeline.dispose(); pipeline = null; }
  const preset = state.env.preset;
  pipeline = new BABYLON.DefaultRenderingPipeline("pipeline", true, scene, [camera]);
  pipeline.samples = (preset === "high" || preset === "ultra") ? 4 : 1;
  pipeline.fxaaEnabled = preset !== "low";
  pipeline.bloomEnabled = state.env.bloomOn;
  pipeline.bloomThreshold = 0.82;
  pipeline.bloomWeight = state.env.bloom;
  pipeline.bloomKernel = 48;
  pipeline.bloomScale = 0.5;
  pipeline.imageProcessingEnabled = true;
  pipeline.imageProcessing.toneMappingEnabled = true;
  pipeline.imageProcessing.toneMappingType = BABYLON.ImageProcessingConfiguration.TONEMAPPING_ACES;
  pipeline.imageProcessing.exposure = 1.0;
  pipeline.imageProcessing.contrast = 1.05;
}
const SHADOW_SIZES = { low: 512, medium: 1024, high: 2048, ultra: 2048 };
function rebuildShadows() {
  if (shadowGen) { shadowGen.dispose(); shadowGen = null; }
  const size = SHADOW_SIZES[state.env.shadowQuality] || 1024;
  shadowGen = new BABYLON.ShadowGenerator(size, sun);
  shadowGen.useBlurExponentialShadowMap = state.env.shadowQuality !== "low";
  shadowGen.blurKernel = state.env.shadowQuality === "ultra" ? 48 : 24;
  shadowGen.bias = 0.0006;
  for (const rt of runtime.values()) applyData(rt);
}
function applyPreset(name) {
  state.env.preset = name;
  const scaling = { low: 1.8, medium: 1.3, high: 1.0, ultra: 0.8 }[name] || 1.3;
  engine.setHardwareScalingLevel(scaling / Math.min(window.devicePixelRatio || 1, 2));
  state.env.shadowQuality = name;
  state.env.bloomOn = name !== "low";
  rebuildShadows();
  rebuildPipeline();
  applyEnvironment();
}
function applyEnvironment() {
  const env = state.env;
  const t = env.timeOfDay;                       // 0..24
  const sunAngle = ((t - 6) / 12) * Math.PI;     // sunrise 6, sunset 18
  const elev = Math.sin(sunAngle);               // -1..1
  const dayF = clamp(elev * 1.6 + 0.25, 0, 1);
  const duskF = clamp(1 - Math.abs(elev) * 3.2, 0, 1) * (elev > -0.25 ? 1 : 0);
  const sx = Math.cos(sunAngle) * 90, sy = Math.max(elev, -0.35) * 95 + 6, sz = 38;
  sun.position.set(sx, sy, sz);
  sun.direction = new BABYLON.Vector3(-sx, -sy, -sz).normalize();
  sun.intensity = lerp(0.14, 2.05, dayF);
  sun.diffuse = BABYLON.Color3.Lerp(new BABYLON.Color3(1, 0.55, 0.32),
    new BABYLON.Color3(1, 0.96, 0.88), clamp(elev * 2.2, 0, 1));
  if (elev < -0.08) sun.diffuse = new BABYLON.Color3(0.55, 0.65, 0.9); // moonlight
  hemi.intensity = lerp(0.16, 0.55, dayF);
  hemi.diffuse = BABYLON.Color3.Lerp(new BABYLON.Color3(0.4, 0.48, 0.72),
    new BABYLON.Color3(0.85, 0.92, 1), dayF);
  hemi.groundColor = BABYLON.Color3.Lerp(new BABYLON.Color3(0.1, 0.1, 0.14),
    new BABYLON.Color3(0.42, 0.46, 0.36), dayF);
  let sky = BABYLON.Color3.Lerp(new BABYLON.Color3(0.05, 0.07, 0.16),
    new BABYLON.Color3(0.45, 0.68, 0.9), dayF);
  sky = BABYLON.Color3.Lerp(sky, new BABYLON.Color3(0.96, 0.58, 0.36), duskF * 0.55);
  scene.clearColor = new BABYLON.Color4(sky.r, sky.g, sky.b, 1);
  scene.fogColor = BABYLON.Color3.Lerp(sky, new BABYLON.Color3(1, 1, 1), 0.22);
  scene.fogDensity = env.fog;
  sunDisc.position.set(sx * 2.6, sy * 2.6, sz * 2.6);
  sunDisc.setEnabled(elev > -0.12);
  sunDisc.material.emissiveColor = BABYLON.Color3.Lerp(
    new BABYLON.Color3(1, 0.5, 0.25), new BABYLON.Color3(1, 0.92, 0.66), clamp(elev * 2.4, 0, 1));
  if (pipeline) {
    pipeline.bloomEnabled = env.bloomOn;
    pipeline.bloomWeight = env.bloom;
  }
  setRain(env.rain);
  if (gridMesh) gridMesh.setEnabled(env.grid && !playing);
}

/* ---------------- History / save ---------------- */
function serialize() { return JSON.stringify(state); }
function pushHistory() {
  undoStack.push(serialize());
  if (undoStack.length > 60) undoStack.shift();
  redoStack.length = 0;
  refreshUndoButtons();
}
function refreshUndoButtons() {
  $("#undoBtn").disabled = undoStack.length === 0;
  $("#redoBtn").disabled = redoStack.length === 0;
}
function restoreFrom(json) {
  state = JSON.parse(json);
  if (!state.objects.some(o => o.id === selectedId)) selectedId = null;
  rebuildAll();
  scheduleSave();
}
function undo() {
  if (!undoStack.length) return;
  redoStack.push(serialize());
  restoreFrom(undoStack.pop());
  refreshUndoButtons();
  logInfo("Undo");
}
function redo() {
  if (!redoStack.length) return;
  undoStack.push(serialize());
  restoreFrom(redoStack.pop());
  refreshUndoButtons();
  logInfo("Redo");
}
let saveTimer = null;
function scheduleSave() {
  $("#saveStatus").textContent = "Saving…";
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    try {
      localStorage.setItem(LS_KEY, serialize());
      const t = new Date();
      $("#saveStatus").textContent = "Saved " +
        String(t.getHours()).padStart(2, "0") + ":" + String(t.getMinutes()).padStart(2, "0");
    } catch (e) {
      $("#saveStatus").textContent = "Save failed";
      logWarn("Autosave failed: " + e.message);
    }
  }, 350);
}

/* ---------------- Scene rebuild / selection ---------------- */
function rebuildAll() {
  for (const rt of runtime.values()) disposeRuntime(rt);
  runtime.clear();
  buildTerrain();
  for (const data of state.objects) runtime.set(data.id, createRuntime(data));
  $("#projectName").value = state.projectName;
  document.title = state.projectName + " — NexaEngine";
  applyEnvironment();
  refreshHierarchy();
  refreshInspector();
  refreshWorld();
}
function getData(id) { return state.objects.find(o => o.id === id); }
function select(id, openSheet) {
  selectedId = id;
  refreshHierarchy();
  refreshInspector();
  if (openSheet && window.innerWidth <= 860) openMobileSheet("edit");
}
function refreshHierarchy() {
  const box = $("#hierarchy");
  box.innerHTML = "";
  $("#objCount").textContent = state.objects.length;
  for (const o of state.objects) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "hier-item" + (o.id === selectedId ? " selected" : "") + (o.visible ? "" : " is-hidden");
    btn.innerHTML = '<span class="glyph"></span><span class="hier-name"></span><span class="hier-type"></span>';
    btn.querySelector(".glyph").textContent = TYPES[o.type].glyph;
    btn.querySelector(".hier-name").textContent = o.name;
    btn.querySelector(".hier-type").textContent = TYPES[o.type].label;
    btn.addEventListener("click", () => select(o.id));
    btn.addEventListener("dblclick", () => focusObject(o.id));
    box.appendChild(btn);
  }
}
function focusObject(id) {
  const rt = runtime.get(id);
  if (!rt) return;
  camera.target.copyFrom(rt.root.position).addInPlace(new BABYLON.Vector3(0, 0.8, 0));
  camera.radius = clamp(camera.radius, 7, 18);
}

/* ---------------- Add / duplicate / delete ---------------- */
function uniqueName(base) {
  const names = new Set(state.objects.map(o => o.name));
  if (!names.has(base)) return base;
  let i = 2;
  while (names.has(base + " " + i)) i++;
  return base + " " + i;
}
function addObject(type) {
  pushHistory();
  const t = camera.target;
  const x = Math.round(t.x + (Math.random() * 4 - 2));
  const z = Math.round(t.z + (Math.random() * 4 - 2));
  const data = newObjectData(type, uniqueName(TYPES[type].label),
    [x, groundHeightAt(x, z) + TYPES[type].yOff, z]);
  if (type === "water") data.pos[1] = groundHeightAt(x, z) + 0.15;
  state.objects.push(data);
  runtime.set(data.id, createRuntime(data));
  selectedId = data.id;
  refreshHierarchy(); refreshInspector(); scheduleSave();
  logOk("Added " + data.name + " (" + TYPES[type].label + ")");
  return data;
}
function duplicateSelected() {
  const src = getData(selectedId);
  if (!src) return;
  pushHistory();
  const copy = clone(src);
  copy.id = uid();
  copy.name = uniqueName(src.name + " copy");
  copy.pos = [src.pos[0] + 1.6, src.pos[1], src.pos[2] + 1.6];
  state.objects.push(copy);
  runtime.set(copy.id, createRuntime(copy));
  selectedId = copy.id;
  refreshHierarchy(); refreshInspector(); scheduleSave();
  logOk("Duplicated as " + copy.name);
}
function deleteSelected() {
  const src = getData(selectedId);
  if (!src) return;
  pushHistory();
  const rt = runtime.get(src.id);
  if (rt) { disposeRuntime(rt); runtime.delete(src.id); }
  state.objects = state.objects.filter(o => o.id !== src.id);
  selectedId = null;
  refreshHierarchy(); refreshInspector(); scheduleSave();
  logInfo("Deleted " + src.name);
}

/* ---------------- Inspector ---------------- */
const SCRIPT_PRESETS = {
  spin: "// Spin around Y axis\nobj.rotation.y += dt * 1.6;",
  bob: "// Bob up and down\nobj.position.y = obj.startY + Math.sin(time * 2.2) * 0.45;",
  key: "// Move with arrow keys / WASD\nconst speed = 6;\nif (input.left) obj.position.x -= speed * dt;\nif (input.right) obj.position.x += speed * dt;\nif (input.up) obj.position.z += speed * dt;\nif (input.down) obj.position.z -= speed * dt;",
};
let preEditSnapshot = null;
function armHistoryCapture(container) {
  container.addEventListener("focusin", () => {
    if (preEditSnapshot === null) preEditSnapshot = serialize();
  });
  container.addEventListener("change", () => {
    if (preEditSnapshot !== null && preEditSnapshot !== serialize()) {
      undoStack.push(preEditSnapshot);
      if (undoStack.length > 60) undoStack.shift();
      redoStack.length = 0;
      refreshUndoButtons();
    }
    preEditSnapshot = null;
    scheduleSave();
  });
}
function field(labelText, innerHtml) {
  return '<div class="field"><label>' + labelText + "</label>" + innerHtml + "</div>";
}
function vec3Html(key, values, step) {
  const axes = ["X", "Y", "Z"];
  let h = '<div class="vec3">';
  for (let i = 0; i < 3; i++) {
    h += '<div class="axis"><span>' + axes[i] + '</span><input type="number" step="' + step +
      '" data-vec="' + key + '" data-axis="' + i + '" value="' + (+values[i].toFixed(3)) + '"></div>';
  }
  return h + "</div>";
}
function sliderHtml(key, value, min, max, step, fmt) {
  return '<div class="slider-row"><input type="range" data-slider="' + key + '" min="' + min +
    '" max="' + max + '" step="' + step + '" value="' + value + '"><span class="val" data-val="' +
    key + '">' + fmt(value) + "</span></div>";
}
function refreshInspector() {
  const box = $("#inspector");
  const d = getData(selectedId);
  if (!d) {
    box.innerHTML = '<div class="insp-empty">Nothing selected.<br><br>Click an object in the viewport or the Scene list, or use <b>+ Add</b> to create one.<br><br>Double-click a Scene item to focus the camera on it.</div>';
    return;
  }
  const isLight = d.type === "pointLight" || d.type === "spotLight";
  let h = "";
  h += '<div class="type-line">' + TYPES[d.type].glyph + " " + TYPES[d.type].label + "</div>";
  h += field("Name", '<input type="text" id="inspName" value="">');
  h += '<div class="section-title">Transform</div>';
  h += field("Position", vec3Html("pos", d.pos, 0.25));
  h += field("Rotation (degrees)", vec3Html("rot", d.rot, 5));
  h += field("Scale", vec3Html("scale", d.scale, 0.1));
  if (!NO_MATERIAL.includes(d.type)) {
    h += '<div class="section-title">Material</div>';
    h += field("Colour", '<div class="color-row"><input type="color" id="inspColor" value="' +
      d.color + '"><span class="hex" id="inspColorHex">' + d.color + "</span></div>");
    h += field("Metallic", sliderHtml("metallic", d.metallic, 0, 1, 0.01, v => (+v).toFixed(2)));
    h += field("Roughness", sliderHtml("roughness", d.roughness, 0, 1, 0.01, v => (+v).toFixed(2)));
    h += field("Emissive (glow)", sliderHtml("emissive", d.emissive, 0, 2, 0.05, v => (+v).toFixed(2)));
    h += field("Opacity", sliderHtml("opacity", d.opacity, 0.05, 1, 0.01, v => (+v).toFixed(2)));
  }
  if (isLight) {
    h += '<div class="section-title">Light</div>';
    h += field("Light colour", '<div class="color-row"><input type="color" id="inspLightColor" value="' +
      d.light.color + '"><span class="hex">' + d.light.color + "</span></div>");
    h += field("Intensity", sliderHtml("lightIntensity", d.light.intensity, 0, 120, 1, v => Math.round(v)));
    h += field("Range", sliderHtml("lightRange", d.light.range, 2, 60, 1, v => Math.round(v) + " m"));
    if (d.type === "spotLight") {
      h += field("Cone angle", sliderHtml("lightAngle", d.light.angle, 10, 120, 1, v => Math.round(v) + "°"));
    }
  }
  h += '<div class="section-title">Object</div>';
  h += '<label class="check-row"><input type="checkbox" id="inspVisible"' + (d.visible ? " checked" : "") + "> Visible</label>";
  h += '<label class="check-row"><input type="checkbox" id="inspShadow"' + (d.castShadow ? " checked" : "") + "> Cast shadow</label>";
  h += '<label class="check-row"><input type="checkbox" id="inspSolid"' + (d.solid ? " checked" : "") + "> Solid in Play mode (player collides)</label>";
  h += '<div class="btn-row"><button type="button" class="btn" id="inspDup">Duplicate</button>' +
       '<button type="button" class="btn btn-danger" id="inspDel">Delete</button></div>';
  h += '<div class="section-title">Script (runs in Play mode)</div>';
  h += '<textarea id="scriptEditor" spellcheck="false" placeholder="// JavaScript, runs every frame in Play mode"></textarea>';
  h += '<div class="preset-row">' +
    '<button type="button" data-preset="spin">Spin</button>' +
    '<button type="button" data-preset="bob">Bob up/down</button>' +
    '<button type="button" data-preset="key">Move on key</button></div>';
  h += '<p class="api-hint">API: <code>obj.position</code> <code>obj.rotation</code> <code>obj.scale</code> ' +
    '<code>obj.startY</code> <code>obj.name</code> <code>dt</code> (seconds) <code>time</code> ' +
    '<code>input.up/down/left/right/jump</code> <code>log("msg")</code>. ' +
    'Example: <code>obj.rotation.y += dt;</code> Errors appear in the console and stop only that script.</p>';
  box.innerHTML = h;

  const rt = () => runtime.get(d.id);
  const apply = () => { const r = rt(); if (r) applyData(r); };
  const nameInput = $("#inspName");
  nameInput.value = d.name;
  nameInput.addEventListener("input", () => {
    d.name = nameInput.value;
    refreshHierarchy();
  });
  box.querySelectorAll("[data-vec]").forEach(inp => {
    inp.addEventListener("input", () => {
      const v = parseFloat(inp.value);
      if (Number.isNaN(v)) return;
      d[inp.dataset.vec][+inp.dataset.axis] = v;
      apply();
    });
  });
  const colorInput = $("#inspColor");
  if (colorInput) colorInput.addEventListener("input", () => {
    d.color = colorInput.value;
    $("#inspColorHex").textContent = d.color;
    apply();
  });
  const lightColor = $("#inspLightColor");
  if (lightColor) lightColor.addEventListener("input", () => {
    d.light.color = lightColor.value;
    apply();
  });
  const fmtMap = {
    metallic: v => (+v).toFixed(2), roughness: v => (+v).toFixed(2),
    emissive: v => (+v).toFixed(2), opacity: v => (+v).toFixed(2),
    lightIntensity: v => Math.round(v), lightRange: v => Math.round(v) + " m",
    lightAngle: v => Math.round(v) + "°",
  };
  box.querySelectorAll("[data-slider]").forEach(inp => {
    inp.addEventListener("input", () => {
      const key = inp.dataset.slider, v = parseFloat(inp.value);
      if (key === "lightIntensity") d.light.intensity = v;
      else if (key === "lightRange") d.light.range = v;
      else if (key === "lightAngle") d.light.angle = v;
      else d[key] = v;
      const valEl = box.querySelector('[data-val="' + key + '"]');
      if (valEl) valEl.textContent = fmtMap[key](v);
      apply();
    });
  });
  $("#inspVisible").addEventListener("change", (e) => { d.visible = e.target.checked; apply(); refreshHierarchy(); });
  $("#inspShadow").addEventListener("change", (e) => { d.castShadow = e.target.checked; apply(); });
  $("#inspSolid").addEventListener("change", (e) => { d.solid = e.target.checked; });
  $("#inspDup").addEventListener("click", duplicateSelected);
  $("#inspDel").addEventListener("click", deleteSelected);
  const scriptEd = $("#scriptEditor");
  scriptEd.value = d.script || "";
  scriptEd.addEventListener("input", () => { d.script = scriptEd.value; scheduleSave(); });
  box.querySelectorAll("[data-preset]").forEach(btn => {
    btn.addEventListener("click", () => {
      pushHistory();
      d.script = SCRIPT_PRESETS[btn.dataset.preset];
      scriptEd.value = d.script;
      scheduleSave();
      logInfo("Inserted '" + btn.textContent + "' script into " + d.name + " — press Play to run it.");
    });
  });
}

/* ---------------- World panel ---------------- */
function refreshWorld() {
  const box = $("#worldPanel");
  const env = state.env;
  const hh = Math.floor(env.timeOfDay), mm = Math.floor((env.timeOfDay - hh) * 60);
  const timeLabel = String(hh).padStart(2, "0") + ":" + String(mm).padStart(2, "0");
  let h = "";
  h += '<div class="section-title">Sky &amp; Sun</div>';
  h += field("Time of day — " + timeLabel, sliderHtml("timeOfDay", env.timeOfDay, 0, 24, 0.1, v => {
    const H = Math.floor(v), M = Math.floor((v - H) * 60);
    return String(H).padStart(2, "0") + ":" + String(M).padStart(2, "0");
  }));
  h += field("Fog density", sliderHtml("fog", env.fog * 1000, 0, 30, 0.5, v => (+v).toFixed(1)));
  h += '<label class="check-row"><input type="checkbox" id="worldRain"' + (env.rain ? " checked" : "") + "> Rain</label>";
  h += '<label class="check-row"><input type="checkbox" id="worldGrid"' + (env.grid ? " checked" : "") + "> Editor grid</label>";
  h += '<div class="section-title">Graphics</div>';
  h += field("Quality preset", '<div class="preset-grid">' +
    ["low", "medium", "high", "ultra"].map(p =>
      '<button type="button" data-quality="' + p + '"' + (env.preset === p ? ' class="active"' : "") + ">" +
      p[0].toUpperCase() + p.slice(1) + "</button>").join("") + "</div>");
  h += '<label class="check-row"><input type="checkbox" id="worldBloom"' + (env.bloomOn ? " checked" : "") + "> Bloom (glow)</label>";
  h += field("Bloom strength", sliderHtml("bloom", env.bloom, 0, 1.6, 0.05, v => (+v).toFixed(2)));
  h += field("Shadow quality", '<select id="worldShadow">' +
    ["low", "medium", "high", "ultra"].map(q =>
      '<option value="' + q + '"' + (env.shadowQuality === q ? " selected" : "") + ">" +
      q[0].toUpperCase() + q.slice(1) + " (" + SHADOW_SIZES[q] + "px)</option>").join("") + "</select>");
  h += '<div class="section-title">Terrain</div>';
  h += field("Terrain seed", '<div class="seed-row"><input type="number" id="terrainSeed" value="' +
    state.terrainSeed + '"><button type="button" class="btn" id="regenTerrain">Regenerate</button></div>');
  h += '<p class="api-hint">Regenerating rebuilds the hills and pond from the seed. Objects stay where they are — you may need to lift or lower some afterwards.</p>';
  box.innerHTML = h;

  box.querySelectorAll("[data-slider]").forEach(inp => {
    inp.addEventListener("input", () => {
      const key = inp.dataset.slider, v = parseFloat(inp.value);
      if (key === "fog") state.env.fog = v / 1000;
      else state.env[key] = v;
      const valEl = box.querySelector('[data-val="' + key + '"]');
      if (valEl) {
        if (key === "timeOfDay") {
          const H = Math.floor(v), M = Math.floor((v - H) * 60);
          valEl.textContent = String(H).padStart(2, "0") + ":" + String(M).padStart(2, "0");
        } else valEl.textContent = key === "fog" ? v.toFixed(1) : v.toFixed(2);
      }
      applyEnvironment();
    });
  });
  $("#worldRain").addEventListener("change", (e) => { state.env.rain = e.target.checked; applyEnvironment(); });
  $("#worldGrid").addEventListener("change", (e) => { state.env.grid = e.target.checked; applyEnvironment(); });
  $("#worldBloom").addEventListener("change", (e) => { state.env.bloomOn = e.target.checked; applyEnvironment(); });
  box.querySelectorAll("[data-quality]").forEach(btn => {
    btn.addEventListener("click", () => {
      pushHistory();
      applyPreset(btn.dataset.quality);
      refreshWorld();
      scheduleSave();
      logOk("Graphics preset: " + btn.dataset.quality + " (resolution, shadows and post-processing updated)");
    });
  });
  $("#worldShadow").addEventListener("change", (e) => {
    state.env.shadowQuality = e.target.value;
    rebuildShadows();
    logInfo("Shadow quality: " + e.target.value);
  });
  $("#regenTerrain").addEventListener("click", () => {
    pushHistory();
    const seedVal = parseInt($("#terrainSeed").value, 10);
    state.terrainSeed = Number.isNaN(seedVal) ? Math.floor(Math.random() * 9999) : seedVal;
    buildTerrain();
    scheduleSave();
    logOk("Terrain regenerated with seed " + state.terrainSeed);
  });
}

/* ---------------- Play mode ---------------- */
const keys = {};
let player = null;          // {mesh, velY, grounded}
let coinsCollected = 0, coinsTotal = 0;
const collectedCoins = new Set();
const enteredTriggers = new Set();
let playScripts = [];
let playTime = 0;
let editorCamState = null;
const joyVec = { x: 0, y: 0 };

function showToast(msg) {
  const t = $("#toast");
  t.textContent = msg;
  t.classList.remove("hidden");
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => t.classList.add("hidden"), 2600);
}
function updateCoinHud() {
  $("#coinHud").textContent = "Coins " + coinsCollected + " / " + coinsTotal;
}
function compileScripts() {
  playScripts = [];
  for (const d of state.objects) {
    if (!d.script || !d.script.trim()) continue;
    const rt = runtime.get(d.id);
    if (!rt) continue;
    try {
      const fn = new Function("obj", "dt", "time", "input", "log", d.script);
      const obj = {
        name: d.name,
        position: rt.root.position,
        rotation: rt.root.rotation,
        scale: rt.root.scaling,
        startY: d.pos[1],
        mesh: rt.root,
      };
      playScripts.push({ data: d, fn, obj, dead: false });
    } catch (e) {
      logError("Script compile error in " + d.name + ": " + e.message);
    }
  }
  if (playScripts.length) logInfo(playScripts.length + " object script(s) running.");
}
function startPlay() {
  if (playing) return;
  playing = true;
  playTime = 0;
  coinsCollected = 0;
  collectedCoins.clear();
  enteredTriggers.clear();
  coinsTotal = state.objects.filter(o => o.type === "coin" && o.visible).length;
  updateCoinHud();

  const start = state.objects.find(o => o.type === "playerStart");
  const sx = start ? start.pos[0] : 0, sz = start ? start.pos[2] : 6;
  const sy = groundHeightAt(sx, sz);
  const mesh = new BABYLON.TransformNode("player", scene);
  const body = BABYLON.MeshBuilder.CreateCapsule("playerBody", { radius: 0.36, height: 1.72, tessellation: 16 }, scene);
  body.parent = mesh; body.position.y = 0.88;
  body.material = stdMat("playerMat", "#33526e");
  body.castShadow = true;
  if (shadowGen) shadowGen.addShadowCaster(body);
  const visor = BABYLON.MeshBuilder.CreateSphere("visor", { diameter: 0.52, segments: 16 }, scene);
  visor.parent = mesh; visor.position.set(0, 1.42, 0.16); visor.scaling.set(1, 0.72, 0.8);
  visor.material = stdMat("visorMat", "#f0b23e", 0.5);
  const pack = BABYLON.MeshBuilder.CreateBox("pack", { width: 0.5, height: 0.66, depth: 0.24 }, scene);
  pack.parent = mesh; pack.position.set(0, 1.05, -0.4);
  pack.material = stdMat("packMat", "#8a4a3a");
  pack.castShadow = true;
  if (shadowGen) shadowGen.addShadowCaster(pack);
  mesh.position.set(sx, sy + 0.05, sz);
  if (start) mesh.rotation.y = rad(start.rot[1]);
  player = { mesh, velY: 0, grounded: false, yaw: start ? rad(start.rot[1]) : Math.PI };

  editorCamState = { alpha: camera.alpha, beta: camera.beta, radius: camera.radius, target: camera.target.clone() };
  camera.target.copyFrom(mesh.position).addInPlace(new BABYLON.Vector3(0, 1.7, 0));
  camera.radius = 9.5;
  camera.beta = rad(66);
  camera.alpha = -player.yaw - Math.PI / 2;

  for (const rt of runtime.values()) {
    for (const m of rt.markerMeshes) m.setEnabled(false);
    if (rt.data.type === "playerStart") rt.root.setEnabled(false);
  }
  if (gridMesh) gridMesh.setEnabled(false);
  selBox.setEnabled(false);
  compileScripts();
  $("#playHud").classList.remove("hidden");
  $("#viewportHint").classList.add("hidden");
  const btn = $("#playBtn");
  btn.innerHTML = "&#9632; Stop";
  btn.classList.add("playing");
  closeMobileSheets();
  logOk("Play mode — WASD/arrows or joystick to move, Space/JUMP to jump, Esc to stop.");
  if (coinsTotal) showToast("Collect " + coinsTotal + " coins!");
}
function stopPlay() {
  if (!playing) return;
  playing = false;
  if (player) {
    player.mesh.getChildMeshes().forEach(m => { if (shadowGen) shadowGen.removeShadowCaster(m); m.dispose(false, true); });
    player.mesh.dispose();
    player = null;
  }
  playScripts = [];
  /* restore every object exactly as the editor had it (scripts/coins undone) */
  for (const rt of runtime.values()) {
    applyData(rt);
    for (const m of rt.markerMeshes) m.setEnabled(true);
  }
  if (editorCamState) {
    camera.alpha = editorCamState.alpha;
    camera.beta = editorCamState.beta;
    camera.radius = editorCamState.radius;
    camera.target.copyFrom(editorCamState.target);
  }
  if (gridMesh) gridMesh.setEnabled(state.env.grid);
  $("#playHud").classList.add("hidden");
  $("#viewportHint").classList.remove("hidden");
  const btn = $("#playBtn");
  btn.innerHTML = "&#9654; Play";
  btn.classList.remove("playing");
  logInfo("Back to editor. Scene unchanged. Coins collected: " + coinsCollected + "/" + coinsTotal);
}
function solidAABBs() {
  const boxes = [];
  for (const d of state.objects) {
    if (!d.solid || !d.visible) continue;
    const rt = runtime.get(d.id);
    if (!rt) continue;
    rt.root.computeWorldMatrix(true);
    const bb = rt.root.getHierarchyBoundingVectors(true);
    boxes.push({ min: bb.min, max: bb.max, data: d });
  }
  return boxes;
}
let cachedSolids = [], solidsTimer = 0;
function updatePlayer(dt) {
  if (!player) return;
  const input = {
    up: !!(keys["KeyW"] || keys["ArrowUp"]),
    down: !!(keys["KeyS"] || keys["ArrowDown"]),
    left: !!(keys["KeyA"] || keys["ArrowLeft"]),
    right: !!(keys["KeyD"] || keys["ArrowRight"]),
    jump: !!(keys["Space"]),
  };
  let mx = (input.right ? 1 : 0) - (input.left ? 1 : 0) + joyVec.x;
  let mz = (input.up ? 1 : 0) - (input.down ? 1 : 0) - joyVec.y;
  const len = Math.hypot(mx, mz);
  if (len > 1) { mx /= len; mz /= len; }
  /* camera-relative movement: forward = away from camera */
  const fwd = new BABYLON.Vector3(-Math.cos(camera.alpha), 0, -Math.sin(camera.alpha));
  const right = new BABYLON.Vector3(-fwd.z, 0, fwd.x);
  const move = right.scale(mx).add(fwd.scale(mz));
  const speed = 7;
  const p = player.mesh.position;
  p.x += move.x * speed * dt;
  p.z += move.z * speed * dt;
  if (len > 0.12) {
    const targetYaw = Math.atan2(move.x, move.z);
    let diff = targetYaw - player.mesh.rotation.y;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    player.mesh.rotation.y += diff * Math.min(1, dt * 12);
  }
  /* gravity + ground */
  player.velY -= 24 * dt;
  p.y += player.velY * dt;
  let groundY = groundHeightAt(p.x, p.z);
  solidsTimer -= dt;
  if (solidsTimer <= 0) { cachedSolids = solidAABBs(); solidsTimer = 0.4; }
  const R = 0.38;
  for (const b of cachedSolids) {
    const overlapX = p.x > b.min.x - R && p.x < b.max.x + R;
    const overlapZ = p.z > b.min.z - R && p.z < b.max.z + R;
    if (!overlapX || !overlapZ) continue;
    if (p.y >= b.max.y - 0.45 && player.velY <= 0.5) {
      groundY = Math.max(groundY, b.max.y);          // stand on top
    } else if (p.y + 1.6 > b.min.y && p.y < b.max.y - 0.45) {
      /* push out horizontally along smallest penetration */
      const pushL = (p.x + R) - b.min.x, pushR = b.max.x - (p.x - R);
      const pushB = (p.z + R) - b.min.z, pushF = b.max.z - (p.z - R);
      const m = Math.min(pushL, pushR, pushB, pushF);
      if (m === pushL) p.x = b.min.x - R;
      else if (m === pushR) p.x = b.max.x + R;
      else if (m === pushB) p.z = b.min.z - R;
      else p.z = b.max.z + R;
    }
  }
  if (p.y <= groundY) {
    p.y = groundY;
    player.velY = 0;
    player.grounded = true;
  } else player.grounded = false;
  if (input.jump && player.grounded) {
    player.velY = 8.6;
    player.grounded = false;
  }
  p.x = clamp(p.x, -72, 72); p.z = clamp(p.z, -72, 72);
  /* follow camera */
  const camTarget = p.clone().add(new BABYLON.Vector3(0, 1.7, 0));
  camera.target.copyFrom(BABYLON.Vector3.Lerp(camera.target, camTarget, Math.min(1, dt * 9)));
  /* coins + triggers */
  for (const d of state.objects) {
    if (!d.visible) continue;
    const dx = p.x - d.pos[0], dz = p.z - d.pos[2];
    if (d.type === "coin" && !collectedCoins.has(d.id)) {
      if (dx * dx + dz * dz < 1.7 && Math.abs(p.y + 0.9 - d.pos[1]) < 1.9) {
        collectedCoins.add(d.id);
        coinsCollected++;
        const rt = runtime.get(d.id);
        if (rt) rt.root.setEnabled(false);
        updateCoinHud();
        logOk("Coin collected: " + coinsCollected + "/" + coinsTotal);
        if (coinsCollected === coinsTotal && coinsTotal > 0) showToast("All coins collected. Well done!");
        else showToast("Coin " + coinsCollected + " / " + coinsTotal);
      }
    } else if (d.type === "trigger" && !enteredTriggers.has(d.id)) {
      if (Math.abs(dx) < d.scale[0] / 2 + 0.4 && Math.abs(dz) < d.scale[2] / 2 + 0.4 &&
          p.y > d.pos[1] - d.scale[1] / 2 - 1 && p.y < d.pos[1] + d.scale[1] / 2 + 1) {
        enteredTriggers.add(d.id);
        logOk("Trigger entered: " + d.name);
        showToast("Trigger: " + d.name);
      }
    }
  }
  /* scripts */
  playTime += dt;
  for (const s of playScripts) {
    if (s.dead) continue;
    try {
      s.fn(s.obj, dt, playTime, input, (m) => logInfo("[" + s.data.name + "] " + m));
    } catch (e) {
      s.dead = true;
      logError("Script error in " + s.data.name + " (script stopped): " + e.message);
    }
  }
}

/* keyboard */
window.addEventListener("keydown", (e) => {
  const tag = (document.activeElement || {}).tagName;
  const typing = tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT";
  keys[e.code] = true;
  if (playing && ["Space", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.code)) e.preventDefault();
  if (e.code === "Escape") {
    if (playing) stopPlay();
    $("#addMenu").classList.add("hidden");
    $("#fileMenu").classList.add("hidden");
    closeMobileSheets();
    return;
  }
  if (typing || playing) return;
  if ((e.ctrlKey || e.metaKey) && e.code === "KeyZ") { e.preventDefault(); undo(); }
  else if ((e.ctrlKey || e.metaKey) && (e.code === "KeyY" || (e.shiftKey && e.code === "KeyZ"))) { e.preventDefault(); redo(); }
  else if ((e.ctrlKey || e.metaKey) && e.code === "KeyD") { e.preventDefault(); duplicateSelected(); }
  else if (e.code === "Delete" || e.code === "Backspace") { deleteSelected(); }
});
window.addEventListener("keyup", (e) => { keys[e.code] = false; });

/* joystick + jump */
(function setupTouch() {
  const joy = $("#joystick"), knob = $("#joystickKnob");
  let joyId = null;
  const setKnob = (dx, dy) => {
    knob.style.transform = "translate(calc(-50% + " + dx + "px), calc(-50% + " + dy + "px))";
  };
  joy.addEventListener("pointerdown", (e) => { joyId = e.pointerId; joy.setPointerCapture(joyId); move(e); });
  joy.addEventListener("pointermove", (e) => { if (e.pointerId === joyId) move(e); });
  const end = (e) => {
    if (e.pointerId !== joyId) return;
    joyId = null; joyVec.x = 0; joyVec.y = 0; setKnob(0, 0);
  };
  joy.addEventListener("pointerup", end);
  joy.addEventListener("pointercancel", end);
  function move(e) {
    const r = joy.getBoundingClientRect();
    let dx = e.clientX - (r.left + r.width / 2);
    let dy = e.clientY - (r.top + r.height / 2);
    const max = r.width / 2 - 8;
    const len = Math.hypot(dx, dy);
    if (len > max) { dx = dx / len * max; dy = dy / len * max; }
    joyVec.x = dx / max; joyVec.y = dy / max;
    setKnob(dx, dy);
  }
  const jump = $("#jumpBtn");
  jump.addEventListener("pointerdown", (e) => { e.preventDefault(); keys["Space"] = true; });
  jump.addEventListener("pointerup", () => { keys["Space"] = false; });
  jump.addEventListener("pointercancel", () => { keys["Space"] = false; });
  jump.addEventListener("pointerleave", () => { keys["Space"] = false; });
})();

/* viewport picking (click, not drag) */
(function setupPicking() {
  let downX = 0, downY = 0, downT = 0;
  canvas.addEventListener("pointerdown", (e) => { downX = e.clientX; downY = e.clientY; downT = performance.now(); });
  canvas.addEventListener("pointerup", (e) => {
    if (playing) return;
    if (Math.hypot(e.clientX - downX, e.clientY - downY) > 6) return;
    if (performance.now() - downT > 450) return;
    const rect = canvas.getBoundingClientRect();
    const pick = scene.pick(e.clientX - rect.left, e.clientY - rect.top,
      (m) => m.isPickable && m.isEnabled() && m !== selBox);
    if (pick && pick.hit && pick.pickedMesh && pick.pickedMesh.metadata && pick.pickedMesh.metadata.id) {
      select(pick.pickedMesh.metadata.id);
    } else {
      select(null);
    }
  });
})();

/* ---------------- Render loop + stats ---------------- */
const instrumentation = new BABYLON.SceneInstrumentation(scene);
let lastT = performance.now();
engine.runRenderLoop(() => {
  const now = performance.now();
  const dt = Math.min(0.05, (now - lastT) / 1000);
  lastT = now;
  const t = now / 1000;
  for (const rt of runtime.values()) {
    if (rt.data.type === "coin" && rt.root.isEnabled()) rt.root.rotation.y += dt * 2.4;
    if (rt.waterTex) { rt.waterTex.uOffset = (t * 0.018) % 1; rt.waterTex.vOffset = (t * 0.011) % 1; }
  }
  cloudGroup.position.x = Math.sin(t * 0.008) * 9;
  if (rainPS) rainPS.emitter = camera.target.clone().add(new BABYLON.Vector3(0, 26, 0));
  if (playing) updatePlayer(dt);
  /* selection box */
  const selRt = selectedId ? runtime.get(selectedId) : null;
  if (selRt && !playing && selRt.data.visible) {
    selRt.root.computeWorldMatrix(true);
    const bb = selRt.root.getHierarchyBoundingVectors(true);
    const size = bb.max.subtract(bb.min);
    selBox.position = bb.min.add(bb.max).scale(0.5);
    selBox.scaling.set(Math.max(size.x, 0.1) + 0.12, Math.max(size.y, 0.1) + 0.12, Math.max(size.z, 0.1) + 0.12);
    selBox.setEnabled(true);
  } else selBox.setEnabled(false);
  scene.render();
});
window.addEventListener("resize", () => engine.resize());
setInterval(() => {
  $("#statFps").textContent = "FPS " + Math.round(engine.getFps());
  $("#statObjects").textContent = "Objects " + state.objects.length;
  let tris = 0;
  for (const m of scene.meshes) {
    if (m.isEnabled() && m.getTotalIndices) tris += m.getTotalIndices() / 3;
  }
  $("#statTris").textContent = "Triangles " + Math.round(tris).toLocaleString("en-IN");
  const dc = instrumentation.drawCallsCounter ? instrumentation.drawCallsCounter.current : 0;
  $("#statDraws").textContent = "Draw calls " + dc;
}, 600);

/* ---------------- Export / import ---------------- */
function download(filename, text, mime) {
  const blob = new Blob([text], { type: mime || "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}
function safeName() {
  return (state.projectName || "nexaengine-game").replace(/[^\w\- ]+/g, "").trim().replace(/\s+/g, "-").toLowerCase() || "nexaengine-game";
}
function exportProjectJSON() {
  download(safeName() + ".nexa.json", JSON.stringify(state, null, 2));
  logOk("Project JSON exported.");
}
function importProjectJSON(file) {
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const parsed = JSON.parse(reader.result);
      if (!parsed || !Array.isArray(parsed.objects) || !parsed.env) throw new Error("not a NexaEngine project file");
      pushHistory();
      state = parsed;
      selectedId = null;
      rebuildAll();
      scheduleSave();
      logOk("Imported project: " + (state.projectName || "Untitled") + " (" + state.objects.length + " objects)");
    } catch (e) {
      logError("Import failed: " + e.message);
    }
  };
  reader.readAsText(file);
}

/* Standalone runtime for exported playable HTML. Self-contained: uses only
   BABYLON, PROJECT, terrainHeightFor, clamp, lerp globals provided by the export. */
function playableRuntime() {
  var canvas = document.getElementById("c");
  var engine = new BABYLON.Engine(canvas, true);
  var scene = new BABYLON.Scene(engine);
  var env = PROJECT.env;
  scene.fogMode = BABYLON.Scene.FOGMODE_EXP2;
  scene.fogDensity = env.fog;
  var camera = new BABYLON.ArcRotateCamera("cam", -2.2, 1.15, 10, new BABYLON.Vector3(0, 2, 0), scene);
  camera.lowerRadiusLimit = 4; camera.upperRadiusLimit = 40; camera.upperBetaLimit = 1.54;
  camera.attachControl(canvas, true);
  camera.inputs.removeByType("ArcRotateCameraKeyboardMoveInput");
  var hemi = new BABYLON.HemisphericLight("hemi", new BABYLON.Vector3(0, 1, 0), scene);
  var sun = new BABYLON.DirectionalLight("sun", new BABYLON.Vector3(-0.5, -1, -0.35), scene);
  sun.shadowMinZ = 1; sun.shadowMaxZ = 220;
  var shadow = new BABYLON.ShadowGenerator(1024, sun);
  shadow.useBlurExponentialShadowMap = true; shadow.blurKernel = 24;
  (function applyEnv() {
    var t = env.timeOfDay, ang = ((t - 6) / 12) * Math.PI, elev = Math.sin(ang);
    var dayF = clamp(elev * 1.6 + 0.25, 0, 1);
    var sx = Math.cos(ang) * 90, sy = Math.max(elev, -0.35) * 95 + 6, sz = 38;
    sun.position.set(sx, sy, sz);
    sun.direction = new BABYLON.Vector3(-sx, -sy, -sz).normalize();
    sun.intensity = lerp(0.14, 2.05, dayF);
    hemi.intensity = lerp(0.16, 0.55, dayF);
    var sky = BABYLON.Color3.Lerp(new BABYLON.Color3(0.05, 0.07, 0.16), new BABYLON.Color3(0.45, 0.68, 0.9), dayF);
    scene.clearColor = new BABYLON.Color4(sky.r, sky.g, sky.b, 1);
    scene.fogColor = BABYLON.Color3.Lerp(sky, new BABYLON.Color3(1, 1, 1), 0.22);
  })();
  try {
    var pipe = new BABYLON.DefaultRenderingPipeline("p", true, scene, [camera]);
    pipe.bloomEnabled = !!env.bloomOn; pipe.bloomThreshold = 0.82; pipe.bloomWeight = env.bloom;
    pipe.imageProcessing.toneMappingEnabled = true;
    pipe.imageProcessing.toneMappingType = BABYLON.ImageProcessingConfiguration.TONEMAPPING_ACES;
  } catch (e) { /* post-processing optional */ }
  /* terrain */
  var seed = PROJECT.terrainSeed;
  var ground = BABYLON.MeshBuilder.CreateGround("terrain", { width: 150, height: 150, subdivisions: 110, updatable: true }, scene);
  var pos = ground.getVerticesData(BABYLON.VertexBuffer.PositionKind);
  var cols = new Float32Array((pos.length / 3) * 4);
  for (var i = 0; i < pos.length; i += 3) {
    var h = terrainHeightFor(pos[i], pos[i + 2], seed);
    pos[i + 1] = h;
    var c = h < -0.9 ? [0.76, 0.68, 0.5] : h < 2.2 ? [0.36, 0.55, 0.31] : h < 5.2 ? [0.48, 0.47, 0.46] : [0.92, 0.94, 0.96];
    var vi = (i / 3) * 4;
    cols[vi] = c[0]; cols[vi + 1] = c[1]; cols[vi + 2] = c[2]; cols[vi + 3] = 1;
  }
  ground.updateVerticesData(BABYLON.VertexBuffer.PositionKind, pos);
  ground.setVerticesData(BABYLON.VertexBuffer.ColorKind, cols);
  ground.createNormals(true);
  ground.material = new BABYLON.StandardMaterial("tm", scene);
  ground.receiveShadows = true;
  function pbr(d) {
    var m = new BABYLON.PBRMaterial("m" + d.id, scene);
    m.albedoColor = BABYLON.Color3.FromHexString(d.color);
    m.metallic = d.metallic; m.roughness = d.roughness;
    m.emissiveColor = m.albedoColor.scale(d.emissive);
    m.alpha = d.opacity;
    if (d.opacity < 1) m.transparencyMode = BABYLON.PBRMaterial.PBRMATERIAL_ALPHABLEND;
    return m;
  }
  function std(hex, em) {
    var m = new BABYLON.StandardMaterial("s", scene);
    m.diffuseColor = BABYLON.Color3.FromHexString(hex);
    if (em) m.emissiveColor = m.diffuseColor.scale(em);
    return m;
  }
  var roots = {}, coinList = [], solids = [], scripts = [], waters = [];
  PROJECT.objects.forEach(function (d) {
    if (!d.visible) return;
    var root = new BABYLON.TransformNode(d.id, scene);
    root.position.set(d.pos[0], d.pos[1], d.pos[2]);
    root.rotation.set(d.rot[0] * Math.PI / 180, d.rot[1] * Math.PI / 180, d.rot[2] * Math.PI / 180);
    root.scaling.set(d.scale[0], d.scale[1], d.scale[2]);
    roots[d.id] = root;
    var B = BABYLON.MeshBuilder, main = pbr(d), mesh = null;
    function add(m, mat) { m.parent = root; if (mat) m.material = mat; m.receiveShadows = true; if (d.castShadow) shadow.addShadowCaster(m); return m; }
    switch (d.type) {
      case "cube": add(B.CreateBox("m", { size: 1 }, scene), main); break;
      case "sphere": add(B.CreateSphere("m", { diameter: 1, segments: 24 }, scene), main); break;
      case "cylinder": add(B.CreateCylinder("m", { diameter: 1, height: 1, tessellation: 24 }, scene), main); break;
      case "plane": main.sideOrientation = BABYLON.Mesh.DOUBLESIDE; add(B.CreateGround("m", { width: 1, height: 1 }, scene), main); break;
      case "cone": add(B.CreateCylinder("m", { diameterTop: 0, diameterBottom: 1, height: 1, tessellation: 24 }, scene), main); break;
      case "torus": add(B.CreateTorus("m", { diameter: 1.1, thickness: 0.34, tessellation: 28 }, scene), main); break;
      case "tree": {
        var trunk = add(B.CreateCylinder("t", { diameterTop: 0.26, diameterBottom: 0.4, height: 1.7, tessellation: 10 }, scene), std("#6b4a2f"));
        trunk.position.y = 0.85;
        [[0, 2.6, 0, 2.3], [0.75, 2.0, 0.3, 1.5], [-0.7, 2.1, -0.25, 1.4], [0.1, 3.4, -0.2, 1.5]].forEach(function (b) {
          var m = add(B.CreateSphere("l", { diameter: b[3], segments: 12 }, scene), main);
          m.position.set(b[0], b[1], b[2]); m.scaling.y = 0.88;
        });
        break;
      }
      case "rock": add(B.CreateIcoSphere("m", { radius: 0.62, subdivisions: 1, flat: true }, scene), main); break;
      case "house": {
        var body = add(B.CreateBox("b", { width: 5, height: 3, depth: 4.2 }, scene), main); body.position.y = 1.5;
        var roof = add(B.CreateCylinder("r", { diameterTop: 0, diameterBottom: 4.6, height: 1.9, tessellation: 4 }, scene), std("#8a4a3a"));
        roof.position.y = 3.95; roof.rotation.y = Math.PI / 4; roof.scaling.set(1.28, 1, 1.06);
        var door = add(B.CreateBox("d", { width: 0.95, height: 1.9, depth: 0.1 }, scene), std("#5a4030"));
        door.position.set(-1.1, 0.95, 2.13);
        break;
      }
      case "coin": {
        var cm = add(B.CreateCylinder("m", { diameter: 0.9, height: 0.13, tessellation: 28 }, scene), main);
        cm.rotation.x = Math.PI / 2;
        coinList.push({ d: d, root: root, taken: false });
        break;
      }
      case "water": {
        var wm = add(B.CreateGround("m", { width: 1, height: 1 }, scene), main);
        wm.receiveShadows = false;
        waters.push(main);
        break;
      }
      case "pointLight": case "spotLight": {
        var light = d.type === "pointLight"
          ? new BABYLON.PointLight("l", new BABYLON.Vector3(0, 0, 0), scene)
          : new BABYLON.SpotLight("l", new BABYLON.Vector3(0, 0, 0), new BABYLON.Vector3(0, -1, 0.25), d.light.angle * Math.PI / 180, 2, scene);
        light.parent = root;
        light.diffuse = BABYLON.Color3.FromHexString(d.light.color);
        light.intensity = d.light.intensity; light.range = d.light.range;
        break;
      }
      default: break; /* markers, triggers, particles, player start: no visible mesh */
    }
    if (d.solid) {
      root.computeWorldMatrix(true);
      var bb = root.getHierarchyBoundingVectors(true);
      if (isFinite(bb.min.x)) solids.push(bb);
    }
    if (d.script && d.script.trim()) {
      try {
        scripts.push({
          fn: new Function("obj", "dt", "time", "input", "log", d.script),
          obj: { name: d.name, position: root.position, rotation: root.rotation, scale: root.scaling, startY: d.pos[1], mesh: root },
          dead: false
        });
      } catch (e) { console.error("Script error in " + d.name, e); }
    }
  });
  /* player */
  var start = PROJECT.objects.filter(function (o) { return o.type === "playerStart"; })[0];
  var sx = start ? start.pos[0] : 0, sz = start ? start.pos[2] : 6;
  var player = new BABYLON.TransformNode("player", scene);
  var body = BABYLON.MeshBuilder.CreateCapsule("pb", { radius: 0.36, height: 1.72, tessellation: 16 }, scene);
  body.parent = player; body.position.y = 0.88; body.material = std("#33526e");
  shadow.addShadowCaster(body);
  var visor = BABYLON.MeshBuilder.CreateSphere("v", { diameter: 0.52, segments: 16 }, scene);
  visor.parent = player; visor.position.set(0, 1.42, 0.16); visor.scaling.set(1, 0.72, 0.8);
  visor.material = std("#f0b23e", 0.5);
  player.position.set(sx, terrainHeightFor(sx, sz, seed) + 0.05, sz);
  player.rotation.y = start ? start.rot[1] * Math.PI / 180 : 0;
  camera.alpha = -player.rotation.y - Math.PI / 2;
  camera.target.copyFrom(player.position).addInPlace(new BABYLON.Vector3(0, 1.7, 0));
  var keys = {}, velY = 0, grounded = false, got = 0, playTime = 0;
  var hud = document.getElementById("hud");
  function hudUpdate() { hud.textContent = "Coins " + got + " / " + coinList.length; }
  hudUpdate();
  window.addEventListener("keydown", function (e) { keys[e.code] = true; if (e.code === "Space") e.preventDefault(); });
  window.addEventListener("keyup", function (e) { keys[e.code] = false; });
  var joy = { x: 0, y: 0 };
  var joyEl = document.getElementById("joy"), knob = document.getElementById("knob"), joyId = null;
  function joyMove(e) {
    var r = joyEl.getBoundingClientRect();
    var dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
    var max = r.width / 2 - 8, len = Math.hypot(dx, dy);
    if (len > max) { dx = dx / len * max; dy = dy / len * max; }
    joy.x = dx / max; joy.y = dy / max;
    knob.style.transform = "translate(calc(-50% + " + dx + "px), calc(-50% + " + dy + "px))";
  }
  joyEl.addEventListener("pointerdown", function (e) { joyId = e.pointerId; joyEl.setPointerCapture(joyId); joyMove(e); });
  joyEl.addEventListener("pointermove", function (e) { if (e.pointerId === joyId) joyMove(e); });
  function joyEnd(e) { if (e.pointerId !== joyId) return; joyId = null; joy.x = 0; joy.y = 0; knob.style.transform = "translate(-50%,-50%)"; }
  joyEl.addEventListener("pointerup", joyEnd); joyEl.addEventListener("pointercancel", joyEnd);
  var jumpBtn = document.getElementById("jump");
  jumpBtn.addEventListener("pointerdown", function (e) { e.preventDefault(); keys["Space"] = true; });
  jumpBtn.addEventListener("pointerup", function () { keys["Space"] = false; });
  jumpBtn.addEventListener("pointercancel", function () { keys["Space"] = false; });
  var last = performance.now();
  engine.runRenderLoop(function () {
    var now = performance.now(), dt = Math.min(0.05, (now - last) / 1000); last = now;
    playTime += dt;
    var input = {
      up: !!(keys["KeyW"] || keys["ArrowUp"]), down: !!(keys["KeyS"] || keys["ArrowDown"]),
      left: !!(keys["KeyA"] || keys["ArrowLeft"]), right: !!(keys["KeyD"] || keys["ArrowRight"]),
      jump: !!keys["Space"]
    };
    var mx = (input.right ? 1 : 0) - (input.left ? 1 : 0) + joy.x;
    var mz = (input.up ? 1 : 0) - (input.down ? 1 : 0) - joy.y;
    var len = Math.hypot(mx, mz); if (len > 1) { mx /= len; mz /= len; }
    var fwd = new BABYLON.Vector3(-Math.cos(camera.alpha), 0, -Math.sin(camera.alpha));
    var right = new BABYLON.Vector3(-fwd.z, 0, fwd.x);
    var move = right.scale(mx).add(fwd.scale(mz));
    var p = player.position;
    p.x += move.x * 7 * dt; p.z += move.z * 7 * dt;
    if (len > 0.12) player.rotation.y = Math.atan2(move.x, move.z);
    velY -= 24 * dt; p.y += velY * dt;
    var groundY = terrainHeightFor(p.x, p.z, seed), R = 0.38;
    solids.forEach(function (b) {
      if (p.x > b.min.x - R && p.x < b.max.x + R && p.z > b.min.z - R && p.z < b.max.z + R) {
        if (p.y >= b.max.y - 0.45 && velY <= 0.5) groundY = Math.max(groundY, b.max.y);
        else if (p.y + 1.6 > b.min.y && p.y < b.max.y - 0.45) {
          var pl = (p.x + R) - b.min.x, pr = b.max.x - (p.x - R), pb = (p.z + R) - b.min.z, pf = b.max.z - (p.z - R);
          var m = Math.min(pl, pr, pb, pf);
          if (m === pl) p.x = b.min.x - R; else if (m === pr) p.x = b.max.x + R;
          else if (m === pb) p.z = b.min.z - R; else p.z = b.max.z + R;
        }
      }
    });
    if (p.y <= groundY) { p.y = groundY; velY = 0; grounded = true; } else grounded = false;
    if (input.jump && grounded) { velY = 8.6; grounded = false; }
    p.x = clamp(p.x, -72, 72); p.z = clamp(p.z, -72, 72);
    camera.target.copyFrom(BABYLON.Vector3.Lerp(camera.target, p.clone().add(new BABYLON.Vector3(0, 1.7, 0)), Math.min(1, dt * 9)));
    coinList.forEach(function (c) {
      if (c.taken) return;
      c.root.rotation.y += dt * 2.4;
      var dx = p.x - c.d.pos[0], dz = p.z - c.d.pos[2];
      if (dx * dx + dz * dz < 1.7 && Math.abs(p.y + 0.9 - c.d.pos[1]) < 1.9) {
        c.taken = true; c.root.setEnabled(false); got++; hudUpdate();
        if (got === coinList.length) hud.textContent = "All coins collected. Well done!";
      }
    });
    scripts.forEach(function (s) {
      if (s.dead) return;
      try { s.fn(s.obj, dt, playTime, input, function (m) { console.log(m); }); }
      catch (e) { s.dead = true; console.error(e); }
    });
    scene.render();
  });
  window.addEventListener("resize", function () { engine.resize(); });
  window.__nexaExportReady = true;
}

function buildPlayableHTML() {
  const projectJson = JSON.stringify(state).replace(/</g, "\\u003c");
  return "<!DOCTYPE html>\n<html lang=\"en\"><head><meta charset=\"UTF-8\">" +
    "<meta name=\"viewport\" content=\"width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no\">" +
    "<link rel=\"icon\" href=\"data:,\"><title>" + state.projectName.replace(/</g, "") + " — made with NexaEngine</title>" +
    "<style>html,body{margin:0;height:100%;overflow:hidden;background:#0d0f12;font-family:system-ui,sans-serif}" +
    "#c{width:100%;height:100%;display:block;touch-action:none;outline:none}" +
    "#hud{position:fixed;top:12px;left:50%;transform:translateX(-50%);background:rgba(18,20,24,.82);color:#ffd97a;" +
    "font-weight:700;padding:7px 18px;border-radius:20px;border:1px solid #5c4a1e}" +
    "#help{position:fixed;left:10px;bottom:10px;color:#c9cdd6;background:rgba(18,20,24,.7);font-size:12px;padding:5px 10px;border-radius:7px}" +
    "#joy{position:fixed;left:22px;bottom:26px;width:118px;height:118px;border-radius:50%;background:rgba(255,255,255,.08);" +
    "border:1.5px solid rgba(255,255,255,.35);touch-action:none}" +
    "#knob{position:absolute;left:50%;top:50%;width:50px;height:50px;border-radius:50%;background:rgba(255,255,255,.85);transform:translate(-50%,-50%)}" +
    "#jump{position:fixed;right:26px;bottom:40px;width:84px;height:84px;border-radius:50%;background:rgba(240,178,62,.92);" +
    "border:none;color:#191407;font-weight:800;touch-action:none}</style></head><body>" +
    "<canvas id=\"c\"></canvas><div id=\"hud\">Coins 0 / 0</div>" +
    "<div id=\"help\">WASD / joystick: move · Space: jump · Drag: camera</div>" +
    "<div id=\"joy\"><div id=\"knob\"></div></div><button id=\"jump\">JUMP</button>" +
    "<script src=\"https://cdn.babylonjs.com/babylon.js\"><\/script>" +
    "<script>var clamp=function(v,a,b){return Math.min(b,Math.max(a,v));};" +
    "var lerp=function(a,b,t){return a+(b-a)*t;};" +
    "var terrainHeightFor=" + terrainHeightFor.toString() + ";" +
    "var PROJECT=" + projectJson + ";" +
    "(" + playableRuntime.toString() + ")();<\/script></body></html>";
}
function exportPlayableHTML() {
  download(safeName() + ".html", buildPlayableHTML(), "text/html");
  logOk("Playable HTML exported. It loads Babylon.js from CDN, so it needs internet the first time it opens.");
}

/* ---------------- UI wiring ---------------- */
function buildAddMenu() {
  const grid = $("#addGrid");
  grid.innerHTML = "";
  for (const type of ADD_ORDER) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.innerHTML = '<span class="glyph"></span><span></span>';
    btn.querySelector(".glyph").textContent = TYPES[type].glyph;
    btn.querySelector("span:last-child").textContent = TYPES[type].label;
    btn.addEventListener("click", () => {
      addObject(type);
      $("#addMenu").classList.add("hidden");
      closeMobileSheets();
      if (window.innerWidth <= 860) openMobileSheet("edit");
    });
    grid.appendChild(btn);
  }
}
function toggleAddMenu(anchorBtn) {
  const menu = $("#addMenu");
  const willShow = menu.classList.contains("hidden");
  menu.classList.toggle("hidden");
  if (willShow && anchorBtn && window.innerWidth > 860) {
    const r = anchorBtn.getBoundingClientRect();
    menu.style.left = clamp(r.left, 8, window.innerWidth - 345) + "px";
    menu.style.top = (r.bottom + 8) + "px";
  }
}
let openSheetName = null;
function openMobileSheet(name) {
  if (name === "add") { toggleAddMenu(null); $("#addMenu").classList.remove("hidden"); }
  const sheets = { scene: "#hierarchyPanel", edit: "#rightPanel", world: "#rightPanel", console: "#bottomBar" };
  document.querySelectorAll(".sheet").forEach(s => s.classList.remove("open"));
  document.querySelectorAll("#mobileTabs button").forEach(b =>
    b.classList.toggle("active", b.dataset.mobile === name));
  if (name === "world") switchTab("world");
  if (name === "edit") switchTab("inspector");
  if (sheets[name]) $(sheets[name]).classList.add("open");
  openSheetName = name;
}
function closeMobileSheets() {
  document.querySelectorAll(".sheet").forEach(s => s.classList.remove("open"));
  document.querySelectorAll("#mobileTabs button").forEach(b => b.classList.remove("active"));
  openSheetName = null;
}
function switchTab(tab) {
  document.querySelectorAll(".tab").forEach(t => t.classList.toggle("active", t.dataset.tab === tab));
  $("#inspector").classList.toggle("hidden", tab !== "inspector");
  $("#worldPanel").classList.toggle("hidden", tab !== "world");
}

function wireUI() {
  buildAddMenu();
  armHistoryCapture($("#inspector"));
  armHistoryCapture($("#worldPanel"));
  $("#addBtn").addEventListener("click", (e) => { e.stopPropagation(); toggleAddMenu(e.currentTarget); });
  $("#playBtn").addEventListener("click", () => playing ? stopPlay() : startPlay());
  $("#undoBtn").addEventListener("click", undo);
  $("#redoBtn").addEventListener("click", redo);
  $("#clearConsoleBtn").addEventListener("click", () => { $("#consoleLog").innerHTML = ""; });
  document.querySelectorAll(".tab").forEach(t =>
    t.addEventListener("click", () => switchTab(t.dataset.tab)));
  document.querySelectorAll("#mobileTabs button").forEach(btn => {
    btn.addEventListener("click", () => {
      const name = btn.dataset.mobile;
      if (openSheetName === name && name !== "add") { closeMobileSheets(); $("#addMenu").classList.add("hidden"); }
      else {
        if (name !== "add") $("#addMenu").classList.add("hidden");
        openMobileSheet(name);
      }
    });
  });
  const nameInput = $("#projectName");
  nameInput.addEventListener("focus", () => { if (preEditSnapshot === null) preEditSnapshot = serialize(); });
  nameInput.addEventListener("input", () => {
    state.projectName = nameInput.value;
    document.title = state.projectName + " — NexaEngine";
  });
  nameInput.addEventListener("change", () => {
    if (preEditSnapshot !== null && preEditSnapshot !== serialize()) {
      undoStack.push(preEditSnapshot); redoStack.length = 0; refreshUndoButtons();
    }
    preEditSnapshot = null;
    scheduleSave();
  });
  const fileBtn = $("#fileBtn"), fileMenu = $("#fileMenu");
  fileBtn.addEventListener("click", (e) => { e.stopPropagation(); fileMenu.classList.toggle("hidden"); });
  document.addEventListener("click", (e) => {
    if (!fileMenu.contains(e.target)) fileMenu.classList.add("hidden");
    const addMenu = $("#addMenu");
    if (!addMenu.contains(e.target) && e.target.id !== "addBtn") addMenu.classList.add("hidden");
  });
  fileMenu.querySelectorAll("[data-file]").forEach(btn => {
    btn.addEventListener("click", () => {
      fileMenu.classList.add("hidden");
      const action = btn.dataset.file;
      if (action === "exportJson") exportProjectJSON();
      else if (action === "exportHtml") exportPlayableHTML();
      else if (action === "importJson") $("#importFile").click();
      else if (action === "new") {
        if (confirm("Start a new project with the starter scene? Your current project will be replaced (Undo can bring it back).")) {
          pushHistory();
          if (playing) stopPlay();
          state = starterState();
          selectedId = null;
          rebuildAll();
          scheduleSave();
          logOk("New project created with starter scene.");
        }
      }
    });
  });
  $("#importFile").addEventListener("change", (e) => {
    if (e.target.files[0]) importProjectJSON(e.target.files[0]);
    e.target.value = "";
  });
}

/* ---------------- Init ---------------- */
function init() {
  let loaded = false;
  try {
    const saved = localStorage.getItem(LS_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed && Array.isArray(parsed.objects) && parsed.env) {
        state = parsed;
        loaded = true;
      }
    }
  } catch (e) { logWarn("Saved project could not be loaded: " + e.message); }
  wireUI();
  rebuildShadows();
  rebuildPipeline();
  applyPreset(state.env.preset || "medium");
  rebuildAll();
  refreshUndoButtons();
  engine.resize();
  logOk("NexaEngine ready — " + (loaded ? "your saved project was restored." : "starter scene loaded."));
  logInfo("Add objects with + Add, click to select, edit in the Inspector, then press Play. World tab has sun, fog, rain and quality presets.");
  scheduleSave();
}
init();

/* small API for automated tests */
window.NexaEngine = {
  get state() { return state; },
  get playing() { return playing; },
  addObject, select, startPlay, stopPlay, undo, redo,
  buildPlayableHTML, exportProjectJSON,
  objectCount: () => state.objects.length,
  coins: () => ({ collected: coinsCollected, total: coinsTotal }),
  playerPos: () => player ? player.mesh.position.asArray() : null,
  scene, engine, camera,
};
