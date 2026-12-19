import { attachProtocolBridge } from "./protocol-bridge.mjs";
import { showProtocols } from "./protocol-view.mjs";

export function connectProtocols(doc) {
  let current;
  const detach = attachProtocolBridge(doc, (selection) => {
    current?.();
    current = showProtocols(doc, selection, () => {
      current = null;
    });
    return true;
  });
  return () => {
    detach();
    current?.();
  };
}
