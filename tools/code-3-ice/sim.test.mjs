import test from 'node:test';
import assert from 'node:assert/strict';
import {Match,STEP,LINE,POST} from './sim.js';

function fixture(slots=[0]){
  const m=new Match(slots,()=>.9);
  assert.equal(m.time,180);assert.equal(m.players.length,8);
  for(let i=0;i<102;i++)m.step();
  assert.equal(m.mode,'play');return m;
}
test('Rookie allows a late start on a face-off and a beat before the first check',()=>{
  const m=new Match([0],()=>0);
  m.setRookie();
  m.mode='play';
  for(let i=0;i<14;i++)m.step();
  assert.equal(m.players[4].x,1.9);
  for(let i=0;i<6;i++)m.step({0:{x:1}});
  assert.equal(m.puck.owner,0);
  const rival=m.players[4];
  rival.x=m.players[0].x+2.2;
  assert.equal(m.cpu(rival).check,false);
  m.players[0].held=.5;
  assert.equal(m.cpu(rival).check,true);
  m.step({0:{fight:true}});
  assert.equal(m.mode,'play');
});
test('Rookie helps collect a loose puck and keeps full-tilt shots inside the posts',()=>{
  for(const rookie of [false,true]){
    const m=new Match([0],()=>.99);
    if(rookie)m.setRookie();
    m.players[0].x=-1.4;
    m.slide();
    assert.equal(m.puck.owner,rookie?0:-1);
    m.take(m.players[0]);
    m.shoot(m.players[0],1);
    const b=m.puck,end=b.z+(LINE-b.x)*b.vz/b.vx;
    assert.equal(end<POST,rookie);
    assert(end>2,'Still aims at the selected post');
  }
});
test('three skaters and a goalie per side, four seats, CPU vacancy',()=>{
  const m=fixture([0,1,2,3]);
  assert.deepEqual(m.slots,{0:0,1:4,2:1,3:5});
  m.setSlots([0,2,3]);assert.equal(m.slot(4),undefined);
  m.setSlots([0,1,2,3]);assert.equal(m.slot(4),'1');
  assert.equal(m.players.filter(p=>p.k===3).length,2);
  for(let i=0;i<12;i++)m.step({0:{x:1,z:0,boost:true}});
  assert(m.players[0].energy<1);assert(m.players[0].vx>10);
  m.step({0:{deke:true,z:-1}});assert(m.players[0].dodge>0);
});
test('pass control follows the recipient and shoot buffers a one-timer',()=>{
  const m=fixture([0,1,2,3]),p=m.players[0],q=m.players[1];
  Object.assign(p,{x:6,z:0});Object.assign(q,{x:6,z:-5});
  m.take(p);m.step({0:{pass:true,z:-1}});
  assert.equal(m.puck.pass,1);
  m.step({2:{shoot:true}});
  for(let i=0;i<11;i++)m.step();
  assert(m.cues.some(e=>e.type==='one'));
  assert.equal(m.totals[0].passes,1);assert.equal(m.totals[0].shots,1);
});
test('boarding breaks glass, fight needs repeated presses and has a winner',()=>{
  const m=fixture([0,1]),p=m.players[0],q=m.players[4];
  Object.assign(p,{x:8,z:10.8,boost:true});Object.assign(q,{x:8,z:12});
  m.hit(p,q);m.step();assert.equal(m.broken.length,1);
  q.down=0;Object.assign(q,{z:12,vz:0});m.step({0:{fight:true}});
  assert.equal(m.mode,'fight');const frozen=m.time;
  for(let i=0;i<60;i++)m.step({0:{shoot:true}});
  assert.equal(m.duel.mash[0],1);
  for(let i=0;i<48;i++)m.step({0:{shoot:!!(i%2)}});
  assert.equal(m.mode,'decision');assert.equal(m.duel.result,0);assert.equal(m.time,frozen);
});
test('goalie stops a center shot, a wide goal scores and records replay',()=>{
  const m=fixture();Object.assign(m.puck,{x:22,z:0,vx:40,shot:0,safe:0});m.step();
  assert.equal(m.totals[1].saves,1);
  Object.assign(m.puck,{owner:-1,x:LINE-.1,z:2.35,vx:40,shot:0,safe:0});m.step();
  assert.equal(m.score[0],1);assert.equal(m.mode,'goal');
  for(let i=0;i<88;i++)m.step();assert.equal(m.mode,'replay');assert(m.view().puck);
  assert.equal(m.fire,-1);m.goal(0);m.goal(0);assert.equal(m.fire,0);
  m.goal(1);assert.equal(m.fire,-1);assert.deepEqual(m.streak,[0,1]);
});
test('three regulation periods, sudden death and final whistle',()=>{
  const m=fixture();
  for(let i=1;i<=3;i++){
    m.time=STEP;m.step();assert.equal(m.mode,'break');
    for(let j=0;j<294;j++)m.step();
    assert.equal(m.period,i+1);assert.equal(m.mode,'play');
    if(i<3)assert(m.time>179.9);
  }
  m.goal(1);for(let j=0;j<400;j++)m.step();assert.equal(m.winner,1);assert.equal(m.mode,'final');
  const reg=fixture();reg.period=3;reg.score=[3,1];reg.time=STEP;reg.step();assert.equal(reg.winner,0);assert.equal(reg.mode,'final');
});
test('complete seeded CPU match never loses puck or stalls',()=>{
  let seed=31;
  const m=new Match([],()=>((seed=seed*16807%2147483647)/2147483647));
  let ticks=0;
  while(m.mode!=='final'&&ticks++<78000){
    m.step();
    assert(Math.abs(m.puck.x)<=27.001&&Math.abs(m.puck.z)<=13.001);
    for(const p of m.players)assert(Number.isFinite(p.vx+p.vz+p.x+p.z));
  }
  assert.equal(m.mode,'final');assert(m.score[m.winner]>0);
  assert(m.totals.every(s=>s.shots&&s.hits&&s.passes&&s.saves));
});
test('goalie reacts to a close shot, and short passes can be received',()=>{
  const m=fixture([0,1]);
  Object.assign(m.players[0],{x:20,z:0});
  m.take(m.players[0]);m.shoot(m.players[0],0);
  Object.assign(m.puck,{vz:0,z:0});
  for(let i=0;i<5;i++)m.step();
  assert.equal(m.totals[1].saves,1);
  const n=fixture();Object.assign(n.players[1],{x:-1.9,z:-2.2});
  n.take(n.players[0]);n.pass(n.players[0],{x:0,z:-1});n.step();
  assert.equal(n.puck.owner,1);assert.equal(n.slots[0],1);
});
test('a puck parked behind either cage is reachable in overtime',()=>{
  for(const x of [-26,26]){
    const m=fixture([0,1,2,3]);m.period=4;m.time=0;
    Object.assign(m.puck,{x,z:0,vx:0,vz:0,owner:-1});
    for(let i=0;i<90;i++)m.step();
    assert(Math.abs(m.puck.z)>3||m.puck.owner>=0);
  }
});
test('CPU support breaks a stationary four-player face-off',()=>{
  const m=fixture([0,1,2,3]);
  for(let i=0;i<180&&m.puck.owner<0;i++)m.step();
  assert.notEqual(m.puck.owner,-1);
});
test('a fresh host shot skips the replay, a held press or guest shot cannot',()=>{
  const m=fixture([0,1]);
  for(let i=0;i<70;i++)m.step();
  m.goal(0);
  for(let i=0;i<90;i++)m.step({0:{shoot:true}});
  assert.equal(m.mode,'replay');
  m.step({1:{shoot:true}});assert.equal(m.mode,'replay');
  m.step({0:{shoot:true}});assert.equal(m.mode,'drop');
});
