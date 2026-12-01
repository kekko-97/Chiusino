const C='chiusino-v20',T='mappa-v1',F=['./','./index.html','./icon-192.png','./manifest.webmanifest'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(F)))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C&&x!==T).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
async function trim(c){const k=await c.keys();if(k.length>2500)for(const r of k.slice(0,300))await c.delete(r)}
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  const u=new URL(e.request.url);
  // tasselli della mappa: prima quelli già salvati (anche senza internet), altrimenti da internet e li salva
  if(u.hostname==='server.arcgisonline.com'||u.hostname==='tile.openstreetmap.org'){
    e.respondWith(caches.open(T).then(async c=>{
      const m=await c.match(e.request);if(m)return m;
      try{const r=await fetch(e.request);if(r&&r.ok){c.put(e.request,r.clone());trim(c)}return r}catch(x){return Response.error()}
    }));return;
  }
  // il resto: apertura immediata dalla copia salvata, e intanto si scarica quella nuova per la prossima volta
  e.respondWith(caches.open(C).then(async c=>{
    const m=await c.match(e.request,{ignoreSearch:true});
    const net=fetch(e.request).then(r=>{if(r&&r.ok)c.put(e.request,r.clone());return r}).catch(()=>null);
    if(m){e.waitUntil(net);return m}
    const r=await net;return r||(e.request.mode==='navigate'?(await c.match('./index.html')):null)||Response.error();
  }));
});
