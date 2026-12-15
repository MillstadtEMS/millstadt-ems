import { test } from "node:test";
import assert from "node:assert/strict";
import { newGame, step } from "../lib/lounge/games/medic-munch/engine";
import { Locker } from "../components/lounge/games/medic-munch/device";

test("one checkpoint per staff member, no stale score replay and offline retry uses original owner", async () => {
  const store:Record<string,string>={};
  const prior=Object.getOwnPropertyDescriptor(globalThis,"localStorage");
  const previousFetch=globalThis.fetch;
  Object.defineProperty(globalThis,"localStorage",{configurable:true,value:Object.assign(store,{
    setItem(k:string,v:string){store[k]=v;},getItem(k:string){return store[k]??null;},removeItem(k:string){delete store[k];},
  })});
  try {
    const a=new Locker("alpha");
    const b=new Locker("bravo");
    const run={game:newGame(),id:"e2d1bb94-fb22-423a-ba26-3738a66f337a"};
    for(let i=0;i<90;i++)step(run.game);
    a.checkpoint(run);
    a.set("mute","1");
    assert.equal(b.snapshot(),null);
    assert.equal(b.get("mute"),null);
    for(let i=0;i<120;i++)step(run.game);
    a.checkpoint(run);
    assert.equal(new Locker("alpha").snapshot()?.game.ticks,210);
    for(let i=0;i<5000 && run.game.phase!=="over";i++)step(run.game);
    a.finish(run);
    assert.equal(a.snapshot(),null);
    assert.equal(a.pending().length,1);
    assert.equal(b.pending().length,0);
    let attempts=0;
    globalThis.fetch=async(_,options)=>{
      const payload=JSON.parse(String(options?.body));
      assert.deepEqual(Object.keys(payload).sort(),["durationMs","eaten","heldBy","level","owner","runId","score"]);
      assert.equal(payload.owner,"alpha");
      assert.equal(payload.runId,run.id);
      attempts++;
      if(attempts===1) throw new Error("Offline");
      return attempts===2?Response.json({error:"auth"},{status:401}):Response.json({ok:true});
    };
    await b.drain();
    assert.equal(attempts,0);
    await a.drain();
    const back=new Locker("alpha");
    await back.drain();
    assert.equal(back.pending().length,1);
    await Promise.all([back.drain(),back.drain()]);
    assert.equal(back.pending().length,0);
    assert.equal(attempts,3);
  } finally {
    if(prior) Object.defineProperty(globalThis,"localStorage",prior);
    else Reflect.deleteProperty(globalThis,"localStorage");
    globalThis.fetch=previousFetch;
  }
});
