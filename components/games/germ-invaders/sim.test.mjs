import test from 'node:test'
import assert from 'node:assert/strict'
import { WIDTH, PLAYER_Y, start, advance, tick, hit, collect } from './sim.mjs'
import { question } from './rounds.mjs'

const idle = [{move:0, fire:false}, {move:0, fire:false}]
function step(g, frames=1, inputs=idle) {
  for (let f=0; f<frames; f++) tick(g, 1/60, inputs, () => 0)
}
const drop = (x, y=PLAYER_Y) => ({x, y, kind:0})

test('two ambulances steer independently, stay in bounds and fire at a limited rate', () => {
  const g=start(2)
  const controls=[{move:-1,fire:true}, {move:1,fire:true}]
  g.players[1].tool=2
  step(g, 1, controls)
  assert.deepEqual(g.shots.map(b => b.kind), [0,2])
  assert.ok(g.shots.every((b,i) => b.x===g.players[i].x && b.y<PLAYER_Y))
  const y=g.shots[0].y
  g.players[0].tool=1
  step(g, 10, controls)
  assert.equal(g.shots.length,2)
  assert.ok(g.shots[0].y<y)
  step(g, 4, controls)
  assert.deepEqual(g.shots.map(b => b.kind), [0,2,1,2])
  step(g, 60, controls)
  assert.deepEqual(g.players.map(p => p.x), [21,WIDTH-21])
})

test('all nine tool pairings use one match or three misses, with matching bonus', () => {
  for (let kind=0; kind<3; kind++) for (let tool=0; tool<3; tool++) {
    const g=start(), target=g.enemies.find(e => e.kind===kind)
    const required=kind===tool ? 1 : 3
    for (let n=1; n<=required; n++) {
      assert.ok(g.enemies.includes(target))
      assert.equal(g.score,0)
      hit(g,target,tool)
      assert.equal(g.events.at(-1).type, n===required ? 'pop' : 'bump')
    }
    assert.ok(!g.enemies.includes(target))
    assert.equal(g.score, required===1 ? 100 : 50)
    assert.equal(g.cleared,1)
  }
})

test('formation descends together at a boundary, speeds up and ends play at town', () => {
  const g=start(), faster=start(1,2)
  step(g); step(faster)
  assert.ok(faster.enemies[0].x>g.enemies[0].x)
  const before=g.enemies.map(e => e.y)
  for (let n=0; n<300 && g.direction===1; n++) step(g)
  assert.equal(g.direction,-1)
  assert.deepEqual(g.enemies.map(e => e.y), before.map(y => y+12))
  const x=g.enemies[0].x
  step(g)
  assert.ok(g.enemies[0].x<x)
  // Isolate the bottom loss from running out of lives.
  g.nextDrop=Infinity
  g.drops=[]
  step(g,60*90)
  assert.equal(g.result,'lost')
  assert.equal(g.lives,3)
  assert.ok(g.enemies.some(e => e.y>=PLAYER_Y-21))
  const frozen=structuredClone(g)
  step(g,30,[{move:1,fire:true}])
  assert.deepEqual(g,frozen)
})

test('the golden stethoscope flies by, leaves, reappears and pays only once', () => {
  const g=start()
  g.nextDrop=Infinity
  step(g,250)
  const x=g.scope.x
  step(g,60)
  assert.ok(g.scope.x>x && g.scope.y<g.enemies[0].y)
  step(g,300)
  assert.equal(g.scope,null)
  assert.equal(g.score,0)
  step(g,460)
  assert.ok(g.scope)
  const shot={x:g.scope.x, y:g.scope.y+4, kind:0}
  g.shots.push({...shot}, {...shot})
  step(g)
  assert.equal(g.scope,null)
  assert.equal(g.score,500)
  assert.equal(g.events.filter(e => e.type==='bonus').length,1)
})

test('cones and barricades absorb separate hits, then let drops pass through', () => {
  const g=start()
  for (const shield of g.shields.slice(0,2)) {
    assert.equal(shield.hp, shield.kind ? 5 : 3)
    for (let hp=shield.max; hp>0; hp--) {
      g.drops.push(drop(shield.x,shield.y))
      step(g)
      assert.equal(shield.hp,hp-1)
      assert.equal(g.drops.length,0)
    }
    g.players[0].x=shield.x
    g.drops.push(drop(shield.x,shield.y))
    step(g,35)
    assert.equal(g.lives,2)
    g.protection=0
    g.lives=3
  }
})

test('both players share a short grace period and their last life', () => {
  const g=start(2)
  g.nextDrop=Infinity
  const [a,b]=g.players
  g.drops.push(drop(a.x),drop(b.x))
  step(g)
  assert.equal(g.lives,2)
  assert.ok(g.protection>0)
  g.drops.push(drop(a.x))
  step(g)
  assert.equal(g.lives,2)
  step(g,121)
  g.drops.push(drop(b.x))
  step(g)
  assert.equal(g.lives,1)
  step(g,121)
  g.drops.push(drop(a.x),drop(b.x))
  step(g)
  assert.equal(g.lives,0)
  assert.equal(g.result,'lost')
})

test('all three power-ups drop in play and the second player can catch one', () => {
  const g=start(2)
  for (const e of g.enemies.slice(0,15)) hit(g,e,e.kind)
  assert.deepEqual(g.pickups.map(p => p.kind), [0,1,2])
  Object.assign(g.pickups[0],{x:g.players[1].x,y:PLAYER_Y})
  step(g)
  assert.equal(g.freeze,5)
  assert.equal(g.pickups.length,2)
  assert.equal(g.events.at(-1).type,'power')
})

test('siren freezes the formation and hazards while ambulances still move and shoot', () => {
  const g=start()
  const x=g.players[0].x
  g.drops.push(drop(x,150))
  collect(g,0,x)
  step(g,5,[{move:1,fire:true}])
  assert.ok(g.players[0].x>x && g.shots.length)
  step(g,290)
  assert.equal(g.waveTime,0)
  assert.equal(g.drops[0].y,150)
  step(g,10)
  assert.equal(g.freeze,0)
  assert.ok(g.waveTime>0 && g.drops[0].y>150)
})

test('the fire truck clears its column of enemies and falling hazards, then expires', () => {
  const g=start(), x=g.players[0].x
  const outside=g.enemies.filter(e => e.x!==x)
  g.drops.push(drop(x,130),drop(x+60,130))
  collect(g,1,x)
  step(g)
  assert.deepEqual(g.enemies,outside)
  assert.equal(g.score,300)
  assert.deepEqual(g.drops.map(b => b.x),[x+60])
  step(g,80)
  assert.equal(g.spray,null)
})

test('police escort protects both players temporarily', () => {
  const g=start(2)
  g.nextDrop=Infinity
  collect(g,2,g.players[0].x)
  step(g,470)
  g.drops.push(...g.players.map(p => drop(p.x)))
  step(g)
  assert.equal(g.lives,3)
  assert.equal(g.protection,0)
  step(g,15)
  assert.equal(g.escort,0)
  g.drops.push(drop(g.players[1].x))
  step(g)
  assert.equal(g.lives,2)
})

test('bosses rotate every fifth level, launch three drops and take repeated hits', () => {
  const visits=[]
  for (let level=1; level<=20; level++) {
    const g=start(1,level), leaders=g.enemies.filter(e => e.boss)
    assert.equal(leaders.length,level%5===0 ? 1 : 0)
    if (!leaders.length) continue
    const boss=leaders[0]
    visits.push(boss.boss)
    g.nextDrop=0
    step(g)
    assert.equal(g.drops.length,3)
    assert.equal(new Set(g.drops.map(b => b.x)).size,3)
    hit(g,boss,(boss.kind+1)%3)
    assert.equal(boss.hits,1)
    hit(g,boss,boss.kind)
    assert.equal(boss.hits,4)
    assert.ok(g.enemies.includes(boss))
    const matches=Math.ceil((boss.max-boss.hits)/3)
    for (let n=0; n<matches; n++) hit(g,boss,boss.kind)
    assert.equal(g.score,1000)
    assert.ok(!g.enemies.includes(boss))
    assert.equal(g.cleared,0)
  }
  assert.deepEqual(visits,['King Sneeze','Queen Fever','Captain Cinder','King Sneeze'])
})

test('advancing carries team, tools and score, awards only correct answers and resets hazards', () => {
  const g=start(2,4)
  g.players[1].tool=2
  for (const e of [...g.enemies]) hit(g,e,e.kind)
  collect(g,2,100)
  g.drops.push(drop(100))
  step(g)
  assert.equal(g.result,'clear')
  for (const correct of [true,false]) {
    const next=advance(g,correct)
    assert.equal(next.level,5)
    assert.equal(next.score,g.score)
    assert.equal(next.lives,g.lives+Number(correct))
    assert.deepEqual(next.players.map(p => p.tool),[0,2])
    assert.equal(next.escort,0)
    assert.equal(next.pickups.length+next.shots.length+next.drops.length,0)
    assert.equal(next.result,null)
  }
})

// A simple player checks the screen five times per second. Estimate a lead
// from the level and steer toward a nearby low target. In co-op, favor
// different sides of the road. The only changes a player makes are controls.
function steer(g,p,i) {
  const speed=g.freeze ? 0 : g.direction*(37+Math.min(51,2.7*(g.level-1)))
  const nearest=g.enemies.map(e => {
    const x=e.x+speed*(PLAYER_Y-e.y-24)/252
    const side=g.players.length===1 ? 0 : (i ? WIDTH-e.x : e.x)*.32
    return {x, tool:e.kind, cost:Math.abs(x-p.x)+(PLAYER_Y-e.y)*.76+side}
  }).sort((a,b) => a.cost-b.cost)[0]
  p.tool=nearest.tool
  return {move:Math.sign(nearest.x-p.x), fire:true}
}

for (const [count,hz] of [[1,60],[2,120]]) {
  test('clear levels 1–40 through regular controls at '+hz+' Hz with '+count+' player(s)', () => {
    let g=start(count), seed=42
    const random=() => ((seed=(seed*1664525+1013904223)>>>0)/4294967296)
    for (let level=1; level<=40; level++) {
      const oldScore=g.score
      let controls
      for (let frame=0; frame<90*hz && !g.result; frame++) {
        if (frame%(hz/5)===0) controls=g.players.map((p,i) => steer(g,p,i))
        tick(g,1/hz,controls,random)
        g.events.length=0
      }
      assert.equal(g.level,level)
      assert.equal(g.result,'clear','level '+level)
      assert.ok(g.lives>0 && g.enemies.length===0 && g.score>oldScore)
      const q=question(level)
      assert.equal(new Set(q.choices).size,3)
      const selected=q.choices.indexOf(q.answer)
      assert.ok(selected>=0)
      assert.equal(selected,q.correct)
      g=advance(g,selected===q.correct)
    }
  })
}
