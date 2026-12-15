import { strict as assert } from "node:assert";
import { thinkGames } from "../lib/kids/think";
import {
  compass, newBags, radioSet, patchSet, lockerSet, searchSet, swapSet, errandsSet
} from "../components/kids/town/think/levels";

assert.equal(new Set(thinkGames.map(game=>game.id)).size, 8);
for (const arrows of compass) {
  for (const dir of arrows) assert(arrows.includes((dir+4)%8));
}

for (let round = 1; round<=4; round++) {
  for (let n = 0; n<250; n++) {
    const bags = newBags(round);
    for (const bag of bags) {
      assert.equal(bag.answer, bag.pictureRule ? bag.picture : bag.number-1);
    }
    assert.equal(new Set(bags.map(b=>b.answer)).size, 2);
    assert.equal(new Set(bags.map(b=>b.pictureRule)).size, round>2 ? 2 : 1);

    const radio = radioSet(round);
    const repeats = radio.slice(1).map((signal,i)=>signal.join()===radio[i].join());
    assert(repeats.includes(true) && repeats.includes(false));
    assert(radio.every(signal => signal.length === (round>2 ? 2 : 1)));

    const { patches, goal } = patchSet(round);
    assert.equal(patches.filter(p=>p.frame===goal.frame && p.mark===goal.mark).length, 1);
    assert(patches.some(p=>p.frame===goal.frame && p.mark!==goal.mark));
    assert(patches.some(p=>p.frame!==goal.frame && p.mark===goal.mark));

    const lockers = lockerSet(round);
    for (const target of lockers.hidden) {
      assert.equal(lockers.tools.filter(item=>item===target).length,1);
    }
    assert.equal(new Set(lockers.hidden).size,lockers.hidden.length);

    const { goals, cols, supplies } = searchSet(round);
    assert.equal(supplies.length, cols*(round>2 ? 3 : 2));
    assert.equal(new Set(goals.map(g=>g.item)).size, goals.length);
    for (const {item,row} of goals) {
      assert.equal(supplies.filter((v,i)=>v===item && Math.floor(i/cols)===row).length,1);
      assert.equal(supplies.filter(v=>v===item).length,round>1 ? 2 : 1);
    }

    const { guide, swapped } = swapSet(round);
    assert.equal(swapped.filter((item,i)=>item!==guide[i]).length, 2);
    assert.deepEqual([...swapped].sort(), [...guide].sort());

    const { jobs, tools, people } = errandsSet(round);
    assert.equal(new Set(jobs.map(job=>job.item)).size,people.length);
    assert.equal(new Set(jobs.map(job=>job.person)).size,people.length);
    for (const job of jobs) assert(tools.includes(job.item) && people.includes(job.person));
  }
}
console.log("33 attention and memory rounds passed with 1,000 randomized sets and all compass directions.");
