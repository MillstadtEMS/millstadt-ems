// District 39 Rescue Shift: same-network, peer-to-peer shared incident play.
// WebRTC host candidates only; copy/share a private invite and reply. No
// discovery, server, ICE service, account, remote control, or internet lobby.
import { createNearbyInvite, answerNearbyInvite } from "./nearby-lan.mjs";
import { sharePairing, waitForNearbyChannel } from "./mobile-link.mjs";

const BUILD = "district39-rescue-shift-v1",
  V = 1,
  SLOTS = ["P2", "P3", "P4"];
const MAX_SNAPSHOT = 131072,
  MAX_CONTROL = 2048,
  TIMEOUT = 15000,
  PAIR_TIMEOUT = 90000;
const obj = (x) => x !== null && typeof x === "object" && !Array.isArray(x);
const text = (x, n = 200) =>
  typeof x === "string" && x.length > 0 && x.length <= n && !/[<>\x00-\x1f]/.test(x);
const key = (x) => typeof x === "string" && /^[\w:-]{1,128}$/.test(x);
const numeric = (x, a, b) => Number.isFinite(x) && x >= a && x <= b;
const whole = (x, a = 0, b = Number.MAX_SAFE_INTEGER) => Number.isSafeInteger(x) && x >= a && x <= b;
const yes = (x) => typeof x === "boolean";
const choose = (x, allowed) => allowed.includes(x);
const list = (x, max, fn, min = 0) => Array.isArray(x) && x.length >= min && x.length <= max && x.every(fn);
const coord = (x) => numeric(x, -100000, 100000);
const point = (x) => obj(x) && coord(x.x) && coord(x.z);
const optional = (x, fn) => x === undefined || fn(x);
const nullable = (x, fn) => x === null || fn(x);
const distinct = (x, fn) => new Set(x.map(fn)).size === x.length;
const anchor = (x) =>
  point(x) &&
  key(x.id) &&
  text(x.label) &&
  optional(x.entry, point) &&
  optional(x.ring, (r) => list(r, 256, (v) => Array.isArray(v) && v.length === 2 && v.every(coord), 3)) &&
  optional(x.width, (n) => numeric(n, 0, 10000)) &&
  optional(x.depth, (n) => numeric(n, 0, 10000));
const roomId = (x) => /^room-[0-5]$/.test(typeof x === "string" ? x : "");
const personId = (x) => /^person-[0-3]$/.test(typeof x === "string" ? x : "");
const validId = (x) =>
  typeof x === "string" &&
  /^(?:respond|clear|request-arch|handoff|tower-(?:contact|team|reach|return)|(?:care|lz):[0-2]|(?:check|contain):room-[0-5]|(?:escort|guide):person-[0-3])$/.test(
    x,
  );
const method = (x) => choose(x, ["window", "officer", "neighbor", "firefighter", "tower", "player"]);
const person = (x) =>
  obj(x) &&
  personId(x.id) &&
  text(x.label) &&
  choose(x.status, ["trapped", "located", "escorted", "safe"]) &&
  text(x.room) &&
  nullable(x.roomId, roomId) &&
  nullable(x.rescuedBy, (s) => text(s, 100)) &&
  nullable(x.exit, method) &&
  nullable(x.assistAt, (n) => whole(n, 0, 86400)) &&
  method(x.fallback);
const room = (x) =>
  obj(x) && roomId(x.id) && text(x.label) && yes(x.burning) && yes(x.checked) && yes(x.contained);
const fire = (x) =>
  obj(x) &&
  whole(x.stage, 0, 5) &&
  text(x.label) &&
  whole(x.reportDelay, 0, 480) &&
  text(x.origin) &&
  list(x.rooms, 6, room, 6) &&
  distinct(x.rooms, (r) => r.id) &&
  list(x.order, 6, (i) => whole(i, 0, 5), 6) &&
  distinct(x.order, (i) => i) &&
  whole(x.interval, 1, 600) &&
  numeric(x.progress, 0, 1) &&
  nullable(x.nextSpread, (n) => whole(n, 0, 86400)) &&
  whole(x.contained, 0, 6) &&
  whole(x.initial, 1, 6);
const arch = (x) =>
  obj(x) &&
  yes(x.requested) &&
  choose(x.stage, ["available", "inbound", "holding", "landing", "landed", "departing", "complete"]) &&
  anchor(x.zone) &&
  whole(x.flightTime, 1, 600) &&
  whole(x.eta, 0, 600) &&
  whole(x.lzStep, 0, 3) &&
  whole(x.careStep, 0, 4) &&
  nullable(x.position, (p) => point(p) && numeric(p.height, 0, 10000));
const tower = (x) =>
  obj(x) &&
  text(x.level) &&
  choose(x.stage, ["waiting", "contact", "team", "escorting", "clear"]) &&
  text(x.scenario);
const event = (x) =>
  obj(x) && whole(x.at, 0, 86400 * 7) && text(x.message, 500) && nullable(x.by, (s) => text(s, 100));
const action = (x) =>
  obj(x) &&
  validId(x.id) &&
  text(x.label, 400) &&
  choose(x.service, ["any", "fire", "ems", "police", "solo"]) &&
  point(x.target) &&
  text(x.target.label) &&
  optional(x.target.roomId, roomId);

// Narrow to fields consumed by the simulation and view. Do not spread network
// objects into the game: prototype keys, arbitrary strings/markup, and unused
// property graphs never leave this parser.
const copyPoint = (p) => ({ x: p.x, z: p.z });
function copyAnchor(p) {
  return {
    id: p.id,
    label: p.label,
    ...copyPoint(p),
    ...(p.entry ? { entry: copyPoint(p.entry) } : {}),
    ...(p.ring ? { ring: p.ring.map((q) => [q[0], q[1]]) } : {}),
    ...(p.width === undefined ? {} : { width: p.width }),
    ...(p.depth === undefined ? {} : { depth: p.depth }),
  };
}
const fields = (x, keys) => Object.fromEntries(keys.map((k) => [k, x[k]]));
function checkScene(s) {
  if (
    !obj(s) ||
    !key(s.id) ||
    !choose(s.kind, ["house", "tower", "arch"]) ||
    !anchor(s.location) ||
    !text(s.title) ||
    !choose(s.phase, ["dispatch", "rescue", "fire", "flight", "handoff", "scene", "complete"]) ||
    !whole(s.elapsed, 0, 86400 * 7) ||
    !yes(s.arrived) ||
    !yes(s.complete) ||
    !yes(s.assisted) ||
    !whole(s.revision) ||
    !text(s.source) ||
    !list(s.people, 4, person) ||
    !distinct(s.people, (p) => p.id) ||
    !arch(s.arch) ||
    !list(s.events, 256, event) ||
    !(s.kind === "house" ? fire(s.fire) : s.fire === null) ||
    !(s.kind === "tower" ? tower(s.tower) : s.tower === null)
  )
    return null;
  if (s.people.some((p) => p.roomId !== null && (!s.fire || !s.fire.rooms.some((r) => r.id === p.roomId))))
    return null;
  return {
    ...fields(s, [
      "id",
      "kind",
      "title",
      "phase",
      "elapsed",
      "arrived",
      "complete",
      "revision",
      "source",
      "assisted",
    ]),
    location: copyAnchor(s.location),
    people: s.people.map((p) =>
      fields(p, ["id", "label", "status", "room", "roomId", "rescuedBy", "exit", "assistAt", "fallback"]),
    ),
    fire: s.fire
      ? {
          ...fields(s.fire, [
            "stage",
            "label",
            "reportDelay",
            "origin",
            "interval",
            "progress",
            "nextSpread",
            "contained",
            "initial",
          ]),
          rooms: s.fire.rooms.map((r) => fields(r, ["id", "label", "burning", "checked", "contained"])),
          order: [...s.fire.order],
        }
      : null,
    arch: {
      ...fields(s.arch, ["requested", "stage", "flightTime", "eta", "lzStep", "careStep"]),
      zone: copyAnchor(s.arch.zone),
      position: s.arch.position ? { ...copyPoint(s.arch.position), height: s.arch.position.height } : null,
    },
    tower: s.tower ? fields(s.tower, ["level", "stage", "scenario"]) : null,
    events: s.events.map((e) => fields(e, ["at", "message", "by"])),
  };
}
export function validateRescueSnapshot(input) {
  if (
    !obj(input) ||
    !yes(input.busy) ||
    !list(input.actions, 32, action) ||
    !distinct(input.actions, (a) => a.id)
  )
    return null;
  const scene = input.scene === null ? null : checkScene(input.scene);
  if (
    (input.scene !== null && !scene) ||
    (!scene && input.actions.length) ||
    (scene?.complete && input.actions.length)
  )
    return null;
  const actions = input.actions.map((a) => ({
    id: a.id,
    label: a.label,
    service: a.service,
    target: {
      ...copyPoint(a.target),
      label: a.target.label,
      ...(a.target.roomId ? { roomId: a.target.roomId } : {}),
      ...(anchor(a.target) ? copyAnchor(a.target) : {}),
    },
  }));
  // Only scene-appropriate roles/IDs, and only references to existing subjects.
  if (
    scene &&
    actions.some((a) => {
      const [verb, id] = a.id.split(":");
      if (!scene.arrived) return a.id !== "respond";
      if (a.id === "respond") return true;
      if (["escort", "guide"].includes(verb)) return !scene.people.some((p) => p.id === id);
      if (["check", "contain"].includes(verb)) return !scene.fire?.rooms.some((r) => r.id === id);
      if (verb.startsWith("tower-")) return !scene.tower;
      return false;
    })
  )
    return null;
  return { scene, actions, busy: input.busy };
}
function parse(raw, max) {
  if (typeof raw !== "string" || raw.length > max) return null;
  try {
    const x = JSON.parse(raw);
    return obj(x) ? x : null;
  } catch {
    return null;
  }
}
function send(channel, msg, max = MAX_SNAPSHOT) {
  if (channel?.readyState !== "open" || channel.bufferedAmount > 65536) return false;
  try {
    const raw = JSON.stringify(msg);
    if (raw.length > max) return false;
    channel.send(raw);
    return true;
  } catch {
    return false;
  }
}
function freshRoom() {
  return (
    "rescue-" +
    [...globalThis.crypto.getRandomValues(new Uint8Array(16))]
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("")
  );
}
const validSignalRoom = (x) => typeof x === "string" && /^rescue-[0-9a-f]{32}$/.test(x);

const CSS = `
.d39-rescue-nearby{background:linear-gradient(130deg,#14375c,#264d66);border:1px solid #79daca88;border-radius:12px;color:#ecf9ff;font:800 15px/1.25 system-ui;min-height:44px;padding:10px 15px;cursor:pointer;width:100%}
.d39-rn-dialog{box-sizing:border-box;color:#eef7ff;background:#112740;border:1px solid #6faaac;border-radius:18px;width:min(660px,calc(100vw - 24px));max-height:min(90vh,90dvh);margin:auto;padding:0;overflow:auto;box-shadow:0 25px 80px #030b18c9;text-align:left;font:500 15px/1.45 system-ui}
.d39-rn-dialog *{box-sizing:border-box}
.d39-rn-dialog::backdrop{background:rgba(5,14,27,.8)}
.d39-rn-box{padding:20px;display:grid;gap:13px}
.d39-rn-head{display:flex;align-items:center;justify-content:space-between;gap:12px}
.d39-rn-dialog h2{font-size:22px;margin:0;color:#fff}
.d39-rn-dialog h3{font-size:16px;color:#e5f0ff;margin:0 0 5px}
.d39-rn-dialog p,.d39-rn-dialog ol{margin:0;color:#bfd3e3}
.d39-rn-dialog ol{padding-left:24px;display:grid;gap:6px}
.d39-rn-dialog .rn-row{display:flex;gap:8px;flex-wrap:wrap}
.d39-rn-dialog button{background:#29435b;border:1px solid #5c809a;border-radius:8px;color:#f2f8ff;min-height:44px;padding:9px 13px;cursor:pointer;font:700 15px/1.25 system-ui}
.d39-rn-dialog button.rn-primary{color:#0c2632;background:#75e4d3;border-color:#75e4d3}
.d39-rn-dialog button:disabled{opacity:.55;cursor:default}
.d39-rn-dialog :is(button,textarea):focus-visible,.d39-rescue-nearby:focus-visible{outline:3px solid #ffbf52;outline-offset:2px}
.d39-rn-dialog textarea{width:100%;height:94px;min-height:70px;max-height:200px;background:#071828;color:#eaf7ff;border:1px solid #59788a;border-radius:8px;font:13px/1.3 ui-monospace,monospace;padding:9px;resize:vertical;overflow:auto}
.d39-rn-dialog label{display:grid;gap:6px;font-weight:800;color:#d3e3ed}
.d39-rn-dialog .rn-status{border-radius:9px;border-left:3px solid #75e4d3;background:#1e3c51;padding:9px 12px;font-size:14px}
.d39-rn-dialog .rn-warning{border-color:#ffb45b;color:#ffe3b7}
.d39-rn-dialog .rn-card{padding:12px;border:1px solid #365974;border-radius:12px;background:#172f48;display:grid;gap:7px}
@media(max-width:500px){.d39-rn-box{padding:14px}.d39-rn-dialog .rn-row button{flex:1 1 auto}.d39-rn-dialog h2{font-size:19px}}
`;

export function setupNearby({ root, readHost, onCommand, onGuest, onChange }) {
  if (
    !root?.ownerDocument ||
    ![readHost, onCommand, onGuest, onChange].every((f) => typeof f === "function")
  )
    throw Error("Nearby play needs a menu and game callbacks");
  const doc = root.ownerDocument,
    win = doc.defaultView ?? globalThis,
    peers = new Map();
  const make = (tag, value = "", className = "") => {
    const el = doc.createElement(tag);
    if (value) el.textContent = value;
    if (className) el.className = className;
    return el;
  };
  const style = make("style", CSS);
  doc.head.append(style);
  const launch = make("button", "Local Area Network (LAN)", "d39-rescue-nearby");
  launch.type = "button";
  launch.dataset.rescueLan = "open";
  root.append(launch);
  const dialog = make("dialog", "", "d39-rn-dialog");
  dialog.setAttribute("aria-label", "Rescue Shift nearby play");
  doc.body.append(dialog);
  const box = make("div", "", "d39-rn-box");
  dialog.append(box);
  let guestLink = null,
    pending = null,
    generation = 0,
    room = freshRoom(),
    view = "home",
    changedAt = Date.now(),
    modeStatus = "";
  let epoch = 0,
    previousId = Symbol(),
    hostState = null,
    hostJSON = "",
    handling = false,
    lastAcceptedAt = -Infinity;
  let resumeFocus = null,
    guestState = null,
    lastGuestSeq = -1,
    lastGuestEpoch = -1,
    lastGuestRevision = -1,
    commandSeq = 0,
    closed = false;
  const now = () => Date.now();
  const report = (value) => {
    if (value !== modeStatus) {
      modeStatus = value;
      onChange(value);
    }
  };
  const connected = () => !!guestLink || peers.size > 0;
  function button(label, action, callback, primary = false) {
    const b = make("button", label, primary ? "rn-primary" : "");
    b.type = "button";
    b.dataset.rescueLan = action;
    b.addEventListener("click", callback);
    return b;
  }
  const row = (...children) => {
    const el = make("div", "", "rn-row");
    el.append(...children);
    return el;
  };
  const card = (title, body) => {
    const el = make("div", "", "rn-card");
    el.append(make("h3", title), make("p", body));
    return el;
  };
  function field(label, name, raw = "", readOnly = false) {
    const el = make("label", label),
      area = make("textarea");
    area.dataset.rescueLan = name;
    area.autocomplete = "off";
    area.autocapitalize = "off";
    area.spellcheck = false;
    area.maxLength = 65536;
    area.readOnly = readOnly;
    area.value = raw;
    el.append(area);
    return { el, area };
  }
  let statusNode = null;
  function status(message, bad = false) {
    if (statusNode) {
      statusNode.textContent = message;
      statusNode.classList.toggle("rn-warning", bad);
    }
  }
  function refreshLabel() {
    launch.textContent = guestLink
      ? "LAN · Guest"
      : peers.size
        ? "LAN · " + (peers.size + 1) + " players"
        : "Local Area Network (LAN)";
  }
  function begin(title, intro, where) {
    view = where;
    box.replaceChildren();
    const header = make("div", "", "d39-rn-head");
    header.append(make("h2", title), button("Close", "close", closeMenu));
    box.append(header);
    if (intro) box.append(make("p", intro));
    statusNode = make("p", "", "rn-status");
    statusNode.setAttribute("aria-live", "polite");
    return box;
  }
  function finish(note) {
    box.append(statusNode);
    status(note);
  }
  function cancelPending() {
    generation++;
    const p = pending;
    pending = null;
    if (p) {
      p.controller.abort();
      p.link?.close();
    }
  }
  function closeMenu() {
    cancelPending();
    if (dialog.open) dialog.close();
    refreshLabel();
    resumeFocus?.focus?.({ preventScroll: true });
  }
  function showHome() {
    cancelPending();
    refreshLabel();
    begin(
      "Local Area Network (LAN)",
      "Work the same Rescue Shift incident on up to four devices with one host and three guests.",
      "home",
    );
    if (guestLink) {
      box.append(
        card(
          "Joined the host",
          "The host selects calls and can request a relief crew. Your actions update the shared rescue scene.",
        ),
      );
      box.append(
        row(
          button("Return to shift", "return", closeMenu, true),
          button("Leave nearby game", "leave", () => {
            disconnect();
            showHome();
          }),
        ),
      );
    } else {
      box.append(
        card(
          peers.size ? "Hosting · " + (peers.size + 1) + " players" : "Host a game",
          "Choose the incident and invite another device. Every player can perform available EMS and fire actions.",
        ),
      );
      if (peers.size < SLOTS.length)
        box.append(
          row(button(peers.size ? "Invite another player" : "Host game", "host", startHost, true)),
        );
      if (!peers.size) {
        box.append(
          card("Join a nearby game", "Paste your host’s private invitation and send the reply back."),
        );
        box.append(row(button("Join game", "join", showJoin)));
      } else {
        for (const slot of peers.keys())
          box.append(
            row(
              make("p", "Player " + slot.slice(1) + " connected"),
              button("Remove player " + slot.slice(1), "remove-" + slot, () => {
                dropHost(slot);
                showHome();
              }),
            ),
          );
        box.append(
          row(
            button("End nearby game", "end", () => {
              disconnect();
              showHome();
            }),
          ),
        );
      }
    }
    box.append(button("Setup guide & troubleshooting", "guide", showGuide));
    finish(
      connected()
        ? "Connected on the local network."
        : "Use the same Wi-Fi or personal hotspot and share codes only with trusted players.",
    );
  }
  function showGuide() {
    cancelPending();
    begin(
      "Nearby setup",
      "No online lobby or game server is used. Both devices must open Rescue Shift on the same compatible game version.",
      "guide",
    );
    const ol = make("ol");
    for (const step of [
      "Connect the devices to the same Wi-Fi or to the host’s personal hotspot. Allow local network access if prompted.",
      "As host, choose Host game and copy or share the private invitation with one intended guest.",
      "As a guest, choose Join game, paste the full invitation, and create a reply. Send that reply to the host and keep the screen open.",
      "As host, paste the full reply and select Connect player. Wait for both devices to show Connected.",
      "Return to Rescue Shift. The host selects the incident. Guests choose the available rescue actions. The host can invite two more guests.",
    ])
      ol.append(make("li", step));
    box.append(ol);
    box.append(
      card(
        "Pairing timed out",
        "Refresh Rescue Shift on both devices, generate a new invitation, allow local-network access, and keep both devices awake. A guest Wi-Fi network, VPN, or access-point isolation can block direct connections.",
      ),
    );
    box.append(
      card(
        "No candidate or WebRTC unavailable",
        "Use a current browser supporting WebRTC data channels and local network access. Try a different local network or personal hotspot. Unsupported browsers and consoles cannot join via this menu.",
      ),
    );
    box.append(
      card(
        "How far can we play?",
        "Stay within reach of the same private Wi-Fi network. Walls, range and device settings can interrupt play. This mode uses a direct data channel. It needs no Bluetooth pairing, public lobby or dedicated game server.",
      ),
    );
    box.append(
      card(
        "If someone drops out",
        "The host can finish the call alone. Return to the dispatch desk, rejoin the same network, then exchange fresh codes. If the host closes the game, start a new room. Calls do not migrate to another device.",
      ),
    );
    box.append(
      card(
        "Sharing the call",
        "Everyone sees the same incident. Choose one action at a time. Guests can search, run the landing zone and help with care. The host can pause for the airway game. Use separate devices for LAN play.",
      ),
    );
    box.append(
      card(
        "Private codes",
        "Invitation and reply codes are temporary. Copy all text, including punctuation, and send only to your intended player. This does not discover nearby devices or open internet matchmaking.",
      ),
    );
    box.append(row(button("Back", "back", showHome, true)));
    finish(
      "For best results, update both devices, use a trusted local network, and keep the game visible.",
    );
  }
  function showJoin() {
    if (peers.size || guestLink) return showHome();
    cancelPending();
    begin("Join nearby game", "Paste the invitation from the host’s device.", "join");
    const f = field("Host invitation", "invite");
    box.append(f.el);
    box.append(
      row(
        button("Create reply", "create-reply", () => startGuest(f.area.value.trim()), true),
        button("Back", "back", showHome),
      ),
    );
    finish("Ask the host to make a new private invitation if you don't have one.");
    f.area.focus();
  }
  async function share(raw, area) {
    try {
      const result = await sharePairing(raw, win.navigator);
      status(
        result === "copied"
          ? "Code copied. Send it to the intended player."
          : result === "shared"
            ? "Share opened."
            : result === "cancelled"
              ? "Sharing cancelled."
              : "Select and copy the complete code manually.",
      );
      if (result === "manual") {
        area.focus();
        area.select();
      }
    } catch {
      area.focus();
      area.select();
      status("Select and copy the complete code manually.");
    }
  }
  function startPair(kind) {
    cancelPending();
    const p = { kind, token: generation, controller: new AbortController(), link: null, created: now() };
    pending = p;
    return p;
  }
  const active = (p) =>
    pending === p && generation === p.token && dialog.open && !p.controller.signal.aborted && !closed;
  function pairingFailed(p, e) {
    if (!active(p)) return;
    cancelPending();
    if (p.kind === "host") showHome();
    else showJoin();
    status(
      (typeof e?.message === "string" ? e.message : "Pairing failed") +
        ". Generate a new invitation and retry.",
      true,
    );
  }
  async function startHost() {
    if (guestLink || peers.size >= SLOTS.length) return showHome();
    const slot = SLOTS.find((s) => !peers.has(s));
    if (!slot) return;
    const p = startPair("host");
    begin("Invite Player " + slot.slice(1), "Generating a private local invitation…", "host");
    box.append(button("Cancel", "cancel", showHome));
    finish("Keep this game open.");
    try {
      p.link = await createNearbyInvite({ room, slot, build: BUILD });
      if (!active(p)) {
        p.link.close();
        return;
      }
      begin(
        "Invite Player " + slot.slice(1),
        "Send this invitation to the guest. Then paste their reply below.",
        "host",
      );
      const f = field("Your invitation", "offer", p.link.offer, true),
        reply = field("Guest reply", "reply");
      box.append(
        f.el,
        row(button("Copy / share invitation", "share-offer", () => share(p.link.offer, f.area), true)),
        reply.el,
      );
      const connect = button(
        "Connect player",
        "host-connect",
        async () => {
          if (!active(p) || connect.disabled) return;
          if (!reply.area.value.trim()) return status("Paste the full reply first.", true);
          connect.disabled = true;
          status("Connecting player…");
          try {
            await p.link.accept(reply.area.value.trim());
            const ch = await waitForNearbyChannel(p.link.channel, {
              timeoutMs: PAIR_TIMEOUT,
              signal: p.controller.signal,
            });
            if (!active(p)) {
              p.link.close();
              return;
            }
            pending = null;
            attachHost(slot, p.link, ch);
            report("Nearby · Player " + slot.slice(1) + " joined");
            showHome();
          } catch (e) {
            pairingFailed(p, e);
          }
        },
        true,
      );
      box.append(row(connect, button("Cancel", "cancel", showHome)));
      finish("The invitation expires if the connection is not completed.");
    } catch (e) {
      pairingFailed(p, e);
    }
  }
  async function startGuest(raw) {
    if (peers.size || guestLink) return;
    const signal = parse(raw, 65536);
    if (
      !signal ||
      !validSignalRoom(signal.room) ||
      !SLOTS.includes(signal.slot) ||
      signal.build !== BUILD ||
      signal.type !== "offer"
    ) {
      return status("This is not a compatible Rescue Shift invitation. Paste the full private code.", true);
    }
    const p = startPair("guest");
    begin("Creating reply", "Preparing the connection to your host…", "join");
    box.append(button("Cancel", "cancel", showJoin));
    finish("Keep this game open.");
    try {
      p.link = await answerNearbyInvite(raw, { build: BUILD });
      if (!active(p)) {
        p.link.close();
        return;
      }
      begin(
        "Reply to your host",
        "Send the complete reply to the host and keep this screen open while they connect.",
        "join",
      );
      const f = field("Your reply", "answer", p.link.answer, true);
      box.append(
        f.el,
        row(
          button("Copy / share reply", "share-answer", () => share(p.link.answer, f.area), true),
          button("Cancel", "cancel", showJoin),
        ),
      );
      finish("Waiting for host to connect…");
      const ch = await waitForNearbyChannel(p.link.channel, {
        timeoutMs: PAIR_TIMEOUT,
        signal: p.controller.signal,
      });
      if (!active(p)) {
        p.link.close();
        return;
      }
      pending = null;
      attachGuest(p.link, ch);
      report("Nearby · Joined as Player " + p.link.slot.slice(1));
      showHome();
    } catch (e) {
      pairingFailed(p, e);
    }
  }
  function hostSnapshot() {
    let state;
    try {
      state = validateRescueSnapshot(readHost());
    } catch {
      return null;
    }
    if (!state) return null;
    const id = state.scene?.id ?? null;
    if (id !== previousId) {
      previousId = id;
      epoch++;
      hostJSON = "";
    }
    const serialized = JSON.stringify(state);
    if (serialized.length > MAX_SNAPSHOT - 512) return null;
    if (serialized !== hostJSON) {
      hostJSON = serialized;
      hostState = state;
      changedAt = now();
    }
    return hostState;
  }
  function transmitSnapshot(peer, force = false) {
    const data = hostSnapshot();
    if (!data) return;
    if (!force && peer.sentChange === changedAt && now() - peer.sentAt < 1000) return;
    if (send(peer.channel, { v: V, room, kind: "state", epoch, seq: ++peer.tx, data })) {
      peer.sentAt = now();
      peer.sentChange = changedAt;
    }
  }
  function dropHost(slot) {
    const peer = peers.get(slot);
    if (!peer) return;
    peers.delete(slot);
    peer.channel.removeEventListener("message", peer.message);
    peer.channel.removeEventListener("close", peer.close);
    peer.channel.removeEventListener("error", peer.close);
    peer.link.close();
    refreshLabel();
    report("Nearby · Player " + slot.slice(1) + " disconnected");
  }
  function attachHost(slot, link, channel) {
    if (peers.has(slot) || guestLink) {
      link.close();
      throw Error("Guest seat unavailable");
    }
    const peer = {
      link,
      channel,
      rx: -1,
      tx: 0,
      lastSeen: now(),
      lastAction: -Infinity,
      sentAt: 0,
      sentChange: null,
    };
    peer.close = () => {
      dropHost(slot);
      if (dialog.open && view === "home") showHome();
    };
    peer.message = (e) => {
      if (peers.get(slot) !== peer) return;
      const m = parse(e.data, MAX_CONTROL);
      if (
        !m ||
        m.v !== V ||
        m.room !== room ||
        m.slot !== slot ||
        !whole(m.seq) ||
        m.seq <= peer.rx ||
        !choose(m.kind, ["heartbeat", "command"])
      )
        return;
      peer.rx = m.seq;
      peer.lastSeen = now();
      if (m.kind === "heartbeat") return;
      if (!validId(m.id) || !whole(m.epoch) || !whole(m.revision) || now() - peer.lastAction < 125) return;
      const state = hostSnapshot();
      if (
        !state?.scene ||
        state.busy ||
        handling ||
        m.epoch !== epoch ||
        m.sceneId !== state.scene.id ||
        m.revision > state.scene.revision ||
        !state.actions.some((a) => a.id === m.id) ||
        now() - lastAcceptedAt < 100
      )
        return;
      // No remote dispatch/stand-down, actor identity, position, result, or
      // arbitrary game commands. Re-check the host's current action list now.
      peer.lastAction = lastAcceptedAt = now();
      handling = true;
      try {
        const result = onCommand(m.id, "Player " + slot.slice(1));
        Promise.resolve(result)
          .catch(() => {})
          .finally(() => {
            handling = false;
          });
      } catch {
        handling = false;
      }
    };
    peers.set(slot, peer);
    channel.addEventListener("message", peer.message);
    channel.addEventListener("close", peer.close);
    channel.addEventListener("error", peer.close);
    refreshLabel();
    transmitSnapshot(peer, true);
  }
  function dropGuest(message) {
    const g = guestLink;
    if (!g) return;
    guestLink = null;
    guestState = null;
    lastGuestSeq = -1;
    lastGuestEpoch = -1;
    lastGuestRevision = -1;
    commandSeq = 0;
    g.channel.removeEventListener("message", g.message);
    g.channel.removeEventListener("close", g.close);
    g.channel.removeEventListener("error", g.close);
    g.link.close();
    refreshLabel();
    onGuest(null);
    report(message ?? "Nearby · Host disconnected");
  }
  function attachGuest(link, channel) {
    if (guestLink || peers.size) {
      link.close();
      throw Error("End your existing game first");
    }
    const g = { link, channel, lastSeen: now(), lastSent: 0 };
    guestLink = g;
    guestState = null;
    lastGuestSeq = -1;
    lastGuestEpoch = -1;
    lastGuestRevision = -1;
    commandSeq = 0;
    g.close = () => {
      dropGuest();
      if (dialog.open && view === "home") showHome();
    };
    g.message = (e) => {
      if (guestLink !== g) return;
      const m = parse(e.data, MAX_SNAPSHOT);
      if (
        !m ||
        m.v !== V ||
        m.room !== link.room ||
        m.kind !== "state" ||
        !whole(m.seq) ||
        m.seq <= lastGuestSeq ||
        !whole(m.epoch) ||
        m.epoch < lastGuestEpoch
      )
        return;
      const data = validateRescueSnapshot(m.data);
      if (!data) return;
      if (m.epoch === lastGuestEpoch && (data.scene?.id ?? null) !== (guestState?.scene?.id ?? null))
        return;
      if (m.epoch === lastGuestEpoch && data.scene && data.scene.revision < lastGuestRevision) return;
      g.lastSeen = now();
      lastGuestSeq = m.seq;
      lastGuestEpoch = m.epoch;
      lastGuestRevision = data.scene?.revision ?? -1;
      const serialized = JSON.stringify(data);
      if (serialized !== g.lastJSON) {
        g.lastJSON = serialized;
        guestState = data;
        onGuest(data);
      }
    };
    channel.addEventListener("message", g.message);
    channel.addEventListener("close", g.close);
    channel.addEventListener("error", g.close);
    refreshLabel();
    heartbeat(g);
  }
  function heartbeat(g) {
    if (
      send(
        g.channel,
        { v: V, room: g.link.room, slot: g.link.slot, kind: "heartbeat", seq: ++commandSeq },
        MAX_CONTROL,
      )
    )
      g.lastSent = now();
  }
  function sendCommand(id) {
    const g = guestLink,
      d = guestState;
    if (!g || !d?.scene || d.busy || !validId(id) || !d.actions.some((a) => a.id === id)) return false;
    return send(
      g.channel,
      {
        v: V,
        room: g.link.room,
        slot: g.link.slot,
        kind: "command",
        seq: ++commandSeq,
        sceneId: d.scene.id,
        epoch: lastGuestEpoch,
        revision: d.scene.revision,
        id,
      },
      MAX_CONTROL,
    );
  }
  function tick() {
    if (closed) return;
    if (pending && now() - pending.created > PAIR_TIMEOUT) {
      cancelPending();
      if (dialog.open) {
        showHome();
        status("Pairing expired. Create a new invitation.", true);
      }
    }
    if (guestLink) {
      const g = guestLink;
      if (g.channel.readyState !== "open" || now() - g.lastSeen > TIMEOUT) {
        dropGuest("Nearby · Host connection lost");
        if (dialog.open && view === "home") showHome();
      } else if (now() - g.lastSent >= 1000) heartbeat(g);
      return;
    }
    for (const [slot, p] of peers) {
      if (p.channel.readyState !== "open" || now() - p.lastSeen > TIMEOUT) dropHost(slot);
      else transmitSnapshot(p);
    }
  }
  function disconnect() {
    cancelPending();
    dropGuest("Nearby · Left host");
    for (const slot of [...peers.keys()]) dropHost(slot);
    room = freshRoom();
    hostState = null;
    hostJSON = "";
    previousId = Symbol();
    epoch = 0;
    handling = false;
    lastAcceptedAt = -Infinity;
    refreshLabel();
    report("Nearby play disconnected");
  }
  function openMenu() {
    if (closed || dialog.open) return;
    resumeFocus = doc.activeElement;
    dialog.showModal();
    showHome();
    box.querySelector("button")?.focus();
  }
  function gamepad(input) {
    if (!dialog.open) return false;
    const k = String(input).toLowerCase();
    if (["back", "escape", "b"].includes(k)) {
      closeMenu();
      return true;
    }
    if (["confirm", "select", "enter", "a", "ok"].includes(k)) {
      const el = doc.activeElement;
      if (dialog.contains(el) && el.tagName === "BUTTON" && !el.disabled) el.click();
      return true;
    }
    if (["up", "down", "left", "right", "arrowup", "arrowdown", "arrowleft", "arrowright"].includes(k)) {
      const items = [...box.querySelectorAll("button,textarea")].filter(
        (x) => !x.disabled && x.getClientRects().length,
      );
      const i = items.indexOf(doc.activeElement),
        step = k.endsWith("up") || k.endsWith("left") ? -1 : 1;
      if (items.length)
        items[i < 0 ? (step > 0 ? 0 : items.length - 1) : (i + step + items.length) % items.length].focus();
      return true;
    }
    return false;
  }
  launch.addEventListener("click", openMenu);
  dialog.addEventListener("cancel", (e) => {
    e.preventDefault();
    closeMenu();
  });
  dialog.addEventListener("close", () => {
    if (!dialog.open) cancelPending();
    refreshLabel();
  });
  win.addEventListener("pagehide", () => {
    closed = true;
    disconnect();
  });
  win.addEventListener("pageshow", () => {
    closed = false;
  });
  return {
    get guest() {
      return !!guestLink;
    },
    get connected() {
      return connected();
    },
    send: sendCommand,
    disconnect,
    tick,
    get isOpen() {
      return dialog.open;
    },
    gamepad,
  };
}
