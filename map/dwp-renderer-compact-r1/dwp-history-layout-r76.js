export function mountLayout(root,signal,cleanup){
 const panel=root.querySelector('.case-panel'),header=root.querySelector('[data-dwp-map-header]');
 if(!panel||root.classList.contains('dwp-map-embed'))return;
 function fitSidebarToViewport(){
  if(!window.matchMedia('(min-width:701px)').matches){panel.style.removeProperty('height');return}
  const viewport=window.visualViewport;
  const height=viewport?viewport.height:window.innerHeight;
  const viewportTop=viewport?viewport.offsetTop:0;
  const top=panel.getBoundingClientRect().top;
  const available=height-Math.max(0,top-viewportTop)-12;
  const normal=Math.floor(Math.min(height*.85,Math.max(120,available)));
  if(!root.hasAttribute('data-history-sidebar')||panel.scrollTop>1){panel.style.height=normal+'px';return;}
  panel.style.height=normal+'px';
  if(panel.scrollHeight<=panel.clientHeight+2)return;
  // Let a real card cross the edge when the default cutoff lands near a gap.
  // Do not overlay a button, dim cards, or resize the list while scrolling it.
  const bottom=panel.getBoundingClientRect().bottom;
  for(const card of panel.querySelectorAll('#cases .case')){
   const box=card.getBoundingClientRect();
   if(box.bottom>bottom+24)break;
   if(Math.abs(box.bottom-bottom)>23||card.querySelector('.case-toggle[aria-expanded="true"]'))continue;
   const title=card.querySelector('h3')?.getBoundingClientRect();
   if(!title)break;
   const edge=Math.max(box.top+22,Math.min(title.bottom-3,box.bottom-21));
   const trim=Math.round(bottom-edge);
   if(trim>4&&trim<=72&&normal-trim>=210)panel.style.height=(normal-trim)+'px';
   break;
  }
 }
 let frame=0;
 function scheduleSidebarFit(){if(!frame)frame=requestAnimationFrame(()=>{frame=0;if(!signal.aborted)fitSidebarToViewport()})}
 for(const target of [window,window.visualViewport].filter(Boolean)){
  target.addEventListener('resize',scheduleSidebarFit,{passive:true,signal});
  target.addEventListener('scroll',scheduleSidebarFit,{passive:true,signal});
 }
 if(header&&typeof ResizeObserver!=='undefined'){
  const observer=new ResizeObserver(scheduleSidebarFit);observer.observe(header);cleanup.push(()=>observer.disconnect());
 }
 const cases=root.querySelector('#cases');
 if(cases){
  const observer=new MutationObserver(scheduleSidebarFit);
  observer.observe(cases,{childList:true,subtree:true,attributes:true,attributeFilter:['aria-expanded']});
  observer.observe(root,{attributes:true,attributeFilter:['data-history-sidebar']});
  cleanup.push(()=>observer.disconnect());
 }
 fitSidebarToViewport();
}
