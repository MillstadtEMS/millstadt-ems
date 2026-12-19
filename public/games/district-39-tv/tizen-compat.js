// Kart Rush runs in both TV arcade frames. Do not create an extra WebGL
// context to test availability. The game's own renderer detects failures.
(() => {
  'use strict';
  const css = document.createElement('style');
  css.textContent = `
    /* On Chromium 108, color-mix() invalidates the whole painted tile.
       Blend the existing driver color and blue with ordinary gradient layers. */
    @supports not (color: color-mix(in srgb, red, blue)) {
      .roster button {
        background: radial-gradient(ellipse at 50% 33%, transparent, #123770 89%),
                    linear-gradient(#1971e24d, #1971e24d), var(--accent, #1971e2);
      }
    }
    #app .kart-return {
      position:absolute; inset:0; display:grid; place-content:center; justify-items:center;
      text-align:center; background:#061638df; gap:3vh; padding:5vw; color:white;
      font:600 clamp(18px,2vw,40px)/1.35 system-ui,sans-serif;
    }
    #app .kart-return p { max-width:34em }
    #tools[hidden] { display:none }
    #app .kart-return button {
      background:#ffdc12; color:#061632; padding:.7em 1.5em; border-radius:.55em;
      font:inherit; text-shadow:none; border:0;
    }
  `;
  document.head.appendChild(css);

  document.addEventListener('DOMContentLoaded', () => {
    const flash = document.getElementById('flash');
    const app = document.getElementById('app');
    if (!flash || !app) return;
    const status = new MutationObserver(() => {
      // Initialization can fail even when the OS exposes WebGL 2. Keep
      // the original data-do hook so A, OK and Back all reach the arcade.
      if (flash.textContent.startsWith('3D graphics unavailable.')) {
        const action = app.querySelector('button[data-do="arcade"]');
        if (!action) return;
        status.disconnect();
        flash.textContent = '';
        const box = document.createElement('section');
        box.className = 'kart-return';
        const note = document.createElement('p');
        note.id = 'kart-unavailable';
        note.setAttribute('role', 'alert');
        note.textContent = 'Kart Rush couldn’t start 3D graphics on this TV. You can still play the other arcade games.';
        action.className = '';
        action.textContent = 'Back to arcade';
        action.setAttribute('aria-describedby', note.id);
        box.append(note, action);
        app.replaceChildren(box);
        const tools = document.getElementById('tools');
        if (tools) tools.hidden = true;
        action.focus();
      } else if (flash.textContent.startsWith('Graphics paused. Reload')) {
        flash.textContent = 'Graphics paused. If the screen stays blank, press Back and open Kart Rush again.';
      }
    });
    status.observe(flash, {childList:true});
  }, {once:true});
})();
