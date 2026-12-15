/* ==================== A DTS outreach team's strengths, together (Dec 2026, Uriah) ====================
   "Have them all do their personality tests … put them into their outreach teams … the outreach team leader to be able to view a
   breakdown of their strengths altogether … where they're weak and strong as a team … understand one another … a view of the
   outreach teams to coach them through it." Poipet's DTS only for now (api.js DTS_COACH_CAMPUSES).
   - ☰ → 🧭 Outreach teams (`dtscoach`, S.view='dtscoach', `dtcHtml_` / `bindDtsCoach_`): every outreach team of the DTS for admins
     and the DTS team, a team leader their own team(s) — one `dtsCoach` call when it opens (S.dtc). The boot's `dtsCoach` says
     whether to offer it.
   - Each team (`dtcTeamHtml_`, `[data-dtcteam]`): where and when (short and long outreach), "n of m have shared", **How the team
     leans** (`dtcMixHtml_`: the four personality groups and the four strength groups, each with how many — the missing ones named,
     with a line on what to watch for and who can help), the strengths most of them share, then each person (the Teams Database's
     rows, teamTestsRowsHtml_ in 43-teamapp.js), leaders first.
   - The student app: 🧭 My outreach team on My Home (`stuOutreachHtml_`, `#stuOutreach`, from the boot's outreachTeams), and
     📣 Share Jesus · my QR (`#stuEvQr` → the invite QR sheet, evOpenMine_ in 47-invite.js) — the page people open has the JESUS film,
     our videos and whatever the base adds, and can be saved to their phone.
   Only what each person chose to share from their tests — never answers or scores. The words are inline {en, km} (DTC_TX, drafts). */
var DTC_TX = {
  title:{en:'Outreach teams',km:'ក្រុមចេញផ្សាយ'}, sub:{en:'Each DTS outreach team, and how its people are made — to work well together and coach them.',km:'ក្រុមចេញផ្សាយ DTS នីមួយៗ និងរបៀបដែលព្រះបានបង្កើតមនុស្សក្នុងក្រុម — ដើម្បីធ្វើការជាមួយគ្នាបានល្អ និងបង្វឹកពួកគេ។'},
  none:{en:'No outreach teams yet. The DTS team makes them on GPDTS → Database → Outreach.',km:'មិនទាន់មានក្រុមចេញផ្សាយ។ ក្រុម DTS បង្កើតពួកវានៅ GPDTS → មូលដ្ឋានទិន្នន័យ → ការចេញផ្សាយ។'},
  short:{en:'Short outreach',km:'ការចេញផ្សាយខ្លី'}, long:{en:'Long outreach',km:'ការចេញផ្សាយវែង'},
  shared:{en:'{n} of {m} have shared their tests',km:'{n} ក្នុងចំណោម {m} បានចែករំលែកតេស្តរបស់ពួកគេ'},
  leans:{en:'How the team leans',km:'របៀបដែលក្រុមនេះមានទំនោរ'}, pers:{en:'Personality',km:'បុគ្គលិកលក្ខណៈ'}, str:{en:'Strengths (Top 5)',km:'ចំណុចខ្លាំង (៥ ដំបូង)'},
  missing:{en:'Not on this team yet: {g}',km:'មិនទាន់មាននៅក្នុងក្រុមនេះ៖ {g}'}, shareMost:{en:'Strengths many of you share',km:'ចំណុចខ្លាំងដែលច្រើននាក់មានដូចគ្នា'},
  leader:{en:'Leader',km:'អ្នកដឹកនាំ'}, notYet:{en:'Not in the app yet',km:'មិនទាន់នៅក្នុងកម្មវិធី'}, noTests:{en:'No tests shared yet',km:'មិនទាន់ចែករំលែកតេស្ត'},
  my:{en:'🧭 My outreach team',km:'🧭 ក្រុមចេញផ្សាយរបស់ខ្ញុំ'}, myIntro:{en:'Your team, and how God made each of you. Use it to understand one another and work well together.',km:'ក្រុមរបស់អ្នក និងរបៀបដែលព្រះបានបង្កើតម្នាក់ៗ។ ប្រើវាដើម្បីយល់គ្នា និងធ្វើការជាមួយគ្នាបានល្អ។'},
  take:{en:'Take the personality and strengths tests under About me, and your team will see yours too.',km:'ធ្វើតេស្តបុគ្គលិកលក្ខណៈ និងចំណុចខ្លាំងនៅក្រោម អំពីខ្ញុំ ហើយក្រុមរបស់អ្នកក៏នឹងឃើញរបស់អ្នកដែរ។'},
  gospel:{en:'✝️ The good news in four steps',km:'✝️ ដំណឹងល្អក្នុងបួនជំហាន'}, gospelSub:{en:'Walk someone through it on your phone, in Khmer and English — it works offline too.',km:'នាំនរណាម្នាក់អានវាលើទូរស័ព្ទរបស់អ្នក ជាភាសាខ្មែរ និងអង់គ្លេស — ប្រើបានទោះគ្មានអ៊ីនធឺណិត។'},
  qr:{en:'📣 Share Jesus · my QR',km:'📣 ចែករំលែកព្រះយេស៊ូ · QR របស់ខ្ញុំ'}, qrSub:{en:'Show it to someone: it opens the JESUS film, our videos and more, and they can save it to their phone.',km:'បង្ហាញវាដល់នរណាម្នាក់៖ វាបើកខ្សែភាពយន្តព្រះយេស៊ូ វីដេអូរបស់យើង និងច្រើនទៀត ហើយពួកគេអាចរក្សាទុកវាក្នុងទូរស័ព្ទ។'},
  privacy:{en:'Only what each person chose to share from their tests — never their answers.',km:'មានតែអ្វីដែលម្នាក់ៗបានជ្រើសចែករំលែកពីតេស្តរបស់ពួកគេ — មិនមែនចម្លើយរបស់ពួកគេទេ។'},
  loading:{en:'Loading…',km:'កំពុងផ្ទុក…'}, err:{en:'Could not load. Pull down to try again.',km:'មិនអាចផ្ទុកបាន។ ទាញចុះដើម្បីសាកម្តងទៀត។'},
  /* what a team without each kind should watch for — our own words */
  g_minds:{en:'No Minds: ask why before how — make time to plan, and check the plan still makes sense.',km:'គ្មាន Minds៖ សួរថាហេតុអ្វីមុននឹងសួរថាធ្វើយ៉ាងដូចម្តេច — ចំណាយពេលរៀបចំផែនការ ហើយពិនិត្យថាផែនការនៅតែសមហេតុផល។'},
  g_hearts:{en:'No Hearts: check in on how each person is really doing, not only on the work.',km:'គ្មាន Hearts៖ សួរនាំថាម្នាក់ៗពិតជាសុខសប្បាយយ៉ាងណា មិនមែនត្រឹមតែការងារទេ។'},
  g_anchors:{en:'No Anchors: agree who does what and by when, and write it down.',km:'គ្មាន Anchors៖ ព្រមព្រៀងគ្នាថានរណាធ្វើអ្វី និងនៅពេលណា ហើយកត់ទុក។'},
  g_movers:{en:'No Movers: don’t wait for the perfect plan — try something today and learn from it.',km:'គ្មាន Movers៖ កុំរង់ចាំផែនការល្អឥតខ្ចោះ — សាកល្បងអ្វីមួយថ្ងៃនេះ ហើយរៀនពីវា។'},
  s_doing:{en:'Few Doing strengths: name one person to keep the list and follow up.',km:'មានចំណុចខ្លាំង Doing តិច៖ ចាត់ម្នាក់ឲ្យកាន់បញ្ជី និងតាមដាន។'},
  s_leading:{en:'Few Leading strengths: the leaders will carry more — share the speaking and the deciding on purpose.',km:'មានចំណុចខ្លាំង Leading តិច៖ អ្នកដឹកនាំនឹងទទួលបន្ទុកច្រើន — ចែកការនិយាយ និងការសម្រេចចិត្តដោយចេតនា។'},
  s_relating:{en:'Few Relating strengths: plan time together that isn’t work — meals, prayer, fun.',km:'មានចំណុចខ្លាំង Relating តិច៖ រៀបចំពេលនៅជាមួយគ្នាដែលមិនមែនការងារ — អាហារ ការអធិស្ឋាន ការកម្សាន្ត។'},
  s_thinking:{en:'Few Thinking strengths: stop each week to ask what you are learning and what to change.',km:'មានចំណុចខ្លាំង Thinking តិច៖ ឈប់រៀងរាល់សប្តាហ៍ដើម្បីសួរថាអ្នករៀនអ្វី និងត្រូវផ្លាស់ប្តូរអ្វី។'}
};
function dtc_(k, v){ var x=DTC_TX[k]||{}, s=(typeof LANG!=='undefined' && LANG==='km' && x.km) ? x.km : (x.en||k); if(v) Object.keys(v).forEach(function(n){ s=s.split('{'+n+'}').join(v[n]); }); return s; }
function dtcDates_(p){ if(!p || !p.from) return ''; return shortDay_(new Date(p.from+'T00:00:00'))+(p.to ? ' – '+shortDay_(new Date(p.to+'T00:00:00')) : ''); }
/* how the team leans: personality groups and strength groups, the missing ones with what to watch for */
function dtcMixHtml_(people){
  var withType=people.filter(function(p){ return p.type; }), withTop=people.filter(function(p){ return p.top && p.top.length; });
  if(!withType.length && !withTop.length) return '';
  var h='<div class="card dtcMix" data-dtcmix><b>'+esc(dtc_('leans'))+'</b>';
  if(withType.length && typeof GP_PGROUPS!=='undefined'){
    var pc={}; withType.forEach(function(p){ var g=gpPGroupOf(p.type); if(g) pc[g.id]=(pc[g.id]||0)+1; });
    var miss=[];
    h+='<div class="dtcSec">'+esc(dtc_('pers'))+'</div><div class="dtcBars">'+Object.keys(GP_PGROUPS).map(function(k){ var g=GP_PGROUPS[k], n=pc[k]||0; if(!n) miss.push(k);
      return '<div class="dtcBar" data-dtcpg="'+k+'"><span class="dtcBarName" style="color:'+g.ink+'">'+esc(t(g.name))+'</span><span class="dtcBarTrack"><i style="width:'+Math.round(n/withType.length*100)+'%;background:'+g.color+'"></i></span><b>'+n+'</b></div>'; }).join('')+'</div>';
    if(miss.length) h+='<ul class="dtcTips">'+miss.map(function(k){ return '<li data-dtctip="'+k+'">'+esc(dtc_('g_'+k))+'</li>'; }).join('')+'</ul>';
  }
  if(withTop.length && typeof GP_GSGROUPS!=='undefined'){
    var sc={}, all=0, ids={}; withTop.forEach(function(p){ p.top.forEach(function(id){ var g=gpGSGroup(id); if(g){ sc[g.id]=(sc[g.id]||0)+1; all++; } ids[id]=(ids[id]||0)+1; }); });
    var low=[];
    h+='<div class="dtcSec">'+esc(dtc_('str'))+'</div><div class="dtcBars">'+GP_GSGROUPS.map(function(g){ var n=sc[g.id]||0; if(all && n/all<0.12) low.push(g.id);
      return '<div class="dtcBar" data-dtcsg="'+g.id+'"><span class="dtcBarName" style="color:'+g.ink+'">'+esc(t(g.name))+'</span><span class="dtcBarTrack"><i style="width:'+(all ? Math.round(n/all*100) : 0)+'%;background:'+g.color+'"></i></span><b>'+n+'</b></div>'; }).join('')+'</div>';
    if(low.length) h+='<ul class="dtcTips">'+low.map(function(k){ return '<li data-dtctip="'+k+'">'+esc(dtc_('s_'+k))+'</li>'; }).join('')+'</ul>';
    var top=Object.keys(ids).filter(function(id){ return ids[id]>1; }).sort(function(a,b){ return ids[b]-ids[a]; }).slice(0,4);
    if(top.length && typeof gsChipHtml==='function') h+='<div class="dtcSec">'+esc(dtc_('shareMost'))+'</div><div class="sChips homeTileChips">'+top.map(function(id,i){ return gsChipHtml(id,i+1); }).join('')+'</div>';
  }
  return h+'</div>';
}
function dtcPeopleHtml_(people){
  return people.map(function(p){
    var badge=p.role==='leader' ? ' · 👑 '+esc(dtc_('leader')) : '';
    if(p.type || (p.top && p.top.length)) return teamTestsRowsHtml_([{ name:p.name+(p.role==='leader' ? ' 👑' : ''), me:p.me, type:p.type, sex:p.sex, top:p.top, gifts:p.gifts }]);
    return '<div class="card teamTestRow notyet" data-ttperson="'+esc(p.name)+'"><b>'+esc(p.name)+'</b>'+badge+'<div class="pmeta">'+esc(p.joined ? dtc_('noTests') : dtc_('notYet'))+'</div></div>';
  }).join('');
}
function dtcTeamHtml_(tm, mine){
  var ppl=tm.people||[], shared=ppl.filter(function(p){ return p.type || (p.top && p.top.length); }).length;
  var where=function(k){ var p=tm[k]; if(!p || (!p.place && !p.from && !(p.stops||[]).length)) return '';
    var place=(p.stops && p.stops.length) ? p.stops.map(function(x){ return x.place; }).join(' → ') : p.place;
    return '<div class="pmeta">'+esc(dtc_(k))+': '+esc([place, dtcDates_(p)].filter(Boolean).join(' · '))+'</div>'; };
  var h='<div class="card dtcTeam" data-dtcteam="'+esc(tm.id)+'"><div class="goalCardTitle" style="margin-bottom:2px">🧭 '+esc(tm.name)+'</div>'+where('short')+where('long')+
    '<p class="pmeta" style="margin:6px 0 0">'+esc(dtc_('shared',{n:shared, m:ppl.length}))+'</p>'+
    (tm.out && typeof soNumsHtml_==='function' ? '<div class="dtcOut" data-dtcout="'+esc(tm.id)+'"><span><small>'+esc(sa_('week'))+'</small>'+soNumsHtml_(tm.out.week,'sm')+'</span><span><small>'+esc(sa_('bAll'))+'</small>'+soNumsHtml_(tm.out.all,'sm')+'</span></div>' : '')+'</div>';
  h+=dtcMixHtml_(ppl)+dtcPeopleHtml_(ppl);
  return '<div class="dtcTeamWrap">'+h+'</div>';
}
/* ---- the coach view ---- */
function dtcLoad_(){
  if(S.dtc && (S.dtc.busy || S.dtc.d)) return;
  S.dtc={ busy:true };
  run('dtsCoach',[S.auth.user, S.auth.pin, 'poipet'], function(d){ S.dtc={ d:(d && d.ok) ? d : null, err:!(d && d.ok) }; if(S.view==='dtscoach') render(); }, function(){ S.dtc={ err:true }; if(S.view==='dtscoach') render(); });
}
function dtcHtml_(){
  var h='<button class="btn ghost small" data-dtcback style="margin:0 0 8px">'+'← '+esc(t('My Home'))+'</button><h2>🧭 '+esc(dtc_('title'))+'</h2><p class="sub">'+esc(dtc_('sub'))+'</p>';
  dtcLoad_();
  var D=S.dtc||{};
  if(D.busy) return '<div id="dtcPage">'+h+'<div class="card sub">'+esc(dtc_('loading'))+'</div></div>';
  if(!D.d) return '<div id="dtcPage">'+h+'<div class="card"><p class="sub" style="margin:0">'+esc(dtc_('err'))+'</p></div></div>';
  var teams=D.d.teams||[];
  if(!teams.length) h+='<div class="card"><p class="sub" style="margin:0" id="dtcNone">'+esc(dtc_('none'))+'</p></div>';
  (D.d.schools||[]).forEach(function(sc){ var ts=teams.filter(function(x){ return x.schoolId===sc.id; }); if(!ts.length) return;
    h+='<h3 class="dtcSchool">'+esc('DTS · '+sc.label)+'</h3>'+ts.map(function(x){ return dtcTeamHtml_(x); }).join(''); });
  return '<div id="dtcPage">'+h+'<p class="hint">'+esc(dtc_('privacy'))+'</p></div>';
}
/* one listener for both: ← My Home on the coach page, and the student's QR */
document.addEventListener('click', function(e){
  var b=e.target && e.target.closest ? e.target.closest('[data-dtcback],#stuEvQr') : null; if(!b) return;
  gpTap();
  if(b.id==='stuEvQr'){ if(typeof evOpenMine_==='function') evOpenMine_(); return; }
  S.view='week'; render(); window.scrollTo(0,0);
});
/* ---- the student app ---- */
function stuOutreachHtml_(){
  var L=S.outreachTeams; if(!L || !L.length) return '';
  var h='<h3 id="sec-outreach">'+esc(dtc_('my'))+'</h3><p class="sub" style="margin:-4px 0 8px">'+esc(dtc_('myIntro'))+'</p><div id="stuOutreach">';
  var me=null; L.forEach(function(tm){ (tm.people||[]).forEach(function(p){ if(p.me) me=p; }); });
  if(me && !me.type && !(me.top||[]).length) h+='<p class="hint" id="stuOutreachTake">'+esc(dtc_('take'))+'</p>';
  h+=L.map(function(tm){ return dtcTeamHtml_(tm, true); }).join('');
  return h+'</div>';
}
function stuEvQrHtml_(){
  return '<button class="card stuEvQr" id="stuEvQr" type="button"><b>'+esc(dtc_('qr'))+'</b><div class="pmeta">'+esc(dtc_('qrSub'))+'</div></button>'+
    '<a class="card stuEvQr" id="stuGospel" href="gospel.html" target="_blank" rel="noopener"><b>'+esc(dtc_('gospel'))+'</b><div class="pmeta">'+esc(dtc_('gospelSub'))+'</div></a>';   // the good news in four steps (gospel.html)
}
