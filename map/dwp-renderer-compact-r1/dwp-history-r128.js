// Optional DWP preview. No synthetic pins, state persistence, or changes to the normal hit targets.
export function installHistory({root, stage, map, events, features, rows, pointKeys, remit, eligible, plannedKind, whenMode, redraw, mapsSelection, signal, index, countries, matchQuery, reset, isNarrowed, restoreYearList}){
 const by=(s)=>root.querySelector(s), trigger=by('#map-history-open'), controls=by('#map-history-controls');
 const replay=by('#map-intro-replay'), range=by('#map-history-year'), shown=by('#map-history-shown'), only=by('#map-history-only'), through=by('#map-history-through'), close=by('#map-history-close');
 const yearBadge=by('#map-history-year-badge'), throughCaption=by('#map-history-through-caption'), onlyCaption=by('#map-history-only-caption');
 const returnButton=by('#map-history-return'), heading=by('#case-heading');
 const previousYear=by('#map-history-previous'), nextYear=by('#map-history-next');
 function syncYearSteps(){
  previousYear?.setAttribute('aria-disabled',String(+range.value<=+range.min));
  nextYear?.setAttribute('aria-disabled',String(+range.value>=+range.max));
 }
 function stepYear(delta){
  if(mode!=='history')return;
  const before=range.value;
  if(delta<0)range.stepDown();else range.stepUp();
  if(range.value!==before)range.dispatchEvent(new Event('input',{bubbles:true}));
 }
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 let baseAt=new Map(), replayBaseAt=new Map(), introElapsed=-1, replaying=false, replayMarks=null;
 let startupCancelled=false, mode='', raf=0, idle=0, year, first, last, selectedYears, timeline, animSource, layer, animStyles, shownYear;
 const reveal=1500, hold=105, tail=650;
 // Replay runs 2.6x slower than the opening. replayYear is one calendar year (200 ms on screen), busy or quiet.
 const replayYear=200/2.6;
 let introLimit=0;
 let replayBadgeActive=false, replayBadgeHold=0, replayBadgeFade=null;
 const listen=(target,type,fn,opts={})=>target.addEventListener(type,fn,{...opts,signal});
 const recordYear=row=>{
  const inauguration=index.standingStarts?.[row.id]?.year;
  if(Number.isInteger(inauguration))return inauguration;
  const text=String(row.date_start||row.source_start_date||row.year||'');
  const n=Number(text.match(/^\d{4}(?=\b)/)?.[0]);
  return n>1800?n:null;
 };
 function build(){
  if(timeline)return timeline.length>0;
  const lookup=new Map(features.filter(f=>f.getGeometry()&&!f.get('comparison')&&!f.get('proposedOnly')).map(f=>[f.get('key'),f]));
  selectedYears=new Map();
  const markRows=new Map(), heldYears=[];
  for(const row of rows){
   const planned=plannedKind(row);
   if(planned){
    // A proposal appears by its recorded proposal/listing year, never as a historical flash.
    const y=recordYear(row);
    if(y){
     const end=planned==='scheduled'?Number(String(row.date_end||'').match(/^\d{4}(?=\b)/)?.[0]):null;
     selectedYears.set(row.id,end>y?[y,end]:[y]);
    }
    continue;
   }
   if(!eligible(row)||index.excluded.includes(row.id))continue;
   const y=recordYear(row);if(!y||y>new Date().getFullYear())continue;
   const dates=new Set([y]);
   const end=String(row.date_end||'').match(/^\d{4}(?=\b)/)?.[0];
   if(/^(completed|held)\b/i.test(row.status||'')&&end&&+end>=y&&+end<=new Date().getFullYear())dates.add(+end);
   // NREL Table/notes and Irish assembly records document these years separately.
   for(const confirmed of index.documentedYears[row.id]||[])dates.add(confirmed);
   selectedYears.set(row.id,[...dates].sort((a,b)=>a-b));
   heldYears.push(...dates);
   const contextKey=index.areas[row.id],keys=new Map();
   for(const k of pointKeys.get(row.id)||[])if(lookup.get(k)?.get('kind')==='point')keys.set(k,'point');
   const geo=remit(row);
   if(geo)keys.set(geo,'region');
   else if(row.level!=='national'&&lookup.get(row.map_key)?.get('kind')==='region')keys.set(row.map_key,'region');
   if(contextKey&&lookup.has(contextKey))keys.set(contextKey,'context');
   else if(row.level==='national'&&(!keys.size||row.map_key?.startsWith('country:')||row.map_key==='uk:GBR'||keys.has(row.map_key))){
    for(const c of countries(row))if(lookup.has('country:'+c))keys.set('country:'+c,'country');
   }
   for(const [key,kind] of keys){
    const orig=lookup.get(key);if(!orig)continue;
    const mk=kind+':'+key;
    if(!markRows.has(mk)){
     const f=new ol.Feature({geometry:orig.getGeometry(),kind,key});
     markRows.set(mk,{feature:f,kind,rows:[],first:y});
    }
    const m=markRows.get(mk);m.first=Math.min(m.first,y);m.rows.push(row);
   }
  }
  const years=[...selectedYears.values()].flat();
  if(!years.length){timeline=[];return false;}
  first=Math.min(...years);last=Math.max(...years);
  range.min=first;range.max=last;
  timeline=[...markRows.values()].sort((a,b)=>a.first-b.first);
  const yearCounts=new Map(), indexByYear=new Map();
  for(const m of timeline)yearCounts.set(m.first,(yearCounts.get(m.first)||0)+1);
  const slot=reveal/Math.max(1,Math.max(...heldYears)-first+1);
  for(const m of timeline){
   const offset=indexByYear.get(m.first)||0;
   indexByYear.set(m.first,offset+1);
   m.at=(m.first-first)*slot+.8*slot*offset/yearCounts.get(m.first);
   const key=m.feature.get('key');
   baseAt.set(key,Math.min(baseAt.get(key)??Infinity,m.at));
   m.replayAt=(m.first-first+.8*offset/yearCounts.get(m.first))*replayYear;
   replayBaseAt.set(key,Math.min(replayBaseAt.get(key)??Infinity,m.replayAt));
  }
  const lastAt=timeline.at(-1)?.at||1;
  for(const m of timeline)m.at=m.at*reveal/lastAt;
  for(const [k,t] of baseAt)baseAt.set(k,t*reveal/lastAt);
  animSource=new ol.source.Vector({wrapX:true});animStyles=new Map();
  layer=new ol.layer.Vector({source:animSource,zIndex:11,style:f=>{
   const kind=f.get('kind'),p=f.get('pulse')||0,l=f.get('light')??24,key=kind+':'+p+':'+l;
   if(animStyles.has(key))return animStyles.get(key);
   const bright=p/5, alpha=l/24, st=(color,width)=>new ol.style.Stroke({color,width}), fi=color=>new ol.style.Fill({color});
   const options=kind==='point'?{image:new ol.style.Circle({radius:3+4.2*bright,fill:fi([17,103,77,.92*alpha]),stroke:st([191,255,240,alpha],1+1.3*bright)}),zIndex:3}:
    kind==='country'?{fill:fi([50,164,111,.61*alpha]),stroke:st([27,97,66,.70*alpha],.8),zIndex:0}:
    kind==='context'?{stroke:st([170,117,10,alpha],1.15+bright*1.25),zIndex:2}:
    {fill:fi([247,192,45,.27*alpha]),stroke:st([170,117,10,alpha],1.15+bright*1.25),zIndex:1};
   const s=new ol.style.Style(options);animStyles.set(key,s);return s;
  }});
  layer.set('dwpTimeline',true);map.addLayer(layer);layer.setVisible(false);
  return true;
 }
 function included(row, n=year){
  const ys=selectedYears?.get(row.id);
  return !!ys&&(only.checked?ys.includes(n):ys[0]<=n);
 }
 const listTitle=()=>{
  if(mode!=='history'||!Number.isFinite(year))return null;
  const noun=whenMode()==='proposed'?'Proposals':'Events';
  return only.checked?year+' '+noun:noun+' through '+year;
 };
 function syncHeading(){
  const label=listTitle();
  if(label&&heading.textContent!==label)heading.textContent=label;
 }
 const titleObserver=new MutationObserver(syncHeading);
 titleObserver.observe(heading,{childList:true,characterData:true,subtree:true});
 signal.addEventListener('abort',()=>titleObserver.disconnect());
 function syncReturn(){
  const show=mode==='history'&&isNarrowed();
  returnButton.hidden=!show;
  if(show){
   const label=only.checked?'Back to all '+year+' events':'Back to all events through '+year;
   if(returnButton.textContent!==label)returnButton.textContent=label;
  }
 }
 function fitList(){
  mapsSelection(row=>included(row));
  redraw();
 }
 function syncMarks(current){
  const next=new Set(current);
  for(const f of animSource.getFeatures())if(!next.has(f))animSource.removeFeature(f);
  const add=current.filter(f=>!animSource.hasFeature(f));if(add.length)animSource.addFeatures(add);
 }
 function paint(n){
  if(n===shownYear)return;shownYear=n;
  const marks=timeline.filter(m=>m.kind==='context'&&m.rows.some(row=>included(row,n)&&matchQuery(row))).map(m=>m.feature);
  for(const f of marks){f.set('pulse',0,true);f.set('light',24,true);}
  syncMarks(marks);
  layer.changed();
 }
 function paintIntro(elapsed){
  const current=[];
  for(const m of (replayMarks||timeline)){
   const age=elapsed-(replaying?m.replayAt:m.at);
   if(age<0)break;
   if(age>=hold+tail)continue;
   // Each flash has its own hold and fade, both relative to its reveal.
   const u=Math.min(1,Math.max(0,(age-hold)/tail));
   const light=24-Math.round(24*u*u*(3-2*u));
   if(!light)continue;
   const f=m.feature;
   f.set('pulse',Math.round(5*Math.max(0,1-age/290)),true);
   f.set('light',light,true);current.push(f);
  }
  syncMarks(current);layer.changed();
 }
 function setYear(n){
  year=n;range.value=String(n);shown.value=String(n);shown.textContent=String(n);shownYear=null;
  syncYearSteps();
  yearBadge.textContent=String(n);
  throughCaption.textContent='Through '+n;
  onlyCaption.textContent=n+' only';
  fitList();paint(n);
 }
 function stopIntroFrame(){if(raf)cancelAnimationFrame(raf);raf=0;}
 function clearReplayBadge(){
  if(!replayBadgeActive)return;
  replayBadgeActive=false;clearTimeout(replayBadgeHold);replayBadgeHold=0;
  replayBadgeFade?.cancel();replayBadgeFade=null;
  yearBadge.hidden=true;
 }
 function showReplayYear(n){
  if(!replayBadgeActive)replayBadgeActive=true;
  if(yearBadge.textContent!==String(n))yearBadge.textContent=String(n);
  yearBadge.hidden=false;
 }
 function finishReplayBadge(){
  if(!replayBadgeActive)return;
  replayBadgeHold=setTimeout(()=>{
   replayBadgeHold=0;
   if(motion.matches||typeof yearBadge.animate!=='function'){clearReplayBadge();return;}
   const fade=yearBadge.animate([{opacity:1},{opacity:0}],{duration:360,easing:'ease-out',fill:'forwards'});
   replayBadgeFade=fade;
   fade.onfinish=()=>{if(replayBadgeFade===fade)clearReplayBadge();};
  },500);
 }
 function endIntro(completed=false){
  if(mode!=='intro')return;
  stopIntroFrame();clearTimeout(introLimit);introLimit=0;mode='';replay.hidden=false;replayMarks=null;
  if(completed&&replaying)finishReplayBadge();else clearReplayBadge();
  replaying=false;
  events.changed();layer.setVisible(false);animSource.clear();shownYear=null;
 }
 function endManual(refocus=false){
  if(mode!=='history')return;mode='';layer.setVisible(false);animSource.clear();shownYear=null;
  root.removeAttribute('data-history-sidebar');syncReturn();yearBadge.hidden=true;controls.hidden=true;trigger.hidden=false;replay.hidden=motion.matches;trigger.setAttribute('aria-expanded','false');redraw();
  if(refocus)trigger.focus({preventScroll:true});
 }
 function startIntro(explicit=false){
  if((startupCancelled&&!explicit)||mode||motion.matches||document.hidden||!build())return;
  replaying=explicit;replayMarks=explicit?timeline.filter(m=>m.rows.some(matchQuery)):null;
  if(explicit&&!replayMarks.length){replayMarks=null;return;}
  clearReplayBadge();
  // A search-filtered replay starts its clock at the first matching year.
  const from=explicit?(replayMarks[0].first-first)*replayYear:0;
  const lastFlash=explicit?replayMarks.at(-1).replayAt:timeline.at(-1)?.at??reveal;
  if(explicit)showReplayYear(replayMarks[0].first);
  mode='intro';let start;shownYear=null;introElapsed=from-1;events.changed();layer.setVisible(true);
  function tick(t){
   if(mode!=='intro')return;
   if(start===undefined)start=t;
   const e=from+(t-start)*(explicit ? 1 / 2.6 : 1);
   if(e>=lastFlash+hold+tail){
    if(explicit)showReplayYear(replayMarks.at(-1).first);
    endIntro(true);return;
   }
   if(explicit){
    showReplayYear(Math.min(replayMarks.at(-1).first,first+Math.floor(e/replayYear+1e-6)));
   }
   const previous=introElapsed;introElapsed=e;
   if(previous<(explicit?lastFlash:reveal))events.changed();
   paintIntro(e);
   raf=requestAnimationFrame(tick);
  }
  raf=requestAnimationFrame(tick);
  // Any click, scroll, touch or key ends the intro. If frames stall, this shows the finished map anyway.
  introLimit=setTimeout(()=>endIntro(true),(lastFlash-from+hold+tail)*(explicit?2.6:1)+1000);
  if(explicit){
   const off=stage.getBoundingClientRect();
   if(off.top<0||off.bottom>window.innerHeight)stage.scrollIntoView({block:'start',behavior:'instant'});
  }
 }
 function restore(state){
  if(!state){endManual();return;}
  if(!build()||!Number.isInteger(state.year)||state.year<first||state.year>last){endManual();return;}
  endIntro();clearReplayBadge();mode='history';trigger.hidden=true;replay.hidden=true;trigger.setAttribute('aria-expanded','true');
  root.setAttribute('data-history-sidebar','');controls.hidden=false;layer.setVisible(true);
  (state.only?only:through).checked=true;
  setYear(state.year);yearBadge.hidden=false;
 }
 function startManual(){
  if(!build())return;endIntro();clearReplayBadge();mode='history';trigger.hidden=true;replay.hidden=true;trigger.setAttribute('aria-expanded','true');
  root.setAttribute('data-history-sidebar','');controls.hidden=false;layer.setVisible(true);through.checked=true;
  setYear(first);yearBadge.hidden=false;range.focus({preventScroll:true});
 }
 trigger.hidden=false;replay.hidden=motion.matches;
 listen(replay,'click',()=>{if(mode==='intro')endIntro();startIntro(true);});
 listen(trigger,'click',startManual);
 listen(close,'click',()=>endManual(true));
 listen(returnButton,'click',()=>{
  restoreYearList();
  heading.focus({preventScroll:true});
 });
 if(previousYear)listen(previousYear,'click',()=>stepYear(-1));
 if(nextYear)listen(nextYear,'click',()=>stepYear(1));
 listen(range,'input',()=>setYear(+range.value));
 for(const choice of [through,only])listen(choice,'change',()=>{if(choice.checked)setYear(year);});
 listen(reset,'click',()=>endManual(),{capture:true});
 listen(window,'popstate',()=>{endIntro();clearReplayBadge();endManual();});
 listen(window,'hashchange',()=>{endIntro();clearReplayBadge();});
 listen(document,'visibilitychange',()=>{if(document.hidden){endIntro();clearReplayBadge();}});
 listen(motion,'change',()=>{if(motion.matches){endIntro();clearReplayBadge();}replay.hidden=motion.matches||mode==='history';});
 const cancelStartup=()=>{startupCancelled=true;if(idle){clearTimeout(idle);idle=0;}endIntro();clearReplayBadge();};
 for(const type of ['pointerdown','keydown','wheel','touchstart'])listen(window,type,e=>{
  if(type==='keydown'&&e.key==='Escape'&&mode==='intro'){e.preventDefault();cancelStartup();return;}
  cancelStartup();
  if(type==='keydown'&&e.key==='Escape'&&mode==='history'){e.preventDefault();endManual(controls.contains(document.activeElement));}
 },{capture:true,passive:type!=='keydown'});
 // Autoshow on a clean load or reload, never on a shared view or back navigation.
 const plainStart=()=>window.top===window&&!location.hash&&[...new URLSearchParams(location.search)].every(([k,v])=>k==='from'&&['dwp','book'].includes(v))&&!motion.matches&&
  performance.getEntriesByType('navigation')[0]?.type!=='back_forward';
 if(plainStart()){
  map.once('postrender',()=>{if(!signal.aborted)idle=setTimeout(()=>{idle=0;if(plainStart())startIntro();},100);});
  map.render();
 }
 signal.addEventListener('abort',()=>{clearTimeout(idle);clearTimeout(introLimit);stopIntroFrame();clearReplayBadge();if(layer)map.removeLayer(layer);});
 return {restore,state:()=>mode==='history'?{year,only:only.checked}:null,listTitle,browsing:()=>mode==='history', showsBase:f=>mode!=='intro'||!baseAt.has(f.get('key'))||(replaying?replayBaseAt:baseAt).get(f.get('key'))<=introElapsed,matches:row=>mode!=='history'||included(row), refreshContext:()=>{syncHeading();syncReturn();if(mode==='history'){shownYear=null;paint(year);}}};
}
