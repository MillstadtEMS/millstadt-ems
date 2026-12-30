// Loaded exclusively by the optional local host before the offline game script.
(()=>{
 'use strict';
 window.golfLAN=true;
 const body=document.body,view=document.getElementById('view');
 const names=['Millstadt EMS','Millstadt Fire','Millstadt PD','Columbia EMS','Columbia PD','St. Clair Co. Sheriff','Belleville PD'];
 const uniforms=['Home','Away','Alternate'];
 const sheet=document.createElement('style');
 sheet.textContent=`
 .lan-overlay #view{pointer-events:none}
 .lan-overlay #view>:not(#scene):not(#shade){visibility:hidden}
 #duel{position:fixed;inset:0;z-index:9999;display:grid;place-items:center;padding:max(10px,env(safe-area-inset-top)) max(12px,env(safe-area-inset-right)) max(10px,env(safe-area-inset-bottom)) max(12px,env(safe-area-inset-left));background:linear-gradient(110deg,#02224899,#05254369);backdrop-filter:blur(5px);touch-action:pan-y}
 #duelBox{width:min(37em,100%);max-height:100%;overflow:auto;padding:1.5em 1.7em;border:.16em solid #fff;border-radius:1.5em;background:linear-gradient(145deg,#084669,#041d42);box-shadow:0 .44em 1.8em #05173780;color:#fff;text-align:center;font:900 clamp(13px,1.1rem,22px)/1.35 Base,Arial,sans-serif;touch-action:pan-y}
 #duelBox p{margin:.43em 0;color:#d2edfc}
 #duelBox h1{margin:.17em 0 .26em;font:italic 900 2.2em/1.08 Play,Arial,sans-serif;letter-spacing:-.02em}
 #duelBox header{font-size:.83em;color:var(--yellow);text-transform:uppercase;letter-spacing:.09em}
 #duelBox .duelCode{font-variant-numeric:tabular-nums;letter-spacing:.085em;color:var(--yellow)}
 #duelBox .duelRow{display:flex;gap:.7em;align-items:center;justify-content:center;margin-top:.78em}
 #duelBox button,#duelBox input{border-radius:.86em;padding:.63em .78em;border:.11em solid #99c2dd7a;min-height:2.95em;min-width:0;color:white;background:#ffffff17;font:inherit;line-height:1.1;touch-action:manipulation}
 #duelBox button[aria-pressed=true],#duelBox button.hot{background:var(--yellow);color:var(--navy)}
 #duelBox input{width:9em;text-align:center;background:#041c36;font-size:max(16px,1em);color:white;letter-spacing:.08em;user-select:text;-webkit-user-select:text}
 #duelBox input::placeholder{letter-spacing:normal;color:#8fb1ca}
 #duelBox .duelRow>*{flex:1}
 #duelBox .duelRow b{flex:4;font-size:1.3em}
 #duelBox table{font:inherit;width:100%;text-align:right;margin-top:.96em;border-collapse:collapse}
 #duelBox th{font-size:.79em;text-transform:uppercase;color:#afd4f8}
 #duelBox th,#duelBox td{padding:.52em .15em;border-bottom:1px solid #ffffff24}
 #duelBox td{font-size:.93em;font-variant-numeric:tabular-nums}
 #duelBox td:first-child,#duelBox th:first-child{text-align:left}
 #duelBox tr.mine td:first-child,#duelBox td.won{color:var(--mint)}
 #duelBox td small{color:#a4c5df;font-size:.77em}
 #duelBox .warn{margin-top:.6em;color:#ffe769}
 #duelBox [data-op=prev],#duelBox [data-op=nextGolfer]{font-size:1.2em;min-height:2.5em}
 #duelBox :focus-visible,#duelBox .duelFocus{outline:3px solid var(--mint);outline-offset:2px}
 @media(max-height:465px),(max-width:480px){#duelBox{font-size:13px;padding:1em}#duelBox .duelRow{margin-top:.53em;gap:.36em}#duelBox button{padding:.5em .48em}}
 `;
 document.head.append(sheet);
 const overlay=document.createElement('div');
 overlay.id='duel';
 overlay.innerHTML='<div id="duelBox" role="dialog" aria-modal="true" aria-label="Pin Duel"><div id="duelPanel"></div><div class="warn" role="status"></div></div>';
 body.append(overlay);
 const panel=overlay.querySelector('#duelPanel'),notice=overlay.querySelector('.warn');
 let room=null,token='',golfer=0,kit=0,code='',live='',queued=null,busy=false,generation=0,started=false;
 let currentPage='',focused='',previous=[],roundCode='';
 const show=active=>{
  body.classList.toggle('lan-overlay',active);
  overlay.hidden=!active;view.inert=active;
  if(active)view.setAttribute('aria-hidden','true');else view.removeAttribute('aria-hidden');
 };
 show(true);
 panel.textContent='Preparing Triple Lakes…';
 const btn=(op,name,attrs='')=>'<button type="button" data-op="'+op+'" '+attrs+'>'+name+'</button>';
 const row=(...children)=>'<div class="duelRow">'+children.join('')+'</div>';
 const header='<header>Metro East Golf &nbsp; • &nbsp; Pin Duel</header>';
 const controls=()=>Array.from(panel.querySelectorAll('input,button:not(:disabled)'));
 function focusItem(el){
  if(!el)return;
  focused=el.dataset.op;
  for(const item of controls())item.classList.toggle('duelFocus',item===el);
  el.focus({preventScroll:true});el.scrollIntoView({block:'nearest'});
 }
 function paint(html){
  show(true);
  if(currentPage===html)return;
  currentPage=html;
  const was=panel.contains(document.activeElement)?document.activeElement.dataset.op:focused;
  panel.innerHTML=html;
  if(was)focusItem(controls().find(x=>x.dataset.op===was));
 }
 const choose=()=>row(btn('prev','‹','aria-label="Previous golfer"'),'<b>'+names[golfer]+'</b>',btn('nextGolfer','›','aria-label="Next golfer"'))+
  row(...uniforms.map((title,i)=>btn('kit'+i,title,'aria-pressed="'+(i===kit)+'"')));
 function home(){
  paint(header+'<h1>Closest to the pin</h1><p>2–4 players · Triple Lakes · 3 rounds</p><p>Each golfer gets one shot per round. Closest wins a point.</p>'+choose()+
   row(btn('create','Create room','class="hot"'))+
   row('<input aria-label="Six-digit room code" data-op="code" type="text" inputmode="numeric" pattern="[0-9]{6}" maxlength="6" placeholder="Room code" autocomplete="off" value="'+code+'">',btn('join','Join room')));
 }
 const me=()=>room.players.find(p=>p.seat===room.seat);
 const label=p=>'P'+p.seat+' · '+names[p.id];
 function standings(){
  const lobby=room.phase==='lobby';
  let table='<table><thead><tr><th>Golfer</th>'+(lobby?'<th>Status</th>':'<th>R1</th><th>R2</th><th>R3</th><th>Pts</th>')+'</tr></thead><tbody>';
  const list=room.players.slice().sort((a,b)=>b.points-a.points||a.seat-b.seat);
  for(const p of list){
   const tags=[p.seat===room.seat?'You':'',p.seat===room.host?'Captain':'',p.active?uniforms[p.kit]:'Left'].filter(Boolean).join(' · ');
   table+='<tr class="'+(p.seat===room.seat?'mine':'')+'"><td>'+label(p)+'<small>'+tags+'</small></td>';
   if(lobby)table+='<td class="'+(p.ready?'won':'')+'">'+(p.ready?'Ready':'Choosing')+'</td>';
   else{
    for(let i=0;i<3;i++){
     const n=p.card[i];
     const best=list.every(q=>q.card.length>i)&&n===Math.min(...list.map(q=>q.card[i]??Infinity));
     table+='<td class="'+(best?'won':'')+'">'+(n===undefined?'—':n===null?'Miss':n===0?'Ace':(n/12).toFixed(1)+'′')+'</td>';
    }
    table+='<td>'+p.points+'</td>';
   }
   table+='</tr>';
  }
  return table+'</tbody></table>';
 }
 function render(){
  if(!room){home();return}
  const {host,seat,players,phase,round,match,wind}=room;
  const captain=host===seat,p=me(),title=header+'<h1>Room <span class="duelCode">'+room.code+'</span></h1>';
  if(phase==='lobby'){
   const ready=players.length>=2&&players.every(q=>q.ready);
   paint(title+'<p>Open this address on each device on the same Wi-Fi</p><div>'+location.origin+'</div>'+
    (p.ready?'':choose())+standings()+
    row(btn('ready',p.ready?'Change golfer':'Ready',p.ready?'':'class="hot"'),captain?btn('start','Start duel',ready?'class="hot"':'disabled'):'',btn('leave','Leave'))+
    '<p>'+(players.length===1?'Share the six digits with another golfer.':ready?'The captain can start when everyone is in.':'All golfers must be ready to start.')+'</p>');
   return;
  }
  const key=match+'-'+round;
  if(phase==='play'&&p.card.length<round&&!queued){
   if(live!==key){
    live=key;roundCode=room.code;show(false);focused='';
    window.dispatchEvent(new CustomEvent('golf:tee',{detail:{id:p.id,kit:p.kit,windX:wind[0],windD:wind[1],round}}));
   }
   return;
  }
  let headline='Round '+round+' of 3',hint=queued?'Recording your shot…':'Waiting for the other golfers…',button='';
  if(phase==='results'){
   hint='Closest shot wins a point. Ties share the win.';
   if(captain)button=btn('next','Next round','class="hot"');
   else hint='Waiting for the captain to start the next round.';
  }
  if(phase==='final'){
   const best=Math.max(...players.filter(q=>q.active).map(q=>q.points));
   const winners=players.filter(q=>q.active&&q.points===best);
   headline=!best?'No points this time':winners.length>1?'Shared victory':winners[0].seat===seat?'You win!':'P'+winners[0].seat+' wins!';
   hint=best?winners.map(label).join(' & '):'Give it another shot!';
   if(captain)button=btn('restart','Rematch','class="hot"');
  }
  paint(header+'<h1>'+headline+'</h1><p>'+hint+'</p>'+standings()+
   '<p>Distance in feet · Scores measured to the inch</p>'+row(button,btn('leave','Leave room')));
 }
 function reset(message=''){
  room=null;token='';live='';roundCode='';queued=null;generation++;busy=false;focused='';code='';
  home();notice.textContent=message;
 }
 async function request(op,extra={}){
  if(!started||(busy&&op==='poll'))return;
  const ticket=++generation;
  busy=true;
  const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),5000);
  try{
   const post={op,...(room?{token,code:room.code,match:room.match,round:room.round}:{}),...extra};
   const response=await fetch('/duel',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(post),signal:controller.signal,cache:'no-store'});
   const data=await response.json();
   if(ticket!==generation)return;
   if(!response.ok){
    if(room&&(response.status===403||response.status===404)){reset(data.error);return}
    if(op==='score'&&response.status===409)queued=null;
    notice.textContent=data.error||'Try again.';
    return;
   }
   if(data.token)token=data.token;
   if(op==='score')queued=null;
   room=data;notice.textContent='';render();
  }catch{
   if(ticket===generation)notice.textContent=room?'Reconnecting to the room…':'Cannot reach the host. Try again.';
  }finally{
   clearTimeout(timeout);if(ticket===generation)busy=false;
  }
 }
 function leave(){
  if(room)fetch('/duel',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({op:'leave',code:room.code,token}),keepalive:true}).catch(()=>{});
  reset()
 }
 function act(op){
  if(!started||overlay.hidden)return;
  notice.textContent='';
  if(op==='leave'){leave();return}
  if(op==='prev'||op==='nextGolfer'){golfer=(golfer+(op==='prev'?6:1))%7;render();return}
  if(/^kit[0-2]$/.test(op)){kit=Number(op[3]);render();return}
  if(op==='join'&&!/^\d{6}$/.test(code)){notice.textContent='Enter a six-digit room code.';return}
  if(op==='create'||op==='join'){if(!busy)request(op,{id:golfer,kit,code});return}
  if(op==='ready'){request(op,{ready:!me().ready,id:golfer,kit});return}
  if(op==='start'||op==='next'||op==='restart')request(op);
 }
 panel.addEventListener('click',e=>{const button=e.target.closest('button');if(button)act(button.dataset.op)});
 panel.addEventListener('input',e=>{if(e.target.dataset.op==='code'){code=e.target.value=e.target.value.replace(/\D/g,'').slice(0,6)}});
 function move(direction){
  const items=controls(),idx=items.indexOf(document.activeElement);
  if(!items.length)return;
  focusItem(items[idx<0?0:(idx+direction+items.length)%items.length])
 }
 window.addEventListener('keydown',e=>{
  if(overlay.hidden||!started)return;
  e.stopImmediatePropagation();
  if(e.target.dataset?.op==='code'){
   if(e.code==='Enter'){e.preventDefault();act('join');return}
   if(e.code==='ArrowLeft'||e.code==='ArrowRight')return;
  }
  if(e.code.startsWith('Arrow')){e.preventDefault();move(['ArrowLeft','ArrowUp'].includes(e.code)?-1:1)}
 },true);
 window.addEventListener('golf:ready',()=>{started=true;home()},{once:true});
 window.addEventListener('golf:leave',leave);
 window.addEventListener('golf:score',e=>{
  if(!room||queued||room.code!==roundCode||room.phase!=='play'||me().card.length>=room.round)return;
  const n=e.detail?.yards;
  queued={yards:Number.isFinite(n)&&n>=0&&n<=400?n:null,match:room.match,round:room.round};
  render();request('score',queued)
 });
 setInterval(()=>{if(room&&!busy){if(queued)request('score',queued);else request('poll')}},700);
 // A gamepad can enter the numeric code without an on-screen keyboard.
 function controlsFrame(){
  if(!overlay.hidden&&started){
   let pad;try{pad=Array.from(navigator.getGamepads?.()||[]).find(p=>p?.connected)}catch{}
   if(pad){
    const b=pad.buttons.map(x=>x.pressed),input=panel.querySelector('input');
    b[12]||=pad.axes[1]<-.62;b[13]||=pad.axes[1]>.62;b[14]||=pad.axes[0]<-.62;b[15]||=pad.axes[0]>.62;
    const hit=i=>b[i]&&!previous[i];
    if(input&&document.activeElement===input){
     if(code.length!==6)input.value=code=code.padEnd(6,'0');
     let i=Math.min(5,input.selectionStart??0);
     if(hit(12)||hit(13))input.value=code=code.slice(0,i)+(Number(code[i])+(hit(12)?1:9))%10+code.slice(i+1);
     if(hit(14)||hit(15))i=(i+(hit(14)?5:1))%6;
     if(hit(0))act('join');else if(hit(1))move(1);else input.setSelectionRange(i,i+1);
    }else{
     if(hit(12)||hit(14))move(-1);
     if(hit(13)||hit(15))move(1);
     if(hit(0)){if(panel.contains(document.activeElement))document.activeElement.click();else move(1)}
    }
    previous=b;
   }else previous=[];
  }else previous=[];
  requestAnimationFrame(controlsFrame)
 }
 requestAnimationFrame(controlsFrame);
})();
