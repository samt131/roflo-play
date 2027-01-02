// Shared offline helper for every ROFLO game under /games/.
// Game pages: use the newest version when online (waits up to 2.5 seconds),
// otherwise the saved copy. Pictures and sounds: saved copy first, refreshed quietly.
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
  const saved=()=>caches.open(CACHE).then(c=>c.match(key));
  if(e.request.mode==='navigate')e.respondWith((async()=>{
    const slow=new Promise(r=>setTimeout(r,2500));
    const got=await Promise.race([fresh.then(r=>r.ok?r:null).catch(()=>null),slow]);
    return got||(await saved())||fresh;
  })());
  else e.respondWith(saved().then(hit=>hit||fresh));
});
