// Offline-only crowd, bat crack and leather impact. Never ask for a microphone.
export function booth(){
  let active=true,ctx,buffer,voice,speech
  function unlock(){
    if(!active)return
    try{
      if(!ctx){
        ctx=new AudioContext()
        buffer=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate)
        const data=buffer.getChannelData(0)
        for(let i=0;i<data.length;i++)data[i]=2*Math.random()-1
      }
      if(ctx.state==='suspended')ctx.resume().catch(()=>{})
      if(!voice)voice=window.speechSynthesis?.getVoices().find(v=>v.localService&&/^en-US/i.test(v.lang))
    }catch{}
  }
  function burst(hz,duration,level,peak=.003){
    if(!active||!ctx||!buffer)return
    const src=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),amp=ctx.createGain()
    src.buffer=buffer;filter.type='bandpass';filter.Q.value=.85;filter.frequency.value=hz
    const t=ctx.currentTime
    amp.gain.setValueAtTime(.0001,t);amp.gain.exponentialRampToValueAtTime(level,t+peak)
    amp.gain.exponentialRampToValueAtTime(.0001,t+duration)
    src.connect(filter).connect(amp).connect(ctx.destination);src.start();src.stop(t+duration)
  }
  function hush(){if(speech){window.speechSynthesis?.cancel();speech=null}}
  function cue(s){
    if(!active)return
    const p=s.phase
    if(p==='pitch')burst(1250,.36,.11,.05)
    if(p==='flight'){burst(1950,.23,.98);burst(480,.29,1.26);burst(820,1.66,.23,.34)}
    if(p==='brawl'){burst(152,.48,1.4);burst(670,1.8,.27,.25)}
    if(p==='result'||p==='end'){
      burst(285,.22,.77)
      if(s.highlight||p==='end')burst(890,1.94,.26,.47)
      if(voice){
        hush()
        const line=p==='end'?'That’s the last out in Millstadt!':s.call.startsWith('Strike ')?s.call:s.lineText
        const phrase=new SpeechSynthesisUtterance(line)
        phrase.voice=voice;phrase.rate=1.12;phrase.pitch=.95;phrase.volume=.89
        speech=phrase;phrase.onend=()=>{if(speech===phrase)speech=null}
        window.speechSynthesis.speak(phrase)
      }
    }
  }
  return {unlock,cue,toggle(){active=!active;if(!active){hush();ctx?.suspend().catch(()=>{})}else unlock();return active},
    hush,dispose(){hush();ctx?.close().catch(()=>{})}}
}
