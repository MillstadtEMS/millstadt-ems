// Run with node scripts/check-rig-vault.mjs before releasing either edition.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync, readdirSync} from 'node:fs';
import {Script} from 'node:vm';
const game=new URL('../public/games/rig-vault/',import.meta.url);
const source=readFileSync(new URL('play.js',game),'utf8');
new Script(source,{filename:'play.js'});
const catalogue=source.match(/const fleet=(\[[\s\S]*?\n\]);\nconst series=/);
assert(catalogue,'Expected the embedded fleet data');
const cards=JSON.parse(catalogue[1]);
const ids=new Set(),photos=new Map(),sources=new Set(),inventory=new Set();
const counts={ems:0,fire:0,police:0,bearcat:0,special:0};
const families=new Map();
const home=[
  'm3935','m3926','m3925','millstadt-classic','m1980','m1981',
  'm1991','m1995','m4c46','m4c47','mfd-light50','mfd-quincy',
  'mfd-reel','mfd-1920','mfd-1924','mfd-1926','mfd-1951','mfd-1977',
  'mfd-1990','mfd-1991','mfd-fifties','mfd-open40','mfd-3910','mfd-3911',
  'mfd-3911r','mfd-3912','mfd-3917','mfd-3918','mfd-3919','mfd-3928',
  'mfd-3999','mfd-utv','mfd-t34','mpd-1971','mpd-1976','mpd-pickup',
  'mpd-interceptor','mpd-hummer','mpd-impala','mpd-cart','mpd-khaos','mpd-2018'
];
const referenceSites=[
  'millstadtems.org','www.millstadtems.org','www.millstadthistoricalsociety.org',
  'www.firstalert4.com','www.republictimes.net','www.illinoisfiretrucks.com','www.alexisfire.com',
  'sentineles.com','alexisfire.com','www.fireapparatusmagazine.com','www.villageofmillstadt.org','www.millstadtnews.com'
];
const essential=['sccad-medic','sccad-ambubus','amr','medicwest','brewster','american-ambulance','falck-aurora'];
for (const v of cards) {
  const {id,kind,tier}=v;
  assert(/^[a-z0-9-]+$/.test(id)&&!ids.has(id),id);
  ids.add(id);
  assert(Object.hasOwn(counts,kind),id);
  counts[kind]++;
  if(kind==='special'){
    assert(id.startsWith('special-')&&v.family&&v.family.trim()===v.family,id);
    families.set(v.family,(families.get(v.family)||0)+1);
  }
  assert([0,1,2,3,4].includes(tier),id);
  assert.equal(tier===4,home.includes(id),id);
  if(v.iso==='US'&&v.private!==false||essential.includes(id))assert.equal(tier,0,id);
  if(id.startsWith('ems-')&&v.iso==='US')assert.equal(tier,0,id);
  assert(v.name&&v.country&&v.author&&v.title&&v.license,id);
  assert.equal(home.includes(id),Boolean(v.local),id);
  assert.equal(home.includes(id),/^Millstadt\b/i.test(v.name)||/^Millstadt\b/i.test(v.city),id);
  if(v.local){
    assert.equal(v.city,'Millstadt, IL');
    assert(v.unit&&v.model&&v.description&&v.era&&Number.isInteger(v.sequence),id);
    assert(['photo','art'].includes(v.media)&&(!v.sketch||v.media==='art'),id);
    if(!v.source)assert(v.author==='District 39'&&['mfd-3917','mfd-3999','mfd-utv'].includes(id),id);
    for(const link of [v.source,v.record,v.extra].filter(Boolean)){
      const url=new URL(link);
      assert(url.protocol==='https:'&&referenceSites.includes(url.hostname),id);
    }
  }else assert(['commons.wikimedia.org','www.sccad.com'].includes(new URL(v.source).hostname),id);
  if(v.licenseUrl)assert(['creativecommons.org','www.creativecommons.org','commons.wikimedia.org'].includes(new URL(v.licenseUrl).hostname),id);
  if(v.license.startsWith('CC BY'))assert(v.licenseUrl,id);
  if(!id.startsWith('sccad-')&&v.media!=='art'){
    const canonical=decodeURIComponent(v.source).replaceAll('_',' ');
    assert(!sources.has(canonical),'Same photo source repeated on '+id);
    sources.add(canonical);
  }
  for(const name of [id+'.png',id+'.webp',...(id.startsWith('sccad-')?[]:[(v.media==='art'?'art-':'photo-')+id+'.webp'])]){
    inventory.add(name);
    const bytes=readFileSync(new URL('assets/'+name,game));
    const hash=createHash('sha256').update(bytes).digest('hex');
    assert(!photos.has(hash),name+' duplicates '+photos.get(hash));
    photos.set(hash,name);
    if(name.endsWith('.png')){
      assert.equal(bytes.subarray(0,8).toString('hex'),'89504e470d0a1a0a',name);
      assert.equal(bytes.readUInt32BE(16),600,name);
      assert.equal(bytes.readUInt32BE(20),840,name);
      assert.equal(bytes[25],3,name+' palette');
      assert(bytes.includes(Buffer.from('tRNS')),name+' transparency');
      assert.equal(bytes.toString('ascii',bytes.length-8,bytes.length-4),'IEND',name);
    }else{
      assert.equal(bytes.toString('ascii',8,12),'WEBP',name);
      assert.equal(bytes.readUInt32LE(4)+8,bytes.length,name);
    }
    assert(!/Exif\x00\x00|GPSLatitude|GPSLongitude|<x:xmpmeta/i.test(bytes.toString('latin1')),name);
  }
}
for(const id of [...home,...essential])assert(ids.has(id),id);
for(const name of readdirSync(new URL('assets/',game))){
  if(name.endsWith('.png')||name.startsWith('photo-')||name.startsWith('art-')||/^(?:ems|fire|police|bearcat|special)-\d+\.webp$/.test(name))assert(inventory.has(name),'Unlisted image '+name);
}
console.log('Reviewed catalogue and artwork',counts,photos.size,'files');
assert.deepEqual(counts,{ems:1006,fire:1023,police:1009,bearcat:10,special:2000});
assert.equal(new Set(cards.filter(v=>v.local).map(v=>v.sequence)).size,home.length);
assert.equal(sources.size,5012);
assert(families.size>=50&&families.get('Tiller')>=12,'Missing specialty families or tillers');
const start=source.indexOf('const values='),end=source.indexOf('const $=');
assert(start>0&&end>start);
const check=new Script(source.slice(start,end)+`
  if(legends.length!==42||legends.some(v=>v.tier!==4))throw Error('Millstadt Legendary rule');
  for(const v of legends){
    if(!isEligible(v,boxes[0])||isEligible(v,boxes[1])||!isEligible(v,boxes[2])||!isEligible(v,boxes[3]))throw Error('Millstadt draw '+v.id);
  }
  const results=boxes.map(b=>{
    const {tiers,total}=pool(b,{});
    return tiers.reduce((s,g,i)=>s+(values[i]>b.price?g.weight:0),0)/total;
  });
  for(const kind of Object.keys(series)){
    focusSeries=kind;
    for(const type of kind==='special'?['',...types]:['']){
      focusType=type;
      const {cars}=pool(boxes[0],{});
      if(!cars.length||cars.some(v=>!matchesSeries(v)))throw Error('Station pool '+kind+' '+type);
    }
  }
  results;
`);
assert.deepEqual([...check.runInNewContext({})],[1,.9,.8,.8]);
const voices=JSON.parse(source.match(/const performances=(\{[\s\S]*?\n\});/)[1]);
assert.equal(Object.keys(voices).length,16);
for(const [name,encoded] of Object.entries(voices)){
  const wav=Buffer.from(encoded,'base64');
  assert.equal(wav.toString('ascii',0,4),'RIFF',name);
  assert.equal(wav.toString('ascii',8,12),'WAVE',name);
  assert.equal(wav.readUInt32LE(4)+8,wav.length,name);
}
console.log('Checked',families.size,'specialty types, box returns and all local voices');
