"use client";

import { useEffect, useRef } from "react";

const game = "/games/street-shift/index.html";
const rescueHash = "#rescue-shift";
const startingPoints = new Set([
  "#skills",
  "#weather-clear", "#weather-cloudy", "#weather-rain", "#weather-thunderstorm", "#weather-snow",
  "#weather-ice", "#weather-flood",
  "#weather-blizzard", "#weather-fog", "#weather-hail", "#weather-heatwave", "#weather-tornado", "#weather-earthquake",
  "#weather-clear-summer", "#park-route", "#lakes", "#lake-audrey-boat", "#polk-lawns",
  "#trash-day", "#village-crew", "#township-crew",
  "#plow-yard", "#recycling-day", "#custom-trucks",
  "#tesla-ambulance", "#tesla-patient", "#tesla-plaid", "#tesla-ride",
  "#tesla-menu", "#tesla-transport", "#tesla-approach",
  "#snowplow", "#plow-roads", "#plow-lots",
  "#air-methods", "#martys-cobra", "#cobra",
  "#service-ride", "#service-xl", "#service-cybercab", "#service-cybertaxi",
  "#service-eats", "#service-dash", "#service-furniture", "#service-tools",
  "#service-parcel", "#service-grocery", "#service-flowers", "#service-bakery",
  "#everyday-cars", "#muscle-cars", "#eleanor", "#roadrunner-426", "#roadrunner-440",
  "#west-laurel", "#laurel-mill", "#south-main", "#west-white",
  "#calls", "#protocols", "#ten-eight", "#ten-eight-360", "#response", "#pool", "#zion-playground", "#pool-gate", "#pool-deck", "#backroads", "#weather", "#drone", "#ems-laurel", "#ems-breese", "#ems-alley",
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
    || /^#drive-(?:M39(?:25|26|35)|391[012789]|3999|utv|engine32|vintage|cybertruck|models|modelx|modely|roadster|cyberquad|golfcart|lifted|buggy|mower|f550|ram|teslamedic|teslamd|police|mpd(?:-silver|-blue)?)$/.test(hash)
    || /^#practice-(?:welfare|witness|doorCheck|alarmCheck|waterLeak|garageImpact|plantFire|blockFire|houseFire|minibike|crewCheck|crash|cat|fire|trapped|roof|mayday|extrication|barrier|rollover|plane|water|speed|bank|ground|air|bag|load|ankle|laceration)$/.test(hash)
    || /^#patrol-(?:police|mpd(?:-silver|-blue)?)$/.test(hash)
    || /^#visit-[a-z0-9-]{1,70}$/.test(hash);
}

function singleUse(hash: string) {
  return hash === "#weather-tornado" || hash === "#weather-earthquake";
}

export default function GameFrame({ packagedRescue = false }: { packagedRescue?: boolean } = {}) {
  const frame = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    const rescue = packagedRescue ? "/games/street-shift/rescue-shift.html" : "/games/district39-rescue/index.html";
    const element = frame.current;
    if (!element) return;

    // The two modes share one iframe. Leaving a mode releases its controller,
    // audio and rendering loops before the next mode starts.
    let observing: Document | null = null;
    let observer: MutationObserver | null = null;
    let fromMenu = false;
    function detachMenu() {
      observer?.disconnect();
      observer = null;
      observing?.getElementById("district39-rescue-launch")?.remove();
      observing = null;
    }

    function attachMenu(doc: Document) {
      if (doc === observing) return;
      detachMenu();
      const sheet = doc.getElementById("sheet");
      if (!sheet) return;
      observing = doc;
      if (!doc.getElementById("district39-medication-bridge")) {
        const moduleScript = doc.createElement("script");
        moduleScript.id = "district39-medication-bridge";
        moduleScript.type = "module";
        moduleScript.src = "/games/district39-rescue/medication-install.mjs";
        doc.head.append(moduleScript);
      }
      if (!doc.getElementById("district39-responder-bridge")) {
        const moduleScript = doc.createElement("script");
        moduleScript.id = "district39-responder-bridge";
        moduleScript.type = "module";
        moduleScript.src = "/games/district39-responders/entry.mjs";
        doc.head.append(moduleScript);
      }
      function refresh() {
        if (!sheet || sheet.querySelector("#district39-rescue-launch")) return;
        // The signed game rebuilds the Dispatch and Pause sheets on demand.
        const dispatch = sheet.querySelector('[data-rescue="random"]');
        const desk = sheet.querySelector('[data-rescue="practice-room"]');
        const anchor = desk ?? dispatch ?? sheet.querySelector('[data-action="calls"]') ?? sheet.querySelector('[data-action="call-list"]');
        if (!anchor) return;
        const launch = doc.createElement("button");
        launch.type = "button";
        launch.id = "district39-rescue-launch";
        launch.className = desk ? "quick-call" : dispatch ? "accept-call" : "shift-run";
        const label = doc.createElement("span");
        label.textContent = "Rescue shift";
        const note = doc.createElement("small");
        note.textContent = "House fires · Water tower · ARCH · Airway challenge · Opens a new shift";
        label.append(note);
        const arrow = doc.createElement("b");
        arrow.textContent = "→";
        arrow.setAttribute("aria-hidden", "true");
        if (desk) launch.textContent = "Start a Rescue shift";
        else launch.append(label, arrow);
        launch.addEventListener("click", (event) => {
          event.preventDefault();
          event.stopPropagation();
          fromMenu = true;
          window.location.hash = rescueHash;
        });
        anchor.after(launch);
      }
      observer = new MutationObserver(refresh);
      observer.observe(sheet, { childList: true, subtree: true });
      refresh();
    }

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
      if (!location) return;
      const hash = window.location.hash;
      if (hash === rescueHash) {
        detachMenu();
        if (location.pathname !== rescue) {
          location.replace(rescue);
        } else {
          syncInsets();
          element?.focus({ preventScroll: true });
        }
        return;
      }
      fromMenu = false;
      if (location.pathname === rescue) {
        location.replace(game + (supportedStart(hash) ? hash : ""));
        return;
      }
      if (location.pathname !== game) return;
      if (element?.contentDocument) attachMenu(element.contentDocument);
      syncInsets();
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

    function syncUnit(event: MessageEvent) {
      const source = element?.contentWindow;
      if (!source || event.source !== source || event.origin !== window.location.origin ||
          event.data?.type !== "district39-unit" || source.location.pathname !== game) return;
      const { hash, previous } = event.data;
      if (typeof hash !== "string" || previous !== window.location.hash || hash !== source.location.hash ||
          !previous.startsWith("#drive-") || !hash.startsWith("#drive-") ||
          !supportedStart(previous) || !supportedStart(hash)) return;
      window.history.replaceState(window.history.state, "", hash);
    }

    function exitRescue(event: MessageEvent) {
      const source = element?.contentWindow;
      if (!source || event.source !== source || event.origin !== window.location.origin ||
          event.data?.type !== "district39-rescue-exit" || window.location.hash !== rescueHash ||
          source.location.pathname !== rescue) return;
      if (fromMenu) {
        fromMenu = false;
        window.history.back();
      } else {
        // A direct rescue link may have no previous game history entry.
        window.history.replaceState(window.history.state, "", window.location.href.split("#")[0] + "#calls");
        syncStart();
      }
    }

    window.addEventListener("message", syncUnit);
    window.addEventListener("message", exitRescue);
    element.addEventListener("load", syncStart);
    window.addEventListener("hashchange", syncStart);
    window.addEventListener("resize", syncInsets);
    syncStart();
    return () => {
      detachMenu();
      window.removeEventListener("message", syncUnit);
      window.removeEventListener("message", exitRescue);
      element.removeEventListener("load", syncStart);
      window.removeEventListener("hashchange", syncStart);
      window.removeEventListener("resize", syncInsets);
    };
  }, [packagedRescue]);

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
        allow="gamepad; fullscreen; microphone 'self'; accelerometer 'self'; gyroscope 'self'"
      />
    </div>
  );
}
