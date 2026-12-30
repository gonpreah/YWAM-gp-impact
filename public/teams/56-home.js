/* My Home, re-laid around the three horizons (Dec 2026, Uriah: "see the breakdown between quarterly rocks, weekly tasks, and
   daily to-do list … all three on the page … not the little tasks button … have it reflect what your ministry is … set up your
   quarter one rocks … the right things have the right real estate").
   Top to bottom: the card (who you are, the quick apps, the chores, the base — no widgets, no habit row), 🎯 This quarter (my
   own rocks — everyone sets 1–5, and the life game's quest for the quarter becomes one with a tap — and the rocks with my name
   on them elsewhere), 🗓 This week (the three weekly goals, as ever, and the tasks due this week), ✅ Today (tasks due today or
   overdue to tick, one line to add — the habit ticks went back into the card, Dec 2026, Andrew), your ministry (its numbers this week, its rocks), the Cafe's events,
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
  baseT:{en:'🏛 {campus}’s rocks · Q{q}',km:'🏛 ថ្មធំរបស់ {campus} · Q{q}'},
  baseAll:{en:'Open the leadership rocks ›',km:'បើកថ្មធំរបស់ក្រុមដឹកនាំ ›'},
  fromGame:{en:'From your life game: {text}',km:'ពីហ្គេមជីវិតរបស់អ្នក៖ {text}'},
  useIt:{en:'Make it a rock',km:'ធ្វើវាជាថ្មធំ'},
  wT:{en:'🗓 This week',km:'🗓 សប្តាហ៍នេះ'},
  wTasks:{en:'Due this week',km:'ដល់ពេលកំណត់សប្តាហ៍នេះ'},
  dT:{en:'Today',km:'ថ្ងៃនេះ'},   /* the Tasks page's own tick-in-a-circle beside it, not the green ✅ (Dec 2026, Andrew) */
  dNone:{en:'Nothing due today.',km:'គ្មានអ្វីដល់ពេលកំណត់ថ្ងៃនេះទេ។'},
  dAdd:{en:'Add a task for today…',km:'បន្ថែមកិច្ចការសម្រាប់ថ្ងៃនេះ…'},
  late:{en:'overdue',km:'ហួសពេល'},
  allTasks:{en:'All tasks ›',km:'កិច្ចការទាំងអស់ ›'},
  minT:{en:'Your ministry',km:'កិច្ចការបម្រើរបស់អ្នក'},
  minLog:{en:'📊 Today’s numbers',km:'📊 លេខថ្ងៃនេះ'},
  minRocks:{en:'Our rocks: {d} of {n} on track',km:'ថ្មធំរបស់យើង៖ {d} ក្នុងចំណោម {n} ដើរតាមផែនការ'},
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
function hmGameQuest_(){ var G=(S.lg && S.lg.d) || (S.lifeQ ? { q:S.lifeQ } : null), Q=rkQ_('now'); if(!G || !G.q) return null;
  var y=typeof lgYear_==='function' ? lgYear_() : Q.year; if(Number(y)!==Number(Q.year)) return null;
  var x=G.q[String(Q.q)]; if(!x || !(x.game || x.why)) return null;
  var title=String(x.why || (typeof lgGameName_==='function' ? lgGameName_(x.game) : x.game) || '').trim().slice(0, 120); if(!title) return null;
  if(hmMyRocks_().some(function(r){ return r.title===title; })) return null;
  return { title:title, note:x.game && typeof lgGameName_==='function' ? '🎮 '+lgGameName_(x.game) : '' }; }
/* the base's rocks this quarter — the leadership team's own, on my campus — for everyone who leads: Campus Leadership and
   whoever leads a ministry (Dec 2026, Uriah: "push the base Q4 rocks into all of our leaders' home page"). The ones with my
   name on them are already listed above, so they are left out here. */
/* Dec 2026 (Uriah: "the quarter 4 rocks from our leadership are not loading in our leaders' current quarter 4 rocks"): someone whose
   job is YWAM GP itself (gpHome — no campus department), anyone on YWAM GP's leadership team, and admins are leaders too; they
   were left out, as "leader" meant only a Campus Leadership department or a ministry led. */
function hmIsLeader_(){ var me=S.me||{}; return me.dept===BL_DEPT || (Array.isArray(me.leads) && me.leads.length>0) || !!me.gpHome || !!me.isAdmin || !!me.gpRole || (Array.isArray(me.gpRoles) && me.gpRoles.length>0); }
function hmBaseRocks_(){ if(!hmIsLeader_()) return []; var Q=rkQ_('now');
  var me=S.me, gp=typeof GP_ROCK!=='undefined' ? GP_ROCK : null;
  return rocksAll_().filter(function(r){
    if(r.year!==Q.year || Number(r.q)!==Q.q || r.owner===me.id || r.ministry) return false;
    if(r.campus===me.campus && r.dept===BL_DEPT) return true;                                    // the campus leadership team's own
    if(r.campus===me.campus && me.dept===BL_DEPT && me.ministry && r.dept===me.ministry) return true;   // a director: their department's own
    return !!(gp && me.gpHome && r.campus===gp.campus && r.dept===gp.dept);                      // YWAM GP's own, for its team
  }); }
function hmBaseHtml_(){ var list=hmBaseRocks_(); if(!list.length) return ''; var Q=rkQ_('now'), cl=S.me.dept===BL_DEPT;
  return '<div id="hmBase"><div class="hmSub">'+esc(hm_('baseT',{campus:campusShort(S.me.campus), q:Q.q}))+' <span class="hint">'+esc(gpT('{d} of {n} on track',{d:rkOnTrack_(list), n:list.length}))+'</span></div>'+
    list.map(function(r){ return rockHtml_(r, { edit:cl && rkCanWrite_(r.campus, r.dept, ''), who:true }); }).join('')+
    (cl ? '<button class="linkbtn inline" id="hmBaseOpen" style="margin-top:8px">'+esc(hm_('baseAll'))+'</button>' : '')+'</div>'; }
function hmQuarterHtml_(){ var Q=rkQ_('now'), mine=hmMyRocks_(), named=hmNamedRocks_();
  var h='<div class="card hmCard" id="hmQuarter"><div class="hmHead"><b>'+esc(hm_('qT',{q:Q.q}))+'</b>'+(mine.length ? '<span class="hint">'+esc(gpT('{d} of {n} on track',{d:rkOnTrack_(mine), n:mine.length}))+'</span>' : '')+'</div>';
  var gq=hmGameQuest_(); if(gq && mine.length<ME_ROCK_MAX) h+='<div class="hmSuggest" id="hmGameRock"><span>'+esc(hm_('fromGame',{text:gq.title}))+'</span><button class="btn small" id="hmUseGame">'+esc(hm_('useIt'))+'</button></div>';
  h+=rkGroupHtml_({ campus:S.me.campus, dept:ME_ROCK, ministry:'', rocks:mine, title:esc(hm_('mine')), edit:true, cap:ME_ROCK_MAX, who:false, empty:hm_('qEmpty',{q:Q.q}) }).replace('class="card rkGroup"', 'class="rkGroup hmRocks"').replace(esc(t('A rock: one thing that must get done this quarter')), esc(t('Add a rock')+'…'));
  if(named.length) h+='<div class="hmSub">'+esc(hm_('named'))+'</div>'+named.map(function(r){ return rockHtml_(r, { edit:rkCanWrite_(r.campus, r.dept, r.ministry||''), where:t(r.ministry||r.dept) }); }).join('');
  h+=hmBaseHtml_();
  if(typeof msRockStarsHtml_==='function') h+=msRockStarsHtml_(mine.concat(named));   // a leader's stars: these go to the leadership team's rocks (60-homew.js)
  return h+'</div>'+(typeof pjHomeHtml_==='function' ? pjHomeHtml_() : ''); }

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
  return '<button class="hmHealth" id="goMyHealth" data-gohealth="'+(score===null ? 'open' : '1')+'" aria-label="'+esc(t('My Health'))+'">'+
    dashRing_(score===null ? 0 : score*10, score===null ? '—' : Number(score).toFixed(1), t('My Health'))+'<span class="hmHealthLabel">'+esc(t('Health'))+'</span></button>'; }
function hmWeekEnd_(){ var d=new Date(); d.setDate(d.getDate()+((7-d.getDay())%7)); return fmtD(d); }   // to Sunday
function hmTaskRow_(x){ var today=todayStr(), late=x.due && x.due<today;
  return '<label class="hmTask'+(late?' late':'')+'" data-hmtask="'+esc(x.id)+'"><input type="checkbox" data-hmtick="'+esc(x.id)+'"><span><b>'+esc(x.title)+'</b>'+
    (x.due && x.due!==today ? '<small>'+esc(late ? hm_('late')+' · '+gptDayLabel_(x.due) : gptDayLabel_(x.due))+(x.time ? ' · '+esc(x.time) : '')+'</small>' : (x.time ? '<small>'+esc(x.time)+'</small>' : ''))+'</span></label>'; }
function hmWeekHtml_(){ var today=todayStr(), end=hmWeekEnd_(), list=hmTodo_().filter(function(x){ return x.due && x.due>today && x.due<=end; });
  var h=goalsCardHtml(goalsViewWeek(), true);
  if(list.length) h+='<div class="card hmCard" id="hmWeekTasks"><div class="hmSub" style="margin-top:0">'+esc(hm_('wTasks'))+'</div>'+list.map(hmTaskRow_).join('')+'</div>';
  return h; }
function hmTodayHtml_(){ var today=todayStr(), list=hmTodo_().filter(function(x){ return x.due && x.due<=today; });
  var h='<div class="card hmCard" id="hmToday"><div class="hmHead"><b>'+(typeof gptIc_==='function' ? gptIc_('tasks','hmTaskIc')+' ' : '')+esc(hm_('dT'))+'</b><button class="linkbtn inline" id="hmAllTasks">'+esc(hm_('allTasks'))+'</button></div>';
  h+=list.length ? list.map(hmTaskRow_).join('') : '<p class="sub hmHint" id="hmNoneToday">'+esc(hm_('dNone'))+'</p>';
  if(hmInboxId_()) h+='<div class="hmAdd"><input id="hmAddIn" maxlength="200" placeholder="'+esc(hm_('dAdd'))+'" value="'+esc(S.hmAdd||'')+'"><button class="btn small" id="hmAddBtn" aria-label="'+esc(t('Add'))+'">＋</button></div>';
  return h+'</div>'; }

/* ---------- your ministry ---------- */
function hmMinistryHtml_(){ var me=S.me; if(!me.ministry || (typeof gpHomeIs_==='function' && gpHomeIs_(me))) return '';
  var rk=rocksFor_(me.campus, me.dept, me.ministry, 'now');
  var em=(typeof MIN_EMOJI!=='undefined' && (MIN_EMOJI[me.dept+'|'+me.ministry] || MIN_EMOJI[me.ministry])) || '⛪';
  return '<div class="card hmCard hmMin" id="hmMinistry"><div class="hmHead"><b>'+esc(em)+' '+esc(t(me.ministry))+'</b><span class="hint">'+esc(hm_('minT'))+'</span></div>'+
    (rk.length ? '<p class="sub hmHint" id="hmMinRocks">'+esc(hm_('minRocks',{d:rkOnTrack_(rk), n:rk.length}))+'</p>' : '')+
    '<div class="hmBtns"><button class="btn small" id="hmMinToday">'+esc(hm_('minLog'))+'</button><button class="linkbtn inline" id="hmMinOpen">'+esc(hm_('minOpen'))+'</button></div></div>'; }

/* ---------- 1-on-1s last month: a mentor's two scores (Dec 2026, Uriah) ----------
   "Show on my scoreboard 2 scores": the share of my 1-on-1s I held last month (two with each person I mentor), and the share
   the people I mentor held with THEIR people — the second only when one of them mentors someone. For everyone who has
   mentees; from the boot's `ooScore` (api.js ooScoreGlance_), nothing fetched. A tap opens Mentorship. */
var OOS_TX={
  title:{en:'🤝 1-on-1s · {month}',km:'🤝 ការជួប ១-ទល់-១ · {month}'},
  rule:{en:'{n} with each person, every month',km:'{n} ដងជាមួយម្នាក់ៗ រៀងរាល់ខែ'},
  mine:{en:'My 1-on-1s',km:'ការជួប ១-ទល់-១ របស់ខ្ញុំ'},
  theirs:{en:'My mentees’ 1-on-1s',km:'ការជួប ១-ទល់-១ របស់អ្នកដែលខ្ញុំណែនាំ'},
  of:{en:'{a} of {b} held',km:'បានជួប {a} នៃ {b}'},
  open:{en:'Open Mentorship ›',km:'បើកការណែនាំ ›'}
};
function oos_(k, p){ var v=lx_(OOS_TX[k]); if(p) Object.keys(p).forEach(function(x){ v=v.split('{'+x+'}').join(p[x]); }); return v; }
function ooScoreOn_(){ var o=S.ooScore; return !!(o && o.mine && o.mine.of>0 && S.me && !S.guest && !S.student && !S.teamApp && !S.board); }
function ooScoreTone_(p){ return p>=80 ? 'hi' : p>=50 ? 'mid' : 'lo'; }
function ooScoreHtml_(){
  if(!ooScoreOn_()) return '';
  var o=S.ooScore, d=new Date(o.month+'-15T00:00:00'), mon='';
  try { mon=d.toLocaleDateString(LANG==='km' ? 'km-KH' : 'en-GB', { month:'long' }); } catch(e){ mon=o.month; }
  /* the same number is a row of my scorecard: its star is here too */
  var star=function(k){ var row=typeof msOn_==='function' && msOn_() ? S.myScore.rows.filter(function(r){ return r.key===k; })[0] : null; if(!row) return ''; return '<button class="msStar ooStar'+(row.star?' on':'')+'" data-msstar="'+k+'" aria-pressed="'+(!!row.star)+'" aria-label="'+esc(ms_(msTeam_() ? (row.star?'starOn':'starOff') : (row.star?'pinOn':'pinOff')))+'">'+(row.star?'★':'☆')+'</button>'; };
  var tile=function(id, lbl, x){ return '<div class="ooSc tone-'+ooScoreTone_(x.pct)+'" id="'+id+'" data-pct="'+x.pct+'"><b>'+x.pct+'%</b><span>'+esc(lbl)+'</span><small>'+esc(oos_('of',{a:x.held, b:x.of}))+'</small>'+star(id==='ooScMine' ? 'oop:mine' : 'oop:theirs')+'</div>'; };
  var h='<div class="card hmCard ooScore" id="ooScore" role="button" tabindex="0" data-gomentorship="1" onkeydown="if(event.key===\'Enter\' && event.target===this) this.click();"><div class="hmHead"><b>'+esc(oos_('title',{month:mon}))+'</b><span class="hint">'+esc(oos_('rule',{n:o.per||2}))+'</span></div>'+
    '<div class="ooScRow'+(o.mentees ? '' : ' one')+'">'+tile('ooScMine', oos_('mine'), o.mine)+(o.mentees ? tile('ooScTheirs', oos_('theirs'), o.mentees) : '')+'</div>';
  if(o.mentees && o.mentees.people && o.mentees.people.length) h+='<div class="ooScPeople" id="ooScPeople">'+o.mentees.people.slice(0, 8).map(function(p){ return '<span class="tone-'+ooScoreTone_(p.pct)+'">'+esc(p.name)+' '+p.pct+'%</span>'; }).join('')+'</div>';
  return h+'</div>'; }

/* ---------- the whole of My Home ---------- */
function homeFocusHtml_(){
  if(typeof hwOn_==='function' && hwOn_()) return homeWidgetsHtml_();   // My Home with four widgets, in beta (60-homew.js)
  var h=recapHomeHtml_()+ssHomeHtml_();   // 🎅 Secret Santa on top of the app while it runs (Dec 2026, Andrew); the verse is under your photo (miniDashboardHtml)
  h+=miniDashboardHtml();
  h+=visionHomeHtml_();   // the vision in one line, for everyone (58-vision.js; 30 Dec 2026, Uriah)
  h+=gpQueueBannerHtml_()+phaseBanner(weekPhase(), thisWeek())+f30CardHtml_()+pgapHtml_();
  h+=habitSheetHtml_();
  h+=dlPrepHtml_()+(typeof msPrepHtml_==='function' ? msPrepHtml_() : '')+hmQuarterHtml_()+(typeof msHomeFoldHtml_==='function' ? msHomeFoldHtml_() : '')+ooScoreHtml_()+hmWeekHtml_()+hmTodayHtml_()+hmMinistryHtml_();
  h+=cevCardHtml_('staff')+calHomeCardHtml_();
  return h; }

/* ---------- binding ---------- */
function bindHome_(){ if(!hmOn_() || S.view!=='week') return; var $=function(id){ return document.getElementById(id); };
  if(typeof bindMyScore_==='function') bindMyScore_();   // a leader's stars and goals (60-homew.js)
  var hbo=$('hmBaseOpen'); if(hbo) hbo.onclick=function(){ gpTap(); S.mmTab='okr'; S.view='ministry'; render(); window.scrollTo(0,0); };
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
  /* a task is ticked or added right here; the heading opens GP Tasks (Dec 2026, Uriah) */
  var hd=document.querySelector('#hmToday .hmHead b'); if(hd){ hd.style.cursor='pointer'; hd.onclick=function(){ var a=$('hmAllTasks'); if(a) a.click(); }; }
  var at=$('hmAllTasks'); if(at) at.onclick=function(){ gpTap(); if(typeof gptOpenPage_==='function') gptOpenPage_(); else { S.view='tasks'; render(); } window.scrollTo(0,0); };
  var mt=$('hmMinToday'); if(mt) mt.onclick=function(){ gpTap(); S.mmTab='mmtoday'; S.view='ministry'; render(); window.scrollTo(0,0); };
  var mo=$('hmMinOpen'); if(mo) mo.onclick=function(){ gpTap(); S.mmTab='ministry'; S.view='ministry'; render(); window.scrollTo(0,0); };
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

/* ---------- Your health bar (beta part `hpbar`, Dec 2026, Andrew: "like in a game, like a health bar … the higher you are, the healthier")
   The weekly check-in's score (homeHealth_: this week's, else last week's until it is in) drawn as a game's health: a thin bar under
   your photo (`.hpAvBar`, like the bar over a character's head) and a row in the dashboard card after the habits (`#hpRow`): "HP", ten
   blocks filled to the score, the score, the week and ▲/▼ on the week before. Green from 7, amber from 4.5, red below. With no check-in
   the blocks are empty and it asks you to check in; on a Tuesday, until this week's is in, it says so and glows; a hard week (below
   4.5) adds a kind line to your mentor. A tap opens Health. Only on your own My Home; the small ring by your name steps aside. */
var HP_TX = {
  hp:{en:'HP',km:'HP'}, health:{en:'Health',km:'សុខភាព'}, week:{en:'Health · week {n}',km:'សុខភាព · សប្ដាហ៍ទី {n}'},
  last:{en:'Health · last week',km:'សុខភាព · សប្ដាហ៍មុន'}, since:{en:'{a} since last week',km:'{a} ធៀបនឹងសប្ដាហ៍មុន'},
  fill:{en:'Check in to fill your bar',km:'ឆែកចូល ដើម្បីបំពេញរបាររបស់អ្នក'}, tue:{en:'It’s Tuesday — check in to fill your bar',km:'ថ្ងៃអង្គារហើយ — ឆែកចូល ដើម្បីបំពេញរបាររបស់អ្នក'},
  hard:{en:'A hard week. Your mentor is there for you ›',km:'សប្ដាហ៍ពិបាក។ អ្នកណែនាំរបស់អ្នកនៅទីនេះសម្រាប់អ្នក ›'},
  aria:{en:'Your health: {v} out of 10',km:'សុខភាពរបស់អ្នក៖ {v} ក្នុងចំណោម ១០'},
  your:{en:'Your health',km:'សុខភាពរបស់អ្នក'}, close:{en:'Close',km:'បិទ'},
  avgOf:{en:'the average of your answers',km:'មធ្យមនៃចម្លើយរបស់អ្នក'},
  year:{en:'This year: {a} on average, over {n} check-ins',km:'ឆ្នាំនេះ៖ មធ្យម {a} ពីការឆែកចូល {n} ដង'},
  how:{en:'Each answer counts out of 10; your score is their average. Only you and your mentor see your answers.',km:'ចម្លើយនីមួយៗគិតពី ១០ ពិន្ទុរបស់អ្នកគឺជាមធ្យមរបស់វា។ មានតែអ្នក និងអ្នកណែនាំរបស់អ្នកទេដែលឃើញចម្លើយរបស់អ្នក។'},
  open:{en:'Open My Health',km:'បើកសុខភាពរបស់ខ្ញុំ'}, checkin:{en:'Check in for this week',km:'ឆែកចូលសម្រាប់សប្ដាហ៍នេះ'}
};
function hp_(k, o){ var e=HP_TX[k]||{en:k,km:k}, s=(typeof LANG!=='undefined' && LANG==='km' && e.km) ? e.km : e.en;
  if(o) Object.keys(o).forEach(function(x){ s=s.split('{'+x+'}').join(o[x]); }); return s; }
function hpOn_(){ return typeof featureOn_==='function' && featureOn_('hpbar') && !S.guest && !S.student && !S.board && !S.demo && !!S.me && !!S.auth; }
function hpTone_(v){ return v===null ? 'none' : v>=7 ? 'hi' : v>=4.5 ? 'mid' : 'lo'; }
/* under the photo: ❤️, the bar with the score beside it, and the word Health under it (Dec 2026, Andrew: "show the heart next to it and
   the text health" / "show the average? and when you click on it, you can see the breakdown"). The score IS the average of the week's
   answers; a tap opens the breakdown (hpBreakOpen_). */
function hpAvatarBar_(){ var v=homeHealth_().score;
  return '<button class="hpAvBtn" data-hpbreak="1" aria-label="'+esc(v===null ? hp_('fill') : hp_('aria',{v:v.toFixed(1)}))+'">'+
    '<span class="hpAvLine" aria-hidden="true"><span class="hpAvHeart">❤️</span><span class="hpAvBar"><i class="'+hpTone_(v)+'" style="width:'+(v===null ? 0 : Math.round(v*10))+'%"></i></span>'+
    '<b class="hpAvNum">'+(v===null ? '—' : v.toFixed(1))+'</b></span>'+
    '<span class="hpAvLbl" aria-hidden="true">'+esc(hp_('health'))+'</span></button>'; }
/* What each answer gave the score (compositeOf in taxonomy.js, the same rule): each part is out of 10, the score their average. */
var HP_PARTS = [
  { id:'lonely', label:'Loneliness', scale:true, inv:true }, { id:'clarity', label:'Clarity', scale:true }, { id:'growth', label:'Personal growth', scale:true, opt:true },
  { id:'quietTime', label:'Regular quiet time' }, { id:'exercise', label:'Exercised 3+ days' }, { id:'oneOnOne', label:'Had a one-on-one' },
  { id:'sharedFaith', label:'Shared their faith', opt:true }, { id:'sabbath', label:'Took a sabbath', opt:true },
  { id:'porn', label:'Looked at porn', inv:true }, { id:'debt', label:'Have staff debt', inv:true },
  { id:'familyCall', label:'Called family', opt:true }, { id:'lonelyMonth', label:'Often felt lonely', inv:true, opt:true },
  { id:'ministryUpdate', label:'Sent a ministry update', opt:true }, { id:'twoOneOnOnes', label:'Had 2+ one-on-ones', opt:true }
];
function hpParts_(r){
  var out=[]; if(!r) return out;
  HP_PARTS.forEach(function(q){
    var v=r[q.id]; if(q.opt && (v===null || v===undefined)) return;
    var pts, ans;
    if(q.scale){ var n=Number(v)||0; pts=q.inv ? 10-n : n; ans=n+'/10'; }
    else { pts=(q.inv ? !v : !!v) ? 10 : 0; ans=v ? t('Yes') : t('No'); }
    out.push({ id:q.id, label:q.label, ans:ans, pts:pts });
  });
  return out;
}
/* this year's weekly check-ins: their average and how many */
function hpYear_(){
  var cur=thisWeek(), sum=0, n=0;
  for(var w=1; w<=cur; w++){ var r=weeklyCheckin_(w); if(r){ sum+=compositeOf(r); n++; } }
  return { n:n, avg: n ? sum/n : null };
}
function hpBreakHtml_(){
  var H=homeHealth_(), v=H.score, Y=hpYear_(), prev=H.row ? weeklyCheckin_(H.wk-1) : null, pp={};
  hpParts_(prev).forEach(function(x){ pp[x.id]=x.pts; });
  var h='<div class="hpSheetScrim" id="hpSheetScrim"></div><div class="hpSheet" id="hpSheet" role="dialog" aria-modal="true" aria-labelledby="hpSheetT">'+
    '<button class="hpSheetX" id="hpSheetX" aria-label="'+esc(hp_('close'))+'">✕</button>'+
    '<h3 id="hpSheetT">❤️ '+esc(hp_('your'))+'</h3>';
  if(v===null){
    h+='<p class="sub">'+esc(hp_('fill'))+'</p>';
  } else {
    h+='<div class="hpSheetTop tone-'+hpTone_(v)+'"><b id="hpSheetScore">'+v.toFixed(1)+'</b><span>'+esc(H.wk===H.cur ? hp_('week',{n:H.wk}) : hp_('last'))+'<br><small>'+esc(hp_('avgOf'))+'</small></span></div>'+
      (Y.avg!==null ? '<p class="hpSheetYear" id="hpSheetYear">'+esc(hp_('year',{a:Y.avg.toFixed(1), n:Y.n}))+'</p>' : '')+
      '<div class="hpSheetList" id="hpSheetList">'+hpParts_(H.row).map(function(x){
        var d=(pp[x.id]!==undefined) ? x.pts-pp[x.id] : 0;
        return '<div class="hpPart tone-'+hpTone_(x.pts)+'" data-hppart="'+esc(x.id)+'"><span class="hpPartName">'+esc(t(x.label))+'</span>'+
          '<span class="hpPartAns">'+esc(x.ans)+(d ? ' <b class="'+(d<0 ? 'dn' : 'up')+'">'+(d<0 ? '▼' : '▲')+'</b>' : '')+'</span>'+
          '<span class="hpPartBar" aria-hidden="true"><i style="width:'+(x.pts*10)+'%"></i></span><span class="hpPartPts">'+x.pts+'</span></div>'; }).join('')+'</div>'+
      '<p class="hint">'+esc(hp_('how'))+'</p>';
  }
  h+='<button class="btn" id="hpSheetGo" data-gohealth="'+(weeklyCheckin_(H.cur) ? '1' : 'open')+'">'+esc(weeklyCheckin_(H.cur) ? hp_('open') : hp_('checkin'))+'</button></div>';
  return h;
}
function hpBreakOpen_(){
  var root=document.getElementById('hpRoot'); if(!root){ root=document.createElement('div'); root.id='hpRoot'; document.body.appendChild(root); }
  root.innerHTML=hpBreakHtml_();
  var close=function(){ root.innerHTML=''; document.removeEventListener('keydown', esc_); };
  var esc_=function(e){ if(e.key==='Escape') close(); };
  document.addEventListener('keydown', esc_);
  ['hpSheetX','hpSheetScrim'].forEach(function(id){ var b=document.getElementById(id); if(b) b.onclick=close; });
  var go=document.getElementById('hpSheetGo'); if(go) go.onclick=function(){ var g=go.getAttribute('data-gohealth'); close();
    var t0=document.querySelector('#main [data-gohealth]'); if(t0){ t0.setAttribute('data-gohealth', g); t0.click(); } else { S.view='health'; render(); } };
}
if(typeof document!=='undefined' && !window._hpBreakBound){ window._hpBreakBound=true;
  document.addEventListener('click', function(e){ var b=e.target && e.target.closest && e.target.closest('[data-hpbreak]'); if(!b) return;
    e.preventDefault(); e.stopPropagation(); if(typeof gpTap==='function') gpTap(); hpBreakOpen_(); }, true); }
function hpRowHtml_(){
  var H=homeHealth_(), v=H.score, tone=hpTone_(v), inThisWeek=!!weeklyCheckin_(H.cur), filled=v===null ? 0 : Math.round(v), blocks='';
  for(var k=0; k<10; k++) blocks+='<i'+(k<filled ? ' class="on"' : '')+'></i>';
  var d=(v!==null && H.prevScore!==null) ? Math.round((v-H.prevScore)*10)/10 : null;
  var tueDue=checkinIsToday_() && !inThisWeek;
  var left = v===null ? hp_('fill') : (H.wk===H.cur ? hp_('week',{n:H.wk}) : hp_('last'));
  var right = (v!==null && d!==null && d!==0) ? '<b class="'+(d<0 ? 'dn' : 'up')+'">'+esc(hp_('since',{a:(d<0 ? '▼ ' : '▲ ')+Math.abs(d).toFixed(1)}))+'</b>' : '';
  return '<div class="hpRow tone-'+tone+(tueDue ? ' due' : '')+'" id="hpRow">'+
    '<button class="hpMain" data-gohealth="'+(inThisWeek ? '1' : 'open')+'" aria-label="'+esc(v===null ? hp_('fill') : hp_('aria',{v:v.toFixed(1)}))+'">'+
      '<span class="hpTop"><span class="hpLbl">'+esc(hp_('hp'))+'</span><span class="hpSeg" aria-hidden="true">'+blocks+'</span><span class="hpNum">'+(v===null ? '—' : v.toFixed(1))+'</span></span>'+
      '<span class="hpSub"><span>'+esc(left)+'</span>'+right+'</span>'+
      (tueDue && v!==null ? '<span class="hpTue">'+esc(hp_('tue'))+'</span>' : '')+
    '</button>'+
    (v!==null && v<4.5 ? '<button class="hpHard" data-gomentorship="1">💛 '+esc(hp_('hard'))+'</button>' : '')+
  '</div>'; }
