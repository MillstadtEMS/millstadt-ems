// Procedural rink effects. Only a device-local speech voice may call the action.
const calls={
  drop:['Blades down. Lights out!','Three on three. Own the ice!','Next shift, let’s fly!'],
  one:['No brakes on that one-timer!','One touch. Full launch!'],
  glass:['Somebody order a new window!','That pane just called it quits!'],
  hit:['Shoulder meets shoulder!','Free ride to the boards!','Big stop on the blue line!'],
  save:['The glove says no!','That net is closed!','Denied at the door!'],
  goal:['Light the lamp, Millstadt!','Top shelf delivery!','Turn it up! That’s a goal!'],
  fire:['Three straight! They’re running hot!'],fight:['Gloves up! Tap to take it!'],
  buzzer:['That’s the horn!']
};
export class Sound{
  enabled=true;last=0;
  unlock(){
    if(!this.enabled)return;
    try{
      this.ctx??=new AudioContext();this.ctx.resume().catch(()=>{});
      this.noise??=this.ctx.createBuffer(1,this.ctx.sampleRate,this.ctx.sampleRate);
      if(!this.ready){
        const a=this.noise.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1;
        this.ready=true;
      }
      window.speechSynthesis?.getVoices();
    }catch{}
  }
  tone(f,end,dur,gain,type='sine',delay=0){
    const a=this.ctx;if(!this.enabled||!a)return;
    const out=a.createGain(),t=a.currentTime+delay;
    let src;
    if(type==='noise'){
      src=a.createBufferSource();src.buffer=this.noise;src.loop=true;
      const filter=a.createBiquadFilter();filter.type='bandpass';filter.frequency.value=f;
      src.connect(filter);filter.connect(out);
    }else{
      src=a.createOscillator();src.type=type;src.frequency.setValueAtTime(f,t);
      src.frequency.linearRampToValueAtTime(end,t+dur);src.connect(out);
    }
    out.gain.setValueAtTime(.00001,t);out.gain.linearRampToValueAtTime(gain,t+.008);
    out.gain.setValueAtTime(gain,t+dur*.53);out.gain.exponentialRampToValueAtTime(.00001,t+dur);
    out.connect(a.destination);src.start(t);src.stop(t+dur);
  }
  cue(event,fire){
    const t=event.type;
    if(t==='goal'){
      for(const delay of [0,.48,1])for(const freq of [156,197,234])this.tone(freq-3,freq,.46,.043,'sawtooth',delay);
      this.tone(1150,0,2.32,.22,'noise');
    }else if(t==='buzzer')this.tone(135,131,.88,.11,'square');
    else if(t==='drop')this.tone(1970,2260,.25,.055);
    else if(t==='glass'){for(let i=0;i<11;i++)this.tone(4500+i*148,0,.38,.117,'noise',i*.023)}
    else if(t==='deke')this.tone(3100,0,.21,.09,'noise');
    else {this.tone(196,43,.147,.18,'triangle');this.tone(t==='hit'?365:1410,0,t==='hit'?.33:.1,.25,'noise')}
    const lines=calls[t==='goal'&&fire?'fire':t];
    if(!this.enabled||!lines||performance.now()<this.last&&!['goal','drop','fight','glass','buzzer'].includes(t))return;
    this.last=performance.now()+2150;
    const text=lines[Math.random()*lines.length|0];
    try{
      const voice=window.speechSynthesis?.getVoices().find(v=>v.localService&&/^en[-_]/i.test(v.lang));
      if(voice){
        const u=new SpeechSynthesisUtterance(text);
        u.voice=voice;u.pitch=.87;u.rate=1.12;u.volume=.83;
        window.speechSynthesis.cancel();window.speechSynthesis.speak(u);
      }
    }catch{}
    return text;
  }
  stop(){this.ctx?.suspend().catch(()=>{});window.speechSynthesis?.cancel()}
}
