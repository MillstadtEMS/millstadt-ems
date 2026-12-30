"use client";

import { useEffect, useState } from "react";

function applyView(next: "auto" | "desktop") {
  if (typeof document === "undefined") return;
  if (next === "desktop") document.documentElement.setAttribute("data-lounge-view", "desktop");
  else document.documentElement.removeAttribute("data-lounge-view");
}

/**
 * "View desktop site" toggle for the lounge.
 *
 * Default behavior: the layout's media queries route phones / tablets
 * into the app-style mobile chrome (bottom tab bar, single-pane
 * Messenger, edge-to-edge cards). If the user explicitly picks
 * "Desktop", we add data-lounge-view="desktop" to <html>, which
 * disables the mobile guardrails defined in app/lounge/layout.tsx
 * and forces a min-width so the rest of the desktop styles fire.
 */
export default function ViewModeToggle() {
  const [view, setView] = useState<"auto" | "desktop">("auto");

  useEffect(() => {
    if (typeof window === "undefined") return;
    let stored: "desktop" | "auto" = "auto";
    try { if (localStorage.getItem("lounge:view") === "desktop") stored = "desktop"; } catch { /* Private browser. */ }
    setView(stored);
    applyView(stored);
  }, []);

  function pick(next: "auto" | "desktop") {
    setView(next);
    applyView(next);
    try { localStorage.setItem("lounge:view", next); } catch { /* ignore */ }
  }

  return (
    <div style={{
      marginTop: 18,
      padding: "10px 12px",
      background: "rgba(255,255,255,0.04)",
      border: "1px solid rgba(255,255,255,0.08)",
      borderRadius: 6,
    }}>
      <div style={{ color: "#becad4", fontSize: 10, fontWeight: 700, letterSpacing: "0.09em", textTransform: "uppercase", marginBottom: 6 }}>
        View mode
      </div>
      <div style={{ display: "flex", gap: 6 }}>
        <button
          type="button"
          aria-pressed={view === "auto"}
          onClick={() => pick("auto")}
          style={pillStyle(view === "auto")}
        >
          Auto
        </button>
        <button
          type="button"
          aria-pressed={view === "desktop"}
          onClick={() => pick("desktop")}
          style={pillStyle(view === "desktop")}
        >
          Desktop
        </button>
      </div>
    </div>
  );
}

function pillStyle(active: boolean): React.CSSProperties {
  return {
    flex: 1,
    padding: "6px 10px",
    borderRadius: 6,
    background: active ? "#ffc640" : "transparent",
    color: active ? "#08121c" : "#becad4",
    border: `1px solid ${active ? "#ffc640" : "rgba(255,255,255,0.12)"}`,
    fontFamily: "inherit",
    fontSize: 12,
    fontWeight: 800,
    letterSpacing: "0.10em",
    textTransform: "uppercase",
    cursor: "pointer",
  };
}
