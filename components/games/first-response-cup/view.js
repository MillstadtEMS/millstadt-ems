import * as THREE from "three";
import { buildWorld } from "./world.js";
import { makeRig } from "./vehicles.js";
import { fleet } from "../redline/roster.ts";
import { gap } from "./race.js";

function worldPoint(track, s, d, h = 0) {
  const p = track.at(s);
  return new THREE.Vector3(p.x + d * Math.cos(p.yaw), h + d * Math.tan(p.bank), p.z - d * Math.sin(p.yaw));
}
export function createView(root, race, lost) {
  const canvas = document.createElement("canvas");
  root.replaceChildren(canvas);
  const gl = canvas.getContext("webgl2", { antialias: true, alpha: false, powerPreference: "high-performance" });
  if (!gl) return overhead(canvas, race);
  const renderer = new THREE.WebGLRenderer({ canvas, context: gl, antialias: true });
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(55, 1, 0.14, 3500);
  const { track, player } = race;
  buildWorld(scene, track, race);
  const rigs = race.cars.map((c) => {
    const model = makeRig(c.id, !c.i);
    scene.add(model);
    return model;
  });
  let width = 0,
    height = 0,
    cameraMode = 0,
    quality = Math.min(devicePixelRatio || 1, 1.75),
    frames = 0,
    seconds = 0,
    closed = false;
  canvas.addEventListener("webglcontextlost", (e) => {
    e.preventDefault();
    if (!closed) lost();
  });
  function render(t, dt) {
    if (closed) return;
    const w = root.clientWidth,
      h = root.clientHeight;
    if (!h || !w) return;
    if (dt && race.time > 1.2) {
      seconds += dt;
      frames++;
      if (seconds > 2) {
        if (frames / seconds < 39 && quality > 0.72) {
          quality = Math.max(0.72, quality * 0.8);
          width = 0;
        }
        frames = seconds = 0;
      }
    }
    if (width !== w || height !== h) {
      width = w;
      height = h;
      const ratio = Math.min(quality, Math.sqrt(2450000 / (width * height)));
      renderer.setSize(Math.round(w * ratio), Math.round(h * ratio), false);
      camera.aspect = w / h;
    }
    const portrait = camera.aspect < 0.94;
    for (const c of race.cars) {
      const model = rigs[c.i],
        p = track.at(c.s);
      const ds = gap(c.s, player.s, track.length);
      model.visible = (!c.done && Math.abs(ds) < 440) || !c.i;
      if (!model.visible) continue;
      model.position.copy(worldPoint(track, c.s, c.d, 0.075));
      model.rotation.order = "YXZ";
      const lean = Math.atan2(c.side, Math.max(c.v, 18));
      const grade = track.at(c.s + 3).bank - track.at(c.s - 3).bank;
      model.rotation.set(
        (c.d * grade) / 6 + (c.brake ? -0.012 : 0),
        p.yaw - lean * 0.68,
        p.bank * 0.98 - 0.002 * c.side,
        "YXZ",
      );
      model.userData.tick(t, c.v, c.brake);
    }
    const { s, d, v, side } = player;
    const rear = cameraMode === 2,
      high = cameraMode === 1;
    const away = high ? 18 : rear ? 12 : portrait ? 16 : 14.3;
    const pos = worldPoint(track, s + (rear ? away : -away), d - side * 0.13, high ? 9.5 : portrait ? 6.7 : 5.6);
    const target = worldPoint(
      track,
      s + (rear ? -12 : high ? 13 : portrait ? 13 : 14),
      d + side * 0.09,
      high ? 1.2 : portrait ? 1.95 : 1.52,
    );
    camera.position.copy(pos);
    camera.position.y += race.hit * Math.sin(t * 109) * 0.16;
    camera.lookAt(target);
    camera.rotateZ(track.at(s).bank * (rear ? -0.37 : 0.37) + Math.sin(t * 85) * race.hit * 0.012);
    camera.fov = (portrait ? 66 : high ? 55 : 49) + v * 0.115 + player.draft * 3;
    camera.updateProjectionMatrix();
    renderer.render(scene, camera);
  }
  function dispose() {
    closed = true;
    const assets = new Set();
    scene.traverse((o) => {
      if (o.geometry) assets.add(o.geometry);
      for (const m of [o.material].flat())
        if (m) {
          assets.add(m);
          for (const tex of Object.values(m)) if (tex?.isTexture) assets.add(tex);
        }
    });
    for (const a of assets) a.dispose();
    renderer.dispose();
    renderer.forceContextLoss();
    canvas.remove();
  }
  return {
    render,
    dispose,
    change() {
      cameraMode = (cameraMode + 1) % 3;
      return ["Chase", "High chase", "Look back"][cameraMode];
    },
  };
}

// Keep the same timing, collisions, grid and controls in WebViews without WebGL2.
export function overhead(canvas, race) {
  const ctx = canvas.getContext("2d"),
    { track, player } = race;
  function render(t) {
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    if (!w || !h) return;
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    const scale = Math.min(w / (track.half * 2.9), h / 67),
      p = track.at(player.s);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = track.mood === "night" ? "#1f382f" : "#59833a";
    ctx.fillRect(0, 0, w, h);
    ctx.translate(w * 0.5, h * 0.69);
    ctx.scale(scale, scale);
    ctx.rotate(-p.yaw);
    ctx.translate(-p.x, -p.z);
    function road(offset, width, color, dash = []) {
      ctx.beginPath();
      for (let i = -75; i < 116; i += 1) {
        const q = track.at(Math.floor(player.s) + i);
        ctx.lineTo(q.x + offset * Math.cos(q.yaw), q.z - offset * Math.sin(q.yaw));
      }
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.setLineDash(dash);
      ctx.stroke();
    }
    road(0, 2 * track.half + 1.4, "#ddd");
    road(0, 2 * track.half, "#48494b");
    for (const k of [-1, 1]) {
      road(k * track.half, 0.55, "#d93c28", [4, 4]);
      road(k * track.half * 0.34, 0.15, "#eee", [3, 7]);
    }
    ctx.fillStyle = "#fff";
    ctx.fillRect(-track.half, -0.5, 2 * track.half, 1);
    for (const c of race.cars) {
      if (c.done && c.i) continue;
      const q = track.at(c.s);
      ctx.save();
      ctx.translate(q.x, q.z);
      ctx.rotate(q.yaw);
      ctx.translate(c.d, 0);
      ctx.fillStyle = "#111";
      ctx.fillRect(-1.43, -3.76, 2.86, 7.52);
      ctx.fillStyle = fleet[c.id][3];
      ctx.fillRect(-1.24, -3.65, 2.48, 7.3);
      ctx.fillStyle = "#152333";
      ctx.fillRect(-1.18, -2.72, 2.36, 1.16);
      ctx.fillStyle = Math.sin(t * 10 + c.i) > 0 ? "red" : "#33adff";
      ctx.fillRect(-1.1, -1.4, 2.2, 0.44);
      ctx.fillStyle = "#143477";
      ctx.font = "bold 1.6px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("✱", 0, 1.8);
      if (!c.i) {
        ctx.fillStyle = "#ffde2a";
        ctx.beginPath();
        ctx.moveTo(0, 4.2);
        ctx.lineTo(1.3, 6);
        ctx.lineTo(-1.3, 6);
        ctx.fill();
      }
      ctx.restore();
    }
  }
  return { render, dispose: () => canvas.remove(), flat: true };
}
