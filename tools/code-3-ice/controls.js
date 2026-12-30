import {clamp} from './sim.js';
const codes=[
  ['KeyA','KeyD','KeyW','KeyS','Space','KeyX','KeyZ','KeyC','KeyF'],
  ['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Enter','ShiftRight','Slash','Period','Comma']
];
const actions=['shoot','pass','boost','deke','fight'];
export function readPads(){
  try{return Array.from(navigator.getGamepads?.()||[]).filter(p=>p&&p.connected!==false).slice(0,4)}catch{return []}
}
function axis(x=0){return Math.abs(x)>.21?clamp(x,-1,1):0}
const on=(p,n)=>!!(p?.buttons[n]?.pressed||p?.buttons[n]?.value>.46);
export function controller(p){
  const [x,z]=[axis(p?.axes[0])||+on(p,15)-on(p,14),axis(p?.axes[1])||+on(p,13)-on(p,12)];
  return {x,z,shoot:on(p,0),pass:on(p,1),boost:on(p,5)||on(p,7)||on(p,4),deke:on(p,2),fight:on(p,3),pause:on(p,9)};
}
export class Controls{
  keys=new Set(); touch={x:0,z:0}; taps=new Set();
  constructor(playing,pause,menuKey){
    const stick=document.querySelector('#stick'),knob=stick.querySelector('i');
    let drag=null;
    this.reset=()=>{
      this.keys.clear();this.taps.clear();this.touch={x:0,z:0};drag=null;
      knob.style.transform='';document.querySelectorAll('.pushed').forEach(e=>e.classList.remove('pushed'));
    };
    window.addEventListener('keydown',e=>{
      if(!playing()){menuKey(e);return}
      if(e.metaKey||e.ctrlKey||e.altKey)return;
      if(e.code==='Escape'||e.code==='KeyP'){e.preventDefault();if(!e.repeat)pause();return}
      if(!codes.some(row=>row.includes(e.code)))return;
      e.preventDefault();if(!e.repeat)this.taps.add(e.code);this.keys.add(e.code);
    });
    window.addEventListener('keyup',e=>this.keys.delete(e.code));
    const move=e=>{
      if(drag!==e.pointerId)return;
      const r=stick.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,z=e.clientY-r.top-r.height/2;
      const radius=r.width*.35,norm=Math.max(radius,Math.hypot(x,z));
      this.touch.x=axis(x/norm);this.touch.z=axis(z/norm);
      knob.style.transform='translate('+x*radius/norm+'px,'+z*radius/norm+'px)';
    };
    stick.onpointerdown=e=>{drag=e.pointerId;stick.setPointerCapture(drag);move(e)};
    stick.onpointermove=move;
    stick.onlostpointercapture=()=>{drag=null;this.touch.x=0;this.touch.z=0;knob.style.transform=''};
    for(const el of document.querySelectorAll('[data-key]')){
      const name=el.dataset.key;
      el.onpointerdown=e=>{e.preventDefault();el.setPointerCapture(e.pointerId);this.touch[name]=true;this.taps.add(name);el.classList.add('pushed')};
      el.onlostpointercapture=()=>{this.touch[name]=false;el.classList.remove('pushed')};
      el.oncontextmenu=e=>e.preventDefault();
    }
  }
  // Keep each hardware index in its original seat throughout a match.
  bind(count,pads){
    this.seats=Array(count).fill(null);
    pads.slice(0,count).forEach((p,i)=>this.seats[Math.max(0,count-pads.length)+i]=p.index);
  }
  sync(pads){
    this.seats=this.seats.map(id=>pads.some(p=>p.index===id)?id:null);
    for(const pad of pads){
      if(this.seats.includes(pad.index))continue;
      const empty=this.seats.lastIndexOf(null);
      if(empty>=0)this.seats[empty]=pad.index;
    }
    return this.seats.flatMap((id,i)=>i<2||id!=null?[i]:[]);
  }
  sample(count,pads,consume=true){
    const result={};
    for(let slot=0;slot<count;slot++){
      const row=codes[slot]||[],pad=controller(pads.find(p=>p.index===this.seats[slot]));
      const key=n=>!!row[n]&&(this.keys.has(row[n])||this.taps.has(row[n])||(!slot&&count===1&&n<4&&this.keys.has(codes[1][n])));
      result[slot]={x:+key(1)-key(0)||pad.x||(!slot&&this.touch.x)||0,z:+key(3)-key(2)||pad.z||(!slot&&this.touch.z)||0};
      actions.forEach((a,i)=>result[slot][a]=!!(pad[a]||key(i+4)||(!slot&&(this.touch[a]||this.taps.has(a)))));
    }
    if(consume)this.taps.clear();return result;
  }
}
