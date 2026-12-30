// Tiny bitmap lettering shared by the score panel, ring apron and menus.
// All points are integer pixels, including the diagonals on the title.
export const ink='#080f21', night='#101e38', paper='#fff7de', sun='#ffda43', ice='#89deff', mint='#5affba'
export const colors={
  police:['#10234b','#124898','#176ce2','#36b4ff','#aceeff'],
  fire:['#4d1929','#9b1d2f','#f03934','#ff7850','#ffd690']
}
export const surface=(w,h)=>{
  const cv=document.createElement('canvas')
  cv.width=w;cv.height=h
  const g=cv.getContext('2d')
  g.imageSmoothingEnabled=false
  return g
}
const glyph={
  A:'ehhhvhh',B:'uhhuhhu',C:'fgggggf',D:'uhhhhhu',E:'vgguggv',F:'vgguggg',
  G:'fggnhhf',H:'hhhvhhh',I:'e44444e',J:'72222ic',K:'hikokih',L:'ggggggv',
  M:'hrllhhh',N:'hpljhhh',O:'ehhhhhe',P:'uhhuggg',Q:'ehhhlid',R:'uhhukhj',
  S:'fgge11u',T:'v444444',U:'hhhhhhe',V:'hhhhha4',W:'hhhhllr',
  X:'hha4ahh',Y:'hha4444',Z:'v1248gv',
  0:'ehjlphe',1:'4c4444e',2:'eh1248v',3:'u11e11u',4:'26aiv22',5:'vggu11u',
  6:'egguhhe',7:'v124888',8:'ehhehhe',9:'ehhf11e',
  ':':'0440044','!':'4444404','?':'eh12404','-':'000v000','+':'004v400',
  '/':'112448g','.':'0000066',',':'0000064',"'":'4400000','<':'0248420','>':'0842480',
  '[':'e88888e',']':'e22222e','=':'00v0v00','%':'ho1243h','*':'04luv40',
  '(':'2488842',')':'8422248','#':'aavavaa',
  '↑':'4elh444','↓':'444hle4','←':'048v840','→':'042v240','_':'000000v','|':'4444444',
}
const letters={}
for(const [key,rows] of Object.entries(glyph)){
  letters[key]=[]
  for(let y=0;y<7;y++){
    const row=parseInt(rows[y],32)
    for(let x=0;x<5;x++)if(row&(16>>x))letters[key].push([x,y])
  }
}
export function rect(g,x,y,w,h,c){
  g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))
}
export function poly(g,c,...p){
  let first=1e3,last=-1e3
  for(let i=1;i<p.length;i+=2){first=Math.min(first,p[i]);last=Math.max(last,p[i])}
  const xs=[]
  g.fillStyle=c
  for(let y=Math.round(first);y<last;y++){
    xs.length=0
    for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){
      const a=p[i+1],b=p[j+1]
      if((a<=y)!==(b<=y))xs.push(Math.round(p[i]+(p[j]-p[i])*(y-a)/(b-a)))
    }
    xs.sort((a,b)=>a-b)
    for(let i=0;i<xs.length;i+=2)g.fillRect(xs[i],y,xs[i+1]-xs[i],1)
  }
}
export function text(g,s,x,y,k=1,c=paper,align='center',bold=0,slant=0){
  s=String(s)
  const w=(s.length*6-1)*k+bold
  x=Math.round(x-(align==='left'?0:align==='right'?w:w*.5))
  g.fillStyle=c
  for(let i=0;i<s.length;i++){
    const glyph=letters[s[i]]
    if(glyph)for(const [u,v] of glyph)g.fillRect(x+(i*6+u)*k+Math.round((3-v)*slant),Math.round(y)+v*k,k+bold,k)
  }
}
export function shadow(g,s,x,y,k=1,c=paper,align='center',bold=0,slant=0){
  text(g,s,x,y+k,k,ink,align,bold,slant)
  text(g,s,x,y,k,c,align,bold,slant)
}
export function star(g,x,y,c=paper,s=1){
  const rows=[8,8,28,127,62,28,54,34]
  for(let v=0;v<8;v++)for(let u=0;u<7;u++)if(rows[v]&(64>>u))rect(g,x+(u-3)*s,y+(v-4)*s,s,s,c)
}
export function strip(g,x,y,w,h,c,b=5){
  poly(g,c,x+b,y,x+w,y,x+w-b,y+h,x,y+h)
}
export function label(g,x,y,s,c=paper){
  const w=s.length*6+15
  strip(g,x-w/2,y-4,w,15,ink)
  text(g,s,x,y,1,c)
}
