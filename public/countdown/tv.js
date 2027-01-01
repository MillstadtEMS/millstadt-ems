// Standalone ES5 clock. It must work without modules, Intl, WebGL or even canvas.
(function () {
  'use strict';
  function el(id) { return document.getElementById(id); }
  function show(id, on) { el(id).style.display = on ? 'block' : 'none'; }
  function put(id, value) {
    if (el(id).textContent !== String(value)) el(id).textContent = value;
  }
  function two(n) { return n < 10 ? '0' + n : String(n); }
  function now() { return new Date().getTime(); }
  var offset = 0, timer, showStart = 0;

  window.tvTime = function () { return now() + offset; };

  function tick() {
    clearTimeout(timer);
    // January 1 in Millstadt is always CST. Recompute from absolute time on
    // every tick so a sleeping or throttled browser jumps to the right second.
    var t = window.tvTime();
    var year = new Date(t - 21600000).getUTCFullYear();
    var start = Date.UTC(year, 0, 1, 6);
    var remaining = Math.ceil((Date.UTC(year + 1, 0, 1, 6) - t) / 1000);
    var days = Math.floor(remaining / 86400);
    var midnight = t - start < 60000;
    show('timer', !midnight);
    show('greeting', midnight);
    show('zone', !midnight);
    show('counter', remaining > 10);
    show('final', remaining <= 10);
    if (midnight) {
      put('year', year);
    } else if (remaining <= 10) {
      put('final', remaining);
    } else {
      put('headline', 'Countdown to ' + (year + 1));
      el('dayUnit').style.display = days ? 'inline-block' : 'none';
      put('days', days);
      put('hours', two(Math.floor(remaining / 3600) % 24));
      put('minutes', two(Math.floor(remaining / 60) % 60));
      put('seconds', two(remaining % 60));
    }
    timer = setTimeout(tick, 1000 - t % 1000);
    if (midnight && !showStart) {
      showStart = start;
      startFireworks();
    } else if (!midnight) {
      showStart = 0;
    }
  }
  tick();
  window.addEventListener('pageshow', tick);
  document.addEventListener('visibilitychange', tick);

  // Some TVs have an incorrect clock. A same-site time check is optional:
  // never hold up the first tick, or replace a good clock with rounded HTTP time.
  function checkTime() {
    try {
      var sent = now(), request = new XMLHttpRequest();
      request.open('HEAD', '/countdown/tv.html?clock=' + sent, true);
      request.timeout = 4000;
      request.onload = function () {
        var received = now(), elapsed = received - sent;
        if (request.status !== 200 || elapsed < 0 || elapsed > 2000) return;
        var date = Date.parse(request.getResponseHeader('Date'));
        if (!isFinite(date) || date < Date.UTC(2026, 0, 1)) return;
        var correction = date + 500 + elapsed / 2 - received;
        if (Math.abs(correction - offset) > 1200) {
          offset = Math.abs(correction) > 1000 ? correction : 0;
          tick();
        }
      };
      request.send();
    } catch (ignore) { /* Device time still works offline. */ }
  }
  checkTime();
  setInterval(checkTime, 240000);

  // Remote OK/Enter and a pointer both work. Unsupported TVs already fill
  // their available browser viewport and need no user interaction to start.
  var root = document.documentElement;
  var requestFull = root.requestFullscreen || root.webkitRequestFullscreen || root.webkitRequestFullScreen;
  var hideButton;
  function reveal() {
    clearTimeout(hideButton);
    show('screen', !document.fullscreenElement && !document.webkitFullscreenElement);
    hideButton = setTimeout(function () { show('screen', false); }, 4500);
  }
  function fullscreen() {
    try {
      var pending = requestFull.call(root);
      if (pending && pending.then) pending.then(reveal, reveal);
    } catch (ignore) { /* Browser display mode only. */ }
  }
  document.addEventListener('keydown', function (e) {
    if (e.target.tagName === 'A' || e.target.tagName === 'BUTTON' || e.repeat) return;
    if (requestFull) reveal();
    var sound = el('sound');
    var ok = e.keyCode === 13 || e.keyCode === 23 || e.key === 'Enter' || e.key === 'Select' || e.key === 'OK';
    if (e.keyCode === 77 || e.key === 'MediaPlayPause') {
      e.preventDefault();
      sound.click();
    } else if (ok) {
      e.preventDefault();
      var full = document.fullscreenElement || document.webkitFullscreenElement;
      if (sound.getAttribute('aria-pressed') !== 'true' || full || !requestFull) sound.click();
      if (requestFull && !full) fullscreen();
    }
  });
  if (requestFull) {
    el('screen').onclick = fullscreen;
    document.addEventListener('mousemove', reveal);
    document.addEventListener('fullscreenchange', reveal);
    document.addEventListener('webkitfullscreenchange', reveal);
    reveal();
  }

  // Low-resolution effects run only for the minute after midnight. Clock
  // updates and greetings remain independent of graphics support.
  function startFireworks() {
    var canvas = el('sky'), ctx;
    try {
      if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      ctx = canvas.getContext('2d');
    } catch (ignore) { return; }
    if (!ctx) return;
    var colors = ['#ffd57a', '#ff80aa', '#84e9ff', '#cda2ff', '#93ffca'];
    function frame() {
      var t = (now() + offset - showStart) / 1000;
      ctx.clearRect(0, 0, 960, 540);
      if (!showStart || t < 0 || t >= 60) return;
      var last = Math.floor(t * 2);
      for (var n = last; n >= 0 && n > last - 4; n--) {
        var age = t - n / 2;
        var x = (n % 2 ? 620 : 125) + (n * 131) % 210;
        var y = 70 + (n * 79) % 145;
        var r = (95 + (n * 17) % 50) * (1 - Math.exp(-2.2 * age));
        ctx.globalAlpha = Math.min(1, 1.35 - age * 0.68);
        ctx.strokeStyle = colors[n % colors.length];
        ctx.lineWidth = 1.9;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.fillStyle = '#fff5cc';
        for (var i = 0; i < 54; i++) {
          var angle = i * 2.4 + n, radius = r * (0.5 + 0.5 * Math.abs(Math.sin(i * 13.57 + n)));
          var dx = Math.cos(angle) * radius, dy = Math.sin(angle) * radius;
          var fall = 30 * age * age;
          ctx.moveTo(x + dx * 0.74, y + dy * 0.74 + fall * 0.88);
          ctx.lineTo(x + dx, y + dy + fall);
          if (i % 2) ctx.fillRect(x + dx - 1, y + dy + fall - 1, 2.5, 2.5);
        }
        ctx.stroke();
      }
      setTimeout(frame, 50);
    }
    frame();
  }
}());
