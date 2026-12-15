import assert from "node:assert/strict";
import test from "node:test";
import { existsSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import JoyScene, { images } from "../components/joyride/JoyScene";
import { cast, DURATION, exits, lines, runner, somersault, traffic } from "../components/joyride/story";

test("the driver and six medics have a complete stop, curb lineup and pursuit", () => {
  assert.equal(new Set(cast).size, 6);
  assert.equal(exits.length, cast.length);
  for (const path of images) assert.ok(existsSync("public" + path));
  const render = (time: number) => renderToStaticMarkup(createElement(JoyScene, { time }));
  for (const t of [0, 4.9, 5.6, 8.9, 10.2, 13.4, 17.2, 21.2, 24.3, 28, 32, DURATION]) {
    assert.doesNotMatch(render(t), /NaN|Infinity|undefined/);
  }
  const curb = render(17.2);
  for (const id of [0, ...cast]) assert.equal(curb.split('data-joy-actor="' + id + '"').length, 2);
  assert.match(curb, /On the curb/);
  const chase = render(28);
  assert.doesNotMatch(chase, /data-joy-actor="0"/);
  for (const id of cast) assert.match(chase, new RegExp('data-joy-actor="' + id + '"'));
  assert.match(chase, /AMBULANCE BACK!/);
  for (let i=0; i<lines.length; i++) {
    const line=lines[i];
    assert.ok(line.end - line.start >= 1.6);
    assert.ok(line.end <= (lines[i+1]?.start ?? DURATION));
  }
});

test("the tow stays coupled, police follow and the whole crew runs left", () => {
  assert.ok(traffic(5.6).door > .95 && traffic(24.2).door > .95);
  assert.equal(traffic(25.5).door, 0);
  for (let t=22.5; t<=DURATION; t+=1/24) {
    const {tow,ambo,police,lift} = traffic(t);
    assert.ok(Math.abs(ambo-tow-350)<1e-6);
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
