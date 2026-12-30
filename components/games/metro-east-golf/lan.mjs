// Optional Pin Duel host. This file is never imported by either static game build.
import {createServer} from 'node:http';
import {networkInterfaces} from 'node:os';
import {randomBytes,randomInt} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {isIPv4} from 'node:net';

const local=ip=>isIPv4(ip)&&/^(?:127\.|10\.|192\.168\.|172\.(?:1[6-9]|2\d|3[01])\.)/.test(ip);
const eligible=()=>Object.values(networkInterfaces()).flat().filter(i=>!i.internal&&local(i.address)).map(i=>i.address);
const integer=(n,lo,hi)=>Number.isInteger(n)&&n>=lo&&n<=hi;
const fail=(status,message)=>{throw Object.assign(new Error(message),{status})};
const load=file=>readFileSync(new URL(file,import.meta.url),'utf8');
const wind=()=>[randomInt(2,8)*(randomInt(2)?1:-1),randomInt(-4,5)];

export function pinHost({now=Date.now}={}){
 const folder='./preview/games/metro-east-golf/';
 const html=load(folder+'index.html'),entry='<script src="play.js"></script>';
 if(!html.includes(entry))throw new Error('Build the current golf game first with npm run build');
 const assets=new Map([
  ['/', ['text/html',html.replace(entry,'<script src="/lan-ui.js"></script>'+entry)]],
  ['/lan-ui.js',['text/javascript',load('./lan-ui.js')]],
  ['/play.js',['text/javascript',load(folder+'play.js')]],
  ['/style.css',['text/css',load(folder+'style.css')]]
 ]);
 const rooms=new Map();
 function standings(room){
  const points=new Map(room.players.map(p=>[p,0]));
  for(let i=0;i<room.round;i++){
   if(room.players.some(p=>p.card.length<=i))break;
   const best=Math.min(...room.players.map(p=>p.card[i]??Infinity));
   for(const p of room.players)if(p.card[i]===best)points.set(p,points.get(p)+1);
  }
  return room.players.map(p=>({seat:p.seat,id:p.id,kit:p.kit,ready:p.ready,active:p.active,card:p.card,points:points.get(p)}));
 }
 function state(r,p){
  return {code:r.code,seat:p.seat,host:r.host,match:r.match,round:r.round,wind:r.wind,
   phase:r.phase,players:standings(r)};
 }
 function lobby(r){
  r.phase='lobby';r.round=0;r.match++;r.wind=null;
  r.players=r.players.filter(p=>p.active);
  for(const p of r.players){p.card=[];p.ready=false}
 }
 function finish(r){
  if(r.phase==='play'&&r.players.every(p=>p.card.length===r.round))
   r.phase=r.round===3?'final':'results';
 }
 function remove(r,p){
  p.active=false;p.token=null;
  if(p.card.length<r.round)p.card.push(null);
  const alive=r.players.filter(p=>p.active);
  if(!alive.length){rooms.delete(r.code);return}
  if(r.host===p.seat)r.host=alive[0].seat;
  if(r.phase==='lobby')r.players=alive;
  else if(alive.length<2&&r.phase!=='final')lobby(r);
  else finish(r);
 }
 function expire(){
  for(const r of rooms.values())for(const p of r.players.slice())
   if(p.active&&now()-p.seen>90000)remove(r,p);
 }
 function next(r){
  r.round++;r.phase='play';r.wind=wind();
  for(const p of r.players)if(!p.active)p.card.push(null);
 }
 function command(b){
  if(!b||typeof b!=='object'||Array.isArray(b))fail(400,'Invalid request.');
  expire();
  const {op,id,kit}=b;
  const checkKit=()=>{if(!integer(id,0,6)||!integer(kit,0,2))fail(400,'Choose a golfer and uniform.')};
  if(op==='create'||op==='join')checkKit();
  let code=b.code;
  if(op==='create'){
   if(rooms.size>=16)fail(429,'Too many active rooms. Try again later.');
   do{code=String(randomInt(100000,1000000))}while(rooms.has(code));
   rooms.set(code,{code,phase:'lobby',players:[],host:1,round:0,match:1,wind:null});
  }
  const r=rooms.get(code);
  if(!r)fail(404,'Room not found. Check the six digits or create another room.');
  if(op==='create'||op==='join'){
   if(r.phase!=='lobby')fail(409,'This room is playing. Join after the match.');
   if(r.players.length>=4)fail(409,'This room has four golfers.');
   const seat=[1,2,3,4].find(n=>!r.players.some(p=>p.seat===n));
   const p={seat,token:randomBytes(24).toString('hex'),id,kit,seen:now(),active:true,card:[],ready:false};
   r.players.push(p);
   return {...state(r,p),token:p.token};
  }
  const p=r.players.find(x=>x.active&&x.token===b.token);
  if(!p)fail(403,'This seat is no longer active. Rejoin the room.');
  p.seen=now();
  if(op==='poll')return state(r,p);
  if(op==='leave'){remove(r,p);return {left:true}}
  if(b.match!==r.match||b.round!==r.round)fail(409,'The match has moved on.');
  if(op==='ready'){
   if(r.phase!=='lobby'||typeof b.ready!=='boolean')fail(409,'Cannot change readiness now.');
   checkKit();p.id=id;p.kit=kit;p.ready=b.ready;
  }else if(op==='score'){
   const inches=b.yards===null?null:Math.round(b.yards*36);
   if(b.yards!==null&&(!Number.isFinite(b.yards)||b.yards<0||b.yards>400))fail(400,'Invalid shot distance.');
   // Same submission can be retried after a lost response but cannot be overwritten.
   if(p.card.length===r.round&&r.round>0&&p.card[r.round-1]===inches)return state(r,p);
   if(r.phase!=='play'||p.card.length!==r.round-1)fail(409,'Shot already recorded or round closed.');
   p.card.push(inches);finish(r);
  }else if(op==='start'||op==='next'||op==='restart'){
   if(r.host!==p.seat)fail(403,'Only the room captain can do that.');
   if(op==='start'&&r.phase==='lobby'&&r.players.length>=2&&r.players.every(x=>x.ready))next(r);
   else if(op==='next'&&r.phase==='results')next(r);
   else if(op==='restart'&&r.phase==='final')lobby(r);
   else fail(409,'Wait for the other golfers.');
  }else fail(400,'Unknown action.');
  return state(r,p);
 }
 const server=createServer(async(req,res)=>{
  const send=(status,obj)=>{
   res.writeHead(status,{'Content-Type':'application/json; charset=utf-8'});res.end(JSON.stringify(obj))
  };
  const remote=req.socket.remoteAddress,here=req.socket.localAddress,port=req.socket.localPort;
  const host=req.headers.host,origin=req.headers.origin;
  res.setHeader('Cache-Control','no-store');
  res.setHeader('Referrer-Policy','no-referrer');
  res.setHeader('X-Content-Type-Options','nosniff');
  res.setHeader('Content-Security-Policy',"default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; font-src data:; img-src data: blob:; media-src blob: data:; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'");
  if(!local(remote)||!local(here)||!(host===here+':'+port||(here==='127.0.0.1'&&host==='localhost:'+port)))return send(403,{error:'Local addresses only.'});
  if(req.method==='GET'&&assets.has(req.url)){
   const [type,body]=assets.get(req.url);res.writeHead(200,{'Content-Type':type+'; charset=utf-8'});res.end(body);return;
  }
  if(req.method!=='POST'||req.url!=='/duel')return send(404,{error:'Unavailable.'});
  if(origin!=='http://'+host||!/^application\/json(?:;|$)/i.test(req.headers['content-type']||''))return send(403,{error:'Use this host’s game page.'});
  try{
   const size=Number(req.headers['content-length']);
   if(!integer(size,1,1024))fail(413,'Message too large.');
   let data='';
   req.setEncoding('utf8');
   for await(const chunk of req){data+=chunk;if(data.length>1024)fail(413,'Message too large.')}
   let body;try{body=JSON.parse(data)}catch{fail(400,'Invalid data.')}
   send(200,command(body));
  }catch(e){send(e.status||400,{error:e.status?e.message:'Bad request.'})}
 });
 const timer=setInterval(expire,15000);timer.unref();
 server.on('close',()=>clearInterval(timer));
 server.requestTimeout=6000;server.headersTimeout=5000;server.maxConnections=128;
 return server;
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const args=process.argv.slice(2);
 if(args.length>2||(args.length&&args[0]!=='--lan'))throw new Error('Use node lan.mjs or node lan.mjs --lan [private IPv4]');
 let addr='127.0.0.1';
 if(args[0]==='--lan'){
  const available=eligible();
  addr=args[1]||available[0];
  if(!addr||!available.includes(addr))throw new Error('Choose a private IPv4 on this computer’s Wi-Fi or Ethernet.');
 }
 const server=pinHost();
 server.on('error',e=>{console.error('Unable to start the Pin Duel host.',e.code);process.exitCode=1});
 server.listen(39875,addr,()=>console.log('Pin Duel • Open http://'+addr+':39875/ on each device. Press Control-C to stop.'));
}
