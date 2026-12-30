import {Machine} from './physics.js';
import {tables,player,shot,log,labels} from './rules.js';

const values={target:600,bumper:260,bank:5000,lock:1750,ramp:2800,inlane:450,outlane:200,spinner:850,sling:150};
export function session({table,seed,count,slope,calendar,audio,onTurn,onEnd}){
  const roster=Array.from({length:count},()=>player(table,seed));
  const self={roster,turn:0,done:false,begin,advance,nudge};
  let machine,p,state,wait,heat,safe,comboLeft,secret,open,age,skill,lit,near;
  function begin(){
    p=self.p=roster[self.turn];
    state=self.state={table,time:0,score:p.score,ball:p.ball,combo:1,locked:p.locked,flash:'',flashTime:0,lights:{},radar:0,doors:0,wizard:p.wizard,save:0,tilt:false,mode:''};
    machine=self.machine=new Machine(table,event);machine.slope=slope;machine.serve();
    wait=heat=comboLeft=secret=open=lit=near=age=0;safe=true;skill=false;
    if(p.wizard){state.mode='All Call';lit=18}
    cue();
  }
  function cue(){
    const call=p.deck[p.cleared.length%25];
    state.call=call;state.mission=call.name;state.cue=call.route[p.cursor];
    state.progress=p.cursor/call.route.length;state.hint=labels[state.cue];
    state.score=p.score;state.locked=p.locked;
  }
  function announce(line,voice,seconds=1.45){
    state.flash=line;state.flashTime=seconds;
    if(voice!==undefined)audio.say('announcer',voice);
  }
  function multiball(total){
    machine.multi(total);log(p,'multi');lit=22;open=4;
    state.mode=total===6?'ALL CALL':tables[table][2]+' multiball';
    announce(state.mode+' · '+total+' balls',total===6?7:2,2.2);
    audio.fx('siren');p.locked=0;
  }
  function event(key,e){
    audio.fx(key,e.speed||800);
    if(key==='launch'){
      age=0;skill=true;state.save=safe?8:0;audio.fx(table===1?'pager':'coin');return;
    }
    if(key==='drain'){
      if(!machine.active)wait=1;
      return;
    }
    if(state.tilt||!values[key])return;
    state.lights[key]=.6;
    log(p,key);let award=values[key];
    if(comboLeft>0&&state.last!==key)state.combo=Math.min(8,state.combo+1);
    p.peak=Math.max(p.peak,state.combo);
    state.last=key;comboLeft=2.8;
    if(skill&&age<4&&key===['bumper','target','spinner','lock'][table]){
      award+=3200;announce('Skill shot +3,200',0);log(p,'skills');
    }
    skill=false;
    if(key===calendar.eventShot){award+=390;log(p,'event')}
    if(key==='outlane')near=1.5;
    if(key==='bank'||key==='lock'||key==='ramp'){
      open=2.3;
      if(key==='bank'){audio.fx('horn');secret=14;announce('Secret ramp open')}
      if(key==='ramp'){audio.fx('rotor');if(e.secret){award+=28000;log(p,'secret');announce('Secret rescue +28,000')}}
      if((lit>0||machine.active>1)&&key==='ramp'){
        award+=p.pot;audio.fx('jackpot');announce(tables[table][3]+' jackpot',3);log(p,'jackpots');p.pot=25000;
      }
      if(key==='lock'){
        if(machine.active===1&&++p.locked>=3)multiball(table===1?5:3);
        else if(p.stats.lock%3===2){
          log(p,'mystery');const v=Math.floor(p.rng()*3);
          if(v===0){secret=18;announce('Mystery · Secret ramp')}
          if(v===1){award+=10000;announce('Mystery +10,000')}
          if(v===2){p.pot+=25000;announce('Mystery · Jackpot +25,000')}
        }else if(machine.active===1)announce('Lock '+p.locked+' of 3');
      }
    }
    if(state.combo>=5&&key==='spinner'){secret=18;announce('Hidden route open')}
    const step=shot(p,key);
    if(step==='clear'||step==='wizard'){
      award+=5000;audio.fx('pager');open=3;
      announce(state.mission+' complete',4);
      if(step==='wizard')multiball(6);
      else if(p.cleared.length%2===0)multiball(table===1?5:3);
      if(p.cleared.length===3){p.extra++;log(p,'extras');if(step!=='wizard')announce('Extra ball',5)}
    }
    if(near&&key!=='outlane'&&machine.active===1){log(p,'near');award+=2000;near=0;announce('Close call +2,000')}
    p.pot+=Math.floor(values[key]/5);
    p.score+=award*state.combo;state.wizard=p.wizard;
    cue();
  }
  function next(){
    wait=0;
    if(state.save>0&&safe&&!state.tilt){
      log(p,'saves');safe=false;state.save=0;machine.serve();announce('Ball saved',1);return;
    }
    if(p.extra>0){p.extra--;begin();announce('Extra ball',5);return}
    if(self.turn===roster.length-1&&p.ball===3){self.done=true;onEnd(self);return}
    p.ball=Math.min(3,p.ball+1);self.turn=(self.turn+1)%roster.length;
    begin();onTurn(self);
  }
  function nudge(x,y){
    if(machine.ready||wait||self.done||state.tilt)return;
    heat+=1;
    if(heat>=2.7){state.tilt=true;state.save=0;announce('TILT · Flippers off',undefined,5);audio.fx('horn');return}
    machine.nudge(x,y);audio.fx('kick');
    if(heat>1.6)announce('Danger · Easy on the glass');
  }
  function advance(dt,input){
    if(self.done)return;
    state.time+=dt;state.flashTime=Math.max(0,state.flashTime-dt);
    if(wait){if((wait-=dt)<=0)next();return}
    if(!machine.ready){
      state.save=Math.max(0,state.save-dt);age+=dt;heat=Math.max(0,heat-dt*.46);
      near=Math.max(0,near-dt);
      if((comboLeft-=dt)<=0)state.combo=1;
      if((lit-=dt)<=0&&machine.active<=1)state.mode='';
    }
    for(const k of Object.keys(state.lights))state.lights[k]=Math.max(0,state.lights[k]-dt);
    machine.secret=(secret-=dt)>0;
    state.doors=Math.max(0,Math.min(1,state.doors+((open-=dt)>0?1:-1)*dt*2));
    machine.step(dt,state.tilt?{}:input);
    const b=machine.balls[0];
    if(b)state.radar=Math.round(Math.hypot(b.vx,b.vy)*.027/22*2.236936);
    audio.rolling(b);
    audio.music(machine.active>1?4:table,p.cursor+(lit>0?1:0));
    self.ending=wait>0;
  }
  begin();
  return self;
}
