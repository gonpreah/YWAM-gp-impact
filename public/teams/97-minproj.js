/* ==================== Projects on every ministry's page (30 Dec 2026, Andrew) ====================
   "Do you think it's confusing that each ministry has a task list even when we have our projects and tasks thing already built out? … it is kind
   of buried where it is" — then "let's go for that, and apply that with all of the ministries". A ministry's page had its own old task list and its
   rocks folded under Our plan, for its leaders alone; 40 of the 46 lists never had a task. Now each ministry has ONE part, **Projects**: GP Tasks' own
   rocks, projects and other tasks (94-gptodo.js), this ministry's alone — the same rows, sheets and saves, so a change here is a change there.
   - In Our plan, first, with the Scorecard under it ("maybe just having it in our plan for now"; key `mproj`, #mpPage; a tab of its own only where
     there is no Our plan: GPDTS and the other schools, Worship Hub, the Finances office, a line on the Admin office): rocks first, then projects, then the tasks in neither; List or Board; ＋ New project; one opens in its place.
   - Nothing of it on the Dashboard: that has the big numbers the ministry tracks (#mkStrip, below).
   - The whole team sees it (until now only those who lead did — Uriah, Nov 2026). A team's rock is made by those who lead it (gdMayRock_).
   - Planning next quarter's rocks and what came before is the old Rocks page, one quiet line for leaders at the foot (`data-mp="old"`).
   While GP Tasks is Inbox · Projects · Issues (mpOn_); otherwise Our plan's Rocks and Tasks are as they were. Not the SR Ministries (three tabs and
   nothing else, Andrew, Dec 2026) nor Campus Leadership (its own board, 96-leadkan.js). Nothing new is stored. Words {en, km}; the Khmer is a draft. */
var MP_TX={
  tab:{en:'Projects',km:'គម្រោង'}, sub:{en:'What {m} is working on. It’s the same as in GP Tasks: change it here and it changes there.',km:'អ្វីដែល {m} កំពុងធ្វើ។ ដូចគ្នានឹង GP Tasks៖ កែនៅទីនេះ វាក៏ប្ដូរនៅទីនោះដែរ។'},
  say:{en:'📁 Projects: what we’re getting done, big and small.',km:'📁 គម្រោង៖ អ្វីដែលយើងកំពុងធ្វើឲ្យរួច ទាំងធំទាំងតូច។'}, sum:{en:'{n} going',km:'{n} កំពុងធ្វើ'},
  office:{en:'Admin office',km:'ការិយាល័យរដ្ឋបាល'}, add:{en:'New project',km:'គម្រោងថ្មី'}, addT:{en:'Add a task',km:'បន្ថែមកិច្ចការ'}, none:{en:'No projects yet. Start with one thing {m} wants to get done.',km:'មិនទាន់មានគម្រោង។ ចាប់ផ្ដើមជាមួយរឿងមួយដែល {m} ចង់ធ្វើឲ្យរួច។'},
  other:{en:'Other tasks',km:'កិច្ចការផ្សេងទៀត'}, old:{en:'Next quarter’s rocks, and earlier ones',km:'ថ្មធំត្រីមាសក្រោយ និងមុនៗ'}, back:{en:'Projects',km:'គម្រោង'},
  track:{en:'What we track',km:'អ្វីដែលយើងតាមដាន'}, soFar:{en:'{y} so far',km:'{y} មកដល់ពេលនេះ'}, wk:{en:'this week',km:'សប្ដាហ៍នេះ'}, board:{en:'Board',km:'ក្ដារ'}, list:{en:'List',km:'បញ្ជី'}, load:{en:'Loading…',km:'កំពុងផ្ទុក…'}, fail:{en:'Couldn’t load the projects.',km:'មិនអាចផ្ទុកគម្រោងបានទេ។'}, again:{en:'Try again',km:'ព្យាយាមម្តងទៀត'}
};
function mp_(k, v){ var x=MP_TX[k]||{en:k}, s=(LANG==='km' && x.km) ? x.km : x.en; Object.keys(v||{}).forEach(function(i){ s=s.split('{'+i+'}').join(v[i]); }); return s; }
function mpOn_(){ return typeof gdOn_==='function' && gdOn_() && typeof pjOn_==='function' && pjOn_(); }
function mpT_(){ return S.mp || (S.mp={ key:'', at:'', old:false, look:lsGet('gp-mp-look')==='board' ? 'board' : 'list' }); }
function mpKey_(sel){ return S.me.campus+'|'+sel.dept+'|'+sel.min; }
/* who: the ministry's own people (main or other), those who lead it, its department's director, Campus Leadership and admins — as its list in GP Tasks */
function mpSees_(sel){ return sel.dept!==BL_DEPT && (pjLeads_() || pjOwn_().indexOf(sel.dept+'|'+sel.min)>-1); }
function mpHere_(){ return S.view==='ministry' && !!document.getElementById('mpHost'); }
/* a team's rocks are for those who lead it; anyone may have rocks of their own */
function gdMayRock_(key){ if(key==='me' || pjLeads_()) return true; var p=String(key||'').split('|'); if(p[0]===GP_ROCK.campus) return !!S.me.gpHome; return !!p[2] && (S.me.leads||[]).indexOf(p[1]+'|'+p[2])>-1; }
/* GP Tasks' own list of what there is, asked about this ministry alone */
function mpWith_(key, fn){ var T=gdT_(), was={ kt:T.kt, show:T.show, pf:T.pf }; T.kt='team'; T.show=key; T.pf=''; try { return fn(); } finally { T.kt=was.kt; T.show=was.show; T.pf=was.pf; } }
function mpList_(sel){ return ((S.gpt||{}).lists||[]).filter(function(L){ return L.scope==='ministry' && L.campus===S.me.campus && L.dept===sel.dept && L.ministry===sel.min && !L.onlyAssigned; })[0] || null; }
function mpNeed_(){ if(S.bootStale) return; pjNeed_(); if(!S.gpt && !S.gptLoading && !S.gptErr) setTimeout(function(){ if(!S.gpt && !S.gptLoading) gptLoad_(); }, 0); }
function mpHost_(){ return '<span id="mpHost" hidden></span>'+(S.gpt && pjT_().d ? gdSheetHtml_() : ''); }   // GP Tasks' sheets (a task, New, Edit), once on the page

/* one is open on this ministry's page */
function mpOpen_(sel){ var M=mpT_(); return M.key===mpKey_(sel) && !!(M.at || M.old); }
function mpSum_(sel){ if(!S.gpt || !pjT_().d) return ''; var n=mpWith_(mpKey_(sel), function(){ return gdItems_().length; }); return n ? mp_('sum',{ n:n }) : ''; }

/* ---------- the page ---------- */
function mpHtml_(sel){
  var M=mpT_(), T=gdT_(), key=mpKey_(sel), name=t(sel.min), h; if(M.key!==key){ M.key=key; M.at=''; M.old=false; }
  if(M.old && mmLeads_(sel)) return '<div id="mpPage" data-mpold="1"><button class="linkbtn gdBack" data-mp="back">‹ '+esc(mp_('back'))+'</button>'+rocksTabHtml_(sel)+'</div>';
  mpNeed_();
  if(!S.gpt || !pjT_().d){ var bad=S.gptErr || pjT_().err; return '<div id="mpPage"><p class="sub">'+esc(mp_(bad ? 'fail' : 'load'))+'</p>'+(bad ? '<button class="btn ghost" data-mp="again">'+esc(mp_('again'))+'</button>' : '')+'</div>'; }
  gdKm_(); T.v='projects'; T.at=M.at;
  if(M.at){ var p=ppickSplit_(M.at); if(p[0]==='rock' ? rkFind_(p[1]) : p[0]==='project' ? gdProj_(p[1]) : gptListById_(p[1])) return '<div id="mpPage">'+gdOneHtml_(M.at)+'</div>'+mpHost_(); M.at=T.at=''; }
  h=mpWith_(key, function(){
    var I=gdItems_(), L=mpList_(sel), loose=gdLoose_(), lk='list|'+(L ? L.id : ''), fin=gdItems_(true), x='';
    if(L && T.exp[lk]===undefined) T.exp[lk]=!(GD_ONE_OPEN && Object.keys(T.exp).some(function(k){ return T.exp[k]; }));   // on its own page the rest is open to start with, unless something else is (one at a time)
    if(!I.length) x+='<div class="gdCard" id="mpNone"><p class="gdNone">'+esc(mp_('none',{ m:name }))+'</p></div>';
    else x+=M.look==='board' ? '<div class="gdCols" id="gdCols" data-noptr>'+I.map(gdColHtml_).join('')+'</div>' : gdListHtml_(I);
    x+=gdLooseHtml_(loose); if(L && !loose.length) x+='<div class="gdGh">'+esc(mp_('other'))+'</div>'+gdAddRow_(lk, mp_('addT'));
    if(fin.length){ var on=T.dn==='fin'; x+='<button class="gdSec gdFold" data-gda="fold" data-gdv="fin" aria-expanded="'+on+'"><span>'+(on ? '▾ ' : '▸ ')+esc(gd_('doneP',{ n:fin.length }))+'</span></button>'+(on ? fin.map(gdAcHtml_).join('') : ''); }
    return x; });
  return '<div id="mpPage"><p class="hint" style="margin:0 0 10px">'+esc(mp_('sub',{ m:name }))+'</p><div class="mpBar"><button class="gdPill pri" id="mpNew" data-gda="newp" data-gdkey="'+esc(key)+'">＋ '+esc(mp_('add'))+'</button><span class="gdSeg gdLook" role="group">'+['list','board'].map(function(v){ return '<button class="'+(M.look===v?'on':'')+'" data-mp="look|'+v+'" aria-pressed="'+(M.look===v)+'">'+esc(mp_(v))+'</button>'; }).join('')+'</span></div>'+h+
    (mmLeads_(sel) ? '<button class="linkbtn mpOld" data-mp="old">🪨 '+esc(mp_('old'))+' ›</button>' : '')+'</div>'+mpHost_();
}

/* ---------- What we track, on top of a ministry's Dashboard ----------
   Andrew, 30 Dec 2026, on a first try that put the week's tasks there: "I don't think in dashboard we should show all the project tasks … move it all
   into the project[s]. It should just show the big things you're tracking … the metrics". Up to four of the ministry's numbers for the year, from what is
   on the phone (the boot's base figures); in January's first weeks it is still last year's, asked for once. Only a number that has something in it.
   Not where the page already leads with its own (the Cafe, Evangelism, GP Media, Hospitality, GPDTS, the shared Today's board). */
var MK_OWN=['cafedash','today','evhub','mediadash','opsdash','dtsdash','mmtoday','fdash','srqdash','whplans'];
var MK_PICK={ 'Community Service|Outreach Teams':['Teams Hosted','Volunteers Mobilized','People Heard the Gospel','Salvations'] };
function mkYear_(){ var y=thisWeekYear(); return thisWeek()<=4 ? y-1 : y; }
function mkRows_(sel, y){
  var R=baseRFor(y), ids=[S.me.campus], all=metricsFor(S.me.campus, sel.dept, sel.min), goals=sbdGoals_(S.me.campus, sel.dept, sel.min)||{}, seen={}, out=[]; if(!R) return null;
  (MK_PICK[sel.dept+'|'+sel.min]||[]).concat(Object.keys(goals), coreMetricsFor(sel.dept, sel.min)||[], toolMetricsFor(S.me.campus, sel.dept, sel.min)||[], all).forEach(function(m){
    if(seen[m] || all.indexOf(m)===-1 || m.indexOf('($)')>-1) return; seen[m]=1;
    var v=R.ministryRollup(ids, sel.dept, [sel.min], m); if(v && typeof v==='object') v=v.value; v=Number(v); if(!v || isNaN(v) || out.length>=4) return;
    var w=0; if(y===thisWeekYear() && modeOf(m)==='sum'){ w=R.ministryRollupWeek(ids, sel.dept, [sel.min], m, thisWeek()); if(w && typeof w==='object') w=w.value; w=Number(w)||0; }
    out.push({ m:m, v:v, w:w }); });
  return out;
}
function mkStripHtml_(sel, first, hasScore){
  if(MK_OWN.indexOf(first)>-1 || S.bootStale) return ''; var y=mkYear_(), T=S.mk||(S.mk={});
  if(!baseRFor(y)){ if(T.y!==y){ T.y=y; setTimeout(function(){ ensureBaseYear(y, function(){ if(S.view==='ministry') render(); }); }, 0); } return ''; }
  var l=mkRows_(sel, y); if(!l || !l.length) return '';
  return '<section class="card mkStrip" id="mkStrip"><div class="mpHd"><b>📊 '+esc(mp_('track'))+'</b><small>'+esc(y===thisWeekYear() ? mp_('soFar',{ y:y }) : String(y))+'</small>'+(hasScore ? '<button class="linkbtn inline" data-mp="score">'+esc(t('Scorecard'))+' ›</button>' : '')+'</div><div class="mkTiles n'+l.length+'">'+l.map(function(r){
    return '<div class="mkTile" data-mk="'+esc(r.m)+'"><b>'+esc(fmt(Math.round(r.v*10)/10, r.m))+'</b><span>'+esc(t(r.m))+'</span>'+(r.w ? '<small>+'+esc(fmt(r.w, r.m))+' '+esc(mp_('wk'))+'</small>' : '')+'</div>'; }).join('')+'</div></section>';
}
document.addEventListener('click', function(e){
  var b=e.target && e.target.closest ? e.target.closest('[data-mp]') : null; if(!b || !S.me) return; e.preventDefault(); e.stopPropagation(); gpTap();
  var a=b.getAttribute('data-mp').split('|'), M=mpT_();
  if(a[0]==='score'){ S.mmTab='numbers'; S.mmTabTouched=true; }
  if(a[0]==='look'){ M.look=a[1]; lsSet('gp-mp-look', a[1]); gdT_().x=0; }
  else if(a[0]==='old') M.old=true; else if(a[0]==='back') M.old=false;
  else if(a[0]==='again'){ S.gptErr=''; pjT_().err=false; }
  render(); window.scrollTo(0,0);
}, true);
/* a rock or project opened from this page opens here, in its place; '' is the list */
function mpGo_(at){ var M=mpT_(); M.at=at||''; M.old=false; S.mmTab='mproj'; S.mmTabTouched=true; if(typeof mmTabKeep_==='function') mmTabKeep_('mproj'); gdT_().sheet=null; gdT_().face=''; render(); window.scrollTo(0,0); }
