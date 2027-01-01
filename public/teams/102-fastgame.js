/* ==================== The fasting look, and Bible Workout (1 Jan 2027) ====================
   Uriah: "change the theme from New Year's to fasting … a little fruit ninja kind of game … cut cheeseburgers and soda pop and unhealthy things for
   points … occasionally a Bible … swipe the bad things and poke the good things … Bible workout".
   - The look (BW_FROM to BW_TO, this phone's date, every year): a small sign hung under the header — the way into the game; the day of our fast on
     it while the campus's fast runs (S.fast) —, a ninja headband on my photo and the team's faces, and a soft dawn behind the page. The same
     On / Off switch beside light / dark as Christmas and New Year (gp-fast-off). Not under a test browser unless gp-fast-test is set.
   - The game: one layer over the app (#bwRoot) with one canvas, never drawn by render(). Junk food is tossed up: a swipe cuts it. A Bible, praying hands
     or water is tossed up with it: a tap takes it (hands give a heart back, water two more seconds); cutting one costs a heart. 40 seconds, three
     hearts. Letting something fall costs nothing.
   - Points are the server's (swipeDone in api.js): a round of BW_MIN or more, three a day. Without them (offline, a student, a preview) it is just a game.
   - Every Bible shows a reference (never its words), and the end offers to open one. It never tells anyone to stop eating; the care line stays.
   Words {en, km}; the Khmer is a draft. */
var BW_FROM='01-01', BW_TO='01-31', BW_MIN=100, BW_SECS=40, BW_HEARTS=3;
var BW_TX={
  name:{en:'Bible Workout',km:'ហាត់ប្រាណព្រះគម្ពីរ'}, kick:{en:'Fasting month',km:'ខែតមអាហារ'},
  day:{en:'Fast · day {n}',km:'តម · ថ្ងៃទី {n}'}, ourFast:{en:'Our fast: day {n} of {m}',km:'ការតមរបស់យើង៖ ថ្ងៃទី {n} នៃ {m}'}, open:{en:'Open it',km:'បើកមើល'},
  look:{en:'Fasting look',km:'រូបរាងខែតមអាហារ'}, hint:{en:'A ninja headband and a little game under the header, until the end of January.',km:'ក្រណាត់ចងក្បាលនីនចា និងល្បែងតូចមួយនៅក្រោមក្បាលទំព័រ រហូតដល់ចុងខែមករា។'},
  tap:{en:'Play Bible Workout',km:'លេងហាត់ប្រាណព្រះគម្ពីរ'},
  swipe:{en:'Swipe the junk food',km:'អូសកាត់អាហារឥតប្រយោជន៍'}, poke:{en:'Poke the good things',km:'ចុចលើរបស់ល្អ'},
  pokeH:{en:'🙏 gives a heart back. 💧 gives two more seconds. Cut a good one and you lose a heart.',km:'🙏 ឲ្យបេះដូងមួយវិញ។ 💧 ឲ្យពីរវិនាទីទៀត។ បើកាត់របស់ល្អ អ្នកបាត់បេះដូងមួយ។'},
  go:{en:'Start',km:'ចាប់ផ្ដើម'}, ready:{en:'Go!',km:'ចាប់ផ្ដើម!'}, close:{en:'Close',km:'បិទ'}, best:{en:'Your best: {n}',km:'ពិន្ទុខ្ពស់បំផុតរបស់អ្នក៖ {n}'},
  care:{en:'Only a game. Not well, pregnant or nursing? Fast from something other than food.',km:'គ្រាន់តែជាល្បែង។ បើមិនស្រួលខ្លួន មានផ្ទៃពោះ ឬបំបៅកូន សូមតមអ្វីផ្សេងក្រៅពីអាហារ។'},
  combo:{en:'{n} in one swipe! +{p}',km:'{n} ក្នុងមួយអូស! +{p}'}, ouch:{en:'Poke it, don’t cut it!',km:'ចុច កុំកាត់!'}, sw:{en:'Swipe it!',km:'អូសកាត់!'}, heart:{en:'Heart back',km:'បានបេះដូងវិញ'}, secs:{en:'+2 seconds',km:'+2 វិនាទី'},
  up:{en:'Time!',km:'អស់ពេល!'}, out:{en:'Out of hearts',km:'អស់បេះដូងហើយ'}, newBest:{en:'A new best!',km:'ពិន្ទុខ្ពស់ថ្មី!'},
  cut:{en:'cut',km:'បានកាត់'}, reps:{en:'Bible reps',km:'ចុចព្រះគម្ពីរ'}, most:{en:'best swipe',km:'អូសល្អបំផុត'},
  won:{en:'+{n} points on the board',km:'+{n} ពិន្ទុលើតារាង'}, left:{en:'{n} more rounds today can earn points',km:'ថ្ងៃនេះនៅ {n} ជុំទៀតអាចបានពិន្ទុ'}, left1:{en:'One more round today can earn points',km:'ថ្ងៃនេះនៅមួយជុំទៀតអាចបានពិន្ទុ'},
  less:{en:'Score {n} or more to earn points',km:'ត្រូវបាន {n} ឡើងទៅ ទើបបានពិន្ទុ'}, cap:{en:'That’s all the points for today. Play on for fun.',km:'អស់ពិន្ទុសម្រាប់ថ្ងៃនេះហើយ។ អាចលេងបន្តដើម្បីសប្បាយបាន។'},
  noNet:{en:'No connection, so no points for this round.',km:'គ្មានអ៊ីនធឺណិត ដូច្នេះជុំនេះគ្មានពិន្ទុទេ។'}, top:{en:'Best this month',km:'ខ្ពស់បំផុតខែនេះ'},
  read:{en:'Now a real rep: read {ref}',km:'ឥឡូវហាត់ពិតៗ៖ អាន {ref}'}, again:{en:'Play again',km:'លេងម្ដងទៀត'}, done:{en:'Done',km:'រួចរាល់'},
  row:{en:'Bible Workout',km:'ហាត់ប្រាណព្រះគម្ពីរ'}, rowHow:{en:'{n} for a round of {k} or more, up to {m} a day',km:'{n} សម្រាប់ជុំដែលបាន {k} ឡើងទៅ រហូតដល់ {m} ដងក្នុងមួយថ្ងៃ'}
};
function bw_(k, v){ var x=BW_TX[k], s=(typeof LANG!=='undefined' && LANG==='km') ? x.km : x.en; Object.keys(v||{}).forEach(function(i){ s=s.split('{'+i+'}').join(v[i]); }); return s; }
/* references only: the food of God's word, and fasting */
var BW_REFS=[['MAT',4,'4'],['MAT',6,'16–18'],['ISA',58,'6'],['JOL',2,'12'],['EST',4,'16'],['DAN',10,'3'],['ACT',13,'2'],['PSA',34,'8'],['JHN',6,'35'],['JHN',4,'34'],['PSA',63,'1'],['MAT',5,'6']];
var BW_BOOKS={ MAT:['Matthew','ម៉ាថាយ'], ISA:['Isaiah','អេសាយ'], JOL:['Joel','យ៉ូអែល'], EST:['Esther','នាងអេសធើរ'], DAN:['Daniel','ដានីយ៉ែល'], ACT:['Acts','កិច្ចការ'], PSA:['Psalm','ទំនុកតម្កើង'], JHN:['John','យ៉ូហាន'] };
function bwRef_(r){ return BW_BOOKS[r[0]][(typeof LANG!=='undefined' && LANG==='km') ? 1 : 0]+' '+r[1]+':'+r[2]; }

/* ---------- the look ---------- */
function bwSeason_(){
  if(navigator.webdriver && !lsGet('gp-fast-test')) return false;
  var md=String(todayStr()).slice(5,10); return md>=BW_FROM && md<=BW_TO;
}
function bwOn_(){ return bwSeason_() && lsGet('gp-fast-off')!=='1'; }
function bwFastDay_(){ var f=S.fast; return f && f.state==='running' && f.day>0 ? f : null; }
var BW_BAND='<svg class="bwBand" viewBox="0 0 76 44" aria-hidden="true">'+
  '<g class="bwTails"><path d="M59 17 Q69 20 74 31 L67 33 Q64 25 57 22 Z" fill="rgb(180,24,36)"/><path d="M59 18 Q63 28 61 41 L54 39 Q56 29 55 22 Z" fill="rgb(205,32,44)"/></g>'+
  '<path d="M2 15 Q31 3 60 15 L60 25 Q31 13 2 25 Z" fill="rgb(222,40,52)"/><path d="M2 15 Q31 3 60 15 L60 17.500 Q31 5.500 2 17.500 Z" fill="rgb(244,104,110)"/>'+
  '<rect x="55.500" y="14" width="7" height="12" rx="3" fill="rgb(165,18,30)"/>'+
  '<circle cx="31" cy="14" r="6.500" fill="rgb(255,250,240)"/><path d="M31 9.800 V18.200 M28 12.600 H34" stroke="rgb(214,148,22)" stroke-width="2" stroke-linecap="round"/></svg>';
function bwSwitchHtml_(){
  var on=bwOn_();
  return '<label class="f">'+esc(bw_('look'))+'</label>'+
    '<div class="seg" data-bwseg>'+
      '<button data-bw-set="1" class="'+(on?'on':'')+'" aria-pressed="'+(on?'true':'false')+'">'+esc(xmasTx_('on'))+'</button>'+
      '<button data-bw-set="0" class="'+(on?'':'on')+'" aria-pressed="'+(on?'false':'true')+'">'+esc(xmasTx_('off'))+'</button>'+
    '</div><div class="hint">'+esc(bw_('hint'))+'</div>';
}
function bwApply_(){
  var b=document.body, on=bwOn_() && !!S.me; if(!b) return;
  b.classList.toggle('fasting', on);
  var tag=document.getElementById('bwTag'), hd=document.querySelector('header');
  if(!on){ if(tag) tag.parentNode.removeChild(tag); return; }
  if(!tag && hd){
    tag=document.createElement('button'); tag.type='button'; tag.id='bwTag';
    tag.onclick=function(){ gpTap(); bwOpen_(); };
    hd.appendChild(tag);
  }
  if(!tag) return;
  var f=bwFastDay_(), w=f ? bw_('day',{n:f.day}) : bw_('name');
  if(tag.getAttribute('data-w')!==w){ tag.setAttribute('data-w', w); tag.innerHTML='<i aria-hidden="true">🍔</i><b>'+esc(w)+'</b><i aria-hidden="true">📖</i>'; }
  tag.setAttribute('aria-label', (f ? w+'. ' : '')+bw_('tap'));
}
document.addEventListener('click', function(e){
  var b=e.target && e.target.closest ? e.target.closest('[data-bw-set]') : null; if(!b) return;
  if(b.getAttribute('data-bw-set')==='1') lsDel('gp-fast-off'); else lsSet('gp-fast-off','1');
  gpTap(); xmasApply_(); render();
});

/* ---------- what is tossed up ---------- */
var BW_JUNK=[['🍔',[214,120,40]],['🥤',[150,60,40]],['🍟',[250,196,60]],['🍩',[240,120,170]],['🍕',[226,80,50]],['🌭',[222,140,60]],['🍫',[120,70,40]],['🍭',[236,90,160]],['🧁',[250,160,190]]];
var BW_GOOD=[{ k:'bible', n:20 },{ k:'pray', n:15, e:'🙏' },{ k:'water', n:15, e:'💧' }];
var _bw={ G:null, raf:0, last:0, img:{}, el:null, prev:null };
/* a picture of each, made once at this size: a cut shows two halves of it */
function bwImg_(k, r){
  var id=k+'|'+r; if(_bw.img[id]) return _bw.img[id];
  var d=Math.min(2, window.devicePixelRatio||1), s=Math.ceil(r*2.5), c=document.createElement('canvas'), g=c.getContext('2d');
  c.width=c.height=Math.ceil(s*d); g.setTransform(d,0,0,d,0,0); g.translate(s/2, s/2);
  if(k==='bible'){
    var w=r*1.3, h=r*1.62, rr=r*.14, box=function(x,y,W,H,q){ g.beginPath(); g.moveTo(x+q,y); g.arcTo(x+W,y,x+W,y+H,q); g.arcTo(x+W,y+H,x,y+H,q); g.arcTo(x,y+H,x,y,q); g.arcTo(x,y,x+W,y,q); g.closePath(); g.fill(); };
    g.fillStyle='rgb(70,30,20)'; box(-w/2, -h/2, w, h, rr);
    g.fillStyle='rgb(252,244,222)'; box(-w/2+r*.16, h/2-r*.27, w-r*.1, r*.19, r*.04);
    g.fillStyle='rgb(134,58,36)'; box(-w/2, -h/2, w, h-r*.3, rr);
    g.fillStyle='rgb(108,44,28)'; g.fillRect(-w/2+r*.1, -h/2, r*.1, h-r*.3);
    g.strokeStyle='rgb(255,206,84)'; g.lineCap='round'; g.lineWidth=r*.15; var cy=-r*.16;
    g.beginPath(); g.moveTo(r*.08, cy-r*.42); g.lineTo(r*.08, cy+r*.42); g.moveTo(-r*.18, cy-r*.14); g.lineTo(r*.34, cy-r*.14); g.stroke();
  } else {
    var e=k==='pray' ? '🙏' : k==='water' ? '💧' : k;
    g.font=Math.round(r*1.66)+'px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif'; g.textAlign='center'; g.textBaseline='middle'; g.fillStyle='white'; g.fillText(e, 0, r*.1);
  }
  return (_bw.img[id]={ c:c, s:s });
}
function bwR_(){ return Math.round(Math.max(30, Math.min(48, Math.min(window.innerWidth*.1, window.innerHeight*.07)))); }

/* ---------- the layer: the start, the round, the end ---------- */
function bwOpen_(){
  if(_bw.el) return;
  var w=document.createElement('div'); w.id='bwRoot'; w.setAttribute('role','dialog'); w.setAttribute('aria-modal','true'); w.setAttribute('aria-label', bw_('name')); w.setAttribute('data-noptr','1');
  w.innerHTML='<canvas id="bwSky" aria-hidden="true"></canvas>'+
    '<div id="bwHud" hidden><b id="bwScore">0</b><span id="bwTime"><i></i></span><span id="bwHearts"></span></div>'+
    '<button type="button" id="bwX" aria-label="'+esc(bw_('close'))+'">✕</button><div id="bwCard"></div>';
  _bw.prev=document.activeElement; document.body.appendChild(w); _bw.el=w; document.documentElement.classList.add('bwUp');
  document.getElementById('bwX').onclick=bwClose_;
  document.addEventListener('keydown', bwKey_, true);
  bwBind_(document.getElementById('bwSky')); bwStart_();
}
function bwClose_(){
  if(!_bw.el) return;
  cancelAnimationFrame(_bw.raf); _bw.raf=0; _bw.G=null; _bw.img={};
  _bw.el.parentNode.removeChild(_bw.el); _bw.el=null; document.documentElement.classList.remove('bwUp');
  document.removeEventListener('keydown', bwKey_, true);
  if(_bw.prev && _bw.prev.focus && document.contains(_bw.prev)) try{ _bw.prev.focus({ preventScroll:true }); }catch(e){}
}
function bwKey_(e){ if(e.key==='Escape'){ e.preventDefault(); e.stopPropagation(); bwClose_(); } }
function bwCard_(h){ var c=document.getElementById('bwCard'); c.innerHTML=h; c.hidden=!h; c.scrollTop=0; }
function bwSwipe_(){ return gameOn_() && S.game && S.game.ok && S.game.swipe || null; }
function bwStart_(){
  var f=bwFastDay_(), P=bwSwipe_(), g=document.createElement('canvas'), bi=bwImg_('bible', 22);
  g.width=bi.c.width; g.height=bi.c.height; g.style.width=g.style.height=bi.s+'px'; g.getContext('2d').drawImage(bi.c, 0, 0);
  bwCard_('<small class="bwKick">'+esc(bw_('kick'))+'</small><h2>'+esc(bw_('name'))+'</h2>'+
    (f ? '<button type="button" class="bwFast" id="bwFast"><span>'+esc(bw_('ourFast',{n:f.day, m:f.days}))+'</span><b>'+esc(bw_('open'))+' ›</b></button>' : '')+
    '<div class="bwHow"><div class="bad"><span>🍔🥤🍟🍩</span><b>'+esc(bw_('swipe'))+'</b></div><div class="good"><span><em id="bwBib"></em>🙏💧</span><b>'+esc(bw_('poke'))+'</b></div></div>'+
    '<p>'+esc(bw_('pokeH'))+'</p><button type="button" class="bwGo" id="bwGo">'+esc(bw_('go'))+'</button>'+
    (P && P.best ? '<p class="bwBest">'+esc(bw_('best',{n:P.best}))+'</p>' : '')+'<p class="bwCare">'+esc(bw_('care'))+'</p>');
  document.getElementById('bwBib').appendChild(g);
  document.getElementById('bwGo').onclick=function(){ gpTap(); bwPlay_(); };
  var fb=document.getElementById('bwFast'); if(fb) fb.onclick=function(){ gpTap(); bwClose_(); icpOpen_('fast'); };
  document.getElementById('bwGo').focus({ preventScroll:true });
}
function bwPlay_(){
  bwCard_(''); document.getElementById('bwHud').hidden=false;
  _bw.G={ t:(S && S.bwSecs) || BW_SECS, all:(S && S.bwSecs) || BW_SECS, run:0, score:0, hearts:BW_HEARTS, cut:0, reps:0, most:0, items:[], halves:[], bits:[], spots:[], words:[], ends:{}, next:.5, dry:0, refs:BW_REFS.slice(), got:[], over:0, shake:0, flash:0 };
  bwWord_(window.innerWidth/2, window.innerHeight*.42, bw_('ready'), 44); bwHud_();
  _bw.last=0; cancelAnimationFrame(_bw.raf); _bw.raf=requestAnimationFrame(bwStep_);
}
function bwHud_(){
  var G=_bw.G, s=document.getElementById('bwScore'), h=document.getElementById('bwHearts'); if(!G || !s) return;
  s.textContent=G.score; var t='❤️'.repeat(G.hearts)+'🖤'.repeat(BW_HEARTS-G.hearts); if(h.textContent!==t) h.textContent=t;
}
function bwWord_(x, y, txt, size, bad){ _bw.G.words.push({ x:Math.max(80, Math.min(window.innerWidth-80, x)), y:Math.max(110, y), t:txt, s:size||20, age:0, bad:!!bad }); }
function bwToss_(good){
  var G=_bw.G, W=window.innerWidth, H=window.innerHeight, r=bwR_(), T=1.9+Math.random()*.5, A=H*(.5+Math.random()*.28), x=W*(.14+Math.random()*.72);
  var it={ x:x, y:H+r, vx:(W/2-x)*(.1+Math.random()*.45)/T, vy:-4*A/T, g:8*A/(T*T), r:r, a:(Math.random()-.5)*.6, va:(Math.random()-.5)*(good ? 1.2 : 4), age:0 };
  if(good){ var q=Math.random(); it.good=BW_GOOD[q<.6 ? 0 : q<.8 ? 1 : 2]; it.k=it.good.k; } else { it.j=BW_JUNK[Math.floor(Math.random()*BW_JUNK.length)]; it.k=it.j[0]; }
  G.items.push(it); return it;
}
function bwBits_(x, y, c, n, v){ for(var i=0;i<n;i++){ var a=Math.random()*6.283, k=v*(.3+Math.random()); _bw.G.bits.push({ x:x, y:y, vx:Math.cos(a)*k, vy:Math.sin(a)*k-60, r:2+Math.random()*4, c:c, age:0, life:.5+Math.random()*.5 }); } }

/* ---------- swiping and poking ---------- */
function bwBind_(cv){
  cv.addEventListener('pointerdown', function(e){
    var G=_bw.G; if(!G || G.over) return; e.preventDefault(); try{ cv.setPointerCapture(e.pointerId); }catch(x){}
    G.ends[e.pointerId]={ pts:[{ x:e.clientX, y:e.clientY, t:0 }], way:0, n:0, x:e.clientX, y:e.clientY };
    var hit=bwAt_(e.clientX, e.clientY, function(i){ return i.good; }, 1.3); if(hit) bwPoke_(hit);
  });
  cv.addEventListener('pointermove', function(e){
    var G=_bw.G, s=G && G.ends[e.pointerId]; if(!s || G.over || s.up) return; e.preventDefault();
    (e.getCoalescedEvents && e.getCoalescedEvents().length ? e.getCoalescedEvents() : [e]).forEach(function(p){ bwMove_(s, p.clientX, p.clientY); });
  });
  ['pointerup','pointercancel'].forEach(function(n){ cv.addEventListener(n, function(e){
    var G=_bw.G, s=G && G.ends[e.pointerId]; if(!s || s.up) return; s.up=true;
    if(s.n>=3){ var p=s.n*5; G.score+=p; G.most=Math.max(G.most, s.n); bwWord_(s.x, s.y-40, bw_('combo',{n:s.n, p:p}), 26); bwHud_(); }
    else { G.most=Math.max(G.most, s.n); if(n==='pointerup' && s.way<12 && !G.over && bwAt_(s.x, s.y, function(i){ return i.j; }, 1)) bwWord_(s.x, s.y-46, bw_('sw'), 20); }
  }); });
}
function bwAt_(x, y, want, k){ var b=null, bd=1e9; _bw.G.items.forEach(function(i){ var d=Math.hypot(i.x-x, i.y-y); if(want(i) && d<i.r*k && d<bd){ b=i; bd=d; } }); return b; }
function bwMove_(s, x, y){
  var G=_bw.G, dx=x-s.x, dy=y-s.y, d=Math.hypot(dx, dy); if(d<2) return;
  var x0=s.x, y0=s.y; s.way+=d; s.x=x; s.y=y; s.pts.push({ x:x, y:y, t:0 }); if(s.pts.length>24) s.pts.shift();
  if(s.way<14) return;
  G.items.slice().forEach(function(i){
    var q=Math.max(0, Math.min(1, ((i.x-x0)*dx+(i.y-y0)*dy)/(d*d))), m=Math.hypot(i.x-x0-dx*q, i.y-y0-dy*q);
    if(m<i.r*(i.good ? .6 : .88)) bwCut_(i, Math.atan2(dy, dx), s);
  });
}
function bwDrop_(i){ var l=_bw.G.items, n=l.indexOf(i); if(n>-1) l.splice(n,1); }
function bwCut_(i, ang, s){
  var G=_bw.G; if(G.over) return; bwDrop_(i);
  if(i.good){ G.hearts--; G.shake=.4; G.flash=.35; gpTap(40); bwWord_(i.x, i.y-30, bw_('ouch'), 24, true); bwBits_(i.x, i.y, [255,90,90], 14, 180); bwHud_(); if(G.hearts<=0) bwOver_('out'); return; }
  G.cut++; G.score+=10; s.n++; gpTap(8);
  [-1,1].forEach(function(k){ G.halves.push({ k:i.k, r:i.r, x:i.x, y:i.y, a:i.a, cut:ang-i.a, side:k, vx:i.vx-Math.sin(ang)*k*90, vy:Math.min(i.vy*.4, 40)+Math.cos(ang)*k*90-60, va:k*3, g:i.g*1.1 }); });
  bwBits_(i.x, i.y, i.j[1], 12, 210);
  G.spots.push({ x:i.x, y:i.y, c:i.j[1], r:i.r*(.7+Math.random()*.5), s:Math.random()*6, age:0 }); if(G.spots.length>14) G.spots.shift();
  bwHud_();
}
function bwPoke_(i){
  var G=_bw.G, y=i.y-i.r-14; if(G.over) return; bwDrop_(i); G.score+=i.good.n; gpTap(14); bwBits_(i.x, i.y, [255,214,102], 18, 190);
  if(i.k==='bible'){ G.reps++; if(!G.refs.length) G.refs=BW_REFS.slice(); var r=G.refs.splice(Math.floor(Math.random()*G.refs.length),1)[0]; G.got.push(r); bwWord_(i.x, y, bwRef_(r), 23); }
  else if(i.k==='pray' && G.hearts<BW_HEARTS){ G.hearts++; bwWord_(i.x, y, '❤️ '+bw_('heart'), 22); }
  else if(i.k==='water'){ G.t+=2; bwWord_(i.x, y, bw_('secs'), 22); }
  else bwWord_(i.x, y, '+'+i.good.n, 24);
  bwHud_();
}
function bwOver_(why){ var G=_bw.G; if(!G || G.over) return; G.over=1.1; G.why=why; bwWord_(window.innerWidth/2, window.innerHeight*.42, bw_(why), 36, why==='out'); }

/* ---------- one frame ---------- */
function bwStep_(now){
  _bw.raf=0; var G=_bw.G, cv=document.getElementById('bwSky'); if(!G || !cv) return;
  var W=window.innerWidth, H=window.innerHeight, D=Math.min(2, window.devicePixelRatio||1), g=cv.getContext('2d');
  if(cv.width!==Math.round(W*D) || cv.height!==Math.round(H*D)){ cv.width=Math.round(W*D); cv.height=Math.round(H*D); }
  var dt=Math.min(.034, _bw.last ? (now-_bw.last)/1000 : .016); _bw.last=now;
  if(!G.over){
    G.t-=dt; G.run+=dt; G.next-=dt;
    if(G.next<=0 && !(S && S.bwHold)){
      var n=G.run<7 ? 1+(Math.random()<.4) : G.run<18 ? 2+(Math.random()<.4) : 2+Math.floor(Math.random()*3), good=G.dry>=2 || Math.random()<.3;
      G.dry=good ? 0 : G.dry+1; for(var z=0; z<n; z++) bwToss_(false); if(good && G.run>1) bwToss_(true);
      G.next=Math.max(.75, 1.35-G.run*.016)+Math.random()*.25;
    }
    if(G.t<=0) bwOver_('up');
  } else { G.over-=dt; if(G.over<=0){ bwEnd_(); return; } }
  var tb=document.querySelector('#bwTime i'); if(tb) tb.style.transform='scaleX('+Math.max(0, Math.min(1, G.t/G.all)).toFixed(3)+')';
  G.shake=Math.max(0, G.shake-dt); G.flash=Math.max(0, G.flash-dt);
  g.setTransform(D,0,0,D,0,0); g.clearRect(0,0,W,H);
  if(G.shake && !nyStill_()) g.translate((Math.random()-.5)*14*G.shake/.4, (Math.random()-.5)*14*G.shake/.4);
  G.spots=G.spots.filter(function(p){ p.age+=dt; if(p.age>2.6) return false; g.globalAlpha=.3*(1-p.age/2.6); g.fillStyle='rgb('+p.c+')';
    g.beginPath(); g.arc(p.x,p.y,p.r,0,6.3); g.fill(); for(var i=0;i<6;i++){ var a=p.s+i*1.05, d=p.r*(1.15+.35*((i*7)%3)); g.beginPath(); g.arc(p.x+Math.cos(a)*d, p.y+Math.sin(a)*d, p.r*(.14+.07*(i%3)), 0, 6.3); g.fill(); } return true; });
  g.globalAlpha=1;
  G.items=G.items.filter(function(i){
    i.age+=dt; i.vy+=i.g*dt; i.x+=i.vx*dt; i.y+=i.vy*dt; i.a+=i.va*dt; if(i.good) i.a*=.985;
    if(i.y>H+i.r*2 && i.vy>0) return false;
    var m=bwImg_(i.k, i.r);
    if(i.good){ var p=1+.05*Math.sin(i.age*9); g.fillStyle='rgba(255,214,102,.2)'; g.beginPath(); g.arc(i.x,i.y,i.r*1.22*p,0,6.3); g.fill(); g.strokeStyle='rgb(255,214,102)'; g.lineWidth=3; g.stroke(); }
    g.save(); g.translate(i.x,i.y); g.rotate(i.a); g.drawImage(m.c, -m.s/2, -m.s/2, m.s, m.s); g.restore(); return true;
  });
  G.halves=G.halves.filter(function(h){
    h.vy+=h.g*dt; h.x+=h.vx*dt; h.y+=h.vy*dt; h.a+=h.va*dt; if(h.y>H+h.r*2) return false;
    var m=bwImg_(h.k, h.r), q=m.s; g.save(); g.translate(h.x,h.y); g.rotate(h.a); g.rotate(h.cut); g.beginPath(); g.rect(-q, h.side>0 ? 0 : -q, q*2, q); g.clip(); g.rotate(-h.cut); g.drawImage(m.c, -q/2, -q/2, q, q); g.restore(); return true;
  });
  G.bits=G.bits.filter(function(b){ b.age+=dt; if(b.age>b.life) return false; b.vy+=620*dt; b.x+=b.vx*dt; b.y+=b.vy*dt; g.globalAlpha=1-b.age/b.life; g.fillStyle='rgb('+b.c+')'; g.beginPath(); g.arc(b.x,b.y,b.r,0,6.3); g.fill(); return true; });
  g.globalAlpha=1; g.lineCap=g.lineJoin='round';
  Object.keys(G.ends).forEach(function(id){ var s=G.ends[id], P=s.pts; P.forEach(function(p){ p.t+=dt; }); while(P.length && P[0].t>.13) P.shift();
    for(var i=1;i<P.length;i++){ var k=i/P.length; g.strokeStyle='rgba(120,200,255,'+(.35*k)+')'; g.lineWidth=15*k; g.beginPath(); g.moveTo(P[i-1].x,P[i-1].y); g.lineTo(P[i].x,P[i].y); g.stroke(); }
    for(i=1;i<P.length;i++){ k=i/P.length; g.strokeStyle='white'; g.lineWidth=5.500*k; g.beginPath(); g.moveTo(P[i-1].x,P[i-1].y); g.lineTo(P[i].x,P[i].y); g.stroke(); }
    if(s.up && !P.length) delete G.ends[id]; });
  g.textAlign='center'; g.textBaseline='middle';
  G.words=G.words.filter(function(w){ w.age+=dt; if(w.age>1.15) return false; var q=Math.min(1, w.age/.12); g.globalAlpha=w.age>.8 ? (1.15-w.age)/.35 : 1;
    g.font='800 '+(w.s*(.6+.4*q)).toFixed(1)+'px "Hanken Grotesk","Kantumruy Pro",sans-serif'; var hw=g.measureText(w.t).width/2+10, x=Math.max(hw, Math.min(W-hw, w.x)), y=w.y-w.age*34;
    g.lineWidth=6; g.strokeStyle='rgba(16,12,40,.85)'; g.strokeText(w.t,x,y); g.fillStyle=w.bad ? 'rgb(255,140,140)' : 'rgb(255,226,130)'; g.fillText(w.t,x,y); return true; });
  g.globalAlpha=1;
  if(G.flash){ g.setTransform(D,0,0,D,0,0); g.fillStyle='rgba(255,60,60,'+(.28*G.flash/.35).toFixed(3)+')'; g.fillRect(0,0,W,H); }
  _bw.raf=requestAnimationFrame(bwStep_);
}

/* ---------- the end of a round ---------- */
function bwEnd_(){
  var G=_bw.G, ref=G.got.length ? G.got[G.got.length-1] : BW_REFS[Math.floor(Math.random()*BW_REFS.length)], P=bwSwipe_();
  _bw.G=null; var cv=document.getElementById('bwSky'); cv.getContext('2d').clearRect(0,0,cv.width,cv.height); document.getElementById('bwHud').hidden=true;
  var can=typeof bibOn_==='function' && bibOn_();
  bwCard_('<small class="bwKick">'+esc(bw_(G.why))+'</small><div class="bwBig" id="bwBig">'+G.score+'</div><div class="bwNew" id="bwNew" hidden>'+esc(bw_('newBest'))+'</div>'+
    '<div class="bwNums"><span><b>'+G.cut+'</b>'+esc(bw_('cut'))+'</span><span><b>'+G.reps+'</b>'+esc(bw_('reps'))+'</span><span><b>'+G.most+'</b>'+esc(bw_('most'))+'</span></div>'+
    '<p class="bwPts" id="bwPts" role="status"></p>'+
    (can ? '<button type="button" class="bwRead" id="bwRead">📖 '+esc(bw_('read',{ref:bwRef_(ref)}))+' ›</button>' : '<p class="bwPts">📖 '+esc(bw_('read',{ref:bwRef_(ref)}))+'</p>')+
    '<button type="button" class="bwGo" id="bwGo">'+esc(bw_('again'))+'</button><button type="button" class="bwDone" id="bwDone">'+esc(bw_('done'))+'</button><div id="bwTop"></div>');
  document.getElementById('bwGo').onclick=function(){ gpTap(); bwPlay_(); };
  document.getElementById('bwDone').onclick=bwClose_;
  if(can) document.getElementById('bwRead').onclick=function(){ gpTap(); bwClose_(); bibOpen_('read'); bibReadGo_(ref[0], ref[1]); };
  bwTop_(P);
  if(!P || !S.auth || !S.auth.user) return;
  if(S.bootStale || S.offlineSince){ bwSay_(bw_('noNet')); return; }
  if(!G.score){ bwSay_(bw_('less',{n:P.min||BW_MIN})); return; }
  run('swipeDone',[S.auth.user,S.auth.pin,G.score],function(d){
    if(!d || !d.ok){ bwSay_(d && d.err==='season' ? '' : bw_('noNet')); return; }
    if(d.game && d.game.ok) S.game=d.game;
    var N=bwSwipe_()||P, l=N.left;
    if(d.best){ var nb=document.getElementById('bwNew'); if(nb) nb.hidden=false; }
    bwSay_((d.pts ? '⭐ '+bw_('won',{n:d.pts})+(l ? ' · ' : '') : '')+(!l ? (d.pts ? '' : bw_('cap')) : G.score<(N.min||BW_MIN) ? bw_('less',{n:N.min||BW_MIN}) : l===1 ? bw_('left1') : bw_('left',{n:l})), !!d.pts);
    if(d.pts || d.best) gpConfetti(document.getElementById('bwBig'));
    bwTop_(N); holRefresh_();
  },function(){ bwSay_(bw_('noNet')); });
}
function bwSay_(x, good){ var p=document.getElementById('bwPts'); if(p){ p.textContent=x; p.classList.toggle('good', !!good); } }
function bwTop_(P){
  var el=document.getElementById('bwTop'); if(!el) return; var L=(P && P.top)||[];
  el.innerHTML=L.length<2 ? '' : '<h3>'+esc(bw_('top'))+'</h3>'+L.map(function(x, i){ return '<div class="bwTopRow'+(x.id===S.me.id ? ' me' : '')+'"><span>'+(['🥇','🥈','🥉'][i]||i+1)+'</span><b>'+esc(gamePerson_(x.id).name)+'</b><i>'+x.n+'</i></div>'; }).join('');
}
try{ xmasApply_(); }catch(e){}
