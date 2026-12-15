import { gear } from "@/lib/kids/gear";
import { shuffle } from "@/lib/kids/play";

export const crew = ["nurse", "firefighter", "doctor", "police officer"] as const;

const items = gear.map((_,i)=>i);
export const extras = ["water bottle", "pen", "clock", "bell"] as const;
const allItems = items.concat(extras.map((_,i)=>i+items.length));

export const compass = [[2,6], [0,4], [0,2,4,6], [1,3,5,7], [0,1,2,3,4,5,6,7]];

export function newBags(round: number) {
  const order = shuffle([0, 1]);
  return Array.from({length: round+1}, (_, i) => {
    const pictureRule = round === 1 || (round >= 3 && (round+i)%2 === 1);
    const answer = i < 2 ? order[i] : shuffle([0,1])[0];
    const other = i === 0 && round < 3 ? answer : 1 - answer;
    return { pictureRule, picture: pictureRule ? answer : other, number: (pictureRule ? other : answer)+1, answer };
  });
}

export function radioSet(round: number) {
  const pair = round > 2;
  const channel = () => shuffle([0,1,2,3]).slice(0, pair ? 2 : 1);
  const output = [channel()];
  const repeats = shuffle([true, false, false, true, round % 2 === 0, true].slice(0, round+2));
  for (const repeat of repeats) {
    const signal = [...output[output.length-1]];
    if (!repeat) {
      const at = pair ? shuffle([0,1])[0] : 0;
      signal[at] = shuffle([0,1,2,3].filter(id => !signal.includes(id)))[0];
    }
    output.push(signal);
  }
  return output;
}

export function patchSet(round: number) {
  const frames = shuffle([0,1,2]).slice(0,round <= 2 ? 2 : 3);
  const marks = shuffle([0,1,2,3]).slice(0,round === 1 ? 2 : round === 4 ? 4 : 3);
  const patches = shuffle(frames.flatMap(frame => marks.map(mark => ({frame,mark}))));
  return { patches, goal: shuffle(patches)[0] };
}

export function lockerSet(round: number) {
  const tools = shuffle(items).slice(0, round+2);
  const hidden = shuffle(tools).slice(0, [1,2,2,3][round-1]);
  return { tools, hidden };
}

export function searchSet(round: number) {
  const rows = round > 2 ? 3 : 2;
  const cols = round%2 ? 3 : 4;
  const queue = shuffle(items).slice(0, [2,3,3,4][round-1]);
  const shelves = Array.from({length:rows}, (_,i) => i);
  const order = [...shuffle(shelves), ...shuffle(shelves)];
  const goals = queue.map((item,i) => ({ item, row: order[i] }));
  // In later rounds the same tool can appear on two shelves.
  // Each shelf always contains at most one copy of each item.
  const supplies = shelves.flatMap(row => {
    const must = goals.filter(goal => goal.row===row || (round>1 && (goal.row+1)%rows===row)).map(g=>g.item);
    const fillers = shuffle(allItems.filter(id=>!queue.includes(id))).slice(0,cols-must.length);
    return shuffle([...must, ...fillers]);
  });
  return { goals, cols, supplies };
}

export function swapSet(round: number) {
  const guide = shuffle(items).slice(0,[3,4,6,8][round-1]);
  const swapped = [...guide];
  const [a,b] = shuffle(guide.map((_,i)=>i));
  [swapped[b],swapped[a]] = [guide[a],guide[b]];
  return { guide, swapped };
}

export function errandsSet(round: number) {
  const count = round <= 2 ? 2 : 3;
  const people = shuffle(crew.map((_,i)=>i)).slice(0,count);
  const tools = shuffle(items).slice(0,count + Number(round%2===0));
  return { people, tools: shuffle(tools), jobs: people.map((person,i)=>({person,item:tools[i]})) };
}
