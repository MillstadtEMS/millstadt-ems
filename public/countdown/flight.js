// One background worker owns WebGL, its texture paintings and terrain.
// The civil clock, milestones and midnight fireworks remain on the page.
(() => {
  'use strict';
  const canvas=document.getElementById('air'),place=document.getElementById('place');
  const still=matchMedia('(prefers-reduced-motion: reduce)');
  if (still.matches || !window.Worker || !canvas.transferControlToOffscreen || !window.OffscreenCanvas) return;
  if (navigator.deviceMemory && navigator.deviceMemory < 4) return;
  const touch=matchMedia('(pointer: coarse)').matches;
  let worker, start=0, last=0, slow=0, quality=1, frame=0, timeout, inUse=false, done=false;
  const time=document.getElementById('time');
  const panel=document.getElementById('timePanel');
  function ground(){
    done=true;
    worker?.terminate();
    cancelAnimationFrame(frame);
    clearTimeout(timeout);
    window.inFlight=false;window.tankMask=null;
    document.body.classList.remove('flying');
    document.getElementById('stage').append(time);
  }
  function dimensions(){
    const w=canvas.clientWidth||innerWidth,h=canvas.clientHeight||innerHeight;
    const maximum=(touch?1150000:2500000)*quality;
    const k=Math.min(devicePixelRatio||1,2,Math.sqrt(maximum/(w*h)));
    return {width:Math.max(1,Math.round(w*k)),height:Math.max(1,Math.round(h*k))};
  }
  function tick(now){
    if(done || document.hidden || inUse)return;
    const intense=document.body.dataset.phase==='show';
    const rate=intense?(touch?17:24):(touch?30:45);
    if(now-last<1000/rate-1){frame=requestAnimationFrame(tick);return}
    last=now;inUse=true;
    worker.postMessage({cue:Countdown.towerCue(liveClock.read()),t:Math.max(0,now-start)/1000,...dimensions()});
  }
  function begin() {
    if(done||worker)return;
    try {
      const target=canvas.transferControlToOffscreen();
      worker=new Worker('snow.js',{name:'Millstadt snow flight'});
      worker.onerror=ground;
      worker.onmessage=({data})=>{
        if(data.error){console.warn('Using illustrated town.',data.error);ground();return}
        if(!data.ready)return;
        const now=performance.now();
        inUse=false;
        window.tankMask=data.mask||null;
        if(!start) {
          clearTimeout(timeout);
          start=last=now;
          if(!panel.hidden) document.getElementById('close').click();
          panel.before(time);
          document.body.classList.add('flying');
          window.inFlight=true;
        }else if(now-last>67 && now-last<1500) {
          slow++;
          if(slow>15 && quality>.5){quality*=.77;slow=0}
          if(slow>48 && now-last>172){ground();return}
        }else slow=Math.max(0,slow-.45);
        if(place.textContent!==data.place)place.textContent=data.place;
        if(!document.hidden)frame=requestAnimationFrame(tick);
      };
      inUse=true;
      timeout=setTimeout(ground,75000);
      worker.postMessage({canvas:target,cue:Countdown.towerCue(liveClock.read()),...dimensions(),t:0,small:touch},[target]);
    }catch{ground()}
  }
  document.addEventListener('visibilitychange',()=>{
    cancelAnimationFrame(frame);
    if(!document.hidden&&!inUse&&start)frame=requestAnimationFrame(tick);
  });
  still.addEventListener?.('change',e=>{if(e.matches)ground()});
  begin();
})();
