import {linePicker} from './calls.js';
import {clamp,LINE} from './sim.js';

// Priorities only arbitrate calls arriving in the same view. Rink effects
// always follow their own simulation event and never replay in slow motion.
const events = {
  pass:['drive',1], deke:['drive',2], drive:['drive',3], shot:['drive',4], one:['drive',5],
  hit:['hit',6], miss:['miss',6], steal:['steal',6], block:['block',7], save:['save',8],
  drop:['whistle',9], last:['last',10], glass:['hit',11], fight:['hit',12],
  goal:['score',13], rally:['score',13], comeback:['comeback',13], fire:['fire',13],
  break:['break',14], overtime:['overtime',14], win:['win',15]
};
export function pressure(view) {
  const {period,time,score,mode,puck,players}=view;
  const closeness=clamp(1-Math.abs(score[0]-score[1])*.28,0,1);
  const late=period===4?1:period===3?clamp((60-time)/50,0,1):0;
  const skater=players[puck.owner];
  const attack=skater?.side===1?-1:1;
  const lane=skater&&skater.k!==3&&mode==='play'&&skater.x*attack>8&&
    skater.x*attack<LINE&&skater.vx*attack>5&&Math.abs(skater.z)<8&&
    !players.some(p=>p.side!==skater.side&&p.k!==3&&!p.down&&
      (p.x-skater.x)*attack>0&&Math.abs(p.z-skater.z)<5);
  const rush=skater&&mode==='play'?clamp((skater.x*attack+3)/LINE,0,1):0;
  const action=mode==='fight'||mode==='goal'||lane||mode==='play'&&puck.shot>=0?1:
    mode==='replay'?.55:rush*.72;
  return {mix:{closeness,late,action},drive:lane?skater.side:-1};
}

export class Sound {
  enabled=true;
  levels={crowd:80,music:40,announcer:100,effects:80};
  sources=new Set();
  running=false;
  pick=linePicker();
  constructor(arena) {
    this.arena=arena;
    for(const [key,value] of Object.entries(this.levels))this.volume(key,value);
  }
  volume(key,value) {
    if(!Object.prototype.hasOwnProperty.call(this.levels,key)||!Number.isFinite(value))return;
    const level=this.levels[key]=clamp(value,0,100);
    if(key!=='effects')this.arena.volume(key,level/100);
    else if(this.fx)this.fx.gain.setTargetAtTime(level/100,this.ctx.currentTime,.012);
  }
  unlock() {
    if(!this.enabled||this.disposed)return;
    try{
      if(!this.ctx){
        const ctx=this.ctx=new AudioContext();
        this.master=ctx.createGain();this.master.connect(ctx.destination);
        this.fx=ctx.createGain();this.fx.gain.value=this.levels.effects/100;this.fx.connect(this.master);
        this.arena.attach(ctx,this.master);
      }
      if(this.ctx.state!=='running')this.ctx.resume().catch(()=>{});
    }catch{} // Captions still work when Web Audio is unavailable.
  }
  start() {
    this.running=true;
    if(!this.enabled||this.disposed)return;
    this.unlock();
    this.arena.start();
  }
  preview() {
    if(!this.enabled||this.disposed)return;
    // Never carry a preview across a resume, replay, or a new matchup.
    if(this.running)this.stop();
    this.start();
    this.effect('shot');
    this.arena.cue('score',{away:false});
    this.previewTimer=setTimeout(()=>this.endPreview(),7800);
  }
  endPreview() {
    if(this.previewTimer!=null)this.stop();
  }
  stop() {
    clearTimeout(this.previewTimer);this.previewTimer=null;
    this.running=false;
    this.arena.stop();
    for(const src of this.sources)src.stop();
    this.sources.clear();
  }
  mute() {
    this.enabled=!this.enabled;
    if(!this.enabled)this.stop();
    if(this.master)this.master.gain.value=this.enabled?1:0;
    if(this.enabled)this.unlock();
  }
  dispose() {
    this.stop();this.disposed=true;this.arena.dispose();
    this.ctx?.close().catch(()=>{});
  }
  // These are short physical game effects. The audience and soundtrack
  // have their own recorded channels, independent of the rink effects bus.
  tone(f,end,dur,gain,type='sine',delay=0) {
    const a=this.ctx;
    if(!this.enabled||!this.running||!a||!this.levels.effects)return;
    const out=a.createGain(),t=a.currentTime+delay;
    let src;
    if(type==='noise'){
      if(!this.noise){
        this.noise=a.createBuffer(1,a.sampleRate,a.sampleRate);
        const data=this.noise.getChannelData(0);
        for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
      }
      src=a.createBufferSource();src.buffer=this.noise;
      const filter=a.createBiquadFilter();filter.type='bandpass';filter.frequency.value=f;
      src.connect(filter);filter.connect(out);
    }else{
      src=a.createOscillator();src.type=type;src.frequency.setValueAtTime(f,t);
      src.frequency.linearRampToValueAtTime(end,t+dur);src.connect(out);
    }
    out.gain.setValueAtTime(.00001,t);out.gain.linearRampToValueAtTime(gain,t+.008);
    out.gain.setValueAtTime(gain,t+dur*.53);out.gain.exponentialRampToValueAtTime(.00001,t+dur);
    out.connect(this.fx);
    this.sources.add(src);src.onended=()=>{this.sources.delete(src);src.disconnect();out.disconnect()};
    src.start(t);src.stop(t+dur);
  }
  effect(t) {
    // The recorded arena channel already has the goal and period horns.
    if(t==='goal'||t==='buzzer')return;
    if(t==='drop')this.tone(355,106,.08,.11,'triangle');
    else if(t==='glass'){for(let i=0;i<11;i++)this.tone(4500+i*148,0,.38,.117,'noise',i*.023)}
    else if(t==='deke')this.tone(3100,0,.21,.09,'noise');
    else {this.tone(196,43,.147,.18,'triangle');this.tone(t==='hit'?365:1410,0,t==='hit'?.33:.1,.25,'noise')}
  }
  call(key,type,teams,side,crowdOnly=false,special) {
    const text=crowdOnly?undefined:this.pick(type,teams,side);
    if(this.enabled&&this.running){
      const info={away:side===1};
      if(crowdOnly)info.crowdOnly=true;
      if(type==='matchup')info.teams=teams.map(t=>t.name);
      if(type==='win'){
        if(teams[side])info.winner=teams[side].name;
        else info.tie=true;
      }
      const detail=special||{rally:'comeback',pass:'pass',deke:'deke',shot:'puck',one:'one',glass:'glass',fight:'fight'}[type];
      if(detail)info.detail=detail;
      this.arena.cue(key,info);
    }
    return text;
  }
  introduce(teams,side) {
    return this.pick('intro',teams,side);
  }
  begin(teams,now) {
    this.teams=teams;this.lastId=0;this.wasLate=false;this.drive=-1;this.finished=false;
    this.quietUntil=now+2500;this.previousRank=10;this.start();
    return this.call('matchup','matchup',teams,0);
  }
  skip(view) {
    this.lastId=view?.cues.at(-1)?.id??this.lastId;
  }
  tick(view,now) {
    const {mix,drive}=pressure(view);
    if(this.enabled&&this.running)this.arena.mix(mix);
    let chosen,side,rank=0;
    const offer=(type,team)=>{
      const priority=events[type]?.[1]||0;
      if(priority>=rank&&priority){chosen=type;side=team;rank=priority}
    };
    if(drive!==-1&&this.drive!==drive)offer('drive',drive);
    this.drive=drive;
    const late=view.period===3&&view.time<=10&&view.time>0&&view.mode==='play';
    if(late&&!this.wasLate){offer('last',-1);this.wasLate=true}
    for(const cue of view.cues){
      if(cue.id<=this.lastId)continue;
      this.lastId=cue.id;
      this.effect(cue.type);
      let type=cue.type;
      if(type==='goal'&&view.period!==4){
        const deficit=view.score[1-cue.side]-view.score[cue.side];
        if(view.streak[cue.side]===3)type='fire';
        else if(deficit===0)type='comeback'; // Equalizer, no team ahead.
        else if(deficit===1)type='rally'; // Scoring team still trails by one.
      }
      if(type==='buzzer')type=view.period===3?'overtime':'break';
      offer(type,cue.side);
    }
    if(view.mode==='final'&&!this.finished){
      this.finished=true;offer('win',view.winner);
    }
    if(!chosen||this.finished&&chosen!=='win')return;
    const special=chosen==='goal'&&view.period===4?'otGoal':
      chosen==='save'&&view.puck.power?'powerSave':undefined;
    // Give calls room. Big moments cut through chatter, not vice versa.
    // A pass often arrives well inside the quiet window. The shot must
    // reach the mixer promptly so it can take priority over that pass.
    const shotAfterFeed=rank>=4&&rank<=5&&this.previousRank<4;
    if(rank<10&&now<this.quietUntil&&!shotAfterFeed&&!(rank>=6&&this.previousRank<6)){
      // The booth may still be introducing teams at the opening draw.
      // The whistle and crowd reactions still need to land with the play.
      if(rank>=6)this.call(events[chosen][0],chosen,this.teams,side,true,special);
      return;
    }
    this.previousRank=rank;
    this.quietUntil=now+(rank>=10?2600:rank>=6?2200:2900);
    return this.call(events[chosen][0],chosen,this.teams,side,false,special);
  }
}
