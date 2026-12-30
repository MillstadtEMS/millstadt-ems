// Command-line Chromium test. Supply a self-contained offline HTML build and
// an isolated test directory. Never open an authenticated site or send scores.
const fs = require('node:fs'), os=require('node:os'), path=require('node:path');
const {spawn}=require('node:child_process');
const {pathToFileURL}=require('node:url');
const assert=require('node:assert/strict');
const htmlFile=path.resolve(process.argv[2]), dest=path.resolve(process.argv[3]);
const presses=Number(process.argv[4]||25000), threads=Number(process.argv[5]||1);
assert(Number.isSafeInteger(presses)&&presses>=100&&presses<=50000000);
assert(Number.isInteger(threads)&&threads>=1&&threads<=4);
const binary=process.env.CHROME_HEADLESS_SHELL || path.join(os.homedir(),'Library/Caches/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-mac-arm64/chrome-headless-shell');
const html=fs.readFileSync(htmlFile,'utf8');
assert(html.includes("connect-src 'none'") && html.includes('offline-training') && !/<script\s+src=/i.test(html));
fs.mkdirSync(dest,{recursive:true});
async function stress({seed,target,mode}) {
 const counts={}, errors=[];
 const start=performance.now();
 let delivered=0, asserted=0, groups=0, nextLog=250000;
 const fail=err=>errors.push(String(err.stack||err).slice(0,950));
 addEventListener('error',e=>fail(e.error||e.message));
 addEventListener('unhandledrejection',e=>fail(e.reason));
 function check(ok,label){if(!ok)throw Error(label);asserted++}
 let state=seed;
 function pick(n){state=(Math.imul(1664525,state)+1013904223)>>>0;return Math.floor((state/4294967296)*n)}
 const all=(sel,el=document)=>Array.from(el.querySelectorAll(sel));
 const label=b=>b.getAttribute('aria-label')||b.textContent.trim();
 const button=(key,el=document)=>{const b=all("button",el).find(x=>label(x)===key);
  if(!b)throw Error('Missing '+key+': '+all('button',el).map(label).join('|').slice(0,590));return b};
 const tick=()=>Promise.resolve();
 const setup=async key=>{button(key).click();await tick()};
 // HTMLElement.click() can reach an enabled button under a modal even
 // though a user's tap could not. Never count presses during a suspension.
 const interruptions={blur:0,hidden:0,resumed:0};
 addEventListener('blur',()=>interruptions.blur++);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)interruptions.hidden++});
 const pauseDialog=()=>document.querySelector('dialog[aria-label="Paused"]');
 async function ensurePlaying(){
   if(document.hidden){
     document.title='Waiting for visibility at '+delivered;
     await new Promise(resolve=>{
       function visible(){
         if(document.hidden)return;
         document.removeEventListener('visibilitychange',visible);
         resolve();
       }
       document.addEventListener('visibilitychange',visible);
     });
   }
   if(pauseDialog()){
     const bank=document.querySelector('[data-bank]').dataset.bank;
     await setup('Resume');
     check(!pauseDialog() && document.querySelector('[data-bank]').dataset.bank===bank,'resume did not restore panel');
     interruptions.resumed++;
     console.info('PRESS_RESUMED '+delivered);
   }
 }
 let expected=null;
 document.addEventListener('click',e=>{
   if(!expected)return;
   if(e.target!==expected || !e.target.isConnected || expected.disabled)throw Error('wrong, stale or disabled event target');
   delivered++;
 },true);
 function burst(b,n,key) {
   check(!document.hidden&&!pauseDialog()&&b.isConnected&&!b.disabled,'unavailable or paused '+key);
   expected=b;
   const old=delivered;
   for(let j=0;j<n;j++)b.click();
   expected=null;
   check(delivered-old===n,'lost DOM events '+key);
   counts[key]=(counts[key]||0)+n;
   groups++;
   if(delivered>=nextLog){console.info('PRESS_PROGRESS '+delivered);nextLog+=250000}
   if(errors.length)throw Error(errors[0]);
 }

 const result={seed,mode,target,interruptions};
 try {
   if(document.querySelector('[aria-label="Mute"]'))await setup('Mute');
   await setup('Free Monitor');
   await ensurePlaying();
   // Make one deliberate interruption at startup, outside the click count.
   window.dispatchEvent(new Event('blur'));
   await tick();
   check(pauseDialog(),'missing automatic pause');
   await ensurePlaying();
   const tabs=all('[aria-label="Monitor panels"] button');
   check(tabs.length===7, 'missing panels '+document.body.innerText.slice(0,240));
   const presets=[1,2,3,5,8,13,21,34,55,89,144,233,377];
   let last=5;
   const tab=(n)=>{tabs[n].click();last=n;};
   let previousMode=-1;
   while(delivered<target){
    const cycle=(mode+Math.floor(groups/101))%5;
    if(cycle!==previousMode){
     if(previousMode===4)await setup('Close');
     if(cycle===1 || cycle===4){tab(4);await tick()}
     if(cycle===2){tab(5);await tick()}
     if(cycle===3){tab(2);await tick()}
     if(cycle===4)await setup('Limits');
     previousMode=cycle;
    }
    const size=Math.min(target-delivered,presets[pick(presets.length)]);
    if(cycle===0){
     const n=(last+1+pick(6))%7;
     const b=tabs[n];
     burst(b,size,b.title);
     await tick();
     check(b.getAttribute('aria-pressed')==='true' && document.querySelector('[data-bank]').dataset.bank===b.title.split(' (')[0],'panel mismatch');
     last=n;
    }else if(cycle===1){
     const alarm=!!pick(2);
     const b=document.querySelector(alarm?'[aria-label$="alarms"]':'[data-bank="Monitor"] [aria-pressed]');
     const was=b.getAttribute('aria-pressed')==='true';
     burst(b,size,label(b));
     await tick();
     const is=b.getAttribute('aria-pressed')==='true';
     check(is===(size % 2 ? !was : was),'toggle blocked '+label(b));
     if(!alarm)check(document.querySelector('select[aria-label="Lead"]').disabled===is,'lead lock');
    }else{
     const ranges=all((cycle===4?'dialog[open] dialog[open]':'[data-bank]')+' input[type=range]');
     check(ranges.length>0,'no ranges');
     const input=ranges[pick(ranges.length)];
     const before=+input.value,low=+input.min,high=+input.max,step=+input.step;
     const dir=before<=low?1:before>=high?-1:pick(2)?1:-1;
     const key=(dir>0?'Increase ':'Decrease ')+input.getAttribute('aria-label');
     const b=button(key);
     burst(b,size,key);
     await tick();
     const value=+input.value;
     check(value>=low&&value<=high&&dir*(value-before)>0,key+' changed '+before+' to '+value+' size '+size);
     check(value===Math.max(low,Math.min(high,before+dir*size*step)),'unexpected step '+value);
     check(button('Decrease '+input.getAttribute('aria-label')).disabled===(value<=low),'lower bound');
     check(button('Increase '+input.getAttribute('aria-label')).disabled===(value>=high),'upper bound');
    }
    if(groups%201===0){
      document.title=delivered+" clicks / "+target;
      check(!/NaN|Infinity/.test(document.querySelector('main').textContent),'bad UI number');
      await new Promise(r=>{
        const relay=new MessageChannel();
        relay.port1.onmessage=()=>{relay.port1.close();relay.port2.close();r()};
        relay.port2.postMessage(0);
      });
      await ensurePlaying();
    }
   }
   if(previousMode===4)await setup('Close');
   await setup('Pause');check(document.querySelector('dialog[aria-label="Paused"]'),'pause');await setup('Resume');
   await setup('Quit');check(document.querySelector('nav [aria-current]'),'home');
 } catch(e){
   result.context={hidden:document.hidden,paused:!!pauseDialog(),bank:document.querySelector('[data-bank]')?.dataset.bank};
   fail(e);
 }
 Object.assign(result,{delivered,asserted,groups,counts,elapsed:Math.round(performance.now()-start),errors:errors.slice(0,5)});
 document.body.innerHTML='<pre id="result"></pre>';
 document.querySelector('#result').textContent=JSON.stringify(result);
 document.title=(errors.length?'FAIL ':'PASS ')+delivered;
 console.info('PRESS_DONE '+delivered+' '+errors.length);
}
// For a browser with its own launch restrictions, only create a local test
// file. Open it on a disposable loopback origin, isolated from all user data.
if(process.argv.includes('--prepare')){
 const args=JSON.stringify({seed:1083929,mode:0,target:presses});
 const code='<script>addEventListener("load",()=>setTimeout(()=>('+stress.toString()+')('+args+'),80))</script>';
 const name=path.join(dest,'press-'+presses+'.html');
 fs.writeFileSync(name,html.replace('</body>',()=>code+'</body>'));
 console.log(name);
 process.exit(0);
}
async function run(i) {
 const config={seed:0x108000+i,mode:i,target:Math.floor(presses/threads)+(i<presses%threads?1:0)};
 const profile=fs.mkdtempSync(path.join(os.tmpdir(),'lead-press-'));
 const testFile=path.join(profile,'test.html');
 const code='<script>addEventListener("load",()=>setTimeout(()=>('+stress.toString()+')('+JSON.stringify(config)+'),20));</script>';
 fs.writeFileSync(testFile,html.replace('</body>',()=>code+'</body>'));
 const size=['390,844','1280,800','844,390','320,568'][i];
 const args=['--disable-background-networking','--disable-extensions','--mute-audio','--user-data-dir='+path.join(profile,'profile'),'--window-size='+size,'--dump-dom','--virtual-time-budget=1800000','--enable-logging=stderr',pathToFileURL(testFile).href];
 const at=Date.now();
 const child=spawn(binary,args,{stdio:['ignore','pipe','pipe']});
 let output='';
 child.stdout.on('data',c=>output+=c);
 child.stderr.on('data',c=>{for (const l of c.toString().split('\n'))if(/PRESS_|Uncaught|FATAL|ERROR.*sandbox/.test(l))console.log(i,l.slice(0,320))});
 const status=await new Promise((resolve,reject)=>{child.on('error',reject);child.on('close',resolve)});
 const match=output.match(/<pre id="result">([^<]+)<\/pre>/);
 fs.rmSync(profile,{recursive:true,force:true,maxRetries:3});
 assert(match,'No result from isolated browser '+i+' status '+status+' output '+output.length);
 const result=JSON.parse(match[1].replaceAll('&lt;','<').replaceAll('&gt;','>').replaceAll('&amp;','&'));
 result.elapsedMs=Date.now()-at;
 result.viewport=size;
 fs.writeFileSync(path.join(dest,'worker-'+i+'.json'),JSON.stringify(result,null,2)+'\n');
 console.log(JSON.stringify(result));
 return result;
}
Promise.all(Array.from({length:threads},(_,i)=>run(i))).then(results=>{
 const total={clicks:0,groups:0,assertions:0,errors:0,byButton:{}};
 for(const r of results){
  total.clicks+=r.delivered;total.groups+=r.groups;total.assertions+=r.asserted;total.errors+=r.errors.length;
  for(const [k,n] of Object.entries(r.counts))total.byButton[k]=(total.byButton[k]||0)+n;
 }
 fs.writeFileSync(path.join(dest,'summary.json'),JSON.stringify(total,null,2)+'\n');
 assert.equal(total.errors,0);assert.equal(total.clicks,presses);
 assert.equal(Object.values(total.byButton).reduce((a,b)=>a+b,0),presses);
 console.log('PASS',total.clicks,total.groups,total.assertions);
}).catch(e=>{console.error(e);process.exitCode=1});
