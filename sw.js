/* Blinkabloo offline cache: the whole app works with no connection after the first visit. */
const V='blinkabloo-v4';
const FILES=['./','./index.html','./i18n.js','./data.js','./app.js','./manifest.json','./icon-192.png','./icon-512.png','./jspdf.umd.min.js','./labels.js','./fonts/fredoka-latin-wght-normal.woff2','./fonts/fredoka-latin-ext-wght-normal.woff2','./fonts/nunito-latin-wght-normal.woff2','./fonts/nunito-latin-ext-wght-normal.woff2'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request).then(res=>{if(res.ok&&(e.request.url.startsWith(self.location.origin)||/fonts\.(googleapis|gstatic)|cdnjs/.test(e.request.url))){const cp=res.clone();caches.open(V).then(c=>c.put(e.request,cp))}return res}).catch(()=>caches.match('./index.html'))))});
