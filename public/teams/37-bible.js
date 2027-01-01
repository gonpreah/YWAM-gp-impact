/* ==================== The verse of the day (Dec 2026, Andrew) ====================
   "A small verse of the day … when you click on it, it'll pop up and show the verse with a cool, nice imagery … the same
   for everyone each day … everyone can comment in it … an encouragement for everyone to see live, and people can like it
   and react to it." Step 1 of the Bible section (reading plans and reading groups come next).
   - My Home: a slim strip above the dashboard card (votdStripHtml_, #votdStrip) — the reference and the first words.
   - The pop-up (#votdRoot, drawn by votdDraw_ without a render, so typing and scrolling are kept): soft glowing colour
     behind the verse (a different glow each day), the verse in the ESV once the site has its key (GP_ESV_KEY) — else in the Berean Standard Bible (public domain) — else the
     reference with "Read it in the Bible app"; reactions on the verse; the wall — everyone's encouragements, newest first,
     with reactions on each, and a box to write one. While it is open it asks again every VOTD_POLL_MS, so it is live.
   - Dec 2026 (Uriah): "show the verse … on that little thing … when you click on it … the boxes for today's Bible reading …
     to click off". The strip carries the verse itself: when the boot's copy has no words yet (nobody has opened it today),
     votdFill_ asks getVerseOfDay once, quietly, and puts them in. The pop-up shows today's reading of each plan you are on
     straight under the verse (votdReadHtml_), each part a box to tick (the same bibTick_ as the Bible page); on no plan,
     a button to start the year plan.
   - 24 Dec 2026 (Uriah): "have it show who did the reading of the day … click on the verse of the day, and it'll just allow you
     to read … NIV … Khmer, 2005 … comment what God spoke to you … or click the boxes for the Bible in a year plan, the Bible Recap".
     The pop-up is now: the verse (a tap reads its chapter right there, votdChOpen_ — or on bible.com while the site has no key
     for whole chapters), the reactions, The Bible Recap's boxes for today (someone not on the plan just ticks: it starts
     them, from 1 January), who read today (votdReadersHtml_ — that they read, never what), and "What God spoke to me", the
     wall. The words (since 29 Dec 2026): the ESV once GP_ESV_KEY is set, else the NIV with GP_YOUVERSION_KEY, else the Berean
     Standard Bible; in Khmer the Khmer Standard Version 2005, once GP_YOUVERSION_KEY is set (api.js yvWords_).
   - A Bible widget for the dashboard card (19-ux.js `bible`, added with ＋) opens the same pop-up.
   Server: getVerseOfDay / votdComment / votdReact / votdDelete (api.js "The verse of the day"); the boot's `votd`. */
var VOTD_POLL_MS=15000;
function votdOn_(){ return !!(S.votd && S.me && S.auth && S.auth.user && !S.guest && !S.student && !S.board && !S.stuPreview && (!S.teamApp || tOn_('bible'))); }
/* the page on bible.com: the version whose words are shown, or in Khmer the Khmer Standard Version 2005 (85), at the same verse */
function bibKmLink_(link){ return String(link||'').replace(/\/bible\/\d+\//,'/bible/85/').replace(/\.[A-Z]+$/,'.KHSV'); }
function bibLink_(link){ return LANG==='km' ? bibKmLink_(link) : link; }
function votdRef_(ref, link){
  if(LANG!=='km') return ref;
  if(typeof GP_BIBLE==='undefined'){ if(typeof bibLoad_==='function' && bibOn_()) bibLoad_(); return ref; }
  var m=/\/bible\/\d+\/([0-9A-Z]{3})\.(\d+)(?:\.([\d-]+))?/.exec(String(link||'')); if(!m) return ref;
  var b=bibBook_(m[1]); return b[2]+' '+(b[3]===1 && m[3] ? m[3] : m[2]+(m[3] ? ':'+m[3] : '')).replace('-','–');
}
function votdStripHtml_(){
  if(!votdOn_()) return '';
  var V=S.votd, words=LANG==='km' && V.km ? V.km : V.text ? V.text : t('Tap to read today’s verse');
  return '<button class="votdStrip" id="votdStrip" data-votd="1"><span class="votdSpark" aria-hidden="true">✦</span>'+
    '<span class="votdStripTxt"><small>'+esc(t('Verse of the day'))+' · '+esc(votdRef_(V.ref, V.link))+(V.n ? ' · 💬 '+V.n : '')+'</small><span>'+esc(words)+'</span></span></button>';
}
/* a different glow each day, from the year story's colours */
var VOTD_GLOWS=[
  ['#5B3CF0','#2EE6D6','#F2545B','#FFB323','#1F44FF'],
  ['#1F44FF','#9FF0DE','#5B3CF0','#B9D83A','#2EC4D6'],
  ['#F2545B','#FFB323','#5B3CF0','#2EE6D6','#F6877F'],
  ['#2B1FA8','#2EE6D6','#B9F27C','#5B3CF0','#FFB323']
];
function votdGlowHtml_(date){
  var n=0; String(date||'').split('').forEach(function(c){ n=(n*31+c.charCodeAt(0))%997; });
  var g=VOTD_GLOWS[n%VOTD_GLOWS.length];
  var spots=[['-30%','-12%','90%','42%'],['-8%','4%','62%','30%'],['44%','62%','96%','46%'],['56%','72%','58%','30%'],['8%','58%','46%','22%']];
  return '<div class="votdGlow" aria-hidden="true">'+spots.map(function(p, i){
    return '<i style="left:'+p[0]+';top:'+p[1]+';width:'+p[2]+';height:'+p[3]+';background:'+g[i]+'"></i>'; }).join('')+'</div>';
}
function votdReactsHtml_(rx, id, all){
  var counts=(rx && rx.counts)||{}, mine=(rx && rx.mine)||[];
  return '<div class="votdReacts">'+(all||[]).map(function(e){
    var on=mine.indexOf(e)>-1, n=counts[e]||0;
    return '<button class="votdReact'+(on?' on':'')+'" data-votdreact="'+esc(id)+'|'+esc(e)+'" aria-pressed="'+(on?'true':'false')+'">'+e+(n ? ' <b>'+n+'</b>' : '')+'</button>';
  }).join('')+'</div>';
}
function votdHtml_(){
  var P=S.votdPop||{}, D=P.d, V=S.votd||{};
  var date=(D && D.date)||V.date, ref=(D && D.ref)||V.ref||'', km0=!D && LANG==='km' && V.km, text=(D ? D.text : km0 || V.text)||'', link=(D && D.link)||V.link||'', tr=(D ? D.tr : km0 ? 'KHSV' : V.tr)||'';
  var refShow=votdRef_(ref, link); if(P.ch) return votdChHtml_(P, D, date);
  var h='<div class="votdPop" role="dialog" aria-modal="true" aria-label="'+esc(t('Verse of the day'))+'">'+votdGlowHtml_(date)+
    '<button class="votdX" id="votdClose" aria-label="'+esc(t('Close'))+'">✕</button>'+
    '<div class="votdScroll" id="votdScroll"><div class="votdVerse">'+
      '<div class="votdKicker">✦ '+esc(t('Verse of the day'))+'</div>'+
      votdVerseHtml_(D, text, refShow)+
      (LANG==='km' && link && tr!=='KHSV' ? '<a class="votdMore" id="votdKmLink" href="'+esc(bibKmLink_(link))+'" target="_blank" rel="noopener">📖 '+esc(t('Read this verse in Khmer'))+' ›</a>' : '')+   // the Khmer words aren't here yet (GP_YOUVERSION_KEY)
      '<div class="votdRef" id="votdRef">'+esc(refShow)+(text && tr ? ' <span>'+esc(votdTr_(tr))+'</span>' : '')+'</div>'+
      (D && !D.noWall ? votdReactsHtml_({ counts:D.react && D.react.counts, mine:D.react && D.react.mine }, '', D.reacts) : '')+
      votdReadHtml_()+votdReadersHtml_(D)+
      (D && D.copyright ? '<p class="votdFine">'+esc(D.copyright)+bibSite_(tr)+'</p>' : '')+
    '</div>';
  if(S.teamApp) return h+'</div></div>';   // a team's app: the verse alone — the encouragements are staff's
  h+='<div class="votdWall" id="votdWall"><div class="votdWallHead"><b>'+esc(t('What God spoke to me'))+'</b>'+
    '<span class="hint">'+esc(t('For everyone at YWAM GP to see'))+'</span></div>';
  h+='<div class="votdWrite"><textarea id="votdIn" rows="2" maxlength="280" placeholder="'+esc(t('What did God speak to you from this verse?'))+'">'+esc(P.draft||'')+'</textarea>'+
    '<button class="btn" id="votdSend"'+(P.sending?' disabled':'')+'>'+esc(P.sending ? t('Sending…') : t('Share'))+'</button></div>';
  if(!D) h+='<p class="hint votdLoading">'+esc(P.err || t('Loading…'))+'</p>';
  else if(!D.comments.length) h+='<p class="hint votdEmpty" id="votdEmpty">'+esc(t('Nobody has written yet today. Be the first.'))+'</p>';
  else h+='<div class="votdList" id="votdList">'+D.comments.map(function(c){
    return '<div class="votdC" data-votdc="'+esc(c.id)+'">'+avatarHtml({ name:c.name, photo:c.photo }, 'sm votdAv')+
      '<div class="votdCBody"><div class="votdCHead"><b>'+esc(c.name)+'</b><span>'+esc(c.campus ? t(campusName(c.campus)) : '')+' · '+esc(prAgo_(c.at))+'</span>'+
        (c.mine ? '<button class="linkbtn inline votdDel" data-votddel="'+esc(c.id)+'" aria-label="'+esc(t('Delete'))+'">✕</button>' : '')+'</div>'+
        '<div class="votdCText">'+esc(c.text)+'</div>'+votdReactsHtml_(c.react, c.id, D.reacts)+'</div></div>';
  }).join('')+'</div>';
  return h+'</div></div></div>';
}
/* the publisher's own site beside the words (Crossway asks for theirs) */
function bibSite_(tr){ var u={ ESV:'www.esv.org', BSB:'berean.bible' }[tr]; return u ? ' <a href="https://'+u+'" target="_blank" rel="noopener">'+u+'</a>' : ''; }
function votdTr_(tr){ return tr==='KHSV' ? t('Khmer 2005') : tr; }
/* the verse itself is the way in: its whole chapter, here in the pop-up — or on bible.com while the site can't show whole chapters */
function votdVerseHtml_(D, text, refShow){
  var words=text ? '<blockquote class="votdText" id="votdText">'+esc(text)+'</blockquote>' : '<div class="votdText none" id="votdText">'+esc(refShow)+'</div>';
  if(!D || !D.chapter) return words;
  var more='<span class="votdMore">'+esc(gpT('Read {chapter}',{chapter:votdRef_(D.chapterRef, D.chapter)}))+' ›</span>';
  return D.whole ? '<button class="votdTap" id="votdChapter">'+words+more+'</button>' : '<a class="votdTap" id="votdChapter" href="'+esc(bibLink_(D.chapter))+'" target="_blank" rel="noopener">'+words+more+'</a>';
}
function votdChOpen_(){
  var P=S.votdPop, D=P && P.d; if(!D || !D.chapterPart) return;
  gpTap(); P.ch={ }; votdDraw_(); var sc=document.getElementById('votdScroll'); if(sc) sc.scrollTop=0;
  var got=function(d){ if(S.votdPop!==P || !P.ch) return; P.ch=d && d.ok && d.text ? d : { err:true }; votdDraw_(); };
  bibWords_(D.chapterPart, LANG, false, got);
}
function votdChHtml_(P, D, date){
  var C=P.ch;
  return '<div class="votdPop" role="dialog" aria-modal="true" aria-label="'+esc(D.chapterRef)+'">'+votdGlowHtml_(date)+
    '<button class="votdX" id="votdClose" aria-label="'+esc(t('Close'))+'">✕</button><div class="votdScroll" id="votdScroll"><div class="votdVerse votdCh" id="votdCh">'+
      '<button class="votdBtn" id="votdChBack">← '+esc(t('Verse of the day'))+'</button><h2>'+esc(votdRef_(D.chapterRef, D.chapter))+(C.tr ? ' <small>'+esc(votdTr_(C.tr))+'</small>' : '')+'</h2>'+
      (C.text ? '<div class="votdChText" id="votdChText">'+bibTextHtml_(C.text)+'</div>'+(C.copyright ? '<p class="votdFine">'+esc(C.copyright)+bibSite_(C.tr)+'</p>' : '')+(LANG==='km' && C.tr!=='KHSV' ? '<a class="votdBtn" href="'+esc(bibKmLink_(D.chapter))+'" target="_blank" rel="noopener">'+esc(bx_('openKm'))+'</a>' : '')
        : C.err ? '<p>'+esc(t('Could not load'))+'</p><a class="votdBtn" href="'+esc(bibLink_(D.chapter))+'" target="_blank" rel="noopener">'+esc(t('Open in the Bible app'))+'</a>' : '<p>'+esc(t('Loading…'))+'</p>')+
    '</div></div></div>';
}
/* who read today — that they read, never what */
function votdReadersHtml_(D){
  if(!D || D.noWall || !Array.isArray(D.readers)) return '';
  var l=D.readers, n=l.length, P=S.votdPop, all=P && P.allR, show=all ? l : l.slice(0, 8);
  return '<div class="votdWho" id="votdWho"><b>'+esc(n ? gpT('Read today · {n}',{n:n}) : t('Nobody has ticked today’s reading yet'))+'</b>'+
    (n ? '<div class="votdFaces">'+show.map(function(x){ return '<span class="votdFace">'+avatarHtml({ name:x.name, photo:x.photo }, 'sm votdAv')+'<small>'+esc(x.mine ? t('You') : firstName_(x.name))+'</small></span>'; }).join('')+
      (n>show.length ? '<button class="votdBtn" id="votdAllR">+'+(n-show.length)+'</button>' : '')+'</div>' : '')+
    '<p class="votdReadHint">'+esc(t('Everyone sees that you read today, never what you read.'))+'</p></div>';
}
/* today's reading: The Bible Recap's boxes, then any other plan I am on. Not on it yet: the day's boxes all the same, and the
   first tick starts it from 1 January, the day everyone else is on */
function votdRecap_(){ var me=bibMe_(), y=bibToday_().slice(0,4)+'-01-01'; return me.plans.chron || { start:y, done:{}, fresh:true }; }
function votdReadHtml_(){
  if(!bibOn_()) return '';
  if(typeof GP_BIBLE==='undefined'){ bibLoad_(); return '<div class="votdRead" id="votdRead"><p class="votdReadHint">'+esc(S.bibError ? t('Could not load') : t('Loading…'))+'</p></div>'; }
  var me=bibMe_(), ids=['chron'].concat(GP_BIBLE.plans.map(function(p){ return p.id; }).filter(function(id){ return id!=='chron' && me.plans[id]; }));
  return '<div class="votdRead" id="votdRead">'+ids.map(function(id){
    var P=bibPlan_(id), rec=id==='chron' ? votdRecap_() : me.plans[id]; if(!P) return '';
    var d=bibDayNo_(P, rec), h='<div class="votdPlan" data-votdplan="'+esc(id)+'"><div class="votdPlanName"><b>'+esc(id==='chron' ? t('The Bible Recap') : bibName_(P))+'</b><span>'+esc(d ? gpT('Day {d}',{d:d}) : gpT('Starts {date}',{date:fmtDateNice_(rec.start)}))+'</span></div>';
    if(bibDaysDone_(P, rec)>=P.days) return h+'<p class="votdReadHint">🎉 '+esc(t('You finished this plan!'))+'</p></div>';
    if(!d) return h+'</div>';
    var parts=P.read[d-1];
    return h+parts.map(function(p, i){ var on=bibPartDone_(rec, d, i);
      return '<div class="votdPart'+(on?' on':'')+'"><button class="votdTick" data-votdtick="'+esc(id)+'|'+d+'|'+i+'" aria-pressed="'+on+'" aria-label="'+esc(bibPartName_(p))+'">'+(on?'✓':'')+'</button>'+
        '<button class="votdPartName" data-votdread="'+esc(id)+'|'+d+'|'+i+'">'+esc(bibPartName_(p))+' <span>›</span></button></div>'; }).join('')+
      (bibDone_(rec, d, parts.length)>=parts.length ? '<p class="votdReadHint">✓ '+esc(t('Today’s reading is done'))+'</p>' : '')+'</div>';
  }).join('')+'</div>';
}
/* the strip carries the verse: when the boot's copy has none yet, ask once */
function votdFill_(){
  if(!votdOn_()) return; var want=S.votd.date+(S.votd.yv ? '|'+LANG : '');   // the English or the Khmer: asked again when the language changes
  if(!S.votd.esv || S.votdFillAsked===want || (S.votd.text && !(S.votd.yv && S.votd.lang!==LANG))) return;
  S.votdFillAsked=want;
  run('getVerseOfDay',[S.auth.user,S.auth.pin,LANG],function(d){
    if(!d || !d.ok || !d.text || !S.votd) return;
    S.votd=Object.assign({}, S.votd, { text:d.text, tr:d.tr||'', lang:LANG, n:(d.comments||[]).length });
    var st=document.getElementById('votdStrip'); if(st){ var w=document.createElement('div'); w.innerHTML=votdStripHtml_(); if(w.firstChild){ st.parentNode.replaceChild(w.firstChild, st); bindVotd_(); } }
  }, function(){});
}
function votdOpen_(){
  if(!votdOn_()) return;
  gpTap();
  var keep=S.votdKeep && S.votdKeep.date===S.votd.date && S.votdKeep.lang===LANG ? S.votdKeep : null;
  S.votdPop={ draft:(keep && keep.draft)||'', d:keep ? keep.d : null };
  votdDraw_(); votdLoad_();
  clearInterval(S.votdTimer); if(S.teamApp) return;   // no wall to keep fresh
  S.votdTimer=setInterval(function(){ if(!S.votdPop){ clearInterval(S.votdTimer); return; } if(!document.hidden && !S.votdPop.sending) votdLoad_(true); }, S.votdPollMs || VOTD_POLL_MS);
}
function votdClose_(){
  clearInterval(S.votdTimer); S.votdTimer=null;
  if(S.votdPop && S.votdPop.d) S.votdKeep={ lang:LANG, date:S.votdPop.d.date, d:S.votdPop.d, draft:S.votdPop.draft||'' };   // open again: no wait for the wall
  S.votdPop=null;
  var r=document.getElementById('votdRoot'); if(r) r.remove();
  document.body.classList.remove('votdOn');
  var st=document.getElementById('votdStrip'); if(st){ var w=document.createElement('div'); w.innerHTML=votdStripHtml_(); if(w.firstChild){ st.parentNode.replaceChild(w.firstChild, st); bindVotd_(); } }
}
function votdTake_(d){
  if(!d || !d.ok || !S.votdPop) return; var was=S.votdPop.d;
  if(d.text===undefined && was){ d.text=was.text; d.tr=was.tr; d.copyright=was.copyright; d.link=was.link; d.chapter=was.chapter; d.whole=was.whole; }   // only the wall was asked for
  S.votdPop.d=d; S.votdPop.err='';
  S.votd=Object.assign({}, S.votd||{}, { date:d.date, ref:d.ref, link:d.link, text:d.text||(S.votd && S.votd.text)||'', tr:d.tr||'', lang:LANG, n:(d.comments||[]).length });
  votdDraw_();
}
function votdLoad_(quiet){
  var P=S.votdPop, have=!!(quiet && P && P.d && P.d.text);
  run('getVerseOfDay',[S.auth.user,S.auth.pin,LANG,have],function(d){ if(d && d.ok) votdTake_(d); else if(!quiet && S.votdPop){ S.votdPop.err=t('Could not load'); votdDraw_(); } },
    function(){ if(!quiet && S.votdPop){ S.votdPop.err=t('Could not load'); votdDraw_(); } });
}
/* draw the pop-up in place, keeping the box's typing, its focus and where the wall was scrolled to */
function votdDraw_(){
  if(!S.votdPop) return;
  var root=document.getElementById('votdRoot');
  if(!root){ root=document.createElement('div'); root.id='votdRoot'; document.body.appendChild(root); document.body.classList.add('votdOn'); }
  var inp=document.getElementById('votdIn'), focused=inp && document.activeElement===inp, sel=inp ? [inp.selectionStart, inp.selectionEnd] : null;
  var sc=document.getElementById('votdScroll'), top=sc ? sc.scrollTop : 0;
  if(inp) S.votdPop.draft=inp.value;
  root.innerHTML=votdHtml_();
  var sc2=document.getElementById('votdScroll'); if(sc2) sc2.scrollTop=top;
  var in2=document.getElementById('votdIn');
  if(in2 && focused){ in2.focus(); try { in2.setSelectionRange(sel[0], sel[1]); } catch(e){} }
  votdBindPop_();
}
function votdBindPop_(){
  var P=S.votdPop; if(!P) return;
  var on=function(id, fn){ var el=document.getElementById(id); if(el) el.onclick=fn; };
  on('votdClose', votdClose_);
  if(P.d && P.d.whole) on('votdChapter', votdChOpen_);
  on('votdChBack', function(){ gpTap(); P.ch=null; votdDraw_(); var sc=document.getElementById('votdScroll'); if(sc) sc.scrollTop=0; });
  on('votdAllR', function(){ P.allR=true; votdDraw_(); });
  document.querySelectorAll('[data-votdtick]').forEach(function(b){ b.onclick=function(){ var p=b.getAttribute('data-votdtick').split('|'), tick=function(){ bibTick_(p[0], Number(p[1]), Number(p[2]), b.getAttribute('aria-pressed')!=='true', function(){ if(!S.teamApp) votdLoad_(true); }); };
    if(p[0]==='chron' && !bibMe_().plans.chron){ if(P.starting) return; P.starting=true; bibSave_('start', { plan:'chron', start:votdRecap_().start }, function(){ P.starting=false; tick(); }, function(){ P.starting=false; }); return; }
    tick(); }; });
  document.querySelectorAll('[data-votdread]').forEach(function(b){ b.onclick=function(){ var p=b.getAttribute('data-votdread').split('|');
    votdClose_(); bibOpen_(); S.bib.readFrom={}; S.bib.read={ plan:p[0], day:Number(p[1]), part:Number(p[2]) }; render(); window.scrollTo(0,0); }; });
  var root=document.getElementById('votdRoot');
  if(root && !root._esc){ root._esc=true; root.addEventListener('keydown', function(e){ if(e.key==='Escape') votdClose_(); }); }
  var inp=document.getElementById('votdIn'); if(inp) inp.oninput=function(){ P.draft=inp.value; };
  on('votdSend', function(){
    var v=((document.getElementById('votdIn')||{}).value||'').trim();
    if(!v){ showMsg(t('Write something first')); return; }
    gpTap(); P.sending=true; P.draft=v; votdDraw_();
    run('votdComment',[S.auth.user,S.auth.pin,v],function(d){
      if(!S.votdPop) return;
      P.sending=false;
      if(d && d.ok){ P.draft=''; var i=document.getElementById('votdIn'); if(i) i.value=''; votdTake_(d); if(typeof gpConfetti==='function') gpConfetti(); }
      else { showMsg(d && d.err==='too_many' ? t('That’s five for today — thank you!') : t('Could not save')); votdDraw_(); }
    }, function(){ if(!S.votdPop) return; P.sending=false; showMsg(t('Could not save')); votdDraw_(); });
  });
  document.querySelectorAll('[data-votdreact]').forEach(function(b){ b.onclick=function(){
    var p=b.getAttribute('data-votdreact').split('|'), id=p[0], e=p[1], D=P.d; if(!D) return;
    gpTap();
    /* shown at once, then the server's count */
    var rx = id ? ((D.comments.filter(function(c){ return c.id===id; })[0]||{}).react) : D.react;
    if(rx){ rx.counts=rx.counts||{}; rx.mine=rx.mine||[]; var had=rx.mine.indexOf(e)>-1;
      rx.mine = had ? rx.mine.filter(function(x){ return x!==e; }) : rx.mine.concat([e]);
      rx.counts[e]=Math.max(0,(rx.counts[e]||0)+(had?-1:1)); if(!rx.counts[e]) delete rx.counts[e]; votdDraw_(); }
    run('votdReact',[S.auth.user,S.auth.pin,id,e],function(d){ if(d && d.ok) votdTake_(d); }, function(){ showMsg(t('Could not save')); votdLoad_(true); });
  }; });
  document.querySelectorAll('[data-votddel]').forEach(function(b){ b.onclick=function(){
    if(!gpAsk_(t('Take this down?'))) return;
    run('votdDelete',[S.auth.user,S.auth.pin,b.getAttribute('data-votddel')],function(d){ if(d && d.ok) votdTake_(d); else showMsg(t('Could not save')); }, function(){ showMsg(t('Could not save')); });
  }; });
}
function bindVotd_(){
  document.querySelectorAll('[data-votd]').forEach(function(b){ b.onclick=function(){ votdOpen_(); }; });
  if(document.getElementById('votdStrip')) votdFill_();
}

/* ==================== Reading plans (Dec 2026, Andrew — step 2 of the Bible section) ====================
   "Read it chronologically, or if you choose to do it manually and custom, you can just check off as you go … ESV …
   themed plans: prayer and fasting, unity, humility, gratitude, identity." ☰ → 📖 Bible (S.view='bible', bibleHtml_):
   - Today: the day streak and the week, the verse of the day, then each plan you are on with today's reading — each part
     ticked as it is read (here, or in the Bible app), "n days behind — catch up" when there are gaps — and own-pace reading.
   - Plans: the Bible in a year in the order it happened (365 days), Read at your own pace (tick chapters as you go), and
     the five themed plans. A plan's page lists its days; a day opens the reader.
   - Read (29 Dec 2026: "read all of the Bible in our app in Khmer or in English … with audio versions like you have in the
     Bible app"; bibReadTabHtml_): every book by testament with a search box, a book's chapters by number (✓ those read),
     then the reader for that whole chapter, ‹ › going on across the books. Where you were is on the phone (gp-bib-at):
     "Carry on: John 4". A chapter marked here is the same own-pace tick.
   - The reader (S.bib.read): ✓ Mark as read, then the next part. English | ខ្មែរ (gp-bib-lang on the phone, else the app's
     language). English (bibWords_): the ESV or the NIV when the site has a key, else — with no call at all — the Berean
     Standard Bible, which the app has whole (public/bible/bsb/<BOOK>.json, public domain; scripts/build-bsb.py). Khmer: the
     Khmer 2005's words only when the server has them under licence, else it says so and opens the chapter in the Bible app.
     🎧 Listen (bibAud*_: play / pause, ±15 s, speed): the recording of the words shown, streamed from its publisher — the
     BSB read by Barry Hays from openbible.com, or the ESV's own (bibleAudio). Anything read today also ticks the Bible reading habit, when it is one of yours.
   The plans are public/bible-plans.js (loaded the first time the page opens); each person's own ticks are the boot's
   `bible` → S.bible, saved with bibleSave (api.js "The Bible: reading plans"). Others see only that you read today (the verse of the day), never what. */
function bibOn_(){ return !!(S.me && S.auth && S.auth.user && !S.guest && !S.student && !S.board && !S.stuPreview && !S.demo && !gpTasksApp_() && (!S.teamApp || tOn_('bible'))); }
function bibLoad_(){
  if(typeof GP_BIBLE!=='undefined' || S.bibLoading) return;
  S.bibLoading=true; S.bibError=false;
  var sc=document.createElement('script'); sc.src='bible-plans.js'; sc.setAttribute('data-optional','');
  sc.onload=function(){ S.bibLoading=false; if(S.view==='bible') render(); if(S.votdPop) votdDraw_();
    if(LANG==='km'){ var st=document.getElementById('votdStrip'); if(st){ var w=document.createElement('div'); w.innerHTML=votdStripHtml_(); if(w.firstChild){ st.parentNode.replaceChild(w.firstChild, st); bindVotd_(); } } } };   // the strip's reference, now in Khmer
  sc.onerror=function(){ S.bibLoading=false; S.bibError=true; sc.remove(); if(S.view==='bible') render(); if(S.votdPop) votdDraw_(); };
  document.head.appendChild(sc);
}
function bibMe_(){ var r=S.bible||{}; return { plans:r.plans||{}, own:r.own||{}, log:r.log||{} }; }
function bibPlan_(id){ return typeof GP_BIBLE==='undefined' ? null : GP_BIBLE.plans.filter(function(p){ return p.id===id; })[0]||null; }
function bibBook_(code){ var b=(GP_BIBLE.books||[]).filter(function(x){ return x[0]===code; })[0]; return b||[code, code, code, 0]; }
function bibBookName_(code){ var b=bibBook_(code); return LANG==='km' ? b[2] : b[1]; }
function bibPartName_(p){
  var m=/^(\S+) (.+)$/.exec(p||''); if(!m) return p||'';
  var b=bibBook_(m[1]); return bibBookName_(m[1])+(b[3]===1 && m[2]==='1' ? '' : ' '+m[2].replace('-','–'));
}
function bibName_(P){ return LANG==='km' && P.km ? P.km : t(P.name); }
function bibToday_(){ return todayStr(); }
function bibDaysBetween_(a, b){ return Math.round((Date.parse(b+'T00:00:00Z')-Date.parse(a+'T00:00:00Z'))/86400000); }
function bibAddDays_(d, n){ var x=new Date(d+'T00:00:00Z'); x.setUTCDate(x.getUTCDate()+n); return x.toISOString().slice(0,10); }
/* the plan's day for today: 0 before it starts, never past its last day */
function bibDayNo_(P, rec){ var n=bibDaysBetween_(rec.start, bibToday_())+1; return n<1 ? 0 : Math.min(n, P.days); }
function bibDone_(rec, d, n){ var x=rec && rec.done && rec.done[String(d)]; return x===1 ? n : (Array.isArray(x) ? x.length : 0); }
function bibPartDone_(rec, d, i){ var x=rec && rec.done && rec.done[String(d)]; return x===1 || (Array.isArray(x) && x.indexOf(i)>-1); }
function bibDaysDone_(P, rec){ var c=0; for(var d=1; d<=P.days; d++) if(bibDone_(rec, d, P.read[d-1].length)>=P.read[d-1].length) c++; return c; }
function bibFirstUndone_(P, rec, upTo){ for(var d=1; d<=upTo; d++) if(bibDone_(rec, d, P.read[d-1].length)<P.read[d-1].length) return d; return 0; }
function bibStreak_(log){
  var n=0, d=bibToday_();
  if(!log[d]) d=bibAddDays_(d,-1);   // today isn't over yet: a streak to yesterday still counts
  while(log[d]){ n++; d=bibAddDays_(d,-1); }
  return n;
}
function bibOwnCount_(own){ var n=0; Object.keys(own||{}).forEach(function(b){ n+=(own[b]||[]).length; }); return n; }
/* the next chapter not yet read, in the Bible's order */
function bibOwnNext_(own){
  var B=GP_BIBLE.books;
  for(var i=0;i<B.length;i++){ var l=own[B[i][0]]||[]; for(var c=1;c<=B[i][3];c++) if(l.indexOf(c)===-1) return { book:B[i][0], ch:c }; }
  return null;
}
/* ---------- this section's own words ---------- */
var BIB_TX={
  read:{ en:'Read', km:'អាន' },
  find:{ en:'Find a book', km:'រកកណ្ឌគម្ពីរ' },
  none:{ en:'No book by that name', km:'រកមិនឃើញកណ្ឌនេះទេ' },
  carry:{ en:'Carry on: {ref}', km:'អានបន្ត៖ {ref}' },
  books:{ en:'All books', km:'កណ្ឌទាំងអស់' },
  pick:{ en:'Pick a chapter', km:'ជ្រើសរើសជំពូក' },
  nread:{ en:'{n} of {m} chapters read', km:'បានអាន {n} ក្នុង {m} ជំពូក' },
  chRead:{ en:'Chapter {n}, read', km:'ជំពូក {n} បានអានហើយ' },
  ch:{ en:'Chapter {n}', km:'ជំពូក {n}' },
  prev:{ en:'Previous: {ref}', km:'មុន៖ {ref}' },
  lang:{ en:'Read in', km:'អានជាភាសា' },
  noKm:{ en:'The Khmer Bible (2005) isn’t in our app yet. It belongs to the Bible Society in Cambodia, and we need their permission to show its words here. Read this in Khmer in the Bible app, then come back and tick it.',
    km:'ព្រះគម្ពីរភាសាខ្មែរ (២០០៥) មិនទាន់មាននៅក្នុងកម្មវិធីរបស់យើងនៅឡើយទេ។ ព្រះគម្ពីរនេះជាកម្មសិទ្ធិរបស់សមាគមព្រះគម្ពីរនៅកម្ពុជា ហើយយើងត្រូវការការអនុញ្ញាតពីពួកគេ ដើម្បីបង្ហាញពាក្យនៅទីនេះ។ សូមអានជាភាសាខ្មែរក្នុងកម្មវិធី Bible រួចត្រឡប់មកវិញ ដើម្បីគូសធីក។' },
  openKm:{ en:'Read it in Khmer in the Bible app', km:'អានជាភាសាខ្មែរក្នុងកម្មវិធី Bible' },
  inEn:{ en:'Read it here in English', km:'អានជាភាសាអង់គ្លេសនៅទីនេះ' },
  listen:{ en:'Listen', km:'ស្ដាប់' },
  play:{ en:'Play', km:'ចាក់' },
  stop:{ en:'Stop listening', km:'ឈប់ស្ដាប់' },
  noAudio:{ en:'Couldn’t get the recording just now', km:'មិនអាចយកសំឡេងបានទេនៅពេលនេះ' }
};
function bx_(k, v){ var o=BIB_TX[k], s=(LANG==='km' && o.km) || o.en; return v ? s.replace(/\{(\w+)\}/g, function(m, x){ return v[x]===undefined ? m : v[x]; }) : s; }
/* where I was on the Read tab: this phone's, this person's */
function bibAt_(){ try { var a=JSON.parse(lsGet('gp-bib-at')||'null'); return a && a.u===S.me.id && bibBook_(a.b)[3]>=a.c && a.c>0 ? { own:a.b, ch:a.c } : null; } catch(e){ return null; } }
function bibAtKeep_(R){ lsSet('gp-bib-at', JSON.stringify({ u:S.me.id, b:R.own, c:R.ch })); }
/* the reader's language: chosen on this phone, else the app's */
function bibLang_(){ var l=lsGet('gp-bib-lang'); return l==='en' || l==='km' ? l : LANG==='km' ? 'km' : 'en'; }
function bibAppLink_(ref, tr){
  var m=/^(\S+) (\d+)(?:-\d+|:([\d-]+))?$/.exec(ref||''), id={ ESV:59, NIV:111, KHSV:85 }[tr]; if(!m) return '';
  return 'https://www.bible.com/bible/'+(id||3034)+'/'+m[1]+'.'+m[2]+(m[3] ? '.'+m[3] : '')+'.'+(id ? tr : 'BSB');
}
/* ---------- the words ----------
   then({ text, tr, copyright, … }) or then(null). `only`: Khmer or nothing (the reader, which says so itself) */
function bibWords_(ref, l, only, then){
  var km=l==='km', V=S.votd, ask=!V || (km && only ? V.yv : V.esv);   // the boot says whether the site has a key: with none, English needs no call
  var next=function(d){ if(km && only) then(d); else bibBsb_(ref, then); };
  if(!ask){ next({ ok:true, text:'' }); return; }
  run('bibleText',[S.auth.user,S.auth.pin,ref,l,!!only], function(d){ if(d && d.ok && d.text) then(d); else next(d && d.ok ? d : null); }, function(){ next(null); });
}
/* the Berean Standard Bible, a book at a time. "The Berean Bible and Majority Bible texts are officially dedicated to the
   public domain as of April 30, 2023. All uses are freely permitted." (https://berean.bible/terms.htm) */
var BIB_BSB={}, BIB_BSB_NOTE='Berean Standard Bible (BSB), public domain.';
function bibBsb_(ref, then){
  var m=/^([1-3A-Z]{3}) (\d+)(?:-(\d+)|:(\d+)(?:-(\d+))?)?$/.exec(ref||''); if(!m){ then(null); return; }
  var got=function(J){ var c=Number(m[2]), c2=Number(m[3]||c), l=J.c.slice(c-1, c2); if(!l.length){ then(null); return; }
    var x=m[4] ? bibVerses_(l[0], Number(m[4]), Number(m[5]||m[4])) : l.length>1 ? l.map(function(p, i){ return '# '+(c+i)+'\n\n'+p; }).join('\n\n') : l[0];
    then({ ok:true, text:x, tr:'BSB', copyright:BIB_BSB_NOTE, au:J.a }); };
  if(BIB_BSB[m[1]]){ got(BIB_BSB[m[1]]); return; }
  fetch('bible/bsb/'+m[1]+'.json').then(function(r){ if(!r.ok) throw 0; return r.json(); }).then(function(J){ BIB_BSB[m[1]]=J; return J; }).then(got, function(){ then(null); });
}
/* verses a to b of a chapter's text */
function bibVerses_(text, a, b){
  var re=/\[(\d+)\] /g, m, from=-1, to=text.length;
  while((m=re.exec(text))){ var n=Number(m[1]); if(from<0 && n>=a) from=m.index; if(n>b){ to=m.index; break; } }
  return from<0 || from>=to ? '' : text.slice(from, to).trim();
}
function bibOpen_(tab){ if(!bibOn_()) return; S.view='bible'; S.bib={ tab:tab||'today' }; render(); window.scrollTo(0,0); }
function bibGrain_(cols){ cols=cols||['#2B1FA8','#1F44FF','#2EE6D6'];
  return 'background:radial-gradient(120% 140% at 0% 0%,'+cols[2]+' 0%,transparent 55%),radial-gradient(100% 140% at 100% 100%,'+cols[0]+' 0%,transparent 60%),linear-gradient(120deg,'+cols[0]+','+cols[1]+')'; }
function bibleHtml_(){
  bibLoad_(); if(typeof GP_BIBLE==='undefined' && S.bib){ S.bib.rbook=null; S.bib.readFrom=null; }
  var h='<button class="linkbtn" id="bibBack" style="text-align:left;text-decoration:none;padding-left:0">← '+esc(S.bib && S.bib.read && S.bib.readFrom && S.bib.readFrom.rbook && S.bib.read.own ? bibBookName_(S.bib.read.own) : S.bib && !S.bib.read && S.bib.rbook ? bx_('books') : S.bib && (S.bib.read || S.bib.plan || S.bib.own) ? t('Bible') : S.teamApp ? t('Home') : t('My Home'))+'</button>';
  if(typeof GP_BIBLE==='undefined') return h+'<h2>📖 '+esc(t('Bible'))+'</h2><div class="card"><p class="sub" style="margin:0">'+esc(S.bibError ? t('Could not load') : t('Loading…'))+'</p>'+(S.bibError ? '<button class="btn ghost" id="bibRetry">'+esc(t('Try again'))+'</button>' : '')+'</div>';
  S.bib=S.bib||{ tab:'today' };
  if(S.bib.read) return h+bibReaderHtml_();
  if(S.bib.plan) return h+bibPlanHtml_(S.bib.plan);
  if(S.bib.own) return h+bibOwnHtml_();
  if(S.bib.tab==='read' && S.bib.rbook) return h+bibChaptersHtml_(S.bib.rbook);
  h+='<h2 class="bibTitle">📖 '+esc(t('Bible'))+'</h2>';
  h+='<div class="campusSeg bibSeg" id="bibSeg">'+[['today',t('Today')],['read',bx_('read')],['plans',t('Plans')]].map(function(x){ return '<button class="campusBtn'+(S.bib.tab===x[0]?' on':'')+'" data-bibtab="'+x[0]+'">'+esc(x[1])+'</button>'; }).join('')+'</div>';
  return h+(S.bib.tab==='plans' ? bibPlansHtml_() : S.bib.tab==='read' ? bibReadTabHtml_() : bibTodayHtml_());
}
/* the Read tab: carry on, find a book, every book by testament */
function bibReadTabHtml_(){
  var me=bibMe_(), B=GP_BIBLE.books, at=bibAt_(), h='';
  if(at && (me.own[at.own]||[]).indexOf(at.ch)>-1) at=bibNextOf_(at)||at;   // that one is read: the next
  if(at) h+='<button class="btn bibCarry" id="bibCarry" data-bibrch="'+at.own+'|'+at.ch+'">📖 '+esc(bx_('carry',{ref:bibBookName_(at.own)+' '+at.ch}))+'</button>';
  h+='<input id="bibFind" class="bibFind" type="search" autocomplete="off" placeholder="🔎 '+esc(bx_('find'))+'" aria-label="'+esc(bx_('find'))+'" value="'+esc(S.bib.q||'')+'">';
  [[t('Old Testament'),0,39],[t('New Testament'),39,66]].forEach(function(g){
    h+='<section class="bibShelf"><h3 class="bibTestament">'+esc(g[0])+'</h3><div class="bibRBooks">'+B.slice(g[1],g[2]).map(function(b){ var n=(me.own[b[0]]||[]).length;
      return '<button class="bibRBook'+(n>=b[3] ? ' done' : '')+'" data-bibrbook="'+b[0]+'" data-bibn="'+esc((b[1]+' '+b[2]+' '+b[0]).toLowerCase())+'"><span>'+esc(bibBookName_(b[0]))+'</span>'+
        (n ? '<small>'+(n>=b[3] ? '✓' : n+'/'+b[3])+'</small>' : '')+'</button>'; }).join('')+'</div></section>'; });
  return h+'<p class="hint" id="bibFindNone" hidden>'+esc(bx_('none'))+'</p>';
}
/* the search, with no redraw: a book by its name in either language; "john 4" is John */
function bibFindRun_(){
  var i=document.getElementById('bibFind'); if(!i) return [];
  S.bib.q=i.value; var q=i.value.toLowerCase().replace(/\s+/g,' ').trim().replace(/([^\d\s])\s*\d+$/,'$1').trim(), hits=[];
  document.querySelectorAll('.bibShelf').forEach(function(s){ var n=0;
    s.querySelectorAll('[data-bibrbook]').forEach(function(b){ var on=!q || b.getAttribute('data-bibn').indexOf(q)>-1; b.hidden=!on; if(on){ n++; hits.push(b.getAttribute('data-bibrbook')); } });
    s.hidden=!n; });
  var no=document.getElementById('bibFindNone'); if(no) no.hidden=!!hits.length;
  return q ? hits : [];
}
function bibChaptersHtml_(code){
  var b=bibBook_(code), l=bibMe_().own[code]||[], at=bibAt_();
  var h='<div class="bibChHead"><h2 id="bibRTitle">'+esc(bibBookName_(code))+'</h2><p class="sub">'+esc(l.length ? bx_('nread',{n:l.length, m:b[3]}) : bx_('pick'))+'</p></div><div class="bibChs free" id="bibRChs">';
  for(var c=1;c<=b[3];c++){ var on=l.indexOf(c)>-1, here=at && at.own===code && at.ch===c;
    h+='<button class="bibCh'+(on ? ' on' : '')+(here ? ' here' : '')+'" data-bibrch="'+code+'|'+c+'" aria-label="'+esc(bx_(on ? 'chRead' : 'ch',{n:c}))+'">'+c+(on ? '<i aria-hidden="true">✓</i>' : '')+'</button>'; }
  return h+'</div>';
}
function bibWeekHtml_(log){
  var d=bibToday_(), dow=(new Date(d+'T00:00:00Z').getUTCDay()+6)%7, mon=bibAddDays_(d,-dow), L=['M','T','W','T','F','S','S'];
  return '<div class="bibWeek" aria-hidden="true">'+L.map(function(l,i){ var day=bibAddDays_(mon,i), on=!!log[day], fut=day>d;
    return '<span class="bibDot'+(on?' on':'')+(day===d?' now':'')+(fut?' fut':'')+'">'+(on?'✓':esc(t(l)))+'</span>'; }).join('')+'</div>';
}
function bibTodayHtml_(){
  var me=bibMe_(), st=bibStreak_(me.log), h='';
  h+='<div class="bibStreak" id="bibStreak"><b>🔥 '+esc((st===1 ? gpT('{n} day in a row',{n:st}) : gpT('{n} days in a row',{n:st})))+'</b>'+bibWeekHtml_(me.log)+'</div>';
  if(S.votd) h+='<button class="bibVotd" data-votd="1"><small>✦ '+esc(t('Verse of the day'))+' · '+esc(S.votd.ref)+'</small><span>'+esc(S.votd.text || t('Tap to read today’s verse'))+'</span></button>';
  var ids=GP_BIBLE.plans.map(function(p){ return p.id; }).filter(function(id){ return me.plans[id]; });
  ids.forEach(function(id){ h+=bibTodayPlanHtml_(bibPlan_(id), me.plans[id]); });
  var own=bibOwnCount_(me.own);
  if(own){ var nx=bibOwnNext_(me.own);
    h+='<div class="card bibOwnCard" id="bibOwnToday"><div class="bibCardHead"><b>✅ '+esc(t('Read at your own pace'))+'</b><span>'+esc(gpT('{n} of {m} chapters',{n:own, m:1189}))+'</span></div>'+
      '<div class="bibBar"><i style="width:'+Math.round(own/1189*100)+'%"></i></div>'+
      (nx ? '<button class="btn ghost bibNext" data-bibownread="'+esc(nx.book)+'|'+nx.ch+'">📖 '+esc(gpT('Next: {ref}',{ref:bibBookName_(nx.book)+' '+nx.ch}))+'</button>' : '')+
      '<button class="linkbtn" data-bibownopen="1">'+esc(t('Tick off chapters'))+' ›</button></div>';
  }
  if(!ids.length && !own) h+='<div class="card bibEmpty" id="bibEmpty"><p class="sub" style="margin:0 0 10px">'+esc(t('Pick a plan to read along each day — the whole Bible in a year, your own pace, or a short themed plan.'))+'</p><button class="btn" data-bibtab="plans">'+esc(t('Choose a plan'))+'</button></div>';
  return h;
}
function bibTodayPlanHtml_(P, rec){
  if(!P) return '';
  var d=bibDayNo_(P, rec), done=bibDaysDone_(P, rec);
  var h='<div class="bibPlanCard" data-bibplancard="'+P.id+'"><div class="bibPlanTop" style="'+bibGrain_(P.colors)+'"><button class="bibPlanName" data-bibplan="'+P.id+'">'+esc(bibName_(P))+' ›</button>'+
    '<span>'+esc(d ? gpT('Day {d} of {n}',{d:d, n:P.days}) : gpT('Starts {date}',{date:fmtDateNice_(rec.start)}))+'</span></div>';
  if(done>=P.days) return h+'<p class="bibDoneAll">🎉 '+esc(t('You finished this plan!'))+'</p></div>';
  if(!d) return h+'<p class="hint" style="margin:10px 14px">'+esc(t('Your first reading will be here on the day it starts.'))+'</p></div>';
  var parts=P.read[d-1], n=parts.length, dd=bibDone_(rec, d, n);
  h+='<div class="bibParts">'+parts.map(function(p,i){ var on=bibPartDone_(rec, d, i);
    return '<div class="bibPart'+(on?' on':'')+'"><button class="bibTick" data-bibtick="'+P.id+'|'+d+'|'+i+'" aria-pressed="'+on+'" aria-label="'+esc(on ? t('Read') : t('Mark as read'))+'">'+(on?'✓':'')+'</button>'+
      '<button class="bibPartName" data-bibread="'+P.id+'|'+d+'|'+i+'">'+esc(bibPartName_(p))+'</button><button class="bibGo" data-bibread="'+P.id+'|'+d+'|'+i+'">'+esc(t('Read'))+' ›</button></div>'; }).join('')+'</div>';
  if(P.notes && P.notes[d-1]) h+='<p class="bibNote">💭 '+esc(LANG==='km' ? P.notes[d-1][1] : P.notes[d-1][0])+'</p>';
  if(dd>=n) h+='<p class="bibDayDone">✓ '+esc(t('Today’s reading is done'))+'</p>';
  var gap=bibFirstUndone_(P, rec, d-1);
  if(gap){ var behind=0; for(var x=1;x<d;x++) if(bibDone_(rec, x, P.read[x-1].length)<P.read[x-1].length) behind++;
    h+='<button class="linkbtn bibCatch" data-bibread="'+P.id+'|'+gap+'|0">'+esc(gpT('{n} days behind — catch up from Day {d}',{n:behind, d:gap}))+' ›</button>'; }
  return h+'</div>';
}
function bibPlansHtml_(){
  var me=bibMe_(), h='<div class="bibPlanList" id="bibPlans">';
  GP_BIBLE.plans.forEach(function(P){
    var rec=me.plans[P.id];
    h+='<button class="bibPlanTile'+(P.kind==='year'?' big':'')+'" data-bibplan="'+P.id+'" style="'+bibGrain_(P.colors)+'"><b>'+esc(bibName_(P))+'</b><small>'+esc(gpT('{n} days',{n:P.days}))+(rec ? ' · '+esc(t('You’re on it')) : '')+'</small></button>';
    if(P.kind==='year') h+='<button class="bibPlanTile" data-bibownopen="1" style="'+bibGrain_(['#2E9E5B','#1F7A4A','#B9F27C'])+'"><b>'+esc(t('Read at your own pace'))+'</b><small>'+esc(gpT('{n} of {m} chapters',{n:bibOwnCount_(me.own), m:1189}))+'</small></button>';
  });
  return h+'</div><p class="hint">'+esc(t('The themed plans and their thoughts were written for YWAM GP. The year plan puts the chapters in the order things happened: Job beside Genesis, the psalms beside David’s life, the prophets beside the kings, Paul’s letters beside Acts.'))+'</p>';
}
function bibPlanHtml_(id){
  var P=bibPlan_(id), me=bibMe_(), rec=me.plans[id];
  if(!P){ S.bib.plan=null; return bibleHtml_(); }
  var h='<div class="bibHero" style="'+bibGrain_(P.colors)+'"><h2>'+esc(bibName_(P))+'</h2><p>'+esc(LANG==='km' && P.aboutKm ? P.aboutKm : t(P.about))+'</p>';
  if(rec){ var d=bibDayNo_(P, rec), done=bibDaysDone_(P, rec);
    h+='<div class="bibHeroLine">'+esc(d ? gpT('Day {d} of {n}',{d:d, n:P.days}) : gpT('Starts {date}',{date:fmtDateNice_(rec.start)}))+' · '+esc(gpT('{n} days read',{n:done}))+'</div>'+
      '<div class="bibBar light"><i style="width:'+Math.round(done/P.days*100)+'%"></i></div>';
  }
  h+='</div>';
  if(!rec){
    var today=bibToday_(), y=Number(today.slice(0,4)), opts=[];
    if(P.kind==='year'){
      if(today.slice(5,7)==='12') opts.push([(y+1)+'-01-01', gpT('Start on 1 January {year}',{year:y+1})]);
      else opts.push([y+'-01-01', gpT('Read with everyone — Day {d} today',{d:bibDaysBetween_(y+'-01-01', today)+1})]);
    }
    opts.push([today, P.kind==='year' ? t('Start today from Day 1') : t('Start today')]);
    h+='<div class="bibStart" id="bibStart">'+opts.map(function(o,i){ return '<button class="btn'+(i?' ghost':'')+'" data-bibstart="'+P.id+'|'+o[0]+'">'+esc(o[1])+'</button>'; }).join('')+'</div>';
  }
  if(rec && P.kind==='year'){ var jan=bibToday_().slice(0,4)+'-01-01';   // on a round of my own: one tap to the day everyone is on
    if(rec.start!==jan && rec.start<=bibToday_()) h+='<div class="bibStart" id="bibJoin"><button class="btn ghost" data-bibstart="'+P.id+'|'+jan+'">'+esc(gpT('Read with everyone — Day {d} today',{d:bibDaysBetween_(jan, bibToday_())+1}))+'</button></div>'; }
  var cur=rec ? bibDayNo_(P, rec) : 0;
  h+='<div class="bibDays" id="bibDays">'+P.read.map(function(parts, i){ var d=i+1, n=parts.length, dd=rec ? bibDone_(rec, d, n) : 0;
    return '<button class="bibDay'+(dd>=n?' done':'')+(d===cur?' now':'')+'" data-bibread="'+P.id+'|'+d+'|0"'+(d===cur?' id="bibDayNow"':'')+'><span class="bibDayN">'+(dd>=n ? '✓' : d)+'</span><span>'+
      esc(parts.map(bibPartName_).join(' · '))+'</span>'+(dd && dd<n ? '<small>'+dd+'/'+n+'</small>' : '')+'</button>'; }).join('')+'</div>';
  if(rec) h+='<button class="linkbtn bibStop" data-bibstop="'+P.id+'">'+esc(t('Stop this plan'))+'</button>';
  return h;
}
function bibOwnHtml_(){
  var me=bibMe_(), B=GP_BIBLE.books, open=S.bib.ownBook, nx=bibOwnNext_(me.own), n=bibOwnCount_(me.own);
  var h='<div class="bibHero" style="'+bibGrain_(['#2E9E5B','#1F7A4A','#B9F27C'])+'"><h2>'+esc(t('Read at your own pace'))+'</h2><p>'+esc(t('Read in any order, and tick each chapter as you go.'))+'</p>'+
    '<div class="bibHeroLine">'+esc(gpT('{n} of {m} chapters',{n:n, m:1189}))+'</div><div class="bibBar light"><i style="width:'+Math.round(n/1189*100)+'%"></i></div></div>';
  if(nx) h+='<button class="btn bibNext" data-bibownread="'+esc(nx.book)+'|'+nx.ch+'">📖 '+esc(gpT('Next: {ref}',{ref:bibBookName_(nx.book)+' '+nx.ch}))+'</button>';
  [[t('Old Testament'),0,39],[t('New Testament'),39,66]].forEach(function(g){
    h+='<h3 class="bibTestament">'+esc(g[0])+'</h3><div class="bibBooks">';
    B.slice(g[1],g[2]).forEach(function(b){ var l=me.own[b[0]]||[], isOpen=open===b[0];
      h+='<button class="bibBookRow'+(l.length>=b[3]?' done':'')+(isOpen?' open':'')+'" data-bibbook="'+b[0]+'"><span>'+esc(bibBookName_(b[0]))+'</span><small>'+(l.length>=b[3] ? '✓' : l.length+'/'+b[3])+'</small></button>';
      if(isOpen){ h+='<div class="bibChs" id="bibChs">';
        for(var c=1;c<=b[3];c++){ var on=l.indexOf(c)>-1; h+='<button class="bibCh'+(on?' on':'')+'" data-bibch="'+b[0]+'|'+c+'" aria-pressed="'+on+'">'+c+'</button>'; }
        h+='</div><button class="linkbtn bibChRead" data-bibownread="'+b[0]+'|'+((l.length<b[3] ? (function(){ for(var c=1;c<=b[3];c++) if(l.indexOf(c)===-1) return c; return 1; })() : 1))+'">📖 '+esc(t('Read a chapter'))+' ›</button>'; }
    });
    h+='</div>';
  });
  return h;
}
/* the reader: one part of a plan's day, or one chapter at your own pace */
function bibReadRef_(R){
  if(R.own) return R.own+' '+R.ch;
  var P=bibPlan_(R.plan); return P && P.read[R.day-1] ? P.read[R.day-1][R.part] : '';
}
function bibTextKey_(ref){ return bibLang_()+' '+ref; }
/* the words shown have a recording */
function bibCanHear_(T){ return !!(T && T.text && typeof Audio!=='undefined' && ((T.tr==='ESV' && T.audio) || (T.tr==='BSB' && T.au))); }
function bibReaderHtml_(){
  var R=S.bib.read, ref=bibReadRef_(R), me=bibMe_(), l=bibLang_(), T=(S.bibText||{})[bibTextKey_(ref)], P=R.plan ? bibPlan_(R.plan) : null;
  var read = R.own ? ((me.own[R.own]||[]).indexOf(R.ch)>-1) : bibPartDone_(me.plans[R.plan], R.day, R.part), noKm=T && !T.text && l==='km' && !T.kmOn && !T.fail;
  if(R.own) bibAtKeep_(R);
  var small=P ? bibName_(P)+' · '+gpT('Day {d}',{d:R.day})+(P.read[R.day-1].length>1 ? ' · '+(R.part+1)+'/'+P.read[R.day-1].length : '') : R.lib ? t(GP_BIBLE.books.indexOf(bibBook_(R.own))<39 ? 'Old Testament' : 'New Testament') : t('Read at your own pace');
  var h='<div class="bibReader" id="bibReader"><div class="bibReadHead"><small>'+esc(small)+'</small><h2 id="bibRef">'+esc(bibPartName_(ref))+(T && T.text && T.tr ? ' <span class="bibTr" id="bibTr">'+esc(votdTr_(T.tr))+'</span>' : '')+'</h2></div>';
  h+='<div class="bibTools"><div class="campusSeg bibLangSeg" id="bibLangSeg" role="group" aria-label="'+esc(bx_('lang'))+'">'+[['en','English'],['km','ខ្មែរ']].map(function(x){ return '<button class="campusBtn'+(l===x[0] ? ' on' : '')+'" data-biblang="'+x[0]+'" lang="'+x[0]+'" aria-pressed="'+(l===x[0])+'">'+x[1]+'</button>'; }).join('')+'</div>'+
    (bibCanHear_(T) && !bibAudHere_() ? '<button class="btn ghost bibListen" id="bibListen">🎧 '+esc(bx_('listen'))+'</button>' : '')+'</div>';
  if(!T){ bibTextLoad_(ref); h+='<p class="hint" id="bibWait">'+esc(t('Loading…'))+'</p>'; }
  else if(T.text) h+='<div class="bibText" id="bibText" lang="'+(T.tr==='KHSV' ? 'km' : 'en')+'">'+bibTextHtml_(T.text)+'</div>';
  else if(noKm) h+='<div class="card bibNoText" id="bibNoKm"><p>'+esc(bx_('noKm'))+'</p><a class="btn" id="bibOpenKm" href="'+esc(bibAppLink_(ref,'KHSV'))+'" target="_blank" rel="noopener">📖 '+esc(bx_('openKm'))+'</a>'+
    '<button class="btn ghost" data-biblang="en">'+esc(bx_('inEn'))+'</button></div>';
  else h+='<div class="card bibNoText" id="bibFail"><p>'+esc(t('Could not load'))+'</p><button class="btn ghost" id="bibAgain">'+esc(t('Try again'))+'</button></div>';
  if(T && T.text && T.copyright) h+='<p class="hint bibFine">'+esc(T.copyright)+bibSite_(T.tr)+'</p>';
  if(!noKm) h+='<a class="linkbtn bibOpenApp" id="bibOpenApp" href="'+esc(bibAppLink_(ref, T && T.text ? T.tr : l==='km' ? 'KHSV' : ''))+'" target="_blank" rel="noopener">'+esc(t('Open in the Bible app'))+' ↗</a>';
  var nx=bibNextOf_(R), pv=R.own ? bibPrevOf_(R) : null, nm=function(x){ return bibPartName_(bibReadRef_(x)); };
  h+='<div class="bibReadBar">'+(bibAudHere_() ? bibAudHtml_() : '')+'<div class="bibReadBtns">'+
    (pv ? '<button class="btn ghost bibArrow" id="bibPrevPart" aria-label="'+esc(bx_('prev',{ref:nm(pv)}))+'">‹</button>' : '')+
    '<button class="btn'+(read?' ghost':'')+'" id="bibMark" aria-pressed="'+read+'">'+(read ? '✓ '+esc(t('Read')) : esc(t('Mark as read')))+'</button>'+
    (nx ? (R.own ? '<button class="btn ghost bibArrow" id="bibNextPart" aria-label="'+esc(gpT('Next: {ref}',{ref:nm(nx)}))+'">›</button>' : '<button class="btn ghost" id="bibNextPart">'+esc(t('Next'))+' ›</button>') : '')+'</div></div>';
  return h+'</div>';
}
function bibTextHtml_(text){
  return String(text).split(/\n\n+/).map(function(p){ var ch=/^# (\d+)$/.exec(p); if(ch) return '<h3 class="bibChNo">'+esc(bx_('ch',{n:ch[1]}))+'</h3>';
    return '<p>'+esc(p).replace(/\n/g,'<br>').replace(/\[(?:\d+:)?(\d+)\]\s*/g,'<sup class="bibV">$1</sup>')+'</p>'; }).join('');
}
function bibTextLoad_(ref){
  S.bibText=S.bibText||{}; S.bibTextAsk=S.bibTextAsk||{}; var l=bibLang_(), k=bibTextKey_(ref);
  if(S.bibTextAsk[k]) return; S.bibTextAsk[k]=true;
  setTimeout(function(){ bibWords_(ref, l, l==='km', function(d){ S.bibTextAsk[k]=false; S.bibText[k]=d || { text:'', fail:true };
    if(S.view==='bible' && S.bib && S.bib.read && bibTextKey_(bibReadRef_(S.bib.read))===k) render(); }); }, 0);   // never inside the drawing that asked
}
/* ---------- 🎧 listening: one <audio> of its own, outside the page, so a redraw never stops it. A reading of several
   chapters plays them one after another. Always streamed from the publisher's address, never kept or copied:
   - the BSB, read by Barry Hays: "These audio versions of God's Word have been dedicated to the public domain (CC0 1.0)"
     (https://bereanbible.com/audio/), the same files in two places: the Free Use Bible API's (many servers
     round the world: asked first — from one server in America it didn't play on a phone here, Uriah, Dec 2026) and
     https://openbible.com/audio/hays/ (each book's JSON has their names), tried when the first gives nothing in BIB_AUD_WAIT;
   - the ESV: the address bibleAudio gives. ---------- */
var BIB_HAYS=['https://audio.bible.helloao.org/api/BSB/', 'https://openbible.com/audio/hays/'], BIB_AUD_WAIT=12000;
function bibHaysUrl_(part, au, h){ var p=part.split(' '); return h ? BIB_HAYS[1]+au+('00'+p[1]).slice(-3)+'_H.mp3' : BIB_HAYS[0]+p[0]+'/'+p[1]+'/audio/hays.mp3'; }
var BIBA={ el:null, on:false, ref:'', tr:'', au:'', parts:[], i:0, urls:{}, wait:false, seek:false, n:0, host:0, tm:0 };
function bibRate_(){ var r=Number(lsGet('gp-bib-rate')); return LIB_RATES.indexOf(r)>-1 ? r : 1; }
/* what is listened to is the passage on the screen */
function bibAudHere_(){ return !!(BIBA.on && S.view==='bible' && S.bib && S.bib.read && bibLang_()==='en' && bibReadRef_(S.bib.read)===BIBA.ref); }
function bibAudEl_(){
  if(BIBA.el || typeof Audio==='undefined') return BIBA.el;
  var a=BIBA.el=new Audio(); a.preload='auto';
  ['timeupdate','durationchange','play','pause','playing','waiting'].forEach(function(e){ a.addEventListener(e, bibAudPaint_); });
  a.addEventListener('ended', function(){ if(!BIBA.on || BIBA.wait) return; if(BIBA.i+1<BIBA.parts.length) bibAudPlay_(BIBA.i+1); else bibAudPaint_(); });
  a.addEventListener('error', function(){ if(BIBA.on && !BIBA.wait) bibAudNext_(); });
  a.addEventListener('playing', function(){ clearTimeout(BIBA.tm); });
  return a;
}
/* nothing from this place: the other one, once, else say so */
function bibAudNext_(){
  clearTimeout(BIBA.tm); if(BIBA.tr!=='BSB' || BIBA.host){ bibAudFail_(); return; }
  BIBA.host=1; BIBA.urls={}; bibAudPlay_(BIBA.i);
}
function bibAudFail_(){ delete BIBA.urls[BIBA.parts[BIBA.i]]; bibAudStop_(); showMsg(bx_('noAudio')); if(S.view==='bible') render(); }
function bibAudStop_(){ clearTimeout(BIBA.tm); BIBA.on=false; BIBA.wait=false; BIBA.n++; if(BIBA.el){ BIBA.el.pause(); BIBA.el.removeAttribute('src'); } }
function bibAudStart_(ref, T){
  var a=bibAudEl_(), m=/^(\S+) (\d+)(?:-(\d+))?/.exec(ref); if(!a || !m) return;
  BIBA.parts=[]; if(T.tr==='ESV' && ref.indexOf(':')>-1) BIBA.parts=[ref]; else for(var c=Number(m[2]); c<=Number(m[3]||m[2]); c++) BIBA.parts.push(m[1]+' '+c);   // the BSB's recordings are whole chapters
  BIBA.on=true; BIBA.host=0; BIBA.ref=ref; BIBA.tr=T.tr; BIBA.au=T.au||''; BIBA.urls={};
  if(T.tr==='ESV'){ BIBA.wait=true; try { a.src=LIB_SILENCE; var p=a.play(); if(p && p.catch) p.catch(function(){}); } catch(e){} }   // iPhone: sound has to begin inside the tap
  bibAudPlay_(0); render();
}
function bibAudPlay_(i){
  var a=BIBA.el, part=BIBA.parts[i], n=++BIBA.n; BIBA.i=i; BIBA.wait=true; bibAudPaint_();
  var go=function(url){ if(n!==BIBA.n || !BIBA.on) return; BIBA.urls[part]=url; BIBA.wait=false; a.src=url; a.defaultPlaybackRate=a.playbackRate=bibRate_();
    clearTimeout(BIBA.tm); BIBA.tm=setTimeout(function(){ if(n===BIBA.n && BIBA.on && !a.paused && a.readyState<3) bibAudNext_(); }, BIB_AUD_WAIT);
    var p=a.play(); if(p && p.catch) p.catch(function(){ bibAudPaint_(); }); bibAudPaint_(); };
  if(BIBA.urls[part]){ go(BIBA.urls[part]); return; }
  if(BIBA.tr==='BSB'){ go(bibHaysUrl_(part, BIBA.au, BIBA.host)); return; }
  var no=function(){ if(n===BIBA.n && BIBA.on) bibAudFail_(); };
  run('bibleAudio',[S.auth.user,S.auth.pin,part], function(d){ if(d && d.ok && /^https:\/\//.test(d.url||'')) go(d.url); else no(); }, no);
}
function bibAudHtml_(){
  return '<div class="bibAud" id="bibAud"><button class="libPBtn bibAudPlay" id="bibAudPlay">▶</button><button class="libPBtn" id="bibAudBack" aria-label="'+esc(t('Back 15 seconds'))+'">⟲<small>15</small></button>'+
    '<div class="libPMid"><input type="range" id="bibAudSeek" min="0" max="1000" value="0" aria-label="'+esc(t('Where you are'))+'"><div class="libPTime"><span id="bibAudNow">0:00</span>'+(BIBA.parts.length>1 || BIBA.parts[0]!==BIBA.ref ? '<span id="bibAudPart"></span>' : '')+'<span id="bibAudEnd"></span></div></div>'+
    '<button class="libPBtn" id="bibAudFwd" aria-label="'+esc(t('Forward 15 seconds'))+'">⟳<small>15</small></button><button class="libPBtn libPRate" id="bibAudRate" aria-label="'+esc(t('Speed'))+'">'+bibRate_()+'×</button>'+
    '<button class="libPBtn bibAudX" id="bibAudX" aria-label="'+esc(bx_('stop'))+'">✕</button></div>';
}
function bibAudPaint_(){
  var a=BIBA.el, b=document.getElementById('bibAudPlay'), sk=document.getElementById('bibAudSeek'); if(!a || !b || !sk) return;
  var load=BIBA.wait || (!a.paused && a.readyState<3 && !a.ended), going=load || !a.paused, d=!BIBA.wait && isFinite(a.duration) ? a.duration : 0, c=BIBA.wait ? 0 : a.currentTime||0;
  b.textContent=load ? '…' : going ? '❚❚' : '▶'; b.setAttribute('aria-label', going ? t('Pause') : bx_('play'));
  if(!BIBA.seek){ sk.value=d ? Math.round(c/d*1000) : 0; document.getElementById('bibAudNow').textContent=libFmtT_(c); }
  document.getElementById('bibAudEnd').textContent=d ? '−'+libFmtT_(d-c) : '';
  var pt=document.getElementById('bibAudPart'); if(pt) pt.textContent=bibPartName_(BIBA.parts[BIBA.i]);
}
function bibAudSkip_(sec){
  var a=BIBA.el; if(!a || BIBA.wait) return; var to=(a.currentTime||0)+sec;
  if(a.duration && to>=a.duration && BIBA.i+1<BIBA.parts.length){ bibAudPlay_(BIBA.i+1); return; }
  if(to<0 && (a.currentTime||0)<2 && BIBA.i>0){ bibAudPlay_(BIBA.i-1); return; }
  try { a.currentTime=Math.max(0, a.duration ? Math.min(to, a.duration-.1) : to); } catch(e){} bibAudPaint_();
}
function bindBibAud_(){
  if(BIBA.on && !bibAudHere_()) bibAudStop_();   // gone to another passage, language or page
  var on=function(id, fn){ var el=document.getElementById(id); if(el) el.onclick=fn; };
  on('bibListen', function(){ var ref=bibReadRef_(S.bib.read), T=(S.bibText||{})[bibTextKey_(ref)]; if(!bibCanHear_(T)) return; gpTap(); bibAudStart_(ref, T); });
  if(!BIBA.on) return;
  on('bibAudPlay', function(){ var a=BIBA.el; gpTap(); if(BIBA.wait) return; if(a.paused){ var p=a.play(); if(p && p.catch) p.catch(function(){}); } else a.pause(); });
  on('bibAudBack', function(){ gpTap(); bibAudSkip_(-15); }); on('bibAudFwd', function(){ gpTap(); bibAudSkip_(15); });
  on('bibAudRate', function(){ gpTap(); var r=LIB_RATES[(LIB_RATES.indexOf(bibRate_())+1)%LIB_RATES.length]; lsSet('gp-bib-rate', String(r)); BIBA.el.defaultPlaybackRate=BIBA.el.playbackRate=r; this.textContent=r+'×'; });
  on('bibAudX', function(){ gpTap(); bibAudStop_(); render(); });
  var sk=document.getElementById('bibAudSeek');
  if(sk){ var g=gpSlideGuard(sk, null, function(){ BIBA.seek=false; bibAudPaint_(); });
    sk.oninput=function(){ if(g.scrolling()) return; BIBA.seek=true; if(BIBA.el.duration) document.getElementById('bibAudNow').textContent=libFmtT_(sk.value/1000*BIBA.el.duration); };
    sk.onchange=function(){ BIBA.seek=false; if(g.scrolling() || BIBA.wait || !isFinite(BIBA.el.duration)){ bibAudPaint_(); return; } try { BIBA.el.currentTime=sk.value/1000*BIBA.el.duration; } catch(e){} }; }
  bibAudPaint_();
}
/* the next part of the day, then the next day; at your own pace, the next chapter */
function bibPrevOf_(R){ if(R.ch>1) return { own:R.own, ch:R.ch-1, lib:R.lib }; var b=GP_BIBLE.books[GP_BIBLE.books.indexOf(bibBook_(R.own))-1]; return b ? { own:b[0], ch:b[3], lib:R.lib } : null; }
function bibNextOf_(R){
  if(R.own){ var b=bibBook_(R.own); if(R.ch<b[3]) return { own:R.own, ch:R.ch+1, lib:R.lib };
    var i=GP_BIBLE.books.indexOf(b); return GP_BIBLE.books[i+1] ? { own:GP_BIBLE.books[i+1][0], ch:1, lib:R.lib } : null; }
  var P=bibPlan_(R.plan); if(!P) return null;
  if(R.part+1<P.read[R.day-1].length) return { plan:R.plan, day:R.day, part:R.part+1 };
  return R.day<P.days ? { plan:R.plan, day:R.day+1, part:0 } : null;
}
function bibSave_(op, x, then, fail){
  run('bibleSave',[S.auth.user,S.auth.pin,op,x],function(d){
    if(d && d.ok){ S.bible=d.me; if(then) then(d); if(op!=='start' && op!=='stop' && x.on!==false) bibHabit_(); if(S.view==='bible') render(); if(S.votdPop) votdDraw_(); }
    else { if(fail) fail(); showMsg(t('Could not save')); if(S.view==='bible') render(); }
  }, function(){ if(fail) fail(); showMsg(t('Could not save')); if(S.view==='bible') render(); });
}
/* reading anything today ticks the Bible reading habit, when it is one of yours and not ticked yet */
function bibHabit_(){
  if(S.teamApp) return;   // a team's app has no habits
  try {
    if(typeof myHabits!=='function' || !myHabits().some(function(hb){ return hb.id==='bible'; })) return;
    if(!todayHabitMap().bible) toggleHabit('bible');
  } catch(e){}
}
function bibTick_(plan, day, part, on, then){
  var P=bibPlan_(plan), me=bibMe_(), rec=me.plans[plan]; if(!P || !rec) return;
  gpTap();
  /* shown at once */
  var n=P.read[day-1].length, cur=[]; for(var i=0;i<n;i++) if(bibPartDone_(rec, day, i)) cur.push(i);
  if(part===-1) cur=on ? P.read[day-1].map(function(_,i){ return i; }) : []; else if(on){ if(cur.indexOf(part)===-1) cur.push(part); } else cur=cur.filter(function(i){ return i!==part; });
  rec.done=rec.done||{}; if(cur.length>=n) rec.done[String(day)]=1; else if(cur.length) rec.done[String(day)]=cur; else delete rec.done[String(day)];
  if(on){ me.log[bibToday_()]=(me.log[bibToday_()]||0)+1; S.bible=me; }
  if(on && cur.length>=n && typeof gpConfetti==='function') gpConfetti();
  render(); if(S.votdPop) votdDraw_();
  bibSave_('tick', { plan:plan, day:day, part:part, parts:n, on:on }, then);
}
/* a whole chapter from the Read tab */
function bibReadGo_(book, ch){ S.bib.rbook=book; S.bib.readFrom={ rbook:book }; S.bib.read={ own:book, ch:ch, lib:true }; render(); window.scrollTo(0,0); }
function bindBible_(){
  bindBibAud_();
  if(S.view!=='bible') return;
  var on=function(id, fn){ var el=document.getElementById(id); if(el) el.onclick=fn; };
  on('bibBack', function(){ if(S.bib && S.bib.read){ var b=S.bib.readFrom||{}; if(b.rbook) S.bib.rbook=S.bib.read.own; S.bib.read=null; S.bib.plan=b.plan||null; S.bib.own=b.own||false; }
    else if(S.bib && (S.bib.plan || S.bib.own)){ S.bib.plan=null; S.bib.own=false; S.bib.ownBook=null; }
    else if(S.bib && S.bib.rbook){ S.bib.rbook=null; }
    else { S.view='week'; } render(); window.scrollTo(0,0); });
  on('bibRetry', function(){ S.bibError=false; bibLoad_(); render(); });
  document.querySelectorAll('[data-bibtab]').forEach(function(b){ b.onclick=function(){ S.bib.tab=b.getAttribute('data-bibtab'); S.bib.plan=null; S.bib.own=false; S.bib.rbook=null; S.bib.q=''; render(); }; });
  document.querySelectorAll('[data-bibrbook]').forEach(function(b){ b.onclick=function(){ gpTap(); S.bib.rbook=b.getAttribute('data-bibrbook'); render(); window.scrollTo(0,0); }; });
  document.querySelectorAll('[data-bibrch]').forEach(function(b){ b.onclick=function(){ var p=b.getAttribute('data-bibrch').split('|'); gpTap(); bibReadGo_(p[0], Number(p[1])); }; });
  document.querySelectorAll('[data-biblang]').forEach(function(b){ b.onclick=function(){ gpTap(); lsSet('gp-bib-lang', b.getAttribute('data-biblang')); render(); }; });
  on('bibAgain', function(){ delete S.bibText[bibTextKey_(bibReadRef_(S.bib.read))]; render(); });
  var fi=document.getElementById('bibFind');
  if(fi){ fi.oninput=bibFindRun_; if(fi.value) bibFindRun_();
    fi.onkeydown=function(e){ if(e.key!=='Enter') return; var hit=bibFindRun_()[0], m=/\D\s*(\d+)\s*$/.exec(fi.value), c=m ? Number(m[1]) : 0; if(!hit) return;
      e.preventDefault(); if(c>=1 && c<=bibBook_(hit)[3]) bibReadGo_(hit, c); else { S.bib.rbook=hit; render(); window.scrollTo(0,0); } }; }
  document.querySelectorAll('[data-bibplan]').forEach(function(b){ b.onclick=function(){ S.bib.plan=b.getAttribute('data-bibplan'); render(); window.scrollTo(0,0);
    setTimeout(function(){ var n=document.getElementById('bibDayNow'); if(n && n.scrollIntoView) n.scrollIntoView({ block:'center' }); }, 60); }; });
  document.querySelectorAll('[data-bibownopen]').forEach(function(b){ b.onclick=function(){ S.bib.own=true; S.bib.plan=null; render(); window.scrollTo(0,0); }; });
  document.querySelectorAll('[data-bibbook]').forEach(function(b){ b.onclick=function(){ var k=b.getAttribute('data-bibbook'); S.bib.ownBook=S.bib.ownBook===k ? null : k; render(); }; });
  document.querySelectorAll('[data-bibch]').forEach(function(b){ b.onclick=function(){
    var p=b.getAttribute('data-bibch').split('|'), me=bibMe_(), l=me.own[p[0]]||[], c=Number(p[1]), was=l.indexOf(c)>-1;
    gpTap(); me.own[p[0]] = was ? l.filter(function(x){ return x!==c; }) : l.concat([c]); if(!was) me.log[bibToday_()]=(me.log[bibToday_()]||0)+1; S.bible=me; render();
    bibSave_('own', { book:p[0], ch:c, on:!was });
  }; });
  document.querySelectorAll('[data-bibownread]').forEach(function(b){ b.onclick=function(){ var p=b.getAttribute('data-bibownread').split('|');
    S.bib.readFrom={ own:!!S.bib.own }; S.bib.read={ own:p[0], ch:Number(p[1]) }; render(); window.scrollTo(0,0); }; });
  document.querySelectorAll('[data-bibread]').forEach(function(b){ b.onclick=function(){ var p=b.getAttribute('data-bibread').split('|');
    S.bib.readFrom={ plan:S.bib.plan||null }; S.bib.read={ plan:p[0], day:Number(p[1]), part:Number(p[2]) }; render(); window.scrollTo(0,0); }; });
  document.querySelectorAll('[data-bibtick]').forEach(function(b){ b.onclick=function(){ var p=b.getAttribute('data-bibtick').split('|');
    bibTick_(p[0], Number(p[1]), Number(p[2]), b.getAttribute('aria-pressed')!=='true'); }; });
  document.querySelectorAll('[data-bibstart]').forEach(function(b){ b.onclick=function(){ var p=b.getAttribute('data-bibstart').split('|');
    gpTap(); bibSave_('start', { plan:p[0], start:p[1] }, function(){ S.bib.plan=null; S.bib.tab='today'; window.scrollTo(0,0); if(typeof gpConfetti==='function') gpConfetti(); }); }; });
  document.querySelectorAll('[data-bibstop]').forEach(function(b){ b.onclick=function(){ if(!gpAsk_(t('Stop this plan? What you have read stays ticked if you start it again.'))) return;
    bibSave_('stop', { plan:b.getAttribute('data-bibstop') }, function(){ S.bib.plan=null; }); }; });
  on('bibMark', function(){ var R=S.bib.read, me=bibMe_(), was=document.getElementById('bibMark').getAttribute('aria-pressed')==='true';
    if(R.own){ var l=me.own[R.own]||[]; gpTap(); me.own[R.own]=was ? l.filter(function(x){ return x!==R.ch; }) : l.concat([R.ch]); if(!was) me.log[bibToday_()]=(me.log[bibToday_()]||0)+1; S.bible=me; render(); bibSave_('own', { book:R.own, ch:R.ch, on:!was }); return; }
    if(!me.plans[R.plan]){ showMsg(t('Start this plan first')); return; }
    bibTick_(R.plan, R.day, R.part, !was); });
  on('bibPrevPart', function(){ var pv=bibPrevOf_(S.bib.read); if(pv){ S.bib.read=pv; render(); window.scrollTo(0,0); } });
  on('bibNextPart', function(){ var nx=bibNextOf_(S.bib.read); if(nx){ S.bib.read=nx; render(); window.scrollTo(0,0); } });
  bindVotd_();
}
