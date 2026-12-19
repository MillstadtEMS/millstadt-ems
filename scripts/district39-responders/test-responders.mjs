import assert from "node:assert/strict";
import { RESPONDERS, normalizeResponder, responderSpec, drawResponderHead, responderChoices } from "../../public/games/district39-responders/responders.mjs";

assert(Math.abs(RESPONDERS.ethan.height - 6 * .3048) < 1e-9);
assert(Math.abs(RESPONDERS.emma.height - 5.5 * .3048) < 1e-9);
assert.deepEqual(normalizeResponder({sex:"male",height:"short",skin:5}),{identity:"ethan",sex:"male"});
assert.deepEqual(normalizeResponder({sex:"female",height:"tall",skin:0}),{identity:"emma",sex:"female"});
assert.deepEqual(normalizeResponder({identity:"emma",sex:"male"}),{identity:"emma",sex:"female"});
assert.equal(normalizeResponder({identity:"arbitrary"}),null);
assert.equal(normalizeResponder(null),null);
assert.equal(responderSpec({identity:"ethan"}).name,"Ethan");
assert.equal(responderSpec({identity:"emma"}).name,"Emma");

class V {
  constructor(x,y,z) { this.x=x; this.y=y; this.z=z; }
}

function geometry(id) {
  const calls = [];
  const builder = Object.fromEntries(["shape","oval","band"].map(method=>[method,(...args)=>{
    const check = value => {
      if (Array.isArray(value)) value.forEach(check);
      else if (typeof value==="object") Object.values(value).forEach(check);
      else assert(Number.isFinite(value));
    };
    args.forEach(check);
    calls.push([method,...args]);
  }]));
  drawResponderHead(builder,{identity:id},V);
  return calls;
}
const male=geometry("ethan"), female=geometry("emma");
assert.notDeepEqual(male,female);
assert(male.some(c=>c[1]===RESPONDERS.ethan.eyes));
assert(female.some(c=>c[1]===RESPONDERS.emma.eyes));
assert(female.some(c=>c[0]==="oval"&&c[4]<-.16), "Jen has a visible ponytail");
assert(male.every(c=>c[0]!=="oval"||c[4]>-.16), "Kenny has cropped rear hair");
const html=responderChoices({ethan:"ethan.webp",emma:"emma.webp"});
assert.equal((html.match(/data-choice="identity"/g)||[]).length,2);
assert(!/data-choice="(?:skin|height|sex)"|>Kenny<|>Jen</.test(html));
assert.match(html,/Ethan/);
assert.match(html,/Emma/);
console.log("PASS two fixed characters, real heights, migration, fictional display names, distinct geometry and two-option chooser");
