import { sound } from './sound.js';

const names = { crowd: 'Crowd', music: 'Music', announcer: 'AI announcer' };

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
    <div><button type="button" class="mode sample">Sample</button>
    <button type="button" class="mode mute"></button>
    <button type="button" class="primary">Done</button></div>
    <p></p>`;
  const controls = () => Array.from(dialog.querySelectorAll('input,button:enabled'));
  const mute = dialog.querySelector('.mute');
  const sample = dialog.querySelector('.sample');
  sample.addEventListener('click', sound.preview);
  const syncMute = () => {
    sample.disabled = !sound.on;
    mute.textContent = sound.on ? 'Mute all' : 'Unmute';
    mute.setAttribute('aria-pressed', String(!sound.on));
  };
  dialog.querySelector('p').textContent = sound.credit;
  document.body.append(dialog);
  const close = () => dialog.close();
  dialog.addEventListener('close', () => {
    sound.endPreview();
    onClose();
  });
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
    const all = controls();
    const i = all.indexOf(selected);
    const delta = dir === 'up' || dir === 'left' ? -1 : 1;
    if (dir === 'back' || dir === 'start') close();
    else if (dir === 'ok') {
      if (selected.tagName === 'BUTTON') selected.click();
      else all[(i + 1) % all.length].focus();
    } else if ((dir === 'left' || dir === 'right') && selected.tagName === 'INPUT') {
      selected.valueAsNumber = Math.min(100, Math.max(0, selected.valueAsNumber + delta * +selected.step));
      setLevel(selected);
    } else if (typeof dir === 'string') all[(i + delta + all.length) % all.length].focus();
  }
  dialog.addEventListener('keydown', (e) => {
    e.stopPropagation();
    if (e.target.tagName === 'INPUT' && (e.code === 'Enter' || e.code === 'Space')) {
      e.preventDefault();
      if (!e.repeat) navigate('ok');
    } else if (e.code === 'ArrowUp' || e.code === 'ArrowDown') {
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
      controls()[0].focus();
    },
    navigate,
    close,
  };
}
