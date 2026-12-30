import {makeQR} from './lan-qr.mjs'

// A keepsake is made on the device and contains no invite link or player data.
export function poster(game,player,truck){
  const paper=document.createElement('canvas')
  paper.width=1080;paper.height=1350
  const c=paper.getContext('2d'), night=!!game.calls
  const gold='#ffcb43', cream='#fff6df', ink='#10191f'
  const box=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)}
  const text=(str,x,y,px,col=cream,align='left',font='italic 800',width=940)=>{
    c.fillStyle=col;c.font=font+' '+px+'px Condensed';c.textAlign=align;c.fillText(str,x,y,width)
  }
  box(0,0,1080,1350,ink)
  for(const [i,color] of [gold,cream,'#e34a2d'].entries()){
    box(0,i*12,1080,12,color)
    box(0,1314+i*12,1080,12,color)
    c.save();c.translate(0,790);c.rotate(-.15);box(-100,i*62,1320,55,color);c.restore()
  }
  text('MILLSTADT EMS',68,114,54,gold)
  text(night?'STATION BOWL':'LANE 39',1012,114,48,cream,'right','700')
  text(night?'NIGHT SHIFT':'STATION BOWL',60,255,158,cream)
  text(String(player.card.total),54,530,330,gold)
  text(night?'POINTS':'SCORE',1012,446,82,cream,'right')
  text(night?player.cleared+' / 6 CALLS':'TEN FRAMES',1012,520,52,cream,'right','700')
  c.drawImage(truck,132,552,816,816*truck.naturalHeight/truck.naturalWidth)
  text('CAN YOU BEAT IT?',68,1156,77,cream,'left','italic 800',670)
  text('MILLSTADTEMS.ORG/GAMES',72,1220,47,gold,'left','700',660)
  const {size,data}=makeQR('https://www.millstadtems.org/games/station-bowl/index.html'+(night?'#night':''))
  const scale=Math.floor(250/(size+8)), length=scale*(size+8),x=1012-length,y=1270-length
  box(x,y,length,length,'#fff')
  data.forEach((on,i)=>{if(on)box(x+(4+i%size)*scale,y+(4+Math.floor(i/size))*scale,scale,scale,'#000')})
  return paper
}
