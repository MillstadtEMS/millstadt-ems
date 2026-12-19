'use strict';
const confirmReset=document.getElementById('confirm');
document.getElementById('reset').onclick=()=>confirmReset.showModal();
document.getElementById('cancel').onclick=()=>confirmReset.close();
document.getElementById('erase').onclick=()=>{
  const message=document.getElementById('message');
  try {
    district39_localStorage.clear();
    district39_sessionStorage.clear();
    message.textContent='Saved game data cleared.';
  }catch{message.textContent='Device storage is unavailable.'}
  confirmReset.close();
};
window.district39Back=()=>{
  if(confirmReset.open) confirmReset.close();
  else location.replace('index.html');
  return true;
};
