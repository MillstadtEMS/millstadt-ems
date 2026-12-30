// Keep local audio scheduling out of the authoritative LAN simulation.
const baskets = new Set(['basket', 'dunk', 'shatter', 'three', 'oop', 'fire']);

export function createBroadcast(booth) {
  let names, lastId, latePeriod, driving, resultTimer;

  function stop() {
    clearTimeout(resultTimer);
    lastId = -1;
    latePeriod = 0;
    driving = false;
    booth.stop();
  }

  function start(home, away) {
    stop();
    names = [home, away];
    return booth.start({ home, away });
  }

  function pause() {
    clearTimeout(resultTimer);
    booth.pause();
  }

  function tick(s) {
    const e = s.event;
    const changed = e.id !== lastId;
    lastId = e.id;
    booth.pressure(Math.abs(s.score[0] - s.score[1]) <= 3, s.clock <= 12);
    const p = s.players[s.ball.owner];
    const direction = p?.team ? -1 : 1;
    const attacks = p && !p.oop && p.action === 'dunk';
    const lane = p?.action === 'run' && direction * p.vx > 4 &&
      direction * p.x > 6.4 && direction * p.x < 12.4 && Math.abs(p.z) < 3.4;
    const drive = !driving && (lane || attacks);
    driving = !!(lane || attacks);
    if (changed) {
      let key = e.highlight || e.type;
      if (s.clock <= 3 && baskets.has(e.type)) key = 'buzzerBeater';
      if (e.type === 'tip' && s.quarter > 1) key = 'restart';
      if (e.type === 'break' && s.quarter >= 4) key = 'overtime';
      const result = () => booth.cue(key, { team: names[e.team] });
      if (!e.basket) return result();
      // One snapshot contains both the scoring play and the end of the
      // period. Let the basket land, then call the result in the break.
      resultTimer = setTimeout(result, 1650);
      return booth.cue('buzzerBeater', { team: names[e.basket.team] });
    }
    if (s.phase !== 'play') return '';
    if (s.clock > 0 && s.clock <= 8 && s.quarter !== latePeriod && s.ball.mode === 'held') {
      latePeriod = s.quarter;
      return booth.cue('late');
    }
    if (drive) return booth.cue('drive', { team: names[p.team] });
    return '';
  }

  return { start, tick, stop, pause };
}
