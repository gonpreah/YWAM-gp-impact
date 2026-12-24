/* ==================== Teach this book — beta part 'teach' (Dec 2026, Uriah) ====================
   "Can you make slideshows for all of the books in [Khmer] and English? And then just easy presentation for people who want to … teach it."
   On every Library book's page: 🧑‍🏫 Teach this book → a card (`#tchCard`): the language (English · ខ្មែរ · both), how long (15 · 30 minutes · every
   idea), ▶ Start, ⬇ PowerPoint, 🖨 the teacher's notes.
   - The slides are made from the book's own summary (library.js / library-km.js: what the teacher says) and a few words written for the room
     (library-teach.js, `GP_TEACH[id]` = {top:[3 idea numbers], en|km: {open, i:[[3 points] an idea], q:[3 questions]}}), loaded when the card opens.
     `tchDeck_` is the one list of slides; the screen, the PowerPoint and the notes all draw it.
   - Presenting (`#tchLayer`, outside #main, so nothing redraws under it): the slide fills a TV or a computer (N or 📝 shows the notes); held upright, a
     phone has the slide on top and what to say under it. A tap, a swipe, the arrows or the space bar turn it; the screen stays awake.
   - The PowerPoint is written on the phone (`tchPptx_`: plain Office XML in a stored zip, notes included); nothing is sent anywhere.
   The slides look the same in light and dark: their colours are set on the slide, not from the theme. Words are inline {en, km} (Khmer drafts). */
var TCH_TX={
  go:{en:'Teach this book',km:'បង្រៀនសៀវភៅនេះ'}, sub:{en:'Slides are ready. Your notes say what to say.',km:'ស្លាយរួចរាល់ហើយ។ កំណត់ចំណាំប្រាប់អ្នកពីអ្វីដែលត្រូវនិយាយ។'},
  lang:{en:'Slides in',km:'ស្លាយជាភាសា'}, both:{en:'Both',km:'ទាំងពីរ'}, len:{en:'How long?',km:'រយៈពេលប៉ុន្មាន?'}, l15:{en:'15 min',km:'១៥ នាទី'}, l30:{en:'30 min',km:'៣០ នាទី'}, all:{en:'Every idea',km:'គ្រប់គំនិត'},
  is:{en:'{n} slides · {k} key ideas',km:'ស្លាយ {n} · គំនិតសំខាន់ {k}'}, start:{en:'Start',km:'ចាប់ផ្តើម'}, pptx:{en:'PowerPoint',km:'PowerPoint'}, print:{en:'Print the notes',km:'បោះពុម្ពកំណត់ចំណាំ'},
  loading:{en:'Getting the slides…',km:'កំពុងយកស្លាយ…'}, failed:{en:'The slides could not load. Check your connection and try again.',km:'មិនអាចផ្ទុកស្លាយបានទេ។ សូមពិនិត្យអ៊ីនធឺណិត ហើយព្យាយាមម្តងទៀត។'}, retry:{en:'Try again',km:'ព្យាយាមម្តងទៀត'},
  making:{en:'Making the PowerPoint…',km:'កំពុងធ្វើ PowerPoint…'}, made:{en:'The PowerPoint is ready',km:'PowerPoint រួចរាល់ហើយ'}, noMake:{en:'Could not save the file here. Try it on a computer.',km:'មិនអាចរក្សាទុកឯកសារនៅទីនេះបានទេ។ សូមសាកល្បងលើកុំព្យូទ័រ។'},
  tv:{en:'On a TV or projector: open the app on the computer that is plugged in, or use the PowerPoint. On your phone: hold it upright to see your notes.',km:'លើទូរទស្សន៍ ឬម៉ាស៊ីនបញ្ចាំង៖ បើកកម្មវិធីលើកុំព្យូទ័រដែលបានភ្ជាប់ ឬប្រើ PowerPoint។ លើទូរស័ព្ទ៖ កាន់បញ្ឈរ ដើម្បីឃើញកំណត់ចំណាំ។'},
  notes:{en:'Notes',km:'កំណត់ចំណាំ'}, next:{en:'Next',km:'បន្ទាប់'}, prev:{en:'Back',km:'ថយក្រោយ'}, close:{en:'Close',km:'បិទ'}, end:{en:'Finish',km:'បញ្ចប់'}, say:{en:'What to say',km:'អ្វីដែលត្រូវនិយាយ'}
};
function tch_(k, v){ var x=TCH_TX[k]||{ en:k }, s=LANG==='km' && x.km ? x.km : x.en; Object.keys(v||{}).forEach(function(i){ s=s.split('{'+i+'}').join(v[i]); }); return s; }
/* the words every deck shares, on the slides and in the notes */
var TCH_S={
  lib:{en:'YWAM GP Library',km:'បណ្ណាល័យ YWAM GP'}, by:{en:'by {a}',km:'ដោយ {a}'}, ask:{en:'Before we start',km:'មុនពេលចាប់ផ្តើម'}, big:{en:'The big idea',km:'គំនិតធំ'}, idea:{en:'Key idea {n}',km:'គំនិតទី {n}'},
  talk:{en:'Talk in threes',km:'ពិភាក្សាជាក្រុមបីនាក់'}, quiz:{en:'What do you remember?',km:'តើអ្នកចាំអ្វីខ្លះ?'}, doIt:{en:'Try it this week',km:'សាកល្បងសប្តាហ៍នេះ'}, end:{en:'Remember this',km:'ចងចាំចំណុចនេះ'},
  own:{en:'A summary in our own words — read the book itself too',km:'សេចក្តីសង្ខេបជាពាក្យរបស់យើង — សូមអានសៀវភៅផងដែរ'}, ownGp:{en:'An original guide made at YWAM GP',km:'មគ្គុទ្ទេសក៍ដើមបង្កើតនៅ YWAM GP'}
};
var TCH_EOS=' · EOS® is a trademark of EOS Worldwide; we are not affiliated with them.';
var TCH_N={
  cover:{en:'Before you teach\n• Read the notes once out loud. Say them in your own words, not from the page.\n• Add one story of your own. People remember stories.\n• Pray for the people who will be in the room.\n• Keep each idea to about three minutes, and finish on time.',km:'មុនពេលបង្រៀន\n• អានកំណត់ចំណាំម្តងឲ្យឮៗ។ និយាយជាពាក្យរបស់អ្នក កុំអានតាមក្រដាស។\n• បន្ថែមរឿងផ្ទាល់ខ្លួនមួយ។ មនុស្សចងចាំរឿង។\n• អធិស្ឋានសម្រាប់អ្នកដែលនឹងមកស្តាប់។\n• គំនិតនីមួយៗប្រហែលបីនាទី ហើយបញ្ចប់ឲ្យទាន់ម៉ោង។'},
  ask:{en:'Ask the question, then wait. Let two or three people answer. Thank them; don’t correct them. Then say: “Let’s see what this book says.”',km:'សួរសំណួរ រួចរង់ចាំ។ ឲ្យពីរ ឬបីនាក់ឆ្លើយ។ អរគុណពួកគេ កុំកែតម្រូវ។ បន្ទាប់មកនិយាយថា «តោះមើលអ្វីដែលសៀវភៅនេះនិយាយ»។'},
  idea:{en:'Ask: “Where have you seen this?”',km:'សួរ៖ «តើអ្នកធ្លាប់ឃើញរឿងនេះនៅឯណា?»'},
  talk:{en:'Put people in groups of three, for about five minutes. Then hear from two or three groups.\n\nFor us at YWAM GP:',km:'ចែកមនុស្សជាក្រុមបីនាក់ ប្រហែលប្រាំនាទី។ បន្ទាប់មកស្តាប់ពីរ ឬបីក្រុម។\n\nសម្រាប់យើងនៅ YWAM GP៖'},
  quiz:{en:'Let people call out the answer, or hold up fingers for 1, 2, 3 or 4. The next slide shows it.',km:'ឲ្យគេប្រាប់ចម្លើយឮៗ ឬលើកម្រាមដៃសម្រាប់ ១ ២ ៣ ឬ ៤។ ស្លាយបន្ទាប់បង្ហាញចម្លើយ។'},
  quizA:{en:'Ask someone who got it right to say why.',km:'សុំអ្នកដែលឆ្លើយត្រូវប្រាប់ពីមូលហេតុ។'},
  doIt:{en:'Ask everyone to choose one and tell the person beside them. Say you will ask next week how it went.',km:'សុំឲ្យម្នាក់ៗជ្រើសរើសមួយ ហើយប្រាប់អ្នកនៅក្បែរ។ ប្រាប់ថាអ្នកនឹងសួរសប្តាហ៍ក្រោយ។'},
  end:{en:'Read it together out loud. Close in prayer: thank God for what He showed you, and ask Him to help each person do their one thing.',km:'អានវាជាមួយគ្នាឲ្យឮៗ។ បញ្ចប់ដោយការអធិស្ឋាន៖ អរព្រះគុណព្រះជាម្ចាស់សម្រាប់អ្វីដែលទ្រង់បានបង្ហាញ ហើយសូមទ្រង់ជួយម្នាក់ៗធ្វើចំណុចមួយរបស់ខ្លួន។'}
};
function tchOn_(){ return typeof featureOn_==='function' && featureOn_('teach') && !!S.me && !S.guest && !S.student && !S.teamApp; }
function tchT_(){ return S.tch || (S.tch={ open:'', lang:LANG==='km' ? 'km' : 'en', len:'30', at:0, notes:false }); }
/* the slides' own words, the first time a card opens */
function tchLoad_(){
  var T=tchT_(); if(typeof GP_TEACH!=='undefined' || T.loading) return; T.loading=true; T.err=false;
  var sc=document.createElement('script'), done=function(bad){ T.loading=false; T.err=!!bad; if(bad) sc.remove(); if(S.view==='library') render(); };
  sc.src='library-teach.js'; sc.setAttribute('data-optional',''); sc.onload=function(){ done(false); }; sc.onerror=function(){ done(true); }; document.head.appendChild(sc);
}
function tchKm_(b){ return typeof GP_LIBRARY_KM!=='undefined' ? GP_LIBRARY_KM[b.id] : null; }
function tchReady_(b){ var T=tchT_(); if(typeof GP_TEACH==='undefined'){ if(!T.err) tchLoad_(); return false; } if(T.lang!=='en' && !tchKm_(b)){ if(!S.libKmError) libLoadKm_(); return false; } return !!GP_TEACH[b.id]; }

/* ---------- the deck ---------- */
function tchIdeas_(b, len){ var n=b.insights.length, all=b.insights.map(function(x, i){ return i; }), top=GP_TEACH[b.id].top; if(len==='all') return all; if(len==='15') return top.slice();
  var out=top.slice(); all.forEach(function(i){ if(out.length<Math.min(5, n) && out.indexOf(i)<0) out.push(i); }); return out.sort(function(a, c){ return a-c; }); }
/* [{k, ic, over, title, lines, sub, small, note}] — every text {en, km} */
function tchDeck_(b, len){
  var K=tchKm_(b)||{}, X=GP_TEACH[b.id], two=function(en, km){ return { en:en, km:km||en }; }, s=function(k, v){ var o={}; ['en','km'].forEach(function(l){ var x=TCH_S[k][l]; Object.keys(v||{}).forEach(function(i){ x=x.split('{'+i+'}').join(typeof v[i]==='object' ? v[i][l] : v[i]); }); o[l]=x; }); return o; };
  var join=function(a, c){ return { en:a.en+(c ? '\n\n'+c.en : ''), km:a.km+(c ? '\n\n'+c.km : '') }; }, title=two(b.title, K.title), D=[], kq=K.quiz||[], q=len==='15' ? [] : (b.quiz||[]);
  D.push({ k:'cover', over:s('lib'), title:title, sub:s('by',{ a:two(b.author, K.author) }), note:join(TCH_N.cover) });
  D.push({ k:'ask', ic:'💬', over:s('ask'), title:two(X.en.open, X.km.open), note:TCH_N.ask });
  D.push({ k:'big', ic:'💡', over:s('big'), title:two(b.vibe, K.vibe), note:two(b.bigIdea, K.bigIdea) });
  tchIdeas_(b, len).forEach(function(i, n){ var x=b.insights[i], y=(K.insights||[])[i]||{}; D.push({ k:'idea', ic:x.emoji||'✦', over:s('idea',{ n:n+1 }), title:two(x.title, y.title), lines:X.en.i[i].map(function(p, j){ return two(p, X.km.i[i][j]); }), note:join(two(x.body, y.body), TCH_N.idea) }); });
  D.push({ k:'talk', ic:'👥', over:null, title:s('talk'), lines:X.en.q.map(function(p, j){ return two(p, X.km.q[j]); }), note:{ en:TCH_N.talk.en+' '+b.forUs, km:TCH_N.talk.km+' '+(K.forUs||b.forUs) } });
  q.forEach(function(x, i){ var y=kq[i]||{}, l=x.a.map(function(a, j){ return two(a, (y.a||[])[j]); }), base={ ic:'🧠', over:s('quiz'), title:two(x.q, y.q), lines:l }; D.push(Object.assign({ k:'quiz', note:TCH_N.quiz }, base)); D.push(Object.assign({ k:'quiz', right:x.c, note:TCH_N.quizA }, base)); });
  D.push({ k:'do', ic:'🎯', over:null, title:s('doIt'), lines:[].concat(b.tryThis).slice(0,3).map(function(p, j){ return two(p, [].concat(K.tryThis||[])[j]); }), note:TCH_N.doIt });
  D.push({ k:'end', ic:'✦', over:s('end'), title:two(b.oneLine, K.oneLine), sub:title, small:b.shelf==='eos' ? { en:TCH_S.own.en+TCH_EOS, km:TCH_S.own.km+TCH_EOS } : s(b.original ? 'ownGp' : 'own'), note:TCH_N.end });
  return D;
}
function tchWord_(x, lang){ return !x ? '' : lang==='km' ? x.km : x.en; }   // the main words of a slide; with both, Khmer leads and English is under it
function tchMain_(x, lang){ return !x ? '' : lang==='en' ? x.en : x.km; }
function tchUnder_(x, lang){ return x && lang==='both' && x.en!==x.km ? x.en : ''; }
/* how big: in hundredths of the slide's width, the same on the screen and in the PowerPoint */
function tchFs_(txt, big, room){ var n=[].reduce.call(String(txt), function(s, c){ return s+(/[\u17B4-\u17D3\u200B]/.test(c) ? 0.35 : /[\u1780-\u17B3]/.test(c) ? 1.25 : 1); }, 0); return Math.round(Math.max(1.7, Math.min(big, big*Math.sqrt(room/Math.max(1, n))))*100)/100; }
function tchDark_(k){ return k==='cover' || k==='ask' || k==='end'; }
function tchCol_(b){ var sh=libShelf_(b.shelf); return sh.color; }
var TCH_C={ dark:'#17150F', paper:'#FAF6F0', ink:'#17150F', soft:'#5E584C', white:'#FFFFFF', gold:'#FFB323', pale:'#D9D2C4', good:'#0B7A43', goodSoft:'#DDF3E6', line:'#E4DCCD' };

/* ---------- a slide on the screen ---------- */
function tchSlideHtml_(b, d, lang, n, of){
  var dk=tchDark_(d.k), km=lang!=='en', col=tchCol_(b), T=tchMain_(d.title, lang), U=tchUnder_(d.title, lang), wide=!d.lines, both=lang==='both', e=esc, q=both && d.lines ? (d.lines.length>3 ? 0.74 : d.k==='idea' ? 1 : 0.88) : d.lines && d.lines.length>3 ? 0.9 : 1;   // a fuller slide, a little smaller
  var f1=wide ? tchFs_(T, d.k==='cover' ? 8 : 5.6, d.k==='cover' ? 20 : 70) : tchFs_(T, 4.6, 44)*q, h='<div class="tchS tch-'+d.k+(km ? ' km' : '')+(dk ? ' dark' : '')+(q<0.8 ? ' full' : '')+'" style="--tc:'+col+';background:'+(dk ? TCH_C.dark : TCH_C.paper)+';color:'+(dk ? TCH_C.white : TCH_C.ink)+'">';
  if(d.k==='cover'){ var c=libCoverHtml_(b, true); h+='<div class="tchArt">'+c+'</div>'; }
  h+='<div class="tchIn">'+(d.over ? '<p class="tchOver" style="color:'+(dk ? TCH_C.gold : TCH_C.soft)+'">'+(wide && d.ic ? '<i>'+d.ic+'</i> ' : '')+e(tchMain_(d.over, lang))+(both ? ' · '+e(d.over.en) : '')+'</p>' : '')+
    '<div class="tchT">'+(!wide && d.ic ? '<i>'+d.ic+'</i>' : '')+'<div><h2 style="font-size:'+f1+'cqw">'+e(T)+'</h2>'+(U ? '<p class="tchU" style="font-size:'+tchFs_(U, wide ? 3 : 2.4, wide ? 90 : 60)*q+'cqw;color:'+(dk ? TCH_C.pale : TCH_C.soft)+'">'+e(U)+'</p>' : '')+'</div></div>'+
    (d.sub ? '<p class="tchSub" style="color:'+TCH_C.pale+'">'+e(tchMain_(d.sub, lang))+'</p>' : '')+(d.small ? '<p class="tchSmall" style="color:'+TCH_C.pale+'">'+e(tchMain_(d.small, lang))+'</p>' : '');
  if(d.lines) h+='<ol class="tchL">'+d.lines.map(function(x, i){ var m=tchMain_(x, lang), u=tchUnder_(x, lang), on=d.right===i, off=d.right!==undefined && !on;
    return '<li class="'+(on ? 'on' : off ? 'off' : '')+'" style="'+(on ? 'background:'+TCH_C.goodSoft : '')+'"><b style="background:'+(on ? TCH_C.good : col)+';color:'+TCH_C.white+'">'+(on ? '✓' : i+1)+'</b><span><span style="font-size:'+tchFs_(m, both ? 2.9 : 3.3, d.k==='do' ? 60 : 56)*q+'cqw">'+e(m)+'</span>'+(u ? '<small style="font-size:'+tchFs_(u, 2, 80)*q+'cqw;color:'+TCH_C.soft+'">'+e(u)+'</small>' : '')+'</span></li>'; }).join('')+'</ol>';
  return h+'</div>'+(d.k==='cover' ? '' : '<span class="tchNo" style="color:'+(dk ? TCH_C.pale : TCH_C.soft)+'">'+n+' / '+of+'</span>')+'</div>';
}
function tchNoteHtml_(d, lang){ return String(tchMain_(d.note, lang)).split('\n').filter(function(x){ return x.trim(); }).map(function(x){ return '<p>'+esc(x)+'</p>'; }).join('')+(lang==='both' ? '<details><summary>English</summary>'+d.note.en.split('\n').filter(Boolean).map(function(x){ return '<p>'+esc(x)+'</p>'; }).join('')+'</details>' : ''); }

/* ---------- on the book's page ---------- */
function tchBtnHtml_(b){
  if(!tchOn_()) return ''; var T=tchT_(), on=T.open===b.id;
  var h='<button class="btn ghost libListenCta" id="tchGo" aria-expanded="'+on+'">🧑‍🏫 '+esc(tch_('go'))+(typeof betaTag_==='function' ? ' '+betaTag_('teach') : '')+'</button>'; if(!on) return h;
  var seg=function(k, list){ return '<div class="ctSeg tchSeg" role="group">'+list.map(function(x){ return '<button class="ctTab'+(T[k]===x[0] ? ' on' : '')+'" data-tch="'+k+'|'+x[0]+'" aria-pressed="'+(T[k]===x[0])+'">'+esc(x[1])+'</button>'; }).join('')+'</div>'; };
  h+='<section class="card" id="tchCard"><p class="hint" style="margin:0 0 10px">'+esc(tch_('sub'))+'</p><b class="tchLb">'+esc(tch_('lang'))+'</b>'+seg('lang',[['en','English'],['km','ខ្មែរ'],['both',tch_('both')]])+'<b class="tchLb">'+esc(tch_('len'))+'</b>'+seg('len',[['15',tch_('l15')],['30',tch_('l30')],['all',tch_('all')]]);
  if(!tchReady_(b)){ var bad=T.err || (T.lang!=='en' && S.libKmError); return h+'<p class="hint">'+esc(tch_(bad ? 'failed' : 'loading'))+'</p>'+(bad ? '<button class="btn small ghost" data-tch="retry">'+esc(tch_('retry'))+'</button>' : '')+'</section>'; }
  var D=tchDeck_(b, T.len);
  return h+'<div class="tchStrip" id="tchStrip">'+D.map(function(d, i){ return '<button data-tch="at|'+i+'" aria-label="'+esc(tchMain_(d.title, T.lang))+'">'+tchSlideHtml_(b, d, T.lang, i+1, D.length)+'</button>'; }).join('')+'</div><p class="hint tchCount">'+esc(tch_('is',{ n:D.length, k:D.filter(function(d){ return d.k==='idea'; }).length }))+'</p>'+
    '<button class="btn" data-tch="at|0" id="tchStart">▶ '+esc(tch_('start'))+'</button><div class="btnRow"><button class="btn ghost" data-tch="pptx" id="tchPptx">⬇ '+esc(tch_('pptx'))+'</button><button class="btn ghost" data-tch="print" id="tchPrint">🖨 '+esc(tch_('print'))+'</button></div><p class="hint" style="margin:10px 0 0">'+esc(tch_('tv'))+'</p></section>';
}

/* ---------- presenting ---------- */
var _tchWake=null;
function tchDraw_(){
  var T=tchT_(), b=libById_(T.book), L=document.getElementById('tchLayer'); if(!b || !L) return; var D=tchDeck_(b, T.len), d=D[T.at], last=T.at===D.length-1;
  L.className='tchLayer'+(T.notes ? ' notes' : ''); L.style.background=TCH_C.dark; L.style.color=TCH_C.white;
  L.innerHTML='<div class="tchStage">'+tchSlideHtml_(b, d, T.lang, T.at+1, D.length)+'</div><div class="tchNote" id="tchNote"><b style="color:'+TCH_C.gold+'">📝 '+esc(tch_('say'))+'</b>'+tchNoteHtml_(d, T.lang)+'</div>'+
    '<div class="tchBar"><button data-tch="close" aria-label="'+esc(tch_('close'))+'">✕</button><span id="tchTime"></span><button data-tch="notes" aria-pressed="'+T.notes+'" class="tchNb">📝 '+esc(tch_('notes'))+'</button><span class="tchPos">'+(T.at+1)+' / '+D.length+'</span><button data-tch="go|-1" aria-label="'+esc(tch_('prev'))+'"'+(T.at ? '' : ' disabled')+'>‹</button><button data-tch="'+(last ? 'close' : 'go|1')+'" class="tchNx" style="background:'+TCH_C.gold+';color:'+TCH_C.dark+'">'+esc(tch_(last ? 'end' : 'next'))+' ›</button></div>';
  tchTime_(); if(typeof libFitTitles_==='function') libFitTitles_();
}
function tchTime_(){ var e=document.getElementById('tchTime'), T=tchT_(); if(!e) return; var s=Math.floor((Date.now()-T.t0)/1000); e.textContent=Math.floor(s/60)+':'+('0'+s%60).slice(-2); }
function tchOpen_(b, at){
  var T=tchT_(); T.book=b.id; T.at=at||0; T.t0=Date.now(); if(document.getElementById('tchLayer')) return;
  var L=document.createElement('div'); L.id='tchLayer'; L.setAttribute('role','dialog'); L.setAttribute('aria-label', tch_('go')); document.body.appendChild(L); document.body.classList.add('tchOn'); tchDraw_();
  try { if(window.innerWidth>=900 && L.requestFullscreen) L.requestFullscreen().catch(function(){}); } catch(e){}
  try { if(navigator.wakeLock) navigator.wakeLock.request('screen').then(function(w){ _tchWake=w; }, function(){}); } catch(e){}
  T.tick=setInterval(tchTime_, 1000);
  var x0=null, y0=0; L.addEventListener('touchstart', function(e){ var p=e.touches[0]; x0=p && e.touches.length===1 && !(e.target.closest && e.target.closest('.tchNote, .tchBar')) ? p.clientX : null; y0=p ? p.clientY : 0; }, { passive:true });
  L.addEventListener('touchend', function(e){ var p=e.changedTouches[0]; if(x0==null || !p) return; var dx=p.clientX-x0; if(Math.abs(dx)>45 && Math.abs(dx)>Math.abs(p.clientY-y0)*1.3){ T.swiped=Date.now(); tchGo_(dx<0 ? 1 : -1); } }, { passive:true });
}
function tchGo_(n){ var T=tchT_(), b=libById_(T.book), of=b ? tchDeck_(b, T.len).length : 0, at=Math.max(0, Math.min(of-1, T.at+n)); if(at===T.at) return; T.at=at; gpTap(); tchDraw_(); }
function tchClose_(){ var T=tchT_(), L=document.getElementById('tchLayer'); clearInterval(T.tick); if(L) L.remove(); document.body.classList.remove('tchOn'); try { if(document.fullscreenElement) document.exitFullscreen(); } catch(e){} if(_tchWake){ try { _tchWake.release(); } catch(e){} _tchWake=null; } }

/* ---------- the teacher's notes on paper ---------- */
function tchPrint_(b){
  var T=tchT_(), D=tchDeck_(b, T.len), P=document.getElementById('tchPaper'); if(P) P.remove(); P=document.createElement('div'); P.id='tchPaper'; if(T.lang!=='en') P.className='km';
  P.innerHTML='<h1>'+esc(tchMain_(D[0].title, T.lang))+'</h1><p>'+esc(tchMain_(D[0].sub, T.lang))+' · '+esc(tchMain_(TCH_S.lib, T.lang))+'</p>'+D.map(function(d, i){ return '<section><h2>'+(i+1)+'. '+esc(tchMain_(i ? d.title : d.over, T.lang))+'</h2>'+(tchUnder_(d.title, T.lang) && i ? '<p><i>'+esc(d.title.en)+'</i></p>' : '')+(d.lines ? '<ul>'+d.lines.map(function(x, j){ return '<li>'+(d.right===j ? '✓ ' : '')+esc(tchMain_(x, T.lang))+(tchUnder_(x, T.lang) ? ' <i>'+esc(x.en)+'</i>' : '')+'</li>'; }).join('')+'</ul>' : '')+tchNoteHtml_(d, T.lang==='both' ? 'km' : T.lang)+'</section>'; }).join('');
  document.body.appendChild(P); document.body.classList.add('tchPrintOn'); var off=function(){ document.body.classList.remove('tchPrintOn'); P.remove(); window.removeEventListener('afterprint', off); }; window.addEventListener('afterprint', off); window.print(); setTimeout(function(){ if(document.body.classList.contains('tchPrintOn') && !(window.matchMedia && matchMedia('print').matches)) off(); }, 60000);
}

/* ---------- the PowerPoint ---------- */
function tchCrc_(u){ var t=tchCrc_.t, c=0xFFFFFFFF, i, k, n; if(!t){ t=tchCrc_.t=[]; for(n=0;n<256;n++){ c=n; for(k=0;k<8;k++) c=c&1 ? 0xEDB88320^(c>>>1) : c>>>1; t[n]=c>>>0; } c=0xFFFFFFFF; } for(i=0;i<u.length;i++) c=t[(c^u[i])&255]^(c>>>8); return (c^0xFFFFFFFF)>>>0; }
function tchZip_(files){   // [[path, text]] → a plain zip
  var E=new TextEncoder(), out=[], cen=[], off=0, u2=function(v){ return [v&255,(v>>>8)&255]; }, u4=function(v){ return [v&255,(v>>>8)&255,(v>>>16)&255,(v>>>24)&255]; }, len=0;
  files.forEach(function(f){ var nm=E.encode(f[0]), d=E.encode(f[1]), m=[].concat(u2(0x0800), u2(0), u2(0), u2(0x5C21), u4(tchCrc_(d)), u4(d.length), u4(d.length), u2(nm.length), u2(0)), h=new Uint8Array([].concat([0x50,0x4b,3,4], u2(20), m)); out.push(h, nm, d);
    var c=new Uint8Array([].concat([0x50,0x4b,1,2], u2(20), u2(20), m, u2(0), u2(0), u2(0), u4(0), u4(off))); cen.push(c, nm); len+=c.length+nm.length; off+=h.length+nm.length+d.length; });
  return new Blob(out.concat(cen, [new Uint8Array([].concat([0x50,0x4b,5,6], u2(0), u2(0), u2(files.length), u2(files.length), u4(len), u4(off), u2(0)))]), { type:'application/vnd.openxmlformats-officedocument.presentationml.presentation' });
}
function tchPptxFiles_(b, D, lang){
  var W=12192000, H=6858000, X='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n', NS='xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main"', R='http://schemas.openxmlformats.org/officeDocument/2006/relationships/', CT='application/vnd.openxmlformats-officedocument.';
  var x=function(s){ return String(s==null ? '' : s).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g,'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }, hex=function(c){ return c.replace('#','').toUpperCase(); }, pc=function(v){ return Math.round(v*W/100); };
  var rels=function(l){ return X+'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'+l.map(function(r, i){ return '<Relationship Id="rId'+(i+1)+'" Type="'+R+r[0]+'" Target="'+r[1]+'"/>'; }).join('')+'</Relationships>'; };
  var run=function(txt, fs, col, bold){ var km=/[\u1780-\u17FF]/.test(txt); return '<a:r><a:rPr lang="'+(km ? 'km-KH' : 'en-US')+'" sz="'+Math.round(fs*960/50)*50+'"'+(bold ? ' b="1"' : '')+' dirty="0"><a:solidFill><a:srgbClr val="'+hex(col)+'"/></a:solidFill><a:latin typeface="'+(km ? 'Khmer UI' : 'Calibri')+'"/><a:cs typeface="Khmer UI"/></a:rPr><a:t>'+x(txt)+'</a:t></a:r>'; };
  var para=function(runs, al, gap){ return '<a:p><a:pPr algn="'+(al||'l')+'"><a:spcBef><a:spcPts val="'+(gap||0)+'"/></a:spcBef></a:pPr>'+runs+'</a:p>'; };
  var idn=1, box=function(l, t0, w, h, paras, o){ o=o||{}; idn++; return '<p:sp><p:nvSpPr><p:cNvPr id="'+idn+'" name="'+(o.name||'Text')+' '+idn+'"/><p:cNvSpPr'+(o.ph || o.fill ? '' : ' txBox="1"')+'/><p:nvPr>'+(o.ph ? '<p:ph type="'+o.ph+'"/>' : '')+'</p:nvPr></p:nvSpPr><p:spPr><a:xfrm><a:off x="'+pc(l)+'" y="'+pc(t0)+'"/><a:ext cx="'+pc(w)+'" cy="'+pc(h)+'"/></a:xfrm><a:prstGeom prst="'+(o.geom||'rect')+'"><a:avLst/></a:prstGeom>'+(o.fill ? '<a:solidFill><a:srgbClr val="'+hex(o.fill)+'"/></a:solidFill>' : '<a:noFill/>')+'<a:ln><a:noFill/></a:ln></p:spPr><p:txBody><a:bodyPr wrap="square" lIns="0" tIns="0" rIns="0" bIns="0" anchor="'+(o.anchor||'t')+'"><a:normAutofit/></a:bodyPr><a:lstStyle/>'+(paras||'<a:p><a:endParaRPr lang="en-US"/></a:p>')+'</p:txBody></p:sp>'; };
  var tree=function(shapes){ return '<p:spTree><p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/><a:chOff x="0" y="0"/><a:chExt cx="0" cy="0"/></a:xfrm></p:grpSpPr>'+shapes+'</p:spTree>'; }, bg=function(c){ return '<p:bg><p:bgPr><a:solidFill><a:srgbClr val="'+hex(c)+'"/></a:solidFill><a:effectLst/></p:bgPr></p:bg>'; };
  var both=lang==='both', col=tchCol_(b), slide=function(d, i){
    idn=1; var dk=tchDark_(d.k), ink=dk ? TCH_C.white : TCH_C.ink, soft=dk ? TCH_C.pale : TCH_C.soft, T=tchMain_(d.title, lang), U=tchUnder_(d.title, lang), s='', y;
    s+=box(0, 0, 1.2, 56.25, '', { fill:col, name:'Colour' });
    if(!d.lines){
      if(d.over) s+=box(7, 9, 80, 4, para(run((d.ic ? d.ic+'  ' : '')+tchMain_(d.over, lang)+(both ? ' · '+d.over.en : ''), 2.2, dk ? TCH_C.gold : soft, true)));
      s+=box(7, 15, 86, 24, para(run(T, tchFs_(T, d.k==='cover' ? 6.6 : 5, d.k==='cover' ? 40 : 70), ink, true))+(U ? para(run(U, tchFs_(U, 2.8, 90), soft), 'l', 900) : ''), { ph:'title', name:'Title', anchor:'ctr' });
      if(d.sub) s+=box(7, 42, 86, 4, para(run(tchMain_(d.sub, lang), 2.2, soft))); if(d.small) s+=box(7, 47, 86, 4, para(run(tchMain_(d.small, lang), 1.5, soft)));
    } else {
      if(d.over) s+=box(7, 5, 80, 3.4, para(run(tchMain_(d.over, lang)+(both ? ' · '+d.over.en : ''), 1.7, soft, true)));
      s+=box(7, 9, 7, 8, para(run(d.ic||'✦', 4.6, ink)), { anchor:'ctr', name:'Picture' })+box(15, 8.4, 78, 9.4, para(run(T, tchFs_(T, 3.8, 44), ink, true))+(U ? para(run(U, tchFs_(U, 1.9, 60), soft), 'l', 200) : ''), { ph:'title', name:'Title', anchor:'ctr' });
      var n=d.lines.length, step=33/n; d.lines.forEach(function(q, j){ var m=tchMain_(q, lang), u=tchUnder_(q, lang), on=d.right===j; y=20+j*step;
        if(on) s+=box(6, y-0.6, 88, step-0.8, '', { fill:TCH_C.goodSoft, geom:'roundRect', name:'Right' });
        s+=box(7, y+(step-2-3.8)/2, 3.8, 3.8, para(run(on ? '✓' : String(j+1), 1.8, TCH_C.white, true), 'ctr'), { fill:on ? TCH_C.good : col, geom:'ellipse', anchor:'ctr', name:'Number' })+
          box(13, y, 80, step-2, para(run(m, tchFs_(m, both ? 2.4 : 2.8, 56), d.right!==undefined && !on ? TCH_C.soft : ink))+(u ? para(run(u, tchFs_(u, 1.6, 80), TCH_C.soft), 'l', 200) : ''), { anchor:'ctr' }); });
    }
    if(i) s+=box(86, 52.4, 10, 2.4, para(run((i+1)+' / '+D.length, 1.1, soft), 'r'));
    return X+'<p:sld '+NS+'><p:cSld>'+bg(dk ? TCH_C.dark : TCH_C.paper)+tree(s)+'</p:cSld><p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr></p:sld>'; };
  var noteShape=function(id, name, type, idx, l, t0, w, h, body){ return '<p:sp><p:nvSpPr><p:cNvPr id="'+id+'" name="'+name+'"/><p:cNvSpPr><a:spLocks noGrp="1"'+(type==='sldImg' ? ' noRot="1" noChangeAspect="1"' : '')+'/></p:cNvSpPr><p:nvPr><p:ph type="'+type+'"'+(idx ? ' idx="'+idx+'"' : '')+'/></p:nvPr></p:nvSpPr><p:spPr><a:xfrm><a:off x="'+l+'" y="'+t0+'"/><a:ext cx="'+w+'" cy="'+h+'"/></a:xfrm>'+(type==='sldImg' ? '<a:prstGeom prst="rect"><a:avLst/></a:prstGeom><a:noFill/><a:ln w="12700"><a:solidFill><a:prstClr val="black"/></a:solidFill></a:ln>' : '<a:prstGeom prst="rect"><a:avLst/></a:prstGeom>')+'</p:spPr>'+body+'</p:sp>'; };
  var noteBody=function(paras){ return '<p:txBody><a:bodyPr/><a:lstStyle/>'+paras+'</p:txBody>'; }, noteTree=function(paras){ return tree(noteShape(2, 'Slide Image', 'sldImg', '', 685800, 1143000, 5486400, 3086100, '')+noteShape(3, 'Notes', 'body', '1', 685800, 4400550, 5486400, 3600450, noteBody(paras))); };
  var note=function(d){ var txt=lang==='both' ? d.note.km+'\n\nEnglish:\n'+d.note.en : tchMain_(d.note, lang); return X+'<p:notes '+NS+'><p:cSld>'+noteTree(txt.split('\n').map(function(l){ var km=/[\u1780-\u17FF]/.test(l); return l.trim() ? '<a:p><a:r><a:rPr lang="'+(km ? 'km-KH' : 'en-US')+'" dirty="0"/><a:t>'+x(l)+'</a:t></a:r></a:p>' : '<a:p><a:endParaRPr lang="en-US"/></a:p>'; }).join(''))+'</p:cSld><p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr></p:notes>'; };
  var clr=function(n, v){ return '<a:'+n+'><a:srgbClr val="'+v+'"/></a:'+n+'>'; }, font='<a:latin typeface="Calibri"/><a:ea typeface=""/><a:cs typeface="Khmer UI"/>', fill='<a:solidFill><a:schemeClr val="phClr"/></a:solidFill>', ln='<a:ln w="9525">'+fill+'</a:ln>', ef='<a:effectStyle><a:effectLst/></a:effectStyle>';
  var theme=X+'<a:theme xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" name="YWAM GP"><a:themeElements><a:clrScheme name="YWAM GP">'+clr('dk1','17150F')+clr('lt1','FFFFFF')+clr('dk2','5E584C')+clr('lt2','FAF6F0')+clr('accent1',hex(col))+clr('accent2','FFB323')+clr('accent3','0B7A43')+clr('accent4','1F44FF')+clr('accent5','B5321E')+clr('accent6','5E584C')+clr('hlink','1F44FF')+clr('folHlink','5E584C')+'</a:clrScheme><a:fontScheme name="YWAM GP"><a:majorFont>'+font+'</a:majorFont><a:minorFont>'+font+'</a:minorFont></a:fontScheme><a:fmtScheme name="YWAM GP"><a:fillStyleLst>'+fill+fill+fill+'</a:fillStyleLst><a:lnStyleLst>'+ln+ln+ln+'</a:lnStyleLst><a:effectStyleLst>'+ef+ef+ef+'</a:effectStyleLst><a:bgFillStyleLst>'+fill+fill+fill+'</a:bgFillStyleLst></a:fmtScheme></a:themeElements></a:theme>';
  var map='<p:clrMap bg1="lt1" tx1="dk1" bg2="lt2" tx2="dk2" accent1="accent1" accent2="accent2" accent3="accent3" accent4="accent4" accent5="accent5" accent6="accent6" hlink="hlink" folHlink="folHlink"/>', empty='<a:p><a:endParaRPr lang="en-US"/></a:p>';
  idn=1; var phT=box(7, 8, 86, 10, empty, { ph:'title', name:'Title' });
  var F=[['[Content_Types].xml', X+'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/ppt/presentation.xml" ContentType="'+CT+'presentationml.presentation.main+xml"/><Override PartName="/ppt/slideMasters/slideMaster1.xml" ContentType="'+CT+'presentationml.slideMaster+xml"/><Override PartName="/ppt/slideLayouts/slideLayout1.xml" ContentType="'+CT+'presentationml.slideLayout+xml"/><Override PartName="/ppt/notesMasters/notesMaster1.xml" ContentType="'+CT+'presentationml.notesMaster+xml"/><Override PartName="/ppt/theme/theme1.xml" ContentType="'+CT+'theme+xml"/><Override PartName="/ppt/theme/theme2.xml" ContentType="'+CT+'theme+xml"/>'+D.map(function(d, i){ return '<Override PartName="/ppt/slides/slide'+(i+1)+'.xml" ContentType="'+CT+'presentationml.slide+xml"/><Override PartName="/ppt/notesSlides/notesSlide'+(i+1)+'.xml" ContentType="'+CT+'presentationml.notesSlide+xml"/>'; }).join('')+'<Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/></Types>'],
    ['_rels/.rels', X+'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="'+R+'officeDocument" Target="ppt/presentation.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/></Relationships>'],
    ['docProps/core.xml', X+'<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:title>'+x(tchMain_(D[0].title, lang))+'</dc:title><dc:creator>YWAM GP Library</dc:creator></cp:coreProperties>'],
    ['ppt/presentation.xml', X+'<p:presentation '+NS+'><p:sldMasterIdLst><p:sldMasterId id="2147483648" r:id="rId1"/></p:sldMasterIdLst><p:notesMasterIdLst><p:notesMasterId r:id="rId2"/></p:notesMasterIdLst><p:sldIdLst>'+D.map(function(d, i){ return '<p:sldId id="'+(256+i)+'" r:id="rId'+(i+4)+'"/>'; }).join('')+'</p:sldIdLst><p:sldSz cx="'+W+'" cy="'+H+'"/><p:notesSz cx="6858000" cy="9144000"/></p:presentation>'],
    ['ppt/_rels/presentation.xml.rels', rels([['slideMaster','slideMasters/slideMaster1.xml'],['notesMaster','notesMasters/notesMaster1.xml'],['theme','theme/theme1.xml']].concat(D.map(function(d, i){ return ['slide','slides/slide'+(i+1)+'.xml']; })))],
    ['ppt/slideMasters/slideMaster1.xml', X+'<p:sldMaster '+NS+'><p:cSld>'+bg(TCH_C.paper)+tree(phT)+'</p:cSld>'+map+'<p:sldLayoutIdLst><p:sldLayoutId id="2147483649" r:id="rId1"/></p:sldLayoutIdLst><p:txStyles><p:titleStyle><a:lvl1pPr algn="l"><a:defRPr sz="4000" b="1"><a:solidFill><a:schemeClr val="tx1"/></a:solidFill></a:defRPr></a:lvl1pPr></p:titleStyle><p:bodyStyle><a:lvl1pPr><a:defRPr sz="2400"/></a:lvl1pPr></p:bodyStyle><p:otherStyle><a:defPPr><a:defRPr lang="en-US"/></a:defPPr></p:otherStyle></p:txStyles></p:sldMaster>'],
    ['ppt/slideMasters/_rels/slideMaster1.xml.rels', rels([['slideLayout','../slideLayouts/slideLayout1.xml'],['theme','../theme/theme1.xml']])],
    ['ppt/slideLayouts/slideLayout1.xml', X+'<p:sldLayout '+NS+' type="titleOnly" preserve="1"><p:cSld name="Title Only">'+tree(phT)+'</p:cSld><p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr></p:sldLayout>'],
    ['ppt/slideLayouts/_rels/slideLayout1.xml.rels', rels([['slideMaster','../slideMasters/slideMaster1.xml']])],
    ['ppt/theme/theme1.xml', theme], ['ppt/theme/theme2.xml', theme],
    ['ppt/notesMasters/notesMaster1.xml', X+'<p:notesMaster '+NS+'><p:cSld><p:bg><p:bgRef idx="1001"><a:schemeClr val="bg1"/></p:bgRef></p:bg>'+noteTree(empty)+'</p:cSld>'+map+'<p:notesStyle><a:lvl1pPr><a:defRPr sz="1200"/></a:lvl1pPr></p:notesStyle></p:notesMaster>'],
    ['ppt/notesMasters/_rels/notesMaster1.xml.rels', rels([['theme','../theme/theme2.xml']])]];
  D.forEach(function(d, i){ var n=i+1; F.push(['ppt/slides/slide'+n+'.xml', slide(d, i)], ['ppt/slides/_rels/slide'+n+'.xml.rels', rels([['slideLayout','../slideLayouts/slideLayout1.xml'],['notesSlide','../notesSlides/notesSlide'+n+'.xml']])], ['ppt/notesSlides/notesSlide'+n+'.xml', note(d)], ['ppt/notesSlides/_rels/notesSlide'+n+'.xml.rels', rels([['notesMaster','../notesMasters/notesMaster1.xml'],['slide','../slides/slide'+n+'.xml']])]); });
  return F;
}
function tchPptx_(b){
  var T=tchT_(), D=tchDeck_(b, T.len), blob=tchZip_(tchPptxFiles_(b, D, T.lang)), name=b.title.replace(/[\\\/:*?"<>|]+/g,' ').trim()+(T.lang==='en' ? '' : T.lang==='km' ? ' (Khmer)' : ' (Khmer and English)')+'.pptx';
  var save=function(){ try { var u=URL.createObjectURL(blob), a=document.createElement('a'); a.href=u; a.download=name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function(){ URL.revokeObjectURL(u); }, 60000); showMsg(tch_('made')); } catch(e){ showMsg(tch_('noMake')); } };
  /* a phone's share sheet can put it in Files or send it on; a computer just saves it */
  try { var f=new File([blob], name, { type:blob.type }); if(window.matchMedia && matchMedia('(pointer: coarse)').matches && navigator.canShare && navigator.canShare({ files:[f] })){ navigator.share({ files:[f], title:name }).catch(function(e){ if(!e || e.name!=='AbortError') save(); }); return; } } catch(e){}
  save();
}

/* ---------- taps and keys ---------- */
document.addEventListener('click', function(e){
  var el=e.target && e.target.closest ? e.target : null; if(!el) return; var go=el.closest('#tchGo'), b=el.closest('[data-tch]'), T, a, bk;
  if(go){ T=tchT_(); gpTap(); T.open=T.open===S.libBook ? '' : S.libBook; T.err=false; render(); if(T.open){ var c=document.getElementById('tchCard'); if(c && c.scrollIntoView) c.scrollIntoView({ block:'nearest', behavior:'smooth' }); } return; }
  if(b){ T=tchT_(); a=b.getAttribute('data-tch').split('|'); bk=libById_(S.libBook||T.book); gpTap();
    if(a[0]==='lang' || a[0]==='len'){ T[a[0]]=a[1]; render(); } else if(a[0]==='retry'){ T.err=false; S.libKmError=false; render(); }
    else if(a[0]==='at' && bk) tchOpen_(bk, Number(a[1])); else if(a[0]==='pptx' && bk) tchPptx_(bk); else if(a[0]==='print' && bk) tchPrint_(bk);
    else if(a[0]==='go') tchGo_(Number(a[1])); else if(a[0]==='notes'){ T.notes=!T.notes; tchDraw_(); } else if(a[0]==='close') tchClose_(); return; }
  var L=el.closest('#tchLayer'); if(L && !el.closest('.tchNote, .tchBar')){ T=tchT_(); if(Date.now()-(T.swiped||0)<500) return; tchGo_(e.clientX<window.innerWidth*0.3 ? -1 : 1); }
});
document.addEventListener('keydown', function(e){ if(!document.getElementById('tchLayer')) return; var k=e.key;
  if(k==='ArrowRight' || k==='PageDown' || k===' ' || k==='Enter'){ if(k==='Enter' && e.target && e.target.closest && e.target.closest('button')) return; e.preventDefault(); tchGo_(1); } else if(k==='ArrowLeft' || k==='PageUp'){ e.preventDefault(); tchGo_(-1); } else if(k==='Escape') tchClose_(); else if(k==='n' || k==='N'){ tchT_().notes=!tchT_().notes; tchDraw_(); } });
