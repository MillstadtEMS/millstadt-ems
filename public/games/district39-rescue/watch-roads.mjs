// Build the directory from the running game's own menus, with no saved copy of
// its locations, fleet or scenario data. Only execute a drive on user selection.
function documentFor(frame) {
  const doc = frame?.contentDocument;
  if (!doc?.querySelector("#sheet")) throw Error("Open this build’s game view first.");
  return doc;
}
async function openDispatch(frame) {
  const until = performance.now() + 90000;
  while (frame?.isConnected && performance.now() < until) {
    const doc = frame.contentDocument;
    if (doc?.querySelector("#menu[open] #case-list option")) return doc;
    if (doc?.querySelector("#calls")?.onclick && !doc.querySelector("dialog[open]")) {
      const intro = doc.getElementById("street-intro");
      if (!intro || intro.hidden || !intro.getClientRects().length) doc.getElementById("calls").click();
    }
    await new Promise((resolve) => setTimeout(resolve, 120));
  }
  throw Error("The district did not finish loading.");
}
function choose(doc, selector) {
  const button = doc.querySelector(selector);
  if (!button || button.disabled) throw Error("This preview is unavailable in the current game.");
  button.click();
}
function closeSheet(doc) {
  if (doc.querySelector("#menu[open]")) choose(doc, "#close");
}
function show(doc, selector) {
  closeSheet(doc);
  choose(doc, selector);
}
const readable = (node) => node?.textContent?.trim().replace(/\s+/g, " ") || "";
const firstText = (node) => node?.firstChild?.textContent?.trim() || "";
const task = (id, title, category, hash, activate) => ({
  id: "road-" + id,
  title,
  category,
  kind: "play",
  hash,
  ...(activate ? { activate } : {}),
});
const tick = () => new Promise((resolve) => setTimeout(resolve, 0));

// The source page renders another group when "More approaches" is pressed.
// Yield between batches and stop on a stale menu or a broken pagination loop.
async function reveal(doc, listSelector, moreSelector, target) {
  for (let page = 0; ; page++) {
    if (!doc.defaultView || !doc.querySelector(listSelector)) throw Error("The preview closed.");
    if (target && doc.querySelector(target)) return;
    const more = doc.querySelector(moreSelector);
    if (!more || more.disabled) return;
    const before = doc.querySelector(listSelector).childElementCount;
    more.click();
    if (doc.querySelector(listSelector)?.childElementCount <= before && doc.querySelector(moreSelector)) {
      throw Error("This build did not load the next road list.");
    }
    if (page % 6 === 5) await tick();
  }
}
async function drive(frame, id, road) {
  const doc = await openDispatch(frame);
  show(doc, "#lanes");
  // Filter before paging, especially on phones. Use the native search path.
  const search = doc.querySelector("#approachSearch");
  if (search && road) {
    search.value = road;
    search.dispatchEvent(new doc.defaultView.Event("input", { bubbles: true }));
  }
  const selected = '#runs [data-run="' + id + '"]';
  await reveal(doc, "#runs", "#runs [data-limit]", selected);
  const match = doc.querySelector(selected);
  if (!match || firstText(match.querySelector("span")) !== road) {
    throw Error("The driveway list changed. Reload the directory.");
  }
  choose(doc, selected);
}
async function weatherMenu(frame, selector) {
  const doc = frame?.contentDocument?.querySelector("#menu[open] #wx-panel")
    ? documentFor(frame)
    : await openDispatch(frame);
  if (!doc.querySelector("#menu[open] #wx-panel")) show(doc, "#full-weather");
  choose(doc, selector);
}
async function weatherReport(frame, id, expectedLabel) {
  await weatherMenu(frame, '#wx-panel [data-exercise="report"]');
  if (!id) return;
  const doc = documentFor(frame);
  const selected = '#damage-report [data-exercise="' + id + '"]';
  const event = doc.querySelector(selected)?.closest(".event");
  if (!event || readable(event.querySelector("span")) !== expectedLabel) {
    throw Error("Saved exercises changed. Choose a flight in the damage survey.");
  }
  choose(doc, selected);
}

export async function discoverRoads(frame) {
  const doc = documentFor(frame),
    entries = [];
  try {
    show(doc, "#pause");
    if (doc.querySelector('#sheet [data-action="fleet"]')) {
      choose(doc, '#sheet [data-action="fleet"]');
      for (const node of doc.querySelectorAll("#sheet .fleet-options button[data-unit]")) {
        const id = node.dataset.unit;
        if (!/^[a-z0-9-]+$/i.test(id) || node.disabled) continue;
        const name = readable(node.querySelector("strong")) || id;
        const model = readable(node.querySelector("small"));
        entries.push(
          task("drive-" + id, [name, model].filter(Boolean).join(" · "), "Vehicles", "drive-" + id),
        );
      }
    }

    if (doc.querySelector("#full-weather")) {
      show(doc, "#full-weather");
      for (const node of doc.querySelectorAll("#wx-panel button[data-weather]")) {
        const id = node.dataset.weather;
        if (!/^[a-z0-9-]+$/.test(id) || node.disabled || id === "sound") continue;
        const name = readable(node.querySelector("span")) || readable(node) || id;
        if (id.startsWith("season-")) {
          entries.push(
            task(id, name, "Seasons", "calls", async (active) => {
              await weatherMenu(active, '#wx-month [data-weather="' + id + '"]');
              closeSheet(documentFor(active));
            }),
          );
        } else if (id === "live") {
          entries.push(
            task("weather-live", "Live weather · Internet required", "Weather", "calls", (active) =>
              weatherMenu(active, '#wx-panel [data-weather="live"]'),
            ),
          );
        } else {
          const subtitle = ["tornado", "earthquake"].includes(id) ? " · saves simulated damage" : "";
          entries.push(task("weather-" + id, name + subtitle, "Weather", "weather-" + id));
        }
      }
      const report = doc.querySelector('#wx-panel [data-exercise="report"]');
      if (report && !report.disabled) {
        entries.push(
          task("survey", "Damage survey & saved exercises", "Weather", "calls", (active) =>
            weatherReport(active),
          ),
        );
        report.click();
        for (const node of doc.querySelectorAll('#damage-report [data-exercise^="fly-"]')) {
          const key = node.dataset.exercise;
          if (!/^fly-[0-9]+$/.test(key) || node.disabled) continue;
          const label = readable(node.closest(".event")?.querySelector("span"));
          entries.push(
            task(
              key,
              label.replace(/(Tornado|Earthquake)(?=[A-Z])/, "$1 · "),
              "Saved flyovers",
              "calls",
              (active) => weatherReport(active, key, label),
            ),
          );
        }
      }
    }

    if (doc.querySelector("#lanes")) {
      show(doc, "#lanes");
      if (doc.querySelector("#runs")) {
        await reveal(doc, "#runs", "#runs [data-limit]");
        for (const node of doc.querySelectorAll("#runs [data-run]")) {
          const id = node.dataset.run;
          if (!/^\d+$/.test(id) || node.disabled) continue;
          const road = firstText(node.querySelector("span"));
          const detail = readable(node.querySelector("small"));
          entries.push(
            task(
              "approach-" + id,
              [road, detail].filter(Boolean).join(" · ") || "Driveway " + id,
              "Driveways",
              "calls",
              (active) => drive(active, id, road),
            ),
          );
        }
      }
      const rural = doc.querySelector('#sheet [data-action="rural"]');
      if (rural && !rural.disabled) {
        rural.click();
        if (doc.querySelector('#laneGroups [data-group="all"]'))
          choose(doc, '#laneGroups [data-group="all"]');
        if (doc.querySelector("#longRuns")) {
          await reveal(doc, "#longRuns", "#longRuns [data-more-lanes]");
          for (const node of doc.querySelectorAll("#longRuns [data-lane]")) {
            const id = node.dataset.lane;
            if (!/^(?:0|[1-9][0-9]{0,3})$/.test(id) || node.disabled) continue;
            const title = firstText(node.querySelector("span"));
            const distance = readable(node.querySelector("b"));
            const details = readable(node.querySelector("small"));
            // The built-in briefing shows the lane map and only the vehicles
            // supported on this particular drive (M3935 or 3910).
            entries.push(
              task(
                "rural-" + id,
                [title, distance, details, "Lane " + id].filter(Boolean).join(" · "),
                "Back roads",
                "backroads-" + id,
              ),
            );
          }
        }
      }
    }
    return entries;
  } finally {
    if (frame?.contentDocument === doc && doc.defaultView) {
      show(doc, "#calls");
      if (!doc.querySelector("#case-list")) throw Error("Dispatch is unavailable in this game view.");
    }
  }
}
