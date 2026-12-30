import test from 'node:test'
import assert from 'node:assert/strict'
import {today,route,shift,shiftShot,dispatchResult,cpuDispatch} from '../public/games/station-bowl/shift.mjs'
import {readShot} from '../public/games/station-bowl/match.mjs'

test('the Millstadt calendar switches at local midnight, including during daylight saving time',()=>{
  for(const [instant,expected] of [['2026-12-30T05:59:59Z',20261229],['2026-12-30T06:00:00Z',20261230],
    ['2026-08-01T04:59:00Z',20260731],['2026-08-01T05:00:00Z',20260801]]){
    assert.equal(today(new Date(instant)),expected)
  }
})
test('six reproducible challenges give everyone the same legal pins and a three-ball finale',()=>{
  const sets=new Set()
  for(let seed=20260001;seed<20260367;seed++){
    const calls=route(seed)
    assert.deepEqual(calls,route(seed))
    assert.equal(calls.length,6)
    assert.equal(calls.at(-1).rule,'convoy')
    assert.equal(calls.at(-1).targets.length,10)
    for(const c of calls){
      assert.ok(c.pins.length&&c.targets.length)
      assert.equal(new Set(c.pins).size,c.pins.length)
      assert.ok(c.targets.every(i=>i>=1&&i<=10&&c.pins.includes(i)))
      if(c.rule==='clean')assert.ok(c.targets.length<c.pins.length)
    }
    sets.add(JSON.stringify(calls))
  }
  assert.ok(sets.size>250)
})
test('two, three and four players alternate calls, earn streaks separately and finish only after all crews roll',()=>{
  for(const mode of ['solo','2','3','4','cpu','lan']){
    const g=shift(mode,20261230)
    const count=g.players.length
    for(let i=0;i<6;i++){
      for(let who=0;who<count;who++){
        assert.equal(g.active,who)
        assert.equal(g.call,g.calls[i])
        assert.equal(g.players[who].card.frame,i+1)
        assert.equal(g.done,false)
        const shot=cpuDispatch(g)
        assert.ok(readShot(shot))
        assert.equal(shot.convoy,i===5)
        assert.equal(shot.oil,g.call.oil)
        const remaining=who===0?g.rack.filter(p=>!g.call.targets.includes(p.id)):g.rack
        const n=g.rack.length-remaining.length
        const result=dispatchResult(g,remaining,{hook:.3})
        assert.equal(result.success,who===0)
        assert.equal(result.points,who===0?10*n+100+Math.min(3,i)*25:0)
        assert.equal(result.streak,who===0?i+1:0)
      }
    }
    assert.ok(g.done)
    assert.equal(g.seq,6*count)
    for(const p of g.players){
      assert.equal(p.rolls.length,6)
      assert.ok(p.card.done)
      assert.equal(p.card.total,p.card.frames.reduce((n,f)=>n+f.total,0))
    }
  }
})
test('the cones, hook threshold, streak reset and convoy input limits are enforced',()=>{
  const g=shift('solo',901)
  const clear=()=>dispatchResult(g,[],{hook:0})
  clear();clear()
  assert.equal(g.players[0].streak,2)
  const miss=clear()
  assert.equal(miss.success,false)
  assert.equal(miss.points,10)
  assert.equal(miss.streak,0)
  assert.equal(clear().streak,1)
  assert.equal(dispatchResult(g,[],{hook:-.249}).success,false)
  assert.deepEqual(shiftShot({x:-.49,aim:.99,convoy:false,oil:'dry'},g.call),
    {x:-.15,aim:.7,convoy:true,oil:'house'})
  assert.equal(clear().points,200)
})
