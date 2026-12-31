import {test} from 'node:test'
import assert from 'node:assert/strict'
import {progress,award} from './progress.mjs'

const victory=(id,counters=3,bestCombo=5)=>({cpu:{id},winner:'player',counters,bestCombo})

test('only victories advance, and a rematch preserves the best rating',()=>{
  const route=progress()['fire-rookie']
  for(const winner of ['draw','cpu']){
    assert.equal(award({...victory(0),winner},route),0)
    assert.equal(route.next,0)
  }
  assert.equal(award(victory(0,2,4),route),1)
  assert.equal(award(victory(0,3,4),route),2)
  assert.equal(award(victory(0,2,5),route),2)
  assert.equal(award(victory(0),route),3)
  assert.equal(award(victory(0,0,0),route),1)
  assert.deepEqual(route,{next:1,stars:[3,0,0,0,0,0]})
})

test('title belts survive another run and stay separate by team and difficulty',()=>{
  const all=progress()
  const route=all['police-pro']
  for(let i=0;i<6;i++)award(victory(i),route)
  assert.equal(route.next,0)
  award(victory(0,1,1),route)
  assert.equal(route.next,1)
  const restored=progress(JSON.parse(JSON.stringify(all)))
  assert.deepEqual(restored,all)
  assert.ok(restored['police-pro'].stars.every(value=>value===3))
  for(const [key,other] of Object.entries(restored))if(key!=='police-pro')assert.deepEqual(other,progress()[key])
})

test('empty, old and malformed local data do not skip a bout',()=>{
  for(const bad of [null,{},[],{scores:[]},{'police-pro':{next:9,stars:['3',-3,4,3.1,'',null]}}]){
    assert.deepEqual(progress(bad),progress())
  }
  assert.equal(progress({'fire-classic':{next:3,stars:[2,0,3]}})['fire-classic'].next,0)
  assert.equal(award(victory(0),null),3)
})
