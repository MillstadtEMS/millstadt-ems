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

function detach(side) {
  const view = side.view;
  if (!view) return;
  view.onpointerdown = view.onpointermove = view.onpointerup = null;
  view.onlostpointercapture = view.onkeydown = null;
  view.classList.remove('live');
  view.removeAttribute('tabindex');
  view.removeAttribute('role');
  side.view = null;
}

// The two uniform views and four portraits use the same drawing surface.
// Keep models keyed to the player slot so switching panels preserves a turn.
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
  const sides = [0, 1, 2, 3].map(studio);
  const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)');
  let closed = false,
    portraits = false,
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

  function show(parent, config, roster = false) {
    if (closed) return;
    portraits = roster;
    resize.disconnect();
    if (canvas.parentNode !== parent) parent.append(canvas);
    resize.observe(parent);
    const views = parent.querySelectorAll('.turntable');
    const assigned = roster ? views : [views[0], null, views[1], null];
    // Release old listeners first, including when a node moves to another slot.
    for (const side of sides) if (side.view !== assigned[side.index]) detach(side);
    sides.forEach((side) => {
      const teamIndex = side.index >> 1;
      const view = assigned[side.index];
      if (view && !side.view) {
        side.view = view;
        turn(side);
      }
      if (view) resize.observe(view);
      const team = teams[config.teams[teamIndex]],
        uniform = config.kits[teamIndex],
        big = config.big,
        lookId = config.looks?.[side.index] ?? side.index;
      const id = [team.id, uniform, big, lookId].join('/');
      if (side.id === id) return;
      if (side.lookId !== lookId) side.yaw = side.target = 0;
      side.lookId = lookId;
      removeModel(side);
      if (!view) {
        side.id = null;
        return;
      }
      side.id = id;
      side.big = big;
      gameKit(team, uniform).then((kit) => {
        if (!side.view && side.id === id) side.id = null;
        if (closed || side.id !== id || side.model) {
          kit.logo?.dispose();
          return;
        }
        try {
          side.model = makePlayer(side.index, kit, big, lookId);
        } catch {
          side.id = null;
          return;
        } finally {
          // Jerseys copy the mark into their own canvas texture.
          kit.logo?.dispose();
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
      if (!side.model || !side.view) continue;
      const view = side.view,
        box = view.getBoundingClientRect();
      if (!box.width || !box.height) continue;
      const x = Math.round((box.left - bounds.left) * scale),
        y = Math.round((bounds.bottom - box.bottom) * scale),
        width = Math.round(box.width * scale),
        height = Math.round(box.height * scale);
      gl.setScissor(x, y, width, height);
      gl.setViewport(x, y, width, height);
      // Allow for the tallest hair, including the 1.68x big-head scale.
      // Portraits stop near the waistband. Uniform previews include shorts.
      const top = side.big ? 3.06 : 2.5;
      const bottom = portraits ? 0.78 : 0.28;
      const center = (top + bottom) / 2;
      const half = Math.max((top - bottom) / 2, ((side.big ? 0.87 : 0.7) * height) / width);
      camera.top = half;
      camera.bottom = -half;
      camera.right = (half * width) / height;
      camera.left = -camera.right;
      camera.position.set(0, center, 5);
      camera.updateProjectionMatrix();
      side.yaw += (side.target - side.yaw) * (reduce?.matches ? 1 : 1 - Math.exp(-11 * dt));
      const direction = side.index >= 2 ? -1 : 1;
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
      detach(side);
    }
    reduce?.removeEventListener?.('change', refresh);
    canvas.removeEventListener('webglcontextlost', dispose);
    canvas.remove();
    gl.dispose();
    gl.forceContextLoss();
  }
  function flip() {
    for (const side of sides) {
      if (side.view) side.target = (Math.round(side.target / Math.PI) + 1) * Math.PI;
    }
    refresh();
  }
  return { show, draw, dispose, flip };
}
