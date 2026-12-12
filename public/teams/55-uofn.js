/* My UofN degree (Dec 2026, Uriah: "a path to finish a U of N degree … what schools have they done so far, and then how far are they
   to completing the U of N degree … what other courses would they need to do").
   Each person lists the University of the Nations schools they have done, are doing or plan, and sees how far they are from an
   Associate's (AA/AS) or Bachelor's (BA/BS) degree, rule by rule, with the courses that would close each gap.
   The rules are UofN's own, from uofn.edu → Academics → Degree Requirements (read Dec 2026): one full week of study = one credit;
   AA/AS 77 credits, BA/BS 132, both including the DTS (lecture ≥ 11, field assignment ≥ 8); field assignment / practicum /
   internship 16–36 credits from at least two courses of 8+ (AA) or 24–36 from three (BA); live-learn at least 55 (AA) / 66 (BA);
   transfer at most 22 (AA) / 66 (BA); pass/fail at most 24; the Core Curriculum (Bible, Communication, Applied Christian Thinking,
   12 each) for every Bachelor's and one core course for some Associate's; two schools outside one's own zone for a Bachelor's; a
   Degree Programme Planning Form with a College Academic Advisor. Each degree programme adds its own required courses — the page
   says so: it is a guide, the advisor decides.
   Kept on the server (uofnGet / uofnSave, blob `uofn`), for the person alone. Nothing is worked out on the server. */

var UO_TX = {
  title:{en:'My UofN degree',km:'សញ្ញាបត្រ UofN របស់ខ្ញុំ'},
  intro:{en:'Every UofN school you do counts toward a degree. List yours and see how close you are.',km:'សាលា UofN នីមួយៗដែលអ្នករៀន រាប់ចូលសញ្ញាបត្រ។ សរសេរសាលារបស់អ្នក ហើយមើលថាអ្នកជិតដល់ប៉ុណ្ណា។'},
  back:{en:'← Tests & strengths',km:'← តេស្ត និងចំណុចខ្លាំង'},
  aa:{en:'Associate’s (AA/AS)',km:'បរិញ្ញាបត្ររង (AA/AS)'}, ba:{en:'Bachelor’s (BA/BS)',km:'បរិញ្ញាបត្រ (BA/BS)'},
  of:{en:'{n} of {total} credits',km:'{n} ក្នុងចំណោម {total} ក្រេឌីត'},
  left:{en:'{n} credits to go — about {s} more 12-week schools',km:'នៅសល់ {n} ក្រេឌីត — ប្រហែល {s} សាលា ១២ សប្តាហ៍ទៀត'},
  done:{en:'You have the credits for it! Talk to a College Academic Advisor about graduating.',km:'អ្នកមានក្រេឌីតគ្រប់ហើយ! និយាយជាមួយទីប្រឹក្សាសិក្សារបស់មហាវិទ្យាល័យអំពីការបញ្ចប់ការសិក្សា។'},
  withPlan:{en:'With the schools you are doing and planning: {n} of {total}',km:'រួមទាំងសាលាដែលអ្នកកំពុងរៀន និងគ្រោងនឹងរៀន៖ {n} ក្នុងចំណោម {total}'},
  rules:{en:'WHAT THE DEGREE NEEDS',km:'អ្វីដែលសញ្ញាបត្រត្រូវការ'},
  next:{en:'WHAT TO DO NEXT',km:'អ្វីដែលត្រូវធ្វើបន្ទាប់'},
  schools:{en:'MY SCHOOLS',km:'សាលារបស់ខ្ញុំ'},
  none:{en:'No schools yet. Start with your DTS.',km:'មិនទាន់មានសាលាទេ។ ចាប់ផ្តើមជាមួយ DTS របស់អ្នក។'},
  add:{en:'＋ Add a school',km:'＋ បន្ថែមសាលា'},
  which:{en:'Which school?',km:'សាលាណា?'}, name:{en:'Its name',km:'ឈ្មោះរបស់វា'},
  year:{en:'Year',km:'ឆ្នាំ'}, where:{en:'Where (which YWAM location)',km:'នៅឯណា (ទីតាំង YWAM ណា)'},
  lec:{en:'Lecture credits (one a week)',km:'ក្រេឌីតភាគមេរៀន (មួយក្នុងមួយសប្តាហ៍)'}, field:{en:'Outreach / field assignment credits',km:'ក្រេឌីតការចុះផ្សាយ / ការងារវាល'},
  status:{en:'Status',km:'ស្ថានភាព'}, sDone:{en:'Done',km:'បានបញ្ចប់'}, sNow:{en:'Doing it now',km:'កំពុងរៀន'}, sPlan:{en:'Planning it',km:'គ្រោងនឹងរៀន'},
  live:{en:'On a YWAM location, living in community (live-learn)',km:'នៅទីតាំង YWAM រស់នៅក្នុងសហគមន៍ (រស់-រៀន)'},
  transfer:{en:'Credits from outside UofN (transfer)',km:'ក្រេឌីតពីក្រៅ UofN (ផ្ទេរ)'},
  cross:{en:'Outside my own nation’s zone (cross-cultural)',km:'នៅក្រៅតំបន់ប្រទេសខ្ញុំ (ឆ្លងវប្បធម៌)'},
  save:{en:'Save the school',km:'រក្សាទុកសាលា'}, cancel:{en:'Cancel',km:'បោះបង់'}, edit:{en:'Edit',km:'កែ'}, del:{en:'Remove',km:'លុប'},
  delQ:{en:'Remove this school from your list?',km:'លុបសាលានេះចេញពីបញ្ជីរបស់អ្នក?'},
  form:{en:'I have filed my Degree Programme Planning Form with a College Academic Advisor',km:'ខ្ញុំបានដាក់ទម្រង់ផែនការកម្មវិធីសញ្ញាបត្រ ជាមួយទីប្រឹក្សាសិក្សារបស់មហាវិទ្យាល័យ'},
  advisor:{en:'My advisor and college (optional)',km:'ទីប្រឹក្សា និងមហាវិទ្យាល័យរបស់ខ្ញុំ (ស្រេចចិត្ត)'},
  fine:{en:'A guide, from UofN’s Degree Requirements (uofn.edu). Each degree programme adds its own required courses — plan yours with a College Academic Advisor, who decides what counts. You, your campus leadership and HR see this page.',
    km:'ជាការណែនាំ ពីតម្រូវការសញ្ញាបត្ររបស់ UofN (uofn.edu)។ កម្មវិធីសញ្ញាបត្រនីមួយៗមានវគ្គសិក្សាដែលត្រូវការផ្ទាល់ខ្លួន — រៀបចំផែនការជាមួយទីប្រឹក្សាសិក្សា ដែលជាអ្នកសម្រេចថាអ្វីរាប់បាន។ អ្នក ថ្នាក់ដឹកនាំទីតាំងរបស់អ្នក និង HR ឃើញទំព័រនេះ។'},
  credits:{en:'{n} credits',km:'{n} ក្រេឌីត'}, out:{en:'+ {n} outreach',km:'+ {n} ចុះផ្សាយ'},
  here:{en:'Run at YWAM GP',km:'មាននៅ YWAM GP'},
  tile:{en:'Your schools and how close you are to a degree',km:'សាលារបស់អ្នក និងថាអ្នកជិតដល់សញ្ញាបត្រប៉ុណ្ណា'},
  saved:{en:'Saved',km:'បានរក្សាទុក'}, copy:{en:'📋 Copy a summary for my advisor',km:'📋 ចម្លងសេចក្តីសង្ខេបសម្រាប់ទីប្រឹក្សា'}, copied:{en:'Copied — paste it in a message to your advisor.',km:'បានចម្លង — បិទភ្ជាប់ក្នុងសារទៅទីប្រឹក្សារបស់អ្នក។'},
  allT:{en:'🎓 UofN degrees · {n}',km:'🎓 សញ្ញាបត្រ UofN · {n}'}, allNone:{en:'Nobody has listed their UofN schools yet.',km:'មិនទាន់មាននរណាសរសេរសាលា UofN របស់ពួកគេនៅឡើយទេ។'},
  allHint:{en:'Closest to a degree first. Each person keeps their own list on Tests & strengths → My UofN degree.',km:'អ្នកជិតដល់សញ្ញាបត្របំផុតមុនគេ។ ម្នាក់ៗរក្សាបញ្ជីរបស់ខ្លួននៅ តេស្ត និងចំណុចខ្លាំង → សញ្ញាបត្រ UofN របស់ខ្ញុំ។'},
  allNext:{en:'Next',km:'បន្ទាប់'}, tShort:{en:'transfer',km:'ផ្ទេរ'},
  loadErr:{en:'Could not load — check your connection.',km:'មិនអាចផ្ទុកបានទេ — សូមពិនិត្យការតភ្ជាប់។'}, again:{en:'Try again',km:'ព្យាយាមម្តងទៀត'}, loading:{en:'Loading…',km:'កំពុងផ្ទុក…'},
  /* the rules */
  rDts:{en:'A DTS with its outreach (lecture 11+, outreach 8+ credits)',km:'DTS ជាមួយការចុះផ្សាយ (មេរៀន ១១+ ចុះផ្សាយ ៨+ ក្រេឌីត)'},
  rTotal:{en:'{total} credits in all',km:'សរុប {total} ក្រេឌីត'},
  rField:{en:'Outreach / field credits: {min}–36 from {c} courses of 8+',km:'ក្រេឌីតចុះផ្សាយ / ការងារវាល៖ {min}–៣៦ ពីវគ្គ {c} នៃ ៨+'},
  rLive:{en:'At least {n} credits live-learn, on a YWAM location',km:'យ៉ាងតិច {n} ក្រេឌីត រស់-រៀន នៅទីតាំង YWAM'},
  rTransfer:{en:'No more than {n} transfer credits',km:'មិនលើសពី {n} ក្រេឌីតផ្ទេរ'},
  rPf:{en:'No more than 24 pass/fail credits (your DTS is pass/fail)',km:'មិនលើសពី ២៤ ក្រេឌីតជាប់/ធ្លាក់ (DTS របស់អ្នកជាជាប់/ធ្លាក់)'},
  rBible:{en:'Bible core course (12 credits)',km:'វគ្គស្នូលព្រះគម្ពីរ (១២ ក្រេឌីត)'},
  rBibleAA:{en:'A core course — many Associate’s degrees ask for the Bible one',km:'វគ្គស្នូលមួយ — សញ្ញាបត្ររងជាច្រើនសុំវគ្គព្រះគម្ពីរ'},
  rComm:{en:'Communication core course (12 credits)',km:'វគ្គស្នូលទំនាក់ទំនង (១២ ក្រេឌីត)'},
  rAct:{en:'Applied Christian Thinking core course (12 credits)',km:'វគ្គស្នូលការគិតបែបគ្រីស្ទាន (១២ ក្រេឌីត)'},
  rCross:{en:'Two schools outside your own nation’s zone',km:'សាលាពីរនៅក្រៅតំបន់ប្រទេសរបស់អ្នក'},
  rForm:{en:'A Degree Programme Planning Form with a College Academic Advisor',km:'ទម្រង់ផែនការកម្មវិធីសញ្ញាបត្រ ជាមួយទីប្រឹក្សាសិក្សារបស់មហាវិទ្យាល័យ'},
  rProg:{en:'Your degree programme’s own required courses (your advisor will tell you)',km:'វគ្គសិក្សាដែលកម្មវិធីសញ្ញាបត្ររបស់អ្នកត្រូវការ (ទីប្រឹក្សានឹងប្រាប់អ្នក)'},
  have:{en:'you have {n}',km:'អ្នកមាន {n}'}, over:{en:'only 36 count',km:'រាប់បានតែ ៣៦'},
  /* the suggestions */
  nDts:{en:'Start with a DTS — it opens every other UofN school. YWAM GP runs one.',km:'ចាប់ផ្តើមជាមួយ DTS — វាបើកផ្លូវទៅសាលា UofN ផ្សេងៗទាំងអស់។ YWAM GP មានរៀបចំ។'},
  nBible:{en:'Do a Bible core course: Discipleship Bible School (run at YWAM GP), the Bible Core Course, or the School of Biblical Studies 1.',km:'រៀនវគ្គស្នូលព្រះគម្ពីរ៖ សាលាព្រះគម្ពីរសាវ័ក (មាននៅ YWAM GP) វគ្គស្នូលព្រះគម្ពីរ ឬសាលាសិក្សាព្រះគម្ពីរ ១។'},
  nComm:{en:'Do a Communication core course, such as the School of Communication Foundations or Biblical Teaching and Preaching.',km:'រៀនវគ្គស្នូលទំនាក់ទំនង ដូចជាសាលាមូលដ្ឋានទំនាក់ទំនង ឬការបង្រៀន និងអធិប្បាយព្រះគម្ពីរ។'},
  nAct:{en:'Do an Applied Christian Thinking course: Humanities and Science (HAS) or the School of Biblical Christian Worldview.',km:'រៀនវគ្គការគិតបែបគ្រីស្ទាន៖ មនុស្សសាស្ត្រ និងវិទ្យាសាស្ត្រ (HAS) ឬសាលាទស្សនៈពិភពលោកគ្រីស្ទាន។'},
  nField:{en:'Choose a school with an outreach or practicum of 8+ weeks — your DTS counts as one, and you need {n} more.',km:'ជ្រើសសាលាដែលមានការចុះផ្សាយ ឬការអនុវត្ត ៨+ សប្តាហ៍ — DTS របស់អ្នករាប់ជាមួយ ហើយអ្នកត្រូវការ {n} ទៀត។'},
  nCross:{en:'Do {n} school(s) outside your own nation’s zone.',km:'រៀន {n} សាលា នៅក្រៅតំបន់ប្រទេសរបស់អ្នក។'},
  nCredits:{en:'About {s} more 12-week schools for the last {n} credits — pick ones that build toward your calling.',km:'ប្រហែល {s} សាលា ១២ សប្តាហ៍ទៀត សម្រាប់ {n} ក្រេឌីតចុងក្រោយ — ជ្រើសសាលាដែលកសាងឆ្ពោះទៅការត្រាស់ហៅរបស់អ្នក។'},
  nForm:{en:'Talk with a College Academic Advisor and file your Degree Programme Planning Form — then your schools count toward one plan.',km:'និយាយជាមួយទីប្រឹក្សាសិក្សា ហើយដាក់ទម្រង់ផែនការកម្មវិធីសញ្ញាបត្រ — បន្ទាប់មកសាលារបស់អ្នករាប់ចូលផែនការតែមួយ។'},
  nLive:{en:'Keep most of your schools on a YWAM location — {n} more live-learn credits needed.',km:'រៀនភាគច្រើននៅទីតាំង YWAM — ត្រូវការ {n} ក្រេឌីតរស់-រៀនទៀត។'}
};
function uo_(k, p){ var v=lx_(UO_TX[k]); if(p) Object.keys(p).forEach(function(x){ v=v.split('{'+x+'}').join(p[x]); }); return v; }

/* the schools to pick from: [id, name, lecture credits, field credits, core (bible | comm | act | ''), run at YWAM GP] */
var UO_KINDS = [
  ['dts','Discipleship Training School (DTS)',12,12,'',1],
  ['dbs','Discipleship Bible School (DBS)',12,8,'bible',1],
  ['bcs','Biblical Counseling School (BCS)',12,0,'',1],
  ['sms','Social Media School (SMS)',12,0,'',1],
  ['somd','School of Ministry Development (SOMD)',12,8,'',1],
  ['bcc','Bible Core Course (BCC)',12,0,'bible',0],
  ['sbs1','School of Biblical Studies 1',12,0,'bible',0],
  ['sbs2','School of Biblical Studies 2',12,0,'',0],
  ['sbs3','School of Biblical Studies 3',12,0,'',0],
  ['sbsfa','School of Biblical Studies Field Assignment',0,8,'',0],
  ['bfl','Bible for Life',12,0,'bible',0],
  ['wbh','Word By Heart – Genesis to Revelation',12,0,'bible',0],
  ['bsn','Bible School for the Nations (BSN)',12,0,'bible',0],
  ['scf','School of Communication Foundations (SCF)',12,0,'comm',0],
  ['icm','Introduction to Communication & Media',12,0,'comm',0],
  ['btp','Biblical Teaching and Preaching School',12,0,'comm',0],
  ['has','Humanities and Science – A Christian Perspective (HAS)',12,0,'act',0],
  ['sbcw','School of Biblical Christian Worldview (SBCW)',12,0,'act',0],
  ['som','School of Missions',12,8,'',0],
  ['other','Another UofN school or seminar',12,0,'',0]
];
function uoKind_(id){ for(var i=0;i<UO_KINDS.length;i++) if(UO_KINDS[i][0]===id) return UO_KINDS[i]; return UO_KINDS[UO_KINDS.length-1]; }
var UO_GOALS = { aa:{ total:77, field:16, fieldN:2, live:55, transfer:22 }, ba:{ total:132, field:24, fieldN:3, live:66, transfer:66 } };

function uoFresh_(){ return { d:null, loading:false, err:'', form:null, saveT:null, from:'tests', busy:false, again:false, user:'' }; }
if(typeof S!=='undefined' && !S.uo) S.uo = uoFresh_();

function uoName_(x){ return x.kind==='other' && x.name ? x.name : uoKind_(x.kind)[1]; }
/* how far along: G = the goal's numbers; `plan` counts the schools being done and planned too */
function uoProgress_(rec, plan){
  var goal=rec && rec.goal==='ba' ? 'ba' : 'aa', G=UO_GOALS[goal], list=((rec && rec.schools)||[]).filter(function(x){ return x.status==='done' || (plan && (x.status==='now' || x.status==='plan')); });
  var p={ goal:goal, G:G, total:0, field:0, fieldN:0, live:0, transfer:0, pf:0, dts:false, core:{ bible:false, comm:false, act:false }, cross:0 };
  list.forEach(function(x){ var lec=+x.lec||0, fld=+x.field||0, c=lec+fld, k=uoKind_(x.kind);
    p.total+=c;
    if(fld>=8){ p.field+=fld; p.fieldN++; }
    if(x.transfer) p.transfer+=c; else if(x.live!==false) p.live+=c;
    if(x.kind==='dts'){ p.pf+=c; if(lec>=11 && fld>=8) p.dts=true; }
    if(k[4] && lec>=12) p.core[k[4]]=true;
    if(x.cross) p.cross++;
  });
  p.fieldCount=Math.min(p.field, 36);
  p.counted=Math.min(p.total, p.total - Math.max(0, p.transfer - G.transfer) - Math.max(0, p.field - 36));
  return p; }
/* each rule: [ok, text, detail] */
function uoRules_(rec){ var p=uoProgress_(rec), G=p.G, ba=p.goal==='ba', R=[];
  R.push([p.dts, uo_('rDts')]);
  R.push([p.counted>=G.total, uo_('rTotal',{total:G.total}), uo_('have',{n:p.counted})]);
  R.push([p.fieldN>=G.fieldN && p.fieldCount>=G.field, uo_('rField',{min:G.field, c:G.fieldN}), uo_('have',{n:p.field})+(p.field>36?' · '+uo_('over'):'')]);
  R.push([p.live>=G.live, uo_('rLive',{n:G.live}), uo_('have',{n:p.live})]);
  R.push([p.transfer<=G.transfer, uo_('rTransfer',{n:G.transfer}), p.transfer ? uo_('have',{n:p.transfer}) : '']);
  R.push([p.pf<=24, uo_('rPf')]);
  if(ba){ R.push([p.core.bible, uo_('rBible')]); R.push([p.core.comm, uo_('rComm')]); R.push([p.core.act, uo_('rAct')]); R.push([p.cross>=2, uo_('rCross'), uo_('have',{n:p.cross})]); }
  else R.push([p.core.bible || p.core.comm || p.core.act, uo_('rBibleAA')]);
  R.push([!!(rec && rec.form), uo_('rForm')]);
  R.push([null, uo_('rProg')]);
  return R; }
function uoNext_(rec){ var p=uoProgress_(rec), q=uoProgress_(rec, true), G=p.G, ba=p.goal==='ba', N=[];
  if(!q.dts) N.push(uo_('nDts'));
  if(!q.core.bible && (ba || !(q.core.comm || q.core.act))) N.push(uo_('nBible'));
  if(ba && !q.core.comm) N.push(uo_('nComm'));
  if(ba && !q.core.act) N.push(uo_('nAct'));
  if(q.fieldN<G.fieldN) N.push(uo_('nField',{n:G.fieldN-q.fieldN}));
  if(ba && q.cross<2) N.push(uo_('nCross',{n:2-q.cross}));
  if(q.live<G.live && q.counted>=G.total) N.push(uo_('nLive',{n:G.live-q.live}));
  if(q.counted<G.total){ var left=G.total-q.counted; N.push(uo_('nCredits',{n:left, s:Math.max(1, Math.ceil(left/12))})); }
  if(!(rec && rec.form)) N.push(uo_('nForm'));
  return N; }
function uoTileSub_(){ var d=S.uo && S.uo.d; if(!d || !d.schools || !d.schools.length) return uo_('tile');
  var p=uoProgress_(d); return (p.goal==='ba'?'BA':'AA')+' · '+uo_('of',{n:p.counted, total:p.G.total}); }

/* ---------- load and save ---------- */
function uoLoad_(){ var U=S.uo; if(U.user && U.user!==S.auth.user){ S.uo=U=uoFresh_(); } if(U.loading || U.d) return; U.loading=true; U.err=''; U.user=S.auth.user;
  run('uofnGet',[S.auth.user,S.auth.pin],function(r){ U.loading=false; if(!r || !r.ok){ U.err='load'; render(); return; } U.d=r.rec||{ goal:'aa', schools:[], form:false, advisor:'' }; render(); },
    function(){ U.loading=false; U.err='load'; render(); }); }
function uoSave_(now){ var U=S.uo; clearTimeout(U.saveT); var go=function(){ if(!U.d) return; if(U.busy){ U.again=true; return; } U.busy=true;
    var next=function(){ U.busy=false; if(U.again){ U.again=false; go(); } };
    run('uofnSave',[S.auth.user,S.auth.pin,U.d],function(r){ if(!r || !r.ok) showMsg(t('Could not save — check your connection and try again.')); else if(r.rec) U.d.updated=r.rec.updated; next(); },
      function(){ showMsg(t('Could not save — check your connection and try again.')); next(); }); };
  if(now) go(); else U.saveT=setTimeout(go, 800); }
function uoOpen_(from){ S.uo.from=from||'tests'; S.uo.form=null; S.view='uofn'; render(); window.scrollTo(0,0); }

/* ---------- the page ---------- */
function uofnHtml_(){ var U=S.uo;
  var h='<button class="linkbtn" id="uoBack">'+esc(uo_('back'))+'</button><div class="card" id="uoPage"><h3 style="margin-top:0">🎓 '+esc(uo_('title'))+'</h3><p class="sub">'+esc(uo_('intro'))+'</p>';
  if(!U.d){
    return h+(U.err ? '<p class="sub">'+esc(uo_('loadErr'))+'</p><button class="btn" id="uoRetry">'+esc(uo_('again'))+'</button>' : '<p class="sub">'+esc(uo_('loading'))+'</p>')+'</div>'; }
  var d=U.d, p=uoProgress_(d), q=uoProgress_(d, true), G=p.G, pct=Math.min(100, Math.round(p.counted/G.total*100)), qpct=Math.min(100, Math.round(q.counted/G.total*100));
  h+='<div class="uoGoal" id="uoGoal">'+['aa','ba'].map(function(g){ return '<button class="chip'+(p.goal===g?' on':'')+'" data-uogoal="'+g+'" aria-pressed="'+(p.goal===g)+'">'+esc(uo_(g))+' · '+UO_GOALS[g].total+'</button>'; }).join('')+'</div>';
  h+='<div class="uoMeter" id="uoMeter"><div class="uoBig"><b id="uoCredits">'+p.counted+'</b><span>/ '+G.total+'</span></div><div class="uoBar" role="img" aria-label="'+esc(uo_('of',{n:p.counted,total:G.total}))+'"><i class="plan" style="width:'+qpct+'%"></i><i style="width:'+pct+'%"></i></div>'+
    '<p class="sub" id="uoLeft">'+esc(p.counted>=G.total ? uo_('done') : uo_('left',{n:G.total-p.counted, s:Math.max(1,Math.ceil((G.total-p.counted)/12))}))+'</p>'+
    (q.counted>p.counted ? '<p class="sub" id="uoWithPlan">'+esc(uo_('withPlan',{n:q.counted, total:G.total}))+'</p>' : '')+'</div>';
  h+='<h4 class="uoHead">'+esc(uo_('rules'))+'</h4><div class="uoRules" id="uoRules">'+uoRules_(d).map(function(r, i){ var mark=r[0]===null ? 'ℹ️' : r[0] ? '✅' : '⬜';
    return '<div class="uoRule'+(r[0]?' ok':'')+'" data-uorule="'+i+'"><span aria-hidden="true">'+mark+'</span><div>'+esc(r[1])+(r[2] ? '<small> · '+esc(r[2])+'</small>' : '')+'</div></div>'; }).join('')+'</div>';
  var nx=uoNext_(d); if(nx.length) h+='<h4 class="uoHead">'+esc(uo_('next'))+'</h4><ol class="uoNext" id="uoNext">'+nx.map(function(x){ return '<li>'+esc(x)+'</li>'; }).join('')+'</ol>';
  h+='<h4 class="uoHead">'+esc(uo_('schools'))+'</h4>'+uoTrHtml_()+'<div id="uoSchools">';
  var list=(d.schools||[]).slice().sort(function(a, b){ return (a.year||9999)-(b.year||9999); });
  if(!list.length && !U.form) h+='<p class="sub" id="uoNone">'+esc(uo_('none'))+'</p>';
  list.forEach(function(x){ if(U.form && U.form.id===x.id){ h+=uoFormHtml_(); return; }
    var st=x.status==='done' ? uo_('sDone') : x.status==='now' ? uo_('sNow') : uo_('sPlan');
    h+='<div class="uoSchool '+x.status+'" data-uoschool="'+esc(x.id)+'"><div><b>'+esc(uoName_(x))+'</b><span class="pmeta">'+esc([x.year||'', x.where||''].filter(Boolean).join(' · '))+'</span>'+
      '<span class="pmeta">'+esc(uo_('credits',{n:(+x.lec||0)}))+((+x.field||0) ? ' '+esc(uo_('out',{n:+x.field})) : '')+(x.transfer?' · '+esc(uo_('tShort')):'')+'</span></div>'+
      '<span class="uoSt">'+esc(st)+'</span>'+(U.form ? '' : '<button class="linkbtn" data-uoedit="'+esc(x.id)+'">'+esc(uo_('edit'))+'</button>')+'</div>'; });
  if(U.form && !U.form.id) h+=uoFormHtml_();
  h+='</div>'+(U.form ? '' : '<button class="btn" id="uoAdd">'+esc(uo_('add'))+'</button>');
  h+='<label class="chk uoForm" style="margin-top:14px"><input type="checkbox" id="uoFormDone"'+(d.form?' checked':'')+'> '+esc(uo_('form'))+'</label>'+
    '<label class="f" for="uoAdvisor">'+esc(uo_('advisor'))+'</label><input id="uoAdvisor" maxlength="120" value="'+esc(d.advisor||'')+'">';
  if(list.length) h+='<button class="btn ghost" id="uoCopy" style="margin-top:10px">'+esc(uo_('copy'))+'</button>';
  return h+'<p class="sub" style="margin-top:12px">'+esc(uo_('fine'))+'</p></div>'; }
function uoFormHtml_(){ var f=S.uo.form, G=(S.uo.d&&S.uo.d.goal)==='ba';
  var opt=function(here){ return UO_KINDS.filter(function(k){ return !!k[5]===here; }).map(function(k){ return '<option value="'+k[0]+'"'+(f.kind===k[0]?' selected':'')+'>'+esc(k[1])+'</option>'; }).join(''); };
  return '<div class="uoEdit" id="uoEdit"><label class="f" for="uoKind">'+esc(uo_('which'))+'</label><select id="uoKind"><optgroup label="'+esc(uo_('here'))+'">'+opt(true)+'</optgroup><optgroup label="UofN">'+opt(false)+'</optgroup></select>'+
    (f.kind==='other' ? '<label class="f" for="uoName">'+esc(uo_('name'))+'</label><input id="uoName" maxlength="120" value="'+esc(f.name||'')+'">' : '')+
    '<div class="uoTwo"><div><label class="f" for="uoYear">'+esc(uo_('year'))+'</label><input id="uoYear" type="number" inputmode="numeric" min="1960" max="2045" value="'+esc(f.year||'')+'"></div>'+
      '<div><label class="f" for="uoWhere">'+esc(uo_('where'))+'</label><input id="uoWhere" maxlength="80" value="'+esc(f.where||'')+'"></div></div>'+
    '<div class="uoTwo"><div><label class="f" for="uoLec">'+esc(uo_('lec'))+'</label><input id="uoLec" type="number" inputmode="numeric" min="0" max="48" value="'+esc(f.lec)+'"></div>'+
      '<div><label class="f" for="uoField">'+esc(uo_('field'))+'</label><input id="uoField" type="number" inputmode="numeric" min="0" max="36" value="'+esc(f.field)+'"></div></div>'+
    '<label class="f">'+esc(uo_('status'))+'</label><div class="uoGoal">'+[['done','sDone'],['now','sNow'],['plan','sPlan']].map(function(s){ return '<button class="chip'+(f.status===s[0]?' on':'')+'" data-uostatus="'+s[0]+'">'+esc(uo_(s[1]))+'</button>'; }).join('')+'</div>'+
    '<label class="chk"><input type="checkbox" id="uoLive"'+(f.live!==false?' checked':'')+'> '+esc(uo_('live'))+'</label>'+
    '<label class="chk"><input type="checkbox" id="uoTransfer"'+(f.transfer?' checked':'')+'> '+esc(uo_('transfer'))+'</label>'+
    (G ? '<label class="chk"><input type="checkbox" id="uoCross"'+(f.cross?' checked':'')+'> '+esc(uo_('cross'))+'</label>' : '')+
    '<div class="uoBtns"><button class="btn" id="uoSave">'+esc(uo_('save'))+'</button><button class="btn ghost" id="uoCancel">'+esc(uo_('cancel'))+'</button>'+(f.id ? '<button class="linkbtn danger" id="uoDel">'+esc(uo_('del'))+'</button>' : '')+'</div></div>'; }
function uoKeep_(){ var f=S.uo.form, $=function(id){ return document.getElementById(id); }; if(!f) return;
  var v=function(id){ var e=$(id); return e ? e.value : undefined; };
  if($('uoName')) f.name=v('uoName'); if($('uoYear')) f.year=v('uoYear'); if($('uoWhere')) f.where=v('uoWhere'); if($('uoLec')) f.lec=v('uoLec'); if($('uoField')) f.field=v('uoField');
  if($('uoLive')) f.live=$('uoLive').checked; if($('uoTransfer')) f.transfer=$('uoTransfer').checked; if($('uoCross')) f.cross=$('uoCross').checked; }
function bindUofn_(){ if(S.view!=='uofn') return; var U=S.uo, $=function(id){ return document.getElementById(id); };
  var bk=$('uoBack'); if(bk) bk.onclick=function(){ if(U.from==='jobs' && typeof jpOpen_==='function') jpOpen_('game'); else if(typeof testsOpen_==='function') testsOpen_('home'); else { S.view='week'; render(); } };
  var rt=$('uoRetry'); if(rt) rt.onclick=function(){ U.err=''; uoLoad_(); };
  bindUoTr_();
  if(!U.d){ if(!U.loading && !U.err) uoLoad_(); return; } var d=U.d;
  document.querySelectorAll('[data-uogoal]').forEach(function(b){ b.onclick=function(){ uoKeep_(); d.goal=b.getAttribute('data-uogoal'); uoSave_(); render(); }; });
  var add=$('uoAdd'); if(add) add.onclick=function(){ var k=uoKind_((d.schools||[]).some(function(x){ return x.kind==='dts'; }) ? 'dbs' : 'dts');
    U.form={ id:'', kind:k[0], name:'', year:'', where:'', lec:k[2], field:k[3], status:'done', live:true, transfer:false, cross:false }; render(); };
  document.querySelectorAll('[data-uoedit]').forEach(function(b){ b.onclick=function(){ var x=(d.schools||[]).filter(function(s){ return s.id===b.getAttribute('data-uoedit'); })[0]; if(x){ U.form=JSON.parse(JSON.stringify(x)); render(); } }; });
  var kind=$('uoKind'); if(kind) kind.onchange=function(){ uoKeep_(); var k=uoKind_(kind.value); U.form.kind=k[0]; U.form.lec=k[2]; U.form.field=k[3]; render(); };
  document.querySelectorAll('[data-uostatus]').forEach(function(b){ b.onclick=function(){ uoKeep_(); U.form.status=b.getAttribute('data-uostatus'); render(); }; });
  var cn=$('uoCancel'); if(cn) cn.onclick=function(){ U.form=null; render(); };
  var sv=$('uoSave'); if(sv) sv.onclick=function(){ uoKeep_(); var f=U.form, rec={ id:f.id||('s'+Date.now().toString(36)+Math.random().toString(36).slice(2,6)), kind:f.kind, name:f.kind==='other' ? String(f.name||'').trim() : '',
      year:f.year ? Number(f.year) : '', where:String(f.where||'').trim(), lec:Math.max(0, Math.min(48, Number(f.lec)||0)), field:Math.max(0, Math.min(36, Number(f.field)||0)), status:f.status, live:f.live!==false, transfer:!!f.transfer, cross:!!f.cross };
    d.schools=(d.schools||[]).filter(function(x){ return x.id!==rec.id; }).concat([rec]); U.form=null; uoSave_(true); if(typeof gpTap==='function') gpTap(); render(); };
  var dl=$('uoDel'); if(dl) dl.onclick=function(){ if(typeof gpAsk_==='function' && !gpAsk_(uo_('delQ'))) return; var id=U.form.id; d.schools=(d.schools||[]).filter(function(x){ return x.id!==id; }); U.form=null; uoSave_(true); render(); };
  var cp=$('uoCopy'); if(cp) cp.onclick=function(){ var txt=uoSummary_(d); if(typeof gpCopyText_==='function') gpCopyText_(txt); else if(navigator.clipboard) navigator.clipboard.writeText(txt); showMsg(uo_('copied')); };
  var fd=$('uoFormDone'); if(fd) fd.onchange=function(){ uoKeep_(); d.form=fd.checked; uoSave_(); render(); };
  var ad=$('uoAdvisor'); if(ad) ad.oninput=function(){ d.advisor=ad.value; uoSave_(); };
}

/* ---------- Read my transcript (api.js "Read my transcript") ---------- the file goes to uofnDoc, Claude reads it in the background
   (voice-background.js, kind 'uofn'), the page asks voiceResult, then shows what was found to tick before it is added. */
var UO_TR_TX = {
  btn:{en:'📄 Read my transcript',km:'📄 អានប្រតិចារិករបស់ខ្ញុំ'},
  why:{en:'Add your UofN transcript (a PDF or a photo) and your schools are filled in for you to check.',km:'បន្ថែមប្រតិចារិក UofN របស់អ្នក (PDF ឬរូបថត) ហើយសាលារបស់អ្នកនឹងត្រូវបំពេញឲ្យអ្នកពិនិត្យ។'},
  many:{en:'Took several screenshots? Pick them all at once (up to 6) — they are read together as one transcript.',km:'ថតរូបអេក្រង់ច្រើន? ជ្រើសរើសទាំងអស់ក្នុងពេលតែមួយ (រហូតដល់ ៦) — ពួកវានឹងត្រូវអានរួមគ្នាជាប្រតិចារិកតែមួយ។'},
  busyN:{en:'Reading your {n} pictures together… this can take up to a minute.',km:'កំពុងអានរូបភាព {n} របស់អ្នករួមគ្នា… អាចចំណាយពេលរហូតដល់មួយនាទី។'},
  e_six:{en:'Up to 6 pictures at a time.',km:'រហូតដល់ ៦ រូបភាពក្នុងមួយដង។'},
  priv:{en:'It is read by Claude (Anthropic) on the base’s account and not kept afterwards. No UofN password is ever asked for.',km:'វាត្រូវបានអានដោយ Claude (Anthropic) លើគណនីរបស់មូលដ្ឋាន ហើយមិនរក្សាទុកក្រោយមកទេ។ មិនដែលសុំពាក្យសម្ងាត់ UofN ឡើយ។'},
  how:{en:'No transcript? Ask your school’s registrar or the UofN registrar for one.',km:'គ្មានប្រតិចារិក? សុំពីអ្នកចុះឈ្មោះរបស់សាលា ឬអ្នកចុះឈ្មោះ UofN។'},
  busy:{en:'Reading your transcript… this can take up to a minute.',km:'កំពុងអានប្រតិចារិករបស់អ្នក… អាចចំណាយពេលរហូតដល់មួយនាទី។'},
  found:{en:'FOUND ON YOUR TRANSCRIPT — CHECK, THEN ADD',km:'រកឃើញលើប្រតិចារិករបស់អ្នក — ពិនិត្យ រួចបន្ថែម'},
  dup:{en:'Already in your list',km:'មានក្នុងបញ្ជីរបស់អ្នករួចហើយ'},
  add:{en:'Add {n} schools',km:'បន្ថែម {n} សាលា'}, cancel:{en:'Cancel',km:'បោះបង់'},
  added:{en:'{n} schools added — edit any that need it.',km:'បានបន្ថែម {n} សាលា — កែសាលាណាដែលត្រូវការ។'},
  nothing:{en:'No UofN courses were found in that file.',km:'រកមិនឃើញវគ្គ UofN ក្នុងឯកសារនោះទេ។'},
  as:{en:'read as',km:'អានជា'}, full:{en:'{n} left out: your list holds 40.',km:'{n} មិនបានបន្ថែម៖ បញ្ជីរបស់អ្នកមានបាន ៤០។'},
  e_too_big:{en:'That file is too big — try a photo of each page, or a smaller PDF.',km:'ឯកសារនោះធំពេក — សាកថតរូបទំព័រនីមួយៗ ឬ PDF តូចជាង។'},
  e_bad_file:{en:'Use a PDF or a photo (JPG or PNG).',km:'ប្រើ PDF ឬរូបថត (JPG ឬ PNG)។'},
  e_too_many:{en:'That’s enough reading for today — try again tomorrow.',km:'អានគ្រប់គ្រាន់សម្រាប់ថ្ងៃនេះហើយ — សាកម្តងទៀតថ្ងៃស្អែក។'},
  e_slow:{en:'It took too long — try again, or try a clearer photo.',km:'ចំណាយពេលយូរពេក — សាកម្តងទៀត ឬរូបថតច្បាស់ជាងនេះ។'},
  e_other:{en:'It couldn’t be read just now — try again in a moment.',km:'មិនអាចអានបានឥឡូវនេះទេ — សាកម្តងទៀតបន្តិចទៀត។'}
};
function uoT_(k, p){ var v=lx_(UO_TR_TX[k]); if(p) Object.keys(p).forEach(function(x){ v=v.split('{'+x+'}').join(p[x]); }); return v; }
var UO_TR_POLL=2000, UO_TR_WAIT=100000;
function uoTrOn_(){ return !!S.voiceOn && !S.demo; }
function uoTrHtml_(){ var U=S.uo, tr=U.tr||{};
  if(!uoTrOn_()) return '';
  if(tr.busy) return '<div class="uoTr" id="uoTrBusy"><span class="uoSpin" aria-hidden="true"></span> '+esc(tr.n>1 ? uoT_('busyN',{n:tr.n}) : uoT_('busy'))+'</div>';
  if(tr.found){ var n=tr.found.filter(function(x){ return x.pick; }).length;
    return '<div class="uoTr on" id="uoTrFound"><b class="uoHead">'+esc(uoT_('found'))+'</b>'+(tr.note ? '<p class="sub">'+esc(tr.note)+'</p>' : '')+
      (tr.found.length ? tr.found.map(function(x, i){
        return '<label class="uoTrRow'+(x.dup?' dup':'')+'" data-uotrrow="'+i+'"><input type="checkbox" data-uotrpick="'+i+'"'+(x.pick?' checked':'')+'><span><b>'+esc(uoName_(x))+'</b>'+
          '<small>'+esc([x.year||'', x.where||'', uo_('credits',{n:x.lec})+(x.field ? ' '+uo_('out',{n:x.field}) : '')].filter(Boolean).join(' · '))+'</small>'+
          (x.kind!=='other' && x.read ? '<small>'+esc(uoT_('as'))+' “'+esc(x.read)+'”</small>' : '')+(x.dup ? '<small class="uoDup">'+esc(uoT_('dup'))+'</small>' : '')+'</span></label>'; }).join('')
        : '<p class="sub" id="uoTrNone">'+esc(uoT_('nothing'))+'</p>')+
      '<div class="uoBtns">'+(n ? '<button class="btn" id="uoTrAdd">'+esc(uoT_('add',{n:n}))+'</button>' : '')+'<button class="btn ghost" id="uoTrCancel">'+esc(uoT_('cancel'))+'</button></div></div>'; }
  return '<div class="uoTr" id="uoTr"><p class="sub">'+esc(uoT_('why'))+'</p><label class="btn" id="uoTrOpen" for="uoTrFile">'+esc(uoT_('btn'))+'</label>'+
    '<input type="file" id="uoTrFile" accept="application/pdf,image/jpeg,image/png,image/webp,image/*" multiple hidden>'+
    '<p class="sub small" id="uoTrMany">'+esc(uoT_('many'))+'</p>'+
    (tr.err ? '<p class="uoTrErr" id="uoTrErr">'+esc(tr.err)+'</p>' : '')+'<p class="sub small">'+esc(uoT_('priv'))+' '+esc(uoT_('how'))+'</p></div>'; }
/* a photo is made smaller on the phone (2200px, JPEG); a PDF goes as it is */
function uoTrFile_(file, cb){
  var rd=new FileReader();
  if(file.type==='application/pdf'){ rd.onload=function(){ cb(String(rd.result).split(',')[1], 'application/pdf'); }; rd.onerror=function(){ cb(null); }; rd.readAsDataURL(file); return; }
  rd.onload=function(){ var img=new Image(); img.onload=function(){ var k=Math.min(1, 2200/Math.max(img.width, img.height)), c=document.createElement('canvas');
      c.width=Math.round(img.width*k); c.height=Math.round(img.height*k); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      cb(c.toDataURL('image/jpeg', 0.85).split(',')[1], 'image/jpeg'); };
    img.onerror=function(){ cb(null); }; img.src=rd.result; };
  rd.onerror=function(){ cb(null); }; rd.readAsDataURL(file); }
function uoTrErr_(code){ var U=S.uo; U.tr={ err:uoT_(UO_TR_TX['e_'+code] ? 'e_'+code : 'e_other') }; render(); }
/* parts = [{b64, mime}] — one file, or several pictures of one transcript, sent in order under one id */
function uoTrGo_(parts){ var U=S.uo;
  if(!parts || !parts.length || parts.some(function(p){ return !p.b64; })){ uoTrErr_('bad_file'); return; }
  var id=Array.from(crypto.getRandomValues(new Uint8Array(16))).map(function(x){ return ('0'+x.toString(16)).slice(-2); }).join('');
  var my=U.trN=(U.trN||0)+1, live=function(){ return S.uo.trN===my; };
  U.tr={ busy:true, n:parts.length }; render();
  var done=function(d){ if(!live()) return; clearTimeout(U.trT); clearTimeout(U.trP);
    if(!d || !d.ok){ uoTrErr_(d && d.err); return; }
    var have=(U.d && U.d.schools)||[];
    U.tr={ note:d.note||'', found:(d.schools||[]).map(function(x){ var dup=have.some(function(h){   /* the same school, the same name for "other", and no year that says otherwise */
        return h.kind===x.kind && (x.kind!=='other' || String(h.name||'').toLowerCase()===String(x.name||x.read||'').toLowerCase()) && (!x.year || !h.year || +h.year===+x.year); });
      return Object.assign({}, x, { dup:dup, pick:!dup }); }) };
    render(); };
  U.trT=setTimeout(function(){ if(live()) done({ ok:false, err:'slow' }); }, S.uoTrWait || UO_TR_WAIT);
  var poll=function(){ if(!live()) return;
    run('voiceResult',[S.auth.user,S.auth.pin,id], function(d){ if(!live()) return; if(d && d.ok && d.pending){ U.trP=setTimeout(poll, S.uoTrPoll || UO_TR_POLL); return; } done(d); },
      function(){ if(live()) U.trP=setTimeout(poll, (S.uoTrPoll || UO_TR_POLL)*2); }); };
  var send=function(i){ var p=parts[i], args=[S.auth.user,S.auth.pin,id,p.b64,p.mime].concat(parts.length>1 ? [i, parts.length] : []);
    run('uofnDoc', args, function(r){ if(!live()) return;
      if(!r || !r.ok){ clearTimeout(U.trT); uoTrErr_(r && r.err); return; }
      if(i+1<parts.length){ send(i+1); return; }
      read(); }, function(){ clearTimeout(U.trT); uoTrErr_('other'); }); };
  var read=function(){
    fetch('/.netlify/functions/voice-background', { method:'POST', headers:{ 'Content-Type':'application/json' }, body:JSON.stringify({ kind:'uofn', user:S.auth.user, pin:S.auth.pin, id:id }) })
      .then(function(res){ if(!live()) return;
        if(res.status===202 || res.ok) U.trP=setTimeout(poll, S.uoTrPoll || UO_TR_POLL);
        else run('uofnReadNow',[S.auth.user,S.auth.pin,id], done, function(){ done({ ok:false, err:'slow' }); }); },
        function(){ run('uofnReadNow',[S.auth.user,S.auth.pin,id], done, function(){ done({ ok:false, err:'slow' }); }); }); };
  send(0); }
function bindUoTr_(){ var U=S.uo, $=function(id){ return document.getElementById(id); };
  var f=$('uoTrFile'); if(f) f.onchange=function(){ var files=Array.prototype.slice.call(f.files||[]); if(!files.length) return;
    if(files.length>6){ U.tr={ err:uoT_('e_six') }; render(); return; }
    if(files.some(function(file){ return file.type && file.type!=='application/pdf' && file.type.indexOf('image/')!==0; })){ uoTrErr_('bad_file'); return; }
    var out=[], next=function(i){ if(i>=files.length){ uoTrGo_(out); return; }
      uoTrFile_(files[i], function(b64, mime){ out.push({ b64:b64, mime:mime }); next(i+1); }); };
    next(0); };
  document.querySelectorAll('[data-uotrpick]').forEach(function(c){ c.onchange=function(){ var x=U.tr && U.tr.found && U.tr.found[+c.getAttribute('data-uotrpick')]; if(x){ x.pick=c.checked; render(); } }; });
  var cn=$('uoTrCancel'); if(cn) cn.onclick=function(){ U.tr=null; render(); };
  var ad=$('uoTrAdd'); if(ad) ad.onclick=function(){ if(!U.d || !U.tr || !U.tr.found) return;
    var add=U.tr.found.filter(function(x){ return x.pick; }).map(function(x){ return { id:'s'+Date.now().toString(36)+Math.random().toString(36).slice(2,7), kind:x.kind, name:x.kind==='other' ? (x.name||x.read||'') : '',
      year:x.year||'', where:x.where||'', lec:+x.lec||0, field:+x.field||0, status:x.status==='now' ? 'now' : 'done', live:true, transfer:false, cross:false }; });
    var room=Math.max(0, 40-(U.d.schools||[]).length), fit=add.slice(0, room);
    U.d.schools=(U.d.schools||[]).concat(fit); U.tr=null; uoSave_(true);
    if(typeof gpConfetti==='function' && fit.length) gpConfetti(); showMsg(uoT_('added',{n:fit.length})+(add.length>fit.length ? ' '+uoT_('full',{n:add.length-fit.length}) : '')); render(); };
}

/* a plain summary to send a College Academic Advisor (English: UofN works in English) */
function uoSummary_(d){ var p=uoProgress_(d), q=uoProgress_(d, true), G=p.G, L=[];
  L.push('UofN degree planning — '+((S.me && S.me.name) || ''));
  L.push('Aiming for: '+(p.goal==='ba' ? 'Bachelor’s (BA/BS), 132 credits' : 'Associate’s (AA/AS), 77 credits')+(d.advisor ? ' · Advisor/college: '+d.advisor : ''));
  L.push('Credits done: '+p.counted+' of '+G.total+(q.counted>p.counted ? ' (with schools in progress or planned: '+q.counted+')' : ''));
  L.push(''); L.push('Schools:');
  (d.schools||[]).slice().sort(function(a, b){ return (a.year||9999)-(b.year||9999); }).forEach(function(x){
    L.push('• '+uoName_(x)+(x.year ? ', '+x.year : '')+(x.where ? ', '+x.where : '')+' — '+(+x.lec||0)+' lecture'+((+x.field||0) ? ' + '+x.field+' field' : '')+' credits'+
      (x.status==='done' ? '' : x.status==='now' ? ' (in progress)' : ' (planned)')+(x.transfer ? ' (transfer)' : '')); });
  L.push(''); L.push('Planning form filed: '+(d.form ? 'yes' : 'not yet'));
  return L.join('\n'); }
/* Everyone's plans (39-jobs.js): each person's degree progress, for Campus Leadership, HR and admins (jobPlansAll → uofn) */
function uoAllHtml_(d){ var U=(d && d.uofn) || {}, ids=(d.people||[]).filter(function(id){ return U[id]; });
  var h='<details class="card" id="uoAll"><summary><b>'+esc(uo_('allT',{n:ids.length}))+'</b></summary>';
  if(!ids.length) return h+'<p class="sub" style="margin-top:6px">'+esc(uo_('allNone'))+'</p></details>';
  var P={}; ids.forEach(function(id){ P[id]=uoProgress_(U[id]); });
  ids.sort(function(a, b){ return (P[b].counted/P[b].G.total)-(P[a].counted/P[a].G.total) || String(nameOf(a)).localeCompare(String(nameOf(b))); });
  h+='<p class="sub" style="margin-top:6px">'+esc(uo_('allHint'))+'</p>';
  ids.forEach(function(id){ var r=U[id], p=P[id], q=uoProgress_(r, true), pct=Math.min(100, Math.round(p.counted/p.G.total*100)), qpct=Math.min(100, Math.round(q.counted/p.G.total*100)), nx=uoNext_(r)[0];
    h+='<details class="uoAllOne" data-uoall="'+esc(id)+'"><summary><b>'+esc(nameOf(id))+'</b> <span class="pmeta">'+(p.goal==='ba'?'BA':'AA')+' · '+esc(uo_('of',{n:p.counted, total:p.G.total}))+'</span>'+
      '<span class="uoBar sm" aria-hidden="true"><i class="plan" style="width:'+qpct+'%"></i><i style="width:'+pct+'%"></i></span></summary>'+
      (r.schools||[]).slice().sort(function(a, b){ return (a.year||9999)-(b.year||9999); }).map(function(x){
        return '<div class="pmeta">• '+esc(uoName_(x))+(x.year ? ' · '+x.year : '')+' · '+esc(uo_('credits',{n:(+x.lec||0)+(+x.field||0)}))+(x.status==='done' ? '' : ' · '+esc(x.status==='now' ? uo_('sNow') : uo_('sPlan')))+'</div>'; }).join('')+
      (nx ? '<div class="pmeta" style="margin-top:4px"><b>'+esc(uo_('allNext'))+':</b> '+esc(nx)+'</div>' : '')+'</details>'; });
  return h+'</details>'; }
