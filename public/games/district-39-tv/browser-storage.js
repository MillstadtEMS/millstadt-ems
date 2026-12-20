// The hosted TV edition shares the website origin. Give only this game and
// its arcade frames a dedicated key space. Never invoke Storage.clear().
(() => {
  'use strict';
  const prefix='millstadt.district39.tv.v1:';
  for(const name of ['localStorage','sessionStorage']){
    const storage=()=>window[name];
    const keys=()=>{
      const s=storage(),keys=[];
      for(let i=0;i<s.length;++i){
        const k=s.key(i);
        if(k?.startsWith(prefix))keys.push(k.slice(prefix.length));
      }
      return keys;
    };
    const scoped=Object.freeze({
      get length(){return keys().length},
      key(i){return keys()[i]??null},
      getItem(k){return storage().getItem(prefix+k)},
      setItem(k,v){storage().setItem(prefix+k,v)},
      removeItem(k){storage().removeItem(prefix+k)},
      clearOwned(except=[]){for(const k of keys())if(!except.includes(k))storage().removeItem(prefix+k)},
      clear(){this.clearOwned()}
    });
    Object.defineProperty(window,'district39_'+name,{value:scoped});
  }
})();
