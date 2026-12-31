// Local hole coordinates are yards. Rotate the preview so the tee is on the
// left and the green on the right. No web map tiles or remote fonts are used.
function overhead(h){
  const W=420,H=146,line=h.line||[[0,0],[0,h.yards]];
  const spread=[...line,...h.fairway.flat(),...h.sand.flat(),...(h.greenShape||[])].map(p=>p[0]);
  const low=Math.min(-22,...spread),high=Math.max(22,...spread);
  const scale=Math.min((W-67)/h.yards,(H-31)/(high-low));
  const y0=Math.max(37,Math.min(H-30,H/2-(high+low)*.5*scale));
  const X=d=>+(.5*(W-h.yards*scale)+d*scale).toFixed(2);
  const Y=x=>+(y0+x*scale).toFixed(2);
  const points=poly=>poly.map(([x,d])=>X(d)+','+Y(x)).join(' ');
  const layer=polys=>polys.map(poly=>'<polygon points="'+points(poly)+'"/>').join('');
  const turf=h.greenShape?.length?layer([h.greenShape]):
    '<ellipse cx="'+X(h.yards)+'" cy="'+Y(0)+'" rx="'+h.green[1]*scale*.5+'" ry="'+h.green[0]*scale*.5+'"/>';
  const title='Hole '+h.num+', par '+h.par+', '+h.yards+' yards';
  return `<svg class="book-map" role="img" aria-label="${title} from tee to green" viewBox="0 0 ${W} ${H}">
    <defs>
      <pattern id="book-rough" width="40" height="40" patternUnits="userSpaceOnUse" patternTransform="rotate(-24)">
        <path fill="#256452" stroke="none" d="M0 0h40v40H0z"/>
        <path fill="#296d55" stroke="none" d="M0 0h20v40H0z"/>
      </pattern>
      <pattern id="book-cut" width="20" height="20" patternUnits="userSpaceOnUse" patternTransform="rotate(32)">
        <path fill="#79bc56" stroke="none" d="M0 0h20v20H0z"/>
        <path fill="#91cf64" stroke="none" d="M0 0h10v20H0z"/>
      </pattern>
      <pattern id="book-pond" width="23" height="12" patternUnits="userSpaceOnUse">
        <path fill="#238bc9" stroke="none" d="M0 0h23v12H0z"/>
        <path stroke="#63ceea" stroke-width="1.3" d="M3 5q4-2 8 0m4 5h5"/>
      </pattern>
    </defs>
    <path fill="url(#book-rough)" d="M0 0h${W}v${H}H0z"/>
    <g fill="url(#book-cut)" stroke="#4c9653" stroke-width="4">${layer(h.fairway)}</g>
    <g fill="url(#book-pond)" stroke="#6bd2df" stroke-width="1.6">${layer(h.water)}</g>
    <g fill="#f9de9b" stroke="#aa905c" stroke-width="1.3">${layer(h.sand)}</g>
    <g fill="#b3eb74" stroke="#63ba60" stroke-width="3">${turf}</g>
    <rect fill="#89ce67" stroke="#60b65b" stroke-width="2" x="${X(0)-11}" y="${Y(0)-7}" height="14" width="22" rx="4"/>
    <polyline points="${points(line)}" fill="none" stroke="#052927" stroke-opacity=".41" stroke-width="4"/>
    <polyline points="${points(line)}" fill="none" stroke="white" stroke-width="2.2" stroke-dasharray="5 6"/>
    <circle fill="white" stroke="#093c4e" stroke-width="2" cx="${X(0)}" cy="${Y(0)}" r="5"/>
    <g transform="translate(${X(h.yards)} ${Y(0)})">
      <ellipse cx="0" cy="0" rx="5" ry="3.5" fill="#163e34"/>
      <path d="M0 0v-24" stroke="#fff" stroke-width="2.4"/>
      <path d="M0-25l17 6-17 6z" fill="#ff454d" stroke="#fff" stroke-width="1.6"/>
    </g>
  </svg>`;
}

export function book(courses,ci,n,count){
  const {holes}=courses[ci],hole=holes[n-1];
  const round=Array.from({length:count},(_,i)=>holes[(n-1+i)%holes.length]);
  const sum=field=>round.reduce((total,h)=>total+h[field],0);
  const option=(key,selected,label,title='')=>'<button data-id="'+key+'" aria-pressed="'+selected+'"'+
    (title?' aria-label="'+title+'"':'')+'>'+label+'</button>';
  const venues=courses.map(({name,town,holes},i)=>option('venue'+i,i===ci,
    '<b>'+name+'</b><span>'+town+' · '+holes.length+' holes</span>')).join('');
  const holesUI=holes.map(h=>option('hole'+h.num,n===h.num,
    '<b>'+h.num+'</b><span>Par '+h.par+'</span>','Hole '+h.num+', par '+h.par+', '+h.yards+' yards')).join('');
  const lengths=[1,3,9,18].filter(l=>l<=holes.length).map(l=>
    option('length'+l,count===l,l+(l===1?' hole':' holes'))).join('');
  return `<div class="book-venues" role="group" aria-label="Course">${venues}</div>
    <div class="book-tour">
      <div class="book-tip">
        <small>Hole ${n}</small><b>${hole.yards} <span>yd</span></b>
        <span>Par ${hole.par}</span>
        <span>${Math.abs(hole.elev)<1?'Level':(hole.elev>0?'↑ ':'↓ ')+Math.round(Math.abs(hole.elev))+' ft'}</span>
      </div>
      ${overhead(hole)}
    </div>
    <div class="book-credit">© OpenStreetMap contributors · openstreetmap.org/copyright · ODbL 1.0</div>
    <div class="book-start"><small>Starting hole</small><span>${sum('yards').toLocaleString('en-US')} yd · Par ${sum('par')}</span></div>
    <div class="book-holes" role="group" aria-label="Starting hole">${holesUI}</div>
    <div class="book-count" role="group" aria-label="Round length">${lengths}</div>
    <div class="book-go"><button data-id="flycourse">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m2 11 20-8-8 19-3-8zM11 14 22 3"/></svg>
      Flyover</button><button data-id="playcourse" class="main">Tee off
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h16m-7-7 7 7-7 7"/></svg>
    </button></div>`;
}
