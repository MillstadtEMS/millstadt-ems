// The shell pins a matching district pack. Companion tools cache only on
// first use. Never handle site pages, APIs, queries or aerial imagery.
const prefix='street-shift-app-';
const version=prefix+'LH6ifP6TsYiAE1SReWZKgcVrIcM0KeEUEq+tozrFGmg=';
const integrity={"index.html":"sha256-haQ0DmEf8EZdkO2I6ZCaMpaR0aBZZKeFl6UxeNDvwDs=","manifest.webmanifest":"sha256-+FwVrA6QKGcaabtwHf69kMwGd3Q226LinFJnVWcYs40=","street-shift-180.png":"sha256-Ojx4rZQfKiu2IIDTJQlqzvqaE3DkzzG1jETULYp6QOQ=","street-shift-192.png":"sha256-j+VXFYwJMuXZaygh+PccFFuFN1JV+fGRn1HncBto2+8=","street-shift-512.png":"sha256-+/EPMmT1XBpvIqdE3ZjwSsaWS8mgeFizTu4GgFPJ1qU=","street-shift-maskable.png":"sha256-mUnM+dAjxew68SRy0G6zm7ugdSD4BhEa2J+DGXEOcG4=","bay-check.html":"sha256-ttk3zM7N3jqdxRIeR54EMRu+NBiK56minKeGbN9tE5Y=","Millstadt-Turn-Practice.html":"sha256-ybFe8/ivwFcXR0aYeglpl1rbmQAhieik9nYYrDknE2c=","protocols/reader.js":"sha256-VjxaZEN+zYgLkZWSVxppXbYp8IR0ioUJRKk+V/qdLqk="};
const optional=new Set(["bay-check.html","Millstadt-Turn-Practice.html","protocols/reader.js"]);
const scope=self.registration.scope;
const index=new URL('index.html',scope).href;
const assets=new Map(Object.keys(integrity).map(file=>[new URL(file,scope).href,file]));
async function checked(name,cache){
  const url=new URL(name,scope).href;
  const options={credentials:'omit',redirect:'error',mode:'same-origin',integrity:integrity[name],cache};
  const response=await fetch(url,options);
  if(response.status!==200||/\b(no-store|private)\b/i.test(response.headers.get('cache-control')||''))
    throw Error('Game file unavailable for offline play');
  return response;
}

async function install(){
  if(new URL(scope).pathname!=='/games/street-shift/')throw Error('Unexpected game scope');
  const cache=await caches.open(version);
  try{
    // Prefer the copy that just loaded. On an update, a stale HTTP cache
    // entry must pass the new build's integrity check or be fetched afresh.
    for(const name of Object.keys(integrity)){
      if(optional.has(name))continue;
      const response=await checked(name,'force-cache').catch(()=>checked(name,'reload'));
      await cache.put(new URL(name,scope).href,response);
    }
  }catch(error){
    await caches.delete(version);
    throw error;
  }
  // Let the browser wait for all clients using the previous build to close.
  // Otherwise a running shift could suddenly lose its matching terrain.
}
// A reader already used offline can survive an update, but only if its
// bytes match the new release. Never prefetch it or touch private PDFs.
async function retainReader(older){
  const file='protocols/reader.js';
  if(!optional.has(file))return;
  const url=new URL(file,scope).href;
  for(const cacheName of older){
    try{
      const res=await caches.match(url,{cacheName});
      if(!res||res.status!==200)continue;
      const hash=await crypto.subtle.digest('SHA-256',await res.clone().arrayBuffer());
      if('sha256-'+btoa(String.fromCharCode(...new Uint8Array(hash)))!==integrity[file])continue;
      await (await caches.open(version)).put(url,res);
      break;
    }catch{} // Storage pressure must not block a verified shell.
  }
}
self.addEventListener('install',event=>event.waitUntil(install()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  const older=(await caches.keys()).filter(name=>name.startsWith(prefix)&&name!==version);
  await retainReader(older);
  await Promise.all(older.map(name=>caches.delete(name)));
  // Control the first installation so a new reader can be saved on first
  // use. Never take over an unrelated, already-open page on an update.
  if(!older.length)await self.clients.claim();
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
    const name=assets.get(url);
    try{
      const response=await checked(name,req.cache==='reload'?'reload':'default');
      // Storage quota must not prevent online play. A copy only goes into
      // this build's cache after the browser has validated its digest.
      try{await (await caches.open(version)).put(url,response.clone())}catch{}
      return response;
    }catch(error){
      if(cached)return cached;
      throw error;
    }
  })());
});
