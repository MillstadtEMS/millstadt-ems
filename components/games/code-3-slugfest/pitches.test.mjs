import {test} from 'node:test'
import assert from 'node:assert/strict'
import {arsenal,pitchKeys,pitchPoint,pitches,pitchSeconds,pitchSpin,pitchBatOffset} from './pitches.js'
import {mound} from './field.js'
import {player} from './player.js'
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
  const flight=new Set(),locations=new Set()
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
    assert.deepEqual(pitchPoint(kind,0),pitchPoint(0,0))
    const [x,y,z]=pitchPoint(kind,1)
    assert.ok(Math.abs(x)<=.201&&z===0&&y>=.679&&y<=1)
    locations.add([x,y].join(' '))
    action(s,0,'a',s.speed)
    tick(s,s.speed+.07)
    assert.equal(s.play.type,'blast')
  }
  assert.equal(flight.size,9)
  assert.equal(locations.size,9)
})

test('the release is the animated throwing hand, with all nine locations inside barrel reach',t=>{
  const previous=globalThis.document
  globalThis.document={createElement:()=>({getContext:()=>null})}
  t.after(()=>{if(previous)globalThis.document=previous;else delete globalThis.document})
  const body=player(4),hitter=player(0)
  t.after(()=>{body.dispose();hitter.dispose()})
  hitter.position.set(-.86,.023,0)
  hitter.scale.setScalar(.8)
  const bat=hitter.children[0].skeleton.bones[14]
  body.pose('pitch',.72,1)
  const release=body.release.clone().multiplyScalar(.8).add({x:mound[0],y:.263,z:mound[1]})
  for(const i of pitches.keys()){
    assert.ok(release.distanceTo(release.clone().fromArray(pitchPoint(i,0)))<.001)
    const correction=pitchBatOffset(i)
    assert.ok(Math.abs(correction)<.2)
    hitter.pose('bat',.5,0,correction)
    hitter.updateMatrixWorld(true)
    // The bat mesh runs along its own +Y, with the taper beginning at .30.
    const hit=bat.worldToLocal(release.clone().fromArray(pitchPoint(i,1)))
    assert.ok(hit.y>=.3&&hit.y<=1.12)
    assert.ok(Math.hypot(hit.x,hit.z)<.001)
  }
})

// Recover the actual break relative to the initial aim line. Just checking
// x at mid-flight would conflate a pitcher's aim with spin-induced movement.
function measured(kind){
  const [x,y,z]=pitchPoint(kind,0)
  const first=pitchPoint(kind,.01),second=pitchPoint(kind,.02)
  const [a,b,c]=[x,y,z].map((n,i)=>4*first[i]-second[i]-3*n)
  const [dx,dy]=pitchPoint(kind,1)
  const run=(dx-x+z*a/c)/.0254
  const drop=(y-dy-z*b/c)/.0254
  const lift=4.905*pitchSeconds(kind)**2/.0254-drop
  return {run,drop,lift}
}

test('right-handed arm-side fade, glove-side break and gravity match each grip',()=>{
  const [four,curve,change,slider,slurve,sweep,two,vertical,circle]=pitches.map((_,i)=>measured(i))
  assert.ok(four.run<0&&four.run>change.run&&change.run>two.run&&two.run>circle.run)
  assert.ok(Math.abs(two.run+15)<.01&&Math.abs(circle.run+17)<.01)
  assert.ok(Math.abs(slider.run-6)<.01&&Math.abs(sweep.run-15)<.01)
  assert.ok(slider.run<curve.run&&curve.run<slurve.run&&slurve.run<sweep.run)
  assert.ok(Math.abs(vertical.run)<.001)
  assert.ok(four.drop>0&&four.drop<two.drop&&two.drop<change.drop&&change.drop<circle.drop)
  assert.ok(four.lift>two.lift&&two.lift>change.lift&&change.lift>circle.lift)
  assert.ok(vertical.drop>curve.drop&&curve.drop>slurve.drop&&slurve.drop>sweep.drop&&sweep.drop>slider.drop)
  assert.ok(vertical.lift<curve.lift&&curve.lift<slurve.lift&&slurve.lift<0)
  assert.ok(vertical.drop>60&&vertical.drop<72&&four.drop<15)
})

test('seam spin follows the break and backspin, gyro-slider and topspin use distinct axes',()=>{
  for(const i of pitches.keys()){
    const [wx,wy,wz]=pitchSpin(i)
    const rpm=Math.hypot(wx,wy,wz)*30/Math.PI
    assert.ok(rpm>1500&&rpm<3000)
    const {run,lift}=measured(i)
    assert.ok(Math.abs(wy*lift+wx*run)<.01)
    assert.ok(wy*run-wx*lift>0)
  }
  assert.ok(pitchSpin(0)[0]<0)
  assert.ok(pitchSpin(3)[2]>Math.hypot(...pitchSpin(3).slice(0,2))*2)
  assert.ok(pitchSpin(7)[0]>0&&pitchSpin(7)[1]===0&&pitchSpin(7)[2]===0)
})

test('drag, continuous break, catcher follow-through and on-fire speed retain a fair timing game',()=>{
  const ordered=[...pitches.keys()].sort((a,b)=>arsenal[b][2]-arsenal[a][2])
  for(const [n,i] of ordered.entries()){
    if(n)assert.ok(arsenal[i][1]>arsenal[ordered[n-1]][1])
    assert.ok(pitchSeconds(i,4)<pitchSeconds(i))
    assert.deepEqual(pitchPoint(i,1,4),pitchPoint(i,1))
    for(const extra of [0,4]){
      let prev=pitchPoint(i,0,extra),last
      const sign=Math.sign(pitchSpin(i)[1])
      for(let j=1;j<=106;j++){
        const next=pitchPoint(i,j/100,extra)
        const d=next.map((x,k)=>x-prev[k])
        assert.ok(d[2]>0&&next[1]>.47)
        if(last){
          assert.ok(d[2]<last[2])
          const horizontal=d[0]/d[2]-last[0]/last[2]
          assert.ok(sign?horizontal*sign>0:Math.abs(horizontal)<1e-12)
          assert.ok(d[1]/d[2]<last[1]/last[2])
        }
        if(j===1)assert.ok(Math.abs(100*d[2]/pitchSeconds(i,extra)/.44704-arsenal[i][2]-extra)<.1)
        last=d;prev=next
      }
      assert.ok(prev[2]>.85&&prev[2]<1)
      assert.deepEqual(pitchPoint(i,1.4,extra),pitchPoint(i,1.065,extra))
    }
  }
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
