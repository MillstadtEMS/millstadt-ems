import {star,sun} from './ink.mjs'

// These are the same local department marks as the football and baseball
// games. Keep a fallback on the first frame and when images are disabled.
const patches=new Map()
const data=typeof __PATCHES__==='undefined'?{}:__PATCHES__
const loading=Promise.all(Object.entries(data).map(([id,src])=>new Promise(resolve=>{
  const img=new Image()
  img.onload=()=>{patches.set(id,img);resolve()}
  img.onerror=()=>resolve()
  img.src='data:image/png;base64,'+src
})))
export function whenReady(fn){loading.then(fn)}
export function badge(g,patch,x,y,size){
  const img=patches.get(patch)
  if(!img){star(g,x,y,sun,Math.max(1,Math.floor(size/10)));return}
  const k=size/Math.max(img.naturalWidth,img.naturalHeight)
  const w=Math.round(img.naturalWidth*k),h=Math.round(img.naturalHeight*k)
  g.save()
  g.imageSmoothingEnabled=true
  g.imageSmoothingQuality='high'
  g.drawImage(img,Math.round(x-w/2),Math.round(y-h/2),w,h)
  g.restore()
}
