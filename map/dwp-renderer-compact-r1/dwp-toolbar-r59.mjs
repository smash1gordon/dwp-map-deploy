const root=document.querySelector('[data-dwp-map]');
if(root){
 const menus=[...root.querySelectorAll('#power-menu,#comparison-menu')];
 const compact=matchMedia('(max-width:850px)');
 let frame=0;
 function fit(){
  frame=0;
  for(const menu of menus){
   const popup=menu.querySelector('.map-power-popover');
   if(!popup)continue;
   popup.style.removeProperty('translate');
   popup.style.removeProperty('max-width');
   if(!menu.open||compact.matches)continue; // Narrow layout already centers its panel.
   const rootBox=root.getBoundingClientRect(),viewport=window.visualViewport;
   const usableLeft=Math.max(rootBox.left,viewport?.offsetLeft??0)+8;
   const usableRight=Math.min(rootBox.right,(viewport?.offsetLeft??0)+(viewport?.width??document.documentElement.clientWidth),document.documentElement.clientWidth)-8;
   if(usableRight<=usableLeft)continue;
   popup.style.maxWidth=(usableRight-usableLeft)+'px';
   const box=popup.getBoundingClientRect();
   const corrected=Math.max(usableLeft,Math.min(box.left,usableRight-box.width));
   popup.style.translate=(corrected-box.left)+'px 0';
  }
 }
 function schedule(){if(!frame)frame=requestAnimationFrame(fit);}
 for(const menu of menus)menu.addEventListener('toggle',schedule);
 window.addEventListener('resize',schedule,{passive:true});
 window.visualViewport?.addEventListener('resize',schedule,{passive:true});
 new ResizeObserver(schedule).observe(root);
}

if(root){
 const when=root.querySelector('#event-time');
 const cases=root.querySelector('#cases');
 const sourceCount=root.querySelector('#result-count');
 if(when&&cases&&sourceCount){
  const note=document.createElement('p');
  note.className='map-list-order';
  note.hidden=true;
  const actions=document.createElement('div');
  actions.className='map-list-actions';
  actions.hidden=true;
  actions.append(note);
  const panel=sourceCount.closest('.case-panel');
  function update(){
   const pills=root.querySelector('.count-pills');
   if(!pills)return;
   if(!actions.isConnected)sourceCount.before(actions);
   const share=actions.querySelector('.share-view')||panel.querySelector(':scope > .share-view');
   if(share&&share.parentElement!==actions)actions.append(share);
   const group=when.value==='ongoing'||(cases.querySelector('[data-comparison]')&&cases.querySelector('section.case:not([data-comparison])'));
   const label=cases.dataset.currentFirst==='true'?(when.value==='past'?'Underway first':'Current and upcoming first'):when.value==='upcoming'?'Soonest first':group?'Newest first within each group':'Newest first';
   if(note.textContent!==label)note.textContent=label;
   const hideOrder=cases.querySelectorAll('section.case').length<2;
   if(note.hidden!==hideOrder)note.hidden=hideOrder;
   const hideActions=note.hidden&&(!share||share.hidden);
   if(actions.hidden!==hideActions)actions.hidden=hideActions;
  }
  new MutationObserver(update).observe(cases,{childList:true});
  new MutationObserver(update).observe(panel,{childList:true});
  new MutationObserver(update).observe(actions,{subtree:true,attributes:true,attributeFilter:['hidden']});
  new MutationObserver(update).observe(sourceCount,{childList:true,subtree:true,characterData:true});
  when.addEventListener('change',update);
  update();
 }
}
