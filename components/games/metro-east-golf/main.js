import {book} from './book.js';
import {landingBonus,laneAim} from './rings.js';
import {createDisplay} from './display.js';
import {shapes,roster,clubs,dist,towards,fairAim,rangeOf,recommend,ideal,simulate,tick} from './physics.js';
import {height,lie,clamp,pin,courses,setHole,hole,courseID,venue} from './course.js';
import badges from './badges.js';
import {reward,fx,clubSound,effect,speak,toggle,startAudio,hush} from './audio.js';
const $=id=>document.getElementById(id);
let display;
try{display=createDisplay()}catch{
 const embedded=window.parent!==window||location.pathname.startsWith('/games/');
 $('loading').innerHTML='<div><b>WebGL 2 is unavailable</b><p>Open the game in a browser with hardware graphics enabled.</p><button id="exitFallback">'+(embedded?'Back':'Try again')+'</button></div>';
 const exit=()=>embedded?window.leaveGolf():location.reload();
 $('exitFallback').onclick=exit;
 window.district39Back=()=>{exit();return true};
 window.addEventListener('keydown',e=>{if(e.key==='Escape'||e.key==='Enter')exit()})
}
if(display)init(display);
function init(game){
const PI=Math.PI;
let savedResult,menuOrigin='';
const def=(id=0)=>({x:0,d:0,id,aim:0,club:2,spec:false,used:false,windX:4,windD:3,shape:0,strokes:0});
let previewTime=0,round=0,showCPU=false;
let s=def(),kit=0,user=0,mode='practice',opponent=1,computer=false,human=null;
let phase='idle',modal='',topView=false,clock=0,begin=0,t0=0,dead=false,frameId,shot=null,trackIndex=0;
let power=0,error=0,needle=0,mark=.92,noticeEnd=0,hold=0,heldTime=0,wind=[4,3],lastReport='',muted=false,padFocus=0;
const steps=Array.from($('steps').children).filter(x=>x.tagName==='SPAN');
const fmt=(yards,precise=false)=>yards<10?(yards*3).toFixed(1)+' ft':(precise?yards.toFixed(1):Math.round(yards))+' yd';
const resultName=n=>n===1?'Hole in one!':['Albatross!','Eagle!','Birdie!','Par!','Bogey','Double bogey','Triple bogey'][n-hole.par+3]||'Hole complete';
let tour=null,ci=0,n=3,count=1,flyTime=0,flyDuration=0,fly=false;
const total=()=>tour.scores.reduce((a,b)=>a+b.strokes-b.par,0);
const relative=v=>v>0?'+'+v:v===0?'E':String(v);
function loadHole(i,number){
 if(courseID===i&&hole.num===number)return;
 setHole(i,number);game.changeHole()
}
function showBook(){
 panel('book','Choose your course',book(courses,ci,n,count)+button('cancel','Back'))
}
function flyStart(){
 fly=true;flyTime=0;flyDuration=5.7+pin/52;
 $('skipTour').hidden=false;
 for(const id of ['ribbon','tour','dashboard','stats','target'])$(id).hidden=true;
 $('course').disabled=true;$('camera').disabled=true;$('yardage').hidden=true;
}
function flyEnd(){fly=false;$('skipTour').hidden=true;refresh()}
function card(){
 const lines=tour.scores;
 return '<div class="cardgrid">'+lines.map(h=>'<span class="'+(h.strokes<h.par?'under':h.strokes>h.par?'over':'')+'"><small>'+h.num+'</small><b>'+h.strokes+'</b></span>').join('')+'</div>'
}
function recordHole(){
 const done=tour.scores.length===tour.count;
 const strokes=tour.scores.reduce((a,b)=>a+b.strokes,0),score=relative(total());
 let recap=venue.name+' · '+tour.scores.length+' of '+tour.count+' holes<br>'+strokes+' strokes · '+score+' to par';
 if(done){
  const key='round.'+[courseID,tour.count,tour.count===venue.holes.length?1:tour.start].join('.');
  try{
   let prior=Number(readBest(key))||Infinity;
   if(strokes<prior){writeBest(key,strokes);recap+=' · New best!'}
   else recap+=' · Best '+prior
  }catch{}
  reward(3,true)
 }
 const next=hole.num%venue.holes.length+1;
 panel('result',done?'Round complete':!shot.sunk?'Stroke limit':resultName(s.strokes),'<p>'+recap+'</p>'+card()+(done?button('newtour','Play round again',true):button('continue','Next hole · '+next,true))+(review?button('watch','Replay swing'):'')+button('book','Choose course')+button('modes','Game modes'))
}

const playerName=()=>roster[s.id][0];
const onGreen=()=>lie(s.x,s.d)==='Green';
const buttons=()=>Array.from($('panel').querySelectorAll('button:not(:disabled)'));
const paused=()=>fly||!!modal||reviewing||lobby();
const interactive=()=>!paused()&&phase==='idle'&&!computer;
const localPlay=!!window.golfLAN, lobby=()=>localPlay&&document.body.classList.contains('lan-overlay');
const series=()=>mode==='rush'||mode==='putts';
const single=()=>mode==='pin'||mode==='lan'||series();
let challengeIndex=0,ringHits=0,points=0,streak=0,rewards=[],roundHits=0,lanRound=1,quick=false,assist=false;
let review=null,reviewP=0,reviewPlay=false,reviewHit=false,bonusEnd=0,reviewing=false;
// Use one arcade-scoped local storage adapter for both kinds of personal best.
function readBest(key){return localStorage.getItem('mems.golf.v2.'+key)}
function writeBest(key,value){localStorage.setItem('mems.golf.v2.'+key,String(value))}
const best={rush:0,putts:0};
for(const m of ['rush','putts'])try{best[m]=Number(readBest(m))||0}catch{}
const saveBest=()=>{
 if(points>best[mode]){best[mode]=points;try{writeBest(mode,points)}catch{}return true}
 return false
};
function brief(){
 let a=laneAim(challengeIndex,s.windX),degrees=Math.abs(a*180/PI).toFixed(1).replace(/\.0$/,'');
 return ['Straight through all three','Aim 4° left','Aim 4° right','Wind · aim '+degrees+'° '+(a<0?'left':'right'),'Activate '+roster[s.id][5]][challengeIndex]
}
function scoreHud(){
 const inSeries=series();
 $('challenge').hidden=!inSeries;
 $('ribbon').hidden=inSeries||localPlay||computer||phase!=='idle';
 if(!inSeries)return;
 const rush=mode==='rush';
 $('challengeTitle').textContent=rush?'Ring Rush':'Putt streak';
 $('points').textContent=points+' pts';
 $('goals').innerHTML=Array.from({length:rush?3:5},(_,i)=>'<i class="'+(rush?i<ringHits?'won':'':rewards[i]!==undefined?rewards[i]?'won':'missed':'')+'"></i>').join('');
 $('briefing').textContent=(challengeIndex+1)+'/5 · '+(rush?brief():streak+' in a row')
}
function beginChallenge(){
 game.gates.reset();ringHits=0;quick=false;hold=0;
 s=def(user);phase='idle';begin=clock;shot=null;needle=power=error=0;topView=false;
 if(mode==='rush'){
   s.rush=true;[s.windX,s.windD]=[[2,1],[3,-1],[-3,1],[wind[0]||5,wind[1]],[4,2]][challengeIndex];
   s.club=recommend(s);
   game.gates.setup(challengeIndex,s)
 }else{
   [s.x,s.d]=[[.24,72.68],[-2.35,74.4],[1.6,77.08],[-2.62,70.42],[4.76,70.92]][challengeIndex];
   s.club=7;s.aim=towards(s.x,s.d)
 }
 mark=ideal(s);notify('');$('flash').hidden=true;refresh()
}
function showReward(str,duration=.79){
 $('reward').hidden=false;$('reward').textContent=str;bonusEnd=clock+duration;
 $('reward').animate?.([{transform:'translate(-50%,.5rem) scale(.69)'},{transform:'translate(-50%,0) scale(1.12)',offset:.64},{transform:'translate(-50%,0) scale(1)'}],{duration:195})
}
function seriesEnd(){
 if(challengeIndex<4){challengeIndex++;beginChallenge();return}
 game.gates.reset();phase='result';refresh();notify('');
 const record=saveBest();
 const title=mode==='rush'?roundHits+' of 15 rings':rewards.filter(Boolean).length+' of 5 putts';
 const detail='<b>'+points+' points</b><p>'+(record?'New personal best!':'Best · '+best[mode]+' points')+'</p><div class="row breakdown">'+rewards.map((n,i)=>'<span><small>'+(i+1)+'</small>'+n+'</span>').join('')+'</div>';
 panel('result',title,detail+resultButtons());
 if(record)fx('crowd',.55)
}
function shapeChange(){
 if(!interactive()||s.club===7||s.spec)return;
 s.shape=((s.shape||0)+1)%shapes.length;
 effect('tap');mark=ideal(s);refresh();
 notify(['Straight','Draw left','Fade right','Backspin','Low stinger'][s.shape],.76)
}
function startReview(){
 if(!review||localPlay||fly)return;
 if(reviewing)return stopReview();
 hold=0;reviewP=0;reviewHit=false;reviewPlay=true;reviewing=true;
 document.body.classList.add('reviewing');$('replayUI').hidden=false;
 $('clubReview').textContent=clubs[review.s.club]+' · '+Math.round(review.power*100)+'%';
 $('slow').textContent='Pause'
}
function stopReview(){
 if(!reviewing)return;
 reviewing=false;document.body.classList.remove('reviewing');$('replayUI').hidden=true;
 if(modal==='pause')close()
}
function reviewTick(dt){
 if(reviewPlay){
  reviewP=clamp(reviewP+dt*(Math.abs(reviewP-.55)<.079?.135:.35));
  if(reviewP>=.55&&!reviewHit){reviewHit=true;clubSound(review.s.club===7)}
  if(reviewP>=1){reviewPlay=false;$('slow').textContent='Again'}
 }
 $('scrub').value=String(reviewP*1000);
 game.review(review.s,review.t+reviewP*.76,reviewP,review.shot)
}
function resultButtons(){
 return button('again','Play again',true)+button('book','Choose course')+(review?button('watch','Replay swing'):'')+button('players','Change golfer')+button('modes','Game modes')
}
function accelerate(){
 if(phase==='flight'||phase==='settle'||phase==='cpu'){quick=!quick;$('fast').lastChild.textContent=quick?'Normal speed':'Fast forward'}
}

function notify(text,duration=1.25){
 $('notice').textContent=text;noticeEnd=clock+duration;
}
function reset(id=user,cpu=false){
 game.gates.reset();quick=false;
 s=def(id);[s.windX,s.windD]=wind;
 computer=cpu;showCPU=false;shot=null;trackIndex=0;hold=0;phase=cpu?'cpu':'idle';begin=clock;
 s.club=recommend(s);s.aim=fairAim(s);topView=false;mark=ideal(s);needle=power=error=0;
 $('notice').textContent='';$('flash').hidden=true;close();refresh();
 if(cpu){game.setOpponent(id);notify('CPU • '+playerName(),1.5)}
}
function replay(next=mode,randomize=true){
 if(fly)flyEnd();
 if(next!=='practice')tour=null;
 if(['rush','putts','lan'].includes(next)||next==='pin'&&hole.par!==3)loadHole(0,3);
 mode=next;review=null;human=null;points=streak=challengeIndex=roundHits=0;rewards=[];if(randomize)round++;
 if(randomize){let a=Math.random()*2*PI,len=2+Math.floor(Math.random()*7);wind=[Math.round(Math.cos(a)*len),Math.round(Math.sin(a)*len)]}
 reset();if(series()){beginChallenge();return}
 if(randomize&&round%3===2&&mode!=='cpu'){
  s.windX=-s.windX||-4;s.windD=-s.windD;
  effect('siren');speak('wind');notify('Tone-out! Wind shift',1.62);refresh()
 }
}
function refresh(){
 let remain=dist(s.x,s.d),isPutt=s.club===7,stage=['idle','power','accuracy'].indexOf(phase);
 scoreHud();
 $('number').textContent=hole.num;$('clubhouse').textContent=venue.name;
 $('par').textContent='Par '+hole.par;$('yds').textContent=hole.yards+' yd';
 $('course').disabled=stage!==0||computer||localPlay;
 $('tour').hidden=!tour||stage!==0;
 if(tour)$('tour').textContent='Round · '+Math.min(tour.count,tour.scores.length+1)+' / '+tour.count+'   ·   '+relative(total());
 $('fast').hidden=!['cpu','flight','settle'].includes(phase);
 $('fast').lastChild.textContent=quick?'Normal speed':'Fast forward';
 $('review').hidden=!review;
 $('shape').hidden=isPutt||s.spec;
 $('shape').disabled=stage!==0;
 $('shape').querySelector('span').textContent=shapes[s.shape||0];
 $('shape').classList.toggle('selected',s.shape>0);
 $('dashboard').hidden=stage<0||computer;
 $('stats').hidden=stage>=0&&!computer||phase==='result';
 const feet=remain<10;
 $('remaining').textContent=feet?(remain*3).toFixed(1):Math.round(remain);$('distUnit').textContent=feet?'ft':'yd';
 $('badge').src=badges[s.id];
 $('agency').textContent=playerName();
 $('turn').textContent=computer?'Computer':mode==='pin'?'Closest to pin':('Stroke '+(s.strokes+1)+(s.strokes?' · '+lie(s.x,s.d):''));
 if(series())$('turn').textContent=(mode==='rush'?'Tee shot ':'Putt ')+(challengeIndex+1)+' of 5';
 if(localPlay)$('turn').textContent='Pin Duel · '+lanRound+'/3';
 $('player').disabled=localPlay||s.strokes>0||stage!==0||series()&&challengeIndex>0;
 $('specialName').textContent=s.used?'Special used':s.spec?'Special on':roster[s.id][5];
 $('special').classList.toggle('on',s.spec);$('special').disabled=s.used||isPutt||stage!==0;
 $('special').ariaPressed=String(s.spec);
 $('clubName').textContent=clubs[s.club];$('clubDist').textContent=fmt(rangeOf(s));
 $('down').disabled=stage!==0||s.club===7;
 $('up').disabled=stage!==0||s.club===0||onGreen();
 $('leftAim').disabled=$('rightAim').disabled=stage!==0;
 $('yardage').disabled=$('camera').disabled=stage!==0||computer;
 $('camera').ariaPressed=String(topView);
 $('camera').style.background=topView?'#116fb3':'';
 $('swingLabel').textContent=stage===1?'Power':stage===2?'Strike':isPutt?'Putt':'Swing';
 steps.forEach((e,i)=>e.classList.toggle('active',i===stage));
 let angle=Math.atan2(s.windX,s.windD)-s.aim,force=Math.round(Math.hypot(s.windX,s.windD));
 if(isPutt){
 let fx=height(s.x-.5,s.d)-height(s.x+.5,s.d),fd=height(s.x,s.d-.5)-height(s.x,s.d+.5);
 angle=Math.atan2(fx,fd)-s.aim;force=(Math.hypot(fx,fd)*100).toFixed(1);
 }
 $('windArrow').style.transform='rotate('+angle+'rad)';
 $('speed').textContent=force;$('weather').textContent=isPutt?'Slope':'Wind';$('unit').textContent=isPutt?'%':'mph';
 let target=stage===2?.5:mark,span=stage===2?(assist?.29:.165):(assist?.16:.082);
 target=clamp(target,span/2,1-span/2);
 $('zone').style.width=(span*100)+'%';$('zone').style.left=$('mark').style.left=(target*100)+'%';
 $('track').style.background=stage===2?'linear-gradient(90deg,#d35448,#ddb033,#52baa8,#ddb033,#d35448)':'';
 $('mark').style.background=stage===2?'#103852':'#fff';
 $('fill').style.opacity=stage===2?0:1;
 if(stage<0&&phase!=='settle')$('stats').innerHTML=computer?'<b>CPU</b> '+playerName()+' · Stroke '+(s.strokes+1):'<b>'+Math.round(power*100)+'%</b> Power';
 updateMeter();aimText()
}
function aimText(){
 let offset=(s.aim-towards(s.x,s.d))*180/PI;
 $('aimVal').textContent=Math.abs(offset)<.04?'Aim':(Math.abs(offset).toFixed(1)+'° '+(offset>0?'R':'L'))
}
function point(delta){
 if(!interactive())return;
 const a=towards(s.x,s.d);
 s.aim=clamp(s.aim+delta,a-PI*.42,a+PI*.42);
 aimText();if(onGreen())refresh();else $('windArrow').style.transform='rotate('+(Math.atan2(s.windX,s.windD)-s.aim)+'rad)'
}
function club(delta){
 if(!interactive()||onGreen())return;
 s.club=clamp(s.club+delta,0,7);if(s.club===7){s.spec=false;s.shape=0}
 mark=ideal(s);effect('tap');refresh()
}
function special(){
 if(!interactive()||s.club===7||s.used)return;
 s.spec=!s.spec;s.shape=0;s.club=recommend(s);mark=ideal(s);
 if(s.spec){notify(roster[s.id][5]+'!',1.5);effect('siren');speak(s.id===0?'special':'powerUp')}
 else effect('tap');
 refresh()
}
function updateMeter(){
 if(phase==='power'||phase==='accuracy'){
  let cycle=(clock-begin)/(phase==='power'?1.18:1.06)/(assist?1.53:1);
  let v=1-Math.abs(cycle%2-1);
  needle=phase==='power'?v:1-v;
 }
 $('needle').style.left=100*needle+'%';
 $('fill').style.width=100*needle+'%';
 if(phase==='power')steps[1].textContent=Math.round(needle*100)+'% Power';
 else if(phase!=='accuracy')steps[1].textContent='2  Power';
}
function swing(){
 if(modal||computer||fly)return;
 startAudio();
 if(phase==='idle'){
 topView=false;hold=0;phase='power';begin=clock;notify('');effect('tap');refresh()
 }else if(phase==='power'){
 updateMeter();power=Math.max(.01,needle);phase='accuracy';begin=clock;effect('power');refresh()
 }else if(phase==='accuracy'){
 updateMeter();error=(.5-needle)*2;
 if(Math.abs(error)<(assist?.29:.165))error=0;
 if(Math.abs(power-mark)<=(assist?.08001:.04101))power=mark;
 strike()
 }
}
function strike(){
 quick=false;lastReport='';shot=simulate(s,power,error,clock+.418);trackIndex=0;phase='swing';begin=clock;topView=false;hold=0;
 if(!computer)review={s:{...s},shot,power,t:clock};
 if(!computer&&Math.abs(error)<.001&&Math.abs(power-mark)<.035){
   notify('Perfect!',1.51);if(s.club!==7)speak('perfect')
 }else if(!computer&&Math.abs(error)>.52)notify(error>0?'Pushed right':'Pulled left',1.2);
 refresh()
}
function impact(){
 phase='flight';begin=clock;clubSound(s.club===7);$('fast').hidden=false;
 if(s.spec)effect('siren');
 game.burst(game.stone(s.x,s.d),clock,s.spec?[0x005bff,0xff2c34,0xffffff]:[0xffffff,0xffe01d,0xa9fa65]);
 if(Math.abs(error)<.001&&s.club!==7)$('flash').hidden=false;
}
function ballFlight(u){
 let q=Math.min(shot.track.length-1,Math.floor(u/tick));
 while(trackIndex<=q){
  const pt=shot.track[trackIndex++];
  if(mode==='rush'){
    const n=game.gates.check(pt);
    if(n){ringHits++;roundHits++;points+=n;reward(ringHits,ringHits===3);if(ringHits===3)speak('sweep');
      showReward((ringHits===3?'Clean sweep!  ':'Ring  ')+ '+'+n);scoreHud()}
  }
  if(pt.event==='cart'){effect('siren');speak('cart');notify('Runaway stretcher!',1.28);game.burst(game.stone(pt.x,pt.d,pt.y),clock)}
  if(pt.event==='goose'){effect('honk');speak('goose');notify('Goose assist!',1.36);game.burst(game.stone(pt.x,pt.d,pt.y),clock)}
  if(pt.event==='cup')effect('cup');
  if(['bounce','sand','fetch','spin','skip'].includes(pt.event)){
   effect('bounce');
   if(pt.event==='fetch')notify('K-9 fetch!');
   if(pt.event==='spin')notify('Backspin!');
   if(pt.event==='skip')notify('Lake skip!');
   if(pt.event==='sand')game.burst(game.stone(pt.x,pt.d),clock,[0xf3cb80,0xffedbc]);
  }
 }
 let pt=shot.track[q],meas=fmt(Math.hypot(pt.x-s.x,pt.d-s.d)*2.5);
 if(meas!==lastReport){$('stats').innerHTML='<b>'+meas+'</b> '+(computer?'CPU':'Shot distance');lastReport=meas}
 if(q===shot.track.length-1){
  s.strokes++;s.used||=s.spec;
  phase='settle';begin=clock;
  if(series()){
    let bonus;
    if(mode==='rush'){
      bonus=landingBonus(shot);rewards.push(bonus+[0,100,200,400][ringHits]);
      notify(shot.lost?'Splash!':bonus?'Pin bonus +'+bonus:ringHits+' rings!',1.13);
      if(shot.sunk)speak('ace');else if(shot.lost==='Water'){speak('water');fx('splash',.72)}else if(shot.lie==='Green'&&ringHits!==3)speak(shot.remaining<1?'near':'green');
    }else{
      streak=shot.sunk?streak+1:0;bonus=shot.sunk?100+50*(streak-1):0;
      rewards.push(bonus);notify(shot.sunk?'Sunk!  +'+bonus:'So close!',1.1);
      if(shot.sunk){speak(streak>=3?'streak':'sunk');reward(streak,streak>=3);game.burst(game.stone(0,pin),clock,undefined,true)}
    }
    points+=bonus;scoreHud();
    $('stats').innerHTML='<b>'+rewards[challengeIndex]+' pts</b> '+(mode==='rush'?'This drive':'This putt');
    return;
  }
  if(shot.sunk){
    fx('crowd',.53);
    notify(resultName(s.strokes),1.88);speak(s.strokes===1?'ace':s.strokes===hole.par-2?'eagle':s.strokes===hole.par-1?'birdie':s.strokes===hole.par?'par':'finish');
    game.burst(game.stone(0,pin),clock,undefined,true);
  }else if(shot.lost){
    if(!single())s.strokes++;
    notify((shot.lost==='Water'?'Splash!':'Out of bounds')+(single()?'':'  +1'),1.75);
    if(shot.lost==='Water'){
     speak('water');fx('splash',.85);game.burst(game.stone(shot.x,shot.d),clock,[0x44bde8,0x77faff,0xffffff]);
    }
  }else{
    notify(shot.lie==='Green'?'On the green!':shot.lie==='Bunker'?'In the sand':shot.lie,1.39);
    if(shot.lie==='Green'&&ringHits!==3)speak(shot.remaining<1?'near':'green');
    if(shot.lie==='Bunker')speak('sand');
    if(shot.lie==='Tee box'){effect('honk');notify('Goose patrol!')}
  }
  $('stats').innerHTML=shot.sunk?'<b>'+s.strokes+'</b> '+(s.strokes===1?'Stroke':'Strokes'):shot.lost?'<b>'+shot.lost+'</b> '+(single()?'No score':'Replay from last lie'):'<b>'+fmt(shot.remaining)+'</b> to pin';
 }
}
function advance(){
 quick=false;$('reward').hidden=true;
 if(localPlay){
  phase='sent';$('fast').hidden=true;
  window.dispatchEvent(new CustomEvent('golf:score',{detail:{yards:shot.lost?null:shot.remaining}}));return
 }
 if(series()){seriesEnd();return}
 if(shot.sunk||mode==='pin'||s.strokes>=10){
  let score=mode==='pin'?(shot.lost?Infinity:shot.remaining):shot.sunk?s.strokes:Infinity;
  if(mode==='cpu'&&!computer){human=score;reset(opponent,true);return}
  phase='result';refresh();notify('');
  let label=mode==='pin'?(shot.sunk?'Ace!':shot.lost?'Missed the green':fmt(score,true)+' from pin'):shot.sunk?resultName(s.strokes):'Stroke limit';
  let detail=mode==='pin'?(shot.lost?'Give it another try.':'One shot · '+shot.lie):(venue.name+' · Hole '+hole.num+' · Par '+hole.par);
  if(mode==='cpu'){
    showCPU=score<human;
    label=score===human?'Tie game!':score>human?'You win!':'CPU wins';
    detail=roster[user][0]+' &nbsp; '+(isFinite(human)?human:'10+')+'<br>'+playerName()+' (CPU) &nbsp; '+(isFinite(score)?score:'10+')
  }else if(mode==='practice')detail+='<br>'+playerName()+' · '+(shot.sunk?s.strokes+' stroke'+(s.strokes===1?'':'s'):'10+ strokes');
  if(tour){
    tour.scores.push({num:hole.num,par:hole.par,strokes:Math.min(s.strokes,10)});
    recordHole();return
  }
  panel('result',label,'<p>'+detail+'</p>'+resultButtons());
  return
 }
 if(!shot.lost){s.x=shot.x;s.d=shot.d}
 s.spec=false;s.shape=0;s.club=recommend(s);s.aim=fairAim(s);phase=computer?'cpu':'idle';begin=clock;
 needle=0;mark=ideal(s);shot=null;notify('');$('flash').hidden=true;refresh()
}
function ai(){
 let noise=Math.random()-.5;
 s.aim+=noise*(s.club===7?.063:.046);power=clamp(mark+(Math.random()-.61)*(s.club===7?.18:.125),.01,1);
 error=(Math.random()-.5)*.46;strike()
}
function chooseCamera(){if(interactive()){topView=!topView;effect('tap');refresh()}}
function button(id,text,primary=false){return '<button data-id="'+id+'" class="'+(primary?'main':'')+'">'+text+'</button>'}
function panel(name,title,body){
 if(name==='result')savedResult={title,body};
 if(['modes','players','book'].includes(name)&&name!==modal)menuOrigin=modal;
 if(modal==='players'&&name!=='players')game.dress(user,kit);
 document.body.classList.toggle('selecting',name==='players'||name==='result');
 hold=0;modal=name;padFocus=0;$('panel').dataset.screen=name;
 $('modal').hidden=false;$('headline').textContent=title;$('panel').innerHTML=body;
 $('panel').scrollTop=0;$('panel').parentElement.scrollTop=0;
}
function close(){if(modal==='players')game.dress(user,kit);document.body.classList.remove('selecting');modal='';$('modal').hidden=true;$('panel').innerHTML='';padFocus=0}
function pause(){
 if(fly)flyEnd();
 if(modal)return;
 hush();
 if(localPlay){panel('pause','Pin Duel',button('resume','Resume',true)+button('rules','How to play')+button('leave','Leave match'));return}
 panel('pause','Paused',button('resume','Resume',true)+button('rules','How to play')+(review&&phase==='idle'?button('watch','Replay swing'):'')+button('assist',assist?'Easy timing · On':'Easy timing · Off')+button('players','Choose golfer')+button('modes','Game modes')+button('book','Choose course')+button('again','Restart hole')+(window.parent!==window||location.pathname.startsWith('/games/')?button('exit','Exit to arcade'):''))
}
function rules(){
 panel('help','How to play','<div class="help"><div><strong>1 · Aim</strong><br>Drag the course or use ← →. Change clubs with ↑ ↓. The camera shows your landing point. Tap the hole number or press H to pick a course and round length. Choose Straight to cycle through draw, fade, backspin and stinger.</div><div><strong>2 · Swing</strong><br>Tap Swing, Space or A to start. Press again in the green zone for power. Press a third time at the center for accuracy.</div><div><strong>3 · Finish</strong><br>Watch wind and slope. The putter comes out on the green. Water costs a penalty stroke in stroke play. Turn on Easy timing in Pause for a slower meter.</div><div><strong>Special shot</strong><br>Tap the bolt or press X once per hole before putting. '+roster[s.id][6]+'</div></div>'+button('resume','Back to the course',true));
}
let draft=0,uniform=0;
function players(){
 game.dress(draft,uniform);
 let info=roster[draft];
 panel('players','Choose your golfer','<img alt="" src="'+badges[draft]+'"><div class="row">'+button('prev','‹')+'<b class="team">'+info[0]+'</b>'+button('next','›')+'</div><div class="row">'+['Home','Away','Alternate'].map((x,i)=>button('kit'+i,x,i===uniform)).join('')+'</div>'+['Power','Accuracy','Spin','Putting'].map((x,i)=>'<div class="line">'+x+'<span class="bar" style="--v:'+info[i+1]*10+'%"></span>'+info[i+1]+'</div>').join('')+'<strong>'+info[5]+'</strong><p>'+info[6]+'</p>'+button('play',s.strokes||phase==='result'||computer||series()&&challengeIndex?'Restart':'Tee off',true)+button('cancel','Cancel'))
}
function modes(){
 let cards=[
 ['practice','Solo practice','Play from tee to cup with a club suggestion for every shot.'],
 ['rush','Ring Rush','Five drives. Fly through three rings and finish near the pin.'],
 ['cpu','Agency showdown','Take on '+roster[opponent][0]+' in a one-hole match.'],
 ['pin','Closest to the pin','One shot. See how close you can get.'],
 ['putts','Putt streak','Sink five putts from different spots. Each streak scores more.']
 ];
 panel('modes','Game modes',cards.map(([id,name,text])=>'<button data-id="'+id+'" class="mode '+(id===mode?'main':'')+'"><b>'+name+'</b><span>'+text+'</span></button>').join('')+button('book','Choose course · 27 holes')+button('cancel','Back'))
}
function back(){
 if(fly){flyEnd();return}
 if(reviewing){stopReview();return}
 if(lobby())return;
 if(!modal){pause();return}
 if(modal==='result')return;
 if(phase==='result'&&savedResult){panel('result',savedResult.title,savedResult.body);return}
 if(modal==='help'||(menuOrigin==='pause'&&['modes','players','book'].includes(modal))){close();pause();return}
 close();startAudio()
}
function action(id){
 if(id==='leave'){close();window.dispatchEvent(new Event('golf:leave'));return}
 if(id==='watch'){startReview();return}
 if(id==='assist'){
  if(phase==='power'||phase==='accuracy')begin=clock-(clock-begin)*(assist?1/1.53:1.53);
  assist=!assist;modal='';pause();refresh();return
 }
 if(id==='exit'){hush();window.leaveGolf();return}
 startAudio();effect('tap');
 if(id==='book'&&!localPlay){
   ci=courseID;n=hole.num;count=tour?.count||1;showBook();return
 }
 if(id.startsWith('venue')){if(+id.slice(5)!==ci){ci=+id.slice(5);n=1;count=Math.min(count,courses[ci].holes.length)}showBook();return}
 if(id.startsWith('hole')){n=+id.slice(4);showBook();return}
 if(id.startsWith('length')){count=+id.slice(6);showBook();return}
 if(id==='playcourse'||id==='flycourse'){
   tour=count>1?{start:n,count,scores:[]}:null;
   loadHole(ci,n);replay('practice');
   if(id==='flycourse')flyStart();return
 }
 if(id==='continue'){loadHole(courseID,hole.num%venue.holes.length+1);replay('practice');return}
 if(id==='newtour'){tour.scores=[];loadHole(courseID,tour.start);replay('practice');return}
 if(id==='resume'){close();return}
 if(id==='cancel'){back();return}
 if(id==='rules')return rules();
 if(id==='again')return replay();
 if(id==='players'){draft=user;uniform=kit;players();return}
 if(id==='modes')return modes();
 if(['practice','pin','cpu','rush','putts'].includes(id)){tour=null;return replay(id)}
 if(id==='next'||id==='prev'){draft=(draft+(id==='next'?1:6))%7;players()}
 if(id.startsWith('kit')){uniform=+id.at(-1);players()}
 if(id==='play'){
  user=draft;kit=uniform;opponent=user===1?0:1;game.dress(user,kit);replay(mode,false);
 }
}
$('panel').onclick=e=>{let item=e.target.closest('button');if(item)action(item.dataset.id)};
$('swing').onclick=swing;
$('course').onclick=()=>action('book');$('skipTour').onclick=flyEnd;
$('modes').onclick=()=>action('modes');
$('shape').onclick=shapeChange;
$('review').onclick=startReview;
$('fast').onclick=accelerate;
$('slow').onclick=()=>{if(reviewP>=1){reviewP=0;reviewHit=false}reviewPlay=!reviewPlay;$('slow').textContent=reviewPlay?'Pause':'Play'};
$('scrub').oninput=e=>{reviewP=+e.target.value/1000;reviewPlay=false;$('slow').textContent='Play'};
$('contact').onclick=()=>{reviewP=.55;reviewPlay=false;$('slow').textContent='Play'};
$('return').onclick=stopReview;
$('up').onclick=()=>club(-1);$('down').onclick=()=>club(1);
$('camera').onclick=$('yardage').onclick=chooseCamera;
$('player').onclick=()=>action('players');
$('special').onclick=special;
$('menu').onclick=pause;
$('mute').onclick=()=>{muted=toggle();$('speaker').setAttribute('href',muted?'#quiet':'#sound');$('mute').ariaLabel=muted?'Enable sound':'Mute'};
for(let [id,k] of [['leftAim',-1],['rightAim',1]]){
 const el=$(id);el.onpointerdown=e=>{if(!interactive())return;el.setPointerCapture(e.pointerId);hold=k;heldTime=clock;point(.007*k)};
 el.onlostpointercapture=el.onpointercancel=el.onpointerup=()=>hold=0;
 el.onclick=e=>{if(e.detail===0)point(k*.007)}
}
let dragging=null;
$('scene').onpointerdown=e=>{if(!interactive())return;$('scene').setPointerCapture(e.pointerId);dragging=e.clientX};
$('scene').onpointermove=e=>{if(dragging!==null){point((e.clientX-dragging)*.00155);dragging=e.clientX}};
$('scene').onpointercancel=$('scene').onpointerup=()=>dragging=null;
document.addEventListener('pointerdown',e=>{if(!modal&&e.target!==$('mute')&&!$('mute').contains(e.target)&&!$('menu').contains(e.target))startAudio()});
function focusStep(n){
 let b=buttons();padFocus=(padFocus+n+b.length)%b.length;
 b.forEach((v,i)=>v.classList.toggle('padfocus',i===padFocus));b[padFocus].scrollIntoView({block:'nearest'})
}
function key(k){
 if(lobby())return;
 if(fly){if(['Escape','Space','Enter','KeyP'].includes(k))flyEnd();return}
 if(reviewing){
   if(['KeyR','Escape','KeyP'].includes(k))stopReview();
   if(k==='Space'||k==='Enter')$('slow').click();
   if(k==='KeyX')$('contact').click();
   if(k==='ArrowLeft'||k==='ArrowRight'){reviewP=clamp(reviewP+(k==='ArrowLeft'?-.034:.034));reviewPlay=false;$('slow').textContent='Play'}
   return
 }
 if(k==='Escape'||k==='KeyP'){back();return}
 if(modal){
  if(k==='ArrowRight'||k==='ArrowDown')focusStep(1);
  if(k==='ArrowLeft'||k==='ArrowUp')focusStep(-1);
  if(k==='Enter'||k==='Space'){
   let sel=buttons()[padFocus],ix=padFocus;
   if(sel){let old=modal;action(sel.dataset.id);if(modal&&modal===old){padFocus=ix;focusStep(0)}}
  }
  return
 }
 if(k==='KeyH'&&interactive()&&!localPlay)action('book');
 if(k==='KeyM'){$('mute').click();return}
 startAudio();
 if(k==='Space'||k==='Enter'){if(['flight','settle','cpu'].includes(phase))accelerate();else swing()}
 if(k==='KeyQ')shapeChange();
 if(k==='KeyV'&&interactive()&&!localPlay)action('modes');
 if(k==='KeyR'&&interactive())startReview();
 if(k==='KeyX')special();
 if(k==='KeyC')chooseCamera();
 if(k==='KeyG'&&interactive()&&!$('player').disabled)action('players');
 if(k==='ArrowUp'||k==='KeyW')club(-1);
 if(k==='ArrowDown'||k==='KeyS')club(1);
 if(['ArrowLeft','ArrowRight','KeyA','KeyD'].includes(k)){hold=k==='ArrowLeft'||k==='KeyA'?-1:1;heldTime=clock;point(.007*hold)}
}
window.addEventListener('keydown',e=>{
 if(lobby())return;
 if(!/^(Escape|Space|Enter|Key[HGMPCXWASDQRV]|Arrow(Up|Down|Left|Right))$/.test(e.code)||e.altKey||e.metaKey||e.ctrlKey)return;
 e.preventDefault();if(!e.repeat)key(e.code)
});
window.addEventListener('keyup',e=>{if(['KeyA','KeyD','ArrowLeft','ArrowRight'].includes(e.code))hold=0});
let prev=[],armed=false;
function gamepad(dt){
 if(lobby()){armed=false;prev=[];return}
 let pad;try{pad=Array.from(navigator.getGamepads?.()||[]).find(p=>p&&p.connected!==false)}catch{}
 if(!pad){armed=false;prev=[];if($('key').textContent!=='Space')$('key').textContent='Space';return}
 if($('key').textContent!=='A')$('key').textContent='A';
 let b=pad.buttons.map(p=>p.pressed),x=pad.axes[0]||0,y=pad.axes[1]||0;
 if(!armed){armed=!b.some(Boolean)&&Math.abs(x)<.3&&Math.abs(y)<.3;return}
 if(modal){b[12]||=y<-.6;b[13]||=y>.6;b[14]||=x<-.6;b[15]||=x>.6}
 let map={0:'Space',1:'Escape',2:'KeyX',3:'KeyC',4:'ArrowUp',5:'ArrowDown',6:'KeyQ',7:'KeyR',8:'KeyV',9:'Escape',12:'ArrowUp',13:'ArrowDown',14:'ArrowLeft',15:'ArrowRight'};
 for(let i in map)if(b[i]&&!prev[i])key(map[i]);
 if(!b[14]&&!b[15]&&(prev[14]||prev[15]))hold=0;
 if(interactive()&&Math.abs(x)>.17)point(x*Math.abs(x)*.69*dt);
 prev=b
}
function suspend(){if(reviewing)stopReview();if(lobby()){hush();return}hold=0;dragging=null;hush();if(!modal)pause()}
window.district39Back=()=>{back();return true};
window.addEventListener('district39lifecycle',e=>{if(!e.detail?.active)suspend()});
window.addEventListener('district39arcadeexit',()=>{dead=true;cancelAnimationFrame(frameId);hush();game.dispose()},{once:true});
document.addEventListener('visibilitychange',()=>{if(document.hidden)suspend()});
window.addEventListener('blur',()=>{hold=0;dragging=null});
function loop(ms){
 if(dead)return;
 let dt=t0?clamp((ms-t0)*.001,0,.09):0;t0=ms;
 gamepad(dt);
 if(fly){
   flyTime+=dt;game.flyover(clock+flyTime,flyTime/flyDuration);
   if(flyTime>=flyDuration)flyEnd()
 }
 else if(reviewing)reviewTick(dt);
 else if(modal==='players'||modal==='result'){previewTime+=dt;game.lineup(previewTime,modal==='result'&&showCPU,modal==='result'&&!shot?.lost)}
 if(!paused()){
  if(quick&&['flight','settle'].includes(phase))dt*=3.5;
  clock+=dt;
  if(clock>bonusEnd)$('reward').hidden=true;
  if(hold&&clock-heldTime>.21)point(hold*dt*clamp(.18+(clock-heldTime-.21)*.5,.18,.82));
  if(clock>=noticeEnd&&$('notice').textContent)$('notice').textContent='';
  let u=clock-begin;
  if(phase==='power'||phase==='accuracy')updateMeter();
  else if(phase==='cpu'&&u>(quick?.02:.88))ai();
  else if(phase==='swing'&&u>=.418)impact();
  else if(phase==='flight')ballFlight(u);
  else if(phase==='settle'&&u>(shot.sunk?1.46:1.16))advance();
  game.draw(s,phase,clock,clock-begin,shot,topView,computer)
 }
 frameId=requestAnimationFrame(loop);
}
if(localPlay)window.addEventListener('golf:tee',e=>{
 const d=e.detail;armed=false;prev=[];user=d.id;kit=d.kit;wind=[d.windX,d.windD];lanRound=d.round;
 game.dress(user,kit);replay('lan',false)
});
reset();game.draw(s,phase,0,0,null,false,false);$('loading').hidden=true;
frameId=requestAnimationFrame(loop);

window.dispatchEvent(new Event('golf:ready'));

}
