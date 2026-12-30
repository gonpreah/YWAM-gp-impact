/* My YWAM GP — teams.html, part 5 of 11: Admin and HR.
   Plain script, loaded in order by teams.html; the parts share one global
   scope, exactly as when this was one inline script. A function may call any
   function in any part. Code that RUNS while a part loads (not inside a
   function) can only use what this or an earlier part has defined. */
/* ---------- Admin ----------
   Account management, not the sensitive-dashboard-numbers gate — that stays
   the leader code, exactly as it works today. isAdmin only ever goes to a
   Campus Leadership account, and only the leader code can grant it
   (grantAdmin in api.js), so this screen never has to ask "says who" about
   its own visibility.

   S.adminStaff loads once per visit, lazily, the same pattern the
   ministry-oversight cards already use — nothing here rides along on
   getMyBoot, since almost nobody who opens the app is an admin. */
/* Admin used to be one long scroll — an announcement box, the ministry KPI
   editor, approvals, merge, and the whole staff directory, all stacked on
   top of each other. Finding "did I already approve so-and-so" meant
   scrolling past the KPI picker every time. Splitting it into its own
   sub-pages (a chip row, same pattern as the campus tabs below) means each
   visit shows only the one thing you came here for. */
/* ---------- Admin ----------
   A home menu, then one page per job — Accounts, Approvals, Ministry KPIs,
   Announcements, Merge duplicates — each with its own back link, and one
   page per PERSON under Accounts. The old layout put every tool on one
   screen behind a chip row, with each account an accordion in a long list;
   the redesign is about knowing where you are: the page title says which
   tool, the person page says whose account. Every control keeps its id
   and data- attribute, so the handlers in bindAdmin() are unchanged. */
/* Grouped, with one short line each (Nov 2026, Andrew: "there's just a lot going on there … simplify … categorizing them
   into sections … easy to navigate"). `sec` is the heading a tool sits under (ADMIN_SECS, in order). */
/* Admin looks after the app itself — who is in it, who can do what, its settings — and HR the people on the base (staff,
   the pipeline, students: ☰ → HR). Nov 2026, Andrew: "admin is for maintaining the app … HR is more so on the people". */
var ADMIN_SECS = [
  { id:'people', label:'People in the app' },
  { id:'numbers', label:'Ministries & numbers' },
  { id:'settings', label:'Messages & settings' }
];
var ADMIN_SUBS = [
  { id:'accounts', sec:'people', label:'Accounts', emoji:'👤', blurb:'Find anyone — profile, PIN, mentor, leader' },
  { id:'add', sec:'people', label:'Add people', emoji:'➕', blurb:'Staff, students and teams — added by hand, with a link to send' },
  { id:'uview', sec:'people', label:'User view', emoji:'👁', blurb:'See the app as a student, a team, a guest, staff or a leader' },
  { id:'approvals', sec:'people', label:'Approvals', emoji:'✅', blurb:'New sign-ups waiting for a yes' },
  { id:'groups', sec:'people', label:'Invite staff', emoji:'✉️', blurb:'A link that lets new staff straight in' },
  { id:'mentors', sec:'people', label:'Mentors', emoji:'🤝', blurb:'Who walks with whom, and who has nobody' },
  { id:'leave', sec:'people', label:'Leave', emoji:'🗓️', blurb:'Requests waiting, and days used' },
  { id:'leaving', sec:'people', label:'Archive several people', emoji:'🚪', blurb:'When a group leaves' },
  { id:'merge', sec:'people', label:'Merge duplicates', emoji:'🔀', blurb:'Two profiles that are one person' },
  { id:'portal', sec:'people', label:'Portal access', emoji:'🛂', blurb:'Who works in applications' },
  { id:'shunt', sec:'people', label:'Scavenger hunt', emoji:'🗺️', blurb:'A race for staff: choose who plays, make the groups, start it' },
  { id:'kpis', sec:'numbers', label:'Ministry KPIs', emoji:'🗂️', blurb:'What each ministry tracks' },
  { id:'loose', sec:'numbers', label:'Loose ends', emoji:'🧵', blurb:'Gaps that make the totals wrong' },
  { id:'scorecheck', sec:'numbers', label:'Scorecard check', emoji:'🚦', blurb:'Which ministries’ numbers fill themselves in, and which have nothing yet' },
  { id:'use', sec:'numbers', label:'App use', emoji:'📊', blurb:'Who uses the app, and which parts they use most' },
  { id:'broadcast', sec:'settings', label:'Announcements', emoji:'📣', blurb:'A message to everyone’s bell' },
  { id:'reminders', sec:'settings', label:'Reminders', emoji:'🔔', blurb:'Phone reminders for the app' },
  { id:'gcal', sec:'settings', label:'Google Calendar', emoji:'📅', blurb:'The campus calendar in the app' },
  { id:'board', sec:'settings', label:'Advisory Board', emoji:'🛡️', blurb:'Members, roles and their sign-in' },
  { id:'problems', sec:'settings', label:'App problems', emoji:'🩺', blurb:'What people reported, and what broke by itself' },
  { id:'evpage', sec:'settings', label:'Invite QR page', emoji:'📲', blurb:'What people see when they scan someone’s invite QR, and the scans' },
  { id:'bookaudio', sec:'settings', label:'Book audio', emoji:'🎧', blurb:'The Library read aloud with Gemini’s voice: hear a sample, then record every book' }
];
function adminBackHtml_(to, label){
  return '<button class="linkbtn" id="adminBack" data-adminback="'+to+'" style="text-align:left;text-decoration:none;padding-left:0">← '+esc(label)+'</button>';
}
/* The nightly backup (netlify/functions/backup.js): late when the last good
   run is more than a day and a half old, or a run failed after it. Nothing
   in the app reads or restores a backup — that is scripts/restore-backup.mjs. */
function backupLate_(){
  var b=S.backup; if(!b || b.none || !b.at) return false;
  var at=Date.parse(b.at); if(!isFinite(at)) return false;
  return (Date.now()-at > 36*3600*1000) || (!!b.errorAt && b.errorAt > b.at);
}
function backupWhen_(iso){
  var d=new Date(iso); return shortDay_(d)+', '+('0'+d.getHours()).slice(-2)+':'+('0'+d.getMinutes()).slice(-2);
}
function backupLateText_(){
  return gpT('The nightly backup has not run since {date}.',{date:backupWhen_(S.backup.at)});
}
function backupLineHtml_(){
  var b=S.backup; if(!b) return '';
  var h='<div class="card backupLine" id="backupLine">';
  if(b.none) h+='<span class="rowSub">🗄️ '+esc(t('No backup has run yet — the first one runs tonight at 3:00.'))+'</span>';
  else if(backupLate_()){
    h+='<b class="backupLate">⚠️ '+esc(backupLateText_())+'</b>';
    if(b.lastError) h+='<div class="rowSub">'+esc(gpT('Last error: {msg}',{msg:b.lastError}))+'</div>';
  } else h+='<span class="rowSub">🗄️ '+esc(gpT('Last backup: {date} · {n} items · {days} nights kept',{date:backupWhen_(b.at), n:b.items, days:b.days}))+'</span>';
  return h+'</div>';
}
function adminHtml(){
  var sub = S.adminSub;
  if(sub==='person'){
    var who=(S.adminStaff||[]).filter(function(x){ return x.id===S.adminPersonId; })[0];
    if(S.adminStaff!==null && !who) sub='accounts';
  } else if(sub==='stuone'){ if(!S.adminStuId){ sub='add'; S.addCat='stu'; } }
  else if(sub==='students'){ sub='add'; S.addCat='stu'; }   // students are in Add people now (Dec 2026)
  else if(!ADMIN_SUBS.some(function(x){ return x.id===sub; })) sub='home';
  S.adminSub=sub;
  if(sub==='home') return adminHomeHtml_();
  if(sub==='person') return adminPersonHtml_();
  if(sub==='stuone') return adminStudentHtml_();
  var meta=ADMIN_SUBS.filter(function(x){ return x.id===sub; })[0];
  var h=adminBackHtml_('home', t('Admin'));
  h+='<h2>'+meta.emoji+' '+esc(t(meta.label))+'</h2><p class="sub">'+esc(t(meta.blurb))+'</p>';
  if(sub==='broadcast') return h+adminBroadcastHtml_();
  if(sub==='kpis') return h+adminKpisHtml_();
  if(sub==='approvals') return h+adminApprovalsHtml_();
  if(sub==='students') return h+adminStudentsHtml_();
  if(sub==='mentors') return h+adminMentorsHtml_();
  if(sub==='leave') return h+adminLeaveHtml_();
  if(sub==='portal') return h+adminPortalHtml_();
  if(sub==='merge') return h+adminMergeHtml_();
  if(sub==='loose') return h+adminLooseHtml_();
  if(sub==='use') return h+useViewSegHtml_()+(S.adminUseView==='feat' ? adminFeatHtml_() : adminUseHtml_());
  if(sub==='add') return h+adminAddHtml_();
  if(sub==='uview') return h+uviewHtml_();
  if(sub==='evpage') return h+evAdminHtml_(false);   // the invite QR's page and scans (47-invite.js)   // see the app as someone else would (43-teamapp.js)
  if(sub==='groups') return h+adminGroupsHtml_('link');
  if(sub==='leaving') return h+adminGroupsHtml_('leave');
  if(sub==='board') return h+adminBoardHtml_();
  if(sub==='reminders') return h+adminRemindersHtml_();
  if(sub==='gcal') return h+adminGcalHtml_();
  if(sub==='scorecheck') return h+scHtml_();   // teams/73-scorecheck.js
  if(sub==='problems') return h+apHtml_();   // teams/70-problems.js
  if(sub==='bookaudio') return h+baHtml_();   // the Library read aloud (end of 03-library-org.js)
  return h+adminAccountsHtml_();
}
/* Admin → 🎓 Students (Oct 2026): every student profile, by school — the ones
   made from SR Hospitality and the ones who applied through the portal. Tap one
   for what they have put in (mentor, weekly goals, habits, strengths, Library),
   and "See their app" opens their GP app exactly as they see it, read only
   (S.stuPreview: nothing is sent, nothing saved; leaving reloads the page as
   yourself, back on their profile). Admins only. */
S.adminStu=null; S.adminStuId=null; S.adminStuView=null;
function adminStuStatus_(r){
  return r.linked ? (r.updated ? gpT('Last active {date}',{date:shortDay_(new Date(r.updated))}) : t('Signed up'))
    : r.invite ? t('Invite sent — not joined yet') : t('No account yet');
}
function adminStudentsHtml_(o){
  o=o||{};
  var h=(S.stuRm && !o.admin ? adminStuRemovedHtml_() : '')+(o.admin ? '' : '<div class="card" id="stuNewCard"><div class="goalCardTitle">＋ '+esc(t('Add a student'))+'</div>'+
    '<p class="hint" style="margin:2px 0 6px">'+esc(t('Make their profile, then send the invite: they open it, sign in with Google, and have their own GP app.'))+'</p>'+
    '<div class="btnRow" style="align-items:center"><input type="text" id="stuNewName" maxlength="120" placeholder="'+esc(t('Their full name'))+'" style="flex:1 1 160px;min-width:0">'+
    '<select id="stuNewSchool" aria-label="'+esc(t('School'))+'"><option value="dts">DTS</option><option value="dbs">DBS</option><option value="bcs">BCS</option><option value="sms">SMS</option></select>'+
    '<button type="button" class="btn small" id="stuNewAdd">'+esc(t('Add'))+'</button></div></div>');
  h+='<button type="button" class="btn ghost" id="adminStuSample" style="margin:0 0 6px">👁 '+esc(t('Preview the student app'))+'</button>'+
    '<p class="hint" style="margin:0 0 10px">'+esc(t('A sample student, read only — what a student sees once they join.'))+'</p>'+
    (o.campus && o.campus!=='siemreap' ? '' : '<h3 class="adminStuH">🛏️ '+esc(t('Staying with us now'))+'</h3>'+
    '<p class="looseWhy">'+esc(t('From SR Hospitality’s student bookings. Make each a profile, then send the invite — they sign in with Google and have their own GP app.'))+'</p>'+
    stuStayingHtml_(S.stuList, false));
  h+='<h3 class="adminStuH">🏫 '+esc(t('By school'))+'</h3>';
  var L=S.adminStu;
  if(!L) return h+'<p class="sub">'+esc(t('Loading…'))+'</p>';
  if(!L.ok) return h+'<p class="sub">'+esc(t('Couldn’t load the students — pull down to try again.'))+'</p>';
  var schoolsOf=function(k){ var rows=L.schools[k]||[]; return o.campus ? rows.filter(function(r){ return (r.campus||'siemreap')===o.campus; }) : rows; };   // one campus's (Admin → Add people → Students)
  var keys=(L.order||[]).filter(function(k){ return schoolsOf(k).length; });
  if(!keys.length) return h+'<div class="card"><p class="sub" style="margin:0">'+esc(t('No student profiles yet. Make them above, or they come as students apply through the portal.'))+'</p></div>';
  keys.forEach(function(k){ schoolsOf(k).forEach(stuRowReg_); });
  h+=stuDupesHtml_((L.dupes||[]).filter(function(p){ var A=_stuRows[p.a]; return A && (!o.campus || (A.campus||'siemreap')===o.campus); }), 'admin');
  return h+'<p class="looseWhy">'+esc(t('Tap a student for what they have put in and to see their app.'))+'</p>'+keys.map(function(k){
    var rows=schoolsOf(k), name=k==='other' ? t('No school set') : k.toUpperCase();
    var arch = S.stuArchSchool===k
      ? '<div class="banner" style="margin:8px 0 0">'+esc(gpT('Archive all {n} {school} profiles? Their GP app closes; their portal account stays. HR can bring a profile back.',{n:rows.length, school:name}))+'</div>'+
        '<div class="btnRow"><button class="btn" data-stuarchyes="'+esc(k)+'" style="background:var(--bad);border-color:var(--bad)">'+esc(gpT('Yes, archive {n}',{n:rows.length}))+'</button><button class="btn ghost" id="stuArchNo">'+esc(t('Cancel'))+'</button></div>'
      : '<button class="linkbtn" data-stuarch="'+esc(k)+'" style="width:auto;margin:6px 0 0;padding:4px 0;color:var(--bad)">'+esc(t('School finished? Archive these profiles'))+'</button>';
    return '<div class="card adminStuSchool"><div class="goalCardTitle">'+esc(name)+' <small>· '+rows.length+'</small></div>'+rows.map(function(r){
      var bits=[adminStuStatus_(r)];
      if(r.mentor) bits.push(gpT('Mentor: {name}',{name:r.mentor})+(r.mentorStatus==='pending' ? ' ('+t('asked')+')' : ''));
      if(r.linked) bits.push(gpT('{n} goals this week',{n:r.goalsThisWeek}));
      if(r.login) bits.push(stuLoginLine_(r));
      /* not joined yet: the invite is right here, as on the list of who is staying (one place for students, Nov 2026) */
      var inv = !r.linked && r.invite ? '<span class="stuActs stuRowInv"><button class="btn small ghost" data-stucopy="'+esc(r.invite)+'" data-stuname="'+esc(r.name)+'">'+esc(t('Copy invite'))+'</button>'+
        (navigator.share ? '<button class="btn small" data-stucopy="'+esc(r.invite)+'" data-stuname="'+esc(r.name)+'" data-stushare="1">'+esc(t('Share'))+'</button>' : '')+'</span>' : '';
      return '<div class="adminStuRowWrap"><button type="button" class="adminStuRow" data-adminstu="'+esc(r.candId)+'">'+avatarHtml({ name:r.name }, 'sm')+
        '<span class="stuRowTxt"><b>'+esc(r.name)+'</b><span class="rowSub">'+esc(bits.join(' · '))+'</span></span>'+
        '<span class="accChevron" style="transform:rotate(-90deg)">'+ACC_CHEVRON+'</span></button>'+inv+'</div>';
    }).join('')+arch+'</div>';
  }).join('');
}
function adminStudentHtml_(){
  var h=S.view==='hr' ? '<button class="linkbtn" id="hrStuBack" style="text-align:left;text-decoration:none;padding-left:0">← '+esc(t('Students'))+'</button>' : adminBackHtml_('add', t('Students'));   // back to Admin → Add people → Students (Dec 2026)
  var V=S.adminStuView;
  if(!V || V.id!==S.adminStuId) return h+'<p class="sub">'+esc(t('Loading…'))+'</p>';
  if(!V.ok) return h+'<p class="sub">'+esc(t('Couldn’t load this student.'))+'</p>';
  var r=V.student, b=V.boot;
  h+='<h2>🎓 '+esc(r.name)+'</h2><p class="sub">'+esc([r.school ? r.school.toUpperCase() : '', r.email, adminStuStatus_(r)].filter(Boolean).join(' · '))+'</p>';
  if(!b) return h+stuLoginCardHtml_(r)+'<div class="card"><p class="sub" style="margin:0">'+esc(t('They haven’t joined yet, so there is nothing to see. Set up their sign-in above, or send them their invite.'))+'</p></div>'+stuMergeWithHtml_(r)+adminStuRemoveHtml_(r);
  h+=stuLoginCardHtml_(r);
  h+='<button type="button" class="btn" id="adminStuPreview" style="margin:0 0 14px">👁 '+esc(gpT('See {name}’s app',{name:firstName_(r.name)}))+'</button>';
  var card=function(title, body){ return '<div class="card adminStuCard"><div class="goalCardTitle">'+title+'</div>'+body+'</div>'; };
  var line=function(txt){ return '<p class="sub" style="margin:0">'+esc(txt)+'</p>'; };
  h+=card('🤝 '+esc(t('Mentor')), line(r.mentor ? (r.mentorStatus==='pending' ? gpT('Asked {name} — waiting for them to accept',{name:r.mentor}) : r.mentor) : t('Not chosen yet')));
  /* weekly goals: last week, this week, next week */
  var wk=thisWeek(), yr=thisWeekYear();
  var goals=[[wk-1, t('Last week')], [wk, t('This week')], [wk+1, t('Next week')]].filter(function(x){ return x[0]>=1 && x[0]<=52; }).map(function(x){
    var g=(b.goals||[]).filter(function(r2){ return Number(r2.week)===x[0] && (!r2.year || Number(r2.year)===yr); })[0], items=(g && g.items)||[];
    return '<div class="adminStuWeek"><b>'+esc(x[1])+'</b>'+(items.length ? '<ul>'+items.map(function(it){
      return '<li>'+(it.done ? '✅ ' : '')+esc(it.text)+(it.done || !it.pct ? '' : ' <span class="rowSub">· '+Math.round(it.pct)+'%</span>')+'</li>'; }).join('')+'</ul>'
      : '<span class="rowSub">'+esc(t('No goals'))+'</span>')+'</div>';
  }).join('');
  h+=card('🎯 '+esc(t('Weekly Goals')), goals);
  /* habits: how many of the last 7 days */
  var days=[]; for(var i=0;i<7;i++){ var d=new Date(); d.setDate(d.getDate()-i); days.push(d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)); }
  var habits=(b.habits||[]).map(function(hb){
    var m=habitMeta(hb), n=(b.logs||[]).filter(function(l){ return days.indexOf(l.date)>-1 && didHabit(l, hb.id); }).length;
    return '<div class="adminStuHabit"><span>'+esc(m.icon)+' '+esc(t(m.label))+'</span><span class="rowSub">'+esc(gpT('{n} of the last 7 days',{n:n}))+'</span></div>';
  }).join('');
  h+=card('✅ '+esc(t('Habits')), habits || line(t('No habits yet')));
  /* strengths */
  var P=b.profile||{}, pt=P.personality, gs=P.gstrengths, pn=pt && typeof GP_PTYPES!=='undefined' && GP_PTYPES[pt.type];
  h+=card('🧭 '+esc(t('Strengths')),
    line(t('Personality')+': '+(pt ? (pn ? t(pn.name)+' ('+pt.type+')' : pt.type) : t('Not taken yet')))+
    '<p class="sub" style="margin:6px 0 0">'+esc(t('Top strengths')+': '+(gs && gs.top && gs.top.length ? gs.top.map(function(id){ var x=gpGSById(id); return x ? t(x.name) : id; }).join(', ') : t('Not taken yet')))+'</p>');
  h+=card('📚 '+esc(t('Library')), line(gpT('{n} marked read',{n:r.libRead||0})));
  return h+stuMergeWithHtml_(r)+adminStuRemoveHtml_(r);
}
/* Taking someone out of the student app (Dec 2026, Uriah): staff who joined a school's link with their Gmail got a student account
   and lost their way into the staff app. Admins only: disconnect the account (signed out everywhere, the Gmail free again, the
   profile kept with a new invite) or take them off the school too. Then, when a staff profile has the same name, a one-time
   sign-in link into it (adminSignInLink). S.stuRm = {name, staffMatch, link}. */
function adminStuRemoveHtml_(r){
  if(!S.me || !S.me.isAdmin) return '';
  return '<div class="card adminStuCard" id="stuRemove" style="border-color:var(--bad)"><div class="goalCardTitle">🚪 '+esc(t('Take them out of the student app'))+'</div>'+
    '<p class="sub" style="margin:0 0 8px">'+esc(t('For someone on staff who joined by mistake, or a student who should not be here. Their student account is deleted and every phone signed in with it is signed out; their Gmail is free to connect to their staff account.'))+'</p>'+
    '<div class="btnRow"><button type="button" class="btn ghost" data-sturm="disconnect" data-sturmname="'+esc(r.name)+'">'+esc(t('Disconnect their account'))+'</button>'+
    '<button type="button" class="btn" data-sturm="remove" data-sturmname="'+esc(r.name)+'" style="background:var(--bad);border-color:var(--bad)">'+esc(t('Remove them from the school'))+'</button></div>'+
    '<p class="hint" style="margin:6px 0 0">'+esc(t('Disconnect keeps them on the school’s list with a new invite. Remove also takes them off the school (HR can bring them back).'))+'</p></div>';
}
function adminStuRemovedHtml_(){
  var R=S.stuRm; if(!R) return '';
  var m=R.staffMatch, h='<div class="card" id="stuRemoved"><div class="goalCardTitle">✅ '+esc(gpT('{name} is out of the student app',{name:R.name}))+'</div>'+
    '<p class="sub" style="margin:0 0 8px">'+esc(t('Next time they tap Continue with Google with that Gmail, the app asks to connect it to their staff profile (they sign in once with their username and PIN).'))+'</p>';
  if(m){
    h+='<p class="sub" style="margin:0 0 6px">'+esc(gpT('Staff profile found: {name}. Forgot the PIN? Send them a one-time sign-in link straight into it.',{name:m.name}))+'</p>';
    if(R.link) h+='<input type="text" readonly id="stuRmLink" value="'+esc(R.link)+'" style="width:100%"><div class="btnRow"><button type="button" class="btn small" id="stuRmCopy">'+esc(t('Copy'))+'</button>'+
      (navigator.share ? '<button type="button" class="btn small ghost" id="stuRmShare">'+esc(t('Share'))+'</button>' : '')+'</div>';
    else h+='<button type="button" class="btn small" id="stuRmMake" data-sturmstaff="'+esc(m.id)+'">🔑 '+esc(t('Make a sign-in link'))+'</button>';
  } else h+='<p class="hint" style="margin:0">'+esc(t('No staff profile with the same name on this campus. If they have one, find them in Admin → Accounts to make a sign-in link.'))+'</p>';
  return h+'<div class="btnRow"><button type="button" class="btn small ghost" id="stuRmDone">'+esc(t('Done'))+'</button></div></div>';
}
function bindStuRemove_(){
  document.querySelectorAll('[data-sturm]').forEach(function(b){ b.onclick=function(){
    var mode=b.getAttribute('data-sturm'), nm=b.getAttribute('data-sturmname')||'';
    if(!gpAsk_(mode==='remove' ? gpT('Remove {name} from the school and sign them out of the student app?',{name:nm}) : gpT('Disconnect {name}’s student account? They are signed out on every phone.',{name:nm}))) return;
    b.disabled=true;
    run('adminRemoveStudent',[S.auth.user,S.auth.pin,S.adminStuId,mode],function(d){
      b.disabled=false;
      if(!d || !d.ok){ showMsg(d && d.err==='not_student_account' ? t('That account is not a student account — nothing was changed') : t('Could not save')); return; }
      S.adminStu=d; S.stuList=null; S.stuRm={ name:nm, staffMatch:d.staffMatch||null, link:'' };
      S.adminStuView=null; if(S.view==='hr') S.hrStuOne=false; else S.adminSub='add';
      showMsg(mode==='remove' ? t('Removed') : t('Disconnected')); render(); window.scrollTo(0,0);
    }, function(){ b.disabled=false; showMsg(t('Connection problem — try again.')); });
  }; });
  var mk=document.getElementById('stuRmMake');
  if(mk) mk.onclick=function(){ mk.disabled=true;
    run('adminSignInLink',[S.auth.user,S.auth.pin,mk.getAttribute('data-sturmstaff')],function(d){ mk.disabled=false;
      if(d && d.ok && d.token){ S.stuRm.link=addpAppUrl_()+'?signin='+d.token; render(); } else showMsg(t('Could not make the link')); },
      function(){ mk.disabled=false; showMsg(t('Connection problem — try again.')); }); };
  var cp=document.getElementById('stuRmCopy'); if(cp) cp.onclick=function(){ gpCopyText_(S.stuRm.link); showMsg(t('Copied')); };
  var sh=document.getElementById('stuRmShare'); if(sh) sh.onclick=function(){ try { navigator.share({ url:S.stuRm.link }); } catch(e){} };
  var dn=document.getElementById('stuRmDone'); if(dn) dn.onclick=function(){ S.stuRm=null; render(); };
}
function stuPreviewEnter_(sample){
  var V=sample ? stuSampleView_() : S.adminStuView; if(!V || !V.boot) return;
  try { sessionStorage.setItem('gp-stu-back', V.student.candId); } catch(e){}
  stuPreviewApply_({ name:V.student.name, candId:V.student.candId }, V.boot);
}
/* Draw a student app read only from a boot: one student's (studentAdminView) or a whole school's (schoolAppView). `school` stays while
   switching between the class and one student; keep=true redraws in place (a refresh) instead of going to My Home. */
function stuPreviewApply_(meta, b, keep){
  var school=meta.school || (S.stuPreview && !meta.leave ? S.stuPreview.school : null) || null;
  S.stuPreview={ name:meta.name, candId:meta.candId||'', libRead:b.libRead||{}, school:school, at:Date.now() };
  S.student=true; S.bellOpen=false; S.menuOpen=false;
  try { document.body.classList.add('studentMode'); } catch(e){}
  S.me=b.staff; S.profile=b.profile||{};
  S.roster=b.roster||[]; S.logs=b.logs||[]; S.habits=b.habits||[]; S.goals=b.goals||[];
  S.checkins=[]; S.mentees=[]; S.mentorRequests=[]; S.stuMentor=null; S.smartGoals=[]; S.tasks=[]; S.oneOnOnes=[]; S.broadcasts=[];
  S.reqDocs=[]; S.required=null; S.supSum=null; S.p3Glance=null;
  S.sched=(b.schedules && b.schedules.ok) ? b.schedules : null;
  S.classmates=b.classmates||null;
  if(!keep){ S.view='week'; render(); window.scrollTo(0,0); } else render();
  stuLiveTick_();
}
function stuPreviewExit_(){ location.reload(); }
/* A school's student app, live (Dec 2026, Andrew: "as admin, be able to see the live data view of the student view of the school") */
function stuSchoolViewOpen_(campus, key, btn, fromMm){
  if(btn) btn.disabled=true;
  run('schoolAppView',[S.auth.user,S.auth.pin,campus,key],function(d){ if(btn) btn.disabled=false;
    if(!d || !d.ok || !d.boot){ showMsg(d && d.err==='not_authorized' ? t('Only this school’s staff can see its students.') : t('Could not open the student app')); return; }
    try { if(fromMm){ sessionStorage.removeItem('gp-stu-back'); sessionStorage.setItem('gp-stu-back-mm', fromMm); } else sessionStorage.setItem('gp-stu-back', 'school:'+campus); } catch(e){}
    stuPreviewApply_({ name:d.label, candId:'', school:{ campus:d.campus, key:d.key, label:d.label, students:d.students||[] } }, d.boot);
  }, function(){ if(btn) btn.disabled=false; showMsg(t('Could not open the student app')); });
}
/* the same view again, with what is true now: ↻, the app coming back to the front, and every minute while it is open */
function stuPreviewRefresh_(quiet){
  var P=S.stuPreview; if(!P || P.candId==='sample' || S.stuPreviewBusy) return;
  S.stuPreviewBusy=true; if(!quiet){ var r=document.getElementById('stuPreviewRefresh'); if(r){ r.disabled=true; r.textContent=t('Updating…'); } }
  var done=function(){ S.stuPreviewBusy=false; };
  if(P.candId) run('studentAdminView',[S.auth.user,S.auth.pin,P.candId],function(d){ done(); if(!S.stuPreview || S.stuPreview.candId!==P.candId) return;
      if(d && d.ok && d.boot) stuPreviewApply_({ name:d.student.name, candId:P.candId }, d.boot, true); else if(!quiet) render(); }, function(){ done(); if(!quiet) render(); });
  else if(P.school) run('schoolAppView',[S.auth.user,S.auth.pin,P.school.campus,P.school.key],function(d){ done(); if(!S.stuPreview || S.stuPreview.candId) return;
      if(d && d.ok && d.boot){ P.school.students=d.students||[]; stuPreviewApply_({ name:d.label, candId:'' }, d.boot, true); } else if(!quiet) render(); }, function(){ done(); if(!quiet) render(); });
  else done();
}
function stuLiveTick_(){
  if(window._stuLive) return;
  window._stuLive=setInterval(function(){ if(S.stuPreview && !document.hidden) stuPreviewRefresh_(true); }, 60000);
  document.addEventListener('visibilitychange', function(){ if(!document.hidden && S.stuPreview) stuPreviewRefresh_(true); });
}
function stuPreviewSwitch_(candId){
  var P=S.stuPreview; if(!P || !P.school) return;
  if(!candId){ run('schoolAppView',[S.auth.user,S.auth.pin,P.school.campus,P.school.key],function(d){ if(d && d.ok && d.boot){ P.school.students=d.students||[]; stuPreviewApply_({ name:d.label, candId:'' }, d.boot); } else showMsg(t('Could not open the student app')); },
    function(){ showMsg(t('Could not open the student app')); }); return; }
  run('studentAdminView',[S.auth.user,S.auth.pin,candId],function(d){ if(d && d.ok && d.boot) stuPreviewApply_({ name:d.student.name, candId:candId }, d.boot); else showMsg(t('Could not open their app')); },
    function(){ showMsg(t('Could not open their app')); });
}
function bindStuPreviewBar_(){
  var r=document.getElementById('stuPreviewRefresh'); if(r) r.onclick=function(){ gpTap(); stuPreviewRefresh_(false); };
  var a=document.getElementById('stuPreviewAs'); if(a) a.onchange=function(){ gpTap(); stuPreviewSwitch_(a.value); };
}
/* A made-up student (Oct 2026, Uriah: "see the student app before any student has joined"): the
   student app with nothing in it yet — the mentors they would choose from (Leadership Development
   here), this week's schedules, the Library — read only, exactly like looking at a real one. */
function stuSampleView_(){
  var LD='Leadership Development';
  var mentors=(S.roster||[]).filter(function(p){ return p.dept===LD && !p.applicant; })
    .map(function(p){ return { id:p.id, name:p.name, photo:p.photo||'', dept:p.dept, ministry:p.ministry||'', campus:p.campus, role:p.role||'' }; });
  return { student:{ name:t('Sample Student'), candId:'sample' }, boot:{ ok:true, student:true,
    staff:{ id:'sample-student', name:t('Sample Student'), username:'', campus:S.me.campus, dept:'', ministry:'', role:'Student', photo:'', mentorId:'', mentorStatus:'', student:true, school:'dts', isAdmin:false },
    profile:{ email:'', mentorStatus:'', sex:'', personality:null, gstrengths:null }, roster:mentors, logs:[],
    habits:[{ id:'bible', mentorVisible:true },{ id:'quietTime', mentorVisible:true },{ id:'workout', mentorVisible:true }], goals:[],
    schedules:S.sched && S.sched.ok ? S.sched : null, libRead:{} } };
}
function stuPreviewBarHtml_(){
  var P=S.stuPreview, live=P.candId!=='sample', sc=P.school;
  var msg = sc && !P.candId ? gpT('{school} as its students see it — live, read only',{school:sc.label}) : live ? gpT('Viewing {name}’s app — live, read only',{name:P.name}) : gpT('Viewing {name}’s app — read only',{name:P.name});
  var as = sc ? '<label class="stuPvAs"><span>'+esc(t('See it as'))+'</span><select id="stuPreviewAs"><option value="">'+esc(gpT('The class · {school}',{school:sc.label}))+'</option>'+
    (sc.students||[]).map(function(x){ return '<option value="'+esc(x.candId)+'"'+(x.candId===P.candId?' selected':'')+'>'+esc(x.name)+'</option>'; }).join('')+'</select></label>' : '';
  var mm=false; try { mm=!!sessionStorage.getItem('gp-stu-back-mm'); } catch(e){}
  return '<div class="stuPreviewBar"><span>👁 '+esc(msg)+'</span>'+as+
    '<span class="stuPvBtns">'+(live ? '<button type="button" class="btn small ghost" id="stuPreviewRefresh">↻ '+esc(t('Refresh'))+'</button>' : '')+
    '<button type="button" class="btn small" id="stuPreviewExit">'+esc(mm ? t('Back to My Ministry') : t('Back to Admin'))+'</button></span></div>';
}
function adminHomeHtml_(){
  var list=S.adminStaff, loading=list===null;
  var pendingN = loading ? null : list.filter(function(x){ return (!x.active && !x.archived) || (x.active && x.cltRequest); }).length;   // archived ≠ waiting
  var activeN = loading ? null : list.filter(function(x){ return x.active; }).length;
  var noMentorN = loading ? null : list.filter(function(x2){ return x2.active && !x2.archived && !x2.mentorId; }).length;
  var waitingN = S.adminLeave ? S.adminLeave.trips.filter(function(tr){ return (tr.status==='pending'||tr.status==='noted') && tr.active; }).length : null;
  var h=adminBackHtml_('week', t('My Home'));
  h+='<h2>'+esc(t('Admin'))+'</h2>';
  /* what is waiting on an admin, first — only when there is something */
  var due=[];
  if(pendingN) due.push('<button class="adminDue hot" data-adminsub="approvals">✅ '+esc(gpT('{n} waiting for approval',{n:pendingN}))+'</button>');
  if(S.appRep && (S.appRep.open||[]).length) due.push('<button class="adminDue hot" data-adminsub="problems">🛠️ '+esc(ap_('dueN',{n:S.appRep.open.length}))+'</button>');
  if(waitingN) due.push('<button class="adminDue" data-adminsub="leave">🗓️ '+esc(gpT('{n} leave requests waiting',{n:waitingN}))+'</button>');
  h+=due.length ? '<div class="adminDueRow" id="adminDue">'+due.join('')+'</div>' : (loading ? '' : '<p class="sub" id="adminDue">✨ '+esc(t('Nothing is waiting on you.'))+'</p>');
  h+=adminCampusMeHtml_();
  ADMIN_SECS.forEach(function(sec){
    var subs=ADMIN_SUBS.filter(function(x){ return x.sec===sec.id; });
    h+='<h3 class="adminSecHead">'+esc(t(sec.label))+'</h3><div class="card adminMenu adminSec" data-adminsec="'+sec.id+'">'+subs.map(function(x){
      var badge = x.id==='approvals' ? pendingN : x.id==='accounts' ? activeN : x.id==='mentors' ? noMentorN : x.id==='leave' ? waitingN : null;
      var badgeHtml = badge===null ? (loading && (x.id==='approvals'||x.id==='accounts'||x.id==='mentors') ? '<span class="adminBadge">…</span>' : '')
        : '<span class="adminBadge'+((x.id==='approvals'||x.id==='leave')&&badge?' hot':'')+'">'+badge+'</span>';
      return '<button class="adminMenuCard" data-adminsub="'+x.id+'"><span class="adminMenuEmoji">'+x.emoji+'</span>'+
        '<span class="adminMenuText"><b>'+esc(t(x.label))+'</b><span class="rowSub">'+esc(t(x.blurb))+'</span></span>'+badgeHtml+
        '<span class="accChevron" style="transform:rotate(-90deg)">'+ACC_CHEVRON+'</span></button>';
    }).join('')+'</div>';
  });
  h+=backupLineHtml_();
  return h;
}
/* Your campus: an admin switches the app between Siem Reap and Poipet in one tap (Dec 2026, Andrew: "as admin, make a toggle
   where you can switch from siem reap to poipet. Put it in the admin setting"). It is the admin's own profile campus
   (adminUpdateStaff on themselves), so everything the server works out for "my campus" follows — My Ministry, Base, Team,
   Who's here, the leadership tabs — then the app opens again on Admin. */
/* Admin → 📍 Your campus, view only (Dec 2026, Andrew: "don't physically move that person into that campus … just like an eye
   into it"). The switch remembers the campus being looked at on this phone (gp-view-campus, for this person), run() sends it
   with every call, and the server treats the admin as on that campus for that call only — their profile's campus never
   changes, so they still count in their own campus. A bar on every page says so, with the way back. */
function gpViewCampus_(){
  try { var v=JSON.parse(lsGet('gp-view-campus')||'null'); return v && S.auth && S.auth.user && v.u===S.auth.user && /^[a-z]{2,20}$/.test(v.c||'') ? v.c : ''; } catch(e){ return ''; }
}
function gpHomeCampus_(){ return (S.me && (S.me.homeCampus || S.me.campus)) || ''; }
function gpViewSwitch_(c){
  if(!S.me) return;
  if(!c || c===gpHomeCampus_()) lsDel('gp-view-campus'); else lsSet('gp-view-campus', JSON.stringify({ u:S.auth.user, c:c }));
  lsDel(GP_BOOT_CACHE); if(typeof gpKeepDrop_==='function') gpKeepDrop_('');
  try { sessionStorage.setItem('gp-resume', S.view==='admin' ? 'admin' : 'week'); } catch(e){}
  location.reload();
}
function adminCampusMeHtml_(){
  var cur=(S.me && S.me.campus) || '', home=gpHomeCampus_();
  return '<div class="card adminCampusMe" id="adminCampusMe"><div class="goalCardTitle">👁 '+esc(t('Look at a campus'))+'</div>'+
    '<p class="sub" style="margin:2px 0 8px">'+esc(t('See the app as the other campus sees it: My Ministry, Base, Team and the rest. Only a view — your profile stays where it is, and you still count in your own campus.'))+'</p>'+
    addCampusTabsHtml_('data-admincampusme', cur)+
    '<p class="hint" id="adminHomeCampus" style="margin:8px 0 0">'+esc(gpT('Your campus: {campus}',{campus:t(campusName(home))}))+' · '+esc(t('to change it, edit your own account under Accounts'))+'</p></div>';
}
function bindAdminCampusMe_(){
  document.querySelectorAll('[data-admincampusme]').forEach(function(b){ b.onclick=function(){
    var c=b.getAttribute('data-admincampusme');
    if(!S.me || c===S.me.campus) return;
    gpTap(); gpViewSwitch_(c);
  }; });
}
/* the bar on every page while an admin is looking at another campus */
function gpViewBar_(){
  var m=document.getElementById('main'), old=document.getElementById('viewBar');
  if(old) old.remove();
  if(!m || !S.me || !S.me.homeCampus || S.me.homeCampus===S.me.campus) return;
  var bar=document.createElement('div'); bar.id='viewBar'; bar.className='betaBar viewBar';
  bar.innerHTML='<span>👁 '+esc(gpT('Looking at {campus}',{campus:t(campusName(S.me.campus))}))+'</span><button class="linkbtn inline" id="viewBarBack">'+esc(gpT('Back to {campus}',{campus:t(campusName(S.me.homeCampus))}))+'</button>';
  m.insertBefore(bar, m.firstChild);
  document.getElementById('viewBarBack').onclick=function(){ gpTap(); gpViewSwitch_(''); };
}
/* Admin → Loose ends: the small gaps that quietly make the base's totals wrong,
   one campus at a time, each with who or what to tap. Built here from
   adminLooseEnds' facts and taxonomy.js's structure (the server has no copy of
   it): ministries with nobody set to enter numbers (or someone no longer
   active), ministries with no numbers for three weeks or more, people who have
   not opened the app in 30 days (once 30 days of counting exist), people with
   no department or ministry, people with no mentor, and this quarter's
   rocks nobody has updated in 30 days (until Nov 2026: objectives). Reloaded each visit. */
S.adminLoose=null; S.adminLooseLoading=false;
var LOOSE_SHOW = 5;   // a long list shows its first five; the rest fold away
function looseDays_(a, b){ return Math.round((Date.parse(a+'T00:00:00Z')-Date.parse(b+'T00:00:00Z'))/864e5); }
function looseAddDays_(d, n){ var x=new Date(Date.parse(d+'T00:00:00Z')+n*864e5); return shortDay_(new Date(x.getUTCFullYear(), x.getUTCMonth(), x.getUTCDate())); }
function looseDay_(d){ var x=new Date(d+'T00:00:00'); return shortDay_(x); }
function loosePersonBtn_(x, sub){
  return '<button class="linkbtn" style="width:auto;margin:0;padding:6px 0;text-align:left" data-adminperson="'+esc(x.id)+'">'+esc(x.name)+'</button>'+
    (sub ? ' <span class="rowSub">· '+esc(sub)+'</span>' : '');
}
function looseSection_(emoji, title, why, rows, extra){
  /* rows === null: not countable yet — no badge, no "Nothing here", just the note in extra */
  var h='<div class="card looseCard"><div class="goalCardTitle">'+emoji+' '+esc(title)+(rows===null ? '' : rows.length ? ' <span class="adminBadge hot">'+rows.length+'</span>' : ' <span class="adminBadge">0</span>')+'</div>'+
    '<p class="looseWhy">'+esc(why)+'</p>';
  if(rows===null) {}
  else if(rows.length){
    var row=function(r){ return '<div class="looseRow">'+r+'</div>'; };
    h+=rows.slice(0, LOOSE_SHOW).map(row).join('');
    if(rows.length>LOOSE_SHOW) h+='<details class="looseMore"><summary>'+esc(gpT('Show all {n}',{n:rows.length}))+'</summary>'+rows.slice(LOOSE_SHOW).map(row).join('')+'</details>';
  }
  else h+='<div class="rowSub">✓ '+esc(t('Nothing here'))+'</div>';
  return h+(extra||'')+'</div>';
}
/* ---- Admin → App use (Nov 2026, Andrew: "data on our staff team who uses the app consistently") ----
   One campus at a time (adminAppUse): how many use it most days, some days, a few times, or not at all in
   the last 30 days; then each person with their days in the last 30 as a row of dots, the last 7, and the
   last day; a band chip narrows the list; Download (CSV). Only dates — never what anyone did. */
var USE_BANDS=[
  { id:'most', label:'Most days', hint:'15 or more of the last 30 days', test:function(n){ return n>=15; } },
  { id:'some', label:'Some days', hint:'5 to 14 days', test:function(n){ return n>=5 && n<15; } },
  { id:'few', label:'A few times', hint:'1 to 4 days', test:function(n){ return n>=1 && n<5; } },
  { id:'none', label:'Not in 30 days', hint:'Hasn’t used it in the last 30 days', test:function(n){ return n===0; } }
];
function useBandOf_(n){ for(var i=0;i<USE_BANDS.length;i++) if(USE_BANDS[i].test(n)) return USE_BANDS[i].id; return 'none'; }
/* "3 h 20 min" / "45 min" / "under a minute" / "—" */
function useTimeWord_(secs){
  var m=Math.round((secs||0)/60);
  if(!secs) return '—';
  if(m<1) return t('under a minute');
  if(m<60) return gpT('{m} min',{m:m});
  var hh=Math.floor(m/60), mm=m%60;
  return mm ? gpT('{h} h {m} min',{h:hh, m:mm}) : gpT('{h} h',{h:hh});
}
function adminUseHtml_(){
  var C = CAMPUSES.some(function(c){ return c.id===S.adminCampusTab; }) ? S.adminCampusTab : S.me.campus;
  S.adminCampusTab=C;
  S.adminUse=S.adminUse||{};
  var h='<div class="deptChips">'+CAMPUSES.map(function(c){
    return '<button class="deptChip'+(c.id===C?' on':'')+'" data-admincampustab="'+esc(c.id)+'">'+esc(c.short)+'</button>';
  }).join('')+'</div>';
  var U=S.adminUse[C];
  if(!U) return h+'<p class="sub">'+esc(t('Loading…'))+'</p>';
  if(!U.ok) return h+'<div class="card"><p class="sub" style="margin:0">'+esc(t('Couldn’t load this — pull down to try again.'))+'</p><button class="btn small ghost" id="adminUseRetry">'+esc(t('Try again'))+'</button></div>';
  var byTime=S.adminUseSort==='time';
  var P=(U.people||[]).slice().sort(function(a,b){ return (byTime ? (b.secs30||0)-(a.secs30||0) : 0) || b.d30-a.d30 || (b.last>a.last ? 1 : b.last<a.last ? -1 : 0) || String(a.name).localeCompare(String(b.name)); });
  var count={}; USE_BANDS.forEach(function(b){ count[b.id]=0; }); P.forEach(function(x){ count[useBandOf_(x.d30)]++; });
  var band=S.adminUseBand && count[S.adminUseBand]!==undefined ? S.adminUseBand : '';
  var avg=P.length ? Math.round(P.reduce(function(a,x){ return a+x.d30; }, 0)/P.length*10)/10 : 0;
  h+='<div class="useTiles" id="adminUseTiles">'+USE_BANDS.map(function(b){
    return '<button class="useTile use-'+b.id+(band===b.id?' on':'')+'" data-useband="'+b.id+'"><b>'+count[b.id]+'</b><span>'+esc(t(b.label))+'</span><small>'+esc(t(b.hint))+'</small></button>';
  }).join('')+'</div>';
  h+='<p class="hint" id="adminUseAvg" style="margin:6px 0 4px">'+esc(gpT('{n} staff · on average {avg} of the last 30 days',{n:P.length, avg:avg}))+'</p>';
  var totSecs=P.reduce(function(a,x){ return a+(x.secs30||0); }, 0), timers=P.filter(function(x){ return x.secs30>0; }).length;
  h+='<p class="hint" id="adminUseTime" style="margin:0 0 6px">⏱ '+esc(gpT('{time} in the app in the last 30 days, all together',{time:useTimeWord_(totSecs)}))+
    (timers ? ' · '+esc(gpT('{time} each on average',{time:useTimeWord_(totSecs/timers)})) : '')+'</p>';
  h+='<div class="seg useSort" id="adminUseSort"><button class="'+(byTime?'':'on')+'" data-usesort="days">'+esc(t('By days used'))+'</button><button class="'+(byTime?'on':'')+'" data-usesort="time">'+esc(t('By time in the app'))+'</button></div>';
  /* the history of days opened only began when this page did — say so while it is under 30 days old */
  var fromWord=function(iso){ return iso ? new Date(iso+'T00:00:00').toLocaleDateString(LANG==='km'?'km-KH':'en-GB', { day:'numeric', month:'short', year:'numeric' }) : ''; };
  if(!U.daysFrom || U.daysFrom>U.from30) h+='<p class="hint useNote" id="adminUseNote">ℹ️ '+esc(gpT('The app keeps every day someone opens it from {date}. Before that it can only count the days they saved something — a habit, their weekly goals, a ministry’s numbers or a GP Task — so earlier days may be missing. The numbers fill in over the next 30 days.',{date:fromWord(U.daysFrom || U.today)}))+'</p>';
  if(!U.timeFrom || U.timeFrom>U.from30) h+='<p class="hint useNote" id="adminUseTimeNote">ℹ️ '+esc(gpT('Time in the app is counted from {date}: the minutes the app is open and being used, once a phone has the update. It fills in over the next 30 days.',{date:fromWord(U.timeFrom || U.today)}))+'</p>';
  if(band) h+='<p class="hint" style="margin:4px 0"><button class="linkbtn inline" id="adminUseAll">'+esc(t('Show everyone'))+'</button></p>';
  var shown=P.filter(function(x){ return !band || useBandOf_(x.d30)===band; });
  var dayList=[]; for(var i=29;i>=0;i--){ var d=new Date(U.today+'T00:00:00'); d.setDate(d.getDate()-i); dayList.push(d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)); }
  h+='<div class="card adminList useList" id="adminUseList">'+(shown.length ? shown.map(function(x){
    var on={}; (x.days||[]).forEach(function(d){ on[d]=1; });
    return '<div class="useRow" data-userow="'+esc(x.id)+'"><button class="adminRow" data-adminperson="'+esc(x.id)+'">'+avatarHtml(x,'sm')+
      '<span class="adminRowText"><span class="rowName">'+esc(x.name)+'</span><span class="rowSub">'+esc([t(x.ministry||x.dept||''), x.last ? gpT('last used {date}',{date:fromWord(x.last)}) : t('not used yet')].filter(Boolean).join(' · '))+'</span>'+
      '<span class="useDots" aria-hidden="true">'+dayList.map(function(d){ return '<i'+(on[d]?' class="on"':'')+'></i>'; }).join('')+'</span></span>'+
      '<span class="useNum use-'+useBandOf_(x.d30)+'"><b>'+x.d30+'</b><small>'+esc(t('of 30 days'))+'</small><small>'+esc(gpT('{n} this week',{n:x.d7}))+'</small><small class="useTime">⏱ '+esc(useTimeWord_(x.secs30||0))+'</small></span></button></div>';
  }).join('') : '<p class="sub" style="margin:0">'+esc(t('Nobody here.'))+'</p>')+'</div>';
  h+='<p class="hint" style="margin:6px 0">'+esc(t('Only which days someone used the app and for how long — never what they did in it.'))+'</p>';
  h+='<button class="btn small ghost" id="adminUseCsv">⬇ '+esc(t('Download (CSV)'))+'</button>';
  return h;
}
function adminLooseHtml_(){
  var L=S.adminLoose;
  if(L===null || S.adminStaff===null) return '<p class="sub">'+esc(t('Loading…'))+'</p>';
  if(!L.ok) return '<div class="card"><p class="sub" style="margin:0">'+esc(t('Couldn’t load this — pull down to try again.'))+'</p></div>';
  var C = CAMPUSES.some(function(c){ return c.id===S.adminCampusTab; }) ? S.adminCampusTab : S.me.campus;
  S.adminCampusTab=C;
  var h='<div class="deptChips">'+CAMPUSES.map(function(c){
    return '<button class="deptChip'+(c.id===C?' on':'')+'" data-admincampustab="'+esc(c.id)+'">'+esc(c.short)+'</button>';
  }).join('')+'</div>';
  var staff=(S.adminStaff||[]).filter(function(x){ return x.campus===C && x.active && !x.archived; });
  var byId={}; (S.adminStaff||[]).forEach(function(x){ byId[x.id]=x; });
  var mine = C===S.me.campus;
  var minBtn=function(dept, min){
    var label=esc(t(min))+' <span class="rowSub">· '+esc(t(dept))+'</span>';
    return mine ? '<button class="linkbtn" style="width:auto;margin:0;padding:6px 0;text-align:left" data-gonumbers="'+esc(dept+'|'+min)+'">'+esc(t(min))+'</button> <span class="rowSub">· '+esc(t(dept))+'</span>' : label;
  };
  var D=(typeof getDepartments==='function') ? getDepartments(C) : {};
  var mins=[]; Object.keys(D).forEach(function(dept){ if(dept===BL_DEPT) return; Object.keys(D[dept]).forEach(function(m){ if(!numbersExempt_(dept, m)) mins.push({dept:dept, min:m}); }); });
  var total=0, out='';

  // 1. nobody set to enter the numbers
  var r1=[];
  mins.forEach(function(x){
    var p=L.people[C+'|'+x.dept+'|'+x.min];
    var gone=function(id){ var who=byId[id]; return id && (!who || !who.active || who.archived) ? (who ? who.name : t('someone')) : ''; };
    if(p && p.main){
      var g=gone(p.main) || gone(p.backup);
      if(g) r1.push(minBtn(x.dept, x.min)+'<div class="rowSub">'+esc(gpT('{name} is set to enter these but is no longer active',{name:g}))+'</div>');
      return;
    }
    var leads=staff.filter(function(s2){ return (s2.leads||[]).indexOf(x.dept+'|'+x.min)>-1; });
    r1.push(minBtn(x.dept, x.min)+'<div class="rowSub">'+esc(leads.length ? gpT('nobody set — {name} covers it as its leader',{name:leads[0].name}) : t('nobody set, and no leader to cover it'))+'</div>');
  });
  out+=looseSection_('👤', t('Nobody set to enter the numbers'), t('Each ministry needs a main person for its Friday numbers. Open the ministry and choose one.'), r1);
  total+=r1.length;

  // 2. no numbers for three weeks or more
  var r2=[];
  if(L.week>3) mins.forEach(function(x){
    var lw=L.lastWeek[C+'|'+x.dept+'|'+x.min];
    if(lw && lw>=L.week-2) return;
    r2.push(minBtn(x.dept, x.min)+'<div class="rowSub">'+esc(lw ? gpT('last numbers: week {wk}',{wk:lw}) : t('no numbers yet this year'))+'</div>');
  });
  out+=looseSection_('📉', t('No numbers for three weeks or more'), t('The base’s totals are missing these ministries.'), r2);
  total+=r2.length;

  // 3. not opened in 30 days
  var r3=[], extra='';
  var counted = L.seenSince && looseDays_(L.today, L.seenSince)>=30;
  if(counted){
    staff.forEach(function(x){
      var d=L.seen[x.id];
      if(d && looseDays_(L.today, d)<30) return;
      r3.push(loosePersonBtn_(x, d ? gpT('last opened {date}',{date:looseDay_(d)}) : gpT('not since {date}',{date:looseDay_(L.seenSince)})));
    });
  } else {
    extra='<div class="rowSub" style="margin-top:6px">'+esc(L.seenSince ? gpT('Counting since {date} — this fills in from {date2}.',{date:looseDay_(L.seenSince), date2:looseAddDays_(L.seenSince, 30)}) : t('Counting starts the next time someone opens the app.'))+'</div>';
  }
  out+=looseSection_('💤', t('Not opened the app in 30 days'), t('They may have a new phone, a forgotten PIN, or have left.'), counted ? r3 : null, counted ? '' : extra);
  total+=r3.length;

  // 4. no department or ministry
  var r4=staff.filter(function(x){ return !x.gpHome && (!x.dept || !x.ministry); }).map(function(x){ return loosePersonBtn_(x, !x.dept ? t('no department') : t('no ministry')); });
  out+=looseSection_('🧭', t('No department or ministry'), t('Their numbers and check-ins count for nobody until this is set.'), r4);
  total+=r4.length;

  // 5. no mentor (the Mentors page has the detail)
  var r5=staff.filter(function(x){ return !x.mentorId; }).map(function(x){ return loosePersonBtn_(x, ''); });
  out+=looseSection_('🤝', t('No mentor'), t('Everyone should have someone walking with them.'), r5,
    r5.length ? '<button class="linkbtn" style="width:auto;margin-top:6px" data-adminsub="mentors">'+esc(t('Open Mentors'))+'</button>' : '');
  total+=r5.length;

  // 6. this quarter's rocks nobody has updated in 30 days (done ones are finished, not forgotten)
  var r6=(L.rocks||[]).filter(function(o){
    return o.campus===C && (!o.updated || looseDays_(L.today, o.updated.slice(0,10))>=30);
  }).map(function(o){ return esc(o.title)+'<div class="rowSub">'+esc(t(o.dept))+(o.ministry ? ' › '+esc(t(o.ministry)) : '')+' · '+esc(o.updated ? gpT('last updated {date}',{date:looseDay_(o.updated.slice(0,10))}) : t('never updated'))+'</div>'; });
  out+=looseSection_('🪨', gpT('Q{q} rocks nobody has updated in 30 days',{q:L.quarter}), t('A rock should be looked at every week: on track, off track or done.'), r6);
  total+=r6.length;

  // 7. the YWAM GP structure: Campus Directors with no International / National, and empty YWAM GP places
  var r7=staff.filter(function(x){ return x.dept===BL_DEPT && x.ministry==='Campus Director' && !x.cdKind; })
    .map(function(x){ return loosePersonBtn_(x, t('Campus Director — International or National not chosen yet')); });
  /* a campus with no International or no National Campus Director (the last one may have moved to YWAM GP) */
  [['international','International Campus Director'],['national','National Campus Director']].forEach(function(k){
    var has=staff.some(function(x){ return x.dept===BL_DEPT && x.ministry==='Campus Director' && x.cdKind===k[0]; });
    if(!has) r7.push('<span data-loosecd="'+k[0]+'">'+esc(t(k[1]))+'</span><div class="rowSub">'+esc(t('nobody yet — on their account, set Department to Campus Leadership, Main ministry to Campus Director, and choose which one'))+'</div>');
  });
  gpRolesAll_().forEach(function(r){
    var held=(S.adminStaff||[]).some(function(x){ return x.active && !x.archived && (x.gpRoles||[x.gpRole]).indexOf(r[0])>-1; });
    if(!held) r7.push(esc(r[1])+'<div class="rowSub">'+esc(t('nobody yet — tick it on their account under Positions'))+'</div>');
  });
  out+=looseSection_('🌏', t('The YWAM GP structure isn’t filled in'), t('So the charts, the YWAM GP page and the board see the real picture.'), r7);
  total+=r7.length;

  h+='<p class="sub" style="margin:10px 0">'+esc(total ? gpT('{n} loose ends at {campus}',{n:total, campus:campusName(C)}) : gpT('Nothing loose at {campus}',{campus:campusName(C)}))+'</p>';
  return h+out;
}
/* Admin → Arrivals & departures. A new school or team: pick where they are
   joining and share one sign-up link (gpInviteLink_) — everyone makes their own
   profile, PIN and all. Leaving: tick several people (search, then "Select all
   shown") and archive them in one go (hrArchiveMany), with the date and why, same
   as HR's archive; HR can bring anyone back one at a time. */
S.grp={ campus:'', dept:'', ministry:'', q:'', pick:{}, at:'', reason:'', confirm:false, busy:false };
/* Admin → Invite staff (Nov 2026, Andrew: "if I want to invite someone … the invite link will be already
   pre-approved by the admin"). A link for a campus (and, if wanted, a department and ministry), for one person or a
   group, for a few days: whoever opens it signs up with Google and a name and is in at once — no waiting — then the
   setup steps start from that place. api.js adminMakeInvite / adminListInvites / adminInviteOff; the token is shown
   once, here, and kept only as a hash. */
var INVITE_USES=[[1,'One person'],[10,'A group (up to 10)'],[30,'A big group (up to 30)']], INVITE_DAYS=[3,7,14,30];
function gpInviteTokenLink_(tok){ return location.origin+location.pathname.replace(/[^\/]*$/, '')+'teams.html?reg=1&invite='+tok; }
function inviteWhere_(x){ return [x.ministry ? t(x.ministry) : '', x.dept ? t(x.dept) : '', campusName(x.campus)].filter(Boolean).join(' · '); }
function adminInviteHtml_(G, depts, mins){
  if(!G.uses) G.uses=1; if(!G.days) G.days=7;
  if(!G.invites && !G.invLoading){ G.invLoading=true;
    run('adminListInvites',[S.auth.user,S.auth.pin],function(d){ G.invLoading=false; G.invites=(d && d.ok) ? d.invites : []; if(S.view==='admin' && S.adminSub==='groups') render(); }); }
  var h='<div class="card" id="invForm"><div class="goalCardTitle">✉️ '+esc(t('Invite new staff'))+'</div>'+
    '<p class="looseWhy">'+esc(t('Make a link and send it on WhatsApp or Telegram. Whoever opens it signs up with Google and their name, and is in straight away — no waiting for approval. Then the app asks them a few short questions.'))+'</p>'+
    '<label class="f">'+esc(t('Campus'))+'</label><select id="grpCampus">'+CAMPUSES.map(function(c){ return '<option value="'+c.id+'"'+(c.id===G.campus?' selected':'')+'>'+esc(c.name)+'</option>'; }).join('')+'</select>'+
    '<label class="f">'+esc(t('Department'))+'</label><select id="grpDept"><option value="">'+esc(t('— they choose —'))+'</option>'+depts.map(function(d){ return '<option value="'+esc(d)+'"'+(d===G.dept?' selected':'')+'>'+esc(t(d))+'</option>'; }).join('')+'</select>'+
    (G.dept ? '<label class="f">'+esc(t('Ministry'))+'</label><select id="grpMin"><option value="">'+esc(t('— they choose —'))+'</option>'+mins.map(function(m){ return '<option value="'+esc(m)+'"'+(m===G.ministry?' selected':'')+'>'+esc(t(m))+'</option>'; }).join('')+'</select>' : '')+
    '<label class="f">'+esc(t('Who is it for?'))+'</label><div class="deptChips">'+INVITE_USES.map(function(u){
      return '<button class="deptChip'+(G.uses===u[0]?' on':'')+'" data-grpuses="'+u[0]+'">'+esc(t(u[1]))+'</button>'; }).join('')+'</div>'+
    '<label class="f">'+esc(t('The link works for'))+'</label><div class="deptChips">'+INVITE_DAYS.map(function(n){
      return '<button class="deptChip'+(G.days===n?' on':'')+'" data-grpdays="'+n+'">'+esc(gpT('{n} days',{n:n}))+'</button>'; }).join('')+'</div>'+
    '<label class="f">'+esc(t('A note for you (optional)'))+'</label><input type="text" id="grpNote" maxlength="80" value="'+esc(G.note||'')+'" placeholder="'+esc(t('e.g. Sokha, or the new DTS staff'))+'">'+
    '<button class="btn" id="grpMake"'+(G.making?' disabled':'')+'>'+esc(G.making ? t('Making…') : t('Make the invite link'))+'</button></div>';
  if(G.made){
    h+='<div class="card" id="invMade"><div class="goalCardTitle">🔗 '+esc(t('Your invite link'))+'</div>'+
      '<p class="looseWhy">'+esc(gpT('For {where}. {uses} — until {date}. Anyone who has the link can use it, so send it only to them.',{where:inviteWhere_(G.made.invite), uses:G.made.invite.uses===1 ? t('One person') : gpT('Up to {n} people',{n:G.made.invite.uses}), date:shortDay_(new Date(G.made.invite.exp))}))+'</p>'+
      '<input type="text" id="grpLink" readonly value="'+esc(G.made.link)+'">'+
      '<div class="btnRow" style="margin-top:8px"><button class="btn" id="grpCopy">'+esc(t('Copy link'))+'</button>'+
      (navigator.share ? '<button class="btn ghost" id="grpShare">'+esc(t('Share'))+'</button>' : '')+'</div>'+
      '<p class="hint">'+esc(t('This is the only time the link is shown — copy it now. You can make another any time.'))+'</p></div>';
  }
  var list=G.invites||[];
  h+='<h3 class="adminSecHead">'+esc(t('Invite links'))+'</h3>';
  if(G.invLoading && !G.invites) h+='<p class="sub">'+esc(t('Loading…'))+'</p>';
  else if(!list.length) h+='<p class="sub" id="invNone">'+esc(t('No invite links yet.'))+'</p>';
  else h+='<div class="card" id="invList">'+list.map(function(x){
    var word={ ok:t('Open'), used:t('Used up'), expired:t('Ended'), off:t('Turned off') }[x.state] || x.state;
    return '<div class="invRow" data-inv="'+esc(x.id)+'"><div style="min-width:0;flex:1"><b>'+esc(x.note || inviteWhere_(x))+'</b>'+
      '<span class="rowSub" style="display:block">'+esc((x.note ? inviteWhere_(x)+' · ' : '')+gpT('{n} of {m} used',{n:x.used.length, m:x.uses})+' · '+gpT('until {date}',{date:shortDay_(new Date(x.exp))}))+'</span>'+
      (x.used.length ? '<span class="rowSub" style="display:block">✓ '+esc(x.used.map(function(u){ return u.name; }).join(', '))+'</span>' : '')+'</div>'+
      '<span class="invState '+esc(x.state)+'">'+esc(word)+'</span>'+
      (x.state==='ok' ? '<button class="linkbtn" style="width:auto;margin:0 0 0 8px" data-grpoff="'+esc(x.id)+'">'+esc(t('Turn off'))+'</button>' : '')+'</div>';
  }).join('')+'</div>';
  return h+'<p class="hint">'+esc(t('Students don’t use this link — make their profiles on 🎓 Students, and they join with Google.'))+'</p>';
}
function adminGroupsHtml_(part){
  var G=S.grp;
  if(!G.campus) G.campus=S.me.campus;
  var depts=deptsFor(G.campus); if(G.dept && depts.indexOf(G.dept)===-1) G.dept='';
  var mins=G.dept ? ministriesFor(G.campus, G.dept) : []; if(G.ministry && mins.indexOf(G.ministry)===-1) G.ministry='';
  var link=gpInviteLink_(G.campus, G.dept, G.ministry);
  var h='';
  if(part==='link') return adminInviteHtml_(G, depts, mins);

  // archive several
  if(S.adminStaff===null) return h+'<p class="sub">'+esc(t('Loading…'))+'</p>';
  var C = CAMPUSES.some(function(c){ return c.id===S.adminCampusTab; }) ? S.adminCampusTab : S.me.campus;
  S.adminCampusTab=C;
  var q=G.q.trim().toLowerCase();
  var all=(S.adminStaff||[]).filter(function(x){ return x.campus===C && x.active && !x.archived && x.id!==S.me.id; })
    .sort(function(a,b){ return (a.name||'').localeCompare(b.name||''); });
  var shown=all.filter(function(x){ return !q || [x.name, x.username, x.dept, x.ministry, x.role, t(x.ministry||''), t(x.dept||'')].join(' ').toLowerCase().indexOf(q)>-1; });
  var picked=Object.keys(G.pick).filter(function(id){ return G.pick[id]; });
  h+='<div class="card"><div class="goalCardTitle">🚪 '+esc(t('Archive several people'))+'</div>'+
    '<p class="looseWhy">'+esc(t('When a school or team leaves: they can no longer log in, and drop off the lists. HR can bring anyone back.'))+'</p>'+
    '<div class="deptChips">'+CAMPUSES.map(function(c){ return '<button class="deptChip'+(c.id===C?' on':'')+'" data-admincampustab="'+esc(c.id)+'">'+esc(c.short)+'</button>'; }).join('')+'</div>'+
    '<input type="search" id="grpSearch" placeholder="'+esc(t('Find by name, ministry or role…'))+'" value="'+esc(G.q)+'" style="margin:8px 0">'+
    '<div class="btnRow" style="margin-bottom:6px"><button class="btn ghost" id="grpAll">'+esc(gpT('Select all shown ({n})',{n:shown.length}))+'</button>'+
    '<button class="btn ghost" id="grpNone">'+esc(t('Clear'))+'</button></div>'+
    '<div id="grpList">'+shown.map(function(x){
      return '<label class="grpRow"><input type="checkbox" data-grppick="'+esc(x.id)+'"'+(G.pick[x.id]?' checked':'')+'> '+avatarHtml(x,'sm')+
        '<span style="min-width:0"><b>'+esc(x.name)+'</b><span class="rowSub" style="display:block">'+esc([t(x.ministry||''), x.role||''].filter(Boolean).join(' · ') || t('no ministry'))+'</span></span></label>';
    }).join('')+(shown.length ? '' : '<p class="rowSub">'+esc(t('No one matches that search.'))+'</p>')+'</div>';
  if(picked.length){
    h+='<label class="f">'+esc(t('Leaving on'))+'</label><input type="date" id="grpAt" value="'+esc(G.at||todayStr())+'">'+
      '<label class="f">'+esc(t('Why (optional)'))+'</label><input type="text" id="grpReason" value="'+esc(G.reason)+'" placeholder="'+esc(t('e.g. DTS finished'))+'">';
    if(!G.confirm) h+='<button class="btn" id="grpArchive" style="background:var(--bad);border-color:var(--bad)">'+esc(gpT('Archive {n} people',{n:picked.length}))+'</button>';
    else h+='<div class="banner" style="margin-top:10px">'+esc(gpT('Archive {n} people? They will not be able to log in.',{n:picked.length}))+'</div>'+
      '<div class="btnRow"><button class="btn" id="grpYes" style="background:var(--bad);border-color:var(--bad)">'+esc(gpT('Yes, archive {n}',{n:picked.length}))+'</button><button class="btn ghost" id="grpNo">'+esc(t('Cancel'))+'</button></div>';
  }
  return h+'</div>';
}
function bindAdminGroups_(){
  var G=S.grp, on=function(id, ev, fn){ var el=document.getElementById(id); if(el) el[ev]=fn; return el; };
  on('grpCampus','onchange',function(e){ G.campus=e.target.value; G.dept=''; G.ministry=''; render(); });
  on('grpDept','onchange',function(e){ G.dept=e.target.value; G.ministry=''; render(); });
  on('grpMin','onchange',function(e){ G.ministry=e.target.value; render(); });
  document.querySelectorAll('[data-grpuses]').forEach(function(b){ b.onclick=function(){ G.uses=Number(b.getAttribute('data-grpuses')); render(); }; });
  document.querySelectorAll('[data-grpdays]').forEach(function(b){ b.onclick=function(){ G.days=Number(b.getAttribute('data-grpdays')); render(); }; });
  on('grpNote','oninput',function(e){ G.note=e.target.value; });
  on('grpMake','onclick',function(){
    if(G.making) return; G.making=true; render();
    run('adminMakeInvite',[S.auth.user,S.auth.pin,{ campus:G.campus, dept:G.dept, ministry:G.ministry, uses:G.uses, days:G.days, note:G.note||'' }],function(d){
      G.making=false;
      if(d && d.ok){ G.made={ link:gpInviteTokenLink_(d.token), invite:d.invite }; G.note=''; G.invites=[d.invite].concat((G.invites||[]).filter(function(x){ return x.id!==d.invite.id; })); }
      else showMsg(t('Could not make the link — try again.'));
      render();
    }, function(){ G.making=false; render(); });
  });
  document.querySelectorAll('[data-grpoff]').forEach(function(b){ b.onclick=function(){
    if(!gpAsk_(t('Turn this invite link off? Nobody else can join with it.'))) return;
    run('adminInviteOff',[S.auth.user,S.auth.pin,b.getAttribute('data-grpoff')],function(d){ if(d && d.ok){ G.invites=d.invites; if(G.made && G.made.invite.id===b.getAttribute('data-grpoff')) G.made=null; } render(); });
  }; });
  on('grpCopy','onclick',function(){
    var v=document.getElementById('grpLink').value;
    var done=function(){ showMsg(t('Link copied')); };
    try { navigator.clipboard.writeText(v).then(done, function(){ document.getElementById('grpLink').select(); document.execCommand('copy'); done(); }); }
    catch(e){ document.getElementById('grpLink').select(); try { document.execCommand('copy'); } catch(e2){} done(); }
  });
  on('grpShare','onclick',function(){ try { navigator.share({ title:'YWAM GP', url:document.getElementById('grpLink').value }); } catch(e){} });
  var sr=on('grpSearch','oninput',function(){ G.q=sr.value; var pos=sr.selectionStart; render(); var a=document.getElementById('grpSearch'); if(a){ a.focus(); try { a.setSelectionRange(pos,pos); } catch(e){} } });
  document.querySelectorAll('[data-grppick]').forEach(function(c){ c.onchange=function(){ G.pick[c.getAttribute('data-grppick')]=c.checked; G.confirm=false; render(); }; });
  on('grpAll','onclick',function(){ document.querySelectorAll('[data-grppick]').forEach(function(c){ G.pick[c.getAttribute('data-grppick')]=true; }); G.confirm=false; render(); });
  on('grpNone','onclick',function(){ G.pick={}; G.confirm=false; render(); });
  on('grpAt','onchange',function(e){ G.at=e.target.value; });
  on('grpReason','oninput',function(e){ G.reason=e.target.value; });
  on('grpArchive','onclick',function(){ G.confirm=true; render(); });
  on('grpNo','onclick',function(){ G.confirm=false; render(); });
  on('grpYes','onclick',function(){
    if(G.busy) return;
    var ids=Object.keys(G.pick).filter(function(id){ return G.pick[id]; });
    G.busy=true;
    run('hrArchiveMany',[S.auth.user,S.auth.pin,ids,{ at:G.at||todayStr(), reason:G.reason }],function(d){
      G.busy=false; G.confirm=false;
      if(d && d.ok){ G.pick={}; G.reason=''; showMsg(gpT('{n} archived',{n:d.archived})); adminRefreshQuiet_(); }
      else showMsg(t('Could not save'));
      render();
    });
  });
}
function adminApprovalsHtml_(){
  if(S.adminStaff===null) return '<p class="sub">'+esc(t('Loading…'))+'</p>';
  var pending=S.adminStaff.filter(function(x){ return !x.active && !x.archived; });   // an archived person is not a sign-up
  var moves=S.adminStaff.filter(function(x){ return x.active && !x.archived && x.cltRequest; });
  if(!pending.length && !moves.length) return '<div class="card"><p class="sub" style="margin:0">'+esc(t('Nobody is waiting — every account is active.'))+'</p></div>';
  var h='';
  /* staff asking to move into Campus Leadership from Profile & settings */
  if(moves.length){
    h+='<h3>🧭 '+esc(moves.some(function(x){ return x.cltRequest.dept; }) ? t('Asking to change ministry') : t('Moving into Campus Leadership'))+'</h3><div class="card">';
    moves.forEach(function(x){
      h+='<div class="row cltMove"><div><div class="rowName">'+esc(x.name)+'</div>'+
        '<div class="rowSub">'+esc(campusShort(x.campus))+' · '+esc(t(x.dept))+(x.ministry?' · '+esc(t(x.ministry)):'')+' → <b>'+esc(cltRequestTitle_(x.cltRequest))+'</b></div></div>'+
        '<span style="display:flex;gap:6px"><button class="btn" style="width:auto;margin:0;padding:9px 14px;font-size:14px" data-cltyes="'+esc(x.id)+'">'+esc(t('Approve'))+'</button>'+
        '<button class="btn ghost" style="width:auto;margin:0;padding:9px 12px;font-size:14px" data-cltno="'+esc(x.id)+'">'+esc(t('Decline'))+'</button></span></div>';
    });
    h+='</div>';
    if(!pending.length) return h;
    h+='<h3>✅ '+esc(t('New sign-ups'))+'</h3>';
  }
  h+='<div class="card">';
  pending.forEach(function(x){
    h+='<div class="row"><div><div class="rowName">'+esc(x.name)+'</div>'+
      '<div class="rowSub">'+esc(x.email||('@'+x.username))+(x.campus ? ' · '+esc(campusShort(x.campus)) : '')+(x.dept ? ' · '+esc(t(x.dept)) : '')+(x.ministry?' · '+esc(t(x.ministry)):'')+'</div>'+
      (x.stuLike ? '<div class="rowSub" data-stulike="'+esc(x.id)+'" style="color:var(--warm)">⚠️ '+esc(gpT('Looks like {name}, a {school} student — a student doesn’t need a staff profile. Decline, then set up their student sign-in on their student page.',{name:x.stuLike.name, school:x.stuLike.school||t('school')}))+'</div>' : '')+
      (x.teamLike ? '<div class="rowSub" data-teamlike="'+esc(x.id)+'" style="color:var(--warm)">⚠️ '+esc(gpT('Looks like someone on {team}’s team application — a team uses its team’s link, not a staff profile. Decline, and send them the team’s app link.',{team:x.teamLike.team||t('a team')}))+'</div>' : '')+
      (x.cltRequest ? '<div class="rowSub" data-pendask="'+esc(x.id)+'">🧭 '+esc(gpT('Asks to serve in {title} — you’ll be asked about that next.',{title:cltRequestTitle_(x.cltRequest)}))+'</div>' : x.campus && x.dept ? '' : '<div class="rowSub hint">'+esc(t('They choose their campus and ministry once you say yes.'))+'</div>')+'</div>'+
      '<span style="display:flex;gap:6px"><button class="btn" style="width:auto;margin:0;padding:9px 14px" data-adminapprove="'+esc(x.id)+'">'+esc(t('Approve'))+'</button>'+
      '<button class="btn ghost" style="width:auto;margin:0;padding:9px 12px" data-admindecline="'+esc(x.id)+'">'+esc(t('Decline'))+'</button></span></div>';
  });
  return h+'</div>';
}
/* Admin → Portal access. Who may work applications on the YWAM GP Portal
   (portal.html) — nobody gets it by being staff; an admin ticks it here. Two
   levels: portal staff (see every applicant, move stages, notes, owner) and
   portal admin (that, plus granting portal staff from inside the portal).
   One campus at a time, same chips as Mentors. Applicant accounts are not
   in this list at all — adminListStaff leaves them out. */
function adminPortalHtml_(){
  if(S.adminStaff===null) return '<p class="sub">'+esc(t('Loading…'))+'</p>';
  var everyone=S.adminStaff.filter(function(x){ return x.active && !x.archived; });
  /* The Outreach Teams leader works team applications without a tick (see
     leadsTeams_ in api.js) — said on their row so the list is the whole story. */
  var leadsTeams=function(x){ return (x.leads||[]).indexOf('Community Service|Outreach Teams')>-1; };
  var hasPortal=function(x){ return x.portal!==undefined ? !!x.portal : !!(x.portalStaff||x.portalAdmin||x.isAdmin||leadsTeams(x)); };
  var tabs=CAMPUSES.map(function(c){ return { id:c.id, label:c.short, n:everyone.filter(function(x){ return x.campus===c.id && (x.isAdmin ? !!(x.portalStaff||x.portalAdmin) : hasPortal(x)); }).length }; });
  var activeTab = tabs.some(function(tb){ return tb.id===S.adminPortalCampus; }) ? S.adminPortalCampus
    : (tabs.some(function(tb){ return tb.id===S.me.campus; }) ? S.me.campus : tabs[0].id);
  S.adminPortalCampus=activeTab;
  var h='<div class="banner">🛂 '+esc(t('The portal is where students, staff, volunteers and teams apply. Each school’s staff see their own school’s applicants, Outreach Teams the teams. Tick anyone else here, and change what anyone sees.'))+
    ' <a class="linkbtn inline" href="portal.html" target="_blank" rel="noopener" style="width:auto;padding:0">'+esc(t('Open the portal'))+' ↗</a></div>';
  h+='<div class="deptChips">'+tabs.map(function(tb){
    return '<button class="deptChip'+(activeTab===tb.id?' on':'')+'" data-adminportalcampus="'+esc(tb.id)+'">'+esc(tb.label)+' · '+tb.n+'</button>'; }).join('')+'</div>';
  var people=everyone.filter(function(x){ return x.campus===activeTab; }).sort(function(a,b){
    var ra=(a.isAdmin?4:0)+(a.portalAdmin?2:0)+(a.portalStaff?1:0)+(hasPortal(a)?0.5:0), rb=(b.isAdmin?4:0)+(b.portalAdmin?2:0)+(b.portalStaff?1:0)+(hasPortal(b)?0.5:0);
    return rb-ra || (a.name<b.name?-1:1); });
  var withN=people.filter(hasPortal).length;
  h+='<div class="mmGrid">'+[[t('Can see applications'), withN, false],[t('Portal admins'), people.filter(function(x){ return x.portalAdmin||x.isAdmin; }).length, false]]
    .map(function(x){ return '<div class="mmTile"><div class="mmTileName">'+esc(x[0])+'</div><div class="mmTileNum">'+esc(String(x[1]))+'</div></div>'; }).join('')+'</div>';
  if(!people.length) return h+'<div class="card"><p class="sub" style="margin:0">'+esc(t('No accounts yet.'))+'</p></div>';
  h+='<p class="sub" style="margin:0 0 6px">'+esc(t('Portal staff work the applicants they see and move them along. A portal admin can also grant portal staff. App admins always have both and see everything. “Sees” is which applicants — from their ministry unless you change it.'))+'</p>';
  h+='<div class="accCard adminList">'+people.map(function(x){
    var isAdm=!!x.isAdmin;
    return '<div class="adminRow portalRow" data-adminrow="'+esc((x.name+' '+x.username).toLowerCase())+'">'+
      '<button class="portalWho" data-adminperson="'+esc(x.id)+'">'+avatarHtml(x,'sm')+
        '<span class="adminRowText"><span class="rowName">'+esc(x.name)+(isAdm?' <span class="hrChip active">'+esc(t('Admin'))+'</span>':'')+'</span>'+
        '<span class="rowSub">'+esc(admWhere_(x))+'</span>'+
        (leadsTeams(x) && !x.portalStaff && !x.portalAdmin && !isAdm ? '<span class="rowSub" data-teamsleader>🌍 '+esc(t('Team applications — leads Outreach Teams'))+'</span>' : '')+
        '</span></button>'+portalSeesHtml_(x, hasPortal(x))+
      '<label class="portalTick"><input type="checkbox" data-portalstaff="'+esc(x.id)+'"'+((x.portalStaff||isAdm)?' checked':'')+(isAdm?' disabled':'')+'> '+esc(t('Portal staff'))+'</label>'+
      '<label class="portalTick"><input type="checkbox" data-portaladmin="'+esc(x.id)+'"'+((x.portalAdmin||isAdm)?' checked':'')+(isAdm?' disabled':'')+'> '+esc(t('Portal admin'))+'</label>'+
    '</div>';
  }).join('')+'</div>';
  return h;
}
/* "Sees": which applicants someone works on the portal (portalTypes_ in api.js) — what their
   ministry gives them, unless an admin changed it here (portalScope). */
var PORTAL_SCOPE_KEYS=[['student:dts','DTS'],['student:dbs','DBS'],['student:bcs','BCS'],['student:sms','SMS'],['staff','Staff'],['volunteer','Volunteers'],['team','Teams']];
function portalSeesText_(sees){
  if(sees===null || sees===undefined) return t('Everything');
  if(!sees.length) return t('Nothing');
  return PORTAL_SCOPE_KEYS.filter(function(k){ return sees.indexOf(k[0])>-1; }).map(function(k){ return t(k[1]); }).join(', ');
}
function portalSeesHtml_(x, has){
  var open=S.portalScopeOpen===x.id, set=x.portalScope;
  if(!has && !open) return x.isAdmin ? '' : '<div class="portalSees"><button class="linkbtn inline" data-portalscopeopen="'+esc(x.id)+'">＋ '+esc(t('Choose what they see'))+'</button></div>';
  var h='<div class="portalSees" data-portalsees="'+esc(x.id)+'"><span class="rowSub">👁 '+esc(t('Sees'))+': <b>'+esc(x.isAdmin ? t('Everything') : portalSeesText_(x.portalSees))+'</b>'+
    (x.isAdmin ? '' : ' · '+esc(set ? t('set by an admin') : t('from their ministry')))+'</span>'+
    (x.isAdmin ? '' : ' <button class="linkbtn inline" data-portalscopeopen="'+esc(x.id)+'">'+esc(open ? t('Done') : t('Change'))+'</button>');
  if(open && !x.isAdmin){
    var on=function(k){ return !!(set && set.indexOf(k)>-1); };
    h+='<div class="chips portalScopeChips">'+
      '<button class="chip'+(!set?' on':'')+'" data-portalscope="'+esc(x.id)+'|auto">'+esc(t('From their ministry'))+'</button>'+
      '<button class="chip'+(on('all')?' on':'')+'" data-portalscope="'+esc(x.id)+'|all">'+esc(t('Everything'))+'</button>'+
      PORTAL_SCOPE_KEYS.map(function(k){ return '<button class="chip'+(on(k[0])?' on':'')+'" data-portalscope="'+esc(x.id)+'|'+k[0]+'">'+esc(t(k[1]))+'</button>'; }).join('')+'</div>';
  }
  return h+'</div>';
}
function adminMergeHtml_(){
  if(S.adminStaff===null) return '<p class="sub">'+esc(t('Loading…'))+'</p>';
  var list=S.adminStaff;
  if(list.length<2) return '<div class="card"><p class="sub" style="margin:0">'+esc(t('Nothing to merge yet.'))+'</p></div>';
  var h='<div class="card">';
  h+='<p class="sub" style="margin:0 0 8px">'+esc(t('For one person who accidentally made two profiles. Pick which to keep — its history, plus whatever the other logged that doesn’t already overlap, moves onto it. The other account is then deleted.'))+'</p>';
  var mergeOpts_ = function(markSecond){
    return list.map(function(x,i){
      return '<option value="'+esc(x.id)+'"'+(markSecond && i===1?' selected':'')+'>'+
        esc(x.name)+' · '+esc(x.username)+(x.email?' · '+esc(x.email):'')+'</option>';
    }).join('');
  };
  h+='<div class="pickerRow">'+
    '<label class="pick"><span>'+esc(t('Keep'))+'</span><select id="mergeKeepSel">'+mergeOpts_(false)+'</select></label>'+
    '<label class="pick"><span>'+esc(t('Delete (merge from)'))+'</span><select id="mergeFromSel">'+mergeOpts_(true)+'</select></label>'+
  '</div>'+
  '<button class="danger" id="mergeStaffBtn">'+esc(t('Merge accounts'))+'</button></div>';
  return h;
}
/* Who is walking with whom: one card per mentor with their people (and
   whether each has accepted yet), then everyone with no mentor. Tapping a
   name opens their account page, where the mentor is set. */
function adminMentorsHtml_(){
  if(S.adminStaff===null) return '<p class="sub">'+esc(t('Loading…'))+'</p>';
  // one campus at a time, opening on the admin's own — the two bases' pairs mixed together read as one confusing list
  var everyone=S.adminStaff.filter(function(x){ return x.active && !x.archived; });
  var tabs=CAMPUSES.map(function(c){ return { id:c.id, label:c.short, n:everyone.filter(function(x){ return x.campus===c.id; }).length }; });
  var activeTab = tabs.some(function(tb){ return tb.id===S.adminMentorCampus; }) ? S.adminMentorCampus
    : (tabs.some(function(tb){ return tb.id===S.me.campus; }) ? S.me.campus : tabs[0].id);
  S.adminMentorCampus=activeTab;
  var h='<div class="deptChips">'+tabs.map(function(tb){
    return '<button class="deptChip'+(activeTab===tb.id?' on':'')+'" data-adminmentorcampus="'+esc(tb.id)+'">'+esc(tb.label)+' · '+tb.n+'</button>'; }).join('')+'</div>';
  var people=everyone.filter(function(x){ return x.campus===activeTab; });
  var byId={}; S.adminStaff.forEach(function(x){ byId[x.id]=x; });
  var groups={}, none=[];
  people.forEach(function(x){
    if(x.mentorId && byId[x.mentorId]){ (groups[x.mentorId]=groups[x.mentorId]||[]).push(x); }
    else none.push(x);
  });
  var mentorIds=Object.keys(groups).sort(function(a,b){ return byId[a].name<byId[b].name?-1:1; });
  var withN=people.length-none.length, pendingN=people.filter(function(x){ return x.mentorId && x.mentorStatus!=='approved'; }).length;
  h+='<div class="mmGrid">'+[
      [t('Mentors'), mentorIds.length, false], [t('With a mentor'), withN+' / '+people.length, false],
      [t('Waiting to accept'), pendingN, pendingN>0], [t('No mentor yet'), none.length, none.length>0]
    ].map(function(x){ return '<div class="mmTile'+(x[2]?' hot':'')+'"><div class="mmTileName">'+esc(x[0])+'</div><div class="mmTileNum">'+esc(String(x[1]))+'</div></div>'; }).join('')+'</div>';
  var row=function(x, extra){
    return '<div data-adminrow="'+esc((x.name+' '+x.username).toLowerCase())+'"><button class="adminRow" data-adminperson="'+esc(x.id)+'">'+avatarHtml(x,'sm')+
      '<span class="adminRowText"><span class="rowName">'+esc(x.name)+'</span><span class="rowSub">'+esc(admWhere_(x))+'</span></span>'+
      (extra||'')+'<span class="accChevron" style="transform:rotate(-90deg)">'+ACC_CHEVRON+'</span></button></div>';
  };
  if(!mentorIds.length && !none.length) return h+'<div class="card"><p class="sub" style="margin:0">'+esc(t('No accounts yet.'))+'</p></div>';
  mentorIds.forEach(function(id){
    var m=byId[id], kids=groups[id].slice().sort(function(a,b){ return a.name<b.name?-1:1; });
    h+='<div class="adminMentor" data-adminmentor="'+esc(id)+'"><button class="adminMentorHead" data-adminperson="'+esc(id)+'">'+avatarHtml(m,'sm')+
      '<span class="adminRowText"><span class="rowName"><b>'+esc(m.name)+'</b></span><span class="rowSub">'+(m.campus!==activeTab?'📍 '+esc(campusShort(m.campus))+' · ':'')+esc(t(m.dept))+(m.active&&!m.archived?'':' · '+esc(t('Archived')))+'</span></span>'+
      '<span class="adminBadge">'+kids.length+'</span></button>'+
      '<div class="accCard adminList" style="margin:0 0 0 18px">'+kids.map(function(k){
        return row(k, k.mentorStatus==='approved' ? '' : '<span class="hrChip due">'+esc(t('Waiting'))+'</span>'); }).join('')+'</div></div>';
  });
  if(none.length){
    h+='<h3>🙋 '+esc(t('No mentor yet'))+' <small>· '+none.length+'</small></h3>';
    h+='<p class="sub" style="margin:0 0 6px">'+esc(t('Open someone to set their mentor.'))+'</p>';
    h+='<div class="accCard adminList">'+none.sort(function(a,b){ return a.name<b.name?-1:1; }).map(function(x){ return row(x,''); }).join('')+'</div>';
  }
  return h;
}

/* Campus Leadership → Mentors (Dec 2026, Andrew: "people in campus leadership can see the mentors part … who has mentors and who
   doesn't … in the leadership My Ministry … and also be able to add or edit"): Admin's Mentors page for the leadership team,
   their own campus (an admin picks either). One leadMentors call when it opens (S.lmen); a tap on a person opens their mentor in
   place — the people picker, "Approved", Save — through leadSetMentor. */
function lmenLoad_(campus, force){
  var c=campus||(S.lmen && S.lmen.want)||S.me.campus;
  if(!force && S.lmen && S.lmen.campus===c && (S.lmen.data || S.lmen.busy)) return;
  S.lmen={ campus:c, want:c, busy:true, data:null, err:'', edit:(S.lmen&&S.lmen.edit)||'', pick:(S.lmen&&S.lmen.pick), filter:(S.lmen&&S.lmen.filter)||'all' };
  run('leadMentors',[S.auth.user, S.auth.pin, c], function(d){
    if(!S.lmen || S.lmen.campus!==c) return;
    S.lmen.busy=false; if(d && d.ok){ S.lmen.data=d; S.lmen.campus=d.campus; } else S.lmen.err=(d && d.err)||'error';
    if(document.getElementById('lmenPage')) render();
  }, function(e){ if(!S.lmen || S.lmen.campus!==c) return; S.lmen.busy=false; S.lmen.err=String(e||'error'); if(document.getElementById('lmenPage')) render(); });
}
function lmenHtml_(){
  var L=S.lmen;
  if(!L || (!L.data && !L.busy && !L.err)){ setTimeout(function(){ lmenLoad_(); }, 0); return '<div id="lmenPage"><p class="sub">'+esc(t('Loading…'))+'</p></div>'; }
  var h='<div id="lmenPage">';
  if(S.me.isAdmin) h+='<div class="deptChips">'+CAMPUSES.map(function(c){ return '<button class="deptChip'+(L.campus===c.id?' on':'')+'" data-lmencampus="'+esc(c.id)+'">'+esc(c.short)+'</button>'; }).join('')+'</div>';
  if(L.busy && !L.data) return h+'<p class="sub">'+esc(t('Loading…'))+'</p></div>';
  if(L.err && !L.data) return h+'<div class="card"><p class="sub">'+esc(t('Could not load the mentors.'))+'</p><button class="btn ghost" id="lmenRetry">'+esc(t('Try again'))+'</button></div></div>';
  var D=L.data, byId={}; D.people.forEach(function(x){ byId[x.id]=x; });
  var people=D.people.filter(function(x){ return x.campus===L.campus; });
  var groups={}, none=[];
  people.forEach(function(x){ if(x.mentorId && byId[x.mentorId]) (groups[x.mentorId]=groups[x.mentorId]||[]).push(x); else none.push(x); });
  var mentorIds=Object.keys(groups).sort(function(a,b){ return String(byId[a].name).localeCompare(String(byId[b].name)); });
  var waiting=people.filter(function(x){ return x.mentorId && x.mentorStatus!=='approved'; });
  h+='<p class="sub" style="margin:0 0 8px">'+esc(t('Who mentors whom on this campus. Tap someone to set or change their mentor.'))+'</p>';
  h+='<div class="mmGrid">'+[
      ['all', t('With a mentor'), (people.length-none.length)+' / '+people.length, false],
      ['mentors', t('Mentors'), mentorIds.length, false],
      ['wait', t('Waiting to accept'), waiting.length, waiting.length>0],
      ['none', t('No mentor yet'), none.length, none.length>0]
    ].map(function(x){ return '<button class="mmTile lmenTile'+(x[3]?' hot':'')+(L.filter===x[0]&&x[0]!=='all'&&x[0]!=='mentors'?' on':'')+'" data-lmenfilter="'+x[0]+'"><div class="mmTileName">'+esc(x[1])+'</div><div class="mmTileNum">'+esc(String(x[2]))+'</div></button>'; }).join('')+'</div>';
  var row=function(x, extra){
    var open=L.edit===x.id;
    return '<div class="lmenRow'+(open?' open':'')+'" data-lmenrow="'+esc(x.id)+'"><button class="adminRow" data-lmenp="'+esc(x.id)+'" aria-expanded="'+open+'">'+avatarHtml(x,'sm')+
      '<span class="adminRowText"><span class="rowName">'+esc(x.name)+'</span><span class="rowSub">'+esc(t(x.dept)+(x.ministry ? ' · '+t(x.ministry) : ''))+'</span></span>'+(extra||'')+'</button>'+
      (open ? lmenEditHtml_(x, D) : '')+'</div>';
  };
  var waitTag=function(k){ return k.mentorStatus==='approved' ? '' : '<span class="hrChip due">'+esc(t('Waiting'))+'</span>'; };
  if(L.filter==='none' || L.filter==='wait'){
    var list=L.filter==='none' ? none : waiting;
    h+='<h3>'+(L.filter==='none' ? '🙋 '+esc(t('No mentor yet')) : '⏳ '+esc(t('Waiting to accept')))+' <small>· '+list.length+'</small> <button class="linkbtn inline" data-lmenfilter="all">'+esc(t('Show everyone'))+'</button></h3>';
    h+=list.length ? '<div class="accCard adminList">'+list.slice().sort(function(a,b){ return String(a.name).localeCompare(String(b.name)); }).map(function(x){ return row(x, L.filter==='wait' ? '<span class="hrChip due">'+esc(nameOfMentor_(byId, x))+'</span>' : ''); }).join('')+'</div>' : '<p class="sub">'+esc(t('Nobody here.'))+'</p>';
    return h+'</div>';
  }
  if(none.length){
    h+='<h3>🙋 '+esc(t('No mentor yet'))+' <small>· '+none.length+'</small></h3>';
    h+='<div class="accCard adminList" id="lmenNone">'+none.slice().sort(function(a,b){ return String(a.name).localeCompare(String(b.name)); }).map(function(x){ return row(x,''); }).join('')+'</div>';
  }
  if(mentorIds.length) h+='<h3>🤝 '+esc(t('Mentors and the people they mentor'))+'</h3>';
  mentorIds.forEach(function(id){
    var m=byId[id], kids=groups[id].slice().sort(function(a,b){ return String(a.name).localeCompare(String(b.name)); });
    h+='<div class="adminMentor" data-lmenmentor="'+esc(id)+'"><div class="adminMentorHead">'+avatarHtml(m,'sm')+
      '<span class="adminRowText"><span class="rowName"><b>'+esc(m.name)+'</b></span><span class="rowSub">'+(m.campus!==L.campus?'📍 '+esc(campusShort(m.campus))+' · ':'')+esc(t(m.dept))+'</span></span>'+
      '<span class="adminBadge">'+kids.length+'</span></div>'+
      '<div class="accCard adminList" style="margin:0 0 0 18px">'+kids.map(function(k){ return row(k, waitTag(k)); }).join('')+'</div></div>';
  });
  if(!people.length) h+='<div class="card"><p class="sub" style="margin:0">'+esc(t('No accounts yet.'))+'</p></div>';
  return h+'</div>';
}
function nameOfMentor_(byId, x){ var m=byId[x.mentorId]; return m ? m.name : ''; }
function lmenEditHtml_(x, D){
  var L=S.lmen, cur=L.pick!==undefined ? L.pick : (x.mentorId||'');
  var people=D.everyone.filter(function(p){ return p.id!==x.id; }).sort(function(a,b){ return (a.campus===L.campus?0:1)-(b.campus===L.campus?0:1) || String(a.name).localeCompare(String(b.name)); })
    .map(function(p){ return { id:p.id, name:p.name, sub:t(p.ministry||p.dept||'')+(p.campus!==L.campus ? ' · '+campusShort(p.campus) : ''), first:p.campus===L.campus, group: p.campus===L.campus ? t(campusName(L.campus)) : t('Other campus') }; });
  var pp=ppickHtml_({ key:'lmen', people:people, chosen:cur ? [cur] : [], placeholder:t('Choose their mentor'), onPick:function(id){ S.lmen.pick=id; render(); }, onRemove:function(){ S.lmen.pick=''; render(); } });
  return '<div class="lmenEdit" id="lmenEdit">'+
    '<div class="mentorLabel">🤝 '+esc(gpT('Mentor for {name}',{name:x.name}))+'</div>'+pp+
    '<label class="f lmenAppr"><input type="checkbox" id="lmenApproved"'+((L.appr===undefined ? (x.mentorStatus==='approved' || !x.mentorId) : !!L.appr) ? ' checked' : '')+'> '+esc(t('Approved (skip the accept step)'))+'</label>'+
    '<div class="lmenBtns"><button class="btn" id="lmenSave">'+esc(t('Save mentor'))+'</button>'+
    (x.mentorId ? '<button class="btn ghost" id="lmenClear">'+esc(t('No mentor'))+'</button>' : '')+
    '<button class="linkbtn" id="lmenCancel">'+esc(t('Cancel'))+'</button></div></div>';
}
function bindLeadMentors_(){
  if(!document.getElementById('lmenPage')) return;
  var L=S.lmen; if(!L) return;
  var re=document.getElementById('lmenRetry'); if(re) re.onclick=function(){ gpTap(); lmenLoad_(L.campus, true); render(); };
  document.querySelectorAll('[data-lmencampus]').forEach(function(b){ b.onclick=function(){ gpTap(); var c=b.getAttribute('data-lmencampus'); S.lmen.edit=''; lmenLoad_(c, true); render(); }; });
  document.querySelectorAll('[data-lmenfilter]').forEach(function(b){ b.onclick=function(){ gpTap(); var f=b.getAttribute('data-lmenfilter'); S.lmen.filter=(f==='mentors'?'all':(S.lmen.filter===f?'all':f)); render(); }; });
  document.querySelectorAll('[data-lmenp]').forEach(function(b){ b.onclick=function(){ gpTap(); var id=b.getAttribute('data-lmenp'); S.lmen.edit=S.lmen.edit===id ? '' : id; delete S.lmen.pick; delete S.lmen.appr; if(S.ppick) delete S.ppick.lmen; render(); }; });
  var ap=document.getElementById('lmenApproved'); if(ap) ap.onchange=function(){ S.lmen.appr=ap.checked; };
  var cancel=document.getElementById('lmenCancel'); if(cancel) cancel.onclick=function(){ gpTap(); S.lmen.edit=''; delete S.lmen.pick; delete S.lmen.appr; render(); };
  var send=function(mentorId, approved){
    var id=S.lmen.edit; if(!id || S.lmen.saving) return; S.lmen.saving=true;
    run('leadSetMentor',[S.auth.user, S.auth.pin, id, mentorId, approved], function(d){
      S.lmen.saving=false;
      if(!(d && d.ok)){ showMsg(d && d.err==='self_mentor' ? t('Someone can’t mentor themselves.') : t('Could not update mentor')); return; }
      showMsg(mentorId ? t('Mentor updated') : t('Mentor taken off'));
      var D=S.lmen.data, p=d.person; if(D && p){ D.people=D.people.map(function(x){ return x.id===p.id ? p : x; });
        if(p.mentorId && !D.people.some(function(x){ return x.id===p.mentorId; })){ var m=D.everyone.filter(function(e){ return e.id===p.mentorId; })[0]; if(m) D.people.push({ id:m.id, name:m.name, photo:'', dept:m.dept, ministry:m.ministry, campus:m.campus, mentorId:'', mentorStatus:'' }); } }
      var me=(S.roster||[]).filter(function(x){ return x.id===id; })[0]; if(me && p){ me.mentorStatus=p.mentorStatus; }
      S.lmen.edit=''; delete S.lmen.pick; delete S.lmen.appr; render();
    }, function(){ S.lmen.saving=false; showMsg(t('Could not update mentor')); });
  };
  var sv=document.getElementById('lmenSave'); if(sv) sv.onclick=function(){ gpTap();
    var x=S.lmen.data.people.filter(function(p){ return p.id===S.lmen.edit; })[0]||{}, m=S.lmen.pick!==undefined ? S.lmen.pick : (x.mentorId||'');
    if(!m){ showMsg(t('Choose their mentor first')); return; }
    var a=document.getElementById('lmenApproved'); send(m, a ? a.checked : true); };
  var cl=document.getElementById('lmenClear'); if(cl) cl.onclick=function(){ gpTap(); if(!gpAsk_(t('Take off their mentor?'))) return; send('', false); };
}

/* Everyone's leave, one campus at a time: what is waiting for a yes (an
   admin may decide it — a mentor normally does, but a request from someone
   with no mentor has nobody else), what is coming up, this year's history,
   and each person's days used against the cap. Read from adminListTrips
   on first open. */
function leaveAddDay_(iso){ var d=new Date(iso+'T00:00:00Z'); d.setUTCDate(d.getUTCDate()+1); return d.toISOString().slice(0,10); }
function adminLeaveHtml_(){
  if(S.adminLeaveError) return '<div class="card"><p class="sub" style="margin:0 0 8px">⚠️ '+esc(t('Couldn’t load the leave requests.'))+'</p><p class="hint" style="margin:0 0 8px;overflow-wrap:anywhere">'+esc(S.adminLeaveError)+'</p><button class="btn ghost" id="adminLeaveRetry" style="margin-top:0">'+esc(t('Try again'))+'</button></div>';
  var L=S.adminLeave;
  if(!L) return '<p class="sub">'+esc(t('Loading…'))+'</p>';
  var yNow=new Date().getFullYear(), year=S.adminLeaveYear||yNow, today=todayStr();
  var tabs=CAMPUSES.map(function(c){ return { id:c.id, label:c.short, n:L.trips.filter(function(tr){ return tr.campus===c.id && String(tr.from).slice(0,4)===String(year); }).length }; });
  var activeTab = tabs.some(function(tb){ return tb.id===S.adminLeaveCampus; }) ? S.adminLeaveCampus
    : (tabs.some(function(tb){ return tb.id===S.me.campus; }) ? S.me.campus : tabs[0].id);
  S.adminLeaveCampus=activeTab;
  var years=[]; L.trips.forEach(function(tr){ var y=String(tr.from).slice(0,4); if(years.indexOf(y)===-1) years.push(y); }); if(years.indexOf(String(yNow))===-1) years.push(String(yNow)); years.sort().reverse();
  var h='<div class="deptChips">'+tabs.map(function(tb){
    return '<button class="deptChip'+(activeTab===tb.id?' on':'')+'" data-adminleavecampus="'+esc(tb.id)+'">'+esc(tb.label)+' · '+tb.n+'</button>'; }).join('')+'</div>';
  h+='<div class="pickerRow"><label class="pick" style="max-width:130px"><span>'+esc(t('Year'))+'</span><select id="adminLeaveYear">'+years.map(function(y){ return '<option value="'+y+'"'+(String(year)===y?' selected':'')+'>'+y+'</option>'; }).join('')+'</select></label></div>';
  var mine=L.trips.filter(function(tr){ return tr.campus===activeTab; });
  var inYear=mine.filter(function(tr){ return String(tr.from).slice(0,4)===String(year); });
  var waiting=mine.filter(function(tr){ return (tr.status==='pending'||tr.status==='noted') && tr.active; }).sort(function(a,b){ return a.from<b.from?-1:1; });
  /* off base: approved, or noted (no mentor to ask) — whatever year it started in (Dec 2026, Andrew: "show who is currently not on
     base on leave … and the upcoming ones") */
  var offOk=function(tr){ return tr.status==='approved' || tr.status==='noted'; };
  var away=mine.filter(function(tr){ return offOk(tr) && tr.from<=today && tr.to>=today; }).sort(function(a,b){ return a.to<b.to?-1:1; });
  var soon=mine.filter(function(tr){ return offOk(tr) && tr.from>today; }).sort(function(a,b){ return a.from<b.from?-1:1; });
  var upcoming=away.concat(soon);
  var past=inYear.filter(function(tr){ return !(offOk(tr) && tr.to>=today) && !((tr.status==='pending'||tr.status==='noted') && tr.active); }).sort(function(a,b){ return a.from<b.from?1:-1; });
  h+='<div class="mmGrid">'+[
      [t('Waiting for a yes'), waiting.length, waiting.length>0], [t('Away right now'), away.length, false],
      [t('Coming up'), soon.length, false], [gpT('Requests in {year}',{year:year}), inYear.length, false]
    ].map(function(x){ return '<div class="mmTile'+(x[2]?' hot':'')+'"><div class="mmTileName">'+esc(x[0])+'</div><div class="mmTileNum">'+esc(String(x[1]))+'</div></div>'; }).join('')+'</div>';
  var statusChip=function(tr){
    var k=tr.status==='approved'?'active':tr.status==='declined'?'expired':(tr.status==='pending'||tr.status==='noted')?'due':'';
    var label=tr.status==='approved'?t('Approved'):tr.status==='declined'?t('Declined'):tr.status==='noted'?t('Noted — no mentor'):t('Waiting');
    return '<span class="hrChip '+k+'">'+esc(label)+'</span>';
  };
  var row=function(tr, actions){
    var range=teamDate_(tr.from)+(tr.to!==tr.from?' → '+teamDate_(tr.to):'');
    return '<div class="card slim leaveRow" data-adminleave="'+esc(tr.id)+'"><div class="teamHead"><div style="min-width:0">'+
      '<div class="rowName"><button class="linkbtn inline" style="font-size:inherit;font-weight:700;text-decoration:none;color:var(--ink)" data-adminperson="'+esc(tr.staffId)+'">'+esc(tr.name)+'</button> <span class="rowSub">· '+esc(t(tr.dept))+'</span></div>'+
      '<div class="rowSub">📅 '+esc(range)+' · '+esc(gpT('{n} work days',{n:tr.workDays}))+' · '+esc(t(leaveTypeLabel_(tr.type)))+'</div>'+
      (tr.reason?'<div class="rowSub">'+esc(tr.reason)+'</div>':'')+
      (tr.coverage?'<div class="rowSub">🤝 '+esc(t('Cover'))+': '+esc(tr.coverage)+'</div>':'')+
      (tr.status==='pending' && tr.mentorName ? '<div class="hint">'+esc(gpT('Waiting on {name}',{name:tr.mentorName}))+'</div>' : tr.decidedBy ? '<div class="hint">'+esc(gpT('Decided by {name}',{name:tr.decidedBy}))+'</div>' : '')+
      (tr.editedBy ? '<div class="hint">'+esc(gpT('Changed by {name}',{name:tr.editedBy}))+'</div>' : '')+
      '</div>'+statusChip(tr)+'</div>'+(actions||'')+admLeaveEditHtml_(tr)+'</div>';
  };
  var decide=function(tr){ return '<div class="leaveActions"><button class="btn ghost" data-adminleaveok="'+esc(tr.id)+'">'+esc(t('Approve'))+'</button><button class="btn ghost" data-adminleaveno="'+esc(tr.id)+'">'+esc(t('Decline'))+'</button></div>'; };
  h+='<h3>⏳ '+esc(t('Waiting for a yes'))+' <small>· '+waiting.length+'</small></h3>';
  if(!waiting.length) h+='<div class="card slim"><p class="sub" style="margin:0">'+esc(t('Nothing waiting.'))+'</p></div>';
  waiting.forEach(function(tr){ h+=row(tr, decide(tr)); });
  var back=function(tr){ return '<div class="hint leaveBack">'+esc(tr.from<=today ? gpT('Back on base {date}',{date:teamDate_(leaveAddDay_(tr.to))}) : gpT('In {n} days',{n:Math.round((Date.parse(tr.from+'T00:00:00Z')-Date.parse(today+'T00:00:00Z'))/864e5)}))+'</div>'; };
  h+='<h3 id="adminLeaveAway">🧳 '+esc(t('Off base now'))+' <small>· '+away.length+'</small></h3>';
  if(!away.length) h+='<div class="card slim"><p class="sub" style="margin:0">'+esc(t('Everyone is on base.'))+'</p></div>';
  away.forEach(function(tr){ h+=row(tr, back(tr)); });
  h+='<h3 id="adminLeaveSoon">📅 '+esc(t('Coming up'))+' <small>· '+soon.length+'</small></h3>';
  if(!soon.length) h+='<div class="card slim"><p class="sub" style="margin:0">'+esc(t('Nobody is booked to be away.'))+'</p></div>';
  soon.forEach(function(tr){ h+=row(tr, back(tr)); });
  // days used this year, per person on this campus
  var people={}; inYear.forEach(function(tr){ if(tr.status!=='declined') people[tr.staffId]=tr.name; });
  var ids=Object.keys(people).sort(function(a,b){ return people[a]<people[b]?-1:1; });
  if(ids.length){
    h+='<h3>📊 '+esc(gpT('Days used in {year}',{year:year}))+'</h3><div class="card slim">'+
      '<p class="hint" style="margin:0 0 6px">'+esc(gpT('Work days. Personal time off is capped at {n} a year; working outside and special condition are tracked separately.',{n:L.ptoCap}))+'</p>';
    ids.forEach(function(id){
      var tot=(L.totals[id]||{})[year]||{ outside:0, special:0, personal:0 };
      var over=tot.personal>L.ptoCap;
      h+='<div class="row"><div><div class="rowName"><button class="linkbtn inline" style="text-decoration:none;color:var(--ink);font-size:inherit" data-adminperson="'+esc(id)+'">'+esc(people[id])+'</button></div>'+
        '<div class="rowSub">'+esc(t('Personal'))+' <b'+(over?' style="color:var(--bad)"':'')+'>'+tot.personal+'</b>/'+L.ptoCap+' · '+esc(t('Outside'))+' '+tot.outside+' · '+esc(t('Special'))+' '+tot.special+'</div></div></div>';
    });
    h+='</div>';
  }
  h+='<div class="accCard" style="margin-top:12px">'+accRowHtml('adminAcc', 'holidays', '🎉 '+esc(t('National holidays')), esc(t('Not counted as leave. Khmer New Year and Christmas week come round on their own; set Pchum Ben each year.')), function(){ return adminHolidaysHtml_(L, year); })+'</div>';
  h+='<div class="accCard" style="margin-top:12px">'+accRowHtml('adminAcc', 'leavePast', '🗂️ '+esc(gpT('Earlier in {year}',{year:year}))+' · '+past.length, esc(t('Approved, declined and noted requests that are over')), function(){
    return past.length ? past.map(function(tr){ return row(tr); }).join('') : '<p class="sub" style="margin:0">'+esc(t('Nothing earlier this year.'))+'</p>'; })+'</div>';
  return h;
}

/* An admin changes any leave request in its place (Dec 2026, Andrew: "as admin, you can make edits and changes to the leave requests"):
   ✏️ Change opens its days, kind, status, reason and cover (S.adminLeaveEdit, typing kept there); Save → adminSaveTrip; Remove →
   adminDeleteTrip, asked first. */
var ADM_LEAVE_ST=[['approved','Approved'],['pending','Waiting'],['noted','Noted — no mentor'],['declined','Declined']];
function admLeaveEditHtml_(tr){
  var E=S.adminLeaveEdit;
  if(!E || E.id!==tr.id) return '<div class="leaveEditRow"><button type="button" class="linkbtn" data-adminleaveedit="'+esc(tr.id)+'">✏️ '+esc(t('Change this request'))+'</button></div>';
  return '<div class="leaveEditForm" id="admLeaveForm">'+
    '<div class="dateRow"><div><label class="f" for="admLvFrom">'+esc(t('From'))+'</label><input type="date" id="admLvFrom" data-admlv="from" value="'+esc(E.from)+'"></div>'+
      '<div><label class="f" for="admLvTo">'+esc(t('To'))+'</label><input type="date" id="admLvTo" data-admlv="to" value="'+esc(E.to)+'"></div></div>'+
    '<label class="f" for="admLvType">'+esc(t('Kind of leave'))+'</label><select id="admLvType" data-admlv="type">'+['personal','outside','special'].map(function(k){ return '<option value="'+k+'"'+(E.type===k?' selected':'')+'>'+esc(t(leaveTypeLabel_(k)))+'</option>'; }).join('')+'</select>'+
    '<label class="f" for="admLvStatus">'+esc(t('Status'))+'</label><select id="admLvStatus" data-admlv="status">'+ADM_LEAVE_ST.map(function(x){ return '<option value="'+x[0]+'"'+(E.status===x[0]?' selected':'')+'>'+esc(t(x[1]))+'</option>'; }).join('')+'</select>'+
    '<label class="f" for="admLvReason">'+esc(t('Reason'))+'</label><textarea id="admLvReason" data-admlv="reason" rows="2" maxlength="500">'+esc(E.reason||'')+'</textarea>'+
    '<label class="f" for="admLvCover">'+esc(t('Cover'))+'</label><textarea id="admLvCover" data-admlv="coverage" rows="2" maxlength="500">'+esc(E.coverage||'')+'</textarea>'+
    '<p class="hint" style="margin:6px 0 0">'+esc(t('They are told on their phone when the days, kind or status change.'))+'</p>'+
    '<div class="leaveActions"><button type="button" class="btn" id="admLvSave">'+esc(t('Save'))+'</button><button type="button" class="btn ghost" id="admLvCancel">'+esc(t('Cancel'))+'</button></div>'+
    '<div class="leaveEditRow"><button type="button" class="linkbtn teamDelete" id="admLvDel">'+esc(t('Remove this request'))+'</button></div></div>';
}
function bindAdmLeaveEdit_(){
  document.querySelectorAll('[data-adminleaveedit]').forEach(function(b){ b.onclick=function(){ var id=b.getAttribute('data-adminleaveedit');
    var tr=((S.adminLeave||{}).trips||[]).filter(function(x){ return x.id===id; })[0]; if(!tr) return; gpTap();
    S.adminLeaveEdit={ id:id, from:tr.from, to:tr.to, type:tr.type||'personal', status:tr.status, reason:tr.reason||'', coverage:tr.coverage||'' }; render();
    setTimeout(function(){ var f=document.getElementById('admLeaveForm'); if(f && f.scrollIntoView) f.scrollIntoView({ block:'center', behavior:'smooth' }); }, 30); }; });
  var E=S.adminLeaveEdit; if(!E || !document.getElementById('admLeaveForm')) return;
  document.querySelectorAll('[data-admlv]').forEach(function(el){ el.oninput=el.onchange=function(){ E[el.getAttribute('data-admlv')]=el.value; }; });
  var cn=document.getElementById('admLvCancel'); if(cn) cn.onclick=function(){ S.adminLeaveEdit=null; render(); };
  var after=function(d, msg){ S.busy=false;
    if(d && d.ok){ S.adminLeave=d; S.adminLeaveEdit=null; showMsg(msg); run('getMyTrips',[S.auth.user,S.auth.pin],function(m){ if(m && m.ok){ S.trips=m; } }); }
    else showMsg(({ bad_dates:t('Pick both days.'), end_before_start:t('The last day must be on or after the first.'), bad_span:t('That is longer than leave can be.'), not_found:t('That request isn’t there any more.') })[d && d.err] || t('Could not save'));
    render(); };
  var sv=document.getElementById('admLvSave'); if(sv) sv.onclick=function(){ if(S.busy) return;
    if(!E.from || !E.to){ showMsg(t('Pick both days.')); return; } if(E.to<E.from){ showMsg(t('The last day must be on or after the first.')); return; }
    S.busy=true; sv.disabled=true;
    run('adminSaveTrip',[S.auth.user,S.auth.pin,E.id,{ from:E.from, to:E.to, type:E.type, status:E.status, reason:E.reason, coverage:E.coverage }],function(d){ after(d, t('Leave request changed')); }, function(){ S.busy=false; showMsg(t('Could not save')); render(); }); };
  var dl=document.getElementById('admLvDel'); if(dl) dl.onclick=function(){ if(S.busy) return; if(!gpAsk_(t('Remove this leave request? It is gone for good.'))) return;
    S.busy=true; run('adminDeleteTrip',[S.auth.user,S.auth.pin,E.id],function(d){ after(d, t('Leave request removed')); }, function(){ S.busy=false; showMsg(t('Could not save')); render(); }); };
}
/* The holidays not counted as leave: the two that come round on their own
   (fixed, every year) and the dated ones (Pchum Ben…) an admin keeps. Saving
   recounts everyone's days at once — the server always counts from dates. */
function adminHolidaysHtml_(L, year){
  var h='<div id="adminHolidays">'+leaveHolidaysHtml_(L.holidays, year);
  var list=S.holDraft || (L.holidaysDated||[]).map(function(x){ return { id:x.id, name:x.name, from:x.from, to:x.to }; });
  h+='<p class="hint" style="margin:8px 0 4px">'+esc(t('Dated holidays (change them for each year):'))+'</p>';
  list.forEach(function(x, i){
    h+='<div class="holRow"><input type="text" data-hol="'+i+'" data-hf="name" value="'+esc(x.name)+'" maxlength="60" aria-label="'+esc(t('Name'))+'">'+
      '<input type="date" data-hol="'+i+'" data-hf="from" value="'+esc(x.from)+'" aria-label="'+esc(t('From'))+'"><input type="date" data-hol="'+i+'" data-hf="to" value="'+esc(x.to)+'" aria-label="'+esc(t('To'))+'">'+
      '<button class="linkbtn inline teamDelete" data-holdel="'+i+'" aria-label="'+esc(t('Remove'))+'">✕</button></div>';
  });
  h+='<button class="btn ghost small" id="holAdd" style="width:auto;margin:6px 8px 0 0;padding:8px 12px;font-size:14px">＋ '+esc(t('Add a holiday'))+'</button>';
  h+='<button class="btn small" id="holSave" style="width:auto;margin:6px 0 0;padding:8px 12px;font-size:14px">'+esc(t('Save holidays'))+'</button>';
  return h+'</div>';
}
/* copy a line (an email, a link): the clipboard, else select it, else the browser's box */
function gpCopyText_(v){
  v=String(v||''); if(!v) return;
  var done=function(){ showMsg(t('Copied')); };
  try { if(navigator.clipboard && navigator.clipboard.writeText){ navigator.clipboard.writeText(v).then(done, function(){ prompt(t('Copy this'), v); }); return; } } catch(e){}
  try { prompt(t('Copy this'), v); } catch(e){}
}
/* One person's account, on its own page: who they are at the top, then the
   same sections the accordion used to hold (adminRowBodyHtml_ — reset PIN,
   profile, mentor, admin access, danger zone), unchanged. */
function adminPersonHtml_(){
  /* back to the page they came from (App use, Mentors, Loose ends…), else Accounts */
  var from=ADMIN_SUBS.filter(function(x){ return x.id===S.adminPersonFrom; })[0] || ADMIN_SUBS[0];
  var h=adminBackHtml_(from.id, t(from.label));
  if(S.adminStaff===null) return h+'<p class="sub">'+esc(t('Loading…'))+'</p>';
  var x=S.adminStaff.filter(function(p){ return p.id===S.adminPersonId; })[0];
  var mine = !!x.id && x.id===S.me.id;
  var chips='';
  if(x.archived) chips+='<span class="teamStat">📦 '+esc(t('Archived'))+(x.archived.at?' · '+esc(x.archived.at):'')+'</span>';
  else if(!x.active) chips+='<span class="teamStat">⏳ '+esc(t('Pending approval'))+'</span>';
  if(x.isAdmin) chips+='<span class="teamStat">🛡️ '+esc(t('Admin'))+'</span>';
  if(x.hr) chips+='<span class="teamStat">🗂️ '+esc(t('HR'))+'</span>';
  var mentor=x.mentorId ? S.adminStaff.filter(function(p){ return p.id===x.mentorId; })[0] : null;
  if(mentor) chips+='<span class="teamStat">🤝 '+esc(gpT('Mentor: {name}',{name:mentor.name}))+(x.mentorStatus==='approved'?'':' · '+esc(t('waiting')))+'</span>';
  (x.leads||[]).forEach(function(k){ chips+='<span class="teamStat">👑 '+esc(t(k.split('|')[1]||k))+'</span>'; });
  h+='<div class="card"><div class="adminPersonHead">'+avatarHtml(x,'lg')+'<div style="min-width:0">'+
    '<div class="pname">'+esc(x.name)+(mine?' <span class="hint" style="display:inline">('+esc(t('you'))+')</span>':'')+'</div>'+
    '<div class="pmeta">@'+esc(x.username)+'</div>'+
    /* the whole email on a line of its own, wrapping, selectable, with Copy (Nov 2026, Uriah: "I can't see the full email") */
    (x.email ? '<div class="pmeta admEmail" id="admEmail"><span class="admEmailText">✉️ '+esc(x.email)+'</span> <button class="linkbtn inline" data-admincopy="'+esc(x.email)+'">'+esc(t('Copy'))+'</button></div>'
      : '<div class="pmeta admEmail" id="admEmail">✉️ '+esc(t('No email on this profile'))+'</div>')+
    '<div class="pmeta" id="admSignIn">'+esc(x.google ? t('Signs in with Google') : x.signIn==='password' ? t('Signs in with an email and password') : t('Signs in with a username and PIN — not on Google yet'))+'</div>'+
    '<div class="pmeta">'+esc(campusName(x.campus))+' · '+esc(admWhere_(x))+(x.role?' · '+esc(x.role):'')+'</div>'+
    '</div></div>'+(chips?'<div class="teamStats">'+chips+'</div>':'')+'</div>';
  /* archived: when, why, and a way back (Dec 2026) */
  if(x.archived) h+='<div class="card adminArchCard" id="adminArchCard"><b>📦 '+esc(t('Archived'))+'</b>'+
    '<p class="sub" style="margin:4px 0 8px">'+esc([x.archived.at ? gpT('Since {date}',{date:String(x.archived.at).slice(0,10)}) : '', x.archived.reason||''].filter(Boolean).join(' · ') || t('No reason given'))+'</p>'+
    '<p class="hint" style="margin:0 0 8px">'+esc(t('They can’t sign in and aren’t counted on the base.'))+'</p>'+
    (mine ? '' : '<button class="btn ghost" id="adminUnarchive">'+esc(t('Bring them back'))+'</button>')+'</div>';
  h+=sswHtml_(x);   // who had them for Secret Santa (20-game.js)
  h+='<div class="card">'+adminRowBodyHtml_(x)+'</div>';
  return h;
}

function adminBroadcastHtml_(){
  return '<div class="card">'+
    '<p class="sub" style="margin:0 0 8px">'+esc(t('Goes straight to everyone’s notification bell.'))+'</p>'+
    '<div class="field"><textarea id="broadcastText" maxlength="500" placeholder="'+
      esc(t('What do you want everyone to know?'))+'">'+esc(S.broadcastDraft||'')+'</textarea></div>'+
    '<button class="btn" id="broadcastSendBtn">'+esc(t('Send to everyone'))+'</button></div>';
}

function adminKpisHtml_(){
  var h='<div class="card">';
  h+='<p class="sub" style="margin:0 0 8px">'+esc(t('Pick a ministry to edit what it tracks.'))+'</p>';
  var amCampus = CAMPUSES.some(function(c){ return c.id===S.adminMetricCampus; }) ? S.adminMetricCampus : CAMPUSES[0].id;
  var amDeps = getDepartments(amCampus);
  var amDept = amDeps[S.adminMetricDept] ? S.adminMetricDept : Object.keys(amDeps)[0];
  var amMins = Object.keys(amDeps[amDept]||{});
  var amMin = amMins.indexOf(S.adminMetricMinistry)>-1 ? S.adminMetricMinistry : (amMins[0]||'');
  S.adminMetricCampus=amCampus; S.adminMetricDept=amDept; S.adminMetricMinistry=amMin;
  h+='<div class="pickerRow">'+
    '<label class="pick"><span>'+esc(t('Campus'))+'</span><select id="adminMetricCampusSel">'+
      CAMPUSES.map(function(c){ return '<option value="'+esc(c.id)+'"'+(amCampus===c.id?' selected':'')+'>'+esc(c.short)+'</option>'; }).join('')+
    '</select></label>'+
    '<label class="pick"><span>'+esc(t('Department'))+'</span><select id="adminMetricDeptSel">'+
      Object.keys(amDeps).map(function(d){ return '<option value="'+esc(d)+'"'+(amDept===d?' selected':'')+'>'+esc(t(d))+'</option>'; }).join('')+
    '</select></label>'+
    (amMins.length ? '<label class="pick"><span>'+esc(t('Ministry'))+'</span><select id="adminMetricMinSel">'+
      amMins.map(function(m){ return '<option value="'+esc(m)+'"'+(amMin===m?' selected':'')+'>'+esc(t(m))+'</option>'; }).join('')+
    '</select></label>' : '')+
  '</div>';
  if(amMin){
    S.metricEditTarget = { campus:amCampus, dept:amDept, ministry:amMin };
    h += metricEditorHtml_(amCampus, amDept, amMin);
  } else {
    h += '<p class="sub" style="margin:0">'+esc(t('No ministries under this department.'))+'</p>';
  }
  return h+'</div>';
}

/* A campus's people in two groups by kind of staff — the ministries (cafe,
   schools, outreach, media…) and the people who carry the base itself, YAP
   and campus staff — plus a small third group for anyone whose kind was
   never set, so an admin can see who still needs sorting. Admin → Accounts
   and HR share it. */
function staffGroups_(people, campusLabel){
  return [
    { id:'ministry', label:gpT('{campus} ministries',{campus:campusLabel}), rows:people.filter(function(x){ return x.staffType==='ministry'; }) },
    { id:'campus', label:t('YAP and Campus staff'), rows:people.filter(function(x){ return x.staffType==='yap' || x.staffType==='campus'; }) },
    { id:'unset', label:t('Kind of staff not set yet'), rows:people.filter(function(x){ return x.staffType!=='ministry' && x.staffType!=='yap' && x.staffType!=='campus'; }) }
  ];
}
function adminAccountsHtml_(){
  if(S.adminStaff===null) return '<p class="sub">'+esc(t('Loading…'))+'</p>';
  var h='';
  var list=S.adminStaff;
  /* One campus's worth of accounts on screen at a time, picked by a chip row. */
  var known_=CAMPUSES.map(function(c){ return c.id; });
  var other=list.filter(function(x){ return known_.indexOf(x.campus)===-1; });
  var tabs=CAMPUSES.map(function(c){
    return {id:c.id, label:c.short, n:list.filter(function(x){ return x.campus===c.id && !x.archived; }).length};
  });
  if(other.length) tabs.push({id:'__other', label:t('Other'), n:other.filter(function(x){ return !x.archived; }).length});
  // opens on the admin's own campus — the people they're usually looking for
  var activeTab = tabs.some(function(tb){ return tb.id===S.adminCampusTab; }) ? S.adminCampusTab
    : (tabs.some(function(tb){ return tb.id===S.me.campus; }) ? S.me.campus : tabs[0].id);
  S.adminCampusTab = activeTab;
  h+='<div class="deptChips">'+tabs.map(function(tb){
    return '<button class="deptChip'+(activeTab===tb.id?' on':'')+'" data-admincampustab="'+esc(tb.id)+'">'+
      esc(tb.label)+' · '+tb.n+'</button>';
  }).join('')+'</div>';

  /* Filters by hiding/showing the wrapper divs directly, no render() involved. */
  h+='<div class="field" style="margin:10px 0 8px"><input type="text" id="adminSearch" value="'+esc(S.adminSearch||'')+'" placeholder="'+
    esc(t('Search by name or username…'))+'"></div>'+
    '<p class="emptyLine" id="adminSearchEmpty" style="display:none">'+esc(t('No one matches that search.'))+'</p>';
  var shown = activeTab==='__other' ? other : list.filter(function(x){ return x.campus===activeTab; });
  /* archived people go in their own section at the foot (Dec 2026, Andrew: "put the archived people in an archive section") */
  var gone = shown.filter(function(x){ return x.archived; }).sort(function(a,b){ var A=(a.archived&&a.archived.at)||'', B=(b.archived&&b.archived.at)||''; return A<B ? 1 : A>B ? -1 : String(a.name).localeCompare(String(b.name)); });
  shown = shown.filter(function(x){ return !x.archived; });
  /* Who still signs in with a PIN (Nov 2026, Andrew: "who hasn't signed in with Google yet"): active
     accounts with no Google account connected. Pending and archived accounts can't sign in at all. */
  var noGgl=shown.filter(function(x){ return x.active && !x.archived && !x.google; });
  if(S.adminGgl && !noGgl.length) S.adminGgl=false;
  h+='<div class="deptChips" id="adminGglRow">'+
    '<button class="deptChip'+(!S.adminGgl?' on':'')+'" data-adminggl="0">'+esc(t('Everyone'))+' · '+shown.length+'</button>'+
    '<button class="deptChip'+(S.adminGgl?' on':'')+'" data-adminggl="1" id="adminGglBtn">'+esc(t('Not on Google yet'))+' · '+noGgl.length+'</button></div>';
  if(S.adminGgl){
    shown=noGgl;
    h+='<p class="hint" id="adminGglHint" style="margin:6px 0">'+esc(t('These people still sign in with their username and PIN. Next time they open the app, it asks them to connect their Google account.'))+'</p>';
  }
  if(!shown.length && !gone.length){
    h+='<p class="sub" style="margin:0 0 8px">'+esc(t('No accounts yet.'))+'</p>';
    return h;
  }
  if(!shown.length) h+='<p class="sub" style="margin:0 0 8px">'+esc(S.adminGgl ? t('No accounts yet.') : t('Everyone here is archived.'))+'</p>';
  h+='<p class="hint" style="margin:0 0 6px">'+esc(t('Tap someone to open their account.'))+'</p>';
  /* Two groups per campus, by kind of staff: the ministries (cafe, schools,
     outreach, media…) and the people who carry the base itself — YAP and
     campus staff. Anyone whose kind is not set yet gets a third, small
     group so an admin can see who still needs sorting. */
  var groups=staffGroups_(shown, activeTab==='__other' ? t('Other') : campusShort(activeTab));
  groups.forEach(function(g){
    if(!g.rows.length) return;
    h+='<div data-admingroup="'+g.id+'"><div class="mentorLabel" style="margin:12px 0 6px">'+esc(g.label)+' · '+g.rows.length+'</div>';
    h+='<div class="accCard adminList">';
    g.rows.forEach(function(x, i){ h+=admAccRowHtml_(x, i); });
    h+='</div></div>';
  });
  if(gone.length && !S.adminGgl){
    h+='<div data-admingroup="archived" id="adminArchived"><details id="adminArchFold"'+(S.adminArchOpen?' open':'')+'><summary class="mentorLabel adminArchHead">📦 '+esc(t('Archived'))+' · '+gone.length+'</summary>'+
      '<p class="hint" style="margin:4px 0 6px">'+esc(t('They can’t sign in and aren’t counted. Open someone to see why, or to bring them back.'))+'</p><div class="accCard adminList">'+
      gone.map(function(x, i){ return admAccRowHtml_(x, 'a'+i); }).join('')+'</div></details></div>';
  }
  return h;
}
function admAccRowHtml_(x, i){
    var h='';
    // the row key is the id; an account that somehow has none gets its own per-row key
    var key = x.id || ('row'+i);
    var status = x.archived ? '📦 '+t('Archived')+(x.archived.at ? ' '+String(x.archived.at).slice(0,10) : '')+(x.archived.reason ? ' · '+x.archived.reason : '') : !x.active ? '⏳ '+t('Pending approval') : (x.isAdmin ? '🛡️ '+t('Admin') : '');
    var leadsN = (x.leads||[]).length;
    if(x.active && !x.archived && !x.google) status = (status?status+' · ':'')+'🔑 '+t('PIN only');
    if(x.worshipOnly) status = (status?status+' · ':'')+'🎵 '+t('Worship team only');
    var summary = '@'+x.username+' · '+admWhere_(x)+(status?' · '+status:'')+
      (leadsN ? ' · 👑 '+x.leads.map(function(k){ return t(k.split('|')[1]||k); }).join(', ') : '');
    var mine = !!x.id && x.id===S.me.id;
    h+='<div data-adminrow="'+esc((x.name+' '+x.username).toLowerCase())+'">'+
      '<button class="adminRow" data-adminperson="'+esc(key)+'">'+avatarHtml(x,'sm')+
        '<span class="adminRowText"><span class="rowName">'+esc(x.name)+(mine?' <span class="hint" style="display:inline">('+esc(t('you'))+')</span>':'')+'</span>'+
        '<span class="rowSub">'+esc(summary)+'</span></span>'+
        '<span class="accChevron" style="transform:rotate(-90deg)">'+ACC_CHEVRON+'</span></button>'+
    '</div>';
    return h;
}

/* Every real ministry on a campus as a checkbox — Campus Leadership's
   "ministries" are department names, not places anyone leads, so they're
   left out. */
function leadsPickHtml_(campus, selected, attr, skipKey){
  attr = attr || 'data-admlead';
  var deps=getDepartments(campus||CAMPUSES[0].id), h='';
  Object.keys(deps).forEach(function(dept){
    if(dept==='Campus Leadership') return;
    Object.keys(deps[dept]).forEach(function(min){
      var key=dept+'|'+min;
      if(key===skipKey) return;   // the main ministry is not also an "other" one
      h+='<label class="leadOpt"><input type="checkbox" '+attr+'="'+esc(key)+'"'+(selected.indexOf(key)>-1?' checked':'')+'> '+
        (MIN_EMOJI[min]?MIN_EMOJI[min]+' ':'')+esc(t(min))+'<span class="pmeta">'+esc(t(dept))+'</span></label>';
    });
  });
  return h || '<p class="sub" style="margin:0">'+esc(t('No ministries on this campus yet.'))+'</p>';
}

function adminRowBodyHtml_(s){
  var mine = !!s.id && s.id===S.me.id;
  /* Grouped under a small-caps label + divider (the same pattern the Health
     tab's monthly questions and Siem Reap's chart already use), so a row with
     five unrelated controls in it — reset PIN, fix info, mentor, admin
     access, delete — reads as five sections instead of one long unlabeled
     stack. That's what "confusing" meant more than any one control being
     broken. */
  var b='<div>';
  if(!mine){
    b+='<button class="btn ghost" style="margin-top:0" data-admintoggleactive="'+esc(s.id)+'">'+
      (s.active? esc(t('Deactivate')) : esc(t('Activate')))+'</button>';
  }

  var pinDraft = S.adminPinDraft[s.id]||'';
  b+='<div class="mentorLabel">🔑 '+esc(t('Reset PIN'))+'</div>'+
    '<div class="numIn"><input type="password" inputmode="numeric" maxlength="4" data-adminpin="'+esc(s.id)+'" value="'+esc(pinDraft)+'" placeholder="••••">'+
    '<button class="btn ghost" style="margin:0;width:auto;padding:9px 14px" data-adminresetpin="'+esc(s.id)+'">'+esc(t('Save'))+'</button></div>'+
    '<div class="mentorDivider"></div>';

  /* someone who can't sign in at all: a link that signs them in once, sent by Telegram or WhatsApp */
  if(!mine && !s.archived && s.kind!=='applicant'){
    var sl=S.adminSignLink && S.adminSignLink.id===s.id ? S.adminSignLink : null;
    b+='<div class="mentorLabel">🔗 '+esc(t('Sign-in link'))+'</div>'+
      '<p class="hint" style="margin:0 0 8px">'+esc(t('For someone who is locked out or forgot how they sign in. The link signs them in once, on their own phone, then asks them to connect Google. It works for 3 days. Send it to them yourself on Telegram or WhatsApp — only to them.'))+'</p>';
    if(sl){
      b+='<div id="admSignLinkBox"><input type="text" readonly id="admSignLinkUrl" value="'+esc(sl.url)+'" style="font-size:13px">'+
        '<div class="leaveActions"><button class="btn" id="admSignLinkCopy">'+esc(t('Copy the link'))+'</button>'+
        (navigator.share ? '<button class="btn ghost" id="admSignLinkShare">'+esc(t('Share'))+'</button>' : '')+'</div>'+
        '<p class="hint" style="margin:6px 0 0">'+esc(gpT('Works once, until {date}.',{date:new Date(sl.exp).toLocaleString()}))+'</p></div>';
    } else {
      b+=(s.signInLink ? '<p class="hint" style="margin:0 0 6px">'+esc(t('A link is waiting to be used. Making a new one turns the old one off.'))+'</p>' : '')+
        '<button class="btn ghost" data-adminsignlink="'+esc(s.id)+'">'+esc(t('Make a sign-in link'))+'</button>';
    }
    b+='<div class="mentorDivider"></div>';
  }

  b+='<div class="mentorLabel">✏️ '+esc(t('Profile'))+'</div>';
  if(S.adminEditId!==s.id){
    b+='<button class="btn ghost" data-adminedit="'+esc(s.id)+'">'+esc(t('Edit profile details'))+'</button>';
  } else {
    /* Backed by S.adminEditDraft, not s directly — s is a snapshot from the
       moment the list last loaded, so reading straight from it would throw
       away whatever's typed the instant anything else on this long page
       re-renders (expanding a different row, approving someone, anything).
       That silent reset-to-original was the actual bug behind "it doesn't
       save what I put in": nothing crashed, the fields just quietly forgot
       what you'd typed before you got to Save. */
    var d = S.adminEditDraft || {};
    var dCampus = d.campus!==undefined ? d.campus : (s.campus||'');
    var dDept = d.dept!==undefined ? d.dept : (s.dept||'');
    /* "Works for YWAM GP": no campus job, so the campus-job fields fold away (still in the page, so the form reads as before) */
    var dHome = d.gpHome!==undefined ? !!d.gpHome : !!s.gpHome, cj='<div class="admCampusJob"'+(dHome?' hidden':'')+'>';
    b+='<label class="f">'+esc(t('Full name'))+'</label><input type="text" id="adm_name" value="'+esc(d.name!==undefined?d.name:(s.name||''))+'">'+
      '<label class="f">'+esc(t('Username'))+'</label><input type="text" id="adm_username" autocapitalize="none" maxlength="20" value="'+esc(d.username!==undefined?d.username:(s.username||''))+'">'+
      '<label class="f">'+esc(t('Email'))+'</label><input type="email" id="adm_email" autocapitalize="none" autocomplete="off" maxlength="200" value="'+esc(d.email!==undefined?d.email:(s.email||''))+'">'+
      '<p class="hint" style="margin:4px 0 0">'+esc(t('Continue with Google finds a profile by this email — put the Gmail they use here.'))+'</p>'+
      '<label class="f">'+esc(t('Campus'))+'</label><select id="adm_campus">'+
      CAMPUSES.map(function(c){return '<option value="'+c.id+'"'+(dCampus===c.id?' selected':'')+'>'+c.name+'</option>';}).join('')+'</select>'+
      cj+'<label class="f">'+esc(t('Department'))+'</label><select id="adm_dept">'+
      deptsFor(dCampus).map(function(dp){return '<option value="'+esc(dp)+'"'+(dDept===dp?' selected':'')+'>'+esc(t(dp))+'</option>';}).join('')+'</select>'+
      '<label class="f">'+esc(t('Main ministry'))+'</label><select id="adm_ministry"></select>'+admMainNoteHtml_(s)+
      '<label class="f">'+esc(t('Other ministries'))+'</label>'+
      '<p class="hint" style="margin:0 0 6px">'+esc(t('The other ministries they serve in. They see and enter numbers for their main ministry and these.'))+' '+esc(t('What you add here stays when a quarter’s structure is made live.'))+admOvListHtml_((s.adminSet||{}).also, 'admOvAlso')+'</p>'+
      '<div class="leadsPick" id="adm_ministries">'+leadsPickHtml_(dCampus, d.ministries!==undefined?d.ministries:(s.ministries||[]), 'data-admmin', (s.dept||'')+'|'+(s.ministry||''))+'</div></div>'+
      '<label class="f">'+esc(t('Role / team'))+'</label><input type="text" id="adm_role" value="'+esc(d.role!==undefined?d.role:(s.role||''))+'">'+
      staffTypeFieldHtml('adm_type', d.staffType!==undefined?d.staffType:(s.staffType||''))+
      (function(){ var ck=d.cdKind!==undefined?d.cdKind:(s.cdKind||'');
        return cj+'<label class="f">🧭 '+esc(t('If Campus Director: which one'))+'</label><select id="adm_cdkind">'+
          [['',t('—')],['international',t('International Campus Director')],['national',t('National Campus Director')]].map(function(o){ return '<option value="'+o[0]+'"'+(ck===o[0]?' selected':'')+'>'+esc(o[1])+'</option>'; }).join('')+'</select></div>'; })()+
      admPositionsHtml_(s, d)+
      countryFieldHtml('adm_country', d.country!==undefined?d.country:(s.country||''))+
      cj+'<label class="f">👑 '+esc(t('Ministry leader of'))+'</label>'+
      '<p class="hint" style="margin:0 0 6px">'+esc(t('A leader can add, rename, remove and re-time the metrics their ministry tracks. Anyone can still log the numbers.'))+' '+esc(t('The Finances leader can also open every ministry on their campus (not Campus Leadership).'))+' '+esc(t('What you add here stays when a quarter’s structure is made live.'))+admOvListHtml_((s.adminSet||{}).leads, 'admOvLeads')+'</p>'+
      '<div class="leadsPick" id="adm_leads">'+leadsPickHtml_(dCampus, d.leads!==undefined?d.leads:(s.leads||[]))+'</div></div>'+
      '<label class="f" style="display:flex;align-items:center;gap:8px;text-transform:none;letter-spacing:0;font-weight:400;font-size:13px;margin-top:12px">'+
        '<input type="checkbox" id="adm_hr"'+((d.hr!==undefined?d.hr:!!s.hr)?' checked':'')+'> 🗂️ '+esc(t('HR access — staff contracts and archiving'))+'</label>'+
      '<label class="f" style="display:flex;align-items:center;gap:8px;text-transform:none;letter-spacing:0;font-weight:400;font-size:13px;margin-top:8px">'+
        '<input type="checkbox" id="adm_kmrev"'+((d.kmReviewer!==undefined?d.kmReviewer:!!s.kmReviewer)?' checked':'')+'> 🇰🇭 '+esc(t('Khmer reviewer — checks the draft Khmer'))+'</label>'+

      '<label class="f" style="display:flex;align-items:center;gap:8px;text-transform:none;letter-spacing:0;font-weight:400;font-size:13px;margin-top:8px">'+
        '<input type="checkbox" id="adm_wsonly"'+((d.worshipOnly!==undefined?d.worshipOnly:!!s.worshipOnly)?' checked':'')+'> 🎵 '+esc(t('Worship team only — sees Worship Hub and nothing else; not counted as staff'))+'</label>'+
      '<label class="f" style="display:flex;align-items:center;gap:8px;text-transform:none;letter-spacing:0;font-weight:400;font-size:13px;margin-top:8px">'+
        '<input type="checkbox" id="adm_portalstaff"'+((d.portalStaff!==undefined?d.portalStaff:!!s.portalStaff)?' checked':'')+'> 🛂 '+esc(t('Portal staff — sees and works every application'))+'</label>'+
      '<label class="f" style="display:flex;align-items:center;gap:8px;text-transform:none;letter-spacing:0;font-weight:400;font-size:13px;margin-top:8px">'+
        '<input type="checkbox" id="adm_portaladmin"'+((d.portalAdmin!==undefined?d.portalAdmin:!!s.portalAdmin)?' checked':'')+'> 🛂 '+esc(t('Portal admin — can also grant portal staff'))+'</label>'+
      '<button class="btn" data-adminsave="'+esc(s.id)+'">'+esc(t('Save'))+'</button>'+
      '<button class="linkbtn" data-admincanceledit="'+esc(s.id)+'">'+esc(t('Cancel'))+'</button>';
  }

  if(!mine){
    var mentorOpts=(S.adminStaff||[]).filter(function(x){ return x.id!==s.id && x.active; })
      .map(function(x){ return '<option value="'+esc(x.id)+'"'+(s.mentorId===x.id?' selected':'')+'>'+esc(x.name)+' · '+esc(t(x.dept))+'</option>'; }).join('');
    b+='<div class="mentorDivider"></div><div class="mentorLabel">🤝 '+esc(t('Mentor'))+'</div>'+
      '<select data-adminmentor="'+esc(s.id)+'"><option value="">'+esc(t('— none —'))+'</option>'+mentorOpts+'</select>'+
      '<label class="f" style="display:flex;align-items:center;gap:8px;text-transform:none;letter-spacing:0;font-weight:400;font-size:13px">'+
      '<input type="checkbox" data-adminmentorapproved="'+esc(s.id)+'"'+(s.mentorStatus==='approved'?' checked':'')+'> '+
      esc(t('Approved (skip the accept step)'))+'</label>'+
      '<button class="btn ghost" data-adminsetmentor="'+esc(s.id)+'">'+esc(t('Save mentor'))+'</button>';
  }

  if(!mine && s.dept==='Campus Leadership'){
    b+='<div class="mentorDivider"></div><div class="mentorLabel">👑 '+esc(t('Admin access'))+'</div>'+
      '<div class="numIn"><input type="password" id="adminCodeInput" value="'+esc(S.adminCode)+'" placeholder="'+esc(t('Admin code'))+'">'+
      '<button class="btn ghost" style="margin:0;width:auto;padding:9px 14px" data-admingrant="'+esc(s.id)+'" data-adminmake="'+(s.isAdmin?'0':'1')+'">'+
      (s.isAdmin?esc(t('Revoke admin')):esc(t('Make admin')))+'</button></div>';
  }
  /* Permanent — for a duplicate or a test account, not the normal way
     someone leaves (that's Deactivate, further up, which keeps their
     history). Set apart with its own divider so it doesn't get tapped by
     habit while reaching for something else on the row. */
  if(!mine){
    b+='<div class="mentorDivider"></div><div class="mentorLabel">⚠️ '+esc(t('Danger zone'))+'</div>'+
      '<button class="danger" data-admindelete="'+esc(s.id)+'">'+esc(t('Delete account'))+'</button>'+
      '<p class="hint" style="margin-top:4px">'+esc(t('Permanent — for a duplicate or test account, not someone leaving. Their logged history stays; only the account goes.'))+'</p>';
  }
  return b+'</div>';
}

/* Everything one person holds, in one place on their account (Oct 2026, Uriah: "select
   multiple positions … for me I'm on the board, YWAM GP & Siem Reap Leadership"): their
   campus role is the department and ministry above it; here, as many YWAM GP places as
   they hold, and their seat on the Advisory Board (made and linked to them on Save —
   its bio, photo and contact stay in Admin → Advisory Board). */
/* where someone serves, in a line: their department and ministry — or, for someone whose job is YWAM GP itself, that and their titles */
function admWhere_(x){
  if(x && x.gpHome) return t('YWAM GP')+((x.gpRoles||[]).length ? ' · '+x.gpRoles.map(gpRoleLabel_).filter(Boolean).join(', ') : '');
  return t(x.dept)+(x.ministry ? ' · '+t(x.ministry) : '');
}
/* An admin's own placements stand apart from the quarter's structure (Nov 2026, Andrew: "as admin, you can override to
   custom add people in ministries and it won't affect the structure" — adminSetOf_ in api.js): a main ministry set here
   holds until a later quarter's structure goes live; what is added to the other ministries or the leading stays. */
function admMainNoteHtml_(s){
  var m=s && s.adminSet && s.adminSet.main;
  if(!m) return '<p class="hint" id="admMainNote" style="margin:4px 0 0">'+esc(t('Usually set by the quarter’s structure. A change here holds until a later quarter’s structure is made live.'))+'</p>';
  return '<p class="hint" id="admMainNote" data-admmainheld="1" style="margin:4px 0 0">✋ '+esc(gpT('Set by an admin in Q{q} {y} — the structure leaves it until a later quarter is made live.',{q:m.q, y:m.y}))+
    ' <button type="button" class="linkbtn inline" data-admmainback="'+esc(s.id)+'" style="width:auto;padding:0">'+esc(t('Hand it back to the structure'))+'</button></p>';
}
function admOvListHtml_(list, id){
  list=(list||[]).filter(Boolean); if(!list.length) return '';
  return '<span class="admOvList" id="'+id+'"><br>✋ '+esc(t('Added by an admin:'))+' '+esc(list.map(function(k){ var p=String(k).split('|'); return t(p[1]||p[0]); }).join(' · '))+'</span>';
}
function admPositionsHtml_(s, d){
  var gps = d.gpRoles!==undefined ? d.gpRoles : (s.gpRoles || (s.gpRole ? [s.gpRole] : []));
  var seat = d.board!==undefined ? d.board : (s.board ? { on:true, role:s.board.role } : { on:false, role:'Advisor' });
  var roles=['President','Secretary','Treasurer','Advisor'];
  if(seat.role && roles.indexOf(seat.role)===-1) roles.push(seat.role);
  var home = d.gpHome!==undefined ? !!d.gpHome : !!s.gpHome;
  return '<div class="admPositions"><div class="admPosHead">🧭 '+esc(t('Positions'))+'</div>'+
    '<p class="hint" style="margin:0 0 6px">'+esc(t('One person can hold several: their campus role (the department and ministry above), YWAM GP places, and a seat on the Advisory Board.'))+'</p>'+
    '<label class="f">🌏 '+esc(t('YWAM GP leadership team'))+'</label><div class="leadsPick admGpPick">'+gpRolesAll_().map(function(r){
      return '<label class="leadOpt"><input type="checkbox" data-admgp="'+esc(r[0])+'"'+(gps.indexOf(r[0])>-1?' checked':'')+'> '+esc(r[1])+'</label>'; }).join('')+'</div>'+
    '<p class="hint" style="margin:4px 0 0">'+esc(t('A job title missing? Add it on the YWAM GP page (☰ → YWAM GP), under YWAM GP job titles.'))+'</p>'+
    '<label class="f remBox" style="margin-top:10px"><input type="checkbox" id="adm_gphome"'+(home?' checked':'')+'> 🌏 '+esc(t('Works for YWAM GP (not in a campus ministry)'))+'</label>'+
    '<p class="hint" id="admGpHomeHint" style="margin:4px 0 0">'+esc(home
      ? gpT('Their job is YWAM GP itself. They still count in {campus}’s staff number, because they live there — but they are off its org chart and its leadership team, and they read both campuses. Tick at least one YWAM GP role above.',{campus:t(campusName(d.campus!==undefined ? d.campus : (s.campus||'')))})
      : t('Tick this for someone whose job is YWAM GP itself. They stay in their campus’s staff number (where they live) and leave its org chart, so their campus seat is free for someone else.'))+'</p>'+
    '<label class="f remBox" style="margin-top:10px"><input type="checkbox" id="adm_board"'+(seat.on?' checked':'')+'> 🛡️ '+esc(t('On the YWAM GP Advisory Board'))+'</label>'+
    '<div class="admBoardRole"'+(seat.on?'':' hidden')+'><label class="f" for="adm_boardrole">'+esc(t('Their role on the board'))+'</label><select id="adm_boardrole">'+
      roles.map(function(r){ return '<option value="'+esc(r)+'"'+(seat.role===r?' selected':'')+'>'+esc(t(r))+'</option>'; }).join('')+'</select>'+
      '<p class="hint" style="margin:4px 0 0">'+esc(t('Their bio, photo and how to reach them for the board are in Admin → Advisory Board.'))+'</p></div></div>';
}
function bindAdmPositions_(admD){
  var gpBoxes=document.querySelectorAll('[data-admgp]');
  gpBoxes.forEach(function(c){ c.onchange=function(){ admD.gpRoles=[].filter.call(gpBoxes, function(x){ return x.checked; }).map(function(x){ return x.getAttribute('data-admgp'); }); }; });
  /* Works for YWAM GP: the campus-job fields fold away; unticked, they come back with the job the person had before */
  var gh=document.getElementById('adm_gphome');
  if(gh) gh.onchange=function(){
    admD.gpHome=gh.checked;
    var s=(S.adminStaff||[]).filter(function(x){ return x.id===S.adminEditId; })[0]||{};
    if(!gh.checked && s.gpHome){ var w=s.gpWas||{}, cm=admD.campus||s.campus; admD.dept=w.dept || deptsFor(cm)[0] || ''; admD.ministry=w.ministry||''; }
    render();
  };
  var bd=document.getElementById('adm_board'), br=document.getElementById('adm_boardrole');
  var keep=function(){ admD.board={ on:!!(bd && bd.checked), role:(br && br.value) || 'Advisor' }; };
  if(bd) bd.onchange=function(){ keep(); var w=document.querySelector('.admBoardRole'); if(w) w.hidden=!bd.checked; };
  if(br) br.onchange=keep;
}
function bindAdmLeads_(admD){
  [['data-admlead','leads'],['data-admmin','ministries']].forEach(function(pair){
    document.querySelectorAll('['+pair[0]+']').forEach(function(c){
      c.onchange=function(){
        var key=c.getAttribute(pair[0]);
        admD[pair[1]]=(admD[pair[1]]||[]).filter(function(k){ return k!==key; });
        if(c.checked) admD[pair[1]].push(key);
      };
    });
  });
}
function adminRefresh_(){ S.adminStaff=null; render(); }
/* adminRefresh_ blanks the whole list to "Loading…" while it re-fetches —
   fine after an approve/merge/delete, where the list itself changed shape.
   A plain edit doesn't need that: nuking S.adminStaff shrinks the page to a
   few lines and back, which is what "it takes you up to the top" was —
   the page didn't jump, its content just briefly got short enough that the
   browser had nowhere left to keep the scroll position. This keeps
   S.adminStaff (and the scroll position) exactly where they were and
   reconciles quietly once the real list is back. */
function adminRefreshQuiet_(){
  run('adminListStaff',[S.auth.user,S.auth.pin],function(d){
    if(d && d.ok) S.adminStaff=d.staff;
    render();
  });
}

/* ---------- HR bindings ---------- */
function hrPut_(d){
  if(!(d && d.ok && d.staff)) return;
  if(!S.hrStaff) return;
  var found=false;
  S.hrStaff=S.hrStaff.map(function(x){ if(x.id===d.staff.id){ found=true; return d.staff; } return x; });
  if(!found) S.hrStaff.push(d.staff);
  S.adminStaff=null;   // the admin's list reads the same people; let it reload
}
function hrFail_(d){ return d && d.err==='not_authorized' ? t('Only HR or an admin can do that.') : d && d.err==='too_large' ? t('That file is too big — keep it under 4 MB.') : d && d.err==='bad_type' ? t('Only a PDF or a photo can be attached.') : d && d.err==='bad_contract' ? t('Pick the month signed and how many years.') : t('Could not save'); }
function bindHr(){
  if(S.view!=='hr') return;

  if(S.hrTab==='docs') bindReqHr_();
  if(!S.hrStaff && !S.hrLoading && !S.hrError){
    S.hrLoading=true;
    run('hrList',[S.auth.user,S.auth.pin],function(d){
      S.hrLoading=false;
      if(d && d.ok){ S.hrStaff=d.staff; S.hrLegalDocs=d.legalDocs||[]; }
      else S.hrError = d && d.err==='not_authorized' ? t('Only HR or an admin can open this.') : (d && d.err) || t('The server answered without the staff list.');
      render();
    }, function(e){ S.hrLoading=false; S.hrError=(e && e.message) || t('Connection problem — try again.'); render(); });
  }
  var rt=document.getElementById('hrRetry');
  if(rt) rt.onclick=function(){ S.hrError=''; render(); };
  var back=document.getElementById('hrBack');
  if(back) back.onclick=function(){
    var to=back.getAttribute('data-hrback')||'week'; gpTap();
    if(to==='hrdash'){ hdBack_(); return; }
    if(to==='week') S.view='week';
    else if(to==='cands'){ S.hrTab='cands'; S.hrSub='home'; S.candForm=null; }
    else if(to==='cand'){ S.hrTab='cands'; S.hrSub='cand'; S.candForm=null; }
    else { S.hrSub='home'; S.hrContractForm=null; }
    render();
  };
  document.querySelectorAll('[data-hrtab]').forEach(function(b){
    b.onclick=function(){ gpTap(); S.hrTab=b.getAttribute('data-hrtab'); S.hrSub='home'; render(); };
  });
  bindCands_();
  document.querySelectorAll('[data-hrperson]').forEach(function(b){
    b.onclick=function(){ gpTap(); S.hrPersonId=b.getAttribute('data-hrperson'); S.hrSub='person'; S.hrContractForm=null; S.hrArchiveDraft=null; render(); };
  });
  document.querySelectorAll('[data-hrcampustab]').forEach(function(b){
    b.onclick=function(){ gpTap(); S.hrCampusTab=b.getAttribute('data-hrcampustab'); render(); };
  });
  var sa=document.getElementById('hrShowArchived');
  if(sa) sa.onchange=function(){ S.hrShowArchived=sa.checked; render(); };
  document.querySelectorAll('[data-hrstatusf]').forEach(function(b){ b.onclick=function(){ gpTap(); S.hrStatusF=b.getAttribute('data-hrstatusf'); render(); }; });
  document.querySelectorAll('[data-hrgroupby]').forEach(function(b){ b.onclick=function(){ gpTap(); S.hrGroupBy=b.getAttribute('data-hrgroupby'); render(); }; });
  var hs=document.getElementById('hrSearch');
  var hrFilter_=function(){
    var q=(S.hrSearch||'').trim().toLowerCase(), any=false;
    document.querySelectorAll('#hrList [data-hrrow]').forEach(function(row){
      var show=!q || (row.getAttribute('data-hrrow')||'').indexOf(q)>-1;
      row.style.display=show?'':'none'; if(show) any=true;
    });
    document.querySelectorAll('[data-hrgroup]').forEach(function(g){
      var some=[].some.call(g.querySelectorAll('[data-hrrow]'), function(r){ return r.style.display!=='none'; });
      g.style.display = some ? '' : 'none';
    });
    var empty=document.getElementById('hrSearchEmpty');
    if(empty) empty.style.display=(q && !any)?'':'none';
  };
  if(hs){ hs.oninput=function(){ S.hrSearch=hs.value; hrFilter_(); }; hrFilter_(); }

  // --- one person ---
  var pid=S.hrPersonId;
  var person=(S.hrStaff||[]).filter(function(x){ return x.id===pid; })[0];
  if(S.hrSub!=='person' || !person) return;
  var sc=document.getElementById('hrSendContract');
  if(sc) sc.onclick=function(){ gpTap(); var cur=hrCurrent_(person), paper=cur && !(cur.digital && cur.digital.status==='signed');
    S.hrSendForm={ staffId:pid, from: paper ? cur.signed : todayStr().slice(0,7), years: paper ? cur.years : 2, redo: !!paper }; S.hrContractForm=null; render(); var el=document.getElementById('hrSendForm'); if(el) el.scrollIntoView({ behavior:'smooth', block:'center' }); };
  var sf=document.getElementById('hr_send_from'); if(sf) sf.onchange=sf.oninput=function(){ S.hrSendForm.from=sf.value; };
  var sy=document.getElementById('hr_send_years'); if(sy) sy.onchange=sy.oninput=function(){ S.hrSendForm.years=sy.value; };   // any length, in quarters of a year
  var sx=document.getElementById('hrSendCancel'); if(sx) sx.onclick=function(){ S.hrSendForm=null; render(); };
  var ss2=document.getElementById('hrSendSave');
  if(ss2) ss2.onclick=function(){
    if(S.busy) return; var f=S.hrSendForm; if(!f.from){ showMsg(t('Choose the month it starts.')); return; }
    var yrs=Number(f.years);
    if(!(yrs>=0.25 && yrs<=30)){ showMsg(t('Enter how many years, from 0.25 to 30.')); return; }
    S.busy=true; render();
    run('hrSendContract',[S.auth.user,S.auth.pin,pid,{ from:f.from, years:Math.round(yrs*4)/4 }],function(d){
      S.busy=false;
      if(d && d.ok){ S.hrStaff=S.hrStaff.map(function(x){ return x.id===pid ? d.staff : x; }); S.hrSendForm=null; showMsg(t('Ready — copy or share the link and send it to them')); render();
        var card=document.querySelector('[data-hrcontract="'+d.contractId+'"]'); if(card && card.scrollIntoView) card.scrollIntoView({ behavior:'smooth', block:'center' }); return; }
      showMsg(hrFail_(d));
      render();
    }, function(){ S.busy=false; showMsg(t('Connection problem — try again.')); render(); });
  };
  var openPdf_=function(b, fn, args){ b.disabled=true; run(fn, [S.auth.user,S.auth.pin].concat(args), function(d){ b.disabled=false; if(d && d.ok) hrOpenDataUrl_(d.dataUrl, d.name); else showMsg(hrFail_(d)); }, function(){ b.disabled=false; showMsg(t('Connection problem — try again.')); }); };
  document.querySelectorAll('[data-hrlegalpdf]').forEach(function(b){ b.onclick=function(){ openPdf_(b, 'hrLegalPdf', [pid, b.getAttribute('data-hrlegalpdf')]); }; });
  document.querySelectorAll('[data-hrcontractpdf]').forEach(function(b){ b.onclick=function(){ openPdf_(b, 'hrContractPdf', [pid, b.getAttribute('data-hrcontractpdf')]); }; });
  /* the contract link: copy it, or share it straight into a message */
  document.querySelectorAll('[data-hrcopylink]').forEach(function(b){ b.onclick=function(){ gpTap(); var url=b.getAttribute('data-hrcopylink');
    var done=function(){ showMsg(t('Link copied — send it to them')); };
    if(navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(done, function(){ var i=document.getElementById('hrContractLink'); if(i){ i.select(); try{ document.execCommand('copy'); }catch(e){} } done(); });
    else { var i=document.getElementById('hrContractLink'); if(i){ i.select(); try{ document.execCommand('copy'); }catch(e){} } done(); } }; });
  document.querySelectorAll('[data-hrsharelink]').forEach(function(b){ b.onclick=function(){ gpTap(); try { navigator.share({ title:t('Staff contract'), text:t('Please read, fill out and sign your YWAM staff contract:'), url:b.getAttribute('data-hrsharelink') }); } catch(e){} }; });
  var ac=document.getElementById('hrAddContract');
  if(ac) ac.onclick=function(){ gpTap(); S.hrContractForm={ staffId:pid, id:'', signed:'', years:'', notes:'', campus:person.campus }; render(); var el=document.getElementById('hrContractForm'); if(el) el.scrollIntoView({behavior:'smooth',block:'start'}); };
  document.querySelectorAll('[data-hredit]').forEach(function(b){
    b.onclick=function(){
      var c=(person.contracts||[]).filter(function(x){ return x.id===b.getAttribute('data-hredit'); })[0]; if(!c) return;
      S.hrContractForm={ staffId:pid, id:c.id, signed:c.signed, years:c.years, notes:c.notes||'', campus:hrContractCampus_(person, c) }; render();
    };
  });
  ['hr_signed','hr_years','hr_notes'].forEach(function(id){
    var el=document.getElementById(id);
    if(el) el.oninput=el.onchange=function(){ if(!S.hrContractForm) return; S.hrContractForm[id==='hr_signed'?'signed':id==='hr_years'?'years':'notes']=el.value; };
  });
  document.querySelectorAll('[data-hrcampus]').forEach(function(b){ b.onclick=function(){ if(!S.hrContractForm) return; gpTap(); S.hrContractForm.campus=b.getAttribute('data-hrcampus'); render(); }; });
  document.querySelectorAll('[data-hrstartedit]').forEach(function(b){ b.onclick=function(){ gpTap(); var k=b.getAttribute('data-hrstartedit'), st=k==='ywam' ? null : hrStartOf_(person, k.slice(6));
    S.hrStartEdit={ staffId:pid, key:k, value: k==='ywam' ? (person.ywamSince==null?'':String(person.ywamSince)) : (st ? st.month : '') }; render();
    var el=document.getElementById('hr_start'); if(el) el.focus(); }; });
  var se=S.hrStartEdit && S.hrStartEdit.staffId===pid ? S.hrStartEdit : null;
  if(se){
    var sin=document.getElementById('hr_start');
    if(sin){ sin.oninput=sin.onchange=function(){ se.value=sin.value; }; sin.onkeydown=function(e){ if(e.key==='Enter'){ e.preventDefault(); var b=document.getElementById('hrStartSave'); if(b) b.click(); } }; }
    var scn=document.getElementById('hrStartCancel'); if(scn) scn.onclick=function(){ S.hrStartEdit=null; render(); };
    var ss=document.getElementById('hrStartSave');
    if(ss) ss.onclick=function(){
      if(S.busy) return;
      var v=String(se.value||'').trim(), body={};
      if(se.key==='ywam'){
        if(v && !(/^\d{4}$/.test(v) && Number(v)>=1960 && Number(v)<=new Date().getFullYear())){ showMsg(t('Started with YWAM: a year like 2003, or leave it empty.')); return; }
        if(v && hrPeriods_(person).some(function(x){ return x.set && Number(x.from.slice(0,4))<Number(v); })){ showMsg(t('They can’t have started here before they joined YWAM.')); return; }
        body.ywamSince = v ? Number(v) : '';
      } else {
        if(v && (!/^\d{4}-\d{2}$/.test(v) || v>todayStr().slice(0,7))){ showMsg(t('Pick the month they started here, or leave it empty.')); return; }
        if(v && person.ywamSince && Number(v.slice(0,4))<Number(person.ywamSince)){ showMsg(t('They can’t have started here before they joined YWAM.')); return; }
        body.starts={}; body.starts[se.key.slice(6)]=v;
      }
      S.busy=true; ss.disabled=true;
      run('hrSaveStart',[S.auth.user,S.auth.pin,pid,body],function(r){
        S.busy=false;
        if(r && r.ok){ hrPut_(r); S.hrStartEdit=null; showMsg(t('Start dates saved')); }
        else showMsg(r && r.err==='bad_base_since' ? t('Pick the month they started here, or leave it empty.') : r && r.err==='base_before_ywam' ? t('They can’t have started here before they joined YWAM.') : hrFail_(r));
        render();
      });
    };
  }
  var cc=document.getElementById('hrContractCancel');
  if(cc) cc.onclick=function(){ S.hrContractForm=null; render(); };
  var cs=document.getElementById('hrContractSave');
  if(cs) cs.onclick=function(){
    if(S.busy || !S.hrContractForm) return;
    var f=S.hrContractForm;
    if(!/^\d{4}-\d{2}$/.test(f.signed||'')){ showMsg(t('Pick the month the contract was signed.')); return; }
    var yrs=Number(f.years); if(!(yrs>0)){ showMsg(t('How many years did they commit to?')); return; }
    S.busy=true; cs.disabled=true; cs.textContent=t('Saving…');
    run('hrSaveContract',[S.auth.user,S.auth.pin,pid,{ id:f.id||'', signed:f.signed, years:yrs, notes:f.notes||'', campus:f.campus||person.campus }],function(d){
      S.busy=false;
      if(d && d.ok){ hrPut_(d); S.hrContractForm=null; showMsg(t('Contract saved')); } else showMsg(hrFail_(d));
      render();
    });
  };
  var cd=document.getElementById('hrContractDelete');
  if(cd) cd.onclick=function(){
    if(S.busy || !S.hrContractForm || !S.hrContractForm.id) return;
    if(!gpAsk_(t('Delete this contract and anything attached to it?'))) return;
    S.busy=true;
    run('hrDeleteContract',[S.auth.user,S.auth.pin,pid,S.hrContractForm.id],function(d){
      S.busy=false; if(d && d.ok){ hrPut_(d); S.hrContractForm=null; showMsg(t('Contract deleted')); } else showMsg(hrFail_(d)); render();
    });
  };
  document.querySelectorAll('[data-hrattach]').forEach(function(inp){
    inp.onchange=function(){
      var file=inp.files && inp.files[0]; if(!file) return;
      var cid=inp.getAttribute('data-hrattach');
      if(file.size>4*1024*1024){ showMsg(t('That file is too big — keep it under 4 MB.')); inp.value=''; return; }
      var mime=file.type || (/\.pdf$/i.test(file.name)?'application/pdf':'');
      var reader=new FileReader();
      reader.onload=function(){
        var b64=String(reader.result||'').split(',')[1]||'';
        S.busy=true; showMsg(t('Uploading…'));
        run('hrUploadFile',[S.auth.user,S.auth.pin,pid,cid,file.name,mime,b64],function(d){
          S.busy=false; if(d && d.ok){ hrPut_(d); showMsg(t('Attached')); } else showMsg(hrFail_(d)); render();
        }, function(e){ S.busy=false; showMsg(t('Connection problem — try again.')); render(); });
      };
      reader.readAsDataURL(file);
    };
  });
  document.querySelectorAll('[data-hrfileopen]').forEach(function(b){
    b.onclick=function(){
      var fid=b.getAttribute('data-hrfileopen'); b.disabled=true; b.textContent=t('Opening…');
      run('hrGetFile',[S.auth.user,S.auth.pin,fid],function(d){
        b.disabled=false; b.textContent=t('Open');
        if(!(d && d.ok)){ showMsg(hrFail_(d)); return; }
        hrOpenDataUrl_(d.dataUrl, d.name);
      }, function(e){ b.disabled=false; b.textContent=t('Open'); showMsg(t('Connection problem — try again.')); });
    };
  });
  document.querySelectorAll('[data-hrfiledel]').forEach(function(b){
    b.onclick=function(){
      var v=b.getAttribute('data-hrfiledel'), i=v.indexOf('|'), cid=v.slice(0,i), fid=v.slice(i+1);
      if(!gpAsk_(t('Remove this attachment?'))) return;
      S.busy=true;
      run('hrDeleteFile',[S.auth.user,S.auth.pin,pid,cid,fid],function(d){ S.busy=false; if(d && d.ok){ hrPut_(d); showMsg(t('Removed')); } else showMsg(hrFail_(d)); render(); });
    };
  });
  ['hr_left','hr_reason'].forEach(function(id){
    var el=document.getElementById(id);
    if(el) el.oninput=el.onchange=function(){ S.hrArchiveDraft=S.hrArchiveDraft && S.hrArchiveDraft.staffId===pid ? S.hrArchiveDraft : { staffId:pid, at:(document.getElementById('hr_left')||{}).value||todayStr(), reason:'' }; S.hrArchiveDraft[id==='hr_left'?'at':'reason']=el.value; };
  });
  var ar=document.getElementById('hrArchive');
  if(ar) ar.onclick=function(){
    if(S.busy) return;
    var at=(document.getElementById('hr_left')||{}).value||todayStr(), reason=(document.getElementById('hr_reason')||{}).value||'';
    if(!gpAsk_(gpT('Archive {name}? They come off the roster and the staff count, and can no longer sign in. You can bring them back later.',{name:person.name}))) return;
    S.busy=true;
    run('hrArchive',[S.auth.user,S.auth.pin,pid,{ at:at, reason:reason }],function(d){ S.busy=false; if(d && d.ok){ hrPut_(d); S.hrArchiveDraft=null; showMsg(gpT('{name} archived',{name:person.name})); } else showMsg(d && d.err==='self_archive' ? t('You can’t archive yourself.') : hrFail_(d)); render(); });
  };
  var un=document.getElementById('hrUnarchive');
  if(un) un.onclick=function(){
    if(S.busy) return; S.busy=true;
    run('hrUnarchive',[S.auth.user,S.auth.pin,pid],function(d){ S.busy=false; if(d && d.ok){ hrPut_(d); showMsg(gpT('{name} is back on the roster',{name:person.name})); } else showMsg(hrFail_(d)); render(); });
  };
}
/* ---------- Candidates bindings ---------- */
function candPut_(d){
  if(!(d && d.ok && d.candidate) || !S.cands) return;
  var found=false;
  S.cands=S.cands.map(function(x){ if(x.id===d.candidate.id){ found=true; return d.candidate; } return x; });
  if(!found) S.cands.push(d.candidate);
}
function candFail_(d){ return d && d.err==='not_authorized' ? t('Only HR or an admin can do that.') : d && d.err==='bad_candidate' ? t('Give them a name first.') : t('Could not save'); }
function bindCands_(){
  if(S.view!=='hr' || S.hrTab!=='cands') return;
  if(!S.cands && !S.candsLoading && !S.candsError){
    S.candsLoading=true;
    run('hrCandidates',[S.auth.user,S.auth.pin],function(d){
      S.candsLoading=false;
      if(d && d.ok) S.cands=d.candidates||[];
      else S.candsError = d && d.err==='not_authorized' ? t('Only HR or an admin can open this.') : (d && d.err) || t('The server answered without the candidates.');
      render();
    }, function(e){ S.candsLoading=false; S.candsError=(e && e.message) || t('Connection problem — try again.'); render(); });
  }
  var rt=document.getElementById('candsRetry');
  if(rt) rt.onclick=function(){ S.candsError=''; render(); };
  var add=document.getElementById('candAdd');
  if(add) add.onclick=function(){ gpTap(); S.candForm=candBlank_(); S.hrSub='candform'; render(); };
  document.querySelectorAll('[data-candperson]').forEach(function(b){
    b.onclick=function(){ gpTap(); S.candPersonId=b.getAttribute('data-candperson'); S.hrSub='cand'; S.candNoteDraft=''; render(); };
  });
  document.querySelectorAll('[data-candtype]').forEach(function(b){ b.onclick=function(){ gpTap(); S.candType=b.getAttribute('data-candtype'); render(); }; });
  document.querySelectorAll('[data-candstage]').forEach(function(b){ b.onclick=function(){ gpTap(); S.candStage=b.getAttribute('data-candstage'); render(); }; });
  var sa=document.getElementById('candShowArchived');
  if(sa) sa.onchange=function(){ S.candShowArchived=sa.checked; render(); };
  var cs=document.getElementById('candSearch');
  var filter_=function(){
    var q=(S.candSearch||'').trim().toLowerCase(), any=false;
    document.querySelectorAll('#candList [data-candrow]').forEach(function(row){ var show=!q || (row.getAttribute('data-candrow')||'').indexOf(q)>-1; row.style.display=show?'':'none'; if(show) any=true; });
    var empty=document.getElementById('candSearchEmpty'); if(empty) empty.style.display=(q && !any)?'':'none';
  };
  if(cs){ cs.oninput=function(){ S.candSearch=cs.value; filter_(); }; filter_(); }

  // --- the form (add / edit details) ---
  document.querySelectorAll('[data-cf]').forEach(function(el){
    var f=function(){ if(S.candForm) S.candForm[el.getAttribute('data-cf')]=el.value; };
    el.oninput=f; el.onchange=f;
  });
  var cc=document.getElementById('candCancel');
  if(cc) cc.onclick=function(){ var wasEdit=!!(S.candForm&&S.candForm.id); S.candForm=null; S.hrSub=wasEdit?'cand':'home'; render(); };
  var sv=document.getElementById('candSave');
  if(sv) sv.onclick=function(){
    if(S.busy || !S.candForm) return;
    var f=S.candForm;
    if(!(f.name||'').trim()){ showMsg(t('Give them a name first.')); return; }
    S.busy=true; sv.disabled=true; sv.textContent=t('Saving…');
    run('hrSaveCandidate',[S.auth.user,S.auth.pin,f],function(d){
      S.busy=false;
      if(d && d.ok){ candPut_(d); S.candForm=null; S.candPersonId=d.candidate.id; S.hrSub='cand'; showMsg(t('Saved')); }
      else showMsg(candFail_(d));
      render();
    });
  };

  // --- one candidate ---
  var c=(S.cands||[]).filter(function(x){ return x.id===S.candPersonId; })[0];
  if(S.hrSub!=='cand' || !c) return;
  var save=function(patch, msg){
    if(S.busy) return; S.busy=true;
    var doc={}; for(var k in c) if(k!=='log' && k!=='archived') doc[k]=c[k];
    for(var k2 in patch) doc[k2]=patch[k2];
    run('hrSaveCandidate',[S.auth.user,S.auth.pin,doc],function(d){ S.busy=false; if(d && d.ok){ candPut_(d); if(msg) showMsg(msg); } else showMsg(candFail_(d)); render(); });
  };
  var ed=document.getElementById('candEdit');
  if(ed) ed.onclick=function(){ S.candForm={}; for(var k in c) if(k!=='log' && k!=='archived') S.candForm[k]=c[k]; S.hrSub='candform'; render(); };
  document.querySelectorAll('[data-candmove]').forEach(function(b){
    b.onclick=function(){ var st=b.getAttribute('data-candmove'); if(st===c.stage) return; gpTap(); save({ stage:st }, gpT('Moved to {stage}',{stage:candStageLabel_(st)})); };
  });
  var lk=document.getElementById('candLink');
  if(lk) lk.onchange=function(){ save({ staffId:lk.value }, lk.value ? t('Linked to their account') : t('Link removed')); };
  var os=document.getElementById('candOpenStaff');
  if(os) os.onclick=function(){ S.hrTab='staff'; S.hrSub='person'; S.hrPersonId=os.getAttribute('data-staff'); render(); };
  var ns=document.getElementById('candNextSave');
  if(ns) ns.onclick=function(){ save({ nextStep:(document.getElementById('cand_next')||{}).value||'', nextDate:(document.getElementById('cand_nextdate')||{}).value||'' }, t('Next step saved')); };
  var nt=document.getElementById('candNote');
  if(nt) nt.oninput=function(){ S.candNoteDraft=nt.value; };
  var na=document.getElementById('candNoteAdd');
  if(na) na.onclick=function(){
    var text=(nt?nt.value:'').trim(); if(!text){ showMsg(t('Write the note first.')); return; }
    if(S.busy) return; S.busy=true;
    run('hrCandidateNote',[S.auth.user,S.auth.pin,c.id,text],function(d){ S.busy=false; if(d && d.ok){ candPut_(d); S.candNoteDraft=''; } else showMsg(candFail_(d)); render(); });
  };
  var ar=document.getElementById('candArchive');
  if(ar) ar.onclick=function(){
    if(S.busy) return;
    var why=(document.getElementById('cand_why')||{}).value||'', note=(document.getElementById('cand_whynote')||{}).value||'';
    if(!gpAsk_(gpT('Archive {name}? They stay in the list, marked archived, and can be brought back.',{name:c.name}))) return;
    S.busy=true;
    run('hrArchiveCandidate',[S.auth.user,S.auth.pin,c.id,{ reason: why+(note?' — '+note:'') }],function(d){ S.busy=false; if(d && d.ok){ candPut_(d); showMsg(gpT('{name} archived',{name:c.name})); } else showMsg(candFail_(d)); render(); });
  };
  var un=document.getElementById('candUnarchive');
  if(un) un.onclick=function(){
    if(S.busy) return; S.busy=true;
    run('hrArchiveCandidate',[S.auth.user,S.auth.pin,c.id,null],function(d){ S.busy=false; if(d && d.ok){ candPut_(d); showMsg(t('Back in the pipeline')); } else showMsg(candFail_(d)); render(); });
  };
}

/* A data: URL can't be opened as a top-level page in most browsers, so the
   bytes go into a Blob and the Blob's URL opens in a new tab. */
function hrOpenDataUrl_(dataUrl, name){
  try {
    var m=/^data:([^;]+);base64,(.*)$/.exec(dataUrl); if(!m) throw new Error('bad');
    var bin=atob(m[2]), arr=new Uint8Array(bin.length);
    for(var i=0;i<bin.length;i++) arr[i]=bin.charCodeAt(i);
    var url=URL.createObjectURL(new Blob([arr],{type:m[1]}));
    var a=document.createElement('a'); a.href=url; a.target='_blank'; a.rel='noopener';
    if(!/^(application\/pdf|image\/)/.test(m[1])) a.download=name||'file';
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
    setTimeout(function(){ URL.revokeObjectURL(url); }, 60000);
  } catch(e){ showMsg(t('Could not open the file')); }
}

function bindAdmin(){
  if(S.view!=='admin' || !S.me || !S.me.isAdmin) return;
  var unarch=document.getElementById('adminUnarchive');
  if(unarch) unarch.onclick=function(){ var pid=S.adminPersonId, who=(S.adminStaff||[]).filter(function(p){ return p.id===pid; })[0]; if(!who || S.busy) return;
    if(!gpAsk_(gpT('Bring {name} back? They can sign in again and are counted on the base.',{name:who.name}))) return;
    S.busy=true; run('hrUnarchive',[S.auth.user,S.auth.pin,pid],function(d){ S.busy=false;
      if(d && d.ok){ showMsg(gpT('{name} is back on the roster',{name:who.name})); adminRefreshQuiet_(); } else { showMsg(t('Could not save')); render(); } }, function(){ S.busy=false; showMsg(t('Could not save')); render(); }); };
  var back=document.getElementById('adminBack');
  if(back) back.onclick=function(){
    var to=back.getAttribute('data-adminback')||'week';
    gpTap();
    if(to==='week') S.view='week'; else S.adminSub=to;
    render();
  };
  document.querySelectorAll('[data-adminperson]').forEach(function(b){
    b.onclick=function(){ gpTap(); if(S.adminSub!=='person') S.adminPersonFrom=S.adminSub; S.adminPersonId=b.getAttribute('data-adminperson'); S.adminSub='person'; S.adminEditId=null; S.adminEditDraft=null; render(); };
  });

  document.querySelectorAll('[data-adminsub]').forEach(function(b){
    b.onclick=function(){ gpTap(); if(b.getAttribute('data-adminsub')==='shunt'){ shOpen_('admin'); return; } S.adminSub=b.getAttribute('data-adminsub'); if(S.adminSub==='loose') S.adminLoose=null; if(S.adminSub==='use'){ S.adminUse={}; S.adminFeat={}; S.adminUseBand=''; } if(S.adminSub==='students'){ S.adminStu=null; S.stuList=null; S.stuArchSchool=null; } render(); };
  });
  bindStudentsAdmin_();
  document.querySelectorAll('[data-admincampustab]').forEach(function(b){
    b.onclick=function(){ gpTap(); S.adminCampusTab=b.getAttribute('data-admincampustab'); render(); };
  });
  document.querySelectorAll('[data-adminmentorcampus]').forEach(function(b){
    b.onclick=function(){ gpTap(); S.adminMentorCampus=b.getAttribute('data-adminmentorcampus'); render(); };
  });
  // --- portal access ---
  document.querySelectorAll('[data-adminportalcampus]').forEach(function(b){
    b.onclick=function(){ gpTap(); S.adminPortalCampus=b.getAttribute('data-adminportalcampus'); render(); };
  });
  var portalFlag=function(attr, key){
    document.querySelectorAll('['+attr+']').forEach(function(cb){
      cb.onchange=function(){
        var id=cb.getAttribute(attr), payload={}; payload[key]=cb.checked;
        cb.disabled=true;
        run('adminUpdateStaff',[S.auth.user,S.auth.pin,id,payload],function(d){
          if(d && d.ok){ if(S.adminStaff && d.staff) S.adminStaff=S.adminStaff.map(function(x){ return x.id===id ? d.staff : x; }); showMsg(cb.checked ? t('Access granted') : t('Access removed')); }
          else showMsg(t('Could not save'));
          render();
        });
      };
    });
  };
  portalFlag('data-portalstaff','portalStaff'); portalFlag('data-portaladmin','portalAdmin');
  document.querySelectorAll('[data-portalscopeopen]').forEach(function(b){ b.onclick=function(){
    var id=b.getAttribute('data-portalscopeopen'); S.portalScopeOpen = S.portalScopeOpen===id ? null : id; render(); }; });
  document.querySelectorAll('[data-portalscope]').forEach(function(b){ b.onclick=function(){
    var v=b.getAttribute('data-portalscope'), cut=v.lastIndexOf('|'), id=v.slice(0,cut), key=v.slice(cut+1);
    var x=(S.adminStaff||[]).filter(function(p){ return p.id===id; })[0]; if(!x) return;
    var val;
    if(key==='auto') val=null;
    else if(key==='all') val='all';
    else {
      var cur = Array.isArray(x.portalScope) && x.portalScope.indexOf('all')===-1 ? x.portalScope.slice()
        : (!x.portalScope && Array.isArray(x.portalSees) ? x.portalSees.slice() : []);
      var i=cur.indexOf(key); if(i>-1) cur.splice(i,1); else cur.push(key);
      val=cur;
    }
    b.disabled=true;
    run('adminUpdateStaff',[S.auth.user,S.auth.pin,id,{ portalScope:val }],function(d){
      if(d && d.ok){ if(S.adminStaff && d.staff) S.adminStaff=S.adminStaff.map(function(p){ return p.id===id ? d.staff : p; }); showMsg(t('Saved')); }
      else showMsg(t('Could not save'));
      render();
    });
  }; });
  // --- leave, everyone's ---
  if(S.adminSub==='leave' && !S.adminLeave && !S.adminLeaveLoading && !S.adminLeaveError){
    S.adminLeaveLoading=true;
    run('adminListTrips',[S.auth.user,S.auth.pin],function(d){
      S.adminLeaveLoading=false;
      if(d && d.ok) S.adminLeave=d; else S.adminLeaveError=(d && d.err) || t('The server answered without the leave requests.');
      render();
    }, function(e){ S.adminLeaveLoading=false; S.adminLeaveError=(e && e.message) || t('Connection problem — try again.'); render(); });
  }
  var alr=document.getElementById('adminLeaveRetry');
  if(alr) alr.onclick=function(){ S.adminLeaveError=''; render(); };
  document.querySelectorAll('[data-adminleavecampus]').forEach(function(b){
    b.onclick=function(){ gpTap(); S.adminLeaveCampus=b.getAttribute('data-adminleavecampus'); render(); };
  });
  var holDraft=function(){ if(!S.holDraft) S.holDraft=((S.adminLeave||{}).holidaysDated||[]).map(function(x){ return { id:x.id, name:x.name, from:x.from, to:x.to }; }); return S.holDraft; };
  document.querySelectorAll('[data-hol]').forEach(function(inp){ inp.onchange=inp.oninput=function(){ holDraft()[Number(inp.getAttribute('data-hol'))][inp.getAttribute('data-hf')]=inp.value; }; });
  document.querySelectorAll('[data-holdel]').forEach(function(b){ b.onclick=function(){ holDraft().splice(Number(b.getAttribute('data-holdel')),1); render(); }; });
  var hla=document.getElementById('holAdd'); if(hla) hla.onclick=function(){ holDraft().push({ id:'', name:'Pchum Ben', from:'', to:'' }); render(); };
  var hls=document.getElementById('holSave');
  if(hls) hls.onclick=function(){
    if(S.busy) return; S.busy=true; hls.disabled=true;
    run('adminSaveHolidays',[S.auth.user,S.auth.pin,holDraft().filter(function(x){ return x.from; })],function(d){
      S.busy=false;
      if(d && d.ok){ S.adminLeave=d; S.holDraft=null; run('getMyTrips',[S.auth.user,S.auth.pin],function(m){ if(m && m.ok){ S.trips=m; render(); } }); showMsg(t('Holidays saved — everyone’s days are counted again')); } else showMsg(t('Could not save'));
      render();
    });
  };
  var aly=document.getElementById('adminLeaveYear');
  if(aly) aly.onchange=function(){ S.adminLeaveYear=Number(aly.value); render(); };
  var decideLeave=function(id, approve){
    if(S.busy) return; S.busy=true;
    run('adminDecideTrip',[S.auth.user,S.auth.pin,id,approve],function(d){
      S.busy=false;
      if(d && d.ok){ S.adminLeave=d; showMsg(approve ? t('Approved') : t('Declined')); } else showMsg(d && d.err==='already_decided' ? t('Someone already decided this one.') : t('Could not save'));
      render();
    });
  };
  document.querySelectorAll('[data-adminleaveok]').forEach(function(b){ b.onclick=function(){ decideLeave(b.getAttribute('data-adminleaveok'), true); }; });
  document.querySelectorAll('[data-adminleaveno]').forEach(function(b){ b.onclick=function(){ if(gpAsk_(t('Decline this leave request?'))) decideLeave(b.getAttribute('data-adminleaveno'), false); }; });
  bindAdmLeaveEdit_();

  /* The search survives a re-render. Tapping a row rebuilds the Admin page
     (that's how the row opens), and the box used to come back empty with
     every account showing again — the person you'd just searched for
     dropped back into the full list, which read as "selecting a staff
     bugs". The query lives in S.adminSearch, the box is refilled from it,
     and the filter is applied once here as well as on every keystroke. */
  document.querySelectorAll('[data-adminggl]').forEach(function(b){
    b.onclick=function(){ S.adminGgl = b.getAttribute('data-adminggl')==='1'; render(); };
  });
  var asr=document.getElementById('adminSearch');
  var adminFilter_=function(){
    var q=(S.adminSearch||'').trim().toLowerCase();
    var anyVisible=false;
    document.querySelectorAll('[data-adminrow]').forEach(function(row){
      var hay=row.getAttribute('data-adminrow')||'';
      var show=!q || hay.indexOf(q)>-1;
      row.style.display = show?'':'none';
      if(show) anyVisible=true;
    });
    document.querySelectorAll('[data-admingroup]').forEach(function(g){
      var any=[].some.call(g.querySelectorAll('[data-adminrow]'), function(r){ return r.style.display!=='none'; });
      g.style.display = any ? '' : 'none';
    });
    var empty=document.getElementById('adminSearchEmpty');
    if(empty) empty.style.display = (q && !anyVisible) ? '' : 'none';
    var af=document.getElementById('adminArchFold');
    if(af && q){ var hit=[].some.call(af.querySelectorAll('[data-adminrow]'), function(r){ return r.style.display!=='none'; }); if(hit) af.open=true; }
  };
  var afold=document.getElementById('adminArchFold');
  if(afold) afold.addEventListener('toggle', function(){ if(!(S.adminSearch||'').trim()) S.adminArchOpen=afold.open; });
  if(asr){
    asr.oninput=function(){ S.adminSearch=asr.value; adminFilter_(); };
    adminFilter_();
  }


  var amc=document.getElementById('adminMetricCampusSel');
  if(amc) amc.onchange=function(){ S.adminMetricCampus=amc.value; S.adminMetricMinistry=''; render(); };
  var amd=document.getElementById('adminMetricDeptSel');
  if(amd) amd.onchange=function(){ S.adminMetricDept=amd.value; S.adminMetricMinistry=''; render(); };
  var amm=document.getElementById('adminMetricMinSel');
  if(amm) amm.onchange=function(){ S.adminMetricMinistry=amm.value; render(); };

  var bcText=document.getElementById('broadcastText');
  if(bcText) bcText.oninput=function(){ S.broadcastDraft=bcText.value; };
  var bcSend=document.getElementById('broadcastSendBtn');
  if(bcSend) bcSend.onclick=function(){
    var text=(S.broadcastDraft||'').trim();
    if(!text){ showMsg(t('Write something first.')); return; }
    bcSend.disabled=true; bcSend.textContent=t('Sending…');
    run('sendBroadcast',[S.auth.user,S.auth.pin,text],function(d){
      bcSend.disabled=false; bcSend.textContent=t('Send to everyone');
      if(d && d.ok){
        S.broadcasts=d.broadcasts||[]; S.broadcastDraft='';
        showMsg(t('Sent to everyone'));
        render();
      } else showMsg(t('That didn’t save — try again.'));
    });
  };

  if(S.adminSub==='use' && S.adminUseView!=='feat'){
    S.adminUse=S.adminUse||{};
    var uc=CAMPUSES.some(function(c){ return c.id===S.adminCampusTab; }) ? S.adminCampusTab : S.me.campus;
    if(!S.adminUse[uc] && !S.adminUseLoading){
      S.adminUseLoading=true;
      run('adminAppUse',[S.auth.user,S.auth.pin,uc],function(d){ S.adminUseLoading=false; S.adminUse[uc]=(d && d.ok) ? d : { ok:false }; if(S.view==='admin') render(); },
        function(){ S.adminUseLoading=false; S.adminUse[uc]={ ok:false }; if(S.view==='admin') render(); });
    }
    document.querySelectorAll('[data-useband]').forEach(function(b){ b.onclick=function(){ gpTap(); var v=b.getAttribute('data-useband'); S.adminUseBand = S.adminUseBand===v ? '' : v; render(); }; });
    document.querySelectorAll('[data-usesort]').forEach(function(b){ b.onclick=function(){ gpTap(); S.adminUseSort=b.getAttribute('data-usesort'); render(); }; });
    var ua=document.getElementById('adminUseAll'); if(ua) ua.onclick=function(){ S.adminUseBand=''; render(); };
    var ur=document.getElementById('adminUseRetry'); if(ur) ur.onclick=function(){ delete S.adminUse[uc]; render(); };
    var uv=document.getElementById('adminUseCsv'); if(uv) uv.onclick=function(){
      var U=S.adminUse[uc]; if(!U || !U.ok) return;
      dtsFinCsv_('App use - '+campusShort(uc)+' - '+U.today, ['Name','Department','Ministry','Days used, last 30','Days used, last 7','Last used','Minutes in the app, last 30','Minutes in the app, last 7'],
        (U.people||[]).slice().sort(function(a,b){ return b.d30-a.d30; }).map(function(x){ return [x.name, x.dept, x.ministry, x.d30, x.d7, x.last, Math.round((x.secs30||0)/60), Math.round((x.secs7||0)/60)]; }));
    };
  }
  if(S.adminSub==='loose' && S.adminLoose===null && !S.adminLooseLoading){
    S.adminLooseLoading=true;
    run('adminLooseEnds',[S.auth.user,S.auth.pin],function(d){
      S.adminLooseLoading=false;
      S.adminLoose=(d && d.ok) ? d : { ok:false };
      if(S.view==='admin') render();
    }, function(){ S.adminLooseLoading=false; S.adminLoose={ ok:false }; if(S.view==='admin') render(); });
  }
  if(S.adminStaff===null){
    if(S.adminLoading) return;
    S.adminLoading=true;
    run('adminListStaff',[S.auth.user,S.auth.pin],function(d){
      S.adminLoading=false;
      if(d && d.ok) S.adminStaff=d.staff; else showMsg('Could not load accounts');
      render();
    });
    return;
  }

  document.querySelectorAll('[data-cltyes],[data-cltno]').forEach(function(b){
    b.onclick=function(){
      var yes=b.hasAttribute('data-cltyes'), id=b.getAttribute(yes ? 'data-cltyes' : 'data-cltno');
      b.disabled=true;
      run('adminDecideCltRequest',[S.auth.user,S.auth.pin,id,yes],function(d){
        if(d && d.ok){ var q=((S.adminStaff||[]).filter(function(p){ return p.id===id; })[0]||{}).cltRequest; showMsg(yes ? (q && q.dept ? gpT('Moved to {title}',{title:cltRequestTitle_(q)}) : t('Moved into Campus Leadership')) : t('Request declined')); adminRefresh_(); orgLoad_(); }
        else { b.disabled=false; showMsg(t('Could not save')); }
      });
    };
  });
  /* Decline a new account: it never got in, so it is simply removed (adminDeleteStaff) */
  document.querySelectorAll('[data-admindecline]').forEach(function(b){
    b.onclick=function(){
      var id=b.getAttribute('data-admindecline'), x=(S.adminStaff||[]).filter(function(p){ return p.id===id; })[0];
      if(!x || !gpAsk_(gpT('Decline {name}’s account? It will be removed.',{name:x.name}))) return;
      b.disabled=true;
      run('adminDeleteStaff',[S.auth.user,S.auth.pin,id],function(d){
        if(d && d.ok){ S.adminStaff=S.adminStaff.filter(function(p){ return p.id!==id; }); showMsg(t('Declined')); }
        else showMsg(t('Could not save'));
        render();
      });
    };
  });
  document.querySelectorAll('[data-adminapprove]').forEach(function(b){
    b.onclick=function(){
      run('adminSetActive',[S.auth.user,S.auth.pin,b.getAttribute('data-adminapprove'),true],function(d){
        if(d && d.ok) adminRefresh_(); else showMsg('Could not approve');
      });
    };
  });
  var msb=document.getElementById('mergeStaffBtn');
  if(msb) msb.onclick=function(){
    var keepId=document.getElementById('mergeKeepSel').value;
    var mergeId=document.getElementById('mergeFromSel').value;
    if(keepId===mergeId){ showMsg(t('Pick two different accounts.')); return; }
    var keepS=(S.adminStaff||[]).find(function(x){ return x.id===keepId; });
    var mergeS=(S.adminStaff||[]).find(function(x){ return x.id===mergeId; });
    if(!keepS || !mergeS) return;
    if(!gpAsk_(gpT('Merge {merge} into {keep}? {merge}’s history moves onto {keep} where it doesn’t already overlap, then {merge}’s account is permanently deleted. This can’t be undone.',
      {merge:mergeS.name, keep:keepS.name}))) return;
    msb.disabled=true;
    run('adminMergeStaff',[S.auth.user,S.auth.pin,keepId,mergeId],function(d){
      msb.disabled=false;
      if(d && d.ok){ showMsg(t('Accounts merged')); adminRefresh_(); }
      else showMsg(t('Could not merge those accounts'));
    });
  };
  document.querySelectorAll('[data-admintoggleactive]').forEach(function(b){
    b.onclick=function(){
      var id=b.getAttribute('data-admintoggleactive');
      var s=(S.adminStaff||[]).find(function(x){ return x.id===id; });
      if(!s) return;
      run('adminSetActive',[S.auth.user,S.auth.pin,id,!s.active],function(d){
        if(d && d.ok) adminRefresh_(); else showMsg('Could not update');
      });
    };
  });
  document.querySelectorAll('[data-admindelete]').forEach(function(b){
    b.onclick=function(){
      var id=b.getAttribute('data-admindelete');
      var s=(S.adminStaff||[]).find(function(x){ return x.id===id; });
      if(!s) return;
      if(!gpAsk_(gpT('Permanently delete {name}’s account? This can’t be undone.',{name:s.name}))) return;
      run('adminDeleteStaff',[S.auth.user,S.auth.pin,id],function(d){
        if(d && d.ok){ showMsg(t('Account deleted')); adminRefresh_(); }
        else showMsg(t('Could not delete that account'));
      });
    };
  });
  document.querySelectorAll('[data-adminpin]').forEach(function(inp){
    inp.oninput=function(){ S.adminPinDraft[inp.getAttribute('data-adminpin')]=inp.value; };
  });
  document.querySelectorAll('[data-adminresetpin]').forEach(function(b){
    b.onclick=function(){
      var id=b.getAttribute('data-adminresetpin');
      var pin=S.adminPinDraft[id]||'';
      if(!/^\d{4}$/.test(pin)){ showMsg(t('PIN must be 4 digits')); return; }
      run('adminResetPin',[S.auth.user,S.auth.pin,id,pin],function(d){
        if(d && d.ok){ S.adminPinDraft[id]=''; showMsg(t('PIN reset — tell them the new PIN')); render(); }
        else showMsg(t('Could not reset PIN'));
      });
    };
  });
  document.querySelectorAll('[data-admincopy]').forEach(function(b){
    b.onclick=function(){ gpCopyText_(b.getAttribute('data-admincopy')); };
  });
  document.querySelectorAll('[data-adminsignlink]').forEach(function(b){
    b.onclick=function(){
      var id=b.getAttribute('data-adminsignlink');
      b.disabled=true;
      run('adminSignInLink',[S.auth.user,S.auth.pin,id],function(d){
        if(d && d.ok && d.token){
          var base=String(location.href).split('#')[0].split('?')[0].replace(/[^/]*$/,'');
          S.adminSignLink={ id:id, url:base+'teams.html?signin='+d.token, exp:d.exp };
          if(S.adminStaff) S.adminStaff=S.adminStaff.map(function(x){ return x.id===id ? Object.assign({}, x, { signInLink:{ exp:d.exp } }) : x; });
          render();
        } else { b.disabled=false; showMsg(t('Could not make the link')); }
      });
    };
  });
  var slCopy=document.getElementById('admSignLinkCopy');
  if(slCopy) slCopy.onclick=function(){ gpCopyText_(S.adminSignLink && S.adminSignLink.url); };
  var slShare=document.getElementById('admSignLinkShare');
  if(slShare) slShare.onclick=function(){ try { navigator.share({ title:t('Sign in to the YWAM GP app'), url:S.adminSignLink.url }).catch(function(){}); } catch(e){} };
  document.querySelectorAll('[data-adminedit]').forEach(function(b){
    b.onclick=function(){
      var id=b.getAttribute('data-adminedit');
      var s=(S.adminStaff||[]).find(function(x){ return x.id===id; })||{};
      S.adminEditId=id;
      S.adminEditDraft={ name:s.name||'', username:s.username||'', email:s.email||'', campus:s.campus||'', dept:s.dept||'', ministry:s.ministry||'',
        role:s.role||'', staffType:s.staffType||'', country:s.country||'', leads:(s.leads||[]).slice(), ministries:(s.ministries||[]).slice(),
        gpRoles:(s.gpRoles || (s.gpRole ? [s.gpRole] : [])).slice(), gpHome:!!s.gpHome, board: s.board ? { on:true, role:s.board.role } : { on:false, role:'Advisor' } };
      render();
    };
  });
  document.querySelectorAll('[data-admincanceledit]').forEach(function(b){
    b.onclick=function(){ S.adminEditId=null; S.adminEditDraft=null; render(); };
  });
  if(S.adminEditId && document.getElementById('adm_campus')){
    var admD = S.adminEditDraft || {};
    fillMinistrySelect('adm_ministry','adm_campus','adm_dept', admD.ministry||'');
    bindAdmPositions_(admD);
    // Typing/picking updates the draft directly rather than calling render() —
    // same reason broadcastDraft doesn't re-render on every keystroke. That
    // keeps whatever's typed alive if anything else on the page re-renders,
    // and is what actually makes editing feel responsive instead of laggy.
    var admName=document.getElementById('adm_name');
    if(admName) admName.oninput=function(){ admD.name=admName.value; };
    var admUser=document.getElementById('adm_username');
    if(admUser) admUser.oninput=function(){ admD.username=admUser.value; };
    var admEmail=document.getElementById('adm_email');
    if(admEmail) admEmail.oninput=function(){ admD.email=admEmail.value; };
    var admRole=document.getElementById('adm_role');
    if(admRole) admRole.oninput=function(){ admD.role=admRole.value; };
    var admType=document.getElementById('adm_type');
    if(admType) admType.onchange=function(){ admD.staffType=admType.value; };
    var admMin=document.getElementById('adm_ministry');
    /* Campus Leadership's list offers "International / National Campus Director" as one pick ("Campus Director#national"):
       the ministry is Campus Director, and "which one" below follows it — it used to be saved as written, '#' and all */
    if(admMin) admMin.onchange=function(){
      var mv=String(admMin.value||'').split('#'); admD.ministry=admMin.value;
      var ck=document.getElementById('adm_cdkind'); if(mv[1] && ck){ ck.value=mv[1]; admD.cdKind=mv[1]; }
    };
    var admCk=document.getElementById('adm_cdkind'); if(admCk) admCk.onchange=function(){ admD.cdKind=admCk.value; };
    var admCampus=document.getElementById('adm_campus');
    if(admCampus) admCampus.onchange=function(){
      admD.campus=admCampus.value;
      // The department list itself belongs to the campus — refill it rather
      // than leaving the old campus's departments on screen, which is the
      // other half of what made this "confusing": picking a new campus
      // silently kept the previous one's department names in the dropdown.
      var deptSel=document.getElementById('adm_dept');
      var deps=deptsFor(admCampus.value);
      deptSel.innerHTML=deps.map(function(dp){ return '<option value="'+esc(dp)+'">'+esc(t(dp))+'</option>'; }).join('');
      admD.dept=deptSel.value;
      fillMinistrySelect('adm_ministry','adm_campus','adm_dept','');
      admD.ministry='';
      // The ministries someone can lead belong to the campus too.
      var lp=document.getElementById('adm_leads');
      if(lp){ admD.leads=[]; lp.innerHTML=leadsPickHtml_(admCampus.value, []); }
      var mp=document.getElementById('adm_ministries');
      if(mp){ admD.ministries=[]; mp.innerHTML=leadsPickHtml_(admCampus.value, [], 'data-admmin'); }
      bindAdmLeads_(admD);
    };
    bindAdmLeads_(admD);
    var admDept=document.getElementById('adm_dept');
    if(admDept) admDept.onchange=function(){
      admD.dept=admDept.value;
      fillMinistrySelect('adm_ministry','adm_campus','adm_dept','');
      admD.ministry='';
    };
    bindCountryOther();
    var admCountry=document.getElementById('adm_country'), admCountryOther=document.getElementById('adm_country_other');
    if(admCountry) admCountry.addEventListener('change', function(){ admD.country=countryValue('adm_country'); });
    if(admCountryOther) admCountryOther.addEventListener('input', function(){ admD.country=countryValue('adm_country'); });
  }
  document.querySelectorAll('[data-adminsave]').forEach(function(b){
    b.onclick=function(){
      var id=b.getAttribute('data-adminsave');
      var payload={
        name:document.getElementById('adm_name').value.trim(),
        username:document.getElementById('adm_username').value.trim(),
        email:((document.getElementById('adm_email')||{}).value||'').trim(),
        campus:document.getElementById('adm_campus').value,
        dept:document.getElementById('adm_dept').value,
        ministry:String((document.getElementById('adm_ministry')||{}).value||'').split('#')[0],
        role:document.getElementById('adm_role').value.trim(),
        staffType:document.getElementById('adm_type').value,
        cdKind:(document.getElementById('adm_cdkind')||{}).value||'',
        gpRoles:[].map.call(document.querySelectorAll('[data-admgp]:checked'), function(c){ return c.getAttribute('data-admgp'); }),
        gpHome:!!(document.getElementById('adm_gphome')||{}).checked,
        board:{ on:!!(document.getElementById('adm_board')||{}).checked, role:(document.getElementById('adm_boardrole')||{}).value||'Advisor' },
        country:countryValue('adm_country'),
        leads:[].map.call(document.querySelectorAll('[data-admlead]:checked'), function(c){ return c.getAttribute('data-admlead'); }),
        ministries:[].map.call(document.querySelectorAll('[data-admmin]:checked'), function(c){ return c.getAttribute('data-admmin'); }),
        hr:!!(document.getElementById('adm_hr')||{}).checked,
        kmReviewer:!!(document.getElementById('adm_kmrev')||{}).checked,
        worshipOnly:!!(document.getElementById('adm_wsonly')||{}).checked,
        portalStaff:!!(document.getElementById('adm_portalstaff')||{}).checked,
        portalAdmin:!!(document.getElementById('adm_portaladmin')||{}).checked
      };
      if(payload.gpHome && !payload.gpRoles.length){ showMsg(t('Tick at least one YWAM GP role first — a job in YWAM GP needs one.')); return; }
      b.disabled=true; b.textContent=t('Saving…');
      run('adminUpdateStaff',[S.auth.user,S.auth.pin,id,payload],function(d){
        if(d && d.ok){
          /* Show what the server just confirmed it stored (cleanStaffType_/
             cleanCountry_ may have normalised it — "usa" becomes "United
             States", for instance) immediately, rather than waiting on a
             re-fetch to agree — that gap read as "had to save it twice". */
          if(S.adminStaff && d.staff) S.adminStaff=S.adminStaff.map(function(x){ return x.id===id ? d.staff : x; });
          S.adminEditId=null; S.adminEditDraft=null;
          render();
          adminRefreshQuiet_();
        }
        else {
          b.disabled=false; b.textContent=t('Save');
          showMsg(d && d.err==='gp_role_needed' ? t('Tick at least one YWAM GP role first — a job in YWAM GP needs one.')
            : d && d.err==='username_taken' ? t('That username is already taken')
            : d && d.err==='bad_username' ? t('Usernames are letters, numbers, . _ - (2–20 characters)')
            : d && d.err==='email_taken' ? t('Another profile already has that email')
            : d && d.err==='bad_email' ? t('That email doesn’t look right')
            : t('Could not save'));
        }
      });
    };
  });
  document.querySelectorAll('[data-admmainback]').forEach(function(b){
    b.onclick=function(){
      var id=b.getAttribute('data-admmainback'); b.disabled=true;
      run('adminUpdateStaff',[S.auth.user,S.auth.pin,id,{adminMain:false}],function(d){
        if(d && d.ok){ if(S.adminStaff && d.staff) S.adminStaff=S.adminStaff.map(function(x){ return x.id===id ? d.staff : x; }); showMsg(t('Handed back — the next structure made live sets it.')); render(); }
        else { b.disabled=false; showMsg(t('Could not save')); }
      });
    };
  });
  document.querySelectorAll('[data-adminsetmentor]').forEach(function(b){
    b.onclick=function(){
      var id=b.getAttribute('data-adminsetmentor');
      var sel=document.querySelector('[data-adminmentor="'+id+'"]');
      var chk=document.querySelector('[data-adminmentorapproved="'+id+'"]');
      var mentorId=sel?sel.value:'';
      var approved=chk?chk.checked:false;
      run('adminSetMentor',[S.auth.user,S.auth.pin,id,mentorId,approved],function(d){
        if(d && d.ok){ showMsg('Mentor updated'); adminRefresh_(); }
        else showMsg('Could not update mentor');
      });
    };
  });
  var codeInput=document.getElementById('adminCodeInput');
  if(codeInput) codeInput.oninput=function(){ S.adminCode=codeInput.value; };
  document.querySelectorAll('[data-admingrant]').forEach(function(b){
    b.onclick=function(){
      var id=b.getAttribute('data-admingrant');
      var make=b.getAttribute('data-adminmake')==='1';
      var s=(S.adminStaff||[]).find(function(x){ return x.id===id; });
      if(!s) return;
      if(!S.adminCode){ showMsg('Enter the admin code first'); return; }
      run('grantAdmin',[S.adminCode, s.username, make],function(d){
        if(d && d.ok){ S.adminCode=''; adminRefresh_(); }
        else showMsg('Could not update admin access');
      });
    };
  });
}

/* ---------- editing what a ministry tracks ----------
   Not every ministry tracks the same things, so getDepartments()'s baseline
   list is only the starting point: a ministry's own staff (or an admin, from
   the Admin page) can turn off what doesn't apply and add what does. A
   custom metric's name carries its own aggregation the same way every
   built-in one already does — "(1-10)" for a score, "(%)" for a percentage,
   plain otherwise for a running total — so modeOf() in taxonomy.js picks it
   up with no extra code, and it shows up on Base, the Scorecard,
   everywhere getDepartments() is read, the moment it's saved. */
function metricOverrideFor_(campus, dept, ministry){
  var rec = ((S.base && S.base.metricOverrides) || []).find(function(r){
    return r.campus===campus && r.dept===dept && r.ministry===ministry;
  });
  return rec ? { hidden: rec.hidden||[], custom: rec.custom||[], cadence: rec.cadence||{} } : { hidden:[], custom:[], cadence:{} };
}
/* Weekly / Monthly / Quarterly — admin-only, and only offered for a count
   (sum-mode) metric: a level or score is already "now", not something that
   piles up over a period, so a cadence on it wouldn't mean anything. */
var CADENCE_OPTIONS = [['week','Weekly'],['month','Monthly'],['quarter','Quarterly']];
function metricEditorHtml_(campus, dept, ministry){
  var baseline = (getBaselineDepartments(campus)[dept]||{})[ministry] || [];
  var ov = metricOverrideFor_(campus, dept, ministry);
  var shown = baseline.filter(function(m){ return ov.hidden.indexOf(m)===-1; });
  var hidden = baseline.filter(function(m){ return ov.hidden.indexOf(m)>-1; });

  var h = '<p class="sub" style="margin:2px 0 8px">'+
    esc(t('Turn off what this ministry doesn’t track, move a count to monthly or quarterly, or add something new below.'))+'</p>';
  shown.concat(ov.custom).forEach(function(m){
    var isCustom = ov.custom.indexOf(m)>-1;
    var isSum = modeOf(m)==='sum';
    if(isCustom && S.metricRename===m){
      /* Renaming, inline. Only a metric this ministry added itself — a
         baseline name belongs to the shared taxonomy. The server moves the
         numbers with the name (renameCustomMetric). */
      h += '<div class="row" style="flex-wrap:wrap;gap:6px">'+
        '<input type="text" id="metricRenameInput" maxlength="60" value="'+esc(S.metricRenameText||m)+'" style="flex:1;min-width:140px">'+
        '<button class="linkbtn inline" data-metricrenamesave="'+esc(m)+'">'+esc(t('Save'))+'</button>'+
        '<button class="linkbtn inline" data-metricrenamecancel="'+esc(m)+'">'+esc(t('Cancel'))+'</button></div>';
      return;
    }
    h += '<div class="row"><span class="rowName">'+esc(t(m))+
      (isCustom?' <span class="pmeta" style="display:inline">· '+esc(t('custom'))+'</span>':'')+'</span>'+
      (isSum ? '<select class="cadenceSel" data-metriccadence="'+esc(m)+'" aria-label="'+esc(t('How often'))+'">'+
        CADENCE_OPTIONS.map(function(o){ return '<option value="'+o[0]+'"'+((ov.cadence[m]||'week')===o[0]?' selected':'')+'>'+esc(t(o[1]))+'</option>'; }).join('')+
        '</select>' : '')+
      (isCustom ? '<button class="linkbtn" style="width:auto;margin:0;padding:4px 8px" data-metricrename="'+esc(m)+'">'+esc(t('Rename'))+'</button>' : '')+
      '<button class="linkbtn" style="width:auto;margin:0;padding:4px 8px" data-metricoff="'+esc(m)+'">'+
      esc(t(isCustom?'Remove':'Hide'))+'</button></div>';
  });
  if(hidden.length){
    h += '<p class="hint" style="margin:10px 0 4px">'+esc(t('Hidden'))+'</p>';
    hidden.forEach(function(m){
      h += '<div class="row"><span class="rowName">'+esc(t(m))+'</span>'+
        '<button class="linkbtn" style="width:auto;margin:0;padding:4px 8px" data-metricon="'+esc(m)+'">'+esc(t('Show'))+'</button></div>';
    });
  }
  h += '<div class="field" style="margin-top:10px"><label class="fieldLabel">'+esc(t('Add a metric'))+'</label>'+
    '<input type="text" id="metricNewName" maxlength="60" placeholder="'+esc(t('What do you want to track?'))+
    '" value="'+esc(S.metricNewName||'')+'"></div>'+
    '<div class="pickerRow"><label class="pick"><span>'+esc(t('Type'))+'</span><select id="metricNewType">'+
      [['sum','Count (adds up)'],['avg','Score out of 10'],['pct','Percentage']].map(function(o){
        return '<option value="'+o[0]+'"'+((S.metricNewType||'sum')===o[0]?' selected':'')+'>'+esc(t(o[1]))+'</option>';
      }).join('')+'</select></label></div>'+
    '<button class="btn" id="metricAddBtn" style="margin-top:6px">'+esc(t('Add'))+'</button>';
  return h;
}
/* cadence is omitted (undefined) by every caller except metricCadenceSet_ —
   the server keeps whatever cadence is already stored when it's left out,
   so hiding/adding a metric never touches anyone else's cadence choice. */
function metricEditSave_(campus, dept, ministry, hidden, custom, cadence){
  run('saveMetricOverrides',[S.auth.user,S.auth.pin,campus,dept,ministry,hidden,custom,cadence],function(d){
    if(d && d.ok){ if(S.base) S.base.metricOverrides = d.metricOverrides; render(); }
    else showMsg(t('That didn’t save — try again.'));
  });
}
function metricEditToggle_(target, metric, hide){
  if(!target) return;
  var ov = metricOverrideFor_(target.campus, target.dept, target.ministry);
  var isCustom = ov.custom.indexOf(metric)>-1;
  var hiddenList = ov.hidden.slice(), customList = ov.custom.slice();
  if(isCustom && hide) customList = customList.filter(function(m){ return m!==metric; });
  else if(hide){ if(hiddenList.indexOf(metric)===-1) hiddenList.push(metric); }
  else hiddenList = hiddenList.filter(function(m){ return m!==metric; });
  metricEditSave_(target.campus, target.dept, target.ministry, hiddenList, customList);
}
function metricCadenceSet_(target, metric, cadence){
  if(!target) return;
  var ov = metricOverrideFor_(target.campus, target.dept, target.ministry);
  var nextCadence = Object.assign({}, ov.cadence);
  if(cadence==='week') delete nextCadence[metric]; else nextCadence[metric]=cadence;
  metricEditSave_(target.campus, target.dept, target.ministry, ov.hidden, ov.custom, nextCadence);
}
function metricRenameSave_(target, oldName){
  if(!target) return;
  var newName=(S.metricRenameText||'').trim();
  if(!newName){ showMsg(t('Give it a name first.')); return; }
  if(newName===oldName){ S.metricRename=null; render(); return; }
  run('renameCustomMetric',[S.auth.user,S.auth.pin,target.campus,target.dept,target.ministry,oldName,newName],function(d){
    if(d && d.ok){
      if(S.base) S.base.metricOverrides = d.metricOverrides;
      S.metricRename=null; S.metricRenameText='';
      showMsg(t('Renamed — the numbers moved with it.'));
      /* The numbers on this page are keyed by the old name until re-read. */
      if(target.dept===S.me.dept && target.ministry===S.me.ministry){
        run('getMyMinistry',[S.auth.user,S.auth.pin],function(mn){ if(mn && mn.ok) S.ministry=mn; render(); });
      } else { delete S.oversee[target.ministry]; render(); }
    } else showMsg(d && d.err==='exists' ? t('Already tracking that.') : t('Could not rename'));
  });
}
/* Who may change what a ministry tracks — the client-side mirror of the
   server's canEditMetrics_, for deciding whether to draw the editor at all. */
function canEditMetricsClient_(campus, dept, ministry){
  if(!S.me) return false;
  if(S.me.isAdmin) return true;
  if(campus!==S.me.campus) return false;
  if(S.me.dept==='Campus Leadership') return true;
  return (S.me.leads||[]).indexOf(dept+'|'+ministry)>-1;
}
function ministryLeaders_(campus, dept, ministry){
  var key=dept+'|'+ministry;
  return S.roster.filter(function(p){ return p.campus===campus && (p.leads||[]).indexOf(key)>-1; });
}
function metricEditAdd_(target){
  if(!target) return;
  var name = (S.metricNewName||'').trim();
  if(!name){ showMsg(t('Give it a name first.')); return; }
  var type = S.metricNewType||'sum';
  if(type==='avg' && name.indexOf('(1-10)')===-1) name += ' (1-10)';
  if(type==='pct' && name.indexOf('(%)')===-1) name += ' (%)';
  var ov = metricOverrideFor_(target.campus, target.dept, target.ministry);
  if(ov.custom.indexOf(name)>-1){ showMsg(t('Already tracking that.')); return; }
  S.metricNewName=''; S.metricNewType='sum';
  metricEditSave_(target.campus, target.dept, target.ministry, ov.hidden, ov.custom.concat([name]));
}

/* The whole ministry-KPI experience — the same accCard body kpiCardHtml
   already builds, just given a real page instead of a section buried in My
   Database. Any staff member whose profile carries this ministry can log
   for it, same as before; nothing here is leader-only. What's typed here
   writes straight to the same entries/kpiDaily stores the leadership GP
   Dashboard reads (ministryDataFor_/getData in api.js) — there is no
   separate sync step. */
/* The four numbers that are a person's own, not the ministry's. Fixed for
   now at Uriah's request — "keep it simple". Stored per person in the
   personalKpi blob (saveMyPersonalWeek); never rolled into the dashboard. */
var PERSONAL_METRICS=['People I Shared My Faith With','People I Encouraged','One-on-Ones Held','Teachings Prepped'];

/* Has anything at all been logged for a ministry in a given week — any
   weekly figure, or any day that falls inside it. This is what "shows if a
   week hasn't been inputted" reads. */
function ministryWeekLogged_(data, wk){
  var entries=(data&&data.entries)||{}, daily=(data&&data.daily)||{}, skip=S.mmSkip||[];
  var k=String(wk), m, d, date;
  for(m in entries){ if(skip.indexOf(m)===-1 && entries[m] && entries[m][k]!==undefined) return true; }
  var b=weekBounds_(wk);
  for(d in daily){ for(date in daily[d]){ if(date>=b.from && date<=b.to) return true; } }
  return false;
}

/* The ministry at a glance — one tile per metric, read with the same rule
   the GP Dashboard reads it: a count is this quarter's total, a level is its
   latest figure, a score is the quarter's average, each with last week
   beside this week. Every ministry's dashboard is therefore different, since
   the tiles are its own metric list. Six show by default; the rest fold. */
/* Which weeks a dashboard period covers. The ministry payload only carries
   this year's weeks, so "year" is the whole of this year so far and "year
   to date" reads the same until weeks get backfilled ahead of today — both
   are offered because that is how the team talks about the numbers. A week
   belongs to a month if its Monday or its Sunday falls in it. */
function weekInPeriod_(w, period){
  var now=thisWeek();
  if(period==='quarter') return qOf(w)===qOf(now);
  if(period==='month'){ var b=weekBounds_(w), m=isoDateOf_(weekYearToday_()).slice(0,7); return b.from.slice(0,7)===m || b.to.slice(0,7)===m; }
  if(period==='ytd') return w<=now;
  return true;
}
function periodWeeks_(wks, period){ var o={}; for(var w in wks){ if(weekInPeriod_(Number(w), period)) o[w]=wks[w]; } return o; }
var DASH_PERIODS=[['month','Month'],['quarter','Quarter'],['year','Year'],['ytd','Year to date']];
function periodChipsHtml_(attr, cur){
  return '<div class="campusSeg periodSeg">'+DASH_PERIODS.map(function(o){
    return '<button class="campusBtn'+(cur===o[0]?' on':'')+'" '+attr+'="'+o[0]+'">'+esc(t(o[1]))+'</button>'; }).join('')+'</div>';
}
function ministryDashboardHtml_(campus, dept, ministry, data){
  var metrics=inputMetricsFor(campus, dept, ministry);   // phase one: the core numbers (01-core.js)
  if(!metrics.length) return '';
  var entries=(data&&data.entries)||{};
  // aggregate() takes rollup.js's 0-based quarter (qOf); people read Q1–Q4.
  var wk=thisWeek(), q0=qOf(wk), p=S.mmPeriod||'quarter', yr=thisWeekYear();
  var list = S.mmDashAll ? metrics : metrics.slice(0,6);
  var title = p==='month' ? t('This month at a glance') : p==='quarter' ? gpT('Q{q} at a glance',{q:q0+1})
    : p==='year' ? gpT('{year} at a glance',{year:yr}) : t('Year to date at a glance');
  var span = p==='month' ? t('this month') : p==='quarter' ? t('this quarter') : p==='year' ? t('this year') : t('year to date');
  var h='<h3>📈 '+esc(title)+'</h3>'+periodChipsHtml_('data-mmperiod', p)+'<div class="mmGrid">';
  list.forEach(function(m){
    var wks=entries[m]||{}, mode=modeOf(m), has=Object.keys(wks).length>0;
    var big, sub;
    if(mode==='sum'){ big=fmt(aggregate(periodWeeks_(wks,p),'sum'), m); sub=span; }
    else if(mode==='latest'){ big=fmt(aggregate(wks,'latest'), m); sub=t('now'); }
    else { big=fmt(aggregate(periodWeeks_(wks,p),'avg'), m); sub=t('avg')+' '+span; }
    var cur=wks[String(wk)];
    h+='<div class="mmTile'+(has?'':' empty')+'"><div class="mmTileName">'+esc(t(m))+'</div>'+
      '<div class="mmTileNum">'+(has?big:'—')+'</div>'+
      '<div class="mmTileSub">'+esc(sub)+(has?gpVsLastWeek(wks, wk, m, cur===undefined?'':cur):'')+'</div></div>';
  });
  h+='</div>';
  if(metrics.length>6){
    h+='<button class="linkbtn" id="mmDashAll" style="margin:-6px 0 8px">'+
      esc(S.mmDashAll ? t('Show fewer') : gpT('Show all {n} metrics',{n:metrics.length}))+'</button>';
  }
  return h;
}

/* Which week, whether it's been logged, and the one button that unfolds the
   form. The strip is the last eight weeks: filled means something was logged,
   hollow means nothing was — tap one to open it. */

/* HR → Students (Nov 2026, Andrew: students out of ☰ Operations and Admin, into HR) — the same pages Admin had */
function stuAdminOn_(){ return (S.view==='admin' && (S.adminSub==='students' || (S.adminSub==='add' && S.addCat==='stu'))) || (S.view==='hr' && S.hrTab==='stu' && !S.hrStuOne); }
function bindStudentsAdmin_(){
  var list=stuAdminOn_(), one=(S.view==='admin' && S.adminSub==='stuone') || (S.view==='hr' && S.hrTab==='stu' && !!S.hrStuOne);
  var hb=document.getElementById('hrStuBack'); if(hb) hb.onclick=function(){ gpTap(); S.hrStuOne=false; render(); };
  var na=document.getElementById('stuNewAdd');
  if(na) na.onclick=function(){
    var nm=((document.getElementById('stuNewName')||{}).value||'').trim(); if(!nm){ var ni=document.getElementById('stuNewName'); if(ni) ni.focus(); return; }
    na.disabled=true;
    run('studentMakeProfile',[S.auth.user,S.auth.pin,nm,(document.getElementById('stuNewSchool')||{}).value||'dts'],function(d){
      if(d && d.ok){ S.stuList=d; S.adminStu=null; showMsg(t('Profile made — send them the invite link')); } else { na.disabled=false; showMsg(d && d.err==='exists' ? t('They have a profile already') : t('Could not save')); }
      render();
    }, function(){ na.disabled=false; showMsg(t('Connection problem — try again.')); });
  };
  var nn=document.getElementById('stuNewName'); if(nn) nn.onkeydown=function(e){ if(e.key==='Enter'){ e.preventDefault(); var b=document.getElementById('stuNewAdd'); if(b) b.click(); } };
  if(list && !S.stuList && !S.stuListLoading){ S.stuListLoading=true; run('studentsList',[S.auth.user,S.auth.pin],function(d){ S.stuListLoading=false; S.stuList=d||{ ok:false }; render(); }); }
  document.querySelectorAll('[data-stuarch]').forEach(function(b){ b.onclick=function(){ gpTap(); S.stuArchSchool=b.getAttribute('data-stuarch'); render(); }; });
  var san=document.getElementById('stuArchNo'); if(san) san.onclick=function(){ S.stuArchSchool=null; render(); };
  document.querySelectorAll('[data-stuarchyes]').forEach(function(b){ b.onclick=function(){
    var k=b.getAttribute('data-stuarchyes'), camp=S.view==='admin' && S.stuAdd ? S.stuAdd.campus : '', ids=((S.adminStu && S.adminStu.schools[k])||[]).filter(function(r){ return !camp || (r.campus||'siemreap')===camp; }).map(function(r){ return r.candId; });
    b.disabled=true;
    run('studentsArchive',[S.auth.user,S.auth.pin,ids,'School finished'],function(d){
      S.stuArchSchool=null;
      if(d && d.ok){ S.adminStu=d; S.stuList=null; showMsg(gpT('{n} archived',{n:d.archived})); } else showMsg(t('Could not save'));
      render();
    });
  }; });
  if(list && !S.adminStu && !S.adminStuLoading){
    S.adminStuLoading=true;
    run('studentsAdmin',[S.auth.user,S.auth.pin],function(d){ S.adminStuLoading=false; S.adminStu=d||{ ok:false }; render(); },
      function(){ S.adminStuLoading=false; S.adminStu={ ok:false }; render(); });
  }
  document.querySelectorAll('[data-adminstu]').forEach(function(b){
    b.onclick=function(){ gpTap(); S.adminStuId=b.getAttribute('data-adminstu'); S.adminStuView=null; if(S.view==='hr') S.hrStuOne=true; else S.adminSub='stuone'; render(); window.scrollTo(0,0); };
  });
  if(one && S.adminStuId && !(S.adminStuView && S.adminStuView.id===S.adminStuId) && S.adminStuLoading!==S.adminStuId){
    var sid=S.adminStuId; S.adminStuLoading=sid;
    run('studentAdminView',[S.auth.user,S.auth.pin,sid],function(d){ S.adminStuLoading=false; S.adminStuView=Object.assign({ id:sid }, d||{ ok:false }); render(); },
      function(){ S.adminStuLoading=false; S.adminStuView={ id:sid, ok:false }; render(); });
  }
  var ass=document.getElementById('adminStuSample');
  if(ass) ass.onclick=function(){ gpTap(); stuPreviewEnter_(true); };
  var asp=document.getElementById('adminStuPreview');
  if(asp) asp.onclick=function(){ gpTap(); stuPreviewEnter_(); };
  bindStuRemove_();

}
/* ==================== Admin → Add people (Dec 2026, Andrew: "make it easier for admin to add new people") ====================
   Type each person's name and the Gmail they'll sign in with — one at a time (＋ Another person) or a list pasted from a
   sheet (📋 Paste a list: one person a line, the name then the Gmail, split by a comma or a tab) — with the campus and, if
   wanted, the department and ministry for the whole group. Add → adminAddStaff: each is in at once, no approval, no PIN.
   Then a card per person with the message to send them (Copy / Share / Telegram): open the app, Continue with Google with
   that Gmail. "No Gmail?" makes an admin's one-time sign-in link for that person instead (adminSignInLink).
   State: S.addp = { campus, dept, ministry, rows: [{name, email}], paste, pasteText, saving, result }. */
function addpState_(){
  var A=S.addp=S.addp||{ campus:'', dept:'', ministry:'', rows:[{ name:'', email:'' }], paste:false, pasteText:'', saving:false, result:null, links:{} };
  if(!A.campus) A.campus=S.me.campus;
  return A;
}
function addpAppUrl_(){ return location.origin+location.pathname.replace(/[^\/]*$/, '')+'teams.html'; }
function addpMsg_(x){
  var first=String(x.name||'').split(' ')[0]||x.name;
  return gpT('Hi {name}! You’re now in the YWAM GP app.',{name:first})+'\n'+
    gpT('1. Open {link} on your phone.',{link:addpAppUrl_()})+'\n'+
    gpT('2. Tap “Continue with Google” and choose {email}.',{email:x.email})+'\n'+
    t('3. Answer a few short questions — and add it to your Home Screen.');
}
function addpLinkMsg_(x, link){
  var first=String(x.name||'').split(' ')[0]||x.name;
  return gpT('Hi {name}! You’re now in the YWAM GP app.',{name:first})+'\n'+
    gpT('Open this link on your phone to sign in (it works once, for 3 days): {link}',{link:link});
}
/* one person a line: a name and an email, split by a tab, a comma, a semicolon or just spaces before the email */
function addpParse_(text){
  var out=[];
  String(text||'').split(/\r?\n/).forEach(function(line){
    line=line.trim(); if(!line) return;
    var m=line.match(/[^\s,;<>"']+@[^\s,;<>"']+\.[^\s,;<>"']+/);
    var email=m ? m[0] : '';
    var name=(m ? line.replace(m[0], ' ') : line).replace(/[\t,;<>"']+/g, ' ').replace(/\s+/g, ' ').trim();
    out.push({ name:name, email:email });
  });
  return out;
}
function adminAddHtml_(){
  var cat=S.addCat||'staff';
  if(cat==='stu') return addCatHtml_()+stuAdminHtml_();   // 🎓 Students (62-students.js)
  if(cat==='team') return addCatHtml_()+teamsAddHtml_();   // 🧭 Teams (62-students.js)
  var A=addpState_();
  var depts=deptsFor(A.campus); if(A.dept && depts.indexOf(A.dept)===-1) A.dept='';
  var mins=A.dept ? ministriesFor(A.campus, A.dept) : []; if(A.ministry && mins.indexOf(A.ministry)===-1) A.ministry='';
  var h=addCatHtml_();
  if(A.result) h+=adminAddResultHtml_(A);
  h+='<div class="card" id="addpForm"><div class="goalCardTitle">➕ '+esc(t('Add people'))+'</div>'+
    '<p class="looseWhy">'+esc(t('Type each person’s name and the Gmail they will sign in with. They are in straight away — no approval, no PIN. Then send them the message that comes up: they open the app and tap Continue with Google.'))+'</p>'+
    '<label class="f" for="addpCampus">'+esc(t('Campus'))+'</label><select id="addpCampus">'+CAMPUSES.map(function(c){ return '<option value="'+c.id+'"'+(c.id===A.campus?' selected':'')+'>'+esc(c.name)+'</option>'; }).join('')+'</select>'+
    '<label class="f" for="addpDept">'+esc(t('Department'))+'</label><select id="addpDept"><option value="">'+esc(t('— they choose —'))+'</option>'+depts.map(function(d){ return '<option value="'+esc(d)+'"'+(d===A.dept?' selected':'')+'>'+esc(t(d))+'</option>'; }).join('')+'</select>'+
    (A.dept ? '<label class="f" for="addpMin">'+esc(t('Ministry'))+'</label><select id="addpMin"><option value="">'+esc(t('— they choose —'))+'</option>'+mins.map(function(m){ return '<option value="'+esc(m)+'"'+(m===A.ministry?' selected':'')+'>'+esc(t(m))+'</option>'; }).join('')+'</select>' : '')+
    '<p class="hint">'+esc(t('The campus, department and ministry are for everyone you add here now.'))+'</p>';
  if(A.paste){
    h+='<label class="f" for="addpPaste">'+esc(t('Paste a list'))+'</label>'+
      '<textarea id="addpPaste" rows="6" placeholder="'+esc(t('One person a line — their name, then their Gmail'))+'\nSokha Chan, sokha.chan@gmail.com\nDara Lim	dara@gmail.com">'+esc(A.pasteText||'')+'</textarea>'+
      '<div class="btnRow" style="margin-top:8px"><button class="btn" id="addpPasteUse">'+esc(t('Put them in the list'))+'</button><button class="btn ghost" id="addpPasteCancel">'+esc(t('Cancel'))+'</button></div>';
  } else {
    h+='<div class="addpRows" id="addpRows">'+A.rows.map(function(r, i){
      return '<div class="addpRow" data-addprow="'+i+'"><input type="text" data-addpname="'+i+'" value="'+esc(r.name)+'" placeholder="'+esc(t('Full name'))+'" aria-label="'+esc(t('Full name'))+'" maxlength="80" autocomplete="off">'+
        '<input type="email" data-addpemail="'+i+'" value="'+esc(r.email)+'" placeholder="'+esc(t('their Gmail'))+'" aria-label="'+esc(t('their Gmail'))+'" maxlength="120" autocomplete="off" autocapitalize="off" spellcheck="false">'+
        (A.rows.length>1 ? '<button class="iconbtn" data-addprm="'+i+'" aria-label="'+esc(t('Take off'))+'">✕</button>' : '')+'</div>';
    }).join('')+'</div>'+
    '<div class="btnRow" style="margin-top:6px"><button class="btn ghost" id="addpMore">＋ '+esc(t('Another person'))+'</button><button class="btn ghost" id="addpPasteOpen">📋 '+esc(t('Paste a list'))+'</button></div>';
    var n=A.rows.filter(function(r){ return r.name.trim() || r.email.trim(); }).length;
    h+='<button class="btn" id="addpGo"'+(A.saving || !n ? ' disabled' : '')+'>'+esc(A.saving ? t('Adding…') : n>1 ? gpT('Add {n} people',{n:n}) : t('Add them'))+'</button>';
  }
  h+='</div><p class="hint" id="addpOr">'+esc(t('Rather they fill it in themselves?'))+' <button class="linkbtn" data-adminsub="groups" style="width:auto;margin:0;padding:0">'+esc(t('Send an invite link instead'))+'</button></p>';
  return h+joinCodeAdminHtml_();
}
/* The access code (Dec 2026, Andrew: "either wait until approved by admin, or enter a code to get access"): someone who signs
   up and types it is let in at once, as an admin's yes would. Kept only as a hash on the server; this card never shows it back. */
function joinCodeAdminHtml_(){
  var J=S.joinCodeAdm;
  if(!J){ return '<div class="card" id="jcCard"><p class="sub" style="margin:0">'+esc(t('Loading…'))+'</p></div>'; }
  var c=J.code||{};
  return '<div class="card" id="jcCard"><h3 style="margin:0 0 4px">🔑 '+esc(t('Access code for new sign-ups'))+'</h3>'+
    '<p class="sub" style="margin:0 0 10px">'+esc(t('Someone who signs up themselves waits for an admin’s yes — or types this code and is in at once. Give it only to people you would say yes to. It is kept hidden: type a new one to change it.'))+'</p>'+
    '<div class="row" id="jcState"><span>'+(c.on ? '🟢 '+esc(t('On')) : '⚪ '+esc(t('Off')))+'</span>'+
      (c.on ? '<span class="sub" style="margin:0">'+esc(gpT('Set by {name} · used {n} times',{name:c.byName||'—', n:c.uses||0}))+'</span>' : '')+'</div>'+
    '<div class="awaitCodeRow" style="margin-top:8px"><input type="text" id="jcIn" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="'+esc(c.on ? t('A new code') : t('Choose a code'))+'">'+
    '<button class="btn" id="jcSave"'+(J.busy?' disabled':'')+'>'+esc(c.on ? t('Change it') : t('Turn it on'))+'</button></div>'+
    (c.on ? '<button class="linkbtn" id="jcOff">'+esc(t('Turn the code off'))+'</button>' : '')+'</div>';
}
function bindJoinCodeAdmin_(){
  if(!document.getElementById('jcCard')) return;
  var J=S.joinCodeAdm;
  if(!J){ S.joinCodeAdm={ loading:true }; run('adminJoinCode',[S.auth.user, S.auth.pin, {}], function(r){ S.joinCodeAdm={ code:(r && r.code) || {} }; render(); }, function(){ S.joinCodeAdm={ code:{} }; render(); }); return; }
  if(J.loading) return;
  var send=function(x, msg){ J.busy=true; render();
    run('adminJoinCode',[S.auth.user, S.auth.pin, x], function(r){ J.busy=false;
      if(r && r.ok){ J.code=r.code; showMsg(msg); } else showMsg(r && r.err==='bad_code' ? t('A code is 4 to 40 letters or numbers.') : t('Could not save — try again.'));
      render(); }, function(){ J.busy=false; showMsg(t('No connection — try again when you are online.')); render(); }); };
  var sv=document.getElementById('jcSave'); if(sv) sv.onclick=function(){ gpTap(); var v=String((document.getElementById('jcIn')||{}).value||'').trim();
    if(v.length<4){ showMsg(t('A code is 4 to 40 letters or numbers.')); return; } send({ code:v }, t('Saved — new sign-ups can use it now.')); };
  var of=document.getElementById('jcOff'); if(of) of.onclick=function(){ gpTap(); if(!gpAsk_(t('Turn the access code off? New sign-ups will wait for an admin again.'))) return; send({ off:true }, t('The access code is off.')); };
}
function adminAddResultHtml_(A){
  var R=A.result, h='<div class="card" id="addpDone">';
  if(R.added.length){
    h+='<div class="goalCardTitle">✅ '+esc(R.added.length===1 ? t('Added — now send them this') : gpT('{n} added — now send each one this',{n:R.added.length}))+'</div>';
    h+=R.added.map(function(x){
      var link=A.links[x.id], msg=link ? addpLinkMsg_(x, link) : addpMsg_(x);
      return '<div class="addpDoneRow" data-addpdone="'+esc(x.id)+'"><b>'+esc(x.name)+'</b> <span class="rowSub">'+esc(x.email)+'</span>'+
        '<textarea readonly rows="4" data-addpmsg="'+esc(x.id)+'">'+esc(msg)+'</textarea>'+
        '<div class="btnRow"><button class="btn" data-addpcopy="'+esc(x.id)+'">'+esc(t('Copy the message'))+'</button>'+
        (navigator.share ? '<button class="btn ghost" data-addpshare="'+esc(x.id)+'">'+esc(t('Share'))+'</button>' : '')+
        '<a class="btn ghost" data-addptg="'+esc(x.id)+'" href="https://t.me/share/url?url='+encodeURIComponent(link || addpAppUrl_())+'&text='+encodeURIComponent(msg)+'" target="_blank" rel="noopener">Telegram</a></div>'+
        (link ? '' : '<button class="linkbtn" data-addplink="'+esc(x.id)+'" style="width:auto;margin:4px 0 0;padding:0">'+esc(t('No Gmail? Make a sign-in link instead'))+'</button>')+'</div>';
    }).join('');
    if(R.added.length>1) h+='<button class="btn ghost" id="addpCopyAll">'+esc(t('Copy all the messages'))+'</button>';
  }
  if(R.skipped.length){
    h+='<div class="goalCardTitle" style="margin-top:10px">⚠️ '+esc(t('Not added'))+'</div><ul class="addpSkip" id="addpSkip">'+R.skipped.map(function(x){
      var why = x.err==='email_taken' ? gpT('{email} is already on {who}’s profile',{email:x.email, who:x.who||t('someone')}) :
        x.err==='bad_email' ? gpT('“{email}” is not an email',{email:x.email||'—'}) : x.err==='no_name' ? t('No name') : t('The same email twice');
      return '<li><b>'+esc(x.name||'—')+'</b> — '+esc(why)+'</li>'; }).join('')+'</ul>';
  }
  return h+'<button class="linkbtn" id="addpDoneClose" style="width:auto;margin:6px 0 0;padding:0">'+esc(t('Done'))+'</button></div>';
}
function bindAdminAdd_(){
  bindAddCats_();
  if(S.addCat==='stu'){ bindStuAdmin_(); return; }
  if(S.addCat==='team'){ bindTeamsAdd_(); return; }
  bindJoinCodeAdmin_();
  if(!document.getElementById('addpForm')) return;
  var A=addpState_(), on=function(id, fn){ var el=document.getElementById(id); if(el) el.onclick=fn; };
  var keep=function(){ document.querySelectorAll('[data-addpname]').forEach(function(i){ var r=A.rows[+i.getAttribute('data-addpname')]; if(r) r.name=i.value; });
    document.querySelectorAll('[data-addpemail]').forEach(function(i){ var r=A.rows[+i.getAttribute('data-addpemail')]; if(r) r.email=i.value.trim(); }); };
  var sel=function(id, k){ var el=document.getElementById(id); if(el) el.onchange=function(){ keep(); A[k]=el.value; if(k==='campus'){ A.dept=''; A.ministry=''; } if(k==='dept') A.ministry=''; render(); }; };
  sel('addpCampus','campus'); sel('addpDept','dept'); sel('addpMin','ministry');
  var paint=function(){ var b=document.getElementById('addpGo'); if(!b) return; var n=A.rows.filter(function(r){ return r.name.trim() || r.email.trim(); }).length;
    b.disabled=A.saving || !n; b.textContent=A.saving ? t('Adding…') : n>1 ? gpT('Add {n} people',{n:n}) : t('Add them'); };
  document.querySelectorAll('[data-addpname],[data-addpemail]').forEach(function(i){ i.oninput=function(){ keep(); paint(); };
    i.onkeydown=function(e){ if(e.key==='Enter'){ e.preventDefault(); var last=+(i.getAttribute('data-addpname')||i.getAttribute('data-addpemail'));
      if(i.hasAttribute('data-addpemail') && last===A.rows.length-1 && A.rows[last].name.trim()){ A.rows.push({ name:'', email:'' }); render(); var n=document.querySelector('[data-addpname="'+(last+1)+'"]'); if(n) n.focus(); }
      else { var nx=i.hasAttribute('data-addpname') ? document.querySelector('[data-addpemail="'+last+'"]') : document.querySelector('[data-addpname="'+(last+1)+'"]'); if(nx) nx.focus(); } } }; });
  document.querySelectorAll('[data-addprm]').forEach(function(b){ b.onclick=function(){ keep(); A.rows.splice(+b.getAttribute('data-addprm'),1); if(!A.rows.length) A.rows=[{ name:'', email:'' }]; render(); }; });
  on('addpMore', function(){ keep(); A.rows.push({ name:'', email:'' }); render(); var n=document.querySelector('[data-addpname="'+(A.rows.length-1)+'"]'); if(n) n.focus(); });
  on('addpPasteOpen', function(){ keep(); A.paste=true; render(); var p=document.getElementById('addpPaste'); if(p) p.focus(); });
  on('addpPasteCancel', function(){ A.paste=false; render(); });
  var pt=document.getElementById('addpPaste'); if(pt) pt.oninput=function(){ A.pasteText=pt.value; };
  on('addpPasteUse', function(){ var got=addpParse_(A.pasteText); if(!got.length){ showMsg(t('Nothing to add — one person a line, a name then a Gmail.')); return; }
    A.rows=A.rows.filter(function(r){ return r.name.trim() || r.email.trim(); }).concat(got); A.paste=false; A.pasteText=''; render(); showMsg(gpT('{n} people in the list — check them, then Add',{n:got.length})); });
  on('addpGo', function(){
    keep(); if(A.saving) return;
    var people=A.rows.filter(function(r){ return r.name.trim() || r.email.trim(); });
    if(!people.length) return;
    A.saving=true; paint();
    run('adminAddStaff',[S.auth.user,S.auth.pin,{ campus:A.campus, dept:A.dept, ministry:A.ministry, people:people }],function(d){
      A.saving=false;
      if(!d || !d.ok){ showMsg(t('Could not add them')); render(); return; }
      A.result={ added:d.added||[], skipped:d.skipped||[] }; A.links={};
      var bad={}; (d.skipped||[]).forEach(function(x){ bad[(x.email||'').toLowerCase()+'|'+x.name]=1; });
      A.rows=people.filter(function(r){ return bad[r.email.trim().toLowerCase()+'|'+r.name.replace(/\s+/g,' ').trim()]; });   // what wasn't added stays, to fix
      if(!A.rows.length) A.rows=[{ name:'', email:'' }];
      S.adminStaff=null;   // Accounts loads them fresh
      render(); window.scrollTo(0,0);
      if(A.result.added.length && typeof gpConfetti==='function') gpConfetti();
    }, function(){ A.saving=false; showMsg(t('Could not add them')); render(); });
  });
  var byId=function(id){ return ((A.result && A.result.added)||[]).filter(function(x){ return x.id===id; })[0]; };
  var msgOf=function(id){ var x=byId(id); return x ? (A.links[id] ? addpLinkMsg_(x, A.links[id]) : addpMsg_(x)) : ''; };
  document.querySelectorAll('[data-addpcopy]').forEach(function(b){ b.onclick=function(){ gpCopyText_(msgOf(b.getAttribute('data-addpcopy'))); }; });
  document.querySelectorAll('[data-addpshare]').forEach(function(b){ b.onclick=function(){ try { navigator.share({ text:msgOf(b.getAttribute('data-addpshare')) }); } catch(e){} }; });
  on('addpCopyAll', function(){ gpCopyText_(A.result.added.map(function(x){ return msgOf(x.id); }).join('\n\n— — —\n\n')); });
  document.querySelectorAll('[data-addplink]').forEach(function(b){ b.onclick=function(){ var id=b.getAttribute('data-addplink');
    b.disabled=true;
    run('adminSignInLink',[S.auth.user,S.auth.pin,id],function(d){ b.disabled=false; if(d && d.ok && d.token){ A.links[id]=addpAppUrl_()+'?signin='+d.token; render(); } else showMsg(t('Could not make the link')); },
      function(){ b.disabled=false; showMsg(t('Could not make the link')); }); }; });
  on('addpDoneClose', function(){ A.result=null; A.links={}; render(); });
}
