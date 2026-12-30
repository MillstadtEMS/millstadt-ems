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

// The back wall spans five lanes. The double pinstripes follow the old
// bowling-center masking unit above the pit, with a separately lit number rail.
export function mural(){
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
      for(let a=0;a<3;a++){
        const x=1330+a*218
        star(c,x,421,100-a*15,'#e9c071',4)
        star(c,x,421,75-a*15,'#fff2c9',4)
      }
      for(let a=0;a<3;a++) star(c,728+92*a,199-a*21,51-a*9,'#f6cb72',4)
      c.restore()
    }
    c.fillStyle='#0c2127'
    c.beginPath(); c.ellipse(0,315,752,301,0,0,Math.PI*2);c.fill()
    c.strokeStyle='#ffb945';c.lineWidth=12;c.stroke()
    c.strokeStyle='#e8482f';c.lineWidth=6;c.beginPath();c.ellipse(0,315,728,282,0,0,Math.PI*2);c.stroke()
    c.textAlign='center'
    c.save()
    c.rotate(-.04)
    c.font='360px Script'
    c.lineJoin='round'
    c.strokeStyle='#923018'; c.lineWidth=24
    c.strokeText('Millstadt',-20,383)
    c.fillStyle='#fff3cb'
    c.fillText('Millstadt',-20,369)
    c.restore()
    c.fillStyle='#ffbf43';c.font='700 95px Condensed'
    c.fillText('L   A   N   E   S',0,503)
    for(const s of [-1,1])star(c,306*s,468,36,'#f05438')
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
    c.font='700 74px Condensed';c.textAlign='center'
    c.fillStyle=index===39?'#ffca52':'#f8e6ca'
    c.fillText(String(index),320,77)
    for(const s of [-1,1]){
      c.save()
      c.translate(320,0);c.scale(s,1)
      for(let i=0;i<3;i++){
        const x=77+i*32
        path(c,index===39?'#ffc243':'#b95739',[[x,51],[x+23,29],[x+37,29],[x+16,51],[x+37,73],[x+23,73]])
      }
      for(let i=0;i<4;i++){
        c.fillStyle=i===0?'#f44c35':'#602c24'
        c.beginPath();c.arc(202+i*22,51,6,0,7);c.fill()
      }
      c.restore()
    }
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
    c.translate(0,h/2)
    c.textAlign='center'
    for(const x of [0,1024,2048]){
      c.save()
      c.translate(x,0)
      if(ems){
        for(const [y,color] of [[72,'#080a0d'],[95,contrast]]){
          path(c,color,[[-512,y+6],[-368,y+6],[-282,y+46],[197,y+46],[382,y-119],[512,y+6],[512,h],[-512,h]])
        }
        if(logo.naturalWidth)c.drawImage(logo,-193,-190,386,386)
        else {
          c.fillStyle='#fff8df'
          c.font='italic 800 112px Condensed, sans-serif'
          c.fillText('EMS',0,82)
        }
        c.fillStyle='#171d24'; c.font='italic 800 67px Condensed';c.fillText('3935',0,208)
        c.fillStyle=contrast
        for(const sign of [-1,1]) {
          c.save();c.translate(sign*283,-80)
          for(let i=0;i<3;i++){rect(c,contrast,-18,-75,36,150);c.rotate(Math.PI/3)}
          for(let i=0;i<3;i++){rect(c,base,-15,-72,30,144);c.rotate(Math.PI/3)}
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
