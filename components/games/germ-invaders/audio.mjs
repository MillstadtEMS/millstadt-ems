// One locally bundled instrumental. Short synthesized cues track gameplay.
export function soundEngine(){
  const track=new Audio('music.mp3')
  track.loop=true;track.volume=.4
  let context,bus,enabled=false
  function sync(on,playing){
    enabled=on
    if(bus)bus.gain.value=on?1:0
    if(!on||!playing)track.pause()
    else if(track.paused)track.play()?.catch(()=>{})
  }
  function unlock(){
    try{
      if(!context){
        context=new (window.AudioContext||window.webkitAudioContext)()
        bus=context.createGain();bus.gain.value=enabled?1:0;bus.connect(context.destination)
      }
      if(context.state==='suspended')context.resume().catch(()=>{})
    }catch{ /* silent fallback for devices without Web Audio */ }
  }
  function tone(hz,to,duration,delay=0,volume=.07){
    if(!context||!enabled)return
    const now=context.currentTime+delay,source=context.createOscillator(),v=context.createGain()
    source.type='triangle';source.frequency.setValueAtTime(hz,now)
    source.frequency.exponentialRampToValueAtTime(to,now+duration)
    v.gain.setValueAtTime(.001,now);v.gain.linearRampToValueAtTime(volume,now+.008)
    v.gain.exponentialRampToValueAtTime(.0001,now+duration)
    source.connect(v);v.connect(bus);source.start(now);source.stop(now+duration+.01)
  }
  function cue(name,tool=0){
    if(name==='shoot')tone(255+tool*120,710+tool*140,.115,0,.04)
    else if(name==='ouch')tone(330,110,.26)
    else if(name==='bump')tone(230,165,.12)
    else if(name==='pop'){tone(560+tool*82,1350,.112);tone(960,1630,.09,.045,.035)}
    else if(name==='clear'||name==='bonus'){tone(550,660,.24);tone(825,990,.32,.1);tone(990,1320,.38,.2)}
    else tone(440+tool*100,600+tool*150,.105)
  }
  return {sync,unlock,cue}
}
