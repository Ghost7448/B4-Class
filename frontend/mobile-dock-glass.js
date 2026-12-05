/* B4 mobile dock long-press glass follower */
(()=>{
  const dock=document.querySelector('.mobile-dock');
  if(!dock||dock.dataset.glassReady)return;
  dock.dataset.glassReady='1';
  const indicator=document.createElement('span');
  indicator.className='mobile-dock-glass';
  indicator.setAttribute('aria-hidden','true');
  dock.prepend(indicator);
  const buttons=()=>Array.from(dock.querySelectorAll('button'));
  let timer=0,active=false,pointerId=null,startButton=null,currentButton=null,suppressClick=false;
  const moveTo=(button,animate=true)=>{
    if(!button)return;
    const d=dock.getBoundingClientRect(),b=button.getBoundingClientRect();
    indicator.style.width=b.width+'px';
    dock.style.setProperty('--dock-x',(b.left-d.left-7)+'px');
    buttons().forEach(x=>x.classList.toggle('dock-glass-hover',x===button));
    currentButton=button;
  };
  const buttonAt=(x,y)=>{
    const el=document.elementFromPoint(x,y);
    return el?.closest?.('.mobile-dock button')||null;
  };
  const stop=()=>{
    clearTimeout(timer);timer=0;
    if(!active){pointerId=null;startButton=null;return;}
    active=false;pointerId=null;
    dock.classList.remove('dock-pressing');
    buttons().forEach(x=>x.classList.remove('dock-glass-hover'));
    indicator.style.opacity='0';
    const target=currentButton||startButton;
    if(target){
      suppressClick=true;
      target.click();
      setTimeout(()=>{suppressClick=false},450);
    }
    startButton=null;currentButton=null;
  };
  dock.addEventListener('pointerdown',e=>{
    const button=e.target.closest?.('button');
    if(!button||e.button!==0)return;
    clearTimeout(timer);pointerId=e.pointerId;startButton=button;currentButton=button;
    timer=setTimeout(()=>{
      if(pointerId!==e.pointerId)return;
      active=true;dock.classList.add('dock-pressing');moveTo(button);
    },230);
  });
  document.addEventListener('pointermove',e=>{
    if(pointerId!==e.pointerId||!active)return;
    const target=buttonAt(e.clientX,e.clientY);
    if(target)moveTo(target);
  },{passive:true});
  document.addEventListener('pointerup',e=>{
    if(pointerId!==e.pointerId)return;
    if(active){e.preventDefault();stop();}
    else{clearTimeout(timer);timer=0;pointerId=null;startButton=null;}
  },true);
  document.addEventListener('pointercancel',e=>{
    if(pointerId===e.pointerId){clearTimeout(timer);timer=0;active=false;pointerId=null;startButton=null;currentButton=null;dock.classList.remove('dock-pressing');buttons().forEach(x=>x.classList.remove('dock-glass-hover'));}
  },true);
  dock.addEventListener('click',e=>{
    if(suppressClick&&e.detail>0){e.preventDefault();e.stopImmediatePropagation();suppressClick=false;}
  },true);
  window.addEventListener('resize',()=>{if(active&&currentButton)moveTo(currentButton);},{passive:true});
})();
