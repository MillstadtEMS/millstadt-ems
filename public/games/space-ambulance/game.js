(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const icons = {
    back:'M14 5l-7 7 7 7',
    person:'M4 21v-2a5 5 0 015-5h6a5 5 0 015 5v2M16 7a4 4 0 11-8 0 4 4 0 018 0Z',
    duo:'M2 20v-2a4 4 0 014-4h5a4 4 0 014 4v2M12 7.5a3.5 3.5 0 11-7 0 3.5 3.5 0 017 0ZM16 4q6 3.5 0 7M18 14q4 0 4 6',
    play:'M5 2L22 12 5 22Z',pause:'M6 3h3v18H6z M15 3h3v18h-3z',
    sound:'M11 4L5 9H2v6h3l6 5z M15 8q4 4 0 8 M18 5q7 7 0 14',
    mute:'M11 4L5 9H2v6h3l6 5z M16 9l6 6m0-6l-6 6',
    expand:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',
    cup:'M6 3h12v5a6 6 0 01-12 0Z M6 5H2q0 7 5 7m11-7h4q0 7-5 7m-5 2v6m-5 1h10',
    pad:'M8 5h8q4 0 5 5l1 7q-1 5-6-1H8q-5 6-6 1l1-7q1-5 5-5ZM6 11h4 M8 9v4 M15 12h.2 M17 10h.2',
    left:'M16 4L7 12l9 8',right:'M8 4l9 8-9 8',thrust:'M3 18L12 3l9 15-9-5zM12 17v4',
    pulse:'M3 12a9 9 0 1018 0 9 9 0 10-18 0M9 12a3 3 0 106 0 3 3 0 10-6 0'
  };
  function icon(name) {
    const fill=['play','pause'].includes(name)?'currentColor':'none';
    return '<svg viewBox="0 0 24 24" aria-hidden="true" fill="'+fill+'" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[name]+'"/></svg>';
  }
  document.querySelectorAll('[data-icon]').forEach(i=>i.innerHTML=icon(i.dataset.icon));
  const game=$('mission'), panel=$('panel'), shade=$('shade');
  const paint=SpacePaint.make($('view'));
  const inputs=new Set(), pointers=new Map();
  const scoreKey='millstadt.arcade.debris-rescue.v1';
  let players=1, g=null, screen='title', pausedFrom, last=0, stopped=false;
  let ctx, master, muted=false, padMode=false, focusIndex=2;
  let letters, cursor, report='', reportUntil=0, lastPad=[], frameId;
  let scores=[];
  try {
    const data=JSON.parse(localStorage.getItem(scoreKey)||'[]');
    if(Array.isArray(data))scores=data.filter(row=>row&&/^[A-Z]{3}$/.test(row.initials)&&typeof row.initials==='string'&&Number.isSafeInteger(row.score)&&row.score>=0).slice(0,10).map(({initials,score})=>({initials,score}));
  }catch{}
  function active(){return !document.hidden&&!stopped&&window.district39ArcadeActive?.()!==false}
  function audio(){
    if(!active()||muted)return;
    try{
      if(!ctx) {
        ctx=new AudioContext();
        master=ctx.createGain();master.gain.value=.34;master.connect(ctx.destination);
      }
      if(ctx.state==='suspended')ctx.resume().catch(()=>{});
    }catch{}
  }
  function tone(f,to,seconds,gain,delay=0,wave='sine'){
    if(!ctx||!master||muted||!active())return;
    const o=ctx.createOscillator(),v=ctx.createGain(),at=ctx.currentTime+delay;
    o.type=wave;o.frequency.setValueAtTime(f,at);o.frequency.exponentialRampToValueAtTime(to,at+seconds);
    v.gain.setValueAtTime(.0001,at);v.gain.linearRampToValueAtTime(gain,at+.009);
    v.gain.exponentialRampToValueAtTime(.0001,at+seconds);
    o.connect(v);v.connect(master);o.start(at);o.stop(at+seconds);
  }
  function music(){
    const track=$('music');
    if(!muted&&active()&&screen==='play'){
      track.volume=.32;
      track.play().catch(()=>{});
    }else track.pause();
  }
  function sound(type){
    if(['fire','police','shield','siren'].includes(type)) {
      tone(460,930,.28,.15);tone(730,1230,.32,.15,.10);
    }
    if(type==='cometHit')tone(170,92,.22,.25,0,'triangle');
    if(type==='cometClear')tone(240,960,.65,.26,0,'triangle');
    if(type==='pulse')tone(580,260,.14,.125);
    if(type==='split'||type==='pop')tone(275,76,.24,.22,0,'triangle');
    if(type==='repair')tone(460,190,.48,.15);
    if(type==='ready')tone(420,715,.16,.14);
    if(['launch','rescue','dock','finish'].includes(type)){
      const base=type==='rescue'?493.88:329.63;
      [1,1.25,1.5,2].forEach((m,i)=>tone(base*m,base*m,.31,.14,i*.077));
    }
  }
  function soundIcon(){
    $('sound').innerHTML=icon(muted?'mute':'sound');
    $('sound').title=muted?'Unmute':'Mute';
    $('sound').setAttribute('aria-label',$('sound').title);
  }
  $('sound').onclick=()=>{
    muted=!muted;
    if(muted)ctx?.suspend().catch(()=>{});else{audio();tone(530,685,.2,.2)}
    soundIcon();music();
  };
  soundIcon();
  $('expand').hidden=!document.fullscreenEnabled;
  $('expand').onclick=()=>{(document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()).catch(()=>{})};
  function exit(){
    if(window.parent!==window)window.parent.postMessage('district39:exit','*');else location.assign('/games');
  }
  $('exit').onclick=exit;
  function buttons(){
    if(!shade.hidden)return Array.from(panel.querySelectorAll('button'));
    return ['solo','duo','launch','guide','records','sound','exit'].map($);
  }
  function select(i){
    const b=buttons();focusIndex=(i+b.length)%b.length;
    document.querySelectorAll('.selected').forEach(x=>x.classList.remove('selected'));
    if(padMode&&screen!=='play'){
      b[focusIndex]?.classList.add('selected');
      if(screen!=='guide')b[focusIndex]?.scrollIntoView({block:'nearest'});
    }
  }
  function clearInput(){
    inputs.clear();pointers.clear();
    document.querySelectorAll('.held').forEach(b=>b.classList.remove('held'));
  }
  function show(next,index=0){
    clearInput();screen=next;music();
    shade.hidden=['play','title'].includes(next);
    $('title').hidden=!!g;
    game.hidden=!g;
    $('pause').hidden=!g;
    $('exit').hidden=!!g;
    $('expand').hidden=!!g||!document.fullscreenEnabled;
    if(shade.hidden)panel.replaceChildren();
    for(const el of [$('title'),game,document.querySelector('header')])el.inert=!shade.hidden;
    if(!shade.hidden){panel.scrollTop=0;panel.querySelector('button')?.focus({preventScroll:true})}
    else document.activeElement?.blur();
    select(index);
  }
  function action(id,title,main=false){
    return '<button id="'+id+'"'+(main?' class="primary"':'')+'>'+title+'</button>';
  }
  function modal(id,title,html){
    panel.innerHTML='<h2 id="heading">'+title+'</h2>'+html;
    show(id);
  }
  function menu(){
    g=null;show('title',2);
  }
  function setPlayers(n){
    players=n;
    $('solo').setAttribute('aria-pressed',n===1);
    $('duo').setAttribute('aria-pressed',n===2);
  }
  $('solo').onclick=()=>setPlayers(1);
  $('duo').onclick=()=>setPlayers(2);
  function guide(){
    pausedFrom=screen;
    modal('guide','How to play',
      '<p>Turn and thrust to fly. Release thrust to drift. Cross an edge to wrap around. Hold pulse to break up rocks and satellites.</p>'+
      '<p>Fly into a bubble for <strong>250 points</strong>. Bring your passengers to the green dock for <strong>500 more each</strong>. Pulses pass safely through astronauts.</p>'+
      '<table><tr><th>Pilot</th><th>Turn</th><th>Thrust</th><th>Pulse</th></tr>'+
      '<tr><td>P1</td><td>← →</td><td>↑</td><td>Space</td></tr><tr><td>P2</td><td>A D</td><td>W</td><td>F</td></tr>'+
      '<tr><td>Pad / stick</td><td>Left / right</td><td>Up / B</td><td>A</td></tr></table>'+
      '<p>On touchscreens, hold the arrow and pulse buttons. In co-op, share lives and points. Use two control sets, or pair a keyboard with a controller.</p>'+
      '<p>Fly through a glowing badge to power up. A bubble shields you. A siren clears nearby debris. A fire drone sends extra pulses. A police drone slows debris down.</p>'+
      '<p>Watch for a giant comet every fifth level. Answer a safety question between levels for an extra life.</p>'+
      '<p>Pause with Esc or Start. Press M to mute. With one controller in co-op, P1 uses the arrow keys and P2 uses the controller.</p>'+action('back','Back',true));
    $('back').onclick=()=>pausedFrom==='pause'?pause():menu();
  }
  $('guide').onclick=guide;
  function highScores(){
    modal('records','High scores','<p>Top flights on this device</p>'+
      (scores.length?'<table>'+scores.map((row,i)=>'<tr><th>'+(i+1)+'</th><td>'+row.initials+'</td><td>'+row.score+'</td></tr>').join('')+'</table>':'<p>Finish a flight to set the first score.</p>')+
      action('back','Back',true));
    $('back').onclick=menu;
  }
  $('records').onclick=highScores;
  function rotateLetter(i,delta){
    cursor=i;letters[i]=String.fromCharCode(65+(letters[i].charCodeAt(0)-65+26+delta)%26);drawLetters();
  }
  function drawLetters(){
    panel.querySelectorAll('#initials b').forEach((b,i)=>{b.textContent=letters[i];b.parentElement.classList.toggle('cursor',cursor===i)});
  }
  // Simple U.S. safety prompts, reviewed against the National 911 Program,
  // National Weather Service and NHTSA resources listed with the game.
  const questions=[
    ['In the U.S., what number do you call for emergency help?', '911','123','555'],
    ['What protects your head on a bike?', 'A fitted bike helmet','A baseball cap','A scarf'],
    ['Where should you walk if there is a sidewalk?', 'On the sidewalk','In the street','On the grass by the cars'],
    ['You hear thunder at the park. Where should you go?', 'Inside a sturdy building','Under a tree','To the swings'],
    ['What helps a 911 dispatcher send help to the right place?', 'The location of the emergency','Your favorite color','The name of a planet'],
    ['When should you buckle up in the car?', 'On every ride','Only on long trips','Only on the highway'],
    ['Which spot is best for crossing the street with a grown-up?', 'A crosswalk','Between parked cars','A driveway'],
    ['When should you hang up after calling 911?', 'When the dispatcher says to','As soon as someone answers','After five seconds'],
    ['What should you check before riding your bike?', 'That the brakes work','The color of the seat','How shiny the pedals are'],
    ['Who should a young child cross the street with?', 'A trusted grown-up','A stuffed animal','A puppy'],
    ['What can help drivers see you on a daytime bike ride?', 'Bright clothes','A tiny bell','Dark clothes'],
    ['When is it right to call 911?', 'When someone needs emergency help','To practice dialing','To ask for the time']
  ];
  function safety(){
    const [question,correct,...others]=questions[(g.level-1)%questions.length];
    const answers=others.slice();
    answers.splice(g.level%3,0,correct);
    modal('quiz','Level '+g.level+' clear',
      '<p>'+g.score+' points · '+g.docked+' delivered</p><h3>Safety bonus · +1 life</h3>'+
      '<p class="question">'+question+'</p>'+answers.map((answer,i)=>action('choice'+i,answer)).join(''));
    answers.forEach((answer,i)=>{
      $('choice'+i).onclick=()=>{
        if(screen!=='quiz')return;
        const right=answer===correct;
        if(right){g.lives++;sound('rescue')}
        const boss=(g.level+1)%5===0;
        modal('next',right?'Extra life!':'Good try!',
          '<p>'+question+'</p><h3>'+correct+'</h3><p>'+g.lives+' '+(g.lives===1?'life':'lives')+' left</p>'+
          (boss?'<p><strong>Giant comet ahead!</strong> Keep pulsing until its glowing ring is gone.</p>':'')+
          action('continue','Launch level '+(g.level+1),true)+action('end','Finish flight'));
        $('continue').onclick=()=>{
          SpaceRescue.nextLevel(g);
          report=boss?'Giant comet! Keep pulsing to break it up.':'Level '+g.level+' · Clear the debris';
          reportUntil=g.time+3;
          audio();sound('launch');show('play');resize();hud();last=performance.now();
        };
        $('end').onclick=finish;
      };
    });
  }
  function finish(){
    const score=g.score;
    const eligible=scores.length<10||score>scores[scores.length-1].score;
    letters=['E','M','S'];cursor=0;
    const fields=letters.map((_,i)=>'<div><button aria-label="Next letter '+(i+1)+'">▲</button><b></b><button aria-label="Previous letter '+(i+1)+'">▼</button></div>').join('');
    modal('result',g.status==='clear'?'Level clear':'Back at base',
      '<p class="score">'+score+' points</p><p>'+g.rescued+' rescued · '+g.docked+' delivered</p>'+
      (eligible?'<h3>Three initials only</h3><div id="initials">'+fields+'</div>'+action('save','Save score',true):'')+
      action('again','Fly again',!eligible)+action('home','Main menu'));
    if(eligible){
      drawLetters();
      panel.querySelectorAll('#initials button').forEach((b,i)=>b.onclick=()=>rotateLetter(i>>1,i%2?-1:1));
      $('save').onclick=()=>{
        const initials=letters.join('');
        if(!/^[A-Z]{3}$/.test(initials))return;
        scores.push({initials,score});scores.sort((a,b)=>b.score-a.score);scores=scores.slice(0,10);
        let saved=true;
        try{localStorage.setItem(scoreKey,JSON.stringify(scores))}catch{saved=false}
        menu();highScores();
        if(!saved)panel.querySelector('p').textContent='Scores are available for this session only.';
      };
    }
    $('again').onclick=launch;$('home').onclick=menu;
  }
  function pause(){
    modal('pause','Flight paused',action('resume','Resume',true)+action('help','How to play')+action('home','End flight'));
    $('resume').onclick=()=>{if(active()){audio();show('play')}};
    $('help').onclick=guide;$('home').onclick=()=>g.score?finish():menu();
  }
  $('pause').onclick=pause;
  function back(){
    if(screen==='play')pause();
    else if(screen==='pause')$('resume').click();
    else if($('back'))$('back').click();
    else if(screen==='title')exit();
    else if(screen==='result')menu();
    else if(screen==='next')finish();
  }
  window.district39Back=()=>{back();return true};
  function reportEvent(type,x,y,points,i){
    paint.event(type,x,y,points,i);
    sound(type);
    const message={
      rescue:'Astronaut aboard! Fly to the green dock.',
      dock:'Docking bonus +'+points,
      shield:'Bubble shield · 10 seconds',siren:'Siren wave · Area cleared!',
      fire:'Fire rescue drone · 12 seconds',police:'Police drone · Slow motion',
      cometClear:'Comet cleared! +1000',
      repair:(players===2?'P'+(i+1)+' · ':'')+'Back to the station for repairs'
    }[type];
    if(message){report=message;reportUntil=g.time+2.6}
  }
  function hud(){
    const timers=[];
    g.players.forEach((p,i)=>{
      const name=players===2?'P'+(i+1)+' ':'';
      if(p.shield)timers.push(name+'Shield '+Math.ceil(p.shield)+'s');
      if(p.fire)timers.push(name+'Fire '+Math.ceil(p.fire)+'s');
    });
    if(g.slow)timers.push('Slow '+Math.ceil(g.slow)+'s');
    const tip=g.grace?'Debris cleared! Rescue and dock · '+Math.ceil(g.grace)+'s':
      g.time<reportUntil?report:g.players.some(p=>p.carrying)?'Dock at the green station for a bonus':timers.join(' · ');
    for(const [id,value] of Object.entries({
      level:String(g.level).padStart(2,'0'),points:String(g.score).padStart(6,'0'),
      lives:String(g.lives),rescued:g.rescued+'/'+(g.rescued+g.astronauts.length),tip
    }))if($(id).textContent!==value)$(id).textContent=value;
  }
  function resize(){
    if(!g)return;
    const w=$('field').clientWidth,h=$('field').clientHeight;
    if(!(w&&h))return;
    const scale=Math.sqrt(615000/(w*h));
    SpaceRescue.resize(g,w*scale,h*scale);
    paint.resize(g);paint.draw(g);
  }
  new ResizeObserver(resize).observe($('field'));
  function touch(){
    const button=(name,label)=>'<button data-control="'+name+'" aria-label="'+label+'">'+icon(name)+'</button>';
    $('touch').innerHTML=Array.from({length:players},(_,i)=>
      '<div class="cluster" data-pilot="'+i+'"><div>'+button('left','Turn left')+button('right','Turn right')+'</div>'+
      (players>1?'<b>P'+(i+1)+'</b>':'')+'<div>'+button('thrust','Thrust')+button('pulse','Pulse')+'</div></div>').join('');
    $('touch').querySelectorAll('button').forEach(b=>{
      b.onpointerdown=e=>{
        e.preventDefault();b.setPointerCapture(e.pointerId);
        pointers.set(e.pointerId,b);b.classList.add('held');
      };
      b.onlostpointercapture=b.onpointercancel=b.onpointerup=e=>{
        pointers.delete(e.pointerId);if(![...pointers.values()].includes(b))b.classList.remove('held');
      };
    });
  }
  function launch(){
    if(!active())return;
    audio();sound('launch');$('music').currentTime=0;
    touch();
    game.hidden=false;
    const width=$('field').clientWidth||1000,height=$('field').clientHeight||615;
    const scale=Math.sqrt(615000/(width*height));
    g=SpaceRescue.create(width*scale,height*scale,players,reportEvent);
    show('play');
    const mobile=getComputedStyle($('touch')).display!=='none';
    report=mobile||padMode?'Clear debris and collect the astronaut bubbles':'← → Turn    ↑ Thrust    Space Pulse';
    reportUntil=5;
    resize();hud();last=performance.now();
  }
  $('launch').onclick=launch;
  function padValues(p){
    const down=i=>!!p?.buttons[i]?.pressed||p?.buttons[i]?.value>.4;
    const x=p?.axes[0]||0,y=p?.axes[1]||0;
    return {left:down(14)||x<-.36,right:down(15)||x>.36,up:down(12)||y<-.4,down:down(13)||y>.4,
      ok:down(0),back:down(1),start:down(9)||down(8),mute:down(3),pulse:down(0)||down(2)||down(7),
      thrust:down(1)||down(5)||down(12)||y<-.4};
  }
  function poll(){
    let pads=[];
    try{pads=Array.from(navigator.getGamepads?.()||[]).filter(p=>p&&p.connected!==false).slice(0,2).map(padValues)}catch{}
    const prev=lastPad;lastPad=pads;
    for(const [i,p] of pads.entries()){
      const edge=key=>p[key]&&!prev[i]?.[key];
      if(screen==='guide'&&(p.up||p.down)){panel.scrollTop+=p.up?-6:6;continue}
      if(edge('mute'))$('sound').click();
      if(screen==='play'){
        if(edge('start'))pause();
        continue;
      }
      if(edge('start')||edge('ok')){
        padMode=true;
        if(edge('start')&&screen==='title')launch();else buttons()[focusIndex]?.click();
        break;
      }
      if(edge('back')){back();break}
      const move=+(edge('right')||edge('down'))-+(edge('left')||edge('up'));
      if(move){padMode=true;select(focusIndex+move)}
    }
    return pads;
  }
  function control(i,pads){
    const keys=i?['KeyA','KeyD','KeyW','KeyF']:['ArrowLeft','ArrowRight','ArrowUp','Space'];
    const key=n=>inputs.has(keys[n]);
    // In co-op one attached pad flies P2 so the other pilot can use arrows.
    const pad=pads[players===2&&pads.length===1?1-i:i];
    const hold=name=>[...pointers.values()].some(b=>Number(b.closest('.cluster').dataset.pilot)===i&&b.dataset.control===name);
    const left=key(0)||hold('left')||pad?.left;
    const right=key(1)||hold('right')||pad?.right;
    return {turn:Number(!!right)-Number(!!left),thrust:key(2)||hold('thrust')||pad?.thrust,
      pulse:key(3)||(!i&&inputs.has('ControlLeft'))||hold('pulse')||pad?.pulse};
  }
  window.addEventListener('keydown',e=>{
    if(!active()||e.metaKey||e.altKey)return;
    const k=e.code;
    if(k==='Tab')return;
    if(screen==='play'&&k==='Space'&&document.activeElement instanceof HTMLButtonElement){
      document.activeElement.blur();
    }
    if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Enter','Escape'].includes(k))e.preventDefault();
    if(screen==='play')inputs.add(k);
    if(e.repeat)return;
    if(k==='Escape'){back();return}
    if(screen==='result'&&$('initials')){
      if(/^Key[A-Z]$/.test(k)){letters[cursor]=k[3];cursor=(cursor+1)%3;drawLetters();return}
      if(k==='Backspace'){cursor=(cursor+2)%3;drawLetters();return}
      if(k==='Enter'&&!padMode&&document.activeElement?.closest('#initials')){$('save').click();return}
    }
    if(screen==='guide'&&['ArrowUp','ArrowDown'].includes(k)){panel.scrollTop+=k==='ArrowUp'?-130:130;return}
    if(k==='KeyM'){$('sound').click();return}
    if(k==='KeyP'&&['pause','play'].includes(screen)){back();return}
    if(screen==='play')return;
    if(k==='Enter'||k==='Space'){
      if(document.activeElement instanceof HTMLButtonElement&&!padMode)document.activeElement.click();
      else buttons()[focusIndex]?.click();
    }else if(k.startsWith('Arrow')){
      padMode=true;select(focusIndex+(['ArrowUp','ArrowLeft'].includes(k)?-1:1));
    }
  });
  window.addEventListener('keyup',e=>inputs.delete(e.code));
  window.addEventListener('pointerdown',()=>{padMode=false;select(focusIndex);audio()},{passive:true});
  window.addEventListener('keydown',e=>{if(e.code==='Tab'){padMode=false;select(focusIndex)}});
  function interrupted(){
    clearInput();
    if(screen==='play')pause();
    ctx?.suspend().catch(()=>{});
    $('music').pause();
  }
  window.addEventListener('blur',interrupted);
  window.addEventListener('gamepaddisconnected',interrupted);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)interrupted()});
  window.addEventListener('district39lifecycle',e=>{if(!e.detail.active)interrupted()});
  window.addEventListener('district39arcadeexit',()=>{
    stopped=true;interrupted();cancelAnimationFrame(frameId);ctx?.close().catch(()=>{});
  },{once:true});
  window.addEventListener('pagehide',interrupted);
  function tick(now){
    if(stopped)return;
    const dt=Math.max(0,Math.min(.065,(now-last)/1000));last=now;
    if(active()){
      const pads=poll();
      if(screen==='play'){
        SpaceRescue.step(g,g.players.map((_,i)=>control(i,pads)),dt);
        paint.draw(g);hud();
        if(g.status==='clear')safety();
        else if(g.status==='over')finish();
      }
    }
    frameId=requestAnimationFrame(tick);
  }
  frameId=requestAnimationFrame(tick);
})();
