/* ==================== The leadership meeting (Nov 2026, Uriah) ====================
   "We want to move more to an EOS-style leadership meeting, and still use our Kanban board … we need a
   little more training to do the meeting well … who's going to lead the Tuesday morning leadership
   meeting, topics and all that … where everyone is clear on their departments … rocks."

   Campus Leadership → Board → **Meeting** (S.leadTab='meet', leadMeetHtml_ / bindMeeting_): a weekly
   90-minute meeting in seven parts, run one part a screen with a clock, built ON what is already there:
     - Issues ARE the board's first column (saveLeadCard); a solved one gets its decision written on the
       card and moves to the finished column (leadMeetSolve);
     - To-dos ARE the board's little tasks, and so GP Tasks (saveLeadTask; a new one: leadMeetTodo);
     - who leads is the facilitator on the meeting-day schedule (the "Tuesday" tab, whose weekday is now a
       setting: S.lead.meetDay).
   New, in leadMeet:<campus> (one getLeadMeeting when the tab opens → S.meet): the scorecard (5–15 weekly
   numbers, typed or linked to a ministry's metric), rocks (the quarter's few priorities, by person),
   headlines, the meeting going on (kept on the server, so every phone shows the same part after
   "Check again") and the record of each past meeting.
   The coaching on each screen is YWAM GP's own wording. "EOS" and "Level 10 Meeting" are trademarks of
   EOS Worldwide — nothing of theirs is copied here, and the page says we aren't affiliated.
   Drafts live in S.mt.d (typing survives a redraw); the clocks tick without a render (lmTick_). */
var LM_PARTS=['checkin','score','rocks','headlines','todos','issues','wrap'];
/* The order and the minutes belong to the meeting going on when it has its own (an L10 meeting, teams/94-l10.js) */
function lmParts_(){ var r=S.meet && S.meet.run; return (r && Array.isArray(r.order) && r.order.length===LM_PARTS.length) ? r.order : LM_PARTS; }
function lmMin_(k){ var M=S.meet||{}, r=M.run; return Number(((r && r.minutes) || M.minutes || {})[k])||0; }
function lmInfo_(k){ var r=S.meet && S.meet.run; return (r && r.l10 && typeof L10_INFO!=='undefined' && L10_INFO[k]) || LM_INFO[k]; }
var LM_DAYS=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
var LM_INFO={
  checkin:{ icon:'👋', name:'Check-in',
    yes:'One piece of good news each — one from home, one from the work. Half a minute a person.',
    no:'No updates and no problems yet. This part is only for arriving.' },
  score:{ icon:'📊', name:'Scorecard',
    yes:'Read each number and say only “on track” or “off track”.',
    no:'No explaining and no fixing here. If a number is off, drop it to Issues and keep going.' },
  rocks:{ icon:'🪨', name:'Rocks',
    yes:'Each owner says “on track” or “off track” for each of their rocks.',
    no:'No stories. A rock that is off track goes to Issues.' },
  headlines:{ icon:'📣', name:'Headlines',
    yes:'One line each: good news or hard news about our staff and the people we serve.',
    no:'If a headline needs a conversation, drop it to Issues.' },
  todos:{ icon:'☑️', name:'Tasks',
    yes:'Go down last week’s list: done, or not done. We aim for nine in ten done.',
    no:'No reasons needed. Not done: carry it on a week, or add it to the agenda.' },
  issues:{ icon:'🗒️', name:'Agenda',
    yes:'Pick the three agenda items that matter most. Then one at a time: say what we really need to decide, talk it through, decide.',
    no:'Don’t start at the top of the list, and don’t work on three at once. One item, one decision, then the next.' },
  wrap:{ icon:'🏁', name:'Wrap up',
    yes:'Read back the new tasks, agree what to tell our teams, and each rate the meeting from 1 to 10.',
    no:'End on time, even with issues left. They wait on the list for next week.' }
};
var LM_GUIDE=[
  'Same day, same time, every week. Put it in the calendar once and guard it.',
  'Start on time and end on time, whoever is missing.',
  'One person leads and keeps the clock. The leader moves the meeting on; they don’t have to have the answers.',
  'The first parts are reporting, kept short. Most of the meeting is for solving issues.',
  'A scorecard number is something you can count every week that tells you early how things are going. Each has one owner and a goal.',
  'A rock is one of the three to seven things that must get done this quarter. Each has one owner. Everyone knows everyone’s rocks.',
  'A task is one small action for one person, due in seven days.',
  'An issue is anything in the way: a problem, a question, an idea. Add it to the list the moment you think of it, any day of the week.',
  'To solve an issue: say the real issue in one sentence, let everyone speak once, then decide and write down who does what.'
];
/* a part's name. Check-in is asking after each other (Uriah, Dec 2026), not the "report" the same English word is on people's own check-in forms */
function lmName_(I){ return I.l10 ? l10_(I.name) : I===LM_INFO.checkin && LANG==='km' ? 'សួរសុខទុក្ខ' : t(I.name); }
function lmM_(){ return S.meet; }
function lmT_(){ return S.mt || (S.mt={ sec:null, d:{}, rockQ:'now' }); }
function lmDay_(){ var n=S.lead && Number(S.lead.meetDay); return (S.lead && S.lead.meetDay!=null && n>=0 && n<=6) ? n : 1; }   // Monday unless changed (Dec 2026)
function lmDayName_(){ return t(LM_DAYS[lmDay_()]); }
function lmNextDate_(){ return leadTuesdays_(1)[0]; }
function lmWho_(p){ return p ? (p.id ? (staffName_(p.id) || '') : (p.name||'')) : ''; }
function lmFirst_(id){ return id ? firstName_(staffName_(id) || '') : ''; }
function lmTeam_(){ return leadOwnerOptions_().map(function(p){ return { id:p.id, name:p.name, sub:'', first:true, group:'' }; }); }
/* What an agenda item is about (Dec 2026, Andrew: "we do discuss issues and problems we have, but we also talk about events,
   base finances, upcoming schools, staff, base structure, projects … we used to call them agenda items"). A card that isn't a
   project is an agenda item; `topic` says what about. Mirrors LEAD_TOPICS in api.js. */
var LM_TOPICS=[{ id:'issue', icon:'⚠️', name:'Issue' }, { id:'event', icon:'📅', name:'Event' }, { id:'money', icon:'💵', name:'Finances' },
  { id:'school', icon:'🎓', name:'Schools' }, { id:'staff', icon:'👥', name:'Staff' }, { id:'structure', icon:'🏗️', name:'Structure' },
  { id:'project', icon:'🔨', name:'Project' }, { id:'other', icon:'💬', name:'Other' }];
function lmTopicOf_(id){ return LM_TOPICS.filter(function(x){ return x.id===id; })[0] || null; }
function lmTopicTag_(c){ var k=c && c.type!=='project' ? lmTopicOf_(c.topic) : null; return k ? '<span class="lmTopicTag" data-lmtopictag="'+k.id+'">'+k.icon+' '+esc(t(k.name))+'</span>' : ''; }
function lmKindChipsHtml_(on, attr){ if(typeof lkOn_==='function' && lkOn_()) return ''; return '<div class="chips lmKinds" role="group" aria-label="'+esc(t('What is it about?'))+'">'+LM_TOPICS.map(function(x){
  return '<button class="hospChip'+(on===x.id?' on':'')+'" '+attr+'="'+x.id+'" aria-pressed="'+(on===x.id)+'">'+x.icon+' '+esc(t(x.name))+'</button>'; }).join('')+'</div>'; }
/* what goes where — said once, folded, on the meeting's page and above the board */
function lmWhatHtml_(){
  if(typeof lkOn_==='function' && lkOn_()) return lkWhatHtml_();
  var row=function(icon, name, say){ return '<li><b>'+icon+' '+esc(t(name))+'</b> — '+esc(t(say))+'</li>'; };
  return '<details class="card lmWhat" id="lmWhat"'+(lmT_().what?' open':'')+'><summary class="goalCardTitle">❓ '+esc(t('Agenda items, projects, tasks: what goes where?'))+'</summary><ul class="lmWhatList">'+
    row('🗒️', 'Agenda items', 'Anything we need to talk about or decide together: a problem, an event coming up, base finances, a school, staff, the structure. Add them any day of the week; at the meeting we pick the three that matter most.')+
    row('🔨', 'Projects', 'A piece of work with several steps that moves one of our rocks forward. It lives on the board under its rock. When it needs the team, bring it to the meeting as an agenda item.')+
    row('☑️', 'Tasks', 'One thing, one person, done within a week. They come out of the meeting.')+
    row('🪨', 'Rocks', 'The three or four things each department must get done this quarter.')+
    row('📊', 'Scorecard', 'The numbers we read every week. One off track becomes an agenda item.')+'</ul></details>';
}
function lmFirstCol_(){ var c=leadCols_()[0]; return c ? c.id : ''; }
/* the issues: every card that isn't a project and isn't finished (Dec 2026 — projects live under their rocks) */
function lmIssues_(){ var done=leadDoneId_(); return ((S.lead && S.lead.cards) || []).filter(function(c){ return c.type!=='project' && c.col!==done; }); }
function lmProjects_(){ var done=leadDoneId_(), tc=S.meet && S.meet.todoCard; return ((S.lead && S.lead.cards) || []).filter(function(c){ return c.type==='project' && !c.toProj && c.col!==done && c.id!==tc; }); }   // the meeting's own to-do card is not a project
function lmNum_(v){ if(v==null || v==='') return '—'; var n=Number(v); return Math.abs(n)>=1000 ? Math.round(n).toLocaleString('en-US') : String(Math.round(n*100)/100); }
/* is this number where it should be? null when there is no number or no goal to hold it against */
function lmOn_(m, v){ if(v==null || m.goal==null) return null; return m.dir==='lte' ? v<=m.goal : v>=m.goal; }
function lmGoalText_(m){ var sign=m.dir==='lte' ? '≤' : '≥'; return m.goal==null ? t('No goal yet') : gpT('Goal {sign} {n}',{sign:sign, n:lmNum_(m.goal)}); }
function lmQ_(which){ var M=lmM_(); if(which!=='next') return { year:M.year, q:M.q }; return M.q===4 ? { year:M.year+1, q:1 } : { year:M.year, q:M.q+1 }; }
function lmRocks_(which){ var Q=lmQ_(which); return (lmM_().rocks||[]).filter(function(r){ return r.year===Q.year && r.q===Q.q; }); }
function lmClock_(secs){ secs=Math.max(0, Math.round(secs)); var m=Math.floor(secs/60), s=secs%60; return m+':'+(s<10?'0':'')+s; }
function lmNowMs_(){ return Date.now()-(S.meetSkew||0); }
/* last week's tasks — the server's meetTodoStats_, mirrored: done since the last meeting, or still open
   and due by today (an open one with no day once it is older than that meeting); never one made in the
   meeting going on */
function lmTodoWeek_(){
  var M=lmM_(), since=M.todoSince||'', today=todayStr(), skip=(M.run && M.run.todos) || [], carried=(M.run && M.run.carried) || [], list=[], later=0, done=0;
  ((S.lead && S.lead.cards) || []).forEach(function(c){ leadTasks_(c).forEach(function(tk){
    if(skip.indexOf(tk.id)>-1) return;
    if(tk.done){ if(String(tk.doneAt||'')>=since){ list.push({ c:c, tk:tk }); done++; } }
    else if(carried.indexOf(tk.id)>-1) list.push({ c:c, tk:tk, carried:true });   // moved on a week in this meeting: still not done
    else if(tk.due ? tk.due<=today : String(tk.created||'')<since) list.push({ c:c, tk:tk });
    else later++;
  }); });
  list.sort(function(a,b){ return (a.tk.done-b.tk.done) || String(a.tk.due||'').localeCompare(String(b.tk.due||'')); });
  return { list:list, done:done, total:list.length, pct:list.length ? Math.round(done/list.length*100) : null, later:later };
}
function lmLoad_(force){
  if(S.meetLoading || (!force && (S.meet || S.meetErr))) return;
  S.meetLoading=true; S.meetErr='';
  run('getLeadMeeting',[S.auth.user,S.auth.pin],function(d){ S.meetLoading=false;
    if(d && d.ok && Array.isArray(d.parts)) lmApply_(d);
    else S.meetErr=(d && d.err==='not_authorized') ? (brOn_() ? t('The board room is for the Advisory Board.') : t('The leadership meeting is for Campus Leadership.')) : t('Could not load');
    render(); },
    function(e){ S.meetLoading=false; S.meetErr=(e && e.message) || t('Connection problem — try again.'); render(); });
}
function lmApply_(d){
  if(d.board && d.board.ok!==false && Array.isArray(d.board.cards)){ S.lead=d.board; S.leadErr=''; }
  var m=Object.assign({}, d); delete m.board;
  ['score','rocks','headlines','past','weeks'].forEach(function(k){ if(!Array.isArray(m[k])) m[k]=[]; });
  if(!('fin' in d) && S.meet && S.meet.fin) m.fin=S.meet.fin;   // only getLeadMeeting carries the finance glance
  m.minutes=m.minutes||{}; S.meet=m; rocksFromMeet_(m); if(typeof rocksStarsFromMeet_==='function') rocksStarsFromMeet_(m);   // leadership's rocks are the app's rocks (teams/28-rocks.js)
  if(S.meetPend && m.run) Object.assign(m.run, S.meetPend);   // taps not sent yet stay on screen
  var spKeep=S.meetSpPend||S.meetSpFly; if(spKeep && m.run) m.run.staffPlan=spKeep;       // so does a staff-meeting plan still being typed, or on its way (Dec 2026: an earlier answer landing mid-typing wiped who leads)
  if(d.now) S.meetSkew=Date.now()-Date.parse(d.now);
}
var LM_ERR={ too_many:'That’s the most this list can hold.', no_meeting:'The meeting has already ended.', bad_decision:'Write the decision first.', linked:'This number fills itself in.',
  bad_value:'Type a number.', bad_metric:'Pick the department, the ministry and the number.', bad_name:'Give it a name first.', bad_title:'Give it a name first.', bad_task:'Write the task first.', goals_full:'They already have three goals that week. It stays in their tasks.' };
function lmCall_(fn, args, after, quiet){
  if(S.meetBusy) return; S.meetBusy=true;
  run(fn,[S.auth.user,S.auth.pin].concat(args||[]),function(d){ S.meetBusy=false;
    if(d && d.ok){ lmApply_(d); if(after) after(d); }
    else if(d && d.err==='no_meeting' && S.meet){ S.meet.run=null; S.meetGone=true; S.meetHereBusy=false; lmHere_(); }   // ended on another phone: fetch it and show its record
    else { showMsg(t((d && LM_ERR[d.err]) || 'Could not save')); }
    render(); },
    function(){ S.meetBusy=false; if(!quiet) showMsg(t('No connection — try again when you are online.')); render(); });
}
/* Quick taps on the meeting (who is here, the 1-2-3 ranking): shown at once, sent together a moment later —
   three fast taps are one save, and none is lost behind a call still on its way. */
function lmPatch_(patch){
  S.meetPend=Object.assign(S.meetPend||{}, patch); if(S.meet && S.meet.run) Object.assign(S.meet.run, patch);
  clearTimeout(S.meetPendT); S.meetPendT=setTimeout(lmPatchSend_, 350); render();
}
function lmPatchSend_(){
  if(!S.meetPend) return;
  if(S.meetBusy){ clearTimeout(S.meetPendT); S.meetPendT=setTimeout(lmPatchSend_, 250); return; }
  var p=S.meetPend; S.meetPend=null; lmCall_('leadMeetUpdate',[p], null, true);
}
/* a card straight onto the issues list (the board's first column), unless it is there already */
function lmDrop_(title, notes, topic){
  title=String(title||'').trim().slice(0,160); if(!title || !S.lead) return;
  if(lmIssues_().some(function(c){ return c.title.toLowerCase()===title.toLowerCase(); })){ showMsg(t('Already on the agenda.')); return; }
  if(S.meetBusy) return; S.meetBusy=true;
  run('saveLeadCard',[S.auth.user,S.auth.pin,{ title:title, type:'agenda', topic:topic||'', col:lmFirstCol_(), notes:notes||'', meeting:(S.meet && S.meet.run && S.meet.run.date)||'' }],function(d){ S.meetBusy=false;
    if(d && d.ok){ S.lead=d; showMsg(t('On the agenda.')); } else showMsg(t('Could not save')); render(); },
    function(){ S.meetBusy=false; showMsg(t('No connection — try again when you are online.')); });
}
function lmSaveTask_(cardId, tk, change){
  if(S.meetBusy) return; S.meetBusy=true;
  run('saveLeadTask',[S.auth.user,S.auth.pin,cardId,Object.assign({ id:tk.id, text:tk.text, done:!!tk.done, owner:tk.owner||'', due:tk.due||'' }, change)],function(d){ S.meetBusy=false;
    if(d && d.ok){ S.lead=d; if(typeof rtRefresh_==='function' && 'done' in (change||{})){ S.gpt=null; rtRefresh_(); } } else showMsg(t('Could not save')); render(); },
    function(){ S.meetBusy=false; showMsg(t('No connection — try again when you are online.')); render(); });
}
function lmDraft_(k){ return lmT_().d[k]||''; }
function lmIn_(k, ph, max, extra){ return '<input type="text" data-lmd="'+esc(k)+'" maxlength="'+(max||200)+'" value="'+esc(lmDraft_(k))+'" placeholder="'+esc(ph)+'" aria-label="'+esc(ph)+'"'+(extra||'')+'>'; }

/* ---------- the way in from the Overview ---------- */
/* the way in from the Overview is the Overview's meeting card (#lbMeetGo, leadBaseHtml_ in 04) */

/* ---------- the Meeting tab ---------- */
function leadMeetHtml_(){
  var h='<div id="leadMeet">', M=lmM_(), T=lmT_();
  if(!M) return h+'<div class="card"><p class="sub" style="margin:0">'+esc(S.meetErr || t('Loading…'))+'</p>'+(S.meetErr ? '<button class="btn ghost" id="lmRetry">'+esc(t('Try again'))+'</button>' : '')+'</div></div>';
  if(!S.lead) return h+'<div class="card"><p class="sub" style="margin:0">'+esc(S.leadErr || t('Loading…'))+'</p></div></div>';
  if(M.run) return h+lmRunHtml_()+lmFineHtml_()+'</div>';
  var SECS={ score:[t('Scorecard'), lmScoreHtml_], rocks:[t('Rocks'), lmRocksHtml_], headlines:[t('Headlines'), lmHeadsHtml_], todos:[t('Tasks'), lmTodosHtml_], past:[t('Past meetings'), lmPastHtml_] };
  if(T.sec && SECS[T.sec]) return h+'<div class="lmBackRow"><button class="linkbtn lmBack" id="lmHubBack">← '+esc(brOn_() ? t('Board meeting') : t('Meeting'))+'</button><b>'+esc(SECS[T.sec][0])+'</b></div>'+
    (T.sec==='rocks' ? lmRocksHtml_(false) : SECS[T.sec][1]())+lmFineHtml_()+'</div>';
  var next=lmNextDate_(), tr=leadTuesFor_(next), who=leadTuesWho_(tr && tr.facilitator), total=LM_PARTS.reduce(function(a,k){ return a+(Number(M.minutes[k])||0); },0);
  /* the Advisory Board's room: its meeting has no weekly day or rota — whoever starts it leads, and can hand that on */
  h+='<div class="card lmHead">'+(brOn_() ? '<div class="lmNextLine"><b>🛡️ '+esc(t('Board meeting'))+'</b></div><div class="lmLedBy">🎤 '+esc(t('Whoever starts the meeting leads it.'))+'</div>'
    : '<div class="lmNextLine"><span class="leadNextLabel">'+esc(t('Next meeting'))+'</span> <b>'+esc(lmDayName_()+' '+hospDate_(next))+'</b></div>'+
    '<div class="lmLedBy">🎤 '+(who ? esc(gpT('Led by {name}',{name:who})) : esc(t('Nobody is down to lead yet'))+' · <button class="linkbtn inline" id="lmPlanWho">'+esc(t('Plan who leads'))+'</button>')+'</div>')+
    '<div class="hint" style="margin:2px 0 10px">'+esc(typeof l10On_==='function' && l10On_() ? l10_('hubLine') : gpT('{n} minutes · seven parts · one screen each, with a clock',{n:total}))+'</div>'+
    lmLobbyHtml_()+(typeof l10On_==='function' && l10On_() ? l10LobbyHtml_() : '')+
    '<button class="btn" id="lmStart" style="margin-top:0">▶ '+esc(t('Start the meeting'))+'</button>'+
    '<button class="linkbtn inline" id="lmSetOpen">⚙️ '+esc(brOn_() ? t('Minutes for each part') : t('Meeting day and minutes'))+'</button></div>';
  if(lmFun_()) h=h.replace('<div class="card lmHead">', lfDoneHtml_()+'<div class="card lmHead">'+lfStreakHtml_());
  if(typeof l10DoneHtml_==='function' && T.l10Done) h=h.replace('<div class="card lmHead">', l10DoneHtml_()+'<div class="card lmHead">');
  if(brOn_()) h+=bdPrepHtml_();   // only what missed its goal (30-boardroom.js)
  if(T.set) h+=lmSettingsHtml_();
  h+=lmGuideHtml_();
  h+='<div class="card lmQuick"><label class="f" style="margin-top:0">🗒️ '+esc(t('Something to talk about? Add it to the agenda'))+'</label>'+lmKindChipsHtml_(T.addKind||'', 'data-lmkind')+
    '<div class="lmAddRow">'+lmIn_('issue', t('A problem, an event, a question…'), 160, ' id="lmIssueText"')+'<button class="btn small" id="lmIssueAdd">'+esc(t('Add'))+'</button></div></div>';
  h+=lmHubHtml_()+lmWhatHtml_();
  return h+lmFineHtml_()+'</div>';
}
/* The meeting's parts, one row each (Dec 2026): what each holds in a word, a tap opens it, "← Meeting" comes back */
function lmHubHtml_(){
  var M=lmM_(), br=brOn_(), wks=M.weeks||[], w1=wks[1]||wks[0], on=0, has=0;
  var shown=lmScoreShown_();
  shown.forEach(function(m){ var o=lmOn_(m, m.vals && w1 ? m.vals[w1.key] : null); if(o!=null){ has++; if(o) on++; } });
  var Q=rkQ_('now'), rocks=br ? lmRocks_('now') : rocksAll_().filter(function(r){ return r.campus===S.me.campus && !r.ministry && r.year===Q.year && r.q===Q.q; });
  var tw=lmTodoWeek_(), next=lmNextDate_(), tr=br ? null : leadTuesFor_(next), lg=br ? [] : lgRows_(S.me.campus);
  var row=function(attrs, icon, name, say){ return '<button class="lmHubRow" '+attrs+'><span class="lmHubIcon" aria-hidden="true">'+icon+'</span><span class="lmHubName">'+esc(name)+'</span><span class="lmHubSay">'+esc(say)+'</span><span class="lmHubGo" aria-hidden="true">›</span></button>'; };
  var h='<div class="card lmHub" id="lmHub">';
  h+=row('data-lmsec="score"', '📊', t('Scorecard'), shown.length ? gpT('{d} of {n} on track last week',{d:on, n:has||shown.length})+(lg.length ? ' · '+gpT('{n} ministries in the league',{n:lg.length}) : '') : t('No numbers yet'));
  h+=row('data-lmsec="rocks"', '🪨', t('Rocks'), rocks.length ? gpT('{d} of {n} on track',{d:rkOnTrack_(rocks), n:rocks.length}) : t('None set yet'));
  h+=row('data-leadtab="board" data-lmfilter="agenda"', '🗒️', t('Agenda'), gpT('{n} items',{n:lmIssues_().length})+pcUpSay_());
  if(!br && typeof lkOn_==='function' && lkOn_()){ var nP=S.gpt && pjT_().d ? pjT_().d.projects.filter(function(p){ return p.campus===S.me.campus && p.dept===BL_DEPT && p.status!=='done' && p.id!=='lc:'+M.todoCard; }).length : null;
    h+=row('data-leadtab="board" data-lmfilter="project"', '🧩', lk_('board'), nP==null ? '' : lk_('boardSay',{ r:lmRocks_('now').length, p:nP })); lkNeed_(); }
  else if(!br) h+=row('data-leadtab="board" data-lmfilter="project"', '🔨', t('Projects'), gpT('{n} under way',{n:lmProjects_().length}));
  h+=row('data-lmsec="todos"', '☑️', t('Tasks'), tw.total ? gpT('{d} of {n} done since last time',{d:tw.done, n:tw.total}) : t('Nothing due'));
  h+=row('data-lmsec="headlines"', '📣', t('Headlines'), (M.headlines||[]).length ? gpT('{n} this week',{n:M.headlines.length}) : t('None yet'));
  if(!br) h+=row('data-leadtab="tues"', '🎤', t('Who leads each week'), leadTuesWho_(tr && tr.facilitator) || t('Nobody yet'));
  if(!br) h+=dmHubRowHtml_();   // each department's own meeting (72-deptmeet.js)
  h+=row('data-leadtab="notes"', '📝', t('Notes'), '');
  h+=row('data-lmsec="past"', '🗂️', t('Past meetings'), (M.past||[]).length ? String(M.past.length) : t('None yet'));
  return h+'</div>';
}
function lmFineHtml_(){ return '<p class="hint lmFine" id="lmFine">'+esc(t('This follows the widely used “Level 10” weekly meeting format. YWAM GP is not affiliated with or endorsed by EOS Worldwide.'))+'</p>'; }
function lmGuideHtml_(){
  var h='<details class="card lmGuide" id="lmGuide"'+(lmT_().guide?' open':'')+'><summary class="goalCardTitle">📖 '+esc(t('How this meeting works'))+'</summary>'+
    '<p class="sub" style="margin:8px 0 6px">'+esc(t('Ninety minutes, the same seven parts every week. The first five are quick reports; the sixth is where the work is done.'))+'</p><ol class="lmParts">';
  LM_PARTS.forEach(function(k){ var I=LM_INFO[k]; h+='<li><b>'+I.icon+' '+esc(lmName_(I))+'</b> · '+esc(gpT('{n} min',{n:lmM_().minutes[k]}))+'<div class="lmPartDo">'+esc(t(I.yes))+'</div></li>'; });
  h+='</ol><div class="lbListH">'+esc(t('Rules of thumb'))+'</div><ul class="lmRules">'+LM_GUIDE.map(function(x){ return '<li>'+esc(t(x))+'</li>'; }).join('')+'</ul></details>';
  return h;
}
function lmSettingsHtml_(){
  var st=lmT_().set;
  var h='<div class="card" id="lmSettings"><h3 style="margin-top:0">⚙️ '+esc(brOn_() ? t('Minutes for each part') : t('Meeting day and minutes'))+'</h3>'+(brOn_() ? '' : '<label class="f">'+esc(t('We meet every'))+'</label><select id="lmSetDay">'+
    LM_DAYS.map(function(d, i){ return '<option value="'+i+'"'+(Number(st.day)===i?' selected':'')+'>'+esc(t(d))+'</option>'; }).join('')+'</select>'+
    '<p class="hint" style="margin:4px 0 8px">'+esc(t('The plan of who leads follows this day. Weeks already planned move to it.'))+'</p><label class="f">'+esc(t('Minutes for each part'))+'</label>');
  LM_PARTS.forEach(function(k){ h+='<div class="lmSetRow"><span>'+LM_INFO[k].icon+' '+esc(lmName_(LM_INFO[k]))+'</span><input type="number" inputmode="numeric" min="1" max="180" data-lmsetmin="'+k+'" value="'+esc(st.minutes[k])+'" aria-label="'+esc(lmName_(LM_INFO[k]))+'"></div>'; });
  return h+'<div class="btnRow" style="margin-top:10px"><button class="btn" id="lmSetSave">'+esc(t('Save'))+'</button><button class="btn ghost" id="lmSetCancel">'+esc(t('Cancel'))+'</button></div></div>';
}

/* ---------- the scorecard (its ids keep "score") ---------- */
/* the rows on screen: with the stars on (beta part myscore) a number typed by hand is left out — the scorecard is what the
   leaders starred and what the app counts (Dec 2026, Uriah: "I don't want people to manually enter in numbers"). The typed
   rows stay saved. The Advisory Board's own scorecard is as it was. */
function lmScoreShown_(){ var sc=lmM_().score||[]; if(brOn_() && gpNoTyping_()) return sc.filter(function(m){ return m.src!=='manual'; });   // the board's too: nobody types numbers any more
  if(brOn_() || !(typeof featureOn_==='function' && featureOn_('myscore'))) return sc;
  return sc.filter(function(m){ return m.star; }); }   // only what the leaders starred, all of them together (Dec 2026, Uriah)
function lmScoreRowHtml_(m, meeting){
  var M=lmM_(), wks=M.weeks, h='<div class="card slim lmScoreRow'+(m.star?' star':'')+'" data-lmscore="'+esc(m.id)+'"><div class="lmRowHead"><div style="min-width:0"><b class="lmName">'+esc(m.star ? msRowName_(m) : m.src==='app' ? t(m.name) : m.name)+'</b>'+
    '<div class="rowSub">'+(m.owner ? '👤 '+esc(lmFirst_(m.owner))+' · ' : '')+esc(lmGoalText_(m))+(m.src==='metric' && m.metric ? ' · 🔗 '+esc((m.metric.campus ? campusName(m.metric.campus)+' › ' : '')+t(m.metric.ministry)+' › '+t(m.metric.metric)) : '')+(m.src==='app' ? ' · 📱 '+esc((m.campus ? (m.campus==='both' ? t('Both campuses together') : t(campusName(m.campus)))+' · ' : '')+t('Counted by the app')) : '')+(m.star ? ' · ⭐ '+esc(ms_('starBy',{who:(m.owners||[m.owner]).map(lmFirst_).filter(Boolean).join(', ')})) : '')+'</div></div>'+
    (meeting || m.star ? '' : '<button class="linkbtn inline" data-lmscoreedit="'+esc(m.id)+'">'+esc(t('Edit'))+'</button>')+'</div>';
  var cell=function(w, i){
    var v=m.vals ? m.vals[w.key] : null, on=lmOn_(m, v), lab=i===0 ? t('This week') : i===1 ? t('Last week') : gpT('W{n}',{n:w.week});
    return '<div class="lmWk'+(on===true?' on':on===false?' off':'')+'"><span class="lmWkLab">'+esc(lab)+'</span>'+
      (m.src==='metric' || m.src==='app' || m.star || gpNoTyping_() ? '<span class="lmWkVal">'+esc(m.src==='app' ? msNum_({ kind:m.campus ? 'board' : 'app', app:m.app }, v) : lmNum_(v))+'</span>' : '<input type="text" inputmode="decimal" class="lmWkIn" data-lmval="'+esc(m.id)+'|'+esc(w.key)+'" value="'+esc(v==null?'':v)+'" aria-label="'+esc(m.name+' — '+lab)+'">')+
      '<span class="lmMark" aria-label="'+esc(on===true ? t('On track') : on===false ? t('Off track') : '')+'">'+(on===true?'✓':on===false?'✗':'·')+'</span></div>';
  };
  if(meeting){
    var w1=wks[1]||wks[0], v1=m.vals ? m.vals[w1.key] : null, on1=lmOn_(m, v1);
    h+='<div class="lmWeeks one">'+cell(w1, 1)+'<div class="lmSay '+(on1===true?'on':on1===false?'off':'')+'">'+esc(on1===true ? t('On track') : on1===false ? t('Off track') : t('No number yet'))+'</div>'+
      (on1===true ? '' : '<button class="hospChip" data-lmscoredrop="'+esc(m.id)+'">🗒️ '+esc(t('Add it to the agenda'))+'</button>')+'</div>';
  } else h+='<div class="lmWeeks">'+wks.map(cell).join('')+'</div>';
  if(brOn_()) h+=bdSpark_(m, true);
  return h+'</div>';
}
/* in the board's room: what each campus's own leaders starred, last week's figure against its goal — the same rows as their meeting */
function lmBoardStarsHtml_(){
  var M=lmM_(), st=M.stars||{}, w=M.weeks[1]||M.weeks[0];
  return CAMPUSES.map(function(c){ var l=st[c.id]||[];
    return '<div class="card" style="margin-top:12px" data-lmbdstars="'+esc(c.id)+'"><div class="goalCardTitle">⭐ '+esc(gpT('{campus}: what its leaders are watching',{campus:t(c.name)}))+'</div><p class="hint" style="margin:2px 0 6px">'+esc(t('The numbers on their own meeting’s Scorecard, last week against the goal. To read.'))+'</p>'+
      (l.length ? l.map(function(r){ return bdNumRow_(r, r.vals ? r.vals[w.key] : null, (r.names||[]).map(firstName_).join(', ')); }).join('') : '<p class="sub" style="margin:0">'+esc(t('Its leaders haven’t starred a number yet.'))+'</p>')+'</div>'; }).join('');
}
function lmScoreHtml_(meeting){
  var M=lmM_(), T=lmT_(), h='<div id="lmScore">';
  if(!meeting && !(!brOn_() && typeof featureOn_==='function' && featureOn_('myscore'))) h+='<p class="sub">'+esc(t('Five to fifteen numbers you can count every week — the same ones every quarter. Each has one owner and a goal. Thirteen weeks, the newest first.'))+'</p>';
  var shown=lmScoreShown_(), hid=M.score.length-shown.length;
  var starsOnly=!brOn_() && typeof featureOn_==='function' && featureOn_('myscore');
  if(!shown.length) h+='<div class="card" id="lmScoreNone"><p class="sub" style="margin:0">'+esc(starsOnly ? ms_('noneStarred') : t('No numbers on the scorecard yet.'))+'</p></div>';
  shown.forEach(function(m){ h+=(T.scoreForm && T.scoreForm.id===m.id && !meeting) ? lmScoreFormHtml_() : lmScoreRowHtml_(m, meeting); });
  if(!meeting){
    if(T.scoreForm && !T.scoreForm.id) h+=lmScoreFormHtml_();
    else if(!starsOnly && M.score.filter(function(m){ return !m.star; }).length<15) h+='<button class="btn ghost" id="lmScoreAdd">＋ '+esc(t('Add a number'))+'</button>';
  }
  /* my own numbers, to star right here (Dec 2026, Uriah: "I don't know how to star them to get to … the leadership EOS meeting") */
  if(starsOnly && !meeting && S.myScore && (S.myScore.rows||[]).length && typeof msCardHtml_==='function') h+='<div id="lmMyStars">'+msCardHtml_()+'</div>';
  if(brOn_()) h+=lmBoardStarsHtml_();
  if(hid>0 && !meeting) h+='<p class="hint" id="lmTypedGone">'+esc(ms_('typedGone',{n:hid}))+'</p>';
  if(!brOn_() && typeof wscHtml_==='function') h+=wscHtml_({ where:'meet' });   // projects and tasks, by department, week by week (teams/89-workscore.js)
  if(!brOn_() && !(meeting && lmFun_())) h+=lmLeagueHtml_();   // every ministry with goals, ranked (teams/28-rocks.js)
  return h+'</div>';
}
function lmScoreFormHtml_(){
  var f=lmT_().scoreForm, cam=brOn_() ? (f.campus && f.campus!=='both' ? f.campus : CAMPUSES[0].id) : S.me.campus, deps=getDepartments(cam), mins=f.dept && deps[f.dept] ? Object.keys(deps[f.dept]) : [];
  var mets=(f.dept && f.ministry) ? metricsFor(cam, f.dept, f.ministry) : [];
  var opt=function(v, cur, label){ return '<option value="'+esc(v)+'"'+(cur===v?' selected':'')+'>'+esc(label)+'</option>'; };
  var h='<div class="card" id="lmScoreForm"><label class="f" style="margin-top:0">'+esc(t('What do we count?'))+'</label><input type="text" data-lmsf="name" maxlength="80" value="'+esc(f.name||'')+'" placeholder="'+esc(t('e.g. 1-on-1s held this week'))+'">'+
    '<label class="f">'+esc(t('Who owns it'))+'</label>'+ppickHtml_({ key:'lmso', people:lmTeam_(), chosen:f.owner ? [f.owner] : [], multi:false, open:true, placeholder:t('Type a name…'),
      onPick:function(id){ lmT_().scoreForm.owner=id; render(); }, onRemove:function(){ lmT_().scoreForm.owner=''; render(); } })+
    '<label class="f">'+esc(t('Goal'))+'</label><div class="lmAddRow"><select data-lmsf="dir" data-lmre="1" aria-label="'+esc(t('At least or at most'))+'">'+opt('gte', f.dir, t('At least (≥)'))+opt('lte', f.dir, t('At most (≤)'))+'</select>'+
    '<input type="text" inputmode="decimal" data-lmsf="goal" value="'+esc(f.goal==null?'':f.goal)+'" placeholder="'+esc(t('a number'))+'" aria-label="'+esc(t('Goal'))+'"></div>'+
    '<label class="f">'+esc(t('Where does the number come from?'))+'</label><div class="leadFilters">'+(gpNoTyping_() ? '' : '<button class="leadSeg'+(f.src!=='metric' && f.src!=='app'?' on':'')+'" data-lmsrc="manual">✏️ '+esc(t('We type it each week'))+'</button>')+
    '<button class="leadSeg'+(f.src==='metric'?' on':'')+'" data-lmsrc="metric">🔗 '+esc(t('A ministry’s number'))+'</button>'+
    '<button class="leadSeg'+(f.src==='app'?' on':'')+'" data-lmsrc="app">📱 '+esc(t('Counted by the app'))+'</button></div>';
  if(f.src==='app'){
    if(brOn_()) h+='<select data-lmsf="campus" aria-label="'+esc(t('Campus'))+'">'+[{ id:'both', name:'Both campuses together' }].concat(CAMPUSES).map(function(c){ return opt(c.id, f.campus||'both', t(c.name)); }).join('')+'</select>';
    h+='<select data-lmsf="app" aria-label="'+esc(t('Which number'))+'"><option value="">'+esc(t('— which number —'))+'</option>'+(lmM_().appScore||[]).map(function(a){ return opt(a.key, f.app, t(a.name)); }).join('')+'</select>'+
      '<p class="hint" style="margin:4px 0 0">'+esc(t('It counts itself from what people already do in the app — nothing to type.'))+'</p>';
  }
  if(f.src==='metric'){
    if(brOn_()) h+='<select data-lmsf="campus" data-lmre="1" aria-label="'+esc(t('Campus'))+'">'+CAMPUSES.map(function(c){ return opt(c.id, cam, t(c.name)); }).join('')+'</select>';   // the board's scorecard takes a number from either campus
    h+='<select data-lmsf="dept" data-lmre="1" aria-label="'+esc(t('Department'))+'"><option value="">'+esc(t('— department —'))+'</option>'+Object.keys(deps).map(function(d){ return opt(d, f.dept, t(d)); }).join('')+'</select>'+
      '<select data-lmsf="ministry" data-lmre="1" aria-label="'+esc(t('Ministry'))+'"><option value="">'+esc(t('— ministry —'))+'</option>'+mins.map(function(m){ return opt(m, f.ministry, t(m)); }).join('')+'</select>'+
      '<select data-lmsf="metric" aria-label="'+esc(t('Which number'))+'"><option value="">'+esc(t('— which number —'))+'</option>'+mets.map(function(m){ return opt(m, f.metric, t(m)); }).join('')+'</select>'+
      '<p class="hint" style="margin:4px 0 0">'+esc(t('It fills itself in from what that ministry enters each week.'))+'</p>';
  }
  h+='<div class="btnRow" style="margin-top:10px"><button class="btn" id="lmScoreSave">'+esc(t('Save'))+'</button><button class="btn ghost" id="lmScoreCancel">'+esc(t('Cancel'))+'</button></div>';
  if(f.id) h+='<button class="linkbtn teamDelete" id="lmScoreDel">'+esc(t('Take it off the scorecard'))+'</button>';
  return h+'</div>';
}

/* ---------- rocks ---------- */
/* a rock is drawn the one way the whole app draws it (rockHtml_, teams/28-rocks.js), with the meeting's own attributes */
function lmRockHtml_(r, meeting){ return rockHtml_(r, { p:'lmrock', edit:true, meeting:meeting, drop:true }); }
function lmRocksHtml_(meeting){
  var T=lmT_(), which=meeting ? 'now' : (T.rockQ==='next' ? 'next' : 'now'), Q=lmQ_(which), rocks=lmRocks_(which), h='<div id="lmRocks">';
  if(!meeting){
    var N=lmQ_('next'), C=lmQ_('now');
    h+='<p class="sub">'+esc(brOn_() ? t('The three to seven things the board must get done this quarter — each member’s, and the whole board’s.') : t('The three to seven things that must get done this quarter — each person’s, and the team’s. Every ministry has its own rocks too, on its Rocks tab.'))+'</p>'+
      '<div class="leadFilters"><button class="leadSeg'+(which==='now'?' on':'')+'" data-lmrq="now">'+esc(gpT('This quarter · Q{q} {year}',{q:C.q, year:C.year}))+'</button>'+
      '<button class="leadSeg'+(which==='next'?' on':'')+'" data-lmrq="next">'+esc(gpT('Next · Q{q} {year}',{q:N.q, year:N.year}))+'</button></div>';
  }
  var owners=[], seen={}; rocks.forEach(function(r){ var k=r.owner||''; if(!seen[k]){ seen[k]=1; owners.push(k); } });
  owners.sort(function(a,b){ return a==='' ? -1 : b==='' ? 1 : String(staffName_(a)).localeCompare(String(staffName_(b))); });
  if(!rocks.length) h+='<div class="card"><p class="sub" style="margin:0">'+esc(gpT('No rocks for Q{q} yet.',{q:Q.q}))+'</p></div>';
  owners.forEach(function(k){
    var list=rocks.filter(function(r){ return (r.owner||'')===k; }), on=list.filter(function(r){ return r.status!=='off'; }).length;
    h+='<div class="card lmRockGroup" data-lmrockowner="'+esc(k||'team')+'"><div class="lmRowHead"><div class="goalCardTitle">'+(k ? '👤 '+esc(staffName_(k) || t('Someone who has left')) : '🤝 '+esc(t('The whole team')))+'</div><span class="hint">'+esc(gpT('{d} of {n} on track',{d:on, n:list.length}))+'</span></div>'+
      list.map(function(r){ return (T.rockForm && T.rockForm.id===r.id && !meeting) ? lmRockFormHtml_() : lmRockHtml_(r, meeting); }).join('')+'</div>';
  });
  if(!meeting){
    if(T.rockForm && !T.rockForm.id) h+=lmRockFormHtml_();
    else h+='<button class="btn ghost" id="lmRockAdd">＋ '+esc(t('Add a leadership rock'))+'</button>';
  }
  /* in the livelier meeting the Rocks part is the team's rocks and the ones leaders starred; each department's fold away */
  if(!brOn_() && typeof rkStarredHtml_==='function' && typeof featureOn_==='function' && featureOn_('myscore')) h+=rkStarredHtml_(S.me.campus, which);
  if(!brOn_()){ var dg=rkDeptGroupsHtml_(S.me.campus, which, { meeting:meeting });   // each department's rocks, with their projects (teams/28-rocks.js)
    h+=(meeting && lmFun_()) ? '<details class="lfFold" id="lfDeptRocks"'+(lmT_().funDept?' open':'')+' ontoggle="lmT_().funDept=this.open"><summary>🏢 '+esc(lf_('deptRocks'))+'</summary>'+dg+'</details>' : dg; }
  return h+'</div>';
}
function lmRockFormHtml_(){
  var f=lmT_().rockForm;
  var h='<div class="card" id="lmRockForm"><label class="f" style="margin-top:0">'+esc(t('The rock'))+'</label><input type="text" data-lmrf="title" maxlength="120" value="'+esc(f.title||'')+'" placeholder="'+esc(t('e.g. The new dorm is open by the end of the quarter'))+'">'+
    '<label class="f">'+esc(t('Whose is it?'))+'</label>'+ppickHtml_({ key:'lmro', people:lmTeam_(), chosen:f.owner ? [f.owner] : [], multi:false, open:true, placeholder:t('Type a name — or leave empty for the whole team'),
      onPick:function(id){ lmT_().rockForm.owner=id; render(); }, onRemove:function(){ lmT_().rockForm.owner=''; render(); } })+
    (f.owner ? '' : '<p class="hint" style="margin:4px 0 0">🤝 '+esc(t('Nobody picked: it is the whole team’s rock.'))+'</p>')+
    rkScorePickHtml_('data-lmrf="scoreId"', f.scoreId)+
    '<label class="f">'+esc(t('A short note (optional)'))+'</label><input type="text" data-lmrf="note" maxlength="300" value="'+esc(f.note||'')+'" placeholder="'+esc(t('What done looks like, or where it stands'))+'">'+
    '<div class="btnRow" style="margin-top:10px"><button class="btn" id="lmRockSave">'+esc(t('Save'))+'</button><button class="btn ghost" id="lmRockCancel">'+esc(t('Cancel'))+'</button></div>';
  if(f.id) h+='<button class="linkbtn teamDelete" id="lmRockDel">'+esc(t('Delete this rock'))+'</button>';
  return h+'</div>';
}

/* ---------- headlines ---------- */
function lmHeadsHtml_(meeting){
  var M=lmM_(), kind=lmT_().hlKind==='hard' ? 'hard' : 'good', h='<div id="lmHeads">';
  if(!meeting) h+='<p class="sub">'+esc(t('One line of good or hard news about our staff or the people we serve. Add them through the week; they are read at the meeting and kept with it.'))+'</p>';
  h+='<div class="card">';
  if(!M.headlines.length) h+='<p class="sub" style="margin:0 0 8px">'+esc(t('No headlines yet this week.'))+'</p>';
  M.headlines.forEach(function(x){
    h+='<div class="lmLine '+esc(x.kind)+'"><span aria-hidden="true">'+(x.kind==='hard'?'💔':'🎉')+'</span><span class="lmLineText">'+esc(x.text)+'<span class="lmLineBy"> — '+esc(lmFirst_(x.by))+'</span></span>'+
      (meeting ? '<button class="hospChip" data-lmhldrop="'+esc(x.id)+'" title="'+esc(t('Add it to the agenda'))+'" aria-label="'+esc(t('Add it to the agenda'))+'">🗒️</button>' : '')+
      '<button class="lwDel" data-lmhldel="'+esc(x.id)+'" aria-label="'+esc(t('Remove'))+'">×</button></div>';
  });
  h+='<div class="leadFilters lmKind"><button class="leadSeg'+(kind==='good'?' on':'')+'" data-lmhk="good">🎉 '+esc(t('Good news'))+'</button><button class="leadSeg'+(kind==='hard'?' on':'')+'" data-lmhk="hard">💔 '+esc(t('Hard news'))+'</button></div>'+
    '<div class="lmAddRow">'+lmIn_('hl', t('A headline, in one line'), 200, ' id="lmHlText"')+'<button class="btn small" id="lmHlAdd">'+esc(t('Add'))+'</button></div></div>';
  return h+'</div>';
}

/* ---------- to-dos: the board's little tasks, a week at a time ---------- */
function lmTodoAddHtml_(key, cardId){
  var T=lmT_(), ok='own:'+key;
  return '<div class="lmTodoAdd"><div class="lmAddRow">'+lmIn_(key, t('A task: one action, one person, seven days'), 200, ' data-lmtodoin="'+esc(key)+'"')+'<button class="btn small" data-lmtodoadd="'+esc(key)+'" data-lmcard="'+esc(cardId||'')+'">'+esc(t('Add'))+'</button></div>'+
    ppickHtml_({ key:'lmt_'+key, people:lmTeam_(), chosen:T.d[ok] ? [T.d[ok]] : [], multi:false, open:true, placeholder:t('Who owns it — type a name'),
      onPick:function(id){ lmT_().d[ok]=id; render(); }, onRemove:function(){ lmT_().d[ok]=''; render(); } })+(typeof rtMeetPickHtml_==='function' ? rtMeetPickHtml_(key) : '')+'</div>';
}
function lmTodosHtml_(meeting){
  var W=lmTodoWeek_(), h='<div id="lmTodos">';
  if(!meeting) h+='<p class="sub">'+esc(brOn_() ? t('A Task is one action for one person, due in seven days. These are the tasks on the cards of the board’s Kanban.') : t('A task is one action for one person, due in seven days. These are the tasks on the board’s cards — the same ones as in GP Tasks.'))+'</p>';
  h+='<div class="card"><div class="lmRowHead"><div class="goalCardTitle">'+esc(t('Last week’s tasks'))+'</div>'+
    '<b class="lmPct'+(W.pct==null ? '' : W.pct>=90 ? ' on' : ' off')+'" id="lmTodoPct">'+(W.pct==null ? '—' : esc(gpT('{d} of {n} done',{d:W.done, n:W.total}))+' · '+W.pct+'%')+'</b></div>'+
    '<div class="hint" style="margin:0 0 6px">'+esc(t('We aim for nine in ten done.'))+'</div>';
  if(!W.list.length) h+='<p class="sub" style="margin:0">'+esc(t('Nothing was due this week.'))+'</p>';
  W.list.forEach(function(x){
    var key=esc(x.c.id)+'|'+esc(x.tk.id);
    h+='<div class="lmTodo'+(x.tk.done?' done':'')+'"><label class="leadTaskTick"><input type="checkbox" data-lmtick="'+key+'"'+(x.tk.done?' checked':'')+'> <span>'+esc(x.tk.text)+'</span></label>'+
      '<div class="leadTaskSub">'+(x.tk.owner ? '👤 '+esc(lmFirst_(x.tk.owner))+' · ' : '')+(x.tk.due ? '📅 '+esc(hospDate_(x.tk.due))+' · ' : '')+esc(x.c.title)+'</div>'+
      (x.tk.done ? '' : x.carried ? '<div class="hint">↻ '+esc(t('Carried on a week.'))+'</div>' : '<div class="lmTodoBtns"><button class="hospChip" data-lmcarry="'+key+'">↻ '+esc(t('Carry it on a week'))+'</button><button class="hospChip" data-lmtododrop="'+key+'">🗒️ '+esc(t('Add it to the agenda'))+'</button></div>')+'</div>';
  });
  if(W.later) h+='<div class="hint" style="margin:8px 0 0">'+esc(gpT('{n} more are not due yet.',{n:W.later}))+'</div>';
  h+='</div><div class="card"><div class="goalCardTitle" style="margin-bottom:6px">＋ '+esc(t('A new task'))+'</div>'+lmTodoAddHtml_('todo', '')+
    '<p class="hint" style="margin:6px 0 0">'+esc(brOn_() ? t('It is due in seven days, and stays on the board’s own Kanban.') : t('It lands in that person’s GP Tasks, due in seven days.'))+'</p></div>';
  return h+'</div>';
}

/* ---------- past meetings ---------- */
function lmPastHtml_(){
  var past=(lmM_().past||[]).slice().reverse(), T=lmT_(), h='<div id="lmPast">';
  if(!past.length) return h+'<div class="card"><p class="sub" style="margin:0">'+esc(t('No meetings on record yet. End a meeting and it is kept here.'))+'</p></div></div>';
  var rated=past.filter(function(p){ return p.avg!=null; }).slice(0,12).reverse();
  if(rated.length){
    h+='<div class="card" id="lmTrend"><div class="goalCardTitle" style="margin-bottom:6px">'+esc(t('How we rated our meetings'))+'</div><div class="lmTrend" role="img" aria-label="'+esc(rated.map(function(p){ return hospDate_(p.date)+' '+p.avg; }).join(', '))+'">'+
      rated.map(function(p){ return '<div class="lmTrendCol"><span class="lmTrendN">'+esc(p.avg)+'</span><span class="lmTrendBar" style="height:'+Math.round(p.avg*6)+'px"></span><span class="lmTrendD">'+esc(hospDate_(p.date))+'</span></div>'; }).join('')+'</div></div>';
  }
  past.forEach(function(p){
    var mins=p.mins||{};
    h+='<details class="card lmPastItem" data-lmpast="'+esc(p.id)+'"'+(T.pastOpen===p.id?' open':'')+'><summary><b>'+esc(hospDate_(p.date)+' '+String(p.date).slice(0,4))+'</b> <span class="hint">· '+esc(gpT('{n} min',{n:p.total}))+
      (p.avg!=null ? ' · ⭐ '+esc(p.avg) : '')+(p.todo && p.todo.pct!=null ? ' · ☑️ '+p.todo.pct+'%' : '')+' · 🗒️ '+(p.solved||[]).length+'</span></summary>'+
      '<div class="lbWho"><span>'+esc(t('Led by'))+'</span><b>'+esc((p.leader && p.leader.name) || '—')+'</b></div>'+
      '<div class="lbWho"><span>'+esc(t('There'))+'</span><b>'+esc((p.present||[]).map(function(x){ return firstName_(x.name); }).join(', ') || '—')+'</b></div>'+
      '<div class="lbWho"><span>'+esc(t('Time'))+'</span><b>'+esc(gpT('{n} of {m} minutes',{n:p.total, m:p.planned||90}))+'</b></div>'+
      '<div class="lmPastMins">'+LM_PARTS.map(function(k){ return '<span>'+LM_INFO[k].icon+' '+(mins[k]||0)+'</span>'; }).join('')+'</div>';
    if(p.todo && p.todo.total) h+='<div class="lbWho"><span>'+esc(t('Tasks'))+'</span><b>'+esc(gpT('{d} of {n} done',{d:p.todo.done, n:p.todo.total}))+' · '+p.todo.pct+'%</b></div>';
    var list=function(title, rows){ return rows.length ? '<div class="lbListH">'+title+'</div><ul class="lbTopics">'+rows.map(function(x){ return '<li>'+x+'</li>'; }).join('')+'</ul>' : ''; };
    h+=list('🗒️ '+esc(t('Agenda items decided')), (p.solved||[]).map(function(x){ return '<b>'+esc(x.title)+'</b> — '+esc(x.decision); }))+
      list('☑️ '+esc(t('New tasks')), (p.newTodos||[]).map(function(x){ return esc(x.text)+(x.owner ? ' — '+esc(firstName_(x.owner)) : ''); }))+
      list('📣 '+esc(t('Headlines')), (p.headlines||[]).map(function(x){ return (x.kind==='hard'?'💔 ':'🎉 ')+esc(x.text); }))+
      list('📨 '+esc(t('To tell our teams')), (p.messages||[]).map(function(x){ return esc(x); }));
    if(p.staffPlan && lmSpHas_(p.staffPlan)) h+='<div class="lbListH">📋 '+esc(t('Tuesday’s staff meeting'))+'</div><div class="lmSpText">'+esc(lmStaffText_(p.staffPlan, p.messages))+'</div>'+
      '<button class="btn ghost small" data-lmspcopy="'+esc(p.id)+'">📋 '+esc(t('Copy for the group chat'))+'</button>';
    if((p.ratings||[]).length) h+='<div class="lbListH">⭐ '+esc(t('Ratings'))+'</div><div class="lmPastMins">'+p.ratings.map(function(x){ return '<span>'+esc(firstName_(x.name))+' '+x.n+'</span>'; }).join('')+'</div>';
    h+='</details>';
  });
  return h+'</div>';
}

/* ---------- running the meeting: one part a screen ---------- */
function lmSpent_(){
  var r=lmM_().run, k=lmParts_()[r.part], live=Math.max(0, (lmNowMs_()-Date.parse(r.partAt))/1000), sp=r.spent||{}, total=live;
  LM_PARTS.forEach(function(x){ total+=Number(sp[x])||0; });
  return { part:(Number(sp[k])||0)+live, total:total };
}
function lmTick_(){
  var pc=document.getElementById('lmPartClock'), tc=document.getElementById('lmTotalClock'); if(!pc || !tc || !S.meet || !S.meet.run) return;
  var M=S.meet, sp=lmSpent_(), k=lmParts_()[M.run.part], pm=lmMin_(k)*60, tm=LM_PARTS.reduce(function(a,x){ return a+lmMin_(x); },0)*60;
  pc.textContent=lmClock_(sp.part)+' / '+lmClock_(pm); pc.classList.toggle('over', sp.part>pm);
  tc.textContent=lmClock_(sp.total)+' / '+lmClock_(tm); tc.classList.toggle('over', sp.total>tm);
  lfTickBar_(sp.part, pm);
}
setInterval(lmTick_, 1000);
document.addEventListener('visibilitychange', function(){ if(document.visibilityState==='visible' && S.meet && S.meet.run && S.auth && document.getElementById('lmRun')) lmLoad_(true); });
function lmRunHtml_(){
  if(typeof l10Run_==='function' && l10Run_()) return l10RunHtml_();
  var M=lmM_(), r=M.run, PARTS=lmParts_(), k=PARTS[r.part]||PARTS[0], I=lmInfo_(k), last=r.part===PARTS.length-1;
  var h='<div id="lmRun"'+(lmFun_() ? ' class="lfRun"' : '')+' data-lmpartnow="'+k+'">'+(lmFun_() ? '<button class="linkbtn inline lfLeave" id="lfLeave">← '+esc(lf_('leave'))+'</button>' : '')+'<div class="lmBar"><div class="lmBarTop"><span class="lmStep">'+esc(gpT('Part {n} of {m}',{n:r.part+1, m:LM_PARTS.length}))+'</span>'+
    '<span class="lmClocks"><span class="lmClock" id="lmPartClock" title="'+esc(t('This part'))+'">0:00</span><span class="lmClock total" id="lmTotalClock" title="'+esc(t('The whole meeting'))+'">0:00</span></span></div>'+
    '<h3 class="lmRunTitle">'+I.icon+' '+esc(lmName_(I))+'</h3>'+
    '<div class="lmDots">'+PARTS.map(function(x, i){ return '<button class="lmDot'+(i===r.part?' on':i<r.part?' past':'')+'" data-lmpart="'+i+'" aria-label="'+esc(lmName_(lmInfo_(x)))+'" title="'+esc(lmName_(lmInfo_(x)))+'">'+LM_INFO[x].icon+'</button>'; }).join('')+'</div></div>'+
    '<div class="lmLedBy run">🎤 '+esc(gpT('Led by {name}',{name:lmWho_(r.leader) || '—'}))+' · <button class="linkbtn inline" id="lmRefresh">↻ '+esc(t('Check again'))+'</button></div>'+
    (lmFun_() ? lfRunTopHtml_(k, I) : '<div class="lmCoach"><p class="lmDo"><b aria-hidden="true">✓</b> '+esc(t(I.yes))+'</p><p class="lmDont"><b aria-hidden="true">✗</b> '+esc(t(I.no))+'</p></div>');
  if(lmFun_()) h+=lfPartSumHtml_(k);
  h+= k==='checkin' ? lmCheckinHtml_() : k==='score' ? lmScoreHtml_(true) : k==='rocks' ? lmRocksHtml_(true) : k==='headlines' ? lmHeadsHtml_(true) : k==='todos' ? lmTodosHtml_(true) : k==='issues' ? lmIssuesHtml_() : lmWrapHtml_();
  h+='<div class="btnRow lmNav">'+(r.part>0 ? '<button class="btn ghost" id="lmBack">‹ '+esc(t('Back'))+'</button>' : '')+
    (last ? '<button class="btn" id="lmEnd">🏁 '+esc(t('End the meeting'))+'</button>' : '<button class="btn" id="lmNext">'+esc(gpT('Next: {part}',{part:lmName_(lmInfo_(PARTS[r.part+1]))}))+' ›</button>')+'</div>'+
    '<div class="lmFoot"><button class="linkbtn inline teamDelete" id="lmCancel">'+esc(t('Started by mistake? Cancel this meeting'))+'</button></div>';
  return h+'</div>';
}
function lmCheckinHtml_(){
  var r=lmM_().run, here=r.present||[], people=leadOwnerOptions_();
  here.forEach(function(id){ if(!people.some(function(p){ return p.id===id; })) people.push({ id:id, name:staffName_(id) || '—' }); });
  if(lmFun_()) return lfCheckinHtml_(people, here);
  return '<div class="card" id="lmCheckin"><div class="goalCardTitle" style="margin-bottom:6px">'+esc(t('Who is here?'))+'</div><div class="chips">'+people.map(function(p){
    var on=here.indexOf(p.id)>-1; return '<button class="hospChip'+(on?' on':'')+'" data-lmhere="'+esc(p.id)+'" aria-pressed="'+on+'">'+(on?'✓ ':'')+esc(firstName_(p.name))+'</button>'; }).join('')+'</div>'+
    '<p class="hint" style="margin:8px 0 0">'+esc(gpT('{n} here',{n:here.length}))+'</p></div>';
}
function lmIssuesHtml_(){
  if(typeof lkOn_==='function' && lkOn_()) return lkAgendaHtml_(true);
  var M=lmM_(), r=M.run, T=lmT_(), issues=lmIssues_(), top=(r.top||[]).filter(function(id){ return issues.some(function(c){ return c.id===id; }); });
  var cur=r.issue && issues.filter(function(c){ return c.id===r.issue; })[0], h='<div id="lmIssues">';
  if(cur){
    var ik='identify:'+cur.id, dk='decision:'+cur.id; if(T.d[ik]==null) T.d[ik]=r.identify||'';
    h+='<div class="card" id="lmIds" data-lmissue="'+esc(cur.id)+'"><div class="leadNextLabel">'+esc(t('On the table'))+'</div><h3 style="margin:2px 0 4px">'+esc(cur.title)+'</h3>'+(cur.notes ? '<p class="sub lmIssueNotes">'+esc(cur.notes)+'</p>' : '')+
      '<div class="lmIdsStep"><b>1 · '+esc(t('Identify'))+'</b><span class="hint"> '+esc(t('What do we really need to decide? One sentence.'))+'</span></div>'+
      '<input type="text" id="lmIdentify" data-lmd="'+esc(ik)+'" maxlength="300" value="'+esc(T.d[ik]||'')+'" placeholder="'+esc(t('What we need to decide is…'))+'" aria-label="'+esc(t('What we need to decide is…'))+'">'+
      '<div class="lmIdsStep"><b>2 · '+esc(t('Discuss'))+'</b><span class="hint"> '+esc(t('Everyone says what they think, once. No repeating, no side roads.'))+'</span></div>'+
      '<div class="lmIdsStep"><b>3 · '+esc(t('Solve'))+'</b><span class="hint"> '+esc(t('Decide. Write the decision, and a task for whoever acts on it.'))+'</span></div>'+
      '<textarea id="lmDecision" data-lmd="'+esc(dk)+'" rows="3" maxlength="600" placeholder="'+esc(t('We decided…'))+'" aria-label="'+esc(t('We decided…'))+'">'+esc(T.d[dk]||'')+'</textarea>';
    var tasks=leadTasks_(cur);
    if(tasks.length) h+='<ul class="lbTopics lmIssueTodos">'+tasks.map(function(tk){ return '<li>☑️ '+esc(tk.text)+(tk.owner ? ' — '+esc(lmFirst_(tk.owner)) : '')+'</li>'; }).join('')+'</ul>';
    h+=lmTodoAddHtml_('itodo', cur.id)+
      '<div class="btnRow" style="margin-top:10px"><button class="btn" id="lmSolve">✓ '+esc(t('Decided — write it on the card'))+'</button><button class="btn ghost" id="lmIssueBack">'+esc(t('Not today — back to the list'))+'</button></div>'+'</div>';
  } else {
    h+='<div class="card"><div class="lmRowHead"><div class="goalCardTitle">'+esc(t('The agenda'))+'</div><span class="hint">'+esc(gpT('{n} picked of 3',{n:top.length}))+'</span></div>'+
      '<p class="hint" style="margin:0 0 6px">'+esc(t('Tap the three that matter most, in order. Then work on number 1.'))+'</p>';
    if(!issues.length) h+='<p class="sub" style="margin:0 0 8px">'+esc(t('Nothing on the agenda yet. Add what we need to talk about.'))+'</p>';
    issues.forEach(function(c){ var n=top.indexOf(c.id);
      h+='<button class="lmIssue'+(n>-1?' picked':'')+'" data-lmrank="'+esc(c.id)+'" aria-pressed="'+(n>-1)+'"><span class="lmRank">'+(n>-1 ? (n+1) : '')+'</span><span class="lmIssueTitle">'+lmTopicTag_(c)+esc(c.title)+(c.owner ? '<span class="lmLineBy"> — '+esc(lmFirst_(c.owner))+'</span>' : '')+'</span></button>'; });
    /* this meeting's topics on the schedule, not yet on the list: one tap puts each there */
    var tr=leadTuesFor_(r.date), sug=((tr && tr.topics) || []).filter(function(x){ return !((S.lead.cards)||[]).some(function(c){ return c.title.toLowerCase()===String(x).toLowerCase(); }); });
    if(sug.length) h+='<div class="lbListH">📌 '+esc(t('From today’s topics'))+'</div><div class="chips">'+sug.map(function(x, i){ return '<button class="hospChip" data-lmtopic="'+i+'">＋ '+esc(x)+'</button>'; }).join('')+'</div>';
    T.sug=sug;
    h+='<div style="margin-top:10px">'+lmKindChipsHtml_(T.addKind||'', 'data-lmkind')+'</div><div class="lmAddRow">'+lmIn_('issue', t('A problem, an event, a question…'), 160, ' id="lmIssueText"')+'<button class="btn small" id="lmIssueAdd">'+esc(t('Add'))+'</button></div>';
    /* a project that needs the team comes in as an agenda item, tagged Project */
    var pr=brOn_() ? [] : lmProjects_().filter(function(c){ return !issues.some(function(x){ return x.title.toLowerCase()===c.title.toLowerCase(); }); });
    if(pr.length) h+='<details class="lmBring" id="lmBring"><summary>🔨 '+esc(t('A project needs the team? Bring it in'))+'</summary><div class="chips">'+pr.map(function(c){ return '<button class="hospChip" data-lmbring="'+esc(c.id)+'">＋ '+esc(c.title)+'</button>'; }).join('')+'</div></details>';
    if(top.length){ var first=issues.filter(function(c){ return c.id===top[0]; })[0]; h+='<button class="btn" id="lmWork">'+esc(gpT('Work on number 1: {title}',{title:first.title}))+'</button>'; }
    h+='</div>';
  }
  /* the Kanban in the meeting (Dec 2026, Andrew: "maybe putting the kanban board into the meeting when we start it"): one tap,
     and "← Meeting" comes back to this part */
  h+='<div class="lmSeeBoard"><button class="linkbtn inline" id="lmSeeBoard" data-leadtab="board" data-lmfilter="agenda">🗂️ '+esc(t('See the agenda on the board'))+'</button>'+
    (brOn_() ? '' : '<button class="linkbtn inline" id="lmSeeProjects" data-leadtab="board" data-lmfilter="project">🔨 '+esc(t('See the projects'))+'</button>')+'</div>';
  if((r.solved||[]).length) h+='<div class="card" id="lmSolved"><div class="goalCardTitle" style="margin-bottom:6px">✓ '+esc(gpT('Decided today · {n}',{n:r.solved.length}))+'</div>'+r.solved.map(function(x){ return '<div class="lmLine"><span class="lmLineText"><b>'+esc(x.title)+'</b> — '+esc(x.decision)+'</span></div>'; }).join('')+'</div>';
  return h+'</div>';
}
function lmWrapHtml_(){
  var M=lmM_(), r=M.run, tasks={}, h='<div id="lmWrap">';
  ((S.lead && S.lead.cards) || []).forEach(function(c){ leadTasks_(c).forEach(function(tk){ tasks[tk.id]=tk; }); });
  var made=(r.todos||[]).map(function(id){ return tasks[id]; }).filter(Boolean);
  var b3=!brOn_() && typeof featureOn_==='function' && (featureOn_('projects') || !!r.l10);   // a task into its owner's big 3 (in beta, with projects)
  h+='<div class="card" id="lmNewTodos"><div class="goalCardTitle" style="margin-bottom:6px">☑️ '+esc(gpT('New tasks · {n}',{n:made.length}))+'</div>'+
    (made.length ? made.map(function(tk){ return '<div class="lmLine"><span class="lmLineText">'+esc(tk.text)+'<span class="lmLineBy"> — '+esc(lmFirst_(tk.owner) || t('nobody yet'))+(tk.due ? ' · '+esc(hospDate_(tk.due)) : '')+'</span></span>'+(b3 && tk.owner ? big3Btn_('data-lmbig3', tk.id, (M.big3||{})[tk.id]) : '')+'</div>'; }).join('') : '<p class="sub" style="margin:0 0 6px">'+esc(t('None yet. Read back who is doing what.'))+'</p>')+
    (b3 && made.length ? '<p class="hint" style="margin:4px 0 8px">'+esc(dm_(M.big3Next ? 'big3Next' : 'big3Now'))+'</p>' : '')+lmTodoAddHtml_('wtodo', '')+'</div>';
  h+='<div class="card" id="lmMsgs"><div class="goalCardTitle" style="margin-bottom:6px">📨 '+esc(t('What do we need to tell our teams?'))+'</div>'+
    (r.messages||[]).map(function(x, i){ return '<div class="lmLine"><span class="lmLineText">'+esc(x)+'</span><button class="lwDel" data-lmmsgdel="'+i+'" aria-label="'+esc(t('Remove'))+'">×</button></div>'; }).join('')+
    '<div class="lmAddRow">'+lmIn_('msg', t('One message, in one line'), 200, ' id="lmMsgText"')+'<button class="btn small" id="lmMsgAdd">'+esc(t('Add'))+'</button></div></div>';
  var staffH=brOn_() ? '' : lmStaffHtml_(r);   // livelier: the rating comes first, the staff meeting's plan after it
  if(!lmFun_()) h+=staffH;
  var all=S.me.isAdmin || r.by===S.me.id || (r.leader && r.leader.id===S.me.id), rated=Object.keys(r.ratings||{}), sum=0;
  rated.forEach(function(id){ sum+=Number(r.ratings[id])||0; });
  var people=(r.present||[]).slice(); if(people.indexOf(S.me.id)===-1) people.push(S.me.id);
  h+='<div class="card" id="lmRate"><div class="lmRowHead"><div class="goalCardTitle">⭐ '+esc(t('Rate the meeting, 1 to 10'))+'</div><b id="lmAvg">'+(rated.length ? (lmFun_() ? lfMood_(sum/rated.length)+' ' : '')+esc(gpT('Average {n}',{n:Math.round(sum/rated.length*10)/10})) : '—')+'</b></div>'+
    '<p class="hint" style="margin:0 0 6px">'+esc(t('Did we start and end on time, stay on track, and solve what mattered? Under 8: say in a sentence what would make it better.'))+'</p>'+
    (lmFun_() ? lfRateMeHtml_(r) : '')+
    people.filter(function(id){ return !(lmFun_() && id===S.me.id); }).map(function(id){ var v=r.ratings ? r.ratings[id] : null, can=all || id===S.me.id;
      return '<div class="lmSetRow"><span>'+esc(staffName_(id) || '—')+'</span><select data-lmrate="'+esc(id)+'"'+(can?'':' disabled')+' aria-label="'+esc(gpT('{name}’s rating',{name:firstName_(staffName_(id)||'')}))+'"><option value="">—</option>'+
        [1,2,3,4,5,6,7,8,9,10].map(function(n){ return '<option value="'+n+'"'+(Number(v)===n?' selected':'')+'>'+n+'</option>'; }).join('')+'</select></div>'; }).join('')+'</div>';
  if(lmFun_()) h+=staffH;
  return h+'</div>';
}

/* ---------- the Tuesday staff meeting, planned in the wrap-up (Dec 2026, Andrew: "at the end, you will be able to
   plan the tuesday staff meeting and able to copy and paste to send to our leadership groupchat") ----------
   run.staffPlan = {date, time, place, lead, translate, worship, agenda:[…], note}; leadMeetUpdate({staffPlan}) keeps it,
   leadMeetEnd puts it in the meeting's record. The message is built here, with what we tell our teams as the
   announcements. Typing never redraws the page: each box saves a moment after the last key (lmSpChanged_). */
function lmIsoLocal_(d){ return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'); }
function lmNextTue_(iso){ var d=iso ? new Date(iso+'T12:00:00') : new Date(); if(isNaN(d)) d=new Date(); do { d.setDate(d.getDate()+1); } while(d.getDay()!==2); return lmIsoLocal_(d); }
function lmSpHas_(p){ return !!(p && (p.lead || p.translate || p.worship || p.note || p.time || p.place || (p.agenda||[]).length)); }
function lmSpPlan_(r){
  if(r.staffPlan && typeof r.staffPlan==='object') return Object.assign({ date:'', time:'', place:'', lead:'', translate:'', worship:'', note:'' }, r.staffPlan, { agenda:(r.staffPlan.agenda||[]).slice() });
  var last=((lmM_().past||[]).slice().reverse().filter(function(p){ return p.staffPlan; })[0] || {}).staffPlan || {};
  return { date:lmNextTue_(r.date), time:last.time||'', place:last.place||'', lead:'', translate:'', worship:'', agenda:[], note:'' };   // the usual time and place carry over
}
function lmStaffText_(p, msgs){
  var L=[], d=p.date ? new Date(p.date+'T12:00:00') : null, ag=(p.agenda||[]).filter(Boolean), ms=(msgs||[]).filter(Boolean);
  L.push('📋 '+t('Staff meeting')+(d && !isNaN(d) ? ' — '+t(LM_DAYS[d.getDay()])+' '+hospDate_(p.date) : '')+(p.time ? ', '+p.time : '')+(p.place ? ' · '+p.place : ''));
  if(p.lead) L.push('🎤 '+gpT('Leads: {name}',{name:p.lead}));
  if(p.translate) L.push('🗣️ '+gpT('Translates: {name}',{name:p.translate}));
  if(p.worship) L.push('🎵 '+gpT('Worship: {name}',{name:p.worship}));
  if(ag.length){ L.push(''); L.push('🗒️ '+t('Agenda')); ag.forEach(function(a, i){ L.push((i+1)+'. '+a); }); }
  if(ms.length){ L.push(''); L.push('📣 '+t('Announcements')); ms.forEach(function(m){ L.push('• '+m); }); }
  if(p.note){ L.push(''); L.push(p.note); }
  return L.join('\n');
}
function lmStaffHtml_(r){
  var p=lmSpPlan_(r), text=lmStaffText_(p, r.messages);
  var f=function(k, label, ph, max, type){ return '<div class="lmSpF"><label class="f">'+esc(label)+'</label><input type="'+(type||'text')+'" data-lmsp="'+k+'" maxlength="'+max+'" value="'+esc(p[k]||'')+'" placeholder="'+esc(ph)+'"></div>'; };
  return '<div class="card" id="lmStaff"><div class="goalCardTitle" style="margin-bottom:4px">📋 '+esc(t('Plan Tuesday’s staff meeting'))+'</div>'+
    '<p class="hint" style="margin:0 0 6px">'+esc(t('Fill it in together, then copy it into the leadership group chat. What we tell our teams (above) goes in as the announcements.'))+'</p>'+
    '<div class="lmSpGrid">'+f('date', t('Day'), '', 10, 'date')+f('time', t('Time'), t('e.g. 8:00 am'), 20)+'</div>'+
    f('lead', t('Who leads'), t('A name'), 60)+'<div class="lmSpGrid">'+f('translate', t('Who translates'), t('A name'), 60)+f('worship', t('Who leads worship'), t('A name'), 60)+'</div>'+
    f('place', t('Where'), t('e.g. the main hall'), 80)+
    '<label class="f">🗒️ '+esc(t('Agenda'))+'</label>'+
    (p.agenda.length ? '<ol class="lmSpAgenda" id="lmSpAgenda">'+p.agenda.map(function(a, i){ return '<li><span class="lmLineText">'+esc(a)+'</span><button class="lwDel" data-lmspdel="'+i+'" aria-label="'+esc(t('Remove'))+'">×</button></li>'; }).join('')+'</ol>' : '')+
    '<div class="lmAddRow">'+lmIn_('spag', t('An agenda item'), 200, ' id="lmSpAgText"')+'<button class="btn small" id="lmSpAgAdd">'+esc(t('Add'))+'</button></div>'+
    '<label class="f">'+esc(t('A note (optional)'))+'</label><textarea data-lmsp="note" maxlength="400" rows="2">'+esc(p.note||'')+'</textarea>'+
    '<div class="lbListH">'+esc(t('The message'))+'</div><div class="lmSpText" id="lmSpText">'+esc(text)+'</div>'+
    '<div class="lmSpBtns"><button class="btn" id="lmSpCopy">📋 '+esc(t('Copy for the group chat'))+'</button>'+
      (navigator.share ? '<button class="btn ghost" id="lmSpShare">'+esc(t('Share'))+'</button>' : '')+
      '<a class="btn ghost" id="lmSpTg" target="_blank" rel="noopener" href="https://t.me/share/url?url=&text='+encodeURIComponent(text)+'">Telegram</a></div></div>';
}
function lmSpChanged_(p){
  var r=S.meet && S.meet.run; if(!r) return;
  r.staffPlan=p; S.meetSpPend=p;
  var text=lmStaffText_(p, r.messages), el=document.getElementById('lmSpText'), tg=document.getElementById('lmSpTg');
  if(el) el.textContent=text; if(tg) tg.href='https://t.me/share/url?url=&text='+encodeURIComponent(text);
  clearTimeout(S.meetSpT); S.meetSpT=setTimeout(lmSpSend_, 700);
}
function lmSpSend_(){
  if(!S.meetSpPend) return;
  if(S.meetBusy || S.meetSpFly){ clearTimeout(S.meetSpT); S.meetSpT=setTimeout(lmSpSend_, 300); return; }   // one save at a time, so an older answer can't land last
  var p=S.meetSpPend; S.meetSpPend=null; S.meetSpFly=p;
  run('leadMeetUpdate',[S.auth.user,S.auth.pin,{ staffPlan:p }],function(d){ S.meetSpFly=null;
    if(d && d.ok) lmApply_(d);   // no redraw: whoever is typing keeps their place
    else { if(!S.meetSpPend) S.meetSpPend=p; showMsg(t((d && LM_ERR[d.err]) || 'Could not save')); } },
    function(){ S.meetSpFly=null; if(!S.meetSpPend) S.meetSpPend=p; showMsg(t('No connection — try again when you are online.')); });
}

/* ---------- binding ---------- */
/* Who is here, by itself (Dec 2026, Andrew: "before the person who initiates this meeting starts the meeting, their face will show up
   highlighted, just by them going on to it … you don't have to manually tap the names … and then being able to go through it
   together"). While the Meeting tab is open the page says so every LM_HERE_POLL (leadMeetHere); the answer is the whole meeting, so the
   faces light up as people open it, and once it runs every phone follows the part it is on. Nothing typed is ever redrawn under a finger. */
var LM_HERE_POLL=30000, LM_HERE_RUN=6000;   // before it starts / while it runs (so every phone follows the part soon after the leader moves on)
function lmHereNow_(){ var M=lmM_(), h=(M && M.hereNow) || []; if(S.me && h.indexOf(S.me.id)===-1) h=h.concat([S.me.id]); return h; }
function lmLobbyHtml_(){
  var people=leadOwnerOptions_(), here=lmHereNow_(), roster=S.roster||[], n=people.filter(function(p){ return here.indexOf(p.id)>-1; }).length;
  var face=function(p){ var who=roster.filter(function(x){ return x.id===p.id; })[0] || { name:p.name }; try { return avatarHtml(who, 'lfFace'); } catch(e){ return '<span class="lfFace lfInit">'+esc(String(firstName_(p.name)||'?').charAt(0))+'</span>'; } };
  return '<div class="lmLobby" id="lmLobby"><div class="lmLobbyHead"><b>👋 '+esc(gpT('Here now · {n}',{n:n}))+'</b><span class="hint">'+esc(t('Faces light up as people open the meeting'))+'</span></div>'+
    '<div class="lfFaces lmLobbyFaces">'+people.map(function(p){ var on=here.indexOf(p.id)>-1;
      return '<span class="lfPerson'+(on?' on':'')+'" data-lmlobby="'+esc(p.id)+'">'+face(p)+'<span class="lfPName">'+esc(firstName_(p.name))+'</span>'+(on?'<span class="lfTick" aria-hidden="true">✓</span>':'')+'</span>'; }).join('')+'</div></div>';
}
function lmHereSig_(){ var M=lmM_(); if(!M) return ''; var r=M.run; return JSON.stringify([(M.hereNow||[]).slice().sort(), r ? [r.part, (r.present||[]).slice().sort(), r.leader, r.issue, (r.top||[]).join()] : 0, (M.past||[]).length]); }
function lmHere_(){
  if(!S.auth || !S.auth.user || S.meetHereBusy || !document.getElementById('leadMeet')) return;
  S.meetHereBusy=true; S.meetHereAt=Date.now(); var before=lmHereSig_(), had=!!(lmM_() && lmM_().run) || !!S.meetGone;
  run('leadMeetHere',[S.auth.user,S.auth.pin],function(d){ S.meetHereBusy=false;
    if(!(d && d.ok && Array.isArray(d.parts))) return;
    lmApply_(d);
    if(had && !d.run){ S.meetGone=false; S.meetPend=null; lmEnded_(); render(); return; }   // someone ended it: everyone lands on the same closing page
    var a=document.activeElement, typing=a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName) && a.closest && a.closest('#leadMeet');
    if(lmHereSig_()!==before && !typing && !S.meetBusy && !S.meetPend) render();
  }, function(){ S.meetHereBusy=false; });
}
/* The meeting was ended on another phone (Dec 2026, Uriah: "it errored out at the end, as we were finishing"): the others used to get
   "The meeting has already ended" and a Start button — and started a second meeting. Now every phone shows the record of the one just held. */
function lmEnded_(){ var T=lmT_(), p=(lmM_() && lmM_().past||[])[0]; T.sec=null; T.set=null;
  var q10=((lmM_() && lmM_().past)||[]).slice(-1)[0];   // an L10 meeting ends on its recap, on every phone (teams/94-l10.js)
  if(q10 && q10.l10 && q10.date===todayStr() && !brOn_() && typeof l10DoneHtml_==='function'){ T.l10Done=q10.id; T.l10Board=false; showMsg(t('The meeting has ended. Here is its record.'), 5000); window.scrollTo(0,0); return; }
  if(p && p.date===todayStr()){ if(lmFun_()){ T.funDone=p.id; } else { T.sec='past'; T.pastOpen=p.id; } }
  showMsg(t('The meeting has ended. Here is its record.'), 5000); window.scrollTo(0,0); }
function lmHereLoop_(){
  if(S.meetHereT) return;
  S.meetHereT=setInterval(function(){
    if(!document.getElementById('leadMeet')){ clearInterval(S.meetHereT); S.meetHereT=null; return; }
    var M=lmM_(), gap=M && M.run ? LM_HERE_RUN : LM_HERE_POLL;
    if(document.visibilityState==='visible' && Date.now()-(S.meetHereAt||0)>=gap-1500) lmHere_();
  }, LM_HERE_RUN);
}
function bindMeeting_(){
  var go=document.getElementById('lbMeetGo'); if(go) go.onclick=function(){ gpTap(); S.lwTab='board'; lwTabKeep_('board'); S.leadTab='meet'; render(); window.scrollTo(0,0); };
  var root=document.getElementById('leadMeet'); if(!root) return;
  if(document.getElementById('lmMyStars') && typeof bindMyScore_==='function') bindMyScore_();
  if(!S.meet && !S.meetLoading && !S.meetErr) lmLoad_();
  if(!S.meetHereAt || Date.now()-S.meetHereAt>LM_HERE_POLL-2000) lmHere_();   // I'm here: my face lights up on everyone's phone
  lmHereLoop_();
  var rt=document.getElementById('lmRetry'); if(rt) rt.onclick=function(){ S.meetErr=''; S.leadErr=''; lmLoad_(true); render(); };
  if(!S.meet || !S.lead) return;
  var T=lmT_(), M=S.meet, on=function(sel, fn){ root.querySelectorAll(sel).forEach(function(el){ el.onclick=function(e){ gpTap(); fn(el, e); }; }); };
  var id=function(x, fn){ var el=document.getElementById(x); if(el) el.onclick=function(e){ gpTap(); fn(el, e); }; };
  var enter=function(inputId, btnId){ var el=document.getElementById(inputId); if(el) el.onkeydown=function(e){ if(e.key==='Enter'){ e.preventDefault(); var b=document.getElementById(btnId); if(b) b.click(); } }; };
  root.querySelectorAll('[data-lmd]').forEach(function(el){ el.oninput=function(){ T.d[el.getAttribute('data-lmd')]=el.value; }; });
  var g=document.getElementById('lmGuide'); if(g) g.ontoggle=function(){ T.guide=g.open; };
  on('[data-lmsec]', function(b){ T.sec=b.getAttribute('data-lmsec'); T.scoreForm=null; T.rockForm=null; render(); });
  id('lmPlanWho', function(){ S.leadTab='tues'; render(); });
  /* settings */
  id('lmSetOpen', function(){ T.set=T.set ? null : { day:lmDay_(), minutes:Object.assign({}, M.minutes) }; render(); });
  id('lmSetCancel', function(){ T.set=null; render(); });
  var sd=document.getElementById('lmSetDay'); if(sd) sd.onchange=function(){ T.set.day=Number(sd.value); };
  root.querySelectorAll('[data-lmsetmin]').forEach(function(el){ el.oninput=function(){ T.set.minutes[el.getAttribute('data-lmsetmin')]=el.value; }; });
  id('lmSetSave', function(){ lmCall_('saveLeadMeetSettings',[{ day:T.set.day, minutes:T.set.minutes }], function(){ T.set=null; S.ltOpen=null; S.ltDraft=null; showMsg(t('Saved')); }); });
  /* an issue from anywhere */
  id('lmIssueAdd', function(){ var v=(T.d.issue||'').trim(); if(!v){ showMsg(t('Write the agenda item first.')); return; } T.d.issue=''; lmDrop_(v, '', T.addKind||''); });
  on('[data-lmkind]', function(b){ var k=b.getAttribute('data-lmkind'); T.addKind = T.addKind===k ? '' : k; render(); });
  var wh=document.getElementById('lmWhat'); if(wh) wh.ontoggle=function(){ T.what=wh.open; };
  enter('lmIssueText', 'lmIssueAdd');
  /* scorecard */
  id('lmScoreAdd', function(){ T.scoreForm={ id:'', name:'', owner:'', goal:'', dir:'gte', src:brOn_() ? 'app' : gpNoTyping_() ? 'metric' : 'manual', dept:'', ministry:'', metric:'' }; render(); });
  on('[data-lmscoreedit]', function(b){ var m=M.score.filter(function(x){ return x.id===b.getAttribute('data-lmscoreedit'); })[0]; if(!m) return;
    T.scoreForm={ id:m.id, name:m.name, owner:m.owner||'', goal:m.goal==null?'':m.goal, dir:m.dir, src:m.src, app:m.app||'', campus:m.metric?m.metric.campus||'':m.campus||'', dept:m.metric?m.metric.dept:'', ministry:m.metric?m.metric.ministry:'', metric:m.metric?m.metric.metric:'' }; render(); });
  root.querySelectorAll('[data-lmsf]').forEach(function(el){ var k=el.getAttribute('data-lmsf'), f=T.scoreForm; if(!f) return;
    var set=function(){ f[k]=el.value; if(k==='app' && !String(f.name||'').trim()){ var a=(M.appScore||[]).filter(function(x){ return x.key===el.value; })[0]; if(a){ f.name=a.name; render(); return; } } if(k==='campus'){ f.dept=''; f.ministry=''; f.metric=''; } if(k==='dept'){ f.ministry=''; f.metric=''; } if(k==='ministry') f.metric=''; if(el.getAttribute('data-lmre')) render(); };
    if(el.tagName==='SELECT') el.onchange=set; else el.oninput=set; });
  on('[data-lmsrc]', function(b){ T.scoreForm.src=b.getAttribute('data-lmsrc'); render(); });
  id('lmScoreCancel', function(){ T.scoreForm=null; render(); });
  id('lmScoreSave', function(){ var f=T.scoreForm;
    if(!String(f.name||'').trim()){ showMsg(t('Give it a name first.')); return; }
    if(f.src==='metric' && !(f.dept && f.ministry && f.metric)){ showMsg(t('Pick the department, the ministry and the number.')); return; }
    if(f.src==='app' && !f.app){ showMsg(t('Pick which number the app counts.')); return; }
    lmCall_('saveLeadScore',[{ id:f.id, name:f.name, owner:f.owner, goal:String(f.goal).replace(/,/g,''), dir:f.dir, src:f.src, app:f.app||'', campus:f.campus||'both', metric:{ campus:brOn_() ? (f.campus && f.campus!=='both' ? f.campus : CAMPUSES[0].id) : '', dept:f.dept, ministry:f.ministry, metric:f.metric } }], function(){ T.scoreForm=null; showMsg(t('Saved')); }); });
  id('lmScoreDel', function(){ if(!gpAsk_(t('Take this number off the scorecard? Its weeks of numbers go with it.'))) return; lmCall_('deleteLeadScore',[T.scoreForm.id], function(){ T.scoreForm=null; }); });
  root.querySelectorAll('[data-lmval]').forEach(function(el){ el.onchange=function(){ var p=el.getAttribute('data-lmval').split('|'); lmCall_('saveLeadScoreValue',[p[0], p[1], el.value.trim()]); }; });
  on('[data-lmscoredrop]', function(b){ var m=M.score.filter(function(x){ return x.id===b.getAttribute('data-lmscoredrop'); })[0]; if(!m) return; var w=M.weeks[1]||M.weeks[0], v=m.vals[w.key];
    lmDrop_(gpT('Scorecard: {name}',{name:m.name}), lmGoalText_(m)+' · '+gpT('W{n}',{n:w.week})+': '+lmNum_(v), 'issue'); });
  /* rocks */
  on('[data-lmrq]', function(b){ T.rockQ=b.getAttribute('data-lmrq'); T.rockForm=null; render(); });
  id('lmRockAdd', function(){ var Q=lmQ_(T.rockQ); T.rockForm={ id:'', title:'', owner:'', note:'', scoreId:'', status:'on', year:Q.year, q:Q.q }; render(); });
  id('lmHubBack', function(){ T.sec=null; T.scoreForm=null; T.rockForm=null; render(); window.scrollTo(0,0); });
  if(!brOn_() && root.querySelector('[data-rock],[data-rkadd],[data-rkproj],[data-rkprojadd],[data-rkcarry]')) bindRocks_();   // the departments' rocks are the Rocks tab's own
  var rockOf=function(rid){ return (M.rocks||[]).filter(function(x){ return x.id===rid; })[0]; };
  on('[data-lmrockedit]', function(b){ var r=rockOf(b.getAttribute('data-lmrockedit')); if(r){ T.rockForm={ id:r.id, title:r.title, owner:r.owner||'', okrId:r.okrId||'', scoreId:r.scoreId||'', note:r.note||'', status:r.status, year:r.year, q:r.q }; render(); } });
  root.querySelectorAll('[data-lmrf]').forEach(function(el){ var k=el.getAttribute('data-lmrf'); var set=function(){ if(T.rockForm) T.rockForm[k]=el.value; }; if(el.tagName==='SELECT') el.onchange=set; else el.oninput=set; });
  id('lmRockCancel', function(){ T.rockForm=null; render(); });
  id('lmRockSave', function(){ var f=T.rockForm; if(!String(f.title||'').trim()){ showMsg(t('Give it a name first.')); return; } lmCall_('saveLeadRock',[f], function(){ T.rockForm=null; showMsg(t('Saved')); }); });
  id('lmRockDel', function(){ if(!gpAsk_(t('Delete this rock?'))) return; lmCall_('deleteLeadRock',[T.rockForm.id], function(){ T.rockForm=null; }); });
  on('[data-lmrockst]', function(b){ var p=b.getAttribute('data-lmrockst').split('|'), r=rockOf(p[0]); if(!r || r.status===p[1]) return;
    var x=Object.assign({}, r, { status:p[1] }); if(p[1]==='done') x.pct=100; else if(rockPctOf_(r)>=100) x.pct=90; lmCall_('saveLeadRock',[x]); });
  rkBindSliders_('lmrock', function(rid, v){ var r=rockOf(rid); if(!r || v===rockPctOf_(r)) return; lmCall_('saveLeadRock',[Object.assign({}, r, { pct:v, status:rkPctStatus_(r, v) })]); });
  on('[data-lmrockdrop]', function(b){ var r=rockOf(b.getAttribute('data-lmrockdrop')); if(r) lmDrop_(gpT('Rock off track: {title}',{title:r.title}), (r.owner ? staffName_(r.owner)+'. ' : '')+(r.note||''), 'issue'); });
  /* headlines */
  on('[data-lmhk]', function(b){ T.hlKind=b.getAttribute('data-lmhk'); render(); });
  id('lmHlAdd', function(){ var v=(T.d.hl||'').trim(); if(!v) return; lmCall_('saveLeadHeadline',[{ text:v, kind:T.hlKind==='hard'?'hard':'good' }], function(){ T.d.hl=''; }); });
  enter('lmHlText', 'lmHlAdd');
  on('[data-lmhldel]', function(b){ lmCall_('deleteLeadHeadline',[b.getAttribute('data-lmhldel')]); });
  on('[data-lmhldrop]', function(b){ var x=M.headlines.filter(function(q){ return q.id===b.getAttribute('data-lmhldrop'); })[0]; if(x) lmDrop_(x.text, ''); });
  /* to-dos */
  var taskOf=function(key){ var p=key.split('|'), c=(S.lead.cards||[]).filter(function(x){ return x.id===p[0]; })[0], tk=c && leadTasks_(c).filter(function(x){ return x.id===p[1]; })[0]; return tk ? { c:c, tk:tk } : null; };
  root.querySelectorAll('[data-lmtick]').forEach(function(el){ el.onchange=function(){ var x=taskOf(el.getAttribute('data-lmtick')); if(x) lmSaveTask_(x.c.id, x.tk, { done:el.checked }); }; });
  on('[data-lmcarry]', function(b){ var x=taskOf(b.getAttribute('data-lmcarry')); if(!x) return; var d=new Date(); d.setHours(12,0,0,0); d.setDate(d.getDate()+7); lmSaveTask_(x.c.id, x.tk, { due:calIso_(d) }); showMsg(t('Carried on a week.'));
    if(M.run) lmPatch_({ carried:(M.run.carried||[]).concat([x.tk.id]) }); });
  on('[data-lmtododrop]', function(b){ var x=taskOf(b.getAttribute('data-lmtododrop')); if(x) lmDrop_(gpT('Not done: {text}',{text:x.tk.text}), (x.tk.owner ? staffName_(x.tk.owner)+' · ' : '')+x.c.title, 'issue'); });
  on('[data-lmtodoadd]', function(b){ var key=b.getAttribute('data-lmtodoadd'), v=(T.d[key]||'').trim(); if(!v){ showMsg(t('Write the task first.')); return; }
    lmCall_('leadMeetTodo',[{ text:v, owner:T.d['own:'+key]||'', cardId:b.getAttribute('data-lmcard')||'', cardTitle:t('Meeting tasks'), rockId:T.d['rock:'+key]||'' }], function(){ var hadRock=!!T.d['rock:'+key]; T.d[key]=''; T.d['own:'+key]=''; T.d['rock:'+key]=''; if(hadRock){ S.gpt=null; if(typeof rtRefresh_==='function') rtRefresh_(); } if(S.ppick['lmt_'+key]) S.ppick['lmt_'+key].q=''; showMsg(brOn_() ? t('Added') : t('Added — it is in their GP Tasks.')); }); });
  root.querySelectorAll('[data-lmtodoin]').forEach(function(el){ el.onkeydown=function(e){ if(e.key==='Enter'){ e.preventDefault(); var b=root.querySelector('[data-lmtodoadd="'+el.getAttribute('data-lmtodoin')+'"]'); if(b) b.click(); } }; });
  /* past */
  root.querySelectorAll('[data-lmpast]').forEach(function(d){ d.ontoggle=function(){ if(d.open) T.pastOpen=d.getAttribute('data-lmpast'); else if(T.pastOpen===d.getAttribute('data-lmpast')) T.pastOpen=null; }; });
  /* running it */
  id('lmStart', function(){ if(((S.meet.past||[])[0]||{}).date===todayStr() && !gpAsk_(t('A meeting was already held today. Start another one?'))) return;
    lmCall_('leadMeetStart',[typeof l10On_==='function' && l10On_() ? { l10:true } : {}], function(d){ T.set=null; if(d.already) showMsg(t('A meeting is already going — you’ve joined it.')); window.scrollTo(0,0); }); });
  on('[data-lmspcopy]', function(b){ var p=(M.past||[]).filter(function(x){ return x.id===b.getAttribute('data-lmspcopy'); })[0]; if(p && p.staffPlan) gpCopyText_(lmStaffText_(p.staffPlan, p.messages)); });
  bindLmFun_(root, T, M);
  if(typeof bindL10_==='function') bindL10_(root, T, M);
  var r=M.run; if(!r){ return; }
  lmTick_();
  var goPart=function(n){ lmCall_('leadMeetUpdate',[{ part:n }], function(){ window.scrollTo(0,0); }); };
  id('lmNext', function(){ goPart(r.part+1); });
  id('lmBack', function(){ goPart(r.part-1); });
  on('[data-lmpart]', function(b){ var n=Number(b.getAttribute('data-lmpart')); if(n!==r.part) goPart(n); });
  id('lmRefresh', function(){ lmLoad_(true); showMsg(t('Checking…')); });
  id('lmCancel', function(){ if(!gpAsk_(t('Cancel this meeting? Nothing is recorded. The tasks and cards already made stay.'))) return; lmCall_('leadMeetEnd',[{ cancel:true }], function(){ window.scrollTo(0,0); }); });
  id('lmEnd', function(){ var wasL10=!!r.l10; lmCall_('leadMeetEnd',[{}], function(d){ if(wasL10 && typeof l10Ended_==='function'){ l10Ended_(d); return; } if(lmFun_()){ T.sec=null; T.funDone=d.ended||((S.meet.past||[])[0]||{}).id||null; T.funPop=true; window.scrollTo(0,0); return; } T.sec='past'; T.pastOpen=d.ended||null; showMsg(t('Meeting ended — it is in Past meetings.')); window.scrollTo(0,0); try{ gpConfetti(document.getElementById('leadMeet')); }catch(e){} }); });
  on('[data-lmhere]', function(b){ var pid=b.getAttribute('data-lmhere'), here=(r.present||[]).slice(), i=here.indexOf(pid); if(i>-1) here.splice(i,1); else here.push(pid); lmPatch_({ present:here }); });
  /* issues */
  on('[data-lmrank]', function(b){ var cid=b.getAttribute('data-lmrank'), issues=lmIssues_(), top=(r.top||[]).filter(function(x){ return issues.some(function(c){ return c.id===x; }); }), i=top.indexOf(cid);
    if(i>-1) top.splice(i,1); else { if(top.length>=3){ showMsg(t('Three at a time. Tap one to take it off first.')); return; } top.push(cid); }
    lmPatch_({ top:top }); });
  on('[data-lmtopic]', function(b){ var x=(T.sug||[])[Number(b.getAttribute('data-lmtopic'))]; if(x) lmDrop_(x, ''); });
  on('[data-lmbring]', function(b){ var c=lmProjects_().filter(function(x){ return x.id===b.getAttribute('data-lmbring'); })[0]; if(c) lmDrop_(c.title, (c.rockId && rkFind_(c.rockId) ? '🪨 '+rkFind_(c.rockId).title+'. ' : '')+(c.notes||''), 'project'); });
  id('lmWork', function(){ lmCall_('leadMeetUpdate',[{ issue:r.top[0] }], function(){ window.scrollTo(0,0); }); });
  var idn=document.getElementById('lmIdentify'); if(idn) idn.onchange=function(){ lmCall_('leadMeetUpdate',[{ identify:idn.value }], null, true); };
  id('lmIssueBack', function(){ lmCall_('leadMeetUpdate',[{ issue:'' }]); });
  id('lmSolve', function(){ var cid=r.issue, dec=(T.d['decision:'+cid]||'').trim(); if(!dec){ showMsg(t('Write the decision first.')); return; }
    lmCall_('leadMeetSolve',[{ cardId:cid, issue:T.d['identify:'+cid]||'', decision:dec }], function(){ delete T.d['decision:'+cid]; delete T.d['identify:'+cid]; showMsg(lmFun_() ? lf_('decided') : t('Solved. On to the next.')); if(lmFun_()) T.funPop=true; window.scrollTo(0,0); }); });
  /* wrap up */
  on('[data-lmbig3]', function(b){ var id3=b.getAttribute('data-lmbig3'); lmCall_('leadMeetBig3',[id3, !(M.big3||{})[id3]], function(d){ if(Array.isArray(d.goals)) S.goals=d.goals; }); });
  id('lmMsgAdd', function(){ var v=(T.d.msg||'').trim(); if(!v) return; lmCall_('leadMeetUpdate',[{ messages:(r.messages||[]).concat([v]) }], function(){ T.d.msg=''; }); });
  enter('lmMsgText', 'lmMsgAdd');
  if(document.getElementById('lmStaff') && r){
    var spRun=function(){ return (S.meet && S.meet.run) || r; };   // the meeting as it is now — an answer may have replaced it since this was drawn
    root.querySelectorAll('[data-lmsp]').forEach(function(el){ el.oninput=function(){ var p=lmSpPlan_(spRun()); p[el.getAttribute('data-lmsp')]=el.value; lmSpChanged_(p); }; });
    id('lmSpAgAdd', function(){ var v=(T.d.spag||'').trim(); if(!v) return; var p=lmSpPlan_(spRun()); if(p.agenda.length>=15){ showMsg(t('That is as many as it can hold.')); return; } p.agenda.push(v); T.d.spag=''; lmSpChanged_(p); render(); });
    enter('lmSpAgText', 'lmSpAgAdd');
    on('[data-lmspdel]', function(b){ var p=lmSpPlan_(spRun()); p.agenda.splice(Number(b.getAttribute('data-lmspdel')),1); lmSpChanged_(p); render(); });
    id('lmSpCopy', function(){ gpCopyText_(lmStaffText_(lmSpPlan_(spRun()), spRun().messages)); });
    id('lmSpShare', function(){ try { navigator.share({ text:lmStaffText_(lmSpPlan_(spRun()), spRun().messages) }).catch(function(){}); } catch(e){} });
  }
  on('[data-lmmsgdel]', function(b){ var list=(r.messages||[]).slice(); list.splice(Number(b.getAttribute('data-lmmsgdel')),1); lmCall_('leadMeetUpdate',[{ messages:list }]); });
  root.querySelectorAll('[data-lmrate]').forEach(function(el){ el.onchange=function(){ var pid=el.getAttribute('data-lmrate'), x={}; x[pid]=el.value; lmCall_('leadMeetUpdate',[pid===S.me.id ? { rating:el.value } : { ratings:x }]); }; });
}


/* ---------- The meeting, livelier (beta part `meetfun`; Dec 2026, Uriah: "keep improving the eos meeting and … make it as easy and
   fun youthy as possible") ----------
   The same meeting — seven parts, two clocks, the same saves — drawn lighter while the part is on (lmFun_; never in the Advisory
   Board's room):
     the run's top     one short line a part (LF_TAG) with the coaching lines folded under "How this part works" (#lfCoach), and
                       a bar that runs down with the part's minutes (#lfBar: green, amber in the last fifth, red once over)
     a part's score    #lfSum: scorecard and rocks "n of m on track", tasks their % — with a word for how it's going
     check-in          a question of the week to warm up (LF_ICE, by week; 🎲 #lfIceNext), faces to tap for who is here, Everyone
     the agenda        a decision pops confetti
     the rating        my own as ten taps ([data-lfrate]) and a face for the average
     the end           "That's a wrap!" on the meeting's page (#lfDone): the rating, decisions, to-dos done, minutes against the plan,
                       weeks in a row — worked out from the record just written
   Nothing new is stored. Words inline {en, km} (LF_TX), Khmer a draft. */
var LF_TX={
  how:{en:'How this part works',km:'របៀបដែលផ្នែកនេះដំណើរការ'}, leave:{en:'Overview (the meeting keeps going)',km:'ទិដ្ឋភាពទូទៅ (កិច្ចប្រជុំនៅបន្ត)'}, deptRocks:{en:'Each department’s rocks',km:'ថ្មធំរបស់នាយកដ្ឋាននីមួយៗ'},
  tag_checkin:{en:'Good news first. Thirty seconds each.',km:'ដំណឹងល្អមុនគេ។ ម្នាក់សាមសិបវិនាទី។'},
  tag_score:{en:'On track or off track. That’s all.',km:'ដើរតាមផែនការ ឬមិនដើរតាមផែនការ។ ប៉ុណ្ណឹងបានហើយ។'},
  tag_rocks:{en:'Each rock: on track, or off track.',km:'ថ្មធំនីមួយៗ៖ ដើរតាមផែនការ ឬអត់។'},
  tag_headlines:{en:'One line each. Good news or hard news.',km:'ម្នាក់មួយបន្ទាត់។ ដំណឹងល្អ ឬដំណឹងពិបាក។'},
  tag_todos:{en:'Done, or not done. No stories.',km:'ធ្វើរួច ឬមិនទាន់។ មិនបាច់រៀបរាប់។'},
  tag_issues:{en:'Pick three. Solve one at a time.',km:'ជ្រើសបី។ ដោះស្រាយម្ដងមួយ។'},
  tag_wrap:{en:'Who does what, what we tell our teams, and a score.',km:'នរណាធ្វើអ្វី យើងប្រាប់ក្រុមអ្វី និងពិន្ទុមួយ។'},
  ice:{en:'Warm-up question',km:'សំណួរកម្ដៅ'}, iceNext:{en:'Another one',km:'សំណួរផ្សេង'},
  here:{en:'Who is here? Tap each face.',km:'នរណានៅទីនេះ? ចុចលើមុខម្នាក់ៗ។'}, everyone:{en:'Everyone is here',km:'គ្រប់គ្នានៅទីនេះ'},
  nHere:{en:'{n} of {m} here',km:'{n} ក្នុងចំណោម {m} នៅទីនេះ'}, allHere:{en:'Everyone is here — let’s go!',km:'គ្រប់គ្នានៅទីនេះ — តោះចាប់ផ្ដើម!'},
  onTrack:{en:'{d} of {n} on track',km:'{d} ក្នុងចំណោម {n} ដើរតាមផែនការ'}, todoPct:{en:'{d} of {n} done · {p}%',km:'ធ្វើរួច {d} ក្នុងចំណោម {n} · {p}%'},
  w_all:{en:'All green!',km:'បៃតងទាំងអស់!'}, w_most:{en:'Looking good.',km:'ល្អណាស់។'}, w_some:{en:'Off-track ones go to the agenda.',km:'អ្វីដែលមិនត្រូវគោលដៅ ដាក់ទៅរបៀបវារៈ។'},
  w_todoHit:{en:'Nine in ten — that’s the goal!',km:'ប្រាំបួនក្នុងដប់ — នោះជាគោលដៅ!'}, w_todoMiss:{en:'We aim for nine in ten.',km:'យើងតម្រង់ប្រាំបួនក្នុងដប់។'},
  decided:{en:'Decided! On to the next.',km:'សម្រេចហើយ! បន្តទៅមួយទៀត។'},
  rateMe:{en:'Your score',km:'ពិន្ទុរបស់អ្នក'},
  wrap:{en:'That’s a wrap!',km:'ចប់ហើយ!'}, s_rate:{en:'rating',km:'ពិន្ទុ'}, s_dec:{en:'decided',km:'បានសម្រេច'}, s_todo:{en:'tasks done',km:'កិច្ចការបានធ្វើ'}, s_new:{en:'new tasks',km:'កិច្ចការថ្មី'}, s_min:{en:'minutes',km:'នាទី'},
  onTime:{en:'On time!',km:'ទាន់ពេល!'}, over:{en:'{n} min over',km:'លើស {n} នាទី'},
  streak:{en:'{n} weeks in a row',km:'{n} សប្តាហ៍ជាប់គ្នា'}, lastRate:{en:'last time {n}',km:'លើកមុន {n}'},
  seeRec:{en:'See the record',km:'មើលកំណត់ត្រា'}, done:{en:'Done',km:'រួចរាល់'}
};
var LF_ICE=[
  {en:'What made you laugh this week?',km:'សប្តាហ៍នេះ អ្វីធ្វើឱ្យអ្នកសើច?'},
  {en:'One thing you’re thankful for today?',km:'ថ្ងៃនេះ អ្នកអរគុណចំពោះអ្វីមួយ?'},
  {en:'Best thing you ate this week?',km:'សប្តាហ៍នេះ អ្នកបានញ៉ាំអ្វីឆ្ងាញ់ជាងគេ?'},
  {en:'Where did you see God at work this week?',km:'សប្តាហ៍នេះ អ្នកឃើញព្រះធ្វើការនៅឯណា?'},
  {en:'A win from your team this week?',km:'ជ័យជម្នះមួយពីក្រុមរបស់អ្នកសប្តាហ៍នេះ?'},
  {en:'What song is stuck in your head?',km:'បទចម្រៀងអ្វីកំពុងជាប់ក្នុងក្បាលអ្នក?'},
  {en:'Who encouraged you this week?',km:'សប្តាហ៍នេះ នរណាបានលើកទឹកចិត្តអ្នក?'},
  {en:'What are you looking forward to this week?',km:'សប្តាហ៍នេះ អ្នកទន្ទឹងរង់ចាំអ្វី?'},
  {en:'One word for how you’re arriving today?',km:'ពាក្យមួយម៉ាត់ សម្រាប់អារម្មណ៍អ្នកថ្ងៃនេះ?'},
  {en:'What did you learn this week?',km:'សប្តាហ៍នេះ អ្នកបានរៀនអ្វី?'},
  {en:'Something a staff member did that deserves a cheer?',km:'អ្វីមួយដែលបុគ្គលិកម្នាក់បានធ្វើ ហើយគួរទទួលការអបអរ?'},
  {en:'Coffee, tea or sugar cane juice today?',km:'ថ្ងៃនេះ កាហ្វេ តែ ឬទឹកអំពៅ?'},
  {en:'What verse or thought has stayed with you this week?',km:'សប្តាហ៍នេះ ខគម្ពីរ ឬគំនិតអ្វីនៅជាប់នឹងអ្នក?'},
  {en:'Best moment with a student or young person this week?',km:'ពេលល្អបំផុតជាមួយសិស្ស ឬយុវជនសប្តាហ៍នេះ?'}
];
function lf_(k, v){ var x=LF_TX[k]||{}, s=(typeof LANG!=='undefined' && LANG==='km' && x.km) ? x.km : (x.en||k); if(v) Object.keys(v).forEach(function(n){ s=s.split('{'+n+'}').join(v[n]); }); return s; }
function lmFun_(){ return !brOn_() && typeof featureOn_==='function' && featureOn_('meetfun'); }
function lfMood_(n){ n=Number(n); return !(n>0) ? '' : n>=9.5 ? '🤩' : n>=8 ? '😄' : n>=6 ? '🙂' : n>=4 ? '😐' : '😬'; }
function lfRunTopHtml_(k, I){
  return '<div class="lfBar" id="lfBar" aria-hidden="true"><i id="lfBarFill"></i></div><p class="lfTag" id="lfTag">'+esc(lf_('tag_'+k))+'</p>'+
    '<details class="lfCoach" id="lfCoach"'+(lmT_().funCoach?' open':'')+'><summary>'+esc(lf_('how'))+'</summary><div class="lmCoach"><p class="lmDo"><b aria-hidden="true">✓</b> '+esc(t(I.yes))+'</p><p class="lmDont"><b aria-hidden="true">✗</b> '+esc(t(I.no))+'</p></div></details>'; }
function lfTickBar_(spent, planned){ var el=document.getElementById('lfBarFill'); if(!el) return; var left=planned>0 ? Math.max(0, 1-spent/planned) : 0;
  el.style.width=(left*100).toFixed(1)+'%'; el.className=spent>planned ? 'over' : left<0.2 ? 'low' : ''; var b=document.getElementById('lfBar'); if(b) b.classList.toggle('over', spent>planned); }
/* one line on top of a part: how the numbers, the rocks or last week's to-dos stand */
function lfPartSumHtml_(k){ var d=0, n=0, txt='', word='', tone='';
  if(k==='score'){ var M=lmM_(), w1=M.weeks[1]||M.weeks[0]; lmScoreShown_().forEach(function(m){ var o=lmOn_(m, m.vals && w1 ? m.vals[w1.key] : null); if(o!=null){ n++; if(o) d++; } }); }
  else if(k==='rocks'){ var Q=rkQ_('now'), rs=rocksAll_().filter(function(r){ return r.campus===S.me.campus && r.year===Q.year && r.q===Q.q && ((r.dept===BL_DEPT && !r.ministry) || r.star); }); n=rs.length; d=rkOnTrack_(rs); }
  else if(k==='todos'){ var W=lmTodoWeek_(); if(W.pct==null) return ''; var hit=W.pct>=90;
    return '<div class="lfSum '+(hit?'good':'mid')+'" id="lfSum" data-lfpct="'+W.pct+'"><span class="lfSumBig">'+(hit?'🎉':'☑️')+' '+esc(lf_('todoPct',{d:W.done, n:W.total, p:W.pct}))+'</span><span class="lfSumWord">'+esc(lf_(hit?'w_todoHit':'w_todoMiss'))+'</span><span class="lfMeter"><i style="width:'+W.pct+'%"></i></span></div>'; }
  else return '';
  if(!n) return '';
  tone=d===n ? 'good' : d/n>=0.6 ? 'mid' : 'low'; word=lf_(d===n ? 'w_all' : d/n>=0.6 ? 'w_most' : 'w_some'); txt=lf_('onTrack',{d:d, n:n});
  return '<div class="lfSum '+tone+'" id="lfSum"><span class="lfSumBig">'+(d===n?'🔥':'📊')+' '+esc(txt)+'</span><span class="lfSumWord">'+esc(word)+'</span><span class="lfMeter"><i style="width:'+Math.round(d/n*100)+'%"></i></span></div>'; }
function lfIce_(){ var T=lmT_(), n=(T.iceN!=null ? T.iceN : (Number(lmM_().week)||0))%LF_ICE.length, q=LF_ICE[n]; return (typeof LANG!=='undefined' && LANG==='km') ? q.km : q.en; }
function lfCheckinHtml_(people, here){ var all=people.length>0 && people.every(function(p){ return here.indexOf(p.id)>-1; });
  var roster=(S.roster||[]), face=function(p){ var who=roster.filter(function(x){ return x.id===p.id; })[0] || { name:p.name };
    try { return avatarHtml(who, 'lfFace'); } catch(e){ return '<span class="lfFace lfInit">'+esc(String(firstName_(p.name)||'?').charAt(0))+'</span>'; } };
  return '<div class="card lfIce" id="lfIce"><div class="lfIceLab">💬 '+esc(lf_('ice'))+'</div><div class="lfIceQ" id="lfIceQ">'+esc(lfIce_())+'</div><button class="linkbtn inline" id="lfIceNext">🎲 '+esc(lf_('iceNext'))+'</button></div>'+
    '<div class="card" id="lmCheckin"><div class="lmRowHead"><div class="goalCardTitle">'+esc(lf_('here'))+'</div>'+(all ? '' : '<button class="hospChip" id="lfAllHere">✓ '+esc(lf_('everyone'))+'</button>')+'</div>'+
    '<div class="lfFaces">'+people.map(function(p){ var on=here.indexOf(p.id)>-1;
      return '<button class="lfPerson'+(on?' on':'')+'" data-lmhere="'+esc(p.id)+'" aria-pressed="'+on+'">'+face(p)+'<span class="lfPName">'+esc(firstName_(p.name))+'</span>'+(on?'<span class="lfTick" aria-hidden="true">✓</span>':'')+'</button>'; }).join('')+'</div>'+
    '<p class="hint lfHereN'+(all?' all':'')+'" id="lfHereN" style="margin:8px 0 0">'+esc(all ? '🙌 '+lf_('allHere') : lf_('nHere',{n:here.filter(function(id){ return people.some(function(p){ return p.id===id; }); }).length, m:people.length}))+'</p></div>'; }
function lfRateMeHtml_(r){ var v=Number(r.ratings && r.ratings[S.me.id])||0;
  return '<div class="lfRateMe" id="lfRateMe"><div class="lfRateLab">'+esc(lf_('rateMe'))+(v ? ' <b>'+lfMood_(v)+' '+v+'</b>' : '')+'</div><div class="lfRateRow" role="group" aria-label="'+esc(lf_('rateMe'))+'">'+
    [1,2,3,4,5,6,7,8,9,10].map(function(n){ return '<button class="lfRate'+(v===n?' on':'')+'" data-lfrate="'+n+'" aria-pressed="'+(v===n)+'">'+n+'</button>'; }).join('')+'</div></div>'; }
/* weeks in a row with a meeting, ending with the latest one (a gap of more than nine days breaks it) */
function lfStreak_(){ var ds=(lmM_().past||[]).map(function(p){ return p.date; }).filter(Boolean).sort().reverse(), n=0, prev=null;
  for(var i=0;i<ds.length;i++){ var d=Date.parse(ds[i]+'T12:00:00'); if(isNaN(d)) continue; if(prev!=null){ var gap=(prev-d)/86400000; if(gap<1) continue; if(gap>9) break; } n++; prev=d; }
  return n; }
function lfAvg_(p){ var rs=(p && p.ratings) || [], s=0, n=0; rs.forEach(function(x){ var v=Number(x.n); if(v>0){ s+=v; n++; } }); return n ? Math.round(s/n*10)/10 : null; }
function lfStreakHtml_(){ var n=lfStreak_(), last=(lmM_().past||[])[0], a=lfAvg_(last); if(n<2 && a==null) return '';
  return '<div class="lfStreak" id="lfStreak">'+(n>=2 ? '<span>🔥 '+esc(lf_('streak',{n:n}))+'</span>' : '')+(a!=null ? '<span>'+lfMood_(a)+' '+esc(lf_('lastRate',{n:a}))+'</span>' : '')+'</div>'; }
function lfDoneHtml_(){ var T=lmT_(); if(!T.funDone) return ''; var p=(lmM_().past||[]).filter(function(x){ return x.id===T.funDone; })[0]; if(!p) return '';
  var a=lfAvg_(p), over=(Number(p.total)||0)-(Number(p.planned)||0), st=lfStreak_(), tile=function(big, lab){ return '<div class="lfStat"><b>'+big+'</b><span>'+esc(lab)+'</span></div>'; };
  return '<div class="card lfDone" id="lfDone"><div class="lfDoneBig" aria-hidden="true">🏁</div><h3 class="lfDoneT">'+esc(lf_('wrap'))+'</h3>'+
    '<div class="lfStats">'+(a!=null ? tile(lfMood_(a)+' '+a, lf_('s_rate')) : '')+tile('🎯 '+((p.solved||[]).length), lf_('s_dec'))+
      (p.todo && p.todo.pct!=null ? tile('☑️ '+p.todo.pct+'%', lf_('s_todo')) : '')+tile('＋ '+((p.newTodos||[]).length), lf_('s_new'))+(Number(p.total)>0 ? tile('⏱ '+Number(p.total), lf_('s_min')) : '')+'</div>'+
    '<p class="lfDoneLine">'+esc(over<=5 ? '⏰ '+lf_('onTime') : '⏰ '+lf_('over',{n:over}))+(st>=2 ? ' · 🔥 '+esc(lf_('streak',{n:st})) : '')+'</p>'+
    '<div class="btnRow"><button class="btn small" id="lfDoneOk">'+esc(lf_('done'))+'</button><button class="btn small ghost" id="lfDoneRec">'+esc(lf_('seeRec'))+'</button></div></div>'; }
function bindLmFun_(root, T, M){ if(!lmFun_()) return;
  var pop=function(){ try{ gpConfetti(document.getElementById('lfDone') || document.getElementById('lfSum') || document.getElementById('leadMeet')); }catch(e){} };
  if(T.funPop){ T.funPop=false; pop(); }
  var c=document.getElementById('lfCoach'); if(c) c.ontoggle=function(){ T.funCoach=c.open; };
  var ok=document.getElementById('lfDoneOk'); if(ok) ok.onclick=function(){ gpTap(); T.funDone=null; render(); };
  var rec=document.getElementById('lfDoneRec'); if(rec) rec.onclick=function(){ gpTap(); T.sec='past'; T.pastOpen=T.funDone; T.funDone=null; render(); window.scrollTo(0,0); };
  var r=M.run; if(!r) return;
  var lv=document.getElementById('lfLeave'); if(lv) lv.onclick=function(){ gpTap(); S.lwTab='base'; lwTabKeep_('base'); render(); window.scrollTo(0,0); };
  var nx=document.getElementById('lfIceNext'); if(nx) nx.onclick=function(){ gpTap(); T.iceN=((T.iceN!=null ? T.iceN : (Number(M.week)||0))+1)%LF_ICE.length; var q=document.getElementById('lfIceQ'); if(q) q.textContent=lfIce_(); };
  var ah=document.getElementById('lfAllHere'); if(ah) ah.onclick=function(){ gpTap(); var ids=(r.present||[]).slice(); leadOwnerOptions_().forEach(function(p){ if(ids.indexOf(p.id)===-1) ids.push(p.id); }); T.funPop=true; lmPatch_({ present:ids }); };
  root.querySelectorAll('[data-lfrate]').forEach(function(b){ b.onclick=function(){ gpTap(); lmCall_('leadMeetUpdate',[{ rating:b.getAttribute('data-lfrate') }]); }; });
  /* nine in ten to-dos done: once a meeting */
  var sm=document.getElementById('lfSum'), pct=sm ? Number(sm.getAttribute('data-lfpct')) : NaN;
  if(pct>=90 && T.funTodoFor!==r.startedAt){ T.funTodoFor=r.startedAt; pop(); }
}
