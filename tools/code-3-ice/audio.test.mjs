import test from 'node:test';
import assert from 'node:assert/strict';
import {Sound} from './audio.js';
import {Match,LINE,STEP} from './sim.js';
import {calls} from './booth/calls.js';

const teams=[{name:'Millstadt EMS'},{name:'MedStar'}];
function rink(){
  const played=[],pressure=[],effects=[];
  const sound=new Sound({
    start(names){assert.deepEqual(names,{home:teams[0].name,away:teams[1].name});return 'intro + matchup'},
    cue(key,{team}){
      assert(Object.hasOwn(calls.ice,key),key);
      played.push([key,team]);return key;
    },
    pressure(close,late){pressure.push([close,late])}
  });
  const match=new Match([0,1],()=>.9);
  assert.equal(sound.start(teams),'intro + matchup');
  const frame=()=>sound.update(match.view(),e=>effects.push(e.id));
  return {match,sound,played,pressure,effects,frame};
}

test('Hockey events use distinct recording banks and one call per LAN cue ID',()=>{
  const {match,sound,played,frame,effects}=rink();
  const keys=['drop','shot','pass','one','deke','save','hit','glass','fight','buzzer'];
  for(const key of keys){
    match.cue(key,0);
    assert.equal(frame(),key);
    assert.equal(frame(),'');
  }
  assert.deepEqual(played.map(([key])=>key),keys);
  assert.equal(effects.length,keys.length);
  sound.start(teams);
  assert.equal(sound.update(new Match().view(),()=>{}),'');
  assert.equal(sound.lastId,0);
});

test('Attacking zone entry, intercepted pass and missed shot trigger at the play, in both directions',()=>{
  for(const side of [0,1]){
    const {match:m,frame,played}=rink(),d=side?-1:1;
    const p=m.players[side*4],q=m.players[(1-side)*4];
    Object.assign(p,{x:d*8.59,vx:d*11});
    m.take(p);m.skate(p,{x:d},{},true);
    assert.equal(frame(),'drive');
    m.skate(p,{x:d},{},true);assert.equal(frame(),'');
    m.pass(p,{x:d});assert.equal(frame(),'pass');
    m.take(q);assert.equal(frame(),'steal');
    assert.equal(played.at(-1)[1],teams[1-side].name);
    Object.assign(m.puck,{owner:-1,x:d*(LINE-.1),z:4,vx:d*44,vz:0,shot:side});
    m.slide();assert.equal(frame(),'miss');
    m.slide();assert.equal(frame(),'');
    Object.assign(m.puck,{x:d*(LINE-.1),z:2,vx:d*44,vz:0,shot:side});
    m.slide();assert.equal(frame(),'goal');
    assert.equal(played.at(-1)[1],teams[side].name);
  }
});

test('Fire triggers on the third goal only, with a distinct comeback and no replays',()=>{
  const {match:m,frame,played,pressure}=rink();
  for(let i=0;i<4;i++){
    m.goal(0);
    assert.equal(frame(),i===2?'fire':'goal');
    m.mode='replay';assert.equal(frame(),'');
  }
  assert.deepEqual(pressure.at(-1),[false,false]);
  m.score=[2,0];m.goal(1);assert.equal(frame(),'comeback');
  assert.deepEqual(played.at(-1),['comeback','MedStar']);
  assert.deepEqual(pressure.at(-1),[true,false]);
  m.goal(1);assert.equal(frame(),'equalizer');
  m.score=[3,2];m.goal(1);assert.equal(frame(),'fire');
});

test('Power save is reserved for a goalie stopping a powered shot',()=>{
  for(const power of [false,true]){
    const {match:m,frame}=rink();
    Object.assign(m.puck,{x:22,z:0,vx:40,shot:0,power});
    m.goalie(m.players[7]);
    assert.equal(frame(),power?'powerSave':'save');
    assert.equal(m.totals[1].saves,1);
  }
});

test('The final ten seconds, regulation horn, overtime, winner and ovation are one-shot events',()=>{
  for(const tie of [true,false]){
    const {match:m,frame,played,pressure}=rink();
    m.period=3;m.mode='play';m.time=10;m.score=tie?[2,2]:[2,1];
    assert.equal(frame(),'late');assert.equal(frame(),'');
    assert.deepEqual(pressure.at(-1),[true,true]);
    m.time=STEP;m.step();
    if(tie){
      assert.equal(frame(),'buzzer');
      while(m.mode==='break')m.step();
      assert.equal(frame(),'overtime');assert.equal(frame(),'');
      m.goal(1);assert.equal(frame(),'otGoal');
      while(m.mode!=='final')m.step();
    }
    assert.equal(frame(),'win');assert.equal(frame(),'');
    assert.deepEqual(played.at(-1),['win',teams[+tie].name]);
    assert.equal(played.filter(([key])=>key==='buzzer').length,1);
    assert.equal(played.filter(([key])=>key==='win').length,1);
  }
});
