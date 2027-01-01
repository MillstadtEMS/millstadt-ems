(function () {
  'use strict';
  const el=id=>document.getElementById(id);
  const body=document.body;
  const feed=document.documentElement.classList.contains('broadcast');
  if(feed){
    el('time').disabled=true;
    el('time').removeAttribute('title');
    const credit=document.querySelector('.flight-caption a');
    credit.textContent='District 39 animation · © OpenStreetMap contributors';
    credit.tabIndex=-1;
  }
  const put=(id,value)=>{if(el(id).textContent!==String(value)) el(id).textContent=value};
  const two=value=>String(value).padStart(2,'0');
  const clock=window.liveClock;
  const zone='America/Chicago';
  const civil = new Intl.DateTimeFormat('en-US',{timeZone:zone,hour:'numeric',minute:'2-digit',second:'2-digit',hour12:true,timeZoneName:'short'});
  const date = new Intl.DateTimeFormat('en-US',{timeZone:zone,weekday:'long',month:'short',year:'numeric',day:'numeric'});
  const hour = new Intl.DateTimeFormat('en-US',{timeZone:zone,hour:'numeric',hourCycle:'h23'});
  const phases=['counter','milestone','minute','final','show'];
  const enabled=(id,on,label)=>{
    el(id).setAttribute('aria-pressed',String(on));
    el(id).setAttribute('aria-label',label);
    el(id).title=label;
  };
  let previous='', lastSecond, lastClockUpdate=-Infinity;
  let immersive=false, pseudo=false, wake=null, timer, toastTimer;
  const inFull=()=>!!(document.fullscreenElement||document.webkitFullscreenElement||pseudo);
  function alertText(message) {
    put('toast',message);el('toast').hidden=false;
    clearTimeout(toastTimer);toastTimer=setTimeout(()=>el('toast').hidden=true,4000);
  }
  function controls() {
    clearTimeout(timer);
    body.classList.remove('immersive');
    if(!body.classList.contains('replay') && (inFull() || ['final','show'].includes(body.dataset.phase))) {
      timer=setTimeout(()=>{
        if(el('timePanel').hidden && !document.querySelector('header :focus-visible'))body.classList.add('immersive');
      },2800);
    }
  }
  async function keepAwake() {
    if(!navigator.wakeLock || document.hidden || wake || !(feed||inFull()||immersive)) return;
    try {
      const lock=await navigator.wakeLock.request('screen');
      wake=lock;
      lock.addEventListener('release',()=>{if(wake===lock)wake=null});
      if(!feed&&!inFull()&&!immersive)lock.release();
    } catch { /* Screen dimming remains under device control. */ }
  }
  function screenChanged() {
    immersive=inFull();
    enabled('fullscreen',immersive,(immersive?'Exit full screen':'Full screen').trim());
    if(immersive||feed)keepAwake();else if(wake)wake.release().catch(()=>{});
    controls();
  }
  el('fullscreen').addEventListener('click',async()=>{
    if(pseudo){pseudo=false;screenChanged();return}
    if(inFull()){
      try {await (document.exitFullscreen||document.webkitExitFullscreen).call(document)}catch {}
      screenChanged();return;
    }
    const doc=document.documentElement;
    const request=doc.requestFullscreen||doc.webkitRequestFullscreen;
    if(request) {
      try {await request.call(doc);screenChanged();return} catch {}
    }
    pseudo=true;screenChanged();alertText('Display mode on. Tap the screen to show controls.');
  });
  for(const event of ['fullscreenchange','webkitfullscreenchange'])document.addEventListener(event,screenChanged);
  for(const event of ['pointerdown','pointermove','touchstart','keydown'])document.addEventListener(event,controls,{passive:true});

  function panel(open) {
    el('timePanel').hidden=!open;el('time').setAttribute('aria-expanded',String(open));
    if(open){updateClock(clock.read());el('close').focus({preventScroll:true})}
    else if(el('timePanel').contains(document.activeElement))el('time').focus({preventScroll:true});
    controls();
  }
  el('time').onclick=()=>panel(el('timePanel').hidden);
  el('close').onclick=()=>panel(false);
  document.addEventListener('pointerdown',e=>{
    if(!el('timePanel').hidden && !el('timePanel').contains(e.target) && !el('time').contains(e.target))panel(false);
  });
  el('resync').onclick=()=>{clock.check(true);updateClock(clock.read())};
  function updateClock(now) {
    const data=clock.status();
    body.dataset.mode=data.mode;
    const labels={sync:'Syncing',device:'Device time',atomic:'Live',hold:'Last sync'};
    put('live',labels[data.mode]);
    put('local',civil.format(now));
    window.centralHour=Number(hour.format(now));
    if(!feed)el('time').title=({atomic:'Atomic clock synced',device:'Using device time',hold:'Using last synchronized time',sync:'Synchronizing clock'})[data.mode]+' · Clock details';
    if(el('timePanel').hidden)return;
    put('date',date.format(now)+' · Central time');
    put('syncTitle',({atomic:'Atomic clock synced',sync:'Syncing the clock',hold:'Using the last sync',device:'Using device time'})[data.mode]);
    let detail='The countdown uses midnight in Millstadt, Illinois.';
    if(data.mode==='atomic'){
      const delay=Math.round(data.rtt), age=Math.round(data.age);
      detail='The clock uses '+(data.source?.split(',')[0] || 'an atomic time reference')+' via Exact Time EU. The last sync was '+(age<2?'just now':age+' seconds ago')+'. Round trip was '+delay+' ms. Network delay is estimated, so displays may differ slightly.';
    } else if(data.mode==='sync')detail+=' Checking the atomic time reference and measuring network delay.';
    else if(data.mode==='hold')detail+=' The last clock correction is still running. We’ll reconnect automatically.';
    else detail+=' Atomic time is unavailable. We’ll keep trying.';
    put('detail',detail);
    el('resync').disabled=data.busy;
    put('resync',data.busy?'Syncing…':'Sync again');
  }

  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'){
      if(!el('timePanel').hidden)panel(false);
      else if(pseudo){pseudo=false;screenChanged()}
    }
    if(e.altKey||e.ctrlKey||e.metaKey||e.repeat)return;
    if(e.key.toLowerCase()==='f')el('fullscreen').click();
    if(e.key.toLowerCase()==='m')el('sound').click();
  });
  // Only user-enabled sound effects. Noise envelopes model the brief crack,
  // low boom and fizz of fireworks without loading remote media.
  let ac,bus,noise,audible=false,lastBoom=-10,bursts=[],burstIndex=0;
  function soundStart() {
    if(ac)return;
    const Context = window.AudioContext||window.webkitAudioContext;
    ac=new Context();bus=ac.createGain();bus.gain.value=.34;
    const limiter=ac.createDynamicsCompressor();
    bus.connect(limiter);limiter.connect(ac.destination);
    noise=ac.createBuffer(1,Math.ceil(ac.sampleRate*2.3),ac.sampleRate);
    const samples=noise.getChannelData(0);
    for(let n=0;n<samples.length;n++)samples[n]=Math.random()*2-1;
  }
  function tap(strong=false) {
    if(!audible||document.hidden)return;
    const t=ac.currentTime;
    const osc=ac.createOscillator(), env=ac.createGain();
    osc.frequency.setValueAtTime(strong?1200:850,t);osc.frequency.exponentialRampToValueAtTime(strong?670:410,t+.072);
    env.gain.setValueAtTime(.0001,t);env.gain.exponentialRampToValueAtTime(.38,t+.005);env.gain.exponentialRampToValueAtTime(.0001,t+.18);
    osc.connect(env);env.connect(bus);osc.start(t);osc.stop(t+.19);
  }
  function boom() {
    if(!audible||document.hidden||ac.currentTime-lastBoom<.235)return;
    lastBoom=ac.currentTime;
    for(const [frequency,level,delay,span] of [[2700,.45,0,.17],[215,2,.012,1.4],[470,.35,.2,1.55],[6200,.052,.32,.96]]){
      const node=ac.createBufferSource(),filter=ac.createBiquadFilter(),env=ac.createGain();
      const t=ac.currentTime+delay;
      node.buffer=noise;node.playbackRate.value=.85+Math.random()*.21;
      filter.type='lowpass';filter.frequency.setValueAtTime(frequency,t);filter.frequency.exponentialRampToValueAtTime(frequency*.35,t+span);
      env.gain.setValueAtTime(.0001,t);env.gain.linearRampToValueAtTime(level,t+.014);env.gain.exponentialRampToValueAtTime(.0001,t+span);
      node.connect(filter);filter.connect(env);env.connect(bus);node.start(t,Math.random()*.3);node.stop(t+span);
    }
  }
  el('sound').onclick=async()=>{
    try {
      soundStart();audible=!audible;
      if(audible) {await ac.resume();bus.gain.value=.34;tap()}
      else {bus.gain.value=0}
      enabled('sound',audible,audible?'Mute sound':'Turn on sound');
    }catch{audible=false;enabled('sound',false,'Turn on sound');alertText('Sound is unavailable on this display.')}
  };

  function render(s) {
    const phase=s.phase, changed=phase!==previous;
    if(changed){
      previous=phase;lastSecond=undefined;
      body.dataset.phase=phase;
      if(!feed)body.classList.toggle('replay',!!s.replay);
      for(const id of phases)el(id).hidden=id!==phase;
      if(phase!=='counter')panel(false);
      controls();
      if(phase==='show'){
        put('happyYear',s.year);put('a11y','Happy New Year! '+s.year);
        bursts=window.pyroCues?.(s.duration)||[];burstIndex=0;
        boom();
      }
      if(phase==='milestone'){
        put('milestoneText',s.amount+' '+s.unit);put('until','left until '+s.year);
        put('a11y',s.amount+' '+s.unit+' left until '+s.year);tap(true);
      }
    }
    if(phase==='show'){
      if(burstIndex>0 && bursts[burstIndex-1]>s.elapsed)burstIndex=0;
      while(burstIndex<bursts.length&&bursts[burstIndex]<=s.elapsed) {
        if(s.elapsed-bursts[burstIndex]<.12)boom();
        burstIndex++;
      }
    }
    if(phase==='minute')el('arc').setAttribute('stroke-dashoffset',s.elapsed.toFixed(3));
    if(s.total===lastSecond)return;
    lastSecond=s.total;
    if(phase==='counter'){
      const long=s.days>0;
      el('digits').classList.toggle('long',long);
      el('dayUnit').hidden=el('dayColon').hidden=!long;
      put('headline','Countdown to '+s.year);
      put('days',s.days);put('hours',two(s.hours));put('minutes',two(s.minutes));put('seconds',two(s.seconds));
      const unit=(n,word)=>n+' '+word+(n===1?'':'s');
      const label=(long?unit(s.days,'day')+', ':'')+unit(s.hours,'hour')+', '+unit(s.minutes,'minute')+', '+unit(s.seconds,'second')+' until '+s.year;
      el('digits').setAttribute('aria-label',label);
    } else if(phase==='minute'){
      put('smallSeconds',s.total);put('minuteTitle','until '+s.year);
      if(changed)put('a11y',s.total+' seconds until '+s.year);
    } else if(phase==='final'){
      const n=el('giant');n.classList.remove('punch');put('giant',s.total);
      void n.offsetWidth;n.classList.add('punch');put('a11y',s.total);
      tap(s.total===1);
    }
  }
  // Match the camera to civil time, including late arrivals and resumed displays.
  let currentShot, lastFade;
  function camera(now,s) {
    const cue = Countdown.towerCue(now);
    const active=cue!==null;
    if(active!==currentShot) {
      body.classList.toggle('tower',active);
      currentShot=active;
    }
    const since=now-Countdown.midnight(Countdown.yearOf(now));
    const boundary=s.replay ? Infinity : Math.min(Math.abs(s.delta-73000),Math.abs(since-(s.duration+2)*1000));
    const fade=Math.min(1,Math.max(0,(1080-boundary)/730));
    if(fade!==lastFade){el('cut').style.opacity=fade;lastFade=fade}
  }
  let animation, failedCanvas=false, lastTick=-Infinity;
  function paint(ms) {
    if(document.hidden)return;
    if(ms-lastTick>980){clock.check();lastTick=ms}
    const now=clock.read();
    const s=Countdown.timeline(now);
    if(Math.floor(now/1000)!==lastClockUpdate){
      updateClock(now);lastClockUpdate=Math.floor(now/1000);
    }
    camera(now,s);render(s);
    if(!failedCanvas){
      try {window.renderScene(ms,now,s)}
      catch(error){failedCanvas=true;console.error(error)}
    }
    animation=requestAnimationFrame(paint);
  }
  function resume(){
    cancelAnimationFrame(animation);
    if(!document.hidden){
      clock.check(true);keepAwake();lastClockUpdate=-Infinity;paint(performance.now());
    }
  }
  document.addEventListener('visibilitychange',resume);
  window.addEventListener('pageshow',resume);
  window.addEventListener('online',()=>clock.check(true));
  paint(performance.now());
})();
