// Android WebView can postpone flushing Web Storage beyond a force-stop.
// Keep one transactional record for the installed game's mission list.
// Other origins (including hosted TV, widget and Apple) retain their own saves.
(() => {
  'use strict';
  if (location.origin !== 'https://appassets.androidplatform.net') return;
  // The initial town render can monopolize the WebView thread for several
  // seconds. Start the timeout only when the game has yielded that thread.
  let ready;
  function connect(){
    if (ready) return ready;
    // Share one in-flight open. A slow initial render can deliver the
    // timeout first, so never cache a failed open for the whole session.
    const attempt = new Promise(resolve => {
      let open, expired = false;
      try { open = indexedDB.open('district39.missions', 1); } catch { resolve(null); return; }
      function fail() { expired = true; clearTimeout(limit); resolve(null); }
      const limit = setTimeout(fail, 4000);
      open.onupgradeneeded = () => open.result.createObjectStore('progress');
      open.onerror = open.onblocked = fail;
      open.onsuccess = () => {
        clearTimeout(limit);
        const db = open.result;
        if (expired) { db.close(); return; }
        db.onclose = forget;
        db.onversionchange = () => { forget(); db.close(); };
        resolve(db);
      };
    });
    function forget() { if (ready === attempt) ready = null; }
    ready = attempt;
    attempt.then(db => { if (!db) forget(); });
    return attempt;
  }
  // Read and seed in a single transaction. An empty array is a saved reset,
  // so a delayed district39_localStorage flush cannot bring erased answers back.
  async function transaction(change,slot='solved') {
    if (!ready) await new Promise(resolve => setTimeout(resolve,0));
    const db = await connect();
    if (!db) return null;
    return new Promise(resolve => {
      let tx;
      try {
        try { tx = db.transaction('progress', 'readwrite', {durability:'strict'}); }
        catch { tx = db.transaction('progress', 'readwrite'); }
        const store = tx.objectStore('progress');
        const read = store.get(slot);
        let result;
        read.onsuccess = () => {
          const previous = slot === 'shifts' || Array.isArray(read.result) ? read.result : undefined;
          result = change(previous);
          if (result !== undefined && result !== previous) store.put(result, slot);
        };
        const timer = setTimeout(() => {
          try { tx.abort(); } catch { /* already complete */ }
          resolve(null);
        }, 4000);
        tx.oncomplete = () => { clearTimeout(timer); resolve(result); };
        tx.onabort = () => { clearTimeout(timer); resolve(null); };
      } catch { resolve(null); }
    });
  }
  // These records have distinct reset scopes. Clearing Home answers must
  // never erase a shift. The native privacy screen clears both.
  window.district39Shifts = {
    update: change => transaction(change,'shifts'),
    clear: () => transaction(() => ({ranks:{},last:null}),'shifts')
  };
  window.district39Missions = {
    load: legacy => transaction(saved => saved ?? legacy),
    solve: (key, current) => transaction(saved => [...new Set([...(saved ?? current), key])]),
    clear: () => transaction(() => [])
  };
})();
