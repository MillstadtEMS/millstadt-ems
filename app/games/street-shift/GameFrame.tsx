"use client";

import { useEffect, useRef } from "react";

const game = "/games/street-shift/index.html";
const startingPoints = new Set([
  "#weather-clear", "#weather-cloudy", "#weather-rain", "#weather-thunderstorm", "#weather-snow",
  "#weather-ice", "#weather-flood",
  "#weather-blizzard", "#weather-fog", "#weather-hail", "#weather-heatwave", "#weather-tornado", "#weather-earthquake",
  "#west-laurel", "#laurel-mill", "#south-main", "#west-white",
  "#calls", "#protocols", "#ten-eight", "#ten-eight-360", "#response", "#pool", "#zion-playground", "#pool-gate", "#pool-deck", "#backroads", "#weather", "#arch", "#drone", "#tiller", "#ems-laurel", "#ems-breese", "#ems-alley",
  "#imbs-station", "#roachtown", "#roenicke", "#nollmann", "#sunflower", "#north-163", "#floraville",
  "#ladder-evergreen", "#ladder-tower", "#ladder-station", "#holiday-lights", "#tow-cargo", "#tow-bbq", "#firehouse", "#firehouse-white",
  "#white-stop", "#josiah-stop", "#adderly-stop", "#josiah", "#rocket-park", "#ballfields", "#lake-audrey",
  "#evergreen", "#benham", "#trails", "#coronation", "#elm-park", "#elm-junction", "#elm-courts", "#east-laurel", "#158-in",
  "#158-back", "#alpine", "#kropp", "#circle-k", "#four-way", "#east-white", "#caseys",
]);

// Keep these bounded patterns in sync with the game's vehicle and rural menus.
// Only the game can resolve the number to an available exercise.
function supportedStart(hash: string) {
  return startingPoints.has(hash)
    || /^#backroads-(?:0|[1-9][0-9]{0,3})$/.test(hash)
    || /^#drive-(?:M39(?:25|26|35)|391[012789]|3999|utv|engine32|vintage|cybertruck|models|modelx|modely|roadster|cyberquad|golfcart|lifted|buggy|mower|f550|ram|police|mpd(?:-silver|-blue)?)$/.test(hash)
    || /^#visit-[a-z0-9-]{1,70}$/.test(hash);
}

function singleUse(hash: string) {
  return hash === "#weather-tornado" || hash === "#weather-earthquake";
}

export default function GameFrame() {
  const frame = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    const element = frame.current;
    if (!element) return;

    // Safari reports zero safe-area insets inside an iframe. Measure them
    // on its host, while the game canvas itself fills the entire viewport.
    function syncInsets() {
      const host = element?.parentElement;
      const gameRoot = element?.contentDocument?.documentElement;
      if (!host || !gameRoot) return;
      const style = window.getComputedStyle(host);
      for (const edge of ["top", "right", "bottom", "left"]) {
        const name = "--ss-safe-" + edge;
        const inset = style.getPropertyValue(name).trim();
        if (inset) gameRoot.style.setProperty(name, inset);
      }
    }

    function syncStart() {
      // An early effect may run on about:blank. The load handler covers that
      // case, and the initial call covers a game cached before hydration.
      const location = element?.contentWindow?.location;
      if (location?.pathname !== game) return;
      syncInsets();
      const hash = window.location.hash;
      // The game removes a destructive simulation's fragment after launch.
      // Consume it on the outer page too, so Refresh cannot repeat the event.
      // A second effect or load can run before the game reads its own hash.
      if (!hash && singleUse(location.hash)) return;
      const start = supportedStart(hash) ? hash : "";
      if (singleUse(start)) {
        window.history.replaceState(window.history.state, "", window.location.href.split("#")[0]);
      }
      if (location.hash !== start) {
        // Use the game's hashchange handler without adding a second Back step.
        location.replace(game + start);
      }
      element?.focus({ preventScroll: true });
    }

    element.addEventListener("load", syncStart);
    window.addEventListener("hashchange", syncStart);
    window.addEventListener("resize", syncInsets);
    syncStart();
    return () => {
      element.removeEventListener("load", syncStart);
      window.removeEventListener("hashchange", syncStart);
      window.removeEventListener("resize", syncInsets);
    };
  }, []);

  return (
    <div
      className="fixed inset-0 h-dvh overflow-hidden bg-[#0F223D]"
      style={{
        "--ss-safe-top": "env(safe-area-inset-top, 0px)",
        "--ss-safe-right": "env(safe-area-inset-right, 0px)",
        "--ss-safe-bottom": "env(safe-area-inset-bottom, 0px)",
        "--ss-safe-left": "env(safe-area-inset-left, 0px)",
      } as React.CSSProperties}
    >
      <iframe
        ref={frame}
        title="District 39: Emergency Response"
        src={game}
        className="block h-full w-full border-0"
        allow="gamepad; fullscreen; accelerometer 'self'; gyroscope 'self'"
      />
    </div>
  );
}
