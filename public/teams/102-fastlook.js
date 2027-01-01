/* ==================== The fasting look (January, 1 Jan 2027) ====================
   Uriah: "change the theme from New Year's to fasting" — and not a game on a page of its own: "last time it was catch a Santa, then hit the firework …
   this one you could swipe the bad things in your life, like scrolling, social media, a little cell phone, you slash it, or a can of soda or Netflix …
   things you want to fast and you slice them, and then you poke the ones that are good and you lose points if you [slice them] … just occasionally
   go cruising across as a theme".
   - The look, FST_FROM to FST_TO by this phone's date, every year: a small sign hung under the header (our fast's day on it while the campus's fast
     runs, S.fast), a ninja headband on my photo and the team's faces, a soft dawn behind the page. The same On / Off switch beside light / dark as
     Christmas and New Year (gp-fast-off). Not under a test browser unless gp-fast-test is set.
   - Now and then, FST_DAY times a day at most on a phone, a run of FST_RUN things, one after another (Uriah: "increase the intensity a bit"), cruises across the page (#fstFly): a thing to fast from — swipe it in two — or something
     good, with a gold ring: tap it. A tap on the sign sends a run at once. None under reduced motion.
   - Points are the server's (fastSwipe in api.js): 5 each, three a day; slicing a good one takes 5 back.
   - The daily habit "Fast" is the server's too (habitsOf_): on everyone's habits in January, never shown to a mentor.
   Words {en, km}; the Khmer is a draft. */
var FST_FROM='01-01', FST_TO='01-31', FST_DAY=12, FST_FIRST=[9000, 16000], FST_EVERY=[35000, 75000], FST_CROSS_MS=[5200, 7200], FST_RUN=[2, 4], FST_GAP_MS=420;
var FST_TX={
  month:{en:'Fasting month',km:'ខែតមអាហារ'}, day:{en:'Fast · day {n}',km:'តមអាហារ · ថ្ងៃទី {n}'},
  look:{en:'Fasting look',km:'រូបរាងខែតមអាហារ'}, hint:{en:'A ninja headband, and things to slice or tap now and then, until the end of January.',km:'ក្រណាត់ចងក្បាលនីនចា និងរបស់ដែលត្រូវកាត់ ឬចុចម្ដងម្កាល រហូតដល់ចុងខែមករា។'},
  tap:{en:'Send one across',km:'ឲ្យមួយហោះកាត់'}, swipe:{en:'Swipe to slice it!',km:'អូសដើម្បីកាត់!'},
  scroll:{en:'Scrolling',km:'អូសទូរសព្ទ'}, social:{en:'Social media',km:'បណ្ដាញសង្គម'}, tv:{en:'Netflix',km:'Netflix'}, soda:{en:'Soda',km:'ទឹកក្រូច'}, burger:{en:'Fast food',km:'អាហាររហ័ស'}, game:{en:'Video games',km:'ហ្គេម'}, sweet:{en:'Sweets',km:'បង្អែម'}, shop:{en:'Online shopping',km:'ទិញអីវ៉ាន់អនឡាញ'},
  bible:{en:'Bible',km:'ព្រះគម្ពីរ'}, cross:{en:'Cross',km:'ឈើឆ្កាង'}, pray:{en:'Prayer',km:'ការអធិស្ឋាន'},
  cut:{en:'{x}: sliced!',km:'{x}៖ កាត់ដាច់!'}, gBible:{en:'Read {ref} today',km:'អាន {ref} ថ្ងៃនេះ'}, gCross:{en:'Eyes on Jesus',km:'សម្លឹងមើលព្រះយេស៊ូវ'}, gPray:{en:'Stop and pray for a moment',km:'ឈប់ ហើយអធិស្ឋានបន្តិច'},
  oops:{en:'Oh no, that was a good one! Tap those.',km:'អូ! នោះជារបស់ល្អ! ត្រូវចុចវិញ។'}, plus:{en:'+{n} points',km:'+{n} ពិន្ទុ'}, minus:{en:'−{n} points',km:'−{n} ពិន្ទុ'},
  row:{en:'Things sliced and good things tapped',km:'របស់ដែលបានកាត់ និងរបស់ល្អដែលបានចុច'}, rowHow:{en:'{n} each, up to {m} a day; slicing a good one takes {n} back',km:'{n} ម្ដង រហូតដល់ {m} ដងក្នុងមួយថ្ងៃ។ កាត់របស់ល្អ បាត់ {n} វិញ'}
};
function fst_(k, v){ var x=FST_TX[k], s=(typeof LANG!=='undefined' && LANG==='km') ? x.km : x.en; Object.keys(v||{}).forEach(function(i){ s=s.split('{'+i+'}').join(v[i]); }); return s; }
/* references only, never the words */
var FST_REFS=[['Matthew','ម៉ាថាយ','4:4'],['Matthew','ម៉ាថាយ','6:16–18'],['Isaiah','អេសាយ','58:6'],['Joel','យ៉ូអែល','2:12'],['Esther','នាងអេសធើរ','4:16'],['Acts','កិច្ចការ','13:2'],['Psalm','ទំនុកតម្កើង','34:8'],['Psalm','ទំនុកតម្កើង','63:1'],['John','យ៉ូហាន','6:35'],['John','យ៉ូហាន','4:34'],['Matthew','ម៉ាថាយ','5:6']];
/* what cruises by: to slice (its colour is the splash), or to tap */
var FST_BAD=[['scroll','📱','90,140,255'],['social','💬','70,200,140'],['tv','📺','230,60,70'],['soda','🥤','190,80,50'],['burger','🍔','224,140,50'],['game','🎮','130,110,240'],['sweet','🍩','244,130,180'],['shop','🛍️','250,170,60']];
var FST_GOOD=[['bible','<svg viewBox="0 0 48 56" width="44" height="51"><rect x="4" y="3" width="40" height="50" rx="5" fill="rgb(70,30,20)"/><rect x="9" y="44" width="34" height="6" rx="1.500" fill="rgb(252,244,222)"/><rect x="4" y="3" width="40" height="41" rx="5" fill="rgb(134,58,36)"/><rect x="8" y="3" width="3" height="41" fill="rgb(108,44,28)"/><path d="M27 11 V35 M19.500 18.500 H34.500" stroke="rgb(255,206,84)" stroke-width="4.500" stroke-linecap="round"/></svg>'],
  ['cross','<svg viewBox="0 0 48 56" width="44" height="51"><path d="M20 3 h8 v14 h13 v8 h-13 v28 h-8 v-28 h-13 v-8 h13 Z" fill="rgb(150,92,46)" stroke="rgb(104,58,24)" stroke-width="2" stroke-linejoin="round"/><path d="M22.500 6 V50 M10 19.500 H38" stroke="rgb(196,138,84)" stroke-width="1.500" stroke-linecap="round"/></svg>'],
  ['pray','🙏']];

/* ---------- the look ---------- */
function fstSeason_(){
  if(navigator.webdriver && !lsGet('gp-fast-test')) return false;
  var md=String(todayStr()).slice(5,10); return md>=FST_FROM && md<=FST_TO;
}
function fstOn_(){ return fstSeason_() && lsGet('gp-fast-off')!=='1'; }
var FST_BAND='<svg class="fstBand" viewBox="0 0 76 44" aria-hidden="true">'+
  '<g class="fstTails"><path d="M59 17 Q69 20 74 31 L67 33 Q64 25 57 22 Z" fill="rgb(180,24,36)"/><path d="M59 18 Q63 28 61 41 L54 39 Q56 29 55 22 Z" fill="rgb(205,32,44)"/></g>'+
  '<path d="M2 15 Q31 3 60 15 L60 25 Q31 13 2 25 Z" fill="rgb(222,40,52)"/><path d="M2 15 Q31 3 60 15 L60 17.500 Q31 5.500 2 17.500 Z" fill="rgb(244,104,110)"/>'+
  '<rect x="55.500" y="14" width="7" height="12" rx="3" fill="rgb(165,18,30)"/>'+
  '<circle cx="31" cy="14" r="6.500" fill="rgb(255,250,240)"/><path d="M31 9.800 V18.200 M28 12.600 H34" stroke="rgb(214,148,22)" stroke-width="2" stroke-linecap="round"/></svg>';
function fstSwitchHtml_(){
  var on=fstOn_();
  return '<label class="f">'+esc(fst_('look'))+'</label>'+
    '<div class="seg" data-fstseg>'+
      '<button data-fst-set="1" class="'+(on?'on':'')+'" aria-pressed="'+(on?'true':'false')+'">'+esc(xmasTx_('on'))+'</button>'+
      '<button data-fst-set="0" class="'+(on?'':'on')+'" aria-pressed="'+(on?'false':'true')+'">'+esc(xmasTx_('off'))+'</button>'+
    '</div><div class="hint">'+esc(fst_('hint'))+'</div>';
}
function fstApply_(){
  var b=document.body, on=fstOn_() && !!S.me; if(!b) return;
  b.classList.toggle('fasting', on);
  var tag=document.getElementById('fstTag'), hd=document.querySelector('header');
  if(!on){ if(tag) tag.parentNode.removeChild(tag); clearTimeout(_fst.t); _fst.t=_fst.run=0; fstGone_(); return; }
  if(!tag && hd){
    tag=document.createElement('button'); tag.type='button'; tag.id='fstTag';
    tag.onclick=function(){ gpTap(); if(!nyStill_()){ fstGone_(); fstRun_(); } };
    hd.appendChild(tag);
  }
  if(tag){
    var f=S.fast, w=f && f.state==='running' && f.day>0 ? fst_('day',{n:f.day}) : fst_('month');
    if(tag.getAttribute('data-w')!==w){ tag.setAttribute('data-w', w); tag.textContent=w; tag.setAttribute('aria-label', w+'. '+fst_('tap')); }
  }
  if(!_fst.t && !_fst.el) fstNext_(true);
}
document.addEventListener('click', function(e){
  var b=e.target && e.target.closest ? e.target.closest('[data-fst-set]') : null; if(!b) return;
  if(b.getAttribute('data-fst-set')==='1') lsDel('gp-fast-off'); else lsSet('gp-fast-off','1');
  gpTap(); xmasApply_(); render();
});

/* ---------- something cruising across ---------- */
var _fst={ t:0, run:0, el:null, it:null, p:null };
function fstCount_(add){
  var c={}; try { c=JSON.parse(lsGet('gp-fast-flew')||'{}')||{}; } catch(e){}
  if(c.d!==todayStr()) c={ d:todayStr(), n:0 };
  if(add){ c.n++; lsSet('gp-fast-flew', JSON.stringify(c)); }
  return c.n;
}
/* a run: the next one sets off as soon as the last is sliced, tapped or gone */
function fstRun_(){ _fst.run=FST_RUN[0]-1+Math.floor(Math.random()*(FST_RUN[1]-FST_RUN[0]+1)); fstFly_(); }
function fstBusy_(){ var a=document.activeElement; return document.hidden || !S.me || S.bellOpen || S.menuOpen || (a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)) || !!document.querySelector('#findRoot, #askRoot, .gtSheet, .schedSheet, body.chtOn'); }   // never over someone typing, a menu or a sheet
function fstNext_(first){
  clearTimeout(_fst.t); _fst.t=0;
  if(_fst.run>0 && fstOn_() && !nyStill_()){ _fst.run--; _fst.t=setTimeout(function(){ _fst.t=0; if(fstBusy_()){ _fst.run=0; fstNext_(); } else fstFly_(); }, FST_GAP_MS); return; }
  if((navigator.webdriver && !(S && S.fstMs)) || !fstOn_() || nyStill_() || fstCount_()>=FST_DAY) return;
  var r=first ? FST_FIRST : FST_EVERY;
  _fst.t=setTimeout(function(){
    _fst.t=0; if(!fstOn_()) return;
    if(fstBusy_()) fstNext_(); else { fstCount_(true); fstRun_(); }
  }, (S && S.fstMs) || (r[0]+Math.random()*(r[1]-r[0])));
}
function fstFly_(key){
  if(_fst.el) return; clearTimeout(_fst.t); _fst.t=0;
  var all=FST_GOOD.concat(FST_BAD), good=key ? FST_GOOD.some(function(g){ return g[0]===key; }) : Math.random()<.3, from=good ? FST_GOOD : FST_BAD;
  var it=key ? all.filter(function(g){ return g[0]===key; })[0] : from[Math.floor(Math.random()*from.length)];
  var b=document.createElement('button'); b.type='button'; b.id='fstFly'; b.className=good ? 'good' : 'bad'; b.setAttribute('data-noptr','1'); b.setAttribute('aria-label', fst_(it[0]));
  b.innerHTML='<span class="fstBob"><span class="fstPic">'+it[1]+'</span>'+(good ? '' : '<small>'+esc(fst_(it[0]))+'</small>')+'</span>';
  b.style.top=Math.round(window.innerHeight*(.24+Math.random()*.38))+'px'; if(Math.random()<.5) b.classList.add('rtl');
  b.style.animationDuration=Math.round((S && S.fstCrossMs) || FST_CROSS_MS[0]+Math.random()*(FST_CROSS_MS[1]-FST_CROSS_MS[0]))+'ms';
  b.addEventListener('animationend', function(e){ if(e.target===b){ fstGone_(); fstNext_(); } });
  b.onclick=function(e){ e.preventDefault(); e.stopPropagation(); if(_fst.el!==b) return;
    if(good) fstHit_(false); else if(e.detail===0) fstHit_(true, 0);   // from a keyboard there is no swipe
    else { gpTap(); fstWord_(fst_('swipe')); } };
  document.body.appendChild(b); _fst.el=b; _fst.it={ k:it[0], pic:it[1], c:it[2]||'255,206,84', good:good };
  ['touchstart','touchmove','touchend','mousedown','mousemove','mouseup'].forEach(function(n){ document.addEventListener(n, fstMove_, { capture:true, passive:true }); });
}
function fstGone_(){
  var b=_fst.el; _fst.el=null; _fst.p=null; if(!b) return;
  ['touchstart','touchmove','touchend','mousedown','mousemove','mouseup'].forEach(function(n){ document.removeEventListener(n, fstMove_, { capture:true }); });
  if(b.parentNode) b.parentNode.removeChild(b);
}
function fstAt_(){ var r=_fst.el.querySelector('.fstPic').getBoundingClientRect(); return { x:r.left+r.width/2, y:r.top+r.height/2 }; }
/* A finger (or a held mouse) that goes through it slices it, wherever it set off. Scrolling the page past a good one is not a slice: that one must be
   crossed sideways, or from right beside it. */
function fstMove_(e){
  if(!_fst.el) return; var q=e.touches ? e.touches[0] : e, t=e.type;
  if(t==='touchend' || t==='mouseup'){ _fst.p=null; return; }
  if(t==='touchstart' || t==='mousedown'){ if(!q || (e.touches && e.touches.length>1)){ _fst.p=null; return; } var c0=fstAt_(); _fst.p={ x:q.clientX, y:q.clientY, sx:q.clientX, sy:q.clientY, way:0, near:Math.hypot(q.clientX-c0.x, q.clientY-c0.y)<80 }; return; }
  var p=_fst.p; if(!p || (t==='mousemove' && !(e.buttons&1))) return;
  var x0=p.x, y0=p.y, dx=q.clientX-x0, dy=q.clientY-y0, d=Math.hypot(dx, dy); if(d<1) return;
  p.x=q.clientX; p.y=q.clientY; p.way+=d; if(p.way<22) return;
  var c=fstAt_(), k=Math.max(0, Math.min(1, ((c.x-x0)*dx+(c.y-y0)*dy)/(d*d))), m=Math.hypot(c.x-x0-dx*k, c.y-y0-dy*k), side=Math.abs(p.x-p.sx)>Math.abs(p.y-p.sy);
  if(m>(_fst.it.good ? 22 : 34) || (_fst.it.good && !p.near && !side)) return;
  fstHit_(true, Math.atan2(p.y-p.sy, p.x-p.sx));
}
function fstWord_(txt){
  var o=document.querySelector('#fstFly .fstSay'), b=_fst.el; if(o) o.parentNode.removeChild(o); if(!b) return;
  o=document.createElement('em'); o.className='fstSay'; o.textContent=txt; b.querySelector('.fstBob').appendChild(o);
}
function fstHit_(sliced, ang){
  var it=_fst.it, c=fstAt_(), oops=sliced && it.good, r, say; fstGone_(); gpTap(oops ? 40 : 12);
  if(sliced) fstHalves_(it, c, ang||0); else fstBits_(c, '255,206,84', 14);
  if(!sliced && it.k==='bible'){ r=FST_REFS[Math.floor(Math.random()*FST_REFS.length)]; say=fst_('gBible',{ ref:r[LANG==='km' ? 1 : 0]+' '+r[2] }); }
  else say=oops ? fst_('oops') : sliced ? fst_('cut',{ x:fst_(it.k) }) : fst_(it.k==='cross' ? 'gCross' : 'gPray');
  fstNext_();
  var F=gameOn_() && S.game && S.game.ok && S.game.swipe;
  if(!F || !S.auth || !S.auth.user || S.bootStale || S.offlineSince || (!oops && !(F.left>0))){ showMsg(say); return; }
  run('fastSwipe',[S.auth.user,S.auth.pin,oops ? 'oops' : 'good'],function(d){
    if(d && d.ok && d.game && d.game.ok) S.game=d.game;
    if(d && d.ok && d.pts){ gamePop_(d.pts, c.x, c.y); showMsg(say+' '+fst_(d.pts>0 ? 'plus' : 'minus',{ n:Math.abs(d.pts) })); holRefresh_(); } else showMsg(say);
  },function(){ showMsg(say); });
}
function fstLayer_(ms){ var w=document.createElement('div'); w.className='fstLayer'; w.setAttribute('aria-hidden','true'); document.body.appendChild(w); setTimeout(function(){ if(w.parentNode) w.parentNode.removeChild(w); }, ms); return w; }
/* two halves, cut along the swipe, falling apart; a white line where the blade went; a splash in its colour */
function fstHalves_(it, c, ang){
  var w=fstLayer_(1200), deg=ang*180/Math.PI;
  [-1,1].forEach(function(s){
    var h=document.createElement('div'); h.className='fstHalf'; h.style.left=c.x+'px'; h.style.top=c.y+'px';
    h.innerHTML='<div class="fstClip '+(s<0 ? 'a' : 'b')+'" style="transform:rotate('+deg+'deg)"><div style="transform:rotate('+(-deg)+'deg)"><span class="fstPic">'+it.pic+'</span></div></div>';
    w.appendChild(h); var nx=-Math.sin(ang)*s, ny=Math.cos(ang)*s;
    if(h.animate) h.animate([{ transform:'translate(0,0)' },{ transform:'translate('+nx*46+'px,'+(ny*46-22)+'px) rotate('+s*26+'deg)', offset:.3, easing:'ease-in' },{ transform:'translate('+nx*84+'px,'+(ny*60+360)+'px) rotate('+s*120+'deg)', opacity:.2 }], { duration:1000, easing:'ease-out', fill:'forwards' });
  });
  var l=document.createElement('i'); l.className='fstBlade'; l.style.left=c.x+'px'; l.style.top=c.y+'px'; l.style.transform='rotate('+deg+'deg)'; w.appendChild(l);
  fstBits_(c, it.c, 12);
}
function fstBits_(c, col, n){
  var w=fstLayer_(900); for(var i=0;i<n;i++){ var a=i/n*6.283+Math.random()*.4, d=34+Math.random()*54, z=5+Math.random()*7, b=document.createElement('i'); b.className='fstBit';
    b.style.cssText='left:'+c.x+'px;top:'+c.y+'px;width:'+z+'px;height:'+z+'px;background:rgb('+col+')'; w.appendChild(b);
    if(b.animate) b.animate([{ transform:'translate(0,0) scale(1)', opacity:1 },{ transform:'translate('+Math.cos(a)*d+'px,'+(Math.sin(a)*d+26)+'px) scale(.3)', opacity:0 }], { duration:650+Math.random()*200, easing:'ease-out', fill:'forwards' }); }
}
try{ xmasApply_(); }catch(e){}
