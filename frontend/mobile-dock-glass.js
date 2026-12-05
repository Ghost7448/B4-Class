/* B4 — stable long-press liquid glass lens */
(()=>{
  const dock=document.querySelector('.mobile-dock');
  if(!dock||dock.dataset.glassReady==='capsule-v3')return;
  dock.dataset.glassReady='capsule-v4';
  const lens=document.createElement('span');
  lens.className='mobile-dock-glass';lens.setAttribute('aria-hidden','true');dock.prepend(lens);
  const buttons=()=>[...dock.querySelectorAll('button')];
  let timer=0,pointerId=null,active=false,start=null,current=null,x=0;
  let suppressNativeClick=false;
  const setX=clientX=>{
    const rect=dock.getBoundingClientRect();
    const diameter=innerWidth<=380?62:68;
    const half=diameter/2;
    const px=Math.max(half+5,Math.min(rect.width-half-5,clientX-rect.left));
    dock.style.setProperty('--lens-x',px+'px');
  };
  const getButton=clientX=>{
    const rect=dock.getBoundingClientRect();
    const px=clientX-rect.left;
    const list=buttons();
    return list.find(b=>{const r=b.getBoundingClientRect();return clientX>=r.left&&clientX<=r.right&&r.top<rect.bottom&&r.bottom>rect.top})||
      list.reduce((best,b)=>{const r=b.getBoundingClientRect(),d=Math.abs(clientX-(r.left+r.width/2));return !best||d<best.d?{b,d}:best},null)?.b||null;
  };
  const highlight=clientX=>{
    const b=getButton(clientX);if(!b)return;
    current=b;buttons().forEach(item=>item.classList.toggle('dock-glass-hover',item===b));
  };
  const reset=()=>{
    clearTimeout(timer);timer=0;pointerId=null;active=false;start=null;current=null;
    dock.classList.remove('dock-pressing');
    buttons().forEach(b=>b.classList.remove('dock-glass-hover'));
  };
  dock.addEventListener('pointerdown',e=>{
    const b=e.target.closest?.('button');if(!b||e.button!==0)return;
    clearTimeout(timer);pointerId=e.pointerId;start=b;current=b;x=e.clientX;
    timer=setTimeout(()=>{
      if(pointerId!==e.pointerId)return;
      active=true;dock.classList.add('dock-pressing');setX(x);highlight(x);
    },280);
  });
  document.addEventListener('pointermove',e=>{
    if(pointerId!==e.pointerId)return;
    x=e.clientX;if(!active)return;
    setX(x);highlight(x);
  },{passive:true});
  document.addEventListener('pointerup',e=>{
    if(pointerId!==e.pointerId)return;
    if(!active){reset();return;}
    e.preventDefault();
    const target=getButton(e.clientX)||current||start;
    reset();
    if(target){
      suppressNativeClick=true;
      target.click();
      setTimeout(()=>{suppressNativeClick=false},450);
    }
  },true);
  document.addEventListener('pointercancel',e=>{if(pointerId===e.pointerId)reset()},true);
  dock.addEventListener('click',e=>{
    if(suppressNativeClick&&e.detail>0){e.preventDefault();e.stopImmediatePropagation();suppressNativeClick=false}
  },true);
  window.addEventListener('blur',reset);
})();
  // Prevent native text selection, copy handles and long-press context menus.
  const stopNativeSelection=e=>{if(e.target.closest?.('.mobile-dock'))e.preventDefault()};
  dock.addEventListener('contextmenu',stopNativeSelection,true);
  dock.addEventListener('selectstart',stopNativeSelection,true);
  dock.addEventListener('dragstart',stopNativeSelection,true);
