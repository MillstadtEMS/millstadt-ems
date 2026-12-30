// Two nearby browsers exchange their own WebRTC descriptions. No discovery,
// signaling server, STUN server, relay, login or persistent identifiers.
// The invite URL keeps the single-use code in a fragment, off HTTP requests.
import { makeQR, readQR } from './lan-qr.mjs';

const PREFIX = '#bowl1=';
const WEB = 'https://www.millstadtems.org/games/station-bowl/index.html';
const LABEL = 'station-bowl-v1';
const MAX_SDP = 12288;
const NETWORK = 'Use the same Wi-Fi, allow local network access and try again. Guest networks can block nearby devices.';
const INVALID = 'That code didn’t work. Ask the other player for a fresh code.';

export function hasInvite() {
  return location.hash.startsWith(PREFIX + 'O');
}

const encode = bytes => btoa(String.fromCharCode(...bytes))
  .replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, '');

async function compress(bytes, stream) {
  const reader = new Blob([bytes]).stream().pipeThrough(stream).getReader();
  const out = new Uint8Array(MAX_SDP);
  let n = 0;
  for (;;) {
    const {done, value} = await reader.read();
    if (done) return out.subarray(0, n);
    if (n + value.length > MAX_SDP) {
      await reader.cancel();
      throw Error(INVALID);
    }
    out.set(value, n);
    n += value.length;
  }
}

function localAddress(address) {
  // Browsers typically send an ephemeral .local name in place of an IP.
  return /^[a-z\d-]{1,63}\.local\.?$/i.test(address)
    || (/^(?:10\.\d{1,3}|172\.(?:1[6-9]|2\d|3[01])|192\.168|169\.254)\.\d{1,3}\.\d{1,3}$/.test(address)
      && address.split('.').every(n => String(Number(n)) === n && Number(n) <= 255))
    || /^(?:f[cd][a-f\d]{2}|fe[89ab][a-f\d]):[a-f\d:]+$/i.test(address);
}

function localOnly(sdp) {
  if (!sdp || sdp.length > MAX_SDP || sdp.includes('\0')) throw Error(INVALID);
  let count = 0;
  const lines = sdp.split(/\r\n|\n|\r/).filter(line => {
    if (!line) return false;
    if (/^m=/i.test(line) && !/^m=application \d+ UDP\/DTLS\/SCTP webrtc-datachannel$/i.test(line)) throw Error(INVALID);
    if (!/^a=candidate:/i.test(line.trim())) return true;
    const [, component, protocol,, address, port, typ, type] = line.split(/\s+/);
    if (component !== '1' || !/^udp$/i.test(protocol) || !localAddress(address)
        || !(+port >= 1024 && +port <= 65535) || typ !== 'typ' || type !== 'host') return false;
    count++;
    return true;
  });
  if (!count) throw Error(NETWORK);
  return lines.join('\r\n') + '\r\n';
}

async function pack({type, sdp}, nonce) {
  const offer = type === 'offer';
  const zip = !!globalThis.CompressionStream && !!globalThis.DecompressionStream;
  const bytes = new TextEncoder().encode(localOnly(sdp));
  const body = zip ? await compress(bytes, new CompressionStream('deflate')) : bytes;
  return (offer ? WEB : '') + PREFIX + (offer ? 'O' : 'A') + nonce + (zip ? 'Z' : 'R') + encode(body);
}

async function unpack(text, expected) {
  if (text.length > 18000) throw Error(INVALID);
  const match = /^([OA])([\w-]{16})([ZR])([\w-]+)$/.exec(text.trim().split(PREFIX)[1] || '');
  if (!match || match[1] !== (expected ? 'A' : 'O')) throw Error(INVALID);
  if (expected && expected !== match[2]) throw Error(INVALID);
  const bytes = Uint8Array.from(atob(match[4].replaceAll('-', '+').replaceAll('_', '/')), ch => ch.charCodeAt(0));
  const decoded = match[3] === 'Z' ? await compress(bytes, new DecompressionStream('deflate')) : bytes;
  const sdp = localOnly(new TextDecoder().decode(decoded));
  return {nonce: match[2], description: {type: expected ? 'answer' : 'offer', sdp}};
}

async function gather(peer, signal) {
  await peer.setLocalDescription(peer.remoteDescription ? await peer.createAnswer() : await peer.createOffer());
  if (peer.iceGatheringState === 'complete') return;
  await new Promise((resolve, reject) => {
    const timer = setTimeout(done, 8000);
    function done() {
      clearTimeout(timer);
      peer.onicegatheringstatechange = null;
      signal.removeEventListener('abort', done);
      if (signal.aborted || !peer.localDescription?.sdp.includes('a=candidate:')) reject(Error(NETWORK));
      else resolve();
    }
    signal.addEventListener('abort', done);
    peer.onicegatheringstatechange = () => {
      if (peer.iceGatheringState === 'complete') done();
    };
    if (signal.aborted) done();
  });
}

function drawCode(canvas, code) {
  const {size, data} = makeQR(code);
  const scale = 5;
  canvas.width = canvas.height = (size + 8) * scale;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = 'white';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = 'black';
  data.forEach((dark, i) => {
    if (dark) ctx.fillRect((i % size + 4) * scale, (Math.floor(i / size) + 4) * scale, scale, scale);
  });
}

// Camera access is user-initiated and stops on success, cancel, or background.
// Frames stay on the device. Scanning never opens links.
function scanner(container, found, message, close) {
  const video = document.createElement('video');
  video.muted = true;
  video.playsInline = true;
  container.append(video);
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d', {willReadFrequently: true});
  let stopped = false, timer;
  const limit = setTimeout(() => {
    close();
    message('Scanner paused. Scan again or paste the code.');
  }, 60000);
  function stop() {
    stopped = true;
    clearTimeout(timer);
    clearTimeout(limit);
    video.srcObject?.getTracks().forEach(t => t.stop());
    video.srcObject = null;
    video.remove();
    document.removeEventListener('visibilitychange', hidden);
  }
  function hidden() {
    if (document.hidden) close();
  }
  function scan() {
    if (stopped) return;
    const {videoWidth: w, videoHeight: h} = video;
    if (video.readyState >= 2 && w && h) {
      const side = Math.min(w, h);
      const n = Math.min(800, side);
      if (canvas.width !== n) canvas.width = canvas.height = n;
      ctx.drawImage(video, (w - side)/2, (h - side)/2, side, side, 0, 0, n, n);
      let qr;
      try {
        qr = readQR(ctx.getImageData(0, 0, n, n).data, n, n, {inversionAttempts:'dontInvert'});
      } catch {
        // A partial or unreadable frame should not end the scan.
      }
      if (qr) {
        close();
        found(qr.data);
        return;
      }
    }
    timer = setTimeout(scan, 145);
  }
  document.addEventListener('visibilitychange', hidden);
  navigator.mediaDevices.getUserMedia({
    video: {facingMode: {ideal:'environment'}, width:{ideal:1280}, height:{ideal:960}},
    audio: false,
  }).then(async stream => {
    if (stopped) return stream.getTracks().forEach(track => track.stop());
    video.srcObject = stream;
    await video.play();
    scan();
  }).catch(() => {
    if (stopped) return;
    close();
    message('Camera unavailable. Paste the other player’s code below.');
  });
  return stop;
}

// Return a disposer for the pending dialog. Once connected, ownership of the
// channel and peer passes to the game via onConnected({channel, role, close}).
export function setupLan(container, onConnected, nightSeed = 0) {
  const panel = document.createElement('div');
  panel.className = 'sb-lan';
  container.replaceChildren(panel);
  const status = document.createElement('p');
  status.setAttribute('role', 'status');
  const message = text => { status.textContent = text; };
  function add(parent, tag, text = '', className = '') {
    const el = document.createElement(tag);
    el.textContent = text;
    el.className = className;
    parent.append(el);
    return el;
  }
  function button(parent, label, action, primary = false) {
    const el = add(parent, 'button', label, primary ? 'sb-primary' : '');
    el.type = 'button';
    el.onclick = action;
    return el;
  }
  let attempt, finished = false, stopScan;
  function reset() {
    stopScan?.();
    stopScan = null;
    panel.classList.remove('sb-scanning');
    attempt?.abort();
    attempt = null;
    panel.replaceChildren();
    message('');
  }
  function cancel() {
    if (finished) return;
    finished = true;
    reset();
    panel.remove();
  }
  function footer() {
    panel.append(status);
    button(panel, 'Start over', () => menu(), false).className = 'sb-start-over';
  }
  function menu(error = '') {
    reset();
    add(panel, 'p', 'Two devices, one Wi-Fi network. One player hosts and the other joins. Exchange codes only with your opponent.');
    const row = add(panel, 'div', '', 'sb-row');
    button(row, 'Host a lane', () => pair(), true);
    button(row, 'Join a lane', () => join());
    if (nightSeed) button(panel, 'Host Night Shift', () => pair(undefined, nightSeed), true);
    panel.append(status);
    message(error);
  }
  function join(invite = '') {
    reset();
    if (invite) {
      add(panel, 'p', 'Only join if you know the host and you’re both on the same Wi-Fi.');
      button(panel, 'Join this lane', () => pair(invite), true);
    } else {
      add(panel, 'p', 'Scan the host’s QR code or paste the invite link.');
      receive(panel, 'invite', text => pair(text));
    }
    footer();
  }
  function receive(parent, kind, accept) {
    const fields = add(parent, 'div', '', 'sb-fields');
    const row = add(fields, 'div', '', 'sb-row');
    const canScan = globalThis.isSecureContext && navigator.mediaDevices?.getUserMedia;
    const scan = canScan && button(row, 'Scan ' + kind, () => {
      if (stopScan) return close();
      message('Center the other player’s QR code in the square.');
      paste.hidden = true;
      pasteBox.hidden = true;
      scan.textContent = 'Stop scanner';
      panel.classList.add('sb-scanning');
      stopScan = scanner(fields, accept, message, close);
    }, true);
    function close() {
      message('');
      stopScan?.();
      stopScan = null;
      scan.textContent = 'Scan ' + kind;
      panel.classList.remove('sb-scanning');
      paste.hidden = false;
    }
    const paste = button(row, 'Paste ' + kind, () => {
      pasteBox.hidden = !pasteBox.hidden;
      if (!pasteBox.hidden) input.focus();
    }, !canScan);
    const pasteBox = add(fields, 'div', '', 'sb-paste');
    pasteBox.hidden = true;
    const input = add(pasteBox, 'textarea');
    input.setAttribute('aria-label', 'Paste ' + kind + ' code');
    input.placeholder = 'Paste ' + kind + ' here';
    input.spellcheck = false;
    input.maxLength = 18000;
    button(pasteBox, kind === 'reply' ? 'Connect' : 'Join this lane', () => accept(input.value), true);
  }
  function showCode(code, host) {
    const label = host ? 'invite' : 'reply';
    const codeBox = add(panel, 'div', '', 'sb-code');
    const canvas = add(codeBox, 'canvas');
    canvas.setAttribute('aria-label', label + ' QR code');
    try {
      drawCode(canvas, code);
    } catch {
      canvas.remove();
      add(codeBox, 'p', 'This code is too long for a QR. Copy it instead.');
    }
    const row = add(codeBox, 'div', '', 'sb-row');
    const copy = button(row, 'Copy ' + label, async () => {
      try {
        await navigator.clipboard.writeText(code);
        copy.textContent = 'Copied';
      } catch {
        manual.hidden = false;
        manual.select();
      }
    });
    if (navigator.share) button(row, 'Share', async () => {
      try { await navigator.share(host ? {url: code} : {text: code}); }
      catch (e) { if (e.name !== 'AbortError') message('Copy the code instead.'); }
    });
    const manual = add(codeBox, 'textarea');
    manual.hidden = manual.readOnly = true;
    manual.setAttribute('aria-label', 'Select and copy ' + label);
    manual.value = code;
  }

  async function pair(invite, seed = 0) {
    reset();
    const host = invite === undefined;
    const controller = attempt = new AbortController();
    const {signal} = controller;
    let invalid = false;
    const fail = e => {
      if (signal.aborted || finished) return;
      menu(invalid && e?.message !== NETWORK ? INVALID : NETWORK);
    };
    add(panel, 'p', host ? 'Opening your lane…' : 'Checking invite…');
    footer();
    try {
      invalid = !host;
      const incoming = host ? null : await unpack(invite);
      if (signal.aborted) return;
      const nonce = incoming?.nonce ?? encode(crypto.getRandomValues(new Uint8Array(12)));
      const peer = new RTCPeerConnection({iceServers: []});
      let live = false;
      let timer;
      function timeout(ms) {
        clearTimeout(timer);
        timer = setTimeout(() => fail(Error(NETWORK)), ms);
      }
      function close() {
        clearTimeout(timer);
        peer.close();
      }
      signal.addEventListener('abort', () => { if (!live) close(); });
      peer.onconnectionstatechange = () => {
        if (peer.connectionState !== 'failed') return;
        if (live) close();
        else fail(Error(NETWORK));
      };
      function attach(channel) {
        const night = /^station-bowl-night-([1-9][0-9]{0,8})$/.exec(channel.label);
        if ((channel.label !== LABEL && !night) || live || signal.aborted) return channel.close();
        channel.onopen = () => {
          if (signal.aborted || live) return;
          live = finished = true;
          clearTimeout(timer);
          reset();
          panel.remove();
          channel.onopen = null;
          channel.addEventListener('close', close, {once:true});
          onConnected({channel, role: host ? 'host' : 'guest', close, seed:night ? Number(night[1]) : 0});
        };
        if (channel.readyState === 'open') channel.onopen();
      }
      if (host) attach(peer.createDataChannel(seed ? 'station-bowl-night-' + seed : LABEL, {ordered:true}));
      else {
        peer.ondatachannel = e => attach(e.channel);
        await peer.setRemoteDescription(incoming.description);
      }
      invalid = false;
      await gather(peer, signal);
      const code = await pack(peer.localDescription, nonce);
      if (signal.aborted) return;
      timeout(180000);
      panel.replaceChildren();
      add(panel, 'p', host ? 'Have your opponent scan this invite, then scan their reply below.' :
        'Show this reply to the host. Keep this screen open until they scan or paste it.');
      showCode(code, host);
      if (host) {
        let accepting = false;
        receive(panel, 'reply', async text => {
          if (accepting || signal.aborted) return;
          accepting = true;
          try {
            const answer = await unpack(text, nonce);
            if (signal.aborted) return;
            await peer.setRemoteDescription(answer.description);
            if (signal.aborted) return;
            timeout(20000);
            panel.replaceChildren();
            message('');
            add(panel, 'p', 'Connecting both players…');
            footer();
          } catch {
            if (!signal.aborted) message('Check the reply. It must match this invite.');
            accepting = false;
          }
        });
      }
      footer();
    } catch (e) { fail(e); }
  }

  const invite = hasInvite() ? location.hash : '';
  if (invite) {
    try { history.replaceState(history.state, '', location.pathname + location.search); } catch {}
  }
  if (!globalThis.RTCPeerConnection) {
    add(panel, 'p', 'This browser doesn’t support nearby play. Try Safari or Chrome, or take turns on this device.');
  } else if (invite) join(invite);
  else menu();
  return cancel;
}
