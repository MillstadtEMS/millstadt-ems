import QRCode from 'qrcode';
import jsQR from 'jsqr';
import { makePeer } from './peer.js';

const $ = (id) => document.getElementById(id);
export function pairing(dialog, selected, onReady, receive, disconnect) {
  let link,
    stream,
    scan,
    host,
    revision = 0;
  function stop() {
    revision++;
    clearTimeout(scan);
    stream?.getTracks().forEach((track) => track.stop());
    stream = null;
    if ($('camera')) {
      $('camera').srcObject = null;
      $('camera').hidden = true;
    }
  }
  function close() {
    stop();
    link?.close();
    link = null;
  }
  function start(isHost) {
    close();
    host = isHost;
    const current = (link = makePeer({
      onOpen() {
        if (link !== current) return;
        stop();
        onReady(current, host);
      },
      onMessage(msg) {
        if (link === current) receive(msg);
      },
      onClose(reason) {
        if (link === current) {
          close();
          disconnect(reason);
        }
      },
    }));
    return current;
  }
  function showError(err) {
    if ($('error'))
      $('error').textContent = err.message || 'Unable to connect. Make a new invite and try again.';
  }
  async function readQR(submit) {
    stop();
    const token = revision;
    const video = $('camera');
    try {
      const media = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment', width: { ideal: 720 } },
        audio: false,
      });
      if (token !== revision) {
        media.getTracks().forEach((track) => track.stop());
        return;
      }
      stream = media;
      video.hidden = false;
      video.srcObject = stream;
      await video.play();
      video.scrollIntoView({ block: 'center' });
      const buffer = document.createElement('canvas'),
        g = buffer.getContext('2d', { willReadFrequently: true });
      function check() {
        if (token !== revision) return;
        if (video.readyState >= 2) {
          const w = (buffer.width = Math.min(680, video.videoWidth)),
            h = (buffer.height = Math.round((w * video.videoHeight) / video.videoWidth));
          g.drawImage(video, 0, 0, w, h);
          const result = jsQR(g.getImageData(0, 0, w, h).data, w, h, { inversionAttempts: 'dontInvert' });
          if (result) {
            stop();
            submit(result.data);
            return;
          }
        }
        scan = setTimeout(check, 150);
      }
      check();
    } catch {
      if (token !== revision) return;
      stop();
      showError(new Error('Camera unavailable. Copy and paste the code instead.'));
    }
  }
  function codeBox(code) {
    const display = $('qr');
    QRCode.toCanvas(display, code, { margin: 3, errorCorrectionLevel: 'M', scale: 6 }, (err) => {
      if (err) display.hidden = true;
    });
    $('copy').onclick = async () => {
      try {
        await navigator.clipboard.writeText(code);
        if ($('copy')) $('copy').textContent = 'Copied';
      } catch {
        const box = $('raw');
        if (!box) return;
        box.hidden = false;
        box.value = code;
        box.focus();
        box.select();
        $('copy').textContent = 'Select and copy this code';
      }
    };
  }
  const show =
    '<canvas id="qr" aria-label="Pairing QR code"></canvas><button class="plain" id="copy">Copy code</button><textarea id="raw" readonly hidden aria-label="Code to copy"></textarea>';
  function input(kind) {
    return (
      '<video autoplay muted playsinline hidden id="camera"></video><textarea id="code" rows="2" spellcheck="false" maxlength="2048" autocapitalize="off" placeholder="Paste ' +
      kind +
      ' code" aria-label="' +
      kind +
      ' code"></textarea><div class="duo"><button id="scan">Scan ' +
      kind +
      '</button><button class="primary" id="connect">Connect</button></div><div id="error" role="alert"></div>'
    );
  }
  function listen(isHost) {
    const submit = async (data) => {
      stop();
      const btn = $('connect');
      btn.disabled = true;
      $('scan').disabled = true;
      btn.textContent = 'Pairing…';
      $('error').textContent = '';
      const current = isHost ? link : start(false);
      try {
        if (isHost) {
          await current.accept(data.trim());
          return;
        }
        const reply = await current.answer(data.trim());
        if (link !== current || !btn.isConnected) return;
        dialog(
          'Show your reply',
          '<p>Have the host scan this code or paste your reply within 90 seconds.</p>' +
            show +
            '<p>Waiting for the host…</p>',
        );
        codeBox(reply);
      } catch (err) {
        if (link !== current || !btn.isConnected) return;
        showError(err);
        btn.disabled = false;
        $('scan').disabled = false;
        btn.textContent = 'Connect';
      }
    };
    $('connect').onclick = () => submit($('code').value);
    $('scan').onclick = () => readQR(submit);
    if (!navigator.mediaDevices?.getUserMedia) $('scan').hidden = true;
  }
  async function create() {
    const current = start(true);
    dialog('Invite a driver', '<p>Making your invite…</p><div id="error" role="alert"></div>');
    try {
      const offer = await current.offer();
      if (link !== current) return;
      dialog(
        'Invite a driver',
        '<p>On the second device choose <b>Join race</b> and scan or paste this invite. Then scan or paste their reply below.</p>' +
          show +
          input('reply'),
      );
      codeBox(offer);
      listen(true);
    } catch (err) {
      if (link === current) showError(err);
    }
  }
  function open() {
    close();
    dialog(
      'Wi-Fi race',
      '<p>Choose a rig on each device and join the same Wi-Fi. One player hosts. Scan each other’s codes or copy and paste them privately.</p><p>Same hazards. Highest score at the finish wins. A finisher always beats a disabled rig.</p><div class="row">Your rig <b>' +
        selected() +
        '</b></div><div class="stack"><button class="primary" id="host">Host race</button><button id="join">Join race</button></div>',
    );
    $('host').onclick = create;
    $('join').onclick = () => {
      dialog(
        'Join race',
        '<p>Scan the host’s invite or paste the code below. You’ll get a reply code to show them.</p>' +
          input('invite'),
      );
      listen(false);
    };
  }
  return { open, close, stop };
}
