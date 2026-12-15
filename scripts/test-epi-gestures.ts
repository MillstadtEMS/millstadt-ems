import assert from "node:assert/strict";
import test from "node:test";
import {gestures} from "../components/epi-route/gestures";

test("Only the original target of a short tap gets a pen",()=>{
  const hits:number[]=[],lanes:number[]=[];
  const f=gestures(d=>lanes.push(d),id=>hits.push(id));
  f.start(1,20,50,0); f.end(1,39,50);
  f.start(2,20,50,1); f.move(2,20,70); f.end(2,20,50);
  f.start(3,20,50,2); f.end(3,35,65);
  f.start(4,20,50,null);f.end(4,20,50);
  f.start(5,20,50,6);f.cancel(5);f.end(5,20,50);
  assert.deepEqual(hits,[0]);assert.deepEqual(lanes,[]);
});
test("20px threshold, independent fingers, reverse swipe, pause, and lift between samples",()=>{
  const hits:number[]=[],lanes:number[]=[];
  const f=gestures(d=>lanes.push(d),id=>hits.push(id));
  f.start(1,100,5,9);f.move(1,120,5);
  f.start(2,110,5,4);f.end(2,110,6);
  f.end(1,100,5);
  f.start(3,100,5,7);f.end(3,60,5);
  f.start(4,100,5,8);f.clear();f.end(4,100,5);
  assert.deepEqual(hits,[4]); assert.deepEqual(lanes,[1,-1,-1,-1]);
});
