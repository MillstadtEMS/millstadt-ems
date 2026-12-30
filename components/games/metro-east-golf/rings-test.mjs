import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {simulate,recommend,ideal,roster} from './physics.js';
import {createRings,laneAim,landingBonus} from './rings.js';

const tee=(id,windX=4,windD=3)=>({id,x:0,d:0,aim:0,spec:false,windX,windD});
function drive(s,aim=0,spec=false){
  const state={...s,aim,spec};
  state.club=recommend(state);
  return simulate(state,ideal(state),0);
}
function evaluate(rings,shot){
  return shot.track.map(point=>rings.check(point)).filter(Boolean);
}
test('all seven golfers can clear all five lanes at all 16 sampled wind bearings',()=>{
  const scene=new T.Scene(),rings=createRings(scene);
  for(const id of roster.keys())for(let n=0;n<16;n++)for(let lane=0;lane<5;lane++){
    const theta=n*Math.PI/8,s=Object.freeze(tee(id,Math.round(Math.sin(theta)*8),Math.round(Math.cos(theta)*8)));
    const hinted=laneAim(lane,s.windX);
    rings.setup(lane,s);
    const shot=drive(s,Math.round(hinted/.007)*.007,lane===4);
    const hits=evaluate(rings,shot);
    assert.deepEqual(hits,[100,100,200],'id '+id+' lane '+lane+' wind '+n);
    assert.deepEqual(evaluate(rings,shot),[]);
    const bonus=landingBonus(shot);
    assert.ok(bonus>=0&&bonus<=100&&bonus%5===0);
  }
  rings.dispose();
  assert.equal(scene.children.length,0);
});
test('center, left, right, crosswind and special require distinct shots',()=>{
  const s=tee(1,8,0),rings=createRings(new T.Scene());
  for(const lane of [1,2,3,4]){
    rings.setup(lane,s);
    assert.ok(evaluate(rings,drive(s)).length<3);
  }
  rings.setup(0,s);
  assert.equal(evaluate(rings,drive(s,.28)).length,0);
  rings.setup(1,s);
  assert.equal(evaluate(rings,drive(s,laneAim(2))).length,0);
  rings.reset();
  assert.equal(evaluate(rings,drive(s,laneAim(1))).length,0);
  rings.dispose();
});
test('landing bonus, ring crossing, animation and cleanup',()=>{
  const scene=new T.Scene(),rings=createRings(scene);
  const s=tee(4);
  rings.setup(0,s);
  const shot=drive(s);
  let total=0;
  shot.track.forEach((point,i)=>{
    total+=rings.check(point);
    rings.update(i/90);
  });
  rings.update(100);
  assert.equal(total,400);
  assert.equal(landingBonus({lost:'Water',remaining:3}),0);
  assert.equal(landingBonus({sunk:true,remaining:0}),100);
  assert.equal(landingBonus({remaining:.8}),95);
  assert.equal(landingBonus({remaining:9.35}),50);
  assert.equal(landingBonus({remaining:20.01}),0);
  assert.ok(scene.children[0].children.every(r=>!r.visible));
  rings.setup(1,s);
  scene.updateMatrixWorld(true);
  scene.traverse(obj=>assert.ok(obj.matrixWorld.elements.every(Number.isFinite)));
  assert.ok(scene.children[0].children.every(r=>r.visible));
  rings.dispose();
});
