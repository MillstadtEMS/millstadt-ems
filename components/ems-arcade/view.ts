export type View = {
  w: number;
  h: number;
  t: number;
  endTime: number;
  winter: boolean;
  reduced: boolean;
  crew: number;
  crewAge?: number;
  best: number;
  rival: { score: number; name: string } | null;
};
