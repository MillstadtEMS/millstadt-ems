// Built by app/build.mjs. Each version bundles its own code, CSS and district
// in one HTML file. Never handle site pages, APIs, queries or aerial imagery.
const prefix='street-shift-app-';
const version=prefix+'YjDAkODOmvACflLX0ilmngZOAuOJDWHDkQ0+K0cAAT8=';
const integrity={"index.html":"sha256-IrCdX5StT4OcUBAgF90b79m5w6ZOa5otJmMaprh4+lk=","manifest.webmanifest":"sha256-+FwVrA6QKGcaabtwHf69kMwGd3Q226LinFJnVWcYs40=","street-shift-180.png":"sha256-Ojx4rZQfKiu2IIDTJQlqzvqaE3DkzzG1jETULYp6QOQ=","street-shift-192.png":"sha256-j+VXFYwJMuXZaygh+PccFFuFN1JV+fGRn1HncBto2+8=","street-shift-512.png":"sha256-+/EPMmT1XBpvIqdE3ZjwSsaWS8mgeFizTu4GgFPJ1qU=","street-shift-maskable.png":"sha256-mUnM+dAjxew68SRy0G6zm7ugdSD4BhEa2J+DGXEOcG4=","bay-check.html":"sha256-ttk3zM7N3jqdxRIeR54EMRu+NBiK56minKeGbN9tE5Y=","Millstadt-Turn-Practice.html":"sha256-ybFe8/ivwFcXR0aYeglpl1rbmQAhieik9nYYrDknE2c="};
const scope=self.registration.scope;
const index=new URL('index.html',scope).href;
const assets=new Set(Object.keys(integrity).map(file=>new URL(file,scope).href));

async function install(){
  if(new URL(scope).pathname!=='/games/street-shift/')throw Error('Unexpected game scope');
  const cache=await caches.open(version);
  try{
    // Prefer the copy that just loaded. On an update, a stale HTTP cache
    // entry must pass the new build's integrity check or be fetched afresh.
    for(const [name,hash] of Object.entries(integrity)){
      const url=new URL(name,scope).href;
      const options={credentials:'omit',redirect:'error',mode:'same-origin',integrity:hash};
      const response=await fetch(url,{...options,cache:'force-cache'})
        .catch(()=>fetch(url,{...options,cache:'reload'}));
      if(response.status!==200||/\b(no-store|private)\b/i.test(response.headers.get('cache-control')||''))
        throw Error('Game file unavailable for offline play');
      await cache.put(url,response);
    }
  }catch(error){
    await caches.delete(version);
    throw error;
  }
  // No reload or interruption during a shift. The next launch gets the update.
  await self.skipWaiting();
}
self.addEventListener('install',event=>event.waitUntil(install()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  const names=await caches.keys();
  await Promise.all(names.filter(name=>name.startsWith(prefix)&&name!==version).map(name=>caches.delete(name)));
  await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
  const req=event.request;
  if(req.method!=='GET'||req.headers.has('range')||req.headers.has('authorization'))return;
  const path=req.url.split('#',1)[0];
  const url=path===scope?index:path;
  if(!assets.has(url)||(url.endsWith('.html')&&req.mode!=='navigate'))return;
  event.respondWith((async()=>{
    const cached=await caches.match(url,{cacheName:version}).catch(()=>null);
    if(cached&&req.cache!=='reload')return cached;
    try{return await fetch(req)}catch(error){
      if(cached)return cached;
      throw error;
    }
  })());
});
