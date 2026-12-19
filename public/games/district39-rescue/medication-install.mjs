import { connectMedications } from "./medication-host.mjs";
// Runs only in the public game's standard iframe. Reloading the iframe
// releases both the listener and any open movie.
const dispose = connectMedications(document);
window.addEventListener("pagehide", dispose, { once: true });

import { connectProtocols } from "./protocol-install.mjs";
const closeProtocols = connectProtocols(document);
window.addEventListener("pagehide", closeProtocols, { once: true });
