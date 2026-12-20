'use strict';
const confirmReset=document.getElementById('confirm');
document.getElementById('reset').onclick=()=>confirmReset.showModal();
document.getElementById('cancel').onclick=()=>{if(!erasing)confirmReset.close()};
function clearGameData(store,keepProgress=false) {
  // The hosted television adapter owns every key in its private prefix.
  if (typeof store.clearOwned === 'function') return store.clearOwned(keepProgress?['district39.missions.v1','district39.calls.v1']:[]);
  const keys = [
    ...(keepProgress?[]:['district39.missions.v1','district39.calls.v1']), 'district39.music', 'district39.landing', 'district39.alternate',
    'district39.garage.v1',
    'district39.actor.v1', 'district39.chores.v1', 'district39.choreCamera.v1',
    'street-shift.ems-charger.v1', 'street-shift.drive.v1', 'street-shift.graphics.v1',
    'street-shift.district-damage.v1', 'street-shift-ten-training-v1', 'street-shift.3d-start.v1',
    'mems.in-the-clear.v1', 'mems.redline.save.1', 'mems.siren-run.v1',
    'millstadt.kart.v1', 'millstadt.medics-vs-nurses.v1', 'mems.arcade.muted',
    'mems.arcade.scene-safe', 'mems.arcade.scene-safe-practice',
    'mems.arcade.stand-clear', 'mems.arcade.stand-clear-practice',
    'epi.practice', 'epi.motion', 'epi.relaxed', 'epi.silent', 'epi.best', 'epi.easyBest',
    'public:medic-munch:v1:shift', 'public:medic-munch:v1:finished'
  ];
  // Removing an entry can reorder every other key, even in reverse order.
  // Take the full snapshot before the first deletion.
  // These are keyed by the protocol document revision or by the arcade player.
  for (let i = store.length - 1; i >= 0; --i) {
    const key = store.key(i);
    if (/^street-(bookmarks|checked|cards)-[a-f0-9]{40}$/.test(key) ||
        key?.startsWith('public:medic-munch:v1:records:')) keys.push(key);
  }
  for (const key of keys) store.removeItem(key);
}

let erasing=false;
confirmReset.addEventListener('cancel',event=>{if(erasing)event.preventDefault()});
document.getElementById('erase').onclick=async()=>{
  if(erasing)return;
  erasing=true;
  const message=document.getElementById('message');
  try {
    const missionsKey='district39.missions.v1',shiftsKey='district39.calls.v1';
    const resetRecord=async (checkpoint,key)=>{
      const confirmed=checkpoint?!!await checkpoint.clear():true;
      await withSaveLock(window,key,()=>district39_localStorage.removeItem(key));
      return confirmed;
    };
    const [missions,shifts]=await Promise.all([
      resetRecord(window.district39Missions,missionsKey),
      resetRecord(window.district39Shifts,shiftsKey)
    ]);
    const confirmed=missions&&shifts;
    clearGameData(district39_localStorage,true);
    clearGameData(district39_sessionStorage);
    message.textContent=confirmed?'Saved game data cleared.':'Could not confirm the mission reset. Try again.';
  }catch{message.textContent='Device storage is unavailable.'}
  erasing=false;
  confirmReset.close();
};
window.district39Back=()=>{
  if(erasing)return true;
  if(confirmReset.open) confirmReset.close();
  else location.replace('index.html');
  return true;
};

function withSaveLock(host, key, change) {
  let ran = false;
  const once = () => {
    if (ran) return;
    ran = true;
    return change();
  };
  // On an older WebView or an HTTP preview without Web Locks, a readwrite
  // transaction on one shared object store also serializes tabs. The store
  // is just a mutex. An erased answer is never copied back from it.
  function fallback() {
    let open;
    try {
      if (!host?.indexedDB) return once();
      open = host.indexedDB.open('district39.save-queue', 1);
    } catch (error) {
      if (ran) throw error;
      return once();
    }
    return new Promise((resolve, reject) => {
      const apply = () => {
        try { resolve(once()); } catch (error) { reject(error); }
      };
      open.onupgradeneeded = () => open.result.createObjectStore('locks');
      open.onerror = open.onblocked = apply;
      open.onsuccess = () => {
        const db = open.result;
        try {
          if (ran) return;
          const tx = db.transaction('locks','readwrite');
          tx.onabort = apply;
          tx.objectStore('locks').get(key).onsuccess = apply;
        } catch { apply(); }
        finally { db.close(); }
      };
    });
  }
  try {
    const locks = host?.navigator?.locks;
    if (typeof locks?.request === 'function') {
      return locks.request(key, once).catch(error => {
        if (ran) throw error;
        return fallback();
      });
    }
  } catch (error) {
    if (ran) throw error;
  }
  return fallback();
}
