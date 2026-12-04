/* ==================== The verse of the day (Dec 2026, Andrew) ====================
   "A small verse of the day … when you click on it, it'll pop up and show the verse with a cool, nice imagery … the same
   for everyone each day … everyone can comment in it … an encouragement for everyone to see live, and people can like it
   and react to it." Step 1 of the Bible section (reading plans and reading groups come next).
   - My Home: a slim strip above the dashboard card (votdStripHtml_, #votdStrip) — the reference and the first words.
   - The pop-up (#votdRoot, drawn by votdDraw_ without a render, so typing and scrolling are kept): soft glowing colour
     behind the verse (a different glow each day), the verse in the ESV once the site has its key (GP_ESV_KEY), else the
     reference with "Read it in the Bible app"; reactions on the verse; the wall — everyone's encouragements, newest first,
     with reactions on each, and a box to write one. While it is open it asks again every VOTD_POLL_MS, so it is live.
   - A Bible widget for the dashboard card (19-ux.js `bible`, added with ＋) opens the same pop-up.
   Server: getVerseOfDay / votdComment / votdReact / votdDelete (api.js "The verse of the day"); the boot's `votd`. */
var VOTD_POLL_MS=15000;
function votdOn_(){ return !!(S.votd && S.me && S.auth && S.auth.user && !S.guest && !S.student && !S.board && !S.stuPreview); }
function votdStripHtml_(){
  if(!votdOn_()) return '';
  var V=S.votd, words=V.text ? V.text : t('Tap to read today’s verse');
  return '<button class="votdStrip" id="votdStrip" data-votd="1"><span class="votdSpark" aria-hidden="true">✦</span>'+
    '<span class="votdStripTxt"><small>'+esc(t('Verse of the day'))+' · '+esc(V.ref)+(V.n ? ' · 💬 '+V.n : '')+'</small><span>'+esc(words)+'</span></span></button>';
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
  var date=(D && D.date)||V.date, ref=(D && D.ref)||V.ref||'', text=(D ? D.text : V.text)||'', link=(D && D.link)||V.link||'';
  var h='<div class="votdPop" role="dialog" aria-modal="true" aria-label="'+esc(t('Verse of the day'))+'">'+votdGlowHtml_(date)+
    '<button class="votdX" id="votdClose" aria-label="'+esc(t('Close'))+'">✕</button>'+
    '<div class="votdScroll" id="votdScroll"><div class="votdVerse">'+
      '<div class="votdKicker">✦ '+esc(t('Verse of the day'))+'</div>'+
      (text ? '<blockquote class="votdText" id="votdText">'+esc(text)+'</blockquote>' : '<div class="votdText none" id="votdText">'+esc(ref)+'</div>')+
      '<div class="votdRef">'+esc(ref)+(text ? ' <span>ESV</span>' : '')+'</div>'+
      (D ? votdReactsHtml_({ counts:D.react && D.react.counts, mine:D.react && D.react.mine }, '', D.reacts) : '')+
      '<div class="votdLinks">'+
        (link ? '<a class="votdBtn" id="votdOpenApp" href="'+esc(link)+'" target="_blank" rel="noopener">📖 '+esc(text ? t('Read it in the Bible app') : t('Read it in the Bible app (ESV)'))+'</a>' : '')+
        (D && D.chapter ? '<a class="votdBtn" id="votdChapter" href="'+esc(D.chapter)+'" target="_blank" rel="noopener">'+esc(gpT('Read {chapter}',{chapter:D.chapterRef}))+'</a>' : '')+
        (text ? '<button class="votdBtn" id="votdCopy">'+esc(t('Copy'))+'</button>' : '')+
      '</div>'+
      (D && D.copyright ? '<p class="votdFine">'+esc(D.copyright)+'</p>' : '')+
    '</div>';
  h+='<div class="votdWall" id="votdWall"><div class="votdWallHead"><b>'+esc(t('Encouragements'))+'</b>'+
    '<span class="hint">'+esc(t('For everyone at YWAM GP to see'))+'</span></div>';
  h+='<div class="votdWrite"><textarea id="votdIn" rows="2" maxlength="280" placeholder="'+esc(t('Write something that encourages everyone…'))+'">'+esc(P.draft||'')+'</textarea>'+
    '<button class="btn" id="votdSend"'+(P.sending?' disabled':'')+'>'+esc(P.sending ? t('Sending…') : t('Share'))+'</button></div>';
  if(!D) h+='<p class="hint votdLoading">'+esc(P.err || t('Loading…'))+'</p>';
  else if(!D.comments.length) h+='<p class="hint votdEmpty" id="votdEmpty">'+esc(t('Nobody has written yet today. Be the first to encourage everyone.'))+'</p>';
  else h+='<div class="votdList" id="votdList">'+D.comments.map(function(c){
    return '<div class="votdC" data-votdc="'+esc(c.id)+'">'+avatarHtml({ name:c.name, photo:c.photo }, 'sm votdAv')+
      '<div class="votdCBody"><div class="votdCHead"><b>'+esc(c.name)+'</b><span>'+esc(c.campus ? t(campusName(c.campus)) : '')+' · '+esc(prAgo_(c.at))+'</span>'+
        (c.mine ? '<button class="linkbtn inline votdDel" data-votddel="'+esc(c.id)+'" aria-label="'+esc(t('Delete'))+'">✕</button>' : '')+'</div>'+
        '<div class="votdCText">'+esc(c.text)+'</div>'+votdReactsHtml_(c.react, c.id, D.reacts)+'</div></div>';
  }).join('')+'</div>';
  return h+'</div></div></div>';
}
function votdOpen_(){
  if(!votdOn_()) return;
  gpTap();
  var keep=S.votdKeep && S.votdKeep.date===S.votd.date ? S.votdKeep : null;
  S.votdPop={ draft:(keep && keep.draft)||'', d:keep ? keep.d : null };
  votdDraw_(); votdLoad_();
  clearInterval(S.votdTimer);
  S.votdTimer=setInterval(function(){ if(!S.votdPop){ clearInterval(S.votdTimer); return; } if(!document.hidden && !S.votdPop.sending) votdLoad_(true); }, S.votdPollMs || VOTD_POLL_MS);
}
function votdClose_(){
  clearInterval(S.votdTimer); S.votdTimer=null;
  if(S.votdPop && S.votdPop.d) S.votdKeep={ date:S.votdPop.d.date, d:S.votdPop.d, draft:S.votdPop.draft||'' };   // open again: no wait for the wall
  S.votdPop=null;
  var r=document.getElementById('votdRoot'); if(r) r.remove();
  document.body.classList.remove('votdOn');
  var st=document.getElementById('votdStrip'); if(st){ var w=document.createElement('div'); w.innerHTML=votdStripHtml_(); if(w.firstChild){ st.parentNode.replaceChild(w.firstChild, st); bindVotd_(); } }
}
function votdTake_(d){
  if(!d || !d.ok || !S.votdPop) return;
  S.votdPop.d=d; S.votdPop.err='';
  S.votd=Object.assign({}, S.votd||{}, { date:d.date, ref:d.ref, link:d.link, text:d.text||(S.votd && S.votd.text)||'', n:d.comments.length });
  votdDraw_();
}
function votdLoad_(quiet){
  run('getVerseOfDay',[S.auth.user,S.auth.pin],function(d){ if(d && d.ok) votdTake_(d); else if(!quiet && S.votdPop){ S.votdPop.err=t('Could not load'); votdDraw_(); } },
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
  var root=document.getElementById('votdRoot');
  if(root && !root._esc){ root._esc=true; root.addEventListener('keydown', function(e){ if(e.key==='Escape') votdClose_(); }); }
  var inp=document.getElementById('votdIn'); if(inp) inp.oninput=function(){ P.draft=inp.value; };
  on('votdCopy', function(){ var D=P.d; if(D && D.text && typeof gpCopyText_==='function') gpCopyText_('“'+D.text+'” — '+D.ref+' (ESV)'); });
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
}
