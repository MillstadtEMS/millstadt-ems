import * as T from 'three';
import { makeAthlete } from './athlete.js';
import { release } from './view.js';

// The locker has no animation loop. Reuse one small transparent canvas across
// changes, then return the context and all its resources before kickoff.
export function createLocker() {
  const canvas = document.createElement('canvas');
  const options = { alpha: true, antialias: true };
  const context = canvas.getContext('webgl2', options);
  if (!context) return null;
  const renderer = new T.WebGLRenderer({ canvas, context, ...options });
  renderer.setSize(576, 720, false);
  const camera = new T.OrthographicCamera(-1.25, 1.25, 1.5625, -1.5625, 0.1, 30);
  camera.position.set(0, 1.5, 14);
  camera.lookAt(0, 1.38, 0);
  const scene = new T.Scene();
  const light = new T.DirectionalLight(0xfff8e9, 1.9);
  light.position.set(-8, 14, 12);
  const rim = new T.DirectionalLight(0xe2ebff, 2.35);
  rim.position.set(3, 4, -5);
  scene.add(new T.HemisphereLight(0xfff8e9, 0xacc8fb, 2.6), light, rim);
  let model,
    angle = -0.32,
    drag,
    moved = false;
  function draw() {
    model.rotation.y = angle;
    renderer.render(scene, camera);
  }
  function turn() {
    if (!moved) {
      angle -= Math.PI / 2;
      draw();
    }
    moved = false;
  }
  canvas.onpointerdown = (e) => {
    if (!e.isPrimary) return;
    canvas.setPointerCapture(e.pointerId);
    moved = false;
    drag = { x: e.clientX, angle, id: e.pointerId };
  };
  canvas.onpointermove = (e) => {
    if (e.pointerId !== drag?.id) return;
    const distance = e.clientX - drag.x;
    if (!moved && Math.abs(distance) < 5) return;
    moved = true;
    angle = drag.angle + (distance * 2 * Math.PI) / canvas.clientWidth;
    draw();
  };
  canvas.onlostpointercapture = () => {
    drag = null;
  };
  function show(button, kit) {
    if (model) {
      scene.remove(model);
      release(model);
    }
    const pads = new T.MeshPhongMaterial({ vertexColors: true, shininess: 24, specular: 0x242324 });
    const player = makeAthlete(kit, 39, 0, pads);
    player.pose({ x: 0, y: 0, z: 0, vx: 0, vy: 0, number: 39 }, 0.4, 1, false, false, true, 0);
    model = player.base;
    scene.add(model);
    button.prepend(canvas);
    button.hidden = false;
    draw();
  }
  function dispose() {
    release(scene);
    renderer.dispose();
    renderer.forceContextLoss();
  }
  return { show, turn, dispose };
}
