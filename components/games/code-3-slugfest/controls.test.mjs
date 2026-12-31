import test from 'node:test'
import assert from 'node:assert/strict'
import {controls,keys} from './controls.js'

test('four keyboard sets, raw arcade devices, pause and controller replacement retain ownership',t=>{
  const pads=Array.from({length:4},(_,index)=>({index,mapping:index===1?'':'standard',axes:[0,0],buttons:[{pressed:false}]}))
  const prev=Object.getOwnPropertyDescriptor(globalThis,'navigator')
  globalThis.window=new EventTarget()
  Object.defineProperty(globalThis,'navigator',{configurable:true,value:{getGamepads:()=>pads}})
  t.after(()=>{delete globalThis.window;delete globalThis.navigator;if(prev)Object.defineProperty(globalThis,'navigator',prev)})
  const calls=[]
  const reader=controls({send:(id,key)=>calls.push([id,key]),activate(){},inGame:()=>true})
  keys.forEach((list,id)=>list.forEach((code,i)=>{
    window.dispatchEvent(Object.assign(new Event('keydown'),{code}))
    assert.deepEqual(calls.pop(),[id,'abx'[i]])
  }))
  reader.poll()
  pads[0]=null
  pads[1].buttons[0].pressed=true
  reader.poll();reader.poll()
  assert.deepEqual(calls,[[1,'a']])
  reader.clear();reader.poll()
  assert.equal(calls.length,1)
  pads[0]={index:7,buttons:[{pressed:false}],axes:[]}
  reader.poll()
  pads[0].buttons[0].pressed=true
  pads[3].buttons[0].pressed=true
  reader.poll()
  assert.deepEqual(calls.slice(1),[[0,'a'],[3,'a']])
  reader.dispose()
})

test('D-pad and sticks adjust the sound mix, A moves on and B returns',t=>{
  const pad={index:0,axes:[0,0],buttons: Array.from({length:16},()=>({pressed:false}))}
  const prev=Object.getOwnPropertyDescriptor(globalThis,'navigator')
  globalThis.window=new EventTarget()
  const slider=Object.assign(new EventTarget(),{
    type:'range',offsetWidth:180,tagName:'INPUT',value:40,
    stepUp(){this.value+=5},stepDown(){this.value-=5}
  })
  const done={tagName:'BUTTON',offsetWidth:90,focus(){document.activeElement=this}}
  globalThis.document={activeElement:slider}
  Object.defineProperty(globalThis,'navigator',{configurable:true,value:{getGamepads:()=>[pad]}})
  t.after(()=>{
    delete globalThis.window
    delete globalThis.document
    if(prev)Object.defineProperty(globalThis,'navigator',prev)
    else delete globalThis.navigator
  })
  let returns=0
  const changes=[]
  slider.addEventListener('input',()=>changes.push(slider.value))
  const reader=controls({activate(){},inGame:()=>false,back:()=>returns++,menuRoot:()=>({querySelectorAll:()=>[slider,done]})})
  reader.poll()
  pad.axes[0]=1
  reader.poll()
  reader.poll()
  pad.axes[0]=0
  reader.poll()
  pad.buttons[14].pressed=true
  reader.poll()
  assert.deepEqual(changes,[45,40])
  pad.buttons[14].pressed=false
  pad.buttons[0].pressed=true
  reader.poll()
  assert.equal(document.activeElement,done)
  pad.buttons[1].pressed=true
  reader.poll()
  assert.equal(returns,1)
  reader.dispose()
})
