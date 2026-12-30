import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {kit} from './art.js';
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
  const gameScript=file('game.js').toString();
  assert.doesNotMatch(gameScript,/speechSynthesis|SpeechSynthesisUtterance/);
  for(const clip of ['stands.mp3','crew.mp3','music.mp3']){
    const encoded=readFileSync(new URL(clip,import.meta.url)).toString('base64');
    assert(encoded.length>1000&&gameScript.includes(encoded),'Missing offline recording '+clip);
  }
  assert(file('lan-host.zip').equals(Buffer.from(pack(new URL('../../public/',import.meta.url)))));
});
