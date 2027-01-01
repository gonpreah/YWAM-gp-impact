/* Admin → 🩺 App problems (Dec 2026, Uriah: "start on the lost saves and error list"). What broke on people's phones (sent by the
   error boundary in teams.html), what crashed on the server, and saves turned away because too many came at once
   (api.js "App problems"). One row a problem, newest first: what, where, how many times, how many people — never who.
   "Fixed" takes a row off; it comes back if it happens again. Admins only. Words {en, km}; the Khmer is a draft. */
var AP_TX={
  menu:{ en:'Report an app problem', km:'រាយការណ៍បញ្ហាកម្មវិធី' }, head:{ en:'Something wrong in the app?', km:'មានអ្វីខុសក្នុងកម្មវិធីមែនទេ?' },
  what:{ en:'What is wrong?', km:'អ្វីខុស?' }, whatP:{ en:'e.g. The Save button does nothing', km:'ឧ. ប៊ូតុងរក្សាទុកមិនដំណើរការ' },
  more:{ en:'What were you doing? What should happen? (optional)', km:'អ្នកកំពុងធ្វើអ្វី? គួរកើតអ្វីឡើង? (មិនបង្ខំ)' },
  shot:{ en:'Add a screenshot', km:'បន្ថែមរូបថតអេក្រង់' }, shot2:{ en:'Choose another', km:'ជ្រើសផ្សេងទៀត' }, send:{ en:'Send to the admins', km:'ផ្ញើទៅអ្នកគ្រប់គ្រង' },
  fromPage:{ en:'We also send which page you were on ({p}) and what kind of phone.', km:'យើងផ្ញើទំព័រដែលអ្នកនៅ ({p}) និងប្រភេទទូរស័ព្ទផងដែរ។' },
  sent:{ en:'Sent. You will get a notification when it is fixed.', km:'បានផ្ញើ។ អ្នកនឹងទទួលបានការជូនដំណឹងពេលជួសជុលរួច។' }, many:{ en:'That is plenty for one day — more tomorrow.', km:'ល្មមហើយសម្រាប់មួយថ្ងៃ — បន្តថ្ងៃស្អែក។' },
  mine:{ en:'What you sent before', km:'អ្វីដែលអ្នកបានផ្ញើពីមុន' }, st_open:{ en:'Sent', km:'បានផ្ញើ' }, st_doing:{ en:'Working on it', km:'កំពុងធ្វើ' }, st_fixed:{ en:'Fixed', km:'ជួសជុលរួច' },
  nNew:{ en:'{name} reported a problem in the app: {t}', km:'{name} បានរាយការណ៍បញ្ហាក្នុងកម្មវិធី៖ {t}' }, nDone:{ en:'Fixed in the app: {t}', km:'បានជួសជុលក្នុងកម្មវិធី៖ {t}' }, open:{ en:'Open', km:'បើក' }, dueN:{ en:'App problems people reported: {n}', km:'បញ្ហាកម្មវិធីដែលមនុស្សរាយការណ៍៖ {n}' },
  repT:{ en:'Reported by people', km:'រាយការណ៍ដោយមនុស្ស' }, repNone:{ en:'Nobody has reported anything.', km:'គ្មាននរណារាយការណ៍ទេ។' }, autoT:{ en:'Found by the app itself', km:'កម្មវិធីរកឃើញដោយខ្លួនឯង' }, fixedT:{ en:'Fixed · {n}', km:'ជួសជុលរួច · {n}' },
  see:{ en:'See the picture', km:'មើលរូប' }, forC:{ en:'Copy for Claude', km:'ចម្លងសម្រាប់ Claude' }, note:{ en:'A word back to them (optional)', km:'ពាក្យតបទៅពួកគេ (មិនបង្ខំ)' }, doing:{ en:'Working on it', km:'កំពុងធ្វើ' }, done:{ en:'Fixed — tell them', km:'ជួសជុលរួច — ប្រាប់ពួកគេ' }, back:{ en:'Not fixed after all', km:'មិនទាន់ជួសជុលទេ' },
  popN:{ en:'You have {n} new notifications', km:'អ្នកមានការជូនដំណឹងថ្មី {n}' }, pop1:{ en:'You have a new notification', km:'អ្នកមានការជូនដំណឹងថ្មី' }, popGo:{ en:'Open notifications', km:'បើកការជូនដំណឹង' }, popLater:{ en:'Later', km:'ពេលក្រោយ' }, popMore:{ en:'and {n} more', km:'និង {n} ទៀត' },
  loading:{ en:'Loading…', km:'កំពុងផ្ទុក…' },
  fail:{ en:'Could not load the list.', km:'មិនអាចផ្ទុកបញ្ជីបានទេ។' },
  again:{ en:'Try again', km:'ព្យាយាមម្តងទៀត' },
  none:{ en:'No problems in the last {n} days.', km:'គ្មានបញ្ហាក្នុងរយៈពេល {n} ថ្ងៃចុងក្រោយទេ។' },
  k_page:{ en:'📱 On a phone', km:'📱 លើទូរស័ព្ទ' },
  k_server:{ en:'🖥️ On the server', km:'🖥️ លើម៉ាស៊ីនមេ' },
  k_busy:{ en:'⏳ Save turned away', km:'⏳ ការរក្សាទុកត្រូវបានបដិសេធ' },
  times:{ en:'{n} times', km:'{n} ដង' }, once:{ en:'Once', km:'ម្តង' },
  people:{ en:'{n} people', km:'មនុស្ស {n} នាក់' }, person:{ en:'1 person', km:'មនុស្ស ១ នាក់' },
  last:{ en:'last {date}', km:'ចុងក្រោយ {date}' },
  fixed:{ en:'Fixed — take it off', km:'ដោះស្រាយរួច — ដកចេញ' },
  copy:{ en:'Copy the list', km:'ចម្លងបញ្ជី' },
  clear:{ en:'Clear all', km:'សម្អាតទាំងអស់' },
  sure:{ en:'Clear the whole list?', km:'សម្អាតបញ្ជីទាំងមូលឬ?' },
  how:{ en:'Copy the list and send it to whoever fixes the app. It says what broke and where, never who it happened to. A problem you take off comes back if it happens again.',
    km:'ចម្លងបញ្ជីនេះ ហើយផ្ញើទៅអ្នកដែលជួសជុលកម្មវិធី។ វាប្រាប់ថាអ្វីខូច និងនៅកន្លែងណា ប៉ុន្តែមិនប្រាប់ថាកើតលើនរណាទេ។ បញ្ហាដែលអ្នកដកចេញនឹងត្រឡប់មកវិញ បើវាកើតឡើងម្តងទៀត។' }
};
function ap_(k, v){ var x=AP_TX[k], s=(LANG==='km' ? x.km : x.en); for(var i in (v||{})) s=s.split('{'+i+'}').join(v[i]); return s; }
S.ap={ d:null, busy:false, err:false };
function apLoad_(op, key){
  if(S.ap.busy) return; S.ap.busy=true; S.ap.err=false;
  run('adminProblems', [S.auth.user, S.auth.pin, op||'', key||''], function(d){
    S.ap.busy=false; if(d && d.ok) S.ap.d=d; else S.ap.err=true;
    if(S.view==='admin') render();
  }, function(){ S.ap.busy=false; S.ap.err=true; if(S.view==='admin') render(); });
}
function apWhen_(iso){ var d=new Date(iso); return shortDay_(d)+', '+('0'+d.getHours()).slice(-2)+':'+('0'+d.getMinutes()).slice(-2); }
function apLine_(r){
  return [r.n>1 ? ap_('times',{n:r.n}) : ap_('once'), r.people>1 ? ap_('people',{n:r.people}) : r.people ? ap_('person') : '', ap_('last',{date:apWhen_(r.last)})].filter(Boolean).join(' · ');
}
function apHtml_(){
  var A=S.ap;
  if(A.err) return '<div class="card" id="apErr"><p>'+esc(ap_('fail'))+'</p><button class="btn ghost" data-ap="load">'+esc(ap_('again'))+'</button></div>';
  if(!A.d){ setTimeout(function(){ if(!S.ap.d) apLoad_(); }, 0); return '<div class="card"><p class="hint">'+esc(ap_('loading'))+'</p></div>'; }
  var rows=A.d.rows||[];
  var top=apRepHtml_()+'<h3>'+esc(ap_('autoT'))+'</h3>';
  if(!rows.length) return top+'<div class="card" id="apNone"><p>✓ '+esc(ap_('none',{n:A.d.keepDays}))+'</p><button class="btn small ghost" data-ap="load">↻</button></div>';
  return top+'<p class="hint" id="apHow">'+esc(ap_('how'))+'</p>'+
    '<div class="btnRow" style="margin:10px 0 12px"><button class="btn small ghost" data-ap="copy">📋 '+esc(ap_('copy'))+'</button><button class="btn small ghost" data-ap="load" aria-label="'+esc(ap_('again'))+'">↻</button><button class="btn small ghost" data-ap="clear">'+esc(ap_('clear'))+'</button></div>'+
    '<div id="apList">'+rows.map(function(r){
      return '<div class="card" data-aprow="'+esc(r.key)+'"><b>'+esc(ap_('k_'+(AP_TX['k_'+r.kind] ? r.kind : 'page')))+'</b>'+
        '<p style="margin:6px 0 2px;overflow-wrap:anywhere">'+esc(r.msg)+'</p>'+
        '<p class="hint" style="margin:0 0 6px;overflow-wrap:anywhere">'+esc([r.at, r.page].filter(Boolean).join(' · '))+'</p>'+
        '<p class="hint" style="margin:0 0 8px">'+esc(apLine_(r))+'</p>'+
        '<button class="btn small ghost" data-ap="fixed" data-apkey="'+esc(r.key)+'">✓ '+esc(ap_('fixed'))+'</button></div>';
    }).join('')+'</div>';
}
document.addEventListener('click', function(e){
  var b=e.target && e.target.closest && e.target.closest('[data-ap]'); if(!b || S.view!=='admin') return;
  var op=b.getAttribute('data-ap');
  if(op==='clear' && !gpAsk_(ap_('sure'))) return;
  gpTap();
  if(op==='copy'){
    gpCopyText_(((S.ap.d && S.ap.d.rows)||[]).map(function(r){ return '['+r.kind+'] '+r.msg+'\n  '+[r.at, r.page].filter(Boolean).join(' · ')+'\n  '+r.n+' times, '+r.people+' people, first '+r.first+', last '+r.last; }).join('\n\n'));
    return;
  }
  apLoad_(op==='load' ? '' : op, b.getAttribute('data-apkey')||'');
});

/* ---------- a person says something is wrong in the app (30 Dec 2026, Andrew) ----------
   ☰ → Report an app problem: a form of its own, apart from Ask Technical, which is only for what is broken on the base (Andrew, the same day).
   Admin → App problems lists them first: who, where, the picture, Copy for Claude, Working on it, Fixed (which tells the sender). */
function apPage_(){ var tab=S.view==='ministry' ? (S.mmTab||'') : S.view==='admin' ? (S.adminSub||'') : S.gd && /tasks|projects|issues/.test(S.view||'') ? (S.gd.v||'')+(S.gd.at ? ' '+S.gd.at.split('|')[0] : '') : ''; return String(S.view||'')+(tab ? ' · '+tab : ''); }
function apPhone_(){ var u=navigator.userAgent||'', k=/iPhone/.test(u) ? 'iPhone' : /iPad/.test(u) ? 'iPad' : /Android/.test(u) ? 'Android' : /Mac/.test(u) ? 'Mac' : /Windows/.test(u) ? 'Windows' : 'Other'; return k+' '+window.innerWidth+'×'+window.innerHeight+(navigator.standalone || (window.matchMedia && matchMedia('(display-mode: standalone)').matches) ? ' app' : ' browser')+' '+LANG; }
function apFormHtml_(A){
  if(A.sent) return '<p class="sub" id="atSent" style="margin:0">✅ '+esc(ap_('sent'))+'</p><button type="button" class="btn" id="atCancel">'+esc(t('Close'))+'</button>';
  var m=(S.appRep && S.appRep.mine)||[];
  return '<label class="f" for="atWhat">'+esc(ap_('what'))+'</label><input type="text" id="atWhat" maxlength="200" value="'+esc(A.what)+'" placeholder="'+esc(ap_('whatP'))+'" autocomplete="off">'+
    '<label class="f" for="atMore">'+esc(ap_('more'))+'</label><textarea id="atMore" rows="3" maxlength="1000">'+esc(A.more)+'</textarea>'+
    (A.photo ? '<img class="atShot" id="atShot" alt="" src="data:image/jpeg;base64,'+A.photo+'">' : '')+
    '<label class="btn ghost atCam" for="atPhoto">🖼️ '+esc(ap_(A.photo ? 'shot2' : 'shot'))+'</label><input type="file" id="atPhoto" accept="image/*" hidden>'+(A.photo ? '<button type="button" class="linkbtn" id="atPhotoRm">'+esc(tkp_('rm'))+'</button>' : '')+
    '<p class="hint" style="margin:8px 0 0">'+esc(ap_('fromPage',{p:A.page}))+'</p>'+
    '<div class="btnRow"><button type="button" class="btn" id="atSend"'+(A.busy ? ' disabled' : '')+'>'+esc(A.busy ? t('Sending…') : ap_('send'))+'</button><button type="button" class="btn ghost" id="atCancel">'+esc(t('Cancel'))+'</button></div>'+
    (m.length ? '<div id="apMine"><p class="hint" style="margin:12px 0 4px"><b>'+esc(ap_('mine'))+'</b></p>'+m.map(function(r){ return '<div class="apMineR"><span>'+esc(r.what)+(r.note ? '<small>'+esc(r.note)+'</small>' : '')+'</span><b class="apSt '+esc(r.st)+'">'+esc(ap_('st_'+r.st))+'</b></div>'; }).join('')+'</div>' : '');
}
function apSend_(A, what, more){
  if(A.busy) return; if(!gpOnline_()){ showMsg(t('No connection — try again when you’re back online.')); return; }
  gpTap(); A.busy=true; tdAskDraw_();
  run('appReport', [S.auth.user, S.auth.pin, { what:what, more:more, page:A.page, phone:apPhone_(), photo:A.photo||undefined, rid:A.rid }], function(d){ A.busy=false;
    if(!(d && d.ok)){ showMsg(d && d.err==='bad_photo' ? tkp_('bad') : d && d.err==='too_many' ? ap_('many') : t('Could not save')); tdAskDraw_(); return; }
    S.appRep=d.appRep; A.sent=true; tdAskDraw_(); }, function(){ A.busy=false; showMsg(t('No connection — try again when you’re back online.')); tdAskDraw_(); });
}
function apNotifItems_(){
  var R=S.appRep, out=[], fresh=new Date(Date.now()-14*864e5).toISOString(), go=function(){ return '<button class="linkbtn" style="width:auto;margin:0;padding:6px 10px" data-goapprob="1">'+esc(ap_('open'))+'</button>'; }; if(!R || !S.me) return out;
  (R.open||[]).forEach(function(r){ if(r.by!==S.me.id && r.st==='open') out.push({ when:r.at, key:'appRep:'+r.id, text:ap_('nNew',{ name:firstName_(staffName_(r.by)||''), t:r.what }), actions:go() }); });
  (R.mine||[]).forEach(function(r){ if(r.st==='fixed' && r.doneAt>fresh) out.push({ when:r.doneAt, key:'appRepDone:'+r.id, text:ap_('nDone',{ t:r.what })+(r.note ? ' — '+r.note : '') }); });
  return out;
}
S.apr={ d:null, busy:false, note:{}, pic:{} };
function apRepLoad_(id, st, note){ if(S.apr.busy) return; S.apr.busy=true;
  run('appReports', [S.auth.user, S.auth.pin, id||'', st||'', note], function(d){ S.apr.busy=false; if(d && d.ok){ S.apr.d=d.list; S.appRep=d.appRep; if(id) delete S.apr.note[id]; } else if(id) showMsg(t('Could not save')); if(S.view==='admin') render(); }, function(){ S.apr.busy=false; if(!S.apr.d) S.apr.d=[]; if(id) showMsg(t('Could not save')); }); }
function apRepCard_(r){ var p=S.apr.pic[r.id];
  return '<div class="card apRep '+esc(r.st)+'" data-aprep="'+esc(r.id)+'"><b>'+esc(r.what)+'</b> <b class="apSt '+esc(r.st)+'">'+esc(ap_('st_'+r.st))+'</b>'+(r.more ? '<p style="margin:6px 0;white-space:pre-line">'+esc(r.more)+'</p>' : '')+
    '<p class="hint" style="margin:4px 0 8px">'+esc([staffName_(r.by)||'', apWhen_(r.at), r.page, r.phone].filter(Boolean).join(' · '))+'</p>'+(p ? '<img class="atShot" alt="" src="data:image/jpeg;base64,'+p+'">' : '')+
    (r.st==='fixed' ? (r.note ? '<p class="hint">“'+esc(r.note)+'”</p>' : '') : '<input type="text" data-apnote="'+esc(r.id)+'" maxlength="400" placeholder="'+esc(ap_('note'))+'" aria-label="'+esc(ap_('note'))+'" value="'+esc(S.apr.note[r.id]!==undefined ? S.apr.note[r.id] : r.note)+'">')+
    '<div class="gdActs">'+(r.photo && !p ? '<button class="gdPill" data-apr="pic|'+esc(r.id)+'">🖼️ '+esc(ap_('see'))+'</button>' : '')+'<button class="gdPill" data-apr="copy|'+esc(r.id)+'">📋 '+esc(ap_('forC'))+'</button>'+
    (r.st==='open' ? '<button class="gdPill" data-apr="doing|'+esc(r.id)+'">'+esc(ap_('doing'))+'</button>' : '')+(r.st==='fixed' ? '<button class="gdPill" data-apr="open|'+esc(r.id)+'">'+esc(ap_('back'))+'</button>' : '<button class="gdPill pri" data-apr="fixed|'+esc(r.id)+'">✓ '+esc(ap_('done'))+'</button>')+'</div></div>'; }
function apRepHtml_(){
  if(!S.apr.d){ setTimeout(function(){ if(!S.apr.d) apRepLoad_(); }, 0); return '<h3>'+esc(ap_('repT'))+'</h3><p class="hint">'+esc(ap_('loading'))+'</p>'; }
  var o=S.apr.d.filter(function(r){ return r.st!=='fixed'; }), f=S.apr.d.filter(function(r){ return r.st==='fixed'; });
  return '<div id="apReps"><h3>🛠️ '+esc(ap_('repT'))+(o.length ? ' · '+o.length : '')+'</h3>'+(o.map(apRepCard_).join('') || '<p class="hint" id="apRepNone">✓ '+esc(ap_('repNone'))+'</p>')+(f.length ? '<details id="apRepDone"><summary>'+esc(ap_('fixedT',{n:f.length}))+'</summary>'+f.slice(0, 40).map(apRepCard_).join('')+'</details>' : '')+'</div>';
}
document.addEventListener('input', function(e){ var k=e.target.getAttribute && e.target.getAttribute('data-apnote'); if(k) S.apr.note[k]=e.target.value; });
document.addEventListener('click', function(e){ var c=e.target && e.target.closest; if(!c) return;
  if(e.target.closest('[data-goapprob]')){ gpTap(); S.bellOpen=false; renderNotifPanel(); S.view='admin'; S.adminSub='problems'; S.apr.d=null; render(); window.scrollTo(0, 0); return; }
  var b=e.target.closest('[data-apr]'); if(!b) return; gpTap(); var v=b.getAttribute('data-apr').split('|'), r=(S.apr.d||[]).filter(function(x){ return x.id===v[1]; })[0]; if(!r) return;
  if(v[0]==='pic') return run('appReportPhoto', [S.auth.user, S.auth.pin, r.id], function(d){ if(d && d.ok){ S.apr.pic[r.id]=d.data; render(); } else showMsg(t('Could not load')); });
  if(v[0]==='copy') return gpCopyText_('Problem in the YWAM GP app (report '+r.id+')\nWhat: '+r.what+(r.more ? '\nMore: '+r.more : '')+'\nPage: '+r.page+'\nPhone: '+r.phone+'\nWhen: '+r.at+(r.photo ? '\nA screenshot is with it in Admin → App problems.' : '')+'\nPlease find the cause and fix it.');
  apRepLoad_(r.id, v[0], S.apr.note[r.id]!==undefined ? S.apr.note[r.id] : r.note); });

/* ---------- "You have a new notification" (30 Dec 2026, Andrew) ----------
   One small card for what PEOPLE sent (notifItems_ marks them `ask`: a 1-on-1, a mentor, leave, a task, an invite, an announcement, an app problem), each once on
   a phone. Never the app's own nudges — he had those turned off (GP_BANNER_ON). Open → the bell. Asked again when the app comes back to the front. */
var GP_POP_STAY=4500, GP_POP_SLOW=900;   // it goes by itself: about three seconds in full view (Andrew, 30 Dec 2026) after its slow way in; held under a finger or the mouse it waits, and it is in the bell either way
var GP_POP_MS=3000, GP_BELL_MS=180000, _gpPop={ timer:0, asking:false };
function gpPopOn_(){ return !!(S.me && S.auth && S.auth.user) && !S.guest && !S.student && !S.board && !S.stuPreview && !S.teamApp && !S.demo && !S.awaiting && !S.worshipOnly && !S.bootStale && !S.offlineSince && S.view!=='login' && !gpTasksApp_() && !(typeof setupWanted_==='function' && setupWanted_()) && !(navigator.webdriver && !lsGet('gp-pop-test')); }
/* fewer of them (1 Jan 2027, Uriah): only what waits for an answer, and an announcement — news with nothing to do is the bell's — and at most one card in GP_POP_GAP */
var GP_POP_GAP=30*60000;
function gpPopNew_(){ if(Date.now()-Number(lsGet('gp-pop-at')||0)<(typeof S.popGap==='number' ? S.popGap : GP_POP_GAP)) return []; var seen=gpBannerSeen_(); return visibleNotifItems_().filter(function(it){ return it.ask && (it.actions || it.pop) && !it.bellOnly && !seen[gpBannerKey_(it)]; }); }
function gpPopTick_(){ if(_gpPop.timer || document.getElementById('gpPop') || !gpPopOn_()) return; _gpPop.timer=setTimeout(function(){ _gpPop.timer=0; gpPopShow_(); }, typeof S.popMs==='number' ? S.popMs : GP_POP_MS); }
function gpPopShow_(){
  if(!gpPopOn_() || document.hidden || S.bellOpen || document.getElementById('gpPop')) return; var l=gpPopNew_(); if(!l.length) return;
  var a=document.activeElement; if((a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)) || document.querySelector('[role="dialog"], .gtSheet, .scrim, #findRoot > *, #askRoot > *, #tourRoot > *')){ _gpPop.timer=setTimeout(function(){ _gpPop.timer=0; gpPopShow_(); }, 6000); return; }   // never over what someone is doing
  l.forEach(gpBannerMark_); lsSet('gp-pop-at', String(Date.now()));
  /* small and slow (1 Jan 2027, Uriah: "little slow and small on the top rather than quick large and aggressive"): one pill, a tap opens the bell, ✕ or a push up puts it away */
  var el=document.createElement('div'), say=l.length===1 ? l[0].text : ap_('popN',{n:l.length}); el.id='gpPop'; el.className='gpPop'; el.setAttribute('role', 'status');
  el.innerHTML='<button type="button" class="gpPopGo" id="gpPopGo"><span class="gpPopIc" aria-hidden="true">'+BELL_SVG+'</span><span class="gpPopT">'+esc(say)+'</span></button><button type="button" class="gpPopX" id="gpPopNo" aria-label="'+esc(ap_('popLater'))+'">✕</button>';
  document.body.appendChild(el); void el.offsetWidth; requestAnimationFrame(function(){ el.classList.add('on'); });
  var y0=null, moved=false, off=false, away=function(){ if(off) return; off=true; el.style.translate=''; el.classList.remove('on'); setTimeout(function(){ if(el.parentNode) el.parentNode.removeChild(el); }, GP_POP_SLOW); };
  document.getElementById('gpPopGo').onclick=function(){ if(moved) return; gpTap(); away(); S.bellOpen=true; renderNotifPanel(); }; document.getElementById('gpPopNo').onclick=function(){ if(moved) return; gpTap(); away(); };
  var stay=typeof S.popStay==='number' ? S.popStay : navigator.webdriver ? 60000 : GP_POP_STAY, go=0, start=function(){ clearTimeout(go); go=setTimeout(away, stay); }, hold=function(){ clearTimeout(go); };
  el.addEventListener('pointerdown', function(e){ hold(); y0=e.clientY; moved=false; }); el.addEventListener('pointerup', function(){ y0=null; el.style.translate=''; start(); }); el.addEventListener('pointercancel', function(){ y0=null; el.style.translate=''; start(); });
  el.addEventListener('pointermove', function(e){ if(y0==null) return; var d=Math.min(0, e.clientY-y0); if(d<-6) moved=true; el.style.translate='0 '+d+'px'; if(d<-22){ y0=null; away(); } });
  el.addEventListener('pointerenter', function(e){ if(e.pointerType==='mouse') hold(); }); el.addEventListener('pointerleave', function(e){ if(e.pointerType==='mouse') start(); });
  start();
}
function gpBellAsk_(){
  if(_gpPop.asking || !gpPopOn_() || Date.now()-(S.bellAt||0)<(typeof S.bellMs==='number' ? S.bellMs : GP_BELL_MS)) return; _gpPop.asking=true;
  run('getBell', [S.auth.user, S.auth.pin], function(d){ _gpPop.asking=false; S.bellAt=Date.now(); if(!d || !d.ok) return;
    ['mentorRequests','tripRequests','oneOnOnes','broadcasts','gpTaskInfo','appRep'].forEach(function(k){ S[k]=d[k]; });
    var a=document.activeElement; if(S.view==='week' && !(a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName))) render(); else gpPopTick_(); }, function(){ _gpPop.asking=false; });
}
document.addEventListener('visibilitychange', function(){ if(!document.hidden) setTimeout(gpBellAsk_, 700); });
