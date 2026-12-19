// Original time-based choreography for the native station duty scene.
// All transforms are evaluated from the playhead, so pause/seek/view changes
// do not accumulate displacement. The base transform supplies real rooms.
const PI = Math.PI,
  TAU = PI * 2;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const ease = (x) => {
  x = clamp(x);
  return x * x * (3 - 2 * x);
};
const lerp = (a, b, t) => a + (b - a) * t;
const segment = (s, a, b) => ease((s - a) / (b - a));
const blend = (p, q, a) => p.map((x, i) => lerp(x, q[i], a));
const angle = (a, b, t) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * t;
const named = (node, name) => node?.getObjectByName?.(name) || node?.children?.find((o) => o.name === name);
const walk = (s, a, b, from, to) => {
  const w = clamp((s - a) / (b - a)),
    x = lerp(from[0], to[0], w),
    z = lerp(from[1], to[1], w);
  const d = Math.hypot(to[0] - from[0], to[1] - from[1]);
  const edge = Math.min(1, w * 9, (1 - w) * 9);
  return [x, z, Math.atan2(to[0] - from[0], to[1] - from[1]), Math.sin((w * d * TAU) / 0.68) * edge];
};
const BIN = { x: -5.56, z: 0.73, yaw: -PI / 2 };
const CART = { x: -3.55, z: 2.7, yaw: PI / 2 };
function place(node, location, actor) {
  const dx = location.x - actor.x,
    dz = location.z - actor.z,
    c = Math.cos(actor.yaw),
    s = Math.sin(actor.yaw);
  node.position.set(c * dx - s * dz, 0, s * dx + c * dz);
  node.rotation.set(0, location.yaw - actor.yaw, 0);
}
export function makeTrash(scene) {
  const body = named(scene, "Class B EMS responder");
  const root = named(scene, "Cleaning • trash");
  const bin = named(scene, "Pedal bin"),
    lid = named(scene, "Hinged steel lid");
  const cart = named(scene, "Collection cart"),
    cartLid = named(scene, "Self-closing cart lid");
  const bag = named(scene, "Tied refuse bag");
  const torso = named(body, "EMS duty shirt"),
    head = named(body, "Crew head");
  if (!body || !bin || !lid || !cart || !cartLid || !bag || !torso || !head)
    return () => ({ location: "quarters", x: -6.16, z: 0.73, yaw: PI / 2 });
  const V = body.position.constructor;
  const vec = (x = 0, y = 0, z = 0) => new V(x, y, z);
  const arms = ["Left", "Right"].map((p, i) => ({
    side: i === 0 ? 1 : -1,
    thigh: named(body, p + " trousers"),
    shin: named(body, p + " shin"),
    boot: named(body, p + " duty boot"),
    upper: named(body, p + " sleeve"),
    lower: named(body, p + " forearm"),
    hand: named(body, p + " glove"),
  }));
  if (arms.some((a) => Object.entries(a).some(([k, v]) => k !== "side" && !v)))
    return () => ({ location: "quarters", x: -6.16, z: 0.73, yaw: PI / 2 });
  // The native model has its head reparented from the shirt to the body.
  // Derive height from real shirt scaling, not a gender-specific assumption.
  const height = clamp((torso.scale.y * 0.466) / (0.455 - 0.312 / 1.74), 1.45, 2.05);
  const torsoHeight = 0.466 * torso.scale.y;
  const shoulder = Math.max(0.15, Math.min(0.225, Math.abs(arms[0].upper.position.x))) || 0.18;
  const boneAxis = vec(0, -1, 0);
  const liner = bag.clone(true);
  liner.name = "Fresh liner (chore animation)";
  // Hide the tie and straps on the clean liner; keep the existing lined bag mesh.
  liner.children.slice(-3).forEach((c) => {
    c.visible = false;
  });
  bag.parent.add(liner);
  liner.visible = false;
  // Reuse the native bin's open cylindrical geometry as a thin flexible
  // liner and soft folded-over rim. Keep the finished receptacle hollow.
  const installed = new bin.constructor();
  installed.name = "Open replacement liner";
  const linerMaterial = bag.children[0]?.material?.clone();
  if (linerMaterial && bin.children[0]?.isMesh && bin.children[3]?.isMesh) {
    linerMaterial.side = bin.children[0].material.side;
    const lining = bin.children[0].clone();
    lining.material = linerMaterial;
    lining.position.y = 0.334;
    lining.scale.set(0.91, 0.955, 0.91);
    const rim = bin.children[3].clone();
    rim.material = linerMaterial;
    rim.position.y = 0.619;
    rim.scale.set(1.018, 1.09, 1.018);
    installed.add(lining, rim);
    bin.add(installed);
  }
  installed.visible = false;
  const cartScale = vec(2.65, 1.58, 2.15);
  const IK = (a, b, L1, L2, pole) => {
    const d = b.clone().sub(a),
      len = d.length();
    if (len < 1e-6) d.set(0, -1, 0);
    else d.multiplyScalar(1 / len);
    const tangent = pole.clone().addScaledVector(d, -pole.dot(d));
    if (tangent.lengthSq() < 1e-8) tangent.set(0, 0, 1).addScaledVector(d, -d.z);
    tangent.normalize();
    const along =
      len >= L1 + L2
        ? (len * L1) / (L1 + L2)
        : len <= Math.abs(L1 - L2)
          ? len / 2
          : (len * len + L1 * L1 - L2 * L2) / (Math.max(len, 1e-6) * 2);
    return a
      .clone()
      .addScaledVector(d, along)
      .addScaledVector(tangent, Math.sqrt(Math.max(0, L1 * L1 - along * along)));
  };
  function link(node, a, b, natural) {
    const d = b.clone().sub(a),
      length = d.length();
    node.position.copy(a);
    node.scale.y = length / natural;
    if (length > 1e-7) node.quaternion.setFromUnitVectors(boneAxis, d.multiplyScalar(1 / length));
  }
  function pose({ stride = 0, crouch = 0, bend = 0, nod = 0, look = 0, left, right, kick = 0 }) {
    body.position.set(0, 0, 0);
    body.rotation.set(0, 0, 0);
    const sway = 0.019 * stride,
      heightY = height * (0.545 - 0.225 * crouch - 0.023 * stride * stride);
    torso.position.set(sway, heightY, -0.055 * height * crouch);
    torso.rotation.set(bend, 0, 0);
    head.position.copy(vec(0, torsoHeight, 0.014).applyQuaternion(torso.quaternion).add(torso.position));
    head.rotation.set(nod + 0.42 * bend, look, 0, "YXZ");
    for (const a of arms) {
      const sign = a.side,
        k = stride * sign,
        step = 0.054 * Math.max(0, k);
      const bootPos = vec(sign * (0.16 + 0.043 * crouch), 0.076 + step, 0.04 + 0.154 * height * k);
      if (sign < 0) {
        bootPos.z += 0.15 * kick;
        bootPos.y += 0.045 * kick;
      }
      a.boot.position.copy(bootPos);
      a.boot.rotation.set(-0.22 * Math.max(k, 0), sign * 0.085, 0);
      const foot = vec(0, 0, -0.055).applyQuaternion(a.boot.quaternion).add(bootPos);
      const hip = vec(sign * 0.092 + sway, heightY - 0.012 * height, torso.position.z);
      const knee = IK(hip, foot, 0.25 * height, 0.244 * height, vec(sign * 0.21, 0, 1));
      link(a.thigh, hip, knee, 0.439);
      link(a.shin, knee, foot, 0.422);
      const sh = vec(sign * shoulder, 0.439 * torso.scale.y, 0)
        .applyQuaternion(torso.quaternion)
        .add(torso.position);
      const target = sign > 0 ? left : right;
      const hand = target
        ? vec(...target)
        : vec(sh.x + sign * 0.07, sh.y - height * 0.395, sh.z + 0.08 - 0.15 * height * k);
      // Constrain reach to arm length; avoids elongating gloves/forearms on short responders.
      const reach = hand.clone().sub(sh),
        max = 0.419 * height;
      if (reach.lengthSq() > max * max) hand.copy(sh).add(reach.setLength(max));
      const elbow = IK(sh, hand, 0.207 * height, 0.217 * height, vec(sign * 0.72, -1.1, -0.65));
      link(a.upper, sh, elbow, 0.322);
      link(a.lower, elbow, hand, 0.322);
      a.hand.position.copy(hand);
      a.hand.quaternion.copy(a.lower.quaternion);
    }
    body.updateWorldMatrix(true, true);
  }
  const grip = (i) => arms[i].hand.getWorldPosition(vec());
  function handheld(obj, holding, offset = vec(0, -0.01, 0)) {
    const p = grip(holding).add(offset);
    obj.parent?.worldToLocal(p);
    obj.position.copy(p);
  }
  const localCenter = (node) => node.getWorldPosition(vec());
  function route(s) {
    let location,
      x,
      z,
      yaw,
      stride = 0;
    if (s < 3.05) {
      location = "quarters";
      x = -6.16;
      z = 0.73;
      yaw = PI / 2;
    } else if (s < 4.6) {
      location = "quarters";
      [x, z, yaw, stride] = walk(s, 3.05, 4.6, [-6.16, 0.73], [-7.46, 0.45]);
      yaw = angle(PI / 2, yaw, segment(s, 3.05, 3.44));
    } else if (s < 6.25) {
      location = "bay";
      [x, z, yaw, stride] = walk(s, 4.6, 6.25, [-4.15, 7.95], [-3.18, 10.72]);
    } else if (s < 8.65) {
      location = "apron";
      [x, z, yaw, stride] = walk(s, 6.25, 8.65, [0, 0.18], [-2.47, 2.7]);
      yaw = angle(yaw, -PI / 2, segment(s, 8.12, 8.65));
    } else if (s < 13) {
      location = "apron";
      x = -2.47;
      z = 2.7;
      yaw = -PI / 2;
    } else if (s < 14.65) {
      location = "apron";
      [x, z, yaw, stride] = walk(s, 13, 14.65, [-2.47, 2.7], [0, 0.3]);
      yaw = angle(-PI / 2, yaw, segment(s, 13, 13.33));
    } else if (s < 16.15) {
      location = "bay";
      [x, z, yaw, stride] = walk(s, 14.65, 16.15, [-3.18, 10.72], [-4.15, 7.95]);
    } else if (s < 17.25) {
      location = "quarters";
      [x, z, yaw, stride] = walk(s, 16.15, 17.25, [-7.46, 0.45], [-6.16, 0.73]);
      yaw = angle(yaw, PI / 2, segment(s, 16.85, 17.25));
    } else {
      location = "quarters";
      x = -6.16;
      z = 0.73;
      yaw = PI / 2;
    }
    return { location, x, z, yaw, stride };
  }
  function cameraView(camera, view, s, actor, lookTarget = null, walking = false) {
    if (!camera) return;
    head.visible = view !== "first";
    const portrait = camera.aspect < 1.06;
    if (view === "first") {
      const eye = head.localToWorld(vec(0, 0.167, 0.126));
      let target = lookTarget;
      if (!target) target = vec(0, height * 0.72, 1.7);
      camera.position.copy(eye);
      camera.lookAt(target);
      camera.near = 0.024;
      camera.fov = portrait ? 104 : 94;
    } else if (view === "third") {
      camera.position.set(-0.14, height * 1.21, -(portrait ? 2.2 : 1.92));
      camera.lookAt(0, height * 0.55, 0.43);
      camera.near = 0.045;
      camera.fov = portrait ? 66 : 59;
    } else {
      const outside = s >= 6.25 && s < 14.65;
      let bias = walking ? (outside ? 1.4 : -0.6) : outside ? 1.58 : -1.58;
      const pan = walking ? 0.1 * Math.sin(s * 1.6) : 0.11 * Math.sin(s * 2);
      camera.position.set(bias + pan, height * 0.87, walking ? -1.63 : -1.45);
      camera.lookAt(0, walking ? height * 0.56 : height * 0.53, walking ? 0.24 : 0.43);
      camera.near = 0.045;
      camera.fov = portrait ? 67 : 54;
    }
    if (view !== "first") {
      // Stay inside the borrowed rooms; a wall should not obscure the actor.
      // When constrained near an exit, move the camera sideways into the room.
      const c = Math.cos(actor.yaw),
        sn = Math.sin(actor.yaw);
      const [minX, maxX, minZ, maxZ] =
        actor.location === "quarters"
          ? [-7.39, -0.21, -9.5, 9.5]
          : actor.location === "bay"
            ? [-7.65, 7.65, -10.48, 10.51]
            : [-15, 9, 0.22, 14];
      let wx = actor.x + c * camera.position.x + sn * camera.position.z;
      let wz = actor.z - sn * camera.position.x + c * camera.position.z;
      wx = clamp(wx, minX, maxX);
      wz = clamp(wz, minZ, maxZ);
      const dx = wx - actor.x,
        dz = wz - actor.z;
      let lx = c * dx - sn * dz,
        lz = sn * dx + c * dz;
      if (Math.hypot(lx, lz) < 1.45) {
        for (const sign of [-1, 1]) {
          const ox = sign * 1.55,
            oz = -0.3,
            tx = actor.x + c * ox + sn * oz,
            tz = actor.z - sn * ox + c * oz;
          if (tx >= minX && tx <= maxX && tz >= minZ && tz <= maxZ) {
            lx = ox;
            lz = oz;
            break;
          }
        }
        camera.fov = Math.max(camera.fov, portrait ? 74 : 65);
      }
      camera.position.x = lx;
      camera.position.z = lz;
      camera.lookAt(0, view === "third" ? height * 0.55 : height * 0.53, walking ? 0.23 : 0.42);
    }
    camera.updateProjectionMatrix();
  }
  return function draw(t, camera, view) {
    const s = clamp(t) * 22,
      a = route(s);
    bin.visible = a.location === "quarters";
    cart.visible = a.location === "apron";
    place(bin, BIN, a);
    place(cart, CART, a);
    cart.scale.copy(cartScale);
    bin.scale.set(1, 1, 1);
    lid.rotation.x = 0;
    cartLid.rotation.x = 0;
    liner.visible = false;
    installed.visible = false;
    bag.visible = s < 11.32;
    bag.rotation.set(0, 0, 0);
    bag.scale.set(1, 1, 1);
    const cbin = localCenter(bin),
      dcart = localCenter(cart);
    // Native decorative glints would otherwise mark the old adjacent cart.
    if (root)
      for (const o of root.children) {
        if (o !== bin && o !== cart && o !== bag && o !== liner && o.type === "Mesh" && o.name === "")
          o.visible = false;
      }
    let aim = null;
    if (s < 3.05) {
      const reach = segment(s, 0.25, 1.14),
        up = segment(s, 1.18, 2.16),
        carry = segment(s, 2.2, 2.91);
      const open = segment(s, 0.05, 0.48) * (1 - segment(s, 2.17, 2.84));
      lid.rotation.x = -1.69 * open;
      const bagTie = blend([cbin.x, 0.826, cbin.z], [0.22, height * 0.735, 0.38], up);
      const carryTie = blend(bagTie, [0.25, height * 0.515, 0.16], carry);
      const left = blend([0.28, height * 0.55, 0.12], carryTie, reach);
      const support = blend(
        [-0.24, height * 0.55, 0.08],
        [carryTie[0] - 0.16, carryTie[1] - 0.23, carryTie[2]],
        up * (1 - carry),
      );
      pose({
        crouch: 0.4 * reach * (1 - up),
        bend: 0.33 * reach * (1 - up) + 0.09 * up * (1 - carry),
        nod: 0.26 * (1 - carry),
        left,
        right: support,
        kick: open * (1 - up),
      });
      if (s > 1.16) handheld(bag, 0);
      else bag.position.set(cbin.x, 0.826, cbin.z);
      bag.rotation.z = 0.06 * up * Math.sin(s * 4);
      aim = vec(cbin.x, 0.7, cbin.z);
    } else if (s < 8.65) {
      const sway = a.stride;
      pose({
        stride: sway,
        bend: 0.055,
        nod: 0.02,
        left: [0.27, height * 0.515 + 0.024 * Math.abs(sway), 0.16 + 0.054 * sway],
      });
      handheld(bag, 0);
      bag.rotation.z = 0.085 * sway;
      bag.rotation.x = 0.12 * sway;
    } else if (s < 13) {
      const open = segment(s, 8.73, 9.4) * (1 - segment(s, 11.73, 12.49));
      cartLid.rotation.x = -1.6 * open;
      cart.updateWorldMatrix(true, true);
      const handle = cartLid.localToWorld(vec(0, 0.03, 0.4));
      const raise = segment(s, 9.38, 10.34);
      const throwA = segment(s, 10.34, 10.78),
        release = 10.78;
      const recover = segment(s, 11.1, 11.75),
        close = segment(s, 11.72, 12.53),
        rest = segment(s, 12.53, 12.94);
      const start = [0.26, height * 0.515, 0.17],
        high = [0.2, height * 0.87, 0.34];
      const extension = [0.06, height * 0.82, 0.62];
      let left = blend(blend(start, high, raise), extension, throwA);
      left = blend(left, [0.27, height * 0.54, 0.13], recover);
      let right = blend(
        [-0.25, height * 0.55, 0.08],
        [handle.x, handle.y, handle.z],
        segment(s, 8.66, 9.1) * (1 - close),
      );
      // Support under the load just before tossing. The right hand returns to the lid after release.
      right = blend(
        right,
        [left[0] - 0.17, left[1] - 0.23, left[2]],
        segment(s, 9.47, 9.85) * (1 - segment(s, 10.55, 11.05)),
      );
      right = blend(right, [handle.x, handle.y, handle.z], segment(s, 11.72, 12.18) * (1 - rest));
      pose({ bend: 0.12 * open + 0.06 * raise, nod: 0.12 * open, look: -0.045, left, right });
      if (s < release) {
        handheld(bag, 0);
        bag.rotation.x = 0.1 + 0.34 * raise;
      } else {
        // Released load follows a short ballistic arc into the open dumpster,
        // falls below its rim, and disappears only after entering the cavity.
        const u = clamp((s - release) / 0.54);
        bag.visible = u < 1;
        const startP = vec(...extension),
          endP = vec(dcart.x, cartScale.y * 0.6, dcart.z);
        const p = startP.lerp(endP, u);
        p.y += 0.54 * 4 * u * (1 - u);
        bag.position.copy(p);
        bag.rotation.x = 0.44 + 1.15 * u;
      }
      aim = vec(dcart.x, 0.98, dcart.z - 0.24);
    } else if (s < 17.25) {
      pose({ stride: a.stride, bend: 0.025, nod: 0.02 });
    } else {
      // Take a folded new liner, open it with both hands, lower and spread it
      // around the bin rim, then release the lid. The installed liner remains.
      const get = segment(s, 17.26, 17.85),
        unfold = segment(s, 18.1, 18.93);
      const insert = segment(s, 19.06, 20.34),
        tuck = segment(s, 20.3, 21.08);
      const reset = segment(s, 21.05, 21.9);
      lid.rotation.x = -1.69 * segment(s, 17.9, 18.35) * (1 - reset);
      const base = [cbin.x, height * 0.62, cbin.z - 0.2],
        mounted = [cbin.x, 0.6, cbin.z];
      let middle = blend(base, mounted, insert);
      const spread = lerp(0.043, 0.198, unfold);
      let left = blend([0.27, height * 0.51, 0.09], [middle[0] + spread, middle[1] + 0.03, middle[2]], get);
      let right = blend(
        [-0.27, height * 0.51, 0.09],
        [middle[0] - spread, middle[1] + 0.03, middle[2]],
        get,
      );
      left = blend(left, [0.27, height * 0.51, 0.09], reset);
      right = blend(right, [-0.27, height * 0.51, 0.09], reset);
      pose({
        crouch: 0.47 * insert * (1 - reset),
        bend: 0.28 * insert * (1 - reset),
        nod: 0.21 * (1 - reset),
        left,
        right,
        kick: segment(s, 18.0, 18.45) * (1 - reset),
      });
      liner.visible = get > 0.35 && insert < 0.9;
      liner.position.set(middle[0], middle[1] + 0.07 * insert, middle[2]);
      liner.rotation.set(0, 0, (1 - unfold) * 0.39);
      liner.scale.set(lerp(0.33, 1.16, unfold), lerp(0.13, 0.74, insert), lerp(0.19, 1.05, unfold));
      // Finish smoothing while the liner settles; do not mark the old bag present.
      liner.position.y -= 0.038 * tuck;
      installed.visible = insert >= 0.9;
      aim = vec(cbin.x, 0.61, cbin.z);
    }
    cameraView(camera, view, s, a, aim, Math.abs(a.stride) > 0.05);
    return { location: a.location, x: a.x, z: a.z, yaw: a.yaw };
  };
}
