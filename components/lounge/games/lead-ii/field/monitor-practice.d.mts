/** Offline practice. Opening again while this document has a monitor is a no-op. */
export function monitorPractice(doc: Document): {
  close(): void;
  command(key: "up" | "down" | "left" | "right" | "ok" | "select" | "back"): void;
  openPocket(side: "left" | "right"): void;
} | undefined;
