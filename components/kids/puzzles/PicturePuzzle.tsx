"use client";

import PictureBoard from "./PictureBoard";

export default function PicturePuzzle({ onWin }: { onWin: () => void }) {
  return <PictureBoard mode="swap" onWin={onWin} />;
}
