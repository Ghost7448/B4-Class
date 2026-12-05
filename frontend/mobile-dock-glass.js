/* B4 — long-press, finger-following glass lens */
(()=>{
  const dock=document.querySelector('.mobile-dock');
  if(!dock||dock.dataset.glassReady==='lens-v2')return;
  dock.dataset.glassReady='lens-v2';
  const lens=document.createElement('span');
  lens.className='mobile-dock-glass';
  lens.setAttribute('aria-hidden','true');
  dock.prepend(lens);

  const buttons=()=>Array.from(dock.querySelectorAll('button'));
  let timer=0,active=false,pointerId=null,startButton=null,currentButton=null;
  let suppressClick=false,lastX=0,lastY=0;

  const moveLens=(x,y)=>{
    const rect=dock.getBoundingClientRect();
    dock.style.setProperty('--lens-x',(x-rect.left)+'px');
    dock.style.setProperty('--lens-y',(y-rect.top)+'px');
  };
  const buttonAt=(x,y)=>{
    const node=document.elementFromPoint(x,y);
    return node?.closest?.('.mobile-dock button')||null;
  };
  const selectAt=(x,y)=>{
    const button=buttonAt(x,y);
    if(button){
      currentButton=button;
      buttons().forEach(item=>item.classList.toggle('dock-glass-hover',item===button));
    }
  };
  const clearState=()=>{
    clearTimeout(timer);timer=0;
    active=false;pointerId=null;startButton=null;currentButton=null;
    dock.classList.remove('dock-pressing');
    buttons().forEach(item=>item.classList.remove('dock-glass-hover'));
  };

  dock.addEventListener('pointerdown',event=>{
    const button=event.target.closest?.('button');
    if(!button||event.button!==0)return;
    clearTimeout(timer);
    pointerId=event.pointerId;
    startButton=button;
    currentButton=button;
    lastX=event.clientX;lastY=event.clientY;
    timer=setTimeout(()=>{
      if(pointerId!==event.pointerId)return;
      active=true;
      dock.classList.add('dock-pressing');
      moveLens(lastX,lastY);
      selectAt(lastX,lastY);
    },260);
  });

  document.addEventListener('pointermove',event=>{
    if(pointerId!==event.pointerId)return;
    lastX=event.clientX;lastY=event.clientY;
    if(!active)return;
    moveLens(lastX,lastY);
    selectAt(lastX,lastY);
  },{passive:true});

  document.addEventListener('pointerup',event=>{
    if(pointerId!==event.pointerId)return;
    if(!active){clearTimeout(timer);timer=0;pointerId=null;startButton=null;return;}
    event.preventDefault();
    const finalTarget=buttonAt(event.clientX,event.clientY)||currentButton||startButton;
    clearState();
    if(finalTarget){
      suppressClick=true;
      finalTarget.click();
      window.setTimeout(()=>{suppressClick=false;},500);
    }
  },true);

  document.addEventListener('pointercancel',event=>{
    if(pointerId===event.pointerId)clearState();
  },true);

  dock.addEventListener('click',event=>{
    if(suppressClick&&event.detail>0){
      event.preventDefault();
      event.stopImmediatePropagation();
      suppressClick=false;
    }
  },true);

  window.addEventListener('resize',()=>{
    if(active)moveLens(lastX,lastY);
  },{passive:true});
})();