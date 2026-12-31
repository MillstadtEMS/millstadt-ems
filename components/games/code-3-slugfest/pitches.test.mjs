import {test} from 'node:test'
import assert from 'node:assert/strict'
import {arsenal,pitchKeys,pitchPoint,pitches} from './pitches.js'
import {action,newGame,publicState,tick} from './sim.js'
import {controls} from './controls.js'
import {playCall} from './calls.js'
import {calls} from './booth/calls.js'
import {calls as recordings} from './crew.js'
import {createCaller} from './booth/calls.js'
import {teams} from './teams.js'
import {readFileSync} from 'node:fs'

test('nine selectable pitches with unique paths and velocities preserve reaction time and privacy',()=>{
  assert.equal(new Set(pitches).size,9)
  assert.equal(new Set(arsenal.map(row=>row[1])).size,9)
  const flight=new Set()
  let wind
  for(const [kind,key] of pitchKeys.entries()){
    const s=newGame([true,true,false,false])
    action(s,0,key)
    assert.equal(s.phase,'set')
    action(s,1,key)
    assert.equal(s.phase,'windup')
    const state=publicState(s)
    if(wind)assert.deepEqual(state,wind)
    wind=state
    for(const secret of ['speed','choice','cpu','kind'])assert.ok(!(secret in state))
    tick(s,.88)
    assert.equal(publicState(s).kind,kind)
    assert.equal(s.speed,arsenal[kind][1])
    flight.add(pitchPoint(kind,.65).join(' '))
    assert.deepEqual(pitchPoint(kind,0),[-.28,1.94,-16.02])
    const [x,y,z]=pitchPoint(kind,1)
    assert.ok(x===0&&z===0&&Math.abs(y-.82)<1e-6)
    action(s,0,'a',s.speed)
    tick(s,s.speed+.07)
    assert.equal(s.play.type,'blast')
  }
  assert.equal(flight.size,9)
  assert.equal(pitchPoint(7,.5)[0],-.14)
  assert.ok(pitchPoint(5,.65)[0]<pitchPoint(3,.65)[0])
  assert.ok(pitchPoint(7,.65)[1]>pitchPoint(4,.65)[1])
})

test('1–9, pad shoulder modifiers and stick up/down reach all nine pitches',t=>{
  const pad={index:0,axes:[0,0],buttons:Array.from({length:17},()=>({pressed:false}))}
  globalThis.window=new EventTarget()
  const old=Object.getOwnPropertyDescriptor(globalThis,'navigator')
  Object.defineProperty(globalThis,'navigator',{value:{getGamepads:()=>[pad]},configurable:true})
  t.after(()=>{delete globalThis.window;delete globalThis.navigator;if(old)Object.defineProperty(globalThis,'navigator',old)})
  const picks=[]
  const input=controls({inGame:()=>true,activate(){},pitchSeat:()=>0,send:(seat,k)=>picks.push([seat,k])})
  for(let i=1;i<=9;i++)window.dispatchEvent(Object.assign(new Event('keydown',{cancelable:true}),{code:'Digit'+i}))
  input.poll()
  for(const method of ['pad','stick']){
    for(let i=0;i<9;i++){
      const row=Math.floor(i/3)
      if(method==='pad'&&row)pad.buttons[3+row].pressed=true
      if(method==='stick')pad.axes[1]=[0,-1,1][row]
      pad.buttons[i%3].pressed=true
      input.poll()
      pad.buttons.forEach(b=>{b.pressed=false});pad.axes[1]=0;input.poll()
    }
  }
  assert.deepEqual(picks,Array.from({length:3},()=>pitchKeys.map(k=>[0,k])).flat())
  input.dispose()
})

test('baseball and derby recordings resolve every roster and every template offline',()=>{
  const names=new Set(recordings.filter(c=>c[0]==='teams').map(c=>c[2]))
  for(const team of teams)assert.ok(names.has(team.name.replace(/–/g,'-')),team.name)
  const next=createCaller()
  for(const [k,lines] of Object.entries(calls.slugfest)){
    const spoken=new Set()
    for(const i of lines.keys()){
      const {text}=next('slugfest',k,{home:teams[i%teams.length].name,away:teams[0].name,team:teams[1].name})
      assert.ok(text&&!/[{}]/.test(text),k)
      spoken.add(text)
    }
    assert.equal(spoken.size,lines.length,k)
  }
  const bundle=readFileSync(new URL('../../../public/games/code-3-slugfest/play.js',import.meta.url),'utf8')
  assert.doesNotMatch(bundle,/speechSynthesis|SpeechSynthesisUtterance/i)
  for(const file of ['crew.mp3','stands.mp3','music.mp3']){
    const recording=readFileSync(new URL(file,import.meta.url)).toString('base64')
    assert.equal(bundle.split(recording).length,2,file)
  }
})
test('special calls match completed plays, never speculate or repeat on replay',()=>{
  const state=newGame()
  const play=(data,previous=[0,0])=>playCall({...state,...data},previous)
  assert.equal(play({phase:'set',bases:7}),'loaded')
  assert.equal(play({phase:'windup',outs:2,strikes:2}),'twoOut')
  assert.equal(play({phase:'change',half:10}),'overtime')
  assert.equal(play({phase:'set',outs:2,half:9}),'late')
  for(const [kind,event] of [['wall','wall'],['dive','dive'],['pop','flyOut']]){
    assert.equal(play({phase:'result',play:{type:kind,caught:true}}),event)
    assert.equal(play({phase:'replay',play:{type:kind,caught:true}}),'')
  }
  const hr={phase:'result',play:{earned:4,from:7},score:[4,0]}
  assert.equal(play(hr),'grandSlam')
  assert.equal(play({...hr,half:9,score:[0,4]}),'walkoff')
  assert.equal(play({phase:'result',score:[1,0],play:{earned:2}}),'rbiDouble')
  assert.equal(play({phase:'result',score:[2,1],play:{earned:1}},[0,1]),'comeback')
  const derby={derby:{rounds:[{shots:Array(9)}],index:0}}
  assert.equal(play(derby),'derbyLast')
  assert.equal(play({...derby,phase:'result',play:{type:'blast',distance:150}}),'moonshot')
  assert.equal(play({...derby,phase:'result',play:{type:'gap',distance:90}}),'derbyMiss')
})
