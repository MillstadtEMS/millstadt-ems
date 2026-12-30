import {createBooth} from './booth/mixer.js'
import {balls,round,standings,tied,distanceFeet} from './derby.js'
import {teams} from './teams.js'

// Interpret only the public simulation, after it changes phase. Never call a
// pitch type or a possible outcome before the fielders have had their chance.
export function playCall(s, previous) {
  const p=s.play, a=s.half%2, d=1-a
  if(s.derby){
    if(s.phase==='end'){
      const [top,next]=standings(s.derby)
      return !next||tied(top,next)?'derbyEnd':'win'
    }
    if(s.phase==='set'&&round(s).shots.length===balls-1)return 'derbyLast'
    if(s.phase==='flight'&&p.distance>90)return 'drive'
    if(s.phase!=='result')return ''
    if(!p)return s.swing==null?'':'miss'
    if(p.type!=='blast')return 'derbyMiss'
    if(s.hot[0]===3)return 'batFire'
    return distanceFeet(p.distance)>450?'moonshot':'homer'
  }
  if(s.phase==='end') return 'win'
  if(s.phase==='change' && s.half>=10 && !a) return 'overtime'
  if(s.phase==='set' && !s.strikes){
    if(s.bases===7) return 'loaded'
    if(s.half>=9 && a && s.outs===2) return 'late'
  }
  if(s.phase==='windup' && s.outs===2 && s.strikes===2) return 'twoOut'
  if(s.phase==='flight'){
    if(p.type==='blast'||p.type==='wall')return 'drive'
    if(p.type==='gap')return 'gap'
  }
  if(s.phase!=='result')return ''
  if(s.call==='Strikeout')return s.heatK[d]===3?'armFire':'strikeout'
  if(s.strikes)return s.pitchCount%3===0?'strike':s.swing==null?'looking':'miss'
  if(!p)return ''
  if(p.caught)return p.type==='pop'?'flyOut':p.type
  const scored=s.score[a]>previous[a]
  if(scored && a && s.half>=9 && s.score[a]>s.score[d])return 'walkoff'
  if(p.earned===4 && p.from===7)return 'grandSlam'
  if(s.hot[a]===3)return 'batFire'
  if(scored && previous[a]<s.score[d] && s.score[a]>=s.score[d])return 'comeback'
  if(p.earned===4)return 'homer'
  if(scored && p.earned===2)return 'rbiDouble'
  if(scored)return 'score'
  return p.turbo ? p.earned===3?'turboTriple':'turboDouble' : p.earned===2?'double':'single'
}

export function booth(){
  const mix=createBooth('slugfest')
  let active=true,ctx,buffer,previous=[0,0],caption=''
  function unlock(){
    if(!active)return
    mix.unlock()
    try{
      if(!ctx){
        ctx=new (window.AudioContext||window.webkitAudioContext)()
        buffer=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*.4),ctx.sampleRate)
        const data=buffer.getChannelData(0)
        for(let i=0;i<data.length;i++)data[i]=2*Math.random()-1
      }
      if(ctx.state==='suspended')ctx.resume().catch(()=>{})
    }catch{}
  }
  // Short bat, glove and pitch transients only. All crowd sound is recorded.
  function burst(hz,duration,level,peak=.003){
    if(!active||!ctx||!buffer)return
    const src=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),amp=ctx.createGain()
    src.buffer=buffer;filter.type='bandpass';filter.Q.value=.85;filter.frequency.value=hz
    const t=ctx.currentTime
    amp.gain.setValueAtTime(.0001,t);amp.gain.exponentialRampToValueAtTime(level,t+peak)
    amp.gain.exponentialRampToValueAtTime(.0001,t+duration)
    src.connect(filter).connect(amp).connect(ctx.destination);src.start();src.stop(t+duration)
  }
  function start(s){
    previous=s.score.slice()
    caption=''
    const [away,home]=s.config.teams.map(i=>teams[i].name)
    mix.start({away,home,derby:!!s.derby})
  }
  function cue(s){
    const phase=s.phase
    const key=playCall(s,previous)
    previous=s.score.slice()
    const close=Math.abs(s.score[0]-s.score[1])<=1
    if(s.derby){
      const r=round(s),leader=standings(s.derby)[0]
      mix.pressure(s.hot[0]>=2||s.derby.index>0&&leader.hr-r.hr<=1,r.shots.length>=8)
    }else mix.pressure(close,s.half>=9||s.half===8&&s.outs===2)
    if(phase==='pitch')burst(1250,.36,.11,.05)
    if(phase==='flight'){burst(1950,.23,.98);burst(480,.29,1.26)}
    if(phase==='result'&&(!s.play||s.play.caught))burst(285,.22,.77)
    const team=key==='win'?teams[s.derby?standings(s.derby)[0].team:s.config.teams[s.score[1]>s.score[0]?1:0]].name:undefined
    const said=key?mix.cue(key,{team}):''
    if(phase==='result')caption=said
    else if(phase!=='replay')caption=''
  }
  function pause(){mix.pause();ctx?.suspend().catch(()=>{})}
  function resume(){mix.resume();unlock()}
  return {unlock,start,cue,pause,resume,mount:mix.mount,caption:()=>caption,
    toggle(){active=!active;mix.mute(!active);if(!active)ctx?.suspend().catch(()=>{});else unlock();return active},
    hush(){mix.stop();ctx?.suspend().catch(()=>{})},
    dispose(){mix.dispose();ctx?.close().catch(()=>{})}}
}
