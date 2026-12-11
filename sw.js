// Service worker Scan Kartu Perdana
const CACHE='scan-perdana-v1';
const LOCAL=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png','icon-maskable.png'];
const LIBS=[
  'https://cdn.jsdelivr.net/npm/jsqr@1.4.0/dist/jsQR.js',
  'https://cdn.jsdelivr.net/npm/@zxing/library@0.21.3/umd/index.min.js'
];

self.addEventListener('install',e=>{
  e.waitUntil(caches.open(CACHE).then(async c=>{
    await c.addAll(LOCAL);
    await Promise.allSettled(LIBS.map(u=>c.add(u)));
    await self.skipWaiting();
  }));
});

self.addEventListener('activate',e=>{
  e.waitUntil(caches.keys()
    .then(keys=>Promise.all(keys.filter(k=>k.startsWith('scan-perdana-')&&k!==CACHE).map(k=>caches.delete(k))))
    .then(()=>self.clients.claim()));
});

async function save(req,res){
  if(res.ok||res.type==='opaque')(await caches.open(CACHE)).put(req,res.clone());
  return res;
}

self.addEventListener('fetch',e=>{
  const req=e.request;
  if(req.method!=='GET')return;
  if(LIBS.includes(req.url)){
    // pustaka versinya tetap: pakai simpanan dulu
    e.respondWith(caches.match(req.url).then(hit=>hit||fetch(req).then(r=>save(req,r))));
  }else if(new URL(req.url).origin===location.origin){
    // file aplikasi: ambil yang terbaru, pakai simpanan kalau offline
    e.respondWith(fetch(req,{cache:'no-cache'}).then(r=>save(req,r))
      .catch(()=>caches.match(req,{ignoreSearch:true})));
  }
});
