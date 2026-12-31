// Shared offline helper for every ROFLO game under /games/.
// Opens the saved copy straight away, then quietly refreshes it when online,
// so an updated game appears the next time it is opened.
const CACHE='roflo-games-v1';
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  for(const k of await caches.keys())if(k.startsWith('roflo-games-')&&k!==CACHE)await caches.delete(k);
  await self.clients.claim();
})()));
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET'||u.origin!==location.origin||e.request.headers.has('range'))return;
  const key=u.origin+u.pathname; // ignore ?home= so each file is only stored once
  const fresh=fetch(key,{cache:'no-cache'}).then(async r=>{
    if(r.ok&&!r.redirected)await(await caches.open(CACHE)).put(key,r.clone());
    return r;
  });
  e.waitUntil(fresh.catch(()=>{}));
  e.respondWith(caches.open(CACHE).then(c=>c.match(key)).then(hit=>hit||fresh));
});
