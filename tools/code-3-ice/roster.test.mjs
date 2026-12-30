import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {kit} from './art.js';
import {voice} from './booth/bank.js';
import {calls} from './booth/calls.js';
import {pack} from '../code-3-ice-lan/pack.mjs';

const game=new URL('../../public/games/code-3-ice/',import.meta.url);
const file=name=>readFileSync(new URL(name,game));
test('agency sources, kit choices and unique crest paths',()=>{
  const window={};
  runInNewContext(file('teams.js').toString(),{window});
  const teams=window.CODE3_TEAMS;
  assert.equal(teams.length,33);
  for(const field of ['name','id','abbr'])assert.equal(new Set(teams.map(t=>t[field])).size,teams.length);
  for(const t of teams){
    assert.match(t.id,/^[a-z0-9-]+$/);
    assert.match(t.abbr,/^[A-Z]{3,4}$/);
    assert.match(t.name,/^[a-zA-Z .&'-]+$/);
    assert.match(t.source,/^https:\/\//);
    assert(t.basis.length>15);
    assert(Number.isInteger(t.cut)&&t.cut>=0&&t.cut<6);
    if(t.crest){
      const image=file('../../assets/logos/'+t.id+'.png');
      assert.equal(image.subarray(0,8).toString('hex'),'89504e470d0a1a0a',t.id);
      assert.equal(createHash('sha256').update(image).digest('hex'),t.crest.sha256,t.id);
      assert.equal(new URL(t.crest.source).protocol,'https:');
      assert.equal(new URL(t.crest.page).protocol,'https:');
      assert(t.crest.note.length>15);
    }
    for(const color of t.colors)assert.match(color,/^#[0-9a-f]{6}$/i);
    assert.equal(new Set([0,1,2].map(k=>kit(t,k)[0])).size,3);
  }
});
test('original crest, no portal routes and current offline package',()=>{
  const source=new URL('../../public/images/millstadt-ems/logo.png',import.meta.url);
  assert(file('../../assets/logos/millstadt-ems.png').equals(readFileSync(source)));
  for(const name of ['index.html','game.js','lan.js']){
    assert.doesNotMatch(file(name).toString(),/document\.cookie|localStorage|sessionStorage|indexedDB|\/(?:lounge|board|api|truckcheck)\//);
  }
  assert.doesNotMatch(file('game.js').toString(),/speechSynthesis|SpeechSynthesisUtterance/);
  assert(file('lan-host.zip').equals(Buffer.from(pack(new URL('../../public/',import.meta.url)))));
});

test('all hockey calls, sentence fragments and the agencies on the ice have recorded takes',()=>{
  const window={};
  runInNewContext(file('teams.js').toString(),{window});
  assert(voice.audio.length>0);
  function recording(key){
    const cut=voice.clips[key];
    assert(Array.isArray(cut)&&cut.length===2&&cut.every(Number.isFinite)&&cut[0]>=0&&cut[1]>0,key);
  }
  for(const team of window.CODE3_TEAMS)recording(voice.names[team.name]);
  for(const [event,lines] of Object.entries(calls.ice)){
    assert(lines.length>=10,event);
    for(const [index,text] of lines.entries()){
      const id='ice/'+event+'/'+index;
      const parts=voice.clips[id];
      assert(parts?.length,id);
      if(typeof parts[0]==='number')recording(id);
      else{
        const names=parts.filter(key=>/^\{(team|home|away)\}$/.test(key));
        assert.deepEqual(names,text.match(/\{(team|home|away)\}/g)||[],id);
        for(const key of parts)if(!names.includes(key))recording(key);
      }
    }
  }
});
