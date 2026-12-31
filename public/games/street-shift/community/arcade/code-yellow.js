
(()=>{
'use strict';
const $=id=>document.getElementById(id),canvas=document.querySelector('canvas'),ctx=canvas.getContext('2d',{alpha:false});
ctx.imageSmoothingEnabled=false;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),int=Math.round;
const ink='#0b1422',paper='#fff8d7',gold='#ffda21',mint='#69ffd6',red='#ff594b';
function box(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(int(x),int(y),int(w),int(h))}
const glyphs={
 A:'0e11111f111111',B:'1e11111e11111e',C:'0f10101010100f',D:'1e11111111111e',E:'1f10101e10101f',
 F:'1f10101e101010',G:'0f10101711110e',H:'1111111f111111',I:'0e04040404040e',J:'0702020212120c',
 K:'11121418141211',L:'1010101010101f',M:'111b1515111111',N:'11191915131311',O:'0e11111111110e',
 P:'1e11111e101010',Q:'0e11111115120d',R:'1e11111e141211',S:'0f10100e01011e',T:'1f040404040404',
 U:'1111111111110e',V:'11111111110a04',W:'1111111515150a',X:'11110a040a1111',Y:'11110a04040404',Z:'1f01020408101f',
 0:'0e11131519110e',1:'040c040404040e',2:'0e11010204081f',3:'1e01010e01011e',4:'02060a121f0202',
 5:'1f10101e01011e',6:'0e10101e11110e',7:'1f010204080808',8:'0e11110e11110e',9:'0e11110f01010e',
 '!':'04040404040004','?':'0e110102040004','+':'0004041f040400','-':'0000001f000000','/':'01010204081010',
 '<':'02040810080402','>':'08040201020408',':':'00040000000400','.':'00000000000606',"'":'04040800000000'
};
const fonts=new Map();
function label(s,x,y,c=paper,k=1,align='center',bold=0){
 s=String(s).toUpperCase();
 const key=c+k+':'+bold;
 if(!fonts.has(key)){
  const sheet=document.createElement('canvas'),pitch=6*k+bold;
  sheet.width=96*pitch;sheet.height=k*7;
  const g=sheet.getContext('2d');g.fillStyle=c;
  for(const [ch,hex] of Object.entries(glyphs)){
   for(let j=0;j<7;j++){const n=parseInt(hex.slice(2*j,2*j+2),16);
    for(let i=0;i<5;i++)if(n&(16>>i))g.fillRect((ch.charCodeAt(0)-32)*pitch+i*k,j*k,k+bold,k)}
  }
  fonts.set(key,sheet);
 }
 const pitch=6*k+bold,w=s.length*pitch-k;
 x=int(x-(align==='center'?w/2:align==='right'?w:0));
 for(let i=0;i<s.length;i++){
  const off=(s.charCodeAt(i)-32)*pitch;
  if(off>0)ctx.drawImage(fonts.get(key),off,0,pitch,7*k,x+i*pitch,int(y),pitch,7*k);
 }
}
function ribbon(text,x,y,c=gold,k=1){
 const w=(text.length*6-1)*k+16;
 box(x-w/2,y-4,w,k*7+9,ink);label(text,x,y,c,k);
}
// Integer pixel atlas. The origin of each character stays between its feet.
const sprites = (() => {
  const ink='#11152b',steel='#486183',navy='#253154',silver='#abcee1',ice='#e1f7ff',
    gold='#ffcd27',lemon='#fff76a',amber='#eb801e',orange='#ff573d',red='#bf2142',
    white='#fffcee',teal='#32e4ef',blue='#1b87ca',skin='#ffbd79',shade='#c6634c';
  const colors={k:ink,n:navy,s:steel,d:silver,h:ice,w:white,y:gold,l:lemon,a:amber,
    r:red,o:orange,b:blue,t:teal,p:skin,u:shade,g:'#47d684',e:'#127873',i:'#b4f83d',v:'#ecffb7'};
  const rect=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h)};
  // Compact runs keep the same crisp edges when enlarged for the title.
  function stamp(x,y,rows) {
    for(let j=0;j<rows.length;j++){
      const r=rows[j];
      for(let i=0;i<r.length;){
        let end=i+1;while(r[end]===r[i])end++;
        if(r[i]!=='.')rect(x+i,y+j,end-i,1,colors[r[i]]);
        i=end;
      }
    }
  }
  function at(x,y,dir,w,h){
    ctx.save();ctx.translate(Math.round(x),Math.round(y));ctx.scale(dir,1);
    ctx.translate(-Math.floor(w/2),-h);
  }
  function cross(x,y,c){
    rect(x+1,y,1,3,c);rect(x,y+1,3,1,c);
  }
  const head=[
    '....kkkkkkkk....',
    '..kklyyywwwwk...',
    '.klyyyyywowwk...',
    '.kyyyyywooowk...',
    'kyaaaaaawowwkkk.',
    'kaakkkkkkkkkkyyk',
    '.kkknnpppppppkkk',
    '.knknupplpkkpk..',
    '.kuppuppppkwpk..',
    '.kupupppppkkppk.',
    '..kkupuppppppuk.',
    '....kuuupppwpk..',
    '.....kkkkkkkk...'
  ];
  function medic(x,y,dir,pose,t){
    at(x,y,dir,19,27);
    const running=pose==='run',jump=pose==='jump',fall=pose==='fall';
    const f=running?Math.floor(t*13)%6:0;
    const bounce=running?(f%3===1?1:0):pose==='idle'&&Math.sin(t*3)>0?1:0;
    // Passing, push-off and airborne frames for each leg.
    const feet=jump?[-2,2,5,4]:fall?[-1,0,4,1]:!running?[0,0,0,0]:
      [[-4,1,4,0],[-2,3,1,0],[1,1,-2,0],[4,0,-4,1],[1,0,-2,3],[-2,0,1,1]][f];
    function boot(x,lift,front){
      const y=27-lift;
      const hip=front?9:5;
      rect(Math.min(x,hip),20,Math.abs(x-hip)+5,3,ink);
      rect(Math.min(x,hip)+1,21,Math.abs(x-hip)+3,1,front?steel:navy);
      rect(x,y-6,5,5,ink);rect(x+1,y-6,3,4,front?steel:navy);
      rect(x,y-4,5,1,front?lemon:amber);
      rect(x,y-3,6,3,ink);rect(x+2,y-3,3,1,navy);rect(x+4,y-2,2,1,steel);
    }
    boot(5+feet[0],feet[1],false);boot(9+feet[2],feet[3],true);
    ctx.translate(0,bounce);
    const arm=jump?4:fall?3:running?[3,2,1,0,1,2][f]:0;
    stamp(12,15-arm,[
      'kkk..kk','kyykkttk','kayybttk','.kkkkbk','....kk'
    ]);
    stamp(1,12,[
      '..kkkkkkkkkkk.',
      '.koooklykklyyk',
      'krookkywyywyyk',
      'kroooknnwwnnsk',
      'krookkyywwyyyk',
      'krrooknnwwnnsk',
      'krrrkklywwlyyk',
      '.kkkkknnyynnkk',
      '....kkkkddkkk.',
      '....knnknnnnk.'
    ]);
    cross(1,15,white);
    const ax=jump?0:fall?-1:running?[1,4,7,8,5,3][f]:5;
    stamp(ax,14-(jump||fall?1:0),['..kkkk.','.klyyyk','kyyyyak','kaaaak.','kwwwwk.','kbttbk.','kbbbk..','.kkk...']);
    stamp(3,0,head);
    ctx.restore();
  }
  const gooseHead=[
    '...kkkkk...',
    '..kwwwwwk..',
    '.kwwwwwkwk.',
    '.khwwkkwwk.',
    '.khwwwkwkkk',
    '.kdwhwkkyaak',
    '.kdwhwkkaaak',
    '.kdwhhkkkkk.',
    '.kdwhwk....',
    '.kdwhwk....',
    '.kdwhwk....',
    '.kdwhwk....'
  ];
  function goose(t,boss){
    const beat=Math.sin(t*12),step=beat>0?1:0;
    for(const [a,b] of [[7-step,step],[16+step,1-step]]){
      rect(a,19,3,4,ink);rect(a+1,20,1,3,amber);
      rect(a,21+b,6,2,ink);rect(a+1,21+b,4,1,gold);
    }
    stamp(16,step,gooseHead);
    stamp(0,9,[
      '................kdhwwwk',
      'kkk....kkkkkkkkkkdhwwwk',
      'kwwkkkkwwwwwwwwwwwwwwwk',
      '.kwhhhwwwwwwwwwwwwwwwwk',
      '..kdwwwwwwwwwwwwwwwwwhk',
      '..kdwhwwwwwwwwwwwwwwwhk',
      '...kdhwwwwwwwwwwwwwwhdk',
      '....kdhwwwwwwwwwwwwhdk.',
      '....kkdhhhhhhhhhhhddk..',
      '......kdddddddddddddkk.',
      '.......kkkkkkkkkkkkk...'
    ]);
    stamp(2,beat>.1?8:10,[
      'kk......kkkkk..','khkkkkkkwwwwwk.','.khwwwwwwwwwwhk','..khhwwwdhhhwhk',
      '...kkhwdwwwwhdk','.....kkkdhhddk.','........kkkkk..'
    ]);
    if(boss){
      stamp(15,-4+step,[
        'k....k....k','kyk.klyk.kyk','klyklyyklyk','kyyyyyyyyyk',
        'kyayaoayyak','.klllylllk.','.kkkkkkkkk.'
      ]);
      rect(19,3+step,2,1,ink);rect(21,4+step,2,1,ink);
      rect(22,5+step,1,1,orange);
      stamp(16,10,['kkkkkkk','koorork','krryrrk','kkkyykk','..kkk..']);
    }
  }
  function enemy(kind,x,y,dir,t){
    if(kind==='goose'||kind==='boss'){
      at(x,y,dir,0,0);
      if(kind==='boss')ctx.scale(2,2);
      ctx.translate(-14,-24);goose(t,kind==='boss');
    } else if(kind==='germ'){
      at(x,y,dir,20,18);
      const wobble=Math.sin(t*9)>0?1:0;
      for(let i=0;i<8;i++){
        const a=(i+t*.55)*Math.PI/4;
        const u=8+Math.round(8*Math.cos(a)),v=7+Math.round(7*Math.sin(a));
        rect(u,v,4,4,ink);rect(u+1,v+1,2,2,i%2?colors.i:colors.g);
      }
      stamp(2,1+wobble,[
        '.....kkkkkk.....','...kkiiiiiikk...','..kivviiiiiigk..','.kivviiiiiigggk.',
        '.kiiikiiiiiiigk.','kiggiikiiikkgigk','kiggkkkgggkkkggk','kgigwwkkgkkwwggk',
        'kgigkkkgggkkkgek','kgigggggggggggek','.kgggkkkkkkggek.','.keggkwkkwkgeek.',
        '..keeekkkkeeek..','...kkeeeeeekk...','.....kkkkkk.....'
      ]);
    } else {
      at(x,y,dir,32,21);
      const shake=Math.floor(t*14)%2;
      for(const u of [5,21]){
        rect(u,16,6,4,ink);rect(u+1,15,4,6,ink);
        rect(u+1,17,4,2,steel);rect(u+2,16+shake,2,2,ice);
      }
      rect(5,13,22,3,ink);rect(6,14,20,1,silver);
      for(let i=0;i<8;i++){
        for(const a of [5+2*i,23-2*i]){
          rect(a,6+i,4,2,ink);rect(a+1,i+6,2,1,gold);
        }
      }
      ctx.translate(0,shake);
      rect(0,1,29,7,ink);rect(2,0,11,2,ink);rect(2,1,10,3,white);
      rect(12,2,16,3,orange);rect(2,3,10,2,ice);
      rect(1,5,30,2,ink);rect(2,5,25,1,silver);
      stamp(18,1,['kk..kk','kwkkwk','kkrrkk']);
      rect(28,0,4,4,ink);rect(29,1,2,2,teal);
    }
    ctx.restore();
  }
  const icons={
    aed:['....kkkkkkk....','....kwwwwwk....','.kkkkkkkkkkkkk.','koowwwwwwwwwwok','kowwooorwoorwok',
      'kowoooolloorwok','kowoooylloorwok','kowrooyyllorwok','kowwrooolorwwok','kowwwrolyrwwwok','kowwwwrlrwwwwok',
      'kowwwwwrwwwwwok','kroowwwwwwwwoak','.krrrrrrrrrrrk.','..kkkkkkkkkkk..'],
    coffee:['..kkkkkkkkk....','.kwwwwwwwwwk...','kdddddddddddk..','kkkkkkkkkkkkk..','.kwhhhhhhwkkkk.',
      '.kwwwwwwwdkwdwk','.krrooorork.kwk','.krooowrork.kwk','.krowwwwookkdwk','.krooowrorkwwk.',
      '.krrroorrrkkk..','..kwwwwwdk.....','..khhhhhdk.....','...kkkkkk......'],
    life:['..kkkk...kkkk..','.koooak.kaoook.','kowwookkkoooook','kowoooooooooook','koooooowooooook','koooooowooooork',
      'krooowwwwwoorrk','.kroooowooorrk.','..krooowooork..','...krooooork...','....krooork....','.....krork.....','......krk......','.......k.......'],
    star:['......kkk......','......klk......','.....klllk.....','.....klyyk.....','kkkkklyyyakkkkk',
      'kwwlllyyyyyyyak','.klllyyyyyyaak.','..klyyyyyyaak..','...kyyyyyaak...','...klyyyyayk...','..klyyaayyyak..',
      '..klyakkkyyak..','..kakk...kkak..','..kk.......kk..']
  };
  function pickup(kind,x,y,t){
    at(x,y,1,15,15);
    stamp(0,0,icons[kind]);
    if(kind==='star'){
      if(Math.sin(t*7)>.25)cross(4,4,white);
      rect(7,6,1,3,amber);rect(7,6,1,1,lemon);
    } else if(kind==='coffee'){
      rect(Math.sin(t*8)>0?4:5,-3,1,2,white);rect(8,-2,1,1,ice);
    }
    ctx.restore();
  }
  function patient(x,y,t){
    at(x,y,1,26,20);
    const nod=Math.sin(t*3)>.15?1:0;
    stamp(1,1+nod,[
      '...kkkkkk..','..kuuuuuuk.','.kuuwwwwwkk','kkuuwowwwpk','kunuwowwppk',
      'kupppppkkpk','kuupupupppk','.kkupuppuuk','...kuupppk.','...kkkkkk..'
    ]);
    stamp(0,10,[
      '..kkkkkkkk...kkkkkkkkkk...', '.kbbtttttbkkktttttttttbk..','kbbtttwwttbbttddddddttbbkk',
      'kbttwwttwttbttttttttttbbsk','kbbtwwwwwttbbbbbbbbbbbbsdk','kkkkkkkkkkkkkkkkkkkkkkkkkk',
      '.kddddddddddddddddddddddk.','.kkkkkkkkkkkkkkkkkkkkkkkk.','...knk..............knk...','...kkk..............kkk...'
    ]);
    stamp(9,6+nod,['..kkk','.kppk','.kupk','kttk.','kbtk.','kkk..']);
    ctx.restore();
  }
  // M3935 passenger side, including the illustrated water tower and rear upsweep.
  function truck(x,y,t){
    at(x,y,1,108,55);
    const flash=(Math.floor(t*6)%4),yellow='#fff32e',cab='#383b4a';
    rect(1,2,64,47,ink);rect(3,1,60,2,ink);
    rect(2,4,62,42,cab);rect(2,3,62,1,silver);rect(2,4,62,1,steel);
    rect(2,25,62,21,yellow);rect(2,24,62,1,ink);
    for(let i=0;i<17;i++){
      rect(2+i,8+i,1,17-i,yellow);rect(2+i,7+i,1,2,ink);
    }
    rect(2,44,62,2,gold);
    rect(1,46,65,2,silver);rect(0,46,5,3,ink);rect(1,47,3,1,white);
    for(const u of [3,28,34,59])rect(u,1,2,1,gold);
    function lamp(u,v,on,hot){
      rect(u,v,7,4,ink);rect(u+1,v+1,5,2,on?hot:hot===orange?red:blue);
      if(on){rect(u+2,v+1,3,1,white);rect(u+3,v-1,1,5,white);rect(u,v+1,7,1,white)}
    }
    lamp(3,5,flash===0,orange);lamp(20,5,flash===1,teal);lamp(40,5,flash===2,orange);lamp(56,5,flash===3,teal);
    stamp(4,21,[
      '...k...','..ksk..','.kdddk.','khhdddk','kdsssdk','khhdddk','kddddsk','ksssnsk','.kddsk.','.knssk.',
      '.knksk.','.knksk.','.ksssk.','.knksk.','.knksk.','kssnssk','k..k..k','k..k..k','k..k..k','k..k..k'
    ]);
    stamp(16,9,['w...w.w.w...w..','ww.ww.w.w...w..','w.w.w.w.www.www']);
    stamp(13,13,['www.www.www.ww..www','.ww..w..www.w.w..w.','ww...w..w.w.ww...w.']);
    stamp(17,17,[
      'yyyy.y...y.yyyy','y....yy.yy.y...','yyy..y.y.y.yyyy','y....y...y....y','yyyy.y...y.yyyy'
    ]);
    for(const u of [13,32,46,60])rect(u,26,1,18,'#deaa25');
    rect(33,10,12,15,ink);rect(34,11,10,11,navy);rect(34,11,10,1,steel);
    for(let j=0;j<4;j++)rect(37-j,12+j,3,1,steel);
    rect(33,24,12,1,silver);rect(34,26,1,3,ink);
    stamp(48,11,[
      '....yyy....','....yny....','yy..yny..yy','yny.ywy.yny','.ynnnwnnny.','..ynwwwny..',
      '.ynnnwnnny.','yny.ywy.yny','yy..yny..yy','....yny....','....yyy....'
    ]);
    stamp(35,31,['kkk.kkk.kkk.kkk','..k.k.k...k.k..','kkk.kkk.kkk.kkk','..k...k...k...k','kkk.kkk.kkk.kkk']);
    for(const u of [3,29,55]){rect(u,29,4,2,amber);rect(u+1,29,2,1,white)}
    rect(65,13,16,35,ink);rect(66,15,15,30,cab);rect(67,14,13,1,steel);
    for(let j=0;j<13;j++){
      rect(78,14+j,4+Math.floor(j*.64),1,ink);
      rect(78,15+j,3+Math.floor(j*.64),1,cab);
    }
    rect(68,16,10,10,ink);rect(69,17,9,8,navy);
    for(let j=0;j<8;j++)rect(77,17+j,2+Math.floor(j*.6),1,navy);
    for(let j=0;j<5;j++)rect(74-j,17+j,3,1,steel);
    rect(80,26,21,22,ink);rect(85,27,17,19,cab);
    rect(67,29,36,17,yellow);rect(67,28,34,1,ink);rect(80,29,1,15,amber);
    rect(67,45,36,2,gold);rect(65,47,17,2,ink);rect(65,47,16,1,silver);
    rect(67,30,3,1,ink);rect(79,24,6,3,ink);rect(80,23,4,1,silver);
    stamp(70,32,['...k...','..ksk..','.kdddk.','ksssssk','ksdhhsk','ksssssk','.ksdsk.','.ksssk.','kkknkkk']);
    lamp(66,10,flash%2===0,orange);lamp(73,10,flash%2===1,teal);
    rect(96,28,9,16,ink);rect(97,30,6,11,silver);
    for(const j of [30,33,36,39])rect(97,j,6,1,white);
    rect(96,34,8,2,amber);rect(103,31,3,13,ink);rect(104,32,1,10,silver);
    rect(99,42,9,6,ink);rect(99,43,8,3,silver);rect(99,43,8,1,white);
    for(const u of [22,88]){
      rect(u-10,40,20,7,ink);rect(u-8,38,16,3,ink);rect(u-6,37,12,1,ink);
      stamp(u-8,39,[
        '....kkkkkkkk....','..kksssssssskk..','.kksnnnnnnnnskk.','.ksnnnddddnnnsk.',
        'ksnnddwwwwddnnsk','ksnndskddksdnnsk','knndwksssskwdnnk','knndwdshhsdwdnnk',
        'knndwdshhsdwdnnk','knnddksssskddnnk','knnndskddksdnnnk','knnnddddddddnnnk',
        '.knnnnddddnnnnk.','.kknnnnnnnnnnkk.','..kknnnnnnnnkk..','....kkkkkkkk....'
      ]);
    }
    ctx.restore();
  }
  return {medic,enemy,pickup,truck,patient};
})();
// Layers are painted once per location. All scrolls move in whole source pixels.
const drawBackdrop=(()=>{
  let key='',sky,clouds,hills,street,ink,seed;
  const random=n=>(seed=seed*16807%2147483647)*n/2147483647|0;
  function canvas(w){
    const c=document.createElement('canvas');
    c.width=w;c.height=270;ink=c.getContext('2d');return c;
  }
  function box(x,y,w,h,color){
    ink.fillStyle=color;ink.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));
  }
  function oval(x,y,w,h,c){
    for(let j=-h;j<=h;j++){
      const r=Math.round(w*Math.sqrt(1-j*j/((h+.45)**2)));
      box(x-r,y+j,2*r+1,1,c);
    }
  }
  function line(x,y,u,v,c,k=1){
    const n=Math.max(Math.abs(x-u),Math.abs(y-v),1);
    for(let i=0;i<=n;i++)box(x+(u-x)*i/n,y+(v-y)*i/n,k,k,c);
  }
  const font={A:'25755',C:'34443',D:'65556',E:'74647',F:'74644',G:'34553',I:'72227',
    L:'44447',M:'57755',O:'25552',S:'34216',T:'72222',V:'55552',2:'61247',3:'61216',5:'74616',6:'34757',9:'75716'};
  function type(word,x,y,c,curve=0){
    const mid=(word.length-1)/2;
    [...word].forEach((ch,i)=>{
      const dy=Math.round((i-mid)**2*curve);
      if(font[ch])for(let j=0;j<5;j++)for(let u=0;u<3;u++)
        if(font[ch][j]&(4>>u))box(x+(i-mid)*4+u-1,y+j+dy,1,1,c);
    });
  }
  function paint(scene,weather){
    seed=936;
    const dark=weather==='night',ice=weather==='ice',wind=weather==='tornado',dusk=weather==='sunset',
      rural=scene==='farm',water=scene==='river',park=scene==='park',
      trim=ice?'#f8fdff':'#ffe8bb',slate='#49637d',steel='#7695a5',brick='#ba6956',
      leaf=ice?['#6793ad','#8bb9cc','#d4f4f9','#f4ffff']:['#337c70','#4ba273','#84c36a','#badc68'],
      [zenith,high,low,rim,lit,shade,haze,far,near]=({
        clear:['#4eb1e4','#67c6ec','#94dcf1','#ffeaba','#fffce0','#c5edf2','#ffe1b3','#96c6bc','#69ada3'],
        sunset:['#ab6776','#e78069','#f7a358','#ffe797','#ffe9a8','#ee9371','#ff9860','#d0806d','#996975'],
        night:['#152b4a','#203d61','#365875','#65879a','#7994a5','#47637c','#25486b','#44617c','#304966'],
        ice:['#71aec5','#8dcddc','#c3edf4','#fafffe','#ffffff','#e2fcff','#a7cce0','#b5d9e4','#88b6ca'],
        tornado:['#415961','#596f70','#859b89','#dddba1','#6b837d','#4d656a','#819498','#84958a','#547a76']
      })[weather]||[];
    const panes=()=>dark||dusk?(random(3)?'#ffdc8d':'#435470'):'#91c9d6';
    function mist(amount){
      ink.globalCompositeOperation='source-atop';ink.globalAlpha=amount;
      box(0,0,ink.canvas.width,270,haze);
      ink.globalAlpha=1;ink.globalCompositeOperation='source-over';
    }
    sky=canvas(480);
    box(0,0,480,270,zenith);box(0,52,480,220,high);box(0,98,480,182,low);box(0,132,480,145,rim);
    if(dark)for(let i=0;i<112;i++)box(random(480),random(136),1,1,i%3?'#95d0de':'#f8f3d8');
    if(!wind){
      const sx=scene==='station'?244:rural?250:154,sy=dusk?97:64;
      oval(sx,sy,dusk?29:17,dusk?29:17,dark?'#ffffce':'#fff5b8');
      if(dark){oval(sx-6,sy-4,13,13,high);box(sx-10,sy-17,12,5,zenith)}
      else oval(sx,sy,dusk?25:14,dusk?25:14,'#fffedf');
    }
    clouds=canvas(800);
    function cloud(x,y,r){
      const lobes=[[0,0,27,5],[-11,-3,10,7],[1,-7,11,10],[13,-4,8,6],[-21,0,9,4]];
      for(let i=0;i<2;i++)for(const [a,b,w,h] of lobes)
        oval(x+a*r+i*2,y+b*r-i*3,Math.floor(w*r),Math.floor(h*r),i?lit:shade);
      box(x-37*r,y+1,66*r,2,lit);
      box(x-41*r,y+6*r,17*r,1,shade);
    }
    for(const [x,y,r] of [[71,76,1.8],[206,99,.9],[321,67,1.4],[433,101,1.3],[550,63,1.6],[709,93,2.1]]){
      cloud(x,y,r);box(x+22*r,y-7,13,2,lit);
    }
    for(let i=0;i<23;i++)box(random(753),110+random(20),8+random(37),1+random(2),lit);
    if(wind)for(let x=0;x<900;x+=27)oval(x,13,48,34+random(14),shade);
    hills=canvas(960);
    for(let x=0;x<960;x+=3){
      const y=147+7*Math.sin(x*Math.PI/120)+5*Math.sin(x*Math.PI/48);
      box(x,y,3,70,far);box(x,y-random(5),3,7,far);
    }
    for(let x=0;x<960;x+=6){
      const y=158+6*Math.sin(x*Math.PI/80);
      box(x,y,6,54,near);oval(x,y,6,random(9)+1,near);
    }
    // Local skyline, the Tin Man and its four braced legs.
    function tower(x,y){
      const steel='#7994aa',metal='#b6cfda',white='#eff4e8',text='#324f6c';
      for(const d of [-1,1]){
        line(x+d*19,y+64,x+d*26,184,steel,4);
        line(x+d*18,y+64,x+d*25,184,white);
        line(x+d*21,y+78,x-d*23,163,steel);
        line(x+d*21,y+80,x-d*23,164,metal);
      }
      box(x-4,y+64,8,120-y,steel);box(x+1,y+68,2,116-y,metal);
      oval(x,y+62,23,18,steel);oval(x+4,y+62,18,16,metal);
      box(x-23,y+8,47,56,steel);box(x-19,y+8,42,56,'#99b8c9');
      box(x-12,y+8,34,56,metal);box(x+7,y+8,13,56,'#d7e5e2');box(x+13,y+8,5,56,white);
      for(const z of [11,24,45,58])box(x-23,y+z,47,1,'#8daab8');
      for(let i=0;i<=11;i++){
        box(x-i*2.4,y+i,i*4.8+1,1,steel);box(x-i*.25,y+i,i*2.3+1,1,metal);
      }
      box(x-27,y+11,55,2,slate);box(x-2,y-3,5,4,steel);box(x,y-7,1,5,slate);box(x-1,y-7,3,2,'#ea735d');
      type('VILLAGE OF',x,y+27,text,.12);type('MILLSTADT',x,y+37,text,.08);
      box(x-26,y+64,53,3,steel);box(x-27,y+63,55,1,white);box(x-26,y+57,53,1,white);
      for(let i=-26;i<=26;i+=4)box(x+i,y+57,1,7,white);
    }
    tower(water?420:park?316:369,wind?59:51);
    for(const x of (rural?[574]:[park?16:181,692])){
      box(x,135,18,44,near);
      for(let i=0;i<=22;i++)box(x+9-i/2,113+i,i+1,1,near);
      box(x+8,108,2,7,near);box(x+5,111,8,1,near);
      box(x-20,151,20,21,near);box(x+6,138,6,9,far);
    }
    for(let x=0;x<960;x+=10)oval(x,178,13,7+random(9),near);
    for(const x of [46,506,803]){
      for(let j=0;j<3;j++){
        box(x+18*j,136+6*j,16,38,near);oval(x+18*j+8,136+6*j,8,6,near);
      }
    }
    mist(dark?.17:wind?.2:.23);

    street=canvas(1152);
    function tree(x,y,h){
      const r=Math.round(h*.27),cy=y-h+r;
      oval(x-5,y+1,r+2,2,'#638875');box(x-2,cy,5,h-r,'#665e5c');box(x+1,cy,2,h-r,'#968061');
      for(const s of [-1,1])line(x,y-h*.23,x+r*s,cy+4,'#665e5c',2);
      oval(x,cy,r,r,leaf[0]);
      for(let j=0;j<16;j++){
        const a=Math.PI*j/8,u=x+Math.cos(a)*r*.77,v=cy+Math.sin(a)*r*.78;
        const d=Math.ceil(r*.25)+random(5);
        oval(u,v,d,d,leaf[0]);
      }
      for(let j=0;j<23;j++){
        const a=j*2.4+x*.17,d=Math.sqrt(j/23)*r*.91,u=x+d*Math.cos(a),v=cy+d*Math.sin(a)-2;
        const z=Math.ceil(r*.22)+random(4);
        oval(u,v,z,z,leaf[v<cy?2:1]);oval(u+1,v-2,z-1,z-2,leaf[v<cy?3:2]);
        box(u-z+2,v-3,3,1,leaf[v<cy?2:1]);
        box(u+z-1,v-4,2,2,leaf[v<cy?3:2]);
      }
    }
    function roof(x,y,w,h,c){
      for(let i=0;i<h;i++){
        const k=Math.round(i*w/(2*h));box(x+w/2-k,y-h+i,k*2+1,1,c);
      }
      box(x,y,w,2,trim);
    }
    function windowPane(x,y,w,h){
      box(x-1,y-1,w+2,h+3,trim);box(x,y,w,h,slate);
      box(x+1,y+2,w-2,h-3,panes());box(x+w/2,y,1,h,slate);box(x,y+h*.45,w,1,slate);
    }
    function house(x,y,w,num){
      const color=['#efcd91','#b67456','#d7dfcc','#76a9ab'][num%4],h=num%2?39:29;
      box(x,y-h,w,h,color);box(x+3,y-h-14,6,18,brick);
      roof(x-5,y-h,w+10,15,ice?trim:slate);
      box(x,y-h+2,w,3,'#967961');box(x+w/2-5,y-20,10,20,slate);
      for(const u of [x+3,x+w-14])windowPane(u,y-h+7,10,13);
      box(x+w/2-3,y-17,6,6,panes());box(x+w/2-8,y-2,16,3,trim);
    }
    function bay(){
      box(33,126,203,67,brick);box(34,177,202,16,'#c9b598');
      for(let i=0;i<90;i++)box(34+random(195),127+4*random(12),5,2,i%2?'#ab5f53':'#cb7f61');
      for(let i=0;i<21;i++)box(56-i*1.4,105+i,155+i*2.8,1,ice?trim:slate);
      box(26,124,216,4,trim);box(29,128,210,3,'#874e4c');
      box(65,106,7,14,steel);box(63,105,11,2,slate);box(204,90,2,27,slate);
      for(let i=0;i<3;i++){
        const x=206+i*6,y=91+(i===1?1:0);
        box(x,y,6,9,'#c45d4c');for(let j=0;j<4;j++)box(x,y+j*2+1,6,1,trim);
      }
      box(206,91,7,5,slate);box(207,92,1,1,trim);box(210,94,1,1,trim);
      box(99,114,74,13,'#3d6071');box(100,115,72,1,trim);type('MILLSTADT EMS',136,118,'#fff2ce');
      for(const [x,id] of [[97,'3935'],[166,'3926']]){
        box(x-2,137,61,56,'#964d45');box(x,139,57,54,'#eedeca');
        box(x+2,140,53,53,'#f9f4dc');
        for(let j=0;j<10;j++)box(x+2,142+j*5,53,1,'#c6cfc0');
        const c='#35769b';
        box(x+23,152,8,24,c);line(x+16,157,x+34,168,c,5);line(x+16,168,x+34,157,c,5);
        box(x+27,155,1,18,trim);box(x+26,154,3,2,trim);for(let i=0;i<13;i++)box(x+27+Math.round(2*Math.sin(i)),157+i,2,1,trim);type(id,x+27,181,slate);
      }
      box(48,148,31,45,'#d9c9b8');box(51,150,25,43,slate);
      windowPane(53,153,20,17);box(63,170,1,23,steel);
      for(const u of [39,82])box(u,149,5,44,trim);
      roof(33,148,60,12,trim);box(33,149,60,3,slate);
      for(const u of [87,156,226])box(u,139,5,4,'#fff1bc');
    }
    box(0,177,1152,93,leaf[1]);
    if(rural){
      for(const x of [312,695,1012]){
        for(const sign of [-1,1]){
          line(x,120,x+sign*11,187,slate,2);
          line(x+sign*6,151,x-sign*10,180,steel);
        }
        for(let j=0;j<12;j++){
          const a=j*Math.PI/6;
          line(x,120,x+20*Math.cos(a),120+20*Math.sin(a),steel);
          line(x+12*Math.cos(a),120+12*Math.sin(a),x+19*Math.cos(a),120+19*Math.sin(a),trim,3);
        }
        oval(x,120,3,3,brick);
      }
      for(const x of [39,448,756]){
        oval(x+12,119,12,10,slate);box(x,119,24,73,'#e5d6b7');
        for(let v=0;v<64;v+=6)box(x,119+v,24,1,'#bfae9b');
        box(x,119,7,67,'#aeaaaa');box(x+20,119,2,67,trim);
        box(x+14,146,102,45,brick);roof(x+9,146,112,27,ice?trim:slate);
        box(x+46,156,37,35,trim);box(x+48,158,33,33,'#aa5350');
        line(x+48,158,x+80,190,trim,2);line(x+80,158,x+48,190,trim,2);
        windowPane(x+58,136,12,11);
      }
      box(0,190,1152,29,ice?trim:'#dfaf4f');
      for(let x=0;x<1152;x+=5){
        const y=179+random(13);box(x,y,2,210-y,'#aa9848');
        line(x,y+10,x+6,y+4,'#d0c557',2);box(x-1,y-4,3,8,trim);
      }
    }else if(water){
      box(0,170,1152,60,ice?'#c8f1f3':'#77bed1');
      for(let i=0;i<192;i++)box(random(1130),170+random(45),3+random(18),1,[low,near,lit][i%3]);
      for(const x of [13,582]){
        for(let j=x;j<x+336;j+=84){
          box(j,149,9,35,steel);box(j-2,147,13,7,slate);
          for(const u of [j,j+84])line(u,148,j+42,111,'#b4785d',3);
          box(j+42,111,2,38,'#ba8166');
        }
        box(x+42,111,254,3,'#b4785d');box(x,148,337,6,slate);box(x,146,337,2,trim);
      }
    }else if(park){
      for(const x of [88,657]){
        box(x,114,4,81,steel);box(x-13,108,30,10,slate);
        for(let j=0;j<6;j++)box(x-11+j*4,110,3,5,trim);
        const q=x+114;
        box(q-13,118,27,61,trim);roof(q-13,118,27,27,brick);
        for(const u of [-1,1]){
          line(q+u*9,159,q+u*24,190,brick,6);box(q+u*12,118,2,57,brick);
        }
        for(let i=0;i<3;i++){
          oval(q,129+i*18,6,6,steel);oval(q,129+i*18,4,4,slate);
          box(q-17,135+i*18,35,3,brick);
        }
        line(q+18,153,q+67,192,trim,4);box(q+66,192,12,4,trim);
      }
      for(let x=0;x<1152;x+=18)box(x,183,2,17,steel);
      box(0,183,1152,2,trim);
      for(const x of [352,845]){
        for(let j=0;j<5;j++)box(x+9+j*10,151,3,39,trim);
        box(x+3,164,55,2,brick);box(x,184,63,5,slate);
        roof(x,151,63,20,ice?trim:brick);box(x+30,126,2,6,slate);
      }
    }else{
      for(let i=0;i<12;i++){
        const x=15+i*95;
        if(scene==='station'&&i<3)continue;
        if(i%4===0||i%4===1){
          const y=i%2?117:127;
          box(x,y,91,191-y,i%2?'#c98565':'#e2b978');box(x-2,y,95,3,trim);
          box(x,y+4,91,3,'#ad6c51');
          for(let j=0;j<4;j++)windowPane(x+j*21+5,y+11,14,19);
          windowPane(x+5,164,55,24);box(x+69,163,14,29,slate);
          const awning=['#b6574f','#508b81','#a47651'][Math.floor(i/4)];
          for(let j=0;j<14;j++){
            const u=x+7*j-3,c=j%2?trim:awning;
            box(u,158,7,7,c);oval(u+3,165,3,2,c);
          }
          for(const u of [x+8,x+36])line(u,181,u+10,170,trim);
          box(x+73,168,7,10,panes());
        }else house(x,191,72,i);
      }
      if(scene==='station')bay();
      box(0,192,1152,34,'#b8afa5');box(0,195,1152,22,'#8c9b9d');
      for(let x=0;x<1152;x+=48)box(x,204,24,2,trim);
    }
    for(const x of [8,266,438,562,729,804,1007,1111]){
      tree(x,199,48+random(33));tree(x+23,201,37+random(15));
    }
    for(let x=0;x<1152;x+=8){
      if(scene==='station'&&x>47&&x<230)continue;
      let y=215-random(8);oval(x,y+5,10,8,leaf[0]);oval(x,y,9,5,leaf[1]);
      oval(x+2,y-3,6,3,leaf[2]);
    }
    box(0,218,1152,52,slate);box(0,230,1152,40,'#354e68');box(0,246,1152,24,'#23354e');
    mist(dark?.49:dusk?.26:wind?.32:ice?.24:.14);
  }

  function scroll(layer,x){
    const start=((Math.floor(x)%layer.width)+layer.width)%layer.width;
    ctx.drawImage(layer,-start,0);
    if(start+480>layer.width)ctx.drawImage(layer,layer.width-start,0);
  }
  function funnel(t){
    const previous=ctx.fillStyle;ink=ctx;
    for(let i=0;i<59;i++){
      const v=i/58,cx=225+26*Math.sin(t*.38)+21*Math.sin(v*4+t*.74),
        w=Math.round(5+50*(1-v)**2+2*Math.sin(v*16-t*5)),y=32+i*2;
      box(cx-w,y,w*2,2,'#354955');
      box(cx-w*.86,y,w*1.35,2,'#495d65');
      box(cx+w*.49,y,w*.39,2,'#718080');
      const a=i*.49-t*6;
      box(cx+Math.sin(a)*w-w*.24,y,w*.52,1,'#81908c');
    }
    ctx.fillStyle=previous;
  }
  return function drawBackdrop(cameraX,t,scene,weather){
    const next=scene+'-'+weather;
    if(key!==next){paint(scene,weather);key=next}
    ctx.drawImage(sky,0,0);
    scroll(clouds,cameraX*.05-t*(weather==='tornado'?21:3));
    if(weather==='tornado')funnel(t);
    scroll(hills,cameraX*.14);scroll(street,cameraX*.36);
  };
})();
// A two-pixel dark lip marks contact with every surface. The face below it
// identifies the district, while moving and breakable parts keep their colors.
const {drawTerrain,drawScenery}=(()=>{
 let g,back,place;
 const night='#0b1422',cream='#fff2c0',sun='#ffce32',aqua='#76ffda',snow='#f4ffff';
 function r(x,y,w,h,c){
  g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));
 }
 function line(x,y,X,Y,c,k=1){
  const n=Math.max(1,Math.ceil(Math.max(Math.abs(X-x),Math.abs(Y-y))));
  for(let i=0;i<=n;i++)r(x+(X-x)*i/n,y+(Y-y)*i/n,k,k,c);
 }
 function ellipse(x,y,w,h,c){
  for(let i=-h;i<=h;i++){
   const v=Math.round(w*Math.sqrt(1-(i/(h+.3))**2));
   r(x-v,y+i,v*2+1,1,c);
  }
 }
 function bolt(x,y){
  r(x-1,y-1,4,4,night);r(x,y,2,2,'#8ba6af');r(x,y,2,1,cream);
 }
 function chevron(x,y,d,c){
  for(let i=-3;i<=3;i++)r(x-d*Math.abs(i),y+i,3,1,c);
 }
 function slab(w,h,a,b,shine=cream){
  r(0,0,w,h,night);r(2,2,w-4,h-4,b);r(2,2,w-4,5,a);r(2,2,w-4,2,shine);
  r(3,h-4,w-6,1,'#080b223f');
 }
 function windows(w,h,cold,castle){
  const base=castle?'#484666':cold?'#397494':'#8a4242';
  const face=castle?'#70607a':cold?'#75adc5':'#bc6351';
  r(1,2,w-2,h,base);
  for(let j=9;j<h;j+=10)for(let i=3-(j%20?0:12);i<w;i+=25){
   const left=Math.max(2,i),right=Math.min(w-2,i+23);
   if(right>left){
    r(left,j,right-left,8,(j+i)%4?face:base);
    r(left,j,right-left,1,'#ffffff30');
    r(left,j+7,right-left,1,'#23193470');
   }
  }
  for(let i=9;i+19<w;i+=37){
   const top=21;
   r(i,top+2,18,25,night);r(i+2,top,14,2,night);
   r(i+3,top+3,12,21,cold?'#91e6f2':castle?'#ee9647':'#63abc1');
   if(castle){
    r(i+5,top-2,8,6,night);r(i+6,top+1,6,4,sun);
    r(i+3,top+8,12,16,'#ffcc64');r(i+3,top+15,12,9,'#fff1a1');
   }else{
    r(i+3,top+3,12,5,'#235170');
    line(i+4,top+17,i+11,top+10,'#bde5e6',2);
   }
   r(i+8,top+2,2,23,night);r(i+2,top+11,14,2,night);
   r(i-2,top+26,22,4,night);r(i-1,top+26,20,2,castle?sun:cream);
  }
 }
 function wood(w,h,raft,river){
  const middle=river?'#80606a':'#b86a36',bright=river?'#eca16b':'#edab52';
  if(h>23){
   r(2,8,w-4,h,river?'#102739':'#214951');
   for(let a=8;a<w;a+=48){
    for(const d of [1,-1]){
     line(a,15,a+42,54,d===1?'#6d4534':'#482f28',5);
     line(a+42,15,a,54,'#503836',5);
    }
    r(a-4,9,11,h,night);r(a-2,12,7,h,middle);r(a-2,12,2,h,bright);
    for(let y=16;y<23;y+=3)r(a-4,y,11,2,'#fac67b');
   }
  }
  slab(w,raft?16:14,middle,'#793d28',bright);
  for(let a=4;a<w-4;a+=23){
   r(a,3,1,7,'#552e28');r(a+3,5,12,1,'#ffcb70');r(a+8,8,9,1,'#ba6737');
  }
  for(const a of [6,w-12]){
   r(a,2,6,raft?13:10,night);r(a+1,2,4,raft?12:9,raft?'#eb633e':'#b7ab75');
   r(a+1,3,4,2,cream);r(a+1,9,4,2,cream);
  }
  if(raft){
   r(6,16,w-12,3,night);r(9,16,w-18,1,'#59bfb7');
   if(w>=35)for(const a of [w/2-5,w/2-1,w/2+3])r(a,4,2,8,bright);
  }
 }
 function ice(w,h){
  if(h>24){
   r(2,10,w-4,h,'#175487');
   for(let i=2;i<w-5;i+=21){
    const reach=12+(i*17%23);
    for(let j=0;j<reach;j++){
     r(i+j/4,10+j,(1-j/reach)*12,1,'#2989b3');
     r(i+6+j/4,10+j,(1-j/reach)*5,1,'#55bcdc');
    }
   }
  }
  slab(w,13,'#89ebff','#387fc4',snow);
  for(let i=4;i<w-5;i+=16){
   const len=4+i%7;
   for(let j=0;j<len;j++){
    const s=Math.round((1-j/len)*3);
    r(i-s,11+j,2*s+3,1,night);r(i-s+1,10+j,2*s+1,1,'#7fdaf6');
   }
   line(i,7,i+3,4,'#efffff',2);r(i+9,9,4,1,'#69cdff');
  }
 }
 function freight(w,h,seed){
  const [paint,light,shadow]=[['#b6493b','#ea7148','#642e34'],['#247d81','#42c1ae','#154950'],['#cd8030','#ffc755','#83412e']][seed%3];
  const end=Math.min(h-10,68);
  r(2,9,w-4,end-9,paint);
  for(let j=5;j<w-4;j+=9){r(j,10,3,end-12,shadow);r(j+2,10,1,end-12,light)}
  for(let j=10;j+36<w;j+=97){
   const d=Math.min(40,end-15);
   r(j,11,36,d,night);r(j+2,13,32,d-4,shadow);
   r(j+3,14,29,d-7,paint);r(j+16,12,3,d-2,shadow);
   r(j,11,36,2,light);
   if(d>18)for(let a=0;a<2;a++){r(j+12+a*9,19,2,8,night);r(j+12+a*9,19,1,6,cream)}
   if(j+64<w){r(j+42,16,23,8,cream);r(j+43,17,21,3,shadow);r(j+43,21,16,1,paint)}
  }
  r(0,end-2,w,6,night);r(3,end-2,w-6,2,light);
  for(let x=12;x<w-7;x+=47)for(const j of [x,x+14]){
   if(j>w-7)continue;
   ellipse(j,end+5,6,6,night);ellipse(j,end+5,4,4,'#4c6372');r(j-1,end+3,3,3,night);
  }
  slab(w,10,'#c2cfd2','#758ca0',snow);
  for(let j=5;j<w-4;j+=13)r(j,4,2,4,'#5b6d84');
 }
 function drawTerrain(f,theme,t){
  g=ctx;
  const w=Math.round(f.w),kind=f.kind||'floor',solid=f.solid??kind==='floor';
  if(w<1)return;
  const h=solid?Math.max(20,270-Math.round(f.y)):14;
  const seed=Math.floor(Math.abs(f.x)/19);
  g.save();g.translate(Math.round(f.x),Math.round(f.y));
  g.beginPath();g.rect(0,0,w,270);g.clip();
  if(solid)r(0,0,w,h,night);
  if(solid&&(kind==='spring'||kind==='belt')){
   r(2,15,w-4,h,'#192e45');
   for(let i=6;i<w-11;i+=24){
    r(i,18,12,h,'#0c1725');r(i+2,18,8,h,'#577081');
    r(i+3,18,2,h,'#a0b9c4');r(i,29,12,7,'#344e67');
    r(i+1,30,10,2,kind==='spring'?'#e55c37':'#ca8b44');
   }
  }
  if(kind==='spring'){
   r(1,16,w-2,6,night);r(3,17,w-6,2,'#a8b9c1');
   for(let i=6;i<w-6;i+=13){
    r(i,6,8,11,night);
    for(let j=8;j<=15;j+=3)line(i,j+1,i+7,j-1,aqua,2);
   }
   slab(w,9,'#ff5e37','#cd322c',sun);
   for(let i=7;i<w-4;i+=12)for(let j=-3;j<=3;j++)r(i+j,2+Math.abs(j),1,2,cream);
  }else if(kind==='belt'){
   slab(w,16,'#54687d','#293c4e','#fff4c4');
   const d=f.dir===-1?-1:1;
   for(let i=-12+Math.floor(t*26)*d%12;i<w+12;i+=12)chevron(i,8,d,sun);
   for(const p of [0,w-12]){
    r(p,1,12,14,night);ellipse(p+6,8,4,4,'#b5babb');
    r(p+5,7,3,3,night);r(p+5+Math.sin(t*8)*3,7+Math.cos(t*8)*3,2,2,cream);
   }
  }else if(kind==='lift'){
   slab(w,14,'#15dabc','#127f85','#ccfff1');
   r(w/2-11,5,22,11,night);
   for(const x of [w/2-5,w/2+4])for(let i=-3;i<=3;i++)r(x+i,7+Math.abs(i),1,3,aqua);
   for(const p of [4,w-12]){r(p,6,8,10,night);r(p+1,7,6,5,'#4b7482');r(p+2,14,4,2,aqua)}
   r(w/2-6,14,12,2,'#169888');
  }else if(kind==='fragile'){
   const left=Math.max(0,Math.min(1,f.life??1));
   slab(w,15,left<.4?'#ff5538':'#ee8b68','#ab4a44','#ffd8ac');
   for(let x=7;x<w;x+=17){
    line(x,1,x-3,6,night,2);r(x-2,6,5,2,night);line(x+2,7,x-1,13,night,2);
    if(left<.75)line(x+1,7,x+7,11,night);
   }
   r(2,13,w-4,3,night);r(3,13,(w-6)*left,1,left<.4?'#f63f37':'#ffc487');
  }else if(kind==='cloud'){
   for(let j=0;j<2;j++){
    const c=j?'#9ce4ee':night;
    r(2*j,j*2,w-j*4,9,c);
    for(let x=7;x<w+6;x+=13)ellipse(x,8,8-j*2,7-j*2,c);
   }
   r(2,2,w-4,4,snow);
   for(let x=8;x<w-3;x+=13)ellipse(x,6,5,3,snow);
  }else if(kind==='raft'||kind==='log')wood(w,h,kind==='raft',theme===10);
  else if(kind==='train')freight(w,Math.max(h,66),seed);
  else if(kind==='ice'||theme===6||theme===11){
   if(solid&&theme===6)windows(w,h,true,false);
   ice(w,theme===6?14:h);
  }else if(kind==='hay'){
   for(let j=0;j<h;j+=22)for(let a=(j%44?-23:1);a<w;a+=45){
    r(a,j,44,21,'#653420');r(a+1,j+2,42,17,'#df9030');r(a+1,j+2,42,3,'#ffdf6c');
    for(let i=0;i<10;i++)r(a+2+(i*13%34),j+5+(i*7%13),5,1,i%2?'#ae5e24':'#ffd454');
    for(const p of [a+9,a+32]){r(p,j+1,3,19,'#96502c');r(p,j+2,1,16,'#f0bb56')}
   }
   r(0,0,w,2,night);
  }else if(theme===2||theme===15||kind==='roof'){
   const castle=theme===15;
   if(solid)windows(w,h,false,castle);
   if(castle){
    slab(w,14,'#e8a441','#8b543b',cream);
    for(let x=8;x<w-2;x+=17){r(x-3,7,8,5,night);r(x-1,6,4,6,'#da4e4a');r(x,7,2,3,cream)}
   }else{
    r(0,0,w,10,night);
    for(let i=2;i<w-2;i+=10)ellipse(i+4,9,6,5,night);
    for(let i=2;i<w-2;i+=10){
     const bright=(i-2)%20===0,c=bright?'#ff7054':'#fff1c5';
     r(i,2,Math.min(10,w-i-2),7,c);
     ellipse(i+4,9,4,3,bright?'#c53439':'#e7b96a');r(i,7,9,2,c);
    }
    r(2,2,w-4,2,cream);
   }
  }else if(theme===5||theme===10)wood(w,h,false,theme===10);
  else if(theme===4||theme===13||theme===14){
   const dirt=theme===14?'#565869':theme===4?'#a4572b':'#a44f33';
   if(solid)for(let j=8;j<h;j+=13)for(let i=j%2?-9:2;i<w;i+=24){
    r(i,j,23,12,dirt);r(i+1,j+1,20,2,'#ffffff25');r(i+4,j+6,6,2,'#351d295a');
    if(theme===14)line(i+13,j+1,i+20,j+8,night);
   }
   slab(w,12,theme===14?'#c08041':theme===4?'#c39030':'#86c938',theme===14?'#695766':'#4d7729',theme===14?'#ffd368':'#e3ff93');
   for(let i=3;i<w-3;i+=9){
    if(theme===14)line(i+3,4,i-1,8,night,2);
    else r(i,4,(i%3)+2,3+(i%5),'#4d8a35');
   }
  }else if(theme===3){
   if(solid)for(let i=2;i<w;i+=16){
    r(i,7,14,h,'#236384');r(i+2,7,9,h,'#249da4');r(i+4,7,2,h,'#47c3b8');
    for(let a=-5;a<=5;a++)r(i+6+a,29+Math.abs(a),2,12-2*Math.abs(a),sun);
   }
   slab(w,15,'#f55948','#be3348',cream);
   for(let i=6;i<w-3;i+=12){r(i-2,5,6,6,night);r(i-1,6,4,4,(i+Math.floor(t*3)*12)%24===6?cream:sun)}
  }else if(theme===7||theme===9){
   const c=theme===7?'#ce5939':'#53cabc',s=theme===7?'#803940':'#207b92';
   if(solid)for(let i=3;i<w;i+=45){
    r(i,10,43,h,'#214155');line(i,12,i+42,51,s,6);line(i+42,12,i,51,c,5);
    r(i,9,4,h,c);r(i,9,1,h,cream);bolt(i,20);
   }
   slab(w,14,c,s,cream);r(2,10,w-4,1,c);for(let i=5;i<w-3;i+=16)bolt(i,6);
  }else{
   const electric=theme===8,accent=electric?aqua:sun;
   if(solid)for(let i=3;i<w;i+=57){
    r(i,13,54,h,'#304158');r(i+1,15,52,h,'#19283b');
    r(i+6,20,42,20,'#41566a');r(i+6,20,42,2,'#718595');
    for(let x=i+9;x<i+45;x+=6){r(x,25,3,11,night);r(x,25,1,11,'#20394d')}
    r(i+3,41,48,3,accent);
    if(electric){
     r(i+18,15,18,26,night);line(i+28,18,i+22,27,sun,3);r(i+23,27,9,3,sun);line(i+29,29,i+23,36,sun,3);
    }
   }
   slab(w,14,accent,electric?'#198d8a':'#b16a24',cream);
   for(let i=12;i<w-12;i+=32)for(let j=0;j<3;j++)line(i+j*5,5,i+j*5-3,9,night,2);
   for(const i of [5,w-7])bolt(i,6);
  }
  g.restore();
 }
 // Scenery uses a separate parallax plane. Bake stonework, trees and long
 // spans once on entering the call. Only blades, clock hands, water and rides move.
 const period=1440;
 function aside(id){
  place=id;back=document.createElement('canvas');back.width=period;back.height=270;
  g=back.getContext('2d');
  const blue='#436582',steel='#738b94',wheat='#ffd27a',teal='#58a7a5',brick='#b55b4b';
  function point(x,y,w,h,col){
   for(let j=0;j<h;j++){
    const n=Math.round(w*j/h);r(x-n,y+j,n*2+1,1,col);
   }
  }
  function pine(x,y,size){
   r(x-3,y-26,6,26,blue);
   for(let a=0;a<3;a++){
    const top=y-size+a*size*.21,d=size*(.16+a*.032);
    point(x,top,d,size*.51,'#427f82');point(x,top,d*.87,size*.42,'#92c9cb');point(x,top,d*.8,size*.33,snow);
   }
  }
  function mast(x,y){
   r(x-3,y,6,217-y,blue);r(x,y,2,217-y,steel);
   r(x-13,y-6,27,4,blue);r(x-11,y,22,3,steel);
   for(const d of [-9,0,9])r(x+d-1,y-10,3,5,wheat);
  }
  function flags(x,y,w,d){
   for(let i=0;i<w;i+=2){
    const py=y+Math.sin(i*Math.PI/w)*d;
    r(x+i,py,2,1,blue);
    if(i%20===8)for(let j=0;j<11;j++)r(x+i-4+j/2,py+1+j,10-j,1,[brick,wheat,teal][Math.floor(i/20)%3]);
   }
  }
  function tide(y,c){
   r(0,y,period,270-y,c);
   for(let i=0;i<230;i++)r(i*73%period,y+3+(37*i%82),5+i%22,1,i%3?'#214f731f':'#fcffe84d');
  }
  function rail(y){
   r(0,y,period,4,'#705452');r(0,y,period,1,'#ccaf92');
   for(let x=0;x<period;x+=16)r(x,y+4,9,4,'#785842');
  }
  function tent(x,y,c){
   r(x-3,y-48,4,43,steel);r(x,y-45,18,8,c);r(x,y-45,2,8,wheat);
   r(x-58,y+3,116,52,cream);
   for(let a=-5;a<=5;a+=2)r(x+a*10-5,y+3,10,52,c);
   for(let j=0;j<31;j++){
    r(x-j*2,y-28+j,1+j*4,1,cream);
    for(let b=-2;b<3;b++)r(x+(b-.25)*j*.8,y-28+j,j*.4,1,c);
   }
   r(x-56,y+3,112,3,'#a26157');r(x-13,y+16,26,40,blue);ellipse(x,y+18,13,11,blue);
  }
  if(id===1){
   for(const x of [248,638,991,1301]){
    r(x-3,138,6,62,blue);r(x-2,140,2,59,'#afc5b2');
    r(x-16,125,32,23,blue);r(x-14,127,28,19,'#4a86a2');
    for(let i=0;i<3;i++){
     const a=i*Math.PI/3;
     line(x-7*Math.sin(a)-1,135-7*Math.cos(a),x+7*Math.sin(a)-1,135+7*Math.cos(a),cream,3);
    }
    r(x,132,1,10,'#637d8b');
    for(const j of [x+12,x+80]){
     r(j,175,7,25,'#cc8538');r(j,177,7,5,cream);r(j,188,7,5,cream);
    }
    const u=x+47;r(u-6,180,12,21,brick);ellipse(u,180,6,5,brick);r(u-9,183,18,6,brick);
    r(u-7,181,14,2,cream);r(u-2,185,4,4,cream);r(u-8,198,16,4,brick);
   }
  }else if(id===2||id===6){
   const ice=id===6;
   if(ice){
    for(let x=12;x<period;x+=87)pine(x,205,48+(x*13%57));
    for(let x=3;x<period;x+=27)ellipse(x,213,21,11+(x%4),'#e2fcfc');
   }
   const base=ice?89:113;
   for(let x=27;x<period;x+=240){
    if(ice)flags(x,base,240,18);
    for(const q of [x,x+102]){
     r(q-2,base,4,210-base,'#4d5d6b');r(q-4,185,8,22,'#4d5d6b');
     r(q-6,base-13,12,16,blue);r(q-4,base-11,8,11,'#ffe6a8');point(q,base-19,10,7,blue);
     r(q-8,base-13,17,2,blue);
     if(ice)r(q-6,base-15,13,2,snow);
    }
    if(!ice){
     r(x,base+6,104,3,blue);
     r(x+15,base+9,73,14,'#b95b4a');r(x+15,base+10,73,2,wheat);
     for(let i=0;i<7;i++)r(x+21+i*10,base+14,4,5,cream);
    }
   }
  }else if(id===3){
   for(const x of [0,720]){
    for(const d of [1,-1])line(x+131,115,x+131+44*d,201,blue,7);
    tent(x+343,145,'#d96755');tent(x+497,150,'#8f79a0');tent(x+615,133,'#3d9c9f');
    flags(x+343,99,154,24);flags(x+497,99,118,19);
   }
  }else if(id===4){
   for(let x=0;x<period;x+=90){
    r(x,173,6,38,'#8c5b43');r(x,175,6,3,wheat);
    for(const y of [180,194]){r(x,y,90,5,'#956446');r(x,y,90,2,'#ddaf68')}
   }
   for(const p of [190,580,945,1313]){
    for(const j of [0,1,2]){
     const x=p+j*22,y=166-j%2*15;
     r(x,y,3,202-y,'#6a893e');ellipse(x-5,y+17,7,3,'#79953c');ellipse(x+8,y+10,7,4,'#789638');
     for(let i=0;i<8;i++)ellipse(x+8*Math.cos(i*.785),y+8*Math.sin(i*.785),4,4,'#f1b632');
     ellipse(x,y,7,7,'#7f5039');ellipse(x+1,y-1,4,4,'#a6703c');
    }
    ellipse(p+92,185,20,20,'#bd742e');ellipse(p+89,184,18,18,'#f2b754');
    for(let n=13;n>3;n-=4){ellipse(p+88,184,n,n,'#cf833c');ellipse(p+88,184,n-2,n-2,'#edaa45')}
   }
  }else if(id===5||id===10){
   const evening=id===10;
   tide(evening?168:155,evening?'#295472':'#4b9d9e');
   for(const p of [73,435,662,1023,1247]){
    if(evening){
     r(p-3,145,7,62,'#315166');r(p-5,137,11,14,'#a07462');r(p-3,138,7,10,wheat);point(p,129,9,9,'#506472');
    }else{
     for(let a=0;a<7;a++){
      const x=p+a*5,top=165+((p+17*a)%35);
      r(x,top,2,211-top,'#527646');r(x-1,top,4,11,'#98604b');
      line(x,208,x+(a%2?8:-5),top+11,'#8bb45c',3);
     }
     ellipse(p-34,188,12,3,'#6fbb76');ellipse(p-37,185,4,3,'#ffa6a1');
    }
   }
  }else if(id===7){
   for(let x=102;x<period;x+=360){
    for(let i=-180;i<=180;i++){
     const h=147-77*(1-Math.abs(i)/180)**2;
     r(x+i,h,1,3,'#82706b');if(i%15===0)r(x+i,h,1,163-h,'#a58475');
    }
    for(const j of [-20,15]){
     r(x+j,61,9,156,brick);r(x+j,61,3,149,'#e79e77');r(x+j-2,62,13,6,'#a86157');
    }
    for(let i=0;i<3;i++){
     const y=73+i*28;
     line(x-12,y,x+15,y+26,'#a56353',3);line(x+15,y,x-12,y+26,'#a56353',3);
    }
   }
   r(0,163,period,9,blue);r(0,162,period,3,'#c58363');
  }else if(id===8){
   for(let x=0;x<period;x+=360){
    for(let a=0;a<3;a++){
     const u=x+175+a*31,y=82+a*14;
     r(u,y,19,114,'#425773');r(u+4,y,8,114,'#6b8188');
     r(u-1,y,21,6,brick);r(u+1,y+14,17,5,'#bc665d');
     r(u+8,y-4,3,3,'#ffb174');
    }
    r(x+137,142,184,61,'#243653');r(x+136,142,186,5,'#446081');
    for(let i=0;i<14;i++)r(x+144+12*i,153,7,17,i%5?'#587f8c':'#f4be70');
    for(let i=0;i<360;i++)for(const q of [72,83])r(x+i,q+16*Math.sin(i*Math.PI/360),1,2,'#405572');
    mast(x+4,82);
   }
  }else if(id===9){
   for(const [x,y] of [[109,108],[361,124],[632,86],[842,131],[1103,104],[1325,119]]){
    for(let i=0;i<217-y;i++){
     const w=2+Math.floor(i/28);
     r(x-w,y+i,w*2,1,'#acc8c2');r(x,y+i,w,1,'#dde1c9');
    }
   }
   for(let x=0;x<period;x+=32)ellipse(x,214,51,28+x%19,'#d4e4db');
  }else if(id===11){
   r(0,0,period,270,'#255780');
   for(let x=0;x<period;x+=24){
    const y=32+23*Math.sin(x*.018);
    r(x,y,25,143,'#386e92');point(x+9,91+x%52,39,140,'#1f466d');
   }
   const crystal=(x,y,h,d,c,lit)=>{
    const w=Math.round(h*.17);
    for(let j=0;j<h;j++){
     const n=Math.min(w,Math.round(j*.44));
     r(x-n,y+j*d,n+1,1,c);r(x,y+j*d,n,1,lit);
     if(j<h*.36)r(x-1,y+j*d,2,1,'#b9fffd');
    }
   };
   for(let x=0;x<period;x+=30){
    const h=39+Math.abs(Math.round(41*Math.cos(x*.039)));
    crystal(x,h,h,-1,'#356581','#458ba3');
    crystal(x+9,202-h,h+26,1,'#296687','#4292ac');
   }
   for(let x=24;x<period;x+=144){
    crystal(x,84+x%43,135,1,'#3896bf','#71dad8');crystal(x+14,146,71,1,'#458fb2','#64c2c8');
   }
   tide(201,'#194667');
  }else if(id===12){
   for(let x=36;x<period;x+=240){
    mast(x,100);
    for(let i=0;i<=240;i++)r(x+i,91+15*Math.sin(i*Math.PI/240),1,1,'#675561');
    if(x%480===36){
     const u=x+82;r(u,118,5,88,steel);
     line(u-15,110,u+16,134,'#e4c498',5);line(u-15,134,u+16,110,'#e4c498',5);
     for(const j of [u-8,u+12]){
      ellipse(j,144,9,9,'#514553');ellipse(j,144,6,6,j===u-8?'#d96144':'#a35b52');
     }
    }
   }
   rail(177);rail(209);rail(252);
  }else if(id===13){
   for(let p=0;p<period;p+=360){
    for(const u of [p+46,p+285]){
     r(u-3,82,6,115,blue);r(u,80,2,116,steel);
     r(u-21,65,43,21,'#536477');
     for(let i=0;i<5;i++)for(let j=0;j<2;j++)ellipse(u-16+8*i,70+9*j,3,3,'#ffe9a8');
    }
    r(p+112,108,107,45,'#255059');r(p+112,107,107,4,'#daa35d');
    for(let i=0;i<9;i++)for(let j=0;j<3;j++)r(p+118+i*11,117+j*10,6,6,j===0?'#f7c877':i%3?'#456b69':'#db7453');
    for(let j=0;j<4;j++){
     const y=154+j*10;r(p,y,360,10,'#537079');r(p,y+1,360,2,'#778b8e');
     for(let i=0;i<33;i++){
      if(i%7===0)continue;
      const q=p+6+i*11+(j%2)*4;
      r(q,y-4,6,5,'#bd8e6e');r(q-1,y,8,6,[brick,blue,wheat,teal][(i*i+3*j+i)%4]);
     }
    }
   }
   r(0,193,period,27,'#33746c');r(0,193,period,3,wheat);
   for(let i=0;i<period;i+=36)r(i,196,2,25,'#255260');
  }else if(id===14){
   for(let x=40;x<period;x+=288){
    line(x,133,x+43,213,'#665359',6);line(x-13,147,x+21,129,'#80675c',4);
    for(let j=0;j<90;j++)r(x+j,137+.008*j*j,2,1,'#4a5053');
    for(let i=0;i<12;i++){
     const u=x+93+(i*13)%101,v=164+i*4;
     r(u,v,25,8,'#856a60');r(u,v,23,2,'#bd835e');
     line(u-54,v-6,u+30,v+7,'#ad8665',4);
    }
    line(x+62,192,x+113,129,'#725855',6);line(x+109,129,x+139,163,'#835d55',7);
   }
  }else if(id===15){
   for(let x=0;x<period;x+=12){
    r(x,138,12,132,'#746280');r(x,131,8,9,'#746280');
   }
   for(let x=0;x<period;x+=360){
    for(const [u,y,s] of [[x+53,108,24],[x+156,76,39],[x+265,114,24]]){
     r(u-s,y,s*2,204-y,'#695472');r(u-s+5,y,s*2-13,210-y,'#967388');
     for(let i=0;i<5;i++)r(u-s,y+i*29,s*2,3,'#b3867b');
     point(u,y-38,s+8,39,'#8e404a');point(u+3,y-35,s-5,35,'#c05650');
     r(u,y-52,2,17,'#785462');r(u+2,y-51,18,9,'#bb4745');r(u+4,y-49,5,5,wheat);
     if(s===39){
      ellipse(u,y+29,26,26,'#624760');ellipse(u,y+29,23,23,'#f8cc86');
      for(let j=0;j<12;j++)r(u-1+19*Math.cos(j*.5236),y+28+19*Math.sin(j*.5236),3,3,'#84554b');
     }else{
      r(u-6,y+18,12,24,'#554661');r(u-3,y+21,6,21,wheat);
      r(u-8,y+51,16,30,'#b14e54');r(u-2,y+55,4,15,wheat);
     }
    }
    ellipse(x+156,179,21,21,'#594660');r(x+135,178,43,38,'#594660');
   }
  }
 }
 function drawScenery(id,cam,t){
  if(place!==id)aside(id);
  g=ctx;g.save();
  const offset=((Math.floor(cam*.475)%period)+period)%period;
  g.globalAlpha=[0,.87,.87,.84,.92,.94,.88,.81,.9,.86,.92,1,.91,.89,.87,.97][id]||1;
  g.drawImage(back,-offset,0);
  if(offset+480>period)g.drawImage(back,period-offset,0);
  const each=(origin,spacing,margin,cb)=>{
   let x=(origin-Math.floor(cam*.475))%spacing;
   if(x< -margin)x+=spacing;
   if(x>spacing-margin)x-=spacing;
   for(;x<480+margin;x+=spacing)cb(x);
  };
  if(id===3){
   each(131,720,88,x=>{
    const y=115,a=t*.21;
    for(let i=0;i<32;i++){
     const u=i*Math.PI/16;
     line(x+62*Math.cos(u),y+62*Math.sin(u),x+62*Math.cos(u+.197),y+62*Math.sin(u+.197),'#cb6752',3);
    }
    for(let i=0;i<12;i++){
     const b=a+i*Math.PI/6,px=x+62*Math.cos(b),py=y+62*Math.sin(b);
     line(x,y,px,py,'#ca7462',2);r(px-6,py,13,9,'#fff5c2');
     r(px-8,py-1,17,3,'#a65858');r(px-7,py+6,15,6,['#e27554','#367e8b','#ebaf54'][i%3]);
    }
    ellipse(x,y,11,11,'#d86b53');ellipse(x,y,7,7,'#ffd872');
   });
  }else if(id===5||id===10||id===11){
   const water=id===5?155:id===10?168:201;
   for(let j=0;j<48;j++){
    const x=((j*127-offset+t*(5+j%6))%520+520)%520-24;
    r(x,water+4+j*53%75,9+7*Math.sin(j*1.7+t*2),1,'#b7f1f599');
   }
   if(id===5||id===10)each(215+Math.floor(t*9),720,55,x=>{
    const y=water+19+2*Math.sin(t*2);
    r(x-33,y,66,6,'#835653');r(x-27,y+6,54,3,'#71484d');
    r(x-3,y-53,3,54,'#634851');
    for(let j=1;j<45;j++)r(x+1,y-51+j,j*.63,1,'#ffdb9f');
    for(let j=2;j<34;j++)r(x-4-j*.62,y-40+j,j*.62,1,'#d88970');
   });
  }else if(id===9){
   for(const [origin,y] of [[109,108],[361,124],[632,86],[842,131],[1103,104],[1325,119]]){
    each(origin,period,58,x=>{
     for(let j=0;j<3;j++){
      const a=t*1.36+2.0944*j+origin;
      for(let k=0;k<48;k++){
       const n=1+Math.round(4*Math.sin(k*Math.PI/48));
       r(x+Math.cos(a)*k-n/2,y+Math.sin(a)*k-n/2,n,n,k<15?'#92a7a2':'#f6efcf');
      }
     }
     ellipse(x,y,5,5,'#889591');ellipse(x+1,y,3,3,'#eee3c6');
    });
   }
  }else if(id===12){
   each(95-Math.floor(t*38),153,153,x=>{
    r(x,155,145,45,'#906b59');r(x,154,145,4,'#ba8c68');
    for(let j=0;j<11;j++){r(x+5+j*13,160,5,34,'#765855');r(x+6+j*13,160,2,34,'#bf8d6a')}
    r(x+54,160,38,38,'#724c45');r(x+56,161,34,33,'#a47152');r(x+72,161,3,33,'#74534c');
    for(const a of [13,26,119,132])ellipse(x+a,203,6,6,'#4e4b52');
   });
  }else if(id===15){
   each(156,360,25,x=>{
    for(const [speed,size] of [[.06,11],[.63,16]]){
     line(x,105,x+Math.sin(t*speed)*size,105-Math.cos(t*speed)*size,'#6d485b',2);
    }
    ellipse(x,105,3,3,'#b1664e');
   });
  }
  g.restore();
 }
 return {drawTerrain,drawScenery};
})();
// Animated pixel characters and objects. Each stamp sits on a local baseline.
const actors=(()=>{
 const k='#12152b',y='#ffcb2d',l='#fff88e',w='#fffcf2',r='#f13d39',m='#48e2d7',o='#ff812e',b='#326db0',
  s='#7592af',a='#8f4934',n='#293353',g='#cde6eb',u='#d49e56';
 const rec=(x,z,width,height,c)=>{ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(z),width,height)};
 function dot(x,z,rx,ry,c){
  for(let i=-ry;i<=ry;i++){const h=Math.round(Math.sqrt(1-i*i/(ry*ry+.3))*rx);rec(x-h,z+i,2*h+1,1,c)}
 }
 function edged(x,z,rx,ry,c){dot(x,z,rx+1,ry+1,k);dot(x,z,rx,ry,c)}
 function slab(x,z,width,height,c){rec(x-1,z-1,width+2,height+2,k);rec(x,z,width,height,c)}
 function start(x,z,dir=1){ctx.save();ctx.translate(Math.round(x),Math.round(z));ctx.scale(dir,1)}
 function face(x,z){rec(x,z,3,4,k);rec(x+1,z,1,1,w)}
 function flash(x,z,c){rec(x-3,z,7,1,c);rec(x,z-3,1,7,c);rec(x-1,z-1,3,3,c)}
 function fur(t,pup){
  const j=Math.sin(t*14)>0?1:0;
  const f=pup?u:s;
  edged(-9,-9,4,3,f);edged(-12,-11-j,3,2,f);if(!pup){rec(-11,-12,3,5,k);rec(-15,-13-j,2,4,k)}
  for(const i of [-6,5])slab(i+j,-4,4,3,pup?a:k);
  edged(-2,-7-j,8,5,f);
  for(const i of [0,9])edged(i,-15,2,3,pup?a:k);
  edged(5,-11,7,6,f);dot(7,-8,5,3,w);
  if(!pup)rec(-1,-13,13,4,n);
  else{rec(0,-6,9,2,r);rec(5,-5,2,2,y)}
  face(1,-13);face(8,-13);rec(7,-9,3,2,k);
  if(pup)rec(7,-7,2,3,r);else{rec(0,-15,4,1,w);rec(8,-15,3,1,w)}
 }
 function enemy(kind,x,z,dir,t){
  start(x,z,dir);
  const flap=Math.sin(t*18)>0?1:0;
  if(kind==='raccoon')fur(t,false);
  else if(kind==='drone'){
   for(const i of [-11,11]){
    rec(i-1,-16,3,9,k);rec(i-5,-16,11,2,k);rec(i-5+flap*3,-16,7,1,m);
    slab(i-2,-12,4,4,y);
   }
   slab(-9,-12,18,9,n);rec(-9,-11,18,2,g);slab(-5,-10,10,6,k);rec(-3,-8,7,2,flap?r:y);rec(0,-8,2,2,w);
   for(const i of [-6,6]){rec(i,-3,1,3,k);rec(i-1,-1,4,1,k)}
  }else if(['bee','bat','crow'].includes(kind)){
   const bee=kind==='bee',bat=kind==='bat',body=bee?y:bat?'#804a97':n;
   for(const i of [-1,1]){
    const off=flap?0:6;
    if(bee)edged(i*3-2,-12+off*.5,3,4,g);
    else for(let j=0;j<9;j++){
     const Z=-10+Math.round(j*(flap?-.8:.4)),X=i*(4+j)-2;
     rec(X,Z,3,6+(j%3),k);rec(X+1,Z+1,2,4,body);
    }
   }
   edged(0,-7,7,5,body);
   if(bee){rec(-5,-11,2,9,k);rec(-1,-12,2,11,k);rec(-10,-8,3,2,k)}
   if(bat)for(const i of [-3,5]){rec(i,-16,3,7,k);rec(i+1,-14,1,5,'#f38694');rec(i+1,-5,2,3,w)}
   if(!bat)edged(7,-8,3,1,bee?n:o);
   rec(1,-10,5,3,bat?r:w);rec(4,-10,2,3,k);rec(1,-11,3,2,k);
  }else if(kind==='spark'){
   for(let j=0;j<8;j++){
    const a=j*Math.PI/4+t*6;flash(Math.cos(a)*8,Math.sin(a)*8-10,flap?m:y);
   }
   edged(0,-10,7,7,b);dot(0,-10,6,5,m);face(-3,-12);face(3,-12);rec(-1,-7,4,1,k);
  }else{
   const wheel=kind==='wheel',ball=kind==='ball',hay=kind==='hay',radius=ball?8:wheel?11:10;
   const Z=-radius-1;
   edged(0,Z,radius,radius,wheel?n:hay?u:w);
   if(wheel){dot(0,Z,7,7,k);dot(0,Z,6,6,g);dot(0,Z,4,4,s);dot(0,Z,2,2,k)}
   if(ball){
    for(let i=-6;i<=6;i+=2)for(const side of [-1,1]){
     const h=side*(5-Math.round(i*i*.092))+Math.round(Math.sin(t*18)*2);
     rec(h,Z+i,2,1,r);rec(h+1,Z+i-1,1,2,r);
    }
   }else{
    for(let j=0;j<10;j++){
     const a=j*.628+t*7,D=wheel?9:hay?8:7;
     rec(Math.cos(a)*D-1,Z+Math.sin(a)*D,3,2,wheel?s:hay?a%1>.5?l:'#a35931':g);
    }
    if(!wheel){face(-3,Z-2);face(3,Z-2);rec(-2,Z-4,3,2,k);rec(5,Z-4,3,2,k)}
    if(!hay&&!wheel)rec(1,Z+3,6,2,o);
   }
  }
  ctx.restore();
 }
 function goal(kind,x,z,t){
  start(x,z);
  if(kind==='pup')fur(t,true);
  if(kind==='bag'){
   slab(-4,-19,8,5,n);rec(-2,-17,4,3,w);
   slab(-10,-14,20,13,r);rec(-9,-13,18,2,'#ff9b78');rec(-9,-4,18,3,'#ac283a');
   rec(-4,-9,9,3,w);rec(-1,-12,3,9,w);rec(-8,-9,2,4,k);rec(6,-9,2,4,k);
  }
  if(kind==='radio'){
   slab(-6,-16,12,15,n);slab(-5,-23,2,7,s);slab(1,-19,4,2,r);
   rec(-4,-14,8,5,m);rec(-2,-13,2,3,w);for(let j=0;j<3;j++)rec(-4,-7+j*2,8,1,g);rec(-8,-12,2,5,y);
  }
  if(kind==='rocket'){
   for(const i of [-6,6])slab(i-1,-10,3,7,r);
   slab(-4,-16,8,12,w);edged(0,-12,2,2,b);
   for(let j=0;j<6;j++){rec(-j,-22+j,2*j+1,1,k);if(j>0)rec(1-j,-22+j,2*j-1,1,r)}
   rec(-2,-4,5,3,o);rec(-1,-4,3,Math.sin(t*20)>0?5:3,y);
  }
  if(kind==='ring'||kind==='badge'||kind==='star'){
   if(kind==='badge'){slab(-5,-21,10,9,b);rec(-2,-21,4,8,r)}
   edged(0,-10,9,9,kind==='ring'?o:kind==='badge'?y:w);
   if(kind==='ring'){rec(-9,-12,19,5,w);rec(-2,-19,5,19,w);edged(0,-10,4,4,n)}
   if(kind==='badge'){dot(0,-10,6,6,o);flash(0,-10,l)}
   if(kind==='star'){
    for(let j=-6;j<=6;j++){rec(-2,j-10,5,1,b);rec(j-1,-11+j*.55,3,4,b);rec(j-1,-11-j*.55,3,4,b)}
    rec(0,-14,1,10,w);
   }
  }
  if(kind==='key'){
   edged(-4,-15,6,6,y);edged(-4,-15,2,2,n);
   for(let j=0;j<12;j++){rec(j-3,j-13,5,4,k);rec(j-2,j-13,3,3,y)}
   rec(3,-3,4,2,y);rec(0,-6,4,2,y);
  }
  if(kind==='fuse')for(let j=0;j<20;j++){
   const i=(j<10?0:6)-Math.round(j*.6);
   rec(i-2,-21+j,9,3,k);rec(i,-21+j,5,2,y);rec(i,-21+j,1,2,w);
  }
  if(kind==='flag'){
   slab(-6,-22,2,21,g);for(let j=0;j<13;j++){let cy=-22+Math.sin(j*.5+t*6);rec(-4+j,cy,1,12,k);rec(-4+j,cy+1,1,10,r);rec(-4+j,cy+5,1,2,w)}
  }
  if(kind==='cap'){
   edged(-2,-8,8,7,r);slab(-10,-5,21,3,n);rec(-2,-13,3,7,w);rec(-4,-11,7,2,w);
  }
  if(kind==='light'){
   edged(0,-16,5,5,n);slab(-6,-14,12,11,y);rec(-3,-13,6,9,l);rec(-1,-11,3,6,w);slab(-7,-4,14,3,o);slab(-7,-16,14,2,o);
  }
  if(kind==='ticket'){
   slab(-10,-15,20,13,y);rec(-8,-13,16,9,r);rec(-7,-12,14,7,l);rec(2,-13,2,9,r);rec(-5,-10,5,3,n);
  }
  ctx.restore();
 }
 function ride(kind,x,z,dir,t){
  start(x,z,dir);
  if(kind==='jet'){
   slab(-13,-20,6,14,s);rec(-12,-19,3,11,g);slab(-15,-17,3,7,r);rec(-13,-7,6,2,y);
   const burn=Math.floor(t*18)%3;
   rec(-13,-5,6,6+burn,o);rec(-12,-5,4,9+burn,y);rec(-11,-5,2,5,w);
   for(let j=0;j<4;j++)rec(-13+j%2*3,5+(t*50+j*7)%20,2,2,j%2?g:y);
  }else if(kind==='board'){
   for(const i of [-9,9])edged(i,-2,2,2,y);
   slab(-13,-6,26,2,r);rec(-14,-7,3,2,g);rec(11,-7,4,2,g);
  }else for(const i of [-10,2]){slab(i+1,-5,6,3,b);rec(i,-1,10,1,g);rec(i+9,-2,2,2,w)}
  ctx.restore();
 }
 function prop(kind,x,z,t){
  start(x,z);const lit=Math.sin(t*6)>0;
  if(kind==='beacon'){
   slab(-3,-48,6,45,n);rec(-2,-45,2,43,s);
   slab(-11,-52,22,19,k);rec(-10,-51,20,17,m);
   rec(-6,-44,13,3,n);rec(-1,-49,3,13,n);
   slab(-6,-57,12,4,lit?l:o);slab(-7,-4,14,3,s);
  }
  if(kind==='cone'){
   for(let i=0;i<14;i++){rec(-i*.38,-15+i,Math.ceil(.8*i)+2,1,k);rec(1-i*.38,-15+i,Math.ceil(.8*i),1,i>5&&i<9?w:o)}
   slab(-7,-3,15,2,n);
  }
  if(kind==='hydrant'){
   edged(0,-17,6,6,r);slab(-6,-16,12,15,r);slab(-9,-13,18,5,n);edged(0,-10,4,4,r);dot(0,-10,2,2,y);rec(-5,-20,4,2,w);
  }
  if(kind==='wind'||kind==='signal'){
   slab(-1,-50,2,49,s);
   if(kind==='wind')for(let i=0;i<23;i++)rec(i,-49+Math.sin(t*5+i*.3)*2,1,10-Math.floor(i/4),i%8<4?o:w);
   else{
    for(const i of [-1,1]){for(let j=-9;j<=9;j++)rec(j,-45+j*i,3,4,w);edged(7*i,-28,5,5,n);dot(7*i,-28,3,3,lit===(i>0)?r:a)}
   }
  }
  if(kind==='generator'||kind==='barrel'){
   slab(-11,-24,22,23,kind==='barrel'?a:n);rec(-10,-20,20,3,s);rec(-10,-6,20,3,s);
   if(kind==='generator'){rec(-6,-16,12,6,lit?m:b);rec(0,-15,2,4,w)}
  }
  if(kind==='clock'){
   slab(-3,-38,6,37,a);edged(0,-44,13,13,u);dot(0,-44,10,10,w);rec(0,-52,2,9,k);rec(0,-45,6,2,k);
  }
  if(kind==='scarecrow'){
   slab(-1,-34,3,33,a);slab(-14,-27,29,4,a);slab(-7,-28,14,13,b);edged(0,-36,8,7,o);
   rec(-12,-42,25,4,a);rec(-7,-47,14,6,u);face(-5,-36);face(3,-36);
  }
  if(kind==='dugout'||kind==='tent'){
   for(const i of [-17,17])slab(i,-29,3,28,a);
   for(let j=0;j<11;j++){
    const v=kind==='tent'?19:12;
    const X=-26+j*5;
    rec(X,-32,5,v,j%2?r:g);
    if(kind==='tent')rec(X,-37+Math.abs(j-5),5,6,j%2?r:g);
   }
  }
  ctx.restore();
 }
 return {enemy,ride,goal,prop};
})();

// Dispatch book. Each row is an independently authored stretch between beacons.
// Widths in 20 px units. Dots mark air. The first letter picks the surface,
// suffixes place an opponent, a second route (+), or a pickup (* is the find).
const calls=[
 ['Station Bay','station','clear','bag','KITS',[
  ['Roll call','Jump on germs / tap again in midair','','d12g d10a .2 d12 d14c+ d8+* .3 d9 d14g+ d12c d6k .2 d8g d12+ d10q d9'],
  ['Supply line','The yellow belts give you a push','','d9g b15 .4 d10+ c7* d8 b11c .5 n8g d9+ b14 .3 d7 d14c+ d10a v8 d9g b13 .3 d8'],
  ['Up the hose tower','Catch a lift to the upper route','','d12+ v6 .3 n9 .3 h7* n6 d12g v8 .5 c11q .5 v6 h6+ d12c n9 .3 v8 .3 n7g d9+ d10a'],
  ['Out the back','Land on red springs to bounce','','d10q s4 .5 c10 d9+ s3 .5 n8g d10c d8+ n7* .6 v7 .4 d10a b10 .4 d9g d9 s4 .6 n10'],
  ['First response','Bring the kits to 3935','','b11 .2 d10c+ n8g d9 .5 d10 s4 .4 c7 v7 .6 h8* n8 d13q+ b10 .3 d10g d11c+ d7']
 ]],
 ['Main Street','town','clear','radio','RADIOS',[
  ['Sidewalk sale','Watch for loose tires','','d12w+ d10 n7r d9a d11w n8+ d10q .2 d9 b9 .3 d15r+* n10 d12w d9 .2 d14+'],
  ['Shop awnings','Double jump from awning to awning','','n8 .4 c8 .2 h6 .4 c9r .1 n8 .5 c6* .3 h8 .4 h7q n9 .2 c7 .3 v7 .4 h7 c11r .3 n10'],
  ['Roof runners','Crows dive over the chimneys','','n10 .3 R9o .5 R11 .2 H9* .6 R12r .4 n10+ H7o .2 R10 .4 H9 .5 R9a n10r .3 c8 .4 n10'],
  ['Downhill','Skateboard / keep your momentum','board','n13w d11 b13 .3 d12w+ d9 .4 c10 d10r b14 .7 n9* d17w+ b15 .5 d14 d8a d14r+ b13 .6 d12w'],
  ['Old town square','Watch the alleys for raccoons','','d12r n9 .3 R8a .3 H7o .4 R10 n9 .5 v7 .3 h9* R12r n9 .2 n8w d12+ d9q b13 .5 d10']
 ]],
 ['Rocket Park','park','clear','rocket','ROCKETS',[
  ['Fairgrounds','Look for the rockets above the tents','','d12g+ n10 d8 s4 .6 C8* .3 v8 .2 d13b+ s5 .5 d8k b11 .2 n9q d10 s4 .5 c9 d11a'],
  ['Trampoline row','Steer in the air after each bounce','','s5 .5 s6 .6 C9b .7 h6* .4 s7 .5 C7 .6 v7 .3 s6 .5 n11g s5 .6 C8 .4 h9b .5 v8 .3 n9'],
  ['Rocket school','Jetpack / hold jump to rise / let go to dive','jet','2345565432101234566543212344321'],
  ['The midway','Pass above the bees or duck under','','d9+ v8 .3 C9 .2 h8b .3 c9 d13g+ s4 .5 C8* .6 v6 .5 h8 d11b+ d9g s4 .4 n11a d9q'],
  ['Fireworks run','Fly through the stars','jet','543210012356655321035654210035653210']
 ]],
 ['The Mill Road','farm','sunset','pup','PUPS',[
  ['Runaway pups','Round up the dogs on the hay bales','','d12t y9 d11r+ d8a .3 y10 .1 Y8* .5 y8b d14t y9 .2 d10r d13+ b12 .3 y9 d11t'],
  ['Combine trail','Beat the dust on your board','board','d15t b14 .3 n12 d14r+ y10 d13t b14 .7 y12* d15b+ d13 b12 .2 d13t d14+ y11 .5 d15r d10'],
  ['The orchard','Use the hay stacks to get above the swarm','','y10 .2 Y8b .4 h7 .6 Y8* .3 y9 d13t .5 y9 .3 Y8b y9 .3 v7 .3 h8 d13r+ y10 d10a .4 y8'],
  ['Barn loft','Crows guard the rafters','','n10r .3 c8 .2 h7o .4 h9 .5 Y9 .5 y9t d10+ v8 .4 c8 .2 h7* .3 Y9o .5 Y7 y9r .3 d13+'],
  ['Sheepdog sprint','Find the last pup by the fence','','d13t y9 .2 d12b+ b14 .4 y9 .5 Y10* .2 y8b d13t s5 .4 c9 .2 y8 d13r+ b13 .3 d11t']
 ]],
 ['Pond Patrol','river','sunset','ring','RINGS',[
  ['Boat launch','The floating docks rise with the water','','d12q+ d10 .2 l10 .2 l8 .3 u9* .5 l10q .3 d12a .3 u9 .4 l8 .3 u10b .2 d10 .3 l9q .4 d10'],
  ['Lily pads','Short hops between logs','','l9 .2 j6 .2 j7 .4 u8b .6 l8 .2 j7* .2 j6 .4 l10q .5 u8 .5 j6 .3 j7 .3 c8b .4 u8 .5 l10'],
  ['The spillway','Ride the fast current on a board','board','l14 .3 u12 .4 l11q .5 j9 .4 u11* .6 l12b .4 u12 .3 l14q .3 l12 .5 j10 .3 u11b .4 l14'],
  ['Goose island','Bounce across the flock','','d12q n8 .2 u10q .4 l9 .3 d13q+ s4 .6 c9* .3 j7 .5 j8 .3 l10q d12+ .4 u10 .3 l9q .3 d11'],
  ['The nest','Stomp the crown three times','','d11q s4 .4 c8 .3 l10b .2 j6 .4 u9 .3 l10q .6 u9* .2 j8 .4 d13q+ n9 .5 l9 .3 d11a d10']
 ]],
 ['Black Ice','town','ice','badge','BADGES',[
  ['Frozen plaza','Skates / tap the other way to brake','skate','i14z i13+ i11 .3 i13w i14 .4 n12* i12 .3 i11z i11+ i12a b14 .5 i13w i14 .4 i12'],
  ['Long jump','Launch off the springs at speed','skate','i10 s5 .7 n12 .6 i13z i12 s5 .5 c10 .7 h10* .8 n12z i11 s5 .6 n12 .6 i13a i12 .6 i13w'],
  ['Skate park','Take the high line over the snowballs','skate','i13z+ n11 .3 c9 .4 n10w i14+ .5 n12z i13 .6 n10+ c10* .5 h9 i13z+ i10 .6 i13 i13w'],
  ['Hilltop rink','Loose ice breaks under your feet','','i12z .2 f7 .3 f7 .5 i10+ .4 f7 .3 f8* .5 n10z .3 i10a .2 f6 .4 f8 .4 v8 .4 c10w .4 i13+'],
  ['Speed trials','Keep your line past the last snowbank','skate','i15w .6 i12z i13+ b15 .2 i12 s6 .7 c12* n11z .3 i14+ i12 .6 n10w i13 s6 .6 n12 .4 i13z i14']
 ]],
 ['Bridge Run','river','clear','flag','FLAGS',[
  ['Road closed','The striped bridge deck gives way','','d13w .3 f9 .2 f8 .4 n10g .4 f8 .3 v7 .3 h8* .2 c10 .5 f8 .4 d12+ .3 f9 .3 f8 .4 d12w'],
  ['Hoist house','Ride the teal lifts up the girders','','v8a .3 v8 .2 c9o .6 v7 .2 h8 .5 v7 .3 c10* .4 v8 .1 v7 .6 n11w .2 v8 .6 h8o .4 v8 .3 n10'],
  ['Steel cables','Bounce high above the river','','d11w s4 .5 h8 .7 C8 .5 h9o .3 v8 .5 f7 .6 v7 .4 h9* .3 c8o .5 n10 s5 .2 h8 .5 v7 .3 n10'],
  ['Below deck','Thread the gaps on the pontoons','','l10q .3 j7 .4 u9 .3 f8 .5 l10q .2 u9 .4 j7* .6 j6 .3 v9 .5 l10o .2 f8 .4 f7 .2 u8 .3 l11q'],
  ['Bridge collapse','Keep rolling as the deck falls away','board','d15w b13 .6 f10 .5 f10 .4 n13o .6 f10 .7 f10* .7 f11 .4 v10 .3 d12w+ b14 .5 f11 .6 f10 .5 d13']
 ]],
 ['Lights Out','station','night','fuse','FUSES',[
  ['Power cut','Grab a fuse to light the next stretch','','d12g+ d9 n8* d10e .3 d11+ b13 .3 n9r d12e .2 v8 .4 c10a d12g+ d12e .3 d10 n9'],
  ['Breaker room','Watch the arcs bounce across the floor','','d12e n9 .3 v9 .4 c10* .6 h8e .3 v7 .5 d13e+ d8a .2 c10g .4 n10e d12+ .4 d11 .3 b11 .4 d11e'],
  ['Battery backup','Follow the lamps through the tunnel','','n10 .4 c9m .2 v8* .5 h9 .3 v8m .3 n10e d12+ .2 d12g .5 v8 .4 c10m .3 h9 .4 n10e .4 d12a'],
  ['Substation','The belts change direction','','b12 .5 d11e B9 d10g+ v8 .3 c9* .4 n10 b12 .4 d13e+ B10 .5 n11r d11 .4 b10 .5 d12e d10a'],
  ['Restore power','Light the bay for the crew','','d13e+ n10 s4 .6 c10m .3 h9* .2 v8 .4 n10e .3 d12g+ b13 .5 d13m .2 v8 .4 c10e .5 n9 d12']
 ]],
 ['Crosswinds','farm','tornado','star','PATCHES',[
  ['Lift off','Hold jump to fly / release to dive','jet','12345432112345565432100123456543210'],
  ['Turbine field','Watch the windsock between towers','','n10 s4 .6 C9 .3 h8o .5 v8 .4 C9* .2 v8 .4 C8 .3 h9d .5 v8 .2 C9 .6 s6 .4 h9 .4 c9o .3 n10'],
  ['Drone alley','Fly above and below the drones','jet','66543100245665421002345654210023456654310'],
  ['Cloud hopping','Watch for updrafts on the way down','','v9 .5 C8o .6 h8 .2 C9 .3 v8 .4 C8d .3 v8 .2 h9* .6 C8 .5 c9d .2 v8 .3 C9 .5 h8o .4 v8 .3 n10'],
  ['Tailwind','Weave through the last flight gates','jet','123565421002345654210134566543212456543210']
 ]],
 ['Midnight Honk','river','night','light','LAMPS',[
  ['Night ferry','Light the river with lanterns','','l11q .3 u9 .2 l9* .4 j7 .6 u10m .2 j7 .4 l10q .3 u8 .4 j8 .3 l11m .2 u9 .4 l11 .4 d11a'],
  ['Moon tide','Catch the rising pontoons','tide','u10 .2 u9 .4 u10q .4 j8 .3 u9* .5 u10 .2 u9m .2 j8 .6 u9 .3 u9q .3 u10 .5 j8 .2 u10 .5 l11'],
  ['Bat colony','Watch the shadows above the floodwall','','d12m+ n9 .3 l10q .3 v8 .4 h8* .5 c9m .2 n10 .4 d13q+ .2 u9 .3 v8 .4 c10m .3 h8 .4 n10 .4 l10q'],
  ['Lightship','Cross the estuary by jetpack','jet','123445665431012345554310023456532101'],
  ['Foghorn','Wait for the honk / jump the charge','tide','l10q .4 u10 .3 u9 .2 l10m .5 j8 .5 u9* .3 u9 .3 l11q .2 j8 .2 u9m .4 l10 .5 u10 .5 d12q+ d10a']
 ]],
 ['Frozen Creek','river','ice','key','KEYS',[
  ['Thin ice','Keep moving on cracked ice','','i12z .2 f8 .2 f9 .3 i10m .6 f8 .5 v8 .2 c9* .3 f8 .4 i12z .3 f8 .5 f9 .5 v8 .3 i11m .3 i11a'],
  ['Blue caverns','Follow the bats through the ice','dark','i12m+ .4 n10z .5 c10 .3 h8m .2 v8 .4 f9* .3 f8 .5 n10z .3 i13+ .3 v8 .4 c10m .5 n9 .4 f9 .4 i11'],
  ['Glacier chute','The skates are back / brake early','skate','i14z b14 .6 i13m+ .6 f10 .5 f11 .5 n12* .3 i14z .7 i13 .5 f11 .6 i14m .5 i14z s6 .8 n13 .6 i14'],
  ['Icefall','Leap from lift to lift','','v9 .3 f9 .2 v8 .5 h9m .6 v8 .4 f8 .2 v8 .3 h9* .6 v8 .4 c9m .5 f9 .2 v8 .2 f8 .4 n11z .4 i12'],
  ['Creek sprint','Race the cracking river','skate','i13m+ i13z .5 f11 .5 f11 .4 i14z .7 n13 .6 f11* .6 i14m .4 f11 .3 i13z .3 f11 .6 f10 .5 i13 .5 i14m']
 ]],
 ['Last Train','town','sunset','ticket','TICKETS',[
  ['The crossing','Beat the wheels to the freight yard','','d13w+ b14 .2 d12r .2 T12 .5 t11* .3 T12o .4 t12 .3 d12w+ b12 .5 d12q .4 n10 .4 T11a .4 t12'],
  ['Boxcars','Jump between the moving cars','train','t12w .4 T12 .5 X11o .3 T12* .6 t13w .4 t11 .2 T12r .5 X11 .4 T12o .3 t13 .6 t12w .5 T11 .2 t12'],
  ['Flatbed express','Ride your board over the couplers','board','t14w .5 t14 .6 T13o .7 t14w .3 t13 .4 t13* .5 T14r .6 t13 .5 t13w .5 T13 .5 X13o .7 T14 .4 t14w'],
  ['Signal tower','Scale the cranes above the tracks','','T12 .3 v9 .5 h9o .3 v9 .5 T12w .4 t12 .2 v9 .6 h9* .3 X12r .5 v9 .2 T11 .5 t12w .3 v9 .2 n11'],
  ['Locomotive','Run against the headwind','train','t12r .4 T12 .3 X12o .2 T13w .6 t12 .5 t12r .4 T13 .6 X11* .2 T12w .3 t12 .3 X12o .3 T12 .4 t12w .6 d12']
 ]],
 ['Park Blackout','park','night','cap','CAPS',[
  ['First base','Stomp a pitch to send it flying','ball','d14p d13+ n11r d13p .3 d13a .3 n10* d12p d14+ b12 .3 d14p .4 d12r d11+ d13p d12'],
  ['Second base','The pitches bounce higher','ball','d13p .3 n11 .5 c11p .3 n11r d14+ b12 .6 n12p .3 c11* .4 h10 .3 d13p+ .4 d14r .4 d14p d12a'],
  ['Third base','Slide through the outfield','board','d16p b14 .3 d15r+ d15p .6 n14 .6 d15p+ b14 .4 n13* d15p .4 d14r d16+ .6 n14p .5 d14a d15p'],
  ['Home plate','A home run lights up the park','ball','d14p n12p .3 c11 .3 n11r d14p+ .5 d13p .3 v10 .3 c11* .3 h10p .4 v9 .4 n12r d14p+ .4 d14p'],
  ['Extra innings','Sprint under the stadium lights','ball','d14p+ n12r .4 d14p s5 .2 c11p .5 n12 .4 d14p+ .3 d13r n11* .4 d14p .5 d13p b13 .5 d14r d14p']
 ]],
 ['Twister Alley','farm','tornado','pup','PUPS',[
  ['Gale warning','Gusts reverse / jump late','','d13t y10l .3 Y10o .4 y9 .5 d13t+ .2 v9 .4 C9* .3 h9d .4 n10 .5 b12 .2 d12t+ .3 f9 .3 y10 .4 d13o'],
  ['Debris field','Steer around the flying debris','jet','234565310012345665432100134565321035654321'],
  ['High ground','Use the springs to escape the fields','','y10t s5 .6 C9 .5 h9o .3 v9 .2 C9 .4 h9d .3 v9 .5 C9* .4 v9l .3 n11 s5 .6 C9o .2 v9 .4 n10'],
  ['Eye of the storm','Fly the calm path through the eye','jet','665421013565432101245566531012456654321210'],
  ['Storm shelter','Ride across the falling roofs','board','d14a b14 .6 R14o .5 f11 .3 f11 .4 R14t .5 H13* .7 f11 .3 R14d .3 n12 .5 d14t+ b14 .3 f11 .5 d14o'],
  ['Aftermath','Find the last dog in the rubble','','d13t+ .3 f9 .4 y10 .3 Y10o .5 v9 .3 R11 .2 H10* .6 R12d .5 f9 .2 f9 .5 n11r .3 d13+ .4 d13t .4 d12']
 ]],
 ['The Goose King','station','sunset','key','KEYS',[
  ['Drawbridge','Recover the keys to the royal roost','','d13q .2 f9 .2 l11q .3 j8 .5 u10 .4 j8 .5 f9 .3 v9 .5 h10* .2 c10o .6 n11 .4 d13q+ .3 f9 .2 d12a'],
  ['Royal guard','Climb the battlements','','R12q .6 H11 .4 v9 .3 h10o .4 R12 .5 H11* .3 R12q .2 f9 .6 f9 .2 n12q .5 v9 .2 H11o .6 R11 .4 d12'],
  ['Clockwork','Watch the gears and the belts','','b13 .5 d13w+ B10 .3 v9 .3 h10e .3 v9 .5 n12w b12 .2 c10* .4 h10e .3 v9 .4 d13q+ B10 .3 d12w .4 n11'],
  ['Sky guard','Fly past the royal sentries','jet','012345653210013566543210134565431023456543210'],
  ['Bell tower','Climb to the crown','','n12q s5 .6 C9 .4 h10o .3 v9 .5 H11q .2 R12 .6 f9 .3 v9 .5 h10* .2 v9 .3 H11o .3 f9 .4 R11q .6 n11'],
  ['Throne room','Jump the charge / stomp the crown','','d13q+ b14 .5 R12w .4 f10 .3 v9 .4 H11q .5 f9 .2 R11* .3 n11e .4 d13q+ .6 f9 .3 f9 .4 d12w d11a']
 ]]
];
const dimensions={germ:[17,17],cot:[29,19],goose:[23,21],boss:[48,49],bat:[23,15],bee:[21,17],
 raccoon:[28,19],snowball:[22,22],ball:[18,18],wheel:[24,24],spark:[20,20],drone:[32,19],crow:[26,19],hay:[24,24]};
const foeTypes={g:'germ',q:'goose',c:'cot',m:'bat',b:'bee',r:'raccoon',z:'snowball',p:'ball',w:'wheel',e:'spark',d:'drone',o:'crow',t:'hay'};
const pickupTypes={a:'aed',k:'coffee',l:'life'};
const tiles={
 d:['floor',220],n:['floor',183],c:['step',148],h:['step',105],v:['lift',163,33],f:['fragile',194],
 s:['spring',207],b:['belt',220],B:['belt',220],i:['ice',220],y:['hay',187],Y:['hay',141],
 R:['roof',155],H:['roof',108],C:['cloud',133,9],t:['train',202],T:['train',163],X:['train',120],
 l:['raft',204,6],u:['raft',176,23],j:['log',193,12]
};
function route(id){
 const [name,scene,weather,find,finds,sections]=calls[id-1],boss=id%5===0;
 const floors=[],items=[],enemies=[],props=[],legs=[],gates=[];
 function slab(x,w,code){
  const [kind,base,move=0]=tiles[code],solid='dnyYRHibBs'.includes(code);
  const f={x,w,base,y:base,move,kind,solid,dir:code==='B'?-1:1,life:1,touch:0};
  floors.push(f);return f;
 }
 function item(kind,x,y,f=null){
  items.push({kind,x,y,base:y,f,used:false});
 }
 function foe(kind,x,y,span,leg){
  const [w,h]=dimensions[kind],speed={germ:31,cot:86,goose:45,boss:52,raccoon:67,bee:51,bat:77,crow:83,
   wheel:90,ball:105,snowball:86,drone:59,hay:75,spark:33}[kind]+id*2;
  const fly=['bee','bat','crow','drone'].includes(kind);
  const bounce=({ball:leg===0?42:leg===1?79:60,spark:40,hay:19})[kind]||0;
  enemies.push({x,y,base:y-(fly?56:0),w,h,kind,a:x-span,b:x+span,dir:-1,speed,fly,bounce,phase:x*.012,
   hp:kind==='boss'?2+id/5:1,flash:0,attack:'walk',timer:1.6});
 }
 let x=0;
 for(const [i,[title,hint,ride,plan]] of sections.entries()){
  const start=x;
  legs.push({start,title,hint,ride,spawn:x+52});
  slab(x,194,'d');
  if(i)props.push({kind:'beacon',x:x+27,y:220});
  if(i===0&&id===1)props.push({kind:'cone',x:20,y:220});
  if(i)for(let j=0;j<3;j++)item('star',x+86+j*24,205);
  if(i===0)for(let j=0;j<3;j++)item('star',x+112+j*24,205);
  x+=194;
  if(ride==='jet'){
   // The score line describes the actual flight path. Each gate has a
   // clear opening centered on it, with a bonus for flying through.
   for(let j=0;j<plan.length;j++){
    const y=215-Number(plan[j])*20,mid=j===Math.floor(plan.length/2);
    if(j%4===1)gates.push({x,y,used:false});
    if(j%4===3&&j>3&&j<plan.length-2){
     const kind=id===14?'hay':id===10?'bat':id===15?'crow':id===3?'bee':'drone';
     foe(kind,x,y<158?219:104,13,i);
     Object.assign(enemies.at(-1),{base:y<158?219:104,fly:false,bounce:0,orbit:11});
    }
    item(mid?'find':'star',x,y-4);
    x+=103;
   }
   slab(x,178,'d');x+=178;continue;
  }
  let index=0;
  for(const token of plan.split(' ')){
   const [,code,n,mods]=token.match(/^([a-zA-Z.])(\d+)(.*)$/),width=Number(n)*20;
   if(code==='.'){x+=width;continue}
   const f=slab(x,width,code),mid=x+width/2;
   // The cable and canopy routes have lower safety nets with their own rewards.
   if((id===7&&i===1||id===9&&i===3||id===15&&i===4)&&index%4===2){
    const net=slab(x-48,width+96,id===7?'l':'f');
    item(index===2?'aed':'coffee',mid,net.y-6,net);
   }
   if(id===1&&i===0&&index===0){
    for(let j=-2;j<=2;j++)item('star',mid+j*32,139+j*j*13);
   }
   if(index%6===1&&width>=180&&f.solid&&!mods.includes('+')&&f.kind==='floor'){
    const kind=['','hydrant','hydrant','tent','scarecrow','barrel','cone','cone','generator','wind','barrel','barrel','signal','dugout','wind','clock'][id];
    props.push({kind,x:x+25,y:f.base});
   }
   let ledge=f;
   if(mods.includes('+'))ledge=slab(mid-59,118,code==='n'?'h':'c');
   for(const mod of mods){
    if(foeTypes[mod])foe(foeTypes[mod],mid,f.y,Math.max(8,width/2-26),i);
    if(pickupTypes[mod])item(pickupTypes[mod],mid,ledge.y-4,ledge);
    if(mod==='*')item('find',mid,ledge.y-4,ledge);
   }
   if(!(id===1&&i===0&&index===0)&&!mods.match(/[akl*]/)&&code!=='s'){
    const rise=mods.match(/[gqcrzpwet]/)&&ledge===f?52:11;
    const count=width>200?3:index%3===0?2:1;
    for(let j=0;j<count;j++){
     const step=j-(count-1)*.5;
     item('star',mid+step*28,ledge.y-rise+(rise>15?Math.abs(step)*10:0),ledge);
    }
   }else if(code==='s'){
    item('star',mid,156);item('star',mid+22,110);
   }
   if(index===5&&i===1&&code!=='s')item('life',mid+36,Math.max(87,f.y-72),f);
   if(index===9&&i%2===0&&!mods&&width>130)item('coffee',mid+49,f.y-5,f);
   index++;x+=width;
  }
 }
 slab(x,boss?810:350,'d');
 const arena=x+72;
 if(boss){
  item('aed',x+27,207);foe('boss',arena+315,220,0,0);
  Object.assign(enemies.at(-1),{a:arena+38,b:arena+369,phase:0});
  x+=460;
 }
 return {id,name,scene,weather,find,finds,legs,leg:0,floors,enemies,items,props,gates,arena,boss,
  total:items.filter(o=>o.kind==='star').length,goal:x+165,end:x+350};
}

const saveKey='millstadt.codeyellow.v1';
let best=0,unlocked=1,muted=false,records={},pending=null;
try{
 const s=JSON.parse(localStorage.getItem("district39.arcade.code-yellow."+(saveKey)));
 if(s){
  best=Math.max(0,s.best|0);unlocked=clamp(s.unlocked|0,1,15);muted=!!s.muted;
  if(s.records&&typeof s.records==='object')records=s.records;
  if(s.pending&&s.pending.id<=unlocked&&calls[s.pending.id-1]?.[5]?.[s.pending.leg]&&s.pending.leg>0)pending=s.pending;
 }
}catch{}
function store(){
 best=Math.max(best,score);
 try{localStorage.setItem("district39.arcade.code-yellow."+(saveKey),JSON.stringify({unlocked,best,muted,records,pending}))}catch{}
}
let mode='title',level=1,world,medic,lives,score=0,clock=0,t=0,cam=0,coming=pending?.id||unlocked;
let checkpoint,activeBoss,shield,coffee,streak,pops=[],toast='',toastTime=0,delay=0;
let stars,blockTime,dead=false,findCount=0,losses=0,medals=0,lightTime=0,brief=0,chain=0,ballRun=0;
function view(next){
 mode=next;canvas.dataset.state=mode;
 $('pads').hidden=next==='map';
 $('pause').hidden=!['play','pause'].includes(next);
 $('pause').setAttribute('aria-label',mode==='pause'?'Resume':'Pause');
 $('pauseIcon').setAttribute('d',mode==='pause'?'M5 3L21 12 5 21Z':'M5 4h5v16H5zM14 4h5v16h-5z');
}
function notice(msg,seconds=1.7){toast=msg;toastTime=seconds}
function launch(id,fresh,resume=false){
 if(fresh){score=0;lives=4}
 level=id;world=route(id);clock=0;checkpoint=52;stars=0;delay=0;
 activeBoss=null;shield=false;coffee=0;pops=[];blockTime=0;toastTime=0;
 findCount=losses=medals=lightTime=chain=ballRun=0;
 if(resume&&pending?.id===id){
  const s=pending;
  world.leg=s.leg;checkpoint=world.legs[s.leg].spawn;
  stars=s.stars;findCount=s.found;score=s.score;lives=Math.max(1,s.lives);
  losses=s.losses;clock=s.time;shield=s.shield;
  for(const o of world.items)if(o.x<checkpoint-52)o.used=true;
 }
 spawn(checkpoint);view('play');
 brief=3;canvas.dataset.call=level;
}
function spawn(x){
 for(const f of world.floors)if(f.touch){f.touch=0;f.life=1}
 medic={x,y:220,vx:0,vy:0,dir:1,on:world.floors.find(f=>f.base===220&&f.x<=x&&f.x+f.w>=x),
  grace:.1,jump:0,air:true,boost:false,immune:x===52?0:1.8};
 cam=clamp(x-121,0,world.end-480);streak=0;dead=false;
}
function scatter(x,y,color,n=9){
 for(let i=0;i<n;i++)pops.push({x,y,c:color,vx:Math.cos(i*2.37)*66,vy:-44+Math.sin(i*2.37)*69,life:.44});
}
function points(x,y,n,msg='+'+n){
 score+=n;if(msg)pops.push({x,y,life:.82,msg,vy:-32,vx:0});
}
function damage(fall){
 const p=medic;
 if(dead||(!fall&&p.immune>0))return;
 if(shield){
  shield=false;sfx('save');scatter(p.x,p.y-16,mint);
  if(fall)spawn(checkpoint);
  else{p.vx=-p.dir*101;p.vy=-186;p.on=null;p.air=true}
  medic.immune=1.65;notice('AED SAVE',1);return;
 }
 dead=true;lives--;losses++;sfx('hurt');coffee=0;delay=.72;store();
 p.on=null;p.vy=-231;p.vx=0;
}
function gust(){
 if(world.weather!=='tornado')return 0;
 const phase=clock%6;
 return phase<1.6?1:phase>=3&&phase<4.6?-1:0;
}
function animateFoe(e,dt){
 if(e.hp<=0)return;
 e.phase+=dt;e.flash=Math.max(0,e.flash-dt);
 if(e.kind!=='boss'){
  if(e.fly)e.y=e.base+Math.sin(clock*3.4+e.phase*.1+e.a)*25;
  if(e.orbit)e.y=e.base+Math.sin(clock*3.4+e.a)*e.orbit;
  if(e.bounce)e.y=e.base-Math.abs(Math.sin(clock*(e.kind==='ball'?3:4)+e.a))*e.bounce;
 }else{
  if(!activeBoss)return;
  e.timer-=dt;
  if(e.timer<=0){
   if(e.attack==='walk'||e.attack==='retreat'){e.attack='aim';e.timer=level===15?.47:.67;e.dir=medic.x<e.x?-1:1;sfx('honk')}
   else if(e.attack==='aim'){e.attack='dash';e.timer=.9}
   else{e.attack='walk';e.timer=1.75-level*.04}
  }
  if(e.attack==='aim'||(e.attack!=='retreat'&&e.flash>.42))return;
 }
 e.x+=e.dir*dt*(e.attack==='dash'?197+level*4:e.attack==='retreat'?315:e.speed);
 if(e.x<e.a||e.x>e.b){
  e.dir=e.x<e.a?1:-1;e.x=clamp(e.x,e.a,e.b);
  if(e.attack==='dash'){e.attack='walk';e.timer=level===15?.72:1.25}
 }
}
function take(o){
 const p=medic;
 if(o.used||Math.abs(p.x-o.x)>16||p.y<o.y-16||p.y-26>o.y)return;
 o.used=true;
 if(o.kind==='star'){
  stars++;points(o.x,o.y-22,50,'');sfx('star');
  if(stars%30===0){shield=true;notice('30 STARS / AED READY',1.1);sfx('save')}
 }else if(o.kind==='find'){
  findCount++;shield=true;lightTime=14;sfx('save');
  const tag=world.finds+' '+findCount+'/'+world.legs.length;
  notice(({8:'POWER ON',10:'LIGHT ON',4:'PUP SAFE',14:'PUP SAFE'})[level]||tag,1.3);
  points(o.x,o.y-25,500,'+500');scatter(o.x,o.y-11,mint,15);
 }else{
  if(o.kind==='aed')shield=true;
  if(o.kind==='coffee')coffee=7;
  if(o.kind==='life')lives=Math.min(9,lives+1);
  sfx('pickup');points(o.x,o.y-24,125,{aed:'SHIELD',life:'1 UP',coffee:'SPEED'}[o.kind]);
 }
 scatter(o.x,o.y-7,gold,6);
}
function enterLeg(w,leg){
 w.leg=leg;checkpoint=w.legs[leg].spawn;brief=2.75;chain=0;toastTime=0;
 medic.air=true;
 pending={id:level,leg,stars,found:findCount,score,lives,time:clock,losses,shield};
 store();sfx('save');scatter(medic.x,medic.y-8,mint,14);
}
function finish(w){
 const full=findCount===w.legs.length,clean=losses===0;
 medals=1+Number(full)+Number(clean);
 score+=500+(stars===w.total?1000:0)+(full?1200:0)+(clean?800:0);
 const prev=records[level];
 records[level]={time:Math.min(prev?.time||Infinity,clock),stars:Math.max(stars,prev?.stars||0),
  total:w.total,medals:Math.max(medals,prev?.medals||0)};
 if(pending?.id===level)pending=null;
 unlocked=Math.max(unlocked,Math.min(15,level+1));coming=Math.min(15,level+1);
 store();view(level===15?'win':'clear');sfx('clear');delay=.42;
}
function update(dt,input){
 const p=medic,w=world;
 if(mode!=='play')return;
 clock+=dt;delay-=dt;toastTime-=dt;brief-=dt;lightTime-=dt;
 pops=pops.filter(o=>{
  o.life-=dt;o.x+=o.vx*dt;o.y+=o.vy*dt;if(o.c)o.vy+=258*dt;return o.life>0;
 });
 if(dead){
  p.vy+=880*dt;p.y+=p.vy*dt;
  if(delay<=0){
   if(lives<=0){view('over');return}
   spawn(checkpoint);medic.immune=1.85;notice('BACK IN SERVICE',1);
  }
  return;
 }
 const leg=w.legs[w.leg],ride=leg.ride,jet=ride==='jet';
 for(const f of w.floors){
  if(f.move){
   const tide=ride==='tide'&&f.kind==='raft';
   const y=f.base+Math.sin(tide?clock*2.1+f.x*.004:clock*2.2+f.x)*(tide?38:f.move);
   if(p.on===f)p.y=y;f.y=y;
  }
  if(f.touch){
   f.life=clamp(1-(clock-f.touch)/.6,0,1);
   if(!f.life&&p.on===f)p.on=null;
   if(clock-f.touch>2.5){f.touch=0;f.life=1}
  }
 }
 p.immune=Math.max(0,p.immune-dt);coffee=Math.max(0,coffee-dt);
 const horizontal=Number(!!input.right)-Number(!!input.left),ice=w.weather==='ice';
 const top=(input.run?216:149)+(coffee>0?32:0)+(ride==='board'?74:jet?52:ride==='skate'?58:0);
 const accel=p.on?(ice?(horizontal?490:185):ride==='board'?710:1450):980;
 const push=p.on?.kind==='belt'?p.on.dir*65:0;
 const headwind=ride==='train'&&w.leg===4&&horizontal>0?26:0;
 const target=horizontal*top+gust()*(level===14?52:35)+push-headwind;
 p.vx+=clamp(target-p.vx,-accel*dt,accel*dt);
 if(horizontal)p.dir=horizontal;
 if(p.on)p.grace=.104;else p.grace=Math.max(0,p.grace-dt);
 if(jet){
  p.jump=0;p.boost=false;
  p.vy=clamp(p.vy+(input.jump?-1000:820)*dt,-206,218);
 }else{
  if(p.jump>0&&(p.grace>0||p.air)){
   const extra=p.grace<=0;
   if(extra)p.air=false;
   p.vy=extra?-355:-389;p.on=null;p.jump=p.grace=0;p.boost=false;
   sfx(extra?'double':'jump');scatter(p.x,p.y,extra?mint:paper,extra?8:4);
  }
  p.jump=Math.max(0,p.jump-dt);
  if(!input.jump&&!p.boost&&p.vy< -177)p.vy=-177;
  p.vy=Math.min(530,p.vy+910*dt);
 }
 const oldY=p.y;
 p.x=clamp(p.x+p.vx*dt,activeBoss?w.arena:leg.start+10,activeBoss?w.arena+407:w.end-12);
 p.y+=p.vy*dt;p.on=null;
 if(p.y<66){p.y=66;p.vy=Math.max(0,p.vy)}
 if(jet&&p.y>220){p.y=220;p.vy=0}
 if(p.vy>=0)for(const f of w.floors){
  if(f.life>0&&p.x+6>f.x&&p.x-6<f.x+f.w&&oldY<=f.y+1.1&&p.y>=f.y){
   p.y=f.y;p.vy=0;p.on=f;streak=0;p.air=true;p.boost=false;
   if(f.kind==='fragile'&&!f.touch)f.touch=clock;
   if(f.kind==='spring'){p.vy=-515;p.boost=true;p.on=null;p.grace=0;sfx('spring');scatter(p.x,p.y,red,9)}
   break;
  }
 }
 if(p.y>290){damage(true);return}
 if(w.legs[w.leg+1]&&p.x>=w.legs[w.leg+1].start+10)enterLeg(w,w.leg+1);
 if(w.boss&&!activeBoss&&p.x>=w.arena){
  activeBoss=w.enemies.at(-1);checkpoint=w.arena+8;
  notice('JUMP ON THE CROWN',1.45);
 }
 for(const o of w.items){
  if(o.used||Math.abs(p.x-o.x)>550)continue;
  if(o.f)o.y=o.base+o.f.y-o.f.base;
  take(o);
 }
 for(const g of w.gates)if(!g.used&&p.x>=g.x){
  g.used=true;
  if(Math.abs(p.y-g.y)<30){
   chain++;points(g.x,g.y-28,100*Math.min(5,chain),'X'+chain);scatter(g.x,g.y,mint);sfx('pickup');
  }else chain=0;
 }
 for(const e of w.enemies){
  if(!e.hp)continue;
  animateFoe(e,dt);
  if(e.flash>0||Math.abs(p.x-e.x)>=e.w/2+6||p.y<e.y-e.h||p.y-23>=e.y)continue;
  if(p.vy>=0&&oldY<=e.y-e.h+10){
   p.y=e.y-e.h;p.vy=input.jump?-370:-276;p.on=null;p.grace=0;p.air=true;p.boost=true;
   streak++;e.hp--;e.flash=.65;
   points(e.x,e.y-e.h-13,e.kind==='boss'?500:100*Math.min(streak,5));
   scatter(e.x,e.y-e.h,gold,12);sfx('stomp');
   if(e.kind==='ball'){
    ballRun++;lightTime=8;points(e.x,e.y-32,250,'HOME RUN!');
    pops.push({x:e.x,y:e.y,kind:'ball',vx:290,vy:-340,life:.75});
   }
   if(e.kind==='boss'){
    e.attack='walk';e.timer=1.22;e.dir=e.x>w.arena+198?-1:1;
    if(e.hp&&level>=10){e.attack='retreat';e.timer=level===10?.53:.62;e.flash=.7}
    if(!e.hp){activeBoss=null;w.boss=false;notice('THE ROAD IS CLEAR');sfx('save')}
   }
  }else{damage(false);if(dead)return}
 }
 const focus=activeBoss?w.arena-34:clamp(p.x-145,0,w.end-480);
 cam+=clamp((focus-cam)*8,-490,490)*dt;
 if(!w.boss&&p.x>=w.goal-13&&p.y>=206&&p.y<=222)finish(w);
}

// Fifteen dispatches on one continuous road. Cache the landscape and road
// markings so the mobile map only repaints its indicators, water and wind.
const callMap=(()=>{
 const stops=[[44,67],[140,73],[237,63],[329,72],[429,67],
              [432,124],[335,119],[240,128],[142,120],[46,124],
              [47,180],[143,185],[239,176],[334,185],[433,179]];
 const regions=['MILLSTADT','CREEK COUNTRY','GOOSE RIDGE'];
 const ribbonColors=['#87eb92','#8de9fb','#ffb563'];
 const navy='#172942',shadow='#17263b',snow='#edfff9',white='#fffcea';
 let base,prev=-1,moved=0,from=0,fromY=0,marker=0,markerY=0,priorTime=-1;

 function hit(x,y){
  if(x>=0&&x<76&&y>=0&&y<37)return 'back';
  if(x>=354&&x<480&&y>=211&&y<270)return 'play';
  let closest=null,best=Infinity;
  for(let i=0;i<15;i++){
   const [u,v]=stops[i];
   const dy=Math.abs(y-v);
   if(Math.abs(x-u)<=32&&dy<=25&&dy<best){best=dy;closest=i+1}
  }
  return closest;
 }
 function step(id,key){
  const row=Math.floor((id-1)/5),col=(id-1)%5;
  if(key==='up')return row?id-2*col-1:id;
  if(key==='down')return row<2?id+9-2*col:id;
  if(key!=='right'&&key!=='left')return id;
  const delta=(key==='right'?1:-1)*(row===1?-1:1);
  // At a hairpin, continuing forward moves round the bend.
  if(delta<0&&col===0)return id;
  return Math.min(15,id+delta);
 }
 const road=[];
 function trace(x,y,u,v){
  const count=Math.max(Math.abs(u-x),Math.abs(v-y));
  for(let j=0;j<count;j++)road.push([Math.round(x+(u-x)*j/count),Math.round(y+(v-y)*j/count)]);
 }
 function terrain(){
  const sheet=document.createElement('canvas');sheet.width=480;sheet.height=270;
  const g=sheet.getContext('2d');
  function b(x,y,w,h,c){g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),w,h)}
  function line(x,y,u,v,c,k=1){
   const n=Math.max(Math.abs(x-u),Math.abs(y-v),1);
   for(let j=0;j<=n;j++)b(x+(u-x)*j/n,y+(v-y)*j/n,k,k,c);
  }
  function oval(x,y,w,h,c){
   for(let j=-h;j<=h;j++){
    const d=Math.round(w*Math.sqrt(1-j*j/(h+.42)**2));
    b(x-d,y+j,d*2+1,1,c);
   }
  }
  let seed=3935;
  const rnd=n=>(seed=seed*16807%2147483647)*n/2147483647|0;
  const olive='#588b54',ever='#266558',green='#78bb57',leaves='#b6db62',pine='#286373',
        blue='#329ec5',sky='#65d3e3',tide='#a4fcf0',wheat='#e2ac59',rust='#a95f42';
  b(0,30,480,190,'#acd96b');
  for(let i=0;i<100;i++)oval(rnd(480),35+rnd(68),10+rnd(28),3+rnd(6),i%3?'#9bd166':'#bfdf72');
  for(let x=0;x<480;x+=3){
   const y=93+Math.sin(x/36)*4+Math.cos(x/17)*3;
   b(x,y,3,75,'#d8ede7');b(x,y,3,2,'#619e88');b(x,y+2,3,3,'#c7e4af');
   const z=149+Math.cos(x/31)*6+Math.sin(x/9)*1.8;
   b(x,z,3,70,'#ecc470');b(x,z,3,3,'#acd1bd');b(x,z+3,3,2,'#fff0a9');
  }
  for(let i=0;i<90;i++){
   const x=rnd(480);
   oval(x,108+rnd(35),rnd(18)+4,1+rnd(3),i%2?'#bedfdc':'#e8faf3');
   oval(x,161+rnd(47),rnd(25)+5,2+rnd(5),i%2?'#efca7d':'#e7b86a');
  }
  for(let i=0;i<430;i++){
   const x=rnd(480),y=36+rnd(175);
   const c=y<91?olive:y<147?'#8db8b9':'#c18a44';
   b(x,y,2+rnd(3),1,c);if(rnd(3)===0)b(x+2,y-2,1,2,c);
  }
  // Pond and winding river, with low sandbars and a truss bridge.
  const stream=x=>116+Math.sin(x/36)*11+Math.sin(x/14)*3+Math.sin(x/79)*6;
  for(const [r,c] of [[18,'#6fa89d'],[16,snow],[13,blue],[8,sky]]){
   for(let x=0;x<480;x+=2){
    const y=stream(x),h=Math.round(r-1.9*Math.sin(x/14));
    b(x,Math.round(y)-h,2,2*h,c);
   }
  }
  for(let i=0;i<85;i++){const x=rnd(480);b(x,stream(x)-7+rnd(15),3+rnd(5),1,i%2?tide:blue)}
  for(const [r,c] of [[18,olive],[16,'#fce791'],[13,blue],[10,sky]]){
   oval(425,55,r+19,r,c);oval(454,59,r,r,c);
  }
  // Patches of corn and a diagonal railway to the southern edge.
  for(let i=0;i<13;i++){
   line(163+i*5,198,181+i*5,158,'#bd8639',2);line(165+i*5,198,183+i*5,158,'#ffe588');
  }
  for(let i=0;i<29;i++)line(15+i*6,207-i*.3,13+i*6,214-i*.3,rust,2);
  for(const y of [207,212])line(0,y,192,y-9,'#4a4f58',2);
  function tree(x,y,kind){
   const ice=kind===1,autumn=kind===2;
   oval(x+1,y,6,2,ice?'#84bbbc':autumn?'#bf833e':olive);
   b(x-1,y-7,3,8,'#714530');
   if(ice){
    for(let j=0;j<3;j++){
     const w=4+j,v=y-16+j*4;
     for(let k=0;k<=w;k++)b(x-k,v+k,k*2+1,2,k>w-3?pine:snow);
    }
   }else{
    const c=autumn?'#a84b34':ever,m=autumn?'#e67833':green,l=autumn?'#ffc94d':leaves;
    oval(x,y-7,6,5,c);oval(x,y-11,4,4,c);oval(x,y-9,5,4,m);
    oval(x-1,y-12,3,2,l);b(x-4,y-9,3,2,l);b(x+3,y-8,2,2,c);
   }
  }
  for(const [u,v,n,k] of [[3,49,3,0],[73,85,4,0],[155,48,5,0],[211,99,4,0],[279,91,4,0],
   [345,47,4,0],[3,99,3,0],[463,43,4,0],[68,149,3,1],[159,111,4,1],[257,146,4,1],
   [374,104,3,1],[452,146,4,1],[3,195,3,2],[104,161,4,2],[218,208,3,2],[314,164,4,2],
   [350,202,4,2],[463,178,3,2]]){
    for(let j=0;j<n;j++)tree(u+j*8,v+rnd(8),k);
  }
  function bay(x,y){
   oval(x+1,y,21,3,olive);b(x-18,y-17,36,18,shadow);b(x-17,y-16,34,16,'#c65b41');
   for(let j=0;j<6;j++)b(x-20+j*2,y-17-j,40-j*4,2,j===5?'#bce6da':'#355168');
   for(const a of [-14,4]){
    b(x+a,y-11,11,12,shadow);b(x+a+1,y-10,9,10,'#ffedc1');
    b(x+a+2,y-9,7,3,'#517488');b(x+a+1,y-3,9,1,'#e6b171');
   }
   b(x-5,y-19,10,9,white);b(x-1,y-18,2,7,'#cb4040');b(x-3,y-16,6,3,'#cb4040');
   b(x+18,y-25,1,23,shadow);b(x+19,y-25,9,5,'#e45e41');b(x+19,y-24,9,1,white);b(x+19,y-25,4,3,shadow);
  }
  function tower(x,y){
   oval(x,y,11,3,olive);
   for(const a of [-7,6])b(x+a,y-16,2,16,'#3e5665');
   line(x-6,y,x+6,y-14,'#486773');line(x-6,y-14,x+6,y,'#486773');
   b(x-1,y-37,2,7,shadow);b(x-1,y-37,2,2,'#ef574a');
   b(x-9,y-27,18,13,shadow);b(x-8,y-27,16,12,'#adc2be');b(x-6,y-27,9,12,white);
   for(let j=0;j<5;j++)b(x-11+2*j,y-27-j,22-4*j,1,j===0?shadow:'#70878b');
   b(x-11,y-16,22,3,shadow);b(x-10,y-16,20,1,snow);
   for(let j=0;j<5;j++)b(x-6+j*3,y-22,2,3,'#515f64');
  }
  function barn(x,y){
   oval(x,y,27,3,'#ad7341');
   b(x+12,y-24,11,24,shadow);b(x+14,y-22,7,22,'#bbe1e1');b(x+15,y-24,5,2,snow);
   b(x-15,y-16,31,16,shadow);b(x-14,y-16,29,15,'#c94739');
   for(let j=0;j<8;j++)b(x-18+2*j,y-15-j,36-4*j,2,j<2?shadow:'#354661');
   b(x-6,y-11,12,11,white);b(x-5,y-10,10,10,'#9a342a');
   line(x-5,y-10,x+4,y-1,white);line(x-5,y-1,x+4,y-10,white);
   b(x-2,y-16,4,3,'#ffdb66');
  }
  function rocket(x,y){
   oval(x,y,13,3,olive);
   for(const a of [-10,9])line(x+a,y-1,x,y-16,'#b34a3e',3);
   b(x-6,y-19,13,13,shadow);b(x-4,y-18,9,11,'#e8efe3');
   for(let j=0;j<6;j++)b(x-6+j,y-19-j,13-j*2,1,'#e24e34');
   oval(x,y-14,3,3,pine);b(x-1,y-15,3,2,sky);b(x-6,y-8,13,3,'#d64c32');
   for(let i=0;i<3;i++)b(x-3,y-i*2,7,1,shadow);
  }
  bay(93,64);rocket(285,65);barn(94,178);
  // The road threads between landmarks, alternating direction at each bend.
  let point=stops[0];
  for(let i=1;i<15;i++){
   const next=stops[i],[x,y]=point,[u,v]=next;
   let last=point;
   const bend=i===5||i===10;
   for(let j=1;j<=24;j++){
    const a=j/24,s=Math.sin(a*Math.PI);
    const p=bend?[x+(i===5?30:-30)*s+(u-x)*a,y+(v-y)*(1-Math.cos(Math.PI*a))*.5]
     :[x+(u-x)*a,y+(v-y)*a+(i%2?6:-6)*s];
    const q=p.map(Math.round);trace(...last,...q);last=q;
   }
   point=next;
  }
  for(const [w,c] of [[6,'#385566'],[5,'#f0d4a0'],[4,'#485b6d']]){
   for(const [x,y] of road)b(x-w,y-w,w*2+1,w*2+1,c);
  }
  for(let j=0;j<road.length;j+=10){
   const [x,y]=road[j],[u,v]=road[Math.min(j+4,road.length-1)];
   line(x,y,u,v,'#ffe28c',2);
  }
  tower(187,90);
  for(let i=0;i<7;i++)b(359+8*i,117,7,12,'#be7848');
  for(const y of [116,128])b(358,y,58,2,shadow);
  for(const x of [358,376,394]){
   line(x,129,x+9,119,'#934637',2);line(x+9,119,x+18,129,'#934637',2);
   line(x,128,x+9,118,'#f8895a');line(x+9,118,x+18,128,'#f8895a');
  }
  // One train on the tracks and a windmill in the fields.
  for(let j=0;j<3;j++){
   const x=83+j*13,y=202-j;
   b(x,y-7,12,8,shadow);b(x+1,y-6,10,4,j===2?'#ed5840':'#547785');
   b(x+2,y-5,3,2,white);b(x+7,y-5,3,2,white);
   b(x+2,y,2,2,shadow);b(x+8,y,2,2,shadow);
  }
  for(const x of [275,292])line(x,177,284,154,'#785a3f',2);
  b(278,168,13,2,'#85533b');
  // End of the road: dark stone gatehouse with two pennants.
  for(const x of [372,397]){
   b(x-5,163,12,17,shadow);b(x-4,164,9,11,'#777d88');
   for(let j=0;j<3;j++)b(x-6+5*j,160,4,5,shadow);
   b(x-1,167,2,5,shadow);b(x,150,1,11,shadow);b(x+1,150,9,6,'#c73938');b(x+1,150,9,1,'#ff8965');
  }
  b(377,166,16,13,shadow);b(378,167,14,10,'#93949a');b(381,171,8,9,shadow);b(383,169,4,2,shadow);
  for(let i=0;i<3;i++)b(379+4*i,163,2,4,shadow);
  return sheet;
 }
 function panel(x,y,w,h,color,k=3){
  box(x+k,y,w-k*2,h,color);box(x,y+k,w,h-k*2,color);
  if(k>1)box(x+1,y+1,w-2,h-2,color);
 }
 function lock(x,y,c,bg){
  box(x-4,y-1,9,6,ink);box(x-3,y-4,7,5,ink);box(x-2,y-5,5,1,ink);
  box(x-2,y-4,5,5,c);box(x-1,y-3,3,3,bg);box(x-3,y,7,4,c);box(x,y+1,1,2,bg);
 }
 function crown(x,y){
  for(let j=0;j<2;j++){
   const c=j?gold:ink,k=1-j;
   for(let i=0;i<4;i++){
    box(x-8-k,y+i,2+i*2+2*k,7-i+k,c);
    box(x+7-i*2-k,y+i,2+i*2+2*k,7-i+k,c);
    box(x-i*2-k,y+i-2,1+4*i+2*k,9-i+k,c);
   }
  }
  box(x-8,y+6,17,2,ink);box(x-7,y+5,15,1,'#e68223');
  box(x-1,y+2,3,2,'#e84638');box(x-5,y+2,1,1,paper);box(x+5,y+2,1,1,paper);
 }
 function pin(id,coming,unlocked,record,t){
  const [x,y]=stops[id-1],chosen=id===coming,locked=id>unlocked,boss=id%5===0;
  const edge=chosen?gold:locked?'#7e97a7':record?mint:'#fff8e3';
  const solid=chosen?gold:locked?'#2a3c50':boss?'#ae4130':record?'#146354':'#17477b';
  panel(x-16,y-13,33,32,shadow,5);panel(x-16,y-15,33,31,ink,5);
  panel(x-14,y-13,29,27,edge,4);panel(x-12,y-11,25,23,solid,3);
  if(chosen)box(x-10,y-13,21,2,paper);
  label(id,x,y-8,chosen?ink:locked?'#d1dcea':paper,2,'center',1);
  if(locked)lock(x,y+13,chosen?gold:'#c7dde4',ink);
  else if(record){
   panel(x-10,y+8,21,8,ink,1);
   for(let j=0;j<3;j++)box(x-7+6*j,y+10,4,4,j<record.medals?gold:'#496178');
  }
  if(boss)crown(x,y-21);
  if(chosen){
   const d=18+Math.round(Math.sin(t*5));
   for(const a of [-1,1])for(const v of [-1,1]){
    const u=x+d*a,r=y+d*v;
    box(u-(a>0?5:1),r-1,7,3,ink);box(u-1,r-(v>0?5:1),3,7,ink);
    box(u-(a>0?4:0),r,5,1,white);box(u,r-(v>0?4:0),1,5,white);
   }
  }
 }
 function clockText(seconds){
  if(!Number.isFinite(seconds)||seconds<=0)return '--:--.-';
  const tenths=Math.round(seconds*10);
  return String(Math.floor(tenths/600)).padStart(2,'0')+':'+String(Math.floor(tenths/10)%60).padStart(2,'0')+'.'+tenths%10;
 }
 function medal(x,y,earned){
  box(x-4,y-5,3,4,earned?'#d7524c':'#44596e');box(x+2,y-5,3,4,earned?'#d7524c':'#44596e');
  panel(x-4,y-2,9,9,earned?'#b05b1d':'#354a5e',2);
  panel(x-3,y-2,7,7,earned?gold:'#537188',2);
  box(x-1,y-1,3,1,earned?paper:'#9eb6c4');box(x-1,y+1,3,2,earned?'#ea891e':'#354a5e');
 }
 function draw(coming,unlocked,records,t){
  if(!base)base=terrain();
  ctx.drawImage(base,0,0);
  for(let i=0;i<4;i++){
   const a=t*.95+i*Math.PI/2;
   for(let j=1;j<=12;j++)box(284+j*Math.cos(a),157+j*Math.sin(a),j<5?2:3,j<5?2:3,j<5?shadow:'#fff7d2');
  }
  box(283,156,4,4,'#b64835');
  for(const [x,y] of [[7,112],[87,126],[196,109],[307,126],[442,50],[454,55]]){
   const w=Math.max(1,Math.round(3+3*Math.sin(t*2+x)));
   box(x-w,y,2*w+1,1,white);
  }
  let completed=0;
  for(let id=1;id<=15;id++){
   if(records?.[id])completed++;
   pin(id,coming,unlocked,records?.[id],t);
  }
  const [x,y]=stops[coming-1];
  if(prev!==coming){
   const reset=prev<0||t-priorTime>.25;
   from=reset?x:marker;fromY=reset?y:markerY;prev=coming;moved=t;
  }
  priorTime=t;
  const travel=Math.max(0,1-(t-moved)*5)**3;
  marker=x+(from-x)*travel;markerY=y+(fromY-y)*travel;
  const u=Math.round(marker),v=Math.round(markerY+19+Math.sin(t*5));
  for(let j=0;j<=5;j++)box(u-j-1,v+j,2*j+3,2,ink);
  for(let j=1;j<=5;j++)box(u-j+1,v+j,2*j-1,1,gold);
  box(0,0,480,34,ink);box(0,33,480,2,gold);box(0,35,480,2,shadow);
  panel(6,4,63,25,'#3d5873');panel(7,5,61,22,navy);
  label('< BACK',37,12,paper,1,'center',1);
  label('CALL MAP',84,11,'#ad501a',2,'left',1);label('CALL MAP',84,9,gold,2,'left',1);
  label(completed+' / 15 CLEARED',214,13,mint,1,'left',1);
  box(0,210,480,60,ink);box(0,210,480,2,gold);
  const area=Math.floor((coming-1)/5),record=records?.[coming],locked=coming>unlocked;
  const number=String(coming).padStart(2,'0');
  label('CALL '+number+'  /  '+regions[area],12,221,ribbonColors[area],1,'left',1);
  label(calls[coming-1][0],12,238,paper,2,'left',1);
  box(205,221,1,39,'#395068');
  label('BEST',218,221,'#aec4d4',1,'left');label(clockText(record?.time),341,221,white,1,'right',1);
  label('STARS',218,236,'#aec4d4',1,'left');label(record?record.stars+' / '+record.total:'--',341,236,white,1,'right',1);
  label('MEDALS',218,251,'#aec4d4',1,'left');
  for(let i=0;i<3;i++)medal(305+i*15,253,i<(record?.medals||0));
  panel(357,220,114,43,locked?'#26384e':'#aa571e');panel(357,219,114,40,locked?'#385069':gold);
  box(360,219,108,2,locked?'#668097':paper);
  if(locked){
   label('LOCKED',414,225,white,2);
   label('CLEAR CALL '+String(coming-1).padStart(2,'0'),414,245,paper);
  }else label(record?'REPLAY':'PLAY',414,232,ink,2,'center',1);
 }
 return {draw,hit,step};
})();
const nightMask=document.createElement('canvas');
nightMask.width=480;nightMask.height=270;
function banner(x,y,text,color=gold){
 const width=12*text.length+23;
 box(x-width/2,y-7,width,31,ink);
 box(x-width/2+2,y-5,width-4,27,color);box(x-width/2+2,y-5,width-4,2,paper);
 box(x-width/2+2,y+18,width-4,4,'#a8581d');
 label(text,x,y,ink,2);
}
function title(){
 drawBackdrop(0,t,'station','clear');
 for(let j=0;j<13;j++)for(let i=0;i<2;i++){
  const x=i?480-j*12:j*12-7;
  if(j<3)box(x,0,7,3,gold);
 }
 // Draw the wordmark as one silhouette with inset highlights.
 const word=(x,y,c)=>label('CODE YELLOW',x,y,c,5,'center',2);
 for(let y=-4;y<=8;y+=2)for(let x=-4;x<=4;x+=2)word(240+x,40+y,ink);
 word(240,45,'#c4671e');word(240,42,'#f59f17');word(240,40,gold);
 ctx.save();ctx.beginPath();ctx.rect(0,40,480,4);ctx.clip();word(240,40,'#fff89c');ctx.restore();
 box(122,84,236,25,ink);
 for(let i=0;i<3;i++){
  box(130+i*7,91,4,11,gold);box(332+i*7,91,4,11,gold);
 }
 label('MILLSTADT MEDIC',240,89,paper,2);
 box(0,211,480,60,ink);box(0,211,480,3,gold);
 ctx.save();ctx.translate(110,211);ctx.scale(1.78,1.78);sprites.truck(0,0,t);ctx.restore();
 ctx.save();ctx.translate(203,210);ctx.scale(2.45,2.45);sprites.medic(0,0,1,'run',t*.72);ctx.restore();
 ctx.save();ctx.translate(420,210);ctx.scale(1.72,1.72);sprites.enemy('boss',0,0,-1,t);ctx.restore();
 const cont=pending?.id===coming;
 banner(298,139,cont?'RESUME':unlocked===1?'PLAY':'PLAY '+String(coming).padStart(2,'0'),Math.sin(t*4)>.4?'#ffec61':gold);
 mapButton(298,176);
 label(cont?'CONTINUE / '+calls[coming-1][5][pending.leg][0]:unlocked>1?'< '+calls[coming-1][0]+' >':'15 CALLS  /  3 GOOSE BOSSES',240,222,gold);
 const tips=isTouch?'TAP PLAY TO START / TAP JUMP TWICE TO DOUBLE JUMP':padSeen?'STICK  MOVE    A  JUMP    X  RUN    Y  MAP    MENU  PAUSE':'ARROWS  MOVE    SPACE  JUMP    SHIFT / Z  RUN    TAB  MAP    P  PAUSE';
 label(tips,240,239,paper);
 label(best?'BEST '+best:'JUMP AGAIN IN MIDAIR FOR A DOUBLE JUMP',240,254,mint);
}
function weather(w){
 if(w.weather==='ice'){
  for(let i=0;i<82;i++)box((i*127+t*(8+i%3*12))%480,(i*39+t*(24+i%5*9))%270,1+i%2,1+i%2,'#ffffffb0');
 }
 if(w.weather==='tornado'){
  const d=gust();
  if(d)for(let i=0;i<21;i++){
   const x=((i*157-d*-t*(201+i*10))%560+560)%560-42;
   box(x,43+i*67%210,8+i%4*5,1,'#f3f6dcc0');
   if(i%3===0)box(x+5,44+i*67%210,4,2,'#755340');
  }
  const phase=clock%6;
  ribbon(d>0?'GUST >>>':d<0?'<<< GUST':phase>4.6?'NEXT >>>':'<<< NEXT',45,73,d?gold:paper);
 }
 if((w.weather==='night'||w.legs[w.leg].ride==='dark')&&lightTime<=0){
  const m=nightMask.getContext('2d');
  m.globalCompositeOperation='source-over';m.clearRect(0,0,480,270);m.fillStyle='rgba(5,10,31,.62)';m.fillRect(0,0,480,270);
  m.globalCompositeOperation='destination-out';
  function light(x,y,r){
   const g=m.createRadialGradient(x,y,12,x,y,r);g.addColorStop(0,'#000');g.addColorStop(.57,'#000e');g.addColorStop(1,'#0000');
   m.fillStyle=g;m.fillRect(x-r,y-r,r*2,r*2);
  }
  light(medic.x-cam+medic.dir*35,medic.y-30,135);
  for(const o of w.items)if(!o.used&&o.x-cam>-22&&o.x-cam<502)light(o.x-cam,o.y-9,o.kind==='find'?55:24);
  for(const e of w.enemies)if(e.hp&&Math.abs(e.x-cam-240)<275)light(e.x-cam,e.y-15,38);
  light(w.goal-cam+48,190,99);ctx.drawImage(nightMask,0,0);
 }
}
function timerText(seconds){
 const tenths=Math.floor(seconds*10);
 return Math.floor(tenths/600)+':'+String(Math.floor(tenths/10)%60).padStart(2,'0')+'.'+tenths%10;
}
function mapButton(x,y){
 box(x-47,y-4,94,22,ink);box(x-45,y-2,90,18,'#2d485b');
 for(let i=0;i<3;i++){
  box(x-39+5*i,y+2+(i%2)*2,5,10,i===1?'#40bb91':mint);
  box(x-38+5*i,y+4+((i+1)%2)*4,4,2,ink);
 }
 label('CALL MAP',x+10,y+4,paper,1,'center',1);
}
function render(){
 if(mode==='title'){title();return}
 if(mode==='map'){callMap.draw(coming,unlocked,records,t);return}
 const w=world,p=medic,ox=int(cam),leg=w.legs[w.leg],ride=leg.ride;
 const near=(x,r=36)=>x>ox-r&&x<ox+480+r;
 // Change the view at the district boundary, keeping the playfield continuous.
 const panorama=[
  null,['station','station','town','park','town'],['town','town','station','town','park'],
  ['park','park','farm','park','park'],['farm','farm','park','farm','farm'],
  ['river','river','river','park','river'],['town','park','town','river','town'],
  ['town','river','river','river','river'],['station','town','town','station','station'],
  ['farm','farm','town','river','farm'],['river','river','town','river','river'],
  ['river','river','river','river','river'],['town','farm','river','town','station'],
  ['park','park','town','park','park'],['farm','farm','town','farm','town','farm'],
  ['river','town','station','town','town','station']
 ];
 let light=w.weather;
 if([1,2,3,7].includes(level)&&w.leg>=3)light='sunset';
 if([4,5,12,15].includes(level)&&w.leg<2)light='clear';
 if(level===11&&w.leg===1)light='night';
 if(level===14&&w.leg===3)light='sunset';
 if(level===9)light=w.leg>2?'sunset':'clear';
 if((level===13||level===8)&&lightTime>0)light='sunset';
 const scroller=ride==='train'||level===12&&ride==='board'?ox+int(clock*225):ox;
 drawBackdrop(scroller,clock,panorama[level][w.leg],light);
 drawScenery(level,scroller,clock);
 ctx.save();ctx.translate(-ox,0);
 for(const f of w.floors)if(f.life>0&&f.x+f.w>=ox&&f.x<ox+480)drawTerrain(f,level,clock);
 for(const o of w.props)if(near(o.x,70)){
  actors.prop(o.kind,o.x,o.y,clock);
  if(o.kind==='beacon'&&p.x<o.x-22)ribbon('SAVE',o.x,158,mint);
 }
 if(level===1&&ox<1750){
  if(near(559))ribbon('JUMP >',551,155);
  if(near(1095))ribbon('KITS GIVE A SHIELD',1107,91,mint);
 }
 if(level===1&&w.leg===0&&ox<455)ribbon('STOMP',314,108);
 if(level===1&&w.leg===0&&ox<95)ribbon('GO >',93,148,paper);
 if(w.leg>0&&w.legs[w.leg-1].ride!==ride&&ride==='jet'&&p.x-leg.start<375)ribbon('HOLD JUMP',leg.start+233,107,mint);
 if(w.legs[w.leg+1]&&near(w.legs[w.leg+1].start-50,0)){
  const found=w.items.find(o=>o.kind==='find'&&o.x>=leg.start);
  if(found&&!found.used&&p.x>found.x)ribbon('< '+w.finds+' '+(w.leg+1),w.legs[w.leg+1].start-74,128,gold);
 }
 for(const g of w.gates)if(!g.used&&near(g.x)){
  const x=g.x,y=g.y-12;
  for(let j=-8;j<=8;j++){
   const dx=int(Math.cos(j*.196)*11),v=y+j*4;
   for(const sign of [-1,1]){
    box(x+sign*dx-3,v-3,6,6,ink);box(x+sign*dx-2,v-2,4,4,j%5===int(clock*9)%5?paper:mint);
   }
  }
 }
 for(const o of w.items)if(!o.used&&near(o.x)){
  const y=int(o.y+Math.sin(clock*4+o.x)*2);
  if(o.kind==='find'){
   for(let i=0;i<4;i++){
    const a=clock*2+i*1.57,x=o.x+18*Math.cos(a),z=y-12+16*Math.sin(a);
    box(x-2,z,5,1,paper);box(x,z-2,1,5,mint);
   }
   actors.goal(w.find,int(o.x),y,clock);
  }else sprites.pickup(o.kind,int(o.x),y,clock);
 }
 if(w.goal-ox<522){
  sprites.truck(w.goal+96,220,clock);
  sprites.patient(w.goal+7,220,clock);
  ribbon('PATIENT',w.goal+5,170,mint);box(w.goal+2,184,5,3,mint);box(w.goal+3,187,3,2,mint);
 }
 for(const e of w.enemies)if(e.hp>0&&near(e.x,52)){
  if(e.attack==='dash'){
   for(let i=0;i<6;i++){
    const u=e.x-e.dir*(32+(i*26+int(clock*109))%55);
    box(u,e.y-9-i*6,12+i*2,2,i%2?gold:paper);
   }
  }
  if(e.attack==='aim')ribbon(e.dir===1?'HONK >>>':'<<< HONK',e.x,145,gold);
  if(e.flash<=0||Math.floor(clock*16)%2){
   const art=['germ','cot','goose','boss'].includes(e.kind)?sprites:actors;
   art.enemy(e.kind,int(e.x),int(e.y),e.dir,clock);
   if(e.kind==='boss'&&level>5){
    ctx.save();ctx.translate(int(e.x),int(e.y));ctx.scale(e.dir,1);
    if(level===10){
     // The river sentry wears a navy eye patch.
     box(6,-43,10,2,ink);box(10,-42,9,6,ink);box(11,-41,6,2,'#36485e');
     box(-18,-20,31,3,ink);box(-16,-19,25,2,'#cf5542');
     for(let i=0;i<3;i++)box(-12+i*7,-23,3,3,gold);
    }else{
     // Jeweled crown and royal mantle.
     for(let i=0;i<3;i++)box(7+i*6,-49,3,3,i===1?'#53f8e0':red);
     for(let j=0;j<8;j++){
      box(-25-j,-24+j*2,35-j*2,3,ink);
      box(-23-j,-24+j*2,31-j*2,2,j===7?gold:j%4===2?'#a51832':'#da2945');
     }
     box(-12,-21,7,7,ink);box(-11,-20,5,5,gold);box(-10,-19,3,3,paper);
     box(2,-27,9,4,paper);
    }
    ctx.restore();
   }
  }
 }
 const gear=['jet','board','skate'].includes(ride)&&!dead;
 const pose=ride==='jet'?'jump':p.on?Math.abs(p.vx)>9&&!gear?'run':'idle':p.vy<0?'jump':'fall';
 if(shield)for(let i=0;i<12;i++){
  box(p.x+17*Math.sin(i*.524+clock*3)-1,p.y-15+19*Math.cos(i*.524+clock*3),3,3,mint);
 }
 if(!p.immune||Math.floor(clock*16)%2||dead){
  if((ride==='board'||ride==='skate')&&p.on&&Math.abs(p.vx)>110){
   for(let i=0;i<4;i++)box(p.x-p.dir*(14+(i*8+clock*108)%26),p.y-2-i*2,5-i,2,ride==='skate'?paper:gold);
  }
  if(gear)actors.ride(ride,int(p.x),int(p.y),p.dir,clock);
  sprites.medic(int(p.x),int(p.y)-(gear&&ride!=='jet'?4:0),p.dir,pose,clock*(coffee?1.5:1));
  if(!p.on&&p.air&&!dead&&!gear&&p.grace<=0)box(p.x-3,p.y+3,6,2,mint);
 }
 for(const o of pops){
  if(o.kind)actors.enemy(o.kind,o.x,o.y,1,clock);
  else if(o.c)box(o.x,o.y,3,3,o.c);
  else if(o.msg)ribbon(o.msg,o.x,Math.max(42,o.y));
 }
 ctx.restore();
 weather(w);
 // Five or six divisions in the progress line are the saved beacons.
 box(6,5,306,24,ink);
 label('CALL '+String(level).padStart(2,'0'),13,13,gold,1,'left');
 sprites.pickup('life',72,25,t);label('X'+lives,89,13);
 sprites.pickup('star',112,25,t);label(String(stars).padStart(2,'0'),133,13);
 ctx.save();ctx.translate(160,26);ctx.scale(.78,.78);actors.goal(w.find,0,0,t);ctx.restore();
 label(findCount+'/'+w.legs.length,182,13,mint);
 label(timerText(clock),229,13,paper);
 label(String(score).padStart(6,'0'),302,13,gold,1,'right');
 box(6,29,306,5,ink);box(8,29,302,3,'#405361');box(8,29,302*clamp(p.x/w.goal,0,1),3,gold);
 for(const l of w.legs)box(8+302*l.start/w.goal,28,2,5,l.start<=p.x?paper:ink);
 if((shield||coffee)&&mode==='play'){
  box(6,37,coffee&&shield?58:coffee?36:23,19,ink);
  if(shield)sprites.pickup('aed',17,54,t);
  if(coffee){sprites.pickup('coffee',shield?38:17,54,t);label(Math.ceil(coffee),shield?54:31,43,gold)}
 }
 if(activeBoss)ribbon((level===5?'POND GUARD':level===10?'NIGHT WATCH':'GOOSE KING')+'  '+'+'.repeat(activeBoss.hp),240,83,gold);
 if(toastTime>0&&mode==='play')ribbon(toast,240,49,paper);
 else if(brief>0&&mode==='play'){
  ribbon(w.leg===0?w.name+' / '+leg.title:'SAVED / '+leg.title,240,47,gold);
  ribbon(leg.hint,240,63,paper);
 }else if(ride==='jet'&&chain>1)ribbon('RINGS X'+chain,240,45,mint);
 else if(level===13&&ballRun)ribbon('HOME RUNS '+ballRun,240,45,mint);
 else if(level===8&&lightTime>0)ribbon('POWER '+Math.ceil(lightTime),240,45,mint);
 if(mode==='play')return;
 box(0,0,480,270,'#06102399');box(57,50,366,172,ink);
 box(57,50,366,4,gold);box(57,218,366,4,gold);
 const won=mode==='win',clear=mode==='clear'||won;
 label(({pause:'PAUSED',over:'OUT OF LIVES',win:'DISTRICT SAVED',clear:'CALL CLEARED'})[mode],240,66,gold,3,'center',1);
 if(clear){
  label(timerText(clock)+'   /   '+stars+' OF '+w.total+' STARS   /   '+findCount+' OF '+w.legs.length+' '+w.finds,240,101,paper);
  const awards=[['RESCUE',true],['ALL '+w.finds,findCount===w.legs.length],['NO LIVES LOST',!losses]];
  for(let j=0;j<3;j++){
   const [award,done]=awards[j];
   label((done?'+ ':'- ')+award,138+102*j,120,done?mint:'#a8bace');
  }
  label(won?'15 CALLS COMPLETE  /  SCORE '+score:'NEXT / '+calls[level][0],240,139);
 }else if(mode==='pause'){
  label(w.name+'  /  '+leg.title,240,101,mint);label(leg.hint,240,118);
  label('MEDALS / RESCUE + ALL '+w.finds+' + NO LIVES LOST',240,137,gold);
 }else{
  label('SCORE '+score+'    /    BEST '+best,240,104,mint);
  label('RETURN TO '+(activeBoss?'THE BOSS':leg.title)+' WITH FOUR LIVES',240,126);
 }
 banner(179,166,({pause:'RESUME',over:'RETRY',win:'PLAY AGAIN',clear:'NEXT CALL'})[mode]);
 mapButton(325,167);
 label(isTouch?'TAP A BUTTON':padSeen?'A  CONTINUE    Y  CALL MAP':'SPACE  CONTINUE    TAB  CALL MAP',240,201,paper);
}

// Short synthesized sound effects. Audio is created only after input.
let audio=null;
function soundReady(){
 if(muted||document.hidden)return;
 try{
  if(!audio)audio=new (window.AudioContext||window.webkitAudioContext)();
  if(audio.state==='suspended')audio.resume().catch(()=>{});
 }catch{}
}
function sfx(kind){
 if(!audio||muted||audio.state!=='running')return;
 const [a,b,d]=({jump:[210,540,.115],double:[410,840,.12],spring:[144,1000,.18],hurt:[246,46,.38],star:[1140,1750,.065],save:[540,1280,.21],
  pickup:[490,1620,.17],honk:[202,170,.25],clear:[260,1250,.38],stomp:[148,68,.085]})[kind];
 const osc=audio.createOscillator(),vol=audio.createGain(),start=audio.currentTime;
 osc.type=kind==='honk'?'sawtooth':kind==='star'?'sine':'square';
 osc.frequency.setValueAtTime(a,start);osc.frequency.exponentialRampToValueAtTime(b,start+d);
 vol.gain.setValueAtTime(.0001,start);vol.gain.linearRampToValueAtTime(.046,start+.005);
 vol.gain.exponentialRampToValueAtTime(.0001,start+d);
 osc.connect(vol);vol.connect(audio.destination);osc.start(start);osc.stop(start+d);
}
function soundIcon(){
 $('waves').setAttribute('d',muted?'M15 9l6 6m-6 0l6-6':'M15 8q4 4 0 8m3-11q7 7 0 14');
 $('sound').setAttribute('aria-label',muted?'Enable sound':'Mute sound');
}
function mute(){
 muted=!muted;if(muted)audio?.suspend().catch(()=>{});else{soundReady();sfx('star')}
 soundIcon();store();
}
const isTouch=window.matchMedia('(pointer:coarse)').matches;
const held=new Map();
let padSeen=false,padLast={},inactive=false,stopped=false,raf,last=0,debt=0;
const keymap={ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',ArrowDown:'down',Tab:'map',Space:'jump',Enter:'jump',KeyZ:'run',ShiftLeft:'run',ShiftRight:'run',KeyP:'pause',KeyM:'mute',Escape:'exit'};
function clearHeld(){
 held.clear();padLast={};document.querySelectorAll('[data-key]').forEach(b=>b.classList.remove('down'));
 if(medic)medic.jump=0;
}
function pause(){
 if(mode==='play'){view('pause');audio?.suspend().catch(()=>{});clearHeld()}
 else if(mode==='pause'&&!inactive){soundReady();view('play');last=0}
}
function exit(){
 store();clearHeld();
 if(window.parent!==window)window.parent.postMessage('codeyellow:exit',window.location.origin==='null'?'*':window.location.origin);
 else if(mode==='map'){closeMap()}
 else if(mode!=='title'){coming=level;view('title')}
 else window.district39Back();
}
let previousView='title';
function closeMap(){
 coming=previousView==='title'?(pending?.id||unlocked):level;
 view(previousView);
}
function showMap(){
 if(mode==='map'){closeMap();return}
 if(mode==='play')pause();
 previousView=mode;
 if(mode==='pause'||mode==='over')coming=level;
 view('map');
}
function action(key){
 if(inactive||stopped)return;
 if(key==='exit')return exit();
 if(key==='map')return showMap();
 if(mode==='map'){
  if(key==='pause'){closeMap();return}
  if(['left','right','up','down'].includes(key)){
   coming=callMap.step(coming,key);sfx('star');
  }
  if(key==='jump'&&coming<=unlocked){
   soundReady();launch(coming,true,false);
  }
  return;
 }
 if(key==='up')key='jump';
 if(key==='pause')return pause();
 if(key==='mute')return mute();
 soundReady();
 if(mode==='title'&&unlocked>1&&(key==='left'||key==='right')){
  coming=(coming-1+(key==='left'?-1:1)+unlocked)%unlocked+1;sfx('star');
 }
 if(key!=='jump')return;
 if(mode==='title')launch(coming,true,true);
 else if(mode==='pause')pause();
 else if(mode==='play'&&!dead)medic.jump=.13;
 else if(mode==='over'){lives=4;spawn(checkpoint);medic.immune=2;view('play');notice('BACK IN SERVICE',1)}
 else if(delay<=0&&mode==='clear')launch(level+1,false);
 else if(delay<=0&&mode==='win')launch(1,true);
}
function press(id,key){
 if(held.has(id))return;
 held.set(id,key);action(key);
}
function keyboard(e){
 if(e.ctrlKey||e.altKey||e.metaKey)return;
 const code=e.code||({' ':'Space',Shift:'ShiftLeft',z:'KeyZ',Z:'KeyZ',p:'KeyP',m:'KeyM'})[e.key]||e.key;
 const key=keymap[code];if(!key)return;
 if(e.target?.tagName==='BUTTON'&&code==='Enter')return;
 e.preventDefault();
 if(e.type==='keyup')held.delete(code);
 else if(!e.repeat)press(code,key);
}
window.addEventListener('keydown',keyboard);window.addEventListener('keyup',keyboard);
document.querySelectorAll('[data-key]').forEach(b=>{
 b.addEventListener('pointerdown',e=>{
  e.preventDefault();b.setPointerCapture(e.pointerId);b.classList.add('down');
  press('p'+e.pointerId,b.dataset.key);
 });
 for(const ev of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(ev,e=>{
  held.delete('p'+e.pointerId);
  if(![...held.values()].includes(b.dataset.key))b.classList.remove('down');
 });
});
canvas.addEventListener('pointerdown',e=>{
 e.preventDefault();canvas.focus({preventScroll:true});
 const r=canvas.getBoundingClientRect(),x=(e.clientX-r.left)*480/r.width,y=(e.clientY-r.top)*270/r.height;
 if(mode==='map'){
  const hit=callMap.hit(x,y);
  if(hit==='back')closeMap();
  else if(hit==='play')action('jump');
  else if(Number.isInteger(hit)){coming=hit;soundReady();sfx('star')}
  return;
 }
 if(mode==='title'){
  if(x>=236&&x<352&&y>166&&y<204){showMap();return}
  if(unlocked>1&&y>212&&y<237&&x>140&&x<340){action(x<240?'left':'right');return}
 }
 if(['pause','over','clear','win'].includes(mode)&&x>267&&x<386&&y>146&&y<197){showMap();return}
 canvas.setPointerCapture(e.pointerId);press('p'+e.pointerId,'jump');
});
for(const ev of ['lostpointercapture','pointerup','pointercancel'])canvas.addEventListener(ev,e=>held.delete('p'+e.pointerId));
for(const id of ['sound','pause','exit'])$(id).onclick=()=>{action(id==='sound'?'mute':id);canvas.focus({preventScroll:true})};
function padInput(){
 let pad;
 try{pad=Array.from(navigator.getGamepads?.()||[]).find(p=>p&&p.connected!==false&&p.mapping==='standard')}catch{}
 const down=i=>!!pad?.buttons[i]?.pressed;
 const next=pad?{left:pad.axes[0]<-.38||down(14),right:pad.axes[0]>.38||down(15),jump:down(0)||(mode!=='map'&&down(12)),map:down(3),
  up:mode==='map'&&(down(12)||pad.axes[1]<-.45),down:mode==='map'&&(down(13)||pad.axes[1]>.45),
  run:down(2)||down(7),pause:down(9),exit:down(1)||down(8)}:{};
 if(pad)padSeen=true;
 for(const key in next)if(next[key]&&!padLast[key])action(key);
 padLast=next;
 const input={...next};for(const key of held.values())input[key==='up'?'jump':key]=true;
 return input;
}
function suspend(){
 clearHeld();if(mode==='play')pause();audio?.suspend().catch(()=>{});last=0;debt=0;
}
window.addEventListener('blur',suspend);
document.addEventListener('visibilitychange',()=>{if(document.hidden)suspend()});
window.addEventListener('district39lifecycle',e=>{
 inactive=!e.detail.active;if(inactive)suspend();
});
window.addEventListener('district39arcadeexit',()=>{
 stopped=true;store();clearHeld();window.cancelAnimationFrame(raf);audio?.close().catch(()=>{});
},{once:true});
window.district39Back=()=>{window.parent.postMessage("district39:exit",window.location.origin);return true};
function frame(now){
 if(stopped)return;
 raf=requestAnimationFrame(frame);
 if(inactive||document.hidden)return;
 const dt=last?clamp((now-last)/1000,0,.067):0;last=now;t+=dt;
 const input=padInput();
 if(mode==='play'){
  debt+=dt;
  while(debt>=1/120){update(1/120,input);debt-=1/120}
 }else{delay-=dt;debt=0}
 render();
}
$('exit').hidden=window.parent===window&&location.protocol==='file:';
soundIcon();view('title');raf=requestAnimationFrame(frame);
})();
