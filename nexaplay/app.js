"use strict";
/* NexaPlay v1 — original clean-room game platform. No third-party game assets. */
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const CATS=["Adventure","Obby","Tycoon","Horror","Racing","Sandbox"];
const CAT_ICON={Adventure:"🗺️",Obby:"🧱",Tycoon:"🏭",Horror:"👻",Racing:"🏎️",Sandbox:"🎨"};
const CAT_GRAD={Adventure:"linear-gradient(135deg,#14532d,#0ea5e9)",Obby:"linear-gradient(135deg,#7c2d12,#f59e0b)",Tycoon:"linear-gradient(135deg,#713f12,#eab308)",Horror:"linear-gradient(135deg,#1e1b2e,#6d28d9)",Racing:"linear-gradient(135deg,#7f1d1d,#f97316)",Sandbox:"linear-gradient(135deg,#134e4a,#2dd4bf)"};
const LS="nexaplay-v1";

function obj(type,name,x,y,z,color,scale,extra){return Object.assign({id:uid()+Math.random().toString(36).slice(2,5),type,name,pos:[x,y,z],rot:[0,0,0],scale:scale||[1,1,1],color:color||"#b8bcc4",metallic:.05,roughness:.75,emissive:0,opacity:1,visible:true,castShadow:true,solid:["cube","sphere","cylinder","cone","tree","rock","house"].includes(type),script:"",light:{color:"#ffd9a0",intensity:9,range:18,angle:50}},extra||{});}
function starterProject(name){
  const o=[];
  o.push(obj("playerStart","Player Start",0,0,10,"#3fae6a"));
  o.push(obj("house","House",-8,0,-5,"#c9ae84"));
  o.push(obj("tree","Tree",-13,0,3,"#2f5d34"));o.push(obj("tree","Tree 2",9,0,-9,"#2f5d34"));
  o.push(obj("tree","Tree 3",14,0,4,"#2f5d34"));o.push(obj("tree","Tree 4",-4,0,-12,"#2f5d34"));
  o.push(obj("cube","Box",3.5,.5,1,"#a67c52"));o.push(obj("cube","Box 2",4.6,1.45,0.2,"#96703f"));
  o.push(obj("cube","Platform",0,.25,-4,"#5d7fa8",[5,.5,5]));
  o.push(obj("sphere","Ball",-4,.5,6,"#c2504a"));
  o.push(obj("coin","Coin",0,.9,5,"#f0b23e"));o.push(obj("coin","Coin 2",0,1.4,-4,"#f0b23e"));
  o.push(obj("coin","Coin 3",6,.9,-2,"#f0b23e"));o.push(obj("coin","Coin 4",-6,.9,1,"#f0b23e"));
  o.push(obj("coin","Coin 5",12,.9,10,"#f0b23e"));
  o.push(obj("fire","Campfire",7.5,.1,8,"#e07b39"));
  return {projectName:name||"My Worlds",terrainSeed:7,env:{timeOfDay:10.5,fog:.0045,bloomOn:true,bloom:.55,shadowQuality:"medium",preset:"medium",rain:false,grid:true},objects:o};
}
const TEST_WORLD={id:"test-world",name:"Test World",desc:"The first NexaPlay test world — explore, collect coins, and invite a friend with a room code. Build your own world in Create!",category:"Adventure",creator:"NexaPlay",published:true,builtin:true,project:starterProject("Test World")};

let S=null;
function defaultState(){return {profile:null,worlds:[],recent:[]};}
function load(){try{S=JSON.parse(localStorage.getItem(LS))||defaultState();}catch(e){S=defaultState();}
  if(!Array.isArray(S.worlds))S.worlds=[]; if(!Array.isArray(S.recent))S.recent=[];}
function save(){try{localStorage.setItem(LS,JSON.stringify(S));}catch(e){toast("Save failed — is phone storage full?");}}
function profile(){return S.profile;}
let toastT=null;
function toast(m){const t=$("#toast");t.textContent=m;t.classList.remove("hidden");clearTimeout(toastT);toastT=setTimeout(()=>t.classList.add("hidden"),2600);}
function beep(f,d){if(!profile()||!profile().settings.sound)return;try{const ctx=beep.ctx||(beep.ctx=new(window.AudioContext||window.webkitAudioContext)());const o=ctx.createOscillator(),g=ctx.createGain();o.frequency.value=f;g.gain.setValueAtTime(.12,ctx.currentTime);g.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+(d||.15));o.connect(g).connect(ctx.destination);o.start();o.stop(ctx.currentTime+(d||.15));}catch(e){}}

/* ---------- CSS avatar (home/profile preview) ---------- */
const FACES={smile:"◡‿◡",cool:"■‿■",happy:"^‿^",sleepy:"-‿-"};
function cssAvatar(el,cfg){
  el.innerHTML=`${cfg.hat!=="none"?'<div class="ca-hat"></div>':""}<div class="ca-head" style="background:${cfg.skin}"></div><div class="ca-face">${FACES[cfg.face]||FACES.smile}</div><div class="ca-body" style="background:${cfg.shirt}"></div><div class="ca-leg l" style="background:${cfg.pants}"></div><div class="ca-leg r" style="background:${cfg.pants}"></div>`;
}

/* ---------- navigation ---------- */
let curScreen="home";
function goto(name){
  curScreen=name;
  $$(".screen").forEach(s=>s.classList.add("hidden"));
  $("#screen-"+name).classList.remove("hidden");
  $$("#bottomNav button").forEach(b=>b.classList.toggle("active",b.dataset.nav===name));
  window.scrollTo(0,0);
  if(name==="avatar")window.__loadBabylon(()=>{if(curScreen==="avatar")initAvatarScene();}); else stopAvatarScene();
  renderAll();
}

/* ---------- game cards ---------- */
function allGames(){return [TEST_WORLD,...S.worlds.filter(w=>w.published)];}
function findGame(id){return id===TEST_WORLD.id?TEST_WORLD:S.worlds.find(w=>w.id===id);}
function cardHTML(g){
  return `<button class="game-card" data-game="${g.id}"><div class="thumb" style="background:${CAT_GRAD[g.category]||CAT_GRAD.Sandbox}">${CAT_ICON[g.category]||"🎮"}</div><div class="gc-body"><b>${esc(g.name)}</b><small>${esc(g.category)} · ${esc(g.creator||profile().username)}</small><br><span class="play-pill">▶ Play</span></div></button>`;
}
function bindCards(root){root.querySelectorAll("[data-game]").forEach(c=>c.onclick=()=>openSheet(c.dataset.game));}

function renderHome(){
  const p=profile();
  $("#homeGreet").textContent="Hello, "+p.username+"! 👋";
  cssAvatar($("#homeAvatar"),p.avatar);
  const mine=S.recent.map(findGame).filter(Boolean);
  const show=mine.length?mine:S.worlds.slice(0,6);
  $("#homeMine").innerHTML=show.length?show.map(cardHTML).join(""):`<p class="empty" style="flex:1">Nothing played yet. Pick a game below, or build your own world!</p>`;
  bindCards($("#homeMine"));
  $("#homeDiscover").innerHTML=allGames().slice(0,8).map(cardHTML).join("");
  bindCards($("#homeDiscover"));
  const fr=p.friends;
  $("#homeFriends").innerHTML=fr.length?fr.map((f,i)=>`<button class="friend-chip" data-friendchip="1"><span class="fc-circle" style="background:${["#7c3aed","#2563eb","#db2777","#059669","#d97706"][i%5]}">${esc(f[0].toUpperCase())}<span class="fc-dot ${onlineFriends.has(f.toLowerCase())?"on":""}"></span></span>${esc(f)}</button>`).join("")
    :`<button class="friend-chip" data-friendchip="1"><span class="fc-circle" style="background:#232740">＋</span>Add friend</button>`;
  $$("#homeFriends [data-friendchip]").forEach(b=>b.onclick=()=>goto("profile"));
}
let activeCat="All";
function renderDiscover(){
  const cats=["All",...CATS];
  $("#chips").innerHTML=cats.map(c=>`<button class="chip ${c===activeCat?"active":""}" data-cat="${c}">${c==="All"?"All":(CAT_ICON[c]+" "+c)}</button>`).join("");
  $$("#chips .chip").forEach(ch=>ch.onclick=()=>{activeCat=ch.dataset.cat;renderDiscover();});
  const q=$("#searchBox").value.trim().toLowerCase();
  const list=allGames().filter(g=>(activeCat==="All"||g.category===activeCat)&&(!q||g.name.toLowerCase().includes(q)||(g.desc||"").toLowerCase().includes(q)));
  $("#discoverGrid").innerHTML=list.map(cardHTML).join("");
  $("#discoverEmpty").classList.toggle("hidden",list.length>0);
  bindCards($("#discoverGrid"));
}
function renderCreate(){
  $("#myCount").textContent=S.worlds.length;
  $("#myEmpty").classList.toggle("hidden",S.worlds.length>0);
  $("#myWorlds").innerHTML=S.worlds.map(w=>`
   <div class="world-item"><div class="wi-top">
     <div class="thumb" style="background:${CAT_GRAD[w.category]||CAT_GRAD.Sandbox}">${CAT_ICON[w.category]||"🎮"}</div>
     <div><b>${esc(w.name)}</b><span class="badge ${w.published?"pub":"draft"}">${w.published?"Published ✓":"Draft"}</span>
     <small>${esc(w.category)} · ${(w.project.objects||[]).length} objects<br>${esc(w.desc||"")}</small></div>
   </div><div class="wi-btns">
     <button class="btn-ghost" data-act="studio" data-id="${w.id}">✏️ Studio</button>
     <button class="btn-ghost" data-act="play" data-id="${w.id}">▶ Play</button>
     <button class="btn-ghost" data-act="edit" data-id="${w.id}">Details</button>
     <button class="btn-ghost" data-act="pub" data-id="${w.id}">${w.published?"Unpublish":"Publish"}</button>
     <button class="btn-danger" data-act="del" data-id="${w.id}">Delete</button>
   </div></div>`).join("");
  $$("#myWorlds [data-act]").forEach(b=>b.onclick=()=>worldAction(b.dataset.act,b.dataset.id));
}
function worldAction(act,id){
  const w=S.worlds.find(x=>x.id===id); if(!w)return;
  if(act==="studio")openStudio(w);
  else if(act==="play")startPlay(w,null);
  else if(act==="edit")openEdit(w);
  else if(act==="pub"){w.published=!w.published;save();renderAll();toast(w.published?"Published! It now shows in Discover 🎉":"Unpublished — only you can see it now");}
  else if(act==="del"){if(confirm(`"${w.name}" delete forever?`)){S.worlds=S.worlds.filter(x=>x.id!==id);S.recent=S.recent.filter(r=>r!==id);save();renderAll();toast("World deleted");}}
}
function renderProfile(){
  const p=profile();
  cssAvatar($("#profileAvatar"),p.avatar);
  $("#profileName").textContent=p.username;
  $("#profileCoins").textContent=p.coins;
  $("#profileWorlds").textContent=S.worlds.length;
  $("#qualitySel").value=p.settings.quality;
  $("#soundBtn").textContent=p.settings.sound?"On 🔊":"Off 🔇";applyTheme();
  $("#friendEmpty").classList.toggle("hidden",p.friends.length>0);
  $("#friendList").innerHTML=p.friends.map(f=>`<div class="friend-item"><span class="dot ${onlineFriends.has(f.toLowerCase())?"on":""}" data-fdot="${esc(f.toLowerCase())}"></span><div class="grow"><b>${esc(f)}</b><br><small>${onlineFriends.has(f.toLowerCase())?"Online 🟢":"Offline"}</small></div><button data-unfriend="${esc(f)}" title="Remove">✕</button></div>`).join("");
  $$("#friendList [data-unfriend]").forEach(b=>b.onclick=()=>{p.friends=p.friends.filter(x=>x!==b.dataset.unfriend);save();renderProfile();});
}
function applyTheme(){
  const t=(profile()&&profile().settings.theme)||"dark";
  document.body.classList.toggle("light",t==="light");document.documentElement.classList.toggle("light",t==="light");
  const icon=t==="light"?"🌙":"☀️", label=t==="light"?"Light":"Dark";
  const b1=$("#themeBtn"),b2=$("#themeBtn2");
  if(b1)b1.textContent=icon; if(b2)b2.textContent=label;
}
function toggleTheme(){
  if(!profile())return;
  profile().settings.theme=profile().settings.theme==="light"?"dark":"light";
  save();applyTheme();
}
function renderAll(){
  if(!profile())return;
  $("#coinBal").textContent=profile().coins;
  renderHome();renderDiscover();renderCreate();renderProfile();
  $("#avatarNameTag").textContent=profile().username;
}

/* ---------- detail sheet ---------- */
let sheetGame=null;
function openSheet(id){
  const g=findGame(id); if(!g)return; sheetGame=g;
  $("#sheetThumb").style.background=CAT_GRAD[g.category]||CAT_GRAD.Sandbox;
  $("#sheetThumb").textContent=CAT_ICON[g.category]||"🎮";
  $("#sheetName").textContent=g.name;
  $("#sheetMeta").textContent=g.category+" · by "+(g.creator||profile().username)+(g.published?"":" · Draft (only you)");
  $("#sheetDesc").textContent=g.desc||"";
  $("#joinCode").value="";
  $("#sheetWrap").classList.remove("hidden");
}
function closeSheet(){$("#sheetWrap").classList.add("hidden");}

/* ---------- edit world info ---------- */
let editWorld=null;
function openEdit(w){
  editWorld=w;$("#editName").value=w.name;$("#editDesc").value=w.desc||"";
  $("#editCat").innerHTML=CATS.map(c=>`<option ${c===w.category?"selected":""}>${c}</option>`).join("");
  $("#editWrap").classList.remove("hidden");
}

/* ---------- studio bridge ---------- */
let studioWorld=null;
function openStudio(w){
  studioWorld=w;
  try{localStorage.setItem("nexaengine-project-v1",JSON.stringify(w.project));}catch(e){}
  const f=$("#studioFrame");
  $("#studioWrap").classList.remove("hidden");
  f.src="studio.html?t="+Date.now();
}
function closeStudio(project,publish){
  if(studioWorld&&project&&Array.isArray(project.objects)){
    studioWorld.project=project;
    if(project.projectName&&project.projectName.trim())studioWorld.name=project.projectName.trim().slice(0,40);
    if(publish)studioWorld.published=true;
    save();
  }
  $("#studioWrap").classList.add("hidden");
  $("#studioFrame").src="about:blank";
  const was=studioWorld;studioWorld=null;
  goto("create");
  if(was)toast(publish?"Published! Play it from Discover 🎉":"World saved ✓");
}
window.addEventListener("message",e=>{
  const d=e.data||{};
  if(d.type==="nexaplay-studio-close")closeStudio(d.project,false);
  else if(d.type==="nexaplay-studio-publish")closeStudio(d.project,true);
});

/* ---------- 3D avatar builder (original blocky) ---------- */
function mat(scene,hex){const m=new BABYLON.StandardMaterial("m"+Math.random(),scene);m.diffuseColor=BABYLON.Color3.FromHexString(hex);m.specularColor=new BABYLON.Color3(.08,.08,.08);return m;}
function faceTexture(scene,face,skin){
  const t=new BABYLON.DynamicTexture("face",{width:256,height:256},scene,false);
  const c=t.getContext();c.fillStyle=skin;c.fillRect(0,0,256,256);
  c.fillStyle="#20222e";c.strokeStyle="#20222e";c.lineWidth=11;c.lineCap="round";
  if(face==="cool"){c.fillRect(38,92,72,34);c.fillRect(146,92,72,34);c.fillRect(104,104,48,10);}
  else if(face==="sleepy"){c.beginPath();c.moveTo(48,112);c.lineTo(102,112);c.moveTo(154,112);c.lineTo(208,112);c.stroke();}
  else{c.beginPath();c.arc(75,105,13,0,7);c.arc(181,105,13,0,7);c.fill();
    if(face==="happy"){c.beginPath();c.arc(75,105,20,Math.PI,0);c.stroke();c.beginPath();c.arc(181,105,20,Math.PI,0);c.stroke();}}
  c.beginPath();
  if(face==="sleepy"){c.arc(128,185,17,0,7);}
  else c.arc(128,158,42,.15*Math.PI,.85*Math.PI);
  c.stroke();t.update();return t;
}
function buildAvatar(scene,cfg,name){
  const root=new BABYLON.TransformNode("av",scene);
  const skinM=mat(scene,cfg.skin),shirtM=mat(scene,cfg.shirt),pantsM=mat(scene,cfg.pants);
  const box=(n,w,h,d,x,y,z,m)=>{const b=BABYLON.MeshBuilder.CreateBox(n,{width:w,height:h,depth:d},scene);b.position.set(x,y,z);b.material=m;b.parent=root;return b;};
  const legL=box("legL",.34,.85,.38,-.2,.43,0,pantsM),legR=box("legR",.34,.85,.38,.2,.43,0,pantsM);
  const torso=box("torso",.92,.95,.46,0,1.33,0,shirtM);
  const armL=box("armL",.3,.88,.34,-.63,1.36,0,shirtM),armR=box("armR",.3,.88,.34,.63,1.36,0,shirtM);
  armL.rotation.z=.06;armR.rotation.z=-.06;
  const head=box("head",.72,.68,.68,0,2.16,0,skinM);
  const faceP=BABYLON.MeshBuilder.CreatePlane("faceP",{width:.7,height:.66},scene);
  faceP.position.set(0,2.16,.345);faceP.parent=root;
  const fm=new BABYLON.StandardMaterial("fm",scene);fm.diffuseTexture=faceTexture(scene,cfg.face,cfg.skin);fm.specularColor=new BABYLON.Color3(0,0,0);faceP.material=fm;
  let hat=null;
  if(cfg.hat==="cap"){
    hat=new BABYLON.TransformNode("hat",scene);hat.parent=root;
    const top=BABYLON.MeshBuilder.CreateBox("capTop",{width:.8,height:.24,depth:.76},scene);top.position.y=2.6;top.material=mat(scene,"#111827");top.parent=hat;
    const brim=BABYLON.MeshBuilder.CreateBox("capBrim",{width:.78,height:.07,depth:.42},scene);brim.position.set(0,2.5,.55);brim.material=mat(scene,"#111827");brim.parent=hat;
  }else if(cfg.hat==="crown"){
    hat=new BABYLON.TransformNode("hat",scene);hat.parent=root;
    const gold=mat(scene,"#f5c542");gold.emissiveColor=BABYLON.Color3.FromHexString("#7a5a00");
    const band=BABYLON.MeshBuilder.CreateCylinder("crown",{diameter:.82,height:.3,tessellation:8},scene);band.position.y=2.62;band.material=gold;band.parent=hat;
    for(let i=0;i<4;i++){const s=BABYLON.MeshBuilder.CreateBox("spike",{width:.16,height:.3,depth:.16},scene);const a=i*Math.PI/2+.4;s.position.set(Math.cos(a)*.3,2.9,Math.sin(a)*.3);s.material=gold;s.parent=hat;}
  }
  let plate=null;
  if(name){
    plate=BABYLON.MeshBuilder.CreatePlane("plate",{width:2.2,height:.5},scene);
    plate.position.y=3.25;plate.parent=root;plate.billboardMode=BABYLON.Mesh.BILLBOARDMODE_ALL;
    const dt=new BABYLON.DynamicTexture("plateT",{width:512,height:116},scene,false);
    const c=dt.getContext();c.fillStyle="rgba(0,0,0,.55)";
    c.beginPath();c.roundRect(56,14,400,88,44);c.fill();
    c.fillStyle="#fff";c.font="bold 52px system-ui";c.textAlign="center";c.textBaseline="middle";
    c.fillText(name.slice(0,18),256,60);dt.update();
    const pm=new BABYLON.StandardMaterial("pm",scene);pm.diffuseTexture=dt;pm.emissiveColor=new BABYLON.Color3(1,1,1);pm.disableLighting=true;pm.opacityTexture=dt;plate.material=pm;
  }
  root.userData={legL,legR,armL,armR,head,torso,plate};
  return root;
}
function animateAvatar(root,t,speed){
  const u=root.userData;if(!u)return;
  const s=Math.sin(t*11)*clamp(speed/6,0,1)*.75;
  u.legL.rotation.x=s;u.legR.rotation.x=-s;u.armL.rotation.x=-s*.85;u.armR.rotation.x=s*.85;
}

/* avatar editor scene */
let avEngine=null,avScene=null,avRoot=null,avYaw=.28;
const SKINS=["#f2c79b","#e0a878","#b97a4e","#8a5632","#ffd9b3","#c9d66b"];
const SHIRTS=["#2563eb","#dc2626","#16a34a","#7c3aed","#f59e0b","#111827","#ec4899","#f8fafc"];
const PANTS=["#1e3a5f","#111827","#374151","#7c2d12","#14532d","#e5e7eb"];
let draftAvatar=null;
function avatarControlsHTML(){
  const d=draftAvatar;
  const sw=(key,list)=>`<div class="swatches">${list.map(c=>`<button class="swatch ${d[key]===c?"sel":""}" data-av="${key}" data-val="${c}" style="background:${c}" aria-label="${key} ${c}"></button>`).join("")}</div>`;
  const pills=(key,opts)=>`<div class="pill-row">${opts.map(([v,l])=>`<button class="pill ${d[key]===v?"sel":""}" data-av="${key}" data-val="${v}">${l}</button>`).join("")}</div>`;
  return `<div class="av-group"><h4>Skin</h4>${sw("skin",SKINS)}</div>
  <div class="av-group"><h4>Shirt</h4>${sw("shirt",SHIRTS)}</div>
  <div class="av-group"><h4>Pant</h4>${sw("pants",PANTS)}</div>
  <div class="av-group"><h4>Hat</h4>${pills("hat",[["none","None"],["cap","Cap 🧢"],["crown","Crown 👑"]])}</div>
  <div class="av-group"><h4>Face</h4>${pills("face",[["smile","Smile"],["happy","Happy"],["cool","Cool 😎"],["sleepy","Sleepy"]])}</div>`;
}
function refreshAvatarEditor(){
  $("#avatarControls").innerHTML=avatarControlsHTML();
  $$("#avatarControls [data-av]").forEach(b=>b.onclick=()=>{
    draftAvatar[b.dataset.av]=b.dataset.val;refreshAvatarEditor();rebuildAvatarPreview();beep(660,.06);
  });
}
function rebuildAvatarPreview(){
  if(!avScene)return;
  if(avRoot)avRoot.dispose();
  avRoot=buildAvatar(avScene,draftAvatar,null);
  avRoot.rotation.y=avYaw;
}
function initAvatarScene(){
  draftAvatar=Object.assign({},profile().avatar);
  refreshAvatarEditor();
  if(avEngine){rebuildAvatarPreview();avEngine.runRenderLoop(avRender);return;}
  const canvas=$("#avatarCanvas");
  avEngine=new BABYLON.Engine(canvas,true,{preserveDrawingBuffer:true});
  avScene=new BABYLON.Scene(avEngine);
  avScene.clearColor=new BABYLON.Color4(0,0,0,0);
  const cam=new BABYLON.FreeCamera("c",new BABYLON.Vector3(0,1.7,6.4),avScene);
  cam.setTarget(new BABYLON.Vector3(0,1.45,0));
  new BABYLON.HemisphericLight("h",new BABYLON.Vector3(0,1,.4),avScene).intensity=1.05;
  const dl=new BABYLON.DirectionalLight("d",new BABYLON.Vector3(-.4,-1,.6),avScene);dl.intensity=.7;
  const ground=BABYLON.MeshBuilder.CreateCylinder("g",{diameter:3.4,height:.18,tessellation:36},avScene);
  ground.position.y=-.09;ground.material=mat(avScene,"#2c3152");
  rebuildAvatarPreview();
  let drag=null;
  canvas.addEventListener("pointerdown",e=>drag={x:e.clientX});
  canvas.addEventListener("pointermove",e=>{if(drag){avYaw+=(e.clientX-drag.x)*.02;drag.x=e.clientX;if(avRoot)avRoot.rotation.y=avYaw;}});
  canvas.addEventListener("pointerup",()=>drag=null);
  avEngine.runRenderLoop(avRender);
}
let avT=0;
function avRender(){avT+=avEngine.getDeltaTime()/1000;if(avRoot){avRoot.position.y=Math.abs(Math.sin(avT*2))*.05;animateAvatar(avRoot,avT,.6);}avScene.render();}
function stopAvatarScene(){if(avEngine)avEngine.stopRenderLoop();}

/* ---------- minimal MQTT 3.1.1 over WebSocket (QoS0) ---------- */
const BROKERS=["wss://broker.emqx.io:8084/mqtt","wss://broker.hivemq.com:8884/mqtt","wss://test.mosquitto.org:8081/mqtt"];
function encStr(s){const b=new TextEncoder().encode(s);return [b.length>>8,b.length&255,...b];}
function encLen(n){const o=[];do{let d=n%128;n=Math.floor(n/128);if(n>0)d|=128;o.push(d);}while(n>0);return o;}
function packet(type,body){return new Uint8Array([type,...encLen(body.length),...body]);}
class MQTT{
  constructor(onMsg,onState){this.onMsg=onMsg;this.onState=onState;this.subs=new Set();this.id=1;this.alive=false;}
  connect(will){
    this.will=will;this.brokerIdx=0;this.tryConnect();
  }
  tryConnect(){
    if(this.brokerIdx>=BROKERS.length){this.onState(false);return;}
    const url=BROKERS[this.brokerIdx];
    let ws;try{ws=new WebSocket(url,"mqtt");}catch(e){this.brokerIdx++;this.tryConnect();return;}
    this.ws=ws;ws.binaryType="arraybuffer";
    const timeout=setTimeout(()=>{try{ws.close();}catch(e){}},7000);
    ws.onopen=()=>{
      const cid="nexaplay-"+Math.random().toString(36).slice(2,12);
      let flags=0x02,body=[...encStr("MQTT"),4,0,0,60,...encStr(cid)];
      if(this.will){flags|=0x04|0x20;body=[...encStr("MQTT"),4,flags,0,60,...encStr(cid),...encStr(this.will.topic),...encStr(this.will.payload)];}
      else body[7]=flags;
      ws.send(packet(0x10,body));
    };
    ws.onmessage=ev=>{
      const buf=new Uint8Array(ev.data);let i=0;
      while(i<buf.length){
        const type=buf[i]>>4;let mult=1,len=0,j=i+1;
        while(true){const d=buf[j++];len+=(d&127)*mult;mult*=128;if(!(d&128))break;}
        const body=buf.slice(j,j+len);
        if(type===2){clearTimeout(timeout);this.alive=true;this.onState(true,url);
          this.subs.forEach(t=>this.rawSub(t));
          clearInterval(this.ping);this.ping=setInterval(()=>{if(this.alive)this.ws.send(packet(0xc0,[]));},25000);
        }else if(type===3){
          const tl=(body[0]<<8)|body[1];
          const topic=new TextDecoder().decode(body.slice(2,2+tl));
          const payload=new TextDecoder().decode(body.slice(2+tl));
          this.onMsg(topic,payload);
        }
        i=j+len;
      }
    };
    ws.onclose=()=>{clearTimeout(timeout);const was=this.alive;this.alive=false;clearInterval(this.ping);
      if(!was){this.brokerIdx++;this.tryConnect();}else this.onState(false);};
    ws.onerror=()=>{try{ws.close();}catch(e){}};
  }
  rawSub(t){const id=this.id++;this.ws.send(packet(0x82,[id>>8,id&255,...encStr(t),0]));}
  subscribe(t){this.subs.add(t);if(this.alive)this.rawSub(t);}
  publish(topic,payload,retain){
    if(!this.alive)return false;
    const body=[...encStr(topic),...new TextEncoder().encode(payload)];
    this.ws.send(packet(retain?0x31:0x30,body));return true;
  }
  disconnect(){this.alive=false;clearInterval(this.ping);try{this.ws&&this.ws.close();}catch(e){}}
}

/* presence: dost online hai ya nahi (asli, MQTT retained + will) */
const onlineFriends=new Set();
let presenceMQTT=null;
function startPresence(){
  const p=profile();if(!p)return;
  const topic="nexaplay/presence/"+p.username.toLowerCase();
  presenceMQTT=new MQTT((t,payload)=>{
    const user=t.split("/").pop();
    try{const d=JSON.parse(payload);
      if(d.online&&Date.now()-d.ts<12*3600*1000)onlineFriends.add(user);else onlineFriends.delete(user);
    }catch(e){}
    if(curScreen==="profile")renderProfile();
  },ok=>{
    if(ok){presenceMQTT.publish(topic,JSON.stringify({online:true,ts:Date.now()}),true);
      p.friends.forEach(f=>presenceMQTT.subscribe("nexaplay/presence/"+f.toLowerCase()));}
  });
  presenceMQTT.connect({topic,payload:JSON.stringify({online:false,ts:Date.now()})});
}

/* ---------- PLAY ---------- */
let play=null;
function startPlay(game,roomCode){
  if(!window.BABYLON){toast("Loading 3D engine…");window.__loadBabylon(()=>{if(window.BABYLON)startPlay(game,roomCode);else toast("Internet is needed the first time the 3D engine loads");});return;}
  closeSheet();
  S.recent=[game.id,...S.recent.filter(r=>r!==game.id)].slice(0,8);save();
  $("#playWrap").classList.remove("hidden");
  $("#playTitle").textContent=game.name;
  $("#chatLog").innerHTML="";
  const canvas=$("#playCanvas");
  const engine=new BABYLON.Engine(canvas,true,{preserveDrawingBuffer:true});
  const q=profile().settings.quality;
  engine.setHardwareScalingLevel(q==="low"?1.6:q==="high"?0.85:1.15);
  const scene=new BABYLON.Scene(engine);
  scene.clearColor=new BABYLON.Color4(.53,.76,.92,1);
  scene.fogMode=BABYLON.Scene.FOGMODE_EXP2;scene.fogDensity=.006;scene.fogColor=new BABYLON.Color3(.7,.82,.92);
  const cam=new BABYLON.FreeCamera("cam",new BABYLON.Vector3(0,6,12),scene);
  new BABYLON.HemisphericLight("h",new BABYLON.Vector3(0,1,0),scene).intensity=.95;
  const sun=new BABYLON.DirectionalLight("sun",new BABYLON.Vector3(-.5,-1,.35),scene);sun.intensity=.85;
  let shadow=null;
  if(q!=="low"){shadow=new BABYLON.ShadowGenerator(q==="high"?2048:1024,sun);shadow.useBlurExponentialShadowMap=true;}
  const ground=BABYLON.MeshBuilder.CreateGround("ground",{width:140,height:140},scene);
  ground.material=mat(scene,"#58a447");ground.receiveShadows=true;
  const plaza=BABYLON.MeshBuilder.CreateGround("plaza",{width:26,height:26},scene);
  plaza.position.y=.02;plaza.material=mat(scene,"#7fb069");plaza.receiveShadows=true;

  const solids=[],coins=[];
  const proj=game.project||starterProject(game.name);
  let spawn=new BABYLON.Vector3(0,0,10);
  const addMesh=m=>{m.receiveShadows=true;if(shadow)shadow.addShadowCaster(m);return m;};
  for(const d of (proj.objects||[])){
    if(d.visible===false)continue;
    const [x,y,z]=d.pos||[0,0,0],sc=d.scale||[1,1,1];
    if(d.type==="playerStart"){spawn=new BABYLON.Vector3(x,0,z);continue;}
    let m=null;
    const M=()=>{const mm=mat(scene,d.color||"#b8bcc4");if(d.emissive)mm.emissiveColor=BABYLON.Color3.FromHexString(d.color).scale(d.emissive);if(d.opacity<1){mm.alpha=d.opacity;}return mm;};
    if(d.type==="cube"||d.type==="plane"){m=BABYLON.MeshBuilder.CreateBox("o",{width:sc[0],height:Math.max(sc[1],.08),depth:sc[2]},scene);m.material=M();}
    else if(d.type==="sphere"||d.type==="rock"){m=BABYLON.MeshBuilder.CreateSphere("o",{diameter:sc[0],segments:14},scene);m.scaling.set(1,sc[1]/sc[0]||1,sc[2]/sc[0]||1);m.material=M();}
    else if(d.type==="cylinder"){m=BABYLON.MeshBuilder.CreateCylinder("o",{diameter:sc[0],height:sc[1],tessellation:18},scene);m.material=M();}
    else if(d.type==="cone"){m=BABYLON.MeshBuilder.CreateCylinder("o",{diameterTop:0,diameterBottom:sc[0],height:sc[1],tessellation:14},scene);m.material=M();}
    else if(d.type==="torus"){m=BABYLON.MeshBuilder.CreateTorus("o",{diameter:sc[0],thickness:.22,tessellation:20},scene);m.material=M();}
    else if(d.type==="tree"){
      const trunk=BABYLON.MeshBuilder.CreateCylinder("trunk",{diameter:.42,height:1.8,tessellation:8},scene);
      trunk.position.set(x,.9*sc[1],z);trunk.material=mat(scene,"#6b4a2b");addMesh(trunk);
      m=BABYLON.MeshBuilder.CreateSphere("leaves",{diameter:2.3*sc[0],segments:10},scene);
      m.position.set(x,(1.8+1.05)*sc[1],z);m.material=mat(scene,d.color||"#2f5d34");
      solids.push({minX:x-.35,maxX:x+.35,minZ:z-.35,maxZ:z+.35,top:1.8*sc[1]});
    }
    else if(d.type==="house"){
      m=BABYLON.MeshBuilder.CreateBox("house",{width:5.4*sc[0],height:3.2*sc[1],depth:4.6*sc[2]},scene);
      m.position.set(x,1.6*sc[1],z);m.material=M();
      const roof=BABYLON.MeshBuilder.CreateCylinder("roof",{diameterTop:0,diameterBottom:5.6*sc[0],height:1.9*sc[1],tessellation:4},scene);
      roof.position.set(x,(3.2+.95)*sc[1],z);roof.rotation.y=Math.PI/4;roof.material=mat(scene,"#9c4a2f");addMesh(roof);
      const door=BABYLON.MeshBuilder.CreateBox("door",{width:1,height:2,depth:.1},scene);
      door.position.set(x,1,z+2.32*sc[2]);door.material=mat(scene,"#5b3a1e");
      solids.push({minX:x-2.7*sc[0],maxX:x+2.7*sc[0],minZ:z-2.3*sc[2],maxZ:z+2.3*sc[2],top:3.2*sc[1]});
    }
    else if(d.type==="coin"){
      m=BABYLON.MeshBuilder.CreateCylinder("coin",{diameter:.85,height:.14,tessellation:22},scene);
      m.rotation.x=Math.PI/2;const cm=mat(scene,"#f5c542");cm.emissiveColor=BABYLON.Color3.FromHexString("#8a6400");m.material=cm;
      m.position.set(x,Math.max(y,.9),z);coins.push({mesh:m,taken:false,baseY:m.position.y});
      continue;
    }
    else if(d.type==="water"){m=BABYLON.MeshBuilder.CreateBox("water",{width:sc[0],height:.25,depth:sc[2]},scene);const wm=mat(scene,"#1f7fbf");wm.alpha=.65;m.material=wm;m.position.set(x,.12,z);continue;}
    else if(d.type==="fire"||d.type==="sparks"||d.type==="smoke"){
      m=BABYLON.MeshBuilder.CreateSphere("fx",{diameter:.8,segments:8},scene);
      const fm=mat(scene,d.type==="smoke"?"#9aa0ab":"#f97316");fm.emissiveColor=BABYLON.Color3.FromHexString(d.type==="smoke"?"#333333":"#c2410c");fm.alpha=.85;m.material=fm;
      m.position.set(x,.55,z);m.userData={fx:d.type};continue;
    }
    else if(d.type==="trigger"){m=BABYLON.MeshBuilder.CreateBox("trig",{width:sc[0],height:sc[1],depth:sc[2]},scene);const tm=mat(scene,"#22c55e");tm.alpha=.18;m.material=tm;}
    else if(d.type==="pointLight"||d.type==="spotLight"){
      const pl=new BABYLON.PointLight("pl",new BABYLON.Vector3(x,y,z),scene);
      pl.intensity=.55;pl.range=(d.light&&d.light.range)||16;
      try{pl.diffuse=BABYLON.Color3.FromHexString((d.light&&d.light.color)||"#ffd9a0");}catch(e){}
      continue;
    }
    else continue;
    if(m&&d.type!=="tree"&&d.type!=="house"){m.position.set(x,y,z);if(d.rot)m.rotation.y=(d.rot[1]||0)*Math.PI/180;}
    if(m)addMesh(m);
    if(d.solid&&d.type!=="tree"&&d.type!=="house"){
      const hw=Math.max(sc[0],.6)/2,hd=Math.max(sc[2],.6)/2;
      solids.push({minX:x-hw,maxX:x+hw,minZ:z-hd,maxZ:z+hd,top:y+sc[1]/2});
    }
  }

  const me=buildAvatar(scene,profile().avatar,profile().username);
  me.position.copyFrom(spawn);
  me.getChildMeshes().forEach(mm=>{if(shadow)shadow.addShadowCaster(mm);});
  const st={engine,scene,me,velY:0,grounded:true,yaw:Math.PI,pitch:.32,keys:{},joy:{x:0,y:0},
    coinsGot:0,room:roomCode||null,mqtt:null,remotes:new Map(),myId:uid(),t:0,lastPub:0,game};
  play=st;
  $("#playCoins").textContent="🪙 0 / "+coins.length;
  updateRoomUI();

  /* multiplayer */
  if(roomCode){
    const topic="nexaplay/room/"+roomCode;
    st.mqtt=new MQTT((t,payload)=>{
      let d;try{d=JSON.parse(payload);}catch(e){return;}
      if(!d||d.id===st.myId)return;
      if(d.kind==="pos"){
        let r=st.remotes.get(d.id);
        if(!r){const root=buildAvatar(scene,d.avatar||profile().avatar,d.name||"Player");
          r={root,target:new BABYLON.Vector3(d.x,d.y,d.z),yaw:d.yaw||0,last:Date.now(),speed:0};
          st.remotes.set(d.id,r);chatLine("",(d.name||"Player")+" joined the room 👋");updateRoomUI();}
        r.target.set(d.x,d.y,d.z);r.yaw=d.yaw||0;r.speed=d.speed||0;r.last=Date.now();
      }else if(d.kind==="chat"){chatLine(d.name||"Player",d.text||"");beep(520,.07);}
      else if(d.kind==="bye"){const r=st.remotes.get(d.id);if(r){r.root.dispose();st.remotes.delete(d.id);updateRoomUI();}}
    },ok=>{
      $("#netStatus").textContent=ok?"🟢 Online — room "+roomCode:"🔴 Offline — playing solo";
      if(ok)st.mqtt.subscribe(topic);
    });
    st.mqtt.connect({topic,payload:JSON.stringify({kind:"bye",id:st.myId})});
    $("#netStatus").textContent="⏳ Joining room…";
  }else $("#netStatus").textContent="Solo mode";

  /* controls */
  const kd=e=>{st.keys[e.code]=true;if(e.code==="Space")e.preventDefault();};
  const ku=e=>{st.keys[e.code]=false;};
  window.addEventListener("keydown",kd);window.addEventListener("keyup",ku);
  st.cleanup=()=>{window.removeEventListener("keydown",kd);window.removeEventListener("keyup",ku);};
  let drag=null;
  canvas.addEventListener("pointerdown",e=>{drag={x:e.clientX,y:e.clientY,id:e.pointerId};});
  canvas.addEventListener("pointermove",e=>{if(drag&&e.pointerId===drag.id){
    st.yaw-=(e.clientX-drag.x)*.008;st.pitch=clamp(st.pitch+(e.clientY-drag.y)*.006,-.15,1.15);
    drag.x=e.clientX;drag.y=e.clientY;}});
  canvas.addEventListener("pointerup",()=>drag=null);
  canvas.addEventListener("pointercancel",()=>drag=null);

  engine.runRenderLoop(()=>{
    const dt=Math.min(engine.getDeltaTime()/1000,.05);st.t+=dt;
    let ix=st.joy.x,iz=st.joy.y;
    if(st.keys.KeyW||st.keys.ArrowUp)iz-=1; if(st.keys.KeyS||st.keys.ArrowDown)iz+=1;
    if(st.keys.KeyA||st.keys.ArrowLeft)ix-=1; if(st.keys.KeyD||st.keys.ArrowRight)ix+=1;
    const mag=Math.hypot(ix,iz);
    let speed=0;
    if(mag>.12){
      ix/=Math.max(mag,1);iz/=Math.max(mag,1);
      const sin=Math.sin(st.yaw),cos=Math.cos(st.yaw);
      const wx=ix*cos-iz*sin, wz=-ix*sin-iz*cos;
      speed=6.2;
      me.position.x=clamp(me.position.x+wx*speed*dt,-66,66);
      me.position.z=clamp(me.position.z+wz*speed*dt,-66,66);
      me.rotation.y=Math.atan2(wx,wz);
      /* solid push-out (side se) */
      for(const s of solids){
        if(me.position.y<s.top-.45&&me.position.x>s.minX-.32&&me.position.x<s.maxX+.32&&me.position.z>s.minZ-.32&&me.position.z<s.maxZ+.32){
          const dxl=me.position.x-(s.minX-.32),dxr=(s.maxX+.32)-me.position.x;
          const dzl=me.position.z-(s.minZ-.32),dzr=(s.maxZ+.32)-me.position.z;
          const m=Math.min(dxl,dxr,dzl,dzr);
          if(m===dxl)me.position.x=s.minX-.32;else if(m===dxr)me.position.x=s.maxX+.32;
          else if(m===dzl)me.position.z=s.minZ-.32;else me.position.z=s.maxZ+.32;
        }
      }
    }
    /* gravity + ground/solid top */
    let floor=0;
    for(const s of solids){
      if(me.position.x>s.minX-.25&&me.position.x<s.maxX+.25&&me.position.z>s.minZ-.25&&me.position.z<s.maxZ+.25)
        if(s.top<=me.position.y+.55&&s.top>floor)floor=s.top;
    }
    if((st.keys.Space||st.jumpHeld)&&st.grounded){st.velY=7.6;st.grounded=false;beep(440,.09);}
    st.velY-=21*dt;me.position.y+=st.velY*dt;
    if(me.position.y<=floor){me.position.y=floor;st.velY=0;st.grounded=true;}else st.grounded=false;
    if(me.position.y<-6){me.position.copyFrom(spawn);st.velY=0;toast("Respawned");}
    animateAvatar(me,st.t,speed);
    /* coins */
    for(const c of coins){
      if(c.taken)continue;
      c.mesh.rotation.z+=dt*3;c.mesh.position.y=c.baseY+Math.sin(st.t*2.4+c.baseY)*.12;
      if(BABYLON.Vector3.Distance(me.position.clone().add(new BABYLON.Vector3(0,1,0)),c.mesh.position)<1.25){
        c.taken=true;c.mesh.setEnabled(false);st.coinsGot++;
        profile().coins+=1;save();$("#coinBal").textContent=profile().coins;
        $("#playCoins").textContent="🪙 "+st.coinsGot+" / "+coins.length;
        beep(990,.12);toast("+1 coin! 🪙 Total "+profile().coins);
      }
    }
    /* camera follow */
    const dist=8.5;
    const cx=me.position.x-Math.sin(st.yaw)*Math.cos(st.pitch)*dist;
    const cz=me.position.z-Math.cos(st.yaw)*Math.cos(st.pitch)*dist;
    const cy=me.position.y+1.8+Math.sin(st.pitch)*dist;
    BABYLON.Vector3.LerpToRef(cam.position,new BABYLON.Vector3(cx,Math.max(cy,me.position.y+1.2),cz),.22,cam.position);
    cam.setTarget(me.position.add(new BABYLON.Vector3(0,1.7,0)));
    /* remotes */
    const now=Date.now();
    for(const [id,r] of st.remotes){
      if(now-r.last>7000){r.root.dispose();st.remotes.delete(id);updateRoomUI();continue;}
      BABYLON.Vector3.LerpToRef(r.root.position,r.target,.25,r.root.position);
      r.root.rotation.y=r.yaw;animateAvatar(r.root,st.t,r.speed);
    }
    /* publish presence */
    if(st.mqtt&&st.mqtt.alive&&now-st.lastPub>130){
      st.lastPub=now;
      st.mqtt.publish("nexaplay/room/"+st.room,JSON.stringify({kind:"pos",id:st.myId,
        name:profile().username,avatar:profile().avatar,
        x:+me.position.x.toFixed(2),y:+me.position.y.toFixed(2),z:+me.position.z.toFixed(2),
        yaw:+me.rotation.y.toFixed(2),speed}));
    }
    scene.render();
  });
  st.spawn=spawn;
  window.__nexaplayPlay=st; /* test hook */
}
function updateRoomUI(){
  if(!play)return;
  const b=$("#roomBadge");
  if(play.room){b.classList.remove("hidden");b.textContent="Room: "+play.room+" · "+(play.remotes.size+1)+" player";}
  else b.classList.add("hidden");
}
function chatLine(name,text){
  const log=$("#chatLog");const div=document.createElement("div");div.className="chat-line";
  div.innerHTML=name?`<b>${esc(name)}:</b> ${esc(text)}`:esc(text);
  log.appendChild(div);while(log.children.length>6)log.removeChild(log.firstChild);
  setTimeout(()=>{if(div.parentNode)div.remove();},9000);
}
function exitPlay(){
  if(!play)return;
  if(play.mqtt){play.mqtt.publish("nexaplay/room/"+play.room,JSON.stringify({kind:"bye",id:play.myId}));play.mqtt.disconnect();}
  play.cleanup&&play.cleanup();
  play.engine.dispose();play=null;window.__nexaplayPlay=null;
  $("#playWrap").classList.add("hidden");
  renderAll();
}
function roomCodeGen(){const ch="ABCDEFGHJKMNPQRSTUVWXYZ23456789";let s="";for(let i=0;i<6;i++)s+=ch[Math.floor(Math.random()*ch.length)];return s;}

/* joystick */
(function(){
  const joy=$("#joy"),knob=$("#joyKnob");let id=null;
  function move(e){
    const r=joy.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;
    let dx=(e.clientX-cx)/(r.width/2),dy=(e.clientY-cy)/(r.height/2);
    const m=Math.hypot(dx,dy);if(m>1){dx/=m;dy/=m;}
    knob.style.transform=`translate(calc(-50% + ${dx*36}px),calc(-50% + ${dy*36}px))`;
    if(play){play.joy.x=dx;play.joy.y=dy;}
  }
  joy.addEventListener("pointerdown",e=>{id=e.pointerId;joy.setPointerCapture(id);move(e);});
  joy.addEventListener("pointermove",e=>{if(e.pointerId===id)move(e);});
  const end=e=>{if(e.pointerId!==id)return;id=null;knob.style.transform="translate(-50%,-50%)";if(play){play.joy.x=0;play.joy.y=0;}};
  joy.addEventListener("pointerup",end);joy.addEventListener("pointercancel",end);
  const jb=$("#jumpBtn");
  jb.addEventListener("pointerdown",e=>{e.preventDefault();if(play)play.jumpHeld=true;});
  ["pointerup","pointercancel","pointerleave"].forEach(ev=>jb.addEventListener(ev,()=>{if(play)play.jumpHeld=false;}));
})();

/* ---------- wiring + boot ---------- */
function wire(){
  $$("#bottomNav button").forEach(b=>b.onclick=()=>{goto(b.dataset.nav);beep(600,.05);});
  $$("[data-goto]").forEach(b=>b.onclick=()=>goto(b.dataset.goto));
  $("#searchBox").addEventListener("input",renderDiscover);
  $("#themeBtn").onclick=toggleTheme;
  $("#themeBtn2").onclick=toggleTheme;
  $("#topSearch").onclick=()=>{goto("discover");setTimeout(()=>$("#searchBox").focus(),250);};
  $("#sheetClose").onclick=closeSheet;
  $("#sheetBg").onclick=closeSheet;
  $("#sheetPlay").onclick=()=>sheetGame&&startPlay(sheetGame,null);
  $("#sheetCreateRoom").onclick=()=>{if(!sheetGame)return;const code=roomCodeGen();startPlay(sheetGame,code);
    setTimeout(()=>toast("Room code: "+code+" — send it to a friend!"),600);};
  $("#sheetJoin").onclick=()=>{
    const code=$("#joinCode").value.trim().toUpperCase();
    if(code.length<4){toast("Enter the correct room code (ask your friend)");return;}
    if(sheetGame)startPlay(sheetGame,code);
  };
  $("#newWorldBtn").onclick=()=>{
    const n=S.worlds.length+1;
    const w={id:uid(),name:"My Worlds "+n,desc:"",category:"Sandbox",creator:profile().username,
      published:false,project:starterProject("My Worlds "+n)};
    S.worlds.unshift(w);save();renderAll();openStudio(w);
  };
  $("#editCancel").onclick=()=>$("#editWrap").classList.add("hidden");
  document.querySelector(".sheet-bg2").onclick=()=>$("#editWrap").classList.add("hidden");
  $("#editSave").onclick=()=>{
    if(!editWorld)return;
    const name=$("#editName").value.trim();
    if(!name){toast("Name cannot be empty");return;}
    editWorld.name=name.slice(0,40);editWorld.desc=$("#editDesc").value.trim();
    editWorld.category=$("#editCat").value;
    if(editWorld.project)editWorld.project.projectName=editWorld.name;
    save();$("#editWrap").classList.add("hidden");renderAll();toast("Saved ✓");
  };
  $("#avatarSave").onclick=()=>{
    profile().avatar=Object.assign({},draftAvatar);save();renderAll();
    toast("Avatar saved! 🎉");beep(880,.12);
  };
  $("#editNameBtn").onclick=()=>{
    const n=prompt("Enter a new username:",profile().username);
    if(n&&n.trim()){profile().username=n.trim().slice(0,20);save();renderAll();toast("Name changed to "+profile().username);}
  };
  $("#friendAddBtn").onclick=()=>{
    const v=$("#friendInput").value.trim();
    if(!v){toast("Enter your friend's username");return;}
    if(v.toLowerCase()===profile().username.toLowerCase()){toast("That is you 😄");return;}
    if(profile().friends.some(f=>f.toLowerCase()===v.toLowerCase())){toast("This friend is already added");return;}
    profile().friends.push(v.slice(0,20));save();$("#friendInput").value="";renderProfile();
    if(presenceMQTT)presenceMQTT.subscribe("nexaplay/presence/"+v.toLowerCase());
    toast(v+" is now your friend 🤝");
  };
  $("#qualitySel").onchange=e=>{profile().settings.quality=e.target.value;save();toast("Graphics: "+e.target.value+" (applies next time you play)");};
  $("#soundBtn").onclick=()=>{profile().settings.sound=!profile().settings.sound;save();renderProfile();if(profile().settings.sound)beep(880,.1);};
  $("#resetBtn").onclick=()=>{
    if(confirm("All data — profile, coins, worlds, friends — will be deleted. Are you sure?")){
      localStorage.removeItem(LS);location.reload();
    }
  };
  $("#exitPlay").onclick=exitPlay;
  $("#respawnBtn").onclick=()=>{if(play){play.me.position.copyFrom(play.spawn);play.velY=0;toast("Respawn!");}};
  const sendChat=()=>{
    const v=$("#chatInput").value.trim();if(!v||!play)return;
    chatLine(profile().username,v);$("#chatInput").value="";
    if(play.mqtt&&play.mqtt.alive)play.mqtt.publish("nexaplay/room/"+play.room,
      JSON.stringify({kind:"chat",id:play.myId,name:profile().username,text:v}));
    else if(play.room)toast("You are offline — the message did not reach your friend");
  };
  $("#chatSend").onclick=sendChat;
  $("#chatInput").addEventListener("keydown",e=>{if(e.key==="Enter")sendChat();e.stopPropagation();});
  $("#setupBtn").onclick=finishSetup;
  $("#setupName").addEventListener("keydown",e=>{if(e.key==="Enter")finishSetup();});
  window.addEventListener("resize",()=>{if(avEngine)avEngine.resize();if(play)play.engine.resize();});
}
function finishSetup(){
  const name=$("#setupName").value.trim();
  if(name.length<3){toast("Username must be at least 3 characters");return;}
  S.profile={username:name.slice(0,20),coins:50,friends:[],
    avatar:{skin:"#f2c79b",shirt:"#2563eb",pants:"#1e3a5f",hat:"cap",face:"smile"},
    settings:{quality:"medium",sound:true,theme:"dark"}};
  save();enterApp();
  toast("Welcome! +50 coins 🪙");
}
function enterApp(){
  $("#setup").classList.add("hidden");
  $("#app").classList.remove("hidden");
  goto("home");startPresence();
}
function boot(){
  load();wire();
  $("#loadFill").style.width="100%";
  setTimeout(()=>{
    $("#splash").classList.add("hidden");
    if(profile())enterApp();
    else{$("#setup").classList.remove("hidden");setTimeout(()=>$("#setupName").focus(),300);}
  },900);
  if("serviceWorker" in navigator&&location.protocol.startsWith("http")){
    navigator.serviceWorker.register("sw.js").catch(()=>{});
  }
  window.__nexaplay={get state(){return S;},goto,startPlay,exitPlay,TEST_WORLD};
}
boot();
