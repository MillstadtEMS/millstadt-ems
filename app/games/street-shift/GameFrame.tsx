"use client";

import { useEffect, useRef } from "react";

const game = "/games/street-shift/index.html";
const startingPoints = new Set([
  "#west-laurel", "#laurel-mill", "#south-main", "#west-white",
  "#calls", "#protocols", "#response", "#pool", "#pool-gate", "#pool-deck", "#backroads", "#weather", "#arch", "#tiller", "#ems-laurel", "#ems-breese", "#ems-alley",
  "#imbs-station", "#roachtown", "#roenicke", "#nollmann", "#sunflower", "#north-163", "#floraville",
  "#ladder-evergreen", "#ladder-tower", "#ladder-station", "#holiday-lights", "#tow-cargo", "#tow-bbq", "#firehouse", "#firehouse-white",
  "#white-stop", "#josiah-stop", "#adderly-stop", "#josiah", "#rocket-park", "#ballfields", "#lake-audrey",
  "#evergreen", "#benham", "#trails", "#coronation", "#elm-park", "#east-laurel", "#158-in",
  "#158-back", "#alpine", "#kropp", "#circle-k", "#four-way", "#east-white", "#caseys",
]);

export default function GameFrame() {
  const frame = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    const element = frame.current;
    if (!element) return;

    function syncStart() {
      // An early effect may run on about:blank. The load handler covers that
      // case, and the initial call covers a game cached before hydration.
      const location = element?.contentWindow?.location;
      if (location?.pathname !== game) return;
      const hash = window.location.hash;
      const start = startingPoints.has(hash) || /^#drive-(?:M39(?:25|26|35)|391[012789]|3999|utv|engine32|vintage|cybertruck|models|modelx|modely|roadster|cyberquad|golfcart|f550|ram)$/.test(hash) || /^#visit-[a-z0-9-]{1,70}$/.test(hash) ? hash : "";
      if (location.hash !== start) {
        // Use the game's hashchange handler without adding a second Back step.
        location.replace(game + start);
      }
      element?.focus({ preventScroll: true });
    }

    element.addEventListener("load", syncStart);
    window.addEventListener("hashchange", syncStart);
    syncStart();
    return () => {
      element.removeEventListener("load", syncStart);
      window.removeEventListener("hashchange", syncStart);
    };
  }, []);

  return (
    <div
      className="fixed inset-0 h-dvh overflow-hidden bg-[#0b2630]"
      style={{
        padding: "env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)",
      }}
    >
      <iframe
        ref={frame}
        title="Street Shift"
        src={game}
        className="block h-full w-full border-0"
        allow="gamepad; fullscreen; accelerometer 'self'; gyroscope 'self'"
      />
    </div>
  );
}
