// Fixed-step hockey. Positive X is the home attack direction. Every timer is in seconds.
export const STEP=1/60, X=27, Z=13, R=5, LINE=24, POST=2.85;
export const ids = side => [side*4,side*4+1,side*4+2];
export const clamp=(v,l,h)=>Math.max(l,Math.min(v,h));
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const sign=side=>side?-1:1;
const point=(a,b)=>{
  const d=dist(a,b)||1;
  return {x:(b.x-a.x)/d,z:(b.z-a.z)/d};
};
function boards(p,r,bounce) {
  const dx=p.x-clamp(p.x,-X+R,X-R),dz=p.z-clamp(p.z,-Z+R,Z-R);
  const length=Math.hypot(dx,dz);
  if(length<=R-r)return 0;
  const nx=dx/length,nz=dz/length,speed=Math.max(0,p.vx*nx+p.vz*nz);
  p.x-=nx*(length-R+r);p.z-=nz*(length-R+r);
  p.vx-=(1+bounce)*speed*nx;p.vz-=(1+bounce)*speed*nz;
  return speed;
}
export class Match {
  constructor(slots=[0],rng=Math.random){
    this.rng=rng;this.time=180;this.period=1;this.tick=0;this.score=[0,0];
    this.streak=[0,0];this.fire=-1;this.winner=-1;this.cues=[];this.seq=0;
    this.prev={};this.slots={};this.broken=[];this.history=[];this.cool=0;this.heat=0;
    this.totals=[0,1].map(()=>({shots:0,saves:0,hits:0,passes:0}));
    this.setSlots(slots);this.faceoff();
  }
  // Quick Match opts in only for one local player. A disconnected rival
  // must never turn on assistance during a competitive match.
  setRookie(){
    this.friendly=true;
    this.visitorPace=.9;
    this.visitorGoalie=.84;
  }
  setSlots(slots){
    for(const key in this.slots)if(!slots.includes(+key)){
      delete this.slots[key];delete this.prev[key];
    }
    for(const slot of slots)if(this.slots[slot]==null){
      const free=ids(slot%2).filter(i=>this.slot(i)==null);
      this.slots[slot]=free.find(i=>i===this.puck?.owner||i===this.puck?.pass)??free[0];
    }
  }
  cue(type,side,x=0,z=0){
    this.cues.push({type,side,x,z,id:++this.seq});
    if(this.cues.length>5)this.cues.shift();
  }
  phase(mode,t){this.mode=mode;this.delay=t}
  faceoff(){
    this.phase('drop',1.65);this.history=[];this.loose=0;this.queuedAim={};this.passUntil=0;
    this.players=Array.from({length:8},(_,i)=>{
      const side=i>>2,k=i%4,d=sign(side);
      return {i,side,k,x:-d*[1.9,6.7,9.3,22.85][k],z:[0,-6.3,6.3,0][k],vx:0,vz:0,dx:d,dz:0,
        energy:1,boost:false,down:0,dodge:0,wind:0,lock:0,swing:0,held:0,buffer:0,stride:0,save:0};
    });
    this.puck={x:0,z:0,vx:0,vz:0,owner:-1,shot:-1,pass:-1,safe:0,last:-1};
    const order=Object.keys(this.slots).map(Number);this.slots={};this.setSlots(order);
  }
  slot(i){return Object.keys(this.slots).find(k=>this.slots[k]===i)}
  switchTo(side,i,from){
    if(this.slot(i)!=null||!ids(side).includes(i))return;
    // An uncontested pickup belongs to the closest local teammate. Never
    // steal another user's skater or assign a goalie to a human.
    const key=from==null?Object.keys(this.slots).filter(k=>k%2===side)
      .sort((a,b)=>dist(this.players[this.slots[a]],this.players[i])-dist(this.players[this.slots[b]],this.players[i]))[0]
      :this.slot(from);
    if(key!=null)this.slots[key]=i;
  }
  changeSkater(p,x,z){
    const b=this.puck,aiming=Math.hypot(x,z)>.3;
    const loose={x:b.x+b.vx*.12,z:b.z+b.vz*.12};
    const rank=q=>{
      const d=point(p,q);
      return (q.down?100:0)+dist(q,loose)-(aiming?10*(d.x*x+d.z*z):0)
        -(q.i===b.pass||q.i===b.owner?50:0);
    };
    const next=ids(p.side).filter(i=>this.slot(i)==null).map(i=>this.players[i])
      .sort((a,b)=>rank(a)-rank(b))[0];
    if(next)this.switchTo(p.side,next.i,p.i);
  }
  nearest(side,at,except=-1){
    return ids(side).map(i=>this.players[i]).filter(p=>p.i!==except)
      .sort((a,b)=>(dist(a,at)+a.down*18)-(dist(b,at)+b.down*18))[0]
  }
  take(p){
    const b=this.puck,one=b.pass===p.i;
    if(p.k!==3&&b.shot===1-p.side)this.cue('block',p.side,p.x,p.z);
    else if(b.pass>=0&&this.players[b.pass].side!==p.side)this.cue('steal',p.side,p.x,p.z);
    if(one)this.totals[p.side].passes++;
    b.owner=p.i;b.shot=-1;b.pass=-1;p.held=0;b.safe=.15;
    if(p.k!==3)this.switchTo(p.side,p.i);
    const quick=p.buffer>0;
    if(quick||one&&this.slot(p.i)==null&&Math.abs(p.x-sign(p.side)*LINE)<15&&this.rng()<.58)
      this.shoot(p,quick?this.queuedAim[p.i]:0,one);
    delete this.queuedAim[p.i];
  }
  release(p,dx,dz,speed,shot=-1,pass=-1){
    const b=this.puck,len=Math.hypot(dx,dz)||1;
    Object.assign(b,{x:p.x+dx/len*.72,z:p.z+dz/len*.72,vx:speed*dx/len,vz:speed*dz/len,
      owner:-1,last:p.i,safe:.115,shot,pass});
    p.swing=.26;p.buffer=0;
  }
  shoot(p,aim,one=false){
    const d=sign(p.side),g=this.players[7-4*p.side];
    // Pick an open corner by default. A deliberate vertical tilt biases
    // the shot to that post instead of aiming at the goalie's chest.
    const assisted=this.slot(p.i)!=null,lean=clamp(aim||0,-1,1);
    const target=Math.abs(lean)>.24?Math.sign(lean)*(1.58+.86*Math.abs(lean)):
      (g.z+g.vz*.08>.02?-1:1)*(1.75+this.rng()*.6);
    const length=Math.abs(d*LINE-p.x);
    const rookie=this.friendly&&assisted&&p.side===0;
    const scatter=(this.rng()-.5)*Math.max(0,length-10)*(rookie ? .035 : assisted ? .073 : .115);
    const aimZ=rookie?clamp(target+scatter,-POST+.24,POST-.24):target+scatter;
    this.release(p,d*LINE-p.x,aimZ-p.z,(one?56:assisted?43:39)+(this.fire===p.side?12:0),p.side);
    this.puck.power=one||this.fire===p.side;
    this.cue(one?'one':'shot',p.side,p.x,p.z);this.totals[p.side].shots++;
  }
  pass(p,input){
    const mates=ids(p.side).filter(i=>i!==p.i).map(i=>this.players[i]);
    const rank=q=>{
      const dir=point(p,q);
      const aimed=dir.x*(input.x||0)+dir.z*(input.z||0);
      const space=Math.min(5,dist(q,this.nearest(1-p.side,q)));
      return 2*aimed+.024*sign(p.side)*q.x+.1*space-(q.down?8:0);
    };
    const t=mates.sort((a,b)=>rank(b)-rank(a))[0],lead=Math.min(.28,dist(p,t)/38);
    const tx=clamp(t.x+lead*t.vx,-X+1,X-1),tz=clamp(t.z+lead*t.vz,-Z+1,Z-1);
    this.release(p,tx-p.x,tz-p.z,37,-1,t.i);
    this.passUntil=this.tick+Math.ceil(60*(dist(p,t)/31+.24));
    this.switchTo(p.side,t.i,p.i);this.cue('pass',p.side,p.x,p.z);
  }
  fight(p,q){
    this.duel={pair:p.side?[q.i,p.i]:[p.i,q.i],mash:[0,0],result:-1};
    this.phase('fight',3.6);this.cool=28;this.heat=0;this.cue('fight',p.side,p.x,p.z);
  }
  brawl(pressed){
    const a=this.duel;
    for(let s=0;s<2;s++){
      const pilots=Object.keys(this.slots).filter(k=>k%2===s);
      if(pilots.length?pilots.some(k=>pressed[k]?.shoot||pressed[k]?.fight):this.rng()<.078)a.mash[s]++;
    }
    if(this.delay>0 && Math.max(...a.mash)<24)return;
    a.result=a.mash[0]===a.mash[1]? -1 : +(a.mash[1]>a.mash[0]);
    if(a.result>=0){
      const loser=this.players[a.pair[1-a.result]];
      loser.down=1.65;loser.vx=sign(a.result)*11;
      if(this.puck.owner===loser.i)this.release(loser,loser.vx,2,9);
      this.players[a.pair[a.result]].energy=1;
    }
    this.phase('decision',1);
  }
  hit(p,q){
    const dir=point(p,q),force=17+(p.boost?12:0);
    q.vx=dir.x*force;q.vz=dir.z*force;q.down=1.16;p.wind=0;
    if(this.puck.owner===q.i)this.release(q,dir.x,dir.z+.4,11);
    this.totals[p.side].hits++;this.cue('hit',p.side,q.x,q.z);
    if(!this.friendly && ++this.heat>=6 && !this.cool && (this.slot(p.i)!=null||this.slot(q.i)!=null))this.fight(p,q);
  }
  cpu(p){
    const b=this.puck,o=this.players[b.owner],d=sign(p.side),side=p.side;
    const rival=this.friendly&&side===1;
    // Leave time to steer into the draw when tied or trailing.
    if(rival&&!o&&b.last===-1&&this.loose<.3&&this.score[0]<=this.score[1])return {};
    const enemy=this.nearest(1-side,p),near=dist(p,enemy);
    const ready=this.nearest(side,b),toNet=LINE-d*p.x;
    const cover=!o && this.loose>.72 && ids(side).filter(i=>this.slot(i)==null)
      .sort((a,c)=>dist(this.players[a],b)-dist(this.players[c],b))[0]===p.i;
    let target=b,shoot=false,boost=false,pass=false,check=false,deke=false;
    if(o===p){
      target={x:d*21,z:Math.sin(p.i+this.tick*.035)*2.9};
      shoot=p.held>(rival ? .45 : .27) && toNet<13 && (toNet<6||this.rng()<.032);
      pass=!shoot && p.held>.38 && (near<2.7||this.rng()<.004) && this.rng()<.24;
      deke=near<3.8 && p.held>.25 && this.rng()<.06;
      boost=toNet>9 && near<5;
    }else if(b.pass===p.i){
      target={x:p.x+p.vx*.3,z:p.z+p.vz*.3};
    }else if(o?.side===side){
      target={x:clamp(o.x+d*(p.k===2?-6:6),-18,18),z:o.z>0?-5.7:5.7};
      if(p.k===2)target.z=-target.z*.72;
    }else if(cover || p===ready || (this.slot(ready.i)!=null && p===this.nearest(side,b,ready.i) && dist(ready,b)>4)){
      target={x:b.x+b.vx*.10,z:b.z+b.vz*.10};
      check=!!o && (!rival||o.held>.28) && dist(p,o)<2.7 && !p.lock && this.rng()<(rival ? .035 : .055);
      boost=dist(p,b)>6 && p.energy>.22;
    }else{
      target={x:clamp(b.x-d*(p.k===2?11:6),-20,20),z:b.z*.38+(p.k===1?-4:3)};
    }
    const dir=point(p,target),speed=Math.min(1,dist(p,target)*.55);
    return {x:dir.x*speed,z:dir.z*speed,shoot,pass,boost,deke,check};
  }
  skate(p,input,press,human){
    const b=this.puck,has=b.owner===p.i,other=this.nearest(1-p.side,p);
    let x=input.x||0,z=input.z||0;
    const mag=Math.max(1,Math.hypot(x,z));x/=mag;z/=mag;
    p.boost=!!input.boost&&p.energy>(p.boost ? .005 : .16)&&!p.down;
    p.energy=clamp(p.energy+STEP*(p.boost?-.37:.22),0,1);
    if(!has&&press.pass&&human)this.changeSkater(p,x,z);
    if(p.down){
      p.vx*=.962;p.vz*=.962;
    }else{
      if(has)p.held+=STEP;
      if(!this.friendly && press.fight && dist(p,other)<4.5 && !other.down && !this.cool){this.fight(p,other);return}
      const receiving=b.pass===p.i;
      const closePuck=b.owner<0&&b.pass<0&&b.shot<0&&dist(p,b)<2.1&&dist(p,other)>2.5;
      if(press.shoot&&!has&&(receiving||closePuck)){
        p.buffer=receiving ? .8 : .14;this.queuedAim[p.i]=z;
      }else if(has&&press.shoot)this.shoot(p,z);
      else if(has&&press.pass)this.pass(p,input);
      else if(!has&&(press.check||press.shoot)&&!p.lock&&!receiving){
        const carrier=this.players[b.owner];
        const mark=carrier?.side===1-p.side&&carrier.k!==3&&dist(p,carrier)<5.3?carrier:other;
        if(dist(p,mark)<5.3){
          const dir=point(p,{x:mark.x+mark.vx*.09,z:mark.z+mark.vz*.09});
          x=dir.x;z=dir.z;
        }else if(!x&&!z){x=p.dx;z=p.dz}
        const charge=p.boost?18:13;
        p.vx=p.vx*.42+x*charge;p.vz=p.vz*.42+z*charge;
        p.wind=.3;p.lock=.57;
      }
      if(press.deke&&!p.lock && p.energy>=.14){
        p.dodge=.32;p.lock=.65;p.energy-=.14;
        p.vz+=(z?Math.sign(z):p.z>0?-1:1)*14;p.vx+=sign(p.side)*4;this.cue('deke',p.side,p.x,p.z);
      }
      const pace=!human&&p.side===1?(this.visitorPace??1):1;
      const speed=pace*(human?(p.boost?18:11.3):(p.boost?14:8.8))*(this.fire===p.side?1.22:1);
      const effort=Math.hypot(x,z),braking=x*p.vx+z*p.vz<0;
      // Fast first strides, a sharp hockey stop on reversal and some glide
      // on release. Let a deke or checking impulse finish its own motion.
      const accel=(p.dodge||p.wind) ? .048 : !effort ? .109 : !human ? .122 : braking ? .32 : .215;
      p.vx+=(x*speed-p.vx)*accel;p.vz+=(z*speed-p.vz)*accel;
      if(effort){p.dx=x/effort;p.dz=z/effort}
      p.stride+=Math.hypot(p.vx,p.vz)*STEP*1.45;
    }
    p.x+=p.vx*STEP;p.z+=p.vz*STEP;
    const slam=boards(p,.72,.38);
    if(slam>8 && p.down){
      const key=Math.abs(p.z)>Z-1.5?['z',Math.sign(p.z),Math.floor((p.x+X)/3)]:['x',Math.sign(p.x),Math.floor((p.z+Z)/3)];
      if(!this.broken.some(a=>String(a)===String(key))){
        this.broken.push(key);this.cue('glass',p.side,p.x,p.z);
      }
    }
    if(Math.abs(p.z)<POST+.45 && Math.abs(p.x)>LINE-1 && Math.abs(p.x)<LINE+1.8){
      p.x=Math.sign(p.x)*(LINE-1);p.vx*=-.25;
    }
  }
  goalie(p){
    const b=this.puck,d=sign(p.side),near=(LINE+d*b.x)<14;
    if(b.owner===p.i){
      if((p.held+=STEP)>.42)this.pass(p,{x:d});
      return;
    }
    const target=clamp(b.z*(near?.83:.27),-1.95,1.95);
    const reach=.115*(p.side===1?(this.visitorGoalie??1):1);
    const move=clamp(target-p.z,-reach,reach);
    p.vz=move/STEP;p.z+=move;p.dx=d;p.dz=clamp((b.z-p.z)*.1,-.6,.6);
    const front=b.x*d>=-23.6;
    if(!front || dist(p,b)>(b.power&&b.shot>=0?1.08:1.46) || b.owner>=0 || (b.safe>0&&b.last===p.i))return;
    if(b.shot===1-p.side){
      p.save=.33;this.totals[p.side].saves++;this.cue('save',p.side,p.x,p.z);
      if(this.rng()<.45){this.release(p,d,(this.rng()-.5)*2.8,16);return}
    }
    this.take(p);
  }
  goal(side){
    this.score[side]++;this.streak[side]++;this.streak[1-side]=0;
    this.fire=this.streak[side]>=3?side:-1;this.scorer=side;
    this.history.push(this.frame());this.phase('goal',1.45);this.cue('goal',side,this.puck.x,this.puck.z);
    if(this.period===4)this.winner=side;
  }
  slide(){
    const b=this.puck,p=this.players[b.owner];
    if(p){
      b.x=p.x+p.dx*.94;b.z=p.z+p.dz*.94;b.vx=p.vx;b.vz=p.vz;
      boards(b,.22,0);return;
    }
    // A loose puck behind a cage must stay reachable, even in sudden death.
    if(Math.abs(b.x)>LINE&&Math.abs(b.z)<POST+.42&&Math.abs(b.vz)<3)b.vz=b.z<0?-6:6;
    // Correct a small change of line by a moving receiver, but let passes
    // that miss continue as loose pucks. Opponents can still intercept.
    if(b.pass>=0){
      const target=this.players[b.pass],dir=point(b,target),speed=Math.hypot(b.vx,b.vz);
      if(this.tick>this.passUntil||target.down)b.pass=-1;
      else if(dir.x*b.vx+dir.z*b.vz>speed*.82){
        b.vx+=(dir.x*speed-b.vx)*.095;b.vz+=(dir.z*speed-b.vz)*.095;
      }
    }
    const oldX=b.x;
    b.x+=b.vx*STEP;b.z+=b.vz*STEP;b.vx*=.993;b.vz*=.993;
    if(Math.abs(b.z)<POST && Math.abs(oldX)<LINE && Math.abs(b.x)>=LINE){
      this.goal(+(b.x<0));return;
    }
    if(Math.abs(b.x)>LINE && Math.abs(b.x)<LINE+1.8 && Math.abs(b.z)<POST+.15){
      b.x=Math.sign(b.x)*(LINE+1.81);b.vx=Math.sign(b.x)*Math.abs(b.vx);
    }
    if(boards(b,.21,.82)>0){
      if(b.shot>=0)this.cue('miss',b.shot,b.x,b.z);
      b.pass=-1;b.shot=-1;
    }
    if(b.safe>0 && b.pass<0)return;
    const pickup=q=>q.i===b.pass?1.95:this.friendly&&q.i===this.slots[0]?1.45:1.22;
    const available=this.players.filter(q=>q.k<3&&!q.down&&dist(q,b)<pickup(q)
      && !(b.shot>=0 && (q.side===b.shot || dist(q,b)>.60)) && !(q.i===b.last&&b.pass>=0));
    available.sort((a,c)=>dist(a,b)-dist(c,b));
    if(available.length){
      const tie=available.length>1&&Math.abs(dist(available[0],b)-dist(available[1],b))<.02;
      this.take(available[tie&&this.rng()<.5?1:0]);
    }
  }
  endPeriod(){
    this.cue('buzzer',-1);
    if(this.period===3 && this.score[0]!==this.score[1]){
      this.winner=+(this.score[1]>this.score[0]);this.phase('final',0);
    }else this.phase('break',3.2);
  }
  step(inputs={}){
    if(this.mode==='final')return;
    this.delay=Math.max(0,this.delay-STEP);
    const pressed={};
    for(const k of Object.keys(this.slots)){
      const data=inputs[k]||{};
      pressed[k]=Object.fromEntries(Object.keys(data).map(a=>[a,data[a]&&!this.prev[k]?.[a]]));
      this.prev[k]={...data};
    }
    if(this.mode==='fight'){this.brawl(pressed);return}
    if(this.mode!=='play'){
      // The local host may shorten the replay with a fresh press. A held
      // scoring shot must never advance it, especially over the network.
      if(this.mode==='replay'&&pressed[0]?.shoot)this.delay=0;
      if(this.delay>0)return;
      switch(this.mode){
        case 'goal':this.phase('replay',this.history.length/12);return;
        case 'replay':if(this.winner>=0)this.phase('final',0);else this.faceoff();return;
        case 'break':this.period++;this.time=this.period===4?0:180;this.broken=[];this.faceoff();return;
        case 'decision':this.duel=null;break;
        case 'drop':this.cue('drop',-1);break;
      }
      this.phase('play',0);return;
    }
    this.loose=this.puck.owner===-1?this.loose+STEP:0;
    if(this.loose>5){this.faceoff();return}
    this.tick++;this.cool=Math.max(0,this.cool-STEP);
    if(this.period<4 && (this.time=Math.max(0,this.time-STEP))<=1e-8){this.time=0;this.endPeriod();return}
    if(this.period===4)this.time+=STEP;
    this.puck.safe=Math.max(0,this.puck.safe-STEP);
    const before={...this.slots};
    for(const p of this.players){
      for(const t of ['down','lock','dodge','wind','buffer','swing','save'])p[t]=Math.max(0,p[t]-STEP);
      if(p.k===3)continue;
      const key=Object.keys(before).find(k=>before[k]===p.i);
      const input=key!=null?inputs[key]||{}:this.cpu(p);
      this.skate(p,input,key!=null?pressed[key]||{}:input,key!=null);
      if(this.mode==='fight')return;
    }
    for(const p of this.players)for(const q of this.players){
      if(p.i>=q.i||p.down||q.down)continue;
      const sep=dist(p,q);
      if(sep>1.95)continue;
      if(p.k!==3&&q.k!==3&&q.side!==p.side&&!p.dodge&&!q.dodge&&(p.wind||q.wind)){
        if(p.wind&&(!q.wind||this.rng()<.5))this.hit(p,q);else this.hit(q,p);
        if(this.mode==='fight')return;
      }else if(sep<1.42){
        const v=point(p,q),push=(1.42-sep)*.5;
        for(const [r,dx] of [[p,-1],[q,1]])if(r.k!==3){r.x+=v.x*push*dx;r.z+=v.z*push*dx;boards(r,.72,0)}
      }
    }
    for(const i of [3,7])this.goalie(this.players[i]);
    this.slide();
    if(!(this.tick%2)&&this.mode==='play'){this.history.push(this.frame());if(this.history.length>48)this.history.shift()}
  }
  frame(){return {players:this.players.map(p=>({...p})),puck:{...this.puck}}}
  view(){
    const {mode,delay,score,time,period,fire,streak,cues,totals,slots,broken,duel,scorer,winner,cool}=this;
    const replay=mode==='replay'?this.history[Math.max(0,this.history.length-Math.ceil(delay*12))]:null;
    return {mode,delay,score,time,period,fire,streak,cues,totals,slots,broken,duel,scorer,winner,cool,...(replay||this.frame())};
  }
}
