/* ==================== One list: every list is a project — beta part 'onelist' (Dec 2026, Uriah) ====================
   "I'm worried about people just worrying about tasks and not connecting the tasks to the projects … you had the inbox for whatever
   random tasks … and then you can make a new list, but every time you made a new list, that list would become a project" — and a list
   may be just for me ("a project for their personal life"): private, and in no team's numbers.
   It sits on top of GP Tasks' tabs (90-gptabs.js); rejecting it on the Beta page brings those back as they were. Nothing new is stored:
   a list is a project (`projects`), a starred one is a rock (`rocks`, so the leadership meeting reads it), a private one has dept '_me'.
     Tasks     Mine · My team · This week: the Inbox, then this quarter's rocks, then the other lists, each with its own tasks inside
     Projects  one flat list, rocks first; List | Board | Timeline
     a list    ⭐ Rock this quarter (projConvert), its people and day, its tasks right under it */
var OL_TX={
  tasks:{en:'Tasks',km:'កិច្ចការ'}, projects:{en:'Projects',km:'គម្រោង'},
  mine:{en:'Mine',km:'របស់ខ្ញុំ'}, team:{en:'My team',km:'ក្រុមខ្ញុំ'}, week:{en:'This week',km:'សប្តាហ៍នេះ'},
  inbox:{en:'Inbox',km:'ប្រអប់ទទួល'}, inSub:{en:'Random tasks. Put the bigger ones in a project.',km:'កិច្ចការរាយៗ។ ដាក់កិច្ចការធំៗទៅក្នុងគម្រោង។'}, inNone:{en:'Nothing here. 🎉',km:'គ្មានអ្វីនៅទីនេះទេ។ 🎉'},
  rocksQ:{en:'Rocks this quarter',km:'ថ្មធំត្រីមាសនេះ'}, rocksN:{en:'Rocks next quarter',km:'ថ្មធំត្រីមាសក្រោយ'}, others:{en:'Other projects',km:'គម្រោងផ្សេងទៀត'},
  onTrack:{en:'{n} of {m} on track',km:'{n} ក្នុងចំណោម {m} ដើរល្អ'}, nOf:{en:'{d} of {n}',km:'{d} នៃ {n}'}, nOfT:{en:'{d} of {n} tasks',km:'{d} នៃ {n} កិច្ចការ'}, noT:{en:'No tasks yet',km:'មិនទាន់មានកិច្ចការ'},
  addHere:{en:'Add a task here',km:'បន្ថែមកិច្ចការនៅទីនេះ'}, what:{en:'What needs doing?',km:'តើត្រូវធ្វើអ្វី?'}, add:{en:'Add',km:'បន្ថែម'},
  more:{en:'{n} more',km:'{n} ទៀត'}, less:{en:'Show less',km:'បង្ហាញតិច'}, withO:{en:'{n} more with others ›',km:'{n} ទៀតនៅជាមួយអ្នកដទៃ ›'},
  newList:{en:'New list',km:'បញ្ជីថ្មី'}, newSub:{en:'Every list is a project. Star it later if it is one of this quarter’s rocks.',km:'បញ្ជីនីមួយៗគឺជាគម្រោង។ ដាក់ផ្កាយពេលក្រោយ បើវាជាថ្មធំនៃត្រីមាសនេះ។'},
  name:{en:'Name it',km:'ដាក់ឈ្មោះ'}, whose:{en:'Whose is it?',km:'វាជារបស់អ្នកណា?'}, meOnly:{en:'Just me',km:'តែខ្ញុំ'}, other:{en:'Another team…',km:'ក្រុមផ្សេង…'},
  prv:{en:'Private: only you see it, and it isn’t counted in any team’s numbers.',km:'ឯកជន៖ មានតែអ្នកទេដែលឃើញ ហើយវាមិនរាប់ក្នុងលេខរបស់ក្រុមណាទេ។'}, tm:{en:'{team} sees it and can add tasks.',km:'{team} ឃើញវា ហើយអាចបន្ថែមកិច្ចការ។'},
  make:{en:'Make the list',km:'បង្កើតបញ្ជី'}, needName:{en:'Give it a name first',km:'ដាក់ឈ្មោះជាមុនសិន'}, needWho:{en:'Choose whose it is',km:'ជ្រើសថាវាជារបស់អ្នកណា'}, made:{en:'List made — add its first task',km:'បានបង្កើតបញ្ជី — បន្ថែមកិច្ចការដំបូង'},
  forWhat:{en:'What is it for?',km:'វាសម្រាប់អ្វី?'}, toInbox:{en:'Just a random task (Inbox)',km:'គ្រាន់តែជាកិច្ចការរាយ (ប្រអប់ទទួល)'}, putIn:{en:'Put it in a project',km:'ដាក់ក្នុងគម្រោង'}, moved:{en:'Moved to {name}',km:'បានផ្លាស់ទៅ {name}'}, cancel:{en:'Cancel',km:'បោះបង់'},
  loose:{en:'{n} not in a project yet',km:'{n} មិនទាន់នៅក្នុងគម្រោង'}, open:{en:'Open the list ›',km:'បើកបញ្ជី ›'}, old:{en:'My older lists',km:'បញ្ជីចាស់ៗរបស់ខ្ញុំ'}, left:{en:'{n} to do',km:'{n} ត្រូវធ្វើ'},
  noneYet:{en:'No projects here yet. Make a list to start one.',km:'មិនទាន់មានគម្រោងនៅទីនេះទេ។ បង្កើតបញ្ជីដើម្បីចាប់ផ្តើម។'},
  on:{en:'On track',km:'ដើរល្អ'}, off:{en:'Off track',km:'យឺតយ៉ាវ'}, done:{en:'Done',km:'រួចរាល់'}, due:{en:'due {d}',km:'ផុតកំណត់ {d}'}, helps:{en:'Helps with ★ {name}',km:'ជួយដល់ ★ {name}'}, helpers:{en:'Projects that help this rock',km:'គម្រោងដែលជួយថ្មធំនេះ'},
  starT:{en:'Rock this quarter',km:'ថ្មធំត្រីមាសនេះ'}, starN:{en:'Rock next quarter',km:'ថ្មធំត្រីមាសក្រោយ'}, starS:{en:'A top priority. The leaders see it with the team’s rocks.',km:'អាទិភាពកំពូល។ អ្នកដឹកនាំឃើញវាជាមួយថ្មធំរបស់ក្រុម។'}, starL:{en:'A top priority. It shows in the leadership meeting.',km:'អាទិភាពកំពូល។ វាបង្ហាញក្នុងកិច្ចប្រជុំដឹកនាំ។'}, starM:{en:'A top priority of your own. Still only you see it.',km:'អាទិភាពកំពូលរបស់អ្នកផ្ទាល់។ នៅតែមានអ្នកទេដែលឃើញ។'},
  isRock:{en:'★ Now a rock this quarter',km:'★ ឥឡូវជាថ្មធំត្រីមាសនេះ'}, isProj:{en:'No longer a rock. It is still a project, with its tasks.',km:'លែងជាថ្មធំហើយ។ វានៅតែជាគម្រោង ជាមួយកិច្ចការរបស់វា។'},
  change:{en:'Change',km:'កែ'}, save:{en:'Save',km:'រក្សាទុក'}, dueL:{en:'Due day',km:'ថ្ងៃផុតកំណត់'}, owner:{en:'Who leads it',km:'អ្នកដឹកនាំ'}, del:{en:'Delete it',km:'លុបវា'}, delQ:{en:'Delete “{name}”? Its tasks stay.',km:'លុប “{name}”? កិច្ចការរបស់វានៅដដែល។'},
  finish:{en:'✓ Mark the project done',km:'✓ សម្គាល់គម្រោងថារួច'}, again:{en:'↺ Open it again',km:'↺ បើកវាឡើងវិញ'}, doneN:{en:'Done ({n})',km:'រួចរាល់ ({n})'}, nobody:{en:'nobody yet',km:'មិនទាន់មាន'},
  ask:{en:'Ask another ministry for help',km:'សុំជំនួយពីការបម្រើផ្សេង'}, lists:{en:'Which teams’ lists to show',km:'បង្ហាញបញ្ជីក្រុមណាខ្លះ'}, loading:{en:'Loading…',km:'កំពុងផ្ទុក…'}
};
function ol_(k, p){ var x=OL_TX[k], s=x ? (LANG==='km' ? x.km : x.en) : k; if(p) Object.keys(p).forEach(function(a){ s=s.split('{'+a+'}').join(p[a]); }); return s; }
function olOn_(){ return typeof g4On_==='function' && g4On_() && featureOn_('onelist'); }
function olT_(){ var w=lsGet('gp-ol-who'); return S.ol || (S.ol={ who:w==='team' || w==='week' ? w : 'mine', list:false, at:'', tx:{}, all:{}, nw:null, put:'', ed:null, doneOpen:false, busy:false }); }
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
function olTasksHtml_(){
  var T=olT_(), G=S.gpt, h='<button class="linkbtn" id="gptBack" style="text-align:left;text-decoration:none;padding-left:0">← '+esc(t('My Home'))+'</button>'+ctSegHtml_('tasks');
  S.gptScope=null; pjNeed_();
  if(!G && !S.gptLoading && !S.gptErr) setTimeout(gptLoad_, 0);
  if(!G || !pjT_().d) return h+'<div class="card"><p class="sub" style="margin:0">'+esc(S.gptErr || pjT_().err ? t('Couldn’t load the tasks — pull down to try again.') : ol_('loading'))+'</p></div>';
  var main=gptMain_(); S.gptList=main ? main.id : null;   // ＋ and the microphone add here unless something else is chosen
  h+='<div class="olPage" id="olTasks" data-olwho="'+T.who+'"><div class="ctSeg olSeg" role="group">'+['mine','team','week'].map(function(w){ return '<button class="ctTab'+(T.who===w?' on':'')+'" data-olwhob="'+w+'" aria-pressed="'+(T.who===w)+'">'+esc(ol_(w))+'</button>'; }).join('')+'</div>';
  if(T.who==='week') h+='<div class="gtList olWeek">'+gptWeekHtml_(main)+'</div>';
  else {
    if(T.who==='mine'){ if(main) h+=gvTodayHtml_(main); h+=olInboxHtml_(); }
    var I=olItems_('mine'), me=S.me.id, mine=T.who==='mine', seen={};
    var show=function(k, x){ var l=olOpenTasks_(k+'|'+x.id); if(!mine) return l.length || !olDone_(k, x); return l.some(olMyTask_) || (!olDone_(k, x) && (x.owner===me || (k==='rock' && !x.owner))); };
    /* a rock or project of a team that isn't mine still shows while something in it is mine to do */
    g4Tasks_().forEach(function(x){ if(x.done || !olMyTask_(x)) return; var key=olHome_(x); if(key) seen[key]=1; });
    I.rocks.forEach(function(r){ delete seen['rock|'+r.id]; }); I.projs.forEach(function(p){ delete seen['project|'+p.id]; });
    Object.keys(seen).forEach(function(key){ var x=olX_(key); if(x) (key.indexOf('rock|')===0 ? I.rocks : I.projs).push(x); });
    var rocks=I.rocks.filter(function(r){ return show('rock', r); }), projs=I.projs.filter(function(p){ return show('project', p); });
    var now=rocks.filter(olNow_), nx=rocks.filter(function(r){ return !olNow_(r); });
    if(now.length) h+='<div class="g4Sec">★ '+esc(ol_('rocksQ'))+'</div>'+now.map(function(r){ return olCardHtml_('rock', r, mine); }).join('');
    h+='<div class="g4Sec olSecRow"><span>📁 '+esc(ol_('projects'))+'</span><button class="linkbtn inline" data-olnew="1" id="olNewList">＋ '+esc(ol_('newList'))+'</button></div>';
    h+=projs.length ? projs.map(function(p){ return olCardHtml_('project', p, mine); }).join('') : '<p class="sub g4Empty">'+esc(ol_('noneYet'))+'</p>';
    if(nx.length) h+='<div class="g4Sec">★ '+esc(ol_('rocksN'))+'</div>'+nx.map(function(r){ return olCardHtml_('rock', r, mine); }).join('');
    h+=mine ? olOldHtml_() : olLooseHtml_();
    h+='<div class="olFoot">'+'<button class="linkbtn inline" id="gptAskBtn">🤝 '+esc(ol_('ask'))+'</button>'+(!mine && G.canAll ? '<button class="linkbtn inline" id="gptFilterBtn">'+esc(ol_('lists'))+'</button>' : '')+'</div>';
  }
  h+='</div>';
  if(!olSheetUp_()) h+='<button class="gtFab" id="gtAdd" aria-label="'+esc(t('Add a task'))+'">'+GPT_SVG.plus+'</button>'+gvFabHtml_();
  return h+olSheets_()+(S.gptAsk ? gptAskHtml_() : '')+(S.gptFilterOpen && G.canAll ? gptFilterHtml_() : '')+gtGetAppLinkHtml_()+(S.gtGetApp ? gtGetAppHtml_() : '');
}
function olSheetUp_(){ var T=olT_(); return !!(T.nw || T.put || S.gtNew || S.gptOpen || S.gv || S.gptAsk || S.gptFilterOpen); }
function olSheets_(){ return (S.gv ? gvHtml_() : '')+(S.gtNew ? gtNewHtml_() : '')+(S.gptOpen ? gtDetailHtml_() : '')+olPutHtml_()+olNewHtml_(); }
function olRow_(x, put){ var item=gtItemHtml_(x, gptListById_(x.listId), { noDrag:true, noPart:true });
  return put && x.status==='open' ? '<div class="olRow">'+item+'<button class="olPut" data-olput="'+esc(x.id)+'" aria-label="'+esc(ol_('putIn'))+'" title="'+esc(ol_('putIn'))+'">📁</button></div>' : item; }
/* a few, and the rest a tap away */
function olRows_(l, key, n, put){ var T=olT_(), all=T.all[key] || l.length<=n+1, s=all ? l : l.slice(0, n);
  return s.map(function(x){ return olRow_(x, put); }).join('')+(l.length>n+1 ? '<button class="linkbtn inline olMore" data-olall="'+esc(key)+'">'+esc(all ? ol_('less') : '＋ '+ol_('more',{n:l.length-n}))+'</button>' : ''); }
function olAddHtml_(key){ var T=olT_();
  if(T.at!==key) return '<button class="olAdd" data-oladd="'+esc(key)+'">＋ '+esc(ol_('addHere'))+'</button>';
  return '<div class="g4Add olAddIn"><input id="olIn" maxlength="200" placeholder="'+esc(ol_('what'))+'" aria-label="'+esc(ol_('what'))+'" value="'+esc(T.tx[key]||'')+'"><button class="btn small" id="olInGo"'+(T.busy?' disabled':'')+'>'+esc(ol_('add'))+'</button></div>'; }
function olInboxHtml_(){ var l=olInbox_();
  return '<section class="olCard olInbox" id="olInbox"><div class="olHead"><span class="olStar" aria-hidden="true">📥</span><span class="olName"><b>'+esc(ol_('inbox'))+'</b><small>'+esc(ol_('inSub'))+'</small></span><span class="olN">'+(l.length||'')+'</span></div>'+
    (l.length ? olRows_(l, 'inbox', 4, true) : '<p class="sub g4Empty">'+esc(ol_('inNone'))+'</p>')+olAddHtml_('inbox')+'</section>'; }
function olCardHtml_(k, x, mine){
  var key=k+'|'+x.id, g=g4Prog_(k, x.id), l=olOpenTasks_(key), hid=0;
  if(mine){ var a=l.filter(function(y){ return olMyTask_(y) || !y.assignees.length; }); hid=l.length-a.length; l=a; }
  var it=k==='rock' ? pjRockItem_(x) : pjProjItem_(x), sub=[olTeam_(x)];
  if(k==='rock' && x.status==='off') sub.push('✕ '+ol_('off')); if(x.due) sub.push(ol_('due',{d:gptWhen_({ due:x.due })}));
  return '<section class="olCard '+k+'" data-olcard="'+esc(key)+'"><button class="olHead" data-g4open="'+esc(key)+'">'+(k==='rock' ? olStar_(k) : '<span class="olStar" aria-hidden="true">'+(olMeOnly_(x)?'🔒':'📁')+'</span>')+'<span class="olName"><b>'+esc(x.title)+'</b><small>'+esc(sub.join(' · ').replace('🔒 ',''))+'</small></span><span class="olN">'+esc(g.n ? ol_('nOf',{d:g.done, n:g.n}) : '')+' ›</span></button>'+
    g4Bar_(g.pct, k==='rock' ? 'rock' : '')+olRows_(l, key, 5)+(hid ? '<button class="linkbtn inline olMore" data-g4open="'+esc(key)+'">'+esc(ol_('withO',{n:hid}))+'</button>' : '')+(it.can ? olAddHtml_(key) : '')+'</section>';
}
/* lists made before this: my own plain ones, and those shared with me — they stay as they were */
function olOldHtml_(){ var m=gptMain_(), l=gptLists_(null).filter(function(L){ return L.scope==='personal' && !(m && L.id===m.id); }); if(!l.length) return '';
  return '<div class="g4Sec">'+esc(ol_('old'))+'</div>'+l.map(function(L){ var n=gptTasksIn_(L).filter(function(x){ return !x.done; }).length;
    return '<button class="olCard olOld" data-ollist="'+esc(L.id)+'"><span class="olHead"><span class="olStar" aria-hidden="true">'+gptKindIc_(L)+'</span><span class="olName"><b>'+esc(gptChipName_(L))+'</b></span><span class="olN">'+esc(n ? ol_('left',{n:n}) : '')+' ›</span></span></button>'; }).join(''); }
/* a team's own list: what in it is in no project yet, to put somewhere */
function olLooseHtml_(){ return gptLists_(null).filter(function(L){ return L.scope!=='personal'; }).map(function(L){
  var l=g4Tasks_().concat((S.gpt.tasks||[]).filter(function(x){ return x.status==='request'; })).filter(function(x){ return x.listId===L.id && !x.done && !olHome_(x); }).sort(olSort_); if(!l.length) return '';
  return '<section class="olCard loose" data-olloose="'+esc(L.id)+'"><div class="olHead"><span class="olName"><b>'+esc(gptTitle_(L))+'</b><small>'+esc(ol_('loose',{n:l.length}))+'</small></span><button class="linkbtn inline" data-ollist="'+esc(L.id)+'">'+esc(ol_('open'))+'</button></div>'+olRows_(l, 'loose'+L.id, 3, L.canEdit)+'</section>'; }).join(''); }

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
function olForHtml_(N){ if(!olOn_() || olListOpen_()) return ''; return '<p class="olForL">'+esc(ol_('forWhat'))+'</p>'+olPickHtml_(N.part ? N.part.k+'|'+N.part.id : '', null, true); }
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
    if(S.gtNew && N.pick){ S.gtNew.part={ k:'project', id:d.saved }; render(); return; }
    if(T.put){ olPutGo_(T.put, key); return; }
    if(S.view==='gp4'){ g4T_().open={ k:'project', id:d.saved }; } else if(T.who==='week') T.who='mine';
    T.at=key; showMsg(ol_('made')); render(); olFocus_(); },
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
    if(!S.me || !olOn_()) return;
    var el=e.target.closest ? e.target.closest('[data-olwhob],[data-olall],[data-oladd],[data-ollist],[data-olback],[data-olput],[data-olputno],[data-olpick],[data-olnew],[data-olnewno],[data-olteam],[data-oled],[data-olstar],[data-olst],[data-oldel],[data-oldone],#olIn,#olInGo,#olNewGo,#olEdGo') : null;
    if(!el || el.disabled) return; var T=olT_(), a, p, x; if(el.id==='olIn') return;
    if((a=el.getAttribute('data-olwhob'))){ gpTap(); T.who=a; T.at=''; lsSet('gp-ol-who', a); render(); return; }
    if((a=el.getAttribute('data-olall'))){ T.all[a]=!T.all[a]; render(); return; }
    if((a=el.getAttribute('data-oladd'))){ gpTap(); T.at=a; render(); olFocus_(); return; }
    if((a=el.getAttribute('data-ollist'))){ gpTap(); T.list=true; S.gptList=a; S.gptDoneOpen=false; render(); window.scrollTo(0,0); return; }
    if(el.hasAttribute('data-olback')){ gpTap(); T.list=false; S.gtMenu=false; render(); window.scrollTo(0,0); return; }
    if((a=el.getAttribute('data-olput'))){ gpTap(); T.put=a; render(); return; }
    if(el.hasAttribute('data-olputno')){ T.put=''; render(); return; }
    if(el.hasAttribute('data-olpick')){ a=el.getAttribute('data-olpick'); gpTap(); if(T.put){ olPutGo_(T.put, a); return; } if(S.gtNew){ p=ppickSplit_(a); S.gtNew.part=a ? { k:p[0], id:p[1] } : null; render(); } return; }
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
