import {SETUP,COMPATIBILITY,TROUBLE,FAQ} from "./lan-guide.mjs";
import {startMobileHostPairing,startMobileGuestPairing,sharePairing,createPairingCollector} from "./mobile-link.mjs";

const NAV=[["home","Play nearby"],["host","Host game"],["join","Join game"],["setup","Setup guide"],["compat","Compatibility"],["trouble","Troubleshooting"],["faq","FAQ"]];
const escape=v=>String(v??"").replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;").replaceAll("'","&#39;");
const detail=({title,body,steps},open=false)=>`<details ${open?"open":""}><summary>${escape(title)}</summary>${steps?`<ol>${steps.map(v=>`<li>${escape(v)}</li>`).join("")}</ol>`:`<p>${escape(body)}</p>`}</details>`;
const page=(title,intro,body)=>`<section class="lan-page"><h2 tabindex="-1">${escape(title)}</h2><p class="lan-intro">${escape(intro)}</p>${body}</section>`;
const btn=(label,action,primary=false)=>`<button type="button" data-action="${action}" ${primary?'class="lan-primary"':""}>${escape(label)}</button>`;
const card=(title,body,button)=>`<article class="lan-card lan-option"><h3>${escape(title)}</h3><p>${escape(body)}</p>${button}</article>`;
const field=(id,title,value="",readonly=false)=>`<label for="${id}">${escape(title)}</label><textarea id="${id}" ${readonly?"readonly":""} spellcheck="false" autocapitalize="off" autocomplete="off" maxlength="65536">${escape(value)}</textarea>`;
const warn=text=>`<div class="lan-callout lan-warning">${escape(text)}</div>`;

export function installLanMenu({
 menuRoot,build="unknown",getHostOptions,guestCallbacks,onHostConnected,onGuestConnected,
 onOpen=()=>{},onClose=()=>{},qrAdapter=null,styleText,document=globalThis.document,
 // Injectable transport constructors are for platform adapters and test fixtures.
 hostPairing=startMobileHostPairing,guestPairing=startMobileGuestPairing,share=sharePairing
}={}){
 if(!menuRoot||!document)throw Error("A game menu container is required");
 if(document.querySelector("#d39-lan-dialog"))throw Error("LAN menu already installed");
 let disposed=false,pending=null,version=0,location="home",busy=false,slots=[],returnFocus=null;
 const collector=createPairingCollector();
 const styles=document.createElement(styleText?"style":"link");
 if(styleText)styles.textContent=styleText;else{styles.rel="stylesheet";styles.href=new URL("./lan-menu.css",import.meta.url).href;}
 document.head.append(styles);
 const launch=document.createElement("button");launch.type="button";launch.className="d39-lan-launch";
 launch.textContent="Local Area Network (LAN)";menuRoot.append(launch);
 const dialog=document.createElement("dialog");dialog.id="d39-lan-dialog";dialog.setAttribute("aria-labelledby","d39-lan-title");
 dialog.innerHTML=`<div class="lan-shell"><header class="lan-top"><div><h1 id="d39-lan-title">Local Area Network</h1><p class="lan-sub">District 39 Emergency Response · Build <span id="lan-build"></span></p></div><button type="button" class="lan-back" data-action="close">Back to menu</button></header><div class="lan-layout"><nav class="lan-nav" aria-label="LAN menu">${NAV.map(([id,label])=>`<button type="button" data-page="${id}">${escape(label)}</button>`).join("")}</nav><main class="lan-content"></main></div><div class="lan-status" role="status" aria-live="polite"></div></div>`;
 document.body.append(dialog);
 dialog.querySelector("#lan-build").textContent=build;
 const content=dialog.querySelector(".lan-content"),status=dialog.querySelector(".lan-status");
 const $=s=>content.querySelector(s);
 function setStatus(text,error=false){status.textContent=String(text??"");status.dataset.error=String(error);}
 function resetPending(){version++;busy=false;collector.reset();if(pending){try{pending.cancel()}catch{}pending=null;}}
 function setBusy(v,message=""){busy=v;for(const b of content.querySelectorAll('button[data-action]:not([data-action="cancel"])'))b.disabled=v;if(message)setStatus(message);}
 function getSlots(){try{const value=getHostOptions?.();slots=Array.isArray(value)?value.filter(s=>s&&typeof s.label==="string"&&s.lobby&&s.crewId&&s.slot):[];}catch{slots=[];}return slots;}
 function show(name,{keep=false}={}){
  if(!NAV.some(x=>x[0]===name))return;
  if(!keep)resetPending();location=name;
  for(const b of dialog.querySelectorAll("[data-page]")){if(b.dataset.page===name)b.setAttribute("aria-current","page");else b.removeAttribute("aria-current");}
  if(name==="home"){
   content.innerHTML=page("Play together, nearby","One district. Your own device or controller. No dedicated multiplayer server.",
    `<div class="lan-options">${card("Host game","Run the shared district on this device and invite a crew member.",btn("Host game","go-host",true))}${card("Join game","Connect to a nearby host and play in their district.",btn("Join game","go-join"))}</div>
    <article class="lan-card"><h3>Before playing</h3><ul class="lan-checklist">${["Everyone has the same game build","Everyone is connected to the same private Wi-Fi","Local-network permission is enabled","Host device will stay awake and in the game"].map((t,i)=>`<li><input type="checkbox" id="lan-check-${i}"><label for="lan-check-${i}">${escape(t)}</label></li>`).join("")}</ul>${btn("Read the setup guide","go-setup")}</article>
    <div class="lan-callout">LAN is different from couch split-screen: use separate devices, share one district and work emergency calls together. Capacity depends on the host's performance.</div>`);
   setStatus("Start with two nearby devices. Add more only when the host has capacity.");
  }else if(name==="host"){
   const available=getSlots();
   content.innerHTML=page("Host a game","Choose a reserved guest seat and exchange an invitation with one nearby player at a time.",
    `<article class="lan-card">${!getHostOptions?warn("Hosting is not connected to this game's crew setup yet. The full guide remains available."):!available.length?warn("No guest seats are currently available. Configure a crew in the game or wait for host capacity."):`<label for="lan-slot">Guest crew seat</label><select id="lan-slot">${available.map((s,i)=>`<option value="${i}">${escape(s.label)}</option>`).join("")}</select>${btn("Generate invitation","host-invite",true)}`}
    ${btn("Refresh available seats","refresh")}</article>${detail(SETUP[1],true)}`);
   setStatus("The host stays in charge of the district.");
  }else if(name==="join"){
   const available=typeof onGuestConnected==="function"&&build!=="unknown";
   content.innerHTML=page("Join a nearby game","Ask your host to generate an invitation for your crew seat.",
    `<article class="lan-card">${available?"":warn("Joining is not connected to the game runtime in this build. You can still read the setup and troubleshooting guides.")}${field("lan-invite","Host invitation")}${qrAdapter?.scan?btn("Scan invitation","scan-invite"):""}<button type="button" class="lan-primary" data-action="guest-reply" ${available?"":"disabled"}>Create reply</button></article>${detail(SETUP[2],true)}`);
   setStatus("Both devices must be on the same reachable LAN and use the same build.");
  }else if(name==="setup"){
   content.innerHTML=page("Setup guide","These instructions are stored with the game and do not require an Internet connection.",SETUP.map((d,i)=>detail(d,i===0)).join(""));
   setStatus("No dedicated multiplayer server is needed.");
  }else if(name==="compat"){
   content.innerHTML=page("Compatibility","A target platform is not a promise of verified hardware support. The released game's tested device matrix takes priority.",
    `<div class="lan-matrix">${COMPATIBILITY.map(d=>`<article><div class="lan-row"><h3>${escape(d.name)}</h3><span class="lan-tag">${escape(d.status)}</span></div><p>${escape(d.detail)}</p></article>`).join("")}</div>`);
   setStatus("Use the same private Wi-Fi and the same game build.");
  }else if(name==="trouble"){
   content.innerHTML=page("Troubleshooting","Find an error or symptom below. You can use this guide offline.",
    `<label for="lan-search">Search problems</label><input id="lan-search" type="search" placeholder="e.g. timeout, iPhone, lag, hotspot" autocomplete="off"><div class="lan-page" id="lan-issues">${TROUBLE.map(d=>detail(d)).join("")}</div><p id="lan-no-results" hidden>No matching problem. Try a different word or clear the search.</p>`);
   setStatus("Start with the same Wi-Fi, matching build, and local-network permission.");
  }else{
   content.innerHTML=page("Frequently asked questions","Everything you need to know before organizing a game.",FAQ.map(d=>detail(d)).join(""));
   setStatus("Pair with people you know on trusted networks.");
  }
  content.scrollTop=0;content.querySelector("h2")?.focus({preventScroll:true});
 }
 function displayPairing(kind,raw){
  const isHost=kind==="host";
  const body=`<article class="lan-card lan-answer">${field("lan-code",isHost?"Your invitation":"Your reply",raw,true)}<div class="lan-row">${btn("Share or copy code","share",true)}${qrAdapter?.show?btn("Show QR code","qr"):""}</div><p>${isHost?"Send the invitation to your guest. Ask them to make a reply and send it back.":"Send this reply back to your host. Keep this screen open and ask your host to connect."}</p></article>
   <article class="lan-card">${isHost?field("lan-reply","Guest reply")+ (qrAdapter?.scan?btn("Scan reply","scan-reply"):"")+btn("Connect guest","host-connect",true):btn("Wait for host","guest-connect",true)}${btn("Cancel pairing","cancel")}</article>
   ${detail(SETUP[isHost?1:2])}`;
  content.innerHTML=page(isHost?"Invite your guest":"Reply to your host",isHost?"Step 2 — Exchange the invitation and reply.":"Step 2 — Share your reply and wait for the connection.",body);
  content.scrollTop=0;setStatus("Keep both devices awake. Pairing is temporary; retry with a fresh code if it expires.");
  content.querySelector("h2")?.focus({preventScroll:true});
 }
 function success(text){pending=null;busy=false;content.innerHTML=page("Connected",text,`<div class="lan-options">${btn("Return to game","close",true)}${btn("Invite another guest","go-host")}</div>`);setStatus("Connection opened. Release movement controls before driving.");content.querySelector("h2")?.focus({preventScroll:true});}
 async function prepare(kind){
  if(busy)return;
  const id=version;setBusy(true,kind==="host"?"Making an invitation…":"Creating a reply…");
  try{
   let pairing;
   if(kind==="host"){const selected=slots[Number($("#lan-slot")?.value)];if(!selected)throw Error("Choose an available guest seat.");pairing=await hostPairing(selected);}
   else{const raw=$("#lan-invite")?.value.trim();if(!raw)throw Error("Paste the complete host invitation first.");pairing=await guestPairing({raw,build});}
   if(disposed||id!==version||!dialog.open){pairing.cancel();return;}
   pending=pairing;busy=false;displayPairing(kind,pairing.raw);
  }catch(e){if(id===version&&!disposed){setBusy(false);setStatus(e?.message||"Pairing failed. Try again.",true);}}
 }
 async function connect(kind){
  if(busy||!pending)return;
  const id=version,pairing=pending,raw=$("#lan-reply")?.value.trim();
  if(kind==="host"&&!raw){setStatus("Paste the complete guest reply first.",true);return;}
  setBusy(true,"Connecting nearby devices…");
  let connection;
  try{
   if(kind==="host"){connection=await pairing.connect(raw);}
   else{connection=await pairing.connect(typeof guestCallbacks==="function"?guestCallbacks():guestCallbacks??{});}
   if(disposed||id!==version||!dialog.open){if(typeof connection==="function")connection();else connection?.close();return;}
   // Transfer ownership to the game before callbacks: a game transition can close the menu.
   pending=null;
   if(kind==="host"){await onHostConnected?.(connection);}else{await onGuestConnected(connection);}
   if(id!==version||disposed)return;
   success(kind==="host"?"Guest connected to your district. Return to play or invite another available guest.":"You have joined the host. Return to play.");
   if(kind==="guest")content.querySelector('[data-action="go-host"]')?.remove();
  }catch(e){if(typeof connection==="function")connection();else connection?.close();if(id===version&&!disposed){show(kind);setStatus((e?.message||"Connection failed.")+" Generate a fresh invitation and try again.",true);}}
 }
 function close(){if(dialog.open){resetPending();dialog.close();}}
 function open(){if(disposed||dialog.open)return;returnFocus=document.activeElement;onOpen();dialog.showModal();show("home");}
 function onDialogClose(){resetPending();onClose();returnFocus?.focus?.();}
 async function click(e){
  const b=e.target.closest("button");if(!b||b.disabled)return;
  const n=b.dataset.page,a=b.dataset.action;if(n){show(n);return;}
  if(a?.startsWith("go-")){show(a.slice(3));return;}
  if(a==="close"){close();return;}
  if(a==="cancel"||a==="refresh"){show(location);return;}
  if(a==="host-invite"||a==="guest-reply"){await prepare(a==="host-invite"?"host":"guest");return;}
  if(a==="host-connect"||a==="guest-connect"){await connect(a==="host-connect"?"host":"guest");return;}
  if(a==="share"&&pending){const v=version;try{const result=await share(pending.raw);if(v===version)setStatus(result==="shared"?"Share opened. Give the code only to your intended player.":result==="copied"?"Code copied. Paste it on the other device.":result==="cancelled"?"Sharing cancelled.":"Select and copy the code manually.");}catch{if(v===version)setStatus("Select and copy the code manually.",true);}return;}
  if(a==="qr"&&pending&&qrAdapter?.show){try{await qrAdapter.show(pending.frames);}catch(e){setStatus(e.message||"QR unavailable; use share or copy.",true);}return;}
  if((a==="scan-invite"||a==="scan-reply")&&qrAdapter?.scan){const v=version;try{const result=await qrAdapter.scan(text=>collector.read(text));if(v===version&&typeof result==="string")$(a==="scan-invite"?"#lan-invite":"#lan-reply").value=result;}catch(e){if(v===version)setStatus(e.message||"Scanner unavailable; paste the complete code.",true);}}
 }
 function filter(e){if(e.target.id!=="lan-search")return;const q=e.target.value.trim().toLowerCase();let count=0;for(const el of $("#lan-issues").querySelectorAll("details")){el.hidden=!el.textContent.toLowerCase().includes(q);if(!el.hidden){count++;if(q)el.open=true;}}$("#lan-no-results").hidden=count>0;}
 launch.addEventListener("click",open);dialog.addEventListener("click",click);dialog.addEventListener("input",filter);
 dialog.addEventListener("close",onDialogClose);dialog.addEventListener("cancel",e=>{e.preventDefault();close();});
 // Game's existing pad router should call this only on edge-triggered button
 // presses while the dialog is open. Do not also route driving actions.
 function gamepad(action){
  if(!dialog.open)return false;
  if(action==="back"){close();return true;}
  if(action==="confirm"){const el=document.activeElement;if(dialog.contains(el)&&["BUTTON","SUMMARY"].includes(el.tagName))el.click();return true;}
  if(["up","down","left","right"].includes(action)){const options=[...dialog.querySelectorAll("button,summary,input,select,textarea")].filter(el=>!el.disabled&&el.getClientRects().length&&!el.closest("[hidden]")&&(!el.closest("details:not([open])")||el.tagName==="SUMMARY"));const i=options.indexOf(document.activeElement);const step=action==="up"||action==="left"?-1:1;if(options.length)options[(i<0?(step>0?0:options.length-1):(i+step+options.length)%options.length)].focus();return true;}
  return false;
 }
 return {open,close,gamepad,get isOpen(){return dialog.open;},destroy(){if(disposed)return;close();disposed=true;resetPending();dialog.remove();launch.remove();styles.remove();}};
}
