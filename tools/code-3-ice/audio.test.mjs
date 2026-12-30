import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {Sound,pressure} from './audio.js';
import {calls,linePicker} from './calls.js';
import {calls as recorded} from './crew.js';
import {Match} from './sim.js';

const window={};
runInNewContext(readFileSync(new URL('../../public/games/code-3-ice/teams.js',import.meta.url),'utf8'),{window});
const teams=Array.from(window.CODE3_TEAMS);
test('the embedded booth covers every team and all three voices',()=>{
  const names=recorded.filter(row=>row[0]==='teams').map(row=>row[2]);
  for(const team of teams)assert(names.includes(team.name),team.name);
  assert.equal(new Set(recorded.map(row=>row[1])).size,3);
  const data=readFileSync(new URL('crew.mp3',import.meta.url)).toString('base64');
  for(const [,,line,start,length] of recorded){
    assert(start>=0&&start%4===0&&length%4===0&&start+length<=data.length,line);
  }
});
function fixture() {
  const cues=[],mixes=[],levels={},state={playing:false,disposed:false};
  const sound=new Sound({
    start(){state.playing=true}, stop(){state.playing=false}, dispose(){state.disposed=true},
    volume(track,value){levels[track]=value},
    cue(type,info){cues.push({type,...info})},mix(level){mixes.push(level)}
  });
  sound.begin(teams.slice(0,2),0);
  return {sound,cues,mixes,levels,state,match:new Match()};
}

test('all call decks are unique, deal once per cycle and do not echo across refills',()=>{
  const draw=linePicker(()=>0);
  for(const [event,lines] of Object.entries(calls)){
    assert(lines.length>=10,event);
    assert.equal(new Set(lines).size,lines.length,event);
    const play=()=>draw(event,teams,0);
    const cycle=lines.map(play);
    assert.equal(new Set(cycle).size,lines.length,event);
    assert.notEqual(cycle.at(-1),play(),event);
  }
  for(const team of teams){
    const pair=[team,teams.at(-1)];
    assert(draw('intro',pair).includes(team.name));
    const line=draw('matchup',pair);
    assert(line.includes(team.name)&&line.includes(pair[1].name),line);
    assert(draw('win',pair).includes(team.name));
  }
});

test('mix responds to an open rush, traffic, close scores, late play and overtime',()=>{
  const match=new Match();
  match.mode='play';match.puck.owner=0;match.period=3;match.time=8;
  Object.assign(match.players[0],{x:15,z:0,vx:8});
  assert.deepEqual(pressure(match.view()),{mix:{action:1,closeness:1,late:1},drive:0});
  match.players[4].x=17;match.score[0]=6;match.time=100;
  const {mix,drive}=pressure(match.view());
  assert.equal(drive,-1);assert(mix.action<1);assert.equal(mix.closeness,0);assert.equal(mix.late,0);
  match.period=4;assert.equal(pressure(match.view()).mix.late,1);
  match.mode='replay';assert.equal(pressure(match.view()).drive,-1);
});

test('local and LAN snapshots trigger one call, with detail hints and stable match names',()=>{
  const {sound,match,cues}=fixture();
  assert.deepEqual(cues,[{type:'matchup',away:false,teams:teams.slice(0,2).map(t=>t.name)}]);
  match.mode='play';
  let now=3000;
  for(const [type,key,detail] of [
    ['one','drive','one'],['shot','drive','puck'],['fight','hit','fight'],['glass','hit','glass']
  ]){
    const before=cues.length;
    match.cue('hit',1);if(type==='one'||type==='shot')match.cues.pop();
    match.cue(type,1);
    const snapshot=JSON.parse(JSON.stringify(match.view()));
    assert(sound.tick(snapshot,now));assert.equal(sound.tick(snapshot,now+30),undefined);
    assert.equal(cues.length,before+1);assert.deepEqual(cues.at(-1),{type:key,away:true,detail});
    now+=3100;
  }
  match.cue('save',0);sound.skip(match.view());sound.tick(match.view(),now);
  assert.equal(cues.at(-1).detail,'glass');
});

test('steady background, fire, tying goal, final seconds and win override ordinary play',()=>{
  const {sound,match,cues}=fixture();
  match.mode='play';match.period=3;match.time=9;
  sound.tick(match.view(),5000);sound.tick(match.view(),5500);assert.equal(cues.at(-1).type,'last');
  for(let i=0;i<3;i++){match.goal(0);sound.tick(match.view(),5600+i)}
  assert.deepEqual(cues.slice(-3).map(c=>c.type),['score','score','fire']);
  match.score=[3,2];match.goal(1);sound.tick(match.view(),5800);
  assert.equal(cues.at(-1).type,'comeback');
  match.endPeriod();sound.tick(match.view(),5900);assert.equal(cues.at(-1).type,'overtime');
  match.period=4;match.goal(1);sound.tick(match.view(),6000);
  match.mode='final';
  const line=sound.tick(match.view(),7200);
  assert(line.includes(teams[1].name));
  assert.deepEqual(cues.at(-1),{type:'win',away:true,winner:teams[1].name});
  sound.tick(match.view(),10000);assert.equal(cues.filter(c=>c.type==='win').length,1);
});

test('rink sensors distinguish an interception, a skater block and a wide shot',()=>{
  const m=new Match();
  const defender=m.players[4];
  m.puck.pass=1;m.take(defender);assert.equal(m.cues.at(-1).type,'steal');
  m.puck.shot=0;m.take(defender);assert.equal(m.cues.at(-1).type,'block');
  Object.assign(m.puck,{shot:0,owner:-1,vx:40,x:26.7,z:5,safe:1});
  m.slide();assert.equal(m.cues.at(-1).type,'miss');assert.equal(m.puck.shot,-1);
});

test('mixer defaults, mute, restart, captions without a device and teardown',()=>{
  const {sound,match,cues,mixes,levels,state}=fixture();
  assert.deepEqual(levels,{crowd:.8,music:.4,announcer:1});
  assert(state.playing);
  sound.volume('music',0);sound.volume('crowd',25);sound.volume('announcer',110);
  assert.deepEqual(levels,{crowd:.25,music:0,announcer:1});
  sound.mute();assert.equal(state.playing,false);
  match.goal(0);
  assert(sound.tick(match.view(),3200));assert.equal(cues.length,1);assert.equal(mixes.length,0);
  sound.mute();sound.start();sound.tick(match.view(),6200);
  assert.equal(mixes.length,1);assert.equal(cues.length,1);
  sound.stop();assert.equal(state.playing,false);
  sound.dispose();assert(state.disposed);
});
