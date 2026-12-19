// Self-contained, storage-free District 39 cinematic. Never writes to the
// chart. Native selections, phone entries and rehearsal inputs stay separate.
import { renderMedication } from "./medication-view.mjs";
import { MEDICATIONS, FORMULARY, MEDICATION_SOURCE } from "./medication-catalog.mjs";

const styles = `
.d39med{--a:#7be5d6;--gold:#ffce69;--fg:#eef6ff;--soft:#b8cadc;--line:#39516c;box-sizing:border-box;position:fixed;inset:0;margin:0;overflow:auto;overscroll-behavior:contain;background:radial-gradient(at top left,#214158,#0a1729 68%);color:var(--fg);font:16px/1.4 system-ui,sans-serif;color-scheme:dark;padding:max(10px,env(safe-area-inset-top)) max(3vw,env(safe-area-inset-right)) max(18px,env(safe-area-inset-bottom)) max(3vw,env(safe-area-inset-left))}
.d39med *{box-sizing:border-box}
.d39med [hidden]{display:none!important}
.d39med .studio{max-width:1390px;margin:auto}
.d39med header,.d39med .bar,.d39med .transport,.d39med .crew{display:flex;align-items:center;gap:9px;flex-wrap:wrap}
.d39med header{border-bottom:1px solid var(--line);padding:5px 0 12px;justify-content:space-between}
.d39med .kicker,.d39med .section{font:700 13px/1.3 ui-monospace,monospace;letter-spacing:.08em;text-transform:uppercase;color:var(--a)}
.d39med .section{margin:20px 0 10px}
.d39med h1,.d39med h2,.d39med p{margin:0}
.d39med h1{font-size:clamp(24px,3vw,36px);line-height:1.2;letter-spacing:-.04em;margin:5px 0}
.d39med p,.d39med label{font-size:15px;color:var(--soft);line-height:1.45}
.d39med button,.d39med input,.d39med select{touch-action:manipulation;display:block;padding:10px 14px;border-radius:11px;font:inherit;min-height:45px;min-width:0;background:#162e47;border:1px solid var(--line);color:var(--fg)}
.d39med button{cursor:pointer;font-weight:650;text-align:center}
.d39med button:hover{background:#24455e}
.d39med input,.d39med select{width:100%;font-size:16px;background:#08192b;margin-top:4px}
.d39med :focus-visible{outline:3px solid var(--a);outline-offset:3px}
.d39med button[aria-pressed=true]{background:#133b44;border-color:var(--a);color:var(--a)}
.d39med button.primary{background:var(--gold);color:#132637;border-color:transparent}
.d39med .bar{justify-content:space-between;padding:17px 0 8px}
.d39med .bar label{flex:1 1 300px;max-width:500px}
.d39med .cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,213px),1fr));gap:10px}
.d39med .cards button{text-align:left;line-height:1.25;padding:14px;overflow-wrap:anywhere}
.d39med small{display:block;color:var(--soft);font-size:13px;font-weight:500;margin-top:5px}
.d39med .warning,.d39med [role=alert]{color:var(--gold)}
.d39med .feature{border-left:3px solid var(--gold)}
.d39med .stage{display:grid;grid-template-columns:minmax(0,1fr) minmax(310px,32%);align-items:start;gap:clamp(15px,2.4vw,40px);padding-top:20px}
.d39med article{min-width:0;position:sticky;top:4px}
.d39med canvas{display:block;width:100%;height:auto;background:#091727;border-radius:15px;border:1px solid var(--line)}
.d39med .transport{margin:12px 0}
.d39med aside,.d39med form,.d39med .inputs{display:grid;gap:13px;min-width:0}
.d39med form{background:#102539;border:1px solid var(--line);padding:16px;border-radius:15px}
.d39med .pair{display:grid;gap:12px;grid-template-columns:1fr 93px}
.d39med .pair label{min-width:0}
.d39med .crew button,.d39med .transport button{flex:1 0 auto}
.d39med output{font-variant-numeric:tabular-nums}
.d39med footer{margin:20px 0 0;padding:12px 0;border-top:1px solid var(--line);color:var(--soft);font-size:14px}
@media(max-width:800px) and (orientation:portrait), (max-width:665px){
.d39med .stage{grid-template-columns:1fr;padding-top:12px;gap:8px}
.d39med .cards{grid-template-columns:1fr 1fr;gap:8px}
.d39med .cards button{font-size:15px;padding:12px}
.d39med article{position:static}
.d39med .transport{gap:6px}
.d39med button{font-size:15px;padding:9px 12px}
.d39med .kicker{font-size:11px}
}
@media(orientation:landscape) and (max-height:520px){.d39med .stage{padding-top:8px}.d39med header{padding:0 0 6px}.d39med .transport{margin:6px 0}.d39med article canvas{max-height:62dvh;object-fit:contain}.d39med article p{font-size:13px}}
`;

const positive = (value) => {
  const s = String(value ?? "").trim();
  if (!/^(?:\d+\.?\d*|\.\d+)$/.test(s)) return null;
  const n = Number(s);
  return n > 0 && Number.isFinite(n) ? n : null;
};
const port = (route) =>
  /^(IV|IO|IV\/IO|IO\/IV|INTRAVENOUS|INTRAOSSEOUS)( PUSH)?$/.test(
    String(route || "")
      .toUpperCase()
      .replace(/\s*\/\s*/g, "/"),
  );
const volumeText = (n) => {
  if (!n) return "—";
  const rounded = Number(n.toPrecision(7));
  return (rounded !== n ? "≈ " : "") + String(rounded) + " mL";
};

export function startMedication(root, opts = {}) {
  const doc = root.ownerDocument,
    win = doc.defaultView;
  const shell = doc.createElement("div");
  shell.className = "d39med";
  const style = doc.createElement("style");
  style.textContent = styles;
  const $ = (q) => shell.querySelector(q);
  shell.innerHTML = `<div class="studio">
    <header><div class="kicker">District 39 · Medication studio</div>
      <div class="crew"><button id="med-library" hidden>Library</button><button id="med-exit">Exit</button></div>
    </header>
    <section id="med-shelf">
      <div class="bar">
        <div><h1>Choose a scene</h1><p>Rehearse a drill or explore the in-game formulary.</p></div>
        <label>Search by name, page or route<input type="search" id="med-search" autocomplete="off" placeholder="Try ketamine or rocuronium"></label>
      </div>
      <div id="med-people"></div>
      <div id="med-results"></div>
      <small id="med-source"></small>
    </section>
    <section class="stage" id="med-screen" hidden>
      <article>
        <canvas width="1200" height="675" role="img"></canvas>
        <div class="transport">
          <button id="med-pause">Pause</button><button id="med-replay">Replay</button>
          <button id="med-loop" aria-pressed="false">Loop</button>
        </div>
        <p id="med-caption" role="status"></p>
      </article>
      <aside>
        <div><div class="kicker" id="med-kind"></div><h1 id="med-name" tabindex="-1"></h1>
          <p class="warning" id="med-warning"></p><p id="med-info"></p></div>
        <div id="med-cast"></div>
        <form id="med-form" autocomplete="off" novalidate>
          <label>Practice mode<select id="med-mode">
            <option value="direct">Enter a practice volume</option>
            <option value="strength">Enter a dose and label strength</option>
          </select></label>
          <div id="med-direct"><label>Simulated volume (mL)<input id="med-volume" inputmode="decimal" maxlength="16"></label></div>
          <div id="med-calc" class="inputs" hidden>
            <div class="pair">
              <label>Selected dose<input id="med-dose" inputmode="decimal" maxlength="16"></label>
              <label>Unit<select id="med-unit"><option>mg</option><option>mcg</option><option>g</option><option>units</option></select></label>
            </div>
            <label>Labeled strength (<span id="med-unit-name">mg</span> per mL)<input id="med-strength" inputmode="decimal" maxlength="16"></label>
          </div>
          <p id="med-error" role="alert"></p>
          <button type="submit" class="primary" id="med-play">Play practice scene</button>
          <small>Use fictional values. These controls only animate the prop. They never change a game chart or validate a dose.</small>
        </form>
      </aside>
    </section>
    <footer>Game simulation only. Never use this screen for patient care. The formulary index lists names and pages, without medication orders or recommended quantities.</footer>
  </div>`;
  shell.prepend(style);
  root.append(shell);
  const canvas = $("canvas"),
    ctx = canvas.getContext("2d"),
    form = $("#med-form");
  const crew = doc.createElement("div");
  crew.className = "crew";
  crew.innerHTML =
    '<span class="kicker">Lead</span><button data-crew="Emma">Emma</button><button data-crew="Partner">Partner</button>';
  $("#med-people").append(crew);
  $("#med-source").textContent =
    MEDICATION_SOURCE.title +
    " · " +
    MEDICATION_SOURCE.edition +
    " · Game " +
    MEDICATION_SOURCE.build +
    ". Scenario page links are references only.";
  let disposed = false,
    raf = 0,
    previous = null,
    elapsed = 0,
    playing = false,
    loop = false,
    medic = "Emma",
    record = null,
    scene = null,
    autoClose = false,
    lastFocus = null,
    scroll = 0;
  function cast(who) {
    medic = who;
    for (const b of crew.querySelectorAll("button"))
      b.setAttribute("aria-pressed", String(b.dataset.crew === medic));
    if (scene) draw();
  }
  function list() {
    const q = $("#med-search").value.toLowerCase().trim();
    const match = (...parts) => parts.join(" ").toLowerCase().includes(q);
    const results = $("#med-results");
    results.replaceChildren();
    function section(title, rows, native) {
      if (!rows.length) return;
      const h = doc.createElement("h2");
      h.className = "section";
      h.textContent = title + " · " + rows.length;
      const grid = doc.createElement("div");
      grid.className = "cards";
      for (const a of rows) {
        const b = doc.createElement("button"),
          sub = doc.createElement("small");
        b.textContent = native ? a.label : a.name;
        b.dataset[native ? "med" : "page"] = native ? a.id : a.page;
        if (native) sub.textContent = "Adult ALS · " + a.route;
        else {
          sub.textContent =
            "p. " +
            a.page +
            (a.warning ? " · " + a.warning : [658, 680].includes(a.page) ? " · Practice port" : "");
          if (a.warning) sub.className = "warning";
          if ([658, 680].includes(a.page)) b.className = "feature";
        }
        b.append(sub);
        grid.append(b);
      }
      results.append(h, grid);
    }
    section(
      "Adult ALS drills",
      MEDICATIONS.filter((a) => match(a.label, a.name, a.route)),
      true,
    );
    section(
      "Ten-Eight formulary",
      FORMULARY.filter((a) => match(a.page, a.name)),
      false,
    );
    if (!results.childElementCount)
      results.textContent = "No matching scene. Try a medication name or page number.";
  }
  function stop() {
    win.cancelAnimationFrame(raf);
    raf = 0;
    previous = null;
    playing = false;
  }
  function library() {
    stop();
    record = null;
    scene = null;
    autoClose = false;
    $("#med-screen").hidden = true;
    $("#med-library").hidden = true;
    $("#med-shelf").hidden = false;
    $("#med-people").append(crew);
    shell.scrollTop = scroll;
    if (lastFocus?.isConnected) lastFocus.focus({ preventScroll: true });
    else $("#med-search").focus({ preventScroll: true });
  }
  function draw() {
    const progress = Math.min(1, elapsed / 5000);
    renderMedication(ctx, { ...scene, medic, progress, time: elapsed });
  }
  function frame(now) {
    if (!playing || disposed) return;
    if (previous !== null) elapsed += Math.max(0, Math.min(120, now - previous));
    previous = now;
    draw();
    if (elapsed >= 5000) {
      if (loop) {
        if (elapsed >= 5700) elapsed = 0;
      } else {
        stop();
        $("#med-pause").textContent = "Play";
        if (autoClose) {
          autoClose = false;
          opts.onFinished?.();
        }
        return;
      }
    }
    raf = win.requestAnimationFrame(frame);
  }
  function play(reset) {
    stop();
    if (reset || elapsed >= 5000) elapsed = 0;
    playing = true;
    $("#med-pause").textContent = "Pause";
    draw();
    raf = win.requestAnimationFrame(frame);
  }
  function setScene(route, doseLabel, volumeLabel, training) {
    scene = { drug: record.name, route, doseLabel, volumeLabel };
    const caption =
      (training ? "Practice only · " : "") +
      [scene.drug, scene.route, doseLabel, volumeLabel].filter((a) => a && a !== "—").join(" · ");
    canvas.setAttribute("aria-label", "Animated medication simulation. " + caption);
    $("#med-caption").textContent = caption;
    play(true);
  }
  function mode() {
    const direct = $("#med-mode").value === "direct";
    $("#med-direct").hidden = !direct;
    $("#med-calc").hidden = direct;
    $("#med-unit-name").textContent = $("#med-unit").value;
    $("#med-error").textContent = "";
  }
  function open(row, input = null) {
    if (!row) return;
    stop();
    scroll = shell.scrollTop;
    lastFocus = doc.activeElement;
    $("#med-shelf").hidden = true;
    $("#med-screen").hidden = false;
    $("#med-library").hidden = false;
    $("#med-cast").append(crew);
    shell.scrollTop = 0;
    const practice = [658, 680].includes(row.page);
    const route = row.conflict ? "" : String(row.route || input?.route || "").trim();
    const clean = route.toUpperCase();
    const blocksVolume =
      row.conflict ||
      /^(ORAL|PO|BY MOUTH|SL|SUBLINGUAL|TABLET)$/.test(clean) ||
      /aspirin|oral glucose|tablet/i.test(row.name);
    const quantity = positive(input?.dose);
    const unit = typeof input?.unit === "string" ? input.unit.trim().slice(0, 32) : "";
    const doseLabel = quantity && unit ? quantity + " " + unit : "—";
    const sameRoute = !row.route || !input?.route || clean === String(input.route).trim().toUpperCase();
    const nativeVolume =
      sameRoute && !blocksVolume && (port(route) || /^(IM|IN|NEB|NEBULIZED)$/.test(clean))
        ? positive(input?.volumeMl)
        : null;
    const allowCalc = port(route) || (!route && practice);
    record = { ...row, route, practice, allowCalc };
    $("#med-kind").textContent = row.id
      ? "Adult ALS · " + row.route
      : row.page
        ? "Ten-Eight · p. " + row.page
        : "Game selection";
    $("#med-name").textContent = row.name;
    $("#med-warning").textContent = row.warning
      ? row.warning + ". Check the original game page. No route or volume has been inferred."
      : "";
    $("#med-info").textContent = row.conflict
      ? "Index preview only."
      : practice && !route
        ? "The practice port is a prop. This page supplies no dose or route."
        : row.id
          ? "This drill lists a game choice. Its availability does not establish suitability."
          : route
            ? "Only values passed by the game are shown."
            : "No route supplied. The general kit shows no administration technique.";
    form.reset();
    mode();
    form.hidden = !!blocksVolume;
    $("#med-mode").options[1].disabled = !allowCalc;
    $("#med-mode").parentElement.hidden = !allowCalc;
    autoClose = !!input && typeof opts.onFinished === "function";
    setScene(
      route || (!row.conflict && practice ? "Practice port" : ""),
      doseLabel,
      volumeText(nativeVolume),
      false,
    );
    $("#med-name").focus({ preventScroll: true });
  }
  function submit(e) {
    e.preventDefault();
    autoClose = false;
    if (!record || form.hidden) return;
    const calc = $("#med-mode").value === "strength";
    const dose = positive($("#med-dose").value),
      strength = positive($("#med-strength").value);
    const ml = calc
      ? record.allowCalc && dose && strength
        ? dose / strength
        : null
      : positive($("#med-volume").value);
    if (!ml || !Number.isFinite(ml)) {
      $("#med-error").textContent = calc
        ? "Enter a positive dose and positive strength in the same unit."
        : "Enter a positive volume in mL.";
      return;
    }
    $("#med-error").textContent = "";
    setScene(
      record.route || (record.practice ? "Practice port" : ""),
      calc ? dose + " " + $("#med-unit").value : "—",
      volumeText(ml),
      true,
    );
    shell.scrollTop = 0;
    $("#med-name").focus({ preventScroll: true });
  }
  function exit() {
    dispose();
    opts.onExit?.();
  }
  function click(e) {
    const b = e.target.closest("button");
    if (!b) return;
    autoClose = false;
    if (b.dataset.crew) cast(b.dataset.crew);
    else if (b.dataset.page) open(FORMULARY.find((a) => a.page === Number(b.dataset.page)));
    else if (b.dataset.med) open(MEDICATIONS.find((a) => a.id === b.dataset.med));
    else if (b.id === "med-library") library();
    else if (b.id === "med-exit") exit();
    else if (b.id === "med-replay") play(true);
    else if (b.id === "med-pause") {
      if (playing) {
        stop();
        b.textContent = "Play";
      } else play(false);
    } else if (b.id === "med-loop") {
      loop = !loop;
      b.setAttribute("aria-pressed", String(loop));
      if (loop && !playing) play(false);
    }
  }
  function key(e) {
    if (e.key === "Escape" && !disposed) {
      e.preventDefault();
      e.stopPropagation();
      exit();
    }
  }
  function dispose() {
    if (disposed) return;
    disposed = true;
    stop();
    win.removeEventListener("keydown", key, true);
    shell.remove();
  }
  win.addEventListener("keydown", key, true);
  shell.addEventListener("click", click);
  form.addEventListener("focusin", () => {
    autoClose = false;
  });
  form.addEventListener("submit", submit);
  form.addEventListener("input", () => {
    autoClose = false;
    mode();
  });
  $("#med-search").addEventListener("input", list);
  cast(medic);
  list();
  const row =
    MEDICATIONS.find((a) => a.id === opts.id) ||
    FORMULARY.find((a) => a.page === Number(opts.page)) ||
    (opts.drug &&
      (FORMULARY.find((a) => a.name.toLowerCase() === String(opts.drug).toLowerCase()) || {
        name: String(opts.drug),
      }));
  if (row) open(row, opts);
  return dispose;
}
