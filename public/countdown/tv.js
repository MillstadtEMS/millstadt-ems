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
  var offset = 0, timer, showStart = 0, showSeconds = 120, frameTimer;
  var replay = /[?&]replay=2027(?:&|$)/.test(location.search);
  var newYear = Date.UTC(2027, 0, 1, 6);

  window.tvReplay = function (t) {
    return replay || (t >= newYear && t < newYear + 86400000);
  };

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
    var looping = window.tvReplay(t);
    var midnight = looping || t - start < showSeconds * 1000;
    show('timer', !midnight);
    show('greeting', midnight);
    show('zone', !midnight);
    show('counter', remaining > 10);
    show('final', remaining <= 10);
    if (midnight) {
      put('year', looping ? 2027 : year);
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
      showStart = looping ? newYear : start;
      clearTimeout(frameTimer);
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

  // Sample the same two-minute show on every TV, even after a sleep or
  // a mid-show reload. The clock and greeting do not depend on canvas.
  function startFireworks() {
    var canvas = el('sky'), ctx;
    try {
      if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      ctx = canvas.getContext('2d');
    } catch (ignore) { return; }
    if (!ctx) return;
    var colors = ['#ffd57a', '#ff80aa', '#84e9ff', '#cda2ff', '#93ffca'];
    function frame() {
      ctx.clearRect(0, 0, 960, 540);
      if (!showStart) return;
      var period = showSeconds * 1000;
      var elapsed = window.tvTime() - showStart;
      var t = ((elapsed % period + period) % period) / 1000;
      // Integrate a ramp from two to ten shells per second over the last
      // 25 seconds. Invert it to recover every shell's age after a slow frame.
      var finale = showSeconds - 25, u = Math.max(0, t - finale);
      var last = Math.floor(2 * t + 0.16 * u * u);
      for (var n = last; n >= 0 && n > last - 20; n--) {
        var extra = n - 2 * finale;
        var born = extra <= 0 ? n / 2 : finale + (Math.sqrt(4 + 0.64 * extra) - 2) / 0.32;
        var age = t - born;
        if (age >= 2) break;
        var power = Math.max(0, born - finale) / 25;
        var x = (n % 2 ? 620 : 125) + (n * 131) % 210;
        var y = 70 + (n * 79) % 145;
        if (power && n % 3 === 0) {
          x = 220 + (n * 83) % 520;
          y = 85 + (n * 29) % 55;
        }
        var r = (1 + power * 0.55) * (95 + (n * 17) % 50) * (1 - Math.exp(-2.2 * age));
        ctx.globalAlpha = Math.max(0, Math.min(1, 1.35 - age * 0.68, (showSeconds - t) * 2));
        ctx.strokeStyle = power > 0.72 && n % 2 ? (n % 4 === 1 ? '#fff6d8' : '#ffc44d') : colors[n % colors.length];
        ctx.lineWidth = 1.9 + power;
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
      frameTimer = setTimeout(frame, 50);
    }
    frame();
  }
}());
