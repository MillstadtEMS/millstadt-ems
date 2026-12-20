export const screen = String.raw`<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="referrer" content="no-referrer">
<meta name="robots" content="noindex,nofollow,noarchive">
<title>Property directory · Millstadt EMS</title>
<script>
(() => {
  'use strict';
  const endpoint = '/dev/properties';
  function consumeInvite() {
    if (!location.hash.startsWith('#activate=')) return '';
    const token = location.hash.slice(10);
    history.replaceState(null, '', location.pathname);
    return /^[a-zA-Z0-9_-]+$/.test(token) ? token : '';
  }
  let token = consumeInvite();
  window.addEventListener('DOMContentLoaded', () => {
    const $ = id => document.getElementById(id);
    const app = $('app'), menu = $('menu'), access = $('access'), list = $('list'), detail = $('detail');
    const form = $('auth'), username = $('username'), password = $('password');
    const replacement = $('replacement'), confirmNew = $('confirmNew'), search = $('search');
    const results = $('results'), photos = $('photos'), viewer = $('viewer');
    const fmt = n => n.toLocaleString('en-US');
    let signed = false, action, mode = 'addresses', searchId = 0, recordId = 0, page = 0;
    let timer, opened = '', priorScroll = 0, account = '', sessionId = 0;
    const clean = x => String(x ?? '').trim();
    const hashId = () => /^#(?:A\d{4}|P\d{11})$/i.test(location.hash) ? location.hash.slice(1).toUpperCase() : '';
    function make(parent, tag, cls, text) {
      const n = document.createElement(tag);
      if (cls) n.className = cls;
      if (text != null) n.textContent = text;
      parent.append(n);
      return n;
    }
    function button(parent, text, handler, cls = '') {
      const b = make(parent, 'button', cls, text);
      b.type = 'button';
      b.onclick = handler;
      return b;
    }
    function message(id, text) {
      $(id).textContent = text;
      $(id).hidden = !text;
    }
    async function request(data) {
      const epoch = sessionId;
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 30000);
      let response, value;
      try {
        response = await fetch(endpoint, {
          method:'POST', cache:'no-store', credentials:'same-origin', mode:'same-origin', redirect:'error',
          headers:{'Content-Type':'application/json','Accept':'application/json'},
          signal:controller.signal, body:JSON.stringify(data)
        });
        value = await response.json();
      } catch {
        throw new Error('Could not reach the directory. Check your connection and try again.');
      } finally {
        clearTimeout(timeout);
      }
      if (epoch !== sessionId) throw new Error('Session changed.');
      if (!response.ok || value.error) {
        if (response.status === 401 && signed && ['record','search'].includes(data.action)) {
          lock('Your session ended. Sign in again to continue.');
        }
        throw new Error(typeof value.error === 'string' ? value.error : 'The request could not be completed.');
      }
      return value;
    }
    function clearPrivate() {
      signed = false;
      sessionId++; searchId++; recordId++;
      clearTimeout(timer);
      opened = ''; account = ''; page = 0; priorScroll = 0;
      mode = 'addresses';
      search.value = '';
      results.replaceChildren(); detail.replaceChildren();
      viewer.close(); photos.replaceChildren();
      $('amount').textContent = ''; $('asof').textContent = '';
      $('pages').hidden = true; message('alert','');
      app.hidden = true; menu.hidden = true;
      form.reset();
    }
    function authMode(next) {
      action = next;
      const change = action === 'change', first = action === 'activate';
      form.reset(); form.hidden = false;
      $('boot').hidden = true; access.hidden = false; app.hidden = true; menu.hidden = true;
      $('authTitle').textContent = change ? 'Change password' : first ? 'Activate access' : 'Property directory';
      $('instruction').textContent = change ? 'Confirm your current password before choosing a new one.'
        : first ? 'Enter your temporary credentials and choose a private password.'
        : 'Sign in to search district addresses and parcels.';
      $('usernameField').hidden = change; username.required = !change; username.value = account;
      $('passwordLabel').textContent = first ? 'Temporary password' : change ? 'Current password' : 'Password';
      $('newFields').hidden = action === 'login';
      replacement.required = confirmNew.required = action !== 'login';
      $('authButton').textContent = change ? 'Save new password' : first ? 'Activate and sign in' : 'Sign in';
      $('authButton').disabled = false;
      $('cancel').hidden = action === 'login';
      $('cancel').textContent = change ? 'Cancel' : 'Use regular sign-in';
      message('authError','');
    }
    function lock(reason = '') {
      clearPrivate();
      authMode(token ? 'activate' : 'login');
      message('authError',reason);
    }
    function resume(notice = '') {
      signed = true;
      access.hidden = true; menu.hidden = false; app.hidden = false;
      message('alert',notice);
      reloadMode();
      if (hashId()) route();
      else { detail.hidden = true; list.hidden = false; find(0); }
    }
    async function boot() {
      $('boot').hidden = false; access.hidden = app.hidden = menu.hidden = true;
      try {
        const value = await request({action:'status'});
        $('boot').hidden = true;
        if (value.signedIn && !token) resume();
        else lock();
      } catch (e) { lock(e.message); }
    }
    form.onsubmit = async e => {
      e.preventDefault();
      if ($('authButton').disabled) return;
      if (action !== 'login' && (replacement.value.length < 14 || replacement.value !== confirmNew.value)) {
        message('authError','Use at least 14 characters and enter the same new password twice.');
        confirmNew.focus();
        return;
      }
      const args = {action, password:password.value};
      if (action !== 'change') args.username = username.value.trim();
      if (action !== 'login') args.newPassword = replacement.value;
      if (action === 'activate') args.token = token;
      $('authButton').disabled = $('cancel').disabled = true;
      message('authError','');
      const epoch = sessionId;
      try {
        const value = await request(args);
        if (action === 'activate') token = '';
        account = args.username || account;
        form.reset();
        if (value.signedIn) resume(action === 'change' ? 'Password updated.' : '');
        else lock(action === 'change' ? 'Password updated. Sign in again.' : 'Please sign in with your new password.');
      } catch (err) {
        if (epoch === sessionId) {
          message('authError',err.message);
          password.value = ''; password.focus();
        }
      } finally { $('authButton').disabled = $('cancel').disabled = false; }
    };
    $('cancel').onclick = () => {
      if (action !== 'change') { token = ''; lock(); return; }
      form.reset(); access.hidden = true; menu.hidden = app.hidden = false;
      route();
    };
    $('change').onclick = () => { authMode('change'); password.focus(); };
    $('logout').onclick = async () => {
      $('change').disabled = $('logout').disabled = true;
      clearPrivate();
      $('boot').hidden = false;
      history.replaceState(null, '', location.pathname);
      try {
        await request({action:'logout'});
        token = ''; lock();
      } catch {
        lock('Could not confirm sign-out. Check your connection and retry.');
        $('retryLogout').hidden = false;
      } finally { $('change').disabled = $('logout').disabled = false; }
    };
    $('retryLogout').onclick = () => { $('retryLogout').hidden = true; $('logout').click(); };
    function reloadMode() {
      for (const key of ['addresses','parcels']) $(key).setAttribute('aria-pressed',String(mode === key));
      $('queryLabel').textContent = mode === 'addresses' ? 'Search district addresses' : 'Search parcels';
    }
    for (const key of ['addresses','parcels']) {
      $(key).onclick = () => { mode = key; reloadMode(); find(0); };
    }
    function result(item) {
      const a = make(results,'a','row');
      a.href = '#'+item.id;
      const place = make(a,'div','place');
      make(place,'strong','',clean(item.address) || 'No street address');
      make(place,'small','pin',clean(item.pin) ? 'PIN '+item.pin : 'No parcel number');
      const person = make(a,'div','owner');
      make(person,'span','smallLabel','Owner');
      make(person,'span','',clean(item.owner) || 'Unavailable');
      const value = make(a,'div','tax');
      make(value,'span','smallLabel','Tax');
      make(value,'span','',clean(item.tax) || '—');
      const last = make(a,'div','end');
      if (item.photo) make(last,'span','badge','Photo');
      const arrow = make(last,'span','arrow','›'); arrow.setAttribute('aria-hidden','true');
      a.onclick = () => { priorScroll = window.scrollY; };
    }
    async function find(offset) {
      if (!signed) return;
      clearTimeout(timer);
      const my = ++searchId, query = search.value.trim();
      page = offset;
      $('amount').textContent = 'Searching…';
      $('asof').textContent = ''; $('pages').hidden = true;
      results.replaceChildren(); results.setAttribute('aria-busy','true');
      try {
        const data = await request({action:'search',q:query,mode,offset});
        if (my !== searchId) return;
        const total = Number(data.total), stop = Math.min(offset+data.items.length,total);
        $('amount').textContent = total ? fmt(offset+1)+'–'+fmt(stop)+' of '+fmt(total)+' '+mode : 'No matching '+mode;
        $('asof').textContent = [data.asOf && 'Records '+data.asOf,data.taxAsOf && 'Tax '+data.taxAsOf].filter(Boolean).join('  ·  ');
        if (!data.items.length) {
          const empty = make(results,'div','empty');
          make(empty,'h3','','No results found');
          make(empty,'p','muted','Try a shorter street name or check the parcel number.');
          button(empty,'Clear search',reset);
        }
        data.items.forEach(result);
        $('pages').hidden = total <= 25;
        $('next').disabled = stop >= total; $('prev').disabled = offset <= 0;
        $('pageno').textContent = 'Page '+(Math.floor(offset/25)+1)+' of '+fmt(Math.ceil(total/25));
      } catch (e) {
        if (my !== searchId) return;
        $('amount').textContent = 'Unable to load results';
        const box = make(results,'div','empty');
        make(box,'p','muted',e.message);
        button(box,'Try again',()=>find(offset));
      } finally { if (my === searchId) results.removeAttribute('aria-busy'); }
    }
    function reset() { search.value = ''; search.focus(); find(0); }
    $('reset').onclick = reset;
    $('lookup').onsubmit = e => { e.preventDefault(); find(0); };
    search.oninput = () => {
      clearTimeout(timer); searchId++;
      timer = setTimeout(()=>find(0),330);
    };
    function flip(delta) {
      find(page+delta); $('lookup').scrollIntoView({block:'start'});
    }
    $('prev').onclick = ()=>flip(-25); $('next').onclick = ()=>flip(25);
    function renderImages(parent,pics,addr) {
      const section = make(parent,'section','box shots');
      const h = make(section,'div','between');
      make(h,'h3','','Exterior photos');
      const index = make(h,'span','muted');
      const figure = make(section,'figure','');
      const zoom = button(figure,'',()=>{
        photos.replaceChildren();
        const full = make(photos,'img','');
        full.alt = img.alt; full.src = img.src;
        make(photos,'p','',caption.textContent);
        viewer.showModal();
      },'zoom');
      zoom.setAttribute('aria-label','Enlarge photo');
      const img = make(zoom,'img','');
      const caption = make(figure,'figcaption','');
      const tray = make(section,'div','strip');
      if (pics.length < 2) tray.hidden = true;
      let current = 0;
      function show(n) {
        current = (n+pics.length)%pics.length;
        const p = pics[current];
        caption.textContent = p.caption || 'Confirm the address before relying on this view.';
        index.textContent = (current+1)+' of '+pics.length;
        zoom.hidden = false;
        img.alt = p.caption || 'Exterior near '+addr;
        img.src = endpoint+'?photo='+encodeURIComponent(p.id);
      }
      img.onerror = () => { zoom.hidden = true; caption.textContent = 'Photo unavailable. Reopen the record to try again.'; };
      button(tray,'← Previous',()=>show(current-1)); button(tray,'Next →',()=>show(current+1));
      show(0);
    }
    $('dismiss').onclick = ()=>viewer.close();
    viewer.onclose = ()=>photos.replaceChildren();
    function showRecord(data,id) {
      const title = make(detail,'div','identity');
      make(title,'span','eyebrow',id[0]==='P'?'Parcel record':'District address');
      make(title,'h1','',clean(data.address)||'No street address');
      make(title,'p','pin',clean(data.pin)?'PIN '+data.pin:'No parcel number');
      const who = make(title,'p','person');
      make(who,'span','muted','Owner');
      make(who,'strong','',clean(data.owner)||'Unavailable');
      const columns = make(detail,'div','columns'), side = make(columns,'div','stack'), body = make(columns,'div','stack');
      if (data.photos?.length) renderImages(side,data.photos,data.address);
      else make(side,'p','box muted','No exterior photo is linked to this record.');
      if (data.links?.length) {
        const links = make(side,'section','box links');
        make(links,'h3','','Reference links');
        for (const [name,url] of data.links) {
          let u;
          try { u = new URL(url); } catch { continue; }
          if (u.protocol !== 'https:' || u.username || u.password) continue;
          const a = make(links,'a','',name+' ↗');
          a.href = u.href; a.rel = 'noopener noreferrer'; a.target = '_blank';
        }
        if (!links.querySelector('a')) links.remove();
      }
      for (const group of data.groups||[]) {
        if (!group.fields?.length) continue;
        const box = make(body,'section','box');
        make(box,'h3','',group.title);
        const dl = make(box,'dl','');
        for (const [k,v] of group.fields) {
          make(dl,'dt','',k); make(dl,'dd','',clean(v)||'—');
        }
      }
    }
    function back() {
      if (history.state?.directoryRecord) history.back();
      else { history.replaceState(null,'',location.pathname); route(); }
    }
    async function route() {
      if (!signed || app.hidden) return;
      const id = hashId(), my = ++recordId;
      viewer.close();
      detail.replaceChildren();
      if (!id) {
        opened = ''; detail.hidden = true; list.hidden = false;
        if (!results.children.length) find(page);
        window.scrollTo(0,priorScroll);
        return;
      }
      opened = id;
      list.hidden = true; detail.hidden = false;
      const backButton = button(detail,'← Directory',back,'back');
      window.scrollTo(0,0); backButton.focus({preventScroll:true});
      const pending = make(detail,'p','muted','Opening record…');
      try {
        const value = await request({action:'record',id});
        if (my !== recordId || !signed || opened !== id) return;
        pending.remove();
        showRecord(value,id);
      } catch (e) {
        if (my !== recordId) return;
        pending.textContent = e.message;
        button(detail,'Try again',route);
      }
    }
    results.addEventListener('click',e=>{
      const a = e.target.closest('a');
      if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      history.pushState({directoryRecord:true},'',a.hash);
      route();
    });
    window.addEventListener('popstate',()=>{
      const invite = consumeInvite();
      if (invite) { token = invite; lock(); }
      else route();
    });
    window.addEventListener('hashchange',()=>{
      const invite = consumeInvite();
      if (invite) { token = invite; lock(); }
      else if (hashId() !== opened) route();
    });
    window.addEventListener('pagehide',()=>{ clearPrivate(); access.hidden = true; });
    window.addEventListener('pageshow',e=>{ if (e.persisted) boot(); });
    boot();
  });
})();
</script>
<style>
:root{--ink:#142d37;--dull:#526773;--line:#d5e0e2;--teal:#00655e;--deep:#123e42;--paper:#f2f6f6;--mint:#e0f1e9;--gold:#f4cb84}
*{box-sizing:border-box}
[hidden]{display:none!important}
body{margin:0;background:var(--paper);color:var(--ink);font:16px/1.45 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;overflow-wrap:anywhere}
button,input{font:inherit;border-radius:8px;border:1px solid var(--line);min-height:46px;max-width:100%;color:var(--ink);background:white}
input{padding:11px 12px;width:100%;min-width:0}
input::placeholder{color:#667984}
button{cursor:pointer;font-size:15px;font-weight:600;padding:8px 15px}
button:hover{background:#e5f0ef;border-color:#6f9999}
button:disabled{opacity:.48;cursor:default}
button.primary{background:var(--teal);color:#fff;border-color:var(--teal)}
button.primary:hover{background:var(--deep)}
button:focus-visible,a:focus-visible,input:focus-visible{outline:3px solid #cf7711;outline-offset:3px}
h1,h2,h3,p,figure,dl,dd{margin:0}
h1{font-size:clamp(26px,4vw,36px);line-height:1.16;letter-spacing:-.038em}
h3{font-size:18px;letter-spacing:-.02em}
a{color:var(--teal);text-underline-offset:3px}
.muted,.pin,small,figcaption,dt{color:var(--dull);font-size:14px}
.pin,.tax,#amount,#pageno,dd{font-variant-numeric:tabular-nums}
.shell{width:min(1120px,92%);margin:auto}
header{background:var(--deep);color:#fff;border-bottom:3px solid var(--gold)}
header .shell,.between,.strip,.paging,.toolbar,.end,#menu,.brand{display:flex;align-items:center;gap:10px}
header .shell,.between,.paging,.toolbar,.strip{justify-content:space-between;flex-wrap:wrap}
header .shell{padding:13px 0}
.brand{font-size:17px;font-weight:700;letter-spacing:-.02em}
.brand svg{flex:none;width:34px;color:var(--gold)}
.brand small{display:block;font-size:11px;color:#ceebdf;letter-spacing:.14em;font-weight:600;text-transform:uppercase}
#menu{gap:8px;flex-wrap:wrap}
#menu button{font-size:13px;color:#fff;padding:5px 11px;min-height:38px;background:transparent;border-color:#7ea2a3}
#menu button:hover{background:#215257}
main{padding:22px 0}
.box,#access,#results{border:1px solid var(--line);border-radius:14px;background:white;box-shadow:0 2px 5px #061b2011;overflow:hidden}
.box{padding:17px}
#access{width:min(450px,100%);margin:clamp(16px,7vh,74px) auto;padding:clamp(21px,5vw,35px)}
#access h1{margin:9px 0 10px;font-size:31px}
.eyebrow{font-size:11px;font-weight:750;letter-spacing:.13em;text-transform:uppercase;color:var(--teal)}
#auth label{display:block;margin:17px 0 6px;font-size:14px;font-weight:620}
#auth button{width:100%;margin-top:12px}
#authButton{margin-top:23px!important}
#auth small{display:block;margin-top:5px}
#instruction{font-size:15px}
#authError,#alert{padding:12px;border-radius:6px;margin:13px 0 0;background:#fcece9;color:#8a2b23;font-size:14px}
#alert{background:var(--mint);color:var(--deep);margin:0 0 15px}
#lookup{padding:12px 0 10px;scroll-margin-top:8px}
#lookup label{font-size:14px;font-weight:600;display:block;margin:0 0 7px}
.modes{display:flex;padding:3px;border-radius:9px;background:#dce7e7}
.modes button{font-size:14px;border:0;padding:6px 15px;min-height:40px;background:transparent;color:var(--dull)}
.modes button[aria-pressed=true]{background:white;box-shadow:0 1px 4px #142d371c;color:var(--deep)}
.searchline{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:8px}
#reset{padding:3px 10px;min-height:36px;font-size:14px;background:transparent;border-color:transparent;color:var(--teal)}
.summary{padding:4px 0 13px}
.summary small{display:block}
#amount{font-size:15px}
#results:empty{display:none}
.row{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:10px 12px;padding:16px 14px;color:inherit;text-decoration:none}
.row:hover{background:#eff7f5}
.row:focus-visible{outline-offset:-3px}
.row+.row{border-top:1px solid var(--line)}
.row .place{grid-column:1;grid-row:1}
.row .end{grid-column:2;grid-row:1;justify-self:end}
.row .pin{display:block;font-size:13px;margin-top:3px}
.arrow{font-size:24px;font-weight:500;color:var(--teal);line-height:1.1}
.badge{display:inline-block;font-size:12px;background:var(--mint);color:var(--deep);border-radius:5px;padding:4px 7px;font-weight:620}
.owner,.tax{font-size:14px}
.tax{text-align:right}
.smallLabel{display:block;font-size:12px;color:var(--dull)}
.empty{padding:35px 18px;text-align:center}
.empty p{margin:7px auto 13px}
.paging{margin:18px auto;justify-content:center;font-size:14px}
.paging button{font-size:14px;padding:8px 11px}
#detail .back{margin-bottom:18px}
.identity{margin-bottom:18px}
.identity h1{margin:6px 0 8px}
.person{display:flex;gap:5px 13px;align-items:baseline;flex-wrap:wrap;margin:12px 0 0}
.columns,.stack{display:grid;gap:16px;align-items:start;min-width:0}
dl{display:grid;grid-template-columns:minmax(0,40%) minmax(0,60%);margin-top:12px}
dt,dd{padding:10px 0;border-top:1px solid #e4ebec}
dt{padding-right:10px}
dd{font-size:14px;white-space:pre-line;font-weight:510}
.links a{display:block;padding:12px 0 5px;font-size:15px}
figure{margin:12px 0}
.zoom{cursor:zoom-in;display:block;width:100%;padding:0;border:0;background:var(--ink);overflow:hidden}
.zoom img{display:block;object-fit:contain;width:100%;max-height:420px}
figcaption{margin-top:9px}
dialog{color:white;background:#10282d;width:min(1250px,97%);max-width:97%;max-height:96dvh;border:0;border-radius:12px;padding:13px}
dialog::backdrop{background:#0e232ce8}
dialog img{display:block;margin:10px auto;max-width:100%;max-height:71dvh;object-fit:contain}
dialog p{font-size:14px;margin:10px 5px}
body:has(dialog[open]){overflow:hidden}
footer{font-size:13px;color:var(--dull);border-top:1px solid var(--line);padding:17px 0 30px}
@media(min-width:700px){
  main{padding:30px 0}
  .box{padding:22px}
  #lookup{padding:24px 0 12px}
  .searchline{gap:12px}
  .searchline button{min-width:110px}
  .summary{display:flex;align-items:center;justify-content:space-between;gap:10px}
  .row{grid-template-columns:1.45fr 1fr .55fr 96px;gap:16px;padding:17px 23px}
  .row .end{grid-row:1;grid-column:4}
  .tax,.owner{font-size:15px}
  .columns{grid-template-columns:minmax(0,1fr) minmax(0,1.15fr);gap:20px}
  .stack{gap:20px}
  .paging{gap:24px}
  .brand{font-size:19px}
}
@media(max-width:430px){.toolbar{gap:17px}.modes{width:100%}.modes button{flex:1}.row .end{gap:5px}#menu{width:100%}#menu button{flex:1}}
</style>
</head>
<body>
<header><div class="shell">
  <div class="brand"><svg viewBox="0 0 36 36" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><path d="M3 17 18 4l15 13M7 15v16h22V15"/><path d="M16 15h4v5h5v4h-5v5h-4v-5h-5v-4h5z"/></svg><div>Millstadt EMS<small>Private directory</small></div></div>
  <div id="menu" hidden><button id="change">Change password</button><button id="logout">Sign out</button></div>
</div></header>
<main class="shell">
<p id="boot" role="status">Checking your session…</p>
<noscript>JavaScript is required to use this directory.</noscript>
<section id="access" hidden>
  <div class="eyebrow">Authorized access</div>
  <h1 id="authTitle">Property directory</h1>
  <p id="instruction" class="muted"></p>
  <form id="auth" method="post">
    <div id="usernameField"><label for="username">Username</label><input id="username" type="text" autocomplete="username" autocapitalize="none" spellcheck="false" required></div>
    <label for="password" id="passwordLabel">Password</label><input id="password" type="password" autocomplete="current-password" required>
    <div id="newFields" hidden>
      <label for="replacement">New password</label><input id="replacement" type="password" minlength="14" autocomplete="new-password" aria-describedby="passwordHint">
      <small id="passwordHint">Use at least 14 characters.</small>
      <label for="confirmNew">Confirm new password</label><input id="confirmNew" type="password" minlength="14" autocomplete="new-password">
    </div>
    <p id="authError" role="alert" hidden></p>
    <button type="submit" class="primary" id="authButton">Sign in</button>
    <button type="button" id="cancel" hidden>Cancel</button>
    <button type="button" id="retryLogout" hidden>Retry sign-out</button>
  </form>
</section>
<section id="app" hidden>
  <p id="alert" role="status" hidden></p>
  <div id="list">
    <div class="toolbar"><h1>Property directory</h1><div role="group" aria-label="Search by" class="modes"><button id="addresses" aria-pressed="true">Addresses</button><button id="parcels" aria-pressed="false">Parcels</button></div></div>
    <form id="lookup" method="post" role="search" autocomplete="off">
      <div class="between"><label id="queryLabel" for="search">Search district addresses</label><button type="button" id="reset">Clear</button></div>
      <div class="searchline"><input id="search" type="search" placeholder="Address, owner or PIN" autocomplete="off" spellcheck="false" enterkeyhint="search"><button class="primary" type="submit">Search</button></div>
    </form>
    <div class="summary"><strong id="amount" role="status"></strong><small id="asof"></small></div>
    <div id="results"></div>
    <nav id="pages" class="paging" aria-label="Results" hidden><button id="prev">← Previous</button><span id="pageno"></span><button id="next">Next →</button></nav>
  </div>
  <div id="detail" hidden></div>
</section>
</main>
<dialog id="viewer" aria-label="Exterior photo"><div class="between"><strong>Exterior photo</strong><button id="dismiss">Close ×</button></div><div id="photos"></div></dialog>
<footer class="shell">Private reference for authorized users. Confirm property details and photo matches independently.</footer>
</body></html>`;
