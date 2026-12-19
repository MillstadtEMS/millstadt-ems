import { RESPONDERS, responderChoiceCSS, responderSpec } from "./responders.mjs";
import { FACE_ATLAS_URL, loadFaceAtlas, paintLikeness } from "./likeness.mjs";
import { makeHeadGeometry } from "./face-geometry.mjs";

const installed = new WeakMap();

// Only the duty player has this hierarchy. Keep its attachment points, pose,
// uniform, body animation and first-person visibility under game control.
function fitResponder(scene, rig, atlas, selected) {
  if (rig?.name !== "Class B EMS responder") return;
  const head = rig.getObjectByName("Crew head");
  const shirt = rig.getObjectByName("EMS duty shirt");
  if (head?.parent !== rig || !shirt?.geometry?.attributes.color || head.userData.likenessMapped) return;
  const spec =
    selected ??
    (head.scale.x === 0.957 ? RESPONDERS.emma : head.scale.x === 1.025 ? RESPONDERS.ethan : null);
  if (!spec || !(head.scale.y > 0)) return;
  const old = head.geometry;
  const geometry = makeHeadGeometry(head, spec.identity);
  head.geometry = geometry;
  old.dispose();
  rig.scale.y = spec.height / (head.scale.y * 1.74);
  const [r, g, b] = shirt.geometry.attributes.color.array;
  const tone = shirt.material.color.clone().setHex(spec.skin);
  for (const part of rig.children) {
    const colors = part.geometry?.attributes.color;
    if (part === head || !colors) continue;
    for (let j = 0; j < colors.count; j++) {
      if (colors.getX(j) === r && colors.getY(j) === g && colors.getZ(j) === b)
        colors.setXYZ(j, tone.r, tone.g, tone.b);
    }
    colors.needsUpdate = true;
  }
  atlas.then((image) => {
    if (image && head.geometry === geometry && scene.getObjectById(rig.id) === rig)
      paintLikeness(head, spec.identity, image);
  });
}

function renderChoices(root) {
  const doc = root.ownerDocument;
  const badge = root.querySelector(".dp-badge span");
  if (badge) badge.textContent = "DISTRICT 39 / EMS";
  const edit = root.querySelector("[data-action=edit]");
  if (edit && !edit.querySelector("img")) {
    let saved;
    try {
      saved = responderSpec(JSON.parse(doc.defaultView.localStorage.getItem("district39.actor.v1")));
    } catch {
      /* private browsing */
    }
    if (saved) {
      const portrait = doc.createElement("img");
      portrait.src = FACE_ATLAS_URL;
      portrait.alt = "";
      portrait.style.cssText =
        "width:30px;height:30px;border-radius:7px;object-fit:cover;object-position:" +
        (saved.identity === "emma" ? "right" : "left") +
        " center";
      edit.querySelector("svg")?.replaceWith(portrait);
      edit.querySelector("span").textContent = saved.name + " · Edit responder";
      edit.setAttribute("aria-label", "Edit responder, " + saved.name);
    }
  }
  const config = root.querySelector(".dp-config");
  if (!config || config.querySelector(".dp-responders")) return;
  const buttonFor = (sex) => config.querySelector("button[data-choice=sex][data-value=" + sex + "]");
  const row = buttonFor("male")?.closest(".dp-row");
  if (!row || !buttonFor("female")) return;
  row.classList.add("dp-responders");
  row.parentElement.querySelector("strong")?.remove();
  for (const spec of Object.values(RESPONDERS)) {
    const button = buttonFor(spec.sex);
    const check = button.querySelector("svg");
    const portrait = doc.createElement("img");
    portrait.src = FACE_ATLAS_URL;
    portrait.alt = "";
    portrait.draggable = false;
    const label = doc.createElement("span"),
      name = doc.createElement("b"),
      height = doc.createElement("small");
    name.textContent = spec.name;
    height.textContent = spec.heightLabel;
    label.append(name, height);
    button.dataset.identity = spec.identity;
    button.setAttribute("aria-label", spec.name + ", " + spec.heightLabel);
    button.replaceChildren(portrait, label);
    if (check) button.append(check);
    row.append(button);
  }

  // The original D-pad handler always visits two more rows. Redirect its
  // vertical focus immediately. No appearance settings remain selectable.
  for (const choice of ["height", "skin"]) {
    const field = config.querySelector("button[data-choice=" + choice + "]")?.closest(".dp-field");
    if (!field) continue;
    const redirect = doc.createElement("span");
    redirect.tabIndex = -1;
    redirect.dataset.choice = choice;
    redirect.style.cssText =
      "position:absolute;clip-path:inset(50%);width:1px;height:1px;pointer-events:none";
    redirect.addEventListener("focus", () => {
      const target =
        choice === "height"
          ? config.querySelector("[data-action=start]")
          : row.querySelector("[aria-pressed=true]");
      target?.focus({ preventScroll: true });
      target?.classList.add("dp-focus");
    });
    field.replaceWith(redirect);
  }
}

export function connectResponders(doc) {
  if (installed.has(doc)) return installed.get(doc);
  const view = doc.defaultView;
  const bus = (view.__THREE_DEVTOOLS__ ??= new view.EventTarget());
  const atlas = loadFaceAtlas(FACE_ATLAS_URL).catch(() => null);
  const style = doc.createElement("style");
  style.textContent =
    responderChoiceCSS.replace("[data-value=emma]", "[data-identity=emma]") +
    `
  #ss-duty .dp-config .dp-field:has(.dp-responders){display:block}
  #ss-duty .dp-responders button{height:auto}
  @media (max-width:840px) and (min-aspect-ratio:9/10){
    #ss-duty .dp-responders button{padding:6px;gap:5px}
    #ss-duty .dp-responders button>svg{display:none}
    #ss-duty .dp-responders button img{max-width:40%;height:auto;aspect-ratio:1}
  }`;
  doc.head.append(style);
  function observe({ detail: scene }) {
    if (!scene?.isScene || !doc.getElementById("ss-duty")) return;
    scene.addEventListener("childadded", ({ child }) => fitResponder(scene, child, atlas));
  }
  bus.addEventListener("observe", observe);
  let root;
  const panel = new view.MutationObserver(() => renderChoices(root));
  function mount() {
    const current = doc.querySelector("#ss-duty .dp-root");
    if (root === current) return;
    panel.disconnect();
    root = current;
    if (!root) return;
    panel.observe(root, { childList: true });
    renderChoices(root);
  }
  // Keep the selector independent if a station asset fails to download.
  let movies,
    closed = false;
  import("./movies.mjs")
    .then(({ installMovies }) => {
      if (!closed)
        movies = installMovies(doc, bus, (scene, rig, partner) =>
          fitResponder(scene, rig, atlas, partner === "ethan" ? RESPONDERS.ethan : RESPONDERS.emma),
        );
    })
    .catch(() => console.warn("Extended station scenes unavailable"));
  const host = new view.MutationObserver(mount);
  host.observe(doc.body, { childList: true });
  mount();
  function dispose() {
    closed = true;
    movies?.();
    host.disconnect();
    panel.disconnect();
    style.remove();
    bus.removeEventListener("observe", observe);
    installed.delete(doc);
  }
  installed.set(doc, dispose);
  return dispose;
}
