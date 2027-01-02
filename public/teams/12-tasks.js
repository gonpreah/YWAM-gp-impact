/* ==================== GP Tasks (Oct 2026, Uriah) ====================
   "Much simpler and easy to use, very much like Google Tasks": lists with a title, tasks
   under them with a day and a time, subtasks, drag to reorder — and, for a campus that works
   as one team, each ministry's own list, people a task is given to, and asking another
   ministry for help (it shows in their list as a request they accept or decline). Campus
   Leadership and admins see every ministry's list, narrowed by a filter they keep as their
   default. Opened from My Home's card and the Weekly Goals heading (S.view='tasks'), from
   the Calendar, and folded under the ministry on My Ministry, where it shows only that
   ministry's list.
   Everyone starts with an Inbox (the server makes it): their own quick tasks, and everything
   given to them from any other list — a ministry's, the Leadership team's, someone's own — each
   with where it came from, and what they asked other ministries for. A task given to you stays in
   its list; dragging it onto one of your own lists files it there for you alone (`filed`). The
   lists you add are private. The server's rules are in api.js. */
S.gpt=null; S.gptLoading=false; S.gptErr=''; S.gptList=null; S.gptOpen=null; S.gptDraft=null; S.gptScope=null; S.gptPageScope=null;
S.gptNewList=null; S.gptAsk=null; S.gptFilterOpen=false; S.gptFilterDraft=null; S.gptListMenu=false; S.gptDoneOpen=false; S.gptFrom='week';
/* plain line icons, the app's own kind (Uriah: "simple, modern — not the green tick emoji");
   they take the text's size and colour, so they sit in a heading, a chip or a button alike */
var GPT_SVG=(function(){
  var o='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">';
  return {
    tasks:   o+'<circle cx="12" cy="12" r="9"/><path d="M8 12.5l2.7 2.7L16 9.8"/></svg>',
    details: o+'<path d="M4 7h16M4 12h16M4 17h10"/></svg>',
    clock:   o+'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/></svg>',
    person:  o+'<circle cx="12" cy="8" r="4"/><path d="M4 20.5c1.5-4 4.5-6 8-6s6.5 2 8 6"/></svg>',
    plus:    o+'<path d="M12 5v14M5 12h14"/></svg>',
    team:    o+'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 19c1-3.5 3.5-5.5 6.5-5.5s5.5 2 6.5 5.5"/><circle cx="17" cy="9" r="2.5"/><path d="M16 13.5c2.6 0 4.6 1.6 5.5 4.5"/></svg>',
    lock:    o+'<rect x="5" y="11" width="14" height="10" rx="2.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>',
    inbox:   o+'<path d="M3 13l2.5-8h13L21 13"/><path d="M3 13v6h18v-6"/><path d="M3 13h5l1.5 3h5L16 13h5"/></svg>',
    search:  o+'<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/></svg>',
    sub:     o+'<path d="M7 4v9a3 3 0 0 0 3 3h8"/><path d="M14 12l4 4-4 4"/></svg>',
    grip:    '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="9" cy="6" r="1.6"/><circle cx="15" cy="6" r="1.6"/><circle cx="9" cy="12" r="1.6"/><circle cx="15" cy="12" r="1.6"/><circle cx="9" cy="18" r="1.6"/><circle cx="15" cy="18" r="1.6"/></svg>',
    calendar:o+'<rect x="3" y="4.5" width="18" height="16.5" rx="2.5"/><path d="M3 9.5h18M8 2.5v4M16 2.5v4"/></svg>'
  };
})();
function gptIc_(k, cls){ return '<span class="gtIc'+(cls?' '+cls:'')+'" aria-hidden="true">'+GPT_SVG[k]+'</span>'; }
/* GP Calendar/Tasks is one place (Uriah, Oct 2026): the calendar opens first, with a Tasks tab on top */
var CAL_PALETTE=['blue','green','amber','pink','purple','teal','red','orange','indigo','brown','grey','lime','lavender','sky','mint','rose'];
/* Light or dark (Nov 2026, Andrew: "in the GP tasks, add a light or dark option"): one button, Auto → Light → Dark,
   the same choice as Profile & settings → Appearance (gp-theme, applyTheme). On GP Tasks' top row in the YWAM GP app,
   and in the GP Tasks app's header (it has no Profile page). */
function gptThemeWord_(v, long){ return [t('Light'), t('Dark'), long ? t('Auto — follows your phone') : t('Auto')][['light','dark'].indexOf(v)>-1 ? ['light','dark'].indexOf(v) : 2]; }
function gptThemeNow_(){ var v=savedTheme(); return v || 'auto'; }
function gptThemeBtnHtml_(cls){
  var v=gptThemeNow_(), ic = v==='dark' ? '🌙' : v==='light' ? '☀️' : '🌗';
  return '<button class="'+(cls||'gtTheme')+'" data-gptheme="1" aria-label="'+esc(gpT('Appearance: {mode}',{mode: gptThemeWord_(v, false)}))+'">'+ic+'</button>';
}
function bindGptTheme_(){
  document.querySelectorAll('[data-gptheme]').forEach(function(b){ b.onclick=function(){
    gpTap(); var v=gptThemeNow_(), nx = v==='auto' ? 'light' : v==='light' ? 'dark' : '';
    applyTheme(nx);
    showMsg(gpT('Appearance: {mode}',{mode: gptThemeWord_(nx, true)}));
    render();
  }; });
}
function calHomeOn_(){ return !gpTasksApp_(); }   // the Calendar and GP Tasks are two pages, each with its own ☰ item (2 Jan 2027, Andrew: "just separate that … name it calendar and have it just be the calendar"); it was beta part 'calhome'
/* the Projects beta's one row of list / project / rock tabs — not while GP Tasks has its four tabs (90-gptabs.js), whose Tasks tab is the lists as before */
function gptPjRow_(){ return typeof pjOn_==='function' && pjOn_() && !(typeof g4On_==='function' && g4On_()); }
function ctSegHtml_(on){
  if(gpTasksApp_()) return '';   // the tasks app has Tasks and Calendar in its bottom bar
  if(on==='calendar') return '<div class="ctRow"><h2 class="gtTitle ctHead">'+esc(t('Calendar'))+'</h2>'+gptThemeBtnHtml_()+'</div>';
  if(typeof gdOn_==='function' && gdOn_()) return gdSegHtml_(on);   // beta 'gptodo': Inbox · Projects · Issues (94-gptodo.js)
  var gdt=typeof gdTryHtml_==='function' ? gdTryHtml_() : '';
  if(typeof g4On_==='function' && g4On_()) return g4SegHtml_(on)+(typeof gdOpen_==='function' && gdOpen_() ? '' : gdt);   // beta 'gptabs': Tasks · Projects · Issues (90-gptabs.js) — no "back to the GP Tasks everyone has" bar here (Dec 2026, Andrew: "this is in beta mode so no need for that"); the Beta view switch goes back
  if(typeof pjOn_==='function' && pjOn_() && !(on==='calendar' && calHomeOn_())) return '<div class="ctRow">'+pjSegHtml_(on)+gptThemeBtnHtml_()+'</div>'+gdt;   // in beta: Calendar | Tasks | Projects | Issues, one row (71-projects.js)
  if(!calHomeOn_()) return '<div class="ctRow"><div class="ctSeg" role="tablist"><button class="ctTab'+(on==='calendar'?' on':'')+'" data-cttab="calendar" role="tab">'+gptIc_('calendar')+' '+esc(t('Calendar'))+'</button>'+
    '<button class="ctTab'+(on==='tasks'?' on':'')+'" data-cttab="tasks" role="tab">'+gptIc_('tasks')+' '+esc(t('Tasks'))+gptBadge_(S.gpTaskInfo ? S.gpTaskInfo.inbox : 0)+'</button></div>'+gptThemeBtnHtml_()+'</div>';
  /* beta part 'calhome': no Calendar | Tasks switch (Dec 2026, Uriah): the calendar opens from My Home's Coming up, GP Tasks from ☰ — each page just says what it is */
  return '<div class="ctRow"><h2 class="gtTitle ctHead">'+gptIc_(on==='calendar'?'calendar':'tasks')+' '+esc(on==='calendar' ? t('Calendar') : t('GP Tasks'))+'</h2>'+gptThemeBtnHtml_()+'</div>';
}
function bindCtSeg_(){
  bindGptTheme_();
  document.querySelectorAll('[data-cttab]').forEach(function(b){ b.onclick=function(){
    var to=b.getAttribute('data-cttab'); if(to===S.view) return; gpTap();
    if(to==='tasks'){ S.gptPageScope=null; S.gptFrom=S.gptFrom==='ministry' ? 'week' : S.gptFrom; S.view='tasks'; }
    else { S.view='calendar'; if(!S.cal) S.calMonth=null; }
    render(); window.scrollTo(0,0);
  }; });
}
function calSwatchesHtml_(attr, cur){ return '<div class="calSwatches">'+CAL_PALETTE.map(function(c){ return '<button class="calSwatch cal-'+c+(cur===c?' on':'')+'" '+attr+'="'+esc(c)+'" aria-label="'+esc(c)+'"></button>'; }).join('')+'</div>'; }
function gptLoad_(){
  if(S.gptLoading) return; S.gptLoading=true; S.gptErr='';
  run('getGpTasks',[S.auth.user,S.auth.pin],function(d){ S.gptLoading=false; if(d && d.ok) gptTake_(d); else S.gptErr=(d && d.err) || 'error'; render(); },
    function(){ S.gptLoading=false; S.gptErr='offline'; render(); });
}
function gptTake_(d){
  d.lists=Array.isArray(d.lists) ? d.lists : []; d.tasks=Array.isArray(d.tasks) ? d.tasks : [];
  S.gpt=d;
  if(Array.isArray(d.goals)){ S.goals=d.goals; delete d.goals; }   // the task was one of this week's goals
  if(d.proj && typeof pjTake_==='function'){ pjTake_(d.proj); delete d.proj; }   // a task under a project counts there (71-projects.js)
  if(Array.isArray(d.rocks) && typeof rocksTake_==='function'){ rocksTake_(d.rocks); delete d.rocks; }   // a task under a rock moved it (69-rocktasks.js)
  var mine=(d.tasks||[]).filter(function(t){ return !t.done && t.status!=='declined' && t.assignees.indexOf(S.me.id)>-1; });
  if(S.gpTaskInfo){ S.gpTaskInfo.open=mine.length; S.gpTaskInfo.inbox=gptInboxCount_(); }
  if(typeof g4Took_==='function') g4Took_(d);   // a ticked task's project and rock: how far their bars moved (90-gptabs.js)
}
/* the red number: what is in your Inbox — its own open tasks, and what you were given and haven't filed elsewhere */
function gptInboxCount_(){
  var G=S.gpt, m=gptMain_(); if(!G || !m) return (S.gpTaskInfo && S.gpTaskInfo.inbox) || 0;
  if(typeof olOn_==='function' && olOn_() && (S.pj||{}).d) return olInbox_().length;   // a task inside a project isn't in the Inbox (92-onelist.js)
  return G.tasks.filter(function(x){ return !x.done && x.status!=='declined' && (x.listId===m.id || (gptGiven_(x) && gptFiledIn_(x)===m.id)); }).length;
}
function gptBadge_(n){ return n ? '<span class="gtBadge">'+n+'</span>' : ''; }
/* the filter's key for a list: 'Dept|Ministry' on my own campus, 'poipet:Dept|Ministry' on the other (Dec 2026, Andrew: "why does
   Outreach Teams Poipet show up in my tasks lists?" — an admin sees both campuses, and one tick used to show both campuses' list) */
function gptKeyOf_(L){ var o=L.campus && S.me && S.me.campus && L.campus!==S.me.campus; return (o ? L.campus+':' : '')+L.dept+'|'+(L.scope==='ministry' ? L.ministry : ''); }
function gptListById_(id){ return ((S.gpt && S.gpt.lists)||[]).filter(function(L){ return L.id===id; })[0] || null; }
function gptPerson_(id){ var p=personOf(id); return p || { id:id, name:nameOf(id) }; }
/* your Inbox: your first personal list — the server makes one for everyone */
function gptMain_(){
  var G=S.gpt; if(!G) return null;
  return G.lists.filter(function(L){ return L.scope==='personal' && L.ownerId===S.me.id; }).sort(function(a,b){ return (a.order||0)-(b.order||0); })[0] || null;
}
/* a designated list is named after its ministry (or "Leadership team"), so it reads in Khmer too */
function gptIsMain_(L){ var m=gptMain_(); return !!(m && L && L.id===m.id); }
function gptTitle_(L){ var n=(gptIsMain_(L) || L.title==='My Tasks' || L.title==='Inbox') ? t('Inbox') : L.title==='Leadership team' ? t('Leadership team') : (L.scope!=='personal' && L.title===(L.ministry||L.dept)) ? t(L.title) : L.title;
  /* an admin sees both campuses' lists: the other campus's Cafe isn't a second copy of ours, so it says whose it is (Dec 2026) */
  if(L.scope!=='personal' && L.campus && S.me && S.me.campus && L.campus!==S.me.campus){ var C=(typeof CAMPUSES!=='undefined' ? CAMPUSES : []).filter(function(c){ return c.id===L.campus; })[0]; if(C) n+=' · '+t(C.short); }
  return n; }
/* a small dot in the list's colour by its name, once one is chosen (Andrew, Oct 2026) */
function gptColorDot_(L){ return L && L.color ? '<span class="calDot gtDot cal-'+esc(L.color)+'"></span>' : ''; }
function gptKindIc_(L){ return gptIc_(gptIsMain_(L) ? 'inbox' : L.scope==='personal' ? ((L.members||[]).length ? 'team' : 'lock') : 'team', 'gtKind'); }
/* where a task given to you sits among your lists: where you filed it, else your Inbox */
function gptFiledIn_(x){ var f=x.filed && x.filed[S.me.id]; var L=f && gptListById_(f.list); return L && L.scope==='personal' && L.ownerId===S.me.id ? L.id : (gptMain_()||{}).id; }
function gptGiven_(x){ return x.listId!==(gptMain_()||{}).id && (x.assignees.indexOf(S.me.id)>-1 || (x.by===S.me.id && (x.status==='request' || x.status==='declined'))); }
/* the name a task carries when it shows away from its list */
function gptChipName_(L){ return L.scope==='personal' && L.ownerId!==S.me.id && (L.members||[]).indexOf(S.me.id)===-1 ? gpT('{name}’s list',{name:firstName_(gptPerson_(L.ownerId).name)}) : gptTitle_(L); }
function gptAll2_(x){ return ((x && (x.members||x.people))||[]).concat((x && x.invited)||[]); }   // in it, and asked
function gptSharedWithMe_(L){ return !!L && L.scope==='personal' && L.ownerId!==S.me.id && (L.members||[]).indexOf(S.me.id)>-1; }
/* the lists to show: a ministry's own (My Ministry's fold — only that ministry's, nothing personal),
   or all you see — Campus Leadership's narrowed by their saved filter (your own ministries' and your
   personal lists always show), My Tasks first, then in the order you dragged them into */
function gptLists_(scope){
  var G=S.gpt; if(!G) return [];
  /* never someone else's personal list (Uriah: "why is Vannak's list in my GP Tasks?") — what they give you is in your Inbox */
  var lists=G.lists.filter(function(L){ return !L.onlyAssigned && !(L.scope==='personal' && L.ownerId!==S.me.id && (L.members||[]).indexOf(S.me.id)===-1); });   // another's personal list only when shared with you
  if(scope) return lists.filter(function(L){ return L.dept===scope.dept && (scope.min ? L.scope==='ministry' && L.ministry===scope.min : L.scope==='dept'); });
  /* Campus Leadership and admins: only your own by default (Andrew, Oct 2026: "why are there random
     ministries I'm not part of on my list?") — other ministries' lists only once ticked in ⋮ */
  if(typeof g4OtherCampus_==='function') lists=lists.filter(function(L){ return !g4OtherCampus_(L); });   // the four tabs: only the campus I'm in (90-gptabs.js)
  var f=(G.filter && G.filter.keys) || [];
  if(G.canAll) lists=lists.filter(function(L){ return L.scope==='personal' || L.mine || f.indexOf(gptKeyOf_(L))>-1; });
  var main=gptMain_(), ord=G.listOrder||[];
  var rank=function(L){ return main && L.id===main.id ? 0 : L.scope==='personal' ? (L.ownerId===S.me.id ? 2 : 2.5) : L.mine ? 1 : 3; };
  return lists.slice().sort(function(a,b){
    var ia=ord.indexOf(a.id), ib=ord.indexOf(b.id);
    if(ia>-1 && ib>-1) return ia-ib; if(ia>-1 || ib>-1) return ia>-1 ? -1 : 1;
    return rank(a)-rank(b) || String(a.dept+a.ministry+a.title).localeCompare(String(b.dept+b.ministry+b.title)); });
}
function gptListLabel_(L){
  if(gptIsMain_(L)) return t('Yours, and what’s given to you — drag a task onto one of your lists to file it');
  if(L.scope==='personal'){
    if(L.ownerId===S.me.id) return (L.members||[]).length ? gpT('Shared with {names}',{names:L.members.map(function(id){ return firstName_(gptPerson_(id).name); }).join(', ')}) : t('Personal · only you');
    return gpT('Shared by {name}',{name:firstName_(gptPerson_(L.ownerId).name)});
  }
  return (L.scope==='dept' ? gpT('{dept} · whole department',{dept:t(L.dept)}) : t(L.ministry)+' · '+t(L.dept))+' — '+t('the ministry’s list: add tasks and give them to its people');
}
function gptWhen_(x){
  if(!x.due) return '';
  var d=new Date(x.due+'T'+(x.time||'12:00')), today=todayStr(), s;
  var tm=new Date(); tm.setDate(tm.getDate()+1); var tomorrow=tm.getFullYear()+'-'+('0'+(tm.getMonth()+1)).slice(-2)+'-'+('0'+tm.getDate()).slice(-2);
  s = x.due===today ? t('Today') : x.due===tomorrow ? t('Tomorrow') : d.toLocaleDateString(LANG==='km'?'km-KH':'en-GB', gptDateFmt_(x.due));
  if(x.time) s+=', '+d.toLocaleTimeString(LANG==='km'?'km-KH':'en-US', { hour:'numeric', minute:'2-digit' });
  return s;
}
function gptOverdue_(x){ return !x.done && x.due && x.due<todayStr(); }
/* the day dividers, like Google Tasks: Requests, Overdue, Today, Tomorrow, then each day, then No date */
function gptDayKey_(x){ if(x.status==='request') return 'req'; if(!x.due) return ''; var td=todayStr(); return x.due<td ? 'late' : x.due; }
function gptTomorrow_(){ var tm=new Date(); tm.setDate(tm.getDate()+1); return tm.getFullYear()+'-'+('0'+(tm.getMonth()+1)).slice(-2)+'-'+('0'+tm.getDate()).slice(-2); }
/* the year only when it is not this year (Andrew, Oct 2026: "show the year if it's next year and beyond") */
function gptDateFmt_(iso){ var f={ weekday:'short', day:'numeric', month:'short' }; if(String(iso).slice(0,4)!==todayStr().slice(0,4)) f.year='numeric'; return f; }
function gptDayLabel_(k){
  if(k==='req') return t('Requests'); if(k==='late') return t('Overdue'); if(!k) return t('No date');
  if(k===todayStr()) return t('Today'); if(k===gptTomorrow_()) return t('Tomorrow');
  return new Date(k+'T12:00').toLocaleDateString(LANG==='km'?'km-KH':'en-GB', gptDateFmt_(k));
}
function gptDayGroups_(open, L){
  var by={}, keys=[];
  open.forEach(function(x){ var k=gptDayKey_(x); if(!by[k]){ by[k]=[]; keys.push(k); } by[k].push(x); });
  var pos=function(k){ return k==='req' ? 0 : k==='late' ? 1 : k ? 2 : 3; };
  keys.sort(function(a,b){ return pos(a)-pos(b) || (a<b ? -1 : a>b ? 1 : 0); });
  return keys.map(function(k){ return { key:k, label:gptDayLabel_(k), items:by[k] }; });
}
/* "My order", like Google Tasks: where you dragged it; new ones at the end. In one of your own lists a
   task given to you sits where you filed it. */
function gptOrderIn_(x, L){ if(x.listId===L.id) return x.order||0; var f=x.filed && x.filed[S.me.id]; return f && f.list===L.id && f.order!=null ? f.order : 1e9; }
function gptSortIn_(L){ return function(a,b){ return gptOrderIn_(a,L)-gptOrderIn_(b,L) || String(a.created).localeCompare(String(b.created)); }; }
/* ---- the page, like Google Tasks (Uriah, Oct 2026: "simple, like Google Tasks — the only thing is you
   can assign people"): list tabs across the top (My Tasks first) with ⋮ for the list's options; rows
   with a circle to tick, the title, small chips for the day and the person, subtasks under it, and a
   grip to drag it up or down or onto another list's tab; a round ＋ that opens "New task" with
   details, date/time and assign as one tap each; a task opens in a sheet to change it;
   "＋ New list" opens a small sheet for the name — lists are added as you go. ---- */
S.gtNew=null; S.gtMenu=false; S.gtColorFor=null; S.gtShareFor=null;
function gptPageHtml_(scope, embedded){
  var olp=!scope && !embedded && typeof olOn_==='function' && olOn_();   // beta 'onelist': every list is a project (92-onelist.js)
  if(olp && !olListOpen_()) return olTasksHtml_();
  var h='';
  S.gptScope=scope||null;
  /* the ministry's page (Uriah, Oct 2026: "like the personal GP Tasks, just that ministry's tasks") is the same page, with its list */
  h+=gpTaInstallHtml_();   // the tasks app, opened in a browser: put it on the Home Screen
  if(olp) h+='<button class="linkbtn" data-olback="1" style="text-align:left;text-decoration:none;padding-left:0">← '+esc(ol_('tasks'))+'</button>'+ctSegHtml_('tasks');
  else if(!embedded && !gpTasksApp_()) h+='<button class="linkbtn" id="gptBack" style="text-align:left;text-decoration:none;padding-left:0">← '+esc(S.gptFrom==='ministry' ? t('My Ministry') : t('My Home'))+'</button>'+
    (scope ? '<h2 class="gtTitle">'+gptIc_('tasks')+' '+esc(t('GP Tasks'))+' · '+esc(t(scope.min||scope.dept))+'</h2>' : ctSegHtml_('tasks'));
  if(!S.gpt){ if(!S.gptLoading && !S.gptErr && !(gpTasksApp_() && S.bootStale)) setTimeout(gptLoad_, 0); /* the tasks app: the boot on its way brings the tasks */ return h+'<div class="card"><p class="sub" style="margin:0">'+esc(S.gptErr ? t('Couldn’t load the tasks — pull down to try again.') : t('Loading…'))+'</p></div>'; }
  var G=S.gpt, lists=gptLists_(scope); if(olp) lists=lists.filter(function(L){ return !gptIsMain_(L); });
  var g4l=!scope && !embedded && typeof g4Open4_==='function' && g4Open4_();   // the beta's Lists sheet: which lists show (90-gptabs.js)
  if(g4l) lists=g4ListsShown_(lists);
  var ids=lists.map(function(L){ return L.id; });
  if(ids.indexOf(S.gptList)===-1) S.gptList=ids[0] || null;
  /* the tabs — hold one and drag it to change their order */
  /* while Projects is on, Tasks and Projects have the one row of tabs — lists, projects and rocks (71-projects.js) */
  var pjs=!scope && !embedded && gptPjRow_(), pjx=null;
  if(pjs){ pjNeed_(); if(S.wk==='all') S.wk=''; pjx=pjWk_(); }
  if(!scope && !embedded) h+=gptInvitesHtml_();
  h+=pjs ? pjTabsHtml_(false) : '<div class="gtBar"><div class="gtTabs" role="tablist">'+
    lists.map(function(L){ return '<button class="gtTab'+(S.gptList===L.id?' on':'')+'" data-gptlist="'+esc(L.id)+'" role="tab">'+(g4l && L.scope!=='personal' && g4Dot_(L.dept) ? g4Dot_(L.dept) : gptKindIc_(L))+esc(gptChipName_(L))+gptColorDot_(L)+(gptIsMain_(L) ? gptBadge_(gptInboxCount_()) : '')+'</button>'; }).join('')+
    (scope || olp ? '' : '<button class="gtTab gtNewList" id="gptNewListBtn">＋ '+esc(t('New list'))+'</button>')+'</div>'+
    (g4l ? g4ListsBtnHtml_()+'</div>'+g4ListsHintHtml_() : '<button class="gtMenuBtn" id="gtMenuBtn" aria-label="'+esc(t('List options'))+'">⋮</button></div>');
  if(S.gtMenu) h+=gtMenuHtml_(scope);
  if(g4l && g4T_().lists) h+=g4ListsHtml_();
  if(S.gtShareFor){ var SL=gptListById_(S.gtShareFor); if(SL) h+='<div class="scrim" id="gtShareScrim"></div><div class="gtSheet" id="gtShareSheet" role="dialog"><div class="gtSheetHead"><b>'+esc(gpT('Share “{title}”',{title:SL.title}))+'</b></div>'+
    '<p class="hint" style="margin:0 0 6px">'+esc(t('Only the people you add see it. They can add tasks, tick them off and give them out, like you.'))+'</p>'+
    ppickHtml_({ key:'share', people:ppickPeopleFor_(null, true), chosen:gptAll2_(SL), waiting:SL.invited||[], multi:true, open:true, placeholder:t('Type a name to add them'),
      onPick:function(id){ gptShare_(SL.id, gptAll2_(SL).concat([id])); }, onRemove:function(id){ gptShare_(SL.id, gptAll2_(SL).filter(function(x){ return x!==id; })); } })+'</div>'; }
  if(S.gtColorFor) h+='<div class="scrim" id="gtColorScrim"></div><div class="gtSheet" id="gtColorSheet" role="dialog"><div class="gtSheetHead"><b>'+esc(t('Colour on the calendar'))+'</b></div>'+
    '<p class="hint" style="margin:0">'+esc(t('This list’s tasks show in this colour.'))+'</p>'+calSwatchesHtml_('data-gtcolor', (gptListById_(S.gtColorFor)||{}).color||'')+'</div>';
  if(S.gptNewList) h+=gptNewListHtml_();
  if(S.gtArrange && !scope) h+=gtArrangeHtml_();
  if(S.gptAsk) h+=gptAskHtml_();
  if(S.gtGetApp) h+=gtGetAppHtml_();
  if(S.gptFilterOpen && G.canAll && !scope) h+=gptFilterHtml_();
  if(!S.gptList){
    h+='<div class="gtEmpty"><div class="gtEmptyIc">'+GPT_SVG.tasks+'</div><p>'+esc(scope ? gpT('{ministry} has no task list yet — make one, and everyone in it shares it.',{ministry:t(scope.min||scope.dept)}) : t('No lists yet.'))+'</p>'+
      (scope ? '<button class="btn" data-gptmakefor="'+esc(scope.dept+'|'+(scope.min||''))+'">＋ '+esc(gpT('Make a list for {ministry}',{ministry:t(scope.min||scope.dept)}))+'</button>' : '')+'</div>';
    return h;
  }
  if(pjs && !S.gtMenu) h+=pjLookHtml_();
  if(pjx) return h+pjTabListHtml_(pjx)+(pjCanAdd_(pjx) && !S.gtMenu && !pjT_().sheet && !pjT_().addOpen ? '<button class="gtFab" id="gtAdd" aria-label="'+esc(t('Add a task'))+'">'+GPT_SVG.plus+'</button>'+gvFabHtml_() : '')+(S.gv ? gvHtml_() : '')+(S.gtNew ? gtNewHtml_() : '')+(S.gptOpen ? gtDetailHtml_() : '')+(pjT_().addOpen ? '<div class="scrim" id="pjAddScrim"></div>'+pjAddHtml_(pjTeams_(), false) : '')+pjSheetHtml_();
  var L=gptListById_(S.gptList);
  h+= g4l && typeof g4SlideHtml_==='function' ? g4SlideHtml_(lists, L) : gtListHtml_(L);   // the beta: the lists side by side, slid between with a finger (90-gptabs.js)
  if(!embedded) h+=gtGetAppLinkHtml_();   // the main app: GP Tasks as an app of its own
  /* add: the round ＋ on the page; inside My Ministry, a plain row */
  var canAdd=L.canEdit || L.scope!=='personal';
  if(canAdd && !S.gtMenu) h+='<button class="gtFab" id="gtAdd" aria-label="'+esc(L && !L.canEdit ? gpT('Ask {name} for help',{name:t(L.ministry||L.dept)}) : t('Add a task'))+'">'+GPT_SVG.plus+'</button>';
  if(canAdd) h+=gvFabHtml_();   // talk it through (21-voice.js)
  if(S.gv) h+=gvHtml_();
  if(S.gtNew) h+=gtNewHtml_();
  if(S.gptOpen) h+=gtDetailHtml_();
  if(pjs && pjT_().addOpen) h+='<div class="scrim" id="pjAddScrim"></div>'+pjAddHtml_(pjTeams_(), false);
  return h;
}
/* ⋮ — everything that isn't adding or ticking off */
function gtMenuHtml_(scope){
  var G=S.gpt, pjs=!scope && gptPjRow_(), L=S.gptList && !(pjs && pjWk_()) ? gptListById_(S.gptList) : null, it=function(id, label){ return '<button class="gtMenuIt" id="'+id+'" role="menuitem">'+label+'</button>'; };
  var main=gptMain_(), isMain=!!(L && main && L.id===main.id);
  /* a half-circle wheel along the right edge (Andrew, Oct 2026: "like the dock on a MacBook") — spin it
     with a finger or the mouse wheel, the one in the middle grows; gtWheelLayout_ places the items */
  return '<div class="scrim gtWheelScrim" id="gtMenuScrim"></div><div class="gtWheel" id="gtWheel" role="menu" aria-label="'+esc(t('List options'))+'">'+
    (pjs ? it('gptNewListBtn', '＋ '+esc(t('New list'))) : '')+(!scope && gptLists_(null).length>1 ? it('gtArrange', '↕️ '+esc(t('Arrange lists…'))) : '')+
    (L && L.scope==='personal' && L.ownerId===S.me.id && !isMain ? it('gtShareList', '👥 '+esc((L.members||[]).length ? t('Who this list is shared with…') : t('Share list with someone…'))) : '')+(gptSharedWithMe_(L) ? it('gtLeave', '↩ '+esc(gptIv_('leave'))) : '')+
    (L && L.canEdit && !isMain && !(L.scope==='personal' && L.ownerId!==S.me.id) ? it('gtRename', '✏️ '+esc(t('Rename list'))) : '')+
    (L && L.canEdit ? it('gtColor', '<span class="calDot cal-'+esc(L.color||'task')+'"></span>'+esc(t('Colour on the calendar'))) : '')+
    (!scope ? it('gptAskBtn', '🤝 '+esc(t('Ask another ministry for help'))) : '')+
    (G.canAll && !scope ? it('gptFilterBtn', '⚙️ '+esc(t('Which lists to show'))) : '')+
    (L && L.canEdit && !isMain && !(L.scope==='personal' && L.ownerId!==S.me.id) ? it('gptListDelete', '🗑 '+esc(t('Delete the list'))) : '')+'</div>';
}
/* Arrange lists: the same order as holding and dragging a tab, with arrows — people won't know they can drag */
function gtArrangeHtml_(){
  var lists=gptLists_(null);
  return '<div class="scrim" id="gtArrangeScrim"></div><div class="gtSheet" id="gtArrangeSheet" role="dialog"><div class="gtSheetHead"><b>'+esc(t('Arrange lists'))+'</b></div>'+
    '<p class="hint" style="margin:0 0 4px">'+esc(t('Tap the arrows to move a list along the row. You can also hold a tab and drag it.'))+'</p>'+
    lists.map(function(L, i){ return '<div class="gtArrRow">'+gptKindIc_(L)+'<span>'+esc(gptChipName_(L))+'</span>'+
      '<button class="gtTool" data-gtarr="'+esc(L.id)+'|-1"'+(i===0?' disabled':'')+' aria-label="'+esc(t('Move up'))+'">▲</button>'+
      '<button class="gtTool" data-gtarr="'+esc(L.id)+'|1"'+(i===lists.length-1?' disabled':'')+' aria-label="'+esc(t('Move down'))+'">▼</button></div>'; }).join('')+
    '<div class="gtTools"><span style="flex:1"></span><button class="gtSave" id="gtArrangeDone">'+esc(t('Done'))+'</button></div></div>';
}
S.gtWheel={ focus:null };
function gtWheelLayout_(){
  var w=document.getElementById('gtWheel'); if(!w) return;
  var its=[].slice.call(w.querySelectorAll('.gtMenuIt')), n=its.length; if(!n) return;
  var W=window.innerWidth, H=window.innerHeight, btn=document.getElementById('gtMenuBtn'), bt=btn ? btn.getBoundingClientRect().top : 120;
  var step=Math.min(0.36, 1.6/Math.max(n-1, 1)), R=Math.min(210, W*0.55), cx=W+R*0.45;
  var span=R*Math.sin(Math.min(1.2, step*(n-1)/2))+40, cy=H<2*span+70 ? H/2-30 : Math.min(Math.max(bt+150, span), H-span-70);
  if(S.gtWheel.focus==null) S.gtWheel.focus=Math.round((n-1)/2);
  var f=S.gtWheel.focus=Math.max(0, Math.min(n-1, S.gtWheel.focus));
  /* transforms only (no top/right, no layout per frame): the item's right edge at x, its middle at y */
  its.forEach(function(el, i){
    var d=(i-f)*step, k=Math.abs(i-f), sc=0.9+0.22*Math.max(0, 1-k/1.6);   // low key: a gentle grow
    var x=cx-R*Math.cos(d), y=cy+R*Math.sin(d);
    el.style.transform='translate3d('+(x-W).toFixed(1)+'px, calc('+y.toFixed(1)+'px - 50%), 0) scale('+sc.toFixed(3)+')';
    el.style.opacity=(1-Math.min(0.3, k*0.08)).toFixed(2); el.style.zIndex=String(100-Math.round(k*10));
    el.classList.toggle('on', Math.round(f)===i);
  });
}
/* the spin: no eased transition while a finger or the wheel moves it (it would lag behind), the frosted
   glass paused meanwhile (a backdrop blur on each moving pill is what made it stutter), one layout per
   frame; the snap at the end eases, with the glass back */
function gtWheelSpin_(f, settle){
  var w=document.getElementById('gtWheel'); if(!w) return;
  S.gtWheel.focus=f;
  if(settle){ w.classList.remove('spinning'); w.classList.add('snap'); gtWheelLayout_(); return; }
  w.classList.remove('snap'); w.classList.add('spinning');
  if(S.gtWheelRaf) return; S.gtWheelRaf=requestAnimationFrame(function(){ S.gtWheelRaf=0; gtWheelLayout_(); });
}
function bindGtWheel_(){
  var w=document.getElementById('gtWheel'); if(!w) return;
  var its=[].slice.call(w.querySelectorAll('.gtMenuIt')), n=its.length, clamp=function(v){ return Math.max(0, Math.min(n-1, v)); };
  gtWheelLayout_(); void w.offsetWidth; w.classList.add('snap'); gtWheelLayout_();   // the first layout, then ease in from the edge
  /* a mouse resting over an item grows it, like the dock — real movement only, not the tap that opened it */
  its.forEach(function(el, i){ el.addEventListener('mousemove', function(){ if(Date.now()-(S.gtWheelOpened||0)<400 || S.gtWheel.focus===i) return; gtWheelSpin_(i, true); }); });
  var y0=0, f0=0, moved=false, settleT=null;
  [w, document.getElementById('gtMenuScrim')].forEach(function(el){ if(!el) return;
    el.addEventListener('wheel', function(e){ e.preventDefault(); gtWheelSpin_(clamp(S.gtWheel.focus+e.deltaY/90));
      if(settleT) clearTimeout(settleT); settleT=setTimeout(function(){ gtWheelSpin_(clamp(Math.round(S.gtWheel.focus)), true); }, 140); }, { passive:false });
    el.addEventListener('touchstart', function(e){ var p=e.touches[0]; if(!p) return; y0=p.clientY; f0=S.gtWheel.focus; moved=false; }, { passive:true });
    el.addEventListener('touchmove', function(e){ var p=e.touches[0]; if(!p) return; var dy=p.clientY-y0; if(Math.abs(dy)>6) moved=true; if(!moved) return; if(e.cancelable) e.preventDefault(); gtWheelSpin_(clamp(f0-dy/80)); }, { passive:false });
    el.addEventListener('touchend', function(){ if(!moved) return; gtWheelSpin_(clamp(Math.round(S.gtWheel.focus)), true); S.gtWheelDragEnd=Date.now(); }, { passive:true });
    el.addEventListener('click', function(e){ if(Date.now()-(S.gtWheelDragEnd||0)<350){ e.stopPropagation(); e.preventDefault(); } }, true);   // a spin is not a tap
  });
  if(!S.gtWheelResize){ S.gtWheelResize=true; window.addEventListener('resize', function(){ gtWheelLayout_(); }); }
}
function gptTasksIn_(L){ var mine=L.scope==='personal' && L.ownerId===S.me.id; return S.gpt.tasks.filter(function(x){ return x.listId===L.id ? x.status!=='declined' : (mine && gptGiven_(x) && gptFiledIn_(x)===L.id); }); }
function gtListHtml_(L){
  var G=S.gpt;
  /* one of your own lists: its tasks, and the tasks given to you that you keep here (unfiled ones in the Inbox) */
  /* a ministry's list holds only its own tasks (Andrew, Nov 2026: "if I make a task in teams and assign it to someone,
     it only shows it in the teams task list") — what its people were given in other lists is in their own Inbox, not
     here (October's "show what its people are on elsewhere" is gone) */
  var all=gptTasksIn_(L);
  var open=all.filter(function(x){ return !x.done; }).sort(gptSortIn_(L));
  var done=all.filter(function(x){ return x.done; });
  /* ‹ › on the head step through the lists (Andrew, Oct 2026: "the slide isn't working the best — small arrows?") */
  var ids=gptLists_(S.gptScope).map(function(x){ return x.id; }), at=ids.indexOf(L.id);
  var nav = !S.gptScope && gptPjRow_() ? pjNavHtml_(false) : ids.length>1 ? '<span class="gtListNav"><button class="weekArrow" id="gtPrevList"'+(at>0?'':' disabled')+' aria-label="'+esc(t('Previous list'))+'">‹</button><button class="weekArrow" id="gtNextList"'+(at<ids.length-1?'':' disabled')+' aria-label="'+esc(t('Next list'))+'">›</button></span>' : '';
  /* the beta's tabs (90-gptabs.js): the list's tab already says its name, so the head is one small line (Dec 2026, Andrew: "it shouldn't have to show it twice") */
  var slim=!S.gptScope && typeof g4Open4_==='function' && g4Open4_();
  var h='<div class="gtList'+(S.gtSlide ? ' gtSlide'+S.gtSlide : '')+'">'+(slim ? (gptIsMain_(L) ? '' : '<div class="gtListHead g4Slim"><span class="g4ListSub">'+gptColorDot_(L)+esc(g4ListSub_(L))+'</span></div>')+g4RockLineHtml_()
    : '<div class="gtListHead"><div class="gtListHeadTxt"><b>'+gptKindIc_(L)+esc(gptChipName_(L))+gptColorDot_(L)+'</b><span>'+esc(gptListLabel_(L))+'</span></div>'+nav+'</div>');
  if(gptIsMain_(L) && !S.gptScope){
    var wkN=gptWeekTasks_().length;
    h+='<div class="campusSeg gtInboxSeg" id="gtInboxSeg"><button class="campusBtn'+(S.gptWeek?'':' on')+'" data-gptweek="0">'+esc(t('Inbox'))+'</button>'+
      '<button class="campusBtn'+(S.gptWeek?' on':'')+'" data-gptweek="1">📅 '+esc(t('This week'))+(wkN ? ' · '+wkN : '')+'</button></div>';
    if(S.gptWeek) return h+gptWeekHtml_(L)+'</div>';
  }
  if(gptIsMain_(L) && !S.gptScope) h+=gvTodayHtml_(L);   // what talking it through planned for today (21-voice.js)
  var g4m=typeof g4MineSegHtml_==='function' ? g4MineSegHtml_(L, open) : '', g4mOn=g4m && g4MineOn_(L);
  if(g4m){ h+=g4m; if(g4mOn){ open=open.filter(g4IsMine_); done=done.filter(g4IsMine_); } }
  if(!open.length) h+='<div class="gtEmpty small"><div class="gtEmptyIc">'+GPT_SVG.tasks+'</div><p>'+esc(g4mOn ? g4_('mNone') : t('No tasks yet.'))+'</p></div>';
  /* small dividers by day (Andrew, Oct 2026: "like today, tomorrow, and then the date and day, like in
     Google Tasks") — a list with no dates at all stays plain */
  if(slim) open=open.slice().sort(function(a, b){ return String(a.due||'9999').localeCompare(String(b.due||'9999')) || String(a.time||'99').localeCompare(String(b.time||'99')); });   // by day, then time; the rest as it was
  var groups=gptDayGroups_(open, L), plain = groups.length===1 && !groups[0].key;
  var g4star=slim && gptIsMain_(L);   // the beta's Inbox: ☆ makes a task one of this week's three goals, as in This week (90-gptabs.js)
  h+='<div class="gtOpen" data-gptorder="'+esc(L.id)+'">'+groups.map(function(g){
    return (plain ? '' : '<div class="gtDay'+(g.key==='late'?' late':'')+'" data-gptday="'+esc(g.key)+'">'+esc(g.label)+'</div>')+g.items.map(function(x){ var dy=!!g.key && g.key!=='late' && g.key!=='req'; return gtItemHtml_(x, L, g4star ? { star:true, day:dy } : { day:dy }); }).join(''); }).join('')+'</div>';
  if(done.length) h+='<button class="gtDoneHead" id="gptDoneToggle" aria-expanded="'+(S.gptDoneOpen?'true':'false')+'">'+esc(gpT('Completed ({n})',{n:done.length}))+' <span>'+(S.gptDoneOpen?'⌃':'⌄')+'</span></button>'+
    (S.gptDoneOpen ? '<div class="gtDone">'+done.map(function(x){ return gtItemHtml_(x, L); }).join('')+'</div>'+(L.canEdit ? '<button class="linkbtn inline" id="gptClearDone">'+esc(t('Clear completed'))+'</button>' : '') : '');
  return h+'</div>';
}
/* ---- The Inbox's "This week" (Nov 2026, Andrew: "show the tasks for the current week from all of the task lists so
   that you can see which ones overlap"): Monday to Sunday, every day of it, with the open tasks due that day from every
   list you have as a tab (gptLists_ — your Inbox, your lists, shared ones, your ministries'; leadership's filter
   applies) and what you were given. Each says which list it is in; a day with two or more says how many, and two at the
   same time are marked. Rows open and tick as anywhere; nothing is dragged here. ---- */
function gptWeekRange_(){
  var d=new Date(); d.setHours(12,0,0,0); d.setDate(d.getDate()-((d.getDay()+6)%7));
  var out=[]; for(var i=0;i<7;i++){ var x=new Date(d); x.setDate(d.getDate()+i); out.push(x.getFullYear()+'-'+('0'+(x.getMonth()+1)).slice(-2)+'-'+('0'+x.getDate()).slice(-2)); }
  return out;
}
function gptWeekTasks_(){
  var G=S.gpt; if(!G) return [];
  var days=gptWeekRange_(), ids={}; gptLists_(null).forEach(function(L){ ids[L.id]=1; });
  var out=G.tasks.filter(function(x){ return !x.done && x.status!=='declined' && x.due && x.due>=days[0] && x.due<=days[6] && (ids[x.listId] || gptGiven_(x)); });
  return typeof g4WeekFilter_==='function' ? g4WeekFilter_(out) : out;   // the beta: what is mine, unless Everything is picked (90-gptabs.js)
}
function gptWeekHtml_(L){
  var days=gptWeekRange_(), all=gptWeekTasks_(), today=todayStr();
  var g4w=typeof g4WeekSegHtml_==='function' ? g4WeekSegHtml_() : '', g4mine=g4w && !g4T_().weekAll;
  var h=g4w+(g4mine ? '' : '<p class="pmeta gtWeekNote">'+esc(t('Every list’s tasks for this week, day by day — so you can see where they pile up.'))+'</p>')+'<div class="gtWeek" id="gtWeek">';
  days.forEach(function(d){
    var items=all.filter(function(x){ return x.due===d; }).sort(function(a,b){ return String(a.time||'99').localeCompare(String(b.time||'99')) || String(a.title).localeCompare(String(b.title)); });
    if(d<today && !items.length) return;   // a day gone by with nothing left on it
    var times={}; items.forEach(function(x){ if(x.time) times[x.time]=(times[x.time]||0)+1; });
    h+='<div class="gtDay'+(d<today?' late':'')+(d===today?' today':'')+'" data-gptweekday="'+esc(d)+'">'+esc(gptDayLabel_(d))+
      (items.length>1 ? ' <span class="gtDayN'+(items.length>=4?' many':'')+'">'+esc(gpT('{n} tasks',{n:items.length}))+'</span>' : '')+'</div>';
    if(!items.length){ h+='<p class="pmeta gtWeekFree">'+esc(t('Nothing due'))+'</p>'; return; }
    h+=items.map(function(x){ return gtItemHtml_(x, L, { noDrag:true, star:!!g4w, day:true, clash: !!(x.time && times[x.time]>1) }); }).join('');
  });
  return h+'</div>';
}
/* one task: its row, its subtasks under it, and a request's answer buttons */
function gtItemHtml_(x, L, opt){
  opt=opt||{};
  var req=x.status==='request', dec=x.status==='declined', canDrag=!opt.noDrag && L && L.canEdit && !req && !dec && !x.done && (x.listId===L.id || L.scope==='personal');
  if(canDrag && !S.gptScope && typeof g4Open4_==='function' && g4Open4_()) canDrag=false;   // the four tabs: no dots to arrange by — tasks sit by their day and time on their own (Dec 2026, Andrew)
  var showList=x.listId!==L.id, SL=showList ? gptListById_(x.listId) : L;   // the list it is really in
  var chips=[];
  var g4day=opt.day && typeof g4Open4_==='function' && g4Open4_();   // the four tabs: it sits under its day's own heading, so the day isn't said again — only a time, when it has one (Dec 2026, Andrew)
  if(x.due && !(g4day && !x.time)) chips.push('<span class="gtChip'+(gptOverdue_(x)?' late':'')+'">'+GPT_SVG.clock+esc(g4day ? calTime_(x.time) : gptWhen_(x))+'</span>');
  var g4f=typeof g4WhoChip_==='function' && g4LinkOn_();   // the four tabs: a face and a name, not an icon in an outline (90-gptabs.js)
  x.assignees.forEach(function(id){ chips.push(g4f ? g4WhoChip_(id) : '<span class="gtChip who">'+GPT_SVG.person+esc(firstName_(gptPerson_(id).name))+'</span>'); });
  if(x.from && x.from.label && x.by!==S.me.id) chips.push('<span class="gtChip from">'+esc(gpT('from {who}',{who:t(x.from.label)}))+'</span>');
  if(showList && SL) chips.push('<span class="gtChip list">'+gptIc_(SL.scope==='personal' ? 'person' : 'team')+esc(gptChipName_(SL))+'</span>');
  if(req) chips.push('<span class="gtChip req">'+esc(x.by===S.me.id ? gpT('Asked — waiting for {name}',{name:t((SL&&(SL.ministry||SL.dept))||'')}) : t('Request'))+'</span>');
  if(dec) chips.push('<span class="gtChip late">'+esc(t('They can’t take it on'))+'</span>');
  if(opt.clash) chips.push('<span class="gtChip late gtClash">⚠️ '+esc(t('Same time as another'))+'</span>');
  var pjo=typeof pjOn_==='function' && pjOn_();
  if(x.stage && !x.done && pjo && !(typeof g4NoStages_==='function' && g4NoStages_())) chips.push('<span class="gtChip pjStg pj-'+esc(x.stage)+'"><i class="rtDot pj-'+esc(x.stage)+'"></i>'+esc(pj_(x.stage))+'</span>');
  var g4l=!opt.noPart && typeof g4LinkOn_==='function' && g4LinkOn_();   // GP Tasks' four tabs: the rock and project go on a line of their own under the task (90-gptabs.js)
  if(!opt.noPart && !g4l && (pjo || typeof rtChipHtml_==='function')){ var rtc=pjo ? pjChipHtml_(x) : rtChipHtml_(x); if(rtc) chips.push(rtc); }
  var subs=x.subs||[], subsDone=subs.filter(function(s){ return s.done; }).length;
  if(x.done && typeof twTagHtml_==='function' && (typeof featureOn_!=='function' || featureOn_('wins'))){ var twt=twTagHtml_(x); if(twt) chips.push(twt); }   // what it got done (57-taskwins.js)
  if(subs.length && x.done) chips.push('<span class="gtChip">'+GPT_SVG.sub+subsDone+'/'+subs.length+'</span>');
  var answer = req && L && x.by!==S.me.id && (L.mine || x.assignees.indexOf(S.me.id)>-1 || (S.gpt.canAll && !L.onlyAssigned));
  return '<div class="gtItem" data-gptitem="'+esc(x.id)+'">'+
    '<div class="gtRow'+(x.done?' done':'')+(req?' req':'')+'" data-gptrow="'+esc(x.id)+'">'+
    '<button class="gtCheck'+(x.done?' on':'')+'" data-gptdone="'+esc(x.id)+'"'+(req||dec?' disabled':'')+' aria-label="'+esc(x.done ? t('Mark not done') : t('Mark done'))+'">'+(x.done?'✓':'')+'</button>'+
    '<button class="gtMain" data-gptopen="'+esc(x.id)+'"><span class="gtT">'+esc(x.title)+'</span>'+
      (x.notes ? '<span class="gtNotes">'+esc(String(x.notes).split('\n')[0].slice(0,80))+'</span>' : '')+
      (chips.length && !g4l ? '<span class="gtChips">'+chips.join('')+'</span>' : '')+'</button>'+
    (canDrag ? '<span class="gtGrip" data-gptgrip="'+esc(x.id)+'" aria-label="'+esc(t('Drag to move'))+'">'+GPT_SVG.grip+'</span>' : '')+(opt.star ? g4StarHtml_(x) : '')+'</div>'+(g4l ? g4RowMetaHtml_(x, L, chips) : '')+   // the four tabs: when, who and what it is part of on ONE line under the task (90-gptabs.js)

    (subs.length && !x.done ? '<div class="gtSubs">'+subs.map(function(s){ return '<div class="gtSub'+(s.done?' done':'')+'"><button class="gtCheck small'+(s.done?' on':'')+'" data-gptsubtick="'+esc(x.id)+'|'+esc(s.id)+'" aria-label="'+esc(s.done ? t('Mark not done') : t('Mark done'))+'">'+(s.done?'✓':'')+'</button><span>'+esc(s.text)+'</span></div>'; }).join('')+'</div>' : '')+
    (answer ? '<div class="gtReq">'+esc(gpT('{name} is asking for help.',{name:firstName_(gptPerson_(x.by).name)}))+
      ' <button class="btn small" data-gptaccept="'+esc(x.id)+'">'+esc(t('We’ll do it'))+'</button><button class="btn small ghost" data-gptdecline="'+esc(x.id)+'">'+esc(t('Can’t'))+'</button></div>' : '')+'</div>';
}
/* New task — the sheet from the round ＋, into the list that is open */
function gtNewHtml_(){
  var N=S.gtNew, L=gptListById_(N.listId);
  N.whos=N.whos||[];
  var g4n=typeof g4Open4_==='function' && g4Open4_() && !N.part;   // the beta: the link, description, deadline and people all in sight (90-gptabs.js)
  if(g4n && !N.g4All){ N.g4All=1; N.showNotes=N.showWhen=N.showWho=true; }
  var g4f=function(k){ return g4n ? '<span class="g4FL">'+esc(g4_(k))+'</span>' : ''; };
  var whoName=N.whos.map(function(id){ return firstName_(gptPerson_(id).name); }).join(', ');
  var asks=L && !L.canEdit;
  if(g4n && typeof g4NewHtml_==='function') return g4NewHtml_(N, L, asks);   // the beta: the simple view's layout, as a pop-up at the top of the screen (90-gptabs.js)
  return '<div class="scrim" id="gtNewScrim"></div><div class="gtSheet" id="gtNew" role="dialog" aria-label="'+esc(t('New task'))+'">'+
    (asks ? '<p class="hint gtAsks">🤝 '+esc(gpT('A request to {name} — they say whether they can take it on.',{name:t(L.ministry||L.dept)}))+'</p>' : '')+
    '<input type="text" id="gptAddInput" class="gtNewTitle" maxlength="200" placeholder="'+esc(t('New task'))+'" value="'+esc(N.title||'')+'">'+
    (typeof olForHtml_==='function' ? olForHtml_(N) : '')+(typeof g4PartHtml_==='function' ? g4PartHtml_(N) : '')+
    (N.showNotes ? g4f('fDesc')+'<textarea id="gtNewNotes" rows="2" maxlength="2000" placeholder="'+esc(t('Add details'))+'">'+esc(N.notes||'')+'</textarea>' : '')+
    (N.showWhen ? g4f('fDate')+'<div class="gtWhen"><input type="date" id="gptAddDue" value="'+esc(N.due||'')+'" aria-label="'+esc(t('Set date'))+'"><input type="time" id="gptAddTime" step="900" value="'+esc(N.time||'')+'" aria-label="'+esc(t('Set time'))+'"></div>' : '')+
    (N.showWho ? g4f('fWho')+ppickHtml_({ key:'new', people:ppickPeopleFor_(L), chosen:N.whos, multi:true, placeholder:t('Type a name to give it to them'),
      onPick:function(id){ N.whos.push(id); render(); }, onRemove:function(id){ N.whos=N.whos.filter(function(x){ return x!==id; }); render(); } }) : '')+
    '<div class="gtTools'+(g4n?' g4NoTools':'')+'">'+
      '<button class="gtTool'+(N.showNotes?' on':'')+'" id="gtNewNotesBtn" aria-label="'+esc(t('Add details'))+'">'+GPT_SVG.details+'</button>'+
      '<button class="gtTool'+(N.showWhen||N.due?' on':'')+'" id="gtNewWhenBtn" aria-label="'+esc(t('Set date and time'))+'">'+GPT_SVG.clock+'</button>'+
      '<button class="gtTool gtWho'+(N.whos.length||N.showWho?' on':'')+'" id="gtNewWhoBtn" aria-label="'+esc(t('Assign to'))+'">'+GPT_SVG.person+(whoName ? ' '+esc(whoName) : '')+'</button>'+
      '<span style="flex:1"></span><button class="gtSave" id="gptAddBtn"'+(N.saving?' disabled':'')+'>'+esc(N.saving ? t('Saving…') : t('Save'))+'</button></div></div>';
}
/* a task, opened — with its subtasks */
function gtDetailHtml_(){
  var x=(S.gpt.tasks||[]).filter(function(y){ return y.id===S.gptOpen; })[0]; if(!x) return '';
  var L=gptListById_(x.listId);
  var D=S.gptDraft && S.gptDraft.id===x.id ? S.gptDraft : (S.gptDraft={ id:x.id, title:x.title, notes:x.notes, due:x.due, time:x.time, assignees:x.assignees.slice(), subs:(x.subs||[]).map(function(s){ return { id:s.id, text:s.text, done:!!s.done }; }), subNew:'', rockId:x.rockId||'', projId:x.projId||'' });
  var canAll=L && L.canEdit, canEdit=canAll || x.by===S.me.id || x.assignees.indexOf(S.me.id)>-1, canAssign=canAll || x.by===S.me.id;
  var ro=canEdit ? '' : ' readonly';
  return '<div class="scrim" id="gtDetScrim"></div><div class="gtSheet gtDetail" id="gtDetail" role="dialog" aria-label="'+esc(x.title)+'">'+
    '<div class="gtDetTop"><button class="gtTool" id="gptClose" aria-label="'+esc(t('Close'))+'">←</button><span class="gtDetList">'+esc(L ? gptChipName_(L) : '')+'</span>'+
      ((canAll || x.by===S.me.id) ? '<button class="gtTool" id="gptDelete" aria-label="'+esc(t('Delete'))+'">🗑</button>' : '')+'</div>'+
    (x.status!=='request' && canEdit && typeof pjOn_==='function' && pjOn_() && !(typeof g4NoStages_==='function' && g4NoStages_()) ? '<div class="pjStatus" id="gtStage" role="group" aria-label="'+esc(pj_('where'))+'">'+PJ_COLS.map(function(c){ var on=(x.done ? 'done' : x.stage||'todo')===c; return '<button class="pjSt pj-'+c+(on?' on':'')+'" data-pjtstage="'+c+'|'+esc(x.id)+'" aria-pressed="'+on+'">'+esc(pj_(c))+'</button>'; }).join('')+'</div>' : '')+
    '<textarea class="gtDetTitle" data-gptd="title" rows="1" maxlength="200"'+ro+'>'+esc(D.title)+'</textarea>'+
    '<label class="gtLine">'+gptIc_('details')+'<textarea data-gptd="notes" rows="2" maxlength="2000" placeholder="'+esc(t('Add details'))+'"'+ro+'>'+esc(D.notes||'')+'</textarea></label>'+(x.photo ? '<div class="gtLine">'+taskPhotoBtn_(x.id)+'</div>' : '')+
    '<div class="gtLine">'+gptIc_('clock')+'<span class="gtWhen"><input type="date" data-gptd="due" value="'+esc(D.due||'')+'" aria-label="'+esc(t('Set date'))+'"'+(canEdit?'':' disabled')+'><input type="time" data-gptd="time" value="'+esc(D.time||'')+'" step="900" aria-label="'+esc(t('Set time'))+'"'+(D.due && canEdit ? '' : ' disabled')+'></span>'+(D.due ? '' : '<span class="gtHint">'+esc(t('Set date and time'))+'</span>')+'</div>'+
    '<div class="gtLine">'+gptIc_('person')+(canAssign ? ppickHtml_({ key:'det', people:ppickPeopleFor_(L), chosen:D.assignees, multi:true, placeholder:t(D.assignees.length ? 'Add someone…' : 'Type a name to give it to them'),
        onPick:function(id){ if(D.assignees.indexOf(id)===-1) D.assignees.push(id); render(); }, onRemove:function(id){ D.assignees=D.assignees.filter(function(x){ return x!==id; }); render(); } })
      : '<span class="gtPeople">'+D.assignees.map(function(id){ return '<span class="gtChip who">'+esc(gptPerson_(id).name)+'</span>'; }).join('')+(D.assignees.length ? '' : '<span class="gtHint">'+esc(t('nobody yet'))+'</span>')+'</span>')+'</div>'+
    (typeof learnBtnHtml_==='function' ? learnBtnHtml_(x) : '')+(typeof cnhTaskHtml_==='function' ? cnhTaskHtml_(x) : '')+
    (L && typeof pjOn_==='function' && pjOn_() ? pjPickLineHtml_(L, D, canEdit) : typeof rtDetailLineHtml_==='function' ? rtDetailLineHtml_(L, D, canEdit) : '')+
    '<div class="gtLine gtSubLine">'+gptIc_('sub')+'<div class="gtSubEdit">'+
      D.subs.map(function(s, i){ return '<div class="gtSub'+(s.done?' done':'')+'"><button class="gtCheck small'+(s.done?' on':'')+'" data-gptdsub="'+i+'" aria-label="'+esc(t('Mark done'))+'">'+(s.done?'✓':'')+'</button>'+
        (canEdit ? '<input type="text" data-gptdsubtext="'+i+'" maxlength="200" value="'+esc(s.text)+'"><button class="gptX" data-gptdsubdel="'+i+'" aria-label="'+esc(t('Remove'))+'">×</button>' : '<span>'+esc(s.text)+'</span>')+'</div>'; }).join('')+
      (canEdit ? '<input type="text" id="gptSubNew" maxlength="200" placeholder="'+esc(D.subs.length ? t('Add a subtask') : t('Add a subtask — a small step inside this task'))+'" value="'+esc(D.subNew||'')+'">' : (D.subs.length ? '' : '<span class="gtHint">'+esc(t('no subtasks'))+'</span>'))+'</div></div>'+
    '<p class="gtHint gtOrigin" style="margin:6px 0 0 30px">'+esc(gptOriginText_(x))+'</p>'+
    (x.status==='request' ? '' : '<button class="btn gtDoneBtn" data-gptdone="'+esc(x.id)+'">'+esc(x.done ? t('Mark not done') : t('Mark completed'))+'</button>')+
    (canEdit ? '<button class="btn ghost" id="gptSave">'+esc(t('Save'))+'</button>' : '')+(typeof chtBarHtml_==='function' ? chtBarHtml_('task', x) : '')+'</div>';
}
/* where a task came from — who added it, when, and whether it is from the Leadership board, a mentor 1:1
   or another ministry (Andrew, Oct 2026: "I didn't add that — who put that in?") */
function gptOriginText_(x){
  var who = x.by===S.me.id ? t('you') : firstName_(gptPerson_(x.by).name), when = x.created ? fmtDateShort_(x.created) : '';
  var s = gpT('Added by {name}',{name:who}) + (when ? ' · '+when : '');
  if(x.leadId || x.cardId) s += ' · ' + t('from a card on the Leadership board');
  else if(x.ooId) s += ' · ' + t('from a mentor 1:1');
  else if(x.from && x.from.label) s += ' · ' + gpT('from {who}',{who:t(x.from.label)});
  return s;
}
/* asking another ministry: it lands in their list as a request they accept or decline */
function gptAskHtml_(){
  var A=S.gptAsk, deps=getDepartments(S.me.campus), q=String(A.find||'').trim().toLowerCase();
  var h='<div class="card gptNewList"><div class="goalCardTitle">🤝 '+esc(t('Ask another ministry for help'))+'</div>'+
    '<p class="hint" style="margin:0 0 6px">'+esc(t('It shows in their list as a request; they say whether they can take it on.'))+'</p>'+
    '<label class="f">'+esc(t('Which ministry'))+'</label>';
  if(A.min){   // chosen — one line, tap to change
    var p=A.min.split('|');
    h+='<button class="gtPicked" id="gptAskChange">'+gptIc_('team')+' <b>'+esc(t(p[1]||p[0]))+'</b> <span>'+esc(t(p[0]))+'</span><span class="gtPickedChange">'+esc(t('Change'))+'</span></button>';
  } else {   // by department, or search the name
    h+='<label class="gtFind">'+gptIc_('search')+'<input type="search" id="gptAskFind" value="'+esc(A.find||'')+'" placeholder="'+esc(t('Search a ministry'))+'" autocomplete="off"></label><div class="gtPick">';
    var any=false;
    Object.keys(deps).sort().forEach(function(d){
      var ms=Object.keys(deps[d]||{}).filter(function(m){ return !(d===S.me.dept && m===S.me.ministry) && (!q || (t(m)+' '+m+' '+t(d)+' '+d).toLowerCase().indexOf(q)>-1); });
      if(!ms.length) return; any=true;
      h+='<div class="gtPickDept">'+esc(t(d))+'</div>'+ms.map(function(m){ return '<button class="gtPickIt" data-gptaskmin="'+esc(d+'|'+m)+'">'+esc(t(m))+'</button>'; }).join('');
    });
    if(!any) h+='<p class="sub" style="margin:6px 0">'+esc(t('No ministry by that name.'))+'</p>';
    h+='</div>';
  }
  return h+'<label class="f">'+esc(t('What do you need?'))+'</label><input type="text" id="gptAskTitle" maxlength="200" value="'+esc(A.title||'')+'" placeholder="'+esc(t('e.g. Coffee for the team arriving Friday'))+'">'+
    '<label class="f">'+esc(t('By when (optional)'))+'</label><input type="date" id="gptAskDue" value="'+esc(A.due||'')+'">'+
    '<div class="btnRow"><button class="btn" id="gptAskSend">'+esc(t('Send the request'))+'</button><button class="btn ghost" id="gptAskCancel">'+esc(t('Cancel'))+'</button></div></div>';
}
function gptFilterHtml_(){
  var G=S.gpt, D=S.gptFilterDraft, keys={};
  G.lists.forEach(function(L){ if(L.scope!=='personal' && !L.onlyAssigned) keys[gptKeyOf_(L)]=1; });
  var byDept={}; Object.keys(keys).sort(function(a,b){ var x=a.indexOf(':')>-1, y=b.indexOf(':')>-1; return x!==y ? (x ? 1 : -1) : (a<b ? -1 : 1); }).forEach(function(k){ var p=k.split('|'); (byDept[p[0]]=byDept[p[0]]||[]).push(k); });
  var deptName=function(d){ var i=d.indexOf(':'); return i<0 ? t(d) : t(d.slice(i+1))+' · '+t(campusName(d.slice(0,i))); };
  var h='<div class="card gptFilter"><div class="goalCardTitle">⚙️ '+esc(t('Which lists to show'))+'</div>'+
    '<p class="hint" style="margin:0 0 8px">'+esc(t('Your own lists always show. Tick the other ministries you want here too — saved as your default, change it any time.'))+'</p>';
  if(!Object.keys(byDept).length) h+='<p class="sub" style="margin:0">'+esc(t('No ministry has a list yet.'))+'</p>';
  Object.keys(byDept).forEach(function(d){
    h+='<div class="gptFDept"><b>'+esc(deptName(d))+'</b>'+byDept[d].map(function(k){ var m=k.split('|')[1];
      return '<label class="remBox"><input type="checkbox" data-gptf="'+esc(k)+'"'+((D||[]).indexOf(k)>-1 ? ' checked' : '')+'> '+esc(m ? t(m) : t('Whole department'))+'</label>'; }).join('')+'</div>';
  });
  return h+'<div class="btnRow"><button class="btn" id="gptFilterSave">'+esc(t('Save as my default'))+'</button><button class="btn ghost" id="gptFilterAll">'+esc(t('Show everything'))+'</button><button class="btn ghost" id="gptFilterNone">'+esc(t('Only mine'))+'</button></div></div>';
}
/* New list — a small sheet for the name. A new list is always your own (Uriah: "each person can add
   as many lists as they want in their own GP Tasks"); a ministry has the one list the server makes. */
function gptNewListHtml_(){
  var N=S.gptNewList;
  return '<div class="scrim" id="gptNewCancel"></div><div class="gtSheet" id="gptNewListSheet" role="dialog" aria-label="'+esc(t('New list'))+'">'+
    '<div class="gtSheetHead"><b>'+esc(t('New list'))+'</b></div>'+
    '<input type="text" id="gptNewTitle" class="gtNewTitle" maxlength="80" value="'+esc(N.title||'')+'" placeholder="'+esc(t('List name'))+'">'+
    '<p class="hint" style="margin:0">'+gptIc_('lock')+' '+esc(t('A personal list — only you see it. Give someone a task and it reaches them.'))+'</p>'+
    '<div class="gtTools"><span style="flex:1"></span><button class="gtSave" id="gptNewSave">'+esc(t('Done'))+'</button></div></div>';
}
/* who a task can be given to: the list's own people first, under the ministry's (or department's)
   name, then everyone else on the campus (Uriah, Oct 2026: "assign people in that ministry") */
function gptInList_(L, p){ return !!L && L.scope!=='personal' && (L.scope==='dept' ? p.dept===L.dept : (p.dept===L.dept && p.ministry===L.ministry) || (p.ministries||[]).indexOf(L.dept+'|'+L.ministry)>-1 || (p.leads||[]).indexOf(L.dept+'|'+L.ministry)>-1); }
function gptShare_(id, members){
  var L=gptListById_(id), was=L ? L.members||[] : []; if(L){ L.members=members.filter(function(x){ return was.indexOf(x)>-1; }); L.invited=members.filter(function(x){ return was.indexOf(x)===-1; }); } render();
  run('shareGpTaskList',[S.auth.user,S.auth.pin,id,members],function(d){ if(d && d.ok){ gptTake_(d); } else showMsg(t('Could not save')); render(); });
}
/* A new task comes from a form (`form` — S.gtNew, S.gptAsk), and saving it once must make it
   once (Oct 2026, Uriah: "GP Tasks sometimes produces multiple tasks when creating a task").
   Two ways it didn't: a second tap (or Enter, then the button) while the first was still on
   its way, and trying again after a slow answer the phone had given up on — the server had
   already saved it. So the form is marked as saving until the answer comes, and it carries a
   one-time code (rid) for its life: sent again, the server hands back the task it made. */
function gptSaveTask_(payload, msg, after, form){
  if(form){
    if(form.saving) return;
    form.rid=form.rid || ('r'+Date.now().toString(36)+Math.random().toString(36).slice(2, 10));
    payload.rid=form.rid; form.saving=true;
    var b=document.getElementById(form===S.gptAsk ? 'gptAskSend' : 'gptAddBtn'); if(b){ b.disabled=true; b.textContent=t('Saving…'); }
  }
  run('saveGpTask',[S.auth.user,S.auth.pin,payload],function(d){
    if(form) form.saving=false;
    if(d && d.ok){ gptTake_(d); if(after) after(d); if(msg) showMsg(msg); }
    else showMsg(d && d.err==='title_required' ? t('Give it a title first') : t('Could not save'));
    render();
  }, function(){ if(form) form.saving=false; showMsg(t('No connection — try again when you are online.')); render(); });
}
/* ---- drag and drop: a task by its grip (at once), a tab after a short hold on touch — mouse or finger.
   The thing moves live among its siblings; letting go gives back their order, or the tab it was dropped on. ---- */
S.gtDragEnd=0;
function gptDrag_(handles, o){
  handles.forEach(function(hd){
    var start=function(ev, touch){
      var p=touch ? ev.touches[0] : ev, item=hd.closest(o.itemSel); if(!item || !p) return;
      var st={ on:false, x:p.clientX, y:p.clientY, target:null }, timer=null;
      var begin=function(){ st.on=true; item.classList.add('gtDragging'); document.body.classList.add('gtDragOn'); };
      if(!o.hold) begin(); else if(touch) timer=setTimeout(begin, o.hold);
      var mv=touch?'touchmove':'mousemove', up=touch?'touchend':'mouseup';
      var move=function(e){
        var q=e.touches ? e.touches[0] : e; if(!q) return;
        if(!st.on){ if(Math.abs(q.clientX-st.x)+Math.abs(q.clientY-st.y)<8) return; if(timer){ clearTimeout(timer); timer=null; if(touch){ stop(); return; } } begin(); }
        if(e.cancelable) e.preventDefault();
        var el=document.elementFromPoint(q.clientX, q.clientY); if(!el) return;
        document.querySelectorAll('.gtDrop').forEach(function(x){ x.classList.remove('gtDrop'); }); st.target=null;
        var d=o.dropSel ? el.closest(o.dropSel) : null;
        if(d && d.getAttribute(o.dropAttr)!==o.self){ d.classList.add('gtDrop'); st.target=d.getAttribute(o.dropAttr); return; }
        var over=el.closest(o.itemSel);
        if(over && over!==item && over.parentNode===item.parentNode){
          var r=over.getBoundingClientRect(), after = o.axis==='x' ? q.clientX > r.left+r.width/2 : q.clientY > r.top+r.height/2;
          over.parentNode.insertBefore(item, after ? over.nextSibling : over);
        }
      };
      var stop=function(){
        if(timer) clearTimeout(timer);
        document.removeEventListener(mv, move); document.removeEventListener(up, stop);
        document.querySelectorAll('.gtDrop').forEach(function(x){ x.classList.remove('gtDrop'); });
        if(!st.on) return;
        item.classList.remove('gtDragging'); document.body.classList.remove('gtDragOn'); S.gtDragEnd=Date.now();
        o.onEnd([].map.call(item.parentNode.querySelectorAll(o.itemSel), function(x){ return x.getAttribute(o.idAttr); }), st.target);
      };
      document.addEventListener(mv, move, { passive:false }); document.addEventListener(up, stop);
      if(!touch) ev.preventDefault();
    };
    hd.addEventListener('mousedown', function(e){ if(e.button===0) start(e, false); });
    hd.addEventListener('touchstart', function(e){ start(e, true); }, { passive:true });
  });
}
function bindGpTasks_(){
  if(typeof bindTwTags_==='function') bindTwTags_();   // the tag on a finished task (57-taskwins.js)
  var mt=document.getElementById('mtToggle');
  if(mt) mt.onclick=function(){ gpTap(); gptOpenMinistry_(mt.getAttribute('data-mtdept'), mt.getAttribute('data-mtmin')); };
  if(!document.querySelector('.gtBar, #gptBack, [data-gptmakefor], [data-cttab]')){ return; }
  var on=function(id, fn){ var el=document.getElementById(id); if(el) el.onclick=fn; return el; };
  var scope=S.gptScope;
  on('gtGetApp', function(){ gpTap(); S.gtGetApp=true; render(); });
  on('gtGetAppScrim', function(){ S.gtGetApp=false; render(); });
  on('gtGetAppCopy', function(){ var u=gtAppUrl_(); try { if(navigator.clipboard && navigator.clipboard.writeText){ navigator.clipboard.writeText(u).then(function(){ showMsg(t('Link copied — paste it into your browser')); }, function(){ prompt(t('Copy this link'), u); }); return; } } catch(e){} try { prompt(t('Copy this link'), u); } catch(e){} });
  on('taInstallHide', function(){ gpTap(); lsSet('gp-ta-install-hide', '1'); render(); });
  on('taInstallBtn', function(){ var p=_gpTaPrompt; if(!p) return; _gpTaPrompt=null; try { p.prompt(); (p.userChoice||Promise.resolve()).then(function(){ render(); }); } catch(e){ render(); } });
  on('gptBack', function(){ if(S.gptHw && S.gptFrom!=='ministry' && typeof hwCloseApp_==='function' && typeof hwOn_==='function' && hwOn_()){ S.gptHw=false; hwCloseApp_('tasks', function(){ S.view='week'; }); return; }   // back into the Tasks widget it opened from (60-homew.js)
    gpTap(); S.gptHw=false; S.view=S.gptFrom==='ministry' ? 'ministry' : 'week'; render(); window.scrollTo(0,0); });
  document.querySelectorAll('[data-gptlist]').forEach(function(b){ b.onclick=function(){ if(Date.now()-S.gtDragEnd<400) return; gpTap(); gptGoList_(b.getAttribute('data-gptlist'), ''); }; });
  /* the open tab stays in view — the row used to scroll back to the start on every render, so the
     highlight slid out of sight (Andrew: "it goes back to where it says Inbox") */
  var tabsBox=document.querySelector('.gtTabs'), onTab=tabsBox && tabsBox.querySelector('.gtTab.on');
  if(tabsBox){
    /* the row stays where it was (Andrew: "when you click on a list the slider doesn't move") — its scroll is
       kept across renders; only a tab that is off the edge is nudged just into view, at that edge */
    tabsBox.scrollLeft=S.gtTabsScroll||0;
    if(onTab){ var tl=onTab.offsetLeft, tr=tl+onTab.offsetWidth, sl=tabsBox.scrollLeft, cw=tabsBox.clientWidth;
      if(tl<sl) tabsBox.scrollLeft=Math.max(0, tl-12); else if(tr>sl+cw) tabsBox.scrollLeft=tr-cw+12; }
    S.gtTabsScroll=tabsBox.scrollLeft;
    tabsBox.addEventListener('scroll', function(){ S.gtTabsScroll=tabsBox.scrollLeft; }, { passive:true });
  }
  S.gtSlide=null;
  if(typeof g4SlideBind_==='function') g4SlideBind_();   // the beta's row of lists: put it on the open list, follow the finger (90-gptabs.js)
  /* slide sideways on the list for the next or the previous one */
  /* anywhere on the page, not just the card (Andrew, Oct 2026) — but not from the row of tabs (it scrolls
     sideways itself), a grip, a sheet, the wheel or a field */
  var gtBar=document.querySelector('.gtBar'), swipeBox=gtBar && gtBar.parentNode;
  if(swipeBox && !swipeBox.gtSwipeBound){ swipeBox.gtSwipeBound=true; var sx=0, sy=0, lx=0, sOn=false, lock='';   // the box outlives renders (#main), so bound once; the lists are read at the time
    /* which way the finger is going is decided within the first few pixels; once it is sideways the browser is
       kept from scrolling the page (it used to take the gesture over and cancel the touch — "sometimes it
       doesn't work"), and a touch the browser cancels still counts */
    var go=function(dx){
      if(Math.abs(dx)<50 || document.body.classList.contains('gtDragOn') || Date.now()-S.gtDragEnd<400) return;
      if(document.querySelector('.g4Slide')) return;   // the beta's row of lists slides by itself (90-gptabs.js)
      if(document.getElementById('olTasks')){ olStep_(dx<0 ? 1 : -1); return; }   // every list a project (92-onelist.js)
      if(!S.gptScope && gptPjRow_()){ if(S.view==='tasks' || S.view==='projects') pjStep_(dx<0 ? 1 : -1, S.view==='projects'); return; }
      var ids=gptLists_(S.gptScope).map(function(L){ return L.id; }), at=ids.indexOf(S.gptList); if(at<0 || ids.length<2) return; var i=at+(dx<0 ? 1 : -1); if(i<0 || i>=ids.length) return; gpTap(); gptGoList_(ids[i], dx<0 ? 'L' : 'R'); };
    swipeBox.addEventListener('touchstart', function(e){ var p=e.touches[0]; lock=''; sOn=!!p && e.touches.length===1 && !!document.querySelector('.gtBar') && !document.querySelector('.gtSheet, #gtWheel') && !(e.target.closest && e.target.closest('.gtTabs, .g4Slide, .rtBoardWrap, .pjList, [data-gptgrip], .gtSheet, .gtWheel, input, textarea, select')); if(p){ sx=lx=p.clientX; sy=p.clientY; } }, { passive:true });
    swipeBox.addEventListener('touchmove', function(e){ var p=e.touches[0]; if(!sOn || !p) return; lx=p.clientX; var dx=p.clientX-sx, dy=p.clientY-sy;
      if(!lock && (Math.abs(dx)>10 || Math.abs(dy)>10)) lock = Math.abs(dx)>Math.abs(dy)*1.2 ? 'h' : 'v';
      if(lock==='h' && e.cancelable) e.preventDefault(); }, { passive:false });
    var end=function(e){ if(!sOn) return; sOn=false; var p=e.changedTouches && e.changedTouches[0], x=p ? p.clientX : lx, dx=x-sx, dy=p ? p.clientY-sy : 0;
      if(lock==='v') return; if(!lock && Math.abs(dy)>Math.abs(dx)*0.6) return; go(dx); };
    swipeBox.addEventListener('touchend', end, { passive:true });
    swipeBox.addEventListener('touchcancel', end, { passive:true });
  }
  var stepList=function(dir){ var ids=gptLists_(S.gptScope).map(function(L){ return L.id; }), i=ids.indexOf(S.gptList)+dir; if(i<0 || i>=ids.length) return; gpTap(); gptGoList_(ids[i], dir>0 ? 'L' : 'R'); };
  on('gtPrevList', function(){ stepList(-1); }); on('gtNextList', function(){ stepList(1); });
  /* ⋮ — the wheel */
  on('gtMenuBtn', function(){ gpTap(); S.gtMenu=!S.gtMenu; S.gtWheel.focus=null; S.gtWheelOpened=Date.now(); render(); });
  on('gtMenuScrim', function(){ S.gtMenu=false; render(); });
  bindGtWheel_();
  on('gtArrange', function(){ S.gtMenu=false; S.gtArrange=true; render(); });
  on('gtArrangeScrim', function(){ S.gtArrange=false; render(); });
  on('gtArrangeDone', function(){ S.gtArrange=false; render(); });
  document.querySelectorAll('[data-gtarr]').forEach(function(b){ b.onclick=function(){ var k=b.getAttribute('data-gtarr').split('|'), ids=gptLists_(null).map(function(L){ return L.id; }), i=ids.indexOf(k[0]), j=i+(+k[1]);
    if(i<0 || j<0 || j>=ids.length) return; gpTap(); ids.splice(i,1); ids.splice(j,0,k[0]); S.gpt.listOrder=ids; render();
    run('saveGpListOrder',[S.auth.user,S.auth.pin,ids],function(d){ if(d && d.ok) gptTake_(d); }); }; });
  var L0=S.gptList ? gptListById_(S.gptList) : null;
  var saveList=function(payload, msg, after){ run('saveGpTaskList',[S.auth.user,S.auth.pin,payload],function(d){ if(d && d.ok){ gptTake_(d); if(after) after(d); if(msg) showMsg(msg); } else showMsg(t('Could not save')); render(); }); };
  on('gtRename', function(){ S.gtMenu=false; var v=gpAskText_(t('Rename list'), L0.title); if(v && v.trim()) saveList({ id:L0.id, title:v.trim() }, t('Saved')); else render(); });
  on('gtColor', function(){ S.gtMenu=false; S.gtColorFor=L0.id; render(); });
  on('gtLeave', function(){ S.gtMenu=false; render(); gptAnswer_('leave', 'list', L0.id, gptTitle_(L0)); });
  on('gtShareList', function(){ S.gtMenu=false; S.gtShareFor=L0.id; S.ppick.share={ q:'' }; render(); var x=document.querySelector('[data-ppickq="share"]'); if(x) x.focus(); });
  on('gtShareScrim', function(){ S.gtShareFor=null; render(); });
  on('gtColorScrim', function(){ S.gtColorFor=null; render(); });
  document.querySelectorAll('[data-gtcolor]').forEach(function(b){ b.onclick=function(){ gpTap(); var id=S.gtColorFor; S.gtColorFor=null; saveList({ id:id, color:b.getAttribute('data-gtcolor') }, t('Saved')); }; });
  bindCtSeg_();
  document.querySelectorAll('[data-gptweek]').forEach(function(b){ b.onclick=function(){ gpTap(); S.gptWeek=b.getAttribute('data-gptweek')==='1'; render(); }; });
  on('gptListDelete', function(){ S.gtMenu=false; if(!gpAsk_(gpT('Delete “{title}” and all its tasks?',{title:L0.title}))){ render(); return; }
    saveList({ id:L0.id, remove:true }, t('List deleted'), function(){ S.gptList=null; }); });
  on('gptAskBtn', function(){ gpTap(); S.gtMenu=false; S.gptAsk={ min:'', title:'', due:'', find:'' }; render(); });
  on('gptFilterBtn', function(){ S.gtMenu=false; S.gptFilterOpen=true; S.gptFilterDraft=S.gpt.filter ? S.gpt.filter.keys.slice() : []; render(); });
  /* the filter (Campus Leadership) */
  document.querySelectorAll('[data-gptf]').forEach(function(c){ c.onchange=function(){
    S.gptFilterDraft=[].filter.call(document.querySelectorAll('[data-gptf]'), function(x){ return x.checked; }).map(function(x){ return x.getAttribute('data-gptf'); });
  }; });
  var saveFilter=function(keys){ run('saveGpTaskFilter',[S.auth.user,S.auth.pin,keys],function(d){ if(d && d.ok){ gptTake_(d); S.gptFilterOpen=false; S.gptFilterDraft=null; showMsg(t('Saved as your default')); } else showMsg(t('Could not save')); render(); }); };
  on('gptFilterSave', function(){ saveFilter(S.gptFilterDraft||[]); });
  on('gptFilterAll', function(){ saveFilter([].map.call(document.querySelectorAll('[data-gptf]'), function(x){ return x.getAttribute('data-gptf'); })); });
  on('gptFilterNone', function(){ saveFilter([]); });
  /* asking another ministry */
  var af=document.getElementById('gptAskFind'); if(af){ af.oninput=function(){ S.gptAsk.find=af.value; var box=document.querySelector('.gtPick'); if(box){ var tmp=document.createElement('div'); tmp.innerHTML=gptAskHtml_(); var nb=tmp.querySelector('.gtPick'); if(nb) box.innerHTML=nb.innerHTML; bindAskPick(); } }; }
  var bindAskPick=function(){ document.querySelectorAll('[data-gptaskmin]').forEach(function(b){ b.onclick=function(){ gpTap(); S.gptAsk.min=b.getAttribute('data-gptaskmin'); S.gptAsk.find=''; render(); var ti=document.getElementById('gptAskTitle'); if(ti) ti.focus(); }; }); };
  bindAskPick();
  on('gptAskChange', function(){ S.gptAsk.min=''; render(); });
  var at=document.getElementById('gptAskTitle'); if(at) at.oninput=function(){ S.gptAsk.title=at.value; };
  var ad=document.getElementById('gptAskDue'); if(ad) ad.onchange=function(){ S.gptAsk.due=ad.value; };
  on('gptAskCancel', function(){ S.gptAsk=null; render(); });
  on('gptAskSend', function(){
    var A=S.gptAsk; if(!A.min){ showMsg(t('Choose the ministry first')); return; } if(!(A.title||'').trim()){ showMsg(t('Give it a title first')); return; }
    gptSaveTask_({ askMin:A.min, title:A.title.trim(), due:A.due||'' }, gpT('Asked — {name} will see it in their list',{name:t(A.min.split('|')[1])}),
      function(){ S.gptAsk=null; var m=gptMain_(); S.gptList=m ? m.id : null; }, A);   // → your Inbox, where it waits
  });
  /* a new list is your own; a ministry's designated list is made by the server (the button below is
     for a ministry that has none yet — someone from before the designated lists) */
  var madeList=function(payload){ var before=((S.gpt&&S.gpt.lists)||[]).map(function(x){ return x.id; });
    saveList(payload, t('List made'), function(d){ var made=d.lists.filter(function(x){ return before.indexOf(x.id)===-1; })[0]; if(made) S.gptList=made.id; S.gptNewList=null; }); };
  on('gptNewListBtn', function(){ gpTap(); S.gtMenu=false; S.gptNewList={ title:'' }; render(); var el=document.getElementById('gptNewTitle'); if(el) el.focus(); });
  document.querySelectorAll('[data-gptmakefor]').forEach(function(b){ b.onclick=function(){ var k=b.getAttribute('data-gptmakefor').split('|'); madeList({ title:k[1]||k[0], scope:k[1] ? 'ministry' : 'dept', dept:k[0], ministry:k[1]||'' }); }; });
  var nt=document.getElementById('gptNewTitle'); if(nt){ nt.oninput=function(){ S.gptNewList.title=nt.value; }; nt.onkeydown=function(e){ if(e.key==='Enter'){ e.preventDefault(); var b=document.getElementById('gptNewSave'); if(b) b.click(); } }; }
  on('gptNewCancel', function(){ S.gptNewList=null; render(); });
  on('gptNewSave', function(){ var title=(S.gptNewList.title||'').trim(); if(!title){ showMsg(t('Give it a name first')); var el=document.getElementById('gptNewTitle'); if(el) el.focus(); return; } madeList({ title:title, scope:'personal' }); });
  /* ticking off — in a row or in the open task; a subtask in a row saves at once */
  document.querySelectorAll('[data-gptdone]').forEach(function(b){ b.onclick=function(){
    var id=b.getAttribute('data-gptdone'), x=(S.gpt.tasks||[]).filter(function(y){ return y.id===id; })[0]; if(!x) return; gpTap();
    x.done=!x.done; if(x.done && typeof g4Ticked_==='function') g4Ticked_(id); if(S.gptOpen===id){ S.gptOpen=null; S.gptDraft=null; } render();   // at once; the server's answer follows
    gptSaveTask_({ id:id, done:x.done }, x.done ? t('Completed') : '');
  }; });
  document.querySelectorAll('[data-gptsubtick]').forEach(function(b){ b.onclick=function(){
    var k=b.getAttribute('data-gptsubtick').split('|'), x=(S.gpt.tasks||[]).filter(function(y){ return y.id===k[0]; })[0]; if(!x) return; gpTap();
    var subs=(x.subs||[]).map(function(s){ return s.id===k[1] ? { id:s.id, text:s.text, done:!s.done } : s; }); x.subs=subs; render();
    gptSaveTask_({ id:x.id, subs:subs }, '');
  }; });
  on('gptDoneToggle', function(){ S.gptDoneOpen=!S.gptDoneOpen; render(); });
  on('gptClearDone', function(){ run('clearDoneGpTasks',[S.auth.user,S.auth.pin,S.gptList],function(d){ if(d && d.ok){ gptTake_(d); showMsg(t('Cleared')); } render(); }); });
  document.querySelectorAll('[data-gptaccept],[data-gptdecline]').forEach(function(b){ b.onclick=function(){
    var acc=b.hasAttribute('data-gptaccept'), id=b.getAttribute(acc?'data-gptaccept':'data-gptdecline'); b.disabled=true;
    run('respondGpTask',[S.auth.user,S.auth.pin,id,acc],function(d){ if(d && d.ok){ gptTake_(d); showMsg(acc ? t('Added to your list') : t('Declined')); } else showMsg(t('Could not save')); render(); });
  }; });
  /* drag: a task up or down its list, or onto another list's tab; a tab along the row */
  var openBox=document.querySelector('[data-gptorder]');
  if(openBox) gptDrag_([].slice.call(document.querySelectorAll('[data-gptgrip]')), { itemSel:'.gtItem', idAttr:'data-gptitem', axis:'y', hold:0,
    dropSel:'.gtTab[data-gptlist]', dropAttr:'data-gptlist', self:S.gptList,
    onEnd:function(ids, target){
      var dragged=document.querySelector('.gtItem.gtDragging, .gtItem') && null;
      if(target){   // dropped on a tab: into that list — or, for a task given to you, filed under one of yours
        var id=S.gtDragId; S.gtDragId=null; if(!id) return;
        var to=gptListById_(target), x=(S.gpt.tasks||[]).filter(function(y){ return y.id===id; })[0]; if(!x || !to) return;
        if(x.listId!==S.gptList){   // shown here because it was given to you: file it, it stays in its own list
          if(!(to.scope==='personal' && to.ownerId===S.me.id)){ showMsg(t('Only into one of your own lists')); render(); return; }
          x.filed=x.filed||{}; x.filed[S.me.id]={ list:to.id, order:1e8 }; render();
          run('fileGpTask',[S.auth.user,S.auth.pin,id,to.id],function(d){ if(d && d.ok){ gptTake_(d); showMsg(gpT('Filed under {list}',{list:gptChipName_(to)})); } else showMsg(t('Could not save')); render(); });
          return;
        }
        if(!to.canEdit){ showMsg(t('You can’t add to that list')); render(); return; }
        x.listId=target; render();
        gptSaveTask_({ id:id, listId:target }, gpT('Moved to {list}',{list:gptChipName_(to)}));
        return;
      }
      /* dropped under another day's divider: it takes that day (under "No date" it loses its date) */
      var mid=S.gtDragId, mel=mid && document.querySelector('.gtItem[data-gptitem="'+mid+'"]'), mx=mid && (S.gpt.tasks||[]).filter(function(y){ return y.id===mid; })[0], dayTo=null;
      if(mel && mx && mx.listId===S.gptList && mx.status!=='request'){ var pv=mel.previousElementSibling; while(pv && !pv.hasAttribute('data-gptday')) pv=pv.previousElementSibling; if(pv) dayTo=pv.getAttribute('data-gptday'); }
      var newDay = dayTo!=null && dayTo!=='req' && dayTo!=='late' && dayTo!==gptDayKey_(mx);
      if(newDay){ mx.due=dayTo; if(!dayTo) mx.time=''; }
      ids.forEach(function(id, i){ var x=(S.gpt.tasks||[]).filter(function(y){ return y.id===id; })[0]; if(!x) return; if(x.listId===S.gptList) x.order=i; else { x.filed=x.filed||{}; x.filed[S.me.id]={ list:S.gptList, order:i }; } }); render();
      run('orderGpTasks',[S.auth.user,S.auth.pin,S.gptList,ids],function(d){ if(d && d.ok) gptTake_(d);   // the order first, then the day — one after the other, so neither save loses the other
        if(newDay) gptSaveTask_({ id:mx.id, due:mx.due, time:mx.time||'' }, dayTo ? gpT('Now due {day}',{day:gptDayLabel_(dayTo)}) : t('Date cleared')); else render(); });
    } });
  document.querySelectorAll('[data-gptgrip]').forEach(function(g){ g.addEventListener('mousedown', function(){ S.gtDragId=g.getAttribute('data-gptgrip'); }); g.addEventListener('touchstart', function(){ S.gtDragId=g.getAttribute('data-gptgrip'); }, { passive:true }); });
  if(!scope) gptDrag_([].slice.call(document.querySelectorAll('.gtTab[data-gptlist]')), { itemSel:'.gtTab[data-gptlist]', idAttr:'data-gptlist', axis:'x', hold:350,
    onEnd:function(ids){ S.gpt.listOrder=ids; render(); run('saveGpListOrder',[S.auth.user,S.auth.pin,ids],function(d){ if(d && d.ok) gptTake_(d); }); } });
  /* New task: the round ＋, into the open list */
  on('gtAdd', function(){
    gpTap();
    var px=!scope && typeof pjWk_==='function' ? pjWk_() : null;   // a project's tab: the task is part of it, in its own team's list
    S.gtNew={ listId:px ? '' : S.gptList, part:px ? { k:px.k, id:px.id } : null, title:'', notes:'', due:'', time:'', whos:[], showNotes:false, showWhen:false, showWho:false }; render();
    var el=document.getElementById('gptAddInput'); if(el) el.focus();
  });
  var N=S.gtNew;
  if(N){
    var ni=document.getElementById('gptAddInput'); if(ni){ ni.oninput=function(){ N.title=ni.value; }; ni.onkeydown=function(e){ if(e.key==='Enter'){ e.preventDefault(); gtSaveNew_(); } }; }
    var nn=document.getElementById('gtNewNotes'); if(nn) nn.oninput=function(){ N.notes=nn.value; };
    var nd=document.getElementById('gptAddDue'); if(nd) nd.onchange=nd.oninput=function(){ N.due=nd.value; if(!nd.value) N.time=''; };
    var nm=document.getElementById('gptAddTime'); if(nm) nm.onchange=nm.oninput=function(){ N.time=nm.value; };
    on('gtNewWhoBtn', function(){ N.showWho=!N.showWho; render(); var x=document.querySelector('[data-ppickq="new"]'); if(x) x.focus(); });
    on('gtNewNotesBtn', function(){ N.showNotes=!N.showNotes; render(); var x=document.getElementById(N.showNotes ? 'gtNewNotes' : 'gptAddInput'); if(x) x.focus(); });
    on('gtNewWhenBtn', function(){ N.showWhen=!N.showWhen; render(); });
    on('gptAddBtn', gtSaveNew_);
    on('gtNewScrim', function(){ S.gtNew=null; render(); });
  }
  /* an open task */
  document.querySelectorAll('[data-gptopen]').forEach(function(b){ b.onclick=function(){ gpTap(); S.gptOpen=b.getAttribute('data-gptopen'); S.gptDraft=null; render(); }; });
  var D=S.gptDraft;
  if(D && S.gptOpen){
    document.querySelectorAll('[data-gptd]').forEach(function(inp){ var k=inp.getAttribute('data-gptd'); inp.oninput=inp.onchange=function(){ D[k]=inp.value; if(k==='due'){ if(!inp.value) D.time=''; render(); } }; });
    /* subtasks in the sheet: tick, reword, remove, add (Enter adds and keeps typing) */
    document.querySelectorAll('[data-gptdsub]').forEach(function(b){ b.onclick=function(){ var i=+b.getAttribute('data-gptdsub'); if(D.subs[i]) D.subs[i].done=!D.subs[i].done; render(); }; });
    document.querySelectorAll('[data-gptdsubtext]').forEach(function(inp){ inp.oninput=function(){ var i=+inp.getAttribute('data-gptdsubtext'); if(D.subs[i]) D.subs[i].text=inp.value; }; });
    document.querySelectorAll('[data-gptdsubdel]').forEach(function(b){ b.onclick=function(){ var i=+b.getAttribute('data-gptdsubdel'); D.subs.splice(i,1); render(); }; });
    var sn=document.getElementById('gptSubNew'); if(sn){ sn.oninput=function(){ D.subNew=sn.value; };
      sn.onkeydown=function(e){ if(e.key==='Enter'){ e.preventDefault(); var v=(D.subNew||'').trim(); if(!v) return; D.subs.push({ id:'', text:v, done:false }); D.subNew=''; render(); var x=document.getElementById('gptSubNew'); if(x) x.focus(); } }; }
    var x0=(S.gpt.tasks||[]).filter(function(y){ return y.id===D.id; })[0];
    var subsOf=function(list){ return JSON.stringify((list||[]).map(function(s){ return [s.text, !!s.done]; })); };
    var pendingSub=function(){ var v=(D.subNew||'').trim(); if(v){ D.subs.push({ id:'', text:v, done:false }); D.subNew=''; } };
    var changed=function(){ return x0 && (D.title!==x0.title || (D.notes||'')!==(x0.notes||'') || (D.due||'')!==(x0.due||'') || (D.time||'')!==(x0.time||'') || D.assignees.join()!==x0.assignees.join() || subsOf(D.subs)!==subsOf(x0.subs) || (D.rockId||'')!==(x0.rockId||'') || (D.projId||'')!==(x0.projId||'')); };
    var saveOpen=function(close){ pendingSub(); if(!changed()){ if(close){ S.gptOpen=null; S.gptDraft=null; render(); } return; }
      var sx={ id:D.id, title:D.title, notes:D.notes, due:D.due||'', time:D.due ? (D.time||'') : '', assignees:D.assignees, subs:D.subs };
      if(typeof pjOn_==='function' && pjOn_()){ if((D.projId||'')!==(x0.projId||'') || (D.rockId||'')!==(x0.rockId||'')){ if(D.projId) sx.projId=D.projId; else if(D.rockId) sx.rockId=D.rockId; else { sx.projId=''; sx.rockId=''; } } }
      else if(typeof rtOn_==='function' && rtOn_() && (D.rockId||'')!==(x0.rockId||'')) sx.rockId=D.rockId||'';
      gptSaveTask_(sx, t('Saved'), function(){ if(close){ S.gptOpen=null; S.gptDraft=null; } }); };
    on('gptSave', function(){ saveOpen(true); });
    on('gptClose', function(){ saveOpen(true); });   // ← keeps what you changed, like Google Tasks
    on('gtDetScrim', function(){ saveOpen(true); });
    /* No "are you sure?" (Nov 2026): the task goes at once, with a few seconds to put it back (gpUndo_). */
    on('gptDelete', function(){
      var G=S.gpt, id=D.id, at=G ? G.tasks.findIndex(function(x){ return x.id===id; }) : -1, was=at>-1 ? G.tasks[at] : null;
      if(was){ G.tasks.splice(at, 1); }
      S.gptOpen=null; S.gptDraft=null; render();
      gpUndo_(t('Task deleted'), function(){
        run('deleteGpTask',[S.auth.user,S.auth.pin,id],function(d){ if(d && d.ok){ gptTake_(d); showMsg(t('Deleted')); } else showMsg(t('Could not save')); render(); });
      }, function(){ if(was && S.gpt===G){ G.tasks.splice(Math.min(at, G.tasks.length), 0, was); } else { S.gpt=null; } render(); });
    });
  }
}
function gtSaveNew_(){
  var N=S.gtNew; if(!N) return;
  var v=(N.title||'').trim(); if(!v){ showMsg(t('Give it a title first')); return; }
  var L=gptListById_(N.listId), P=N.part; if(!L && !P){ showMsg(t('Make a list first')); return; }
  var asks=!P && !L.canEdit;
  if(P && !(N.whos||[]).length && typeof olForMe_==='function' && olForMe_()) N.whos=[S.me.id];
  var whos=N.whos||[], at=P ? {} : { listId:L.id }; if(P) at[P.k==='rock' ? 'rockId' : 'projId']=P.id;
  else if(N.link && typeof g4Open4_==='function' && g4Open4_()){ at[N.link.k==='rock' ? 'rockId' : 'projId']=N.link.id; }   // Part of (90-gptabs.js)
  if(!P && typeof g4PartRemember_==='function' && g4Open4_()) g4PartRemember_(N);
  gptSaveTask_(Object.assign(at, { title:v, notes:N.notes||'', due:N.due||'', time:N.due ? (N.time||'') : '' }, whos.length || !P ? { assignees:whos } : {}),
    asks ? gpT('Asked — {name} will see it in their list',{name:t(L.ministry||L.dept)}) : (whos.length && !(whos.length===1 && whos[0]===S.me.id) ? gpT('Added — {name} will be told',{name:whos.map(function(id){ return firstName_(gptPerson_(id).name); }).join(', ')}) : t('Added')),
    function(){ S.gtNew=null; if(typeof pjT_==='function') pjT_().tab=''; }, N);
}
/* My Ministry: one row under the department and ministry, Ministry Tasks (n) ›, that opens the
   ministry's own GP Tasks page — the same page as your own, with just that ministry's list (Uriah,
   Oct 2026: "like the personal GP Tasks, just showing the tasks for that ministry — for all of the
   ministries"). */
function gptGoList_(id, slide){ var pjl=!S.gptScope && gptPjRow_() && (S.view==='tasks' || S.view==='projects') ? pjLook_() : ''; S.wk=''; if(pjl) pjPlace_(pjl); if(S.pj) S.pj.tab=''; S.gptList=id; S.gtSlide=slide||''; S.gptOpen=null; S.gptDraft=null; S.gtMenu=false; S.gptDoneOpen=false; render(); }
function gptOpenMinistry_(dept, min){ S.gptPageScope={ dept:dept, min:min||'' }; S.gptFrom='ministry'; S.view='tasks'; S.gptList=null; S.gptOpen=null; S.gptDraft=null; render(); window.scrollTo(0,0); }
/* My Home: the line on the card, and the small button by Weekly Goals */
function gptOpenPage_(from){ if(S.ol) S.ol.list=false; S.gptHw=false; S.gptFrom=from||'week'; S.gptPageScope=null; S.view='tasks'; S.wk=''; S.gpt=null; S.gptOpen=null; S.gptDraft=null; render(); window.scrollTo(0,0); }
/* the bell: given a task, asked for help, a request turned down */
/* asked into someone's list, project or rock (30 Dec 2026, Andrew): Accept or Decline, at the top of the Inbox here and in the GP Tasks app */
var GPT_INV_TX={ asks:{en:'{name} asks you to join',km:'{name} សុំឱ្យអ្នកចូលរួម'}, list:{en:'List',km:'បញ្ជី'}, project:{en:'Project',km:'គម្រោង'}, rock:{en:'Rock',km:'ថ្មធំ'}, n:{en:'Open tasks: {n}',km:'កិច្ចការមិនទាន់រួច៖ {n}'}, yes:{en:'Accept',km:'ទទួលយក'}, no:{en:'Decline',km:'បដិសេធ'},
  inn:{en:'You are in “{t}”.',km:'អ្នកនៅក្នុង “{t}” ហើយ។'}, out:{en:'Declined.',km:'បានបដិសេធ។'}, left:{en:'You left “{t}”.',km:'អ្នកបានចាកចេញពី “{t}”។'}, leave:{en:'Leave',km:'ចាកចេញ'}, leaveQ:{en:'Leave “{t}”? You won’t see it any more, and its open tasks are no longer yours.',km:'ចាកចេញពី “{t}” មែនទេ? អ្នកនឹងមិនឃើញវាទៀតទេ ហើយកិច្ចការដែលមិនទាន់រួចរបស់វា មិនមែនជារបស់អ្នកទៀតទេ។'}, wait:{en:'waiting',km:'រង់ចាំ'}, gone:{en:'That isn’t open any more.',km:'វាមិនបើកទៀតទេ។'} };
function gptIv_(k, p){ var x=GPT_INV_TX[k], s=LANG==='km' ? x.km : x.en; Object.keys(p||{}).forEach(function(a){ s=s.split('{'+a+'}').join(p[a]); }); return s; }
function gptInvites_(){ return (S.gpt && S.gpt.invites) || (S.gpTaskInfo && S.gpTaskInfo.invites) || []; }
function gptInvitesHtml_(){ return gptInvites_().map(function(i){ return '<div class="gtInv" data-gtinv="'+esc(i.k+'|'+i.id)+'">'+avatarHtml(gptPerson_(i.by), 'gdFace')+'<div class="b"><small>'+esc(gptIv_('asks',{ name:firstName_(gptPerson_(i.by).name) }))+'</small><b>'+esc(i.title)+'</b><small>'+esc(gptIv_(i.k)+(i.n ? ' · '+gptIv_('n',{ n:i.n }) : ''))+'</small></div>'+
  '<div class="a"><button class="btn small" data-gtans="accept|'+esc(i.k+'|'+i.id)+'">'+esc(gptIv_('yes'))+'</button><button class="btn small ghost" data-gtans="decline|'+esc(i.k+'|'+i.id)+'">'+esc(gptIv_('no'))+'</button></div></div>'; }).join(''); }
var _gtAns=false;
function gptAnswer_(ans, k, id, title){
  if(_gtAns) return; if(ans==='leave' && !gpAsk_(gptIv_('leaveQ',{ t:title }))) return; _gtAns=true;
  run('shareAnswer', [S.auth.user, S.auth.pin, k, id, ans], function(d){ _gtAns=false; if(!d || !d.ok){ showMsg(d && d.err==='gone' ? gptIv_('gone') : t('Could not save')); return; }
    if(S.gpTaskInfo) S.gpTaskInfo.invites=d.invites||[]; if(S.gptList===id && ans!=='accept') S.gptList=null; if(S.gd && S.gd.at===k+'|'+id && ans!=='accept'){ S.gd.at=''; S.gd.sheet=null; } gptTake_(d);
    showMsg(ans==='accept' ? gptIv_('inn',{ t:title }) : ans==='leave' ? gptIv_('left',{ t:title }) : gptIv_('out')); render(); }, function(){ _gtAns=false; showMsg(t('No connection — try again when you are online.')); });
}
document.addEventListener('click', function(e){ var b=e.target.closest && e.target.closest('[data-gtans]'); if(!b) return; e.preventDefault(); e.stopPropagation(); gpTap(); var v=b.getAttribute('data-gtans').split('|'), i=gptInvites_().filter(function(x){ return x.k===v[1] && x.id===v[2]; })[0]; gptAnswer_(v[0], v[1], v[2], i ? i.title : (b.getAttribute('data-gttitle')||'')); }, true);
function gptNotifItems_(){
  var I=S.gpTaskInfo, out=[]; if(!I) return out;
  gptInvites_().forEach(function(i){ out.push({ when:todayStr(), text:gptIv_('asks',{ name:firstName_(gptPerson_(i.by).name) })+': '+i.title, key:'inv:'+i.k+'|'+i.id, actions:'<button class="linkbtn" style="width:auto;margin:0;padding:6px 10px" data-gogptasks="1">'+esc(t('Open'))+'</button>' }); });
  (I.notices||[]).forEach(function(n){
    var who=firstName_(gptPerson_(n.by).name);
    var text = n.kind==='assigned' ? (n.from ? gpT('{from} gave you a task: {title}',{from:t(n.from), title:n.title}) : gpT('{name} gave you a task: {title}',{name:who, title:n.title}))
      : n.kind==='remind' ? gpT('{name} is reminding you: {title}',{name:who, title:n.title})
      : n.kind==='top3' ? gpT('{name} asks you to put this in your top 3: {title}',{name:who, title:n.title})
      : n.kind==='request' ? gpT('{from} is asking {list} for help: {title}',{from:t(n.from||who), list:n.list, title:n.title})
      : gpT('{name} can’t take on: {title}',{name:who, title:n.title});
    out.push({ when:n.at, text:text, actions:'<button class="linkbtn" style="width:auto;margin:0;padding:6px 10px" data-gogptasks="1">'+esc(t('Open'))+'</button>' });
  });
  return out;
}

/* ==================== a people picker with a search box (Oct 2026, Uriah: "a search bar — type a name and
   add them — for everything in the app that picks staff") ====================
   ppickHtml_({ key, people:[{id,name,sub,first,group}], chosen:[ids], multi, open, placeholder, onPick(id),
   onRemove(id) }): the chosen as chips (× when onRemove), a search box, and the matches under it — until
   you type, only the `first` people (the ministry's own), or the first few. The callbacks are kept per
   key for the next render (PPICK); bindPeoplePick_() wires every picker on the page. */
S.ppick={};
var PPICK={};
/* Like a drop-down (Dec 2026, Andrew: "when you assign people a task, it's a bit messy because it just opens and shows. Just
   have a drop down and then click on the person"): a field showing who is chosen (or "Choose someone"), with ▾. A tap opens a
   short list under it — type to narrow it — and a tap on a name picks them and closes it. The list opens and closes without a
   redraw. o.inline keeps the list always open, for the places that are themselves a "find someone" box (adding people). */
var PPICK_KEEP={ 'new':1, share:1, sb:1, sbalso:1, pip:1 };
function ppickHtml_(o){
  PPICK[o.key]=o; var st=S.ppick[o.key]||(S.ppick[o.key]={ q:'' }), chosen=o.chosen||[];
  var inline=!o.drop && (o.inline || PPICK_KEEP[o.key] || String(o.key).indexOf('ml')===0 || String(o.key).indexOf('ws.')===0);   // drop: a drop-down even for a key that is usually open (the beta's add-a-task)
  if(inline){
    var chips=chosen.map(function(id){ var p=gptPerson_(id); var wt=(o.waiting||[]).indexOf(id)>-1; return '<span class="gtChip who'+(wt ? ' wait' : '')+'">'+GPT_SVG.person+esc(p.name)+(wt ? ' · '+esc(gptIv_('wait')) : '')+(o.onRemove ? ' <button class="gptX" data-ppickrm="'+esc(o.key)+'|'+esc(id)+'" aria-label="'+esc(t('Remove'))+'">×</button>' : '')+'</span>'; }).join('');
    var searching = o.multi || !chosen.length;
    return '<div class="ppick" data-ppickbox="'+esc(o.key)+'">'+(chips ? '<div class="gtPeople">'+chips+'</div>' : '')+
      (searching ? '<label class="gtFind">'+gptIc_('search')+'<input type="search" data-ppickq="'+esc(o.key)+'" value="'+esc(st.q)+'" placeholder="'+esc(o.placeholder||t('Type a name…'))+'" autocomplete="off"></label>'+ppickListHtml_(o, st.q) : '')+'</div>';
  }
  var multi=!!o.multi, one=!multi && chosen.length ? gptPerson_(chosen[0]) : null;
  var chips2=multi ? chosen.map(function(id){ var p=gptPerson_(id); return '<span class="gtChip who'+((o.waiting||[]).indexOf(id)>-1 ? ' wait' : '')+'">'+GPT_SVG.person+esc(p.name)+((o.waiting||[]).indexOf(id)>-1 ? ' · '+esc(gptIv_('wait')) : '')+(o.onRemove ? ' <button class="gptX" data-ppickrm="'+esc(o.key)+'|'+esc(id)+'" aria-label="'+esc(t('Remove'))+'">×</button>' : '')+'</span>'; }).join('') : '';
  var face = one ? one.name : multi && chosen.length ? t('Add someone…') : t('Choose someone');
  return '<div class="ppick ppickDrop'+(st.open?' open':'')+(one?' has':'')+'" data-ppickbox="'+esc(o.key)+'">'+(chips2 ? '<div class="gtPeople">'+chips2+'</div>' : '')+
    '<div class="ppickField">'+GPT_SVG.person+'<input type="search" class="ppickFace" data-ppickq="'+esc(o.key)+'" value="'+esc(st.q)+'" placeholder="'+esc(face)+'" autocomplete="off" role="combobox" aria-expanded="'+(st.open?'true':'false')+'" aria-label="'+esc(o.placeholder||t('Choose someone'))+'">'+
      (one && o.onRemove ? '<button class="gptX ppickClear" data-ppickrm="'+esc(o.key)+'|'+esc(one.id)+'" aria-label="'+esc(t('Remove'))+'">×</button>' : '')+
      '<span class="ppickCaret" aria-hidden="true">▾</span></div>'+ppickListHtml_(o, st.q)+'</div>';
}
/* open / close a drop-down picker in place: no redraw, so nothing around it moves */
function ppickOpen_(key, on){
  var box=document.querySelector('[data-ppickbox="'+key+'"].ppickDrop'); if(!box) return;
  var st=S.ppick[key]||(S.ppick[key]={ q:'' }); st.open=!!on; box.classList.toggle('open', !!on);
  var inp=box.querySelector('[data-ppickq]'); if(inp) inp.setAttribute('aria-expanded', on ? 'true' : 'false');
  if(on){ var l=box.querySelector('.ppickList'); if(l){ var r=l.getBoundingClientRect(), vh=window.innerHeight||0; if(r.bottom>vh-8 && l.scrollIntoView) try { l.scrollIntoView({ block:'nearest' }); } catch(e){} } }
  else if(inp && !st.q) inp.value='';
}
function ppickListHtml_(o, q){
  q=String(q||'').trim().toLowerCase(); var chosen=o.chosen||[];
  var list=(o.people||[]).filter(function(p){ return chosen.indexOf(p.id)===-1 && (!q || (p.name+' '+(p.sub||'')).toLowerCase().indexOf(q)>-1); });
  if(!q && !o.open){ var firsts=list.filter(function(p){ return p.first; }); list=firsts.length ? firsts : list.slice(0, 8); }
  var groups=[]; list.forEach(function(p){ var g=p.group||''; if(groups.indexOf(g)===-1) groups.push(g); });
  var h='<div class="gtPick ppickList" data-ppicklist="'+esc(o.key)+'">';
  groups.forEach(function(g){ if(g) h+='<div class="gtPickDept">'+esc(g)+'</div>';
    h+=list.filter(function(p){ return (p.group||'')===g; }).slice(0, 40).map(function(p){ return '<button class="gtPickIt" data-ppickit="'+esc(o.key)+'|'+esc(p.id)+'">'+esc(p.name)+(p.sub ? ' <span class="hint">· '+esc(p.sub)+'</span>' : '')+'</button>'; }).join(''); });
  if(!list.length) h+='<p class="sub" style="margin:6px 0">'+esc(o.empty||t('Nobody by that name.'))+'</p>';
  return h+'</div>';
}
/* the campus's people for a list: its own people first (a ministry's, or a shared list's), then everyone else */
function ppickPeopleFor_(L, everyone, extra){   // extra: people of the other campus who are in it; sharing (everyone) and Campus Collab offer both campuses
  var both=everyone || (L && L.campus===GP_ROCK.campus), home=S.me.campus, ex=extra||[]; if(L && L.scope==='personal') ex=ex.concat(L.members||[]);
  if(both) return (S.roster||[]).filter(function(p){ return CAMPUSES.some(function(c){ return c.id===p.campus; }) && (!everyone || p.id!==S.me.id); })
    .sort(function(a,b){ return (ex.indexOf(b.id)>-1)-(ex.indexOf(a.id)>-1) || (b.campus===home)-(a.campus===home) || String(a.name).localeCompare(String(b.name)); })
    .map(function(p){ var f=ex.indexOf(p.id)>-1; return { id:p.id, name:p.name, sub:t(p.ministry||p.dept||''), first:f, group:f ? clb_('inIt') : clbCampus_(p.campus) }; });
  var inList=function(p){ if(!L) return false; if(L.scope==='personal') return (L.members||[]).indexOf(p.id)>-1 || L.ownerId===p.id; return gptInList_(L, p); };
  var gname = !L ? '' : L.scope==='personal' ? t('In this list') : (L.scope==='dept' ? t(L.dept) : t(L.ministry));
  return (S.roster||[]).filter(function(p){ return p.campus===((L&&L.campus)||S.me.campus) || ex.indexOf(p.id)>-1; })
    .sort(function(a,b){ return String(a.name).localeCompare(String(b.name)); })
    .map(function(p){ var f=inList(p) || ex.indexOf(p.id)>-1; return { id:p.id, name:p.name, sub:t(p.ministry||p.dept||''), first:f, group: (f ? (gname || clb_('inIt')) : t('Everyone else')) }; });
}
function ppickSplit_(v){ var i=v.indexOf('|'); return [v.slice(0,i), v.slice(i+1)]; }
function bindPeoplePick_(){
  document.querySelectorAll('.ppickDrop [data-ppickq]').forEach(function(inp){
    var k=inp.getAttribute('data-ppickq');
    inp.onfocus=function(){ ppickOpen_(k, true); };
    inp.onclick=function(){ ppickOpen_(k, true); };
    inp.onkeydown=function(e){ if(e.key==='Escape'){ ppickOpen_(k, false); inp.blur(); }
      else if(e.key==='Enter'){ var first=document.querySelector('[data-ppicklist="'+k+'"] [data-ppickit]'); if(first){ e.preventDefault(); first.click(); } } };
    inp.onblur=function(){ setTimeout(function(){ var b=document.querySelector('[data-ppickbox="'+k+'"].ppickDrop'); if(b && !b.contains(document.activeElement)){ if(S.ppick[k]) S.ppick[k].q=''; ppickOpen_(k, false); } }, 180); };
    var box=inp.closest('.ppickDrop'), list=box && box.querySelector('.ppickList');
    if(list) list.onmousedown=function(e){ e.preventDefault(); };   // a tap on a name doesn't take the focus away first
    var caret=box && box.querySelector('.ppickCaret'); if(caret) caret.onclick=function(){ var open=!(S.ppick[k] && S.ppick[k].open); ppickOpen_(k, open); if(open) inp.focus(); };
  });
  document.querySelectorAll('[data-ppickq]').forEach(function(inp){ inp.oninput=function(){
    var k=inp.getAttribute('data-ppickq'), o=PPICK[k]; if(!o) return; (S.ppick[k]||(S.ppick[k]={})).q=inp.value;
    var box=document.querySelector('[data-ppicklist="'+k+'"]'); if(box){ var tmp=document.createElement('div'); tmp.innerHTML=ppickListHtml_(o, inp.value); box.innerHTML=tmp.firstChild.innerHTML; bindPpickItems_(); }
    if(inp.classList.contains('ppickFace')) ppickOpen_(k, true);
  }; });
  bindPpickItems_();
  document.querySelectorAll('[data-ppickrm]').forEach(function(b){ b.onclick=function(){ var p=ppickSplit_(b.getAttribute('data-ppickrm')), o=PPICK[p[0]]; if(o && o.onRemove){ gpTap(); o.onRemove(p[1]); } }; });
}
function bindPpickItems_(){ document.querySelectorAll('[data-ppickit]').forEach(function(b){ b.onclick=function(){ var p=ppickSplit_(b.getAttribute('data-ppickit')), o=PPICK[p[0]]; if(!o) return; gpTap();
  if(S.ppick[p[0]]){ S.ppick[p[0]].q=''; S.ppick[p[0]].open=false; } var f=document.activeElement; if(f && f.getAttribute && f.getAttribute('data-ppickq')===p[0]) f.blur(); o.onPick(p[1]); }; }); }

/* ---- GP Tasks on the Home Screen, as an app of its own (tasks.html, Nov 2026, Andrew) ----
   In the tasks app opened in a browser, a card at the top says how to put it on the Home Screen (the
   browser's own install prompt where there is one — Android, a computer — else Safari's Share → Add to
   Home Screen); "Not now" hides it on this phone. In the main app, a quiet line under the list opens a
   sheet with the link and the steps. Same account, same tasks: nothing to set up but the icon. */
var _gpTaPrompt=null;
window.addEventListener('beforeinstallprompt', function(e){ if(!gpTasksApp_()) return; e.preventDefault(); _gpTaPrompt=e; if(S.me && S.view==='tasks') render(); });
/* gpStandalone_ is in 08-team-profile.js */
function gpIos_(){ var u=navigator.userAgent||''; return /iPhone|iPad|iPod/.test(u) || (/Macintosh/.test(u) && navigator.maxTouchPoints>1); }
function gtAppUrl_(){ try { return location.origin+location.pathname.replace(/[^\/]*$/, '')+'tasks.html'; } catch(e){ return 'https://impact.gonpreah.org/tasks.html'; } }
function gpTaInstallHtml_(){
  if(!gpTasksApp_() || gpStandalone_() || lsGet('gp-ta-install-hide')) return '';
  return '<div class="card taInstall" id="taInstall"><div class="taInstallHead"><img src="tasks-180.png" alt="" class="taInstallIc"><div><b>'+esc(t('Put GP Tasks on your Home Screen'))+'</b>'+
      '<p class="hint" style="margin:2px 0 0">'+esc(t('It opens straight to your tasks and the calendar, like an app.'))+'</p></div></div>'+
    (_gpTaPrompt ? '<button class="btn" id="taInstallBtn">'+esc(t('Add to Home Screen'))+'</button>'
      : '<p class="hint" id="taInstallHow" style="margin:8px 0 0">'+esc(gpIos_() ? t('In Safari, tap the Share button, then “Add to Home Screen”.') : t('In your browser’s menu (⋮), tap “Install app” or “Add to Home screen”.'))+'</p>')+
    '<button class="linkbtn" id="taInstallHide">'+esc(t('Not now'))+'</button></div>';
}
function gtGetAppLinkHtml_(){
  if(gpTasksApp_() || S.gptScope || S.student) return '';
  return '<button class="linkbtn gtGetApp" id="gtGetApp">📲 '+esc(t('GP Tasks on your Home Screen, as an app of its own'))+'</button>';
}
function gtGetAppHtml_(){
  var url=gtAppUrl_(), ios=gpIos_();
  return '<div class="scrim" id="gtGetAppScrim"></div><div class="gtSheet" id="gtGetAppSheet" role="dialog"><div class="gtSheetHead"><b>📲 '+esc(t('GP Tasks, an app of its own'))+'</b></div>'+
    '<p class="hint" style="margin:0">'+esc(t('Your tasks and the calendar, one tap from your Home Screen. They are the same tasks as here: whatever you add or tick in one shows in the other.'))+'</p>'+
    '<ol class="gtGetSteps"><li>'+esc(ios ? t('Open this link in Safari:') : t('Open this link in Chrome:'))+'<div class="gtGetUrl" id="gtGetAppUrl">'+esc(url)+'</div></li>'+
      '<li>'+esc(ios ? t('Tap the Share button, then “Add to Home Screen”.') : t('In the menu (⋮), tap “Install app” or “Add to Home screen”.'))+'</li>'+
      '<li>'+esc(t('Open GP Tasks and sign in with Google, as you do here.'))+'</li></ol>'+
    '<div class="gtGetBtns"><button class="btn" id="gtGetAppCopy">'+esc(t('Copy the link'))+'</button><a class="btn ghost" id="gtGetAppOpen" href="'+esc(url)+'" target="_blank" rel="noopener">'+esc(t('Open GP Tasks'))+'</a></div></div>';
}

/* ---- The Portal, an app of its own (Nov 2026, Andrew: "just like the GP Tasks and calendar, the same for the GP portal,
   and the icon fits it"): portal.html already installs (portal-manifest.json) — now with its own icon, an open door on the
   portal's black (portal-180.png, portal-512.png, portal-maskable-512.png; scripts/portal-icon.py draws them). ☰ →
   Applications → "The Portal on your phone" opens this sheet: the link and the two steps. ---- */
function gpPortalUrl_(){ try { return location.origin+location.pathname.replace(/[^\/]*$/, '')+'portal.html'; } catch(e){ return 'https://impact.gonpreah.org/portal.html'; } }
function gpPortalAppOpen_(){
  var url=gpPortalUrl_(), ios=gpIos_();
  var root=document.getElementById('portalAppRoot'); if(!root){ root=document.createElement('div'); root.id='portalAppRoot'; document.body.appendChild(root); }
  root.innerHTML='<div class="scrim" id="portalAppScrim" style="z-index:74"></div><div class="gtSheet" id="portalAppSheet" role="dialog" style="z-index:75">'+
    '<div class="gtSheetHead"><img src="portal-180.png" alt="" class="portalAppIc"><b>'+esc(t('The Portal, an app of its own'))+'</b></div>'+
    '<p class="hint" style="margin:0">'+esc(t('The applications, one tap from your Home Screen, with their own icon. The same portal as here.'))+'</p>'+
    '<ol class="gtGetSteps"><li>'+esc(ios ? t('Open this link in Safari:') : t('Open this link in Chrome:'))+'<div class="gtGetUrl" id="portalAppUrl">'+esc(url)+'</div></li>'+
      '<li>'+esc(ios ? t('Tap the Share button, then “Add to Home Screen”.') : t('In the menu (⋮), tap “Install app” or “Add to Home screen”.'))+'</li>'+
      '<li>'+esc(t('Open the Portal and sign in with Google, as you do here.'))+'</li></ol>'+
    '<div class="gtGetBtns"><button class="btn" id="portalAppCopy">'+esc(t('Copy the link'))+'</button><a class="btn ghost" id="portalAppGo" href="'+esc(url)+'" target="_blank" rel="noopener">'+esc(t('Open the Portal'))+'</a></div></div>';
  var shut=function(){ root.innerHTML=''; };
  document.getElementById('portalAppScrim').onclick=shut;
  document.getElementById('portalAppGo').onclick=function(){ setTimeout(shut, 300); };
  document.getElementById('portalAppCopy').onclick=function(){ try { if(navigator.clipboard && navigator.clipboard.writeText){ navigator.clipboard.writeText(url).then(function(){ showMsg(t('Link copied — paste it into your browser')); }, function(){ prompt(t('Copy this link'), url); }); return; } } catch(e){} try { prompt(t('Copy this link'), url); } catch(e){} };
}
