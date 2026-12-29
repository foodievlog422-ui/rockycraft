const CACHE="nexaplay-v4";
const ASSETS=[".","index.html","style.css","app.js","games.js","studio.html","studio.css","studio.js","manifest.json","icon.svg","icon-192.png","icon-512.png","vendor/babylon.js","vendor/babylonjs.loaders.min.js","character-data.js","character2-data.js","thumbs-data.js"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting()));});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener("fetch",e=>{if(e.request.method!=="GET")return;
  e.respondWith(fetch(e.request).then(r=>{const copy=r.clone();caches.open(CACHE).then(c=>c.put(e.request,copy));return r;}).catch(()=>caches.match(e.request)));});
