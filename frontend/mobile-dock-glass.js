/* B4 — persistent interactive dock lens */
(()=>{
  const dock=document.querySelector('.mobile-dock');
  if(!dock||dock.dataset.glassReady==='lens-v8')return;
  dock.dataset.glassReady='lens-v8';
  const icons={
    Home:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/></svg>',
    Tasks:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12 4 4L19 6"/><path d="M20 12v7H4V5h11"/></svg>',
    Chat:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 11.5a7.5 7.5 0 0 1-8 7.5 8.8 8.8 0 0 1-4-.9L4 20l1.2-3.5A7 7 0 0 1 4 12c0-4.1 3.6-7.5 8-7.5s8 3.1 8 7z"/></svg>',
    Alerts:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"/></svg>',
    More:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/></svg>'
  };
  const buttons=[...dock.querySelectorAll('button')];
  buttons.forEach(button=>{
    if(button.dataset.lensReady)return;
    const parts=button.innerHTML.split(/<br\s*\/?\s*>/i);
    const label=(parts.slice(1).join(' ')||button.textContent).replace(/<[^>]*>/g,'').trim();
    const key=Object.keys(icons).find(k=>k.toLowerCase()===label.toLowerCase())||label;
    button.innerHTML='<span class="dock-icon">'+(icons[key]||icons.More)+'</span><span class="dock-label">'+label+'</span>';
    button.dataset.lensReady='1';
  });
  const lens=document.createElement('span');
  lens.className='mobile-dock-glass';lens.setAttribute('aria-hidden','true');dock.prepend(lens);
  let holdTimer=0,pointerId=null,active=false,startButton=null,currentButton=null;
  let suppressNativeClick=false;
  const allButtons=()=>[...dock.querySelectorAll('button')];
  function positionLens(clientX){
    const rect=dock.getBoundingClientRect(),diameter=innerWidth<=380?62:68;
    const center=Math.max(diameter/2+5,Math.min(rect.width-diameter/2-5,clientX-rect.left));
    dock.style.setProperty('--lens-x',(center-diameter/2)+'px');
  }
  function buttonAt(x){
    const list=allButtons();
    return list.find(b=>{const r=b.getBoundingClientRect();return x>=r.left&&x<=r.right})||
      list.reduce((best,b)=>{const r=b.getBoundingClientRect(),d=Math.abs(x-(r.left+r.width/2));return !best||d<best.d?{b,d}:best},null)?.b||null;
  }
  function selectButton(button,showLens=true){
    if(!button)return;
    currentButton=button;
    allButtons().forEach(b=>{
      const on=b===button;b.classList.toggle('dock-current',on);
      b.classList.toggle('dock-glass-hover',on);
      if(on)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');
    });
    const r=button.getBoundingClientRect();
    positionLens(r.left+r.width/2);
    dock.classList.toggle('dock-lens-active',!!showLens);
  }
  function reset(keepSelection=false){
    clearTimeout(holdTimer);holdTimer=0;pointerId=null;active=false;startButton=null;
    dock.classList.remove('dock-pressing');
    if(!keepSelection){
      allButtons().forEach(b=>b.classList.remove('dock-glass-hover'));
    }
  }
  dock.addEventListener('pointerdown',e=>{
    const button=e.target.closest('button');if(!button||e.button!==0)return;
    clearTimeout(holdTimer);pointerId=e.pointerId;startButton=button;currentButton=button;
    const x=e.clientX;
    holdTimer=setTimeout(()=>{
      if(pointerId!==e.pointerId)return;
      active=true;dock.classList.add('dock-pressing');selectButton(button,true);positionLens(x);
    },260);
  });
  document.addEventListener('pointermove',e=>{
    if(pointerId!==e.pointerId||!active)return;
    positionLens(e.clientX);selectButton(buttonAt(e.clientX),true);
  },{passive:true});
  document.addEventListener('pointerup',e=>{
    if(pointerId!==e.pointerId)return;
    if(!active){reset(true);return;}
    e.preventDefault();
    const target=buttonAt(e.clientX)||currentButton||startButton;
    reset(true);
    if(target){
      selectButton(target,true);suppressNativeClick=true;target.click();
      setTimeout(()=>{suppressNativeClick=false},500);
    }
  },true);
  document.addEventListener('pointercancel',e=>{if(pointerId===e.pointerId)reset(true)},true);
  dock.addEventListener('click',e=>{
    const button=e.target.closest('button');
    if(suppressNativeClick&&e.detail>0){e.preventDefault();e.stopImmediatePropagation();suppressNativeClick=false;return;}
    if(button)selectButton(button,true);
  },true);
  const stop=e=>{if(e.target.closest?.('.mobile-dock'))e.preventDefault()};
  dock.addEventListener('contextmenu',stop,true);dock.addEventListener('selectstart',stop,true);dock.addEventListener('dragstart',stop,true);
  window.addEventListener('blur',()=>reset(true));
  // Keep the lens selection when SPA content changes; navigation clicks update it above.
  const initial=buttons[0];if(initial)selectButton(initial,true);
})();