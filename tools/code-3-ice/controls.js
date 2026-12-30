import {clamp} from './sim.js';

const layouts=[
  [['KeyA'],['KeyD'],['KeyW'],['KeyS'],['Space'],['KeyX','KeyE'],['KeyZ','ShiftLeft'],['KeyC','KeyQ'],['KeyF']],
  [['ArrowLeft'],['ArrowRight'],['ArrowUp'],['ArrowDown'],['Enter','NumpadEnter'],['ShiftRight'],['Slash'],['Period'],['Comma']]
];
const keys=new Set(layouts.flat(2));
const actions=['shoot','pass','boost','deke','fight'];
export function readPads(){
  try{return Array.from(navigator.getGamepads?.()||[]).filter(p=>p&&p.connected!==false).slice(0,4)}catch{return []}
}

// Rescale from the dead zone to full speed. Circular limiting keeps diagonals
// at the same speed as straight skating, including on digital arcade sticks.
function stick(x=0,z=0,dead=.16){
  const r=Math.hypot(x,z);
  if(!Number.isFinite(r)||r<=dead)return {x:0,z:0};
  const gain=clamp((r-dead)/(1-dead),0,1)/r;
  return {x:x*gain,z:z*gain};
}
const on=(p,n)=>!!(p?.buttons?.[n]?.pressed||p?.buttons?.[n]?.value>.4);
const hat=n=>Math.abs(n)>.5?Math.sign(n):0;
export function controller(p){
  const axes=p?.axes||[],generic=p?.mapping!=='standard';
  const horizontal=+on(p,15)-on(p,14)||(generic?hat(axes[6]):0);
  const vertical=+on(p,13)-on(p,12)||(generic?hat(axes[7]):0);
  const move=horizontal||vertical?stick(horizontal,vertical,0):stick(axes[0],axes[1]);
  const shortStick=generic&&p?.buttons?.length===8;
  return {...move,shoot:on(p,0),pass:on(p,1)||on(p,6),boost:on(p,4)||on(p,5)||(!shortStick&&on(p,7)),
    deke:on(p,2),fight:on(p,3),pause:on(p,9)||(shortStick&&on(p,7))};
}

export class Controls{
  keys=new Set(); touch={x:0,z:0}; taps=new Set();
  seats=[]; assigned=[]; pads=[];
  pending=new Map(); held=new Map(); flicked=new Set(); keyboard=new Set();
  constructor(playing,pause,menuKey){
    const stickEl=document.querySelector('#stick'),knob=stickEl.querySelector('i');
    let drag=null;
    this.reset=()=>{
      this.keys.clear();this.taps.clear();this.touch={x:0,z:0};drag=null;
      this.pending.clear();this.held.clear();this.flicked.clear();
      // A confirm press should never shoot on the first frame after a menu.
      for(const pad of this.pads)this.ignoreHeld(pad);
      knob.style.transform='';document.querySelectorAll('.pushed').forEach(e=>e.classList.remove('pushed'));
    };
    window.addEventListener('keydown',e=>{
      if(!playing()){menuKey(e);return}
      if(e.metaKey||e.ctrlKey||e.altKey)return;
      if(e.code==='Escape'||e.code==='KeyP'){e.preventDefault();if(!e.repeat)pause();return}
      if(!keys.has(e.code))return;
      e.preventDefault();if(!e.repeat)this.taps.add(e.code);this.keys.add(e.code);
    });
    window.addEventListener('keyup',e=>this.keys.delete(e.code));
    const move=e=>{
      if(drag!==e.pointerId)return;
      const r=stickEl.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,z=e.clientY-r.top-r.height/2;
      const radius=Math.max(1,r.width*.35),norm=Math.max(radius,Math.hypot(x,z));
      Object.assign(this.touch,stick(x/radius,z/radius,.1));
      knob.style.transform='translate('+x*radius/norm+'px,'+z*radius/norm+'px)';
    };
    stickEl.onpointerdown=e=>{drag=e.pointerId;stickEl.setPointerCapture(drag);move(e)};
    stickEl.onpointermove=move;
    stickEl.onlostpointercapture=e=>{if(e.pointerId!==drag)return;drag=null;this.touch.x=0;this.touch.z=0;knob.style.transform=''};
    for(const el of document.querySelectorAll('[data-key]')){
      const name=el.dataset.key;
      el.onpointerdown=e=>{e.preventDefault();el.setPointerCapture(e.pointerId);this.touch[name]=true;this.taps.add(name);el.classList.add('pushed')};
      el.onlostpointercapture=()=>{this.touch[name]=false;el.classList.remove('pushed')};
      el.oncontextmenu=e=>e.preventDefault();
    }
  }
  ignoreHeld(pad){
    const state=controller(pad);
    this.held.set(pad.index,new Set(actions.filter(a=>state[a]&&a!=='boost')));
    if(pad.mapping==='standard'&&Math.hypot(pad.axes?.[2]||0,pad.axes?.[3]||0)>.36)this.flicked.add(pad.index);
  }
  bind(count,pads){
    this.pads=pads;
    this.pending.clear();this.held.clear();this.flicked.clear();
    this.keyboard.clear();
    this.seats=Array(count).fill(null);
    this.assigned=Array(count).fill(null);
    pads.slice(0,count).forEach((pad,i)=>this.assign(Math.max(0,count-pads.length)+i,pad));
  }
  assign(slot,pad){
    this.keyboard.delete(slot);
    this.seats[slot]=pad.index;
    this.assigned[slot]={index:pad.index,id:pad.id};
  }
  // Restore the original seat first, even when the OS changes the pad index.
  // Don't move a connected player's skater to fill a disconnected seat.
  sync(pads){
    this.pads=pads;
    for(const [slot,index] of this.seats.entries()){
      if(index===null||pads.some(p=>p.index===index&&p.id===this.assigned[slot]?.id))continue;
      this.seats[slot]=null;this.pending.delete(index);this.held.delete(index);this.flicked.delete(index);
    }
    const join=pad=>{
      const available=this.assigned.map((a,k)=>this.seats[k]===null?a:null);
      let slot=available.findIndex(a=>a&&a.index===pad.index&&a.id===pad.id);
      if(slot<0&&pad.id)slot=available.findIndex(a=>a?.id===pad.id);
      if(slot<0)slot=available.findIndex(a=>a!==null);
      if(slot<0)slot=this.seats.lastIndexOf(null);
      if(slot>=0){this.assign(slot,pad);this.ignoreHeld(pad)}
    };
    const returning=pad=>this.assigned.some(a=>a&&a.index===pad.index&&a.id===pad.id);
    pads.filter(pad=>!this.seats.includes(pad.index)).sort((a,b)=>+returning(b)-returning(a)).forEach(join);
    // A disconnected pad yields to the CPU. A keyboard or touch press
    // can reclaim that seat while its controller is being reconnected.
    for(const i of [0,1]){
      if(this.seats[i]!==null)continue;
      const pressed=layouts[i].some(row=>row.some(key=>this.keys.has(key)||this.taps.has(key)));
      if(pressed||(!i&&Object.values(this.touch).some(Boolean)))this.keyboard.add(i);
    }
    return this.seats.flatMap((id,i)=>this.seats.length===1||id!==null||!this.assigned[i]||this.keyboard.has(i)?[i]:[]);
  }
  // A render frame can be shorter than a physics step or network send window.
  // Retain quick presses and stick flicks until the consumer actually uses them.
  padInput(pad,consume,vertical){
    const input=controller(pad);
    if(!pad)return input;
    const id=pad.index,blocked=this.held.get(id);
    if(blocked)for(const key of blocked){
      if(input[key])input[key]=false;else blocked.delete(key);
    }
    const taps=this.pending.get(id)||{};
    for(const action of actions)if(input[action])taps[action]=true;
    if(pad.mapping==='standard'){
      const [,,rx=0,rz=0]=pad.axes||[];
      const r=Math.hypot(rx,rz);
      if(r<.36)this.flicked.delete(id);
      if(r>.72&&!this.flicked.has(id)){
        this.flicked.add(id);taps.shoot=true;
        const aim=vertical?rx:rz;
        taps[vertical?'x':'z']=Math.abs(aim)>.24?clamp(aim/r,-1,1):0;
      }
    }
    if(consume)this.pending.delete(id);else this.pending.set(id,taps);
    return Object.assign(input,taps);
  }
  sample(count,pads,consume=true,vertical=false){
    const result={};
    for(let slot=0;slot<count;slot++){
      const pad=this.padInput(pads.find(p=>p.index===this.seats[slot]),consume,vertical);
      const down=code=>this.keys.has(code)||this.taps.has(code);
      const key=n=>!!(layouts[slot]?.[n].some(down)||(count===1&&layouts[1][n].some(down)));
      const x=+key(1)-key(0),z=+key(3)-key(2);
      const move=x||z?stick(x,z,0):!slot&&(this.touch.x||this.touch.z)?this.touch:pad;
      // Transform locally so a portrait guest and landscape host share rink coordinates.
      result[slot]=vertical?{x:-move.z,z:move.x}:{x:move.x,z:move.z};
      actions.forEach((a,i)=>result[slot][a]=!!(pad[a]||key(i+4)||(!slot&&(this.touch[a]||this.taps.has(a)))));
    }
    if(consume)this.taps.clear();return result;
  }
}
