import { PROTOCOLS } from "./protocol-index.mjs";
import { showProtocols } from "./protocol-view.mjs";
const topic = new URLSearchParams(location.search).get("topic");
const item = PROTOCOLS.find((p) => p.id === topic);
showProtocols(
  document,
  item ? { ...item, collection: item.doc, startPage: item.pages[0], library: false } : { library: true },
  () => {
    if (parent === window) location.replace("/games/emergency-response-39#protocols");
    else parent.postMessage({ type: "district39-protocol-exit" }, location.origin);
  },
);
