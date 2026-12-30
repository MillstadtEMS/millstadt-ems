// The short transients run on the audio clock, independently of animation.
const source=name=>'./sound/'+name+'.mp3';
export function machineAudio(prefs){
  let ctx,noise,roll,filter,master,bed,current=-1,busyUntil=0,voices={},enabled=false;
  const last={};
  function open(){
    if(!window.AudioContext&&!window.webkitAudioContext)return;
    if(!ctx){
      ctx=new (window.AudioContext||window.webkitAudioContext)({latencyHint:'interactive'});
      master=ctx.createDynamicsCompressor();master.connect(ctx.destination);
      noise=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate);
      let d=noise.getChannelData(0);
      for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
      let a=ctx.createBufferSource();a.buffer=noise;a.loop=true;
      filter=ctx.createBiquadFilter();filter.type='lowpass';roll=ctx.createGain();roll.gain.value=0;
      a.connect(filter).connect(roll).connect(master);a.start();
      for(const name of ['dispatch','announcer']){
        const player=new Audio(source(name));player.preload='auto';
        const node=ctx.createMediaElementSource(player),amp=ctx.createGain();
        node.connect(amp).connect(master);voices[name]={player,amp};
      }
    }
    enabled=true;
    if(ctx.state==='suspended')ctx.resume().catch(()=>{});
  }
  function music(track,urgency=0){
    if(!enabled||!ctx)return;
    if(track!==current){
      if(bed){bed.pause();bed.removeAttribute('src');bed.load()}
      current=track;bed=new Audio(source('music'+track));bed.loop=true;
      bed.volume=prefs.music*.38;bed.play().catch(()=>{});
    }
    if(bed){
      bed.volume=prefs.music*(ctx.currentTime<busyUntil?.16:.41);
      const speed=1+urgency*.035;
      if(bed.playbackRate!==speed)bed.playbackRate=speed;
    }
  }
  function say(name,index){
    if(!enabled||!ctx||!prefs.voices||ctx.currentTime<busyUntil)return;
    const {player,amp}=voices[name],span=name==='dispatch'?4:2;
    const t=ctx.currentTime;busyUntil=t+span-.1;
    player.currentTime=index*span;
    amp.gain.cancelScheduledValues(t);amp.gain.setValueAtTime(prefs.voices*.86,t);
    amp.gain.setValueAtTime(prefs.voices*.86,t+span-.13);amp.gain.linearRampToValueAtTime(0,t+span-.02);
    player.play().catch(()=>{busyUntil=0});
  }
  function pulse(freq,end,level,duration,delay=0,kind='sine',q=1){
    const t=ctx.currentTime+delay,g=ctx.createGain();
    let osc;
    if(kind==='noise'){
      osc=ctx.createBufferSource();osc.buffer=noise;
      const f=ctx.createBiquadFilter();f.type='bandpass';f.frequency.value=freq;f.Q.value=q;
      osc.connect(f).connect(g);
    }else{
      osc=ctx.createOscillator();osc.type=kind;
      osc.frequency.setValueAtTime(freq,t);osc.frequency.exponentialRampToValueAtTime(end,t+duration);
      osc.connect(g);
    }
    g.connect(master);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(Math.max(.0001,level),t+.002);
    g.gain.exponentialRampToValueAtTime(.0001,t+duration);
    osc.start(t);osc.stop(t+duration+.01);
  }
  function fx(type,speed=750){
    if(!enabled||!ctx)return;
    const t=ctx.currentTime;if(t-(last[type]??-1)<(type==='flip'?.009:.052))return;last[type]=t;
    const m=prefs.effects*Math.min(1,speed/800),e=prefs.emergency;
    const clack=(pitch,vol,tail)=>{pulse(pitch*7,1,vol,tail*.6,0,'noise',1.2);pulse(pitch,pitch*.58,vol*.64,tail,0,'triangle')};
    switch(type){
      case 'flip':clack(speed>500?245:155,m*.7,.09);pulse(2530,2200,.17*m,.04,.009,'noise');break;
      case 'rubber':clack(350,m*.32,.075);break;
      case 'metal':pulse(1820,1690,.13*m,.12);pulse(5160,1,.46*m,.046,0,'noise');break;
      case 'bumper':clack(180,.65*m,.15);pulse(760,310,.25*m,.16);break;
      case 'lock':case 'kick':case 'target':clack(130,m*.72,.19);pulse(2600,1,m*.48,.08,.035,'noise');break;
      case 'sling':pulse(580,118,m*.27,.13,0,'triangle');break;
      case 'spinner':for(let i=0;i<5;i++)pulse(2390,1,m*.31,.027,.025*i+.004*i*i,'noise');break;
      case 'launch':clack(104,m,.24);pulse(930,1,m*.35,.45,.02,'noise');pulse(65,154,e*.1,.9,0,'sawtooth');break;
      case 'drain':clack(90,m,.26);pulse(133,64,.3*m,.24,.125);pulse(700,1,.7*m,.25,.12,'noise');break;
      case 'coin':pulse(3452,3340,.17*m,.36);pulse(4830,4720,.12*m,.24,.082);break;
      case 'pager':pulse(634,634,.16*e,.32);pulse(884,884,.14*e,.53,.22);break;
      case 'horn':for(const pitch of [155,194,231]) pulse(pitch,pitch*.986,.09*e,.64,0,'sawtooth');break;
      case 'rotor':for(let i=0;i<20;i++)pulse(195+i*7,1,Math.sin(i*.157)*e*.71,.147,.061*i,'noise');break;
      case 'siren':for(let i=0;i<3;i++){pulse(535,1290,e*.085,.23,.38*i,'triangle');pulse(1290,535,e*.085,.16,.38*i+.22,'triangle')}break;
      case 'jackpot':for(let i=0;i<8;i++)pulse(800+170*i,800+170*i,m*.18,.38,.06*i);break;
    }
  }
  function rolling(ball){
    if(!enabled||!ctx)return;
    const rate=ball&&!ball.ready?Math.min(1,Math.hypot(ball.vx,ball.vy)/1450):0;
    filter.frequency.setTargetAtTime(90+rate*(ball?.z?1300:480),ctx.currentTime,.045);
    roll.gain.setTargetAtTime(rate*prefs.effects*.24,ctx.currentTime,.035);
  }
  function quiet(){
    enabled=false;bed?.pause();bed=null;current=-1;
    for(const v of Object.values(voices))v.player.pause();
    if(ctx){busyUntil=0;roll.gain.value=0;ctx.suspend().catch(()=>{})}
  }
  function dispose(){quiet();ctx?.close().catch(()=>{});ctx=null;voices={}}
  return {open,quiet,dispose,fx,music,say,rolling};
}
