// Pour Decisions host fragment for the current December 20 production revision.
// Insert after `var Mnn=cee(window,()=>{fo(),tn.reset(),xc.stop(),nn()});`.
// All referenced bindings are initialized at this point. The caller injects the
// already-reviewed __PourDecisions IIFE before the compiled game definitions.
// This fragment does not load, sign, publish, or modify the district packet.
var pourApp = __PourDecisions.createPourApp({
  getWalker() {
    // Xt is the outdoor walker; Ue is the street renderer. Yn() is rig preview.
    if (!Xt || !Ue || _e !== "street" || Yn() || !qs || document.hidden) return null;
    if (Te.open || wq.active() || Vn.active || Sn?.inside || Sn?.active || Sn?.carrying || Xs) return null;
    if (W5.active || Bs.active || e4.active || QC.active || zr.active) return null;
    // The current build adds the radio console and medical media player.
    if (lat.active || Mnn?.active || document.getElementById("d39-med-player")?.open) return null;
    if (Pt.incident || Pt.drill || Pt.ladder?.active || Pt.watchIncident || Pt.focusSky) return null;
    if (Xt.boat || Xt.swim || Xt.ride || Xt.play || Xt.toss || Xt.jumpTime || Xt.jumpHeight) return null;
    if (document.querySelector("dialog[open]")) return null;
    const {x, z, yaw} = Xt;
    if (![x, z, yaw].every(Number.isFinite)) return null;
    return {x, z, yaw, pitch: Number.isFinite(Xt.pitch) ? Xt.pitch : 0};
  },
  pause() {
    n4.finish();
    // fo() releases input, drag, controller and host sounds without deleting Xt.
    fo();
    // Stop the parked vehicle and any current responder sirens. Their positions
    // remain intact; the host frame is suspended while the interior is active.
    mn.park();
    O5.pause();
    nn();
  },
  resume() {
    // The interior owns a separate local player; the outdoor pose never moved.
    fo();
    Y6 = 0;
    J6 = performance.now();
    nn();
  },
  getControls() {
    // Use the host's normalized mappings and prompts. Interior normal look and
    // its explicit invert toggle remain in the reviewed Pour app unchanged.
    return tn;
  }
});
