import { GAME_NAME } from "@/lib/epi-route/config";
import { words } from "@/components/epi-route/words";
import RouteGame from "@/components/epi-route/RouteGame";

export const metadata = {
  title: GAME_NAME,
  description: words.intro,
};

export default function Page() {
  return <RouteGame />;
}
