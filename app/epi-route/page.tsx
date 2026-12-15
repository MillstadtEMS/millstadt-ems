import { connection } from "next/server";
import { boardsAvailable } from "@/lib/ems-arcade/board-store";
import { GAME_NAME } from "@/lib/epi-route/config";
import { words } from "@/components/epi-route/words";
import RouteGame from "@/components/epi-route/RouteGame";

export const metadata = {
  title: GAME_NAME,
  description: words.intro,
};

export default async function Page() {
  await connection();
  return <RouteGame boards={boardsAvailable()} />;
}
