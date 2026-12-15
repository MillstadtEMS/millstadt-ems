import { mathGames } from "./math";
import { thinkGames } from "./think";
import { clinicGames } from "./clinic";
import { wordsGames } from "./words";
import { mapsGames } from "./maps";
import { buildGames } from "./build";
import { teamGames } from "./team";

const firstPuzzles = [
  { id: "shadow", title: "Shadow Match", goal: "Which picture fits the shadow?", win: "You matched every shadow!" },
  { id: "odd", title: "Odd One Out", goal: "Help Patch spot the odd toy at the station.", win: "You spotted all the little differences!" },
  { id: "count", title: "Count Along", goal: "Tap the gear and count with Patch.", win: "You counted all the gear!" },
  { id: "patterns", title: "Pattern Parade", goal: "Finish the EMS station’s toy train.", win: "You finished every pattern!" },
  { id: "size", title: "Small to Tall", goal: "Sort the crew’s toys by size.", win: "Everything is in size order!" },
  { id: "snacks", title: "Snack Share", goal: "Share treats among the rescue pups.", win: "Every pup got a fair share!" },
] as const;

const puzzleQuest = [
  { id: "maze", title: "Puppy Maze", goal: "Guide Patch home after an EMS shift.", win: "Patch is home safe!" },
  { id: "picture", title: "Picture Puzzle", goal: "Put Patch’s rescue photos together.", win: "You put every picture back together!" },
  { id: "missing", title: "What’s Missing?", goal: "Remember the gear. Find what’s gone.", win: "You remembered the missing gear!" },
  { id: "twist", title: "Twist & Fix", goal: "Turn the tiles to fix each EMS picture.", win: "All the pictures are right side up!" },
  { id: "copy", title: "Copy Cat", goal: "Copy the station kitten’s taps.", win: "You copied every sequence!" },
  { id: "route", title: "Route Builder", goal: "Pick arrows, then send 3935 to the flag.", win: "Your directions got 3935 there!" },
] as const;

const rescueCrew = [
  { id: "roads", title: "Rescue Roads", goal: "Turn the road pieces to get 3935 to the flag.", win: "You connected all five roads!" },
  { id: "pack", title: "Pack the Rig", goal: "Solve the clues and load the ambulance.", win: "The crew has all its gear!" },
  { id: "paint", title: "Paint the Rig", goal: "Give our ambulance a brand-new paint job.", win: "Your very own 3935!" },
  { id: "pairs", title: "Gear Pairs", goal: "Flip the cards and match the pictures.", win: "You found every pair!" },
  { id: "call", title: "Practice Call", goal: "Help a pretend 911 dispatcher find you.", win: "You helped the dispatcher understand what happened." },
  { id: "choices", title: "What Would You Do?", goal: "Pick a safe move in five little stories.", win: "You solved all five safety stories!" },
] as const;

const careGames = [...teamGames, ...clinicGames] as const;
export const collections = [
  { id: "first", title: "First puzzles", award: "Puzzle Pal", games: firstPuzzles },
  { id: "quest", title: "Puzzle quest", award: "Puzzle Explorer", games: puzzleQuest },
  { id: "crew", title: "Rescue crew", award: "Rescue Crew All-Star", games: rescueCrew },
  { id: "clinic", title: "Care team", award: "Care Team Reporter", games: careGames },
  { id: "math", title: "Medic math", award: "Number Navigator", games: mathGames },
  { id: "maps", title: "On the road", award: "Map Maker", games: mapsGames },
  { id: "words", title: "Word play", award: "Word Wizard", games: wordsGames },
  { id: "build", title: "Build it", award: "Station Builder", games: buildGames },
  { id: "think", title: "Brain games", award: "Sharp Spotter", games: thinkGames },
] as const;

export const games = [...firstPuzzles, ...puzzleQuest, ...rescueCrew, ...careGames, ...mathGames, ...mapsGames, ...wordsGames, ...buildGames, ...thinkGames];
export type Game = (typeof games)[number];
export type GameId = Game["id"];
export type Collection = (typeof collections)[number];

export function badgeSlug(name: string) {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

export function collectionFor(game: Game) {
  return collections.find(group => group.games.some(g => g.id === game.id))!;
}

export function scoreFor(group: Collection, stars: GameId[]) {
  return group.games.filter(g => stars.includes(g.id)).length;
}

export function readStars(value: string | null): GameId[] {
  const saved = value?.split(",");
  return games.map(game => game.id).filter(id => saved?.includes(id));
}
