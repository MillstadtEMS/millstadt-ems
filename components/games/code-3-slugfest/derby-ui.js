import {teams} from './teams.js'
import {balls,round,standings,tied} from './derby.js'

export const choice=[0,1,2,3]
export function enterDerby(count,lan,btn,row){
  return '<div class="derbyTop">Tuffy Mueth Field　 /　 Millstadt EMS</div><h2>Home Run Derby</h2>'+
    '<p>Ten pitches each. Swing on white to clear the fence. Hit the most home runs to win. Ties go to the longest homer, then total home run distance.</p>'+
    '<div class="seats"><label>Hitters</label><div class="options">'+[1,2,3,4].map(i=>btn('batters'+i,i===1?'Solo':i+'P',count===i?'selected':'')).join('')+'</div></div>'+
    '<div class="derbyClubs">'+choice.slice(0,count).map((idx,i)=>'<label>P'+(i+1)+' · '+['Space','J','Q','B'][i]+' / Pad A<select data-derby="'+i+'">'+teams.map((team,j)=>'<option value="'+j+'" '+(idx===j?'selected':'')+'>'+team.name+'</option>').join('')+'</select></label>').join('')+'</div>'+
    (lan&&count>1?'<p>For LAN, connect each hitter before starting. Each screen uses Space or A.</p>':'')+
    row(btn('menu','Back'),lan&&count>1?btn('hostDerby','Host LAN'):'',btn('startDerby','Start derby','primary'))
}
export function derbyFinal(s,host,btn,row){
  const order=standings(s.derby),first=order[0],solo=order.length===1
  const top=solo?first.hr+' / '+balls+(first.hr===1?' home run':' home runs'):tied(first,order[1])?'Derby tied':'P'+(first.seat+1)+' wins the derby!'
  return '<div class="derbyTop">Home Run Derby　 /　 Final</div><h2>'+top+'</h2><p id="finalCall" role="status"></p>'+
    '<table><thead><tr><th>Hitter</th><th>HR</th><th>Best</th><th>Total</th></tr></thead><tbody>'+order.map(r=>'<tr><td>P'+(r.seat+1)+' · '+teams[r.team].short+'</td><td>'+r.hr+'</td><td>'+r.best+' ft</td><td>'+r.total+' ft</td></tr>').join('')+'</tbody></table>'+
    '<div class="derbyChart">'+first.shots.map((n,i)=>'<div><span>'+(n||'–')+'</span><i style="height:'+Math.max(4,n*.14)+'px"></i><small>'+(i+1)+'</small></div>').join('')+'</div>'+
    '<div class="derbyTop">P'+(first.seat+1)+'　 /　 Home runs in feet by pitch</div>'+
    row(btn('menu','Main menu'),host?btn('againDerby','Play again','primary'):'<p>Waiting for the host</p>')
}
export function derbyHUD(s,button,set,toggle,who,logos){
  const r=round(s),team=teams[r.team],i=r.seat,k=s.phase,p=s.play
  const number=Math.min(balls,r.shots.length+1)
  const hot=s.hot[0]>=3
  set('board','<div class="at" style="--kit:'+team.kits[s.config.kits[0]].shirt+'"><span>P'+(i+1)+' · '+team.short+'</span><small>HR</small><b>'+r.hr+'</b></div><div class="best"><span>Longest</span><b>'+r.best+' ft</b></div>')
  const icon=logos.get(team.logo)
  if(icon&&!document.querySelector('#board img'))document.querySelector('#board .at').prepend(icon.cloneNode())
  set('inning','Pitch '+(k==='result'||k==='replay'?r.shots.length:number)+' / '+balls)
  set('count',r.shots.map(n=>n?'●':'×').join(' ')+' '+Array(balls-r.shots.length).fill('·').join(' '))
  toggle('heat',hot);set('heat',hot?'On fire　 /　 '+s.hot[0]+' straight':'')
  let cue=team.name+'　 /　 '+who(i)+' hitting',title='',summary='',text=''
  if(k==='change'){
    title=s.derby.index?'Next hitter':'Home Run Derby'
    summary='P'+(i+1)+' · '+team.name+'　 /　 Ten pitches'
    text='Time your swing on white'
    button(i,0,'Ready')
  }else if(k==='set'){
    text=number===balls?'Last pitch':'Pitch '+number+' of '+balls
    button(i,0,'Ready')
  }else if(k==='flight'){
    const f=Math.min(1,s.t/(p.type==='blast'?2.52:1.56))
    text=Math.round(p.distance*f/.3048)+' ft　 /　 '+p.exitMph+' mph　 /　 '+p.launch+'°'
    cue='Ball in flight'
  }else if(k==='result'){
    title=s.call;summary=s.lineText
    cue=team.name+'　 /　 '+r.hr+' HR'
  }else if(k==='replay'){
    cue='Replay　 /　 '+s.call;text='Home Run Derby';button(i,0,'Skip')
  }
  return {cue,title,summary,text}
}
