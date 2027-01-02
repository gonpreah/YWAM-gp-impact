/* ==================== Beta: new parts for leaders and admins first (Dec 2026, Uriah) ====================
   "Things that we're developing … but not push out to the public … us as admin and leadership teams can be using it."
   A part in BETA_C is shown only to beta testers (admins and Campus Leadership — the server's
   betaTester_) until an admin opens it to everyone. The boot's `beta` → S.beta = {tester, open, admin}; `featureOn_(id)`
   is asked wherever the page offers the part. ☰ → 🧪 Beta (`S.view='beta'`, `betaHtml_`) lists what is in beta, with
   **Open to everyone** / **Back to beta** for admins (`betaRelease`). Each part in beta carries a small 🧪 Beta tag
   (`betaTag_`). The words are inline {en, km} (`BT_TX`, Khmer drafts). */
var BETA_C = {
  mediastory:{ ic:'🎬', en:'Tell GP Media a story', km:'ប្រាប់រឿងដល់ GP Media', where:{en:'☰ menu → Operations: send GP Media a story, or ask them to come and film', km:'ម៉ឺនុយ ☰ → ប្រតិបត្តិការ៖ ផ្ញើរឿងទៅ GP Media ឬសុំឲ្យពួកគេមកថត'} },
  somd:{ ic:'🎓', en:'SOMD: the first 90 days, and who needs help', km:'SOMD៖ ៩០ ថ្ងៃដំបូង និងអ្នកដែលត្រូវការជំនួយ', where:{en:'My Ministry → HR, and ☰ → HR: SOMD and Needs help most. New staff see their 90-day plan on My Home; everyone picks a skill on Profile, shown beside their name', km:'ការបម្រើរបស់ខ្ញុំ → HR និង ☰ → HR៖ SOMD និងត្រូវការជំនួយបំផុត។ បុគ្គលិកថ្មីឃើញផែនការ ៩០ ថ្ងៃលើទំព័រដើម; អ្នករាល់គ្នាជ្រើសជំនាញក្នុងប្រវត្តិរូប បង្ហាញក្បែរឈ្មោះ'} },
  deptmeet:{ ic:'🤝', en:'Department meetings', km:'ប្រជុំតាមផ្នែក', where:{en:'My Ministry: a department director’s page → Department. The leadership meeting, shorter, for a director and their ministry leaders — on the same rocks, issues, scorecard and tasks.', km:'ការបម្រើរបស់ខ្ញុំ៖ ទំព័រនាយកផ្នែក → ផ្នែក។ ប្រជុំខ្លីសម្រាប់នាយក និងអ្នកដឹកនាំការបម្រើ ដោយប្រើថ្មធំ បញ្ហា តារាងពិន្ទុ និងកិច្ចការដដែល។'} },
  projects:{ ic:'📁', en:'Projects and issues', km:'គម្រោង និងបញ្ហា', where:{en:'GP Tasks: Projects and Issues beside Tasks. Rocks and ordinary projects on one board or list, and issues that turn into either', km:'GP Tasks៖ កិច្ចការ | គម្រោង | បញ្ហា។ ថ្មធំ និងគម្រោងនៅលើក្តារ ឬបញ្ជីតែមួយ ហើយបញ្ហាក្លាយជាគម្រោង ឬថ្មធំបាន'} },
  rocktasks:{ ic:'🪨', en:'Rocks and tasks, joined', km:'ថ្មធំ និងកិច្ចការ ភ្ជាប់គ្នា', where:{en:'Campus Leadership only — My Ministry → Campus Leadership → Rocks and the Meeting: List | Board | Timeline, and each rock opens to its tasks. A task ticked anywhere moves its rock, and the leadership meeting shows it. In GP Tasks a task can be put under a rock; in the meeting a new task can be for a rock.', km:'ការបម្រើរបស់ខ្ញុំ → ថ្មធំ៖ បញ្ជី | ក្តារ | បន្ទាត់ពេលវេលា ហើយថ្មធំនីមួយៗបើកទៅកិច្ចការរបស់វា។ កិច្ចការដែលបានគូសនៅកន្លែងណាក៏ដោយ រំកិលថ្មធំរបស់វា ហើយកិច្ចប្រជុំក្រុមដឹកនាំបង្ហាញវា។'} },
  chat:{ ic:'💬', en:'Comments', km:'មតិ', where:{en:'The Comment bar at the foot of every task in GP Tasks (📎 adds a photo, a file or a link); 💬 Comments on a project’s or rock’s page; ☰ menu → Comments. On for Campus Leadership while you try it. Approve opens it to everyone who can open the task or project', km:'របារ មតិ នៅខាងក្រោមកិច្ចការនីមួយៗក្នុង GP Tasks (📎 បន្ថែមរូបថត ឯកសារ ឬតំណ); 💬 មតិ លើទំព័រគម្រោង ឬថ្មធំ; ម៉ឺនុយ ☰ → មតិ'}, go:function(){ chtOpen_(''); } },
  yeargoals:{ ic:'🎯', en:'YWAM GP goals for the year', km:'គោលដៅ YWAM GP ប្រចាំឆ្នាំ', where:{en:'☰ menu → YWAM GP goals, and the YWAM GP page: seven numbers, last year’s, each campus’s part, the goal we prayed for, and a bar that fills by itself', km:'ម៉ឺនុយ ☰ → គោលដៅ YWAM GP និងទំព័រ YWAM GP៖ លេខប្រាំពីរ លេខឆ្នាំមុន គោលដៅដែលយើងបានអធិស្ឋាន និងរបារដែលពេញឡើងដោយខ្លួនឯង'} },
  recap:{ ic:'🎬', en:'Our year', km:'ឆ្នាំរបស់យើង', where:{en:'☰ menu → Our year: the year’s story with the real numbers, and a song', km:'ម៉ឺនុយ ☰ → ឆ្នាំរបស់យើង៖ រឿងរ៉ាវនៃឆ្នាំ ជាមួយលេខពិត និងបទចម្រៀង'} },
  vision:{ ic:'🧭', en:'Our vision', km:'ចក្ខុវិស័យរបស់យើង', where:{en:'Campus Leadership’s My Ministry → Vision, and the YWAM GP page', km:'ការបម្រើរបស់ខ្ញុំរបស់ថ្នាក់ដឹកនាំទីតាំង → ចក្ខុវិស័យ និងទំព័រ YWAM GP'} },
  coach:{ ic:'💬', en:'Talk to the coach', km:'និយាយជាមួយគ្រូបង្វឹក', where:{en:'Jobs & your plan', km:'ការងារ និងផែនការរបស់អ្នក'} },
  home:{ ic:'🏠', en:'My Home with four widgets', km:'ទំព័រដើមដែលមានវិដជិតបួន', where:{en:'My Home', km:'ទំព័រដើម'} },
  autonums:{ ic:'🔄', en:'Numbers that count themselves', km:'លេខដែលរាប់ដោយខ្លួនឯង', where:{en:'The Scorecard and Today on My Ministry (schools, Community Service, Skills Training)', km:'តារាងពិន្ទុ និងថ្ងៃនេះ ក្នុងការបម្រើរបស់ខ្ញុំ (សាលា សេវាសហគមន៍ ការបណ្ដុះបណ្ដាលជំនាញ)'} },
  call:{ ic:'📞', en:'Call the coach', km:'ហៅគ្រូបង្វឹក', where:{en:'☰ menu, and Talk it through in GP Tasks', km:'ម៉ឺនុយ ☰ និងនិយាយវាចេញក្នុងកិច្ចការ GP'} },
  leadtiles:{ ic:'🧱', en:'Campus Leadership as tiles', km:'ក្រុមដឹកនាំជាប្រអប់', where:{ en:'My Ministry → Campus Leadership. No row of tabs: the Overview has a tile for the Meeting, Rocks, Vision, Structure, Finances and the rest; a tap opens one, ← Overview comes back.', km:'កិច្ចការបម្រើរបស់ខ្ញុំ → ក្រុមដឹកនាំ។ គ្មានជួរផ្ទាំងទេ៖ ទិដ្ឋភាពទូទៅមានប្រអប់សម្រាប់កិច្ចប្រជុំ ថ្មធំ ចក្ខុវិស័យ រចនាសម្ព័ន្ធ ហិរញ្ញវត្ថុ និងផ្សេងទៀត។' } },
  meetfun:{ ic:'🎉', en:'The leadership meeting, livelier', km:'កិច្ចប្រជុំក្រុមដឹកនាំ កាន់តែរស់រវើក', where:{ en:'My Ministry → Campus Leadership → Meeting. A warm-up question, faces to tap, a bar for the clock, one short line a part, confetti for decisions, and “That’s a wrap!” at the end.', km:'កិច្ចការបម្រើរបស់ខ្ញុំ → ក្រុមដឹកនាំ → កិច្ចប្រជុំ។ សំណួរកម្ដៅ មុខសម្រាប់ចុច របារសម្រាប់នាឡិកា មួយបន្ទាត់ខ្លីក្នុងមួយផ្នែក និង «ចប់ហើយ!» នៅចុងបញ្ចប់។' } },
  myscore:{ ic:'⭐', en:'My scorecard, and stars', km:'តារាងពិន្ទុរបស់ខ្ញុំ និងផ្កាយ', where:{en:'Campus Leadership — My Home: Scorecard widget. Your own role’s numbers, counted by the app; star up to 3 numbers and 3 rocks to put them on the leadership team’s', km:'ថ្នាក់ដឹកនាំ — ទំព័រដើម៖ តារាងពិន្ទុ។ លេខនៃតួនាទីរបស់អ្នក រាប់ដោយកម្មវិធី; ដាក់ផ្កាយលើលេខ ៣ និងថ្មធំ ៣ ដើម្បីដាក់លើតារាងរបស់ក្រុមដឹកនាំ'} },
  hpbar:{ ic:'❤️', en:'Your health bar', km:'របារសុខភាពរបស់អ្នក', where:{en:'My Home: under your photo, and a row in the dashboard card', km:'ទំព័រដើម៖ ក្រោមរូបថតរបស់អ្នក និងជួរមួយក្នុងកាតផ្ទាំងគ្រប់គ្រង'} },
  wins:{ ic:'🏆', en:'Accomplishments', km:'សមិទ្ធផល', where:{en:'☰ menu, and the tags on finished tasks in GP Tasks', km:'ម៉ឺនុយ ☰ និងស្លាកលើកិច្ចការដែលបានបញ្ចប់ក្នុងកិច្ចការ GP'} },
  cnight:{ ic:'🌙', en:'Community Night in the menu', km:'រាត្រីសហគមន៍ក្នុងម៉ឺនុយ', where:{en:'☰ menu → Operations: Community Night invites and rota', km:'ម៉ឺនុយ ☰ → ប្រតិបត្តិការ៖ ការអញ្ជើញ និងកាលវិភាគរាត្រីសហគមន៍'} },
  motion:{ ic:'✨', en:'Smooth motion', km:'ចលនារលូន', where:{en:'The whole app: a sheet or pop-up grows out of the button you tapped and shrinks back into it, pages ease in, and buttons sink a little when pressed.', km:'កម្មវិធីទាំងមូល៖ ផ្ទាំង ឬការលោតឡើងរីកចេញពីប៊ូតុងដែលអ្នកចុច ហើយរួញចូលវិញ ទំព័រផ្លាស់ប្តូរដោយទន់ភ្លន់ ហើយប៊ូតុងស្រុតបន្តិចពេលចុច។'} },
  gptodo:{ ic:'⭐', en:'GP Tasks, the simple way', km:'GP Tasks បែបងាយ', where:{en:'GP Tasks: Today with my top 3, Upcoming, Projects as a list or a board you swipe, and Issues. A project’s top priority is a rock, an issue becomes a task or a project, and any task can be given to someone.', km:'GP Tasks៖ ថ្ងៃនេះ ជាមួយអាទិភាព ៣ ខាងមុខ គម្រោងជាបញ្ជី ឬក្ដារដែលអូសបាន និងបញ្ហា។ អាទិភាពខ្ពស់បំផុតនៃគម្រោងគឺថ្មធំ បញ្ហាក្លាយជាកិច្ចការ ឬគម្រោង ហើយកិច្ចការណាក៏ឲ្យអ្នកដទៃបាន។'} },
  shareteams:{ ic:'↔', en:'Sharing teams between the campuses', km:'ចែករំលែកក្រុមរវាងមូលដ្ឋាន', where:{en:'The portal → Teams: what our other campus asks, both campuses’ calendar, and Share on a team’s record. Teams see “Visit Poipet too?” only once this is open to everyone (View as applicant shows it to you now)', km:'Portal → ក្រុម៖ សំណើពីមូលដ្ឋានមួយទៀត ប្រតិទិនមូលដ្ឋានទាំងពីរ និងចែករំលែកនៅលើកំណត់ត្រាក្រុម។ ក្រុមឃើញកាតនេះតែពេលបើកសម្រាប់អ្នកទាំងអស់គ្នា'} },
  staffdebt:{ ic:'🏦', en:'My staff debt on my profile', km:'បំណុលបុគ្គលិករបស់ខ្ញុំលើប្រវត្តិរូប', where:{en:'Profile & settings → Staff debt, and My finances → Pay the base: each person sees what the finance office’s last report says they owe, found by their name when the office hasn’t linked it.', km:'ប្រវត្តិរូប និងការកំណត់ → បំណុលបុគ្គលិក និង ហិរញ្ញវត្ថុរបស់ខ្ញុំ → បង់ឱ្យមូលដ្ឋាន៖ ម្នាក់ៗឃើញចំនួនដែលរបាយការណ៍ចុងក្រោយរបស់ការិយាល័យហិរញ្ញវត្ថុថាពួកគេជំពាក់។'} },
  l10:{ ic:'⏱️', en:'The leadership meeting on one page (L10)', km:'កិច្ចប្រជុំក្រុមដឹកនាំលើទំព័រតែមួយ (L10)', where:{en:'My Ministry → Campus Leadership → Meeting. Start it and the meeting runs on one page with the board beside it: last week’s tasks first, then half an hour on rocks and projects — only the ones that need us open, a task given out right there, a one-line why when a rock is off track — then anything else, big 3 in the wrap-up and a recap to copy for the group chat.', km:'ការបម្រើ → ក្រុមដឹកនាំទីតាំង → កិច្ចប្រជុំ។ ចាប់ផ្តើម ហើយកិច្ចប្រជុំដំណើរការលើទំព័រតែមួយ ជាមួយក្តារនៅក្បែរ៖ កិច្ចការសប្តាហ៍មុនជាមុន បន្ទាប់មកកន្លះម៉ោងលើថ្មធំ និងគម្រោង រួចរឿងផ្សេងទៀត គោលដៅធំ ៣ ពេលបញ្ចប់ និងសេចក្តីសង្ខេបសម្រាប់ក្រុមជជែក។'} },
  guide:{ ic:'🧭', en:'Learn the YWAM GP app: the guide', km:'រៀនប្រើកម្មវិធី YWAM GP៖ ការណែនាំ', where:{en:'GP Tasks → Projects, the first rock, and under My top 3 in the Inbox: ten short steps, and Show me puts a ring on the thing to tap.', km:'GP Tasks → គម្រោង ជាថ្មធំដំបូង និងក្រោមអាទិភាព ៣ ក្នុងប្រអប់ចូល៖ ដប់ជំហានខ្លី ហើយ «បង្ហាញខ្ញុំ» ដាក់រង្វង់លើអ្វីដែលត្រូវចុច។'} },
  gptabs:{ ic:'✅', en:'GP Tasks with four tabs', km:'GP Tasks មានផ្ទាំងបួន', where:{en:'GP Tasks: Tasks · Projects · Rocks · Issues, ❓ What’s what. Each task says the rock and project it belongs to, and ticking it moves their bars — in the separate GP Tasks app too.', km:'GP Tasks៖ កិច្ចការ · គម្រោង · ថ្មធំ · បញ្ហា និង ❓ អ្វីជាអ្វី។ កិច្ចការនីមួយៗប្រាប់ថ្មធំ និងគម្រោងដែលវាជាផ្នែក ហើយការធីកវាធ្វើឲ្យរបារកើនឡើង — ក្នុងកម្មវិធី GP Tasks ដាច់ដោយឡែកផងដែរ។'} },
  workscore:{ ic:'📈', en:'Projects & tasks scorecard', km:'តារាងពិន្ទុគម្រោង និងកិច្ចការ', where:{en:'My Ministry → Overview, and the Scorecard of the leadership and department meetings',km:'ការបម្រើរបស់ខ្ញុំ → ទិដ្ឋភាពទូទៅ និងតារាងពិន្ទុនៃកិច្ចប្រជុំដឹកនាំ និងផ្នែក'} }
};
/* How the Beta page shows and opens each part (Jan 2027, Andrew: "when you click open, sometimes or most times it doesn't even open … make the
   usability of it easier and cleaner"). g = which heading it sits under, s = one short line, go = opens it, see = what to bring to sight and light
   up once the page is drawn ('' = the page itself is the part). **A new part needs its line here**: tests/test-beta-page.mjs opens every one. */
function btLead_(tab, lead){ S.view='ministry'; S.mentee=null; S.person=null; S.mmTab='ministry'; S.mmBrowseDept=BL_DEPT; S.mmBrowseMinistry=S.me.dept===BL_DEPT ? blMyKey_() : ''; S.lwTab=tab; try{ lwTabKeep_(tab); }catch(e){} if(lead) S.leadTab=lead; render(); window.scrollTo(0,0); }
function btHome_(){ S.view='week'; S.hmOpen=null; S.person=null; S.mentee=null; render(); window.scrollTo(0,0); }
function btView_(v, before){ if(before) before(); S.view=v; render(); window.scrollTo(0,0); }
function btAuto_(){ return mmOptions_().filter(function(x){ return x.dept!==BL_DEPT && autoMetricsFor(S.me.campus, x.dept, x.min).length; })[0]; }   // a ministry page I can open whose numbers count themselves
var BETA_GO = {
  gptodo:{ g:'tasks', s:{en:'Inbox, Projects and Issues',km:'ប្រអប់ទទួល គម្រោង និងបញ្ហា'}, go:function(){ gdSet_(true); gdGo_('inbox'); } },
  gptabs:{ g:'tasks', s:{en:'The other look for GP Tasks: four tabs',km:'រូបរាងមួយទៀតនៃ GP Tasks៖ ផ្ទាំងបួន'}, go:function(){ if(typeof gdSet_==='function') gdSet_(false); S.gptPageScope=null; S.gptFrom='week'; S.wk=''; btView_('tasks'); } },
  projects:{ g:'tasks', s:{en:'Projects, rocks and issues, each with its tasks',km:'គម្រោង ថ្មធំ និងបញ្ហា ជាមួយកិច្ចការរបស់វា'}, go:function(){ if(typeof gdOn_==='function' && gdOn_()) gdGo_('projects'); else pjOpen_('projects'); } },
  wins:{ g:'tasks', s:{en:'What our finished tasks got done',km:'អ្វីដែលកិច្ចការបានបញ្ចប់របស់យើងសម្រេចបាន'}, go:function(){ twOpenPage_(); } },
  guide:{ g:'tasks', s:{en:'Ten short steps that show where to tap',km:'ដប់ជំហានខ្លី ដែលបង្ហាញកន្លែងត្រូវចុច'}, go:function(){ btView_('guide'); } },
  l10:{ g:'lead', s:{en:'The whole meeting on one page',km:'កិច្ចប្រជុំទាំងមូលលើទំព័រតែមួយ'}, go:function(){ btLead_('board','meet'); }, see:'#leadMeet' },
  meetfun:{ g:'lead', s:{en:'A warm-up, faces to tap and confetti',km:'ការកម្តៅសាច់ដុំ រូបមុខសម្រាប់ចុច និងក្រដាសផ្កា'}, go:function(){ btLead_('board','meet'); }, see:'#leadMeet' },
  leadtiles:{ g:'lead', s:{en:'Everything for leadership as apps on one page',km:'អ្វីៗសម្រាប់ថ្នាក់ដឹកនាំ ជាកម្មវិធីលើទំព័រតែមួយ'}, go:function(){ btLead_('base'); }, see:'#lwMore' },
  rocktasks:{ g:'lead', s:{en:'Each rock opens to its tasks',km:'ថ្មធំនីមួយៗបើកឃើញកិច្ចការរបស់វា'}, go:function(){ btLead_('okrs'); }, see:'#rtSeg, #rocksTab' },
  vision:{ g:'lead', s:{en:'One plan for all of YWAM GP',km:'ផែនការតែមួយសម្រាប់ YWAM GP ទាំងមូល'}, go:function(){ btView_('vision', function(){ S.vs=null; }); } },
  deptmeet:{ g:'lead', s:{en:'A shorter meeting for a director and their leaders',km:'កិច្ចប្រជុំខ្លីសម្រាប់នាយក និងអ្នកដឹកនាំរបស់គាត់'}, go:function(){ dmOpen_(''); } },
  myscore:{ g:'lead', s:{en:'Your own numbers, and a star to share them',km:'លេខផ្ទាល់ខ្លួនរបស់អ្នក និងផ្កាយដើម្បីចែករំលែក'}, go:btHome_, see:'[data-hwms], #msHomeFold, [data-hmw="score"]' },
  workscore:{ g:'lead', s:{en:'How many projects and tasks are getting done',km:'គម្រោង និងកិច្ចការប៉ុន្មានកំពុងត្រូវបានបញ្ចប់'}, go:function(){ btLead_('base'); }, see:'#wsc_over' },
  shareteams:{ g:'lead', s:{en:'Ask the other campus to take a team',km:'សុំមូលដ្ឋានម្ខាងទៀតទទួលក្រុម'}, go:function(){ location.href='portal.html?share=1'; }, out:true, can:function(){ return !!(S.me.isAdmin || S.me.portal); }, no:{en:'In the portal: ask an admin for access',km:'ក្នុង Portal៖ សូមសុំការចូលប្រើពីអ្នកគ្រប់គ្រង'} },
  somd:{ g:'lead', s:{en:'New staff’s first 90 days, and who needs help',km:'៩០ ថ្ងៃដំបូងរបស់បុគ្គលិកថ្មី និងអ្នកត្រូវការជំនួយ'}, go:function(){ btView_('hr', function(){ S.hrTab='somd'; S.hrSub='home'; S.hrPersonId=null; }); } },
  home:{ g:'home', s:{en:'Rocks, goals, tasks and scores as four boxes',km:'ថ្មធំ គោលដៅ កិច្ចការ និងពិន្ទុ ជាប្រអប់បួន'}, go:btHome_, see:'#hmWidgets' },
  hpbar:{ g:'home', s:{en:'Your check-in as a bar under your photo',km:'ការរាយការណ៍របស់អ្នកជារបារក្រោមរូបថត'}, go:btHome_, see:'#hpRow' },
  staffdebt:{ g:'home', s:{en:'What each person owes, on their own profile',km:'ចំនួនដែលម្នាក់ៗជំពាក់ លើប្រវត្តិរូបផ្ទាល់ខ្លួន'}, go:function(){ btView_('profile'); }, see:'#profDebt' },
  chat:{ g:'app', s:{en:'Comments on tasks, projects and rocks',km:'មតិលើកិច្ចការ គម្រោង និងថ្មធំ'}, go:function(){ chtOpen_(''); } },
  yeargoals:{ g:'app', s:{en:'Seven numbers we are praying for this year',km:'លេខប្រាំពីរដែលយើងអធិស្ឋានសម្រាប់ឆ្នាំនេះ'}, go:function(){ ygOpen_('week'); } },
  recap:{ g:'app', s:{en:'The year’s story, with the real numbers',km:'រឿងរ៉ាវនៃឆ្នាំ ជាមួយលេខពិត'}, go:function(){ recapOpen_(); } },
  coach:{ g:'app', s:{en:'Plan your year by chatting',km:'រៀបផែនការឆ្នាំដោយជជែក'}, go:function(){ if(typeof coachOn_==='function' && coachOn_()) coachOpen_(); else { jpOpen_('plan'); showMsg(bt_('notHere')); } } },
  call:{ g:'app', s:{en:'Talk out loud and get your week planned',km:'និយាយចេញសំឡេង ហើយរៀបសប្តាហ៍របស់អ្នក'}, go:function(){ if(typeof callOk_==='function' && callOk_()) callOpen_('week'); else showMsg(bt_('callNo')); } },
  mediastory:{ g:'app', s:{en:'Send a story, or ask them to film',km:'ផ្ញើរឿង ឬសុំឲ្យពួកគេមកថត'}, go:function(){ mdStoryOpen_(); } },
  cnight:{ g:'app', s:{en:'Invites and the rota, in the ☰ menu',km:'ការអញ្ជើញ និងកាលវិភាគ ក្នុងម៉ឺនុយ ☰'}, go:function(){ cniOpen_(); } },
  autonums:{ g:'app', s:{en:'Ministry numbers fill themselves in',km:'លេខការបម្រើបំពេញដោយខ្លួនឯង'}, go:function(){ btView_('ministry', function(){ S.mentee=null; S.person=null; S.mmTab='numbers'; if(S.me.dept===BL_DEPT){ var o=btAuto_(); if(o){ S.mmBrowseDept=o.dept; S.mmBrowseMinistry=o.min; } } }); }, see:'#scoreBoard, #mmPlan, #tdToday', can:function(){ return S.me.dept!==BL_DEPT || !!btAuto_(); }, no:{en:'You’ll see it on a ministry’s own page',km:'អ្នកនឹងឃើញវានៅលើទំព័ររបស់ការបម្រើ'} },
  motion:{ g:'app', s:{en:'Pages and pop-ups glide. Already on everywhere',km:'ទំព័រ និងផ្ទាំងរំកិលរលូន។ បើកនៅគ្រប់ទីកន្លែងហើយ'} }
};
var BETA_GROUPS=[['home','🏠'],['tasks','✅'],['lead','🧭'],['app','📱']];
/* Opens a part: the beta view goes on if it was off (or the part wouldn't be there), then what is new is brought to sight and lit up. */
function betaGo_(f){
  var G=BETA_GO[f]; if(!G || !G.go) return;
  if(!featureOn_(f)){ betaViewSet_(true); showMsg(bt_('turnedOn')); }
  try{ G.go(); }catch(e){ S.view='beta'; render(); showMsg(bt_('noOpen')); if(window.console) console.error(e); return; }
  if(G.see) betaSee_(G.see, S.view);
}
/* A finger's tap, taken from finger down to finger up rather than from the click: the page redraws itself when fresh data lands, and a button
   replaced between the two never got its click — Open did nothing, "most times". Down and up on the same part, without a scroll, is a tap. */
function betaTaps_(){
  if(window._betaTp) return; window._betaTp=true; var d=null;
  var at=function(e){ var x=document.elementFromPoint(e.clientX, e.clientY), b=x && x.closest && x.closest('#betaList [data-betago], #betaList [data-betamore]'); return b ? (b.getAttribute('data-betago') ? 'go|'+b.getAttribute('data-betago') : 'more|'+b.getAttribute('data-betamore')) : ''; };
  document.addEventListener('pointerdown', function(e){ d=null; if(S.view==='beta' && e.pointerType==='touch' && e.isPrimary){ var k=at(e); if(k) d={ k:k, x:e.clientX, y:e.clientY, t:Date.now() }; } }, true);
  document.addEventListener('pointercancel', function(){ d=null; }, true);
  document.addEventListener('pointerup', function(e){ var q=d; d=null; if(!q || S.view!=='beta' || Date.now()-q.t>900 || Math.abs(e.clientX-q.x)>24 || Math.abs(e.clientY-q.y)>14 || at(e)!==q.k) return;
    var eat=function(ev){ if(!ev.isTrusted) return; ev.stopPropagation(); ev.preventDefault(); off(); }, off=function(){ document.removeEventListener('click', eat, true); };   // the click of this same tap, wherever it lands now
    document.addEventListener('click', eat, true); setTimeout(off, 450);
    var p=q.k.split('|'); gpTap(); if(p[0]==='go') betaGo_(p[1]); else { S.btOpen=S.btOpen===p[1] ? '' : p[1]; render(); } }, true);
}
function betaSee_(sel, view){
  var n=0, lit=0, tick=function(){ if(S.view!==view){ document.querySelectorAll('.betaLit').forEach(function(x){ x.classList.remove('betaLit'); }); return; }
    var e=Array.prototype.filter.call(document.querySelectorAll(sel), function(x){ return x.getClientRects().length; })[0];
    if(e){ e.classList.add('betaLit'); if(!lit) window.scrollTo(0, Math.max(0, e.getBoundingClientRect().top+window.scrollY-110));
      if(++lit>16){ e.classList.remove('betaLit'); return; } }   // lit for about two and a half seconds, through any redraw as the page fills in
    else if(!lit && ++n>40){ showMsg(bt_('notHere')); return; }
    else if(lit) lit++;
    setTimeout(tick, 150); };
  setTimeout(tick, 60);
}
var BT_TX = {
  menu:{en:'Beta',km:'បេតា'},
  shortOn:{en:'Beta view on',km:'ទិដ្ឋភាពបេតា បើក'}, shortOff:{en:'Beta view off',km:'ទិដ្ឋភាពបេតា បិទ'},
  tag:{en:'Beta',km:'បេតា'},
  title:{en:'🧪 Beta',km:'🧪 បេតា'},
  sub:{en:'Try something new. Then tap ⋯ to approve or reject it.',km:'សាកល្បងអ្វីថ្មី។ បន្ទាប់មកចុច ⋯ ដើម្បីយល់ព្រម ឬបដិសេធ។'},
  subLead:{en:'Open anything here to try it. Admins decide what everyone gets.',km:'បើកអ្វីមួយនៅទីនេះដើម្បីសាកល្បង។ អ្នកគ្រប់គ្រងសម្រេចថាអ្វីដែលអ្នករាល់គ្នានឹងទទួលបាន។'},
  inBeta:{en:'In beta',km:'ក្នុងបេតា'},
  everyone:{en:'Open to everyone',km:'បើកឲ្យអ្នករាល់គ្នា'},
  back:{en:'Back to beta',km:'ត្រឡប់ទៅបេតាវិញ'},
  open:{en:'Open',km:'បើក'}, more:{en:'More about {f}',km:'ព័ត៌មានបន្ថែមអំពី {f}'},
  turnedOn:{en:'Beta view switched on',km:'បានបើកទិដ្ឋភាពបេតា'}, noOpen:{en:'That didn’t open. Pull down to refresh, then try again.',km:'វាមិនបានបើកទេ។ ទាញចុះដើម្បីផ្ទុកឡើងវិញ រួចសាកម្តងទៀត។'},
  notHere:{en:'It is switched on, but there is nothing for you to see here yet.',km:'វាបានបើកហើយ ប៉ុន្តែមិនទាន់មានអ្វីឲ្យអ្នកឃើញនៅទីនេះទេ។'},
  callNo:{en:'Calls don’t work on this phone or browser.',km:'ការហៅមិនដំណើរការលើទូរស័ព្ទ ឬកម្មវិធីរុករកនេះទេ។'},
  g_home:{en:'My Home and me',km:'ទំព័រដើម និងខ្ញុំ'}, g_tasks:{en:'Tasks and projects',km:'កិច្ចការ និងគម្រោង'}, g_lead:{en:'Leadership',km:'ថ្នាក់ដឹកនាំ'}, g_app:{en:'Around the app',km:'ក្នុងកម្មវិធី'},
  decide:{en:'Should everyone have it?',km:'គួរឲ្យអ្នករាល់គ្នាមានវាទេ?'},
  where:{en:'Where: {w}',km:'នៅ៖ {w}'},
  ask:{en:'Open “{f}” to everyone on staff?',km:'បើក “{f}” ឲ្យបុគ្គលិកទាំងអស់?'},
  done:{en:'Saved',km:'បានរក្សាទុក'},
  failed:{en:'Could not save. Try again.',km:'មិនអាចរក្សាទុកបានទេ។ សូមព្យាយាមម្តងទៀត។'},
  homeBack:{en:'← My Home',km:'← ទំព័រដើម'},
  view:{en:'Beta view',km:'ទិដ្ឋភាពបេតា'},
  viewOn:{en:'On: you see the new parts',km:'បើក៖ អ្នកឃើញផ្នែកថ្មី'},
  viewOff:{en:'Off: you see what everyone sees',km:'បិទ៖ អ្នកឃើញដូចអ្នករាល់គ្នា'},
  bar:{en:'Beta view is on',km:'ទិដ្ឋភាពបេតាបានបើក'},
  barOff:{en:'Switch off',km:'បិទ'},
  barSee:{en:'See what’s new ({n})',km:'មើលអ្វីថ្មី ({n})'},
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
function betaViewOn_(){ if(!betaTesterC_()) return false; var v=lsGet('gp-beta-view'); return v==='1' || (v!=='0' && !!S.beta.admin && !navigator.webdriver); }   // a leader who isn't an admin starts with it off (Jan 2027): their app doesn't change until they open something or switch it on
  //   // on unless the tester switched it off; off under a test browser unless a test sets it (Dec 2026: "deploy them only to our leaders")   // on unless the tester switched it off (Dec 2026: "deploy them only to our leaders")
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
function betaRowHtml_(f, kind){
  var x=BETA_C[f], G=BETA_GO[f]||{}, km=typeof LANG!=='undefined' && LANG==='km', wh=x.where ? (km ? x.where.km : x.where.en) : '', admin=(S.beta||{}).admin, up=S.btOpen===f, cant=!!(G.can && !G.can()), say=cant && G.no || G.s, sh=say ? (km ? say.km : say.en) : '';
  var words='<span class="betaIc" aria-hidden="true">'+x.ic+'</span><span class="betaTx"><b>'+esc(btName_(f))+'</b>'+(sh ? '<small>'+esc(sh)+'</small>' : '')+'</span>';
  if(kind==='gone') return '<div class="betaRow gone" data-betagone="'+f+'"><div class="betaLine1"><span class="betaMain">'+words+'</span><button class="btn ghost small" data-betaback="'+f+'">'+esc(bt_('bringBack'))+'</button></div></div>';
  return '<div class="betaRow'+(kind==='done'?' done':'')+(up?' up':'')+'" data-betarow="'+f+'"><div class="betaLine1">'+
    (G.go && !cant ? '<button class="betaMain" data-betago="'+f+'">'+words+'<span class="betaOpenB">'+esc(bt_('open'))+(G.out?' ↗':'')+'</span></button>' : '<span class="betaMain">'+words+'</span>')+
    '<button class="betaMore" data-betamore="'+f+'" aria-expanded="'+up+'" aria-label="'+esc(bt_('more',{f:btName_(f)}))+'">⋯</button></div>'+
    (up ? '<div class="betaBody">'+(wh ? '<p class="sub">'+esc(wh)+'</p>' : '')+
      (!admin ? '' : kind==='done' ? '<button class="btn ghost small" data-betarel="'+f+'|0">'+esc(bt_('back'))+'</button>' :
        '<b>'+esc(bt_('decide'))+'</b><div class="btnRow"><button class="btn small" data-betarel="'+f+'|1">✓ '+esc(bt_('approve'))+'</button><button class="btn ghost small betaRej" data-betareject="'+f+'">✕ '+esc(bt_('reject'))+'</button></div>')+'</div>' : '')+'</div>';
}
function betaHtml_(){
  var B=S.beta||{}, h='<button class="linkbtn" id="betaBack" style="text-align:left">'+esc(bt_('homeBack'))+'</button><h2>'+esc(bt_('title'))+'</h2><p class="sub">'+esc(bt_(B.admin ? 'sub' : 'subLead'))+'</p>'+betaSwitchHtml_()+'<div id="betaList">';
  /* What still waits is on top, under four headings; an approved part moves down to Approved (open to everyone), a rejected one to
     Rejected (off for everyone), both folded (Dec 2026, Uriah: "when it's approved it goes away or reject and it also goes away") */
  var live=Object.keys(BETA_C).filter(function(f){ return !betaOff_(f); }), wait=live.filter(function(f){ return !betaOpen_(f); }), okd=live.filter(betaOpen_), gone=B.admin ? Object.keys(BETA_C).filter(betaOff_) : [];
  if(!wait.length) h+='<div class="card" id="betaNone"><p class="sub" style="margin:0">'+esc(bt_('none'))+'</p></div>';
  BETA_GROUPS.forEach(function(g){ var l=wait.filter(function(f){ return ((BETA_GO[f]||{}).g||'app')===g[0]; }); if(!l.length) return;
    h+='<h3 class="betaGroup" data-betagroup="'+g[0]+'">'+g[1]+' '+esc(bt_('g_'+g[0]))+'</h3><div class="card betaCard">'+l.map(function(f){ return betaRowHtml_(f); }).join('')+'</div>'; });
  var fold=function(id, k, head, l, kind){ if(!l.length) return ''; var up=(S.btFold||{})[k];
    return '<details class="card betaFold" id="'+id+'" data-betafold="'+k+'"'+(up?' open':'')+'><summary>'+head+' · '+l.length+'</summary>'+l.map(function(f){ return betaRowHtml_(f, kind); }).join('')+'</details>'; };
  h+=fold('betaApproved', 'ok', '✅ '+esc(bt_('approved')), okd, 'done')+fold('betaRejected', 'no', '🚫 '+esc(bt_('rejected')), gone, 'gone');
  return h+'</div>';
}
function bindBeta_(){
  var vb=document.getElementById('betaViewBtn'); if(vb) vb.onclick=function(){ gpTap(); betaViewSet_(!betaViewOn_()); render(); };
  var m=document.getElementById('main'), old=document.getElementById('betaBar');
  if(old) old.remove();
  if(m && betaViewOn_() && S.view!=='beta'){   // the Beta page has the switch itself
    var bar=document.createElement('div'); bar.id='betaBar'; bar.className='betaBar';
    var nIn=Object.keys(BETA_C).filter(function(f){ return !betaOpen_(f) && !betaOff_(f); }).length;
    bar.innerHTML='<span>🧪 '+esc(bt_('bar'))+' · <button class="linkbtn inline" id="betaBarSee">'+esc(bt_('barSee',{n:nIn}))+'</button>'+'</span><button class="linkbtn inline" id="betaBarOff">'+esc(bt_('barOff'))+'</button>';
    m.insertBefore(bar, m.firstChild); document.getElementById('betaBarOff').onclick=function(){ gpTap(); betaViewSet_(false); render(); };
    var bs=document.getElementById('betaBarSee'); if(bs) bs.onclick=function(){ gpTap(); S.view='beta'; render(); window.scrollTo(0,0); }; }
  if(S.view!=='beta') return;
  betaTaps_();
  var bk=document.getElementById('betaBack'); if(bk) bk.onclick=function(){ gpTap(); S.view='week'; render(); window.scrollTo(0,0); };
  document.querySelectorAll('[data-betago]').forEach(function(b){ b.onclick=function(){ gpTap(); betaGo_(b.getAttribute('data-betago')); }; });   // a mouse or the keyboard; a finger: betaTaps_
  document.querySelectorAll('[data-betamore]').forEach(function(b){ b.onclick=function(){ gpTap(); var f=b.getAttribute('data-betamore'); S.btOpen=S.btOpen===f ? '' : f; render(); }; });
  document.querySelectorAll('[data-betafold]').forEach(function(d){ d.ontoggle=function(){ S.btFold=S.btFold||{}; S.btFold[d.getAttribute('data-betafold')]=d.open; }; });
  document.querySelectorAll('[data-betarel]').forEach(function(b){ b.onclick=function(){ var p=b.getAttribute('data-betarel').split('|'), on=p[1]==='1';
    if(on && !gpAsk_(bt_('ask',{f:btName_(p[0])}))) return;
    b.disabled=true;
    run('betaRelease',[S.auth.user,S.auth.pin,p[0],on],function(r){ b.disabled=false; if(!r || !r.ok){ showMsg(bt_('failed')); return; }
      S.beta={ tester:r.tester, open:r.open, off:r.off||{}, admin:r.admin }; showMsg(bt_('done')); render(); }, function(){ b.disabled=false; showMsg(bt_('failed')); }); }; });
  var remove=function(f, off, b){ if(b) b.disabled=true;
    run('betaRemove',[S.auth.user,S.auth.pin,f,off],function(r){ if(b) b.disabled=false; if(!r || !r.ok){ showMsg(bt_('failed')); return; }
      S.beta={ tester:r.tester, open:r.open, off:r.off||{}, admin:r.admin }; showMsg(bt_('done')); render(); }, function(){ if(b) b.disabled=false; showMsg(bt_('failed')); }); };
  document.querySelectorAll('[data-betareject]').forEach(function(b){ b.onclick=function(){ var f=b.getAttribute('data-betareject');
    if(!gpAsk_(bt_('rejAsk',{f:btName_(f)}))) return; remove(f, true, b); }; });
  document.querySelectorAll('[data-betaback]').forEach(function(b){ b.onclick=function(){ gpTap(); remove(b.getAttribute('data-betaback'), false, b); }; });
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

