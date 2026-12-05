/* B4 — interactive transparent dock lens */
(()=>{
  const dock=document.querySelector('.mobile-dock');
  if(!dock||dock.dataset.glassReady==='lens-v5')return;
  dock.dataset.glassReady='lens-v5';

  const buttons=[...dock.querySelectorAll('button')];
  buttons.forEach(button=>{
    if(button.dataset.lensReady)return;
    const parts=button.innerHTML.split(/<br\s*\/?\s*>/i);
    const icon=(parts[0]||'').replace(/<[^>]*>/g,'').trim();
    const label=(parts.slice(1).join(' ')||button.textContent.replace(icon,'')).replace(/<[^>]*>/g,'').trim();
    button.innerHTML='<span class="dock-icon">'+icon+'</span><span class="dock-label">'+label+'</span>';
    button.dataset.lensReady='1';
  });

  const lens=document.createElement('span');
  lens.className='mobile-dock-glass';
  lens.setAttribute('aria-hidden','true');
  dock.prepend(lens);

  let holdTimer=0,pointerId=null,active=false,startButton=null,currentButton=null;
  let suppressNativeClick=false;
  const allButtons=()=>[...dock.querySelectorAll('button')];

  function positionLens(clientX){
    const rect=dock.getBoundingClientRect();
    const diameter=innerWidth<=380?62:68;
    const px=Math.max(diameter/2+5,Math.min(rect.width-diameter/2-5,clientX-rect.left));
    dock.style.setProperty('--lens-x',px+'px');
  }
  function buttonAt(clientX){
    const list=allButtons();
    return list.find(button=>{
      const r=button.getBoundingClientRect();
      return clientX>=r.left&&clientX<=r.right&&r.top<dock.getBoundingClientRect().bottom&&r.bottom>dock.getBoundingClientRect().top;
    })||list.reduce((best,button)=>{
      const r=button.getBoundingClientRect(),distance=Math.abs(clientX-(r.left+r.width/2));
      return !best||distance<best.distance?{button,distance}:best;
    },null)?.button||null;
  }
  function highlight(clientX){
    const next=buttonAt(clientX);
    if(!next)return;
    currentButton=next;
    allButtons().forEach(button=>{
      const selected=button===next;
      button.classList.toggle('dock-glass-hover',selected);
      button.setAttribute('data-lens-active',selected?'true':'false');
    });
  }
  function reset(){
    clearTimeout(holdTimer);
    holdTimer=0;pointerId=null;active=false;startButton=null;currentButton=null;
    dock.classList.remove('dock-pressing');
    allButtons().forEach(button=>{
      button.classList.remove('dock-glass-hover');
      button.removeAttribute('data-lens-active');
    });
  }

  dock.addEventListener('pointerdown',event=>{
    const button=event.target.closest('button');
    if(!button||event.button!==0)return;
    clearTimeout(holdTimer);
    pointerId=event.pointerId;startButton=button;currentButton=button;
    const startX=event.clientX;
    holdTimer=setTimeout(()=>{
      if(pointerId!==event.pointerId)return;
      active=true;
      dock.classList.add('dock-pressing');
      positionLens(startX);
      highlight(startX);
    },260);
  });

  document.addEventListener('pointermove',event=>{
    if(pointerId!==event.pointerId||!active)return;
    positionLens(event.clientX);
    highlight(event.clientX);
  },{passive:true});

  document.addEventListener('pointerup',event=>{
    if(pointerId!==event.pointerId)return;
    if(!active){reset();return;}
    event.preventDefault();
    const target=buttonAt(event.clientX)||currentButton||startButton;
    reset();
    if(target){
      suppressNativeClick=true;
      target.click();
      setTimeout(()=>{suppressNativeClick=false},500);
    }
  },true);

  document.addEventListener('pointercancel',event=>{
    if(pointerId===event.pointerId)reset();
  },true);

  dock.addEventListener('click',event=>{
    if(suppressNativeClick&&event.detail>0){
      event.preventDefault();
      event.stopImmediatePropagation();
      suppressNativeClick=false;
    }
  },true);

  const stopNativeSelection=event=>{
    if(event.target.closest?.('.mobile-dock'))event.preventDefault();
  };
  dock.addEventListener('contextmenu',stopNativeSelection,true);
  dock.addEventListener('selectstart',stopNativeSelection,true);
  dock.addEventListener('dragstart',stopNativeSelection,true);
  window.addEventListener('blur',reset);
})();
