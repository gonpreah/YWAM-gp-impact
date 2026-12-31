/* ==================== Campus Collab (31 Dec 2026, Andrew) ====================
   "How both campuses can be working collaboratively … another structure like YWAM GP, which is both campuses … its own leadership Kanban board …
   just people in both leadership in Poipet and Siem Reap … then when you click on it you can add the person in that ministry or department in
   with that project or task or list … so that it can work together as a whole."

   One page (`S.view='collab'`, ☰ → Campus Collab, an icon on Campus Leadership's page, `?view=collab`):
   - Board: YWAM GP's rocks this quarter and the shared projects, To do · Doing · Done, held and dragged as leadership's own board is.
     They are GP Tasks' very own (campus 'gp' in the rocks, projects and tasks stores), so one moved here moves there.
   - To talk about: what both teams want to discuss; it can become a task or a project (the same issues as GP Tasks').
   - Who: the two leadership teams side by side.
   A card opens in its place, GP Tasks' own page for one (gdOneHtml_). ＋ Add people takes anyone from either campus, by name or a whole ministry
   at once (clbMinHtml_: GP Music in Siem Reap and in Poipet). Someone added sees that one project in their GP Tasks and nothing else here.
   The same adding works on a ministry's own project, rock or list. The server decides everything (api.js collabIn_). Words {en, km}, the Khmer a draft. */
var CLB_TX={
  t:{en:'Campus Collab',km:'សហការមូលដ្ឋានទាំងពីរ'}, short:{en:'Collab',km:'សហការ'}, lead:{en:'Siem Reap and Poipet, working on it together.',km:'សៀមរាប និងប៉ោយប៉ែត ធ្វើការជាមួយគ្នា។'},
  back:{en:'My Home',km:'ទំព័រដើម'}, backL:{en:'My Ministry',km:'ការបម្រើ'},
  board:{en:'Board',km:'ក្ដារ'}, talk:{en:'To talk about',km:'ត្រូវពិភាក្សា'}, who:{en:'Who',km:'អ្នកណា'},
  rocks:{en:'Rocks · both campuses this quarter',km:'ថ្មធំ · មូលដ្ឋានទាំងពីរ ត្រីមាសនេះ'}, projects:{en:'Projects together',km:'គម្រោងរួម'},
  noR:{en:'No rocks for both campuses yet.',km:'មិនទាន់មានថ្មធំសម្រាប់មូលដ្ឋានទាំងពីរទេ។'}, noP:{en:'No projects together yet. Start one, then add people from either campus.',km:'មិនទាន់មានគម្រោងរួមទេ។ ចាប់ផ្តើមមួយ រួចបន្ថែមមនុស្សពីមូលដ្ឋានណាក៏បាន។'},
  add:{en:'New',km:'ថ្មី'}, hint:{en:'Tap one to open it and add people. Hold and drag it to move it.',km:'ចុចមួយដើម្បីបើក និងបន្ថែមមនុស្ស។ ចុចឲ្យជាប់ ហើយអូសដើម្បីផ្លាស់។'},
  sees:{en:'Both leadership teams see this page. Anyone else sees only what you add them to.',km:'ក្រុមដឹកនាំទាំងពីរឃើញទំព័រនេះ។ អ្នកផ្សេងឃើញតែអ្វីដែលអ្នកបន្ថែមពួកគេប៉ុណ្ណោះ។'},
  loading:{en:'Loading…',km:'កំពុងផ្ទុក…'}, failed:{en:'Could not load. Pull down to try again.',km:'មិនអាចផ្ទុកបានទេ។ ទាញចុះដើម្បីព្យាយាមម្តងទៀត។'},
  other:{en:'Other tasks together',km:'កិច្ចការរួមផ្សេងទៀត'}, moved:{en:'Moved to {c}',km:'បានផ្លាស់ទៅ {c}'},
  talkS:{en:'Things both teams need to talk about. Make it a task or a project when you know what to do.',km:'អ្វីដែលក្រុមទាំងពីរត្រូវពិភាក្សា។ ធ្វើវាជាកិច្ចការ ឬគម្រោង ពេលដឹងថាត្រូវធ្វើអ្វី។'},
  talkPh:{en:'What do we need to talk about?',km:'តើយើងត្រូវពិភាក្សាអ្វី?'}, addB:{en:'Add',km:'បន្ថែម'}, talkNo:{en:'Nothing to talk about yet.',km:'មិនទាន់មានអ្វីត្រូវពិភាក្សាទេ។'},
  mkT:{en:'Make a task',km:'ធ្វើជាកិច្ចការ'}, mkP:{en:'Make a project',km:'ធ្វើជាគម្រោង'}, done:{en:'Talked about it',km:'បានពិភាក្សាហើយ'}, by:{en:'{name} added it',km:'{name} បានបន្ថែម'},
  inIt:{en:'In this one',km:'នៅក្នុងនេះ'}, minQ:{en:'Or choose a ministry, both campuses',km:'ឬជ្រើសរើសការបម្រើ មូលដ្ឋានទាំងពីរ'}, minPick:{en:'Choose a ministry…',km:'ជ្រើសរើសការបម្រើ…'},
  all:{en:'Add all {n}',km:'បន្ថែមទាំង {n}'}, none:{en:'Nobody here yet',km:'មិនទាន់មាននរណាទេ'}, max:{en:'Twenty people at most.',km:'ច្រើនបំផុតម្ភៃនាក់។'}, isIn:{en:'added',km:'បានបន្ថែម'}
};
function clb_(k, v){ var x=CLB_TX[k]||{en:k}, s=(LANG==='km' && x.km) ? x.km : x.en; Object.keys(v||{}).forEach(function(i){ s=s.split('{'+i+'}').join(v[i]); }); return s; }
var CLB_C={ siemreap:{en:'Siem Reap',km:'សៀមរាប'}, poipet:{en:'Poipet',km:'ប៉ោយប៉ែត'} };
function clbCampus_(id){ var c=CLB_C[id]; return c ? (LANG==='km' ? c.km : c.en) : id; }
function clbOn_(){ return !!S.me && clbIn_() && !S.guest && !S.student && !S.board && !S.teamApp && !S.demo && typeof pjOn_==='function' && pjOn_() && typeof gdBeta_==='function' && gdBeta_(); }
function clbT_(){ return S.clb || (S.clb={ tab:'board', at:'', from:'', other:false, min:'' }); }
function clbHere_(){ return S.view==='collab' && !!document.getElementById('clbPage'); }
function clbOpen_(from){ var C=clbT_(); gpTap(); C.from=from||''; C.at=''; C.tab='board'; gdT_().sheet=null; S.view='collab'; if(pjT_().d) pjLoad_(); render(); window.scrollTo(0,0); }
function clbKey_(){ return GP_ROCK.campus+'|'+GP_ROCK.dept+'|'; }
function clbItems_(k, all){
  var old=calIso_(new Date(Date.now()-30*86400000));
  if(k==='rock') return gdRocksOf_('now').filter(function(r){ return r.campus===GP_ROCK.campus; }).map(function(r){ return { k:'rock', y:r, key:'rock|'+r.id }; });
  return ((pjT_().d||{}).projects||[]).filter(function(p){ return !p.lead && p.campus===GP_ROCK.campus && (all || !(p.status==='done' && p.doneAt && p.doneAt.slice(0,10)<old)); }).sort(function(a, b){ return gdPn_(a)-gdPn_(b) || String(a.title).localeCompare(b.title); }).map(function(p){ return { k:'project', y:p, key:'project|'+p.id }; });
}
/* everyone with a hand in it, and how many from each campus */
function clbPeople_(i){ var ids=gdInIds_(i.key); gdIn_(i.key).forEach(function(x){ ids=ids.concat(x.assignees||[]); }); return ids.filter(function(id, n, a){ return id && a.indexOf(id)===n; }); }
function clbCard_(i){
  var y=i.y, g=gdProg_(i.k, y.id), ids=clbPeople_(i), m=[], late=y.due && gdCol3_(i)!=='done' && y.due<todayStr();
  var n=CAMPUSES.map(function(c){ return { c:c, n:ids.filter(function(id){ return (gptPerson_(id)||{}).campus===c.id; }).length }; }).filter(function(x){ return x.n; });
  if(ids.length) m.push(gdFaces_(ids));
  if(y.due) m.push('<span class="leadDue'+(late?' late':'')+'">'+esc(hospDate_(y.due))+'</span>');
  if(g.n) m.push('<span class="leadTaskCount'+(g.done===g.n?' all':'')+'">☑ '+g.done+'/'+g.n+'</span>');
  return '<div class="leadCard gdKc clbCard" data-clbk="'+esc(i.key)+'" role="button" tabindex="0" aria-label="'+esc(y.title)+'"><div class="leadTitle">'+esc(y.title)+'</div>'+(m.length ? '<div class="leadMeta">'+m.join('')+'</div>' : '')+(n.length ? '<div class="clbWhere">'+n.map(function(x){ return '<span class="clbC-'+esc(x.c.id)+'">'+esc(clbCampus_(x.c.id))+' '+x.n+'</span>'; }).join('')+'</div>' : '')+(g.n ? '<div class="leadOkrLine">'+gdBar_(g.pct)+'</div>' : '')+'</div>';
}
function clbLane_(k, head, none){
  var items=clbItems_(k);
  return '<div class="gdGh">'+head+'</div>'+(items.length ? '<div class="leadCols" data-clblane="'+k+'">'+['todo','doing','done'].map(function(c){ var l=items.filter(function(i){ return gdCol3_(i)===c; });
    return '<div class="leadCol" data-clbcol="'+c+'"><div class="leadColHead"><span>'+esc(lk_(c))+'</span><span class="leadColN">'+l.length+'</span></div>'+(c==='done' ? gdDoneCol_(l, clbCard_) : l.map(clbCard_).join(''))+'</div>'; }).join('')+'</div>' : '<p class="gdNone">'+esc(none)+'</p>');
}
function clbIssues_(){ return ((pjT_().d||{}).issues||[]).filter(function(i){ return i.campus===GP_ROCK.campus && i.status==='open'; }).sort(function(a, b){ return String(b.at||'').localeCompare(String(a.at||'')); }); }
function clbHtml_(){
  var C=clbT_(), G=gdT_(), h='<div id="clbPage">', top='<button class="linkbtn" id="clbBack" style="text-align:left">← '+esc(clb_(C.from==='lead' ? 'backL' : 'back'))+'</button><h2>🤝 '+esc(clb_('t'))+'</h2>'; lkNeed_();
  if(!S.gpt || !pjT_().d) return h+top+'<div class="card"><p class="sub" style="margin:0">'+esc(S.gptErr || pjT_().err ? clb_('failed') : clb_('loading'))+'</p></div></div>';
  gdKm_();
  if(G.at){ C.at=G.at; G.at=''; }   // something made a project here (from To talk about)
  var p=ppickSplit_(C.at||''); if(C.at && (p[0]==='rock' ? rkFind_(p[1]) : gdProj_(p[1]))) return h+'<button class="linkbtn" id="clbUp" style="text-align:left">← '+esc(clb_('t'))+'</button>'+gdOneHtml_(C.at)+gdSheetHtml_()+'</div>';
  C.at='';
  var iss=clbIssues_();
  h+=top+'<p class="gdLead">'+esc(clb_('lead'))+'</p><div class="ctSeg" id="clbTabs" role="tablist">'+[['board',clb_('board')],['talk',clb_('talk')+(iss.length ? ' · '+iss.length : '')],['who',clb_('who')]].map(function(o){ var on=C.tab===o[0]; return '<button class="ctTab'+(on?' on':'')+'" role="tab" aria-selected="'+on+'" data-clbtab="'+o[0]+'">'+esc(o[1])+'</button>'; }).join('')+'</div>';
  if(C.tab==='talk'){
    h+='<p class="hint" style="margin:0 0 8px">'+esc(clb_('talkS'))+'</p><div class="gdAddIn"><b aria-hidden="true">+</b><input type="text" id="clbIn" maxlength="200" autocomplete="off" enterkeyhint="done" placeholder="'+esc(clb_('talkPh'))+'" aria-label="'+esc(clb_('talkPh'))+'" value="'+esc(C.text||'')+'"><button class="gdPill" id="clbAdd">'+esc(clb_('addB'))+'</button></div>'+
      (iss.map(function(i){ return '<div class="gdIss" data-clbiss="'+esc(i.id)+'"><b>'+esc(i.title)+'</b>'+(i.note ? '<p>'+esc(i.note)+'</p>' : '')+'<small>'+esc(clb_('by',{ name:firstName_(staffName_(i.by)||'') }))+'</small><div class="gdActs"><button class="gdPill pri" data-gda="itask" data-gdid="'+esc(i.id)+'">'+esc(clb_('mkT'))+'</button><button class="gdPill" data-gda="iproj" data-gdid="'+esc(i.id)+'">'+esc(clb_('mkP'))+'</button><button class="gdPill" data-gda="isolve" data-gdid="'+esc(i.id)+'">✓ '+esc(clb_('done'))+'</button></div></div>'; }).join('') || '<p class="gdNone">'+esc(clb_('talkNo'))+'</p>');
  } else if(C.tab==='who'){
    h+='<div class="clbWho">'+CAMPUSES.map(function(c){ var l=(S.roster||[]).filter(function(q){ return q.campus===c.id && q.dept===BL_DEPT; }).sort(function(a, b){ return String(a.name).localeCompare(b.name); });
      return '<div class="card" data-clbteam="'+esc(c.id)+'"><h3 class="clbC-'+esc(c.id)+'">'+esc(clbCampus_(c.id))+'</h3>'+(l.map(function(q){ return '<button class="clbP" data-person="'+esc(q.id)+'">'+avatarHtml(q, 'gdFace')+'<span><b>'+esc(q.name)+'</b><small>'+esc(orgTitleOf_(q)||t(q.ministry||''))+'</small></span></button>'; }).join('') || '<p class="gdNone">'+esc(clb_('none'))+'</p>')+'</div>'; }).join('')+'</div><p class="hint">'+esc(clb_('sees'))+'</p>';
  } else {
    var L=S.gpt.lists.filter(function(x){ return x.campus===GP_ROCK.campus && !x.onlyAssigned; })[0], loose=L ? gdSort_(gdIn_('list|'+L.id).filter(function(x){ return !x.done; })) : [];
    h+='<div class="lkBar"><p class="hint" style="margin:0">'+esc(clb_('hint'))+'</p><button class="btn small" id="clbNew">＋ '+esc(clb_('add'))+'</button></div><div class="g4LeadBoard" id="clbBoard">'+clbLane_('project', '📁 '+esc(clb_('projects')), clb_('noP'))+clbLane_('rock', '🪨 '+esc(clb_('rocks')), clb_('noR'))+'</div>'+
      (loose.length ? '<details class="card lkOther" id="clbOther"'+(C.other?' open':'')+'><summary>📌 '+esc(clb_('other'))+' <span class="leadColN">'+loose.length+'</span></summary>'+loose.map(function(x){ return gdRow_(x); }).join('')+'</details>' : '')+'<p class="hint">'+esc(clb_('sees'))+'</p>';
  }
  return h+gdSheetHtml_()+'</div>';
}
/* a ministry on both campuses, its people a tap each: in the Add people sheet of any project, rock or list */
function clbMins_(){ var out=[]; CAMPUSES.forEach(function(c){ var D=getDepartments(c.id); Object.keys(D).forEach(function(d){ if(d===BL_DEPT) return; Object.keys(D[d]).forEach(function(m){ if(out.indexOf(m)===-1) out.push(m); }); }); }); return out.sort(function(a, b){ return t(a).localeCompare(t(b)); }); }
function clbMinPeople_(m){ return (S.roster||[]).filter(function(p){ return p.id!==S.me.id && (m===BL_DEPT ? p.dept===BL_DEPT : p.ministry===m || (p.ministries||[]).concat(p.leads||[]).some(function(k){ return k.split('|')[1]===m; })); }).sort(function(a, b){ return String(a.name).localeCompare(b.name); }); }
function clbMinHtml_(ids, y){
  var C=clbT_(), hid=y && y.owner, h='<label class="gdF"><span>'+esc(clb_('minQ'))+'</span><select id="clbMin"><option value="">'+esc(clb_('minPick'))+'</option>'+[BL_DEPT].concat(clbMins_()).map(function(m){ return '<option value="'+esc(m)+'"'+(C.min===m?' selected':'')+'>'+esc(t(m))+'</option>'; }).join('')+'</select></label>';
  if(!C.min) return h;
  var l=clbMinPeople_(C.min).filter(function(p){ return p.id!==hid; }), left=l.filter(function(p){ return ids.indexOf(p.id)===-1; });
  return h+'<div class="clbMin" id="clbMinList">'+CAMPUSES.map(function(c){ var q=l.filter(function(p){ return p.campus===c.id; });
    return '<div class="gtPickDept">'+esc(clbCampus_(c.id))+'</div><div class="gdActs">'+(q.map(function(p){ var on=ids.indexOf(p.id)>-1; return '<button class="gdPill'+(on?' on':'')+'" data-clbadd="'+esc(p.id)+'" aria-pressed="'+on+'">'+(on?'✓ ':'＋ ')+esc(p.name)+'</button>'; }).join('') || '<span class="hint">'+esc(clb_('none'))+'</span>')+'</div>'; }).join('')+
    (left.length>1 ? '<button class="gdPill pri" id="clbAll">'+esc(clb_('all',{ n:left.length }))+'</button>' : '')+'</div>';
}
function clbPut_(add){   // into whatever the sheet is about, the same save as its own box
  var H=gdT_().sheet; if(!H || H.k!=='ppl') return; var p=ppickSplit_(H.key), L=p[0]==='list' ? gptListById_(p[1]) : null, it=L ? null : pjFind_(p[0], p[1]), y=L || (p[0]==='rock' ? rkFind_(p[1]) : gdProj_(p[1])); if(!y) return;
  var ids=gptAll2_(y), next=add.length===1 && ids.indexOf(add[0])>-1 ? ids.filter(function(x){ return x!==add[0]; }) : ids.concat(add.filter(function(x){ return ids.indexOf(x)===-1; }));
  if(next.length>20){ showMsg(clb_('max')); return; }
  if(L) gdRun_('shareGpTaskList', [L.id, next]); else if(it) pjSave_(it, { people:next });
}
function clbMove_(key, to){ var p=ppickSplit_(key), x=pjFind_(p[0], p[1]), i=clbItems_(p[0]).filter(function(q){ return q.key===key; })[0]; if(!x || !i || gdCol3_(i)===to) return; if(!x.can){ showMsg(pj_('noWay')); return; }
  pjSave_(x, { status:to }, function(){ showMsg(clb_('moved',{ c:lk_(to) })); if(to==='done') gdStamp_(key); }); }
function bindClb_(){
  var C=clbT_(), $=function(id){ return document.getElementById(id); }, m=$('clbMin');
  if(m){ m.onchange=function(){ C.min=m.value; render(); }; document.querySelectorAll('[data-clbadd]').forEach(function(b){ b.onclick=function(){ gpTap(); clbPut_([b.getAttribute('data-clbadd')]); }; });
    var al=$('clbAll'); if(al) al.onclick=function(){ gpTap(); var ids=[]; document.querySelectorAll('[data-clbadd][aria-pressed="false"]').forEach(function(b){ ids.push(b.getAttribute('data-clbadd')); }); clbPut_(ids); }; }
  if(!$('clbPage')) return;
  var bk=$('clbBack'); if(bk) bk.onclick=function(){ gpTap(); S.view=C.from==='lead' ? 'ministry' : 'week'; render(); window.scrollTo(0,0); };
  var up=$('clbUp'); if(up) up.onclick=function(){ gpTap(); C.at=''; render(); window.scrollTo(0,0); };
  document.querySelectorAll('[data-clbtab]').forEach(function(b){ b.onclick=function(){ gpTap(); C.tab=b.getAttribute('data-clbtab'); render(); }; });
  var kb=$('clbBoard'); if(kb){ var open=function(k){ gpTap(); gdGo_('projects', k); }; leadDrag_(open, clbMove_, { board:kb, card:'data-clbk', col:'data-clbcol' }); kb.querySelectorAll('[data-clbk]').forEach(function(el){ el.onkeydown=function(e){ if(e.key==='Enter' || e.key===' '){ e.preventDefault(); open(el.getAttribute('data-clbk')); } }; }); }
  var nw=$('clbNew'); if(nw) nw.onclick=function(){ gpTap(); gdOpenSheet_({ k:'newp', kind:'project', text:'', team:clbKey_() }, 'gdPName'); };
  var ot=$('clbOther'); if(ot) ot.ontoggle=function(){ C.other=ot.open; };
  var inp=$('clbIn'), add=$('clbAdd'), go=function(){ var v=String(inp.value||'').trim(); if(!v){ inp.focus(); return; } C.text=''; inp.value=''; pjCall_('saveIssue', { title:v, campus:GP_ROCK.campus, dept:GP_ROCK.dept, ministry:'', rid:pjRid_() }); };
  if(inp){ inp.oninput=function(){ C.text=inp.value; }; inp.onkeydown=function(e){ if(e.key==='Enter'){ e.preventDefault(); go(); } }; add.onclick=function(){ gpTap(); go(); }; }
}
