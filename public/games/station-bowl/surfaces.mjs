// All lane artwork is painted locally so the cabinet needs no network access.
function paint(w, h, draw) {
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  draw(canvas.getContext('2d'), w, h)
  return canvas
}
const rect = (c, fill, ...p) => {c.fillStyle=fill; c.fillRect(...p)}
function path(c, fill, points) {
  c.beginPath()
  for (const [x,y] of points) c.lineTo(x,y)
  c.closePath()
  c.fillStyle=fill
  c.fill()
}
function seed(n) {
  return () => ((n = (Math.imul(n,1664525)+1013904223)>>>0) / 4294967296)
}
function star(c,x,y,r,color,n=5) {
  const points=[]
  for(let i=0;i<n*2;i++){
    const t=Math.PI*i/n, a=i%2?r*.42:r
    points.push([x+a*Math.sin(t),y-a*Math.cos(t)])
  }
  path(c,color,points)
}

export function maple(){
  return paint(1560,3072,(c,w,h)=>{
    const rand=seed(37)
    rect(c,'#bb773b',0,0,w,h)
    for(let i=0;i<39;i++){
      const x=i*40
      for(let y=-rand()*1150;y<h;){
        const l=400+rand()*1180
        const tone=rand()
        rect(c,'hsl('+(31+rand()*5)+' 74% '+(60+tone*13)+'%)',x,y,40,l)
        const wobble=rand()*10
        c.save()
        c.beginPath()
        c.rect(x,y,40,l)
        c.clip()
        for(let j=0;j<82;j++){
          const u=x+rand()*48-4, v=y+rand()*l
          c.strokeStyle=rand()<.5?'#8d380b26':'#fff3cb38'
          c.lineWidth=.35+rand()*1.45
          c.beginPath()
          c.moveTo(u,v)
          c.bezierCurveTo(u+wobble,v+240,u-wobble,v+380,u+4,v+rand()*900)
          c.stroke()
        }
        rect(c,'#5b210b36',x,y,40,2)
        rect(c,'#421b0140',x,y,1.5,l)
        rect(c,'#fffcd953',x+1.5,y,1,l)
        c.restore()
        y+=l
      }
    }
    for(let i=0;i<44000;i++) rect(c,rand()>.5?'#6317000c':'#ffffff12',rand()*w,rand()*h,rand()*3,rand()*41)
  })
}

function circle(c,x,y,r,color){
  c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()
}
function life(c,x,y,r,ink,inner){
  c.save();c.translate(x,y);c.scale(r,r)
  for(const [i,color] of [ink,inner].entries()){
    for(let j=0;j<3;j++){
      rect(c,color,-.27+i*.085,-1+i*.085,.54-i*.17,2-i*.17)
      c.rotate(Math.PI/3)
    }
  }
  rect(c,ink,-.047,-.73,.094,1.46)
  c.beginPath();c.moveTo(-.22,-.51);c.bezierCurveTo(.71,-.46,-.71,.08,.10,.16)
  c.quadraticCurveTo(.35,.24,-.05,.51);c.lineWidth=.078;c.strokeStyle=ink;c.stroke()
  c.restore()
}
// Inward-facing painted fleet panels. The high box, grille guard, yellow
// kick-up, charcoal doors and water tower follow Medic 3935's actual wrap.
function rig(c,logo,side){
  c.save();c.scale(side,1);c.translate(938,142)
  c.lineJoin='round'
  const steel=c.createLinearGradient(0,30,0,320)
  for(const [t,col] of [[0,'#929ea9'],[.28,'#343d47'],[.6,'#161c24'],[.7,'#444a50'],[1,'#0b1118']])steel.addColorStop(t,col)
  c.fillStyle='#051114bd';c.beginPath();c.ellipse(475,347,485,30,0,0,Math.PI*2);c.fill()
  path(c,steel,[[34,252],[59,185],[181,165],[261,68],[391,68],[391,3],[944,3],[944,320],[36,320]])
  path(c,'#f3ee22',[[43,211],[379,211],[397,200],[791,200],[944,52],[944,307],[45,307]])
  path(c,'#090e15',[[397,199],[789,199],[944,47],[944,60],[793,210],[397,210]])
  rect(c,'#b6c4c8',393,2,552,8);rect(c,'#d6dce2',397,305,549,11)
  for(const x of [394,518,751,850,940])rect(c,'#151c23aa',x,14,4,290)
  for(const x of [421,478,667,769,886]){
    rect(c,'#a2acb2',x,21,38,23);rect(c,'#ed4238',x+3,24,32,16)
    rect(c,'#ffdfba',x+4,24,30,5)
  }
  path(c,'#c7dce1',[[202,171],[269,81],[373,81],[373,171]])
  path(c,'#192b35',[[215,164],[275,88],[367,88],[367,164]])
  path(c,'#63909e',[[218,162],[277,88],[347,88]])
  rect(c,'#0a1117',335,183,27,9);rect(c,'#27343a',215,142,39,39)
  rect(c,'#bfc9cc',14,275,123,34);rect(c,'#f7eee7',23,193,25,82)
  rect(c,'#54595f',43,210,46,65);rect(c,'#fff2ca',51,216,29,35)
  rect(c,'#f4bb55',51,257,29,13);rect(c,'#becbd1',236,303,146,9)
  for(const x of [165,755]){
    circle(c,x,303,73,'#111822');circle(c,x,312,62,'#050911')
    circle(c,x,312,39,'#bac2cb');circle(c,x,312,31,'#515863');circle(c,x,312,18,'#ece9e5')
    for(let i=0;i<8;i++)circle(c,x+Math.sin(i*.7854)*27,312+Math.cos(i*.7854)*27,4,'#d1d4d4')
  }
  life(c,456,118,52,'#fbef46','#131a23')
  path(c,'#30373c',[[863,167],[922,167],[916,205],[906,217],[919,302],[912,302],[899,222],[882,222],[870,302],[864,302],[875,216],[866,201]])
  circle(c,892,171,29,'#737878');rect(c,'#394047',856,163,70,8)
  for(const [x,y,r] of [[288,244,41],[628,119,81]]){
    c.save();c.translate(x,y);c.scale(side,1)
    if(logo.naturalWidth)c.drawImage(logo,-r,-r,r*2,r*2)
    c.restore()
  }
  c.save();c.translate(583,272);c.scale(side,1)
  c.fillStyle='#20272e';c.font='italic 800 66px Condensed';c.fillText('3935',0,0)
  c.restore();c.restore()
}

export function mural(logo){
  return paint(4096,600,(c,w,h)=>{
    rect(c,'#123737',0,0,w,h)
    for(let x=0;x<w;x+=20){
      rect(c,'#08141255',x,0,3,h)
      rect(c,'#ffffff15',x+3,0,2,h)
    }
    c.translate(w/2,0)
    for(const dir of [-1,1]){
      c.save()
      c.scale(dir,1)
      const stripes=['#dfa630','#fff1c6','#ef5136','#a53026']
      for(let i=0;i<4;i++){
        const y=i*55
        path(c,stripes[i],[[410,330+y],[920,330+y],[1300,40+y],[2048,40+y],[2048,94+y],[1300,94+y],[920,384+y],[410,384+y]])
      }
      star(c,1930,132,58,'#fff2cd',4)
      for(let a=0;a<3;a++) star(c,728+92*a,199-a*21,51-a*9,'#f6cb72',4)
      c.restore()
    }
    c.textAlign='center'
    for(const side of [-1,1])rig(c,logo,side)
    c.fillStyle='#0a2025'
    c.beginPath();c.ellipse(0,300,827,285,0,0,Math.PI*2);c.fill()
    c.strokeStyle='#ffba4c';c.lineWidth=12;c.stroke()
    c.strokeStyle='#d34e32';c.lineWidth=8;c.beginPath();c.ellipse(0,300,801,264,0,0,Math.PI*2);c.stroke()
    for(let i=0;i<84;i++){
      const a=i*Math.PI/42
      circle(c,812*Math.cos(a),300+275*Math.sin(a),5,'#fff4c1')
    }
    if(logo.naturalWidth)c.drawImage(logo,-704,114,360,360)
    c.save()
    c.translate(142,302);c.rotate(-.05)
    c.font='268px Script'
    c.lineJoin='round'
    c.strokeStyle='#923018'; c.lineWidth=23
    c.strokeText('Millstadt',0,47,930)
    c.fillStyle='#fff3cb'
    c.fillText('Millstadt',0,34,930)
    c.restore()
    c.fillStyle='#ffc84f';c.font='italic 800 112px Condensed'
    c.fillText('EMS   •   MEDIC 3935',97,466,682)
    for(const s of [-1,1])star(c,97+400*s,422,33,'#e55732',4)
    const dust=seed(80)
    for(let i=0;i<95000;i++) rect(c,'#41120218',dust()*w-w/2,dust()*h,2,3)
    const shade=c.createLinearGradient(0,0,0,h)
    shade.addColorStop(0,'#00080ca6');shade.addColorStop(.18,'#00000000')
    shade.addColorStop(.8,'#00000000');shade.addColorStop(1,'#03090870')
    rect(c,shade,-w/2,0,w,h)
  })
}

export function hood(index) {
  return paint(640,102,(c,w,h)=>{
    const bg=c.createLinearGradient(0,0,0,h)
    bg.addColorStop(0,'#444041');bg.addColorStop(.18,'#23272b')
    bg.addColorStop(.84,'#0c1216');bg.addColorStop(1,'#39332c')
    rect(c,bg,0,0,w,h)
    rect(c,'#e6be7860',0,5,w,2)
    rect(c,'#17100f',0,94,w,4)
    c.font='700 84px Condensed';c.textAlign='center'
    c.fillStyle=index===39?'#ffca52':'#f8e6ca'
    c.fillText(String(index),320,81)
    for(const s of [-1,1]){
      c.save()
      c.translate(320,0);c.scale(s,1)
      for(let i=0;i<3;i++){
        const x=77+i*32
        path(c,index===39?'#ffc243':'#b95739',[[x,51],[x+23,29],[x+37,29],[x+16,51],[x+37,73],[x+23,73]])
      }
      rect(c,'#121116',188,29,100,44)
      for(let i=0;i<4;i++){
        rect(c,'#5d413c',194+i*23,34,19,34)
        rect(c,index===39?(s===1?'#40bbdc':'#e84530'):'#833c25',196+i*23,36,15,30)
        rect(c,i===0||index===39?'#fff1d1':'#d67035',197+i*23,39,13,6)
      }
      for(const y of [18,84])circle(c,302,y,4,'#92938f')
      c.restore()
    }
  })
}

// Foreshortened at the foul line. Clear varnish over a dark field lets
// the lettering sit in the wood without competing with the line of aim.
export function inlay(logo){
  return paint(960,512,(c)=>{
    c.globalAlpha=.45
    c.fillStyle='#56311e';c.beginPath();c.ellipse(480,256,463,246,0,0,Math.PI*2);c.fill()
    c.strokeStyle='#fff1bb';c.lineWidth=11;c.beginPath();c.ellipse(480,256,442,228,0,0,Math.PI*2);c.stroke()
    c.globalAlpha=.73
    if(logo.naturalWidth)c.drawImage(logo,119,43,422,422)
    c.fillStyle='#fff4ca';c.textAlign='center';c.font='italic 800 199px Condensed';c.fillText('3935',676,318,300)
    for(const y of [141,354])rect(c,'#ffbe70',547,y,249,12)
  })
}
export function laneMarks(){
  return paint(1024,2048,(c,w,h)=>{
    for(let i=-3;i<=3;i++){
      const x=w/2+i*w*5/39,y=400+Math.abs(i)*95
      path(c,'#482918',[[x,y-73],[x-15,y+48],[x,y+22],[x+15,y+48]])
      c.fillStyle='#523826'
      c.beginPath();c.arc(x,h-118,11,0,7);c.fill()
    }
  })
}

function maltese(c) {
  for(let i=0;i<4;i++){
    c.beginPath();c.moveTo(0,0)
    c.lineTo(-92,-51);c.quadraticCurveTo(-52,-90,-96,-130)
    c.quadraticCurveTo(0,-166,96,-130)
    c.quadraticCurveTo(52,-90,92,-51)
    c.closePath();c.strokeStyle='#ffdd8c';c.lineWidth=9;c.stroke()
    c.fillStyle='#931a11';c.fill()
    c.rotate(Math.PI/2)
  }
  c.fillStyle='#230f0e';c.beginPath();c.arc(0,0,84,0,7);c.fill();c.stroke()
  c.font='700 72px Condensed';c.fillStyle='#ffe39d';c.fillText('3911',0,26)
  c.font='700 40px Condensed';c.fillText('FIRE',0,-100);c.fillText('DIST.',0,130)
}
export function livery(id, logo) {
  // The seam runs down the back of the sphere. The front uses a cylindrical
  // projection centered on the local +Z axis, with the rear repeated on turns.
  return paint(2048,1024,(c,w,h)=>{
    const ems=id===0, fire=id===1
    const base=['#292f35','#cc1b17','#111b29'][id]
    const contrast=['#fbec05','#fff8df','#f1f1e9'][id]
    rect(c,base,0,0,w,h)
    const rand=seed(id+41)
    // Faint marbled pearl under the wrap.
    for(let i=0;i<230;i++){
      const y=rand()*h,amp=140*rand()
      c.beginPath();c.moveTo(0,y)
      c.bezierCurveTo(w*.35,y+amp,w*.58,y-amp,w,y)
      c.lineWidth=1+12*rand()
      c.strokeStyle=i%3?'#cbdafa0a':'#0000000a';c.stroke()
    }
    c.translate(0,h/2)
    c.textAlign='center'
    for(const x of [0,1024,2048]){
      c.save()
      c.translate(x,0)
      if(ems){
        for(const [y,color] of [[72,'#080a0d'],[95,contrast]]){
          path(c,color,[[-512,y+6],[-368,y+6],[-282,y+46],[197,y+46],[382,y-119],[512,y+6],[512,h],[-512,h]])
        }
        if(logo.naturalWidth)c.drawImage(logo,-196,-198,392,392)
        else {
          c.fillStyle='#fff8df'
          c.font='italic 800 112px Condensed, sans-serif'
          c.fillText('EMS',0,82)
        }
        c.fillStyle='#171d24'; c.font='italic 800 76px Condensed';c.fillText('3935',0,212)
        c.fillStyle=contrast
        for(const sign of [-1,1]) {
          c.save();c.translate(sign*283,-80)
          life(c,0,0,81,contrast,base)
          c.restore()
        }
      } else if(fire){
        rect(c,contrast,-512,-512,1024,315)
        rect(c,'#efbc5b',-512,-197,1024,10)
        for(const [y,t] of [[108,6],[124,38],[172,6]]){
          path(c,contrast,[[-512,y],[-300,y],[-200,y-117],[195,y-117],[291,y],[512,y],[512,y+t],[286,y+t],[190,y-117+t],[-195,y-117+t],[-295,y+t],[-512,y+t]])
        }
        c.save();c.translate(0,48);maltese(c);c.restore()
        c.font='700 38px Condensed';c.fillStyle='#ffdd81';c.fillText('MILLSTADT',0,-121)
      } else {
        c.save();c.transform(1,0,-.14,1,0,0)
        c.font='italic 800 153px Condensed';c.fillStyle=contrast;c.fillText('POLICE',0,68)
        c.font='italic 800 51px Condensed';c.fillText('MILLSTADT',0,-51)
        c.restore()
        rect(c,'#2555a4',-512,100,1024,35);rect(c,contrast,-512,92,1024,4)
        rect(c,contrast,-512,139,1024,4)
        c.fillStyle='#d9e3ed';c.font='italic 800 29px Condensed';c.fillText('PROTECT AND SERVE',0,185)
        for(const sign of [-1,1])star(c,sign*300,-10,81,'#e3e9ed',7)
      }
      c.restore()
    }
    const flakes=seed(72)
    for(let n=0;n<49000;n++)rect(c,flakes()>.49?'#ffffff29':'#00000021',flakes()*w,flakes()*h-h/2,1.5,1.5)
  })
}
export const softShadow=()=>paint(128,128,(c)=>{
  const g=c.createRadialGradient(64,64,3,64,64,62)
  g.addColorStop(0,'#130803fe');g.addColorStop(.38,'#170803aa');g.addColorStop(1,'#12080200')
  rect(c,g,0,0,128,128)
})
