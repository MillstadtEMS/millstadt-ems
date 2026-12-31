// A contact sheet of the existing Rig Vault pictures, kept separate from the illustrated streets.
const Postcards = (() => {
  let closePage = null;
  const imageFor = v => '../rig-vault/assets/' + v.id + '.webp';
  const titleFor = v => [v.name,v.unit].filter(Boolean).join(' · ');
  const regionFor = v => [...new Set([v.city,v.country].filter(Boolean))].join(', ');
  function open(levelNumber, wonIds, onWin, onExit) {
    if (closePage) return;
    const blocks = [levelNumber-1,(levelNumber-1+37)%100];
    const cards = blocks.flatMap(block => VAULT.slice(block*10,block*10+10));
    const sheet = document.createElement('dialog');
    sheet.id='rigPostcards';
    sheet.setAttribute('aria-label','Rig Vault postcards');
    sheet.innerHTML=`
      <div class="pc-mast">
        <button type="button" class="pc-exit">‹ Back</button>
        <strong>Rig Vault <i>Postcards</i></strong>
        <span class="pc-page"></span>
      </div>
      <div class="pc-content">
        <div class="pc-task">
          <div class="pc-ref">
            <button type="button" class="pc-detail" aria-label="Inspect the target and see photo credits">
              <img alt=""><span>View</span>
            </button>
            <div class="pc-copy" aria-live="polite">
              <b class="pc-action"></b>
              <strong class="pc-title"></strong>
              <div class="pc-area"></div>
            </div>
          </div>
          <div class="pc-progress"><span class="pc-count"></span><progress max="20"></progress></div>
          <div class="pc-help" role="status"></div>
          <button type="button" class="pc-mode">Inspect photos</button>
        </div>
        <div class="pc-grid" aria-label="Postcards to match"></div>
      </div>
      <div class="pc-inspect" hidden>
        <div class="pc-photo">
          <button type="button" class="pc-dismiss">‹ Back to cards</button>
          <img alt="">
          <strong></strong>
          <div class="pc-caption"></div>
          <div class="pc-credit"></div>
        </div>
      </div>`;
    const get = s => sheet.querySelector(s);
    const owned = new Set(wonIds);
    const done = new Set(cards.filter(v=>owned.has(v.id)).map(v=>v.id));
    // A fixed permutation keeps the album in place while the requested photo changes.
    const order = cards.map((_,i)=>cards[(i*7+levelNumber*3)%20]);
    const targets = cards.map((_,i)=>cards[(i*11+levelNumber*13)%20]);
    let target, inspecting=false, focusCard, mistake, replay=0;
    const board=get('.pc-grid'), mode=get('.pc-mode'), viewer=get('.pc-inspect');
    get('.pc-page').textContent='Page '+levelNumber;
    const tiles=order.map((v,i)=>{
      const tile=document.createElement('button'), img=new Image();
      tile.type='button';
      tile.className='pc-tile';
      tile.dataset.rig=v.id;
      img.alt=''; img.src=imageFor(v);
      tile.append(img);
      tile.onclick=()=>{
        if(inspecting||!target||done.has(v.id)) return inspect(v,tile);
        if(mistake) mistake.classList.remove('pc-miss');
        if(v!==target){
          mistake=tile;
          tile.classList.add('pc-miss');
          get('.pc-help').textContent='That’s another rig. Check the photo again.';
          return;
        }
        done.add(v.id);
        if(!owned.has(v.id)){owned.add(v.id);onWin(v.id);}
        render(true);
      };
      tile.setAttribute('aria-label','Card '+(i+1)+' · '+titleFor(v));
      board.append(tile);
      return tile;
    });
    function render(found=false){
      target=targets.find(v=>!done.has(v.id));
      if(mistake) mistake.classList.remove('pc-miss');
      const ref=target||targets[targets.length-1];
      get('.pc-detail img').src=imageFor(ref);
      get('.pc-detail img').alt=titleFor(ref);
      get('.pc-action').textContent=!target?'Complete':inspecting?'Photo credits':'Find this photo';
      get('.pc-title').textContent=target?titleFor(ref):'All 20 matched!';
      get('.pc-area').textContent=target?regionFor(ref):'Page '+levelNumber;
      get('.pc-count').textContent=done.size+' / 20';
      get('progress').value=done.size;
      get('.pc-help').textContent=inspecting||!target?'Choose a photo to see its credit.':found?'A match! Look for the next one.':'Choose the matching postcard.';
      mode.textContent=!target?'Play again':inspecting?'Keep matching':'Inspect photos';
      order.forEach((v,i)=>{
        tiles[i].classList.toggle('pc-found',done.has(v.id));
        tiles[i].setAttribute('aria-label','Card '+(i+1)+' · '+titleFor(v)+(done.has(v.id)?' · matched':''));
      });
    }
    function inspect(v,from){
      focusCard=from;
      get('.pc-photo img').src=imageFor(v);
      get('.pc-photo img').alt=titleFor(v);
      get('.pc-photo strong').textContent=titleFor(v);
      get('.pc-caption').textContent=[v.model,regionFor(v)].filter(Boolean).join(' · ');
      get('.pc-credit').textContent=[[v.title,v.author,v.license].filter(Boolean).join(' · '),v.source,v.licenseUrl].filter(Boolean).join('\n');
      viewer.hidden=false;
      get('.pc-content').inert=get('.pc-mast').inert=true;
      get('.pc-dismiss').focus({preventScroll:true});
      viewer.scrollTop=0;
    }
    get(".pc-detail").onclick=()=>inspect(target||targets[targets.length-1],get(".pc-detail"));
    mode.onclick=()=>{
      if(!target){
        done.clear();
        replay++;
        // Change the requested order on each replay.
        targets.push(...targets.splice(0,(replay%9)*2+1));
        inspecting=false;
      }else inspecting=!inspecting;
      render();
    };
    const leave=()=>{
      if(!viewer.hidden){
        viewer.hidden=true;
        get('.pc-content').inert=get('.pc-mast').inert=false;
        focusCard.focus({preventScroll:true});
        return;
      }
      closePage=null;
      sheet.close();
      sheet.remove();
      onExit();
    };
    get('.pc-exit').onclick=get('.pc-dismiss').onclick=leave;
    sheet.addEventListener('cancel',ev=>ev.preventDefault());
    closePage=leave;
    render();
    document.body.append(sheet);
    sheet.showModal();
  }
  return {open,back(){if(!closePage)return false;closePage();return true;}};
})();

(() => {
'use strict';
const KEY='mems.findtherig.v1', $=id=>document.getElementById(id), canvas=$('field'),ctx=canvas.getContext('2d'),{W,H}=Art;
const icons={
 family:'M15 20v-2a6 6 0 0 0-12 0v2M13 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M16 4a4 4 0 0 1 0 7.5M18 14q4 1 4 6',
 clock:'M10 2h4M12 2v3 M18 6l2-2 M12 9v4l3 2 M21 14a9 9 0 1 1-18 0 9 9 0 0 1 18 0',
 pause:'M8 5v14M16 5v14',photo:'M2 5h20v15H2z M3 17l6-6 5 5 3-3 5 5 M17 9a1 1 0 1 1-2 0 1 1 0 0 1 2 0',
 map:'M2 5l7-3 6 3 7-3v17l-7 3-6-3-7 3zM9 2v17M15 5v17',close:'M5 5l14 14M19 5L5 19',plus:'M4 12h16M12 4v16',minus:'M4 12h16',
 fit:'M3 9V3h6M15 3h6v6M21 15v6h-6M9 21H3v-6',
 bulb:'M9 18h6c0-4 4-4 4-9a7 7 0 0 0-14 0c0 5 4 5 4 9M10 21h4M12 17v-5l-2-2m2 2 2-2',
 star:'M12 1l3.4 7 7.6 1-5.5 5.4 1.3 7.6L12 18.4 5.2 22l1.3-7.6L1 9l7.6-1Z'
};
const icon=(k,f='none')=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="'+f+'" stroke="currentColor" stroke-width="'+(k==='pause'?4:k==='star'?1.35:2.2)+'" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[k]+'"/></svg>';
for(const i of document.querySelectorAll('[data-icon]'))i.innerHTML=icon(i.dataset.icon);
const stars=n=>[0,1,2].map(i=>icon('star',i<n?'#ffca33':'#e6ddcc')).join('');
let save={stars:{},album:{},timed:true,level:1,current:null},persistent=true;
try{
 const data=JSON.parse(localStorage.getItem(KEY)||'null');
 if(data&&data.album&&data.stars&&Number.isInteger(data.level))save=data;
}catch{persistent=false}
// Existing books have no round counter. Their stars and unfinished searches
// stay valid because the requested vehicle IDs are the same in every round.
if(!save.rounds||typeof save.rounds!=='object')save.rounds={};
let searchId=null;
let page,level,found,hints,elapsed,finished,focusUntil=0,focus=null,seq=0,active=true,notice,zoom=1,dx=0,dy=0,fit=1,V=0,U=0,dpr=1,usable=0;
const pointers=new Map();
// Short, locally synthesized toy button and award sounds. No media downloads.
let audio;
const soundOn=()=>save.sound!==false;
function unlockSound(){
 if(!soundOn()||!active)return;
 try{
  const Engine=window.AudioContext||window.webkitAudioContext;
  if(!Engine)return;
  audio??=new Engine();
  if(audio.state==='suspended')audio.resume().catch(()=>{});
 }catch{}
}
function pop(kind='tap'){
 if(!soundOn()||!active||document.hidden||!audio||audio.state!=='running')return;
 try{
  const osc=audio.createOscillator(),volume=audio.createGain(),now=audio.currentTime;
  const [from,to,length,gain]=({tap:[590,280,.044,.032],miss:[230,120,.11,.047],
   pup:[410,990,.18,.065],win:[540,1500,.25,.065],find:[450,980,.11,.067]})[kind];
  osc.type=kind==='pup'?'triangle':'sine';
  osc.frequency.setValueAtTime(from,now);osc.frequency.exponentialRampToValueAtTime(to,now+length*.83);
  volume.gain.setValueAtTime(.0001,now);volume.gain.exponentialRampToValueAtTime(gain,now+.009);
  volume.gain.exponentialRampToValueAtTime(.0001,now+length);
  osc.connect(volume);volume.connect(audio.destination);osc.start();osc.stop(now+length+.02)
 }catch{}
}
for(const k of ['pointerdown','keydown'])document.addEventListener(k,unlockSound,{capture:true,passive:true});
document.addEventListener('click',ev=>{if(ev.target.closest('button')&&!ev.target.closest('#sound'))pop()},true);
function soundButton(){
 $('sound').textContent=soundOn()?'Sound on':'Sound off';
 $('sound').setAttribute('aria-pressed',String(soundOn()))
}
$('sound').onclick=()=>{save.sound=!soundOn();soundButton();unlockSound();pop();store()};
soundButton();
function cheer(x,y,msg){
 const tag=document.createElement('div'),box=canvas.getBoundingClientRect();
 tag.className='spark';tag.textContent=msg;
 tag.style.left=(box.left+Math.max(67,Math.min(V-67,x)))+'px';
 tag.style.top=(box.top+Math.max(55,y-18))+'px';
 document.body.append(tag);setTimeout(()=>tag.remove(),980)
}

// Scout is painted once at print resolution and shares the scene transform.
function paintPup(out){
 const c=out.getContext('2d'),line='#1d2530',white='#fffaf1',red='#eb4430',gold='#ffc426';
 c.save();c.scale(out.width/100,out.height/100);c.lineJoin=c.lineCap='round';
 function paint(f,w=2.6){c.fillStyle=f;c.fill();if(w){c.lineWidth=w;c.strokeStyle=line;c.stroke()}}
 function d(s,f,w=2.6){const path=new Path2D(s);c.fillStyle=f;c.fill(path);if(w){c.lineWidth=w;c.strokeStyle=line;c.stroke(path)}}
 function oval(x,y,a,b,f,w=2.6){c.beginPath();c.ellipse(x,y,a,b,0,0,Math.PI*2);paint(f,w)}
 oval(51,92,40,5,'#192b3c38',0);
 d('M70 78 Q94 85 92 61 Q95 57 97 65 Q101 94 70 91Z',white);
 d('M31 55 Q70 53 79 77 Q83 92 67 92 H36 Q25 83 31 55Z',white);
 oval(66,77,7,6,line,0);oval(59,68,4,3,line,0);
 d('M31 72 Q24 78 27 85 C16 86 18 95 24 95 H36 Q42 95 41 75 M50 73 L49 85 Q39 96 53 96 H63 Q66 93 62 79',white);
 d('M25 58 L59 56 L56 69 L30 73Z',red);oval(40,73,5,6,gold,2);
 d('M23 30 C10 45 21 69 43 66 C68 70 83 48 65 27Z',white);
 d('M30 31 C6 27 4 65 14 65 Q25 65 30 31Z',line);
 d('M62 29 Q84 29 81 59 Q77 70 68 58Z',line);
 oval(54,42,9,12,line,0);oval(32,43,3.5,5,line,0);oval(33,41,1.4,1.5,white,0);oval(55,42,2.2,2.4,white,0);
 oval(23,49,2,2,line,0);oval(64,52,3,3,line,0);
 d('M32 58 Q38 76 48 62 L47 55Z','#fb7984',2);
 d('M40 49 C21 44 22 66 39 58 C54 67 62 44 40 49Z',white,2);
 oval(39,51,6.2,4,line,0);
 d('M15 32 C12 1 64 -5 72 28Z',gold);
 d('M29 25 Q28 11 37 7 Q25 8 21 28Z','#fff588',0);
 d('M8 32 L74 24 Q84 25 78 31 L11 38 Q2 39 8 32Z',gold);
 d('M34 12 L44 8 L55 12 L55 24 Q48 30 44 30 Q35 27 34 23Z',red,2);
 c.fillStyle=white;c.textAlign='center';c.font='bold 12px sans-serif';c.fillText('39',44.5,23);
 c.restore()
}
const pup=document.createElement('canvas');
pup.width=pup.height=256;paintPup(pup);
for(const el of document.querySelectorAll('.pup'))paintPup(el);
save.paws??={};save.best??={};
let tracking=false;
function settlePup(scene){
 // Look for an opening next to the crowd. Leave the rigs and the complete
 // footprints of their identification patches clear in every round.
 let best=-Infinity;
 for(let i=0;i<90;i++){
  const key=level.n*643+level.round*197+i*109;
  const x=63+(Math.imul(key^0x4726,1741981)>>>0)%(W-126);
  const y=261+(Math.imul(key^0xbe31,147739)>>>0)%(H-349);
  const near=Math.min(...scene.trucks.map(t=>Math.hypot(Math.max(Math.abs(t.anchorX-x)-t.width/2,0),Math.max(Math.abs(t.anchorY-t.height/2-y)-t.height/2,0))));
  const score=-Math.abs(near-74);
  if(score>best){scene.scout={x,y};best=score}
 }
}
function pupStatus(){
 const got=!!save.paws[level.n];
 document.body.classList.toggle('tracking',tracking);
 $('scout').title=tracking?'Return to results':got?'View paw prints':'Spot Scout';
 $('scout').classList.toggle('got',got);
 $('scout').querySelector('span').textContent=tracking?'Finish':got?'Found':'Scout';
 $('scout').setAttribute('aria-label',tracking?'Finish level':got?'Scout found. View paw prints':'Spot Scout the station dog');
 $('track').hidden=got;
}
function drawPup(){
 if(!page.scout||run)return;
 const {x,y}=page.scout;
 ctx.drawImage(pup,x-24,y-24,48,48);
 if(save.paws[level.n]){
  ctx.lineWidth=4;ctx.strokeStyle='#0f6555';ctx.beginPath();ctx.arc(x,y,33,0,Math.PI*2);ctx.stroke()
 }
}
function trail(el,base,entries,highlight=true){
 const nodes=[];
 for(let i=1;i<=10;i++){
  const n=base+i,mark=document.createElement('span');
  mark.className=highlight&&n===level.n?'here':entries[n]?'won':'';
  nodes.push(mark)
 }
 el.replaceChildren(...nodes)
}
function dogClue(){
 const {x,y}=page.scout;
 say('Scout is in the '+['top','middle','bottom'][Math.floor(y*3/H)]+' row, '+['left side','near the center','right side'][Math.floor(x*3/W)]+'.')
}
$('scout').onclick=()=>{
 if(!page||run)return;
 if(tracking){tracking=false;pupStatus();say('');$('results').showModal();return}
 const got=save.paws[level.n];
 $('dogTitle').textContent=got?'Scout found!':'Spot Scout!';
 $('pawRecord').textContent=Object.keys(save.paws).length+' / 100 paw prints';
 $('dogHint').hidden=!!got;
 $('dogBack').textContent=got?'Back to the hunt':'Keep looking';
 trail($('paws'),level.w*10,save.paws,false);
 $('puppy').showModal()
};
$('dogBack').onclick=()=>$('puppy').close();
$('dogHint').onclick=()=>{$('puppy').close();dogClue()};
$('track').onclick=()=>{
 $('results').close();tracking=true;pupStatus();position();say('Find Scout or tap Finish. Your stars are saved.')
};
function stamp(){
 save.paws[level.n]=true;pop('pup');pupStatus();store();draw();
 if(tracking){
  tracking=false;pupStatus();say('');$('results').showModal()
 }else say('Scout spotted! '+Object.keys(save.paws).length+' / 100 paw prints.')
}
function campaignBadge(rating){
 const cleared=Atlas.pages.slice(level.w*10,level.w*10+10).filter(p=>save.stars[p.n]).length;
 let record='';
 if(rating===3&&save.timed&&wholeTime){
  const previous=save.best[level.n];
  if(previous==null||elapsed<previous){save.best[level.n]=elapsed;record=previous!=null?'Personal best!':'Perfect search!'}
  else record='Best '+timeText(previous)
 }
 $('rank').textContent=(record?record+'  ·  ':'')+(cleared===10?'World '+(level.w+1)+' complete!':cleared+' / 10 in '+Atlas.worlds[level.w]);
 trail($('route'),level.w*10,save.stars);
 pupStatus()
}

// Short games borrow the actual page artwork. They never replace a player's
// campaign save, even when a phone suspends the app during a handoff.
let run=null,teamSize=2,wholeTime=true;
const teams=['Red','Blue','Gold','Green'],tints=['#df4535','#3976c6','#ffbf24','#18846d'];
const day=()=>{const now=new Date();return Math.floor(Date.UTC(now.getFullYear(),now.getMonth(),now.getDate())/86400000)};
for(const b of document.querySelectorAll('[data-team]'))b.onclick=()=>{
 teamSize=+b.dataset.team;
 for(const choice of document.querySelectorAll('[data-team]'))choice.setAttribute('aria-pressed',String(+choice.dataset.team===teamSize))
};
function banner(){
 const strip=$('relay').querySelector('canvas'),c=strip.getContext('2d'),bg=page.bg;
 c.drawImage(bg,0,0,bg.width,bg.height*.39,0,0,strip.width,strip.height);
 c.fillStyle='#16293529';c.fillRect(0,0,strip.width,strip.height);
 c.drawImage(pup,755,32,219,219);
 Art.bitmap('r-millstadt').then(im=>{
  if($('relay').open)c.drawImage(im,132,8,603,241)
 })
}
function challenges(){
 if(!page||tracking)return;
 if(run){back();return}
 modal()?.close();banner();
 const best=save.daily?.day===day()?save.daily.stars:0;
 $('dailyScore').textContent=best?'Today’s best · '+best+' / 9 stars':'Three stops · New each day';
 $('relay').showModal()
}
$('family').onclick=challenges;
$('playTogether').onclick=()=>run?leaveRun():challenges();
function game(players){
 const today=day(),daily=players===1,seed=daily?today*37:Math.floor(Math.random()*1e8);
 const stops=Array.from({length:daily?3:players*2},(_,i)=>{
  // Each player gets one early and one late stop. Within each leg the
  // offsets visit distinct scenes in a consistent difficulty range.
  const n=daily?1+i*33+((seed+i*17)%(i===2?34:33)):1+Math.floor(i/players)*50+((seed+i*13)%50);
  const p=Atlas.pages[n-1];
  return {n,round:(seed+i)%3,id:p.wanted[(seed+i*19)%p.wanted.length]}
 });
 store();
 run={players,daily,today,stops,turn:0,points:Array(players).fill(0),misses:0};
 document.body.classList.add('playing');
 $('playTogether').textContent=daily?'End daily hunt':'End relay';
 nextTurn()
}
function nextTurn(){
 run.misses=0;const stop=run.stops[run.turn];
 start(stop.n)
}
function leaveRun(){
 run=null;document.body.classList.remove('playing');
 $('playTogether').innerHTML=icon('family')+' Challenges';
 $('turnHelp').hidden=true;
 $('family').querySelector('span').textContent='Challenges';
 $('family').setAttribute('aria-label','Family relay and daily hunt');
 $('family').title='Family relay and daily hunt';
 start(save.level,true)
}
function runLabel(){
 const {turn,players,daily,points,stops}=run,i=turn%players;
 const name=daily?'Daily hunt':teams[i]+' team';
 $('world').textContent=name+'  ·  '+(turn+1)+' / '+stops.length;
 const worth=Math.max(1,3-hints-run.misses);
 $('family').querySelector('span').textContent=worth+' ★';
 $('family').title=name+' • '+worth+' stars remaining';
 $('family').setAttribute('aria-label','Pause '+name+' • '+worth+' stars remaining');
 $('turnHelp').hidden=false;
 $('turnHelp').textContent=name+' • '+points[i]+' stars earned. Find the rig shown below the scene. Hints and wrong rigs cost a star. This stop is worth '+worth+(worth===1?' star.':' stars.')
}
function endTurn(){
 const {players,daily,points,today,stops,turn}=run,i=turn%players;
 const score=Math.max(1,3-hints-run.misses);
 points[i]+=score;
 run.turn++;
 const done=run.turn===stops.length,next=run.turn%players,high=Math.max(...points);
 const leaders=teams.slice(0,players).filter((_,j)=>points[j]===high);
 if(done&&daily)save.daily={day:today,stars:Math.max(high,save.daily?.day===today?save.daily.stars:0)};
 $('passLabel').textContent=(daily?'Daily hunt':teams[i]+' team')+'   •   +'+score+(score===1?' star':' stars');
 $('passTitle').textContent=done?(daily?(high===9?'Perfect day!':'Route complete!'):leaders.length===1?leaders[0]+' wins!':'It’s a tie!'):
  daily?'Stop '+(run.turn+1)+' of 3':'Pass to '+teams[next];
 $('passCopy').textContent=done?(daily?'Today’s best is '+save.daily.stars+' of 9. Try a new route tomorrow.':leaders.join(' & ')+' earned '+high+' of 6 stars.'):
  'Next up • '+Atlas.pages[stops[run.turn].n-1].title;
 $('ticket').replaceChildren(...points.map((value,j)=>{
  const el=document.createElement('section');
  el.style.setProperty('--team',tints[j]);el.classList.toggle('on',done?value===high:j===next);
  el.innerHTML='<small>'+(daily?'Today':teams[j])+'</small><b>'+value+' ★</b>';return el
 }));
 $('pass').textContent=done?'Play again':daily?'Next stop':'Ready';
 $('pass').onclick=()=>done?game(players):nextTurn();
 $('handoff').showModal();store()
}
$('goRelay').onclick=()=>game(teamSize);
$('goDaily').onclick=()=>game(1);
$('endRun').onclick=leaveRun;

function store(){
 if(level&&!run)save.current=finished?null:{found:[...found],hints,elapsed,searchId,wholeTime};
 try{localStorage.setItem(KEY,JSON.stringify(save))}catch{persistent=false}
}
function say(s){clearTimeout(notice);$('toast').textContent=s;notice=setTimeout(()=>$('toast').textContent='',2600)}
const timeText=seconds=>Math.floor(seconds/60)+':'+String(Math.floor(seconds)%60).padStart(2,'0');
const elapsedText=()=>timeText(elapsed);
function labels(){
 for(const s of document.querySelectorAll('#targets.many strong')){
  s.style.removeProperty('font-size');
  const size=parseFloat(getComputedStyle(s).fontSize);
  if(s.scrollWidth>s.clientWidth&&s.clientWidth>0){
   s.style.fontSize=Math.max(10,Math.floor(size*s.clientWidth/s.scrollWidth))+'px'
  }
 }
}
function clock(){
 $('timer').querySelector('span').textContent=save.timed?elapsedText():'Off';
 $('timer').setAttribute('aria-pressed',String(!!save.timed));
}
let last=performance.now();
const modal=()=>document.querySelector('dialog[open]');
setInterval(()=>{
 const now=performance.now();
 if(active&&page&&!finished&&!document.hidden&&!modal()&&save.timed){elapsed+=Math.min(now-last,500)/1000;clock()}
 last=now;
 if(focus&&now>focusUntil){focus=null;draw()}
},200);
function clamp(){
 dx=usable>=W*zoom?(usable-W*zoom)/2:Math.min(0,Math.max(usable-W*zoom,dx));
 dy=U>=H*zoom?(U-H*zoom)/2:Math.min(0,Math.max(U-H*zoom,dy))
}
function position(s=fit,x=W/2,y=H/2){
 zoom=Math.min(5.6,Math.max(fit,s));dx=usable/2-x*zoom;dy=U/2-y*zoom;draw()
}
function measure(initial=false){
 const r=canvas.getBoundingClientRect();
 const shapeChanged=Math.abs(V/Math.max(U,1)-r.width/Math.max(r.height,1))>.25;const x=(usable/2-dx)/zoom,y=(U/2-dy)/zoom,q=zoom/fit;
 V=r.width;U=r.height;dpr=Math.min(devicePixelRatio||1,2.5,4100/Math.max(1,V,U));
 // On small screens the zoom strip floats above the canvas. Leave space
 // to bring the entire right edge of the scene out from behind it.
 const strip=document.querySelector('.zoom').getBoundingClientRect();
 usable=strip.top<r.bottom&&strip.bottom>r.top?Math.max(V/2,strip.left-r.left-5):V;
 canvas.width=Math.round(V*dpr);canvas.height=Math.round(U*dpr);fit=Math.min(usable/W,U/H);
 if(initial||shapeChanged){const s=Math.max(V/W,U/H);position(s,W/2,Math.min(H/2,U/(2*s)+35))}
 else position(fit*q,x,y)
}
function draw(){
 clamp();ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,canvas.width,canvas.height);if(!page)return;
 ctx.setTransform(dpr*zoom,0,0,dpr*zoom,dpr*dx,dpr*dy);ctx.imageSmoothingEnabled=true;
 ctx.save();ctx.beginPath();ctx.rect(0,0,W,H);ctx.clip();Art.draw(ctx,page);drawPup();ctx.restore();
 if(focus?.area){
  const {x,y,w,h}=focus.area;
  ctx.save();ctx.beginPath();ctx.roundRect(x-w/2,y-h/2,w,h,36);
  ctx.lineWidth=6/zoom;ctx.strokeStyle='#142537';ctx.stroke();
  ctx.lineWidth=3.5/zoom;ctx.setLineDash([13/zoom,6/zoom]);ctx.strokeStyle='#ffda24';ctx.stroke();
  ctx.restore()
 }
 for(const t of page.trucks){
  const marked=found.has(t.id);if(!marked&&focus!==t)continue;
  ctx.save();ctx.translate(t.anchorX,t.anchorY-t.height*.47);
  const width=Math.max(6,3.2/zoom);
  ctx.beginPath();ctx.ellipse(0,0,t.width*.57,t.height*.67,0,0,7);ctx.lineWidth=width*1.9;ctx.strokeStyle='#142537';ctx.stroke();
  ctx.lineWidth=width;ctx.strokeStyle=marked?'#7affc9':'#ffda24';ctx.stroke();
  if(marked){ctx.translate(t.width*.4,-t.height*.47);ctx.scale(width/6,width/6);ctx.beginPath();ctx.arc(0,0,23,0,7);ctx.fillStyle='#117359';ctx.fill();ctx.strokeStyle='#fff8e7';ctx.lineWidth=4;ctx.stroke();ctx.beginPath();ctx.moveTo(-11,0);ctx.lineTo(-3,9);ctx.lineTo(13,-9);ctx.stroke()}
  ctx.restore()
 }
}
function magnify(z,x=usable/2,y=U/2){
 const prev=zoom;zoom=Math.max(fit,Math.min(5.6,z));dx=x-(x-dx)*zoom/prev;dy=y-(y-dy)*zoom/prev;draw()
}
function tap(x,y){
 if(!page||!active||modal()||(finished&&!tracking))return;
 const px=(x-dx)/zoom,py=(y-dy)/zoom;
 if(!run&&Math.abs(px-page.scout.x)<=25&&Math.abs(py-page.scout.y)<=25){
  if(!save.paws[level.n])stamp();else say('Scout already has a paw print here.');
  return
 }
 if(tracking){say('Find the Dalmatian with the yellow helmet.');return}
 const t=page.trucks.find(t=>{
  const a=Math.floor(px-t.x),b=Math.floor(py-t.y);
  return a>=0&&b>=0&&a<t.width&&b<t.height&&t.hit[a+b*t.width]
 });
 if(!t){say('Try a rig. Zoom in to read the markings.');return}
 if(!t.correct||(run&&!level.wanted.includes(t.id))){
  pop('miss');
  if(run){run.misses++;runLabel();say('Look closely! '+Math.max(1,3-hints-run.misses)+' ★ left on this turn.');return}
  say(RIGS[t.id][0]+' · '+RIGS[t.id][1]+'. Keep looking!');return}
 if(found.has(t.id)){say('You’ve already found this one.');return}
 found.add(t.id);focus=null;if(searchId===t.id)searchId=null;cards();draw();finished=found.size===level.wanted.length;
 pop(finished?'win':'find');
 if(finished&&run){say('');endTurn();return}
 if(finished){
  const rating=Math.max(1,3-hints);
  save.rounds[level.n]=(level.round+1)%level.spots.length;
  save.stars[level.n]=Math.max(save.stars[level.n]||0,rating);
  save.level=level.n===Atlas.pages.length?1:level.n+1;
  const dialog=$('results'),end=level.n===Atlas.pages.length,all=Object.keys(save.stars).length===Atlas.pages.length;
  dialog.querySelector('small').textContent='Level '+level.n+'  ·  '+level.title;
  dialog.querySelector('h2').textContent=end&&all?'Every rig found!':found.size>1?'All rigs found!':'You found it!';
  $('stars').innerHTML=stars(rating);$('stars').setAttribute('aria-label',rating+(rating===1?' star':' stars'));
  dialog.querySelector('p').textContent=(save.timed?elapsedText()+'   ·   ':'')+hints+' hint'+(hints===1?'':'s')+'   ·   '+rating+' of 3 stars';
  $('next').textContent=end?'Level map':level.n%10===0?'Next world':'Next level';
  campaignBadge(rating);albumLabel();say('');dialog.showModal()
 }else {say('');cheer(x,y,'Found!  '+found.size+' / '+level.wanted.length)}
 store()
}
function cards(){
 $('targets').replaceChildren();
 const count=level.wanted.length;
 $('targets').className=(count>=3||count===2&&innerWidth<951?'many':'')+(count===2?' pair':'');
 $('count').textContent=found.size+'/'+count;
 for(const id of level.wanted){
  const [name,unit]=RIGS[id],done=found.has(id),bt=document.createElement('button');
  bt.className='target'+(done?' done':'');bt.title=(done?'Found · ':'')+name+' · '+unit+' · Inspect';
  bt.setAttribute('aria-label',bt.title);
  const img=page.trucks.find(t=>t.id===id).im.cloneNode();img.alt='';
  const span=document.createElement('span'),strong=document.createElement('strong');span.textContent=name;
  const small=$('targets').classList.contains('many');
  const short={'Ambulance':'SCCAD','Pediatric Transport':'Pediatric','Training rig':'Training','Support unit':'Support','F-550 Concept':'F-550','Ram Concept':'Ram','International MV':'MV','International 4300':'4300','Tesla Type I':'Tesla I','Air ambulance':'Air','Heritage 147':'147','Braun Classic':'Braun'};
  strong.textContent=unit.includes(' • ')?(small?(name.startsWith('University')?'Univ. City':id==='r-monroe'?'Monroe':id==='r-medstar'?'MedStar':name.split(' ')[0]):unit):(small?short[unit]||unit:unit);span.append(strong);bt.append(img,span);
  bt.onclick=()=>{const d=$('inspect');d.querySelector('h2').textContent=name;d.querySelector('img').src=img.src;d.querySelector('img').alt=name+' '+unit;d.querySelector('p').textContent=unit;d.querySelector('small').textContent=done?'Found':'Find this rig';d.showModal()};
  $('targets').append(bt)
 }
 labels()
}
async function start(n,restore=false){
 const token=++seq;
 modal()?.close();say('');canvas.removeAttribute('data-level');$('loading').hidden=false;page=null;pointers.clear();focus=null;finished=false;
 const base=Atlas.pages[n-1]||Atlas.pages[0];
 tracking=false;
 const stop=run?.stops[run.turn];
 const scene=Atlas.variant(base,stop?stop.round:save.rounds[base.n]);
 level=stop?{...scene,wanted:[stop.id]}:scene;
 if(!run)save.level=level.n;
 $('loading').textContent='Opening the picture book…';
 const prev=restore?save.current:null;wholeTime=!!save.timed&&prev?.wholeTime!==false;searchId=prev?.searchId||null;
 found=new Set(level.wanted.filter(id=>prev?.found?.includes(id)));hints=+prev?.hints||0;elapsed=+prev?.elapsed||0;
 if(found.size===level.wanted.length)found.clear();
 $('world').textContent='World '+(level.w+1)+'   /   '+Atlas.worlds[level.w];$('title').textContent=level.n+'. '+level.title;clock();
 try{
  await document.fonts.load('800 26px Display');
  const picture=await Art.paint(scene);
  if(token!==seq)return;
  page=picture;if(run)runLabel();else{settlePup(page);pupStatus()}cards();measure(true);$('loading').hidden=true;canvas.dataset.level=String(level.n);last=performance.now();store();
  if(!persistent)say('Progress is temporary on this device.')
 }catch(error){$('loading').textContent='Couldn’t open this scene. Choose Restart in the pause menu.';console.error(error)}
}
function map(w=level.w){
 if(run)return;
 const d=$('book');if(!d.open){modal()?.close();d.showModal()}
 const swept=Atlas.pages.slice(w*10,w*10+10).filter(l=>save.paws[l.n]).length;
 $('ribbon').textContent=Atlas.worlds[w]+'  •  '+swept+' / 10 paw prints';
 $('worlds').replaceChildren();$('levels').replaceChildren();
 Atlas.worlds.forEach((name,i)=>{
  if(!Atlas.pages.some(p=>p.w===i))return;
  const b=document.createElement('button');b.textContent=(i+1)+'. '+name;b.dataset.world=i;b.classList.toggle('complete',Atlas.pages.slice(i*10,i*10+10).every(l=>save.stars[l.n]));b.setAttribute('aria-current',String(w===i));b.onclick=()=>map(i);$('worlds').append(b)
 });
 Atlas.pages.filter(l=>l.w===w).forEach(l=>{
  const b=document.createElement('button');b.dataset.level=l.n;b.className=level.n===l.n?'current':'';b.title=l.title;b.setAttribute('aria-label',l.n+'. '+l.title+', '+(save.stars[l.n]||0)+' stars');
  if(save.paws[l.n]){b.classList.add('spotted');b.setAttribute('aria-label',b.getAttribute('aria-label')+', Scout found')}
  if(save.best[l.n]!=null)b.setAttribute('aria-label',b.getAttribute('aria-label')+', best '+timeText(save.best[l.n]));
  b.innerHTML=l.n+'<i>'+stars(save.stars[l.n]||0)+'</i>';b.onclick=()=>start(l.n);$('levels').append(b)
 });
 $('record').textContent=Object.keys(save.stars).length+' / '+Atlas.pages.length+' levels   ·   '+Object.values(save.stars).reduce((a,b)=>a+b,0)+' stars   ·   '+Object.values(save.album).flat().length+' postcard matches'
}
function back(){
 if(Postcards.back())return true;
 if($('handoff').open){leaveRun();return true}
 if(tracking){if(modal())modal().close();else{tracking=false;pupStatus();say('');$('results').showModal()}return true}
 if($('results').open){map();return true}
 if(modal()){modal().close();if(finished&&!run)$('results').showModal();return true}
 if(run)runLabel();$('guide').showModal();return true
}
function exit(){store();if(window.parent!==window)window.parent.postMessage('district39:exit','*');else location.assign('/games')}
window.district39Back=back;
window.addEventListener('district39lifecycle',e=>{active=e.detail?.active!==false;if(!active){pointers.clear();store()}});
window.addEventListener('district39arcadeexit',()=>{active=false;pointers.clear();store()});
window.addEventListener('pagehide',store);
document.addEventListener('visibilitychange',()=>{if(document.hidden){pointers.clear();store()}});
for(const b of document.querySelectorAll('.close,#resume,#inspect .yellow'))b.onclick=back;
for(const d of document.querySelectorAll('dialog'))d.oncancel=e=>{e.preventDefault();back()};
$('again').onclick=()=>{
 save.rounds[level.n]=(level.round+1)%level.spots.length;
 start(level.n)
};
$('retry').onclick=()=>start(level.n);
$('leave').onclick=exit;$('home').onclick=$('pause').onclick=back;
$('timer').onclick=()=>{save.timed=!save.timed;if(!save.timed)wholeTime=false;clock();store();say(save.timed?'Timer on':'Timer off. Take your time!')};
$('map').onclick=$('browse').onclick=()=>map();
function albumLabel(){
 const count=save.album[level.n]?.length||0;
 $('bonus').querySelector('span').textContent='Bonus photo hunt · '+count+' / 20 postcards';
}
$('album').onclick=$('bonus').onclick=()=>{
 if(!page)return;
 const ids=save.album[level.n]??=[];
 Postcards.open(level.n,ids,id=>{ids.push(id);store()},()=>{albumLabel();if(!finished)canvas.focus()})
};
$('next').onclick=()=>level.n===Atlas.pages.length?map():start(level.n+1);
$('hint').onclick=()=>{
 if(tracking){dogClue();return}
 if(!page||finished||focus?.correct)return;
 const t=page.trucks.find(t=>level.wanted.includes(t.id)&&!found.has(t.id));if(!t)return;
 hints++;if(run)runLabel();focusUntil=performance.now()+5800;
 if(searchId!==t.id){
  // Fixed districts prevent the middle of a hint from giving away the rig.
  const col=Math.floor(t.anchorX*3/W),row=Math.floor(t.anchorY*3/H);
  const left=Math.max(12,col*W/3-95),right=Math.min(W-12,(col+1)*W/3+95);
  const top=Math.max(12,row*H/3-95),bottom=Math.min(H-12,(row+1)*H/3+95);
  const area={x:(left+right)/2,y:(top+bottom)/2,w:right-left,h:bottom-top};
  searchId=t.id;focus={area};
  position(Math.min(usable/(area.w+42),U/(area.h+42)),area.x,area.y);
  say('Search this block. Tap Hint again for the rig.')
 }else{
  focus=t;
  position(Math.min(usable/290,U/205),t.anchorX,t.anchorY-t.height*.5);
  say('Check the rig inside the yellow ring.')
 }
 store()
};
$('plus').onclick=()=>magnify(zoom*1.45);$('minus').onclick=()=>magnify(zoom/1.45);$('fit').onclick=()=>position();
const point=e=>{const r=canvas.getBoundingClientRect();return {x:e.clientX-r.left,y:e.clientY-r.top}};
function pinch(){
 const [a,b]=pointers.values();return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.max(1,Math.hypot(a.x-b.x,a.y-b.y))}
}
let moved=false,origin;
// This surface consumes pointerup directly. Suppress the delayed synthetic
// mouse click, which would otherwise land on a just-opened result button.
canvas.addEventListener('touchstart',e=>e.preventDefault(),{passive:false});
canvas.addEventListener('touchend',e=>e.preventDefault(),{passive:false});
canvas.onpointerdown=e=>{
 if(e.button!==0)return;
 canvas.setPointerCapture(e.pointerId);origin=point(e);pointers.set(e.pointerId,origin);moved=pointers.size>1;
};
canvas.onpointermove=e=>{
 const old=pointers.get(e.pointerId);if(!old)return;
 const p=point(e);
 if(pointers.size>1){
  const a=pinch();pointers.set(e.pointerId,p);const b=pinch();moved=true;dx+=b.x-a.x;dy+=b.y-a.y;magnify(zoom*b.d/a.d,b.x,b.y)
 }else{
  if(!moved&&Math.hypot(origin.x-p.x,origin.y-p.y)<5)return;
  moved=true;pointers.set(e.pointerId,p);dx+=p.x-old.x;dy+=p.y-old.y;draw()
 }
};
canvas.onpointerup=e=>{
 if(!pointers.delete(e.pointerId))return;const p=point(e);
 if(!moved&&!pointers.size&&Math.hypot(origin.x-p.x,origin.y-p.y)<7)tap(p.x,p.y)
};
canvas.onpointercancel=canvas.onlostpointercapture=e=>pointers.delete(e.pointerId);
canvas.addEventListener('wheel',e=>{e.preventDefault();const p=point(e);magnify(zoom*Math.exp(-Math.sign(e.deltaY)*Math.min(.28,Math.abs(e.deltaY)*.005)),p.x,p.y)},{passive:false});
window.addEventListener('keydown',e=>{
 if(e.key==='Escape'){e.preventDefault();back();return}
 if(modal()||!page)return;
 const key=e.key;if(['+','=','-','0','h','H'].includes(key))$(key==='-'?'minus':key==='0'?'fit':key.toLowerCase()==='h'?'hint':'plus').click();
 if(key.startsWith('Arrow')){e.preventDefault();dx+=key==='ArrowLeft'?64:key==='ArrowRight'?-64:0;dy+=key==='ArrowUp'?64:key==='ArrowDown'?-64:0;draw()}
});
new ResizeObserver(()=>{if(page){cards();measure()}}).observe(canvas);
start(save.level,true)
})();
