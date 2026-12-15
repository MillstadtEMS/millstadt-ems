"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { Trophy } from "lucide-react";
import type { BoardGame } from "@/lib/ems-arcade/rules";
import { words } from "./copy";

// Keep network traffic and score dialogs out of the game loop. The server
// decides whether these controls can be mounted at all.
const Standings = dynamic(() => import("./Boards").then(m => m.Standings), { ssr: false });
export const PostScore = dynamic(() => import("./Boards").then(m => m.ScoreOffer), { ssr: false });

export function BoardButton({ game }: { game: BoardGame }) {
  const [open, setOpen] = useState(false);
  return <>
    <button type="button" aria-label={words.board} aria-haspopup="dialog" title={words.board}
      onClick={() => setOpen(true)}>
      <Trophy size={20} aria-hidden />
      {game === "epi-route" && words.board}
    </button>
    {open && <Standings game={game} close={() => setOpen(false)} />}
  </>;
}
