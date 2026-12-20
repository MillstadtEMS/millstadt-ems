import { connectMedications } from "./medication-host.mjs";
// Shared by the arcade iframe and the standalone app. Leaving the page
// releases both the listener and any open movie.
const dispose = connectMedications(document);
window.addEventListener("pagehide", (event) => { if (!event.persisted) dispose(); });

import { connectProtocols } from "./protocol-install.mjs";
const closeProtocols = connectProtocols(document);
window.addEventListener("pagehide", (event) => { if (!event.persisted) closeProtocols(); });
