/* ==================== Beta: new parts for leaders and admins first (Dec 2026, Uriah) ====================
   "Things that we're developing … but not push out to the public … us as admin and leadership teams can be using it."
   A part in BETA_C is shown only to beta testers (admins, Campus Leadership, YWAM GP's leadership team — the server's
   betaTester_) until an admin opens it to everyone. The boot's `beta` → S.beta = {tester, open, admin}; `featureOn_(id)`
   is asked wherever the page offers the part. ☰ → 🧪 Beta (`S.view='beta'`, `betaHtml_`) lists what is in beta, with
   **Open to everyone** / **Back to beta** for admins (`betaRelease`). Each part in beta carries a small 🧪 Beta tag
   (`betaTag_`). The words are inline {en, km} (`BT_TX`, Khmer drafts). */
var BETA_C = {
  mediastory:{ ic:'🎬', en:'Tell GP Media a story', km:'ប្រាប់រឿងដល់ GP Media', where:{en:'☰ menu → Operations: send GP Media a story, or ask them to come and film', km:'ម៉ឺនុយ ☰ → ប្រតិបត្តិការ៖ ផ្ញើរឿងទៅ GP Media ឬសុំឲ្យពួកគេមកថត'}, go:'mediastory' },
  somd:{ ic:'🎓', en:'SOMD: the first 90 days, and who needs help', km:'SOMD៖ ៩០ ថ្ងៃដំបូង និងអ្នកដែលត្រូវការជំនួយ', where:{en:'My Ministry → HR, and ☰ → HR: SOMD and Needs help most. New staff see their 90-day plan on My Home; everyone picks a skill on Profile, shown beside their name', km:'ការបម្រើរបស់ខ្ញុំ → HR និង ☰ → HR៖ SOMD និងត្រូវការជំនួយបំផុត។ បុគ្គលិកថ្មីឃើញផែនការ ៩០ ថ្ងៃលើទំព័រដើម; អ្នករាល់គ្នាជ្រើសជំនាញក្នុងប្រវត្តិរូប បង្ហាញក្បែរឈ្មោះ'}, go:'somd' },
  deptmeet:{ ic:'🤝', en:'Department meetings', km:'ប្រជុំតាមផ្នែក', where:{en:'My Ministry: a department director’s page → Department. The leadership meeting, shorter, for a director and their ministry leaders — on the same rocks, issues, scorecard and tasks.', km:'ការបម្រើរបស់ខ្ញុំ៖ ទំព័រនាយកផ្នែក → ផ្នែក។ ប្រជុំខ្លីសម្រាប់នាយក និងអ្នកដឹកនាំការបម្រើ ដោយប្រើថ្មធំ បញ្ហា តារាងពិន្ទុ និងកិច្ចការដដែល។'}, go:'deptmeet' },
  projects:{ ic:'📁', en:'Projects and issues', km:'គម្រោង និងបញ្ហា', where:{en:'GP Tasks: Projects and Issues beside Tasks. Rocks and ordinary projects on one board or list, and issues that turn into either', km:'GP Tasks៖ កិច្ចការ | គម្រោង | បញ្ហា។ ថ្មធំ និងគម្រោងនៅលើក្តារ ឬបញ្ជីតែមួយ ហើយបញ្ហាក្លាយជាគម្រោង ឬថ្មធំបាន'}, go:'projects' },
  rocktasks:{ ic:'🪨', en:'Rocks and tasks, joined', km:'ថ្មធំ និងកិច្ចការ ភ្ជាប់គ្នា', where:{en:'Campus Leadership only — My Ministry → Campus Leadership → Rocks and the Meeting: List | Board | Timeline, and each rock opens to its tasks. A task ticked anywhere moves its rock, and the leadership meeting shows it. In GP Tasks a task can be put under a rock; in the meeting a new task can be for a rock.', km:'ការបម្រើរបស់ខ្ញុំ → ថ្មធំ៖ បញ្ជី | ក្តារ | បន្ទាត់ពេលវេលា ហើយថ្មធំនីមួយៗបើកទៅកិច្ចការរបស់វា។ កិច្ចការដែលបានគូសនៅកន្លែងណាក៏ដោយ រំកិលថ្មធំរបស់វា ហើយកិច្ចប្រជុំក្រុមដឹកនាំបង្ហាញវា។'}, go:'ministry' },
  chat:{ ic:'💬', en:'Comments', km:'មតិ', where:{en:'The Comment bar at the foot of every task in GP Tasks (📎 adds a photo, a file or a link); 💬 Comments on a project’s or rock’s page; ☰ menu → Comments. On for Campus Leadership while you try it. Approve opens it to everyone who can open the task or project', km:'របារ មតិ នៅខាងក្រោមកិច្ចការនីមួយៗក្នុង GP Tasks (📎 បន្ថែមរូបថត ឯកសារ ឬតំណ); 💬 មតិ លើទំព័រគម្រោង ឬថ្មធំ; ម៉ឺនុយ ☰ → មតិ'}, go:function(){ chtOpen_(''); } },
  yeargoals:{ ic:'🎯', en:'YWAM GP goals for the year', km:'គោលដៅ YWAM GP ប្រចាំឆ្នាំ', where:{en:'☰ menu → YWAM GP goals, and the YWAM GP page: seven numbers, last year’s, each campus’s part, the goal we prayed for, and a bar that fills by itself', km:'ម៉ឺនុយ ☰ → គោលដៅ YWAM GP និងទំព័រ YWAM GP៖ លេខប្រាំពីរ លេខឆ្នាំមុន គោលដៅដែលយើងបានអធិស្ឋាន និងរបារដែលពេញឡើងដោយខ្លួនឯង'}, go:'yeargoals' },
  recap:{ ic:'🎬', en:'Our year', km:'ឆ្នាំរបស់យើង', where:{en:'☰ menu → Our year: the year’s story with the real numbers, and a song', km:'ម៉ឺនុយ ☰ → ឆ្នាំរបស់យើង៖ រឿងរ៉ាវនៃឆ្នាំ ជាមួយលេខពិត និងបទចម្រៀង'}, go:'recap' },
  vision:{ ic:'🧭', en:'Our vision', km:'ចក្ខុវិស័យរបស់យើង', where:{en:'Campus Leadership’s My Ministry → Vision, and the YWAM GP page', km:'ការបម្រើរបស់ខ្ញុំរបស់ថ្នាក់ដឹកនាំទីតាំង → ចក្ខុវិស័យ និងទំព័រ YWAM GP'}, go:'vision' },
  coach:{ ic:'💬', en:'Talk to the coach', km:'និយាយជាមួយគ្រូបង្វឹក', where:{en:'Jobs & your plan', km:'ការងារ និងផែនការរបស់អ្នក'}, go:'jobs' },
  home:{ ic:'🏠', en:'My Home with four widgets', km:'ទំព័រដើមដែលមានវិដជិតបួន', where:{en:'My Home', km:'ទំព័រដើម'}, go:'home' },
  autonums:{ ic:'🔄', en:'Numbers that count themselves', km:'លេខដែលរាប់ដោយខ្លួនឯង', where:{en:'The Scorecard and Today on My Ministry (schools, Community Service, Skills Training)', km:'តារាងពិន្ទុ និងថ្ងៃនេះ ក្នុងការបម្រើរបស់ខ្ញុំ (សាលា សេវាសហគមន៍ ការបណ្ដុះបណ្ដាលជំនាញ)'}, go:'ministry' },
  call:{ ic:'📞', en:'Call the coach', km:'ហៅគ្រូបង្វឹក', where:{en:'☰ menu, and Talk it through in GP Tasks', km:'ម៉ឺនុយ ☰ និងនិយាយវាចេញក្នុងកិច្ចការ GP'}, go:'' },
  leadtiles:{ ic:'🧱', en:'Campus Leadership as tiles', km:'ក្រុមដឹកនាំជាប្រអប់', where:{ en:'My Ministry → Campus Leadership. No row of tabs: the Overview has a tile for the Meeting, Rocks, Vision, Structure, Finances and the rest; a tap opens one, ← Overview comes back.', km:'កិច្ចការបម្រើរបស់ខ្ញុំ → ក្រុមដឹកនាំ។ គ្មានជួរផ្ទាំងទេ៖ ទិដ្ឋភាពទូទៅមានប្រអប់សម្រាប់កិច្ចប្រជុំ ថ្មធំ ចក្ខុវិស័យ រចនាសម្ព័ន្ធ ហិរញ្ញវត្ថុ និងផ្សេងទៀត។' }, go:'ministry' },
  meetfun:{ ic:'🎉', en:'The leadership meeting, livelier', km:'កិច្ចប្រជុំក្រុមដឹកនាំ កាន់តែរស់រវើក', where:{ en:'My Ministry → Campus Leadership → Meeting. A warm-up question, faces to tap, a bar for the clock, one short line a part, confetti for decisions, and “That’s a wrap!” at the end.', km:'កិច្ចការបម្រើរបស់ខ្ញុំ → ក្រុមដឹកនាំ → កិច្ចប្រជុំ។ សំណួរកម្ដៅ មុខសម្រាប់ចុច របារសម្រាប់នាឡិកា មួយបន្ទាត់ខ្លីក្នុងមួយផ្នែក និង «ចប់ហើយ!» នៅចុងបញ្ចប់។' }, go:'ministry' },
  myscore:{ ic:'⭐', en:'My scorecard, and stars', km:'តារាងពិន្ទុរបស់ខ្ញុំ និងផ្កាយ', where:{en:'Campus Leadership — My Home: Scorecard widget. Your own role’s numbers, counted by the app; star up to 3 numbers and 3 rocks to put them on the leadership team’s', km:'ថ្នាក់ដឹកនាំ — ទំព័រដើម៖ តារាងពិន្ទុ។ លេខនៃតួនាទីរបស់អ្នក រាប់ដោយកម្មវិធី; ដាក់ផ្កាយលើលេខ ៣ និងថ្មធំ ៣ ដើម្បីដាក់លើតារាងរបស់ក្រុមដឹកនាំ'}, go:'home' },
  calhome:{ ic:'📅', en:'Calendar from My Home', km:'ប្រតិទិនពីទំព័រដើម', where:{en:'My Home: tap Coming up to open the calendar — no Calendar | Tasks switch, and ☰ opens GP Tasks', km:'ទំព័រដើម៖ ចុច «នឹងមកដល់» ដើម្បីបើកប្រតិទិន — គ្មានប៊ូតុងប្ដូរ ប្រតិទិន | កិច្ចការ ហើយ ☰ បើក GP Tasks'}, go:'home' },
  hpbar:{ ic:'❤️', en:'Your health bar', km:'របារសុខភាពរបស់អ្នក', where:{en:'My Home: under your photo, and a row in the dashboard card', km:'ទំព័រដើម៖ ក្រោមរូបថតរបស់អ្នក និងជួរមួយក្នុងកាតផ្ទាំងគ្រប់គ្រង'}, go:'home' },
  wins:{ ic:'🏆', en:'Accomplishments', km:'សមិទ្ធផល', where:{en:'☰ menu, and the tags on finished tasks in GP Tasks', km:'ម៉ឺនុយ ☰ និងស្លាកលើកិច្ចការដែលបានបញ្ចប់ក្នុងកិច្ចការ GP'}, go:'wins' },
  cnight:{ ic:'🌙', en:'Community Night in the menu', km:'រាត្រីសហគមន៍ក្នុងម៉ឺនុយ', where:{en:'☰ menu → Operations: Community Night invites and rota', km:'ម៉ឺនុយ ☰ → ប្រតិបត្តិការ៖ ការអញ្ជើញ និងកាលវិភាគរាត្រីសហគមន៍'}, go:'cnight' },
  motion:{ ic:'✨', en:'Smooth motion', km:'ចលនារលូន', where:{en:'The whole app: a sheet or pop-up grows out of the button you tapped and shrinks back into it, pages ease in, and buttons sink a little when pressed.', km:'កម្មវិធីទាំងមូល៖ ផ្ទាំង ឬការលោតឡើងរីកចេញពីប៊ូតុងដែលអ្នកចុច ហើយរួញចូលវិញ ទំព័រផ្លាស់ប្តូរដោយទន់ភ្លន់ ហើយប៊ូតុងស្រុតបន្តិចពេលចុច។'}, go:'home' },
  gptodo:{ ic:'⭐', en:'GP Tasks, the simple way', km:'GP Tasks បែបងាយ', where:{en:'GP Tasks: Today with my top 3, Upcoming, Projects as a list or a board you swipe, and Issues. A project’s top priority is a rock, an issue becomes a task or a project, and any task can be given to someone.', km:'GP Tasks៖ ថ្ងៃនេះ ជាមួយអាទិភាព ៣ ខាងមុខ គម្រោងជាបញ្ជី ឬក្ដារដែលអូសបាន និងបញ្ហា។ អាទិភាពខ្ពស់បំផុតនៃគម្រោងគឺថ្មធំ បញ្ហាក្លាយជាកិច្ចការ ឬគម្រោង ហើយកិច្ចការណាក៏ឲ្យអ្នកដទៃបាន។'}, go:'gptodo' },
  shareteams:{ ic:'↔', en:'Sharing teams between the campuses', km:'ចែករំលែកក្រុមរវាងមូលដ្ឋាន', where:{en:'The portal → Teams: what our other campus asks, both campuses’ calendar, and Share on a team’s record. Teams see “Visit Poipet too?” only once this is open to everyone (View as applicant shows it to you now)', km:'Portal → ក្រុម៖ សំណើពីមូលដ្ឋានមួយទៀត ប្រតិទិនមូលដ្ឋានទាំងពីរ និងចែករំលែកនៅលើកំណត់ត្រាក្រុម។ ក្រុមឃើញកាតនេះតែពេលបើកសម្រាប់អ្នកទាំងអស់គ្នា'}, go:'shareteams' },
  staffdebt:{ ic:'🏦', en:'My staff debt on my profile', km:'បំណុលបុគ្គលិករបស់ខ្ញុំលើប្រវត្តិរូប', where:{en:'Profile & settings → Staff debt, and My finances → Pay the base: each person sees what the finance office’s last report says they owe, found by their name when the office hasn’t linked it.', km:'ប្រវត្តិរូប និងការកំណត់ → បំណុលបុគ្គលិក និង ហិរញ្ញវត្ថុរបស់ខ្ញុំ → បង់ឱ្យមូលដ្ឋាន៖ ម្នាក់ៗឃើញចំនួនដែលរបាយការណ៍ចុងក្រោយរបស់ការិយាល័យហិរញ្ញវត្ថុថាពួកគេជំពាក់។'}, go:'staffdebt' },
  l10:{ ic:'⏱️', en:'The leadership meeting on one page (L10)', km:'កិច្ចប្រជុំក្រុមដឹកនាំលើទំព័រតែមួយ (L10)', where:{en:'My Ministry → Campus Leadership → Meeting. Start it and the meeting runs on one page with the board beside it: last week’s tasks first, then half an hour on rocks and projects — only the ones that need us open, a task given out right there, a one-line why when a rock is off track — then anything else, big 3 in the wrap-up and a recap to copy for the group chat.', km:'ការបម្រើ → ក្រុមដឹកនាំទីតាំង → កិច្ចប្រជុំ។ ចាប់ផ្តើម ហើយកិច្ចប្រជុំដំណើរការលើទំព័រតែមួយ ជាមួយក្តារនៅក្បែរ៖ កិច្ចការសប្តាហ៍មុនជាមុន បន្ទាប់មកកន្លះម៉ោងលើថ្មធំ និងគម្រោង រួចរឿងផ្សេងទៀត គោលដៅធំ ៣ ពេលបញ្ចប់ និងសេចក្តីសង្ខេបសម្រាប់ក្រុមជជែក។'}, go:'l10' },
  guide:{ ic:'🧭', en:'Learn the YWAM GP app: the guide', km:'រៀនប្រើកម្មវិធី YWAM GP៖ ការណែនាំ', where:{en:'GP Tasks → Projects, the first rock, and under My top 3 in the Inbox: ten short steps, and Show me puts a ring on the thing to tap.', km:'GP Tasks → គម្រោង ជាថ្មធំដំបូង និងក្រោមអាទិភាព ៣ ក្នុងប្រអប់ចូល៖ ដប់ជំហានខ្លី ហើយ «បង្ហាញខ្ញុំ» ដាក់រង្វង់លើអ្វីដែលត្រូវចុច។'}, go:'guide' },
  gptabs:{ ic:'✅', en:'GP Tasks with four tabs', km:'GP Tasks មានផ្ទាំងបួន', where:{en:'GP Tasks: Tasks · Projects · Rocks · Issues, ❓ What’s what. Each task says the rock and project it belongs to, and ticking it moves their bars — in the separate GP Tasks app too.', km:'GP Tasks៖ កិច្ចការ · គម្រោង · ថ្មធំ · បញ្ហា និង ❓ អ្វីជាអ្វី។ កិច្ចការនីមួយៗប្រាប់ថ្មធំ និងគម្រោងដែលវាជាផ្នែក ហើយការធីកវាធ្វើឲ្យរបារកើនឡើង — ក្នុងកម្មវិធី GP Tasks ដាច់ដោយឡែកផងដែរ។'}, go:'gptabs' },
  workscore:{ ic:'📈', en:'Projects & tasks scorecard', km:'តារាងពិន្ទុគម្រោង និងកិច្ចការ', where:{en:'My Ministry → Overview, and the Scorecard of the leadership and department meetings',km:'ការបម្រើរបស់ខ្ញុំ → ទិដ្ឋភាពទូទៅ និងតារាងពិន្ទុនៃកិច្ចប្រជុំដឹកនាំ និងផ្នែក'}, go:'ministry' }
};
var BT_TX = {
  menu:{en:'Beta',km:'បេតា'},
  shortOn:{en:'Beta view on',km:'ទិដ្ឋភាពបេតា បើក'}, shortOff:{en:'Beta view off',km:'ទិដ្ឋភាពបេតា បិទ'},
  tag:{en:'Beta',km:'បេតា'},
  title:{en:'🧪 Beta',km:'🧪 បេតា'},
  sub:{en:'New parts of the app that admins try first. Everyone else sees them once an admin opens them to everyone.',km:'ផ្នែកថ្មីៗនៃកម្មវិធីដែលអ្នកគ្រប់គ្រងសាកល្បងមុន។ អ្នកផ្សេងទៀតនឹងឃើញវា ពេលអ្នកគ្រប់គ្រងបើកវាឲ្យអ្នករាល់គ្នា។'},
  who:{en:'In beta: admins only for now.',km:'ក្នុងបេតា៖ មានតែអ្នកគ្រប់គ្រងសិនសម្រាប់ពេលនេះ។'},
  inBeta:{en:'In beta',km:'ក្នុងបេតា'},
  everyone:{en:'Open to everyone',km:'បើកឲ្យអ្នករាល់គ្នា'},
  back:{en:'Back to beta',km:'ត្រឡប់ទៅបេតាវិញ'},
  open:{en:'Open it',km:'បើកវា'},
  where:{en:'Where: {w}',km:'នៅ៖ {w}'},
  ask:{en:'Open “{f}” to everyone on staff?',km:'បើក “{f}” ឲ្យបុគ្គលិកទាំងអស់?'},
  done:{en:'Saved',km:'បានរក្សាទុក'},
  failed:{en:'Could not save. Try again.',km:'មិនអាចរក្សាទុកបានទេ។ សូមព្យាយាមម្តងទៀត។'},
  homeBack:{en:'← My Home',km:'← ទំព័រដើម'},
  view:{en:'Beta view',km:'ទិដ្ឋភាពបេតា'},
  viewOn:{en:'On: you see the parts still in beta, as well as everything live.',km:'បើក៖ អ្នកឃើញផ្នែកដែលនៅក្នុងបេតា និងអ្វីៗដែលកំពុងដំណើរការ។'},
  viewOff:{en:'Off: you see the app as everyone sees it. Switch on to try what is in beta.',km:'បិទ៖ អ្នកឃើញកម្មវិធីដូចអ្នករាល់គ្នា។ បើកដើម្បីសាកល្បងអ្វីដែលនៅក្នុងបេតា។'},
  bar:{en:'Beta view is on',km:'ទិដ្ឋភាពបេតាបានបើក'},
  barOff:{en:'Switch off',km:'បិទ'},
  barSee:{en:'{n} parts in beta · See them',km:'{n} ផ្នែកក្នុងបេតា · មើលវា'},
  del:{en:'Delete',km:'លុប'}, slide:{en:'Slide a part to the left to delete it.',km:'អូសផ្នែកមួយទៅឆ្វេង ដើម្បីលុបវា។'},
  delAsk:{en:'Delete “{f}”? It is switched off for everyone, you included. You can bring it back below.',km:'លុប “{f}”? វានឹងបិទសម្រាប់អ្នករាល់គ្នា រួមទាំងអ្នកផង។ អ្នកអាចយកវាមកវិញនៅខាងក្រោម។'},
  removed:{en:'Deleted',km:'បានលុប'}, removedSub:{en:'Switched off for everyone. Its code stays in the app until it is taken out.',km:'បានបិទសម្រាប់អ្នករាល់គ្នា។ កូដរបស់វានៅក្នុងកម្មវិធីរហូតដល់គេដកវាចេញ។'},
  bringBack:{en:'Bring it back',km:'យកវាមកវិញ'},
  approve:{en:'Approve',km:'យល់ព្រម'}, reject:{en:'Reject',km:'បដិសេធ'},
  rejAsk:{en:'Reject “{f}”? It is switched off for everyone, you included. You can bring it back below.',km:'បដិសេធ “{f}”? វានឹងបិទសម្រាប់អ្នករាល់គ្នា រួមទាំងអ្នកផង។ អ្នកអាចយកវាមកវិញនៅខាងក្រោម។'},
  approved:{en:'Approved',km:'បានយល់ព្រម'}, approvedSub:{en:'Open to everyone on staff.',km:'បើកឲ្យបុគ្គលិកទាំងអស់។'},
  rejected:{en:'Rejected',km:'បានបដិសេធ'},
  none:{en:'Nothing is waiting in beta.',km:'គ្មានអ្វីកំពុងរង់ចាំក្នុងបេតាទេ។'}
};
function bt_(k, v){ var x=BT_TX[k]||{}, s=(typeof LANG!=='undefined' && LANG==='km' && x.km) ? x.km : (x.en||k); if(v) Object.keys(v).forEach(function(n){ s=s.split('{'+n+'}').join(v[n]); }); return s; }
function btName_(f){ var x=BETA_C[f]||{}; return (typeof LANG!=='undefined' && LANG==='km' && x.km) ? x.km : (x.en||f); }
function betaTesterC_(){ return !!(S.beta && S.beta.tester); }
function betaOpen_(f){ return !!(S.beta && S.beta.open && S.beta.open[f]); }
/* is this part on for this person: open to everyone, or they are a beta tester */
/* the beta view: a tester's own switch (on this phone). Off, they see what everyone sees (the live view); on, the parts in beta too */
function betaViewOn_(){ if(!betaTesterC_()) return false; var v=lsGet('gp-beta-view'); return v==='1' || (v!=='0' && !navigator.webdriver); }   // on unless the tester switched it off; off under a test browser unless a test sets it (Dec 2026: "deploy them only to our leaders")   // on unless the tester switched it off (Dec 2026: "deploy them only to our leaders")
function betaViewSet_(on){ lsSet('gp-beta-view', on ? '1' : '0'); }
function betaOff_(f){ return !!(S.beta && S.beta.off && S.beta.off[f]); }   // deleted from the Beta page: off for everyone
function featureOn_(f){ if(!BETA_C[f]) return true; if(betaOff_(f)) return false; return betaOpen_(f) || betaViewOn_(); }
function betaSwitchHtml_(){
  if(!betaTesterC_()) return '';
  var on=betaViewOn_();
  return '<div class="card betaSwitch" id="betaSwitch"><div class="betaHead"><div><b>🧪 '+esc(bt_('view'))+'</b><div class="hint">'+esc(on ? bt_('viewOn') : bt_('viewOff'))+'</div></div>'+
    '<button class="betaToggle'+(on?' on':'')+'" id="betaViewBtn" role="switch" aria-checked="'+on+'" aria-label="'+esc(bt_('view'))+'"><span></span></button></div></div>';
}
/* a small tag beside a part still in beta (only testers ever see one) */
function betaTag_(f){ return BETA_C[f] && !betaOpen_(f) ? ' <span class="betaTag" data-betatag="'+f+'">🧪 '+esc(bt_('tag'))+'</span>' : ''; }
function betaHtml_(){
  var B=S.beta||{}, h='<button class="linkbtn" id="betaBack" style="text-align:left">'+esc(bt_('homeBack'))+'</button><h2>'+esc(bt_('title'))+'</h2><p class="sub">'+esc(bt_('sub'))+'</p><p class="hint">'+esc(bt_('who'))+'</p>'+betaSwitchHtml_()+'<div id="betaList">';
  /* Approve / Reject (Dec 2026, Uriah: "when it's approved it goes away or reject and it also goes away"): the list on top is only
     what still waits in beta; an approved part moves down to Approved (open to everyone), a rejected one to Rejected (off for everyone) */
  var live=Object.keys(BETA_C).filter(function(f){ return !betaOff_(f); }), wait=live.filter(function(f){ return !betaOpen_(f); }), okd=live.filter(betaOpen_);
  if(!wait.length) h+='<div class="card" id="betaNone"><p class="sub" style="margin:0">'+esc(bt_('none'))+'</p></div>';
  wait.forEach(function(f){ var x=BETA_C[f], wh=x.where ? ((typeof LANG!=='undefined' && LANG==='km') ? x.where.km : x.where.en) : '';
    var card='<div class="card betaRow" data-betarow="'+f+'"><div class="betaHead"><b>'+x.ic+' '+esc(btName_(f))+'</b><span class="betaState">'+esc('🧪 '+bt_('inBeta'))+'</span></div>'+
      (wh ? '<p class="sub" style="margin:4px 0 8px">'+esc(bt_('where',{w:wh}))+'</p>' : '')+
      '<div class="btnRow">'+(x.go ? '<button class="btn ghost" data-betago="'+f+'">'+esc(bt_('open'))+'</button>' : '')+
      (B.admin ? '<button class="btn" data-betarel="'+f+'|1">✓ '+esc(bt_('approve'))+'</button><button class="btn ghost betaRej" data-betareject="'+f+'">✕ '+esc(bt_('reject'))+'</button>' : '')+'</div></div>';
    h+=B.admin ? '<div class="betaSwipe" data-betaswipe="'+f+'"><button class="betaDel" data-betadel="'+f+'" tabindex="-1">🗑 '+esc(bt_('del'))+'</button>'+card+'</div>' : card; });
  if(okd.length){ h+='<h3 class="betaGoneHead" id="betaApproved">✅ '+esc(bt_('approved'))+'</h3><p class="hint">'+esc(bt_('approvedSub'))+'</p>';
    okd.forEach(function(f){ var x=BETA_C[f]; h+='<div class="card betaRow done" data-betarow="'+f+'"><div class="betaHead"><b>'+x.ic+' '+esc(btName_(f))+'</b><span class="betaState on">'+esc(bt_('everyone'))+'</span></div>'+
      '<div class="btnRow">'+(x.go ? '<button class="btn ghost" data-betago="'+f+'">'+esc(bt_('open'))+'</button>' : '')+(B.admin ? '<button class="btn ghost" data-betarel="'+f+'|0">'+esc(bt_('back'))+'</button>' : '')+'</div></div>'; }); }
  var gone=Object.keys(BETA_C).filter(betaOff_);
  if(gone.length && B.admin){ h+='<h3 class="betaGoneHead" id="betaRejected">🚫 '+esc(bt_('rejected'))+'</h3><p class="hint">'+esc(bt_('removedSub'))+'</p>';
    gone.forEach(function(f){ var x=BETA_C[f]; h+='<div class="card betaRow gone" data-betagone="'+f+'"><div class="betaHead"><b>'+x.ic+' '+esc(btName_(f))+'</b><button class="btn ghost" data-betaback="'+f+'">'+esc(bt_('bringBack'))+'</button></div></div>'; }); }
  return h+'</div>';
}
function bindBeta_(){
  var vb=document.getElementById('betaViewBtn'); if(vb) vb.onclick=function(){ gpTap(); betaViewSet_(!betaViewOn_()); render(); };
  var m=document.getElementById('main'), old=document.getElementById('betaBar');
  if(old) old.remove();
  if(m && betaViewOn_()){ var bar=document.createElement('div'); bar.id='betaBar'; bar.className='betaBar';
    var nIn=Object.keys(BETA_C).filter(function(f){ return !betaOpen_(f); }).length;
    bar.innerHTML='<span>🧪 '+esc(bt_('bar'))+(S.view!=='beta' ? ' · <button class="linkbtn inline" id="betaBarSee">'+esc(bt_('barSee',{n:nIn}))+'</button>' : '')+'</span><button class="linkbtn inline" id="betaBarOff">'+esc(bt_('barOff'))+'</button>';
    m.insertBefore(bar, m.firstChild); document.getElementById('betaBarOff').onclick=function(){ gpTap(); betaViewSet_(false); render(); };
    var bs=document.getElementById('betaBarSee'); if(bs) bs.onclick=function(){ gpTap(); S.view='beta'; render(); window.scrollTo(0,0); }; }
  if(S.view!=='beta') return;
  var bk=document.getElementById('betaBack'); if(bk) bk.onclick=function(){ gpTap(); S.view='week'; render(); window.scrollTo(0,0); };
  document.querySelectorAll('[data-betago]').forEach(function(b){ b.onclick=function(){ gpTap(); var f=b.getAttribute('data-betago'), go=BETA_C[f].go;
    if(go==='shareteams'){ window.open('portal.html?share=1','_blank'); return; }
    if(go==='gptodo'){ gdSet_(true); gdGo_('today'); return; } else if(go==='gptabs'){ if(typeof gdSet_==='function') gdSet_(false); S.gptPageScope=null; S.gptFrom='week'; S.wk=''; S.view='tasks'; render(); window.scrollTo(0,0); return; } else if(go==='projects'){ pjOpen_('projects'); return; } else if(go==='deptmeet'){ dmOpen_(''); return; } else if(go==='somd'){ S.view='hr'; S.hrTab='somd'; S.hrSub='home'; } else if(go==='vision'){ S.vs=null; S.view='vision'; } else if(go==='jobs'){ S.view='jobs'; if(S.jp) S.jp.tab='plan'; } else if(go==='home'){ S.view='week'; S.hmOpen=null; } else if(go==='ministry'){ S.view='ministry'; } else if(go==='staffdebt'){ S.view='profile'; } else if(go==='guide'){ S.view='guide'; } else if(go==='l10'){ S.view='ministry'; S.lwTab='board'; S.leadTab='meet'; if(typeof lwTabKeep_==='function') lwTabKeep_('board'); } else if(go==='ydc'){ S.view='ministry'; S.mmBrowseDept='Youth Education'; S.mmBrowseMinistry='YDC'; S.mmTab='scgrade'; }
    else if(go==='wins'){ if(typeof twOpenPage_==='function'){ twOpenPage_(); return; } } else if(go==='cnight'){ if(typeof cniOpen_==='function'){ cniOpen_(); return; } } else if(go==='mediastory'){ if(typeof mdStoryOpen_==='function'){ mdStoryOpen_(); return; } }
    render(); window.scrollTo(0,0); }; });
  document.querySelectorAll('[data-betarel]').forEach(function(b){ b.onclick=function(){ var p=b.getAttribute('data-betarel').split('|'), on=p[1]==='1';
    if(on && !gpAsk_(bt_('ask',{f:btName_(p[0])}))) return;
    b.disabled=true;
    run('betaRelease',[S.auth.user,S.auth.pin,p[0],on],function(r){ b.disabled=false; if(!r || !r.ok){ showMsg(bt_('failed')); return; }
      S.beta={ tester:r.tester, open:r.open, off:r.off||{}, admin:r.admin }; showMsg(bt_('done')); render(); }, function(){ b.disabled=false; showMsg(bt_('failed')); }); }; });
  var remove=function(f, off, b){ if(b) b.disabled=true;
    run('betaRemove',[S.auth.user,S.auth.pin,f,off],function(r){ if(b) b.disabled=false; if(!r || !r.ok){ showMsg(bt_('failed')); return; }
      S.beta={ tester:r.tester, open:r.open, off:r.off||{}, admin:r.admin }; showMsg(bt_('done')); render(); }, function(){ if(b) b.disabled=false; showMsg(bt_('failed')); }); };
  document.querySelectorAll('[data-betadel]').forEach(function(b){ b.onclick=function(){ var f=b.getAttribute('data-betadel');
    if(!gpAsk_(bt_('delAsk',{f:btName_(f)}))) return; remove(f, true, b); }; });
  document.querySelectorAll('[data-betareject]').forEach(function(b){ b.onclick=function(){ var f=b.getAttribute('data-betareject');
    if(!gpAsk_(bt_('rejAsk',{f:btName_(f)}))) return; remove(f, true, b); }; });
  document.querySelectorAll('[data-betaback]').forEach(function(b){ b.onclick=function(){ gpTap(); remove(b.getAttribute('data-betaback'), false, b); }; });
  /* slide a part to the left to show Delete, like a phone's list (Dec 2026, Andrew); a slide back, or a tap elsewhere, hides it again */
  var DEL_W=96;
  document.querySelectorAll('[data-betaswipe]').forEach(function(w){ var card=w.querySelector('.betaRow'), x0=null, y0=0, dx=0, base=0, sliding=false, id=null;
    var put=function(x, ease){ card.style.transition=ease ? 'transform .25s cubic-bezier(.2,.8,.2,1)' : 'none'; card.style.transform=x ? 'translateX('+x+'px)' : ''; w.classList.toggle('open', x<=-DEL_W/2); };
    card.addEventListener('pointerdown', function(e){ if(e.button) return; x0=e.clientX; y0=e.clientY; dx=0; sliding=false; id=e.pointerId; base=w.classList.contains('open') ? -DEL_W : 0; });
    card.addEventListener('pointermove', function(e){ if(x0===null || e.pointerId!==id) return; var mx=e.clientX-x0, my=e.clientY-y0;
      if(!sliding){ if(Math.abs(mx)<8) return; if(Math.abs(my)>Math.abs(mx)){ x0=null; return; } sliding=true; try { card.setPointerCapture(id); } catch(_){} }
      dx=Math.max(-DEL_W-24, Math.min(0, base+mx)); put(dx, false); });
    var end=function(){ if(x0===null) return; x0=null; if(!sliding) return; put(dx < -DEL_W/2 ? -DEL_W : 0, true);
      card.addEventListener('click', function sw(ev){ ev.stopPropagation(); ev.preventDefault(); card.removeEventListener('click', sw, true); }, true);
      setTimeout(function(){ sliding=false; }, 0); };
    card.addEventListener('pointerup', end); card.addEventListener('pointercancel', end);
    card.style.touchAction='pan-y';
    w._close=function(){ put(0, true); };
  });
  if(!window._betaCl){ window._betaCl=true; document.addEventListener('pointerdown', function(e){ if(S.view!=='beta') return;
    document.querySelectorAll('[data-betaswipe].open').forEach(function(w){ if(!w.contains(e.target) && w._close) w._close(); }); }, true); }
}
/* ---------- Our year: the recap story (public/recap.html, beta part `recap`, Dec 2026, Andrew) ----------
   Opened over the app in a full-screen frame; the page signs in with this phone's own sign-in (gp-staff) and reads the year itself. */
/* The song plays by itself: the tap that opens Our year unlocks one <audio> here (a moment of silence played inside the tap — iPhones
   allow sound only that way), and recap.html plays the year's song through it (window.parent._gpRecapAudio) as soon as it loads. */
function recapAudioSilence_(){ var n=400, b=new Uint8Array(44+n), v=new DataView(b.buffer), w=function(o,t){ for(var i=0;i<t.length;i++) b[o+i]=t.charCodeAt(i); };
  w(0,'RIFF'); v.setUint32(4,36+n,true); w(8,'WAVEfmt '); v.setUint32(16,16,true); v.setUint16(20,1,true); v.setUint16(22,1,true);
  v.setUint32(24,8000,true); v.setUint32(28,8000,true); v.setUint16(32,1,true); v.setUint16(34,8,true); w(36,'data'); v.setUint32(40,n,true);
  for(var i=44;i<b.length;i++) b[i]=128; var s=''; for(var j=0;j<b.length;j++) s+=String.fromCharCode(b[j]); return 'data:audio/wav;base64,'+btoa(s); }
function recapAudioStop_(){ var a=window._gpRecapAudio; window._gpRecapAudio=null; if(!a) return; try{ a.pause(); a.removeAttribute('src'); a.load(); }catch(e){} }
/* the year being told: January and February still tell the one that has just finished */
function recapYear_(){ var d=new Date(Date.now()+7*3600e3); return d.getUTCFullYear()-(d.getUTCMonth()<2 ? 1 : 0); }
/* My Home's way in (30 Dec 2026, Andrew: "push that out for everybody to see"): one slim row from 28 December to the end of January. Opening it
   leaves it there (Andrew: "how come it's not still at the top"); only its ✕ puts it away on this phone. ☰ → Our year keeps it all year. */
function recapHomeHtml_(){
  if(!S.beta || !featureOn_('recap') || S.student || S.guest || S.demo) return '';
  if(navigator.webdriver && !lsGet('gp-recap-test')) return '';
  var d=new Date(Date.now()+7*3600e3), m=d.getUTCMonth(), on=(m===11 && d.getUTCDate()>=28) || m===0, y=recapYear_();
  if(!on || lsGet('gp-recap-away')===String(y)) return '';
  var km=LANG==='km';
  return '<div class="recapHome" id="recapHome"><button type="button" class="recapHomeGo" data-recapgo="1"><span aria-hidden="true">🎬</span><span><b>'+esc(km ? 'ឆ្នាំ '+y+' របស់យើង' : 'Our '+y)+'</b><small>'+esc(km ? 'មើលអ្វីដែលព្រះបានធ្វើឆ្នាំនេះ' : 'See what God did this year')+'</small></span></button>'+
    '<button type="button" class="recapHomeX" data-recapgo="0" aria-label="'+esc(t('Close'))+'">✕</button></div>';
}
document.addEventListener('click', function(e){ var b=e.target && e.target.closest && e.target.closest('[data-recapgo]'); if(!b) return;
  gpTap(); if(b.getAttribute('data-recapgo')==='1'){ recapOpen_(); return; }
  lsSet('gp-recap-away', String(recapYear_())); var h=document.getElementById('recapHome'); if(h) h.remove(); });
function recapOpen_(year){
  year=year||recapYear_();
  recapAudioStop_();
  try{ var au=new Audio(); au.preload='auto'; au.src=recapAudioSilence_(); var pr=au.play(); if(pr && pr.catch) pr.catch(function(){}); window._gpRecapAudio=au; }catch(e){}
  var r=document.getElementById('recapRoot'); if(r) r.remove();
  r=document.createElement('div'); r.id='recapRoot'; r.className='recapRoot';
  r.innerHTML='<iframe id="recapFrame" title="'+esc(t('Our year'))+'" src="recap.html'+(year?'?year='+encodeURIComponent(year):'')+'" allow="autoplay"></iframe>'+
    '<button class="recapX" id="recapX" aria-label="'+esc(t('Close'))+'">✕</button>';
  document.body.appendChild(r); document.body.classList.add('recapOn');
  var close=function(){ recapAudioStop_(); r.remove(); document.body.classList.remove('recapOn'); document.removeEventListener('keydown', esc_); };
  var esc_=function(e){ if(e.key==='Escape') close(); };
  document.getElementById('recapX').onclick=function(){ gpTap(); close(); };
  document.addEventListener('keydown', esc_);
}

