import {book} from './book.js';
// Exercise the actual event handlers with a virtual frame clock. No browser,
// network, persisted data or audio devices are used. Three's ring geometry,
// scoring, hazard and ball simulation run unchanged.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Script} from 'node:vm';
import {Scene} from 'three';
import {createRings,landingBonus,laneAim} from './rings.js';
import * as physics from './physics.js';
import * as course from './course.js';

const raw=file=>readFileSync(new URL(file,import.meta.url),'utf8');
const html=raw('./index.html');
const script=new Script(raw('./main.js').replace(/^import .*?;\s*$/gm,''),{filename:'main.js'});
const CustomEvent=globalThis.CustomEvent??class extends Event{
 constructor(type,{detail}={}){super(type);this.detail=detail}
};
const noop=()=>{};
function element(tagName='DIV',hidden=false){
 const classes=new Set();
 const el={tagName,hidden,style:{},dataset:{},disabled:false,textContent:'',children:[],
  parentElement:{},lastChild:{},setPointerCapture:noop,scrollIntoView:noop,animate:noop,
  setAttribute(key,value){el[key]=value},contains(v){return el===v},
  click(){if(!el.disabled)el.onclick?.({target:el,detail:0})},
  classList:{
   contains:name=>classes.has(name),add:name=>classes.add(name),remove:name=>classes.delete(name),
   toggle(name,on=!classes.has(name)){if(on)classes.add(name);else classes.delete(name);return on}
  }};
 return el;
}
function createGame({lan=false,blockedStorage=false,displayFailure=false,offline=false,seed=310}={}){
 course.setHole(0,3);
 const nodes=new Map();
 for(const m of html.matchAll(/<(\w+)\b[^>]*\bid="([^"]+)"[^>]*>/g)){
  const id=m[2];assert.ok(!nodes.has(id),'duplicate element '+id);
  nodes.set(id,element(m[1].toUpperCase(),/\bhidden\b/.test(m[0])));
 }
 const el=id=>{assert.ok(nodes.has(id),'missing element #'+id);return nodes.get(id)};
 let fallback='';
 Object.defineProperty(el('loading'),'innerHTML',{get:()=>fallback,set:value=>{
  fallback=value;
  if(/<button\b[^>]*id=['"]exitFallback['"]/.test(value))nodes.set('exitFallback',element('BUTTON'))
 }});
 el('steps').children=[element('SPAN'),element('I'),element('SPAN'),element('I'),element('SPAN')];
 const shape=element('SPAN');el('shape').querySelector=sel=>{assert.equal(sel,'span');return shape};
 let content='',menu=[];
 const panel=el('panel');
 Object.defineProperty(panel,'innerHTML',{get:()=>content,set:value=>{
  content=value;
  menu=Array.from(content.matchAll(/<button\b[^>]*data-id="([^"]+)"[^>]*>([\s\S]*?)<\/button>/g),m=>{
   const b=element('BUTTON');b.dataset.id=m[1];b.textContent=m[2].replace(/<[^>]+>/g,'');
   b.closest=sel=>sel==='button'?b:null;
   return b;
  });
 }});
 panel.querySelectorAll=selector=>{assert.equal(selector,'button:not(:disabled)');return menu};
 const listeners={},domHandlers={},events=[],sounds=[],stored=new Map(),draws=[],replays=[],clothes=[];
 const body=element('BODY');
 if(lan)body.classList.add('lan-overlay');
 const window={golfLAN:lan,addEventListener:(k,fn)=>listeners[k]=fn,
  dispatchEvent:e=>{events.push(e);listeners[e.type]?.(e)},leaveGolf:()=>events.push({type:'exit'})};
 window.parent=window;
 if(offline)delete window.leaveGolf;
 const location={pathname:offline?'/index.html':'/games/metro-east-golf/',protocol:offline?'file:':'https:',
  reload:()=>events.push({type:'reload'})};
 window.location=location;
 const document={body,getElementById:el,addEventListener:(k,fn)=>domHandlers[k]=fn,hidden:false};
 const gates=createRings(new Scene());
 let frame,now=1000,pad=null,muted=false,disposed=false;
 const changes=[],flights=[];
 const display={
  changeHole(){changes.push([course.courseID,course.hole.num])},
  flyover(t,u){flights.push({t,u})},
  stone:(x,d,y)=>({x,d,y}),burst:noop,gates,setOpponent:noop,lineup:noop,
  dispose(){disposed=true;gates.dispose()},
  draw(s,phase,t,u,shot,top,cpu){gates.update(t);draws.push({s:{...s},phase,t,u,shot,top,cpu})},
  review(s,t,progress,shot){replays.push({s:{...s},t,progress,shot})},
  dress(id,kit){clothes.push([id,kit])}
 };
 const sound=kind=>(...args)=>sounds.push([kind,...args]);
 const localStorage={
  getItem(k){if(blockedStorage)throw Error('storage disabled');return stored.get(k)??null},
  setItem(k,v){if(blockedStorage)throw Error('storage disabled');stored.set(k,v)}
 };
 const math=Object.create(Math);math.random=course.seeded(seed);
 script.runInNewContext({
  ...course,...physics,book,get hole(){return course.hole},get courseID(){return course.courseID},get venue(){return course.venue},get pin(){return course.pin},createDisplay:()=>{if(displayFailure)throw Error('No WebGL');return display},landingBonus,laneAim,
  badges:physics.roster.map((_,i)=>'badge'+i),clubSound:sound('club'),toggle:()=>muted=!muted,
  speak:sound('voice'),effect:sound('effect'),fx:sound('fx'),reward:sound('reward'),
  hush:sound('hush'),startAudio:sound('audio'),window,document,CustomEvent,Event,localStorage,
  navigator:{getGamepads:()=>pad?[pad]:[]},location,console:{warn:noop,error:noop},
  requestAnimationFrame(fn){frame=fn;return 1},cancelAnimationFrame(){frame=null},Math:math
 });
 const last=()=>draws.at(-1);
 const tick=(ms=20)=>{assert.ok(frame,'missing animation callback');const run=frame;frame=null;run(now+=ms)};
 const advance=ms=>{while(ms>1e-7){const amount=Math.min(40,ms);tick(amount);ms-=amount}};
 function until(predicate,ms=18000){
  for(let i=0;i<=ms/40;i++){if(predicate())return;tick(40)}
  assert.fail('Timed out at '+last().phase+' with '+el('turn').textContent+' and '+el('notice').textContent)
 }
 const key=(code,init={})=>{listeners.keydown({code,preventDefault:noop,...init});listeners.keyup({code})};
 const click=id=>{
  const b=el(id);assert.ok(!b.hidden&&!b.disabled,'inactive control '+id);
  assert.equal(typeof b.onclick,'function','missing handler '+id);b.click()
 };
 const choose=id=>{
  assert.equal(el('modal').hidden,false,'expected menu');
  const item=menu.find(b=>b.dataset.id===id);
  assert.ok(item,'missing menu item '+id+' in '+menu.map(b=>b.dataset.id).join(', '));
  panel.onclick({target:item})
 };
 const mode=id=>{click('modes');choose(id);tick()};
 function shot({ratio=parseFloat(el('mark').style.left)/100,tap=()=>click('swing'),easy=false,accuracy=.5}={}){
  const speed=easy?1.53:1;
  tap();assert.equal(el('swingLabel').textContent,'Power');
  advance(1180*ratio*speed);tap();assert.equal(el('swingLabel').textContent,'Strike');
  advance(1060*accuracy*speed);tap();tick();assert.equal(last().phase,'swing')
 }
 const finish=()=>until(()=>['idle','result','sent'].includes(last().phase),80000);
 function connect(held=null){
  pad={axes:[0,0,0,0],buttons:Array.from({length:17},(_,i)=>({pressed:i===held})),connected:true};
  tick();return pad
 }
 function press(index){pad.buttons[index].pressed=true;tick(10);pad.buttons[index].pressed=false;tick(10)}
 if(!displayFailure)tick();
 else assert.equal(frame,undefined,'WebGL fallback must not schedule a game loop');
 return {el,window,document,events,listeners,domHandlers,sounds,stored,draws,last,replays,clothes,shape,changes,flights,
  tick,advance,until,key,click,choose,mode,shot,finish,connect,press,menu:()=>menu.map(b=>b.dataset.id),disposed:()=>disposed}
}

test('mode ribbon and pause menus reach each of the five game modes',()=>{
 const g=createGame();
 assert.equal(g.events[0].type,'golf:ready');assert.equal(g.el('loading').hidden,true);
 g.click('modes');
 assert.deepEqual(g.menu(),['practice','rush','cpu','pin','putts','book','cancel']);
 g.choose('practice');g.click('menu');g.choose('modes');g.choose('pin');
 assert.equal(g.el('turn').textContent,'Closest to pin');
 g.key('KeyV');g.choose('cpu');g.tick();assert.equal(g.last().cpu,false);
 g.mode('rush');assert.equal(g.el('challengeTitle').textContent,'Ring Rush');
 g.key('Escape');g.choose('modes');g.choose('putts');
 assert.equal(g.el('turn').textContent,'Putt 1 of 5');
 g.key('Escape');g.choose('modes');g.choose('practice');
 assert.equal(g.el('challenge').hidden,true);assert.equal(g.el('turn').textContent,'Stroke 1')
});

test('all agencies and uniform selectors preview, cancel and commit',()=>{
 const g=createGame();
 g.click('player');
 for(let i=0;i<7;i++){
  assert.ok(g.el('panel').innerHTML.includes(physics.roster[i][0]));
  for(let k=0;k<3;k++){
   g.choose('kit'+k);assert.deepEqual(g.clothes.at(-1),[i,k])
  }
  g.choose('next')
 }
 g.choose('prev');g.choose('cancel');assert.deepEqual(g.clothes.at(-1),[0,0]);
 g.key('KeyG');g.choose('next');g.choose('kit1');g.choose('play');g.tick();
 assert.equal(g.last().s.id,1);assert.deepEqual(g.clothes.at(-1),[1,1]);
 assert.equal(g.el('agency').textContent,'Millstadt Fire');assert.equal(g.el('specialName').textContent,'Fire Hose')
});

test('drag, aim arrows, club controls, camera, sound and shot styles update the playable state',()=>{
 const g=createGame();
 const canvas=g.el('scene');
 canvas.onpointerdown({clientX:110,pointerId:4});canvas.onpointermove({clientX:130});canvas.onpointerup();
 g.tick();assert.ok(g.last().s.aim>0);
 const left=g.el('leftAim');left.onpointerdown({pointerId:5});g.advance(500);left.onpointerup();g.tick();
 const after=g.last().s.aim;assert.ok(after<0);g.advance(350);assert.equal(g.last().s.aim,after);
 g.click('rightAim');g.tick();assert.ok(g.last().s.aim>after);
 const club=g.last().s.club;g.click('up');g.tick();assert.equal(g.last().s.club,club-1);
 g.key('ArrowDown');g.tick();assert.equal(g.last().s.club,club);
 g.click('camera');g.tick();assert.equal(g.last().top,true);
 g.key('KeyC');g.tick();assert.equal(g.last().top,false);
 g.key('KeyM');assert.equal(g.el('speaker').href,'#quiet');g.click('mute');assert.equal(g.el('speaker').href,'#sound');
 for(let k=1;k<=physics.shapes.length;k++){
  if(k%2)g.click('shape');else g.key('KeyQ');
  assert.equal(g.shape.textContent,physics.shapes[k%physics.shapes.length])
 }
 g.click('shape');g.click('special');g.tick();
 assert.equal(g.last().s.shape,0);assert.equal(g.last().s.spec,true);assert.equal(g.el('shape').hidden,true);
 g.key('KeyX');g.tick();assert.equal(g.last().s.spec,false);
});

test('keyboard three-click stroke, fast forward, auto-putter and scoring',()=>{
 const g=createGame();g.key('Space',{repeat:true});assert.equal(g.el('swingLabel').textContent,'Swing');
 g.shot({tap:()=>g.key('Space')});assert.equal(g.el('notice').textContent,'Perfect!');
 g.until(()=>g.last().phase==='flight');g.click('fast');assert.equal(g.el('fast').lastChild.textContent,'Normal speed');
 g.key('Space');assert.equal(g.el('fast').lastChild.textContent,'Fast forward');
 g.finish();assert.equal(g.last().s.club,7);assert.equal(g.el('weather').textContent,'Slope');
 assert.equal(g.el('shape').hidden,true);assert.equal(g.el('special').disabled,true);
 g.shot();g.finish();assert.equal(g.el('headline').textContent,'Birdie!');
 assert.ok(g.el('panel').innerHTML.includes('2 strokes'));
 g.choose('again');g.tick();assert.equal(g.last().s.strokes,0);assert.equal(g.el('review').hidden,true)
});

// Land in the middle of the Triple Lakes No. 3 pond, beyond the geese and
// short of the far bank, including with Lights & Sirens or the LAN winds.
function splash(g){
 g.shot({ratio:.31});
 assert.equal(g.last().shot.lost,'Water');
 g.finish()
}

test('water adds a replay penalty, special gets consumed, and misses have a stroke cap',()=>{
 const g=createGame();g.click('special');splash(g);
 assert.equal(g.last().s.strokes,2);assert.equal(g.last().s.d,0);assert.equal(g.el('special').disabled,true);
 assert.ok(g.sounds.some(([kind,id])=>kind==='voice'&&id==='water'));
 for(let i=0;i<4;i++)splash(g);
 assert.equal(g.el('headline').textContent,'Stroke limit')
});

test('course book previews both venues without changing play until tee-off',()=>{
 const g=createGame();
 g.key('KeyH');
 assert.equal(g.el('headline').textContent,'Choose your course');
 const preview=()=>g.el('panel').innerHTML;
 for(const [ci,venue] of course.courses.entries()){
  g.choose('venue'+ci);
  assert.equal(g.menu().filter(id=>id.startsWith('hole')).length,venue.holes.length);
  assert.equal(g.menu().includes('length18'),ci===0);
  for(const h of venue.holes){
   g.choose('hole'+h.num);
   assert.ok(preview().includes('Hole '+h.num+', par '+h.par+', '+h.yards+' yards from tee to green'));
   assert.doesNotMatch(preview(),/NaN|Infinity/);
  }
  g.choose('length'+venue.holes.length);
  assert.ok(preview().includes(ci===0?'6,205 yd · Par 72':'3,030 yd · Par 36'))
 }
 g.choose('cancel');g.tick();
 assert.equal(g.el('modal').hidden,true);
 assert.deepEqual(g.changes,[]);
 assert.equal(g.el('clubhouse').textContent,'Triple Lakes');
 assert.equal(g.el('number').textContent,3);
 g.click('modes');g.choose('book');g.choose('venue1');g.choose('hole9');g.choose('playcourse');g.tick();
 assert.deepEqual(g.changes,[[1,9]]);
 assert.equal(g.el('clubhouse').textContent,'Elmwood');
 assert.equal(g.el('tour').hidden,true);
 g.mode('pin');assert.equal(g.el('clubhouse').textContent,'Elmwood');
 g.mode('rush');assert.deepEqual(g.changes,[[1,9],[0,3]]);
 assert.equal(g.el('clubhouse').textContent,'Triple Lakes');
 assert.equal(g.el('number').textContent,3)
});

test('flyover suspends strokes, finishes automatically and supports button, keyboard and gamepad skips',()=>{
 const g=createGame();
 g.click('course');g.choose('venue1');g.choose('hole7');g.choose('flycourse');
 const before=g.draws.length;
 g.advance(800);g.key('KeyX');g.key('KeyH');g.key('ArrowDown');
 assert.equal(g.el('skipTour').hidden,false);
 assert.equal(g.el('dashboard').hidden,true);
 assert.equal(g.el('course').disabled,true);
 assert.equal(g.el('modal').hidden,true);
 assert.equal(g.draws.length,before);
 g.until(()=>g.el('skipTour').hidden);
 assert.ok(g.flights.length>10);
 assert.ok(g.flights[0].u<.05&&g.flights.at(-1).u>=.99);
 assert.ok(g.flights.every(({t,u},i)=>!i||t>g.flights[i-1].t&&u>g.flights[i-1].u));
 assert.equal(g.el('dashboard').hidden,false);
 assert.equal(g.el('course').disabled,false);
 assert.equal(g.last().s.spec,false);
 assert.equal(g.el('number').textContent,7);
 g.connect();
 for(const skip of [()=>g.click('skipTour'),()=>g.key('Space'),()=>g.press(0)]){
  g.click('course');g.choose('flycourse');g.advance(500);
  assert.equal(g.el('skipTour').hidden,false);
  skip();g.tick();
  assert.equal(g.el('skipTour').hidden,true);
  assert.equal(g.last().phase,'idle');
  assert.equal(g.last().s.strokes,0)
 }
 g.shot();g.finish();assert.equal(g.last().s.strokes,1)
});

const relative=n=>n>0?'+'+n:n===0?'E':String(n);
for(const [ci,start,count] of [[0,3,3],[1,7,9],[0,17,18]]){
 const venue=course.courses[ci],holes=venue.holes;
 test(venue.name+' '+count+' holes from No. '+start+' track strokes, par, next tee, personal best and restart',()=>{
  const g=createGame();
  g.click('course');g.choose('venue'+ci);g.choose('hole'+start);g.choose('length'+count);g.choose('playcourse');g.tick();
  let strokes=0,par=0;
  const card=[];
  for(let i=0;i<count;i++){
   const hole=holes[(start-1+i)%holes.length];
   assert.equal(g.el('clubhouse').textContent,venue.name);
   assert.equal(g.el('number').textContent,hole.num);
   assert.equal(g.el('par').textContent,'Par '+hole.par);
   assert.equal(g.el('yds').textContent,hole.yards+' yd');
   assert.equal(g.el('tour').hidden,false);
   assert.equal(g.el('tour').textContent.replace(/\s+/g,' '),'Round · '+(i+1)+' / '+count+' · '+relative(strokes-par));
   assert.equal(g.last().phase,'idle');
   assert.equal(g.last().s.strokes,0);
   assert.equal(g.last().s.used,false);
   assert.equal(g.el('review').hidden,true);
   let score=0;
   const cap=count===3&&i===0;
   while(g.last().phase==='idle'&&score<10){
    if(cap){splash(g);score+=2}
    else{
     g.shot();
     score+=g.last().shot.lost?2:1;
     g.finish()
    }
   }
   assert.equal(g.last().phase,'result');
   if(cap)assert.equal(g.el('headline').textContent,'Stroke limit');
   if(!cap)assert.equal(g.last().shot.sunk,true,venue.name+' No. '+hole.num);
   strokes+=score;par+=hole.par;
   card.push([hole.num,score]);
   const panel=g.el('panel').innerHTML;
   assert.ok(panel.includes((i+1)+' of '+count+' holes'));
   assert.ok(panel.includes(strokes+' strokes · '+relative(strokes-par)+' to par'));
   assert.deepEqual(Array.from(panel.matchAll(/<small>(\d+)<\/small><b>(\d+)<\/b>/g),m=>[+m[1],+m[2]]),card);
   assert.equal(g.stored.size,i+1===count?1:0);
   if(i===0){
    g.choose('book');g.choose('cancel');
    assert.equal(g.el('panel').innerHTML,panel);
    g.choose('watch');g.tick();g.click('return');
    assert.equal(g.el('panel').innerHTML,panel)
   }
   if(i+1<count){
    assert.ok(panel.includes('Next hole · '+(hole.num%holes.length+1)));
    g.choose('continue');g.tick()
   }
  }
  assert.equal(g.el('headline').textContent,'Round complete');
  assert.match(g.el('panel').innerHTML,/New best!/);
  const key='mems.golf.v2.round.'+[ci,count,count===holes.length?1:start].join('.');
  assert.equal(g.stored.get(key),String(strokes));
  g.choose('newtour');g.tick();
  assert.equal(g.el('number').textContent,start);
  assert.equal(g.last().s.strokes,0);
  assert.equal(g.el('tour').textContent.replace(/\s+/g,' '),'Round · 1 / '+count+' · E');
  assert.equal(g.stored.get(key),String(strokes))
 })
}

test('pause freezes a moving needle and easy timing supports a full swing',()=>{
 const g=createGame();g.click('menu');g.choose('rules');g.choose('resume');
 g.key('Escape');g.choose('assist');g.choose('resume');
 const target=parseFloat(g.el('mark').style.left)/100;
 g.click('swing');g.advance(310);g.click('menu');
 const needle=g.el('needle').style.left;g.advance(2000);assert.equal(g.el('needle').style.left,needle);
 g.choose('resume');g.advance(1180*target*1.53-310);g.click('swing');g.advance(530*1.53);g.click('swing');
 assert.equal(g.el('notice').textContent,'Perfect!')
});

test('swing review supports scrubbing, impact, pause and return without taking another stroke',()=>{
 const g=createGame();g.shot();g.finish();
 const prior={...g.last().s},before=g.draws.length;
 g.click('review');g.tick();assert.equal(g.el('replayUI').hidden,false);
 g.click('contact');g.tick();assert.equal(g.replays.at(-1).progress,.55);
 g.key('ArrowRight');g.tick();assert.ok(g.replays.at(-1).progress>.55);
 g.el('scrub').oninput({target:{value:'300'}});g.tick();assert.equal(g.replays.at(-1).progress,.3);
 g.click('slow');g.advance(6000);assert.equal(g.el('slow').textContent,'Again');
 g.key('Space');g.advance(120);assert.ok(g.replays.at(-1).progress<.2);
 g.key('Space');const at=g.replays.at(-1).progress;g.advance(240);assert.equal(g.replays.at(-1).progress,at);
 assert.equal(g.draws.length,before);g.click('return');g.tick();assert.deepEqual(g.last().s,prior);
 g.key('KeyR');g.key('KeyX');g.tick();assert.equal(g.replays.at(-1).progress,.55);
 g.key('Escape');g.tick();assert.equal(g.el('replayUI').hidden,true);assert.deepEqual(g.last().s,prior)
});

test('closest-to-pin ends after one shot, keeps its result through replay and permits restart',()=>{
 const g=createGame();g.mode('pin');g.shot();g.finish();
 const result=g.el('headline').textContent;assert.match(result,/from pin|Ace!/);
 g.choose('watch');g.tick();g.click('return');assert.equal(g.el('headline').textContent,result);
 g.choose('modes');g.choose('cancel');assert.equal(g.el('headline').textContent,result);
 g.choose('again');splash(g);assert.equal(g.el('headline').textContent,'Missed the green')
});

test('showdown lets the CPU finish, retains human replay and shows both scores',()=>{
 const g=createGame();g.mode('cpu');
 for(let n=0;n<6&&g.last().phase==='idle';n++){
  g.shot();g.finish()
 }
 assert.ok(g.draws.some(f=>f.cpu&&f.phase==='flight'));
 assert.equal(g.last().phase,'result');assert.match(g.el('headline').textContent,/win|Tie/);
 assert.match(g.el('panel').innerHTML,/Millstadt Fire \(CPU\)/);
 g.choose('watch');g.tick();assert.equal(g.replays.at(-1).s.id,0)
});

test('Ring Rush uses all five lanes and awards all 15 rings in the real scoring engine',()=>{
 const g=createGame();g.mode('rush');
 for(let i=0;i<5;i++){
  const s=g.last().s,a=laneAim(i,s.windX);
  assert.ok(g.el('briefing').textContent.startsWith((i+1)+'/5'));
  const scene=g.el('scene');scene.onpointerdown({pointerId:1,clientX:200});scene.onpointermove({clientX:200+a/.00155});scene.onpointerup();
  if(i===4)g.click('special');
  g.shot();g.finish()
 }
 assert.equal(g.el('headline').textContent,'15 of 15 rings');
 assert.equal(g.sounds.filter(([k])=>k==='reward').length,15);
 assert.ok(Number(g.stored.get('mems.golf.v2.rush'))>=2000);
 g.choose('again');g.tick();assert.equal(g.el('points').textContent,'0 pts')
});

test('five consecutive made putts score a 1,000 point streak with storage disabled',()=>{
 const g=createGame({blockedStorage:true});g.mode('putts');
 for(let i=1;i<=5;i++){
  assert.equal(g.el('turn').textContent,'Putt '+i+' of 5');
  assert.equal(g.last().s.club,7);g.shot();g.finish()
 }
 assert.equal(g.el('headline').textContent,'5 of 5 putts');
 assert.match(g.el('panel').innerHTML,/1000 points/);assert.equal(g.stored.size,0);
 g.choose('players');g.choose('cancel');assert.equal(g.el('headline').textContent,'5 of 5 putts')
});

test('a connected gamepad must return to neutral, then supports menu navigation, aim and swing',()=>{
 const g=createGame();const pad=g.connect(0);
 g.advance(100);assert.equal(g.el('swingLabel').textContent,'Swing');
 pad.buttons[0].pressed=false;g.tick();g.press(8);assert.ok(g.menu().includes('rush'));
 g.press(13);g.press(0);assert.equal(g.el('challengeTitle').textContent,'Ring Rush');
 g.press(3);assert.ok(g.last().top);g.press(6);assert.equal(g.last().s.shape,1);
 pad.axes[0]=-.6;g.advance(500);pad.axes[0]=0;assert.ok(g.last().s.aim<-.08);
 g.press(0);assert.equal(g.el('swingLabel').textContent,'Power');
 g.advance(890);g.press(0);assert.equal(g.el('swingLabel').textContent,'Strike');g.advance(510);g.press(0);
 assert.equal(g.last().phase,'swing');g.finish();assert.equal(g.el('turn').textContent,'Tee shot 2 of 5')
});

test('LAN overlay suppresses play and sends exactly one score per tee event',()=>{
 const g=createGame({lan:true});g.key('Space');g.advance(200);assert.equal(g.last().phase,'idle');
 const play=round=>{
  g.document.body.classList.remove('lan-overlay');
  g.window.dispatchEvent(new CustomEvent('golf:tee',{detail:{id:5,kit:2,round,windX:3,windD:-1}}));g.tick();
  assert.equal(g.el('turn').textContent,'Pin Duel · '+round+'/3');assert.equal(g.el('player').disabled,true);
  assert.equal(g.last().s.windX,3);assert.equal(g.last().s.windD,-1);assert.equal(g.last().s.id,5);
 };
 play(1);g.shot();g.finish();g.advance(1000);
 play(2);splash(g);
 const scores=g.events.filter(e=>e.type==='golf:score');assert.equal(scores.length,2);
 assert.ok(Number.isFinite(scores[0].detail.yards));assert.equal(scores[1].detail.yards,null);
 play(3);g.click('menu');g.choose('leave');assert.equal(g.events.at(-1).type,'golf:leave')
});

test('cabinet suspension, browser backgrounding, back button and cleanup',()=>{
 const g=createGame();g.listeners.district39lifecycle({detail:{active:false}});assert.equal(g.el('headline').textContent,'Paused');
 assert.equal(g.window.district39Back(),true);assert.equal(g.el('modal').hidden,true);
 g.document.hidden=true;g.domHandlers.visibilitychange();assert.equal(g.el('modal').hidden,false);
 g.choose('exit');assert.equal(g.events.at(-1).type,'exit');
 g.listeners.district39arcadeexit();assert.equal(g.disposed(),true)
});

test('Back from the mode ribbon or keyboard shortcut returns directly to the course',()=>{
 const g=createGame();
 g.click('modes');g.choose('cancel');assert.equal(g.el('modal').hidden,true);
 g.key('KeyV');g.key('Escape');assert.equal(g.el('modal').hidden,true);
 g.key('Space');g.tick();assert.equal(g.last().phase,'power')
});

test('both menus launched from Pause return to Pause and discard the preview',()=>{
 const g=createGame();g.click('menu');
 g.choose('players');g.choose('next');g.choose('kit2');g.choose('cancel');
 assert.equal(g.el('modal').hidden,false);assert.equal(g.el('headline').textContent,'Paused');
 assert.equal(g.document.body.classList.contains('selecting'),false);
 assert.deepEqual(g.clothes.at(-1),[0,0]);
 g.choose('modes');g.key('Escape');assert.equal(g.el('headline').textContent,'Paused');
 g.choose('resume');g.tick();assert.equal(g.last().s.id,0)
});

test('changing timing mid-shot preserves both the power and strike needle positions',()=>{
 const g=createGame(),needle=()=>parseFloat(g.el('needle').style.left);
 const change=()=>{
  const before=needle();g.click('menu');g.choose('assist');g.advance(600);g.choose('resume');g.tick(0);
  assert.ok(Math.abs(before-needle())<1e-6,'needle jumped from '+before+' to '+needle());
 };
 const target=parseFloat(g.el('mark').style.left)/100;
 g.click('swing');g.advance(480);change();g.advance((1180*target-480)*1.53);
 g.click('swing');g.advance(310*1.53);change();g.advance(220);g.click('swing');
 assert.equal(g.el('notice').textContent,'Perfect!')
});

test('new personal best and all result actions survive preview and mode cancellation',()=>{
 const g=createGame();g.mode('putts');
 for(let i=0;i<5;i++){g.shot();g.finish()}
 const title=g.el('headline').textContent,body=g.el('panel').innerHTML,actions=g.menu();
 assert.match(body,/New personal best/);
 for(const destination of ['players','modes']){
  g.choose(destination);
  if(destination==='players'){g.choose('next');g.choose('kit2')}
  g.choose('cancel');g.tick();
  assert.equal(g.el('headline').textContent,title);
  assert.deepEqual(g.menu(),actions);assert.equal(g.el('panel').innerHTML,body);
  assert.deepEqual(g.clothes.at(-1),[0,0])
 }
 g.choose('watch');g.tick();assert.equal(g.replays.at(-1).s.id,0);
 g.click('return');g.choose('again');g.tick();assert.equal(g.el('turn').textContent,'Putt 1 of 5')
});

test('WebGL failure offers a working arcade exit or standalone retry',()=>{
 for(const offline of [false,true]){
  const g=createGame({displayFailure:true,offline});
  assert.equal(g.el('loading').hidden,false);
  assert.match(g.el('loading').innerHTML,/WebGL 2 is unavailable/i);
  assert.equal(g.events.length,0);g.click('exitFallback');
  g.listeners.keydown({key:'Escape'});g.listeners.keydown({key:'Enter'});
  assert.equal(g.window.district39Back(),true);
  assert.deepEqual(g.events.map(e=>e.type),Array(4).fill(offline?'reload':'exit'))
 }
});
