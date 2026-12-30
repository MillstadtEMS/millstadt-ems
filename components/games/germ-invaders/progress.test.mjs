import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {start,hit,tick,advance} from './sim.mjs'
import {question,qualifies,sanitize} from './rounds.mjs'
import {chapters,wave} from './waves.mjs'
const idle=[{move:0,fire:false}]
const match=(g,e=g.enemies[0])=>hit(g,e,e.kind)
test('quick matches activate a temporary spread. It cannot refill itself',()=>{
  const g=start()
  match(g);match(g)
  assert.equal(g.streak,2)
  match(g)
  assert.equal(g.turbo,4.5)
  assert.equal(g.score,400)
  tick(g,1/60,[{move:0,fire:true}])
  assert.deepEqual(g.shots.map(s=>s.vx),[-48,0,48])
  const remaining=g.turbo
  match(g);match(g);match(g)
  assert.equal(g.turbo,remaining)
  for(let i=0;i<280;i++)tick(g,1/60,idle)
  assert.equal(g.turbo,0)
  assert.equal(g.streak,0)
  assert.equal(g.comboTime<=0,true)
})
test('every chapter ends with a boss and a faster second phase, then cycles',()=>{
  const found=new Set()
  for(let n=1;n<=40;n++){
    const g=start(2,n),chief=g.enemies.find(e=>e.boss)
    assert.equal(Boolean(chief),n%5===0)
    assert.equal(g.theme,Math.floor((n-1)/5))
    const positions=new Set(g.enemies.map(e=>e.x+'/'+e.y))
    assert.equal(positions.size,g.enemies.length)
    found.add(g.theme+'-'+wave(n).pattern)
    if(!chief)continue
    assert.equal(chief.boss,chapters[g.theme][5])
    while(chief.hits<chief.max/2)match(g,chief)
    assert.equal(chief.enraged,true)
    assert.equal(g.events.filter(e=>e.type==='rush').length,1)
  }
  assert.equal(found.size,40)
  assert.equal(advance(start(1,40),true).level,41)
  assert.equal(wave(41).theme,0)
})
test('every question has one distinct key, including US emergency help',()=>{
  assert.equal(question(1).answer,'911')
  for(let n=1;n<120;n++){
    const q=question(n)
    assert.equal(new Set(q.choices).size,3)
    assert.equal(q.choices[q.correct],q.answer)
  }
})
test('device records allow only three uppercase initials and a positive score',()=>{
  const input=['EMS','M','EMSA','ems','!!!','A2B','<x>','A A'].map(name=>({name,score:300,extra:'no'}))
  assert.deepEqual(sanitize([...input,null,{name:'EMS',score:-1},{name:'EMS',score:'56'}]),[{name:'EMS',score:300}])
  const top=sanitize([4,1,3,8,5,2].map(score=>({name:'AAA',score})))
  assert.deepEqual(top.map(e=>e.score),[8,5,4,3,2])
  assert.equal(qualifies(top,1),false)
  assert.equal(qualifies(top,3),true)
})
test('game shares both department originals and does not contact any services',()=>{
  const dir=new URL('../../../public/games/germ-invaders/',import.meta.url)
  const file=p=>readFileSync(new URL(p,dir))
  assert.ok(file('medic-3935.webp').equals(file('../../images/millstadt-ems/medic-3935.webp')))
  assert.ok(file('crest.png').equals(file('../kart-rush/assets/brand.png')))
  const game=['play.js','style.css','index.html'].map(name=>file(name).toString()).join('\n')
  assert.doesNotMatch(game,/\b(?:fetch|WebSocket|XMLHttpRequest|sendBeacon|RTCPeerConnection|sessionStorage|indexedDB|serviceWorker)\b|document\.cookie|\/api\/|https?:\/\//i)
  assert.equal(game.match(/localStorage\./g)?.length,2)
})
