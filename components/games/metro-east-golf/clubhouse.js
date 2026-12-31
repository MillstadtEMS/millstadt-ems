// Elmwood's ninth. A low brown gable faces the green, with the paved
// parking area beyond it. Facade details and the carts are original.
export function clubhouse({box,pole,put,shadow,label,grassShadow,canvas,height,pin}){
 const X=21.6,D=pin+6.25,pi=Math.PI;
 // A level foundation spans the bank, including the shaded porch.
 let floor=height(X,D);
 for(let u=-6;u<=11;u++)for(let v=-10;v<=5;v++)
   floor=Math.max(floor,height(X+u,D+v));
 floor+=.085;
 const b=(x,y,d,w,h,l,c,rx=0,ry=0,rz=0)=>box(X+x,floor+y,D+d,w,h,l,c,rx,ry,rz);
 const post=(x,y,d,r,h,c)=>pole(X+x,floor+y,D+d,r,h,c);
 const cream=0xe7ddc2,trim=0xf9f0d8,wood=0x755039,oak=0x986b49,deep=0x372e29,
       pine=0x184839,glass=0x264451,concrete=0xb9b2a3,roof=0x674d39;
 grassShadow(X,D,9.1,7.3,.59);
 grassShadow(X+8,D-5,6.5,6.9,.45);
 b(-.58,-1.15,-.52,11.68,2.18,10.04,0x877c6d);
 b(-.58,-.1,-.52,11.72,.2,10.08,concrete);
 b(0,1.61,0,9.64,3.22,7.8,cream);
 b(0,.37,0,9.68,.74,7.84,0x916046);
 b(0,.757,0,9.73,.09,7.9,0xcdb698);
 // Gable infill and lap siding.
 for(let i=0;i<24;i++){
   const z=.86+i*.168;
   b(0,z,0,9.66,.023,7.823,0xc9bea6);
   if(z>3.18)break;
 }
 for(let k=0;k<11;k++)
   b(0,3.27+k*.14,0,9.62,.143,7.8-k*.703,cream);
 const pitch=Math.atan(.4);
 for(let s of [-1,1]){
   b(0,3.91,s*2.21,10.59,.21,4.82,roof,-s*pitch);
   b(0,3.03,s*4.42,10.62,.24,.108,trim);
   b(0,2.99,s*4.51,10.72,.1,.135,deep);
   for(let i=-11;i<=11;i++)
     b(i*.46,4.03,s*2.21,.025,.046,4.8,0x85654e,-s*pitch);
   for(let k of [-1,1]){
     b(k*5.3,3.9,s*2.21,.105,.245,4.95,trim,-s*pitch);
     b(k*4.83,1.61,s*3.91,.115,3.22,.109,trim);
   }
   b(s*4.85,3.15,0,.13,.15,8.21,trim);
 }
 b(0,4.91,0,10.81,.16,.236,deep);
 for(let x of [1.7,2.3]){
   post(x,4.39,1.4,.103,.9,deep);
   post(x,4.87,1.4,.194,.1,0x9a9992);
 }
 // A covered check-in porch wraps the front corner.
 b(-.55,2.82,-4.79,11.95,.16,1.97,pine,.185);
 b(-.55,2.58,-5.732,12.04,.209,.121,0x12382f);
 b(-5.66,2.82,0,1.98,.16,7.81,pine,0,0,.19);
 b(-6.63,2.58,0,.12,.209,7.92,0x12382f);
 for(let i=-12;i<=12;i++)
   b(-.55+i*.482,2.919,-4.79,.032,.028,1.98,0x376956,.185);
 for(let [x,d] of [[-6.19,-5.26],[-3.44,-5.26],[-.74,-5.26],[2.01,-5.26],[4.93,-5.26],[-6.19,-3.74],[-6.19,-1.46],[-6.19,1.46],[-6.19,3.74]]){
   b(x,1.32,d,.174,2.68,.174,wood);
   b(x,.38,d,.289,.76,.289,oak);
   b(x,.77,d,.344,.111,.344,trim);
   b(x,2.48,d,.41,.174,.41,cream);
 }
 for(let x of [-4.02,-2.61,-1.2,1.65,3.06,4.12]){
   const w=x>4?.79:1.32;
   b(x,1.651,-3.958,w,1.62,.111,trim);
   b(x,1.653,-4.018,w-.139,1.453,.04,glass);
   b(x,2.078,-4.046,w-.17,.565,.019,0x587a87);
   b(x,1.847,-4.071,w-.07,.057,.045,cream);
   b(x,1.653,-4.071,.05,1.497,.045,cream);
   b(x,.843,-4.047,w+.08,.083,.249,trim);
 }
 b(.225,1.22,-3.989,1.36,2.44,.143,pine);
 b(.225,1.558,-4.064,1.063,1.469,.062,glass);
 b(.694,1.011,-4.14,.064,.361,.07,0xb89c5b);
 for(let d of [-2.58,2.58]){
   b(-4.879,1.66,d,.13,1.72,1.99,trim);
   b(-4.952,1.66,d,.04,1.55,1.83,glass);
   b(-4.976,2.01,d,.04,.81,1.796,0x4e7582);
   b(-5,1.66,d,.055,1.619,.059,cream);
   b(-5,1.66,d,.055,.059,1.83,cream);
 }
 b(-4.872,1.238,0,.18,2.477,2.23,pine);
 for(let d of [-.517,.517]){
   b(-4.999,1.512,d,.085,1.582,.815,glass);
   b(-5.066,1.012,d*.37,.073,.393,.056,0xc4ac73);
 }
 for(let i=0;i<3;i++){
   b(-6.61-i*.33,-.49-i*.118,0,.368,.74,2.57,concrete);
   b(.11,-.49-i*.118,-5.71-i*.33,2.49,.74,.368,concrete);
 }
 const sign=canvas(768,150,(c,w,h)=>{
   c.fillStyle='#143b30';c.fillRect(0,0,w,h);
   c.strokeStyle='#d7bf84';c.lineWidth=6;c.strokeRect(7,7,w-14,h-14);
   c.fillStyle='#fff0cb';c.font='bold 91px Georgia';c.textAlign='center';
   c.fillText('ELMWOOD',384,106,680);
 });
 b(-4.89,3.677,0,.16,.808,4.07,deep);
 label(X-4.982,floor+3.677,D,3.998,.767,sign,-pi/2);
 b(-.46,2.69,-5.824,3.721,.754,.098,deep);
 label(X-.46,floor+2.69,D-5.883,3.66,.714,sign);
 // Asphalt with a cast curb, three striped bays and concrete stops.
 b(8.04,-1.24,-4.72,6.68,2.14,11.61,0x827d73);
 b(8.04,-.134,-4.72,6.69,.093,11.62,0x55585a);
 b(8.04,-.039,1.03,6.74,.178,.167,concrete);
 b(11.33,-.039,-4.74,.15,.178,11.65,concrete);
 for(let i=0;i<4;i++){
   const x=5.21+i*1.99;
   b(x,-.081,-1.54,.054,.012,4.31,0xd3cba8);
   if(i<3)b(x+.998,-.006,.267,1.225,.158,.211,concrete);
 }
 // Open golf carts, including the bag racks and club heads at the rear.
 function cart(x,d,paint){
   const part=(u,y,v,w,h,l,c,rx=0)=>b(x+u,y-.087,d+v,w,h,l,c,rx);
   const dark=0x212827;
   part(0,.025,.04,1.37,.035,2.38,0x343838);
   part(0,.33,.08,1.33,.184,2.29,dark);
   part(0,.572,.453,1.329,.481,.88,paint);
   part(0,.612,-.864,1.397,.38,.642,paint,.17);
   part(0,.47,-1.183,1.412,.113,.112,dark);
   part(0,.829,.383,1.231,.141,.511,trim);
   part(0,1.069,.648,1.207,.419,.127,cream,-.154);
   part(0,1.814,-.012,1.519,.103,2.066,trim);
   part(0,1.742,-.012,1.451,.055,1.969,wood);
   part(0,1.209,-.758,1.249,.043,.061,dark);
   part(.33,.817,-.456,.042,.684,.042,dark,.504);
   part(.33,1.104,-.297,.352,.052,.279,dark,.38);
   for(let k of [-1,1]){
     part(k*.601,1.269,-.74,.052,1.051,.057,dark,.181);
     part(k*.58,1.273,.763,.052,1.008,.058,dark);
     part(k*.446,.641,-1.189,.274,.139,.06,0xfff0c1,.171);
     part(k*.441,.639,.92,.19,.081,.04,0xba3c27);
     for(let s of [-1,1]){
       const wheel=(w,r,l,c)=>put('cyl',X+x+k*w,floor+.17,D+d+s*.791,r,l,r,c,0,0,pi/2);
       wheel(.615,.255,.212,dark);
       wheel(.729,.141,.029,0xbdbaac);
       wheel(.746,.074,.032,0x636461);
     }
   }
   if(x<7){
     post(x,.737,d+1.012,.174,.901,0x344c63);
     for(let i=-1;i<=1;i++){
       post(x+i*.094,1.25+i*.052,d+1.024,.014,.447,0xa8a7a2);
       part(i*.094,1.565+i*.052,1.026,.086,.077,.127,deep);
     }
   }
 }
 cart(6.19,-1.051,0x2c674e);
 cart(10.18,-1.206,0xe3d6b7);
 for(let j=0;j<12;j++){
   const x=X-6.946,d=D+(j<6?-1:1)*(1.85+(j%6)*.648);
   shadow(x,d,1.19,1.28);
   put('puff',x,height(x,d)+.396,d,.582,.548,.597,[0x365f32,0x497832,0x508442][j%3]);
 }
}
