import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Vector3} from 'three';
import {createGolfer} from './golfer.js';
import {clubs,roster,ideal,recommend,simulate} from './physics.js';

test('both hands grip one shaft through 21 uniforms and each club swing',()=>{
 globalThis.document={createElement:()=>({getContext:()=>new Proxy({},{get:(o,k)=>o[k]||(()=>{})})})};
 globalThis.Image=class{};
 const player=createGolfer(),group=player.group;
 for(const id of roster.keys())for(let kit=0;kit<3;kit++){
  player.dress(id,kit);
  const find=name=>group.getObjectByName(name);
  const grip=find('Grip'),left=find('Left glove'),right=find('Right hand'),heel=find('Club heel');
  assert.equal(left.parent===grip&&right.parent===grip&&heel.parent===grip,true);
  for(const c of clubs.keys()){
   let before;
   for(const p of [0,.12,.24,.36,.45,.54,.55,.56,.76,.94,1]){
    player.update(1,'swing',p,c===7,c);group.updateMatrixWorld(true);
    assert.equal(left.position.x,0);assert.equal(right.position.x,0);
    assert.equal(left.position.z,0);assert.equal(right.position.z,0);
    assert.ok(left.position.y>right.position.y);
    const position=heel.getWorldPosition(new Vector3());
    const separation=position.distanceTo(grip.getWorldPosition(new Vector3()));
    assert.ok(Math.abs(separation-.834)<1e-5);
    assert.equal(find(c===7?'Putter':c<2?'Wood':'Iron').visible,true);
    if(p===.54)before=position;
    if(p===.55){
     assert.ok(Math.abs(position.x+.1)<.025&&Math.abs(position.y-.083)<.025&&Math.abs(position.z-.128)<.023,position.toArray().join(','));
    }
    if(p===.56)assert.ok(position.z<before.z)
   }
  }
 }
});
test('draw, fade, stinger and backspin change the flight of every agency',()=>{
 for(const id of roster.keys()){
  const s={x:0,d:0,windX:0,windD:0,aim:0,id};s.club=recommend(s);
  const shots=[0,1,2,3,4].map(shape=>simulate({...s,shape},ideal(s),0));
  const peak=i=>Math.max(...shots[i].track.map(p=>p.y));
  assert.ok(shots[1].x<shots[0].x&&shots[2].x>shots[0].x);
  assert.ok(peak(3)>peak(0)&&peak(0)>peak(4))
 }
});
