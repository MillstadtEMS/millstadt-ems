import assert from 'node:assert/strict';
import {test} from 'node:test';
import {advance, newRound, validGame, canPlay, report, vote, target, total, modes} from '../../public/games/first-responder-pinball/net/match.js';
const at=10000;
function post(g,id,score,ball,done=false) {
  const packet={seq:g.cards[id].seq+1,round:g.round,score,ball,done};
  assert.ok(report(g,id,packet,at+1000));
  assert.ok(!report(g,id,packet,at+1000),'no duplicate');
  assert.ok(validGame(g));
}
function run(g,totals) {
  for(let i=1;i<=3;i++) for(let id=0;id<g.count;id++) {
    if(g.cards[id].done) continue;
    assert.ok(canPlay(g,id));
    assert.equal(vote(g,id),false);
    post(g,id,totals[id]*i,Math.min(3,i+1),i===3);
  }
  assert.ok(g.finished);
  for(let i=0;i<g.count;i++) {
    assert.ok(vote(g,i));assert.equal(vote(g,i),false);
  }
  assert.ok(validGame(g));
}
for (let table=0;table<4;table++) for (const mode of Object.keys(modes)) for(let count=2;count<=4;count++) {
  test('table '+table+' / '+mode+' / '+count,()=>{
    const g=newRound(table,mode,count,1,1250,at);
    run(g,[40000,50000,60000,70000]);
    if(mode==='crew') assert.ok(total(g.cards)>=target(count));
    if(mode==='cup') {
      const next=advance(g);
      if(count===2) assert.equal(next.winner,1);
      else {
        const final=newRound(table,mode,count,2,2050,at,next);
        run(final,[1000,2000,3000,4000]);
        assert.equal(advance(final).winner,count-1);
      }
    }
  });
}
test('cup preserves a semifinal win through an opponent tiebreak',()=>{
  const g=newRound(1,'cup',4,1,200,at);
  run(g,[200,400,400,100]);
  assert.deepEqual(advance(g),{pairs:[[1,2]],byes:[0]});
  const tie=newRound(1,'cup',4,2,201,at,advance(g));
  run(tie,[0,100,200,0]);
  assert.deepEqual(advance(tie),{pairs:[[0,2]],byes:[]});
});
test('turns game rotates first shooter on replay',()=>{
  for(let i=1;i<=7;i++) assert.equal(newRound(1,'turns',3,i,1,at).turn,(i-1)%3);
});
test('invalid and out-of-turn packets leave standings unchanged',()=>{
  const g=newRound(1,'turns',3,1,300,at);
  post(g,0,3000,1);
  const snapshot=structuredClone(g);
  const msg={round:1,seq:2,score:3100,ball:1,done:false};
  for(const override of [{round:0},{ball:0},{seq:1},{seq:62},{ball:'1'},{ball:3},{done:true},{score:NaN},{score:2000},{score:1e10},{score:-2},{score:12.5},{score:Infinity}]) {
    assert.equal(report(g,0,{...msg,...override},at+1000),false);
  }
  for (const slot of [1,2,3,-1,'0']) assert.equal(report(g,slot,msg,at+1000),false);
  assert.equal(report(g,0,msg,at-500),false);
  assert.deepEqual(g,snapshot);
});
test('malformed standings cannot be applied',()=>{
  const g=newRound(0,'cup',4,1,1,at);
  for(const override of [{cards:[]},{mode:['live']},{mode:'__proto__'},{votes:[0,1,2,3,4]},{byes:[1]},{pairs:[[0,0]]},{count:'4'},{seed:-1},{finished:true},{at:NaN}]) {
    assert.equal(validGame({...g,...override}),false);
  }
});
