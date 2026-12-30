import test from 'node:test';
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {pinHost} from './lan.mjs';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {simulate,recommend,ideal} from './physics.js';

async function fixture(t){
 let clock=0;
 const host=pinHost({now:()=>clock});
 host.listen(0,'127.0.0.1');
 await once(host,'listening');
 t.after(async()=>{host.close();host.closeAllConnections();await once(host,'close')});
 const url='http://127.0.0.1:'+host.address().port;
 const send=(payload,origin=url)=>fetch(url+'/duel',{method:'POST',headers:{origin,'content-type':'application/json'},body:JSON.stringify(payload)});
 async function post(payload,expected=200){
  const res=await send(payload),reply=await res.json();
  assert.equal(res.status,expected,JSON.stringify(reply));return reply;
 }
 async function player(code,id,kit=0){
  const first=await post({op:code?'join':'create',code,id,kit});
  const credentials={token:first.token,code:first.code};
  return {first,act:(op,args={},status)=>post({op,...credentials,match:1,round:0,...args},status)};
 }
 return {url,send,post,player,advance:n=>{clock+=n}};
}

test('only the explicit LAN build has the room client, with same-origin local assets',async t=>{
 const {url,send,post}=await fixture(t);
 const res=await fetch(url+'/'),html=await res.text();
 assert.ok(html.includes('<script src="/lan-ui.js"></script><script src="play.js"></script>'));
 assert.match(res.headers.get('content-security-policy'),/connect-src 'self'/);
 for(const name of ['style.css','play.js','lan-ui.js'])assert.equal((await fetch(url+'/'+name)).status,200);
 for(const f of ['preview/index.html','preview/games/metro-east-golf/index.html','preview/arcade/metro-east-golf.html']){
  assert.ok(!readFileSync(new URL(f,import.meta.url),'utf8').includes('src="/lan-ui.js"'))
 }
 assert.equal((await fetch(url+'/lan.mjs')).status,404);
 assert.equal((await send({op:'create',id:0,kit:0},'http://127.0.0.1:1')).status,403);
 await post({op:'create',id:7,kit:0},400);
 await post({op:'create',id:0,kit:3},400);
 await post({op:'join',id:0,kit:0,code:'123456'},404);
 await post({op:'create',id:0,kit:0,huge:'x'.repeat(1100)},413);
});

test('four golfers complete three same-wind rounds, tied shots, misses, winners and rematch',async t=>{
 const {player,post}=await fixture(t);
 const a=await player(null,0),code=a.first.code;
 assert.match(code,/^[1-9]\d{5}$/);
 await a.act('ready',{id:0,kit:2,ready:true});
 await a.act('start',{},409);
 const all=[a,await player(code,1,1),await player(code,2,2),await player(code,6)];
 await post({op:'join',code,id:3,kit:1},409);
 await post({op:'poll',code,token:'unassigned'},403);
 await a.act('start',{},409);
 for(let i=1;i<4;i++)await all[i].act('ready',{id:all[i].first.players[i].id,kit:i%3,ready:true});
 await all[1].act('start',{},403);
 const scores=[[1,2,3,null],[4,1,1,null],[null,null,0,1]];
 for(let r=1;r<=3;r++){
  const stage=await a.act(r===1?'start':'next',{round:r-1});
  assert.equal(stage.round,r);assert.equal(stage.phase,'play');
  assert.equal(stage.players[0].kit,2);
  assert.ok(!JSON.stringify(stage).includes(a.first.token));
  await a.act('next',{round:r},409);
  await a.act('score',{round:r,yards:-1},400);
  await a.act('score',{round:r,yards:'1'},400);
  await a.act('score',{round:r-1,yards:3},409);
  for(const p of all)assert.deepEqual((await p.act('poll')).wind,stage.wind);
  const result=await Promise.all(all.map((p,i)=>p.act('score',{round:r,yards:scores[r-1][i]})));
  assert.equal(result.filter(s=>s.phase!=='play').length,1);
  await a.act('score',{round:r,yards:scores[r-1][0]});
  await a.act('score',{round:r,yards:9},409);
  assert.equal((await a.act('poll')).phase,r===3?'final':'results');
 }
 const final=await a.act('poll');
 assert.deepEqual(final.players.map(p=>p.points),[1,1,2,0]);
 assert.deepEqual(final.players[2].card,[108,36,0]);
 const again=await a.act('restart',{round:3});
 assert.equal(again.match,2);assert.equal(again.round,0);
 assert.ok(again.players.every(p=>!p.ready&&!p.card.length));
 await a.act('score',{round:3,yards:0},409);
});

test('host handoff, inactive players and an empty room are cleaned up',async t=>{
 const {player,advance,post}=await fixture(t);
 const a=await player(null,0),code=a.first.code,b=await player(code,3),c=await player(code,4);
 for(const p of [a,b,c])await p.act('ready',{id:2,kit:0,ready:true});
 await a.act('start');
 await a.act('leave');
 assert.equal((await b.act('poll')).host,2);
 await b.act('score',{round:1,yards:null});
 const tied=await c.act('score',{round:1,yards:null});
 assert.equal(tied.phase,'results');assert.deepEqual(tied.players.map(p=>p.points),[0,0,0]);
 await b.act('next',{round:1});
 advance(50000);await c.act('poll');advance(42000);
 const solo=await c.act('poll');
 assert.equal(solo.phase,'lobby');assert.equal(solo.host,3);assert.equal(solo.players.length,1);
 await c.act('leave');await post({op:'join',code,id:0,kit:0},404);
});

test('two independent room clients receive tee events and submit actual simulated golf shots',async t=>{
 const {url}=await fixture(t);
 const code=await (await fetch(url+'/lan-ui.js')).text();
 function client(){
  const listeners={},classes=new Set();
  let poll,tee;
  const panel={textContent:'',innerHTML:'',contains:()=>false,addEventListener:(name,fn)=>listeners[name]=fn};
  const el=()=>({append(){},querySelector:()=>panel,setAttribute(){},removeAttribute(){},classList:{toggle:(k,enable)=>enable?classes.add(k):classes.delete(k)}});
  const document={body:el(),head:el(),getElementById:el,createElement:el};
  const window={addEventListener:(name,fn)=>listeners[name]=fn,dispatchEvent:event=>{if(event.type==='golf:tee')tee=event.detail}};
  const pending=new Set();
  runInNewContext(code,{window,document,location:{origin:url},AbortController,CustomEvent,
   requestAnimationFrame(){},setInterval(fn){poll=fn},setTimeout,clearTimeout,
   fetch:(path,args)=>{
    assert.equal(path,'/duel');
    const promise=fetch(url+path,{...args,headers:{...args.headers,origin:url}}).then(async r=>{
     const json=await r.json();assert.ok(r.ok,JSON.stringify(json));return {ok:r.ok,json:async()=>json};
    });pending.add(promise);promise.finally(()=>pending.delete(promise));return promise;
   }
  });
  async function flush(){await Promise.all([...pending]);await new Promise(r=>setImmediate(r))}
  listeners['golf:ready']();
  return {panel,input:code=>listeners.input({target:{value:code,dataset:{op:'code'}}}),
   tap:async op=>{listeners.click({target:{closest:()=>({dataset:{op}})}});await flush()},
   poll:async()=>{poll();await flush()},tee:()=>tee,overlay:()=>classes.has('lan-overlay'),
   score:async()=>{const s={...tee,x:0,d:0,aim:0,spec:false};s.club=recommend(s);const hit=simulate(s,ideal(s),0);
    listeners['golf:score']({detail:{yards:hit.lost?null:hit.remaining}});await flush()}
  };
 }
 const a=client(),b=client();
 await a.tap('create');
 const digits=a.panel.innerHTML.match(/duelCode">(\d{6})/)[1];
 b.input(digits);await b.tap('nextGolfer');await b.tap('kit1');await b.tap('join');
 await a.tap('ready');await b.tap('ready');await a.poll();
 for(let r=1;r<=3;r++){
  await a.tap(r===1?'start':'next');await b.poll();
  assert.equal(a.overlay(),false);assert.equal(b.overlay(),false);
  assert.equal(a.tee().round,r);assert.equal(b.tee().round,r);assert.equal(b.tee().id,1);
  assert.equal(b.tee().kit,1);assert.equal(a.tee().windX,b.tee().windX);assert.equal(a.tee().windD,b.tee().windD);
  await a.score();await b.score();await a.poll();
  assert.ok(a.overlay()&&b.overlay());
 }
 assert.match(a.panel.innerHTML,/Rematch/);
 await a.tap('restart');await b.poll();
 assert.match(a.panel.innerHTML,/Start duel/);assert.match(b.panel.innerHTML,/Ready/);
});
