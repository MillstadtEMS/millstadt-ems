export function newGame(){
  return {phase:'set',t:0,score:[0,0],half:0,strikes:0,outs:0,bases:0,serial:0,call:'Play ball!'}
}
function phase(s,p){s.t=0;s.phase=p;s.serial++}
export function action(s,seat,key){
  if(seat!==0||key!=='a')return
  if(s.phase==='set'){
    s.swing=null
    s.speed=[.91,.83,1.04][s.serial%3]
    phase(s,'windup')
  }else if(s.phase==='pitch'&&s.swing==null)s.swing=s.t
}
function advance(s,n){
  const mask=((s.bases<<1)|1)<<(n-1)
  s.bases=mask&7
  for(let m=mask>>3;m;m>>=1)s.score[0]+=m&1
}
export function tick(s,dt){
  s.t+=dt
  if(s.phase==='windup'&&s.t>=.85)phase(s,'pitch')
  else if(s.phase==='pitch'&&s.t>=s.speed+.12){
    const off=s.swing==null?1:s.swing-s.speed
    if(Math.abs(off)>.15){
      if(++s.strikes===3){s.call='Strikeout!';s.outs++;s.strikes=0}
      else s.call=(s.swing==null?'Strike':off<0?'Early':'Late')+'  '+s.strikes
      phase(s,'result')
    }else{
      s.strikes=0
      s.hit=Math.abs(off)<.045?4:Math.abs(off)<.1?2:1
      s.angle=off*4
      phase(s,'flight')
    }
  }else if(s.phase==='flight'&&s.t>=1.65){
    advance(s,s.hit)
    s.call=['','Single','Double','','Home run!'][s.hit]
    phase(s,'result')
  }else if(s.phase==='result'&&s.t>=.9)phase(s,s.outs===3?'end':'set')
}
