// Short physical effects only. No samples or audio permissions.
let ac,noise,master;
export function audio(on) {
  try {
    if(!ac && on) {
      ac=new AudioContext();
      master=ac.createGain();master.connect(ac.destination);
      noise=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate);
      const samples=noise.getChannelData(0);
      for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1;
    }
    if(ac) {
      master.gain.value=on?.58:0;
      if(on && ac.state==='suspended')ac.resume().catch(()=>{});
    }
  } catch { /* Silent play if Web Audio is unavailable. */ }
}
export function disposeSound(){ac?.close().catch(()=>{});ac=null}
function voice(source,frequency,volume,length,delay=0) {
  if(!ac || ac.state!=='running')return;
  const start=ac.currentTime+delay;
  const gain=ac.createGain();
  gain.gain.setValueAtTime(.0001,start);
  gain.gain.exponentialRampToValueAtTime(volume,start+.006);
  gain.gain.exponentialRampToValueAtTime(.0001,start+length);
  gain.connect(master);
  let node;
  if(source==='noise') {
    node=ac.createBufferSource();node.buffer=noise;
    const filter=ac.createBiquadFilter();
    filter.type='bandpass';filter.frequency.value=frequency;filter.Q.value=1.6;
    node.connect(filter);filter.connect(gain);
  } else {
    node=ac.createOscillator();node.type='sine';node.frequency.value=frequency;
    if(source==='wood')node.frequency.exponentialRampToValueAtTime(frequency*.6,start+length);
    node.connect(gain);
  }
  node.start(start);node.stop(start+length+.02);
}
export function effect(kind,amount=1) {
  if(!ac || !master.gain.value)return;
  if(kind==='score'){
    if(!amount)return;
    const pitch=amount===100?1396:amount>=40?1046:848;
    voice('bell',pitch,.19,.46);voice('bell',pitch*2.04,.042,.32);
    if(amount===100) voice('bell',pitch,.18,.5,.14);
  } else if(kind==='roll') {
    voice('noise',155+amount*.16,.62,.98);
    voice('noise',78,.65,1.1);
    for(let j=0;j<4;j++)voice('wood',98+j*7,.055,.09,j*.057);
  } else {
    const energy=Math.min(1,.35+amount*.23);
    voice('wood',kind==='rim'?580:176,.32*energy,.15);
    voice('noise',kind==='rim'?1970:760,.42*energy,.09);
    if(kind==='deck')voice('wood',94,.26,.24,.05);
  }
}
