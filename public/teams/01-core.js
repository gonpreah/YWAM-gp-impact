/* My YWAM GP — teams.html, part 1 of 11: state, the page frame and render(), helpers, the Base tab.
   Plain script, loaded in order by teams.html; the parts share one global
   scope, exactly as when this was one inline script. A function may call any
   function in any part. Code that RUNS while a part loads (not inside a
   function) can only use what this or an earlier part has defined. */
if(typeof getDepartments !== 'function' || typeof CAMPUSES === 'undefined'){
  window.gpBootFailed('taxonomy.js did not load');
  // Throwing stops the rest of this script, so nothing paints over the message.
  throw new Error('taxonomy.js missing');
}
if(typeof gpRollup !== 'function'){
  window.gpBootFailed('rollup.js did not load');
  throw new Error('rollup.js missing');
}
/* CAMPUSES, getDepartments(), modeOf() and the metric lists come from
   taxonomy.js — the same file the dashboard uses, so a staff member's KPI
   card always matches what leadership sees. */
function deptsFor(campusId){ return Object.keys(getDepartments(campusId||'poipet')); }
function ministriesFor(campusId, dept){
  var d = getDepartments(campusId||'poipet')[dept];
  return d ? Object.keys(d) : [];
}
/* What a ministry's page ASKS for (Today's tiles, the Scorecard's board and boxes, "n of N entered"): in phase one its core
   numbers (taxonomy.js CORE_METRICS) — in the ministry's own order, only those it still tracks, plus anything its leader
   added by hand — unless "Show all our numbers" was tapped this visit (S.mmAllNums by 'Dept|Ministry'). Everything else
   (the editor, the dashboards, the report) keeps reading metricsFor. */
function mmCoreOn_(dept, ministry){ return !!coreMetricsFor(dept, ministry) && !((S.mmAllNums||{})[dept+'|'+ministry]) && !lsGet('gp-core-off'); }   // gp-core-off: older tests work a ministry's whole list (tests/env.mjs ALL_NUMBERS)
function inputMetricsFor(campusId, dept, ministry){
  var all=metricsFor(campusId, dept, ministry), core=coreMetricsFor(dept, ministry);
  if(!core || !mmCoreOn_(dept, ministry)) return all;
  var base=(getBaselineDepartments(campusId||'poipet')[dept]||{})[ministry]||[];
  var out=all.filter(function(m){ return core.indexOf(m)>-1 || base.indexOf(m)===-1; });
  return out.length ? out : all;
}
function metricsFor(campusId, dept, ministry){
  var d = getDepartments(campusId||'poipet')[dept];
  var list = (d && d[ministry]) ? d[ministry] : [];
  // Staff never see or edit the leadership-only financial metrics; the server
  // enforces this too, this just keeps them off the screen.
  return list.filter(function(m){ return SENSITIVE.indexOf(m) === -1; });
}


var S = {
  auth:{user:'', pin:''}, me:null, profile:null,
  logs:[], roster:[], mentees:[], mentorRequests:[], view:'week', base:null,
  regMode:false, mentee:null, menteeLogs:[], menteeGoals:[], busy:false,
  goals:[], checkins:[], menteeCheckins:[], goalsWeek:null, goalEditIdx:null, ministry:null, kpiDraft:{}, kpiWeekDraft:{}, kpiWeek:null, weekDraft:{},
  kpiMonthDraft:{}, kpiQuarterDraft:{},
  habits:null, habitEdit:false, menteeHabits:[], menteeMinistry:null, menteeTrips:null, menteeSmart:[],
  kpiAll:false, kpiPick:false, person:null, habitMore:false,
  metricEditTarget:null, metricNewName:'', metricNewType:'sum', metricRename:null, metricRenameText:'',
  /* My Ministry: which of its two tabs is showing, whether the metric form
     is unfolded for the week on screen, and the person's own four numbers. */
  mmTab:'ministry', kpiInputOpen:false, mmDashAll:false, personal:null, personalDraft:{}, mmPeriod:'quarter',
  lead:null, leadErr:'', leadForm:null, leadTab:'okrs', leadShown:false,
  sched:null, schedError:'', schedData:null, schedEdit:false, schedPick:null,
  hosp:null, hospLoading:false, hospError:'', hospTab:'dash', hospForm:null, hospRoom:null, hospBld:null,
  teamTrips:{}, teamLoading:{}, teamError:{}, teamPeriod:'ytd', teamYear:null, teamQ:null, teamMonth:null, teamForm:null,
  /* Team tab: the directory or the org chart; the chart is cached per
     campus|year|quarter, and an admin's unsaved edits live in structDraft. */
  teamMode:'dir', structYear:null, structQ:null, structCache:{}, structLoading:{}, structError:{},
  structEdit:false, structEditNode:null, structDraft:null, structAddTitle:'', structAddParent:'',
  adminMetricCampus:'', adminMetricDept:'', adminMetricMinistry:'',
  trips:null, tripRequests:[], leaveDraft:null, oneOnOnes:[], broadcasts:[],
  baseDept:null, teamCampus:null,
  healthWeek:null, weekForm:null, weekDraftFor:null, weekJustSaved:null,
  healthScope:'week', healthQuarter:null, healthYear:null, healthMonth:null, baseByYear:{}, srScope:'quarter', srQuarter:null, srMonth:null, srOpenQ:null,
  baseAcc:{salv:false, ld:false, cs:false, out:false, church:false, gospel:false, media:false, baseKpi:false, health:false, explorer:false},
  baseHealthPeriod:'week',
  hx:null,
  dbAcc:{kpiDay:false, kpiWeek:false},
  smartGoals:[], smartYear:null, smartCategory:'Faith', smartDraft:null,
  dbCustomize:false,
  menuOpen:false, bellOpen:false,
  /* A single "cleared before" cutoff (device-local, like gp-theme), not a
     per-item read flag — Clear on the bell hides everything up to now.
     Nothing pending is lost: a cleared leave/1-on-1 request still has its own
     home (Leave Request, Mentorship, Team) — this only tidies the FYI feed. */
  notifClearedAt: lsGet('gp-notif-cleared') || '',
  /* Ministries a department overseer logs on behalf of, keyed by ministry name
     so more than one can sit on the same page without their state colliding. */
  oversee:{}, ovWeek:{}, ovWeekDraft:{}, ovAcc:{}, ovLoading:{}, ovError:{}, ovDeptOf:{}, ovInputOpen:{},
  // Admin screen — S.me.isAdmin only. adminStaff loads lazily on first visit.
  adminStaff:null, adminLoading:false, adminAcc:{}, adminEditId:null, adminEditDraft:null, adminPinDraft:{}, adminSignLink:null, adminCode:'', adminCampusTab:null, adminSub:null, adminPersonId:null, adminSearch:'', adminMentorCampus:null, adminPortalCampus:null, adminLeave:null, adminLeaveLoading:false, adminLeaveError:'', adminLeaveCampus:null, adminLeaveYear:null, adminLeavePast:false, broadcastDraft:'',
  hrStaff:null, hrLoading:false, hrError:'', hrSub:'home', hrPersonId:null, hrSearch:'', hrCampusTab:null, hrShowArchived:false, hrContractForm:null, hrArchiveDraft:null, hrDue:null, hrFollowUps:null, hrTab:'staff',
  cands:null, candsLoading:false, candsError:'', candStage:'', candType:'', candSearch:'', candShowArchived:false, candForm:null, candPersonId:null, candNoteDraft:'',
  /* The "jump to any ministry" picker on My Ministry — admin can pick any
     department/ministry on their campus; everyone else's options resolve to
     just the one they work in (see myMinistryBrowseHtml_). */
  mmBrowseDept:'', mmBrowseMinistry:''
};

var SMART_CATEGORIES = ['Faith','Health','Finance','Language','Skills','Fun'];

var HABIT_LIBRARY = [
  {id:'bible',       label:'Bible reading',   icon:'📖'},
  {id:'quietTime',   label:'Quiet time / prayer', icon:'🙏'},
  {id:'workout',     label:'Workout',         icon:'💪'},
  {id:'ateWell',     label:'Ate well',        icon:'🥗'},
  {id:'sleptWell',   label:'Slept well',      icon:'😴'},
  {id:'language',    label:'Language study',  icon:'🗣️'},
  {id:'gratitude',   label:'Gratitude',       icon:'✨'},
  {id:'oneOnOne',    label:'One-on-one',      icon:'☕'},
  {id:'sharedFaith', label:'Shared my faith', icon:'💬'},
  {id:'sabbath',     label:'Sabbath / rest',  icon:'🌿'},
  {id:'fast',        label:'Fast',            icon:'🔥'}   // on everyone's habits by itself in January (habitsOf_ in api.js), private
];
var MAX_HABITS=8;
function habitsFull_(list){ return list.filter(function(h){ return h.id!=='fast'; }).length>=MAX_HABITS; }   // the month's Fast doesn't take a place
/* Takes a habit row or just its id; a habit of your own carries its label and emoji. */
function habitMeta(hb){
  var id = (hb && typeof hb==='object') ? hb.id : hb;
  if(hb && typeof hb==='object' && hb.label) return {id:id, label:hb.label, icon:hb.icon||'⭐', custom:true};
  for(var i=0;i<HABIT_LIBRARY.length;i++) if(HABIT_LIBRARY[i].id===id) return HABIT_LIBRARY[i];
  return {id:id,label:id,icon:'•'};
}
function myHabits(){
  return (S.habits && S.habits.length) ? S.habits
    : [{id:'bible',mentorVisible:true},{id:'quietTime',mentorVisible:true},{id:'workout',mentorVisible:true}];
}

/* ---------- week helpers (must match isoWeek_ / weekYear_ in netlify/functions/api.js) ----------
   Week 1 of a year is the Monday–Sunday week that holds 1 January, so the last
   days of December can already be next year's week 1: Monday 28 – Thursday 31
   December 2026 are week 1 of 2027. weekYearOf says which year a date's week
   belongs to, and anything that pairs a year with a week number uses it rather
   than getFullYear(). When next year's 1 January is a Monday (2023, 2029) the
   last seven days of December belong to no week 1 and still clamp onto week 52
   of their own year — rare, and week 53 exists nowhere in the app.
   Days are counted from the date's own year/month/day, so a daylight-saving
   change on a test machine cannot move midnight into the week before. */
function dayNoOf_(d){ return Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())/86400000); }
function mondayOfW1No_(y){ var jan1=new Date(y,0,1); return dayNoOf_(jan1)-((jan1.getDay()+6)%7); }
function weekYearOf(d){ var y=d.getFullYear(); return dayNoOf_(d)>=mondayOfW1No_(y+1) ? y+1 : y; }
function isoWeekOf(d){
  return Math.max(1, Math.min(52, Math.floor((dayNoOf_(d)-mondayOfW1No_(weekYearOf(d)))/7)+1));
}
function thisWeek(){ return isoWeekOf(new Date()); }
function thisWeekYear(){ return weekYearOf(new Date()); }
/* Today, or — on the days that are already next year's week 1 — 1 January of
   that year: the date the "this month" and "this quarter" defaults are read
   from, so they name the same month and quarter as thisWeek() does. */
function weekYearToday_(){ var d=new Date(), y=weekYearOf(d); return y>d.getFullYear() ? new Date(y,0,1) : d; }
/* A monthly/quarterly-cadence metric still lives in the weekly-keyed
   `entries` store — it's just always read and written under the ONE week
   that contains the period's first day, so repeated saves within the same
   month/quarter land on the same cell instead of spreading across several
   (which would double-count on any sum roll-up). No back-navigation to a
   past period yet — this is "log it whenever this month/quarter", not a
   full picker. */
function monthAnchorWeek_(){
  var d=weekYearToday_();
  return isoWeekOf(new Date(d.getFullYear(), d.getMonth(), 1));
}
function quarterAnchorWeek_(){
  var d=weekYearToday_();
  return isoWeekOf(new Date(d.getFullYear(), Math.floor(d.getMonth()/3)*3, 1));
}
function goalsViewWeek(){ return S.goalsWeek==null ? thisWeek() : S.goalsWeek; }
function kpiViewWeek(){ return S.kpiWeek==null ? thisWeek() : S.kpiWeek; }
/* Same idea as kpiViewWeek, but one week pointer per oversee-ministry — so
   backfilling Cafe's week 30 doesn't move what Outreach Teams' card is showing. */
function ovWeekFor_(min){ return (S.ovWeek[min]==null) ? thisWeek() : S.ovWeek[min]; }
/* A "Campus Leadership" profile whose ministry is itself a real department name
   means that person oversees every ministry under it — see getDepartments()
   in taxonomy.js. Returns that department name, or null for everyone else. */
function myOversightDept_(){ return oversightDeptOf_(S.me); }
/* Same check as myOversightDept_, generalized to any staff record — used so
   a teammate's own OKR view can also add the department they lead, not just
   S.me's. */
function oversightDeptOf_(person){
  if(!person || person.dept!=='Campus Leadership') return null;
  var deps=getDepartments(person.campus);
  return deps[person.ministry] ? person.ministry : null;
}

/* Same Monday-anchored math as isoWeekOf, run backwards: a week NUMBER back
   to the calendar date its Monday actually falls on, so the Weekly Goals
   header can say "Aug 17 – Aug 23" instead of a bare week number. `year` is
   the week year and defaults to this one, so week 1 looked at on 30 December
   2026 is 28 Dec 2026 – 3 Jan 2027, not the January just gone. */
var MONTH_ABBR=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
function mondayOfWeek_(week, year){
  var y=year ? Number(year) : thisWeekYear();
  var jan1=new Date(y,0,1);
  var monW1=new Date(y,0,1-((jan1.getDay()+6)%7));
  var d=new Date(monW1);
  d.setDate(d.getDate()+(Number(week)-1)*7);
  return d;
}
function weekRange_(week, year){
  var mon=mondayOfWeek_(week, year);
  var sun=new Date(mon); sun.setDate(sun.getDate()+6);
  var a=t(MONTH_ABBR[mon.getMonth()])+' '+mon.getDate();
  var b=sun.getMonth()===mon.getMonth() ? String(sun.getDate()) : t(MONTH_ABBR[sun.getMonth()])+' '+sun.getDate();
  return { short:a+' – '+b, year:sun.getFullYear() };
}
function weekRangeLabel_(week, year){
  var r=weekRange_(week, year);
  return gpT('Week of {range}, {year}',{range:r.short, year:r.year});
}
/* A compact "Aug 17 – 23" for secondary labels (the ministry KPI card),
   where the full "Week of …, 2026" sentence would be too long. */
function weekRangeShort_(week, year){ return weekRange_(week, year).short; }
function isoDateOf_(d){ return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2); }
/* The Monday and Sunday of a given week, as YYYY-MM-DD — used to pick which
   date a backfilled ministry number should land on when you're not looking
   at the current week. */
function weekBounds_(week, year){
  var mon=mondayOfWeek_(week, year), sun=new Date(mon); sun.setDate(sun.getDate()+6);
  return { from:isoDateOf_(mon), to:isoDateOf_(sun) };
}
function kpiEntryDate_(week){
  return Number(week)===Number(thisWeek()) ? todayStr() : weekBounds_(week).to;
}
function goalsForWeek(week){
  for(var i=0;i<S.goals.length;i++) if(Number(S.goals[i].week)===Number(week)) return S.goals[i];
  return null;
}
function checkinForWeek(week){
  for(var i=0;i<S.checkins.length;i++) if(Number(S.checkins[i].week)===Number(week)) return S.checkins[i];
  return null;
}

/* ---------- language ----------
   Same contract as the dashboard: t() looks the English up in the reviewed
   Khmer dictionary and falls back to the English when there's no entry, so a
   missing translation degrades to English rather than breaking a page.
   Khmer is the first language of most people using this page every day, so a
   string added here without a dictionary entry is a gap, not a finished job. */
/* localStorage is not always there to be written. With storage blocked, setItem
   throws rather than quietly doing nothing — and afterLogin() used to write the
   session before touching anything else, so a login just silently did nothing at
   all. Not saving the session is a bad session; not logging in is a bad app. */
function lsGet(k){ try { return localStorage.getItem(k); } catch(e){ return null; } }
function lsSet(k, v){ try { localStorage.setItem(k, v); } catch(e){} }
function lsDel(k){ try { localStorage.removeItem(k); } catch(e){} }

var LANG = (function(){ return lsGet('gp-lang') || 'en'; })();
function t(s){ if(typeof MIN_DISPLAY!=='undefined' && MIN_DISPLAY[s]) s=MIN_DISPLAY[s]; return LANG==='km' ? (BUILTIN_KM[s] || s) : s; }   // MIN_DISPLAY (taxonomy.js): a ministry's new name
/* A bottom-bar tab is 64-86px wide: where the full Khmer is too long for it, a
   shorter one is kept under 'Tab: <English>' in km.js (e.g. My Ministry →
   ការបម្រើ). English and every other place keep the full label. */
function navLabel_(s){ return (LANG==='km' && BUILTIN_KM['Tab: '+s]) || t(s); }
function toggleLang(){
  LANG = LANG==='km' ? 'en' : 'km';
  lsSet('gp-lang', LANG);
  render();
}

/* ---------- helpers ---------- */
function esc(s){ return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;'); }
function todayStr(){ var d=new Date(); return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2); }
function initials(name){ return String(name||'?').trim().split(/\s+/).map(function(w){return w[0];}).slice(0,2).join('').toUpperCase(); }
function campusName(id){ for(var i=0;i<CAMPUSES.length;i++) if(CAMPUSES[i].id===id) return CAMPUSES[i].name; return id; }
// campusName() already reads "YWAM Poipet" — for a label that supplies its
// own "YWAM" prefix (e.g. "YWAM {campus} Ministries"), this is the part after it.
function campusShort(id){ for(var i=0;i<CAMPUSES.length;i++) if(CAMPUSES[i].id===id) return CAMPUSES[i].short; return id; }
function nameOf(id){ for(var i=0;i<S.roster.length;i++) if(S.roster[i].id===id) return S.roster[i].name; return (typeof bdName_==='function' && bdName_(id)) || '—'; }
function personOf(id){ for(var i=0;i<S.roster.length;i++) if(S.roster[i].id===id) return S.roster[i]; return null; }

function avatarHtml(person, cls){
  cls = cls||'';
  /* Someone with no photo but a shared personality type shows their type's
     character rather than initials — see personality.js. A photo always wins:
     a real face is better than any drawing of one. */
  if(person && !person.photo && person.avatar && typeof gpPAvatar==='function'){
    var pav = gpPAvatar(person.avatar.type, person.avatar.sex, 96, true);
    if(pav) return '<div class="avatar pav '+cls+'">'+pav+'</div>';
  }
  if(person && person.photo) return '<img class="avatar '+cls+'" src="'+esc(person.photo)+'" alt="" onerror="this.outerHTML=\'<div class=\\\'avatar '+cls+' ph\\\'>'+esc(initials(person.name))+'</div>\'">';
  return '<div class="avatar '+cls+' ph">'+esc(initials(person?person.name:'')) +'</div>';
}

function showMsg(text, ms){
  /* A message written as plain English still shows in Khmer when the dictionary has it. */
  var m=document.getElementById('msg'); m.textContent=t(String(text==null?'':text)); m.classList.add('show');
  clearTimeout(m._t); m._t=setTimeout(function(){ m.classList.remove('show'); }, ms||2200);
}

/* A request that never answers used to leave S.busy true forever, which killed
   every save button on the page until somebody thought to reload. fetch() has no
   timeout of its own, so this gives it one. */
var REQUEST_TIMEOUT_MS = 20000;

/* onErr is optional. Without it a failure does what it always did — say so and
   release the lock. With it, the caller owns the failure (the habit tiles use
   this to put back a toggle the server never accepted). */
/* ---------- student mode (Oct 2026, Uriah) ----------
   A student from the portal ("Go to GP app") uses this same app, so it looks the
   same if they join staff one day — but every call goes through one door,
   studentCall, which knows only these; anything else answers "no" right here.
   What they save lives in their own place on the server, apart from staff data. */
var STUDENT_FNS_C={ evMyRef:1, getMyBoot:1, saveGoals:1, saveDaily:1, saveMyHabits:1, saveMyPersonality:1, saveMyGStrengths:1, libSaveReads:1, getMySchedules:1, getDuty:1, studentSetMentor:1, stuOutSave:1, stuOutMoment:1, stuOutBoard:1, stuOutCheer:1, stuWheelSave:1 };
var STUDENT_VIEWS=['week','sched','library','ptest','ptype','gtest','gstr','stushare','stuteam','khmer','stuwheel'];
function gpStudentArgs_(fn, args){ args=args||[]; return [args[0], args[1], fn, args.slice(2)]; }
/* A save the server turned away as 'busy' (many people saving in the same second) wrote nothing: ask again by ourselves,
   a little later each time, before anyone is told it didn't save. Only saves that carry the whole value, so asking twice
   can never count twice. */
var BUSY_AGAIN={ saveGoals:1, saveMyWeek:1, deleteMyWeek:1, saveDaily:1, saveMyKpiDay:1, saveKpiDayFor:1, saveMyMinistry:1, saveMinistryFor:1 }, BUSY_TRIES=3;
function run(fn, args, onOk, onErr, again){
  /* which books are recorded is the same for everyone, and open to all: it goes straight out from the preview, a student's or a
     team's app and User view too (Dec 2026: 🎧 never showed there), and doesn't wait for the fresh boot */
  var open_=fn==='libAudioIndex';
  if(!open_ && S.stuPreview && fn!=='studentAdminView' && fn!=='schoolAppView'){   // an admin looking at a student's app: nothing goes out, nothing is saved (but the view itself, live — ↻ and See it as)
    if(/^(save|lib|studentSetMentor)/.test(fn)) showMsg(t('Just a preview — nothing is saved.'));
    var pv={ ok:false, err:'preview' }, sc=S.sched;
    if(fn==='getDuty'){   // a week's schedule: the published ones that came with the student's boot
      var wk=args[3], side=sc && sc.ok ? (wk===sc.week ? sc.now : wk===sc.nextWeek ? sc.next : null) : null;
      pv={ ok:true, kind:args[2], week:wk, canEdit:false, sched:(side && side[args[2]]) || null };
    }
    if(onOk) setTimeout(function(){ onOk(pv); }, 0);
    return;
  }
  /* the preview (Look around, 22-setup.js): every call runs on the made-up campus, never the real one */
  if(!open_ && S.demo && fn!=='demoCall'){
    if(!/^(get|list)/.test(fn) && !DEMO_QUIET[fn]) gpDemoNote_();
    return run('demoCall', [fn, args], onOk, onErr);
  }
  if(!open_ && S.student && !S.stuPreview && fn!=='studentCall'){
    if(STUDENT_FNS_C[fn]) return run('studentCall', gpStudentArgs_(fn, args), onOk, onErr);
    if(onOk) setTimeout(function(){ onOk({ ok:false, err:'student' }); }, 0);
    return;
  }
  /* a short-term team's view (43-teamapp.js): one door, teamCall, as the student app has */
  if(!open_ && S.tappPreview && fn!=='teamAppView'){   // Admin → User view's made-up team, or a real team's app seen from the portal: nothing goes out
    var tp={ ok:false, err:'preview' };
    if(fn==='getDuty'){ var tsc=S.sched, twk=args[3], tside=tsc && tsc.ok && tsc.here!==false ? (twk===tsc.week ? tsc.now : twk===tsc.nextWeek ? tsc.next : null) : null;
      tp={ ok:true, kind:args[2], week:twk, canEdit:false, sched:(tside && tside[args[2]]) || null }; }
    else if(/save/i.test(fn)) showMsg(t('Just a preview — nothing is saved.'));
    if(onOk) setTimeout(function(){ onOk(tp); }, 0);
    return;
  }
  if(!open_ && S.teamApp && fn!=='teamCall' && fn!=='teamAppView'){
    if(TEAM_FNS_C[fn]) return run('teamCall', gpStudentArgs_(fn, args), onOk, onErr);
    if(onOk) setTimeout(function(){ onOk({ ok:false, err:'team' }); }, 0);
    return;
  }
  /* While the page shows the copy kept from last time (S.bootStale), every call
     but the boot itself waits for the fresh boot: a save is then made against
     today's data, not the copy, and a read answers with what is true now. They
     go out in order the moment it lands (gpBootFresh_), or, if it fails, fall
     to the offline handling they already have. */
  if(!open_ && S.bootStale && fn!=='getMyBoot' && fn!=='getTasksBoot' && fn!=='voiceTasks' && fn!=='voiceResult' && fn!=='voiceAudio' && fn!=='callHear' && fn!=='callTurn' && fn!=='callSay'){ _gpHeld.push([fn, args, onOk, onErr]); return; }
  /* the Advisory Board's own room (teams/30-boardroom.js): the leadership team's tools sent through boardRoom, which
     runs them on the board's own data. An answer that lands after the room was left (or entered) is let go, so the
     board's Kanban and a campus's never end up in each other's place. */
  if(typeof BR_FNS!=='undefined' && BR_FNS[fn]){
    var inRoom=brOn_(), ok0=onOk, er0=onErr;
    onOk=function(d){ if(brOn_()===inRoom && ok0) ok0(d); };
    onErr=er0 ? function(e){ if(brOn_()===inRoom) er0(e); } : er0;
    if(inRoom){ var ba=bdAuth_(); return run('boardRoom', [ba.user, ba.pin, fn, args.slice(2)], onOk, onErr); }
  }
  /* DBS, BCS, SMS and SOMD use GPDTS's page and handlers (16-dts.js): their calls name the school, and an answer that lands after
     another school was opened is let go */
  if(typeof STT_FNS_C!=='undefined' && STT_FNS_C[fn]){
    var stFor=S.dtsFor||'', stOk=onOk, stEr=onErr;
    onOk=function(d){ if((S.dtsFor||'')===stFor && stOk) stOk(d); };
    onErr=stEr ? function(e){ if((S.dtsFor||'')===stFor) stEr(e); } : stEr;
    if(sttKey_(stFor)) return run('schoolTool', [args[0], args[1], sttKey_(stFor), fn, args.slice(2)], onOk, onErr);
  }
  var ctl = (typeof AbortController === 'function') ? new AbortController() : null;
  var settled = false;
  var timer = setTimeout(function(){ if(!settled && ctl) ctl.abort(); }, REQUEST_TIMEOUT_MS);
  function done(){ settled = true; clearTimeout(timer); }
  fetch('/.netlify/functions/api', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify((typeof gpViewCampus_==='function' && gpViewCampus_()) ? { fn: fn, args: args, view: gpViewCampus_() } : { fn: fn, args: args }),
    signal: ctl ? ctl.signal : undefined
  }).then(function(res){
    if(!res.ok){
      /* The function answers a crash with {ok:false, error:"…"} and a 500.
         Carry that text along: "Connection problem" on its own hides what
         actually went wrong, and the message is what lets it be fixed. */
      return res.text().then(function(txt){
        var msg='HTTP '+res.status;
        try { var j=JSON.parse(txt); if(j && j.error) msg+=' — '+j.error; } catch(e2){}
        throw new Error(msg);
      });
    }
    return res.json();
  }).then(function(d){
    done();
    if(d && d.ok===false && d.err==='busy' && BUSY_AGAIN[fn] && (again||0)<BUSY_TRIES){
      setTimeout(function(){ run(fn, args, onOk, onErr, (again||0)+1); }, 500+Math.random()*1200*((again||0)+1));
      return d;
    }
    if(typeof gameEarned_==='function'){ try{ gameEarned_(fn, args, d); }catch(e3){} }   // finished something: its points float up (20-game.js)
    return onOk ? onOk(d) : d; })
    .catch(function(e){
      done();
      if(onErr){ onErr(e); return; }
      showMsg(t('Connection problem — try again.')+(e && e.message && /HTTP/.test(e.message) ? ' ('+e.message+')' : '')); S.busy=false; render();
    });
}

/* ---- offline queue: a save on a bad connection is not lost ----
   Weekly Goals and the weekly health check-in both write a full snapshot
   for one week, not an incremental change, so "queue the latest attempt"
   is always correct — a second offline edit to the same week simply
   replaces the first, never stacks. That's what `key` buys: one pending
   write per key, last one wins.

   Deliberately narrow to these two for now — every other save in the app
   still just fails on a bad connection like it always did. Widening this
   to more of them is a question of picking the next one, not rebuilding
   the mechanism. */
var GP_QUEUE_KEY = 'gp-offline-queue';
function gpQueueList_(){
  try { return JSON.parse(localStorage.getItem(GP_QUEUE_KEY) || '[]'); } catch(e){ return []; }
}
function gpQueueSave_(list){
  try { localStorage.setItem(GP_QUEUE_KEY, JSON.stringify(list)); return true; } catch(e){ return false; }
}
function gpQueueCount(){ return gpQueueList_().filter(function(x){ return !x.bad; }).length; }
/* keep (Dec 2026: who came to a practice, a room's check): if the server turns it away it isn't dropped but stays, marked
   `bad` with the reason, for its own page to show. Answers false when the phone couldn't keep it. */
function gpQueuePut_(key, fn, args, keep){
  var list = gpQueueList_().filter(function(x){ return x.key!==key; }), it={ key:key, fn:fn, args:args, ts:Date.now() };
  if(keep) it.keep=1;
  list.push(it);
  var ok=gpQueueSave_(list);
  render(); return ok;
}
/* ts: only that very one — a newer one put in its place while it was being sent stays */
function gpQueueRemove_(key, ts){
  gpQueueSave_(gpQueueList_().filter(function(x){ return x.key!==key || (ts && x.ts!==ts); }));
  render();
}
/* mine, waiting or turned away, whose key starts so */
function gpQueueMine_(prefix){ var u=(S.auth && S.auth.user)||''; return gpQueueList_().filter(function(x){ return x.key.indexOf(prefix)===0 && x.args && x.args[0]===u; }); }
/* Real network status only, never a guess: does the browser itself think
   it has a connection right now. */
function gpOnline_(){ return typeof navigator==='undefined' || navigator.onLine!==false; }

/* Replays whatever's queued, oldest first, one at a time — stops trying
   (leaving the rest queued for next time) the moment one fails, so a
   still-bad connection doesn't burn through the whole list at once. */
var _gpQueueFlushing = false;
function gpQueueFlush(){
  if(_gpQueueFlushing || !gpOnline_()) return;
  var list = gpQueueList_().filter(function(x){ return !x.bad; });
  if(!list.length) return;
  _gpQueueFlushing = true;
  var i = 0;
  function next(){
    if(i>=list.length){ _gpQueueFlushing=false; return; }
    var item = list[i];
    run(item.fn, item.args, function(d){
      if(d && d.ok===false && d.err==='busy'){ _gpQueueFlushing=false; return; }   // not saved: it stays queued for next time
      if(item.keep && d && d.ok===false){
        if(d.err==='locked'){ _gpQueueFlushing=false; return; }
        gpQueueSave_(gpQueueList_().map(function(x){ if(x.key===item.key && x.ts===item.ts) x.bad=d.err||'failed'; return x; })); render(); i++; next(); return;
      }
      gpQueueRemove_(item.key, item.ts);
      if(item.fn==='sprSave' && typeof sprSent_==='function') sprSent_(d);   // who came, taken with no signal (86-sports.js)
      if(item.fn==='opsSave' && typeof tcSent_==='function') tcSent_(d);   // a room's check (77-tech.js)
      if(item.fn==='saveGoals' && d && d.goals) S.goals=d.goals;
      if(item.fn==='saveMyWeek' && d && d.checkins) S.checkins=d.checkins;
      if(item.fn==='saveMyMinistry' && d && d.ok) S.ministry=d;
      if(item.fn==='saveMinistryFor' && d && d.ok && S.oversee) S.oversee[item.args[3]]=d;
      if(item.fn==='schoolRoll' && typeof schAdopt_==='function') schAdopt_(d);   // a roll taken offline (teams/24-school.js)
      i++; next();
    }, function(){ _gpQueueFlushing=false; });
  }
  next();
}
/* signal again: what waits goes out, and a page drawn from the phone's own copy asks afresh (GP_ON_SIGNAL). A phone with a bad
   signal says it is online all along, so while something waits it is tried again each minute too. */
var GP_ON_SIGNAL = [];
function gpSignal_(){ gpQueueFlush(); GP_ON_SIGNAL.forEach(function(f){ try { f(); } catch(e){} }); }
window.addEventListener('online', gpSignal_);
document.addEventListener('visibilitychange', function(){ if(!document.hidden) gpSignal_(); });
setInterval(function(){ if(!document.hidden && gpOnline_() && S.me) gpSignal_(); }, 60000);
function gpTodayBase_(){ return new Date(Date.now()+7*36e5).toISOString().slice(0,10); }   // the base's date, when no answer has said it

/* Every Weekly Goals action — add, remove, mark complete, drag the slider,
   link a KPI, edit the wording — already sends the whole week's list, not a
   delta, so they all share one save path and it's the one place offline
   queueing needs wiring in. cb(ok) fires once either way: true for a save
   that reached the server OR queued cleanly, false for a real failure. */
/* One line at the top of My Home whenever anything is still waiting to
   sync — the only visible sign this mechanism exists at all otherwise, so
   it's what tells someone their edit is safe rather than lost. */
function gpQueueBannerHtml_(){
  var n = gpQueueCount();
  if(!n) return '';
  return '<div class="banner">📡 '+esc(n===1
    ? t('One change is saved on your phone and will sync once you’re back online.')
    : gpT('{n} changes are saved on your phone and will sync once you’re back online.', {n:n}))+'</div>';
}
function gpSaveGoals_(wk, written, cb){
  function queueOffline(){
    gpQueuePut_('goals:'+wk, 'saveGoals', [S.auth.user,S.auth.pin,wk,written]);
    S.goals = (S.goals||[]).filter(function(g){ return Number(g.week)!==Number(wk); })
      .concat([{week:wk, pct:gpGoalsWeekPct_(written), updated:'', items:written}]);
    showMsg(t('Saved on your phone — will sync once you’re back online.'));
    cb(true);
  }
  if(!gpOnline_()){ queueOffline(); return; }
  run('saveGoals',[S.auth.user,S.auth.pin,wk,written], function(d){
    if(d && d.ok){ S.goals=d.goals||[]; (d.ticked||[]).forEach(function(id){ (S.hmDone=S.hmDone||{})[id]=true; ((S.gpt||{}).tasks||[]).forEach(function(x){ if(x.id===id) x.done=true; }); }); }   // a goal picked from a task, finished: so is the task
    else showMsg(t('That didn’t save — try again.'));
    cb(!!(d && d.ok));
  }, queueOffline);
}

/* Ministry numbers queue too — the week's, the month's and the quarter's boxes on
   My Ministry and an overseer's card. Each save carries absolute values per
   metric for one week, so a second offline save to the same ministry and week
   merges into the first by metric (the newer box wins) rather than replacing
   it: one card saved, then another, must both arrive. The numbers show on the
   page at once (gpMinistryOverlay_), and again over a fresh boot until sent. */
function gpMinistryOverlay_(data, wk, updates){
  if(!data) return;
  data.entries = data.entries || {};
  (updates||[]).forEach(function(u){
    var e = data.entries[u.metric] || (data.entries[u.metric] = {});
    if(u.value===null || u.value===undefined) delete e[String(wk)]; else e[String(wk)] = u.value;
  });
}
function gpSaveMinistry_(o){
  function queueOffline(){
    var key = 'min:'+o.dept+'|'+o.min+'|'+o.wk;
    var prev = gpQueueList_().filter(function(x){ return x.key===key; })[0];
    var merged = {}, order = [];
    ((prev && prev.args[prev.args.length-1]) || []).concat(o.updates).forEach(function(u){
      if(!(u.metric in merged)) order.push(u.metric);
      merged[u.metric] = u;
    });
    gpQueuePut_(key, o.fn, o.args.slice(0, -1).concat([order.map(function(m){ return merged[m]; })]));
    gpMinistryOverlay_(o.fn==='saveMinistryFor' ? (S.oversee||{})[o.min] : S.ministry, o.wk, o.updates);
    if(o.updates.some(function(u){ return u.value!==null && u.value!==undefined; })) numbersMarkLogged_(o.dept, o.min, o.wk);
    showMsg(t('Saved on your phone — will sync once you’re back online.'));
    o.done(null, true);
  }
  if(!gpOnline_()){ queueOffline(); return; }
  run(o.fn, o.args, function(d){ o.done(d, false); }, queueOffline);
}

/* consecutive-day streak ending today or yesterday */
function streak(pred){
  var have={}; S.logs.forEach(function(l){ if(pred(l)) have[l.date]=1; });
  var d=new Date(); var n=0;
  // allow streak to still count if today not logged yet
  if(!have[fmtD(d)]) d.setDate(d.getDate()-1);
  while(have[fmtD(d)]){ n++; d.setDate(d.getDate()-1); }
  return n;
}

/* Forgiving streak: one missed day doesn't wipe the run, it spends the single
   grace day. Punitive streaks are why habit trackers get deleted in February. */
function graceStreak(pred){
  var have={}; S.logs.forEach(function(l){ if(pred(l)) have[l.date]=1; });
  var d=new Date();
  if(!have[fmtD(d)]) d.setDate(d.getDate()-1);   // today's not due yet
  var n=0, grace=1;
  while(true){
    if(have[fmtD(d)]){ n++; }
    else if(grace>0 && n>0){ grace--; }          // never start on a grace day
    else break;
    d.setDate(d.getDate()-1);
  }
  return n;
}
function bestStreak(pred){
  var days=S.logs.filter(pred).map(function(l){return l.date;}).sort();
  var best=0, run=0, prev=null;
  days.forEach(function(ds){
    if(prev){
      var gap=Math.round((new Date(ds+'T00:00:00')-new Date(prev+'T00:00:00'))/86400000);
      run = gap===1 ? run+1 : 1;
    } else run=1;
    if(run>best) best=run;
    prev=ds;
  });
  return best;
}
/* Habit results live in l.habits, but the original fixed columns (bible,
   workout, quietTime…) hold the history from before habits were configurable —
   fall back to them so nobody's streak resets to zero on this change. */
function didHabit(l, id){
  if(l.habits && l.habits[id]!==undefined) return !!l.habits[id];
  return !!l[id];
}
function habitPred(id){ return function(l){ return didHabit(l,id); }; }
function logForDate(ds){
  for(var i=0;i<S.logs.length;i++) if(S.logs[i].date===ds) return S.logs[i];
  return null;
}
function fmtD(d){ return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2); }
function sum(rows, f){ var acc=0; rows.forEach(function(r){ acc+=Number(f(r))||0; }); return acc; }
function count(rows, f){ var n=0; rows.forEach(function(r){ if(f(r)) n++; }); return n; }

/* ---------- offline: the last page this phone loaded ----------
   Every good getMyBoot is kept on the phone (gp-boot-cache, with whose it is
   and when), so the app can open with no connection: sw.js serves the page
   itself, and this serves the data, marked as a copy (S.offlineSince) with a
   line at the top of every screen. It is the same data this phone was already
   showing, behind the same remembered PIN; logging out, or a PIN the server
   refuses, deletes it. Saves that queue offline (goals, the health check-in,
   ministry numbers) still queue; the rest say they could not save. Back online,
   the page boots again by itself and the line goes. */
/* ---------- GP Tasks, the app of its own (Nov 2026, Andrew) ----------
   tasks.html is teams.html built for one job (scripts/build-tasks-page.mjs): the same code with
   window.GP_APP='tasks', its own home-screen icon and manifest. It opens on Tasks or the Calendar
   (whichever was open last on this phone), with those two in the bottom bar and nothing else; its
   one call per open is getTasksBoot — the tasks and, on the calendar, the month — not the whole
   page. Same server, same data: a task ticked here is ticked in the main app. Its kept copy for
   opening offline is its own (gp-tasks-boot-cache), so it never replaces the main app's. */
function gpTasksApp_(){ return window.GP_APP==='tasks'; }
var GP_TA_VIEWS=['tasks','calendar'];
function gpTaView_(){ var v=lsGet('gp-ta-view'); return GP_TA_VIEWS.indexOf(v)>-1 ? v : 'tasks'; }
function gpBootFn_(){ return gpTasksApp_() ? 'getTasksBoot' : 'getMyBoot'; }
function gpTaCalFrom_(){ return (S.view==='calendar' && typeof calGridStart_==='function') ? calGridStart_(calMonthNow_()) : ''; }
function gpBootArgs_(user, pin){ return gpTasksApp_() ? [user, pin, gpTaCalFrom_()] : [user, pin]; }
var GP_BOOT_CACHE = gpTasksApp_() ? 'gp-tasks-boot-cache' : 'gp-boot-cache', GP_BOOT_CACHE_MAX = 3000000;
/* A copy that can't be replaced must not stay behind: a phone that ran out of
   room went on showing an 11-day-old copy as "your page as it was" (Uriah, Oct
   2026). So the old one goes first — that also frees its room for the new one —
   and if the new one still won't fit, there is no copy rather than a stale one. */
function gpBootCacheSave_(d){
  lsDel(GP_BOOT_CACHE);
  try {
    var txt = JSON.stringify({ user:S.auth.user, at:new Date().toISOString(), d:d });
    if(txt.length > GP_BOOT_CACHE_MAX) return;   // too big to keep
    localStorage.setItem(GP_BOOT_CACHE, txt);
  } catch(e){ lsDel(GP_BOOT_CACHE); }
}
function gpBootCacheLoad_(user){
  try {
    var c = JSON.parse(lsGet(GP_BOOT_CACHE)||'null');
    return (c && c.d && c.d.ok && c.user===user) ? c : null;
  } catch(e){ return null; }
}
function gpBootFromCache_(){
  var c = gpBootCacheLoad_(S.auth.user);
  if(!c) return false;
  S.me = c.d.staff; S.profile = c.d.profile;
  S.offlineSince = c.at;
  S.bootStale = false;
  applyBoot(c.d, true);
  gpReleaseHeld_();   // what was tapped meanwhile now meets the offline queue, or says it could not save
  return true;
}
/* Back online (or back to the app) while showing the copy: boot again, quietly. */
var _gpReboot = false;
function gpRebootIfOffline_(){
  if(!S.offlineSince || _gpReboot || !gpOnline_() || !S.auth || !S.auth.user) return;
  _gpReboot = true;
  run(gpBootFn_(), gpBootArgs_(S.auth.user, S.auth.pin), function(d){
    _gpReboot = false;
    if(d && d.ok) gpBootFresh_(d);
  }, function(){ _gpReboot = false; });
}
window.addEventListener('online', gpRebootIfOffline_);
document.addEventListener('visibilitychange', function(){ if(!document.hidden) gpRebootIfOffline_(); });
function gpOfflineBannerHtml_(){
  if(!S.offlineSince || !S.me) return '';
  var d=new Date(S.offlineSince);
  var when=shortDay_(d)+', '+('0'+d.getHours()).slice(-2)+':'+('0'+d.getMinutes()).slice(-2);
  return '<div class="banner offlineBanner" id="offlineBanner">📴 '+esc(gpT('No connection — this is your page as it was on {date}. Numbers, goals and check-ins you save will send when you’re back online.',{date:when}))+'</div>';
}

/* Once a day, after a good boot: "opened the app today", for Admin → Loose
   ends. Its own call because the boot writes nothing; the date only. */
function gpMarkSeen_(){
  var day=todayStr(), U=gpUseTime_(), due=U && U.dirty && Date.now()-(U.sent||0) > GP_USE_SEND_MS;
  if(lsGet('gp-seen-day')===day+'|'+S.auth.user && !due) return;
  var sentAt=Date.now(), days=U ? U.d : {};
  run('markSeen',[S.auth.user,S.auth.pin,days],function(d){ if(d && d.ok){ lsSet('gp-seen-day', day+'|'+S.auth.user); gpUseSent_(sentAt, days); } }, function(){});
}

/* Time in the app, for Admin → App use (Nov 2026, Andrew: "total hours spent on app"). Counted on the phone:
   every 15 s the app is on screen and someone touched, typed or scrolled in the last two minutes, those seconds
   go to today (`gp-use-time` = {u, d:{date:secs}, sent, dirty}, the last 14 days). The totals ride along with
   markSeen — the once-a-day call — and, when the app goes to the background, at most every 20 minutes
   (a beacon, so it goes even as the app closes). The server keeps the larger total, so nothing counts twice. */
var GP_USE_TICK_MS=15000, GP_USE_IDLE_MS=120000, GP_USE_SEND_MS=20*60000;
var _gpUse={ last:Date.now(), act:Date.now() };   // opening the app counts as using it
function gpUseOn_(){ return !!(S.auth && S.auth.user && S.me && S.me.id && !S.guest && !S.student && !S.stuPreview && !S.board); }
function gpUseTime_(){
  if(!gpUseOn_()) return null;
  var U=null; try { U=JSON.parse(lsGet('gp-use-time')||'null'); } catch(e){}
  if(!U || U.u!==S.auth.user || !U.d || typeof U.d!=='object') U={ u:S.auth.user, d:{}, sent:0, dirty:false };
  return U;
}
function gpUseSave_(U){
  var keep=Object.keys(U.d).sort().slice(-14), d={}; keep.forEach(function(k){ d[k]=U.d[k]; }); U.d=d;
  lsSet('gp-use-time', JSON.stringify(U));
}
function gpUseSent_(at, days){
  var U=gpUseTime_(); if(!U) return;
  U.sent=at; U.dirty=Object.keys(U.d).some(function(k){ return (U.d[k]||0) > (days[k]||0); });
  gpUseSave_(U);
}
function gpUseTick_(leaving){
  var now=Date.now(), was=_gpUse.last; _gpUse.last=now;
  if((document.hidden && !leaving) || !was || !gpUseOn_() || now-_gpUse.act > GP_USE_IDLE_MS) return;
  var secs=Math.round(Math.min(now-was, GP_USE_TICK_MS*2)/1000); if(secs<=0) return;
  var U=gpUseTime_(), day=todayStr();
  U.d[day]=(U.d[day]||0)+secs; U.dirty=true; gpUseSave_(U);
}
function gpUseFlush_(){
  var U=gpUseTime_(); if(!U || !U.dirty || Date.now()-(U.sent||0) < GP_USE_SEND_MS) return;
  var body=JSON.stringify({ fn:'markSeen', args:[S.auth.user, S.auth.pin, U.d] }), sent=false;
  try { sent = !!(navigator.sendBeacon && navigator.sendBeacon('/.netlify/functions/api', new Blob([body], { type:'application/json' }))); } catch(e){}
  if(sent) gpUseSent_(Date.now(), U.d);
}
['pointerdown','keydown','touchstart','wheel','scroll'].forEach(function(ev){
  window.addEventListener(ev, function(){ _gpUse.act=Date.now(); }, { passive:true, capture:true });
});
document.addEventListener('visibilitychange', function(){
  if(document.hidden){ gpUseTick_(true); gpUseFlush_(); }
  else {
    _gpUse.last=Date.now(); _gpUse.act=Date.now();
    /* an app kept open in the background (an iPhone Home Screen app can stay so for days) comes back without a
       boot — so a new day is marked here too; gpMarkSeen_ sends at most once a day */
    if(gpUseOn_() && !S.bootStale && !S.offlineSince) gpMarkSeen_();
  }
});
setInterval(gpUseTick_, GP_USE_TICK_MS);

/* Opening the app: the copy first, then the truth. With a remembered session and
   a copy of this person's last boot on the phone, the page draws from the copy at
   once — no blank screen while the server answers — marked by a thin "Updating…"
   bar, and replaces it when the fresh boot lands, usually a second or two later. */
var _gpHeld = [];
function gpReleaseHeld_(){
  var held=_gpHeld; _gpHeld=[];
  held.forEach(function(c){ run(c[0], c[1], c[2], c[3]); });
}
function gpBootFresh_(d){
  /* the copy on screen gives way to the fresh page without a jump (Nov 2026, Uriah: the card
     "changes sizes a little bit … an awkward plop every time you open it"): whatever the fresh
     data adds to or takes from My Home's card — a chore this week, a goal, a GP Tasks line —
     the card eases to its new size instead of snapping */
  var hero=document.querySelector('#main .hero'), from=hero ? hero.getBoundingClientRect().height : 0;
  S.bootStale=false; S.offlineSince=null;
  S.me = d.staff; S.profile = d.profile;
  applyBoot(d);
  if(from) gpEaseHeight_(document.querySelector('#main .hero'), from);
  gpReleaseHeld_();
}
/* My Home's card, drawn anew at a different height: shown growing (or shrinking) from the old
   one. The answers to calls held while the copy was up arrive right after and redraw the page,
   card and all — so a redraw in the middle carries the ease on from where it had got to
   (gpEaseResume_, from render), rather than snapping to the end. */
var _gpEase=null;
function gpEaseOut_(k){ return 1-Math.pow(1-Math.min(1, Math.max(0, k)), 3); }
function gpEaseRun_(el, from, dur){
  var to=el.getBoundingClientRect().height;
  if(Math.abs(to-from)<2){ _gpEase=null; return; }
  el.style.overflow='hidden';
  _gpEase={ from:from, to:to, t0:performance.now(), dur:dur };
  var a=el.animate([{ height:from+'px' }, { height:to+'px' }], { duration:dur, easing:'cubic-bezier(.33,1,.68,1)' });   // ≈ gpEaseOut_
  a.onfinish=function(){ el.style.overflow=''; if(_gpEase && performance.now()-_gpEase.t0>=_gpEase.dur-20) _gpEase=null; };
  a.oncancel=function(){ el.style.overflow=''; };
}
function gpEaseHeight_(el, from){
  try {
    if(!el || !el.animate || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) return;
    var to=el.getBoundingClientRect().height;
    gpEaseRun_(el, from, Math.min(460, 240+Math.abs(to-from)*2));
  } catch(e){}
}
function gpEaseResume_(){
  try {
    var e=_gpEase; if(!e) return;
    var k=(performance.now()-e.t0)/e.dur; if(k>=1){ _gpEase=null; return; }
    var el=document.querySelector('#main .hero'); if(!el || !el.animate){ _gpEase=null; return; }
    gpEaseRun_(el, e.from+(e.to-e.from)*gpEaseOut_(k), Math.max(120, e.dur*(1-k)));
  } catch(x){ _gpEase=null; }
}
function gpStaleBarHtml_(){ return S.bootStale ? '<div class="staleBar" id="staleBar"><span>'+esc(t('Updating…'))+'</span></div>' : ''; }

/* ---------- boot ---------- */
/* An invite link (Admin → Arrivals & departures): teams.html?reg=1&campus=…&dept=…
   &ministry=… opens the sign-up form with those chosen. It grants nothing — the
   person still picks their own username, PIN and email, and a Campus Leadership
   sign-up still waits for an admin, exactly as without the link. Anything in it
   that is not a real campus / department / ministry is ignored. */
function gpInviteFromUrl_(){
  try {
    var q=new URLSearchParams(location.search||'');
    var c=q.get('campus')||'', d=q.get('dept')||'', m=q.get('ministry')||'';
    if(!CAMPUSES.some(function(x){ return x.id===c; })) return null;
    if(d && deptsFor(c).indexOf(d)===-1) d='';
    if(!d || ministriesFor(c, d).indexOf(m)===-1) m='';
    return { campus:c, dept:d, ministry:m };
  } catch(e){ return null; }
}
/* teams.html?reg=1&invite=<48 hex> — an admin's invite (Admin → Invite staff): taken out of the address, kept for
   this tab (Google's page-and-back comes back here), and what it is for asked of the server (inviteInfo) */
function gpInviteTake_(){
  var tok='';
  try { var q=new URLSearchParams(location.search||''); tok=q.get('invite')||''; if(tok){ q.delete('invite'); var qs=q.toString(); history.replaceState(null, '', location.pathname+(qs?'?'+qs:'')+location.hash); } } catch(e){}
  try { if(tok) sessionStorage.setItem('gp-invite', tok); else tok=sessionStorage.getItem('gp-invite')||''; } catch(e){}
  if(!/^[a-f0-9]{48}$/.test(tok)) return;
  S.regInvite={ token:tok, info:null, err:'' }; S.regMode=true;
  run('inviteInfo',[tok],function(d){
    if(!S.regInvite) return;
    if(d && d.ok) S.regInvite.info=d; else { S.regInvite.err=(d && d.err) || 'bad'; try { sessionStorage.removeItem('gp-invite'); } catch(e){} }
    if(!S.me) render();
  }, function(){});
}
function gpInviteDrop_(){ S.regInvite=null; try { sessionStorage.removeItem('gp-invite'); } catch(e){} }
function gpInviteLink_(c, d, m){
  var base=location.origin+location.pathname.replace(/[^\/]*$/, '')+'teams.html';
  return base+'?reg=1&campus='+encodeURIComponent(c)+(d?'&dept='+encodeURIComponent(d):'')+(m?'&ministry='+encodeURIComponent(m):'');
}
/* Back from pulling in a new version (gpReloadForUpdate_): the same tab as before. */
/* A link that names the screen to open — ?view=mycontract (back from signing
   on the portal), ?view=hr&hr=<id> (back from filling out a contract with
   someone: their HR profile, fresh), ?view=base. Read on every way in: typing
   the PIN (afterLogin) and a remembered session (boot), which used to skip it
   and land on My Home. */
function gpViewFromUrl_(){
  try { var qv=new URLSearchParams(location.search||''), v=qv.get('view');
    if(v==='mycontract'){ S.view='mycontract'; S.myc=null; }
    else if(v==='base' || v==='dashboard') S.view='base';
    else if(v==='tasks'){ S.view='tasks'; S.gptFrom='week'; }   // a phone notification about a task opens GP Tasks
    else if(v==='projects' || v==='issues'){ S.view='projects'; pjT_().part=v; }   // projects and issues (71-projects.js)
    else if(v==='gp4'){ S.view='gp4'; var g4o=String(qv.get('open')||'').split('|'); if(g4o[1]){ g4T_().part=g4o[0]==='rock' ? 'rocks' : 'projects'; g4T_().open={ k:g4o[0]==='rock' ? 'rock' : 'project', id:g4o.slice(1).join('|') }; } }   // a project or rock from the separate GP Tasks app (90-gptabs.js)
    else if(v==='deptmeet') S.view='deptmeet';
    else if(v==='somd'){ S.view='somd'; soT_().who=''; }   // my first 90 days (74-somd.js)
    else if(v==='mentor'){ S.view='mentor'; S.mentee=null; }
    else if(v==='pip'){ S.view='pip'; S.pipId=qv.get('pip')||null; S.pipForm=null; S.mentee=null; }   // a phone notification about an improvement plan (33-pip.js)
    else if(v==='media'){ S.view='ministry'; S.mmBrowseDept='Youth Education'; S.mmBrowseMinistry='GP Media'; S.mmTab='mediaplan'; }   // a phone notification: a post to make, a story sent in (76-media.js)
    else if(v==='localout'){ S.view='localout'; }   // a phone notification: you lead a local outreach (44-localout.js)
    else if(v==='cnfriend'){ S.view='cnfriend'; }   // a new friend from Community Night was given to me (79-cnight.js)
    else if(v==='cninv'){ S.view='cninv'; }   // Community Night invites (46-cninvite.js)
    else if(v==='rota'){ S.view='rota'; S.rotaKind=qv.get('kind')==='sd' ? 'sd' : 'cn'; }   // a phone notification: you are on a rota (40-rota.js)
    else if(v==='support' || v==='finance'){ S.view='finance'; S.mfTab=v==='support' ? 'support' : (['home','support','gave','budget','base','news'].indexOf(qv.get('tab'))>-1 ? qv.get('tab') : 'home'); S.mf=null; S.sup=null; }   // a phone notification: a husband or wife asked to share the support tracker, someone told the finance office they paid
    else if(v==='library'){ S.view='library'; S.libBook=null; S.libStep=null; S.libShelf='all'; if(/^[a-z0-9-]{1,80}$/.test(qv.get('book')||'')){ S.libBook=qv.get('book'); if(S.ln) S.ln.open=qv.get('note')||''; } if(typeof libLoad_==='function') libLoad_(); }   // a phone notification about a book, or a note on one
    else if(v==='coach'){ S.view='coach'; }   // the coach (45-coach.js)
    else if(v==='jobs'){ S.view='jobs'; S.jp.tab=['game','plan','jobs','all','fit'].indexOf(qv.get('tab'))>-1 ? qv.get('tab') : 'plan'; }   // the year's plan and the job descriptions (39-jobs.js)
    else if(v==='uofn'){ S.view='uofn'; }
    else if(v==='vision'){ S.view='vision'; }
    else if(v==='chat'){ var chr=qv.get('room')||''; S.chtOpenAt=/^(lead|project|rock|task)\|[A-Za-z0-9_-]{1,80}$/.test(chr) ? chr : ''; S.chtOpenNow=true; }   // a phone notification: someone named me in a chat (101-chat.js)
    else if(v==='collab'){ S.view='collab'; }   // Campus Collab (100-collab.js)
    else if(v==='yeargoals'){ S.view='yeargoals'; }   // YWAM GP's goals for the year (99-yeargoals.js)
    else if(v==='beta'){ S.view='beta'; }   // beta (59-beta.js)   // our vision (58-vision.js)
    else if(v==='wins'){ S.view='wins'; }   // accomplishments from finished tasks (57-taskwins.js)   // my UofN degree (55-uofn.js)
    else if(v==='tests'){ S.view='tests'; S.tests.sub='home'; S.tests.mc=null; }   // a phone notification about a couple check-up   // a phone notification about a 1-on-1 opens Mentorship
    else if(v==='approvals'){ S.view='admin'; S.adminSub='approvals'; S.adminStaff=null; }   // a phone notification about a new account
    else if(v==='worship'){ S.view='ministry'; S.mmBrowseDept='Youth Education'; S.mmBrowseMinistry='Worship'; S.mmTab='whplans'; S.mmTabTouched=true; }   // asked to serve (push): Worship Hub
    else if(v==='gpdts'){ S.view='ministry'; S.mmBrowseDept='Leadership Development'; S.mmBrowseMinistry=dtsToolMin(S.me && S.me.campus)||'GPDTS'; S.mmTab=qv.get('tab')==='dtsdb' ? 'dtsdb' : 'dtsdash'; S.mmTabTouched=true; }   // the portal's way back to GPDTS
    else if(v==='hr' && qv.get('hr')){ S.view='hr'; S.hrTab='staff'; S.hrSub='person'; S.hrPersonId=qv.get('hr'); S.hrStaff=null; }
  } catch(e){}
}
/* ---------- a refresh stays on the page you are on (30 Dec 2026, Uriah: "when you refresh … it'll push you back to the home page. Don't do that") ----------
   As the page goes away it notes where it was — the view, the tab and what was open in it, how far down — for this tab of the browser only
   (sessionStorage, so an app closed and opened again still starts on My Home). It is read back after a refresh, and after the reload that brings in a
   new version. Only plain words and numbers are kept (HERE_KEYS), never anything typed or anyone's data. */
var HERE_KEYS=['mmTab','mmBrowseDept','mmBrowseMinistry','lwTab','leadTab','leadFilter','hrTab','cafeTab','finTab','mfTab','hospTab','prTab','goalsTab','supTab','libTab','gameTab','gpmTab','adminSub','adminPersonId','adminCampusTab','hrCampusTab',
  'teamMode','teamCampus','libBook','libStep','libShelf','libPlan','pipId','thAt','rotaKind','calMonth','calSel','schedKind','schedWeek','whosFrom','mmTabTouched','hmOpen','baseFull','adminUseView'],
    HERE_IN={ clb:['tab','at','from'], gd:['v','iv','at','look','kt','show','pf','team','exp','fin'], jp:['tab','step','q','role'], pj:['part','look','team'], mt:['sec','rockQ'] }, HERE_NO={ setup:1, bdinvite:1, oneonone:1, teamsdb:1 };
function hereVal_(v){ return v===null || typeof v==='string' || typeof v==='number' || typeof v==='boolean'; }
function gpHereSave_(){
  try {
    if(!S.me || !S.auth || !S.auth.user || S.guest || S.board || S.demo || S.student || S.teamApp || S.stuPreview || S.tappPreview || S.awaiting){ sessionStorage.removeItem('gp-here'); return; }
    var o={ u:S.auth.user, v:S.view, y:Math.round(window.scrollY||0), at:Date.now(), k:{}, in:{} };
    HERE_KEYS.forEach(function(k){ if(S[k]!==undefined && hereVal_(S[k])) o.k[k]=S[k]; });
    Object.keys(HERE_IN).forEach(function(b){ if(S[b] && typeof S[b]==='object') HERE_IN[b].forEach(function(k){ var x=S[b][k]; if(x!==undefined && (hereVal_(x) || ((k==='exp' || k==='fin') && x))) (o.in[b]=o.in[b]||{})[k]=x; }); });
    if(S.gptPageScope && S.gptPageScope.min) o.scope={ dept:String(S.gptPageScope.dept||''), min:String(S.gptPageScope.min) };
    if(S.person && S.person.staff && S.person.staff.id) o.p=S.person.staff.id; if(S.view==='mentor' && S.mentee && S.mentee.id) o.m=S.mentee.id;
    sessionStorage.setItem('gp-here', JSON.stringify(o));
  } catch(e){}
}
function gpHereTake_(always){
  try {
    var raw=sessionStorage.getItem('gp-here'); if(!raw) return false; sessionStorage.removeItem('gp-here');
    var nav=performance.getEntriesByType && performance.getEntriesByType('navigation')[0], o=JSON.parse(raw);
    if(!always && !(nav && nav.type==='reload')) return false;   // only a refresh: a link into the app, or signing in, goes where it says
    if(!o || o.u!==S.auth.user || HERE_NO[o.v] || typeof o.v!=='string') return false;
    HERE_KEYS.forEach(function(k){ if(k in o.k) S[k]=o.k[k]; });
    if(o.in.gd && typeof gdT_==='function') Object.assign(gdT_(), o.in.gd); if(o.in.jp) S.jp=Object.assign(S.jp||jpFresh_(), o.in.jp); if(o.in.pj && typeof pjT_==='function') Object.assign(pjT_(), o.in.pj);
    if(o.in.mt && typeof lmT_==='function') Object.assign(lmT_(), o.in.mt); if(o.scope) S.gptPageScope=o.scope;
    S.view=o.v; S.hereY=o.y||0; S.hereP=o.p||''; S.hereM=o.m||''; S.hereV=o.v; return true;
  } catch(e){ return false; }
}
/* once the page is drawn: whoever was open, and how far down — tried until the page is long enough, and given up at a touch */
function gpHereAfter_(){
  if(S.hereV && !S.me) return; if(S.hereV){ var hv=S.hereV; S.hereV=''; if(hv==='library') libLoad_(); if(hv==='whoshere') whosHereLoad_(); }   // the two whose data is asked for by the tap that opens them
  if(S.hereP && S.me){ var id=S.hereP; S.hereP=''; run('staffProfile', [S.auth.user, S.auth.pin, id], function(d){ if(d && d.ok && S.view==='team' && !S.person){ S.person=d; render(); } }); }
  if(S.hereM && S.me){ var mid=S.hereM; S.hereM=''; menteeOpen_(mid, true); }
  if(!S.hereY) return; var y=S.hereY, v=S.view, end=Date.now()+5000; S.hereY=0;
  var stop=function(){ end=0; }; ['touchstart','wheel','keydown','mousedown'].forEach(function(e){ window.addEventListener(e, stop, { once:true, passive:true }); });
  (function go(){ if(Date.now()>end || S.view!==v) return; if(document.documentElement.scrollHeight-window.innerHeight>=y-2){ if(Math.abs(window.scrollY-y)>2) window.scrollTo(0,y); if(!S.bootStale) end=Math.min(end, Date.now()+700); } setTimeout(go, 120); })();
}
window.addEventListener('pagehide', gpHereSave_);
function gpResumeView_(){
  /* back from looking at a student's app (Admin → Students): their profile again */
  try { if(sessionStorage.getItem('gp-uv-back')){ sessionStorage.removeItem('gp-uv-back'); sessionStorage.removeItem('gp-stu-back'); S.view='admin'; S.adminSub='uview'; return; } } catch(e){}   // back from Admin → User view
  try { var smm=sessionStorage.getItem('gp-stu-back-mm'); if(smm){ sessionStorage.removeItem('gp-stu-back-mm'); var sp=smm.split('|'); S.view='ministry'; if(sp.length===2){ S.mmBrowseDept=sp[0]; S.mmBrowseMinistry=sp[1]; } S.mmTab='stus'; S.stuMin=null; return; } } catch(e){}   // back from a student's app, to My Ministry → Our students (62-students.js)
  try { var sb=sessionStorage.getItem('gp-stu-back');
    if(sb && sb.indexOf('school:')===0){ sessionStorage.removeItem('gp-stu-back'); S.view='admin'; S.adminSub='add'; S.addCat='stu'; S.stuAdd={ campus:sb.slice(7) }; return; }   // back from a school's live view
    if(sb){ sessionStorage.removeItem('gp-stu-back'); S.view='admin'; S.adminSub=sb==='sample' ? 'add' : 'stuone'; S.addCat='stu'; S.stuAdd={ all:true }; S.adminStuId=sb==='sample' ? null : sb; S.adminStuView=null; S.adminStu=null; return; } } catch(e){}   // Admin → Add people → Students (Dec 2026)
  try { var rv=sessionStorage.getItem('gp-resume');
    if(rv==='@here' || !rv){ sessionStorage.removeItem('gp-resume'); gpHereTake_(!!rv); return; } sessionStorage.removeItem('gp-here');
    if(rv){ sessionStorage.removeItem('gp-resume'); if(['week','base','team','health','library','ministry','mentor','goals','leave','admin'].indexOf(rv)>-1) S.view=rv; } } catch(e){}
}
function boot(){
  /* The dashboard's front door links straight here: ?reg=1 opens the create
     form rather than making someone find the "New here?" link first. */
  try { if(String(location.search||'').indexOf('reg=1')>-1) S.regMode = true; } catch(e){}
  S.regPrefill = gpInviteFromUrl_();
  gpInviteTake_();   // an admin's invite link (?invite=…): pre-approved
  var bdInv = !gpTasksApp_() && bdInviteTake_();   // an invite to the Advisory Board (?board=…, teams/30-boardroom.js)
  if(!gpTasksApp_() && teamViewTake_()) return;   // staff looking at a real team's app from the portal (?teamview=1, 43-teamapp.js)
  var tjoin = !gpTasksApp_() && teamJoinTake_();   // a team's link (?team=…, 43-teamapp.js)
  var saved = null;
  try { saved = JSON.parse(lsGet('gp-staff')||'null'); } catch(e){}
  var wantGuest = false, wantDash = false;
  try { wantGuest = String(location.search||'').indexOf('guest=1')>-1; } catch(e){}
  /* teams.html?view=base — where index.html and the old dashboard's links send now */
  try { wantDash = /^(base|dashboard)$/.test(new URLSearchParams(location.search||'').get('view')||''); } catch(e){}
  /* teams.html?student=1 — from the portal's "Go to GP app" */
  var wantStudent=false, stu=null;
  try { wantStudent = new URLSearchParams(location.search||'').get('student')==='1'; } catch(e){}
  try { stu = JSON.parse(lsGet('gp-student')||'null'); } catch(e){}
  if(gpTasksApp_()){ wantStudent=false; stu=null; wantGuest=false; wantDash=false; }   // the tasks app is for staff: a student, a guest or a board member signs in to the main app
  if(stu && stu.user && stu.pin && (wantStudent || !(saved && saved.user && saved.pin))){ gpStudentBoot_(stu); return; }
  if(tjoin){ render(); return; }   // a team's link: who are you?
  var tm=null, wantTeam=false;   // a team member's own sign-in (43-teamapp.js): gp-team, apart from a staff one
  try { tm=JSON.parse(lsGet(TEAM_KEY)||'null'); wantTeam=new URLSearchParams(location.search||'').get('teamapp')==='1'; } catch(e){}
  if(!gpTasksApp_() && tm && tm.user && tm.pin && (wantTeam || !(saved && saved.user && saved.pin))){ teamAppBoot_(tm); return; }
  if(wantStudent){ location.href='portal.html'; return; }
  if(bdInv && !(saved && saved.user && saved.pin)){ render(); return; }   // not signed in as staff: the invite's own page, whatever else this phone remembers
  if(!(saved && saved.user && saved.pin) && !gpTasksApp_() && lsGet(BOARD_KEY) && boardResume_()) return;
  /* the old dashboard was public, so its links look around as a guest, on Base */
  if(!(saved && saved.user && saved.pin) && !gpTasksApp_() && (wantGuest || wantDash || lsGet(GUEST_KEY))){ gpEnterGuest_(); if(wantDash){ S.view='base'; render(); } return; }
  if(saved && saved.user && saved.pin){
    /* A remembered session goes straight to getMyBoot: it verifies the PIN and
       returns the staff record, so the separate staffLogin round-trip that used
       to come first is not needed. Logging in by hand still uses staffLogin,
       because there the answer to "is this PIN right" is the whole point. */
    S.auth = saved;
    gpResumeView_();
    gpViewFromUrl_();
    var kept = gpBootCacheLoad_(saved.user);
    if(kept){ S.bootStale = true; S.me = kept.d.staff; S.profile = kept.d.profile; applyBoot(kept.d, true); }
    run(gpBootFn_(), gpBootArgs_(saved.user, saved.pin), function(d){
      if(d && d.ok){ gpBootFresh_(d); return; }
      /* Only forget the session when the server actually says the credentials are
         wrong. Anything else — a 500, a bad gateway, a truncated response — is the
         request failing, and making somebody retype their PIN because the server
         hiccuped is the wrong answer. run() already reports a dropped connection;
         this covers a server that answered but not with a page. */
      if(d && d.err === 'auth'){
        lsDel('gp-staff'); lsDel('gp-boot-cache'); lsDel('gp-tasks-boot-cache'); lsDel('gp-whub-cache'); lsDel('gp-keep'); lsDel('gp-view-campus');
        S.bootStale = false; _gpHeld = [];   // nothing held goes out under a PIN the server refused
        S.me = null; S.auth = { user:'', pin:'' };
        showMsg(t('Your PIN didn’t work — please log in again.'));
      } else if(gpBootFromCache_()){
        return;
      } else {
        S.bootStale = false; gpReleaseHeld_();
        showMsg(t('Couldn’t load your page — pull down to try again.'));
      }
      render();
    }, function(){
      /* No connection at all: the copy from last time, if this phone has one. */
      if(gpBootFromCache_()) return;
      S.bootStale = false; gpReleaseHeld_();
      showMsg(t('No connection — your page will load once you’re back online.'));
      render();
    });
  } else { render(); }
}
/* Small public snapshot so the dashboard's top-right chip can show your face
   and name without needing your PIN. Nothing private goes in here. */
function saveStaffCard(){
  lsSet('gp-staff-card', JSON.stringify({
    name: S.me.name, photo: S.me.photo || '', ministry: S.me.ministry || '',
    // Campus so the dashboard can open on your own base instead of Poipet.
    campus: S.me.campus || ''
  }));
}

function afterLogin(){
  lsSet('gp-staff', JSON.stringify(S.auth));
  saveStaffCard();
  S.view = gpTasksApp_() ? gpTaView_() : 'week';
  gpResumeView_();
  gpViewFromUrl_();
  /* ONE request for everything this page needs. It used to be nine on top of the
     login — each verifying the same PIN, each re-rendering when it landed, so the
     page rebuilt itself nine times while it loaded. Sections that fail come back
     null and simply stay empty; the rest of the page still works. */
  /* Just signed in: the coin stays up until the boot lands (at most a few seconds),
     so My Home's card is drawn whole — with this week's chore, if there is one —
     rather than drawn early and growing a line when the boot arrives (Oct 2026, Uriah:
     "the card on My Home still loads small and then gets bigger"). */
  var waited = false, drawn = function(){ if(waited) return; waited = true; clearTimeout(S._bootWait); };
  S._bootWait = setTimeout(function(){ drawn(); render(); }, 3000);
  run(gpBootFn_(), gpBootArgs_(S.auth.user, S.auth.pin), function(d){
    drawn();
    if(!d || !d.ok){ showMsg(t('Couldn’t load your page — pull down to try again.')); render(); return; }
    if(d.staff) S.me = d.staff;
    if(d.profile) S.profile = Object.assign(S.profile||{}, d.profile);
    applyBoot(d);
  }, function(){ drawn(); showMsg(t('Connection problem — try again.')); render(); });
  var m = document.getElementById('main');
  if(m && typeof GP_LOGO === 'string') m.innerHTML = '<div class="loadingBox"><div class="loadCoin"><img class="loadLogo" src="'+GP_LOGO+'" alt=""></div><div class="loadText">Impact Loading<span class="ldots"></span></div></div>';
  else render();
}

/* Everything a boot payload carries, in one place, because two entry points use
   it: a remembered session and a fresh login. */
function applyBoot(d, fromCache){
  S.qaCat=null;
  /* a new account waiting for an admin: the setup questions, then the waiting page — nothing else (22-setup.js) */
  S.awaiting=!!(d && d.awaiting);
  S.joinCodeOn=!!(d && d.joinCode);   // an admin has set an access code: the waiting page offers it
  S.firstAdmin=!!(d && d.firstAdmin);   // a new site with no admin yet: its admin code makes this person the first admin
  /* a Worship-only account (Nov 2026): Worship Hub, full screen, and nothing else of the app (teams/35-worshiphub.js) */
  S.worshipOnly=!!(d && (d.worshipOnly || (d.staff && d.staff.worshipOnly)));
  if(S.worshipOnly){
    if(d.staff) S.me=d.staff;
    if(d.googleId!==undefined){ _ggl.cfg={ google:d.googleId||'', redirect:!!d.googleRedirect }; _ggl.asked=true; }
    S.roster=[]; S.offlineSince=fromCache ? S.offlineSince : null; S.bootStale=false;
    S.view='ministry'; S.mmBrowseDept='Youth Education'; S.mmBrowseMinistry='Worship'; S.mmTab='whplans'; S.mmTabTouched=true;
    render(); return;
  }
  if(S.awaiting){
    if(d.googleId!==undefined){ _ggl.cfg={ google:d.googleId||'', redirect:!!d.googleRedirect }; _ggl.asked=true; }
    S.roster=d.roster || []; S.offlineSince=null; S.bootStale=false;
    render(); return;
  }   // the quick apps' catalogue follows the menu, which can change with a fresh boot
  if(d) S.whubImported=d.whubImported||null;   // Worship Hub's one-time song import, used up (35-worshiphub.js)
  if(d && d.yearSalv!==undefined) S.yearSalv=d.yearSalv||null;   // Salvations of the year just ending (homeBaseHtml_)
  if(d && d.ooScore!==undefined) S.ooScore=d.ooScore||null;   // a mentor's 1-on-1 scores for last month (56-home.js)
  if(d && d.voice!==undefined){ S.voiceOn=!!d.voice; S.voiceHear=!!d.voiceHear; S.callOn=!!d.call; }   // talk it through → tasks (21-voice.js)
  if(d && d.googleId!==undefined){ _ggl.cfg={ google:d.googleId||'', redirect:!!d.googleRedirect }; _ggl.asked=true; }   // the site's Google client, for Continue with Google
  if(!fromCache){ S.offlineSince = null; if(!S.student && !S.demo) gpBootCacheSave_(d); gpMarkSeen_(); setTimeout(function(){ if(typeof gpThumbBackfill_==='function') gpThumbBackfill_(); }, 1500); }
  S.roster = d.roster || [];
  S.logs = d.logs || [];
  adoptHabits(d.habits);
  S.mentees = d.mentees || [];
  S.mentorRequests = d.mentorRequests || [];
  S.stuMentor = d.stuMentor || null;
  S.gpTaskInfo = d.gpTaskInfo || null; S.appRep = d.appRep || null; S.bellAt = Date.now();
  S.leadScore = d.leadScore || null;
  S.deptMeet = d.deptMeet || null;   // my own department's meeting (87-deptlook.js)
  S.myScore = d.myScore || null;   // a leader's own role scorecard (beta part myscore, 60-homew.js)
  S.dirScore = d.dirScore || null;
  S.stuWheel = d.wheel || null;   // a student's two wheels of life (64-stuapp.js)
  S.stuOut = d.stuOut || null;   // a student's own outreach numbers (64-stuapp.js)
  S.outreachAll = d.outreachAll || null; S.canDtsCoach = !!d.dtsCoach;   // every outreach team of a student's school; ☰ → Outreach teams for the DTS team and a team's leaders
  S.outreachTeams = d.outreachTeams || null;   // a student's DTS outreach team and its strengths (63-dtscoach.js)   // the Campus Directors' scorecard: only what the app counts (60-homew.js)   // Campus Leadership: the meeting's scorecard, for My Home's Scorecard widget (60-homew.js)
  S.votd = d.votd || null;
  S.bible = d.bible || null;   // their own reading plans and ticks (37-bible.js)   // the verse of the day: its reference, its words once kept, how many wrote today (37-bible.js)
  S.outreach = d.outreach || null;   // the team visits booked with my ministries, for the Calendar (36-outreach.js)
  if(d.gpTasks && d.gpTasks.ok && S.me && typeof gptTake_==='function'){ S.gptLoading=false; S.gptErr=''; gptTake_(d.gpTasks); }   // the tasks app: its boot brings the tasks
  if(d.cal && d.cal.ok && typeof calGridStart_==='function' && d.cal.from===calGridStart_(calMonthNow_())){ S.cal=d.cal; S.calLoading=false; }   // … and the calendar's month, when it opened on it      // GP Tasks: open, due, and what the bell says        // Leadership Development: students who chose them as mentor
  S.goals = d.goals || [];
  S.checkins = d.checkins || [];
  if(d.trips) S.trips = d.trips;
  S.tripRequests = d.tripRequests || [];
  if(d.ministry) S.ministry = d.ministry;
  if(d.org && d.org.ok) S.org = d.org;   // titles, YWAM GP roles, the advisory board
  if(Array.isArray(d.rocks)) S.rocks = d.rocks;   // the quarter's priorities, every team's (teams/28-rocks.js)
  if(d.kmFixes) gpKmFixes_(d.kmFixes);    // a Khmer reviewer's corrections (Khmer review)
  S.push = d.push || null;                 // reminders: the app's public key and your times (null = not set up)
  S.personal = d.personal || null;
  S.hrDue = (d.hrDue===undefined) ? null : d.hrDue;
  S.backup = d.backup || null;   // admins only: the nightly backup's last run
  S.numbers = gpNoTyping_() ? null : (d.numbers || null);   // no numbers-due reminders while nobody types numbers (gpNoTyping_)
  S.structReady = d.structReady || null;   // Campus Leadership: this quarter's structure is arranged and not live yet (23-structure.js)
  S.qstory = d.qstory || null;   // the quarterly report: ministries I lead with no story written yet (29-report.js)
  if(d.socialAuto && typeof d.socialAuto==='object') SOCIAL_AUTO=d.socialAuto;   // GP Media's followers that count themselves (31-today.js "Our socials")
  S.mediaMine = d.media || null;   // GP Media: what I'm to make or film, gear to bring back, stories waiting (76-media.js): the bell and the Calendar
  S.teamShare = d.teamShare || null;   // teams both campuses share: what waits for an answer, what came back (in beta, on the portal): one line on Outreach Teams' Dashboard
  S.teamsHere = d.teamsHere;   // teams here or coming at my campus: Teams on campus is one of the first apps on My Home
  S.localOut = d.localOut || null;   // local outreach: the next 45 days and the days I'm going (44-localout.js): the bell and the Calendar
  S.cnInvMine = Array.isArray(d.cnInv) ? d.cnInv : [];   // my Community Night invites (46-cninvite.js): the bell asks who came
  S.cafeEv = d.cafeEvents || null;   // the Cafe's events in the next 30 days, and whether I'm joining (50-cafeev.js)
  S.rotaMine = Array.isArray(d.rota) ? d.rota : [];   // the rota dates I'm on in the next eight days (40-rota.js): the bell
  S.fast = d.fast || null;   // the campus's fast, running or coming (25-intercession.js): the bell and ☰
  S.hospNews = d.hospNews || null;   // SR Hospitality: a team's new dates, someone who left (06-numbers-contract.js hospChangesHtml_)
  S.pulse = {}; S.staffDebt = null;
  S.hrFollowUps = (d.hrFollowUps===undefined) ? null : d.hrFollowUps;
  S.reqDocs = d.reqDocs || [];
  S.required = d.required || null;      // what this profile still needs (the papers and the contract)
  S.staffDebt = d.staffDebt || null;   // what I owe the base (34-myfinance.js, on my profile)
  S.supSum = d.supportSummary || null;   // support raising: your own totals (the full list loads on its page)
  S.lifeQ = d.lifeQ || null;
  S.chat = d.chat || null; if(S.chtOpenNow && !S.bootStale){ S.chtOpenNow=false; setTimeout(function(){ if(typeof chtOpen_==='function') chtOpen_(S.chtOpenAt||''); }, 0); }   // team chat (101-chat.js)
  S.vision = d.vision || null; S.projGlance = d.proj || null; if(S.pj && !S.bootStale) S.pj.d=null;   // projects (71-projects.js): asked for again when the page is next open
  S.beta = d.beta || null;   // beta: what this person may try before everyone (59-beta.js)   // our vision: one plan for all of YWAM GP (58-vision.js)   // my life game's quarters, for My Home's "Make it a rock" (56-home.js)
  S.jpGlance = d.jobPlan || null;   // my plan for the year: started, handed in (39-jobs.js)
  S.learnG = d.learn || null;   // the first rock, for everyone (75-learn.js)
  S.somd = d.somd || null; S.so.hr=null; S.so.help=null; S.so.plan=undefined;   // SOMD (74-somd.js)
  if(!S.bootStale) setTimeout(function(){ if(typeof learnMake_==='function') learnMake_(); }, 1200);   // their first rock, made once (75-learn.js)
  S.pipGlance = d.pips || null; S.pips = null; S.pipErr = '';   // an improvement plan: my own, and how many I lead; the full list loads when needed (33-pip.js)
  S.p3Glance = d.p360 || null;           // 360 reviews: waiting for my feedback, my plan's quarterly review due
  libAdoptServer_(d.libRead, fromCache);
  if(d.game) S.game=d.game;   // the week's board (20-game.js)
  S.secretSanta=d.secretSanta||null;
  S.staffHunt=d.staffHunt||null;   // picked to play the staff scavenger hunt (43-teamapp.js)   // Secret Santa: have I drawn, and whom (20-game.js)
  if(d.lib) S.lib=d.lib;   // the Library together: the month's book, plans, what the campus reads (18-library-plus.js)
  if(d.teamTrips && d.teamTrips.ok) S.teamTrips[d.teamTrips.campus] = { trips: d.teamTrips.trips || [], canEdit: !!d.teamTrips.canEdit, outreach: d.teamTrips.outreach || {} };
  S.smartGoals = d.smartGoals || [];
  S.tasks = d.tasks || [];
  S.oneOnOnes = d.oneOnOnes || [];
  S.broadcasts = d.broadcasts || [];
  /* this week's chores and cooking come with the boot, so My Home's card has its line from
     the first frame (a kept copy from last week is no use — then it asks, as before) */
  S.worship=null;   // the Worship rota (teams/26-worship.js) is replaced by Worship Hub (Dec 2026): no rota line on My Home, no rota reminders in the bell
  S.whubSoon=d.whub||null;   // GP Music: my roles on the worship team within a week (the bell, 26-worship.js)
  if(d.schedules && d.schedules.ok && typeof dutyWeekOf==='function' && d.schedules.week===dutyWeekOf()){ S.sched = d.schedules; S.schedError = ''; }
  if(d.base && d.base.entries) S.base = d.base;
  /* A boot payload is always the server's view, which for a week still
     queued offline is the OLD view — reapply the same overlay queueing
     used, or the screen would flash back to before the edit for a moment
     on every fresh boot until the flush below catches up. */
  gpQueueList_().forEach(function(item){
    if(item.fn==='saveGoals'){
      var gwk=item.args[2], gwritten=item.args[3];
      S.goals = (S.goals||[]).filter(function(g){ return Number(g.week)!==Number(gwk); })
        .concat([{week:gwk, pct:gpGoalsWeekPct_(gwritten), updated:'', items:gwritten}]);
    } else if(item.fn==='saveMyMinistry'){
      gpMinistryOverlay_(S.ministry, item.args[2], item.args[3]);
    } else if(item.fn==='saveMyWeek'){
      var wwk=item.args[2], wpayload=item.args[3];
      S.checkins = (S.checkins||[]).filter(function(c){ return Number(c.week)!==Number(wwk); })
        .concat([Object.assign({week:wwk, source:'weekly', days:7}, wpayload)]);
    }
  });
  render();
  gpQueueFlush();
}

/* ---------- 🎓 Students (staff, Oct 2026) ----------
   The students staying with SR Hospitality tonight: make each a profile, then
   send its invite link — opening it in the portal and signing in with Google
   makes their account and opens their limited GP app. Admins, HR, Hospitality
   and portal staff. */
/* who is staying with SR Hospitality as a student now: make profile, copy invite —
   here and on Admin → 🎓 Students (withOthers: also the profiles not staying now) */
function stuStayingHtml_(L, withOthers){
  var h='';
  if(!L) return '<div class="card"><p class="sub" style="margin:0">'+esc(t('Loading…'))+'</p></div>';
  if(!L.ok) return '<div class="card"><p class="sub" style="margin:0">'+esc(t('Could not load — try again.'))+'</p></div>';
  h+='<label class="f" for="stuSchool">'+esc(t('School for new profiles'))+'</label><select id="stuSchool"><option value="dts">DTS</option><option value="dbs">DBS</option><option value="bcs">BCS</option><option value="sms">SMS</option></select>';
  var row=function(name, p, sub){
    var r='<div class="stuRow"><div class="stuRowTxt"><b>'+esc(name)+'</b>'+(sub?'<span class="pmeta">'+esc(sub)+'</span>':'')+'</div>';
    if(!p) return r+'<button class="btn small" data-stumake="'+esc(name)+'">'+esc(t('Make profile'))+'</button></div>';
    if(p.linked) return r+'<span class="chip blue">✓ '+esc(t('Signed up'))+(p.email?' · '+esc(p.email):'')+'</span></div>';
    return r+'<span class="stuActs"><button class="btn small ghost" data-stucopy="'+esc(p.invite)+'" data-stuname="'+esc(name)+'">'+esc(t('Copy invite'))+'</button>'+
      (navigator.share ? '<button class="btn small" data-stucopy="'+esc(p.invite)+'" data-stuname="'+esc(name)+'" data-stushare="1">'+esc(t('Share'))+'</button>' : '')+'</span></div>';
  };
  h+='<h3>'+esc(t('Staying with us now'))+' <small>· '+L.staying.length+'</small></h3><div class="card">'+
    (L.staying.length ? L.staying.map(function(x){ return row(x.name, x.profile, x.permanent ? t('Staying long-term') : (x.to ? gpT('Until {date}',{date:x.to}) : '')); }).join('') : '<p class="sub" style="margin:0">'+esc(t('No students are booked with SR Hospitality tonight.'))+'</p>')+'</div>';
  if(withOthers && L.others.length) h+='<h3>'+esc(t('Other student profiles'))+' <small>· '+L.others.length+'</small></h3><div class="card">'+L.others.map(function(p){ return row(p.name, p, (p.school||'').toUpperCase()); }).join('')+'</div>';
  return h;
}
/* what an admin has switched off for students (Admin → User view → What they can see) */
function sOn_(f){ return !S.student || ((S.stuOff||[]).indexOf(f)===-1); }
function gpStudentBoot_(stu){
  S.student=true; S.auth=stu; S.view='week';
  try { document.body.classList.add('studentMode'); } catch(e){}
  run('getMyBoot', [stu.user, stu.pin], function(d){
    if(d && d.ok && d.student){ S.me=d.staff; S.profile=d.profile||{}; S.stuOff=(d.access && d.access.off)||[]; S.classmates=d.classmates||null; applyBoot(d); return; }
    if(d && (d.err==='auth' || d.err==='not_student' || d.err==='not_yet')){ lsDel('gp-student'); location.href='portal.html'; return; }   // not_yet: not accepted yet — the portal says so
    showMsg(t('Couldn’t load your page — pull down to try again.')); render();
  }, function(){ showMsg(t('No connection — your page will load once you’re back online.')); render(); });
}
/* a student signing in on the GP app itself (Dec 2026): Google, a username and PIN, or a sign-in link answers err 'student' — the student app, here */
function gpStudentEnter_(cred){
  if(!cred || !cred.user || !cred.pin) return false;
  S.regMode=false; S.gglNew=null; S.pinLogin=false; try { sessionStorage.removeItem('gp-team-join'); } catch(e){} S.tjoin=null;
  lsSet('gp-student', JSON.stringify({ user:cred.user, pin:cred.pin })); gpStudentBoot_({ user:cred.user, pin:cred.pin }); return true;
}
function gpStudentLeave_(toPortal){ if(!toPortal) lsDel('gp-student'); location.href='portal.html'; }
function logout(){ if(S.cht && S.cht.open && typeof chtClose_==='function'){ clearTimeout(S.cht.timer); S.cht.open=false; document.body.classList.remove('chtOn'); document.getElementById('chtRoot').innerHTML=''; } S.cht=null; S.chat=null;
  if(S.student){ gpStudentLeave_(false); return; }
  S.worshipOnly=false; var wf=document.getElementById('wsHub'); if(wf) wf.remove();
  if(S.demo){ lsDel(GUEST_KEY); S.demo=false; }   // leaving the preview
  lsDel('gp-staff'); lsDel('gp-boot-cache'); lsDel('gp-tasks-boot-cache'); lsDel('gp-whub-cache'); lsDel('gp-keep'); lsDel('gp-view-campus'); S.offlineSince=null;
  lsDel('gp-lib-read'); lsDel('gp-lib-pending'); lsDel('gp-lib-synced'); lsDel('gp-lib-progress');
  lsDel('gp-staff-card');
  S.me=null; S.linkSignIn=false; S.auth={user:'',pin:''}; S.logs=[]; S.mentees=[];
  S.goals=[]; S.checkins=[]; S.ministry=null; S.goalsWeek=null; S.goalEditIdx=null; S.kpiWeek=null; S.leaveDraft=null; S.weekDraft={}; S.kpiDraft={}; S.kpiWeekDraft={};
  S.personal=null; S.personalDraft={}; S.mmTab='ministry'; S.mmPickOpen=false; S.mmPickQ=''; S.kpiInputOpen=false; S.mmDashAll=false; S.metricRename=null;
  S.mmPeriod='quarter'; S.teamTrips={}; S.teamLoading={}; S.teamError={}; S.teamForm=null;
  S.hosp=null; S.hospLoading=false; S.hospError=''; S.hospForm=null; S.hospBedPick=null; S.hospRoom=null; S.hospBld=null; S.hospMove=null;
  S.lead=null; S.leadErr=''; S.leadForm=null; S.leadLoading=false; S.leadEdit=null;
  S.meet=null; S.meetErr=''; S.meetLoading=false; S.meetBusy=false; S.meetPend=null; S.mt=null;   // the leadership meeting (27-meeting.js)
  S.worship=null; S.whubSoon=null; S.ws=null; S.sched=null; S.schedError=''; S.schedData=null; S.schedEdit=false; S.schedPick=null; S.schedDirty=false;
  S.hrStaff=null; S.hrLoading=false; S.hrError=''; S.hrSub='home'; S.hrPersonId=null; S.hrSearch=''; S.hrContractForm=null; S.hrArchiveDraft=null; S.hrDue=null; S.hrFollowUps=null; S.hrTab='staff';
  S.cands=null; S.candsLoading=false; S.candsError=''; S.candForm=null; S.candPersonId=null; S.candNoteDraft='';
  S.teamMode='dir'; S.structYear=null; S.structQ=null; S.structCache={}; S.structLoading={}; S.structError={};
  S.smartGoals=[]; S.smartYear=null; S.smartCategory='Faith'; S.smartDraft=null;
  S.habitShowRest=false; S.habitNew=null;
  S.tasks=[]; S.goalsTab='goals'; S.taskFilter='all'; S.taskEdit=null; S.taskEditDraft=null; S.taskNew=null; S.tasksDoneOpen=false; S.smartHelpOpen=false; S.stepAdd=null; S.stepDraft=null;
  S.dbCustomize=false; S.oneOnOnes=[]; S.broadcasts=[];
  S.ooDrafts=null; S.ooNotes=null; S.ooGoals=null; S.ooGoalsFor=null; S.ooId=null; S.ooWith=null;
  S.oversee={}; S.ovWeek={}; S.ovWeekDraft={}; S.ovAcc={}; S.ovLoading={}; S.ovError={}; S.ovInputOpen={};
  S.adminStaff=null; S.adminLoading=false; S.adminAcc={}; S.adminEditId=null; S.adminEditDraft=null; S.adminPinDraft={}; S.adminCode=''; S.adminCampusTab=null; S.adminSub=null;
  if(typeof cnhState_==='function'){ S.cnh=cnhState_(); S.cni.data=null; }   // guests' names never stay for the next person on this phone
  if(typeof lgMicDrop_==='function') lgMicDrop_(); if(typeof lgFresh_==='function') S.lg=lgFresh_(); if(typeof uoFresh_==='function') S.uo=uoFresh_(); if(typeof jpFresh_==='function') S.jp=jpFresh_();   // the life game, the UofN degree and the year's plan are one person's
  render();
}

/* ---------- render root ---------- */
/* One buzz and one pop the first time a streak crosses 7 or 30, per browser
   session. Streaks are the one number here that is purely for the person holding
   the phone, so it is worth marking — but a celebration that fires on every render
   stops being one. Used to target a standalone streak chip under the hero; that
   chip was dropped as a duplicate of the hero's own number, so this now marks
   the hero's number directly (only present, and only worth marking, on My
   Database's own hero — not Base's, which uses .heroNum for a different figure). */
function celebrateStreak(){
  var el = document.querySelector('.hero.myHero .heroNum');
  if(!el) return;
  var st = graceStreak(function(){ return true; });
  if(st < 7) return;
  var band = st >= 30 ? '30' : '7';
  try {
    if(sessionStorage.getItem('gp-streak-cheer') === band) return;
    sessionStorage.setItem('gp-streak-cheer', band);
  } catch(e){ return; }   // no storage: skip rather than repeat it forever
  el.classList.add('cheer');
  gpTap(18);
}

var lastRenderedView=null;
/* A redraw keeps where every sheet and panel was scrolled to (Dec 2026, Andrew: "when I click on the person or the date it
   jumps up to the top of the card"): a sheet (the Kanban card, a task, a booking…) scrolls inside itself, and rebuilding it
   put it back at its top. Anything with an id that was scrolled is put back after the redraw, on the same screen only. */
function gpScrollKeep_(){
  var out={ view:S.view, at:{} }, m=document.getElementById('main'); if(!m) return out;
  var els=m.querySelectorAll('[id]'); for(var i=0;i<els.length;i++){ var e=els[i]; if(e.scrollTop>0 || e.scrollLeft>0) out.at[e.id]=[e.scrollTop, e.scrollLeft]; }
  return out;
}
function gpScrollPut_(k){
  if(!k || k.view!==S.view) return;
  Object.keys(k.at).forEach(function(id){ var e=document.getElementById(id); if(e){ e.scrollTop=k.at[id][0]; e.scrollLeft=k.at[id][1]; } });
}
function render(){
  var _gpKeep=gpScrollKeep_();
  if(window.gpDead) return;   // an error message is on screen; leave it there
  /* Whatever this render decides to show — the profile, the login form, an empty
     week — it is a real screen, so the splash has done its job. Lifting it here
     rather than on a timer is what makes the launch read as splash-then-profile
     instead of splash-then-pause-then-profile. */
  if(window.gpSplashDone && document.getElementById('splash')){
    window.gpSplashDone();
    /* the page rises into place as the splash fades off it — once, on the first screen */
    var mn=document.getElementById('main');
    if(mn){ mn.classList.add('gpEnter'); var off=function(){ mn.classList.remove('gpEnter'); }; mn.addEventListener('animationend', off, { once:true }); setTimeout(off, 700); }
  }
  // Whatever just changed S.base — a fresh boot, a pull-to-refresh, an OKR
  // save that came back with the whole getData payload — this is the one
  // place every one of those paths ends up before anything renders, so it's
  // the one place getDepartments() needs to be kept in sync from.
  if(S.base) setMetricOverrides(S.base.metricOverrides);
  var hb=document.getElementById('hbtns');
  var nav=document.getElementById('bottomNav');
  if(!S.me){
    hb.innerHTML = '<button class="hbtn" id="langBtn">'+(LANG==='km'?'EN':'ខ្មែរ')+'</button>';   // (the old dashboard's button is gone: Look around shows Base)
    nav.classList.add('hidden');
    document.getElementById('main').innerHTML = S.demoLoading ? '<div class="loadingBox"><div class="loadCoin">'+(typeof GP_LOGO==='string' ? '<img class="loadLogo" src="'+GP_LOGO+'" alt="">' : '')+'</div><div class="loadText">'+esc(t('Opening the preview'))+'<span class="ldots"></span></div></div>'
      : S.tjoin ? teamJoinHtml_() : S.bdInv ? bdInviteHtml_() : S.regMode ? registerHtml() : loginHtml();
    bind();
    return;
  }
  if(typeof xmasCard_==='function') try { xmasCard_(); } catch(e){}   // Christmas Day: the whole screen, once (20-game.js)
  brSync_();   // in or out of the Advisory Board's room: its meeting and Kanban swap places with the campus's (teams/30-boardroom.js)
  if(gpTasksApp_()){ gpTaRender_(hb, nav); return; }
  if(S.teamApp){ teamAppRender_(hb, nav); return; }   // a short-term team's own view (43-teamapp.js)
  var notifN = (S.guest || S.student) ? 0 : visibleNotifItems_().length;
  if(lastRenderedView==='week' && S.view!=='week') S.pgHomeY=window.scrollY;
  if(S.student && (STUDENT_VIEWS.indexOf(S.view)===-1 || (S.view==='sched' && !sOn_('sched')) || (S.view==='library' && !sOn_('library')) || (S.view==='stushare' && !sOn_('share')) || (S.view==='khmer' && !sOn_('khmer')) || (S.view==='stuwheel' && !sOn_('wheel')))) S.view='week';
  if(S.board){ if(BOARD_VIEWS.indexOf(S.view)===-1) S.view='bdover'; }
  else if(S.guest && GUEST_VIEWS.indexOf(S.view)===-1) S.view='week';
  hb.innerHTML = ((S.guest || S.student || S.board || S.stuPreview) ? '' : gpFindBtnHtml_())+'<button class="hbtn" id="langBtn">'+(LANG==='km'?'EN':'ខ្មែរ')+'</button>'+ ((S.guest || S.student) ? '' :
    '<button class="hbtn icon" id="bellBtn" style="position:relative" aria-label="'+esc(gpT('Notifications ({n})',{n:notifN}))+'">'+BELL_SVG+
    (notifN?'<span class="notifDot"></span>':'')+'</button>')+
    '<button class="hbtn icon" id="menuBtn" aria-label="'+esc(t('Menu'))+'">'+HAMBURGER_SVG+'</button>';
  /* Base leads: signing in should show how the base is doing, not a to-do list.
     Your own week is one tap away, Profile is folded into Me, and Mentor is
     reached from Team. */
  var reqN=S.mentorRequests?S.mentorRequests.length:0;
  /* Outline icons from the redesign mockup, in place of the emoji this bar
     used before — same four glyphs (house / stacked database / two people /
     heart), traced as stroke paths so they inherit the tab's own color
     instead of carrying an emoji font's fixed hue. The house belongs to
     'week' (My Home) and the stacked database to 'base' — swapped from the
     original mockup pairing so each tab's icon actually matches its name. */
  var NAV_SVG_OPEN = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">';
  var NAV_ICONS = {
    stushare: NAV_SVG_OPEN+'<path d="M3 11v2a1 1 0 0 0 1 1h2l5 4V6L6 10H4a1 1 0 0 0-1 1z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18.5 5.5a9 9 0 0 1 0 13"/></svg>',
    khmer: NAV_SVG_OPEN+'<path d="M4 5h9M8.5 3v2M6 5c.5 3 2.5 5.5 5.5 7M11 5c-.8 3.6-3.4 6.4-7 8"/><path d="M12.5 21l4-9 4 9M14 18h5"/></svg>',
    stuteam: NAV_SVG_OPEN+'<circle cx="9" cy="8" r="3.2"/><circle cx="17" cy="9" r="2.6"/><path d="M3.5 20c.6-3.4 3-5.4 5.5-5.4s4.9 2 5.5 5.4"/><path d="M15 14.8c2.6-.3 4.7 1.4 5.3 4.6"/></svg>',
    report: NAV_SVG_OPEN+'<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6"/><path d="M8 17v-3M12 17v-6M16 17v-2"/></svg>',
    base: NAV_SVG_OPEN+'<ellipse cx="12" cy="6" rx="8" ry="3"/><path d="M4 6v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6"/><path d="M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/></svg>',
    week: NAV_SVG_OPEN+'<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/></svg>',
    team: NAV_SVG_OPEN+'<circle cx="9" cy="8" r="3.2"/><circle cx="17" cy="9" r="2.6"/><path d="M3.5 20c.6-3.4 3-5.4 5.5-5.4s4.9 2 5.5 5.4"/><path d="M14.8 15c1.9.2 3.6 1.9 4.1 5"/></svg>',
    health: NAV_SVG_OPEN+'<path d="M12 20.5s-7.5-4.6-9.8-9.6C.6 7.3 2.4 4 5.7 4c2 0 3.5 1.1 4.3 2.5C10.8 5.1 12.3 4 14.3 4c3.3 0 5.1 3.3 3.5 6.9C15.5 15.9 12 20.5 12 20.5Z"/></svg>',
    chat: NAV_SVG_OPEN+'<path d="M12 4c5 0 9 3.200 9 7.200s-4 7.200-9 7.200c-1 0-1.900-.1-2.800-.4L4 20l1.300-3.700C3.900 15 3 13.200 3 11.200 3 7.200 7 4 12 4z"/></svg>',
    collab: NAV_SVG_OPEN+'<circle cx="7.5" cy="8" r="3"/><circle cx="16.5" cy="8" r="3"/><path d="M2 19c.4-3.4 2.4-5.2 5.5-5.2 2 0 3.5.8 4.5 2.2 1-1.4 2.5-2.2 4.5-2.2 3.1 0 5.1 1.8 5.5 5.2"/></svg>',
    ywamgp: NAV_SVG_OPEN+'<circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3c2.8 2.6 4 5.6 4 9s-1.2 6.4-4 9c-2.8-2.6-4-5.6-4-9s1.2-6.4 4-9Z"/></svg>',
    ministry: NAV_SVG_OPEN+'<path d="M4 20V10"/><path d="M10 20V4"/><path d="M16 20v-7"/><path d="M21 20H3"/></svg>',
    library: NAV_SVG_OPEN+'<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5v14Z"/><path d="M4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5"/></svg>',
    sched: NAV_SVG_OPEN+'<rect x="3" y="4.5" width="18" height="16" rx="2"/><path d="M3 9.5h18M8 2.5v4M16 2.5v4"/></svg>',
    bdover: NAV_SVG_OPEN+'<rect x="3" y="3" width="7.5" height="9" rx="1.5"/><rect x="13.5" y="3" width="7.5" height="5.5" rx="1.5"/><rect x="13.5" y="12" width="7.5" height="9" rx="1.5"/><rect x="3" y="15.5" width="7.5" height="5.5" rx="1.5"/></svg>',
    bdfin: NAV_SVG_OPEN+'<circle cx="12" cy="12" r="9"/><path d="M15 9.2c-.5-1-1.6-1.6-3-1.6-1.7 0-3 .9-3 2.2 0 3 6 1.5 6 4.4 0 1.4-1.300 2.2-3 2.2-1.4 0-2.600-.6-3.1-1.7"/><path d="M12 5.800v12.400"/></svg>',
    bdroom: NAV_SVG_OPEN+'<path d="M4 20V7l8-4 8 4v13"/><path d="M9 20v-6h6v6"/><path d="M4 20h16"/></svg>',
    profile: NAV_SVG_OPEN+'<circle cx="12" cy="8" r="4"/><path d="M4 21c.8-4 4-6.5 8-6.5s7.2 2.5 8 6.5"/></svg>',
    calendar: NAV_SVG_OPEN+'<rect x="3" y="4.5" width="18" height="16.5" rx="2"/><path d="M3 9.5h18M8 2.5v4M16 2.5v4"/><path d="M8.5 15l2.2 2.2 4.8-4.8"/></svg>'
  };
  /* Oct 2026 (Uriah): My Ministry takes Base's place; Base moves to the menu, and its
     key numbers sit on My Home's card. Later in Oct: Profile (with My contract inside)
     takes the Library's place in the bar, and the Library moves to the ☰ menu. */
  var tabs=[['week','My Home'],['ministry','My Ministry'],['team','Team'+(reqN?' ('+reqN+')':'')],['health','Health'],['profile','Profile']];
  if(typeof HOME_FOCUS!=='undefined' && HOME_FOCUS) tabs=tabs.filter(function(x){ return x[0]!=='health'; });   // four, roomier (Dec 2026, Uriah): the tasks are on My Home, Health and GP Calendar/Tasks in ☰
  if(S.board) tabs=[['bdover','Overview'],['bdcamp','Campuses'],['bdfin','Finances'],['bdroom','Board room'],['report','Report']];   // YWAM GP and the Library are in ☰
  else if(S.student) tabs=[['week','My Home']].concat(sOn_('share') ? [['stushare','Share']] : [], sOn_('khmer') ? [['khmer','Learn']] : [], [['stuteam','Team']], sOn_('library') ? [['library','Library']] : []);   // Dec 2026 (Uriah): Share · Learn · Team (64-stuapp.js); Schedules are on My Home's card and in ☰
  else if(S.guest) tabs=[['week','Look around'],['base','Base'],['team','Team'],['health','Health'],['library','Library']];
  nav.classList.remove('hidden');
  nav.innerHTML = tabs.map(function(tab){
    var on=S.view===tab[0] || (tab[0]==='calendar' && S.view==='tasks');
    return '<button class="'+(on?'on':'')+'" data-tab="'+tab[0]+'"><span class="ic">'+(NAV_ICONS[tab[0]] || NAV_ICONS[{ bdcamp:'base' }[tab[0]]])+'</span>'+navLabel_(tab[1])+'</button>';
  }).join('');
  var m=document.getElementById('main');
  document.body.classList.toggle('repOn', S.view==='report');
  document.body.classList.toggle('qrOn', S.view==='qreport');   // the quarterly report, ministry by ministry (29-report.js): its print rules
  document.body.classList.toggle('libReading', S.view==='library' && !!S.libBook && S.libStep!=null);   // not 'reading': that is the Bible-reading box's class, and its yellow, border and font leaked onto the whole page
  if(LIBA.on && !(S.view==='library' && S.libBook && S.libStep!=null)) libAudioStop_();
  if(gglStepWanted_()) m.innerHTML=gglStepHtml_();   // moving everyone to Google: once, after a PIN sign-in (07-health-leave.js)
  else if(S.worshipOnly){ m.innerHTML=wsOnlyHtml_(); nav.classList.add('hidden'); nav.innerHTML='';   // Worship-only: the hub, the language and Log out
    hb.innerHTML='<button class="hbtn" id="langBtn">'+(LANG==='km'?'EN':'ខ្មែរ')+'</button><button class="hbtn" id="wsOnlyOut">'+esc(t('Log out'))+'</button>'; }
  else if(setupWanted_() || S.awaiting || onboardWanted_()){ m.innerHTML=setupWanted_() ? setupHtml_() : S.awaiting ? awaitingHtml_() : onboardHtml_(); nav.classList.add('hidden'); nav.innerHTML=''; hb.innerHTML='<button class="hbtn" id="langBtn">'+(LANG==='km'?'EN':'ខ្មែរ')+'</button>'; }   // a new account's first steps (22-setup.js): nothing else to tap but the language
  else if(S.guest && S.view==='week') m.innerHTML=gpGuestHomeHtml_();
  else if(S.guest && (S.view==='team' || S.view==='health')) m.innerHTML=gpGuestLockHtml_(S.view);
  else if(S.view==='base') m.innerHTML=(S.guest ? gpGuestCampusHtml_() : '')+(S.board ? orgCampusProfileHtml_(S.me.campus) : '')+baseHtml();
  else if(BD_VIEWS.indexOf(S.view)>-1) m.innerHTML=bdPageHtml_();   // the Advisory Board: the big picture, the campuses, finances, its own room (teams/30-boardroom.js)
  else if(S.view==='ywamgp') m.innerHTML=ywamGpHtml();
  else if(S.view==='kmreview') m.innerHTML=kmReviewHtml();
  else if(S.view==='report') m.innerHTML=boardReportHtml_();
  else if(S.view==='qreport') m.innerHTML=qrHtml_();
  else if(S.view==='adminoffice') m.innerHTML=typeof aoCan_==='function' && aoCan_() ? aoHtml_(false) : homeHtml();   // the Admin office (67-govreport.js)
  else if(S.view==='localout') m.innerHTML=loHtml_(false);   // local outreach (44-localout.js)
  else if(S.view==='cnfriend') m.innerHTML=cnhMineHtml_();   // the new friends given to me (79-cnight.js)
  else if(S.view==='cninv') m.innerHTML=cniHtml_(false);   // Community Night invites (46-cninvite.js)
  else if(S.view==='rota') m.innerHTML=rotaHtml_(S.rotaKind||'cn', false);   // Community Night / Friday staff development (40-rota.js)
  else if(S.view==='support' || S.view==='finance') m.innerHTML=financeHtml_();   // My finances (34-myfinance.js); 'support' is its Support tab's old address
  else if(S.view==='bible') m.innerHTML=bibleHtml_();   // reading plans (37-bible.js)
  else if(S.view==='prayer') m.innerHTML=prayerHtml_();
  else if(S.view==='icp') m.innerHTML=icpPageHtml_();   // Wednesday intercession and the fast, for everyone (25-intercession.js)
  else if(S.view==='khmer') m.innerHTML=khmerHtml_();
  else if(S.view==='stushare') m.innerHTML=stuShareHtml_();   // the student app's Share tab (64-stuapp.js)
  else if(S.view==='stuteam') m.innerHTML=stuTeamHtml_();
  else if(S.view==='stuwheel') m.innerHTML=stuWheelHtml_();   // my two wheels of life (64-stuapp.js)
  else if(S.view==='p360') m.innerHTML=p360Html_();
  else if(S.view==='shunt') m.innerHTML=shPageHtml_();
  else if(S.view==='dtscoach') m.innerHTML=dtcHtml_();   // DTS outreach teams and their strengths (63-dtscoach.js)   // the staff scavenger hunt (end of 43-teamapp.js)
  else if(S.view==='pip') m.innerHTML=pipPageHtml_();
  else if(S.view==='coach') m.innerHTML=coachHtml_();   // the coach (45-coach.js)
  else if(S.view==='jobs') m.innerHTML=jobsHtml_();   // jobs and the year's plan (39-jobs.js)   // a performance improvement plan (33-pip.js)
  else if(S.view==='tests'){ S.aboutCame=false; S.testsCame=true; m.innerHTML=testsHtml_(); }
  else if(S.view==='uofn') m.innerHTML=uofnHtml_();
  else if(S.view==='vision' && featureOn_('vision')) m.innerHTML=visionPageHtml_();
  else if(S.view==='collab' && clbOn_()) m.innerHTML=clbHtml_();   // both campuses' leadership together (100-collab.js)
  else if(S.view==='yeargoals' && ygOn_()) m.innerHTML=yearGoalsHtml_();   // YWAM GP's goals for the year (99-yeargoals.js)
  else if(S.view==='beta' && betaTesterC_()) m.innerHTML=betaHtml_();   // beta (59-beta.js)
  else if(S.view==='vision' || S.view==='beta' || S.view==='collab' || S.view==='yeargoals'){ S.view='week'; m.innerHTML=homeHtml(); }   // our vision (58-vision.js)
  else if(S.view==='wins') m.innerHTML=twPageHtml_();   // accomplishments (57-taskwins.js)   // my UofN degree (55-uofn.js)
  else if(S.view==='week'){ S.aboutCame=false; S.testsCame=false; m.innerHTML=S.student ? studentHomeHtml_() : homeHtml(); }
  else if(S.view==='health') m.innerHTML=healthHtml();
  else if(typeof gdTakes_==='function' && gdTakes_()) m.innerHTML=gdPageHtml_();   // GP Tasks, the simple way, in place of the next three (94-gptodo.js)
  else if(S.view==='gp4' && typeof g4On_==='function' && g4On_()) m.innerHTML=g4PageHtml_();   // GP Tasks' Projects and Rocks tabs (90-gptabs.js)
  else if(S.view==='projects' && pjOn_()) m.innerHTML=(typeof g4Redirect_==='function' && g4Redirect_()) || pjPageHtml_();   // projects and issues (71-projects.js)
  else if(S.view==='projects'){ S.view='week'; m.innerHTML=homeHtml(); }
  else if(S.view==='gp4'){ S.view=S.me && !gpTasksApp_() ? 'tasks' : 'week'; m.innerHTML=S.view==='tasks' ? gptPageHtml_() : homeHtml(); }   // the four tabs not on (any more): GP Tasks as it is
  else if(S.view==='somd' && soOn_()) m.innerHTML=somdHtml_();   // the first 90 days (74-somd.js)
  else if(S.view==='somd'){ S.view='week'; m.innerHTML=homeHtml(); }
  else if(S.view==='deptmeet' && dmOn_()) m.innerHTML=dmHtml_(dmT_().dept||'');   // a department's meeting (72-deptmeet.js)
  else if(S.view==='deptmeet'){ S.view='week'; m.innerHTML=homeHtml(); }
  else if(S.view==='tasks') m.innerHTML=gptPageHtml_(S.gptPageScope||null);
  else if(S.view==='calendar') m.innerHTML=calendarHtml_();
  else if(S.view==='whoshere') m.innerHTML=whosHereHtml_();
  else if(S.view==='teamshere') m.innerHTML=teamsHereHtml_();
  else if(S.view==='students'){ S.view=S.me && S.me.isAdmin ? 'admin' : 'week'; S.adminSub='add'; S.addCat='stu'; render(); return; }   // students are in Admin → Add people now (Dec 2026)
  else if(S.view==='team') m.innerHTML=teamHtml();
  else if(S.view==='mentor') m.innerHTML=mentorHtml();
  else if(S.view==='oneonone') m.innerHTML=oneOnOneHtml();
  else if(S.view==='leave') m.innerHTML=leaveHtml();
  else if(S.view==='guide' && typeof guideHtml_==='function' && guOn_()) m.innerHTML=guideHtml_();   // Learn the YWAM GP app (95-guide.js)
  else if(S.view==='goals') m.innerHTML=goalsPageHtml();
  else if(S.view==='aboutme'){ S.aboutCame=true; S.testsCame=false; m.innerHTML=aboutPageHtml_(); }   // ☰ → About me (Dec 2026: it left My Home)
  else if(S.view==='ministry') m.innerHTML=myMinistryHtml();
  else if(S.view==='teamsdb') m.innerHTML=teamsDbHtml();
  else if(S.view==='hr') m.innerHTML=hrHtml();
  else if(S.view==='mycontract') m.innerHTML=myContractHtml();
  else if(S.view==='hosp') m.innerHTML=hospHtml();
  else if(S.view==='sched') m.innerHTML=schedHtml();
  else if(S.view==='worship') m.innerHTML=wsPageHtml_();
  /* Rocks (they replaced the OKRs) live on a My Ministry tab — anything still pointing at
     the old view lands there rather than on a page that no longer exists. */
  else if(S.view==='okr'){ S.view='ministry'; S.mmTab='okr'; m.innerHTML=myMinistryHtml(); }
  else if(S.view==='admin') m.innerHTML=adminHtml();
  else if(S.view==='ptest') m.innerHTML=ptestHtml();
  else if(S.view==='ptype') m.innerHTML=ptypeHtml();
  else if(S.view==='gtest') m.innerHTML=gtestHtml();
  else if(S.view==='gstr') m.innerHTML=gstrHtml();
  else if(S.view==='library') m.innerHTML=libraryHtml();
  else if(S.view==='required') m.innerHTML=reqSignHtml();
  else m.innerHTML=profileHtml();
  try { gpPageTop_(m); } catch(e){ if(window.console) console.warn('page top', e); }   // one top for every page: ‹, the app's icon, the title (19-ux.js)
  if(S.offlineSince) m.insertAdjacentHTML('afterbegin', gpOfflineBannerHtml_());
  if(S.demo) m.insertAdjacentHTML('afterbegin', gpDemoBarHtml_());   // the preview says so, on every page
  if(S.bootStale) m.insertAdjacentHTML('afterbegin', gpStaleBarHtml_());
  if(S.stuPreview) m.insertAdjacentHTML('afterbegin', stuPreviewBarHtml_());
  /* Switching screens should open at the top of the new one, not wherever the
     old screen happened to be scrolled to — without this, tapping into Leave
     Request from partway down My Home lands on whatever the leave screen
     shows at that same pixel offset, which usually isn't its top. Re-renders
     of the SAME screen (an accordion opening, a slider dragging) must not
     reset scroll, so this only fires when S.view actually changed. */
  /* SR Hospitality is a desk tool as much as a phone one: on a wide screen it
     takes the width (main.wide), its cards in columns; on a phone, unchanged. */
  m.classList.toggle('wide', S.view==='hosp' || !!document.getElementById('gdCols') || (S.view==='ministry' && S.mmTab!=='okr' && !!S.leadShown) || (S.view==='projects' && pjT_().part==='projects' && (S.wk!=='all' || pjT_().look==='board')) || S.view==='bdover' || S.view==='bdcamp' || S.view==='bdroom');
  if(S.view!==lastRenderedView){ var back=S.view==='week' && Date.now()-(S.pgBackAt||0)<1500 ? S.pgHomeY||0 : 0; window.scrollTo(0,back); if(back) setTimeout(function(){ if(S.view==='week') window.scrollTo(0,back); },0); lastRenderedView=S.view; }
  bind();
  gpScrollPut_(_gpKeep);
  if(S.hereV || S.hereY || S.hereP || S.hereM) gpHereAfter_();
  gpEaseResume_();
}

/* the tasks app (tasks.html): Tasks and the Calendar, a two-tab bar, ☰ with the way to the main app */
function gpTaRender_(hb, nav){
  if(GP_TA_VIEWS.indexOf(S.view)===-1) S.view=gpTaView_();
  lsSet('gp-ta-view', S.view);
  document.body.classList.add('tasksApp');
  hb.innerHTML=gptThemeBtnHtml_('hbtn icon taTheme')+'<button class="hbtn" id="langBtn">'+(LANG==='km'?'EN':'ខ្មែរ')+'</button>'+
    '<button class="hbtn icon" id="menuBtn" aria-label="'+esc(t('Menu'))+'">'+HAMBURGER_SVG+'</button>';
  var ic=function(k){ return (GPT_SVG[k]||'').replace('<svg', '<svg width="20" height="20"'); };
  var inbox=gptInboxCount_();
  nav.classList.remove('hidden');
  nav.innerHTML=[['tasks','Tasks'],['calendar','Calendar']].map(function(tab){
    return '<button class="'+(S.view===tab[0]?'on':'')+'" data-tab="'+tab[0]+'"><span class="ic">'+ic(tab[0])+'</span>'+navLabel_(tab[1])+(tab[0]==='tasks' ? gptBadge_(inbox) : '')+'</button>';
  }).join('');
  var m=document.getElementById('main');
  m.classList.remove('wide');
  if(gglStepWanted_()) m.innerHTML=gglStepHtml_();
  else if(S.me && (S.me.setupTodo || S.awaiting)) m.innerHTML=setupTaHtml_();   // the steps after sign-up are in the main app (22-setup.js)
  else m.innerHTML = S.view==='calendar' ? calendarHtml_() : gptPageHtml_(null);
  if(S.offlineSince) m.insertAdjacentHTML('afterbegin', gpOfflineBannerHtml_());
  if(S.bootStale) m.insertAdjacentHTML('afterbegin', gpStaleBarHtml_());
  if(S.view!==lastRenderedView){ window.scrollTo(0,0); lastRenderedView=S.view; }
  bind();
}

function greeting(){
  var h=new Date().getHours();
  return h<12 ? 'Good morning' : (h<18 ? 'Good afternoon' : 'Good evening');
}

/* ---------- base: the first thing you see after logging in ----------
   The dashboard's figures, for the base this person actually works at. Nothing
   is computed here — rollup.js does the arithmetic, so these are the same
   numbers leadership reads, not a second opinion.

   getData() is the dashboard's own endpoint. It needs no leader code: the two
   money metrics leadership can see are stripped server-side for everyone else,
   so what lands here is what an ordinary staff member is allowed to read. */
var _baseRoll = null;
function baseR(){
  var d = S.base || {};
  if(!_baseRoll || _baseRoll.e!==d.entries || _baseRoll.s!==d.survey || _baseRoll.r!==S.roster){
    _baseRoll = { e:d.entries, s:d.survey, r:S.roster,
      api: gpRollup({ entries:d.entries, survey:d.survey, roster:S.roster, week:thisWeek() }) };
  }
  return _baseRoll.api;
}

/* A year other than the one getMyBoot already loaded (S.base). Health's year
   view needs to browse those without a second boot round-trip for every field
   on the page, so it fetches just that year's getData and caches it — the
   same anonymous, no-leader-code call S.base itself came from. */
function baseRFor(year){
  if(S.base && Number(S.base.year)===Number(year)) return baseR();
  var d = S.baseByYear[year];
  if(!d) return null;
  return gpRollup({ entries:d.entries, survey:d.survey, roster:S.roster, week:thisWeek() });
}
function ensureBaseYear(year, cb){
  if((S.base && Number(S.base.year)===Number(year)) || S.baseByYear[year]){ cb(); return; }
  run('getData', ['', year], function(dd){
    if(dd && dd.entries) S.baseByYear[year] = dd;
    cb();
  });
}

/* One tile. `metric` only decides formatting ($ / 1-10 / plain); a trend is
   passed in already rendered because only the caller knows what to compare; and
   `drill` carries the attributes that make the figure open its own breakdown.

   Every figure that came from logged entries gets a drill. A few can't have one
   — a school count is derived from several metrics at once, and the health score
   comes from check-ins rather than entries — and those stay plain rather than
   opening an empty sheet. */
function bstat(label, value, metric, trend, drill){
  return '<div class="stat'+(drill?' drillable':'')+'"'+(drill||'')+'>'+
    '<div class="statNum">'+fmt(value, metric)+'</div>'+
    '<div class="statLabel">'+esc(t(label))+(trend||'')+'</div></div>';
}

/* Q1-Q4 chips under a heading, so "per quarter" is answerable without leaving
   the page. Each chip drills into that quarter alone. */
function bquarters(label, valFn, drillFn){
  var h = '<div class="qRow"><span class="qRowLabel">'+esc(t(label))+'</span>';
  for(var q=0;q<4;q++){
    var d = drillFn ? drillFn(q) : '';
    h += '<span'+(d?' class="drillable"'+d:'')+'>Q'+(q+1)+' <b>'+fmt(valFn(q))+'</b></span>';
  }
  return h+'</div>';
}

/* ---- hamburger menu drawer ----
   From the redesign mockup: a right-side drawer for the destinations that
   aren't one of the four bottom tabs. "Admin" is deliberately not here —
   the mockup's item points at an account-approval system this app doesn't
   have yet, and a menu item that goes nowhere is worse than no menu item. */
var HAMBURGER_SVG = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>';
var DRAWER_CLOSE_SVG = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="5" y1="5" x2="19" y2="19"/><line x1="19" y1="5" x2="5" y2="19"/></svg>';
var BELL_SVG = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8a6 6 0 0 0-12 0c0 6.5-2.5 8.5-2.5 8.5h17S18 14.5 18 8Z"/><path d="M13.7 20.5a2 2 0 0 1-3.4 0"/></svg>';

/* ---- notification bell ----
   Same panel style as the hamburger drawer, on the opposite side of the
   header. This is where updates live (My Home has no Updates card): what is
   waiting on you — a mentee's leave request, an incoming 1-on-1 — gets its
   Approve/Deny or Accept/Decline right here, the same handlers the Leave
   Request page and the Mentorship card use. The red dot on the bell says
   when there is something new. */
function renderNotifPanel(){
  var root = document.getElementById('notifRoot');
  if(!root) return;
  if(!S.bellOpen || !S.me){ root.innerHTML=''; return; }
  var items = visibleNotifItems_();
  var close=function(){ S.bellOpen=false; renderNotifPanel(); };
  root.innerHTML = '<div class="scrim" id="notifScrim"></div>'+
    '<div class="drawer">'+
      '<div class="drawerHead"><span class="drawerTitle">'+BELL_SVG+' '+esc(t('Notifications'))+'</span>'+
        '<button class="hbtn icon" id="notifCloseBtn" style="border-color:var(--border2);color:var(--ink)" aria-label="'+esc(t('Dismiss'))+'">'+DRAWER_CLOSE_SVG+'</button></div>'+
      (items.length
        ? items.map(function(it){ return '<div class="row"><span class="rowName">'+esc(it.text)+'</span>'+(it.actions||'')+'</div>'; }).join('')+
          '<button class="linkbtn" id="notifPanelClearBtn">'+esc(t('Clear all'))+'</button>'
        : '<p class="sub" style="margin:4px 0">'+esc(t('Nothing new.'))+'</p>')+
    '</div>';
  document.getElementById('notifScrim').onclick=close;
  document.getElementById('notifCloseBtn').onclick=close;
  var clearBtn=document.getElementById('notifPanelClearBtn');
  if(clearBtn) clearBtn.onclick=clearNotifications;

  /* The same action types bind() wires up on the Leave Request page and the
     Mentorship card — wired here too because opening the bell only calls
     this function, not a full render()/bind() pass, so those handlers
     never reach whatever just got drawn inside #notifRoot. */
  document.querySelectorAll('#notifRoot [data-gohealth]').forEach(function(b){
    b.onclick=function(){ gpTap(); S.bellOpen=false; S.view='health'; if(b.getAttribute('data-gohealth')==='open'){ S.healthWeek=thisWeek(); S.weekForm=thisWeek(); } render(); };
  });
  if(typeof bindGoStruct_==='function') bindGoStruct_('#notifRoot [data-gostruct]');   // this quarter's structure, ready to make live (23-structure.js)
  if(typeof bindGoFast_==='function') bindGoFast_('#notifRoot [data-gofast]');
  if(typeof bindGoRota_==='function') bindGoRota_('#notifRoot [data-gorota]');
  if(typeof bindGoPip_==='function') bindGoPip_('#notifRoot [data-gopip]');
  if(typeof bindGoJobs_==='function') bindGoJobs_('#notifRoot [data-gojobs]');   // the year's plan (39-jobs.js)   // an improvement plan (33-pip.js)   // the fast (25-intercession.js)
  document.querySelectorAll('#notifRoot [data-jumpgoals]').forEach(function(b){
    b.onclick=function(){ gpTap(); S.bellOpen=false; S.view='week'; render(); };
  });
  document.querySelectorAll('#notifRoot [data-gop360]').forEach(function(b){
    b.onclick=function(){ gpTap(); S.bellOpen=false; renderNotifPanel(); S.view='p360'; S.p3Sub='home'; S.p3=null; render(); window.scrollTo(0,0); };
  });
  document.querySelectorAll('#notifRoot [data-libgo]').forEach(function(b){
    b.onclick=function(){ gpTap(); var id=b.getAttribute('data-libgo'); S.bellOpen=false; renderNotifPanel(); libOpen_(); if(id){ S.libBook=id; render(); } };
  });
  document.querySelectorAll('#notifRoot [data-goprofile]').forEach(function(b){
    b.onclick=function(){ gpTap(); S.bellOpen=false; S.view='profile'; render(); };
  });
  document.querySelectorAll('#notifRoot [data-goadmin]').forEach(function(b){
    b.onclick=function(){ gpTap(); S.bellOpen=false; S.view='admin'; S.adminSub='home'; render(); };
  });
  document.querySelectorAll('#notifRoot [data-gohr]').forEach(function(b){
    b.onclick=function(){ gpTap(); S.bellOpen=false; S.view='hr'; S.hrSub='home'; render(); };
  });
  document.querySelectorAll('#notifRoot [data-goworship]').forEach(function(b){
    b.onclick=function(){ gpTap(); S.bellOpen=false; renderNotifPanel(); wsOpen_(b.getAttribute('data-goworship')||null); };
  });
  document.querySelectorAll('#notifRoot [data-gohosp]').forEach(function(b){
    b.onclick=function(){ gpTap(); S.bellOpen=false; S.view='hosp'; S.hospTab='dash'; render(); };
  });
  document.querySelectorAll('#notifRoot [data-121accept]').forEach(function(b){
    b.onclick=function(){
      var id=b.getAttribute('data-121accept');
      run('respondToOneOnOne',[S.auth.user,S.auth.pin,id,true],function(d){
        if(d.ok){ S.oneOnOnes=d.oneOnOnes; S.bellOpen=false; ooAfterAccept_(id); }
      });
    };
  });
  document.querySelectorAll('#notifRoot [data-ooacceptwhen]').forEach(function(b){ b.onclick=function(){ ooAcceptSuggested_(b); }; });
  document.querySelectorAll('#notifRoot [data-ooopen]').forEach(function(b){
    b.onclick=function(){ gpTap(); ooGo_(b.getAttribute('data-ooopen')); };
  });
  document.querySelectorAll('#notifRoot [data-121decline]').forEach(function(b){
    b.onclick=function(){
      var id=b.getAttribute('data-121decline');
      run('respondToOneOnOne',[S.auth.user,S.auth.pin,id,false],function(d){
        if(d.ok){ S.oneOnOnes=d.oneOnOnes; render(); }
      });
    };
  });
  [['trok',true],['trno',false]].forEach(function(pair){
    document.querySelectorAll('#notifRoot [data-'+pair[0]+']').forEach(function(b){
      b.onclick=function(){
        if(S.busy) return;
        S.busy=true; b.disabled=true;
        run('respondToTrip',[S.auth.user,S.auth.pin,b.getAttribute('data-'+pair[0]),pair[1]],function(d){
          S.busy=false;
          if(d && d.ok) S.tripRequests=d.requests||[];
          render();
        });
      };
    });
  });
}
/* Who else has each ☰ item — a small line under it, for admins only (Nov 2026, Andrew: "I don't know what is something that
   admin can see and what are things that students can see … leadership … normal staff"). Keep it in step with renderMenu. */
/* ☰ → Prayer is OFF (Dec 2026, Uriah: "get rid of the prayer thingy … don't even know how we would use it"): no menu item, so no
   search entry or quick app either. The page and its requests are kept (S.view='prayer' still draws it); set this to true to bring it back. */
var PRAYER_ON=false;
/* Local outreach is off the ☰ menu for now (Dec 2026, Andrew: "get rid of it for now. just have it in the evangelism and outreach team my ministry page"):
   it stays a tool on Evangelism's and Outreach Teams' My Ministry; a bell item or the Calendar still opens it. true brings the menu item back. */
var LO_IN_MENU=false;
/* Nobody types numbers just to report them (Dec 2026, Uriah: "I don't want people to manually enter in numbers. That's not gonna be a
   function we'll do in the app"): every ministry's Scorecard boxes, Today's number tiles, the Friday wrap-up and "This week's numbers",
   the numbers-due reminders and who enters them, typed numbers on the leadership meeting's scorecard, Month by month, Intercession's
   attendance and hours. Numbers typed while doing the work stay (a team's weekly report, a DTS outreach team's weeks, local outreach's
   "How did it go?", Community Night). Nothing saved is deleted; GP_TYPE_NUMBERS=true brings it all back. A test browser keeps the old
   screens unless it sets gp-notype-test, so the tests written for them still test them. */
var GP_TYPE_NUMBERS=false;
function gpNoTyping_(){ if(GP_TYPE_NUMBERS) return false; try { if(navigator.webdriver && lsGet('gp-notype-test')!=='1') return false; } catch(e){} return true; }
/* A shorter ☰ for everyone (Dec 2026, Andrew: "trying to clean up the hamburger menu more. theres too much … for admin and
   leadership views that okay, but for everyone view its a lot"). A quiet item is still in the menu's markup, hidden — so 🔍 search
   and the quick apps' ＋ (both read the menu) still offer it, and nothing anyone may open is lost — but the drawer doesn't show it:
   - what is already a button on everyone's My Home (the locked quick apps, QA_DEFAULT): My finances, Invite QR, GP Calendar/Tasks,
     Library, Learn Khmer, Leave;
   - About me (Tests & strengths has the same tests) and Ask Technical (GP Tasks → Ask another ministry does the same);
   - for those who don't use them: 360 reviews (unless one is going or someone asked you), Jobs & your plan (outside October–February),
     the Community Night rota and invites (unless you're in Community Night or Evangelism).
   Admins and Campus Leadership see those last ones always. Not for students, guests, the board or a team (their menus are their own). */
var MENU_TUCK={ aboutme:1, asktech:1, uofn:1 };   // uofn: its door is the Tests page (55-uofn.js); search and the quick apps still find it
function menuQuiet_(id){
  if(id==='caltasks' && typeof HOME_FOCUS!=='undefined' && HOME_FOCUS) return false;   // off the dock, so in ☰ in sight
  if(MENU_TUCK[id] || (typeof QA_DEFAULT!=='undefined' && QA_DEFAULT.indexOf(id)>-1)) return true;
  var lead=!!(S.me && (S.me.isAdmin || S.me.dept==='Campus Leadership'));
  if(id==='p360'){ var g=S.p3Glance||{}; return !(lead || g.asked || g.reviewDue || g.open || g.has); }
  if(id==='jobs'){ var m=new Date().getMonth(); return !(lead || (typeof jpLeadsC_==='function' && jpLeadsC_()) || m>=9 || m<=1); }
  if(id==='cninv' || id==='cnrota'){
    var cn=['Leadership Development','Community Service'].some(function(d){ return ['Community Night','Evangelism'].some(function(m){ return canLogForClient_(d, m); }); });
    return !(lead || cn);
  }
  return false;
}
function menuQuietMark_(sections){
  if(!S.me || S.student || S.board || S.guest || S.stuPreview || S.teamApp) return;
  sections.forEach(function(sec){ sec.items.forEach(function(x){ if(menuQuiet_(x.id)) x.quiet=true; }); });
}
var MENU_WHO = {
  beta:'Campus Leadership and admins', base:'Everyone', caltasks:'Everyone', mytasks:'Everyone', ywamgp:'Everyone', bdhub:'The Advisory Board and admins', gpover:'YWAM GP’s own team',
  qreport:'Campus Leadership, ministry leaders and admins', bible:'Every staff member', prayer:'Everyone', fast:'Everyone, while a fast runs', shunt:'Only the staff an admin picks to play the scavenger hunt', dtscoach:'Admins, the Poipet DTS team and outreach team leaders', p360:'Everyone',
  tests:'Everyone', health:'Everyone — their own check-ins, and the base’s figures', jobs:'Every staff member', uofn:'Every staff member — only they see their own', wins:'Every staff member — theirs and their ministries’; Campus Leadership and admins the whole campus', recap:'Everyone on staff', leave:'Everyone', library:'Everyone, students and guests too', finance:'Every staff member', evqr:'Every staff member',
  chat:'In beta: Campus Leadership and admins', collab:'Campus Leadership of both campuses, YWAM GP’s own team and admins', yeargoals:'Every staff member', goals:'Every staff member', mentor:'Every staff member', aboutme:'Every staff member', coachcall:'Every staff member (a voice call with the coach about your week)',
  sched:'Everyone', worship:'Everyone', mediastory:'Every staff member', asktech:'Every staff member', appfix:'Every staff member (admins read them)', teamshere:'Every staff member', localout:'Every staff member (Evangelism, Outreach Teams and admins plan it)', cninv:'Every staff member (the Community Night team sees the names at the door)', cnrota:'Every staff member (Community Night, Evangelism and their department’s director fill it in)', hosp:'Hospitality and admins',
  portal:'Portal staff, school staff and admins', portalapp:'Portal staff, school staff and admins',
  hr:'HR, Campus Leadership and admins', admin:'Admins only', adminoffice:'The Admin ministry, Campus Leadership and admins', kmreview:'Khmer reviewers and admins', khmer:'Everyone'
};
function menuWho_(id){ return S.me && S.me.isAdmin && !S.student && !S.board && !S.guest && !gpTasksApp_() && MENU_WHO[id] ? t(MENU_WHO[id]) : ''; }
function renderMenu(){
  var root = document.getElementById('menuRoot');
  if(!root) return;
  if(!S.menuOpen || !S.me){ root.innerHTML=''; return; }
  /* Sections, so the menu stays short to read. Everyone: Leave Request and
     Profile & settings (My Ministry and the Library are in the bottom bar; Base is here, first), then Operations (the weekly schedules; SR Hospitality for
     the Hospitality ministry and admins). Applications: the YWAM GP Portal,
     for admins, portal staff/admins and the Outreach Teams leader (S.me.portal,
     from the server). Admin: HR (admins, or anyone given hr) and the Admin
     page (admins). Weekly Check-in is gone — the Health tab is its home — and
     the GP Dashboard is hidden for now. An empty section isn't drawn. */
  var IC={"ministry":"<svg width=\"20\" height=\"20\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\"><path d=\"M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01\"/></svg>","profile":"<svg width=\"20\" height=\"20\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\"><circle cx=\"12\" cy=\"8\" r=\"4\"/><path d=\"M4 20.5c1.5-4 4.5-6 8-6s6.5 2 8 6\"/></svg>","leave":"<svg width=\"20\" height=\"20\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"><rect x=\"3.5\" y=\"5\" width=\"17\" height=\"16\" rx=\"2.5\"/><line x1=\"3.5\" y1=\"10\" x2=\"20.5\" y2=\"10\"/><path d=\"M8 8V3.5M16 8V3.5\"/><path d=\"M8.5 14.5l2 2 4-4\"/></svg>","sched":"<svg width=\"20\" height=\"20\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"3\" y=\"4\" width=\"18\" height=\"17\" rx=\"2.5\"/><path d=\"M3 9h18M9 9v12M15 9v12\"/></svg>","hosp":"<svg width=\"20\" height=\"20\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M3 18V7\"/><path d=\"M3 14h18v4\"/><path d=\"M21 14v-2a3 3 0 0 0-3-3h-7v5\"/><circle cx=\"7\" cy=\"11\" r=\"2\"/></svg>","portal":"<svg width=\"20\" height=\"20\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M4 4h11l5 5v11H4z\"/><path d=\"M15 4v5h5\"/><path d=\"M8 13h8M8 17h5\"/></svg>","hr":"<svg width=\"20\" height=\"20\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"3\" y=\"4\" width=\"18\" height=\"17\" rx=\"2.5\"/><path d=\"M3 9h18\"/><path d=\"M8 2.5V6M16 2.5V6\"/><path d=\"M8 14h4M8 17.5h8\"/></svg>","admin":"<svg width=\"20\" height=\"20\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\"><path d=\"M12 3l7 3v5c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6l7-3Z\"/><path d=\"M9 12l2 2 4-4\"/></svg>"};
  var it=function(id, label){ return { id:id, icon:IC[id]||'', label:label }; };   // GP Tasks alone wears the Tasks page's own tick-in-a-circle   // an item with no icon of its own shows none — never "undefined"
  var hrN=(S.hrDue||0)+(S.hrFollowUps||0);
  IC.mediastory='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M16 10.5l5-3v9l-5-3"/></svg>';
  IC.teamshere='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="3.2"/><path d="M5.5 20c0-3.500 2.900-6 6.500-6s6.500 2.500 6.500 6"/><path d="M4.500 11.500a2.300 2.300 0 1 1 1-4.300M19.500 11.500a2.300 2.300 0 1 0-1-4.300"/></svg>';
  IC.appfix='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="2" width="12" height="20" rx="3"/><path d="M12 7.500v5M12 16.500h.01"/></svg>';
  IC.asktech='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.7 6.3a4 4 0 0 0-5.4 5.2L3 17.8V21h3.2l6.3-6.3a4 4 0 0 0 5.2-5.4l-2.6 2.6-2.4-.6-.6-2.4 2.6-2.6z"/></svg>';   // a wrench: a work request for Technical
  IC.mycontract='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/><path d="M8 13h8M8 17h5"/></svg>';
  IC.base='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><ellipse cx="12" cy="6" rx="8" ry="3"/><path d="M4 6v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6"/><path d="M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/></svg>';
  IC.library='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/><path d="M9 7h7M9 11h5"/></svg>';
  IC.tasks='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M8 12.5l2.7 2.7L16 9.8"/></svg>';
  /* GP Calendar/Tasks: a calendar with a tick in it (this used to copy IC.calendar before it was set — "undefined" in the menu) */
  IC.caltasks='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4.5" width="18" height="16.5" rx="2.5"/><path d="M3 9.5h18M8 2.5v4M16 2.5v4"/><path d="M8.5 15l2.5 2.5 4.5-5"/></svg>';
  IC.khmer='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5h16v11H9l-5 4z"/><path d="M8 9h8M8 12.5h5"/></svg>';
  IC.calendar='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4.5" width="18" height="16.5" rx="2.5"/><path d="M3 9.5h18M8 2.5v4M16 2.5v4"/><path d="M7.5 13.5h2M11 13.5h2M14.5 13.5h2M7.5 17h2M11 17h2"/></svg>';
  IC.caltasks=IC.calendar; IC.mytasks=IC.tasks;   // two items: the Calendar, and GP Tasks
  IC.ywamgp='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3c2.8 2.6 4 5.6 4 9s-1.2 6.4-4 9c-2.8-2.6-4-5.6-4-9s1.2-6.4 4-9Z"/></svg>';
  IC.boardlogout=IC.profile; IC.bdhub=IC.ywamgp; IC.gpover=IC.ywamgp;
  IC.stuportal=IC.mycontract || IC.profile;
  IC.stuexit=IC.admin || IC.stuportal;
  IC.students='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11v5c2 1.5 4 2 6 2s4-.5 6-2v-5"/></svg>';
  IC.prayer='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3c-1.2 2.5-1.8 5-1.8 7.5L7 15.5V20h4l1-2.5"/><path d="M12 3c1.2 2.5 1.8 5 1.8 7.5l3.2 5V20h-4L12 17.5"/></svg>';
  IC.p360='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><circle cx="12" cy="4" r="1.6"/><circle cx="12" cy="20" r="1.6"/><circle cx="4.5" cy="8" r="1.6"/><circle cx="19.5" cy="8" r="1.6"/><circle cx="4.5" cy="16" r="1.6"/><circle cx="19.5" cy="16" r="1.6"/></svg>';
  IC.kmreview='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5h8M8 3v2M5.5 5c.8 3.2 3 5.6 6 7"/><path d="M10.5 5c-.7 3.6-3 6.4-6 8"/><path d="M12.5 21l4-9 4 9M14 18h5"/></svg>';
  IC.tests='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 3h6"/><path d="M10 3v6L4.5 18.5A1.6 1.6 0 0 0 5.9 21h12.2a1.6 1.6 0 0 0 1.4-2.5L14 9V3"/><path d="M7 15h10"/></svg>';
  IC.jobs='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2"/><path d="M3 13h18"/></svg>';
  IC.openapp=IC.base;
  IC.health=IC.health||'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/><path d="M7 12h2l1.5-2.5L13 14l1.5-2H17"/></svg>';   // Health, in ☰ since it left the bottom bar
  IC.wins='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3"/></svg>';
  IC.uofn='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11v5c0 1.5 2.7 3 6 3s6-1.5 6-3v-5"/><path d="M22 9v6"/></svg>';   // my UofN degree (55-uofn.js)
  IC.beta='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 3h6M10 3v6l-5.5 9.5A1.7 1.7 0 0 0 6 21h12a1.7 1.7 0 0 0 1.5-2.5L14 9V3"/><path d="M7.5 15h9"/></svg>';   // 🧪 Beta (59-beta.js) — it had none, so the menu printed "undefined" (Dec 2026)
  IC.portalapp='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="7" y="2" width="10" height="20" rx="2"/><path d="M10 18h4"/><path d="M12 6v6M9.5 9.5 12 12l2.5-2.5"/></svg>';
  IC.applogout=IC.profile;
  IC.worship='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>';
  IC.fast=IC.prayer;
  IC.cnrota=IC.sched;
  IC.localout=IC.ywamgp||IC.base;   // local outreach (44-localout.js)   // the Community Night rota (40-rota.js): a calendar grid, like the weekly schedules
  IC.coachcall='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z"/></svg>';   // call the coach (48-call.js)
  IC.cninv=IC.p360||IC.ywamgp;   // Community Night invites (46-cninvite.js)   // the Community Night rota (40-rota.js): a calendar grid, like the weekly schedules
  IC.bible='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 6.5C10.3 5 7.8 4.5 4 4.5v13c3.8 0 6.3.5 8 2 1.7-1.5 4.2-2 8-2v-13c-3.8 0-6.3.5-8 2z"/><path d="M12 6.5v13"/></svg>';   // an open book: the Bible's reading plans (37-bible.js)
  IC.qreport=IC.mycontract;
  IC.adminoffice=IC.portal;   // the Admin office (67-govreport.js)
  IC.goals='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5"/></svg>';
  IC.mentor='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8" r="3.2"/><path d="M3 20c.6-3.4 3-5.5 6-5.5s5.4 2.1 6 5.5"/><circle cx="17.5" cy="9.5" r="2.4"/><path d="M16 14.6c2.6.3 4.4 2.2 5 5"/></svg>';
  IC.aboutme='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/></svg>';
  IC.evqr='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 14h3v3h-3zM20 14v.01M14 20h.01M17 20h4v-3"/></svg>';   // the invite QR (47-invite.js)
  IC.finance=IC.support='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 11c0 5.6-7 10-7 10z"/><path d="M12 8.5v6M9.5 11.5h5"/></svg>';
  var sections= S.teamApp && typeof teamMenuSections_==='function' ? teamMenuSections_() : gpTasksApp_() ? [
    { title:'', items:[it('tasks', t('Tasks')), it('calendar', t('Calendar'))] },
    { title:t('YWAM GP'), items:[it('openapp', t('Open the YWAM GP app')), it('applogout', t('Log out'))] }
  ] : S.stuPreview ? [
    { title:'', items:(sOn_('library') ? [it('library', t('Library'))] : []).concat([it('stuexit', t((function(){ try { return sessionStorage.getItem('gp-stu-back-mm'); } catch(e){ return null; } })() ? 'Back to My Ministry' : 'Back to Admin'))]) }
  ] : S.student ? [
    { title:'', items:(sOn_('sched') && typeof dutyHtml==='function' ? [it('sched', t('Weekly schedules'))] : []).concat(sOn_('library') ? [it('library', t('Library'))] : [], [it('stuportal', t('My application (portal)')), it('boardlogout', t('Log out'))]) }
  ] : S.board ? [
    { title:'', items:[it('bdhub', t('Overview')), it('ywamgp', t('YWAM GP')), it('base', t('Base')), it('qreport', t('Quarterly report')), it('p360', t('360 reviews')), it('library', t('Library')), it('boardlogout', t('Log out'))] }
  ] : S.guest ? [
    { title:'', items:[it('library', t('Library')), it('guestreg', t('Create my profile')), it('guestlogin', t('Log in'))] }
  ] : [
    { title:'', items:[it('base', t('Base')), it('caltasks', t('Calendar')), it('mytasks', t('GP Tasks')), it('ywamgp', t('YWAM GP'))].concat(typeof clbOn_==='function' && clbOn_() ? [it('collab', clb_('t'))] : [], typeof chtOn_==='function' && chtOn_() ? [it('chat', cht_('t'))] : [], typeof callOk_==='function' && callOk_() ? [it('coachcall', '📞 '+t('Call the coach'))] : [], bdRoomCan_() ? [it('bdhub', '🛡️ '+t('Advisory Board'))] : gpOverCan_() ? [it('gpover', '🌏 '+t('YWAM GP oversight'))] : [], qrMenu_() ? [it('qreport', t('Quarterly report'))] : [], (typeof bibOn_==='function' && !bibOn_() ? [] : [it('bible', t('Bible'))]).concat(PRAYER_ON ? [it('prayer', t('Prayer'))] : []), S.fast ? [it('fast', S.fast.title)] : [], typeof shOn_==='function' && shOn_() ? [it('shunt', '🗺️ '+t('Scavenger hunt'))] : [], [ it('p360', t('360 reviews')), it('tests', t('Tests & strengths')), it('leave', t('Leave Request')), it('library', t('Library'))], S.student ? [] : [it('teamshere', '🌏 '+toc_('title')), it('evqr', t('Invite QR')), it('health', t('Health')), it('jobs', t('Jobs & your plan'))].concat(typeof featureOn_==='function' && featureOn_('wins') ? [it('wins', t('Accomplishments'))] : [], typeof featureOn_==='function' && featureOn_('recap') ? [it('recap', '🎬 '+t('Our year'))] : [], typeof ygOn_==='function' && ygOn_() ? [it('yeargoals', '🎯 '+yg_('menu'))] : [], [it('uofn', t('My UofN degree')), it('finance', t('My finances')), it('goals', t('Annual Goals')), it('mentor', t('Mentorship')), it('aboutme', t('About me'))]), typeof betaTesterC_==='function' && betaTesterC_() ? [it('beta', bt_('menu'))] : []) },   // the last three left My Home (Dec 2026, Andrew: "keep the my home short")
    { title:t('Operations'), items:[].concat(typeof dutyHtml==='function' ? [it('sched', t('Weekly schedules'))] : [], S.student || typeof mdStoryOpen_!=='function' || !(typeof featureOn_==='function' && featureOn_('mediastory')) ? [] : [it('mediastory', md_('mStory'))], S.student ? [] : [].concat(LO_IN_MENU ? [it('localout', '📍 '+t('Local outreach'))] : [], (typeof featureOn_==='function' && featureOn_('cnight') ? [it('cninv', '🙋 '+t('Community Night invites')), it('cnrota', '🌙 '+t('Community Night rota'))] : []), [it('asktech', t('Ask Technical')), it('appfix', '🛠️ '+ap_('menu'))]), canHospClient_() ? [it('hosp', t('SR Hospitality'))] : [], typeof aoCan_==='function' && aoCan_() ? [it('adminoffice', '🗂️ '+gT_('Admin office'))] : []) },   // the Admin office sits in Operations (Dec 2026) · Students are in HR now (Nov 2026)
    { title:t('Applications'), items:(S.me.isAdmin || S.me.portalStaff || S.me.portalAdmin || S.me.portal) ? [it('portal', t('YWAM GP Portal')), it('portalapp', t('The Portal on your phone'))] : [] },
    { title:(S.me.isAdmin || S.me.hr || kmrCan_()) ? t('Admin') : t('Outreach'), items:[].concat((S.me.isAdmin || S.me.hr) ? [it('hr', t('HR')+(hrN ? ' · '+hrN : ''))] : [], S.me.isAdmin ? [it('admin', t('Admin')), it('dtscoach', '🧭 '+dtc_('title'))] : S.canDtsCoach ? [it('dtscoach', '🧭 '+dtc_('title'))] : [], kmrCan_() ? [it('kmreview', t('Khmer review'))] : []) },
    { title:t('Language'), items:[it('khmer', t('Learn Khmer / English'))] }
  ];
  menuQuietMark_(sections);
  root.innerHTML = '<div class="scrim" id="menuScrim"></div>'+
    '<div class="drawer">'+
      '<div class="drawerHead"><span class="drawerTitle">✦ '+esc(t('Menu'))+'</span>'+
        '<button class="hbtn icon" id="menuCloseBtn" style="border-color:var(--border2);color:var(--ink)" aria-label="'+esc(t('Dismiss'))+'">'+DRAWER_CLOSE_SVG+'</button></div>'+
      sections.filter(function(sec){ return sec.items.length; }).map(function(sec){
        return (sec.title && sec.items.some(function(x){ return !x.quiet; }) ? '<div class="drawerSection">'+esc(sec.title)+'</div>' : '')+sec.items.map(function(x){
          var who=menuWho_(x.id);
          /* 🧪 Beta: its switch right in the menu, the words still open the Beta page (Dec 2026, Andrew) */
          if(x.id==='beta' && typeof betaViewOn_==='function'){ var bon=betaViewOn_();
            return '<div class="drawerItem drawerBeta"><button class="drawerBetaGo" data-menu-item="beta"><span class="drawerIcon">'+(x.icon||'')+'</span>'+
              '<span class="drawerLabel">'+esc(x.label)+'<small class="drawerWho" id="menuBetaState">'+esc(bon ? bt_('shortOn') : bt_('shortOff'))+'</small></span></button>'+
              '<button class="betaToggle'+(bon?' on':'')+'" id="menuBetaSw" role="switch" aria-checked="'+bon+'" aria-label="'+esc(bt_('view'))+'"><span></span></button></div>'; }
          return '<button class="drawerItem'+(x.quiet ? ' drawerQuiet' : '')+'"'+(x.quiet ? ' hidden' : '')+' data-menu-item="'+x.id+'"'+(x.domId ? ' id="'+x.domId+'"' : '')+'><span class="drawerIcon">'+(x.icon||'')+'</span>'+
            '<span class="drawerLabel">'+esc(x.label)+(who ? '<small class="drawerWho" data-menuwho="'+x.id+'">'+esc(who)+'</small>' : '')+'</span></button>';
        }).join('');
      }).join('')+
    '</div>';
  var close=function(){ S.menuOpen=false; renderMenu(); };
  document.getElementById('menuScrim').onclick=close;
  document.getElementById('menuCloseBtn').onclick=close;
  var bsw=document.getElementById('menuBetaSw');
  if(bsw) bsw.onclick=function(e){ e.stopPropagation(); gpTap(); betaViewSet_(!betaViewOn_()); render(); };   // the page behind follows; the menu stays open
  root.querySelectorAll('[data-menu-item]').forEach(function(btn){
    btn.onclick=function(){
      var id=btn.getAttribute('data-menu-item');
      S.menuOpen=false;
      if(S.teamApp){ renderMenu(); teamMenuGo_(id); return; }
      if(id==='ministry'){ S.view='ministry'; render(); }
      else if(id==='base'){ S.view='base'; render(); window.scrollTo(0,0); }
      else if(id==='leave'){ S.view='leave'; render(); }
      else if(id==='goals'){ S.view='goals'; S.goalsTab='goals'; render(); window.scrollTo(0,0); }
      else if(id==='mentor'){ S.view='mentor'; S.mentee=null; render(); window.scrollTo(0,0); }
      else if(id==='aboutme'){ S.view='aboutme'; render(); window.scrollTo(0,0); }
      else if(id==='mycontract'){ openMyContract_(); }
      else if(id==='library'){ S.view='library'; S.libBook=null; libLoad_(); render(); }
      else if(id==='guestreg' || id==='guestlogin'){ gpLeaveGuest_(id==='guestreg'); }
      else if(id==='ywamgp'){ S.view='ywamgp'; S.person=null; render(); window.scrollTo(0,0); }
      else if(id==='bdhub' || id==='gpover'){ bdOpen_('bdover'); }
      else if(id==='tasks'){ if(gpTasksApp_()){ S.view='tasks'; render(); window.scrollTo(0,0); } else gptOpenPage_('week'); }
      else if(id==='openapp'){ renderMenu(); location.href='teams.html'; }
      else if(id==='applogout'){ logout(); }
      else if(id==='mytasks'){ gptOpenPage_('week'); }
      else if(id==='calendar' || id==='caltasks'){ S.view='calendar'; S.cal=null; S.calFrom=null; render(); window.scrollTo(0,0); }
      else if(id==='bible'){ bibOpen_(); }
      else if(id==='prayer'){ S.view='prayer'; S.pr=null; render(); window.scrollTo(0,0); }
      else if(id==='fast'){ icpOpen_('fast'); }
      else if(id==='shunt'){ shOpen_('menu'); }
      else if(id==='dtscoach'){ S.view='dtscoach'; S.dtc=null; S.dtcEd=null; S.dtcUi={ tab:'teams' }; render(); window.scrollTo(0,0); }
      else if(id==='coachcall'){ renderMenu(); callOpen_('week'); }   // a voice call with the coach about the week (48-call.js)
      else if(id==='mediastory'){ renderMenu(); mdStoryOpen_(); }   // a story, or a day to film, for GP Media (76-media.js)
      else if(id==='teamshere'){ renderMenu(); teamsHereOpen_(); }
      else if(id==='appfix'){ renderMenu(); tdAskTechOpen_('app'); }   // something wrong in the app itself, for the admins (70-problems.js)
      else if(id==='asktech'){ renderMenu(); tdAskTechOpen_(); }   // a work request for Technical: a GP Task asked of it (31-today.js)
      else if(id==='khmer'){ khOpen_(); }
      else if(id==='p360'){ S.p3From=''; S.view='p360'; S.p3Sub='home'; S.p3=null; render(); window.scrollTo(0,0); }
      else if(id==='jobs'){ jpOpen_('plan'); }
      else if(id==='tests'){ S.tests.mc=null; testsOpen_('home'); }
      else if(id==='uofn'){ uoOpen_('menu'); }
      else if(id==='wins'){ twOpenPage_(); }
      else if(id==='recap'){ recapOpen_(); }
      else if(id==='yeargoals'){ ygOpen_('week'); }
      else if(id==='collab'){ clbOpen_(); }
      else if(id==='chat'){ chtT_().viaList=false; chtOpen_(''); }
      else if(id==='beta'){ S.view='beta'; render(); window.scrollTo(0,0); }
      else if(id==='health'){ S.view='health'; render(); window.scrollTo(0,0); }
      else if(id==='evqr'){ evOpenMine_(); }   // my invite QR (47-invite.js)
      else if(id==='finance' || id==='support'){ mfOpen_(id==='support' ? 'support' : 'home'); }
      else if(id==='kmreview'){ S.view='kmreview'; S.kmr=null; S.kmrErr=''; render(); window.scrollTo(0,0); }
      else if(id==='boardlogout'){ if(S.student) gpStudentLeave_(false); else boardLeave_(false); }
      else if(id==='stuportal'){ gpStudentLeave_(true); }
      else if(id==='stuexit'){ stuPreviewExit_(); }
      else if(id==='students'){ S.view='students'; S.stuList=null; render(); window.scrollTo(0,0); }
      else if(id==='profile'){ S.view='profile'; render(); }
      else if(id==='admin'){ S.view='admin'; render(); }
      else if(id==='hr'){ S.view='hr'; S.hrSub='home'; render(); }
      else if(id==='hosp'){ S.view='hosp'; render(); }
      else if(id==='sched'){ schedOpen_('kitchen', false, 'home'); }
      else if(id==='worship'){ wsOpen_(null); }
      else if(id==='cnrota'){ rotaOpenPage_('cn'); }
      else if(id==='localout'){ loOpen_(); }
      else if(id==='cninv'){ cniOpen_(); }
      else if(id==='qreport'){ renderMenu(); qrOpen_({ from:S.view }); }
      else if(id==='adminoffice'){ renderMenu(); aoOpen_(); }
      else if(id==='portal'){ renderMenu(); window.open('portal.html', '_blank', 'noopener'); }
      else if(id==='portalapp'){ renderMenu(); gpPortalAppOpen_(); }
      else renderMenu();
    };
  });
}

/* One collapsible row of the Base accordion. `bodyHtml` is only asked for —
   and only lands in the DOM — while the row is open, matching the mockup's
   sc-if; a closed row costs nothing but its own head line. */
var ACC_CHEVRON = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>';
function accRowHtml(bucketName, id, title, summaryClosed, bodyFn){
  var open = !!S[bucketName][id];
  return '<div class="accRow'+(open?' open':'')+'">'+
    '<button class="accHead" data-acc="'+id+'" data-accbucket="'+bucketName+'">'+
      '<span><div class="accTitle">'+title+'</div><div class="accSummary">'+
        (open?esc(t('Tap to collapse')):summaryClosed)+'</div></span>'+
      '<span class="accChevron" style="transform:rotate('+(open?'180deg':'0deg')+')">'+ACC_CHEVRON+'</span>'+
    '</button>'+
    (open ? '<div class="accBody">'+bodyFn()+'</div>' : '')+
  '</div>';
}

/* The same Base Health figures the Health tab shows (loneliness, clarity,
   habits…), reachable from Base too, on its own period — This Week, a
   quarter, or the whole year — independent of whatever the Health tab's own
   picker is set to. */
var BASE_HEALTH_PERIODS = ['week','q1','q2','q3','q4','year'];
function baseHealthPeriodLabel(id){
  return id==='week' ? t('This Week') : id==='year' ? t('Year (YTD)') : 'Q'+id.slice(1);
}
function baseHealthAccHtml(){
  var period = S.baseHealthPeriod || 'week';
  var R = baseR(); // Year (YTD) is a chip on the year already loaded — no year picker here, unlike the Health tab's
  var ids = [S.me.campus];
  var wk = thisWeek();
  /* Its own block, same as the mockup, so every row can carry a real ▲/▼ —
     against last week, or the previous quarter. Q1 and Year have nothing
     before them to compare to, same as the mockup's own period chips. */
  var rows, score, prevRows;
  if(period==='year'){
    rows = R.surveyRows(ids); score = R.healthScore(ids); prevRows = null;
  } else if(period==='week'){
    rows = R.surveyRows(ids, wk); score = R.healthScore(ids, wk);
    prevRows = R.surveyRows(ids, wk-1);
  } else {
    var q = Number(period.slice(1))-1;
    rows = R.surveyRows(ids, undefined, q); score = R.healthScore(ids, undefined, q);
    prevRows = q>0 ? R.surveyRows(ids, undefined, q-1) : null;
  }
  var cr = (period==='week') ? R.checkinRate(ids, wk) : null;
  var summary = score===null ? t(period==='week' ? 'No check-ins yet this week.' : 'No check-ins yet.') :
    (cr && cr.total) ? gpT('Score {n}/10 · {pct}% checked in', {n:score.toFixed(1), pct:gpCheckinPct(cr.n,cr.total)})
      : gpT('Score {n}/10', {n:score.toFixed(1)});
  return accRowHtml('baseAcc', 'health', '🏠 '+esc(t('Base Health')), summary, function(){
    var b = '<div class="deptChips">'+BASE_HEALTH_PERIODS.map(function(id){
      return '<button class="deptChip'+(period===id?' on':'')+'" data-baseHealthPeriod="'+id+'">'+esc(baseHealthPeriodLabel(id))+'</button>';
    }).join('')+'</div>';
    b += hxBtnHtml_('base');
    [['lonely','Loneliness (avg, lower is better)', false],
     ['clarity','Clarity (avg)', true],
     ['growth','Personal growth (avg)', true],
     ['langHours','Language study (avg hrs)', true]
    ].forEach(function(q2){
      var v = rows.length ? R.avg(rows, q2[0]) : null;
      var pv = (prevRows && prevRows.length) ? R.avg(prevRows, q2[0]) : null;
      var tr = (v!==null && pv!==null) ? trendBadge(pctChange(pv,v), q2[2]) : '';
      var suffix = (q2[0]==='langHours') ? '' : '/10';
      b+='<div class="row"><span class="rowName">'+esc(t(q2[1]))+'</span>'+
        '<span class="rowVal">'+(v===null?'—':v.toFixed(1)+suffix)+tr+'</span></div>';
    });
    [['sharedFaith','Shared their faith', true],['sabbath','Took a sabbath', true],
     ['porn','Looked at porn', false],['oneOnOne','Had a one-on-one', true],
     ['exercise','Exercised 3+ days', true],['quietTime','Regular quiet time', true],
     ['debt','Have staff debt', false]
    ].forEach(function(q2){
      var p = rows.length ? R.pct(rows, q2[0]) : null;
      var pp = (prevRows && prevRows.length) ? R.pct(prevRows, q2[0]) : null;
      var tr = (p!==null && pp!==null) ? trendBadge(pctChange(pp,p), q2[2]) : '';
      b+='<div class="row"><span class="rowName">'+esc(t(q2[1]))+'</span>'+
        '<span class="rowVal">'+(p===null?'—':p+'%')+tr+'</span></div>';
    });
    return b+'<p class="hint">🔒 '+esc(t('Base figures are totals only — no names, and nobody sees an individual answer.'))+'</p>';
  });
}

/* One card per ministry under a department, every metric it tracks with its
   current figure and trend — the same raw ledger the Base tab's Department
   Explorer shows for any department, reusable here for a department leader's
   own page (My Ministry) so they don't have to leave it to check on the
   ministries they oversee. Read-only either way: nothing here is typed, it's
   all rolled up from what each ministry already logged. */
function deptMinistriesHtml_(dept, R, ids){
  var deps=getDepartments(S.me.campus);
  if(!deps[dept]) return '';
  var entries=(S.base && S.base.entries || {})[S.me.campus]||{};
  var b='';
  Object.keys(deps[dept]).forEach(function(min){
    b+='<div class="card"><div class="row" style="border-bottom:2px solid var(--ink)">'+
       '<span class="rowName" style="font-weight:700">'+(MIN_EMOJI[min]?MIN_EMOJI[min]+' ':'')+esc(t(min))+'</span><span></span></div>';
    deps[dept][min].forEach(function(metric){
      var mode=modeOf(metric);
      var mkey=dept+'|'+min+'|'+metric;
      var v=aggregate(entries[mkey], mode);
      var lbl=mode==='latest'?'now':(mode==='avg'?'avg':'YTD');
      var tr=R.trendFor(function(w){
        var en=entries[mkey];
        return (en && en[w]!==undefined && en[w]!==null && !isNaN(Number(en[w]))) ? Number(en[w]) : null;
      }, metric);
      b+='<div class="row drillable"'+gpDrillAttrs(metric, ids, dept, min)+'>'+
         '<span class="rowName">'+esc(t(metric))+' <span style="color:var(--faint);font-size:11px">'+lbl+'</span></span>'+
         '<span class="rowVal">'+fmt(v,metric)+tr+'</span></div>';
    });
    b+='</div>';
  });
  return b;
}

/* ==================== Who's here (Oct 2026, Uriah) ====================
   Everyone on campus tonight (getWhosHere): staff — dimmed, with "Off campus
   right now", when on leave or a trip today — then teams (their people as the
   leader listed them in the portal, photos loaded per team), students,
   volunteers, guests and speakers staying with SR Hospitality. */
var WHOS_LABEL={ team:['👥','Teams'], student:['🎓','Students'], volunteer:['🤝','Volunteers'], guest:['🧳','Guests'], speaker:['🎤','Speakers'] };
function whosAwayLabel_(a){ return a.type==='personal' ? t('On break') : a.type==='outside' ? t('Serving off campus') : t('Away'); }
function whosDates_(g){ return g.permanent ? t('Staying long-term') : g.to ? gpT('Until {date}',{date:fmtDateNice_(g.to)}) : ''; }
function fmtDateNice_(iso){ var d=new Date(String(iso).slice(0,10)+'T00:00:00'); return isNaN(d) ? String(iso||'') : d.toLocaleDateString(LANG==='km'?'km-KH':'en-GB', { day:'numeric', month:'short' }); }
function whosHereHtml_(){
  var W=S.whosHere;
  var h='<button class="linkbtn" id="whosBack" style="text-align:left;text-decoration:none;padding-left:0">← '+esc(S.whosFrom==='week' ? t('My Home') : t('Base'))+'</button>'+
    '<h2 style="margin:4px 0 2px">🏠 '+esc(t('Who’s here'))+'</h2>';
  if(!W) return h+'<div class="card"><p class="sub" style="margin:0">'+esc(t('Loading…'))+'</p></div>';
  var G=W.groups||{}, nOf=function(k){ return (G[k]||[]).reduce(function(a,g){ return a+g.count; },0); };
  h+='<p class="sub" style="margin:0 0 10px">'+esc(campusName(W.campus))+' · '+esc(gpT('tonight, {date}',{date:fmtDateNice_(W.date)}))+' · <b>'+esc(gpT('{n} people on campus',{n:W.count}))+'</b>'+
    (W.beds ? ' · '+esc(gpT('{filled} of {total} beds filled ({n}%)',{filled:W.beds.filled, total:W.beds.total, n:W.capacity})) : '')+'</p>';
  h+='<div class="whoChips"><span>👥 '+esc(t('Staff'))+' <b>'+W.staffHere+'</b></span>'+Object.keys(WHOS_LABEL).filter(function(k){ return nOf(k); }).map(function(k){
    return '<span>'+WHOS_LABEL[k][0]+' '+esc(t(WHOS_LABEL[k][1]))+' <b>'+nOf(k)+'</b></span>'; }).join('')+'</div>';
  /* staff: here first, then away — dimmed */
  var people=(W.staff||[]).map(function(x){ var p=personOf(x.id); return p ? { p:p, away:x.away } : null; }).filter(Boolean)
    .sort(function(a,b){ return (a.away?1:0)-(b.away?1:0) || (a.p.name<b.p.name?-1:1); });
  h+='<h3>👥 '+esc(t('Staff'))+' <small>· '+esc(gpT('{n} here',{n:W.staffHere}))+(W.staffAway?' · '+esc(gpT('{n} off campus',{n:W.staffAway})):'')+'</small></h3>'+
    '<div class="whoGrid">'+people.map(function(x){
      return '<div class="whoTile'+(x.away?' away':'')+'">'+avatarHtml(x.p,'md')+'<div class="whoName">'+esc(x.p.name)+'</div>'+
        (x.away ? '<div class="whoAway">'+esc(t('Off campus right now'))+'<br>'+esc(whosAwayLabel_(x.away))+'</div>' : '<div class="whoMeta">'+esc(t(x.p.ministry||x.p.dept||''))+'</div>')+'</div>';
    }).join('')+'</div>'+
    (W.srMin ? '<p class="sub" id="whoSrMin" style="margin:6px 0 0">'+esc(gpT('Not counted: the SR Ministries (Sry Noi, LTN, Ponlork Hope) · {n} staff',{n:W.srMin}))+'</p>' : '')+
    (W.minStaff ? '<p class="sub" id="whoMinStaff" style="margin:6px 0 0">'+esc(gpT('Not counted: ministry staff, who serve off the base · {n} staff',{n:W.minStaff}))+'</p>' : '');
  /* teams */
  (G.team||[]).forEach(function(g, i){
    if(!i) h+='<h3>👥 '+esc(t('Teams'))+' <small>· '+nOf('team')+'</small></h3>';
    var ph=(S.whosPhotos||{})[g.candidateId]||{};
    h+='<div class="card whoTeam"><div class="rowName"><b>'+esc(g.name)+'</b> <span class="pmeta">· '+esc(gpT('{n} people',{n:g.count}))+(whosDates_(g)?' · '+esc(whosDates_(g)):'')+'</span></div>'+
      '<div class="whoGrid small">'+g.people.map(function(p){
        return '<div class="whoTile">'+avatarHtml({ name:p.name, photo: ph[p.key] ? 'data:image/jpeg;base64,'+ph[p.key] : '' },'md')+'<div class="whoName">'+esc(p.name)+'</div>'+
          (p.role==='leader' || p.role==='co' ? '<div class="whoMeta">'+esc(t('Leader'))+'</div>' : '')+'</div>';
      }).join('')+(g.people.length<g.count ? '<div class="whoTile more"><div class="avatar md ph">+'+(g.count-g.people.length)+'</div><div class="whoName">'+esc(t('not named yet'))+'</div></div>' : '')+'</div></div>';
  });
  /* students, volunteers, guests, speakers */
  ['student','volunteer','guest','speaker'].forEach(function(k){
    var list=G[k]||[]; if(!list.length) return;
    h+='<h3>'+WHOS_LABEL[k][0]+' '+esc(t(WHOS_LABEL[k][1]))+' <small>· '+nOf(k)+'</small></h3><div class="card">';
    list.forEach(function(g){
      var names=g.names.length ? g.names : [g.name];
      h+='<div class="whoRow"><div class="whoChipsNames">'+names.map(function(n){ return '<span class="whoPerson">'+avatarHtml({name:n},'sm')+esc(n)+'</span>'; }).join('')+
        (g.count>names.length ? '<span class="whoPerson more">+'+(g.count-names.length)+'</span>' : '')+'</div>'+
        '<div class="pmeta">'+(g.names.length && g.name && names.indexOf(g.name)===-1 ? esc(g.name)+' · ' : '')+esc(whosDates_(g))+'</div></div>';
    });
    h+='</div>';
  });
  if(!nOf('team') && !nOf('student') && !nOf('volunteer') && !nOf('guest') && !nOf('speaker'))
    h+='<p class="hint">'+esc(t('Nobody is booked with SR Hospitality tonight.'))+'</p>';
  return h;
}
/* ---------- 🌏 Guests (Dec 2026, Uriah: "a function where I can just see teams on campus … their names and pictures", then "change it to Guests … teams,
   schools, and any guests from the portal who are staying with us or coming up … with their photos and names") ----------
   Everyone with us tonight, then everyone arriving in the next 30 days (api.js getGuests; faces a card at a time, guestPhotos): a card each, a big photo and a
   name for everyone, a tap makes a photo bigger. All · Teams · Schools · Guests. All · Siem Reap · Poipet on top (Andrew, the same day), opening on my
   campus (S.thAt): of the other campus only its outreach teams. Hospitality can add a missing face (📷). ☰ → Guests, and an app on My Home. */
var TOC_TX={ title:{en:'Guests',km:'ភ្ញៀវ'}, sum:{en:'{n} people with us tonight',km:'{n} នាក់នៅជាមួយយើងយប់នេះ'}, now:{en:'With us now',km:'នៅជាមួយយើងឥឡូវ'}, coming:{en:'Coming in the next 30 days',km:'មកដល់ក្នុង ៣០ ថ្ងៃខាងមុខ'},
  none:{en:'Nobody is staying with us tonight.',km:'យប់នេះគ្មានអ្នកស្នាក់នៅជាមួយយើងទេ។'}, noneC:{en:'Nobody is coming in the next 30 days yet.',km:'មិនទាន់មានអ្នកមកក្នុង ៣០ ថ្ងៃខាងមុខទេ។'}, until:{en:'Here until {d}',km:'នៅទីនេះរហូតដល់ {d}'}, stays:{en:'Staying with us',km:'ស្នាក់នៅជាមួយយើង'}, arr:{en:'{a} – {b}',km:'{a} – {b}'}, inD:{en:'in {n} days',km:'ក្នុង {n} ថ្ងៃទៀត'}, tom:{en:'tomorrow',km:'ថ្ងៃស្អែក'},
  ppl:{en:'{n} people',km:'{n} នាក់'}, leader:{en:'Leader',km:'អ្នកដឹកនាំ'}, unnamed:{en:'not named yet',km:'មិនទាន់មានឈ្មោះ'}, close:{en:'Close',km:'បិទ'}, maybe:{en:'Not confirmed yet',km:'មិនទាន់បញ្ជាក់'}, fail:{en:'Could not load this. Pull down to try again.',km:'មិនអាចផ្ទុកបានទេ។ ទាញចុះដើម្បីព្យាយាមម្តងទៀត។'},
  all:{en:'All',km:'ទាំងអស់'}, team:{en:'Teams',km:'ក្រុម'}, school:{en:'Schools',km:'សាលា'}, guest:{en:'Guests',km:'ភ្ញៀវ'}, k_team:{en:'Team',km:'ក្រុម'}, k_school:{en:'School',km:'សាលា'}, k_guest:{en:'Guest',km:'ភ្ញៀវ'}, k_speaker:{en:'Speaker',km:'អ្នកបង្រៀន'}, k_volunteer:{en:'Volunteer',km:'អ្នកស្ម័គ្រចិត្ត'},
  add:{en:'Add a photo of {n}',km:'បន្ថែមរូបថតរបស់ {n}'}, addH:{en:'Tap a face with 📷 to add a photo.',km:'ចុចលើមុខដែលមាន 📷 ដើម្បីបន្ថែមរូបថត។'}, badPh:{en:'That photo could not be saved. Try another one.',km:'មិនអាចរក្សាទុករូបថតនោះបានទេ។ សូមសាករូបផ្សេង។'}, both:{en:'All',km:'ទាំងអស់'}, farH:{en:'Of the other campus you see its outreach teams.',km:'សម្រាប់មូលដ្ឋានផ្សេង អ្នកឃើញតែក្រុមបេសកកម្មប៉ុណ្ណោះ។'}, dflt:{en:'Outreach teams on campus',km:'ក្រុមបេសកកម្មនៅលើមូលដ្ឋាន'} };
function toc_(k, v){ var x=TOC_TX[k], s=LANG==='km' ? x.km : x.en; Object.keys(v||{}).forEach(function(i){ s=s.split('{'+i+'}').join(v[i]); }); return s; }
function teamsHereOpen_(){ S.view='teamshere'; S.person=null; S.mentee=null; S.thBig=null; S.thAt=''; S.guests=S.guests||{ f:'all', d:null, ph:{} }; S.guests.want=true; render(); window.scrollTo(0,0); }
function thAt_(){ return S.thAt || ((S.me && S.me.campus)==='poipet' ? 'poipet' : 'siemreap'); }
function thCampus_(c){ return CAMPUSES.filter(function(x){ return x.id===c; }).map(function(x){ return t(x.short); })[0]||''; }
function guKind_(g){ return g.kind==='team' || g.kind==='school' ? g.kind : 'guest'; }
function guCardHtml_(g, gi){
  var G=S.guests, ph=G.ph[g.key]||{}, days=Math.round((new Date(g.from+'T12:00:00')-new Date(G.d.date+'T12:00:00'))/864e5),
    when=g.here ? (g.to ? toc_('until', { d:fmtDateNice_(g.to) }) : toc_('stays')) : (g.to ? toc_('arr', { a:fmtDateNice_(g.from), b:fmtDateNice_(g.to) }) : fmtDateNice_(g.from))+' · '+(days===1 ? toc_('tom') : toc_('inD', { n:days }));
  return '<section class="card thTeam" data-thteam="'+esc(g.name)+'" data-guk="'+guKind_(g)+'"><div class="guTop"><h3>'+esc(g.name)+'</h3><span class="guTag gu-'+esc(g.kind)+'">'+esc(toc_('k_'+g.kind))+'</span></div><p class="sub">'+(thAt_()==='all' ? '<span class="toCampus '+(g.campus==='poipet'?'pp':'sr')+'">'+esc(thCampus_(g.campus))+'</span> ' : '')+esc((g.count>1 ? toc_('ppl', { n:g.count })+' · ' : '')+when)+(g.maybe ? ' · <em>'+esc(toc_('maybe'))+'</em>' : '')+'</p>'+(g.far && !g.here ? '</section>' : '<div class="thGrid">'+
    g.people.map(function(p, i){
      var im=ph[p.key] ? 'data:image/jpeg;base64,'+ph[p.key] : '', add=!im && G.d.canPhoto && !g.far && g.key && G.got && G.got[g.key], face=im ? '<img src="'+im+'" alt="">' : '<span class="thIni" aria-hidden="true">'+esc(initials(p.name))+'</span>'+(add ? '<i class="guCam" aria-hidden="true">📷</i>' : ''),
        rest='<span class="thPh">'+face+'</span><b>'+esc(p.name)+'</b>'+(p.role==='leader' || p.role==='co' ? '<small>'+esc(toc_('leader'))+'</small>' : '');
      return im ? '<button class="thP" data-thbig="'+gi+'|'+i+'">'+rest+'</button>' : add ? '<label class="thP" aria-label="'+esc(toc_('add', { n:p.name }))+'">'+rest+'<input type="file" accept="image/*" data-guph="'+gi+'|'+i+'" hidden></label>' : '<div class="thP">'+rest+'</div>'; }).join('')+
    (g.people.length<g.count ? '<div class="thP"><span class="thPh"><span class="thIni">+'+(g.count-g.people.length)+'</span></span><b>'+esc(toc_('unnamed'))+'</b></div>' : '')+'</div></section>');
}
function teamsHereHtml_(){
  var G=S.guests||(S.guests={ f:'all', d:null, ph:{} }), D=G.d, at=thAt_(), h='<div id="thPage"><button class="linkbtn" id="thBack" style="text-align:left;text-decoration:none;padding-left:0">← '+esc(t('My Home'))+'</button><h2 style="margin:4px 0 2px">🌏 '+esc(toc_('title'))+'</h2>'+
    '<div class="campusSeg thSeg" id="thSeg" role="group">'+[['all',toc_('both')],['siemreap',thCampus_('siemreap')],['poipet',thCampus_('poipet')]].map(function(x){ return '<button class="campusBtn'+(at===x[0]?' on':'')+'" data-that="'+x[0]+'" aria-pressed="'+(at===x[0])+'">'+esc(x[1])+'</button>'; }).join('')+'</div>';
  if(!D) return h+'<div class="card"><p class="sub" style="margin:0">'+esc(G.err ? toc_('fail') : t('Loading…'))+'</p></div></div>';
  var L=D.list, V=L.filter(function(g){ return at==='all' || g.campus===at; }), n=V.reduce(function(a, g){ return a+(g.here ? g.count : 0); }, 0), kinds=['team','school','guest'].filter(function(k){ return V.some(function(g){ return guKind_(g)===k; }); });
  if(G.f!=='all' && kinds.indexOf(G.f)<0) G.f='all';
  h+='<p class="sub" style="margin:0 0 12px">'+(n ? '<b>'+esc(toc_('sum', { n:n }))+'</b>' : '')+(at===D.campus ? '' : (n ? ' · ' : '')+esc(toc_('farH')))+'</p>';
  if(kinds.length>1) h+='<div class="catChips" id="guSeg" role="group">'+['all'].concat(kinds).map(function(k){ return '<button class="catChip'+(G.f===k?' on':'')+'" data-guf="'+k+'" aria-pressed="'+(G.f===k)+'">'+esc(toc_(k))+(k==='all' ? '' : ' · '+V.filter(function(g){ return guKind_(g)===k; }).length)+'</button>'; }).join('')+'</div>';
  [[true,'now','none'],[false,'coming','noneC']].forEach(function(p){ var l=L.map(function(g, i){ return [g, i]; }).filter(function(x){ return V.indexOf(x[0])>-1 && x[0].here===p[0] && (G.f==='all' || guKind_(x[0])===G.f); });
    h+='<h3 class="guH">'+esc(toc_(p[1]))+'</h3>'+(l.length ? '<div id="gu'+(p[0]?'Now':'Coming')+'">'+l.map(function(x){ return guCardHtml_(x[0], x[1]); }).join('')+'</div>' : '<p class="hint" id="'+(p[0]?'thNone':'guNoneC')+'">'+esc(toc_(p[2]))+'</p>'); });
  if(D.canPhoto && V.some(function(g){ return !g.far && G.got && G.got[g.key] && g.people.some(function(q){ return !(G.ph[g.key]||{})[q.key]; }); })) h+='<p class="hint">'+esc(toc_('addH'))+'</p>';
  var B=S.thBig && S.thBig.split('|'), bg=B && L[B[0]], bp=bg && bg.people[B[1]], bi=bp && (G.ph[bg.key]||{})[bp.key];
  if(bi) h+='<div class="thBig" id="thBig" role="dialog" aria-label="'+esc(bp.name)+'"><img src="data:image/jpeg;base64,'+bi+'" alt=""><b>'+esc(bp.name)+'</b><span>'+esc(bg.name)+'</span><button class="btn ghost" id="thBigX">'+esc(toc_('close'))+'</button></div>';
  return h+'</div>';
}
function guLoad_(){   // who is here and coming, once an opening; then the faces, two cards at a time
  var G=S.guests, here=function(){ if(S.view==='teamshere') render(); }; if(!G || G.busy) return;
  if(!G.d || G.want){ G.want=false; G.busy=true; run('getGuests',[S.auth.user,S.auth.pin],function(d){ G.busy=false; if(d && d.ok){ G.d=d; G.err=false; G.got={}; } else G.err=true; here(); },function(){ G.busy=false; G.err=true; if(!G.d) here(); }); return; }
  G.got=G.got||{}; G.on=G.on||0;
  G.d.list.forEach(function(g){ if(!g.key || G.got[g.key]!==undefined || G.on>=2 || !g.people.length) return; G.on++; G.got[g.key]=0;
    run('guestPhotos',[S.auth.user,S.auth.pin,g.key],function(d){ G.on--; G.got[g.key]=1; if(d && d.ok) G.ph[g.key]=d.photos||{}; here(); if(S.view!=='teamshere') return; },function(){ G.on--; }); });
}
function bindTeamsHere_(){
  var G=S.guests; if(!G.err || G.want) guLoad_(); var b=document.getElementById('thBack'); if(b) b.onclick=function(){ gpTap(); S.view='week'; render(); window.scrollTo(0,0); };
  document.querySelectorAll('[data-guf]').forEach(function(e){ e.onclick=function(){ gpTap(); G.f=e.getAttribute('data-guf'); render(); }; });
  document.querySelectorAll('[data-thbig]').forEach(function(e){ e.onclick=function(){ gpTap(); S.thBig=e.getAttribute('data-thbig'); render(); }; });
  document.querySelectorAll('[data-guph]').forEach(function(e){ e.onchange=function(){ var f=e.files && e.files[0], k=e.getAttribute('data-guph').split('|'), g=G.d.list[k[0]], p=g && g.people[k[1]]; if(!f || !p || S.busy) return;
    schShrink_(f, 480, function(b64){ S.busy=true; run('guestPhotoSave',[S.auth.user,S.auth.pin,g.key,p.key,b64],function(d){ S.busy=false; if(d && d.ok){ G.ph[g.key]=d.photos||{}; showMsg(t('Saved')); } else showMsg(toc_('badPh')); render(); },function(){ S.busy=false; showMsg(t('No connection — try again when you are online.')); }); }); }; });
  document.querySelectorAll('[data-that]').forEach(function(e){ e.onclick=function(){ gpTap(); S.thAt=e.getAttribute('data-that'); S.thBig=null; render(); }; });
  var g=document.getElementById('thBig'); if(g) g.onclick=function(){ S.thBig=null; render(); };
}
/* A short phone copy of a few answers that change slowly (Dec 2026, Uriah: "our Netlify credits are burning too fast"):
   who's here and Coming up were asked on every open of the app. gp-keep = {key: {u, at, d}}, one person's at a time,
   read only while fresher than its limit; a pull to refresh drops them (refreshAll). */
var GP_KEEP_WHO_MS=30*60*1000, GP_KEEP_CAL_MS=2*3600*1000;
function gpKeepAll_(){ try { var o=JSON.parse(lsGet('gp-keep')||'{}'); return (o && typeof o==='object' && !Array.isArray(o)) ? o : {}; } catch(e){ return {}; } }
function gpKeep_(key, ms){
  var e=gpKeepAll_()[key], u=(S.auth && S.auth.user) || '', now=Date.now();
  return (e && e.u===u && u && e.at<=now && now-e.at<ms) ? e : null;
}
function gpKeepPut_(key, d){
  var o=gpKeepAll_(), u=(S.auth && S.auth.user) || ''; if(!u) return;
  Object.keys(o).forEach(function(k){ if(o[k].u!==u) delete o[k]; });   // another person's copies go
  o[key]={ u:u, at:Date.now(), d:d };
  var txt=JSON.stringify(o); if(txt.length>600000){ o={}; o[key]={ u:u, at:Date.now(), d:d }; txt=JSON.stringify(o); }
  if(txt.length<=600000) lsSet('gp-keep', txt);
}
function gpKeepDrop_(prefix){
  var o=gpKeepAll_(), n=0; Object.keys(o).forEach(function(k){ if(k.indexOf(prefix)===0){ delete o[k]; n++; } });
  if(n) lsSet('gp-keep', JSON.stringify(o));
}
function whosHereLoad_(force){
  /* kept per the campus asked for (S.whosFor), not the campus answered: someone with no campus
     set is answered for the default one, and comparing with that would ask — and re-render — forever */
  var c=S.me.campus||'';
  if(!force && !(S.whosHere && S.whosFor===c)){ var kept=gpKeep_('who:'+c, GP_KEEP_WHO_MS); if(kept){ S.whosHere=kept.d; S.whosFor=c; S.whosAt=kept.at; } }
  if(S.whosLoading || (!force && S.whosFor===c && Date.now()-(S.whosAt||0)<GP_KEEP_WHO_MS)) return;   // asked lately — answered or not
  S.whosLoading=true;
  run('getWhosHere',[S.auth.user,S.auth.pin,S.me.campus],function(d){
    S.whosLoading=false; S.whosFor=c; S.whosAt=Date.now();
    if(d && d.ok){ S.whosHere=d; gpKeepPut_('who:'+c, d); if(S.view==='base' || S.view==='whoshere' || S.view==='teamshere' || S.view==='week') render(); }
    else S.whosAt=Date.now()-GP_KEEP_WHO_MS+2*60*1000;   // no answer: try again in two minutes, not at every redraw
  },function(){ S.whosLoading=false; S.whosFor=c; S.whosAt=Date.now()-GP_KEEP_WHO_MS+2*60*1000; });
}
/* team photos: one call per team, once */
function whosTeamPhotosLoad_(list){
  var W=S.whosHere; if(!W && !list) return;
  S.whosPhotos=S.whosPhotos||{};
  (list || (W.groups||{}).team||[]).forEach(function(g){
    if(!g.candidateId || S.whosPhotos[g.candidateId]) return;
    S.whosPhotos[g.candidateId]={};
    run('whosHereTeamPhotos',[S.auth.user,S.auth.pin,g.candidateId],function(d){ (S.whosGot=S.whosGot||{})[g.candidateId]=1; if(d && d.ok){ S.whosPhotos[g.candidateId]=d.photos||{}; if(S.view==='whoshere' || S.view==='teamshere') render(); } });
  });
}
/* Base is about the people (Dec 2026, Uriah: "a lot of numbers like the Salvations and outreach teams … I think they're the old numbers …
   most of that's not necessary … I do like seeing how many staff, campus, ministry, countries"): the staff, what kind and from where, who is
   on campus, this week's check-ins and the health score, then the teams staying with us. The year's roll-ups by department are still drawn for the
   Advisory Board, and one tap away for Campus Leadership and admins (S.baseFull). */
function baseFull_(){ return !!(S.board || S.guest || S.baseFull || lsGet('gp-base-full')); }
function baseLeads_(){ return !!(S.me && (S.me.isAdmin || S.me.dept===BL_DEPT)); }
var BSN_TX={ see:{en:'See the year’s numbers by ministry',km:'មើលតួលេខប្រចាំឆ្នាំតាមកិច្ចការបម្រើ'}, hide:{en:'Hide the year’s numbers',km:'លាក់តួលេខប្រចាំឆ្នាំ'}, faces:{en:'See their names and photos',km:'មើលឈ្មោះ និងរូបថតរបស់ពួកគេ'} };
function bsn_(k){ var x=BSN_TX[k]; return LANG==='km' ? x.km : x.en; }
function baseTeamsHtml_(){   // the teams staying tonight, a line each
  var W=S.whosHere && S.whosFor===(S.me.campus||'') ? S.whosHere : null, L=W ? ((W.groups||{}).team||[]) : [];
  if(S.board || S.guest || !L.length) return '';
  return '<div class="card" id="baseTeams"><b>🌏 '+esc(toc_('dflt'))+'</b>'+L.map(function(g){ return '<div class="whoRow"><b>'+esc(g.name)+'</b><div class="pmeta">'+esc(toc_('ppl', { n:g.count })+(g.to ? ' · '+toc_('until', { d:fmtDateNice_(g.to) }) : ''))+'</div></div>'; }).join('')+
    '<button class="btn ghost" id="baseTeamsGo">'+esc(bsn_('faces'))+' ›</button></div>'; }
function baseHtml(){
  var wk=thisWeek();
  var ids=[S.me.campus];
  var R=baseR();
  var LD=LD_DEPT, CS=CS_DEPT;

  /* The name-and-face greeting used to open here, but Base is ministry stats,
     not a personal page — it now lives on My Home's own hero instead. */
  var h='';

  /* Asked once of the people who have not answered: these two are the only facts
     the base counts people by, so an unanswered one is a hole in the very figures
     underneath it. */
  if(!S.guest && (!S.me.staffType || !S.me.country)){
    h+='<div class="banner">'+esc(t('Say what kind of staff you are and where you are from — it is what these numbers count.'))+
       ' <button class="linkbtn inline" id="goProfileMix">'+esc(t('Add it to my profile'))+'</button></div>';
  }

  if(!S.base){
    return h+'<div class="card"><p class="sub" style="margin:0">'+esc(t('Loading your base…'))+'</p></div>';
  }

  /* --- the hero: who we are, then what happened --- */
  var staff=R.totalStaff(ids);
  h+='<div class="hero"><div class="heroLabel">'+esc(t(campusName(S.me.campus)).toUpperCase())+' · '+esc(t('WEEK'))+' '+wk+'</div>'+
     '<div class="heroNum"'+(staff===null?'':' data-count="'+staff+'"')+'>'+(staff===null?'—':'0')+'</div>'+
     '<div class="heroLabel" style="letter-spacing:2px">'+esc(t('STAFF'))+'</div>';
  /* The headline counts everyone here. This is the same people split by what kind
     of staff they are and where they are from — one function, shared with the
     dashboard, so the base is never described two ways. */
  h+=gpStaffMixHtml(R.staffBreakdown(ids));
  /* Who's on campus right now — staff here plus everyone SR Hospitality has staying tonight */
  if(!S.guest && !S.board){
    var W=S.whosHere && S.whosFor===(S.me.campus||'') ? S.whosHere : null;
    h+='<button class="heroRow" id="goWhosHere">'+gpRingHtml(W && (W.staffHere+W.staffAway) ? Math.round(W.staffHere/(W.staffHere+W.staffAway)*100) : 0, 'sm', t('On campus now'))+
       '<div class="heroTrend">🏠 '+esc(t('On campus now'))+' <b class="heroFig">'+(W ? W.count : '—')+'</b>'+
         (W && W.capacity!=null ? ' <span class="whoCap">· '+esc(gpT('{n}% full',{n:W.capacity}))+'</span>' : '')+
       '<span class="heroSubtext" style="display:block">'+esc(t('Tap to see who’s here'))+' ›</span></div></button>';
  }
  var cr=R.checkinRate(ids, wk);
  if(cr.total && cr.total>0){
    var crp = gpCheckinPct(cr.n, cr.total);
    h+='<div class="heroRow">'+gpRingHtml(crp, 'sm', t('Checked in this week'))+
       '<div class="heroTrend">'+esc(t('Checked in this week'))+' <b class="heroFig">'+cr.n+'</b> / '+cr.total+
       ' · '+crp+'%</div></div>';
  }
  var hs=R.healthScore(ids);
  if(hs!==null){
    h+='<div class="heroRow">'+gpRingHtml(Math.round(hs*10), 'sm', t('Staff Health Score'))+
       '<div class="heroTrend">'+esc(t('Staff Health Score'))+' <b class="heroFig">'+hs.toFixed(1)+'</b>/10 '+
       R.trendFor(function(w){return R.healthScore(ids,w);}, null)+'</div></div>';
  }
  if(!baseFull_()) return h+'</div>'+baseTeamsHtml_()+(baseLeads_() ? '<button class="linkbtn" id="baseFullGo">'+esc(bsn_('see'))+' ›</button>' : '');
  h+='<div class="heroSub"><div class="heroSubRow drillable"'+gpDrillAttrs('Salvations', ids)+'>'+
     '<span class="heroSubLabel">'+esc(t('SALVATIONS — YTD'))+'</span>'+
     '<span class="heroSubNum">'+fmt(R.headlineFor(ids,'Salvations'))+'</span></div>'+
     '<div class="heroQ">';
  for(var q=0;q<4;q++){
    h+='<span class="drillable"'+gpDrillAttrs('Salvations', ids, null, null, q)+'>Q'+(q+1)+
       ' <b>'+fmt(R.headlineFor(ids,'Salvations',q))+'</b></span>';
  }
  h+='</div></div></div>';

  /* --- everything else, one collapsible accordion (the redesign mockup's
     Base tab): landing here shows what changed, not every figure the base
     tracks. Summaries are computed either way — they're what a closed row
     shows — only each row's full body is built lazily, on open. */
  h+=baseTeamsHtml_()+(S.baseFull ? '<button class="linkbtn" id="baseFullGo">'+esc(bsn_('hide'))+'</button>' : '');
  var bd=R.salvByDept(ids);
  var myDept=S.me.dept==='Base Director' ? 'Campus Leadership' : S.me.dept;
  h+='<div class="accCard">';

  h+=accRowHtml('baseAcc', 'salv', '🙌 '+esc(t('Salvations by Department')),
    gpT('{n} YTD across {d} departments', {n:fmt(R.headlineFor(ids,'Salvations')), d:Object.keys(bd).length}),
    function(){
      var b='<div class="card">';
      Object.keys(bd).forEach(function(d){
        var isMine=(d===myDept);
        b+='<div class="row drillable"'+gpDrillAttrs('Salvations', ids, d)+'>'+
           '<span class="rowName">'+(MIN_EMOJI[d]?MIN_EMOJI[d]+' ':'')+esc(t(d))+
           (isMine?' <span class="chip blue" style="padding:1px 8px;font-size:11px">'+esc(t('yours'))+'</span>':'')+
           '</span><span class="'+(isMine?'pctSm':'rowVal')+'">'+fmt(bd[d])+'</span></div>';
      });
      return b+'</div>';
    });

  h+=accRowHtml('baseAcc', 'ld', '🌱 '+esc(t('Leadership Development Schools')),
    gpT(R.ldSchools(ids)===1 ? '{s} school running · {n} enrolled' : '{s} schools running · {n} enrolled', {s:fmt(R.ldSchools(ids)), n:fmt(R.ldStudents(ids))}),
    function(){
      return '<div class="grid">'+
        bstat('Schools', R.ldSchools(ids))+
        bstat('Students Enrolled', R.ldStudents(ids), null, '', gpDrillAttrs('Students Enrolled', ids, LD))+
        bstat('Students Graduated', R.ldGraduates(ids), null,
          R.trendFor(function(w){return R.ministryRollupWeek(ids, LD, LD_SCHOOL_MINISTRIES, 'Students Graduated', w);}, 'Students Graduated'),
          gpDrillAttrs('Students Graduated', ids, LD))+
        bstat('Potential Staff', R.ministryRollup(ids, LD, LD_SCHOOL_MINISTRIES, 'Potential Staff'), null, '',
          gpDrillAttrs('Potential Staff', ids, LD))+
        '</div>'+
        bquarters('Students Enrolled', function(q){ return R.ldStudents(ids,q); },
          function(q){ return gpDrillAttrs('Students Enrolled', ids, LD, null, q); });
    });

  /* Three of these open and three do not, and the line between them is whether a
     breakdown would ADD UP to the number above it — see the same note on the
     dashboard. Schools is a count of ministries reporting; Total Volunteer Hours
     is Σ(hours × volunteers). */
  h+=accRowHtml('baseAcc', 'cs', '📚 '+esc(t('Community Schools')),
    CS_SCHOOL_MINISTRIES.filter(function(m){ return ids.some(function(cid){ return !!(getDepartments(cid)['Community Service']||{})[m]; }); })
      .concat(YE_SCHOOL_MINISTRIES).map(function(m){ return esc(t(m)); }).join(' · '),
    function(){
      return '<div class="grid">'+
        bstat('Schools', R.communitySchools(ids))+
        bstat('Students Enrolled', R.communityStudents(ids), null, '',
          gpDrillGroupAttrs(['Students Enrolled','Youth Enrolled'], ids,
            CS_SCHOOL_MINISTRIES.concat(YE_SCHOOL_MINISTRIES), t('Community Schools')))+
        bstat('Students in Discipleship', R.communityDiscipled(ids), null, '',
          gpDrillGroupAttrs('Students in Discipleship', ids,
            CS_SCHOOL_MINISTRIES.concat(YE_SCHOOL_MINISTRIES), t('Community Schools')))+
        bstat('Students Supported Financially',
          R.ministryRollup(ids, CS, CS_SCHOOL_MINISTRIES, 'Students Supported Financially'), null, '',
          gpDrillAttrs('Students Supported Financially', ids, CS))+
        '</div>'+
        bquarters('Students Enrolled', function(q){ return R.communityStudents(ids,q); },
          function(q){ return gpDrillGroupAttrs(['Students Enrolled','Youth Enrolled'], ids,
            CS_SCHOOL_MINISTRIES.concat(YE_SCHOOL_MINISTRIES), t('Community Schools'), q); });
    });

  h+=accRowHtml('baseAcc', 'out', '🙌 '+esc(t('Outreach Teams')),
    gpT('{n} teams hosted · {m} people served', {n:fmt(R.outreachRollup(ids,'Teams Hosted')), m:fmt(R.headlineFor(ids,'People Served'))}),
    function(){
      return '<div class="grid">'+
        bstat('Teams Hosted', R.outreachRollup(ids,'Teams Hosted'), null,
          R.trendFor(function(w){return R.ministryRollupWeek(ids, CS, ['Outreach Teams'], 'Teams Hosted', w);}, 'Teams Hosted'),
          gpDrillAttrs('Teams Hosted', ids, CS, 'Outreach Teams'))+
        bstat('Volunteers Mobilized', R.outreachRollup(ids,'Volunteers Mobilized'), null, '',
          gpDrillAttrs('Volunteers Mobilized', ids, CS, 'Outreach Teams'))+
        bstat('Total Volunteer Hours', R.volunteerHours(ids))+
        bstat('People Served', R.headlineFor(ids,'People Served'), null,
          R.trendFor(function(w){return R.metricWeekSum(ids,'People Served',w);}, 'People Served'),
          gpDrillAttrs('People Served', ids))+
        bstat('Salvations', R.outreachRollup(ids,'Salvations'), null, '',
          gpDrillAttrs('Salvations', ids, CS, 'Outreach Teams'))+
        bstat('Baptisms', R.outreachRollup(ids,'Baptisms'), null, '',
          gpDrillAttrs('Baptisms', ids, CS, 'Outreach Teams'))+
        bstat('People Connected to Local Church', R.outreachRollup(ids,'People Connected to Local Church'), null, '',
          gpDrillAttrs('People Connected to Local Church', ids, CS, 'Outreach Teams'))+
        '</div>'+
        bquarters('Teams Hosted', function(q){ return R.outreachRollup(ids,'Teams Hosted',q); },
          function(q){ return gpDrillAttrs('Teams Hosted', ids, CS, 'Outreach Teams', q); });
    });

  h+=accRowHtml('baseAcc', 'church', '⛪ '+esc(t('Local Church Partnerships')),
    gpT('{n} churches partnered', {n:fmt(R.partnerChurches(ids))}),
    function(){
      return '<div class="grid">'+
        bstat('Local Churches Partnered', R.partnerChurches(ids), null, '',
          gpDrillGroupAttrs(['Partner Churches Supported','Churches Being Led'], ids,
            ['Church Partnerships'], t('Local Church Partnerships')))+
        bstat('Partner Churches Supported',
          R.ministryRollup(ids, LD, ['Church Partnerships'], 'Partner Churches Supported'), null, '',
          gpDrillAttrs('Partner Churches Supported', ids, LD, 'Church Partnerships'))+
        bstat('Churches Being Led',
          R.ministryRollup(ids, LD, ['Church Partnerships'], 'Churches Being Led'), null, '',
          gpDrillAttrs('Churches Being Led', ids, LD, 'Church Partnerships'))+
        bstat('Combined Congregation Attendance',
          R.ministryRollup(ids, LD, ['Church Partnerships'], 'Combined Congregation Attendance'), null, '',
          gpDrillAttrs('Combined Congregation Attendance', ids, LD, 'Church Partnerships'))+
        bstat('People Connected to Local Church', R.headlineFor(ids,'People Connected to Local Church'), null,
          R.trendFor(function(w){return R.metricWeekSum(ids,'People Connected to Local Church',w);}, 'People Connected to Local Church'),
          gpDrillAttrs('People Connected to Local Church', ids))+
        bstat('Spoke at Churches', R.blAggAll(ids,'Spoke at Churches'))+
        '</div>';
    });

  var GOSPEL_METRICS=['Baptisms','People Heard the Gospel','Healings'];
  h+=accRowHtml('baseAcc', 'gospel', '🕊️ '+esc(t('Gospel Totals')),
    GOSPEL_METRICS.map(function(m){ return esc(t(m)); }).join(' · '),
    function(){
      var b='<div class="grid">';
      GOSPEL_METRICS.forEach(function(m){
        b+=bstat(m, R.headlineFor(ids,m), m,
          R.trendFor(function(w){return R.metricWeekSum(ids,m,w);}, m),
          gpDrillAttrs(m, ids));
      });
      return b+'</div>';
    });

  var ms=R.mediaSummary(ids);
  h+=accRowHtml('baseAcc', 'media', '📱 '+esc(t('Media reach')),
    ms ? gpT('{p} platforms · {f} followers', {p:fmt(ms.platforms), f:fmt(ms.followers)}) : t('Nothing logged yet'),
    function(){
      return '<div class="grid">'+
        bstat('Platforms', ms?ms.platforms:null)+
        bstat('Total Pages', ms?ms.pages:null)+
        bstat('Total Followers', ms?ms.followers:null)+
        bstat('Views YTD', ms?ms.views:null)+
        '</div>';
    });

  /* --- base leadership: the department leaders' own figures ---
     These come from Campus Leadership, where each department reports on how it is
     being led rather than what it produced — distinct from the Base Health row
     below, which is everyone's own weekly wellbeing check-in. The two money
     metrics are stripped server-side for anyone without the leadership code, so
     they simply read as "no figure" here. */
  h+=accRowHtml('baseAcc', 'baseKpi', '🏠 '+esc(t('Campus Leadership')), t('Department leaders’ own figures'),
    function(){
      var b='<div class="grid">';
      ['One-on-Ones Held','Partner Connections','Spoke at YWAM Bases',   // (no staff debt: private since Nov 2026 — PUBLIC_HIDE in api.js)
       'Hours Sharing the Gospel','Base Vision (1-10)','Communications (1-10)',
       'Partner Relationships (1-10)'].forEach(function(m){
        b+='<div class="stat"><div class="statNum">'+fmt(R.blAgg(S.me.campus,m),m)+'</div>'+
           '<div class="statLabel">'+esc(t(m).replace(' ($)','').replace(' (1-10)',''))+'</div></div>';
      });
      return b+'</div>';
    });

  h+=baseHealthAccHtml();

  /* --- every metric, by department ---
     The tiles above are the roll-ups; this is the raw ledger behind them, one
     card per ministry. Same picker the dashboard uses, scoped to this campus. */
  var deps=getDepartments(S.me.campus);
  if(!S.baseDept || !deps[S.baseDept]) S.baseDept = (deps[myDept] ? myDept : Object.keys(deps)[0]);
  h+=accRowHtml('baseAcc', 'explorer', '🗂️ '+esc(t('Department Explorer')), t('Browse any department’s own numbers'),
    function(){
      var b='<div class="pickerRow"><label class="pick"><span>'+esc(t('Department'))+'</span>'+
        '<select id="baseDeptSel">'+Object.keys(deps).map(function(d){
          return '<option value="'+esc(d)+'"'+(S.baseDept===d?' selected':'')+'>'+
            (MIN_EMOJI[d]?MIN_EMOJI[d]+' ':'')+esc(t(d))+'</option>';
        }).join('')+'</select></label></div>';
      b+=deptMinistriesHtml_(S.baseDept, R, ids);
      return b;
    });

  h+='</div>';

  h+='<p class="hint" style="margin-top:14px">'+
     esc(t('Every figure here is built from what each ministry logs each week — including yours.'))+
     ' '+esc(t('Tap any number to see which ministries and weeks it came from.'))+'</p>';
  return h;
}

/* Base Health, for Siem Reap only — the plain avg/pct list further down in
   healthHtml() is for every OTHER campus; Siem Reap gets this instead, not
   both, because a one-time import (Jan-Jul 2026, Siem Reap only — see
   sr-checkin-history.js) exists for it and Uriah wants one section, not the
   import sitting next to Base Health's own numbers. Every yes/no question
   Base Health used to list for Siem Reap is here too (see SR_CHECKIN_
   QUESTIONS — some carry real imported history, some are live-only), so this
   IS Base Health for this campus, just with an extra quarter or two of
   history under the ones that have it. The 1-10 scales and hour totals
   (clarity, growth, loneliness, language/ministry hours) have no percentage
   to plot and are left out, same as Uriah asked.

   Every submission in the import was anonymous, so it can only ever be
   team-wide — never folded into anyone's personal health score. The app's
   own weekly check-in now asks the same questions (reworded to match — see
   WEEK_YESNO_QS / WEEK_MONTHLY_QS), so srCheckinPoints_ below appends live
   Siem Reap answers onto the same series the moment the import stops: one
   continuous line, not an old dataset next to a new one. Rendered
   defensively: sr-checkin-history.js is data-optional like km.js, so a
   missing file just means this card doesn't appear rather than breaking
   the page.

   One period at a time — Month, Quarter (the original picker) or Year, same
   three-way View picker the generic Base health section already uses — with
   two views of that period: a line chart of the overall trend (each
   question's "good" direction, so a climbing line always means things got
   better — the same flip lonely/porn/debt already get everywhere else in
   this app) and a bar chart of that period's raw "% said yes" per
   question, which is what the plain numbers elsewhere on the page mean too.
   Year has no year picker of its own (same reasoning as the generic Base
   health section: there's only ever been one year of data so far), so it
   just means "everything" — which for now reads the same as year-to-date.
   Both animate in on render via gpAnimateBars/gpAnimateLine (rollup.js) —
   same "grow from nothing" idea as gpAnimateCounts, just for shapes instead
   of digits. */
function srCheckinPoints_(q){
  var pts=[];
  (SR_CHECKIN_MANUAL_MONTHS||[]).forEach(function(m){
    if(m.pct[q.id]!==undefined){
      pts.push({month:m.month, label:t(SR_MONTHS_[m.month-1])+' '+m.year, pct:m.pct[q.id],
        good: q.lowerBetter ? 100-m.pct[q.id] : m.pct[q.id]});
    }
  });
  SR_CHECKIN_WEEKS.forEach(function(w){
    var qq=w.q[q.id];
    if(!qq) return;
    var month=Number(w.date.slice(5,7));
    var pct=Math.round(qq.yes/qq.n*100);
    pts.push({month:month, label:w.date.slice(5), pct:pct, good: q.lowerBetter ? 100-pct : pct});
  });
  /* Live data picks up right where the import stopped — the app's own
     weekly check-in now asks this exact question (q.liveId), so it's
     aggregated for Siem Reap the same way Base Health aggregates any other
     weekly question, and appended to the same series. One line, not two. */
  if(q.liveId && S.base){
    var R = baseR();
    var monthly = q.id.charAt(0)==='m';
    var cur = thisWeek();
    for(var wk=1; wk<=cur; wk++){
      var b = weekBounds_(wk);
      if(b.to <= SR_HISTORY_CUTOFF) continue;
      if(monthly && !isMonthEndWeek_(wk)) continue;
      var pct = R.pct(R.surveyRows(['siemreap'], wk), q.liveId);
      if(pct===null) continue;
      pts.push({month:Number(b.to.slice(5,7)), label:b.to.slice(5), pct:pct, good: q.lowerBetter ? 100-pct : pct});
    }
  }
  return pts;
}
var SR_MONTHS_=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
/* scope is 'month' | 'quarter' | 'year'; month is 1-12, quarter is 1-4 —
   only the one that matches scope is used. */
function srScopeMatcher_(scope, month, quarter){
  if(scope==='month') return function(m){ return m===month; };
  if(scope==='year') return function(){ return true; };
  return function(m){ return Math.ceil(m/3)===quarter; };
}
function srCheckinForScope_(scope, month, quarter){
  var inPeriod = srScopeMatcher_(scope, month, quarter);
  // one row per data point in the period: { label, good } averaged across
  // whichever questions actually have that point, so the line has one value
  // per week/month rather than one per question.
  var byPoint = {};
  var order = [];
  SR_CHECKIN_QUESTIONS.forEach(function(q){
    srCheckinPoints_(q).filter(function(p){ return inPeriod(p.month); }).forEach(function(p){
      if(!byPoint[p.label]){ byPoint[p.label]={label:p.label, sum:0, n:0}; order.push(p.label); }
      byPoint[p.label].sum += p.good; byPoint[p.label].n++;
    });
  });
  var line = order.map(function(l){ return {label:l, pct:Math.round(byPoint[l].sum/byPoint[l].n)}; });
  // one bar per question: its own average raw "% yes" across the period, plus
  // its own points (same shape a line chart wants) so tapping it can show its
  // own trend without recomputing anything.
  var bars = SR_CHECKIN_QUESTIONS.map(function(q){
    var pts = srCheckinPoints_(q).filter(function(p){ return inPeriod(p.month); });
    if(!pts.length) return null;
    var avg = Math.round(pts.reduce(function(s,p){ return s+p.pct; },0)/pts.length);
    return {id:q.id, label:q.en, pct:avg, points:pts.map(function(p){ return {label:p.label, pct:p.pct}; })};
  }).filter(Boolean);
  return {line:line, bars:bars};
}
function srScopeNoun_(scope){
  return scope==='month' ? t('month') : scope==='year' ? t('year') : t('quarter');
}
function srLineChartHtml_(points, scopeNoun){
  if(points.length<2) return '<p class="emptyLine">'+esc(gpT('Not enough data points this {scope} for a trend line.',{scope:scopeNoun||t('quarter')}))+'</p>';
  var W=280, H=90, pad=8;
  var step=(W-pad*2)/(points.length-1);
  var xy=points.map(function(p,i){ return [pad+i*step, pad+(H-pad*2)*(1-p.pct/100)]; });
  var path='M'+xy.map(function(p){ return p[0].toFixed(1)+','+p[1].toFixed(1); }).join(' L');
  var dots=xy.map(function(p,i){ return '<circle cx="'+p[0].toFixed(1)+'" cy="'+p[1].toFixed(1)+'" r="2.6" fill="var(--accent)"><title>'+esc(points[i].label)+': '+points[i].pct+'%</title></circle>'; }).join('');
  return '<div class="srChartReveal"><svg viewBox="0 0 '+W+' '+H+'" preserveAspectRatio="none" class="srLineChart" role="img" aria-label="'+
    esc(gpT('Trend, {a} to {b}',{a:points[0].label,b:points[points.length-1].label}))+'">'+
    '<path d="'+path+'" fill="none" stroke="var(--accent)" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>'+
    dots+'</svg></div>'+
    '<div class="pmeta" style="display:flex;justify-content:space-between;margin-top:2px">'+
    '<span>'+esc(points[0].label)+'</span><span>'+esc(points[points.length-1].label)+'</span></div>';
}
/* Each question is its own comparison: the bar shows the quarter at a
   glance, tapping it opens that question's own trend line right underneath
   — one open at a time, so comparing two is still just two taps, not a wall
   of ten charts nobody asked to see. */
function srBarChartHtml_(bars, openId, scopeNoun){
  if(!bars.length) return '<p class="emptyLine">'+esc(gpT('No data for this {scope}.',{scope:scopeNoun||t('quarter')}))+'</p>';
  var h='<div class="srBars">';
  bars.forEach(function(b){
    var open = openId===b.id;
    h+='<div class="srBarItem">'+
      '<button class="srBarRow" data-sropen="'+esc(b.id)+'" aria-expanded="'+(open?'true':'false')+'">'+
        '<span class="rowName" style="font-size:12.5px">'+esc(t(b.label))+'</span>'+
        '<div class="srBarTrack"><div class="srBarFill" data-bar="'+b.pct+'" style="width:0%"></div></div>'+
        '<span class="srBarPct">'+b.pct+'%</span>'+
        '<span class="chev">'+(open?'▴':'▾')+'</span>'+
      '</button>'+
      (open ? '<div class="srBarChart">'+srLineChartHtml_(b.points, scopeNoun)+'</div>' : '')+
    '</div>';
  });
  return h+'</div>';
}
function srCheckinHistoryHtml(){
  if(S.me.campus!=='siemreap') return '';
  if(typeof SR_CHECKIN_QUESTIONS==='undefined' || typeof SR_CHECKIN_WEEKS==='undefined') return '';
  var scope = S.srScope || 'quarter';
  var curQ = Math.ceil((new Date().getMonth()+1)/3);
  var q = Number(S.srQuarter || curQ);
  var m = Number(S.srMonth!=null ? S.srMonth : new Date().getMonth()+1); // 1-12
  var data = srCheckinForScope_(scope, m, q);
  var scopeNoun = srScopeNoun_(scope);
  var h='<h3 style="margin-top:16px">🏠 '+esc(t('Base health'))+' · '+esc(t(campusName(S.me.campus)))+'</h3>';
  h+=hxBtnHtml_('health');
  h+='<div class="card">'+
    '<div class="pmeta" style="margin-bottom:8px">'+
    esc(t('Starts with a Jan–Jul 2026 import from a separate check-in tool, then continues from the weekly check-in below. Team-wide and anonymous — not linked to any individual profile.'))+
    '</div>'+
    '<div class="pickerRow">'+
      '<label class="pick"><span>'+esc(t('View'))+'</span><select id="srScopeSel">'+
        [['month','Month'],['quarter','Quarter'],['quarters','Quarter by quarter'],['year','Year']].map(function(sc){
          return '<option value="'+sc[0]+'"'+(scope===sc[0]?' selected':'')+'>'+esc(t(sc[1]))+'</option>';
        }).join('')+'</select></label>'+
      (scope==='month' ? '<label class="pick" style="max-width:120px"><span>'+esc(t('Month'))+'</span><select id="srMSel">'+
        MONTH_ABBR.map(function(mn,i){ return '<option value="'+(i+1)+'"'+(m===(i+1)?' selected':'')+'>'+mn+'</option>'; }).join('')+
        '</select></label>' : '')+
      (scope==='quarter' ? '<label class="pick" style="max-width:120px"><span>'+esc(t('Quarter'))+'</span><select id="srQSel">'+
        [1,2,3,4].map(function(i){ return '<option value="'+i+'"'+(q===i?' selected':'')+'>Q'+i+'</option>'; }).join('')+
        '</select></label>' : '')+
    '</div>'+
    '</div>';
  if(scope==='quarters') return h + hqHtml_();
  h+='<div class="card">'+
    '<div class="mentorLabel">'+esc(t('Overall trend (higher is better)'))+'</div>'+
    srLineChartHtml_(data.line, scopeNoun)+
    '<div class="mentorDivider"></div>'+
    '<div class="mentorLabel">'+esc(gpT('This {scope}, by question',{scope:scopeNoun||t('quarter')}))+'</div>'+
    '<p class="pmeta" style="margin:0 0 8px">'+esc(t('Tap a question to see its own trend.'))+'</p>'+
    srBarChartHtml_(data.bars, S.srOpenQ, scopeNoun)+
  '</div>';
  return h;
}

