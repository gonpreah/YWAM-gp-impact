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
  /* the role, in one card */
  h+='<details class="card evRole" id="evRole"'+(S.evRoleOpen ? ' open' : '')+'><summary><b>🧭 '+esc(t('The bridge between our teams and the ministries'))+'</b></summary>'+
    '<ul class="evRoleList"><li>'+esc(t('Lead evangelism with the outreach teams and our campus staff.'))+'</li>'+
    '<li>'+esc(t('Help the outreach coordinator: ask the ministries — on the base and outside — to host teams, and confirm the days.'))+'</li>'+
    '<li>'+esc(t('Book transport for teams going to and from the ministries.'))+'</li>'+
    '<li>'+esc(t('Run the local outreach calendar and Community Night’s outreach side.'))+'</li></ul>'+
    '<button type="button" class="linkbtn" id="evJob">'+esc(t('Read the whole job description'))+' ›</button></details>';
  /* every team on one calendar (Dec 2026, Andrew: "being able to see a calendar view of all the teams and the ability to check off which teams
     schedule you want to see together") — the Team calendar tab, opened with its tick list of teams */
  h+='<button type="button" class="card evCalGo" id="evCalGo"><span class="evCalIc" aria-hidden="true">🗓️</span><span><b>'+esc(t('All the teams on one calendar'))+'</b>'+
    '<small>'+esc(t('Tick the teams you want to see together. Evangelism is highlighted 📣'))+'</small></span><i aria-hidden="true">›</i></button>';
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
  /* today's numbers, as every ministry counts them */
  h+='<section class="evSec evToday"><h3>✍️ '+esc(t('Count today’s outreach'))+'</h3>'+todayPaneHtml_(sel)+'</section>';
  return h+'</div>';
}
function evMark_(id, x, then){
  var p=String(id).split('|');
  if(S.busy) return; S.busy=true;
  run('outreachCoord',[S.auth.user,S.auth.pin,orCampus_(),p[0],p[1],x],function(d){ S.busy=false;
    if(d && d.ok){ S.or.data=d; if(then) then(); render(); } else showMsg(OR_ERR[d && d.err] || t('Could not save — try again.')); },
    function(){ S.busy=false; showMsg(t('Could not save — try again.')); });
}
function bindEvHub_(){
  var root=document.getElementById('evHub');
  if(!root){ if(document.getElementById('orLoading') && isEvMinistry_(S.mmBrowseDept, S.mmBrowseMinistry)) orLoad_(); return; }
  var role=document.getElementById('evRole'); if(role) role.addEventListener('toggle', function(){ S.evRoleOpen=role.open; });
  var job=document.getElementById('evJob'); if(job) job.onclick=function(){ S.jp=S.jp||{}; S.view='jobs'; S.jp.tab='jobs'; S.jp.job='Leadership Development|Evangelism'; render(); window.scrollTo(0,0); };   // jobs.js keeps it under Leadership Development (GP_JOB_MOVED finds it)
  root.querySelectorAll('[data-evteam]').forEach(function(b){ b.onclick=function(){ gpTap(); S.or.trip=b.getAttribute('data-evteam'); S.or.form=null; S.or.view='cal'; S.mmTab='orsched'; render(); window.scrollTo(0,0); }; });
  root.querySelectorAll('[data-evvisit]').forEach(function(b){ b.onclick=function(){ var p=b.getAttribute('data-evvisit').split('|'); gpTap(); S.or.trip=p[0]; S.or.wk=orMonday_(p[2]); S.or.form=null; S.or.view='cal'; S.mmTab='orsched'; render(); window.scrollTo(0,0); }; });
  var cg=document.getElementById('evCalGo'); if(cg) cg.onclick=function(){ gpTap(); S.or.trip=''; S.or.form=null; S.or.sheet=false; S.or.view='cal'; S.or.teamsOpen=true; S.mmTab='orsched'; render(); window.scrollTo(0,0); };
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
