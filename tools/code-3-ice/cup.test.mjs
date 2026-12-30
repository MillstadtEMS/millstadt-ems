import test from 'node:test';
import assert from 'node:assert/strict';
import {Match,STEP} from './sim.js';
import {cupRivals,setCupRound,prizes} from './cup.js';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

const window={};
runInNewContext(readFileSync(new URL('../../public/games/code-3-ice/teams.js',import.meta.url),'utf8'),{window});
const teams=window.CODE3_TEAMS;
test('all cup draws include the local rivals, never the player or a duplicate',()=>{
  for(const [home,t] of teams.entries()){
    const rivals=cupRivals(teams,home,()=>.5);
    assert.equal(rivals.length,3);assert(!rivals.includes(home));assert.equal(new Set(rivals).size,3);
    const local=rivals.filter(i=>teams[i].id.startsWith('millstadt-'));
    assert.equal(local.length,t.id.startsWith('millstadt-')?2:3);
    assert(teams[rivals[2]].id.startsWith('millstadt-'));
  }
});
test('each short game ends at 39 seconds or continues into sudden death',()=>{
  for(let n=0;n<3;n++){
    const m=setCupRound(new Match([0]),n,true);
    assert.equal(m.time,39);
    assert.equal(m.period,3);
    m.time=STEP;m.mode='play';
    m.score=[1,0];m.totals[0].passes=3;m.step();
    assert.equal(m.mode,'final');assert.equal(m.winner,0);
    assert.equal(prizes(m.view()).filter(([,earned])=>earned).length,3);
    const tie=setCupRound(new Match([0]),n,false);
    tie.time=STEP;tie.mode='play';tie.step();
    for(let i=0;i<295;i++)tie.step();
    assert.equal(tie.period,4);tie.goal(1);
    for(let i=0;i<420;i++)tie.step();
    assert.equal(tie.mode,'final');assert.equal(tie.winner,1);
  }
});
test('Family mode suppresses automatic and manual contests while checks still work',()=>{
  const m=setCupRound(new Match([0,1]),0,true);
  assert.equal(m.friendly,true);m.mode='play';m.heat=5;
  m.step({0:{fight:true}});assert.equal(m.mode,'play');
  m.hit(m.players[0],m.players[4]);
  assert.equal(m.mode,'play');assert.equal(m.totals[0].hits,1);
  const normal=new Match([0,1]);normal.mode='play';normal.step({0:{fight:true}});
  assert.equal(normal.mode,'fight');
});
test('seeded solo game with hands on the controls from opening draw to final whistle',()=>{
  let seed=39;
  const m=setCupRound(new Match([0],()=>((seed=seed*16807%2147483647)/2147483647)),0,true);
  const modes=new Set();
  for(let n=0;n<20000&&m.mode!=='final';n++){
    const p=m.players[m.slots[0]],mine=m.puck.owner===p.i;
    const target=mine?{x:21,z:0}:m.puck,dx=target.x-p.x,dz=target.z-p.z,r=Math.hypot(dx,dz)||1;
    modes.add(m.mode);
    m.step({0:{x:dx/r,z:dz/r,boost:true,shoot:mine?dx<3:r<3.5&&m.tick%9===0}});
  }
  assert.equal(m.mode,'final');assert.equal(m.winner,0);assert(m.totals[0].shots>0);
  for(const mode of ['play','drop','goal','replay'])assert(modes.has(mode));
  assert(!modes.has('fight'));
});
