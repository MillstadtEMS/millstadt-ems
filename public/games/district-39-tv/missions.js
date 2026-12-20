// Keep all missions in the hub's original order. Only the current three cards
// take up screen space. The shared lesson code owns answers, saves and Next.
(() => {
  'use strict';
  const tiles = [...document.querySelectorAll('.tiles button[data-key]')];
  const width = 3;
  if (tiles.length <= width) return;
  const byId = id => document.getElementById(id);
  const lesson = byId('lesson');
  const pages = Math.ceil(tiles.length / width);
  const pager = document.createElement('div');
  pager.className = 'mission-pages';
  pager.innerHTML = '<button aria-label="Previous missions">‹</button><span aria-live="polite"></span><button aria-label="More missions">›</button>';
  document.querySelector('.missions header h2').after(pager);
  const [prev, next] = pager.querySelectorAll('button');
  let first = 0, current = 0;
  function page(index) {
    first = Math.floor(index / width) * width;
    tiles.forEach((tile, i) => { tile.hidden = i < first || i >= first + width; });
    pager.querySelector('span').textContent = (first+1) + '–' + Math.min(first+width, tiles.length) + ' of ' + tiles.length;
  }
  function focus(index) {
    current = (index + tiles.length) % tiles.length;
    if (tiles[current].hidden) page(current);
    tiles[current].focus();
  }
  function skip(direction) {
    focus(((first / width + direction + pages) % pages) * width);
  }
  prev.onclick = () => skip(-1);
  next.onclick = () => skip(1);
  const classroom = byId('classroom'), back = byId('lessons-back'), reset = byId('reset');
  const watch = [byId('dispatch'), classroom, byId('go-back')];
  const header = [prev, next, back, reset];
  const footer = document.querySelector('footer a');
  const launch = [...document.querySelectorAll('.launch > a, .launch > button')];
  function across(row, target, key) {
    const items = row.filter(item => !item.hidden);
    const delta = key === 'ArrowLeft' ? -1 : 1;
    items[(items.indexOf(target) + delta + items.length) % items.length].focus();
  }
  // tv.js routes both physical remote and gamepad directions here.
  window.district39MissionNav = key => {
    if (!key.startsWith('Arrow')) return false;
    const target = document.activeElement;
    const training = !byId('lessons').hidden;
    const column = launch.indexOf(target);
    if (column >= 0) {
      if (key === 'ArrowDown') {
        const row = training ? [prev, next, back, reset.hidden ? back : reset] :
          [watch[0], watch[0], classroom, watch[2]];
        row[column].focus();
      } else if (key === 'ArrowUp') (column === 0 && !training ? watch[0] : footer).focus();
      else across(launch, target, key);
      return true;
    }
    if (target === footer) {
      if (key === 'ArrowUp') {
        if (training) focus(current);
        else watch[0].focus();
      } else if (key === 'ArrowDown') launch[0].focus();
      else return false;
      return true;
    }
    if (!training) {
      if (!watch.includes(target)) return false;
      if (key === 'ArrowDown') footer.focus();
      else if (key === 'ArrowUp') launch[[0, 2, 3][watch.indexOf(target)]].focus();
      else across(watch, target, key);
      return true;
    }
    const i = tiles.indexOf(target);
    if (i >= 0 && (key === 'ArrowLeft' || key === 'ArrowRight')) {
      focus(i + (key === 'ArrowLeft' ? -1 : 1));
    } else if (i >= 0 && key === 'ArrowDown') {
      current = i;
      footer.focus();
    } else if (i >= 0 && key === 'ArrowUp') {
      (i-first === 2 && !reset.hidden ? reset : i-first === 1 ? next : back).focus();
    } else if (header.includes(target)) {
      if (key === 'ArrowDown') focus(Math.min(first + (target === reset ? 2 : target === next ? 1 : 0), tiles.length-1));
      else if (key === 'ArrowUp') launch[header.indexOf(target)].focus();
      else across(header, target, key);
    } else return false;
    return true;
  };
  function followLesson() {
    if (!lesson.open) return;
    const i = tiles.findIndex(tile => tile.dataset.key === lesson.dataset.key);
    if (i < 0) return;
    current = i;
    if (tiles[i].hidden) page(i);
  }
  for (const tile of [...tiles, byId('next')]) tile.addEventListener('click', followLesson);
  // A dialog normally restores its original opener, even when Next advanced
  // to another page. Restore the actual mission the player was reading.
  // Observe the open attribute before the next key. A delayed close event
  // could otherwise pull focus away again after a quick Back, Right, Up.
  new MutationObserver(() => {
    if (!lesson.open && !byId('lessons').hidden && !document.querySelector('dialog[open]')) focus(current);
  }).observe(lesson, {attributes:true, attributeFilter:['open']});
  byId('clear').addEventListener('click', () => focus(0));
  page(0);
})();
