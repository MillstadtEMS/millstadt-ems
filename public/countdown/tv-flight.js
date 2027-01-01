// The video has no audio or clock. Losing the decoder leaves the tower and
// live digits intact, including on TVs that can play just one media stream.
(function () {
  'use strict';
  var video = document.getElementById('flight');
  if (!video || !video.canPlayType || !video.canPlayType('video/mp4') ||
      (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)) return;
  var hd = (window.innerWidth || 0) * (window.devicePixelRatio || 1) >= 1600;
  var finished = false, showingTower = null;
  function hide() { video.style.opacity = '0'; }
  function finish() {
    finished = true;
    hide();
    video.pause();
  }
  function towerTime() {
    var now = window.tvTime();
    if (window.tvReplay(now)) return true;
    var year = new Date(now - 21600000).getUTCFullYear();
    return now - Date.UTC(year, 0, 1, 6) < 120000 || Date.UTC(year + 1, 0, 1, 6) - now <= 60000;
  }
  function start() {
    if (finished || towerTime()) return;
    try {
      video.muted = true;
      var playing = video.play();
      if (playing && playing.then) playing.then(function () {}, hide);
    } catch (ignore) { hide(); }
  }
  function load() {
    video.src = hd ? '/countdown/flight-hd.mp4' : '/countdown/flight-tv.mp4';
    start();
  }
  video.onplaying = function () {
    if (finished || towerTime()) { hide(); video.pause(); }
    else video.style.opacity = '1';
  };
  video.onwaiting = video.onpause = hide;
  video.onerror = function () {
    if (hd && !finished) { hd = false; load(); }
    else finish();
  };
  document.addEventListener('visibilitychange', function () { if (!document.hidden) start(); });
  document.addEventListener('click', function (e) {
    if (e.target.id !== 'sound' && video.paused) start();
  });
  // Stay on the tower throughout replay. Resume the flyover when the
  // next countdown begins, without requiring an overnight reload.
  function update() {
    if (finished) return;
    var tower = towerTime();
    if (tower === showingTower) return;
    showingTower = tower;
    if (tower) {
      hide();
      if (!video.paused) video.pause();
    } else if (video.src) start();
    else load();
  }
  setInterval(update, 500);
  update();
}());
