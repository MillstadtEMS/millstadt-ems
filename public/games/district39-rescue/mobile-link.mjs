// Phone/tablet-friendly offline pairing utilities. No sign-in, internet
// service, backend, or external asset fetch. A renderer supplies an offline QR
// encoder/decoder; these are bounded QR payload frames, not QR images.
import { answerNearbyInvite, createNearbyClient } from "./nearby-lan.mjs";
const MAX = 65536,
  CHUNK = 640,
  PREFIX = "D39-1:",
  allowed = /^[A-Za-z0-9_\-]+$/;
function fail() {
  throw Error("Invalid District 39 pairing code; scan or share the complete code again");
}
function bytesTo64(bytes) {
  let s = "";
  for (let i = 0; i < bytes.length; i += 8192) s += String.fromCharCode(...bytes.subarray(i, i + 8192));
  return btoa(s).replaceAll("+", "-").replaceAll("/", "_").replace(/=+$/, "");
}
function from64(s) {
  if (!allowed.test(s) || s.length > Math.ceil((MAX * 4) / 3)) fail();
  const b = atob(s.replaceAll("-", "+").replaceAll("_", "/"));
  return Uint8Array.from(b, (c) => c.charCodeAt(0));
}
// CRC detects accidental truncation/corrupted scans; the peer room, build,
// slot and cryptographic invitation nonce still authorize the handshake.
function crc32(bytes) {
  let crc = 0xffffffff;
  for (const b of bytes) {
    crc ^= b;
    for (let i = 0; i < 8; i++) crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
  }
  return ((crc ^ 0xffffffff) >>> 0).toString(16).padStart(8, "0");
}
function validateSignal(raw) {
  if (typeof raw !== "string" || raw.length > MAX) fail();
  let m;
  try {
    m = JSON.parse(raw);
  } catch {
    fail();
  }
  if (
    !m ||
    m.v !== 1 ||
    !["offer", "answer"].includes(m.type) ||
    !m.description ||
    m.description.type !== m.type ||
    typeof m.description.sdp !== "string" ||
    !m.description.sdp ||
    !/^P[1-4]$/.test(m.slot) ||
    !["room", "nonce", "build"].every((k) => typeof m[k] === "string" && m[k] && m[k].length <= 128)
  )
    fail();
  return raw;
}
export function pairingFrames(raw) {
  validateSignal(raw);
  const bytes = new TextEncoder().encode(raw);
  if (bytes.length > MAX) fail();
  const payload = bytesTo64(bytes),
    hash = crc32(bytes),
    count = Math.ceil(payload.length / CHUNK);
  return Array.from(
    { length: count },
    (_, i) => PREFIX + hash + ":" + (i + 1) + "/" + count + ":" + payload.slice(i * CHUNK, (i + 1) * CHUNK),
  );
}
export function createPairingCollector() {
  let hash = null,
    total = 0,
    pieces = new Map();
  const reset = () => {
    hash = null;
    total = 0;
    pieces.clear();
  };
  function read(text) {
    // Full text (native share or clipboard), or one camera-scanned frame.
    if (typeof text !== "string" || text.length > MAX) fail();
    text = text.trim();
    if (text.startsWith("{")) return { complete: true, raw: validateSignal(text) };
    const m = /^D39-1:([0-9a-f]{8}):(\d{1,3})\/(\d{1,3}):([A-Za-z0-9_-]{1,640})$/.exec(text);
    if (!m) fail();
    const index = Number(m[2]),
      n = Number(m[3]);
    if (
      n < 1 ||
      n > Math.ceil((MAX * 4) / 3 / CHUNK) ||
      index < 1 ||
      index > n ||
      (index < n && m[4].length !== CHUNK)
    )
      fail();
    if (hash && hash !== m[1])
      throw Error("This code belongs to another invitation; reset the scanner first");
    if (hash && n !== total) fail();
    hash = m[1];
    total = n;
    if (pieces.has(index) && pieces.get(index) !== m[4]) fail();
    pieces.set(index, m[4]);
    if (pieces.size < total) return { complete: false, received: pieces.size, total };
    const encoded = Array.from({ length: total }, (_, i) => pieces.get(i + 1)).join("");
    const bytes = from64(encoded);
    if (bytes.length > MAX || crc32(bytes) !== hash) {
      reset();
      fail();
    }
    const raw = validateSignal(new TextDecoder("utf-8", { fatal: true }).decode(bytes));
    reset();
    return { complete: true, raw };
  }
  return { read, reset };
}
export async function sharePairing(raw, navigator = globalThis.navigator) {
  validateSignal(raw);
  // Native share targets (AirDrop, Nearby/Quick Share where supported) or
  // clipboard. Do not select a target or send to an internet service.
  if (typeof navigator?.share === "function") {
    try {
      await navigator.share({ title: "District 39 nearby pairing", text: raw });
      return "shared";
    } catch (e) {
      if (e?.name === "AbortError") return "cancelled";
    }
  }
  if (typeof navigator?.clipboard?.writeText === "function") {
    try {
      await navigator.clipboard.writeText(raw);
      return "copied";
    } catch {}
  }
  return "manual"; // UI can present a selectable text field or QR frames.
}
export async function waitForNearbyChannel(channelPromise, { timeoutMs = 20000, signal } = {}) {
  if (signal?.aborted) throw Error("Pairing cancelled");
  let timer,
    channel,
    open,
    close,
    abort,
    settled = false;
  try {
    return await Promise.race([
      new Promise((_, reject) => {
        timer = setTimeout(
          () =>
            reject(Error("Nearby connection timed out; check same Wi-Fi and local network permissions")),
          timeoutMs,
        );
        abort = () => reject(Error("Pairing cancelled"));
        signal?.addEventListener("abort", abort, { once: true });
      }),
      Promise.resolve(channelPromise).then((c) => {
        if (settled || signal?.aborted) throw Error("Pairing cancelled");
        channel = c;
        if (c.readyState === "open") return c;
        if (c.readyState === "closed" || c.readyState === "closing")
          throw Error("Nearby connection closed");
        return new Promise((resolve, reject) => {
          open = () => resolve(c);
          close = () => reject(Error("Nearby connection closed"));
          c.addEventListener("open", open);
          c.addEventListener("close", close);
        });
      }),
    ]);
  } finally {
    settled = true;
    clearTimeout(timer);
    signal?.removeEventListener("abort", abort);
    if (channel) {
      channel.removeEventListener("open", open);
      channel.removeEventListener("close", close);
    }
  }
}
// Host/guest APIs used by the existing title screen. No separate game world.
export async function startMobileHostPairing({ lobby, crewId, slot, options }) {
  const invitation = await lobby.invite(crewId, slot, options);
  let finished = false,
    closed = false;
  const controller = new AbortController();
  return {
    raw: invitation.offer,
    frames: pairingFrames(invitation.offer),
    async connect(raw) {
      if (closed || finished) throw Error("Pairing is no longer available");
      finished = true;
      try {
        await invitation.accept(validateSignal(raw));
        const channel = await waitForNearbyChannel(invitation.channel, { signal: controller.signal });
        if (closed) throw Error("Pairing cancelled");
        return lobby.attach(crewId, slot, channel);
      } catch (e) {
        if (!closed) {
          closed = true;
          lobby.release(crewId, slot);
        }
        throw e;
      }
    },
    cancel() {
      if (!closed) {
        closed = true;
        controller.abort();
        lobby.release(crewId, slot);
      }
    },
  };
}
export async function startMobileGuestPairing({ raw, build, Peer }) {
  const reply = await answerNearbyInvite(validateSignal(raw), { build, Peer });
  let used = false,
    cancelled = false;
  const controller = new AbortController();
  return {
    raw: reply.answer,
    frames: pairingFrames(reply.answer),
    slot: reply.slot,
    async connect(callbacks = {}) {
      if (cancelled || used) throw Error("Pairing is no longer available");
      used = true;
      try {
        const channel = await waitForNearbyChannel(reply.channel, { signal: controller.signal });
        return createNearbyClient({ ...callbacks, channel, room: reply.room, slot: reply.slot, build });
      } catch (e) {
        reply.close();
        throw e;
      }
    },
    cancel() {
      cancelled = true;
      controller.abort();
      reply.close();
    },
  };
}
// Mobile backgrounding must never leave the host with last pedal held.
// Join again explicitly if the host or guest was suspended.
export function bindNearbyMobileLifecycle({
  client,
  readInput,
  document = globalThis.document,
  window = globalThis.window,
  intervalMs = 50,
  onPaused = () => {},
}) {
  let stopped = false,
    armed = false;
  function sample() {
    if (stopped || document?.hidden) return;
    const value = readInput?.() ?? {};
    const moving =
      [value.gas, value.reverse, value.steer, value.moveX, value.moveY, value.lookX, value.lookY].some(
        (x) => Math.abs(Number(x) || 0) > 0.04,
      ) || value.brake;
    if (!armed) {
      if (moving) {
        client.heartbeat();
        return;
      }
      armed = true;
    }
    client.input(value);
  }
  function stop() {
    if (stopped) return;
    stopped = true;
    clearInterval(timer);
    document?.removeEventListener("visibilitychange", hidden);
    window?.removeEventListener("pagehide", stop);
    client.input({});
    client.close();
    onPaused();
  }
  function hidden() {
    if (document.hidden) stop();
  }
  const timer = setInterval(sample, intervalMs);
  document?.addEventListener("visibilitychange", hidden);
  window?.addEventListener("pagehide", stop);
  sample();
  return { stop, sample };
}
