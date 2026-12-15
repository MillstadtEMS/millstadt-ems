import assert from "node:assert/strict";
import test from "node:test";
import { existsSync, readdirSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import JoyScene, { images } from "../components/joyride/JoyScene";
import { backedIn, cast, coupled, DURATION, elf, exits, grinch, lead, lines, partner, runner, somersault, towWidth, traffic } from "../components/joyride/story";

const render = (time: number) => renderToStaticMarkup(createElement(JoyScene, { time }));
const poseAt = (markup: string, id: number) => {
  const hits = Array.from(markup.matchAll(new RegExp(`data-joy-actor="${id}" data-pose="([^"]+)"`, "g")));
  assert.equal(hits.length, 1, "expected one appearance for " + id);
  return hits[0][1];
};

test("two officers share the stop and five medics make the curb and chase", () => {
  assert.deepEqual(cast, [6, 2, 5, 1, 3]);
  assert.equal(exits.length, cast.length);
  assert.equal(DURATION, 35.7);
  assert.deepEqual(lines.filter(l => l.by === "Officer").map(l => [l.id, l.text]), [
    [lead, "3935! Pull over!"], [partner, "How many of you are in there?"],
    [lead, "All five of you. On the curb."], [partner, "So’s the ambulance. It gets a ride."],
  ]);
  for (const id of [lead, partner]) {
    assert.equal(poseAt(render(3),id), "cab");
    assert.equal(poseAt(render(6.5),id), "walk");
    assert.equal(poseAt(render(28),id), "cab");
  }
  for (const id of [1,2,5]) assert.equal(poseAt(render(2),id), "ride");
  exits.forEach((time,i) => {
    assert.equal(poseAt(render(time),cast[i]), "exit");
    assert.match(render(time+.3), new RegExp(`data-joy-actor="${partner}" data-pose="count" data-frame="${12+i}"`));
  });
  assert.equal(poseAt(render(11),lead),"ticket");
  assert.equal(poseAt(render(16),lead),"point");
  assert.equal(poseAt(render(16),partner),"hips");
  assert.equal(poseAt(render(23.4),partner),"point");
  const curb=render(17.2), chase=render(28);
  for (const id of cast) {
    assert.equal(poseAt(curb,id), "sit");
    assert.equal(poseAt(chase,id), "run");
  }
  assert.match(curb, /On the curb/);
  assert.match(chase, /AMBULANCE BACK!/);
  assert.equal(poseAt(render(34),grinch), "peek");
  assert.ok(images.includes("/images/winter/gift-thief/peek.webp"));
  assert.ok(!images.includes("/images/winter/grinch.webp"));
  assert.match(render(34), /little ambulance too!/);
  for (let i=0; i<lines.length; i++) {
    const line=lines[i];
    assert.ok(line.end - line.start >= 1.6);
    assert.ok(line.end <= (lines[i+1]?.start ?? DURATION));
  }
});

test("all illustrated frames are reachable, preloaded and deterministic when seeking", () => {
  const paths = new Set<string>(), frames = new Map<number, Set<number>>();
  const dir = "/images/winter/kit/joyride/";
  for (const file of readdirSync("public"+dir)) {
    if (!file.startsWith(".")) assert.ok(file.endsWith(".webp") && images.includes(dir+file),file);
  }
  for (let tenth=0; tenth<=357; tenth++) {
    const t=tenth/10, svg=render(t);
    assert.ok(!/NaN|Infinity|undefined|hanging|director/i.test(svg), "invalid art at "+t);
    for (const id of [lead,partner,...cast]) poseAt(svg,id);
    for (const [,src] of svg.matchAll(/<image[^>]+href="(.*?)"/g)) paths.add(src);
    for (const [,id,,index] of svg.matchAll(/data-joy-actor="(\d+)" data-pose="(\w+)" data-frame="(\d+)"/g)) {
      if (!frames.has(+id)) frames.set(+id,new Set());
      frames.get(+id)!.add(+index);
    }
  }
  assert.deepEqual(paths,new Set(images));
  assert.equal(frames.get(elf)?.size,8);
  assert.equal(frames.get(grinch)?.size,4);
  for (const src of paths) assert.ok(existsSync("public"+src),src);
  for (const id of [lead,partner,...cast]) {
    const count=id===partner?17:id===6 || id===3 ? 8 : 12;
    assert.deepEqual(frames.get(id),new Set(Array.from({length:count},(_,i)=>i)), "poses for "+id);
  }
  const expected=render(9.3);
  render(35.7);
  render(0);
  assert.equal(render(9.3),expected);
});

test("wrecker backs in and the elf clips the chain before the lift", () => {
  for (let t=18.08; t<backedIn; t+=.1) {
    assert.ok(traffic(t).tow < traffic(t+.1).tow);
    assert.match(render(t), /data-tow-view="4" data-tow-phase="reverse"/);
  }
  assert.equal(poseAt(render(19.6),elf),"climb");
  assert.equal(poseAt(render(20.1),elf),"run");
  assert.equal(poseAt(render(20.8),elf),"reach");
  assert.equal(poseAt(render(coupled),elf),"attach");
  assert.equal(traffic(coupled).lift,0);
  assert.equal(poseAt(render(22.8),elf),"return");
  assert.equal(poseAt(render(24.5),elf),"stand");
  assert.doesNotMatch(render(coupled-.01),/data-coupled/);
  assert.match(render(coupled),/data-coupled="true"/);
  assert.equal(traffic(24.59).tow,traffic(backedIn).tow);
  assert.equal(traffic(24.59).cab,0);
});

test("the tow stays coupled, police follow and the whole crew runs left", () => {
  assert.ok(traffic(5.6).door > .95 && traffic(24.2).door > .95);
  assert.equal(traffic(25.5).door, 0);
  for (let t=22.5; t<=DURATION; t+=1/24) {
    const {tow,ambo,police,lift} = traffic(t);
    assert.ok(Math.abs(ambo-tow-towWidth)<1e-6);
    assert.equal(lift, 1);
    assert.ok(police > ambo+420);
    if (t>=27.5) for (let i=0;i<cast.length;i++) assert.ok(runner(t+.1,i).x < runner(t,i).x);
  }
});

test("front and back flips each open for a planted landing", () => {
  for (const sign of [-1,1] as const) {
    const pose = (u:number) => somersault(u,sign);
    assert.equal(pose(0).lift,0);
    assert.equal(pose(.5).tuck,1);
    assert.equal(pose(.5).lift,1);
    assert.ok(Math.abs(pose(.6).angle-pose(.4).angle)>Math.abs(pose(.2).angle));
    assert.equal(pose(1).angle,sign*360);
    assert.equal(pose(1).tuck,0);
    assert.equal(pose(1).lift,0);
  }
});

test("Joyride keeps fixed alternating lenses when the opposite bank brightens", () => {
  const sample = (time: number) => {
    const frame = renderToStaticMarkup(createElement(JoyScene, { time }));
    const lamps = Array.from(frame.matchAll(/data-lens="(red|blue)"/g), m => m[1]);
    const pulses = Array.from(frame.matchAll(/data-flash="(red|blue)" opacity="([^"]+)"/g));
    assert.deepEqual(lamps, ["red", "blue", "red", "blue", "red", "blue"]);
    assert.deepEqual(pulses.map(m => m[1]), lamps);
    return pulses.map(m => Number(m[2]));
  };
  const red = sample(10);
  const blue = sample(10.8);
  for (let i = 0; i < red.length; i++) {
    assert.ok(i % 2 === 0 ? red[i] > blue[i] : red[i] < blue[i]);
  }
});
