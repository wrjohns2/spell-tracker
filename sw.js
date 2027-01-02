// Keeps a full copy of the app on the device, so it opens with no connection.
const V='spell-tracker-e7bc85ab',FILES={"./": "deaa48298eb51b31", "app.css": "05b25efa4314a2ed", "app.js": "10ff181dfdf9d7af", "beasts.json": "3d2141395e4ca563", "cond.js": "b3d503f5080aefa6", "data.js": "123fb3f8a2c80839", "entry.js": "c837b607e9b0a776", "fonts/400.woff2": "47874c3b91047e45", "fonts/400i.woff2": "000a643788b90c51", "fonts/700.woff2": "beefa9e2827a001e", "icon-180.png": "801b9f32cd9bfb2e", "icon-192.png": "a8317150d5c0da89", "icon-512.png": "d728691f75d2c01e", "import.js": "30528d7686e1b562", "items.json": "656529ad6190fb70", "manifest.webmanifest": "9bc6685dd0093eec", "notes.js": "0bc202958cd8a1a0", "pals.js": "20e5813e169f21f1", "paste.js": "3d943116ad2c444c", "pdf.min.js": "978fd1b2d134a98e", "pdf.worker.min.js": "38cde5311957b86b", "ref.js": "e0a0d22b81ad5d45", "rules.js": "546dd9e9d51460b1", "sheet.js": "f098172dca19ffee", "shot.js": "b7b0b7d58608af3f", "spells.json": "a695f71aa83e34c0", "src.js": "4f1d788865ef2084", "store.js": "94fd139633c5e144"};
// Only files that changed are downloaded. What arrived before a lost connection is kept for the next try.
const sum=async r=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',await r.clone().arrayBuffer()))].slice(0,8).map(b=>b.toString(16).padStart(2,'0')).join('');
async function fill(){const c=await caches.open(V),old=[c];for(const k of await caches.keys())if(k.startsWith('spell-tracker-')&&k!==V)old.push(await caches.open(k));
 const get=async([f,h])=>{for(const o of old){const r=await o.match(f);if(r&&await sum(r)===h)return o===c||c.put(f,r)}
  let r=await fetch(f+'?v='+h,{cache:'reload'});
  // Just after an update the server can still hand out the old file under this address, so ask once more under a new one.
  if(!r.ok||await sum(r)!==h)r=await fetch(f+'?v='+h+'&t='+Date.now(),{cache:'reload'});if(!r.ok||await sum(r)!==h)throw Error(f);await c.put(f,r)};
 const all=await Promise.allSettled(Object.entries(FILES).map(get)),bad=all.find(x=>x.status==='rejected');if(bad)throw bad.reason}
self.addEventListener('install',e=>e.waitUntil(fill()));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('spell-tracker-')&&x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('message',e=>{if(e.data==='go')self.skipWaiting()});
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
 if(u.pathname.includes('/ocr7/')){e.respondWith(caches.open('spell-reader-7').then(async c=>{const k=await c.match(e.request);if(k)return k;const r=await fetch(e.request);if(r.ok)await c.put(e.request,r.clone());return r}));return}
 e.respondWith(caches.open(V).then(c=>c.match(e.request.mode==='navigate'?'./':e.request,{ignoreSearch:true})).then(r=>r||fetch(e.request)))});
