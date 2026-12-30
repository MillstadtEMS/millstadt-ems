import {createBooth} from './booth/mixer.js';

// The match and the LAN clients read the same sequence of simulation cues.
// Rendering a replay or receiving another snapshot must never call a goal twice.
export class Sound{
  enabled=true;
  contacts=new Set();
  constructor(booth=createBooth('ice')){this.booth=booth}
  start(teams){
    this.teams=teams.map(t=>t.name);
    this.late=this.overtime=this.final=false;
    this.lastId=0;
    return this.booth.start({home:this.teams[0],away:this.teams[1]});
  }
  unlock(){
    if(!this.enabled)return;
    this.booth.unlock();
    try{
      this.ctx??=new AudioContext();
      if(this.ctx.state==='suspended')this.ctx.resume().catch(()=>{});
      if(!this.noise){
        // A short impulse for breaking glass, blades, checks and stick contact.
        // Crowd, arena music, horns and whistle all come from the recording bank.
        this.noise=this.ctx.createBuffer(1,this.ctx.sampleRate,this.ctx.sampleRate);
        const a=this.noise.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1;
      }
    }catch{}
  }
  quiet(){
    for(const source of this.contacts)source.stop();
    this.contacts.clear();
    this.ctx?.suspend().catch(()=>{});
  }
  pause(){this.booth.pause();this.quiet()}
  resume(){this.booth.resume();this.unlock()}
  stop(){this.booth.stop();this.quiet()}
  dispose(){this.booth.dispose();this.ctx?.close().catch(()=>{})}
  toggle(){
    this.enabled=!this.enabled;
    this.booth.mute(!this.enabled);
    if(this.enabled)this.unlock();
    else this.quiet();
  }
  update(v,effect){
    if(this.final)return '';
    const close=Math.abs(v.score[0]-v.score[1])<=1;
    const finalSeconds=v.period===3&&v.time<=10;
    this.booth.pressure(close,finalSeconds||v.period===4);
    let caption='';
    const call=(key,side)=>{
      caption=this.booth.cue(key,{team:this.teams[side]})||caption;
    };
    if(finalSeconds&&!this.late&&v.mode==='play'){
      this.late=true;call('late');
    }
    if(v.period===4&&!this.overtime){
      this.overtime=true;call('overtime');
    }
    for(const e of v.cues)if(e.id>this.lastId){
      this.lastId=e.id;effect(e);this.contact(e.type);
      const {type,side}=e;
      if(type==='goal'){
        const margin=v.score[side]-v.score[1-side];
        if(v.period===4)call('otGoal',side);
        else if(v.streak[side]===3)call('fire',side);
        else if(margin===0)call('equalizer',side);
        else if(margin===-1)call('comeback',side);
        else call('goal',side);
      }else call(type,side);
    }
    if(v.mode==='final'){
      this.final=true;call('win',v.winner);
    }
    return caption;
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
    this.contacts.add(src);
    src.onended=()=>this.contacts.delete(src);
    out.connect(a.destination);src.start(t);src.stop(t+dur);
  }
  contact(t){
    if(t==='glass'){for(let i=0;i<11;i++)this.tone(4500+i*148,0,.38,.117,'noise',i*.023)}
    else if(t==='deke')this.tone(3100,0,.21,.09,'noise');
    else if(['one','shot','pass','fight','hit','save','powerSave'].includes(t)){
      this.tone(196,43,.147,.18,'triangle');
      this.tone(t==='hit'?365:1410,0,t==='hit'?.33:.1,.25,'noise');
    }
  }
}
