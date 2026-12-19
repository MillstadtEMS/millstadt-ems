import { connectResponders } from "./selector.mjs";

const disconnect = connectResponders(document);
window.addEventListener("pagehide", (event) => {
  if (!event.persisted) disconnect();
});
