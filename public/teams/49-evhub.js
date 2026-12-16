/* ==================== Evangelism's My Ministry, built round the EV leader (Dec 2026, Andrew) ====================
   "In the evangelism in my ministry, can you have this be synced with the outreach teams my ministry. having a shared outreach
   teams schedule. part of the job of the EV leader is they lead out evangelism with not only outreach teams but with our campus
   staff team. they are also helping the outreach team coordinator with communicating with the other ministry leaders both in
   campus and outside ministries … putting them on the schedule to go and teach at the schools … helping to book transportation for
   teams going to and from these ministries … the EV leader is the bridge for the inside and outside ministries."
   Tabs (06-numbers-contract.js mmTabsFor_): 🧭 This week (this page, `evhub`) · 📅 Team schedule (the SAME schedule Outreach Teams
   keeps — orSchedHtml_, 36-outreach.js; api.js orAuth_ lets Evangelism edit it) · 📍 Local outreach · Our tools (Ministries &
   contacts, the Community Night rota, the invite page) · Our plan.
   This week, top to bottom: what the role is (#evRole), the teams here and coming (#evTeams), this week's visits, day by day
   (#evWeek), the ministries to ask (#evAsk: each visit asked → yes / can't, and the message to send), the transport to book
   (#evRide: each visit to an outside ministry, and any marked as needing it — booked with a note, or not needed), and today's
   numbers (the shared Today, #tdToday). The marks are api.js outreachCoord (sc.coord beside the schedule, never a change to
   publish); a team sees its transport once booked. Everything is read from the one outreachBoard load (S.or), nothing else. */
var EV_DAYS=7, EV_ASK_DAYS=28, EV_RIDE_DAYS=14;
function isEvMinistry_(dept, min){ return (dept==='Leadership Development' || dept==='Community Service') && min==='Evangelism'; }
/* every visit of every team from today for n days: {tid, team, it, date, from, to, key, people} (things of our own included) */
function evVisits_(n){
  var out=[], D=S.or.data, sc=D.scheds||{}, today=todayStr(), end=orAddDays_(today, n-1);
  Object.keys(sc).forEach(function(tid){ var tr=orTrip_(tid); if(!tr || tr.status==='cancelled') return;
    (sc[tid].items||[]).forEach(function(it){ orOccur_(it, today, end).forEach(function(d){ var g=orGroupOf_(tid, it.group);
      out.push({ tid:tid, team:(tr.name||t('Team'))+(g ? ' · '+g.name : ''), it:it, date:d, from:it.from, to:it.to, key:it.min||'', people:orItemPeople_(it, tr), pub:!!(sc[tid].pub) }); }); }); });
  return out.sort(function(a,b){ return a.date<b.date?-1:a.date>b.date?1:a.from<b.from?-1:a.from>b.from?1:0; });
}
function evCoord_(tid, id){ var sc=(S.or.data.scheds||{})[tid]; return (sc && sc.coord && sc.coord[id]) || {}; }
function evWhere_(v){ if(!v.key) return '✨ '+String(v.it.title||t('Something else')); var sb=orSubOf_(v.key, v.it.sub); return orMinIcon_(v.key)+' '+orMinLabel_(v.key)+(sb ? ' · '+sb.name : ''); }
function evWhen_(v){ return v.it.allDay ? t('All day') : orTimes_(v.from, v.to); }
var EV_ASK_TXT={ asked:['📨','Asked'], yes:['✅','They said yes'], no:['🚫','Can’t host'] };
var EV_RIDE_TXT={ need:['🚐','Transport needed'], booked:['✅','Booked'], none:['🚶','No transport needed'] };
function evBadges_(v){
  if(!v.key) return '';
  var c=evCoord_(v.tid, v.it.id), out='';
  if(c.ask && EV_ASK_TXT[c.ask]) out+='<span class="evBadge ask-'+c.ask+'">'+EV_ASK_TXT[c.ask][0]+' '+esc(t(EV_ASK_TXT[c.ask][1]))+'</span>';
  else if(orIsOutside_(v.key)) out+='<span class="evBadge ask-none">'+esc(t('Not asked yet'))+'</span>';
  var r=c.ride || (orIsOutside_(v.key) ? 'need' : '');
  if(r && EV_RIDE_TXT[r]) out+='<span class="evBadge ride-'+r+'">'+EV_RIDE_TXT[r][0]+' '+esc(t(EV_RIDE_TXT[r][1]))+(r==='booked' && c.rideNote ? ' · '+esc(c.rideNote) : '')+'</span>';
  return out;
}
function evHubHtml_(sel){
  if(!orHave_()){
    if(S.or && S.or.err) return '<div class="card"><p class="sub" style="margin:0 0 8px">⚠️ '+esc((orErrInit_(), OR_ERR[S.or.err]) || t('Couldn’t load the outreach schedules.'))+'</p><button class="btn ghost" id="orRetry">'+esc(t('Try again'))+'</button></div>';
    return '<div class="card" id="orLoading"><p class="sub" style="margin:0">'+esc(t('Loading…'))+'</p></div>';
  }
  var D=S.or.data, can=!!D.canEdit, today=todayStr(), h='<div class="evHub" id="evHub">';
  h+=evDashHeroHtml_()+evQuarterHtml_();   // the week at a glance, its buttons, the quarter so far (Dec 2026)
  /* the teams here and coming */
  var trips=(D.trips||[]).filter(function(x){ return x.status!=='cancelled' && x.from && x.to>=today && x.from<=orAddDays_(today, 30); }).sort(function(a,b){ return a.from<b.from?-1:1; });
  h+='<section class="evSec" id="evTeams"><h3>👥 '+esc(t('Teams here and coming'))+' <small>· '+esc(t('the next 30 days'))+'</small></h3>';
  h+=trips.length ? '<div class="evTeams">'+trips.map(function(x){ var here=x.from<=today, st=orStatusOf_(x.id);
    return '<button type="button" class="evTeam" data-evteam="'+esc(x.id)+'"><b>'+esc(x.name||t('Team'))+'</b><small>'+esc(orRange_(x.from, x.to))+(x.size ? ' · '+esc(gpT('{n} people',{n:x.size})) : '')+'</small>'+
      '<span class="evTeamSt '+(here ? 'here' : '')+'">'+esc(here ? t('Here now') : st==='none' ? t('No schedule yet') : st==='draft' ? t('Schedule in draft') : t('Schedule published'))+'</span></button>'; }).join('')+'</div>'
    : '<p class="hint">'+esc(t('No teams here or coming in the next 30 days.'))+'</p>';
  h+='</section>';
  /* this week, day by day */
  var wk=evVisits_(EV_DAYS), byDay={};
  wk.forEach(function(v){ (byDay[v.date]=byDay[v.date]||[]).push(v); });
  h+='<section class="evSec" id="evWeek"><h3>🗓️ '+esc(t('This week’s visits'))+'</h3>';
  h+=wk.length ? Object.keys(byDay).sort().map(function(d){
    return '<div class="evDay" data-evday="'+d+'"><b class="evDayN">'+esc(d===today ? t('Today') : orDay_(d))+'</b>'+byDay[d].map(function(v){
      return '<div class="evVisit cal-'+orTeamColor_(v.tid)+(orEvHi_(v.it)?' evHi':'')+'" data-evvisit="'+esc(v.tid+'|'+v.it.id+'|'+v.date)+'"><span class="evVT">'+esc(evWhen_(v))+'</span><span class="evVM"><b>'+orEvTag_(v.it)+esc(evWhere_(v))+'</b><small>'+esc(v.team)+' · '+esc(gpT('{n} people',{n:v.people}))+(v.pub ? '' : ' · '+t('Draft'))+'</small><span class="evBadges">'+evBadges_(v)+'</span></span></div>'; }).join('')+'</div>'; }).join('')
    : '<p class="hint">'+esc(t('No team visits in the next seven days.'))+'</p>';
  h+='<button type="button" class="btn ghost small" data-mmtab="orsched">📅 '+esc(t('Open the team schedule'))+'</button></section>';
  /* the ministries to ask: every visit to a ministry in the next four weeks not yet a yes, by ministry, with the message */
  var ask=evVisits_(EV_ASK_DAYS).filter(function(v){ return v.key && evCoord_(v.tid, v.it.id).ask!=='yes'; }), askBy={};
  ask.forEach(function(v){ (askBy[v.key]=askBy[v.key]||[]).push(v); });
  var askKeys=Object.keys(askBy).sort(function(a,b){ return orIsOutside_(b)-orIsOutside_(a) || (orMinLabel_(a)<orMinLabel_(b)?-1:1); });
  h+='<section class="evSec" id="evAsk"><h3>📣 '+esc(t('Ministries to ask'))+(askKeys.length ? ' <span class="evCount">'+ask.length+'</span>' : '')+'</h3>'+
    '<p class="hint" style="margin:-4px 0 8px">'+esc(t('Each visit in the next four weeks that a ministry hasn’t said yes to yet. Send them the message, then mark what they said.'))+'</p>';
  h+=askKeys.length ? askKeys.map(function(k){
    var leaders=String(k).split('|')[0]==='c' ? [] : ministryLeaders_(orCampus_(), String(k).split('|')[0], String(k).split('|')[1]);
    return '<article class="evAskCard" data-evask="'+esc(k)+'"><div class="evAskHead"><b>'+esc(orMinIcon_(k)+' '+orMinLabel_(k))+'</b><small>'+esc(orIsOutside_(k) ? t('Outside ministry') : t('Base ministry'))+(leaders.length ? ' · 👑 '+leaders.map(function(p){ return p.name; }).join(', ') : '')+'</small></div>'+
      askBy[k].map(function(v){ var c=evCoord_(v.tid, v.it.id), id=v.tid+'|'+v.it.id;
        return '<div class="evAskRow" data-evaskrow="'+esc(id+'|'+v.date)+'"><span><b>'+esc(orDay_(v.date))+'</b> · '+esc(evWhen_(v))+'<small>'+esc(v.team)+' · '+esc(gpT('{n} people',{n:v.people}))+'</small></span>'+
          (can ? '<span class="evMarks">'+[['asked','📨',t('Asked')],['yes','✅',t('Yes')],['no','🚫',t('Can’t')]].map(function(m){
            return '<button type="button" class="chip evMark'+(c.ask===m[0]?' on':'')+'" data-evaskset="'+esc(id+'|'+m[0])+'" aria-pressed="'+(c.ask===m[0])+'">'+m[1]+' '+esc(m[2])+'</button>'; }).join('')+'</span>' : '<span class="evBadges">'+evBadges_(v)+'</span>')+'</div>'; }).join('')+
      '<div class="orBtns"><button type="button" class="btn small" data-evaskcopy="'+esc(k)+'">📋 '+esc(t('Copy the message'))+'</button></div></article>'; }).join('')
    : '<p class="hint">✓ '+esc(t('Every ministry has said yes to its visits in the next four weeks.'))+'</p>';
  h+='</section>';
  /* transport: visits to outside ministries (and any marked as needing it) in the next two weeks */
  var rides=evVisits_(EV_RIDE_DAYS).filter(function(v){ if(!v.key) return false; var c=evCoord_(v.tid, v.it.id); return c.ride==='need' || c.ride==='booked' || (!c.ride && orIsOutside_(v.key)); });
  var todo=rides.filter(function(v){ return evCoord_(v.tid, v.it.id).ride!=='booked'; }), done=rides.filter(function(v){ return evCoord_(v.tid, v.it.id).ride==='booked'; });
  var rideRow=function(v){ var c=evCoord_(v.tid, v.it.id), id=v.tid+'|'+v.it.id, open=S.evRide===id;
    return '<div class="evRideRow'+(c.ride==='booked'?' booked':'')+'" data-evriderow="'+esc(id+'|'+v.date)+'"><span><b>'+esc(orDay_(v.date))+'</b> · '+esc(evWhen_(v))+'<small>'+esc(v.team)+' → '+esc(evWhere_(v))+' · '+esc(gpT('{n} people',{n:v.people}))+'</small>'+
      (c.ride==='booked' ? '<small class="evRideNote">✅ '+esc(c.rideNote || t('Booked'))+(c.rideBy ? ' · '+esc(c.rideBy) : '')+'</small>' : '')+'</span>'+
      (can ? (open ? '<span class="evRideForm"><input type="text" id="evRideNote" maxlength="120" value="'+esc(c.rideNote||'')+'" placeholder="'+esc(t('Who drives, pickup time…'))+'"><button type="button" class="btn small" id="evRideSave" data-evrideid="'+esc(id)+'">'+esc(t('Booked'))+'</button></span>'
        : '<span class="evMarks"><button type="button" class="chip evMark'+(c.ride==='booked'?' on':'')+'" data-evrideopen="'+esc(id)+'">🚐 '+esc(c.ride==='booked' ? t('Change') : t('Book it'))+'</button>'+
          (c.ride!=='booked' ? '<button type="button" class="chip evMark'+(c.ride==='none'?' on':'')+'" data-evrideset="'+esc(id+'|none')+'">🚶 '+esc(t('Not needed'))+'</button>' : '<button type="button" class="chip evMark" data-evrideset="'+esc(id+'|need')+'">↺ '+esc(t('Not booked'))+'</button>')+'</span>') : '')+'</div>'; };
  h+='<section class="evSec" id="evRide"><h3>🚐 '+esc(t('Transport to book'))+(todo.length ? ' <span class="evCount">'+todo.length+'</span>' : '')+'</h3>'+
    '<p class="hint" style="margin:-4px 0 8px">'+esc(t('Visits to outside ministries in the next two weeks, and any marked as needing transport. Once booked, the team sees it on their schedule.'))+'</p>'+
    (todo.length ? todo.map(rideRow).join('') : '<p class="hint">✓ '+esc(t('Nothing to book in the next two weeks.'))+'</p>')+
    (done.length ? '<details class="evDone"><summary>'+esc(gpT('{n} booked',{n:done.length}))+'</summary>'+done.map(rideRow).join('')+'</details>' : '')+'</section>';
  /* no tap counters or win strip any more (Dec 2026, Andrew): the numbers come from the outreaches logged; the role sits at the foot */
  /* the role, in one card */
  h+='<details class="card evRole" id="evRole"'+(S.evRoleOpen ? ' open' : '')+'><summary><b>🧭 '+esc(t('The bridge between our teams and the ministries'))+'</b></summary>'+
    '<ul class="evRoleList"><li>'+esc(t('Lead evangelism with the outreach teams and our campus staff.'))+'</li>'+
    '<li>'+esc(t('Help the outreach coordinator: ask the ministries — on the base and outside — to host teams, and confirm the days.'))+'</li>'+
    '<li>'+esc(t('Book transport for teams going to and from the ministries.'))+'</li>'+
    '<li>'+esc(t('Run the local outreach calendar and Community Night’s outreach side.'))+'</li></ul>'+
    '<button type="button" class="linkbtn" id="evJob">'+esc(t('Read the whole job description'))+' ›</button></details>';
  return h+'</div>';
}
/* ---------- The Dashboard (Dec 2026, Andrew: "go with that, and remove the win thing … tracking evangelisms led, salvations, healings,
   people joined community night") ----------
   On top, My Home's card: this week's outreaches led, salvations, healings and people at Community Night, and the buttons used most
   (Log an outreach, My invite QR, Plan an outreach, the Community Night rota, Ask a ministry); then the quarter so far, the same four.
   The figures come from the local outreach calendar's "How did it go?" and logged outreaches (localOutBoard, S.lo) and Community
   Night's invites and door (cnInvBoard, S.cni) — both loaded once when the Dashboard opens. Nothing is typed here. */
var EV_TX={
  week:{en:'This week',km:'សប្តាហ៍នេះ'}, quarter:{en:'This quarter so far',km:'ត្រីមាសនេះរហូតមកដល់ពេលនេះ'},
  led:{en:'Outreaches',km:'ការចេញផ្សាយ'}, salv:{en:'Salvations',km:'សេចក្ដីសង្គ្រោះ'}, heal:{en:'Healings',km:'ការប្រោសឲ្យជា'}, cn:{en:'At Community Night',km:'នៅរាត្រីសហគមន៍'}, cnShort:{en:'CN guests',km:'ភ្ញៀវ CN'},
  log:{en:'Log',km:'កត់ត្រា'}, qr:{en:'My QR',km:'QR ខ្ញុំ'}, plan:{en:'Plan',km:'រៀបចំ'}, rota:{en:'CN rota',km:'វេន CN'}, ask:{en:'Ask',km:'សួរ'},
  qNote:{en:'From the outreaches logged (“How did it go?”) and Community Night’s door. Quarter goals aren’t set yet.',km:'ពីការចេញផ្សាយដែលបានកត់ត្រា («តើវាយ៉ាងម៉េចដែរ?») និងទ្វាររាត្រីសហគមន៍។ គោលដៅត្រីមាសមិនទាន់កំណត់នៅឡើយ។'},
  teams:{en:'Teams’ schedule',km:'កាលវិភាគក្រុម'}, local:{en:'Local outreach',km:'ការចេញផ្សាយក្នុងតំបន់'}
};
function ev_(k){ var x=EV_TX[k]; return x ? (LANG==='km' && x.km ? x.km : x.en) : k; }
function evLoadNums_(){ if(!S.lo.data && !S.lo.err && typeof loLoad_==='function') loLoad_(); if(!S.cni.data && !S.cni.err && typeof cniLoad_==='function') cniLoad_(); }
function evRange_(kind){ var today=todayStr(), d=new Date(today+'T00:00:00');
  if(kind==='week'){ d.setDate(d.getDate()-((d.getDay()+6)%7)); return { from:isoDateOf_(d), to:today }; }
  var q=Math.floor(d.getMonth()/3); return { from:d.getFullYear()+'-'+('0'+(q*3+1)).slice(-2)+'-01', to:today }; }
function evNums_(R){
  var o={ led:null, salv:null, heal:null, cn:null }, L=S.lo.data, C=S.cni.data;
  if(L){ var rows=loNumRows_(L, R.from, R.to); o.led=rows.length; o.salv=0; o.heal=0; rows.forEach(function(r){ o.salv+=Number(r.nums.salv)||0; o.heal+=Number(r.nums.heal)||0; }); }
  if(C){ o.cn=0; (C.inv||[]).forEach(function(x){ if(x.date>=R.from && x.date<=R.to) o.cn+=(x.came||0); }); Object.keys(C.doorLog||{}).forEach(function(k){ if(k>=R.from && k<=R.to) o.cn+=C.doorLog[k].guests||0; }); }
  return o;
}
function evDashHeroHtml_(){
  evLoadNums_(); var n=evNums_(evRange_('week')), f=function(v){ return v==null ? '–' : String(v); };
  var w=function(k, ic){ return '<div class="heroW cfW" data-evw="'+k+'"><span class="heroWRing heroWIcon cfWNum">'+esc(f(n[k]))+'</span><span class="heroWLabel">'+esc(ev_(k==='cn' ? 'cnShort' : k))+'</span></div>'; };
  var qa=function(id, ic, k){ return '<div class="qaItem"><button class="qaBtn" data-evgo="'+id+'" aria-label="'+esc(ev_(k))+'"><span class="qaIc">'+ic+'</span><span class="qaLabel">'+esc(ev_(k))+'</span></button></div>'; };
  return '<div class="hero cafeHero evHero" id="evHero"><div class="cfHeroHead"><b>📣 '+esc(t('Evangelism'))+'</b><span>'+esc(ev_('week'))+'</span></div>'+
    '<div class="heroWidgets" id="evHeroW">'+w('led','📣')+w('salv','✝️')+w('heal','✨')+w('cn','🌙')+'</div>'+
    '<div class="qaBar opsQa" id="evHeroQa">'+qa('log','✍️','log')+qa('qr','📲','qr')+qa('plan','📍','plan')+qa('rota','🌙','rota')+qa('ask','📞','ask')+'</div></div>';
}
function evQuarterHtml_(){
  var n=evNums_(evRange_('quarter')), f=function(v){ return v==null ? '–' : String(v); };
  return '<div class="card evQuarter" id="evQuarter"><div class="goalCardTitle">⚽ '+esc(ev_('quarter'))+'</div><div class="loTiles">'+
    [['led','📣'],['salv','✝️'],['heal','✨'],['cn','🌙']].map(function(x){ return '<div class="loTile" data-evq="'+x[0]+'"><b>'+esc(f(n[x[0]]))+'</b><small>'+x[1]+' '+esc(ev_(x[0]))+'</small></div>'; }).join('')+'</div>'+
    '<p class="hint" style="margin:6px 0 0">'+esc(ev_('qNote'))+'</p></div>';
}
/* the Calendar tab: the teams' schedule and the local outreach calendar in one place */
function evCalHtml_(){
  var v=S.evCal==='local' ? 'local' : 'teams';
  return '<div class="campusSeg evCalSeg" id="evCalSeg" style="max-width:none;margin-bottom:10px">'+[['teams','🗓️ '+ev_('teams')],['local','📍 '+ev_('local')]].map(function(x){
    return '<button class="campusBtn'+(v===x[0]?' on':'')+'" data-evcal="'+x[0]+'">'+esc(x[1])+'</button>'; }).join('')+'</div>'+(v==='local' ? loHtml_(true) : orSchedHtml_());
}
function bindEvDash_(){
  document.querySelectorAll('[data-evcal]').forEach(function(b){ b.onclick=function(){ gpTap(); S.evCal=b.getAttribute('data-evcal'); render(); }; });
  var after=function(id){ setTimeout(function(){ var x=document.getElementById(id); if(x) x.click(); }, 80); };
  document.querySelectorAll('[data-evgo]').forEach(function(b){ b.onclick=function(){ gpTap(); var g=b.getAttribute('data-evgo');
    if(g==='qr'){ if(typeof evOpenMine_==='function') evOpenMine_(); return; }
    if(g==='ask'){ var a=document.getElementById('evAsk'); if(a) a.scrollIntoView({ block:'start' }); return; }
    if(g==='rota'){ S.mmTab='cnrota'; S.mmTabTouched=true; render(); window.scrollTo(0,0); return; }
    S.evCal='local'; S.mmTab='orsched'; S.mmTabTouched=true; S.lo.tab=g==='log' ? 'nums' : 'cal'; S.lo.form=null; S.lo.logForm=null; render(); window.scrollTo(0,0);
    after(g==='log' ? 'loLogNew' : 'loNew'); }; });
}
function evMark_(id, x, then){
  var p=String(id).split('|');
  if(S.busy) return; S.busy=true;
  run('outreachCoord',[S.auth.user,S.auth.pin,orCampus_(),p[0],p[1],x],function(d){ S.busy=false;
    if(d && d.ok){ S.or.data=d; if(then) then(); render(); } else showMsg(OR_ERR[d && d.err] || t('Could not save — try again.')); },
    function(){ S.busy=false; showMsg(t('Could not save — try again.')); });
}
function bindEvHub_(){
  bindEvDash_();
  var root=document.getElementById('evHub');
  if(!root){ if(document.getElementById('orLoading') && isEvMinistry_(S.mmBrowseDept, S.mmBrowseMinistry)) orLoad_(); return; }
  var role=document.getElementById('evRole'); if(role) role.addEventListener('toggle', function(){ S.evRoleOpen=role.open; });
  var job=document.getElementById('evJob'); if(job) job.onclick=function(){ S.jp=S.jp||{}; S.view='jobs'; S.jp.tab='jobs'; S.jp.job='Leadership Development|Evangelism'; render(); window.scrollTo(0,0); };   // jobs.js keeps it under Leadership Development (GP_JOB_MOVED finds it)
  root.querySelectorAll('[data-evteam]').forEach(function(b){ b.onclick=function(){ gpTap(); S.or.trip=b.getAttribute('data-evteam'); S.or.form=null; S.or.view='cal'; S.evCal='teams'; S.mmTab='orsched'; render(); window.scrollTo(0,0); }; });
  root.querySelectorAll('[data-evvisit]').forEach(function(b){ b.onclick=function(){ var p=b.getAttribute('data-evvisit').split('|'); gpTap(); S.or.trip=p[0]; S.or.wk=orMonday_(p[2]); S.or.form=null; S.or.view='cal'; S.evCal='teams'; S.mmTab='orsched'; render(); window.scrollTo(0,0); }; });
  root.querySelectorAll('[data-evaskset]').forEach(function(b){ b.onclick=function(){ var p=b.getAttribute('data-evaskset').split('|'), cur=evCoord_(p[0], p[1]).ask||'';
    gpTap(); evMark_(p[0]+'|'+p[1], { ask: cur===p[2] ? '' : p[2] }); }; });
  root.querySelectorAll('[data-evaskcopy]').forEach(function(b){ b.onclick=function(){ var k=b.getAttribute('data-evaskcopy'), m=orTellModel_().filter(function(x){ return x.x.key===k; })[0];
    if(!m) return; gpTap(); gpCopyText_(orTellText_(m)); showMsg(t('Copied — paste it to them')); }; });
  root.querySelectorAll('[data-evrideopen]').forEach(function(b){ b.onclick=function(){ S.evRide=b.getAttribute('data-evrideopen'); render(); var n=document.getElementById('evRideNote'); if(n) n.focus(); }; });
  root.querySelectorAll('[data-evrideset]').forEach(function(b){ b.onclick=function(){ var p=b.getAttribute('data-evrideset').split('|'), cur=evCoord_(p[0], p[1]).ride||'';
    gpTap(); evMark_(p[0]+'|'+p[1], { ride: cur===p[2] && p[2]==='none' ? '' : p[2] }); }; });
  var rs=document.getElementById('evRideSave');
  if(rs) rs.onclick=function(){ var n=document.getElementById('evRideNote'); evMark_(rs.getAttribute('data-evrideid'), { ride:'booked', rideNote:n ? n.value : '' }, function(){ S.evRide=null; showMsg(t('Transport booked')); }); };
  var rn=document.getElementById('evRideNote'); if(rn) rn.onkeydown=function(e){ if(e.key==='Enter'){ e.preventDefault(); rs && rs.click(); } if(e.key==='Escape'){ S.evRide=null; render(); } };
  var rt=document.getElementById('orRetry'); if(rt) rt.onclick=function(){ S.or.err=''; S.or.data=null; orLoad_(); render(); };
}
