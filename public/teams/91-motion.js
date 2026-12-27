/* ==================== MOTION (beta part `motion`, Dec 2026, Andrew) ====================
   "Make it fluid with motion, like iPhones do … when you make a new task, it zooms out of the plus button … shows where
   it's coming from … buttery and very smooth, not laggy." One layer that watches the page, so no screen had to change:
   - a sheet or pop-up (role="dialog", or one of MV_SHEETS) grows out of the thing that was tapped to open it, and
     shrinks back into it when it closes (the closed sheet is kept a moment as a ghost no one can tap);
   - its dimmed background fades in and out;
   - moving to another page (S.view, or another tab of My Ministry) eases the new page in;
   - a pressed button sinks a little and springs back.
   Only transform and opacity move (the phone's compositor does them), through the Web Animations API, so no stylesheet
   transition is overwritten. Off under prefers-reduced-motion, and under a test browser unless gp-motion-test is set. */
var MV_SHEETS='.gtSheet,.schedSheet,.askSheet,.lnSheet,.opsSheet,.orSheet,.hpSheet,.tQrSheet,.g4Box,.sbSheet,.huntShow,.scbPop,.gameIntro';
var MV_SKIP='.drawer,.hwApp,.tourBubble,.libReader,.tchLayer,.recapRoot,.gtWheel,.hxOverlay,#xmasCard,.learnBox';
var MV_SCRIM='.scrim,[class*="Scrim"],[id$="Scrim"]';
var MV_PRESS='button,.btn,[role="button"],.qaItem,.gtTab,.drawerItem';
var MV_OPEN_MS=360, MV_CLOSE_MS=230, MV_PAGE_MS=260;
var MV_EASE_OUT='cubic-bezier(.16,1,.3,1)', MV_EASE_IN='cubic-bezier(.4,0,.9,.4)', MV_SPRING='cubic-bezier(.34,1.56,.64,1)';
var _mv={ on:false, tap:null, origins:{}, page:'', obs:null, add:null };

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
function mvCenter_(r){ return { x:r.left+r.width/2, y:r.top+r.height/2 }; }
/* Where the last tap was, if it was a moment ago — the place a new sheet comes out of. */
function mvOrigin_(){
  var t=_mv.tap; if(!t || Date.now()-t.at>900) return null;
  var r=t.el && t.el.isConnected ? t.el.getBoundingClientRect() : t.rect;
  return r && r.width ? { left:r.left, top:r.top, width:r.width, height:r.height } : null;
}
function mvZoom_(el, from, opening){
  var r=el.getBoundingClientRect(); if(!r.width || !r.height) return null;
  var tr, s0;
  if(from && mvAddOk_()){
    var c=mvCenter_(r), o=mvCenter_(from);
    s0=Math.max(.14, Math.min(.5, Math.max(from.width/r.width, from.height/r.height)));
    tr='translate('+Math.round(o.x-c.x)+'px,'+Math.round(o.y-c.y)+'px) scale('+s0.toFixed(3)+')';
  } else tr = mvAddOk_() ? 'translateY(28px) scale(.96)' : null;
  var dur=opening?MV_OPEN_MS:MV_CLOSE_MS, ease=opening?MV_EASE_OUT:MV_EASE_IN, a=null;
  if(tr){
    var k=[{transform:tr},{transform:'translate(0,0) scale(1)'}]; if(!opening) k.reverse();
    a=el.animate(k,{duration:dur, easing:ease, composite:'add', fill:opening?'none':'forwards'});
  }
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
    if(mvIsScrim_(e) && !mvIsSheet_(e)){ mvFade_(e, true); return; }
    var o=mvOrigin_(); _mv.origins[k]=o; mvZoom_(e, o, true);
  });
  removed.forEach(function(x){
    var k=mvKey_(x.el); if(addKeys[k]) return;
    if(document.querySelector && x.el.id && document.getElementById(x.el.id)) return;
    mvGhost_(x.el, mvIsScrim_(x.el) && !mvIsSheet_(x.el) ? x.parent : null, mvIsScrim_(x.el) && !mvIsSheet_(x.el), k);
  });
}
/* Pages: the new one eases in. */
function mvPageKey_(){ return S ? [S.view||'', S.view==='ministry' ? (S.mmTab||'') : '', S.guest?1:0].join('|') : ''; }
function mvAfterRender_(){
  var k=mvPageKey_(), was=_mv.page; _mv.page=k;
  if(!_mv.on || !was || was===k) return;
  if(S.hwAnim || document.querySelector('.hwApp')) return;
  var m=document.getElementById('main'); if(!m || !m.animate) return;
  try{ m.animate([{opacity:0, transform:'translateY(10px) scale(.992)'},{opacity:1, transform:'none'}],{duration:MV_PAGE_MS, easing:MV_EASE_OUT}); }catch(e){}
}
/* A pressed button sinks a little and springs back. */
var _mvPress=null;
function mvPressDown_(e){
  if(!_mv.on || (e.button && e.button!==0)) return;
  var t=e.target && e.target.closest ? e.target.closest(MV_PRESS) : null;
  _mv.tap = t ? { el:t, rect:t.getBoundingClientRect(), at:Date.now() } : { el:null, rect:{ left:e.clientX-12, top:e.clientY-12, width:24, height:24 }, at:Date.now() };
  if(!t || t.disabled || (t.closest && t.closest('.mvGhost,.dashEditing,[data-noptr],.sbWrap,.orWkBox'))) return;
  var w=t.offsetWidth||60, s=1-Math.min(.045, 7/Math.max(w,1));
  try{ var a=t.animate([{scale:'1'},{scale:String(s.toFixed(3))}],{duration:110, easing:'ease-out', fill:'forwards'}); _mvPress={ el:t, a:a, s:s, x:e.clientX, y:e.clientY }; }catch(err){}
}
function mvPressUp_(){
  var p=_mvPress; _mvPress=null; if(!p) return;
  try{
    var b=p.el.animate([{scale:String(p.s.toFixed(3))},{scale:'1'}],{duration:280, easing:MV_SPRING});
    p.a.cancel(); b.onfinish=function(){ b.cancel(); };
  }catch(e){ try{ p.a.cancel(); }catch(err){} }
}
function mvPressMove_(e){ var p=_mvPress; if(p && (Math.abs(e.clientX-p.x)>10 || Math.abs(e.clientY-p.y)>10)) mvPressUp_(); }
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
  } else if(!on && _mv.obs){
    _mv.obs.disconnect(); _mv.obs=null;
    document.removeEventListener('pointerdown', mvPressDown_, true);
    document.removeEventListener('pointerup', mvPressUp_, true);
    document.removeEventListener('pointercancel', mvPressUp_, true);
    document.removeEventListener('pointermove', mvPressMove_, true);
  }
}
/* render is a global, so it is wrapped here: everything that calls it gets the page easing. */
(function(){
  if(typeof render!=='function' || render._mv) return;
  var inner=render;
  var wrapped=function(){ var r=inner.apply(this, arguments); try{ mvSync_(); mvAfterRender_(); }catch(e){} return r; };
  wrapped._mv=true; render=wrapped;
})();
