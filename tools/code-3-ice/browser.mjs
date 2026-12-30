// Run after npm ci in this directory and ../code-3-ice-lan. Install Playwright
// Chromium, or point ICE_BROWSER at an existing Chrome headless executable.
import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';
import {createHost} from '../code-3-ice-lan/server.mjs';
const server=createHost();
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const errors=[],address='http://127.0.0.1:'+server.address().port+'/';
const opts={executablePath:process.env.ICE_BROWSER,args:['--enable-unsafe-swiftshader',...(process.env.ICE_SINGLE?['--single-process','--in-process-gpu','--no-zygote']:[])]};
const browsers=[];
async function open(url,w=1100,h=640,touch=false){
  const b=await chromium.launch(opts);browsers.push(b);
  const p=await b.newPage({viewport:{width:w,height:h},hasTouch:touch});
  p.on('pageerror',e=>errors.push(e.message));
  p.on('console',msg=>{if(/GL_INVALID|shader error/i.test(msg.text()))errors.push(msg.text())});
  p.on('request',r=>{if(!['http:','https:'].includes(new URL(r.url()).protocol))return;
    const path=new URL(r.url()).pathname;
    if(new URL(r.url()).origin!==new URL(url).origin||/^\/(?:board|lounge|api|admin|employee|truckcheck)\b/.test(path))errors.push(r.url());
  });
  p.setDefaultTimeout(12000);await p.goto(url);await p.evaluate(()=>document.fonts.ready);
  await phase(p,'menu');return p;
}
const tap=(p,cmd)=>p.locator(cmd==='pause'?'#pause':'[data-do="'+cmd+'"]').click();
const phase=(p,name)=>p.waitForSelector('body[data-screen="'+name+'"]',{state:'attached'});
const snap=async(p,name)=>{
  if(process.env.ICE_SHOTS)await p.screenshot({path:process.env.ICE_SHOTS+'/'+name+'.png'});
};
try{
  const p=await open(process.env.ICE_WEB||address,1360,800);
  assert.equal(await p.evaluate(()=>window.CODE3_TEAMS.length),33);
  if(process.env.ICE_WEB){
    assert.equal(await p.evaluate(()=>!!window.iceRoom),false);
    await tap(p,'lan');await p.waitForSelector('a[download]');await tap(p,'back');
  }
  await snap(p,'title');await tap(p,'help');await tap(p,'back');
  await tap(p,'setup');await p.locator('#team1').selectOption('32');await tap(p,'kit1-2');await tap(p,'seats-1');
  await p.waitForSelector('figure img');
  await snap(p,'matchup');await tap(p,'start');await phase(p,'play');
  await p.waitForFunction(()=>document.querySelector('#score').textContent.includes('2:59'));
  await p.keyboard.down('d');await p.keyboard.down('z');await p.keyboard.down('ArrowLeft');
  await p.keyboard.press('Space');await p.waitForTimeout(500);
  assert.equal(await p.locator('#power div').count(),2);
  assert.match(await p.locator('#score').innerText(),/MED/);
  await snap(p,'live');await p.keyboard.press('Escape');await phase(p,'pause');
  await tap(p,'resume');await phase(p,'play');await tap(p,'pause');await tap(p,'quit');
  console.log('PASS two keyboard seats, MedStar alternate, live WebGL, return');
  await p.evaluate(()=>{
    window.pads=Array.from({length:4},(_,index)=>({index,connected:true,mapping:index===2?'':'standard',axes:[0,0],buttons:Array.from({length:16},()=>({value:0,pressed:false}))}));
    Object.defineProperty(navigator,'getGamepads',{value:()=>window.pads});
  });
  await tap(p,'setup');await tap(p,'seats-3');await tap(p,'start');await phase(p,'play');
  await p.waitForFunction(()=>document.querySelector('#score').textContent.includes('2:59'));
  await p.evaluate(()=>{for(const pad of window.pads){pad.axes[0]=.85;pad.buttons[4].pressed=true}});
  await p.waitForFunction(()=>[...document.querySelectorAll('#power b')].length===4&&[...document.querySelectorAll('#power b')].every(b=>parseInt(b.style.width)<99));
  await p.evaluate(()=>{window.pads.pop()});
  await p.waitForFunction(()=>document.querySelectorAll('#power b').length===3);
  await snap(p,'pads');await browsers.pop().close();
  console.log('PASS four simulated controllers including unmapped stick, CPU takeover');
  const host=await open(address,990,620),guest=await open(address,844,390,true);
  await tap(host,'lan');await tap(host,'create');await phase(host,'setup');
  const code=(await host.locator('.seats p').textContent()).split(' ')[1];
  await tap(guest,'lan');await guest.locator('#code').fill(code);await tap(guest,'join');
  await host.waitForFunction(()=>document.querySelector('.seats p').textContent.includes('2 of 4'));
  await tap(host,'start');await phase(guest,'play');await snap(guest,'phone');
  await guest.waitForFunction(()=>document.querySelector('#score').textContent.includes('2:59'));
  const turbo=await guest.locator('[data-key=boost]').boundingBox();
  await guest.mouse.move(turbo.x+6+turbo.width*.5,turbo.y+turbo.height*.5);await guest.mouse.down();
  await host.waitForFunction(()=>parseInt(document.querySelectorAll('#power b')[1].style.width)<97);
  await guest.mouse.up();await snap(guest,'phone-match');
  await tap(host,'pause');await phase(guest,'hold');await tap(host,'resume');await phase(guest,'play');
  await browsers.pop().close();await host.waitForFunction(()=>document.querySelectorAll('#power div').length===1);
  console.log('PASS independent LAN browsers, join code, guest turbo, pause sync, disconnect');
  assert.deepEqual(errors,[]);
}finally{
  await Promise.allSettled(browsers.map(b=>b.close()));server.close();
}
