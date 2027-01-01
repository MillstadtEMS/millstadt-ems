// One audio channel for TVs. The first 40s are a repeating instrumental,
// then a continuous mix from 23:59:20 through 00:02:00 Central time.
(function () {
  'use strict';
  if (/[?&]broadcast=1(?:&|$)/.test(location.search)) return;
  var button = document.getElementById('sound');
  var tv = !!window.tvTime;
  if (!button || !window.Audio) return;
  var track = new Audio();
  if (track.canPlayType && !track.canPlayType('audio/mpeg')) return;
  var active = false, started = false, generation = 0;
  var repeat = 40, midnight = 80;
  var replay = /[?&]replay=2027(?:&|$)/.test(location.search);
  var start = Date.UTC(2027, 0, 1, 6);
  function looping(t) { return replay || (t >= start && t < start + 86400000); }
  function position() {
    var t = tv ? window.tvTime() : window.liveClock.read();
    if (looping(t)) return midnight + (((t - start) % 120000 + 120000) % 120000) / 1000;
    var y = new Date(t - 21600000).getUTCFullYear();
    var age = (t - Date.UTC(y, 0, 1, 6)) / 1000;
    if (age < 120) return midnight + age;
    var left = (Date.UTC(y + 1, 0, 1, 6) - t) / 1000;
    return left <= repeat ? midnight - left : (repeat - left % repeat) % repeat;
  }
  function align() {
    if (!active || !track.readyState || track.seeking) return;
    var at = position();
    // Allow for media clock precision. Never restart the countdown on resume.
    if (Math.abs(track.currentTime - at) > 0.30) {
      try { track.currentTime = at; } catch (ignore) { /* Retry once buffered. */ }
    }
  }
  function label(playing) {
    var text = playing ? 'Mute' : 'Play music';
    button.title = text;
    button.setAttribute('aria-label', text);
    button.setAttribute('aria-pressed', String(playing));
    if (tv) button.textContent = playing ? 'Mute' : 'OK · Play music';
  }
  function stop() {
    generation++;
    active = false;
    track.pause();
    label(false);
  }
  function play() {
    var request = ++generation;
    active = true;
    if (!started) {
      track.src = '/countdown/midnight.mp3';
      started = true;
    }
    function denied() { if (generation === request) stop(); }
    try {
      align();
      var pending = track.play();
      if (pending && pending.then) pending.then(align, denied);
      // Older TV engines may decline autoplay without returning a Promise.
      setTimeout(function () { if (track.paused) denied(); }, 2500);
    } catch (ignore) { denied(); }
  }
  track.addEventListener('loadedmetadata', align);
  track.addEventListener('playing', function () {
    if (!active) { track.pause(); return; }
    align();
    label(true);
  });
  track.addEventListener('error', function () { started = false; stop(); });
  track.addEventListener('ended', function () {
    if (!active || !looping(tv ? window.tvTime() : window.liveClock.read())) { stop(); return; }
    if (document.hidden) return;
    // Avoid briefly replaying the lead-in if the decoder ends just before the clock.
    try { track.currentTime = midnight; } catch (ignore) {}
    play();
  });
  track.addEventListener('pause', function () { label(false); });
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) {
      if (active) track.pause();
    } else if (active) play();
  });
  button.onclick = function () {
    if (active && !track.paused) stop();
    else play();
  };
  label(false);
  setInterval(align, 200);
  if (tv) {
    button.style.display = 'block';
    if (!document.hidden) play();
  }
}());
