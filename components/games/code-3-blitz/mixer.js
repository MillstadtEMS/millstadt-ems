import { sound } from './sound.js';

const names = { crowd: 'Crowd', music: 'Music', announcer: 'AI commentary' };

export function createMixer(onClose) {
  const dialog = document.createElement('dialog');
  dialog.className = 'sheet info mixer';
  dialog.setAttribute('aria-labelledby', 'mixer-title');
  dialog.innerHTML = `<h2 id="mixer-title">Sound mix</h2>
    ${Object.entries(names)
      .map(
        ([key, label]) => `
      <label for="mix-${key}">${label}<output for="mix-${key}">${sound.levels[key]}%</output></label>
      <input id="mix-${key}" data-channel="${key}" type="range" min="0" max="100" step="5" value="${sound.levels[key]}">`,
      )
      .join('')}
    <div><button type="button" class="mode"></button>
    <button type="button" class="primary">Done</button></div>
    <p></p>`;
  const controls = Array.from(dialog.querySelectorAll('input,button'));
  const mute = dialog.querySelector('.mode');
  const syncMute = () => {
    mute.textContent = sound.on ? 'Mute all' : 'Unmute';
    mute.setAttribute('aria-pressed', String(!sound.on));
  };
  dialog.querySelector('p').textContent = sound.credit;
  document.body.append(dialog);
  const close = () => dialog.close();
  dialog.addEventListener('close', onClose);
  dialog.querySelector('.primary').addEventListener('click', close);
  mute.addEventListener('click', () => {
    sound.toggle();
    syncMute();
  });
  function setLevel(input) {
    input.previousElementSibling.querySelector('output').value = input.value + '%';
    sound.volume(input.dataset.channel, input.valueAsNumber);
  }
  dialog.addEventListener('input', (e) => setLevel(e.target));

  function navigate(dir) {
    const selected = document.activeElement;
    const i = controls.indexOf(selected);
    const delta = dir === 'up' || dir === 'left' ? -1 : 1;
    if (dir === 'back' || dir === 'start') close();
    else if (dir === 'ok') {
      if (selected.tagName === 'BUTTON') selected.click();
      else controls[(i + 1) % controls.length].focus();
    } else if ((dir === 'left' || dir === 'right') && selected.tagName === 'INPUT') {
      selected.valueAsNumber = Math.min(100, Math.max(0, selected.valueAsNumber + delta * +selected.step));
      setLevel(selected);
    } else if (typeof dir === 'string') controls[(i + delta + controls.length) % controls.length].focus();
  }
  dialog.addEventListener('keydown', (e) => {
    e.stopPropagation();
    if (e.code === 'ArrowUp' || e.code === 'ArrowDown') {
      e.preventDefault();
      navigate(e.code === 'ArrowUp' ? 'up' : 'down');
    }
  });
  return {
    get visible() {
      return dialog.open;
    },
    show() {
      syncMute();
      dialog.showModal();
      controls[0].focus();
    },
    navigate,
    close,
  };
}
