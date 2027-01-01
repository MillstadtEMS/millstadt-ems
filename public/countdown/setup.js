if (new URLSearchParams(location.search).get('broadcast') === '1') {
  document.documentElement.classList.add('broadcast');
  document.title = 'Millstadt • Live broadcast feed';
}

window.liveClock = Countdown.createClock();
window.liveClock.check(true);
