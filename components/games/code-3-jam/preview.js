import * as T from 'three';
import { gameKit } from './kits.js';
import { makePlayer } from './players.js';
import { teams } from './teams.js';

function removeModel(side) {
  if (!side.model) return;
  const parts = new Set();
  side.model.root.traverse(({ geometry, material }) => {
    if (geometry) parts.add(geometry);
    if (material) parts.add(material);
    if (material?.map) parts.add(material.map);
  });
  for (const part of parts) part.dispose();
  side.scene.remove(side.model.root);
  side.model = null;
}

function studio(index) {
  const scene = new T.Scene();
  const key = new T.DirectionalLight(0xfff5db, 2.08);
  key.position.set(-4, 6, 5);
  const rim = new T.DirectionalLight(0xb3edff, 2.45);
  rim.position.set(3, 4, -5);
  scene.add(new T.HemisphereLight(0xfffaf3, 0xf2ccb9, 1.87), key, rim);
  return { index, scene, yaw: 0, target: 0 };
}

// Both sides share a transparent drawing surface. Keeping the renderer and
// unchanged player across form updates also keeps an in-progress turn.
export function uniformPreview() {
  if (!window.WebGL2RenderingContext || !window.ResizeObserver) return null;
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('webgl2', {
    antialias: true,
    alpha: true,
    powerPreference: 'low-power',
  });
  if (!context) return null;
  const gl = new T.WebGLRenderer({ canvas, context, alpha: true });
  gl.autoClear = false;
  canvas.className = 'models';
  canvas.setAttribute('aria-hidden', 'true');
  const camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 12);
  const sides = [studio(0), studio(2)];
  const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)');
  let closed = false,
    dirty = true,
    last = 0,
    clock = 0;
  const refresh = () => {
    dirty = true;
  };
  const resize = new ResizeObserver(refresh);
  reduce?.addEventListener?.('change', refresh);
  canvas.addEventListener('webglcontextlost', dispose);

  function turn(side) {
    const view = side.view;
    let drag;
    function flip() {
      side.target = (Math.round(side.target / Math.PI) + 1) * Math.PI;
      refresh();
    }
    view.onpointerdown = (e) => {
      if (!side.model || e.button !== 0 || drag) return;
      view.setPointerCapture(e.pointerId);
      side.target = side.yaw;
      drag = { id: e.pointerId, x: e.clientX, yaw: side.yaw };
    };
    view.onpointermove = (e) => {
      if (drag?.id !== e.pointerId) return;
      side.target = side.yaw = drag.yaw + ((e.clientX - drag.x) * 5) / view.clientWidth;
      refresh();
    };
    view.onpointerup = (e) => {
      if (drag?.id === e.pointerId && Math.abs(e.clientX - drag.x) < 5) flip();
      drag = null;
    };
    view.onlostpointercapture = () => {
      drag = null;
    };
    view.onkeydown = (e) => {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      e.preventDefault();
      flip();
    };
  }

  function show(parent, config) {
    if (closed) return;
    resize.disconnect();
    parent.append(canvas);
    resize.observe(parent);
    const views = parent.querySelectorAll('.turntable');
    sides.forEach((side, i) => {
      side.view = views[i];
      resize.observe(side.view);
      turn(side);
      const team = teams[config.teams[i]],
        uniform = config.kits[i],
        big = config.big;
      const id = [team.id, uniform, big].join('/');
      if (side.id === id) return;
      removeModel(side);
      side.id = id;
      side.big = big;
      gameKit(team, uniform).then((kit) => {
        if (closed || side.id !== id || side.model) {
          kit.logo?.dispose();
          return;
        }
        try {
          side.model = makePlayer(side.index, kit, big);
        } catch {
          kit.logo?.dispose();
          return;
        }
        side.scene.add(side.model.root);
        refresh();
      });
    });
    refresh();
  }

  function draw(now) {
    if (closed || (!dirty && (reduce?.matches || now - last < 1000 / 40))) return;
    dirty = false;
    const dt = Math.min(0.06, (now - last) / 1000);
    last = now;
    if (!reduce?.matches) clock += dt;
    const bounds = canvas.getBoundingClientRect();
    if (!bounds.width || !bounds.height) return;
    const scale = Math.min(2, window.devicePixelRatio || 1);
    const w = Math.round(bounds.width * scale),
      h = Math.round(bounds.height * scale);
    if (canvas.width !== w || canvas.height !== h) gl.setSize(w, h, false);
    gl.setScissorTest(false);
    gl.clear();
    gl.setScissorTest(true);
    for (const side of sides) {
      if (!side.model) continue;
      const view = side.view,
        box = view.getBoundingClientRect();
      if (!box.width || !box.height) continue;
      const x = Math.round((box.left - bounds.left) * scale),
        y = Math.round((bounds.bottom - box.bottom) * scale),
        width = Math.round(box.width * scale),
        height = Math.round(box.height * scale);
      gl.setScissor(x, y, width, height);
      gl.setViewport(x, y, width, height);
      // Frame the shoulders, jersey and shorts without cropping heads on narrow screens.
      const center = side.big ? 1.6 : 1.35;
      const half = Math.max(side.big ? 1.2 : 0.985, (0.8 * height) / width);
      camera.top = half;
      camera.bottom = -half;
      camera.right = (half * width) / height;
      camera.left = -camera.right;
      camera.position.set(0, center, 5);
      camera.updateProjectionMatrix();
      side.yaw += (side.target - side.yaw) * (reduce?.matches ? 1 : 1 - Math.exp(-11 * dt));
      const direction = side.index ? -1 : 1;
      const yaw = side.yaw + direction * (0.16 + Math.sin(clock * 1.25) * 0.21);
      side.model.update({ yaw, action: 'run', vz: 1.65, progress: (clock * 0.53) % 1 }, clock, false);
      gl.render(side.scene, camera);
      if (!view.classList.contains('live')) {
        view.classList.add('live');
        view.setAttribute('role', 'button');
        view.tabIndex = 0;
      }
    }
  }

  function dispose() {
    if (closed) return;
    closed = true;
    resize.disconnect();
    for (const side of sides) {
      removeModel(side);
      side.view?.classList.remove('live');
      side.view?.removeAttribute('tabindex');
      side.view?.removeAttribute('role');
    }
    reduce?.removeEventListener?.('change', refresh);
    canvas.removeEventListener('webglcontextlost', dispose);
    canvas.remove();
    gl.dispose();
    gl.forceContextLoss();
  }
  function flip() {
    for (const side of sides) side.target = (Math.round(side.target / Math.PI) + 1) * Math.PI;
    refresh();
  }
  return { show, draw, dispose, flip };
}
