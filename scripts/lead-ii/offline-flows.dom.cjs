// Run with node and a path to an offline Lead II training HTML. The isolated
// DOM needs happy-dom on NODE_PATH. No network, real cookies or output devices.
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const {Window}=require('happy-dom');
const win=new Window({url:'https://lead.invalid/',settings:{disableJavaScriptFileLoading:true,disableCSSFileLoading:true,disableIframePageLoading:true}});
globalThis.window=win;
for (const key of ['document','HTMLElement','HTMLCanvasElement','HTMLDialogElement','HTMLInputElement','HTMLSelectElement','MutationObserver','Event','CustomEvent','ResizeObserver','IntersectionObserver','navigator','Node','Element','localStorage','self','location','matchMedia','HTMLButtonElement','KeyboardEvent','getComputedStyle']) {
  Object.defineProperty(globalThis,key,{value: ['getComputedStyle','matchMedia'].includes(key)?win[key].bind(win):win[key], configurable:true});
}
let raf=0;
const frames=new Map();
globalThis.requestAnimationFrame=fn=>{frames.set(++raf,fn);return raf};
globalThis.cancelAnimationFrame=id=>frames.delete(id);
const blocked=[];
globalThis.fetch=win.fetch=()=>{blocked.push('fetch');throw Error('Network disabled for test')};
win.HTMLCanvasElement.prototype.getContext=function(){
 return {canvas:this,beginPath(){},clearRect(){},stroke(){},setTransform(){},lineTo(){},moveTo(){},closePath(){},save(){},restore(){},fillRect(){},drawImage(){},fillText(){}};
};
win.HTMLCanvasElement.prototype.getBoundingClientRect=()=>({width:680,height:280});
const html=readFileSync(process.argv[2],'utf8');
assert(html.includes("connect-src 'none'")&&html.includes("offline-training"));
const source=html.match(/<script>([\s\S]*?)<\/script>/)[1];
document.body.innerHTML='<div id="root"></div>';
require('node:vm').runInThisContext(source,{filename:'lead-offline.js'});
const tick=()=>new Promise(resolve=>setImmediate(resolve));
async function until(predicate, description) {
 const stop=performance.now()+3000;
 do {
   if(predicate())return;
   await new Promise(resolve=>setTimeout(resolve,10));
 }while(performance.now()<stop);
 assert.fail(description+' | '+document.body.innerText.slice(0,300));
}
const find=(sel)=>document.querySelector(sel);
const all=(sel)=>Array.from(document.querySelectorAll(sel));
const shown=b=>!b.closest('[hidden],[style*="display: none"]');
const name=b=>b.getAttribute('aria-label')||b.textContent.trim();
const buttons=()=>all('button').filter(shown);
const byName=n=>buttons().find(b=>typeof n==='string'?name(b)===n:n.test(name(b)));
let count=0, shortcuts=0;
async function tap(key,n=1){
 const b=typeof key==='string'||key instanceof RegExp?byName(key):key;
 assert(b&&b.isConnected&&!b.disabled,'Not available '+key+'; visible '+buttons().map(name).join('|').slice(0,450));
 for(let i=0;i<n;i++){b.click();count++}
 await tick();assert(find('dialog[open]'),'app closed');
}
const panel=(n)=>find('button[aria-keyshortcuts="'+n+'"]');
const panelName=()=>find('[data-bank]')?.dataset.bank;
async function shortcut(n){
 const b=panel(n);
 const active=String(b.title).split(' (')[0];
 win.dispatchEvent(new win.KeyboardEvent('keydown',{key:String(n),cancelable:true}));
 shortcuts++;
 await until(()=>panelName()===active,'Keyboard '+n+' for '+active+' still on '+panelName());
 assert.equal(panelName(),active,'shortcut '+n);
}
async function main(){
 await tick();await tick();
 if(byName('Mute'))await tap('Mute');
 assert(find('nav [aria-current]'));
 let cases=0;
 const unique=new Set();
 for(let i=0;i<13;i++){
  await tap('Choose call');
  const list=all('main section button');
  assert.equal(list.length,13);const picked=name(list[i]);unique.add(picked);
  await tap(list[i]);
  const heading=find('main h1').textContent.trim();
  assert(picked.includes(heading),picked+' / '+heading);
  await tap('Enter scene');
  console.log('Case',picked);
  assert(find('[aria-label="Patient monitor"]'));
  const wire=buttons().find(b=>/connect|attach/i.test(name(b)));
  assert(wire,'Expected connect action '+buttons().map(name).join(' '));await tap(wire);
  await tick();
  for (let n=1;n<=6;n++)await shortcut(n);
  await tap('Care record');
  assert(find('dialog[aria-label="Care record"]'));
  const bank=panelName();
  win.dispatchEvent(new win.KeyboardEvent('keydown',{key:'2'}));
  await tick();assert.equal(panelName(),bank,'shortcut ran behind dialog');
  await tap('Close');
  await tap('Pause');assert(find('dialog[aria-label="Paused"]'));
  await tap('Resume');
  assert.equal(all('dialog[open]').length,1);
  await tap('Quit');
  assert(find('nav [aria-current]'));
  cases++;
 }
 assert.equal(unique.size,13);
 await tap('Free Monitor');
 for(let n=1;n<=7;n++)await shortcut(n);
 // DOM clicks can reach through a native modal. Confirm those events do
 // nothing during suspension and the same input works after Resume.
 await tap(panel(6));
 const rate=find('input[aria-label="Rate"]');
 await tap('Decrease Rate',100);
 assert.equal(rate.value,rate.min);
 const increase=byName('Increase Rate');
 win.dispatchEvent(new win.Event('blur'));
 await tick();
 assert(find('dialog[aria-label="Paused"]'));
 await tap(increase,377);
 assert.equal(rate.value,rate.min);
 await tap('Resume');
 assert(!find('dialog[aria-label="Paused"]'));
 assert.equal(rate.value,rate.min);
 await tap(increase,377);
 assert.equal(rate.value,rate.max);
 await tap('Decrease Rate');
 assert.equal(+rate.value,+rate.max-1);
 await tap(panel(4));await tap('More drugs');
 assert(find('dialog[aria-label="Medications"]'));
 await tap('Review treatments');assert(find('dialog[aria-label="Care record"]'));
 await tap('Close');await tap('Quit');
 await tap('Practice stations');
 const stations=all('main section button').map(name);
 assert.equal(stations.length,9);
 for(const item of stations){
   console.log('Station',item.slice(0,19));
   await tap(item);assert(find('main,section'));await tap('Quit');
   assert.equal(find('nav [aria-current]').textContent,'Practice stations');
 }
 console.log(JSON.stringify({cases,stations:stations.length,clicks:count,shortcuts,network:blocked.length}));
 assert.equal(blocked.length,0);
}
main().catch(e=>{console.error(e.message.slice(0,600));process.exitCode=1}).finally(async()=>{await win.happyDOM.abort();win.close()});
