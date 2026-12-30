// node --test scripts/test-rescue-roll-link.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { createLink } from "../public/games/rescue-roll/link.js";

const session = [
  "v=0", "o=- 1 1 IN IP4 127.0.0.1", "s=-", "t=0 0",
  "m=application 9 UDP/DTLS/SCTP webrtc-datachannel",
  "c=IN IP4 203.0.113.15",
  "a=candidate:1 1 UDP 1 abcd.local 5110 typ host",
  "a=candidate:2 1 UDP 1 10.2.4.10 5111 typ host",
  "a=candidate:3 1 UDP 1 203.0.113.10 5112 typ host",
  "a=candidate:4 1 UDP 1 192.168.1.12 5113 typ relay",
  "a=candidate:5 1 TCP 1 192.168.1.14 5114 typ host",
  "",
].join("\r\n");

test("offline invites use LAN data only, clean up on cabinet exit, and never fetch", async t => {
  const peers = [];
  class Peer {
    constructor(config) {
      assert.deepEqual(config.iceServers, []);
      this.iceGatheringState = "complete";
      peers.push(this);
    }
    createDataChannel(label) {
      this.wire = { label, close() {} };
      return this.wire;
    }
    createOffer() { return { type: "offer", sdp: session }; }
    createAnswer() { return { type: "answer", sdp: session }; }
    setLocalDescription(data) { this.localDescription = data; }
    setRemoteDescription(data) { this.remoteDescription = data; }
    close() { this.closed = true; }
  }
  const fetch = t.mock.method(globalThis, "fetch", async () => { throw new Error("Offline"); });
  globalThis.RTCPeerConnection = Peer;
  globalThis.window = new EventTarget();
  t.after(() => {
    delete globalThis.RTCPeerConnection;
    delete globalThis.window;
  });
  const host = createLink(), guest = createLink();
  const offer = await host.host({ manual: true });
  const answer = await guest.join(offer);
  await host.accept(answer);
  for (const peer of peers) {
    assert.match(peer.remoteDescription.sdp, /abcd\.local/);
    assert.match(peer.remoteDescription.sdp, /10\.2\.4\.10/);
    assert.doesNotMatch(peer.remoteDescription.sdp, /203\.0\.113|192\.168|relay|TCP /);
  }
  assert.equal(fetch.mock.callCount(), 0);
  const fakeMedia = "RR1-" + btoa(session + "m=audio 1\r\n");
  await assert.rejects(createLink().join(fakeMedia), /complete Rescue Roll invite/);
  assert.equal(peers[2].closed, true);
  window.dispatchEvent(new Event("district39arcadeexit"));
  assert.ok(peers.every(peer => peer.closed));
  assert.equal(host.send({ roll: 3 }), false);

  const fallback = createLink();
  assert.match(await fallback.host(), /^RR1-/);
  assert.equal(fetch.mock.callCount(), 1);
  fallback.close();
});

test("unsupported clients can still load the game", async () => {
  const link = createLink();
  await assert.rejects(link.host(), /WebRTC/);
});
