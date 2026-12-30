import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

function soundTest(){
 const lines=[];
 const calls=Object.fromEntries(readdirSync('audio').filter(k=>k.endsWith('.mp3')&&k!=='eagle.mp3').map(k=>[k.slice(0,-4),k.slice(0,-4)]));
 class Audio{
  constructor(id){this.id=id}
  play(){this.paused=false;this.ended=false;lines.push(this);return Promise.resolve()}
  pause(){this.paused=true}
  end(){this.ended=true;this.onended()}
 }
 const code=readFileSync('audio.js','utf8').replaceAll('export function','function');
 return {...runInNewContext(code+';({startAudio,speak,hush,toggle})',{Audio,VOICE_FILES:calls,window:{}}),lines}
}
test('all 66 voice lines rotate by game event without immediate repeats',()=>{
 const {startAudio,speak,lines}=soundTest();startAudio();lines.at(-1).end();
 const ids=new Set();
 for(const [key,n] of Object.entries({intro:4,ace:3,perfect:7,green:6,near:3,water:5,sand:4,birdie:4,par:4,finish:4,special:4,sunk:5,streak:3,sweep:4,goose:2,cart:2,wind:2})){
  let prev;
  for(let j=0;j<8;j++){
   let cycle=new Set();
   for(let i=0;i<n;i++){
    if(key!=="intro"||i||j)speak(key);
    const v=lines.at(-1);
    assert.equal(v.id.replace(/\d+$/,''),key);
    assert.notEqual(v.id,prev);
    prev=v.id;cycle.add(v.id);ids.add(v.id);v.end()
   }
   assert.equal(cycle.size,n)
  }
 }
 assert.equal(ids.size,66);
 for(let i=0;i<10;i++){speak('powerUp');assert.match(lines.at(-1).id,/^special[123]$/);lines.at(-1).end()}
});
test('dialogue ends cleanly and queues the big score once, mute or pause clears pending speech',()=>{
 const {lines,startAudio,speak,toggle,hush}=soundTest();
 startAudio();speak('perfect');speak('green');speak('ace');
 assert.equal(lines.length,1);lines.at(-1).end();assert.match(lines.at(-1).id,/^ace/);
 speak('green');toggle();assert.equal(lines.at(-1).paused,true);
 lines.at(-1).end();speak('perfect');assert.equal(lines.length,2);
 toggle();speak('par');speak('sweep');hush();lines.at(-1).end();assert.equal(lines.length,3);
});
