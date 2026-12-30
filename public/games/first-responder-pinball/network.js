// Pair one seat at a time using the site's Rescue Roll mailbox. The mailbox
// sees no gameplay. The cabinet build substitutes an offline exchange module.
import {createLink} from './net/link.js';
import {manualOnly} from './net/exchange.js';
import {newRound,validGame,isSlot,report,vote,canPlay,advance,isMode} from './net/match.js';
import {makePanel} from './net/panel.js';

const random=()=>crypto.getRandomValues(new Uint32Array(1))[0];
const ticket=()=>Array.from(crypto.getRandomValues(new Uint8Array(16)),n=>n.toString(16).padStart(2,'0')).join('');
const idle=()=>({view:'closed',table:0,mode:'live',me:0,game:null,notice:'',invite:'',online:[0],clock:0,retry:false});
const now=()=>Math.round(performance.now());
const isBusy=state=>['offer','answer','join','paste','busy'].includes(state.view);

export function createNetwork({start,exit}) {
  const ui=makePanel(act);
  const peers=new Map(); // Stable slot -> {wire, secret, last, ready}
  let state=idle(), timer, outbound, pending, reconnectKey='', hostPaused=false;
  let pingAt=0, offset=0, minDelay=Infinity, clockSet=false, began=0;
  let scoreAt=0, outbox=[], voteSent=false, reconnectHold=false;

  function draw(view,notice='') {
    if (view) {state.view=view;state.notice=notice;}
    ui.render(state);
  }
  function cancelInvite() {
    if (!pending) return;
    const old=pending;
    pending=null;
    old.close();
    state.invite='';
  }
  function shutdown(notify=true) {
    if (state.view==='closed') return;
    clearInterval(timer);
    const channels=[...peers.values()].map(p=>p.wire).concat(outbound);
    cancelInvite();
    outbound=null;peers.clear();
    for (const channel of channels) {
      if (notify) channel?.send({t:'bye'});
      channel?.close();
    }
    state=idle();began=offset=pingAt=scoreAt=0;minDelay=Infinity;
    reconnectKey='';hostPaused=reconnectHold=clockSet=voteSent=false;outbox=[];
    ui.clear();
  }
  function leave() {
    if (state.view==='closed') return;
    shutdown();
    exit?.();
  }
  function ended() {
    // If a guest leaves a match, the host must tell the other seats too.
    shutdown(state.me===0);
    timer=setInterval(tick,60);
    draw('ended');
  }
  function open(table) {
    shutdown();
    state.table=isSlot(table,4)?table:0;
    timer=setInterval(tick,60);
    draw(window.RTCPeerConnection?'choose':'unsupported');
  }
  function stale(p) {return !p.wire || !p.ready || now()-p.last>5500;}
  function paused() {
    return state.me===0 ? [...peers.values()].some(stale) : !outbound || reconnectHold || hostPaused;
  }
  function gameFrame() {
    const g=state.game;
    if (!g||isBusy(state)) return;
    if (paused()) {
      state.retry=state.me===0?[...peers.values()].some(p=>!p.wire):!outbound;
      if (state.view!=='hold'||state.retry!==!!state.retryShown) {
        state.retryShown=state.retry;
        draw('hold');
      }
      return;
    }
    const clock=Math.ceil((g.at-now()-offset)/1000);
    if (clock>0) {
      if (state.view!=='count'||state.clock!==clock) {
        state.clock=clock;
        draw('count');
      }
      return;
    }
    if (began!==g.round) {
      began=g.round;
      // A player with a bye watches this round and enters in the final.
      if (!g.cards[state.me].done) start(g.table,g.seed);
    }
    const last=outbox[outbox.length-1];
    const pendingPass=last&&(last.done||(g.mode==='turns'&&last.ball!==g.cards[state.me].ball));
    const next=canPlay(g,state.me)&&!pendingPass?'play':'watch';
    if (next!==state.view) draw(next);
  }
  function snapshot() {
    state.online=[0,...[...peers.entries()].filter(([,p])=>p.ready).map(([id])=>id)].sort();
    const packet={t:'state',game:state.game,table:state.table,mode:state.mode,online:state.online,hold:paused()};
    for (const p of peers.values()) if(p.ready) p.wire?.send(packet);
    gameFrame();draw();
  }
  function newGame() {
    const previous=state.game;
    const next=previous&&advance(previous);
    state.game=newRound(state.table,state.mode,peers.size+1,(previous?.round||0)+1,random(),now()+3000,
      next?.pairs?next:null);
    outbox=[];voteSent=false;scoreAt=0;
    snapshot();
  }
  function voteFor(id) {
    const g=state.game;
    if (!g||!vote(g,id)) return;
    if (g.votes.length===g.count) newGame();
    else snapshot();
  }
  function hostLost(wire,id,reason) {
    if (pending===wire) {
      pending=null;
      draw(state.game?'hold':peers.size?'lobby':'mode',reason);
      return;
    }
    const p=peers.get(id);
    if (p?.wire!==wire) return;
    if (!state.game) {
      peers.delete(id);
      // Before the countdown seats may be compacted. Once a match starts,
      // seats remain stable and only the same device can return to its card.
      const last=Math.max(0,...peers.keys());
      if (last>id) {
        const moved=peers.get(last);
        peers.delete(last);
        peers.set(id,moved);
        moved.assign(id);
        moved.wire.send({t:'seat',id});
      }
      state.notice='A player left. Invite another or start with the remaining players.';
    } else {
      p.wire=null;p.ready=false;
    }
    snapshot();
  }
  function hostReceive(wire,id,msg) {
    const p=peers.get(id);
    if (!p||p.wire!==wire) return;
    p.last=now();
    if (msg.t==='bye') {
      if (state.game) ended();
      else {wire.close();hostLost(wire,id);}
      return;
    }
    if (msg.t==='ping' && Number.isFinite(msg.stamp)) {
      wire.send({t:'pong',stamp:msg.stamp,at:now()});
      return;
    }
    if (msg.t==='ready' && !p.ready) {
      p.ready=true;snapshot();
      return;
    }
    if (!p.ready || !state.game || msg.round!==state.game.round) return;
    if (msg.t==='vote') voteFor(id);
    if (msg.t==='score') {
      // A report already in transit when another player disconnects is
      // still valid. Replayed packets cannot change its result.
      if (report(state.game,id,msg,now())) snapshot();
    }
  }
  async function host(manual=false) {
    if (!state.game&&peers.size>=3) return;
    cancelInvite();
    draw('busy');
    let id=0;
    const wire=createLink({
      onMessage(msg) {
        if (pending!==wire) return hostReceive(wire,id,msg);
        if (msg.t!=='hello') return;
        if (state.game) {
          const match=[...peers].find(([,p])=>!p.wire&&p.secret===msg.key);
          if (match) id=match[0];
        } else {
          id=[1,2,3].find(n=>!peers.has(n));
        }
        if (!id) {
          wire.send({t:'invalid'});cancelInvite();
          draw(state.game?'hold':'lobby','Use the original disconnected device to resume this match.');
          return;
        }
        const secret=peers.get(id)?.secret||ticket();
        peers.set(id,{wire,secret,last:now(),ready:false,assign(next){id=next;}});
        pending=null;
        wire.send({t:'welcome',id,key:secret,table:state.table,mode:state.mode});
        draw(state.game?'hold':'lobby');
      },
      onClose:reason=>hostLost(wire,id,reason)
    });
    pending=wire;
    try {
      const code=await wire.host({manual});
      if (pending!==wire) return;
      state.invite=code;
      draw('offer');
    } catch(error) {hostLost(wire,id,error.message);}
  }

  function guestLost(wire,reason) {
    if (pending===wire) pending=null;
    else if (outbound===wire) outbound=null;
    else return;
    reconnectHold=true;state.retry=true;
    if (!state.game) {state.me=0;state.online=[0];reconnectKey='';}
    draw(state.game?'hold':manualOnly?'paste':'join',reason);
  }
  function sendPing() {
    pingAt=now();
    outbound?.send({t:'ping',stamp:pingAt});
  }
  function guestReceive(wire,msg) {
    if (pending!==wire && outbound!==wire) return;
    if (msg.t==='invalid') {
      wire.close();guestLost(wire,'The host is waiting for the original device.');return;
    }
    if (msg.t==='welcome' && pending===wire && Number.isInteger(msg.id) && isSlot(msg.id-1,3) &&
        typeof msg.key==='string' && /^[0-9a-f]{32}$/.test(msg.key) &&
        isSlot(msg.table,4)&&isMode(msg.mode)) {
      outbound=wire;pending=null;
      reconnectKey=msg.key;state.me=msg.id;state.table=msg.table;state.mode=msg.mode;
      minDelay=Infinity;clockSet=false;reconnectHold=true;hostPaused=true;
      state.last=now();
      sendPing();
      draw(state.game?'hold':'lobby');
      return;
    }
    if (outbound!==wire) return;
    if (msg.t==='bye') return ended();
    if (msg.t==='seat' && !state.game && Number.isInteger(msg.id) && isSlot(msg.id-1,3)) {
      state.me=msg.id;
      return;
    }
    if (msg.t==='pong' && Number.isSafeInteger(msg.at) && Number.isSafeInteger(msg.stamp)) {
      const delay=now()-msg.stamp;
      if (delay>=0 && delay<minDelay) {
        minDelay=delay;offset=msg.at+delay/2-now();
      }
      state.last=now();reconnectHold=false;
      if (!clockSet) {clockSet=true;wire.send({t:'ready'});}
      return;
    }
    if (msg.t!=='state' || !Array.isArray(msg.online) || msg.online.length>4 ||
        !msg.online.every(id=>isSlot(id,4)) || !isSlot(msg.table,4) ||
        !isMode(msg.mode)) return;
    const g=msg.game;
    if (g && (!validGame(g) || !isSlot(state.me,g.count) ||
        (state.game && state.game.round>g.round))) return;
    if (!g && state.game) return;
    state.last=now();hostPaused=!!msg.hold;
    state.online=msg.online;state.table=msg.table;state.mode=msg.mode;
    if (g) {
      if (g.round!==state.game?.round) {
        outbox=[];voteSent=false;scoreAt=0;
      }
      state.game=g;
      outbox=outbox.filter(msg=>msg.seq>g.cards[state.me].seq);
      if (voteSent&&g.votes.includes(state.me)) voteSent=false;
      if (!hostPaused && state.view==='hold') {
        for(const packet of outbox) wire.send(packet);
        if (voteSent) wire.send({t:'vote',round:g.round});
      }
      gameFrame();
    }
    draw();
  }
  async function join(code) {
    if ((manualOnly||!/^[1-9]\d{5}$/.test(code)) && !/^RR1-[A-Za-z\d+/]+={0,2}$/.test(code)) {
      draw(state.view,state.view==='join'?'Enter all six digits.':'Paste the complete invite.');return;
    }
    cancelInvite();
    draw('busy');
    const wire=createLink({
      onOpen(){wire.send({t:'hello',key:reconnectKey});},
      onMessage:msg=>guestReceive(wire,msg),
      onClose:reason=>guestLost(wire,reason)
    });
    pending=wire;
    try {
      const reply=await wire.join(code);
      if (pending===wire&&reply) {state.invite=reply;draw('answer');}
    } catch(error){guestLost(wire,error.message);}
  }
  async function act(id,value) {
    if (id==='leave') return leave();
    if (isMode(id)) {state.mode=id;return draw('mode');}
    switch (id) {
      case 'host':return draw('mode');
      case 'join':return draw(manualOnly?'paste':'join');
      case 'paste':return draw('paste');
      case 'manual':return host(true);
      case 'invite':return host();
      case 'cancel':cancelInvite();return draw('lobby');
      case 'connect':return join(value);
      case 'accept': {
        const wire=pending;
        if (!wire || !value.startsWith('RR2-')) return draw('offer','Paste the complete reply.');
        draw('busy');
        try {await wire.accept(value);} catch(error) {hostLost(wire,0,error.message);}
        return;
      }
      case 'start':
        if (state.me!==0 || !peers.size || paused()) return draw('lobby','Waiting for all devices to connect…');
        if ([...peers.keys()].some(n=>n>peers.size)) return draw('lobby','Invite a player to fill the open seat first.');
        newGame();break;
      case 'vote':
        if (state.me===0) voteFor(0);
        else if (state.game) {
          voteSent=true;
          outbound?.send({t:'vote',round:state.game.round});
        }
        break;
    }
  }

  function tick() {
    ui.controller();
    const stamp=now();
    if (state.me===0) {
      for (const [id,p] of peers) {
        if (p.wire && stamp-p.last>18000) {
          const old=p.wire;old.close();hostLost(old,id);
        }
      }
      if (peers.size && stamp-pingAt>=1000) {
        pingAt=stamp;snapshot();
      }
    } else if (outbound) {
      if (stamp-pingAt>=1000) sendPing();
      if (stamp-state.last>5500) reconnectHold=true;
      if (stamp-state.last>18000) {
        const old=outbound;old.close();guestLost(old,'The connection was lost.');
      }
    }
    gameFrame();
  }
  function update(score,ball,done=false) {
    const g=state.game;
    if (!g || state.view!=='play') return;
    const c=outbox[outbox.length-1]||g.cards[state.me];
    if (c.done || (c.score===score&&c.ball===ball&&!done)) return;
    const stamp=now();
    if (!done && c.ball===ball && stamp-scoreAt<100) return;
    if (!Number.isSafeInteger(score) || score<c.score || !Number.isInteger(ball) ||
        ball<c.ball || ball>Math.min(3,c.ball+1) || (done&&ball!==3)) return;
    const packet={t:'score',round:g.round,seq:c.seq+1,score,ball,done};
    if (state.me===0) {
      if (report(g,0,packet,stamp)) snapshot();
    } else {
      outbox.push(packet);
      outbound?.send(packet);
      gameFrame();
    }
    scoreAt=stamp;
  }

  window.addEventListener('district39arcadeexit',()=>shutdown());
  window.addEventListener('pagehide',()=>{if (state.view!=='closed') leave();});
  return {open,leave,update,
    get active(){return !!state.game;},
    get blocked(){return state.view!=='closed'&&state.view!=='play';},
    get visible(){return state.view!=='closed'&&state.view!=='play';}
  };
}
