/* ==================== GP Tasks' four tabs — beta part 'gptabs' (Dec 2026, Andrew) ====================
   "Having like the tasks its own thing, but still linked to the projects … on the task … underneath it shows like in small text like what rock or
   what project is linked with that task … when you mark a task, it automatically moves the progress bar … the GP tasks separate app … keep it
   … just tasks and the calendar … but still integrated and connected." From the preview he approved ("Try it: GP Tasks with four tabs").

   Main app — GP Tasks is four tabs (g4SegHtml_, drawn by ctSegHtml_ while g4On_()):
   - ✅ Tasks: GP Tasks' own page, with its lists as before (Inbox | This week, the ministry's list, private and shared lists) — the Projects
     beta's one row of list / project / rock tabs stands aside (12-tasks.js asks g4On_()).
   - 📁 Projects (S.view 'gp4', part 'projects'): every project of my teams, List | Board (To do · Doing · Done, a project moves along by
     itself as its tasks are done), a project's page with its rock, its bar, its tasks as a List | Board, and one box to add a task.
   - 🪨 Rocks (part 'rocks'): this quarter's rocks with their bars; a rock's page lists its projects and its own tasks.
   - ⚠️ Issues: the Projects beta's own Issues page (71-projects.js), under the same row.
   - ❓ What's what explains a task, a project, a rock, the scorecard and an issue.
   Both apps — under each task in GP Tasks, in small text, the rock and project it belongs to (g4LinkHtml_, from getGpTasks' `links`), a tap
   opening it (in the separate app a small sheet with its bar, g4MiniHtml_); ticking a task says how far the bars moved (g4Took_).
   Data: the one GP Tasks store, the projects store and the rocks store — nothing is copied. A project may be part of a rock (`rockId`,
   saveProject) and then its tasks count for the rock too (api.js rockTasksSync_). The words are {en, km} here (G4_TX), the Khmer a draft. */
var G4_TX={
  lists:{en:'Lists',km:'បញ្ជី'}, listsT:{en:'Which lists to show',km:'បញ្ជីណាដែលត្រូវបង្ហាញ'}, listsHow:{en:'Tick the lists you want to see. Hold ⠿ and drag to put them in your order.',km:'ធីកបញ្ជីដែលអ្នកចង់ឃើញ។ សង្កត់ ⠿ ហើយអូសដើម្បីដាក់តាមលំដាប់របស់អ្នក។'},
  listsHint:{en:'Tap <b>Lists</b> to choose which lists show in this row',km:'ចុច <b>បញ្ជី</b> ដើម្បីជ្រើសបញ្ជីដែលបង្ហាញក្នុងជួរនេះ'}, first:{en:'always first',km:'នៅមុខគេជានិច្ច'}, listsMore:{en:'More options',km:'ជម្រើសផ្សេងទៀត'}, listOpts:{en:'Rename, share, colour and delete are for the list that is open: {name}',km:'ប្ដូរឈ្មោះ ចែករំលែក ពណ៌ និងលុប គឺសម្រាប់បញ្ជីដែលកំពុងបើក៖ {name}'},
  preMine:{en:'Just mine',km:'តែរបស់ខ្ញុំ'}, preMin:{en:'My ministries',km:'ការបម្រើរបស់ខ្ញុំ'}, preAll:{en:'Everything',km:'ទាំងអស់'}, dcOn:{en:'Colour by department',km:'ពណ៌តាមនាយកដ្ឋាន'},
  mineOnly:{en:'Mine (personal)',km:'របស់ខ្ញុំ (ផ្ទាល់ខ្លួន)'}, rlTitle2:{en:'Q{q} rocks / projects',km:'ថ្មធំ / គម្រោង ត្រីមាស {q}'}, rlLoose:{en:'{n} not linked',km:'{n} មិនទាន់ភ្ជាប់'},
  unlSub:{en:'Team tasks that aren’t part of a rock or project yet. Link the ones that belong to one — the rest are fine as they are.',km:'កិច្ចការក្រុមដែលមិនទាន់ជាផ្នែកនៃថ្មធំ ឬគម្រោង។ ភ្ជាប់អ្វីដែលត្រូវភ្ជាប់ — នៅសល់ទុកដូច្នេះក៏បាន។'}, unlLink:{en:'Link',km:'ភ្ជាប់'}, unlFine:{en:'These are fine as they are',km:'ទុកដូច្នេះក៏បាន'}, unlTiny:{en:'Link to a rock or project',km:'ភ្ជាប់ទៅថ្មធំ ឬគម្រោង'},
  rlRocks:{en:'Rocks · this quarter’s priorities',km:'ថ្មធំ · អាទិភាពនៃត្រីមាសនេះ'}, rlProjs:{en:'Projects on their own',km:'គម្រោងដាច់ដោយឡែក'}, addTaskT:{en:'＋ Task',km:'＋ កិច្ចការ'},
  rlTap2:{en:'Tap one to open it. ＋ Task adds a task that is already linked to it.',km:'ចុចមួយដើម្បីបើក។ ＋ កិច្ចការ បន្ថែមកិច្ចការដែលភ្ជាប់ជាមួយវារួចហើយ។'},
  linkTo:{en:'Link to a rock / project',km:'ភ្ជាប់ទៅថ្មធំ / គម្រោង'}, linkTeam:{en:'Whose rocks and projects',km:'ថ្មធំ និងគម្រោងរបស់អ្នកណា'}, linkNone:{en:'No rocks or projects here yet.',km:'មិនទាន់មានថ្មធំ ឬគម្រោងនៅទីនេះទេ។'},
  linkOther:{en:'This belongs to {team}. The task counts toward their work.',km:'នេះជារបស់ {team}។ កិច្ចការនេះរាប់ចូលការងាររបស់ពួកគេ។'},
  nWhat:{en:'What needs doing?',km:'ត្រូវធ្វើអ្វី?'}, nToday:{en:'Today',km:'ថ្ងៃនេះ'}, nTomorrow:{en:'Tomorrow',km:'ថ្ងៃស្អែក'}, nNextWk:{en:'Next week',km:'សប្តាហ៍ក្រោយ'}, nPick:{en:'Pick a day',km:'ជ្រើសថ្ងៃ'}, nTime:{en:'Time',km:'ម៉ោង'},
  linkFor:{en:'For “{t}”',km:'សម្រាប់ «{t}»'}, linked:{en:'Linked to {name}',km:'បានភ្ជាប់ទៅ {name}'}, swapT:{en:'Your three weekly goals are full',km:'គោលដៅប្រចាំសប្តាហ៍ទាំងបីរបស់អ្នកពេញហើយ'}, swapQ:{en:'Which one should make room for “{t}”?',km:'មួយណាគួរទុកកន្លែងឲ្យ «{t}»?'}, swapped:{en:'Swapped into this week’s goals ⭐',km:'បានប្តូរចូលគោលដៅសប្តាហ៍នេះ ⭐'}, swapKeep:{en:'Keep my three',km:'រក្សាទាំងបីរបស់ខ្ញុំ'},
  fDesc:{en:'Description',km:'ការពិពណ៌នា'}, fDate:{en:'Deadline',km:'ថ្ងៃកំណត់'}, fWho:{en:'Who (one or more people)',km:'អ្នកណា (ម្នាក់ ឬច្រើននាក់)'},
  addTaskP:{en:'Add a task…',km:'បន្ថែមកិច្ចការ…'}, who:{en:'Who',km:'អ្នកណា'}, byWhen:{en:'By when',km:'ត្រឹមពេលណា'}, everyone:{en:'Everyone else',km:'អ្នកផ្សេងទៀត'},
  hereAt:{en:'You’re looking at',km:'អ្នកកំពុងមើល'}, hereBack:{en:'Back to the task',km:'ត្រឡប់ទៅកិច្ចការ'},
  mAll:{en:'All',km:'ទាំងអស់'}, mMine:{en:'Mine',km:'របស់ខ្ញុំ'}, mNone:{en:'Nothing here is given to you.',km:'គ្មានអ្វីនៅទីនេះប្រគល់ឲ្យអ្នកទេ។'}, wEvery:{en:'Everything',km:'ទាំងអស់'},
  wMineNote:{en:'What is yours this week. ☆ makes a task one of your weekly goals.',km:'អ្វីដែលជារបស់អ្នកសប្តាហ៍នេះ។ ☆ ធ្វើឲ្យកិច្ចការក្លាយជាគោលដៅប្រចាំសប្តាហ៍របស់អ្នក។'},
  goalMake:{en:'Make it a weekly goal',km:'ធ្វើជាគោលដៅប្រចាំសប្តាហ៍'}, goalOn:{en:'One of my weekly goals — tap to take it off',km:'ជាគោលដៅប្រចាំសប្តាហ៍របស់ខ្ញុំ — ចុចដើម្បីដកចេញ'},
  goalAdded:{en:'Added to this week’s goals ⭐',km:'បានបន្ថែមទៅគោលដៅសប្តាហ៍នេះ ⭐'}, goalOff:{en:'Taken off this week’s goals',km:'បានដកចេញពីគោលដៅសប្តាហ៍នេះ'}, goalFull:{en:'You already have three goals this week. Take one off first.',km:'អ្នកមានគោលដៅបីរួចហើយសប្តាហ៍នេះ។ សូមដកមួយចេញសិន។'},
  tasks:{en:'Tasks',km:'កិច្ចការ'}, projects:{en:'Projects',km:'គម្រោង'}, rocks:{en:'Rocks',km:'ថ្មធំ'}, issues:{en:'Issues',km:'បញ្ហា'},
  help:{en:'What’s what',km:'អ្វីជាអ្វី'}, back:{en:'My Home',km:'ទំព័រដើម'},
  pLead:{en:'Bigger jobs, made of tasks. Some help reach a rock.',km:'ការងារធំៗ ដែលមានកិច្ចការច្រើន។ ខ្លះជួយឲ្យដល់ថ្មធំ។'},
  rLead:{en:'The 3 or 4 big things we get done this quarter. Each fills up as its projects and tasks are done.',km:'រឿងធំ ៣ ឬ ៤ ដែលយើងធ្វើឲ្យរួចក្នុងត្រីមាសនេះ។ នីមួយៗពេញឡើងនៅពេលគម្រោង និងកិច្ចការរបស់វារួចរាល់។'},
  list:{en:'☰ List',km:'☰ បញ្ជី'}, board:{en:'▦ Board',km:'▦ ក្តារ'},
  todo:{en:'To do',km:'ត្រូវធ្វើ'}, doing:{en:'Doing',km:'កំពុងធ្វើ'}, done:{en:'Done',km:'រួចរាល់'},
  nTasks:{en:'{n} tasks',km:'កិច្ចការ {n}'}, nTask1:{en:'1 task',km:'កិច្ចការ ១'},
  inRock:{en:'Part of 🪨 {name}',km:'ជាផ្នែកនៃ 🪨 {name}'}, noRock:{en:'No rock — a job on its own',km:'គ្មានថ្មធំ — ការងារដោយឡែក'},
  nOf:{en:'{d} of {n} tasks done',km:'រួច {d} ក្នុងចំណោម {n} កិច្ចការ'}, noTasks:{en:'No tasks yet',km:'មិនទាន់មានកិច្ចការ'},
  inside:{en:'{p} projects · {n} tasks',km:'{p} គម្រោង · {n} កិច្ចការ'}, inside1:{en:'1 project · {n} tasks',km:'1 គម្រោង · {n} កិច្ចការ'},
  project:{en:'📁 Project',km:'📁 គម្រោង'}, rock:{en:'🪨 Rock · Q{q}',km:'🪨 ថ្មធំ · ត្រីមាស {q}'},
  pPage:{en:'A job with a finish line. Its bar fills as its tasks are done.',km:'ការងារដែលមានទីបញ្ចប់។ របាររបស់វាពេញឡើងនៅពេលកិច្ចការរួច។'},
  rPage:{en:'One of this quarter’s big goals. Done when everything in it is done.',km:'គោលដៅធំមួយនៃត្រីមាសនេះ។ រួចនៅពេលអ្វីៗក្នុងវារួចរាល់។'},
  putRock:{en:'Part of a rock',km:'ជាផ្នែកនៃថ្មធំ'}, noneRock:{en:'Not part of a rock',km:'មិនមែនជាផ្នែកនៃថ្មធំ'},
  rp:{en:'Projects',km:'គម្រោង'}, rpLead:{en:'Rocks are this quarter’s big priority projects. Projects are any other job with a finish line. Tasks go under either.',km:'ថ្មធំ គឺជាគម្រោងអាទិភាពធំៗនៃត្រីមាសនេះ។ គម្រោង គឺជាការងារផ្សេងទៀតដែលមានចំណុចបញ្ចប់។ កិច្ចការស្ថិតនៅក្រោមមួយណាក៏បាន។'},
  showWhat:{en:'Rocks, projects or both',km:'ថ្មធំ គម្រោង ឬទាំងពីរ'}, kDay:{en:'Day',km:'ថ្ងៃ'}, kTask:{en:'Task',km:'កិច្ចការ'},
  showAll:{en:'Both',km:'ទាំងពីរ'}, showR:{en:'Rocks',km:'ថ្មធំ'}, showP:{en:'Projects',km:'គម្រោង'}, timeline:{en:'Timeline',km:'តារាងពេលវេលា'},
  onlyMine:{en:'Only mine',km:'តែរបស់ខ្ញុំ'},
  laneR:{en:'This quarter’s priorities',km:'អាទិភាពនៃត្រីមាសនេះ'}, laneP:{en:'Everything else with a finish line',km:'អ្វីៗផ្សេងទៀតដែលមានទីបញ្ចប់'},
  helpBack:{en:'Use the GP Tasks everyone has instead',km:'ប្រើ GP Tasks ដែលគ្រប់គ្នាមានវិញ'},
  delP:{en:'Delete this project',km:'លុបគម្រោងនេះ'}, delR:{en:'Delete this rock',km:'លុបថ្មធំនេះ'}, deleted:{en:'Deleted — its tasks are still in GP Tasks',km:'បានលុប — កិច្ចការរបស់វានៅក្នុង GP Tasks'},
  priL:{en:'Priority',km:'អាទិភាព'}, priHigh:{en:'High',km:'ខ្ពស់'}, priNormal:{en:'Normal',km:'ធម្មតា'}, priLow:{en:'Low',km:'ទាប'},
  whose:{en:'Whose',km:'របស់អ្នកណា'}, mine:{en:'My teams',km:'ក្រុមរបស់ខ្ញុំ'}, me:{en:'Just mine',km:'តែរបស់ខ្ញុំ'},
  onOwn:{en:'Projects on their own',km:'គម្រោងដោយឡែក'}, inRockN:{en:'{n} projects',km:'គម្រោង {n}'}, openIt:{en:'Open',km:'បើក'},
  noRP:{en:'Nothing here yet. Tap ＋ to add a rock or a project.',km:'មិនទាន់មានអ្វីនៅទីនេះទេ។ ចុច ＋ ដើម្បីបន្ថែមថ្មធំ ឬគម្រោង។'}, kindQ:{en:'What is it?',km:'វាជាអ្វី?'},
  tlNow:{en:'Today',km:'ថ្ងៃនេះ'}, tlNote:{en:'Rocks run the whole quarter; a project from the day it was made to its due day. A dot is a task with a day.',km:'ថ្មធំដំណើរការពេញមួយត្រីមាស គម្រោងចាប់ពីថ្ងៃបង្កើតដល់ថ្ងៃកំណត់។ ចំណុចមួយគឺជាកិច្ចការដែលមានថ្ងៃ។'},
  pIn:{en:'Projects in this rock',km:'គម្រោងក្នុងថ្មធំនេះ'}, newInR:{en:'New project in this rock',km:'គម្រោងថ្មីក្នុងថ្មធំនេះ'}, own:{en:'Its own tasks',km:'កិច្ចការផ្ទាល់របស់វា'},
  addT:{en:'Add a task',km:'បន្ថែមកិច្ចការ'}, addTph:{en:'What needs doing?',km:'តើត្រូវធ្វើអ្វី?'},
  newP:{en:'New project',km:'គម្រោងថ្មី'}, newR:{en:'New rock',km:'ថ្មធំថ្មី'}, name:{en:'Name it',km:'ដាក់ឈ្មោះ'},
  pNote:{en:'A bigger job made of tasks. Put it in a rock if it helps reach one.',km:'ការងារធំដែលមានកិច្ចការច្រើន។ ដាក់វាក្នុងថ្មធំ បើវាជួយឲ្យដល់។'},
  rNote:{en:'One of this quarter’s 3 or 4 big goals. Shows in the leadership meeting.',km:'គោលដៅធំមួយក្នុងចំណោម ៣ ឬ ៤ នៃត្រីមាសនេះ។ បង្ហាញក្នុងកិច្ចប្រជុំដឹកនាំ។'},
  add:{en:'Add',km:'បន្ថែម'}, cancel:{en:'Cancel',km:'បោះបង់'},
  noP:{en:'No projects yet. Tap ＋ to start one.',km:'មិនទាន់មានគម្រោង។ ចុច ＋ ដើម្បីចាប់ផ្តើម។'},
  noR:{en:'No rocks this quarter yet. Tap ＋ to add one.',km:'មិនទាន់មានថ្មធំក្នុងត្រីមាសនេះ។ ចុច ＋ ដើម្បីបន្ថែម។'},
  next:{en:'Next quarter',km:'ត្រីមាសក្រោយ'}, doneN:{en:'Done ({n})',km:'រួចរាល់ ({n})'},
  loading:{en:'Loading…',km:'កំពុងផ្ទុក…'}, failed:{en:'Could not save — check your connection and try again.',km:'មិនអាចរក្សាទុកបាន — ពិនិត្យការតភ្ជាប់ ហើយព្យាយាមម្តងទៀត។'},
  noRockErr:{en:'Pick a rock of your own campus, this quarter or next.',km:'ជ្រើសថ្មធំនៃមូលដ្ឋានរបស់អ្នក ត្រីមាសនេះ ឬក្រោយ។'},
  moved:{en:'✓ Done —',km:'✓ រួចរាល់ —'},
  start:{en:'▶ Start',km:'▶ ចាប់ផ្តើម'}, finish:{en:'✓ Done',km:'✓ រួច'}, undo:{en:'↺ Undo',km:'↺ មិនធ្វើវិញ'},
  bNoteP:{en:'A project moves along by itself as its tasks are done. Tap one to open it.',km:'គម្រោងផ្លាស់ទីដោយខ្លួនឯង នៅពេលកិច្ចការរបស់វារួច។ ចុចដើម្បីបើក។'},
  bNoteT:{en:'Move a task along with its button. When it reaches Done, the bar moves.',km:'ផ្លាស់ទីកិច្ចការដោយប៊ូតុងរបស់វា។ ពេលដល់ រួចរាល់ របារកើនឡើង។'},
  seeMain:{en:'See everything in the YWAM GP app ›',km:'មើលទាំងអស់ក្នុងកម្មវិធី YWAM GP ›'}, close:{en:'Close',km:'បិទ'},
  hTask:{en:'One thing to do. One person, maybe a day.',km:'រឿងមួយដែលត្រូវធ្វើ។ មនុស្សម្នាក់ ប្រហែលមួយថ្ងៃ។'},
  hProj:{en:'A job with a finish line, made of tasks. It can be big or small.',km:'ការងារដែលមានទីបញ្ចប់ ផ្សំឡើងពីកិច្ចការ។ វាអាចធំ ឬតូច។'},
  hRock:{en:'A project we chose as one of this quarter’s 3–4 priorities. Same kind of thing as a project, just first in line.',km:'គម្រោងដែលយើងជ្រើសជាអាទិភាពមួយក្នុងចំណោម ៣–៤ នៃត្រីមាសនេះ។ ដូចគម្រោងដែរ គ្រាន់តែនៅមុខគេ។'},
  hScore:{en:'Numbers we watch every week. Not tasks — they stay on My Ministry and in the meeting. A rock often starts from a number that’s off track.',km:'លេខដែលយើងតាមដានរៀងរាល់សប្តាហ៍។ មិនមែនជាកិច្ចការ — វានៅលើការបម្រើរបស់ខ្ញុំ និងក្នុងកិច្ចប្រជុំ។ ថ្មធំច្រើនតែចាប់ផ្តើមពីលេខដែលមិនដើរតាមផែនការ។'},
  hIssue:{en:'Something in the way. Decide it: a task, a project, a rock, or solved.',km:'អ្វីមួយដែលរារាំង។ សម្រេចវា៖ កិច្ចការ គម្រោង ថ្មធំ ឬដោះស្រាយរួច។'},
  hTop:{en:'Rocks and projects are the same kind of thing: a job made of tasks. A rock is simply one we made a priority for this quarter.',km:'ថ្មធំ និងគម្រោងគឺជារបស់ប្រភេទដូចគ្នា៖ ការងារដែលផ្សំឡើងពីកិច្ចការ។ ថ្មធំគ្រាន់តែជាគម្រោងដែលយើងដាក់ជាអាទិភាពសម្រាប់ត្រីមាសនេះ។'},
  scorecard:{en:'Scorecard',km:'តារាងពិន្ទុ'}, issue:{en:'Issue',km:'បញ្ហា'}, task:{en:'Task',km:'កិច្ចការ'}, projectW:{en:'Project',km:'គម្រោង'}, rockW:{en:'Rock',km:'ថ្មធំ'},
  gotIt:{en:'Got it',km:'យល់ហើយ'}, calendar:{en:'Calendar',km:'ប្រតិទិន'},
  /* round 3: the tabs joined up (Dec 2026, Andrew) */
  minList:{en:'{dept} · the ministry’s list',km:'{dept} · បញ្ជីរបស់ក្រសួង'}, deptList:{en:'The whole department’s list',km:'បញ្ជីរបស់នាយកដ្ឋានទាំងមូល'},
  myList:{en:'Only you see this list',km:'មានតែអ្នកទេដែលឃើញបញ្ជីនេះ'}, inboxL:{en:'Yours, and what’s given to you',km:'របស់អ្នក និងអ្វីដែលគេប្រគល់ឲ្យអ្នក'},
  rlTitle:{en:'Q{q} rocks',km:'ថ្មធំ ត្រីមាស {q}'}, rlNeed:{en:'{n} need a task this week',km:'{n} ត្រូវការកិច្ចការសប្តាហ៍នេះ'}, rlNeed1:{en:'1 needs a task this week',km:'1 ត្រូវការកិច្ចការសប្តាហ៍នេះ'},
  rlOk:{en:'all moving this week',km:'ទាំងអស់កំពុងដើរសប្តាហ៍នេះ'}, rlTap:{en:'Tap a rock to open it',km:'ចុចថ្មធំ ដើម្បីបើកវា'},
  wkN:{en:'This week: {n} tasks',km:'សប្តាហ៍នេះ៖ {n} កិច្ចការ'}, wk1:{en:'This week: 1 task',km:'សប្តាហ៍នេះ៖ 1 កិច្ចការ'}, nextT:{en:'next: {t}',km:'បន្ទាប់៖ {t}'},
  nothing:{en:'Nothing planned this week',km:'មិនមានគម្រោងសប្តាហ៍នេះ'}, addTaskS:{en:'＋ Add a task',km:'＋ បន្ថែមកិច្ចការ'},
  nextL:{en:'Next: {t}',km:'បន្ទាប់៖ {t}'}, partOf:{en:'Part of',km:'ជាផ្នែកនៃ'}, optional:{en:'(optional)',km:'(ស្រេចចិត្ត)'},
  more:{en:'🔎 More…',km:'🔎 ច្រើនទៀត…'}, notPart:{en:'Not part of anything',km:'មិនមែនជាផ្នែកនៃអ្វីទេ'},
  both:{en:'{p} is part of {r}, so this task counts for both.',km:'{p} ជាផ្នែកនៃ {r} ដូច្នេះកិច្ចការនេះរាប់សម្រាប់ទាំងពីរ។'},
  thisWeek:{en:'This week',km:'សប្តាហ៍នេះ'}, allTasks:{en:'All tasks',km:'កិច្ចការទាំងអស់'}, rockOwn:{en:'🪨 The rock’s own tasks',km:'🪨 កិច្ចការផ្ទាល់របស់ថ្មធំ'},
  weekNone:{en:'Nothing due this week. Add a task, or see All tasks.',km:'គ្មានអ្វីត្រូវធ្វើសប្តាហ៍នេះ។ បន្ថែមកិច្ចការ ឬមើលកិច្ចការទាំងអស់។'}, backT:{en:'Tasks',km:'កិច្ចការ'}
};
/* icons in the GP Tasks logo's own style (Dec 2026, Andrew: "the tasks emoji … like how you made the logo for the GP tasks"):
   Tasks is the logo itself — a white calendar with a cobalt tick and a gold star on a cobalt tile — and the other three share its
   rounded tile, each in its own colour, with a white line drawing */
function g4Ico_(k, sz){
  sz=sz||22; var T={ tasks:'#1F44FF', projects:'#17150F', rocks:'#8A5A2B', issues:'#E09A00', score:'#0E7C66' }[k]||'#1F44FF';
  var art={
    tasks:'<rect x="5.5" y="7" width="13" height="11.5" rx="2.2" fill="#FAF6F0"/><rect x="5.5" y="7" width="13" height="3.2" rx="1.6" fill="#17150F"/><path d="M9 5.6v2.6M15 5.6v2.6" stroke="#FAF6F0" stroke-width="1.3" stroke-linecap="round"/><path d="M9 14.2l2 2 4-4" stroke="#1F44FF" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M19.2 3.2l.75 1.75 1.75.75-1.75.75-.75 1.75-.75-1.75-1.75-.75 1.75-.75z" fill="#FFB323"/>',
    projects:'<path d="M5.5 8.2a1.6 1.6 0 0 1 1.6-1.6h3l1.6 1.8h5.2a1.6 1.6 0 0 1 1.6 1.6v6.4a1.6 1.6 0 0 1-1.6 1.6H7.1a1.6 1.6 0 0 1-1.6-1.6z" fill="none" stroke="#FAF6F0" stroke-width="1.7" stroke-linejoin="round"/>',
    rocks:'<path d="M4.6 16.9l2.6-6.6 4.2-3.3 4.6 1.1 3.5 5.4-1.5 3.4z" fill="#FAF6F0"/><path d="M11.4 7l.9 4.6-5.1-1.3M12.3 11.6l4.3-.8M12.3 11.6l1.4 5.3" stroke="#8A5A2B" stroke-width="1.1" fill="none" stroke-linejoin="round"/>',
    issues:'<path d="M12 6.2l6.6 11.3H5.4z" fill="none" stroke="#17150F" stroke-width="1.7" stroke-linejoin="round"/><path d="M12 10.6v3M12 15.7v.1" stroke="#17150F" stroke-width="1.8" stroke-linecap="round"/>',
    score:'<path d="M7 17V12M12 17V8M17 17v-6.5" stroke="#FAF6F0" stroke-width="2" stroke-linecap="round"/>'
  }[k]||'';
  return '<svg class="g4Svg" width="'+sz+'" height="'+sz+'" viewBox="0 0 24 24" aria-hidden="true"><rect x="1" y="1" width="22" height="22" rx="6" fill="'+T+'"/>'+art+'</svg>';
}
function g4_(k, p){ var x=G4_TX[k], s=x ? (LANG==='km' ? x.km : x.en) : k; if(p) Object.keys(p).forEach(function(a){ s=s.split('{'+a+'}').join(p[a]); }); return s; }
function g4Beta_(){ return typeof featureOn_==='function' && typeof BETA_C!=='undefined' && !!BETA_C.gptabs && featureOn_('gptabs'); }
/* the four tabs: the main app only, for staff, with the Projects data behind them */
function g4On_(){ return !gpTasksApp_() && g4Beta_() && typeof pjOn_==='function' && pjOn_(); }
/* the line under a task: both apps */
function g4LinkOn_(){ return g4Beta_() && !!S.me && !S.guest && !S.student && !S.board && !S.teamApp; }
function g4T_(){ return S.g4 || (S.g4={ part:'rp', show:'all', team:'mine', exp:'', look:lsGet('gp-g4-look2')==='list' ? 'list' : 'board', inLook:'list', open:null, help:false, box:null, t:{}, doneOpen:false, mini:null }); }

/* ---------- the row of tabs ---------- */
function g4IssueN_(){ return ((pjT_().d||{}).issues||[]).filter(function(i){ return i.status==='open' && (i.lead || i.level!=='lead') && pjIssueShown_(i, 'mine'); }).length; }
function g4SegHtml_(on){
  if(on==='projects' || on==='rocks') on='rp'; else if(on!=='calendar' && on!=='rp' && on!=='issues') on='tasks';
  var tabs=[['tasks',g4Ico_('tasks',17),g4_('tasks'), S.gpt ? gptInboxCount_() : S.gpTaskInfo ? S.gpTaskInfo.inbox : 0],['rp',g4Ico_('projects',17),g4_('rp'),0],['issues',g4Ico_('issues',17),g4_('issues'), g4IssueN_()]];
  /* a slim row like the list tabs under it (Dec 2026, Andrew: "smaller … seamless with the layout"); the calendar, the help and light / dark are
     quiet line icons up beside ← My Home, so the row is the three tabs alone */
  var ln=function(d){ return '<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+d+'</svg>'; }, th=gptThemeNow_();
  var thIc=th==='dark' ? '<path d="M19.2 14.6A7.6 7.6 0 0 1 9.4 4.8a7.6 7.6 0 1 0 9.8 9.8z"/>' : th==='light' ? '<circle cx="12" cy="12" r="3.6"/><path d="M12 3.6v2M12 18.4v2M3.6 12h2M18.4 12h2M6.1 6.1l1.4 1.4M16.5 16.5l1.4 1.4M6.1 17.9l1.4-1.4M16.5 7.5l1.4-1.4"/>' : '<circle cx="12" cy="12" r="8"/><path d="M12 4a8 8 0 0 1 0 16z" fill="currentColor" stroke="none"/>';
  return '<div class="ctRow g4Row g4Slim"><div class="g4Seg" id="g4Seg" role="tablist">'+tabs.map(function(x){
      return '<button class="g4Tab'+(on===x[0]?' on':'')+'" role="tab" aria-selected="'+(on===x[0])+'" data-g4part="'+x[0]+'"><span class="g4Ic" aria-hidden="true">'+x[1]+'</span><span class="g4L">'+esc(x[2])+'</span>'+(x[3] ? '<span class="g4N">'+x[3]+'</span>' : '')+'</button>'; }).join('')+'</div>'+
    '<div class="g4Tools">'+(calHomeOn_() ? '' : '<button class="g4Tool'+(on==='calendar'?' on':'')+'" data-g4part="calendar" aria-label="'+esc(g4_('calendar'))+'" title="'+esc(g4_('calendar'))+'">'+ln('<rect x="4" y="5.5" width="16" height="14" rx="2.5"/><path d="M4 10h16M8.5 3.6v3.4M15.5 3.6v3.4"/>')+'</button>')+
    '<button class="g4Tool" data-g4help="1" aria-label="'+esc(g4_('help'))+'" title="'+esc(g4_('help'))+'">'+ln('<circle cx="12" cy="12" r="8.4"/><path d="M9.7 9.7a2.4 2.4 0 1 1 3.5 2.1c-.8.5-1.2 1-1.2 1.9M12 16.6v.1"/>')+'</button>'+
    '<button class="g4Tool" data-gptheme="1" aria-label="'+esc(gpT('Appearance: {mode}',{mode: gptThemeWord_(th, false)}))+'" title="'+esc(gpT('Appearance: {mode}',{mode: gptThemeWord_(th, false)}))+'">'+ln(thIc)+'</button></div></div>'+(typeof olLookHtml_==='function' ? olLookHtml_() : '');
}
function g4Go_(part){
  var T=g4T_(); gpTap(); T.open=null; T.box=null; T.doneOpen=false; T.here=null; T.lists=false;
  if(S.ol){ S.ol.list=false; S.ol.at=''; S.ol.ed=null; } S.g4From='';
  if(part==='tasks'){ S.gptPageScope=null; S.gptFrom='week'; S.wk=''; S.view='tasks'; }
  else if(part==='issues'){ var P=pjT_(); P.part='issues'; P.sheet=null; P.f=null; S.view='projects'; }
  else if(part==='calendar'){ S.view='calendar'; }
  else { T.part='rp'; S.view='gp4'; }
  S.pjHw=false; render(); window.scrollTo(0,0);
}
/* Projects' own page, opened from somewhere else (My Home's GP Tasks box, a Rocks tab): the Tasks tab for the box, Projects for the rest */
function g4Redirect_(){
  if(!g4On_() || pjT_().part==='issues') return '';
  if(S.pjHw){ S.pjHw=false; S.view='tasks'; S.gptPageScope=null; S.wk=''; return gptPageHtml_(); }
  var T=g4T_(); T.part='rp'; S.view='gp4'; return g4PageHtml_();
}

/* ---------- how far along ---------- */
function g4Tasks_(){ return ((S.gpt||{}).tasks||[]).filter(function(t){ return t.status!=='request' && t.status!=='declined'; }); }
function g4Proj_(id){ return (((pjT_().d||{}).projects)||[]).filter(function(p){ return p.id===id; })[0] || null; }
/* Rocks and projects are the same kind of thing — a rock is one made a priority for the quarter (Dec 2026, Andrew: "either you're making a rock or a
   project … they're the same"). So the page never shows a project inside a rock, and a task shows the one thing it is linked to. A `rockId` an earlier
   build saved on a project is left in the store and not drawn; true brings the nesting back. */
var G4_NEST=false;
function g4ProjsIn_(rid){ return !G4_NEST ? [] : (((pjT_().d||{}).projects)||[]).filter(function(p){ return p.rockId===rid && !p.lead; }); }
function g4TasksOf_(k, id){
  if(k==='project') return g4Tasks_().filter(function(t){ return t.projId===id; });
  var inR={}; g4ProjsIn_(id).forEach(function(p){ inR[p.id]=1; });
  return g4Tasks_().filter(function(t){ return t.rockId===id || (t.projId && inR[t.projId]); });
}
function g4Prog_(k, id){
  var l=g4TasksOf_(k, id), n=l.length, d=l.filter(function(t){ return t.done; }).length;
  if(!S.gpt || !n){ var x=k==='project' ? g4Proj_(id) : rkFind_(id), L=(S.gpt && S.gpt.links && S.gpt.links[k==='project'?'proj':'rock']||{})[id];
    if(L && L.n) return { n:L.n, done:L.done, pct:L.pct };
    if(x && k==='project') return { n:x.taskN||0, done:x.taskDone||0, pct:x.taskN ? Math.round(100*x.taskDone/x.taskN) : (x.status==='done' ? 100 : 0) };
    if(x) return { n:0, done:0, pct:rockPctOf_(x) }; return { n:0, done:0, pct:0 }; }
  return { n:n, done:d, pct:Math.round(100*d/n) };
}
/* A task is done or not — To do · Doing · Done is for rocks and projects only (Dec 2026, Andrew: "that's only for the projects and rocks, not for tasks …
   you just press the little check button … and it's done"). So in the four tabs a task's sheet has no stage picker, its row no stage chip, and a
   project's page is its tasks to tick, with no board of them. true brings the stages back. */
var G4_TASK_STAGES=false;
function g4NoStages_(){ return !G4_TASK_STAGES && g4On_(); }
function g4Col_(p){ var g=g4Prog_('project', p.id), any=g4TasksOf_('project', p.id).some(function(t){ return !t.done && t.stage==='doing'; });
  if((g.n && g.done===g.n) || p.status==='done') return 'done'; if(g.done || any || p.status==='doing' || p.status==='stuck') return 'doing'; return 'todo'; }
function g4Bar_(pct, cls){ return '<span class="g4Bar'+(cls?' '+cls:'')+'"><i style="width:'+Math.max(0, Math.min(100, pct))+'%"></i></span>'; }

/* ---------- the page ---------- */
function g4Projects_(){ return (((pjT_().d||{}).projects)||[]).filter(function(p){ return !p.lead && pjShown_(pjProjItem_(p), 'mine'); }); }
function g4Rocks_(when){ var Q=rkQ_(when); return rocksAll_().filter(function(r){ return ((r.year===Q.year && r.q===Q.q) || (when!=='next' && rkPrevOpen_(r))) && pjShown_(pjRockItem_(r), 'mine'); }); }
function g4PageHtml_(){
  if(typeof olOn_==='function' && olOn_()) return olProjPageHtml_();
  var T=g4T_(); S.gptScope=null;
  var h='<button class="linkbtn" id="g4Back" style="text-align:left;text-decoration:none;padding-left:0">← '+esc(g4_('back'))+'</button>'+ctSegHtml_(T.part);
  pjNeed_();
  if(!S.gpt && !S.gptLoading && !S.gptErr) setTimeout(function(){ if(!S.gpt && !S.gptLoading) gptLoad_(); }, 0);
  if(!pjT_().d) return h+'<div class="card"><p class="sub" style="margin:0">'+esc(pjT_().err ? t('Couldn’t load — pull down to try again.') : g4_('loading'))+'</p></div>';
  if(T.open){ var ok=T.open.k==='project' ? g4Proj_(T.open.id) : rkFind_(T.open.id); if(!ok) T.open=null; }
  h+='<div class="g4Page" id="g4Page" data-g4part="'+T.part+'">';
  if(T.open) h+=T.open.k==='project' ? g4ProjPageHtml_(g4Proj_(T.open.id)) : g4RockPageHtml_(rkFind_(T.open.id));
  else h+=g4RpHtml_();
  h+='</div>';
  if(!T.open && !T.box) h+='<button class="gtFab" id="g4Plus" aria-label="'+esc(T.show==='rocks' ? g4_('newR') : g4_('newP'))+'">＋</button>';
  return h+g4BoxHtml_()+(T.part==='rp' && !T.open && T.look==='list' && g4ColsOk_() ? gdSheetHtml_() : '');   // the swiped board's own sheets (94-gptodo.js)
}
function g4SegLook_(cur, attr){ return '<div class="ctSeg g4Look" role="group">'+['list','board'].map(function(v){ return '<button class="ctTab'+(cur===v?' on':'')+'" '+attr+'="'+v+'" aria-pressed="'+(cur===v)+'">'+esc(g4_(v))+'</button>'; }).join('')+'</div>'; }
function g4ProjCardHtml_(p){
  var g=g4Prog_('project', p.id), r=G4_NEST && p.rockId ? rkFind_(p.rockId) : null;
  return '<button class="g4Card g4P" data-g4open="project|'+esc(p.id)+'"><span class="g4CardTop"><b>'+g4Ico_('projects',20)+'<span>'+esc(p.title)+'</span></b><span class="g4Cnt">'+(g.n ? g.done+'/'+g.n : '')+'</span></span>'+g4Bar_(g.pct)+
    '<span class="g4CardSub'+(r?' rock':'')+'">'+esc(r ? g4_('inRock',{name:r.title}) : G4_NEST ? g4_('noRock') : g4_(g.n===1 ? 'nTask1' : 'nTasks',{n:g.n})+' · '+pjTeamName_(p))+'</span>'+g4NextHtml_('project', p.id)+'</button>';
}
function g4ProjectsHtml_(){
  var T=g4T_(), all=g4Projects_(), open=all.filter(function(p){ return g4Col_(p)!=='done'; }), done=all.filter(function(p){ return g4Col_(p)==='done'; });
  var h='<h1 class="g4H">'+esc(g4_('projects'))+'</h1><p class="sub g4Lead">'+esc(g4_('pLead'))+'</p>'+g4SegLook_(T.look, 'data-g4look');
  if(!all.length) return h+'<p class="sub g4Empty" id="g4NoP">'+esc(g4_('noP'))+'</p>';
  if(T.look==='board') return h+g4BoardHtml_(all.map(function(p){ var g=g4Prog_('project', p.id), r=G4_NEST && p.rockId ? rkFind_(p.rockId) : null;
      return { col:g4Col_(p), title:'📁 '+p.title, open:'project|'+p.id, pct:g.pct, meta:r ? '🪨 '+r.title : '' }; }), false)+'<p class="sub g4Note">'+esc(g4_('bNoteP'))+'</p>';
  h+='<div class="g4List" id="g4PList">'+open.map(g4ProjCardHtml_).join('')+'</div>';
  if(done.length) h+='<button class="linkbtn g4DoneT" data-g4doneopen="1">'+(T.doneOpen ? '▾ ' : '▸ ')+esc(g4_('doneN',{n:done.length}))+'</button>'+(T.doneOpen ? '<div class="g4List done">'+done.map(g4ProjCardHtml_).join('')+'</div>' : '');
  return h;
}
function g4RockCardHtml_(r){
  var g=g4Prog_('rock', r.id), np=g4ProjsIn_(r.id).length;
  return '<button class="g4Card g4R" data-g4open="rock|'+esc(r.id)+'"><span class="g4CardTop"><b>'+g4Ico_('rocks',20)+'<span>'+esc(r.title)+'</span></b><span class="g4Pct">'+g.pct+'%</span></span>'+g4Bar_(g.pct, 'rock')+
    '<span class="g4CardSub">'+esc(G4_NEST ? g4_(np===1 ? 'inside1' : 'inside',{p:np, n:g.n}) : g4_(g.n===1 ? 'nTask1' : 'nTasks',{n:g.n}))+' · '+esc(pjTeamName_(r))+'</span>'+g4NextHtml_('rock', r.id)+'</button>';
}
function g4RocksHtml_(){
  var now=g4Rocks_('now'), nx=g4Rocks_('next'), Q=rkQ_('now');
  var h='<h1 class="g4H">'+esc(g4_('rocks'))+' · Q'+Q.q+'</h1><p class="sub g4Lead">'+esc(g4_('rLead'))+'</p>';
  h+=now.length ? '<div class="g4List" id="g4RList">'+now.map(g4RockCardHtml_).join('')+'</div>' : '<p class="sub g4Empty" id="g4NoR">'+esc(g4_('noR'))+'</p>';
  if(nx.length) h+='<div class="g4Sec">'+esc(g4_('next'))+'</div><div class="g4List">'+nx.map(g4RockCardHtml_).join('')+'</div>';
  return h;
}
/* The boards look and move like the leadership Kanban (Dec 2026, Andrew): its columns, small cards with a coloured edge, one line of
   who · when · ☑ n/m under the title; hold a card (or drag it with a mouse) to move it — teams/07-health-leave.js leadDrag_. */
function g4ColsOnly_(items, card, quiet){   // quiet: an empty column says nothing (a lane of the Projects board)
  return '<div class="leadCols" style="--leadN:3">'+['todo','doing','done'].map(function(c){ var l=items.filter(function(x){ return x.col===c; });
    return '<div class="leadCol" data-g4col="'+c+'"><div class="leadColHead"><span>'+esc(g4_(c))+'</span><span class="leadColN">'+l.length+'</span></div>'+
      l.map(card).join('')+(!l.length && !quiet ? '<p class="hint leadEmpty">'+esc(t('Nothing here yet.'))+'</p>' : '')+'</div>'; }).join('')+'</div>';
}
function g4LeadCols_(items, card){
  return '<div class="g4LeadBoard" id="g4Board">'+g4ColsOnly_(items, card)+
    '<p class="hint leadDragHint">'+esc(t('Tap a card to open it. Hold and drag it to move it.'))+'</p></div>';
}
function g4MetaHtml_(who, due, done, n, extra){
  var m=[], late=due && due<todayStr();
  (who||[]).slice(0, 2).forEach(function(id){ var nm=gptPerson_(id).name || nameOf(id); if(nm) m.push('<span class="leadWho" title="'+esc(nm)+'">'+esc(initials(nm))+'</span>'); });
  if(due) m.push('<span class="leadDue'+(late?' late':'')+'">'+esc(hospDate_(due))+'</span>');
  if(n) m.push('<span class="leadTaskCount'+(done===n?' all':'')+'">☑ '+done+'/'+n+'</span>');
  if(extra) m.push(extra);
  return m.length ? '<div class="leadMeta">'+m.join('')+'</div>' : '';
}
function g4BoardHtml_(items, tasks){
  return g4LeadCols_(items, function(x){
    var y=tasks && x.id ? ((S.gpt||{}).tasks||[]).filter(function(z){ return z.id===x.id; })[0] : null, key=tasks ? 'task|'+x.id : (x.open||'');
    var h='<div class="leadCard g4KCard'+(tasks ? ' g4TaskCard' : ' g4ProjCard')+'" data-g4drag="'+esc(key)+'" role="button" tabindex="0" aria-label="'+esc(x.title)+'">'+
      '<div class="leadTitle">'+esc(x.title)+'</div>';
    h+=y ? g4MetaHtml_((y.assignees||[]).filter(function(id){ return id!==S.me.id; }), y.due, (y.subs||[]).filter(function(z){ return z.done; }).length, (y.subs||[]).length)
         : (x.meta ? '<div class="leadMeta"><span class="leadRock">'+esc(x.meta)+'</span></div>' : '');
    if(x.open) h+='<button hidden data-g4open="'+esc(x.open)+'">'+esc(g4_('openIt'))+'</button>';
    if(x.pct!=null && !tasks) h+='<span class="leadOkrLine"><span style="width:'+Math.max(0, Math.min(100, x.pct))+'%;background:var(--accent)"></span></span>';
    if(tasks && x.id) h+='<button class="g4Mv" hidden data-g4mv="'+esc(x.id)+'|'+(x.col==='todo' ? 'doing' : x.col==='doing' ? 'done' : 'todo')+'">'+esc(g4_(x.col==='todo' ? 'start' : x.col==='doing' ? 'finish' : 'undo'))+'</button>';
    return h+'</div>'; });
}
/* hold-and-drag on the beta boards; called from bind() after every render */
function g4BoardDrag_(){
  var gb=document.getElementById('g4Board'), b=gb && (gb.classList.contains('g4Lanes') ? gb : gb.querySelector('.leadCols')); if(!b || typeof leadDrag_!=='function') return;   // the Projects board is two lanes of columns
  leadDrag_(function(key, target, touch){
    var btn=target && target.closest ? target.closest('button,a') : null;
    if(btn){ if(touch) btn.click(); return; }   // a finger on a tick, Open ›, a title: do that (a mouse's own click already does)
    var p=key.split('|');
    if(p[0]==='task'){ S.view='tasks'; S.gptOpen=p[1]; S.gptDraft=null; render(); return; }
    var c=document.querySelector('[data-g4exp="'+key+'"]'); if(c){ c.click(); return; }
    var o=document.querySelector('[data-g4open="'+key+'"]'); if(o) o.click();
  }, function(key, col){
    var p=key.split('|');
    if(p[0]==='task') return g4MoveTask_(p[1], col);
    if(typeof pjMove_==='function') pjMove_(key, col);
  }, { board:b, card:'data-g4drag', col:'data-g4col' });
}
function g4MoveTask_(id, col){
  var y=((S.gpt||{}).tasks||[]).filter(function(z){ return z.id===id; })[0]; if(!y) return; gpTap();
  if(col==='done'){ if(y.done) return; y.done=true; g4Ticked_(y.id); if(typeof gpConfetti==='function') gpConfetti(); render(); g4SaveTask_({ id:y.id, done:true }); return; }
  var st=col==='doing' ? 'doing' : '', was=y.done; if(!was && (y.stage||'')===st) return;
  y.done=false; y.stage=st; render(); g4SaveTask_(was ? { id:y.id, done:false, stage:st } : { id:y.id, stage:st });
}
function g4TaskRowHtml_(x){
  var who=(x.assignees||[]).filter(function(id){ return id!==S.me.id; }).map(function(id){ return firstName_(gptPerson_(id).name); }).join(', ');
  var meta=[x.due ? '📅 '+gptWhen_(x) : '', who ? '👤 '+who : '', G4_TASK_STAGES && !x.done && x.stage==='doing' ? '▶ '+g4_('doing') : ''].filter(Boolean).join(' · ');
  return '<div class="g4TRow'+(x.done?' done':'')+'" data-g4task="'+esc(x.id)+'"><button class="gtCheck'+(x.done?' on':'')+'" data-g4tick="'+esc(x.id)+'" aria-label="'+esc(x.done ? t('Mark not done') : t('Mark done'))+'">'+(x.done?'✓':'')+'</button>'+
    '<span class="g4RowT"><span>'+esc(x.title)+'</span>'+(meta ? '<small>'+esc(meta)+'</small>' : '')+'</span></div>';
}
function g4TaskListHtml_(l, key){
  var T=g4T_(), open=l.filter(function(x){ return !x.done; }), done=l.filter(function(x){ return x.done; });
  var h='<div class="g4Tasks">'+(open.length ? open.map(g4TaskRowHtml_).join('') : '<p class="sub g4Empty">'+esc(l.length ? '🎉' : g4_('noTasks'))+'</p>')+'</div>';
  if(done.length) h+='<button class="linkbtn g4DoneT" data-g4doneopen="1">'+(T.doneOpen ? '▾ ' : '▸ ')+esc(g4_('doneN',{n:done.length}))+'</button>'+(T.doneOpen ? '<div class="g4Tasks">'+done.map(g4TaskRowHtml_).join('')+'</div>' : '');
  return h+g4AddTaskHtml_(key);
}
function g4AddTaskHtml_(key){ return '<div class="g4Add"><input id="g4TaskIn" maxlength="200" placeholder="'+esc(g4_('addTph'))+'" aria-label="'+esc(g4_('addT'))+'" value="'+esc(g4T_().t[key]||'')+'"><button class="btn small" id="g4TaskAdd" aria-label="'+esc(g4_('addT'))+'">＋</button></div>'; }
function g4Head_(title, tag, tagCls, lead, g, extra){
  return '<button class="linkbtn g4BackIn" id="g4BackIn">← '+esc(S.g4From==='tasks' ? g4_('backT') : g4_('rp'))+'</button><h1 class="g4H">'+esc(title)+'</h1><p class="sub g4Lead">'+esc(lead)+'</p>'+
    '<div class="g4Tags"><span class="g4Tag '+tagCls+'">'+esc(tag)+'</span>'+(extra||'')+'</div>'+g4Bar_(g.pct, tagCls==='rock' ? 'rock big' : 'big')+
    '<div class="g4Cnt2" id="g4Cnt">'+esc(g.n ? g4_('nOf',{d:g.done, n:g.n}) : g4_('noTasks'))+' · '+g.pct+'%</div>';
}
function g4ProjPageHtml_(p){
  var T=g4T_(), g=g4Prog_('project', p.id), r=G4_NEST && p.rockId ? rkFind_(p.rockId) : null, l=g4TasksOf_('project', p.id);
  var Q=rkQ_('now'), N=rkQ_('next'), choices=rocksAll_().filter(function(x){ return x.campus===p.campus && ((x.year===Q.year && x.q===Q.q) || (x.year===N.year && x.q===N.q)) && pjShown_(pjRockItem_(x), 'mine'); });
  var rk=r ? '<button class="g4Tag rockL" data-g4open="rock|'+esc(r.id)+'">'+esc(g4_('inRock',{name:r.title}))+' ›</button>' : '';
  var sel=G4_NEST && (choices.length || r) ? '<label class="g4RockPick"><span class="g4PickL">'+esc(g4_('putRock'))+'</span><select id="g4RockSel" aria-label="'+esc(g4_('putRock'))+'"><option value="">'+esc(g4_('noneRock'))+'</option>'+choices.map(function(x){ return '<option value="'+esc(x.id)+'"'+(p.rockId===x.id?' selected':'')+'>'+esc(x.title)+'</option>'; }).join('')+'</select></label>' : '';
  var h=g4Head_(p.title, g4_('project'), 'proj', g4_('pPage'), g, rk)+g4PriPickHtml_(p)+sel+(G4_TASK_STAGES ? g4SegLook_(T.inLook, 'data-g4inlook') : '');
  if(G4_TASK_STAGES && T.inLook==='board') return h+g4BoardHtml_(l.map(function(x){ return { col:x.done ? 'done' : (x.stage==='doing' ? 'doing' : 'todo'), title:x.title, id:x.id, meta:x.due ? '📅 '+gptWhen_(x) : '' }; }), true)+'<p class="sub g4Note">'+esc(g4_('bNoteT'))+'</p>'+g4AddTaskHtml_('project|'+p.id);
  return h+g4TaskListHtml_(l, 'project|'+p.id)+g4DelHtml_('project', p);
}
function g4RockPageHtml_(r){
  var T=g4T_(), g=g4Prog_('rock', r.id), ps=g4ProjsIn_(r.id), own=g4Tasks_().filter(function(t){ return t.rockId===r.id; }), rv=T.rv||'week'; if(!G4_NEST && rv==='proj') rv='week';
  var h=g4Head_(r.title, g4_('rock',{q:r.q}), 'rock', g4_('rPage'), g, '<span class="g4Tag">'+esc(pjTeamName_(r))+'</span>');
  h+='<div class="ctSeg g4Look g4RockSeg" role="group">'+[['week',g4_('thisWeek')],['all',g4_('allTasks')]].concat(G4_NEST ? [['proj',g4_('projects')]] : []).map(function(v){ return '<button class="ctTab'+(rv===v[0]?' on':'')+'" data-g4rv="'+v[0]+'" aria-pressed="'+(rv===v[0])+'">'+esc(v[1])+'</button>'; }).join('')+'</div>';
  if(rv==='proj'){
    h+=(ps.length ? '<div class="g4List">'+ps.map(g4ProjCardHtml_).join('')+'</div>' : '')+'<button class="btn ghost small g4NewIn" id="g4NewInRock" data-g4rock="'+esc(r.id)+'">＋ '+esc(g4_('newInR'))+'</button>';
    return h+'<div class="g4Sec">'+esc(g4_('own'))+'</div>'+g4TaskListHtml_(own, 'rock|'+r.id);
  }
  /* every task inside the rock, by project — this week's (and late) first, or all of them */
  var wk=gptWeekRange_(), end=wk[6], keep=function(x){ return !x.done && (rv==='all' || (x.due && x.due<=end)); }, any=false, body='';
  ps.forEach(function(p){ var l=g4TasksOf_('project', p.id).filter(keep); if(!l.length) return; any=true;
    body+='<div class="g4Sec g4SecLink"><button class="g4Link proj" data-g4go="project|'+esc(p.id)+'">📁 '+esc(p.title)+'</button></div><div class="g4Tasks">'+l.map(g4TaskRowHtml_).join('')+'</div>'; });
  var o=own.filter(keep); if(o.length){ any=true; body+='<div class="g4Sec">'+esc(g4_('rockOwn'))+'</div><div class="g4Tasks">'+o.map(g4TaskRowHtml_).join('')+'</div>'; }
  h+='<div id="g4RockTasks">'+(any ? body : '<p class="sub g4Empty" id="g4WeekNone">'+esc(rv==='week' ? g4_('weekNone') : g4_('noTasks'))+'</p>')+'</div>';
  return h+g4AddTaskHtml_('rock|'+r.id)+g4DelHtml_('rock', r);
}
/* Delete a project or a rock from its own page (Dec 2026, Andrew: "in the projects, how to delete a project?"): a quiet button at the foot, asked first; its
   tasks stay in GP Tasks, no longer linked. Only for someone who may change it. */
function g4DelHtml_(k, x){
  var it=k==='rock' ? pjRockItem_(x) : pjProjItem_(x); if(!it || !it.can) return '';
  return '<div class="g4DelRow"><button class="linkbtn g4Del" id="g4Del" data-g4del="'+esc(k+'|'+x.id)+'">🗑 '+esc(g4_(k==='rock' ? 'delR' : 'delP'))+'</button></div>';
}

/* ---------- Rocks & Projects, one tab (Dec 2026, Andrew, after talking with Uriah: "rocks are projects, they're just bigger
   projects … the big priority projects for that quarter … rocks/projects into one thing … a selector of your ministry … a Kanban view …
   when you click on the projects, you can see the different tasks … list view, the Kanban view, and a timeline view"). Whose (my
   teams, just mine, or any team I may open — pjTeams_), Both | Rocks | Projects, List | Board | Timeline. ---------- */
function g4RpIco_(){ return '<span class="g4RpIc">'+g4Ico_('rocks',20)+g4Ico_('projects',20)+'</span>'; }
function g4RpRocks_(){ var T=g4T_(), Q=rkQ_('now'), N=rkQ_('next');
  return rocksAll_().filter(function(r){ return ((r.year===Q.year && r.q===Q.q) || (r.year===N.year && r.q===N.q) || rkPrevOpen_(r)) && pjShown_(pjRockItem_(r), T.team); })
    .sort(function(a, b){ return (a.year*10+a.q)-(b.year*10+b.q); }); }
function g4RpProjs_(){ var T=g4T_(); return (((pjT_().d||{}).projects)||[]).filter(function(p){ return !p.lead && pjShown_(pjProjItem_(p), T.team); }); }
function g4RockCol_(r){ var g=g4Prog_('rock', r.id); if(r.status==='done' || g.pct>=100) return 'done'; if(g.pct>0 || g.done || r.stage==='doing') return 'doing'; return 'todo'; }
function g4RpBarHtml_(){
  var T=g4T_();
  /* things to tap, not drop-downs (Dec 2026, Andrew: "where it shows my teams and then both, when I click on it, nothing happens … make it into just one …
     where you can see which ones you want to look through. And a small checkbox … view mine or view all … low key"): Both · Rocks · Projects as pills, how to
     look at it as three small buttons, and one quiet tick — Only mine (what has my name on it) or, unticked, all my teams' */
  var ic=function(d){ return '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+d+'</svg>'; };
  var LK=[['board',ic('<rect x="4" y="5" width="4.5" height="14" rx="1.2"/><rect x="9.75" y="5" width="4.5" height="9" rx="1.2"/><rect x="15.5" y="5" width="4.5" height="12" rx="1.2"/>'),g4_('board')],['list',ic('<path d="M8.5 7h11M8.5 12h11M8.5 17h11M4.6 7h.1M4.6 12h.1M4.6 17h.1"/>'),g4_('list')]];   // no Timeline (Dec 2026, Andrew: "let's get rid of the timeline view"); g4RpTimeHtml_ is left, undrawn
  var look='<div class="g4LookI" role="group">'+LK.map(function(v){ var w=String(v[2]).replace(/^[▦☰]\s*/, ''); return '<button class="g4LkB'+(T.look===v[0]?' on':'')+'" data-g4look="'+v[0]+'" aria-pressed="'+(T.look===v[0])+'" aria-label="'+esc(w)+'" title="'+esc(w)+'">'+v[1]+'<span class="g4LkW">'+esc(w)+'</span></button>'; }).join('')+'</div>';
  var mine='<label class="g4OnlyMine"><input type="checkbox" id="g4OnlyMine"'+(T.team==='me'?' checked':'')+'><span>'+esc(g4_('onlyMine'))+'</span></label>';
  return '<div class="g4RpBar g4RpLine" id="g4RpBar">'+mine+look+'</div>';   // one quiet line: the tick, and how to look at it (Dec 2026, Andrew: "make it smaller and just show both")
}
function g4RpHtml_(){
  var T=g4T_(), rocks=g4RpRocks_(), projs=g4PriSort_(g4RpProjs_());
  var h=g4HereHtml_()+g4RpBarHtml_();   // no sentence on top: ❓ What's what says it   // the tab is the title (Dec 2026, Andrew: not said twice)
  if(!rocks.length && !projs.length && !(T.look==='list' && g4ColsOk_())) return h+'<p class="sub g4Empty" id="g4NoRP">'+esc(g4_('noRP'))+'</p>';
  if(T.look==='board') return h+g4RpBoardHtml_(rocks, projs);
  return h+(g4ColsOk_() ? g4ColsHtml_() : g4RpListHtml_(rocks, projs));   // List = the simple view's swiped board, a column a rock or project (below)
}
function g4RpListHtml_(rocks, projs){
  var T=g4T_(), Q=rkQ_('now'), shownR={}, h='<div class="g4List" id="g4RpList">';
  rocks.forEach(function(r){ shownR[r.id]=1; });
  var openP=function(p){ return g4Col_(p)!=='done'; };
  rocks.forEach(function(r){
    var inside=G4_NEST ? projs.filter(function(p){ return p.rockId===r.id; }) : [];
    h+='<div class="g4RpGroup" data-g4rpgroup="'+esc(r.id)+'">'+g4RockCardHtml_(r)+(r.q!==Q.q ? '<span class="g4NextTag">Q'+r.q+'</span>' : '')+
      (inside.length ? '<div class="g4RpKids">'+inside.filter(openP).map(g4ProjCardHtml_).join('')+'</div>' : '')+'</div>'; });
  var own=projs.filter(function(p){ return !G4_NEST || !p.rockId || !shownR[p.rockId] || T.show==='projects'; });
  if(own.length){ if(rocks.length) h+='<div class="g4Sec">'+esc(g4_(G4_NEST ? 'onOwn' : 'projects'))+'</div>'; h+=own.filter(openP).map(g4ProjCardHtml_).join(''); }
  h+='</div>';
  var done=projs.filter(function(p){ return !openP(p); });
  if(done.length) h+='<button class="linkbtn g4DoneT" data-g4doneopen="1">'+(T.doneOpen ? '▾ ' : '▸ ')+esc(g4_('doneN',{n:done.length}))+'</button>'+(T.doneOpen ? '<div class="g4List done">'+done.map(g4ProjCardHtml_).join('')+'</div>' : '');
  return h;
}
/* How important a project is — optional (Dec 2026, Andrew: "the rocks are high priority, and the projects, you can put as normal priority, low
   priority. but these are optional"). The server's own field (saveProject pri: 'high' | 'later' | none = normal — the simple view's); here 'later' reads Low. */
function g4PriOf_(p){ return p && p.pri==='high' ? 'high' : p && p.pri==='later' ? 'low' : ''; }
function g4PriSort_(l){ var o={ high:0, '':1, low:2 }; return l.map(function(p, i){ return [p, i]; }).sort(function(a, b){ return o[g4PriOf_(a[0])]-o[g4PriOf_(b[0])] || a[1]-b[1]; }).map(function(x){ return x[0]; }); }
function g4PriTag_(p){ var k=g4PriOf_(p); return k ? '<span class="g4Pri '+k+'" data-g4pritag="'+k+'">'+esc(g4_(k==='high' ? 'priHigh' : 'priLow'))+'</span>' : ''; }
function g4PriPickHtml_(p){
  if(!p.can && typeof pjProjItem_==='function' && !pjProjItem_(p).can) return g4PriTag_(p);
  var k=g4PriOf_(p);
  return '<div class="g4PriPick" id="g4PriPick" role="group" aria-label="'+esc(g4_('priL'))+'"><span class="g4PriL">'+esc(g4_('priL'))+'</span>'+[['high','priHigh'],['','priNormal'],['low','priLow']].map(function(x){
    return '<button class="g4PriB '+(x[0]||'normal')+(k===x[0]?' on':'')+'" data-g4pri="'+esc(p.id)+'|'+x[0]+'" aria-pressed="'+(k===x[0])+'">'+esc(g4_(x[1]))+'</button>'; }).join('')+'</div>';
}
/* the board: rocks on top, projects under them (Dec 2026, Andrew: "in the kanban board, it shows rocks on top and projects below"), each in
   To do · Doing · Done; a tap on a card opens its tasks right there, to tick, with Open › for the rest. Projects sit by how important they are. */
function g4RpBoardHtml_(rocks, projs){
  var T=g4T_();
  var card=function(i){
    var key=i.k+'|'+i.x.id, g=g4Prog_(i.k, i.x.id), r=G4_NEST && i.k==='project' && i.x.rockId ? rkFind_(i.x.rockId) : null, open=T.exp===key;
    var tag=i.k==='rock' ? '<span class="leadRock">Q'+i.x.q+' · '+esc(pjTeamName_(i.x))+'</span>' : (r ? '<span class="leadRock" title="'+esc(r.title)+'">🪨 '+esc(r.title)+'</span>' : '<span class="leadRock">'+esc(pjTeamName_(i.x))+'</span>');
    var h='<div class="leadCard g4RpK '+(i.k==='rock'?'rock':'proj')+(open?' open':'')+'" data-g4card="'+esc(key)+'" data-g4drag="'+esc(key)+'">'+
      '<button class="g4KHead" data-g4exp="'+esc(key)+'" aria-expanded="'+open+'"><span class="leadTitle">'+esc(i.x.title)+'</span></button>'+
      g4MetaHtml_(i.x.owner ? [i.x.owner] : [], i.k==='project' ? i.x.due : '', g.done, g.n, (i.k==='project' ? g4PriTag_(i.x) : '')+tag)+
      '<span class="leadOkrLine"><span style="width:'+Math.max(0, Math.min(100, g.pct))+'%;background:'+(i.k==='rock' ? 'var(--amber)' : 'var(--accent)')+'"></span></span>';
    if(open){ var ts=g4TasksOf_(i.k, i.x.id).filter(function(t){ return !t.done; });
      h+='<div class="g4KTasks">'+(ts.length ? ts.slice(0, 8).map(g4TaskRowHtml_).join('') : '<p class="sub g4Empty">'+esc(g4_('noTasks'))+'</p>')+(ts.length>8 ? '<p class="sub">+'+(ts.length-8)+'</p>' : '')+
        g4KAddHtml_(i.k, i.x)+'<button class="linkbtn g4KOpen" data-g4open="'+esc(key)+'">'+esc(g4_('openIt'))+' ›</button></div>'; }
    return h+'</div>'; };
  var lane=function(k, items, ic, title, sub, none){
    return '<section class="g4Lane '+k+'" data-g4lane="'+k+'"><div class="g4LaneH"><span class="g4LaneT">'+g4Ico_(ic, 16)+'<b>'+esc(title)+'</b><span class="leadColN">'+items.length+'</span></span><small>'+esc(sub)+'</small></div>'+
      (items.length ? g4ColsOnly_(items, card, true) : '<p class="sub g4Empty g4LaneNone">'+esc(none)+'</p>')+'</section>'; };
  return '<div class="g4LeadBoard g4Lanes" id="g4Board">'+
    lane('rock', rocks.map(function(r){ return { k:'rock', x:r, col:g4RockCol_(r) }; }), 'rocks', g4_('rocks'), g4_('laneR'), g4_('noR'))+
    lane('project', projs.map(function(p){ return { k:'project', x:p, col:g4Col_(p) }; }), 'projects', g4_('projects'), g4_('laneP'), g4_('noP'))+
    '<p class="hint leadDragHint">'+esc(t('Tap a card to open it. Hold and drag it to move it.'))+'</p></div>';
}
/* the timeline: this quarter's 13 weeks across; a rock runs the whole quarter, a project from the day it was made to its due day (or the
   quarter's end); a dot for each task with a day; today a red line */
function g4RpTimeHtml_(rocks, projs){
  var Q=rkQ_('now'), w0=(Q.q-1)*13+1, w1=Q.q===4 ? 52 : Q.q*13, a=mondayOfWeek_(w0, Q.year), b=mondayOfWeek_(w1, Q.year); b.setDate(b.getDate()+7);
  var A=a.getTime(), span=b.getTime()-A, pos=function(iso){ var d=new Date(iso+'T00:00:00').getTime(); return Math.max(0, Math.min(100, (d-A)/span*100)); };
  var today=todayStr(), now=pos(today), weeks=[]; for(var w=w0; w<=w1; w++) weeks.push(w);
  var head='<div class="g4TlHead">'+weeks.map(function(w){ var m=mondayOfWeek_(w, Q.year); return '<span>'+(m.getDate()<=7 || w===w0 ? t(MONTH_ABBR[m.getMonth()]) : '')+'<b>'+m.getDate()+'</b></span>'; }).join('')+'</div>';
  var row=function(k, x, from, to){ var g=g4Prog_(k, x.id), l=pos(from), r=pos(to), dots=g4TasksOf_(k, x.id).filter(function(t){ return t.due; });
    return '<div class="g4TlRow" data-g4tl="'+esc(k+'|'+x.id)+'"><button class="g4TlName" data-g4open="'+esc(k+'|'+x.id)+'">'+g4Ico_(k==='rock'?'rocks':'projects',16)+'<span>'+esc(x.title)+'</span></button>'+
      '<div class="g4TlTrack"><span class="g4TlBar '+(k==='rock'?'rock':'proj')+'" style="left:'+l+'%;width:'+Math.max(2, r-l)+'%"><i style="width:'+g.pct+'%"></i></span>'+
      dots.map(function(t){ return '<span class="g4TlDot'+(t.done?' done':t.due<today?' late':'')+'" style="left:'+pos(t.due)+'%" title="'+esc(t.title+' · '+t.due)+'"></span>'; }).join('')+'</div></div>'; };
  var qEnd=new Date(b.getTime()-864e5), qe=qEnd.getFullYear()+'-'+String(qEnd.getMonth()+1).padStart(2,'0')+'-'+String(qEnd.getDate()).padStart(2,'0'), qs=a.getFullYear()+'-'+String(a.getMonth()+1).padStart(2,'0')+'-'+String(a.getDate()).padStart(2,'0');
  var body=rocks.filter(function(r){ return r.year===Q.year && r.q===Q.q; }).map(function(r){ return row('rock', r, qs, qe); }).join('')+
    projs.filter(function(p){ return g4Col_(p)!=='done' || (p.doneAt||'').slice(0,10)>=qs; }).map(function(p){ var f=String(p.at||qs).slice(0,10); if(f<qs) f=qs; return row('project', p, f, p.due && p.due>f ? p.due : qe); }).join('');
  setTimeout(function(){ var sc=document.querySelector('#g4Tl .g4TlScroll'), T=g4T_(); if(!sc || T.tlAt===Q.year+'-'+Q.q) return; T.tlAt=Q.year+'-'+Q.q;
    var nm=sc.querySelector('.g4TlName'), track=sc.scrollWidth-(nm ? nm.offsetWidth : 0); sc.scrollLeft=Math.max(0, (nm ? nm.offsetWidth : 0)+track*now/100-sc.clientWidth*0.55); }, 0);
  return '<div class="g4Tl" id="g4Tl"><div class="g4TlScroll"><div class="g4TlIn">'+head+'<div class="g4TlBody">'+body+'<span class="g4TlNow" style="left:calc(var(--tlName) + (100% - var(--tlName)) * '+(now/100)+')"></span></div></div></div>'+
    '<p class="sub g4Note">'+esc(g4_('tlNote'))+'</p></div>';
}

/* ---------- ＋: a project or a rock, in the middle of the screen ---------- */
function g4BoxHtml_(){
  var B=g4T_().box; if(!B) return '';
  var rock=B.kind==='rock', Q=rkQ_('now'), choices=rock ? [] : g4Rocks_('now').concat(g4Rocks_('next'));
  if(!rock && B.rockId && !choices.some(function(x){ return x.id===B.rockId; })){ var br=rkFind_(B.rockId); if(br) choices.unshift(br); }
  return '<div class="scrim g4Scrim" id="g4BoxScrim"></div><div class="g4Box" id="g4Box" role="dialog" aria-label="'+esc(rock ? g4_('newR') : g4_('newP'))+'">'+
    '<b class="g4BoxH">'+esc(rock ? g4_('newR') : g4_('newP'))+'</b>'+(B.fixed ? '' : '<div class="g4Show" role="group" aria-label="'+esc(g4_('kindQ'))+'">'+[['project',g4_('projectW')],['rock',g4_('rockW')]].map(function(x){ return '<button class="g4ShowB'+(B.kind===x[0]?' on':'')+'" data-g4boxkind="'+x[0]+'">'+esc(x[1])+'</button>'; }).join('')+'</div>')+'<input id="g4BoxIn" maxlength="120" placeholder="'+esc(g4_('name'))+'" value="'+esc(B.text||'')+'">'+
    (rock || !G4_NEST ? '' : '<label class="g4RockPick"><span class="g4PickL">'+esc(g4_('putRock'))+'</span><select id="g4BoxRock"><option value="">'+esc(g4_('noneRock'))+'</option>'+choices.map(function(x){ return '<option value="'+esc(x.id)+'"'+(B.rockId===x.id?' selected':'')+'>'+esc(x.title)+(x.q!==Q.q ? ' · Q'+x.q : '')+'</option>'; }).join('')+'</select></label>')+
    '<p class="sub" style="margin:0">'+esc(rock ? g4_('rNote') : g4_('pNote'))+'</p>'+
    '<div class="g4BoxBtns"><button class="btn ghost" id="g4BoxNo">'+esc(g4_('cancel'))+'</button><button class="btn" id="g4BoxGo"'+(B.busy?' disabled':'')+'>'+esc(g4_('add'))+'</button></div></div>';
}
/* ---------- ❓ What's what ---------- */
function g4HelpHtml_(){
  if(!g4T_().help) return '';
  var rows=[[g4Ico_('tasks',26),g4_('task'),g4_('hTask'),''],[g4Ico_('projects',26),g4_('projectW'),g4_('hProj'),'proj'],[g4Ico_('rocks',26),g4_('rockW'),g4_('hRock'),'rock'],[g4Ico_('score',26),g4_('scorecard'),g4_('hScore'),'score'],[g4Ico_('issues',26),g4_('issue'),g4_('hIssue'),'issue']];
  return '<div class="scrim g4Scrim" id="g4HelpScrim"></div><div class="g4Box g4Help" id="g4Help" role="dialog" aria-label="'+esc(g4_('help'))+'"><b class="g4BoxH">'+esc(g4_('help'))+'</b><p class="sub" style="margin:0">'+esc(g4_('hTop'))+'</p>'+
    rows.map(function(x){ return '<div class="g4HRow '+x[3]+'"><span class="g4HIc">'+x[0]+'</span><span><b>'+esc(x[1])+'</b><small>'+esc(x[2])+'</small></span></div>'; }).join('')+
    '<button class="btn" id="g4HelpOk">'+esc(g4_('gotIt'))+'</button>'+
    (typeof gdBeta_==='function' && gdBeta_() ? '<button class="linkbtn g4HelpBack" id="g4HelpBack" data-gda="try">'+esc(g4_('helpBack'))+'</button>' : '')+'</div>';   // the one way back to everyone's GP Tasks from here (the gold bar is gone)
}

/* ---------- the line under a task, in both apps ---------- */
function g4LinkInner_(x){
  if(!g4LinkOn_() || !x || (!x.projId && !x.rockId)) return '';
  var L=(S.gpt && S.gpt.links) || {}, P=x.projId ? (L.proj||{})[x.projId] : null, rid=G4_NEST ? (x.rockId || (P && P.rockId) || '') : (P ? '' : x.rockId||''), R=rid ? (L.rock||{})[rid] : null;
  if(!P && !R) return '';
  /* one line, the smaller first (Dec 2026, Andrew: "it shows … twice"): 📁 project › 🪨 rock */
  return (P ? '<button class="g4Link proj" data-g4from="'+esc(x.id)+'" data-g4go="project|'+esc(x.projId)+'">📁 '+esc(P.title)+'</button>' : '')+(P && R ? '<span class="g4LinkSep" aria-hidden="true">›</span>' : '')+(R ? '<button class="g4Link rock" data-g4from="'+esc(x.id)+'" data-g4go="rock|'+esc(rid)+'">🪨 '+esc(R.title)+'</button>' : '')+'';
}
function g4LinkHtml_(x){ var h=g4LinkInner_(x); return h ? '<div class="g4Links">'+h+'</div>' : ''; }
/* the separate app: a small sheet with its bar */
function g4MiniHtml_(){
  var M=g4T_().mini; if(!M) return '';
  var L=(S.gpt && S.gpt.links) || {}, x=(L[M.k==='rock' ? 'rock' : 'proj']||{})[M.id]; if(!x) return '';
  var rk=G4_NEST && M.k==='project' && x.rockId ? (L.rock||{})[x.rockId] : null;
  return '<div class="scrim g4Scrim" id="g4MiniScrim"></div><div class="g4Box g4Mini" id="g4Mini" role="dialog"><span class="g4Tag '+(M.k==='rock'?'rock':'proj')+'">'+esc(M.k==='rock' ? g4_('rock',{q:x.q}) : g4_('project'))+'</span>'+
    '<b class="g4BoxH">'+esc(x.title)+'</b>'+(rk ? '<span class="g4CardSub rock">'+esc(g4_('inRock',{name:rk.title}))+'</span>' : '')+g4Bar_(x.pct, M.k==='rock' ? 'rock big' : 'big')+
    '<div class="g4Cnt2">'+esc(x.n ? g4_('nOf',{d:x.done, n:x.n}) : g4_('noTasks'))+' · '+x.pct+'%</div>'+
    '<a class="btn ghost" id="g4MiniMain" href="teams.html?view=gp4&open='+encodeURIComponent(M.k+'|'+M.id)+'">'+esc(g4_('seeMain'))+'</a><button class="btn" id="g4MiniOk">'+esc(g4_('close'))+'</button></div>';
}
function g4Open_(k, id){
  var T=g4T_(); gpTap();
  if(!g4On_()){ T.mini={ k:k, id:id }; g4MiniDraw_(); return; }
  S.g4From=S.view==='tasks' ? 'tasks' : S.view==='gp4' ? S.g4From||'' : ''; if(S.ol){ S.ol.at=''; S.ol.ed=null; S.ol.doneOpen=false; }
  T.part='rp'; T.open={ k:k, id:id }; T.inLook='list'; T.rv='week'; T.doneOpen=false; T.box=null; S.view='gp4'; S.gptOpen=null; render(); window.scrollTo(0,0);
}
/* ❓ and the separate app's sheet are drawn outside the page, so they open over any tab with no redraw */
function g4HelpDraw_(){ var root=document.getElementById('g4HelpRoot'); if(!root){ root=document.createElement('div'); root.id='g4HelpRoot'; document.body.appendChild(root); } root.innerHTML=g4HelpHtml_(); }
function g4MiniDraw_(){ var root=document.getElementById('g4MiniRoot'); if(!root){ root=document.createElement('div'); root.id='g4MiniRoot'; document.body.appendChild(root); } root.innerHTML=g4MiniHtml_(); }

/* ---------- ticking a task says how far the bars moved ---------- */
function g4Ticked_(id){ if(g4LinkOn_()) S.g4Tick=id; }
function g4Took_(d){
  var id=S.g4Tick; if(!id || !d || !d.links) return; S.g4Tick='';
  var x=(d.tasks||[]).filter(function(y){ return y.id===id; })[0]; if(!x || !x.done) return;
  var P=x.projId ? (d.links.proj||{})[x.projId] : null, rid=G4_NEST ? (x.rockId || (P && P.rockId) || '') : (P ? '' : x.rockId||''), R=rid ? (d.links.rock||{})[rid] : null;
  if(!P && !R) return;
  var bits=[]; if(P) bits.push('📁 '+P.done+'/'+P.n); if(R) bits.push('🪨 '+R.pct+'%');
  setTimeout(function(){ showMsg(g4_('moved')+' '+bits.join(' · '), 2800); }, 60);
}

/* ---------- saving ---------- */
function g4Err_(d){ showMsg(d && d.err==='no_rock' ? g4_('noRockErr') : g4_('failed')); }
function g4SaveTask_(ch, after){
  run('saveGpTask',[S.auth.user,S.auth.pin,ch],function(d){ if(d && d.ok){ gptTake_(d); if(after) after(d); } else g4Err_(d); render(); }, function(){ g4Err_(null); render(); });
}
function g4AddTask_(){
  var T=g4T_(), O=T.open; if(!O || T.busy) return; var key=O.k+'|'+O.id, inp=document.getElementById('g4TaskIn'), title=String((inp && inp.value)||'').trim(); if(!title) return;
  T.busy=true; var ch={ title:title, rid:'g4'+Date.now().toString(36)+Math.random().toString(36).slice(2,6) }; if(O.k==='project') ch.projId=O.id; else ch.rockId=O.id;
  run('saveGpTask',[S.auth.user,S.auth.pin,ch],function(d){ T.busy=false; if(d && d.ok){ gptTake_(d); T.t[key]=''; gpTap(); render(); setTimeout(function(){ var n=document.getElementById('g4TaskIn'); if(n) n.focus(); }, 30); } else { g4Err_(d); render(); } },
    function(){ T.busy=false; g4Err_(null); render(); });
}
function g4BoxGo_(){
  var T=g4T_(), B=T.box; if(!B || B.busy) return; var inp=document.getElementById('g4BoxIn'), title=String((inp && inp.value)||'').trim(); if(!title){ if(inp) inp.focus(); return; }
  B.busy=true; var me=S.me, done=function(){ T.box=null; if(typeof gpConfetti==='function') gpConfetti(); render(); }, fail=function(d){ B.busy=false; g4Err_(d); render(); };
  if(B.kind==='rock'){
    var tk=(T.team && T.team!=='mine' && T.team!=='me') ? T.team.split('|') : null, rk={ title:title, status:'on', dept:me.dept, ministry:me.dept===BL_DEPT ? '' : (me.ministry||'') };
    if(T.team==='me') rk={ title:title, status:'on', dept:ME_ROCK, ministry:'' }; else if(tk && tk[0]===me.campus) rk={ title:title, status:'on', dept:tk[1], ministry:tk[2]||'' };
    run('saveRock',[S.auth.user,S.auth.pin,rk],function(d){ if(d && d.ok){ rocksTake_(d.rocks); done(); } else fail(d); }, function(){ fail(null); });
    return; }
  var sel=document.getElementById('g4BoxRock'), rockId=sel ? sel.value : '';
  var rid='g4'+Date.now().toString(36);
  run('saveProject',[S.auth.user,S.auth.pin,{ title:title, rockId:rockId || undefined, rid:rid }],function(d){
    if(!(d && d.ok)){ fail(d); return; }
    pjTake_(d);
    var sid=d.saved && (d.saved.id || d.saved), np=(sid && (d.projects||[]).filter(function(p){ return p.id===sid; })[0]) || ((d.projects||[]).filter(function(p){ return p.rid===rid; })[0] || (d.projects||[]).filter(function(p){ return p.title===title && p.by===S.me.id; }).pop());
    if(np){ T.part='projects'; T.open={ k:'project', id:np.id }; T.inLook='list'; T.doneOpen=false; }   // straight to its page, ready for its first task
    done(); if(np) setTimeout(function(){ window.scrollTo(0,0); var n=document.getElementById('g4TaskIn'); if(n) n.focus(); }, 60);
  }, function(){ fail(null); });
}

/* ---------- binding: once, on the document ---------- */
var _g4Bound=false;
function g4Bind_(){ if(_g4Bound) return; _g4Bound=true;
  document.addEventListener('click', function(e){
    var el=e.target.closest ? e.target.closest('[data-g4show],[data-g4del],[data-g4pri],[data-g4exp],[data-g4boxkind],[data-g4part],[data-g4help],#g4HelpBack,[data-g4open],[data-g4go],[data-g4look],[data-g4inlook],[data-g4doneopen],[data-g4tick],[data-g4mv],[data-g4rv],[data-g4rl],[data-g4rladd],[data-g4part2],#g4Plus,#g4Back,#g4BackIn,#g4BoxNo,#g4BoxScrim,#g4BoxGo,#g4HelpOk,#g4HelpScrim,#g4MiniOk,#g4MiniScrim,#g4TaskAdd,#g4NewInRock') : null;
    if(!el || el.id==='g4Page') return; var T=g4T_(), a;   // the page's own wrapper carries data-g4part too: a tap on nothing in particular must not redraw (it shut every drop-down and tick under the finger)
    if((a=el.getAttribute('data-g4part'))){ g4Go_(a); return; }
    if(el.hasAttribute('data-g4help')){ gpTap(); T.help=true; g4HelpDraw_(); return; }
    if(el.id==='g4HelpBack'){ T.help=false; g4HelpDraw_(); return; }   // 94-gptodo.js's own listener then switches (data-gda="try")
    if(el.id==='g4HelpOk' || el.id==='g4HelpScrim'){ T.help=false; g4HelpDraw_(); return; }
    if((a=el.getAttribute('data-g4go'))){ e.preventDefault(); e.stopPropagation(); var pg=a.split('|'); g4Show_(pg[0], pg.slice(1).join('|'), el.getAttribute('data-g4from')||''); return; }
    if((a=el.getAttribute('data-g4open'))){ e.preventDefault(); e.stopPropagation(); var p=a.split('|'); T.here=null; g4Open_(p[0], p.slice(1).join('|')); return; }
    if((a=el.getAttribute('data-g4look'))){ T.look=a==='list' ? 'list' : 'board'; lsSet('gp-g4-look2', a); render(); return; }
    if((a=el.getAttribute('data-g4show'))){ gpTap(); T.show=a; T.exp=''; lsSet('gp-g4-show', a); render(); return; }
    if((a=el.getAttribute('data-g4pri'))!=null && el.hasAttribute('data-g4pri')){ var pq=a.split('|'), pp0=g4Proj_(pq[0]); if(!pp0) return; gpTap();
      var nv=pq[1]==='high' ? 'high' : pq[1]==='low' ? 'later' : ''; if((pp0.pri||'')===nv) return; pp0.pri=nv; render();
      run('saveProject',[S.auth.user,S.auth.pin,{ id:pp0.id, pri:nv||'normal' }],function(d){ if(d && d.ok) pjTake_(d); else g4Err_(d); render(); }, function(){ g4Err_(null); render(); }); return; }
    if((a=el.getAttribute('data-g4del'))){ var dq=a.split('|'), dk=dq[0], did=dq.slice(1).join('|'), dx=dk==='rock' ? rkFind_(did) : g4Proj_(did); if(!dx) return;
      if(!gpAsk_(pj_('delAsk',{title:dx.title}))) return;
      pjCall_(dk==='rock' ? 'deleteRock' : 'deleteProject', did, function(){ T.open=null; T.exp=''; ((S.gpt||{}).tasks||[]).forEach(function(y){ if(dk==='rock' ? y.rockId===did : y.projId===did){ if(dk==='rock') y.rockId=''; else y.projId=''; } }); gptLoad_(); showMsg(g4_('deleted')); window.scrollTo(0,0); }); return; }
    if((a=el.getAttribute('data-g4exp'))){ gpTap(); T.exp=T.exp===a ? '' : a; render(); return; }
    if((a=el.getAttribute('data-g4boxkind'))){ if(T.box){ T.box.kind=a; var bi=document.getElementById('g4BoxIn'); if(bi) T.box.text=bi.value; render(); setTimeout(function(){ var n=document.getElementById('g4BoxIn'); if(n) n.focus(); }, 40); } return; }
    if((a=el.getAttribute('data-g4inlook'))){ T.inLook=a; render(); return; }
    if((a=el.getAttribute('data-g4rv'))){ gpTap(); T.rv=a; render(); return; }
    if(el.hasAttribute('data-g4rl')){ gpTap(); T.rl=!T.rl; lsSet('gp-g4-rl', T.rl ? '1' : ''); render(); return; }
    if((a=el.getAttribute('data-g4rladd'))){ e.preventDefault(); e.stopPropagation(); gpTap(); g4NewFor_(a); return; }
    if((a=el.getAttribute('data-g4part2'))){ var N=S.gtNew; if(!N){ g4LinkPick_(a); return; } gpTap(); if(a==='more'){ N.partMore=true; } else if(a==='none'){ N.link=null; } else { var pp=a.split('|'); N.link=(N.link && N.link.k===pp[0] && N.link.id===pp[1]) ? null : { k:pp[0], id:pp[1] }; } g4KeepNew_(); render(); return; }
    if(el.hasAttribute('data-g4doneopen')){ T.doneOpen=!T.doneOpen; render(); return; }
    if((a=el.getAttribute('data-g4tick'))){ var x=(S.gpt.tasks||[]).filter(function(y){ return y.id===a; })[0]; if(!x) return; gpTap(); x.done=!x.done; if(x.done){ g4Ticked_(a); if(typeof gpConfetti==='function') gpConfetti(); } render(); g4SaveTask_({ id:a, done:x.done }); return; }
    if((a=el.getAttribute('data-g4mv'))){ var q=a.split('|'), y=(S.gpt.tasks||[]).filter(function(z){ return z.id===q[0]; })[0]; if(!y) return; gpTap();
      if(q[1]==='done'){ y.done=true; g4Ticked_(y.id); render(); g4SaveTask_({ id:y.id, done:true }); }
      else { var was=y.done; y.done=false; y.stage=q[1]==='doing' ? 'doing' : ''; render(); g4SaveTask_(was ? { id:y.id, done:false, stage:y.stage } : { id:y.id, stage:y.stage }); }
      return; }
    if(el.id==='g4NewInRock'){ gpTap(); T.box={ kind:'project', fixed:true, text:'', rockId:el.getAttribute('data-g4rock') }; render(); setTimeout(function(){ var n=document.getElementById('g4BoxIn'); if(n) n.focus(); }, 60); return; }
    if(el.id==='g4Plus'){ gpTap(); T.box={ kind:T.show==='rocks' ? 'rock' : 'project', text:'', rockId:'' }; render(); setTimeout(function(){ var n=document.getElementById('g4BoxIn'); if(n) n.focus(); }, 60); return; }
    if(el.id==='g4BoxNo' || el.id==='g4BoxScrim'){ T.box=null; render(); return; }
    if(el.id==='g4BoxGo'){ g4BoxGo_(); return; }
    if(el.id==='g4Back'){ gpTap(); T.open=null; S.view='week'; render(); window.scrollTo(0,0); return; }
    if(el.id==='g4BackIn'){ gpTap(); T.open=null; T.doneOpen=false; if(S.ol){ S.ol.at=''; S.ol.ed=null; } if(S.g4From==='tasks'){ S.g4From=''; S.view='tasks'; } render(); window.scrollTo(0,0); return; }
    if(el.id==='g4TaskAdd'){ g4AddTask_(); return; }
    if(el.id==='g4MiniOk' || el.id==='g4MiniScrim'){ T.mini=null; g4MiniDraw_(); return; }
  }, true);
  document.addEventListener('input', function(e){ var T=g4T_();
    if(e.target.id==='g4TaskIn' && T.open) T.t[T.open.k+'|'+T.open.id]=e.target.value;
    if(e.target.id==='g4BoxIn' && T.box) T.box.text=e.target.value; });
  document.addEventListener('keydown', function(e){
    if(e.key==='Enter' && e.target.id==='g4TaskIn'){ e.preventDefault(); g4AddTask_(); }
    if(e.key==='Enter' && e.target.id==='g4BoxIn'){ e.preventDefault(); g4BoxGo_(); }
    if(e.key==='Escape'){ var T=g4T_(); if(T.box || T.help || T.mini){ var rb=!!T.box; T.box=null; T.help=false; T.mini=null; g4MiniDraw_(); g4HelpDraw_(); if(rb) render(); } } });
  document.addEventListener('change', function(e){ var T=g4T_();
    if(e.target.id==='g4BoxRock' && T.box){ T.box.rockId=e.target.value; return; }
    if(e.target.id==='g4PartSel' && S.gtNew){ var v2=e.target.value, q2=v2.split('|'); S.gtNew.link=v2 ? { k:q2[0], id:q2[1] } : null; g4KeepNew_(); render(); return; }
    if(e.target.id==='g4Team'){ T.team=e.target.value; T.exp=''; render(); return; }
    if(e.target.id==='g4OnlyMine'){ gpTap(); T.team=e.target.checked ? 'me' : 'mine'; T.exp=''; render(); return; }
    if(e.target.id==='g4ShowSel'){ T.show=e.target.value; T.exp=''; lsSet('gp-g4-show', T.show); render(); return; }
    if(e.target.id==='g4RockSel' && T.open && T.open.k==='project'){ var id=T.open.id, v=e.target.value;
      run('saveProject',[S.auth.user,S.auth.pin,{ id:id, rockId:v }],function(d){ if(d && d.ok){ pjTake_(d); gptLoad_(); } else g4Err_(d); render(); }, function(){ g4Err_(null); render(); }); } });
}
g4Bind_();

/* ==================== Round 3: the tabs joined up (Dec 2026, Andrew) ====================
   "I like what we did in the beta with the different tabs … but being able to really integrate them well together so that things don't
   get missed … if you're on tasks, it shouldn't have to show it twice." From the canvas he looked at (Round 3):
   - the Tasks tab says a list's name once (its tab), with one small line under it (g4ListSub_);
   - a rocks line on top of the Tasks tab (g4RockLineHtml_): folded, it says whether any rock has nothing planned this week; open, each rock
     with this week's tasks and the next one, a tap opening the rock, "＋ Add a task" on a rock with nothing this week;
   - a new task has "Part of (optional)" (g4PartHtml_): the project used last in that list, the list's team's projects and rocks, More… for any;
   - every rock and project card says what is next, or that nothing is planned this week (g4NextHtml_);
   - a rock opens on This week: every task inside it, by project. */
function g4Open4_(){ return g4On_() && !(typeof olOn_==='function' && olOn_()); }
function g4ListSub_(L){
  if(gptIsMain_(L)) return '';
  if(L.scope==='ministry') return g4_('minList',{dept:t(L.dept)});
  if(L.scope==='dept') return g4_('deptList');
  return gptListLabel_(L);
}
function g4WeekEnd_(){ return gptWeekRange_()[6]; }
function g4Open_Tasks_(k, id){ return g4TasksOf_(k, id).filter(function(x){ return !x.done; }); }
function g4NextOf_(k, id){
  var l=g4Open_Tasks_(k, id).slice().sort(function(a, b){ return (a.due||'9999')<(b.due||'9999') ? -1 : (a.due||'9999')>(b.due||'9999') ? 1 : 0; });
  return l[0] || null;
}
function g4WeekN_(k, id){ var end=g4WeekEnd_(); return g4Open_Tasks_(k, id).filter(function(x){ return x.due && x.due<=end; }).length; }
function g4NextHtml_(k, id){
  if(!S.gpt) return '';
  var n=g4NextOf_(k, id), wn=g4WeekN_(k, id);
  if(k==='rock' && !wn) return '<span class="g4Next warn" data-g4next="none">⚠ '+esc(g4_('nothing'))+'</span>';
  if(!n) return '';
  var who=(n.assignees||[]).map(function(a){ return firstName_(gptPerson_(a).name); }).join(', ');
  return '<span class="g4Next" data-g4next="'+esc(n.id)+'">'+esc(g4_('nextL',{t:n.title}))+(who ? ' · '+esc(who) : '')+(n.due ? ' · '+esc(gptWhen_(n)) : '')+'</span>';
}
/* the rocks line on the Tasks tab */
/* a new task already part of a rock or project */
function g4NewFor_(key){
  var L=gptListById_(S.gptList) || gptMain_(); var p=key.split('|');
  S.gtNew={ listId:L ? L.id : '', title:'', whos:[], link:{ k:p[0], id:p[1] } }; render(); setTimeout(function(){ var n=document.getElementById('gptAddInput'); if(n) n.focus(); }, 60);
}
function g4KeepNew_(){ var N=S.gtNew, i=document.getElementById('gptAddInput'); if(N && i) N.title=i.value; }
function g4TeamOfList_(L){ if(!L) return null; if(L.scope==='personal') return { me:true }; return { campus:L.campus, dept:L.dept, ministry:L.scope==='ministry' ? (L.ministry||'') : '' }; }
function g4InTeam_(x, tm){ if(!tm) return false; if(tm.me) return x.owner===S.me.id || x.dept===ME_ROCK; return x.campus===tm.campus && x.dept===tm.dept && (x.ministry||'')===tm.ministry; }
function g4PartRemember_(N){ try { var L=gptListById_(N.listId); if(!L) return; var m=JSON.parse(lsGet('gp-g4-last')||'{}'); m[L.id]=N.link ? N.link.k+'|'+N.link.id : ''; lsSet('gp-g4-last', JSON.stringify(m)); } catch(e){} }

/* ==================== Round 4: from the preview Andrew worked through (Dec 2026) ====================
   "I like option 1 … colour coordinating with each ministry or dept … link to rock/project … select the department and ministry and then see the
   rocks/projects linked to that ministry … the deadline, and tasking a person … more than one person … on the kanban … assign that to a person
   along with a due date … briefly highlights the section … hold and drag … the 6 dots."
   - a Lists button beside the list tabs (g4ListsHtml_): tick which lists show, drag one by its six dots to change the order;
   - a small dot in each department's colour (g4Dot_), which the Lists sheet can switch off;
   - the rocks line is slimmer and says "rocks / projects": opened, each team's rocks and its projects on their own, each with ＋ Task;
   - a new task shows everything at once, and "Link to a rock / project" picks the ministry first (on a ministry's own page, only that ministry's);
   - a card opened on the board takes a new task with who and a day;
   - a task's link line opens Rocks & Projects with that card lit up, and a way back to the task. */
var G4_DC={ 'Campus Leadership':'cl', 'Leadership Development':'ld', 'Youth Education':'ye', 'Community Service':'cs', 'Skills Training':'st' };
function g4DcOn_(){ return lsGet('gp-g4-dcol')!=='0'; }
function g4Dot_(dept){ var k=G4_DC[dept]; return k && g4DcOn_() ? '<i class="g4DDot g4D-'+k+'" aria-hidden="true"></i>' : ''; }
function g4TeamKey_(x){ return x.dept===ME_ROCK || (!x.dept && x.owner) ? 'me' : [x.campus||'', x.dept||'', x.ministry||''].join('|'); }
function g4TeamKeyOfList_(L){ return !L || L.scope==='personal' ? 'me' : [L.campus||'', L.dept||'', L.scope==='ministry' ? (L.ministry||'') : ''].join('|'); }
function g4TeamLabel_(key){ if(key==='me') return g4_('mineOnly'); var p=key.split('|'); return t(p[2]||p[1])+(p[0] && S.me && p[0]!==S.me.campus && typeof campusName_==='function' ? ' · '+campusName_(p[0]) : ''); }
function g4TeamDept_(key){ return key==='me' ? '' : key.split('|')[1]; }

/* ---------- which lists show, and their order ---------- */
function g4HideGet_(){ try { var a=JSON.parse(lsGet('gp-g4-hidel')||'[]'); return Array.isArray(a) ? a : []; } catch(e){ return []; } }
function g4HideSet_(a){ lsSet('gp-g4-hidel', JSON.stringify(a.slice(0, 80))); }
function g4ListsShown_(lists){ var h=g4HideGet_(); return h.length ? lists.filter(function(L){ return gptIsMain_(L) || h.indexOf(L.id)===-1; }) : lists; }
function g4ListsBtnHtml_(){
  return '<button class="gtMenuBtn g4ListsBtn" id="g4ListsBtn" aria-haspopup="dialog" aria-label="'+esc(g4_('listsT'))+'"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M7 12h10M10 17h4"/></svg><span>'+esc(g4_('lists'))+'</span></button>';
}
/* once, under the row: what the Lists button is for */
function g4ListsHintHtml_(){ return lsGet('gp-g4-lhint')==='1' || navigator.webdriver ? '' : '<button class="g4Hint" id="g4ListsHint">'+g4_('listsHint')+' <span aria-hidden="true">✕</span></button>'; }
/* Only the campus I'm in (Dec 2026, Andrew: "can you just show siem reap if I'm in siem reap?"): an admin is sent both campuses' team lists, and the other
   campus's showed as tabs and in the Lists sheet. In the four tabs a team list of another campus is left out — unless I'm in that team myself. To see
   the other campus, Admin → Look at a campus (S.me.campus is then that one). Personal lists, and tasks given to me from anywhere, are as before. */
function g4OtherCampus_(L){ return g4Open4_() && !!L && L.scope!=='personal' && !L.mine && !!L.campus && !!(S.me && S.me.campus) && L.campus!==S.me.campus; }
function g4ListsRows_(){
  var G=S.gpt, mine=gptLists_(null), hide=g4HideGet_(), rows=mine.map(function(L){ return { L:L, on:gptIsMain_(L) || hide.indexOf(L.id)===-1, other:!!(G.canAll && L.scope!=='personal' && !L.mine) }; });
  if(G.canAll){ var have={}; mine.forEach(function(L){ have[L.id]=1; });
    G.lists.filter(function(L){ return !L.onlyAssigned && L.scope!=='personal' && !L.mine && !have[L.id] && !g4OtherCampus_(L); })
      .sort(function(a, b){ return String(a.dept+a.ministry).localeCompare(String(b.dept+b.ministry)); }).forEach(function(L){ rows.push({ L:L, on:false, other:true }); }); }
  return rows;
}
function g4ListsHtml_(){
  var G=S.gpt, rows=g4ListsRows_(), hide=g4HideGet_(), keys=(G.filter && G.filter.keys) || [];
  var ownTeam=rows.filter(function(r){ return !r.other && r.L.scope!=='personal'; }), others=rows.filter(function(r){ return r.other; });
  var cur=!keys.length && ownTeam.length && ownTeam.every(function(r){ return !r.on; }) ? 'mine' : !keys.length && !hide.length ? 'min' : G.canAll && others.length && others.every(function(r){ return r.on; }) && !hide.length ? 'all' : '';
  var pre=[['mine',g4_('preMine')],['min',g4_('preMin')]].concat(G.canAll && others.length ? [['all',g4_('preAll')]] : []);
  var row=function(r){ var L=r.L, main=gptIsMain_(L);
    return '<div class="g4Ord'+(main?' fixed':'')+(r.on?' on':'')+'" data-g4lrow="'+esc(L.id)+'"><label class="g4Pick"><input type="checkbox" data-g4ltick="'+esc(L.id)+'"'+(r.on?' checked':'')+(main?' disabled':'')+'><span>'+(L.scope==='personal' ? gptKindIc_(L) : g4Dot_(L.dept) || gptKindIc_(L))+esc(gptChipName_(L))+
      (main ? ' <small>· '+esc(g4_('first'))+'</small>' : r.other || (L.scope==='ministry' && !L.mine) ? ' <small>· '+esc(t(L.dept))+'</small>' : '')+'</span></label>'+
      (main ? '' : '<span class="g4LGrip" data-g4lgrip="'+esc(L.id)+'" role="img" aria-label="'+esc(t('Drag to move'))+'">'+GPT_SVG.grip+'</span>')+'</div>'; };
  var L0=gptListById_(S.gptList), isMain=!!(L0 && gptIsMain_(L0)), own=L0 && L0.canEdit && !isMain && !(L0.scope==='personal' && L0.ownerId!==S.me.id), opt=function(id, label){ return '<button class="g4LOpt" id="'+id+'">'+label+'</button>'; };
  var opts=(L0 && L0.scope==='personal' && L0.ownerId===S.me.id && !isMain ? opt('gtShareList', '👥 '+esc((L0.members||[]).length ? t('Who this list is shared with…') : t('Share list with someone…'))) : '')+
    (own ? opt('gtRename', '✏️ '+esc(t('Rename list'))) : '')+(L0 && L0.canEdit ? opt('gtColor', '<span class="calDot cal-'+esc(L0.color||'task')+'"></span>'+esc(t('Colour on the calendar'))) : '')+
    opt('gptAskBtn', '🤝 '+esc(t('Ask another ministry for help')))+(own ? opt('gptListDelete', '🗑 '+esc(t('Delete the list'))) : '');
  return '<div class="scrim" id="g4ListsScrim"></div><div class="gtSheet g4ListsSheet" id="g4ListsSheet" role="dialog" aria-label="'+esc(g4_('listsT'))+'"><div class="g4NewTop g4ListsTop"><p class="gtNewTitle" style="margin:0"><b>'+esc(g4_('listsT'))+'</b></p><button class="g4NewX" id="g4ListsX" aria-label="'+esc(g4_('cancel'))+'">✕</button></div>'+   // ✕ in the corner: out in one tap, no scrolling to Done (Dec 2026, Andrew)
    
    '<div class="campusSeg g4Pre" role="group">'+pre.map(function(x){ return '<button class="campusBtn'+(cur===x[0]?' on':'')+'" data-g4pre="'+x[0]+'" aria-pressed="'+(cur===x[0])+'">'+esc(x[1])+'</button>'; }).join('')+'</div>'+
    '<p class="pmeta" style="margin:8px 2px 2px">'+esc(g4_('listsHow'))+'</p>'+
    '<div class="g4LRows" id="g4LRows">'+rows.map(row).join('')+'</div>'+
    '<details class="g4LMore"><summary>'+esc(g4_('listsMore'))+'</summary><label class="g4DcRow"><input type="checkbox" id="g4DcOn"'+(g4DcOn_()?' checked':'')+'> <span>'+esc(g4_('dcOn'))+'</span></label>'+
      '<div class="g4LOpts">'+opts+'</div>'+(L0 && !isMain ? '<p class="pmeta" style="margin:4px 2px 0">'+esc(g4_('listOpts',{name:gptChipName_(L0)}))+'</p>' : '')+'</details>'+
    '<div class="gtTools"><span style="flex:1"></span><button class="gtSave" id="g4ListsDone">'+esc(t('Done'))+'</button></div></div>';
}
function g4FilterSave_(keys){ var G=S.gpt; G.filter={ keys:keys }; render(); run('saveGpTaskFilter',[S.auth.user,S.auth.pin,keys],function(d){ if(d && d.ok){ gptTake_(d); render(); } }, function(){}); }
function g4ListTick_(id){
  var G=S.gpt, row=g4ListsRows_().filter(function(r){ return r.L.id===id; })[0]; if(!row || gptIsMain_(row.L)) return; gpTap();
  var hide=g4HideGet_().filter(function(x){ return x!==id; });
  if(row.other){ var k=gptKeyOf_(row.L), keys=((G.filter && G.filter.keys) || []).filter(function(x){ return x!==k; }); if(!row.on) keys.push(k); g4HideSet_(hide); g4FilterSave_(keys); return; }
  if(row.on) hide.push(id); g4HideSet_(hide); render();
}
function g4ListsPre_(p){
  var G=S.gpt, rows=g4ListsRows_(), keys=(G.filter && G.filter.keys) || []; gpTap();
  if(p==='mine'){ g4HideSet_(rows.filter(function(r){ return !r.other && r.L.scope!=='personal'; }).map(function(r){ return r.L.id; })); if(keys.length) g4FilterSave_([]); else render(); return; }
  g4HideSet_([]);
  if(p==='all'){ g4FilterSave_(rows.filter(function(r){ return r.other; }).map(function(r){ return gptKeyOf_(r.L); })); return; }
  if(keys.length) g4FilterSave_([]); else render();
}

/* ---------- the rocks / projects line on the Tasks tab ---------- */
function g4RockLineHtml_(){
  if(!g4Open4_() || !S.gpt || S.gptPageScope || S.gptWeek) return '';
  pjNeed_();   // a rock's projects count for it (this tab doesn't load them otherwise)
  var rocks=g4Rocks_('now'), rk={}; rocks.forEach(function(r){ rk[r.id]=1; });
  var projs=g4Projects_().filter(function(p){ return g4Col_(p)!=='done' && !(G4_NEST && p.rockId && rk[p.rockId]); });
  if(!rocks.length && !projs.length) return '';
  var T=g4T_(); if(T.rl===undefined) T.rl=lsGet('gp-g4-rl')==='1';
  var L=gptListById_(S.gptList), need=rocks.filter(function(r){ return !g4WeekN_('rock', r.id); }), Q=rkQ_('now');
  var loose=g4LooseList_(L).length;   // only a team's tasks count: nobody is nagged about their own errands or a 1-on-1 (Dec 2026, Andrew)
  var unl=loose ? '<button class="g4RlUnl" data-g4unl="1">🔗 '+esc(g4_('rlLoose',{n:loose}))+' <span aria-hidden="true">›</span></button>' : '';
  var head='<button class="g4RlHead" data-g4rl="1" aria-expanded="'+(T.rl?'true':'false')+'">'+g4Ico_('rocks',16)+'<span class="g4RlT"><b>'+esc(g4_('rlTitle2',{q:Q.q}))+'</b><span class="g4RlN">'+(rocks.length+projs.length)+'</span>'+
    (need.length ? '<span class="g4RlWarn">· '+esc(need.length===1 ? g4_('rlNeed1') : g4_('rlNeed',{n:need.length}))+'</span>' : '')+
    '</span><span class="g4RlCar" aria-hidden="true">'+(T.rl ? '▴' : '▾')+'</span></button>';
  if(!T.rl) return '<div class="g4Rl slim" id="g4Rl">'+head+unl+'</div>';
  var mineKey=g4TeamKeyOfList_(L), groups={}, order=[];
  var put=function(k, x){ var key=g4TeamKey_(x); if(!groups[key]){ groups[key]={ r:[], p:[] }; order.push(key); } groups[key][k].push(x); };
  rocks.forEach(function(r){ put('r', r); }); projs.forEach(function(p){ put('p', p); });
  order.sort(function(a, b){ return (a===mineKey ? 0 : a==='me' ? 1 : 2)-(b===mineKey ? 0 : b==='me' ? 1 : 2) || g4TeamLabel_(a).localeCompare(g4TeamLabel_(b)); });
  var row=function(k, x){ var kind=k==='r' ? 'rock' : 'project', g=g4Prog_(kind, x.id), wn=g4WeekN_(kind, x.id), n=g4NextOf_(kind, x.id);
    var line=wn ? (wn===1 ? g4_('wk1') : g4_('wkN',{n:wn}))+(n ? ' · '+g4_('nextT',{t:n.title}) : '') : (kind==='rock' ? g4_('nothing') : (n ? g4_('nextT',{t:n.title}) : g4_('noTasks')));
    return '<div class="g4RlRow'+(kind==='rock' && !wn ? ' warn' : '')+(kind==='project' ? ' proj' : '')+'" data-g4rlrow="'+esc(x.id)+'"><button class="g4RlOpen" data-g4open="'+kind+'|'+esc(x.id)+'"><span class="g4RlTop"><b>'+(kind==='rock' ? '🪨 ' : '📁 ')+esc(x.title)+'</b><span>'+g.pct+'%</span></span>'+g4Bar_(g.pct, kind==='rock' ? 'rock' : '')+
      '<span class="g4RlLine">'+esc(line)+'</span></button><button class="linkbtn g4RlAdd" data-g4rladd="'+kind+'|'+esc(x.id)+'">'+esc(g4_('addTaskT'))+'</button></div>'; };
  var body=order.map(function(key){ var G=groups[key], dept=g4TeamDept_(key);
    return '<div class="g4RlGroup" data-g4rlgroup="'+esc(key)+'"><div class="g4RlGHead">'+g4Dot_(dept)+'<b>'+esc(g4TeamLabel_(key))+'</b>'+(dept && key.split('|')[2] ? '<small>'+esc(t(dept))+'</small>' : '')+'</div>'+
      (G.r.length ? '<div class="g4RlSec">'+esc(g4_('rlRocks'))+'</div>'+G.r.map(function(x){ return row('r', x); }).join('') : '')+
      (G.p.length ? '<div class="g4RlSec">'+esc(g4_('rlProjs'))+'</div>'+G.p.map(function(x){ return row('p', x); }).join('') : '')+'</div>'; }).join('');
  return '<div class="g4Rl slim open" id="g4Rl">'+head+unl+'<div class="g4RlBody">'+body+'<p class="sub g4RlTip">'+esc(g4_('rlTap2'))+'</p></div></div>';
}

/* ---------- a new task: link to a rock / project, by ministry ---------- */
function g4LinkTeams_(L){
  var keys=[], seen={}, add=function(k){ if(!seen[k]){ seen[k]=1; keys.push(k); } };
  add(g4TeamKeyOfList_(L));
  g4Rocks_('now').forEach(function(r){ add(g4TeamKey_(r)); }); g4Projects_().forEach(function(p){ if(g4Col_(p)!=='done') add(g4TeamKey_(p)); });
  return keys;
}
function g4LinkItems_(key){
  var inT=function(x){ return g4TeamKey_(x)===key; };
  return { r:g4Rocks_('now').filter(inT), p:g4Projects_().filter(function(p){ return g4Col_(p)!=='done' && inT(p); }) };
}
function g4PartHtml_(N){
  if(!g4Open4_() || N.part) return '';
  var L=gptListById_(N.listId); if(!L) return '';
  pjNeed_();
  var scoped=!!S.gptScope, own=g4TeamKeyOfList_(L), teams=scoped ? [own] : g4LinkTeams_(L);
  var find=function(k, id){ return (k==='project' ? g4Projects_() : g4Rocks_('now')).filter(function(x){ return x.id===id; })[0] || null; };
  if(N.link===undefined){ var last=(function(){ try { return JSON.parse(lsGet('gp-g4-last')||'{}')[L.id]||''; } catch(e){ return ''; } })(); N.link=null;
    if(last){ var q=last.split('|'), it0=find(q[0], q[1]); if(it0 && (!scoped || g4TeamKey_(it0)===own)) N.link={ k:q[0], id:q[1] }; } }
  var cur=N.link ? find(N.link.k, N.link.id) : null;
  if(N.link && !cur) N.link=null;
  if(!N.linkTeam || teams.indexOf(N.linkTeam)===-1) N.linkTeam=cur && teams.indexOf(g4TeamKey_(cur))>-1 ? g4TeamKey_(cur) : own;
  if(cur && N.linkTeamFor!==N.link.k+'|'+N.link.id){ N.linkTeamFor=N.link.k+'|'+N.link.id; if(teams.indexOf(g4TeamKey_(cur))>-1) N.linkTeam=g4TeamKey_(cur); }
  var I=g4LinkItems_(N.linkTeam), all=I.r.map(function(x){ return ['rock', x]; }).concat(I.p.map(function(x){ return ['project', x]; }));
  var on=function(k, id){ return !!N.link && N.link.k===k && N.link.id===id; };
  var chip=function(k, x){ return '<button class="g4Part '+(k==='rock' ? 'rock' : 'proj')+(on(k, x.id)?' on':'')+'" data-g4part2="'+k+'|'+esc(x.id)+'" aria-pressed="'+on(k, x.id)+'">'+(k==='rock' ? '🪨 ' : '📁 ')+esc(x.title)+'</button>'; };
  var shown=N.partMore ? all : all.slice(0, 6);
  if(cur && g4TeamKey_(cur)===N.linkTeam && !shown.some(function(a){ return a[1].id===cur.id; })) shown=[[N.link.k, cur]].concat(shown.slice(0, 5));
  var byDept={}, dOrder=[]; teams.forEach(function(k){ var d=k==='me' ? '' : g4TeamDept_(k); if(!byDept[d]){ byDept[d]=[]; dOrder.push(d); } byDept[d].push(k); });
  var opt=function(k){ return '<option value="'+esc(k)+'"'+(N.linkTeam===k?' selected':'')+'>'+esc(g4TeamLabel_(k))+'</option>'; };
  var sel=teams.length>1 ? '<select id="g4LinkTeam" aria-label="'+esc(g4_('linkTeam'))+'">'+dOrder.map(function(d){ return d ? '<optgroup label="'+esc(t(d))+'">'+byDept[d].map(opt).join('')+'</optgroup>' : byDept[d].map(opt).join(''); }).join('')+'</select>'
    : '<span class="g4LinkOne">'+g4Dot_(g4TeamDept_(N.linkTeam))+esc(g4TeamLabel_(N.linkTeam))+'</span>';
  var chips=shown.length ? shown.map(function(a){ return chip(a[0], a[1]); }).join('')+(all.length>shown.length ? '<button class="g4Part more" data-g4part2="more">'+esc(g4_('more'))+'</button>' : '') : '<span class="g4LinkNone">'+esc(g4_('linkNone'))+'</span>';
  var note='';
  if(G4_NEST && cur && N.link.k==='project'){ var rk=cur.rockId ? rkFind_(cur.rockId) : null; if(rk) note='<p class="hint g4PartNote">'+esc(g4_('both',{p:'📁 '+cur.title, r:'🪨 '+rk.title}))+'</p>'; }
  if(cur && g4TeamKey_(cur)!==own && own!=='me') note+='<p class="hint g4PartNote" id="g4LinkOther">'+esc(g4_('linkOther',{team:g4TeamLabel_(g4TeamKey_(cur))}))+'</p>';
  return '<div class="g4PartRow" id="g4PartRow"><span class="g4PartL">🔗 '+esc(g4_('linkTo'))+' <small>'+esc(g4_('optional'))+'</small></span>'+sel+'<div class="g4Parts">'+chips+'</div>'+note+'</div>';
}

/* ---------- a card opened on the board takes a new task, with who and a day ---------- */
function g4KPeople_(x){
  var mine=[], rest=[]; (S.roster||[]).forEach(function(p){ if(!p || !p.id || p.campus!==(x.campus||S.me.campus)) return; ((p.dept===x.dept && (!x.ministry || p.ministry===x.ministry)) ? mine : rest).push(p); });
  var byName=function(a, b){ return String(a.name).localeCompare(String(b.name)); }; return { mine:mine.sort(byName), rest:rest.sort(byName) };
}
function g4KAddHtml_(k, x){
  var T=g4T_(), key=k+'|'+x.id, K=(T.k||{})[key]||{}, P=g4KPeople_(x), o=function(p){ return '<option value="'+esc(p.id)+'"'+(K.who===p.id?' selected':'')+'>'+esc(p.name)+'</option>'; };
  /* small and the card's own size (Dec 2026, Andrew: "big and wonky"): one line to type with a small ＋; who and the day show under it once
     something is typed (CSS, :placeholder-shown) */
  return '<div class="g4KAdd g4KSlim" data-g4kadd="'+esc(key)+'"><div class="g4KLine"><input class="g4KIn" data-g4kin="'+esc(key)+'" maxlength="200" placeholder="＋ '+esc(g4_('kTask'))+'" value="'+esc(K.text||'')+'" aria-label="'+esc(g4_('addTaskP'))+'"></div>'+
    '<div class="g4KRow"><select data-g4kwho="'+esc(key)+'" aria-label="'+esc(g4_('who'))+'"><option value="">👤 '+esc(g4_('who'))+'</option>'+(P.mine.length ? '<optgroup label="'+esc(pjTeamName_(x))+'">'+P.mine.map(o).join('')+'</optgroup>' : '')+(P.rest.length ? '<optgroup label="'+esc(g4_('everyone'))+'">'+P.rest.map(o).join('')+'</optgroup>' : '')+'</select>'+
    '<label class="g4KDue'+(K.due ? ' has' : '')+'"><span data-g4kduel="'+esc(key)+'">📅 '+esc(K.due ? gptDateFmt_(K.due) : g4_('kDay'))+'</span><input type="date" data-g4kdue="'+esc(key)+'" value="'+esc(K.due||'')+'" aria-label="'+esc(g4_('byWhen'))+'"></label><button class="g4KGo" data-g4kgo="'+esc(key)+'"'+(T.busy?' disabled':'')+' aria-label="'+esc(g4_('add'))+'">＋</button></div></div>';
}
function g4KGo_(key){
  var T=g4T_(), K=(T.k||{})[key]||{}, title=String(K.text||'').trim(), p=key.split('|'); if(!title || T.busy) return;
  T.busy=true; var ch={ title:title, rid:'g4k'+Date.now().toString(36)+Math.random().toString(36).slice(2,6) }; if(p[0]==='project') ch.projId=p[1]; else ch.rockId=p[1];
  if(K.who) ch.assignees=[K.who]; if(K.due) ch.due=K.due;
  run('saveGpTask',[S.auth.user,S.auth.pin,ch],function(d){ T.busy=false; if(d && d.ok){ gptTake_(d); T.k[key]={ who:K.who||'', due:'' }; gpTap(); } else g4Err_(d); render(); }, function(){ T.busy=false; g4Err_(null); render(); });
}

/* ---------- from a task's link line: Rocks & Projects with that card lit up, and the way back ---------- */
function g4Show_(k, id, taskId){
  var T=g4T_(), key=k+'|'+id; gpTap();
  if(!g4On_()){ T.mini={ k:k, id:id }; g4MiniDraw_(); return; }
  var it=k==='rock' ? rkFind_(id) : g4Proj_(id);
  T.here={ k:k, id:id, task:taskId||'', list:S.gptList, title:it ? it.title : '' }; T.part='rp'; T.open=null; T.box=null; T.exp=key; T.show='all';
  if(k==='project' && it && g4Col_(it)==='done') T.doneOpen=true;
  var vis=(k==='rock' ? g4RpRocks_() : g4RpProjs_()).some(function(x){ return x.id===id; }); if(!vis) T.team='mine';
  S.view='gp4'; S.gptOpen=null; render(); g4FlashNow_();
}
function g4FlashNow_(){
  var H=g4T_().here; if(!H) return; var key=H.k+'|'+H.id, root=document.getElementById('main') || document;
  var el=root.querySelector('[data-g4card="'+key+'"]') || root.querySelector('#g4RpList [data-g4open="'+key+'"]'); if(!el){ window.scrollTo(0,0); return; }
  el.classList.add('g4Flash'); if(H.task){ var tr=el.querySelector('[data-g4task="'+H.task+'"]'); if(tr) tr.classList.add('g4FlashT'); }
  try { el.scrollIntoView({ block:'center', inline:'center' }); } catch(e){}
}
function g4HereHtml_(){
  var H=g4T_().here; if(!H) return '';
  return '<div class="g4Here" id="g4Here" role="status"><span>'+esc(g4_('hereAt'))+' <b>'+(H.k==='rock' ? '🪨 ' : '📁 ')+esc(H.title)+'</b></span><span class="g4HereBtns"><button class="linkbtn" id="g4HereBack">← '+esc(g4_('hereBack'))+'</button><button class="linkbtn" data-g4open="'+esc(H.k+'|'+H.id)+'">'+esc(g4_('openIt'))+' ›</button></span></div>';
}

(function(){
  /* an option in the Lists sheet: the sheet closes BEFORE the option's own handler draws what it opens */
  document.addEventListener('click', function(e){ if(e.target.closest && e.target.closest('.g4LOpt')) g4T_().lists=false; }, true);
  document.addEventListener('click', function(e){
    var el=e.target.closest ? e.target.closest('#g4ListsBtn,#g4ListsHint,.g4LOpt,#g4ListsScrim,#g4ListsDone,#g4ListsX,[data-g4ltick],[data-g4pre],[data-g4kgo],#g4HereBack') : null; if(!el) return; var T=g4T_(), a;
    if(el.id==='g4ListsHint'){ lsSet('gp-g4-lhint','1'); el.remove(); return; }
    if(el.classList.contains('g4LOpt')) return;   // its own handler (12-tasks.js) opens what it opens
    if(el.id==='g4ListsBtn'){ gpTap(); lsSet('gp-g4-lhint','1'); T.lists=true; render(); return; }
    if(el.id==='g4ListsScrim' || el.id==='g4ListsDone' || el.id==='g4ListsX'){ T.lists=false; render(); return; }
    if((a=el.getAttribute('data-g4ltick'))){ g4ListTick_(a); return; }
    if((a=el.getAttribute('data-g4pre'))){ g4ListsPre_(a); return; }
    if((a=el.getAttribute('data-g4kgo'))){ e.preventDefault(); e.stopPropagation(); g4KGo_(a); return; }
    if(el.id==='g4HereBack'){ var H=T.here; T.here=null; T.exp=''; gpTap(); S.view='tasks'; if(H && H.list) S.gptList=H.list; render(); window.scrollTo(0,0); return; }
  }, true);
  var kSet=function(key, f, v){ var T=g4T_(); T.k=T.k||{}; (T.k[key]=T.k[key]||{})[f]=v; };
  document.addEventListener('input', function(e){ var a=e.target.getAttribute && e.target.getAttribute('data-g4kin'); if(a) kSet(a, 'text', e.target.value); });
  document.addEventListener('keydown', function(e){ var a=e.target.getAttribute && e.target.getAttribute('data-g4kin'); if(a && e.key==='Enter'){ e.preventDefault(); kSet(a, 'text', e.target.value); g4KGo_(a); } });
  document.addEventListener('change', function(e){ var x=e.target, a;
    if(!x.getAttribute) return;
    if((a=x.getAttribute('data-g4kwho'))){ kSet(a, 'who', x.value); return; }
    if((a=x.getAttribute('data-g4kdue'))){ kSet(a, 'due', x.value); var dl=x.parentNode && x.parentNode.querySelector('[data-g4kduel]'); if(dl){ dl.textContent='📅 '+(x.value ? gptDateFmt_(x.value) : g4_('kDay')); x.parentNode.classList.toggle('has', !!x.value); } return; }
    if(x.id==='g4DcOn'){ lsSet('gp-g4-dcol', x.checked ? '1' : '0'); render(); return; }
    if(x.id==='g4LinkTeam' && !S.gtNew && g4T_().linkFor){ g4T_().linkFor.linkTeam=x.value; g4T_().linkFor.partMore=false; g4PopDraw_(); return; }
    if(x.id==='g4LinkTeam' && S.gtNew){ S.gtNew.linkTeam=x.value; S.gtNew.partMore=false; g4KeepNew_(); render(); return; } });
  /* the six dots: hold one and drag the list up or down */
  document.addEventListener('pointerdown', function(e){
    var g=e.target.closest ? e.target.closest('[data-g4lgrip]') : null; if(!g) return;
    var row=g.closest('[data-g4lrow]'), box=row && row.parentNode; if(!box) return; e.preventDefault(); row.classList.add('drag'); try { g.setPointerCapture(e.pointerId); } catch(_){}
    var moved=false, mv=function(ev){
      var others=[].slice.call(box.querySelectorAll('[data-g4lrow]')).filter(function(r){ return r!==row && !r.classList.contains('fixed'); }), idx=0;
      others.forEach(function(r){ var b=r.getBoundingClientRect(); if(ev.clientY>b.top+b.height/2) idx++; });
      var ref=others[idx]||null; if(ref!==row.nextElementSibling){ box.insertBefore(row, ref); moved=true; } ev.preventDefault(); };
    var up=function(){ window.removeEventListener('pointermove', mv, true); window.removeEventListener('pointerup', up, true); window.removeEventListener('pointercancel', up, true); row.classList.remove('drag');
      if(!moved) return; var ids=[].slice.call(box.querySelectorAll('[data-g4lrow]')).map(function(r){ return r.getAttribute('data-g4lrow'); });
      S.gpt.listOrder=ids; gpTap(); render(); run('saveGpListOrder',[S.auth.user,S.auth.pin,ids],function(d){ if(d && d.ok) gptTake_(d); }, function(){}); };
    window.addEventListener('pointermove', mv, true); window.addEventListener('pointerup', up, true); window.addEventListener('pointercancel', up, true);
  }, true);
})();

/* ---------- Mine | All inside a team's list, and in This week; ☆ makes a task a weekly goal (Dec 2026, Andrew) ----------
   "a little tiny checkbox like see mine and see all … the inbox will just be specific to what's assigned to you … a star that's like move to
   this weekly goal." */
function g4IsMine_(x){ return (x.assignees||[]).indexOf(S.me.id)>-1; }
function g4MineOn_(L){ var T=g4T_(); return !!(L && T.mineOf && T.mineOf[L.id]); }
function g4MineSegHtml_(L, open){
  if(!g4Open4_() || !L || L.scope==='personal') return '';
  var on=g4MineOn_(L), mine=open.filter(g4IsMine_).length;
  return '<div class="g4MineSeg" id="g4MineSeg" role="group"><button class="g4MineB'+(on?'':' on')+'" data-g4mine="0" aria-pressed="'+(!on)+'">'+esc(g4_('mAll'))+' · '+open.length+'</button><button class="g4MineB'+(on?' on':'')+'" data-g4mine="1" aria-pressed="'+on+'">👤 '+esc(g4_('mMine'))+' · '+mine+'</button></div>';
}
function g4WeekFilter_(list){
  if(!g4Open4_() || g4T_().weekAll) return list; var me=S.me.id;
  return list.filter(function(x){ var a=x.assignees||[]; if(a.indexOf(me)>-1) return true; if(a.length) return false; var L=gptListById_(x.listId); return !!(L && L.scope==='personal' && L.ownerId===me); });
}
function g4WeekSegHtml_(){
  if(!g4Open4_()) return ''; var T=g4T_(), was=T.weekAll; T.weekAll=false; var m=gptWeekTasks_().length; T.weekAll=true; var a=gptWeekTasks_().length; T.weekAll=was;
  return '<div class="g4MineSeg" id="g4WeekSeg" role="group"><button class="g4MineB'+(was?'':' on')+'" data-g4weekall="0" aria-pressed="'+(!was)+'">👤 '+esc(g4_('mMine'))+' · '+m+'</button><button class="g4MineB'+(was?' on':'')+'" data-g4weekall="1" aria-pressed="'+(!!was)+'">'+esc(g4_('wEvery'))+' · '+a+'</button></div>'+
    (was ? '' : '<p class="pmeta gtWeekNote" id="g4WeekNote">'+esc(g4_('wMineNote'))+'</p>');
}
function g4GoalItems_(){ var rec=goalsForWeek(thisWeek()); return rec && rec.items ? rec.items.filter(function(i){ return i.text; }).slice() : []; }
function g4StarHtml_(x){
  if(!g4Open4_() || x.done || x.status==='request' || x.status==='declined') return '';
  var on=g4GoalItems_().some(function(g){ return g.ref==='task|'+x.id; }), lbl=on ? g4_('goalOn') : g4_('goalMake');
  return '<button class="g4Star'+(on?' on':'')+'" data-g4goal="'+esc(x.id)+'" aria-pressed="'+on+'" aria-label="'+esc(lbl)+'" title="'+esc(lbl)+'">'+(on?'★':'☆')+'</button>';
}
function g4GoalToggle_(id){
  if(S.busy) return; var x=((S.gpt||{}).tasks||[]).filter(function(y){ return y.id===id; })[0]; if(!x) return;
  var w=g4GoalItems_(), at=-1; w.forEach(function(g, i){ if(g.ref==='task|'+id) at=i; });
  if(at>-1) w.splice(at, 1); else { if(w.length>=3){ gpTap(); g4T_().swap={ id:id }; g4PopDraw_(); return; }   // full: which one makes room? (as the simple view asks)
    w.push({ text:x.title, pct:0, metricKey:'', ref:'task|'+id }); }
  S.busy=true; gpTap(); gpSaveGoals_(thisWeek(), w, function(){ S.busy=false; showMsg(at>-1 ? g4_('goalOff') : g4_('goalAdded')); if(at===-1 && typeof gpConfetti==='function') gpConfetti(); render(); });
}
document.addEventListener('click', function(e){
  var el=e.target.closest ? e.target.closest('[data-g4mine],[data-g4weekall],[data-g4goal]') : null; if(!el) return; var T=g4T_(), a;
  if((a=el.getAttribute('data-g4mine'))!=null && el.hasAttribute('data-g4mine')){ var L=gptListById_(S.gptList); if(!L) return; gpTap(); T.mineOf=T.mineOf||{}; T.mineOf[L.id]=a==='1'; render(); return; }
  if(el.hasAttribute('data-g4weekall')){ gpTap(); T.weekAll=el.getAttribute('data-g4weekall')==='1'; render(); return; }
  if((a=el.getAttribute('data-g4goal'))){ e.preventDefault(); e.stopPropagation(); g4GoalToggle_(a); return; }
}, true);

/* ---- The lists slide (Dec 2026, Andrew: "I like how you did it with the sliding effect, going through the different projects with
   the tasks. Can you add that sliding effect into the tasks with the lists in the other view") ----
   The Tasks tab's lists sit side by side in one row that the finger moves (the browser's own scrolling, snapping to a list), as the
   simple view's board slides between projects. The open list is the real one; the two on each side are pictures of theirs (no ids,
   no data- attributes, inert), so nothing on the page can find or press them; lists further off are empty until they are near.
   When the row comes to rest on another list, that list is opened (gptGoList_) and the row is drawn again around it.
   The row has NO id on purpose: render() puts back the scroll of anything with an id after bind(), which would undo a tab's jump. */
var G4_SLIDE_NEAR=2;
function g4SlideGhost_(L){
  var k={ list:S.gptList, done:S.gptDoneOpen, slide:S.gtSlide }, h='';
  S.gptList=L.id; S.gptDoneOpen=false; S.gtSlide=null;
  try { h=gtListHtml_(L); } catch(e){ h=''; }
  S.gptList=k.list; S.gptDoneOpen=k.done; S.gtSlide=k.slide;
  return h.replace(/\sid="[^"]*"/g, '').replace(/\sdata-([a-z0-9]+)=/g, ' data-x$1=');
}
function g4SlideHtml_(lists, L){
  if(!L || !lists || !g4Open4_()) return gtListHtml_(L);
  if(lists.length<2) return '<div class="g4Pane on solo" data-g4pane="'+esc(L.id)+'">'+gtListHtml_(L)+'</div>';   // one list: nothing to slide to, the same wrapper
  var at=-1; lists.forEach(function(x, i){ if(x.id===L.id) at=i; }); if(at<0) return gtListHtml_(L);
  return '<div class="g4Slide" data-g4slide="1">'+lists.map(function(x, i){
    if(i===at) return '<div class="g4Pane on" data-g4pane="'+esc(x.id)+'">'+gtListHtml_(x)+'</div>';
    return '<div class="g4Pane'+(Math.abs(i-at)>G4_SLIDE_NEAR ? ' far' : '')+'" data-g4pane="'+esc(x.id)+'" inert aria-hidden="true">'+(Math.abs(i-at)>G4_SLIDE_NEAR ? '' : g4SlideGhost_(x))+'</div>'; }).join('')+'</div>';
}
function g4SlideBind_(){
  var row=document.querySelector('.g4Slide'); if(!row) return;
  var panes=[].slice.call(row.children), on=row.querySelector('.g4Pane.on'); if(!on || !panes.length) return;
  var left=function(p){ return p.offsetLeft-panes[0].offsetLeft; };
  /* the row is as tall as its tallest list: the ones beside are cut to the open one's height (or the screen's), so a short list isn't followed by an empty page */
  row.style.setProperty('--g4ph', Math.max(on.offsetHeight, window.innerHeight-Math.max(0, row.getBoundingClientRect().top)-96)+'px');
  row.scrollLeft=left(on);
  var touch=false, tm=0, tries=0, cur=on.getAttribute('data-g4pane');
  var near=function(){ var x=row.scrollLeft, best=panes[0], bd=1e9; panes.forEach(function(p){ var d=Math.abs(left(p)-x); if(d<bd){ bd=d; best=p; } }); return { p:best, d:bd }; };
  var rest=function(){ clearTimeout(tm); tm=setTimeout(function(){
    if(touch || !document.body.contains(row)) return;
    var n=near(), id=n.p.getAttribute('data-g4pane');
    if(n.d>3 && tries++<12){ rest(); return; }   // still gliding to its place
    if(id && id!==S.gptList){ gpTap(); gptGoList_(id, ''); } }, 110); };
  row.addEventListener('scroll', function(){
    var id=near().p.getAttribute('data-g4pane');
    if(id!==cur){ cur=id; document.querySelectorAll('.gtTab[data-gptlist]').forEach(function(b){ b.classList.toggle('on', b.getAttribute('data-gptlist')===id); }); }   // the tab follows while it slides
    tries=0; rest(); }, { passive:true });
  row.addEventListener('touchstart', function(){ touch=true; clearTimeout(tm); }, { passive:true });
  var up=function(){ touch=false; tries=0; rest(); };
  row.addEventListener('touchend', up, { passive:true }); row.addEventListener('touchcancel', up, { passive:true });
}

/* ---- Add a task, the simple view's way (Dec 2026, Andrew: "I like the layout of when you add a task in the simple view. Can we kind of
   utilize that part into … the 4 tabs … when you type text into it, it kind of brings it up out of the screen … still scroll in the back
   behind it … keeping [the link to a rock or a project]") ----
   One pop-up at the TOP of what is on screen (.gtSheet.g4New: --vvTop / --vvH from the keyboard watcher, 11-bind-boot.js), so the keyboard
   never covers it or pushes it off: a big line for the task, the day as pills (Today · Tomorrow · Next week · 📅 a day from the calendar,
   then a time), who it is for, the link to a rock or project, a line of details, Save. The ids are the old form's (#gptAddInput,
   #gptAddDue, #gptAddTime, #gtNewNotes, #gptAddBtn, #gtNewScrim, people picker 'new'), so 12-tasks.js binds and saves it unchanged. */
function g4Day_(n){ var d=new Date(); d.setHours(12,0,0,0); d.setDate(d.getDate()+n); return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2); }
function g4NewDays_(){ return [[g4Day_(0), 'nToday'], [g4Day_(1), 'nTomorrow'], [g4Day_(7), 'nNextWk']]; }
function g4NewHtml_(N, L, asks){
  var days=g4NewDays_(), isPill=days.some(function(d){ return d[0]===N.due; }), own=N.due && !isPill;
  var lab=function(k){ return '<span class="g4FL">'+esc(g4_(k))+'</span>'; };
  return '<div class="scrim" id="gtNewScrim"></div><div class="gtSheet g4New" id="gtNew" role="dialog" aria-label="'+esc(t('New task'))+'">'+
    '<div class="g4NewTop"><b>'+esc(t('New task'))+'</b>'+(L ? '<span class="g4NewIn">'+(L.scope!=='personal' && g4Dot_(L.dept) ? g4Dot_(L.dept) : '')+esc(gptIsMain_(L) ? t('Inbox') : gptChipName_(L))+'</span>' : '')+
      '<button class="g4NewX" id="g4NewX" aria-label="'+esc(g4_('cancel'))+'">✕</button></div>'+
    (asks ? '<p class="hint gtAsks">🤝 '+esc(gpT('A request to {name} — they say whether they can take it on.',{name:t(L.ministry||L.dept)}))+'</p>' : '')+
    '<input type="text" id="gptAddInput" class="gtNewTitle g4NewTitle" maxlength="200" autocomplete="off" enterkeyhint="done" placeholder="'+esc(g4_('nWhat'))+'" aria-label="'+esc(g4_('nWhat'))+'" value="'+esc(N.title||'')+'">'+
    lab('fDate')+'<div class="g4NewDays" id="g4NewDays">'+days.map(function(d){ return '<button type="button" class="g4Pill'+(N.due===d[0]?' on':'')+'" data-g4nday="'+d[0]+'" aria-pressed="'+(N.due===d[0])+'">'+esc(g4_(d[1]))+'</button>'; }).join('')+
      '<label class="g4Pill g4PillIn'+(own?' on':'')+'" id="g4NewPick"><span id="g4NewPickL">📅 '+esc(own ? gptWhen_({ due:N.due }) : g4_('nPick'))+'</span><input type="date" id="gptAddDue" value="'+esc(N.due||'')+'" aria-label="'+esc(t('Set date'))+'"></label>'+
      '<label class="g4Pill g4PillIn'+(N.time?' on':'')+'" id="g4NewTimeP"'+(N.due?'':' hidden')+'><span id="g4NewTimeL">🕒 '+esc(N.time ? g4NewTime_(N.time) : g4_('nTime'))+'</span><input type="time" id="gptAddTime" step="900" value="'+esc(N.time||'')+'" aria-label="'+esc(t('Set time'))+'"></label></div>'+
    lab('fWho')+ppickHtml_({ key:'new', drop:true, people:ppickPeopleFor_(L), chosen:N.whos, multi:true, placeholder:t('Type a name to give it to them'),
      onPick:function(id){ N.whos.push(id); render(); }, onRemove:function(id){ N.whos=N.whos.filter(function(x){ return x!==id; }); render(); } })+
    g4PartHtml_(N)+
    lab('fDesc')+'<textarea id="gtNewNotes" rows="1" maxlength="2000" placeholder="'+esc(t('Add details'))+'">'+esc(N.notes||'')+'</textarea>'+
    '<div class="g4NewFoot"><button class="btn g4NewSave" id="gptAddBtn"'+(N.saving?' disabled':'')+'>'+esc(N.saving ? t('Saving…') : t('Save'))+'</button></div></div>';
}
function g4NewTime_(hm){ return typeof calTime_==='function' ? calTime_(hm) : hm; }
/* a day or a time picked: the pills are painted again where they are, never a redraw, so the keyboard and what is being typed stay */
function g4NewPaint_(){
  var N=S.gtNew, box=document.getElementById('g4NewDays'); if(!N || !box) return;
  var isPill=false; box.querySelectorAll('[data-g4nday]').forEach(function(b){ var on=b.getAttribute('data-g4nday')===N.due; if(on) isPill=true; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); });
  var own=!!N.due && !isPill, p=document.getElementById('g4NewPick'), pl=document.getElementById('g4NewPickL'), d=document.getElementById('gptAddDue');
  if(p) p.classList.toggle('on', own); if(pl) pl.textContent='📅 '+(own ? gptWhen_({ due:N.due }) : g4_('nPick')); if(d && d.value!==(N.due||'')) d.value=N.due||'';
  var tp=document.getElementById('g4NewTimeP'), tl=document.getElementById('g4NewTimeL'), ti=document.getElementById('gptAddTime');
  if(tp){ tp.hidden=!N.due; tp.classList.toggle('on', !!N.time); } if(tl) tl.textContent='🕒 '+(N.time ? g4NewTime_(N.time) : g4_('nTime')); if(ti && ti.value!==(N.time||'')) ti.value=N.time||'';
}
(function(){
  document.addEventListener('click', function(e){
    var el=e.target.closest ? e.target.closest('[data-g4nday],#g4NewX') : null; if(!el || !S.gtNew) return;
    if(el.id==='g4NewX'){ S.gtNew=null; render(); return; }
    var d=el.getAttribute('data-g4nday'), N=S.gtNew; gpTap(); N.due=N.due===d ? '' : d; if(!N.due) N.time=''; g4NewPaint_();
  });
  /* after 12-tasks.js's own handlers have taken the new day or time */
  document.addEventListener('change', function(e){ var id=e.target && e.target.id; if((id==='gptAddDue' || id==='gptAddTime') && document.getElementById('g4NewDays')) setTimeout(g4NewPaint_, 0); });
  document.addEventListener('input', function(e){ var id=e.target && e.target.id; if((id==='gptAddDue' || id==='gptAddTime') && document.getElementById('g4NewDays')) setTimeout(g4NewPaint_, 0); });
  document.addEventListener('keydown', function(e){ if(e.key==='Escape' && S.gtNew && document.querySelector('.g4New')){ S.gtNew=null; render(); } });
})();

/* ---- A task's row, the best of both views (Dec 2026, Andrew: "I really like the face showing up of the people assigned … if it's assigned to a
   rock or a project … make it look clean … integrated into that task. And if it's not linked, a little thing that says you can link … when you
   click to add to weekly goal … a pop-up … this is full, and show your weekly goals") ----
   Under a task's name is ONE line (.g4Links.g4Meta, g4RowMetaHtml_, drawn by gtItemHtml_ in place of the chips inside the row's button): when it is due, who has it
   — a small face and a first name (g4WhoChip_) — which list it is in, and what it is part of as a soft pill (📁 blue, 🪨 amber; a tap lights it up
   on Rocks/Projects, as before). A task part of nothing has a quiet dashed "🔗 Link to a rock / project" there (main app, a task I may change):
   it opens the new-task form's own chooser in a small box (g4LinkPopHtml_, T.linkFor) and a tap on a rock or project links it at once.
   ☆ with three goals already: a box lists them and one tap swaps this task in for one (T.swap), instead of a message saying it is full. */
var G4_ROW_LINK='none';   // 'none': rows stay clean, the gold bar says how many team tasks aren't linked · 'tiny': a small ＋ on a team task's row · 'words': the hint in words on every unlinked task (how it was)
function g4UnlFine_(){ var T=g4T_(); if(!T.unlFine){ try{ T.unlFine=JSON.parse(lsGet('gp-g4-unlfine')||'{}')||{}; }catch(e){ T.unlFine={}; } } return T.unlFine; }
function g4LooseOk_(x){
  if(!x || x.done || x.status==='request' || x.status==='declined' || x.projId || x.rockId || x.ooId || x.learn || x.cnh) return false;
  var SL=gptListById_(x.listId); if(!SL || !SL.scope || SL.scope==='personal') return false;   // a personal list's tasks (errands, a meeting with someone) never need a rock
  return !g4UnlFine_()[x.id] && (typeof pjTaskItem_==='function' ? pjTaskItem_(x).can : true);
}
function g4LooseList_(L){ return L ? gptTasksIn_(L).filter(g4LooseOk_) : []; }
function g4WhoChip_(id){ var p=gptPerson_(id); return '<span class="gtChip who g4Who">'+avatarHtml(p, 'g4Face')+'<span>'+esc(firstName_(p.name))+'</span></span>'; }
function g4RowMetaHtml_(x, L, chips){
  var link=g4LinkInner_(x), add='';
  if(!link && g4On_() && !S.gptPageScope && G4_ROW_LINK==='tiny' && g4LooseOk_(x))
    add='<button class="g4Link add tiny" data-g4linkadd="'+esc(x.id)+'" aria-label="'+esc(g4_('unlTiny'))+'" title="'+esc(g4_('unlTiny'))+'"><span class="g4LinkPlus" aria-hidden="true">＋</span></button>';
  else if(!link && g4On_() && !S.gptPageScope && G4_ROW_LINK==='words' && !x.done && x.status!=='request' && x.status!=='declined' && (typeof pjTaskItem_==='function' ? pjTaskItem_(x).can : !!(L && L.canEdit)))
    add='<button class="g4Link add" data-g4linkadd="'+esc(x.id)+'"><span class="g4LinkPlus" aria-hidden="true">＋</span>'+esc(g4_('linkTo'))+'</button>';   // a ＋: add it to a rock or project from the row, without opening the task (Dec 2026, Andrew)
  var who=chips.filter(function(c){ return c.indexOf('g4Who')>-1; }), rest=chips.filter(function(c){ return c.indexOf('g4Who')===-1; });   // the face and name last, at the far right (Andrew)
  /* one flowing line, no boxes (Dec 2026, Andrew: "make it flow better together"): when · which list · what it is part of, as quiet words with a dot between,
     cut short with … before it would wrap; who has it stays at the far right */
  return chips.length || link || add ? '<div class="g4Links g4Meta g4Flow"><span class="g4MetaL">'+rest.join('')+link+add+'</span>'+(who.length ? '<span class="g4Whos">'+who.join('')+'</span>' : '')+'</div>' : '';
}
function g4PopHtml_(){
  var T=g4T_(), h='';
  if(T.linkFor){ var x=((S.gpt||{}).tasks||[]).filter(function(y){ return y.id===T.linkFor.id; })[0];
    if(!x) T.linkFor=null; else h+='<div class="scrim g4Scrim" id="g4LinkScrim"></div><div class="g4Box g4LinkBox" id="g4LinkBox" role="dialog" aria-label="'+esc(g4_('linkTo'))+'"><p class="sub g4LinkFor">'+esc(g4_('linkFor',{t:x.title}))+'</p>'+g4PartHtml_(T.linkFor)+'<div class="g4BoxBtns"><button class="btn ghost" id="g4LinkNo">'+esc(g4_('cancel'))+'</button></div></div>'; }
  if(T.unl && !T.linkFor){ var UL=g4LooseList_(gptListById_(S.gptList));
    if(!UL.length) T.unl=false; else h+='<div class="scrim g4Scrim" id="g4UnlScrim"></div><div class="g4Box g4UnlBox" id="g4UnlBox" role="dialog" aria-label="'+esc(g4_('rlLoose',{n:UL.length}))+'"><div class="g4NewTop"><b class="g4BoxH">🔗 '+esc(g4_('rlLoose',{n:UL.length}))+'</b><button class="g4NewX" id="g4UnlX" aria-label="'+esc(g4_('cancel'))+'">✕</button></div><p class="sub">'+esc(g4_('unlSub'))+'</p>'+
      UL.map(function(u){ var SL=gptListById_(u.listId); return '<div class="g4UnlRow" data-g4unlrow="'+esc(u.id)+'"><span class="g4UnlT">'+esc(u.title)+'<small>'+esc(SL ? gptChipName_(SL) : '')+(u.due ? ' · '+esc(gptWhen_(u)) : '')+'</small></span><button class="btn small" data-g4linkadd="'+esc(u.id)+'"><span aria-hidden="true">＋</span> '+esc(g4_('unlLink'))+'</button></div>'; }).join('')+
      '<div class="g4BoxBtns"><button class="btn ghost" id="g4UnlOk">'+esc(g4_('unlFine'))+'</button></div></div>'; }
  if(T.swap){ var y=((S.gpt||{}).tasks||[]).filter(function(z){ return z.id===T.swap.id; })[0], w=g4GoalItems_();
    if(!y || w.length<3) T.swap=null; else h+='<div class="scrim g4Scrim" id="g4SwapScrim"></div><div class="g4Box g4SwapBox" id="g4SwapBox" role="dialog" aria-label="'+esc(g4_('swapT'))+'"><b class="g4BoxH">⭐ '+esc(g4_('swapT'))+'</b><p class="sub">'+esc(g4_('swapQ',{t:y.title}))+'</p>'+
      w.map(function(g, i){ return '<button class="g4SwapRow" data-g4swap="'+i+'"><span class="g4SwapN">'+(i+1)+'</span><span class="g4SwapT">'+esc(g.text)+'</span><span class="g4SwapP">'+(+g.pct||0)+'%</span></button>'; }).join('')+
      '<div class="g4BoxBtns"><button class="btn ghost" id="g4SwapNo">'+esc(g4_('swapKeep'))+'</button></div></div>'; }
  return h;
}
function g4PopDraw_(){ var root=document.getElementById('g4PopRoot'); if(!root){ root=document.createElement('div'); root.id='g4PopRoot'; document.body.appendChild(root); } root.innerHTML=g4PopHtml_(); }
function g4LinkPick_(a){
  var T=g4T_(), F=T.linkFor; if(!F) return; gpTap();
  if(a==='more'){ F.partMore=true; g4PopDraw_(); return; }
  var pp=a.split('|'), y=((S.gpt||{}).tasks||[]).filter(function(z){ return z.id===F.id; })[0]; if(!y || pp.length<2) return;
  var it=(pp[0]==='project' ? g4Projects_() : g4Rocks_('now')).filter(function(q){ return q.id===pp[1]; })[0];
  y.projId=pp[0]==='project' ? pp[1] : ''; y.rockId=pp[0]==='rock' ? pp[1] : '';
  T.linkFor=null; g4PopDraw_(); render();
  g4SaveTask_({ id:y.id, projId:y.projId, rockId:y.rockId }, function(){ showMsg(g4_('linked',{name:(pp[0]==='rock' ? '🪨 ' : '📁 ')+(it ? it.title : '')})); });
}
(function(){
  document.addEventListener('click', function(e){
    var el=e.target.closest ? e.target.closest('[data-g4linkadd],[data-g4unl],#g4UnlX,#g4UnlScrim,#g4UnlOk,#g4LinkNo,#g4LinkScrim,[data-g4swap],#g4SwapNo,#g4SwapScrim') : null; if(!el) return; var T=g4T_(), a;
    if((a=el.getAttribute('data-g4linkadd'))){ e.preventDefault(); e.stopPropagation(); var y=((S.gpt||{}).tasks||[]).filter(function(z){ return z.id===a; })[0]; if(!y) return; gpTap(); T.linkFor={ id:y.id, listId:y.listId, link:null, linkTeam:'', partMore:false }; g4PopDraw_(); return; }
    if(el.id==='g4LinkNo' || el.id==='g4LinkScrim'){ T.linkFor=null; g4PopDraw_(); return; }
    if(el.hasAttribute('data-g4unl')){ e.preventDefault(); e.stopPropagation(); gpTap(); T.unl=true; g4PopDraw_(); return; }
    if(el.id==='g4UnlX' || el.id==='g4UnlScrim'){ T.unl=false; g4PopDraw_(); return; }
    if(el.id==='g4UnlOk'){ var F=g4UnlFine_(); g4LooseList_(gptListById_(S.gptList)).forEach(function(u){ F[u.id]=1; }); lsSet('gp-g4-unlfine', JSON.stringify(F)); T.unl=false; g4PopDraw_(); render(); return; }
    if(el.id==='g4SwapNo' || el.id==='g4SwapScrim'){ T.swap=null; g4PopDraw_(); return; }
    if((a=el.getAttribute('data-g4swap'))!=null && T.swap){
      var x=((S.gpt||{}).tasks||[]).filter(function(z){ return z.id===T.swap.id; })[0], w=g4GoalItems_(), i=+a; T.swap=null; g4PopDraw_();
      if(!x || !w[i] || S.busy) return; w[i]={ text:x.title, pct:0, metricKey:'', ref:'task|'+x.id };
      S.busy=true; gpTap(); gpSaveGoals_(thisWeek(), w, function(){ S.busy=false; showMsg(g4_('swapped')); if(typeof gpConfetti==='function') gpConfetti(); render(); }); }
  }, true);
  document.addEventListener('keydown', function(e){ if(e.key==='Escape'){ var T=g4T_(); if(T.linkFor || T.swap || T.unl){ T.linkFor=null; T.swap=null; T.unl=false; g4PopDraw_(); } } });
})();

/* ---- Rocks/Projects → List is the simple view's board (Dec 2026, Andrew: "in the simple view, in the project section where the board is, I like
   the way that is set up … take that exactly and add that into the 4 tabs in the projects and rocks … where the list is") ----
   Not a copy: 94-gptodo.js's own gdBoardHtml_ is drawn here — a column a rock or project with its tasks under it, swiped sideways, the row of names on
   top to jump, a task held (or dragged with a mouse) into another column, ＋ Add a task in each, ＋ New project at the end — with its own handlers
   ([data-gda], gdDrag_, bindGd_) and sheets (gdSheetHtml_, appended by g4PageHtml_). Three things are ours: whose it shows follows this tab's Whose
   picker (gdT_().team), which columns follow Both / Rocks / Projects — rocks and projects only, never the Inbox or a list's loose tasks — and a column's
   head opens the rock's or project's page in the four tabs (data-g4open) instead of the simple view's. If 94-gptodo.js is ever taken out, the
   older list (g4RpListHtml_) draws again. */
function g4ColsOk_(){ return typeof gdBoardHtml_==='function' && typeof gdCols_==='function' && typeof gdSheetHtml_==='function' && typeof gdT_==='function'; }
function g4ColsHtml_(){
  var T=g4T_(), real=gdCols_, h='';
  gdT_().team=T.team; gdT_().v='projects';   // its board, not its Today: a task added from a column gets no day by itself
  gdCols_=function(){ return real().filter(function(c){ return c.k==='rock' ? T.show!=='projects' : c.k==='project' && T.show!=='rocks'; }); };   // rocks and projects only: no Inbox, no loose tasks — those are the Tasks tab's (Andrew)
  try { h=gdBoardHtml_(); } catch(e){ h=''; } finally { gdCols_=real; }
  if(!h) return g4RpListHtml_(T.show==='projects' ? [] : g4RpRocks_(), T.show==='rocks' ? [] : g4RpProjs_());
  h=h.replace(/data-gda="go" data-gdkey="(rock|project)\|([^"]*)"/g, 'data-g4open="$1|$2"').replace(/data-gda="go" data-gdkey="[^"]*"/g, 'data-gda="none"');
  return '<div class="g4ColsWrap" id="g4RpList">'+h+'</div>';
}
