"use strict";
/* NexaPlay v2 — original clean-room game platform. No third-party game assets, names or artwork. */
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const CATS=["Adventure","Obby","Tycoon","Horror","Racing","Sandbox"];
const CAT_ICON={Adventure:"🗺️",Obby:"🧱",Tycoon:"🏭",Horror:"👻",Racing:"🏎️",Sandbox:"🎨"};
const CAT_GRAD={Adventure:"linear-gradient(135deg,#14532d,#0ea5e9)",Obby:"linear-gradient(135deg,#7c2d12,#f59e0b)",Tycoon:"linear-gradient(135deg,#713f12,#eab308)",Horror:"linear-gradient(135deg,#1e1b2e,#6d28d9)",Racing:"linear-gradient(135deg,#7f1d1d,#f97316)",Sandbox:"linear-gradient(135deg,#134e4a,#2dd4bf)"};
const LS="nexaplay-v1";
const FRIEND_COLORS=["#7c3aed","#2563eb","#db2777","#059669","#d97706","#0891b2"];

/* ---------- original SVG icons ---------- */
const ICON_PATHS={
menu:'<path d="M4 7h16M4 12h16M4 17h10"/>',
search:'<circle cx="11" cy="11" r="7"/><path d="m20 20-3.8-3.8"/>',
bell:'<path d="M18 9a6 6 0 1 0-12 0c0 6-2.5 7-2.5 7h17S18 15 18 9"/><path d="M10 20a2.2 2.2 0 0 0 4 0"/>',
home:'<path d="m4 11 8-7 8 7"/><path d="M6 9.5V20h12V9.5"/><path d="M10 20v-6h4v6"/>',
moments:'<rect x="4" y="5" width="16" height="14" rx="3" transform="rotate(-4 12 12)"/><path d="m10.5 9.5 5 2.7-5 2.7z" fill="currentColor" stroke="none"/>',
chat:'<path d="M4 5h16v11H9l-5 4z"/>',
plus:'<path d="M12 5v14M5 12h14"/>',
back:'<path d="m14.5 5.5-6 6.5 6 6.5"/>',
chev:'<path d="m9.5 5.5 6 6.5-6 6.5"/>',
bookmark:'<path d="M7 4h10v16l-5-4-5 4z"/>',
clock:'<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
users:'<circle cx="9" cy="8.5" r="3.5"/><path d="M3.5 20c.6-3.2 2.8-5 5.5-5s4.9 1.8 5.5 5"/><path d="M16 5.6a3.5 3.5 0 0 1 0 6M17.8 15.4c1.6.7 2.5 2.2 2.9 4.6"/>',
box:'<path d="M4 8.5 12 4l8 4.5v7L12 20l-8-4.5z"/><path d="m4 8.5 8 4.5 8-4.5M12 13v7"/>',
mail:'<rect x="3.5" y="6" width="17" height="12" rx="2"/><path d="m4 7 8 6 8-6"/>',
gear:'<circle cx="12" cy="12" r="3.2"/><path d="M12 3.5v3M12 17.5v3M3.5 12h3M17.5 12h3M6 6l2.1 2.1M15.9 15.9 18 18M18 6l-2.1 2.1M8.1 15.9 6 18"/>',
shield:'<path d="M12 3.5 5 6v6c0 4.4 3 7.2 7 8.5 4-1.3 7-4.1 7-8.5V6z"/><path d="m9 11.8 2.2 2.2L15.5 9.5"/>',
book:'<path d="M5 4.5h13v15H5z"/><path d="M5 4.5v15M9 9h5"/>',
hammer:'<path d="m14.5 4.5 5 5L13 16l-5-5z"/><path d="m9.5 12.5-5 5a1.8 1.8 0 0 0 2.5 2.5l5-5"/>',
heart:'<path d="M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 7a4.3 4.3 0 0 1 7.5 3c0 5.4-7.5 10-7.5 10z"/>',
thumb:'<path d="M7 11v9H4v-9z"/><path d="M7 11.5 11.5 4c1.8 0 3 1.3 2.8 3.1l-.5 2.9H20l-1.2 8.2A2 2 0 0 1 16.8 20H7"/>',
share:'<path d="M13 5.5 19 11l-6 5.5v-4C7.5 12.5 5 14.5 4 17c0-6 3-9.5 9-10z"/>',
comment:'<path d="M4 5h16v11H9l-5 4z"/><path d="M8 9.5h8M8 12.5h5"/>',
camera:'<rect x="3.5" y="7" width="17" height="13" rx="2.5"/><circle cx="12" cy="13.5" r="3.6"/><path d="M9 7l1.2-2.5h3.6L15 7"/>',
compose:'<path d="M5 20h4.5L20 9.5a2.4 2.4 0 0 0-3.4-3.4L6 16.5z"/><path d="m14.5 7.5 3 3"/>',
party:'<path d="M5 21 8.5 8.5 16 16z"/><path d="M14 4.5h.01M18.5 7h.01M16 2.8h.01M20.5 11h.01"/>',
play:'<path d="m8 5.5 11 6.5-11 6.5z" fill="currentColor" stroke="none"/>',
x:'<path d="m6 6 12 12M18 6 6 18"/>',
check:'<path d="m4.5 12.5 5 5L20 6.5"/>',
sun:'<circle cx="12" cy="12" r="4"/><path d="M12 3v2.5M12 18.5V21M3 12h2.5M18.5 12H21M5.6 5.6l1.8 1.8M16.6 16.6l1.8 1.8M18.4 5.6l-1.8 1.8M7.4 16.6l-1.8 1.8"/>',
moon:'<path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5z"/>'
};
const icon=(n,cls)=>`<svg class="icon ${cls||""}" viewBox="0 0 24 24" aria-hidden="true">${ICON_PATHS[n]||""}</svg>`;

/* ---------- avatar item catalogue (original) ---------- */
const ITEMS=[
{id:"preset-classic",name:"Classic",tab:"Avatars",type:"preset",price:0,icon:"🧍",value:{skin:"#eceef0",shirt:"#2563eb",pants:"#23272e",hat:"none",face:"smile",hairColor:"#b45a1b",hairStyle:"spiky",jacket:"#191b1e",shoes:"#f8fafc"}},
{id:"preset-hero",name:"Hero",tab:"Avatars",type:"preset",price:60,icon:"🦸",value:{skin:"#e0a878",shirt:"#dc2626",pants:"#111827",hat:"none",face:"cool",hairColor:"#191b1e",hairStyle:"spiky",jacket:"#7f1d1d",shoes:"#111827"}},
{id:"preset-star",name:"Pop Star",tab:"Avatars",type:"preset",price:80,icon:"🌟",value:{skin:"#ffd9b3",shirt:"#ec4899",pants:"#7c3aed",hat:"halo",face:"happy",hairColor:"#ec4899",hairStyle:"bun",jacket:"#f8fafc",shoes:"#ec4899"}},
{id:"preset-robot",name:"Robot",tab:"Avatars",type:"preset",price:100,icon:"🤖",value:{skin:"#c9d1d9",shirt:"#374151",pants:"#111827",hat:"headphones",face:"cool",hairColor:"#6b7280",hairStyle:"flat",jacket:"#374151",shoes:"#6b7280"}},
{id:"bg-city",name:"Block City",tab:"Backgrounds",type:"background",price:0,icon:"🏙️",value:"city"},
{id:"bg-sunset",name:"Sunset",tab:"Backgrounds",type:"background",price:40,icon:"🌇",value:"sunset"},
{id:"bg-forest",name:"Forest",tab:"Backgrounds",type:"background",price:40,icon:"🌲",value:"forest"},
{id:"bg-space",name:"Space",tab:"Backgrounds",type:"background",price:70,icon:"🚀",value:"space"},
{id:"bg-studio",name:"Studio",tab:"Backgrounds",type:"background",price:0,icon:"⬜",value:"studio"},
{id:"skin-1",name:"Skin Tone 1",tab:"Body",type:"skin",price:0,value:"#f2c79b"},
{id:"skin-2",name:"Skin Tone 2",tab:"Body",type:"skin",price:0,value:"#e0a878"},
{id:"skin-3",name:"Skin Tone 3",tab:"Body",type:"skin",price:0,value:"#b97a4e"},
{id:"skin-4",name:"Skin Tone 4",tab:"Body",type:"skin",price:0,value:"#8a5632"},
{id:"skin-alien",name:"Alien Skin",tab:"Body",type:"skin",price:50,value:"#8ee06b"},
{id:"face-smile",name:"Smile Face",tab:"Body",type:"face",price:0,icon:"🙂",value:"smile"},
{id:"face-happy",name:"Happy Face",tab:"Body",type:"face",price:20,icon:"😄",value:"happy"},
{id:"face-cool",name:"Cool Face",tab:"Body",type:"face",price:30,icon:"😎",value:"cool"},
{id:"face-sleepy",name:"Sleepy Face",tab:"Body",type:"face",price:20,icon:"😴",value:"sleepy"},
{id:"shirt-blue",name:"Blue Shirt",tab:"Clothing",type:"shirt",price:0,value:"#2563eb"},
{id:"shirt-red",name:"Red Shirt",tab:"Clothing",type:"shirt",price:15,value:"#dc2626"},
{id:"shirt-green",name:"Green Shirt",tab:"Clothing",type:"shirt",price:15,value:"#16a34a"},
{id:"shirt-purple",name:"Purple Shirt",tab:"Clothing",type:"shirt",price:25,value:"#7c3aed"},
{id:"shirt-gold",name:"Gold Shirt",tab:"Clothing",type:"shirt",price:90,value:"#f59e0b"},
{id:"shirt-pink",name:"Pink Shirt",tab:"Clothing",type:"shirt",price:25,value:"#ec4899"},
{id:"shirt-black",name:"Black Shirt",tab:"Clothing",type:"shirt",price:25,value:"#111827"},
{id:"pants-navy",name:"Navy Pants",tab:"Clothing",type:"pants",price:0,value:"#1e3a5f"},
{id:"pants-black",name:"Black Pants",tab:"Clothing",type:"pants",price:15,value:"#111827"},
{id:"pants-jeans",name:"Grey Jeans",tab:"Clothing",type:"pants",price:15,value:"#374151"},
{id:"pants-white",name:"White Pants",tab:"Clothing",type:"pants",price:25,value:"#e5e7eb"},
{id:"hat-none",name:"No Hat",tab:"Clothing",type:"hat",price:0,icon:"🚫",value:"none"},
{id:"hat-cap",name:"Cap",tab:"Clothing",type:"hat",price:0,icon:"🧢",value:"cap"},
{id:"hat-crown",name:"Crown",tab:"Clothing",type:"hat",price:120,icon:"👑",value:"crown"},
{id:"hat-halo",name:"Halo",tab:"Clothing",type:"hat",price:80,icon:"😇",value:"halo"},
{id:"hat-headphones",name:"Headphones",tab:"Clothing",type:"hat",price:60,icon:"🎧",value:"headphones"},
{id:"hair-spiky",name:"Spiky Hair",tab:"Body",type:"hairStyle",price:0,icon:"🦔",value:"spiky"},
{id:"hair-flat",name:"Flat Hair",tab:"Body",type:"hairStyle",price:15,icon:"💇",value:"flat"},
{id:"hair-mohawk",name:"Mohawk",tab:"Body",type:"hairStyle",price:45,icon:"🔥",value:"mohawk"},
{id:"hair-bun",name:"Hair Bun",tab:"Body",type:"hairStyle",price:30,icon:"🍡",value:"bun"},
{id:"hair-none",name:"No Hair",tab:"Body",type:"hairStyle",price:0,icon:"🚫",value:"none"},
{id:"hairc-brown",name:"Orange Brown Hair",tab:"Body",type:"hairColor",price:0,value:"#b45a1b"},
{id:"hairc-black",name:"Black Hair",tab:"Body",type:"hairColor",price:10,value:"#191b1e"},
{id:"hairc-blonde",name:"Blonde Hair",tab:"Body",type:"hairColor",price:20,value:"#e8c15a"},
{id:"hairc-blue",name:"Blue Hair",tab:"Body",type:"hairColor",price:35,value:"#2563eb"},
{id:"hairc-pink",name:"Pink Hair",tab:"Body",type:"hairColor",price:35,value:"#ec4899"},
{id:"hairc-green",name:"Green Hair",tab:"Body",type:"hairColor",price:35,value:"#16a34a"},
{id:"jacket-black",name:"Black Jacket",tab:"Clothing",type:"jacket",price:0,value:"#191b1e"},
{id:"jacket-none",name:"No Jacket",tab:"Clothing",type:"jacket",price:0,icon:"🚫",value:"none"},
{id:"jacket-denim",name:"Denim Jacket",tab:"Clothing",type:"jacket",price:40,value:"#2b4c7e"},
{id:"jacket-red",name:"Red Jacket",tab:"Clothing",type:"jacket",price:40,value:"#991b1b"},
{id:"jacket-white",name:"White Jacket",tab:"Clothing",type:"jacket",price:50,value:"#f1f2f4"},
{id:"shoes-white",name:"White Shoes",tab:"Clothing",type:"shoes",price:0,value:"#f8fafc"},
{id:"shoes-black",name:"Black Shoes",tab:"Clothing",type:"shoes",price:15,value:"#111827"},
{id:"shoes-red",name:"Red Shoes",tab:"Clothing",type:"shoes",price:25,value:"#dc2626"},
{id:"shoes-blue",name:"Blue Shoes",tab:"Clothing",type:"shoes",price:25,value:"#2563eb"}
];
const FREE_ITEMS=ITEMS.filter(i=>i.price===0).map(i=>i.id);

/* ---------- state (multi-profile, v1 migrated) ---------- */
let S=null;
function newProfile(username){
  return {id:uid(),username,coins:50,friends:[],
    avatar:{skin:"#eceef0",shirt:"#2563eb",pants:"#23272e",hat:"none",face:"smile",background:"city",hairColor:"#b45a1b",hairStyle:"spiky",jacket:"#191b1e",shoes:"#f8fafc"},
    settings:{quality:"medium",sound:true,theme:"light"},
    worlds:[],recent:[],favorites:[],ratings:{},playCounts:{},moments:[],chats:{},unread:{},
    communities:[],inventory:[...FREE_ITEMS],notifications:[],partyBanner:true,partyCode:null,createdAt:Date.now()};
}
function ensureProfile(p){
  const d=newProfile(p.username||"Player");
  for(const k of Object.keys(d))if(p[k]===undefined)p[k]=d[k];
  p.avatar=Object.assign({},d.avatar,p.avatar||{});
  p.settings=Object.assign({},d.settings,p.settings||{});
  for(const k of ["friends","worlds","recent","favorites","moments","communities","inventory","notifications"])
    if(!Array.isArray(p[k]))p[k]=d[k];
  for(const k of ["ratings","playCounts","chats","unread"])if(!p[k]||typeof p[k]!=="object")p[k]={};
  FREE_ITEMS.forEach(id=>{if(!p.inventory.includes(id))p.inventory.push(id);});
  return p;
}
function load(){
  let raw=null;try{raw=JSON.parse(localStorage.getItem(LS));}catch(e){}
  if(raw&&Array.isArray(raw.profiles)){
    S=raw;S.profiles=S.profiles.map(ensureProfile);
    if(!S.profiles.find(p=>p.id===S.activeId))S.activeId=S.profiles[0]?S.profiles[0].id:null;
  }else if(raw&&raw.profile){
    const p=ensureProfile(raw.profile);
    p.worlds=Array.isArray(raw.worlds)?raw.worlds:[];
    p.recent=Array.isArray(raw.recent)?raw.recent:[];
    S={profiles:[p],activeId:p.id};save();
  }else S={profiles:[],activeId:null};
}
function save(){try{localStorage.setItem(LS,JSON.stringify(S));}catch(e){toast("Save failed — is phone storage full?");}}
function P(){return S.profiles.find(p=>p.id===S.activeId)||S.profiles[0]||null;}
function profile(){return P();}
let toastT=null;
function toast(m){const t=$("#toast");t.textContent=m;t.classList.remove("hidden");clearTimeout(toastT);toastT=setTimeout(()=>t.classList.add("hidden"),2600);}
function notify(text){
  const p=P();if(!p)return;
  p.notifications.unshift({id:uid(),text,ts:Date.now(),read:false});
  p.notifications=p.notifications.slice(0,60);save();
}
function beep(f,d){if(!P()||!P().settings.sound)return;try{const ctx=beep.ctx||(beep.ctx=new(window.AudioContext||window.webkitAudioContext)());const o=ctx.createOscillator(),g=ctx.createGain();o.frequency.value=f;g.gain.setValueAtTime(.12,ctx.currentTime);g.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+(d||.15));o.connect(g).connect(ctx.destination);o.start();o.stop(ctx.currentTime+(d||.15));}catch(e){}}
function timeAgo(ts){
  const s=Math.max(0,(Date.now()-ts)/1000);
  if(s<60)return "now"; if(s<3600)return Math.floor(s/60)+"m";
  if(s<86400)return Math.floor(s/3600)+"h"; if(s<7*86400)return Math.floor(s/86400)+"d";
  return new Date(ts).toLocaleDateString("en-GB",{day:"numeric",month:"short",year:"numeric"});
}

/* ---------- CSS avatar preview ---------- */
const FACES={smile:"◡‿◡",cool:"■‿■",happy:"^‿^",sleepy:"-‿-"};
function cssAvatar(el,cfg){
  if(!el)return;
  el.innerHTML=`${cfg.hairStyle&&cfg.hairStyle!=="none"?`<div class="ca-hair" style="background:${cfg.hairColor||"#b45a1b"}"></div>`:""}${cfg.hat&&cfg.hat!=="none"?`<div class="ca-hat ${esc(cfg.hat)}"></div>`:""}<div class="ca-head" style="background:${cfg.skin}"></div><div class="ca-face">${FACES[cfg.face]||FACES.smile}</div><div class="ca-body" style="background:${cfg.jacket&&cfg.jacket!=="none"?cfg.jacket:cfg.shirt}"></div><div class="ca-leg l" style="background:${cfg.pants}"></div><div class="ca-leg r" style="background:${cfg.pants}"></div>`;
}
function friendColor(name){let h=0;for(const c of name)h=(h*31+c.charCodeAt(0))%997;return FRIEND_COLORS[h%FRIEND_COLORS.length];}
const onlineFriends=new Set();

/* ---------- starter world ---------- */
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
const TEST_WORLD={id:"test-world",name:"Test World",desc:"The first NexaPlay test world — explore, collect coins, and invite a friend with a room code. Build your own world from Create in the menu!",category:"Adventure",creator:"NexaPlay",published:true,builtin:true,project:starterProject("Test World")};

/* ---------- navigation ---------- */
let curScreen="home", homeTab="foryou";
function goto(name){
  curScreen=name;
  $$(".screen").forEach(s=>s.classList.add("hidden"));
  $("#screen-"+name).classList.remove("hidden");
  renderTopbar();renderNav();renderScreen();
  window.scrollTo(0,0);
  if(name==="me"&&meMode==="customize")window.__loadBabylon(()=>{if(curScreen==="me"&&meMode==="customize")initAvatarScene();});
  else stopAvatarScene();
}
function renderScreen(){
  if(!P())return;
  if(curScreen==="home")renderHome();
  else if(curScreen==="moments")renderMoments();
  else if(curScreen==="chat")renderChat();
  else if(curScreen==="me")renderMe();
}
function renderAll(){if(!P())return;applyTheme();renderTopbar();renderNav();renderScreen();if(!$("#drawerWrap").classList.contains("hidden"))renderDrawer();}
function unreadTotal(){const p=P();return p?Object.values(p.unread).reduce((a,b)=>a+b,0):0;}
function unreadNotifs(){const p=P();return p?p.notifications.filter(n=>!n.read).length:0;}
function renderNav(){
  const p=P();if(!p)return;
  const un=unreadTotal();
  $("#bottomNav").innerHTML=`
    <button data-nav="home" class="${curScreen==="home"?"active":""}">${icon("home")}<span>Home</span></button>
    <button data-nav="moments" class="${curScreen==="moments"?"active":""}">${icon("moments")}<span>Moments</span></button>
    <button data-nav="chat" class="${curScreen==="chat"?"active":""}">${icon("chat")}<span>Chat</span>${un?`<span class="nav-badge">${un>99?"99+":un}</span>`:""}</button>
    <button data-nav="me" class="${curScreen==="me"?"active":""}"><span class="me-nav-av">${(p.photoURL||p.avatarThumb)?`<img src="${esc(p.photoURL||p.avatarThumb)}" alt="" style="width:100%;height:100%;object-fit:cover">`:'<span class="css-avatar" id="navAvatar"></span>'}</span><span>Me</span></button>`;
  if($("#navAvatar"))cssAvatar($("#navAvatar"),p.avatar);
  $$("#bottomNav [data-nav]").forEach(b=>b.onclick=()=>{closePage();goto(b.dataset.nav);beep(600,.05);});
}
function menuBtn(){
  const un=unreadNotifs()+unreadTotal();
  return `<button class="icon-btn" id="menuBtn" aria-label="Menu">${icon("menu")}${un?'<span class="menu-dot"></span>':""}</button>`;
}
function renderTopbar(){
  const p=P();if(!p)return;
  const bar=$("#topbar");
  if(curScreen==="home"){
    const un=unreadNotifs();
    bar.innerHTML=`${menuBtn()}
      <div class="brand"><span class="logo-mark">N</span>NexaPlay</div>
      <div class="spacer"></div>
      <button class="icon-btn" id="topSearch" aria-label="Search">${icon("search")}</button>
      <button class="coin-btn" id="topCoins" aria-label="Coins"><span class="coin-ico">N</span><span id="coinBal">${p.coins}</span></button>
      <button class="icon-btn" id="topBell" aria-label="Notifications">${icon("bell")}${un?`<span class="dot-badge">${un>99?"99+":un}</span>`:""}</button>`;
    $("#topSearch").onclick=()=>openPage("Search",pageSearch);
    $("#topCoins").onclick=()=>openPage("Coins",pageEarn);
    $("#topBell").onclick=()=>openPage("Notifications",pageNotifications);
  }else if(curScreen==="moments"){
    bar.innerHTML=`${menuBtn()}<div class="top-title">Moments</div><div class="spacer"></div>
      <button class="icon-btn" id="momentAdd" aria-label="Create Moment">${icon("plus")}</button>
      <button class="icon-btn" id="momentMe" aria-label="Me"><span class="me-nav-av">${p.avatarThumb?`<img src="${p.avatarThumb}" alt="" style="width:100%;height:100%;object-fit:cover">`:'<span class="css-avatar" id="topAvatar"></span>'}</span></button>`;
    if($("#topAvatar"))cssAvatar($("#topAvatar"),p.avatar);
    $("#momentAdd").onclick=()=>$("#momentFile").click();
    $("#momentMe").onclick=()=>goto("me");
  }else if(curScreen==="chat"){
    bar.innerHTML=`${menuBtn()}<div class="top-title">Chat</div><div class="spacer"></div>
      <button class="icon-btn" id="chatSearchBtn" aria-label="Search chats">${icon("search")}</button>
      <button class="icon-btn" id="chatComposeBtn" aria-label="New chat">${icon("compose")}</button>`;
    $("#chatSearchBtn").onclick=()=>{const i=$("#chatSearch");if(i){i.classList.toggle("hidden");if(!i.classList.contains("hidden"))i.querySelector("input").focus();}};
    $("#chatComposeBtn").onclick=()=>openPage("New Chat",pageCompose);
  }else if(curScreen==="me"){
    bar.innerHTML=`${menuBtn()}
      <div class="pill-toggle">
        <button id="meTabMarket" class="${meMode==="marketplace"?"active":""}">Marketplace</button>
        <button id="meTabCustom" class="${meMode==="customize"?"active":""}">Customize</button>
      </div>
      <button class="icon-btn" id="meSearch" aria-label="Search items">${icon("search")}</button>`;
    $("#meTabMarket").onclick=()=>{meMode="marketplace";stopAvatarScene();renderTopbar();renderMe();};
    $("#meTabCustom").onclick=()=>{meMode="customize";renderTopbar();renderMe();
      window.__loadBabylon(()=>{if(curScreen==="me"&&meMode==="customize")initAvatarScene();});};
    $("#meSearch").onclick=()=>{meMode="marketplace";stopAvatarScene();renderTopbar();renderMe();
      setTimeout(()=>{const i=$("#marketSearch");if(i)i.focus();},60);};
  }
  const mb=$("#menuBtn");if(mb)mb.onclick=openDrawer;
}
function applyTheme(){
  const t=(P()&&P().settings.theme)||"light";
  document.body.classList.toggle("dark",t==="dark");
  document.documentElement.classList.toggle("dark",t==="dark");
  const meta=document.querySelector('meta[name="theme-color"]');
  if(meta)meta.setAttribute("content",t==="dark"?"#121212":"#ffffff");
}

/* ---------- games / tiles ---------- */
function allGames(){return [TEST_WORLD,...P().worlds.filter(w=>w.published)];}
function findGame(id){return id===TEST_WORLD.id?TEST_WORLD:P().worlds.find(w=>w.id===id);}
function thumbHTML(g){return `<div class="thumb" style="background:${CAT_GRAD[g.category]||CAT_GRAD.Sandbox}"><span class="thumb-art">${CAT_ICON[g.category]||"🎮"}</span></div>`;}
function ratingHTML(g){
  const r=P().ratings[g.id];
  if(r)return `<span class="tile-meta">${icon("thumb")}${r*20}% Rating</span>`;
  return `<span class="tile-meta">New</span>`;
}
function tileHTML(g,cls){
  return `<button class="tile ${cls||""}" data-game="${g.id}">${thumbHTML(g)}
    <span class="tile-title">${esc(g.name)}</span>${ratingHTML(g)}</button>`;
}
function bindTiles(root){root.querySelectorAll("[data-game]").forEach(c=>c.onclick=()=>openSheet(c.dataset.game));}

function renderHome(){
  const p=P(),el=$("#screen-home");
  const tabs=`<div class="home-tabs">
    <button data-htab="foryou" class="${homeTab==="foryou"?"active":""}">For you</button>
    <button data-htab="charts" class="${homeTab==="charts"?"active":""}">Charts</button></div>`;
  if(homeTab==="charts"){
    const ranked=[...allGames()].sort((a,b)=>(p.playCounts[b.id]||0)-(p.playCounts[a.id]||0));
    el.innerHTML=tabs+`<h3 class="sec">Top Playing</h3>`+ranked.map((g,i)=>`
      <button class="chart-row" data-game="${g.id}">
        <span class="chart-rank">${i+1}</span>${thumbHTML(g)}
        <span class="grow"><span class="tile-title" style="margin-top:0">${esc(g.name)}</span>
        <span class="tile-meta">${p.playCounts[g.id]?p.playCounts[g.id]+" plays by you":"Not played yet"}</span>
        ${ratingHTML(g)}</span>
      </button>`).join("");
  }else{
    const games=allGames();
    const recent=p.recent.map(findGame).filter(Boolean);
    el.innerHTML=tabs+`
    <div class="friends-row">
      <button class="friend-chip" id="addFriendChip">
        <span class="fc-circle add">${icon("users")}</span>
        <span class="fc-name">Add friends</span></button>
      ${p.friends.map(f=>`<button class="friend-chip" data-friend="${esc(f)}">
        <span class="fc-circle" style="background:${friendColor(f)}">${esc(f[0].toUpperCase())}
        ${onlineFriends.has(f.toLowerCase())?'<span class="fc-dot"></span>':""}</span>
        <span class="fc-name">${esc(f)}</span></button>`).join("")}
    </div>
    <h3 class="sec">Recommended For You</h3>
    ${games.length?tileHTML(games[0],"large-tile"):""}
    ${games.length>1?`<div class="grid2">${games.slice(1).map(g=>tileHTML(g)).join("")}</div>`:""}
    <h3 class="sec"><button class="sec-link" id="continueLink">Continue ${icon("chev")}</button></h3>
    ${recent.length?`<div class="continue-row">${recent.map(g=>tileHTML(g)).join("")}</div>`
      :`<p class="empty">Nothing played yet. Tap a game above to play your first world.</p>`}
    <h3 class="sec">Your Worlds</h3>
    ${p.worlds.length?`<div class="continue-row">${p.worlds.map(g=>tileHTML(g)).join("")}</div>`
      :`<p class="empty">No worlds yet. Open the menu and tap Create to build your first world.</p>`}`;
    const af=$("#addFriendChip");if(af)af.onclick=()=>openPage("Friends",pageFriends);
    const cl=$("#continueLink");if(cl)cl.onclick=()=>openPage("Continue Playing",pageContinue);
    el.querySelectorAll("[data-friend]").forEach(b=>b.onclick=()=>openThread(b.dataset.friend));
  }
  el.querySelectorAll("[data-htab]").forEach(b=>b.onclick=()=>{homeTab=b.dataset.htab;renderHome();});
  bindTiles(el);
}

/* ---------- game detail sheet ---------- */
let sheetGame=null;
function openSheet(id){
  const g=findGame(id);if(!g)return;sheetGame=g;
  const p=P(),fav=p.favorites.includes(g.id),rating=p.ratings[g.id]||0;
  $("#sheetBody").innerHTML=`
    <div class="thumb sheet-thumb" style="background:${CAT_GRAD[g.category]||CAT_GRAD.Sandbox}"><span class="thumb-art">${CAT_ICON[g.category]||"🎮"}</span></div>
    <h2>${esc(g.name)}</h2>
    <p class="sub">${esc(g.category)} · by ${esc(g.creator||p.username)}${g.published?"":" · Draft (only you)"}${p.playCounts[g.id]?" · "+p.playCounts[g.id]+" plays by you":""}</p>
    <div class="sheet-actions">
      <button class="btn-play-big" id="sheetPlay">▶&nbsp; Play</button>
      <button class="fav-btn ${fav?"on":""}" id="sheetFav" aria-label="Favorite">${icon("heart",fav?"fill":"")}</button>
    </div>
    <h3 class="sec" style="margin-left:0">Rate this game</h3>
    <div class="rate-row" id="rateRow">
      ${[1,2,3,4,5].map(n=>`<button data-rate="${n}" class="${n<=rating?"on":""}" aria-label="${n} stars">★</button>`).join("")}
      <span class="tiny">${rating?"Your rating: "+(rating*20)+"%":"Not rated yet"}</span>
    </div>
    <h3 class="sec" style="margin-left:0">About</h3>
    <p class="sub">${esc(g.desc||"No description yet.")}</p>
    <h3 class="sec" style="margin-left:0">Servers</h3>
    <div class="room-row"><button id="sheetCreateRoom" class="btn-ghost">Create Room (get a code)</button></div>
    <div class="room-row">
      <input id="joinCode" placeholder="Room code" maxlength="8" autocomplete="off">
      <button id="sheetJoin" class="btn-ghost">Join with Code</button>
    </div>
    <p class="tiny">Send the room code to a friend. Entering the same code brings them into your world.</p>`;
  $("#sheetWrap").classList.remove("hidden");
  $("#sheetPlay").onclick=()=>startPlay(g,null);
  $("#sheetFav").onclick=()=>{
    const i=p.favorites.indexOf(g.id);
    if(i>=0){p.favorites.splice(i,1);toast("Removed from Favorites");}
    else{p.favorites.push(g.id);toast("Added to Favorites");}
    save();openSheet(g.id);
  };
  $$("#rateRow [data-rate]").forEach(b=>b.onclick=()=>{
    p.ratings[g.id]=+b.dataset.rate;save();openSheet(g.id);renderScreen();
    toast("You rated "+g.name+" "+(p.ratings[g.id]*20)+"%");
  });
  $("#sheetCreateRoom").onclick=()=>{
    const code=roomCodeGen();startPlay(g,code);
    setTimeout(()=>toast("Room code: "+code+" — send it to a friend"),600);
  };
  $("#sheetJoin").onclick=()=>{
    const code=$("#joinCode").value.trim().toUpperCase();
    if(code.length<4){toast("Enter the correct room code");return;}
    startPlay(g,code);
  };
}
function closeSheet(){$("#sheetWrap").classList.add("hidden");}

/* ---------- drawer ---------- */
function openDrawer(){renderDrawer();$("#drawerWrap").classList.remove("hidden");}
function closeDrawer(){$("#drawerWrap").classList.add("hidden");}
function renderDrawer(){
  const p=P();if(!p)return;
  const un=unreadTotal();
  const item=(ic,label,page,badge)=>`<button class="drawer-item" data-drawer="${page}">${icon(ic)}<span class="grow">${label}</span>${badge?`<span class="count-badge">${badge}</span>`:""}</button>`;
  $("#drawer").innerHTML=`
    <div class="drawer-head">
      <div class="drawer-av">${(p.photoURL||p.avatarThumb)?`<img src="${esc(p.photoURL||p.avatarThumb)}" alt="" style="width:100%;height:100%;object-fit:cover">`:'<div class="css-avatar" id="drawerAvatar"></div>'}</div>
      <div class="grow">
        <div class="drawer-name">${esc(p.username)}</div>
        <div class="drawer-handle">@${esc(p.username.replace(/\s+/g,""))}</div>
      </div>
    </div>
    <div class="drawer-coins"><span class="coin-ico">N</span><span class="grow">${p.coins}</span>
      <button id="drawerEarn">Earn coins</button></div>
    ${item("bookmark","Favorites","favorites")}
    ${item("clock","Continue Playing","continue")}
    ${item("users","Friends","friends")}
    ${item("users","Communities","communities")}
    ${item("box","Inventory","inventory")}
    ${item("mail","Messages","messages",un||"")}
    ${item("gear","Settings","settings")}
    ${item("shield","Help &amp; Safety","help")}
    <div class="drawer-sep"></div>
    ${item("book","Learn","learn")}
    ${item("hammer","Create","create")}
    <button class="drawer-big" id="drawerSwitch">Switch accounts</button>
    <button class="drawer-big" id="drawerQuick">Quick sign-in</button>
    ${p.googleUid?'<button class="drawer-big" id="drawerSignOut">Sign out</button>':""}`;
  if($("#drawerAvatar"))cssAvatar($("#drawerAvatar"),p.avatar);
  $("#drawerEarn").onclick=()=>{closeDrawer();openPage("Coins",pageEarn);};
  $("#drawerSwitch").onclick=()=>{closeDrawer();openPage("Switch Accounts",pageSwitch);};
  $("#drawerQuick").onclick=()=>{closeDrawer();openPage("Quick Sign-in",pageQuick);};
  const so=$("#drawerSignOut");if(so)so.onclick=()=>{closeDrawer();signOutGoogle();};
  const pages={favorites:["Favorites",pageFavorites],continue:["Continue Playing",pageContinue],
    friends:["Friends",pageFriends],communities:["Communities",pageCommunities],
    inventory:["Inventory",pageInventory],messages:["Messages",()=>{closePage();goto("chat");}],
    settings:["Settings",pageSettings],help:["Help & Safety",pageHelp],
    learn:["Learn",pageLearn],create:["Create",pageCreate]};
  $$("#drawer [data-drawer]").forEach(b=>b.onclick=()=>{
    closeDrawer();const [t,fn]=pages[b.dataset.drawer];openPage(t,fn);
  });
}

/* ---------- sub pages ---------- */
let pageStack=[];
function openPage(title,renderFn){
  pageStack.push({title,renderFn});
  $("#pageWrap").classList.remove("hidden");
  showPage();
}
function showPage(){
  const top=pageStack[pageStack.length-1];if(!top)return;
  $("#pageTitle").textContent=top.title;
  $("#pageHeadAction").innerHTML="";
  const body=$("#pageBody");body.innerHTML="";body.scrollTop=0;
  top.renderFn(body);
}
function closePage(){
  pageStack.pop();
  if(pageStack.length)showPage();
  else $("#pageWrap").classList.add("hidden");
}
function closeAllPages(){pageStack=[];$("#pageWrap").classList.add("hidden");}
function emptyHTML(t){return `<p class="empty">${t}</p>`;}
function gameListHTML(games){
  if(!games.length)return "";
  return `<div class="grid2" style="margin:14px 0 0">${games.map(g=>tileHTML(g)).join("")}</div>`;
}

function pageSearch(body){
  let cat="All";
  body.innerHTML=`
    <div class="search-wrap">${icon("search")}<input id="searchBox" placeholder="Search games" autocomplete="off"></div>
    <div class="chips" id="searchChips"></div>
    <div id="searchResults"></div>`;
  const draw=()=>{
    $("#searchChips").innerHTML=["All",...CATS].map(c=>
      `<button class="chip ${c===cat?"active":""}" data-cat="${c}">${c}</button>`).join("");
    $$("#searchChips .chip").forEach(ch=>ch.onclick=()=>{cat=ch.dataset.cat;draw();});
    const q=$("#searchBox").value.trim().toLowerCase();
    const list=allGames().filter(g=>(cat==="All"||g.category===cat)&&
      (!q||g.name.toLowerCase().includes(q)||(g.desc||"").toLowerCase().includes(q)));
    $("#searchResults").innerHTML=list.length?gameListHTML(list)
      :emptyHTML("Nothing found. Try another name, or build your own world in Create.");
    bindTiles($("#searchResults"));
  };
  $("#searchBox").addEventListener("input",draw);draw();
  setTimeout(()=>$("#searchBox").focus(),80);
}
function pageNotifications(body){
  const p=P();
  body.innerHTML=p.notifications.length?p.notifications.map(n=>`
    <div class="list-row"><span class="icon-tile">${icon("bell")}</span>
      <span class="grow">${esc(n.text)}<small>${timeAgo(n.ts)} ago</small></span>
      ${n.read?"":'<span class="chat-unread">New</span>'}</div>`).join("")
    :emptyHTML("No notifications yet.");
  p.notifications.forEach(n=>n.read=true);save();renderTopbar();renderNav();
}
function pageFavorites(body){
  const games=P().favorites.map(findGame).filter(Boolean);
  body.innerHTML=games.length?gameListHTML(games)
    :emptyHTML("No favorites yet. Open a game and tap the heart to save it here.");
  bindTiles(body);
}
function pageContinue(body){
  const games=P().recent.map(findGame).filter(Boolean);
  body.innerHTML=games.length?gameListHTML(games)
    :emptyHTML("Nothing played yet. Your recent games will show here.");
  bindTiles(body);
}
function addFriend(name){
  const p=P(),v=(name||"").trim().slice(0,20);
  if(!v){toast("Enter your friend's username");return false;}
  if(v.toLowerCase()===p.username.toLowerCase()){toast("That is you");return false;}
  if(p.friends.some(f=>f.toLowerCase()===v.toLowerCase())){toast("This friend is already added");return false;}
  p.friends.push(v);save();
  if(presenceMQTT)presenceMQTT.subscribe("nexaplay/presence/"+v.toLowerCase());
  subscribeDM(v);
  notify(v+" was added to your friends.");
  toast(v+" is now your friend");
  return true;
}
function pageFriends(body){
  const p=P();
  body.innerHTML=`
    <div class="friend-add">
      <input id="friendInput" placeholder="Friend's username" maxlength="20" autocomplete="off">
      <button id="friendAddBtn" class="btn-primary sm">Add</button>
    </div>
    <div id="friendList"></div>`;
  const draw=()=>{
    $("#friendList").innerHTML=p.friends.length?p.friends.map(f=>`
      <div class="list-row">
        <span class="row-av" style="background:${friendColor(f)}">${esc(f[0].toUpperCase())}
          ${onlineFriends.has(f.toLowerCase())?'<span class="fc-dot"></span>':""}</span>
        <span class="grow"><b>${esc(f)}</b><small>${onlineFriends.has(f.toLowerCase())?"Online":"Offline"}</small></span>
        <button class="btn-ghost sm" data-chatfriend="${esc(f)}">Chat</button>
        <button class="icon-btn" data-unfriend="${esc(f)}" aria-label="Remove friend">${icon("x")}</button>
      </div>`).join("")
      :emptyHTML("No friends added yet. Enter a friend's username and tap Add. A green dot shows when they open NexaPlay.");
    $$("#friendList [data-chatfriend]").forEach(b=>b.onclick=()=>openThread(b.dataset.chatfriend));
    $$("#friendList [data-unfriend]").forEach(b=>b.onclick=()=>{
      p.friends=p.friends.filter(x=>x!==b.dataset.unfriend);save();draw();renderScreen();
    });
  };
  $("#friendAddBtn").onclick=()=>{if(addFriend($("#friendInput").value)){$("#friendInput").value="";draw();renderScreen();}};
  draw();
}
function pageEarn(body){
  const p=P();
  body.innerHTML=`
    <div class="drawer-coins" style="margin:8px 0 16px"><span class="coin-ico">N</span>
      <span class="grow">${p.coins} coins</span></div>
    <h3 class="sec">Ways to earn</h3>
    <div class="list-row"><span class="icon-tile">${icon("play")}</span>
      <span class="grow"><b>Collect coins in worlds</b><small>Every coin you pick up while playing adds 1 coin to your balance.</small></span></div>
    <div class="list-row"><span class="icon-tile">${icon("hammer")}</span>
      <span class="grow"><b>Build your own world</b><small>Add coins in Studio, publish your world, and collect them while playing.</small></span></div>
    <p class="tiny" style="margin-top:16px">Coins are in-game only. They are not real money and cannot be bought.</p>
    <button class="btn-primary" id="earnPlay" style="margin-top:14px">Play Test World</button>`;
  $("#earnPlay").onclick=()=>startPlay(TEST_WORLD,null);
}
function pageInventory(body){
  const p=P();
  const owned=ITEMS.filter(i=>p.inventory.includes(i.id));
  body.innerHTML=owned.length?`<div class="market-grid" style="padding:14px 0">${owned.map(i=>itemCardHTML(i)).join("")}</div>`
    :emptyHTML("Your inventory is empty.");
  bindItemCards(body,()=>pageInventory(body));
}
function pageSettings(body){
  const p=P();
  body.innerHTML=`
    <div class="setting"><span>Theme</span>
      <div class="pill-toggle" style="margin:0">
        <button id="themeWhite" class="${p.settings.theme!=="dark"?"active":""}">White</button>
        <button id="themeDark" class="${p.settings.theme==="dark"?"active":""}">Dark</button>
      </div></div>
    <div class="setting"><span>Graphics quality</span>
      <select id="qualitySel">
        <option value="low" ${p.settings.quality==="low"?"selected":""}>Low</option>
        <option value="medium" ${p.settings.quality==="medium"?"selected":""}>Medium</option>
        <option value="high" ${p.settings.quality==="high"?"selected":""}>High</option>
      </select></div>
    <div class="setting"><span>Sound</span>
      <button id="soundBtn" class="btn-ghost sm">${p.settings.sound?"On":"Off"}</button></div>
    <div class="setting"><span>Username</span>
      <button id="editNameBtn" class="btn-ghost sm">${esc(p.username)}</button></div>
    ${p.googleUid?`<div class="setting"><span>Google account<br><span class="tiny">${esc(p.email||"")}</span></span>
      <button id="signOutBtn" class="btn-ghost sm">Sign out</button></div>`:""}
    <div class="setting"><span>Reset all data</span>
      <button id="resetBtn" class="btn-danger sm">Reset</button></div>
    <p class="tiny" style="margin-top:16px">NexaPlay v2 · Coins are in-game only, not real money.</p>`;
  const setTheme=t=>{p.settings.theme=t;save();applyTheme();pageSettings(body);renderTopbar();};
  $("#themeWhite").onclick=()=>setTheme("light");
  $("#themeDark").onclick=()=>setTheme("dark");
  $("#qualitySel").onchange=e=>{p.settings.quality=e.target.value;save();toast("Graphics: "+e.target.value);};
  $("#soundBtn").onclick=()=>{p.settings.sound=!p.settings.sound;save();pageSettings(body);if(p.settings.sound)beep(880,.1);};
  $("#editNameBtn").onclick=()=>{
    const n=prompt("Enter a new username:",p.username);
    if(n&&n.trim()){p.username=n.trim().slice(0,20);save();pageSettings(body);renderAll();toast("Name changed to "+p.username);}
  };
  const sob=$("#signOutBtn");if(sob)sob.onclick=signOutGoogle;
  $("#resetBtn").onclick=()=>{
    if(confirm("All data — profiles, coins, worlds, friends — will be deleted. Are you sure?")){
      localStorage.removeItem(LS);location.reload();
    }
  };
}
function pageHelp(body){
  body.innerHTML=`
    <h3 class="sec">Stay safe</h3>
    <p class="sub">Never share your password, one-time codes, home address, school name, or photos with people you only know online. NexaPlay staff will never ask for them.</p>
    <h3 class="sec">Chat safety</h3>
    <p class="sub">If someone makes you uncomfortable, stop replying and tell a parent or trusted adult. Only add friends you know, and use room codes only with people you trust.</p>
    <h3 class="sec">Coins</h3>
    <p class="sub">Coins are earned by playing. Anyone offering free coins for money or codes is trying to cheat you.</p>
    <h3 class="sec">Your data</h3>
    <p class="sub">Your profile, worlds and moments are saved on this phone. Quick sign-in creates a code that can move your profile — treat that code like a password and never post it publicly.</p>`;
}
function pageLearn(body){
  const lessons=[
    ["Build your first world","Open Create, tap Create New World, and Studio opens. Use Add to place blocks, trees and coins, then drag them into place."],
    ["Publish and play","In Studio, tap Publish. Your world appears on Home and in Search, and anyone on this phone can play it."],
    ["Play with friends","Open a game, tap Create Room, and send the room code to your friend. They tap Join with Code and enter the same code."],
    ["Make it yours","In Me, change your avatar, background and clothing. Some items cost coins you earn by playing."],
    ["Share a Moment","Capture your avatar or a moment while playing, add a caption, and it appears in your Moments feed."]];
  body.innerHTML=lessons.map(([t,d],i)=>`
    <div class="list-row" style="align-items:flex-start">
      <span class="icon-tile"><b>${i+1}</b></span>
      <span class="grow"><b>${t}</b><small>${d}</small></span></div>`).join("");
}

/* ---------- create / my worlds ---------- */
function pageCreate(body){
  const p=P();
  body.innerHTML=`
    <p class="sub">Build your 3D world in Studio, publish it, then play it from Home.</p>
    <button id="newWorldBtn" class="btn-primary">＋ Create New World</button>
    <h3 class="sec">My Worlds (${p.worlds.length})</h3>
    <div id="myWorlds"></div>
    ${p.worlds.length?"":emptyHTML("No worlds yet. Tap the button above to build your first world.")}`;
  $("#newWorldBtn").onclick=()=>{
    const n=p.worlds.length+1;
    const w={id:uid(),name:"My World "+n,desc:"",category:"Sandbox",creator:p.username,
      published:false,project:starterProject("My World "+n)};
    p.worlds.unshift(w);save();openStudio(w);
  };
  $("#myWorlds").innerHTML=p.worlds.map(w=>`
   <div class="world-item"><div class="wi-top">
     ${thumbHTML(w)}
     <div><b>${esc(w.name)}</b><span class="badge ${w.published?"pub":""}">${w.published?"Published":"Draft"}</span>
     <small>${esc(w.category)} · ${(w.project.objects||[]).length} objects<br>${esc(w.desc||"")}</small></div>
   </div><div class="wi-btns">
     <button class="btn-ghost" data-act="studio" data-id="${w.id}">Studio</button>
     <button class="btn-ghost" data-act="play" data-id="${w.id}">Play</button>
     <button class="btn-ghost" data-act="edit" data-id="${w.id}">Details</button>
     <button class="btn-ghost" data-act="pub" data-id="${w.id}">${w.published?"Unpublish":"Publish"}</button>
     <button class="btn-danger" data-act="del" data-id="${w.id}">Delete</button>
   </div></div>`).join("");
  $$("#myWorlds [data-act]").forEach(b=>b.onclick=()=>worldAction(b.dataset.act,b.dataset.id,body));
}
function worldAction(act,id,body){
  const p=P(),w=p.worlds.find(x=>x.id===id);if(!w)return;
  if(act==="studio")openStudio(w);
  else if(act==="play")startPlay(w,null);
  else if(act==="edit")openEdit(w);
  else if(act==="pub"){
    w.published=!w.published;save();
    if(w.published)notify("Your world \""+w.name+"\" is now published.");
    toast(w.published?"Published. It now shows on Home":"Unpublished. Only you can see it now");
    if(body)pageCreate(body);renderScreen();
  }
  else if(act==="del"){
    if(confirm("\""+w.name+"\" delete forever?")){
      p.worlds=p.worlds.filter(x=>x.id!==id);
      p.recent=p.recent.filter(r=>r!==id);
      p.favorites=p.favorites.filter(r=>r!==id);
      save();toast("World deleted");
      if(body)pageCreate(body);renderScreen();
    }
  }
}
let editWorld=null;
function openEdit(w){
  editWorld=w;$("#editName").value=w.name;$("#editDesc").value=w.desc||"";
  $("#editCat").innerHTML=CATS.map(c=>`<option ${c===w.category?"selected":""}>${c}</option>`).join("");
  $("#editWrap").classList.remove("hidden");
}

/* ---------- switch accounts / quick sign-in ---------- */
function switchTo(id){
  if(!S.profiles.find(p=>p.id===id))return;
  S.activeId=id;save();
  onlineFriends.clear();
  if(presenceMQTT)presenceMQTT.disconnect();
  if(dmMQTT)dmMQTT.disconnect();
  if(partyMQTT)partyMQTT.disconnect();
  closeAllPages();closeDrawer();
  applyTheme();goto("home");startPresence();startDM();
  toast("Signed in as "+P().username);
}
function pageSwitch(body){
  body.innerHTML=`
    ${S.profiles.map(p=>`
      <div class="list-row">
        <span class="row-av" style="background:${friendColor(p.username)}">${esc(p.username[0].toUpperCase())}</span>
        <span class="grow"><b>${esc(p.username)}</b><small>@${esc(p.username.replace(/\s+/g,""))} · ${p.coins} coins · ${p.worlds.length} worlds</small></span>
        ${p.id===S.activeId?'<span class="badge pub">Active</span>'
          :`<button class="btn-ghost sm" data-switch="${p.id}">Switch</button>
            <button class="icon-btn" data-delprofile="${p.id}" aria-label="Delete account">${icon("x")}</button>`}
      </div>`).join("")}
    <h3 class="sec">Add account</h3>
    <div class="friend-add">
      <input id="newAccountName" placeholder="New username" maxlength="20" autocomplete="off">
      <button id="addAccountBtn" class="btn-primary sm">Add</button>
    </div>
    <p class="tiny">Each account keeps its own coins, avatar, worlds, friends and moments on this phone.</p>`;
  $$("[data-switch]").forEach(b=>b.onclick=()=>switchTo(b.dataset.switch));
  $$("[data-delprofile]").forEach(b=>b.onclick=()=>{
    const p=S.profiles.find(x=>x.id===b.dataset.delprofile);
    if(p&&confirm("Delete account \""+p.username+"\" and all its data?")){
      S.profiles=S.profiles.filter(x=>x.id!==p.id);save();pageSwitch(body);
    }
  });
  $("#addAccountBtn").onclick=()=>{
    const name=$("#newAccountName").value.trim();
    if(name.length<3){toast("Username must be at least 3 characters");return;}
    const p=newProfile(name.slice(0,20));
    p.notifications.unshift({id:uid(),text:"Welcome to NexaPlay. You got 50 coins.",ts:Date.now(),read:false});
    S.profiles.push(p);save();switchTo(p.id);
  };
}
function exportCode(){
  const json=JSON.stringify(P());
  return "NEXA1."+btoa(unescape(encodeURIComponent(json)));
}
function importCode(code){
  code=(code||"").trim();
  if(!code.startsWith("NEXA1."))throw new Error("bad code");
  const p=ensureProfile(JSON.parse(decodeURIComponent(escape(atob(code.slice(6))))));
  const i=S.profiles.findIndex(x=>x.id===p.id);
  if(i>=0)S.profiles[i]=p;else S.profiles.push(p);
  save();return p;
}
function pageQuick(body){
  body.innerHTML=`
    <p class="sub">Use this code to sign in with your profile on another phone. Treat it like a password — anyone with the code can open your profile.</p>
    <label>Your sign-in code</label>
    <div class="code-box" id="exportBox">${esc(exportCode())}</div>
    <button class="btn-primary" id="copyCodeBtn" style="margin-top:12px">Copy Code</button>
    <h3 class="sec">Sign in with a code</h3>
    <label>Paste a code from your other phone</label>
    <textarea id="importBox" rows="4" placeholder="NEXA1.…"></textarea>
    <button class="btn-ghost" id="importCodeBtn" style="width:100%;margin-top:12px">Sign In With Code</button>`;
  $("#copyCodeBtn").onclick=async()=>{
    const code=exportCode();
    try{await navigator.clipboard.writeText(code);toast("Code copied");}
    catch(e){
      const ta=document.createElement("textarea");ta.value=code;document.body.appendChild(ta);
      ta.select();document.execCommand("copy");ta.remove();toast("Code copied");
    }
  };
  $("#importCodeBtn").onclick=()=>{
    try{
      const p=importCode($("#importBox").value);
      switchTo(p.id);
    }catch(e){toast("That code is not valid. Check and try again.");}
  };
}

/* ---------- communities ---------- */
function pageCommunities(body){
  const p=P();
  body.innerHTML=`
    <div class="friend-add">
      <input id="communityName" placeholder="New community name" maxlength="30" autocomplete="off">
      <button id="communityCreate" class="btn-primary sm">Create</button>
    </div>
    <div id="communityList"></div>`;
  const draw=()=>{
    $("#communityList").innerHTML=p.communities.length?p.communities.map(c=>`
      <button class="list-row" data-community="${c.id}">
        <span class="icon-tile">${icon("users")}</span>
        <span class="grow"><b>${esc(c.name)}</b><small>${c.members.length} member${c.members.length===1?"":"s"}</small></span>
        <span class="chev">${icon("chev")}</span></button>`).join("")
      :emptyHTML("No communities yet. Create one for your friends above.");
    $$("#communityList [data-community]").forEach(b=>b.onclick=()=>{
      const c=p.communities.find(x=>x.id===b.dataset.community);
      if(c)openPage(c.name,bd=>pageCommunity(bd,c));
    });
  };
  $("#communityCreate").onclick=()=>{
    const name=$("#communityName").value.trim();
    if(name.length<3){toast("Community name must be at least 3 characters");return;}
    const c={id:uid(),name:name.slice(0,30),members:[p.username],createdAt:Date.now()};
    p.communities.unshift(c);save();notify("Community \""+c.name+"\" created.");
    $("#communityName").value="";draw();
  };
  draw();
}
function pageCommunity(body,c){
  const p=P();
  const draw=()=>{
    body.innerHTML=`
      <p class="sub">${c.members.length} member${c.members.length===1?"":"s"}</p>
      ${c.members.map(m=>`
        <div class="list-row">
          <span class="row-av" style="background:${friendColor(m)}">${esc(m[0].toUpperCase())}
            ${onlineFriends.has(m.toLowerCase())?'<span class="fc-dot"></span>':""}</span>
          <span class="grow"><b>${esc(m)}</b><small>${m===p.username?"You":onlineFriends.has(m.toLowerCase())?"Online":"Offline"}</small></span>
          ${m!==p.username?`<button class="btn-ghost sm" data-cchat="${esc(m)}">Chat</button>
          <button class="icon-btn" data-cremove="${esc(m)}" aria-label="Remove member">${icon("x")}</button>`:""}
        </div>`).join("")}
      <h3 class="sec">Add member</h3>
      <div class="friend-add">
        <input id="memberInput" placeholder="Username" maxlength="20" autocomplete="off">
        <button id="memberAdd" class="btn-primary sm">Add</button>
      </div>
      <button class="btn-danger" id="communityDelete" style="width:100%;margin-top:18px">Delete Community</button>`;
    $$("[data-cchat]").forEach(b=>b.onclick=()=>openThread(b.dataset.cchat));
    $$("[data-cremove]").forEach(b=>b.onclick=()=>{
      c.members=c.members.filter(m=>m!==b.dataset.cremove);save();draw();
    });
    $("#memberAdd").onclick=()=>{
      const v=$("#memberInput").value.trim().slice(0,20);
      if(!v){toast("Enter a username");return;}
      if(c.members.some(m=>m.toLowerCase()===v.toLowerCase())){toast("Already a member");return;}
      c.members.push(v);save();draw();toast(v+" added to "+c.name);
    };
    $("#communityDelete").onclick=()=>{
      if(confirm("Delete community \""+c.name+"\"?")){
        p.communities=p.communities.filter(x=>x.id!==c.id);save();closePage();
        toast("Community deleted");
      }
    };
  };
  draw();
}

/* ---------- moments ---------- */
function downscaleImage(src,maxW,cb){
  const img=new Image();
  img.onload=()=>{
    const scale=Math.min(1,maxW/img.width);
    const c=document.createElement("canvas");
    c.width=Math.round(img.width*scale);c.height=Math.round(img.height*scale);
    c.getContext("2d").drawImage(img,0,0,c.width,c.height);
    cb(c.toDataURL("image/jpeg",.82));
  };
  img.onerror=()=>toast("That image could not be opened");
  img.src=src;
}
function pageMomentCreate(imgData,world){
  return body=>{
    body.innerHTML=`
      <img src="${imgData}" alt="Moment preview" style="width:100%;border-radius:14px;display:block">
      <label>Caption</label>
      <input id="momentCaption" maxlength="120" placeholder="Write a caption" autocomplete="off"
        value="${world?esc("Playing "+world.name):""}">
      ${world?`<p class="tiny" style="margin-top:10px">Linked world: ${esc(world.name)} — viewers get a Play button.</p>`:""}
      <button class="btn-primary" id="momentPost" style="margin-top:16px">Share to Moments</button>`;
    $("#momentPost").onclick=()=>{
      const p=P();
      p.moments.unshift({id:uid(),img:imgData,caption:$("#momentCaption").value.trim(),
        ts:Date.now(),likes:0,liked:false,comments:[],
        worldId:world?world.id:null,worldName:world?world.name:null});
      save();notify("Your Moment was shared.");
      if(play)exitPlay();
      closeAllPages();goto("moments");toast("Moment shared");
    };
  };
}
function renderMoments(){
  const p=P(),el=$("#screen-moments");
  if(!p.moments.length){
    el.innerHTML=`<div class="moments-empty">
      <h3 style="color:var(--text);margin:0 0 8px">Share your first Moment</h3>
      Create a Moment from your avatar, from a world while playing, or upload a photo.
      <button class="btn-primary" id="momentEmptyCreate">Create Moment</button>
      <button class="btn-ghost" id="momentEmptyAvatar" style="max-width:260px;margin:10px auto 0;display:block;width:100%">Capture My Avatar</button>
    </div>`;
    $("#momentEmptyCreate").onclick=()=>$("#momentFile").click();
    $("#momentEmptyAvatar").onclick=()=>goto("me");
    return;
  }
  el.innerHTML=`<div class="moments-feed">${p.moments.map(m=>{
    const world=m.worldId?findGame(m.worldId):null;
    return `<article class="moment" data-moment="${m.id}">
      <img class="moment-img" src="${m.img}" alt="Moment by ${esc(p.username)}">
      <div class="moment-shade"></div>
      <div class="moment-rail">
        <button class="rail-btn ${m.liked?"liked":""}" data-like="${m.id}" aria-label="Like">
          ${icon("heart",m.liked?"fill":"")}<span>${m.likes}</span></button>
        <button class="rail-btn" data-comments="${m.id}" aria-label="Comments">
          ${icon("comment")}<span>${m.comments.length}</span></button>
        <button class="rail-btn" data-share="${m.id}" aria-label="Share">
          ${icon("share")}<span>Share</span></button>
        <button class="rail-btn" data-delmoment="${m.id}" aria-label="Delete Moment">
          ${icon("x")}<span>Delete</span></button>
      </div>
      <div class="moment-info">
        <div class="moment-creator">
          <span class="row-av" style="background:${friendColor(p.username)}">${esc(p.username[0].toUpperCase())}</span>
          ${esc(p.username)} <span style="font-weight:500;color:#d8dade">· ${timeAgo(m.ts)}</span>
        </div>
        ${m.caption?`<p class="moment-caption">${esc(m.caption)}</p>`:""}
        <div class="moment-reactions">${m.likes} reaction${m.likes===1?"":"s"}</div>
      </div>
      ${world?`<div class="moment-world">${thumbHTML(world)}
        <span class="grow"><b>${esc(world.name)}</b><small>${esc(world.category)}</small></span>
        <button class="moment-play" data-mplay="${world.id}">Play</button></div>`:""}
      <div class="moment-comments hidden" id="comments-${m.id}">
        ${m.comments.length?m.comments.map(c=>`<div class="comment"><b>${esc(c.name)}</b> ${esc(c.text)}
          <span class="tiny">· ${timeAgo(c.ts)}</span></div>`).join("")
          :'<div class="comment tiny">No comments yet.</div>'}
        <div class="comment-add">
          <input placeholder="Add a comment" maxlength="120" data-comment-input="${m.id}" autocomplete="off">
          <button data-comment-send="${m.id}">Post</button>
        </div>
      </div>
    </article>`;
  }).join("")}</div>`;
  el.querySelectorAll("[data-like]").forEach(b=>b.onclick=()=>{
    const m=p.moments.find(x=>x.id===b.dataset.like);if(!m)return;
    m.liked=!m.liked;m.likes+=m.liked?1:-1;save();renderMoments();
  });
  el.querySelectorAll("[data-comments]").forEach(b=>b.onclick=()=>{
    const c=$("#comments-"+b.dataset.comments);
    c.classList.toggle("hidden");
    if(!c.classList.contains("hidden"))c.scrollIntoView({behavior:"smooth",block:"nearest"});
  });
  el.querySelectorAll("[data-comment-send]").forEach(b=>b.onclick=()=>{
    const m=p.moments.find(x=>x.id===b.dataset.commentSend);
    const input=el.querySelector(`[data-comment-input="${m.id}"]`);
    const text=input.value.trim();if(!text)return;
    m.comments.push({name:p.username,text,ts:Date.now()});save();renderMoments();
    const c=$("#comments-"+m.id);if(c)c.classList.remove("hidden");
  });
  el.querySelectorAll("[data-share]").forEach(b=>b.onclick=async()=>{
    const m=p.moments.find(x=>x.id===b.dataset.share);
    const text=(m.caption||"My NexaPlay Moment")+" — "+location.href;
    if(navigator.share){try{await navigator.share({title:"NexaPlay Moment",text});}catch(e){}}
    else{try{await navigator.clipboard.writeText(text);toast("Moment link copied");}catch(e){toast("Sharing is not available here");}}
  });
  el.querySelectorAll("[data-delmoment]").forEach(b=>b.onclick=()=>{
    if(confirm("Delete this Moment?")){
      p.moments=p.moments.filter(x=>x.id!==b.dataset.delmoment);save();renderMoments();
    }
  });
  el.querySelectorAll("[data-mplay]").forEach(b=>b.onclick=()=>{
    const g=findGame(b.dataset.mplay);if(g)startPlay(g,null);
  });
}

/* ---------- chat + party ---------- */
let dmMQTT=null, partyMQTT=null, partyMembers=new Map(), openThreadFriend=null;
function dmTopic(a,b){return "nexaplay/dm/"+[a.toLowerCase(),b.toLowerCase()].sort().join("__");}
function subscribeDM(friend){if(dmMQTT)dmMQTT.subscribe(dmTopic(P().username,friend));}
function startDM(){
  const p=P();if(!p)return;
  dmMQTT=new MQTT((t,payload)=>{
    let d;try{d=JSON.parse(payload);}catch(e){return;}
    if(!d||!d.from||d.from.toLowerCase()===p.username.toLowerCase())return;
    const key=d.from;
    if(!p.chats[key])p.chats[key]=[];
    if(p.chats[key].some(m=>m.id===d.id))return;
    p.chats[key].push({id:d.id,from:"them",text:String(d.text||"").slice(0,500),ts:d.ts||Date.now()});
    if(!p.friends.some(f=>f.toLowerCase()===key.toLowerCase()))p.friends.push(key);
    if(openThreadFriend!==key)p.unread[key]=(p.unread[key]||0)+1;
    save();renderNav();renderTopbar();
    if(curScreen==="chat")renderChat();
    if(openThreadFriend===key)refreshThread();
    beep(520,.07);
  },ok=>{
    if(ok)p.friends.forEach(f=>dmMQTT.subscribe(dmTopic(p.username,f)));
  });
  dmMQTT.connect(null);
}
function lastMessage(friend){
  const list=P().chats[friend]||[];
  return list.length?list[list.length-1]:null;
}
function renderChat(){
  const p=P(),el=$("#screen-chat");
  const friends=[...p.friends].sort((a,b)=>{
    const la=lastMessage(a),lb=lastMessage(b);
    return (lb?lb.ts:0)-(la?la.ts:0);
  });
  el.innerHTML=`
    <div class="search-wrap hidden" id="chatSearch" style="margin:6px 16px 4px">
      ${icon("search")}<input placeholder="Search chats" autocomplete="off"></div>
    ${p.partyBanner?`<div class="party-banner">
      <button class="banner-x" id="partyBannerX" aria-label="Dismiss">✕</button>
      <h3><span class="new-tag">★ New</span>Join the Party</h3>
      <p>Group up with friends to play your favorite worlds together. Start a Party below or join with a code.</p>
    </div>`:""}
    <div class="chat-list">
      <button class="list-row" id="startPartyRow">
        <span class="icon-tile">${icon("party")}</span>
        <span class="grow"><b>Start party</b><small>Play worlds together${p.partyCode?" · Party "+esc(p.partyCode):""}</small></span>
        <span class="chev">${icon("chev")}</span></button>
      <button class="list-row" id="chatCommunitiesRow">
        <span class="icon-tile">${icon("users")}</span>
        <span class="grow"><b>Communities</b><small>Create and explore communities</small></span>
        <span class="chev">${icon("chev")}</span></button>
      <div id="chatFriends">
      ${friends.length?friends.map(f=>{
        const last=lastMessage(f),un=p.unread[f]||0;
        return `<button class="chat-row" data-thread="${esc(f)}">
          <span class="row-av" style="background:${friendColor(f)}">${esc(f[0].toUpperCase())}
            ${onlineFriends.has(f.toLowerCase())?'<span class="fc-dot"></span>':""}</span>
          <span class="grow"><b>${esc(f)}</b>
            <small>${last?esc(last.text)+" · "+timeAgo(last.ts):"Start chatting"}</small></span>
          ${un?`<span class="chat-unread">${un}</span>`:""}
        </button>`;
      }).join(""):emptyHTML("No chats yet. Add a friend from the menu, then start chatting here.")}
      </div>
    </div>`;
  const bx=$("#partyBannerX");
  if(bx)bx.onclick=()=>{p.partyBanner=false;save();renderChat();};
  $("#startPartyRow").onclick=()=>openPage("Party",pageParty);
  $("#chatCommunitiesRow").onclick=()=>openPage("Communities",pageCommunities);
  el.querySelectorAll("[data-thread]").forEach(b=>b.onclick=()=>openThread(b.dataset.thread));
  const search=$("#chatSearch input");
  if(search)search.addEventListener("input",()=>{
    const q=search.value.trim().toLowerCase();
    el.querySelectorAll("[data-thread]").forEach(r=>{
      r.style.display=r.dataset.thread.toLowerCase().includes(q)?"":"none";
    });
  });
}
function pageCompose(body){
  const p=P();
  body.innerHTML=`
    <div class="friend-add">
      <input id="composeName" placeholder="Username" maxlength="20" autocomplete="off">
      <button id="composeGo" class="btn-primary sm">Chat</button>
    </div>
    ${p.friends.length?`<h3 class="sec">Friends</h3>`+p.friends.map(f=>`
      <button class="list-row" data-compose="${esc(f)}">
        <span class="row-av" style="background:${friendColor(f)}">${esc(f[0].toUpperCase())}
          ${onlineFriends.has(f.toLowerCase())?'<span class="fc-dot"></span>':""}</span>
        <span class="grow"><b>${esc(f)}</b><small>${onlineFriends.has(f.toLowerCase())?"Online":"Offline"}</small></span>
      </button>`).join(""):emptyHTML("No friends yet. Type a username above to start a chat.")}
    `;
  $("#composeGo").onclick=()=>{
    const v=$("#composeName").value.trim();
    if(!v){toast("Enter a username");return;}
    if(!p.friends.some(f=>f.toLowerCase()===v.toLowerCase()))addFriend(v);
    openThread(v.slice(0,20));
  };
  $$("[data-compose]").forEach(b=>b.onclick=()=>openThread(b.dataset.compose));
}
function openThread(friend){
  openThreadFriend=friend;
  const p=P();
  p.unread[friend]=0;save();renderNav();renderTopbar();
  openPage(friend,body=>{
    body.innerHTML=`
      <p class="tiny" id="threadStatus">${onlineFriends.has(friend.toLowerCase())?"Online":"Offline — messages send when you are both online"}</p>
      <div class="thread" id="threadList"></div>
      <div class="thread-bar">
        <input id="threadInput" placeholder="Message ${esc(friend)}" maxlength="500" autocomplete="off">
        <button id="threadSend">Send</button>
      </div>`;
    refreshThread();
    const send=()=>{
      const input=$("#threadInput"),text=input.value.trim();
      if(!text)return;
      const msg={id:uid(),from:"me",text,ts:Date.now()};
      if(!p.chats[friend])p.chats[friend]=[];
      p.chats[friend].push(msg);save();input.value="";refreshThread();
      const sent=dmMQTT&&dmMQTT.publish(dmTopic(p.username,friend),
        JSON.stringify({id:msg.id,from:p.username,text,ts:msg.ts}));
      if(!sent)toast("You are offline — message saved, it will not reach "+friend+" yet");
    };
    $("#threadSend").onclick=send;
    $("#threadInput").addEventListener("keydown",e=>{if(e.key==="Enter")send();});
  });
}
function refreshThread(){
  const list=$("#threadList");if(!list||!openThreadFriend)return;
  const msgs=P().chats[openThreadFriend]||[];
  list.innerHTML=msgs.length?msgs.map(m=>`
    <div class="bubble ${m.from}">${esc(m.text)}<small>${timeAgo(m.ts)}</small></div>`).join("")
    :'<p class="empty">No messages yet. Say hello.</p>';
  const body=$("#pageBody");if(body)body.scrollTop=body.scrollHeight;
}
function startPartyPresence(code){
  const p=P();
  if(partyMQTT)partyMQTT.disconnect();
  partyMembers=new Map([[p.username,Date.now()]]);
  const topic="nexaplay/party/"+code;
  partyMQTT=new MQTT((t,payload)=>{
    let d;try{d=JSON.parse(payload);}catch(e){return;}
    if(d&&d.name){partyMembers.set(d.name,Date.now());refreshPartyMembers();}
  },ok=>{
    if(ok){
      partyMQTT.subscribe(topic);
      const beat=()=>partyMQTT.publish(topic,JSON.stringify({name:p.username,ts:Date.now()}));
      beat();clearInterval(partyMQTT.beat);partyMQTT.beat=setInterval(beat,5000);
    }
  });
  partyMQTT.connect(null);
}
function refreshPartyMembers(){
  const el=$("#partyMembers");if(!el)return;
  const now=Date.now();
  const members=[...partyMembers.entries()].filter(([,ts])=>now-ts<16000).map(([n])=>n);
  el.innerHTML=members.map(m=>`
    <div class="list-row">
      <span class="row-av" style="background:${friendColor(m)}">${esc(m[0].toUpperCase())}<span class="fc-dot"></span></span>
      <span class="grow"><b>${esc(m)}</b><small>${m===P().username?"You":"In party"}</small></span>
    </div>`).join("");
}
function pageParty(body){
  const p=P();
  const draw=()=>{
    body.innerHTML=p.partyCode?`
      <p class="sub">Share this party code with friends. When they join, you can play a world together in the same room.</p>
      <div class="big-code">${esc(p.partyCode)}</div>
      <button class="btn-ghost" id="copyParty" style="width:100%">Copy Party Code</button>
      <h3 class="sec">Party members</h3>
      <div id="partyMembers"></div>
      <h3 class="sec">Play together</h3>
      ${gameListHTML(allGames())}
      <button class="btn-danger" id="leaveParty" style="width:100%;margin-top:18px">Leave Party</button>`
    :`
      <p class="sub">Start a party and share the code, or join a friend's party with their code.</p>
      <button class="btn-primary" id="createParty">Start Party</button>
      <h3 class="sec">Join a party</h3>
      <div class="room-row" style="margin-top:0">
        <input id="partyJoinCode" placeholder="Party code" maxlength="8" autocomplete="off">
        <button class="btn-ghost" id="joinParty">Join</button>
      </div>`;
    if(p.partyCode){
      refreshPartyMembers();
      $("#copyParty").onclick=async()=>{
        try{await navigator.clipboard.writeText(p.partyCode);toast("Party code copied");}
        catch(e){toast("Party code: "+p.partyCode);}
      };
      body.querySelectorAll("[data-game]").forEach(c=>c.onclick=()=>{
        const g=findGame(c.dataset.game);
        if(g)startPlay(g,p.partyCode);
      });
      $("#leaveParty").onclick=()=>{
        p.partyCode=null;save();
        if(partyMQTT){clearInterval(partyMQTT.beat);partyMQTT.disconnect();partyMQTT=null;}
        partyMembers.clear();draw();renderScreen();
      };
    }else{
      $("#createParty").onclick=()=>{
        p.partyCode=roomCodeGen();save();startPartyPresence(p.partyCode);
        notify("Party started. Code: "+p.partyCode);
        draw();
      };
      $("#joinParty").onclick=()=>{
        const code=$("#partyJoinCode").value.trim().toUpperCase();
        if(code.length<4){toast("Enter the correct party code");return;}
        p.partyCode=code;save();startPartyPresence(code);draw();
        toast("Joined party "+code);
      };
    }
  };
  if(p.partyCode&&!partyMQTT)startPartyPresence(p.partyCode);
  draw();
}

/* ---------- Me: marketplace + customize ---------- */
let meMode="customize", meTab="All", marketQuery="";
const ME_TABS=["All","Avatars","Backgrounds","Body","Clothing"];
function itemEquipped(item){
  const a=P().avatar;
  if(item.type==="preset")return a.shirt===item.value.shirt&&a.hat===item.value.hat&&a.face===item.value.face;
  return a[item.type]===item.value;
}
function itemCardHTML(item){
  const p=P(),owned=p.inventory.includes(item.id),eq=itemEquipped(item);
  const visual=(["skin","shirt","pants","hairColor","jacket","shoes"].includes(item.type)&&item.value!=="none")
    ?`<span class="item-swatch" style="background:${item.value}"></span>`
    :`<span>${item.icon||"🎁"}</span>`;
  return `<button class="item-card ${eq?"equipped":""}" data-item="${item.id}">
    <span class="item-thumb">${visual}</span>
    <b>${esc(item.name)}</b>
    <small>${eq?'<span class="owned-tag">Equipped</span>'
      :owned?'<span class="owned-tag">Owned</span>'
      :`<span class="coin-ico">N</span>${item.price}`}</small>
  </button>`;
}
function equipItem(item){
  const p=P();
  if(item.type==="preset")Object.assign(p.avatar,item.value);
  else p.avatar[item.type]=item.value;
  save();
}
function buyOrEquip(item,after){
  const p=P();
  if(p.inventory.includes(item.id)){
    equipItem(item);toast(item.name+" equipped");
  }else{
    if(p.coins<item.price){
      toast("You need "+(item.price-p.coins)+" more coins for "+item.name);
      return;
    }
    p.coins-=item.price;p.inventory.push(item.id);equipItem(item);
    notify("You bought "+item.name+" for "+item.price+" coins.");
    toast(item.name+" bought and equipped");
    beep(880,.12);
  }
  save();renderTopbar();renderNav();
  if(avScene){rebuildAvatarPreview();setTimeout(captureAvatarThumb,300);}
  if(after)after();
}
function bindItemCards(root,after){
  root.querySelectorAll("[data-item]").forEach(b=>b.onclick=()=>{
    const item=ITEMS.find(i=>i.id===b.dataset.item);
    if(item)buyOrEquip(item,after);
  });
}
function renderMe(){
  const p=P(),el=$("#screen-me");
  if(meMode==="marketplace"){
    const list=ITEMS.filter(i=>!marketQuery||i.name.toLowerCase().includes(marketQuery));
    el.innerHTML=`
      <div class="search-wrap" style="margin:8px 16px 0">${icon("search")}
        <input id="marketSearch" placeholder="Search items" value="${esc(marketQuery)}" autocomplete="off"></div>
      <div class="me-profile-line" style="padding-bottom:0">
        <span class="coin-ico">N</span><b>${p.coins} coins</b>
        <span class="tiny">Earn more by collecting coins in worlds.</span>
      </div>
      ${list.length?`<div class="market-grid">${list.map(i=>itemCardHTML(i)).join("")}</div>`
        :emptyHTML("No items match that search.")}`;
    $("#marketSearch").addEventListener("input",e=>{
      marketQuery=e.target.value.trim().toLowerCase();
      const pos=e.target.selectionStart;renderMe();
      const i=$("#marketSearch");i.focus();i.setSelectionRange(pos,pos);
    });
    bindItemCards(el,renderMe);
    return;
  }
  const items=ITEMS.filter(i=>meTab==="All"||i.tab===meTab);
  el.innerHTML=`
    <div class="me-stage">
      <canvas id="avatarCanvas"></canvas>
      <button class="share-moments" id="shareMomentBtn">${icon("camera")} Share to Moments</button>
    </div>
    <div class="me-sheet">
      <div class="me-tabs">
        ${ME_TABS.map(t=>`<button data-metab="${t}" class="${meTab===t?"active":""}">${t}</button>`).join("")}
      </div>
      <div class="item-row" id="meItems">${items.map(i=>itemCardHTML(i)).join("")}</div>
      <div class="me-profile-line">
        <span class="row-av" style="background:${friendColor(p.username)}">${esc(p.username[0].toUpperCase())}</span>
        <span class="grow"><b>${esc(p.username)}</b><br>
          <span class="tiny">@${esc(p.username.replace(/\s+/g,""))} · ${p.coins} coins · ${p.worlds.length} worlds</span></span>
        <button class="btn-ghost sm" id="meSettings">Settings</button>
      </div>
    </div>`;
  el.querySelectorAll("[data-metab]").forEach(b=>b.onclick=()=>{meTab=b.dataset.metab;renderMe();
    window.__loadBabylon(()=>{if(curScreen==="me"&&meMode==="customize")initAvatarScene();});});
  bindItemCards(el,renderMe);
  $("#meSettings").onclick=()=>openPage("Settings",pageSettings);
  $("#shareMomentBtn").onclick=()=>{
    const canvas=$("#avatarCanvas");
    if(avScene)avScene.render();
    downscaleImage(canvas.toDataURL("image/jpeg",.9),720,img=>{
      openPage("New Moment",pageMomentCreate(img,null));
    });
  };
}


function captureAvatarThumb(){
  const canvas=$("#avatarCanvas");
  if(!canvas||!avScene)return;
  try{
    avScene.render();
    const c=document.createElement("canvas");c.width=112;c.height=112;
    const w=canvas.width,h=canvas.height;
    c.getContext("2d").drawImage(canvas,w*.3,h*.02,w*.4,h*.4,0,0,112,112);
    P().avatarThumb=c.toDataURL("image/jpeg",.8);save();renderNav();
  }catch(e){}
}
/* avatar editor scene with backgrounds */
let avEngine=null,avScene=null,avRoot=null,avYaw=0,avBgNodes=[];
function buildBackground(scene,id){
  avBgNodes.forEach(n=>n.dispose());avBgNodes=[];
  const add=m=>{avBgNodes.push(m);return m;};
  const palettes={
    city:{sky:[.93,.94,.96],ground:"#e8e9ec",blocks:["#dfe1e6","#d2d5db","#c9ccd4","#e6e8ec"]},
    studio:{sky:[.96,.96,.97],ground:"#ececee",blocks:["#e2e3e7","#d8dade"]},
    sunset:{sky:[.98,.72,.5],ground:"#8a5a44",blocks:["#6b4232","#7d4c38","#5c382a"]},
    forest:{sky:[.72,.88,.78],ground:"#4d7c4f",blocks:["#2f5d34","#3a6e40","#27512c"]},
    space:{sky:[.05,.06,.14],ground:"#232742",blocks:["#2c3152","#363c66","#1d2138"]}
  };
  const pal=palettes[id]||palettes.city;
  scene.clearColor=new BABYLON.Color4(pal.sky[0],pal.sky[1],pal.sky[2],1);
  const ground=BABYLON.MeshBuilder.CreateGround("avGround",{width:60,height:60},scene);
  ground.material=mat(scene,pal.ground);ground.material.emissiveColor=BABYLON.Color3.FromHexString(pal.ground).scale(.45);ground.receiveShadows=true;add(ground);
  const spots=[[-7,-9,3,7],[-3.5,-11,2.4,10],[1,-12,3.4,8],[5.5,-10,2.6,11],[9,-8,3,6],
    [-10,-4,2.6,5],[11,-3,2.4,7],[-6,-14,4,13],[7,-15,4.4,12],[0,-16,5,15]];
  spots.forEach(([x,z,w,h],i)=>{
    const b=BABYLON.MeshBuilder.CreateBox("bgBlock",{width:w,height:h,depth:w},scene);
    b.position.set(x,h/2,z);
    b.material=mat(scene,pal.blocks[i%pal.blocks.length]);
    b.material.emissiveColor=BABYLON.Color3.FromHexString(pal.blocks[i%pal.blocks.length]).scale(.5);
    add(b);
    if(id==="forest"){
      const top=BABYLON.MeshBuilder.CreateSphere("bgTree",{diameter:w*1.25,segments:8},scene);
      top.position.set(x,h+.6,z);top.material=mat(scene,"#2f5d34");add(top);
    }
  });
  if(id==="space"){
    for(let i=0;i<70;i++){
      const s=BABYLON.MeshBuilder.CreateSphere("star",{diameter:.09,segments:4},scene);
      s.position.set((Math.random()-.5)*36,Math.random()*13+1,-14-Math.random()*8);
      const sm=mat(scene,"#ffffff");sm.emissiveColor=new BABYLON.Color3(1,1,1);s.material=sm;add(s);
    }
  }
}
function rebuildAvatarPreview(){
  if(!avScene)return;
  buildBackground(avScene,P().avatar.background||"city");
  if(avRoot)avRoot.dispose();
  avRoot=buildAvatar(avScene,P().avatar,null);window.__avRoot=avRoot;window.__avScene=avScene;
  if(avScene.__shadow)avRoot.getChildMeshes().forEach(m=>avScene.__shadow.addShadowCaster(m));
  avRoot.rotation.y=avYaw;
}
function initAvatarScene(){
  const canvas=$("#avatarCanvas");if(!canvas)return;
  if(avEngine&&avEngine.getRenderingCanvas()!==canvas){
    avEngine.dispose();avEngine=null;avScene=null;avRoot=null;avBgNodes=[];
  }
  if(avEngine){avEngine.resize();rebuildAvatarPreview();avEngine.runRenderLoop(avRender);return;}
  avEngine=new BABYLON.Engine(canvas,true,{preserveDrawingBuffer:true});
  avScene=new BABYLON.Scene(avEngine);
  const cam=new BABYLON.FreeCamera("c",new BABYLON.Vector3(0,1.62,4.2),avScene);
  cam.setTarget(new BABYLON.Vector3(0,1.05,0));
  new BABYLON.HemisphericLight("h",new BABYLON.Vector3(0,1,.4),avScene).intensity=.72;
  const dl=new BABYLON.DirectionalLight("d",new BABYLON.Vector3(-.4,-1,.6),avScene);dl.intensity=.5;dl.position=new BABYLON.Vector3(4,9,5);
  const avShadow=new BABYLON.ShadowGenerator(1024,dl);avShadow.useBlurExponentialShadowMap=true;avScene.__shadow=avShadow;
  rebuildAvatarPreview();
  let drag=null;
  canvas.addEventListener("pointerdown",e=>drag={x:e.clientX});
  canvas.addEventListener("pointermove",e=>{if(drag){avYaw+=(e.clientX-drag.x)*.02;drag.x=e.clientX;if(avRoot)avRoot.rotation.y=avYaw;}});
  canvas.addEventListener("pointerup",()=>drag=null);
  avEngine.runRenderLoop(avRender);
  setTimeout(captureAvatarThumb,450);
}
let avT=0;
function avRender(){
  if(!avEngine||!avScene)return;
  avT+=avEngine.getDeltaTime()/1000;
  if(avRoot){avRoot.position.y=Math.abs(Math.sin(avT*2))*.04;animateAvatar(avRoot,avT,.5);}
  avScene.render();
}
function stopAvatarScene(){if(avEngine)avEngine.stopRenderLoop();}

/* ---------- 3D avatar builder (original blocky) ---------- */
function mat(scene,hex){const m=new BABYLON.StandardMaterial("m"+Math.random(),scene);m.diffuseColor=BABYLON.Color3.FromHexString(hex);m.specularColor=new BABYLON.Color3(.08,.08,.08);return m;}
function faceTexture(scene,face,skin){
  const t=new BABYLON.DynamicTexture("face",{width:256,height:256},scene,false);
  const c=t.getContext();c.fillStyle=skin;c.fillRect(0,0,256,256);
  c.fillStyle="#20222e";c.strokeStyle="#20222e";c.lineWidth=14;c.lineCap="round";
  if(face==="cool"){c.fillRect(38,92,72,34);c.fillRect(146,92,72,34);c.fillRect(104,104,48,10);}
  else if(face==="sleepy"){c.beginPath();c.moveTo(48,112);c.lineTo(102,112);c.moveTo(154,112);c.lineTo(208,112);c.stroke();}
  else{c.beginPath();c.arc(75,105,16,0,7);c.arc(181,105,16,0,7);c.fill();
    if(face==="happy"){c.beginPath();c.arc(75,105,20,Math.PI,0);c.stroke();c.beginPath();c.arc(181,105,20,Math.PI,0);c.stroke();}}
  c.beginPath();
  if(face==="sleepy"){c.arc(128,185,17,0,7);}
  else c.arc(128,158,42,.15*Math.PI,.85*Math.PI);
  c.stroke();t.update();return t;
}
function teeGraphicTexture(scene,shirt){
  const t=new BABYLON.DynamicTexture("tee",{width:256,height:256},scene,false);
  const c=t.getContext();c.fillStyle=shirt;c.fillRect(0,0,256,256);
  /* original lightning-bolt graphic */
  c.fillStyle="#101828";c.strokeStyle="rgba(255,255,255,.25)";c.lineWidth=5;
  c.beginPath();
  c.moveTo(142,38);c.lineTo(88,142);c.lineTo(124,142);c.lineTo(104,218);
  c.lineTo(174,108);c.lineTo(136,108);c.lineTo(164,38);c.closePath();
  c.fill();c.stroke();
  t.update();return t;
}
function buildAvatar(scene,cfg,name){
  cfg=Object.assign({skin:"#eceef0",shirt:"#2563eb",pants:"#23272e",hat:"none",face:"smile",
    hairColor:"#b45a1b",hairStyle:"spiky",jacket:"#191b1e",shoes:"#f8fafc"},cfg||{});
  const root=new BABYLON.TransformNode("av",scene);
  const skinM=mat(scene,cfg.skin),shirtM=mat(scene,cfg.shirt);
  const pantsM=mat(scene,cfg.pants);
  const denim=new BABYLON.DynamicTexture("denim",{width:128,height:128},scene,false);
  const dc=denim.getContext();dc.fillStyle=cfg.pants;dc.fillRect(0,0,128,128);
  dc.strokeStyle="rgba(255,255,255,.13)";dc.lineWidth=1;
  for(let i=0;i<128;i+=4){dc.beginPath();dc.moveTo(i,0);dc.lineTo(i+18,128);dc.stroke();}
  dc.strokeStyle="rgba(0,0,0,.35)";
  for(let i=0;i<128;i+=7){dc.beginPath();dc.moveTo(0,i);dc.lineTo(128,i);dc.stroke();}
  denim.update();pantsM.diffuseTexture=denim;
  const hairM=mat(scene,cfg.hairColor),jacketM=mat(scene,cfg.jacket),shoeM=mat(scene,cfg.shoes);
  hairM.specularColor=new BABYLON.Color3(.55,.4,.25);hairM.specularPower=24;
  const stripeM=mat(scene,"#3d434c");
  const put=(m,x,y,z,parent)=>{m.position.set(x,y,z);m.parent=parent||root;
    m.receiveShadows=true;return m;};
  const box=(n,w,h,d,x,y,z,m,parent)=>{
    const b=BABYLON.MeshBuilder.CreateBox(n,{width:w,height:h,depth:d},scene);
    b.material=m;return put(b,x,y,z,parent);};
  const ball=(n,d,x,y,z,m,parent,sx,sy,sz)=>{
    const b=BABYLON.MeshBuilder.CreateSphere(n,{diameter:d,segments:18},scene);
    b.scaling.set(sx||1,sy||1,sz||1);b.material=m;return put(b,x,y,z,parent);};
  const capsule=(n,r,len,x,y,z,m,parent)=>{
    let b;
    if(BABYLON.MeshBuilder.CreateCapsule)
      b=BABYLON.MeshBuilder.CreateCapsule(n,{radius:r,height:len,tessellation:14},scene);
    else b=BABYLON.MeshBuilder.CreateCylinder(n,{diameter:r*2,height:len,tessellation:14},scene);
    b.material=m;return put(b,x,y,z,parent);};

  /* legs: dark jeans with stripe detail + white shoes, pivoted at hip */
  function buildLeg(side){
    const hip=new BABYLON.TransformNode("hip",scene);
    hip.position.set(.2*side,.92,0);hip.parent=root;
    capsule("leg",.185,.78,0,-.4,0,pantsM,hip);
    box("jeanStripe",.4,.09,.42,0,-.62,0,stripeM,hip);
    box("jeanStripe2",.4,.05,.42,0,-.74,0,stripeM,hip);
    const shoe=box("shoe",.4,.2,.62,0,-.84,.1,shoeM,hip);
    ball("shoeToe",.38,0,-.86,.38,shoeM,hip,1.05,.6,1);
    box("sole",.42,.07,.66,0,-.95,.11,mat(scene,"#e3e6ea"),hip);
    box("soleLine",.43,.025,.67,0,-.9,.11,mat(scene,"#b9bec7"),hip);
    box("soleLine2",.43,.025,.67,0,-.99,.11,mat(scene,"#b9bec7"),hip);
    return hip;
  }
  const legL=buildLeg(-1),legR=buildLeg(1);

  /* torso: graphic tee + open jacket */
  const torso=new BABYLON.TransformNode("torso",scene);
  torso.position.set(0,.92,0);torso.parent=root;
  box("tee",.88,.92,.44,0,.46,0,shirtM,torso);
  const graphicM=mat(scene,"#101828");
  const bolt1=box("bolt1",.16,.42,.03,.05,.66,.235,graphicM,torso);bolt1.rotation.z=.5;
  const bolt2=box("bolt2",.3,.13,.03,0,.48,.235,graphicM,torso);bolt2.rotation.z=-.25;
  const bolt3=box("bolt3",.15,.4,.03,-.05,.3,.235,graphicM,torso);bolt3.rotation.z=.5;
  if(cfg.jacket!=="none"){
    box("jacketBack",.96,.96,.12,0,.47,-.2,jacketM,torso);
    const panelL=box("jacketL",.3,.96,.1,-.36,.47,.21,jacketM,torso);
    panelL.rotation.y=.32;
    const panelR=box("jacketR",.3,.96,.1,.36,.47,.21,jacketM,torso);
    panelR.rotation.y=-.32;
    box("jacketSideL",.1,.96,.48,-.47,.47,0,jacketM,torso);
    box("jacketSideR",.1,.96,.48,.47,.47,0,jacketM,torso);
    box("collarL",.34,.16,.1,-.3,.96,.18,jacketM,torso).rotation.z=.35;
    box("collarR",.34,.16,.1,.3,.96,.18,jacketM,torso).rotation.z=-.35;
  }

  /* arms: jacket sleeves, skin forearms, rounded hands, pivoted at shoulder */
  function buildArm(side){
    const sh=new BABYLON.TransformNode("shoulder",scene);
    sh.position.set(.58*side,1.78,0);sh.parent=root;
    sh.rotation.z=.1*side;
    capsule("sleeve",.17,.34,0,-.18,0,cfg.jacket!=="none"?jacketM:shirtM,sh);
    capsule("forearm",.15,.5,0,-.62,0,skinM,sh);
    const hand=BABYLON.MeshBuilder.CreateTorus("hand",{diameter:.27,thickness:.11,tessellation:18,arc:4.4},scene);
    hand.material=skinM;put(hand,0,-.96,.03,sh);hand.rotation.z=side>0?2.2:-.9;
    return sh;
  }
  const armL=buildArm(-1),armR=buildArm(1);

  /* head + face + ears */
  const headG=new BABYLON.TransformNode("headG",scene);
  headG.position.set(0,1.86,0);headG.parent=root;
  const head=box("head",.72,.68,.66,0,.34,0,skinM,headG);
  ball("earL",.16,-.38,.32,0,skinM,headG,.6,1,.8);
  ball("earR",.16,.38,.32,0,skinM,headG,.6,1,.8);
  const faceM=mat(scene,"#191b1e");
  if(cfg.face==="cool"){
    box("shadeL",.26,.15,.04,-.17,.42,.34,faceM,headG);
    box("shadeR",.26,.15,.04,.17,.42,.34,faceM,headG);
    box("shadeBridge",.14,.05,.04,0,.45,.34,faceM,headG);
  }else if(cfg.face==="sleepy"){
    box("eyeL",.16,.035,.03,-.16,.42,.34,faceM,headG);
    box("eyeR",.16,.035,.03,.16,.42,.34,faceM,headG);
    ball("mouthO",.11,0,.16,.34,faceM,headG,1,1,.4);
  }else{
    ball("eyeL",.075,-.16,.42,.335,faceM,headG,1,1.25,.5);
    ball("eyeR",.075,.16,.42,.335,faceM,headG,1,1.25,.5);
    for(let i=0;i<7;i++){
      const a=Math.PI*(1.15+ .7*i/6);
      ball("smile"+i,.055,Math.cos(a)*.17,.3+Math.sin(a)*.13,.345,faceM,headG,1.4,.8,.5);
    }
  }

  /* hair: messy spiky fringe, part by part */
  if(cfg.hairStyle!=="none"){
    const hair=new BABYLON.TransformNode("hair",scene);hair.parent=headG;
    box("hairTop",.78,.22,.72,0,.72,-.02,hairM,hair);
    box("hairBack",.8,.86,.16,0,.34,-.3,hairM,hair);
    box("hairSideL",.16,.78,.62,-.39,.36,-.02,hairM,hair);
    box("hairSideR",.16,.78,.62,.39,.36,-.02,hairM,hair);
    if(cfg.hairStyle==="spiky"){
      const spikes=[[-.3,.88,.18,-.5],[-.12,.98,.22,-.2],[.08,1.02,.2,.15],
        [.28,.92,.16,.45],[-.2,.94,-.12,-.35],[.16,.96,-.14,.3],[0,.9,.3,0]];
      spikes.forEach(([x,y,z,rz],i)=>{
        const s=BABYLON.MeshBuilder.CreateCylinder("spike"+i,
          {diameterTop:0,diameterBottom:.3,height:.52,tessellation:5},scene);
        s.material=hairM;put(s,x,y,z,hair);s.rotation.z=rz;s.rotation.x=-.18;
      });
      /* messy front fringe over forehead */
      [[-.29,.7,.35,-.34],[-.06,.66,.37,.06],[.2,.72,.35,.36],[.34,.66,.3,.5]].forEach(([x,y,z,rz],i)=>{
        const f=box("fringe"+i,.22,.42,.1,x,y,z,hairM,hair);
        f.rotation.z=rz;f.rotation.x=.12;
      });
    }else if(cfg.hairStyle==="flat"){
      box("hairFront",.78,.3,.12,0,.6,.32,hairM,hair);
    }else if(cfg.hairStyle==="mohawk"){
      for(let i=0;i<5;i++){
        const s=BABYLON.MeshBuilder.CreateCylinder("mohawk"+i,
          {diameterTop:0,diameterBottom:.26,height:.55,tessellation:5},scene);
        s.material=hairM;put(s,0,.95,.26-i*.15,hair);s.rotation.x=-.25+i*.1;
      }
    }else if(cfg.hairStyle==="bun"){
      ball("bun",.4,0,.86,-.28,hairM,hair);
      box("hairFront",.78,.24,.12,0,.64,.32,hairM,hair);
    }
  }

  let hat=null;
  if(cfg.hat==="cap"){
    hat=new BABYLON.TransformNode("hat",scene);hat.parent=headG;
    const top=BABYLON.MeshBuilder.CreateBox("capTop",{width:.82,height:.24,depth:.78},scene);
    top.position.y=.82;top.material=mat(scene,"#111827");top.parent=hat;
    const brim=BABYLON.MeshBuilder.CreateBox("capBrim",{width:.8,height:.07,depth:.44},scene);
    brim.position.set(0,.72,.56);brim.material=mat(scene,"#111827");brim.parent=hat;
  }else if(cfg.hat==="crown"){
    hat=new BABYLON.TransformNode("hat",scene);hat.parent=headG;
    const gold=mat(scene,"#f5c542");gold.emissiveColor=BABYLON.Color3.FromHexString("#7a5a00");
    const band=BABYLON.MeshBuilder.CreateCylinder("crown",{diameter:.84,height:.3,tessellation:8},scene);
    band.position.y=.86;band.material=gold;band.parent=hat;
    for(let i=0;i<4;i++){
      const s=BABYLON.MeshBuilder.CreateBox("crownSpike",{width:.16,height:.3,depth:.16},scene);
      const a=i*Math.PI/2+.4;s.position.set(Math.cos(a)*.3,1.12,Math.sin(a)*.3);
      s.material=gold;s.parent=hat;
    }
  }else if(cfg.hat==="halo"){
    hat=new BABYLON.TransformNode("hat",scene);hat.parent=headG;
    const gold=mat(scene,"#ffd94d");gold.emissiveColor=BABYLON.Color3.FromHexString("#8a6a00");
    const ring=BABYLON.MeshBuilder.CreateTorus("halo",{diameter:.72,thickness:.09,tessellation:28},scene);
    ring.position.y=1.08;ring.rotation.x=Math.PI/2.25;ring.material=gold;ring.parent=hat;
  }else if(cfg.hat==="headphones"){
    hat=new BABYLON.TransformNode("hat",scene);hat.parent=headG;
    const dark=mat(scene,"#232527");
    const band=BABYLON.MeshBuilder.CreateTorus("hpBand",{diameter:.84,thickness:.1,tessellation:24},scene);
    band.position.y=.42;band.material=dark;band.parent=hat;
    [-.43,.43].forEach(x=>{
      const cup=BABYLON.MeshBuilder.CreateCylinder("hpCup",{diameter:.36,height:.17,tessellation:18},scene);
      cup.position.set(x,.34,0);cup.rotation.z=Math.PI/2;cup.material=dark;cup.parent=hat;
    });
  }

  let plate=null;
  if(name){
    plate=BABYLON.MeshBuilder.CreatePlane("plate",{width:2.2,height:.5},scene);
    plate.position.y=3.3;plate.parent=root;plate.billboardMode=BABYLON.Mesh.BILLBOARDMODE_ALL;
    const dt=new BABYLON.DynamicTexture("plateT",{width:512,height:116},scene,false);
    const c=dt.getContext();c.fillStyle="rgba(0,0,0,.55)";
    c.beginPath();c.roundRect(56,14,400,88,44);c.fill();
    c.fillStyle="#fff";c.font="bold 52px system-ui";c.textAlign="center";c.textBaseline="middle";
    c.fillText(name.slice(0,18),256,60);dt.update();
    const pm=new BABYLON.StandardMaterial("pm",scene);
    pm.diffuseTexture=dt;pm.emissiveColor=new BABYLON.Color3(1,1,1);
    pm.disableLighting=true;pm.opacityTexture=dt;plate.material=pm;
  }
  root.getChildMeshes().forEach(m=>{m.castShadow=true;});
  root.userData={legL,legR,armL,armR,head:headG,torso,plate,cfg,
    procMeshes:root.getChildMeshes().filter(m=>m!==plate)};
  loadGLBCharacter(scene,root,cfg);
  return root;
}
/* Owner's Blender character (Bacon_Hair_Character script -> GLB), with
   procedural fallback above if the model cannot load. */
let characterBlobUrl=null,characterDataLoading=null;
function ensureCharacterData(cb){
  if(window.NEXAPLAY_CHARACTER_GLB)return cb(true);
  if(characterDataLoading)return characterDataLoading.push(cb);
  characterDataLoading=[cb];
  const sc=document.createElement("script");sc.src="character-data.js";
  sc.onload=()=>{const q=characterDataLoading;characterDataLoading=null;
    q.forEach(f=>f(!!window.NEXAPLAY_CHARACTER_GLB));};
  sc.onerror=()=>{const q=characterDataLoading;characterDataLoading=null;
    q.forEach(f=>f(false));};
  document.head.appendChild(sc);
}
function loadGLBCharacter(scene,root,cfg){
  if(cfg.face!=="smile"||cfg.hairStyle==="mohawk"||cfg.hairStyle==="bun")return;
  if(!BABYLON.SceneLoader)return;
  ensureCharacterData(ok=>{
    if(!ok||scene.isDisposed)return;
    try{
      if(!characterBlobUrl){
        const bin=atob(window.NEXAPLAY_CHARACTER_GLB);
        const bytes=new Uint8Array(bin.length);
        for(let i=0;i<bin.length;i++)bytes[i]=bin.charCodeAt(i);
        characterBlobUrl=URL.createObjectURL(
          new Blob([bytes],{type:"model/gltf-binary"}));
      }
      BABYLON.SceneLoader.ImportMeshAsync(null,"",characterBlobUrl,scene,undefined,".glb")
      .then(res=>{
        if(scene.isDisposed||root.isDisposed())return;
        const glbRoot=res.meshes[0];
        const wrap=new BABYLON.TransformNode("glbWrap",scene);
        wrap.parent=root;wrap.scaling.setAll(1.32);wrap.rotation.y=0;
        glbRoot.parent=wrap;
        const tint=(matName,hex)=>{
          res.meshes.forEach(m=>{
            if(m.material&&m.material.name===matName&&m.material.albedoColor)
              m.material.albedoColor=BABYLON.Color3.FromHexString(hex);
          });
        };
        if(cfg.hairColor.toLowerCase()!=="#b45a1b")tint("Mat_Bacon_Hair_Auburn",cfg.hairColor);
        if(cfg.skin.toLowerCase()!=="#eceef0")tint("Mat_Skin_Grey",cfg.skin);
        if(cfg.pants.toLowerCase()!=="#23272e")tint("Mat_Dark_Denim_Jeans",cfg.pants);
        if(cfg.shoes.toLowerCase()!=="#f8fafc")tint("Mat_Shoe_Rubber_White",cfg.shoes);
        if(cfg.jacket!=="none"&&cfg.jacket.toLowerCase()!=="#191b1e")
          tint("Mat_Black_Jacket",cfg.jacket);
        if(cfg.shirt.toLowerCase()!=="#2563eb"){
          tint("Mat_Blue_Shirt_Front",cfg.shirt);
          tint("Mat_Blue_Shirt_Plain",cfg.shirt);
        }
        res.meshes.forEach(m=>{
          m.castShadow=true;m.receiveShadows=true;
          if(cfg.hairStyle==="none"&&m.name.indexOf("BaconHair_")===0)m.setEnabled(false);
          if(cfg.hairStyle==="flat"&&m.name==="BaconHair_Strands")m.setEnabled(false);
          if(cfg.jacket==="none"&&/^(Jacket_|Sleeve_|Torso_Lower)/.test(m.name))m.setEnabled(false);
          if(/^Jacket_Pocket_/.test(m.name))m.setEnabled(false);
        });
        const hatNames=["cap","capBrim","crown","crownTip","halo","band","cupL","cupR"];
        root.userData.procMeshes.forEach(m=>{
          if(!(cfg.hat!=="none"&&hatNames.indexOf(m.name)>=0))m.setEnabled(false);
        });
        const find=n=>(res.transformNodes||[]).find(x=>x.name===n)||res.meshes.find(x=>x.name===n);
        const parts={
          armL:find("Arm_Left_Pivot"),armR:find("Arm_Right_Pivot"),
          legL:find("Leg_Left_Pivot"),legR:find("Leg_Right_Pivot")};
        if(parts.armL&&parts.armR&&parts.legL&&parts.legR){
          parts.armL.rotation.z-=.16;parts.armR.rotation.z+=.16;
          Object.keys(parts).forEach(k=>{
            parts[k].userData={baseX:parts[k].rotation.x,baseZ:parts[k].rotation.z};
            root.userData[k]=parts[k];
          });
          root.userData.glb=true;
        }
        if(typeof avScene!=="undefined"&&avScene===scene)
          setTimeout(()=>{try{captureAvatarThumb();}catch(e){}},600);
      }).catch(()=>{});
    }catch(e){}
  });
}
function animateAvatar(root,t,speed,airborne){
  const u=root.userData;if(!u)return;
  const bx=n=>n.userData&&n.userData.baseX?n.userData.baseX:0;
  const bz=n=>n.userData&&n.userData.baseZ?n.userData.baseZ:0;
  if(airborne){
    u.legL.rotation.x=bx(u.legL)-.55;u.legR.rotation.x=bx(u.legR)+.4;
    u.armL.rotation.x=bx(u.armL)-2.6;u.armR.rotation.x=bx(u.armR)-2.6;
    u.armL.rotation.z=bz(u.armL)+.5;u.armR.rotation.z=bz(u.armR)-.5;
    return;
  }
  u.armL.rotation.z=bz(u.armL)-.1;u.armR.rotation.z=bz(u.armR)+.1;
  const run=clamp(speed/6,0,1);
  if(run>.05){
    const s=Math.sin(t*11)*run*.8;
    u.legL.rotation.x=bx(u.legL)+s;u.legR.rotation.x=bx(u.legR)-s;
    u.armL.rotation.x=bx(u.armL)-s*.9;u.armR.rotation.x=bx(u.armR)+s*.9;
    u.torso.rotation.y=Math.sin(t*11)*.07*run;
    u.head.rotation.y=0;
  }else{
    /* idle: breathing + gentle arm sway */
    const b=Math.sin(t*2);
    u.legL.rotation.x=bx(u.legL);u.legR.rotation.x=bx(u.legR);
    u.armL.rotation.x=bx(u.armL)+b*.07;u.armR.rotation.x=bx(u.armR)-b*.07;
    u.torso.scaling.y=1+b*.012;
    u.torso.rotation.y=0;
    u.head.rotation.y=Math.sin(t*.7)*.08;
  }
}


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

/* presence: real online state via MQTT retained + will */
let presenceMQTT=null;
function startPresence(){
  const p=P();if(!p)return;
  const topic="nexaplay/presence/"+p.username.toLowerCase();
  presenceMQTT=new MQTT((t,payload)=>{
    const user=t.split("/").pop();
    try{const d=JSON.parse(payload);
      if(d.online&&Date.now()-d.ts<12*3600*1000)onlineFriends.add(user);else onlineFriends.delete(user);
    }catch(e){}
    if(curScreen==="home"||curScreen==="chat")renderScreen();
    const ts=$("#threadStatus");
    if(ts&&openThreadFriend)ts.textContent=onlineFriends.has(openThreadFriend.toLowerCase())?"Online":"Offline — messages send when you are both online";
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
  const pp=P();pp.recent=[game.id,...pp.recent.filter(r=>r!==game.id)].slice(0,8);pp.playCounts[game.id]=(pp.playCounts[game.id]||0)+1;save();
  $("#playWrap").classList.remove("hidden");
  $("#playTitle").textContent=game.name;
  $("#chatLog").innerHTML="";
  const canvas=$("#playCanvas");
  const engine=new BABYLON.Engine(canvas,true,{preserveDrawingBuffer:true});
  const q=P().settings.quality;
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

  const me=buildAvatar(scene,P().avatar,P().username);
  me.position.copyFrom(spawn);
  me.getChildMeshes().forEach(mm=>{if(shadow)shadow.addShadowCaster(mm);});
  const st={engine,scene,me,velY:0,grounded:true,yaw:Math.PI,pitch:.32,keys:{},joy:{x:0,y:0},
    coinsGot:0,room:roomCode||null,mqtt:null,remotes:new Map(),myId:uid(),t:0,lastPub:0,game};
  play=st;
  $("#playCoins").textContent="Coins 0 / "+coins.length;
  updateRoomUI();

  /* multiplayer */
  if(roomCode){
    const topic="nexaplay/room/"+roomCode;
    st.mqtt=new MQTT((t,payload)=>{
      let d;try{d=JSON.parse(payload);}catch(e){return;}
      if(!d||d.id===st.myId)return;
      if(d.kind==="pos"){
        let r=st.remotes.get(d.id);
        if(!r){const root=buildAvatar(scene,d.avatar||P().avatar,d.name||"Player");
          r={root,target:new BABYLON.Vector3(d.x,d.y,d.z),yaw:d.yaw||0,last:Date.now(),speed:0};
          st.remotes.set(d.id,r);chatLine("",(d.name||"Player")+" joined the room");updateRoomUI();}
        r.target.set(d.x,d.y,d.z);r.yaw=d.yaw||0;r.speed=d.speed||0;r.last=Date.now();
      }else if(d.kind==="chat"){chatLine(d.name||"Player",d.text||"");beep(520,.07);}
      else if(d.kind==="bye"){const r=st.remotes.get(d.id);if(r){r.root.dispose();st.remotes.delete(d.id);updateRoomUI();}}
    },ok=>{
      $("#netStatus").textContent=ok?"Online — room "+roomCode:"Offline — playing solo";
      if(ok)st.mqtt.subscribe(topic);
    });
    st.mqtt.connect({topic,payload:JSON.stringify({kind:"bye",id:st.myId})});
    $("#netStatus").textContent="Joining room…";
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
    animateAvatar(me,st.t,speed,!st.grounded);
    /* coins */
    for(const c of coins){
      if(c.taken)continue;
      c.mesh.rotation.z+=dt*3;c.mesh.position.y=c.baseY+Math.sin(st.t*2.4+c.baseY)*.12;
      if(BABYLON.Vector3.Distance(me.position.clone().add(new BABYLON.Vector3(0,1,0)),c.mesh.position)<1.25){
        c.taken=true;c.mesh.setEnabled(false);st.coinsGot++;
        P().coins+=1;save();renderTopbar();
        $("#playCoins").textContent="Coins "+st.coinsGot+" / "+coins.length;
        beep(990,.12);toast("+1 coin. Total "+P().coins);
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
        name:P().username,avatar:P().avatar,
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
  if(studioWorld){
    if(project&&Array.isArray(project.objects)){
      studioWorld.project=project;
      if(project.projectName&&project.projectName.trim())studioWorld.name=project.projectName.trim().slice(0,40);
    }
    if(publish&&!studioWorld.published){
      studioWorld.published=true;
      notify("Your world \""+studioWorld.name+"\" is now published.");
    }
    save();
  }
  $("#studioWrap").classList.add("hidden");
  $("#studioFrame").src="about:blank";
  const was=studioWorld;studioWorld=null;
  closeAllPages();goto("home");
  openPage("Create",pageCreate);
  if(was)toast(publish?"Published. Play it from Home":"World saved");
}
window.addEventListener("message",e=>{
  const d=e.data||{};
  if(d.type==="nexaplay-studio-close")closeStudio(d.project,false);
  else if(d.type==="nexaplay-studio-publish")closeStudio(d.project,true);
});



/* ---------- Google sign-in (Firebase Auth, owner's existing project) ---------- */
const NEXAPLAY_FIREBASE_CONFIG = {
  apiKey: "AIzaSyAnZ17LS09dUZmlT0DVr5WwAX-veCq2GTg",
  authDomain: "doom-app-f24d4.firebaseapp.com",
  projectId: "doom-app-f24d4",
  storageBucket: "doom-app-f24d4.firebasestorage.app",
  messagingSenderId: "336930356527",
  appId: "1:336930356527:web:05ed87860c9a464f8675da"
};
let firebaseAuth=null, googleSigningOut=false;
function loadFirebase(cb){
  if(window.firebase&&window.firebase.auth)return cb(true);
  const base="https://www.gstatic.com/firebasejs/10.12.2/";
  const s1=document.createElement("script");s1.src=base+"firebase-app-compat.js";
  s1.onload=()=>{
    const s2=document.createElement("script");s2.src=base+"firebase-auth-compat.js";
    s2.onload=()=>cb(true);s2.onerror=()=>cb(false);
    document.head.appendChild(s2);
  };
  s1.onerror=()=>cb(false);
  document.head.appendChild(s1);
}
function initGoogleAuth(){
  loadFirebase(ok=>{
    if(!ok)return;
    try{
      if(!window.firebase.apps.length)window.firebase.initializeApp(NEXAPLAY_FIREBASE_CONFIG);
      firebaseAuth=window.firebase.auth();
      firebaseAuth.getRedirectResult().catch(e=>googleAuthError(e));
      firebaseAuth.onAuthStateChanged(user=>{
        if(user&&!googleSigningOut)handleGoogleUser(user);
      });
    }catch(e){}
  });
}
function googleAuthError(e){
  const code=(e&&e.code)||"";
  if(code==="auth/unauthorized-domain")
    toast("Google login is not allowed on this domain yet (auth/unauthorized-domain)");
  else if(code==="auth/popup-closed-by-user"||code==="auth/cancelled-popup-request")
    toast("Google sign-in was closed");
  else if(code)
    toast("Google sign-in failed: "+code);
}
function signInWithGoogle(){
  toast("Opening Google sign-in…");
  loadFirebase(ok=>{
    if(!ok){toast("Google sign-in needs internet. Try Continue as Guest.");return;}
    try{
      if(!window.firebase.apps.length)window.firebase.initializeApp(NEXAPLAY_FIREBASE_CONFIG);
      firebaseAuth=window.firebase.auth();
      const provider=new window.firebase.auth.GoogleAuthProvider();
      firebaseAuth.signInWithPopup(provider)
        .then(r=>{if(r&&r.user)handleGoogleUser(r.user);})
        .catch(e=>{
          if(e&&(e.code==="auth/popup-blocked"||e.code==="auth/operation-not-supported-in-this-environment")){
            firebaseAuth.signInWithRedirect(provider).catch(googleAuthError);
          }else googleAuthError(e);
        });
    }catch(e){googleAuthError(e);}
  });
}
function handleGoogleUser(user){
  let p=S.profiles.find(x=>x.googleUid===user.uid);
  if(!p){
    const base=(user.displayName||"Player").replace(/[^A-Za-z0-9 ]/g,"").trim().slice(0,20)||"Player";
    p=newProfile(base);
    p.googleUid=user.uid;p.email=user.email||"";p.photoURL=user.photoURL||"";
    p.notifications.unshift({id:uid(),text:"Welcome to NexaPlay. You got 50 coins.",ts:Date.now(),read:false});
    S.profiles.push(p);
  }else{
    p.email=user.email||p.email||"";p.photoURL=user.photoURL||p.photoURL||"";
  }
  const alreadyActive=S.activeId===p.id&&!$("#app").classList.contains("hidden");
  S.activeId=p.id;save();
  if(!alreadyActive){
    onlineFriends.clear();
    if(presenceMQTT)presenceMQTT.disconnect();
    if(dmMQTT)dmMQTT.disconnect();
    closeAllPages();closeDrawer();enterApp();
    toast("Signed in as "+p.username);
  }else renderAll();
}
function signOutGoogle(){
  googleSigningOut=true;
  const done=()=>{
    googleSigningOut=false;
    $("#app").classList.add("hidden");
    showSetup();
    toast("Signed out");
  };
  if(firebaseAuth)firebaseAuth.signOut().then(done).catch(done);
  else done();
}
function showSetup(){
  $("#setup").classList.remove("hidden");
  const guest=S.profiles.find(p=>!p.googleUid);
  const btn=$("#guestExistingBtn");
  if(btn){
    if(guest){btn.classList.remove("hidden");btn.textContent="Continue as Guest ("+guest.username+")";}
    else btn.classList.add("hidden");
  }
}

/* ---------- wiring + boot ---------- */
function wire(){
  $("#drawerBg").onclick=closeDrawer;
  $("#pageBack").onclick=()=>{openThreadFriend=null;closePage();};
  $("#sheetClose").onclick=closeSheet;
  $("#sheetBg").onclick=closeSheet;
  $("#editCancel").onclick=()=>$("#editWrap").classList.add("hidden");
  document.querySelector(".sheet-bg2").onclick=()=>$("#editWrap").classList.add("hidden");
  $("#editSave").onclick=()=>{
    if(!editWorld)return;
    const name=$("#editName").value.trim();
    if(!name){toast("Name cannot be empty");return;}
    editWorld.name=name.slice(0,40);editWorld.desc=$("#editDesc").value.trim();
    editWorld.category=$("#editCat").value;
    if(editWorld.project)editWorld.project.projectName=editWorld.name;
    save();$("#editWrap").classList.add("hidden");
    if(pageStack.length)showPage();
    renderScreen();toast("Saved");
  };
  $("#momentFile").addEventListener("change",e=>{
    const file=e.target.files[0];e.target.value="";
    if(!file)return;
    const reader=new FileReader();
    reader.onload=()=>downscaleImage(reader.result,720,img=>{
      openPage("New Moment",pageMomentCreate(img,null));
    });
    reader.readAsDataURL(file);
  });
  $("#exitPlay").onclick=exitPlay;
  $("#respawnBtn").onclick=()=>{if(play){play.me.position.copyFrom(play.spawn);play.velY=0;toast("Respawned");}};
  $("#captureBtn").onclick=()=>{
    if(!play)return;
    play.scene.render();
    const game=play.game;
    downscaleImage($("#playCanvas").toDataURL("image/jpeg",.9),720,img=>{
      openPage("New Moment",pageMomentCreate(img,game));
    });
  };
  const sendChat=()=>{
    const v=$("#chatInput").value.trim();if(!v||!play)return;
    chatLine(P().username,v);$("#chatInput").value="";
    if(play.mqtt&&play.mqtt.alive)play.mqtt.publish("nexaplay/room/"+play.room,
      JSON.stringify({kind:"chat",id:play.myId,name:P().username,text:v}));
    else if(play.room)toast("You are offline — the message did not reach your friend");
  };
  $("#chatSend").onclick=sendChat;
  $("#chatInput").addEventListener("keydown",e=>{if(e.key==="Enter")sendChat();e.stopPropagation();});
  $("#setupBtn").onclick=finishSetup;
  $("#googleBtn").onclick=signInWithGoogle;
  $("#guestExistingBtn").onclick=()=>{
    const guest=S.profiles.find(p=>!p.googleUid);
    if(guest)switchTo(guest.id);
  };
  $("#setupThemeBtn").onclick=()=>{
    const dark=!document.body.classList.contains("dark");
    document.body.classList.toggle("dark",dark);
    document.documentElement.classList.toggle("dark",dark);
    $("#setupThemeBtn").textContent=dark?"White mode":"Dark mode";
  };
  $("#setupName").addEventListener("keydown",e=>{if(e.key==="Enter")finishSetup();});
  window.addEventListener("resize",()=>{if(avEngine)avEngine.resize();if(play)play.engine.resize();});
}
function finishSetup(){
  const name=$("#setupName").value.trim();
  if(name.length<3){toast("Username must be at least 3 characters");return;}
  const p=newProfile(name.slice(0,20));
  p.notifications.unshift({id:uid(),text:"Welcome to NexaPlay. You got 50 coins.",ts:Date.now(),read:false});
  S.profiles.push(p);S.activeId=p.id;save();enterApp();
  toast("Welcome. +50 coins");
}
function enterApp(){
  $("#setup").classList.add("hidden");
  $("#app").classList.remove("hidden");
  applyTheme();goto("home");startPresence();startDM();
  if(P().partyCode)startPartyPresence(P().partyCode);
}
function boot(){
  load();wire();
  if(P())applyTheme();
  $("#loadFill").style.width="100%";
  setTimeout(()=>{
    $("#splash").classList.add("hidden");
    if(P())enterApp();
    else{showSetup();}
  },900);
  if("serviceWorker" in navigator&&location.protocol.startsWith("http")){
    navigator.serviceWorker.register("sw.js").catch(()=>{});
  }
  initGoogleAuth();
  window.__nexaplay={get state(){return S;},goto,startPlay,exitPlay,TEST_WORLD,signInWithGoogle,
    openPage,closePage,profile:P,exportCode,importCode,switchTo};
}
boot();
