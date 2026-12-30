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
const counts={ems:0,fire:0,police:0,bearcat:0};
const home=['millstadt-classic','m3925','m3926','m3935'];
const essential=['sccad-medic','sccad-ambubus','amr','medicwest','brewster','american-ambulance','falck-aurora'];
for (const v of cards) {
  const {id,kind,tier}=v;
  assert(/^[a-z0-9-]+$/.test(id)&&!ids.has(id),id);
  ids.add(id);
  assert(Object.hasOwn(counts,kind),id);
  counts[kind]++;
  assert([0,1,2,3,4].includes(tier),id);
  assert.equal(tier===4,home.includes(id),id);
  if(v.iso==='US'&&v.private!==false||essential.includes(id))assert.equal(tier,0,id);
  if(id.startsWith('ems-')&&v.iso==='US')assert.equal(tier,0,id);
  assert(v.name&&v.country&&v.author&&v.title&&v.license,id);
  assert(['commons.wikimedia.org','millstadtems.org','www.sccad.com'].includes(new URL(v.source).hostname),id);
  if(v.licenseUrl)assert(['creativecommons.org','www.creativecommons.org','commons.wikimedia.org'].includes(new URL(v.licenseUrl).hostname),id);
  if(v.license.startsWith('CC BY'))assert(v.licenseUrl,id);
  if(!id.startsWith('sccad-')){
    const canonical=decodeURIComponent(v.source).replaceAll('_',' ');
    assert(!sources.has(canonical),'Same photo source repeated on '+id);
    sources.add(canonical);
  }
  for(const ext of ['png','webp']){
    const name=id+'.'+ext;
    inventory.add(name);
    const bytes=readFileSync(new URL('assets/'+name,game));
    const hash=createHash('sha256').update(bytes).digest('hex');
    assert(!photos.has(hash),name+' duplicates '+photos.get(hash));
    photos.set(hash,name);
    if(ext==='png'){
      assert.equal(bytes.subarray(0,8).toString('hex'),'89504e470d0a1a0a',name);
      assert(bytes.readUInt32BE(16)>=200&&bytes.readUInt32BE(20)>=105,name);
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
  if(name.endsWith('.png')||/^(?:ems|fire|police|bearcat)-\d+\.webp$/.test(name))assert(inventory.has(name),'Unlisted image '+name);
}
console.log('Reviewed catalogue and artwork',counts,photos.size,'files');
for(const kind of ['ems','fire','police'])assert(counts[kind]>=1000,kind);
assert(counts.bearcat>=2);
