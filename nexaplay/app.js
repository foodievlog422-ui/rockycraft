"use strict";
/* NexaPlay v5 — original clean-room game platform. No third-party game assets, names or artwork. */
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
{id:"shoes-blue",name:"Blue Shoes",tab:"Clothing",type:"shoes",price:25,value:"#2563eb"},
/* v5: more hats (worn as overlays on the animated character) */
{id:"hat-wizard",name:"Wizard Hat",tab:"Clothing",type:"hat",price:90,icon:"🧙",value:"wizard"},
{id:"hat-beanie",name:"Beanie",tab:"Clothing",type:"hat",price:35,icon:"🧶",value:"beanie"},
{id:"hat-party",name:"Party Hat",tab:"Clothing",type:"hat",price:45,icon:"🥳",value:"party"},
{id:"hat-flower",name:"Flower Crown",tab:"Clothing",type:"hat",price:55,icon:"🌸",value:"flower"},
{id:"hat-helmet",name:"Knight Helmet",tab:"Clothing",type:"hat",price:70,icon:"🪖",value:"helmet"},
/* v5: accessories */
{id:"acc-none",name:"No Accessory",tab:"Accessories",type:"accessory",price:0,icon:"🚫",value:"none"},
{id:"acc-backpack",name:"Backpack",tab:"Accessories",type:"accessory",price:60,icon:"🎒",value:"backpack"},
{id:"acc-wings",name:"Sparkle Wings",tab:"Accessories",type:"accessory",price:140,icon:"🦋",value:"wings"},
{id:"acc-scarf",name:"Scarf",tab:"Accessories",type:"accessory",price:40,icon:"🧣",value:"scarf"},
{id:"acc-shades",name:"Sunglasses",tab:"Accessories",type:"accessory",price:50,icon:"🕶️",value:"shades"},
{id:"acc-bow",name:"Hair Bow",tab:"Accessories",type:"accessory",price:35,icon:"🎀",value:"bow"},
/* v5: more colours */
{id:"shirt-teal",name:"Teal Shirt",tab:"Clothing",type:"shirt",price:20,value:"#0d9488"},
{id:"shirt-orange",name:"Orange Shirt",tab:"Clothing",type:"shirt",price:20,value:"#ea580c"},
{id:"shirt-white",name:"White Shirt",tab:"Clothing",type:"shirt",price:20,value:"#f8fafc"},
{id:"shirt-sky",name:"Sky Shirt",tab:"Clothing",type:"shirt",price:20,value:"#38bdf8"},
{id:"pants-brown",name:"Brown Pants",tab:"Clothing",type:"pants",price:15,value:"#78350f"},
{id:"pants-khaki",name:"Khaki Pants",tab:"Clothing",type:"pants",price:15,value:"#a3a380"},
{id:"pants-purple",name:"Purple Pants",tab:"Clothing",type:"pants",price:25,value:"#6d28d9"},
{id:"pants-red",name:"Red Pants",tab:"Clothing",type:"pants",price:25,value:"#b91c1c"},
{id:"shoes-green",name:"Green Shoes",tab:"Clothing",type:"shoes",price:25,value:"#16a34a"},
{id:"shoes-purple",name:"Purple Shoes",tab:"Clothing",type:"shoes",price:25,value:"#7c3aed"},
{id:"shoes-gold",name:"Gold Shoes",tab:"Clothing",type:"shoes",price:75,value:"#f5b921"},
{id:"shoes-pink",name:"Pink Shoes",tab:"Clothing",type:"shoes",price:25,value:"#ec4899"},
{id:"jacket-green",name:"Green Jacket",tab:"Clothing",type:"jacket",price:40,value:"#166534"},
{id:"jacket-purple",name:"Purple Jacket",tab:"Clothing",type:"jacket",price:40,value:"#5b21b6"},
{id:"hairc-purple",name:"Purple Hair",tab:"Body",type:"hairColor",price:35,value:"#7c3aed"},
{id:"hairc-red",name:"Red Hair",tab:"Body",type:"hairColor",price:35,value:"#dc2626"},
{id:"hairc-silver",name:"Silver Hair",tab:"Body",type:"hairColor",price:45,value:"#d7dae0"},
{id:"bg-beach",name:"Beach",tab:"Backgrounds",type:"background",price:50,icon:"🏖️",value:"beach"},
{id:"bg-snow",name:"Snow",tab:"Backgrounds",type:"background",price:50,icon:"❄️",value:"snow"},
/* v5: patterns (applied to the equipped colour on the 3D character) */
{id:"shirtpat-none",name:"Plain Shirt",tab:"Clothing",type:"shirtPattern",price:0,icon:"⬜",value:"none"},
{id:"shirtpat-stripes",name:"Striped Shirt",tab:"Clothing",type:"shirtPattern",price:30,icon:"🦓",value:"stripes"},
{id:"shirtpat-checker",name:"Checker Shirt",tab:"Clothing",type:"shirtPattern",price:45,icon:"🏁",value:"checker"},
{id:"shirtpat-dots",name:"Dotty Shirt",tab:"Clothing",type:"shirtPattern",price:45,icon:"🔴",value:"dots"},
{id:"pantspat-none",name:"Plain Pants",tab:"Clothing",type:"pantsPattern",price:0,icon:"⬜",value:"none"},
{id:"pantspat-stripes",name:"Striped Pants",tab:"Clothing",type:"pantsPattern",price:30,icon:"🦓",value:"stripes"},
{id:"pantspat-checker",name:"Checker Pants",tab:"Clothing",type:"pantsPattern",price:45,icon:"🏁",value:"checker"},
{id:"shoespat-none",name:"Plain Shoes",tab:"Clothing",type:"shoesPattern",price:0,icon:"⬜",value:"none"},
{id:"shoespat-stripes",name:"Striped Shoes",tab:"Clothing",type:"shoesPattern",price:25,icon:"🦓",value:"stripes"},
{id:"shoespat-dots",name:"Dotty Shoes",tab:"Clothing",type:"shoesPattern",price:35,icon:"🔴",value:"dots"},
{id:"preset-explorer",name:"Explorer",tab:"Avatars",type:"preset",price:90,icon:"🧭",value:{skin:"#e0a878",shirt:"#0d9488",pants:"#78350f",hat:"beanie",face:"smile",hairColor:"#191b1e",hairStyle:"spiky",jacket:"none",shoes:"#16a34a",accessory:"backpack",shirtPattern:"stripes",pantsPattern:"none",shoesPattern:"none"}}
];
/* Emotes: Wave/Cheer/Sit are free; the rest are bought with coins and
   stay owned on the profile. All six are real clips on the character. */
const EMOTES=[
{name:"Wave",price:0,icon:"👋"},{name:"Cheer",price:0,icon:"🎉"},
{name:"Sit",price:0,icon:"🪑"},{name:"Dance",price:40,icon:"💃"},
{name:"Punch",price:30,icon:"👊"},{name:"Kick",price:30,icon:"🦵"}];
const FREE_EMOTES=EMOTES.filter(e=>e.price===0).map(e=>e.name);
/* Items the animated character genuinely cannot show (its face and hair
   shape are baked into the model). Everything else equips visibly. */
const UNSUPPORTED_IDS=new Set(["face-smile","face-happy","face-cool","face-sleepy","hair-mohawk","hair-bun"]);
const FREE_ITEMS=ITEMS.filter(i=>i.price===0).map(i=>i.id);

/* ---------- state (multi-profile, v1 migrated) ---------- */
let S=null;
function defaultStats(){return {wins:0,winsByGame:{},coinsCollected:0,gamesPlayed:0,checkpoints:0,
  trampolines:0,flyRings:0,coinRushGoalWins:0,worldsPublished:0,roomsJoined:0};}
function newProfile(username){
  return {id:uid(),username,coins:50,friends:[],
    avatar:{skin:"#eceef0",shirt:"#2563eb",pants:"#23272e",hat:"none",face:"smile",background:"city",hairColor:"#b45a1b",hairStyle:"spiky",jacket:"#191b1e",shoes:"#f8fafc",accessory:"none",shirtPattern:"none",pantsPattern:"none",shoesPattern:"none"},
    settings:{quality:"medium",sound:true,theme:"light",vibration:true,camSens:1,joySide:"left"},
    outfits:[null,null,null],ownedEmotes:[...FREE_EMOTES],daily:{lastClaim:"",streak:0},
    worlds:[],recent:[],favorites:[],ratings:{},playCounts:{},moments:[],chats:{},unread:{},
    communities:[],inventory:[...FREE_ITEMS],notifications:[],partyBanner:true,partyCode:null,createdAt:Date.now(),
    stats:defaultStats(),badges:[],likes:{},best:{},knownRooms:[],updatedAt:Date.now()};
}
function ensureProfile(p){
  const d=newProfile(p.username||"Player");
  for(const k of Object.keys(d))if(p[k]===undefined)p[k]=d[k];
  p.avatar=Object.assign({},d.avatar,p.avatar||{});
  p.settings=Object.assign({},d.settings,p.settings||{});
  for(const k of ["friends","worlds","recent","favorites","moments","communities","inventory","notifications"])
    if(!Array.isArray(p[k]))p[k]=d[k];
  for(const k of ["ratings","playCounts","chats","unread","likes","best"])if(!p[k]||typeof p[k]!=="object")p[k]={};
  for(const k of ["badges","knownRooms"])if(!Array.isArray(p[k]))p[k]=[];
  p.stats=Object.assign(defaultStats(),p.stats||{});
  if(!p.stats.winsByGame||typeof p.stats.winsByGame!=="object")p.stats.winsByGame={};
  if(!p.updatedAt)p.updatedAt=p.createdAt||Date.now();
  FREE_ITEMS.forEach(id=>{if(!p.inventory.includes(id))p.inventory.push(id);});
  if(!Array.isArray(p.outfits))p.outfits=[null,null,null];
  p.outfits=[0,1,2].map(i=>(p.outfits[i]&&p.outfits[i].avatar)?p.outfits[i]:null);
  if(!Array.isArray(p.ownedEmotes))p.ownedEmotes=[];
  FREE_EMOTES.forEach(n=>{if(!p.ownedEmotes.includes(n))p.ownedEmotes.push(n);});
  if(!p.daily||typeof p.daily!=="object")p.daily={lastClaim:"",streak:0};
  if(typeof p.daily.lastClaim!=="string")p.daily.lastClaim="";
  if(typeof p.daily.streak!=="number")p.daily.streak=0;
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
function save(){try{const p=P();if(p)p.updatedAt=Date.now();
  localStorage.setItem(LS,JSON.stringify(S));}catch(e){toast("Save failed — is phone storage full?");}
  scheduleCloudSave();}
function P(){return S.profiles.find(p=>p.id===S.activeId)||S.profiles[0]||null;}
function profile(){return P();}
let toastT=null;
function toast(m,kind){const t=$("#toast");t.textContent=m;t.classList.toggle("error",kind==="error");t.classList.remove("hidden");clearTimeout(toastT);toastT=setTimeout(()=>t.classList.add("hidden"),kind==="error"?3600:2200);}
function notify(text){
  const p=P();if(!p)return;
  p.notifications.unshift({id:uid(),text,ts:Date.now(),read:false});
  p.notifications=p.notifications.slice(0,60);save();
}
/* ---------- sound: tiny WebAudio synth, no audio files ---------- */
function audioCtx(){
  if(!beep.ctx)beep.ctx=new(window.AudioContext||window.webkitAudioContext)();
  if(beep.ctx.state==="suspended")beep.ctx.resume().catch(()=>{});
  return beep.ctx;
}
function tone(f0,f1,dur,type,vol,delay){
  const ctx=audioCtx(),t0=ctx.currentTime+(delay||0);
  const o=ctx.createOscillator(),g=ctx.createGain();
  o.type=type||"sine";
  o.frequency.setValueAtTime(f0,t0);
  if(f1&&f1!==f0)o.frequency.exponentialRampToValueAtTime(Math.max(30,f1),t0+dur);
  g.gain.setValueAtTime(vol||.12,t0);
  g.gain.exponentialRampToValueAtTime(.001,t0+dur);
  o.connect(g).connect(ctx.destination);o.start(t0);o.stop(t0+dur+.02);
}
function beep(f,d){if(!P()||!P().settings.sound)return;try{tone(f,f,d||.15,"sine",.12,0);}catch(e){}}
function sfx(name){
  if(!P()||!P().settings.sound)return;
  try{
    if(name==="coin"){tone(988,988,.09,"square",.05,0);tone(1319,1319,.22,"square",.05,.07);}
    else if(name==="jump")tone(320,720,.16,"sine",.1,0);
    else if(name==="win")[523,659,784,1047].forEach((f,i)=>tone(f,f,.28,"triangle",.13,i*.13));
    else if(name==="death")tone(420,90,.45,"sawtooth",.07,0);
    else if(name==="checkpoint"){tone(740,740,.12,"triangle",.12,0);tone(1108,1108,.2,"triangle",.12,.1);}
    else if(name==="buy"){tone(880,880,.1,"triangle",.12,0);tone(1175,1175,.18,"triangle",.12,.09);}
    else if(name==="click")tone(620,620,.05,"sine",.06,0);
    else if(name==="like"){tone(660,990,.14,"sine",.1,0);}
  }catch(e){}
}
function buzz(ms){
  if(P()&&P().settings.vibration&&navigator.vibrate)
    try{navigator.vibrate(ms);}catch(e){}
}
/* ---------- daily coin reward: real local date, once per day ---------- */
const DAILY_COINS=25;
function localDateKey(d){
  d=d||new Date();
  return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
}
function dailyState(){
  const p=P();if(!p)return{claimed:true,streak:0};
  return{claimed:p.daily.lastClaim===localDateKey(),streak:p.daily.streak||0,
    lastClaim:p.daily.lastClaim||""};
}
function claimDaily(){
  const p=P();if(!p)return false;
  const today=localDateKey();
  if(p.daily.lastClaim===today){
    toast("Daily reward already claimed today. Come back tomorrow.","error");
    return false;
  }
  const y=new Date();y.setDate(y.getDate()-1);
  p.daily.streak=(p.daily.lastClaim===localDateKey(y))?(p.daily.streak||0)+1:1;
  p.daily.lastClaim=today;
  p.coins+=DAILY_COINS;
  notify("Daily reward claimed: +"+DAILY_COINS+" coins (day "+p.daily.streak+" streak).");
  save();sfx("buy");buzz(30);
  toast("+"+DAILY_COINS+" coins — daily reward claimed");
  renderTopbar();
  return true;
}
function dailyCardHTML(){
  const d=dailyState();
  return `<div class="daily-card">
    <span class="coin-ico big">N</span>
    <span class="grow"><b>Daily reward</b>
      <small>${d.claimed?"Claimed today · "+d.streak+" day streak. New reward tomorrow."
        :"Claim "+DAILY_COINS+" free coins today"+(d.streak?" · "+d.streak+" day streak":"")}</small></span>
    <button class="btn-primary sm" data-daily-claim ${d.claimed?"disabled":""}>${d.claimed?"Claimed":"Claim "+DAILY_COINS}</button>
  </div>`;
}
function bindDaily(root,after){
  root.querySelectorAll("[data-daily-claim]").forEach(b=>b.onclick=()=>{
    if(claimDaily()&&after)after();
    else if(after)after();
  });
}
/* ---------- stats + badges (real local counts only) ---------- */
function checkBadges(){
  const p=P();if(!p||!window.NEXA_EVALUATE_BADGES||!window.NEXA_BADGES)return [];
  const newly=window.NEXA_EVALUATE_BADGES(p.stats,p.badges);
  if(!newly.length)return newly;
  p.badges.push(...newly);
  const titles=newly.map(id=>{const b=window.NEXA_BADGES.find(x=>x.id===id);return b?b.title:id;});
  titles.forEach(t=>notify("Badge earned: "+t));
  save();toast("Badge earned: "+titles.join(", "));sfx("win");
  return newly;
}
function bumpStat(key,n){
  const p=P();if(!p)return;
  if(!p.stats)p.stats=defaultStats();
  p.stats[key]=(p.stats[key]||0)+(n==null?1:n);
  save();checkBadges();
}
function updateBest(gameId,coinsGot,timeSec,won){
  const p=P();if(!p||!gameId)return;
  const b=p.best[gameId]||(p.best[gameId]={coins:0,bestTimeSec:null,wins:0});
  if(coinsGot!=null)b.coins=Math.max(b.coins||0,coinsGot);
  if(won){b.wins=(b.wins||0)+1;
    if(timeSec!=null&&(b.bestTimeSec==null||timeSec<b.bestTimeSec))b.bestTimeSec=Math.round(timeSec*10)/10;}
  save();
}
function recordWin(game,opts){
  opts=opts||{};const p=P();if(!p||!game)return;
  if(!p.stats)p.stats=defaultStats();
  p.stats.wins=(p.stats.wins||0)+1;
  p.stats.winsByGame[game.id]=(p.stats.winsByGame[game.id]||0)+1;
  if(opts.coinRushGoal)p.stats.coinRushGoalWins=(p.stats.coinRushGoalWins||0)+1;
  updateBest(game.id,opts.coins,opts.timeSec,true);
  notify("You won "+game.name+".");
  save();checkBadges();
}
function recordKnownRoom(code,gameId,created){
  const p=P();if(!p||!code)return;
  code=String(code).toUpperCase();
  const ex=p.knownRooms.find(r=>r.code===code&&r.gameId===gameId);
  if(ex){ex.ts=Date.now();if(created)ex.created=true;}
  else p.knownRooms.unshift({code,gameId,created:!!created,ts:Date.now()});
  p.knownRooms=p.knownRooms.slice(0,30);save();
}
function badgeCardHTML(b,earned){
  return `<div class="badge-card ${earned?"":"locked"}">
    <div class="badge-ico">${esc(b.icon||"★")}</div><b>${esc(b.title)}</b>
    <small>${esc(b.desc)}</small>
    <span class="badge-state">${earned?"Earned":"Locked"}</span></div>`;
}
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
  el.innerHTML=`${cfg.accessory==="wings"?'<div class="ca-wing l"></div><div class="ca-wing r"></div>':""}${cfg.hairStyle&&cfg.hairStyle!=="none"?`<div class="ca-hair" style="background:${cfg.hairColor||"#b45a1b"}"></div>`:""}${cfg.hat&&cfg.hat!=="none"?`<div class="ca-hat ${esc(cfg.hat)}"></div>`:""}<div class="ca-head" style="background:${cfg.skin}"></div><div class="ca-face">${FACES[cfg.face]||FACES.smile}</div>${cfg.accessory==="shades"?'<div class="ca-shades"></div>':""}${cfg.accessory==="bow"?'<div class="ca-bow"></div>':""}<div class="ca-body" style="background:${cfg.jacket&&cfg.jacket!=="none"?cfg.jacket:cfg.shirt}"></div>${cfg.accessory==="scarf"?'<div class="ca-scarf"></div>':""}${cfg.accessory==="backpack"?'<div class="ca-pack"></div>':""}<div class="ca-leg l" style="background:${cfg.pants}"></div><div class="ca-leg r" style="background:${cfg.pants}"></div>`;
}
function friendColor(name){let h=0;for(const c of name)h=(h*31+c.charCodeAt(0))%997;return FRIEND_COLORS[h%FRIEND_COLORS.length];}
/* Friend headshot: a real character head, never a blank/grey circle.
   A friend who also has a profile on this phone shows their own avatar
   (captured headshot if there is one); anyone else gets a blocky
   character whose colours are picked from their username, so the same
   friend always looks the same. */
function friendAvatarCfg(name){
  const local=S&&S.profiles.find(p=>p.username.toLowerCase()===String(name).toLowerCase());
  if(local)return{cfg:local.avatar,thumb:local.avatarThumb||local.photoURL||null};
  let h=0;for(const c of String(name))h=(h*31+c.charCodeAt(0))%9973;
  const pick=a=>a[h%a.length];
  return{thumb:null,cfg:{
    skin:pick(["#f2c79b","#e0a878","#b97a4e","#8a5632","#ffd9b3"]),
    shirt:pick(["#2563eb","#dc2626","#16a34a","#7c3aed","#ec4899","#0891b2"]),
    pants:"#23272e",hat:"none",face:pick(["smile","happy","cool"]),
    hairColor:pick(["#b45a1b","#191b1e","#e8c15a","#2563eb","#ec4899"]),
    hairStyle:pick(["spiky","flat","bun"]),jacket:"none",shoes:"#f8fafc"}};
}
function headshotHTML(name,cls){
  const{cfg,thumb}=friendAvatarCfg(name);
  if(thumb)return`<span class="${cls}"><img src="${esc(thumb)}" alt="" style="width:100%;height:100%;object-fit:cover"></span>`;
  return`<span class="${cls} headshot" style="background:${friendColor(name)}"><span class="css-avatar" data-headshot="${esc(name)}"></span></span>`;
}
function bindHeadshots(root){
  root.querySelectorAll("[data-headshot]").forEach(el=>
    cssAvatar(el,friendAvatarCfg(el.dataset.headshot).cfg));
}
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
const TEST_WORLD={id:"test-world",name:"Test World",desc:"The first NexaPlay test world — explore, collect coins, swim in the pond, climb the ladder, sit on the bench, fly, and invite a friend with a room code. Build your own world from Create in the menu!",category:"Adventure",creator:"NexaPlay",published:true,builtin:true,project:starterProject("Test World")};
TEST_WORLD.project.objects.push(
  obj("water","Pond",11,0,11,"#1f7fbf",[9,1,7]),
  obj("cube","Ladder",-4,2.5,-8,"#8a6a3b",[1.2,5,.4]),
  obj("cube","Lookout Platform",-4,4.8,-9.6,"#5d7fa8",[4,.4,3]),
  obj("cube","Seat",4,.35,7,"#a67c52",[2.2,.7,1]));

/* ---------- navigation ---------- */
let curScreen="home", homeTab="foryou";
function goto(name){
  curScreen=name;
  $$(".screen").forEach(s=>s.classList.add("hidden"));
  $("#screen-"+name).classList.remove("hidden");
  renderTopbar();renderNav();renderScreen();
  window.scrollTo(0,0);
  if(name==="me"&&meMode==="customize")loadAvatarScene();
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
    <button data-nav="me" class="${curScreen==="me"?"active":""}"><span class="me-nav-av" style="background:${friendColor(p.username)}">${(p.photoURL||p.avatarThumb)?`<img src="${esc(p.photoURL||p.avatarThumb)}" alt="" style="width:100%;height:100%;object-fit:cover">`:'<span class="css-avatar" id="navAvatar"></span>'}</span><span>Me</span></button>`;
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
      <button class="icon-btn" id="momentMe" aria-label="Me"><span class="me-nav-av" style="background:${friendColor(p.username)}">${p.avatarThumb?`<img src="${p.avatarThumb}" alt="" style="width:100%;height:100%;object-fit:cover">`:'<span class="css-avatar" id="topAvatar"></span>'}</span></button>`;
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
      loadAvatarScene();};
    $("#meSearch").onclick=()=>{meMode="marketplace";stopAvatarScene();renderTopbar();renderMe();
      setTimeout(()=>{const i=$("#marketSearch");if(i)i.focus();},60);};
  }
  const mb=$("#menuBtn");if(mb)mb.onclick=openDrawer;
}
function applyTheme(){
  const t=(P()&&P().settings.theme)||"light";
  document.body.classList.toggle("joy-right",!!(P()&&P().settings.joySide==="right"));
  document.body.classList.toggle("dark",t==="dark");
  document.documentElement.classList.toggle("dark",t==="dark");
  const meta=document.querySelector('meta[name="theme-color"]');
  if(meta)meta.setAttribute("content",t==="dark"?"#121212":"#ffffff");
}

/* ---------- games / tiles ---------- */
function builtinGames(){return (window.NEXA_GAMES||[]).map(g=>{g.name=g.name||g.title;return g;});}
function allGames(){return [...builtinGames(),TEST_WORLD,...P().worlds.filter(w=>w.published)];}
function findGame(id){
  return builtinGames().find(g=>g.id===id)||(id===TEST_WORLD.id?TEST_WORLD:P().worlds.find(w=>w.id===id));
}
function gameDesc(g){
  return g.desc||(g.project&&g.project.game&&g.project.game.description)||"";
}
function gameGenre(g){
  return g.genre||(g.project&&g.project.game&&g.project.game.genre)||g.category||"Adventure";
}
function thumbHTML(g){
  const th=(window.NEXA_THUMBS&&window.NEXA_THUMBS[g.id])||g.thumb; if(th)return `<div class="thumb"><img class="thumb-img" src="${esc(th)}" alt="${esc(g.name)} thumbnail" loading="lazy"></div>`;
  return `<div class="thumb" style="background:${CAT_GRAD[g.category]||CAT_GRAD.Sandbox}"><span class="thumb-art">${CAT_ICON[g.category]||"🎮"}</span></div>`;
}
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
    /* your records leaderboard: every game you have a record in,
       ranked by wins then best coins — works for any number of games */
    const records=allGames()
      .map(g=>({g,b:p.best[g.id]||{}}))
      .filter(r=>(r.b.wins||0)>0||(r.b.coins||0)>0||p.playCounts[r.g.id])
      .sort((a,b)=>((b.b.wins||0)-(a.b.wins||0))||((b.b.coins||0)-(a.b.coins||0)));
    el.innerHTML=tabs+`<h3 class="sec">Top Playing</h3>`+ranked.map((g,i)=>`
      <button class="chart-row" data-game="${g.id}">
        <span class="chart-rank">${i+1}</span>${thumbHTML(g)}
        <span class="grow"><span class="tile-title" style="margin-top:0">${esc(g.name)}</span>
        <span class="tile-meta">${p.playCounts[g.id]?p.playCounts[g.id]+" plays by you":"Not played yet"}</span>
        ${ratingHTML(g)}</span>
      </button>`).join("")+
    `<h3 class="sec">Your Records</h3>`+
    (records.length?records.map((r,i)=>`
      <button class="chart-row" data-game="${r.g.id}">
        <span class="chart-rank">${i+1}</span>${thumbHTML(r.g)}
        <span class="grow"><span class="tile-title" style="margin-top:0">${esc(r.g.name)}</span>
        <span class="tile-meta">${r.b.wins||0} win${(r.b.wins||0)===1?"":"s"} · best ${r.b.coins||0} coins${r.b.bestTimeSec!=null?" · fastest "+r.b.bestTimeSec+"s":""}</span></span>
      </button>`).join("")
      :emptyHTML("No records yet. Play a game and your wins and best coins will rank here."));
  }else{
    const games=allGames();
    const recent=p.recent.map(findGame).filter(Boolean);
    /* Row order keeps Continue Playing and Your Worlds reachable near
       the top instead of buried under every recommended game. */
    el.innerHTML=tabs+dailyCardHTML()+`
    <div class="friends-row">
      <button class="friend-chip" id="addFriendChip">
        <span class="fc-circle add">${icon("users")}</span>
        <span class="fc-name">Add friends</span></button>
      ${p.friends.map(f=>`<button class="friend-chip" data-friend="${esc(f)}">
        ${headshotHTML(f,"fc-circle")}
        ${onlineFriends.has(f.toLowerCase())?'<span class="fc-dot"></span>':""}
        <span class="fc-name">${esc(f)}</span></button>`).join("")}
    </div>
    ${recent.length?`<h3 class="sec"><button class="sec-link" id="continueLink">Continue Playing ${icon("chev")}</button></h3>
    <div class="continue-row">${recent.map(g=>tileHTML(g)).join("")}</div>`:""}
    <h3 class="sec">Recommended For You</h3>
    ${games.length?tileHTML(games[0],"large-tile"):""}
    ${games.length>1?`<div class="grid2">${games.slice(1,3).map(g=>tileHTML(g)).join("")}</div>`:""}
    <h3 class="sec">Your Worlds</h3>
    ${p.worlds.length?`<div class="continue-row">${p.worlds.map(g=>tileHTML(g)).join("")}</div>`
      :`<p class="empty">No worlds yet. Open the menu and tap Create to build your first world.</p>`}
    ${games.length>3?`<h3 class="sec">More To Play</h3>
    <div class="grid2">${games.slice(3).map(g=>tileHTML(g)).join("")}</div>`:""}`;
    bindHeadshots(el);bindDaily(el,renderHome);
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
  const p=P(),fav=p.favorites.includes(g.id),rating=p.ratings[g.id]||0,liked=!!p.likes[g.id];
  const best=p.best[g.id]||{};
  const rooms=p.knownRooms.filter(r=>r.gameId===g.id);
  const gameBadges=(window.NEXA_BADGES||[]).filter(b=>
    b.condition.gameId===g.id||(g.id==="coin-rush"&&b.condition.type==="coinRushGoal")||
    b.condition.type==="wins");
  const maxPlayers=g.project&&g.project.game&&g.project.game.maxPlayers;
  $("#sheetBody").innerHTML=`
    ${((window.NEXA_THUMBS&&window.NEXA_THUMBS[g.id])||g.thumb)?`<div class="thumb sheet-thumb"><img class="thumb-img" src="${esc((window.NEXA_THUMBS&&window.NEXA_THUMBS[g.id])||g.thumb)}" alt="${esc(g.name)} thumbnail"></div>`
      :`<div class="thumb sheet-thumb" style="background:${CAT_GRAD[g.category]||CAT_GRAD.Sandbox}"><span class="thumb-art">${CAT_ICON[g.category]||"🎮"}</span></div>`}
    <h2>${esc(g.name)}</h2>
    <p class="sub">${esc(g.category||gameGenre(g))} · by ${esc(g.creator||p.username)}${g.published?"":" · Draft (only you)"}${p.playCounts[g.id]?" · "+p.playCounts[g.id]+" plays by you":""}</p>
    <div class="chip-row">
      ${g.ageLabel?`<span class="info-chip">${esc(g.ageLabel)}</span>`:""}
      <span class="info-chip">${esc(gameGenre(g))}</span>
      ${maxPlayers?`<span class="info-chip">Up to ${maxPlayers} players</span>`:""}
      ${g.rules&&g.rules.timeLimitSec?`<span class="info-chip">${g.rules.timeLimitSec} seconds</span>`:""}
      ${g.rules&&g.rules.coinGoal?`<span class="info-chip">Goal: ${g.rules.coinGoal} coins</span>`:""}
    </div>
    <div class="sheet-actions">
      <button class="btn-play-big" id="sheetPlay">▶&nbsp; Play</button>
      <button class="like-btn ${liked?"on":""}" id="sheetLike" aria-label="Like">${icon("thumb",liked?"fill":"")}</button>
      <button class="fav-btn ${fav?"on":""}" id="sheetFav" aria-label="Favorite">${icon("heart",fav?"fill":"")}</button>
    </div>
    <p class="tiny">${liked?"You liked this game. ":""}${fav?"Saved in Favorites.":""}</p>
    ${g.objective?`<h3 class="sec" style="margin-left:0">Objective</h3><p class="sub">${esc(g.objective)}</p>`:""}
    ${g.howToPlay&&g.howToPlay.length?`<h3 class="sec" style="margin-left:0">How to play</h3>
      <ul class="howto">${g.howToPlay.map(s=>`<li>${esc(s)}</li>`).join("")}</ul>`:""}
    <h3 class="sec" style="margin-left:0">Rate this game</h3>
    <div class="rate-row" id="rateRow">
      ${[1,2,3,4,5].map(n=>`<button data-rate="${n}" class="${n<=rating?"on":""}" aria-label="${n} stars">★</button>`).join("")}
      <span class="tiny">${rating?"Your rating: "+(rating*20)+"%":"Not rated yet"}</span>
    </div>
    <h3 class="sec" style="margin-left:0">About</h3>
    <p class="sub">${esc(gameDesc(g)||"No description yet.")}</p>
    ${gameBadges.length?`<h3 class="sec" style="margin-left:0">Badges in this game</h3>
      <div class="badge-grid">${gameBadges.map(b=>badgeCardHTML(b,p.badges.includes(b.id))).join("")}</div>`:""}
    <h3 class="sec" style="margin-left:0">Your best</h3>
    ${(best.coins||best.wins||p.playCounts[g.id])?`
      <div class="list-row"><span class="grow"><b>Best coins in one play</b></span><b>${best.coins||0}</b></div>
      <div class="list-row"><span class="grow"><b>Fastest win</b></span><b>${best.bestTimeSec!=null?best.bestTimeSec+"s":"No win yet"}</b></div>
      <div class="list-row"><span class="grow"><b>Wins</b></span><b>${best.wins||0}</b></div>
      <div class="list-row"><span class="grow"><b>Plays by you</b></span><b>${p.playCounts[g.id]||0}</b></div>`
      :`<p class="sub">No record yet on this phone. Play to set your best.</p>`}
    <h3 class="sec" style="margin-left:0">Servers</h3>
    ${rooms.length?rooms.map(r=>`
      <div class="list-row"><span class="icon-tile">${icon("users")}</span>
        <span class="grow"><b>Room ${esc(r.code)}</b><small>${r.created?"Created by you":"Joined by you"} · ${timeAgo(r.ts)} ago</small></span>
        <button class="btn-ghost sm" data-joinroom="${esc(r.code)}">Join</button></div>`).join("")
      :`<p class="sub">No known rooms for this game on this phone yet. Create one and share the code.</p>`}
    <div class="room-row"><button id="sheetCreateRoom" class="btn-ghost">Create Room (get a code)</button></div>
    <div class="room-row">
      <input id="joinCode" placeholder="Room code" maxlength="8" autocomplete="off">
      <button id="sheetJoin" class="btn-ghost">Join with Code</button>
    </div>
    <p class="tiny">Send the room code to a friend. Entering the same code brings them into your world.</p>`;
  $("#sheetWrap").classList.remove("hidden");
  $("#sheetPlay").onclick=()=>startPlay(g,null);
  $("#sheetLike").onclick=()=>{
    if(p.likes[g.id]){delete p.likes[g.id];toast("Like removed");}
    else{p.likes[g.id]=true;toast("You liked "+g.name);}
    save();openSheet(g.id);
  };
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
  $$("#sheetBody [data-joinroom]").forEach(b=>b.onclick=()=>{
    recordKnownRoom(b.dataset.joinroom,g.id,false);bumpStat("roomsJoined");startPlay(g,b.dataset.joinroom);
  });
  $("#sheetCreateRoom").onclick=()=>{
    const code=roomCodeGen();recordKnownRoom(code,g.id,true);startPlay(g,code);
    setTimeout(()=>toast("Room code: "+code+" — send it to a friend"),600);
  };
  $("#sheetJoin").onclick=()=>{
    const code=$("#joinCode").value.trim().toUpperCase();
    if(code.length<4){toast("Room codes are 6 characters — check the code and try again.","error");return;}
    recordKnownRoom(code,g.id,false);bumpStat("roomsJoined");startPlay(g,code);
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
      <div class="drawer-av" style="background:${friendColor(p.username)}">${(p.photoURL||p.avatarThumb)?`<img src="${esc(p.photoURL||p.avatarThumb)}" alt="" style="width:100%;height:100%;object-fit:cover">`:'<div class="css-avatar" id="drawerAvatar"></div>'}</div>
      <div class="grow">
        <div class="drawer-name">${esc(p.username)}</div>
        <div class="drawer-handle">@${esc(p.username.replace(/\s+/g,""))}</div>
      </div>
    </div>
    <div class="drawer-coins"><span class="coin-ico">N</span><span class="grow">${p.coins}</span>
      <button id="drawerEarn">Earn coins</button></div>
    ${item("users","Profile","profile")}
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
  const pages={profile:["Profile",pageProfile],favorites:["Favorites",pageFavorites],continue:["Continue Playing",pageContinue],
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

function pageProfile(body){
  const p=P(),st=p.stats||defaultStats();
  const creations=p.worlds.filter(w=>w.published);
  const totalPlays=Object.values(p.playCounts).reduce((x,y)=>x+y,0);
  const stat=(v,label)=>`<div class="stat-card"><b>${v}</b><small>${label}</small></div>`;
  body.innerHTML=`
    <div class="profile-head">
      <div class="profile-av">${(p.photoURL||p.avatarThumb)
        ?`<img src="${esc(p.photoURL||p.avatarThumb)}" alt="${esc(p.username)}">`
        :'<div class="css-avatar" id="profileAvatar"></div>'}</div>
      <div class="grow">
        <h2>${esc(p.username)}</h2>
        <p class="sub" style="margin:2px 0">@${esc(p.username.replace(/\s+/g,""))}</p>
        <p class="sub" style="margin:0"><span class="coin-ico">N</span> ${p.coins} coins</p>
      </div>
    </div>
    <div class="row2">
      <button class="btn-ghost" id="profileFriends">${p.friends.length} friend${p.friends.length===1?"":"s"}</button>
      <button class="btn-ghost" id="profileCustomize">Customize avatar</button>
    </div>
    <button class="btn-ghost" id="profileShareCard" style="width:100%;margin-top:10px">${icon("share")} Share Profile Card</button>
    <h3 class="sec">Stats</h3>
    <div class="stat-grid">
      ${stat(totalPlays,"Plays")}${stat(st.wins||0,"Wins")}${stat(st.coinsCollected||0,"Coins collected")}
      ${stat(st.gamesPlayed||0,"Games played")}${stat(st.checkpoints||0,"Checkpoints")}${stat(st.trampolines||0,"Trampoline bounces")}
      ${stat(st.flyRings||0,"Fly rings")}${stat(st.worldsPublished||0,"Worlds published")}${stat(p.badges.length+" / "+(window.NEXA_BADGES||[]).length,"Badges")}
    </div>
    <h3 class="sec">Badges</h3>
    <div class="badge-grid">${(window.NEXA_BADGES||[]).map(b=>badgeCardHTML(b,p.badges.includes(b.id))).join("")}</div>
    <h3 class="sec">Creations (${creations.length})</h3>
    ${creations.length?gameListHTML(creations)
      :emptyHTML("No published worlds yet. Build one in Create, publish it, and it will show here.")}
    <button class="btn-primary" id="profileCreate" style="margin-top:16px">Create a World</button>`;
  if($("#profileAvatar"))cssAvatar($("#profileAvatar"),p.avatar);
  $("#profileFriends").onclick=()=>openPage("Friends",pageFriends);
  $("#profileShareCard").onclick=()=>openPage("Profile Card",pageShareCard);
  $("#profileCustomize").onclick=()=>{closeAllPages();meMode="customize";goto("me");};
  $("#profileCreate").onclick=()=>openPage("Create",pageCreate);
  bindTiles(body);
}
/* ---------- profile share card (canvas image, real local stats) ---------- */
function makeProfileCard(){
  return new Promise(resolve=>{
    const p=P(),st=p.stats||defaultStats();
    const dark=p.settings.theme==="dark";
    const c=document.createElement("canvas");c.width=720;c.height=900;
    const g=c.getContext("2d");
    const grad=g.createLinearGradient(0,0,720,900);
    if(dark){grad.addColorStop(0,"#1b1e26");grad.addColorStop(1,"#121212");}
    else{grad.addColorStop(0,"#eef2ff");grad.addColorStop(1,"#ffffff");}
    g.fillStyle=grad;g.fillRect(0,0,720,900);
    /* soft colour blobs in the avatar's own colours */
    const blob=(x,y,r,col)=>{g.globalAlpha=.28;g.fillStyle=col;
      g.beginPath();g.arc(x,y,r,0,7);g.fill();g.globalAlpha=1;};
    blob(90,110,190,p.avatar.shirt);blob(660,240,170,p.avatar.pants);
    blob(610,820,200,"#7c3aed");blob(70,760,150,"#06b6d4");
    const ink=dark?"#ffffff":"#191b1e",muted=dark?"#b8bcc2":"#60646c";
    g.textAlign="center";
    g.fillStyle=ink;g.font="900 44px system-ui,sans-serif";
    g.fillText("NexaPlay",360,84);
    const finish=()=>{
      g.fillStyle=ink;g.font="900 58px system-ui,sans-serif";
      g.fillText(p.username.slice(0,20),360,478);
      g.fillStyle=muted;g.font="600 32px system-ui,sans-serif";
      g.fillText("@"+p.username.replace(/\s+/g,""),360,526);
      const totalPlays=Object.values(p.playCounts).reduce((x,y)=>x+y,0);
      const stats=[[p.coins,"Coins"],[st.wins||0,"Wins"],
        [p.badges.length+" / "+(window.NEXA_BADGES||[]).length,"Badges"],
        [totalPlays,"Plays"],[p.worlds.filter(w=>w.published).length,"Worlds"],
        [p.friends.length,"Friends"]];
      stats.forEach(([v,label],i)=>{
        const x=80+(i%3)*200,y=576+Math.floor(i/3)*128;
        g.fillStyle=dark?"rgba(255,255,255,.08)":"rgba(25,27,30,.06)";
        g.beginPath();g.roundRect(x,y,180,104,20);g.fill();
        g.fillStyle=ink;g.font="900 40px system-ui,sans-serif";
        g.fillText(String(v),x+90,y+52);
        g.fillStyle=muted;g.font="600 24px system-ui,sans-serif";
        g.fillText(label,x+90,y+86);
      });
      g.fillStyle=muted;g.font="600 26px system-ui,sans-serif";
      g.fillText("Build your world. Play with friends.",360,862);
      resolve(c.toDataURL("image/png"));
    };
    const drawFallback=()=>{
      g.fillStyle=friendColor(p.username);
      g.beginPath();g.arc(360,290,118,0,7);g.fill();
      g.fillStyle="#fff";g.font="900 110px system-ui,sans-serif";
      g.fillText((p.username[0]||"P").toUpperCase(),360,332);
      finish();
    };
    const src=p.avatarThumb||p.photoURL;
    if(src){
      const img=new Image();
      img.onload=()=>{
        g.save();g.beginPath();g.arc(360,290,118,0,7);g.clip();
        g.drawImage(img,242,172,236,236);g.restore();
        g.strokeStyle=dark?"#2c2f33":"#ffffff";g.lineWidth=8;
        g.beginPath();g.arc(360,290,118,0,7);g.stroke();
        finish();
      };
      img.onerror=drawFallback;
      img.src=src;
    }else drawFallback();
  });
}
function pageShareCard(body){
  body.innerHTML=`
    <div class="skeleton-card" id="cardSkeleton">
      <div class="skeleton sk-circle"></div>
      <div class="skeleton sk-line" style="width:55%"></div>
      <div class="skeleton sk-line" style="width:38%"></div>
      <div class="skeleton sk-grid"></div>
    </div>
    <p class="tiny" style="text-align:center;margin-top:12px">Making your card…</p>`;
  makeProfileCard().then(dataUrl=>{
    if(!document.body.contains(body))return;
    body.innerHTML=`
      <img src="${dataUrl}" alt="Your NexaPlay profile card"
        style="width:100%;border-radius:18px;display:block;border:1px solid var(--border)">
      <div class="row2">
        <button class="btn-ghost" id="cardDownload">Download</button>
        <button class="btn-primary" id="cardShare">Share</button>
      </div>
      <p class="tiny" style="margin-top:12px">The card shows your real coins, wins, badges and worlds from this phone.</p>`;
    const download=()=>{
      const a=document.createElement("a");
      a.href=dataUrl;a.download="nexaplay-profile.png";a.click();
      toast("Profile card downloaded");
    };
    $("#cardDownload").onclick=download;
    $("#cardShare").onclick=async()=>{
      try{
        const blob=await(await fetch(dataUrl)).blob();
        const file=new File([blob],"nexaplay-profile.png",{type:"image/png"});
        if(navigator.canShare&&navigator.canShare({files:[file]})){
          await navigator.share({files:[file],title:"My NexaPlay profile"});
          return;
        }
      }catch(e){if(e&&e.name==="AbortError")return;}
      download();
    };
  }).catch(()=>{body.innerHTML=emptyHTML("The card could not be made on this phone.");});
}
function pageSearch(body){
  let cat="All";
  const p=P();
  body.innerHTML=`
    <div class="search-wrap">${icon("search")}<input id="searchBox" placeholder="Search games and people" autocomplete="off"></div>
    <div class="chips" id="searchChips"></div>
    <div id="searchResults"></div>`;
  const draw=()=>{
    const cats=[...new Set([...CATS,...allGames().map(g=>g.category||gameGenre(g))])];
    $("#searchChips").innerHTML=["All",...cats].map(c=>
      `<button class="chip ${c===cat?"active":""}" data-cat="${c}">${c}</button>`).join("");
    $$("#searchChips .chip").forEach(ch=>ch.onclick=()=>{cat=ch.dataset.cat;draw();});
    const q=$("#searchBox").value.trim().toLowerCase();
    const list=allGames().filter(g=>(cat==="All"||g.category===cat||gameGenre(g)===cat)&&
      (!q||g.name.toLowerCase().includes(q)||gameDesc(g).toLowerCase().includes(q)||
       (g.objective||"").toLowerCase().includes(q)));
    const friends=q?p.friends.filter(f=>f.toLowerCase().includes(q)):[];
    const comms=q?p.communities.filter(c=>c.name.toLowerCase().includes(q)):[];
    const profiles=q?S.profiles.filter(x=>x.id!==p.id&&x.username.toLowerCase().includes(q)):[];
    let html="";
    if(q&&(friends.length||comms.length||profiles.length)){
      html+=`<h3 class="sec">People and communities</h3>`;
      html+=friends.map(f=>`
        <button class="list-row" data-search-friend="${esc(f)}">
          <span class="row-av" style="background:${friendColor(f)}">${esc(f[0].toUpperCase())}
            ${onlineFriends.has(f.toLowerCase())?'<span class="fc-dot"></span>':""}</span>
          <span class="grow"><b>${esc(f)}</b><small>Friend · ${onlineFriends.has(f.toLowerCase())?"Online":"Offline"}</small></span>
        </button>`).join("");
      html+=comms.map(c=>`
        <button class="list-row" data-search-community="${c.id}">
          <span class="icon-tile">${icon("users")}</span>
          <span class="grow"><b>${esc(c.name)}</b><small>Community · ${c.members.length} member${c.members.length===1?"":"s"}</small></span>
        </button>`).join("");
      html+=profiles.map(x=>`
        <div class="list-row">
          <span class="row-av" style="background:${friendColor(x.username)}">${esc(x.username[0].toUpperCase())}</span>
          <span class="grow"><b>${esc(x.username)}</b><small>Account on this phone · ${x.worlds.filter(w=>w.published).length} published worlds</small></span>
          <button class="btn-ghost sm" data-search-switch="${x.id}">Switch</button>
        </div>`).join("");
    }
    html+=`<h3 class="sec">Games</h3>`;
    html+=list.length?gameListHTML(list)
      :emptyHTML("No games found. Try another name, or build your own world in Create.");
    if(q&&!list.length&&!friends.length&&!comms.length&&!profiles.length)
      html=emptyHTML("Nothing found for that search. Check the spelling, or add a friend from the menu.");
    $("#searchResults").innerHTML=html;
    bindTiles($("#searchResults"));
    $$("#searchResults [data-search-friend]").forEach(b=>b.onclick=()=>openThread(b.dataset.searchFriend));
    $$("#searchResults [data-search-community]").forEach(b=>b.onclick=()=>{
      const c=p.communities.find(x=>x.id===b.dataset.searchCommunity);
      if(c)openPage(c.name,bd=>pageCommunity(bd,c));
    });
    $$("#searchResults [data-search-switch]").forEach(b=>b.onclick=()=>switchTo(b.dataset.searchSwitch));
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
    ${dailyCardHTML()}
    <h3 class="sec">Ways to earn</h3>
    <div class="list-row"><span class="icon-tile">${icon("play")}</span>
      <span class="grow"><b>Collect coins in worlds</b><small>Every coin you pick up while playing adds 1 coin to your balance.</small></span></div>
    <div class="list-row"><span class="icon-tile">${icon("hammer")}</span>
      <span class="grow"><b>Build your own world</b><small>Add coins in Studio, publish your world, and collect them while playing.</small></span></div>
    <p class="tiny" style="margin-top:16px">Coins are in-game only. They are not real money and cannot be bought.</p>
    <button class="btn-primary" id="earnPlay" style="margin-top:14px">Play ${esc((builtinGames()[0]||TEST_WORLD).name)}</button>`;
  bindDaily(body,()=>pageEarn(body));
  $("#earnPlay").onclick=()=>startPlay(builtinGames()[0]||TEST_WORLD,null);
}
function pageInventory(body){
  const p=P();
  const owned=ITEMS.filter(i=>p.inventory.includes(i.id));
  const myEmotes=EMOTES.filter(e=>p.ownedEmotes.includes(e.name));
  body.innerHTML=(owned.length?`<div class="market-grid" style="padding:14px 0">${owned.map(i=>itemCardHTML(i)).join("")}</div>`
    :emptyHTML("Your inventory is empty."))+
    `<h3 class="sec">Your emotes (${myEmotes.length} / ${EMOTES.length})</h3>
     <div class="market-grid" style="padding-top:0">${myEmotes.map(e=>emoteCardHTML(e)).join("")}</div>
     <p class="tiny">Locked emotes are in Me → Customize. Tap an owned emote there to play it.</p>`;
  bindItemCards(body,()=>pageInventory(body));
  bindEmoteCards(body,()=>pageInventory(body));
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
    <div class="setting"><span>Sound effects</span>
      <button id="soundBtn" class="btn-ghost sm">${p.settings.sound?"On":"Off"}</button></div>
    <div class="setting"><span>Vibration</span>
      <button id="vibrationBtn" class="btn-ghost sm">${p.settings.vibration?"On":"Off"}</button></div>
    <div class="setting"><span>Camera speed<br><span class="tiny" id="camSensVal">${Math.round((p.settings.camSens||1)*100)}%</span></span>
      <input type="range" id="camSens" min="0.5" max="1.8" step="0.1" value="${p.settings.camSens||1}" style="width:130px"></div>
    <div class="setting"><span>Joystick side</span>
      <div class="pill-toggle" style="margin:0">
        <button id="joyLeft" class="${p.settings.joySide!=="right"?"active":""}">Left</button>
        <button id="joyRight" class="${p.settings.joySide==="right"?"active":""}">Right</button>
      </div></div>
    <div class="setting"><span>Daily reward<br><span class="tiny">${dailyState().claimed?"Claimed today · "+dailyState().streak+" day streak":DAILY_COINS+" coins ready to claim"}</span></span>
      ${dailyState().claimed?"":'<button id="settingsDaily" class="btn-ghost sm">Claim</button>'}</div>
    <div class="setting"><span>Username</span>
      <button id="editNameBtn" class="btn-ghost sm">${esc(p.username)}</button></div>
    <div class="setting"><span>Cloud save<br><span class="tiny" id="cloudStatus">${esc(cloudStatusText())}</span></span>
      ${p.googleUid?'<button id="cloudSaveBtn" class="btn-ghost sm">Save now</button>':""}</div>
    <div class="setting"><span>${p.googleUid?"Google account":"Guest account"}<br><span class="tiny">${esc(p.email||"Saved on this phone")}</span></span>
      <button id="signOutBtn" class="btn-ghost sm">Sign out</button></div>
    <div class="setting"><span>Reset all data</span>
      <button id="resetBtn" class="btn-danger sm">Reset</button></div>
    <p class="tiny" style="margin-top:16px">NexaPlay v5 · Coins are in-game only, not real money.</p>`;
  const setTheme=t=>{p.settings.theme=t;save();applyTheme();pageSettings(body);renderTopbar();};
  $("#themeWhite").onclick=()=>setTheme("light");
  $("#themeDark").onclick=()=>setTheme("dark");
  $("#qualitySel").onchange=e=>{p.settings.quality=e.target.value;save();toast("Graphics: "+e.target.value);};
  $("#soundBtn").onclick=()=>{p.settings.sound=!p.settings.sound;save();pageSettings(body);if(p.settings.sound)sfx("buy");};
  $("#vibrationBtn").onclick=()=>{p.settings.vibration=!p.settings.vibration;save();pageSettings(body);if(p.settings.vibration)buzz(40);};
  $("#camSens").oninput=e=>{p.settings.camSens=parseFloat(e.target.value)||1;
    $("#camSensVal").textContent=Math.round(p.settings.camSens*100)+"%";save();};
  $("#joyLeft").onclick=()=>{p.settings.joySide="left";save();applyTheme();pageSettings(body);};
  $("#joyRight").onclick=()=>{p.settings.joySide="right";save();applyTheme();pageSettings(body);};
  const sdb=$("#settingsDaily");
  if(sdb)sdb.onclick=()=>{claimDaily();pageSettings(body);};
  $("#editNameBtn").onclick=()=>{
    const n=prompt("Enter a new username:",p.username);
    if(n&&n.trim()){p.username=n.trim().slice(0,20);save();pageSettings(body);renderAll();toast("Name changed to "+p.username);}
  };
  const sob=$("#signOutBtn");
  if(sob)sob.onclick=()=>{
    if(p.googleUid)signOutGoogle();
    else{closeAllPages();$("#app").classList.add("hidden");showSetup();toast("Signed out. Your guest profile is saved on this phone.");}
  };
  const csb=$("#cloudSaveBtn");
  if(csb)csb.onclick=async()=>{
    csb.disabled=true;csb.textContent="Saving…";
    const ok=await cloudSave(true);
    const el=$("#cloudStatus");if(el)el.textContent=cloudStatusText();
    csb.disabled=false;csb.textContent="Save now";
    if(ok)toast("Saved to cloud");
  };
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
    if(w.published){notify("Your world \""+w.name+"\" is now published.");bumpStat("worldsPublished");}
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
    }catch(e){toast("That sign-in code is not valid. Copy the whole code and try again.","error");}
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
    <div class="friend-add">
      <input id="communityJoinName" placeholder="Join by exact community name" maxlength="30" autocomplete="off">
      <button id="communityJoin" class="btn-ghost sm">Join</button>
    </div>
    <p class="tiny">Joining by name works for communities created by another account on this phone.</p>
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
  $("#communityJoin").onclick=()=>{
    const name=$("#communityJoinName").value.trim();
    if(!name){toast("Enter the community name");return;}
    if(p.communities.some(c=>c.name.toLowerCase()===name.toLowerCase())){
      toast("You are already in that community");return;
    }
    let found=null;
    for(const other of S.profiles){
      if(other.id===p.id)continue;
      found=(other.communities||[]).find(c=>c.name.toLowerCase()===name.toLowerCase());
      if(found)break;
    }
    if(!found){toast("No community with that name on this phone");return;}
    if(!found.members.some(m=>m.toLowerCase()===p.username.toLowerCase()))found.members.push(p.username);
    p.communities.unshift(JSON.parse(JSON.stringify(found)));
    save();notify("You joined the community \""+found.name+"\".");
    toast("Joined "+found.name);$("#communityJoinName").value="";draw();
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
  img.onerror=()=>toast("That image could not be opened. Try a different photo.","error");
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
/* like only (double-tap never unlikes); the heart button toggles */
function likeMoment(m,onlyLike){
  const p=P();if(!m)return;
  if(onlyLike&&m.liked)return;
  m.liked=!m.liked;m.likes+=m.liked?1:-1;save();
  if(m.liked){sfx("like");buzz(20);
    notify("You liked your Moment"+(m.caption?": \""+m.caption.slice(0,60)+"\"":"")+".");}
}
async function shareMoment(m){
  const text=(m.caption||"My NexaPlay Moment")+" — "+location.href;
  if(navigator.share){try{await navigator.share({title:"NexaPlay Moment",text});}catch(e){}}
  else{try{await navigator.clipboard.writeText(text);toast("Moment link copied");}
    catch(e){toast("Sharing is not available here","error");}}
}
let mvId=null;
function openMomentViewer(id){
  mvId=id;refreshMomentViewer();
  $("#momentViewer").classList.remove("hidden");
}
function closeMomentViewer(){mvId=null;$("#momentViewer").classList.add("hidden");}
function refreshMomentViewer(){
  const p=P();if(!p||!mvId)return;
  const m=p.moments.find(x=>x.id===mvId);
  if(!m){closeMomentViewer();return;}
  $("#mvImg").src=m.img;
  $("#mvCaption").textContent=m.caption||"";
  $("#mvMeta").textContent=p.username+" · "+timeAgo(m.ts)+" ago · "+
    m.likes+" reaction"+(m.likes===1?"":"s")+" · "+m.comments.length+" comment"+(m.comments.length===1?"":"s");
  $("#mvLikes").textContent=m.likes;
  $("#mvLike").classList.toggle("liked",!!m.liked);
  const world=m.worldId?findGame(m.worldId):null;
  const playBtn=$("#mvPlay");
  playBtn.classList.toggle("hidden",!world);
  playBtn.textContent=world?"Play "+world.name:"Play";
}
function heartBurst(host){
  const h=document.createElement("div");h.className="heart-burst";h.textContent="♥";
  host.appendChild(h);setTimeout(()=>h.remove(),750);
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
    return `<article class="moment img-loading" data-moment="${m.id}">
      <img class="moment-img" src="${m.img}" alt="Moment by ${esc(p.username)}">
      <p class="moment-hint">Tap to view · double-tap to like</p>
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
  el.querySelectorAll(".moment").forEach(article=>{
    const img=article.querySelector(".moment-img");
    if(img.complete)article.classList.remove("img-loading");
    else img.onload=()=>article.classList.remove("img-loading");
    let tapTimer=null;
    article.addEventListener("click",e=>{
      if(e.target.closest("button,input,.moment-comments,.moment-world"))return;
      const m=p.moments.find(x=>x.id===article.dataset.moment);if(!m)return;
      if(tapTimer){ /* second tap: like, do not open */
        clearTimeout(tapTimer);tapTimer=null;
        heartBurst(article);likeMoment(m,true);renderMoments();
      }else{
        tapTimer=setTimeout(()=>{tapTimer=null;openMomentViewer(m.id);},280);
      }
    });
  });
  el.querySelectorAll("[data-like]").forEach(b=>b.onclick=()=>{
    const m=p.moments.find(x=>x.id===b.dataset.like);if(!m)return;
    likeMoment(m,false);renderMoments();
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
  el.querySelectorAll("[data-share]").forEach(b=>b.onclick=()=>{
    const m=p.moments.find(x=>x.id===b.dataset.share);if(m)shareMoment(m);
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
const typingFrom=new Map(); /* friend name -> expiry timestamp */
function isTyping(friend){return (typingFrom.get(friend)||0)>Date.now();}
function threadStatusText(friend){
  if(isTyping(friend))return friend+" is typing…";
  return onlineFriends.has(friend.toLowerCase())?"Online"
    :"Offline — messages send when you are both online";
}
function refreshThreadStatus(){
  const ts=$("#threadStatus");
  if(ts&&openThreadFriend)ts.textContent=threadStatusText(openThreadFriend);
}
function dmTopic(a,b){return "nexaplay/dm/"+[a.toLowerCase(),b.toLowerCase()].sort().join("__");}
function subscribeDM(friend){if(dmMQTT)dmMQTT.subscribe(dmTopic(P().username,friend));}
function startDM(){
  const p=P();if(!p)return;
  dmMQTT=new MQTT((t,payload)=>{
    let d;try{d=JSON.parse(payload);}catch(e){return;}
    if(!d||!d.from||d.from.toLowerCase()===p.username.toLowerCase())return;
    const key=d.from;
    if(d.kind==="typing"){
      if(!p.friends.some(f=>f.toLowerCase()===key.toLowerCase()))return;
      typingFrom.set(key,Date.now()+3500);
      refreshThreadStatus();
      if(curScreen==="chat"&&$("#pageWrap").classList.contains("hidden"))renderChat();
      setTimeout(()=>{refreshThreadStatus();
        if(curScreen==="chat"&&$("#pageWrap").classList.contains("hidden"))renderChat();},3600);
      return;
    }
    typingFrom.delete(key);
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
    if(ok){
      p.friends.forEach(f=>dmMQTT.subscribe(dmTopic(p.username,f)));
      resendUnsent();
    }
  });
  dmMQTT.connect(null);
}
/* Messages written while offline stay "Saved on phone". When the chat
   connection comes back they are really sent and the tick updates.
   The other phone ignores duplicates by message id. */
function resendUnsent(){
  const p=P();if(!p||!dmMQTT||!dmMQTT.alive)return;
  let changed=false;
  for(const friend of Object.keys(p.chats)){
    for(const m of p.chats[friend]){
      if(m.from==="me"&&m.state==="saved"){
        const sent=dmMQTT.publish(dmTopic(p.username,friend),
          JSON.stringify({kind:"msg",id:m.id,from:p.username,text:m.text,ts:m.ts}));
        if(sent){m.state="sent";changed=true;}
      }
    }
  }
  if(changed){save();refreshThread();}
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
            <small>${isTyping(f)?'<span class="typing-text">typing…</span>'
              :last?esc(last.text)+" · "+timeAgo(last.ts):"Start chatting"}</small></span>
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
      <p class="tiny" id="threadStatus">${esc(threadStatusText(friend))}</p>
      <div class="thread" id="threadList"></div>
      <p class="tiny">✓ Sent = sent online. Your friend sees it while they are online in NexaPlay.</p>
      <div class="thread-bar">
        <input id="threadInput" placeholder="Message ${esc(friend)}" maxlength="500" autocomplete="off">
        <button id="threadSend">Send</button>
      </div>`;
    refreshThread();
    const send=()=>{
      const input=$("#threadInput"),text=input.value.trim();
      if(!text)return;
      const msg={id:uid(),from:"me",text,ts:Date.now(),state:"saved"};
      if(!p.chats[friend])p.chats[friend]=[];
      p.chats[friend].push(msg);input.value="";
      const sent=dmMQTT&&dmMQTT.publish(dmTopic(p.username,friend),
        JSON.stringify({kind:"msg",id:msg.id,from:p.username,text,ts:msg.ts}));
      msg.state=sent?"sent":"saved";
      save();refreshThread();
      if(!sent)toast("You are offline — message saved on this phone, it will send when you are back online","error");
    };
    $("#threadSend").onclick=send;
    let lastTyping=0;
    $("#threadInput").addEventListener("input",()=>{
      const now=Date.now();
      if(now-lastTyping<2000)return;
      lastTyping=now;
      if(dmMQTT&&dmMQTT.alive)dmMQTT.publish(dmTopic(p.username,friend),
        JSON.stringify({kind:"typing",from:p.username,ts:now}));
    });
    $("#threadInput").addEventListener("keydown",e=>{if(e.key==="Enter")send();});
  });
}
function refreshThread(){
  const list=$("#threadList");if(!list||!openThreadFriend)return;
  const msgs=P().chats[openThreadFriend]||[];
  list.innerHTML=msgs.length?msgs.map(m=>`
    <div class="bubble ${m.from}">${esc(m.text)}<small>${timeAgo(m.ts)}${
      m.from==="me"&&m.state==="sent"?' · <span class="tick sent">✓ Sent</span>'
      :m.from==="me"&&m.state==="saved"?' · <span class="tick saved">◷ Saved on phone</span>'
      :""}</small></div>`).join("")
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
        p.partyCode=code;save();startPartyPresence(code);bumpStat("roomsJoined");draw();
        toast("Joined party "+code);
      };
    }
  };
  if(p.partyCode&&!partyMQTT)startPartyPresence(p.partyCode);
  draw();
}

/* ---------- Me: marketplace + customize ---------- */
let meMode="customize", meTab="All", marketQuery="";
const ME_TABS=["All","Avatars","Backgrounds","Body","Clothing","Accessories","Emotes"];
function itemEquipped(item){
  const a=P().avatar;
  if(item.type==="preset")return a.shirt===item.value.shirt&&a.hat===item.value.hat&&a.face===item.value.face;
  return a[item.type]===item.value;
}
function patternPreviewCSS(kind,base){
  if(kind==="stripes")return `background:repeating-linear-gradient(0deg,${base} 0 9px,#ffffff 9px 14px)`;
  if(kind==="checker")return `background:repeating-conic-gradient(${base} 0% 25%,#ffffff 0% 50%) 0 0/22px 22px`;
  if(kind==="dots")return `background:radial-gradient(circle at 30% 30%,#ffffff 0 5px,transparent 6px) 0 0/22px 22px,${base}`;
  return `background:${base}`;
}
function itemCardHTML(item){
  const p=P(),owned=p.inventory.includes(item.id),eq=itemEquipped(item);
  if(UNSUPPORTED_IDS.has(item.id))
    return `<button class="item-card unsupported" disabled>
    <span class="item-thumb"><span>${item.icon||"🎁"}</span></span>
    <b>${esc(item.name)}</b>
    <small>Not for this character</small>
  </button>`;
  let visual;
  if(["shirtPattern","pantsPattern","shoesPattern"].includes(item.type)){
    const base=item.type==="shirtPattern"?p.avatar.shirt
      :item.type==="pantsPattern"?p.avatar.pants:p.avatar.shoes;
    visual=`<span class="item-swatch" style="${patternPreviewCSS(item.value,base)}"></span>`;
  }else if(["skin","shirt","pants","hairColor","jacket","shoes"].includes(item.type)&&item.value!=="none")
    visual=`<span class="item-swatch" style="background:${item.value}"></span>`;
  else visual=`<span>${item.icon||"🎁"}</span>`;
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
  if(item.type==="preset")
    Object.assign(p.avatar,{accessory:"none",shirtPattern:"none",pantsPattern:"none",shoesPattern:"none"},item.value);
  else p.avatar[item.type]=item.value;
  save();
}
/* ---------- emotes shop ---------- */
function emoteOwned(e){return P().ownedEmotes.includes(e.name);}
function emoteCardHTML(e){
  const owned=emoteOwned(e);
  return `<button class="item-card ${owned?"":"locked-emote"}" data-emote-card="${esc(e.name)}">
    <span class="item-thumb"><span>${e.icon}</span>${owned?"":'<span class="lock-tag">🔒</span>'}</span>
    <b>${esc(e.name)} Emote</b>
    <small>${owned?'<span class="owned-tag">Owned — tap to play</span>'
      :`<span class="coin-ico">N</span>${e.price}`}</small>
  </button>`;
}
function buyEmote(e){
  const p=P();
  if(emoteOwned(e))return true;
  if(p.coins<e.price){
    toast("You need "+(e.price-p.coins)+" more coins for the "+e.name+" emote","error");
    return false;
  }
  p.coins-=e.price;p.ownedEmotes.push(e.name);
  notify("You bought the "+e.name+" emote for "+e.price+" coins.");
  save();renderTopbar();sfx("buy");buzz(30);
  toast(e.name+" emote bought");
  return true;
}
function playEmoteByName(name){
  if(avRoot&&playAvatarEmote(avRoot,name)){beep(700,.07);return true;}
  toast("Character is still loading");
  return false;
}
function bindEmoteCards(root,after){
  root.querySelectorAll("[data-emote-card]").forEach(b=>b.onclick=()=>{
    const e=EMOTES.find(x=>x.name===b.dataset.emoteCard);if(!e)return;
    const wasOwned=emoteOwned(e);
    if(!wasOwned&&!buyEmote(e))return;
    if(after)after();
    if(meMode==="customize"&&curScreen==="me")playEmoteByName(e.name);
    else if(wasOwned)toast(e.name+" emote owned — play it in Me → Customize");
  });
}
/* ---------- outfit slots ---------- */
function outfitSlotsHTML(){
  const p=P();
  return `<div class="outfit-row">${p.outfits.map((slot,i)=>`
    <div class="outfit-slot ${slot?"filled":""}">
      <b>Outfit ${i+1}</b>
      <small>${slot?"Saved "+timeAgo(slot.savedAt)+" ago":"Empty slot"}</small>
      <div class="outfit-btns">
        ${slot?`<button data-outfit-load="${i}">Wear</button>
                <button data-outfit-del="${i}">Delete</button>`:""}
        <button data-outfit-save="${i}">${slot?"Replace":"Save look"}</button>
      </div>
    </div>`).join("")}</div>`;
}
function bindOutfits(root){
  const p=P();
  root.querySelectorAll("[data-outfit-save]").forEach(b=>b.onclick=()=>{
    const i=+b.dataset.outfitSave;
    p.outfits[i]={avatar:{...p.avatar},savedAt:Date.now()};
    save();sfx("click");toast("Outfit "+(i+1)+" saved");renderMe();loadAvatarScene();
  });
  root.querySelectorAll("[data-outfit-load]").forEach(b=>b.onclick=()=>{
    const i=+b.dataset.outfitLoad,slot=p.outfits[i];if(!slot)return;
    p.avatar=Object.assign({},p.avatar,JSON.parse(JSON.stringify(slot.avatar)));
    save();sfx("buy");toast("Outfit "+(i+1)+" on");
    renderMe();loadAvatarScene();
    if(avScene){rebuildAvatarPreview();setTimeout(captureAvatarThumb,350);}
    renderNav();
  });
  root.querySelectorAll("[data-outfit-del]").forEach(b=>b.onclick=()=>{
    const i=+b.dataset.outfitDel;
    p.outfits[i]=null;save();toast("Outfit "+(i+1)+" deleted");
    renderMe();loadAvatarScene();
  });
}
function buyOrEquip(item,after){
  const p=P();
  if(p.inventory.includes(item.id)){
    equipItem(item);toast(item.name+" equipped");
  }else{
    if(p.coins<item.price){
      toast("You need "+(item.price-p.coins)+" more coins for "+item.name,"error");
      return;
    }
    p.coins-=item.price;p.inventory.push(item.id);equipItem(item);
    notify("You bought "+item.name+" for "+item.price+" coins.");
    toast(item.name+" bought and equipped");
    sfx("buy");buzz(30);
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
    const emoteList=EMOTES.filter(e=>!marketQuery||(e.name+" emote").toLowerCase().includes(marketQuery));
    el.innerHTML=`
      <div class="search-wrap" style="margin:8px 16px 0">${icon("search")}
        <input id="marketSearch" placeholder="Search items" value="${esc(marketQuery)}" autocomplete="off"></div>
      <div class="me-profile-line" style="padding-bottom:0">
        <span class="coin-ico">N</span><b>${p.coins} coins</b>
        <span class="tiny">Earn more by collecting coins in worlds.</span>
      </div>
      ${list.length||emoteList.length?`<div class="market-grid">${list.map(i=>itemCardHTML(i)).join("")}${emoteList.map(e=>emoteCardHTML(e)).join("")}</div>`
        :emptyHTML("No items match that search.")}`;
    $("#marketSearch").addEventListener("input",e=>{
      marketQuery=e.target.value.trim().toLowerCase();
      const pos=e.target.selectionStart;renderMe();
      const i=$("#marketSearch");i.focus();i.setSelectionRange(pos,pos);
    });
    bindItemCards(el,renderMe);
    bindEmoteCards(el,renderMe);
    return;
  }
  const items=ITEMS.filter(i=>meTab==="All"||i.tab===meTab);
  /* keep the same canvas node across customize re-renders so the 3D
     engine and character are not rebuilt on every tap */
  const oldCanvas=el.querySelector("#avatarCanvas");
  el.innerHTML=`
    <div class="me-stage">
      <canvas id="avatarCanvas"></canvas>
      <div id="meLoading" class="stage-loading"><span class="spinner"></span>Loading character…</div>
      <button class="share-moments" id="shareMomentBtn">${icon("camera")} Share to Moments</button>
    </div>
    <div class="me-sheet">
      <div class="emote-row" id="emoteRow">
        ${EMOTES.map(e=>emoteOwned(e)
          ?`<button class="emote-btn" data-emote="${e.name}">${e.icon} ${e.name}</button>`
          :`<button class="emote-btn locked" data-emote-buy="${e.name}">🔒 ${e.name} · ${e.price}</button>`).join("")}
      </div>
      ${outfitSlotsHTML()}
      <div class="me-tabs">
        ${ME_TABS.map(t=>`<button data-metab="${t}" class="${meTab===t?"active":""}">${t}</button>`).join("")}
      </div>
      <div class="item-row" id="meItems">${meTab==="Emotes"
        ?EMOTES.map(e=>emoteCardHTML(e)).join("")
        :items.map(i=>itemCardHTML(i)).join("")}</div>
      <div class="me-profile-line">
        <span class="row-av" style="background:${friendColor(p.username)}">${esc(p.username[0].toUpperCase())}</span>
        <span class="grow"><b>${esc(p.username)}</b><br>
          <span class="tiny">@${esc(p.username.replace(/\s+/g,""))} · ${p.coins} coins · ${p.worlds.length} worlds</span></span>
        <button class="btn-ghost sm" id="meProfile">Profile</button>
        <button class="btn-ghost sm" id="meSettings">Settings</button>
      </div>
    </div>`;
  if(oldCanvas){const nc=$("#avatarCanvas");if(nc&&nc!==oldCanvas)nc.replaceWith(oldCanvas);}
  el.querySelectorAll("[data-metab]").forEach(b=>b.onclick=()=>{meTab=b.dataset.metab;renderMe();
    loadAvatarScene();});
  bindItemCards(el,()=>{renderMe();loadAvatarScene();});
  bindEmoteCards(el,()=>{renderMe();loadAvatarScene();});
  bindOutfits(el);
  el.querySelectorAll("[data-emote]").forEach(b=>b.onclick=()=>playEmoteByName(b.dataset.emote));
  el.querySelectorAll("[data-emote-buy]").forEach(b=>b.onclick=()=>{
    const e=EMOTES.find(x=>x.name===b.dataset.emoteBuy);if(!e)return;
    if(buyEmote(e)){renderMe();loadAvatarScene();
      setTimeout(()=>playEmoteByName(e.name),250);}
  });
  $("#meSettings").onclick=()=>openPage("Settings",pageSettings);
  $("#meProfile").onclick=()=>openPage("Profile",pageProfile);
  loadAvatarScene();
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
    const size=Math.min(w,h)*.44; /* square crop on head + shoulders */
    const g=c.getContext("2d");
    g.drawImage(canvas,(w-size)/2,h*.03,size,size,0,0,112,112);
    /* never save a blank/background-only capture as the headshot */
    const px=g.getImageData(0,0,112,112).data;let lo=255,hi=0;
    for(let i=0;i<px.length;i+=16*4){
      const lum=px[i]*.3+px[i+1]*.59+px[i+2]*.11;
      if(lum<lo)lo=lum;if(lum>hi)hi=lum;}
    if(hi-lo<18)return;
    P().avatarThumb=c.toDataURL("image/jpeg",.8);save();renderNav();
  }catch(e){}
}
/* avatar editor scene with backgrounds */
let avEngine=null,avScene=null,avRoot=null,avYaw=0,avBgNodes=[];
function buildBackground(scene,id){
  avBgNodes.forEach(n=>n.dispose());avBgNodes=[];
  const add=m=>{avBgNodes.push(m);return m;};
  const palettes={
    city:{sky:[.87,.90,.95],ground:"#d6dae1",blocks:["#c3c9d4","#b4bcc9","#a9b2c1","#ccd2dc"]},
    studio:{sky:[.96,.96,.97],ground:"#ececee",blocks:["#e2e3e7","#d8dade"]},
    sunset:{sky:[.98,.72,.5],ground:"#8a5a44",blocks:["#6b4232","#7d4c38","#5c382a"]},
    forest:{sky:[.72,.88,.78],ground:"#4d7c4f",blocks:["#2f5d34","#3a6e40","#27512c"]},
    space:{sky:[.05,.06,.14],ground:"#232742",blocks:["#2c3152","#363c66","#1d2138"]},
    beach:{sky:[.62,.85,.96],ground:"#f2ddae",blocks:["#38bdf8","#f7e7bd","#2ea8d8","#f2ddae"]},
    snow:{sky:[.88,.92,.97],ground:"#f4f7fa",blocks:["#dbe6f0","#c9d8e8","#e8f0f7","#bcd0e4"]}
  };
  let pal=palettes[id]||palettes.city;
  /* light blocky city in white mode; the same city after dark in dark mode */
  if(document.body.classList.contains("dark")&&(id==="city"||id==="studio"||!palettes[id]))
    pal={sky:[.07,.08,.11],ground:"#1d1f24",blocks:["#26292f","#2e3238","#22252b","#33373f"]};
  scene.clearColor=new BABYLON.Color4(pal.sky[0],pal.sky[1],pal.sky[2],1);
  const ground=BABYLON.MeshBuilder.CreateGround("avGround",{width:60,height:60},scene);
  ground.material=mat(scene,pal.ground);ground.material.emissiveColor=BABYLON.Color3.FromHexString(pal.ground).scale(.3);ground.receiveShadows=true;add(ground);
  const spots=[[-7,-9,3,7],[-3.5,-11,2.4,10],[1,-12,3.4,8],[5.5,-10,2.6,11],[9,-8,3,6],
    [-10,-4,2.6,5],[11,-3,2.4,7],[-6,-14,4,13],[7,-15,4.4,12],[0,-16,5,15]];
  spots.forEach(([x,z,w,h],i)=>{
    const b=BABYLON.MeshBuilder.CreateBox("bgBlock",{width:w,height:h,depth:w},scene);
    b.position.set(x,h/2,z);
    b.material=mat(scene,pal.blocks[i%pal.blocks.length]);
    b.material.emissiveColor=BABYLON.Color3.FromHexString(pal.blocks[i%pal.blocks.length]).scale(.32);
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
  avGlbThumbDone=false;
  buildBackground(avScene,P().avatar.background||"city");
  if(avRoot)avRoot.dispose();
  avRoot=buildAvatar(avScene,P().avatar,null);window.__avRoot=avRoot;window.__avScene=avScene;
  if(avScene.__shadow)avRoot.getChildMeshes().forEach(m=>avScene.__shadow.addShadowCaster(m));
  avRoot.rotation.y=avYaw;
}
/* Load the 3D engine for the Me stage, with a visible loading state
   (the engine + character data are the heavy downloads). */
function loadAvatarScene(){
  window.__loadBabylon(()=>{
    if(curScreen!=="me"||meMode!=="customize")return;
    if(window.BABYLON)initAvatarScene();
    else{const l=$("#meLoading");
      if(l)l.textContent="Could not load 3D — check your connection and reopen Me.";}
  });
}
function hideMeLoading(){const l=$("#meLoading");if(l)l.classList.add("hidden");}
function initAvatarScene(){
  const canvas=$("#avatarCanvas");if(!canvas)return;
  if(avEngine&&avEngine.getRenderingCanvas()!==canvas){
    avEngine.dispose();avEngine=null;avScene=null;avRoot=null;avBgNodes=[];
  }
  if(avEngine){avEngine.resize();avEngine.runRenderLoop(avRender);hideMeLoading();return;}
  avEngine=new BABYLON.Engine(canvas,true,{preserveDrawingBuffer:true});
  avScene=new BABYLON.Scene(avEngine);
  /* full body in frame with headroom, feet clear of the sheet below */
  const cam=new BABYLON.FreeCamera("c",new BABYLON.Vector3(0,1.58,4.7),avScene);
  cam.setTarget(new BABYLON.Vector3(0,1.0,0));
  new BABYLON.HemisphericLight("h",new BABYLON.Vector3(0,1,.4),avScene).intensity=.95;
  const dl=new BABYLON.DirectionalLight("d",new BABYLON.Vector3(-.4,-1,.6),avScene);dl.intensity=.65;dl.position=new BABYLON.Vector3(4,9,5);
  const avShadow=new BABYLON.ShadowGenerator(1024,dl);avShadow.useBlurExponentialShadowMap=true;avScene.__shadow=avShadow;
  rebuildAvatarPreview();
  let drag=null;
  canvas.addEventListener("pointerdown",e=>drag={x:e.clientX});
  canvas.addEventListener("pointermove",e=>{if(drag){avYaw+=(e.clientX-drag.x)*.02;drag.x=e.clientX;if(avRoot)avRoot.rotation.y=avYaw;}});
  canvas.addEventListener("pointerup",()=>drag=null);
  avEngine.runRenderLoop(avRender);
  setTimeout(hideMeLoading,9000); /* never spin forever if the model fails */
  setTimeout(captureAvatarThumb,450);
}
let avT=0,avGlbThumbDone=false;
function avRender(){
  if(!avEngine||!avScene)return;
  avT+=avEngine.getDeltaTime()/1000;
  if(avRoot){avRoot.position.y=(avRoot.userData&&avRoot.userData.anim)?0:Math.abs(Math.sin(avT*2))*.04;animateAvatar(avRoot,avT,0);
    if(avRoot.userData&&avRoot.userData.glb){hideMeLoading();
      /* headshot must be the real character, not the placeholder */
      if(!avGlbThumbDone){avGlbThumbDone=true;setTimeout(captureAvatarThumb,350);}}}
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
    hairColor:"#b45a1b",hairStyle:"spiky",jacket:"#191b1e",shoes:"#f8fafc",
    accessory:"none",shirtPattern:"none",pantsPattern:"none",shoesPattern:"none"},cfg||{});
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
  /* shirt pattern overlay (front of tee) */
  if(cfg.shirtPattern&&cfg.shirtPattern!=="none"){
    const patM=mat(scene,"#ffffff");
    if(cfg.shirtPattern==="stripes")
      [.18,.42,.66,.86].forEach(y=>box("shirtStripe",.9,.09,.02,0,y,.232,patM,torso));
    else if(cfg.shirtPattern==="checker")
      for(let ix=0;ix<4;ix++)for(let iy=0;iy<4;iy++)
        if((ix+iy)%2===0)box("shirtCheck",.22,.22,.02,-.33+ix*.22,.14+iy*.22,.232,patM,torso);
    else if(cfg.shirtPattern==="dots")
      [[-.28,.72],[.05,.6],[.3,.78],[-.12,.34],[.22,.22],[-.32,.16]].forEach(([x,y])=>
        ball("shirtDot",.13,x,y,.24,patM,torso,1,1,.35));
  }
  /* pants / shoes pattern stripes on legs */
  if(cfg.pantsPattern==="stripes"||cfg.pantsPattern==="checker"){
    const patM=mat(scene,"#ffffff");
    [legL,legR].forEach(leg=>{
      box("pantsStripe",.4,.07,.42,0,-.3,0,patM,leg);
      box("pantsStripe2",.4,.07,.42,0,-.5,0,patM,leg);
    });
  }
  if(cfg.shoesPattern==="stripes"||cfg.shoesPattern==="dots"){
    const patM=mat(scene,"#111827");
    [legL,legR].forEach(leg=>box("shoeStripe",.42,.06,.64,0,-.8,.1,patM,leg));
  }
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

  else if(cfg.hat==="wizard"||cfg.hat==="beanie"||cfg.hat==="party"||
          cfg.hat==="flower"||cfg.hat==="helmet"){
    hat=new BABYLON.TransformNode("hat",scene);hat.parent=headG;
    if(cfg.hat==="wizard"){
      const purple=mat(scene,"#5b21b6");
      const brim=BABYLON.MeshBuilder.CreateCylinder("wizBrim",{diameter:1.15,height:.07,tessellation:24},scene);
      brim.position.y=.78;brim.material=purple;brim.parent=hat;
      const cone=BABYLON.MeshBuilder.CreateCylinder("wizCone",{diameterTop:.06,diameterBottom:.78,height:1.05,tessellation:20},scene);
      cone.position.y=1.3;cone.rotation.z=.14;cone.material=purple;cone.parent=hat;
      ball("wizStar",.14,.1,1.05,.3,mat(scene,"#ffd94d"),hat);
    }else if(cfg.hat==="beanie"){
      ball("beanieTop",.86,0,.72,0,mat(scene,"#0d9488"),hat,1,.62,1);
      const band=BABYLON.MeshBuilder.CreateCylinder("beanieBand",{diameter:.84,height:.2,tessellation:20},scene);
      band.position.y=.66;band.material=mat(scene,"#0f766e");band.parent=hat;
      ball("beaniePom",.24,0,1.02,0,mat(scene,"#f8fafc"),hat);
    }else if(cfg.hat==="party"){
      const cone=BABYLON.MeshBuilder.CreateCylinder("partyCone",{diameterTop:.04,diameterBottom:.55,height:.85,tessellation:18},scene);
      cone.position.set(.12,1.15,0);cone.rotation.z=-.22;cone.material=mat(scene,"#ec4899");cone.parent=hat;
      ball("partyBall",.2,.22,1.58,0,mat(scene,"#ffd94d"),hat);
    }else if(cfg.hat==="flower"){
      const ring=BABYLON.MeshBuilder.CreateTorus("flowerRing",{diameter:.8,thickness:.07,tessellation:24},scene);
      ring.position.y=.82;ring.rotation.x=Math.PI/2.15;ring.material=mat(scene,"#16a34a");ring.parent=hat;
      for(let i=0;i<7;i++){
        const a=i/7*Math.PI*2;
        ball("flower"+i,.17,Math.cos(a)*.4,.86+Math.sin(a)*.06,Math.sin(a)*.4,
          mat(scene,i%2?"#f9a8d4":"#ffffff"),hat);
      }
    }else if(cfg.hat==="helmet"){
      const steel=mat(scene,"#9aa3ad");steel.specularColor=new BABYLON.Color3(.7,.7,.7);
      ball("helmetTop",.88,0,.68,0,steel,hat,1,.78,1);
      box("helmetStripe",.14,.34,.8,0,.92,0,mat(scene,"#dc2626"),hat);
      box("helmetGuard",.1,.42,.05,0,.34,.36,steel,hat);
    }
  }
  /* accessories (procedural fallback; GLB path has its own overlays) */
  if(cfg.accessory==="backpack"){
    box("backpack",.72,.9,.34,0,1.42,-.42,mat(scene,"#ea580c"),root);
    box("backpackPocket",.5,.42,.1,0,1.28,-.62,mat(scene,"#c2410c"),root);
    box("backpackFlap",.74,.24,.36,0,1.82,-.42,mat(scene,"#9a3412"),root);
  }else if(cfg.accessory==="wings"){
    [-1,1].forEach(side=>{
      const w=ball("wing",1.15,.62*side,1.62,-.34,mat(scene,"#f9a8d4"),root,.95,1.25,.16);
      w.rotation.z=.55*side;w.material.alpha=.85;
      w.material.emissiveColor=BABYLON.Color3.FromHexString("#831843");
    });
  }else if(cfg.accessory==="scarf"){
    const ring=BABYLON.MeshBuilder.CreateTorus("scarf",{diameter:.62,thickness:.2,tessellation:22},scene);
    ring.position.y=1.92;ring.rotation.x=Math.PI/2;ring.material=mat(scene,"#dc2626");ring.parent=root;
    box("scarfTail",.26,.62,.08,.16,1.5,.3,mat(scene,"#b91c1c"),root);
  }else if(cfg.accessory==="shades"){
    const dark=mat(scene,"#111827");
    box("shadeL2",.28,.17,.05,-.18,.44,.36,dark,headG);
    box("shadeR2",.28,.17,.05,.18,.44,.36,dark,headG);
    box("shadeBridge2",.14,.05,.05,0,.48,.36,dark,headG);
  }else if(cfg.accessory==="bow"){
    ball("bowL",.3,.34,.82,.26,mat(scene,"#ec4899"),headG,1.25,.75,.6);
    ball("bowR",.3,.62,.82,.26,mat(scene,"#ec4899"),headG,1.25,.75,.6);
    ball("bowC",.16,.48,.82,.3,mat(scene,"#be185d"),headG);
  }

  let plate=null;
  if(name){
    plate=BABYLON.MeshBuilder.CreatePlane("plate",{width:1.5,height:.34},scene);
    plate.position.y=2.32;plate.parent=root;plate.billboardMode=BABYLON.Mesh.BILLBOARDMODE_ALL;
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
/* Animated character (character2.glb, 16 clips: Idle Walk Run Jump Fall
   Sit Climb Swim Fly Crouch Wave Dance Punch Kick Death Cheer).
   Falls back to the older static character-data.js model, then to the
   procedural blocky avatar above, if the file cannot load. */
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
const CHAR_SCALE=.40;
/* wrap Y compensation per clip (root motion is baked into the clips) */
const CLIP_Y={Sit:.42,Fall:-.3,Swim:.05,Fly:0,Jump:-.15,Death:.1};
function setAvatarClip(root,name,loop,speedRatio){
  const u=root&&root.userData;if(!u||!u.anim)return false;
  const g=u.anim.groups[name];if(!g)return false;
  if(u.anim.current===name&&g.isPlaying){
    if(speedRatio)g.speedRatio=speedRatio;
    return true;
  }
  Object.values(u.anim.groups).forEach(o=>{if(o!==g&&o.isPlaying)o.stop();});
  g.speedRatio=speedRatio||1;
  g.start(loop!==false,speedRatio||1,g.from,g.to,false);
  u.anim.current=name;
  if(u.glbWrap)u.glbWrap.position.y=CLIP_Y[name]||0;
  return true;
}
function playAvatarEmote(root,name,loops){
  const u=root&&root.userData;if(!u||!u.anim||!u.anim.groups[name])return false;
  const token=(u.anim.emoteToken=(u.anim.emoteToken||0)+1);
  u.anim.emote=name;
  setAvatarClip(root,name,false,1);
  const g=u.anim.groups[name];
  const dur=((g.to-g.from)/60)*(loops||1); /* glTF loader keys at 60fps */
  setTimeout(()=>{
    if(u.anim.emoteToken!==token)return;
    u.anim.emote=null;
    if(!root.isDisposed())setAvatarClip(root,"Idle",true,1);
  },Math.max(dur*1000,600));
  return true;
}
function linRgb(hex){
  const c=BABYLON.Color3.FromHexString(hex);
  const l=c.toLinearSpace?c.toLinearSpace():c;
  return [l.r,l.g,l.b];
}
function patternShade(kind,x,y){
  /* 1 = plain colour, other values lighten/darken into a pattern */
  if(kind==="stripes")return Math.floor((y+4)*3.2)%2===0?1:.62;
  if(kind==="checker")return (Math.floor((x+2)*2.4)+Math.floor((y+4)*2.4))%2===0?1:.55;
  if(kind==="dots")return Math.sin(x*11)*Math.sin(y*11)>.45?1.55:1;
  return 1;
}
function recolorCharacter(res,cfg){
  cfg=Object.assign({shirtPattern:"none",pantsPattern:"none",shoesPattern:"none"},cfg||{});
  const shirt=linRgb(cfg.shirt),jacket=cfg.jacket==="none"?shirt:linRgb(cfg.jacket),
    pants=linRgb(cfg.pants),shoes=linRgb(cfg.shoes),skin=linRgb(cfg.skin);
  const keep={
    shirt:cfg.shirt.toLowerCase()==="#2563eb",
    jacket:cfg.jacket.toLowerCase()==="#191b1e",
    pants:cfg.pants.toLowerCase()==="#23272e",
    shoes:cfg.shoes.toLowerCase()==="#f8fafc",
    skin:cfg.skin.toLowerCase()==="#eceef0",
    hair:cfg.hairColor.toLowerCase()==="#b45a1b"};
  res.meshes.forEach(m=>{
    if(m.material&&(m.material.name.indexOf("HairAuburn")===0||m.material.name.indexOf("SkinGrey")===0)){
      /* clone only tinted materials; paint materials are recoloured per-vertex */
      try{m.material=m.material.clone(m.material.name+"_"+Math.random().toString(36).slice(2,7));}catch(e){}
      if(m.material.name.indexOf("HairAuburn")===0&&!keep.hair)
        m.material.albedoColor=BABYLON.Color3.FromHexString(cfg.hairColor).toLinearSpace();
      if(m.material.name.indexOf("SkinGrey")===0&&!keep.skin)
        m.material.albedoColor=BABYLON.Color3.FromHexString(cfg.skin).toLinearSpace();
    }
    let cols=null,pos=null;
    try{cols=m.getVerticesData(BABYLON.VertexBuffer.ColorKind);}catch(e){}
    if(!cols||!cols.length)return;
    try{pos=m.getVerticesData(BABYLON.VertexBuffer.PositionKind);}catch(e){}
    const base=m.name.replace(/[^A-Za-z0-9]/g,"");
    const vcount=m.getTotalVertices();
    const stride=Math.max(3,Math.round(cols.length/Math.max(1,vcount)));
    const out=new Float32Array(vcount*4); /* Babylon colour buffers are RGBA */
    for(let v=0;v<vcount;v++){
      const i=v*stride;
      const r=cols[i],g=cols[i+1],b=cols[i+2];let rep=null,pat="none";
      const px=pos?pos[v*3]:0,py=pos?pos[v*3+1]:0;
      if(base==="Model8"){ /* torso: blue shirt stripe + black jacket */
        if(b>.4){pat=cfg.shirtPattern;if(!keep.shirt||pat!=="none")rep=shirt;}
        else if(!keep.jacket||cfg.jacket==="none"){rep=jacket;
          if(cfg.jacket==="none")pat=cfg.shirtPattern;}
      }else if(base==="Model6"||base==="Model7"){ /* arms: sleeve + forearm */
        if(r>.4){if(!keep.skin)rep=skin;}
        else if(!keep.jacket||cfg.jacket==="none"){rep=jacket;
          if(cfg.jacket==="none")pat=cfg.shirtPattern;}
      }else if(base==="Model4"||base==="Model5"){ /* legs: jeans + shoes */
        if(r>.4){pat=cfg.shoesPattern;if(!keep.shoes||pat!=="none")rep=shoes;}
        else{pat=cfg.pantsPattern;if(!keep.pants||pat!=="none")rep=pants;}
      }
      let c=rep||[r,g,b];
      if(rep&&pat!=="none"){
        const sh=patternShade(pat,px,py);
        if(sh!==1)c=[Math.min(1,c[0]*sh),Math.min(1,c[1]*sh),Math.min(1,c[2]*sh)];
      }
      out[v*4]=c[0];out[v*4+1]=c[1];out[v*4+2]=c[2];out[v*4+3]=1;
    }
    m.setVerticesData(BABYLON.VertexBuffer.ColorKind,out);
  });
}
/* Hats and accessories as overlays on the animated character.
   Head node Model9: head box is about x/z +-0.6, y -0.12..1.08,
   face looks towards -Z, hair spikes reach y ~2.27. Torso node
   Model8: y 0..2, back towards +Z. Overlays parent to those nodes,
   so they follow every animation clip. */
function applyCharacterOverlays(res,scene,cfg){
  cfg=Object.assign({hat:"none",accessory:"none",hairStyle:"spiky",face:"smile"},cfg||{});
  const byName=n=>res.meshes.find(m=>m.name===n)||
    (res.transformNodes||[]).find(m=>m.name===n);
  const head=byName("Model9"),torso=byName("Model8");
  const hairA=byName("Model2"),hairB=byName("Model3");
  if(cfg.hairStyle==="none"){if(hairA)hairA.setEnabled(false);if(hairB)hairB.setEnabled(false);}
  else if(cfg.hairStyle==="flat"){if(hairB)hairB.setEnabled(false);}
  if(!head)return;
  const M=hex=>mat(scene,hex);
  const put=(mesh,parent,x,y,z)=>{mesh.position.set(x,y,z);mesh.parent=parent;
    mesh.castShadow=true;return mesh;};
  const box=(parent,w,h,d,x,y,z,m)=>{const b=put(
    BABYLON.MeshBuilder.CreateBox("ov",{width:w,height:h,depth:d},scene),parent,x,y,z);
    b.material=m;return b;};
  const ball=(parent,d,x,y,z,m,sx,sy,sz)=>{const b=put(
    BABYLON.MeshBuilder.CreateSphere("ov",{diameter:d,segments:18},scene),parent,x,y,z);
    b.scaling.set(sx||1,sy||1,sz||1);b.material=m;return b;};
  const cyl=(parent,dt,db,h,x,y,z,m)=>{const c=put(BABYLON.MeshBuilder.CreateCylinder(
    "ov",{diameterTop:dt,diameterBottom:db,height:h,tessellation:22},scene),parent,x,y,z);
    c.material=m;return c;};
  const torus=(parent,d,t,x,y,z,m)=>{const r=put(BABYLON.MeshBuilder.CreateTorus(
    "ov",{diameter:d,thickness:t,tessellation:28},scene),parent,x,y,z);
    r.material=m;return r;};
  /* hats that sit on the head replace the hair so they read clearly */
  const hideHair=["cap","crown","wizard","beanie","party","flower","helmet"].includes(cfg.hat);
  if(hideHair){if(hairA)hairA.setEnabled(false);if(hairB)hairB.setEnabled(false);}
  if(cfg.hat==="cap"){
    ball(head,1.55,0,1.02,0,M("#111827"),1,.58,1);
    box(head,1.25,.09,.75,0,1.02,-.88,M("#111827"));
  }else if(cfg.hat==="crown"){
    const gold=M("#f5c542");gold.emissiveColor=BABYLON.Color3.FromHexString("#7a5a00");
    cyl(head,1.3,1.4,.5,0,1.32,0,gold);
    for(let i=0;i<5;i++){const a=i/5*Math.PI*2;
      cyl(head,.02,.3,.5,Math.cos(a)*.52,1.78,Math.sin(a)*.52,gold);}
  }else if(cfg.hat==="halo"){
    const gold=M("#ffd94d");gold.emissiveColor=BABYLON.Color3.FromHexString("#8a6a00");
    torus(head,1.15,.13,0,2.45,0,gold).rotation.x=Math.PI/2.2;
  }else if(cfg.hat==="headphones"){
    const dark=M("#232527");
    torus(head,1.75,.17,0,.62,0,dark);
    [-.78,.78].forEach(x=>{
      const cup=cyl(head,.62,.62,.3,x,.55,0,dark);cup.rotation.z=Math.PI/2;
    });
  }else if(cfg.hat==="wizard"){
    const purple=M("#5b21b6");
    cyl(head,2.15,2.25,.1,0,1.12,0,purple);
    cyl(head,.1,1.45,1.9,0,2.05,0,purple).rotation.z=.13;
    ball(head,.26,.18,1.55,-.55,M("#ffd94d"));
    ball(head,.2,-.4,1.3,-.5,M("#ffd94d"));
  }else if(cfg.hat==="beanie"){
    ball(head,1.6,0,1.05,0,M("#0d9488"),1,.66,1);
    cyl(head,1.55,1.6,.34,0,.98,0,M("#0f766e"));
    ball(head,.44,0,1.62,0,M("#f8fafc"));
  }else if(cfg.hat==="party"){
    cyl(head,.06,1.0,1.5,.18,1.85,0,M("#ec4899")).rotation.z=-.2;
    ball(head,.38,.34,2.62,0,M("#ffd94d"));
  }else if(cfg.hat==="flower"){
    torus(head,1.45,.12,0,1.22,0,M("#16a34a")).rotation.x=Math.PI/2.12;
    for(let i=0;i<8;i++){const a=i/8*Math.PI*2;
      ball(head,.34,Math.cos(a)*.72,1.26+Math.sin(a)*.1,Math.sin(a)*.72,
        M(i%2?"#f9a8d4":"#ffffff"));}
  }else if(cfg.hat==="helmet"){
    const steel=M("#9aa3ad");steel.specularColor=new BABYLON.Color3(.7,.7,.7);
    ball(head,1.62,0,1.0,0,steel,1,.8,1);
    box(head,.24,.55,1.45,0,1.5,0,M("#dc2626"));
    box(head,.16,.7,.08,0,.55,-.64,steel);
  }
  /* accessories */
  if(cfg.accessory==="shades"||cfg.face==="cool"){
    const dark=M("#111827");
    box(head,.52,.3,.07,-.31,.68,-.62,dark);
    box(head,.52,.3,.07,.31,.68,-.62,dark);
    box(head,.24,.08,.07,0,.74,-.62,dark);
  }
  if(cfg.accessory==="scarf"){
    torus(head,1.25,.38,0,.02,0,M("#dc2626")).rotation.x=Math.PI/2;
    box(head,.44,1.0,.13,.3,-.62,-.55,M("#b91c1c"));
  }else if(cfg.accessory==="bow"){
    ball(head,.55,.62,1.55,-.4,M("#ec4899"),1.25,.75,.6);
    ball(head,.55,1.12,1.55,-.4,M("#ec4899"),1.25,.75,.6);
    ball(head,.3,.87,1.55,-.44,M("#be185d"));
  }
  if(torso&&cfg.accessory==="backpack"){
    box(torso,1.35,1.7,.62,0,1.05,.82,M("#ea580c"));
    box(torso,.95,.8,.18,0,.8,1.18,M("#c2410c"));
    box(torso,1.4,.42,.66,0,1.82,.82,M("#9a3412"));
  }else if(torso&&cfg.accessory==="wings"){
    [-1,1].forEach(side=>{
      const w=ball(torso,2.1,1.05*side,1.45,.55,M("#f9a8d4"),.95,1.3,.15);
      w.rotation.z=.55*side;w.material.alpha=.85;
      w.material.emissiveColor=BABYLON.Color3.FromHexString("#831843");
    });
  }
}
let character2BlobUrl=null,character2DataLoading=false;
function ensureCharacter2Data(cb){
  if(window.NEXAPLAY_CHARACTER2_GLB)return cb(true);
  if(character2DataLoading){const t=setInterval(()=>{if(window.NEXAPLAY_CHARACTER2_GLB){clearInterval(t);cb(true);}},200);setTimeout(()=>{clearInterval(t);cb(!!window.NEXAPLAY_CHARACTER2_GLB);},8000);return;}
  character2DataLoading=true;
  const sc=document.createElement("script");sc.src="character2-data.js";
  sc.onload=()=>cb(true);sc.onerror=()=>cb(false);document.head.appendChild(sc);
}
function loadGLBCharacter(scene,root,cfg){
  if(!BABYLON.SceneLoader||root.userData.charLoading)return;
  root.userData.charLoading=true;
  ensureCharacter2Data(ok=>{
    let url="character2.glb";
    if(ok&&window.NEXAPLAY_CHARACTER2_GLB){
      if(!character2BlobUrl){
        const bin=atob(window.NEXAPLAY_CHARACTER2_GLB);const bytes=new Uint8Array(bin.length);
        for(let i=0;i<bin.length;i++)bytes[i]=bin.charCodeAt(i);
        character2BlobUrl=URL.createObjectURL(new Blob([bytes],{type:"model/gltf-binary"}));
      }
      url=character2BlobUrl;
    }
  BABYLON.SceneLoader.ImportMeshAsync(null,"",url,scene,undefined,".glb")
  .then(res=>{
    if(scene.isDisposed||root.isDisposed()){res.meshes.forEach(m=>m.dispose());return;}
    const glbRoot=res.meshes[0];
    const wrap=new BABYLON.TransformNode("glbWrap",scene);
    wrap.parent=root;wrap.scaling.setAll(CHAR_SCALE);wrap.rotation.y=Math.PI; /* glTF front faces -Z */
    glbRoot.parent=wrap;
    try{recolorCharacter(res,cfg);}catch(e){}
    try{applyCharacterOverlays(res,scene,cfg);}catch(e){}
    res.meshes.forEach(m=>{m.castShadow=true;m.receiveShadows=true;});
    root.userData.procMeshes.forEach(m=>m.setEnabled(false));
    const groups={};
    (res.animationGroups||[]).forEach(g=>{
      groups[g.name]=g;g.stop();
      /* no blending: instant clip switches stay readable on slow phones */
    });
    root.userData.anim={groups,current:null,emote:null,emoteToken:0};
    root.userData.glbWrap=wrap;
    root.userData.glb=true;
    setAvatarClip(root,"Idle",true,1);
    if(typeof avScene!=="undefined"&&avScene===scene)
      setTimeout(()=>{try{captureAvatarThumb();}catch(e){}},700);
  }).catch(()=>loadLegacyGLBCharacter(scene,root,cfg));
  });
}
function loadLegacyGLBCharacter(scene,root,cfg){
  if(cfg.face!=="smile"||cfg.hairStyle==="mohawk"||cfg.hairStyle==="bun")return;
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
        const hatNames=["cap","capBrim","crown","crownTip","halo","band","cupL","cupR",
          "wizBrim","wizCone","wizStar","beanieTop","beanieBand","beaniePom",
          "partyCone","partyBall","flowerRing","helmetTop","helmetStripe","helmetGuard",
          "backpack","backpackPocket","backpackFlap","wing","scarf","scarfTail",
          "shadeL2","shadeR2","shadeBridge2","bowL","bowR","bowC"];
        root.userData.procMeshes.forEach(m=>{
          const keep=(cfg.hat!=="none"&&hatNames.indexOf(m.name)>=0)||
            (cfg.accessory&&cfg.accessory!=="none"&&hatNames.indexOf(m.name)>=0)||
            m.name.indexOf("flower")===0;
          if(!keep)m.setEnabled(false);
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
function animateAvatar(root,t,speed,airborne,clip){
  const u=root.userData;if(!u)return;
  if(u.anim){
    if(u.anim.emote&&!clip)return; /* emote owns the pose until it ends */
    const name=clip||(airborne?"Fall":speed>4.6?"Run":speed>.4?"Walk":"Idle");
    const ratio=name==="Walk"?clamp(speed/3.4,.7,1.4):name==="Run"?clamp(speed/6.4,.8,1.3):1;
    setAvatarClip(root,name,true,ratio);
    return;
  }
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
    refreshThreadStatus();
  },ok=>{
    if(ok){presenceMQTT.publish(topic,JSON.stringify({online:true,ts:Date.now()}),true);
      p.friends.forEach(f=>presenceMQTT.subscribe("nexaplay/presence/"+f.toLowerCase()));}
  });
  presenceMQTT.connect({topic,payload:JSON.stringify({online:false,ts:Date.now()})});
}


/* ---------- PLAY ---------- */
let play=null,bannerTimer=null;
function showPlayBanner(text,ms){
  const b=$("#playBanner");if(!b)return;
  b.textContent=text;b.classList.remove("hidden");
  clearTimeout(bannerTimer);
  if(ms!==0)bannerTimer=setTimeout(()=>b.classList.add("hidden"),ms||3200);
}
function hidePlayBanner(){const b=$("#playBanner");if(b)b.classList.add("hidden");}
/* ---------- pause menu ---------- */
function setPaused(on){
  if(!play)return;
  const wrap=$("#pauseWrap");
  if(on&&!play.paused){
    play.paused=true;play.pausedAt=performance.now()/1000;
    play.joy.x=0;play.joy.y=0;play.jumpHeld=false;
    $("#pauseTitle").textContent=play.game.name;
    $("#pauseSub").textContent="Coins "+play.coinsGot+
      (play.room?" · Room "+play.room+" — the room keeps running for your friends while you are paused."
        :" · Solo mode");
    $("#pauseSound").textContent="Sound: "+(P().settings.sound?"On":"Off");
    wrap.classList.remove("hidden");
    sfx("click");
  }else if(!on&&play.paused){
    const shift=performance.now()/1000-(play.pausedAt||performance.now()/1000);
    play.paused=false;
    /* paused time does not count against the player */
    play.startReal+=shift;
    if(play.deadUntil)play.deadUntil+=shift;
    if(play.killCooldownUntil)play.killCooldownUntil+=shift;
    if(play.flyUntil)play.flyUntil+=shift;
    if(play.gateToastUntil)play.gateToastUntil+=shift;
    if(play.winBlockToastUntil)play.winBlockToastUntil+=shift;
    (play.zones||[]).forEach(z=>{if(z.coolUntil)z.coolUntil+=shift;});
    /* rising lava + script timers use elapsed = now - startReal, so the
       startReal shift above freezes them while paused too */
    wrap.classList.add("hidden");
    sfx("click");
  }
}
function startPlay(game,roomCode){
  if(!window.BABYLON){
    /* visible loading state while the heavy 3D engine downloads */
    closeSheet();
    $("#playWrap").classList.remove("hidden");
    $("#playTitle").textContent=game.name;
    $("#playLoadingText").textContent="Loading 3D engine…";
    $("#playLoading").classList.remove("hidden");
    window.__loadBabylon(()=>{
      if(window.BABYLON)startPlay(game,roomCode);
      else{$("#playLoading").classList.add("hidden");$("#playWrap").classList.add("hidden");
        toast("The 3D engine could not load. Check your internet and tap Play again.","error");}});
    return;}
  $("#playLoading").classList.add("hidden");
  closeSheet();
  const pp=P();pp.recent=[game.id,...pp.recent.filter(r=>r!==game.id)].slice(0,8);
  const firstPlay=!pp.playCounts[game.id];
  pp.playCounts[game.id]=(pp.playCounts[game.id]||0)+1;
  if(!pp.stats)pp.stats=defaultStats();
  pp.stats.gamesPlayed=Math.max(pp.stats.gamesPlayed||0,Object.keys(pp.playCounts).length);
  save();if(firstPlay)checkBadges();
  if(roomCode)recordKnownRoom(roomCode,game.id,false);
  hidePlayBanner();$("#playRestart").classList.add("hidden");
  $("#pauseWrap").classList.add("hidden");
  $("#playWrap").classList.remove("hidden");
  $("#playTitle").textContent=game.name;
  $("#chatLog").innerHTML="";
  const canvas=$("#playCanvas");
  const engine=new BABYLON.Engine(canvas,true,{preserveDrawingBuffer:true});
  const q=P().settings.quality;
  engine.setHardwareScalingLevel(q==="low"?1.6:q==="high"?0.85:1.15);
  const proj=game.project||starterProject(game.name);
  const env=proj.env||{},rules=game.rules||{};
  const avatarCfg=proj.avatar||{};
  const walkFactor=clamp((avatarCfg.walkSpeed||7)/7,.4,2.5);
  const jumpVel=avatarCfg.jumpPower?clamp(avatarCfg.jumpPower,3,20)*.88:7.6;
  const scene=new BABYLON.Scene(engine);
  let skyHex=env.skyColor||env.sky||null;
  if(!skyHex&&env.timeOfDay!=null){
    const t=env.timeOfDay;
    skyHex=(t<5.5||t>19.5)?"#1b2340":(t<7.5||t>17.5)?"#f2a56b":"#87c2eb";
  }
  let skyColor=new BABYLON.Color3(.53,.76,.92);
  if(skyHex){try{skyColor=BABYLON.Color3.FromHexString(skyHex);}catch(e){}}
  scene.clearColor=new BABYLON.Color4(skyColor.r,skyColor.g,skyColor.b,1);
  scene.fogMode=BABYLON.Scene.FOGMODE_EXP2;
  scene.fogDensity=env.fogOn===false?0:(env.fog!=null?env.fog:.006);
  scene.fogColor=skyColor;
  const cam=new BABYLON.FreeCamera("cam",new BABYLON.Vector3(0,6,12),scene);
  const hemi=new BABYLON.HemisphericLight("h",new BABYLON.Vector3(0,1,0),scene);
  hemi.intensity=.95*clamp(env.ambient==null?1:env.ambient,.15,2);
  const sun=new BABYLON.DirectionalLight("sun",new BABYLON.Vector3(-.5,-1,.35),scene);sun.intensity=.85;
  let shadow=null;
  if(q!=="low"&&env.shadows!==false){shadow=new BABYLON.ShadowGenerator(q==="high"?2048:1024,sun);shadow.useBlurExponentialShadowMap=true;}
  const hasVoid=(proj.objects||[]).some(d=>(d.tags||[]).includes("void"));
  const ground=BABYLON.MeshBuilder.CreateGround("ground",{width:140,height:140},scene);
  ground.material=mat(scene,"#58a447");ground.receiveShadows=true;
  ground.setEnabled(!hasVoid&&!game.builtin);
  const plaza=BABYLON.MeshBuilder.CreateGround("plaza",{width:26,height:26},scene);
  plaza.position.y=.02;plaza.material=mat(scene,"#7fb069");plaza.receiveShadows=true;
  plaza.setEnabled(!hasVoid&&!game.builtin);

  const solids=[],coins=[],waters=[],ladders=[],zones=[],doors=[];
  let spawn=new BABYLON.Vector3(0,0,10);
  const addMesh=m=>{m.receiveShadows=true;if(shadow)shadow.addShadowCaster(m);return m;};
  for(const d of (proj.objects||[])){
    if(d.visible===false)continue;
    const [x,y,z]=d.pos||[0,0,0],sc=d.scale||[1,1,1];
    const tags=new Set([...(d.tags||[]),d.tag].filter(Boolean));
    const beh=d.behaviour||{};
    if(d.type==="playerStart"||tags.has("spawn")&&d.type!=="cube"){spawn=new BABYLON.Vector3(x,Math.max(0,y||0),z);if(d.type==="playerStart")continue;}
    let m=null;
    const M=()=>{const mm=mat(scene,d.color||"#b8bcc4");
      const em=d.material==="neon"?Math.max(d.emissive||0,1):(d.emissive||0);
      if(em){try{mm.emissiveColor=BABYLON.Color3.FromHexString(d.color||"#ffffff").scale(em);}catch(e){}}
      if(d.material==="glass")mm.alpha=Math.min(d.opacity==null?.35:d.opacity,.4);
      else if(d.material==="ice")mm.alpha=.75;
      else if(d.opacity<1)mm.alpha=d.opacity;
      if(d.material==="metal")mm.specularColor=new BABYLON.Color3(.6,.6,.6);
      return mm;};
    if(d.shape==="wedge"){
      const p=[-.5,0,.5,.5,0,.5,.5,0,-.5,-.5,0,-.5,-.5,1,-.5,.5,1,-.5];
      const idx=[0,2,1,0,3,2,3,5,2,3,4,5,0,1,5,0,5,4,0,4,3,1,2,5];
      const normals=[];BABYLON.VertexData.ComputeNormals(p,idx,normals);
      const vd=new BABYLON.VertexData();vd.positions=p;vd.indices=idx;vd.normals=normals;
      const inner=new BABYLON.Mesh("wedge",scene);vd.applyToMesh(inner);
      inner.position.y=-.5;inner.material=M();inner.material.sideOrientation=BABYLON.Mesh.DOUBLESIDE;
      m=new BABYLON.TransformNode("wedgeWrap",scene);inner.parent=m;
      m.scaling.set(sc[0],sc[1],sc[2]);addMesh(inner);
    }
    else if(d.type==="sound"||tags.has("sound")&&d.type==="sound"){
      m=BABYLON.MeshBuilder.CreateSphere("sound",{diameter:.55,segments:10},scene);
      const sm=mat(scene,d.color||"#8b5cf6");sm.emissiveColor=BABYLON.Color3.FromHexString("#5b21b6");sm.alpha=.9;m.material=sm;
    }
    else if(d.type==="cube"||d.type==="plane"||d.type==="ladder"||d.type==="seat"||d.type==="chair"||d.type==="bench"){m=BABYLON.MeshBuilder.CreateBox("o",{width:sc[0],height:Math.max(sc[1],.08),depth:sc[2]},scene);m.material=M();}
    else if(d.type==="sphere"||d.type==="rock"){m=BABYLON.MeshBuilder.CreateSphere("o",{diameter:sc[0],segments:14},scene);m.scaling.set(1,sc[1]/sc[0]||1,sc[2]/sc[0]||1);m.material=M();}
    else if(d.type==="cylinder"){m=BABYLON.MeshBuilder.CreateCylinder("o",{diameter:sc[0],height:sc[1],tessellation:18},scene);m.material=M();}
    else if(d.type==="cone"){m=BABYLON.MeshBuilder.CreateCylinder("o",{diameterTop:0,diameterBottom:sc[0],height:sc[1],tessellation:14},scene);m.material=M();}
    else if(d.type==="torus"){m=BABYLON.MeshBuilder.CreateTorus("o",{diameter:sc[0],thickness:.22,tessellation:20},scene);m.material=M();}
    else if(d.type==="tree"){
      const trunk=BABYLON.MeshBuilder.CreateCylinder("trunk",{diameter:.42,height:1.8,tessellation:8},scene);
      trunk.position.set(x,.9*sc[1],z);trunk.material=mat(scene,"#6b4a2b");addMesh(trunk);
      m=BABYLON.MeshBuilder.CreateSphere("leaves",{diameter:2.3*sc[0],segments:10},scene);
      m.position.set(x,(1.8+1.05)*sc[1],z);m.material=mat(scene,d.color||"#2f5d34");
      solids.push({minX:x-.35,maxX:x+.35,minZ:z-.35,maxZ:z+.35,top:1.8*sc[1],bottom:0});
    }
    else if(d.type==="house"){
      m=BABYLON.MeshBuilder.CreateBox("house",{width:5.4*sc[0],height:3.2*sc[1],depth:4.6*sc[2]},scene);
      m.position.set(x,1.6*sc[1],z);m.material=M();
      const roof=BABYLON.MeshBuilder.CreateCylinder("roof",{diameterTop:0,diameterBottom:5.6*sc[0],height:1.9*sc[1],tessellation:4},scene);
      roof.position.set(x,(3.2+.95)*sc[1],z);roof.rotation.y=Math.PI/4;roof.material=mat(scene,"#9c4a2f");addMesh(roof);
      const door=BABYLON.MeshBuilder.CreateBox("door",{width:1,height:2,depth:.1},scene);
      door.position.set(x,1,z+2.32*sc[2]);door.material=mat(scene,"#5b3a1e");
      solids.push({minX:x-2.7*sc[0],maxX:x+2.7*sc[0],minZ:z-2.3*sc[2],maxZ:z+2.3*sc[2],top:3.2*sc[1],bottom:0});
    }
    else if(d.type==="coin"){
      m=BABYLON.MeshBuilder.CreateCylinder("coin",{diameter:.85,height:.14,tessellation:22},scene);
      m.rotation.x=Math.PI/2;const cm=mat(scene,"#f5c542");cm.emissiveColor=BABYLON.Color3.FromHexString("#8a6400");m.material=cm;
      m.position.set(x,Math.max(y,.9),z);coins.push({mesh:m,taken:false,baseY:m.position.y});
      continue;
    }
    else if(d.type==="water"||tags.has("water")&&d.type==="plane"||/water|pond|pool/i.test(d.name||"")&&d.type==="plane"){
      const wh=Math.max(sc[1]||.25,.2),wy=(d.type==="water"&&y)?y:.12;
      m=BABYLON.MeshBuilder.CreateBox("water",{width:sc[0],height:wh,depth:sc[2]},scene);
      const wm=mat(scene,d.color||"#1f7fbf");wm.alpha=d.opacity<1?d.opacity:.65;m.material=wm;m.position.set(x,wy,z);
      waters.push({minX:x-sc[0]/2,maxX:x+sc[0]/2,minZ:z-sc[2]/2,maxZ:z+sc[2]/2,top:wy+wh/2});
      continue;}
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
    else if(tags.size||(d.scriptBlock&&d.scriptBlock.action&&d.scriptBlock.action!=="none")){
      m=BABYLON.MeshBuilder.CreateBox("zone",{width:sc[0],height:Math.max(sc[1],.1),depth:sc[2]},scene);
      const zm=mat(scene,d.color||"#22c55e");zm.alpha=.25;m.material=zm;
    }
    else continue;
    if(m&&d.type!=="tree"&&d.type!=="house"){m.position.set(x,y,z);
      if(d.rot)m.rotation.set((d.rot[0]||0)*Math.PI/180,(d.rot[1]||0)*Math.PI/180,(d.rot[2]||0)*Math.PI/180);}
    if(m&&m instanceof BABYLON.Mesh)addMesh(m);
    const isLadder=d.type==="ladder"||tags.has("ladder")||beh.climb||/ladder/i.test(d.name||"");
    const isSeat=["seat","chair","bench"].includes(d.type)||tags.has("seat")||/\b(seat|chair|bench)\b/i.test(d.name||"");
    if(isLadder)ladders.push({minX:x-sc[0]/2,maxX:x+sc[0]/2,minZ:z-sc[2]/2,maxZ:z+sc[2]/2,top:y+sc[1]/2,cx:x,cz:z});
    let solidRef=null;
    if((d.solid||isSeat)&&!isLadder&&d.type!=="tree"&&d.type!=="house"){
      const hw=Math.max(sc[0],.6)/2,hd=Math.max(sc[2],.6)/2;
      solidRef={minX:x-hw,maxX:x+hw,minZ:z-hd,maxZ:z+hd,top:y+sc[1]/2,bottom:y-sc[1]/2,kind:isSeat?"seat":"solid"};
      solids.push(solidRef);
    }
    if(tags.has("door")&&m)doors.push({d,mesh:m,open:0,baseRotY:m.rotation.y,solid:solidRef});
    if(tags.size||beh.kill||beh.win||beh.checkpointIndex!=null||beh.bounceVelocity||
       (d.scriptBlock&&d.scriptBlock.action&&d.scriptBlock.action!=="none"))
      zones.push({d,tags,beh,mesh:m,coolUntil:0,firedUntil:0,inside:false,padAlpha:null});
  }

  /* v5 hooks data: ordered gates + rising lava (games.js behaviour) */
  const gateZones=zones.filter(z=>z.beh&&z.beh.gateIndex!=null);
  const gatesTotal=gateZones.length?Math.max(...gateZones.map(z=>z.beh.gateIndex)):(rules.gates||0);
  const lavaZone=zones.find(z=>z.beh&&z.beh.risingLava)||
    (rules.risingLava?zones.find(z=>z.tags.has("lava")):null);
  const lavaCfg=lavaZone?Object.assign({},(lavaZone.beh&&lavaZone.beh.risingLava)||rules.risingLava):null;
  const me=buildAvatar(scene,P().avatar,P().username);
  me.position.copyFrom(spawn);
  me.rotation.y=Math.PI; /* face into the world, back to the spawn camera */
  me.getChildMeshes().forEach(mm=>{if(shadow)shadow.addShadowCaster(mm);});
  const st={engine,scene,me,velY:0,grounded:true,yaw:Math.PI,pitch:.45,keys:{},joy:{x:0,y:0},
    coinsGot:0,room:roomCode||null,mqtt:null,remotes:new Map(),myId:uid(),t:0,lastPub:0,game,
    crouch:false,fly:false,swim:false,climb:null,clip:"Idle",onSeat:false,
    respawn:spawn.clone(),checkpointKey:null,visitedCheckpoints:new Set(),
    deadUntil:0,killCooldownUntil:0,won:false,flyUntil:0,boost:null,
    timeLeft:rules.timeLimitSec||null,timerDone:false,timeUp:false,timerBonus:0,rules,walkFactor,jumpVel,zones,doors,
    gatesDone:0,gatesTotal,gateToastUntil:0,winBlockToastUntil:0,scriptTimers:[],
    lava:lavaZone?{cfg:lavaCfg,zone:lavaZone,mesh:lavaZone.mesh,
      scaleY:(lavaZone.d.scale||[1,1,1])[1]||.3,timeOffset:0,top:lavaCfg.startY}:null,
    lavaTop:lavaZone?lavaCfg.startY:null,
    paused:false,pausedAt:0,
    now:performance.now()/1000,startReal:performance.now()/1000,dtReal:0};
  play=st;
  $("#playCoins").textContent="Coins 0 / "+coins.length;
  const hud=$("#playHud");
  const updateGoalHud=()=>{
    const parts=[];
    if(st.gatesTotal)parts.push("Gate "+st.gatesDone+"/"+st.gatesTotal);
    if(rules.coinGoal)parts.push("Goal "+rules.coinGoal+" coins");
    $("#playGoal").textContent=parts.join(" · ");
  };
  st.updateGoalHud=updateGoalHud;
  if(rules.timeLimitSec||rules.coinGoal||st.gatesTotal){
    hud.classList.remove("hidden");
    $("#playTimer").textContent=rules.timeLimitSec?Math.ceil(st.timeLeft)+"s":"";
    updateGoalHud();
  }else hud.classList.add("hidden");
  if(game.objective)showPlayBanner(game.objective,3600);
  $("#playRestart").onclick=()=>{const g=game,rc=roomCode;exitPlay();startPlay(g,rc);};
  updatePlayButtons();
  updateRoomUI();

  /* ----- tag behaviours (built-in games tags/behaviour + Studio tag/scriptBlock) ----- */
  const zoneOverlap=(zn,pad)=>{
    const d=zn.d,sc=d.scale||[1,1,1],p=d.pos||[0,0,0];
    return Math.abs(me.position.x-p[0])<sc[0]/2+(pad==null?.35:pad)&&
      Math.abs(me.position.z-p[2])<sc[2]/2+(pad==null?.35:pad)&&
      me.position.y<p[1]+sc[1]/2+.45&&me.position.y+1.6>p[1]-sc[1]/2-.35;
  };
  /* rising lava: cfg.startY/endY are the lava SURFACE height; the mesh
     sits half its thickness below that. Elapsed rides on startReal, so
     pause (which shifts startReal) freezes the lava too. */
  const playElapsed=()=>performance.now()/1000-st.startReal;
  const lavaTopAt=elapsed=>{
    if(!st.lava)return null;const c=st.lava.cfg,t=elapsed-st.lava.timeOffset;
    if(t<=c.delaySec)return c.startY;
    const k=clamp((t-c.delaySec)/Math.max(c.riseSec,.01),0,1);
    return c.startY+(c.endY-c.startY)*k;
  };
  const applyLava=()=>{
    if(!st.lava)return null;
    const top=lavaTopAt(playElapsed());
    st.lavaTop=top;st.lava.top=top;
    if(st.lava.mesh)st.lava.mesh.position.y=top-st.lava.scaleY/2;
    return top;
  };
  const resetLavaTo=safeTop=>{
    if(!st.lava)return;const c=st.lava.cfg;
    const eff=safeTop<=c.startY?0:
      c.delaySec+clamp((safeTop-c.startY)/Math.max(c.endY-c.startY,.01),0,1)*c.riseSec;
    st.lava.timeOffset=playElapsed()-eff;applyLava();
  };
  st.applyLava=applyLava;st.resetLavaTo=resetLavaTo;st.playElapsed=playElapsed;
  applyLava();
  const respawnAtCheckpoint=msg=>{
    /* lava already past the checkpoint would re-kill instantly: drop it
       back to a checkpoint-safe height (it keeps rising from there) */
    if(st.lava){
      const top=applyLava(),killOff=st.lava.cfg.killBelowOffset||0;
      if(top!=null&&top+killOff>=st.respawn.y)
        resetLavaTo(Math.max(st.lava.cfg.startY,st.respawn.y-1.5));
    }
    me.position.copyFrom(st.respawn);st.velY=0;st.fly=false;st.flyUntil=0;st.deadUntil=0;
    if(st.lava&&st.lavaTop!=null&&me.position.y<st.lavaTop+(st.lava.cfg.killBelowOffset||0))
      me.position.y=st.lavaTop+(st.lava.cfg.killBelowOffset||0)+.6;
    st.crouch=false;st.climb=null;st.boost=null;updatePlayButtons();
    if(msg)showPlayBanner(msg,2200);
  };
  st.respawnAtCheckpoint=respawnAtCheckpoint;
  const killPlayer=msg=>{
    if(st.now<st.killCooldownUntil||st.now<st.deadUntil)return;
    st.killCooldownUntil=st.now+2.2;st.deadUntil=st.now+.9;st.velY=0;st.fly=false;st.flyUntil=0;
    updatePlayButtons();playAvatarEmote(me,"Death");
    showPlayBanner(msg||"Ouch! Respawning at checkpoint…",1600);sfx("death");buzz(60);
  };
  st.killPlayer=killPlayer;
  const winGame=(text,coinRushGoal)=>{
    if(st.won)return false;
    if(st.timeUp){ /* expired timer: no win, no best time, no badge */
      showPlayBanner("⏰ Time up — win does not count",0);
      $("#playRestart").classList.remove("hidden");
      return false;
    }
    st.won=true;st.timerDone=true;
    const elapsed=Math.round(st.now-st.startReal);
    recordWin(game,{coins:st.coinsGot,timeSec:elapsed,coinRushGoal:!!coinRushGoal});
    showPlayBanner(text||("🏆 You win! Time "+elapsed+"s · Coins "+st.coinsGot),0);
    $("#playRestart").classList.remove("hidden");
    sfx("win");buzz([40,60,40]);
    return true;
  };
  st.winGame=winGame;
  /* Studio script block action, shared by touch / on-join / timer events.
     Returns true when it killed the player (caller stops this frame). */
  const fireScriptBlock=(sb,d)=>{
    if(!sb||!sb.action||sb.action==="none")return false;
    if(sb.action==="coins"){
      const v=clamp(parseInt(sb.value,10)||5,1,999);
      P().coins+=v;save();renderTopbar();
      bumpStat("coinsCollected",v);
      showPlayBanner("+"+v+" coins!",2000);sfx("coin");
    }else if(sb.action==="message"){
      showPlayBanner(sb.text||(d&&d.name)||"Hello!",3000);beep(660,.15);
    }else if(sb.action==="teleport"||sb.action==="teleportSpawn"){
      me.position.copyFrom(spawn);st.velY=0;st.fly=false;updatePlayButtons();
      showPlayBanner("Teleported to spawn",1800);beep(600,.2);
    }else if(sb.action==="kill"){
      killPlayer(sb.text||"Respawning at checkpoint…");return true;
    }else if(sb.action==="win"){
      winGame("🏆 "+(sb.text||"You win!"));
    }
    return false;
  };
  st.fireScriptBlock=fireScriptBlock;
  const scriptSecs=sb=>clamp(parseFloat(sb.seconds)||5,.1,300);
  /* published-world on-join (once, shortly after start) + timer blocks.
     Wall-clock elapsed (now - startReal); pause shifts startReal, so
     paused time does not fire timers. Repeat reschedules from the fire
     moment, so a long stall never bursts. */
  st.scriptTimers=(proj.objects||[])
    .filter(d=>d.visible!==false&&d.scriptBlock&&d.scriptBlock.action&&
      d.scriptBlock.action!=="none"&&(d.scriptBlock.event==="join"||d.scriptBlock.event==="timer"))
    .map(d=>({d,sb:d.scriptBlock,source:d.scriptBlock.event,
      once:d.scriptBlock.event==="join"||d.scriptBlock.repeat===false,
      nextAt:d.scriptBlock.event==="join"?.7:scriptSecs(d.scriptBlock),fired:0}));
  const processScriptTimers=()=>{
    if(!st.scriptTimers.length)return false;
    const elapsed=st.now-st.startReal;
    for(const t of st.scriptTimers){
      if(elapsed<t.nextAt)continue;
      t.fired++;t.nextAt=t.once?Infinity:elapsed+scriptSecs(t.sb);
      if(fireScriptBlock(t.sb,t.d))return true;
    }
    return false;
  };
  const checkBehaviours=dt=>{
    /* doors open near player */
    for(const door of doors){
      const p=door.d.pos||[0,0,0];
      const near=Math.hypot(me.position.x-p[0],me.position.z-p[2])<2.8;
      door.open=clamp(door.open+(near?dt*2.4:-dt*2.4),0,1);
      door.mesh.rotation.y=door.baseRotY+door.open*1.85;
      if(door.solid)door.solid.disabled=door.open>.45;
    }
    applyLava(); /* frozen while paused: render loop returns before here */
    if(processScriptTimers())return;
    if(st.now<st.deadUntil)return;
    if(st.lava&&!st.won&&!st.timeUp){
      const lp=st.lava.zone.d.pos||[0,0,0],lsc=st.lava.zone.d.scale||[1,1,1];
      if(Math.abs(me.position.x-lp[0])<lsc[0]/2+.3&&Math.abs(me.position.z-lp[2])<lsc[2]/2+.3&&
         me.position.y<st.lavaTop+(st.lava.cfg.killBelowOffset||0)){
        killPlayer("The lava caught you! Back to the checkpoint.");return;
      }
    }
    for(const zn of zones){
      const d=zn.d,tags=zn.tags,beh=zn.beh,p=d.pos||[0,0,0],sc=d.scale||[1,1,1];
      const top=p[1]+sc[1]/2;
      /* racing gate: XZ proximity at ANY height, counted in order */
      if(beh.gateIndex!=null&&
         Math.abs(me.position.x-p[0])<sc[0]/2+.45&&Math.abs(me.position.z-p[2])<sc[2]/2+.45){
        if(beh.gateIndex===st.gatesDone+1){
          st.gatesDone++;updateGoalHud();
          showPlayBanner("✔ Gate "+st.gatesDone+"/"+st.gatesTotal,1600);sfx("checkpoint");
        }else if(beh.gateIndex>st.gatesDone+1&&st.now>=st.gateToastUntil){
          st.gateToastUntil=st.now+2.5;
          toast("Gate "+(st.gatesDone+1)+" first!");
        }
      }
      /* kill (incl. sky void below a height) */
      if(tags.has("kill")||beh.kill){
        const inXZ=Math.abs(me.position.x-p[0])<sc[0]/2+.3&&Math.abs(me.position.z-p[2])<sc[2]/2+.3;
        if(beh.onlyBelowY!=null){if(inXZ&&me.position.y<beh.onlyBelowY&&!st.fly){killPlayer("You fell! Back to the checkpoint.");return;}}
        else if(zoneOverlap(zn,.18)){killPlayer("Ouch! Kill brick — back to the checkpoint.");return;}
        continue;
      }
      /* checkpoint */
      if(tags.has("checkpoint")||beh.checkpointIndex!=null){
        if(zoneOverlap(zn,.45)){
          const key=d.id||(p[0]+","+p[2]);
          const rp=beh.respawn?[beh.respawn[0],beh.respawn[1],beh.respawn[2]]:[p[0],top,p[2]];
          const moved=BABYLON.Vector3.Distance(st.respawn,new BABYLON.Vector3(rp[0],rp[1],rp[2]))>.4;
          if(moved||st.checkpointKey!==key){
            st.respawn.set(rp[0],rp[1],rp[2]);st.checkpointKey=key;
            if(!st.visitedCheckpoints.has(key)){
              st.visitedCheckpoints.add(key);
              if(beh.checkpointIndex!==0)bumpStat("checkpoints");
            }
            if(moved&&beh.checkpointIndex!==0){showPlayBanner("✔ "+(beh.label||"Checkpoint")+" saved",1800);sfx("checkpoint");}
          }
        }
        continue;
      }
      /* win pad (racing: locked until every required gate is done) */
      if(tags.has("win")||beh.win){
        if(zoneOverlap(zn,.4)){
          const req=beh.requiresGates||0;
          if(req&&st.gatesDone<req){
            if(st.now>=st.winBlockToastUntil){
              st.winBlockToastUntil=st.now+2.5;
              const left=req-st.gatesDone;
              toast("Finish locked — "+left+" gate"+(left===1?"":"s")+" left");
            }
          }else winGame();
        }
        continue;
      }
      /* trampoline */
      if(tags.has("trampoline")||beh.bounceVelocity){
        if(st.now>=zn.coolUntil&&Math.abs(me.position.x-p[0])<sc[0]/2+.25&&
           Math.abs(me.position.z-p[2])<sc[2]/2+.25&&
           me.position.y>=top-.35&&me.position.y<=top+.85&&st.velY<=2.5&&!st.fly){
          zn.coolUntil=st.now+.8;
          st.velY=beh.bounceVelocity||(d.tagData&&d.tagData.power)||13;
          st.grounded=false;me.position.y=top+.12;
          bumpStat("trampolines");beep(520,.18);showPlayBanner("Boing!",900);
        }
        continue;
      }
      /* fly ring */
      if(tags.has("flyRing")){
        const dist=Math.hypot(me.position.x-p[0],me.position.y+1-p[1],me.position.z-p[2]);
        if(st.now>=zn.coolUntil&&dist<2.1){
          zn.coolUntil=st.now+4;
          const secs=beh.flySeconds||8;
          st.fly=true;st.flyUntil=st.now+secs;st.climb=null;st.crouch=false;
          if(beh.boost)st.boost={x:beh.boost[0]||0,y:beh.boost[1]||0,z:beh.boost[2]||0};
          updatePlayButtons();bumpStat("flyRings");
          showPlayBanner("Flight for "+secs+"s — hold UP to rise",2400);beep(880,.2);
        }
        continue;
      }
      /* sound tone */
      if(tags.has("sound")||d.type==="sound"){
        const dist=Math.hypot(me.position.x-p[0],me.position.z-p[2]);
        if(st.now>=zn.coolUntil&&dist<2.3){
          zn.coolUntil=st.now+1.3;
          beep((d.tagData&&d.tagData.tone)||660,.35);
        }
        continue;
      }
      /* Studio script block on touch: fire once per touch — the player
         must step off the pad and back on before it can fire again.
         The pad dims while spent so the state is visible. */
      const sb=d.scriptBlock;
      if(sb&&sb.action&&sb.action!=="none"&&(!sb.event||sb.event==="touch")){
        const touching=zoneOverlap(zn,.4);
        if(!touching&&zn.inside){
          zn.inside=false;
          if(zn.padAlpha!=null&&zn.mesh&&zn.mesh.material){
            zn.mesh.material.alpha=zn.padAlpha;zn.padAlpha=null;}
        }
        if(touching&&!zn.inside){
        zn.inside=true;zn.firedUntil=st.now+4;
        if(zn.mesh&&zn.mesh.material&&zn.padAlpha==null){
          zn.padAlpha=zn.mesh.material.alpha;
          zn.mesh.material.alpha=Math.min(zn.padAlpha,.3);}
        if(fireScriptBlock(sb,d))return;
        }
      }
    }
    /* timer + coin goal */
    if(st.timeLeft!=null&&!st.timerDone&&!st.won){
      /* wall-clock countdown (same clock as lava + script timers, so a
         slow frame rate cannot stretch the limit; pause shifts
         startReal, so paused time still does not count) */
      st.timeLeft=rules.timeLimitSec-(st.now-st.startReal)+(st.timerBonus||0);
      const tEl=$("#playTimer");
      if(tEl)tEl.textContent=Math.max(0,Math.ceil(st.timeLeft))+"s";
      if(st.timeLeft<=0){
        /* expiry wins the frame: from here winGame is blocked, so no
           win / best time / badge can be recorded after time up */
        st.timerDone=true;st.timeUp=true;st.timeLeft=0;
        if(tEl)tEl.textContent="0s";
        /* short banner: Play again / Respawn / ✕ buttons are the options,
           and a long banner would slide under the Play again button */
        showPlayBanner("⏰ Time up! Play again, Respawn or ✕",0);
        $("#playRestart").classList.remove("hidden");sfx("death");buzz(60);
      }else if(rules.coinGoal&&st.coinsGot>=rules.coinGoal){
        winGame("🏆 Goal reached! "+st.coinsGot+" coins with "+Math.ceil(st.timeLeft)+"s left",true);
      }
    }
    /* ring flight expiry */
    if(st.fly&&st.flyUntil&&st.now>=st.flyUntil){
      st.fly=false;st.flyUntil=0;st.velY=0;updatePlayButtons();
      showPlayBanner("Flight ended",1400);
    }
  };
  st.checkBehaviours=checkBehaviours;

  /* Camera collision: keep the whole player in view — if a wall or
     building sits between the orbit camera and the player (e.g. the
     arena wall right behind the Coin Rush spawn), pull the camera in
     along its orbit until the line of sight to the player's feet is
     clear. Standing surfaces (top at/below the feet) never block. */
  const camTargetPos=()=>{
    const head=new BABYLON.Vector3(me.position.x,me.position.y+1.7,me.position.z);
    const feet=new BABYLON.Vector3(me.position.x,me.position.y+.25,me.position.z);
    const near=solids.filter(s=>!s.disabled&&s.top>me.position.y+.08&&
      s.maxX>me.position.x-13&&s.minX<me.position.x+13&&
      s.maxZ>me.position.z-13&&s.minZ<me.position.z+13);
    const blocked=(from,to)=>{
      for(let i=1;i<16;i++){
        const t=i/16;
        const px=from.x+(to.x-from.x)*t,py=from.y+(to.y-from.y)*t,pz=from.z+(to.z-from.z)*t;
        if(Math.hypot(px-to.x,pz-to.z)<.8)continue; /* ignore the player's own spot */
        for(const s of near){
          if(px>s.minX-.22&&px<s.maxX+.22&&pz>s.minZ-.22&&pz<s.maxZ+.22&&
             py>(s.bottom==null?0:s.bottom)-.15&&py<s.top+.15)return true;
        }
      }
      return false;
    };
    for(let dist=8.5;dist>=2;dist-=.5){
      const cx=me.position.x-Math.sin(st.yaw)*Math.cos(st.pitch)*dist;
      const cz=me.position.z-Math.cos(st.yaw)*Math.cos(st.pitch)*dist;
      const cy=Math.max(me.position.y+1.8+Math.sin(st.pitch)*dist,me.position.y+1.2);
      const pos=new BABYLON.Vector3(cx,cy,cz);
      if(dist===2||(!blocked(pos,feet)&&!blocked(pos,head)))return pos;
    }
    return head;
  };
  st.camTargetPos=camTargetPos;
  cam.position.copyFrom(camTargetPos()); /* correct framing from frame one */
  cam.setTarget(me.position.add(new BABYLON.Vector3(0,1.7,0)));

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
        r.target.set(d.x,d.y,d.z);r.yaw=d.yaw||0;r.speed=d.speed||0;r.clip=d.clip||null;r.last=Date.now();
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
  const kd=e=>{st.keys[e.code]=true;if(e.code==="Space")e.preventDefault();
    if((e.code==="Escape"||e.code==="KeyP")&&!e.repeat)setPaused(!st.paused);
    if(st.paused)return;
    if(e.code==="KeyF"&&!e.repeat)toggleFly();
    if(e.code==="KeyC"&&!e.repeat)toggleCrouch();};
  const ku=e=>{st.keys[e.code]=false;};
  window.addEventListener("keydown",kd);window.addEventListener("keyup",ku);
  st.cleanup=()=>{window.removeEventListener("keydown",kd);window.removeEventListener("keyup",ku);};
  let drag=null;
  canvas.addEventListener("pointerdown",e=>{drag={x:e.clientX,y:e.clientY,id:e.pointerId};});
  canvas.addEventListener("pointermove",e=>{if(drag&&e.pointerId===drag.id){
    const sens=(P().settings.camSens||1);
    st.yaw-=(e.clientX-drag.x)*.008*sens;st.pitch=clamp(st.pitch+(e.clientY-drag.y)*.006*sens,-.15,1.15);
    drag.x=e.clientX;drag.y=e.clientY;}});
  canvas.addEventListener("pointerup",()=>drag=null);
  canvas.addEventListener("pointercancel",()=>drag=null);

  engine.runRenderLoop(()=>{
    if(st.paused){scene.render();return;}
    const rawDt=engine.getDeltaTime()/1000;
    const dt=Math.min(rawDt,.05);st.t+=dt;
    st.dtReal=Math.min(rawDt,.5);st.now=performance.now()/1000;
    const dead=st.now<st.deadUntil;
    if(st.deadUntil&&!dead){st.deadUntil=0;respawnAtCheckpoint();}
    let ix=dead?0:st.joy.x,iz=dead?0:st.joy.y;
    const keyMove=st.keys.KeyW||st.keys.ArrowUp||st.keys.KeyS||st.keys.ArrowDown||
      st.keys.KeyA||st.keys.ArrowLeft||st.keys.KeyD||st.keys.ArrowRight;
    if(!dead){
      if(st.keys.KeyW||st.keys.ArrowUp)iz-=1; if(st.keys.KeyS||st.keys.ArrowDown)iz+=1;
      if(st.keys.KeyA||st.keys.ArrowLeft)ix-=1; if(st.keys.KeyD||st.keys.ArrowRight)ix+=1;
    }
    const mag=Math.hypot(ix,iz);
    const running=st.keys.ShiftLeft||st.keys.ShiftRight;
    let speed=0;
    /* water / ladder volumes */
    const waterVol=waters.find(w=>me.position.x>w.minX&&me.position.x<w.maxX&&
      me.position.z>w.minZ&&me.position.z<w.maxZ&&me.position.y<(w.top==null?.4:w.top)+.55&&
      me.position.y>(w.top==null?.4:w.top)-1.8);
    st.swim=!!waterVol&&!st.fly;st.waterTop=waterVol?waterVol.top:.25;
    if(!st.climb&&!st.fly){
      const lad=ladders.find(l=>me.position.x>l.minX-.55&&me.position.x<l.maxX+.55&&
        me.position.z>l.minZ-.55&&me.position.z<l.maxZ+.55&&
        me.position.y<l.top-.2&&me.position.y>l.top-6);
      if(lad&&(iz<-.35||st.jumpHeld))st.climb=lad;
    }
    if(mag>.12&&!st.climb){
      const m=Math.min(mag,1);
      ix/=Math.max(mag,1);iz/=Math.max(mag,1);
      const sin=Math.sin(st.yaw),cos=Math.cos(st.yaw);
      const wx=ix*cos-iz*sin, wz=-ix*sin-iz*cos;
      speed=(st.fly?7.5:st.swim?3.4:st.crouch?2:
        keyMove?(running?6.8:4.2):2+4.6*m)*(st.fly?1:walkFactor); /* partial tilt = Walk, full = Run */
      me.position.x=clamp(me.position.x+wx*speed*dt,-66,66);
      me.position.z=clamp(me.position.z+wz*speed*dt,-66,66);
      me.rotation.y=Math.atan2(wx,wz);
      if(!st.fly&&!st.swim)for(const s of solids){if(s.disabled)continue;
        if(me.position.y<s.top-.45&&me.position.x>s.minX-.32&&me.position.x<s.maxX+.32&&me.position.z>s.minZ-.32&&me.position.z<s.maxZ+.32){
          const dxl=me.position.x-(s.minX-.32),dxr=(s.maxX+.32)-me.position.x;
          const dzl=me.position.z-(s.minZ-.32),dzr=(s.maxZ+.32)-me.position.z;
          const mm=Math.min(dxl,dxr,dzl,dzr);
          if(mm===dxl)me.position.x=s.minX-.32;else if(mm===dxr)me.position.x=s.maxX+.32;
          else if(mm===dzl)me.position.z=s.minZ-.32;else me.position.z=s.maxZ+.32;
        }
      }
    }
    if(st.boost&&!dead){
      me.position.x=clamp(me.position.x+st.boost.x*dt,-66,66);
      me.position.z=clamp(me.position.z+st.boost.z*dt,-66,66);
      if(st.fly)me.position.y=clamp(me.position.y+st.boost.y*dt,0,42);
      const decay=Math.max(0,1-dt*1.4);
      st.boost.x*=decay;st.boost.y*=decay;st.boost.z*=decay;
      if(Math.hypot(st.boost.x,st.boost.z)<.15)st.boost=null;
    }
    /* floor under player */
    let floor=0,floorKind=null;
    for(const s of solids){
      if(s.disabled)continue;
      if(me.position.x>s.minX-.25&&me.position.x<s.maxX+.25&&me.position.z>s.minZ-.25&&me.position.z<s.maxZ+.25)
        if(s.top<=me.position.y+.55&&s.top>floor){floor=s.top;floorKind=s.kind;}
    }
    st.onSeat=st.grounded&&floorKind==="seat";
    const upHeld=st.jumpHeld||st.keys.Space||st.flyUpHeld;
    const downHeld=st.flyDownHeld||running;
    if(dead){st.velY=0;}
    else if(st.fly){
      st.velY=(upHeld?5.2:0)-(downHeld?5.2:0);
      me.position.y=clamp(me.position.y+st.velY*dt,floor,42);
      st.grounded=me.position.y<=floor+.01;
    }else if(st.climb&&(me.position.x<st.climb.minX-1.2||me.position.x>st.climb.maxX+1.2||
        me.position.z<st.climb.minZ-1.2||me.position.z>st.climb.maxZ+1.2)){
      st.climb=null;st.velY=0;
      st.velY-=21*dt;me.position.y+=st.velY*dt;
      if(me.position.y<=floor){me.position.y=floor;st.velY=0;st.grounded=true;}else st.grounded=false;
    }else if(st.climb){
      const lad=st.climb;
      me.rotation.y=Math.atan2(lad.cx-me.position.x,lad.cz-me.position.z);
      const climbDir=(iz<-.2||st.jumpHeld)?1:iz>.35?-1:0;
      me.position.y+=climbDir*3*dt;
      st.velY=0;st.grounded=false;
      if(me.position.y>=lad.top){me.position.y=lad.top;st.climb=null;st.grounded=true;}
      else if(me.position.y<=0){me.position.y=0;st.climb=null;st.grounded=true;}
      else if(Math.abs(ix)>.75&&Math.abs(iz)<.3)st.climb=null; /* step off sideways */
    }else if(st.swim){
      if(upHeld){st.velY=5.4;st.swim=false;me.position.y+=st.velY*dt;}
      else{
        st.velY*=.8;
        me.position.y+=(Math.max(.05,(st.waterTop||.25)-.2)-me.position.y)*Math.min(1,dt*4);
      }
      st.grounded=false;
    }else{
      if(upHeld&&st.grounded&&!st.crouch&&!dead){st.velY=jumpVel;st.grounded=false;sfx("jump");}
      st.velY-=21*dt;me.position.y+=st.velY*dt;
      if(me.position.y<=floor){me.position.y=floor;st.velY=0;st.grounded=true;}else st.grounded=false;
    }
    if(me.position.y<-6&&!dead)respawnAtCheckpoint("Back to the checkpoint");
    /* clip state machine */
    const u=me.userData;
    if(speed>.4&&!dead&&u.anim&&u.anim.emote){u.anim.emote=null;u.anim.emoteToken++;}
    let clip;
    if(dead)clip=null; /* Death emote owns pose */
    else if(st.fly)clip="Fly";
    else if(st.climb)clip="Climb";
    else if(st.swim)clip="Swim";
    else if(u.anim&&u.anim.emote)clip=null; /* Sit emote owns pose */
    else if(!st.grounded)clip=st.velY>1.4?"Jump":"Fall";
    else if(st.crouch)clip="Crouch";
    else if(st.onSeat&&speed<.4)clip="Sit";
    else if(speed>4.6)clip="Run";
    else if(speed>.4)clip="Walk";
    else clip="Idle";
    st.clip=clip||(u.anim&&u.anim.emote)||"Idle";
    animateAvatar(me,st.t,speed,!st.grounded,clip||undefined);
    /* coins */
    for(const c of coins){
      if(c.taken)continue;
      c.mesh.rotation.z+=dt*3;c.mesh.position.y=c.baseY+Math.sin(st.t*2.4+c.baseY)*.12;
      if(BABYLON.Vector3.Distance(me.position.clone().add(new BABYLON.Vector3(0,1,0)),c.mesh.position)<1.25){
        c.taken=true;c.mesh.setEnabled(false);st.coinsGot++;
        P().coins+=1;save();renderTopbar();bumpStat("coinsCollected");
        updateBest(game.id,st.coinsGot,null,false);
        $("#playCoins").textContent="Coins "+st.coinsGot+" / "+coins.length;
        sfx("coin");buzz(15); /* coin count is in the play HUD — no toast over the game */
      }
    }
    checkBehaviours(dt);
    /* camera follow (collision-aware: pulls in instead of clipping walls) */
    const camGoal=camTargetPos();
    const headDist=Math.hypot(cam.position.x-me.position.x,cam.position.z-me.position.z);
    const goalDist=Math.hypot(camGoal.x-me.position.x,camGoal.z-me.position.z);
    BABYLON.Vector3.LerpToRef(cam.position,camGoal,goalDist<headDist-.4?.55:.22,cam.position);
    cam.setTarget(me.position.add(new BABYLON.Vector3(0,1.7,0)));
    /* remotes */
    const now=Date.now();
    for(const [id,r] of st.remotes){
      if(now-r.last>7000){r.root.dispose();st.remotes.delete(id);updateRoomUI();continue;}
      BABYLON.Vector3.LerpToRef(r.root.position,r.target,.25,r.root.position);
      r.root.rotation.y=r.yaw;animateAvatar(r.root,st.t,r.speed,false,r.clip||undefined);
    }
    /* publish presence */
    if(st.mqtt&&st.mqtt.alive&&now-st.lastPub>130){
      st.lastPub=now;
      st.mqtt.publish("nexaplay/room/"+st.room,JSON.stringify({kind:"pos",id:st.myId,
        name:P().username,avatar:P().avatar,
        x:+me.position.x.toFixed(2),y:+me.position.y.toFixed(2),z:+me.position.z.toFixed(2),
        yaw:+me.rotation.y.toFixed(2),speed,clip:st.clip}));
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
  $("#pauseWrap").classList.add("hidden");
  if(!play){$("#playLoading").classList.add("hidden");$("#playWrap").classList.add("hidden");return;}
  play.paused=false;
  updateBest(play.game.id,play.coinsGot,null,false);
  hidePlayBanner();$("#playRestart").classList.add("hidden");$("#playHud").classList.add("hidden");
  if(play.mqtt){play.mqtt.publish("nexaplay/room/"+play.room,JSON.stringify({kind:"bye",id:play.myId}));play.mqtt.disconnect();}
  play.cleanup&&play.cleanup();
  play.engine.dispose();play=null;window.__nexaplayPlay=null;
  $("#playLoading").classList.add("hidden");
  $("#playWrap").classList.add("hidden");
  renderAll();
}
function roomCodeGen(){const ch="ABCDEFGHJKMNPQRSTUVWXYZ23456789";let s="";for(let i=0;i<6;i++)s+=ch[Math.floor(Math.random()*ch.length)];return s;}

/* play action buttons: Fly / Crouch / Sit (Up/Down while flying) */
function updatePlayButtons(){
  const fly=!!(play&&play.fly),crouch=!!(play&&play.crouch);
  const fb=$("#flyBtn"),cb=$("#crouchBtn"),sb=$("#sitBtn"),jb=$("#jumpBtn");
  if(!fb)return;
  fb.textContent=fly?"Land":"Fly";fb.classList.toggle("on",fly);
  /* rules.allowFly:false hides the FREE Fly button; ring-granted flight
     still works and keeps its Land button while airborne */
  fb.classList.toggle("hidden",!!(play&&play.rules&&play.rules.allowFly===false&&!fly));
  cb.textContent=fly?"▼ Down":"Crouch";cb.classList.toggle("on",crouch&&!fly);
  sb.textContent=fly?"▲ Up":"Sit";
  jb.textContent=fly?"UP":"JUMP";
}
function toggleFly(){
  if(!play)return;
  if(!play.fly&&play.rules&&play.rules.allowFly===false){
    toast("Free flight is off in this game");return;}
  play.fly=!play.fly;play.climb=null;play.velY=0;play.flyUntil=0;
  if(play.fly){play.crouch=false;toast("Flying — hold UP / ▼ Down");}
  updatePlayButtons();beep(play.fly?760:520,.08);
}
function toggleCrouch(){
  if(!play||play.fly)return;
  play.crouch=!play.crouch;updatePlayButtons();beep(560,.06);
}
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
  $("#flyBtn").addEventListener("click",e=>{e.preventDefault();toggleFly();});
  const cb=$("#crouchBtn"),sb=$("#sitBtn");
  cb.addEventListener("pointerdown",e=>{e.preventDefault();
    if(play&&play.fly)play.flyDownHeld=true;else toggleCrouch();});
  ["pointerup","pointercancel","pointerleave"].forEach(ev=>
    cb.addEventListener(ev,()=>{if(play)play.flyDownHeld=false;}));
  sb.addEventListener("pointerdown",e=>{e.preventDefault();
    if(!play)return;
    if(play.fly){play.flyUpHeld=true;return;}
    if(play.grounded&&playAvatarEmote(play.me,"Sit"))beep(620,.07);
    else if(!play.me.userData.anim)toast("Character is still loading");});
  ["pointerup","pointercancel","pointerleave"].forEach(ev=>
    sb.addEventListener(ev,()=>{if(play)play.flyUpHeld=false;}));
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
function closeStudio(project,publish,thumbnail){
  if(studioWorld){
    if(project&&Array.isArray(project.objects)){
      studioWorld.project=project;
      if(project.thumbnail)studioWorld.thumb=project.thumbnail;
      else if(thumbnail)studioWorld.thumb=thumbnail;
      if(project.projectName&&project.projectName.trim())studioWorld.name=project.projectName.trim().slice(0,40);
      if(project.game){
        if(project.game.description)studioWorld.desc=String(project.game.description).slice(0,200);
        if(project.game.genre&&CATS.includes(project.game.genre))studioWorld.category=project.game.genre;
      }
    }
    if(publish&&!studioWorld.published){
      studioWorld.published=true;
      notify("Your world \""+studioWorld.name+"\" is now published.");
      bumpStat("worldsPublished");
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
  if(d.type==="nexaplay-studio-close")closeStudio(d.project,false,d.thumbnail);
  else if(d.type==="nexaplay-studio-publish")closeStudio(d.project,true,d.thumbnail);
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
  if(window.firebase&&window.firebase.auth&&window.firebase.firestore)return cb(true);
  const base="https://www.gstatic.com/firebasejs/10.12.2/";
  const add=(src,next)=>{
    const s=document.createElement("script");s.src=base+src;
    s.onload=()=>next(true);s.onerror=()=>next(false);
    document.head.appendChild(s);
  };
  const loadAuth=()=>{
    if(window.firebase&&window.firebase.auth)return loadFirestore();
    add("firebase-auth-compat.js",ok=>ok?loadFirestore():cb(false));
  };
  const loadFirestore=()=>{
    if(window.firebase&&window.firebase.firestore)return cb(true);
    /* Firestore is optional: if it fails to load, Auth + local save still work */
    add("firebase-firestore-compat.js",()=>cb(!!(window.firebase&&window.firebase.auth)));
  };
  if(window.firebase)return loadAuth();
  add("firebase-app-compat.js",ok=>ok?loadAuth():cb(false));
}
/* ---------- cloud save (Firestore users/{uid}, graceful local fallback) ---------- */
let cloudTimer=null,cloudApplying=false,cloudToastShown=false,cloudLoadedUid=null,cloudLoadingUid=null;
let cloudState={status:"off",error:"",lastSaved:0,lastLoaded:0,note:""};
function cloudStatusText(){
  const p=P();
  if(!p||!p.googleUid)return "Sign in with Google to save to the cloud. Guest progress stays on this phone.";
  if(cloudState.status==="saved")return "Saved to cloud"+(cloudState.lastSaved?" · "+timeAgo(cloudState.lastSaved)+" ago":"")+".";
  if(cloudState.status==="saving")return "Saving to cloud…";
  if(cloudState.status==="loaded")return "Loaded from cloud. Changes save automatically.";
  if(cloudState.status==="error"){
    if(/permission|PERMISSION_DENIED/i.test(cloudState.error))
      return "Cloud save is blocked by Firestore rules, so progress is saved on this phone only. The owner needs to allow users/{uid} in Firebase → Firestore → Rules.";
    return "Cloud save could not reach the cloud, saved on this phone. ("+cloudState.error+")";
  }
  if(cloudState.note)return cloudState.note;
  return "Cloud save is on for your Google account.";
}
function cloudError(e,showToast){
  const code=(e&&e.code)||(e&&e.message)||"unknown error";
  cloudState={status:"error",error:String(code),lastSaved:cloudState.lastSaved,
    lastLoaded:cloudState.lastLoaded,note:""};
  console.warn("[NexaPlay cloud save]",code,e);
  if(showToast&&!cloudToastShown){
    cloudToastShown=true;
    toast(/permission|PERMISSION_DENIED/i.test(String(code))
      ?"Cloud save is blocked by Firestore rules — saved on this phone"
      :"Cloud save could not reach the cloud — saved on this phone","error");
  }
  return false;
}
function cloudDb(){
  if(!window.firebase||!window.firebase.firestore)return null;
  if(!window.firebase.apps.length)window.firebase.initializeApp(NEXAPLAY_FIREBASE_CONFIG);
  return window.firebase.firestore();
}
function cloudPayload(p){
  /* subset only: moments photos/chats stay local (Firestore doc size limit) */
  return {
    username:p.username,coins:p.coins,avatar:p.avatar,settings:p.settings,
    worlds:p.worlds,friends:p.friends,favorites:p.favorites,likes:p.likes,
    ratings:p.ratings,playCounts:p.playCounts,recent:p.recent,
    communities:p.communities,inventory:p.inventory,notifications:p.notifications,
    badges:p.badges,stats:p.stats,best:p.best,knownRooms:p.knownRooms,
    outfits:p.outfits,ownedEmotes:p.ownedEmotes,daily:p.daily,
    partyCode:p.partyCode||null,updatedAt:p.updatedAt||Date.now()
  };
}
function scheduleCloudSave(){
  if(cloudApplying)return;
  const p=(typeof S!=="undefined"&&S)?P():null;
  if(!p||!p.googleUid||cloudLoadedUid!==p.googleUid)return; /* never push before first load */
  clearTimeout(cloudTimer);
  const prof=p;
  cloudTimer=setTimeout(()=>{cloudSave(false,prof);},2500);
}
async function cloudSave(manual,prof){
  const p=prof||P();
  if(!p||!p.googleUid)return false;
  let db=null;
  try{db=cloudDb();}catch(e){return cloudError(e,true);}
  if(!db)return cloudError(new Error("firestore-unavailable"),true);
  cloudState.status="saving";
  try{
    let payload=cloudPayload(p),note="";
    /* Firestore documents cap at 1MB. Huge Studio worlds stay on the
       phone instead of making the whole save fail. */
    if(JSON.stringify(payload).length>850000){
      payload=Object.assign({},payload);delete payload.worlds;
      note="Saved to cloud. Your worlds are too large for cloud save, so worlds stay on this phone.";
    }
    await Promise.race([
      db.collection("users").doc(p.googleUid).set(
        {profile:payload,username:p.username,updatedAt:payload.updatedAt},{merge:true}),
      new Promise((_,rej)=>setTimeout(()=>rej(Object.assign(
        new Error("cloud save timed out"),{code:"unavailable"})),12000))
    ]);
    cloudState={status:"saved",error:"",lastSaved:Date.now(),
      lastLoaded:cloudState.lastLoaded,note};
    cloudLoadedUid=p.googleUid;
    return true;
  }catch(e){return cloudError(e,true);}
}
async function cloudLoad(p,baseTs){
  if(!p||!p.googleUid)return false;
  if(cloudLoadedUid===p.googleUid)return true;
  if(cloudLoadingUid===p.googleUid)return false;
  cloudLoadingUid=p.googleUid;
  /* Compare against the profile as it was at sign-in. A tap during the
     load bumps updatedAt; comparing against that would wrongly treat
     stale local data as newer and overwrite the cloud copy. */
  const localTs=(baseTs!=null?baseTs:(p.updatedAt||0));
  let db=null;
  try{db=cloudDb();}catch(e){cloudLoadingUid=null;return cloudError(e,true);}
  if(!db){cloudLoadingUid=null;return cloudError(new Error("firestore-unavailable"),true);}
  try{
    const snap=await Promise.race([
      db.collection("users").doc(p.googleUid).get(),
      new Promise((_,rej)=>setTimeout(()=>rej(Object.assign(
        new Error("cloud load timed out"),{code:"unavailable"})),12000))
    ]);
    cloudLoadingUid=null;
    if(!snap.exists){cloudLoadedUid=p.googleUid;return cloudSave(false,p);}
    const data=snap.data()||{};
    const cloud=data.profile||{};
    const cloudTs=cloud.updatedAt||data.updatedAt||0;
    if(cloudTs>localTs){
      cloudApplying=true;
      const keep={id:p.id,googleUid:p.googleUid,email:p.email,photoURL:p.photoURL,
        avatarThumb:p.avatarThumb,moments:p.moments,chats:p.chats,unread:p.unread,
        createdAt:p.createdAt};
      Object.assign(p,cloud,keep);
      ensureProfile(p);
      p.updatedAt=cloudTs;
      try{localStorage.setItem(LS,JSON.stringify(S));}catch(e){}
      cloudApplying=false;
      cloudLoadedUid=p.googleUid;
      cloudState={status:"loaded",error:"",lastSaved:cloudState.lastSaved,
        lastLoaded:Date.now(),note:""};
      renderAll();
      toast("Cloud save loaded");
      return true;
    }
    cloudLoadedUid=p.googleUid;
    cloudState={status:"saved",error:"",lastSaved:cloudState.lastSaved,
      lastLoaded:Date.now(),note:""};
    return cloudSave(false,p);
  }catch(e){cloudApplying=false;cloudLoadingUid=null;return cloudError(e,true);}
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
  const baseTs=p.updatedAt||0;
  const alreadyActive=S.activeId===p.id&&!$("#app").classList.contains("hidden");
  S.activeId=p.id;
  try{localStorage.setItem(LS,JSON.stringify(S));}catch(e){}
  if(!alreadyActive){
    onlineFriends.clear();
    if(presenceMQTT)presenceMQTT.disconnect();
    if(dmMQTT)dmMQTT.disconnect();
    closeAllPages();closeDrawer();enterApp();
    toast("Signed in as "+p.username);
  }else renderAll();
  if(cloudLoadedUid!==user.uid)cloudLoad(p,baseTs);
}
function signOutGoogle(){
  googleSigningOut=true;cloudState={status:"off",error:"",lastSaved:0,lastLoaded:0,note:""};cloudToastShown=false;cloudLoadedUid=null;cloudLoadingUid=null;clearTimeout(cloudTimer);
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
  $("#pauseBtn").onclick=()=>setPaused(true);
  $("#pauseResume").onclick=()=>setPaused(false);
  $("#pauseRespawn").onclick=()=>{setPaused(false);
    if(play&&play.respawnAtCheckpoint)play.respawnAtCheckpoint("Respawned at checkpoint");};
  $("#pauseSound").onclick=()=>{
    const p=P();p.settings.sound=!p.settings.sound;save();
    $("#pauseSound").textContent="Sound: "+(p.settings.sound?"On":"Off");
    if(p.settings.sound)sfx("buy");
  };
  $("#pauseLeave").onclick=()=>{setPaused(false);exitPlay();};
  /* moments fullscreen viewer */
  $("#mvClose").onclick=closeMomentViewer;
  $("#mvLike").onclick=()=>{
    const m=P().moments.find(x=>x.id===mvId);if(!m)return;
    likeMoment(m,false);refreshMomentViewer();renderMoments();
  };
  $("#mvShare").onclick=()=>{
    const m=P().moments.find(x=>x.id===mvId);if(m)shareMoment(m);
  };
  $("#mvComments").onclick=()=>{
    const id=mvId;closeMomentViewer();goto("moments");
    setTimeout(()=>{const c=$("#comments-"+id);
      if(c){c.classList.remove("hidden");c.scrollIntoView({behavior:"smooth"});}},80);
  };
  $("#mvPlay").onclick=()=>{
    const m=P().moments.find(x=>x.id===mvId);
    const g=m&&m.worldId?findGame(m.worldId):null;
    if(g){closeMomentViewer();startPlay(g,null);}
  };
  let mvTap=0;
  $("#mvStage").addEventListener("click",()=>{
    const now=Date.now();
    if(now-mvTap<350){
      mvTap=0;
      const m=P().moments.find(x=>x.id===mvId);if(!m)return;
      heartBurst($("#mvStage"));likeMoment(m,true);
      refreshMomentViewer();renderMoments();
    }else mvTap=now;
  });
  $("#respawnBtn").onclick=()=>{if(play&&play.respawnAtCheckpoint){sfx("click");play.respawnAtCheckpoint("Respawned at checkpoint");}};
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
    else if(play.room)toast("You are offline — the message did not reach your friend","error");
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
    openPage,closePage,profile:P,exportCode,importCode,switchTo,playAvatarEmote,setAvatarClip,
    allGames,findGame,openSheet,pageProfile,pageSearch,checkBadges,bumpStat,
    cloudSave,cloudLoad,get cloudState(){return cloudState;},save,
    claimDaily,dailyState,sfx,setPaused,openMomentViewer,closeMomentViewer,
    makeProfileCard,EMOTES,ITEMS,buyEmote,resendUnsent,
    get dmMQTT(){return dmMQTT;}};
}
boot();
