// Офлайн для «Картуза». З інтернетом гра завжди береться свіжа, а збережена копія лише запасна,
// тому стара версія не застрягає. Якщо мережа мовчить 4 секунди, відкривається копія.
const C="kartuz-1",FONTS="https://fonts.googleapis.com/css2?family=Unbounded:wght@600;800&family=Manrope:wght@400;600;800&display=swap";
const put=(k,r)=>caches.open(C).then(c=>c.put(k,r));
async function fonts(){const r=await fetch(FONTS);if(!r.ok)return;const css=await r.clone().text();await put(FONTS,r);
  await Promise.all([...css.matchAll(/url\((https:[^)]+)\)/g)].map(async m=>{const f=await fetch(m[1]);if(f.ok)await put(m[1],f)}))}
self.addEventListener("install",e=>{self.skipWaiting();
  e.waitUntil(caches.open(C).then(c=>c.addAll(["./","manifest.webmanifest","icon-192.png","icon-180.png"].map(u=>new Request(u,{cache:"no-cache"})))).then(()=>fonts().catch(()=>{})))});
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith("kartuz-")&&k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
async function page(req){const net=fetch(req.url,{cache:"no-cache"}).then(async r=>{if(r.ok)await put("./",r.clone());return r});net.catch(()=>{});
  const old=await caches.match("./");if(!old)return net;
  return Promise.race([net.catch(()=>old),new Promise(ok=>setTimeout(()=>ok(old),4000))]).then(r=>r.ok?r:old)}
self.addEventListener("fetch",e=>{const q=e.request,u=new URL(q.url);if(q.method!=="GET")return;
  if(q.mode==="navigate")return e.respondWith(page(q));
  if(/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname))return e.respondWith(caches.match(q.url).then(r=>r||fetch(q)));
  if(u.origin===location.origin)e.respondWith(fetch(q).catch(()=>caches.match(q.url).then(r=>r||Response.error())))});
