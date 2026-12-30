/* ==================== Performance improvement plans (Nov 2026, Uriah) ====================
   "When people we're mentoring are having an issue, we can put them on a PIP where we don't see improvement,
   and then they can kind of evaluate that improvement, and … understand that if they don't improve, that then
   they have to go home." A plan is made by the person's mentor (or HR / an admin) from Mentorship, shared with
   the person, read and acknowledged by them, rated by them goal by goal, checked in on by its leaders on a
   rhythm, and closed: improved, extended, or not improved — they go home.
   Server: api.js "Performance improvement plans" (pipList / pipSave / pipShare / pipAck / pipSelf / pipCheckin /
   pipClose / pipDelete). The boot carries only a glance (S.pipGlance: my own open plan, how many I lead); the
   list loads when Mentorship or a plan is opened and there is something to show (pipNeedLoad_).
   Who sees a plan: the person (once shared), its maker, their current approved mentor, HR and admins.
   BEFORE a plan (Dec 2026, Andrew): the mentor writes what they see (only they read it), and if it's bigger they bring it to
   leadership, who talk about it in their meeting (pipAgendaHtml_, on the Agenda) and decide together: an improvement plan — the
   mentor then writes it — or keep walking with them. Server: pipCare. The person is never sent any of it. */

var PIP_RATE = [['met','Met'],['progress','Making progress'],['not','Not yet']];
var PIP_RATE_EMO = { met:'✅', progress:'🌱', not:'⏳' };

function pipOn_(){ return !!(S.me && S.auth && S.auth.user && !S.guest && !S.student && !S.board && !S.demo); }
function pipHr_(){ return !!(S.me && (S.me.isAdmin || (S.me.hrTeam!==undefined ? S.me.hrTeam : S.me.hr))); }   // the HR team itself: Campus Leadership has HR's pages but the plans' own rule (pipClFor_)
/* Campus Leadership on the person's own campus: the Campus Directors, and the director of the person's department
   (the server's pipClOf_). */
function pipClFor_(r){ return !!(S.me && r && r.id!==S.me.id && S.me.dept===BL_DEPT && r.campus===S.me.campus && (S.me.ministry==='Campus Director' || (!!r.dept && S.me.ministry===r.dept))); }
/* Whom I may start a plan for, beyond my own mentees (HR and admins anyone on staff). */
function pipStartable_(){ return (S.roster||[]).filter(function(r){ return r.id!==S.me.id && (pipHr_() || pipClFor_(r)); }); }
/* Load the full list only when the glance says there is something, or someone may start one here. */
function pipNeedLoad_(){
  if(!pipOn_() || S.pips || S.pipLoading || S.pipErr) return false;
  if(S.view==='pip') return true;
  var g=S.pipGlance||{};
  return !!(g.mine || g.led || g.care);
}
function pipLoad_(){
  if(!pipOn_() || S.pipLoading) return;
  S.pipLoading=true; S.pipErr='';
  run('pipList',[S.auth.user,S.auth.pin],function(d){ S.pipLoading=false; if(d && d.ok) pipTake_(d); else S.pipErr=(d && d.err)||'error'; render(); },
    function(e){ S.pipLoading=false; S.pipErr=String(e && e.message || e || 'error'); render(); });
}
function pipTake_(d){ S.pips=d; S.pipsAt=Date.now(); if(d.glance) S.pipGlance=d.glance; }
function pipAll_(){ var P=S.pips||{}; return (P.mine||[]).concat(P.lead||[]); }
function pipById_(id){ return pipAll_().filter(function(p){ return p.id===id; })[0] || null; }
function pipIsOpen_(p){ return p && (p.status==='draft' || p.status==='active' || p.status==='extended'); }
function pipLive_(p){ return p && (p.status==='active' || p.status==='extended'); }
function pipToday_(){ return (S.pips && S.pips.today) || todayStr(); }
function pipDaysTo_(iso){ var a=new Date(pipToday_()+'T00:00:00Z'), b=new Date(String(iso)+'T00:00:00Z'); return Math.round((b-a)/86400000); }
function pipAddDays_(iso, n){ var d=new Date(String(iso)+'T00:00:00Z'); d.setUTCDate(d.getUTCDate()+n); return d.toISOString().slice(0,10); }
function pipDate_(iso){
  if(!/^\d{4}-\d{2}-\d{2}$/.test(String(iso||''))) return '';
  var d=new Date(iso+'T00:00:00');
  try { return d.toLocaleDateString(LANG==='km' ? 'km-KH' : 'en-GB', { day:'numeric', month:'short', year:'numeric' }); } catch(e){ return iso; }
}
function pipStatusText_(p){
  return { draft:t('Draft — not shared yet'), active:t('Active'), extended:t('Extended'), improved:t('Improved — closed'), ended:t('Not improved — ended') }[p.status] || p.status;
}
function pipStatusHtml_(p){ return '<span class="pipStatus s-'+esc(p.status)+'">'+esc(pipStatusText_(p))+'</span>'; }
function pipLeftText_(p){
  if(!pipIsOpen_(p)) return '';
  var n=pipDaysTo_(p.end);
  return n>1 ? gpT('{n} days left',{n:n}) : n===1 ? t('1 day left') : n===0 ? t('Ends today') : t('The end date has passed');
}
function pipEveryText_(e){ return e==='2weeks' ? t('Check-ins every two weeks') : t('Check-ins every week'); }
function pipConsequence_(p){
  return p.consequence || gpT('If these goals are not met by {date}, your time on staff at YWAM GP will end and you will go home. We want you to succeed, and we will walk with you through this.',{date:pipDate_(p.end)});
}
function pipRateText_(r){ for(var i=0;i<PIP_RATE.length;i++) if(PIP_RATE[i][0]===r) return t(PIP_RATE[i][1]); return ''; }
function pipRateHtml_(r){ return r ? '<span class="pipRate r-'+esc(r)+'">'+PIP_RATE_EMO[r]+' '+esc(pipRateText_(r))+'</span>' : '<span class="pipRate none">—</span>'; }
function pipLastLead_(p, gid){ var c=(p.checkins||[]).slice().sort(function(a,b){ return a.date<b.date?1:-1; }); for(var i=0;i<c.length;i++) if(c[i].ratings && c[i].ratings[gid]) return c[i].ratings[gid]; return ''; }

/* ---------- ways in ---------- */
function pipOpen_(id){ S.view='pip'; S.pipId=id; S.pipForm=null; S.pipCk=null; S.pipCloseKind=''; S.mentee=null; render(); window.scrollTo(0,0); }
function pipStart_(staffId){
  S.view='pip'; S.pipId=null; S.pipCk=null; S.pipCloseKind='';
  S.pipForm={ staffId:staffId, concern:'', goals:[{text:'',measure:'',support:''}], days:60, end:pipAddDays_(pipToday_(), 60), every:'week', consequence:'' };
  render(); window.scrollTo(0,0);
}
function pipEdit_(p){
  S.pipForm={ id:p.id, staffId:p.staffId, concern:p.concern, goals:p.goals.map(function(g){ return {id:g.id, text:g.text, measure:g.measure, support:g.support}; }),
    days:0, start:p.start, end:p.end, every:p.every, consequence:p.consequence||'' };
  render(); window.scrollTo(0,0);
}

/* ---------- before a plan: the mentor, then leadership ---------- */
var PC_TX={
  h:{en:'Is something not going well?',km:'តើមានអ្វីមួយមិនដំណើរការល្អមែនទេ?'},
  s1:{en:'You and them',km:'អ្នក និងពួកគេ'}, s2:{en:'Leadership talks',km:'ក្រុមដឹកនាំពិភាក្សា'}, s3:{en:'Improvement plan',km:'ផែនការកែលម្អ'},
  start:{en:'Start small: write down what you see and talk with {name} about it. Only you can read this.',km:'ចាប់ផ្តើមតូចៗ៖ សរសេរអ្វីដែលអ្នកឃើញ ហើយនិយាយជាមួយ {name}។ មានតែអ្នកទេដែលអាចអានបាន។'},
  write:{en:'Write what you see',km:'សរសេរអ្វីដែលអ្នកឃើញ'}, ph:{en:'What happened, and when? Keep to what you saw.',km:'តើមានអ្វីកើតឡើង ហើយនៅពេលណា? សរសេរតែអ្វីដែលអ្នកបានឃើញ។'},
  how:{en:'How big is it?',km:'តើវាធំប៉ុនណា?'},
  told:{en:'I have talked with them about it',km:'ខ្ញុំបាននិយាយជាមួយពួកគេរួចហើយ'}, again:{en:'It is still happening after we talked',km:'វានៅតែកើតឡើង បន្ទាប់ពីយើងបាននិយាយគ្នា'}, others:{en:'It is affecting the team or the ministry',km:'វាប៉ះពាល់ដល់ក្រុម ឬការបម្រើ'},
  big:{en:'This looks like a bigger issue. It’s time to bring it to leadership.',km:'នេះហាក់ដូចជាបញ្ហាធំជាងនេះ។ ដល់ពេលនាំវាទៅក្រុមដឹកនាំហើយ។'},
  talkFirst:{en:'Talk with them about it first, if you can.',km:'សូមនិយាយជាមួយពួកគេជាមុនសិន ប្រសិនបើអាច។'},
  small:{en:'Keep walking with them for now. If it doesn’t change, bring it to leadership.',km:'សូមបន្តដើរជាមួយពួកគេសិន។ ប្រសិនបើគ្មានការផ្លាស់ប្តូរ សូមនាំវាទៅក្រុមដឹកនាំ។'},
  add:{en:'Add a note',km:'បន្ថែមកំណត់ចំណាំ'}, save:{en:'Save',km:'រក្សាទុក'}, cancel:{en:'Cancel',km:'បោះបង់'}, up:{en:'Bring it to leadership',km:'នាំវាទៅក្រុមដឹកនាំ'}, better:{en:'It’s better now',km:'ឥឡូវនេះល្អជាងមុនហើយ'},
  upQ:{en:'Put this on the leadership meeting’s agenda? The leadership team will read your notes. {name} won’t see it.',km:'ដាក់វាក្នុងរបៀបវារៈប្រជុំរបស់ក្រុមដឹកនាំមែនទេ? ក្រុមដឹកនាំនឹងអានកំណត់ចំណាំរបស់អ្នក។ {name} នឹងមិនឃើញវាទេ។'},
  betterQ:{en:'Close this? Your notes go away.',km:'បិទរឿងនេះមែនទេ? កំណត់ចំណាំរបស់អ្នកនឹងបាត់។'},
  isUp:{en:'On the leadership meeting’s agenda. They will talk about it together and you’ll hear what they decide.',km:'វាស្ថិតក្នុងរបៀបវារៈប្រជុំរបស់ក្រុមដឹកនាំ។ ពួកគេនឹងពិភាក្សាជាមួយគ្នា ហើយអ្នកនឹងដឹងពីអ្វីដែលពួកគេសម្រេច។'},
  down:{en:'Take it back',km:'យកវាមកវិញ'}, yes:{en:'Leadership agreed: it’s time for an improvement plan. Write it with care, then share it with {name}.',km:'ក្រុមដឹកនាំយល់ព្រម៖ ដល់ពេលធ្វើផែនការកែលម្អហើយ។ សូមសរសេរវាដោយយកចិត្តទុកដាក់ រួចចែករំលែកជាមួយ {name}។'},
  back:{en:'Leadership talked about it: keep walking with them for now.',km:'ក្រុមដឹកនាំបានពិភាក្សា៖ សូមបន្តដើរជាមួយពួកគេសិន។'},
  safe:{en:'If someone may be in danger, don’t wait for a meeting: Team → Advisory Board → Raise a concern.',km:'ប្រសិនបើនរណាម្នាក់អាចមានគ្រោះថ្នាក់ កុំរង់ចាំការប្រជុំ៖ ក្រុម → ក្រុមប្រឹក្សាយោបល់ → រាយការណ៍ពីកង្វល់។'},
  direct:{en:'Start a plan now',km:'ចាប់ផ្តើមផែនការឥឡូវនេះ'},
  agH:{en:'Staff to talk about',km:'បុគ្គលិកដែលត្រូវពិភាក្សា'}, agS:{en:'Only the leadership team sees this. It isn’t kept in the meeting’s record.',km:'មានតែក្រុមដឹកនាំទេដែលឃើញ។ វាមិនត្រូវបានរក្សាទុកក្នុងកំណត់ត្រាប្រជុំទេ។'},
  by:{en:'Brought by {name}, their mentor',km:'លើកឡើងដោយ {name} ដែលជាអ្នកណែនាំ'}, dec:{en:'What did we decide? {name} reads this.',km:'តើយើងបានសម្រេចអ្វី? {name} នឹងអានវា។'},
  dPlan:{en:'Start an improvement plan',km:'ចាប់ផ្តើមផែនការកែលម្អ'}, dMen:{en:'Keep walking with them',km:'បន្តដើរជាមួយពួកគេ'}, dWait:{en:'Not ready? Leave it here and it stays for the next meeting.',km:'មិនទាន់រួចរាល់? ទុកវានៅទីនេះ ហើយវានឹងនៅសម្រាប់ការប្រជុំលើកក្រោយ។'},
  fees:{en:'Behind on staff fees',km:'យឺតយ៉ាវក្នុងការបង់ថ្លៃបុគ្គលិក'}, feesS:{en:'More than 90 days late, from the finance office’s report of {d}.',km:'យឺតជាង ៩០ ថ្ងៃ តាមរបាយការណ៍របស់ការិយាល័យហិរញ្ញវត្ថុ ថ្ងៃ {d}។'}, owes:{en:'Owes ${t} · ${o} is over 90 days late',km:'ជំពាក់ ${t} · ${o} យឺតជាង ៩០ ថ្ងៃ'},
  feeQ:{en:'What did we decide? (a payment plan, who talks with them)',km:'តើយើងបានសម្រេចអ្វី? (ផែនការបង់ប្រាក់ និងអ្នកណានិយាយជាមួយពួកគេ)'}, feeOk:{en:'Talked about it',km:'បានពិភាក្សាហើយ'}, feeBack:{en:'They come back in 4 weeks if it is still owed.',km:'ពួកគេនឹងបង្ហាញម្តងទៀតក្នុងរយៈពេល ៤ សប្តាហ៍ ប្រសិនបើនៅតែជំពាក់។'},
  feeLast:{en:'Last time',km:'លើកមុន'}, near:{en:'Getting close: 2 to 3 months late',km:'ជិតដល់៖ យឺត ២ ទៅ ៣ ខែ'}, nearO:{en:'owes ${t}',km:'ជំពាក់ ${t}'},
  dOk:{en:'Decided. Their mentor has been told.',km:'បានសម្រេចហើយ។ អ្នកណែនាំរបស់ពួកគេត្រូវបានជូនដំណឹង។'}, lately:{en:'Decided lately',km:'បានសម្រេចថ្មីៗ'},
  bellYes:{en:'Leadership agreed to an improvement plan for {name}. You can write it now.',km:'ក្រុមដឹកនាំបានយល់ព្រមលើផែនការកែលម្អសម្រាប់ {name}។ អ្នកអាចសរសេរវាឥឡូវនេះ។'}, bellBack:{en:'Leadership talked about {name}. Read what they decided.',km:'ក្រុមដឹកនាំបានពិភាក្សាអំពី {name}។ សូមអានអ្វីដែលពួកគេសម្រេច។'},
  signQ:{en:'Type your full name to sign',km:'វាយឈ្មោះពេញរបស់អ្នក ដើម្បីចុះហត្ថលេខា'}, sign:{en:'I’ve read it and I understand. Sign',km:'ខ្ញុំបានអាន ហើយយល់។ ចុះហត្ថលេខា'}, signed:{en:'Signed',km:'បានចុះហត្ថលេខា'}, signNo:{en:'Type your name to sign it.',km:'សូមវាយឈ្មោះរបស់អ្នក ដើម្បីចុះហត្ថលេខា។'},
  notSigned:{en:'{name} hasn’t signed it yet.',km:'{name} មិនទាន់បានចុះហត្ថលេខានៅឡើយទេ។'}, waitSign:{en:'waiting for {name} to sign',km:'កំពុងរង់ចាំ {name} ចុះហត្ថលេខា'},
  ask:{en:'Bring it to leadership first.',km:'សូមនាំវាទៅក្រុមដឹកនាំជាមុនសិន។'}, gone:{en:'Someone has already changed this. Open it again.',km:'មានគេបានកែវារួចហើយ។ សូមបើកម្តងទៀត។'}, empty:{en:'Write what you see first.',km:'សូមសរសេរអ្វីដែលអ្នកឃើញជាមុនសិន។'}
};
function pc_(k, v){ var x=PC_TX[k]||{}, s=(LANG==='km' && x.km) || x.en || k; if(v) Object.keys(v).forEach(function(i){ s=s.split('{'+i+'}').join(v[i]); }); return s; }
function pcT_(){ return S.pipCare || (S.pipCare={ add:'', text:'', dec:{}, open:{} }); }
function pcRows_(){ return (S.pips && S.pips.care) || []; }
function pcFirst_(n){ return String(n||'').split(' ')[0]; }
function pcSteps_(n){ return '<ol class="pcSteps">'+['s1','s2','s3'].map(function(k, i){ return '<li class="'+(i+1<n ? 'done' : i+1===n ? 'now' : '')+'"'+(i+1===n ? ' aria-current="step"' : '')+'><i>'+(i+1<n ? '✓' : i+1)+'</i>'+esc(pc_(k))+'</li>'; }).join('')+'</ol>'; }
function pcNotes_(c){ return '<div class="pcNotes">'+c.notes.map(function(n){ return '<div class="pcNote"><small>'+esc(pipDate_(String(n.at).slice(0,10)))+(n.byName && n.byName!==S.me.name ? ' · '+esc(n.byName) : '')+'</small><p class="pipText">'+esc(n.text)+'</p></div>'; }).join('')+'</div>'; }
function pcDecided_(c){ return c.decision && c.decision.note ? '<div class="pcDec"><small>'+esc(c.decision.byName)+' · '+esc(pipDate_(String(c.decision.at).slice(0,10)))+'</small><p class="pipText">'+esc(c.decision.note)+'</p></div>' : ''; }
function pcAddHtml_(m){ var T=pcT_(); return '<textarea class="pipIn" id="pcText" rows="3" maxlength="1500" placeholder="'+esc(pc_('ph'))+'" aria-label="'+esc(pc_('write'))+'">'+esc(T.text)+'</textarea><div class="pipActs"><button class="btn" data-pc="save|'+esc(m.id)+'">'+esc(pc_('save'))+'</button><button class="btn ghost" data-pc="cancel|">'+esc(pc_('cancel'))+'</button></div>'; }
/* A mentee's page (Mentorship → a person): their plan, or where it stands before one. */
function pipMenteeCardHtml_(m){
  if(!pipOn_() || !m) return '';
  var first=pcFirst_(m.name), T=pcT_(), adding=T.add===m.id;
  var open=pipAll_().filter(function(p){ return p.staffId===m.id && pipIsOpen_(p); })[0];
  var past=pipAll_().filter(function(p){ return p.staffId===m.id && !pipIsOpen_(p); });
  var c=pcRows_().filter(function(x){ return x.staffId===m.id && x.iMentor; })[0];
  var h='<div class="card pipCard" id="pipMentee" data-pcst="'+(open ? 'open' : c ? c.status : 'none')+'"><div class="pipHead">'+(open ? '📋 '+esc(t('Performance improvement plan')) : '💬 '+esc(pc_('h')))+'</div>';
  if(!S.pips && (S.pipLoading || pipNeedLoad_())) h+='<p class="sub" style="margin:6px 0">'+esc(t('Loading…'))+'</p>';
  else if(open){
    h+='<div class="pipLine">'+pipStatusHtml_(open)+' <span class="pmeta">'+esc(pipDate_(open.start))+' → '+esc(pipDate_(open.end))+(pipLeftText_(open)?' · '+esc(pipLeftText_(open)):'')+(pipLive_(open) && !open.ack ? ' · '+esc(pc_('waitSign',{ name:first })) : '')+'</span></div>'+
      '<button class="btn" style="margin:8px 0 0" data-gopip="'+esc(open.id)+'">'+esc(t('Open'))+'</button>';
  } else {
    h+=pcSteps_(!c ? 1 : c.status==='up' ? 2 : c.status==='plan' ? 3 : 1);
    if(!c) h+='<p class="sub pcSay">'+esc(pc_('start',{ name:first }))+'</p>'+(adding ? pcAddHtml_(m) : '<button class="btn ghost" id="pcOpen" data-pc="add|'+esc(m.id)+'">✏️ '+esc(pc_('write'))+'</button>');
    else if(c.status==='plan') h+='<p class="sub pcSay">'+esc(pc_('yes',{ name:first }))+'</p>'+pcDecided_(c)+'<button class="btn" style="margin:0" id="pipStartMentee" data-pipstart="'+esc(m.id)+'">📋 '+esc(gpT('Start a plan for {name}',{name:first}))+'</button>';
    else if(c.status==='up') h+='<p class="sub pcSay">⏳ '+esc(pc_('isUp'))+'</p>'+pcNotes_(c)+(adding ? pcAddHtml_(m) : '<div class="pcLinks"><button class="linkbtn inline" data-pc="add|'+esc(m.id)+'">＋ '+esc(pc_('add'))+'</button><button class="linkbtn inline" data-pc="down|'+esc(c.id)+'">'+esc(pc_('down'))+'</button></div>');
    else { var g=c.signs, big=g.told && (g.again || g.others);
      h+=(c.status==='back' ? '<p class="sub pcSay"><b>'+esc(pc_('back'))+'</b></p>'+pcDecided_(c) : '')+pcNotes_(c)+
        (adding ? pcAddHtml_(m) : '<button class="linkbtn inline" data-pc="add|'+esc(m.id)+'">＋ '+esc(pc_('add'))+'</button>')+
        '<div class="pipK pcHow">'+esc(pc_('how'))+'</div>'+['told','again','others'].map(function(k){ return '<label class="pcTick"><input type="checkbox" data-pcsign="'+esc(m.id)+'|'+k+'"'+(g[k]?' checked':'')+'><span>'+esc(pc_(k))+'</span></label>'; }).join('')+
        '<p class="pcHint'+(big?' big':'')+'" id="pcHint">'+(big ? '⬆️ ' : '')+esc(pc_(big ? 'big' : (g.again || g.others) ? 'talkFirst' : 'small'))+'</p>'+
        '<div class="pipActs"><button class="btn'+(big?'':' ghost')+'" data-pc="up|'+esc(c.id)+'">⬆️ '+esc(pc_('up'))+'</button><button class="btn ghost" data-pc="close|'+esc(c.id)+'">🌱 '+esc(pc_('better'))+'</button></div>'; }
    h+='<p class="pcSafe">'+esc(pc_('safe'))+'</p>';
    if((!c || c.status!=='plan') && pipStartable_().some(function(r){ return r.id===m.id; })) h+='<button class="linkbtn inline" data-pipstart="'+esc(m.id)+'">📋 '+esc(pc_('direct'))+'</button>';
  }
  if(past.length) h+='<div class="pipPast">'+past.map(function(p){ return '<button class="linkbtn inline" data-gopip="'+esc(p.id)+'">'+esc(pipDate_(p.start))+' · '+esc(pipStatusText_(p))+'</button>'; }).join('')+'</div>';
  return h+'</div>';
}
/* " · 🔒 1" after the agenda's count: staff waiting to be talked about */
function pcUpSay_(){ if(!S.me || (typeof brOn_==='function' && brOn_())) return ''; var n=S.pips ? pcRows_().filter(function(c){ return c.canDecide && c.person.campus===S.me.campus; }).length+pcFees_().due.length : ((S.pipGlance||{}).up||0)+((S.pipGlance||{}).debt||0); return n ? ' · 🔒 '+n : ''; }
/* staff fees more than 90 days late (debtTalk_ in api.js) */
function pcFees_(){ var d=(S.pips && S.pips.debt)||{}; return { asOf:d.asOf||'', due:d.due||[], near:d.near||[], done:d.done||[] }; }
function pcFeesHtml_(){
  var D=pcFees_(), T=pcT_(), m=function(n){ return Number(n||0).toLocaleString('en-US'); }; if(!D.due.length && !D.near.length && !D.done.length) return '';
  var last=function(r){ return r.last ? '<div class="pcDec"><small>'+esc(pc_('feeLast'))+' · '+esc(pipDate_(String(r.last.at).slice(0,10)))+(r.last.byName ? ' · '+esc(r.last.byName) : '')+' · $'+m(r.last.amt)+'</small>'+(r.last.note ? '<p class="pipText">'+esc(r.last.note)+'</p>' : '')+'</div>' : ''; };
  return '<div id="pcFees"><div class="lbListH">💵 '+esc(pc_('fees'))+'</div>'+
    (D.due.length ? '<p class="hint" style="margin:0 0 8px">'+esc(pc_('feesS',{ d:pipDate_(D.asOf)||'—' }))+'</p><div class="card pcAg">'+D.due.map(function(r){ var k='$'+r.key, on=!!T.open[k];
      return '<div class="pcRow" data-pcfee="'+esc(r.key)+'"><button class="pipRow" data-pc="open|'+esc(k)+'" aria-expanded="'+on+'">'+avatarHtml({ id:r.id, name:r.name, photo:r.photo },'sm')+'<span class="rowName"><strong>'+esc(r.name)+'</strong><div class="pmeta">'+esc(pc_('owes',{ t:m(r.tot), o:m(r.old) }))+'</div></span><span class="ooChev">'+(on?'▾':'›')+'</span></button>'+
        (on ? last(r)+'<label class="pipK" for="pcFee_'+esc(r.key)+'">'+esc(pc_('feeQ'))+'</label><textarea class="pipIn" id="pcFee_'+esc(r.key)+'" data-pcdec="'+esc(k)+'" rows="2" maxlength="600">'+esc(T.dec[k]||'')+'</textarea><div class="pipActs"><button class="btn" data-pc="fee|'+esc(k)+'">✓ '+esc(pc_('feeOk'))+'</button></div><p class="hint" style="margin:0 0 8px">'+esc(pc_('feeBack'))+'</p>' : '')+'</div>'; }).join('')+'</div>' : '')+
    [['near',D.near],['feeOk',D.done]].map(function(g){ return g[1].length ? '<details class="lkOld"><summary>'+esc(pc_(g[0]))+' · '+g[1].length+'</summary>'+g[1].map(function(r){ return '<div class="lkOldR"><span><b>'+esc(r.name)+'</b><small>'+esc(pc_('nearO',{ t:m(r.tot) }))+(g[0]==='feeOk' && r.last && r.last.note ? ' — '+esc(r.last.note) : '')+'</small></span></div>'; }).join('')+'</details>' : ''; }).join('')+'</div>';
}
/* On leadership's agenda, under the list: the staff their mentors have brought. Never in the Advisory Board's room. */
function pipAgendaHtml_(){
  if(!pipOn_() || !S.me || (S.me.dept!==BL_DEPT && !S.me.isAdmin) || (typeof brOn_==='function' && brOn_())) return '';
  if(!S.pipLoading && !S.pipErr && (!S.pips || Date.now()-(S.pipsAt||0)>120000)) setTimeout(function(){ if(!S.pipLoading && document.getElementById('lkAgenda')) pipLoad_(); }, 0);
  var T=pcT_(), here=pcRows_().filter(function(c){ return c.person.campus===S.me.campus; }), up=here.filter(function(c){ return c.canDecide; }), old=here.filter(function(c){ return !c.canDecide && c.decision && !c.iMentor; }), fee=pcFeesHtml_();
  if(!up.length && !old.length && !fee) return '';
  var n=up.length+pcFees_().due.length;
  return '<section id="pcAgenda"><h3>🔒 '+esc(pc_('agH'))+(n ? ' <small>· '+n+'</small>' : '')+'</h3><p class="hint" style="margin:0 0 8px">'+esc(pc_('agS'))+'</p>'+
    (up.length ? '<div class="card pcAg">'+up.map(function(c){ var on=!!T.open[c.id], men=pcFirst_(c.byName), sg=['told','again','others'].filter(function(k){ return c.signs[k]; });
      return '<div class="pcRow" data-pcrow="'+esc(c.id)+'"><button class="pipRow" data-pc="open|'+esc(c.id)+'" aria-expanded="'+on+'">'+avatarHtml(c.person,'sm')+'<span class="rowName"><strong>'+esc(c.person.name)+'</strong><div class="pmeta">'+esc(pc_('by',{ name:c.byName }))+'</div></span><span class="ooChev">'+(on?'▾':'›')+'</span></button>'+
        (on ? pcNotes_(c)+(sg.length ? '<ul class="pcSigns">'+sg.map(function(k){ return '<li>✓ '+esc(pc_(k))+'</li>'; }).join('')+'</ul>' : '')+
          '<label class="pipK" for="pcDec_'+esc(c.id)+'">'+esc(pc_('dec',{ name:men }))+'</label><textarea class="pipIn" id="pcDec_'+esc(c.id)+'" data-pcdec="'+esc(c.id)+'" rows="2" maxlength="1000">'+esc(T.dec[c.id]||'')+'</textarea>'+
          '<div class="pipActs"><button class="btn" data-pc="plan|'+esc(c.id)+'">📋 '+esc(pc_('dPlan'))+'</button><button class="btn ghost" data-pc="mentor|'+esc(c.id)+'">🤝 '+esc(pc_('dMen'))+'</button></div><p class="hint" style="margin:0 0 8px">'+esc(pc_('dWait'))+'</p>' : '')+'</div>'; }).join('')+'</div>' : '')+
    (old.length ? '<details class="lkOld"><summary>✓ '+esc(pc_('lately'))+' · '+old.length+'</summary>'+old.map(function(c){ return '<div class="lkOldR"><span><b>'+esc(c.person.name)+'</b><small>'+esc(pc_(c.decision.kind==='plan' ? 's3' : 'dMen'))+(c.decision.note ? ' — '+esc(c.decision.note) : '')+'</small></span></div>'; }).join('')+'</details>' : '')+fee+'</section>';
}
function bindPipCare_(){
  var T=pcT_(), ta=document.getElementById('pcText'); if(ta) ta.oninput=function(){ T.text=ta.value; };
  document.querySelectorAll('[data-pcdec]').forEach(function(i){ i.oninput=function(){ T.dec[i.getAttribute('data-pcdec')]=i.value; }; });
  document.querySelectorAll('[data-pcsign]').forEach(function(i){ i.onchange=function(){ var a=i.getAttribute('data-pcsign').split('|'), g={}; document.querySelectorAll('[data-pcsign]').forEach(function(q){ if(q.checked) g[q.getAttribute('data-pcsign').split('|')[1]]=true; });
    pipCall_('pipCare', ['note', { staffId:a[0], signs:g }]); }; });
  document.querySelectorAll('[data-pc]').forEach(function(b){ b.onclick=function(){
    var a=b.getAttribute('data-pc').split('|'), op=a[0], id=a[1], c=pcRows_().filter(function(x){ return x.id===id; })[0]; gpTap();
    if(op==='add'){ T.add=id; T.text=''; render(); var i=document.getElementById('pcText'); if(i) i.focus(); return; }
    if(op==='cancel'){ T.add=''; T.text=''; return render(); }
    if(op==='open'){ T.open[id]=!T.open[id]; return render(); }
    if(op==='save'){ if(!T.text.trim()) return showMsg(pc_('empty')); return pipCall_('pipCare', ['note', { staffId:id, text:T.text }], function(){ T.add=''; T.text=''; }); }
    if(op==='fee') return pipCall_('debtTalked', [id.slice(1), T.dec[id]||''], function(){ delete T.dec[id]; delete T.open[id]; });
    if(op==='plan' || op==='mentor') return pipCall_('pipCare', ['decide', { id:id, kind:op, note:T.dec[id]||'' }], function(){ delete T.dec[id]; showMsg(pc_('dOk')); });
    if(op==='up' && !gpAsk_(pc_('upQ',{ name:pcFirst_(c && c.person.name) }))) return;
    if(op==='close' && !gpAsk_(pc_('betterQ'))) return;
    pipCall_('pipCare', [op, { id:id }]);
  }; });
}

/* The Mentorship page: my own plan on top; the plans I lead below. */
function pipMineTopHtml_(){
  if(!pipOn_()) return '';
  var g=S.pipGlance||{}, p=(S.pips && (S.pips.mine||[]).filter(pipLive_)[0]) || null;
  if(!p && !g.mine) return '';
  var id=p ? p.id : g.mine.id, acked=p ? !!p.ack : g.mine.acked, end=p ? p.end : g.mine.end;
  return '<div class="card pipCard pipMine" id="pipMineTop"><div class="pipHead">📋 '+esc(t('Your improvement plan'))+'</div>'+
    '<p class="sub" style="margin:4px 0 8px">'+esc(acked ? gpT('It runs until {date}. Rate your own progress as you go.',{date:pipDate_(end)}) : t('Please read it and let your leader know you understand it.'))+'</p>'+
    '<button class="btn" style="margin:0" data-gopip="'+esc(id)+'">'+esc(t('Open my plan'))+'</button></div>';
}
function pipLeadListHtml_(){
  if(!pipOn_()) return '';
  var g=S.pipGlance||{}, starts=pipStartable_(), hr=starts.length>0;
  if(!g.led && !hr && !(S.pips && (S.pips.lead||[]).length)) return '';
  var lead=(S.pips && S.pips.lead) || [];
  var open=lead.filter(pipIsOpen_), closed=lead.filter(function(p){ return !pipIsOpen_(p); });
  var h='<h3>📋 '+esc(t('Improvement plans you lead'))+(open.length?' <small>· '+open.length+'</small>':'')+'</h3><div class="card" id="pipLead">';
  if(S.pipLoading && !S.pips) h+='<p class="sub" style="margin:6px 0">'+esc(t('Loading…'))+'</p>';
  else if(S.pipErr && !S.pips) h+='<p class="sub" style="margin:6px 0">'+esc(S.pipErr)+'</p><button class="btn ghost" style="margin:0" id="pipRetry">'+esc(t('Try again'))+'</button>';
  else if(!open.length) h+='<p class="sub" style="margin:4px 0">'+esc(t('No open plans. Start one from the page of someone you mentor.'))+'</p>';
  open.forEach(function(p){ h+=pipRowHtml_(p); });
  if(closed.length) h+='<details class="pipFold"><summary>'+esc(gpT('Closed plans · {n}',{n:closed.length}))+'</summary>'+closed.map(pipRowHtml_).join('')+'</details>';
  if(hr){
    var people=starts.slice().sort(function(a,b){ return String(a.name).localeCompare(String(b.name)); })
      .map(function(r){ return { id:r.id, name:r.name, sub:t(r.ministry||r.dept||''), first:r.campus===S.me.campus, group:'' }; });
    h+='<details class="pipFold" id="pipHrStart"'+(S.pipHrOpen?' open':'')+'><summary>'+esc(t('Start a plan for someone on staff'))+'</summary>'+
      ppickHtml_({ key:'pip', people:people, placeholder:t('Type a name…'), onPick:function(id){ S.pipHrOpen=false; pipStart_(id); } })+'</details>';
  }
  return h+'</div>';
}
function pipRowHtml_(p){
  return '<button class="row pipRow" data-gopip="'+esc(p.id)+'">'+avatarHtml(p.person,'sm')+
    '<span class="rowName"><strong>'+esc(p.person.name)+'</strong><div class="pmeta">'+esc(pipStatusText_(p))+' · '+esc(pipDate_(p.start))+' → '+esc(pipDate_(p.end))+(pipLeftText_(p)?' · '+esc(pipLeftText_(p)):'')+'</div></span><span class="ooChev">›</span></button>';
}

/* ---------- the bell ---------- */
function pipNotifItems_(){
  var out=[], g=S.pipGlance; if(!pipOn_() || !g) return out;
  var care=function(id, k, when){ var r=personOf(id); if(r) out.push({ when:when, text:'🤝 '+pc_(k,{ name:pcFirst_(r.name) }), actions:'<button class="linkbtn" style="width:auto;margin:0;padding:6px 10px" data-gomentorship>'+esc(t('Open'))+'</button>' }); };
  (g.agreed||[]).forEach(function(id){ care(id, 'bellYes', todayStr()); }); (g.back||[]).forEach(function(x){ care(x.id, 'bellBack', x.at); });
  if(!g.mine) return out;
  var btn='<button class="linkbtn" style="width:auto;margin:0;padding:6px 10px" data-gopip="'+esc(g.mine.id)+'">'+esc(t('Open'))+'</button>';
  if(!g.mine.acked) out.push({ when:todayStr(), text:'📋 '+t('Your improvement plan is waiting for you to read it'), actions:btn });
  else if(g.mine.selfDue) out.push({ when:todayStr(), text:'📋 '+t('Time to rate your own progress on your improvement plan'), actions:btn });
  return out;
}
function bindGoPip_(sel){
  document.querySelectorAll(sel).forEach(function(b){ b.onclick=function(){ gpTap(); S.bellOpen=false; if(typeof renderNotifPanel==='function') renderNotifPanel(); pipOpen_(b.getAttribute('data-gopip')); }; });
}

/* ---------- the plan page ---------- */
function pipPageHtml_(){
  var back='<button class="linkbtn" id="pipBack" style="text-align:left;text-decoration:none">← '+esc(t('Mentorship'))+'</button>';
  if(S.pipForm) return back+pipFormHtml_();
  var p=pipById_(S.pipId);
  if(!p){
    if(S.pipLoading || !S.pips) return back+'<div class="card"><p class="sub" style="margin:6px 0">'+esc(t('Loading…'))+'</p></div>';
    return back+'<div class="card"><p class="sub" style="margin:6px 0">'+esc(t('This plan isn’t here — it may have been removed, or it isn’t yours to see.'))+'</p></div>';
  }
  var lead=p.iLead, me=p.mine, first=String(p.person.name||'').split(' ')[0];
  var h=back+'<div class="card pipTop" id="pipTop"><div class="pcard">'+avatarHtml(p.person,'lg')+'<div><div class="pname">'+esc(me ? t('Your improvement plan') : p.person.name)+'</div>'+
    '<div class="pmeta">'+pipStatusHtml_(p)+'</div></div></div>'+
    '<div class="pipFacts"><div><b>'+esc(pipDate_(p.start))+' → '+esc(pipDate_(p.end))+'</b>'+(pipLeftText_(p)?' · <span id="pipLeft">'+esc(pipLeftText_(p))+'</span>':'')+'</div>'+
    '<div class="pmeta">'+esc(pipEveryText_(p.every))+(p.nextCheck?' · '+esc(gpT('next around {date}',{date:pipDate_(p.nextCheck)})):'')+'</div>'+
    '<div class="pmeta">'+esc(gpT('Made by {name}',{name:p.byName||'—'}))+'</div></div></div>';
  if(lead && p.status==='draft') h+='<div class="banner" id="pipDraftNote">🔒 '+esc(gpT('Only you and the other leaders can see this draft. {name} sees it once you share it.',{name:first}))+'</div>';
  if(me) h+='<p class="sub pipKind">'+esc(t('This plan is here to help you grow. Read it slowly, ask about anything that isn’t clear, and rate your own progress as you go.'))+'</p>';

  h+='<h3>'+esc(t('What isn’t working'))+'</h3><div class="card"><p class="pipText">'+esc(p.concern)+'</p></div>';

  h+='<h3>🎯 '+esc(t('Goals'))+'</h3>';
  p.goals.forEach(function(g, i){
    var mineR=(p.self||{})[g.id];
    h+='<div class="card pipGoal" data-pipgoal="'+esc(g.id)+'"><div class="pipGoalT"><span class="pipN">'+(i+1)+'</span>'+esc(g.text)+'</div>'+
      (g.measure?'<div class="pipSub"><span class="pipK">'+esc(t('How we’ll know'))+'</span>'+esc(g.measure)+'</div>':'')+
      (g.support?'<div class="pipSub"><span class="pipK">'+esc(t('The help we’ll give'))+'</span>'+esc(g.support)+'</div>':'')+
      '<div class="pipRates"><div><span class="pipK">'+esc(t('Leader’s last rating'))+'</span>'+pipRateHtml_(pipLastLead_(p, g.id))+'</div>'+
      '<div><span class="pipK">'+esc(me ? t('Your own rating') : gpT('{name}’s own rating',{name:first}))+'</span>'+pipRateHtml_(mineR && mineR.rating)+
        (mineR && mineR.note?'<div class="pmeta">“'+esc(mineR.note)+'”</div>':'')+'</div></div>';
    if(me && pipLive_(p)){
      var dr=(S.pipSelfDraft||{})[g.id]||{};
      h+='<div class="pipSelfBox"><div class="pipK">'+esc(t('How do you think you’re doing?'))+'</div><div class="chips">'+
        PIP_RATE.map(function(r){ return '<button class="chip'+(dr.rating===r[0]?' on':'')+'" data-pipself="'+esc(g.id)+'|'+r[0]+'">'+PIP_RATE_EMO[r[0]]+' '+esc(t(r[1]))+'</button>'; }).join('')+'</div>'+
        '<input class="pipIn" data-pipselfnote="'+esc(g.id)+'" maxlength="600" placeholder="'+esc(t('A few words (optional)'))+'" value="'+esc(dr.note||'')+'">'+
        '<button class="btn" style="margin:6px 0 0" data-pipselfsave="'+esc(g.id)+'"'+(dr.rating?'':' disabled')+'>'+esc(t('Save my rating'))+'</button></div>';
    }
    h+='</div>';
  });

  h+='<div class="pipConseq" id="pipConseq"><div class="pipConseqH">⚠️ '+esc(t('If things don’t change'))+'</div><p class="pipText">'+esc(pipConsequence_(p))+'</p></div>';

  if(p.status!=='draft'){
    h+='<div class="card" id="pipAck">';
    if(p.ack) h+='<div>✅ '+esc(gpT('{who} read and understood this on {date}.',{who: me ? t('You') : first, date:pipDate_(String(p.ack.at).slice(0,10))}))+'</div>'+(p.ack.name ? '<div class="pcSign"><small>'+esc(pc_('signed'))+'</small>'+esc(p.ack.name)+'</div>' : '')+(p.ack.note?'<div class="pmeta">“'+esc(p.ack.note)+'”</div>':'');
    else if(me && pipLive_(p)) h+='<div class="pipK">'+esc(t('Have you read it all?'))+'</div><textarea class="pipIn" id="pipAckNote" maxlength="600" rows="2" placeholder="'+esc(t('Anything you want to say (optional)'))+'">'+esc(S.pipAckNote||'')+'</textarea>'+
      '<label class="pipK" for="pipAckName" style="margin-top:10px">'+esc(pc_('signQ'))+'</label><input type="text" class="pipIn" id="pipAckName" maxlength="80" autocomplete="name" value="'+esc(S.pipAckName||'')+'">'+
      '<button class="btn" style="margin:8px 0 0" id="pipAckBtn">✍️ '+esc(pc_('sign'))+'</button>';
    else h+='<div class="pmeta">⏳ '+esc(pc_('notSigned',{name:first}))+'</div>';
    h+='</div>';
  }

  if(p.outcome) h+='<div class="card pipOutcome" id="pipOutcome"><b>'+esc(pipStatusText_(p))+'</b> · '+esc(pipDate_(String(p.outcome.at).slice(0,10)))+(p.outcome.byName?' · '+esc(p.outcome.byName):'')+(p.outcome.note?'<p class="pipText">'+esc(p.outcome.note)+'</p>':'')+'</div>';

  /* leaders' actions */
  if(lead && pipIsOpen_(p)){
    h+='<div class="pipActs" id="pipActs"><button class="btn ghost" id="pipEdit">'+esc(t('Edit'))+'</button>';
    if(p.status==='draft') h+='<button class="btn" id="pipShare">'+esc(gpT('Share with {name}',{name:first}))+'</button><button class="btn ghost pipDanger" id="pipDel">'+esc(t('Delete the draft'))+'</button>';
    h+='</div>';
  }
  if(lead && pipLive_(p)){
    if(S.pipCk && S.pipCk.id===p.id){
      h+='<div class="card" id="pipCkForm"><div class="pipHead">'+esc(t('Add a check-in'))+'</div>';
      p.goals.forEach(function(g, i){
        h+='<div class="pipK" style="margin-top:8px">'+(i+1)+'. '+esc(g.text)+'</div><div class="chips">'+PIP_RATE.map(function(r){ return '<button class="chip'+(S.pipCk.ratings[g.id]===r[0]?' on':'')+'" data-pipck="'+esc(g.id)+'|'+r[0]+'">'+PIP_RATE_EMO[r[0]]+' '+esc(t(r[1]))+'</button>'; }).join('')+'</div>';
      });
      h+='<label class="f" for="pipCkNotes">'+esc(t('Notes'))+'</label><textarea class="pipIn" id="pipCkNotes" rows="3" maxlength="2000">'+esc(S.pipCk.notes||'')+'</textarea>'+
        '<div class="pipActs"><button class="btn" id="pipCkSave">'+esc(t('Save the check-in'))+'</button><button class="btn ghost" id="pipCkCancel">'+esc(t('Cancel'))+'</button></div></div>';
    } else h+='<button class="btn" id="pipCkOpen" style="margin:6px 0">'+esc(t('Add a check-in'))+'</button>';

    h+='<div class="card" id="pipCloseBox"><div class="pipHead">'+esc(t('Close or extend the plan'))+'</div><div class="pipCloseBtns">'+
      '<button class="btn ghost'+(S.pipCloseKind==='improved'?' on':'')+'" data-pipclose="improved">✅ '+esc(t('Improved — close the plan'))+'</button>'+
      '<button class="btn ghost'+(S.pipCloseKind==='extended'?' on':'')+'" data-pipclose="extended">⏳ '+esc(t('Extend'))+'</button>'+
      '<button class="btn ghost pipDanger'+(S.pipCloseKind==='ended'?' on':'')+'" data-pipclose="ended">🏠 '+esc(t('Not improved — they will go home'))+'</button></div>';
    if(S.pipCloseKind){
      if(S.pipCloseKind==='extended') h+='<label class="f" for="pipNewEnd">'+esc(t('New end date'))+'</label><input type="date" class="pipIn" id="pipNewEnd" min="'+esc(pipAddDays_(p.end,1))+'" value="'+esc(S.pipNewEnd||pipAddDays_(p.end,30))+'">';
      if(S.pipCloseKind==='ended') h+='<p class="sub pipWarn">'+esc(gpT('This ends {name}’s time on staff. HR and the admins on their campus will be told so they can help arrange it.',{name:first}))+'</p>';
      h+='<label class="f" for="pipCloseNote">'+esc(t('A note'))+'</label><textarea class="pipIn" id="pipCloseNote" rows="2" maxlength="2000">'+esc(S.pipCloseNote||'')+'</textarea>'+
        '<button class="btn'+(S.pipCloseKind==='ended'?' pipDangerFill':'')+'" id="pipCloseGo" style="margin-top:8px">'+esc(S.pipCloseKind==='improved' ? t('Close the plan') : S.pipCloseKind==='extended' ? t('Extend the plan') : t('End the plan — they will go home'))+'</button>';
    }
    h+='</div>';
  }

  var cks=(p.checkins||[]).slice().sort(function(a,b){ return a.date<b.date?1:-1; });
  h+='<h3>🗓️ '+esc(t('Check-ins'))+(cks.length?' <small>· '+cks.length+'</small>':'')+'</h3>';
  if(!cks.length) h+='<div class="card"><p class="sub" style="margin:4px 0">'+esc(t('No check-ins yet.'))+'</p></div>';
  else h+='<div class="card" id="pipCks">'+cks.map(function(c){
    return '<div class="pipCk"><div><b>'+esc(pipDate_(c.date))+'</b>'+(c.byName?' · '+esc(c.byName):'')+'</div>'+
      p.goals.filter(function(g){ return c.ratings && c.ratings[g.id]; }).map(function(g){ return '<div class="pipCkRow"><span>'+esc(g.text)+'</span>'+pipRateHtml_(c.ratings[g.id])+'</div>'; }).join('')+
      (c.notes?'<p class="pipText">'+esc(c.notes)+'</p>':'')+'</div>';
  }).join('')+'</div>';
  (p.extensions||[]).forEach(function(x){ h+='<p class="sub">⏳ '+esc(gpT('Extended from {from} to {to}',{from:pipDate_(x.from), to:pipDate_(x.to)}))+(x.note?' — '+esc(x.note):'')+'</p>'; });
  return h;
}

function pipFormHtml_(){
  var F=S.pipForm, who=personOf(F.staffId)||(pipById_(F.id)||{}).person||{name:''}, first=String(who.name||'').split(' ')[0];
  var h='<h2>📋 '+esc(F.id ? t('Edit the plan') : gpT('A plan for {name}',{name:who.name}))+'</h2>'+
    '<p class="sub">'+esc(t('Say it kindly and plainly. Clear goals, the help you’ll give, and a clear end date are what make a plan fair.'))+'</p>';
  h+='<div class="card" id="pipForm"><label class="f" for="pipConcern">'+esc(t('What isn’t working'))+'</label>'+
    '<textarea class="pipIn" id="pipConcern" rows="4" maxlength="2000" placeholder="'+esc(t('What you have seen, and why it matters'))+'">'+esc(F.concern)+'</textarea>';
  h+='<div class="pipK" style="margin-top:12px">'+esc(t('Goals'))+' <small>('+F.goals.length+'/6)</small></div>';
  F.goals.forEach(function(g, i){
    h+='<div class="pipGoalForm" data-pipgf="'+i+'"><div class="pipGfHead"><span class="pipN">'+(i+1)+'</span>'+
      (F.goals.length>1?'<button class="gptX" data-pipgrm="'+i+'" aria-label="'+esc(t('Remove'))+'">✕</button>':'')+'</div>'+
      '<input class="pipIn" data-pipg="'+i+'|text" maxlength="300" placeholder="'+esc(t('The goal'))+'" value="'+esc(g.text)+'">'+
      '<input class="pipIn" data-pipg="'+i+'|measure" maxlength="300" placeholder="'+esc(t('How we’ll know'))+'" value="'+esc(g.measure)+'">'+
      '<input class="pipIn" data-pipg="'+i+'|support" maxlength="300" placeholder="'+esc(t('The help we’ll give'))+'" value="'+esc(g.support)+'"></div>';
  });
  if(F.goals.length<6) h+='<button class="linkbtn inline" id="pipAddGoal">＋ '+esc(t('Add a goal'))+'</button>';
  h+='<div class="pipK" style="margin-top:12px">'+esc(t('How long'))+'</div><div class="chips">'+[30,60,90].map(function(n){
    return '<button class="chip'+(F.days===n?' on':'')+'" data-pipdays="'+n+'">'+esc(gpT('{n} days',{n:n}))+'</button>'; }).join('')+'</div>'+
    '<label class="f" for="pipEnd">'+esc(t('End date'))+'</label><input type="date" class="pipIn" id="pipEnd" value="'+esc(F.end)+'">';
  h+='<div class="pipK" style="margin-top:12px">'+esc(t('Check-ins'))+'</div><div class="chips">'+
    '<button class="chip'+(F.every==='week'?' on':'')+'" data-pipevery="week">'+esc(t('Every week'))+'</button>'+
    '<button class="chip'+(F.every==='2weeks'?' on':'')+'" data-pipevery="2weeks">'+esc(t('Every two weeks'))+'</button></div>';
  h+='<label class="f" for="pipConseqIn">'+esc(t('If things don’t change'))+'</label>'+
    '<textarea class="pipIn" id="pipConseqIn" rows="3" maxlength="600" placeholder="'+esc(pipConsequence_({ end:F.end }))+'">'+esc(F.consequence)+'</textarea>'+
    '<p class="sub">'+esc(t('Leave it empty to use the standard words, with the end date.'))+'</p>';
  h+='<div class="pipActs"><button class="btn" id="pipSave">'+esc(F.id ? t('Save changes') : t('Save as a draft'))+'</button><button class="btn ghost" id="pipFormCancel">'+esc(t('Cancel'))+'</button></div>';
  if(!F.id) h+='<p class="sub">'+esc(gpT('{name} won’t see it until you share it.',{name:first}))+'</p>';
  return h+'</div>';
}

/* ---------- binding ---------- */
function pipCall_(fn, args, then){
  if(S.pipBusy) return; S.pipBusy=true;
  run(fn, [S.auth.user, S.auth.pin].concat(args), function(d){
    S.pipBusy=false;
    if(d && d.ok){ if(d.mine) pipTake_(d); if(then) then(d); render(); }
    else showMsg(pipErrText_(d && d.err));
  }, function(){ S.pipBusy=false; showMsg(t('Could not save')); });
}
function pipErrText_(e){
  return { need_concern:t('Say what isn’t working first.'), need_goal:t('Add at least one goal.'), bad_date:t('Pick an end date after the start.'),
    open_exists:t('They already have an open plan.'), ask_leadership:pc_('ask'), decided:pc_('gone'), already_up:pc_('gone'), not_found:pc_('gone'), not_authorized:t('You can’t do that on this plan.'), empty:t('Rate a goal or write a note first.') }[e] || t('Could not save');
}
function pipFormRead_(){
  var F=S.pipForm; if(!F) return;
  var c=document.getElementById('pipConcern'); if(c) F.concern=c.value;
  var q=document.getElementById('pipConseqIn'); if(q) F.consequence=q.value;
  var e=document.getElementById('pipEnd'); if(e && e.value) F.end=e.value;
  document.querySelectorAll('[data-pipg]').forEach(function(inp){ var a=inp.getAttribute('data-pipg').split('|'); if(F.goals[+a[0]]) F.goals[+a[0]][a[1]]=inp.value; });
}
function bindPip_(){
  bindPipCare_();
  if(pipNeedLoad_() && (S.view==='mentor' || S.view==='pip')) pipLoad_();
  bindGoPip_('#main [data-gopip]');
  var on=function(id, fn){ var el=document.getElementById(id); if(el) el.onclick=fn; };
  document.querySelectorAll('[data-pipstart]').forEach(function(b){ b.onclick=function(){ gpTap(); pipStart_(b.getAttribute('data-pipstart')); }; });
  var hrs=document.getElementById('pipHrStart'); if(hrs) hrs.ontoggle=function(){ S.pipHrOpen=hrs.open; };
  on('pipRetry', function(){ S.pipErr=''; pipLoad_(); });
  if(S.view!=='pip') return;
  on('pipBack', function(){ S.pipForm=null; S.view='mentor'; S.mentee=null; render(); window.scrollTo(0,0); });
  /* the form: typing is kept in S.pipForm, so a redraw (a chip, a goal added) loses nothing */
  if(S.pipForm){
    document.querySelectorAll('#pipForm textarea, #pipForm input').forEach(function(el){ el.oninput=pipFormRead_; });
    var end=document.getElementById('pipEnd'); if(end) end.onchange=function(){ pipFormRead_(); S.pipForm.days=0; render(); };
    document.querySelectorAll('[data-pipdays]').forEach(function(b){ b.onclick=function(){ pipFormRead_(); var n=+b.getAttribute('data-pipdays'); S.pipForm.days=n; S.pipForm.end=pipAddDays_(S.pipForm.start||pipToday_(), n); render(); }; });
    document.querySelectorAll('[data-pipevery]').forEach(function(b){ b.onclick=function(){ pipFormRead_(); S.pipForm.every=b.getAttribute('data-pipevery'); render(); }; });
    document.querySelectorAll('[data-pipgrm]').forEach(function(b){ b.onclick=function(){ pipFormRead_(); S.pipForm.goals.splice(+b.getAttribute('data-pipgrm'),1); render(); }; });
    on('pipAddGoal', function(){ pipFormRead_(); if(S.pipForm.goals.length<6) S.pipForm.goals.push({text:'',measure:'',support:''}); render(); });
    on('pipFormCancel', function(){ var F=S.pipForm; S.pipForm=null; if(!F.id){ S.view='mentor'; S.mentee=null; } render(); window.scrollTo(0,0); });
    on('pipSave', function(){
      pipFormRead_(); var F=S.pipForm;
      var rec={ id:F.id||undefined, staffId:F.staffId, concern:F.concern, goals:F.goals, end:F.end, every:F.every, consequence:F.consequence };
      pipCall_('pipSave', [rec], function(d){ S.pipForm=null; S.pipId=d.id; showMsg(t('Saved')); window.scrollTo(0,0); });
    });
    return;
  }
  var p=pipById_(S.pipId); if(!p) return;
  on('pipEdit', function(){ pipEdit_(p); });
  on('pipShare', function(){ pipCall_('pipShare', [p.id], function(){ showMsg(gpT('Shared with {name}',{name:String(p.person.name).split(' ')[0]})); }); });
  on('pipDel', function(){ if(!gpAsk_(t('Delete this draft?'))) return; pipCall_('pipDelete', [p.id], function(){ S.pipId=null; S.view='mentor'; S.mentee=null; }); });
  /* the person */
  var an=document.getElementById('pipAckNote'); if(an) an.oninput=function(){ S.pipAckNote=an.value; };
  var am=document.getElementById('pipAckName'); if(am) am.oninput=function(){ S.pipAckName=am.value; };
  on('pipAckBtn', function(){ if(!String(S.pipAckName||'').trim()){ showMsg(pc_('signNo')); if(am) am.focus(); return; } pipCall_('pipAck', [p.id, S.pipAckNote||'', S.pipAckName], function(){ S.pipAckNote=''; S.pipAckName=''; showMsg(t('Thank you')); }); });
  document.querySelectorAll('[data-pipself]').forEach(function(b){ b.onclick=function(){
    var a=b.getAttribute('data-pipself').split('|'); S.pipSelfDraft=S.pipSelfDraft||{}; var d=S.pipSelfDraft[a[0]]||(S.pipSelfDraft[a[0]]={});
    var note=document.querySelector('[data-pipselfnote="'+a[0]+'"]'); if(note) d.note=note.value; d.rating=a[1]; render(); }; });
  document.querySelectorAll('[data-pipselfnote]').forEach(function(inp){ inp.oninput=function(){ S.pipSelfDraft=S.pipSelfDraft||{}; var g=inp.getAttribute('data-pipselfnote'); (S.pipSelfDraft[g]||(S.pipSelfDraft[g]={})).note=inp.value; }; });
  document.querySelectorAll('[data-pipselfsave]').forEach(function(b){ b.onclick=function(){
    var g=b.getAttribute('data-pipselfsave'), d=(S.pipSelfDraft||{})[g]; if(!d || !d.rating) return;
    pipCall_('pipSelf', [p.id, g, { rating:d.rating, note:d.note||'' }], function(){ delete S.pipSelfDraft[g]; showMsg(t('Saved')); }); }; });
  /* leaders: a check-in */
  on('pipCkOpen', function(){ S.pipCk={ id:p.id, ratings:{}, notes:'' }; render(); });
  on('pipCkCancel', function(){ S.pipCk=null; render(); });
  var ckn=document.getElementById('pipCkNotes'); if(ckn) ckn.oninput=function(){ if(S.pipCk) S.pipCk.notes=ckn.value; };
  document.querySelectorAll('[data-pipck]').forEach(function(b){ b.onclick=function(){ var a=b.getAttribute('data-pipck').split('|'); if(S.pipCk){ S.pipCk.ratings[a[0]]=a[1]; render(); } }; });
  on('pipCkSave', function(){ var C=S.pipCk; if(!C) return; pipCall_('pipCheckin', [p.id, { ratings:C.ratings, notes:C.notes }], function(){ S.pipCk=null; showMsg(t('Saved')); }); });
  /* leaders: close or extend */
  document.querySelectorAll('[data-pipclose]').forEach(function(b){ b.onclick=function(){ var k=b.getAttribute('data-pipclose'); S.pipCloseKind=S.pipCloseKind===k?'':k; render(); }; });
  var cn=document.getElementById('pipCloseNote'); if(cn) cn.oninput=function(){ S.pipCloseNote=cn.value; };
  var ne=document.getElementById('pipNewEnd'); if(ne) ne.onchange=function(){ S.pipNewEnd=ne.value; };
  on('pipCloseGo', function(){
    var k=S.pipCloseKind; if(!k) return;
    if(k==='ended' && !gpAsk_(gpT('End the plan? {name} will go home, and HR will be told.',{name:String(p.person.name).split(' ')[0]}))) return;
    var x={ kind:k, note:S.pipCloseNote||'' };
    if(k==='extended'){ var el=document.getElementById('pipNewEnd'); x.end=(el && el.value) || S.pipNewEnd || ''; }
    pipCall_('pipClose', [p.id, x], function(){ S.pipCloseKind=''; S.pipCloseNote=''; S.pipNewEnd=''; showMsg(t('Saved')); window.scrollTo(0,0); });
  });
}
