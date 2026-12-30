import {test} from 'node:test';
import assert from 'node:assert/strict';
import {controls} from '../../public/games/first-responder-pinball/controls.js';
import {Machine} from '../../public/games/first-responder-pinball/physics.js';

function setup(){
  const window=globalThis.window=new EventTarget(), pad=new EventTarget(), nudges=[], selections=[];
  let playing=true;
  globalThis.document={getElementById:id=>id==='game'?pad:{focus(){}}};
  const keys=(code,type='keydown')=>{
    const e=Object.assign(new Event(type,{cancelable:true}),{code});
    window.dispatchEvent(e);
    return e.defaultPrevented;
  };
  const buttons=Array.from({length:17},()=>({value:0,pressed:false}));
  Object.defineProperty(globalThis.navigator,'getGamepads',{configurable:true,value:()=>[{connected:true,buttons,axes:[0,0,0,0]}]});
  const input=controls({playing:()=>playing, net:{}, prefs:{}, home:()=>!playing,
    select:i=>selections.push(i),pause:()=>{playing=false},nudge:(...v)=>nudges.push(v)});
  const m=new Machine(0,()=>{});
  m.serve();
  const check=(left,right)=>{
    m.step(1/60,input.read());
    assert.deepEqual(m.flippers.map(f=>f.held),[left,right]);
  };
  check(false,false);
  return {window,keys,buttons,nudges,selections,check,input,menu:()=>{playing=false}};
}

test('left/right arrows work together and independently of Shift without nudging',()=>{
  const {keys,nudges,check}=setup();
  assert.ok(keys('ArrowLeft')); check(true,false);
  keys('ArrowRight'); check(true,true);
  keys('ShiftRight'); keys('ArrowRight','keyup'); check(true,true);
  keys('ArrowLeft','keyup'); check(false,true);
  keys('ShiftRight','keyup'); check(false,false);
  keys('ShiftLeft'); check(true,false);
  assert.deepEqual(nudges,[]);
});
test('a key released between frames flips once, reset clears held inputs',()=>{
  const {keys,check,input}=setup();
  keys('ArrowRight'); keys('ArrowRight','keyup'); check(false,true); check(false,false);
  keys('ArrowLeft'); input.reset(); check(false,false);
});
test('A/D and vertical arrows nudge, menu arrows still pick tables',()=>{
  const {keys,nudges,check,menu,selections}=setup();
  for(const k of ['KeyA','KeyD','ArrowUp','ArrowDown'])keys(k);
  check(false,false);
  menu(); keys('ArrowRight'); keys('ArrowLeft');
  assert.deepEqual(selections,[1,-1]);
  assert.deepEqual(nudges,[[-1,0],[1,0],[0,-1],[0,1]]);
});
test('L2/R2 analog threshold, simultaneous triggers, D-pad, bumpers and release',()=>{
  const {buttons,check,nudges}=setup();
  buttons[6].value=.08; check(false,false);
  buttons[6].value=.33; check(true,false);
  buttons[7].value=.8; check(true,true);
  buttons[6].value=0; check(false,true);
  buttons[7].value=0; check(false,false);
  for(const i of [6,14,4]){
    buttons[i].pressed=true; check(true,false);
    buttons[i+1].pressed=true; check(true,true);
    buttons[i].pressed=false; check(false,true);
    buttons[i+1].pressed=false; check(false,false);
  }
  assert.deepEqual(nudges,[]);
});
test('gamepad disconnect and 2,000 rapid trigger changes leave no stuck paddle',()=>{
  const {window,buttons,check,keys,nudges}=setup();
  for(let i=0;i<2000;i++){
    buttons[6].value=i%2; buttons[7].value=(i>>1)%2;
    check(!!(i%2),!!(i&2));
  }
  keys('ShiftLeft');
  window.dispatchEvent(new Event('gamepaddisconnected')); check(false,false);
  assert.deepEqual(nudges,[]);
});
