import test from 'node:test';
import assert from 'node:assert/strict';
import {pin, YD, height, lie, clamp, seeded, courses, setHole} from './course.js';
import {roster, clubs, dist, ground, towards, fairAim, rangeOf, recommend, ideal, simulate, tick} from './physics.js';

// Keep these shots independent of the wall clock and optional moving hazards.
function player({id=0, x=0, d=0, spec=false, windX=0, windD=0, ...overrides}={}) {
  const s = {id, x, d, spec, windX, windD, aim:towards(x,d)};
  return {...s, club:recommend(s), ...overrides};
}
const events = shot => shot.track.map(p=>p.event).filter(Boolean);
const peak = shot => Math.max(...shot.track.map(p=>p.y));

function shoot(s, power=ideal(s), error=0) {
  assert.ok(power>0 && power<=1);
  assert.ok(clubs[s.club] && rangeOf(s)>0);
  const r = simulate(Object.freeze(s), power, error);
  assert.ok(r.track.length>1 && r.track.length*tick<13);
  const first = r.track[0], last = r.track.at(-1);
  assert.equal(first.x,s.x);
  assert.equal(first.d,s.d);
  assert.equal(first.y,ground(s.x,s.d));
  for (const {x,d,y} of r.track) {
    assert.ok(Math.abs(x)<200 && Math.abs(d)<pin+150 && Math.abs(y)<60,
      'A shot left the finite simulation envelope');
  }
  assert.equal(last.x,r.x);
  assert.equal(last.d,r.d);
  assert.equal(r.remaining,dist(r.x,r.d));
  assert.equal(r.yards,Math.hypot(r.x-s.x,r.d-s.d)*YD);
  assert.equal(r.lie,lie(r.x,r.d));
  if (r.lost) assert.equal(r.lost,r.lie);
  if (r.sunk) {
    assert.ok(!r.lost);
    assert.equal(r.remaining,0);
    assert.equal(events(r).at(-1),'cup');
    assert.ok(last.y<ground(0,pin));
  }
  return r;
}

test('Triple Lakes No. 3 measures 185 yards with a lake and a greenside bunker',()=>{
  assert.equal(dist(0,0),185);
  for (const [x,d,expected] of [
    [0,0,'Tee box'], [0,25,'Water'], [0,54,'Rough'], [0,67.5,'Fairway'], [-19,54,'Rough'],
    [-8,69,'Bunker'], [0,pin,'Green'], [34,55,'Out of bounds']
  ]) assert.equal(lie(x,d),expected);
  assert.equal(ground(0,25),0);
  assert.ok(height(0,25)<0);
  assert.ok(height(4,pin)>height(-4,pin));
});

test('all seven golfers can play the opening wind with the suggested club and putt out',()=>{
  assert.equal(roster.length,7);
  assert.equal(new Set(roster.map(row=>row[5])).size,7);
  for (const [id,[agency]] of roster.entries()) {
    const tee = player({id,windX:4,windD:3});
    const drive = shoot(tee);
    assert.equal(drive.lie,'Green',agency);
    assert.ok(drive.remaining<6,agency);
    if (!drive.sunk) {
      const next = player({id,x:drive.x,d:drive.d});
      assert.equal(clubs[next.club],'Putter');
      assert.ok(shoot(next).sunk,agency);
    }
  }
});

test('crosswinds and strike timing move the ball to the expected side',()=>{
  assert.ok(shoot(player({windX:-7})).x<-.5);
  assert.ok(shoot(player({windX:7})).x>.5);
  assert.ok(shoot(player({windD:7})).d>shoot(player({windD:-7})).d);
  assert.ok(shoot(player(),.93,-.4).x<0);
  assert.ok(shoot(player(),.93,.4).x>0);
});

test('rolling putts follow the slope, ignore wind and need enough pace',()=>{
  const uphill = player({x:-4,d:pin}), downhill = player({x:4,d:pin});
  const short = shoot(uphill,.3);
  assert.ok(!short.sunk && short.yards<shoot(downhill,.3).yards);
  assert.deepEqual(short,shoot({...uphill,windX:6,windD:-5},.3));
  assert.ok(shoot(uphill).sunk && shoot(downhill).sunk);
  const across = shoot({...downhill,aim:0},.41);
  assert.ok(across.x<downhill.x && across.d>pin);
});

test('water and boundary shots are lost, while the bunker allows a recovery',()=>{
  for (const [aim,power,reason] of [[0,.35,'Water'],[-.65,1,'Out of bounds'],[.65,1,'Out of bounds']]) {
    const shot = shoot(player({aim}),power);
    assert.equal(shot.lost,reason);
    assert.equal(events(shot).at(-1),reason);
  }
  const sand = shoot(player({aim:-.11}),.9);
  assert.equal(sand.lie,'Bunker');
  assert.equal(events(sand).at(-1),'sand');
  assert.ok(!sand.lost);
  const recovery = player({x:sand.x,d:sand.d});
  assert.ok(rangeOf(recovery,5)<rangeOf(player(),5));
  assert.equal(shoot(recovery).lie,'Green');
});

test('Lights & Sirens adds range and neutralizes wind',()=>{
  const s = player({id:0,spec:true});
  assert.ok(rangeOf(s)>rangeOf({...s,spec:false}));
  assert.deepEqual(shoot(s),shoot({...s,windX:7,windD:-3}));
});

test('Fire Hose bends wide before returning near the cup',()=>{
  const r = shoot(player({id:1,spec:true}));
  assert.ok(Math.max(...r.track.map(p=>p.x))>5 && Math.abs(r.x)<1);
});

test('K-9 Fetch bounces once toward the cup',()=>{
  const r = shoot(player({id:2,spec:true}));
  assert.equal(events(r).filter(e=>e==='fetch').length,1);
  const point = r.track.find(p=>p.event==='fetch');
  assert.ok(dist(point.x,point.d)>r.remaining);
});

test('Rapid Response flies high and rolls backwards after landing',()=>{
  const s = player({id:3,spec:true});
  const r = shoot(s);
  assert.ok(peak(r)>peak(shoot({...s,spec:false})));
  assert.ok(r.track.find(p=>p.event==='spin').d>r.d);
});

test('Speed Check cancels timing error and limits rollout',()=>{
  const s = player({id:4,spec:true});
  const perfect = shoot(s,.93);
  assert.deepEqual(shoot(s,.93,.77),perfect);
  assert.ok(perfect.yards<shoot({...s,spec:false},.93).yards);
});

test('County Line skips over the lake once and can still fall short',()=>{
  const s = player({id:5,spec:true,club:3});
  assert.equal(shoot({...s,spec:false},.35).lost,'Water');
  const across = shoot(s,.35);
  assert.equal(across.lie,'Rough');
  assert.equal(events(across).filter(e=>e==='skip').length,1);
  assert.deepEqual(events(shoot(s,.20)),['skip','Water']);
});

test('Blue Beacon guides an off-center chip into the cup',()=>{
  const s = player({id:6,spec:true,x:10,d:69});
  assert.equal(clubs[s.club],'Chip');
  assert.ok(!shoot({...s,spec:false},ideal(s),.4).sunk);
  assert.ok(shoot(s,ideal(s),.4).sunk);
});

test('seeded CPU-style rounds finish within the stroke limit',()=>{
  const random = seeded(4119);
  for (const [id,[agency]] of roster.entries()) {
    for (let round=0;round<20;round++) {
      const wind = {windX:Math.round(random()*10)-5,windD:Math.round(random()*10)-5};
      let x=0, d=0, sunk=false;
      for (let strokes=0;strokes<10 && !sunk;strokes++) {
        const s = player({id,x,d,...wind}), putt = s.club===7;
        s.aim += (random()-.5)*(putt ? .063 : .046);
        const power = clamp(ideal(s)+(random()-.61)*(putt ? .18 : .125),.01,1);
        const r = shoot(s,power,(random()-.5)*.46);
        if (r.lost) strokes++;
        else ({x,d,sunk}=r);
      }
      assert.ok(sunk,agency+' failed to finish round '+round);
    }
  }
});

test('all clubs stay bounded at power and aim limits across different lies',()=>{
  const random = seeded(3935);
  for (const id of roster.keys()) for (const club of clubs.keys()) {
    for (const [x,d] of [[0,0],[0,51],[-16,51],[-8,69]]) {
      for (const sign of [-1,1]) for (const power of [.01,1]) {
        const s = player({id,club,x,d,spec:club!==7 && random()<.5,windX:sign*8});
        s.aim += sign*Math.PI*.42;
        shoot(s,power,sign);
      }
    }
  }
});

test('a swimming goose can rescue a short shot and the cart can redirect a bounce',()=>{
 const s=player({windX:4,windD:3});
 const splash=simulate(s,.23,0),save=simulate(s,.23,0,16);
 assert.equal(splash.lost,'Water');
 assert.ok(events(save).includes('goose'));
 assert.equal(save.lie,'Rough');
 const cart=simulate(s,.72,0,18.5);
 assert.ok(events(cart).includes('cart'));
 assert.ok(Math.abs(cart.x)>4);
});

test('Triple Lakes and Elmwood match the scorecards and all seven players can finish every hole',()=>{
  const cards = courses.map(({holes})=>[
    holes.length,
    holes.reduce((sum,h)=>sum+h.par,0),
    holes.reduce((sum,h)=>sum+h.yards,0)
  ]);
  assert.deepEqual(cards,[[18,72,6205],[9,36,3030]]);
  try {
    for (const [course,venue] of courses.entries()) for (const hole of venue.holes) {
      setHole(course,hole.num);
      const label = venue.name+' No. '+hole.num;
      assert.equal(lie(0,0),'Tee box',label);
      assert.equal(lie(0,pin),'Green',label);
      assert.ok(Math.abs(dist(0,0)-hole.yards)<1e-6,label);
      for (const [id,[agency]] of roster.entries()) {
        let x=0, d=0, sunk=false;
        for (let strokes=0;strokes<10 && !sunk;strokes++) {
          const s = player({id,x,d});
          s.aim = fairAim(s);
          const r = shoot(s);
          assert.ok(!r.lost,label+' '+agency+' lost a ball to '+r.lost);
          ({x,d,sunk}=r);
        }
        assert.ok(sunk,label+' '+agency+' could not finish');
      }
    }
  } finally {
    setHole(0,3);
  }
});
