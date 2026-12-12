/* My Home, re-laid around the three horizons (Dec 2026, Uriah: "see the breakdown between quarterly rocks, weekly tasks, and
   daily to-do list … all three on the page … not the little tasks button … have it reflect what your ministry is … set up your
   quarter one rocks … the right things have the right real estate").
   Top to bottom: the card (who you are, the quick apps, the chores, the base — no widgets, no habit row), 🎯 This quarter (my
   own rocks — everyone sets 1–5, and the life game's quest for the quarter becomes one with a tap — and the rocks with my name
   on them elsewhere), 🗓 This week (the three weekly goals, as ever, and the tasks due this week), ✅ Today (tasks due today or
   overdue to tick, one line to add, and the habit ticks), your ministry (its numbers this week, its rocks), the Cafe's events,
   coming up; then, quieter, the verse of the day and Secret Santa.
   Tuesdays: the weekly health check-in opens by itself (once a day, until it is in) — Health left the bottom bar for the
   Calendar/Tasks, and is in ☰. Nothing here fetches on its own: rocks, goals and habits are in the boot, and the boot's
   gpTaskInfo carries the person's open tasks (`todo`, `inboxId`). */
/* false: My Home as it was (the widgets, the habit row in the card, Health in the bottom bar) — also what a phone with
   gp-home-classic set gets, which is how the older tests of the dashboard card's editing still run */
var HOME_FOCUS = (function(){ try { return localStorage.getItem('gp-home-classic')!=='1'; } catch(e){ return true; } })();
var ME_ROCK = '_me', ME_ROCK_MAX = 5;   // a person's own rocks: dept '_me' on their campus, theirs alone (api.js PERSONAL_ROCK_DEPT)

var HM_TX = {
  qT:{en:'🪨 Q{q} rocks',km:'🪨 ថ្មធំ Q{q}'},
  qHint:{en:'One to five big things you will get done by the end of the quarter.',km:'រឿងធំៗពីមួយទៅប្រាំ ដែលអ្នកនឹងធ្វើឲ្យសម្រេចមុនចុងត្រីមាស។'},
  qEmpty:{en:'',km:''},
  mine:{en:'My rocks',km:'ថ្មធំរបស់ខ្ញុំ'},
  named:{en:'With my name on them',km:'ដែលមានឈ្មោះខ្ញុំ'},
  fromGame:{en:'From your life game: {text}',km:'ពីហ្គេមជីវិតរបស់អ្នក៖ {text}'},
  useIt:{en:'Make it a rock',km:'ធ្វើវាជាថ្មធំ'},
  wT:{en:'🗓 This week',km:'🗓 សប្តាហ៍នេះ'},
  wTasks:{en:'Due this week',km:'ដល់ពេលកំណត់សប្តាហ៍នេះ'},
  dT:{en:'✅ Today',km:'✅ ថ្ងៃនេះ'},
  dNone:{en:'Nothing due today.',km:'គ្មានអ្វីដល់ពេលកំណត់ថ្ងៃនេះទេ។'},
  dAdd:{en:'Add a to-do for today…',km:'បន្ថែមកិច្ចការសម្រាប់ថ្ងៃនេះ…'},
  late:{en:'overdue',km:'ហួសពេល'},
  allTasks:{en:'All tasks ›',km:'កិច្ចការទាំងអស់ ›'},
  minT:{en:'Your ministry',km:'កិច្ចការបម្រើរបស់អ្នក'},
  minLog:{en:'📊 Today’s numbers',km:'📊 លេខថ្ងៃនេះ'},
  minRocks:{en:'Our rocks: {d} of {n} on track',km:'ថ្មធំរបស់យើង៖ {d} ក្នុងចំណោម {n} តាមគោលដៅ'},
  minOpen:{en:'Open ›',km:'បើក ›'},
  tue:{en:'It’s Tuesday — time for this week’s check-in.',km:'ថ្ងៃអង្គារហើយ — ដល់ពេលធ្វើការពិនិត្យប្រចាំសប្តាហ៍។'},
  added:{en:'Added to today',km:'បានបន្ថែមទៅថ្ងៃនេះ'},
  checkIn:{en:'Check in',km:'ពិនិត្យ'}
};
function hm_(k, p){ var v=lx_(HM_TX[k]); if(p) Object.keys(p).forEach(function(x){ v=v.split('{'+x+'}').join(p[x]); }); return v; }
function hmOn_(){ return HOME_FOCUS && !!S.me && !!(S.auth && S.auth.user) && !S.student && !S.guest && !S.board && !S.teamApp; }

/* ---------- 🎯 this quarter ---------- */
function hmMyRocks_(){ var Q=rkQ_('now'); return rocksAll_().filter(function(r){ return r.dept===ME_ROCK && r.owner===S.me.id && r.year===Q.year && r.q===Q.q; }); }
function hmNamedRocks_(){ var Q=rkQ_('now'); return rocksAll_().filter(function(r){ return r.dept!==ME_ROCK && r.owner===S.me.id && r.year===Q.year && r.q===Q.q; }); }
/* the life game's quest for this quarter of the year it plans, when that year is this one */
function hmGameQuest_(){ var G=S.lg && S.lg.d, Q=rkQ_('now'); if(!G || !G.q) return null;
  var y=typeof lgYear_==='function' ? lgYear_() : Q.year; if(Number(y)!==Number(Q.year)) return null;
  var x=G.q[String(Q.q)]; if(!x || !(x.game || x.why)) return null;
  var title=String(x.why || (typeof lgGameName_==='function' ? lgGameName_(x.game) : x.game) || '').trim().slice(0, 120); if(!title) return null;
  if(hmMyRocks_().some(function(r){ return r.title===title; })) return null;
  return { title:title, note:x.game && typeof lgGameName_==='function' ? '🎮 '+lgGameName_(x.game) : '' }; }
function hmQuarterHtml_(){ var Q=rkQ_('now'), mine=hmMyRocks_(), named=hmNamedRocks_();
  var h='<div class="card hmCard" id="hmQuarter"><div class="hmHead"><b>'+esc(hm_('qT',{q:Q.q}))+'</b>'+(mine.length ? '<span class="hint">'+esc(gpT('{d} of {n} on track',{d:rkOnTrack_(mine), n:mine.length}))+'</span>' : '')+'</div>';
  var gq=hmGameQuest_(); if(gq && mine.length<ME_ROCK_MAX) h+='<div class="hmSuggest" id="hmGameRock"><span>'+esc(hm_('fromGame',{text:gq.title}))+'</span><button class="btn small" id="hmUseGame">'+esc(hm_('useIt'))+'</button></div>';
  h+=rkGroupHtml_({ campus:S.me.campus, dept:ME_ROCK, ministry:'', rocks:mine, title:esc(hm_('mine')), edit:true, cap:ME_ROCK_MAX, who:false, empty:hm_('qEmpty',{q:Q.q}) }).replace('class="card rkGroup"', 'class="rkGroup hmRocks"').replace(esc(t('A rock: one thing that must get done this quarter')), esc(t('Add a rock')+'…'));
  if(named.length) h+='<div class="hmSub">'+esc(hm_('named'))+'</div>'+named.map(function(r){ return rockHtml_(r, { edit:rkCanWrite_(r.campus, r.dept, r.ministry||''), where:t(r.ministry||r.dept) }); }).join('');
  return h+'</div>'; }

/* ---------- tasks (from the boot's gpTaskInfo.todo) ---------- */
/* the open tasks that are mine, due within about a week or overdue: from GP Tasks itself once it is on the phone (so a task ticked or
   added there is here too), else from the boot's gpTaskInfo — the server's same rule (api.js gpTaskInfo_) */
function hmInboxId_(){ var G=S.gpt; if(G && G.lists){ var L=G.lists.filter(function(l){ return l.scope==='personal' && l.ownerId===S.me.id; }).sort(function(a,b){ return (a.order||0)-(b.order||0); })[0]; if(L) return L.id; } return (S.gpTaskInfo||{}).inboxId || ''; }
function hmTodo_(){
  var G=S.gpt, list;
  if(G && G.tasks && G.lists){ var inbox=hmInboxId_(), wk=fmtD(new Date(Date.now()+8*864e5));
    list=G.tasks.filter(function(x){ var as=x.assignees||[]; return !x.done && x.status!=='declined' && x.status!=='request' && x.due && x.due<=wk && (as.indexOf(S.me.id)>-1 || (x.listId===inbox && !as.length)); })
      .sort(function(a,b){ return (a.due+(a.time||'')).localeCompare(b.due+(b.time||'')); }).map(function(x){ return { id:x.id, title:x.title, due:x.due, time:x.time||'' }; }); }
  else list=(S.gpTaskInfo||{}).todo||[];
  return list.filter(function(x){ return !x.done && !(S.hmDone && S.hmDone[x.id]); }); }
/* my own health score, beside my name: the weekly check-in (this week's, else last week's); a tap opens Health */
function hmHealthChipHtml_(score){
  return '<button class="hmHealth" data-gohealth="'+(score===null ? 'open' : '1')+'" aria-label="'+esc(t('Health'))+'">💚 '+(score===null ? esc(hm_('checkIn')) : esc(Number(score).toFixed(1)))+'</button>'; }
function hmWeekEnd_(){ var d=new Date(); d.setDate(d.getDate()+((7-d.getDay())%7)); return fmtD(d); }   // to Sunday
function hmTaskRow_(x){ var today=todayStr(), late=x.due && x.due<today;
  return '<div class="hmTask'+(late?' late':'')+'" data-hmtask="'+esc(x.id)+'"><input type="checkbox" data-hmtick="'+esc(x.id)+'" aria-label="'+esc(t('Done'))+': '+esc(x.title)+'"><button class="hmTaskOpen" data-hmopen="'+esc(x.id)+'"><b>'+esc(x.title)+'</b>'+
    (x.due && x.due!==today ? '<small>'+esc(late ? hm_('late')+' · '+gptDateFmt_(x.due) : gptDateFmt_(x.due))+(x.time ? ' · '+esc(x.time) : '')+'</small>' : (x.time ? '<small>'+esc(x.time)+'</small>' : ''))+'</button></div>'; }
function hmWeekHtml_(){ var today=todayStr(), end=hmWeekEnd_(), list=hmTodo_().filter(function(x){ return x.due && x.due>today && x.due<=end; });
  var h=goalsCardHtml(goalsViewWeek(), true);
  if(list.length) h+='<div class="card hmCard" id="hmWeekTasks"><div class="hmSub" style="margin-top:0">'+esc(hm_('wTasks'))+'</div>'+list.map(hmTaskRow_).join('')+'</div>';
  return h; }
function hmTodayHtml_(){ var today=todayStr(), list=hmTodo_().filter(function(x){ return x.due && x.due<=today; });
  var h='<div class="card hmCard" id="hmToday"><div class="hmHead"><b>'+esc(hm_('dT'))+'</b><button class="linkbtn inline" id="hmAllTasks">'+esc(hm_('allTasks'))+'</button></div>';
  h+=list.length ? list.map(hmTaskRow_).join('') : '<p class="sub hmHint" id="hmNoneToday">'+esc(hm_('dNone'))+'</p>';
  if(hmInboxId_()) h+='<div class="hmAdd"><input id="hmAddIn" maxlength="200" placeholder="'+esc(hm_('dAdd'))+'" value="'+esc(S.hmAdd||'')+'"><button class="btn small" id="hmAddBtn" aria-label="'+esc(t('Add'))+'">＋</button></div>';
  h+='<div class="hmHabits">'+habitsDashRowHtml_()+'</div>';
  return h+'</div>'; }

/* ---------- your ministry ---------- */
function hmMinistryHtml_(){ var me=S.me; if(!me.ministry || (typeof gpHomeIs_==='function' && gpHomeIs_(me))) return '';
  var rk=rocksFor_(me.campus, me.dept, me.ministry, 'now');
  var em=(typeof MIN_EMOJI!=='undefined' && (MIN_EMOJI[me.dept+'|'+me.ministry] || MIN_EMOJI[me.ministry])) || '⛪';
  return '<div class="card hmCard hmMin" id="hmMinistry"><div class="hmHead"><b>'+esc(em)+' '+esc(t(me.ministry))+'</b><span class="hint">'+esc(hm_('minT'))+'</span></div>'+
    (rk.length ? '<p class="sub hmHint" id="hmMinRocks">'+esc(hm_('minRocks',{d:rkOnTrack_(rk), n:rk.length}))+'</p>' : '')+
    '<div class="hmBtns"><button class="btn small" id="hmMinToday">'+esc(hm_('minLog'))+'</button><button class="linkbtn inline" id="hmMinOpen">'+esc(hm_('minOpen'))+'</button></div></div>'; }

/* ---------- the whole of My Home ---------- */
function homeFocusHtml_(){
  var h=miniDashboardHtml();
  h+=gpQueueBannerHtml_()+phaseBanner(weekPhase(), thisWeek())+f30CardHtml_();
  h+=habitSheetHtml_();
  h+=hmQuarterHtml_()+hmWeekHtml_()+hmTodayHtml_()+hmMinistryHtml_();
  h+=cevCardHtml_('staff')+calHomeCardHtml_();
  h+='<div class="hmQuiet">'+ssHomeHtml_()+'</div>';
  return h; }

/* ---------- binding ---------- */
function bindHome_(){ if(!hmOn_() || S.view!=='week') return; var $=function(id){ return document.getElementById(id); };
  var ug=$('hmUseGame'); if(ug) ug.onclick=function(){ var gq=hmGameQuest_(), Q=rkQ_('now'); if(!gq) return;
    rkCall_('saveRock', { campus:S.me.campus, dept:ME_ROCK, ministry:'', title:gq.title, owner:S.me.id, year:Q.year, q:Q.q, status:'on', note:gq.note }, function(){ if(typeof gpConfetti==='function') gpConfetti(); }); };
  document.querySelectorAll('[data-hmtick]').forEach(function(c){ c.onchange=function(){ var id=c.getAttribute('data-hmtick'); if(!c.checked) return;
    S.hmDone=S.hmDone||{}; S.hmDone[id]=1; gpTap(); var row=c.closest('.hmTask'); if(row) row.classList.add('done');
    run('saveGpTask',[S.auth.user,S.auth.pin,{ id:id, done:true }],function(d){ if(d && d.ok){ if(d.lists && d.tasks && S.gpt) gptTake_(d); var I=S.gpTaskInfo; if(I && I.todo) I.todo=I.todo.filter(function(x){ return x.id!==id; }); if(I && I.open) I.open--; }
        else { delete S.hmDone[id]; showMsg(t('Could not save — check your connection and try again.')); } setTimeout(render, 350); },
      function(){ delete S.hmDone[id]; showMsg(t('Could not save — check your connection and try again.')); render(); }); }; });
  var ai=$('hmAddIn'), ab=$('hmAddBtn');
  var add=function(){ var title=String((ai && ai.value)||'').trim(), I=S.gpTaskInfo||{}; var inb=hmInboxId_(); if(!title || !inb || S.hmAdding) return; S.hmAdding=true;
    var rid='h'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
    run('saveGpTask',[S.auth.user,S.auth.pin,{ listId:inb, title:title, due:todayStr(), rid:rid }],function(d){ S.hmAdding=false;
        if(d && d.ok){ if(d.lists && d.tasks && S.gpt) gptTake_(d); var tk=(d.tasks||[]).filter(function(x){ return x.title===title && x.due===todayStr(); }).pop() || { id:rid, title:title, due:todayStr() };
          I.todo=(I.todo||[]).concat([tk]); S.hmAdd=''; showMsg(hm_('added')); }
        else showMsg(t('Could not save — check your connection and try again.')); render(); },
      function(){ S.hmAdding=false; showMsg(t('Could not save — check your connection and try again.')); render(); }); };
  if(ai){ ai.oninput=function(){ S.hmAdd=ai.value; }; ai.onkeydown=function(e){ if(e.key==='Enter'){ e.preventDefault(); add(); } }; }
  if(ab) ab.onclick=add;
  /* a task opens in GP Tasks, the whole of it (Dec 2026, Uriah: "make the tasks clickable … pull up the full tasks thing") */
  document.querySelectorAll('[data-hmopen]').forEach(function(b){ b.onclick=function(){ var id=b.getAttribute('data-hmopen'); gpTap();
    if(typeof gptOpenPage_==='function'){ gptOpenPage_('week'); S.gptOpen=id; render(); } window.scrollTo(0,0); }; });
  var hd=document.querySelector('#hmToday .hmHead b'); if(hd){ hd.style.cursor='pointer'; hd.onclick=function(){ var a=$('hmAllTasks'); if(a) a.click(); }; }
  var at=$('hmAllTasks'); if(at) at.onclick=function(){ gpTap(); if(typeof gptOpenPage_==='function') gptOpenPage_(); else { S.view='tasks'; render(); } window.scrollTo(0,0); };
  var mt=$('hmMinToday'); if(mt) mt.onclick=function(){ gpTap(); S.mmTab='mmtoday'; S.view='ministry'; render(); window.scrollTo(0,0); };
  var mo=$('hmMinOpen'); if(mo) mo.onclick=function(){ gpTap(); S.mmTab='ministry'; S.view='ministry'; render(); window.scrollTo(0,0); };
  if(!S.lg || !S.lg.d){ if(typeof lgLoad_==='function' && S.lg && S.lg.game===null && !S.lg.loading && !S.lg.err && !S.hmLgAsked){ S.hmLgAsked=true; lgLoad_(); } }   // the life game's quarter quest, for the suggestion
  hmTuesday_();
}
/* Tuesday: this week's check-in opens by itself, once a day, until it is in (Uriah: "pop up on Tuesday mornings … that's when we check them") */
function hmTuesday_(){
  if(typeof navigator!=='undefined' && navigator.webdriver && !lsGet('gp-tue-test')) return;   // tests ask for it by name
  if(!hmOn_() || S.demo || S.awaiting || S.bootStale || S.offlineSince || S.uview) return;
  if(new Date().getDay()!==CHECKIN_DOW || weeklyCheckin_(thisWeek())) return;
  var key=S.auth.user+'|'+todayStr(); if(lsGet('gp-tue-pop')===key) return;
  lsSet('gp-tue-pop', key);
  setTimeout(function(){ if(S.view!=='week') return; S.view='health'; S.healthWeek=thisWeek(); S.weekForm=thisWeek(); render(); window.scrollTo(0,0); showMsg(hm_('tue')); }, 600);
}
