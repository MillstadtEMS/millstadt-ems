import {tables, modes, advance, total, target} from './match.js';

const style = `
:host { position:fixed;inset:0;z-index:2147483646;pointer-events:none;color:#fff7df;
  font:800 18px/1.18 Barlow,'Arial Narrow',system-ui,sans-serif;text-align:left;letter-spacing:normal }
* {box-sizing:border-box}
[hidden] { display:none!important }
section {position:absolute;inset:0;background:#030913bd;display:grid;align-items:center;justify-items:center;
  padding:max(10px,env(safe-area-inset-top)) 10px max(10px,env(safe-area-inset-bottom));
  touch-action:pan-y;pointer-events:auto;overflow:auto;overscroll-behavior:contain}
article {background:#08121c;width:min(100%,396px);border:1px solid #486071;
  border-top:4px solid #ffdb49;padding:clamp(15px,3vh,24px);min-width:0}
header {color:#ffdb49;letter-spacing:.12em;text-transform:uppercase;font-size:14px}
h2 {font:inherit;font-size:clamp(27px,5vh,37px);line-height:1.06;text-transform:uppercase;
  margin:6px 0 14px;overflow-wrap:anywhere}
p {font:500 15px/1.42 system-ui,sans-serif;margin:10px 0;color:#cee0e9}
button,textarea,input {display:block;width:100%;min-height:45px;border-radius:4px;
  border:1px solid #5c768a;background:#192d3a;color:#fff7df;font:inherit;letter-spacing:.01em;
  margin:9px 0 0;padding:9px;cursor:pointer;touch-action:manipulation}
button.primary {background:#ffdb49;color:#08121c;border-color:#ffdb49}
button:hover {border-color:#fff7df}
button:focus-visible,button.pad,textarea:focus,input:focus {outline:3px solid white;outline-offset:2px}
button.back {background:transparent;border:0;color:#c4d3dd;font-size:17px}
div.options {display:grid;grid-template-columns:1fr 1fr;gap:6px}
.options button {margin:0}
.options button[aria-pressed=true] {background:#ffdb49;color:#08121c;border-color:#ffdb49}
textarea,input {font:500 16px/1.2 system-ui,sans-serif;background:#111e27;
  user-select:text;-webkit-user-select:text;cursor:text;resize:none}
input {letter-spacing:.14em;font:800 28px/1.1 Barlow,system-ui,sans-serif;text-align:center}
code {font:inherit;display:block;font-variant-numeric:tabular-nums;letter-spacing:.13em;text-align:center;
  font-size:clamp(34px,7vh,56px);color:#ffdb49;user-select:all;-webkit-user-select:all}
.line {display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid #324456;padding:8px 0}
.line.me,em {color:#ffdb49;font-style:normal}
big {display:block;text-align:center;font:inherit;font-size:clamp(68px,14vh,120px);color:#ffdb49}
aside {position:absolute;right:max(3px,env(safe-area-inset-right));top:11vh;display:grid;
  padding:3px 6px;color:#fff7df;font-size:clamp(12px,2vh,17px);font-variant-numeric:tabular-nums;
  background:#08121cdd;border-right:2px solid #ffdb49;text-align:right;gap:1px;pointer-events:none}
aside span {display:flex;justify-content:space-between;gap:10px}
aside b {color:#ffdb49}
.notice {color:#ffc788;font:600 14px/1.3 system-ui,sans-serif}
`;
const button=(id,title,cls='')=>'<button type="button" data-id="'+id+'" class="'+cls+'">'+title+'</button>';
const fmt=n=>n.toLocaleString('en-US');
function summary(game,me) {
  const {cards,mode,count,pairs,byes,finished}=game;
  let bracket='';
  if (mode==='cup') {
    bracket='<p>'+pairs.map(([a,b])=>'P'+(a+1)+' vs P'+(b+1)).join(' &nbsp; · &nbsp; ')+
      (byes.length?' &nbsp; · &nbsp; P'+(byes[0]+1)+' advances':'')+'</p>';
  }
  if (mode==='crew') bracket='<p>Crew &nbsp; <em>'+fmt(total(cards))+' / '+fmt(target(count))+'</em></p>';
  return bracket+cards.map((c,id)=>{
    const tag=c.done ? (byes.includes(id)?'Bye':(c.seq?'Final':'Out')) : 'Ball '+c.ball;
    return '<div class="line'+(id===me?' me':'')+'"><span>P'+(id+1)+(id===me?' · You':'')+
      '</span><span>'+(!finished || !c.seq?tag:'')+'</span><span>'+fmt(c.score)+'</span></div>';
  }).join('');
}

function outcome(g) {
  if (g.mode==='crew') return total(g.cards)>=target(g.count)?'Crew goal reached':'Crew goal missed';
  if (g.mode==='cup') {
    const next=advance(g);
    if (next.winner!==undefined) return 'P'+(next.winner+1)+' wins the cup';
    return g.pairs.some(([a,b])=>g.cards[a].score===g.cards[b].score)?'Tiebreak round':'Final pairing';
  }
  const highest=Math.max(...g.cards.map(c=>c.score));
  const top=g.cards.flatMap((c,id)=>c.score===highest?['P'+(id+1)]:[]);
  return top.join(' + ')+(top.length===1?' wins':' tie');
}

export function makePanel(act) {
  const el=document.createElement('div');
  el.setAttribute('data-pinball-network','');
  const root=el.attachShadow({mode:'open'});
  root.innerHTML='<style>'+style+'</style><aside hidden></aside><section hidden role="dialog" aria-modal="true" aria-labelledby="net-title"><article></article></section>';
  const select=sel=>root.querySelector(sel);
  const panel=select('section'), body=select('article'), strip=select('aside');
  document.body.append(el);
  let cache='',scoreCache='',padButtons=null;
  const field=()=>select('[data-input]');
  const click=id=>act(id,field()?.value.trim()||'');
  panel.addEventListener('click',event=>{
    const id=event.target.closest('button')?.dataset.id;
    if (!id) return;
    if (id==='copy') {
      const area=select('[readonly]');
      area.focus();area.select();area.setSelectionRange(0,area.value.length);
      if (navigator.clipboard?.writeText) {
        navigator.clipboard.writeText(area.value).then(()=>{event.target.textContent='Copied';},()=>{
          event.target.textContent='Select and copy above';
        });
      }
    } else click(id);
  });
  function move(dir) {
    const buttons=[...root.querySelectorAll('button,[data-input]')];
    if (!buttons.length) return;
    const old=buttons.indexOf(root.activeElement);
    const next=buttons[old===-1?0:(old+dir+buttons.length)%buttons.length];
    buttons.forEach(b=>b.classList.toggle('pad',b===next));
    next.focus();
  }
  function keys(e) {
    if (panel.hidden) return;
    e.stopImmediatePropagation();
    if (e.type==='keyup') return;
    if (e.key==='Escape') {e.preventDefault();click('leave');}
    else if (e.key==='ArrowDown'||e.key==='ArrowUp') {
      e.preventDefault();move(e.key==='ArrowDown'?1:-1);
    } else if(e.key==='Enter' && field() && root.activeElement===field()) {
      e.preventDefault();select('button.primary')?.click();
    } else if(e.key==='Tab') {
      e.preventDefault();move(e.shiftKey?-1:1);
    }
  }
  function controller() {
    if (panel.hidden || document.hidden) {padButtons=null;return;}
    let p;
    try {p=Array.from(navigator.getGamepads?.()||[]).find(Boolean);} catch {return;}
    if (!p) return;
    const pressed=i=>!!p.buttons[i]?.pressed;
    const values=[pressed(0),pressed(1),pressed(12)||pressed(14)||p.axes[1]<-.6,pressed(13)||pressed(15)||p.axes[1]>.6];
    const prior=padButtons;
    padButtons=values;
    if (!prior) return;
    if (values[1]&&!prior[1]) click('leave');
    else if (values[0]&&!prior[0]) {
      if(root.activeElement?.tagName==='BUTTON') root.activeElement.click();
      else if(root.activeElement===field()) select('button.primary')?.click();
      else move(1);
    } else if (values[2]&&!prior[2]) move(-1);
    else if (values[3]&&!prior[3]) move(1);
  }
  function clear() {
    panel.hidden=strip.hidden=true;
    cache=scoreCache='';body.textContent='';strip.textContent='';
    window.removeEventListener('keydown',keys,true);window.removeEventListener('keyup',keys,true);
  }
  function render(s) {
    const {game:g,me,view,table,mode,invite,notice,online,clock}=s;
    const host=me===0, back=button('leave',g?'Leave match':'Back','back');
    if (view==='closed') return clear();
    if (view==='play') {
      panel.hidden=true;strip.hidden=false;cache='';
      const scores=g.cards.map((c,i)=>i===me?'':'<span><b>P'+(i+1)+'</b> '+fmt(c.score)+'</span>').join('')+
        (g.mode==='crew'?'<span>Crew '+fmt(total(g.cards))+'</span>':'');
      if (scores!==scoreCache) {strip.innerHTML=scores;scoreCache=scores;}
      return;
    }
    window.addEventListener('keydown',keys,true);window.addEventListener('keyup',keys,true);
    strip.hidden=true;panel.hidden=false;
    let title='Wi-Fi play', html='', eyebrow=tables[table]+' / Local multiplayer';
    const action=(id,title)=>button(id,title,'primary');
    const input=(hint,numeric=false)=>numeric?'<input aria-label="Room code" inputmode="numeric" maxlength="6" autocomplete="off" data-input placeholder="000000">':
      '<textarea rows="2" maxlength="12288" spellcheck="false" autocomplete="off" autocapitalize="off" data-input aria-label="'+hint+'" placeholder="'+hint+'"></textarea>';
    const share='<textarea aria-label="Pairing text" readonly rows="2" spellcheck="false"></textarea>'+button('copy','Copy pairing text');
    switch(view) {
      case 'choose':
        html='<p>Connect two to four devices to the same Wi-Fi. Allow local network access if asked.</p>'+
          action('host','Host game')+button('join','Join game');break;
      case 'mode':
        title='Choose a match';
        html='<div class="options">'+Object.entries(modes).map(([id,[name]])=>
          '<button data-id="'+id+'" aria-pressed="'+(id===mode)+'">'+name+'</button>').join('')+
          '</div><p>'+modes[mode][1]+'</p>'+action('invite','Invite a player');break;
      case 'busy':
        title='Connecting…';html='<p>Keep both devices on the same Wi-Fi.</p>';break;
      case 'offer':
        title=g?'Reconnect player':'Invite player '+(online.length+1);
        html=invite.length===6?'<code>'+invite+'</code><p>On the next device, select Join game and enter this single-use code within two minutes.</p>'+button('manual','Use a full invite instead'):
          '<p>Share this invite privately. Paste their reply below within two minutes.</p>'+share+
          input('Paste reply')+action('accept','Connect');
        if (!g&&online.length>1) html+=button('cancel','Stop adding players');break;
      case 'join': case 'paste':
        title=g?'Reconnect':'Join game';
        html=view==='join'?'<p>Enter the six digits on the host device.</p>'+input('',true)+action('connect','Connect')+
          button('paste','Use a full invite'):
          '<p>Paste the full invite from the host device.</p>'+input('Paste invite')+action('connect','Create a reply');break;
      case 'answer':
        title='Share your reply';html='<p>Send this privately to the host to finish connecting.</p>'+share;break;
      case 'lobby':
        title=modes[mode][0];
        html='<p>'+online.map(n=>'P'+(n+1)+(n===me?' (You)':'')).join(' &nbsp; · &nbsp; ')+'</p>'+
          (host?(online.length>1?action('start','Start match'):'')+(online.length<4?button('invite','Invite another player'):''):
            '<p>Waiting for the host to start…</p>');break;
      case 'count':
        title=modes[g.mode][0];html='<big>'+clock+'</big>'+summary(g,me);break;
      case 'watch':
        title=g.finished?outcome(g):g.turn>=0?'P'+(g.turn+1)+' is up':'Live scores';
        html=summary(g,me);
        if (g.finished) {
          const next=advance(g);
          const label=next?.pairs?'Continue cup':'Rematch';
          html+=g.votes.includes(me)?'<p>Ready &nbsp; '+g.votes.length+' / '+g.count+'</p>':
            action('vote',label+' · '+g.votes.length+' / '+g.count+' ready');
        }
        break;
      case 'hold':
        title='Connection paused';
        html='<p>Keep each game open and return to the same Wi-Fi. Scores are saved for this round.</p>'+
          (s.retry?action(host?'invite':'join',host?'Send reconnect invite':'Rejoin host'):'');break;
      case 'ended':
        title='Match ended';html='<p>A player has left the room.</p>';break;
      case 'unsupported':
        title='Wi-Fi unavailable';html='<p>Use a browser with WebRTC on each device, or share a screen with pass-and-play.</p>';break;
    }
    const contents='<header>'+eyebrow+'</header><h2 id="net-title">'+title+'</h2>'+html+
      '<p class="notice" role="status"></p>'+back;
    if (cache!==contents) {
      const previous=root.activeElement?.dataset.id;
      body.innerHTML=contents;
      if (select('[readonly]')) select('[readonly]').value=invite;
      cache=contents;
      if (previous) [...root.querySelectorAll('button')].find(b=>b.dataset.id===previous)?.focus({preventScroll:true});
      panel.scrollTop=0;
    }
    const status=select('.notice');
    status.hidden=!notice;
    if (status.textContent!==notice) status.textContent=notice;
  }
  return {render,controller,clear};
}
