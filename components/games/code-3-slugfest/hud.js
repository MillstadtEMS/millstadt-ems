import {arsenal,pitchKeys} from './pitches.js'
import {position as glove,strong} from './defense.js'
import {derbyHUD} from './derby-ui.js'
import {inning,batting,roles,pitches,flightTime} from './sim.js'
import {teams} from './teams.js'
import {labels} from './controls.js'
const el=id=>document.getElementById(id)
const cache=new Map()
function set(id,text){
  if(cache.get(id)!==text){el(id).innerHTML=text;cache.set(id,text);return true}
  return false
}
function toggle(id,show){if(el(id).hidden===show)el(id).hidden=!show}
export function scoreboard(s,localSeat,usingPad,logos,caption=''){
  const {bat,pitch,field,run}=roles(s),p=s.play,a=batting(s),d=1-a
  const clubs=s.config.teams.map(i=>teams[i])
  const me=i=>s.humans[i]&&(localSeat==null||i===localSeat)
  const who=i=>!s.humans[i]?'CPU':localSeat===i?'You':'P'+(i+1)
  let buttons='',text='',big='',summary='',position=null,middle=78,radius=15
  function button(i,k,title){
    if(!me(i))return
    const pitching=i===pitch&&s.phase==='set'
    const key=pitching?(usingPad?['','LB+','RB+'][Math.floor(k/3)]+'ABX'[k%3]:k+1):usingPad?'ABX'[k]:labels[localSeat==null?i:0][k]
    buttons+='<button data-seat="'+i+'" data-key="'+pitchKeys[k]+'"><kbd>'+key+'</kbd>'+title+'</button>'
  }
  // Use the same decoded crest as the uniform, only when a row changes.
  const derby=s.derby
  el('game').classList.toggle('derby',!!derby)
  set('idplate',derby?'Home Run Derby':'Tuffy Mueth Field')
  if(!derby){
    const marks=clubs.map(club=>logos.get(club.logo))
    const changed=set('board',clubs.map((club,i)=>'<div data-emblem="'+(marks[i]?club.id:'')+'" class="'+(i===a?'at':'')+'" style="--kit:'+club.kits[s.config.kits[i]].shirt+'"><span>'+club.short+'</span><small>'+(i===a?'Bat':'')+'</small><b>'+s.score[i]+'</b></div>').join(''))
    if(changed)marks.forEach((mark,i)=>{
      if(!mark)return
      const icon=mark.cloneNode()
      icon.alt=''
      el('board').children[i].prepend(icon)
    })
    set('inning',(a?'▼ B':'▲ T')+inning(s));set('count',s.strikes+' S　'+s.outs+' OUT')
    for(let i=0;i<3;i++)el('bases').children[i].classList.toggle('occupied',!!(s.bases&(4>>i)))
    const fire=[s.hot[a]>=3?'Bats on fire':'',s.heatK[d]>=3?'Arm on fire':''].filter(Boolean).join(' · ')
    toggle('heat',!!fire);set('heat',fire)
  }
  const phase=s.phase
  el('deck').classList.toggle('pitching',phase==='set'&&me(pitch))
  let cue=clubs[a].name+'  ·  '+who(bat)+' at bat'
  if(derby){
    const hud=derbyHUD(s,button,set,toggle,who,logos)
    cue=hud.cue;big=hud.title;text=hud.text;summary=hud.summary
  }
  if(phase==='set'&&!derby){
    if(s.humans[pitch]){
      text=who(pitch)+' pitching · Choose to throw'+(usingPad?'':' · 1–9')
      pitches.forEach((label,k)=>button(pitch,k,label))
      if(!me(pitch))text='Waiting for P'+(pitch+1)+' to pitch'
    }else{text='CPU pitching · Watch for the release';button(bat,0,'Ready')}
  }else if(phase==='windup'||phase==='pitch'){
    if(phase==='pitch')cue=pitches[s.kind]+'　 /　 '+(arsenal[s.kind][2]+(s.heatK[d]>=3?4:0))+' mph'
    const swing=s.swing!=null
    text=swing?'Swing locked':who(bat)+' batting · Swing on white'
    position=phase==='windup'?0:Math.min(99,(swing?s.swing:s.t)/s.speed*78)
    radius=phase==='windup'?14:11.93/s.speed*(s.hot[a]>=3?1.38:1)/(s.heatK[d]>=3?1.17:1)
    if(derby&&phase==='pitch')radius=78*.184/s.speed
    button(bat,0,'Swing')
  }else if(!derby&&phase==='flight'){
    const plan=p.defense
    const ability=p.type==='wall'?'Climb':p.type==='dive'?'Dive':p.type==='ground'?(plan.turn?'Turn two':plan.bag===2?'Force':'Throw'):''
    const fielder=glove[plan.lead]
    const frac=s.t/flightTime(p.type)
    text=ability?(who(field)+' '+fielder+' · '+ability+' in gold'):p.type==='blast'?'Deep drive!':p.type==='pop'?'High fly ball':'Into the gap'
    if(ability){
      position=100*(p.attempt??frac);middle=80;radius=16
      button(field,0,p.attempt==null?ability:p.attempt>=.64&&p.attempt<=.96?'On time':'Missed')
    }
    if(p.n<4&&p.type!=='pop')button(run,1,p.turbo?'Boosted':'Turbo')
    cue=clubs[d].name+'  ·  '+fielder+' fielding'
  }else if(!derby&&phase==='run'){
    const r=p.race,{bag,cover,thrower,cut}=p.defense,ground=p.type==='ground'
    const last=r.pivot?1:bag
    const play=[thrower,cut??cover[bag]]
    if(r.relay!=null)play.push(cover[last])
    const route=play.map(i=>glove[i]).join(' → ')
    const base=['','first','second','third'][last]
    const throwing=!ground&&s.t<.92
    const outcome=r.pivot?'Turn two':(p.turbo&&!ground?'Tag at ':'Throw to ')+base
    text=route+' · '+outcome
    if(throwing){
      text=who(field)+' '+glove[thrower]+' · Throw in gold'
      middle=51.5;radius=21.5;position=100*(p.throwAt??s.t)
      button(field,1,p.throwAt==null?'Throw':strong(p)?'On time':'Missed')
    }
    if(s.t<(ground?.32:.84)&&!p.turbo)button(run,1,'Turbo')
    cue=p.turbo?(ground?'Turbo · Beat the throw':'Turbo · Extra base'):s.t<r.release?'Race to the bag':route
  }else if(!derby&&phase==='result'){
    big=s.call;summary=caption||s.lineText;cue=''
    if(s.strikes)text=s.lineText
  }else if(!derby&&phase==='replay'){
    cue='Slow motion   /   '+s.call
    text='Instant replay'
    button(localSeat??0,0,'Skip')
  }else if(!derby&&phase==='change'){
    big=(a?'Bottom ':'Top ')+inning(s);summary=clubs[a].name+' at bat'+(inning(s)>5?' · Extra innings':'')
    if(s.half===0){big='Tuffy Mueth Field';summary='Millstadt, Illinois · '+clubs[0].name+' at '+clubs[1].name}
    text=s.half===0?'First pitch':'Side retired';button(localSeat??0,0,'Continue')
  }
  if(caption){
    if(phase==='change'&&!derby)summary=caption
    if(['set','flight','windup'].includes(phase)||derby&&['result','change'].includes(phase))cue=caption
  }
  toggle('meter',position!=null)
  if(position!=null){
    const zone=el('zone')
    zone.style.left=(middle-radius)+'%';zone.style.width=radius*2+'%'
    el('pin').style.left=position+'%'
  }
  toggle('cue',!!cue);set('cue',cue)
  toggle('message',!!big);set('message',big?'<b>'+big+'</b><span>'+summary+'</span>':'')
  toggle('deck',!!text);set('prompt',text);set('actions',buttons)
}
