/* ==================== My Home with four widgets (in beta, Dec 2026, Uriah and Andrew) ====================
   "Turn the rocks, weekly goals, tasks and scorecard into 4 app-size widgets … little graphics and numbers … green, red … clickable to
   open them into a full page … a cool animation, like when you open an app on your phone … a button that says go back to home … put the
   habit tracker back in the main dashboard … the Bible a bit more muted." Built from the preview they approved (previews/home-widgets.html).
   While the beta part `home` is on (featureOn_, 59-beta.js) My Home (56-home.js homeFocusHtml_) is: the dashboard card with the habit row in
   it (dashHide_), the verse of the day on top as in the live view (its own muted card until Dec 2026), the four widgets (`#hmWidgets`,
   `[data-hmw]`), Coming up. A tap on a widget opens its page (`S.hmOpen` rocks | goals | tasks | score, `#hmFull`), zooming up from the
   widget like an iPhone app (`hwOpenApp_` / `hwCloseApp_`, below; none under reduced motion), with **← Home** (`#hmBack`) shrinking back into it. Each page is the part
   of My Home that was there before (hmQuarterHtml_, the goals card, the tasks, my ministry's Scorecard), so its own buttons work as they did.
   The words are inline {en, km} (`HW_TX`, Khmer drafts). */
var HW_TX = {
  rocks:{en:'Rocks',km:'ថ្មធំ'}, goals:{en:'Weekly goals',km:'គោលដៅប្រចាំសប្តាហ៍'}, tasks:{en:'Tasks',km:'កិច្ចការ'}, score:{en:'Scorecard',km:'តារាងពិន្ទុ'},
  glance:{en:'My week at a glance',km:'សប្តាហ៍របស់ខ្ញុំមួយភ្លែត'}, tap:{en:'Tap to open',km:'ចុចដើម្បីបើក'},
  onTrack:{en:'on track · Q{q}',km:'ដើរតាមផែនការ · ត្រីមាសទី{q}'},
  noRocks:{en:'No rocks yet',km:'មិនទាន់មានថ្មធំ'},
  goalsDone:{en:'{d} of {n} done this week',km:'រួចរាល់ {d} ក្នុងចំណោម {n} សប្តាហ៍នេះ'},
  noGoals:{en:'Set this week’s goals',km:'កំណត់គោលដៅសប្តាហ៍នេះ'},
  open:{en:'open · {n} due today',km:'នៅបើក · {n} ត្រូវធ្វើថ្ងៃនេះ'},
  late:{en:'{n} late',km:'យឺត {n}'},
  onTarget:{en:'{d} of {n} on target',km:'ត្រូវគោលដៅ {d} ក្នុងចំណោម {n}'},
  noScore:{en:'No goals set yet',km:'មិនទាន់កំណត់គោលដៅ'},
  noMin:{en:'Your ministry’s numbers show here once you have one.',km:'លេខរបស់កិច្ចការបម្រើរបស់អ្នកនឹងបង្ហាញនៅទីនេះ។'},
  home:{en:'← Home',km:'← ទំព័រដើម'},
  more:{en:'+{n} more',km:'+{n} ទៀត'}, addRock:{en:'Tap to set one',km:'ចុចដើម្បីកំណត់'},
  noTasks:{en:'No open tasks',km:'គ្មានកិច្ចការដែលនៅសល់'}, laterTasks:{en:'Later, and with no day',km:'ពេលក្រោយ និងគ្មានថ្ងៃកំណត់'}, noDay:{en:'No day',km:'គ្មានថ្ងៃ'},
  leadScore:{en:'Leadership scorecard · last week',km:'តារាងពិន្ទុថ្នាក់ដឹកនាំ · សប្តាហ៍មុន'}, openMeet:{en:'Open the meeting’s scorecard',km:'បើកតារាងពិន្ទុនៃកិច្ចប្រជុំ'},
  linkHint:{en:'A number linked to a ministry’s number fills itself in. Change them on the meeting’s scorecard.',km:'លេខដែលភ្ជាប់ទៅលេខរបស់កិច្ចការបម្រើមួយ បំពេញដោយខ្លួនឯង។ ផ្លាស់ប្តូរពួកវានៅលើតារាងពិន្ទុនៃកិច្ចប្រជុំ។'},
  noLeadScore:{en:'No numbers on leadership’s scorecard yet',km:'មិនទាន់មានលេខនៅលើតារាងពិន្ទុថ្នាក់ដឹកនាំ'}, today:{en:'Today',km:'ថ្ងៃនេះ'}, lateOne:{en:'Late',km:'យឺត'},
  openN:{en:'{n} open',km:'នៅបើក {n}'},
  openMin:{en:'Open my ministry’s page',km:'បើកទំព័រកិច្ចការបម្រើរបស់ខ្ញុំ'}
};
function hw_(k, v){ var x=HW_TX[k]||{}, s=(typeof LANG!=='undefined' && LANG==='km' && x.km) ? x.km : (x.en||k); if(v) Object.keys(v).forEach(function(n){ s=s.split('{'+n+'}').join(v[n]); }); return s; }
function hwOn_(){ return typeof featureOn_==='function' && featureOn_('home') && typeof hmOn_==='function' && hmOn_(); }
function hwCol_(p){ return p>=70 ? 'var(--good)' : p>=40 ? 'var(--amber)' : 'var(--bad)'; }
function hwRing_(p, size, w, label){ return '<span class="hwRing" style="--p:'+p+';--c:'+hwCol_(p)+';--s:'+size+'px;--w:'+w+'px"><span>'+esc(label)+'</span></span>'; }

/* ---------- the numbers each widget shows ---------- */
/* a leader's widget also lists the leadership team's rocks (Dec 2026, Uriah: "they should be showing up in our personal thing") */
function hwRocks_(){ var all=hmMyRocks_().concat(hmNamedRocks_()).concat(typeof hmBaseRocks_==='function' ? hmBaseRocks_() : []); return { list:all, on:rkOnTrack_(all), avg:rkAvgPct_(all), q:rkQ_('now').q }; }
function hwGoals_(){ var rec=goalsForWeek(thisWeek()), items=((rec && rec.items) || []).filter(function(i){ return i && i.text; });
  var pcts=items.map(function(i){ return goalItemPct(i); });
  return { items:items, n:items.length, done:pcts.filter(function(p){ return p>=100; }).length, avg:pcts.length ? Math.round(pcts.reduce(function(a,b){ return a+b; },0)/pcts.length) : 0 }; }
/* every open task that is mine — given to me, or in my Inbox with nobody on it — dated soonest first, then those with no day
   (Dec 2026, Uriah: "just give me a list of my tasks … I see no tasks") */
function hwMyTasks_(){
  var G=S.gpt, list;
  if(G && G.tasks && G.lists){ var inbox=hmInboxId_();
    list=G.tasks.filter(function(x){ var as=x.assignees||[]; return !x.done && x.status!=='declined' && x.status!=='request' && (as.indexOf(S.me.id)>-1 || (x.listId===inbox && !as.length)); })
      .map(function(x){ return { id:x.id, title:x.title, due:x.due||'', time:x.time||'' }; }); }
  else list=((S.gpTaskInfo||{}).todo||[]).slice();
  return list.filter(function(x){ return !x.done && !(S.hmDone && S.hmDone[x.id]); })
    .sort(function(a,b){ return ((a.due||'9999')+(a.time||'')).localeCompare((b.due||'9999')+(b.time||'')); }); }
function hwTasks_(){ var today=todayStr(), list=hwMyTasks_();
  var d=new Date(); var mon=new Date(d); mon.setDate(d.getDate()-((d.getDay()+6)%7));
  var days=[]; for(var i=0;i<7;i++){ var x=new Date(mon); x.setDate(mon.getDate()+i); var s=fmtD(x); days.push({ d:s, n:list.filter(function(t){ return t.due===s; }).length, today:s===today }); }
  return { list:list, open:list.length, due:list.filter(function(t){ return t.due===today; }).length, late:list.filter(function(t){ return t.due && t.due<today; }).length, days:days }; }
/* Campus Leadership's widget is the leadership meeting's scorecard (the boot's leadScore): last week's numbers against their goals —
   the meeting reviews the week just gone — and thirteen weeks of marks, oldest first */
function hwLeadScore_(){ var L=S.leadScore, me=S.me; if(!L || !me || me.dept!==BL_DEPT) return null;
  var ms=(L.score||[]).filter(function(m){ return m.goal!=null; }), wk=L.weeks||[];
  if(!ms.length) return { n:0, on:0, marks:[], lead:true, rows:L.score||[] };
  var on1=function(m, k){ var v=m.vals && m.vals[k]; if(v==null) return null; return m.dir==='lte' ? v<=m.goal : v>=m.goal; };
  var last=wk[1]||wk[0], on=ms.filter(function(m){ return on1(m, last)===true; }).length, marks=[];
  wk.slice().reverse().forEach(function(k){ var hit=0, had=0; ms.forEach(function(m){ var o=on1(m, k); if(o!==null){ had++; if(o) hit++; } });
    marks.push(!had ? 'none' : hit*2>=had ? 'on' : 'off'); });
  return { n:ms.length, on:on, marks:marks, lead:true, rows:L.score||[], last:last }; }
function hwScore_(){ var me=S.me; if(S.dirScore && S.dirScore.groups) return { dir:true }; var LS=hwLeadScore_(); if(LS) return LS; if(!me || !me.ministry || typeof sbdGoals_!=='function') return null;
  var data=S.ministry, entries=(data && data.entries) || {}, goals=sbdGoals_(me.campus, me.dept, me.ministry), ms=Object.keys(goals), wk=Number(thisWeek());
  if(!ms.length) return { n:0, on:0, marks:[] };
  var on=ms.filter(function(m){ return sbdOn_(goals[m], (entries[m]||{})[String(wk)])===true; }).length, marks=[];
  for(var w=wk-12; w<=wk; w++){ if(w<1){ marks.push('none'); continue; }
    var hit=0, had=0; ms.forEach(function(m){ var o=sbdOn_(goals[m], (entries[m]||{})[String(w)]); if(o!==null){ had++; if(o) hit++; } });
    marks.push(!had ? 'none' : hit*2>=had ? 'on' : 'off'); }
  return { n:ms.length, on:on, marks:marks }; }

/* ---------- My Home in beta ---------- */
function hwWidgetsHtml_(){
  var R=hwRocks_(), G=hwGoals_(), T=hwTasks_(), C=hwScore_(), mx=Math.max.apply(null, T.days.map(function(x){ return x.n; }).concat([1]));
  var h='<div class="hwSec"><b>'+esc(hw_('glance'))+(typeof betaTag_==='function' ? betaTag_('home') : '')+'</b><span>'+esc(hw_('tap'))+'</span></div><div class="hwGrid" id="hmWidgets">';
  /* Rocks, goals and tasks show what was written (Dec 2026, Andrew: "shows the goals and … the rocks and … the things that you write into
     there, just so that you can see it … when you click on it, it enlarges it and you can edit it"): three lines each, the rest counted */
  var more=function(n){ return n>0 ? '<div class="hwMore">'+esc(hw_('more',{n:n}))+'</div>' : ''; };
  var rkCol=function(r){ return r.status==='off' ? 'var(--bad)' : r.status==='done' ? 'var(--accent)' : 'var(--good)'; };
  var pjo=typeof pjOn_==='function' && pjOn_();   // Projects · Weekly goals · Issues · Scorecard, in beta (71-projects.js)
  h+=pjo ? pjHomeBox_(R, T, more) : '<button class="hwW hwText" data-hmw="rocks"><div class="hwTop"><span class="hwName">🪨 '+esc(hw_('rocks'))+'</span>'+(R.list.length ? '<span class="hwChip">'+R.on+'/'+R.list.length+'</span>' : '')+'</div>'+
    (R.list.length ? '<div class="hwLines">'+R.list.slice(0,3).map(function(r){ var p=rockPctOf_(r);
        return '<div class="hwLine" data-hwrock><span class="hwLDot" style="background:'+rkCol(r)+'"></span><span class="hwLTxt">'+esc(r.title)+'</span><span class="hwLBar"><i style="width:'+p+'%;background:'+rkCol(r)+'"></i></span></div>'; }).join('')+'</div>'+more(R.list.length-3)
      : '<div class="hwEmpty">'+esc(hw_('noRocks'))+'<small>'+esc(hw_('addRock'))+'</small></div>')+
    '<div class="hwSub">'+esc(R.list.length ? hw_('onTrack',{q:R.q}) : 'Q'+R.q)+(typeof pjMine_==='function' && pjMine_().length ? ' · 📁 '+pjMine_().length : '')+'</div></button>';
  h+='<button class="hwW hwText" data-hmw="goals"><div class="hwTop"><span class="hwName">🎯 '+esc(hw_('goals'))+'</span>'+(G.n ? hwRing_(G.avg, 30, 4, '') : '')+'</div>'+
    (G.n ? '<div class="hwLines">'+G.items.slice(0,3).map(function(i){ var p=goalItemPct(i), dn=p>=100;
        return '<div class="hwLine'+(dn?' done':'')+'" data-hwgoal><span class="hwLChk">'+(dn?'✓':'')+'</span><span class="hwLTxt">'+esc(i.text)+'</span><span class="hwLBar" title="'+p+'%"><i style="width:'+Math.max(p, 4)+'%;background:'+(dn ? 'var(--good)' : hwCol_(p))+'"></i></span></div>'; }).join('')+'</div>'+more(G.n-3)
      : '<div class="hwEmpty">'+esc(hw_('noGoals'))+'</div>')+
    (G.n ? '<div class="hwSub">'+esc(hw_('goalsDone',{d:G.done, n:G.n}))+'</div>' : '')+'</button>';
  var today=todayStr(), tl=T.list;
  h+=pjo ? pjIssueBox_(more) : '<button class="hwW hwText" data-hmw="tasks"><div class="hwTop"><span class="hwName">'+(typeof gptIc_==='function' ? gptIc_('tasks','hmTaskIc')+' ' : '')+esc(hw_('tasks'))+'</span>'+(T.late ? '<span class="hwLate">'+esc(hw_('late',{n:T.late}))+'</span>' : '')+'</div>'+
    (tl.length ? '<div class="hwLines">'+tl.slice(0,3).map(function(x){ var late=x.due && x.due<today, when=!x.due ? '' : late ? hw_('lateOne') : x.due===today ? hw_('today') : gptDayLabel_(x.due);
        return '<div class="hwLine'+(late?' late':'')+'" data-hwtask><span class="hwLChk"></span><span class="hwLTxt">'+esc(x.title)+'</span><span class="hwLWhen">'+esc(when)+'</span></div>'; }).join('')+'</div>'+more(tl.length-3)
      : '<div class="hwEmpty">'+esc(hw_('noTasks'))+'</div>')+
    '<div class="hwSub">'+esc(hw_('openN',{n:T.open})+(T.due ? ' · '+hw_('today')+' '+T.due : ''))+'</div></button>';
  if(msHome_()) return h+msWidgetHtml_()+'</div>';   // a leader's own role scorecard (beta part myscore)
  if(C && C.dir){ var D=S.dirScore, g=Object.keys(D.groups)[0], G=D.groups[g], CL=dsClear_();
    var ln=function(l, v){ return '<div class="hwLine hwDs" data-hwds><span class="hwLTxt">'+esc(l)+'</span><span class="hwLWhen"><b>'+esc(v)+'</b></span></div>'; };
    h+='<button class="hwW hwText" data-hmw="score"><div class="hwTop"><span class="hwName">📊 '+esc(hw_('score'))+'</span></div><div class="hwLines">'+
      ln(ds_(g), G.staff)+ln(ds_('oo'), G.now.oo)+(CL ? ln(ds_('clear'), CL.led+'/'+CL.n) : '')+ln(ds_('debt'), '$'+Number(G.debt).toLocaleString('en-US'))+
      '</div><div class="hwSub">'+esc(ds_('last',{m:dsMonthName_(D.months[0])}))+'</div></button>';
    return h+'</div>'; }
  var sp=C && C.n ? Math.round(C.on/C.n*100) : 0;
  h+='<button class="hwW" data-hmw="score"><div class="hwTop"><span class="hwName">📊 '+esc(hw_('score'))+'</span>'+(C && C.n ? '<span class="hwDot" style="background:'+(sp>=70?'var(--good)':'var(--bad)')+'"></span>' : '')+'</div>'+
    (C && C.n ? '<div class="hwMarks">'+C.marks.map(function(m){ return '<span class="'+m+'"></span>'; }).join('')+'</div><div class="hwBig" style="color:'+(sp>=70?'var(--good)':'var(--bad)')+'">'+sp+'%</div><div class="hwSub">'+esc(hw_('onTarget',{d:C.on, n:C.n}))+'</div>'
      : '<div class="hwBig">—</div><div class="hwSub">'+esc(hw_(C && C.lead ? 'noLeadScore' : 'noScore'))+'</div>')+'</button>';
  return h+'</div>';
}
function hwPageBody_(k){
  if(k==='rocks' && typeof pjOn_==='function' && pjOn_()) return '<button class="btn" data-pjgo="" style="margin:0 0 12px">▦ '+esc(pj_('openBoard'))+'</button>'+hmTodayHtml_().replace(/<div class="hmHabits">[\s\S]*<\/div><\/div>$/, '</div>')+hmQuarterHtml_();
  if(k==='rocks') return hmQuarterHtml_();
  if(k==='goals') return goalsCardHtml(goalsViewWeek(), true);
  if(k==='tasks'){ var today=todayStr(), end=hmWeekEnd_(), wkList=hmTodo_().filter(function(x){ return x.due && x.due>today && x.due<=end; });
    var later=hwMyTasks_().filter(function(x){ return !x.due || x.due>end; });
    return hmTodayHtml_().replace(/<div class="hmHabits">[\s\S]*<\/div><\/div>$/, '</div>')+(wkList.length ? '<div class="card hmCard" id="hmWeekTasks"><div class="hmSub" style="margin-top:0">'+esc(hm_('wTasks'))+'</div>'+wkList.map(hmTaskRow_).join('')+'</div>' : '')+
      (later.length ? '<div class="card hmCard" id="hwLaterTasks"><div class="hmSub" style="margin-top:0">'+esc(hw_('laterTasks'))+'</div>'+later.map(hmTaskRow_).join('')+'</div>' : ''); }
  if(k==='score' && msHome_()) return msPageHtml_();
  if(k==='score' && S.dirScore && S.dirScore.groups) return dsHtml_()+(hwLeadScore_() ? '<button class="btn ghost" id="hwOpenMeet">'+esc(hw_('openMeet'))+'</button>' : '');
  if(k==='score' && hwLeadScore_()){ var C=hwLeadScore_(), num=function(v){ return v==null ? '—' : String(Math.round(Number(v)*100)/100); };
    return '<div class="card" id="hwLeadScore"><div class="hmSub" style="margin-top:0">'+esc(hw_('leadScore'))+'</div>'+
      (C.rows.length ? C.rows.map(function(m){ var v=m.vals && m.vals[C.last], o=(v==null || m.goal==null) ? null : (m.dir==='lte' ? v<=m.goal : v>=m.goal);
        return '<div class="hwScRow" data-hwscrow><span class="hwScMark '+(o===null?'none':o?'on':'off')+'" aria-label="'+esc(o===null ? '' : o ? t('On track') : t('Off track'))+'">'+(o===null?'–':o?'✓':'✗')+'</span>'+
          '<span class="hwScName">'+esc(m.name)+(m.src==='metric' ? ' <small>🔗</small>' : '')+'</span><span class="hwScVal"><b>'+esc(num(v))+'</b>'+(m.goal!=null ? '<small>'+(m.dir==='lte'?'≤ ':'≥ ')+esc(num(m.goal))+'</small>' : '')+'</span></div>'; }).join('')
        : '<p class="sub" style="margin:0">'+esc(hw_('noLeadScore'))+'</p>')+
      '<p class="hint" style="margin:8px 0 0">'+esc(hw_('linkHint'))+'</p></div><button class="btn ghost" id="hwOpenMeet">'+esc(hw_('openMeet'))+'</button>'; }
  if(k==='score'){ var me=S.me; if(!me.ministry) return '<div class="card"><p class="sub" style="margin:0">'+esc(hw_('noMin'))+'</p></div>';
    return (scoreBoardHtml_(me.campus, me.dept, me.ministry, S.ministry, thisWeek(), false) || '<div class="card"><p class="sub" style="margin:0">'+esc(hw_('noScore'))+'</p></div>')+
      '<button class="btn ghost" id="hwOpenMin">'+esc(hw_('openMin'))+'</button>'; }
  return '';
}
function hwFullHtml_(){ var k=S.hmOpen;
  return '<div class="hwFull" id="hmFull" data-hmfull="'+esc(k)+'"><button class="hwBack" id="hmBack">'+esc(hw_('home'))+'</button><h2 class="hwTitle">'+esc(k==='rocks' && typeof pjOn_==='function' && pjOn_() ? pj_('projects') : hw_(k))+'</h2>'+(k==='score' && typeof ooScoreHtml_==='function' ? ooScoreHtml_() : '')+hwPageBody_(k)+'</div>'; }
function homeWidgetsHtml_(){
  if(S.hmOpen) return hwFullHtml_();
  var h=recapHomeHtml_()+ssHomeHtml_()+miniDashboardHtml();   // 🎅 Secret Santa on top, as in the live view   // the verse under your photo, as in the live view (Dec 2026, Andrew: "once the live view is up, update it in the beta view as well")
  h+=visionHomeHtml_();
  h+=gpQueueBannerHtml_()+phaseBanner(weekPhase(), thisWeek())+f30CardHtml_()+pgapHtml_();
  h+=habitSheetHtml_();
  h+=dlPrepHtml_()+msPrepHtml_()+hwWidgetsHtml_()+(typeof ooScoreHtml_==='function' ? ooScoreHtml_() : '');   // a mentor's two 1-on-1 scores, under the widgets
  h+=cevCardHtml_('staff')+calHomeCardHtml_();
  return h; }

/* ---------- the zoom, like opening an app on an iPhone ----------
   While it moves, a fixed copy of the page (the header and #main, `.hwApp`) grows from the widget's box — or an app's
   icon — to the whole screen, the widget's own face growing with it and fading as the page fades in (`.hwGhost`), and
   the home behind comes a little nearer and fades. Back is the same, played the other way into the widget where it now
   stands. Smoother (2 Jan 2027, Uriah: "smooth all the app opening zoom effect"): only transform and opacity move, which
   a phone's graphics chip does by itself — no blur and no moving clip-path, which had to be painted again every frame.
   The window (`.hwApp`, its corners cut by overflow) is squashed to the box's shape and `.hwHold` inside it stretched
   back by as much, frame by frame (hwFrames_), so nothing in it looks stretched; the curve is a spring's that settles
   without bouncing. The real page is drawn under the finished copy, which leaves two frames later: no jump, no flash.
   Off under reduced motion. */
var HW_OPEN_MS=440, HW_CLOSE_MS=380;
function hwReduced_(){ try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch(e){ return false; } }
function hwCanAnim_(){ return !hwReduced_() && !!(document.body && document.body.animate); }
function hwSpring_(x){ var w=7.5, f=function(v){ return 1-(1+w*v)*Math.exp(-w*v); }; return f(x)/f(1); }   // 0 → 1, quick off the mark, soft to rest
function hwLayer_(mainHtml, scrollY){
  var hd=document.querySelector('header'), mn=document.getElementById('main'), L=document.createElement('div'), hold=document.createElement('div'), inner=document.createElement('div');
  L.className='hwApp'; L.style.width=window.innerWidth+'px'; L.style.height=window.innerHeight+'px'; L.setAttribute('aria-hidden','true'); hold.className='hwHold'; inner.className='hwAppIn';
  var bs=getComputedStyle(document.body); inner.style.paddingLeft=bs.paddingLeft; inner.style.paddingRight=bs.paddingRight; inner.style.paddingTop=bs.paddingTop;
  if(hd) inner.appendChild(hd.cloneNode(true));
  var m; if(typeof mainHtml==='string'){ m=mn.cloneNode(false); m.innerHTML=mainHtml; } else m=mainHtml;
  m.removeAttribute('id'); m.classList.remove('gpEnter'); inner.appendChild(m);
  inner.style.transform='translateY('+(-(scrollY||0))+'px)';
  hold.appendChild(inner); L.appendChild(hold); document.body.appendChild(L); return L; }
function hwGhost_(L, w, r){ var g=document.createElement('div'); g.className='hwGhost';
  g.style.width=r.width+'px'; g.style.height=r.height+'px'; g.style.transform='scale('+(window.innerWidth/r.width)+')';
  var c=w.cloneNode(true); c.removeAttribute('data-hmw'); c.style.visibility=''; c.querySelectorAll('[id]').forEach(function(x){ x.removeAttribute('id'); }); g.appendChild(c);
  /* an icon is a coloured tile: the whole window is that tile first, and turns into the page (as an iPhone does it) */
  if(w.classList.contains('qaIc')){ var cs=getComputedStyle(w.isConnected ? w : g), t=document.createElement('div'); t.className='hwTint'; t.style.background=w._bg||cs.background; L.firstChild.appendChild(t); c.style.background='none'; c.style.boxShadow='none'; }
  L.firstChild.appendChild(g); return g; }
/* the window's shape and what is in it, frame by frame, from the box r to the whole screen (or back) */
function hwFrames_(r, open){
  var W=window.innerWidth, H=window.innerHeight, N=40, out=[], hold=[];
  for(var i=0;i<=N;i++){ var p=hwSpring_(i/N); if(!open) p=1-p;
    var sx=(r.width+(W-r.width)*p)/W, sy=(r.height+(H-r.height)*p)/H;
    out.push({ transform:'translate3d('+(r.left*(1-p)).toFixed(2)+'px,'+(r.top*(1-p)).toFixed(2)+'px,0) scale('+sx.toFixed(5)+','+sy.toFixed(5)+')' });
    hold.push({ transform:'scale3d(1,'+(sx/sy).toFixed(5)+',1)' }); }
  return { win:out, hold:hold }; }
function hwMove_(L, r, g, open, ms){
  var F=hwFrames_(r, open), hold=L.firstChild, inner=hold.firstChild, o={ duration:ms, easing:'linear', fill:'both' };
  var a=L.animate(F.win, o), t=hold.querySelector('.hwTint'); hold.animate(F.hold, o);
  [g, t].forEach(function(n){ if(n) n.animate(open ? [{ opacity:1 }, { opacity:1, offset:.06 }, { opacity:0, offset:.34 }, { opacity:0 }] : [{ opacity:0 }, { opacity:0, offset:.16 }, { opacity:1, offset:.46 }, { opacity:1 }], o); });
  inner.animate(open ? [{ opacity:0 }, { opacity:0, offset:.03 }, { opacity:1, offset:.22 }, { opacity:1 }] : [{ opacity:1 }, { opacity:1, offset:.1 }, { opacity:0, offset:.42 }, { opacity:0 }], o);
  return a; }
/* the home behind it: nearer and gone, or back; `mn`, `m` its box */
function hwHome_(r, open, ms, mn){ mn=mn||document.getElementById('main'); if(!mn || !mn.animate) return null; var m=mn.getBoundingClientRect();
  mn.style.transformOrigin=(r.left + r.width/2 - m.left)+'px '+(r.top + r.height/2 - m.top)+'px';
  var near={ transform:'scale(1)', opacity:1 }, far={ transform:'scale(1.06)', opacity:0 };
  var a=mn.animate(open ? [near, far] : [far, near], { duration:ms*.8, easing:'cubic-bezier(.22,.8,.3,1)', fill:'forwards' });
  return function(){ try { a.cancel(); } catch(e){} mn.style.transformOrigin=''; }; }
/* the copy goes once the page under it has been painted */
function hwLeave_(L){ var go=function(){ if(L.parentNode) L.parentNode.removeChild(L); }; requestAnimationFrame(function(){ requestAnimationFrame(go); }); setTimeout(go, 200); }
function hwDone_(fn, a, ms){ var did=false, go=function(){ if(did) return; did=true; fn(); };
  if(a) a.onfinish=go; setTimeout(go, ms+300); }
/* the Tasks widget opens GP Tasks itself, the whole list (Dec 2026, Andrew: "when I click on tasks, have it open the all tasks part") */
function hwToTasks_(){ S.wk=''; S.gptFrom='week'; S.gptPageScope=null; S.view='tasks'; S.gptOpen=null; S.gptDraft=null; S.gptHw=true; }
function hwOpenApp_(b){
  if(S.hwAnim) return; var k=b.getAttribute('data-hmw'), toTasks=k==='tasks' && typeof gptPageHtml_==='function', toIss=k==='issues', toPj=k==='rocks' && typeof pjOn_==='function' && pjOn_(); gpTap();   // Projects opens the tool itself, not only the quarter's rocks (24 Dec 2026, Uriah)
  S.hmScrollY=window.scrollY||0; S.hmFrom={ k:k };
  var land=function(){ if(toIss) pjToIssues_(); else if(toPj) pjToProjects_(); else if(toTasks) hwToTasks_(); else S.hmOpen=k; };
  if(!hwCanAnim_()){ land(); window.scrollTo(0,0); render(); return; }
  var r=b.getBoundingClientRect(), html;
  if(toTasks){ var keep={ v:S.view, f:S.gptFrom, sc:S.gptPageScope }; try { S.view='tasks'; S.gptFrom='week'; S.gptPageScope=null; html=gptPageHtml_(null); } finally { S.view=keep.v; S.gptFrom=keep.f; S.gptPageScope=keep.sc; } }
  else if(toIss || toPj){ var kv=S.view; try { if(toPj) pjToProjects_(); else pjToIssues_(); html=pjPageHtml_(); } finally { S.view=kv; } }
  else { S.hmOpen=k; try { html=hwFullHtml_(); } finally { S.hmOpen=null; } }
  var L=hwLayer_(html, 0), g=hwGhost_(L, b, r);
  S.hwAnim=true; b.style.visibility='hidden';
  var a=hwMove_(L, r, g, true, HW_OPEN_MS), home=hwHome_(r, true, HW_OPEN_MS);
  hwDone_(function(){ land(); window.scrollTo(0,0); if(home) home(); S.hwAnim=false; render(); hwLeave_(L); }, a, HW_OPEN_MS); }
function hwCloseApp_(k0, leave){
  if(S.hwAnim) return; var k=k0||S.hmOpen; gpTap();
  var back=function(){ if(leave) leave(); else S.hmOpen=null; render(); window.scrollTo(0, S.hmScrollY||0); return document.querySelector('[data-hmw="'+k+'"]'); };
  if(!hwCanAnim_()){ var w0=back(); if(w0 && S.hmScrollY==null && w0.scrollIntoView) w0.scrollIntoView({ block:'center' }); return; }
  var mn=document.getElementById('main'), L=hwLayer_(mn.innerHTML, window.scrollY||0);
  var w=back(); if(!w){ L.remove(); return; }
  var r=w.getBoundingClientRect();
  if(r.bottom < 0 || r.top > window.innerHeight){ w.scrollIntoView({ block:'center' }); r=w.getBoundingClientRect(); }
  var g=hwGhost_(L, w, r);
  S.hwAnim=true; w.style.visibility='hidden';
  var a=hwMove_(L, r, g, false, HW_CLOSE_MS), home=hwHome_(r, false, HW_CLOSE_MS);
  hwDone_(function(){ w.style.visibility=''; if(home) home(); S.hwAnim=false; hwLeave_(L); }, a, HW_CLOSE_MS); }
/* ---------- an app's icon (.qaIc: My Home's apps, Campus Leadership's, a ministry's, a team's) opens the same way ----------
   Its own button does what it does; seen here only before and after: when a tap on one has drawn another page, the old
   page is laid over it, and the new one grows out of the icon; going home shrinks it back in. One that opens a sheet or a link moves nothing. */
var _hwTap=null;
function hwIconsOn_(){ try { if(navigator.webdriver && !localStorage.getItem('gp-motion-test')) return false; } catch(e){} return hwCanAnim_() && !S.hwAnim && !S.qaEdit && !document.hidden; }
function hwWhere_(){ return [S.view, S.mmTab, S.lwTab, S.leadTab, S.hmOpen, S.cafeTab, S.finTab, S.adminSub, S.mmBrowseDept, S.mmBrowseMinistry].join('|'); }
function hwIcon_(id){ return id ? document.querySelector('#main [data-qago="'+id+'"] .qaIc') : null; }
function hwSnap_(ic){ var c=ic.cloneNode(true), cs=getComputedStyle(ic); c._bg=cs.backgroundImage!=='none' ? cs.backgroundImage : cs.backgroundColor; c.style.color=cs.color; c.style.borderRadius=cs.borderRadius; return c; }
window.addEventListener('click', function(e){
  var q=e.target && e.target.closest ? e.target : null, b=q && q.closest('#main button, nav.bottom button'), mn=document.getElementById('main'), ic, home; if(!b || !mn) return;
  ic=b.querySelector('.qaIc');
  /* going home from an app opened by its icon: the Home tab, or a ← on top */
  home=!ic && S.hwIcon && S.view!=='week' && (b.getAttribute('data-tab')==='week' || /^\s*[←‹]/.test(b.textContent) || /back|ត្រឡប់/i.test((b.getAttribute('aria-label')||'')+' '+b.id+' '+b.className));
  if(!ic && !home){ return; }
  _hwTap=null; if(!hwIconsOn_()) return;
  _hwTap={ t:e.target, home:home, id:ic ? b.getAttribute('data-qago')||'' : '', ic:ic ? hwSnap_(ic) : null, r:ic ? ic.getBoundingClientRect() : null, m:mn.cloneNode(true), y:window.scrollY||0, w:hwWhere_(), v:S.view };
}, true);
window.addEventListener('click', function(e){
  var T=_hwTap; if(!T || e.target!==T.t) return; _hwTap=null;
  var mn=document.getElementById('main'), old, L, g, r, ic;
  if(!mn || T.w===hwWhere_() || S.hwAnim || document.querySelector('.hwApp')) return;
  if(T.home){   // back into its icon
    if(S.view!=='week') return; ic=hwIcon_(S.hwIcon); S.hwIcon=''; if(!ic) return;
    r=ic.getBoundingClientRect(); if(!r.width || r.bottom<0 || r.top>window.innerHeight) return;
    if(typeof _mv!=='undefined' && _mv.pageA) try { _mv.pageA.cancel(); } catch(err){}
    L=hwLayer_(T.m, T.y); g=hwGhost_(L, hwSnap_(ic), r); S.hwAnim=true; ic.style.visibility='hidden';
    var back=hwHome_(r, false, HW_CLOSE_MS);
    hwDone_(function(){ ic.style.visibility=''; if(back) back(); S.hwAnim=false; hwLeave_(L); }, hwMove_(L, r, g, false, HW_CLOSE_MS), HW_CLOSE_MS); return; }
  if(!T.r.width) return; S.hwIcon=T.v==='week' ? T.id : '';
  if(typeof _mv!=='undefined' && _mv.pageA) try { _mv.pageA.cancel(); } catch(err){}
  old=hwLayer_(T.m, T.y); L=hwLayer_(mn.innerHTML, window.scrollY||0); g=hwGhost_(L, T.ic, T.r);
  S.hwAnim=true; hwHome_(T.r, true, HW_OPEN_MS, T.m);
  hwDone_(function(){ S.hwAnim=false; if(old.parentNode) old.parentNode.removeChild(old); hwLeave_(L); }, hwMove_(L, T.r, g, true, HW_OPEN_MS), HW_OPEN_MS);
});
function bindHomeWidgets_(){
  if(!hwOn_() || S.view!=='week') return;
  document.querySelectorAll('[data-hmw]').forEach(function(b){ b.onclick=function(){ hwOpenApp_(b); }; });
  var bk=document.getElementById('hmBack'); if(bk) bk.onclick=function(){ hwCloseApp_(); };
  var omt=document.getElementById('hwOpenMeet'); if(omt) omt.onclick=function(){ gpTap(); S.hmOpen=null; S.view='ministry'; S.mmBrowseDept=S.me.dept; S.mmBrowseMinistry=S.me.ministry; S.lwTab='board'; if(typeof lwTabKeep_==='function') lwTabKeep_('board'); S.leadTab='meet'; lmT_().sec='score'; render(); window.scrollTo(0,0); };
  var om=document.getElementById('hwOpenMin'); if(om) om.onclick=function(){ gpTap(); S.hmOpen=null; S.mmTab='ministry'; S.view='ministry'; render(); window.scrollTo(0,0); };
  if(S.hmOpen==='score' && typeof bindScoreBoard_==='function') bindScoreBoard_();
}

/* ---------- The Campus Directors' scorecard (Dec 2026, Uriah: "only put numbers that are automatically added up … divide them
   across … the national and the international … clear leaders … one of the scorecards for the campus directors") ----------
   The boot's dirScore (api.js dirScore_): for the director's campus, the International Campus Director's staff from abroad, the
   National Campus Director's Cambodian staff (an untitled Campus Director and an admin both) — today's numbers, and last month
   against the month before. Nothing typed, nothing that names a person. Clear leaders is the campus's ministries with a leader,
   worked out here like the Overview's (ministryLeaders_). Drawn on the Overview and on My Home's Scorecard widget. */
var DS_TX = {
  title:{en:'Director’s scorecard',km:'តារាងពិន្ទុនាយក'},
  intl:{en:'🌏 International staff',km:'🌏 បុគ្គលិកបរទេស'}, nat:{en:'🇰🇭 Cambodian staff',km:'🇰🇭 បុគ្គលិកខ្មែរ'},
  auto:{en:'Every number here counts itself from the app — nothing to type.',km:'លេខនីមួយៗនៅទីនេះរាប់ដោយខ្លួនឯងពីកម្មវិធី — គ្មានអ្វីត្រូវវាយទេ។'},
  people:{en:'People',km:'មនុស្ស'}, care:{en:'Care',km:'ការថែទាំ'}, growth:{en:'Growth',km:'ការរីកចម្រើន'}, base:{en:'The base',km:'មូលដ្ឋាន'},
  staff:{en:'Staff',km:'បុគ្គលិក'}, leaders:{en:'Leading a ministry or department',km:'ដឹកនាំកិច្ចការបម្រើ ឬនាយកដ្ឋាន'},
  clear:{en:'Ministries with a clear leader',km:'កិច្ចការបម្រើដែលមានអ្នកដឹកនាំច្បាស់'}, mentor:{en:'Have a mentor',km:'មានអ្នកណែនាំ'},
  arrived:{en:'Joined',km:'បានចូលរួម'}, left:{en:'Left',km:'បានចាកចេញ'},
  contracts:{en:'Contract in force',km:'កិច្ចសន្យាមានសុពលភាព'}, soon:{en:'{n} end within 90 days',km:'{n} ផុតកំណត់ក្នុង ៩០ ថ្ងៃ'},
  papers:{en:'Papers all signed',km:'ឯកសារបានចុះហត្ថលេខាទាំងអស់'}, away:{en:'Away this week',km:'អវត្តមានសប្តាហ៍នេះ'},
  oo:{en:'1-on-1s held',km:'ការជួបមួយទល់មួយបានធ្វើ'}, oo2:{en:'Had two 1-on-1s or more',km:'បានជួបមួយទល់មួយពីរដងឡើង'},
  checkin:{en:'Weekly check-ins answered',km:'ការឆែកសុខភាពប្រចាំសប្តាហ៍បានឆ្លើយ'}, health:{en:'Staff Health Score',km:'ពិន្ទុសុខភាពបុគ្គលិក'},
  app:{en:'Used the app',km:'បានប្រើកម្មវិធី'}, goals:{en:'Weekly goals set',km:'គោលដៅប្រចាំសប្តាហ៍បានកំណត់'}, habits:{en:'Ticked a habit',km:'បានគូសទម្លាប់'},
  books:{en:'Books finished',km:'សៀវភៅអានចប់'}, langKm:{en:'Took the Khmer level test',km:'បានធ្វើតេស្តកម្រិតភាសាខ្មែរ'}, langEn:{en:'Took the English level test',km:'បានធ្វើតេស្តកម្រិតភាសាអង់គ្លេស'},
  conv:{en:'{n} conversational or better',km:'{n} និយាយបាន ឬល្អជាងនេះ'}, tests:{en:'Took all three tests',km:'បានធ្វើតេស្តទាំងបី'},
  debt:{en:'Staff debt',km:'បំណុលបុគ្គលិក'}, owing:{en:'{n} owe',km:'{n} នាក់ជំពាក់'}, debtNone:{en:'No report from Finances yet',km:'មិនទាន់មានរបាយការណ៍ពីហិរញ្ញវត្ថុ'},
  rocks:{en:'Their rocks on track · Q{q}',km:'ថ្មធំរបស់ពួកគេដើរតាមផែនការ · Q{q}'}, applied:{en:'Applications sent in',km:'ពាក្យសុំបានផ្ញើ'}, accepted:{en:'Accepted',km:'បានទទួល'},
  of:{en:'{a} of {b}',km:'{a} ក្នុងចំណោម {b}'}, was:{en:'{m}: {v}',km:'{m}៖ {v}'}, unsaid:{en:'{n} staff haven’t said where they’re from, so they’re in neither.',km:'បុគ្គលិក {n} នាក់មិនទាន់ប្រាប់ថាមកពីណា ដូច្នេះមិនបានរាប់ក្នុងក្រុមណាមួយ។'},
  hidden:{en:'— (under 3 answers)',km:'— (ក្រោម ៣ ចម្លើយ)'}, last:{en:'Last month · {m}',km:'ខែមុន · {m}'}, nowT:{en:'Today',km:'ថ្ងៃនេះ'}
};
function ds_(k, v){ var x=DS_TX[k]||{}, s=(typeof LANG!=='undefined' && LANG==='km' && x.km) ? x.km : (x.en||k); if(v) Object.keys(v).forEach(function(n){ s=s.split('{'+n+'}').join(v[n]); }); return s; }
function dsMonthName_(ym){ var M=['January','February','March','April','May','June','July','August','September','October','November','December']; var m=Number(String(ym).slice(5,7)); return m ? t(M[m-1])+' '+String(ym).slice(0,4) : ''; }
function dsClear_(){ var me=S.me; if(!me || !me.campus || typeof getDepartments!=='function') return null; var deps=getDepartments(me.campus), n=0, led=0;
  Object.keys(deps).forEach(function(d){ if(d===BL_DEPT) return; Object.keys(deps[d]||{}).forEach(function(m){ n++; if(ministryLeaders_(me.campus, d, m).length) led++; }); });
  return { n:n, led:led }; }
function dsPct_(a, b){ return b ? Math.round(a/b*100) : 0; }
function dsTrend_(now, prev, lowerBetter){ if(prev==null || now==null || now===prev) return ''; var up=now>prev, good=lowerBetter ? !up : up;
  return ' <span class="dsTr '+(good?'up':'down')+'">'+(up?'▲':'▼')+'</span>'; }
function dsGroupHtml_(g, D){
  var G=D.groups[g]; if(!G) return '';
  var N=G.now, P=G.prev, mNow=dsMonthName_(D.months[0]), mPrev=dsMonthName_(D.months[1]), C=dsClear_();
  var row=function(label, val, sub, attr){ return '<div class="dsRow" data-dsrow="'+esc(attr)+'"><span class="dsL">'+esc(label)+'</span><span class="dsV">'+val+(sub ? '<small>'+sub+'</small>' : '')+'</span></div>'; };
  var cmp=function(k, fmt, lowerBetter){ var a=N[k], b=P[k], f=fmt||String; return esc(a==null ? '—' : f(a))+dsTrend_(a, b, lowerBetter)+'|'+esc(ds_('was',{m:mPrev, v:b==null ? '—' : f(b)})); };
  var two=function(s){ var i=s.indexOf('|'); return [s.slice(0,i), s.slice(i+1)]; };
  var pctOf=function(n){ return function(v){ return dsPct_(v, n)+'%'; }; };
  var h='<div class="dsGroup" data-dsgroup="'+g+'"><div class="dsGHead">'+esc(ds_(g))+'<span>'+esc(G.staff)+'</span></div>';
  h+='<div class="dsSec">'+esc(ds_('people'))+' · '+esc(ds_('nowT'))+'</div>';
  h+=row(ds_('staff'), esc(G.staff), '', 'staff');
  if(C && g==='nat') h+=row(ds_('clear'), esc(C.led+' / '+C.n), esc(dsPct_(C.led, C.n)+'%'), 'clear');
  h+=row(ds_('mentor'), esc(dsPct_(G.mentor, G.staff)+'%'), esc(ds_('of',{a:G.mentor, b:G.staff})), 'mentor');
  h+=row(ds_('contracts'), esc(dsPct_(G.contracts.current, G.staff)+'%'), esc(ds_('of',{a:G.contracts.current, b:G.staff})+(G.contracts.soon ? ' · '+ds_('soon',{n:G.contracts.soon}) : '')), 'contracts');
  h+=row(ds_('debt'), esc(D.debtAsOf || G.debt ? '$'+Number(G.debt).toLocaleString('en-US') : '—'), esc(D.debtAsOf || G.debt ? ds_('owing',{n:G.owing}) : ds_('debtNone')), 'debt');
  h+=row(ds_('rocks',{q:G.q}), esc(G.rocks ? G.rocksOn+' / '+G.rocks : '—'), '', 'rocks');
  h+='<div class="dsSec">'+esc(ds_('last',{m:mNow}))+'</div>';
  var possible=N.possible;
  [['oo'],['checkin', function(v){ return dsPct_(v, possible)+'%'; }],['app', pctOf(G.staff)]].forEach(function(x){
    var p=two(cmp(x[0], x[1], x[2])); h+=row(ds_(x[0]), p[0], p[1], x[0]); });
  h+=row(ds_('health'), N.health==null ? esc(ds_('hidden')) : esc(N.health.toFixed(1))+dsTrend_(N.health, P.health), P.health==null ? '' : esc(ds_('was',{m:mPrev, v:P.health.toFixed(1)})), 'health');
  return h+'</div>';
}
function dsHtml_(){
  var D=S.dirScore; if(!D || !D.groups) return '';
  var gs=Object.keys(D.groups);
  return '<div class="card dsCard" id="dsCard"><div class="goalCardTitle" style="margin-bottom:2px">📊 '+esc(ds_('title'))+'</div><p class="hint" style="margin:0 0 6px">'+esc(ds_('auto'))+'</p>'+
    gs.map(function(g){ return dsGroupHtml_(g, D); }).join('')+(D.unsaid ? '<p class="hint" style="margin:8px 0 0">'+esc(ds_('unsaid',{n:D.unsaid}))+'</p>' : '')+'</div>';
}

/* ---------- My scorecard, and the stars (beta part `myscore`; Dec 2026, Uriah: "on the My homepage, it's the scorecard and the rocks
   for that person's individual role … click a star … those are the ones that then go into the shared leaders' scorecards and rocks
   that we're all going to track together in the leadership EOS meeting") ----------
   The boot's myScore (api.js myScoreGlance_; Campus Leadership only): {role, weeks (newest first), rows [{key, kind app | dept | metric,
   name, goal, dir, fixed, star, vals}], stars, max}. Every number is counted by the app. Drawn as My Home's Scorecard widget and its
   page (#msCard): a row a number — its star, its name, thirteen weeks of green / red (oldest first), last week's figure against its
   goal. A star (three at most) puts the number on the leadership meeting's scorecard (the server adds it as a read-only row); a
   star on one of my rocks (#msRockStars under my rocks) shows it with leadership's rocks. Goals for the app's numbers are my own
   (#msGoals); a ministry's number keeps the goal the ministry set on its Scorecard. */
var MS_TX = {
  title:{en:'My scorecard',km:'តារាងពិន្ទុរបស់ខ្ញុំ'}, lastWk:{en:'last week',km:'សប្តាហ៍មុន'},
  auto:{en:'Every number counts itself from the app — nothing to type.',km:'លេខនីមួយៗរាប់ដោយខ្លួនឯងពីកម្មវិធី — គ្មានអ្វីត្រូវវាយទេ។'},
  starHow:{en:'★ Star up to {max}. Starred numbers go on the leadership team’s scorecard, tracked together in the meeting.',km:'★ ដាក់ផ្កាយបានដល់ {max}។ លេខដែលមានផ្កាយនឹងទៅលើតារាងពិន្ទុរបស់ក្រុមដឹកនាំ ដែលតាមដានជាមួយគ្នាក្នុងកិច្ចប្រជុំ។'},
  starred:{en:'{n} of {max} starred',km:'បានដាក់ផ្កាយ {n} ក្នុងចំណោម {max}'},
  max:{en:'{max} stars at most — take one off first.',km:'ផ្កាយច្រើនបំផុត {max} — សូមដកមួយចេញសិន។'},
  starOn:{en:'On the leadership team’s scorecard — tap to take it off',km:'នៅលើតារាងពិន្ទុរបស់ក្រុមដឹកនាំ — ចុចដើម្បីដកចេញ'},
  starOff:{en:'Star it: put it on the leadership team’s scorecard',km:'ដាក់ផ្កាយ៖ ដាក់លើតារាងពិន្ទុរបស់ក្រុមដឹកនាំ'},
  noGoal:{en:'No goal yet',km:'មិនទាន់មានគោលដៅ'}, setGoals:{en:'Set my goals',km:'កំណត់គោលដៅរបស់ខ្ញុំ'}, goalsT:{en:'A goal for each week',km:'គោលដៅសម្រាប់សប្តាហ៍នីមួយៗ'},
  atLeast:{en:'at least',km:'យ៉ាងតិច'}, atMost:{en:'at most',km:'យ៉ាងច្រើន'}, save:{en:'Save',km:'រក្សាទុក'}, cancel:{en:'Cancel',km:'បោះបង់'},
  fixed:{en:'Its goal is set on the ministry’s Scorecard.',km:'គោលដៅរបស់វាកំណត់នៅលើតារាងពិន្ទុរបស់កិច្ចការបម្រើ។'},
  onTarget:{en:'{d} of {n} on target · last week',km:'ត្រូវគោលដៅ {d} ក្នុងចំណោម {n} · សប្តាហ៍មុន'}, noGoals:{en:'Set goals to see green and red',km:'កំណត់គោលដៅដើម្បីឃើញបៃតង និងក្រហម'},
  detail:{en:'All the detail',km:'ព័ត៌មានលម្អិតទាំងអស់'}, failed:{en:'Could not save — check your connection and try again.',km:'មិនអាចរក្សាទុកបានទេ — សូមពិនិត្យការតភ្ជាប់ ហើយព្យាយាមម្ដងទៀត។'},
  needGoal:{en:'Give it a goal first — the meeting needs one to say on track or off track.',km:'សូមដាក់គោលដៅឱ្យវាសិន — កិច្ចប្រជុំត្រូវការគោលដៅ ដើម្បីប្រាប់ថាដើរតាមផែនការ ឬអត់។'},
  typedGone:{en:'{n} older numbers are no longer shown. The scorecard is only what the leaders starred.',km:'លេខចាស់ {n} លែងបង្ហាញទៀតហើយ។ តារាងពិន្ទុគឺមានតែអ្វីដែលអ្នកដឹកនាំដាក់ផ្កាយប៉ុណ្ណោះ។'},
  starGo:{en:'★ Star it',km:'★ ដាក់ផ្កាយ'}, goalFor:{en:'Its goal each week — then it goes on the team’s scorecard:',km:'គោលដៅប្រចាំសប្តាហ៍ — រួចវានឹងទៅលើតារាងពិន្ទុរបស់ក្រុម៖'},
  mineT:{en:'⭐ My numbers — tap a star',km:'⭐ លេខរបស់ខ្ញុំ — ចុចផ្កាយ'},
  noneStarred:{en:'Nothing starred yet. Tap ☆ beside one of your numbers below, and it shows here for the whole team. Each leader stars up to three.',km:'មិនទាន់មានអ្វីដាក់ផ្កាយទេ។ ចុច ☆ ក្បែរលេខណាមួយរបស់អ្នកខាងក្រោម ហើយវានឹងបង្ហាញនៅទីនេះសម្រាប់ក្រុមទាំងមូល។ អ្នកដឹកនាំម្នាក់ៗដាក់ផ្កាយបានដល់បី។'},
  qEnd:{en:'Q{q} ends in {n} weeks. Are these still the right numbers to star for next quarter?',km:'ត្រីមាសទី {q} នឹងចប់ក្នុង {n} សប្តាហ៍។ តើលេខទាំងនេះនៅតែជាលេខត្រឹមត្រូវ សម្រាប់ដាក់ផ្កាយក្នុងត្រីមាសក្រោយឬទេ?'},
  qEndNow:{en:'Q{q} ends this week. Are these still the right numbers to star for next quarter?',km:'ត្រីមាសទី {q} ចប់សប្តាហ៍នេះ។ តើលេខទាំងនេះនៅតែជាលេខត្រឹមត្រូវ សម្រាប់ដាក់ផ្កាយក្នុងត្រីមាសក្រោយឬទេ?'},
  prepHad:{en:'We’ve had it',km:'ប្រជុំរួចហើយ'},
  prepToday:{en:'Leadership meeting today',km:'កិច្ចប្រជុំក្រុមដឹកនាំថ្ងៃនេះ'}, prepTomorrow:{en:'Leadership meeting tomorrow',km:'កិច្ចប្រជុំក្រុមដឹកនាំថ្ងៃស្អែក'},
  prepOff:{en:'Off track last week',km:'មិនដើរតាមផែនការសប្តាហ៍មុន'}, prepStale:{en:'Rocks not updated this week',km:'ថ្មធំមិនទាន់បានធ្វើបច្ចុប្បន្នភាពសប្តាហ៍នេះ'},
  prepGood:{en:'Your starred numbers are on track and your starred rocks are up to date.',km:'លេខដែលអ្នកដាក់ផ្កាយដើរតាមផែនការ ហើយថ្មធំដែលអ្នកដាក់ផ្កាយបានធ្វើបច្ចុប្បន្នភាពហើយ។'},
  prepNone:{en:'Star the numbers and rocks you want the team to track.',km:'ដាក់ផ្កាយលើលេខ និងថ្មធំដែលអ្នកចង់ឱ្យក្រុមតាមដាន។'},
  prepOpen:{en:'Open the meeting',km:'បើកកិច្ចប្រជុំ'}, prepScore:{en:'My scorecard',km:'តារាងពិន្ទុរបស់ខ្ញុំ'},
  autoTag:{en:'auto',km:'ស្វ័យប្រវត្តិ'}, autoHow:{en:'Goals marked “auto” come from your last four weeks. Tap any goal to change it.',km:'គោលដៅដែលមានសញ្ញា «ស្វ័យប្រវត្តិ» មកពីបួនសប្តាហ៍ចុងក្រោយរបស់អ្នក។ ចុចលើគោលដៅណាមួយដើម្បីប្តូរ។'},
  goalEdit:{en:'Change the goal',km:'ប្តូរគោលដៅ'}, goalIs:{en:'Goal each week:',km:'គោលដៅប្រចាំសប្តាហ៍៖'}, less:{en:'Less',km:'តិចជាង'}, more:{en:'More',km:'ច្រើនជាង'},
  starBy:{en:'starred by {who}',km:'ដាក់ផ្កាយដោយ {who}'},
  rocksStarred:{en:'Starred by each leader',km:'ដាក់ផ្កាយដោយអ្នកដឹកនាំម្នាក់ៗ'}, ownRock:{en:'Their own rock',km:'ថ្មធំផ្ទាល់ខ្លួន'}, rockShared:{en:'Shared with the leadership team',km:'ចែករំលែកជាមួយក្រុមដឹកនាំ'},
  rockStarsT:{en:'⭐ Share with the leadership team',km:'⭐ ចែករំលែកជាមួយក្រុមដឹកនាំ'},
  rockStarsHow:{en:'Star up to {max} of your rocks. The leadership team sees them with its own rocks and tracks them in the meeting.',km:'ដាក់ផ្កាយលើថ្មធំរបស់អ្នកបានដល់ {max}។ ក្រុមដឹកនាំឃើញវាជាមួយថ្មធំរបស់ខ្លួន ហើយតាមដានក្នុងកិច្ចប្រជុំ។'},
  app_staff_intl:{en:'International staff',km:'បុគ្គលិកបរទេស'}, app_staff_nat:{en:'Cambodian staff',km:'បុគ្គលិកខ្មែរ'},
  app_oo_intl:{en:'1-on-1s held — international staff',km:'ការជួបមួយទល់មួយ — បុគ្គលិកបរទេស'}, app_oo_nat:{en:'1-on-1s held — Cambodian staff',km:'ការជួបមួយទល់មួយ — បុគ្គលិកខ្មែរ'},
  app_debt_intl:{en:'Staff debt — international',km:'បំណុលបុគ្គលិក — បរទេស'}, app_debt_nat:{en:'Staff debt — Cambodian',km:'បំណុលបុគ្គលិក — ខ្មែរ'},
  app_checkin:{en:'Weekly check-ins answered',km:'ការឆែកសុខភាពប្រចាំសប្តាហ៍បានឆ្លើយ'}, app_app:{en:'Staff who used the app',km:'បុគ្គលិកដែលបានប្រើកម្មវិធី'},
  app_goals:{en:'Staff who set weekly goals',km:'បុគ្គលិកដែលបានកំណត់គោលដៅប្រចាំសប្តាហ៍'}, app_leaders:{en:'Ministries with a leader',km:'កិច្ចការបម្រើដែលមានអ្នកដឹកនាំ'},
  me_app:{en:'Days I opened the app',km:'ថ្ងៃដែលខ្ញុំបានបើកកម្មវិធី'}, me_goals:{en:'My weekly goals (%)',km:'គោលដៅប្រចាំសប្តាហ៍របស់ខ្ញុំ (%)'},
  me_tasks:{en:'Tasks I finished',km:'កិច្ចការដែលខ្ញុំបានបញ្ចប់'}, me_habits:{en:'Days I ticked a habit',km:'ថ្ងៃដែលខ្ញុំបានគូសទម្លាប់'},
  oop_mine:{en:'My 1-on-1s (%)',km:'ការជួប ១-ទល់-១ របស់ខ្ញុំ (%)'}, oop_theirs:{en:'My mentees’ 1-on-1s (%)',km:'ការជួប ១-ទល់-១ របស់អ្នកដែលខ្ញុំណែនាំ (%)'},
  oopm_mine:{en:'1-on-1s with the people they mentor (%)',km:'ការជួប ១-ទល់-១ ជាមួយអ្នកដែលគេណែនាំ (%)'}, oopm_theirs:{en:'Their mentees’ 1-on-1s (%)',km:'ការជួប ១-ទល់-១ របស់អ្នកដែលគេណែនាំ (%)'},
  oopWhere:{en:'last 4 weeks · two with each person',km:'៤ សប្តាហ៍ចុងក្រោយ · ពីរដងជាមួយម្នាក់ៗ'},
  app_mentor_intl:{en:'With a mentor — international staff',km:'មានអ្នកណែនាំ — បុគ្គលិកបរទេស'}, app_mentor_nat:{en:'With a mentor — Cambodian staff',km:'មានអ្នកណែនាំ — បុគ្គលិកខ្មែរ'},
  app_contract_intl:{en:'Contract in force — international staff',km:'កិច្ចសន្យានៅមានសុពលភាព — បុគ្គលិកបរទេស'}, app_contract_nat:{en:'Contract in force — Cambodian staff',km:'កិច្ចសន្យានៅមានសុពលភាព — បុគ្គលិកខ្មែរ'},
  app_rocks_intl:{en:'Rocks on track — international staff',km:'ថ្មធំដើរតាមផែនការ — បុគ្គលិកបរទេស'}, app_rocks_nat:{en:'Rocks on track — Cambodian staff',km:'ថ្មធំដើរតាមផែនការ — បុគ្គលិកខ្មែរ'},
  app_health_intl:{en:'Health score — international staff',km:'ពិន្ទុសុខភាព — បុគ្គលិកបរទេស'}, app_health_nat:{en:'Health score — Cambodian staff',km:'ពិន្ទុសុខភាព — បុគ្គលិកខ្មែរ'},
  app_checkin_intl:{en:'Weekly check-ins — international staff',km:'ការឆែកសុខភាពប្រចាំសប្តាហ៍ — បុគ្គលិកបរទេស'}, app_app_intl:{en:'Used the app — international staff',km:'បានប្រើកម្មវិធី — បុគ្គលិកបរទេស'}, app_goals_intl:{en:'Set weekly goals — international staff',km:'បានកំណត់គោលដៅប្រចាំសប្តាហ៍ — បុគ្គលិកបរទេស'},
  dept_mentor:{en:'Staff with a mentor',km:'បុគ្គលិកដែលមានអ្នកណែនាំ'}, dept_contract:{en:'Contracts in force',km:'កិច្ចសន្យានៅមានសុពលភាព'}, dept_rocks:{en:'Rocks on track',km:'ថ្មធំដើរតាមផែនការ'}, dept_debt:{en:'Staff debt',km:'បំណុលបុគ្គលិក'},
  starMine:{en:'★ Star up to {max} to keep them on top.',km:'★ ដាក់ផ្កាយបានដល់ {max} ដើម្បីទុកវានៅខាងលើ។'}, pinOn:{en:'Starred — tap to take it off',km:'បានដាក់ផ្កាយ — ចុចដើម្បីដកចេញ'}, pinOff:{en:'Star it: keep it on top',km:'ដាក់ផ្កាយ៖ ទុកវានៅខាងលើ'},
  meWhere:{en:'My week',km:'សប្តាហ៍របស់ខ្ញុំ'}, roleHow:{en:'Your ministry’s numbers and your own week. Only you see your own week.',km:'លេខរបស់កិច្ចការបម្រើអ្នក និងសប្តាហ៍ផ្ទាល់ខ្លួនអ្នក។ មានតែអ្នកទេដែលឃើញសប្តាហ៍ផ្ទាល់ខ្លួន។'},
  viewHow:{en:'The campus’s numbers, to read.',km:'លេខរបស់មូលដ្ឋាន សម្រាប់អាន។'},
  dept_staff:{en:'Staff',km:'បុគ្គលិក'}, dept_oo:{en:'1-on-1s held',km:'ការជួបមួយទល់មួយបានធ្វើ'}, dept_checkin:{en:'Weekly check-ins answered',km:'ការឆែកសុខភាពប្រចាំសប្តាហ៍បានឆ្លើយ'},
  dept_app:{en:'Staff who used the app',km:'បុគ្គលិកដែលបានប្រើកម្មវិធី'}, dept_goals:{en:'Staff who set weekly goals',km:'បុគ្គលិកដែលបានកំណត់គោលដៅប្រចាំសប្តាហ៍'}
};
function ms_(k, v){ var x=MS_TX[k]||{}, s=(typeof LANG!=='undefined' && LANG==='km' && x.km) ? x.km : (x.en||k); if(v) Object.keys(v).forEach(function(n){ s=s.split('{'+n+'}').join(v[n]); }); return s; }
function msOn_(){ return typeof featureOn_==='function' && featureOn_('myscore') && !!(S.myScore && S.myScore.rows && S.myScore.rows.length); }
/* a number's name in the reader's language: the app's numbers from MS_TX, a ministry's through the dictionary */
/* on My Home: not for an admin who has a ministry of their own — their widget stays their ministry's Scorecard; they star on the meeting's page */
function msHome_(){ return msOn_() && !(S.myScore.role && S.myScore.role.admin && S.me && S.me.ministry); }
function msLabel_(r){ if(r.kind==='app') return ms_('app_'+String(r.app||'').replace(':','_')); if(r.kind==='dept') return ms_('dept_'+r.what); if(r.kind==='min') return ms_('dept_'+r.what); if(r.kind==='me') return ms_('me_'+r.what); if(r.kind==='oop') return ms_((r.owners ? 'oopm_' : 'oop_')+r.what); return t(r.metric || r.mname || r.name || ''); }
function msWhere_(r){ return (r.kind==='metric' || r.kind==='min') ? t(r.ministry||'') : r.kind==='dept' ? t(r.dept||'') : r.kind==='me' ? ms_('meWhere') : r.kind==='oop' && !r.owners ? ms_('oopWhere') : ''; }
function msCanStar_(){ return !!(S.myScore && S.myScore.canStar!==false && S.myScore.role); }   // everyone: up to three lead their own list
function msTeam_(){ var M=S.myScore; return !!(M && M.role && M.role.kind!=='min' && M.role.kind!=='me' && !M.role.view); }   // a leader's stars also go on the leadership team's scorecard
function msRowName_(r){ var w=msWhere_(r); return (w ? w+' — ' : '')+msLabel_(r); }   // one line, for the meeting's scorecard
function msMoney_(r){ return (r.kind==='board' && /^(debt|cash)$/.test(String(r.app))) || (r.kind==='app' && /^debt/.test(String(r.app||''))) || (r.kind==='dept' && r.what==='debt'); }
function msPctNum_(r){ return r.kind==='oop' || (r.kind==='me' && r.what==='goals') || (r.kind==='dept' && r.what==='rocks') || (r.kind==='app' && /^rocks/.test(String(r.app||''))) || (r.kind==='board' && !!BR_PCT[r.app]); }
function msNum_(r, v){ if(v==null) return '—'; var n=Number(v), s=Math.abs(n)>=1000 ? Math.round(n).toLocaleString('en-US') : String(Math.round(n*100)/100); return (msMoney_(r) ? '$' : '')+s+(msPctNum_(r) ? '%' : ''); }
function msHit_(r, v){ if(v==null || r.goal==null) return null; return r.dir==='lte' ? v<=r.goal : v>=r.goal; }
function msLastKey_(){ var w=(S.myScore && S.myScore.weeks) || []; return w[1] || w[0]; }
/* starred first, then the ones with a goal, then the rest — each group in the server's order */
function msRows_(){ var rows=(S.myScore && S.myScore.rows) || [], rank=function(r){ return r.star ? 0 : r.goal!=null ? 1 : 2; };
  return rows.map(function(r, i){ return { r:r, i:i }; }).sort(function(a, b){ return rank(a.r)-rank(b.r) || a.i-b.i; }).map(function(x){ return x.r; }); }
function msStripHtml_(r){ var wk=((S.myScore && S.myScore.weeks) || []).slice().reverse();
  return '<span class="msStrip" aria-hidden="true">'+wk.map(function(k){ var v=r.vals ? r.vals[k] : null, o=msHit_(r, v); return '<i class="'+(o===true?'on':o===false?'off':v!=null?'had':'')+'"></i>'; }).join('')+'</span>'; }
function msRowHtml_(r){ var last=msLastKey_(), v=r.vals ? r.vals[last] : null, o=msHit_(r, v), w=msWhere_(r);
  return '<div class="msRow'+(msCanStar_() ? '' : ' noStar')+'" data-msrow="'+esc(r.key)+'">'+(!msCanStar_() ? '' : '<button class="msStar'+(r.star?' on':'')+'" data-msstar="'+esc(r.key)+'" aria-pressed="'+(!!r.star)+'" aria-label="'+esc(ms_(msTeam_() ? (r.star?'starOn':'starOff') : (r.star?'pinOn':'pinOff')))+'" title="'+esc(ms_(msTeam_() ? (r.star?'starOn':'starOff') : (r.star?'pinOn':'pinOff')))+'">'+(r.star?'★':'☆')+'</button>')+
    '<div class="msMain"><div class="msName">'+esc(msLabel_(r))+(w ? ' <small>'+esc(w)+'</small>' : '')+'</div>'+msStripHtml_(r)+'</div>'+
    '<div class="msVal"><b class="'+(o===true?'on':o===false?'off':'')+'">'+esc(msNum_(r, v))+(o===null ? '' : '<span class="msMark" aria-label="'+esc(o ? t('On track') : t('Off track'))+'">'+(o?' ✓':' ✗')+'</span>')+'</b>'+
    (function(){ var g=(r.goal!=null ? (r.dir==='lte'?'≤ ':'≥ ')+esc(msNum_(r, r.goal))+(r.auto ? ' <i class="msAuto">'+esc(ms_('autoTag'))+'</i>' : '') : esc(ms_('noGoal')));
      return (r.fixed || msView_()) ? '<small>'+g+'</small>' : '<button class="msGoalBtn" data-msgoaledit="'+esc(r.key)+'" aria-label="'+esc(ms_('goalEdit')+': '+msLabel_(r))+'">'+g+' ✎</button>'; })()+'</div></div>'+
    (S.msGoalFor===r.key && !r.fixed ? '<div class="msGoalRow msStarGoal" id="msStarGoal"><span class="msGoalName">'+esc(S.msGoalEdit ? ms_('goalIs') : ms_('goalFor'))+'</span>'+
      '<select id="msStarDir" aria-label="'+esc(msLabel_(r))+'"><option value="gte"'+(r.dir!=='lte'?' selected':'')+'>≥ '+esc(ms_('atLeast'))+'</option><option value="lte"'+(r.dir==='lte'?' selected':'')+'>≤ '+esc(ms_('atMost'))+'</option></select>'+
      '<span class="msStep"><button class="btn small ghost" id="msGoalLess" aria-label="'+esc(ms_('less'))+'">−</button>'+
      '<input type="text" inputmode="decimal" id="msStarGoalIn" value="'+esc(r.goal!=null ? r.goal : (v==null?'':v))+'" aria-label="'+esc(ms_('goalFor'))+'">'+
      '<button class="btn small ghost" id="msGoalMore" aria-label="'+esc(ms_('more'))+'">+</button></span>'+
      '<button class="btn small" id="msStarGo">'+esc(S.msGoalEdit ? ms_('save') : ms_('starGo'))+'</button><button class="btn small ghost" id="msStarNo">'+esc(ms_('cancel'))+'</button></div>' : ''); }
function msView_(){ return !!(S.myScore && S.myScore.role && S.myScore.role.view); }
/* − and + move a goal by a step that fits its size: 1 up to 20, 5 up to 200, then 10, 100… */
function msStepOf_(n){ n=Math.abs(Number(n)||0); if(n<20) return 1; if(n<200) return 5; return Math.pow(10, Math.max(1, String(Math.round(n)).length-2)); }
function msGoalsFormHtml_(){ var rows=((S.myScore && S.myScore.rows) || []).filter(function(r){ return !r.fixed; }), anyFixed=((S.myScore && S.myScore.rows) || []).some(function(r){ return r.fixed; });
  return '<div class="msGoalsForm" id="msGoalsForm"><div class="hmSub" style="margin-top:0">'+esc(ms_('goalsT'))+'</div>'+rows.map(function(r){ var w=msWhere_(r);
      return '<div class="msGoalRow"><span class="msGoalName">'+esc(msLabel_(r))+(w ? ' <small>'+esc(w)+'</small>' : '')+'</span>'+
        '<select data-msdir="'+esc(r.key)+'" aria-label="'+esc(msLabel_(r))+'"><option value="gte"'+(r.dir!=='lte'?' selected':'')+'>≥ '+esc(ms_('atLeast'))+'</option><option value="lte"'+(r.dir==='lte'?' selected':'')+'>≤ '+esc(ms_('atMost'))+'</option></select>'+
        '<input type="text" inputmode="decimal" data-msgoal="'+esc(r.key)+'" value="'+esc(r.goal==null?'':r.goal)+'" aria-label="'+esc(msLabel_(r))+'"></div>'; }).join('')+
    (anyFixed ? '<p class="hint" style="margin:6px 0 0">'+esc(ms_('fixed'))+'</p>' : '')+
    '<div class="btnRow" style="margin-top:10px"><button class="btn" id="msGoalsSave">'+esc(ms_('save'))+'</button><button class="btn ghost" id="msGoalsCancel">'+esc(ms_('cancel'))+'</button></div></div>'; }
function msCardHtml_(){ var M=S.myScore, n=(M.stars||[]).length;
  return '<div class="card msCard" id="msCard"><div class="lmRowHead"><div class="goalCardTitle">📊 '+esc(ms_('title'))+' · '+esc(ms_('lastWk'))+(typeof betaTag_==='function' ? betaTag_('myscore') : '')+'</div>'+(msCanStar_() ? '<span class="hint" id="msStarN">'+esc(ms_('starred',{n:n, max:M.max||3}))+'</span>' : '')+'</div>'+
    '<p class="hint" style="margin:0 0 4px">'+esc(ms_('auto'))+' '+esc(msTeam_() ? ms_('starHow',{max:M.max||3}) : ((M.role && M.role.view) ? ms_('viewHow') : ms_('roleHow'))+' '+ms_('starMine',{max:M.max||3}))+'</p>'+(msTeam_() ? msQuarterEndHtml_(n) : '')+
    (S.msGoalsOpen ? msGoalsFormHtml_() : msRows_().map(msRowHtml_).join('')+
      (((M.rows||[]).some(function(r){ return r.auto; }) && !msView_()) ? '<p class="hint" id="msAutoHow" style="margin:8px 0 0">'+esc(ms_('autoHow'))+'</p>' : '')+'<button class="linkbtn inline" id="msGoals" style="margin-top:8px">🎯 '+esc(ms_('setGoals'))+'</button>')+'</div>'; }
/* in a quarter's last three weeks: the stars are worth a second look (starred rocks belong to a quarter; starred numbers stay) */
function msQuarterEndHtml_(n){ if(!n || typeof rkWeeksLeft_!=='function') return ''; var left=rkWeeksLeft_(), q=rkQ_('now').q; if(left>3) return '';
  return '<p class="msQEnd" id="msQEnd">🗓️ '+esc(left<=0 ? ms_('qEndNow',{q:q}) : ms_('qEnd',{q:q, n:left}))+'</p>'; }
/* The day before the meeting and on the day: what of mine the team will see — my starred numbers off track last week, my
   starred rocks nobody touched in a week. A card on My Home, never a notification. */
function msPrepModel_(){ if(!(typeof featureOn_==='function' && featureOn_('myscore') && S.myScore && msTeam_())) return null;
  var day=Number(S.myScore.meetDay); if(!(day>=0 && day<=6)) return null;
  var d=new Date(todayStr()+'T12:00:00'), dow=d.getDay(), when=dow===day ? 'today' : (dow+1)%7===day ? 'tomorrow' : ''; if(!when) return null;
  if(when==='today' && lsGet('gp-ms-had')===todayStr()) return null;   // "We've had it": gone for the day, on this phone
  var last=msLastKey_(), off=(S.myScore.rows||[]).filter(function(r){ return r.star && msHit_(r, r.vals ? r.vals[last] : null)===false; });
  var Q=rkQ_('now'), cut=Date.now()-7*86400000;
  var mine=(typeof rocksAll_==='function' ? rocksAll_() : []).filter(function(r){ return r.star && r.owner===S.me.id && r.year===Q.year && r.q===Q.q; });
  var stale=mine.filter(function(r){ if(r.status==='done') return false; var u=Date.parse(r.updated || r.at || ''); return !(u>=cut); });
  return { when:when, off:off, stale:stale, any:(S.myScore.stars||[]).length+mine.length>0 }; }
function msPrepHtml_(){ var P=msPrepModel_(); if(!P) return '';
  var h='<div class="card msPrep" id="msPrep" data-msprep="'+P.when+'"><div class="goalCardTitle">🗓️ '+esc(ms_(P.when==='today' ? 'prepToday' : 'prepTomorrow'))+'</div>';
  if(P.off.length) h+='<div class="hmSub">'+esc(ms_('prepOff'))+'</div>'+P.off.map(function(r){ var w=msWhere_(r), v=r.vals[msLastKey_()];
    return '<div class="msPrepLine" data-msprepoff><span>★ '+esc(msLabel_(r))+(w ? ' <small>'+esc(w)+'</small>' : '')+'</span><b class="off">'+esc(msNum_(r, v))+' <small>'+(r.dir==='lte'?'≤ ':'≥ ')+esc(msNum_(r, r.goal))+'</small></b></div>'; }).join('');
  if(P.stale.length) h+='<div class="hmSub">'+esc(ms_('prepStale'))+'</div>'+P.stale.map(function(r){ return '<div class="msPrepLine" data-msprepstale><span>★ '+esc(r.title)+'</span><b>'+esc(String(typeof rockPctOf_==="function" ? rockPctOf_(r) : (r.pct||0)))+'%</b></div>'; }).join('');
  if(!P.off.length && !P.stale.length) h+='<p class="sub" style="margin:4px 0 0">'+esc(ms_(P.any ? 'prepGood' : 'prepNone'))+'</p>';
  return h+'<div class="btnRow" style="margin-top:10px"><button class="btn small" id="msPrepMeet">'+esc(ms_('prepOpen'))+'</button>'+(P.when==='today' ? '<button class="btn small ghost" id="msPrepHad">✓ '+esc(ms_('prepHad'))+'</button>' : '')+(typeof hwOn_==='function' && hwOn_() ? '<button class="btn small ghost" id="msPrepScore">'+esc(ms_('prepScore'))+'</button>' : '')+'</div></div>'; }
function msOpenMeet_(){ S.hmOpen=null; S.view='ministry'; S.mmBrowseDept=S.me.dept; S.mmBrowseMinistry=S.me.ministry; S.lwTab='board'; if(typeof lwTabKeep_==='function') lwTabKeep_('board'); S.leadTab='meet'; lmT_().sec=null; render(); window.scrollTo(0,0); }
function msWidgetHtml_(){ var rows=msRows_(), last=msLastKey_(), goal=rows.filter(function(r){ return r.goal!=null; }), on=goal.filter(function(r){ return msHit_(r, r.vals[last])===true; }).length;
  return '<button class="hwW hwText" data-hmw="score"><div class="hwTop"><span class="hwName">📊 '+esc(hw_('score'))+'</span>'+(goal.length ? '<span class="hwChip">'+on+'/'+goal.length+'</span>' : '')+'</div><div class="hwLines">'+
    rows.slice(0,4).map(function(r){ var v=r.vals[last], o=msHit_(r, v);
      return '<div class="hwLine hwDs" data-hwms><span class="hwLTxt">'+(r.star?'★ ':'')+esc(msLabel_(r))+'</span><span class="hwLWhen"><b class="msW '+(o===true?'on':o===false?'off':'')+'">'+esc(msNum_(r, v))+'</b></span></div>'; }).join('')+
    '</div><div class="hwSub">'+esc(goal.length ? ms_('onTarget',{d:on, n:goal.length}) : ms_('noGoals'))+'</div></button>'; }
/* on the live My Home: one folded line — "📊 My scorecard · 2/4" — that opens to the numbers (kept open for the visit) */
function msHomeFoldHtml_(){ if(!msOn_()) return ''; var rows=msRows_(), last=msLastKey_(), goal=rows.filter(function(r){ return r.goal!=null; }), on=goal.filter(function(r){ return msHit_(r, r.vals[last])===true; }).length;
  return '<details class="msFold" id="msHomeFold"'+(S.msFoldOpen ? ' open' : '')+'><summary><span>📊 '+esc(ms_('title'))+' · '+esc(ms_('lastWk'))+'</span><b>'+(goal.length ? on+'/'+goal.length : rows.length)+'</b></summary>'+msCardHtml_()+'</details>'; }
function msPageHtml_(){   // one list, every number the same (Dec 2026, Uriah: "all into one … the same format"); the directors' detail is rows of it
  return msCardHtml_()+(hwLeadScore_() ? '<button class="btn ghost" id="hwOpenMeet">'+esc(hw_('openMeet'))+'</button>' : ''); }
/* my rocks, to star (under them on My Home's rocks page): not leadership's own, which the team already shares */
function msRockStarsHtml_(rocks){ if(!(typeof featureOn_==='function' && featureOn_('myscore') && S.myScore && msTeam_())) return '';
  var list=(rocks||[]).filter(function(r){ return r.dept!==BL_DEPT; }); if(!list.length) return '';
  var max=S.myScore.maxRocks||2, n=list.filter(function(r){ return r.star; }).length;
  return '<div class="msRockStars" id="msRockStars"><div class="hmSub">'+esc(ms_('rockStarsT'))+' <span class="hint">'+esc(ms_('starred',{n:n, max:max}))+'</span></div><p class="hint" style="margin:0 0 6px">'+esc(ms_('rockStarsHow',{max:max}))+'</p>'+
    list.map(function(r){ return '<button class="hospChip msRockChip'+(r.star?' on':'')+'" data-msrock="'+esc(r.id)+'" aria-pressed="'+(!!r.star)+'">'+(r.star?'★ ':'☆ ')+esc(r.title)+'</button>'; }).join('')+'</div>'; }
function msSave_(x, after){ if(S.msBusy) return; S.msBusy=true;
  var fail=function(d){ S.msBusy=false; showMsg(d && d.err==='too_many_stars' ? ms_('max',{max:(S.myScore && S.myScore.max)||3}) : d && d.err==='need_goal' ? ms_('needGoal') : ms_('failed'));
    if(d && d.err==='need_goal' && S.myScore){ var bad=d.keys||[]; S.myScore.stars=(S.myScore.stars||[]).filter(function(k){ return bad.indexOf(k)===-1; }); S.myScore.rows.forEach(function(r){ r.star=S.myScore.stars.indexOf(r.key)>-1; }); }
    render(); };
  run('myScoreSave',[S.auth.user,S.auth.pin,x],function(d){ if(!d || !d.ok) return fail(d); S.msBusy=false; if(d.myScore) S.myScore=d.myScore; if(d.leadScore) S.leadScore=d.leadScore; if(after) after();
    if(S.meet && typeof lmLoad_==='function' && !(typeof brOn_==='function' && brOn_())) lmLoad_(true);   // the team's scorecard follows the star
    render(); }, function(){ fail(null); }); }
function bindMyScore_(){
  if(!(typeof featureOn_==='function' && featureOn_('myscore') && S.myScore)) return;
  document.querySelectorAll('[data-msstar]').forEach(function(b){ b.onclick=function(e){ if(e && e.stopPropagation) e.stopPropagation(); var k=b.getAttribute('data-msstar'), M=S.myScore, cur=(M.stars||[]).slice(), i=cur.indexOf(k); gpTap();
    if(i>-1) cur.splice(i,1); else { if(cur.length>=(M.max||3)){ showMsg(ms_('max',{max:M.max||3})); return; }
      var row=M.rows.filter(function(r){ return r.key===k; })[0];
      if(row && row.goal==null){ if(row.fixed){ showMsg(ms_('needGoal')); return; } S.msGoalFor=k; S.msGoalEdit=false; S.msGoalsOpen=false; render();   // a goal first: asked right under the number
        var gi=document.getElementById('msStarGoalIn'); if(gi){ try { gi.focus(); gi.select(); } catch(e){} } return; }
      cur.push(k); }
    M.stars=cur; M.rows.forEach(function(r){ r.star=cur.indexOf(r.key)>-1; }); render();   // shown at once; the server's answer follows
    msSave_({ stars:cur }); }; });
  var pm=document.getElementById('msPrepMeet'); if(pm) pm.onclick=function(){ gpTap(); msOpenMeet_(); };
  var ps=document.getElementById('msPrepScore'); if(ps) ps.onclick=function(){ gpTap(); var w=document.querySelector('[data-hmw="score"]'); if(w) w.click(); };
  var fo=document.getElementById('msHomeFold'); if(fo) fo.addEventListener('toggle', function(){ S.msFoldOpen=fo.open; });
  var sn=document.getElementById('msStarNo'); if(sn) sn.onclick=function(){ S.msGoalFor=null; S.msGoalEdit=false; render(); };
  document.querySelectorAll('[data-msgoaledit]').forEach(function(b){ b.onclick=function(){ var k=b.getAttribute('data-msgoaledit'); gpTap();
    if(S.msGoalFor===k){ S.msGoalFor=null; S.msGoalEdit=false; } else { S.msGoalFor=k; S.msGoalEdit=true; S.msGoalsOpen=false; }
    render(); var gi=document.getElementById('msStarGoalIn'); if(gi){ try { gi.focus(); gi.select(); } catch(e){} } }; });
  [['msGoalLess',-1],['msGoalMore',1]].forEach(function(p){ var b=document.getElementById(p[0]); if(b) b.onclick=function(){ var inp=document.getElementById('msStarGoalIn'); if(!inp) return;
    var n=Number(String(inp.value||'').replace(/[$,\s]/g,'')); if(isNaN(n)) n=0; var st=msStepOf_(n), nx=Math.round((n+p[1]*st)*100)/100; gpTap(); inp.value=String(nx); }; });
  var sg=document.getElementById('msStarGo'), sgo=function(){ var M=S.myScore, k=S.msGoalFor, inp=document.getElementById('msStarGoalIn'), sel=document.getElementById('msStarDir');
    var v=String((inp && inp.value)||'').replace(/[$,\s]/g,''); if(v==='' || isNaN(Number(v))){ showMsg(ms_('needGoal')); if(inp) inp.focus(); return; }
    var goals={}; (M.rows||[]).forEach(function(r){ if(!r.fixed && !r.auto && r.goal!=null) goals[r.key]={ goal:r.goal, dir:r.dir }; });   // the server keeps exactly the goals sent; an auto goal stays auto
    goals[k]={ goal:Number(v), dir:sel ? sel.value : 'gte' };
    var cur=(M.stars||[]).slice(), edit=!!S.msGoalEdit; if(!edit && cur.indexOf(k)===-1) cur.push(k); gpTap();
    msSave_(edit ? { goals:goals } : { goals:goals, stars:cur }, function(){ S.msGoalFor=null; S.msGoalEdit=false; }); };
  if(sg){ sg.onclick=sgo; var si=document.getElementById('msStarGoalIn'); if(si) si.onkeydown=function(e){ if(e.key==='Enter'){ e.preventDefault(); sgo(); } }; }
  var g=document.getElementById('msGoals'); if(g) g.onclick=function(){ gpTap(); S.msGoalsOpen=true; render(); };
  var gc=document.getElementById('msGoalsCancel'); if(gc) gc.onclick=function(){ S.msGoalsOpen=false; render(); };
  var gs=document.getElementById('msGoalsSave'); if(gs) gs.onclick=function(){ var goals={};
    document.querySelectorAll('[data-msgoal]').forEach(function(inp){ var k=inp.getAttribute('data-msgoal'), v=String(inp.value||'').replace(/[$,\s]/g,''), sel=document.querySelector('[data-msdir="'+k.replace(/"/g,'\\"')+'"]');
      var row=(S.myScore.rows||[]).filter(function(r){ return r.key===k; })[0], dir=sel ? sel.value : 'gte';
      if(row && row.auto && Number(v)===row.goal && dir===row.dir) return;   // untouched: it stays auto and keeps following the numbers
      if(v!=='' && !isNaN(Number(v))) goals[k]={ goal:Number(v), dir:dir }; });
    msSave_({ goals:goals }, function(){ S.msGoalsOpen=false; }); };
  document.querySelectorAll('[data-msrock]').forEach(function(b){ b.onclick=function(){ if(S.msBusy) return; var id=b.getAttribute('data-msrock'), on=b.getAttribute('aria-pressed')!=='true'; gpTap(); S.msBusy=true;
    run('rockStar',[S.auth.user,S.auth.pin,id,on],function(d){ S.msBusy=false;
        if(d && d.ok && d.rocks) S.rocks=d.rocks; else showMsg(d && d.err==='too_many_stars' ? ms_('max',{max:d.max||2}) : ms_('failed')); render(); },
      function(){ S.msBusy=false; showMsg(ms_('failed')); render(); }); }; });
}

/* "We've had it" on the meeting card (Dec 2026, Uriah): hides it for today on this phone */
document.addEventListener('click', function(e){ var b=e.target && e.target.closest && e.target.closest('#msPrepHad'); if(!b) return; lsSet('gp-ms-had', todayStr()); render(); });
