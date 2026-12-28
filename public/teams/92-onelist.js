/* ==================== One list: every list is a project — beta part 'onelist' (Dec 2026, Uriah) ====================
   "I'm worried about people just worrying about tasks and not connecting the tasks to the projects … you had the inbox for whatever
   random tasks … and then you can make a new list, but every time you made a new list, that list would become a project" — and a list
   may be just for me ("a project for their personal life"): private, and in no team's numbers.
   It sits on top of GP Tasks' tabs (90-gptabs.js); rejecting it on the Beta page brings those back as they were. Nothing new is stored:
   a list is a project (`projects`), a starred one is a rock (`rocks`, so the leadership meeting reads it), a private one has dept '_me'.
     Tasks     one row of lists — the Inbox, ★ rocks, projects, the teams' own lists, ＋ New list — and the open one under it, plain
               ▦ Board, the last tab: every list's tasks as a Kanban, with what waits for the leadership meeting first
     Projects  one flat list, rocks first; List | Board | Timeline
     a list    ⭐ Rock this quarter (projConvert), its people and day, its tasks right under it */
var OL_TX={
  tasks:{en:'Tasks',km:'កិច្ចការ'}, projects:{en:'Projects',km:'គម្រោង'},
  mine:{en:'Mine',km:'របស់ខ្ញុំ'}, team:{en:'My team',km:'ក្រុមខ្ញុំ'}, week:{en:'This week',km:'សប្តាហ៍នេះ'},
  inbox:{en:'Inbox',km:'ប្រអប់ទទួល'}, inSub:{en:'Random tasks. Put the bigger ones in a project.',km:'កិច្ចការរាយៗ។ ដាក់កិច្ចការធំៗទៅក្នុងគម្រោង។'}, inNone:{en:'Nothing here. 🎉',km:'គ្មានអ្វីនៅទីនេះទេ។ 🎉'},
  rocksQ:{en:'Rocks this quarter',km:'ថ្មធំត្រីមាសនេះ'}, rocksN:{en:'Rocks next quarter',km:'ថ្មធំត្រីមាសក្រោយ'}, others:{en:'Other projects',km:'គម្រោងផ្សេងទៀត'},
  onTrack:{en:'{n} of {m} on track',km:'{n} ក្នុងចំណោម {m} ដើរល្អ'}, nOfT:{en:'{d} of {n} tasks',km:'{d} នៃ {n} កិច្ចការ'}, noT:{en:'No tasks yet',km:'មិនទាន់មានកិច្ចការ'},
  board:{en:'Board',km:'ក្តារ'}, bAll:{en:'Everything',km:'ទាំងអស់'}, agenda:{en:'Meeting agenda',km:'របៀបវារៈប្រជុំ'}, agNone:{en:'Nothing is waiting for the leadership meeting.',km:'គ្មានអ្វីរង់ចាំការប្រជុំថ្នាក់ដឹកនាំទេ។'}, agBy:{en:'pushed up',km:'បានលើកឡើង'}, stuck:{en:'Stuck',km:'ជាប់គាំង'}, bHint:{en:'Tap a card to open it. Hold and drag it to move it.',km:'ចុចលើកាតដើម្បីបើក។ សង្កត់ហើយអូសដើម្បីផ្លាស់ទី។'}, bSub:{en:'Every list on one board. The first column is what waits for the leadership meeting.',km:'បញ្ជីទាំងអស់លើក្តារតែមួយ។ ជួរទីមួយគឺអ្វីដែលរង់ចាំការប្រជុំថ្នាក់ដឹកនាំ។'},
  look:{en:'Compare',km:'ប្រៀបធៀប'}, lookA:{en:'Andrew’s version',km:'កំណែរបស់ Andrew'}, lookB:{en:'Merged version',km:'កំណែរួមបញ្ចូល'},
  details:{en:'Details',km:'ព័ត៌មាន'}, looseSub:{en:'Tasks in no project yet',km:'កិច្ចការដែលមិនទាន់នៅក្នុងគម្រោង'}, inL:{en:'In',km:'ក្នុង'},
  addHere:{en:'Add a task',km:'បន្ថែមកិច្ចការ'}, what:{en:'What needs doing?',km:'តើត្រូវធ្វើអ្វី?'}, add:{en:'Add',km:'បន្ថែម'},
  
  newList:{en:'New list',km:'បញ្ជីថ្មី'}, newSub:{en:'Every list is a project. Star it later if it is one of this quarter’s rocks.',km:'បញ្ជីនីមួយៗគឺជាគម្រោង។ ដាក់ផ្កាយពេលក្រោយ បើវាជាថ្មធំនៃត្រីមាសនេះ។'},
  name:{en:'Name it',km:'ដាក់ឈ្មោះ'}, whose:{en:'Whose is it?',km:'វាជារបស់អ្នកណា?'}, meOnly:{en:'Just me',km:'តែខ្ញុំ'}, other:{en:'Another team…',km:'ក្រុមផ្សេង…'},
  prv:{en:'Private: only you see it, and it isn’t counted in any team’s numbers.',km:'ឯកជន៖ មានតែអ្នកទេដែលឃើញ ហើយវាមិនរាប់ក្នុងលេខរបស់ក្រុមណាទេ។'}, tm:{en:'{team} sees it and can add tasks.',km:'{team} ឃើញវា ហើយអាចបន្ថែមកិច្ចការ។'},
  make:{en:'Make the list',km:'បង្កើតបញ្ជី'}, needName:{en:'Give it a name first',km:'ដាក់ឈ្មោះជាមុនសិន'}, needWho:{en:'Choose whose it is',km:'ជ្រើសថាវាជារបស់អ្នកណា'}, made:{en:'List made — add its first task',km:'បានបង្កើតបញ្ជី — បន្ថែមកិច្ចការដំបូង'},
  forWhat:{en:'What is it for?',km:'វាសម្រាប់អ្វី?'}, toInbox:{en:'Just a random task (Inbox)',km:'គ្រាន់តែជាកិច្ចការរាយ (ប្រអប់ទទួល)'}, putIn:{en:'Put it in a project',km:'ដាក់ក្នុងគម្រោង'}, moved:{en:'Moved to {name}',km:'បានផ្លាស់ទៅ {name}'}, cancel:{en:'Cancel',km:'បោះបង់'},
  
  noneYet:{en:'No projects here yet. Make a list to start one.',km:'មិនទាន់មានគម្រោងនៅទីនេះទេ។ បង្កើតបញ្ជីដើម្បីចាប់ផ្តើម។'},
  on:{en:'On track',km:'ដើរល្អ'}, off:{en:'Off track',km:'យឺតយ៉ាវ'}, done:{en:'Done',km:'រួចរាល់'}, due:{en:'due {d}',km:'ផុតកំណត់ {d}'}, helps:{en:'Helps with ★ {name}',km:'ជួយដល់ ★ {name}'}, helpers:{en:'Projects that help this rock',km:'គម្រោងដែលជួយថ្មធំនេះ'},
  starT:{en:'Rock this quarter',km:'ថ្មធំត្រីមាសនេះ'}, starN:{en:'Rock next quarter',km:'ថ្មធំត្រីមាសក្រោយ'}, starS:{en:'A top priority. The leaders see it with the team’s rocks.',km:'អាទិភាពកំពូល។ អ្នកដឹកនាំឃើញវាជាមួយថ្មធំរបស់ក្រុម។'}, starL:{en:'A top priority. It shows in the leadership meeting.',km:'អាទិភាពកំពូល។ វាបង្ហាញក្នុងកិច្ចប្រជុំដឹកនាំ។'}, starM:{en:'A top priority of your own. Still only you see it.',km:'អាទិភាពកំពូលរបស់អ្នកផ្ទាល់។ នៅតែមានអ្នកទេដែលឃើញ។'},
  isRock:{en:'★ Now a rock this quarter',km:'★ ឥឡូវជាថ្មធំត្រីមាសនេះ'}, isProj:{en:'No longer a rock. It is still a project, with its tasks.',km:'លែងជាថ្មធំហើយ។ វានៅតែជាគម្រោង ជាមួយកិច្ចការរបស់វា។'},
  change:{en:'Change',km:'កែ'}, save:{en:'Save',km:'រក្សាទុក'}, dueL:{en:'Due day',km:'ថ្ងៃផុតកំណត់'}, owner:{en:'Who leads it',km:'អ្នកដឹកនាំ'}, del:{en:'Delete it',km:'លុបវា'}, delQ:{en:'Delete “{name}”? Its tasks stay.',km:'លុប “{name}”? កិច្ចការរបស់វានៅដដែល។'},
  finish:{en:'✓ Mark the project done',km:'✓ សម្គាល់គម្រោងថារួច'}, again:{en:'↺ Open it again',km:'↺ បើកវាឡើងវិញ'}, doneN:{en:'Done ({n})',km:'រួចរាល់ ({n})'}, nobody:{en:'nobody yet',km:'មិនទាន់មាន'},
  ask:{en:'Ask another ministry for help',km:'សុំជំនួយពីការបម្រើផ្សេង'}, lists:{en:'Which teams’ lists to show',km:'បង្ហាញបញ្ជីក្រុមណាខ្លះ'}, loading:{en:'Loading…',km:'កំពុងផ្ទុក…'}
};
function ol_(k, p){ var x=OL_TX[k], s=x ? (LANG==='km' ? x.km : x.en) : k; if(p) Object.keys(p).forEach(function(a){ s=s.split('{'+a+'}').join(p[a]); }); return s; }
/* Two looks to compare (Dec 2026, Uriah: "a secondary beta … we can click it on or off, to see the two alternate versions"): while this part is
   in beta, a switch under GP Tasks' tabs turns it off on this phone (`gp-ol-look` = 'a') — Andrew's tabs as they are — and on again. */
function olAvail_(){ return typeof g4On_==='function' && g4On_() && featureOn_('onelist'); }
function olOn_(){ return olAvail_() && lsGet('gp-ol-look')!=='a'; }
function olLookHtml_(){ if(!olAvail_()) return ''; var b=olOn_();
  return '<div class="olLook" id="olLook" role="group" aria-label="'+esc(ol_('look'))+'"><span>🧪 '+esc(ol_('look'))+'</span><button class="'+(b?'':'on')+'" data-ollook="a" aria-pressed="'+!b+'">'+esc(ol_('lookA'))+'</button><button class="'+(b?'on':'')+'" data-ollook="b" aria-pressed="'+b+'">'+esc(ol_('lookB'))+'</button></div>'; }
function olT_(){ return S.ol || (S.ol={ who:'mine', tab:'inbox', pick:false, list:false, at:'', tx:{}, all:{}, nw:null, put:'', ed:null, doneOpen:false, busy:false }); }
/* one of the older plain lists is open (GP Tasks' own page, with ← Tasks) */
function olListOpen_(){ var m=gptMain_(); return !!(S.ol && S.ol.list && S.gptList && m && S.gptList!==m.id); }

/* ---------- what belongs where ---------- */
function olNow_(r){ var Q=rkQ_('now'); return r.year===Q.year && r.q===Q.q; }
function olNext_(r){ var N=rkQ_('next'); return r.year===N.year && r.q===N.q; }
/* the rock or project a task is in, when it is one I can see on this page; else '' — it is loose */
function olHome_(x){ var p, r; if(x.projId){ p=g4Proj_(x.projId); return p && !p.lead ? 'project|'+p.id : ''; }
  if(x.rockId){ r=rkFind_(x.rockId); return r && (olNow_(r) || olNext_(r)) ? 'rock|'+r.id : ''; } return ''; }
function olMyTask_(x){ return x.assignees.indexOf(S.me.id)>-1 || (!x.assignees.length && x.by===S.me.id); }
function olSort_(a, b){ return String(a.due||'9999').localeCompare(String(b.due||'9999')) || String(a.created||'').localeCompare(String(b.created||'')); }
function olOpenTasks_(key){ return g4Tasks_().filter(function(x){ return !x.done && olHome_(x)===key; }).sort(olSort_); }
function olInbox_(){ var m=gptMain_(); return m ? gptTasksIn_(m).filter(function(x){ return !x.done && !olHome_(x); }).sort(olSort_) : []; }
function olItems_(team){   // rocks (this quarter's, then next's) and projects as one set of cards
  var rocks=rocksAll_().filter(function(r){ return (olNow_(r) || olNext_(r)) && pjShown_(pjRockItem_(r), team); }).sort(function(a, b){ return (olNow_(a)?0:1)-(olNow_(b)?0:1); });
  var projs=(((pjT_().d||{}).projects)||[]).filter(function(p){ return !p.lead && pjShown_(pjProjItem_(p), team); }).sort(function(a, b){ return String(a.due||'9999').localeCompare(String(b.due||'9999')) || String(b.at||'').localeCompare(String(a.at||'')); });
  return { rocks:rocks, projs:projs };
}
function olDone_(k, x){ return k==='rock' ? x.status==='done' : g4Col_(x)==='done'; }
function olX_(key){ var p=ppickSplit_(key); return p[0]==='rock' ? rkFind_(p[1]) : g4Proj_(p[1]); }
function olMeOnly_(x){ return x.dept===ME_ROCK; }
function olTeam_(x){ return olMeOnly_(x) ? '🔒 '+ol_('meOnly') : pjTeamName_(x); }
function olStar_(k){ return '<span class="olStar '+(k==='rock'?'on':'')+'" aria-hidden="true">'+(k==='rock'?'★':'☆')+'</span>'; }

/* ---------- Tasks ---------- */
/* Like GP Tasks always was (Dec 2026, Uriah: "I don't like the new tasks list" — "like it in the old version … you had the inbox … and every time
   you made a new list, that list would become a project"): one row of lists along the top, one plain list under it. The Inbox, then each
   rock (★) and project, then the teams' own lists and any older ones; ＋ New list stays at the end of the row, always in sight. */
function olTabs_(){
  var I=olItems_('mine'), out=[{ key:'inbox', ic:'📥', name:ol_('inbox'), n:olInbox_().length }], have={}, put=function(k, x){ var key=k+'|'+x.id; if(have[key]) return; have[key]=1; out.push({ key:key, ic:k==='rock' ? '★' : olMeOnly_(x) ? '🔒' : '', rock:k==='rock', name:x.title, k:k, x:x }); };
  I.rocks.filter(function(r){ return olNow_(r) && !olDone_('rock', r); }).forEach(function(r){ put('rock', r); });
  I.projs.filter(function(p){ return !olDone_('project', p); }).forEach(function(p){ put('project', p); });
  I.rocks.filter(function(r){ return !olNow_(r) && olOpenTasks_('rock|'+r.id).length; }).forEach(function(r){ put('rock', r); });
  g4Tasks_().forEach(function(x){ if(x.done || !olMyTask_(x)) return; var key=olHome_(x), y=key && olX_(key); if(y) put(ppickSplit_(key)[0], y); });   // another team's, with something in it for me
  var m=gptMain_(); gptLists_(null).forEach(function(L){ if(!(m && L.id===m.id)) out.push({ key:'list|'+L.id, ic:'', name:gptChipName_(L), L:L }); });
  return out;
}
function olTab_(){ var T=olT_(), all=olTabs_(); return all.filter(function(x){ return x.key===T.tab; })[0] || all[0]; }
function olTasksHtml_(){
  var T=olT_(), G=S.gpt, h='<button class="linkbtn" id="gptBack" style="text-align:left;text-decoration:none;padding-left:0">← '+esc(t('My Home'))+'</button>'+ctSegHtml_('tasks');
  S.gptScope=null; pjNeed_();
  if(!G && !S.gptLoading && !S.gptErr) setTimeout(gptLoad_, 0);
  if(!G || !pjT_().d) return h+'<div class="card"><p class="sub" style="margin:0">'+esc(S.gptErr || pjT_().err ? t('Couldn’t load the tasks — pull down to try again.') : ol_('loading'))+'</p></div>';
  var main=gptMain_(), all=olTabs_(), brd=T.tab==='board', on=brd ? { key:'board' } : olTab_(); T.tab=on.key; T.who='mine';
  S.gptList=on.L ? on.L.id : main ? main.id : null;   // ＋ and the microphone add to the list that is open
  h+='<div class="olPage" id="olTasks" data-olwho="'+esc(on.key)+'"><div class="gtBar olTabsBar"><div class="gtTabs" id="olTabs" role="tablist">'+all.map(function(x){ var o=x.key===on.key;
      return '<button class="gtTab olTab'+(o ? ' on' : '')+(x.rock ? ' rock' : '')+'" role="tab" aria-selected="'+o+'" data-oltab="'+esc(x.key)+'">'+(x.ic ? '<span class="olTabIc" aria-hidden="true">'+x.ic+'</span>' : '')+'<span class="olTabN">'+esc(x.name)+'</span>'+(x.n ? gptBadge_(x.n) : '')+'</button>'; }).join('')+
    '</div><button class="olNewTab olBoardTab'+(brd ? ' on' : '')+'" data-oltab="board" id="olBoardTab" role="tab" aria-selected="'+brd+'">▦ '+esc(ol_('board'))+'</button>'+
    '<button class="olNewTab" data-olnew="1" id="olNewList" aria-label="'+esc(ol_('newList'))+'">＋<span class="olNewW"> '+esc(ol_('newList'))+'</span></button></div>'+(brd ? olBoardHtml_() : olListPaneHtml_(on, main))+'</div>';
  if(!olSheetUp_() && (!on.x || olItem_(on).can)) h+='<button class="gtFab" id="gtAdd" aria-label="'+esc(t('Add a task'))+'">'+GPT_SVG.plus+'</button>'+gvFabHtml_();
  return h+olSheets_()+(S.gptAsk ? gptAskHtml_() : '')+(S.gptFilterOpen && G.canAll ? gptFilterHtml_() : '')+gtGetAppLinkHtml_()+(S.gtGetApp ? gtGetAppHtml_() : '');
}
/* ▦ Board, the last tab (Dec 2026, Uriah: "keep that format of the Google Tasks style slidey thing, and you can click and see the board view of our
   master list"): every list's tasks as the leadership Kanban (90-gptabs.js's cards and drag) — 📣 what waits for the leadership meeting, then
   To do · Doing · Done (the last seven days). Filtered to everything, mine, or one team's list. Nothing new is stored. */
function olBoardHtml_(){
  var T=olT_(), G=S.gpt, f=T.bf||'all', shown={}, wk=new Date(Date.now()-7*864e5).toISOString(), lists=gptLists_(null).filter(function(L){ return L.scope!=='personal'; });
  if(f!=='all' && f!=='mine' && !lists.some(function(L){ return L.id===f; })) f=T.bf='all';
  gptLists_(null).forEach(function(L){ shown[L.id]=1; });
  var tasks=g4Tasks_().filter(function(x){ if(x.done && !(x.doneAt>wk)) return false; if(f==='mine') return olMyTask_(x); if(f!=='all') return x.listId===f; return shown[x.listId] || olMyTask_(x); }).sort(olSort_);
  var ag=(((pjT_().d||{}).issues)||[]).filter(function(i){ return i.status==='open' && (i.lead || i.level==='lead'); });
  var chip=function(k, n){ return '<button class="libShelfBtn'+(f===k ? ' on' : '')+'" data-olbf="'+esc(k)+'" aria-pressed="'+(f===k)+'">'+esc(n)+'</button>'; };
  var card=function(x){ var L=gptListById_(x.listId), who=(x.assignees||[]).filter(function(id){ return id!==S.me.id || f!=='mine'; }), key=olHome_(x), P=key && olX_(key);
    return '<div class="leadCard g4KCard g4TaskCard" data-g4drag="task|'+esc(x.id)+'" role="button" tabindex="0" aria-label="'+esc(x.title)+'"><div class="leadTitle">'+esc(x.title)+'</div>'+
      g4MetaHtml_(who, x.done ? '' : x.due, (x.subs||[]).filter(function(z){ return z.done; }).length, (x.subs||[]).length, x.stage==='stuck' && !x.done ? '<span class="leadDue late">'+esc(ol_('stuck'))+'</span>' : '')+
      '<div class="leadMeta"><span class="leadRock">'+esc(P ? (key.indexOf('rock|')===0 ? '★ ' : '')+P.title : L ? gptTitle_(L) : '')+'</span></div></div>'; };
  var col=function(c){ var l=tasks.filter(function(x){ return c==='done' ? x.done : !x.done && (c==='doing' ? (x.stage==='doing' || x.stage==='stuck') : !x.stage || x.stage==='todo'); });
    return '<div class="leadCol" data-g4col="'+c+'"><div class="leadColHead"><span>'+esc(g4_(c))+'</span><span class="leadColN">'+l.length+'</span></div>'+l.map(card).join('')+(l.length ? '' : '<p class="hint leadEmpty">'+esc(t('Nothing here yet.'))+'</p>')+'</div>'; };
  return '<p class="sub olBoardSub">'+esc(ol_('bSub'))+'</p><div class="libShelves olBf" id="olBf">'+chip('all', ol_('bAll'))+chip('mine', ol_('mine'))+lists.map(function(L){ return chip(L.id, gptTitle_(L)); }).join('')+'</div>'+
    '<div class="g4LeadBoard olBoard" id="g4Board"><div class="leadCols" style="--leadN:4"><div class="leadCol olAgCol" id="olAgenda"><div class="leadColHead"><span>📣 '+esc(ol_('agenda'))+'</span><span class="leadColN">'+ag.length+'</span></div>'+
      ag.map(function(i){ return '<button class="leadCard olAgCard" data-g4part="issues"><span class="leadTitle">'+esc(i.title)+'</span><span class="leadMeta"><span class="leadRock">'+esc(i.lead ? t(BL_DEPT) : pjTeamName_(i)+' · '+ol_('agBy'))+'</span></span></button>'; }).join('')+
      (ag.length ? '' : '<p class="hint leadEmpty">'+esc(ol_('agNone'))+'</p>')+'</div>'+['todo','doing','done'].map(col).join('')+'</div><p class="hint leadDragHint">'+esc(ol_('bHint'))+'</p></div>';
}
function olItem_(on){ return on.k==='rock' ? pjRockItem_(on.x) : pjProjItem_(on.x); }
/* the open list: its name and one line about it, the open tasks under their days, Completed folded */
function olListPaneHtml_(on, main){
  var G=S.gpt, L=on.L||main, inbox=on.key==='inbox', open, done, sub='', link='', bar='', home=function(x){ return inbox || on.L ? !olHome_(x) : olHome_(x)===on.key; };
  var from=inbox ? gptTasksIn_(main) : on.L ? gptTasksIn_(on.L) : g4Tasks_();
  if(on.L && on.L.scope!=='personal') from=g4Tasks_().concat((G.tasks||[]).filter(function(x){ return x.status==='request'; })).filter(function(x){ return x.listId===on.L.id; });
  open=from.filter(function(x){ return !x.done && home(x); }).sort(olSort_); done=from.filter(function(x){ return x.done && home(x); });
  if(on.x){ var g=g4Prog_(on.k, on.x.id); sub=[olTeam_(on.x), g.n ? ol_('nOfT',{d:g.done, n:g.n}) : '', on.k==='rock' && on.x.status==='off' ? '✕ '+ol_('off') : '', on.x.due ? ol_('due',{d:gptWhen_({ due:on.x.due })}) : ''].filter(Boolean).join(' · ');
    link='<button class="linkbtn inline olOpenP" data-g4open="'+esc(on.key)+'">'+esc(ol_('details'))+' ›</button>'; bar=g.n ? g4Bar_(g.pct, on.k==='rock' ? 'rock' : '') : ''; }
  else if(on.L){ sub=on.L.scope==='personal' ? '' : ol_('looseSub'); link='<button class="linkbtn inline olOpenP" data-ollist="'+esc(on.L.id)+'">'+esc(ol_('details'))+' ›</button>'; }
  else sub=ol_('inSub');
  var h='<div class="gtList olList" id="'+(inbox ? 'olInbox' : 'olOpenList')+'"'+(on.x ? ' data-olcard="'+esc(on.key)+'"' : '')+'><div class="gtListHead"><div class="gtListHeadTxt"><b>'+(on.ic ? '<span class="olTabIc'+(on.rock ? ' rock' : '')+'" aria-hidden="true">'+on.ic+'</span> ' : '')+esc(on.name)+'</b><span>'+esc(sub)+'</span></div>'+link+'</div>'+bar;
  if(inbox){
    var wn=gptWeekTasks_().length;
    h+='<div class="campusSeg gtInboxSeg" id="gtInboxSeg"><button class="campusBtn'+(S.gptWeek ? '' : ' on')+'" data-gptweek="0">'+esc(ol_('inbox'))+'</button><button class="campusBtn'+(S.gptWeek ? ' on' : '')+'" data-gptweek="1">📅 '+esc(ol_('week'))+(wn ? ' · '+wn : '')+'</button></div>';
    if(S.gptWeek) return h+gptWeekHtml_(main)+'</div>';
    h+=gvTodayHtml_(main);
  }
  if(!open.length) h+='<div class="gtEmpty small"><div class="gtEmptyIc">'+GPT_SVG.tasks+'</div><p>'+esc(inbox ? ol_('inNone') : ol_('noT'))+'</p></div>';
  var can=inbox || (on.L && on.L.canEdit), groups=gptDayGroups_(open, L), plain=groups.length===1 && !groups[0].key;
  h+=groups.map(function(g){ return (plain ? '' : '<div class="gtDay'+(g.key==='late' ? ' late' : '')+'">'+esc(g.label)+'</div>')+g.items.map(function(x){ return olRow_(x, can); }).join(''); }).join('');
  if(on.x ? olItem_(on).can : inbox) h+=olAddHtml_(on.key);
  if(done.length) h+='<button class="gtDoneHead" id="gptDoneToggle" aria-expanded="'+!!S.gptDoneOpen+'">'+esc(ol_('doneN',{n:done.length}))+' <span>'+(S.gptDoneOpen ? '⌃' : '⌄')+'</span></button>'+(S.gptDoneOpen ? '<div class="gtDone">'+done.map(function(x){ return olRow_(x); }).join('')+'</div>' : '');
  if(inbox) h+='<div class="olFoot"><button class="linkbtn inline" id="gptAskBtn">🤝 '+esc(ol_('ask'))+'</button>'+(G.canAll ? '<button class="linkbtn inline" id="gptFilterBtn">'+esc(ol_('lists'))+'</button>' : '')+'</div>';
  return h+'</div>';
}
/* the next list or the one before: a swipe across the page (12-tasks.js) */
function olStep_(d){ var T=olT_(); if(T.tab==='board') return; var all=olTabs_(), i=all.map(function(x){ return x.key; }).indexOf(T.tab)+d; if(i<0 || i>=all.length) return; gpTap(); olTo_(all[i].key); }
function olTo_(key){ var T=olT_(); T.tab=key; T.at=''; S.gptDoneOpen=false; S.gptWeek=false; render(); olTabIn_(); }
function olTabIn_(){ var b=document.querySelector('#olTabs .on'), r=b && b.parentNode; if(!b) return; if(b.offsetLeft<r.scrollLeft) r.scrollLeft=b.offsetLeft-12; else if(b.offsetLeft+b.offsetWidth>r.scrollLeft+r.clientWidth) r.scrollLeft=b.offsetLeft+b.offsetWidth-r.clientWidth+12; }
function olSheetUp_(){ var T=olT_(); return !!(T.nw || T.put || S.gtNew || S.gptOpen || S.gv || S.gptAsk || S.gptFilterOpen); }
function olSheets_(){ return (S.gv ? gvHtml_() : '')+(S.gtNew ? gtNewHtml_() : '')+(S.gptOpen ? gtDetailHtml_() : '')+olPutHtml_()+olNewHtml_(); }
function olRow_(x, put){ var item=gtItemHtml_(x, gptListById_(x.listId), { noDrag:true, noPart:true });
  return put && x.status==='open' ? '<div class="olRow">'+item+'<button class="olPut" data-olput="'+esc(x.id)+'" aria-label="'+esc(ol_('putIn'))+'" title="'+esc(ol_('putIn'))+'">📁</button></div>' : item; }
function olAddHtml_(key){ var T=olT_();
  if(T.at!==key) return '<button class="olAdd" data-oladd="'+esc(key)+'">＋ '+esc(ol_('addHere'))+'</button>';
  return '<div class="g4Add olAddIn"><input id="olIn" maxlength="200" placeholder="'+esc(ol_('what'))+'" aria-label="'+esc(ol_('what'))+'" value="'+esc(T.tx[key]||'')+'"><button class="btn small" id="olInGo"'+(T.busy?' disabled':'')+'>'+esc(ol_('add'))+'</button></div>'; }
/* ---------- what is it for? — rocks first, then projects ---------- */
function olChoices_(x){   // x: an existing task — one in a team's list can't go into my private project, where the team would lose sight of what it is for
  var L=x && gptListById_(x.listId), own=!L || (L.scope==='personal' && L.ownerId===S.me.id), I=olItems_('mine');
  return I.rocks.map(function(r){ return { k:'rock', x:r, it:pjRockItem_(r) }; }).concat(I.projs.map(function(p){ return { k:'project', x:p, it:pjProjItem_(p) }; }))
    .filter(function(c){ return c.it.can && !olDone_(c.k, c.x) && (own || (!olMeOnly_(c.x) && c.x.campus===L.campus)); }); }
function olPickHtml_(cur, x, inbox){
  return '<div class="olPick" id="olPick">'+olChoices_(x).map(function(c){ var key=c.k+'|'+c.x.id, on=cur===key;
      return '<button class="olOpt '+c.k+(on?' on':'')+'" data-olpick="'+esc(key)+'" aria-pressed="'+on+'">'+(c.k==='rock' ? olStar_('rock') : '<span class="olStar" aria-hidden="true">'+(olMeOnly_(c.x)?'🔒':'📁')+'</span>')+'<span class="olName">'+esc(c.x.title)+'<small>'+esc(olTeam_(c.x).replace('🔒 ',''))+(c.k==='rock' && !olNow_(c.x) ? ' · Q'+c.x.q : '')+'</small></span>'+(on?'<span class="olTick">✓</span>':'')+'</button>'; }).join('')+
    (inbox ? '<button class="olOpt inbox'+(cur?'':' on')+'" data-olpick="" aria-pressed="'+!cur+'"><span class="olStar" aria-hidden="true">📥</span><span class="olName">'+esc(ol_('toInbox'))+'</span>'+(cur?'':'<span class="olTick">✓</span>')+'</button>' : '')+
    '<button class="olOpt new" data-olnew="pick"><span class="olStar" aria-hidden="true">＋</span><span class="olName">'+esc(ol_('newList'))+'</span></button></div>'; }
/* in the New task sheet (gtNewHtml_, 12-tasks.js) */
/* one line, "In: ★ …", the list that is open; a tap to choose another */
function olForHtml_(N){ if(!olOn_() || olListOpen_()) return ''; var T=olT_(), p, on;
  if(!N.olSet){ N.olSet=true; T.pick=false; if(S.view==='tasks'){ on=olTab_(); if(on.x) N.part={ k:on.k, id:on.x.id }; } }
  p=N.part && olX_(N.part.k+'|'+N.part.id); var L=!p && gptListById_(N.listId), main=gptMain_();
  if(T.pick) return '<p class="olForL">'+esc(ol_('forWhat'))+'</p>'+olPickHtml_(p ? N.part.k+'|'+N.part.id : '', null, true);
  return '<button class="olInLine" data-olinline="1" id="olInLine"><span>'+esc(ol_('inL'))+'</span> <b>'+esc(p ? (N.part.k==='rock' ? '★ ' : '')+p.title : L && main && L.id!==main.id ? gptTitle_(L) : '📥 '+ol_('inbox'))+'</b> <span aria-hidden="true">▾</span></button>'; }
function olPutHtml_(){ var T=olT_(), x=T.put && g4Tasks_().filter(function(y){ return y.id===T.put; })[0]; if(!x || T.nw) return '';
  return '<div class="scrim" data-olputno="1"></div><div class="gtSheet olSheet" id="olPutSheet" role="dialog" aria-label="'+esc(ol_('putIn'))+'"><b class="olSheetH">'+esc(x.title)+'</b><p class="olForL">'+esc(ol_('forWhat'))+'</p>'+olPickHtml_('', x, false)+'<button class="btn ghost" data-olputno="1">'+esc(ol_('cancel'))+'</button></div>'; }
function olPutGo_(id, key){ var T=olT_(), x=olX_(key), p=ppickSplit_(key), y=(S.gpt.tasks||[]).filter(function(z){ return z.id===id; })[0]; T.put=''; if(!x || !y){ render(); return; }
  var was={ p:y.projId, r:y.rockId }; if(p[0]==='rock'){ y.rockId=p[1]; delete y.projId; } else { y.projId=p[1]; delete y.rockId; } render();
  var ch={ id:id }; ch[p[0]==='rock' ? 'rockId' : 'projId']=p[1];
  var back=function(){ y.projId=was.p; y.rockId=was.r; };
  run('saveGpTask',[S.auth.user,S.auth.pin,ch],function(d){ if(d && d.ok){ gptTake_(d); showMsg(ol_('moved',{name:x.title})); } else { back(); g4Err_(d); } render(); }, function(){ back(); g4Err_(null); render(); }); }

/* ---------- a new list: a project ---------- */
function olOwnTeams_(){ var o=pjOwn_(), all=pjTeams_(), mine=all.filter(function(a){ return (S.me.gpHome && a.key.indexOf(GP_ROCK.campus+'|')===0) || o.indexOf(a.key.split('|').slice(1).join('|'))>-1; }); return { mine:mine.slice(0, 5), rest:all.filter(function(a){ return mine.slice(0, 5).indexOf(a)===-1; }) }; }
function olNewHtml_(){ var N=olT_().nw; if(!N) return '';
  var O=olOwnTeams_(), chip=function(k, n){ return '<button class="g4ShowB'+(N.team===k?' on':'')+'" data-olteam="'+esc(k)+'" aria-pressed="'+(N.team===k)+'">'+esc(n)+'</button>'; }, name=pjTeams_().filter(function(a){ return a.key===N.team; })[0];
  return '<div class="scrim" data-olnewno="1"></div><div class="gtSheet olSheet" id="olNew" role="dialog" aria-label="'+esc(ol_('newList'))+'"><b class="olSheetH">'+esc(ol_('newList'))+'</b><p class="sub" style="margin:0">'+esc(ol_('newSub'))+'</p>'+
    '<input type="text" class="gtNewTitle" id="olNewT" maxlength="120" placeholder="'+esc(ol_('name'))+'" value="'+esc(N.title||'')+'">'+
    '<p class="olForL">'+esc(ol_('whose'))+'</p><div class="olTeams">'+O.mine.map(function(a){ return chip(a.key, a.name); }).join('')+chip('me', '🔒 '+ol_('meOnly'))+'</div>'+
    (O.rest.length ? '<select id="olTeamSel" aria-label="'+esc(ol_('other'))+'"><option value="">'+esc(ol_('other'))+'</option>'+O.rest.map(function(a){ return '<option value="'+esc(a.key)+'"'+(N.team===a.key?' selected':'')+'>'+esc(a.name)+'</option>'; }).join('')+'</select>' : '')+
    '<p class="sub olWhoNote" id="olWhoNote">'+esc(N.team==='me' ? ol_('prv') : name ? ol_('tm',{team:name.name}) : '')+'</p>'+
    '<button class="btn" id="olNewGo"'+(N.busy?' disabled':'')+'>'+esc(ol_('make'))+'</button><button class="btn ghost" data-olnewno="1">'+esc(ol_('cancel'))+'</button></div>'; }
function olNewGo_(){ var T=olT_(), N=T.nw; if(!N || N.busy) return; var v=String(N.title||'').trim();
  if(!v){ showMsg(ol_('needName')); var i=document.getElementById('olNewT'); if(i) i.focus(); return; } if(!N.team){ showMsg(ol_('needWho')); return; }
  var p=N.team==='me' ? [S.me.campus, ME_ROCK, ''] : N.team.split('|'); N.rid=N.rid||pjRid_(); N.busy=true; render();
  run('saveProject',[S.auth.user,S.auth.pin,{ campus:p[0], dept:p[1], ministry:p[2]||'', title:v, owner:S.me.id, rid:N.rid }],function(d){ N.busy=false;
    if(!(d && d.ok)){ showMsg(pjErr_(d)); render(); return; }
    pjTake_(d); T.nw=null; var key='project|'+d.saved;
    if(S.gtNew && N.pick){ S.gtNew.part={ k:'project', id:d.saved }; T.pick=false; render(); return; }
    if(T.put){ olPutGo_(T.put, key); return; }
    if(S.view==='gp4'){ g4T_().open={ k:'project', id:d.saved }; } else { T.tab=key; S.gptWeek=false; S.gptDoneOpen=false; }
    T.at=key; showMsg(ol_('made')); render(); olTabIn_(); olFocus_(); },
    function(){ N.busy=false; showMsg(t('No connection — try again when you are online.')); render(); }); }
function olFocus_(){ setTimeout(function(){ var i=document.getElementById('olIn'); if(i){ i.focus(); if(i.scrollIntoView) i.scrollIntoView({ block:'center' }); } }, 40); }
/* added on Mine, it is mine — left to the server it would go to whoever leads the project, and vanish from the page it was typed on */
function olForMe_(){ return olOn_() && S.view==='tasks' && olT_().who==='mine'; }
function olAddGo_(){ var T=olT_(), key=T.at, v=String(T.tx[key]||'').trim(); if(!key || T.busy) return; if(!v){ olFocus_(); return; }
  var p=ppickSplit_(key), ch={ title:v }, m=gptMain_(); T.rid=T.rid||pjRid_(); ch.rid=T.rid;
  if(key==='inbox') ch.listId=m && m.id; else { ch[p[0]==='rock' ? 'rockId' : 'projId']=p[1]; if(olForMe_()) ch.assignees=[S.me.id]; }
  T.busy=true; run('saveGpTask',[S.auth.user,S.auth.pin,ch],function(d){ T.busy=false; if(d && d.ok){ T.rid=''; T.tx[key]=''; gptTake_(d); gpTap(); } else g4Err_(d); render(); olFocus_(); }, function(){ T.busy=false; g4Err_(null); render(); olFocus_(); }); }

/* ---------- Projects: one flat list, rocks first ---------- */
function olProjPageHtml_(){
  var G=g4T_(), T=olT_(), h; S.gptScope=null; pjNeed_();
  if(!S.gpt && !S.gptLoading && !S.gptErr) setTimeout(function(){ if(!S.gpt && !S.gptLoading) gptLoad_(); }, 0);
  if(G.open && pjT_().d && !olX_(G.open.k+'|'+G.open.id)) G.open=null;
  h=G.open ? '' : '<button class="linkbtn" id="g4Back" style="text-align:left;text-decoration:none;padding-left:0">← '+esc(g4_('back'))+'</button>'+ctSegHtml_('rp');
  if(!pjT_().d) return h+'<div class="card"><p class="sub" style="margin:0">'+esc(pjT_().err ? t('Couldn’t load — pull down to try again.') : ol_('loading'))+'</p></div>';
  h+='<div class="g4Page olPage" id="g4Page">'+(G.open ? olOneHtml_(G.open.k, olX_(G.open.k+'|'+G.open.id)) : olProjListHtml_())+'</div>';
  if(!G.open && !olSheetUp_()) h+='<button class="gtFab" data-olnew="1" id="olPlus" aria-label="'+esc(ol_('newList'))+'">＋</button>';
  return h+olSheets_();
}
function olProjListHtml_(){
  var G=g4T_(), I=olItems_(G.team), teams=pjTeams_(), opt=function(v, n){ return '<option value="'+esc(v)+'"'+(G.team===v?' selected':'')+'>'+esc(n)+'</option>'; };
  var h='<div class="olBar"><select id="g4Team" aria-label="'+esc(g4_('whose'))+'">'+opt('mine', g4_('mine'))+opt('me', g4_('me'))+teams.map(function(o){ return opt(o.key, o.name); }).join('')+'</select><button class="linkbtn inline" data-olnew="1">＋ '+esc(ol_('newList'))+'</button></div>'+
    '<div class="ctSeg g4Look" role="group">'+[['list',g4_('list')],['board',g4_('board')],['time',g4_('timeline')]].map(function(v){ return '<button class="ctTab'+(G.look===v[0]?' on':'')+'" data-g4look="'+v[0]+'" aria-pressed="'+(G.look===v[0])+'">'+esc(v[1])+'</button>'; }).join('')+'</div>';
  if(!I.rocks.length && !I.projs.length) return h+'<p class="sub g4Empty">'+esc(ol_('noneYet'))+'</p>';
  if(G.look==='board') return h+g4RpBoardHtml_(I.rocks, I.projs); if(G.look==='time') return h+g4RpTimeHtml_(I.rocks, I.projs);
  var now=I.rocks.filter(olNow_), nx=I.rocks.filter(function(r){ return !olNow_(r); }), open=I.projs.filter(function(p){ return !olDone_('project', p); }), done=I.projs.filter(function(p){ return olDone_('project', p); });
  h+='<div id="olProjList">';
  if(now.length) h+='<div class="g4Sec">★ '+esc(ol_('rocksQ'))+' <span class="olSecN">· '+esc(ol_('onTrack',{n:now.filter(function(r){ return r.status!=='off'; }).length, m:now.length}))+'</span></div><div class="g4List" id="olRocks">'+now.map(function(r){ return olFlatHtml_('rock', r); }).join('')+'</div>';
  if(open.length) h+='<div class="g4Sec">'+esc(ol_('others'))+'</div><div class="g4List" id="olOthers">'+open.map(function(p){ return olFlatHtml_('project', p); }).join('')+'</div>';
  if(nx.length) h+='<div class="g4Sec">★ '+esc(ol_('rocksN'))+'</div><div class="g4List">'+nx.map(function(r){ return olFlatHtml_('rock', r); }).join('')+'</div>';
  if(done.length) h+='<button class="linkbtn g4DoneT" data-g4doneopen="1">'+(G.doneOpen ? '▾ ' : '▸ ')+esc(ol_('doneN',{n:done.length}))+'</button>'+(G.doneOpen ? '<div class="g4List done">'+done.map(function(p){ return olFlatHtml_('project', p); }).join('')+'</div>' : '');
  return h+'</div>';
}
function olSt_(r){ return r.status==='done' ? ['done','★ '+ol_('done')] : r.status==='off' ? ['off','✕ '+ol_('off')] : ['on','✓ '+ol_('on')]; }
function olFlatHtml_(k, x){ var g=g4Prog_(k, x.id), R=k==='project' && x.rockId ? rkFind_(x.rockId) : null, st=k==='rock' ? olSt_(x) : null;
  return '<button class="g4Card olFlat '+k+'" data-g4open="'+esc(k+'|'+x.id)+'"><span class="g4CardTop"><b>'+olStar_(k)+'<span>'+esc(x.title)+'</span></b><span class="g4Pct">'+g.pct+'%</span></span>'+g4Bar_(g.pct, k==='rock' ? 'rock' : '')+
    '<span class="olFlatSub"><span>'+esc([x.owner && !olMeOnly_(x) ? '👤 '+pjWho_(x) : '', olTeam_(x), g.n ? ol_('nOfT',{d:g.done, n:g.n}) : ol_('noT')].filter(Boolean).join(' · '))+'</span>'+(st ? '<span class="olSt '+st[0]+'">'+esc(st[1])+'</span>' : x.due ? '<span>'+esc(ol_('due',{d:gptWhen_({ due:x.due })}))+'</span>' : '')+'</span>'+
    (R ? '<span class="g4CardSub rock">'+esc(ol_('helps',{name:R.title}))+'</span>' : '')+'</button>'; }

/* ---------- one of them, opened ---------- */
function olOneHtml_(k, x){
  var T=olT_(), key=k+'|'+x.id, g=g4Prog_(k, x.id), it=k==='rock' ? pjRockItem_(x) : pjProjItem_(x), rock=k==='rock', E=T.ed && T.ed.key===key ? T.ed : null;
  var l=olOpenTasks_(key), done=g4Tasks_().filter(function(y){ return y.done && olHome_(y)===key; }), help=rock ? g4ProjsIn_(x.id) : [], R=!rock && x.rockId ? rkFind_(x.rockId) : null;
  var h='<button class="linkbtn" id="g4BackIn" style="text-align:left;text-decoration:none;padding-left:0">← '+esc(S.g4From==='tasks' ? ol_('tasks') : ol_('projects'))+'</button>';
  if(E) h+='<div class="card olEdit" id="olEdit"><input id="olEdT" maxlength="120" aria-label="'+esc(ol_('name'))+'" value="'+esc(E.title)+'">'+(rock ? '' : '<label class="fieldLabel" for="olEdD">'+esc(ol_('dueL'))+'</label><input type="date" id="olEdD" value="'+esc(E.due||'')+'">')+
      (olMeOnly_(x) ? '' : '<span class="fieldLabel">'+esc(ol_('owner'))+'</span>'+ppickHtml_({ key:'ol', people:ppickPeopleFor_(null, true), chosen:E.owner ? [E.owner] : [], placeholder:ol_('nobody'), onPick:function(id){ E.owner=id; render(); }, onRemove:function(){ E.owner=''; render(); } }))+
      '<div class="g4BoxBtns"><button class="btn ghost" data-oled="">'+esc(ol_('cancel'))+'</button><button class="btn" id="olEdGo">'+esc(ol_('save'))+'</button></div><button class="linkbtn inline olDel" id="olDel" data-oldel="'+esc(key)+'">🗑 '+esc(ol_('del'))+'</button></div>';
  else h+='<h1 class="g4H">'+esc(x.title)+'</h1><div class="olFlatSub"><span>'+esc((olMeOnly_(x) ? '' : '👤 '+(x.owner ? pjWho_(x) : ol_('nobody'))+' · ')+olTeam_(x))+(x.due ? ' · '+esc(ol_('due',{d:gptWhen_({ due:x.due })})) : '')+'</span>'+(it.can ? '<button class="linkbtn inline" data-oled="'+esc(key)+'">✏️ '+esc(ol_('change'))+'</button>' : '')+'</div>'+(R ? '<p class="g4CardSub rock">'+esc(ol_('helps',{name:R.title}))+'</p>' : '');
  if(it.can || rock) h+='<button class="olSwitch'+(rock?' on':'')+'" role="switch" aria-checked="'+rock+'" data-olstar="'+esc(key)+'"'+(it.can && !T.busy ? '' : ' disabled')+'>'+olStar_(k)+'<span class="olName"><b>'+esc(rock && !olNow_(x) ? ol_('starN') : ol_('starT'))+'</b><small>'+esc(ol_(olMeOnly_(x) ? 'starM' : x.dept===BL_DEPT ? 'starL' : 'starS'))+'</small></span><span class="olKnob" aria-hidden="true"><i></i></span></button>';
  if(rock) h+='<div class="olSts" role="group">'+[['on','✓ '+ol_('on'),'doing'],['off','✕ '+ol_('off'),'stuck'],['done',ol_('done'),'done']].map(function(s){ var on=(x.status||'on')===s[0]; return '<button class="olStB k-'+s[0]+(on?' on':'')+'" data-olst="'+esc(key)+'|'+s[2]+'" aria-pressed="'+on+'"'+(it.can?'':' disabled')+'>'+esc(s[1])+'</button>'; }).join('')+'</div>';
  h+=g4Bar_(g.pct, rock ? 'rock big' : 'big')+'<div class="olFlatSub" id="olCnt"><span>'+esc(g.n ? g4_('nOf',{d:g.done, n:g.n}) : ol_('noT'))+'</span><b>'+g.pct+'%</b></div>';
  h+='<div class="g4Sec">'+esc(ol_('tasks'))+'</div><section class="olCard '+k+'" data-olcard="'+esc(key)+'">'+l.map(function(y){ return olRow_(y); }).join('')+(it.can ? olAddHtml_(key) : '')+
    (done.length ? '<button class="linkbtn inline olMore" data-oldone="1">'+(T.doneOpen ? '▾ ' : '▸ ')+esc(ol_('doneN',{n:done.length}))+'</button>'+(T.doneOpen ? done.map(function(y){ return olRow_(y); }).join('') : '') : '')+'</section>';
  if(help.length) h+='<div class="g4Sec">'+esc(ol_('helpers'))+'</div><div class="g4List">'+help.map(function(p){ return olFlatHtml_('project', p); }).join('')+'</div>';
  if(!rock && it.can) h+='<button class="btn ghost olFin" data-olst="'+esc(key)+'|'+(x.status==='done' ? 'todo' : 'done')+'">'+esc(x.status==='done' ? ol_('again') : ol_('finish'))+'</button>';
  return h;
}
/* ⭐: a project becomes a rock of this quarter, or a rock a project again — its tasks go with it */
function olStarGo_(key){ var T=olT_(), p=ppickSplit_(key), Q=rkQ_('now'), to=p[0]==='rock' ? 'project' : 'rock';
  pjCall_('projConvert', { kind:p[0], id:p[1], to:to, year:Q.year, q:Q.q }, function(d){ var m=d.made; if(!m) return;
    ((S.gpt||{}).tasks||[]).forEach(function(y){ if(p[0]==='rock' && y.rockId===p[1]){ delete y.rockId; y.projId=m.id; } else if(p[0]==='project' && y.projId===p[1]){ delete y.projId; y.rockId=m.id; } });
    g4T_().open={ k:m.kind, id:m.id }; T.at=''; T.ed=null; gptLoad_(); if(to==='rock' && typeof gpConfetti==='function') gpConfetti(); showMsg(ol_(to==='rock' ? 'isRock' : 'isProj')); }); }

/* ---------- binding: once, on the document ---------- */
var _olBound=false;
function olBind_(){ if(_olBound) return; _olBound=true;
  document.addEventListener('click', function(e){
    var lk=e.target.closest ? e.target.closest('[data-ollook]') : null;
    if(lk && S.me && olAvail_()){ gpTap(); lsSet('gp-ol-look', lk.getAttribute('data-ollook')); if(S.ol){ S.ol.list=false; S.ol.at=''; S.ol.nw=null; S.ol.put=''; } if(S.g4) S.g4.open=null; S.gtNew=null; S.gptOpen=null; S.gptList=null; S.view='tasks'; S.gptPageScope=null; render(); return; }
    if(!S.me || !olOn_()) return;
    var el=e.target.closest ? e.target.closest('[data-oltab],[data-olbf],[data-olinline],[data-oladd],[data-ollist],[data-olback],[data-olput],[data-olputno],[data-olpick],[data-olnew],[data-olnewno],[data-olteam],[data-oled],[data-olstar],[data-olst],[data-oldel],[data-oldone],#olIn,#olInGo,#olNewGo,#olEdGo') : null;
    if(!el || el.disabled) return; var T=olT_(), a, p, x; if(el.id==='olIn') return;
    if((a=el.getAttribute('data-oltab'))){ gpTap(); olTo_(a); return; }
    if((a=el.getAttribute('data-olbf'))){ gpTap(); T.bf=a; render(); return; }
    if(el.hasAttribute('data-olinline')){ gpTap(); T.pick=true; render(); return; }
    if((a=el.getAttribute('data-oladd'))){ gpTap(); T.at=a; render(); olFocus_(); return; }
    if((a=el.getAttribute('data-ollist'))){ gpTap(); T.list=true; S.gptList=a; S.gptDoneOpen=false; render(); window.scrollTo(0,0); return; }
    if(el.hasAttribute('data-olback')){ gpTap(); T.list=false; S.gtMenu=false; render(); window.scrollTo(0,0); return; }
    if((a=el.getAttribute('data-olput'))){ gpTap(); T.put=a; render(); return; }
    if(el.hasAttribute('data-olputno')){ T.put=''; render(); return; }
    if(el.hasAttribute('data-olpick')){ a=el.getAttribute('data-olpick'); gpTap(); if(T.put){ olPutGo_(T.put, a); return; } if(S.gtNew){ p=ppickSplit_(a); S.gtNew.part=a ? { k:p[0], id:p[1] } : null; if(!a) S.gtNew.listId=(gptMain_()||{}).id; T.pick=false; render(); } return; }
    if((a=el.getAttribute('data-olnew'))){ gpTap(); T.nw={ title:'', team:'', pick:a==='pick' && !T.put }; if(S.view==='gp4' && g4T_().team!=='mine') T.nw.team=g4T_().team; render(); setTimeout(function(){ var i=document.getElementById('olNewT'); if(i) i.focus(); }, 40); return; }
    if(el.hasAttribute('data-olnewno')){ T.nw=null; render(); return; }
    if((a=el.getAttribute('data-olteam'))){ gpTap(); if(T.nw){ T.nw.team=a; render(); } return; }
    if(el.id==='olNewGo'){ olNewGo_(); return; }
    if(el.id==='olInGo'){ olAddGo_(); return; }
    if(el.hasAttribute('data-oled')){ a=el.getAttribute('data-oled'); x=a && olX_(a); T.ed=x ? { key:a, title:x.title, due:x.due||'', owner:x.owner||'' } : null; render(); return; }
    if(el.id==='olEdGo'){ var E=T.ed, X=E && olX_(E.key); if(!X) return; if(!String(E.title).trim()){ showMsg(ol_('needName')); return; } p=ppickSplit_(E.key); var ch={ title:E.title.trim(), owner:E.owner }; if(p[0]==='project') ch.due=E.due||'';
      pjSave_(pjFind_(p[0], p[1]), ch, function(){ T.ed=null; }); return; }
    if((a=el.getAttribute('data-oldel'))){ x=olX_(a); if(!x || !gpAsk_(ol_('delQ',{name:x.title}))) return; p=ppickSplit_(a); pjCall_(p[0]==='rock' ? 'deleteRock' : 'deleteProject', p[1], function(){ T.ed=null; g4T_().open=null; gptLoad_(); }); return; }
    if((a=el.getAttribute('data-olstar'))){ gpTap(); olStarGo_(a); return; }
    if((a=el.getAttribute('data-olst'))){ gpTap(); p=a.split('|'); x=pjFind_(p[0], p[1]); if(x && x.can) pjSave_(x, { status:p[2] }, function(){ if(p[2]==='done' && typeof gpConfetti==='function') gpConfetti(); }); return; }
    if(el.hasAttribute('data-oldone')){ T.doneOpen=!T.doneOpen; render(); return; }
  });
  document.addEventListener('input', function(e){ var T=S.ol, i=e.target.id; if(!T) return;
    if(i==='olIn') T.tx[T.at]=e.target.value; else if(i==='olNewT' && T.nw) T.nw.title=e.target.value; else if(i==='olEdT' && T.ed) T.ed.title=e.target.value; else if(i==='olEdD' && T.ed) T.ed.due=e.target.value; });
  document.addEventListener('change', function(e){ var T=S.ol; if(T && T.nw && e.target.id==='olTeamSel'){ T.nw.team=e.target.value; render(); } });
  document.addEventListener('keydown', function(e){ if(!S.ol) return; var i=e.target.id;
    if(e.key==='Enter' && i==='olIn'){ e.preventDefault(); olAddGo_(); } else if(e.key==='Enter' && i==='olNewT'){ e.preventDefault(); olNewGo_(); }
    else if(e.key==='Escape' && (S.ol.nw || S.ol.put || S.ol.at)){ if(S.ol.nw) S.ol.nw=null; else if(S.ol.put) S.ol.put=''; else S.ol.at=''; render(); } });
}
olBind_();
