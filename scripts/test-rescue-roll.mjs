import assert from 'node:assert/strict';
import test from 'node:test';
import {throwBall, R, RAIL, validThrow} from '../public/games/rescue-roll/physics.js';
import {Match} from '../public/games/rescue-roll/match.js';

const roll=(aim,power,skin=0)=>throwBall({aim,power,skin});
test('all scoring lanes, banks, overshoots and rim hits are reachable with identical ball weights',()=>{
  const seen=new Set(), contacts=new Set();
  for(let aim=0;aim<=1000;aim+=50)for(let power=0;power<=1000;power+=25) {
    const f=roll(aim,power);
    assert.equal(roll(-aim,power,1).score,f.score);
    assert.equal(roll(aim,power,2).score,f.score);
    assert(f.time>0 && f.time<4.5);
    assert(f.frames.every(p=>Number.isFinite(p.y+p.h+p.spin+p.x)&&Math.abs(p.x)<RAIL-R+.003));
    seen.add(f.score);
    for(const h of f.hits)contacts.add(h.kind);
  }
  assert.deepEqual(seen,new Set([0,10,20,30,40,50,100]));
  for(const k of ['lip','bank','wall','rim','deck'])assert(contacts.has(k));
  assert.equal(roll(0,370).score,30);
  assert.equal(roll(0,600).score,40);
  for(const side of [1,-1])assert.equal(roll(side*465,880).score,100);
});
test('solo and pass-and-play end at exactly nine balls each',()=>{
  for(const mode of ['solo','local']){
    const match=new Match(mode);
    while(!match.done) {
      const seat=match.turn;
      assert(match.mine);
      assert.equal(match.index,match.cards[seat].length);
      const shot={aim:seat?460:0,power:seat?880:600,skin:seat};
      const packet=match.packet(shot);
      assert(match.roll(packet));
      assert.equal(match.roll(packet),null);
    }
    assert.deepEqual(match.totals,[360,mode==='local'?900:0]);
    assert.equal(match.roll(match.packet({aim:0,power:370,skin:0})),null);
  }
});
test('LAN peers play the same match, reject out-of-order rolls and require two votes for the rematch',()=>{
  const players=[new Match('wifi',0),new Match('wifi',1)];
  const shot={aim:465,power:880,skin:1};
  for(const bad of [{power:1001},{power:NaN},{aim:-1001},{aim:1.1},{skin:3},{power:-1}])
    assert(!validThrow({...shot,...bad}));
  for(let n=0;n<18;n++){
    const a=players[n%2],b=players[1-n%2];
    const m=a.packet({...shot,aim:n%2?465:0});
    assert.equal(a.roll(m,true),null);
    assert.equal(b.roll({...m,n:n+2},true),null);
    assert.equal(b.roll({...m,round:9},true),null);
    assert.equal(b.roll({n,round:1,score:100},true),null);
    const own=a.roll(m);
    assert(own);
    assert.equal(b.roll({...m,score:92000},true).score,own.score);
    assert.equal(b.roll(m,true),null);
    assert.deepEqual(a.cards,b.cards);
    assert.deepEqual(a.totals,b.totals);
  }
  assert.deepEqual(players[0].totals,[450,900]);
  for(const p of players) {
    assert(!p.replay({again:1}));
    assert(!p.replay({again:2},true));
    assert(p.replay({again:1},true));
    assert.equal(new Match('wifi',p.seat,p.round+1).turn,1);
  }
});
