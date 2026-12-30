// Two players exchange an invite and a reply out of band. Only an RTC data
// channel is negotiated. Keep the browser's mDNS aliases and never ask for
// media access to discover an address. No server or public ICE candidates.
const invalid = 'That code looks incomplete. Copy the whole code and try again.';
const noLan = 'No local connection found. Join the same Wi-Fi, allow local network access and try again.';
const dropped = 'Lost the other driver. Check Wi-Fi and create a new race.';
const unsupported = "This browser can't start a local race. Try the game in Safari or Chrome.";
const maxPacket = 8192;

function check(valid, reason = invalid) {
  if (!valid) throw new Error(reason);
}

// A short copy-error check, not authentication. WebRTC uses the complete
// certificate fingerprint and ICE credentials from each exchanged code.
function tag(text) {
  let v = 2166136261;
  for (let i = 0; i < text.length; i++) v = Math.imul(v ^ text.charCodeAt(i), 16777619);
  return (v >>> 0).toString(36);
}

function safe(text) {
  return text.replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, '');
}
function restore(text) {
  return text.replaceAll('-', '+').replaceAll('_', '/');
}

function lanAddress(host) {
  if (/^[a-z0-9][a-z0-9-]{0,62}\.local$/i.test(host)) return true;
  if (/^(?:f[cd][a-f0-9]{2}|fe[89ab][0-9a-f]):[a-f0-9:]{2,34}$/i.test(host)) {
    try {
      return !!new URL('http://[' + host + ']/').hostname;
    } catch {
      return false;
    }
  }
  if (!/^\d{1,3}(?:\.\d{1,3}){3}$/.test(host)) return false;
  const parts = host.split('.');
  if (parts.some((s) => String(Number(s)) !== s || Number(s) > 255)) return false;
  const [a, b] = parts.map(Number);
  return (
    a === 10 || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168) || (a === 169 && b === 254)
  );
}

function encode(sdp, inviteTag) {
  const field = (key) =>
    sdp
      .split(/\r?\n/)
      .find((line) => line.startsWith(key))
      ?.slice(key.length);
  const fingerprint = field('a=fingerprint:sha-256 ');
  const password = field('a=ice-pwd:');
  const user = field('a=ice-ufrag:');
  const mid = field('a=mid:');
  const setup = field('a=setup:');
  check(fingerprint && password && user && mid && field('a=sctp-port:') === '5000', unsupported);
  const fp = safe(btoa(String.fromCharCode(...fingerprint.split(':').map((x) => parseInt(x, 16)))));
  const candidates = new Set();
  for (const [, host, port] of sdp.matchAll(/^a=candidate:\S+ 1 udp \d+ (\S+) (\d+) typ host\b/gim)) {
    if (!lanAddress(host) || +port < 1024 || +port > 65535) continue;
    candidates.add(host.replaceAll('.', '_').replaceAll(':', '-') + '_' + port);
    if (candidates.size === 8) break;
  }
  check(candidates.size, noLan);
  const role = inviteTag ? (setup === 'passive' ? 'p' : 'a') + inviteTag : 'h';
  const body = [inviteTag ? 'C3J' : 'C3H', safe(user), safe(password), fp, mid, role, ...candidates].join(
    '.',
  );
  return body + '.' + tag(body);
}

// Rebuild a single, fixed data-only media section, never arbitrary pasted SDP.
function decode(text, inviteTag) {
  check(typeof text === 'string' && text.length <= 2048);
  const code = text.replace(/\s/g, '');
  const body = code.slice(0, code.lastIndexOf('.'));
  const stamp = tag(body);
  check(code === body + '.' + stamp && /^[\w.-]+$/.test(code));
  const [kind, user, password, fp, mid, role, ...hosts] = body.split('.');
  check(
    kind === (inviteTag ? 'C3J' : 'C3H'),
    inviteTag
      ? "Paste the other driver's reply, beginning with C3J."
      : "Paste the host's invite, beginning with C3H.",
  );
  check(user?.length >= 4 && user.length <= 256 && password?.length >= 22 && password.length <= 256);
  check(fp?.length === 43 && mid?.length >= 1 && mid.length <= 16);
  check(hosts.length && hosts.length <= 8);
  check(
    inviteTag ? /^[ap]/.test(role) && role.slice(1) === inviteTag : role === 'h',
    'This reply belongs to another race. Send the current invite and try again.',
  );
  const fingerprint = Array.from(atob(restore(fp)), (c) => c.charCodeAt(0).toString(16).padStart(2, '0'))
    .join(':')
    .toUpperCase();
  const setup = inviteTag ? (role[0] === 'p' ? 'passive' : 'active') : 'actpass';
  const candidates = hosts.map((token, i) => {
    const split = token.lastIndexOf('_');
    const port = token.slice(split + 1);
    let host = token.slice(0, split).replaceAll('_', '.');
    if (!host.endsWith('.local')) host = host.replaceAll('-', ':');
    check(split > 0 && /^\d{4,5}$/.test(port) && +port >= 1024 && +port <= 65535 && lanAddress(host));
    return (
      'a=candidate:' + (i + 1) + ' 1 udp ' + (2122260223 - i * 256) + ' ' + host + ' ' + port + ' typ host'
    );
  });
  const sdp = [
    'v=0',
    'o=- 1 2 IN IP4 127.0.0.1',
    's=-',
    't=0 0',
    'a=group:BUNDLE ' + mid,
    'm=application 9 UDP/DTLS/SCTP webrtc-datachannel',
    'c=IN IP4 0.0.0.0',
    'a=ice-ufrag:' + restore(user),
    'a=ice-pwd:' + restore(password),
    'a=fingerprint:sha-256 ' + fingerprint,
    'a=setup:' + setup,
    'a=mid:' + mid,
    'a=sctp-port:5000',
    'a=max-message-size:65536',
    ...candidates,
    'a=end-of-candidates',
    '',
  ].join('\r\n');
  return { stamp, description: { type: inviteTag ? 'answer' : 'offer', sdp } };
}

export function makePeer({ onOpen, onMessage, onClose }) {
  let pc, channel, inviteTag, timer, finishGathering, cancel;
  let closed = false,
    opened = false;
  // Chrome can leave a pending offer unresolved if the player exits the
  // lobby mid-negotiation. Let callers finish cleanup in that case too.
  const stopped = new Promise((resolve) => {
    cancel = resolve;
  });
  function whileOpen(task) {
    return Promise.race([
      task,
      stopped.then(() => {
        throw new Error('Race closed.');
      }),
    ]);
  }
  function close(reason) {
    if (closed) return;
    closed = true;
    cancel();
    clearTimeout(timer);
    finishGathering?.();
    channel?.close();
    pc?.close();
    if (typeof reason === 'string') onClose?.(reason);
  }
  function timeout(ms) {
    clearTimeout(timer);
    timer = setTimeout(() => close(opened ? dropped : noLan), ms);
  }
  function attach(dc) {
    if (closed || channel || dc.label !== 'code3') return dc.close();
    channel = dc;
    dc.onopen = () => {
      if (opened || closed) return;
      opened = true;
      clearTimeout(timer);
      onOpen?.();
    };
    dc.onmessage = ({ data }) => {
      if (closed || typeof data !== 'string' || data.length > maxPacket) return;
      let packet;
      try {
        packet = JSON.parse(data);
      } catch {
        return;
      }
      if (packet && typeof packet === 'object' && !Array.isArray(packet)) onMessage?.(packet);
    };
    dc.onclose = dc.onerror = () => close(dropped);
    if (dc.readyState === 'open') dc.onopen();
  }
  function start() {
    check(!pc && !closed, 'Create a new race to try again.');
    try {
      pc = new RTCPeerConnection({ iceServers: [] });
    } catch {
      throw new Error(unsupported);
    }
    pc.onconnectionstatechange = pc.oniceconnectionstatechange = () => {
      if (closed) return;
      const states = [pc.connectionState, pc.iceConnectionState];
      if (states.includes('failed') || states.includes('closed')) close(opened ? dropped : noLan);
      else if (opened && states.includes('disconnected')) timeout(7000);
      else if (opened) clearTimeout(timer);
    };
  }
  async function gather(local) {
    await whileOpen(pc.setLocalDescription(local));
    if (!closed && pc.iceGatheringState !== 'complete') {
      await new Promise((resolve) => {
        const stop = setTimeout(() => finishGathering(), 4000);
        finishGathering = () => {
          clearTimeout(stop);
          pc.onicegatheringstatechange = null;
          finishGathering = null;
          resolve();
        };
        pc.onicegatheringstatechange = () => {
          if (pc.iceGatheringState === 'complete') finishGathering?.();
        };
      });
    }
    check(!closed, 'Race closed.');
    return encode(pc.localDescription.sdp, inviteTag);
  }
  async function remote(description) {
    try {
      await whileOpen(pc.setRemoteDescription(description));
    } catch {
      throw new Error(closed ? 'Race closed.' : invalid);
    }
  }
  return {
    async offer() {
      start();
      try {
        attach(pc.createDataChannel('code3'));
        const code = await gather(await whileOpen(pc.createOffer()));
        inviteTag = code.split('.').at(-1);
        return code;
      } catch (error) {
        close();
        throw error;
      }
    },
    async answer(code) {
      const { description, stamp } = decode(code);
      start();
      try {
        inviteTag = stamp;
        pc.ondatachannel = (e) => attach(e.channel);
        await remote(description);
        const reply = await gather(await whileOpen(pc.createAnswer()));
        timeout(90000);
        return reply;
      } catch (error) {
        close();
        throw error;
      }
    },
    async accept(code) {
      check(!closed && pc?.signalingState === 'have-local-offer' && inviteTag, 'Create an invite first.');
      await remote(decode(code, inviteTag).description);
      if (!opened && !closed) timeout(20000);
    },
    send(packet) {
      if (closed || channel?.readyState !== 'open') return;
      // New positions replace old ones while Wi-Fi catches up. Never skip
      // a finish, pause or ready signal and leave the other driver waiting.
      if (channel.bufferedAmount > 65536) return close(dropped);
      if (channel.bufferedAmount > 8192 && packet?.type === 'state' && packet.state?.done === false) return;
      const data = JSON.stringify(packet);
      if (data && data.length <= maxPacket) {
        try {
          channel.send(data);
        } catch {
          close(dropped);
        }
      }
    },
    close: () => close(),
  };
}
