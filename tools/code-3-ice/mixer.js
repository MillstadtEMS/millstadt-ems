// Native ranges work with touch, mouse and assistive technology. Cabinet
// navigation uses the same values and focus order as the keyboard.
export function mixer(sound,credits) {
  const panel=document.createElement('dialog');
  panel.id='mixer';
  panel.setAttribute('aria-labelledby','mixTitle');
  const labels={crowd:'Crowd',music:'Music',announcer:'AI commentary',effects:'Rink effects'};
  panel.innerHTML='<header><h2 id="mixTitle">Sound <em>mix</em></h2><button class="small" data-mute></button></header>'+
    Object.entries(labels).map(([key,name])=>
      '<label><span>'+name+'</span><input type="range" min="0" max="100" step="5" value="'+sound.levels[key]+'" data-track="'+key+'">'+
      '<output aria-hidden="true">'+sound.levels[key]+'%</output></label>').join('')+
    '<div class="mixActions"><button class="option" data-sample>Play sample</button>'+
    '<button class="option" data-done>Done</button></div><p class="credit"></p>';
  panel.querySelector('.credit').textContent=credits;
  document.body.append(panel);
  const mute=panel.querySelector('[data-mute]'),done=panel.querySelector('[data-done]');
  const sample=panel.querySelector('[data-sample]');
  const controls=[...panel.querySelectorAll('button,input')];
  function refresh(){
    sample.disabled=!sound.enabled;
    mute.textContent=sound.enabled?'Mute all':'Unmute';
    mute.setAttribute('aria-pressed',String(!sound.enabled));
  }
  function update(input){
    const value=Number(input.value);
    sound.volume(input.dataset.track,value);
    input.nextElementSibling.textContent=value+'%';
    input.setAttribute('aria-valuetext',value+'%');
  }
  panel.addEventListener('input',e=>update(e.target));
  mute.onclick=()=>{sound.mute();refresh()};
  sample.onclick=()=>sound.preview();
  panel.addEventListener('close',()=>sound.endPreview());
  done.onclick=()=>panel.close();
  refresh();
  const navigate=key=>{
    const rows=controls.filter(el=>!el.disabled);
    const selected=document.activeElement;
    const i=rows.indexOf(selected);
    if(key==='Escape')return panel.close();
    if(key==='Enter'){
      if(selected.tagName==='BUTTON')selected.click();
      else done.focus();
    }else if(selected.type==='range'&&(key==='ArrowLeft'||key==='ArrowRight')){
      if(key==='ArrowLeft')selected.stepDown();else selected.stepUp();
      update(selected);
    }else{
      const delta=key==='ArrowUp'||key==='ArrowLeft'?-1:1;
      rows[(i+delta+rows.length)%rows.length].focus();
    }
  };
  return {panel,navigate,open(){
    panel.showModal();panel.scrollTop=0;controls[1].focus({preventScroll:true});
  }};
}
