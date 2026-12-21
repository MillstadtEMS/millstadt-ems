import { connectResponders } from "./selector.mjs";

const disconnect = connectResponders(document);
window.addEventListener("pagehide", (event) => {
  if (!event.persisted) disconnect();
});

// The optional lab stays separate from the signed game and its responder tools.
import("../district-39-lab/menu.mjs")
  .then(({ connectMissionLab }) => connectMissionLab(document))
  .catch(() => console.warn("District 39 mission lab unavailable."));
