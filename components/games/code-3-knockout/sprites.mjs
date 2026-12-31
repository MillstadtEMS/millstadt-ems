// Original limited-palette fighter artwork. Cache each painted cel, then
// articulate the two boxers around their shoulders and elbows at 60 Hz.
import {surface,rect,poly,star,colors,ink,paper,sun,text} from './ink.mjs'
import {roster} from './roster.mjs'
import {badge,whenReady} from './badges.mjs'

const skin=[
  ['#652436','#a34335','#dc6c46','#ffa46a','#ffd694','#ffedb8'],
  ['#48202c','#843631','#bd5738','#ed8954','#ffb876','#ffde92'],
  ['#391f2c','#6c2d2c','#9e4735','#d57143','#f69b5f','#ffd385'],
  ['#2c1829','#51252d','#7d3731','#ad5538','#e88752','#ffbb73']
]
// Hairstyle, shadows and highlights, stance width, shoulder line, bob rate,
// lead hand, guard offset, jaw width and the contrasting piping on the kit.
const styles={
  police:[
    ['dash',  '#183354','#325681','#72b9d3',1.01, 0,.16, 1, 4,1,    paper],
    ['rae',   '#29233a','#51435b','#c28d63', .86, 3,.21,-1,-3, .86, sun],
    ['bo',    '#171e33','#354766','#7c96a1',1.15, 5,.11, 1, 6,1.15, '#b9f6ea'],
    ['lex',   '#461e27','#984326','#e17e37', .94,-1,.15,-1, 5, .92, paper],
    ['kit',   '#894336','#e79634','#ffe48b', .9, -3,.22, 1,-5, .96, '#7bf1e7'],
    ['max',   '#2d3543','#6e8595','#c0d3d9',1.19,-2,.09,-1, 0,1.09, sun]
  ],
  fire:[
    ['hank',  '#702332','#c34b24','#ffad42',1.1, 3,.13,-1,-2,1.06, paper],
    ['tess',  '#682532','#c94530','#ff9351', .86, 6,.2,  1,-5, .9,  sun],
    ['luca',  '#1d293d','#385674','#78a6ad',1.03,-3,.16,-1, 4,1.03, '#ffd992'],
    ['nia',   '#271c30','#573341','#a65a3c', .94, 1,.18, 1,-3, .94, paper],
    ['ozzie', '#39212c','#683337','#a35636',1.2, 5,.1, -1, 6,1.12, '#ffe252'],
    ['jo',    '#5f5057','#c5aa8b','#fff3bb', .9, -2,.2,  1,-4, .89, '#fffaff']
  ]
}
const fighters={}
for(const team of ['police','fire']){
  fighters[team]=styles[team].map(([key,dark,light,rim,width,top,rate,lead,guard,jaw,trim],id)=>{
    const r=roster[team][id]
    return {team,id,key,dark,light,rim,width,top,rate,lead,guard,jaw,trim,
      m:colors[team],tone:skin[r.skin],patch:r.patch,lean:r.build==='lean',heavy:r.build==='heavy',
      long:['rae','lex','tess','nia','jo'].includes(key)}
  })
}
const memo=new Map()
whenReady(()=>memo.clear())
function stamp(g,id,w,h,x,y,s,flip,paint){
  if(!memo.has(id)){
    const tmp=surface(w,h)
    paint(tmp);memo.set(id,tmp.canvas)
  }
  g.save()
  g.translate(Math.round(x),Math.round(y))
  g.scale(flip?-1:1,1)
  g.drawImage(memo.get(id),0,0,Math.round(w*s),Math.round(h*s))
  g.restore()
}
function glove(g,team,x,y,s,flip,front=false){
  stamp(g,'mit'+team+front,36,40,x,y,s,flip,t=>{
    const [a,b,c,d,e]=colors[team]
    const p=(...v)=>poly(t,...v)
    p(ink,0,11,4,5,13,0,27,0,34,6,36,17,34,24,29,29,29,36,11,40,7,37,6,30,1,24)
    p(a,2,12,6,6,14,2,26,2,32,7,34,17,32,23,27,28,27,35,11,38,8,29,3,22)
    p(b,2,13,7,6,14,2,25,2,32,7,33,16,27,23,15,27,9,25,3,21)
    p(c,4,12,9,6,15,3,26,3,31,7,32,14,28,18,19,22,10,22,5,19)
    p(d,7,10,14,4,25,4,29,7,30,11,26,9,19,9,12,14,6,15)
    p(e,12,9,16,5,23,5,24,7,17,7,14,10)
    rect(t,26,7,2,2,paper)
    if(!front){
      p(a,3,17,8,13,13,13,18,19,18,25,12,29,7,28)
      p(c,3,17,8,14,12,15,16,20,15,23,10,25,5,24)
      p(d,4,18,9,14,14,17,10,17,6,21)
    }else p(d,6,17,8,19,20,20,24,18,18,22,10,22)
    p(ink,7,29,18,29,28,25,27,29,10,32)
    p('#98b4bb',9,31,18,31,27,28,27,34,12,37)
    p(paper,12,32,20,31,27,29,27,32,17,35,13,35)
    rect(t,18,31,5,4,a);rect(t,19,31,3,3,c)
  })
}
// Pixel clusters for curls, beads and braids. The same cut appears in the
// facing, rear and three-quarter cels. Local head coordinates are 48 x 46.
function curl(g,v,x,y,r){
  const p=(...n)=>poly(g,...n)
  g.save();g.translate(x,y)
  p(ink,-r,-3,-3,-r,3,-r,r,-3,r,3,3,r,-3,r,-r,3)
  p(v.dark,2-r,-2,-2,2-r,2,2-r,r-2,-2,r-2,2,2,r-2,-2,r-2,2-r,2)
  p(v.light,2-r,-1,-2,2-r,2,2-r,r-2,0,1,-1,-2,1,1,3,2-r,2)
  rect(g,-2,2-r,3,1,v.rim)
  g.restore()
}
function tails(g,v,profile,back){
  const {key,dark,light,trim,m}=v
  const p=(...n)=>poly(g,...n)
  if(key==='rae'){
    for(let i=0;i<8;i++){
      const x=profile?10-i*3:back?28+i*2:12-i*2
      curl(g,v,x,7+i*5,6)
      if(i%3===1)rect(g,x-3,7+i*5,6,2,trim)
    }
  }else if(key==='lex'){
    for(let i=0;i<7;i++)curl(g,v,profile?7-i%2*5:5+i%2*38,15+Math.floor(i/2)*7,8)
  }else if(key==='tess'){
    for(const [x,y] of [[8,12],[4,4],[12,-1],[18,8],[12,6]])curl(g,v,x,y,8)
    p(ink,8,11,10,4,16,1,24,8,14,17)
    p(trim,10,11,12,5,16,3,21,7,15,13)
    p(m[2],11,11,15,5,21,6,20,9,12,14)
  }else if(key==='nia'){
    const x=profile?10:back?31:11
    p(ink,x-9,8,x+10,10,x+7,38,x,55,x-9,45)
    for(let i=0;i<6;i++){
      const dx=x+(i%2?-3:2)
      curl(g,v,dx,12+i*6,7)
      rect(g,dx-3,12+i*6,6,1,light)
    }
    rect(g,x-6,46,10,3,trim)
    p(dark,x-5,49,x+4,49,x+2,54,x,52,x-6,55)
  }
}
function hair(g,v,back=false){
  const {key,dark,light,rim,tone}=v
  const p=(...n)=>poly(g,...n)
  if(back){
    p(ink,5,17,43,17,42,32,37,38,30,40,26,38,19,40,13,37,10,38,6,30)
    p(dark,7,17,39,17,37,30,31,36,28,33,19,36,12,33)
    p(light,8,18,15,22,13,29,17,34,10,30)
  }
  // A different crown and hairline for every boxer.
  if(key==='dash'){
    p(ink,3,24,1,19,3,5,7,2,22,-2,39,-1,45,3,44,19,42,25,38,23,35,13,12,15,10,24)
    p(dark,4,19,5,6,9,4,22,0,38,1,43,4,40,15,10,19)
    p(light,5,10,7,6,22,1,36,2,39,4,25,4,20,7,16,6,14,10)
    p(rim,9,6,20,2,28,2,24,4,18,4,15,6)
    rect(g,6,20,4,1,tone[4]);rect(g,6,22,4,1,tone[3])
  }else if(key==='bo'){
    p(ink,4,24,3,9,10,4,16,4,20,2,37,3,45,8,44,22,39,23,38,17,11,17,9,24)
    p(dark,5,16,5,10,12,6,22,4,37,5,43,9,41,17)
    for(let j=0;j<3;j++)for(let i=0;i<8;i++){
      const x=8+i*4+j%2,y=8+2*j-(i>0&&i<7?2:0)
      rect(g,x,y,2,1,j?light:rim)
    }
  }else if(key==='kit'){
    p(ink,3,25,3,15,7,12,5,9,13,9,21,-2,27,0,39,-5,38,0,47,-1,43,9,39,16,37,9,31,13,12,17,9,23)
    p(dark,9,14,22,0,25,4,36,-2,34,4,44,1,39,12,26,17)
    p(light,13,11,21,2,25,6,34,0,31,7,43,2,38,9,29,10,25,13)
    p(rim,16,10,22,4,21,9,32,4,29,8,24,10)
    if(back)p(light,16,20,33,18,25,39,22,33,19,36)
  }else if(key==='max'){
    p(ink,4,26,2,14,5,8,12,2,28,0,41,6,45,12,43,26,37,25,33,13,24,18,16,13,11,17,10,26)
    p(dark,4,18,7,10,14,5,27,2,39,7,43,13,39,20,31,11,25,14,16,10)
    p(light,4,17,8,9,13,7,20,6,14,11,10,21,9,25,6,23)
    p(light,35,8,42,12,42,21,39,25,37,16)
    p(rim,6,14,9,9,16,6,10,11,8,17)
    if(back)p(light,12,33,23,36,36,31,32,36,18,38)
  }else if(key==='hank'){
    p(ink,3,24,1,17,-2,15,4,10,1,8,10,5,9,1,17,3,24,-2,31,1,42,-2,40,2,48,3,43,14,41,25,37,22,34,15,11,17,9,25)
    p(dark,3,16,8,10,6,9,13,7,12,4,19,5,25,1,30,4,39,0,37,5,45,5,40,11,31,16,11,13,6,21)
    p(light,5,13,15,7,18,8,21,4,27,3,31,6,40,3,36,8,23,10,16,13)
    p(rim,13,10,19,7,24,4,25,6,33,7,23,8,16,11)
  }else if(key==='luca'){
    p(ink,2,20,9,13,12,4,21,-3,28,-4,37,-1,41,4,39,15,34,17,25,12,13,17)
    p(dark,12,13,15,5,22,-1,30,-2,38,1,39,7,36,13)
    p(light,16,9,22,2,29,0,36,1,37,6,31,4,28,8,23,6)
    p(rim,20,6,25,1,32,0,27,3,26,6)
    if(back)p(dark,15,16,34,16,35,31,25,41,19,37)
  }else if(key==='ozzie'){
    p(ink,4,21,3,13,6,7,14,3,23,1,32,2,40,6,45,13,44,21)
    p(tone[2],5,19,5,13,9,8,17,4,26,3,38,7,43,13,41,20)
    p(tone[3],7,14,11,8,20,4,30,4,37,7,33,13,16,17)
    p(tone[4],10,11,15,6,24,5,19,8,18,10)
    rect(g,15,7,4,2,tone[5])
    if(back)p(tone[2],7,17,40,17,37,31,23,39,11,35)
  }else if(key==='jo'){
    p(ink,6,24,-3,20,1,18,-4,13,5,11,0,8,11,5,9,1,20,3,28,-3,35,0,47,-1,43,4,48,5,39,17,35,12,19,17,10,24)
    p(dark,3,18,6,15,0,13,16,7,12,4,20,5,29,0,36,2,44,1,40,6,46,6,33,13,17,15,10,19)
    p(light,6,14,18,10,14,6,23,6,29,1,34,3,41,3,35,9,28,11)
    p(rim,14,13,27,5,28,7,39,3,33,8,24,11)
    if(back)p(light,6,20,34,18,24,28,27,26,16,35,11,32)
  }else if(key==='lex'||key==='tess'){
    for(const [x,y,r] of [[6,15,6],[10,9,7],[17,6,7],[24,5,8],[31,6,7],[38,7,7],[42,13,6]])curl(g,v,x,y,r)
    if(back)for(const x of [12,20,29,37])curl(g,v,x,26+x%5,7)
  }else{
    p(ink,3,25,1,15,7,7,14,2,24,0,35,2,43,8,46,15,44,26,38,22,35,15,11,15,10,24)
    for(let i=0;i<6;i++){
      const x=5+i*6,y=Math.abs(i-3)+1
      p(dark,x-2,14,x,y+4,x+4,y,x+7,y+3,x+5,14)
      p(light,x,12,x+1,y+5,x+4,y+2,x+3,y+6)
      rect(g,x+2,y+4,3,1,rim)
      if(back)p(light,x,19,x+6,19,23+(i-2)*3,34)
    }
    if(key==='nia')for(let i=0;i<5;i++)curl(g,v,8+8*i,10-(i%3)*2,5)
  }
}

export function portrait(g,team,x,y,s=2,id=0){
  const v=fighters[team][id],{key,trim,long,heavy,m,dark,light}=v
  stamp(g,'corner'+key,98,96,x,y,s,team==='fire',t=>{
    const [a,b,c,d,e,f]=v.tone
    const p=(...v)=>poly(t,...v)
    const narrow=long||key==='kit'
    // Far wrist, neck, silhouetted singlet and the near shoulder.
    p(ink,51,96,72,61,86,69,83,96)
    p(c,62,96,73,65,84,70,78,96)
    glove(t,team,67,38,.82,false)
    p(ink,0,58,12,50,24,47,30,37,45,40,53,52,66,63,70,96,0,96)
    p(a,0,61,25,49,32,37,45,41,53,55,62,63,67,96,0,96)
    p(c,0,61,26,49,33,38,38,47,31,52,46,65,53,65,61,59,65,78,0,93)
    p(d,10,56,26,50,30,52,25,55,36,57,26,61,12,61)
    p(b,31,46,37,42,52,55,54,63,46,60)
    p(d,39,56,46,62,54,65,58,62,59,77,50,74)
    p(m[0],0,61,14,53,26,47,31,47,48,63,55,67,59,64,57,57,65,64,72,96,0,96)
    p(m[2],0,63,24,49,30,49,47,65,55,69,61,67,63,63,69,96,0,96)
    p(m[4],25,50,30,48,39,57,53,67,59,67,55,70,48,68)
    p(m[1],13,58,29,51,39,63,48,74,36,88,0,95)
    p(m[3],15,55,26,51,33,55,37,60,29,57)
    if(narrow){
      // Lower, tucked near shoulder gives the quick boxers a tighter guard.
      p(ink,0,69,8,62,18,61,27,65,33,77,36,86,31,96,0,96)
      p(trim,0,67,9,60,18,59,26,63,33,72,28,68,19,62,11,62)
      p(c,0,73,10,64,17,63,25,66,29,72,36,90,29,96,0,96)
      p(b,0,85,8,74,16,72,21,74,14,75,7,87,5,96,0,96)
      p(d,1,71,11,64,17,63,26,68,28,75,22,71,12,69,0,79)
      p(e,4,69,11,64,16,64,19,66,11,66)
      p(a,0,96,13,88,16,79,24,76,20,82,22,90,31,95)
      p(d,15,89,19,85,28,81,32,85,23,85)
      p(trim,4,80,12,75,22,75,31,81,20,78,11,78)
      p(m[0],4,82,12,77,21,77,31,83,20,80,12,80)
    }else{
      p(ink,0,61,10,56,23,57,33,63,43,78,49,84,41,96,0,96)
      p(c,0,64,10,58,21,59,31,64,42,80,44,96,0,96)
      p(b,0,80,10,68,21,66,26,71,32,70,35,74,27,73,16,78,13,87,0,92)
      p(d,1,64,11,58,20,60,27,63,29,67,21,65,11,66,3,72)
      p(e,4,63,12,59,21,61,15,61,7,65)
      p(a,0,94,9,88,15,81,20,76,31,74,23,80,20,89,26,87,35,88,41,96,0,96)
      p(d,17,87,23,81,32,77,36,77,41,85,31,82)
      // Satin armhole, binding and the ridge of the near deltoid.
      p(trim,5,58,14,55,23,56,33,62,40,73,31,64,20,58,12,57)
      p(c,2,84,5,76,11,71,17,69,9,75)
      p(e,3,63,12,58,19,60,10,61)
      if(v.id%2)p(trim,2,80,5,78,21,85,26,89,15,86)
    }
    // Paint the head at integer resolution before fitting it to the neck.
    const figure=t
    t=surface(72,64)
    const factor=long ? .92 : heavy ? 1.04 : 1
    t.save();t.translate(15,5);tails(t,v,true,false);t.restore()
    // Profile, including the brow ridge and jaw.
    p(ink,19,22,26,7,40,3,52,5,61,14,61,24,59,29,65,36,61,39,60,44,58,46,58,51,54,55,43,54,34,49,29,41,22,38)
    p(a,25,19,43,9,57,15,59,24,57,29,63,36,59,38,57,44,56,50,53,53,43,52,35,47,30,38,24,37)
    p(c,32,19,52,13,58,20,58,25,56,30,60,36,56,37,56,43,53,50,47,50,40,46,34,39)
    p(d,43,20,58,19,58,25,55,30,59,35,54,36,51,40,55,48,50,50,44,46,46,41,39,36,40,31)
    p(e,49,22,57,21,58,25,54,28,49,26)
    p(e,44,32,53,33,49,36,44,37,41,35)
    p(c,45,38,50,36,53,40,50,41)
    p(f,56,30,62,35,59,36,56,35)
    p(a,51,35,56,37,60,36,56,39,52,38)
    if(heavy){
      p(ink,33,45,44,51,58,45,59,51,55,56,43,55,34,49)
      p(b,36,46,46,51,56,48,55,53,44,53)
    }
    if(key==='dash'||key==='kit'||key==='tess'||key==='lex'){
      p(ink,43,39,50,41,60,40,56,45,49,45)
      p(paper,46,41,52,42,58,41,55,44,50,44)
      rect(t,51,46,4,1,e)
    }else{
      p(ink,47,42,52,41,59,41,57,44,54,44,51,43,49,44)
      rect(t,52,42,6,1,paper);rect(t,53,45,3,1,e)
    }
    p(a,37,25,48,26,56,29,54,33,48,33,42,30)
    p(paper,44,27,54,28,55,32,49,32)
    rect(t,51,28,3,4,ink);rect(t,52,29,1,1,paper)
    p(ink,40,24,46,24,55,27,59,26,57,29,51,29)
    if(long)p(ink,41,26,49,27,54,29,48,29)
    if(key==='tess'||key==='kit'){
      for(const i of [43,46,49,52])rect(t,i,35+i%2,1,1,b)
    }
    p(b,36,26,40,30,38,37,33,37,30,32)
    p(ink,17,21,22,11,36,12,35,33,29,25,22,34,17,31)
    p(dark,18,21,25,16,35,16,31,27,21,31)
    t.save();t.translate(15,key==='hank'?2:3);hair(t,v);t.restore()
    p(ink,33,30,28,25,23,28,24,35,30,40,35,38)
    p(d,32,31,28,27,25,29,26,34,31,38,34,37)
    p(b,27,30,29,29,32,33,30,33,31,36,27,34)
    if(key==='max'||key==='ozzie'){
      p(ink,34,27,38,34,46,41,48,46,59,45,59,52,54,58,42,54,34,46)
      p(dark,36,33,45,42,46,48,55,50,57,48,56,53,52,56,41,51,36,45)
      p(light,36,33,40,38,39,41,43,48,38,45)
      p(light,46,49,53,51,51,54,42,50)
    }
    if(key==='hank'||key==='max'){
      p(ink,53,37,60,38,62,42,54,41,48,44,41,42,47,40,49,38)
      p(dark,52,37,57,38,60,40,53,39,48,42,45,42,50,38)
      p(light,46,41,52,37,56,38,52,39)
    }
    if(key==='luca')p(dark,44,47,51,50,57,47,56,53,53,56,47,53)
    if(long)rect(t,29,36,2,2,sun)
    p(ink,17,20,39,13,58,12,61,15,61,21,43,21,30,25,22,29,17,27)
    p(m[2],17,21,36,15,58,13,60,15,60,19,42,20,23,27,18,26)
    p(m[3],20,21,38,15,58,13,59,16,40,17,23,23)
    p(m[4],28,19,41,14,55,14,39,16)
    if(v.id) p(trim,18,24,39,17,58,16,59,17,39,18,18,26)
    star(t,49,17,sun)
    figure.drawImage(t.canvas,Math.round(56*(1-factor)),Math.round(52*(1-factor)),
      Math.round(72*factor),Math.round(64*factor))
    t=figure
    p(ink,23,96,35,83,53,73,69,89,64,96)
    p(d,30,96,41,83,53,78,66,89,59,96)
    p(e,34,94,43,84,52,81,47,86)
    glove(t,team,39,53+Math.round(v.guard/2),1.06,false)
  })
}

function hood(t,v,back){
  const {m,trim}=v
  const p=(...a)=>poly(t,...a)
  p(ink,-7,43,-4,19,1,5,8,-3,21,-9,37,-6,47,2,53,16,55,45,47,53,25,61,4,52)
  p(m[1],-4,42,-1,16,4,5,15,-4,23,-7,36,-4,45,4,50,16,52,43,43,51,25,58,4,49)
  p(m[2],-4,42,0,14,8,3,18,-4,31,-4,42,4,46,26,34,42,17,49,6,47)
  p(m[3],0,24,3,12,13,2,24,-4,36,0,27,0,18,5,8,13)
  if(back){
    p(m[0],-4,38,12,41,30,47,44,40,34,51,24,54,8,49)
    p(trim,5,41,28,46,44,39,34,46,22,48)
    p(m[4],5,21,9,9,18,4,11,12)
  }else{
    p(trim,-3,40,1,17,11,8,23,5,37,8,47,17,52,43,46,47,23,57,4,48)
    p(ink,0,39,4,18,12,10,24,8,36,10,44,17,49,42,23,55,5,45)
  }
}

function head(g,v,x,y,back,expression,robe){
  stamp(g,'face'+v.key+back+expression+robe,78,70,x-39,y-11,1,false,t=>{
    const [a,b,c,d,e,f]=v.tone,{m,key,trim,dark,light,long,heavy}=v
    const p=(...n)=>poly(t,...n)
    t.translate(15,11)
    if(robe){
      hood(t,v,back)
      if(back)return
    }else tails(t,v,false,back)
    const jaw=Math.round(15*v.jaw),chin=heavy?10:long?5:7
    p(ink,4,12,12,4,34,4,44,13,43,21,48,22,46,31,42,33,24+jaw,38,24+chin,46,24-chin,46,24-jaw,38,6,33,2,31,0,22,5,21)
    p(a,6,13,42,13,40,31,23+jaw,37,23+chin,44,25-chin,44,25-jaw,37,8,31)
    p(c,7,14,41,14,38,31,23+jaw,35,28,41,20,41,26-jaw,35,9,31)
    p(d,9,16,36,14,35,28,30,34,27,39,19,39,11,32)
    p(e,10,20,23,18,32,19,27,22,20,21,14,23)
    for(const s of [-1,1]){
      t.save()
      t.translate(24,0);t.scale(s,1)
      p(c,17,24,21,22,23,24,21,30,17,32)
      p(a,18,25,21,24,20,28,18,29)
      rect(t,20,23,2,2,e)
      if(long)rect(t,19,30,2,2,sun)
      t.restore()
    }
    hair(t,v,back)
    if(!back){
      const hurt=expression==='ouch',grit=expression==='rush',blink=expression==='blink'
      const beard=key==='max'||key==='ozzie'
      for(const s of [-1,1]){
        t.save()
        t.translate(24,0);t.scale(s,1)
        p(b,1,22,13,20,14,26,8,30,4,29)
        const brow=hurt?22:grit?26:long?23:24
        const ridge=grit?21:long&&s<0?20:21
        p(ink,1,brow,10,ridge,15,ridge+1,11,ridge+3,2,brow+2)
        if(blink||hurt){
          p(ink,2,27,11,24,13,25,8,27,13,28,11,29)
        }else{
          p(ink,2,25,12,22,14,25,12,29,5,30,2,28)
          p(paper,3,26,12,23,11,28,5,29,3,28)
          const pupil=long?4:3
          rect(t,6,24,pupil,5,ink);rect(t,6,25,1,1,paper)
          if(long)p(ink,9,23,16,22,13,24,15,25,11,26)
        }
        p(e,6,30,14,28,12,31,8,31)
        p(b,10,33,14,31,13,34)
        if(key==='kit'||key==='tess'){
          rect(t,8,31,1,1,b);rect(t,11,30,1,1,b);rect(t,13,31,1,1,b)
        }
        if(beard){
          p(ink,17,26,19,31,17,38,10,45,0,48,0,40,8,39,11,34)
          p(dark,17,29,16,38,9,44,0,46,0,42,9,40,13,34)
          p(light,17,28,15,36,10,39,14,33)
        }
        t.restore()
      }
      p(a,19,30,24,26,29,30,25,32,22,32)
      p(f,21,29,23,24,25,29)
      p(c,22,31,29,29,27,31,24,32)
      if(hurt){
        p(ink,19,35,23,33,29,35,28,40,21,40)
        rect(t,22,38,5,1,c)
      }else if(grit||heavy||key==='luca'||key==='nia'){
        p(ink,15,37,19,33,30,33,33,37,29,39,20,39)
        rect(t,18,35,12,2,paper)
        if(grit)rect(t,22,39,5,1,a)
      }else{
        p(ink,14,33,22,35,33,33,30,38,25,40,19,39)
        p(paper,17,35,23,36,31,34,28,37,21,38)
      }
      if(key==='hank'||key==='max'){
        p(ink,8,33,14,34,20,31,24,32,27,31,34,34,40,33,37,37,30,37,24,34,18,37,11,37)
        p(dark,10,34,15,35,21,32,24,33,28,32,34,35,38,34,36,36,31,36,24,34,17,36,12,36)
        rect(t,20,40,9,2,dark)
      }
      if(key==='luca')p(dark,16,39,22,40,29,39,31,42,24,46,17,43)
    }
    p(ink,4,13,22,10,44,13,43,21,24,18,5,21)
    p(m[2],4,14,24,11,44,14,43,19,24,17,4,19)
    p(m[3],5,14,24,11,39,14,23,14,5,17)
    p(v.id?trim:m[4],8,15,22,12,35,14,23,14,8,16)
    if(!back)star(t,24,15,sun)
    else{
      rect(t,21,13,7,5,m[0]);rect(t,22,13,5,4,m[2])
      p(ink,20,15,24,18,17,27,10,28)
      p(m[2],21,15,23,17,17,25,13,26)
    }
  })
}

function robe(t,v,back){
  const {m,trim}=v
  const p=(...a)=>poly(t,...a)
  p(ink,7,24,17,16,35,6,62,6,85,15,92,26,79,77,94,125,5,125,21,76)
  p(m[1],10,24,22,16,36,10,65,10,80,16,89,25,76,74,91,122,8,122,23,77)
  p(m[2],12,29,22,17,36,11,65,13,81,20,77,59,66,71,23,68)
  p(m[3],15,26,22,18,36,13,26,23,23,36)
  p(m[0],19,53,39,69,72,64,79,46,75,72,67,81,26,79)
  for(const x of [18,35,56,70]){
    p(m[0],x+7,78,x+11,108,x+17,121,x,121,x+6,111)
    p(m[2],x+4,90,x+6,109,x+1,117,x-4,117)
  }
  rect(t,9,118,82,3,trim)
  if(back){
    badge(t,v.patch,50,43,26)
    text(t,v.patch,50,58,1,trim)
  }else{
    p(m[0],26,14,36,5,50,24,64,5,75,12,64,36,40,78,22,120,13,118,43,48)
    p(trim,26,11,30,8,50,37,67,8,74,12,53,46,26,122,17,122,45,45)
    p(m[3],28,11,30,10,49,38,46,41)
    p(paper,67,11,70,12,51,42,43,64,47,43)
    badge(t,v.patch,67,40,19)
    text(t,v.patch,32,48,1,trim)
  }
  rect(t,18,71,64,11,ink);rect(t,20,73,60,7,trim)
  rect(t,20,74,60,2,paper)
  if(!back){
    p(ink,45,73,53,72,67,99,58,103,50,88,41,109,31,105)
    p(trim,46,75,52,74,64,98,59,100,50,84,40,106,35,104)
    rect(t,42,72,15,11,m[0]);rect(t,44,73,11,8,trim)
    rect(t,46,74,4,6,paper)
  }
}
function body(g,v,back,wrapped){
  const {m,trim,key}=v
  stamp(g,'body'+key+back+wrapped,100,143,-50,0,1,false,t=>{
    const [a,b,c,d,e]=v.tone
    const p=(...v)=>poly(t,...v)
    p(ink,6,33,18,18,36,11,38,3,62,3,64,11,83,18,94,33,82,57,79,80,87,106,12,106,21,80,17,57)
    p(c,9,33,19,20,38,12,39,6,61,6,62,12,81,20,91,33,79,55,76,82,23,82,21,57)
    p(b,21,29,44,38,50,63,56,37,82,26,76,79,24,79)
    p(d,14,29,21,21,39,13,42,19,30,26,43,29,47,35,24,30)
    p(e,21,21,34,15,30,20)
    p(a,37,12,63,11,67,17,57,27,50,31,40,26)
    p(d,59,26,65,16,77,21,80,27,70,25)
    p(ink,27,16,33,14,38,27,49,36,61,27,66,14,73,16,70,37,82,51,79,81,21,81,18,51,29,36)
    p(m[2],27,17,33,15,37,28,50,35,62,28,66,15,73,17,69,37,80,51,76,81,24,81,20,51,31,37)
    p(m[1],22,52,30,43,33,58,45,63,68,60,51,68,77,63,76,82,24,82)
    p(m[3],30,17,34,27,37,41,50,45,36,45,32,51,33,36)
    p(m[0],73,48,79,51,76,81,46,81,67,74,52,74,71,67)
    p(trim,31,16,33,15,38,27,50,34,61,27,66,15,68,16,63,29,50,37,36,29)
    p(m[4],26,18,28,17,32,37,21,51,20,49,29,37)
    // Taper the lightweight singlets. Heavyweights wear a straight cut.
    if(v.lean){
      p(m[0],21,50,28,57,32,68,29,79,24,78)
      p(m[0],79,50,72,57,68,68,71,79,76,78)
      p(trim,35,29,50,37,63,29,61,33,50,41,38,34)
    }else if(v.heavy){
      p(ink,17,50,22,43,29,57,26,82,17,79)
      p(m[1],20,50,23,47,30,60,28,80,20,77)
      p(m[3],20,51,24,53,25,65,21,63)
      p(ink,83,50,78,43,71,57,74,82,83,79)
      p(m[0],80,50,77,47,70,60,72,80,80,77)
      p(m[1],36,71,48,74,65,70,55,76,42,76)
    }
    // Each rank has its own piping and contrast panel.
    if(v.id===1||v.id===4){
      for(const x of [24,29])p(trim,x,50,x+2,52,x+3,76,x+1,79)
      for(const x of [70,75])p(trim,x,52,x+2,50,x+1,78,x-1,76)
      if(v.id===4)p(m[0],31,56,66,41,55,61,65,60,41,78,46,66,34,68,48,57)
    }else if(v.id===2||v.id===5){
      p(m[0],23,52,49,61,77,52,75,60,50,71,25,60)
      p(trim,25,56,50,66,75,56,75,59,50,69,25,59)
      p(m[3],25,61,49,72,74,61,74,63,50,74,25,64)
    }else if(v.id===3){
      p(m[0],23,51,69,26,72,40,24,64)
      p(trim,24,61,72,37,72,40,24,64)
    }
    const code=back?(v.team==='fire'?'FIRE':'POLICE'):v.patch
    const base=back?45:43
    if(v.id===3)rect(t,36,base,28,12,m[0])
    text(t,code,50,base+3,1,m[0])
    text(t,code,50,base+2,1,paper)
    if(v.id<2||v.id===3)star(t,50,62,trim)
    rect(t,23,79,54,11,ink)
    rect(t,23,81,54,7,trim);rect(t,23,85,54,2,m[3])
    for(let x=25;x<76;x+=5)rect(t,x,81,1,7,m[4])
    rect(t,43,80,14,9,m[0]);star(t,50,85,sun)
    // Wide stance, continuing under the foreground player when they slip.
    for(const i of [-1,1]){
      t.save()
      t.translate(50,0);t.scale(i,1)
      p(ink,1,102,33,102,44,143,10,143)
      p(b,4,104,31,104,41,143,13,143)
      p(c,7,114,28,112,35,137,25,140,13,137)
      p(ink,0,101,32,97,38,117,4,122)
      p(m[1],0,101,31,101,35,115,5,120)
      p(trim,5,116,34,112,35,115,5,120)
      p(m[3],20,101,30,101,33,112,25,114)
      t.restore()
    }
    p(m[1],23,90,77,90,83,106,16,106)
    p(m[3],24,90,33,90,25,106,18,106)
    p(m[0],38,90,40,98,64,91,58,101,70,98,78,106,31,106)
    p(m[2],22,92,72,91,52,96,34,103)
    p(m[0],28,94,39,96,31,102)
    p(m[3],44,110,51,106,62,111,50,109)
    p(trim,22,90,24,90,19,111,15,112)
    p(trim,75,90,77,90,85,111,81,112)
    star(t,29,102,trim)
    badge(t,v.patch,68,101,16)
    if(wrapped)robe(t,v,back)
  })
}

// Build each upper and lower arm along the two moving joint vectors. A
// wider elbow and a tapered wrist preserve the silhouette under extension.
function segment(g,v,x,y,u,w,r,s,wrapped,lower){
  const dx=u-x,dy=w-y,n=Math.hypot(dx,dy)
  if(n<1)return
  const nx=-dy/n,ny=dx/n
  const [a,b,c,d,e]=wrapped?v.m:v.tone
  const fill=(color,...coords)=>{
    const points=[]
    for(let j=0;j<coords.length;j+=2){
      const pos=coords[j],width=coords[j+1]*(r+(s-r)*pos)
      points.push(Math.round(x+dx*pos+nx*width),Math.round(y+dy*pos+ny*width))
    }
    poly(g,color,...points)
  }
  fill(ink,-.12,-.65,0,-1,.82,-1,1.12,-.75,1.18,.55,.85,1,0,1,-.14,.55)
  fill(a,-.08,-.52,0,-.85,.8,-.84,1.05,-.65,1.1,.5,.8,.87,0,.87,-.07,.45)
  fill(b,-.04,-.5,.04,-.84,.78,-.84,.98,-.54,.85,.4,.62,.67,.05,.73,-.08,.2)
  fill(c,.02,-.3,.2,-.67,.77,-.63,.9,-.1,.77,.42,.28,.66,.08,.55)
  fill(d,.02,.4,.35,.08,.72,.2,.5,.45,.25,.67,.08,.56)
  if(wrapped)fill(v.trim,.17,-.86,.25,-.86,.23,.88,.15,.88)
  else if(lower)fill(e,.08,.41,.3,.25,.23,.46,.1,.54)
}
function shoulder(g,v,x,y,r,wrapped){
  stamp(g,'shoulder'+v.key+wrapped,30,29,x-r,y-r,r/13,false,t=>{
    const [a,b,c,d,e]=wrapped?v.m:v.tone
    const p=(...a)=>poly(t,...a)
    p(ink,2,4,12,0,20,1,28,7,29,17,25,21,12,22,5,19,3,16)
    p(b,0,8,11,2,18,2,26,8,27,18,23,23,15,25,7,21)
    p(c,1,7,12,2,18,3,25,8,25,16,17,21,8,18)
    p(d,2,9,9,3,17,3,23,8,18,7,10,10,6,16)
    p(e,5,7,10,3,17,4,12,5,9,8)
    p(a,20,21,26,15,25,19,21,22,16,23)
    if(wrapped)p(v.trim,5,5,9,3,13,20,10,22)
  })
}
function arm(g,v,i,x,y,strike,back,wrapped,special){
  g.save()
  g.scale(i,1)
  const r=v.heavy?16:v.lean?12:14
  const sx=Math.round(33*v.width),sy=28-Math.round(5*strike)
  const elbow=Math.round(sx+12+(x-sx)*.44-strike*8)
  const highLift=back?Math.max(0,12-y)*strike*.78:0
  const elbowY=Math.round(60+(y-23)*.28-highLift*.66)
  const reach=back ? .28 : .62
  const size=(v.heavy ? 1.04 : v.lean ? .94 : 1)+strike*(reach+(special ? .15 : 0))
  const wrist=y+Math.round((back?12:12-22*strike)*size)
  segment(g,v,sx,sy,elbow,elbowY,r,r-2,wrapped,false)
  shoulder(g,v,sx,sy,r,wrapped)
  segment(g,v,elbow,elbowY,x,wrist,r-1,10,wrapped,true)
  if(strike>.35){
    const c=special?sun:v.m[4],dir=back?1:-1
    for(let j=0;j<3;j++){
      const start=x+7+j*7,top=y+dir*(8+j*4)
      poly(g,c,start,top,start+3,top,start+9,top+dir*(j===1?30:20))
    }
  }
  glove(g,v.team,x-18*size,y-20*size,size,false,strike>.28)
  if(special){
    poly(g,sun,x-8*size,y+12*size,x+9*size,y+9*size,x+9*size,y+12*size,x-7*size,y+15*size)
    star(g,x,y+12*size,paper)
  }
  g.restore()
}

let layer
const clamp=x=>Math.max(0,Math.min(1,x))
const smooth=x=>{const n=clamp(x);return n*n*(3-2*n)}

export function fighter(g,f,cx,cy,back,time,scale=1){
  const {pose,age=0,duration=0,team,side=0,target,guard,special=false,robe:wrapped=false}=f
  const v=fighters[team][f.id??0]
  const hit=pose==='hit',tell=pose==='tell',swing=pose==='punch'||pose==='power'
  const down=pose==='down',rising=pose==='rise'
  // Keep the impact frame aligned with the simulation's glove contact.
  const contact=pose==='power'?10:6
  const strike=swing?smooth(age/contact)*smooth((duration-age)/Math.max(1,duration-contact-3)):0
  const wind=tell?smooth(age/10):swing&&!back&&age<contact?1-strike:0
  const flourish=special&&(tell||swing)?Math.sin(Math.PI*clamp(age/(tell?duration:contact))):0
  const slip=pose==='dodge'?smooth(age/7)*smooth((duration-age)/7):0
  const duck=pose==='duck'?smooth(age/6)*smooth((duration-age)/7):0
  const recoil=hit?smooth(age/3)*smooth((duration-age)/Math.max(1,duration-4)):0
  const drop=down?smooth(age/22):rising?1-smooth((age-8)/Math.max(1,duration-8)):0
  const beat=time*v.rate+v.id*.91+(back?2:0)
  const bounce=Math.round((v.heavy?1.1:v.lean?2.8:1.8)*Math.sin(beat))
  const sway=Math.round((v.key==='kit'?7:v.lean?4:2)*Math.sin(beat*.45))
  const leadHand=v.key==='lex'&&Math.sin(beat*.32)>0?-v.lead:v.lead
  const step=sway+side*(wind*(special?13:8)-strike*5-recoil*14+slip*57)
  const low=duck*45+slip*9+recoil*(target==='body'?10:-3)
  const angle=side*(wind*.07-strike*.07-recoil*.16+slip*.13)+drop*leadHand*.21
  const crouch=drop*(back?81:94)+Math.sin(age*.43)*4*(down&&age<27?drop:0)
  const blink=(Math.floor(time)+v.id*18+21)%149<5
  const look=hit||down&&age<38?'ouch':tell||swing?'rush':blink||down?'blink':'idle'

  const t=layer??=surface(244,286)
  t.clearRect(0,0,244,286)
  t.save()
  t.translate(122,122)
  t.save()
  t.scale(v.width,1)
  body(t,v,back,wrapped)
  t.restore()
  head(t,v,Math.round(step*.24+2*leadHand),-27+bounce+Math.round(10*drop+4*duck),back,look,wrapped)

  function drawArm(i){
    const lead=i===leadHand,active=i===side
    const ext=active?strike:0,charged=active&&special&&(swing||tell)
    const gloveBob=(lead?1:-1)*Math.sin(beat+.7)
    let x=(back?40:38)+(v.heavy?4:v.lean?-3:0),y=back?7:22
    if(!back&&guard){x=guard==='head'?32:19;y=guard==='head'?8:49}
    else if(!back&&!guard&&pose==='idle'){x=46;y=43}
    x+=lead?0:2
    y+=v.guard+(lead?-4:5)+3*gloveBob
    if(pose==='idle'){
      if(v.key==='rae'||v.key==='nia')x+=4*gloveBob
      if(v.key==='dash'||v.key==='jo')y+=lead?6*gloveBob:-3
      if(v.key==='bo'||v.key==='ozzie')x+=lead?1:6
      if(v.key==='max')y+=lead?7:0
      if(v.key==='tess')x-=3*gloveBob
    }
    if(wrapped){
      const salute=lead?Math.max(0,Math.sin(beat*.26)):0
      x=50+5*salute
      y=29+gloveBob*4-37*salute
    }
    if(pose==='block'){x=15;y=-10}
    if(duck){x=29;y=-3}
    if(tell&&active){
      x+=(54+(special?9:0)-x)*wind
      y+=((target==='head'?-7:42)-y)*wind
    }
    if(swing&&active){
      // Begin the return at the actual end of the windup, then snap to
      // the chin or ribs. The near boxer's fist travels up into the ring.
      const follow=back?0:smooth((12-age)/6)
      const startX=follow*(54+(special?9:0))+(1-follow)*x
      const startY=follow*(target==='head'?-7:42)+(1-follow)*y
      const targetY=back?(target==='head'?-68:-27):(target==='head'?51:87)
      x=startX+(11-startX)*ext
      y=startY+(targetY-startY)*ext
    }
    // The signature's path always returns to the scheduled contact point.
    // Hooks, inside crosses and high lifts have distinct anticipation.
    if(charged&&flourish){
      const q=flourish,wave=q*Math.sin(beat*2)
      switch(v.key){
        case 'dash': x+=10*q;y-=3*wave;break
        case 'rae': x+=8*wave;y-=14*q;break
        case 'bo': x-=11*q;y+=18*q;break
        case 'lex': x+=14*wave;y-=6*q;break
        case 'kit': x+=7*q;y+=9*wave;break
        case 'max': x-=11*q;y-=8*q;break
        case 'hank': x+=11*q;y-=16*q;break
        case 'tess': x-=18*q;y-=5*wave;break
        case 'luca': x-=6*q;y-=16*q;break
        case 'nia': x+=9*wave;y+=9*q*Math.cos(beat*2);break
        case 'ozzie': x-=6*q;y+=10*wave;break
        case 'jo': x+=8*q;y+=21*q;break
      }
    }
    if(hit){x+=14*recoil;y+=20*recoil}
    if(drop){
      x+=((lead?57:26)-x)*drop
      y+=((lead?69:38)-y)*drop
    }
    x=Math.round(x);y=Math.round(y)
    arm(t,v,i,x,y,ext,back,wrapped,charged)
    if(tell&&active){
      // Keep high tells below the clock even at full reach.
      const pulse=(age%18)<9,high=target==='head'
      const sx=i*(x+(high?26:0)),sy=high?Math.max(-24,y-7):y-30
      star(t,sx,sy,ink,pulse?2:1)
      star(t,sx,sy-1,sun,pulse?2:1)
      rect(t,sx-1,sy-14,3,5,paper)
      if(charged){
        star(t,sx+(high?3:i*18),sy+(high?15:8),paper)
        star(t,sx-(high?i*9:i*19),sy+(high?23:5),sun)
      }
    }
  }
  drawArm(side===-1?1:-1);drawArm(side===-1?-1:1)
  if(down&&drop>.5){
    for(let i=0;i<3;i++){
      const phase=time*.075+i*2.094
      star(t,Math.round(31*Math.cos(phase)),Math.round(-25+5*Math.sin(phase)),i?sun:paper)
    }
  }
  t.restore()
  // The player is drawn as one translucent layer so overlapping limbs do
  // not darken the opponent's silhouette at the centre of the screen.
  g.save()
  if(back)g.globalAlpha*=.58
  const size=scale*(1-drop*.13)
  const x=cx+step+drop*(back?-18:18),y=cy+low+v.top+bounce+crouch
  // Rotate the fully rasterized cel, never individual scanlines. This keeps
  // the stepped edges solid when slipping or rolling back from a hit.
  g.translate(Math.round(x),Math.round(y))
  if(angle)g.rotate(angle)
  g.drawImage(t.canvas,-Math.round(122*size),-Math.round(122*size),Math.round(244*size),Math.round(286*size))
  g.restore()
}
