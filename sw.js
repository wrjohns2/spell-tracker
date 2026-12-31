// Keeps a full copy of the app on the device, so it opens with no connection.
const V='spell-tracker-777bd153',FILES=["./", "app.css", "app.js", "cond.js", "fonts/400.woff2", "fonts/400i.woff2", "fonts/700.woff2", "icon-180.png", "icon-192.png", "icon-512.png", "import.js", "items.json", "manifest.webmanifest", "paste.js", "pdf.min.js", "pdf.worker.min.js", "rules.js", "sheet.js", "shot.js", "spells.json"];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'}))))));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('spell-tracker-')&&x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('message',e=>{if(e.data==='go')self.skipWaiting()});
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
 if(u.pathname.includes('/ocr7/')){e.respondWith(caches.open('spell-reader-7').then(async c=>{const k=await c.match(e.request);if(k)return k;const r=await fetch(e.request);if(r.ok)await c.put(e.request,r.clone());return r}));return}
 e.respondWith(caches.open(V).then(c=>c.match(e.request.mode==='navigate'?'./':e.request,{ignoreSearch:true})).then(r=>r||fetch(e.request)))});
