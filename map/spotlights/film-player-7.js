/* One click on a film box plays the film, from the point we choose.
   A link in a sentence, or a film box in a narrow place (a map card, a phone), opens it large over the page;
   a wide film box plays it right there.
   Mark the box's link with data-film="YOUTUBE_ID" and, if needed, data-start="SECONDS".
   For a film with our own English captions, use data-watch="/map/spotlights/watch-NAME.html" instead.
   Without this script, or if a film can't be played here, the link still opens on YouTube. */
(function(){
if(window.dwpFilmPlayer)return;window.dwpFilmPlayer=true;
// Foreign films whose maker supplies English subtitles: they come on by themselves. Value = the name of the maker's English track.
var MAKERS_ENGLISH={'4VNfB94SzkE':'en','snFAA6hiyKc':'en','MH2r-1nUC8c':'en','GBKpqwfBrAE':'en','iwAPiebThwg':'en-GB'};
var ROOM=480,open=[],lastTab=0;
function post(f,m){if(f.contentWindow)f.contentWindow.postMessage(m,'*')}
function say(f,func,args){
 if(f.dataset.watch){if(func==='pauseVideo'&&f.contentWindow)f.contentWindow.postMessage('dwp-pause',location.origin)}
 else post(f,JSON.stringify({event:'command',func:func,args:args||[],id:f.id,channel:'widget'}));
}
function el(tag,css,text){var n=document.createElement(tag);if(css)n.style.cssText=css;if(text)n.textContent=text;return n}
/* YouTube takes signed-in viewers back to where they last stopped, sometimes a moment after the film begins.
   This says when to go back to our start. It leaves alone anyone who has clicked in the film, and stops once the film has settled. */
function startGuard(start){
 var last=null,at=0,played=0,fixes=0,quiet=0;
 return function(t,touched){
  var n=Date.now();if(n<quiet||fixes>3||played>20||(!t&&start))return false;
  var gap=last===null?0:(n-at)/1000,jump=t>(last===null?start:last)+gap*2+5||t<start-2;
  if(jump&&(!touched||played<3)){fixes++;last=null;played=0;quiet=n+700;return true}
  if(last!==null&&t>last)played+=Math.min(t-last,1);
  last=t;at=n;return false;
 };
}
/* The keys YouTube uses, so they work without clicking in the film first. */
function filmKey(e){
 if(e.defaultPrevented||e.ctrlKey||e.metaKey||e.altKey||e.isComposing)return '';
 if(e.target.closest&&e.target.closest('input,textarea,select,[contenteditable]'))return '';
 var k=e.key.length===1?e.key.toLowerCase():e.key;
 if(k===' '&&e.target.closest&&e.target.closest('button'))return ''; // Space still presses a button
 if(e.shiftKey&&!/^[a-z]$/.test(k))return '';
 return {ArrowLeft:'-5',ArrowRight:'+5',j:'-10',l:'+10',' ':'play',k:'play',m:'mute',ArrowUp:'louder',ArrowDown:'quieter'}[k]||'';
}
function isBox(a){return !!a.querySelector('.video-thumb,.case-video-thumb,img')}
function makeFilm(a){
 var id=a.dataset.film,watch=a.dataset.watch,start=Math.max(0,parseInt(a.dataset.start||'0',10)),words=(a.querySelector('strong')||a).textContent.replace('↗','').trim(),clock=Math.floor(start/60)+':'+String(start%60).padStart(2,'0'),f=el('iframe','display:block;width:100%;border:0;background:#000;border-radius:4px'),out=el('a'),guard=startGuard(start),playing=true,touched=false,seen=null,length=0,volume=100,muted=false,aim=0,aimed=0,moved=false;
 function place(t){ // the link under the film opens it where the viewer has got to
  t=Math.floor(t);out.href=watch?watch+(t?'#at='+t:''):'https://www.youtube.com/watch?v='+id+(t?'&t='+t+'s':'');
 }
 function leave(e){if(e.button!==2)say(f,'pauseVideo')} // so the film isn't playing in two places
 out.addEventListener('click',leave);out.addEventListener('auxclick',leave);
 f.id='dwp-film-'+Date.now();f.title=isBox(a)?words:(start?'Playing from '+clock:'Playing')+': “'+words+'”';
 f.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';f.allowFullscreen=true;f.referrerPolicy='strict-origin-when-cross-origin';
 out.target='_blank';out.rel='noopener noreferrer';
 if(watch){f.dataset.watch='1';f.style.height='60vh';f.style.background='#0d1614';f.src=watch+'?v=159#play'+(start?'='+start:'');place(start);out.textContent='Full page, with everything they say in English ↗'}
 else{f.style.aspectRatio='16/9';f.src='https://www.youtube-nocookie.com/embed/'+encodeURIComponent(id)+'?autoplay=1&playsinline=1&rel=0&enablejsapi=1'+(MAKERS_ENGLISH[id]?'&hl=en&cc_load_policy=1&cc_lang_pref='+MAKERS_ENGLISH[id]:'')+'&start='+start+'&origin='+encodeURIComponent(location.origin);
  place(start);out.textContent='Open on YouTube ↗';
  f.addEventListener('load',function(){post(f,JSON.stringify({event:'listening',id:f.id,channel:'widget'}));say(f,'addEventListener',['onError'])})}
 function hold(){ // look again a moment after each correction, in case the film jumped once more
  if(playing&&seen!==null&&guard(seen,touched)){seen=null;say(f,'seekTo',[start,true]);setTimeout(hold,800)}
 }
 function hear(e){
  if(!f.isConnected){window.removeEventListener('message',hear);return}
  if(e.source!==f.contentWindow)return;
  if(watch){if(e.origin===location.origin&&e.data){if(e.data.dwpFilmHeight)f.style.height=Math.ceil(e.data.dwpFilmHeight)+'px';if(typeof e.data.dwpFilmTime==='number')place(e.data.dwpFilmTime)}return}
  if(!/^https:\/\/www\.youtube(-nocookie)?\.com$/.test(e.origin))return;
  var m;try{m=JSON.parse(e.data)}catch(x){return}
  if(m.event==='onError'){f.remove();place(start);out.textContent='This film can’t play here. Watch it on YouTube ↗';out.focus();return}
  var i=m.info;
  if(!i)return;
  if(typeof i.playerState==='number')playing=[0,2,5].indexOf(i.playerState)<0;
  if(typeof i.duration==='number')length=i.duration;
  if(typeof i.volume==='number')volume=i.volume;
  if(typeof i.muted==='boolean')muted=i.muted;
  if(typeof i.currentTime==='number'){seen=i.currentTime;hold();if(seen!==null&&(moved||seen>=start))place(length&&seen>length-2?start:seen)}
 }
 function key(e){
  var k=filmKey(e);if(!k)return;
  e.preventDefault();e.stopPropagation();
  if(!f.isConnected||e.repeat&&(k==='play'||k==='mute'))return;
  if(watch){f.contentWindow.postMessage({dwpFilmKey:k},location.origin);return}
  if(k==='play'){say(f,playing?'pauseVideo':'playVideo');playing=!playing}
  else if(k==='mute'){muted=!muted;say(f,muted?'mute':'unMute')}
  else if(k==='louder'||k==='quieter'){volume=Math.max(0,Math.min(100,volume+(k==='louder'?5:-5)));if(k==='louder'&&muted){muted=false;say(f,'unMute')}say(f,'setVolume',[volume])}
  else{ // count on from the last skip if the film hasn't caught up yet
   guard=function(){return false};moved=true; // the viewer has chosen a place, so stop holding our start
   aim=Math.max(0,(Date.now()-aimed<800?aim:seen===null?start:seen)+Number(k));if(length)aim=Math.min(aim,length-1);
   aimed=Date.now();say(f,'seekTo',[aim,true]);place(aim);
  }
 }
 window.addEventListener('message',hear);
 window.addEventListener('blur',function(){setTimeout(function(){if(document.activeElement===f)touched=moved=true})});
 return {frame:f,out:out,key:key};
}
function large(a){
 var film=makeFilm(a),watch=!!a.dataset.watch,d=el('dialog'),bar=el('div','display:flex;align-items:center;justify-content:space-between;gap:1rem;margin:0 0 .5rem'),name=el('strong','font:700 1rem/1.3 system-ui,sans-serif;color:#fff',film.frame.title),x=el('button','flex:none;font:700 1rem/1 system-ui,sans-serif;padding:.7rem 1rem;min-height:44px;border:2px solid #fff;border-radius:.4rem;background:#fff;color:#192925;cursor:pointer','✕ Close'),foot=el('p','margin:.6rem 0 0;font:1rem/1.4 system-ui,sans-serif'),page=document.documentElement,old=page.style.overflow;
 d.className='dwp-film-large';d.tabIndex=-1;d.setAttribute('aria-label',film.frame.title);
 // As large as fits with the title, the captions and the link still in view.
 d.style.cssText='box-sizing:border-box;margin:auto;padding:.75rem;border:0;border-radius:.6rem;background:#192925;color:#fff;outline:0;max-width:none;max-height:none;overflow:auto;width:min(calc(100vw - 1rem),1180px,max(320px,calc((100vh - '+(watch?'19rem':'9rem')+')*16/9)))';
 var st=el('style','','.dwp-film-large::backdrop{background:rgba(10,18,16,.78)}.dwp-film-large button:focus-visible,.dwp-film-large a:focus-visible{outline:3px solid #ffd84d;outline-offset:3px}');
 film.out.style.cssText='color:#fff;text-underline-offset:.2em';x.type='button';
 bar.append(name,x);foot.append(film.out);d.append(st,bar,film.frame,foot);document.body.append(d);
 function back(){if(d.open&&Date.now()-lastTab>400&&document.activeElement===film.frame)d.focus({preventScroll:true})}
 function blurred(){setTimeout(back,250)}
 d.addEventListener('close',function(){window.removeEventListener('blur',blurred);page.style.overflow=old;d.remove();a.focus({preventScroll:true})});
 d.addEventListener('keydown',function(e){film.key(e);e.stopPropagation()});
 d.addEventListener('click',function(e){e.stopPropagation();if(e.target===d){var r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()}});
 x.addEventListener('click',function(){d.close()});
 page.style.overflow='hidden';d.showModal();d.focus();
 window.addEventListener('blur',blurred); // a click in the film takes the keyboard; give it back so Escape still closes
}
function inPlace(a){
 var film=makeFilm(a),f=film.frame,box=el('span','display:block;width:100%;text-align:left'),top=el('span','display:block;text-align:right;margin-bottom:.5rem'),row=el('span','display:block;margin-top:.4rem;font-size:.9rem'),x=el('button','font:700 1rem/1 system-ui,sans-serif;padding:.7rem 1rem;min-height:44px;border:2px solid #192925;border-radius:.4rem;background:#fff;color:#192925;cursor:pointer','✕ Close film');
 box.className='dwp-film';x.type='button';top.append(x);row.append(film.out);box.append(top,f,row);
 x.addEventListener('click',function(){box.remove();a.hidden=false;a.style.removeProperty('display');a.focus({preventScroll:true});if(a.getBoundingClientRect().top<0)a.scrollIntoView({block:'center'})}); // back to the thumbnail
 a.hidden=true;a.style.setProperty('display','none','important');a.after(box);
 if(window.ResizeObserver)new ResizeObserver(function(){if(f.isConnected&&!f.offsetWidth)say(f,'pauseVideo')}).observe(f);
 open.push(f);box.addEventListener('keydown',film.key);box.tabIndex=-1;box.style.outline='0';box.focus({preventScroll:true}); // not the film itself: a click in it is how we know someone took over
}
document.addEventListener('keydown',function(e){if(e.key==='Tab')lastTab=Date.now()},true);
document.addEventListener('toggle',function(e){if(e.target.tagName==='DETAILS'&&!e.target.open)open.forEach(function(f){if(e.target.contains(f))say(f,'pauseVideo')})},true);
document.addEventListener('click',function(e){
 if(e.defaultPrevented||e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
 var a=e.composedPath().find(function(n){return n.matches&&n.matches('a[data-film],a[data-watch]')});
 if(!a)return;
 var wide=isBox(a)&&a.parentElement.clientWidth>=ROOM;
 if(!wide&&!window.HTMLDialogElement)return; // very old browser: just follow the link
 e.preventDefault();
 open=open.filter(function(f){if(f.isConnected)say(f,'pauseVideo');return f.isConnected});
 if(wide)inPlace(a);else large(a);
});
})();
