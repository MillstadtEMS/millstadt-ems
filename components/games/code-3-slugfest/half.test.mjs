import test from 'node:test'
import assert from 'node:assert/strict'
import {newGame,action,tick} from './sim.js'
test('bat a full half inning with a single, a two-run homer and three strikeouts',()=>{
  const s=newGame([true,true,false,false])
  function until(p){
    for(let i=0;i<600&&s.phase!==p;i++)tick(s,.01)
    assert.equal(s.phase,p)
  }
  function pitch(off){
    until('set');action(s,1,'a');until('pitch')
    if(off!=null){while(s.t<s.speed+off)tick(s,.01);action(s,0,'a')}
    until('result')
  }
  pitch(-.13);assert.equal(s.bases,1)
  pitch(-.01);assert.equal(s.score[0],2);assert.equal(s.bases,0)
  for(let i=0;i<9;i++)pitch(i%2?-.3:null)
  assert.equal(s.outs,3);until('change');assert.equal(s.half,1);assert.equal(s.bases,0)
})
