/* ==================== Rocks and the Scorecard (Nov 2026, Uriah) ====================
   "I'm going to move OKRs to rocks. And we're going to move the KPI and numbers things to scorecard
   across our whole thing, as the OKRs are too complicated."

   ROCKS — a team's few priorities for a quarter: a title, whose it is, on track / off track / done,
   and a note. No percentages, no sliders, no targets. One model for everyone: a ministry's, a
   department's (ministry ''), leadership's (dept Campus Leadership, ministry '' — the same ones the
   leadership meeting shows), each with an owner or the team's. They come with the boot (S.rocks —
   every team's on both campuses; the board's sign-in gets title and status in S.org.rocks) and are
   written through saveRock / deleteRock; the server decides who may (rkCanWrite_ mirrors it only to
   decide what to draw).
     - rockHtml_(r, o) is the ONE way a rock and its on / off / done control is drawn — the meeting
       calls it with its own attribute prefix (data-lmrock…), every other page with data-rock…
     - rocksTabHtml_(sel)        My Ministry's Rocks tab (key still 'okr' / 'okrs') for any ministry,
                                 tool or leadership row;
     - rocksPersonHtml_(who)     a teammate's page: their focus, their own rocks, their ministry's;
     - rkLeadTile_ / rkPulse_ / leadRocksLineHtml_ / leadRocksDashHtml_   the small places that used
                                 to show "OKR progress";
     - rkEarlierHtml_            the objectives of earlier quarters, read only (nothing was deleted).
   Drafts live in S.rk (typing survives every redraw).

   THE SCORECARD — a ministry's weekly numbers page, with a goal per number (scoreBoardHtml_): each
   number, its goal, this week's figure with ✓ / ✗ (a mark, never colour alone) and the last thirteen
   weeks as small cells. Goals are set by whoever may change what the ministry tracks
   (canEditMetricsClient_) and live on the ministry's metricOverrides row (saveMetricGoals). */

/* ---------- rocks: what there is ---------- */
var ROCK_ST=[['on','On track'],['off','Off track'],['done','Done']];
var GP_ROCK={ campus:'gp', dept:'YWAM GP' };   // YWAM GP's own rocks in the one store (api.js GP_CAMPUS / GP_DEPT)
function rkT_(){ return S.rk || (S.rk={ q:'now', d:{}, form:null, deptAdd:{} }); }
function rocksAll_(){ return S.rocks || (S.org && S.org.rocks) || []; }
/* this quarter or the next — the app's 13-week quarters of the week year, as the server's meetQ_ */
function rkQ_(which){ var y=thisWeekYear(), q=qOf(thisWeek())+1; if(which!=='next') return { year:y, q:q }; return q===4 ? { year:y+1, q:1 } : { year:y, q:q+1 }; }
/* Last quarter's rocks that aren't finished stay in sight for the first weeks of a new one (Dec 2026, Andrew: "I don't see the
   leadership projects and rocks" — the app's quarters are 13-week blocks of the week year, so on 28 December it is already Q1
   and every Q4 rock had dropped out of GP Tasks with the year's work still going on). */
var RK_PREV_WEEKS=4;
function rkPrevOpen_(r){
  var C=rkQ_('now'), P=C.q===1 ? { year:C.year-1, q:4 } : { year:C.year, q:C.q-1 };
  return !!r && r.year===P.year && r.q===P.q && r.status!=='done' && ((thisWeek()-1)%13)+1<=RK_PREV_WEEKS;
}
function rocksFor_(campus, dept, ministry, which){
  var Q=rkQ_(which);
  return rocksAll_().filter(function(r){ return r.campus===campus && r.dept===dept && (ministry==null || (r.ministry||'')===ministry) && r.year===Q.year && r.q===Q.q; });
}
function rkOnTrack_(list){ return list.filter(function(r){ return r.status!=='off'; }).length; }
/* how far along (Nov 2026, Andrew: "slider bars like we have for the health check in"): 0–100, an old rock without one
   reads 100 when done, else 0 */
function rockPctOf_(r){ var n=Number(r && r.pct); return (r && r.pct!=null && !isNaN(n)) ? Math.max(0, Math.min(100, Math.round(n))) : (r && r.status==='done' ? 100 : 0); }
function rkAvgPct_(list){ return list.length ? Math.round(list.reduce(function(a, r){ return a+rockPctOf_(r); }, 0)/list.length) : 0; }
/* the slider, or — for someone who may only read — a thin bar with the figure */
function rkPctHtml_(r, p, edit){
  var v=rockPctOf_(r);
  if(!edit) return '<div class="rkPctRead"><span class="rkPctBar"><i style="width:'+v+'%;background:'+pctColor(v)+'"></i></span><b style="color:'+pctColor(v)+'">'+v+'%</b></div>';
  return '<div class="rkPctRow"><input type="range" class="gSlide rkSlide" min="0" max="100" step="5" value="'+v+'" data-'+p+'pct="'+esc(r.id)+'" style="'+ringVars(v)+'" aria-label="'+esc(t('How far along'))+': '+esc(r.title)+'">'+
    '<span class="rkPctVal" style="color:'+pctColor(v)+'">'+v+'%</span></div>';
}
/* the sliders, wherever rocks are drawn: the bar and figure follow the finger, one save on release (as the weekly
   goals'); at 100% the rock is done, and a done rock pulled back is on track again */
function rkBindSliders_(p, save){
  document.querySelectorAll('[data-'+p+'pct]').forEach(function(sl){
    var row=sl.closest('.rkPctRow'), val=row && row.querySelector('.rkPctVal');
    function paint(){ var v=Number(sl.value)||0; sl.setAttribute('style', ringVars(v)); if(val){ val.textContent=v+'%'; val.style.color=pctColor(v); } }
    var guard=gpSlideGuard(sl, null, function(){ paint(); });
    sl.oninput=function(){ if(guard.scrolling()) return; paint(); gpTap(4); };
    sl.onchange=function(){ if(guard.scrolling()) return; paint();
      var id=sl.getAttribute('data-'+p+'pct'), v=Number(sl.value)||0; save(id, v); };
  });
}
function rkPctStatus_(r, v){ return v>=100 ? 'done' : (r.status==='done' ? 'on' : (r.status||'on')); }
function rkMark_(s){ return s==='on' ? '✓ ' : s==='off' ? '✗ ' : '★ '; }
var RK_ST_NAME={ on:'On track', off:'Off track', done:'Done' };
function rkStName_(s){ return t(RK_ST_NAME[s] || RK_ST_NAME.on); }
function rkKey_(campus, dept, ministry){ return campus+'|'+dept+'|'+(ministry||''); }
/* who may write a rock here — the server's canWriteRock_, only to decide what to draw */
function rkCanWrite_(campus, dept, ministry){
  var me=S.me; if(!me || !S.auth || !S.auth.user || S.guest || S.stuPreview) return false;
  if(campus===GP_ROCK.campus) return dept===GP_ROCK.dept && !ministry && !!(me.isAdmin || me.gpHome);   // YWAM GP's own rocks: the people whose job it is, and admins
  if(dept===ME_ROCK) return !ministry && campus===me.campus;   // one's own rocks (56-home.js)
  if(me.isAdmin) return true;
  if(campus!==me.campus) return false;
  if(dept===BL_DEPT) return me.dept===BL_DEPT;
  if(me.dept===BL_DEPT && !ministry) return true;   // the leadership team sets each department's rocks with its director (Dec 2026)
  if(me.dept===dept) return true;
  if(me.dept===BL_DEPT && me.ministry===dept) return true;
  var k=dept+'|'+ministry;
  return !!ministry && ((me.ministries||[]).indexOf(k)>-1 || (me.leads||[]).indexOf(k)>-1);
}
function rkPeople_(campus, dept, ministry){
  /* YWAM GP's own rocks: whoever holds a place on YWAM GP's team, from either campus */
  if(campus===GP_ROCK.campus){ var gp={}; ((S.org && S.org.gp)||[]).forEach(function(g){ gp[g.id]=1; });
    return (S.roster||[]).filter(function(p){ return gp[p.id] || p.gpHome; }).sort(function(a,b){ return String(a.name).localeCompare(String(b.name)); })
      .map(function(p){ return { id:p.id, name:p.name, sub:gpRolesOfPerson_(p.id).join(', '), first:true, group:t('YWAM GP') }; }); }
  var k=dept+'|'+ministry;
  return (S.roster||[]).filter(function(p){ return p.campus===campus; }).sort(function(a,b){ return String(a.name).localeCompare(String(b.name)); }).map(function(p){
    var f = ministry ? ((p.dept===dept && p.ministry===ministry) || (p.ministries||[]).indexOf(k)>-1 || (p.leads||[]).indexOf(k)>-1) : p.dept===dept;
    return { id:p.id, name:p.name, sub:t(p.ministry||p.dept||''), first:f, group: f ? t(ministry||dept) : t('Everyone else') };
  });
}

/* ---------- one rock, drawn one way everywhere ----------
   o.p      the attribute prefix: 'rock' (data-rock, data-rockst="id|on", data-rockedit) or the meeting's 'lmrock'
   o.edit   may this reader change it (the three buttons); otherwise the status is a plain badge
   o.meeting  in the meeting going on: no Edit link    o.drop  an off-track rock offers "Add it to the agenda"
   o.who    say whose it is on the row    o.where  a word on where it belongs (a ministry's name) */
function rockHtml_(r, o){
  o=o||{}; var p=o.p||'rock', st=r.status==='off' || r.status==='done' ? r.status : 'on';
  var lines=String(r.note||'').split('\n').map(function(x){ return x.trim(); }).filter(Boolean), sub=[];
  if(o.who) sub.push(r.owner ? '👤 '+esc(firstName_(staffName_(r.owner)) || t('Someone who has left')) : '🤝 '+esc(t('The team')));
  if(o.where) sub.push(esc(o.where));
  if(r.star && typeof ms_==='function') sub.push('⭐ '+esc(ms_('rockShared')));
  var sc=r.scoreId ? rkScoreOf_(r.scoreId) : null; if(sc) sub.push('📊 '+esc(sc.name));
  var vg=r.goalId && typeof vsGoal_==='function' ? vsGoal_(r.goalId) : null; if(vg) sub.push('🎯 '+esc(vg.title));   // the year's goal it serves (58-vision.js)
  var note = !lines.length ? '' : lines.length<=2 ? '<div class="rowSub rkNote">'+esc(lines.join('\n'))+'</div>'
    : '<details class="rkNoteFold"><summary class="rowSub">'+esc(lines[0])+' <span class="hint">'+esc(gpT('+{n} more',{n:lines.length-1}))+'</span></summary><div class="rowSub rkNote">'+esc(lines.slice(1).join('\n'))+'</div></details>';
  var h='<div class="lmRock '+st+'" data-'+p+'="'+esc(r.id)+'"><div class="lmRowHead"><div style="min-width:0"><b class="lmName">'+esc(r.title)+'</b>'+
    (sub.length ? '<div class="rowSub">'+sub.join(' · ')+'</div>' : '')+note+'</div>'+
    (o.edit && !o.meeting ? '<button class="linkbtn inline" data-'+p+'edit="'+esc(r.id)+'">'+esc(t('Edit'))+'</button>' : '')+'</div>';
  var rtk=typeof rtHere_==='function' && rtHere_();   // beta: a rock with tasks is as far along as its tasks (69-rocktasks.js)
  h+=rkPctHtml_(r, p, !!o.edit && !(rtk && r.taskN));
  if(o.edit){
    h+='<div class="lmStRow" role="group" aria-label="'+esc(t('Status'))+'">'+ROCK_ST.map(function(s){ return '<button class="lmSt '+s[0]+(st===s[0]?' sel':'')+'" data-'+p+'st="'+esc(r.id)+'|'+s[0]+'" aria-pressed="'+(st===s[0])+'">'+rkMark_(s[0])+esc(t(s[1]))+'</button>'; }).join('')+
      (st==='off' && o.drop ? '<button class="hospChip" data-'+p+'drop="'+esc(r.id)+'">🗒️ '+esc(t('Add it to the agenda'))+'</button>' : '')+'</div>';
  } else h+='<div class="lmStRow"><span class="lmSt sel '+st+' rkBadge">'+rkMark_(st)+esc(rkStName_(st))+'</span></div>';
  if(rtk) h+=rtRockHtml_(r, o);
  if(o.projects) h+=rkProjectsHtml_(r, !!o.edit);
  return h+'</div>';
}
/* the form a rock opens into: its title, whose it is, a note */
function rkFormHtml_(){
  var f=rkT_().form;
  var h='<div class="card rkForm" id="rkForm"><label class="f" style="margin-top:0">'+esc(t('The rock'))+'</label><input type="text" data-rkf="title" maxlength="120" value="'+esc(f.title||'')+'">'+
    (f.dept===ME_ROCK ? '' : '<label class="f">'+esc(t('Whose is it?'))+'</label>'+ppickHtml_({ key:'rko', people:rkPeople_(f.campus, f.dept, f.ministry), chosen:f.owner ? [f.owner] : [], multi:false, placeholder:t('Type a name — or leave empty for the whole team'),
      onPick:function(id){ rkT_().form.owner=id; render(); }, onRemove:function(){ rkT_().form.owner=''; render(); } })+
    (f.owner ? '' : '<p class="hint" style="margin:4px 0 0">🤝 '+esc(t('Nobody picked: it is the whole team’s rock.'))+'</p>'))+
    (f.campus===S.me.campus && !f.ministry && f.dept!==ME_ROCK ? rkScorePickHtml_('data-rkf="scoreId"', f.scoreId) : '')+
    (f.dept!==ME_ROCK && typeof vsGoalPickHtml_==='function' ? vsGoalPickHtml_(f.goalId||'') : '')+
    '<label class="f">'+esc(t('How far along?'))+'</label><div class="rkPctRow"><input type="range" class="gSlide rkSlide" min="0" max="100" step="5" value="'+(f.pct||0)+'" data-rkfpct="1" style="'+ringVars(f.pct||0)+'" aria-label="'+esc(t('How far along'))+'"><span class="rkPctVal" style="color:'+pctColor(f.pct||0)+'">'+(f.pct||0)+'%</span></div>'+
    '<label class="f">'+esc(t('A short note (optional)'))+'</label><textarea data-rkf="note" rows="3" maxlength="1200" placeholder="'+esc(t('What done looks like, or where it stands'))+'">'+esc(f.note||'')+'</textarea>'+
    '<div class="btnRow" style="margin-top:10px"><button class="btn" id="rkSave">'+esc(t('Save'))+'</button><button class="btn ghost" id="rkCancel">'+esc(t('Cancel'))+'</button></div>'+
    '<button class="linkbtn teamDelete" id="rkDel">'+esc(t('Delete this rock'))+'</button>';
  return h+'</div>';
}
/* a team's rocks in one card: the heading with "n of m on track", each rock, and — for someone who may
   write them — one line to add another */
function rkGroupHtml_(g){
  var T=rkT_(), key=rkKey_(g.campus, g.dept, g.ministry), list=g.rocks, canAdd=g.edit && g.add!==false && !(g.cap && list.length>=g.cap);
  var h='<div class="card rkGroup" data-rkscope="'+esc(key)+'"><div class="lmRowHead"><div class="goalCardTitle">'+g.title+'</div>'+
    (g.cap ? '<span class="rkCap'+(list.length>=g.cap?' full':'')+'">'+esc(gpT('{n} of {max}',{n:list.length, max:g.cap}))+'</span>' : '')+
    (list.length ? '<span class="hint rkCount">'+esc(gpT('{d} of {n} on track',{d:rkOnTrack_(list), n:list.length}))+' · '+esc(gpT('{p}% done',{p:rkAvgPct_(list)}))+'</span>' : '')+'</div>';
  if(!list.length) h+='<p class="sub rkEmpty" style="margin:0 0 6px">'+esc(g.empty || t('No rocks yet for this quarter.'))+'</p>';
  list.forEach(function(r){ h+=(T.form && T.form.id===r.id && g.edit && !g.meeting) ? rkFormHtml_() : rockHtml_(r, { edit:g.edit, meeting:g.meeting, who:g.who!==false, where:g.where ? g.where(r) : '', projects:g.projects }); });
  if(g.cap && g.edit && list.length>=g.cap) h+='<p class="hint rkFull">'+esc(gpT('{max} rocks — that’s the most for a quarter. Finish or drop one before adding another.',{max:g.cap}))+'</p>';
  /* the quarter ahead: this quarter's rocks not finished, to carry over with a tap */
  if(g.carry && g.carry.length && canAdd) h+='<div class="rkCarry"><span class="hint">↪ '+esc(t('Carry over from this quarter:'))+'</span>'+g.carry.map(function(r){ return '<button class="hospChip" data-rkcarry="'+esc(r.id)+'">'+esc(r.title)+'</button>'; }).join('')+'</div>';
  if(canAdd && g.ideas){ var sg=rkSuggest_(g.dept, g.campus); if(sg.length) h+='<div class="rkIdeas"><span class="hint">💡 '+esc(t('Off track — a rock could fix it:'))+'</span>'+sg.map(function(x, i){ return '<button class="hospChip" data-rksug="'+esc(key)+'§'+i+'">'+esc(x.label)+'</button>'; }).join('')+'</div>'; }
  if(canAdd){
    if(g.fold && !T.deptAdd[key] && !T.d[key]) h+='<button class="linkbtn inline rkAddOpen" data-rkaddopen="'+esc(key)+'">＋ '+esc(g.fold)+'</button>';
    else h+='<div class="lmAddRow rkAdd"><input type="text" data-rkadd="'+esc(key)+'" maxlength="120" value="'+esc(T.d[key]||'')+'" placeholder="'+esc(t('A rock: one thing that must get done this quarter'))+'" aria-label="'+esc(t('Add a rock'))+'">'+
      '<button class="btn small" data-rkaddbtn="'+esc(key)+'">'+esc(t('Add'))+'</button></div>';
  }
  return h+'</div>';
}
function rkQuarterSegHtml_(){
  var T=rkT_(), C=rkQ_('now'), N=rkQ_('next');
  return '<div class="leadFilters rkQSeg"><button class="leadSeg'+(T.q!=='next'?' on':'')+'" data-rkq="now">'+esc(gpT('This quarter · Q{q} {year}',{q:C.q, year:C.year}))+'</button>'+
    '<button class="leadSeg'+(T.q==='next'?' on':'')+'" data-rkq="next">'+esc(gpT('Next · Q{q} {year}',{q:N.q, year:N.year}))+'</button></div>';
}
/* ---------- Dec 2026: each department's rocks, their projects, the scorecard behind them ---------- */
var ROCK_DEPT_MAX=4;   // the server's ROCK_DEPT_MAX
function rkWeeksLeft_(){ var q=qOf(thisWeek()); return (q===3 ? 52 : (q+1)*13)-thisWeek(); }
function rkDeptGroupsHtml_(campus, which, o){
  o=o||{}; var deps=Object.keys(getDepartments(campus)).filter(function(d){ return d!==BL_DEPT; }), C=rkQ_('now');
  var h='<div id="rkDepts"><h3 style="margin:14px 0 4px">🏢 '+esc(t('Each department’s rocks'))+'</h3><p class="sub" style="margin:0 0 6px">'+esc(gpT('Three or four a quarter for each department — {max} at most. Every project on the board belongs to one of them.',{max:ROCK_DEPT_MAX}))+'</p>';
  deps.forEach(function(d){
    var list=rocksFor_(campus, d, '', which), carry=which==='next' ? rocksFor_(campus, d, '', 'now').filter(function(r){ return r.status!=='done' && !list.some(function(x){ return x.title===r.title; }); }) : [];
    var mins=rocksFor_(campus, d, null, which).length-list.length;
    h+=rkGroupHtml_({ campus:campus, dept:d, ministry:'', rocks:list, edit:rkCanWrite_(campus, d, ''), cap:ROCK_DEPT_MAX, projects:true, meeting:o.meeting, ideas:!o.meeting, carry:carry, who:true,
      title:(MIN_EMOJI[d]?MIN_EMOJI[d]+' ':'')+esc(t(d))+(mins>0 ? ' <small class="hint">'+esc(gpT('+{n} ministry rocks',{n:mins}))+'</small>' : ''), empty:t('No rocks for this department yet.') });
  });
  return h+'</div>';
}
/* the leadership meeting's scorecard numbers, and one by its id */
function rkScoreOf_(id){ return ((S.meet && S.meet.score) || []).filter(function(m){ return m.id===id; })[0] || null; }
function rkScorePickHtml_(attr, cur){
  var sc=(S.meet && S.meet.score) || []; if(!sc.length || brOn_()) return '';
  return '<label class="f">📊 '+esc(t('Which scorecard number does it move? (optional)'))+'</label><select '+attr+'><option value="">'+esc(t('— none —'))+'</option>'+
    sc.map(function(m){ return '<option value="'+esc(m.id)+'"'+(cur===m.id?' selected':'')+'>'+esc(m.name)+'</option>'; }).join('')+'</select>';
}
/* ideas for a rock: the scorecard's numbers off track last week, and the department's ministries behind on their goals */
function rkSuggest_(dept, campus){
  if(brOn_() || campus!==S.me.campus) return [];
  var out=[], M=S.meet;
  if(M && M.score && M.weeks && M.weeks.length){ var w1=M.weeks[1]||M.weeks[0];
    M.score.forEach(function(m){ var v=m.vals ? m.vals[w1.key] : null; if(lmOn_(m, v)===false && (dept===BL_DEPT || (m.metric && m.metric.dept===dept) || !m.metric))
      out.push({ label:'📊 '+m.name, title:gpT('Get “{name}” back on track',{name:m.name}), scoreId:m.id }); }); }
  if(dept!==BL_DEPT) lgRows_(campus).filter(function(r){ return r.dept===dept && r.behind.length; }).forEach(function(r){
    out.push({ label:(MIN_EMOJI[r.min]?MIN_EMOJI[r.min]+' ':'')+t(r.min)+' · '+t(r.behind[0]), title:gpT('{ministry} reaches its {metric} goal',{ministry:t(r.min), metric:t(r.behind[0])}), scoreId:'' }); });
  return out.slice(0, 4);
}
/* a rock's projects: the meeting board's project cards that name it */
function rkProjCol_(){ var cols=leadCols_().filter(function(c){ return !c.done; }); return (cols[1] || cols[0] || {}).id || ''; }
function rkProjectsHtml_(r, can){
  if(!S.lead || brOn_()) return '';
  var done=leadDoneId_(), list=((S.lead.cards)||[]).filter(function(c){ return c.type==='project' && !c.toProj && c.rockId===r.id; });
  list.sort(function(a,b){ return (a.col===done)-(b.col===done); });
  var h='<div class="rkProjects" data-rkprojects="'+esc(r.id)+'">'+(list.length ? '<span class="rkProjHead">🔨 '+esc(gpT('Projects ({n})',{n:list.length}))+'</span>' : '');
  list.forEach(function(c){ var tk=leadTasks_(c), td=tk.filter(function(x){ return x.done; }).length, fin=c.col===done;
    h+='<button class="rkProj'+(fin?' done':'')+'" data-rkproj="'+esc(c.id)+'"><span class="rkProjName">'+(fin?'✓ ':'')+esc(c.title)+'</span>'+(c.owner ? '<small>👤 '+esc(firstName_(staffName_(c.owner)||''))+'</small>' : '')+(tk.length ? '<small>☑ '+td+'/'+tk.length+'</small>' : '')+'</button>'; });
  if(typeof lkOn_==='function' && lkOn_()){ pjNeed_(); ((pjT_().d||{}).projects||[]).filter(function(p){ return !p.lead && p.rockId===r.id; }).forEach(function(p){   // the shared ones, as in GP Tasks
    h+='<button class="rkProj'+(p.status==='done'?' done':'')+'" data-gda="go" data-gdkey="project|'+esc(p.id)+'"><span class="rkProjName">'+(p.status==='done'?'✓ ':'')+esc(p.title)+'</span>'+(p.taskN ? '<small>☑ '+p.taskDone+'/'+p.taskN+'</small>' : '')+'</button>'; }); }
  if(can) h+='<button class="linkbtn inline rkProjAdd" data-rkprojadd="'+esc(r.id)+'">＋ '+esc(t('Project'))+'</button>';
  return h+'</div>';
}
/* open a project (or a new one for a rock) on the meeting's projects board; "← Rocks" comes back */
function rkOpenProject_(cardId, rockId){
  if(!S.lead) return;
  var c=cardId ? S.lead.cards.filter(function(x){ return x.id===cardId; })[0] : null, r=rockId ? rkFind_(rockId) : (c && c.rockId ? rkFind_(c.rockId) : null);
  S.leadBack = S.lwTab==='okrs' ? 'okrs' : null;
  S.lwTab='board'; lwTabKeep_('board'); S.leadTab='board'; S.leadFilter='project'; S.leadDept=r ? r.dept : '';
  S.leadForm = c ? JSON.parse(JSON.stringify(c)) : { id:'', type:'project', rockId:rockId||'', col:rkProjCol_(), area:'', title:'', owner:'', due:'', okrId:'', notes:'', meeting:leadTuesdays_(1)[0], tasks:[] };
  render(); window.scrollTo(0,0);
  if(!c){ var el=document.querySelector('#leadForm [data-lf="title"]'); if(el) el.focus(); }
}
/* ---------- the league table: every ministry with goals, last week's and the quarter's ---------- */
function lgQGoals_(campus, dept, ministry){
  var rec=((S.base && S.base.metricOverrides) || []).filter(function(r){ return r.campus===campus && r.dept===dept && r.ministry===ministry; })[0];
  return qgoalsFor_(rec, thisWeekYear()).g;   // this year's own, else the year before's (04-ministry-strengths.js)
}
function lgPaceOn_(wks, goal){
  var cur=thisWeek(), qi=qOf(cur), a=qi*13+1, b=qi===3 ? 52 : qi*13+13, pick={};
  for(var w=a; w<=Math.min(b, cur); w++){ var v=wks[String(w)]; if(v!=null && v!=='' && !isNaN(Number(v))) pick[w]=Number(v); }
  var so=aggregate(pick, 'sum')||0, frac=Math.min(1, (cur-a+(((new Date().getDay()+6)%7)+1)/7)/(b-a+1));
  return so>=goal*frac;
}
function lgRows_(campus){
  var deps=getDepartments(campus), wk=thisWeek()-1, E=(S.base && S.base.entries && S.base.entries[campus]) || {}, rows=[];
  Object.keys(deps).filter(function(d){ return d!==BL_DEPT; }).forEach(function(d){ Object.keys(deps[d]).forEach(function(mn){
    var G=sbdGoals_(campus, d, mn), Q=lgQGoals_(campus, d, mn), won=0, n=0, pOn=0, pN=0, behind=[];
    Object.keys(G).forEach(function(m){ if(!G[m] || G[m].goal==null) return; var v=wk>0 ? (E[d+'|'+mn+'|'+m]||{})[String(wk)] : null, on=sbdOn_(G[m], v); n++; if(on) won++; else behind.push(m); });
    Object.keys(Q).forEach(function(m){ if(!(Q[m]>0)) return; pN++; if(lgPaceOn_(E[d+'|'+mn+'|'+m]||{}, Q[m])) pOn++; else if(behind.indexOf(m)===-1) behind.push(m); });
    if(n || pN) rows.push({ dept:d, min:mn, won:won, n:n, pOn:pOn, pN:pN, behind:behind, rate:(won+pOn)/(n+pN) });
  }); });
  rows.sort(function(a,b){ return (b.rate-a.rate) || ((b.won+b.pOn)-(a.won+a.pOn)) || String(t(a.min)).localeCompare(String(t(b.min))); });
  return rows;
}
function lmLeagueHtml_(){
  var rows=lgRows_(S.me.campus), deps=getDepartments(S.me.campus), all=0;
  Object.keys(deps).filter(function(d){ return d!==BL_DEPT; }).forEach(function(d){ all+=Object.keys(deps[d]).length; });
  var h='<div class="card lmLeague" id="lmLeague"><div class="goalCardTitle">🏆 '+esc(t('The ministries’ league table'))+'</div>'+
    '<p class="hint" style="margin:2px 0 8px">'+esc(t('Each ministry’s goals hit last week, and its quarter’s goals on pace. The ones near the bottom may need a rock.'))+'</p>';
  if(!rows.length) return h+'<p class="sub" style="margin:0">'+esc(t('No ministry has set goals yet — each sets them on its Scorecard.'))+'</p></div>';
  h+='<table class="lgTable"><thead><tr><th scope="col">#</th><th scope="col">'+esc(t('Ministry'))+'</th><th scope="col">'+esc(t('Last week'))+'</th><th scope="col">'+esc(t('Quarter'))+'</th></tr></thead><tbody>'+rows.map(function(r, i){
    return '<tr data-lgrow="'+esc(r.dept+'|'+r.min)+'" class="'+(r.rate>=0.75 ? 'top' : r.rate<0.5 ? 'low' : '')+'"><td class="lgPos">'+(i===0 ? '🥇' : i===1 ? '🥈' : i===2 ? '🥉' : (i+1))+'</td>'+
      '<td>'+(MIN_EMOJI[r.min]?MIN_EMOJI[r.min]+' ':'')+esc(t(r.min))+'<small>'+esc(t(r.dept))+'</small></td><td>'+(r.n ? r.won+'/'+r.n : '—')+'</td><td>'+(r.pN ? r.pOn+'/'+r.pN : '—')+'</td></tr>'; }).join('')+'</tbody></table>';
  if(all>rows.length) h+='<p class="hint" style="margin:6px 0 0">'+esc(gpT('{n} more ministries have no goals yet.',{n:all-rows.length}))+'</p>';
  return h+'</div>';
}
/* leadership's rocks on a campus, by person — the team's first (as the meeting lays them out) */
function rkLeadGroupsHtml_(campus, edit, which){
  var rocks=rocksFor_(campus, BL_DEPT, '', which), owners=[], seen={}, h='';
  /* what each leader starred from their own rocks (beta part myscore): the team tracks these too */
  h+=rkStarredHtml_(campus, which);
  rocks.forEach(function(r){ var k=r.owner||''; if(!seen[k]){ seen[k]=1; owners.push(k); } });
  return rkLeadGroupsRest_(campus, edit, which, rocks, owners, h);
}
/* what each leader starred from their own rocks (beta part myscore): the team tracks these too — on the Rocks tab and in the meeting */
function rkStarredHtml_(campus, which){
  var Qs=rkQ_(which), starred=rocksAll_().filter(function(r){ return r.star && r.campus===campus && r.dept!==BL_DEPT && r.year===Qs.year && r.q===Qs.q; });
  if(!(starred.length && typeof ms_==='function')) return '';
  return rkGroupHtml_({ campus:campus, dept:'_star', ministry:'', rocks:starred, edit:false, add:false, who:true, title:'⭐ '+esc(ms_('rocksStarred')),
    where:function(r){ return r.dept===ME_ROCK ? ms_('ownRock') : t(r.ministry||r.dept); } }).replace('class="card rkGroup"', 'class="card rkGroup rkStarred" id="rkStarred"');
}
function rkLeadGroupsRest_(campus, edit, which, rocks, owners, h){
  owners.sort(function(a,b){ return a==='' ? -1 : b==='' ? 1 : String(staffName_(a)).localeCompare(String(staffName_(b))); });
  if(owners.indexOf('')===-1) owners.unshift('');
  owners.forEach(function(k, i){
    var list=rocks.filter(function(r){ return (r.owner||'')===k; });
    if(!list.length && !(k==='' && (edit || !rocks.length))) return;
    h+=rkGroupHtml_({ campus:campus, dept:BL_DEPT, ministry:'', rocks:list, edit:edit, who:false, add:k==='',
      title: k ? '👤 '+esc(staffName_(k) || t('Someone who has left')) : '🤝 '+esc(t('The whole team')),
      empty: rocks.length ? t('No rocks for the whole team yet.') : t('No leadership rocks yet for this quarter.') });
  });
  return h;
}

/* ---------- My Ministry → Rocks ---------- */
function rocksTabHtml_(sel){
  var T=rkT_(), which=T.q==='next' ? 'next' : 'now', campus=S.me.campus, Q=rkQ_(which);
  var isBL = sel.dept===BL_DEPT, myDept = S.me.dept;
  var h='<div id="rocksTab"><h3 style="margin-top:0">🪨 '+esc(gpT('Q{q} Rocks',{q:Q.q}))+'</h3>'+
    '<p class="sub" style="margin:0 0 8px">'+esc(t('The few things that must get done this quarter. Slide each one to show how far along it is, and say if it is on track.'))+'</p>'+(typeof pjFromRocksHtml_==='function' ? pjFromRocksHtml_(sel) : '')+rkQuarterSegHtml_();
  if(isBL && typeof rtHere_==='function' && rtHere_()){ h+=rtViewSegHtml_(); if(rtView_()!=='list') return h+rtViewHtml_(sel, which)+'</div>'; }   // beta: Board | Timeline (69-rocktasks.js)
  var earlier=[];
  if(isBL){
    /* Dec 2026 (Andrew): "rocks — 3-4 quarterly goals per department (not ministry level yet) … rocks change quarterly based on
       which scoreboard area needs improvement … projects scoped strictly to rocks". Leadership's own, then each department's. */
    if(!brOn_() && !S.meet && !S.meetLoading && !S.meetErr) setTimeout(function(){ lmLoad_(); }, 0);   // the scorecard and the board, for ideas and projects
    var left=rkWeeksLeft_();
    if(which==='now' && left<=3) h+='<button class="card rkPlanNext" id="rkPlanNext">🗓️ <b>'+esc(left<=0 ? gpT('Q{q} ends this week',{q:Q.q}) : gpT('Q{q} ends in {n} weeks',{q:Q.q, n:left}))+'</b> — '+esc(gpT('plan Q{q}’s rocks',{q:rkQ_('next').q}))+' ›</button>';
    if(which==='next') h+='<p class="hint rkPlanHint">'+esc(t('Planning next quarter: carry over what isn’t finished, and pick each department’s three or four from what is off track on the scorecard.'))+'</p>';
    h+='<h3 style="margin:10px 0 4px">🧭 '+esc(t('Leadership’s rocks'))+'</h3>'+rkLeadGroupsHtml_(campus, rkCanWrite_(campus, BL_DEPT, ''), which);
    h+=rkDeptGroupsHtml_(campus, which, {});
    Object.keys(getDepartments(campus)).forEach(function(d){ if(d!==BL_DEPT) earlier.push(d); });
    earlier.unshift(BL_DEPT);
  } else {
    var canMin=rkCanWrite_(campus, sel.dept, sel.min), canDept=rkCanWrite_(campus, sel.dept, '');
    h+=rkGroupHtml_({ campus:campus, dept:sel.dept, ministry:sel.min, rocks:rocksFor_(campus, sel.dept, sel.min, which), edit:canMin,
      title:(MIN_EMOJI[sel.min]?MIN_EMOJI[sel.min]+' ':'')+esc(t(sel.min)), empty:t('No rocks for this ministry yet.') });
    var dl=rocksFor_(campus, sel.dept, '', which);
    if(dl.length || canDept) h+=rkGroupHtml_({ campus:campus, dept:sel.dept, ministry:'', rocks:dl, edit:canDept, fold:t('A rock for the whole department'),
      title:(MIN_EMOJI[sel.dept]?MIN_EMOJI[sel.dept]+' ':'')+esc(gpT('{dept} — the whole department',{dept:t(sel.dept)})), empty:t('No rocks for the whole department yet.') });
    earlier.push(sel.dept);
  }
  /* leadership's rocks, for everyone to see — not to change */
  if(!isBL && myDept!==BL_DEPT && !S.me.isAdmin) h+=leadershipRocksHtml_(which);
  if(S.me.isAdmin) h+=rkAdminHtml_(which);
  return h+rkEarlierHtml_(campus, earlier)+'</div>';
}
function leadershipRocksHtml_(which){
  var camps=[S.me.campus].concat(CAMPUSES.map(function(c){ return c.id; }).filter(function(c){ return c!==S.me.campus; }));
  var h='<h3 id="leadRocks">🧭 '+esc(t('Leadership’s rocks'))+'</h3><p class="sub" style="margin:0 0 6px">'+esc(t('What the leadership team is working on this quarter — to see, not to change.'))+'</p>', any=false;
  camps.forEach(function(c){
    var list=rocksFor_(c, BL_DEPT, '', which); if(!list.length) return; any=true;
    h+='<div class="card rkGroup" data-leadrocks="'+esc(c)+'"><div class="lmRowHead"><div class="goalCardTitle">'+esc(campusName(c))+'</div><span class="hint rkCount">'+esc(gpT('{d} of {n} on track',{d:rkOnTrack_(list), n:list.length}))+'</span></div>'+
      list.map(function(r){ return rockHtml_(r, { edit:false, who:true }); }).join('')+'</div>';
  });
  return any ? h : h+'<p class="sub">'+esc(t('No leadership rocks yet for this quarter.'))+'</p>';
}
/* an admin sees — and can change — every department's rocks, on both campuses */
function rkAdminHtml_(which){
  var T=rkT_(), Q=rkQ_(which), all=rocksAll_().filter(function(r){ return r.year===Q.year && r.q===Q.q; });
  var pick=T.adm || (T.adm={ campus:S.me.campus, dept:'' });
  var depts=Object.keys(getDepartments(pick.campus));
  if(depts.indexOf(pick.dept)===-1) pick.dept=depts[0]||'';
  var h='<h3 id="adminRocks">🗂️ '+esc(t('Every department’s rocks'))+'</h3><div class="okrAdminNew rkAdminNew">'+
    '<label class="pick"><span>'+esc(t('Campus'))+'</span><select id="rkAdmCampus">'+CAMPUSES.map(function(c){ return '<option value="'+esc(c.id)+'"'+(c.id===pick.campus?' selected':'')+'>'+esc(c.short)+'</option>'; }).join('')+'</select></label>'+
    '<label class="pick"><span>'+esc(t('Department'))+'</span><select id="rkAdmDept">'+depts.map(function(d){ return '<option value="'+esc(d)+'"'+(d===pick.dept?' selected':'')+'>'+esc(t(d))+'</option>'; }).join('')+'</select></label></div>'+
    '<div class="lmAddRow rkAdd" style="margin:0 0 10px"><input type="text" id="rkAdmTitle" maxlength="120" value="'+esc(T.d.adm||'')+'" placeholder="'+esc(t('A rock: one thing that must get done this quarter'))+'" aria-label="'+esc(t('Add a rock'))+'"><button class="btn small" id="rkAdmAdd">'+esc(t('Add'))+'</button></div>';
  if(!all.length) return h+'<p class="sub">'+esc(t('No rocks anywhere yet for this quarter.'))+'</p>';
  var keys=[], by={};
  all.forEach(function(r){ var k=r.campus+'|'+r.dept; if(!by[k]){ by[k]=[]; keys.push(k); } by[k].push(r); });
  keys.sort();
  h+='<div class="accCard">';
  keys.forEach(function(k){
    var p=k.split('|'), list=by[k];
    h+=accRowHtml('adminRockAcc', k, esc(campusName(p[0]))+' · '+(MIN_EMOJI[p[1]]?MIN_EMOJI[p[1]]+' ':'')+esc(t(p[1])), esc(gpT('{d} of {n} on track',{d:rkOnTrack_(list), n:list.length})), function(){
      return '<div data-rkadmin="'+esc(k)+'">'+list.map(function(r){ return (T.form && T.form.id===r.id) ? rkFormHtml_() : rockHtml_(r, { edit:true, who:true, where:r.ministry ? t(r.ministry) : '' }); }).join('')+'</div>';
    });
  });
  return h+'</div>';
}
/* What was there before rocks: the objectives of earlier quarters, kept and shown — nothing to change. */
function rkEarlierHtml_(campus, depts){
  if(!S.base || !S.base.okrs) return '';
  var moved={}; rocksAll_().forEach(function(r){ if(r.fromOkr) moved[r.fromOkr]=1; });
  var list=S.base.okrs.filter(function(o){ return o.campus===campus && depts.indexOf(o.dept)>-1 && !moved[o.id]; });
  if(!list.length) return '';
  var R=baseR();
  return '<details class="card rkEarlier" id="rkEarlier"><summary class="goalCardTitle">🗄️ '+esc(gpT('Earlier objectives ({n})',{n:list.length}))+'</summary>'+
    '<p class="hint" style="margin:6px 0">'+esc(t('From before we moved to rocks. Kept as they were — nothing here can be changed.'))+'</p>'+
    list.map(function(o){ return '<div class="rkOld"><span>'+esc(o.objective)+'<small>Q'+Number(o.quarter)+(o.dept ? ' · '+esc(t(o.dept)) : '')+'</small></span><b>'+R.objProgress(o)+'%</b></div>'; }).join('')+'</details>';
}

/* ---------- a person's rocks: on a teammate's page (Team → tap someone) ---------- */
function rocksPersonHtml_(who){
  var Q=rkQ_('now'), dept = who.dept==='Base Director' ? BL_DEPT : who.dept;
  var h='<h3>🪨 '+esc(gpT('Q{q} Rocks',{q:Q.q}))+'</h3>';
  var focus=(typeof jobFocus==='function') ? jobFocus(dept, who.ministry) : null;
  if(focus) h+='<div class="focusCard"><div class="fLabel">'+esc(t('Their focus'))+'</div><div class="fMin">'+esc(t(who.ministry || dept))+'</div><p>'+esc(focus)+'</p></div>';
  var mine=rocksAll_().filter(function(r){ return r.owner===who.id && r.year===Q.year && r.q===Q.q; });
  var isBL=dept===BL_DEPT, team=rocksFor_(who.campus, dept, isBL ? '' : (who.ministry||''), 'now').filter(function(r){ return r.owner!==who.id; });
  var od=oversightDeptOf_(who); if(od) team=team.concat(rocksFor_(who.campus, od, '', 'now').filter(function(r){ return r.owner!==who.id; }));
  if(!mine.length && !team.length) return h+'<div class="card"><p class="sub" style="margin:0">'+esc(t('No rocks set for their team this quarter.'))+'</p></div>';
  if(mine.length) h+='<div class="card rkGroup" data-rkperson="'+esc(who.id)+'"><div class="lmRowHead"><div class="goalCardTitle">👤 '+esc(gpT('{name}’s rocks',{name:firstName_(who.name)}))+'</div><span class="hint rkCount">'+esc(gpT('{d} of {n} on track',{d:rkOnTrack_(mine), n:mine.length}))+'</span></div>'+
    mine.map(function(r){ return rockHtml_(r, { edit:false, where:r.ministry ? t(r.ministry) : (r.dept===BL_DEPT ? t('Campus Leadership') : t(r.dept)) }); }).join('')+'</div>';
  if(team.length) h+='<div class="card rkGroup" data-rkteam="1"><div class="lmRowHead"><div class="goalCardTitle">'+(isBL ? '🧭 '+esc(t('Leadership’s rocks')) : (MIN_EMOJI[who.ministry]?MIN_EMOJI[who.ministry]+' ':'')+esc(gpT('{team}’s rocks',{team:t(who.ministry || dept)})))+'</div><span class="hint rkCount">'+esc(gpT('{d} of {n} on track',{d:rkOnTrack_(team), n:team.length}))+'</span></div>'+
    team.map(function(r){ return rockHtml_(r, { edit:false, who:true }); }).join('')+'</div>';
  return h;
}

/* ---------- the small places that used to say "OKR progress" ---------- */
function leadRocks_(){ if(brOn_()){ var Q=rkQ_('now'); return ((S.meet && S.meet.rocks) || []).filter(function(r){ return r.year===Q.year && r.q===Q.q; }); } return rocksFor_(S.me.campus, BL_DEPT, '', 'now'); }
/* Campus Leadership's Overview tile (#lbOkrTile opens the Rocks tab) */
function rkLeadTile_(){
  var l=leadRocks_(), q=rkQ_('now').q;
  return '<button class="mmTile lbTileBtn lbNav" data-lwtab="okrs" id="lbOkrTile"><div class="mmTileName">🪨 '+esc(gpT('Q{q} Rocks',{q:q}))+'</div><div class="mmTileNum">'+(l.length ? rkOnTrack_(l)+'/'+l.length : '—')+'</div>'+
    '<div class="mmTileSub">'+esc(l.length ? t('on track') : t('None set yet'))+'</div></button>';
}
/* a department's rocks this quarter (every ministry's in it), for its pulse */
function rkPulse_(dept){ var l=rocksFor_(S.me.campus, dept, null, 'now'); return l.length ? { n:l.length, on:rkOnTrack_(l) } : null; }
/* one quiet line above the meeting notes — tap it for each rock */
function leadRocksLineHtml_(){
  var l=leadRocks_(); if(!l.length) return '';
  return '<details class="leadNoteOkr" id="leadNoteRocks"'+(S.leadNoteRocksOpen?' open':'')+'><summary>🪨 '+esc(gpT('Q{q} Rocks',{q:rkQ_('now').q}))+' · <b>'+esc(gpT('{d} of {n} on track',{d:rkOnTrack_(l), n:l.length}))+'</b></summary>'+
    l.map(function(r){ return '<div class="leadNoteOkrRow rkLine"><span class="leadNoteOkrName">'+esc(r.title)+'</span><b class="rkLineSt '+esc(r.status)+'">'+rkMark_(r.status)+esc(rkStName_(r.status))+'</b></div>'; }).join('')+'</details>';
}
/* someone in Campus Leadership with no role picked yet has no tabs: their rocks sit above the board */
function leadRocksDashHtml_(){
  return '<div id="leadRocksDash">'+rkLeadGroupsHtml_(S.me.campus, rkCanWrite_(S.me.campus, BL_DEPT, ''), 'now')+'</div>';
}
/* the quarter report (the board's Report tab): a campus's rocks with where each stands */
function rkReportHtml_(campus, year, q){
  var list=rocksAll_().filter(function(r){ return r.campus===campus && r.year===year && r.q===q; });
  var h='<div class="repSub">'+esc(gpT('Rocks for Q{q}',{q:q}))+(list.length ? ' · '+esc(gpT('{d} of {n} on track',{d:rkOnTrack_(list), n:list.length})) : '')+'</div>';
  return h+(list.length ? list.map(function(r){ return '<div class="repObj"><span>'+esc(r.title)+'<small>'+esc(t(r.dept))+(r.ministry ? ' · '+esc(t(r.ministry)) : '')+'</small></span><b class="rkLineSt '+esc(r.status)+'">'+rkMark_(r.status)+esc(rkStName_(r.status))+'</b></div>'; }).join('')
    : '<div class="repEmpty">'+esc(t('None set for this quarter.'))+'</div>');
}

/* ---------- saving ---------- */
var RK_ERR={ learn_open:'Finish every task under this rock first. Then it is done by itself.', dept_full:'Four rocks is the most a department has in a quarter — finish or drop one first.', not_authorized:'Only that team can change its rocks.', too_many:'That’s the most this list can hold.', past:'An earlier quarter’s rocks are kept as they were.', bad_title:'Give it a name first.', not_found:'That rock is no longer there.' };
function rocksTake_(list){
  if(!Array.isArray(list)) return; S.rocks=list;
  if(S.meet && S.meet.campus) S.meet.rocks=list.filter(function(r){ return r.campus===S.meet.campus && r.dept===BL_DEPT && !r.ministry; });
}
/* the meeting saved one of leadership's rocks: the same rocks everywhere else on the page */
function rocksFromMeet_(m){
  if(brOn_()) return;   // the Advisory Board's rocks are its own: never among the campuses'
  if(!m || !m.campus || !Array.isArray(m.rocks) || !Array.isArray(S.rocks)) return;
  S.rocks=S.rocks.filter(function(r){ return !(r.campus===m.campus && r.dept===BL_DEPT && !r.ministry); }).concat(m.rocks);
}
/* the campus's starred rocks as the meeting just read them: a star made on another leader's phone shows when the meeting opens */
function rocksStarsFromMeet_(m){
  if(brOn_() || !m || !m.campus || !Array.isArray(m.starRocks) || !Array.isArray(S.rocks)) return;
  var got={}; m.starRocks.forEach(function(r){ got[r.id]=r; });
  var out=[];
  S.rocks.forEach(function(r){
    if(got[r.id]){ out.push(got[r.id]); delete got[r.id]; return; }
    if(r.star && r.campus===m.campus && !(r.dept===BL_DEPT && !r.ministry)){   // its star was taken off since
      if(r.dept===ME_ROCK && r.owner!==S.me.id) return;   // someone's own rock, no longer shared
      var c=Object.assign({}, r); delete c.star; out.push(c); return; }
    out.push(r); });
  Object.keys(got).forEach(function(id){ out.push(got[id]); });
  S.rocks=out;
}
function rkCall_(fn, arg, after){
  if(S.rkBusy) return; S.rkBusy=true;
  run(fn,[S.auth.user,S.auth.pin,arg],function(d){ S.rkBusy=false;
    if(d && d.ok){ rocksTake_(d.rocks); if(after) after(d); }
    else showMsg(t((d && RK_ERR[d.err]) || 'That didn’t save — try again.'));
    render(); },
    function(){ S.rkBusy=false; showMsg(t('No connection — try again when you are online.')); render(); });
}
function rkFind_(id){ return rocksAll_().filter(function(r){ return r.id===id; })[0]; }
function rkAdd_(key){
  var T=rkT_(), p=key.split('|'), title=String(T.d[key]||'').trim(); if(!title){ showMsg(t('Give it a name first.')); return; }
  var Q=rkQ_(T.q);
  var x={ campus:p[0], dept:p[1], ministry:p[2]||'', title:title, owner:(p[1]===ME_ROCK || (p[0]===GP_ROCK.campus ? !!S.me.gpHome : (S.me.campus===p[0] && p[1]!==BL_DEPT && S.me.dept===p[1]))) ? S.me.id : '', year:p[1]===ME_ROCK ? rkQ_('now').year : Q.year, q:p[1]===ME_ROCK ? rkQ_('now').q : Q.q, status:'on', note:'' };
  if(T.sug && T.sug[key]) x.scoreId=T.sug[key];
  rkCall_('saveRock', x, function(){ T.d[key]=''; if(T.sug) delete T.sug[key]; });
}
function bindRocks_(){
  var T=rkT_(), each=function(sel, fn){ document.querySelectorAll(sel).forEach(function(b){ b.onclick=function(){ gpTap(); fn(b); }; }); };
  each('[data-rkq]', function(b){ T.q=b.getAttribute('data-rkq'); T.form=null; render(); });
  each('[data-rkaddopen]', function(b){ T.deptAdd[b.getAttribute('data-rkaddopen')]=true; render(); var i=document.querySelector('[data-rkadd="'+b.getAttribute('data-rkaddopen')+'"]'); if(i) i.focus(); });
  document.querySelectorAll('[data-rkadd]').forEach(function(inp){ var k=inp.getAttribute('data-rkadd');
    inp.oninput=function(){ T.d[k]=inp.value; };
    inp.onkeydown=function(e){ if(e.key==='Enter'){ e.preventDefault(); T.d[k]=inp.value; rkAdd_(k); } }; });
  each('[data-rkaddbtn]', function(b){ rkAdd_(b.getAttribute('data-rkaddbtn')); });
  each('[data-rockst]', function(b){ var p=b.getAttribute('data-rockst').split('|'), r=rkFind_(p[0]); if(!r || r.status===p[1]) return;
    var x={ id:r.id, title:r.title, owner:r.owner||'', year:r.year, q:r.q, status:p[1], note:r.note||'' };
    if(p[1]==='done') x.pct=100; else if(rockPctOf_(r)>=100) x.pct=90;   // done is 100%; out of done, just short of it
    rkCall_('saveRock', x); });
  rkBindSliders_('rock', function(id, v){ var r=rkFind_(id); if(!r || v===rockPctOf_(r)) return;
    rkCall_('saveRock', { id:r.id, title:r.title, owner:r.owner||'', year:r.year, q:r.q, status:rkPctStatus_(r, v), note:r.note||'', pct:v }); });
  var fp=document.querySelector('[data-rkfpct]'); if(fp){ var fpv=fp.parentNode.querySelector('.rkPctVal'), fpg=gpSlideGuard(fp, null, function(){});
    fp.oninput=function(){ if(fpg.scrolling()) return; var v=Number(fp.value)||0; fp.setAttribute('style', ringVars(v)); if(fpv){ fpv.textContent=v+'%'; fpv.style.color=pctColor(v); } if(T.form){ T.form.pct=v; T.form.status=rkPctStatus_(T.form, v); } }; }
  each('[data-rockedit]', function(b){ var r=rkFind_(b.getAttribute('data-rockedit')); if(!r) return;
    T.form={ id:r.id, title:r.title, owner:r.owner||'', note:r.note||'', status:r.status, pct:rockPctOf_(r), year:r.year, q:r.q, campus:r.campus, dept:r.dept, ministry:r.ministry||'', scoreId:r.scoreId||'', goalId:r.goalId||'' }; render();
    var f=document.getElementById('rkForm'); if(f && f.scrollIntoView) f.scrollIntoView({ block:'nearest' }); });
  document.querySelectorAll('[data-rkf]').forEach(function(el){ el.oninput=el.onchange=function(){ if(T.form) T.form[el.getAttribute('data-rkf')]=el.value; }; });
  var sv=document.getElementById('rkSave'); if(sv) sv.onclick=function(){ var f=T.form; if(!String(f.title||'').trim()){ showMsg(t('Give it a name first.')); return; }
    var x={ id:f.id, title:f.title, owner:f.owner, year:f.year, q:f.q, status:f.status, note:f.note, pct:f.pct }; if(f.scoreId!=null) x.scoreId=f.scoreId; if(f.goalId!=null) x.goalId=f.goalId;
    rkCall_('saveRock', x, function(){ T.form=null; showMsg(t('Saved')); }); };
  /* Dec 2026: a rock's projects (the board's cards), carrying a rock into next quarter, ideas from what is off track */
  each('[data-rkproj]', function(b){ rkOpenProject_(b.getAttribute('data-rkproj'), null); });
  each('[data-rkprojadd]', function(b){ rkOpenProject_(null, b.getAttribute('data-rkprojadd')); });
  each('[data-rkcarry]', function(b){ var r=rkFind_(b.getAttribute('data-rkcarry')), N=rkQ_('next'); if(!r) return;
    var x={ campus:r.campus, dept:r.dept, ministry:r.ministry||'', title:r.title, owner:r.owner||'', year:N.year, q:N.q, status:'on', pct:0, note:r.note||'' }; if(r.scoreId) x.scoreId=r.scoreId; if(r.goalId) x.goalId=r.goalId;
    rkCall_('saveRock', x, function(){ showMsg(t('Carried into next quarter')); }); });
  each('[data-rksug]', function(b){ var p=b.getAttribute('data-rksug').split('§'), key=p[0], sg=(rkSuggest_(key.split('|')[1], key.split('|')[0])||[])[Number(p[1])]; if(!sg) return;
    T.d[key]=sg.title; T.sug=T.sug||{}; T.sug[key]=sg.scoreId||''; T.deptAdd[key]=true; render(); var i=document.querySelector('[data-rkadd="'+key+'"]'); if(i){ i.focus(); try { i.setSelectionRange(i.value.length, i.value.length); } catch(e){} } });
  each('#rkPlanNext', function(){ T.q='next'; T.form=null; render(); var el=document.getElementById('rocksTab'); if(el && el.scrollIntoView) el.scrollIntoView({ block:'start' }); });
  var cn=document.getElementById('rkCancel'); if(cn) cn.onclick=function(){ T.form=null; render(); };
  var dl=document.getElementById('rkDel'); if(dl) dl.onclick=function(){ if(!gpAsk_(t('Delete this rock?'))) return; rkCall_('deleteRock', T.form.id, function(){ T.form=null; }); };
  var ac=document.getElementById('rkAdmCampus'); if(ac) ac.onchange=function(){ T.adm={ campus:ac.value, dept:'' }; render(); };
  var ad=document.getElementById('rkAdmDept'); if(ad) ad.onchange=function(){ T.adm.dept=ad.value; };
  var at=document.getElementById('rkAdmTitle'); if(at){ at.oninput=function(){ T.d.adm=at.value; }; at.onkeydown=function(e){ if(e.key==='Enter'){ e.preventDefault(); var x=document.getElementById('rkAdmAdd'); if(x) x.click(); } }; }
  var aa=document.getElementById('rkAdmAdd'); if(aa) aa.onclick=function(){ var title=String(T.d.adm||'').trim(), Q=rkQ_(T.q); if(!title){ showMsg(t('Give it a name first.')); return; }
    if(!T.adm || !T.adm.dept) return;
    rkCall_('saveRock', { campus:T.adm.campus, dept:T.adm.dept, ministry:'', title:title, owner:'', year:Q.year, q:Q.q, status:'on', note:'' }, function(){ T.d.adm=''; S.adminRockAcc[T.adm.campus+'|'+T.adm.dept]=true; }); };
  var ln=document.getElementById('leadNoteRocks'); if(ln) ln.ontoggle=function(){ S.leadNoteRocksOpen=ln.open; };
  bindScoreBoard_();
}

/* The numbers on a campus, for linking a weekly goal to one of them — grouped by department. */

/* ==================== the Scorecard ==================== */
var SBD_WEEKS=13, SBD_SHOW=6;
function sbdGoals_(campus, dept, ministry){
  var rec=((S.base && S.base.metricOverrides) || []).filter(function(r){ return r.campus===campus && r.dept===dept && r.ministry===ministry; })[0];
  return (rec && rec.goals && typeof rec.goals==='object') ? rec.goals : {};
}
/* is the week's figure where it should be? null when there is no figure or no goal to hold it against */
function sbdOn_(g, v){ if(!g || g.goal==null || v==null || v==='' || isNaN(Number(v))) return null; return g.dir==='lte' ? Number(v)<=g.goal : Number(v)>=g.goal; }
function sbdGoalText_(g, m){ return (g.dir==='lte' ? '≤ ' : '≥ ')+fmt(g.goal, m); }
function sbdDefaultDir_(m){ return (typeof LOWER_BETTER!=='undefined' && LOWER_BETTER[m]) ? 'lte' : 'gte'; }
/* The board at the top of a ministry's Scorecard: "n of m on target", then each number with its goal,
   the week's figure and its mark, and thirteen weeks of marks. `wk` is the week the page is on. */
function scoreBoardHtml_(campus, dept, ministry, data, wk, readOnly){
  var live=gpNoTyping_(), metrics=live ? lscGoalMetrics_(campus, dept, ministry, data, wk) : inputMetricsFor(campus, dept, ministry); if(!metrics.length && !live) return '';
  if(live && (readOnly || !S.sbd || S.sbd.key!==rkKey_(campus, dept, ministry))) return liveScoreHtml_(campus, dept, ministry, data, wk, readOnly);   // nobody types numbers: the board that counts itself (teams/81-scorecard.js)
  var entries=(data && data.entries) || {}, goals=sbdGoals_(campus, dept, ministry), key=rkKey_(campus, dept, ministry);
  var canSet=!readOnly && canEditMetricsClient_(campus, dept, ministry), E=!readOnly && S.sbd && S.sbd.key===key ? S.sbd : null;   // readOnly: the Advisory Board looking in
  var isCur=Number(wk)===Number(thisWeek());
  var withGoal=metrics.filter(function(m){ return goals[m]; }), on=0, waiting=0;
  withGoal.forEach(function(m){ var v=(entries[m]||{})[String(wk)], o=sbdOn_(goals[m], v); if(o===true) on++; else if(o===null) waiting++; });
  var h='<div class="card sbd" id="scoreBoard" data-sbd="'+esc(key)+'"><div class="lmRowHead sbdHead"><div style="min-width:0"><div class="goalCardTitle">📊 '+esc(t('Scorecard'))+'</div>'+
    '<div class="sbdLine" id="sbdHeadline">'+(withGoal.length
      ? '<b>'+esc(gpT(isCur ? '{d} of {n} on target this week' : '{d} of {n} on target in week {wk}',{d:on, n:withGoal.length, wk:wk}))+'</b>'+(waiting ? ' <span class="hint">· '+esc(gpT('{n} not entered yet',{n:waiting}))+'</span>' : '')
      : '<span class="hint">'+esc(canSet ? t('No goals yet. Set a goal for a number and each week shows ✓ or ✗ against it.') : t('No goals set yet for these numbers.'))+'</span>')+'</div></div>'+
    (canSet && !E ? '<button class="linkbtn inline" id="sbdEdit">🎯 '+esc(withGoal.length ? t('Goals') : t('Set goals'))+'</button>' : '')+'</div>';
  if(E){
    h+='<p class="hint" style="margin:0 0 8px">'+esc(t('A goal is for one week. Leave a box empty for no goal.'))+'</p>';
    metrics.forEach(function(m){ var v=E.vals[m]||{ goal:'', dir:sbdDefaultDir_(m) };
      h+='<div class="sbdSet"><span class="sbdName">'+esc(t(m))+'</span><select data-sbddir="'+esc(m)+'" aria-label="'+esc(t('At least or at most'))+'"><option value="gte"'+(v.dir!=='lte'?' selected':'')+'>'+esc(t('At least (≥)'))+'</option><option value="lte"'+(v.dir==='lte'?' selected':'')+'>'+esc(t('At most (≤)'))+'</option></select>'+
        '<input type="text" inputmode="decimal" data-sbdgoal="'+esc(m)+'" value="'+esc(v.goal)+'" placeholder="'+esc((live && lscUsual_(campus, dept, ministry, data, wk, m)) || t('a number'))+'" aria-label="'+esc(gpT('Goal for {metric}',{metric:t(m)}))+'"></div>'; });
    return h+'<div class="btnRow" style="margin-top:10px"><button class="btn" id="sbdSave">'+esc(t('Save'))+'</button><button class="btn ghost" id="sbdCancel">'+esc(t('Cancel'))+'</button></div></div>';
  }
  /* the numbers with a goal first, then the ones that have figures, then the rest */
  var has_=function(m){ return Object.keys(entries[m]||{}).length>0; };
  var order=withGoal.concat(metrics.filter(function(m){ return !goals[m] && has_(m); }), metrics.filter(function(m){ return !goals[m] && !has_(m); }));
  var list=(S.sbdAll===key) ? order : order.slice(0, Math.max(SBD_SHOW, withGoal.length));
  list.forEach(function(m){
    var wks=entries[m]||{}, g=goals[m], v=wks[String(wk)], o=sbdOn_(g, v), has=v!==undefined && v!==null && v!=='';
    h+='<div class="sbdRow'+(g ? (o===true?' on':o===false?' off':'') : ' plain')+'" data-sbdrow="'+esc(m)+'"><div class="sbdTop"><span class="sbdName">'+esc(t(m))+'</span>'+
      (g ? '<span class="sbdGoal">'+esc(sbdGoalText_(g, m))+'</span>' : '')+
      '<span class="sbdVal">'+(has ? fmt(Number(v), m) : '—')+'</span>'+
      (g ? '<span class="lmMark sbdMark" aria-label="'+esc(o===true ? t('On target') : o===false ? t('Off target') : t('Not entered yet'))+'">'+(o===true?'✓':o===false?'✗':'–')+'</span>' : '')+'</div>';
    if(g){
      h+='<div class="sbdCells" role="img" aria-label="'+esc(gpT('The last {n} weeks',{n:SBD_WEEKS}))+'">';
      for(var w=Number(wk)-SBD_WEEKS+1; w<=Number(wk); w++){
        if(w<1){ h+='<span class="sbdC none" aria-hidden="true"></span>'; continue; }
        var x=wks[String(w)], ox=sbdOn_(g, x);
        h+='<span class="sbdC '+(ox===true?'on':ox===false?'off':'none')+(w===Number(wk)?' cur':'')+'" title="'+esc(gpT('Week {wk}',{wk:w})+(x===undefined || x===null ? '' : ': '+fmt(Number(x), m)))+'">'+(ox===true?'✓':ox===false?'✗':'–')+'</span>';
      }
      h+='</div>';
    } else if(has || Object.keys(wks).length) h+='<div class="sbdSub">'+esc(isCur ? t('this week') : gpT('Week {wk}',{wk:wk}))+gpVsLastWeek(wks, Number(wk), m, has ? v : '')+'</div>';
    h+='</div>';
  });
  if(order.length>list.length) h+='<button class="linkbtn inline" id="sbdAll">'+esc(gpT('Show all {n} numbers',{n:order.length}))+'</button>';
  else if(S.sbdAll===key && order.length>Math.max(SBD_SHOW, withGoal.length)) h+='<button class="linkbtn inline" id="sbdAll">'+esc(t('Show fewer'))+'</button>';
  return h+'</div>';
}
function bindScoreBoard_(){
  var box=document.getElementById('scoreBoard'); if(!box) return;
  var key=box.getAttribute('data-sbd'), p=key.split('|'), campus=p[0], dept=p[1], ministry=p[2];
  var ed=document.getElementById('sbdEdit'); if(ed) ed.onclick=function(){ gpTap(); var g=sbdGoals_(campus, dept, ministry), vals={};
    Object.keys(g).forEach(function(m){ vals[m]={ goal:String(g[m].goal), dir:g[m].dir==='lte' ? 'lte' : 'gte' }; }); S.sbd={ key:key, vals:vals }; render(); };
  var slot=function(m){ return S.sbd.vals[m] || (S.sbd.vals[m]={ goal:'', dir:sbdDefaultDir_(m) }); };
  box.querySelectorAll('[data-sbdgoal]').forEach(function(inp){ inp.oninput=function(){ slot(inp.getAttribute('data-sbdgoal')).goal=inp.value; }; });
  box.querySelectorAll('[data-sbddir]').forEach(function(sel){ sel.onchange=function(){ slot(sel.getAttribute('data-sbddir')).dir=sel.value; }; });
  var cn=document.getElementById('sbdCancel'); if(cn) cn.onclick=function(){ S.sbd=null; render(); };
  var sv=document.getElementById('sbdSave'); if(sv) sv.onclick=function(){
    var goals={}, bad='';
    Object.keys(S.sbd.vals).forEach(function(m){ var v=S.sbd.vals[m], raw=String(v.goal==null ? '' : v.goal).replace(/,/g,'').trim(); if(raw==='') return;
      var n=Number(raw), rg=kpiRange(m);
      if(isNaN(n)){ bad=bad || gpT('{metric}: type a number.',{metric:t(m)}); return; }
      if(rg && (n<rg.min || n>rg.max)){ bad=bad || gpT('{metric} goes from {min} to {max}.',{metric:t(m), min:rg.min, max:rg.max}); return; }
      goals[m]={ goal:n, dir:v.dir==='lte' ? 'lte' : 'gte' }; });
    if(bad){ showMsg(bad); return; }
    sv.disabled=true;
    run('saveMetricGoals',[S.auth.user,S.auth.pin,campus,dept,ministry,goals],function(d){
      if(d && d.ok){ if(S.base) S.base.metricOverrides=d.metricOverrides; S.sbd=null; showMsg((d.rejected||[]).length ? t('Saved — but a goal outside its range was left out.') : t('Saved')); }
      else { var no=d && d.err==='not_authorized'; showMsg(no ? t('Only the ministry’s leader, Campus Leadership or an admin sets the goals.') : t('That didn’t save — try again.')); }
      render(); }, function(){ showMsg(t('No connection — try again when you are online.')); render(); });
  };
  var all=document.getElementById('sbdAll'); if(all) all.onclick=function(){ S.sbdAll = S.sbdAll===key ? null : key; render(); };
  var gl=document.getElementById('mmGlance'); if(gl) gl.ontoggle=function(){ S.mmGlanceOpen=gl.open; };
}
