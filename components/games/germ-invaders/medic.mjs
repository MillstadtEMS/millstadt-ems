// Use the department's original 760x452 transparent M3935, including the
// door crest, Millstadt EMS lettering, tower wrap and chrome. Never mirror it.
import {flashes, DRIVE_MS} from '../../drive-by/medic-pattern.ts'
const lamps={
  roofRed:[[227,70],[287,65],[352,59],[422,53]],
  roofBlue:[[257,68],[319,62],[385,56]],
  grilleRed:[[139,264],[60,322]],grilleBlue:[[66,258],[134,330]],
  sideRed:[[286,247],[555,60],[718,86]],sideBlue:[[486,51],[692,83],[736,91]]
}
export function medic(ctx,x,y,width,t,spin=0){
  const image=document.getElementById('medic')
  if(!image?.width)return
  const unit=width/760
  ctx.save()
  ctx.translate(x,y);ctx.scale(unit,unit);ctx.translate(-380,-226)
  ctx.fillStyle='#080d28'
  ctx.beginPath();ctx.ellipse(366,391,346,33,-.088,0,Math.PI*2);ctx.fill()
  ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high'
  ctx.drawImage(image,0,0,760,452)
  if(spin)for(const [cx,cy,r,ratio] of [[308,379,40,.65],[647,333,27,.5]]){
    ctx.save()
    ctx.translate(cx,cy);ctx.scale(ratio,1)
    ctx.beginPath();ctx.arc(0,0,r,0,Math.PI*2);ctx.clip()
    ctx.rotate(spin);ctx.scale(1/ratio,1);ctx.drawImage(image,-cx,-cy,760,452)
    ctx.restore()
  }
  const ms=(t*1000)%DRIVE_MS
  for(const [start,...banks] of flashes){
    const dt=ms-start
    if(dt<0||dt>196)continue
    for(const bank of banks){
      const red=bank.endsWith('Red')
      for(const [px,py] of lamps[bank]){
        const side=bank.startsWith('side'),w=side?18:25,h=side?15:16
        ctx.globalAlpha=Math.min(1,(196-dt)/90)
        ctx.fillStyle=red?'#ff1339':'#227cff';ctx.fillRect(px-w*.65,py-h*.66,w*1.3,h*1.32)
        ctx.fillStyle=red?'#ffb5a0':'#a0eaff';ctx.fillRect(px-w*.41,py-h*.4,w*.82,h*.8)
        ctx.fillStyle='#fff';ctx.fillRect(px-w*.3,py-h*.24,w*.6,h*.48)
      }
    }
  }
  ctx.restore()
}
