const C='chiusino-v17',T='mappa-v1',F=['./','./index.html','./icon-192.png','./manifest.webmanifest'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(F)))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C&&x!==T).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
async function trim(c){const k=await c.keys();if(k.length>2500)for(const r of k.slice(0,300))await c.delete(r)}
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  const u=new URL(e.request.url);
  // tasselli della mappa: prima quelli già salvati (anche senza internet), altrimenti da internet e li salva
  if(u.hostname==='server.arcgisonline.com'){
    e.respondWith(caches.open(T).then(async c=>{
      const m=await c.match(e.request);if(m)return m;
      try{const r=await fetch(e.request);if(r&&r.ok){c.put(e.request,r.clone());trim(c)}return r}catch(x){return Response.error()}
    }));return;
  }
  // il resto: con internet la versione più nuova, senza internet quella salvata
  e.respondWith(fetch(e.request).then(r=>{const c=r.clone();caches.open(C).then(x=>x.put(e.request,c)).catch(()=>{});return r})
    .catch(()=>caches.match(e.request).then(r=>r||caches.match('./index.html'))));
});
