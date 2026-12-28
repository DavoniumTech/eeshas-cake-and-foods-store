/* Eesha's Store offline support */
const CACHE='eeshas-store-shell-v4';
const SHELL='./';
self.addEventListener('install',event=>{
 event.waitUntil((async()=>{
  const cache=await caches.open(CACHE);
  try{await cache.add(new Request(SHELL,{cache:'reload'}));}catch(_){}
  await self.skipWaiting();
 })());
});
self.addEventListener('activate',event=>{
 event.waitUntil((async()=>{
  const keys=await caches.keys();
  await Promise.all(keys.filter(k=>k.startsWith('eeshas-store-')&&k!==CACHE).map(k=>caches.delete(k)));
  await self.clients.claim();
 })());
});
self.addEventListener('fetch',event=>{
 const req=event.request;
 if(req.method!=='GET'||new URL(req.url).origin!==self.location.origin)return;
 if(req.mode==='navigate'){
  event.respondWith((async()=>{
   try{
    const fresh=await fetch(new Request(req,{cache:'no-store'}));
    if(fresh.ok){const c=await caches.open(CACHE);c.put(SHELL,fresh.clone());}
    return fresh;
   }catch(_){return (await caches.match(req))||(await caches.match(SHELL))||Response.error();}
  })());
  return;
 }
 event.respondWith((async()=>{
  const cached=await caches.match(req);
  if(cached)return cached;
  try{
   const fresh=await fetch(req);
   if(fresh.ok&&(req.destination==='image'||req.destination==='style'||req.destination==='script'||req.destination==='font')){
    const c=await caches.open(CACHE);c.put(req,fresh.clone());
   }
   return fresh;
  }catch(_){return cached||Response.error();}
 })());
});