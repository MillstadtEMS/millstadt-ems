import {test} from 'node:test'
import assert from 'node:assert/strict'
import {match,record,readShot,readRack,opening,computerShot} from '../public/games/station-bowl/match.mjs'

test('four players retain independent cards, bonus balls and fleet choices through frame ten',()=>{
  const game=match('4')
  const pins=n=>record(game,game.rack.slice(n),n===0)
  for(let frame=1;frame<=10;frame++){
    for(let i=0;i<4;i++){
      assert.equal(game.active,i)
      assert.equal(game.players[i].card.frame,frame)
      assert.equal(game.players[i].shot.ballId,i%3)
      assert.equal(game.rack.length,10)
      if(i===0){
        const result=pins(10)
        if(frame===3)assert.equal(result.title,'Turkey!')
        if(frame===10){
          pins(10)
          assert.equal(pins(10).title,'Perfect game!')
        }
      }else if(i===1){
        pins(5)
        assert.equal(game.rack.length,5)
        assert.equal(pins(5).mark,'/')
        if(frame===10)pins(5)
      }else if(i===2){ pins(0);pins(0) }
      else {pins(7);pins(2)}
    }
  }
  assert.ok(game.done)
  assert.deepEqual(game.players.map(p=>p.card.total),[300,150,0,90])
})
test('accept only valid controls and surviving members of the existing rack',()=>{
  const game=match('lan')
  assert.deepEqual(readShot({...opening(),extra:'ignored'}),opening())
  for(const bad of [{aim:NaN},{x:1},{power:'1'},{hook:Infinity},{ballId:3}]){
    assert.equal(readShot({...opening(),...bad}),null)
  }
  const pins=game.rack,a=pins[1]
  assert.deepEqual(readRack([a],pins),[a])
  for(const bad of [[a,a],[{...a,id:11}],[{...a,z:-8}],[null],[{...a,x:1}]]){
    assert.equal(readRack(bad,pins),null)
  }
  assert.equal(readRack([pins[0]],pins.slice(1)),null)
})
test('a computer opponent aims using legal inputs even for a lone corner pin',()=>{
  const game=match('cpu')
  record(game,[],false)
  assert.equal(game.active,1)
  assert.ok(readShot(computerShot(game)))
  record(game,[game.rack.at(-1)],false)
  for(let i=0;i<50;i++)assert.ok(readShot(computerShot(game)))
  record(game,[],false)
  assert.equal(game.active,0)
})
