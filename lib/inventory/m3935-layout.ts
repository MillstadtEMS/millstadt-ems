// This layer is shared with the native web view. Keep it separate from the
// verified photo archive. It must never move a pin relative to its photograph.
export const m3935Layout = `
/* M3935 responsive layout */
@container (max-width: 640px) {
  #stage:not(.map) #photo:has(.dot[data-do$=":d4"]) ~ #lens {
    left: 9px;
    right: auto;
  }
}
#rounds .rdTeach details:not([open]) > a { display: none }
#rounds .rdTeach details[open] > a {
  display: block;
  max-width: 100%;
  white-space: normal;
  overflow-wrap: anywhere;
}
@media (max-width: 488px) {
  #rounds .rdProgress { flex-shrink: 1; text-align: center; line-height: 1.25 }
}
@media (max-width: 850px) {
  #workspace .filters select, #workspace textarea { font-size: 16px }
}
`;

export function applyLayout(resource: string, bytes: Buffer) {
  if (resource === "style.css" || resource === "viewer/style.css") {
    return Buffer.concat([bytes, Buffer.from(m3935Layout)]);
  }
  // The viewer and checklist use the full viewport, including modal dialogs.
  // Let the browser exclude system cutouts and home indicators from it.
  if (resource === "index.html" || resource === "viewer/index.html") {
    return Buffer.from(bytes.toString("utf8").replace(",viewport-fit=cover", ""));
  }
  return bytes;
}
