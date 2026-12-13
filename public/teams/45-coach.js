/* My YWAM GP — teams.html: the coach (Dec 2026, Uriah).
   "Boom, talk to the coach, and the coach would be like, 'Hey, what are you doing in 2027? You know, like let's talk through your
   year coming up, and hey, I see your strength finders are these … what about these jobs? … I'll put together a plan and send it
   to the leadership for you.'" A chat on Jobs & your plan (💬 Talk to the coach), on the base's own Claude key — nobody signs in
   to Claude. The coach is sent the person's own results and every job (jpAiPrompt_), the picks the
   app knows and their plan so far. Once they agree a plan for the four quarters it shows it, and **Use this plan** puts it into
   their plan as a draft (jobPlanSave, never handed in): they check it and hand it in to leadership themselves, as ever.
   Server: coachTurn (api.js "The coach"), run in the background (voice-background.js, kind 'coach') and read with voiceResult.
   The conversation lives on this phone for the visit (sessionStorage gp-coach); nothing of it is kept on the server. */
S.coach=S.coach||null;
var COACH_ERR={ not_set_up:'The coach isn’t switched on for this app yet.', day_limit:'That’s plenty for today — carry on tomorrow.', bad_key:'The coach’s key isn’t working — tell an admin.',
  busy:'The coach is busy right now — try again in a moment.', slow:'That took too long — try again.', refused:'The coach can’t help with that one.', too_long:'That was too long — try a shorter message.',
  ai_error:'Something went wrong — try again.', empty:'Type a message first.' };
var COACH_POLL_MS=2000, COACH_WAIT=95000;
function coachKey_(){ return 'gp-coach:'+((S.me && S.me.id)||''); }
function coachState_(){
  if(S.coach && S.coach.who===((S.me && S.me.id)||'')) return S.coach;
  var saved=null; try{ saved=JSON.parse(sessionStorage.getItem(coachKey_())||'null'); }catch(e){}
  S.coach={ who:(S.me && S.me.id)||'', msgs:(saved && Array.isArray(saved.msgs)) ? saved.msgs : [], plan:(saved && saved.plan)||null, busy:false, err:'', n:0 };
  return S.coach;
}
function coachKeep_(){ var C=S.coach; if(!C) return; try{ sessionStorage.setItem(coachKey_(), JSON.stringify({ msgs:C.msgs.slice(-40), plan:C.plan })); }catch(e){} }
function coachOn_(){ return !!(S.voiceOn && typeof jpOn_==='function' && jpOn_() && (typeof featureOn_!=='function' || featureOn_('coach'))); }   // in beta for now (59-beta.js)
function coachOpen_(){ coachState_(); S.view='coach'; render(); window.scrollTo(0,0); if(S.jp && S.jp.plan===null && typeof jpLoad_==='function') jpLoad_(); }
function coachBtnHtml_(where){
  if(!coachOn_()) return '';
  return '<div class="card coachGo" id="coachGo_'+where+'"><h3 style="margin-top:0">💬 '+esc(t('Talk to the coach'))+(typeof betaTag_==='function' ? betaTag_('coach') : '')+'</h3>'+
    '<p class="sub" style="margin:0 0 8px">'+esc(gpT('Talk through your {year} with a coach who knows your test results and every job here. When you’re ready, it puts your plan together for you to check and hand in.',{ year:jpYearC_() }))+'</p>'+
    (typeof callBtnHtml_==='function' && callOk_() ? callBtnHtml_('plan')+'<button class="linkbtn" data-coachgo="'+where+'" style="display:block;margin-top:8px;padding-left:0">💬 '+esc(t('Type instead'))+'</button>'
      : '<button class="btn" data-coachgo="'+where+'">💬 '+esc(t('Start talking'))+'</button>')+'</div>';
}
/* what the coach is told: the person's results and every job, the picks it may suggest (their keys), and the plan so far */
function coachContext_(){
  var L=[];
  try{ L.push(jpAiPrompt_()); }catch(e){}
  L.push('<picks>');
  jpSeats_(S.me.campus).forEach(function(x){ L.push(x.key+' = '+jpLabel_(x.key)); });
  JP_SPECIAL_C.forEach(function(x){ L.push(x[0]+' = '+x[2]); });
  L.push('</picks>');
  var D=S.jp && S.jp.draft;
  if(D && D.q){ L.push('<plan_so_far>');
    ['1','2','3','4'].forEach(function(k){ var x=D.q[k]||{}; if(x.a) L.push('Q'+k+': first '+x.a+(x.b ? ', second '+x.b : '')+(x.note ? ' ('+x.note+')' : '')); });
    if(D.why) L.push('Why: '+D.why);
    L.push('</plan_so_far>'); }
  return L.join('\n');
}
function coachHtml_(){
  var C=coachState_(), name=String((S.me && S.me.name)||'').split(' ')[0];
  var h='<button class="linkbtn" id="coachBack" style="text-align:left;text-decoration:none;padding-left:0">← '+esc(t('Jobs & your plan'))+'</button>'+
    '<h2>💬 '+esc(t('Your coach'))+'</h2><p class="pmeta" style="margin:0 0 10px">'+esc(t('Your results and this conversation go to Claude, on the base’s account, to answer you. Nothing is kept once it has answered. The coach is a guide — leadership decides placements.'))+'</p>';
  if(typeof callBtnHtml_==='function') h+=callBtnHtml_('plan', t('Talk out loud instead'));
  h+='<div id="coachChat" class="coChat"><div class="coMsg ai">'+esc(gpT('Hi {name}! Let’s talk about {year}. What’s on your heart for the year ahead — and what do you love doing most right now?',{ name:name, year:jpYearC_() }))+'</div>';
  C.msgs.forEach(function(m){ h+='<div class="coMsg '+(m.role==='user'?'me':'ai')+'">'+esc(m.content).replace(/\n/g,'<br>')+'</div>'; });
  if(C.busy) h+='<div class="coMsg ai coWait" id="coachWait">…</div>';
  h+='</div>';
  if(C.err) h+='<p class="hint" id="coachErr" style="color:var(--warm)">'+esc(C.err)+'</p>';
  if(C.plan && C.plan.ready){
    h+='<div class="card coPlan" id="coachPlan"><h3 style="margin-top:0">🗓 '+esc(gpT('Your {year} plan',{ year:jpYearC_() }))+'</h3>'+
      C.plan.quarters.map(function(x){ return '<div class="coQ"><b>'+esc(jpQLabel_(x.q))+'</b><div>1. '+esc(jpLabel_(x.first)||x.first)+'</div>'+(x.second ? '<div class="pmeta">2. '+esc(jpLabel_(x.second)||x.second)+'</div>' : '')+(x.note ? '<div class="pmeta">'+esc(x.note)+'</div>' : '')+'</div>'; }).join('')+
      (C.plan.why ? '<p class="sub">'+esc(C.plan.why)+'</p>' : '')+
      '<button class="btn" id="coachUse">'+esc(t('Use this plan'))+'</button><p class="pmeta" style="margin:6px 0 0">'+esc(t('It goes into your plan as a draft. You check it and hand it in to leadership yourself.'))+'</p></div>';
  }
  h+='<div class="coInput"><textarea id="coachIn" rows="2" maxlength="4000" placeholder="'+esc(t('Type your answer…'))+'"'+(C.busy?' disabled':'')+'></textarea>'+
    '<button class="btn" id="coachSend"'+(C.busy?' disabled':'')+'>'+esc(t('Send'))+'</button></div>'+
    '<p class="pmeta">'+esc(t('Tip: tap the box, then the microphone on your keyboard, to talk instead of typing.'))+'</p>';
  if(C.msgs.length) h+='<button class="linkbtn" id="coachReset" style="padding-left:0">'+esc(t('Start again'))+'</button>';
  return h;
}
function coachSend_(text){
  var C=coachState_(); text=String(text||'').trim();
  if(!text || C.busy) return;
  C.msgs.push({ role:'user', content:text.slice(0,4000) }); C.err=''; C.busy=true; coachKeep_();
  var id=Array.from(crypto.getRandomValues(new Uint8Array(16))).map(function(b){ return ('0'+b.toString(16)).slice(-2); }).join('');
  var my=++C.n, live=function(){ return S.coach===C && C.n===my; };
  var payload={ messages:C.msgs.slice(-40), context:coachContext_(), year:jpYearC_(), lang:(typeof LANG!=='undefined' && LANG==='km') ? 'km' : 'en' };
  var done=function(d){
    if(!live()) return; clearTimeout(C.timer); clearTimeout(C.poll); C.busy=false;
    if(d && d.ok){ C.msgs.push({ role:'assistant', content:String(d.reply||'') }); if(d.plan && d.plan.ready) C.plan=d.plan; }
    else { C.msgs.pop(); C.err=t(COACH_ERR[d && d.err] || COACH_ERR.ai_error); var el0=document.getElementById('coachIn'); if(el0 && !el0.value) S.coachLeft=text; }
    coachKeep_(); render(); coachScroll_();
  };
  var fail=function(msg){ if(!live()) return; done({ ok:false, err:msg||'slow' }); };
  C.timer=setTimeout(function(){ fail('slow'); }, S.coachWait || COACH_WAIT);
  var poll=function(){ if(!live()) return;
    run('voiceResult',[S.auth.user,S.auth.pin,id], function(d){ if(!live()) return;
      if(d && d.ok && d.pending){ C.poll=setTimeout(poll, S.coachPollMs || COACH_POLL_MS); return; }
      done(d); }, function(){ if(live()) C.poll=setTimeout(poll, (S.coachPollMs || COACH_POLL_MS)*2); }); };
  fetch('/.netlify/functions/voice-background', { method:'POST', headers:{ 'Content-Type':'application/json' },
    body:JSON.stringify({ kind:'coach', user:S.auth.user, pin:S.auth.pin, id:id, payload:payload }) })
    .then(function(r){ if(!live()) return;
      if(r.status===202 || r.ok) C.poll=setTimeout(poll, S.coachPollMs || COACH_POLL_MS);
      else run('coachTurn',[S.auth.user,S.auth.pin,payload], done, function(){ fail('slow'); }); },   // no background door here: ask directly
      function(){ fail('slow'); });
  render(); coachScroll_();
}
function coachScroll_(){ var el=document.getElementById('coachIn'); if(el) el.scrollIntoView({ block:'end' }); }
/* "Use this plan": into the person's own draft, only picks the app knows; never handed in */
function coachUse_(){
  var C=S.coach; if(!C || !C.plan || !C.plan.ready) return;
  var ok={}; jpSeats_(S.me.campus).forEach(function(x){ ok[x.key]=1; }); JP_SPECIAL_C.forEach(function(x){ ok[x[0]]=1; });
  var apply=function(){
    var D=S.jp.draft; if(!D) return;
    C.plan.quarters.forEach(function(x){ var q=D.q[String(x.q)]=D.q[String(x.q)]||jpEmptyQ_();
      if(ok[x.first]) q.a=x.first; q.b=(ok[x.second] && x.second!==x.first) ? x.second : ''; if(x.note) q.note=x.note; });
    if(C.plan.why) D.why=C.plan.why;
    jpSave_(false, function(){ showMsg(t('It’s in your plan — check it, then hand it in.')); S.view='jobs'; S.jp.tab='plan'; S.jp.edit=true; S.jp.step=5; });
  };
  if(S.jp.draft) apply();
  else run('jobPlanGet',[S.auth.user,S.auth.pin,jpYearC_()], function(d){ if(d && d.ok){ jpPut_(d); apply(); } else showMsg(t('Could not save — check your connection and try again.')); },
    function(){ showMsg(t('Could not save — check your connection and try again.')); });
}
function bindCoach_(){
  document.querySelectorAll('[data-coachgo]').forEach(function(b){ b.onclick=function(){ gpTap(); coachOpen_(); }; });
  if(S.view!=='coach') return;
  var on=function(id, fn){ var el=document.getElementById(id); if(el) el.onclick=fn; };
  on('coachBack', function(){ S.view='jobs'; render(); window.scrollTo(0,0); });
  var inp=document.getElementById('coachIn');
  if(inp && S.coachLeft){ inp.value=S.coachLeft; S.coachLeft=''; }
  if(inp) inp.onkeydown=function(e){ if(e.key==='Enter' && !e.shiftKey){ e.preventDefault(); coachSend_(inp.value); } };
  on('coachSend', function(){ coachSend_(inp ? inp.value : ''); });
  on('coachUse', coachUse_);
  on('coachReset', function(){ if(!gpAsk_(t('Start the conversation again?'))) return; var C=coachState_(); C.n++; C.msgs=[]; C.plan=null; C.busy=false; C.err=''; coachKeep_(); render(); });
}
