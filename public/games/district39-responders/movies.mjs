import { MOVIES, phase, sceneClock } from "./timeline.mjs";
import { createStationBase } from "./base.mjs";
import { loadExterior, disposeExterior } from "./exterior.mjs";
import { makeDetails } from "./detail.mjs";
import { makeTrash } from "./trash.mjs";
import { dutySound } from "./sound.mjs";

function taskFor(scene) {
  for (const child of scene.children) {
    const match = /^(?:Station work|Cleaning) • ([a-z]+)$/.exec(child.name);
    if (match && Object.hasOwn(MOVIES, match[1])) return match[1];
  }
}
function viewFor(root) {
  const mode = root.querySelector("[data-action=view] span")?.textContent;
  return mode === "First person" ? "first" : mode === "Third person" ? "third" : "cinema";
}
function progress(root) {
  if (root.dataset.mode === "result") return 1;
  const transform = root.querySelector("[role=progressbar] i")?.style.transform;
  return Math.min(1, Math.max(0, parseFloat(transform?.split("(")[1]) || 0));
}

export function installMovies(doc, bus, fitPartner) {
  const view = doc.defaultView;
  const base = createStationBase();
  const rooms = base.preload().catch(() => console.warn("Station panels unavailable"));
  let exterior,
    closed = false,
    detach,
    active;
  const stamps = doc.createElement("style");
  stamps.textContent = `
    #ss-duty .dp-clip .dp-room{font-size:11px;letter-spacing:.08em}
    #ss-duty .dp-film .dp-clip{min-width:0}
    #ss-duty .dp-film .dp-clip strong{font-size:clamp(13px,2vw,20px);white-space:normal;line-height:1.13}
    #ss-duty .dp-card .dp-room{letter-spacing:.07em}
    @media(max-width:560px){#ss-duty .dp-film .dp-strip{gap:6px}#ss-duty .dp-film .dp-strip>svg{display:none}#ss-duty .dp-film .dp-quiet{padding:0 8px}#ss-duty .dp-strip .dp-view span{display:none}}
  `;
  doc.head.append(stamps);
  function stageExterior(scene) {
    if (!exterior)
      exterior = loadExterior(scene)
        .then((group) => {
          if (!closed && group) base.setExterior(group);
          else disposeExterior(group);
          return group;
        })
        .catch(() => {
          exterior = null;
          console.warn("Station frontage unavailable");
        });
  }
  function observe({ detail: object }) {
    base.observe(object);
    const dialog = doc.getElementById("ss-duty");
    if (!dialog) return;
    if (object?.isScene) {
      // Assemble after the player has added the props and the selected crew.
      view.queueMicrotask(() => {
        const actor = object.children.find((c) => c.name === "Class B EMS responder");
        if (!actor || closed || !dialog.isConnected) return;
        stageExterior(object);
        const task = taskFor(object);
        if (task && dialog.querySelector(".dp-root[data-mode=movie]")) active = task;
        if (task === "narc") {
          const partner = object.children
            .find((c) => c.name.includes(" • narc"))
            ?.getObjectByName("Class B EMS responder");
          if (partner)
            fitPartner(
              object,
              partner,
              actor.getObjectByName("Crew head").scale.x === 0.957 ? "ethan" : "emma",
            );
        }
      });
      return;
    }
    if (!object?.isWebGLRenderer || object.domElement?.parentNode !== dialog) return;
    detach?.();
    const renderer = object,
      render = renderer.render;
    let clock, lastScene, draw, previous, failed;
    const releaseSound = dutySound(view, dialog, () => active);
    const inspect = () => {
      if (!dialog.isConnected) {
        release();
        return;
      }
      const root = dialog.querySelector(".dp-root");
      if (!root) return;
      if (!["movie", "result"].includes(root.dataset.mode)) {
        clock?.release();
        clock = null;
        active = null;
      }
      if (root.dataset.mode === "board") {
        lastScene = null;
        draw = null;
        for (const card of root.querySelectorAll("[data-task]")) {
          const label = card.querySelector(".dp-room"),
            id = card.dataset.task;
          if (!label || !Object.hasOwn(MOVIES, id) || label.dataset.length) continue;
          label.dataset.length = String(MOVIES[id][0]);
          label.textContent += " · " + MOVIES[id][0] + "s";
        }
      }
    };
    const observer = new view.MutationObserver(inspect);
    observer.observe(doc.body, { childList: true });
    observer.observe(dialog, { childList: true, subtree: true });
    function release() {
      observer.disconnect();
      clock?.release();
      releaseSound();
      active = null;
      draw = lastScene = null;
      if (renderer.render === movieRender) renderer.render = render;
      if (detach === release) detach = null;
    }
    detach = release;
    function movieRender(scene, camera, ...args) {
      const root = dialog.querySelector(".dp-root");
      if (!root || !["movie", "result"].includes(root.dataset.mode))
        return render.call(this, scene, camera, ...args);
      let restore;
      try {
        if (scene !== lastScene) {
          lastScene = scene;
          draw = null;
          previous = "";
          failed = false;
          active = taskFor(scene);
          clock?.release();
          if (active && root.dataset.mode === "movie") {
            clock = sceneClock(view, root, MOVIES[active][0]);
            draw = active === "trash" ? makeTrash(scene) : makeDetails(scene, active);
          } else draw = null;
        }
        if (!failed && draw) {
          clock?.rendering();
          const t = progress(root),
            mode = viewFor(root);
          const placement = draw(t, camera, mode);
          restore = base.beforeRender(scene, camera, { task: active, ...placement });
          const next = phase(active, t);
          if (root.dataset.mode === "movie" && next !== previous) {
            const title = root.querySelector(".dp-clip strong"),
              section = root.querySelector(".dp-clip .dp-room");
            if (title && section) {
              if (!section.dataset.title) section.dataset.title = title.textContent;
              section.textContent = section.dataset.title + " · " + MOVIES[active][0] + "s";
              title.textContent = next;
              previous = next;
            }
          }
        }
      } catch (error) {
        failed = true;
        console.warn("Station choreography unavailable", error);
      }
      try {
        return render.call(this, scene, camera, ...args);
      } finally {
        restore?.();
      }
    }
    renderer.render = movieRender;
    rooms.then(() => {
      if (dialog.isConnected) inspect();
    });
  }
  bus.addEventListener("observe", observe);
  return () => {
    closed = true;
    bus.removeEventListener("observe", observe);
    detach?.();
    base.dispose();
    exterior?.then(disposeExterior);
    stamps.remove();
  };
}
