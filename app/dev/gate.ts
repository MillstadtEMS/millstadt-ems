// Deliberately outside the public game, its service worker and the site shell.
export const flightGate = String.raw`<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#0F223D">
<link rel="manifest" href="/district-39-dev.webmanifest">
<link rel="icon" type="image/png" sizes="192x192" href="/district-39-icons/dev-192.png">
<link rel="apple-touch-icon" sizes="180x180" href="/district-39-icons/dev-180.png">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="D39 DEV">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<title>Free flight · District 39: Emergency Response</title>
<style>
 *{box-sizing:border-box}
 :root{color-scheme:dark;--lime:#F59E0B;--deep:#0F223D;--faint:#bad1d8}
 body{margin:0;min-height:100dvh;display:flex;flex-direction:column;justify-content:space-between;font:16px/1.5 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;background:#082332;color:white;isolation:isolate}
 body::before{content:"";position:fixed;z-index:-2;inset:0;background:linear-gradient(90deg,#061d29fc 0%,rgba(7,32,44,.96) 25%,rgba(7,32,44,.78) 45%,rgba(7,32,44,.04) 86%),linear-gradient(0deg,#051c2999,transparent 45%),url(/games/street-shift/cover.webp) 55% center/cover no-repeat}
 header,footer,main{width:100%;padding-inline:clamp(26px,7vw,148px)}
 header,footer{display:flex;align-items:center;justify-content:space-between;gap:20px}
 header{padding-top:max(30px,env(safe-area-inset-top));font-weight:800;font-size:23px;letter-spacing:-.45px}
 svg{width:21px;height:21px;vertical-align:middle}
 .brand{display:flex;align-items:center;gap:12px}
 .brand svg{height:39px;width:39px;padding:5px;border-radius:12px;background:var(--lime)}
 .rail,small{font:700 11px/1.5 ui-monospace,monospace;letter-spacing:2.2px;text-transform:uppercase}
 .rail{display:flex;align-items:center;gap:12px;color:var(--lime)}
 .rail:before{content:"";width:32px;height:2px;background:currentColor}
 h1{margin:13px 0 17px;font-size:clamp(58px,6.5vw,100px);font-weight:800;line-height:.99;letter-spacing:-.038em}
 p{color:#d3e2e6;font-size:clamp(16px,1.42vw,21px);margin:0;max-width:400px;line-height:1.5}
 main{padding-block:clamp(28px,7vh,95px)}
 form{width:min(100%,366px);margin-top:32px}
 label{display:block;font-size:14px;font-weight:650;margin-bottom:8px}
 input,button{width:100%;height:56px;border-radius:12px;font:inherit}
 input{padding:0 16px;background:#061c28b8;border:1px solid #b4d2dc88;letter-spacing:11px;font-size:24px;color:white}
 input::placeholder{color:#89a4ad;letter-spacing:1px;font-size:15px}
 input:focus{outline:2px solid var(--lime);outline-offset:2px}
 button{display:flex;justify-content:space-between;align-items:center;margin-top:14px;cursor:pointer;font-size:17px;font-weight:760;color:#082332;background:var(--lime);border:0;padding-inline:19px}
 button:hover{background:#ecff99}button:disabled{opacity:.7;cursor:progress}
 [role=status]{font-size:14px;margin-top:9px;min-height:21px;color:#ffd9ac}
 footer{font-size:13px;padding-bottom:max(26px,env(safe-area-inset-bottom));color:var(--faint)}
 footer small{color:#fff;text-shadow:0 1px 5px #081f2b;letter-spacing:1.5px}
 a{color:#e1f1f4;font-weight:600;text-decoration:none}a:hover{text-decoration:underline}
 @media(max-width:720px){body:before{background:linear-gradient(0deg,#062230 9%,#062230f2 42%,#062230ba 74%,#071e2b4a),url(/games/street-shift/cover.webp) center top/auto 76% no-repeat}header{font-size:20px}footer small{display:none}main{padding-top:16vh}header,footer{padding-block:20px}form{margin-top:23px}}
 @media(max-height:530px){main{padding-block:14px}header,footer{padding-block:9px}.rail,main p{display:none}h1{font-size:42px;margin:0 0 10px}form{margin-top:10px}input,button{height:42px}}
</style>
</head>
<body>
<header><span class="brand"><svg viewBox="0 0 32 32" aria-hidden="true"><path fill="#0F223D" d="M16 1 30 30 16 23 2 30Z"/><path fill="#F59E0B" d="M16 10v11l-8 4Z"/></svg>District 39</span></header>
<main>
<div class="rail">Millstadt · DEV __BUILD__</div>
<h1>Free flight</h1>
<p>Fly anywhere in Millstadt. Choose Scene list after unlocking to watch replays and explore the public game. Jump to and Play still open the flight tools.</p>
<form method="post" action="/dev" autocomplete="off">
 <label for="access">Flight passcode</label>
 <input type="password" inputmode="numeric" pattern="[0-9]{6}" maxlength="6" id="access" autocomplete="off" placeholder="Enter 6 digits" required aria-describedby="feedback">
 <button>Start flying <svg viewBox="0 0 24 24" aria-hidden="true" stroke="currentColor" fill="none" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12h17m-7-7 7 7-7 7"/></svg></button>
 <div id="feedback" role="status"></div>
 <noscript>Enable JavaScript to use free flight.</noscript>
</form>
<a href="/dev/properties">Property directory and parcel map →</a>
</main>
<footer><a href="/games/street-shift">← Back to the game</a><small>Flight &nbsp; / &nbsp; District 39</small></footer>
<script>
(()=>{
 const form=document.querySelector('form'),field=document.querySelector('input'),button=document.querySelector('button'),feedback=document.querySelector('#feedback');
 form.addEventListener('submit',async event=>{
  event.preventDefault();
  if(button.disabled)return;
  feedback.textContent='Checking access…';
  button.disabled=true;
  const body=JSON.stringify({code:field.value});field.value='';field.disabled=true;
  try{
    const reply=await fetch('/dev',{method:'POST',headers:{'Content-Type':'application/json'},body,cache:'no-store',credentials:'same-origin',redirect:'error'});
    if(!reply.ok){
      feedback.textContent=reply.status===401?'Incorrect passcode. Try again.':reply.status===429?'Too many attempts. Try again in a few minutes.':'Flight access is unavailable. Try again later.';
      return;
    }
    const auth=await reply.json();
    const raw=Uint8Array.from(atob(auth.material),s=>s.charCodeAt(0));
    delete auth.material;
    const key=await crypto.subtle.importKey('raw',raw,'AES-GCM',false,['decrypt']);
    raw.fill(0);
    async function load(name){
      const expected=auth.exercises?.[name]||auth[name];
      const url=auth.base+'/'+name+'.bin?v='+expected;
      const res=await fetch(url,{credentials:'omit',redirect:'error',referrerPolicy:'no-referrer',cache:'no-store'});
      if(!res.ok)throw Error();
      const data=new Uint8Array(await res.arrayBuffer());
      const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',data)),b=>b.toString(16).padStart(2,'0')).join('');
      if(digest!==expected)throw Error();
      const aad=new TextEncoder().encode('Street Shift /dev '+auth.id+' '+name);
      const gzip=await crypto.subtle.decrypt({name:'AES-GCM',iv:data.subarray(0,12),additionalData:aad},key,data.subarray(12));
      return new Response(new Blob([gzip]).stream().pipeThrough(new DecompressionStream('gzip'))).text();
    }
    feedback.textContent='Loading Millstadt…';
    const source=await load('flight');
    let pending=false,cachedGame;
    globalThis.streetShiftDev={
      id:auth.id+(auth.backup?' · Backup':''),
      exercises:!!auth.exercises,
      async play(hash,resume){
        if(pending)throw Error();
        pending=true;
        try{
          const exercise=auth.exercises&&Object.hasOwn(auth.exercises,hash);
          const content=exercise?await load(hash):(cachedGame??=await load('game'));
          if(hash&&!/^[a-z0-9-]+$/i.test(hash))throw Error();
          const stage=document.createElement('div');
          stage.id='dev-stage';
          stage.style.cssText='position:fixed;inset:0;z-index:10000;background:#0F223D;display:flex;flex-direction:column;padding-top:env(safe-area-inset-top)';
          const bar=document.createElement('div');
          bar.style.cssText='display:flex;justify-content:space-between;align-items:center;padding:0 max(8px,env(safe-area-inset-right)) 0 max(8px,env(safe-area-inset-left));min-height:38px;gap:4px';
          const back=document.createElement('button'),lock=document.createElement('button'),label=document.createElement('small');
          back.textContent='← Back to flight';back.style.color='#F59E0B';
          lock.textContent='Lock';lock.setAttribute('aria-label','Lock DEV');
          label.textContent='DEV '+auth.id;
          bar.append(back,label,lock);
          const frame=document.createElement('iframe');
          frame.title='District 39: Emergency Response · DEV';frame.allow='fullscreen; gamepad';
          frame.style.cssText='border:0;width:100%;flex:1;min-height:0;background:#0F223D';
          // Preserve the launch choice without a blob: frame or a policy exception.
          frame.srcdoc=hash&&!exercise?content.replace('<head>',()=>'<head><script>location.hash="'+hash+'";<\/script>'):content;
          frame.onload=()=>{
            if(!exercise && frame.contentDocument?.getElementById('sheet')){
              const actors=frame.contentDocument.createElement('script');
              actors.type='module';
              actors.src='/games/district39-responders/entry.mjs';
              frame.contentDocument.head.append(actors);
            }
            frame.focus();
          };
          const cleanup=()=>stage.remove();
          lock.onclick=()=>location.replace('/dev');
          back.onclick=()=>{
            removeEventListener('pagehide',cleanup);
            cleanup();document.querySelector('#overlay').inert=false;pending=false;resume();
          };
          addEventListener('pagehide',cleanup,{once:true});
          document.querySelector('#overlay').inert=true;stage.append(bar,frame);document.body.append(stage);
        }catch(error){pending=false;throw error}
      }
    };
    const script=document.createElement('script');
    script.textContent=source;document.body.append(script);script.remove();
    if(!document.getElementById('sky'))throw Error();
    // Keep the scene list independent of the flight loop and the signed viewer.
    import('/games/district39-rescue/watch-directory.mjs')
      .then(({installDirectory})=>installDirectory({build:auth.id}))
      .catch(()=>console.warn('Scene list unavailable. Reload DEV to retry.'));
    async function check(){
      if(document.hidden||document.getElementById('dev-update'))return;
      try{
        const status=await fetch('/dev?build=1',{cache:'no-store',redirect:'error'});
        const next=await status.json();
        if(next.backup||next.flight===auth.flight)return;
        const button=document.createElement('button');
        button.id='dev-update';button.textContent='New DEV build · Reload';
        button.className='glass';button.style.cssText='left:50%;top:30%;transform:translateX(-50%);color:#F59E0B;padding:8px 16px';
        button.onclick=()=>location.replace('/dev');document.body.append(button);
      }catch{}
    }
    const timer=setInterval(check,90000);
    addEventListener('pagehide',()=>clearInterval(timer),{once:true});
  }catch{
    feedback.textContent='Could not open free flight. Check your connection and use a current browser.';
  }finally{
    if(form.isConnected){field.disabled=false;button.disabled=false;field.focus()}
  }
 });
})();
</script>
</body></html>`;
