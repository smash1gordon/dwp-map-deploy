/* Counts visits to our story and film pages, and films played on them. Same service and same privacy rules as the map:
   nothing is sent for anyone whose browser asks not to be tracked, and nothing about the visitor is added.
   Pages shown inside the map's own film window are left out, because the map already counts those. */
(() => {
 'use strict';
 if (window.top !== window || location.protocol !== 'https:' ||
     !['democracywithoutpoliticians.org','www.democracywithoutpoliticians.org'].includes(location.hostname) ||
     !location.pathname.startsWith('/map/spotlights/') || navigator.globalPrivacyControl === true ||
     navigator.doNotTrack === '1' || window.doNotTrack === '1') return;

 const pending = [], played = new Set();
 let ready = false, failed = false;
 const plain = v => String(v || '').replace(/\s+/g, ' ').trim().slice(0, 200);
 function flush(){
   if(!ready || failed) return;
   for(const [name, options] of pending.splice(0)){
     try { Promise.resolve(window.pirsch(name, options)).catch(()=>{}); } catch (_) {}
   }
 }
 // Each film counts once a visit to the page.
 function film(key, label){
   if(failed || played.has(key) || played.size >= 20) return;
   played.add(key);
   const meta = {page_title: plain(document.title), page: location.pathname.split('/').pop().replace(/\.html$/, '')};
   if(plain(label)) meta.film = plain(label);
   pending.push(['Film played', {meta}]);
   flush();
 }
 // Story pages: a plain click on a film box or film link plays it here (film-player-N.js does the playing).
 window.addEventListener('click', e => {
   if(!e.isTrusted || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
   const link = e.target.closest?.('a[data-film],a[data-watch]');
   if(link) film(link.dataset.film || link.dataset.watch, (link.querySelector('strong') || link).textContent.replace(/[↗▶]/g, ''));
 }, true);
 // Film pages: the film is already in the page, so YouTube's player says when it starts.
 window.addEventListener('message', e => {
   const player = document.getElementById('player');
   if(!player || e.source !== player.contentWindow || !/^https:\/\/www\.youtube(-nocookie)?\.com$/.test(e.origin)) return;
   let m; try { m = JSON.parse(e.data); } catch (_) { return; }
   if(m?.info === 1 && m.event === 'onStateChange' || m?.info?.playerState === 1) film('player', player.title);
 });

 const tracker = document.createElement('script');
 tracker.src = 'https://api.pirsch.io/pa.js';
 tracker.id = 'pianjs';
 tracker.async = true;
 tracker.referrerPolicy = 'no-referrer';
 tracker.setAttribute('data-code', 'XxltQVEwAxqrKeYeWfk8vcFl866fIsY2');
 for(const flag of ['disable-outbound-links','disable-downloads','disable-history',
    'disable-query','strip-anchor','disable-referrer','disable-resolution']) tracker.setAttribute('data-' + flag, '');
 tracker.addEventListener('load', () => setTimeout(() => {
   ready = typeof window.pirsch === 'function';
   if(ready) flush(); else { failed = true; pending.length = 0; }
 }, 300), {once: true});
 tracker.addEventListener('error', () => { failed = true; pending.length = 0; }, {once: true});
 document.head.append(tracker);
})();
