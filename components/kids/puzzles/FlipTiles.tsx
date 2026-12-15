"use client";

import PictureBoard from "./PictureBoard";

export default function FlipTiles({ onWin }: { onWin: () => void }) {
  return <PictureBoard mode="turn" onWin={onWin} />;
}
