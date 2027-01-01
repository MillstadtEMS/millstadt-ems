/* January 1, 00:00 CST in Millstadt is 06:00 UTC. Subtract six hours
   ONLY to identify the year at its boundary. All displayed civil times use
   America/Chicago so that daylight saving is observed during the year. */
(function (root) {
  'use strict';
  const query = typeof location !== 'undefined' ? location.search : '';
  const broadcast = /[?&]broadcast=1(?:&|$)/.test(query);
  const replay = /[?&]replay=2027(?:&|$)/.test(query);
  const HOUR = 3600000, DAY = HOUR * 24, SHOW = broadcast ? 60 : 120;
  const midnight = year => Date.UTC(year, 0, 1, 6);
  const yearOf = now => new Date(now - 6 * HOUR).getUTCFullYear();
  const start2027 = midnight(2027);

  // Keep the fireworks, tower lights and new arrivals on the same loop.
  function replayElapsed(now) {
    const age = now - start2027;
    if (broadcast || (!replay && (age < 0 || age >= DAY))) return null;
    const period = SHOW * 1000;
    return ((age % period + period) % period) / 1000;
  }

  // This is a function of absolute time. Opening a new tab partway through
  // the show or resuming a sleeping display lands on the same cue.
  function timeline(now, duration = SHOW) {
    const year = yearOf(now);
    const into = (now - midnight(year)) / 1000;
    const delta = midnight(year + 1) - now;
    const s = Math.ceil(delta / 1000);
    const result = {year:year+1, delta, total:s, phase:'counter', duration,
      days:Math.floor(s / 86400), hours:Math.floor(s / 3600) % 24,
      minutes:Math.floor(s / 60) % 60, seconds:s % 60};
    const loop = replayElapsed(now);
    if (loop !== null) {
      return {...result, phase:'show', year:2027, duration:SHOW, elapsed:loop, replay:true};
    }
    if (into >= 0 && into < duration) {
      return {...result, phase:'show', year, elapsed:into};
    }
    if (delta <= 10000) return {...result, phase:'final', elapsed:(10000-delta)/1000};
    if (delta <= 60000) return {...result, phase:'minute', elapsed:(60000-delta)/1000};
    const nextHour = Math.ceil(delta / HOUR);
    const milestone = delta <= 300000 ? 300000 : delta <= 600000 ? 600000 : nextHour * HOUR;
    const elapsed = (milestone - delta) / 1000;
    if (delta <= DAY && elapsed >= 0 && elapsed < 12) {
      const amount = milestone >= HOUR ? nextHour : milestone / 60000;
      const unit = milestone >= HOUR ? (amount === 1 ? 'hour' : 'hours') : 'minutes';
      return {...result, phase:'milestone', amount, unit, elapsed};
    }
    return result;
  }

  function towerCue(now) {
    const loop = replayElapsed(now);
    if (loop !== null) return loop;
    const year=yearOf(now);
    const midnightAge=(now-midnight(year))/1000;
    if(midnightAge<SHOW+2)return midnightAge;
    const left=(midnight(year+1)-now)/1000;
    return left<=73 ? -left : null;
  }

  function createClock() {
    const perf = () => performance.now();
    const wait = ms => new Promise(ok => setTimeout(ok, ms));
    let anchor, wallOffset = 0, busy = false, failed = false, next = 0;
    let wall = Date.now(), mark = perf(), checkedAt = -Infinity;
    let retry = 25000, generation = 0;

    function read() {
      if (!anchor) return Date.now() + wallOffset;
      return anchor.epoch + perf() - anchor.mark;
    }
    function status() {
      const age = anchor ? Math.max(0, (perf()-anchor.mark)/1000) : Infinity;
      if (anchor) return {...anchor, age, mode:age>600 || failed ? 'hold' : 'atomic', busy};
      return {age, mode:wallOffset ? 'hold' : busy && !failed ? 'sync' : 'device', busy};
    }
    async function sample() {
      const abort = new AbortController();
      const stop = setTimeout(() => abort.abort(), 4000);
      try {
        const mark = perf();
        const response = await fetch('https://time.exact-time.eu/api/v1/time', {
          cache:'no-store', referrerPolicy:'no-referrer', credentials:'omit', signal:abort.signal
        });
        if (!response.ok) throw new Error('Clock unavailable');
        const source = await response.json();
        const end = perf(), rtt = end - mark, ref = source.reference;
        if (!ref || ref.synced !== true || !Number.isFinite(ref.uncertainty_ms) ||
            ref.uncertainty_ms > 100 || ref.status_age_s > 600 || rtt > 1800 ||
            !Number.isSafeInteger(source.unixtime_ms) || source.unixtime_ms < Date.UTC(2026,0,1) ||
            source.unixtime_ms !== Date.parse(source.utc)) return null;
        return {mark:end, epoch:source.unixtime_ms + rtt/2, rtt, uncertainty:ref.uncertainty_ms, source:ref.source};
      } finally { clearTimeout(stop); }
    }

    async function sync(force = false) {
      const start = perf();
      if (busy || start < checkedAt + 5000 || (!force && start < next)) return;
      checkedAt = start;
      busy = true;
      const round = generation;
      const samples = [];
      try {
        for (let i=0; i<3; i++) {
          if (i) await wait(160);
          if (round !== generation) return;
          let current;
          try { current = await sample(); } catch { break; }
          if (current) samples.push(current);
        }
        if (!samples.length || round !== generation) { failed = true; return; }
        // Ignore inconsistent samples (including a suspended browser midway
        // through a request). Prefer the lowest round-trip time within a batch.
        const candidates = samples.filter(a => samples.length === 1 || samples.some(b =>
          a !== b && Math.abs((a.epoch-b.epoch) - (a.mark-b.mark)) < 25+(a.rtt+b.rtt)/2));
        if (!candidates.length) { failed = true; return; }
        const best = candidates.sort((a,b) => a.rtt-b.rtt)[0];
        const diff = Math.abs(best.epoch + perf()-best.mark - read());
        const t = timeline(read());
        if (anchor && t.delta < 12000 && diff < 250) return;
        if (diff > 5000 && candidates.length < 2) { failed = true; return; }
        if (anchor && perf()-anchor.mark < 360000 && best.rtt > anchor.rtt*2 + 80) return;
        anchor = best;
        wallOffset = read() - Date.now();
        failed = false;
        retry = 25000;
      } finally {
        busy = false;
        const time = timeline(read()).delta;
        const refresh = time <= 90000 ? 25000 : time <= 660000 ? 60000 : 240000;
        next = round !== generation ? 0 : perf() + (failed ? retry : refresh) + Math.random()*2000;
        if (failed) retry = Math.min(120000, Math.round(retry*1.6));
      }
    }

    function check(force = false) {
      const now = Date.now(), p = perf();
      const slip = (now-wall) - (p-mark);
      // A monotonic browser clock may pause during sleep. Keep the previous
      // correction as a holdover until a new reference sample arrives.
      if (Math.abs(slip) > 1200 && (p-mark>3000 || force || document.hidden)) {
        generation++;
        anchor = null;
        failed = true;
        checkedAt = -Infinity;
        next = 0;
      }
      wall = now;
      mark = p;
      if (document.hidden) return;
      const delta = timeline(read()).delta;
      if (delta > 14500 && delta < 42000 && p-checkedAt>24000) force = true;
      if (delta <= 14500 && anchor && p-anchor.mark < 600000) return;
      sync(force);
    }
    return {read, check, status};
  }
  root.Countdown = {towerCue, timeline, createClock, midnight, yearOf};
})(globalThis);
