/* Standalone DWP map analytics; no search text, source URLs, or map position. */
(() => {
 'use strict';
 if (window.top !== window || location.protocol !== 'https:' ||
     !['democracywithoutpoliticians.org','www.democracywithoutpoliticians.org'].includes(location.hostname) ||
     location.pathname !== '/map/' || navigator.globalPrivacyControl === true ||
     navigator.doNotTrack === '1' || window.doNotTrack === '1') return;

 const eventNames = Object.freeze({card:'Map card opened', dot:'Map dot selected', source:'Map source opened', story:'Full story opened', film:'Film played', spotlight:'Spotlight opened'});
 const allowed = new Set([...Object.keys(eventNames),'cluster','event','place','search','filter']);
 const seen = new WeakSet(), pending = [];
 const MAX_ACTIONS_PER_LOAD = 40;
 let explored = false, actionCount = 0, ready = false, failed = false;
 function flush(){
   if(!ready || failed) return;
   for(const [name, options] of pending.splice(0)){
     try { Promise.resolve(window.pirsch(name, options)).catch(()=>{}); } catch (_) {}
   }
 }
 window.dwpMapBreadcrumb = (event, key, info) => {
   if(failed || event?.isTrusted !== true || seen.has(event) || !allowed.has(key)) return;
   seen.add(event);
   if(!explored){explored=true;pending.push(['Map explored',{}]);}
   if(Object.hasOwn(eventNames,key) && actionCount < MAX_ACTIONS_PER_LOAD){
     actionCount++;
     const meta = {};
     // This is the public case identifier, not a viewer identifier.
     if(typeof info?.caseId==='string' && /^[a-z0-9][a-z0-9_-]{0,100}$/i.test(info.caseId)) meta.case_id=info.caseId;
     // The same case in plain words: public card title, place and year. (The service allows 2,000 characters.)
     const plain=v=>typeof v==='string'?v.replace(/\s+/g,' ').trim().slice(0,200):'';
     if(meta.case_id && plain(info.caseName)) meta.case_name=plain(info.caseName);
     if(key==='spotlight' && plain(info?.page)) meta.page=plain(info.page);
     if(key==='dot' && plain(info?.place)) meta.place=plain(info.place);
     if(key==='card' && ['tab','arrow'].includes(info?.control)) meta.control=info.control;
     if(key==='dot') meta.marker=info?.count>1?'cluster':info?.count===1?'single case':'place';
     pending.push([eventNames[key],{meta}]);
   }
   flush();
 };

 const tracker=document.createElement('script');
 tracker.src='https://api.pirsch.io/pa.js';
 tracker.id='pianjs';
 tracker.async=true;
 tracker.referrerPolicy='no-referrer';
 tracker.setAttribute('data-code','XxltQVEwAxqrKeYeWfk8vcFl866fIsY2');
 for(const flag of ['disable-outbound-links','disable-downloads','disable-history',
    'disable-query','strip-anchor','disable-referrer','disable-resolution']) tracker.setAttribute('data-'+flag,'');
 // Let the tracker send the page view before flushing the first interaction.
 tracker.addEventListener('load',()=>setTimeout(()=>{
   ready=typeof window.pirsch==='function';
   if(ready)flush(); else { failed=true; pending.length=0; }
 },300),{once:true});
 tracker.addEventListener('error',()=>{failed=true;pending.length=0;},{once:true});
 document.head.append(tracker);
})();
