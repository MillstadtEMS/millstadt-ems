import { exchange, manualOnly } from './exchange.js';

const label = 'first-responder-pinball-1';
const networkHelp = 'Check that both devices allow local network access on the same Wi-Fi.';
const invalid = 'Paste the complete Pinball invite or reply.';
const expires = 'Pairing timed out. Start a new room.';
const maxPacket = 12288;

// Keep only private, data-only host candidates. Some browsers mask the
// actual LAN address with a temporary mDNS name. No STUN or TURN fallback.
function localHost(line) {
  const match = /^a=candidate:[\w+/.-]+ 1 udp \d+ ([\w.:-]+) (\d{4,5}) typ host(?: |$)/i.exec(line);
  if (!match || +match[2] < 1024 || +match[2] > 65535) return false;
  const ip = match[1];
  if (/^[a-z\d-]{1,63}\.local\.?$/i.test(ip) || /^f[cd][a-f\d]{2}:[a-f\d:]+$/i.test(ip)) return true;
  const parts = ip.split('.').map(Number);
  if (parts.length !== 4 || parts.join('.') !== ip || parts.some(n => n < 0 || n > 255)) return false;
  const [a, b] = parts;
  return a === 10 || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168);
}

function dataOnly(sdp) {
  const lines = sdp.split(/\r?\n/);
  const media = lines.filter(line => /^m=/i.test(line));
  if (media.length !== 1 || !/^m=application \d+ UDP\/DTLS\/SCTP webrtc-datachannel$/.test(media[0])) {
    throw new Error(invalid);
  }
  const out = [];
  let count = 0;
  for (const line of lines) {
    if (/^a=candidate:/i.test(line)) {
      if (!localHost(line)) continue;
      count++;
    } else if (/^c=/i.test(line)) {
      out.push('c=IN IP4 0.0.0.0');
      continue;
    } else if (!/^(?:[vostm]=|a=(?:group|ice-ufrag|ice-pwd|ice-options|fingerprint|setup|mid|sctp-port|max-message-size|end-of-candidates)\b)/.test(line)) {
      continue;
    }
    if (/[^ -~]/.test(line)) throw new Error(invalid);
    out.push(line);
  }
  if (!count) throw new Error(networkHelp);
  return out.join('\r\n') + '\r\n';
}

function unpack(text, type) {
  const prefix = type === 'offer' ? 'RR1-' : 'RR2-';
  if (!text.startsWith(prefix) || text.length > maxPacket) throw new Error(invalid);
  try {
    return { type, sdp: dataOnly(atob(text.slice(prefix.length))) };
  } catch {
    throw new Error(invalid);
  }
}

async function localPacket(peer, description) {
  await peer.setLocalDescription(description);
  if (peer.iceGatheringState !== 'complete') {
    await new Promise(resolve => {
      function done() {
        clearTimeout(timeout);
        peer.onicegatheringstatechange = null;
        resolve();
      }
      const timeout = setTimeout(done, 4500);
      peer.onicegatheringstatechange = () => {
        if (peer.iceGatheringState === 'complete') done();
      };
    });
  }
  const packet = (description.type === 'offer' ? 'RR1-' : 'RR2-') + btoa(dataOnly(peer.localDescription.sdp));
  if (packet.length > maxPacket) throw new Error(networkHelp);
  return packet;
}

// One link per pairing. A code is useful only until the first answer. The
// long invite/reply fallback uses the same LAN transport without any API.
export function createLink({ onState, onOpen, onMessage, onClose } = {}) {
  let peer, wire, room, timer, pollTimer, disconnectTimer;
  let closed = false, opened = false;

  function close() {
    if (closed) return;
    closed = true;
    clearTimeout(timer);
    clearTimeout(pollTimer);
    clearTimeout(disconnectTimer);
    globalThis.window?.removeEventListener('pagehide', close);
    globalThis.window?.removeEventListener('district39arcadeexit', close);
    if (room) exchange({ action: 'cancel', ...room }).catch(() => {});
    wire?.close();
    peer?.close();
  }
  function fail(reason = 'Your opponent left the game.') {
    if (closed) return;
    close();
    onClose?.(reason);
  }
  function deadline(ms, reason) {
    clearTimeout(timer);
    if (!opened && !closed) timer = setTimeout(() => fail(reason), ms);
  }
  function attach(channel) {
    if (wire || channel.label !== label || closed) return channel.close();
    wire = channel;
    wire.onopen = () => {
      if (closed) return;
      clearTimeout(timer);
      opened = true;
      onOpen?.();
    };
    wire.onclose = () => fail();
    wire.onerror = () => fail(networkHelp);
    wire.onmessage = event => {
      if (closed || typeof event.data !== 'string' || event.data.length > 4096) return;
      let value;
      try { value = JSON.parse(event.data); } catch { return; }
      if (value && typeof value === 'object' && !Array.isArray(value)) onMessage?.(value);
    };
  }
  function start() {
    if (closed || peer) throw new Error('Start a new room.');
    if (!globalThis.RTCPeerConnection) throw new Error('Wi-Fi play requires a browser that supports WebRTC.');
    peer = new RTCPeerConnection({ iceServers: [] });
    window.addEventListener('pagehide', close);
    window.addEventListener('district39arcadeexit', close);
    onState?.('Connecting on Wi-Fi…');
    peer.onconnectionstatechange = () => {
      clearTimeout(disconnectTimer);
      if (peer.connectionState === 'failed') fail(networkHelp);
      if (peer.connectionState === 'disconnected') disconnectTimer = setTimeout(() => fail(networkHelp), 8000);
    };
  }
  async function accept(reply) {
    if (!peer || closed || opened) throw new Error(expires);
    await peer.setRemoteDescription(unpack(reply.trim(), 'answer'));
    deadline(20000, networkHelp);
  }
  async function poll() {
    if (closed || !room) return;
    try {
      const { answer } = await exchange({ action: 'poll', ...room });
      if (closed) return;
      if (answer) {
        room = null;
        onState?.('Opponent found. Connecting…');
        await accept(answer);
      } else {
        pollTimer = setTimeout(poll, 1700);
      }
    } catch (error) {
      fail(error instanceof DOMException ? networkHelp : error.message);
    }
  }
  async function host({ manual = false } = {}) {
    start();
    attach(peer.createDataChannel(label));
    const offer = await localPacket(peer, await peer.createOffer());
    if (closed) throw new Error(expires);
    deadline(120000, expires);
    if (!manualOnly && !manual) {
      try {
        const result = await exchange({ action: 'create', offer });
        if (closed) {
          await exchange({ action: 'cancel', ...result });
          throw new Error(expires);
        }
        room = result;
        pollTimer = setTimeout(poll, 1200);
        return room.code;
      } catch {
        if (closed) throw new Error(expires);
      }
    }
    return offer;
  }
  async function join(invite) {
    const text = invite.trim();
    const code = /^\d{6}$/.test(text) ? text : null;
    if (manualOnly && code) throw new Error('Ask for the full invite instead of a room code.');
    start();
    peer.ondatachannel = event => attach(event.channel);
    const { offer, token } = code ? await exchange({ action: 'join', code }) : { offer: text };
    await peer.setRemoteDescription(unpack(offer, 'offer'));
    const answer = await localPacket(peer, await peer.createAnswer());
    if (closed) throw new Error(expires);
    if (!code) {
      deadline(120000, expires);
      return answer;
    }
    await exchange({ action: 'answer', code, token, answer });
    deadline(20000, networkHelp);
    return null;
  }
  function send(value) {
    if (closed || wire?.readyState !== 'open' || wire.bufferedAmount > 65536) return false;
    try {
      const text = JSON.stringify(value);
      if (text.length > 4096) return false;
      wire.send(text);
      return true;
    } catch {
      return false;
    }
  }
  const checked = method => async (...args) => {
    try { return await method(...args); }
    catch (error) {
      close();
      if (error instanceof DOMException || error instanceof TypeError) throw new Error(networkHelp);
      throw error;
    }
  };
  return { host: checked(host), join: checked(join), accept: checked(accept), send, close };
}
