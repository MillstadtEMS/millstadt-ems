import test from 'node:test';
import assert from 'node:assert/strict';
import {controller,Controls} from './controls.js';
import {Match} from './sim.js';

const pad=(index=0,id='Player '+index)=>({
  index,id,connected:true,mapping:'standard',axes:[0,0,0,0],
  buttons:Array.from({length:16},()=>({pressed:false,value:0}))
});
function harness(t,pads,count=pads.length){
  const handlers={},knob={style:{}},node={querySelector:()=>knob};
  const document=globalThis.document,window=globalThis.window;
  globalThis.document={querySelector:()=>node,querySelectorAll:()=>[]};
  globalThis.window={addEventListener:(key,fn)=>{handlers[key]=fn}};
  t.after(()=>{globalThis.document=document;globalThis.window=window});
  let pauses=0;
  const controls=new Controls(()=>true,()=>pauses++,()=>{});
  controls.bind(count,pads);
  const key=(code,down=true,repeat=false)=>handlers[down?'keydown':'keyup']({code,repeat,preventDefault(){}});
  const sample=(consume=true)=>controls.sample(count,pads,consume);
  return {controls,key,sample,pauses:()=>pauses};
}
function live(slots=[0]){
  const m=new Match(slots,()=>.6);
  for(let i=0;i<103;i++)m.step();
  assert.equal(m.mode,'play');
  return m;
}

test('Radial dead zone, full diagonal speed, digital override and generic arcade stick',()=>{
  const p=pad();
  p.axes=[.11,-.11];
  assert.equal(controller(p).x,0);
  p.axes=[.18,0];assert(controller(p).x>0&&controller(p).x<.05);
  p.axes=[1,1];
  assert(Math.abs(Math.hypot(controller(p).x,controller(p).z)-1)<1e-9);
  p.buttons[14].pressed=true;
  assert.equal(controller(p).x,-1);assert.equal(controller(p).z,0);
  p.mapping='';p.buttons.length=8;p.axes=[0,0,1,1,0,0,0,-1];
  p.buttons[7].pressed=true;
  assert.equal(controller(p).z,-1);assert(controller(p).pause);
  assert(!controller(p).boost);assert(!controller(p).shoot);
  p.buttons[4].pressed=true;assert(controller(p).boost);
});

test('Tap buffering, menu confirm suppression, pause and solo keyboard aliases',t=>{
  const p=pad(),{controls,key,sample,pauses}=harness(t,[p]);
  p.buttons[0].pressed=true;controls.reset();assert(!sample()[0].shoot);
  p.buttons[0].pressed=false;sample();
  p.buttons[0].pressed=true;sample(false);p.buttons[0].pressed=false;
  assert(sample()[0].shoot);assert(!sample()[0].shoot);
  p.buttons[9].pressed=true;assert(controller(p).pause);
  key('Escape');key('Escape',true,true);assert.equal(pauses(),1);
  for(const [code,keyName] of [['ShiftLeft','boost'],['Enter','shoot'],['KeyQ','deke'],['KeyE','pass'],['ShiftRight','pass']]){
    key(code);key(code,false);assert(sample()[0][keyName]);assert(!sample()[0][keyName]);
  }
  key('ArrowRight');assert.equal(sample()[0].x,1);controls.reset();assert.equal(sample()[0].x,0);
});

test('Dropped controller leaves the other seats intact, then returns to the same team',t=>{
  const pads=[pad(1),pad(3),pad(5),pad(7)];
  const {controls,sample,key}=harness(t,pads);
  const m=live([0,1,2,3]);
  pads[2].axes[0]=1;
  const missing=pads.splice(1,1)[0];
  m.setSlots(controls.sync(pads));
  assert.deepEqual(m.slots,{0:0,2:1,3:5});assert.equal(sample()[2].x,1);
  key('ArrowUp');m.setSlots(controls.sync(pads));assert.equal(sample()[1].z,-1);
  key('ArrowUp',false);
  missing.index=9;missing.axes[0]=-1;missing.buttons[1].pressed=true;
  pads.push(missing);m.setSlots(controls.sync(pads));
  assert.deepEqual(controls.seats,[1,9,5,7]);assert.equal(m.slot(4),'1');
  const state=sample();assert.equal(state[1].x,-1);assert(!state[1].pass);assert.equal(state[2].x,1);
});

test('A flick buffered between frames fires a single aimed one-timer after an LT pass',t=>{
  const p=pad(),{sample}=harness(t,[p]);
  const m=live();
  Object.assign(m.players[0],{x:8,z:1});Object.assign(m.players[1],{x:8,z:-6});
  m.take(m.players[0]);
  p.buttons[6].value=.8;p.axes[1]=-1;
  m.step(sample());assert.equal(m.slots[0],1);assert.equal(m.puck.pass,1);
  p.buttons[6].value=0;p.axes=[0,0,.05,-.95];
  sample(false);p.axes=[0,0,0,0];
  m.step(sample());assert(m.players[1].buffer>0);
  for(let i=0;i<16&&!m.totals[0].shots;i++)m.step(sample());
  assert.equal(m.totals[0].passes,1);assert.equal(m.totals[0].shots,1);
  assert(m.cues.some(c=>c.type==='one'));
  assert(m.puck.z+(24-m.puck.x)*m.puck.vz/m.puck.vx<-1.6);
  p.axes[2]=1;assert(sample()[0].shoot);assert(!sample()[0].shoot);
  p.axes[2]=.6;sample();p.axes[2]=1;assert(!sample()[0].shoot);
  p.axes[2]=0;sample();p.axes[2]=1;assert(sample()[0].shoot);
});

test('Turbo builds quickly, reversals brake immediately, and X initiates a deke',t=>{
  const p=pad(),{sample}=harness(t,[p]);
  const m=live([0,1,2,3]),skater=m.players[0];
  skater.x=-12;skater.z=5;p.axes[0]=1;p.buttons[7].value=.85;
  for(let i=0;i<7;i++)m.step(sample());
  assert(skater.vx>14);assert(skater.energy<1);
  p.axes[0]=-1;
  for(let i=0;i<3;i++)m.step(sample());
  assert(skater.vx<0);
  p.buttons[2].pressed=true;m.step(sample());
  assert(skater.dodge>0);assert(skater.vz<0);
});

test('A checks the nearby puck carrier, then B switches without taking another player',t=>{
  const p=pad(),{sample}=harness(t,[p]);
  const m=live([0,1,2,3]),skater=m.players[0],opponent=m.players[4];
  Object.assign(skater,{x:-3.2,z:-1});Object.assign(opponent,{x:0,z:0});
  m.take(opponent);
  p.buttons[0].pressed=true;m.step(sample());p.buttons[0].pressed=false;
  for(let i=0;i<8&&!opponent.down;i++)m.step(sample());
  assert(opponent.down>0);assert.equal(m.totals[0].hits,1);
  assert.notEqual(m.puck.owner,opponent.i);
  p.buttons[1].pressed=true;m.step(sample());
  assert.equal(m.slots[0],2);assert.equal(m.slots[2],1);
  assert.equal(new Set(Object.values(m.slots)).size,4);
});

test('Portrait skaters, flick aim and keyboards map to the host rink independently',t=>{
  const p=pad(),{controls,key}=harness(t,[p]);
  p.axes=[0,-1,0,0];
  const portrait=()=>controls.sample(1,[p],true,true)[0];
  const up=portrait();
  assert.equal(up.x,1);assert.equal(up.z,0);
  p.axes=[0,0,-1,0];
  const left=portrait();
  assert.equal(left.shoot,true);assert.equal(left.z,-1);
  p.axes=[0,0,0,0];
  key('ArrowRight');
  assert.equal(portrait().z,1);
  assert.equal(controls.sample(1,[p])[0].x,1);
});
