/* ==================== MOTION (beta part `motion`, Dec 2026, Andrew) ====================
   "Make it fluid with motion, like iPhones do … when you make a new task, it zooms out of the plus button … shows where
   it's coming from … buttery and very smooth, not laggy." One layer that watches the page, so no screen had to change:
   - a sheet or pop-up (role="dialog", or one of MV_SHEETS) grows out of the thing that was tapped to open it, and
     shrinks back into it when it closes (the closed sheet is kept a moment as a ghost no one can tap);
   - its dimmed background fades in and out;
   - moving to another page (S.view, or another tab of My Ministry) fades the new page in, after a tap only;
   - a pressed button sinks a little and springs back — never under a finger that is scrolling.
   Only transform and opacity move (the phone's compositor does them), through the Web Animations API, so no stylesheet
   transition is overwritten. Off under prefers-reduced-motion, and under a test browser unless gp-motion-test is set. */
var MV_SHEETS='.gtSheet,.schedSheet,.askSheet,.lnSheet,.opsSheet,.orSheet,.hpSheet,.tQrSheet,.g4Box,.sbSheet,.huntShow,.scbPop,.gameIntro';
var MV_SKIP='.drawer,.hwApp,.tourBubble,.libReader,.tchLayer,.recapRoot,.gtWheel,.hxOverlay,#xmasCard,.learnBox';
var MV_SCRIM='.scrim,[class*="Scrim"],[id$="Scrim"]';
var MV_SLIDE='#gdSheet';   // GP Tasks' sheets come straight up from the bottom: a tall one growing out of a thin row read as a wobble (Dec 2026, Uriah)
var MV_PRESS='button,.btn,[role="button"],.qaItem,.gtTab,.drawerItem';
var MV_OPEN_MS=360, MV_CLOSE_MS=230, MV_PAGE_MS=190, MV_PRESS_WAIT=90, MV_TAP_MS=900;
var MV_EASE_OUT='cubic-bezier(.16,1,.3,1)', MV_EASE_IN='cubic-bezier(.4,0,.9,.4)', MV_SPRING='cubic-bezier(.34,1.56,.64,1)';
var _mv={ on:false, tap:null, origins:{}, page:'', obs:null, add:null, down:0, navAt:0 };

function mvOn_(){
  try{ if(typeof featureOn_==='function' && !featureOn_('motion')) return false; }catch(e){ return false; }
  try{ if(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return false; }catch(e){}
  try{ if(navigator.webdriver && !localStorage.getItem('gp-motion-test')) return false; }catch(e){}
  return !!(document.body && document.body.animate);
}
/* Does this browser add an animated transform to the one the stylesheet gives (a sheet centred with translate(-50%))? */
function mvAddOk_(){
  if(_mv.add!==null) return _mv.add;
  try{ var d=document.createElement('div'); document.body.appendChild(d); var a=d.animate([{transform:'scale(1)'},{transform:'scale(1)'}],{duration:1,composite:'add'}); _mv.add=!!(a.effect && a.effect.composite==='add'); a.cancel(); d.remove(); }catch(e){ _mv.add=false; }
  return _mv.add;
}
function mvKey_(el){
  if(!el || !el.getAttribute) return '';
  if(el.id) return '#'+el.id;
  var c=(el.className && el.className.baseVal!==undefined) ? el.className.baseVal : (el.className||'');
  return '.'+String(c).trim().split(/\s+/).sort().join('.');
}
function mvIsSheet_(el){
  if(!el || el.nodeType!==1 || !el.matches) return false;
  if(el.matches(MV_SKIP) || (el.closest && el.closest('.hwApp'))) return false;
  return el.matches(MV_SHEETS) || el.getAttribute('role')==='dialog';
}
function mvFind_(root, test){
  var out=[]; if(!root || root.nodeType!==1) return out;
  if(test(root)) { out.push(root); return out; }
  var all=root.querySelectorAll ? root.querySelectorAll(MV_SHEETS+',[role="dialog"],'+MV_SCRIM) : [];
  for(var i=0;i<all.length;i++){ if(test(all[i])) out.push(all[i]); }
  return out;
}
function mvIsScrim_(el){ return !!(el && el.nodeType===1 && el.matches && el.matches(MV_SCRIM) && !el.matches(MV_SKIP)); }
/* Only something laid over the page moves: a piece of the page itself that happens to be a dialog would, put back as a
   ghost, add its height to the page for a moment and make it jump under a finger that is scrolling. */
function mvOver_(el){ try{ var p=getComputedStyle(el).position; return p==='fixed' || p==='absolute'; }catch(e){ return false; } }
function mvCenter_(r){ return { x:r.left+r.width/2, y:r.top+r.height/2 }; }
/* Where the last tap was, if it was a moment ago — the place a new sheet comes out of. */
function mvOrigin_(){
  var t=_mv.tap; if(!t || Date.now()-t.at>MV_TAP_MS) return null;
  var r=t.el && t.el.isConnected ? t.el.getBoundingClientRect() : t.rect;
  return r && r.width ? { left:r.left, top:r.top, width:r.width, height:r.height } : null;
}
function mvZoom_(el, from, opening){
  var r=el.getBoundingClientRect(); if(!r.width || !r.height) return null;
  var tr, s0, slide=el.matches(MV_SLIDE);
  if(slide && el.classList.contains('gdType')) return mvFade_(el, opening);   // one you type in only fades in where it stays: a box on the move sends an iPhone's page after it
  if(slide) tr='translateY('+Math.round(Math.min(r.height, window.innerHeight))+'px)';
  else if(from && mvAddOk_()){
    var c=mvCenter_(r), o=mvCenter_(from);
    s0=Math.max(.14, Math.min(.5, Math.max(from.width/r.width, from.height/r.height)));
    tr='translate('+Math.round(o.x-c.x)+'px,'+Math.round(o.y-c.y)+'px) scale('+s0.toFixed(3)+')';
  } else tr = mvAddOk_() ? 'translateY(28px) scale(.96)' : null;
  var dur=opening?MV_OPEN_MS:MV_CLOSE_MS, ease=opening?MV_EASE_OUT:MV_EASE_IN, a=null;
  if(tr){
    var k=[{transform:tr},{transform:'translate(0,0) scale(1)'}]; if(!opening) k.reverse();
    a=el.animate(k,{duration:dur, easing:ease, composite:'add', fill:opening?'none':'forwards'});
  }
  if(slide) return a;
  var ko=opening ? [{opacity:0},{opacity:1,offset:.45},{opacity:1}] : [{opacity:1},{opacity:1,offset:.35},{opacity:0}];
  var b=el.animate(ko,{duration:dur, easing:'linear', fill:opening?'none':'forwards'});
  return a||b;
}
function mvFade_(el, opening){
  return el.animate(opening?[{opacity:0},{opacity:1}]:[{opacity:1},{opacity:0}],{duration:opening?MV_OPEN_MS*.7:MV_CLOSE_MS, easing:'ease-out', fill:opening?'none':'forwards'});
}
/* A closed sheet stays a moment, nothing in it tappable, while it shrinks back to where it came from. */
function mvGhost_(el, parent, isScrim, key){
  try{
    el.setAttribute('inert',''); el.setAttribute('aria-hidden','true'); el.style.pointerEvents='none'; el.classList.add('mvGhost');
    (parent && parent.isConnected ? parent : document.body).appendChild(el);
    if(!mvOver_(el)){ el.remove(); delete _mv.origins[key]; return; }
    var a = isScrim ? mvFade_(el, false) : mvZoom_(el, _mv.origins[key]||null, false);
    var done=function(){ try{ el.remove(); }catch(e){} };
    if(a){ a.onfinish=done; a.oncancel=done; } else done();
    setTimeout(done, MV_CLOSE_MS+200);
  }catch(e){}
  delete _mv.origins[key];
}
function mvMutations_(list){
  if(!_mv.on) return;
  var added=[], removed=[];
  list.forEach(function(m){
    for(var i=0;i<m.addedNodes.length;i++){ var n=m.addedNodes[i]; if(n.nodeType===1 && !(n.classList && n.classList.contains('mvGhost'))) added=added.concat(mvFind_(n, function(e){ return mvIsSheet_(e)||mvIsScrim_(e); })); }
    for(var j=0;j<m.removedNodes.length;j++){ var r=m.removedNodes[j]; if(r.nodeType===1 && !(r.classList && r.classList.contains('mvGhost'))) mvFind_(r, function(e){ return mvIsSheet_(e)||mvIsScrim_(e); }).forEach(function(e){ removed.push({ el:e, parent:m.target }); }); }
  });
  if(!added.length && !removed.length) return;
  var addKeys={}, remKeys={};
  added.forEach(function(e){ addKeys[mvKey_(e)]=1; });
  removed.forEach(function(x){ remKeys[mvKey_(x.el)]=1; });
  /* The same sheet drawn again (a redraw while it is open) moves nowhere. */
  added.forEach(function(e){
    var k=mvKey_(e); if(remKeys[k] || !e.isConnected) return;
    if(!mvOver_(e)) return;
    if(mvIsScrim_(e) && !mvIsSheet_(e)){ mvFade_(e, true); return; }
    var o=mvOrigin_(); _mv.origins[k]=o; mvZoom_(e, o, true);
  });
  /* Going to another page takes its sheets with it at once: no ghosts of the page that was left. */
  var nav=Date.now()-_mv.navAt<80;
  removed.forEach(function(x){
    var k=mvKey_(x.el); if(addKeys[k]) return;
    if(nav){ delete _mv.origins[k]; return; }
    if(document.querySelector && x.el.id && document.getElementById(x.el.id)) return;
    mvGhost_(x.el, mvIsScrim_(x.el) && !mvIsSheet_(x.el) ? x.parent : null, mvIsScrim_(x.el) && !mvIsSheet_(x.el), k);
  });
}
/* Pages: the new one fades in — only when a tap a moment ago took the person there (a redraw the app makes on its own, as
   data arrives, moves nothing), never while a finger is on the screen, and by opacity alone: a transform on #main would
   move everything fixed inside it (the round ＋, a sheet) for the length of the fade, and scaling a long page is slow. */
function mvPageKey_(){ return S ? [S.view||'', S.view==='ministry' ? (S.mmTab||'') : '', S.guest?1:0].join('|') : ''; }
function mvAfterRender_(){
  var k=mvPageKey_(), was=_mv.page; _mv.page=k;
  if(!_mv.on || !was || was===k) return;
  _mv.navAt=Date.now();
  if(S.hwAnim || document.querySelector('.hwApp')) return;
  if((_mv.down && Date.now()-_mv.down<4000) || !_mv.tap || Date.now()-_mv.tap.at>MV_TAP_MS) return;
  var m=document.getElementById('main'); if(!m || !m.animate) return;
  try{ if(_mv.pageA) _mv.pageA.cancel(); _mv.pageA=m.animate([{opacity:.25},{opacity:1}],{duration:MV_PAGE_MS, easing:'ease-out'}); }catch(e){}
}
/* A pressed button sinks a little and springs back. A finger waits a moment first (MV_PRESS_WAIT): most touches on a long
   page of buttons are the start of a scroll, and a button that sinks under a scrolling finger and then bounces reads as a
   glitch. A scroll, or a finger that moves, lets go at once with no bounce. A quick tap still gets its small pulse. */
var _mvPress=null;
function mvSink_(p){ try{ p.a=p.el.animate([{scale:'1'},{scale:String(p.s.toFixed(3))}],{duration:110, easing:'ease-out', fill:'forwards'}); }catch(e){} }
function mvPressDown_(e){
  if(!_mv.on || (e.button && e.button!==0)) return;
  _mv.down=Date.now();
  var t=e.target && e.target.closest ? e.target.closest(MV_PRESS) : null;
  _mv.tap = t ? { el:t, rect:t.getBoundingClientRect(), at:Date.now() } : { el:null, rect:{ left:e.clientX-12, top:e.clientY-12, width:24, height:24 }, at:Date.now() };
  mvPressDrop_();
  if(!t || t.disabled || (t.closest && t.closest('.mvGhost,.dashEditing,[data-noptr],.sbWrap,.orWkBox,#gdPage,#gdSheet'))) return;
  var w=t.offsetWidth||60, p={ el:t, a:null, s:1-Math.min(.045, 7/Math.max(w,1)), x:e.clientX, y:e.clientY, timer:0 };
  _mvPress=p;
  if(e.pointerType==='mouse') mvSink_(p);
  else p.timer=setTimeout(function(){ p.timer=0; if(_mvPress===p) mvSink_(p); }, MV_PRESS_WAIT);
}
/* Let go with no bounce: the touch turned out to be a scroll. */
function mvPressDrop_(){
  var p=_mvPress; _mvPress=null; if(!p) return;
  clearTimeout(p.timer);
  if(p.a){ try{ var b=p.el.animate([{scale:String(p.s.toFixed(3))},{scale:'1'}],{duration:120, easing:'ease-out'}); p.a.cancel(); b.onfinish=function(){ b.cancel(); }; }catch(e){ try{ p.a.cancel(); }catch(err){} } }
}
function mvPressUp_(e){
  _mv.down=0;
  if(e && e.type==='pointercancel'){ mvPressDrop_(); return; }
  var p=_mvPress; _mvPress=null; if(!p) return;
  clearTimeout(p.timer);
  try{
    var from=p.a ? String(p.s.toFixed(3)) : '1';
    var k=p.a ? [{scale:from},{scale:'1'}] : [{scale:'1'},{scale:String(p.s.toFixed(3)), offset:.35},{scale:'1'}];
    var b=p.el.animate(k,{duration:p.a?280:240, easing:p.a?MV_SPRING:'ease-out'});
    if(p.a) p.a.cancel(); b.onfinish=function(){ b.cancel(); };
  }catch(err){ try{ if(p.a) p.a.cancel(); }catch(e2){} }
}
function mvPressMove_(e){ var p=_mvPress; if(p && (Math.abs(e.clientX-p.x)>8 || Math.abs(e.clientY-p.y)>8)) mvPressDrop_(); }
function mvScrolled_(){ if(_mvPress) mvPressDrop_(); }
function mvSync_(){
  var on=mvOn_();
  if(on===_mv.on) return;
  _mv.on=on;
  if(document.body) document.body.classList.toggle('gpMotion', on);
  if(on && !_mv.obs && window.MutationObserver){
    _mv.obs=new MutationObserver(mvMutations_);
    _mv.obs.observe(document.body, { childList:true, subtree:true });
    document.addEventListener('pointerdown', mvPressDown_, true);
    document.addEventListener('pointerup', mvPressUp_, true);
    document.addEventListener('pointercancel', mvPressUp_, true);
    document.addEventListener('pointermove', mvPressMove_, { capture:true, passive:true });
    document.addEventListener('scroll', mvScrolled_, { capture:true, passive:true });
  } else if(!on && _mv.obs){
    _mv.obs.disconnect(); _mv.obs=null;
    document.removeEventListener('pointerdown', mvPressDown_, true);
    document.removeEventListener('pointerup', mvPressUp_, true);
    document.removeEventListener('pointercancel', mvPressUp_, true);
    document.removeEventListener('pointermove', mvPressMove_, true);
    document.removeEventListener('scroll', mvScrolled_, true);
    _mv.down=0; mvPressDrop_();
  }
}
/* render is a global, so it is wrapped here: everything that calls it gets the page easing. */
(function(){
  if(typeof render!=='function' || render._mv) return;
  var inner=render;
  var wrapped=function(){ var r=inner.apply(this, arguments); try{ mvSync_(); mvAfterRender_(); }catch(e){} return r; };
  wrapped._mv=true; render=wrapped;
})();
