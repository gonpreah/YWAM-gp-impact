/* Jobs & the year's plan (Dec 2026, Uriah).
   "Every single staff to look at all of the jobs available and to pick … their first, their second … for each quarter …
   whatever they pick, they need to do it joyfully. And if there's nothing for them to do, then they either have to
   pioneer some ministry … or go find another YWAM base … with EOS also, those questions … do I get it, do I want it,
   do I have the capacity … and a function where Myers-Briggs, Strengths and APEST tell us what staff are suited for
   which roles."
   One page, S.view='jobs' (jobsHtml_), four tabs (S.jp.tab):
   - plan  — My 2027 plan: why, the rules, then a 1st and 2nd choice for each quarter with EOS's three questions for
             the 1st, then the commitment with my name (jobPlanGet / jobPlanSave, api.js "The year's plan").
   - jobs  — every job on my campus with its description (public/jobs.js, from Uriah's Google Doc) and its ideal fit.
   - all   — (Campus Leadership, HR, admins) everyone's plans: who handed in, each quarter's picks by job, who said no.
   - fit   — (the same people) who fits which role, from the tests people share with the team.
   The fit is worked out on the page (jpFit_) from what is already on the roster — nothing new is stored or shared. */

S.jp = { tab:'plan', plan:null, draft:null, step:0, loading:false, err:'', busy:false, edit:false, commit:{ yes:false, name:'' },
  all:{}, allErr:'', allLoading:false, campus:'', allQ:'1', job:null, fitMode:'person' };

var JP_SPECIAL_C = [['x:pioneer','🌱','Pioneer something new'], ['x:student','🎓','Do a school as a student'],
  ['x:home','✈️','Home assignment or time away (agreed with leadership)'], ['x:elsewhere','🧭','Serve at another YWAM base']];
var JP_QMONTHS = ['January – March', 'April – June', 'July – September', 'October – December'];
var JP_GWC_C = [['get','Do I get it?','I understand this role and what it really takes.'],
  ['want','Do I want it?','I truly want to do this — not just fill a gap.'],
  ['cap','Do I have the capacity?','I have the time, the skills and the strength for it.']];
var JP_ANS = [['yes','Yes'], ['unsure','Not sure'], ['no','No']];

function jpJob_(k){ return typeof gpJob==='function' ? gpJob(k) : null; }
function jpFitNote_(){ return typeof GP_JOB_FIT_NOTE!=='undefined' ? lx_(GP_JOB_FIT_NOTE) : ''; }
function jpOn_(){ return !!(S.me && !S.student && !S.guest && !S.board && !S.demoStudent && !(typeof gpTasksApp_==='function' && gpTasksApp_())); }
function jpLeadsC_(){ return !!(S.jpGlance && S.jpGlance.leads) || !!(S.jp.plan!==null && S.jp.leads); }
function jpYearC_(){
  if(S.jp.year) return S.jp.year;
  if(S.jpGlance && S.jpGlance.year) return S.jpGlance.year;
  var d=new Date(); return d.getMonth()>=9 ? d.getFullYear()+1 : d.getFullYear();
}
function jpOpen_(tab){ S.view='jobs'; S.jp.tab=tab||S.jp.tab||'plan'; S.jp.job=null; render(); window.scrollTo(0,0); }

/* ---------- the jobs on a campus ---------- */
function jpSeats_(campus){
  var d=getDepartments(campus||S.me.campus||'siemreap'), out=[];
  Object.keys(d).forEach(function(dept){
    if(dept===BL_DEPT) return;
    Object.keys(d[dept]).forEach(function(min){ out.push({ key:dept+'|'+min, dept:dept, ministry:min }); });
  });
  if(d[BL_DEPT]){
    Object.keys(d[BL_DEPT]).forEach(function(min){
      if(min==='Campus Director'){
        out.push({ key:BL_DEPT+'|Campus Director#international', dept:BL_DEPT, ministry:min });
        out.push({ key:BL_DEPT+'|Campus Director#national', dept:BL_DEPT, ministry:min });
      } else out.push({ key:BL_DEPT+'|'+min, dept:BL_DEPT, ministry:min });
    });
  }
  return out;
}
function jpSpecial_(v){ for(var i=0;i<JP_SPECIAL_C.length;i++) if(JP_SPECIAL_C[i][0]===v) return JP_SPECIAL_C[i]; return null; }
/* What a pick is called: the job's title for a leadership seat, else the ministry (and its department). */
function jpLabel_(key, short){
  if(!key) return '';
  var sp=jpSpecial_(key); if(sp) return sp[1]+' '+t(sp[2]);
  var j=(typeof gpJob==='function') ? jpJob_(key) : null, parts=key.split('#')[0].split('|');
  if(parts[0]===BL_DEPT && j) return lx_(j.title);
  return t(parts[1]||'')+(short ? '' : ' · '+t(parts[0]||''));
}
function jpQLabel_(q){ return 'Q'+q+' '+jpYearC_()+' · '+t(JP_QMONTHS[Number(q)-1]); }

/* ---------- who fits which role (Personality, GP Strengths, APEST) ---------- */
function jpPersonOf_(r){
  if(!r) return null;
  if(S.me && r.id===S.me.id){
    var pt=typeof myPType==='function' ? myPType() : null, gs=typeof myGS==='function' ? myGS() : null, ap=typeof myApest_==='function' ? myApest_() : null;
    return { type:pt&&pt.type||'', gs:gs&&gs.top||[], ap:ap&&ap.top||[] };
  }
  return { type:(r.avatar&&r.avatar.type)||'', gs:r.gstrengths||[], ap:r.apest||[] };
}
function jpTests_(p){ return p ? (p.type?1:0)+(p.gs&&p.gs.length?1:0)+(p.ap&&p.ap.length?1:0) : 0; }
/* 0..1, or null when the person has none of the three tests or the job has no profile. The GP Strengths test carries
   the most weight, then the fivefold, then the working style — the order Uriah's document gives. */
function jpFit_(p, key){
  var j=(typeof gpJob==='function') ? jpJob_(key) : null, f=j&&j.fit;
  if(!f || !p || !jpTests_(p)) return null;
  var w=0, sum=0, why={ gs:[], gift:'', mbti:'' };
  if(p.gs && p.gs.length && f.strengths && f.strengths.length){
    var hit=f.strengths.filter(function(id){ return p.gs.indexOf(id)>-1; });
    why.gs=hit; w+=0.5; sum+=0.5*(hit.length/f.strengths.length);
  }
  if(p.ap && p.ap.length && f.gifts && f.gifts.length){
    var best=0;
    f.gifts.forEach(function(g){ var i=p.ap.indexOf(g); var v=i===0 ? 1 : i===1 ? 0.7 : i===2 ? 0.3 : 0; if(v>best){ best=v; why.gift=g; } });
    w+=0.3; sum+=0.3*best;
  }
  if(p.type && f.mbti){
    var L=f.mbti.split(''), got=L.filter(function(c){ return p.type.indexOf(c)>-1; });
    why.mbti=got.join(''); w+=0.2; sum+=0.2*(got.length/L.length);
  }
  if(!w) return null;
  return { score:sum/w, why:why, tests:jpTests_(p) };
}
function jpFitWord_(s){ return s>=0.7 ? t('Strong fit') : s>=0.45 ? t('Good fit') : t('Possible fit'); }
function jpFitCls_(s){ return s>=0.7 ? 'strong' : s>=0.45 ? 'good' : 'maybe'; }
function jpFitTag_(f){ return f ? '<span class="jpFit '+jpFitCls_(f.score)+'">'+esc(jpFitWord_(f.score))+' · '+Math.round(f.score*100)+'%</span>' : ''; }
function jpFitWhy_(f){
  if(!f) return '';
  var bits=[];
  if(f.why.gs.length) bits.push(t('Strengths')+': '+f.why.gs.map(function(id){ var s=typeof gpGSById==='function' ? gpGSById(id) : null; return s ? t(s.name) : id; }).join(', '));
  if(f.why.gift && typeof apestName_==='function') bits.push(t('Gift')+': '+apestName_(f.why.gift));
  if(f.why.mbti) bits.push(t('Style')+': '+f.why.mbti);
  return bits.join(' · ');
}
/* the best jobs on my campus for a person, best first */
function jpBestFor_(p, campus, n){
  return jpSeats_(campus).map(function(x){ return { key:x.key, f:jpFit_(p, x.key) }; })
    .filter(function(x){ return x.f; }).sort(function(a, b){ return b.f.score-a.f.score; }).slice(0, n||5);
}

/* ---------- loading and saving ---------- */
function jpLoad_(){
  if(S.jp.loading || S.jp.plan!==null || S.jp.err) return;
  S.jp.loading=true;
  run('jobPlanGet',[S.auth.user,S.auth.pin,jpYearC_()],function(d){
    S.jp.loading=false;
    if(!d || !d.ok){ S.jp.err=t('Could not load your plan — check your connection and try again.'); render(); return; }
    jpPut_(d); render();
  }, function(){ S.jp.loading=false; S.jp.err=t('Could not load your plan — check your connection and try again.'); render(); });
}
function jpEmptyQ_(){ return { a:'', b:'', note:'', gwc:{ get:'', want:'', cap:'' } }; }
function jpPut_(d){
  S.jp.year=d.year; S.jp.leads=!!d.leads; S.jp.plan=d.plan||false;
  var q={}; ['1','2','3','4'].forEach(function(k){ var x=d.plan&&d.plan.q&&d.plan.q[k]; q[k]=x ? JSON.parse(JSON.stringify(x)) : jpEmptyQ_(); if(!q[k].gwc) q[k].gwc={ get:'', want:'', cap:'' }; });
  S.jp.draft={ q:q, why:(d.plan&&d.plan.why)||'' };
  if(d.plan && d.plan.submitted && !S.jp.commit.name) S.jp.commit={ yes:false, name:d.plan.submitted.name||'' };
  if(S.jpGlance) S.jpGlance=Object.assign({}, S.jpGlance, { started:!!d.plan, submitted:!!(d.plan&&d.plan.submitted) });
}
function jpSave_(submit, then){
  if(S.jp.busy) return;
  S.jp.busy=true; render();
  run('jobPlanSave',[S.auth.user,S.auth.pin,jpYearC_(),S.jp.draft,!!submit,submit ? S.jp.commit : null],function(d){
    S.jp.busy=false;
    if(!d || !d.ok){
      var e=d&&d.err, q=d&&d.q;
      if(e==='need_pick'){ S.jp.step=Number(q)||1; showMsg(gpT('Pick your first choice for Q{n}.',{n:q})); }
      else if(e==='need_gwc'){ S.jp.step=Number(q)||1; showMsg(gpT('Answer the three questions for Q{n}.',{n:q})); }
      else if(e==='need_note'){ S.jp.step=Number(q)||1; showMsg(gpT('Say what you would pioneer in Q{n}.',{n:q})); }
      else if(e==='need_commit') showMsg(t('Tick the commitment and type your full name.'));
      else showMsg(t('Could not save — check your connection and try again.'));
      render(); return;
    }
    jpPut_(d); if(submit){ S.jp.edit=false; S.jp.step=0; if(typeof gpConfetti==='function') gpConfetti(); }
    if(then) then(d); render(); window.scrollTo(0,0);
  }, function(){ S.jp.busy=false; showMsg(t('Could not save — check your connection and try again.')); render(); });
}
function jpAllKey_(){ return (S.jp.campus||S.me.campus||'')+'|'+jpYearC_(); }
function jpAllLoad_(){
  var k=jpAllKey_(); if(S.jp.all[k] || S.jp.allLoading || S.jp.allErr) return;
  S.jp.allLoading=true;
  run('jobPlansAll',[S.auth.user,S.auth.pin,S.jp.campus||S.me.campus,jpYearC_()],function(d){
    S.jp.allLoading=false;
    if(!d || !d.ok){ S.jp.allErr=t('Could not load the plans — check your connection and try again.'); render(); return; }
    S.jp.all[(d.campus||S.jp.campus||S.me.campus)+'|'+d.year]=d; render();
  }, function(){ S.jp.allLoading=false; S.jp.allErr=t('Could not load the plans — check your connection and try again.'); render(); });
}

/* ---------- the page ---------- */
function jobsHtml_(){
  var J=S.jp, lead=jpLeadsC_();
  if(!lead && (J.tab==='all' || J.tab==='fit')) J.tab='plan';
  var h='<button class="linkbtn" style="text-align:left;text-decoration:none;padding-left:0" id="jpBack">← '+esc(t('My Home'))+'</button>'+
    '<h2 style="margin:6px 0 2px">💼 '+esc(t('Jobs & your plan'))+'</h2>';
  var tabs=[['plan', '📝 '+gpT('My {year} plan',{year:jpYearC_()})], ['jobs', '💼 '+t('Job descriptions')]];
  if(lead) tabs.push(['all', '📊 '+t('Everyone’s plans')], ['fit', '🧩 '+t('Who fits where')]);
  h+='<div class="jpTabs" id="jpTabs">'+tabs.map(function(x){ return '<button class="chip'+(J.tab===x[0]?' on':'')+'" data-jptab="'+x[0]+'">'+esc(x[1])+'</button>'; }).join('')+'</div>';
  if(J.tab==='jobs') h+=jpJobsHtml_();
  else if(J.tab==='all') h+=jpAllHtml_();
  else if(J.tab==='fit') h+=jpFitHtml_();
  else h+=jpPlanHtml_();
  return '<div id="jobsPage">'+h+'</div>';
}

/* --- My plan --- */
function jpPlanHtml_(){
  var J=S.jp; jpLoad_();
  if(J.err) return '<div class="card"><p class="sub">'+esc(J.err)+'</p><button class="btn ghost" id="jpRetry">'+esc(t('Try again'))+'</button></div>';
  if(J.plan===null || !J.draft) return '<div class="card sub">'+esc(t('Loading…'))+'</div>';
  var sub=J.plan && J.plan.submitted;
  if(sub && !J.edit) return jpDoneHtml_();
  var steps=[[0, t('Start')], [1,'Q1'], [2,'Q2'], [3,'Q3'], [4,'Q4'], [5, t('Commit')]];
  var h='<div class="jpSteps" id="jpSteps">'+steps.map(function(x){
    var done = x[0]>=1 && x[0]<=4 && J.draft.q[String(x[0])].a;
    return '<button class="jpStep'+(J.step===x[0]?' on':'')+(done?' done':'')+'" data-jpstep="'+x[0]+'">'+esc(x[1])+(done?' ✓':'')+'</button>'; }).join('')+'</div>';
  if(J.step===0) h+=jpIntroHtml_();
  else if(J.step===5) h+=jpCommitHtml_();
  else h+=jpQuarterHtml_(String(J.step));
  return h;
}
function jpRulesHtml_(){
  return '<ol class="jpRules" id="jpRules">'+
    '<li>'+esc(t('Pick a focus for every quarter of the year — your first and your second choice.'))+'</li>'+
    '<li>'+esc(t('Whatever you are placed in, do it fully and joyfully, as worship to the Lord.'))+'</li>'+
    '<li>'+esc(t('If no job here fits you, pioneer something new and tell us what it is — or talk with us about serving at another YWAM base.'))+'</li>'+
    '<li>'+esc(t('Nobody will come looking for you to ask if you have a job. Staying on the base without one, or keeping out of sight of leadership, means you will be asked to leave the base.'))+'</li>'+
    '<li>'+esc(t('Doing your job half-heartedly because it was not your first choice is not OK either. We will talk with you, and it may mean an improvement plan.'))+'</li>'+
  '</ol>';
}
function jpIntroHtml_(){
  var y=jpYearC_(), me=jpPersonOf_(S.me), best=jpBestFor_(me, S.me.campus, 5);
  var h='<div class="card jpIntro" id="jpIntro"><h3 style="margin-top:0">'+esc(gpT('Your {year} plan',{year:y}))+'</h3>'+
    '<p>'+esc(t('Every year many of us don’t know what we will be doing the next year. So before the year starts, every staff member looks at every job on the base and picks a first and second choice for each quarter. Leadership then puts the year together — and you will know your focus for each quarter.'))+'</p>'+
    '<blockquote class="jpVerse">'+esc(t('“Whatever you do, work at it with all your heart, as working for the Lord.”'))+' <span>'+esc(t('Colossians 3:23'))+'</span></blockquote>'+
    '<h4>'+esc(t('What we ask of every staff member'))+'</h4>'+jpRulesHtml_()+
    '<h4>'+esc(t('Three questions for each first choice'))+'</h4>'+
    '<p class="sub" style="margin:0 0 6px">'+esc(t('From EOS’s People Analyzer: the right person in the right seat gets it, wants it, and has the capacity to do it.'))+'</p>'+
    '<ul class="jpGwcList">'+JP_GWC_C.map(function(g){ return '<li><b>'+esc(t(g[1]))+'</b> '+esc(t(g[2]))+'</li>'; }).join('')+'</ul></div>';
  h+='<div class="card" id="jpBest"><h3 style="margin-top:0">🧩 '+esc(t('Roles that fit how God made you'))+'</h3>';
  if(!best.length) h+='<p class="sub">'+esc(t('Take the Personality, Strengths and Fivefold gifts tests to see which roles fit you best.'))+'</p><button class="btn ghost" id="jpTests">🧪 '+esc(t('Tests'))+'</button>';
  else {
    h+='<p class="sub" style="margin:0 0 6px">'+esc(t('From the tests you have taken. A guide for the conversation — not the answer.'))+'</p>';
    best.forEach(function(x){ h+='<button class="row jpBestRow" data-jpjob="'+esc(x.key)+'"><span class="rowName"><strong>'+esc(jpLabel_(x.key))+'</strong><div class="pmeta">'+esc(jpFitWhy_(x.f))+'</div></span>'+jpFitTag_(x.f)+'</button>'; });
    if(jpTests_(me)<3) h+='<p class="pmeta">'+esc(t('Take all three tests for a clearer picture.'))+' <button class="linkbtn" id="jpTests" style="width:auto;display:inline;padding:0">'+esc(t('Tests'))+' ›</button></p>';
  }
  h+='</div><button class="btn" id="jpStart">'+esc(S.jp.plan ? t('Carry on with my plan') : t('Start my plan'))+' →</button>';
  return h;
}
function jpOptionsHtml_(sel, other, me){
  var seats=jpSeats_(S.me.campus), groups={}, order=[];
  seats.forEach(function(x){ if(!groups[x.dept]){ groups[x.dept]=[]; order.push(x.dept); } groups[x.dept].push(x); });
  var h='<option value="">'+esc(t('Choose…'))+'</option>';
  order.forEach(function(d){
    h+='<optgroup label="'+esc(t(d))+'">'+groups[d].map(function(x){
      var f=jpFit_(me, x.key);
      return '<option value="'+esc(x.key)+'"'+(sel===x.key?' selected':'')+(other===x.key?' disabled':'')+'>'+esc(jpLabel_(x.key, true))+(f&&f.score>=0.7?' ★':'')+'</option>'; }).join('')+'</optgroup>';
  });
  h+='<optgroup label="'+esc(t('Something else'))+'">'+JP_SPECIAL_C.map(function(x){ return '<option value="'+x[0]+'"'+(sel===x[0]?' selected':'')+(other===x[0]?' disabled':'')+'>'+esc(x[1]+' '+t(x[2]))+'</option>'; }).join('')+'</optgroup>';
  return h;
}
function jpNoteLabel_(v){
  return v==='x:pioneer' ? t('What would you pioneer, and why?') : v==='x:elsewhere' ? t('Which base, or what are you thinking?') :
    v==='x:student' ? t('Which school?') : v==='x:home' ? t('When, and for how long?') : t('Anything to add?');
}
function jpQuarterHtml_(q){
  var x=S.jp.draft.q[q], me=jpPersonOf_(S.me), fa=x.a&&x.a.indexOf('x:')!==0 ? jpFit_(me, x.a) : null;
  var h='<div class="card jpQ" id="jpQ'+q+'"><h3 style="margin-top:0">'+esc(jpQLabel_(q))+'</h3>';
  if(q!=='1') h+='<button class="linkbtn" id="jpSame" style="width:auto;padding:0;margin:0 0 8px">↺ '+esc(t('Same as the quarter before'))+'</button>';
  h+='<label class="f" for="jpA">'+esc(t('My first choice'))+'</label><select id="jpA" class="jpSel">'+jpOptionsHtml_(x.a, x.b, me)+'</select>';
  if(fa) h+='<div class="jpFitLine" id="jpFitA">'+jpFitTag_(fa)+' <span class="pmeta">'+esc(jpFitWhy_(fa))+'</span></div>';
  h+='<label class="f" for="jpB">'+esc(t('My second choice'))+'</label><select id="jpB" class="jpSel">'+jpOptionsHtml_(x.b, x.a, me)+'</select>';
  var special=(x.a&&x.a.indexOf('x:')===0) ? x.a : (x.b&&x.b.indexOf('x:')===0 ? x.b : '');
  if(special) h+='<label class="f" for="jpNote">'+esc(jpNoteLabel_(special))+'</label><textarea id="jpNote" rows="2" maxlength="300">'+esc(x.note||'')+'</textarea>';
  if(x.a && x.a.indexOf('x:')!==0){
    h+='<div class="jpGwc" id="jpGwc"><div class="jpGwcHead">'+esc(gpT('About {job}',{job:jpLabel_(x.a, true)}))+'</div>';
    JP_GWC_C.forEach(function(g){
      h+='<div class="jpGwcRow"><div><b>'+esc(t(g[1]))+'</b><div class="pmeta">'+esc(t(g[2]))+'</div></div><div class="jpAns">'+
        JP_ANS.map(function(a){ return '<button class="chip'+(x.gwc[g[0]]===a[0]?' on '+a[0]:'')+'" data-jpgwc="'+g[0]+'|'+a[0]+'">'+esc(t(a[1]))+'</button>'; }).join('')+'</div></div>';
    });
    if(x.gwc.get==='no' || x.gwc.want==='no' || x.gwc.cap==='no' || x.gwc.get==='unsure' || x.gwc.want==='unsure' || x.gwc.cap==='unsure')
      h+='<div class="banner jpTalk" id="jpTalk">💬 '+esc(t('That’s worth talking about. Tell your department director before the plan is final — it may be a sign this isn’t your seat, or that you need help to grow into it.'))+'</div>';
    h+='</div>';
    var j=jpJob_(x.a);
    if(j) h+='<details class="jpJd"><summary>'+esc(t('Read the job description'))+'</summary>'+jpJobBodyHtml_(x.a, true)+'</details>';
  }
  h+='</div><div class="jpNav"><button class="btn ghost" id="jpPrev">← '+esc(t('Back'))+'</button><button class="btn" id="jpNext"'+(S.jp.busy?' disabled':'')+'>'+esc(S.jp.busy ? t('Saving…') : t('Next'))+' →</button></div>';
  return h;
}
function jpSummaryHtml_(q){
  return '<table class="jpSum" id="jpSum"><thead><tr><th></th><th>'+esc(t('1st choice'))+'</th><th>'+esc(t('2nd choice'))+'</th></tr></thead><tbody>'+
    ['1','2','3','4'].map(function(k){ var x=q[k]||{}; return '<tr><th>Q'+k+'</th><td>'+esc(jpLabel_(x.a, true)||'—')+(x.note&&x.a&&x.a.indexOf('x:')===0?'<div class="pmeta">'+esc(x.note)+'</div>':'')+'</td><td>'+esc(jpLabel_(x.b, true)||'—')+'</td></tr>'; }).join('')+
    '</tbody></table>';
}
function jpCommitHtml_(){
  var J=S.jp, y=jpYearC_();
  var h='<div class="card" id="jpCommit"><h3 style="margin-top:0">✍️ '+esc(gpT('My {year} plan',{year:y}))+'</h3>'+jpSummaryHtml_(J.draft.q)+
    '<label class="f" for="jpWhy">'+esc(t('Anything leadership should know? (optional)'))+'</label><textarea id="jpWhy" rows="3" maxlength="600">'+esc(J.draft.why||'')+'</textarea>'+
    '<label class="jpCommitTick"><input type="checkbox" id="jpYes"'+(J.commit.yes?' checked':'')+'> <span>'+esc(gpT('Whatever role I am placed in each quarter of {year}, I will do it fully and joyfully, as worship to the Lord. If I don’t have a role, I will pioneer one or talk with leadership about serving at another YWAM base.',{year:y}))+'</span></label>'+
    '<label class="f" for="jpName">'+esc(t('Type your full name'))+'</label><input id="jpName" maxlength="80" autocomplete="name" value="'+esc(J.commit.name||'')+'"></div>'+
    '<div class="jpNav"><button class="btn ghost" id="jpPrev">← '+esc(t('Back'))+'</button><button class="btn" id="jpSubmit"'+(J.busy?' disabled':'')+'>'+esc(J.busy ? t('Saving…') : t('Hand in my plan'))+'</button></div>';
  return h;
}
function jpDoneHtml_(){
  var p=S.jp.plan, y=jpYearC_(), at=p.submitted.at ? new Date(p.submitted.at) : null;
  var loc=LANG==='km' ? 'km-KH' : 'en-GB', when=at ? ' · '+at.toLocaleDateString(loc, { day:'numeric', month:'short', year:'numeric' }) : '';
  return '<div class="card jpDone" id="jpDone"><h3 style="margin-top:0">✅ '+esc(gpT('Your {year} plan is in',{year:y}))+'</h3>'+
    '<p class="sub" style="margin:0 0 8px">'+esc(gpT('Handed in by {name}{when}.',{name:p.submitted.name, when:when}))+'</p>'+
    jpSummaryHtml_(p.q)+(p.why?'<p class="pmeta" style="white-space:pre-wrap">'+esc(p.why)+'</p>':'')+
    '<p class="sub">'+esc(t('Leadership will put the year together and tell you your focus for each quarter. Whatever it is, do it fully and joyfully.'))+'</p>'+
    '<button class="btn ghost" id="jpEdit">✏️ '+esc(t('Change my plan'))+'</button></div>';
}

/* --- Job descriptions --- */
function jpJobBodyHtml_(key, inPlan){
  var j=jpJob_(key), parts=key.split('#')[0].split('|'), me=jpPersonOf_(S.me);
  var h='';
  if(!j){
    var foc=typeof jobFocus==='function' ? jobFocus(parts[0], parts[1]) : '';
    return foc ? '<p>'+esc(foc)+'</p>' : '<p class="sub">'+esc(t('No job description written for this yet.'))+'</p>';
  }
  if(j.draft) h+='<div class="banner jpDraft">'+esc(t('Draft — this one isn’t in the leadership document yet. Check it with your director.'))+'</div>';
  if(j.purpose) h+='<p><b>'+esc(t('Purpose'))+':</b> '+esc(lx_(j.purpose))+'</p>';
  if(j.kind==='leader'){ var foc2=typeof jobFocus==='function' ? jobFocus(parts[0], parts[1]) : ''; if(foc2) h+='<p class="jpFocus">'+esc(foc2)+'</p>'; }
  if(j.oversees) h+='<p><b>'+esc(t('Ministries overseen'))+':</b> '+esc(lx_(j.oversees))+'</p>';
  h+='<h4>'+esc(t('Key responsibilities'))+'</h4><ul>'+(j.resp||[]).map(function(r){ return '<li>'+esc(lx_(r))+'</li>'; }).join('')+'</ul>';
  var shared=typeof GP_JOB_SHARED!=='undefined' ? GP_JOB_SHARED[j.kind] : null;
  if(shared) h+='<h4>'+esc(j.kind==='campus' ? t('Shared by both campus directors') : j.kind==='director' ? t('Expected of every department director') : t('Expected of every ministry leader'))+'</h4><ul>'+shared.map(function(r){ return '<li>'+esc(lx_(r))+'</li>'; }).join('')+'</ul>';
  if(j.measures) h+='<p><b>'+esc(t('Measures of success'))+':</b> '+esc(lx_(j.measures))+'</p>';
  if(j.fit){
    var f=j.fit;
    h+='<div class="jpProfile"><h4 style="margin-top:0">🧩 '+esc(t('The ideal fit'))+'</h4>'+
      '<div class="jpProfRow"><b>'+esc(t('Fivefold gift'))+'</b> '+esc((f.gifts||[]).map(function(g){ return typeof apestName_==='function' ? apestName_(g) : g; }).join(' · '))+'</div>'+
      '<div class="jpProfRow"><b>'+esc(t('Working style'))+'</b> '+esc(lx_(f.style))+' ('+esc(f.mbti.split('').join(', '))+')</div>'+
      '<div class="jpProfRow"><b>'+esc(t('Key strengths'))+'</b> <span class="sChips">'+(f.strengths||[]).map(function(id){ return typeof gsChipHtml==='function' ? gsChipHtml(id) : esc(id); }).join('')+'</span></div>';
    var mine=jpFit_(me, key);
    if(mine && !inPlan) h+='<div class="jpProfRow" id="jpMyFit"><b>'+esc(t('You'))+'</b> '+jpFitTag_(mine)+' <span class="pmeta">'+esc(jpFitWhy_(mine))+'</span></div>';
    h+='<p class="pmeta" style="margin:6px 0 0">'+esc(jpFitNote_())+'</p></div>';
  }
  return h;
}
function jpJobsHtml_(){
  var J=S.jp;
  if(J.job){
    var key=J.job, j=jpJob_(key), parts=key.split('#')[0].split('|');
    var h='<button class="linkbtn" id="jpJobBack" style="text-align:left;text-decoration:none;padding-left:0">← '+esc(t('All jobs'))+'</button>'+
      '<div class="card jpJob" id="jpJob"><h3 style="margin:0 0 2px">'+esc(j ? lx_(j.title) : t(parts[1]))+'</h3><div class="pmeta" style="margin-bottom:8px">'+esc(t(parts[0]))+(parts[0]!==BL_DEPT?' · '+esc(t(parts[1])):'')+'</div>'+jpJobBodyHtml_(key)+'</div>';
    if(jpLeadsC_()) h+=jpWhoFitsHtml_(key, 5);
    return h;
  }
  var seats=jpSeats_(S.me.campus), byDept={}, order=[];
  seats.forEach(function(x){ if(!byDept[x.dept]){ byDept[x.dept]=[]; order.push(x.dept); } byDept[x.dept].push(x); });
  order.sort(function(a, b){ return (a===BL_DEPT?-1:0)-(b===BL_DEPT?-1:0); });
  var me=jpPersonOf_(S.me);
  var h='<p class="sub" style="margin:0 0 8px">'+esc(t('Every job on our campus, from the leadership’s job descriptions. Tap one to read it.'))+'</p>';
  order.forEach(function(d){
    h+='<h3 class="jpDept">'+esc(t(d))+'</h3>';
    byDept[d].forEach(function(x){
      var j=jpJob_(x.key), f=jpFit_(me, x.key);
      h+='<button class="row jpJobRow" data-jpjob="'+esc(x.key)+'"><span class="rowName"><strong>'+esc(j ? lx_(j.title) : t(x.ministry))+'</strong>'+
        '<div class="pmeta">'+esc(d===BL_DEPT ? t(BL_DEPT) : t(x.ministry))+(j&&j.draft?' · '+esc(t('draft')):'')+'</div></span>'+jpFitTag_(f)+'<span class="ooChev">›</span></button>';
    });
  });
  return h;
}

/* --- Who fits where (leaders) --- */
function jpCampusStaff_(campus){
  return (S.roster||[]).filter(function(r){ return r.campus===campus && r.active!==false && !r.archived; });
}
function jpWhoFitsHtml_(key, n){
  var rows=jpCampusStaff_(S.jp.campus||S.me.campus).map(function(r){ return { r:r, f:jpFit_(jpPersonOf_(r), key) }; })
    .filter(function(x){ return x.f; }).sort(function(a, b){ return b.f.score-a.f.score; }).slice(0, n||5);
  var h='<div class="card" id="jpWhoFits"><h3 style="margin-top:0">🧩 '+esc(t('Who fits this best'))+'</h3>';
  if(!rows.length) return h+'<p class="sub">'+esc(t('Nobody on the campus has shared their tests yet.'))+'</p></div>';
  rows.forEach(function(x){ h+='<div class="row jpFitRow">'+avatarHtml(x.r,'sm')+'<span class="rowName"><strong>'+esc(x.r.name)+'</strong><div class="pmeta">'+esc(jpFitWhy_(x.f))+'</div></span>'+jpFitTag_(x.f)+'</div>'; });
  return h+'<p class="pmeta">'+esc(jpFitNote_())+'</p></div>';
}
function jpCampusChipsHtml_(){
  if(!S.me.isAdmin) return '';
  var cur=S.jp.campus||S.me.campus;
  return '<div class="jpTabs" id="jpCampus">'+CAMPUSES.map(function(c){ return '<button class="chip'+(cur===c.id?' on':'')+'" data-jpcampus="'+c.id+'">'+esc(t(c.short))+'</button>'; }).join('')+'</div>';
}
function jpFitHtml_(){
  var J=S.jp, campus=J.campus||S.me.campus, staff=jpCampusStaff_(campus);
  var h=jpCampusChipsHtml_()+'<p class="sub" style="margin:0 0 8px">'+esc(t('From the Personality, Strengths and Fivefold gifts results each person shares with the team. A guide for conversations — the people you know, and what they want, matter more.'))+'</p>'+
    '<div class="jpTabs"><button class="chip'+(J.fitMode==='person'?' on':'')+'" data-jpfitmode="person">'+esc(t('By person'))+'</button><button class="chip'+(J.fitMode==='role'?' on':'')+'" data-jpfitmode="role">'+esc(t('By role'))+'</button></div>';
  var none=staff.filter(function(r){ return !jpTests_(jpPersonOf_(r)); });
  if(J.fitMode==='role'){
    jpSeats_(campus).forEach(function(x){
      var j=jpJob_(x.key); if(!j || !j.fit) return;
      var top=staff.map(function(r){ return { r:r, f:jpFit_(jpPersonOf_(r), x.key) }; }).filter(function(y){ return y.f; })
        .sort(function(a, b){ return b.f.score-a.f.score; }).slice(0, 4);
      h+='<div class="card jpRoleCard" data-jprole="'+esc(x.key)+'"><b>'+esc(lx_(j.title))+'</b><div class="pmeta">'+esc(t(x.dept))+'</div>'+
        (top.length ? top.map(function(y){ return '<div class="jpRoleWho">'+esc(y.r.name)+' '+jpFitTag_(y.f)+'</div>'; }).join('') : '<div class="pmeta">—</div>')+'</div>';
    });
  } else {
    staff.filter(function(r){ return jpTests_(jpPersonOf_(r)); }).sort(function(a, b){ return String(a.name).localeCompare(String(b.name)); }).forEach(function(r){
      var best=jpBestFor_(jpPersonOf_(r), campus, 3);
      h+='<div class="card jpPersonFit" data-jpperson="'+esc(r.id)+'"><div class="row" style="padding:0">'+avatarHtml(r,'sm')+'<span class="rowName"><strong>'+esc(r.name)+'</strong><div class="pmeta">'+
        esc(t(r.ministry||''))+' · '+esc(gpT('{n} of 3 tests',{n:jpTests_(jpPersonOf_(r))}))+'</div></span></div>'+
        best.map(function(b, i){ return '<div class="jpRoleWho">'+(i+1)+'. '+esc(jpLabel_(b.key, true))+' '+jpFitTag_(b.f)+'</div>'; }).join('')+'</div>';
    });
  }
  if(none.length) h+='<div class="card" id="jpNoTests"><b>'+esc(gpT('{n} haven’t shared any tests yet',{n:none.length}))+'</b><div class="pmeta">'+esc(none.map(function(r){ return r.name; }).join(', '))+'</div></div>';
  return h;
}

/* --- Everyone's plans (leaders) --- */
function jpAllHtml_(){
  var J=S.jp; jpAllLoad_();
  var h=jpCampusChipsHtml_();
  if(J.allErr) return h+'<div class="card"><p class="sub">'+esc(J.allErr)+'</p><button class="btn ghost" id="jpAllRetry">'+esc(t('Try again'))+'</button></div>';
  var d=J.all[jpAllKey_()];
  if(!d) return h+'<div class="card sub">'+esc(t('Loading…'))+'</div>';
  var by={}; d.plans.forEach(function(p){ by[p.staffId]=p; });
  var inN=d.plans.filter(function(p){ return p.submitted; }).length, startN=d.plans.length-inN, total=d.people.length;
  var notIn=d.people.filter(function(id){ return !(by[id] && by[id].submitted); });
  h+='<div class="jpTiles" id="jpTiles"><div class="jpTile"><b>'+inN+'</b><span>'+esc(gpT('of {n} handed in',{n:total}))+'</span></div>'+
    '<div class="jpTile"><b>'+startN+'</b><span>'+esc(t('started, not handed in'))+'</span></div>'+
    '<div class="jpTile"><b>'+(total-d.plans.length)+'</b><span>'+esc(t('not started'))+'</span></div></div>';
  if(notIn.length) h+='<details class="card" id="jpNotIn"><summary><b>'+esc(gpT('Not handed in yet · {n}',{n:notIn.length}))+'</b></summary><div class="pmeta" style="margin-top:6px">'+esc(notIn.map(nameOf).join(', '))+'</div></details>';
  var q=J.allQ;
  h+='<div class="jpTabs" id="jpAllQ">'+['1','2','3','4'].map(function(k){ return '<button class="chip'+(q===k?' on':'')+'" data-jpallq="'+k+'">Q'+k+'</button>'; }).join('')+'</div>';
  var firsts={}, seconds={}, specials={}, flags=[];
  d.plans.forEach(function(p){
    var x=p.q&&p.q[q]; if(!x) return;
    if(x.a){ (firsts[x.a]=firsts[x.a]||[]).push(p.staffId); if(x.a.indexOf('x:')===0) (specials[x.a]=specials[x.a]||[]).push({ id:p.staffId, note:x.note }); }
    if(x.b) (seconds[x.b]=seconds[x.b]||[]).push(p.staffId);
    var g=x.gwc||{}, bad=JP_GWC_C.filter(function(c){ return g[c[0]]==='no' || g[c[0]]==='unsure'; });
    if(x.a && x.a.indexOf('x:')!==0 && bad.length) flags.push({ id:p.staffId, job:x.a, bad:bad.map(function(c){ return t(c[1])+' '+(g[c[0]]==='no' ? t('No') : t('Not sure')); }) });
  });
  h+='<div class="card" id="jpByJob"><h3 style="margin-top:0">'+esc(jpQLabel_(q))+'</h3><table class="jpSum jpAllTbl"><thead><tr><th>'+esc(t('Job'))+'</th><th>'+esc(t('1st choice'))+'</th><th>'+esc(t('2nd choice'))+'</th></tr></thead><tbody>';
  var any=false;
  jpSeats_(d.campus).forEach(function(x){
    var a=firsts[x.key]||[], b=seconds[x.key]||[]; if(!a.length && !b.length) return; any=true;
    h+='<tr data-jpalljob="'+esc(x.key)+'"><th>'+esc(jpLabel_(x.key, true))+'</th><td><b>'+a.length+'</b>'+(a.length?'<div class="pmeta">'+esc(a.map(nameOf).join(', '))+'</div>':'')+'</td><td><b>'+b.length+'</b>'+(b.length?'<div class="pmeta">'+esc(b.map(nameOf).join(', '))+'</div>':'')+'</td></tr>';
  });
  h+='</tbody></table>'+(any?'':'<p class="sub">'+esc(t('No picks for this quarter yet.'))+'</p>')+'</div>';
  var unpicked=jpSeats_(d.campus).filter(function(x){ return !(firsts[x.key]||[]).length; });
  if(any && unpicked.length) h+='<div class="card" id="jpUnpicked"><b>'+esc(t('Nobody’s first choice'))+'</b><div class="pmeta">'+esc(unpicked.map(function(x){ return jpLabel_(x.key, true); }).join(', '))+'</div></div>';
  JP_SPECIAL_C.forEach(function(s){
    var l=specials[s[0]]||[]; if(!l.length) return;
    h+='<div class="card jpSpecial" data-jpspecial="'+s[0]+'"><b>'+esc(s[1]+' '+t(s[2]))+' · '+l.length+'</b>'+l.map(function(x){ return '<div class="jpRoleWho">'+esc(nameOf(x.id))+(x.note?' — <span class="pmeta">'+esc(x.note)+'</span>':'')+'</div>'; }).join('')+'</div>';
  });
  if(flags.length) h+='<div class="card" id="jpFlags"><b>💬 '+esc(t('Worth a conversation'))+'</b><div class="pmeta" style="margin-bottom:4px">'+esc(t('Their first choice, with a No or a Not sure on one of the three questions.'))+'</div>'+
    flags.map(function(f){ return '<div class="jpRoleWho">'+esc(nameOf(f.id))+' · '+esc(jpLabel_(f.job, true))+' — <span class="pmeta">'+esc(f.bad.join(', '))+'</span></div>'; }).join('')+'</div>';
  h+='<button class="btn ghost" id="jpCsv">⬇ '+esc(t('Download (CSV)'))+'</button>';
  return h;
}
function jpCsv_(){
  var d=S.jp.all[jpAllKey_()]; if(!d) return;
  var by={}; d.plans.forEach(function(p){ by[p.staffId]=p; });
  var head=['Name','Handed in'], rows=[];
  ['1','2','3','4'].forEach(function(k){ head.push('Q'+k+' 1st','Q'+k+' 2nd','Q'+k+' note','Q'+k+' get it','Q'+k+' want it','Q'+k+' capacity'); });
  head.push('Anything else');
  d.people.forEach(function(id){
    var p=by[id], r=[nameOf(id), p&&p.submitted ? (p.submitted.at||'').slice(0,10) : (p ? 'started' : '')];
    ['1','2','3','4'].forEach(function(k){ var x=(p&&p.q&&p.q[k])||{}, g=x.gwc||{}; r.push(jpLabelEn_(x.a), jpLabelEn_(x.b), x.note||'', g.get||'', g.want||'', g.cap||''); });
    r.push(p&&p.why||''); rows.push(r);
  });
  dtsFinCsv_('YWAM GP plans '+d.year+' '+d.campus, head, rows);
}
function jpLabelEn_(k){
  if(!k) return ''; var sp=jpSpecial_(k); if(sp) return sp[2];
  var j=jpJob_(k); return j ? j.title.en : k.replace('|',' · ');
}

/* ---------- the bell: hand in the plan — in the bell only, never the slide-down (fewer pop-ups, Dec 2026) ---------- */
function jpNotifItems_(){
  var g=S.jpGlance; if(!jpOn_() || !g || g.submitted) return [];
  var m=new Date().getMonth(); if(!(m>=10 || m<=1)) return [];   // November to February
  return [{ when:todayStr(), bellOnly:true, text:'📝 '+gpT('Make your {year} plan: your first and second choice for each quarter',{year:g.year}),
    actions:'<button class="linkbtn" style="width:auto;margin:0;padding:6px 10px" data-gojobs="plan">'+esc(t('Open'))+'</button>' }];
}
function bindGoJobs_(sel){
  document.querySelectorAll(sel).forEach(function(b){ b.onclick=function(){ gpTap(); S.bellOpen=false; if(typeof renderNotifPanel==='function') renderNotifPanel(); jpOpen_(b.getAttribute('data-gojobs')||'plan'); }; });
}

/* ---------- binding ---------- */
function bindJobs_(){
  bindGoJobs_('[data-gojobs]');
  var page=document.getElementById('jobsPage'); if(!page) return;
  var J=S.jp, $=function(id){ return document.getElementById(id); };
  var back=$('jpBack'); if(back) back.onclick=function(){ S.view='week'; render(); window.scrollTo(0,0); };
  page.querySelectorAll('[data-jptab]').forEach(function(b){ b.onclick=function(){ J.tab=b.getAttribute('data-jptab'); J.job=null; render(); window.scrollTo(0,0); }; });
  page.querySelectorAll('[data-jpjob]').forEach(function(b){ b.onclick=function(){ J.tab='jobs'; J.job=b.getAttribute('data-jpjob'); render(); window.scrollTo(0,0); }; });
  var jb=$('jpJobBack'); if(jb) jb.onclick=function(){ J.job=null; render(); };
  var rt=$('jpRetry'); if(rt) rt.onclick=function(){ J.err=''; render(); };
  var art=$('jpAllRetry'); if(art) art.onclick=function(){ J.allErr=''; render(); };
  var ts=$('jpTests'); if(ts) ts.onclick=function(){ testsOpen_('home'); };
  page.querySelectorAll('[data-jpstep]').forEach(function(b){ b.onclick=function(){ J.step=Number(b.getAttribute('data-jpstep')); render(); window.scrollTo(0,0); }; });
  var st=$('jpStart'); if(st) st.onclick=function(){ J.step=1; render(); window.scrollTo(0,0); };
  var ed=$('jpEdit'); if(ed) ed.onclick=function(){ J.edit=true; J.step=1; render(); window.scrollTo(0,0); };
  var q=String(J.step), x=J.draft && J.draft.q[q];
  var a=$('jpA'); if(a && x) a.onchange=function(){ x.a=a.value; if(x.b===x.a) x.b=''; if(!(x.a.indexOf('x:')===0 || (x.b&&x.b.indexOf('x:')===0))) x.note=''; render(); };
  var b2=$('jpB'); if(b2 && x) b2.onchange=function(){ x.b=b2.value; render(); };
  var nt=$('jpNote'); if(nt && x) nt.oninput=function(){ x.note=nt.value; };
  page.querySelectorAll('[data-jpgwc]').forEach(function(b){ b.onclick=function(){ var p=b.getAttribute('data-jpgwc').split('|'); x.gwc[p[0]]=p[1]; gpTap(); render(); }; });
  var same=$('jpSame'); if(same && x) same.onclick=function(){ var prev=J.draft.q[String(J.step-1)]; J.draft.q[q]=JSON.parse(JSON.stringify(prev)); render(); };
  var prev=$('jpPrev'); if(prev) prev.onclick=function(){ J.step=Math.max(0, J.step-1); render(); window.scrollTo(0,0); };
  var next=$('jpNext'); if(next) next.onclick=function(){
    if(x && !x.a){ showMsg(gpT('Pick your first choice for Q{n}.',{n:q})); return; }
    if(x && x.a.indexOf('x:')!==0 && (!x.gwc.get || !x.gwc.want || !x.gwc.cap)){ showMsg(gpT('Answer the three questions for Q{n}.',{n:q})); return; }
    if(x && x.a==='x:pioneer' && !String(x.note||'').trim()){ showMsg(gpT('Say what you would pioneer in Q{n}.',{n:q})); return; }
    jpSave_(false, function(){ J.step=Math.min(5, J.step+1); });
  };
  var why=$('jpWhy'); if(why) why.oninput=function(){ J.draft.why=why.value; };
  var yes=$('jpYes'); if(yes) yes.onchange=function(){ J.commit.yes=yes.checked; };
  var nm=$('jpName'); if(nm) nm.oninput=function(){ J.commit.name=nm.value; };
  var sub=$('jpSubmit'); if(sub) sub.onclick=function(){
    if(!J.commit.yes || String(J.commit.name||'').trim().length<2){ showMsg(t('Tick the commitment and type your full name.')); return; }
    jpSave_(true);
  };
  page.querySelectorAll('[data-jpcampus]').forEach(function(b){ b.onclick=function(){ J.campus=b.getAttribute('data-jpcampus'); J.allErr=''; render(); }; });
  page.querySelectorAll('[data-jpallq]').forEach(function(b){ b.onclick=function(){ J.allQ=b.getAttribute('data-jpallq'); render(); }; });
  page.querySelectorAll('[data-jpfitmode]').forEach(function(b){ b.onclick=function(){ J.fitMode=b.getAttribute('data-jpfitmode'); render(); }; });
  var csv=$('jpCsv'); if(csv) csv.onclick=jpCsv_;
  if(typeof gpSelSearch_==='function') gpSelSearch_(page);
}
