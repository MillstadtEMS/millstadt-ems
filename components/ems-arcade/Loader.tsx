"use client";
import { extra } from "@/components/ems-arcade/copy";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useWinterTheme } from "@/lib/seasonal/useWinterTheme";
import type { Game } from "@/lib/ems-arcade/rules";
import Brand from "./Brand";

function Loading() {
  return (
    <Link href="/games" style={{ display: "block", width: 88, margin: "30vh auto", textAlign: "center" }}>
      <Brand />
      {extra.arcade}
    </Link>
  );
}
const Play = dynamic(() => import("./Play"), { ssr: false, loading: Loading });
export default function Loader({ game, initialWinter, boards }: { game: Game; initialWinter: boolean; boards: boolean }) {
  const winter = useWinterTheme(initialWinter);
  return <Play boards={boards} game={game} winter={winter} />;
}
