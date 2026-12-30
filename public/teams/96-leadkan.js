/* ==================== Leadership: one board, one agenda (Dec 2026, Andrew) ====================
   "Agenda items could be stuff that we talk about … we could push them into a project or a rock if we need to … agenda items won't show
   up in the projects, in the GP tasks, but the projects that we do make in the leadership Kanban board will show up in the projects,
   depending on what department it's in, or if it's a rock."

   - The Board (lkHtml_) holds only rocks and projects — To do · Doing · Done — and they are the very ones in GP Tasks (saveRock /
     saveProject), so moving one here moves it there. The leadership team's first; a chip each for the departments. A tap opens it in
     place (gdOneHtml_, GP Tasks' own page for one). An old project card of the meeting board still shows, and opens as it did.
   - The Agenda (lkAgendaHtml_) is its own list, in the meeting only: what we want to talk about, with no "what is it about". It is the
     same cards of the meeting board as before (nothing stored differently). A tap opens one: what did we decide, and what it becomes —
     talked about, a task, a project or a rock.
   - A one-off task (lkGiveHtml_) is a person and a day: it lands in their Inbox and is checked at the start of the next meeting.
   Drawn where GP Tasks is Inbox · Projects · Issues (gdBeta_); never in the Advisory Board's room. Words {en, km}, the Khmer is a draft. */
var LK_TX={
  lead:{en:'Leadership team',km:'ក្រុមដឹកនាំ'}, all:{en:'Every team',km:'គ្រប់ក្រុម'}, whose:{en:'Whose work',km:'ការងាររបស់អ្នកណា'},
  todo:{en:'To do',km:'ត្រូវធ្វើ'}, doing:{en:'Doing',km:'កំពុងធ្វើ'}, done:{en:'Done',km:'រួចរាល់'},
  rocks:{en:'Rocks · this quarter’s priorities',km:'ថ្មធំ · អាទិភាពត្រីមាសនេះ'}, projects:{en:'Projects',km:'គម្រោង'},
  noRocks:{en:'No rocks here yet.',km:'មិនទាន់មានថ្មធំនៅទីនេះទេ។'}, noProj:{en:'No projects here yet.',km:'មិនទាន់មានគម្រោងនៅទីនេះទេ។'},
  add:{en:'New',km:'ថ្មី'}, same:{en:'The same rocks and projects as in GP Tasks. Tap one to open it. Hold and drag it to move it.',km:'ថ្មធំ និងគម្រោងដដែលដូចក្នុង GP Tasks។ ចុចដើម្បីបើក។ ចុចឲ្យជាប់ហើយអូសដើម្បីផ្លាស់ទី។'},
  other:{en:'Other leadership tasks',km:'កិច្ចការផ្សេងៗរបស់ក្រុមដឹកនាំ'}, otherHint:{en:'Tasks in no project yet. Tap one to put it in a project.',km:'កិច្ចការដែលមិនទាន់នៅក្នុងគម្រោង។ ចុចមួយដើម្បីដាក់ក្នុងគម្រោង។'},
  moved:{en:'Moved to {c}',km:'បានផ្លាស់ទៅ {c}'}, loading:{en:'Loading…',km:'កំពុងផ្ទុក…'}, failed:{en:'Could not load. Pull down to try again.',km:'មិនអាចផ្ទុកបានទេ។ ទាញចុះដើម្បីព្យាយាមម្តងទៀត។'},
  board:{en:'Board',km:'ក្ដារ'}, boardSay:{en:'{r} rocks · {p} projects',km:'ថ្មធំ {r} · គម្រោង {p}'}, seeBoard:{en:'See the board',km:'មើលក្ដារ'},
  agWhat:{en:'What we want to talk about. It stays in the meeting. If it needs work, make it a task, a project or a rock.',km:'អ្វីដែលយើងចង់ពិភាក្សា។ វានៅតែក្នុងការប្រជុំ។ បើត្រូវការធ្វើការ សូមធ្វើជាកិច្ចការ គម្រោង ឬថ្មធំ។'},
  agPh:{en:'What do we need to talk about?',km:'តើយើងត្រូវពិភាក្សាអ្វី?'}, agAdd:{en:'Add',km:'បន្ថែម'}, agNone:{en:'Nothing to talk about yet.',km:'មិនទាន់មានអ្វីត្រូវពិភាក្សាទេ។'},
  every:{en:'Every meeting',km:'រាល់ការប្រជុំ'}, planned:{en:'Planned for today',km:'គ្រោងសម្រាប់ថ្ងៃនេះ'},
  decide:{en:'What did we decide? (you can leave this empty)',km:'តើយើងបានសម្រេចអ្វី? (អាចទុកទទេ)'}, becomes:{en:'What happens now?',km:'តើធ្វើអ្វីបន្ត?'},
  talked:{en:'Talked about it',km:'បានពិភាក្សាហើយ'}, mkTask:{en:'Give a task',km:'ផ្តល់កិច្ចការ'}, mkProj:{en:'Make a project',km:'ធ្វើជាគម្រោង'}, mkRock:{en:'Make a rock',km:'ធ្វើជាថ្មធំ'},
  what:{en:'What needs doing?',km:'តើត្រូវធ្វើអ្វី?'}, who:{en:'Who does it?',km:'អ្នកណាធ្វើ?'}, day:{en:'By which day?',km:'ត្រឹមថ្ងៃណា?'}, give:{en:'Give the task',km:'ផ្តល់កិច្ចការ'},
  oneOff:{en:'A task for someone (no project)',km:'កិច្ចការសម្រាប់នរណាម្នាក់ (គ្មានគម្រោង)'}, oneHint:{en:'It goes to their Inbox. We check it at the start of the next meeting.',km:'វាទៅប្រអប់សំបុត្ររបស់គេ។ យើងពិនិត្យវានៅដើមការប្រជុំបន្ទាប់។'},
  given:{en:'Given to {name}.',km:'បានផ្តល់ឲ្យ {name}។'}, needT:{en:'Write the task first.',km:'សរសេរកិច្ចការសិន។'}, needW:{en:'Choose who does it.',km:'ជ្រើសរើសអ្នកធ្វើ។'},
  dTalk:{en:'Talked about',km:'បានពិភាក្សា'}, dTask:{en:'Task for {name}: {t}',km:'កិច្ចការសម្រាប់ {name}៖ {t}'}, dProj:{en:'Now a project: {t}',km:'ឥឡូវជាគម្រោង៖ {t}'}, dRock:{en:'Now a rock: {t}',km:'ឥឡូវជាថ្មធំ៖ {t}'},
  offList:{en:'Off the agenda.',km:'ដកចេញពីរបៀបវារៈហើយ។'}, doneN:{en:'Talked about · {n}',km:'បានពិភាក្សា · {n}'}, back:{en:'Put it back',km:'ដាក់ត្រឡប់វិញ'},
  edit:{en:'Change the words',km:'កែពាក្យ'}, notes:{en:'Notes',km:'កំណត់ចំណាំ'}, save:{en:'Save',km:'រក្សាទុក'}, del:{en:'Delete',km:'លុប'}, delQ:{en:'Delete “{t}” from the agenda?',km:'លុប «{t}» ពីរបៀបវារៈ?'},
  from:{en:'{name} added it',km:'{name} បានបន្ថែម'}, newP:{en:'New project',km:'គម្រោងថ្មី'}, newR:{en:'New rock',km:'ថ្មធំថ្មី'},
  wAg:{en:'Something to talk about. It lives in the meeting only.',km:'អ្វីដែលត្រូវពិភាក្សា។ វានៅតែក្នុងការប្រជុំប៉ុណ្ណោះ។'},
  wTask:{en:'One thing, one person, one day. It goes to that person’s Inbox, and the next meeting starts by checking it.',km:'រឿងមួយ មនុស្សម្នាក់ ថ្ងៃមួយ។ វាទៅប្រអប់សំបុត្ររបស់គេ ហើយការប្រជុំបន្ទាប់ចាប់ផ្តើមដោយពិនិត្យវា។'},
  wProj:{en:'Work with more than one step. It is on this board and in GP Tasks, for whichever team it belongs to.',km:'ការងារដែលមានច្រើនជំហាន។ វានៅលើក្ដារនេះ និងក្នុង GP Tasks សម្រាប់ក្រុមដែលវាជារបស់។'},
  wRock:{en:'A project that is a top priority this quarter. Four at most for each team.',km:'គម្រោងដែលជាអាទិភាពខ្ពស់ត្រីមាសនេះ។ ច្រើនបំផុតបួនសម្រាប់ក្រុមនីមួយៗ។'},
  wH:{en:'Agenda, task, project, rock: which one is it?',km:'របៀបវារៈ កិច្ចការ គម្រោង ថ្មធំ៖ តើមួយណា?'}, agenda:{en:'Agenda',km:'របៀបវារៈ'}, task:{en:'Task',km:'កិច្ចការ'}, project:{en:'Project',km:'គម្រោង'}, rock:{en:'Rock',km:'ថ្មធំ'}
};
function lk_(k, v){ var x=LK_TX[k]||{}, s=(LANG==='km' && x.km) ? x.km : (x.en||k); if(v) Object.keys(v).forEach(function(i){ s=s.split('{'+i+'}').join(v[i]); }); return s; }
function lkOn_(){ return typeof gdBeta_==='function' && gdBeta_() && !brOn_(); }
function lkT_(){ return S.lk || (S.lk={ team:'lead', open:false, item:'', give:'', d:{} }); }
function lkHere_(){ return S.view==='ministry' && !!document.getElementById('lkPage'); }   // the board is on the screen: what GP Tasks' own taps open, opens in its place
function lkNeed_(){ pjNeed_(); if(!S.gpt && !S.gptLoading && !S.gptErr) setTimeout(function(){ if(!S.gpt && !S.gptLoading) gptLoad_(); }, 0); }
function lkHost_(){ return lkOn_() ? '<span id="lkHost" hidden></span>'+(S.gpt && pjT_().d ? gdSheetHtml_() : '') : ''; }   // GP Tasks' sheets (a task, New, Edit), once on the page

/* ---------- what is on the board ---------- */
function lkIs_(y){ var t0=lkT_().team; return y.campus===S.me.campus && y.dept!==ME_ROCK && (t0==='all' || y.dept===(t0==='lead' ? BL_DEPT : t0)); }
function lkRocks_(){ return gdRocksOf_('now').filter(lkIs_).map(function(r){ return { k:'rock', y:r, key:'rock|'+r.id }; }); }
function lkProjs_(all){
  var old=calIso_(new Date(Date.now()-30*86400000)), tc=S.meet && S.meet.todoCard;
  return ((pjT_().d||{}).projects||[]).filter(function(p){ return lkIs_(p) && (all || !(p.status==='done' && p.doneAt && p.doneAt.slice(0,10)<old)) && !(p.lead && p.id==='lc:'+tc); })
    .map(function(p){ return { k:p.lead ? 'card' : 'project', y:p, key:(p.lead ? 'card|' : 'project|')+p.id }; });
}
function lkCol_(i){ return i.k==='card' ? (i.y.status==='done' ? 'done' : i.y.status==='todo' ? 'todo' : 'doing') : gdCol3_(i); }
function lkCard_(i){
  var y=i.y, g=i.k==='card' ? { n:y.taskN||0, done:y.taskDone||0 } : gdProg_(i.k, y.id), m=[], late=y.due && lkCol_(i)!=='done' && y.due<todayStr();
  if(lkT_().team==='all') m.push('<span class="lkTeam">'+esc(pjTeamName_(y))+'</span>');
  if(y.owner) m.push('<span class="leadWho" title="'+esc(staffName_(y.owner)||'')+'">'+esc(initials(staffName_(y.owner)||''))+'</span>');
  if(y.due) m.push('<span class="leadDue'+(late?' late':'')+'">'+esc(hospDate_(y.due))+'</span>');
  if(g.n) m.push('<span class="leadTaskCount'+(g.done===g.n?' all':'')+'">☑ '+g.done+'/'+g.n+'</span>');
  return '<div class="leadCard gdKc '+gdDc_(i.k==='card' ? 'project' : i.k, y)+'" data-lkk="'+esc(i.key)+'" role="button" tabindex="0" aria-label="'+esc(y.title)+'"><div class="leadTitle">'+esc(y.title)+'</div>'+(m.length ? '<div class="leadMeta">'+m.join('')+'</div>' : '')+(i.k==='project' ? gdTag_('project', y) : '')+'</div>';
}
function lkLane_(k, head, items, none){
  return '<div class="gdGh">'+head+'</div>'+(items.length ? '<div class="leadCols" data-lklane="'+k+'">'+['todo','doing','done'].map(function(c){ var l=items.filter(function(i){ return lkCol_(i)===c; });
    return '<div class="leadCol" data-lkcol="'+c+'"><div class="leadColHead"><span>'+esc(lk_(c))+'</span><span class="leadColN">'+l.length+'</span></div>'+(c==='done' ? gdDoneCol_(l, lkCard_) : l.map(lkCard_).join(''))+'</div>'; }).join('')+'</div>' : '<p class="hint lkNone">'+esc(none)+'</p>');
}
function lkLeadTeam_(){ var t0=lkT_().team; return S.me.campus+'|'+(t0==='lead' || t0==='all' ? BL_DEPT : t0)+'|'; }

/* ---------- the board ---------- */
function lkHtml_(){
  var T=lkT_(), G=gdT_(), h='<div id="leadBoard"><div id="lkPage">'; lkNeed_();
  /* a project card begun on the Rocks tab or from a line of the notes: made as a shared project, in GP Tasks' own New sheet */
  if(S.leadForm && S.leadForm.type==='project' && !S.leadForm.id){ var f=S.leadForm, r0=f.rockId && rkFind_(f.rockId); S.leadForm=null;
    G.sheet={ k:'newp', kind:'project', text:f.title||'', note:f.notes||'', due:f.due||'', rockId:f.rockId||'', team:r0 ? pjKey_(r0) : lkLeadTeam_() }; }
  if(!S.gpt || !pjT_().d || !S.lead) return h+'<div class="card"><p class="sub" style="margin:0">'+esc(S.gptErr || pjT_().err || S.leadErr ? lk_('failed') : lk_('loading'))+'</p></div></div></div>';
  gdKm_();
  if(T.open && G.at && (ppickSplit_(G.at)[0]==='rock' ? rkFind_(ppickSplit_(G.at)[1]) : gdProj_(ppickSplit_(G.at)[1]))) return h+gdOneHtml_(G.at)+'</div></div>';
  T.open=false;
  var deps=Object.keys(getDepartments(S.me.campus)).filter(function(d){ return d!==BL_DEPT; }), R=lkRocks_(), P=lkProjs_();
  h+='<div class="lkBar"><select id="lkTeam" aria-label="'+esc(lk_('whose'))+'">'+[['lead', lk_('lead')], ['all', lk_('all')]].concat(deps.map(function(d){ return [d, t(d)]; })).map(function(o){ return '<option value="'+esc(o[0])+'"'+(T.team===o[0]?' selected':'')+'>'+esc(o[1])+'</option>'; }).join('')+'</select>'+
    '<button class="btn small" id="lkNew" data-lknew="project">＋ '+esc(lk_('add'))+'</button></div>'+
    '<div class="g4LeadBoard" id="lkBoard">'+lkLane_('rock', '🪨 '+esc(lk_('rocks')), R, lk_('noRocks'))+lkLane_('project', '📁 '+esc(lk_('projects')), P, lk_('noProj'))+'</div><p class="hint">'+esc(lk_('same'))+'</p>';
  if(T.team==='lead' || T.team==='all'){ var L=S.gpt.lists.filter(function(x){ return x.scope==='dept' && x.dept===BL_DEPT && x.campus===S.me.campus; })[0], onCard={}; (S.lead.cards||[]).forEach(function(c){ if(c.type==='project' && c.id!==(S.meet && S.meet.todoCard) && c.title!==t('Meeting tasks')) leadTasks_(c).forEach(function(k){ onCard[k.id]=1; }); });
    var loose=L ? gdSort_(gdIn_('list|'+L.id).filter(function(x){ return !x.done && !onCard[x.leadId]; })) : [];
    if(loose.length) h+='<details class="card lkOther" id="lkOther"'+(T.other?' open':'')+'><summary>📌 '+esc(lk_('other'))+' <span class="leadColN">'+loose.length+'</span></summary><p class="hint" style="margin:4px 0 0">'+esc(lk_('otherHint'))+'</p>'+loose.map(function(x){ return gdRow_(x, { np:true }); }).join('')+'</details>'; }
  if(S.leadForm) h+=leadFormHtml_();
  return h+'</div></div>';
}
function lkOpen_(key){
  var p=ppickSplit_(key); gpTap();
  if(p[0]==='card'){ var c=((S.lead||{}).cards||[]).filter(function(x){ return 'lc:'+x.id===p[1]; })[0]; if(c){ S.leadForm=JSON.parse(JSON.stringify(c)); render(); } return; }
  gdGo_('projects', key);
}
function lkMove_(key, to){
  var p=ppickSplit_(key), it=lkRocks_().concat(lkProjs_()).filter(function(i){ return i.key===key; })[0]; if(!it || lkCol_(it)===to) return;
  if(p[0]==='card'){ var c=S.lead.cards.filter(function(x){ return 'lc:'+x.id===p[1]; })[0], cols=leadCols_(), open=cols.filter(function(x){ return !x.done; }), col=to==='done' ? leadDoneId_() : ((to==='todo' ? open[0] : open[1]||open[0])||{}).id; if(!c || !col || S.busy) return;
    S.busy=true; run('saveLeadCard',[S.auth.user, S.auth.pin, Object.assign({}, c, { col:col })],function(d){ S.busy=false; if(d && d.ok){ S.lead=d; it.y.status=to; showMsg(lk_('moved',{ c:lk_(to) })); } else showMsg(t('Could not save')); render(); }, function(){ S.busy=false; showMsg(t('Could not save')); render(); }); return; }
  var x=pjFind_(p[0], p[1]); if(!x) return; if(!x.can){ showMsg(pj_('noWay')); return; }
  pjSave_(x, { status:to }, function(){ showMsg(lk_('moved',{ c:lk_(to) })); if(to==='done') gdStamp_(key); lkMeet_(); });
}
function lkMeet_(){ if(S.meet) setTimeout(function(){ lmLoad_(true); }, 0); }   // the meeting reads the same rocks and tasks: ask it again after one changed here

/* ---------- a task given to someone: what, who, which day ---------- */
function lkGiveHtml_(key, preset){
  var T=lkT_(), D=T.d, w='w:'+key, o='o:'+key, y='y:'+key; if(D[w]==null) D[w]=preset||''; if(!D[y]) D[y]=l10AddDays_(7);
  return '<div class="lkGive" data-lkgive="'+esc(key)+'"><label class="f" for="lkW_'+esc(key)+'">'+esc(lk_('what'))+'</label><input type="text" id="lkW_'+esc(key)+'" data-lkd="'+esc(w)+'" maxlength="200" value="'+esc(D[w])+'">'+
    '<label class="f">'+esc(lk_('who'))+'</label><div class="chips">'+leadOwnerOptions_().map(function(p){ var on=D[o]===p.id; return '<button class="hospChip'+(on?' on':'')+'" data-lkwho="'+esc(key)+'|'+esc(p.id)+'" aria-pressed="'+on+'">'+esc(firstName_(p.name))+'</button>'; }).join('')+'</div>'+
    '<label class="f" for="lkY_'+esc(key)+'">'+esc(lk_('day'))+'</label><input type="date" id="lkY_'+esc(key)+'" data-lkd="'+esc(y)+'" value="'+esc(D[y])+'"><button class="btn small" data-lkgo="'+esc(key)+'">'+esc(lk_('give'))+'</button></div>';
}
function lkGive_(key){
  var T=lkT_(), D=T.d, v=String(D['w:'+key]||'').trim(), who=D['o:'+key]||'', c=key==='one' ? null : lkItem_(key);
  if(!v){ showMsg(lk_('needT')); return; } if(!who){ showMsg(lk_('needW')); return; }
  lmCall_('leadMeetTodo',[{ text:v, owner:who, due:D['y:'+key]||'', cardTitle:t('Meeting tasks') }], function(){ ['w:','o:','y:'].forEach(function(k){ delete D[k+key]; }); T.give=''; S.gpt=null;
    var nm=lmFirst_(who); showMsg(lk_('given',{ name:nm })); if(c) setTimeout(function(){ lkSettle_(c.id, lk_('dTask',{ name:nm, t:v })); }, 0); });
}
/* under the meeting's rocks & projects, and on the agenda: start something new without leaving the page */
function lkAddHtml_(){
  var T=lkT_(), one=T.give==='one';
  return '<div class="lkAdds"><div class="btnRow"><button class="btn ghost small" data-lknew="project">📁 '+esc(lk_('newP'))+'</button><button class="btn ghost small" data-lknew="rock">🪨 '+esc(lk_('newR'))+'</button></div>'+
    '<button class="lkOne" data-lkone="1" aria-expanded="'+one+'">✅ '+esc(lk_('oneOff'))+' <span aria-hidden="true">'+(one?'▾':'›')+'</span></button>'+(one ? '<p class="hint" style="margin:2px 0 0">'+esc(lk_('oneHint'))+'</p>'+lkGiveHtml_('one') : '')+'</div>';
}

/* ---------- the agenda ---------- */
function lkItem_(id){ return ((S.lead||{}).cards||[]).filter(function(c){ return c.id===id; })[0]||null; }
function lkSettle_(cid, words, after){   // off the agenda, with what came of it written on it (and in the meeting's record while one is running)
  var T=lkT_(), dec=String(T.d['dec:'+cid]||'').trim(), c=lkItem_(cid); if(!c) return;
  lmCall_('leadMeetSolve',[{ cardId:cid, issue:'', decision:[dec, words].filter(Boolean).join(' · ') || lk_('dTalk') }], function(){ delete T.d['dec:'+cid]; T.item=''; T.give=''; showMsg(lk_('offList')); if(after) after(); });
}
function lkSaveCard_(c, ch, msg, after){
  if(S.busy) return; S.busy=true; var end=function(m){ S.busy=false; if(m) showMsg(m); render(); };
  run('saveLeadCard',[S.auth.user, S.auth.pin, Object.assign({}, c, ch)],function(d){ if(d && d.ok){ S.lead=d; if(after) after(); } end(d && d.ok ? msg : t('Could not save')); }, function(){ end(t('No connection — try again when you are online.')); });
}
function lkItemHtml_(c){
  var T=lkT_(), open=T.item===c.id, ed=T.edit===c.id, by=c.owner||c.createdBy, h='<div class="lkItem'+(open?' open':'')+'" data-lkitem="'+esc(c.id)+'"><button class="lkItemH" data-lkopen="'+esc(c.id)+'" aria-expanded="'+open+'"><span class="lkDot" aria-hidden="true"></span><span class="lkItemT"><b>'+esc(c.title)+'</b>'+(by && staffName_(by) ? '<small>'+esc(lk_('from',{ name:firstName_(staffName_(by)) }))+'</small>' : '')+'</span><span aria-hidden="true">'+(open?'▾':'›')+'</span></button>';
  if(!open) return h+'</div>';
  if(ed) return h+'<div class="lkItemB"><input type="text" data-lkd="et:'+esc(c.id)+'" id="lkEt" maxlength="160" value="'+esc(T.d['et:'+c.id]==null ? c.title : T.d['et:'+c.id])+'" aria-label="'+esc(lk_('agPh'))+'"><label class="f" for="lkEn">'+esc(lk_('notes'))+'</label><textarea id="lkEn" data-lkd="en:'+esc(c.id)+'" rows="3" maxlength="2000">'+esc(T.d['en:'+c.id]==null ? c.notes||'' : T.d['en:'+c.id])+'</textarea>'+
    '<div class="btnRow"><button class="btn small" data-lkesave="'+esc(c.id)+'">'+esc(lk_('save'))+'</button><button class="btn ghost small teamDelete" data-lkdel="'+esc(c.id)+'">'+esc(lk_('del'))+'</button></div></div></div>';
  h+='<div class="lkItemB">'+(c.notes ? '<p class="sub lmIssueNotes">'+esc(c.notes)+'</p>' : '');
  if(T.give===c.id) return h+lkGiveHtml_(c.id, c.title)+'</div></div>';
  return h+'<textarea data-lkd="dec:'+esc(c.id)+'" rows="2" maxlength="400" placeholder="'+esc(lk_('decide'))+'" aria-label="'+esc(lk_('decide'))+'">'+esc(T.d['dec:'+c.id]||'')+'</textarea>'+
    '<div class="lkBec" role="group" aria-label="'+esc(lk_('becomes'))+'"><button class="btn small" data-lkbec="talk|'+esc(c.id)+'">✓ '+esc(lk_('talked'))+'</button><button class="btn ghost small" data-lkbec="task|'+esc(c.id)+'">✅ '+esc(lk_('mkTask'))+'</button><button class="btn ghost small" data-lkbec="project|'+esc(c.id)+'">📁 '+esc(lk_('mkProj'))+'</button><button class="btn ghost small" data-lkbec="rock|'+esc(c.id)+'">🪨 '+esc(lk_('mkRock'))+'</button></div>'+
    '<button class="linkbtn inline" data-lkedit="'+esc(c.id)+'">✏️ '+esc(lk_('edit'))+'</button></div></div>';
}
function lkAgendaHtml_(inRun){
  var T=lkT_(), h='<div id="'+(inRun ? 'lmIssues' : 'leadBoard')+'"><div id="lkAgenda">'; lkNeed_();
  if(!S.lead) return h+'<div class="card"><p class="sub" style="margin:0">'+esc(S.leadErr || lk_('loading'))+'</p></div></div></div>';
  var items=lmIssues_(), st=S.lead.standing||[], done=leadDoneId_(), cut=calIso_(new Date(Date.now()-30*86400000)), old=(S.lead.cards||[]).filter(function(c){ return c.type!=='project' && c.col===done && String(c.doneAt||'').slice(0,10)>=cut; }).sort(function(a, b){ return String(b.doneAt||'').localeCompare(String(a.doneAt||'')); });
  h+=(inRun ? '' : '<p class="hint" style="margin:0 0 8px">'+esc(lk_('agWhat'))+'</p>')+
    '<div class="lmAddRow"><input type="text" id="lkAgIn" data-lkd="new" maxlength="160" value="'+esc(T.d['new']||'')+'" placeholder="'+esc(lk_('agPh'))+'" aria-label="'+esc(lk_('agPh'))+'"><button class="btn small" id="lkAgAdd">'+esc(lk_('agAdd'))+'</button></div>';
  if(st.length) h+='<p class="hint lkEvery"><b>'+esc(lk_('every'))+':</b> '+st.map(function(x){ return esc(x.title); }).join(' · ')+'</p>';
  if(inRun){ var tr=leadTuesFor_(lmM_().run.date), sug=((tr && tr.topics)||[]).filter(function(x){ return !(S.lead.cards||[]).some(function(c){ return c.title.toLowerCase()===String(x).toLowerCase(); }); });
    if(sug.length) h+='<div class="lbListH">📌 '+esc(lk_('planned'))+'</div><div class="chips">'+sug.map(function(x){ return '<button class="hospChip" data-lkplan="'+esc(x)+'">＋ '+esc(x)+'</button>'; }).join('')+'</div>'; }
  h+='<div class="card lkList">'+(items.length ? items.map(lkItemHtml_).join('') : '<p class="sub" style="margin:0">'+esc(lk_('agNone'))+'</p>')+'</div>';
  if(old.length) h+='<details class="lkOld" id="lkOld"'+(T.old?' open':'')+'><summary>✓ '+esc(lk_('doneN',{ n:old.length }))+'</summary>'+old.slice(0, 40).map(function(c){ var last=String(c.notes||'').split('\n').filter(function(l){ return /^✅/.test(l); }).pop();
    return '<div class="lkOldR"><span><b>'+esc(c.title)+'</b>'+(last ? '<small>'+esc(last.replace(/^✅\s*\d{4}-\d{2}-\d{2}\s*—\s*/,''))+'</small>' : '')+'</span><button class="linkbtn inline" data-lkback="'+esc(c.id)+'">'+esc(lk_('back'))+'</button></div>'; }).join('')+'</details>';
  if(typeof pipAgendaHtml_==='function') h+=pipAgendaHtml_();   // the staff a mentor has brought (33-pip.js)
  if(inRun) h+=lkAddHtml_()+'<div class="lmSeeBoard"><button class="linkbtn inline" data-leadtab="board" data-lmfilter="project">🧩 '+esc(lk_('seeBoard'))+'</button></div>';
  return h+'</div></div>';
}
function lkWhatHtml_(){
  var row=function(i, a, b){ return '<li><b>'+i+' '+esc(lk_(a))+'</b> — '+esc(lk_(b))+'</li>'; };
  return '<details class="card lmWhat" id="lmWhat"'+(lmT_().what?' open':'')+'><summary class="goalCardTitle">❓ '+esc(lk_('wH'))+'</summary><ul class="lmWhatList">'+row('🗒️','agenda','wAg')+row('✅','task','wTask')+row('📁','project','wProj')+row('🪨','rock','wRock')+'</ul></details>';
}

/* ---------- leadership's shared projects in the meeting's Rocks & projects (94-l10.js) ---------- */
function lkRunItems_(){
  if(!lkOn_()) return []; lkNeed_(); if(!S.gpt || !pjT_().d) return [];
  var by={}; ((S.lead||{}).cards||[]).forEach(function(c){ leadTasks_(c).forEach(function(k){ by[k.id]={ c:c, k:k }; }); });
  return pjT_().d.projects.filter(function(p){ return !p.lead && p.campus===S.me.campus && p.dept===BL_DEPT && p.status!=='done'; }).map(function(p){
    return { k:'project', id:p.id, x:p, title:p.title, owner:p.owner||'', off:false, tasks:gdIn_('project|'+p.id).map(function(g){ var b=g.leadId && by[g.leadId]; return b ? { text:b.k.text, done:!!b.k.done, owner:b.k.owner||'', due:b.k.due||'', key:b.c.id+'|'+b.k.id } : { text:g.title, done:!!g.done, owner:(g.assignees||[])[0]||'', due:g.due||'', gid:g.id }; }) }; });
}

/* ---------- the taps ---------- */
function bindLk_(){
  if(!document.getElementById('lkHost')) return;
  var T=lkT_(), all=function(sel, fn){ document.querySelectorAll(sel).forEach(function(b){ b.onclick=function(){ gpTap(); fn(b); }; }); }, at=function(b, a){ return b.getAttribute(a); };
  document.querySelectorAll('[data-lkd]').forEach(function(i){ i.oninput=i.onchange=function(){ T.d[at(i,'data-lkd')]=i.value; }; });
  var kb=document.getElementById('lkBoard');
  if(kb){ leadDrag_(lkOpen_, lkMove_, { board:kb, card:'data-lkk', col:'data-lkcol' }); kb.querySelectorAll('[data-lkk]').forEach(function(el){ el.onkeydown=function(e){ if(e.key==='Enter' || e.key===' '){ e.preventDefault(); lkOpen_(at(el,'data-lkk')); } }; }); }
  var tm=document.getElementById('lkTeam'); if(tm) tm.onchange=function(){ T.team=tm.value; render(); };
  ['other','old'].forEach(function(k){ var d=document.getElementById(k==='old' ? 'lkOld' : 'lkOther'); if(d) d.ontoggle=function(){ T[k]=d.open; }; });
  all('[data-lknew]', function(b){ if(S.gpt && pjT_().d) gdOpenSheet_({ k:'newp', kind:at(b,'data-lknew'), text:'', team:document.getElementById('lkBoard') && b.id==='lkNew' ? lkLeadTeam_() : S.me.campus+'|'+BL_DEPT+'|' }, 'gdPName'); });
  all('[data-lkone]', function(){ T.give=T.give==='one' ? '' : 'one'; T.item=''; render(); });
  all('[data-lkwho]', function(b){ var v=at(b,'data-lkwho'), i=v.lastIndexOf('|'); T.d['o:'+v.slice(0, i)]=v.slice(i+1); render(); });
  all('[data-lkgo]', function(b){ lkGive_(at(b,'data-lkgo')); });
  var add=function(){ var v=String(T.d['new']||'').trim(), i=document.getElementById('lkAgIn'); if(!v){ if(i) i.focus(); return; } T.d['new']=''; if(i) i.value=''; lmDrop_(v); };
  all('#lkAgAdd', add); var ai=document.getElementById('lkAgIn'); if(ai) ai.onkeydown=function(e){ if(e.key==='Enter'){ e.preventDefault(); add(); } };
  all('[data-lkplan]', function(b){ lmDrop_(at(b,'data-lkplan')); });
  all('[data-lkopen]', function(b){ var id=at(b,'data-lkopen'); T.item=T.item===id ? '' : id; T.give=''; T.edit=''; render(); });
  all('[data-lkedit]', function(b){ T.edit=at(b,'data-lkedit'); render(); });
  all('[data-lkesave]', function(b){ var id=at(b,'data-lkesave'), c=lkItem_(id), v=T.d['et:'+id]==null ? c.title : T.d['et:'+id].trim(); if(!v){ showMsg(t('Give the card a title first.')); return; }
    lkSaveCard_(c, { title:v, notes:T.d['en:'+id]==null ? c.notes||'' : T.d['en:'+id] }, t('Card saved'), function(){ delete T.d['et:'+id]; delete T.d['en:'+id]; T.edit=''; }); });
  all('[data-lkdel]', function(b){ var c=lkItem_(at(b,'data-lkdel')); if(!c || !gpAsk_(lk_('delQ',{ t:c.title })) || S.busy) return; S.busy=true;
    run('deleteLeadCard',[S.auth.user, S.auth.pin, c.id],function(d){ S.busy=false; if(d && d.ok){ S.lead=d; T.item=''; T.edit=''; } else showMsg(t('Could not save')); render(); }, function(){ S.busy=false; showMsg(t('Could not save')); render(); }); });
  all('[data-lkback]', function(b){ var c=lkItem_(at(b,'data-lkback')); if(c) lkSaveCard_(c, { col:lmFirstCol_() }, t('On the agenda.')); });
  all('[data-lkbec]', function(b){ var v=ppickSplit_(at(b,'data-lkbec')), c=lkItem_(v[1]); if(!c) return;
    if(v[0]==='talk') return lkSettle_(c.id, ''); if(v[0]==='task'){ T.give=c.id; T.d['w:'+c.id]=c.title; render(); return; }
    if(S.gpt && pjT_().d) gdOpenSheet_({ k:'newp', kind:v[0], text:c.title, note:c.notes||'', team:S.me.campus+'|'+BL_DEPT+'|', card:c.id }, 'gdPName'); });
}
