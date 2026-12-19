// Browser test only. BroadcastChannel models ordered local DataChannels
// when this isolated software browser cannot gather actual ICE candidates.
// Never ship this file in the playable app.
(() => {
  const bus = new BroadcastChannel("test-rescue-lan");
  const peers = new Map();
  class Channel extends EventTarget {
    constructor(peer) {
      super();
      this.peer = peer;
      this.label = "district39-local-crew-v1";
      this.readyState = "connecting";
      this.bufferedAmount = 0;
    }
    open() {
      if (this.readyState !== "connecting") return;
      this.readyState = "open";
      this.dispatchEvent(new Event("open"));
    }
    send(data) {
      if (this.readyState !== "open") throw Error("Closed test channel");
      bus.postMessage({ to: this.peer.remote, from: this.peer.id, type: "msg", data });
    }
    close(remote = false) {
      if (this.readyState === "closed") return;
      this.readyState = "closed";
      if (!remote) bus.postMessage({ to: this.peer.remote, from: this.peer.id, type: "close" });
      this.dispatchEvent(new Event("close"));
    }
  }
  class Peer extends EventTarget {
    constructor(config) {
      super();
      if (config.iceServers.length) throw Error("Test forbids ICE services");
      this.id = crypto.randomUUID();
      this.iceGatheringState = "complete";
      this.connectionState = "new";
      peers.set(this.id, this);
    }
    createDataChannel() {
      return (this.channel = new Channel(this));
    }
    desc(type) {
      return { type, sdp: "v=0\na=candidate:mock-local\na=x-peer:" + this.id };
    }
    async createOffer() {
      return this.desc("offer");
    }
    async createAnswer() {
      return this.desc("answer");
    }
    async setLocalDescription(d) {
      this.localDescription = d;
    }
    async setRemoteDescription(d) {
      this.remote = /a=x-peer:([^\n]+)/.exec(d.sdp)?.[1];
      if (!this.remote) throw Error("Invalid test signal");
      if (d.type === "answer") {
        this.connectionState = "connected";
        this.channel.open();
        bus.postMessage({ to: this.remote, from: this.id, type: "open" });
      }
    }
    close() {
      this.channel?.close();
      this.connectionState = "closed";
      peers.delete(this.id);
      this.dispatchEvent(new Event("connectionstatechange"));
    }
  }
  bus.addEventListener("message", (e) => {
    const m = e.data,
      p = peers.get(m.to);
    if (!p || p.remote !== m.from) return;
    if (m.type === "open") {
      p.connectionState = "connected";
      const c = (p.channel = new Channel(p));
      const ev = new Event("datachannel");
      Object.defineProperty(ev, "channel", { value: c });
      p.dispatchEvent(ev);
      c.open();
    } else if (m.type === "msg" && p.channel?.readyState === "open")
      p.channel.dispatchEvent(new MessageEvent("message", { data: m.data }));
    else if (m.type === "close") p.channel?.close(true);
  });
  window.RTCPeerConnection = Peer;
  window.RTCDataChannel = Channel;
})();
