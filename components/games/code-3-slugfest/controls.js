import {pitchKeys} from './pitches.js'
export const keys=[['Space','KeyS','KeyD'],['KeyJ','KeyK','KeyL'],['KeyQ','KeyW','KeyE'],['KeyB','KeyN','KeyM']]
export const labels=keys.map(list=>list.map(key=>key.replace('Key','')))
const actions=['a','b','x']
export function controls({inGame,send,pause,back,menuRoot,activate,pitchSeat=()=>-1}){
  const held=new Map(),seats=new Map()
  function focusables(){
    return [...menuRoot().querySelectorAll('button,select,input')].filter(el=>!el.disabled&&el.offsetWidth>0)
  }
  function step(dir,horizontal=false){
    const all=focusables(),f=document.activeElement
    if(horizontal&&f?.type==='range'){
      if(dir>0)f.stepUp();else f.stepDown()
      f.dispatchEvent(new Event('input',{bubbles:true}));return
    }
    if(horizontal&&f?.tagName==='SELECT'){
      f.selectedIndex=(f.selectedIndex+dir+f.options.length)%f.options.length
      f.dispatchEvent(new Event('change',{bubbles:true}));return
    }
    const i=all.indexOf(f)
    all[i===-1?0:(i+dir+all.length)%all.length]?.focus()
  }
  function down(e){
    if(e.metaKey||e.ctrlKey||e.altKey)return
    if(e.code==='Escape'){e.preventDefault();if(!e.repeat)back();return}
    if(!inGame()){
      if(['INPUT','SELECT'].includes(e.target.tagName)&&e.target.type!=='range')return
      if(['ArrowDown','ArrowUp'].includes(e.code)){
        e.preventDefault();step(e.code==='ArrowDown'?1:-1)
      }else if((e.code==='Enter'||e.code==='Space')&&!e.repeat&&e.target.tagName!=='BUTTON'){
        e.preventDefault()
        if(e.target.type==='range')step(1)
        else focusables()[0]?.click()
      }
      return
    }
    if(e.code==='KeyP'){e.preventDefault();if(!e.repeat)pause();return}
    if(/^(Digit|Numpad)[1-9]$/.test(e.code)){
      const i=pitchSeat()
      if(i>=0&&!e.repeat){e.preventDefault();activate();send(i,pitchKeys[Number(e.code.slice(-1))-1],false)}
      return
    }
    const key=e.code==='Enter'?'Space':e.code
    for(let i=0;i<4;i++){
      const ix=keys[i].indexOf(key)
      if(ix<0)continue
      e.preventDefault()
      if(!e.repeat){activate();send(i,actions[ix],false)}
      return
    }
  }
  window.addEventListener('keydown',down)
  function poll(){
    let pads=[]
    try{pads=Array.from(navigator.getGamepads?.()||[]).filter(p=>p&&p.connected!==false).slice(0,4)}catch{return}
    // A system slot can vanish while an arcade frame waits for a held
    // button to release. Never compact other players into its place.
    for(const id of seats.keys())if(!pads.some(p=>p.index===id)){
      held.delete(id);seats.delete(id)
    }
    pads.forEach(p=>{
      if(!seats.has(p.index)){
        const open=[0,1,2,3].filter(i=>![...seats.values()].includes(i))
        seats.set(p.index,open[0])
      }
      const seat=seats.get(p.index)
      const on=i=>p.buttons[i]?.pressed||p.buttons[i]?.value>.5
      const state=[on(0),on(1),on(2),on(9),on(12)||p.axes[1]<-.55,on(13)||p.axes[1]>.55,on(14)||p.axes[0]<-.55,on(15)||p.axes[0]>.55]
      const old=held.get(p.index)
      held.set(p.index,state)
      if(!old)return
      for(let i=0;i<8;i++){
        if(!state[i]||old[i])continue
        activate()
        if(inGame()){
          if(i<3){
            const row=seat===pitchSeat()?(on(4)||state[4]?1:on(5)||state[5]?2:0):0
            send(seat,pitchKeys[3*row+i],true)
          }
          else if(i===3)pause()
        }else if(i===1)back()
        else if(i===0||i===3){
          const all=focusables(),f=document.activeElement
          if(f?.type==='range')step(1)
          else if(f?.tagName==='SELECT')step(1,true)
          else (all.includes(f)?f:all[0])?.click()
        }else if(i>=4)step(i%2?1:-1,i>5)
        break
      }
    })

  }
  return {poll,clear:()=>held.clear(),dispose:()=>window.removeEventListener('keydown',down)}
}
