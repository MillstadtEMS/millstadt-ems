export const games = [
  { id: "roads", title: "Rescue Roads", goal: "Turn the road pieces to get 3935 to the flag.", win: "You connected all five roads!" },
  { id: "pack", title: "Pack the Rig", goal: "Solve the clues and load the ambulance.", win: "The crew has all its gear!" },
  { id: "paint", title: "Paint the Rig", goal: "Give our ambulance a brand-new paint job.", win: "Your very own 3935!" },
  { id: "pairs", title: "Gear Pairs", goal: "Flip the cards and match the pictures.", win: "You found every pair!" },
  { id: "call", title: "Practice Call", goal: "Help a pretend 911 dispatcher find you.", win: "You helped the dispatcher understand what happened." },
  { id: "choices", title: "What Would You Do?", goal: "Pick a safe move in five little stories.", win: "You solved all five safety stories!" },
] as const;

export type Game = (typeof games)[number];
export type GameId = Game["id"];
export const arcadeAward = "Rescue Crew All-Star";
export const awardLink = "/kids-club/badge/rescue-crew-all-star";

export function readStars(value: string | null): GameId[] {
  const saved = value?.split(",");
  return games.map(game => game.id).filter(id => saved?.includes(id));
}
