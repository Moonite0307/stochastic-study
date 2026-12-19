const version='study90-hand-1',root=new URL('./',self.location.href).href;
const assets=['./','manifest.webmanifest','icon192.png','icon512.png'].map(path=>new URL(path,root).href);
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(version);
 await Promise.all(assets.map(async url=>{
  const res=await fetch(url,{cache:'reload'});
  if(!res.ok||url===root&&!(await res.clone().text()).includes('study90-hand-1'))throw Error('waiting for full release');
  await cache.put(url,res);
 }));await self.skipWaiting()
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const k of await caches.keys())if(k.startsWith('study90-hand-')&&k!==version)await caches.delete(k);
 await self.clients.claim()
})()));
self.addEventListener('fetch',event=>{
 let u=new URL(event.request.url);u.search='';u.hash='';
 let url=u.href===root+'index.html'?root:u.href;
 if(event.request.method!=='GET'||!assets.includes(url))return;
 event.respondWith((async()=>{
 const cache=await caches.open(version);
 const saved=await cache.match(url);
 if(url!==root&&saved)return saved;
 try{
 const r=await fetch(event.request,{cache:'no-cache',signal:AbortSignal.timeout(5000)});
 if(r.ok){if(url!==root||(await r.clone().text()).includes('随机过程自习室'))await cache.put(url,r.clone());return r}
 return saved||r
 }catch(e){return saved||Response.error()}
 })())
});