const calls=VOICE_FILES;
let muted=false,ctx=null,active=null,started=false;
const voices={};
function tone(f,end,seconds,gain=.05,type='sine',delay=0){
 if(!ctx||muted)return;
 const t=ctx.currentTime+delay,osc=ctx.createOscillator(),vol=ctx.createGain();
 osc.type=type;osc.frequency.setValueAtTime(f,t);osc.frequency.exponentialRampToValueAtTime(end,t+seconds);
 vol.gain.setValueAtTime(.0001,t);vol.gain.exponentialRampToValueAtTime(gain,t+.009);vol.gain.exponentialRampToValueAtTime(.0001,t+seconds);
 osc.connect(vol);vol.connect(ctx.destination);osc.start(t);osc.stop(t+seconds+.01)
}
// Deal each reaction once before reshuffling. Do not replay the last
// line at the start of the next cycle, even for two-clip reactions.
const pools=new Map(),last=new Map();
function nextCall(key){
 let bag=pools.get(key);
 if(!bag?.length){
   const group=key==='powerUp'?'special':key;
   bag=Object.keys(calls).filter(id=>id.replace(/[0-9]+$/,'')===group&&(key!=='powerUp'||id!=='special'));
   if(!bag.length)return;
   for(let i=bag.length-1;i>0;i--){
     const j=Math.floor(Math.random()*(i+1));
     [bag[i],bag[j]]=[bag[j],bag[i]]
   }
   pools.set(key,bag)
 }
 const family=key==='powerUp'?'special':key;
 if(bag.length>1&&bag.at(-1)===last.get(family))[bag[0],bag[bag.length-1]]=[bag.at(-1),bag[0]];
 const pick=bag.pop();last.set(family,pick);return pick
}
let pending='';
function playCall(key){
 const id=nextCall(key);
 if(!id)return;
 const clip=voices[id]??=new Audio(calls[id]);
 active=clip;clip.volume=.86;clip.currentTime=0;
 clip.onended=clip.onerror=()=>{
   if(active!==clip)return;
   active=null;
   if(pending&&!muted){const k=pending;pending='';playCall(k)}
 };
 clip.play().catch(()=>{if(active===clip){active=null;pending=''}})
}
export function speak(key){
 if(muted||!started)return;
 if(active&&!active.ended&&!active.paused){
  // A quick shot can finish while another call is still playing.
  // Save only the most relevant result instead of piling up narration.
  if(key==='ace'||key==='eagle'||key==='birdie'||key==='par'||key==='finish'||key==='sweep'||key==='streak'||key==='sunk')pending=key;
  else if(!pending&&key!=='perfect'&&key!=='special'&&key!=='powerUp')pending=key;
  return
 }
 pending='';playCall(key)
}
export function startAudio(){
 if(muted)return;
 if(!ctx)try{ctx=new (window.AudioContext||window.webkitAudioContext)()}catch{}
 if(ctx?.state==='suspended')ctx.resume().catch(()=>{});
 if(!started){started=true;speak('intro')}
}
export function hush(){pending='';active?.pause();active=null;Object.values(clips).forEach(a=>a.pause());if(ctx?.state==='running')ctx.suspend().catch(()=>{})}
export function toggle(){muted=!muted;if(muted)hush();else{startAudio();effect('tap')}return muted}
export function effect(id){
 if(id==='tap')tone(590,820,.065,.045);
 if(id==='power')tone(800,1020,.1,.044);
 if(id==='putt')tone(750,270,.12,.055,'triangle');
 if(id==='hit'){tone(960,110,.16,.22,'triangle');tone(3100,1200,.094,.067);tone(310,62,.22,.19)}
 if(id==='bounce')tone(340,68,.125,.097,'triangle');
 if(id==='water')for(let i=0;i<19;i++)tone(80+Math.random()*400,300+Math.random()*1800,.15,.025,'sine',i*.019);
 if(id==='cup')for(let i=0;i<4;i++)tone(1060-i*92,640,.124,.086,'triangle',i*.078);
 if(id==='honk'){tone(375,241,.24,.063,'sawtooth');tone(425,312,.18,.043,'triangle',.23)}
 if(id==='siren'){tone(466,951,.33,.052,'triangle');tone(951,466,.36,.053,'triangle',.33)}
}

const clips={};
export function fx(name,volume=.62,rate=1){
 if(muted||!started||!calls[name])return;
 const a=clips[name]??=new Audio(calls[name]);
 a.volume=volume;a.playbackRate=rate;a.currentTime=0;a.play().catch(()=>{})
}
export function reward(rings,full=false){
 tone(1030+rings*153,1660+rings*230,.19,.055,'sine');
 if(full){tone(1575,2950,.34,.041,'triangle',.03);fx('crowd',.42)}
}
export function clubSound(putt=false){
 let clip=putt?'putt':'drive';
 if(calls[clip])fx(clip,.86,putt?1:1+Math.random()*.05);
 else effect(putt?'putt':'hit')
}
