// Nearby local crew networking. No online lobby, STUN, TURN, or game server.
// Each nearby peer exchanges a one-time offer / answer offline (QR or clipboard).
// The host device is the sole authority for game state, physics, and call tasks.
const VERSION = 1,
  CHANNEL = "district39-local-crew-v1",
  MAX_SIGNAL = 65536,
  MAX_PACKET = 8192;
const isObject = (x) => x !== null && typeof x === "object" && !Array.isArray(x);
const safeString = (x, n = 128) => typeof x === "string" && x.length > 0 && x.length <= n;
function parseJSON(raw, limit) {
  if (typeof raw !== "string" || raw.length > limit) throw Error("Invalid local crew packet");
  const value = JSON.parse(raw);
  if (!isObject(value)) throw Error("Not a crew packet");
  return value;
}
function signal(raw, expected) {
  const result = parseJSON(raw, MAX_SIGNAL);
  if (
    result.v !== VERSION ||
    result.type !== expected ||
    !safeString(result.room) ||
    !safeString(result.slot, 4) ||
    !safeString(result.nonce, 128) ||
    !safeString(result.build, 128) ||
    !isObject(result.description) ||
    result.description.type !== expected ||
    !safeString(result.description.sdp, MAX_SIGNAL)
  )
    throw Error("Invalid nearby pairing code");
  return result;
}
function makeNonce() {
  return [...crypto.getRandomValues(new Uint8Array(16))]
    .map((x) => x.toString(16).padStart(2, "0"))
    .join("");
}
function createPeer(Peer) {
  if (typeof Peer !== "function") throw Error("Nearby play is unavailable on this device");
  return new Peer({ iceServers: [], iceTransportPolicy: "all" });
}
async function gather(peer, timeout = 12000) {
  if (peer.iceGatheringState !== "complete")
    await new Promise((resolve, reject) => {
      const done = () => {
        if (peer.iceGatheringState === "complete") {
          clearTimeout(timer);
          peer.removeEventListener("icegatheringstatechange", done);
          resolve();
        }
      };
      const timer = setTimeout(() => {
        peer.removeEventListener("icegatheringstatechange", done);
        reject(Error("No local network candidates; check nearby network permissions / Wi-Fi"));
      }, timeout);
      peer.addEventListener("icegatheringstatechange", done);
      done();
    });
  if (!peer.localDescription?.sdp?.includes("a=candidate:"))
    throw Error("No direct local network path was found");
}
function code(type, peer, meta) {
  return JSON.stringify({
    v: VERSION,
    type,
    ...meta,
    description: { type: peer.localDescription.type, sdp: peer.localDescription.sdp },
  });
}

export async function createNearbyInvite({
  room,
  slot,
  build,
  Peer = globalThis.RTCPeerConnection,
  nonce = makeNonce(),
}) {
  if (!safeString(room) || !/^P[1-4]$/.test(slot) || !safeString(build))
    throw Error("Invalid nearby slot or build");
  const peer = createPeer(Peer),
    channel = peer.createDataChannel(CHANNEL, { ordered: true });
  const meta = { room, slot, build, nonce };
  let answered = false;
  try {
    await peer.setLocalDescription(await peer.createOffer());
    await gather(peer);
  } catch (e) {
    peer.close();
    throw e;
  }
  return {
    peer,
    channel,
    slot,
    offer: code("offer", peer, meta),
    async accept(raw) {
      if (answered) throw Error("Invite already used");
      const answer = signal(raw, "answer");
      for (const k of ["room", "slot", "build", "nonce"])
        if (answer[k] !== meta[k]) throw Error("Pairing answer belongs to a different crew or build");
      await peer.setRemoteDescription(answer.description);
      answered = true;
    },
    close() {
      peer.close();
    },
  };
}

export async function answerNearbyInvite(raw, { build, Peer = globalThis.RTCPeerConnection } = {}) {
  const offer = signal(raw, "offer");
  if (build !== offer.build) throw Error("Both nearby devices must run the same District 39 build");
  const peer = createPeer(Peer);
  let resolveChannel, rejectChannel;
  const channel = new Promise((a, b) => {
    resolveChannel = a;
    rejectChannel = b;
  });
  // Attach a rejection handler immediately if the offer fails before the
  // caller has a chance to await the channel.
  channel.catch(() => {});
  const event = ({ channel: c }) => {
    if (c.label === CHANNEL) resolveChannel(c);
    else c.close();
  };
  peer.addEventListener("datachannel", event);
  peer.addEventListener("connectionstatechange", () => {
    if (["failed", "closed"].includes(peer.connectionState))
      rejectChannel(Error("Nearby connection closed"));
  });
  try {
    await peer.setRemoteDescription(offer.description);
    await peer.setLocalDescription(await peer.createAnswer());
    await gather(peer);
    return {
      peer,
      channel,
      slot: offer.slot,
      room: offer.room,
      answer: code("answer", peer, {
        room: offer.room,
        slot: offer.slot,
        build: offer.build,
        nonce: offer.nonce,
      }),
      close() {
        peer.close();
      },
    };
  } catch (e) {
    peer.close();
    rejectChannel(e);
    throw e;
  }
}
const clamp = (v, min, max) => Math.max(min, Math.min(max, Number.isFinite(v) ? v : 0));
const normalizeInput = (x) => ({
  gas: clamp(x?.gas, 0, 1),
  reverse: clamp(x?.reverse, 0, 1),
  steer: clamp(x?.steer, -1, 1),
  brake: Boolean(x?.brake),
  moveX: clamp(x?.moveX, -1, 1),
  moveY: clamp(x?.moveY, -1, 1),
  lookX: clamp(x?.lookX, -1, 1),
  lookY: clamp(x?.lookY, -1, 1),
});
const neutral = (x) =>
  Math.abs(x.steer) < 0.06 &&
  x.gas < 0.04 &&
  x.reverse < 0.04 &&
  !x.brake &&
  Math.abs(x.moveX) < 0.06 &&
  Math.abs(x.moveY) < 0.06;
const VALID_INTENTS = new Set([
  "interact",
  "accept-call",
  "change-view",
  "board",
  "exit",
  "radio",
  "lights",
  "siren",
  "next-duty",
  "swap-driver",
]);

// Authoritative host: remote packets are assigned to a reserved player slot,
// not a claimed user ID. A peer cannot send a position, task completion, phase,
// another player's input, or arbitrary game-state modifications.
export function createNearbyHost({
  session,
  room,
  build,
  onInput = () => {},
  onIntent = () => {},
  getWorldSnapshot = () => null,
  clock = () => performance.now(),
  peerTimeout = 1200,
  allowRemoteDriver = false,
}) {
  const peers = new Map();
  function transmit(chan, msg, limit = 65536) {
    if (chan.readyState !== "open" || chan.bufferedAmount > limit) return false;
    try {
      chan.send(JSON.stringify(msg));
      return true;
    } catch {
      return false;
    }
  }
  function disconnect(slot) {
    if (!peers.has(slot)) return;
    const conn = peers.get(slot);
    peers.delete(slot);
    conn.channel.removeEventListener?.("message", conn.message);
    conn.channel.removeEventListener?.("open", conn.open);
    conn.channel.removeEventListener?.("close", conn.close);
    session.setConnected(slot, false);
    onInput(slot, normalizeInput(null));
    try {
      conn.channel.close();
    } catch {}
  }
  function attach(slot, channel) {
    const p = session.snapshot().players.find((q) => q.id === slot);
    if (
      !p ||
      (!allowRemoteDriver && slot === "P1") ||
      peers.has(slot) ||
      channel.readyState !== "open" ||
      (p.device && p.device !== "nearby:" + slot)
    )
      throw Error("Local player slot is unavailable");
    const conn = {
      channel,
      lastSeq: -1,
      lastSeen: clock(),
      lastInputAt: null,
      lastIntentAt: -Infinity,
      lastProbeAt: -Infinity,
      probeId: 0,
      probe: null,
      rtt: [],
      open: null,
      close: null,
      message: null,
    };
    const sendSnapshot = () =>
      transmit(channel, {
        v: VERSION,
        kind: "state",
        room,
        build,
        state: session.snapshot(),
        world: getWorldSnapshot(),
      });
    function handle(event) {
      let m;
      try {
        m = parseJSON(event.data, MAX_PACKET);
      } catch {
        return;
      }
      if (
        m.v !== VERSION ||
        m.room !== room ||
        m.build !== build ||
        !Number.isSafeInteger(m.seq) ||
        m.seq <= conn.lastSeq ||
        m.slot !== slot ||
        !["input", "intent", "heartbeat", "probe-reply"].includes(m.kind)
      )
        return;
      conn.lastSeq = m.seq;
      conn.lastSeen = clock();
      if (m.kind === "heartbeat") return;
      if (m.kind === "probe-reply") {
        if (conn.probe && m.probe === conn.probe.id) {
          conn.rtt.push({ at: clock(), ms: Math.max(0, clock() - conn.probe.at) });
          conn.probe = null;
          conn.rtt = conn.rtt.slice(-12);
        }
        return;
      }
      if (m.kind === "input") {
        const x = normalizeInput(m.input);
        // A reconnected/held controller does not start a moving unit until
        // all of its movement controls have first returned to neutral.
        const active = session.snapshot().players.find((q) => q.id === slot);
        if (!active.armed) {
          if (neutral(x)) session.arm(slot, true);
          else return;
        }
        conn.lastInputAt = clock();
        onInput(slot, x);
      } else if (m.kind === "intent" && VALID_INTENTS.has(m.intent) && clock() - conn.lastIntentAt >= 80) {
        conn.lastIntentAt = clock();
        onIntent(slot, m.intent, safeString(m.target, 64) ? m.target : null);
      }
    }
    conn.message = handle;
    conn.close = () => disconnect(slot);
    conn.open = () => {
      conn.lastSeen = clock();
      session.setConnected(slot, true);
      sendSnapshot();
    };
    peers.set(slot, conn);
    session.assignDevice(slot, "nearby:" + slot);
    session.setConnected(slot, false);
    channel.addEventListener("message", handle);
    channel.addEventListener("close", conn.close);
    channel.addEventListener("open", conn.open);
    if (channel.readyState === "open") conn.open();
    return () => disconnect(slot);
  }
  function tick() {
    const now = clock();
    for (const [slot, c] of peers) {
      if (now - c.lastSeen > peerTimeout) {
        disconnect(slot);
        continue;
      }
      // A live heartbeat without input cannot latch a previous pedal.
      if (c.lastInputAt !== null && now - c.lastInputAt > 250) {
        c.lastInputAt = null;
        onInput(slot, normalizeInput(null));
      }
      if (now - c.lastProbeAt >= 1000) {
        c.lastProbeAt = now;
        c.probe = { id: ++c.probeId, at: now };
        transmit(c.channel, { v: VERSION, kind: "probe", room, build, probe: c.probe.id });
      }
      transmit(c.channel, {
        v: VERSION,
        kind: "state",
        room,
        build,
        state: session.snapshot(),
        world: getWorldSnapshot(),
      });
    }
  }
  function networkHealth() {
    const now = clock();
    let rtt = [],
      queuedBytes = 0,
      missing = false;
    for (const c of peers.values()) {
      const recent = c.rtt.filter((r) => now - r.at <= 3000).map((r) => r.ms);
      if (!recent.length || !Number.isFinite(c.channel.bufferedAmount)) missing = true;
      rtt.push(...recent);
      queuedBytes = Math.max(queuedBytes, c.channel.bufferedAmount);
    }
    rtt.sort((a, b) => a - b);
    return {
      peerCount: peers.size,
      peerRttMs: missing ? null : rtt.length ? rtt[Math.ceil(rtt.length * 0.95) - 1] : 0,
      queuedBytes: missing ? null : queuedBytes,
    };
  }
  return {
    attach,
    tick,
    disconnect,
    networkHealth,
    close() {
      for (const slot of [...peers.keys()]) disconnect(slot);
    },
    get remoteCount() {
      return peers.size;
    },
  };
}

export function createNearbyClient({
  channel,
  room,
  slot,
  build,
  onState = () => {},
  onDisconnect = () => {},
}) {
  let seq = 0,
    closed = false,
    lastRevision = -1;
  const send = (kind, extra = {}) => {
    if (closed || channel.readyState !== "open" || channel.bufferedAmount > 32768) return false;
    try {
      channel.send(JSON.stringify({ v: VERSION, room, slot, build, seq: seq++, kind, ...extra }));
      return true;
    } catch {
      return false;
    }
  };
  const read = (event) => {
    if (closed) return;
    let m;
    try {
      m = parseJSON(event.data, 524288);
    } catch {
      return;
    }
    if (m.v !== VERSION || m.room !== room || m.build !== build) return;
    if (m.kind === "probe" && Number.isSafeInteger(m.probe)) {
      send("probe-reply", { probe: m.probe });
      return;
    }
    if (
      m.kind !== "state" ||
      !isObject(m.state) ||
      !Number.isSafeInteger(m.state.revision) ||
      m.state.revision < lastRevision
    )
      return;
    lastRevision = m.state.revision;
    onState(m.state, m.world);
  };
  const close = () => {
    if (closed) return;
    closed = true;
    channel.removeEventListener?.("message", read);
    channel.removeEventListener?.("close", close);
    onDisconnect();
  };
  channel.addEventListener("message", read);
  channel.addEventListener("close", close);
  return {
    input(value) {
      return send("input", { input: normalizeInput(value) });
    },
    intent(intent, target) {
      if (!VALID_INTENTS.has(intent)) return false;
      return send("intent", { intent, target });
    },
    heartbeat() {
      return send("heartbeat");
    },
    close() {
      close();
      try {
        channel.close();
      } catch {}
    },
  };
}
