// The shell pins a matching district pack. Companion tools cache only on
// first use. Never handle site pages, APIs, queries or aerial imagery.
const prefix='street-shift-app-';
const version=prefix+'vNjyTk0OpHL8tnrt28eplREvFs26SfG8CSRSslE/Ehg=';
const integrity={"index.html":"sha256-cDlf4cInjiuU6tX3VK2jrEiQkMyqF+qk/yd909MDd+w=","manifest.webmanifest":"sha256-14hgEA9yYbCdigYpATWb1wNCNgAvgkupCkPURbCVJUM=","street-shift-180.png":"sha256-GFdlLzLsLuxD0N2FwBoNL2B7Jh04+OzxHk+kbNkGkus=","street-shift-192.png":"sha256-xq3CD/E+q4kzEV+2dXImsfTfViV6xIdcWrU5gUSoevA=","street-shift-512.png":"sha256-mXYxv+55SPZl9spVbaUPS60rIn0kfdcMYHBYp9ja/Nw=","street-shift-maskable.png":"sha256-pl72TADw7rirWfuhp8O8wxfY7uLljVd7tIj+6erCuXI=","district-f4178788a67c7d61.bin":"sha256-9BeHiKZ8fWEhSY+1v4N5Wf/tdyquiX4CmY0qcRhF5Pw=","park-audio-0c6471208e82556a.bin":"sha256-DGRxII6CVWoIZD+5LqyqkS+1+NxL0Mc6xZbthHLEtfA=","mission-audio-5a52101da21a01ee.bin":"sha256-WlIQHaIaAe4E+0S/pFoJCQmdclflQTWeltfw5ELhKcU=","radio/language-05c0d951a7714efa.bin":"sha256-BcDZUadxTvoW/XPoZZrXUnNnbhT2DUVBgfrTzX52W4U=","radio/receiver-841ba337fd03f2b4.js":"sha256-hBujN/0D8rTVwB6Z9L/W0hwcRijIlHo/w1tVT29YbeU=","radio/capture-b6a1af52d5594b83.js":"sha256-tqGvUtVZS4PbuUiT0NIlStr6ArwZlOTtaqj6Ek2GiXE=","radio/voices-9c622b74f9fca83c.bin":"sha256-nGIrdPn8qDz5+H+YdwsjsK2tA3Iw6BCwg/vPZAioeDQ=","season/db88bc9d525c215f/holiday-christmas.bin":"sha256-24i8nVJcIV/TJ9NhZMc0wYH9/OXtErRCFHe9WPa9+wI=","catalog-1950-2026-631386ad1a3ee373.js":"sha256-YxOGrRo+43MmM/OHSa9EX0NtA1UdUbLeZWaUrRlbiVk=","surfaces/medic-trim.webp":"sha256-ai7PFPU1jFKyb5yVlBbscgxYWO6jR4/DNnYxtuLlBsM=","surfaces/basis_transcoder.js":"sha256-hHi1tta3Tn0wgrifZBcyHY0dwDB/KzDUSEuxG0QWlqE=","surfaces/basis_transcoder.wasm":"sha256-bPF9yIk1LELprPiJcQeXjRJwBf4zhsNqDjhF4nlnYwo=","surfaces/surface-worker.js":"sha256-U+JzH+OF1NBINY5APjbYfv02b4lP5RaTHc9YUy4WNLg=","surfaces/128-color.ktx2":"sha256-jTxqxN1zi725ckw83bW1uwOkQOWpNmtwFm52jKlIjLA=","surfaces/128-normal.ktx2":"sha256-jSWccKGe7JIJkatJPf8sw385s2r/J7f0tllh1sDa580=","surfaces/128-orm.ktx2":"sha256-S129yonHLqCqWAXxkYx1J/u/X+GXCAwDQT3BTeWfAzY=","surfaces/256-color.ktx2":"sha256-5aMHPqtoz7eAJhUOHCu2MiGcoCjO9aPMVrTTxw4xYRc=","surfaces/256-normal.ktx2":"sha256-wx3eghA0/v9Er/kfBDMe/jYwYxDwwGmd28YkBAD8ShM=","surfaces/256-orm.ktx2":"sha256-htdVKOssI51jEb2wM7ToTtBcS9CWyVKlzEI8XQxRfN8=","surfaces/512-color.ktx2":"sha256-8OQng1BzNYegdfPweedCUy6AHzPYpZ9XDKHB3G2q8ac=","surfaces/512-normal.ktx2":"sha256-fCzdfweGJpSGGPq+H5vH9Ss7MXG0OXstmiNBFYxJIOM=","surfaces/512-orm.ktx2":"sha256-xQzOtd+/0Fp7IXjBJEMwWcSsB6BsUqy7Bih7cnL+Ft4=","models/town-ae30e317d0b17a76.glb":"sha256-rjDjF9CxenbRSwp6O1bwJhevtXX2YjKMQW2OGy7tatw=","models/loader-70fe6a9ad1371548.js":"sha256-cP5qmtE3FUjLk7qncehTX99xzl5iy5YHYmVhGLtHNmc=","models/draco-3b19a36f38adfcdf/draco_decoder.js":"sha256-hiVInaeagF9PKn1RHD5S2LQIVgip0qTV9PneXbCuoE8=","models/draco-3b19a36f38adfcdf/draco_decoder.wasm":"sha256-poDZJ77Zy4ZN29Y1IYaIka8r++dVCSdhtIN0h2GN+Kw=","models/draco-3b19a36f38adfcdf/draco_wasm_wrapper.js":"sha256-i7KVLSun1n4UFPjfgZQQywQ0pma+U/Zx//dfaIQ9dvY=","osm-drives.json":"sha256-vQP6N+NV0fxqQfdO7mKKKozRrBNGGyLByRw5wYMYiQM=","rescue-shift.html":"sha256-LXXCYUuBBRpJi5sKilmwkK/Nh7AVXglkFjmOphxS6JY=","medication-movies.html":"sha256-PoLPqhn00UisYxDtyfmIXl8xqHJFS21jNwF0fCWbVFc=","medication-bridge.js":"sha256-Py2z5CvPN3Zh48vhEQBEC0FNmnwwMsYK3wLheryLFpg=","responder-selector.js":"sha256-QUYZMZnZdWOcD3B1Ff3mQ4+7ypq29JiWN5TpX8TPF0M=","airway-field.js":"sha256-mgjj+J/XomEoa6E57CZgmP3bY43Dat2A1lVOH8zS9KI=","first-pass.html":"sha256-tbILVpsULoSgU1b/yrM+NXlmDpJ+Pfs138HwW7rsFLE=","first-pass-host.js":"sha256-p7ubtbClohH2zUF5r2BAjGKV1+eOMQdoV6+hq94hqDQ=","activities-0973b69504a21d77.js":"sha256-CXO2lQSiHXfyl9aj80Xg0sJKVOHZmsr33kEeTh4BufQ=","lead-ii-b96e006aeec81f2a.js":"sha256-uW4Aau7IHyqVxHC9PC4bHXTwBVrQFh3YOFp447mbBqw=","classroom-1d0fee59f44968f7.js":"sha256-HQ/uWfRJaPfGyLmp3gCR1QNV0JFRRcx5Af45V+iPulY=","dispatch-radio.js":"sha256-xFfJwgzmv4KPEZrHmxAYQBzrTaLnCqw6swrMqtHwfOE=","protocols/reader.js":"sha256-FU+55PcTmSQ1B2siKo7FiObSYnXjwn2SzFP2uueeY7g=","bay-check.html":"sha256-BHZwPgLzE0Eu/fuC4l79O/1yjA6EFBrEj7T8kpoPY3A=","Millstadt-Turn-Practice.html":"sha256-BHk86/KkK3Zt/ZXT2uhzDEs9avRJjZEXGsIqIqLkk1s=","start.html":"sha256-e1CDcP1GLV10xHzIf++5PngXLorSm++aJHUU8K13QA0="};
// Cache the seven launch files and the two local gameplay packs. Keep changing filenames
// inside the integrity manifest so pack updates do not alter worker code.
const core=/^(?:index\.html|manifest\.webmanifest|street-shift-(?:180|192|512|maskable)\.png|district-[0-9a-f]{16}\.bin)$/;
const optional=new Set(Object.keys(integrity).filter(name=>!core.test(name)));
const gameplay=/^(?:catalog-1950-2026|activities)-[a-f0-9]{16}\.js$/;
const dispatch='dispatch-radio.js';
const isRecording=name=>name===dispatch||/^park-audio-[0-9a-f]{16}[.]bin$/.test(name);
const scope=self.registration.scope;
const index=new URL('index.html',scope).href;
const assets=new Map(Object.keys(integrity).map(file=>[new URL(file,scope).href,file]));
function publicFile(response){
  return response?.status===200&&!/\b(no-store|private)\b/i.test(response.headers.get('cache-control')||'');
}
async function checked(name,cache,signal){
  const url=new URL(name,scope).href;
  const options={credentials:'omit',redirect:'error',mode:'same-origin',integrity:integrity[name],cache,signal};
  const response=await fetch(url,options);
  if(!publicFile(response))
    throw Error('Game file unavailable for offline play');
  return response;
}

const priorVersions=async()=>(await caches.keys()).filter(name=>name.startsWith(prefix)&&name!==version);
async function install(){
  if(new URL(scope).pathname!=='/games/street-shift/')throw Error('Unexpected game scope');
  const cache=await caches.open(version);
  try{
    // Prefer the copy that just loaded. On an update, a stale HTTP cache
    // entry must pass the new build's integrity check or be fetched afresh.
    for(const name of Object.keys(integrity)){
      if(optional.has(name)&&!gameplay.test(name))continue;
      const response=await checked(name,'force-cache').catch(()=>checked(name,'reload'));
      await cache.put(new URL(name,scope).href,response);
    }
  }catch(error){
    await caches.delete(version);
    throw error;
  }
  // Store the pinned recording after the playable game, without executing
  // or decoding it. A matching installed copy avoids another download.
  // If storage or connectivity fails, keep the written call and Retry.
  for(const recording of optional){
    if(!isRecording(recording))continue;
    try{
      if(!await retain(await priorVersions(),recording)){
        const signal=globalThis.AbortSignal?.timeout?.(30000);
        const response=await checked(recording,'force-cache',signal).catch(error=>{
          // A stale HTTP copy fails the browser's integrity check. Give it
          // one reload, never redownload an explicitly private response.
          if(signal?.aborted||error.name!=='TypeError')throw error;
          return checked(recording,'reload',signal);
        });
        await cache.put(new URL(recording,scope).href,response);
      }
    }catch{} // Optional sound packs must never invalidate an offline game.
  }
  // Let the browser wait for all clients using the previous build to close.
  // Otherwise a running shift could suddenly lose its matching terrain.
}
// Carry over previously used data only when its bytes match this release.
// One verification at a time keeps the seasonal buffer off the startup path.
async function retain(older,file){
  const url=new URL(file,scope).href;
  for(const cacheName of older){
    try{
      const res=await caches.match(url,{cacheName});
      if(!publicFile(res))continue;
      const hash=await crypto.subtle.digest('SHA-256',await res.clone().arrayBuffer());
      if('sha256-'+btoa(String.fromCharCode(...new Uint8Array(hash)))!==integrity[file])continue;
      await (await caches.open(version)).put(url,res);
      return true;
    }catch{} // Storage pressure must not block a verified shell.
  }
}
self.addEventListener('install',event=>event.waitUntil(install()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  const older=await priorVersions();
  const lazy=new Set([...optional].filter(file=>!gameplay.test(file)));
  // Avoid copying the same bank again. An interrupted install can still
  // recover it from a later play in the previous tab before activation.
  for(const file of lazy){
    if(isRecording(file)&&await caches.match(new URL(file,scope).href,{cacheName:version}).catch(()=>null))
      lazy.delete(file);
  }
  if(older.length){
    for(const file of lazy)await retain(older,file);
  }else{
    // The browser can load scripts, the worker and the holiday display
    // before the first service worker controls the client. Copy only
    // pinned entries already in the HTTP cache, serially, with no network.
    const cache=await caches.open(version);
    for(const file of lazy){
      try{
        const res=await checked(file,'only-if-cached');
        await cache.put(new URL(file,scope).href,res);
      }catch{} // Unused, evicted, unavailable or belonging to another build.
    }
  }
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
    const name=assets.get(url);
    // A hard refresh can request a new shell. Pinned dispatch audio,
    // terrain and decoration bytes don't need a second transfer.
    if(cached&&(req.cache!=='reload'||isRecording(name)||/^district-[0-9a-f]{16}\.bin$|^season\/[0-9a-f]{16}\/holiday-christmas\.bin$/.test(name)))return cached;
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

// Report only this build's optional launcher pages, never other caches.
self.addEventListener('message',event=>{
  if(event.data!=='offline-pages'||!event.ports?.[0])return;
  event.waitUntil((async()=>{
    const pages=[];
    for(const file of ['start.html','Millstadt-Turn-Practice.html']){
      const url=new URL(file,scope).href;
      if(assets.has(url)&&await caches.match(url,{cacheName:version}).catch(()=>null))pages.push(file);
    }
    event.ports[0].postMessage(pages);
  })());
});
