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
  const p=await b.newPage({viewport:{width:w,height:h},hasTouch:touch,deviceScaleFactor:Number(process.env.ICE_TEST_SCALE||1)});
  p.on('pageerror',e=>errors.push(e.message));
  p.on('console',msg=>{if(/GL_INVALID|shader error/i.test(msg.text()))errors.push(msg.text())});
  p.on('request',r=>{if(!['http:','https:'].includes(new URL(r.url()).protocol))return;
    const path=new URL(r.url()).pathname;
    if(new URL(r.url()).origin!==new URL(url).origin||/^\/(?:board|lounge|api|admin|employee|truckcheck)\b/.test(path))errors.push(r.url());
  });
  // Single-process CI shares a CPU with the WebGL software renderer.
  p.setDefaultTimeout(process.env.ICE_SINGLE?60000:12000);await p.goto(url);await p.evaluate(()=>document.fonts.ready);
  await phase(p,'menu');
  // The header alone isn't enough. Check the skater's chest separately,
  // including its alignment with the cropped artwork on smaller screens.
  await checkPoster(p);
  return p;
}
async function checkPoster(p){
  const crest=await p.locator('.poster img').evaluate(async el=>{
    await el.decode();
    const r=el.getBoundingClientRect(),art=el.parentNode.getBoundingClientRect();
    const x=r.left+r.width/2,y=r.top+r.height/2;
    return [new URL(el.currentSrc).pathname,el.naturalWidth,el.naturalHeight,
      Math.round(1000*(x-art.left)/art.width),Math.round(1000*(y-art.top)/art.height),
      r.left>0&&r.right<innerWidth&&r.top>0&&r.bottom<innerHeight];
  });
  assert.equal(crest[0],'/assets/logos/millstadt-ems.png');
  assert(crest[1]>0&&crest[1]===crest[2],'A square, decoded agency crest is required');
  assert(Math.abs(crest[3]-703.5)<1&&Math.abs(crest[4]-512)<1&&crest[5],'Menu skater crest fit');
}
const tap=(p,cmd)=>p.locator(cmd==='pause'?'#pause':'[data-do="'+cmd+'"]').click();
const phase=(p,name)=>p.waitForSelector('body[data-screen="'+name+'"]',{state:'attached'});
const snap=async(p,name)=>{
  if(process.env.ICE_SHOTS)await p.screenshot({path:process.env.ICE_SHOTS+'/'+name+'.png'});
};
// Check the actual setup SVGs and decoded local crest images on every cut.
async function checkJerseys(page){
  const teams=await page.evaluate(()=>window.CODE3_TEAMS);
  const team=page.locator('.team').first();
  for(const [index,t] of teams.entries()){
    await page.selectOption('#team0',String(index));
    const dyes=new Set();
    for(const k of [0,1,2]){
      await page.locator('[data-do="kit0-'+k+'"]').dispatchEvent('click');
      const crest=team.locator('figure');
      assert.equal(await crest.getAttribute('data-logo'),t.id);
      if(t.crest){
        const img=crest.locator('img');
        await img.waitFor({state:'visible'});
        const logo=await img.evaluate(el=>[new URL(el.currentSrc).pathname,el.complete&&el.naturalWidth>0&&el.naturalHeight>0]);
        assert.deepEqual(logo,['/assets/logos/'+t.id+'.png',true]);
      }else assert.equal(await crest.textContent(),t.abbr);
      const dye=await team.evaluate(el=>{
        const color=el.style.getPropertyValue('--accent').trim();
        const fabric=[...el.querySelectorAll('.sweater svg path')].some(path=>path.getAttribute('fill')===color);
        return fabric&&color;
      });
      assert(dye,'Missing jersey fabric for '+t.id+' kit '+k);
      dyes.add(dye);
    }
    assert.equal(dyes.size,3,'Jersey options need three distinct body colors for '+t.id);
  }
  // Force a known-good asset to fail. The initials should remain in place.
  const route='**/assets/logos/millstadt-ems.png';
  await page.route(route,r=>r.fulfill({status:404,body:''}));
  const failed=page.waitForResponse(r=>r.url().endsWith('/millstadt-ems.png')&&r.status()===404);
  await page.selectOption('#team0','0');
  await (await failed).finished();
  assert.equal(await team.locator('figure').textContent(),teams[0].abbr);
  assert.equal(await team.locator('figure img').count(),0);
  await page.unroute(route);
  await tap(page,'kit0-0');await team.locator('figure img').waitFor();
  console.log('PASS',teams.length*3,'jerseys,',teams.filter(t=>t.crest).length,'local crests and missing-file fallback');
}

async function watchEvents(page){
  await page.evaluate(()=>{
    const event=document.querySelector('#event');
    window.iceOverlay={seen:[],blocked:[]};
    const observer=new MutationObserver(()=>{
      if(!event.textContent||!event.offsetHeight)return;
      const {top,bottom}=event.getBoundingClientRect();
      window.iceOverlay.seen.push(event.className);
      if(top<innerHeight*.65&&bottom>innerHeight*.35)window.iceOverlay.blocked.push(event.className);
    });
    observer.observe(event,{childList:true});
  });
}
async function checkCenter(page){
  const {seen,blocked}=await page.evaluate(()=>window.iceOverlay);
  assert(seen.includes('drop'),'A real faceoff must be shown before checking placement');
  assert.deepEqual(blocked,[],'Match event covers the middle of the rink');
}

// Drive exactly one sampled frame of a controller, then one neutral frame.
// These tests use the game's ordinary polling loop, including menu debouncing.
async function pressPad(page,button,player=0){
  return page.evaluate(async ([button,index])=>{
    const b=window.pads[index].buttons[button];
    b.pressed=true;b.value=1;
    await new Promise(requestAnimationFrame);
    // Read the transient HUD on the press frame. A software-rendered
    // neutral frame can take longer than the 1.15 s camera notification.
    const notice=document.querySelector('#roomTag').textContent;
    b.pressed=false;b.value=0;
    await new Promise(requestAnimationFrame);
    return notice;
  },[button,player]);
}

async function controllerMatch(page){
  await page.reload();await phase(page,'menu');
  await watchEvents(page);
  await page.evaluate(()=>{
    window.pads=Array.from({length:4},(_,index)=>({index,id:'Stick '+index,connected:true,
      mapping:index===2?'':'standard',axes:[0,0,0,0],buttons:Array.from({length:16},()=>({value:0,pressed:false}))}));
    Object.defineProperty(navigator,'getGamepads',{value:()=>window.pads});
  });
  const pad=(button,index)=>pressPad(page,button,index);
  const pressed=async id=>assert.equal(await page.locator('[data-do="'+id+'"]').getAttribute('aria-pressed'),'true',id);
  await pad(0);await phase(page,'setup');
  await pad(15);await pad(15); // Change the home team twice.
  assert.equal(await page.inputValue('#team0'),'2');
  await pad(13);await pad(14);await pressed('kit0-2');
  await pad(13);await pad(15);await pad(15);
  assert.equal(await page.inputValue('#team1'),'3');
  await pad(13);await pad(15);await pressed('kit1-2');
  await pad(13);await pad(14);await pressed('seats-3');
  assert.equal(await page.locator('[data-do="level-0"]').count(),0);
  const expected=await page.evaluate(()=>[2,3].map(i=>window.CODE3_TEAMS[i].abbr));
  await pad(9);await phase(page,'play');
  assert.deepEqual(await page.locator('#score span').allTextContents(),expected);
  assert.match(await pad(8),/Wide camera/);
  await pad(9,1);await phase(page,'pause');
  assert.match(await page.locator('[data-do="camera"]').textContent(),/Wide/);
  await pad(12);await pad(12);await pad(12); // Resume, Sound, then Back.
  await pad(13);await pad(0);
  await page.waitForSelector('#mixer[open]');
  await pad(14);assert.equal(await page.inputValue('[data-track="crowd"]'),'75');
  await pad(13);await pad(15);assert.equal(await page.inputValue('[data-track="music"]'),'45');
  await pad(1);await page.waitForSelector('#mixer',{state:'hidden'});
  await phase(page,'pause');
  await pad(9,1);await phase(page,'play');
  assert.match(await pad(8),/Action camera/);
  await page.waitForSelector('#event.play',{state:'attached'});
  await page.evaluate(()=>{for(const pad of window.pads){pad.axes[0]=.85;pad.buttons[4].pressed=true}});
  await page.waitForFunction(()=>document.querySelectorAll('#power b').length===4&&
    [...document.querySelectorAll('#power b')].every(b=>parseFloat(b.style.width)<99));
  await page.evaluate(()=>{window.pads[1].connected=false});
  await page.waitForFunction(()=>document.querySelectorAll('#power b').length===3);
  assert.deepEqual((await page.locator('#power div').allTextContents()).map(s=>s.trim()),['P1','P3','P4']);
  await page.evaluate(()=>{
    for(const pad of window.pads)pad.buttons[4].pressed=false;
    const second=window.pads[1];second.index=6;second.connected=true;second.buttons[7].value=.9;
  });
  await page.waitForFunction(()=>document.querySelectorAll('#power div').length===4);
  await page.waitForFunction(()=>{
    const width=[...document.querySelectorAll('#power b')].map(b=>parseFloat(b.style.width));
    return width[1]<Math.min(width[0],width[2],width[3])-.5;
  });
  await checkCenter(page);await snap(page,'pads');
  console.log('PASS controller-only setup, four seats, generic stick, View camera, P2 Start pause/resume and hot reconnect');
}

try{
  const p=await open(process.env.ICE_WEB||address,1360,800);
  assert.equal(await p.evaluate(()=>window.CODE3_TEAMS.length),33);
  if(process.env.ICE_WEB){
    assert.equal(await p.evaluate(()=>!!window.iceRoom),false);
    await tap(p,'lan');await p.waitForSelector('a[download]');await tap(p,'back');
  }
  for(const [width,height] of [[390,844],[2560,720],[1360,800]]){
    await p.setViewportSize({width,height});await checkPoster(p);
    await tap(p,'audio');
    assert.deepEqual(await p.locator('#mixer input').evaluateAll(nodes=>nodes.map(n=>n.value)),['80','40','100','80']);
    assert((await p.locator('#mixer .credit').textContent()).length>0);
    await p.keyboard.press('ArrowRight');assert.equal(await p.inputValue('[data-track="crowd"]'),'85');
    await p.keyboard.press('ArrowLeft');await p.locator('[data-mute]').click();
    assert.equal(await p.locator('[data-mute]').textContent(),'Unmute');
    await p.locator('[data-mute]').click();await p.keyboard.press('Escape');
    await p.waitForSelector('#mixer',{state:'hidden'});await phase(p,'menu');
  }
  await snap(p,'title');await tap(p,'help');await tap(p,'back');
  await tap(p,'cup');await phase(p,'cup');
  assert.equal(await p.locator('.ladder li').count(),3);
  await tap(p,'swap-1');await tap(p,'swap-0');
  assert.equal(await p.locator('.ladder .name strong').textContent(),'Millstadt EMS');
  await tap(p,'level-1');await tap(p,'level-0');
  await tap(p,'audio');
  for(let i=0;i<4;i++)await p.keyboard.press('ArrowDown');
  assert(await p.locator('[data-sample]').evaluate(e=>document.activeElement===e));
  await p.keyboard.press('Enter');await p.locator('[data-mute]').click();
  assert(await p.locator('[data-sample]').isDisabled());
  await p.locator('[data-mute]').click();await p.locator('[data-sample]').click();
  await p.locator('[data-done]').click();await tap(p,'back');
  console.log('PASS Cup selection and sound sample with mouse, keyboard, mute and Done');
  await p.keyboard.press('Enter');await phase(p,'setup');
  const level=p.locator('.difficulty [aria-pressed=true]');
  assert.equal(await level.textContent(),'Rookie');
  await tap(p,'level-1');assert.equal(await level.textContent(),'Pro');
  await p.keyboard.press('ArrowLeft');assert.equal(await level.textContent(),'Rookie');
  await tap(p,'start');await phase(p,'play');
  assert(await p.locator('body.family').count());
  await tap(p,'pause');await tap(p,'quit');
  await tap(p,'setup');await tap(p,'level-1');await tap(p,'start');await phase(p,'play');
  assert.equal(await p.locator('body.family').count(),0);
  await tap(p,'pause');await tap(p,'quit');await tap(p,'setup');
  assert.equal(await level.textContent(),'Pro');
  await tap(p,'level-0');
  console.log('PASS solo Rookie default and Pro selection, keyboard toggle and restart');
  await checkJerseys(p);await watchEvents(p);
  await p.locator('#team1').selectOption('32');await tap(p,'kit1-2');await tap(p,'seats-1');
  await p.waitForSelector('figure img');
  await snap(p,'matchup');await tap(p,'start');await phase(p,'play');
  assert.equal(await p.locator('body.family').count(),0);
  await p.waitForFunction(()=>document.querySelector('#score').textContent.includes('2:59'));
  await p.keyboard.down('d');await p.keyboard.down('z');await p.keyboard.down('ArrowLeft');
  await p.keyboard.press('Space');await p.waitForTimeout(500);
  assert.equal(await p.locator('#power div').count(),2);
  assert.match(await p.locator('#score').innerText(),/MED/);
  await checkCenter(p);await snap(p,'live');await p.keyboard.press('Escape');await phase(p,'pause');
  await tap(p,'resume');await phase(p,'play');await tap(p,'pause');await tap(p,'quit');
  console.log('PASS two keyboard seats, MedStar alternate, live WebGL, return');
  await controllerMatch(p);await browsers.pop().close();
  const host=await open(address,990,620),guest=await open(address,844,390,true);
  await watchEvents(guest);await tap(host,'lan');await tap(host,'create');await phase(host,'setup');
  assert.equal(await host.locator('[data-do="level-0"]').count(),0);
  const code=(await host.locator('.seats p').textContent()).split(' ')[1];
  await tap(guest,'lan');await guest.locator('#code').fill(code);await tap(guest,'join');
  await host.waitForFunction(()=>document.querySelector('.seats p').textContent.includes('2 of 4'));
  await tap(host,'start');await phase(guest,'play');await snap(guest,'phone');
  await guest.waitForFunction(()=>document.querySelector('#score').textContent.includes('2:59'));
  const turbo=await guest.locator('[data-key=boost]').boundingBox();
  await guest.mouse.move(turbo.x+6+turbo.width*.5,turbo.y+turbo.height*.5);await guest.mouse.down();
  await host.waitForFunction(()=>parseInt(document.querySelectorAll('#power b')[1].style.width)<97);
  await guest.mouse.up();await checkCenter(guest);await snap(guest,'phone-match');
  await tap(host,'pause');await phase(guest,'hold');await tap(host,'resume');await phase(guest,'play');
  await browsers.pop().close();await host.waitForFunction(()=>document.querySelectorAll('#power div').length===1);
  console.log('PASS independent LAN browsers, join code, guest turbo, pause sync, disconnect');
  assert.deepEqual(errors,[]);
}finally{
  await Promise.allSettled(browsers.map(b=>b.close()));server.close();
}
