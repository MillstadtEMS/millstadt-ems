// Runs before the full scene. Keep this and the TV player readable by ES5 engines.
(function () {
  'use strict';
  if (/[?&]broadcast=1(?:&|$)/.test(location.search)) return;

  function useTV() {
    var replay = /[?&]replay=2027(?:&|$)/.test(location.search);
    location.replace('/countdown/tv.html' + (replay ? '?replay=2027' : ''));
  }

  var television = /smart[ _-]?tv|tizen|web[o0]s|netcast|hbbtv|viera|bravia|googletv|android tv|\bAFT\w*\b|silk\/|roku|vizio|hisense|vidaa|appletv|crkey|\btv\b/i;
  if (television.test(navigator.userAgent) || !window.Intl || !window.Intl.DateTimeFormat ||
      !window.globalThis || !window.URLSearchParams || !window.CSS || !window.CSS.supports ||
      !window.CSS.supports('inset', '0') || !window.CSS.supports('width', 'clamp(1px,2vw,3px)')) {
    useTV();
    return;
  }

  // Some embedded browsers report modern capabilities but fail during startup
  // (for example, a build of Intl without America/Chicago). Check the first tick.
  document.addEventListener('DOMContentLoaded', function () {
    if (!document.hidden && !document.getElementById('local').textContent) useTV();
  });
}());
