import { levels, homeSafety } from "./levels.js";
import { answerArt } from "./art/answers.js";
import { loadPicture } from "./picture.js";
import * as sound from "./sound.js";

const $ = (id) => document.getElementById(id);
const icon = (name, extra = "") =>
  `<svg viewBox="0 0 24 24" class="icon ${extra}" aria-hidden="true"><use href="art/symbols.svg#${name}"></use></svg>`;
document
  .querySelectorAll("[data-icon]")
  .forEach((el) => (el.innerHTML = icon(el.dataset.icon)));
const thumbnail = (i) => "art/thumbs/" + levels[i].scene + ".webp";
const badge = (i) =>
  levels[i].items[0].path
    ? `<img class="cameo" src="${thumbnail(i)}" alt="${levels[i].badge} badge">`
    : levels[i].scene === "station"
      ? '<img class="rig-medal" src="/images/millstadt-ems/medic-3935.webp" alt="Rig Ready badge">'
      : `<img src="art/${levels[i].scene}.svg" alt="${levels[i].badge} badge">`;
const storageKey = "millstadt:spot-the-difference:v2";
let current = 0,
  medals = new Set(),
  found = new Set(),
  mode = "easy",
  picture,
  generation = 0;
let clip,
  lastFind,
  nextHint = 0,
  hintAt,
  quizAt,
  clockStart,
  elapsed = 0,
  interval,
  muted = false;
const count = levels.length;
const modal = $("modal");
const validIndex = (i, n) => Number.isInteger(i) && i >= 0 && i < n;

// Save just numbers. v1 had five levels in a fixed order and a single star list.
const stars = levels.map(() => new Set());
try {
  const saved = JSON.parse(
    localStorage.getItem(storageKey) ||
      localStorage.getItem("millstadt:spot-the-difference:v1"),
  );
  if (saved && validIndex(saved.current, count)) {
    current = saved.current;
    if (Array.isArray(saved.medals)) {
      medals = new Set(saved.medals.filter((i) => validIndex(i, count)));
      if (Array.isArray(saved.found)) {
        stars.forEach((_, i) => {
          if (Array.isArray(saved.found[i]))
            stars[i] = new Set(saved.found[i].filter((n) => validIndex(n, 5)));
        });
      }
    } else if (validIndex(saved.medals, 6) && current < 5) {
      for (let i = 0; i < saved.medals; i++) medals.add(i);
      if (Array.isArray(saved.found))
        stars[current] = new Set(saved.found.filter((n) => validIndex(n, 5)));
      if (medals.has(current) && stars[current].size === 5) {
        stars[current].clear();
        current = medals.size;
      }
    }
  }
} catch {
  /* Private browsing can disable storage. */
}
found = stars[current];
function save(next = current) {
  const progress = {
    current: next,
    medals: [...medals],
    found: stars.map((set) => [...set]),
  };
  try {
    localStorage.setItem(storageKey, JSON.stringify(progress));
  } catch {
    /* Continue in memory. */
  }
}
function choose(index) {
  current = index;
  found = stars[index];
  save();
  play();
}
function nextIndex() {
  for (let offset = 1; offset < count; offset++) {
    const i = (current + offset) % count;
    if (!medals.has(i)) return i;
  }
  return 0;
}
function setMode(next) {
  mode = next;
  for (const id of ["easy", "challenge"])
    $(id).setAttribute("aria-pressed", String(id === mode));
  $("timing").hidden = mode !== "challenge";
}
function clearName() {
  $("name").value = "";
  $("recipient").textContent = "";
}
function stopRound() {
  generation++;
  clearInterval(interval);
  clearTimeout(hintAt);
  clearTimeout(quizAt);
  sound.quiet();
  clearName();
  if (modal.open) modal.close();
  modal.replaceChildren();
  $("pair").replaceChildren();
  picture = undefined;
}
function view(id) {
  for (const name of ["welcome", "game", "certificate"])
    $(name).hidden = name !== id;
  window.scrollTo(0, 0);
}
function menu() {
  stopRound();
  view("welcome");
  found = stars[current];
  $("play").querySelector("span").textContent =
    medals.size === count && !found.size
      ? "Certificate"
      : current || found.size || medals.size
        ? "Continue"
        : "Play";
  $("restart").hidden = !(current || found.size || medals.size);
  $("total").textContent = `★ ${medals.size} of ${count} badges`;
  $("trip").innerHTML = levels
    .map((level, i) => {
      const won = medals.has(i);
      const n = stars[i].size;
      const action = n ? "Continue" : won ? "Replay" : "Play";
      return `<button class="${won ? "won" : ""}" aria-label="${action} level ${i + 1}, ${level.title}${won ? ", badge earned" : ""}${n ? ", " + n + " stars" : ""}">
      <img src="${thumbnail(i)}" width="270" height="180" loading="lazy" alt="">
      <small>${i + 1}</small>${won ? '<b aria-hidden="true">✓</b>' : ""}
      <span>${level.title}</span>${n ? `<em>${n} of 5 stars</em>` : ""}
      </button>`;
    })
    .join("");
  Array.from($("trip").children).forEach(
    (button, i) => (button.onclick = () => choose(i)),
  );
}
function gallery() {
  menu();
  $("trip").children[current].focus({ preventScroll: true });
  $("trip").children[current].scrollIntoView({ block: "center" });
}
function audioButton(id, button) {
  if (muted) return;
  sound.read(id, button);
}
function toggleMute() {
  muted = sound.toggle();
  $("mute").setAttribute("aria-pressed", String(muted));
  $("mute").setAttribute("aria-label", muted ? "Turn sound on" : "Mute sound");
  $("mute").innerHTML =
    icon(muted ? "VolumeX" : "Volume2") +
    "<span>Sound " +
    (muted ? "off" : "on") +
    "</span>";
  syncReadButtons();
}
function syncReadButtons() {
  document.querySelectorAll(".read").forEach((b) => {
    b.disabled = muted;
    b.title = muted ? "Sound is off" : "Listen";
  });
  if ($("modalMute")) {
    $("modalMute").innerHTML = icon(muted ? "VolumeX" : "Volume2");
    $("modalMute").setAttribute("aria-pressed", String(muted));
    $("modalMute").setAttribute(
      "aria-label",
      muted ? "Turn sound on" : "Mute sound",
    );
  }
}
function say(text, audio) {
  sound.quiet();
  clip = audio;
  $("lesson").textContent = text;
  $("listen").setAttribute("aria-label", "Read aloud. " + text);
  $("feedback").textContent = "";
}
function showTime() {
  const now = Math.floor((elapsed + performance.now() - clockStart) / 1000);
  $("clock").textContent =
    Math.floor(now / 60) + ":" + String(now % 60).padStart(2, "0");
}
function pause() {
  clearInterval(interval);
  clearTimeout(hintAt);
  clearTimeout(quizAt);
  if (clockStart != null) elapsed += performance.now() - clockStart;
  clockStart = null;
  sound.quiet();
}
function nextPrompt() {
  clearTimeout(hintAt);
  if (found.size < 5) hintAt = setTimeout(() => hint(true), 20000);
}
function resume() {
  if (
    !picture ||
    $("game").hidden ||
    document.hidden ||
    modal.open ||
    $("grown").open ||
    found.size === 5 ||
    clockStart != null
  )
    return;
  clockStart = performance.now();
  nextPrompt();
  if (!$("clock").hidden) {
    showTime();
    interval = setInterval(showTime, 500);
  }
}
function hint(auto = false) {
  if (!picture || found.size === 5) return;
  const remaining = levels[current].items
    .map((item, i) => i)
    .filter((i) => !found.has(i));
  const selected = remaining[nextHint++ % remaining.length];
  document
    .querySelectorAll(".target")
    .forEach((b) =>
      b.classList.toggle("hinted", +b.dataset.index === selected),
    );
  const x = levels[current].items[selected].label;
  $("feedback").textContent =
    (auto ? "Here’s a hint! " : "") + "Look for the dotted circle. " + x + ".";
  nextPrompt();
}
function score() {
  $("stars").innerHTML = Array.from({ length: 5 }, (_, i) =>
    icon("Star", i < found.size ? "earned" : ""),
  ).join("");
  $("stars").setAttribute("aria-label", found.size + " of 5 stars");
  $("hint").disabled = found.size === 5;
  $("hint").hidden = found.size === 5;
  $("question").hidden = found.size !== 5;
}
function mark(i) {
  document.querySelectorAll(`[data-index="${i}"]`).forEach((el) => {
    el.classList.add("found");
    el.setAttribute(
      "aria-label",
      "Found! " + levels[current].items[i].label + ". Review lesson.",
    );
  });
}
function select(i) {
  const item = levels[current].items[i];
  const repeat = found.has(i);
  lastFind = i;
  say(item.lesson, item.audio);
  if (repeat) {
    clearTimeout(quizAt);
    sound.read(clip, $("listen"));
    return;
  }
  found.add(i);
  save();
  picture.paint($("oops"), found, false);
  document
    .querySelectorAll(".hinted")
    .forEach((e) => e.classList.remove("hinted"));
  mark(i);
  score();
  if (found.size === 5) {
    pause();
    $("feedback").textContent = "Five stars! Ready for your question?";
    sound.read("stars", $("feedback"));
    quizAt = setTimeout(() => {
      if (!document.hidden) quiz();
    }, 5200);
    if (window.matchMedia("(max-width:760px)").matches)
      $("guide").scrollIntoView({ block: "nearest" });
  } else {
    $("feedback").textContent = found.size + " of 5 stars";
    nextPrompt();
  }
  sound.pop(found.size === 5);
}
function scene(side, level) {
  const ready = side === "ready",
    title = ready ? "Ready to Roll!" : "Oops!";
  const fig = document.createElement("figure");
  fig.innerHTML = `<figcaption>${icon(ready ? "CircleCheck" : "CircleHelp")} ${title}</figcaption><div class="scene" role="group" aria-label="${title} ${level.title}"><canvas aria-hidden="true" id="${side}"></canvas></div>`;
  const area = fig.querySelector(".scene");
  picture.paint(area.querySelector("canvas"), found, ready);
  area.onclick = (e) => {
    if (e.target !== area || found.size === 5) return;
    $("feedback").textContent = "Keep looking!";
    sound.read("look", area);
  };
  level.items.forEach(({ label, box: [x, y, w, h] }, i) => {
    const b = document.createElement("button");
    b.className = "target";
    b.dataset.index = i;
    b.setAttribute("aria-label", title + " Check " + label);
    Object.assign(b.style, {
      left: x / 9 + "%",
      top: y / 6 + "%",
      width: w / 9 + "%",
      height: h / 6 + "%",
    });
    b.innerHTML = `<span class="pin">${icon("Check")}</span>`;
    const [cx, cy] = picture.parts[i].pin || [x + w / 2, y + h / 2];
    Object.assign(b.firstChild.style, {
      left: (100 * (cx - x)) / w + "%",
      top: (100 * (cy - y)) / h + "%",
    });
    b.onclick = () => select(i);
    area.append(b);
  });
  return fig;
}
async function play() {
  stopRound();
  sound.unlock();
  const turn = generation,
    level = levels[current];
  view("game");
  $("game").className = mode;
  $("levelTitle").textContent = level.title;
  $("levelNum").textContent = `Level ${current + 1} of ${count} · ${mode}`;
  $("levelTitle").focus({ preventScroll: true });
  $("pair").textContent = "Getting the pictures ready…";
  $("clock").hidden = mode !== "challenge" || !$("timed").checked;
  $("clock").textContent = "0:00";
  $("guide").hidden = true;
  score();
  $("hint").disabled = true;
  elapsed = 0;
  clockStart = null;
  nextHint = 0;
  lastFind = [...found].at(-1);
  try {
    const artwork = await loadPicture(level);
    if (turn !== generation) return;
    picture = artwork;
    $("pair").replaceChildren(scene("oops", level), scene("ready", level));
    found.forEach(mark);
    score();
    $("guide").hidden = false;
    say(
      "Find five differences. Tap either picture to make them match!",
      "intro",
    );
    if (found.size === 5) quiz();
    else resume();
  } catch (error) {
    if (turn !== generation) return;
    console.error("Could not display the illustration", error);
    $("pair").innerHTML =
      '<p>The pictures couldn’t load.</p><button class="yellow" id="retryLoad">Try again</button>';
    $("retryLoad").onclick = play;
  }
}
function tools(text) {
  return `<div class="tools"><strong>${text}</strong><button id="modalMute"></button><button class="read" id="speak">${icon("Volume2")} Listen</button><button id="closeModal" aria-label="Close">${icon("X")}</button></div>`;
}
function openModal(audio) {
  if (!modal.open) modal.showModal();
  modal.scrollTop = 0;
  $("modalMute").onclick = toggleMute;
  syncReadButtons();
  $("speak").onclick = () => audioButton(audio, $("speak"));
  $("closeModal").onclick = () => modal.close();
  $("modalTitle").focus({ preventScroll: true });
}
function quiz() {
  if (!picture || found.size !== 5 || modal.open || $("grown").open) return;
  pause();
  const level = levels[current],
    last = level.items[lastFind];
  modal.innerHTML =
    tools("5 of 5 stars") +
    `<h2 id="modalTitle" tabindex="-1">${level.question}</h2>
     <div class="options">${level.choices.map(([id, name]) => `<button data-answer="${id}">${answerArt(id)}<span>${name}</span></button>`).join("")}</div>
     <p role="status" id="retry"></p>
     <div class="reminder"><img src="art/dispatcher.svg" alt="Dispatcher"><span>${last.lesson}</span><button class="read" id="review" aria-label="Read last lesson">${icon("Volume2")}</button></div>`;
  $("review").onclick = () => audioButton(last.audio, $("review"));
  modal.querySelectorAll("[data-answer]").forEach(
    (b) =>
      (b.onclick = () => {
        sound.quiet();
        if (b.dataset.answer === level.correct) {
          win();
          return;
        }
        $("retry").textContent = level.retry;
        sound.read("try" + (current + 1), b);
      }),
  );
  openModal("q" + (current + 1));
}
function win() {
  medals.add(current);
  // Keep the solved pair visible while the badge is up, then start a fresh replay.
  stars[current] = new Set();
  save(nextIndex());
  sound.pop(true);
  const level = levels[current];
  modal.innerHTML =
    tools("You got it!") +
    `<div class="medallion">${badge(current)}</div>
    <h2 id="modalTitle" tabindex="-1">${level.badge}</h2>
    <p class="badgeText">You earned a badge! ${medals.size} of ${count} collected.</p>
    <button class="primary" id="next">${medals.size === count ? "See certificate" : "Next level"} ${icon("ArrowRight")}</button>`;
  openModal("badge");
  $("next").onclick = () => {
    if (medals.size === count) certificate();
    else choose(nextIndex());
  };
  $("closeModal").onclick = () => modal.close();
}
function certificate() {
  if (medals.size !== count) return;
  stopRound();
  found = stars[current];
  view("certificate");
  $("medals").innerHTML = levels.map((_, i) => badge(i)).join("");
  $("certificate").querySelector("h2").focus({ preventScroll: true });
  sound.read("finish", $("medals"));
}
function restart() {
  stars[0].clear();
  choose(0);
}
$("topics").innerHTML = levels
  .map(
    (l) =>
      `<details><summary>${l.title}</summary><ul>${l.items.map((item) => "<li>" + item.lesson + "</li>").join("")}</ul><p><strong>Talk together</strong> ${l.starter}</p></details>`,
  )
  .join("");
$("atHome").innerHTML =
  `<h3>${homeSafety.title}</h3><ul>${homeSafety.items.map(({ lesson }) => "<li>" + lesson + "</li>").join("")}</ul><p><strong>Talk together</strong> ${homeSafety.starter}</p><p><strong>${homeSafety.question}</strong> ${homeSafety.answer}</p>`;
$("home").onclick = menu;
$("menu").onclick = gallery;
$("browse").onclick = () => {
  $("gallery").focus({ preventScroll: true });
  $("gallery").scrollIntoView({ block: "start" });
};
$("top").onclick = () => {
  $("play").focus({ preventScroll: true });
  window.scrollTo(0, 0);
};
$("easy").onclick = () => setMode("easy");
$("challenge").onclick = () => setMode("challenge");
$("play").onclick = () => {
  if (medals.size === count && !found.size) {
    sound.unlock();
    certificate();
  } else play();
};
$("restart").onclick = restart;
$("hint").onclick = () => hint();
$("question").onclick = quiz;
$("listen").onclick = () => {
  clearTimeout(quizAt);
  audioButton(clip, $("listen"));
};
$("mute").onclick = toggleMute;
$("parents").onclick = () => {
  pause();
  $("grown").showModal();
  $("grown").scrollTop = 0;
};
$("return").onclick = $("close").onclick = () => $("grown").close();
$("grown").onclose = resume;
modal.onclose = () => {
  if (modal.open || !$("certificate").hidden || !picture) return;
  sound.quiet();
  if ($("next")) {
    current = nextIndex();
    found = stars[current];
    modal.replaceChildren();
    menu();
    $("play").focus();
  } else if (found.size === 5) $("question").focus({ preventScroll: true });
};
$("name").oninput = (e) =>
  ($("recipient").textContent = e.currentTarget.value.trim());
$("print").onclick = () => {
  sound.quiet();
  window.print();
};
$("again").onclick = restart;
window.addEventListener("pagehide", () => {
  pause();
  clearName();
});
window.addEventListener("pageshow", () => {
  clearName();
  resume();
});
document.addEventListener("visibilitychange", () =>
  document.hidden ? pause() : resume(),
);
menu();
