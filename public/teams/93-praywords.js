/* The intercession words board on Intercession's Dashboard (Dec 2026, Andrew): "a QR code that we can show up to the screen so that people
   can … enter in what they received from the Lord … based on the topic of the week … a side live view … bilingual". The team makes a
   board for a day with its topic in English and Khmer; anyone scans the QR (public/pray.html?b=<link>) and writes; the big screen
   (…&tv=1) shows every word live. Here: make it, show the QR, open the big screen, close writing, hide or take away a word. Server:
   api.js icpWords (the intercession team, Campus Leadership, admins). Words inline {en, km}; Khmer a draft. */
var ICW_TX={
  title:{en:'Words from the Lord — on the big screen',km:'ព្រះបន្ទូលពីព្រះអម្ចាស់ — នៅលើអេក្រង់ធំ'},
  how:{en:'A QR code on the screen. Everyone scans it and writes what they receive on the topic; their words show live, in English and Khmer.',km:'កូដ QR នៅលើអេក្រង់។ អ្នករាល់គ្នាស្កេន ហើយសរសេរអ្វីដែលពួកគេទទួលបានលើប្រធានបទ ពាក្យរបស់ពួកគេបង្ហាញភ្លាមៗ ជាភាសាអង់គ្លេស និងខ្មែរ។'},
  topicEn:{en:'Topic in English',km:'ប្រធានបទជាភាសាអង់គ្លេស'}, topicKm:{en:'Topic in Khmer',km:'ប្រធានបទជាភាសាខ្មែរ'},
  phEn:{en:'e.g. What is the Lord saying over our campuses for 2027?',km:'ឧ. What is the Lord saying over our campuses for 2027?'},
  phKm:{en:'e.g. តើព្រះអម្ចាស់មានបន្ទូលអ្វីលើមូលដ្ឋានរបស់យើងសម្រាប់ឆ្នាំ ២០២៧?',km:'ឧ. តើព្រះអម្ចាស់មានបន្ទូលអ្វីលើមូលដ្ឋានរបស់យើងសម្រាប់ឆ្នាំ ២០២៧?'},
  day:{en:'Day',km:'ថ្ងៃ'}, make:{en:'Make the QR',km:'បង្កើតកូដ QR'}, needTopic:{en:'Write the topic first (English or Khmer).',km:'សូមសរសេរប្រធានបទសិន (អង់គ្លេស ឬខ្មែរ)។'},
  big:{en:'Open the big screen',km:'បើកអេក្រង់ធំ'}, phone:{en:'Open as a phone',km:'បើកដូចទូរសព្ទ'}, copy:{en:'Copy the link',km:'ចម្លងតំណ'}, copied:{en:'Link copied',km:'បានចម្លងតំណ'},
  nWords:{en:'{n} words so far',km:'ពាក្យ {n} រួចហើយ'}, closeW:{en:'Close writing',km:'បិទការសរសេរ'}, openW:{en:'Open writing again',km:'បើកការសរសេរម្ដងទៀត'},
  closed:{en:'Writing is closed — the screen still shows every word.',km:'ការសរសេរបានបិទ — អេក្រង់នៅតែបង្ហាញពាក្យទាំងអស់។'},
  edit:{en:'Change the topic',km:'ប្ដូរប្រធានបទ'}, save:{en:'Save',km:'រក្សាទុក'}, cancel:{en:'Cancel',km:'បោះបង់'},
  words:{en:'The words',km:'ពាក្យទាំងនោះ'}, hide:{en:'Hide',km:'លាក់'}, show:{en:'Show',km:'បង្ហាញ'}, del:{en:'Take away',km:'ដកចេញ'},
  hidden:{en:'Hidden from the screen',km:'បានលាក់ពីអេក្រង់'}, none:{en:'No words yet.',km:'មិនទាន់មានពាក្យនៅឡើយ។'},
  delAsk:{en:'Take this word away for good?',km:'ដកពាក្យនេះចេញជាស្ថាពរ?'}, newB:{en:'＋ Another board',km:'＋ ក្ដារមួយទៀត'},
  remove:{en:'Remove this board',km:'លុបក្ដារនេះ'}, removeAsk:{en:'Remove this board and all its words?',km:'លុបក្ដារនេះ និងពាក្យទាំងអស់?'},
  earlier:{en:'Earlier boards',km:'ក្ដារមុនៗ'}, loading:{en:'Loading…',km:'កំពុងផ្ទុក…'}, failed:{en:'Could not save — try again.',km:'មិនអាចរក្សាទុកបានទេ — ព្យាយាមម្ដងទៀត។'},
  sum:{en:'What it all says together',km:'អ្វីដែលពាក្យទាំងអស់និយាយរួមគ្នា'}, sumHow:{en:'Finds the common thread and groups every word by theme, in English and Khmer.',km:'រកចំណុចរួម ហើយដាក់ពាក្យនីមួយៗតាមប្រធានបទ ជាភាសាអង់គ្លេស និងខ្មែរ។'},
  sumGo:{en:'Find the common theme',km:'រកចំណុចរួម'}, sumAgain:{en:'Write it again',km:'សរសេរម្ដងទៀត'}, sumWait:{en:'Reading every word… this takes about half a minute.',km:'កំពុងអានពាក្យទាំងអស់… ប្រហែលកន្លះនាទី។'},
  sumErr:{en:'It could not be written just now. Try again in a minute.',km:'មិនអាចសរសេរបានទេឥឡូវនេះ។ សូមព្យាយាមម្ដងទៀតក្នុងមួយនាទី។'}, sumNew:{en:'{n} words came in after this was written.',km:'មាន {n} ពាក្យចូលមកក្រោយពេលសរសេរនេះ។'}, sumNew1:{en:'1 word came in after this was written.',km:'មាន 1 ពាក្យចូលមកក្រោយពេលសរសេរនេះ។'},
  sumShow:{en:'Show it on the big screen',km:'បង្ហាញលើអេក្រង់ធំ'}, sumHide:{en:'Take it off the big screen',km:'ដកចេញពីអេក្រង់ធំ'}, sumOn:{en:'On the big screen and phones now',km:'កំពុងបង្ហាញលើអេក្រង់ធំ និងទូរសព្ទ'},
  sumEdit:{en:'Change the wording',km:'កែពាក្យ'}, sumAi:{en:'Written by Claude from the words. Read it before you share it.',km:'សរសេរដោយ Claude ពីពាក្យទាំងនោះ។ សូមអានមុនពេលចែករំលែក។'}, sTitle:{en:'The common thread',km:'ចំណុចរួម'}, sText:{en:'Summary',km:'សង្ខេប'},
  exp:{en:'Save or share',km:'រក្សាទុក ឬចែករំលែក'}, pdf:{en:'PDF or print',km:'PDF ឬបោះពុម្ព'}, copyAll:{en:'Copy as text',km:'ចម្លងជាអក្សរ'}, copiedAll:{en:'Copied. Paste it in the group chat.',km:'បានចម្លង។ បិទភ្ជាប់ក្នុងក្រុមជជែក។'}, share:{en:'Share',km:'ចែករំលែក'},
  refresh:{en:'↻ Check for new words',km:'↻ មើលពាក្យថ្មី'}, scan:{en:'Scan to write what the Lord is saying',km:'ស្កេនដើម្បីសរសេរអ្វីដែលព្រះអម្ចាស់កំពុងមានបន្ទូល'}
};
function icw_(k, v){ var x=ICW_TX[k]||{ en:k }, s=LANG==='km' && x.km ? x.km : x.en; Object.keys(v||{}).forEach(function(i){ s=s.split('{'+i+'}').join(v[i]); }); return s; }
S.icw=null;
function icwLink_(b, tv){ return location.origin+'/pray.html?b='+encodeURIComponent(b.token)+(tv ? '&tv=1' : ''); }
function icwDocLink_(b){ return location.origin+'/pray.html?b='+encodeURIComponent(b.token)+'&doc=1'; }
/* everything as text for a group chat: the thread, the themes with their words, then nothing left out */
function icwPlain_(b){
  var two=function(o){ o=o||{}; return [o.en, o.km].filter(function(x, i, a){ return x && a.indexOf(x)===i; }); }, L=[], es=(b.entries||[]).filter(function(e){ return !e.hidden; }), by={};
  es.forEach(function(e){ by[e.id]=e; });
  var line=function(e){ L.push('• '+e.text+(e.name ? ' — '+e.name : '')); if(e.tr) L.push('  '+e.tr); };
  L.push('🙏 '+two(b.topic).join(' · ')); L.push(b.date+' · '+icw_('nWords',{ n:es.length }).replace(' so far','')); L.push('');
  if(b.sum){ two(b.sum.title).forEach(function(x){ L.push('✦ '+x); }); two(b.sum.text).forEach(function(x){ L.push(x); }); L.push('');
    var seen={}; b.sum.themes.forEach(function(th){ L.push('▪ '+two(th.name).join(' · ')+' ('+th.ids.length+')'); two(th.say).forEach(function(x){ L.push(x); }); th.ids.forEach(function(i){ if(by[i]){ seen[i]=1; line(by[i]); } }); L.push(''); });
    es=es.filter(function(e){ return !seen[e.id]; }); }
  es.forEach(line);
  return L.join('\n').trim();
}
/* the summary under the QR: ask for it, read it, put it on the screens, change its wording */
function icwSumHtml_(b){
  var W=S.icw, m=b.sum, wait=b.sumAsk && !b.sumAsk.err, h='<div class="icwSum" id="icwSum"><b class="icwSumH">✨ '+esc(icw_('sum'))+'</b>', L=LANG==='km' ? 'km' : 'en', O=L==='km' ? 'en' : 'km';
  var pair=function(o, tag, cls){ o=o||{}; var a=o[L]||o[O]||'', c=o[L] && o[O] && o[O]!==a ? o[O] : ''; return a ? '<'+tag+' class="'+cls+'">'+esc(a)+'</'+tag+'>'+(c ? '<'+tag+' class="'+cls+' oth">'+esc(c)+'</'+tag+'>' : '') : ''; };
  if(wait) return h+'<p class="hint" id="icwSumWait"><span class="icwSpin" aria-hidden="true"></span>'+esc(icw_('sumWait'))+'</p></div>';
  if(b.sumAsk && b.sumAsk.err) h+='<p class="hint icwDel" id="icwSumErr">'+esc(icw_('sumErr'))+'</p>';
  if(!m) return b.canSum && b.n ? h+'<p class="hint">'+esc(icw_('sumHow'))+'</p><div class="icwBtns"><button class="btn" id="icwSumGo" data-icw="sum">✨ '+esc(icw_('sumGo'))+'</button></div></div>' : '';
  if(W.sed){ var f=function(k, l, lab, n){ return '<label class="f" for="icwS_'+k+l+'">'+esc(lab)+' · '+(l==='km' ? 'ខ្មែរ' : 'English')+'</label><textarea id="icwS_'+k+l+'" data-icws="'+k+'|'+l+'" rows="'+n+'">'+esc(W.sed[k][l])+'</textarea>'; };
    return h+'<div class="icwForm">'+f('title','en',icw_('sTitle'),2)+f('title','km',icw_('sTitle'),2)+f('text','en',icw_('sText'),5)+f('text','km',icw_('sText'),5)+
      '<div class="icwBtns"><button class="btn small" data-icw="sumSave" id="icwSumSave">'+esc(icw_('save'))+'</button><button class="btn small ghost" data-icw="sumCancel">'+esc(icw_('cancel'))+'</button></div></div></div>'; }
  var late=b.n-m.themes.reduce(function(n, x){ return n+x.ids.length; }, 0);
  h+=pair(m.title, 'h3', 'icwSumT')+pair(m.text, 'p', 'icwSumP')+'<div class="icwThemes">'+m.themes.map(function(x){ return '<div class="icwTheme"><b>'+esc(x.name[L]||x.name[O])+'</b><span class="icwThN">'+x.ids.length+'</span></div>'; }).join('')+'</div>';
  if(late>0) h+='<p class="hint" id="icwSumNew">'+esc(late===1 ? icw_('sumNew1') : icw_('sumNew',{ n:late }))+'</p>';
  h+='<div class="icwBtns"><button class="btn'+(b.sumOn ? ' ghost' : '')+'" id="icwSumShow" data-icw="sumOn">📺 '+esc(b.sumOn ? icw_('sumHide') : icw_('sumShow'))+'</button></div>'+(b.sumOn ? '<p class="hint" id="icwSumIsOn">✓ '+esc(icw_('sumOn'))+'</p>' : '')+
    '<div class="icwBtns small"><button class="linkbtn inline" data-icw="sumEdit" id="icwSumEdit">✏️ '+esc(icw_('sumEdit'))+'</button>'+(b.canSum ? '<button class="linkbtn inline" data-icw="sum" id="icwSumAgain">↻ '+esc(icw_('sumAgain'))+'</button>' : '')+'</div>'+
    (m.edited ? '' : '<p class="hint icwAi">'+esc(icw_('sumAi'))+'</p>');
  return h+'</div>';
}
function icwExpHtml_(b){
  if(!b.n) return '';
  return '<div class="icwSum" id="icwExp"><b class="icwSumH">'+esc(icw_('exp'))+'</b><div class="icwBtns"><a class="btn ghost" id="icwPdf" href="'+esc(icwDocLink_(b))+'" target="_blank" rel="noopener">📄 '+esc(icw_('pdf'))+'</a>'+
    '<button class="btn ghost" id="icwText" data-icw="text">📋 '+esc(icw_('copyAll'))+'</button>'+(navigator.share ? '<button class="btn ghost" id="icwShare" data-icw="share">📤 '+esc(icw_('share'))+'</button>' : '')+'</div></div>';
}
/* while it is being written: ask every few seconds, only with the card on the page */
function icwSumPoll_(){
  clearTimeout(icwSumPoll_.t); var W=S.icw, b=W && W.b; if(!b || !b.sumAsk || b.sumAsk.err) return;
  icwSumPoll_.t=setTimeout(function(){ if(!document.getElementById('icwCard') || !S.icw || !S.icw.b || S.icw.b.id!==b.id) return; if(S.icw.busy){ icwSumPoll_(); return; } icwCall_('get', { id:b.id }, icwSumPoll_); }, S.icwPollMs||4000);
}
function icwTopicTxt_(b){ var t=b.topic||{}; return LANG==='km' ? (t.km||t.en) : (t.en||t.km); }
function icwCall_(op, x, after){
  var W=S.icw; if(!W || W.busy) return; W.busy=true;
  run('icpWords',[S.auth.user,S.auth.pin,op,x||{}],function(d){ W.busy=false;
    if(d && d.ok){ W.list=d.list||[]; W.b=d.board; W.err=''; if(after) after(d); } else { W.err=(d && d.err) || 'failed'; if(op!=='list') showMsg(d && d.err==='no_topic' ? icw_('needTopic') : op==='sum' ? icw_('sumErr') : icw_('failed')); }
    if(document.getElementById('icwCard')) render(); },
    function(){ W.busy=false; W.err='net'; if(document.getElementById('icwCard')) render(); });
}
/* the card: drawn under each moment of the Dashboard (getting ready, praying now, how it went) */
function icwCardHtml_(date){
  if(!S.icp || !S.icp.canEdit) return '';
  var W=S.icw;
  if(!W){ S.icw=W={ list:null, b:null, busy:false, err:'', f:{ en:'', km:'', date:date }, edit:null, words:false, want:date }; setTimeout(function(){ icwCall_('list', {}); }, 0); }
  var h='<section class="card icwCard" id="icwCard"><div class="icwHead"><span class="icwIc" aria-hidden="true">📲</span><div><b>'+esc(icw_('title'))+'</b><p class="hint">'+esc(icw_('how'))+'</p></div></div>';
  if(W.list===null) return h+'<p class="hint">'+esc(W.err==='net' ? t('No connection — try again when you are online.') : icw_('loading'))+'</p></section>';
  var b=W.b;
  if(!b || W.making){
    var w=icpWedOf_(date), F=W.f; if(!F.en && !F.km && w && w.focus && !F.touched){ if(/[\u1780-\u17FF]/.test(w.focus)) F.km=w.focus; else F.en=w.focus; }
    h+='<div class="icwForm" id="icwForm"><label class="f" for="icwEn">'+esc(icw_('topicEn'))+'</label><input id="icwEn" type="text" data-icwf="en" maxlength="160" placeholder="'+esc(icw_('phEn'))+'" value="'+esc(F.en)+'">'+
      '<label class="f" for="icwKm">'+esc(icw_('topicKm'))+'</label><input id="icwKm" type="text" data-icwf="km" maxlength="160" placeholder="'+esc(icw_('phKm'))+'" value="'+esc(F.km)+'">'+
      '<label class="f" for="icwDate">'+esc(icw_('day'))+'</label><input id="icwDate" type="date" data-icwf="date" value="'+esc(F.date||date)+'">'+
      '<div class="icwBtns"><button class="btn" id="icwMake" data-icw="make">'+esc(icw_('make'))+'</button>'+(b ? '<button class="btn ghost" data-icw="cancelNew">'+esc(icw_('cancel'))+'</button>' : '')+'</div></div>';
  } else {
    var topic=icwTopicTxt_(b), other=LANG==='km' ? b.topic.en : b.topic.km;
    h+='<div class="icwBoard" id="icwBoard" data-icwid="'+esc(b.id)+'"><div class="icwQr" id="icwQr">'+icwQrHtml_(b)+'<small>'+esc(icw_('scan'))+'</small></div>'+
      '<div class="icwInfo">'+(W.edit ? '<label class="f" for="icwEEn">'+esc(icw_('topicEn'))+'</label><input id="icwEEn" type="text" data-icwe="en" maxlength="160" value="'+esc(W.edit.en)+'"><label class="f" for="icwEKm">'+esc(icw_('topicKm'))+'</label><input id="icwEKm" type="text" data-icwe="km" maxlength="160" value="'+esc(W.edit.km)+'">'+
          '<div class="icwBtns"><button class="btn small" data-icw="saveTopic">'+esc(icw_('save'))+'</button><button class="btn small ghost" data-icw="cancelEdit">'+esc(icw_('cancel'))+'</button></div>' :
        '<div class="icwTopic" id="icwTopic"><b>'+esc(topic)+'</b>'+(other && other!==topic ? '<span>'+esc(other)+'</span>' : '')+'</div>'+
        '<div class="icwMeta">📅 '+esc(typeof prhDay_==='function' ? prhDay_(b.date, true) : b.date)+' · <b id="icwN">'+esc(icw_('nWords',{n:b.n}))+'</b></div>'+
        (b.open ? '' : '<p class="hint icwClosed" id="icwClosed">🔒 '+esc(icw_('closed'))+'</p>'))+
      '<div class="icwBtns"><a class="btn" id="icwBig" href="'+esc(icwLink_(b, true))+'" target="_blank" rel="noopener">📺 '+esc(icw_('big'))+'</a>'+
        '<a class="btn ghost" id="icwPhone" href="'+esc(icwLink_(b))+'" target="_blank" rel="noopener">📱 '+esc(icw_('phone'))+'</a>'+
        '<button class="btn ghost" data-icw="copy" id="icwCopy">🔗 '+esc(icw_('copy'))+'</button></div>'+
      '<div class="icwBtns small"><button class="linkbtn inline" data-icw="open" id="icwOpenBtn">'+esc(b.open ? icw_('closeW') : icw_('openW'))+'</button>'+
        (W.edit ? '' : '<button class="linkbtn inline" data-icw="edit">✏️ '+esc(icw_('edit'))+'</button>')+
        '<button class="linkbtn inline" data-icw="refresh">'+esc(icw_('refresh'))+'</button></div></div></div>';
    h+=icwSumHtml_(b)+icwExpHtml_(b);
    if(b.sumAsk && !b.sumAsk.err) icwSumPoll_();
    var es=(b.entries||[]).slice().sort(function(a, c){ return String(c.at).localeCompare(String(a.at)); });
    h+='<details class="icwWords" id="icwWords"'+(W.words ? ' open' : '')+'><summary>'+esc(icw_('words'))+' · '+es.length+'</summary>'+
      (es.length ? es.map(function(e){ return '<div class="icwWord'+(e.hidden ? ' hid' : '')+'" data-icwword="'+esc(e.id)+'"><div class="icwWT">'+esc(e.text)+'</div>'+(e.tr ? '<div class="icwTr">'+esc(e.tr)+'</div>' : '')+
          '<div class="icwWM">'+(e.name ? '— '+esc(e.name)+' · ' : '')+esc(typeof calTime_==='function' ? calTime_(new Date(e.at).toTimeString().slice(0,5)) : '')+(e.hidden ? ' · '+esc(icw_('hidden')) : '')+'</div>'+
          '<div class="icwWB"><button class="linkbtn inline" data-icw="hide|'+esc(e.id)+'|'+(e.hidden ? '0' : '1')+'">'+esc(e.hidden ? icw_('show') : icw_('hide'))+'</button><button class="linkbtn inline icwDel" data-icw="del|'+esc(e.id)+'">'+esc(icw_('del'))+'</button></div></div>'; }).join('')
        : '<p class="hint">'+esc(icw_('none'))+'</p>')+'</details>';
    var others=(W.list||[]).filter(function(x){ return x.id!==b.id; });
    h+='<div class="icwFoot"><button class="linkbtn inline" data-icw="new" id="icwNew">'+esc(icw_('newB'))+'</button>'+
      (others.length ? '<span class="icwEarlier">'+esc(icw_('earlier'))+': '+others.slice(0, 6).map(function(x){ var tt=x.topic||{}; return '<button class="chip" data-icw="get|'+esc(x.id)+'">'+esc((typeof prhDay_==='function' ? prhDay_(x.date) : x.date)+' · '+String(LANG==='km' ? (tt.km||tt.en) : (tt.en||tt.km)).slice(0, 28))+'</button>'; }).join('')+'</span>' : '')+
      '<button class="linkbtn inline icwDel" data-icw="remove">'+esc(icw_('remove'))+'</button></div>';
  }
  return h+'</section>';
}
function icwQrHtml_(b){
  if(typeof gpQrSvg==='function' && typeof gpQrReady==='function' && gpQrReady()) return gpQrSvg(icwLink_(b), '');
  if(typeof gpQrLoad==='function' && !icwQrHtml_.asked){ icwQrHtml_.asked=1; gpQrLoad(function(){ var q=document.getElementById('icwQr'); if(q && S.icw && S.icw.b) render(); }); }
  return '<div class="icwQrWait">QR…</div>';
}
document.addEventListener('input', function(e){
  var el=e.target, W=S.icw; if(!W || !el || !el.getAttribute) return;
  var f=el.getAttribute('data-icwf'); if(f){ W.f[f]=el.value; W.f.touched=true; return; }
  var g=el.getAttribute('data-icwe'); if(g && W.edit) W.edit[g]=el.value;
  var q=el.getAttribute('data-icws'); if(q && W.sed){ q=q.split('|'); W.sed[q[0]][q[1]]=el.value; }
});
document.addEventListener('toggle', function(e){ if(e.target && e.target.id==='icwWords' && S.icw) S.icw.words=e.target.open; }, true);
document.addEventListener('click', function(e){
  var el=e.target && e.target.closest ? e.target.closest('[data-icw]') : null; if(!el || !S.icw) return;
  var W=S.icw, a=el.getAttribute('data-icw').split('|'), b=W.b;
  if(a[0]==='make'){ gpTap(); var F=W.f; if(!String(F.en||'').trim() && !String(F.km||'').trim()){ showMsg(icw_('needTopic')); return; }
    icwCall_('make', { en:F.en, km:F.km, date:F.date }, function(){ W.making=false; W.f={ en:'', km:'', date:W.want }; if(typeof gpConfetti==='function') gpConfetti(); }); return; }
  if(a[0]==='new'){ gpTap(); W.making=true; W.f={ en:'', km:'', date:W.want, touched:true }; render(); return; }
  if(a[0]==='cancelNew'){ W.making=false; render(); return; }
  if(a[0]==='get'){ gpTap(); W.sed=null; icwCall_('get', { id:a[1] }); return; }
  if(!b) return;
  if(a[0]==='copy'){ gpTap(); if(typeof gpCopyText_==='function') gpCopyText_(icwLink_(b)); showMsg(icw_('copied')); return; }
  if(a[0]==='refresh'){ gpTap(); icwCall_('get', { id:b.id }); return; }
  if(a[0]==='sum'){ gpTap(); W.sed=null; icwCall_('sum', { id:b.id }, icwSumPoll_); return; }
  if(a[0]==='sumOn'){ gpTap(); icwCall_('save', { id:b.id, sumOn:!b.sumOn }); return; }
  if(a[0]==='sumEdit'){ var m0=b.sum; W.sed={ title:{ en:m0.title.en||'', km:m0.title.km||'' }, text:{ en:m0.text.en||'', km:m0.text.km||'' } }; render(); return; }
  if(a[0]==='sumCancel'){ W.sed=null; render(); return; }
  if(a[0]==='sumSave'){ gpTap(); icwCall_('save', { id:b.id, sum:W.sed }, function(){ W.sed=null; }); return; }
  if(a[0]==='text'){ gpTap(); if(typeof gpCopyText_==='function') gpCopyText_(icwPlain_(b)); showMsg(icw_('copiedAll')); return; }
  if(a[0]==='share'){ gpTap(); try { navigator.share({ title:icwTopicTxt_(b), text:icwPlain_(b) }).catch(function(){}); } catch(x){} return; }
  if(a[0]==='open'){ gpTap(); icwCall_('save', { id:b.id, open:!b.open }); return; }
  if(a[0]==='edit'){ W.edit={ en:b.topic.en||'', km:b.topic.km||'' }; render(); return; }
  if(a[0]==='cancelEdit'){ W.edit=null; render(); return; }
  if(a[0]==='saveTopic'){ gpTap(); icwCall_('save', { id:b.id, en:W.edit.en, km:W.edit.km }, function(){ W.edit=null; }); return; }
  if(a[0]==='hide'){ gpTap(); icwCall_('hide', { id:b.id, entryId:a[1], hidden:a[2]==='1' }); return; }
  if(a[0]==='del'){ if(!gpAsk_(icw_('delAsk'))) return; icwCall_('del', { id:b.id, entryId:a[1] }); return; }
  if(a[0]==='remove'){ if(!gpAsk_(icw_('removeAsk'))) return; icwCall_('remove', { id:b.id }); return; }
});
