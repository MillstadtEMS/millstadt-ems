import { CASE_REPLAYS, startCaseReplay } from "./watch-cases.mjs";
import { REPLAYS, startReplay } from "./rescue-replay.mjs";
import { getPracticeHomes } from "./rescue-homes.mjs";
const params = new URLSearchParams(location.search),
  id = params.get("scene"),
  homeId = params.get("home");
const root = document.querySelector("#replay");
if (CASE_REPLAYS.some((s) => s.id === id)) {
  const dispose = startCaseReplay(root, id);
  window.addEventListener("pagehide", () => dispose(), { once: true });
} else if (
  REPLAYS.some((s) => s.id === id) &&
  (!homeId || getPracticeHomes().some((h) => h.id === homeId))
) {
  const dispose = startReplay(root, id, homeId ? { homeId } : {});
  window.addEventListener("pagehide", () => dispose(), { once: true });
} else root.textContent = "This scene is unavailable. Return to the list to choose another.";
