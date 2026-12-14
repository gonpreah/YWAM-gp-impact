/* The student app's own tabs (Dec 2026, Uriah: "an evangelism tab on the bottom … the link with the Jesus film and the QR …
   the 4 spiritual truths … little tools for evangelism … their English Khmer language tool … their team tool … their school
   breakdown of how their strengths are … their outreach team … very friendly … the 3 months they're in class, not only outreach").
   Tabs: My Home · 📣 Share · 🇰🇭 Learn (15-khmer.js, as it is) · 👥 Team · Library.
   - Share (`stushare`, stuShareHtml_): three big doors — the good news in four steps (gospel.html in a sheet, `#saGospel`), the
     JESUS film (the campus invite page's video link, else jesusfilm.org's Khmer page, `#saFilm`), my QR code (evOpenMine_,
     `#saQr`) — then this week's counts and four small tools: my story, conversation starters, people I'm praying for, a
     prayer to pray with someone. Counts, story and names are kept on the phone only (`gp-stu-share:<id>`), never sent.
   - Team (`stuteam`, stuTeamHtml_): me (personality, strengths), then My class | My outreach team (`[data-saseg]`): the class's
     strengths together (stuClassHtml_, 62-students.js) and the outreach team (stuOutreachHtml_, 63-dtscoach.js) — or a line
     saying it shows here once the leaders make the teams.
   The words are inline {en, km} (SA_TX); the Khmer is a draft, unreviewed. */
var SA_TX = {
  shareTitle:{ en:'Share Jesus', km:'ចែកចាយអំពីព្រះយេស៊ូវ' },
  shareSub:{ en:'Every day, wherever you are — in class, at the market, with a friend, on outreach.', km:'រៀងរាល់ថ្ងៃ គ្រប់ទីកន្លែង — នៅក្នុងថ្នាក់ នៅផ្សារ ជាមួយមិត្តភក្តិ ឬពេលចេញផ្សាយដំណឹងល្អ។' },
  gospel:{ en:'The good news in 4 steps', km:'ដំណឹងល្អ ៤ ជំហាន' },
  gospelSub:{ en:'Tap through it together with someone', km:'ចុចមើលម្តងមួយជំហាន ជាមួយនរណាម្នាក់' },
  film:{ en:'The JESUS film', km:'ខ្សែភាពយន្តព្រះយេស៊ូវ' },
  filmSub:{ en:'Watch it in Khmer, or send the link', km:'មើលជាភាសាខ្មែរ ឬផ្ញើតំណ' },
  qr:{ en:'My QR code', km:'កូដ QR របស់ខ្ញុំ' },
  qrSub:{ en:'They scan it and see our links and Community Night', km:'គេស្កេន ហើយឃើញតំណ និងរាត្រីសហគមន៍' },
  shareFilm:{ en:'Send the film link', km:'ផ្ញើតំណខ្សែភាពយន្ត' },
  week:{ en:'This week', km:'សប្តាហ៍នេះ' },
  weekSub:{ en:'Tap + each time. Only you see this — it stays on your phone.', km:'ចុច + រាល់ពេល។ មានតែអ្នកទេដែលឃើញ — វានៅលើទូរស័ព្ទរបស់អ្នក។' },
  cTalk:{ en:'Talked about Jesus', km:'បាននិយាយអំពីព្រះយេស៊ូវ' },
  cPray:{ en:'Prayed with someone', km:'បានអធិស្ឋានជាមួយនរណាម្នាក់' },
  cGospel:{ en:'Shared the good news', km:'បានចែកចាយដំណឹងល្អ' },
  tools:{ en:'Tools', km:'ឧបករណ៍' },
  tStory:{ en:'My story', km:'រឿងរបស់ខ្ញុំ' },
  tStorySub:{ en:'Your story with Jesus, in one minute', km:'រឿងរបស់អ្នកជាមួយព្រះយេស៊ូវ ក្នុងមួយនាទី' },
  tAsk:{ en:'Conversation starters', km:'សំណួរចាប់ផ្តើមការសន្ទនា' },
  tAskSub:{ en:'Easy questions to start talking', km:'សំណួរងាយៗ ដើម្បីចាប់ផ្តើមនិយាយ' },
  tPray:{ en:'People I’m praying for', km:'អ្នកដែលខ្ញុំកំពុងអធិស្ឋានឲ្យ' },
  tPraySub:{ en:'Pray for them, then share', km:'អធិស្ឋានឲ្យពួកគេ រួចចែកចាយ' },
  tPrayer:{ en:'A prayer to pray together', km:'សេចក្តីអធិស្ឋានដើម្បីអធិស្ឋានជាមួយគ្នា' },
  tPrayerSub:{ en:'When someone wants to follow Jesus', km:'ពេលនរណាម្នាក់ចង់ដើរតាមព្រះយេស៊ូវ' },
  back:{ en:'Share', km:'ចែកចាយ' },
  storyIntro:{ en:'Three short parts. Keep it simple and true — about one minute out loud.', km:'បីផ្នែកខ្លីៗ។ សូមនិយាយឲ្យសាមញ្ញ និងពិត — ប្រហែលមួយនាទី។' },
  s1:{ en:'My life before I knew Jesus', km:'ជីវិតខ្ញុំ មុនពេលស្គាល់ព្រះយេស៊ូវ' },
  s2:{ en:'How I met Jesus', km:'របៀបដែលខ្ញុំបានជួបព្រះយេស៊ូវ' },
  s3:{ en:'How my life is different now', km:'ជីវិតខ្ញុំខុសគ្នាយ៉ាងណាឥឡូវនេះ' },
  saved:{ en:'Saved on this phone', km:'បានរក្សាទុកលើទូរស័ព្ទនេះ' },
  copy:{ en:'Copy', km:'ចម្លង' },
  copied:{ en:'Copied', km:'បានចម្លង' },
  share:{ en:'Share', km:'ចែករំលែក' },
  next:{ en:'Another question', km:'សំណួរមួយទៀត' },
  askTip:{ en:'Listen more than you talk. Ask a second question about their answer.', km:'ស្តាប់ច្រើនជាងនិយាយ។ សួរសំណួរទីពីរអំពីចម្លើយរបស់គេ។' },
  prayIntro:{ en:'Write first names only. They stay on your phone.', km:'សរសេរតែឈ្មោះដំបូង។ វានៅលើទូរស័ព្ទរបស់អ្នក។' },
  prayAdd:{ en:'Add', km:'បន្ថែម' },
  prayName:{ en:'A friend’s name', km:'ឈ្មោះមិត្តម្នាក់' },
  prayNone:{ en:'Nobody yet. Who comes to mind?', km:'មិនទាន់មាននរណាម្នាក់ទេ។ តើអ្នកនឹកឃើញនរណា?' },
  prayShared:{ en:'Shared Jesus ✓', km:'បានចែកចាយ ✓' },
  prayMark:{ en:'I shared with them', km:'ខ្ញុំបានចែកចាយជាមួយគេ' },
  prayerIntro:{ en:'Pray it out loud, a line at a time, and let them say it after you — in their own words is good too.', km:'អធិស្ឋានឲ្យឮៗ ម្តងមួយឃ្លា ហើយឲ្យគេនិយាយតាមអ្នក — និយាយតាមពាក្យរបស់គេផ្ទាល់ក៏ល្អដែរ។' },
  prayerNext:{ en:'Then: help them tell a believing friend, find a church, and start reading the Gospel of John.', km:'បន្ទាប់មក៖ ជួយគេប្រាប់មិត្តដែលជឿ រកក្រុមជំនុំ ហើយចាប់ផ្តើមអានដំណឹងល្អយ៉ូហាន។' },
  close:{ en:'Close', km:'បិទ' },
  team:{ en:'Team', km:'ក្រុម' },
  teamSub:{ en:'How God made you, your class, and your outreach team.', km:'របៀបដែលព្រះបានបង្កើតអ្នក ថ្នាក់របស់អ្នក និងក្រុមចេញផ្សាយរបស់អ្នក។' },
  segClass:{ en:'My class', km:'ថ្នាក់របស់ខ្ញុំ' },
  segOut:{ en:'Outreach team', km:'ក្រុមចេញផ្សាយ' },
  noClass:{ en:'Your classmates show here once they join the app.', km:'មិត្តរួមថ្នាក់របស់អ្នកនឹងបង្ហាញនៅទីនេះ ពេលពួកគេចូលកម្មវិធី។' },
  noOut:{ en:'Your outreach team shows here once your leaders make the teams — then you will see who is on it and how your strengths fit together.', km:'ក្រុមចេញផ្សាយរបស់អ្នកនឹងបង្ហាញនៅទីនេះ ពេលអ្នកដឹកនាំបង្កើតក្រុម — ពេលនោះអ្នកនឹងឃើញអ្នកណានៅក្នុងក្រុម និងរបៀបដែលចំណុចខ្លាំងរបស់អ្នកស៊ីគ្នា។' }
};
function sa_(k){ var x=SA_TX[k]||{}; return (typeof LANG!=='undefined' && LANG==='km' && x.km) ? x.km : (x.en||k); }
var SA_ASK=[
  { en:'What do you hope for in your life?', km:'តើអ្នកសង្ឃឹមអ្វីសម្រាប់ជីវិតរបស់អ្នក?' },
  { en:'Who has been the biggest help in your life?', km:'តើនរណាជាអ្នកជួយអ្នកច្រើនបំផុតក្នុងជីវិត?' },
  { en:'What do you think happens after we die?', km:'តើអ្នកគិតថាមានអ្វីកើតឡើងក្រោយពេលយើងស្លាប់?' },
  { en:'Have you ever prayed? What happened?', km:'តើអ្នកធ្លាប់អធិស្ឋានទេ? តើមានអ្វីកើតឡើង?' },
  { en:'What makes you feel at peace?', km:'តើអ្វីធ្វើឲ្យអ្នកមានអារម្មណ៍សុខសាន្ត?' },
  { en:'What do you know about Jesus?', km:'តើអ្នកដឹងអ្វីខ្លះអំពីព្រះយេស៊ូវ?' },
  { en:'If God is real, what would you ask Him?', km:'បើព្រះមានពិតមែន តើអ្នកនឹងសួរទ្រង់អ្វី?' },
  { en:'Is there something I can pray for you today?', km:'តើមានអ្វីដែលខ្ញុំអាចអធិស្ឋានឲ្យអ្នកថ្ងៃនេះទេ?' },
  { en:'What is the hardest thing in your life right now?', km:'តើអ្វីជារឿងពិបាកបំផុតក្នុងជីវិតអ្នកឥឡូវនេះ?' },
  { en:'Can I tell you how Jesus changed my life? It takes one minute.', km:'តើខ្ញុំអាចប្រាប់អ្នកពីរបៀបដែលព្រះយេស៊ូវបានផ្លាស់ប្តូរជីវិតខ្ញុំបានទេ? វាត្រូវការតែមួយនាទី។' }
];
var SA_PRAYER=[
  { en:'Jesus, thank you that you love me.', km:'ព្រះយេស៊ូវអើយ សូមអរព្រះគុណដែលទ្រង់ស្រឡាញ់ទូលបង្គំ។' },
  { en:'I have done wrong, and I am sorry. Please forgive me.', km:'ទូលបង្គំបានធ្វើខុស ហើយទូលបង្គំសោកស្តាយ។ សូមអត់ទោសឲ្យទូលបង្គំ។' },
  { en:'Thank you for dying on the cross for me and rising again.', km:'សូមអរព្រះគុណដែលទ្រង់បានសុគតនៅលើឈើឆ្កាងជំនួសទូលបង្គំ ហើយបានរស់ឡើងវិញ។' },
  { en:'I want to follow you. Come into my life and be my Lord.', km:'ទូលបង្គំចង់ដើរតាមទ្រង់។ សូមយាងចូលក្នុងជីវិតទូលបង្គំ ហើយធ្វើជាព្រះអម្ចាស់របស់ទូលបង្គំ។' },
  { en:'Fill me with your Holy Spirit. Amen.', km:'សូមបំពេញទូលបង្គំដោយព្រះវិញ្ញាណបរិសុទ្ធរបស់ទ្រង់។ អាម៉ែន។' }
];
var SA_FILM_URL='https://www.jesusfilm.org/watch/jesus.html/khmer.html';
var SA={ tool:null, ask:0, ev:null, evBusy:false, seg:null };
/* what stays on the phone: {wk:{'YYYY-W':{talk,pray,gospel}}, story:{s1,s2,s3}, pray:[{n, done}]} */
function saKey_(){ return 'gp-stu-share:'+((S.me && S.me.id) || 'me'); }
function saGet_(){ var d=null; try { d=JSON.parse(localStorage.getItem(saKey_())||'null'); } catch(e){} d=d && typeof d==='object' ? d : {}; d.wk=d.wk||{}; d.story=d.story||{}; d.pray=Array.isArray(d.pray)?d.pray:[]; return d; }
function saPut_(d){ try { localStorage.setItem(saKey_(), JSON.stringify(d)); } catch(e){} }
function saWk_(){ return (typeof thisWeekYear==='function' ? thisWeekYear() : new Date().getFullYear())+'-'+thisWeek(); }
function saLx_(o){ return (typeof LANG!=='undefined' && LANG==='km') ? o.km : o.en; }
function saFilm_(){ var p=SA.ev && SA.ev.page, L=(p && p.links) || []; for(var i=0;i<L.length;i++){ if(L[i] && L[i].kind==='video' && L[i].url) return L[i].url; } return SA_FILM_URL; }

function stuShareHtml_(){
  if(!SA.ev && !SA.evBusy && S.auth && S.auth.user && !S.stuPreview) setTimeout(saLoadEv_, 0);
  if(SA.tool) return saToolHtml_();
  var d=saGet_(), w=d.wk[saWk_()]||{};
  var h='<div class="saHero" id="saHero"><div class="saHeroTitle">📣 '+esc(sa_('shareTitle'))+'</div><p class="saHeroSub">'+esc(sa_('shareSub'))+'</p>'+
    '<div class="saDoors">'+
      '<button type="button" class="saDoor" id="saGospel"><span class="saDoorIc">📖</span><span><b>'+esc(sa_('gospel'))+'</b><small>'+esc(sa_('gospelSub'))+'</small></span></button>'+
      '<a class="saDoor" id="saFilm" href="'+esc(saFilm_())+'" target="_blank" rel="noopener"><span class="saDoorIc">🎬</span><span><b>'+esc(sa_('film'))+'</b><small>'+esc(sa_('filmSub'))+'</small></span></a>'+
      '<button type="button" class="saDoor" id="saQr"><span class="saDoorIc">📱</span><span><b>'+esc(sa_('qr'))+'</b><small>'+esc(sa_('qrSub'))+'</small></span></button>'+
    '</div><button type="button" class="saFilmShare" id="saFilmShare">🔗 '+esc(sa_('shareFilm'))+'</button></div>';
  h+='<h3>'+esc(sa_('week'))+'</h3><p class="sub" style="margin:-4px 0 8px">'+esc(sa_('weekSub'))+'</p><div class="saCounts" id="saCounts">'+
    [['talk','💬','cTalk'],['pray','🙏','cPray'],['gospel','✝️','cGospel']].map(function(c){
      return '<div class="saCount"><span class="saCountIc">'+c[1]+'</span><b class="saCountN" data-sacountn="'+c[0]+'">'+(w[c[0]]||0)+'</b><small>'+esc(sa_(c[2]))+'</small>'+
        '<div class="saCountBtns"><button type="button" class="saMinus" data-sacount="'+c[0]+'|-1" aria-label="−1">−</button><button type="button" class="saPlus" data-sacount="'+c[0]+'|1" aria-label="+1">+</button></div></div>'; }).join('')+'</div>';
  h+='<h3>'+esc(sa_('tools'))+'</h3><div class="saTools" id="saTools">'+
    [['story','🙋','tStory','tStorySub'],['ask','💬','tAsk','tAskSub'],['pray','🙏','tPray','tPraySub'],['prayer','✨','tPrayer','tPrayerSub']].map(function(x){
      return '<button type="button" class="card saTool" data-satool="'+x[0]+'"><span class="saToolIc">'+x[1]+'</span><b>'+esc(sa_(x[2]))+'</b><small>'+esc(sa_(x[3]))+'</small></button>'; }).join('')+'</div>';
  return '<div id="saPage">'+h+'</div>';
}
function saToolHtml_(){
  var d=saGet_(), k=SA.tool;
  var h='<button class="linkbtn" id="saBack" style="text-align:left;text-decoration:none;padding-left:0">← '+esc(sa_('back'))+'</button>';
  if(k==='story'){
    h+='<h2>🙋 '+esc(sa_('tStory'))+'</h2><p class="sub">'+esc(sa_('storyIntro'))+'</p><div class="card" id="saStory">'+
      ['s1','s2','s3'].map(function(s,i){ return '<label class="f" for="saS_'+s+'">'+(i+1)+'. '+esc(sa_(s))+'</label><textarea id="saS_'+s+'" data-sastory="'+s+'" rows="3">'+esc(d.story[s]||'')+'</textarea>'; }).join('')+
      '<p class="hint" id="saStorySaved" style="min-height:1.2em"></p><div class="saRow"><button class="btn" id="saStoryCopy" type="button">'+esc(sa_('copy'))+'</button>'+
      (navigator.share ? '<button class="btn ghost" id="saStoryShare" type="button">'+esc(sa_('share'))+'</button>' : '')+'</div></div>';
  } else if(k==='ask'){
    var q=SA_ASK[SA.ask % SA_ASK.length], other=(typeof LANG!=='undefined' && LANG==='km') ? q.en : q.km;
    h+='<h2>💬 '+esc(sa_('tAsk'))+'</h2><div class="saAsk" id="saAsk"><div class="saAskN">'+((SA.ask % SA_ASK.length)+1)+' / '+SA_ASK.length+'</div>'+
      '<div class="saAskQ" id="saAskQ">'+esc(saLx_(q))+'</div><div class="saAskO">'+esc(other)+'</div></div>'+
      '<button class="btn" id="saAskNext" type="button">'+esc(sa_('next'))+' →</button><p class="hint" style="margin-top:10px">💡 '+esc(sa_('askTip'))+'</p>';
  } else if(k==='pray'){
    h+='<h2>🙏 '+esc(sa_('tPray'))+'</h2><p class="sub">'+esc(sa_('prayIntro'))+'</p><div class="card"><div class="saRow"><input id="saPrayIn" maxlength="40" placeholder="'+esc(sa_('prayName'))+'" style="flex:1">'+
      '<button class="btn" id="saPrayAdd" type="button" style="width:auto">'+esc(sa_('prayAdd'))+'</button></div><div id="saPrayList">'+
      (d.pray.length ? d.pray.map(function(p,i){ return '<div class="saPrayRow'+(p.done?' done':'')+'" data-saprayrow="'+i+'"><b>'+esc(p.n)+'</b>'+
        '<button type="button" class="saPrayMark'+(p.done?' on':'')+'" data-saprayone="'+i+'">'+esc(p.done ? sa_('prayShared') : sa_('prayMark'))+'</button>'+
        '<button type="button" class="saPrayX" data-saprayx="'+i+'" aria-label="✕">✕</button></div>'; }).join('') : '<p class="hint" id="saPrayNone">'+esc(sa_('prayNone'))+'</p>')+'</div></div>';
  } else if(k==='prayer'){
    h+='<h2>✨ '+esc(sa_('tPrayer'))+'</h2><p class="sub">'+esc(sa_('prayerIntro'))+'</p><div class="card saPrayer" id="saPrayer">'+
      SA_PRAYER.map(function(l){ var o=(typeof LANG!=='undefined' && LANG==='km') ? l.en : l.km; return '<p><b>'+esc(saLx_(l))+'</b><span>'+esc(o)+'</span></p>'; }).join('')+'</div>'+
      '<p class="hint">➡️ '+esc(sa_('prayerNext'))+'</p>';
  }
  return '<div id="saPage" data-satoolon="'+esc(k)+'">'+h+'</div>';
}
function saLoadEv_(){
  if(SA.evBusy || SA.ev) return; SA.evBusy=true;
  run('evMyRef',[S.auth.user,S.auth.pin],function(d){ SA.evBusy=false; SA.ev=(d && d.ok) ? d : { ok:false };
    var a=document.getElementById('saFilm'); if(a) a.setAttribute('href', saFilm_()); }, function(){ SA.evBusy=false; SA.ev={ ok:false }; });
}
function saGospelOpen_(){
  var r=document.getElementById('saGospelRoot'); if(r) r.remove();
  r=document.createElement('div'); r.id='saGospelRoot'; r.className='saGospelRoot';
  r.innerHTML='<div class="saGospelBar"><b>📖 '+esc(sa_('gospel'))+'</b><button type="button" class="hbtn" id="saGospelClose">'+esc(sa_('close'))+' ✕</button></div><iframe src="gospel.html" title="'+esc(sa_('gospel'))+'"></iframe>';
  document.body.appendChild(r); document.body.classList.add('saGospelOn');
  document.getElementById('saGospelClose').onclick=function(){ gpTap(); r.remove(); document.body.classList.remove('saGospelOn'); };
}
function saCopy_(text, btn){
  var done=function(){ if(btn){ var o=btn.textContent; btn.textContent=sa_('copied'); setTimeout(function(){ btn.textContent=o; }, 1400); } };
  if(typeof gpCopyText_==='function') { gpCopyText_(text); done(); return; }
  try { navigator.clipboard.writeText(text).then(done, done); } catch(e){ done(); }
}
function saStoryText_(){ var d=saGet_(); return ['s1','s2','s3'].map(function(s){ return (d.story[s]||'').trim(); }).filter(Boolean).join('\n\n'); }
function bindStuShare_(){
  var pg=document.getElementById('saPage'); if(!pg) return;
  var on=function(id, f){ var b=document.getElementById(id); if(b) b.onclick=f; };
  on('saGospel', function(){ gpTap(); saGospelOpen_(); });
  on('saQr', function(){ gpTap(); if(typeof evOpenMine_==='function') evOpenMine_(); });
  on('saFilmShare', function(){ gpTap(); var u=saFilm_(), txt=sa_('film')+' — '+u;
    if(navigator.share){ navigator.share({ title:sa_('film'), text:sa_('film'), url:u }).catch(function(){}); } else saCopy_(txt, document.getElementById('saFilmShare')); });
  pg.querySelectorAll('[data-sacount]').forEach(function(b){ b.onclick=function(){ gpTap(); var p=b.getAttribute('data-sacount').split('|'), d=saGet_(), wk=saWk_(), w=d.wk[wk]=d.wk[wk]||{};
    w[p[0]]=Math.max(0, (w[p[0]]||0)+Number(p[1]));
    var keep=Object.keys(d.wk).sort().slice(-12), nw={}; keep.forEach(function(k){ nw[k]=d.wk[k]; }); d.wk=nw; saPut_(d);
    var n=pg.querySelector('[data-sacountn="'+p[0]+'"]'); if(n){ n.textContent=w[p[0]]; n.classList.remove('pop'); void n.offsetWidth; n.classList.add('pop'); }
    if(Number(p[1])>0 && p[0]==='gospel' && typeof gpConfetti==='function') gpConfetti(); }; });
  pg.querySelectorAll('[data-satool]').forEach(function(b){ b.onclick=function(){ gpTap(); SA.tool=b.getAttribute('data-satool'); render(); window.scrollTo(0,0); }; });
  on('saBack', function(){ gpTap(); SA.tool=null; render(); window.scrollTo(0,0); });
  var tmr=null;
  pg.querySelectorAll('[data-sastory]').forEach(function(tx){ tx.oninput=function(){ var d=saGet_(); d.story[tx.getAttribute('data-sastory')]=tx.value.slice(0,1500); saPut_(d);
    clearTimeout(tmr); var s=document.getElementById('saStorySaved'); if(s){ s.textContent=''; tmr=setTimeout(function(){ s.textContent='✓ '+sa_('saved'); }, 500); } }; });
  on('saStoryCopy', function(){ gpTap(); saCopy_(saStoryText_(), document.getElementById('saStoryCopy')); });
  on('saStoryShare', function(){ gpTap(); var t=saStoryText_(); if(t && navigator.share) navigator.share({ text:t }).catch(function(){}); });
  on('saAskNext', function(){ gpTap(); SA.ask++; render(); });
  var add=function(){ var i=document.getElementById('saPrayIn'), v=i ? i.value.trim().slice(0,40) : ''; if(!v) return; var d=saGet_(); if(d.pray.length>=40) return; d.pray.push({ n:v, done:false }); saPut_(d); render(); var j=document.getElementById('saPrayIn'); if(j) j.focus(); };
  on('saPrayAdd', function(){ gpTap(); add(); });
  var pin=document.getElementById('saPrayIn'); if(pin) pin.onkeydown=function(e){ if(e.key==='Enter'){ e.preventDefault(); add(); } };
  pg.querySelectorAll('[data-saprayone]').forEach(function(b){ b.onclick=function(){ gpTap(); var d=saGet_(), p=d.pray[+b.getAttribute('data-saprayone')]; if(!p) return; p.done=!p.done; saPut_(d); if(p.done && typeof gpConfetti==='function') gpConfetti(); render(); }; });
  pg.querySelectorAll('[data-saprayx]').forEach(function(b){ b.onclick=function(){ gpTap(); var d=saGet_(); d.pray.splice(+b.getAttribute('data-saprayx'),1); saPut_(d); render(); }; });
}

/* ---- 👥 Team ---- */
function stuTeamHtml_(){
  var hasOut=!!(S.outreachTeams && S.outreachTeams.length), seg=SA.seg || (hasOut ? 'out' : 'class');
  var h='<h2>👥 '+esc(sa_('team'))+'</h2><p class="sub" style="margin:-4px 0 10px">'+esc(sa_('teamSub'))+'</p>';
  if(sOn_('aboutme')) h+=aboutMeHtml_();
  h+='<div class="ctSeg saSeg" id="saSeg"><button type="button" class="ctTab'+(seg==='class'?' on':'')+'" data-saseg="class">🎓 '+esc(sa_('segClass'))+'</button>'+
    '<button type="button" class="ctTab'+(seg==='out'?' on':'')+'" data-saseg="out">🧭 '+esc(sa_('segOut'))+'</button></div>';
  if(seg==='class'){ var c=sOn_('class') && typeof stuClassHtml_==='function' ? stuClassHtml_() : ''; h+=c || '<div class="card" id="saNoClass"><p class="sub" style="margin:0">'+esc(sa_('noClass'))+'</p></div>'; }
  else { var o=typeof stuOutreachHtml_==='function' ? stuOutreachHtml_() : ''; h+=o || '<div class="card saNoOut" id="saNoOut"><span class="saToolIc">🧭</span><p class="sub" style="margin:6px 0 0">'+esc(sa_('noOut'))+'</p></div>'; }
  return '<div id="saTeam">'+h+'</div>';
}
function bindStuTeam_(){
  document.querySelectorAll('[data-saseg]').forEach(function(b){ b.onclick=function(){ gpTap(); SA.seg=b.getAttribute('data-saseg'); render(); }; });
}
function bindStuApp_(){ if(!S.student) return; if(S.view==='stushare') bindStuShare_(); if(S.view==='stuteam') bindStuTeam_(); }
