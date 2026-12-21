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
    const scene = $('scene');
    const results = $('results'), photos = $('photos'), viewer = $('viewer');
    const fmt = n => n.toLocaleString('en-US');
    let signed = false, action, mode = 'addresses', searchId = 0, recordId = 0, page = 0;
    let timer, opened = '', priorScroll = 0, account = '', sessionId = 0;
    const clean = x => String(x ?? '').trim();
    const hashId = () => /^#(?:A\d{4}|P\d{11})$/i.test(location.hash) ? location.hash.slice(1).toUpperCase() : '';
    function gameHash() {
      const target=location.hash.slice(1);
      return /^(?:house=\d{1,12}|(?:house=\d{1,12}&)?spot=-?(?:\d+(?:\.\d*)?|\.\d+),-?(?:\d+(?:\.\d*)?|\.\d+))$/i.test(target)?target.toLowerCase():'';
    }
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
    async function request(data, cancel) {
      const epoch = sessionId;
      const controller = cancel || new AbortController();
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
        if (response.status === 401 && signed && ['record','search','map'].includes(data.action)) {
          lock('Your session ended. Sign in again to continue.');
        }
        throw new Error(typeof value.error === 'string' ? value.error : 'The request could not be completed.');
      }
      return value;
    }
    function clearPrivate() {
      signed = false;
      sessionId++; searchId++; recordId++;
      parcelMap.reset();
      clearTimeout(timer);
      opened = ''; account = ''; page = 0; priorScroll = 0;
      mode = 'addresses';
      search.value = ''; scene.value = '';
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
      if (hashId()||gameHash()) route();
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
    // All geometry stays in this authenticated page. No tile or geocoding requests.
    const parcelMap = (() => {
      const panel=$('mapPanel'), plot=$('plot'), ctx=plot.getContext('2d'), pick=$('mapPick'), wait=$('mapWait');
      const fingers=new Map(), hints=$('mapHint'), pointsOn=$('pointToggle');
      const validPin=value=>{
        const pin=clean(value).replace(/\D/g,'');
        return /^\d{11}$/.test(pin)?pin:'';
      };
      const bounds=()=>[Infinity,Infinity,-Infinity,-Infinity];
      function extend(b,x,y) {
        b[0]=Math.min(b[0],x); b[1]=Math.min(b[1],y);
        b[2]=Math.max(b[2],x); b[3]=Math.max(b[3],y);
      }
      const merge=(b,c)=>{ if(c) {extend(b,c[0],c[1]);extend(b,c[2],c[3]);} };
      const contains=(b,x,y)=>x>=b[0]&&x<=b[2]&&y>=b[1]&&y<=b[3];
      let model=null, active=false, loading=null, selected=null, serial=0, renderId=0;
      let w=0,h=0,ratio=1,cx=0,cy=0,z=0,overview=0,gesture=null;
      let matches=[], query='', pending=null, highlights=new Set();
      let marker=null,arriving='';
      function prepare(data) {
        const lots=new Map(), dots=new Map(), homes=new Map(), full=bounds();
        let origin;
        function xy(lon,lat) {
          if(lon==null || lat==null || lon==='' || lat==='' || !(Math.abs(lon)<=180 && Math.abs(lat)<=90))return;
          if(!origin)origin=[Number(lon),Number(lat),111320*Math.cos(lat*Math.PI/180)];
          return [(lon-origin[0])*origin[2],(origin[1]-lat)*111195];
        }
        for(const row of data.parcels) {
          const pin=validPin(row.pin),geo=typeof row.geo==='string'?JSON.parse(row.geo):row.geo;
          if(!pin || !geo)continue;
          const polygons=geo.type==='Polygon'?[geo.coordinates]:geo.type==='MultiPolygon'?geo.coordinates:[];
          const lot=lots.get(pin)||{pin,b:bounds(),parts:[]};
          for(const polygon of polygons) {
            const path=new Path2D(), b=bounds();
            for(const ring of polygon) {
              if(ring.length<3)continue;
              let start=true;
              for(const pair of ring) {
                const pt=xy(pair[0],pair[1]);
                if(!pt)continue;
                extend(b,...pt);
                if(start)path.moveTo(...pt);else path.lineTo(...pt);
                start=false;
              }
              if(!start)path.closePath();
            }
            if(!Number.isFinite(b[0]))continue;
            lot.parts.push(path);merge(lot.b,b);
          }
          if(lot.parts.length){lots.set(pin,lot);merge(full,lot.b);}
        }
        for(const row of data.addresses) {
          const pt=xy(row.lon,row.lat);
          if(!pt||!/^A\d{4}$/.test(row.id))continue;
          const pin=validPin(row.pin),[x,y]=pt;
          const building=clean(row.building)!=='' && Number.isSafeInteger(Number(row.building)) ? Number(row.building) : null;
          dots.set(row.id,{x,y,pin,id:row.id,address:clean(row.address),building});extend(full,x,y);
          if(pin) {
            if(!homes.has(pin))homes.set(pin,[]);
            homes.get(pin).push(row.id);
          }
        }
        if(!lots.size)throw new Error('No parcel outlines are available.');
        return {lots,dots,full,homes,xy};
      }
      function feature(id,pin) {
        const dot=model.dots.get(id);
        pin=validPin(pin)||dot?.pin||validPin(id);
        const lot=model.lots.get(pin),b=bounds();
        if(lot)merge(b,lot.b);
        if(dot)extend(b,dot.x,dot.y);
        return {id,pin,dot,lot,b:lot||dot?b:null};
      }
      function paintSoon() {
        if(!renderId&&active&&model&&signed)renderId=requestAnimationFrame(draw);
      }
      function scaleFor(b,pad) {
        return Math.min(Math.max(80,w-pad)/Math.max(1,b[2]-b[0]),Math.max(80,h-pad)/Math.max(1,b[3]-b[1]));
      }
      function limit() {
        const b=model.full;
        z=Math.max(overview*.8,Math.min(Math.max(32,overview*12),z));
        cx=Math.max(b[0]-w/(4*z),Math.min(b[2]+w/(4*z),cx));
        cy=Math.max(b[1]-h/(4*z),Math.min(b[3]+h/(4*z),cy));
      }
      function fit(b) {
        if(!b||!model)return;
        cx=(b[0]+b[2])/2;cy=(b[1]+b[3])/2;
        z=b===model.full?overview:Math.min(Math.max(overview*1.1,10),scaleFor(b,136));
        limit();paintSoon();
      }
      function resize() {
        if(!model||!active||!signed||!plot.clientWidth||!plot.clientHeight)return;
        const start=!z,whole=Math.abs(z-overview)<.00001;
        w=plot.clientWidth;h=plot.clientHeight;ratio=Math.min(devicePixelRatio||1,2);
        plot.width=Math.round(w*ratio);plot.height=Math.round(h*ratio);
        overview=scaleFor(model.full,100);
        if(start||whole)fit(model.full);
        else {limit();paintSoon();}
      }
      new ResizeObserver(resize).observe(plot);
      function scaleMark() {
        const feet=82/z*3.28084;
        const unit=feet>=2640?5280:1;
        const mag=10**Math.floor(Math.log10(feet/unit));
        const span=[5,2,1].find(n=>mag*n<=feet/unit)*mag;
        const x=13,y=h-14,len=span*unit*z/3.28084;
        ctx.fillStyle='rgba(255,255,255,.94)';ctx.fillRect(8,y-24,Math.max(len+14,68),30);
        ctx.font='600 11px system-ui';ctx.fillStyle='#123e42';
        ctx.fillText(fmt(span)+(unit===1?' ft':' mi'),x,y-8);
        ctx.lineWidth=1.5;ctx.strokeStyle='#123e42';ctx.beginPath();
        ctx.moveTo(x,y-4);ctx.lineTo(x,y);ctx.lineTo(x+len,y);ctx.lineTo(x+len,y-4);ctx.stroke();
      }
      function draw() {
        renderId=0;
        if(!active||!signed||!model||!z||!w||!h||list.hidden)return;
        const left=cx-w/(2*z),top=cy-h/(2*z),right=left+w/z,bottom=top+h/z;
        ctx.save();ctx.setTransform(ratio,0,0,ratio,0,0);
        ctx.fillStyle='#f5f3eb';ctx.fillRect(0,0,w,h);
        ctx.save();ctx.scale(z,z);ctx.translate(-left,-top);
        ctx.lineJoin='round';
        function trace(lot,fill,edge,width) {
          ctx.fillStyle=fill;ctx.strokeStyle=edge;ctx.lineWidth=width/z;
          for(const path of lot.parts){ctx.fill(path,'evenodd');ctx.stroke(path);}
        }
        const marked=[];
        for(const lot of model.lots.values()) {
          const b=lot.b;
          if(b[2]<left||b[0]>right||b[3]<top||b[1]>bottom)continue;
          if(highlights.has(lot.pin))marked.push(lot);
          trace(lot,'#dcebe1',z<.25?'#69918c':'#497976',z<.25 ? .65 : 1);
        }
        for(const lot of marked)trace(lot,'#8cd5cb','#006d68',1.75);
        if(selected?.lot)trace(selected.lot,'#ffcf83','#a34d05',2.7);
        ctx.restore();
        const radius=Math.min(4.5,Math.max(.85,.62+Math.sqrt(z)*3.35));
        function dot(p,r,fill,color,edge) {
          ctx.beginPath();ctx.arc((p.x-left)*z,(p.y-top)*z,r,0,Math.PI*2);
          ctx.fillStyle=fill;ctx.fill();
          if(edge){ctx.strokeStyle=color;ctx.lineWidth=edge;ctx.stroke();}
        }
        if(pointsOn.checked) {
          for(const p of model.dots.values()) {
            if(p.x<left||p.x>right||p.y<top||p.y>bottom)continue;
            dot(p,radius,'#1c5b93','#fff',radius>2.4?1.25:0);
          }
          for(const id of highlights)if(model.dots.has(id))dot(model.dots.get(id),5,'#00756b','#fff',1.4);
        }
        if(selected?.dot){dot(selected.dot,8,'#b44a02','#fff',2.5);dot(selected.dot,2.6,'white');}
        if(marker) {
          dot(marker,10,'#b41836','#fff',2.5);
          dot(marker,4,'#fff');
        }
        if(z>.85&&pointsOn.checked) {
          const boxes=new Set();
          ctx.font='600 11px system-ui';ctx.textBaseline='middle';ctx.lineWidth=3.5;
          for(const p of model.dots.values()){
            const x=(p.x-left)*z,y=(p.y-top)*z;
            if(x<8||x>w-30||y<16||y>h-16)continue;
            const num=p.address.match(/^\d+[a-z]?\b/i)?.[0];
            if(!num)continue;
            const key=Math.floor(x/40)+','+Math.floor(y/19);
            if(boxes.has(key))continue;
            boxes.add(key);ctx.strokeStyle='#ffffffe8';ctx.fillStyle='#1b4251';
            ctx.strokeText(num,x+10,y);ctx.fillText(num,x+10,y);
          }
          ctx.textBaseline='alphabetic';
        }
        scaleMark();ctx.restore();
      }
      function lotsAt(x,y) {
        const found=[];
        for(const lot of model.lots.values()) {
          if(contains(lot.b,x,y)&&lot.parts.some(p=>ctx.isPointInPath(p,x,y,'evenodd')))found.push(lot);
        }
        return found;
      }
      function hit(x,y) {
        const px=cx+(x-w/2)/z,py=cy+(y-h/2)/z;
        const inside=lotsAt(px,py)[0];
        let nearest=null,dist=10/z;
        if(pointsOn.checked)for(const p of model.dots.values()) {
          if(inside&&inside.pin!==p.pin)continue;
          const d=Math.hypot(px-p.x,py-p.y);
          if(d<dist){dist=d;nearest=p;}
        }
        if(nearest&&(!inside||mode!=='parcels'))return nearest.id;
        return inside?'P'+inside.pin:'';
      }
      function clearPick() {
        serial++;selected=null;pending=null;
        $('mapFit').hidden=true;
        pick.replaceChildren();
        make(pick,'strong','','Select a parcel or an address point');
        make(pick,'p','muted','Tap any shaded lot to check ownership, even when there is no street address.');
        markRow();paintSoon();
      }
      function markRow() {
        for(const row of results.querySelectorAll('.row')) {
          if(active&&row.hash==='#'+selected?.id)row.setAttribute('aria-current','true');
          else row.removeAttribute('aria-current');
        }
      }
      function preview(data,id) {
        const s=selected;
        pick.replaceChildren();
        const line=make(pick,'div','pickLine');
        make(line,'h2','',clean(data.address)||(id[0]==='P'?'Parcel without a street address':'Address record'));
        button(line,'Clear',clearPick);
        const pin=clean(data.pin)||s.pin;
        if(pin)make(pick,'p','muted','PIN '+pin);
        const who=make(pick,'p','person');
        make(who,'span','muted','Owner');
        make(who,'strong','',clean(data.owner)||'Unavailable');
        if(!s.lot)make(pick,'p','muted',s.dot?'Only the address point is available. The parcel outline is missing.':'No matching boundary or address point was found. Open the record to check the details.');
        const actions=make(pick,'div','mapActions');
        button(actions,'Open record',()=>openRecord(id),'primary');
        if(id[0]==='A'&&s.pin)button(actions,'Parcel record',()=>choose('P'+s.pin));
        if(id[0]==='P'&&model.homes.has(s.pin)) {
          const ids=model.homes.get(s.pin);
          const nav=make(pick,'div','mapIds');
          make(nav,'span','muted',ids.length===1?'Address point':'Address points');
          for(const next of ids)button(nav,model.dots.get(next).address||next,()=>choose(next));
        }
      }
      async function choose(id,data,fitNow=true) {
        if(!active||!signed||!id)return;
        if(!model){pending={id,data};return;}
        const t=++serial;
        selected=feature(id,data?.pin);
        $('mapFit').hidden=!selected.b;
        $('mapFit').textContent=selected.lot?'Fit parcel':'Fit point';
        markRow();
        if(fitNow&&selected.b)fit(selected.b);
        paintSoon();
        if(data){preview(data,id);return;}
        pick.replaceChildren();make(pick,'p','muted','Checking the selected record…');
        try {
          const info=await request({action:'record',id});
          if(t!==serial||!signed||!model)return;
          if(validPin(info.pin)&&validPin(info.pin)!==selected.pin) {
            selected=feature(id,info.pin);$('mapFit').hidden=!selected.b;
            if(fitNow)fit(selected.b);
          }
          preview(info,id);
          if(active&&document.activeElement!==search&&pick.getBoundingClientRect().bottom>innerHeight) panel.scrollIntoView({block:'start'});
        } catch(e) {
          if(t!==serial)return;
          pick.replaceChildren();
          make(pick,'p','muted',e.message);
          button(pick,'Retry',()=>choose(id));button(pick,'Clear',clearPick);
        }
      }
      function focusMap() {
        plot.focus({preventScroll:true});
        panel.scrollIntoView({block:'nearest'});
      }
      function emphasize(fitNow=true) {
        highlights.clear();$('matchKey').hidden=true;
        if(!model||!active)return;
        const b=bounds();
        if(query)for(const item of matches){
          const f=feature(item.id,item.pin);
          if(f.pin)highlights.add(f.pin);
          if(f.dot)highlights.add(f.id);
          merge(b,f.b);
        }
        $('matchKey').hidden=!highlights.size;
        if(fitNow&&query&&Number.isFinite(b[0])) {
          if(matches.length===1)choose(matches[0].id,matches[0]);
          else fit(b);
        }
        markRow();paintSoon();
      }
      function found(items,text) {
        const searching = query || text;
        matches=items;query=text;
        if(!active)return;
        if(searching&&!pending&&!arriving&&!gameHash())clearPick();
        emphasize(!pending&&!selected&&!arriving&&!gameHash());
      }
      async function load() {
        if(loading||model||!signed)return;
        const loadRequest=new AbortController();
        loading=loadRequest;
        wait.hidden=false;wait.textContent='Loading district boundaries…';
        try {
          const data=await request({action:'map'},loadRequest);
          if(!signed||loading!==loadRequest)return;
          model=prepare(data);
          wait.hidden=true;$('mapControls').hidden=false;
          $('mapCount').textContent='Entire map · '+fmt(model.lots.size)+' parcels · '+fmt(model.dots.size)+' address points';
          if(!active)return;
          resize();
          if(arriving){handleGame();return;}
          emphasize(!pending);
          if(pending){const p=pending;pending=null;choose(p.id,p.data);}
        } catch(e) {
          if(loading!==loadRequest)return;
          wait.textContent=e.message;button(wait,'Reload map',load);
        } finally { if(loading===loadRequest)loading=null; }
      }
      function show(on,id,data) {
        active=on;
        $('layout').classList.toggle('mapping',on);
        panel.hidden=$('mapCount').hidden=!on;
        $('listView').setAttribute('aria-pressed',String(!on));
        $('mapView').setAttribute('aria-pressed',String(on));
        if(!on){markRow();return;}
        if(!selected)clearPick();
        if(model){resize();emphasize(!id&&!selected);}
        else load();
        if(id){choose(id,data);focusMap();}
      }
      // The game uses an azimuthal equidistant grid. From the origin the
      // projected radius is the geodesic distance and +Z points south.
      function gameLocation(x,south) {
        const rad=Math.PI/180, lat0=38.461420629237765*rad, lon0=-90.09167968729176;
        const f=1/298.257222101, a=6378137, b=a*(1-f);
        const az=Math.atan2(x,-south), distance=Math.hypot(x,south);
        const u=Math.atan((1-f)*Math.tan(lat0)), su=Math.sin(u), cu=Math.cos(u);
        const ca=Math.cos(az),sa=Math.sin(az),sinA=cu*sa,cosA2=1-sinA*sinA;
        const sigma1=Math.atan2(Math.tan(u),ca);
        const u2=cosA2*(a*a-b*b)/(b*b);
        const A=1+u2*(4096+u2*(-768+u2*(320-175*u2)))/16384;
        const B=u2*(256+u2*(-128+u2*(74-47*u2)))/1024;
        const arc=distance/(b*A);
        let sigma=arc;
        for(let i=0;i<8;i++){
          const m=Math.cos(2*sigma1+sigma),s=Math.sin(sigma),c=Math.cos(sigma);
          const correction=B*s*(m+B*(c*(2*m*m-1)-B*m*(4*s*s-3)*(4*m*m-3)/6)/4);
          if(Math.abs(arc+correction-sigma)<1e-13)break;
          sigma=arc+correction;
        }
        const c=Math.cos(sigma),s=Math.sin(sigma),m=Math.cos(2*sigma1+sigma);
        const phi=Math.atan2(su*c+cu*s*ca,(1-f)*Math.hypot(sinA,su*s-cu*c*ca));
        const lambda=Math.atan2(s*sa,cu*c-su*s*ca);
        const C=f*cosA2*(4+f*(4-3*cosA2))/16;
        const delta=lambda-(1-C)*f*sinA*(sigma+C*s*(m+C*c*(2*m*m-1)));
        return model.xy(lon0+delta/rad,phi/rad);
      }
      function gameNote(text) {
        $('gamePick').replaceChildren();
        $('gamePick').hidden=false;
        make($('gamePick'),'p','',text);
        button($('gamePick'),'Dismiss',clearGame);
      }
      function clearGame() {
        arriving='';marker=null;
        $('gamePick').replaceChildren();$('gamePick').hidden=true;
        if(gameHash()){history.replaceState(null,'',location.pathname);opened='';}
        paintSoon();
      }
      function gameOptions(items,explanation) {
        gameNote(explanation);
        const nav=make($('gamePick'),'div','mapIds');
        for(const item of items){
          const title=item.address?item.address+' · '+item.id:item.id[0]==='P'?'PIN '+item.id.slice(1):item.id;
          button(nav,title,()=>choose(item.id));
        }
      }
      function handleGame() {
        if(!active||!model||!arriving||!signed||arriving!==gameHash())return;
        let target=arriving;
        let fallback=false;
        arriving='';marker=null;clearPick();
        if(target.startsWith('house=')){
          const [house,spot]=target.split('&');
          const number=Number(house.slice(6));
          const houses=Array.from(model.dots.values()).filter(p=>p.building===number);
          if(houses.length===1){
            clearGame();
            history.replaceState(null,'','#'+houses[0].id);
            route();
          }else if(houses.length){
            const b=bounds();
            for(const p of houses)merge(b,feature(p.id).b);
            fit(b);
            gameOptions(houses,'Game house '+number+' has '+houses.length+' associated addresses. Select the address to review.');
          }else if(spot){
            target=spot;fallback=true;
          }else{
            fit(model.full);
            gameNote('No district address is linked to game house '+number+'. Search by street or parcel number.');
          }
          if(!fallback)return;
        }
        const [east,south]=target.slice(5).split(',').map(Number);
        if(!Number.isFinite(east)||!Number.isFinite(south)||Math.hypot(east,south)>1000000) {
          gameNote('The game position is outside the local coordinate grid.');return;
        }
        const [x,y]=gameLocation(east,south);
        const b=model.full;
        if(x<b[0]-100||x>b[2]+100||y<b[1]-100||y>b[3]+100){
          fit(b);gameNote('This game position is outside the mapped area. No property selected.');return;
        }
        marker={x,y};
        const inside=lotsAt(x,y),near=[];
        for(const d of model.dots.values()){
          const dist=Math.hypot(d.x-x,d.y-y);
          if(dist<=25)near.push({dist,d});
        }
        near.sort((a,b)=>a.dist-b.dist);
        if(inside.length===1) {
          gameNote((fallback?'No address is linked to that game house. ':'')+'The red marker shows the game position. One parcel contains it. Check the boundary and PIN.');
          choose('P'+inside[0].pin);return;
        }
        fit([x-42,y-42,x+42,y+42]);
        if(inside.length>1) {
          gameOptions(inside.map(l=>({id:'P'+l.pin})),'The game position intersects multiple parcels. Choose a PIN to review.');return;
        }
        const best=near[0];
        if(best&&best.dist<=8&&(!near[1]||near[1].dist>best.dist+8)){
          gameNote('No parcel contains the red marker. The nearest address is about '+Math.ceil(best.dist)+' m away and is unconfirmed.');
          choose(best.d.id,undefined,false);
        }else if(near.length){
          gameOptions(near.map(p=>p.d),'No parcel contains the red marker. These nearby address points need verification.');
        }else gameNote('The red marker is outside the mapped parcels. No nearby address was found.');
      }
      function fromGame(target) {
        show(true);
        arriving=target;
        panel.scrollIntoView({block:'start'});
        if(model)handleGame();
      }
      function resetMap() {
        marker=null;arriving='';
        $('gamePick').replaceChildren();$('gamePick').hidden=true;
        if(loading)loading.abort();
        loading=null;model=null;pending=null;selected=null;
        serial++;matches=[];query='';highlights.clear();fingers.clear();gesture=null;
        cancelAnimationFrame(renderId);renderId=0;
        w=h=z=overview=cx=cy=0;
        plot.width=plot.height=1;
        plot.classList.remove('dragging');
        pick.replaceChildren();wait.replaceChildren();hints.textContent='';$('mapCount').textContent='';
        wait.hidden=hints.hidden=$('mapControls').hidden=$('mapFit').hidden=$('matchKey').hidden=true;
        pointsOn.checked=true;
        show(false);
      }
      const pos=e=>{const box=plot.getBoundingClientRect();return [e.clientX-box.left,e.clientY-box.top];};
      function zoom(factor,x=w/2,y=h/2) {
        if(!model||!z)return;
        const before=z;
        z*=factor;limit();
        cx+=(x-w/2)*(1/before-1/z);cy+=(y-h/2)*(1/before-1/z);
        limit();paintSoon();
      }
      function pan(dx,dy) {
        cx-=dx/z;cy-=dy/z;limit();paintSoon();
      }
      function hint(x,y) {
        const id=hit(x,y);
        hints.textContent=id[0]==='P'?'PIN '+id.slice(1):id?model.dots.get(id)?.address||'Address '+id:'';
        hints.hidden=!id;
      }
      function selectAt(x,y) {
        const id=hit(x,y);
        if(id)choose(id);
        else {
          clearPick();
          pick.querySelector('strong').textContent='No parcel at this position';
        }
      }
      function anchors() {
        const [a,b]=fingers.values();
        return b?[(a[0]+b[0])/2,(a[1]+b[1])/2,Math.max(1,Math.hypot(a[0]-b[0],a[1]-b[1]))]:[...a,0];
      }
      plot.onpointerdown=e=>{
        if(!model||e.button!==0)return;
        plot.focus({preventScroll:true});
        plot.setPointerCapture(e.pointerId);
        fingers.set(e.pointerId,pos(e));
        gesture={last:anchors(),drag:fingers.size>1};
        hints.hidden=true;
      };
      plot.onpointermove=e=>{
        if(!model)return;
        const p=pos(e);
        if(!gesture||!fingers.has(e.pointerId)){
          if(!gesture&&e.pointerType==='mouse')hint(...p);
          return;
        }
        fingers.set(e.pointerId,p);
        const next=anchors(),[x,y,span]=gesture.last;
        const dx=next[0]-x,dy=next[1]-y;
        if(!gesture.drag&&Math.hypot(dx,dy)<5)return;
        gesture.drag=true;plot.classList.add('dragging');
        if(span&&next[2])zoom(next[2]/span,x,y);
        pan(dx,dy);gesture.last=next;
      };
      plot.onpointerleave=()=>{hints.hidden=true;};
      plot.onlostpointercapture=plot.onpointerup=plot.onpointercancel=e=>{
        if(!gesture||!fingers.delete(e.pointerId))return;
        if(fingers.size){gesture={last:anchors(),drag:true};return;}
        const click=e.type==='pointerup'&&!gesture.drag;
        gesture=null;plot.classList.remove('dragging');
        if(click&&model)selectAt(...pos(e));
      };
      plot.addEventListener('wheel',e=>{
        if(!model)return;
        e.preventDefault();hints.hidden=true;
        zoom(Math.exp(-Math.max(-.7,Math.min(.7,e.deltaY*(e.deltaMode ? .05 : .003)))),...pos(e));
      },{passive:false});
      plot.onkeydown=e=>{
        if(!model||e.ctrlKey||e.metaKey||e.altKey)return;
        const d=e.shiftKey?100:32;
        switch(e.key){
          case 'ArrowLeft':pan(d,0);break;
          case 'ArrowRight':pan(-d,0);break;
          case 'ArrowUp':pan(0,d);break;
          case 'ArrowDown':pan(0,-d);break;
          case '+':case '=':zoom(1.6);break;
          case '-':case '_':zoom(1/1.6);break;
          case 'Home':fit(model.full);break;
          case 'Enter':case ' ':selectAt(w/2,h/2);break;
          case 'Escape':clearPick();break;
          case 'f':case 'F':fit(selected?.b);break;
          default:return;
        }
        e.preventDefault();hint(w/2,h/2);
      };
      $('mapIn').onclick=()=>zoom(1.7);
      $('mapOut').onclick=()=>zoom(1/1.7);
      $('mapDistrict').onclick=()=>fit(model?.full);
      $('mapFit').onclick=()=>fit(selected?.b);
      pointsOn.onchange=paintSoon;
      $('listView').onclick=()=>show(false);
      $('mapView').onclick=()=>{
        show(true);
        if(gameHash())fromGame(gameHash());
      };
      function returnToMap(id,data) {
        clearGame();
        history.replaceState(null,'',location.pathname);
        priorScroll=0;
        route();
        show(true,id,{address:data.address,pin:data.pin,owner:data.owner});
      }
      function selectResult(id) {
        if(!active)return false;
        choose(id,matches.find(x=>x.id===id));focusMap();
        return true;
      }
      function reveal() {
        if(active)resize();
        if(!gameHash()&&!opened)clearGame();
      }
      return {reset:resetMap,found,selectResult,reveal,returnToMap,fromGame};
    })();

    function reloadMode() {
      for (const key of ['addresses','parcels']) $(key).setAttribute('aria-pressed',String(mode === key));
      $('sceneFilter').hidden = scene.disabled = mode !== 'addresses';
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
      if (mode === 'addresses' && item.scene) {
        make(place,'small',item.scene === 'Review' ? 'scene review' : 'scene',item.scene);
      }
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
      const status = mode === 'addresses' ? scene.value : '';
      $('reviewNote').hidden = status !== 'Review';
      page = offset;
      $('amount').textContent = 'Searching…';
      $('asof').textContent = ''; $('pages').hidden = true;
      results.replaceChildren(); results.setAttribute('aria-busy','true');
      try {
        const data = await request({action:'search',q:query,mode,offset,...(status ? {scene:status} : {})});
        if (my !== searchId) return;
        const total = Number(data.total), stop = Math.min(offset+data.items.length,total);
        const count = total ? fmt(offset+1)+'–'+fmt(stop)+' of '+fmt(total)+' '+mode : 'No matching '+mode;
        $('amount').textContent = status ? count+' · '+status : count;
        $('asof').textContent = [data.asOf && 'Records '+data.asOf,data.taxAsOf && 'Tax '+data.taxAsOf].filter(Boolean).join('  ·  ');
        if (!data.items.length) {
          const empty = make(results,'div','empty');
          make(empty,'h3','','No results found');
          make(empty,'p','muted',status ? 'Try another scenery status or clear both filters.' : 'Try a shorter street name or check the parcel number.');
          button(empty,status ? 'Clear filters' : 'Clear search',reset);
        }
        data.items.forEach(result);
        $('results').scrollTop = 0;
        parcelMap.found(data.items,query || status);
        $('pages').hidden = total <= 25;
        $('next').disabled = stop >= total; $('prev').disabled = offset <= 0;
        $('pageno').textContent = 'Page '+(Math.floor(offset/25)+1)+' of '+fmt(Math.ceil(total/25));
      } catch (e) {
        if (my !== searchId) return;
        parcelMap.found([],query || status);
        $('amount').textContent = 'Unable to load results';
        const box = make(results,'div','empty');
        make(box,'p','muted',e.message);
        button(box,'Try again',()=>find(offset));
      } finally { if (my === searchId) results.removeAttribute('aria-busy'); }
    }
    function reset() { search.value = ''; scene.value = ''; search.focus(); find(0); }
    scene.onchange = () => find(0);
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
      button(detail.querySelector('.recordTools'),'Show on map',()=>parcelMap.returnToMap(id,data),'primary');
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
        const game = /\b(?:game|district 39|street shift)\b/i.test(group.title);
        const box = make(body,'section',game?'box gameInfo':'box');
        if (game) make(box,'span','eyebrow','Game reference');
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
        opened = gameHash(); detail.hidden = true; list.hidden = false;
        parcelMap.reveal();
        if (!results.children.length) find(page);
        if(opened) parcelMap.fromGame(opened);
        else window.scrollTo(0,priorScroll);
        return;
      }
      opened = id;
      list.hidden = true; detail.hidden = false;
      const backButton = button(make(detail,'div','recordTools'),'← Directory',back,'back');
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
    function openRecord(id) {
      priorScroll = window.scrollY;
      history.pushState({directoryRecord:true},'','#'+id);
      route();
    }
    results.addEventListener('click',e=>{
      const a = e.target.closest('a');
      if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      const id = a.hash.slice(1);
      if (!parcelMap.selectResult(id)) openRecord(id);
    });
    window.addEventListener('popstate',()=>{
      const invite = consumeInvite();
      if (invite) { token = invite; lock(); }
      else route();
    });
    window.addEventListener('hashchange',()=>{
      const invite = consumeInvite();
      if (invite) { token = invite; lock(); }
      else if ((hashId()||gameHash()) !== opened) route();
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
button,input,select{font:inherit;border-radius:8px;border:1px solid var(--line);min-height:46px;max-width:100%;color:var(--ink);background:white}
input{padding:11px 12px;width:100%;min-width:0}
input::placeholder{color:#667984}
button{cursor:pointer;font-size:15px;font-weight:600;padding:8px 15px}
button:hover{background:#e5f0ef;border-color:#6f9999}
button:disabled{opacity:.48;cursor:default}
button.primary{background:var(--teal);color:#fff;border-color:var(--teal)}
button.primary:hover{background:var(--deep)}
button:focus-visible,a:focus-visible,input:focus-visible,select:focus-visible{outline:3px solid #cf7711;outline-offset:3px}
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
#sceneFilter{display:flex;align-items:center;flex-wrap:wrap;gap:7px 12px;margin-top:12px}
#sceneFilter label{margin:0}
#scene{min-width:0;min-height:44px;padding:7px 10px;color:var(--deep)}
.scene{display:inline-block;font-size:12px;font-weight:600;color:var(--teal);margin-top:5px}
.scene.review{background:#fff1d9;color:#804208;padding:1px 6px;border-radius:4px}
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
.displaybar,.viewModes button,.legend,.legend span,.legend label,.mapActions,.pickLine,.recordTools,.mapIds{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.displaybar{justify-content:space-between;margin:5px 0 14px}
.viewModes button{justify-content:center;white-space:nowrap}
.viewModes svg{width:19px;height:19px;fill:none;stroke:currentColor;stroke-linejoin:round;stroke-linecap:round;stroke-width:1.65}
#mapPanel,#resultColumn{min-width:0}
#mapPanel{background:white;border-radius:14px;border:1px solid #c7d4d4;overflow:hidden;box-shadow:0 2px 8px #1033300c}
#mapFrame{position:relative;width:100%;height:clamp(295px,46svh,540px);background:#f3f2ec;overflow:hidden;isolation:isolate}
#plot{width:100%;height:100%;display:block;touch-action:none;cursor:crosshair}
#plot.dragging{cursor:grabbing}
#plot:focus-visible{outline-offset:-3px;outline:3px solid #be6909}
#mapControls{pointer-events:none;position:absolute;inset:0;user-select:none}
#mapControls button{pointer-events:auto;background:white;border:1px solid #baccc9;padding:0 10px;min-height:40px;font-size:13px;color:var(--deep);box-shadow:0 1px 5px #122c2b21}
#mapControls button:hover{background:#e2f4ec}
#mapControls .zooms{position:absolute;right:10px;top:10px;display:grid;gap:5px}
#mapControls .zooms button{font-size:24px;width:42px;line-height:1}
.extent{display:flex;gap:6px;position:absolute;left:10px;top:10px}
.north{position:absolute;bottom:10px;right:10px;display:grid;justify-items:center;font-size:12px;font-weight:700;border-radius:7px;background:#fffffff0;width:34px;padding:5px 0 3px;border:1px solid #bccdc9}
.north:before{content:"";background:var(--deep);height:18px;width:12px;clip-path:polygon(50% 0,100% 100%,50% 78%,0 100%)}
#mapHint{position:absolute;left:50%;bottom:9px;transform:translateX(-50%);max-width:66%;border-radius:5px;background:#123e42ec;color:#fff;padding:5px 8px;font-size:12px;font-variant-numeric:tabular-nums}
.mapAim{display:none;position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);height:24px;width:24px;border-radius:50%;box-shadow:0 0 0 2px white;border:2px solid #0b2933}
.mapAim:before,.mapAim:after{content:"";position:absolute;width:28px;height:2px;top:9px;left:-4px;background:#102d35;box-shadow:0 0 0 1px white}
.mapAim:after{transform:rotate(90deg)}
#plot:focus-visible+#mapControls .mapAim{display:block}
#mapWait{position:absolute;inset:0;display:grid;place-content:center;justify-items:center;gap:12px;background:#edf4f0;color:#284343;text-align:center;padding:20px}
.legend{gap:8px 15px;font-size:12px;color:#435e60;padding:11px 14px;border-bottom:1px solid var(--line)}
.legend span,.legend label{gap:6px}
.legend label{cursor:pointer}
.legend input{accent-color:#1262a7;width:15px;height:15px;min-height:0;margin:0;cursor:pointer}
.legend i{display:inline-block;width:14px;height:12px;border:1px solid #598481;background:#d5e8db;border-radius:2px}
.legend i.matchKey{background:#8cd5cb;border-color:#006d68}
.legend i.selectedKey{background:#ffce7e;border:2px solid #a04d08}
#mapPick{padding:14px;font-size:14px}
#mapPick h2{font-size:18px;line-height:1.25;letter-spacing:-.02em}
#mapPick .muted{margin-top:5px}
.pickLine{justify-content:space-between;flex-wrap:nowrap;align-items:start}
.pickLine button{padding:0 10px;min-height:34px;white-space:nowrap;font-size:13px}
.mapActions{margin-top:13px}
.mapActions button,.mapIds button{min-height:39px;font-size:14px}
.mapIds{margin-top:10px;max-height:105px;overflow:auto}
.mapIds button{min-height:35px;font-size:13px}
.mapHelp{background:#f9fbfa;border-top:1px solid var(--line);font-size:13px;color:var(--dull);padding:10px 14px}
.mapHelp summary{cursor:pointer;color:var(--teal);font-weight:600}
.mapHelp p{margin-top:7px;max-width:75ch}
#layout.mapping{display:grid;gap:14px;align-items:start}
.mapping .summary{display:block}
.mapping .summary small{display:block;margin-top:4px;font-size:12px}
.mapping .row{grid-template-columns:minmax(0,1fr) auto;gap:5px 10px;padding:12px 13px;font-size:14px}
.mapping .row .end{grid-column:2;grid-row:1}
.mapping .row .pin,.mapping .row .owner,.mapping .row .tax{font-size:12px}
.mapping .row .smallLabel{display:inline;color:var(--dull);margin-right:6px}
.mapping .row[aria-current=true]{background:#fff3db;box-shadow:inset 4px 0 #a6500c}
.mapping .paging{gap:9px}
.mapping .paging button{padding:7px 10px}
.recordTools{margin:0 0 14px}
#detail .recordTools .back{margin:0}
.gameInfo{border:1px solid #d5c5a4;border-left:4px solid #a26b16}
.gameInfo .eyebrow{display:block;color:#775010;margin-bottom:7px}
@media(min-width:900px){
  #layout.mapping{grid-template-columns:minmax(0,1.85fr) minmax(330px,1fr);gap:20px}
  .mapping #resultColumn{display:grid;grid-template-rows:auto minmax(0,1fr) auto;max-height:clamp(540px,79vh,900px)}
  .mapping #results{overflow:auto;overscroll-behavior:contain}
  .mapping .paging{margin:12px auto 0}
  #mapFrame{height:clamp(385px,55vh,665px)}
  #mapPick{padding:16px 18px}
}
@media(max-width:899px){
  #mapHint{display:none}
  .mapping .summary{padding-bottom:9px}
}

#gamePick{padding:12px 14px;font-size:14px;background:#fff5de;border-bottom:1px solid #ddccae}
#gamePick p{display:inline;margin-right:8px}
#gamePick>button{font-size:13px;min-height:33px;padding:4px 8px}
#gamePick .mapIds{max-height:152px}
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
      <div id="sceneFilter">
        <label for="scene">Game scenery</label>
        <select id="scene" aria-controls="results">
          <option value="">All statuses</option>
          <option>Review</option>
          <option>Preserved</option>
          <option>Added exterior</option>
          <option>Updated exterior</option>
          <option>Other site</option>
        </select>
        <small id="reviewNote" hidden>These addresses have no confirmed house match in the game.</small>
      </div>
    </form>
    <div class="displaybar">
      <div class="modes viewModes" role="group" aria-label="Directory view">
        <button type="button" id="listView" aria-pressed="true"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 5h1m3 0h10M3 10h1m3 0h10M3 15h1m3 0h10"/></svg>List</button>
        <button type="button" id="mapView" aria-pressed="false" aria-controls="mapPanel"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M2 5l5-2 6 2 5-2v12l-5 2-6-2-5 2zM7 3v12m6-10v12"/></svg>Parcel map</button>
      </div>
      <small id="mapCount" hidden></small>
    </div>
    <div id="layout">
      <section id="mapPanel" aria-label="Private parcel map" hidden>
        <div id="mapFrame">
          <canvas id="plot" width="1" height="1" tabindex="0" aria-label="Interactive parcel map. Use arrow keys to pan, plus or minus to zoom, and Enter to select at the center." aria-describedby="mapTip">Use address or parcel search to select a property.</canvas>
          <div id="mapControls" hidden>
            <div class="zooms">
              <button type="button" id="mapIn" aria-label="Zoom in" title="Zoom in">+</button>
              <button type="button" id="mapOut" aria-label="Zoom out" title="Zoom out">−</button>
            </div>
            <div class="extent">
              <button type="button" id="mapDistrict" title="Show the whole district">District</button>
              <button type="button" id="mapFit" hidden>Fit parcel</button>
            </div>
            <span class="north" aria-hidden="true">N</span>
            <span class="mapAim" aria-hidden="true"></span>
            <span id="mapHint" hidden></span>
          </div>
          <div id="mapWait" role="status" hidden></div>
        </div>
        <div class="legend">
          <span><i class="lotKey"></i>Parcel</span>
          <label><input id="pointToggle" type="checkbox" checked>Address points</label>
          <span id="matchKey" hidden><i class="matchKey"></i>This page of results</span>
          <span><i class="selectedKey"></i>Selected</span>
        </div>
        <div id="gamePick" hidden></div>
        <div id="mapPick" role="status" aria-live="polite"></div>
        <details class="mapHelp"><summary>Using the map</summary>
          <p id="mapTip">Tap a lot for its parcel record, including lots without an address. Select a dot to check an address. Search results highlight one page at a time.</p>
          <p>Drag to move. Pinch or use + and − to zoom. For keyboard control, focus the map, move with arrow keys and press Enter to select the center. Home resets the view. F fits the selection. Escape clears it.</p>
          <p>Parcel lines are approximate. A lot without a mapped address point may still have a building. Verify the parcel number before relying on a match.</p>
        </details>
      </section>
      <div id="resultColumn">
    <div class="summary"><strong id="amount" role="status"></strong><small id="asof"></small></div>
    <div id="results"></div>
    <nav id="pages" class="paging" aria-label="Results" hidden><button id="prev">← Previous</button><span id="pageno"></span><button id="next">Next →</button></nav>
      </div>
    </div>
  </div>
  <div id="detail" hidden></div>
</section>
</main>
<dialog id="viewer" aria-label="Exterior photo"><div class="between"><strong>Exterior photo</strong><button id="dismiss">Close ×</button></div><div id="photos"></div></dialog>
<footer class="shell">Private reference for authorized users. Confirm property details and photo matches independently.</footer>
</body></html>`;
