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
   - **For coaching** (Dec 2026, Uriah: "a good coaching view for all of the strengths and Myers-Briggs in the teams … the Wheel of
     Life"): the mix also shows the four letter pairs with what the team's lean means (`dtcPairsHtml_`, `[data-dtcpair]`, Team →
     Personalities' own words) and who is in which group (`[data-dtcwho]`); the coach's copy (not a student's) adds **Wheels of
     life** (`dtcWheelHtml_`, `[data-dtcwheel]`: who shared, the team's average a part once three have shared, lowest first, and
     where to start), a line on how to coach each person by their type (`[data-dtctipfor]`), each one's lowest and strongest
     parts (`[data-dtcpw]`), and who still has tests to take (`[data-dtctodo]`).
   - **A teams page** (Dec 2026, Uriah: "split the students up into outreach teams … a teams page … similar to our base teams"):
     the page has 👥 Teams | 🧭 Strengths | ✏️ Arrange (`#dtcSeg`, `[data-dtctab]`, `S.dtcUi.tab`). Teams (`dtcStructHtml_`) is a
     box a team (`dtcBoxHtml_`, `[data-dtcbox]`: leaders, students with their type, strengths many share; a tap opens Strengths)
     and "Not on a team yet". Arrange (`dtcEditHtml_`, `S.dtcEd`, the DTS team and admins — the answer's `canArrange`): a quick
     start (`[data-dtcmake]`), a card a team (name, leaders, remove), every student with a chip a team (`[data-dtcput]`), share
     out (`#dtcDeal`), Save (`#dtcEdSave` → `dtsTeamsArrange`). A student's Team tab adds every team of their school
     (`#stuOutreachAll`, the boot's `outreachAll`). ☰ shows the page to whoever the boot's `dtsCoach` allows (`S.canDtsCoach`).
   Only what each person chose to share from their tests — never answers or scores; a wheel only when its owner said their
   leaders may see it. The words are inline {en, km} (DTC_TX, drafts). */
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
  pairs:{en:'How the team leans, pair by pair',km:'របៀបដែលក្រុមមានទំនោរ មួយគូម្តងៗ'}, who:{en:'Who is who',km:'នរណាជានរណា'},
  todo:{en:'Still to take the tests: {names}',km:'មិនទាន់ធ្វើតេស្ត៖ {names}'},
  coach:{en:'How to coach them',km:'របៀបបង្វឹកពួកគេ'},
  c_minds:{en:'Give the reason and the big picture, then room to solve it their own way. Ask for their ideas — and for the feelings of the people around them.',km:'ប្រាប់ហេតុផល និងរូបភាពធំ រួចទុកកន្លែងឲ្យពួកគេដោះស្រាយតាមរបៀបរបស់ខ្លួន។ សួររកគំនិតរបស់ពួកគេ — និងអារម្មណ៍របស់មនុស្សជុំវិញពួកគេ។'},
  c_hearts:{en:'Start with the person, then the task. Tell them what you see in them. Be gentle and clear with correction — they take it to heart.',km:'ចាប់ផ្តើមពីមនុស្ស រួចទើបការងារ។ ប្រាប់ពួកគេនូវអ្វីដែលអ្នកឃើញក្នុងពួកគេ។ កែតម្រូវដោយទន់ភ្លន់ និងច្បាស់លាស់ — ពួកគេយកវាទុកក្នុងចិត្ត។'},
  c_anchors:{en:'Be clear: what, by when, and what good looks like. Thank them for what they carry quietly. Warn them early when plans will change.',km:'ត្រូវច្បាស់លាស់៖ អ្វី ពេលណា និងលទ្ធផលល្អមើលទៅយ៉ាងណា។ អរគុណពួកគេចំពោះអ្វីដែលពួកគេទទួលបន្ទុកដោយស្ងៀមស្ងាត់។ ប្រាប់ពួកគេជាមុនពេលផែនការនឹងផ្លាស់ប្តូរ។'},
  c_movers:{en:'Keep it short and practical, and let them try it today. Give freedom inside clear limits, and help them finish what they start.',km:'និយាយឲ្យខ្លី និងជាក់ស្តែង ហើយឲ្យពួកគេសាកល្បងថ្ងៃនេះ។ ផ្តល់សេរីភាពក្នុងដែនកំណត់ច្បាស់លាស់ ហើយជួយពួកគេបញ្ចប់អ្វីដែលពួកគេចាប់ផ្តើម។'},
  wheels:{en:'🎡 Wheels of life',km:'🎡 កង់ជីវិត'}, wShared:{en:'{n} of {m} students have shared their wheels with their leaders',km:'សិស្ស {n} ក្នុងចំណោម {m} បានចែករំលែកកង់របស់ពួកគេជាមួយអ្នកដឹកនាំ'},
  wNone:{en:'Nobody has shared their wheels yet. Each student fills them in from their app (My Home → My two wheels of life) and chooses whether their leaders may see.',km:'មិនទាន់មាននរណាចែករំលែកកង់របស់ពួកគេទេ។ សិស្សម្នាក់ៗបំពេញវាពីកម្មវិធីរបស់ពួកគេ (ទំព័រដើម → កង់ជីវិតទាំងពីររបស់ខ្ញុំ) ហើយជ្រើសរើសថាអ្នកដឹកនាំអាចមើលបានឬទេ។'},
  wAvg:{en:'The team’s average, lowest first',km:'មធ្យមភាគរបស់ក្រុម ទាបបំផុតមុន'}, wFew:{en:'The team’s average shows once three students have shared.',km:'មធ្យមភាគរបស់ក្រុមនឹងបង្ហាញនៅពេលសិស្សបីនាក់បានចែករំលែក។'},
  wStart:{en:'Where to start as a team: {parts}',km:'កន្លែងដែលត្រូវចាប់ផ្តើមជាក្រុម៖ {parts}'},
  wCoachO:{en:'Outer parts: coach them — one small goal and the next step.',km:'ផ្នែកខាងក្រៅ៖ បង្វឹកពួកគេ — គោលដៅតូចមួយ និងជំហានបន្ទាប់។'},
  wCoachI:{en:'Inner parts: listen before you advise, pray with them, and bring in a counselor or pastor when it is heavy.',km:'ផ្នែកខាងក្នុង៖ ស្តាប់មុននឹងផ្តល់ដំបូន្មាន អធិស្ឋានជាមួយពួកគេ ហើយសុំជំនួយពីអ្នកប្រឹក្សា ឬគ្រូគង្វាលនៅពេលវាធ្ងន់។'},
  wLow:{en:'Lowest',km:'ទាបបំផុត'}, wHigh:{en:'Strongest',km:'ខ្លាំងបំផុត'}, wPriv:{en:'🎡 Wheels done — kept private',km:'🎡 បានធ្វើកង់ — រក្សាជាឯកជន'}, wNot:{en:'🎡 Wheels not done yet',km:'🎡 មិនទាន់ធ្វើកង់'},
  wKeep:{en:'What a student shared here is for walking with them — keep it between you and them.',km:'អ្វីដែលសិស្សបានចែករំលែកនៅទីនេះគឺសម្រាប់ដើរជាមួយពួកគេ — សូមរក្សាវារវាងអ្នក និងពួកគេ។'},
  tabTeams:{en:'Teams',km:'ក្រុម'}, tabStr:{en:'Strengths',km:'ចំណុចខ្លាំង'}, tabEdit:{en:'Arrange',km:'រៀបចំ'},
  structSub:{en:'Who leads each team and who is on it. Tap a team to see its strengths together.',km:'នរណាដឹកនាំក្រុមនីមួយៗ និងនរណានៅក្នុងក្រុម។ ចុចលើក្រុមដើម្បីមើលចំណុចខ្លាំងរួមគ្នា។'},
  leaders:{en:'Leaders',km:'អ្នកដឹកនាំ'}, noLeader:{en:'No leader yet',km:'មិនទាន់មានអ្នកដឹកនាំ'}, members:{en:'Students',km:'សិស្ស'}, nobody:{en:'Nobody yet',km:'មិនទាន់មាននរណា'},
  loose:{en:'Not on a team yet',km:'មិនទាន់នៅក្នុងក្រុម'}, people:{en:'{n} people',km:'{n} នាក់'}, menWomen:{en:'{m} men · {w} women',km:'ប្រុស {m} · ស្រី {w}'},
  seeStr:{en:'See its strengths ›',km:'មើលចំណុចខ្លាំង ›'},
  arrange:{en:'✏️ Arrange the teams',km:'✏️ រៀបចំក្រុម'}, arrangeFirst:{en:'Split the students into outreach teams',km:'បែងចែកសិស្សជាក្រុមចេញផ្សាយ'},
  edSub:{en:'Tap a team beside a student to put them on it. Nothing changes until you tap Save.',km:'ចុចលើក្រុមនៅក្បែរសិស្ស ដើម្បីដាក់គេក្នុងក្រុមនោះ។ គ្មានអ្វីផ្លាស់ប្តូរទេ រហូតដល់អ្នកចុច រក្សាទុក។'},
  edCount:{en:'{n} students · {k} not on a team yet',km:'សិស្ស {n} នាក់ · {k} នាក់មិនទាន់នៅក្នុងក្រុម'},
  edNoStu:{en:'No students accepted into this school yet. Once they are accepted in the portal (or added in Admin → Add people → Students) they show here.',km:'មិនទាន់មានសិស្សត្រូវបានទទួលចូលសាលានេះទេ។ ពេលគេត្រូវបានទទួលក្នុងវិបផតថល (ឬបន្ថែមក្នុង Admin → Add people → Students) គេនឹងបង្ហាញនៅទីនេះ។'},
  quick:{en:'Quick start: how many teams?',km:'ចាប់ផ្តើមរហ័ស៖ ចង់បានប៉ុន្មានក្រុម?'}, quickSub:{en:'Makes the teams and shares everyone out, men and women evenly. You can change anything after.',km:'បង្កើតក្រុម ហើយចែកគ្រប់គ្នា ប្រុសស្រីឲ្យស្មើគ្នា។ អ្នកអាចកែអ្វីក៏បាននៅពេលក្រោយ។'},
  teamN:{en:'Team {n}',km:'ក្រុម {n}'}, newTeam:{en:'New team’s name',km:'ឈ្មោះក្រុមថ្មី'}, addTeam:{en:'＋ Add team',km:'＋ បន្ថែមក្រុម'},
  deal:{en:'🔀 Share out those not on a team',km:'🔀 ចែកអ្នកដែលមិនទាន់មានក្រុម'}, addLeader:{en:'＋ Add a leader…',km:'＋ បន្ថែមអ្នកដឹកនាំ…'},
  dtsStaff:{en:'DTS staff',km:'បុគ្គលិក DTS'}, otherStaff:{en:'Other staff',km:'បុគ្គលិកផ្សេងទៀត'}, dropTeam:{en:'Remove this team',km:'ដកក្រុមនេះចេញ'},
  everyone:{en:'Every student',km:'សិស្សទាំងអស់'}, save:{en:'Save the teams',km:'រក្សាទុកក្រុម'}, saving:{en:'Saving…',km:'កំពុងរក្សាទុក…'}, cancel:{en:'Cancel',km:'បោះបង់'},
  saved:{en:'Saved. Students see their team in their app.',km:'បានរក្សាទុក។ សិស្សឃើញក្រុមរបស់គេក្នុងកម្មវិធី។'}, unsaved:{en:'Changes not saved yet',km:'ការផ្លាស់ប្តូរមិនទាន់រក្សាទុក'},
  e_name:{en:'Every team needs a name.',km:'ក្រុមនីមួយៗត្រូវមានឈ្មោះ។'}, e_same:{en:'Two teams have the same name: {name}',km:'ក្រុមពីរមានឈ្មោះដូចគ្នា៖ {name}'},
  e_numbers:{en:'“{name}” already has outreach numbers, so it stays. Take its students off instead.',km:'“{name}” មានលេខចេញផ្សាយរួចហើយ ដូច្នេះវានៅដដែល។ សូមដកសិស្សចេញជំនួសវិញ។'},
  e_save:{en:'Could not save. Try again.',km:'មិនអាចរក្សាទុកបាន។ សូមព្យាយាមម្តងទៀត។'},
  allTeams:{en:'👥 All the outreach teams',km:'👥 ក្រុមចេញផ្សាយទាំងអស់'}, allTeamsSub:{en:'Every team of your school: who leads it and who is on it.',km:'ក្រុមទាំងអស់នៃសាលារបស់អ្នក៖ នរណាដឹកនាំ និងនរណានៅក្នុងក្រុម។'},
  yours:{en:'Your team',km:'ក្រុមរបស់អ្នក'},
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
    h+=dtcPairsHtml_(withType);
    h+='<div class="dtcSec">'+esc(dtc_('who'))+'</div>'+Object.keys(GP_PGROUPS).filter(function(k){ return pc[k]; }).map(function(k){ var g=GP_PGROUPS[k];
      return '<div class="dtcWho" data-dtcwho="'+k+'"><b style="color:'+g.ink+'">'+esc(t(g.name))+'</b> '+esc(withType.filter(function(p){ var x=gpPGroupOf(p.type); return x && x.id===k; }).map(function(p){ return dtcFirst_(p.name)+' ('+p.type+')'; }).join(', '))+'</div>'; }).join('');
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
function dtcFirst_(n){ return String(n||'').trim().split(/\s+/)[0]||''; }
/* the four letter pairs: how many on each side, and what the lean tends to mean (Team → Personalities' own words) */
function dtcPairsHtml_(withType){
  if(typeof GP_PAXES==='undefined' || typeof TP_LEAN_TEXT==='undefined' || withType.length<2) return '';
  var n=withType.length;
  return '<details class="dtcFold" data-dtcfold="pairs"><summary>'+esc(dtc_('pairs'))+'</summary>'+GP_PAXES.map(function(ax, i){
    var a=withType.filter(function(p){ return p.type.charAt(i)===ax.a; }).length, b=n-a, pa=Math.round(a/n*100), lean=a/n>=TP_LEAN ? ax.a : (b/n>=TP_LEAN ? ax.b : '');
    return '<div class="pBar tpPair" data-dtcpair="'+ax.a+ax.b+'"><div class="pBarTop"><span><b>'+esc(t(ax.aName))+'</b> '+a+'</span><span>'+b+' <b>'+esc(t(ax.bName))+'</b></span></div>'+
      '<div class="pTrack tpSplit"><div class="pFill" style="left:0;width:'+pa+'%;background:var(--accent)"></div><div class="pFill" style="right:0;width:'+(100-pa)+'%;background:var(--faint)"></div></div>'+
      '<div class="tpLean">'+esc(t(lean ? TP_LEAN_TEXT[lean] : TP_MIXED))+'</div></div>'; }).join('')+'</details>';
}
/* the coach's copy only: the team's two wheels of life, from the students who said their leaders may see */
function dtcWheelHtml_(people){
  if(typeof swRank_!=='function') return '';
  var stu=people.filter(function(p){ return p.role!=='leader'; }), sh=stu.filter(function(p){ return p.wheel; });
  if(!stu.length) return '';
  var h='<div class="card dtcWheel" data-dtcwheel><b>'+esc(dtc_('wheels'))+'</b><p class="pmeta" style="margin:2px 0 0" data-dtcwshared>'+esc(dtc_('wShared',{n:sh.length, m:stu.length}))+'</p>';
  if(!sh.length) return h+'<p class="hint" style="margin:8px 0 0">'+esc(dtc_('wNone'))+'</p></div>';
  if(sh.length<3) h+='<p class="hint" style="margin:8px 0 0">'+esc(dtc_('wFew'))+'</p>';
  else {
    var rows=[]; ['o','i'].forEach(function(w){ swList_(w).forEach(function(s){ var v=sh.map(function(p){ return (p.wheel[w]||{})[s[0]]; }).filter(Boolean); if(v.length) rows.push({ w:w, id:s[0], v:Math.round(v.reduce(function(a,b){ return a+b; },0)/v.length*10)/10 }); }); });
    rows.sort(function(a,b){ return a.v-b.v; });
    var low=rows.slice(0,3);
    h+='<p class="dtcStart" data-dtcwstart>'+esc(dtc_('wStart',{parts:low.map(function(r){ return swName_(r)+' '+r.v; }).join(' · ')}))+'</p>'+
      (low.some(function(r){ return r.w==='o'; }) ? '<p class="hint" style="margin:4px 0 0">'+esc(dtc_('wCoachO'))+'</p>' : '')+
      (low.some(function(r){ return r.w==='i'; }) ? '<p class="hint" style="margin:4px 0 0">'+esc(dtc_('wCoachI'))+'</p>' : '')+
      '<details class="dtcFold" data-dtcfold="wheel"><summary>'+esc(dtc_('wAvg'))+'</summary>'+rows.map(function(r){
        return '<div class="swBar" data-dtcwavg="'+r.w+'|'+r.id+'"><span class="swBarName">'+esc(swName_(r))+' <small>'+esc(sw_(r.w==='o'?'outer':'inner'))+'</small></span><span class="swTrack"><i class="'+swTone_(r.v)+'" style="width:'+(r.v*10)+'%"></i></span><b>'+r.v+'</b><span class="swD"></span></div>'; }).join('')+'</details>';
  }
  return h+'<p class="hint" style="margin:8px 0 0">'+esc(dtc_('wKeep'))+'</p></div>';
}
/* under a person's row, for the coach: how to coach them, and their wheels */
function dtcCoachExtra_(p){
  var h='', g=p.type && typeof gpPGroupOf==='function' ? gpPGroupOf(p.type) : null;
  if(g) h+='<div class="dtcTipFor" data-dtctipfor="'+g.id+'"><b>💡 '+esc(dtc_('coach'))+'</b> '+esc(dtc_('c_'+g.id))+'</div>';
  if(p.role!=='leader' && typeof swRank_==='function'){
    if(p.wheel){ var R=swRank_(p.wheel), was=p.wheel.was, lo=R.slice(0,3), hi=R.slice().reverse().slice(0,2);
      var one=function(r){ var o=was && (was[r.w]||{})[r.id], d=o ? r.v-o : 0; return esc(swName_(r))+' <b class="swTxt '+swTone_(r.v)+'">'+r.v+'</b>'+(d ? '<span class="swD '+(d>0?'up':'down')+'">'+(d>0?'▲'+d:'▼'+(-d))+'</span>' : ''); };
      h+='<div class="dtcPw" data-dtcpw="shared"><div>🎡 <small>'+esc(dtc_('wLow'))+':</small> '+lo.map(one).join(' · ')+'</div><div><small>'+esc(dtc_('wHigh'))+':</small> '+hi.map(one).join(' · ')+' <small>· '+esc(swDay_(p.wheel.d))+'</small></div></div>'; }
    else h+='<div class="dtcPw pmeta" data-dtcpw="'+(p.wheelDone?'private':'none')+'">'+esc(dtc_(p.wheelDone ? 'wPriv' : 'wNot'))+'</div>';
  }
  return h;
}
function dtcPeopleHtml_(people, coach){
  return people.map(function(p){
    var badge=p.role==='leader' ? ' · 👑 '+esc(dtc_('leader')) : '';
    var extra=coach ? dtcCoachExtra_(p) : '';
    if(p.type || (p.top && p.top.length)){ var row=teamTestsRowsHtml_([{ name:p.name+(p.role==='leader' ? ' 👑' : ''), me:p.me, type:p.type, sex:p.sex, top:p.top, gifts:p.gifts }]); return extra ? row.replace(/<\/div>$/, extra+'</div>') : row; }
    return '<div class="card teamTestRow notyet" data-ttperson="'+esc(p.name)+'"><b>'+esc(p.name)+'</b>'+badge+'<div class="pmeta">'+esc(p.joined ? dtc_('noTests') : dtc_('notYet'))+'</div>'+extra+'</div>';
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
  var todo=ppl.filter(function(p){ return !p.type && !(p.top && p.top.length); });
  h+=dtcMixHtml_(ppl)+(mine ? '' : dtcWheelHtml_(ppl)+(todo.length && shared ? '<p class="hint dtcTodo" data-dtctodo>'+esc(dtc_('todo',{names:todo.map(function(p){ return dtcFirst_(p.name); }).join(', ')}))+'</p>' : ''))+dtcPeopleHtml_(ppl, !mine);
  return '<div class="dtcTeamWrap">'+h+'</div>';
}
/* ---- the coach view ---- */
function dtcLoad_(){
  if(S.dtc && (S.dtc.busy || S.dtc.d)) return;
  S.dtc={ busy:true };
  run('dtsCoach',[S.auth.user, S.auth.pin, 'poipet'], function(d){ S.dtc={ d:(d && d.ok) ? d : null, err:!(d && d.ok) }; if(S.view==='dtscoach') render(); }, function(){ S.dtc={ err:true }; if(S.view==='dtscoach') render(); });
}
/* ---- the structure: a box a team, like Team → Structure (Dec 2026, Uriah: "a teams page basically for the outreach team,
   similar to our base teams, where it shows the structure, the teams, and their strengths") ---- */
function dtcChip_(p){
  var g=p.type && typeof gpPGroupOf==='function' ? gpPGroupOf(p.type) : null;
  return '<span class="dtcChip'+(p.me ? ' me' : '')+(p.joined===false ? ' off' : '')+'">'+esc(p.name)+(p.type ? ' <i'+(g ? ' style="color:'+g.ink+'"' : '')+'>'+esc(p.type)+'</i>' : '')+'</span>';
}
function dtcBoxHtml_(tm, go){
  var ppl=tm.people||[], L=ppl.filter(function(p){ return p.role==='leader'; }), M=ppl.filter(function(p){ return p.role!=='leader'; });
  var mine=ppl.some(function(p){ return p.me; }), m=M.filter(function(p){ return p.sex==='male'; }).length, w=M.filter(function(p){ return p.sex==='female'; }).length;
  var ids={}; ppl.forEach(function(p){ (p.top||[]).forEach(function(id){ ids[id]=(ids[id]||0)+1; }); });
  var top=Object.keys(ids).filter(function(id){ return ids[id]>1; }).sort(function(x,y){ return ids[y]-ids[x]; }).slice(0,3);
  return '<div class="orgBox dtcBox'+(mine ? ' top' : '')+'" data-dtcbox="'+esc(tm.id)+'"'+(go ? ' data-dtcgo="'+esc(tm.id)+'" role="button" tabindex="0"' : '')+'>'+
    '<div class="dtcBoxHead"><b>🧭 '+esc(tm.name)+'</b><span class="pmeta">'+(mine && !go ? esc(dtc_('yours'))+' · ' : '')+esc(dtc_('people',{n:ppl.length}))+'</span></div>'+
    '<div class="dtcSec">👑 '+esc(dtc_('leaders'))+'</div><div class="dtcChips">'+(L.length ? L.map(dtcChip_).join('') : '<span class="pmeta">'+esc(dtc_('noLeader'))+'</span>')+'</div>'+
    '<div class="dtcSec">'+esc(dtc_('members'))+(m+w ? ' · '+esc(dtc_('menWomen',{m:m, w:w})) : '')+'</div><div class="dtcChips">'+(M.length ? M.map(dtcChip_).join('') : '<span class="pmeta">'+esc(dtc_('nobody'))+'</span>')+'</div>'+
    (top.length && typeof gsChipHtml==='function' ? '<div class="dtcSec">'+esc(dtc_('shareMost'))+'</div><div class="sChips homeTileChips">'+top.map(function(id,i){ return gsChipHtml(id,i+1); }).join('')+'</div>' : '')+
    (go ? '<div class="pmeta dtcBoxGo">'+esc(dtc_('seeStr'))+'</div>' : '')+'</div>';
}
function dtcUi_(){ return S.dtcUi || (S.dtcUi={ tab:'teams' }); }
function dtcLooseOf_(D, schoolId){
  var on={}; (D.teams||[]).forEach(function(tm){ (tm.people||[]).forEach(function(p){ if(p.cid) on[p.cid]=1; }); });
  return (D.students||[]).filter(function(x){ return x.schoolId===schoolId && !on[x.id]; });
}
function dtcStructHtml_(D){
  var teams=D.teams||[], h='<p class="sub" style="margin:0 0 8px">'+esc(dtc_('structSub'))+'</p>', any=false;
  (D.schools||[]).forEach(function(sc){
    var ts=teams.filter(function(x){ return x.schoolId===sc.id; }), loose=D.canArrange ? dtcLooseOf_(D, sc.id) : [];
    if(!ts.length && !loose.length) return; any=true;
    h+='<h3 class="dtcSchool">'+esc('DTS · '+sc.label)+'</h3><div class="dtcStruct" data-dtcstruct="'+esc(sc.id)+'">'+ts.map(function(x){ return dtcBoxHtml_(x, true); }).join('')+
      (loose.length ? '<div class="orgBox loose dtcBox" data-dtcloose="'+esc(sc.id)+'"><div class="dtcBoxHead"><b>'+esc(dtc_('loose'))+'</b><span class="pmeta">'+loose.length+'</span></div><div class="dtcChips">'+
        loose.map(function(x){ return dtcChip_({ name:x.name, type:x.type, joined:x.joined }); }).join('')+'</div></div>' : '')+'</div>';
  });
  if(!any) h+='<div class="card"><p class="sub" style="margin:0" id="dtcNone">'+esc(dtc_('none'))+'</p></div>';
  if(D.canArrange) h+='<button class="btn" id="dtcArrange" type="button" style="margin-top:10px">'+esc(any && teams.length ? dtc_('arrange') : '✏️ '+dtc_('arrangeFirst'))+'</button>';
  return h;
}
/* ---- arranging: every student with a chip a team (the DTS team and admins) ---- */
function dtcEdStart_(D, schoolId){
  var scs=D.schools||[]; if(!schoolId || !scs.some(function(x){ return x.id===schoolId; })) schoolId=(scs.filter(function(x){ return (D.students||[]).some(function(st){ return st.schoolId===x.id; }); })[0] || scs[scs.length-1] || {}).id || '';
  S.dtcEd={ schoolId:schoolId, n:0, dirty:false, teams:(D.teams||[]).filter(function(x){ return x.schoolId===schoolId; }).map(function(tm){
    return { key:tm.id, id:tm.id, name:tm.name, leaders:(tm.people||[]).filter(function(p){ return p.sid; }).map(function(p){ return p.sid; }), students:(tm.people||[]).filter(function(p){ return p.cid; }).map(function(p){ return p.cid; }) }; }) };
  dtcUi_().tab='edit';
}
function dtcEdLive_(){ return (S.dtcEd.teams||[]).filter(function(x){ return !x.drop; }); }
function dtcEdTeamOf_(cid){ return dtcEdLive_().filter(function(x){ return x.students.indexOf(cid)>-1; })[0] || null; }
function dtcEdStudents_(){ var D=(S.dtc||{}).d||{}, E=S.dtcEd; return (D.students||[]).filter(function(x){ return x.schoolId===E.schoolId; }); }
function dtcEdAdd_(name){ var E=S.dtcEd; E.n++; E.teams.push({ key:'n'+E.n+'_'+Date.now(), id:'', name:name, leaders:[], students:[] }); E.dirty=true; }
function dtcEdDeal_(){
  var live=dtcEdLive_(); if(!live.length) return;
  var sexOf={}; dtcEdStudents_().forEach(function(x){ sexOf[x.id]=x.sex||''; });
  var loose=dtcEdStudents_().filter(function(x){ return !dtcEdTeamOf_(x.id); });
  ['male','female',''].forEach(function(sx){
    loose.filter(function(x){ return (x.sex||'')===sx; }).forEach(function(x){
      var best=live.slice().sort(function(a,b){ var ca=a.students.filter(function(c){ return sexOf[c]===sx; }).length, cb=b.students.filter(function(c){ return sexOf[c]===sx; }).length; return ca-cb || a.students.length-b.students.length; })[0];
      best.students.push(x.id); S.dtcEd.dirty=true; });
  });
}
function dtcEditHtml_(D){
  var E=S.dtcEd, scs=D.schools||[], studs=dtcEdStudents_(), live=dtcEdLive_(), staff=D.staff||[], nameOf={}; staff.forEach(function(x){ nameOf[x.id]=x.name; });
  var loose=studs.filter(function(x){ return !dtcEdTeamOf_(x.id); });
  var h='<p class="sub" style="margin:0 0 8px">'+esc(dtc_('edSub'))+'</p>';
  if(scs.length>1) h+='<div class="dtcChips" style="margin-bottom:8px">'+scs.map(function(sc){ return '<button type="button" class="hospChip'+(sc.id===E.schoolId ? ' on' : '')+'" data-dtcedschool="'+esc(sc.id)+'">'+esc(sc.label)+'</button>'; }).join('')+'</div>';
  h+='<p class="pmeta" id="dtcEdCount" style="margin:0 0 8px"><b>'+esc(dtc_('edCount',{n:studs.length, k:loose.length}))+'</b></p>';
  if(!studs.length) h+='<div class="card"><p class="sub" style="margin:0" id="dtcEdNoStu">'+esc(dtc_('edNoStu'))+'</p></div>';
  if(!live.length && studs.length) h+='<div class="card" id="dtcQuick"><b>'+esc(dtc_('quick'))+'</b><p class="pmeta" style="margin:4px 0 8px">'+esc(dtc_('quickSub'))+'</p><div class="dtcChips">'+[2,3,4,5,6].map(function(n){ return '<button type="button" class="hospChip" data-dtcmake="'+n+'">'+n+'</button>'; }).join('')+'</div></div>';
  h+=live.map(function(tm){
    var m=0, w=0; tm.students.forEach(function(c){ var st=studs.filter(function(x){ return x.id===c; })[0]; if(st && st.sex==='male') m++; else if(st && st.sex==='female') w++; });
    var free=staff.filter(function(x){ return tm.leaders.indexOf(x.id)===-1; }), opt=function(x){ return '<option value="'+esc(x.id)+'">'+esc(x.name)+'</option>'; };
    return '<div class="card dtcEdTeam" data-dtcedteam="'+esc(tm.key)+'"><input class="dtcEdName" type="text" maxlength="80" value="'+esc(tm.name)+'" data-dtcname="'+esc(tm.key)+'" aria-label="'+esc(dtc_('newTeam'))+'">'+
      '<div class="pmeta" data-dtcedn="'+esc(tm.key)+'">'+esc(dtc_('members'))+': <b>'+tm.students.length+'</b>'+(m+w ? ' · '+esc(dtc_('menWomen',{m:m, w:w})) : '')+'</div>'+
      '<div class="dtcSec">👑 '+esc(dtc_('leaders'))+'</div><div class="dtcChips">'+tm.leaders.map(function(id){ return '<button type="button" class="hospChip on" data-dtclrm="'+esc(tm.key+'|'+id)+'">'+esc(nameOf[id]||'?')+' ✕</button>'; }).join('')+
      '<select class="dtcEdSel" data-dtcladd="'+esc(tm.key)+'"><option value="">'+esc(dtc_('addLeader'))+'</option><optgroup label="'+esc(dtc_('dtsStaff'))+'">'+free.filter(function(x){ return x.dts; }).map(opt).join('')+'</optgroup><optgroup label="'+esc(dtc_('otherStaff'))+'">'+free.filter(function(x){ return !x.dts; }).map(opt).join('')+'</optgroup></select></div>'+
      '<button type="button" class="btn ghost small" data-dtcdrop="'+esc(tm.key)+'" style="margin-top:8px">'+esc(dtc_('dropTeam'))+'</button></div>';
  }).join('');
  h+='<div class="card dtcEdNew"><input type="text" id="dtcNewName" maxlength="80" placeholder="'+esc(dtc_('newTeam'))+'" value="'+esc(E.newName||'')+'"><button type="button" class="btn small" id="dtcNewAdd">'+esc(dtc_('addTeam'))+'</button></div>';
  if(live.length && loose.length) h+='<button type="button" class="btn ghost" id="dtcDeal" style="margin-bottom:10px">'+esc(dtc_('deal'))+'</button>';
  if(studs.length && live.length){
    var row=function(x){ var cur=dtcEdTeamOf_(x.id), g=x.type && typeof gpPGroupOf==='function' ? gpPGroupOf(x.type) : null;
      return '<div class="dtcEdRow'+(cur ? '' : ' loose')+'" data-dtcedstu="'+esc(x.id)+'"><div class="dtcEdWho"><b>'+esc(x.name)+'</b> <span class="pmeta">'+(x.sex==='male' ? '♂' : x.sex==='female' ? '♀' : '')+(x.type ? ' <i'+(g ? ' style="color:'+g.ink+'"' : '')+'>'+esc(x.type)+'</i>' : '')+'</span></div><div class="dtcChips">'+
        live.map(function(tm){ return '<button type="button" class="hospChip'+(cur===tm ? ' on' : '')+'" aria-pressed="'+(cur===tm)+'" data-dtcput="'+esc(x.id+'|'+tm.key)+'">'+esc(tm.name||'?')+'</button>'; }).join('')+'</div></div>'; };
    h+='<div class="card" id="dtcEdList">'+(loose.length ? '<div class="dtcSec">'+esc(dtc_('loose'))+' · '+loose.length+'</div>'+loose.map(row).join('') : '')+
      '<div class="dtcSec">'+esc(dtc_('everyone'))+'</div>'+studs.filter(function(x){ return dtcEdTeamOf_(x.id); }).map(row).join('')+'</div>';
  }
  h+='<div class="dtcEdBar"><span class="pmeta" id="dtcEdDirty">'+(E.dirty ? esc(dtc_('unsaved')) : '')+'</span><button type="button" class="btn ghost small" id="dtcEdCancel">'+esc(dtc_('cancel'))+'</button><button type="button" class="btn small" id="dtcEdSave"'+(E.busy ? ' disabled' : '')+'>'+esc(E.busy ? dtc_('saving') : dtc_('save'))+'</button></div>';
  return '<div id="dtcEdit">'+h+'</div>';
}
function dtcEdSave_(){
  var E=S.dtcEd; if(!E || E.busy) return;
  var live=dtcEdLive_(); if(live.some(function(x){ return !String(x.name||'').trim(); })){ showMsg(dtc_('e_name')); return; }
  E.busy=true; render();
  var teams=E.teams.filter(function(x){ return x.id || !x.drop; }).map(function(x){ return { id:x.id, name:String(x.name||'').trim(), leaders:x.leaders, students:x.students, drop:!!x.drop }; });
  var fail=function(d){ E.busy=false; showMsg(d && d.err==='has_numbers' ? dtc_('e_numbers',{name:d.name||''}) : d && d.err==='same_name' ? dtc_('e_same',{name:d.name||''}) : d && d.err==='no_name' ? dtc_('e_name') : dtc_('e_save')); render(); };
  run('dtsTeamsArrange',[S.auth.user, S.auth.pin, 'poipet', E.schoolId, teams], function(d){
    if(!d || !d.ok){ fail(d); return; }
    S.dtc={ d:d }; S.dtcEd=null; dtcUi_().tab='teams'; showMsg(dtc_('saved')); render(); window.scrollTo(0,0);
  }, function(){ fail(null); });
}
function dtcHtml_(){
  var h='<button class="btn ghost small" data-dtcback style="margin:0 0 8px">'+'← '+esc(t('My Home'))+'</button><h2>🧭 '+esc(dtc_('title'))+'</h2><p class="sub">'+esc(dtc_('sub'))+'</p>';
  dtcLoad_();
  var D=S.dtc||{};
  if(D.busy) return '<div id="dtcPage">'+h+'<div class="card sub">'+esc(dtc_('loading'))+'</div></div>';
  if(!D.d) return '<div id="dtcPage">'+h+'<div class="card"><p class="sub" style="margin:0">'+esc(dtc_('err'))+'</p></div></div>';
  var U=dtcUi_(), teams=D.d.teams||[], tab=U.tab==='edit' && (!D.d.canArrange || !S.dtcEd) ? 'teams' : U.tab;
  h+='<div class="ctSeg" id="dtcSeg"><button type="button" class="ctTab'+(tab==='teams' ? ' on' : '')+'" data-dtctab="teams">👥 '+esc(dtc_('tabTeams'))+'</button><button type="button" class="ctTab'+(tab==='str' ? ' on' : '')+'" data-dtctab="str">🧭 '+esc(dtc_('tabStr'))+'</button>'+
    (D.d.canArrange ? '<button type="button" class="ctTab'+(tab==='edit' ? ' on' : '')+'" data-dtctab="edit">✏️ '+esc(dtc_('tabEdit'))+'</button>' : '')+'</div>';
  if(tab==='edit') return '<div id="dtcPage">'+h+dtcEditHtml_(D.d)+'</div>';
  if(tab==='teams') return '<div id="dtcPage">'+h+dtcStructHtml_(D.d)+'</div>';
  if(!teams.length) h+='<div class="card"><p class="sub" style="margin:0" id="dtcNone">'+esc(dtc_('none'))+'</p></div>';
  (D.d.schools||[]).forEach(function(sc){ var ts=teams.filter(function(x){ return x.schoolId===sc.id; }); if(!ts.length) return;
    h+='<h3 class="dtcSchool">'+esc('DTS · '+sc.label)+'</h3>'+ts.map(function(x){ return dtcTeamHtml_(x); }).join(''); });
  return '<div id="dtcPage">'+h+'<p class="hint">'+esc(dtc_('privacy'))+'</p></div>';
}
/* the page's own taps and typing (one set of listeners on the document; nothing here redraws while a name is typed) */
document.addEventListener('click', function(e){
  if(S.view!=='dtscoach' || !e.target || !e.target.closest || !e.target.closest('#dtcPage')) return;
  var q=function(sel){ return e.target.closest(sel); }, b, D=(S.dtc||{}).d, E=S.dtcEd, U=dtcUi_();
  if(!D) return;
  if((b=q('[data-dtctab]'))){ gpTap(); var k=b.getAttribute('data-dtctab'); if(k==='edit'){ if(!S.dtcEd) dtcEdStart_(D); else U.tab='edit'; } else U.tab=k; render(); return; }
  if(q('#dtcArrange')){ gpTap(); dtcEdStart_(D); render(); window.scrollTo(0,0); return; }
  if((b=q('[data-dtcgo]'))){ gpTap(); var id=b.getAttribute('data-dtcgo'); U.tab='str'; render(); var el=document.querySelector('[data-dtcteam="'+id+'"]'); if(el && el.scrollIntoView) el.scrollIntoView({ block:'start' }); return; }
  if(!E) return;
  var team=function(key){ return E.teams.filter(function(x){ return x.key===key; })[0]; };
  if((b=q('[data-dtcedschool]'))){ gpTap(); if(E.dirty && !gpAsk_(dtc_('unsaved')+' — '+dtc_('cancel')+'?')) return; dtcEdStart_(D, b.getAttribute('data-dtcedschool')); render(); return; }
  if((b=q('[data-dtcmake]'))){ gpTap(); var n=+b.getAttribute('data-dtcmake'); for(var i=1;i<=n;i++) dtcEdAdd_(dtc_('teamN',{n:i})); dtcEdDeal_(); render(); return; }
  if(q('#dtcNewAdd')){ gpTap(); var inp=document.getElementById('dtcNewName'), nm=String(inp && inp.value || '').trim() || dtc_('teamN',{n:dtcEdLive_().length+1}); E.newName=''; dtcEdAdd_(nm); render(); return; }
  if(q('#dtcDeal')){ gpTap(); dtcEdDeal_(); render(); return; }
  if((b=q('[data-dtcput]'))){ gpTap(); var pr=b.getAttribute('data-dtcput').split('|'), cid=pr[0], to=team(pr[1]), cur=dtcEdTeamOf_(cid);
    E.teams.forEach(function(x){ x.students=x.students.filter(function(c){ return c!==cid; }); }); if(to && cur!==to) to.students.push(cid); E.dirty=true; render(); return; }
  if((b=q('[data-dtclrm]'))){ gpTap(); var lr=b.getAttribute('data-dtclrm').split('|'), tl=team(lr[0]); if(tl){ tl.leaders=tl.leaders.filter(function(x){ return x!==lr[1]; }); E.dirty=true; } render(); return; }
  if((b=q('[data-dtcdrop]'))){ gpTap(); var td=team(b.getAttribute('data-dtcdrop')); if(td){ if(td.id){ td.drop=true; td.students=[]; td.leaders=[]; } else E.teams=E.teams.filter(function(x){ return x!==td; }); E.dirty=true; } render(); return; }
  if(q('#dtcEdCancel')){ gpTap(); S.dtcEd=null; U.tab='teams'; render(); window.scrollTo(0,0); return; }
  if(q('#dtcEdSave')){ gpTap(); dtcEdSave_(); return; }
});
document.addEventListener('input', function(e){
  var x=e.target; if(S.view!=='dtscoach' || !S.dtcEd || !x || !x.getAttribute) return;
  if(x.id==='dtcNewName'){ S.dtcEd.newName=x.value; return; }
  var key=x.getAttribute('data-dtcname'); if(!key) return;
  var tm=S.dtcEd.teams.filter(function(y){ return y.key===key; })[0]; if(!tm) return;
  tm.name=x.value; S.dtcEd.dirty=true;
  document.querySelectorAll('[data-dtcput$="|'+key+'"]').forEach(function(c){ c.textContent=x.value||'?'; });   // the chips follow the name, with no redraw
  var d=document.getElementById('dtcEdDirty'); if(d) d.textContent=dtc_('unsaved');
});
document.addEventListener('change', function(e){
  var x=e.target; if(S.view!=='dtscoach' || !S.dtcEd || !x || !x.getAttribute) return;
  var key=x.getAttribute('data-dtcladd'); if(!key || !x.value) return;
  var tm=S.dtcEd.teams.filter(function(y){ return y.key===key; })[0]; if(!tm) return;
  if(tm.leaders.indexOf(x.value)===-1 && tm.leaders.length<10){ tm.leaders.push(x.value); S.dtcEd.dirty=true; }
  render();
});
document.addEventListener('keydown', function(e){
  if(S.view!=='dtscoach' || !e.target) return;
  if(e.key==='Enter' && e.target.id==='dtcNewName'){ var b=document.getElementById('dtcNewAdd'); if(b) b.click(); }
  if((e.key==='Enter' || e.key===' ') && e.target.getAttribute && e.target.getAttribute('data-dtcgo')){ e.preventDefault(); e.target.click(); }
});
/* one listener for both: ← My Home on the coach page, and the student's QR */
document.addEventListener('click', function(e){
  var b=e.target && e.target.closest ? e.target.closest('[data-dtcback],#stuEvQr,[data-godtcoach]') : null; if(!b) return;
  gpTap();
  if(b.hasAttribute('data-godtcoach')){ S.view='dtscoach'; S.dtc=null; S.dtcEd=null; S.dtcUi={ tab:'teams' }; render(); window.scrollTo(0,0); return; }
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
  var A=S.outreachAll;
  if(A && A.length>1) h+='<h3 id="sec-outreach-all">'+esc(dtc_('allTeams'))+'</h3><p class="sub" style="margin:-4px 0 8px">'+esc(dtc_('allTeamsSub'))+'</p><div class="dtcStruct" id="stuOutreachAll">'+A.map(function(tm){ return dtcBoxHtml_(tm, false); }).join('')+'</div>';
  return h+'</div>';
}
function stuEvQrHtml_(){
  return '<button class="card stuEvQr" id="stuEvQr" type="button"><b>'+esc(dtc_('qr'))+'</b><div class="pmeta">'+esc(dtc_('qrSub'))+'</div></button>'+
    '<a class="card stuEvQr" id="stuGospel" href="gospel.html" target="_blank" rel="noopener"><b>'+esc(dtc_('gospel'))+'</b><div class="pmeta">'+esc(dtc_('gospelSub'))+'</div></a>';   // the good news in four steps (gospel.html)
}
