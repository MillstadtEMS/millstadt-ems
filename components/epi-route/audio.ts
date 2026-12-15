import type { GameEvent } from "@/lib/epi-route/engine";

/** No samples, speech, alert tones or microphone. Only called after a user gesture. */
export class RouteSound {
  private audio?:AudioContext;
  private master?:GainNode;
  private noise?:AudioBuffer;

  unlock(){
    try {
      if(!this.audio) {
        const c = this.audio = new AudioContext();
        this.master=c.createGain();
        this.master.gain.value=.43;
        this.master.connect(c.destination);
        this.noise=c.createBuffer(1,c.sampleRate,c.sampleRate);
        const channel=this.noise.getChannelData(0);
        for(let i=0;i<channel.length;i++)channel[i]=Math.random()*2-1;
      }
      void this.audio.resume().catch(()=>{});
    } catch { /* The visual cues always play. */ }
  }
  quiet(){void this.audio?.suspend().catch(()=>{})}
  close(){void this.audio?.close().catch(()=>{});this.audio=undefined;}
  private sweep(hz:number,end:number,seconds:number,level:number,kind:OscillatorType|"air",delay=0){
    const c=this.audio;
    if(!c || !this.master)return;
    const t=c.currentTime+delay;
    const env=c.createGain();
    env.gain.setValueAtTime(.0001,t);
    env.gain.linearRampToValueAtTime(level,t+seconds*.13);
    env.gain.exponentialRampToValueAtTime(.0001,t+seconds);
    env.connect(this.master);
    if(kind==="air"){
      const source=c.createBufferSource(), filter=c.createBiquadFilter();
      source.buffer=this.noise!;
      filter.type="bandpass";
      filter.frequency.setValueAtTime(hz,t);filter.frequency.exponentialRampToValueAtTime(end,t+seconds);
      filter.Q.value=seconds>.35?7:1.1;
      source.connect(filter); filter.connect(env); source.start(t);source.stop(t+seconds);
    }else{
      const osc=c.createOscillator(); osc.type=kind;
      osc.frequency.setValueAtTime(hz,t);osc.frequency.exponentialRampToValueAtTime(end,t+seconds);
      osc.connect(env); osc.start(t);osc.stop(t+seconds);
    }
  }
  buzz(){
    this.sweep(115,187,.53,.075,"sawtooth");
    this.sweep(124,164,.57,.054,"sawtooth",.04);
  }
  breath(){
    this.sweep(1540,710,.83,1,"air");
    this.sweep(592,382,.67,.065,"triangle",.05);
  }
  play(e:GameEvent){
    switch(e.type){
      case "throw": this.sweep(420,3900,.21,.55,"air");break;
      case "helped":
        this.sweep(3400,410,.08,.98,"air");
        this.sweep(730,205,.08,.55,"triangle");
        this.sweep(391,784,.28,.27,"sine",.13);
        this.sweep(784,988,.34,.2,"sine",.24);
        break;
      case "notNeeded":
        this.sweep(128,528,.24,.32,"triangle");
        this.sweep(488,86,.44,.37,"triangle",.16);
        break;
      case "bump":this.sweep(135,38,.31,.78,"triangle");this.sweep(780,82,.18,.52,"air");break;
      case "goodCall":this.sweep(370,497,.15,.18,"sine");break;
      case "kit":this.sweep(445,885,.26,.23,"triangle");this.sweep(630,1250,.23,.19,"triangle",.07);break;
      case "streetEnd":
        [262,330,392,523].forEach((note,i)=>this.sweep(note*.97,note,.51,.19,"triangle",i*.09));
        break;
    }
  }
}
