// Codes are actual switch closures. The cue advances only on a matching shot.
export const tables = [
  ['Code 3','EMS','ROSC','Cardiac arrest','#ffd440','3935','Charge the defibrillator, load the stretcher and take the hospital ramp.'],
  ['Working Fire','Fire','Tanker shuttle','Five-alarm','#ff6844','pumper','Knock down the hose targets, fill the tanker and raise the aerial.'],
  ['Night Patrol','Police','Pursuit','Midnight patrol','#60ccff','police-suv','Clock the ball on radar, search the streets and light the pursuit ramp.'],
  ['All Call','District 39','Mutual aid','All Call','#95edaa','3919','Clear an EMS, fire and police call in one game for six-ball wizard mode.']
];
export const liveries = ['Medic 3935','Engine 3910','Patrol SUV','Medic 3926','Ladder 3919','Police Cruiser'];
const shots = { B:'bumper', T:'target', R:'ramp', L:'lock', S:'spinner', I:'inlane', K:'sling', D:'bank' };
const calls = [
  ['Chest pain','Rig check','Backboard relay','Oxygen run','Stretcher load','Transport to the ER','Night transfer','Cardiac arrest','Pulse check','Ambulance bay','Hospital diversion','Air medical rendezvous','Trauma alert','ECG transmission','Mutual aid transfer','Pediatric call','Medic intercept','Landing zone','Respiratory distress','Two-patient crash','Defib pads','Storm standby','Elevator outage','Rural pickup','Return to quarters'],
  ['Hydrant supply','Working fire','Engine response','Hose advance','First ladder','Firehouse doors','Pump operator','Apartment search','Barn fire','Vehicle fire','Aerial to roof','Tanker shuttle','Rapid intervention','Downed lines','Technical rescue','Basement fire','Attic extension','Brush line','Grain bin rescue','Relay pumping','Cut the roof','Rope team','Water supply','Downtown evacuation','Five-alarm response'],
  ['Radar check','Patrol the park','Crosswalk watch','Traffic stop','School crossing','Lost keys','Missing person','Close the road','Escort the engine','Spotlight sweep','Stalled vehicle','Runaway trailer','Night watch','Evidence pickup','Follow the tracks','Traffic control','Road hazard','Block party','Bridge detour','Bicycle patrol','Search the alley','Light the landing zone','Pursuit assist','Storm damage','Final perimeter'],
  ['Rocket Park standby','Main Street smoke','Downtown search','Water rescue','Lightning strike','Intersection crash','Mass casualty drill','Tower rescue','Missing hiker','Tornado touchdown','Fire station alarm','Traffic diversion','Pool rescue','Storm shelter','Lost parade route','Ambulance intercept','Structure fire','Fallen tree','Train crossing crash','Severe thunderstorm','Search grid','Ambulance station flood','Farm extrication','Downtown blackout','District evacuation']
];
// One hundred distinct ordered routes, in increasing tiers of complexity.
const routes = [
  'BB BT BI BS BL BR BK TB TT TS TI TL TR TK IB IT IS IR IL SB ST SL SR LB RB',
  'BBB BBT BBI BBS BBL BBR BBK BTB BTT BTS BTI BTL BTR BTK BIB BIT BIS BIR BIL BSB BST BSL BSR BLB BRB',
  'TBB TBT TBI TBS TBL TBR TBK TTB TTT TTS TTI TTL TTR TTK TIB TIT TIS TIR TIL TSB TST TSL TSR TLB TRB',
  'BKB BKT BKI BKS BKL BKR BKK TKB TKT TKS TKI TKL TKR TKK IBB ITB ISB IRB ILB SBB STB SLB SRB LBB RBB'
].map(row=>row.split(' '));
export const missions=calls.map((names,t)=>names.map((name,i)=>{
  // Keep introductory missions quick on every table, then mix departments.
  const k=i*4+t, route=routes[Math.floor(k/25)][k%25];
  return {name,id:t*25+i,service:t<3?t:i%3,route:Array.from(route,key=>shots[key])};
}));
export const labels={bumper:'Hit a bumper',target:'Drop a target',inlane:'Roll an inlane',sling:'Hit a slingshot',spinner:'Spin the gate',ramp:'Ride the ramp',lock:'Shoot the lock',bank:'Clear the bank'};
export function random(seed) {
  let s=seed>>>0;
  return ()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296};
}
export function schedule(date=new Date()){
  const central = new Intl.DateTimeFormat('en-US',{timeZone:'America/Chicago',year:'numeric',month:'numeric',day:'numeric',hour:'numeric',hourCycle:'h23'}).formatToParts(date);
  const {year:y,month:m,day:d,hour:h}=Object.fromEntries(central.map(p=>[p.type,Number(p.value)]));
  const day=Date.UTC(y,m-1,d)/86400000, weekday=(day+4)%7;
  const isFull=Math.abs(((day-10962.76)/29.53059%1)-.5)<.018;
  const special=m===12&&d>=18?'Christmas in Millstadt':m===7&&d===4?'Fourth of July':weekday===5&&h>=17?'Friday Night Lights':h<5?'Midnight Shift':isFull?'Full Moon Shift':['Mutual Aid','Severe Weather Warning','Station Challenge','Chief’s Challenge'][day%4];
  const eventNames=['Friday Night Lights','Midnight Shift','Christmas in Millstadt','Fourth of July','Severe Weather Warning','Full Moon Shift','Mutual Aid','Station Challenge','Chief’s Challenge'];
  const eventShot=['spinner','inlane','bumper','target','sling','ramp','lock','bank','target'][eventNames.indexOf(special)];
  return {day,week:Math.floor((day+3)/7),month:y*12+m,special,eventShot};
}
export function order(table,seed){
  const rng=random(seed), pool=missions[table].slice(),deck=[];
  // Give every player the same draw in multiplayer and calendar challenges.
  while(pool.length){
    let choice=pool.filter(c=>(table!==3||c.service===deck.length%3)&&(deck.length>=3||c.id%25<6));
    if(!choice.length)choice=pool;
    const call=choice[Math.floor(rng()*choice.length)];
    deck.push(call);pool.splice(pool.indexOf(call),1);
  }
  return deck;
}
const badges=[
  ['First shift','games',1],['Regular crew','games',10],['Veteran','games',50],
  ['Dispatch','calls',1],['On scene','calls',10],['Shift leader','calls',50],
  ['High roller','best',50000],['Six figures','best',100000],['Million club','best',1000000],
  ['Hot hand','combo',4],['Chain reaction','combo',8],['Skill shot','skills',1],
  ['Dialed in','skills',15],['Quick save','saves',3],['Second wind','extras',1],
  ['Bank job','bank',3],['Clean sweep','bank',25],['Air time','ramp',10],
  ['Spinner ace','spinner',30],['Under lock','lock',10],['Pop star','bumper',250],
  ['Juggler','multi',3],['Jackpot','jackpots',1],['Secret route','secret',1],['Mastery','unique',25]
];
export const achievements=tables.flatMap(([name],t)=>badges.map(([label,key,goal])=>({name:name+' · '+label,t,key,goal})));
export function rank(n){return ['Rookie','Responder','Engineer','Lieutenant','Captain','Deputy Chief','Chief'][[1,5,15,30,55,85].filter(v=>v<=n).length]}
const fields=[...new Set([...badges.map(b=>b[1]),'score','target','sling','inlane','event','coins','wizard','near','mystery'])];
const safe=n=>Number.isSafeInteger(n)&&n>0?n:0;
export function restore(raw){
  let data;
  try{data=JSON.parse(raw)}catch{}
  return tables.map((_,i)=>{
    const a=data?.[i];
    const r=Object.fromEntries(fields.map(key=>[key,safe(a?.[key])]));
    r.log=[...new Set((Array.isArray(a?.log)?a.log:[]).filter(id=>Number.isInteger(id)&&id>=i*25&&id<i*25+25))];
    r.unique=r.log.length;
    for(const key of ['day','week','month'])r[key]=[safe(a?.[key]?.[0]),safe(a?.[key]?.[1])];
    return r;
  });
}
export const unlocked=(career,livery)=>livery<3||career[livery-3].calls>0;
export function record(career,t,game,schedule,competition){
  const a=career[t], s=game.stats;
  for(const k of fields)if(!['unique','best','combo'].includes(k))a[k]+=safe(s[k]);
  a.games++;a.score+=game.score;
  a.best=Math.max(a.best,game.score);a.combo=Math.max(a.combo,game.peak);
  a.log=[...new Set(a.log.concat(game.cleared))];a.unique=a.log.length;
  a.coins=Math.floor(a.unique/5);
  if(competition){
    const v=schedule[competition];
    a[competition]=[v,Math.max(a[competition][0]===v?a[competition][1]:0,game.score)];
  }
}
export function player(t,seed){
  return {deck:order(t,seed),rng:random(seed+781),stats:{},cleared:[],cursor:0,services:0,score:0,ball:1,peak:1,extra:0,locked:0,pot:25000,wizard:false};
}
export function log(p,k){p.stats[k]=(p.stats[k]||0)+1}
export function shot(p,type){
  const call=p.deck[p.cleared.length%25];
  if(call.route[p.cursor]!==type)return;
  if(++p.cursor<call.route.length)return 'step';
  p.cleared.push(call.id);p.services|=1<<call.service;p.cursor=0;log(p,'calls');
  if(!p.wizard&&p.services===7){p.wizard=true;log(p,'wizard');return 'wizard'}
  return 'clear';
}
