/* ==================== GP Tasks, the simple way — beta part 'gptodo' (Dec 2026, Uriah) ====================
   "Clone todoist format … as a beta option for the EOS GP Tasks tool … projects being able to prioritize up to rocks at top priority … issues
   being able to change into tasks and moved into projects or made as new projects … tasks or projects … into my weekly top 3 … change the
   projects view from list to board but it's not a kanban board … swipe left to right to see the project tasks … assign tasks to people as well."
   From the clickable example he tried. The way Todoist works, in our own look and words (nothing of theirs is copied).

   Three tabs (29 Dec 2026, Andrew, from a mock-up he worked through): Inbox · Projects · Issues — see "the page" below.
   - Nothing of its own is stored but how important something is (`pri` on a task 1–3, on a project 'urgent' | 'high' = Important | 'soon') and a
     nudge I gave (`nudge` on the task). Tasks are GP Tasks (S.gpt), projects and issues the Projects beta's (S.pj.d), rocks the one rocks store,
     the top 3 this week's weekly goals with their `ref`, lists GP Tasks' own personal lists (alone or shared).
   - A rock is a project that is a top priority this quarter: Rock turns one into the other (projConvert), so it is at the L10 at once, and back.
     Four a team (`GD_ROCKS`); my own aren't counted.
   - Quick add reads "Call the printer tomorrow p1 #booklet @dara" (gdParse_).
   - Colour: a task's circle says how important it is — red, blue, teal, else grey; a project's edge is its department's colour (gdDc_).
   - Assigning: anyone on the campus, from quick add or the task; they get it in their Inbox and on their phone (saveGpTask's own alert).
     "Given to others" lists what I gave out, by person, with Remind and Put in their top 3 (gpTaskNudge); a project's faces filter it to one person.
   - On the board a task is held (or dragged with a mouse) into another column (gdDrag_).
   While it is on (gdOn_) it stands in for GP Tasks, Projects, Rocks & Projects and Issues wherever the app opens them (gdTakes_ / gdEnter_);
   Andrew's four tabs stay one tap away and are the default for testers (`gp-gd` on the phone; opened to everyone, this one is the default).
   A ministry's own tasks page and the separate GP Tasks app are as they were. Words {en, km}, the Khmer a draft. */
var GD_TX={
  allToday:{en:'Everything for today is done. Well done! 🎉',km:'រួចរាល់ទាំងអស់សម្រាប់ថ្ងៃនេះ។ ធ្វើបានល្អណាស់! 🎉'},
  shelf:{en:'Trophy shelf',km:'ធ្នើពានរង្វាន់'}, shelfN:{en:'{n} finished',km:'រួចរាល់ {n}'}, shelfW:{en:'Everything we finished. Tap one to see it.',km:'អ្វីៗទាំងអស់ដែលយើងបានធ្វើរួច។ ចុចមួយដើម្បីមើល។'}, shelf0:{en:'Drop a card here when it’s finished.',km:'ទម្លាក់កាតនៅទីនេះ ពេលវារួចរាល់។'}, stamp:{en:'Done!',km:'រួចរាល់!'}, putBack:{en:'Put back',km:'ដាក់ត្រឡប់'},
  mv:{en:'Move',km:'ប្ដូរ'}, mvQ:{en:'Move this project to…',km:'ប្ដូរគម្រោងនេះទៅ…'}, mvMe:{en:'Just me',km:'តែខ្ញុំ'}, mvMeS:{en:'Off the team’s list. Only you see it.',km:'ចេញពីបញ្ជីក្រុម។ មានតែអ្នកឃើញ។'}, mvOwn:{en:'Just {name}',km:'តែ {name}'}, mvOwnS:{en:'Off the team’s list. Only {name} sees it.',km:'ចេញពីបញ្ជីក្រុម។ មានតែ {name} ឃើញ។'},
  mvAsk:{en:'Give “{t}” to {name} alone? It leaves this team’s list, and you won’t see it any more.',km:'ប្រគល់ «{t}» ឲ្យ {name} តែម្នាក់? វានឹងចេញពីបញ្ជីក្រុមនេះ ហើយអ្នកនឹងមិនឃើញវាទៀតទេ។'}, mvTeams:{en:'Another team',km:'ក្រុមផ្សេង'}, mvPick:{en:'All teams…',km:'គ្រប់ក្រុម…'},
  today:{en:'Today',km:'ថ្ងៃនេះ'}, tomorrow:{en:'Tomorrow',km:'ថ្ងៃស្អែក'}, nextWk:{en:'In a week',km:'មួយសប្ដាហ៍ទៀត'}, pickDay:{en:'Day and time',km:'ថ្ងៃ និងម៉ោង'}, upcoming:{en:'Upcoming',km:'ខាងមុខ'}, projects:{en:'Projects',km:'គម្រោង'}, issues:{en:'Issues',km:'បញ្ហា'}, home:{en:'My Home',km:'ទំព័រដើម'}, loading:{en:'Loading…',km:'កំពុងផ្ទុក…'}, failed:{en:'Couldn’t load — pull down to try again.',km:'ផ្ទុកមិនបាន — ទាញចុះដើម្បីព្យាយាមម្តងទៀត។'},
  tryNew:{en:'✨ Try the simple view',km:'✨ សាកទិដ្ឋភាពងាយ'}, tryBack:{en:'← Back to the GP Tasks everyone has',km:'← ត្រឡប់ទៅ GP Tasks ដែលគ្រប់គ្នាប្រើ'},
  nTodo:{en:'{n} to do',km:'ត្រូវធ្វើ {n}'}, toToday:{en:'Move to today',km:'ប្ដូរមកថ្ងៃនេះ'}, noneToday:{en:'Nothing left for today.',km:'ថ្ងៃនេះអស់ហើយ។'}, nonePlan:{en:'Nothing planned.',km:'មិនទាន់មានអ្វី។'}, doneToday:{en:'Done today · {n}',km:'រួចថ្ងៃនេះ · {n}'},
  asked:{en:'Asked of your team',km:'គេស្នើមកក្រុមអ្នក'}, accept:{en:'Accept',km:'ទទួល'}, decline:{en:'Not this time',km:'មិនមែនលើកនេះ'}, by:{en:'From {name}',km:'ពី {name}'},
  top:{en:'My top 3 this week',km:'អាទិភាព ៣ របស់ខ្ញុំសប្ដាហ៍នេះ'}, topN:{en:'{n} of 3',km:'{n} ក្នុង 3'}, choose:{en:'Tap ☆ on a task, or choose one here',km:'ចុច ☆ លើកិច្ចការ ឬជ្រើសនៅទីនេះ'}, topAdd:{en:'Put in my top 3',km:'ដាក់ក្នុងអាទិភាព ៣'}, topRm:{en:'Take out of my top 3',km:'យកចេញពីអាទិភាព ៣'}, topIn:{en:'In your top 3 this week.',km:'ក្នុងអាទិភាព ៣ សប្ដាហ៍នេះ។'}, topOut:{en:'Taken out of your top 3.',km:'បានយកចេញពីអាទិភាព ៣។'},
  topQ:{en:'What would make this a good week?',km:'អ្វីនឹងធ្វើឲ្យសប្ដាហ៍នេះល្អ?'}, full:{en:'You already have your 3 for this week',km:'អ្នកមាន ៣ សម្រាប់សប្ដាហ៍នេះហើយ'}, fullQ:{en:'Which one should make room?',km:'មួយណាគួរចេញ?'}, swapped:{en:'Swapped into your top 3.',km:'បានប្ដូរចូលអាទិភាព ៣។'}, own:{en:'My own goal',km:'គោលដៅផ្ទាល់ខ្លួន'}, partDone:{en:'My part this week is done',km:'ផ្នែករបស់ខ្ញុំសប្ដាហ៍នេះរួចហើយ'},
  task:{en:'Task',km:'កិច្ចការ'}, project:{en:'Project',km:'គម្រោង'}, rock:{en:'Rock',km:'ថ្មធំ'}, inbox:{en:'Inbox',km:'ប្រអប់សំបុត្រ'}, inboxSub:{en:'{n} not in a project yet',km:'{n} មិនទាន់ក្នុងគម្រោង'}, inboxLead:{en:'Quick things, and what others gave you. Leave them here or move them into a project.',km:'រឿងរហ័ស និងអ្វីដែលគេឲ្យអ្នក។ ទុកនៅទីនេះ ឬដាក់ក្នុងគម្រោង។'},
  given:{en:'Given to others',km:'បានឲ្យគេ'}, givenSub:{en:'{n} you are waiting on',km:'កំពុងរង់ចាំ {n}'}, givenLead:{en:'Tasks you gave to someone else, so you can see if they are done.',km:'កិច្ចការដែលអ្នកបានឲ្យគេ រហូតដល់រួច។'}, noProj:{en:'{name}: not in a project',km:'{name}៖ មិនក្នុងគម្រោង'},
  list:{en:'List',km:'បញ្ជី'}, board:{en:'Board',km:'ក្ដារ'}, rocksQ:{en:'Rocks this quarter',km:'ថ្មធំត្រីមាសនេះ'}, rocksN:{en:'Rocks next quarter',km:'ថ្មធំត្រីមាសក្រោយ'}, highP:{en:'High priority',km:'អាទិភាពខ្ពស់'}, normalP:{en:'Normal priority',km:'អាទិភាពធម្មតា'}, laterP:{en:'Later',km:'ពេលក្រោយ'}, teams:{en:'Not in a project',km:'មិនក្នុងគម្រោង'},
  dOfN:{en:'{d} of {n} done',km:'រួច {d} ក្នុង {n}'}, on:{en:'on track',km:'ដើរតាមផែនការ'}, off:{en:'off track',km:'មិនតាមផែនការ'}, dn:{en:'done',km:'រួចរាល់'}, nobody:{en:'Nobody yet',km:'មិនទាន់មាននរណា'}, inRock:{en:'Part of {name}',km:'ជាផ្នែកនៃ {name}'}, inside:{en:'Projects in this rock',km:'គម្រោងក្នុងថ្មធំនេះ'},
  theirs:{en:'From my team ({n})',km:'ពីក្រុមរបស់ខ្ញុំ ({n})'}, addT:{en:'Add a task',km:'បន្ថែមកិច្ចការ'}, addToday:{en:'Add a task for today',km:'បន្ថែមកិច្ចការថ្ងៃនេះ'}, newP:{en:'New project',km:'គម្រោងថ្មី'}, pName:{en:'What is the project?',km:'គម្រោងអ្វី?'}, team:{en:'Whose project?',km:'គម្រោងរបស់អ្នកណា?'}, me:{en:'Just mine',km:'របស់ខ្ញុំ'}, whose:{en:'Whose',km:'របស់អ្នកណា'}, mine:{en:'My teams and mine',km:'ក្រុមខ្ញុំ និងខ្ញុំ'},
  finN:{en:'Finished · {n}',km:'រួចរាល់ · {n}'}, finAll:{en:'Show all {n}',km:'បង្ហាញទាំងអស់ {n}'}, finLast:{en:'The last {n}. Tick one again to put it back.',km:'{n} ចុងក្រោយ។ ធីកម្តងទៀតដើម្បីដាក់វាមកវិញ។'}, finBack:{en:'Tick one again to put it back.',km:'ធីកម្តងទៀតដើម្បីដាក់វាមកវិញ។'}, finClear:{en:'🧹 Clear these',km:'🧹 សម្អាតទាំងនេះ'}, finQ:{en:'Clear the {n} finished tasks from this list? They still count toward the progress, and you can bring them back.',km:'សម្អាតកិច្ចការដែលរួចរាល់ទាំង {n} ចេញពីបញ្ជីនេះឬ? វានៅតែរាប់ក្នុងវឌ្ឍនភាព ហើយអ្នកអាចយកមកវិញបាន។'}, finGone:{en:'Cleared. They still count.',km:'បានសម្អាត។ វានៅតែរាប់។'}, finOld:{en:'Bring back {n} cleared',km:'យក {n} ដែលបានសម្អាតមកវិញ'},
  doneN:{en:'Done ({n})',km:'រួចរាល់ ({n})'}, doneP:{en:'Finished projects ({n})',km:'គម្រោងដែលរួច ({n})'}, finish:{en:'Finish this project',km:'បញ្ចប់គម្រោងនេះ'}, reopen:{en:'Open it again',km:'បើកឡើងវិញ'}, finished:{en:'Project finished. Well done!',km:'គម្រោងរួចរាល់។ ល្អណាស់!'}, everyone:{en:'Everyone',km:'ទាំងអស់គ្នា'}, noT:{en:'Nothing to do here.',km:'គ្មានអ្វីត្រូវធ្វើនៅទីនេះទេ។'}, back:{en:'Projects',km:'គម្រោង'},
  addIn:{en:'Add a task…',km:'បន្ថែមកិច្ចការ…'}, addBtn:{en:'Add',km:'បន្ថែម'}, ticked:{en:'Done: {t}',km:'រួច៖ {t}'}, nLate:{en:'{n} late',km:'យឺត {n}'},
  pNm:{en:'Name',km:'ឈ្មោះ'}, krN:{en:'{n} key results from before',km:'លទ្ធផលសំខាន់ពីមុន {n}'}, krGo:{en:'Make them tasks',km:'ធ្វើវាជាកិច្ចការ'}, krMade:{en:'Now tasks under this rock.',km:'ឥឡូវជាកិច្ចការក្រោមថ្មធំនេះ។'},
  unRock:{en:'Make this rock an ordinary project? Its tasks stay.',km:'ធ្វើថ្មធំនេះជាគម្រោងធម្មតាទេ? កិច្ចការរបស់វានៅដដែល។'}, prQ:{en:'How important is this project?',km:'គម្រោងនេះសំខាន់ប៉ុណ្ណា?'}, prRock:{en:'Rock',km:'ថ្មធំ'}, prRockS:{en:'One of the quarter’s 3 or 4 biggest things. It shows at every L10.',km:'រឿងធំមួយក្នុង ៣ ឬ ៤ នៃត្រីមាស។ បង្ហាញរាល់កិច្ចប្រជុំ L10។'}, prHigh:{en:'Important',km:'សំខាន់'}, prHighS:{en:'Important, but not a rock.',km:'សំខាន់ ប៉ុន្តែមិនមែនថ្មធំ។'}, prNormal:{en:'Normal',km:'ធម្មតា'}, prNormalS:{en:'Moving along.',km:'កំពុងដំណើរការ។'}, prLater:{en:'Later',km:'ពេលក្រោយ'}, prLaterS:{en:'A good idea for another time.',km:'គំនិតល្អសម្រាប់ពេលផ្សេង។'},
  nowRock:{en:'Now a rock. It will be at the next L10.',km:'ឥឡូវជាថ្មធំ។ វានឹងនៅកិច្ចប្រជុំ L10 បន្ទាប់។'}, notRock:{en:'Not a rock any more. It is a project now.',km:'មិនមែនថ្មធំទៀតទេ។ ឥឡូវជាគម្រោង។'}, max:{en:'This team already has {n} rocks this quarter. Lower one first.',km:'ក្រុមនេះមានថ្មធំ {n} ហើយក្នុងត្រីមាសនេះ។ បន្ថយមួយសិន។'}, learnR:{en:'This one stays a rock until its tasks are done.',km:'មួយនេះនៅជាថ្មធំរហូតដល់កិច្ចការរួច។'},
  qPh:{en:'What needs doing?',km:'ត្រូវធ្វើអ្វី?'}, qTry:{en:'Try: Call the printer tomorrow p1 #booklet @dara',km:'សាក៖ ទូរស័ព្ទទៅរោងពុម្ព ថ្ងៃស្អែក p1 #គម្រោង @dara'}, save:{en:'Add task',km:'បន្ថែមកិច្ចការ'}, saving:{en:'Saving…',km:'កំពុងរក្សាទុក…'}, where:{en:'Where it goes (change to move it)',km:'ដាក់នៅឯណា (ប្ដូរដើម្បីផ្លាស់ទី)'}, cancel:{en:'Cancel',km:'បោះបង់'}, pplAdd:{en:'Add people',km:'បន្ថែមមនុស្ស'}, pplQ:{en:'Who else is in it?',km:'មានអ្នកណាទៀតនៅក្នុងនេះ?'}, pplS:{en:'They are asked first, in their Inbox. Once they accept, they see it and all its tasks, and can add, give out and tick tasks.',km:'ពួកគេត្រូវបានសួរជាមុន ក្នុងប្រអប់របស់ពួកគេ។ ពេលទទួលយក ពួកគេឃើញវា និងកិច្ចការទាំងអស់ ហើយអាចបន្ថែម ប្រគល់ និងគូសកិច្ចការ។'}, newL:{en:'New list',km:'បញ្ជីថ្មី'}, newR:{en:'New rock',km:'ថ្មធំថ្មី'}, newPj:{en:'New project',km:'គម្រោងថ្មី'},
  toLQ:{en:'Make “{t}” a simple list? It will be yours: no priority, no finish day. Its tasks come with it. You can share it after.',km:'ធ្វើ “{t}” ជាបញ្ជីធម្មតាមែនទេ? វានឹងជារបស់អ្នក៖ គ្មានអាទិភាព គ្មានថ្ងៃបញ្ចប់។ កិច្ចការរបស់វាទៅជាមួយ។ អ្នកអាចចែករំលែកវាក្រោយមក។'}, toLOk:{en:'It is a list now.',km:'ឥឡូវវាជាបញ្ជីហើយ។'}, day:{en:'Day',km:'ថ្ងៃ'}, time:{en:'Time',km:'ម៉ោង'}, prio:{en:'Priority',km:'អាទិភាព'}, who:{en:'Who does it?',km:'អ្នកណាធ្វើ?'}, whoPh:{en:'Type a name…',km:'វាយឈ្មោះ…'}, whoNote:{en:'They get it in their Inbox, with an alert on their phone.',km:'គេទទួលបានក្នុងប្រអប់សំបុត្រ ជាមួយការជូនដំណឹងលើទូរស័ព្ទ។'},
  p1:{en:'Urgent',km:'បន្ទាន់'}, p2:{en:'Important',km:'សំខាន់'}, p3:{en:'Soon',km:'ឆាប់ៗ'}, p4:{en:'Normal',km:'ធម្មតា'}, added:{en:'Task added.',km:'បានបន្ថែមកិច្ចការ។'}, addedFor:{en:'Task given to {name}.',km:'បានឲ្យកិច្ចការទៅ {name}។'}, need:{en:'Write it first.',km:'សូមសរសេរសិន។'}, notSaved:{en:'Could not save. Try again.',km:'រក្សាទុកមិនបាន។ សូមព្យាយាមម្ដងទៀត។'},
  title:{en:'Task name',km:'ឈ្មោះកិច្ចការ'}, notes:{en:'Notes',km:'កំណត់ចំណាំ'}, steps:{en:'Sub-tasks',km:'កិច្ចការរង'}, addStep:{en:'Add a sub-task',km:'បន្ថែមកិច្ចការរង'}, subFold:{en:'Show or hide sub-tasks',km:'បង្ហាញ ឬលាក់កិច្ចការរង'}, smp:{en:'SAMPLE',km:'គំរូ'}, smpT:{en:'This is a sample to practise on.',km:'នេះជាគំរូសម្រាប់ហាត់។'}, smpS:{en:'Try things out: give its tasks to people, set days, tick them. If you like it, make it your own. If not, delete it.',km:'សាកល្បងទៅ៖ ប្រគល់កិច្ចការ ដាក់ថ្ងៃ គូសវា។ បើចូលចិត្ត ធ្វើវាជារបស់អ្នក។ បើមិនចូលចិត្ត លុបវាចោល។'}, smpOwn:{en:'Make it ours',km:'ធ្វើវាជារបស់យើង'}, smpDone:{en:'It’s yours now.',km:'វាជារបស់អ្នកហើយ។'},
  stuck:{en:'I’m stuck — ask for help',km:'ខ្ញុំជាប់គាំង — សុំជំនួយ'}, isStuck:{en:'Stuck',km:'ជាប់គាំង'}, isStuckS:{en:'Someone asked for help with this. It is on the Issues page.',km:'មានគេសុំជំនួយលើកិច្ចការនេះ។ វានៅលើទំព័របញ្ហា។'}, unstuck:{en:'Not stuck any more',km:'លែងជាប់គាំងហើយ'}, unstuckS:{en:'Takes the Stuck mark off this task',km:'ដកសញ្ញាជាប់គាំងចេញពីកិច្ចការនេះ'}, stuckS:{en:'Only if something is stopping you from doing it',km:'តែពេលមានអ្វីរារាំងអ្នកមិនឱ្យធ្វើវាបាន'}, stuckQ:{en:'Mark this task as stuck? It goes on {name}’s issues, so they can help.',km:'សម្គាល់កិច្ចការនេះថាជាប់គាំងមែនទេ? វានឹងទៅក្នុងបញ្ហារបស់ {name} ដើម្បីឱ្យពួកគេជួយ។'}, stuckQMe:{en:'Mark this task as stuck? It goes on your own issues. Only you see it.',km:'សម្គាល់កិច្ចការនេះថាជាប់គាំងមែនទេ? វានឹងទៅក្នុងបញ្ហាផ្ទាល់ខ្លួនរបស់អ្នក។ មានតែអ្នកឃើញវា។'},
  iMine:{en:'Just me',km:'តែខ្ញុំ'}, iMineS:{en:'Nobody else sees these',km:'គ្មាននរណាផ្សេងឃើញទេ'}, iWho:{en:'Whose issue is it?',km:'បញ្ហារបស់នរណា?'}, iForMe:{en:'Private: only you see it.',km:'ឯកជន៖ មានតែអ្នកឃើញវា។'}, iForTeam:{en:'Everyone in that team sees it.',km:'មនុស្សគ្រប់គ្នាក្នុងក្រុមនោះឃើញវា។'}, del:{en:'Delete',km:'លុប'}, delQ:{en:'Delete this task?',km:'លុបកិច្ចការនេះ?'}, delPQ:{en:'Delete “{t}”? Its tasks are kept, on their own.',km:'លុប «{t}»? កិច្ចការរបស់វានៅរក្សាទុកដោយឡែក។'}, editP:{en:'Edit',km:'កែ'}, delGone:{en:'Deleted.',km:'បានលុប។'}, close:{en:'Done',km:'រួចរាល់'}, moved:{en:'Moved to {name}.',km:'បានប្ដូរទៅ {name}។'},
  iLead:{en:'Problems that need solving. Each one ends as a task, a project, or solved.',km:'បញ្ហា និងអ្វីដែលរារាំង។ នីមួយៗក្លាយជាកិច្ចការ គម្រោង ឬដោះស្រាយរួច។'}, iNone:{en:'No issues. Well done.',km:'គ្មានបញ្ហា។ ល្អណាស់។'}, iAdd:{en:'Add an issue',km:'បន្ថែមបញ្ហា'}, iQ:{en:'What is the problem?',km:'មានបញ្ហាអ្វី?'}, iTask:{en:'Make a task',km:'ធ្វើជាកិច្ចការ'}, iProj:{en:'New project',km:'គម្រោងថ្មី'}, iUp:{en:'Send to our department leader',km:'ផ្ញើទៅអ្នកដឹកនាំផ្នែក'}, iL10:{en:'Take to the L10',km:'យកទៅ L10'}, iTeam:{en:'Give to my team',km:'ឲ្យទៅក្រុមខ្ញុំ'}, iBack:{en:'Give it back',km:'ឲ្យត្រឡប់វិញ'}, iSolved:{en:'Solved',km:'ដោះស្រាយរួច'},
  iDo:{en:'What will we do about it?',km:'យើងនឹងធ្វើអ្វី?'}, iIs:{en:'Issue: {t}',km:'បញ្ហា៖ {t}'}, iNow:{en:'The issue is now a task.',km:'បញ្ហានេះឥឡូវជាកិច្ចការ។'}, iNowP:{en:'Now a project. How important is it?',km:'ឥឡូវជាគម្រោង។ សំខាន់ប៉ុណ្ណា?'}, iAdded:{en:'Added to Issues.',km:'បានបន្ថែមទៅបញ្ហា។'}, iSent:{en:'Sent.',km:'បានផ្ញើ។'}, iDone:{en:'Solved. Well done.',km:'ដោះស្រាយរួច។ ល្អណាស់។'}, iWhat:{en:'What was decided? (you can leave this empty)',km:'សម្រេចអ្វី? (ទុកទទេក៏បាន)'}, onAgenda:{en:'on the L10 agenda',km:'ក្នុងរបៀបវារៈ L10'}, withLead:{en:'With the leadership team',km:'នៅជាមួយក្រុមដឹកនាំ'}, fromMin:{en:'sent up by {name}',km:'ផ្ញើមកដោយ {name}'}, meet:{en:'Open the L10 meeting',km:'បើកកិច្ចប្រជុំ L10'}, iTaskOf:{en:'Now a task: {t}',km:'ឥឡូវជាកិច្ចការ៖ {t}'}, stuckOn:{en:'Stuck: {t}',km:'ជាប់គាំង៖ {t}'},
  week:{en:'This week',km:'សប្ដាហ៍នេះ'}, late:{en:'Overdue',km:'ហួសកំណត់'}, moreWk:{en:'{n} more this week',km:'{n} ទៀតក្នុងសប្ដាហ៍នេះ'}, afterN:{en:'After this week · {n}',km:'ក្រោយសប្ដាហ៍នេះ · {n}'}, noDay:{en:'No day yet · {n}',km:'មិនទាន់មានថ្ងៃ · {n}'}, pick:{en:'Pick',km:'ជ្រើស'}, showAll:{en:'Show all {n}',km:'បង្ហាញទាំង {n}'}, keyW:{en:'The circle:',km:'រង្វង់៖'}, gotDay:{en:'Now {d}.',km:'ឥឡូវ {d}។'},
  asksTop:{en:'{name} asks: put “{t}” in your top 3?',km:'{name} សួរ៖ ដាក់ «{t}» ក្នុងអាទិភាព ៣ របស់អ្នក?'}, putIn3:{en:'☆ Put it in',km:'☆ ដាក់ចូល'}, notWk:{en:'Not this week',km:'មិនមែនសប្ដាហ៍នេះ'}, keep3:{en:'Keep my three',km:'ទុកទាំង ៣ ដដែល'},
  remind:{en:'👋 Remind',km:'👋 រំលឹក'}, reminded:{en:'✓ Reminded today',km:'✓ បានរំលឹកថ្ងៃនេះ'}, their3:{en:'☆ Put in their top 3',km:'☆ ដាក់ក្នុងអាទិភាព ៣ របស់គេ'}, their3ok:{en:'✓ For their top 3',km:'✓ សម្រាប់អាទិភាព ៣ របស់គេ'}, didRemind:{en:'{name} gets a reminder on their phone.',km:'{name} ទទួលបានការរំលឹកលើទូរស័ព្ទ។'}, didAdd:{en:'It is in {name}’s top 3 now.',km:'ឥឡូវវានៅក្នុងអាទិភាព ៣ របស់ {name}។'}, didAsk:{en:'{name} already has 3, so they are asked to swap one.',km:'{name} មាន ៣ ហើយ ដូច្នេះយើងសុំឲ្យគេប្ដូរមួយ។'}, noGiven:{en:'Nothing waiting on anyone.',km:'គ្មានអ្វីរង់ចាំអ្នកណាទេ។'}, theyDid:{en:'They finished · {n}',km:'គេបានធ្វើរួច · {n}'}, nOpen:{en:'{n} open',km:'នៅសល់ {n}'},
  teamT:{en:'Team',km:'ក្រុម'}, mineT:{en:'Mine',km:'របស់ខ្ញុំ'}, kanban:{en:'Kanban',km:'Kanban'}, k_todo:{en:'To do',km:'ត្រូវធ្វើ'}, k_doing:{en:'Doing',km:'កំពុងធ្វើ'}, k_done:{en:'Done',km:'រួច'}, rocks:{en:'Rocks',km:'ថ្មធំ'}, rocksH:{en:'Rocks · this quarter’s priorities',km:'ថ្មធំ · អាទិភាពត្រីមាសនេះ'}, details:{en:'Details',km:'លម្អិត'}, onlyYou:{en:'Only you',km:'តែអ្នក'}, onlyMe:{en:'Only me',km:'តែខ្ញុំ'}, sharedH:{en:'Shared with someone',km:'ចែករំលែកជាមួយគេ'}, sharedW:{en:'Shared with {name}',km:'ចែករំលែកជាមួយ {name}'}, byDay:{en:'by {d}',km:'មុន {d}'}, leads:{en:'{name} leads',km:'{name} ដឹកនាំ'},
  show:{en:'What to show',km:'បង្ហាញអ្វី'}, shIn:{en:'The ones I’m in',km:'អ្វីដែលខ្ញុំចូលរួម'}, shInS:{en:'I’m in',km:'ខ្ញុំចូលរួម'}, shInX:{en:'What you lead, or have a task in',km:'អ្វីដែលអ្នកដឹកនាំ ឬមានកិច្ចការក្នុងនោះ'}, shAll:{en:'All my teams',km:'ក្រុមខ្ញុំទាំងអស់'}, shAllS:{en:'All teams',km:'គ្រប់ក្រុម'}, shAllL:{en:'Every team on our campus',km:'គ្រប់ក្រុមក្នុងទីតាំងយើង'}, shAllX:{en:'Everything they are working on',km:'អ្វីៗទាំងអស់ដែលគេកំពុងធ្វើ'}, shOne:{en:'Just one team',km:'តែក្រុមមួយ'}, pickT:{en:'Choose a team…',km:'ជ្រើសក្រុម…'}, any:{en:'Any',km:'ទាំងអស់'},
  noIn:{en:'You don’t lead or have a task in any project yet.',km:'អ្នកមិនទាន់ដឹកនាំ ឬមានកិច្ចការក្នុងគម្រោងណាទេ។'}, noMatch:{en:'Nothing has that priority.',km:'គ្មានអ្វីមានអាទិភាពនោះទេ។'}, noProj0:{en:'No projects here yet. Tap ＋ to make one.',km:'មិនទាន់មានគម្រោងនៅទីនេះ។ ចុច ＋ ដើម្បីបង្កើត។'}, noOwn:{en:'Your own lists go here, like Work or Meetings. Tap ＋ to make one.',km:'បញ្ជីផ្ទាល់ខ្លួននៅទីនេះ ដូចជា ការងារ ឬប្រជុំ។ ចុច ＋ ដើម្បីបង្កើត។'},
  otherT:{en:'{name}, other tasks',km:'{name} កិច្ចការផ្សេងៗ'}, looseS:{en:'{n} to do · each can go in a project',km:'ត្រូវធ្វើ {n} · អាចដាក់ក្នុងគម្រោង'}, putIn:{en:'Put in…',km:'ដាក់ក្នុង…'}, putQ:{en:'Put “{t}” in…',km:'ដាក់ «{t}» ក្នុង…'}, putNo:{en:'This team has no project or rock yet.',km:'ក្រុមនេះមិនទាន់មានគម្រោង ឬថ្មធំទេ។'}, looseN:{en:'{n} tasks are not in a project yet',km:'កិច្ចការ {n} មិនទាន់ក្នុងគម្រោង'}, loose1:{en:'{n} task is not in a project yet',km:'កិច្ចការ {n} មិនទាន់ក្នុងគម្រោង'},
  rockLead:{en:'A team’s rocks are set by its leader. You can make it a project.',km:'ថ្មធំរបស់ក្រុមកំណត់ដោយអ្នកដឹកនាំ។ អ្នកអាចធ្វើវាជាគម្រោង។'}, listK:{en:'List',km:'បញ្ជី'}, issue:{en:'Issue',km:'បញ្ហា'}, newW:{en:'New',km:'ថ្មី'}, projX:{en:'Has an end. You work until it is done.',km:'មានទីបញ្ចប់។ ធ្វើរហូតដល់រួច។'}, rockX:{en:'A project that is a top priority this quarter.',km:'គម្រោងដែលជាអាទិភាពខ្ពស់ត្រីមាសនេះ។'}, listX:{en:'Never ends. Just you, or shared.',km:'គ្មានទីបញ្ចប់។ តែអ្នក ឬចែករំលែក។'}, rockQ:{en:'What must be done by the end of {m}?',km:'អ្វីត្រូវធ្វើឲ្យរួចមុនចុង{m}?'}, rockPh:{en:'Ten teams booked',km:'ក្រុមដប់បានកក់'}, projPh:{en:'Paint the goal posts',km:'លាបថ្នាំបង្គោលទី'}, listQ:{en:'Name of the list',km:'ឈ្មោះបញ្ជី'}, listPh:{en:'Meetings',km:'ប្រជុំ'}, whoseIt:{en:'Whose is it?',km:'របស់អ្នកណា?'}, meP:{en:'🔒 Just me (private)',km:'🔒 តែខ្ញុំ (ឯកជន)'}, rockSee:{en:'🧭 Leadership will see it on their board and in their meeting. {n} of {m} rocks this quarter.',km:'🧭 ក្រុមដឹកនាំនឹងឃើញវាលើក្ដារ និងក្នុងកិច្ចប្រជុំ។ ថ្មធំ {n} ក្នុង {m} ត្រីមាសនេះ។'}, rockFull:{en:'This team already has {m} rocks. Four is the most in a quarter, so each one gets done. Finish one first, or make this a project.',km:'ក្រុមនេះមានថ្មធំ {m} ហើយ។ បួនគឺច្រើនបំផុតក្នុងមួយត្រីមាស ដើម្បីឲ្យនីមួយៗរួច។ បញ្ចប់មួយសិន ឬធ្វើវាជាគម្រោង។'}, rockMe:{en:'🔒 A rock of your own. Only you see it.',km:'🔒 ថ្មធំផ្ទាល់ខ្លួន។ មានតែអ្នកឃើញ។'}, asProj:{en:'Make it a project',km:'ធ្វើវាជាគម្រោង'}, first:{en:'First tasks (one on each line, you can add more later)',km:'កិច្ចការដំបូង (មួយក្នុងមួយបន្ទាត់ អាចបន្ថែមពេលក្រោយ)'}, firstPh:{en:'Buy paint',km:'ទិញថ្នាំលាប'}, addP:{en:'Add the project',km:'បន្ថែមគម្រោង'}, addR:{en:'🪨 Add the rock',km:'🪨 បន្ថែមថ្មធំ'}, addL:{en:'Add the list',km:'បន្ថែមបញ្ជី'}, shareQ:{en:'Share it with someone? (you can leave this empty)',km:'ចែករំលែកជាមួយអ្នកណា? (ទុកទទេក៏បាន)'}, shareOn:{en:'👥 You can all add, tick and give each other tasks in it. Nobody else sees it.',km:'👥 អ្នកទាំងអស់គ្នាអាចបន្ថែម គូស និងឲ្យកិច្ចការគ្នា។ អ្នកផ្សេងមិនឃើញទេ។'}, shareNo:{en:'🔒 Only you see it.',km:'🔒 មានតែអ្នកឃើញ។'}, pAdded:{en:'Project added.',km:'បានបន្ថែមគម្រោង។'}, rAdded:{en:'Rock added. Leadership can see it now.',km:'បានបន្ថែមថ្មធំ។ ក្រុមដឹកនាំអាចឃើញឥឡូវ។'}, rAddedMe:{en:'Rock added.',km:'បានបន្ថែមថ្មធំ។'}, lAdded:{en:'List added.',km:'បានបន្ថែមបញ្ជី។'},
  when:{en:'When',km:'ពេលណា'}, finBy:{en:'Finish by',km:'បញ្ចប់មុន'}, noDate:{en:'No day',km:'គ្មានថ្ងៃ'}, kindQ:{en:'What is it?',km:'វាជាអ្វី?'}, whoLeads:{en:'Who leads it?',km:'អ្នកណាដឹកនាំ?'}, notesQ:{en:'Notes',km:'កំណត់ចំណាំ'}, rockDay:{en:'A rock is finished by the end of {m}.',km:'ថ្មធំត្រូវរួចមុនចុង{m}។'}, movedT:{en:'Moved. Its tasks went with it.',km:'បានប្ដូរ។ កិច្ចការរបស់វាទៅជាមួយ។'}, delLQ:{en:'Delete the list “{t}” and every task in it?',km:'លុបបញ្ជី «{t}» និងកិច្ចការទាំងអស់ក្នុងនោះ?'},
  prUrgent:{en:'Urgent',km:'បន្ទាន់'}, prUrgentS:{en:'Do this one first.',km:'ធ្វើវាមុនគេ។'}, prSoon:{en:'Soon',km:'ឆាប់ៗ'}, prSoonS:{en:'After the important ones.',km:'បន្ទាប់ពីអ្វីសំខាន់ៗ។'},
  mkProj:{en:'📁 Make it a project',km:'📁 ធ្វើជាគម្រោង'}, mkRock:{en:'🪨 Make it a rock',km:'🪨 ធ្វើជាថ្មធំ'}, mkProjD:{en:'📁 Now a project',km:'📁 ឥឡូវជាគម្រោង'}, mkRockD:{en:'🪨 Now a rock',km:'🪨 ឥឡូវជាថ្មធំ'}
};
function gd_(k, p){ var x=GD_TX[k], s=x ? (LANG==='km' ? x.km : x.en) : k; if(p) Object.keys(p).forEach(function(a){ s=s.split('{'+a+'}').join(p[a]); }); return s; }
var GD_ROCKS=4, GD_VIEWS=['inbox','projects','issues'];
function gdBeta_(){ return typeof featureOn_==='function' && typeof BETA_C!=='undefined' && !!BETA_C.gptodo && featureOn_('gptodo') && typeof pjOn_==='function' && pjOn_(); }
/* Opened to everyone this is GP Tasks, with no way back on the page (Dec 2026, Uriah: "don't give the option to go back just push the new one").
   Andrew's four tabs are the Beta page's own Open, for admins with the Beta view on ('4' on the phone; an older '0' no longer counts). */
function gdOpen_(){ return !!((S.beta||{}).open||{}).gptodo; }
function gdOn_(){ if(!gdBeta_()) return false; var w=lsGet('gp-gd'); return gdOpen_() ? !(w==='4' && typeof g4Beta_==='function' && g4Beta_()) : w==='1'; }
function gdSet_(on){ lsSet('gp-gd', on ? '1' : '4'); S.gptOpen=null; S.gptPageScope=null; S.view='tasks'; S.wk=''; gdT_().sheet=null; }
function gdT_(){ return S.gd || (S.gd={ v:'inbox', iv:'today', at:'', look:lsGet('gp-gd-look2')||'board', kt:'team', show:'in', pf:'', team:'mine', exp:{}, sheet:null, dn:'', face:'' }); }
/* the pages this stands in for; a ministry's own tasks page is left alone */
function gdTakes_(){ return gdOn_() && (S.view==='gp4' || S.view==='projects' || (S.view==='tasks' && !S.gptPageScope)); }
function gdEnter_(){   // whatever opened the page, in this one's terms
  var T=gdT_(), P=pjT_(), G=S.view==='gp4' && typeof g4T_==='function' ? g4T_() : null, k='';
  if(G){ T.v='projects'; if(G.open) k=G.open.k+'|'+G.open.id; G.open=null; }
  else if(S.view==='projects'){ T.v=P.part==='issues' ? 'issues' : 'projects'; if(P.sheet && P.sheet.k!=='task') k=P.sheet.k+'|'+P.sheet.id; else if(P.sheet) S.gptOpen=P.sheet.id; else if(S.wk && S.wk!=='all') k=S.wk; T.at=''; P.sheet=null; S.wk=''; }
  if(k){ T.v='projects'; T.at=k; }
  if(S.gptOpen && S.gpt){ if(gdTask_(S.gptOpen)) T.sheet={ k:'task', id:S.gptOpen }; S.gptOpen=null; }
  if(S.pjHw){ S.gptHw=false; } S.view='tasks'; S.gptScope=null;
}
function gdGo_(v, at){ var T=gdT_(), k=ppickSplit_(at||''), y;
  if(v==='today' || v==='upcoming' || k[0]==='in' || k[0]==='given'){ T.iv=k[0]==='given' ? 'given' : v==='upcoming' ? 'week' : 'today'; v='inbox'; at=''; }   // what Today, Upcoming, the Inbox and Given to others were before
  if(at){ y=k[0]==='rock' ? rkFind_(k[1]) : k[0]==='project' ? gdProj_(k[1]) : gptListById_(k[1]); if(y) T.kt=(k[0]==='list' ? y.scope==='personal' : gdOwn_(y)) ? 'own' : 'team'; }
  if(v==='projects' && typeof lkHere_==='function' && lkHere_()){ T.v=v; T.at=at||''; T.sheet=null; T.face=''; lkT_().open=!!at; render(); return; }   // on leadership's board one opens, and closes, in its place
  if(v==='projects' && typeof clbHere_==='function' && clbHere_()){ T.v=v; T.at=''; T.sheet=null; T.face=''; clbT_().at=at||''; render(); window.scrollTo(0,0); return; }   // … and on Campus Collab (100-collab.js)
  if(v==='projects' && typeof mpHere_==='function' && mpHere_()) return mpGo_(at||'');   // … and on a ministry's page (97-minproj.js)
  T.v=v; T.at=at||''; T.sheet=null; T.dn=''; T.face=''; S.view='tasks'; S.gptPageScope=null; S.wk=''; render(); window.scrollTo(0,0); }

/* ---------- what there is ---------- */
function gdTask_(id){ return ((S.gpt||{}).tasks||[]).filter(function(x){ return x.id===id; })[0] || null; }
function gdLive_(){ return ((S.gpt||{}).tasks||[]).filter(function(x){ return x.status!=='request' && x.status!=='declined'; }); }
function gdInbox_(x){ var a=x.assignees||[], m=gptMain_(); return a.indexOf(S.me.id)>-1 || (!a.length && !!m && x.listId===m.id); }
/* mine to do: given to me, in my Inbox, or with nobody on it in any list of my own (the steps for learning the app are one: they never came up under Today) */
function gdMine_(x){ var L; return gdInbox_(x) || (!(x.assignees||[]).length && !!(L=gptListById_(x.listId)) && L.scope==='personal' && L.ownerId===S.me.id); }
function gdProj_(id){ return ((pjT_().d||{}).projects||[]).filter(function(p){ return p.id===id && !p.lead; })[0] || null; }
/* where a task belongs, when I can open it: {k, id, title} */
function gdHome_(x){ var y; if(x.projId && (y=gdProj_(x.projId))) return { k:'project', id:y.id, title:y.title, sample:y.sample }; if(x.rockId && (y=rkFind_(x.rockId))) return { k:'rock', id:y.id, title:y.title }; return null; }
function gdHomeName_(x){ var h=gdHome_(x); if(h) return h; var L=(S.gpt||{}).links||{}, P=x.projId && (L.proj||{})[x.projId], R=x.rockId && (L.rock||{})[x.rockId]; return P ? { k:'project', title:P.title } : R ? { k:'rock', title:R.title } : null; }
function gdSort_(a){ return a.slice().sort(function(x, y){ return (x.pri||4)-(y.pri||4) || ((x.due||'9')+(x.time||'')).localeCompare((y.due||'9')+(y.time||'')) || (x.order||0)-(y.order||0); }); }
function gdIn_(key){   // the tasks of one column
  var p=ppickSplit_(key), all=gdLive_();
  if(p[0]==='project') return all.filter(function(x){ return x.projId===p[1]; });
  if(p[0]==='rock') return all.filter(function(x){ return x.rockId===p[1]; });
  if(p[0]==='given') return all.filter(function(x){ var a=x.assignees||[]; return !x.done && x.by===S.me.id && a.length && a.indexOf(S.me.id)===-1; });
  if(p[0]==='list') return all.filter(function(x){ return x.listId===p[1] && !x.projId && !x.rockId; });
  return all.filter(function(x){ return gdInbox_(x) && !gdHome_(x); });
}
function gdRocks_(which){ var Q=rkQ_(which), T=gdT_(); return rocksAll_().filter(function(r){ return ((r.year===Q.year && r.q===Q.q) || (which!=='next' && rkPrevOpen_(r))) && pjShown_(pjRockItem_(r), T.team); }).sort(function(a, b){ return (a.status==='done')-(b.status==='done') || (a.owner===S.me.id?0:1)-(b.owner===S.me.id?0:1) || String(a.title).localeCompare(b.title); }); }
function gdProjs_(){ var T=gdT_(); return ((pjT_().d||{}).projects||[]).filter(function(p){ return !p.lead && pjShown_(pjProjItem_(p), T.team); }).sort(function(a, b){ return (a.owner===S.me.id?0:1)-(b.owner===S.me.id?0:1) || String(a.title).localeCompare(b.title); }); }
function gdPri_(p){ return GD_PRI[p.pri] ? p.pri : 'normal'; }
function gdLists_(){ return gdMyLists_().concat(gptLists_(null).filter(function(L){ return L.scope!=='personal' && L.mine; })); }
function gdProg_(k, id){ var g=typeof g4Prog_==='function' ? g4Prog_(k, id) : { n:0, done:0, pct:0 }; return g; }
/* the row of columns: [{key, title, sub, pct, k}] */
function gdCols_(){
  var C=[{ key:'in|', k:'in', title:gd_('inbox') }], act=function(p){ return p.status!=='done'; }, P=gdProjs_().filter(act), rk=function(r){ return { key:'rock|'+r.id, k:'rock', title:r.title }; };
  gdRocks_('now').filter(function(r){ return r.status!=='done'; }).forEach(function(r){ C.push(rk(r)); }); gdRocks_('next').forEach(function(r){ C.push(rk(r)); });
  P.sort(function(a, b){ return gdPn_(a)-gdPn_(b); }).forEach(function(p){ C.push({ key:'project|'+p.id, k:'project', title:p.title }); });
  gdLists_().forEach(function(L){ C.push({ key:'list|'+L.id, k:'list', title:L.scope==='personal' ? gdPic_('list', L)+' '+gptTitle_(L) : '📌 '+gd_('otherT',{ name:L.dept===BL_DEPT ? pj_('lead') : gptTitle_(L) }) }); });
  return C;
}
function gdListOf_(key){   // the GP Tasks list a column's tasks live in, when it is on the phone
  var p=ppickSplit_(key||''), y=p[0]==='project' ? gdProj_(p[1]) : p[0]==='rock' ? rkFind_(p[1]) : null, m=gptMain_(); if(p[0]==='list') return gptListById_(p[1]);
  if(!y || y.dept===ME_ROCK) return m;
  if(y.campus===GP_ROCK.campus) return ((S.gpt||{}).lists||[]).filter(function(L){ return L.campus===y.campus && !L.onlyAssigned; })[0] || { id:'', campus:y.campus, scope:'dept', dept:y.dept, ministry:'', title:clb_('t') };
  return ((S.gpt||{}).lists||[]).filter(function(L){ return L.campus===y.campus && L.dept===y.dept && (y.ministry && y.dept!==BL_DEPT ? L.scope==='ministry' && L.ministry===y.ministry : L.scope==='dept'); })[0] || null;
}
function gdTeamCol_(key){ var p=ppickSplit_(key||''), y=p[0]==='project' ? gdProj_(p[1]) : p[0]==='rock' ? rkFind_(p[1]) : null; return p[0]==='list' || !!(y && y.dept!==ME_ROCK); }

/* ---------- small pieces ---------- */
function gdPriDots_(v, attr){ return '<div class="gdF"><span>'+esc(gd_('prio'))+'</span><div class="gdDots" role="radiogroup" aria-label="'+esc(gd_('prio'))+'">'+[1,2,3,4].map(function(n){ var on=(v||4)===n; return '<button class="gdDot p'+n+(on?' on':'')+'" data-gda="'+attr+'" data-gdi="'+n+'" role="radio" aria-checked="'+on+'"><i aria-hidden="true"></i>'+esc(gd_('p'+n))+'</button>'; }).join('')+'</div></div>'; }
/* how important a project is — Rock, High, Normal, Later — is inside Edit, the same way a task has it (Dec 2026, Uriah: "edit the project and then
   change the rock priority inside, the same way tasks are"), never on the project's own page */
var GD_KR=/^\s*[•*-]\s+\S/;
function gdProjDots_(cur, key, can){ return '<div class="gdF"><span>'+esc(gd_('prio'))+'</span><div class="gdDots gdPD" role="radiogroup" aria-label="'+esc(gd_('prQ'))+'">'+[1,2,3,4].map(function(n){ var v=GD_PRIK[n], on=cur===v; return '<button class="gdDot p'+n+(on?' on':'')+'" data-gda="setpr" data-gdkey="'+esc(key)+'" data-gdv="'+v+'" role="radio" aria-checked="'+on+'"'+(can?'':' disabled')+'><i aria-hidden="true"></i>'+esc(gd_('p'+n))+'</button>'; }).join('')+'</div></div>'; }
/* a day: Today · Tomorrow · In a week · 📅 any day and time · No day. act + 'day' | 'more' are the taps, the boxes are the caller's */
function gdWhen_(label, q, act, more, boxes){
  var std=[gdDay_(0), gdDay_(1), gdDay_(7)], odd=!!q.due && (std.indexOf(q.due)===-1 || !!q.time);
  return '<div class="gdF"><span>'+esc(label)+'</span><div class="gdActs gdQd">'+[[0,'today'],[1,'tomorrow'],[2,'nextWk']].map(function(d){ var on=q.due===std[d[0]] && !q.time; return '<button class="gdPill'+(on?' on':'')+'" data-gda="'+act+'day" data-gdv="'+std[d[0]]+'" aria-pressed="'+on+'">'+esc(gd_(d[1]))+'</button>'; }).join('')+
    '<button class="gdPill'+(odd?' on':'')+'" data-gda="'+act+'more" aria-expanded="'+!!more+'">📅 '+esc(odd ? gptWhen_(q) : gd_('pickDay'))+'</button>'+(q.due ? '<button class="gdPill" data-gda="'+act+'day" data-gdv="">'+esc(gd_('noDate'))+'</button>' : '')+'</div></div>'+
    '<div class="gdFs"'+(more?'':' hidden')+'><label class="gdF"><span>'+esc(gd_('day'))+'</span><input type="date" '+boxes[0]+' value="'+esc(q.due||'')+'"></label><label class="gdF"><span>'+esc(gd_('time'))+'</span><input type="time" '+boxes[1]+' value="'+esc(q.time||'')+'"></label></div>'; }
/* what a task is part of, in small words: its rock, project, my list, or the team's other tasks */
function gdChip_(x){ var hm=gdHomeName_(x), L; if(hm) return '<span class="gdLk '+hm.k+'">'+(hm.k==='rock' ? '🪨 ' : '📁 ')+esc(hm.title)+'</span>'+gdSmp_(hm); L=gptListById_(x.listId); if(!L || gptIsMain_(L)) return ''; return '<span class="gdLk list">'+(L.onlyAssigned && L.scope==='personal' ? '' : gdPic_('list', L)+' ')+esc(gptChipName_(L))+'</span>'; }
var GD_STAR='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M12 3.6l2.6 5.3 5.8.8-4.2 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8L3.6 9.7l5.8-.8z"/></svg>';
function gdTop_(){ var r=goalsForWeek(thisWeek()); return ((r && r.items)||[]).filter(function(i){ return i && i.text; }); }
function gdTopHas_(ref){ return gdTop_().some(function(i){ return i.ref===ref; }); }
function gdStarHtml_(ref){ var on=gdTopHas_(ref); return '<button class="gdStar'+(on?' on':'')+'" data-gda="star" data-gdref="'+esc(ref)+'" aria-pressed="'+on+'" aria-label="'+esc(gd_(on ? 'topRm' : 'topAdd'))+'">'+GD_STAR+'</button>'; }
function gdFaces_(ids){ return ids.length ? '<span class="gdFaces">'+ids.slice(0, 3).map(function(id){ return avatarHtml(gptPerson_(id), 'gdFace'); }).join('')+(ids.length>3 ? '<small>+'+(ids.length-3)+'</small>' : '')+'</span>' : ''; }
function gdBar_(pct){ return '<span class="gdBar"><i style="width:'+Math.max(0, Math.min(100, pct||0))+'%"></i></span>'; }
function gdCheck_(x){ return '<button class="gdCk'+(x.done?' on':'')+'" data-gda="tick" data-gdid="'+esc(x.id)+'" data-gptdone="'+esc(x.id)+'" role="checkbox" aria-checked="'+!!x.done+'" aria-label="'+esc(x.title)+'"></button>'; }
function gdRow_(x, o){ o=o||{};
  var a=x.assignees||[], sub=x.subs||[], late=gptOverdue_(x), m=[], others=a.filter(function(id){ return id!==S.me.id; }), c=o.np ? '' : gdChip_(x);
  if(x.due && !o.nd) m.push('<span class="'+(late?'late':'')+'">'+esc(gptWhen_(x))+'</span>'); else if(x.due && x.time) m.push('<span>'+esc(calTime_(x.time))+'</span>');
  if(x.stage==='stuck' && !x.done) m.push('<span class="late">⚠️ '+esc(gd_('isStuck'))+'</span>');
  if(sub.length) m.push('<span>'+sub.filter(function(s){ return s.done; }).length+'/'+sub.length+' '+esc(gd_('steps').toLowerCase())+'</span>');
  var cn=typeof chtCount_==='function' ? chtCount_(x.id) : 0; if(cn) m.push('<span class="gdCmN" aria-label="'+esc(cht_('nAll',{ n:cn }))+'">💬 '+cn+'</span>');
  if(c) m.push(c);
  return '<div class="gdTask p'+(x.pri||4)+(x.done?' dn':'')+'" data-gdrow="'+esc(x.id)+'">'+gdCheck_(x)+'<button class="gdB" data-gda="open" data-gdid="'+esc(x.id)+'"><span class="gdT">'+esc(x.title)+'</span>'+(m.length ? '<span class="gdMeta">'+m.join('')+'</span>' : '')+'</button>'+
    (others.length ? gdFaces_(a)+(a.length===1 ? '<b class="gdFn">'+esc(firstName_(gptPerson_(a[0]).name))+'</b>' : '') : '')+(o.np && x.learn && !x.done ? learnBtnHtml_(x) : gdStarHtml_('task|'+x.id))+'</div>';
}
function gdAddRow_(key, label){ return '<button class="gdAdd" data-gda="quick" data-gdkey="'+esc(key||'')+'"><b aria-hidden="true">+</b>'+esc(label||gd_('addT'))+'</button>'; }
/* on a project's own page the next task is typed straight in: Enter adds it and the box waits for the one after */
function gdAddIn_(key){ return '<div class="gdAddIn"><b aria-hidden="true">+</b><input type="text" id="gdAddIn" maxlength="200" autocomplete="off" enterkeyhint="done" data-gdkey="'+esc(key)+'" placeholder="'+esc(gd_('addIn'))+'" aria-label="'+esc(gd_('addT'))+'" value="'+esc((gdT_().line||{})[key]||'')+'"><button class="gdPill" data-gda="linego">'+esc(gd_('addBtn'))+'</button></div>'; }
function gdHead_(t1, right, cls){ return '<div class="gdSec'+(cls?' '+cls:'')+'"><span>'+esc(t1)+'</span>'+(right||'')+'</div>'; }

/* ---------- the page (29 Dec 2026, Andrew, from the mock-up he worked through) ----------
   Inbox · Projects · Issues, in plain words. Inbox is what has my name on it — Today | This week | Given to others — with my top 3, what is late,
   and what has no day yet. Projects is Team | Mine: my teams' rocks and projects, or my own lists (🔒 mine alone, 👥 shared), private projects and
   the guide. Board (a column each, swiped, the default) | List (one line each that drops down) | Kanban (Campus Leadership and admins). What to
   show is one button: the ones I'm in (the default), all, one team, a priority. */
var GD_PRI={ urgent:1, high:2, soon:3 }, GD_PRIK=['', 'urgent', 'high', 'soon', 'normal'], GD_DC={ 'Campus Leadership':'cl', 'Leadership Development':'ld', 'Youth Education':'ye', 'Community Service':'cs', 'Skills Training':'st' };
function gdPn_(p){ return GD_PRI[p && p.pri]||4; }
/* mine to move, delete and share: my team's, or my own private one; someone only added to it works in it */
function gdBoss_(y){ if(!y) return false; if(gdOwn_(y)) return y.owner===S.me.id; return y.owner===S.me.id || pjLeads_() || (y.campus===GP_ROCK.campus ? clbIn_() : y.campus===S.me.campus && pjOwn_().indexOf(y.dept+'|'+(y.ministry||''))>-1); }
function gdOwn_(y){ return !!y && y.dept===ME_ROCK; }
function gdDc_(k, y){ return 'gdD-'+(k==='list' ? (y.scope!=='personal' ? GD_DC[y.dept]||'cl' : (y.members||[]).length ? 'sh' : 'me') : gdOwn_(y) ? 'me' : GD_DC[y.dept]||'cl'); }
function gdPic_(k, y){ return k==='rock' ? '🪨' : k==='list' ? (y.scope!=='personal' ? '📌' : (y.members||[]).length ? '👥' : '🔒') : gdOwn_(y) ? ((y.people||[]).length ? '👥' : '🔒') : '📁'; }
function gdSmp_(y){ return y && y.sample ? '<span class="gdTag smp">'+esc(gd_('smp'))+'</span>' : ''; }   // one of the practice projects (30 Dec 2026, Andrew: "make sure that it shows it's a sample")
function gdTag_(k, y){ var n=k==='project' ? gdPn_(y) : 4; return gdSmp_(y)+(gdSmp_(y) && n<4 ? ' ' : '')+(n<4 ? '<span class="gdTag p'+n+'">'+esc(gd_('p'+n))+'</span>' : ''); }
function gdHasMe_(k, y){ return y.owner===S.me.id || pjIn_(y) || gdIn_(k+'|'+y.id).some(function(x){ return !x.done && (x.assignees||[]).indexOf(S.me.id)>-1; }); }
function gdHere_(y){ return y.campus===S.me.campus || (y.campus===GP_ROCK.campus && clbIn_()) || pjIn_(y) || y.owner===S.me.id; }
function gdPfOk_(k, y){ var f=gdT_().pf; return !f || (f==='r' ? k==='rock' : k==='project' && String(gdPn_(y))===f); }
function gdScope_(k, y){ var T=gdT_(), s=T.show||'in'; if(gdOwn_(y) || !gdPfOk_(k, y)) return false; if(s==='in') return gdHere_(y) && gdHasMe_(k, y); if(s==='all') return pjLeads_() ? gdHere_(y) : pjShown_(y, 'mine'); return pjKey_(y)===s; }
function gdRocksOf_(which){ var Q=rkQ_(which); return rocksAll_().filter(function(r){ return (r.year===Q.year && r.q===Q.q) || (which!=='next' && rkPrevOpen_(r)); }); }
function gdFin_(k, y){ return y.status==='done'; }
/* what the page shows, in order: rocks (this quarter's, then next's), then projects by priority. [{k, y, key, next}] */
function gdItems_(done){
  var T=gdT_(), own=T.kt==='own', out=[], add=function(k, y, nx){ if(gdFin_(k, y)===!!done) out.push({ k:k, y:y, key:k+'|'+y.id, next:nx }); }, by=function(a, b){ return (a.owner===S.me.id?0:1)-(b.owner===S.me.id?0:1) || String(a.title).localeCompare(b.title); };
  ['now','next'].forEach(function(w){ gdRocksOf_(w).filter(function(r){ return own ? gdOwn_(r) && (r.owner===S.me.id || pjIn_(r)) : gdScope_('rock', r); }).sort(by).forEach(function(r){ add('rock', r, w==='next'); }); });
  ((pjT_().d||{}).projects||[]).filter(function(p){ return !p.lead && (own ? gdOwn_(p) : gdScope_('project', p)); }).sort(function(a, b){ return gdPn_(a)-gdPn_(b) || by(a, b); }).forEach(function(p){ add('project', p); });
  if(own && !done) gdMyLists_().forEach(function(L){ out.push({ k:'list', y:L, key:'list|'+L.id }); });
  return out;
}
/* my own lists and the ones shared with me, the Inbox aside; one whose every task sits in a project or rock is not a list of its own */
function gdMyLists_(){ return gptLists_(null).filter(function(L){ if(L.scope!=='personal' || gptIsMain_(L)) return false; var all=gdLive_().filter(function(x){ return x.listId===L.id; }); return !all.length || all.some(function(x){ return !gdHome_(x); }); }).sort(function(a, b){ return ((a.members||[]).length?1:0)-((b.members||[]).length?1:0); }); }
/* a team's tasks that are in no project yet */
function gdLoose_(){ var T=gdT_(), s=T.show||'in'; if(T.kt==='own' || T.pf) return []; var all=((S.gpt||{}).lists||[]).filter(function(L){ return !L.onlyAssigned && L.scope!=='personal'; });
  return (s==='in' || s==='all' ? all.filter(function(L){ return L.mine && L.campus===S.me.campus; }) : all.filter(function(L){ return L.campus+'|'+L.dept+'|'+(L.ministry||'')===s; })).filter(function(L){ return gdIn_('list|'+L.id).some(function(x){ return !x.done; }); }); }
function gdGuide_(){ return typeof guOn_==='function' && guOn_() && typeof guNext_==='function' && !!guNext_(); }

function gdSegHtml_(on){
  var T=gdT_(), late=S.gpt ? gdLive_().filter(function(x){ return !x.done && !x.learn && x.due && x.due<=todayStr() && gdMine_(x); }).length : 0, cur=on==='calendar' ? '' : T.v;
  return '<div class="gdTabs" id="gdTabs" role="tablist">'+GD_VIEWS.map(function(v){ var n=v==='inbox' ? late+gptInvites_().length : v==='issues' && pjT_().d ? gdIssues_().length : 0; return '<button role="tab" class="'+(cur===v?'on':'')+'" aria-selected="'+(cur===v)+'" data-gda="tab" data-gdv="'+v+'">'+esc(gd_(v))+(n ? '<i>'+n+'</i>' : '')+'</button>'; }).join('')+'</div>';
}
function gdTryHtml_(){ return gdBeta_() && !gdOn_() ? '<button class="gdTry" data-gda="try">'+esc(gd_(gdOpen_() ? 'tryBack' : 'tryNew'))+'</button>' : ''; }
function gdPlus_(){   // ＋ adds what this page is about
  var T=gdT_(), k=T.v==='issues' ? ['newi','issue',''] : T.v==='projects' && !T.at ? ['newp', T.kt==='own' ? 'listK' : 'project', ''] : ['quick','task', T.v==='projects' ? T.at : ''];
  return '<button class="gtFab gdFab" id="gdPlus" data-gda="'+k[0]+'" data-gdkey="'+esc(k[2])+'"><b aria-hidden="true">＋</b>'+esc(gd_(k[1]))+'</button>'; }
/* mine first, my team's one tap away (Uriah, Dec 2026: "I don't love it when they come up on my page … just because it's on leadership team?"): the
   page opens on the ones I'm in, and this line under them shows the rest */
function gdTheirsHtml_(n){ var T=gdT_(), was=T.show, m; if(T.kt==='own' || T.pf || (was && was!=='in') || !n) return ''; T.show='all'; m=gdItems_().length-n; T.show=was; return m>0 ? '<button class="gdSec gdFold" id="gdTheirs" data-gda="show" data-gdv="all"><span>▸ '+esc(gd_('theirs',{ n:m }))+'</span></button>' : ''; }
/* the practice projects (api.js adminSampleProjects) carry a Khmer title: read in the reader's language, until somebody words it themselves */
function gdKm_(){ var km=LANG==='km', set=function(x, k, v){ var e='en_'+k; if(x[e]===undefined) x[e]=x[k]; x[k]=km && v ? v : x[e]; };
  ((S.gpt||{}).tasks||[]).forEach(function(x){ if(x.km) set(x, 'title', x.km); }); ((pjT_().d||{}).projects||[]).forEach(function(p){ if(p.km){ set(p, 'title', p.km.title); set(p, 'note', p.km.note); } }); }
function gdPageHtml_(){
  if(S.mp && S.mp.at){ if(gdT_().at===S.mp.at) gdT_().at=''; S.mp.at=''; }   // what was open on a ministry's page stays there
  gdEnter_(); gdKm_(); var T=gdT_(); if(GD_VIEWS.indexOf(T.v)===-1) T.v='inbox';
  var h='<div class="gdTopBar"><button class="linkbtn" data-gda="home" style="text-align:left;text-decoration:none;padding-left:0">← '+esc(gd_('home'))+'</button></div>'+gdSegHtml_();
  pjNeed_(); if(!S.gpt && !S.gptLoading && !S.gptErr) setTimeout(function(){ if(!S.gpt && !S.gptLoading) gptLoad_(); }, 0);
  if(!S.gpt || !pjT_().d) return h+'<div class="card"><p class="sub" style="margin:0">'+esc(S.gptErr || pjT_().err ? gd_('failed') : gd_('loading'))+'</p></div>';
  if(S.gptOpen){ if(gdTask_(S.gptOpen)) T.sheet={ k:'task', id:S.gptOpen }; S.gptOpen=null; }
  h+='<div id="gdPage" data-gdv="'+T.v+'" data-gdat="'+esc(T.v==='projects' ? T.at : '')+'">'+(T.v==='projects' ? (T.at ? gdOneHtml_(T.at) : gdProjHtml_()) : T.v==='issues' ? gdIssHtml_() : gdInboxHtml_())+'</div>';
  if(!T.sheet && !(T.v==='projects' && T.at)) h+=gdPlus_();   // a project's own page has its box at the top: the round button lay over it
  return (_gdLast=h+gdSheetHtml_());
}
var _gdLast='';
/* A save's answer draws again only what is different (Dec 2026, Uriah: "in the details of the tasks, it wobbles"): nothing at all when the page
   already says it — it was painted at the tap — and never the box someone is typing in, whose keyboard would drop. */
function gdAgain_(){
  var was=_gdLast, el=document.activeElement, page=document.getElementById('gdPage'), n; if(S.view!=='tasks' || !gdOn_() || !page || !was) return render();
  n=gdPageHtml_(); if(n===was) return;
  var inP=el && el.id==='gdAddIn', inS=el && /^(INPUT|TEXTAREA)$/.test(el.tagName) && el.type!=='checkbox' && el.closest('#gdSheet'); if(!inP && !(inS && gdT_().sheet)) return render();
  var tmp=document.createElement('div'); tmp.innerHTML=n;
  (inP ? ['gdOneTop','gdTasks','gdOneEnd'] : ['gdPage']).forEach(function(id){ var a=document.getElementById(id), b=tmp.querySelector('#'+id); if(a && b && a.innerHTML!==b.innerHTML) a.innerHTML=b.innerHTML; }); bindGd_(); }

function gdTop3Html_(){
  var it=gdTop_(), n=it.length, h='<section class="gdTop3" id="gdTop3"><h3>'+esc(gd_('top'))+' <span>'+esc(gd_('topN',{ n:n }))+'</span></h3>';
  for(var i=0;i<it.length;i++){ var g=it[i];
    var p=ppickSplit_(g.ref||''), x=p[0]==='task' ? gdTask_(p[1]) : null, y=p[0]==='project' ? gdProj_(p[1]) : p[0]==='rock' ? rkFind_(p[1]) : null, dn=x ? x.done : goalItemPct(g)>=100, G=y ? gdProg_(p[0], y.id) : null;
    var hm=x && gdHomeName_(x), sub=x ? [gptWhen_(x), hm ? (hm.k==='rock' ? '🪨 ' : '📁 ')+hm.title : ''].filter(Boolean).join(' · ') || gd_('task') : y ? gd_(p[0])+(G.n ? ' · '+gd_('dOfN',{ d:G.done, n:G.n }) : '') : gd_('own');
    h+='<div class="gdT3'+(dn?' dn':'')+'" data-gdt3="'+i+'">'+(x ? '<span class="gdCkW p'+(x.pri||4)+'">'+gdCheck_(x)+'</span>' : '<button class="gdCk'+(dn?' on':'')+'" data-gda="t3tick" data-gdi="'+i+'" role="checkbox" aria-checked="'+dn+'" aria-label="'+esc(gd_('partDone'))+'"></button>')+
      '<button class="b" data-gda="'+(x ? 'open' : y ? 'go' : 'none')+'" data-gdid="'+esc(x ? x.id : '')+'" data-gdkey="'+esc(y ? g.ref : '')+'"><b>'+(y && p[0]==='rock' ? '🪨 ' : '')+esc(x ? x.title : y ? y.title : g.text)+'</b><small>'+esc(sub)+'</small></button>'+(g.ref ? gdStarHtml_(g.ref) : '')+'</div>'; }
  for(i=n;i<3;i++) h+='<button class="gdT3 empty" data-gda="pick3"><span class="gdCk" aria-hidden="true"></span><span class="b">'+esc(gd_('choose'))+'</span></button>';
  /* someone asks me to put their task in: full weeks are mine to sort out */
  gdLive_().filter(function(z){ var q=(z.nudge||{})[S.me.id]; return !z.done && q && q.ask && !gdTopHas_('task|'+z.id); }).slice(0, 3).forEach(function(z){
    h+='<div class="gdAsk" data-gdask="'+esc(z.id)+'"><p>'+esc(gd_('asksTop',{ name:firstName_(gptPerson_(z.nudge[S.me.id].by).name), t:z.title }))+'</p><button class="gdPill pri" data-gda="star" data-gdref="task|'+esc(z.id)+'">'+esc(gd_('putIn3'))+'</button><button class="gdPill" data-gda="askno" data-gdid="'+esc(z.id)+'">'+esc(gd_('notWk'))+'</button></div>'; });
  return h+'</section>';
}
function gdGave_(){ return gdLive_().filter(function(x){ var a=x.assignees||[]; return x.by===S.me.id && a.length && a.indexOf(S.me.id)===-1; }); }
function gdLongDay_(iso){ return iso===gdDay_(0) ? gd_('today') : iso===gdDay_(1) ? gd_('tomorrow') : new Date(iso+'T12:00:00').toLocaleDateString(LANG==='km'?'km-KH':'en-GB', { weekday:'long', day:'numeric', month:'short' }); }
function gdInboxHtml_(){
  var T=gdT_(), td=todayStr(), my=gdLive_().filter(gdMine_), lr=typeof learnTasks_==='function' ? learnTasks_().filter(function(x){ return !x.done && x.due<=td; }).slice(0, 3) : [];   // the next three steps of learning the app, never a pile of late ones
  var open=my.filter(function(x){ return !x.done && !x.learn; }), late=gdSort_(open.filter(function(x){ return x.due && x.due<td; })), now=gdSort_(open.filter(function(x){ return x.due===td; })).concat(lr), end=gdDay_(6);
  var wk=open.filter(function(x){ return x.due>td && x.due<=end; }), after=gdSort_(open.filter(function(x){ return x.due>end; })), none=open.filter(function(x){ return !x.due; }), dn=my.filter(function(x){ return x.done && String(x.doneAt||'')>new Date(Date.now()-7*864e5).toISOString(); }).sort(function(a, b){ return String(b.doneAt).localeCompare(String(a.doneAt)); });
  var gv=gdGave_().filter(function(x){ return !x.done; }), iv=T.iv||'today', row=function(x){ return gdRow_(x); }, rowD=function(x){ return gdRow_(x, { nd:true }); };
  var h='<div class="gdSeg gdIv" role="group" id="gdIv">'+[['today',late.length+now.length],['week',late.length+now.length+wk.length],['given',gv.length]].map(function(v){ return '<button class="'+(iv===v[0]?'on':'')+'" data-gda="iv" data-gdv="'+v[0]+'" aria-pressed="'+(iv===v[0])+'">'+esc(gd_(v[0]==='week' ? 'week' : v[0]))+(v[1] ? ' · '+v[1] : '')+'</button>'; }).join('')+'</div>';
  if(iv==='given') return h+gdGivenHtml_(gv);
  h+=gptInvitesHtml_();
  h+=gdTop3Html_()+(gdGuide_() ? guInboxHtml_() : '');   // learning the app, right under my top 3 (95-guide.js)
  var req=((S.gpt||{}).tasks||[]).filter(function(x){ var L=gptListById_(x.listId); return x.status==='request' && x.by!==S.me.id && L && L.mine; });
  if(req.length) h+='<div class="gdCard"><div class="gdDayH">'+esc(gd_('asked'))+'</div>'+req.map(function(x){ return '<div class="gdIss"><b>'+esc(x.title)+'</b><small>'+esc(gd_('by',{ name:(x.from && x.from.label) || firstName_(gptPerson_(x.by).name) }))+'</small><div class="gdActs"><button class="gdPill pri" data-gda="req" data-gdid="'+esc(x.id)+'" data-gdv="1">'+esc(gd_('accept'))+'</button><button class="gdPill" data-gda="req" data-gdid="'+esc(x.id)+'" data-gdv="">'+esc(gd_('decline'))+'</button></div></div>'; }).join('')+'</div>';
  h+='<div class="gdCard" id="gdDays">';
  if(late.length) h+='<div class="gdDayH late"><span>'+esc(gd_('late'))+'</span><button class="linkbtn inline" data-gda="resched">'+esc(gd_('toToday'))+'</button></div>'+late.map(row).join('');
  h+='<div class="gdDayH">'+esc(gd_('today'))+'</div>'+(now.map(rowD).join('') || '<p class="gdNone">'+esc(gd_('noneToday'))+'</p>');
  if(iv==='today'){ if(wk.length) h+='<button class="gdPill gdMoreWk" data-gda="iv" data-gdv="week">'+esc(gd_('moreWk',{ n:wk.length }))+' ›</button>'; }
  else for(var i=1;i<7;i++){ var d=gdDay_(i), l=gdSort_(wk.filter(function(x){ return x.due===d; })); if(l.length || i===1) h+='<div class="gdDayH">'+esc(gdLongDay_(d))+'</div>'+(l.map(rowD).join('') || '<p class="gdNone">'+esc(gd_('nonePlan'))+'</p>'); }
  h+=gdAddRow_('')+'</div>';
  if(iv==='week' && after.length) h+=gdFold_('after', gd_('afterN',{ n:after.length }), after, {});
  if(none.length){ var all=T.ndAll || none.length<6;
    h+='<section class="gdCard gdNd" id="gdNoDay"><div class="gdDayH">'+esc(gd_('noDay',{ n:none.length }))+'</div>'+gdSort_(none).slice(0, all ? none.length : 5).map(function(x){ var c=gdChip_(x);
      return '<div class="gdNdR"><div class="gdNdT"><span class="gdCkW p'+(x.pri||4)+'">'+gdCheck_(x)+'</span><button class="gdB" data-gda="open" data-gdid="'+esc(x.id)+'"><span class="gdT">'+esc(x.title)+'</span>'+(c ? '<span class="gdMeta">'+c+'</span>' : '')+'</button>'+gdStarHtml_('task|'+x.id)+'</div><div class="gdActs">'+[[0,'today'],[1,'tomorrow'],[7,'nextWk']].map(function(v){ return '<button class="gdPill sm" data-gda="give" data-gdid="'+esc(x.id)+'" data-gdv="'+gdDay_(v[0])+'">'+esc(gd_(v[1]))+'</button>'; }).join('')+'<button class="gdPill sm" data-gda="givep" data-gdid="'+esc(x.id)+'">📅 '+esc(gd_('pick'))+'</button></div></div>'; }).join('')+(all ? '' : '<button class="linkbtn inline gdNdAll" data-gda="ndall">'+esc(gd_('showAll',{ n:none.length }))+'</button>')+'</section>'; }
  if(dn.length) h+=gdFold_('done', gd_('doneN',{ n:dn.length }), dn, {});
  return h+'<p class="gdKey" id="gdKey">'+esc(gd_('keyW'))+[1,2,3,4].map(function(n){ return '<span><i class="p'+n+'" aria-hidden="true"></i>'+esc(gd_('p'+n).toLowerCase())+'</span>'; }).join('')+'</p>';
}
/* what I asked of others: by person, the longest late first, with a nudge */
function gdGivenHtml_(gv){
  var by={}, ids=[], T=gdT_(), td=todayStr(), h='<p class="gdLead">'+esc(gd_('givenLead'))+'</p>';
  gv.slice().sort(function(a, b){ return (a.due||'9').localeCompare(b.due||'9'); }).forEach(function(x){ x.assignees.forEach(function(id){ if(!by[id]){ by[id]=[]; ids.push(id); } by[id].push(x); }); });
  h+=ids.map(function(id){ var l=by[id], lt=l.filter(gptOverdue_).length, P=gptPerson_(id);
    return '<section class="gdCard" data-gdwho="'+esc(id)+'"><div class="gdWhoH">'+avatarHtml(P, 'gdFace')+'<b>'+esc(P.name)+'</b><small>'+esc(gd_('nOpen',{ n:l.length }))+(lt ? ' · <em class="gdLate">'+esc(gd_('nLate',{ n:lt }))+'</em>' : '')+'</small></div>'+l.map(function(x){ var q=(x.nudge||{})[id]||{}, rm=q.remind===td, tp=q.top3===td || !!q.ask, c=gdChip_(x);
      return '<div class="gdGv"><button class="gdB" data-gda="open" data-gdid="'+esc(x.id)+'"><span class="gdT">'+esc(x.title)+'</span><span class="gdMeta">'+(x.due ? '<span class="'+(gptOverdue_(x)?'late':'')+'">'+esc(gptWhen_(x))+'</span>' : '')+c+'</span></button><div class="gdActs"><button class="gdPill sm'+(rm?' ok':'')+'" data-gda="nudge" data-gdv="remind" data-gdid="'+esc(x.id)+'" data-gdwho="'+esc(id)+'"'+(rm?' disabled':'')+'>'+esc(gd_(rm ? 'reminded' : 'remind'))+'</button><button class="gdPill sm'+(tp?' ok':'')+'" data-gda="nudge" data-gdv="top3" data-gdid="'+esc(x.id)+'" data-gdwho="'+esc(id)+'"'+(tp?' disabled':'')+'>'+esc(gd_(tp ? 'their3ok' : 'their3'))+'</button></div></div>'; }).join('')+'</section>'; }).join('');
  if(!gv.length) h+='<div class="gdCard"><p class="gdNone">'+esc(gd_('noGiven'))+'</p></div>';
  var fin=gdGave_().filter(function(x){ return x.done && String(x.doneAt||'')>new Date(Date.now()-14*864e5).toISOString(); });
  if(fin.length) h+=gdFold_('gave', gd_('theyDid',{ n:fin.length }), fin, {});
  return h;
}
function gdFold_(id, label, list, o){ var T=gdT_(), on=T.dn===id; return '<button class="gdSec gdFold" data-gda="fold" data-gdv="'+esc(id)+'" aria-expanded="'+on+'"><span>'+(on ? '▾ ' : '▸ ')+esc(label)+'</span></button>'+(on ? '<div class="gdCard">'+list.map(function(x){ return gdRow_(x, o); }).join('')+'</div>' : ''); }
function gdDay_(n){ var d=new Date(todayStr()+'T12:00:00'); d.setDate(d.getDate()+n); return fmtD(d); }

/* ---------- Projects ---------- */
function gdLateN_(key){ var n=gdIn_(key).filter(function(x){ return !x.done && gptOverdue_(x); }).length; return n ? ' · <em class="gdLate">'+esc(gd_('nLate',{ n:n }))+'</em>' : ''; }
function gdProjRow_(p){ var g=gdProg_('project', p.id); return '<button class="gdP" data-gda="go" data-gdkey="project|'+esc(p.id)+'"><span class="ic">📁</span><span class="b"><b>'+esc(p.title)+' '+gdSmp_(p)+'</b><small>'+esc((p.owner ? firstName_(staffName_(p.owner))||'' : gd_('nobody'))+(g.n ? ' · '+gd_('dOfN',{ d:g.done, n:g.n }) : ''))+gdLateN_('project|'+p.id)+'</small></span></button>'; }
function gdLook_(){ var T=gdT_(), l=T.look; return l==='kanban' && T.kt==='own' ? 'board' : l==='list' || l==='kanban' ? l : 'board'; }
function gdShowName_(){ var T=gdT_(), s=T.show||'in', o=s!=='in' && s!=='all' && pjTeams_().filter(function(q){ return q.key===s; })[0]; return (o ? o.name : gd_(s==='all' ? 'shAllS' : 'shInS'))+(T.pf ? ' · '+gd_(T.pf==='r' ? 'rocks' : 'p'+T.pf) : ''); }
function gdProjBar_(){
  var T=gdT_(), own=T.kt==='own', L=gdLook_(), lk=['board','list'].concat(own ? [] : ['kanban']);
  return '<div class="gdPBar" id="gdPBar"><span class="gdSeg" role="group">'+[['team','teamT'],['own','mineT']].map(function(v){ var on=(own?'own':'team')===v[0]; return '<button class="'+(on?'on':'')+'" data-gda="kt" data-gdv="'+v[0]+'" aria-pressed="'+on+'">'+esc(gd_(v[1]))+'</button>'; }).join('')+'</span>'+
    (own ? '<span class="gdShow"></span>' : '<button class="gdShow" id="gdShow" data-gda="filt"><span>'+esc(gdShowName_())+'</span> <i aria-hidden="true">▾</i></button>')+
    '<span class="gdSeg gdLook" role="group">'+lk.map(function(v){ return '<button class="'+(L===v?'on':'')+'" data-gda="look" data-gdv="'+v+'" aria-pressed="'+(L===v)+'">'+esc(gd_(v))+'</button>'; }).join('')+'</span></div>';
}
function gdGuItem_(){ var T=gdT_(); return gdGuide_() && (!T.pf || T.pf==='r') && (T.kt==='own' || !T.show || T.show==='in' || T.show==='all'); }   // the guide is the first of my rocks (drawn as one, kept as none: 95-guide.js)
function gdSubLine_(i){   // whose it is, how far, by when
  var y=i.y, g=gdProg_(i.k, y.id), op;
  if(i.k==='list'){ op=gdIn_(i.key).filter(function(x){ return !x.done; }).length; return ((y.members||[]).length ? '<em>'+esc(gd_('sharedW',{ name:[y.ownerId].concat(y.members).filter(function(id){ return id!==S.me.id; }).map(function(id){ return firstName_(gptPerson_(id).name); }).join(', ') }))+'</em>' : esc(gd_('onlyYou')))+' · '+esc(gd_('nOpen',{ n:op }))+gdLateN_(i.key); }
  return '<em>'+esc(gdOwn_(y) ? ((y.people||[]).length ? gd_('sharedW',{ name:[y.owner].concat(y.people).filter(function(id){ return id!==S.me.id; }).map(function(id){ return firstName_(gptPerson_(id).name); }).join(', ') }) : gd_('onlyYou')) : pjTeamName_(y))+'</em>'+(i.next ? ' · Q'+y.q : '')+(g.n ? ' · '+esc(gd_('dOfN',{ d:g.done, n:g.n })) : i.k==='rock' && g.pct ? ' · '+g.pct+'%' : '')+(y.due && i.k==='project' ? ' · '+esc(gd_('byDay',{ d:gptWhen_(y) })) : '')+gdLateN_(i.key);
}
function gdProjHtml_(){
  var T=gdT_(), L=gdLook_(), h=gdProjBar_(), I=gdItems_(), loose=gdLoose_();
  if(L==='kanban') return h+gdKanHtml_(I.concat(gdItems_(true)), loose);
  var none='', gu=gdGuItem_(); if(!I.length && !(gu && (T.kt==='own' || T.pf))) none='<div class="gdCard" id="gdNothing"><p class="gdNone">'+esc(gd_(T.kt==='own' ? 'noOwn' : T.pf ? 'noMatch' : T.show && T.show!=='in' ? 'noProj0' : 'noIn'))+'</p>'+(T.kt!=='own' && (T.pf || !T.show || T.show==='in') ? '<button class="gdPill" data-gda="show" data-gdv="all">'+esc(gd_(pjLeads_() ? 'shAllL' : 'shAll'))+' ›</button>' : '')+'</div>';
  if(!gu) h+=none;
  h+=L==='list' ? gdListHtml_(I) : (I.length || gu ? '<div class="gdCols" id="gdCols" data-noptr>'+(gu ? guProjCol_() : '')+I.map(gdColHtml_).join('')+'</div>' : '');
  if(gu) h+=none;   // the first rock is there: what isn't comes after it
  h+=gdTheirsHtml_(I.length)+gdLooseHtml_(loose);
  var fin=gdItems_(true); if(fin.length){ var on=T.dn==='fin'; h+='<button class="gdSec gdFold" data-gda="fold" data-gdv="fin" aria-expanded="'+on+'"><span>'+(on ? '▾ ' : '▸ ')+esc(gd_('doneP',{ n:fin.length }))+'</span></button>'+(on ? fin.map(gdAcHtml_).join('') : ''); }
  return h;
}
/* a finished task's hideaway (30 Dec 2026, Uriah: "when I click the task is finished, the task goes away … a little finished tasks hideaway … at least
   the last 20 … then some way eventually to dump the old tasks"): under a project's, rock's or list's open tasks, wherever they are drawn. The newest
   GD_FIN first, all at a tap; ticking one puts it back. Clear puts them out of sight (`away`, gpTasksPutAway) — never deleted, so the progress stays. */
var GD_FIN=20;
function gdFinHtml_(key, only){
  var T=gdT_(), all=gdIn_(key).filter(function(x){ return x.done && (!only || only(x)); }).sort(function(a, b){ return String(b.doneAt||'').localeCompare(String(a.doneAt||'')); }), l=all.filter(function(x){ return !x.away; }), old=all.length-l.length;
  if(!all.length) return ''; T.fin=T.fin||{}; T.finAll=T.finAll||{};
  var on=!!T.fin[key], see=T.finAll[key] ? l : l.slice(0, GD_FIN), k=' data-gdkey="'+esc(key)+'">', b=function(a, x){ return '<button class="linkbtn inline" data-gda="'+a+'"'+k+esc(x)+'</button>'; };
  return '<div class="gdFin" data-gdfin="'+esc(key)+'"><button class="gdFinH" data-gda="fin" aria-expanded="'+on+'"'+k+'<span class="gdFinC" aria-hidden="true">✓</span>'+esc(gd_('finN',{ n:l.length }))+'<span class="cv" aria-hidden="true">'+(on ? '▴' : '▾')+'</span></button>'+
    (on ? (l.length ? '<p class="gdFinS">'+esc(gd_(see.length<l.length ? 'finLast' : 'finBack', { n:see.length }))+'</p>' : '')+see.map(function(x){ return gdRow_(x, { np:true }); }).join('')+
      '<div class="gdFinF">'+(see.length<l.length ? b('finall', gd_('finAll',{ n:l.length })) : '')+(l.length ? b('finclear', gd_('finClear')) : '')+(old ? b('finold', gd_('finOld',{ n:old })) : '')+'</div>' : '')+'</div>';
}
function gdFinAway_(key, on){ var l=gdIn_(key).filter(function(x){ return x.done && !!x.away!==on; }).map(function(x){ return x.id; }); if(!l.length || (on && !gpAsk_(gd_('finQ',{ n:l.length })))) return; gdRun_('gpTasksPutAway', [l, on], function(){ if(on) showMsg(gd_('finGone')); }); }
function gdColHtml_(i){
  var l=gdSort_(gdIn_(i.key).filter(function(x){ return !x.done; }));
  return '<section class="gdCol '+gdDc_(i.k, i.y)+(i.k==='rock'?' rk':'')+'" data-gdcol="'+esc(i.key)+'"><button class="gdColH" data-gda="go" data-gdkey="'+esc(i.key)+'"><b>'+gdPic_(i.k, i.y)+' '+esc(i.y.title)+' '+gdTag_(i.k, i.y)+'</b><small>'+gdSubLine_(i)+'</small></button><div class="gdColB">'+(l.map(function(x){ return gdRow_(x, { np:true }); }).join('') || '<p class="gdNone">'+esc(gd_('noT'))+'</p>')+gdAddRow_(i.key)+gdFinHtml_(i.key)+'</div></section>'; }
/* one line each; a tap drops its tasks down and folds them back. GD_ONE_OPEN (30 Dec 2026, Uriah: "a function to try out for a while, where when you open up
   one project, it'll close the other projects automatically"): false lets several stay open again */
var GD_ONE_OPEN=true;
function gdOpenOne_(key){ var T=gdT_(); T.exp=T.exp||{}; if(GD_ONE_OPEN) Object.keys(T.exp).forEach(function(k){ T.exp[k]=false; }); T.exp[key]=true; }   // shut, not forgotten: a ministry's page opens its loose tasks only the first time (97-minproj.js)
function gdAcHtml_(i){
  var T=gdT_(), op=!!(T.exp=T.exp||{})[i.key], g=gdProg_(i.k, i.y.id), l=op ? gdSort_(gdIn_(i.key).filter(function(x){ return !x.done; })) : [];
  return '<section class="gdAc '+gdDc_(i.k, i.y)+(op?' open':'')+'" data-gdac="'+esc(i.key)+'"><button class="gdAcH" data-gda="exp" data-gdkey="'+esc(i.key)+'" aria-expanded="'+op+'"><span class="b"><b>'+gdPic_(i.k, i.y)+' '+esc(i.y.title)+' '+gdTag_(i.k, i.y)+'</b><small>'+gdSubLine_(i)+'</small></span>'+(i.k==='list' ? '' : gdBar_(g.pct))+'<span class="cv" aria-hidden="true">▾</span></button>'+
    (op ? '<div class="gdAcB">'+(l.map(function(x){ return gdRow_(x, { np:true }); }).join('') || '<p class="gdNone">'+esc(gd_('noT'))+'</p>')+'<div class="gdAcF">'+gdAddRow_(i.key)+'<button class="linkbtn inline" data-gda="go" data-gdkey="'+esc(i.key)+'">'+esc(gd_('details'))+' ›</button></div>'+gdFinHtml_(i.key)+'</div>' : '')+'</section>'; }
function gdListHtml_(I){
  var of=function(f){ return I.filter(f); }, sec=function(t1, l, first){ return l.length || first ? '<div class="gdGh">'+t1+'</div>'+(first||'')+l.map(gdAcHtml_).join('') : ''; }, gu=gdGuItem_() ? guProjLine_() : '';
  if(gdT_().kt==='own') return sec('🔒 '+esc(gd_('onlyMe')), of(function(i){ return i.k!=='list' || !(i.y.members||[]).length; }), gu)+sec('👥 '+esc(gd_('sharedH')), of(function(i){ return i.k==='list' && (i.y.members||[]).length; }));
  return sec('🪨 '+esc(gd_('rocksH')), of(function(i){ return i.k==='rock'; }), gu)+sec('📁 '+esc(gd_('projects')), of(function(i){ return i.k==='project'; }));
}
function gdLooseHtml_(ls){
  var T=gdT_(); if(!ls.length) return ''; T.exp=T.exp||{};
  return '<div class="gdGh">'+esc(gd_('teams'))+'</div>'+ls.map(function(L){ var key='list|'+L.id, op=!!T.exp[key], l=gdSort_(gdIn_(key).filter(function(x){ return !x.done; }));
    return '<section class="gdAc gdLoose '+gdDc_('list', L)+(op?' open':'')+'" data-gdac="'+esc(key)+'"><button class="gdAcH" data-gda="exp" data-gdkey="'+esc(key)+'" aria-expanded="'+op+'"><span class="b"><b>📌 '+esc(gd_('otherT',{ name:L.dept===BL_DEPT ? pj_('lead') : gptTitle_(L) }))+'</b><small>'+esc(gd_('looseS',{ n:l.length }))+'</small></span><span class="cv" aria-hidden="true">▾</span></button>'+(op ? '<div class="gdAcB">'+l.map(function(x){ return '<div class="gdPutR">'+gdRow_(x, { np:true })+(pjTaskItem_(x).can ? '<button class="linkbtn inline" data-gda="putin" data-gdid="'+esc(x.id)+'">'+esc(gd_('putIn'))+'</button>' : '')+'</div>'; }).join('')+gdAddRow_(key)+gdFinHtml_(key)+'</div>' : '')+'</section>'; }).join('');
}
/* Kanban, for everyone since 30 Dec 2026 (Uriah): rocks on top, projects under; a card held (or dragged with a mouse) into another column */
function gdCol3_(i){ var y=i.y, g=gdProg_(i.k, y.id); if(y.status==='done' || (i.k==='rock' && g.pct>=100)) return 'done'; return g.done || (i.k==='rock' && g.pct>0) || y.stage==='doing' || y.status==='doing' || y.status==='stuck' ? 'doing' : 'todo'; }
function gdKanHtml_(I, loose){
  var n=loose.reduce(function(a, L){ return a+gdIn_('list|'+L.id).filter(function(x){ return !x.done; }).length; }, 0);
  var card=function(i){ var g=gdProg_(i.k, i.y.id); return '<div class="leadCard gdKc '+gdDc_(i.k, i.y)+'" data-gdk="'+esc(i.key)+'" role="button" tabindex="0"><div class="leadTitle">'+esc(i.y.title)+'</div><small>'+esc(gdOwn_(i.y) ? '' : pjTeamName_(i.y))+(g.n ? ' · '+g.done+'/'+g.n : '')+'</small>'+gdTag_(i.k, i.y)+'</div>'; };
  var lane=function(k, t1){ var l=I.filter(function(i){ return i.k===k; }), gu=k==='rock' && gdGuItem_() ? (guCount_() ? 'doing' : 'todo') : ''; return '<div class="gdGh">'+t1+'</div><div class="leadCols" data-gdlane="'+k+'">'+['todo','doing','done'].map(function(c){ var m=l.filter(function(i){ return gdCol3_(i)===c; }); return '<div class="leadCol" data-gdkcol="'+c+'"><div class="leadColHead"><span>'+esc(gd_('k_'+c))+'</span><span class="leadColN">'+(m.length+(gu===c ? 1 : 0))+'</span></div>'+(gu===c ? guKanCard_() : '')+(c==='done' ? gdDoneCol_(m, card) : m.map(card).join(''))+'</div>'; }).join('')+'</div>'; };
  return (n ? '<button class="gdLooseBar" data-gda="golo">📌 '+esc(gd_(n===1 ? 'loose1' : 'looseN',{ n:n }))+' ›</button>' : '')+'<div class="g4LeadBoard" id="gdKan">'+lane('rock', '🪨 '+esc(gd_('rocksH')))+lane('project', '📁 '+esc(gd_('projects')))+'</div><p class="hint">'+esc(t('Tap a card to open it. Hold and drag it to move it.'))+'</p>';
}
/* a finished column never grows long (30 Dec 2026, Uriah: "when they're done make it a satisfying archived thing"): it shows what was finished today,
   three at most, stamped as it lands; the rest stand on the trophy shelf, by month, one tap away. Both boards (this one and leadership's) use it. */
function gdDoneDay_(i){ var d=String(i.y.doneAt||i.y.updated||''); return d ? gdDayOf_(d) : ''; }
function gdDayOf_(iso){ var d=new Date(iso); return isNaN(d) ? '' : fmtD(d); }
function gdDoneCol_(items, card){
  var td=todayStr(), l=items.slice().sort(function(a, b){ return String(b.y.doneAt||b.y.updated||'').localeCompare(String(a.y.doneAt||a.y.updated||'')); }), T=gdT_(), on=function(i){ return T.stamp && T.stamp.key===i.key && Date.now()-T.stamp.at<2600; }, now=l.filter(function(i){ return on(i) || gdDoneDay_(i)===td; }).slice(0, 3), rest=l.length-now.length;
  return now.map(function(i){ return on(i) ? '<div class="gdJust" data-stamp="'+esc(gd_('stamp'))+'">'+card(i)+'</div>' : card(i); }).join('')+
    (rest>0 ? '<button class="gdShelf" data-gda="shelf" data-gdv="'+(items[0].k==='rock' ? 'rock' : 'project')+'"><span aria-hidden="true">🏆</span><b>'+esc(gd_('shelfN',{ n:rest }))+'</b><small>'+esc(gd_('shelf'))+' ›</small></button>' : l.length ? '' : '<p class="gdShelf0">'+esc(gd_('shelf0'))+'</p>');
}
function gdShelfItems_(k){ var l=typeof clbHere_==='function' && clbHere_() ? clbItems_(k, true).filter(function(i){ return gdCol3_(i)==='done'; }) : typeof lkHere_==='function' && lkHere_() ? (k==='rock' ? lkRocks_() : lkProjs_(true)).filter(function(i){ return lkCol_(i)==='done'; }) : gdItems_(true).filter(function(i){ return i.k===k; }); return l.sort(function(a, b){ return gdDoneDay_(b).localeCompare(gdDoneDay_(a)); }); }
function gdShelfHtml_(k){
  var m='', h='<h3>🏆 '+esc(gd_('shelf'))+'</h3><p class="gdLead">'+esc(gd_('shelfW'))+'</p>';
  gdShelfItems_(k).forEach(function(i){ var d=gdDoneDay_(i), mo=d.slice(0, 7); if(mo!==m){ m=mo; h+='<div class="gdGh">'+esc(mo ? t(KF_MONTHS[Number(mo.slice(5))-1])+' '+mo.slice(0, 4) : '')+'</div>'; }
    h+='<div class="gdShR"><button class="gdShT" data-gda="shgo" data-gdkey="'+esc(i.key)+'"><b>'+(i.k==='rock' ? '🪨' : '✓')+' '+esc(i.y.title)+'</b><small>'+esc([i.y.owner ? firstName_(staffName_(i.y.owner)) : '', pjTeamName_(i.y)].filter(Boolean).join(' · '))+'</small></button>'+(i.k==='card' ? '' : '<button class="linkbtn inline" data-gda="shback" data-gdkey="'+esc(i.key)+'">'+esc(gd_('putBack'))+'</button>')+'</div>'; });
  return h;
}
function gdStamp_(key){ gdT_().stamp={ key:key, at:Date.now() }; if(typeof gpConfetti==='function') gpConfetti(); }
function gdKanMove_(key, col){ var p=ppickSplit_(key), x=pjFind_(p[0], p[1]), y=p[0]==='rock' ? rkFind_(p[1]) : gdProj_(p[1]); if(!x || !y || gdCol3_({ k:p[0], y:y })===col) return; if(!x.can){ showMsg(pj_('noWay')); return; } pjSave_(x, { status:col }, function(){ if(col==='done') gdStamp_(key); }); }

/* the swiped board as the four tabs draw it (90-gptabs.js, g4ColsHtml_): with the row of names on top */
function gdBoardHtml_(){
  var C=gdCols_();
  return '<div class="gdJump" id="gdJump">'+C.map(function(c, i){ return '<button data-gda="jump" data-gdi="'+i+'">'+(c.k==='rock' ? '🪨 ' : '')+esc(c.title)+'</button>'; }).join('')+'</div><div class="gdCols" id="gdCols" data-noptr>'+C.map(function(c){
    var p=ppickSplit_(c.key), l=gdSort_(gdIn_(c.key).filter(function(x){ return !x.done; })), g=c.k==='rock' || c.k==='project' ? gdProg_(c.k, p[1]) : null;
    return '<section class="gdCol'+(c.k==='rock'?' rk':'')+'" data-gdcol="'+esc(c.key)+'"><button class="gdColH" data-gda="go" data-gdkey="'+esc(c.key)+'"><b>'+(c.k==='rock' ? '🪨 ' : c.k==='in' ? '📥 ' : '📁 ')+esc(c.title)+'</b><small>'+esc(g && g.n ? gd_('dOfN',{ d:g.done, n:g.n }) : gd_('nTodo',{ n:l.length }))+'</small></button><div class="gdColB">'+
      (l.map(function(x){ return gdRow_(x, { np:true }); }).join('') || '<p class="gdNone">'+esc(gd_('noT'))+'</p>')+gdAddRow_(c.key)+'</div></section>'; }).join('')+
    '<section class="gdCol nw"><button class="gdAdd" data-gda="newp"><b aria-hidden="true">+</b>'+esc(gd_('newP'))+'</button></section></div>';
}
function gdOneHtml_(key){
  var T=gdT_(), p=ppickSplit_(key), k=p[0], r=k==='rock' ? rkFind_(p[1]) : null, y=k==='project' ? gdProj_(p[1]) : null, L=k==='list' ? gptListById_(p[1]) : null, z=r||y||L;
  if(!z){ T.at=''; return gdProjHtml_(); }
  var all=gdIn_(key), g=L ? null : gdProg_(k, z.id), it=r ? pjRockItem_(r) : y ? pjProjItem_(y) : null, mineL=L && L.scope==='personal' && L.ownerId===S.me.id, up=y && y.rockId ? rkFind_(y.rockId) : null;
  var h='<button class="linkbtn gdBack" data-gda="back">‹ '+esc(gd_('back'))+'</button><div class="gdHd"><h1 class="gdH1">'+gdPic_(k, z)+' '+esc(L ? (L.scope==='personal' ? gptTitle_(L) : gd_('otherT',{ name:L.dept===BL_DEPT ? pj_('lead') : gptTitle_(L) })) : z.title)+'</h1>'+(L ? '' : gdStarHtml_(k+'|'+z.id))+'</div>'+
    '<p class="gdLead">'+gdSubLine_({ k:k, y:z, key:key })+(L ? '' : ' · '+esc(z.owner ? gd_('leads',{ name:firstName_(staffName_(z.owner))||'' }) : gd_('nobody')))+' '+gdTag_(k, z)+(up ? '<br>🪨 '+esc(gd_('inRock',{ name:up.title })) : '')+'</p>'+(L ? '' : gdBar_(g.pct));
  var can=L ? mineL : it.can && !(r && r.learn), boss=L ? mineL : it.can && gdBoss_(z), inn=L ? (L.scope==='personal' ? (L.members||[]) : null) : (z.people||[]), wt=boss ? z.invited||[] : [];
  /* who is in it, and the way to add more: the same on a list, a project and a rock */
  if(inn && (inn.length || wt.length || boss)) h+='<div class="gdIn" id="gdIn">'+[L ? L.ownerId : z.owner].concat(inn).filter(Boolean).map(function(id){ return '<span class="gdInP">'+avatarHtml(gptPerson_(id), 'gdFace')+esc(firstName_(gptPerson_(id).name))+'</span>'; }).join('')+wt.map(function(id){ return '<span class="gdInP wait">'+avatarHtml(gptPerson_(id), 'gdFace')+esc(firstName_(gptPerson_(id).name)+' · '+gptIv_('wait'))+'</span>'; }).join('')+(inn.indexOf(S.me.id)>-1 ? '<button class="gdPill del" data-gtans="leave|'+esc(key)+'" data-gttitle="'+esc(L ? gptTitle_(L) : z.title)+'">↩ '+esc(gptIv_('leave'))+'</button>' : '')+(boss ? '<button class="gdPill" data-gda="ppl" data-gdkey="'+esc(key)+'">＋ '+esc(gd_('pplAdd'))+'</button>' : '')+'</div>';
  h+='<div class="gdActs gdPr">'+(typeof chtBtnHtml_==='function' ? chtBtnHtml_(k, z) : '')+(can ? '<button class="gdPill" data-gda="'+(L ? 'editl' : 'edit')+'" data-gdkey="'+esc(key)+'">✏️ '+esc(gd_('editP'))+'</button>' : '')+(y && it.can && boss ? '<button class="gdPill" data-gda="mv" data-gdkey="'+esc(key)+'">↪ '+esc(gd_('mv'))+'</button>' : '')+(y && it.can && g.n && g.done===g.n && y.status!=='done' ? '<button class="gdPill pri" data-gda="finish">✓ '+esc(gd_('finish'))+'</button>' : '')+(y && y.status==='done' ? '<button class="gdPill" data-gda="reopen">'+esc(gd_('reopen'))+'</button>' : '')+(can && boss ? '<button class="gdPill del" data-gda="'+(L ? 'dell' : 'delp')+'" data-gdkey="'+esc(key)+'">🗑 '+esc(gd_('del'))+'</button>' : '')+'</div>';
  /* a rock's or project's notes, and the key results an old objective left in them — tasks at a tap (rockNoteTasks) */
  if(y && y.sample) h+='<div class="gdNote gdSmpB" id="gdSmp"><b>'+esc(gd_('smpT'))+'</b> '+esc(gd_('smpS'))+(it.can ? '<div class="gdActs"><button class="gdPill pri" data-gda="smpown">'+esc(gd_('smpOwn'))+'</button></div>' : '')+'</div>';
  if(!L && z.note && !(y && y.sample)){ var kr=[], pl=[]; String(z.note).split('\n').forEach(function(l){ (r && GD_KR.test(l) ? kr : pl).push(l); }); pl=pl.join('\n').trim();
    if(pl) h+='<p class="gdNote">'+esc(pl)+'</p>';
    if(kr.length) h+='<div class="gdKr"><b>'+esc(gd_('krN',{ n:kr.length }))+'</b><ul>'+kr.map(function(l){ return '<li>'+esc(l.replace(/^\s*[•*-]\s+/,''))+'</li>'; }).join('')+'</ul>'+(it.can ? '<button class="gdPill pri" data-gda="krs" data-gdid="'+esc(r.id)+'">'+esc(gd_('krGo'))+'</button>' : '')+'</div>'; }
  /* whose tasks: tap a face to see one person's */
  var who=[]; all.forEach(function(x){ if(!x.done) (x.assignees||[]).forEach(function(id){ if(who.indexOf(id)===-1) who.push(id); }); });
  if(T.face && who.indexOf(T.face)===-1) T.face='';
  if(who.length>1) h+='<div class="gdWho" id="gdWho"><button class="'+(T.face?'':'on')+'" data-gda="face" data-gdid="">'+esc(gd_('everyone'))+'</button>'+who.map(function(id){ return '<button class="'+(T.face===id?'on':'')+'" data-gda="face" data-gdid="'+esc(id)+'" aria-pressed="'+(T.face===id)+'">'+avatarHtml(gptPerson_(id), 'gdFace')+esc(firstName_(gptPerson_(id).name))+'</button>'; }).join('')+'</div>';
  var see=T.face ? all.filter(function(x){ return (x.assignees||[]).indexOf(T.face)>-1; }) : all, open=gdSort_(see.filter(function(x){ return !x.done; })), dn=see.filter(function(x){ return x.done; }).sort(function(a, b){ return String(b.doneAt||'').localeCompare(String(a.doneAt||'')); }), kids=r ? ((pjT_().d||{}).projects||[]).filter(function(q){ return q.rockId===r.id && !q.lead; }) : [];
  h='<div id="gdOneTop">'+h+'</div><div class="gdCard">'+gdAddIn_(key)+'<div id="gdTasks">'+(open.map(function(x){ return gdRow_(x, { np:true }); }).join('') || '<p class="gdNone">'+esc(gd_('noT'))+'</p>')+'</div>'+gdFinHtml_(key, T.face ? function(x){ return (x.assignees||[]).indexOf(T.face)>-1; } : null)+'</div><div id="gdOneEnd">';
  if(kids.length) h+=gdHead_(gd_('inside'))+kids.map(gdProjRow_).join('');
  return h+'</div>';
}
var GD_PR_IC={ rock:'🪨', urgent:'🔴', high:'🔵', soon:'🟢', normal:'⚪' };

/* ---------- issues ---------- */
function gdIssues_(){ return ((pjT_().d||{}).issues||[]).filter(function(i){ return i.status==='open' && (i.lead || i.level!=='lead') && pjIssueShown_(i, 'mine'); }).sort(function(a, b){ return String(b.at||'').localeCompare(String(a.at||'')); }); }
function gdIssue_(id){ return ((pjT_().d||{}).issues||[]).filter(function(i){ return i.id===id; })[0] || null; }
function gdUp_(i){   // where it can go next: [dir, words]
  if(i.lead || i.campus===GP_ROCK.campus) return []; if(i.dept===ME_ROCK) return S.me.dept && S.me.dept!==BL_DEPT ? [['up','iTeam']] : [];
  if(i.level!=='dept' && i.ministry) return [['up','iUp']]; return pjLeads_() ? [['up','iL10']].concat(i.level==='dept' ? [['back','iBack']] : []) : []; }
function gdMeets_(){ return S.me.dept===BL_DEPT && typeof msOpenMeet_==='function' ? 'lead' : typeof dmOn_==='function' && dmOn_() && (S.me.leads||[]).length ? 'dept' : ''; }
function gdIFor_(){ var o=[['me', '🔒 '+gd_('mvMe')]], seen={}; if(S.me.dept===BL_DEPT) o.push([S.me.campus+'|'+BL_DEPT+'|', pj_('lead')]);   // whose issue is it: mine alone unless I say so
  else pjOwn_().forEach(function(k){ var p=k.split('|'); if(!p[1] || seen[k]) return; seen[k]=1; o.push([S.me.campus+'|'+k, t(p[1])]); }); return o; }
function gdIssHtml_(){
  var l=gdIssues_(), wait=((pjT_().d||{}).issues||[]).filter(function(i){ return i.status==='open' && !i.lead && i.level==='lead' && pjIssueShown_(i, 'mine'); });
  l=l.filter(function(i){ return i.dept===ME_ROCK; }).concat(l.filter(function(i){ return i.dept!==ME_ROCK; })); var was='';
  return '<p class="gdLead">'+esc(gd_('iLead'))+'</p>'+(gdMeets_() ? '<button class="gdPill" id="gdMeet" data-gda="meet">🤝 '+esc(gd_('meet'))+' ›</button>' : '')+(l.map(function(i){
    var own=!(i.level==='dept' && !i.lead && !pjLeads_()), by=firstName_(staffName_(i.by)||'');
    var me=i.dept===ME_ROCK, g=me ? '🔒 '+gd_('iMine') : pjTeamName_(i), hd=g!==was ? gdHead_(g, me ? '<small>'+esc(gd_('iMineS'))+'</small>' : '') : ''; was=g;
    return hd+'<div class="gdIss'+(me ? ' own' : '')+'" data-gdissue="'+esc(i.id)+'"'+(i.learn ? ' data-gdlearn' : '')+'><b>'+esc(i.title)+'</b>'+(i.note ? '<p>'+esc(i.note)+'</p>' : '')+'<small>'+esc([i.lead ? gd_('onAgenda') : '', me ? '🔒 '+gd_('onlyYou') : by, i.level==='dept' && !i.lead && pjLeads_() ? gd_('fromMin',{ name:t(i.ministry||i.dept) }) : ''].filter(Boolean).join(' · '))+'</small><div class="gdActs">'+
      (own ? '<button class="gdPill pri" data-gda="itask" data-gdid="'+esc(i.id)+'">'+esc(gd_('iTask'))+'</button><button class="gdPill" data-gda="iproj" data-gdid="'+esc(i.id)+'">'+esc(gd_('iProj'))+'</button>' : '')+gdUp_(i).map(function(u){ return '<button class="gdPill" data-gda="iup" data-gdv="'+u[0]+'" data-gdid="'+esc(i.id)+'">'+esc(gd_(u[1]))+'</button>'; }).join('')+(own ? '<button class="gdPill" data-gda="isolve" data-gdid="'+esc(i.id)+'">'+esc(gd_('iSolved'))+'</button>' : '')+'</div></div>'; }).join('') || '<p class="gdNone">'+esc(gd_('iNone'))+'</p>')+
    '<button class="gdAdd" data-gda="newi"><b aria-hidden="true">+</b>'+esc(gd_('iAdd'))+'</button>'+(wait.length ? gdHead_(gd_('withLead'))+wait.map(function(i){ return '<div class="gdIss"><b>'+esc(i.title)+'</b><small>'+esc(pjTeamName_(i))+'</small></div>'; }).join('') : '');
}

/* ---------- the sheets ---------- */
function gdToSel_(cur, id){   // where a task goes
  var C=gdCols_(), opt=function(c){ return '<option value="'+esc(c.key)+'"'+(c.key===cur?' selected':'')+'>'+(c.k==='rock' ? '🪨 ' : '')+esc(c.title)+'</option>'; };
  if(cur && !C.some(function(c){ return c.key===cur; })){ var p=ppickSplit_(cur), y=p[0]==='rock' ? rkFind_(p[1]) : p[0]==='project' ? gdProj_(p[1]) : gptListById_(p[1]); if(y) C.splice(1, 0, { key:cur, k:p[0], title:y.title }); }
  return '<label class="gdF"><span>'+esc(gd_('where'))+'</span><select '+id+'>'+C.map(opt).join('')+'</select></label>'; }
function gdHomeGp_(h){ var y=h.k==='rock' ? rkFind_(h.id) : gdProj_(h.id); return !!y && y.campus===GP_ROCK.campus; }
function gdInList_(x){ var L=gptListById_(x.listId); return !L || gptIsMain_(L) || (L.onlyAssigned && gdInbox_(x)) ? 'in|' : 'list|'+x.listId; }
/* who is in a project or rock, so a task in it can be given to them from either campus */
function gdInIds_(k){ var p=ppickSplit_(k||''), y=p[0]==='project' ? gdProj_(p[1]) : p[0]==='rock' ? rkFind_(p[1]) : null; return y ? [y.owner].concat(gptAll2_(y)).filter(Boolean) : []; }
function gdPick_(key, L, chosen, pick, rm, ex){ return '<div class="gdF"><span>'+esc(gd_('who'))+'</span>'+ppickHtml_({ key:key, people:ppickPeopleFor_(L, false, ex), chosen:chosen, multi:true, placeholder:gd_('whoPh'), onPick:pick, onRemove:rm })+(chosen.some(function(id){ return id!==S.me.id; }) ? '<p class="hint" style="margin:4px 0 0">'+esc(gd_('whoNote'))+'</p>' : '')+'</div>'; }
function gdOpt_(a, ic, b, s, attr, on){ return '<button class="gdOpt" data-gda="'+a+'" '+(attr||'')+'><span class="e" aria-hidden="true">'+ic+'</span><span><b>'+esc(b)+'</b>'+(s ? '<small>'+esc(s)+'</small>' : '')+'</span>'+(on ? '<span class="tick" aria-hidden="true">✓</span>' : '')+'</button>'; }
function gdQ_(){ var H=gdT_().sheet, r=gdParse_(H.text||''), key=H.to || r.to || 'in|', due=H.due!=null ? H.due : (r.due||H.due0||''); return { title:r.title, to:key, due:due, time:H.time!=null ? H.time : r.time, pri:H.pri||r.pri||4, who:(H.who!=null ? H.who : gdTeamCol_(key) && !r.who.length ? [S.me.id] : []).concat(r.who).filter(function(x, i, a){ return a.indexOf(x)===i; }) }; }
function gdGotHtml_(){ var r=gdParse_(gdT_().sheet.text||''), c=[]; if(r.due) c.push(gptWhen_({ due:r.due, time:r.time })); if(r.pri) c.push(gd_('p'+r.pri)); if(r.to){ var x=gdCols_().filter(function(y){ return y.key===r.to; })[0]; if(x) c.push('# '+x.title); } r.who.forEach(function(id){ c.push('@ '+firstName_(gptPerson_(id).name)); }); return c.length ? c.map(function(x){ return '<span>'+esc(x)+'</span>'; }).join('') : '<em>'+esc(gd_('qTry'))+'</em>'; }
/* Sub-tasks, as in Todoist (2 Jan 2027, Uriah): a heading with how many are done, folded with a tap, and one line to add the next */
var GD_PLUS='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>';
function gdSubsHtml_(x, H, can, dis){ var l=x.subs||[], shut=!!H.subShut; if(!l.length && !can) return '';
  return '<div class="gdSubH"><b>'+esc(gd_('steps'))+'</b>'+(l.length ? '<small>'+l.filter(function(s){ return s.done; }).length+'/'+l.length+'</small>' : '')+'<i></i>'+(l.length ? '<button class="fold" data-gda="subfold" aria-expanded="'+!shut+'" aria-label="'+esc(gd_('subFold'))+'"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></button>' : '')+'</div>'+
    (l.length && !shut ? '<div class="gdSubs">'+l.map(function(s, i){ return '<div class="gdSub'+(s.done?' dn':'')+'"><button class="gdCk'+(s.done?' on':'')+'" data-gda="sub" data-gdi="'+i+'" role="checkbox" aria-checked="'+!!s.done+'" aria-label="'+esc(s.text)+'"'+dis+'></button><span>'+esc(s.text)+'</span>'+(can ? '<button class="gptX" data-gda="subrm" data-gdi="'+i+'" aria-label="'+esc(gd_('del'))+'">×</button>' : '')+'</div>'; }).join('')+'</div>' : '')+
    (can ? '<div class="gdSubAdd"><button data-gda="subadd" aria-label="'+esc(gd_('addStep'))+'">'+GD_PLUS+'</button><input type="text" id="gdSubIn" maxlength="200" enterkeyhint="done" placeholder="'+esc(gd_('addStep'))+'" aria-label="'+esc(gd_('addStep'))+'" value="'+esc(H.sub||'')+'"></div>' : ''); }
function gdSheetHtml_(){
  var T=gdT_(), H=T.sheet, b='', lab=''; if(!H) return '';
  if(H.k==='quick'){ var q=gdQ_(), I=H.iss ? gdIssue_(H.iss) : null; lab=gd_('addT');
    b=(I ? '<h3>'+esc(gd_('iDo'))+'</h3><p class="gdLead">'+esc(gd_('iIs',{ t:I.title }))+'</p>' : '')+'<input type="text" id="gdQ" class="gdBig" maxlength="200" autocomplete="off" placeholder="'+esc(gd_('qPh'))+'" aria-label="'+esc(gd_('qPh'))+'" value="'+esc(H.text||'')+'"><div class="gdGot" id="gdGot">'+gdGotHtml_()+'</div>'+
      gdWhen_(gd_('when'), q, 'q', H.more, ['id="gdQDue"', 'id="gdQTime"'])+gdPriDots_(q.pri, 'qpri')+
      gdPick_('gdq', gdListOf_(q.to), q.who, function(id){ H.who=gdQ_().who.concat([id]); render(); }, function(id){ H.who=gdQ_().who.filter(function(x){ return x!==id; }); render(); }, gdInIds_(q.to))+
      '<div class="gdFs one">'+gdToSel_(q.to, 'id="gdQTo"')+'</div>'+
      '<label class="gdStarL"><input type="checkbox" id="gdQStar"'+(H.star?' checked':'')+'> ☆ '+esc(gd_('topAdd'))+'</label><button class="btn" id="gdQGo" data-gda="qgo"'+(H.busy?' disabled':'')+'>'+esc(gd_(H.busy ? 'saving' : 'save'))+'</button>'; }
  if(H.k==='task'){ var x=gdTask_(H.id); if(!x){ T.sheet=null; return ''; } var L=gptListById_(x.listId), it=pjTaskItem_(x), can=it.can, give=(L && L.canEdit) || pjShares_(x) || x.by===S.me.id, hm=gdHome_(x), ref='task|'+x.id, dis=can ? '' : ' disabled'; lab=x.title;
    b='<div class="gdHd p'+(x.pri||4)+'">'+gdCheck_(x)+'<input type="text" class="gdBig" data-gdf="title" maxlength="200" aria-label="'+esc(gd_('title'))+'" value="'+esc(x.title)+'"'+dis+'>'+gdStarHtml_(ref)+'</div>'+
      '<textarea data-gdf="notes" rows="2" maxlength="2000" placeholder="'+esc(gd_('notes'))+'" aria-label="'+esc(gd_('notes'))+'"'+dis+'>'+esc(x.notes||'')+'</textarea>'+(x.photo ? '<p>'+taskPhotoBtn_(x.id)+'</p>' : '')+learnBtnHtml_(x)+
      gdSubsHtml_(x, H, can, dis)+
      (give ? gdPick_('gdt', hm && gdHomeGp_(hm) ? gdListOf_(hm.k+'|'+hm.id) : L, x.assignees||[], function(id){ gdSave_({ id:x.id, assignees:(x.assignees||[]).concat([id]) }, function(){ showMsg(id===S.me.id ? gd_('added') : gd_('addedFor',{ name:firstName_(gptPerson_(id).name) })); }); }, function(id){ gdSave_({ id:x.id, assignees:(x.assignees||[]).filter(function(y){ return y!==id; }) }); }, hm ? gdInIds_(hm.k+'|'+hm.id) : []) : (x.assignees||[]).length ? '<div class="gdF"><span>'+esc(gd_('who'))+'</span><div class="gdLead">'+esc(x.assignees.map(function(id){ return gptPerson_(id).name; }).join(', '))+'</div></div>' : '')+
      (can ? gdWhen_(gd_('when'), x, 't', H.more, ['data-gdf="due"', 'data-gdf="time"'+(x.due?'':' disabled')])+gdPriDots_(x.pri, 'tpri')+'<div class="gdFs one">'+gdToSel_(hm ? hm.k+'|'+hm.id : gdInList_(x), 'data-gdf="to"')+'</div>' : '')+
      (x.stage==='stuck' && !x.done ? '<p class="gdNoteB" id="gdStuck">⚠️ '+esc(gd_('isStuckS'))+'</p>'+(can ? gdOpt_('unstuck', '✅', gd_('unstuck'), gd_('unstuckS')) : '') : gdOpt_('stuck', '⚠️', gd_('stuck'), gd_('stuckS')))+(give ? gdOpt_('del', '🗑', gd_('del'), '') : '')+(typeof chtBarHtml_==='function' ? chtBarHtml_('task', x) : '')+'<button class="btn" data-gda="close">'+esc(gd_('close'))+'</button>'; }
  if(H.k==='prio'){ var pk=ppickSplit_(H.key), r=pk[0]==='rock' ? rkFind_(pk[1]) : null, y=pk[0]==='project' ? gdProj_(pk[1]) : null, cur=r ? 'rock' : y ? gdPri_(y) : ''; if(!r && !y){ T.sheet=null; return ''; } lab=gd_('prQ');
    b='<h3>'+esc(gd_('prQ'))+'</h3><p class="gdLead">'+esc((r||y).title)+'</p>'+[['rock','Rock'],['urgent','Urgent'],['high','High'],['soon','Soon'],['normal','Normal']].map(function(v){ return gdOpt_('setpr', GD_PR_IC[v[0]], gd_('pr'+v[1]), gd_('pr'+v[1]+'S'), 'data-gdv="'+v[0]+'"', cur===v[0]); }).join(''); }
  if(H.k==='ppl'){ var pp=ppickSplit_(H.key), PL0=pp[0]==='list' ? gptListById_(pp[1]) : null, py=PL0 || (pp[0]==='rock' ? rkFind_(pp[1]) : gdProj_(pp[1])); if(!py){ T.sheet=null; return ''; } lab=gd_('pplAdd');
    b='<p class="gdLead">'+esc(PL0 ? gptTitle_(PL0) : py.title)+'</p>'+gdPplF_('gdpp', gptAll2_(py), py, function(ids){ if(PL0) return gdRun_('shareGpTaskList', [PL0.id, ids]); var it2=pjFind_(pp[0], pp[1]); if(it2) pjSave_(it2, { people:ids }); })+clbMinHtml_(gptAll2_(py), py)+'<button class="btn" data-gda="close">'+esc(gd_('close'))+'</button>'; }
  if(H.k==='shelf'){ lab=gd_('shelf'); b=gdShelfHtml_(H.kind); }
  if(H.k==='mv'){ var mp=gdProj_(ppickSplit_(H.key)[1]); if(!mp){ T.sheet=null; return ''; } lab=gd_('mvQ');
    var mk=pjKey_(mp), mine=!mp.owner || mp.owner===S.me.id, whoN=mine ? '' : firstName_(staffName_(mp.owner)), mts=pjTeams_().filter(function(o){ return o.key!==mk; }), ownT=pjOwn_(),
      near=mts.filter(function(o){ var q=o.key.split('|'); return mts.length<=6 || (q[0]===S.me.campus && ownT.indexOf(q[1]+'|'+q[2])>-1); }), rest=mts.filter(function(o){ return near.indexOf(o)<0; });
    b='<h3>'+esc(gd_('mvQ'))+'</h3><p class="gdLead">'+esc(mp.title)+'</p>'+(gdOwn_(mp) || (!mine && !whoN) ? '' : gdOpt_('mvto', '👤', mine ? gd_('mvMe') : gd_('mvOwn',{ name:whoN }), mine ? gd_('mvMeS') : gd_('mvOwnS',{ name:whoN }), 'data-gdv="me"'))+
      near.map(function(o){ return gdOpt_('mvto', '👥', o.name, '', 'data-gdv="'+esc(o.key)+'"'); }).join('')+
      (rest.length ? '<label class="gdF"><span>'+esc(gd_('mvTeams'))+'</span><select id="gdMvSel"><option value="">'+esc(gd_('mvPick'))+'</option>'+rest.map(function(o){ return '<option value="'+esc(o.key)+'">'+esc(o.name)+'</option>'; }).join('')+'</select></label>' : ''); }
  if(H.k==='edit'){ var z=pjFind_.apply(null, ppickSplit_(H.key)); if(!z){ T.sheet=null; return ''; } lab=z.title; var EL=gdListOf_(H.key), rk=z.k==='rock', yy=rk ? rkFind_(z.id) : gdProj_(z.id), ek=pjKey_(yy);
    b='<h3>'+esc(gd_('editP'))+'</h3><label class="gdF"><span>'+esc(gd_('pNm'))+'</span><input type="text" id="gdEName" maxlength="120" value="'+esc(H.text!=null ? H.text : z.title)+'"></label>'+
      '<div class="gdF"><span>'+esc(gd_('kindQ'))+'</span><div class="gdActs"><button class="gdPill'+(rk?'':' on')+'" data-gda="setpr" data-gdkey="'+esc(H.key)+'" data-gdv="normal" aria-pressed="'+!rk+'"'+(rk && z.can ? '' : ' disabled')+'>📁 '+esc(gd_('project'))+'</button><button class="gdPill'+(rk?' on':'')+'" data-gda="setpr" data-gdkey="'+esc(H.key)+'" data-gdv="rock" aria-pressed="'+rk+'"'+(!rk && z.can && gdMayRock_(gdOwn_(yy) ? 'me' : ek) ? '' : ' disabled')+'>🪨 '+esc(gd_('rock'))+'</button>'+(!rk && z.can && gdBoss_(yy) && (!yy.owner || yy.owner===S.me.id) ? '<button class="gdPill" data-gda="tolist" data-gdkey="'+esc(H.key)+'" aria-pressed="false">📝 '+esc(gd_('listK'))+'</button>' : '')+'</div></div>'+
      (gdOwn_(yy) || !gdBoss_(yy) ? '' : gdPick1_('gde', EL, z.owner, function(id){ H.owner=id; pjSave_(z, { owner:id }, null); }, gd_('whoLeads')))+
      (rk ? '<p class="gdLead">'+esc(gd_('rockDay',{ m:gdQEnd_(yy) }))+'</p>' : '<label class="gdF"><span>'+esc(gd_('whoseIt'))+'</span><select id="gdETeam"'+(z.can && gdBoss_(yy)?'':' disabled')+'>'+gdTeamOpts_(gdOwn_(yy) ? 'me' : ek, yy)+'</select></label>'+gdWhen_(gd_('finBy'), yy, 'e', H.more, ['data-gde="due"', 'data-gde="time"'+(yy.due?'':' disabled')])+gdProjDots_(gdPri_(yy), H.key, z.can))+
      '<label class="gdF"><span>'+esc(gd_('notesQ'))+'</span><textarea id="gdENote" rows="3" maxlength="1200">'+esc(H.note!=null ? H.note : (yy.note||''))+'</textarea></label><button class="btn" data-gda="ego">'+esc(gd_('close'))+'</button>'; }
  if(H.k==='editl'){ var le=gptListById_(ppickSplit_(H.key)[1]); if(!le){ T.sheet=null; return ''; } lab=gptTitle_(le);
    b='<h3>'+esc(gd_('editP'))+'</h3><label class="gdF"><span>'+esc(gd_('listQ'))+'</span><input type="text" id="gdLName" maxlength="80" value="'+esc(H.text!=null ? H.text : le.title)+'"></label>'+gdShareF_('gdl', gptAll2_(le), function(ids){ gdRun_('shareGpTaskList', [le.id, ids]); })+'<button class="btn" data-gda="lgo">'+esc(gd_('close'))+'</button>'; }
  if(H.k==='newp') { b=gdNewSheet_(H); lab=gd_('newW'); }
  if(H.k==='filt'){ var tms=pjTeams_(), sh=T.show||'in'; lab=gd_('show');
    b='<h3>'+esc(gd_('show'))+'</h3>'+[['in',gd_('shIn'),gd_('shInX')],['all',gd_(pjLeads_() ? 'shAllL' : 'shAll'),gd_('shAllX')]].map(function(o){ return '<button class="gdBox'+(sh===o[0]?' on':'')+'" data-gda="show" data-gdv="'+o[0]+'" aria-pressed="'+(sh===o[0])+'"><b>'+esc(o[1])+'</b><small>'+esc(o[2])+'</small></button>'; }).join('')+
      (tms.length<2 ? '' : tms.length>8 ? '<label class="gdF"><span>'+esc(gd_('shOne'))+'</span><select id="gdTeam"><option value="">'+esc(gd_('pickT'))+'</option>'+tms.map(function(o){ return '<option value="'+esc(o.key)+'"'+(sh===o.key?' selected':'')+'>'+esc(o.name)+'</option>'; }).join('')+'</select></label>' : '<div class="gdF"><span>'+esc(gd_('shOne'))+'</span><div class="gdActs">'+tms.map(function(o){ return '<button class="gdPill'+(sh===o.key?' on':'')+'" data-gda="show" data-gdv="'+esc(o.key)+'" aria-pressed="'+(sh===o.key)+'">'+esc(o.name)+'</button>'; }).join('')+'</div></div>')+
      '<div class="gdF"><span>'+esc(gd_('prio'))+'</span><div class="gdActs">'+[['','any'],['r','rocks'],['1','p1'],['2','p2'],['3','p3'],['4','p4']].map(function(o){ var on=(T.pf||'')===o[0]; return '<button class="gdPill'+(on?' on':'')+'" data-gda="pf" data-gdv="'+o[0]+'" aria-pressed="'+on+'">'+(o[0]==='r' ? '🪨 ' : o[0] ? '<i class="gdDt p'+o[0]+'" aria-hidden="true"></i>' : '')+esc(gd_(o[1]))+'</button>'; }).join('')+'</div></div>'; }
  if(H.k==='putin'){ var pt=gdTask_(H.id), PL=pt && gptListById_(pt.listId); if(!PL){ T.sheet=null; return ''; } lab=gd_('putIn');
    var into=gdRocksOf_('now').concat(gdRocksOf_('next')).map(function(r){ return ['rock', r]; }).concat(((pjT_().d||{}).projects||[]).filter(function(q){ return !q.lead; }).map(function(q){ return ['project', q]; })).filter(function(q){ var w=q[1]; return w.status!=='done' && w.campus===PL.campus && w.dept===PL.dept && (!PL.ministry || !w.ministry || w.ministry===PL.ministry); });
    b='<h3>'+esc(gd_('putQ',{ t:pt.title }))+'</h3>'+(into.map(function(q){ return '<button class="gdBox '+gdDc_(q[0], q[1])+'" data-gda="put" data-gdkey="'+q[0]+'|'+esc(q[1].id)+'"><b>'+gdPic_(q[0], q[1])+' '+esc(q[1].title)+'</b><small>'+esc(pjTeamName_(q[1]))+'</small></button>'; }).join('') || '<p class="gdNone">'+esc(gd_('putNo'))+'</p>'); }
  if(H.k==='newi' || H.k==='solve'){ lab=gd_(H.k==='newi' ? 'iQ' : 'iWhat'); var si=H.k==='solve' && gdIssue_(H.id);
    b='<h3>'+esc(gd_(H.k==='newi' ? 'iQ' : 'iSolved'))+'</h3>'+(si ? '<p class="gdLead">'+esc(si.title)+'</p>' : '')+'<input type="text" id="gdIIn" class="gdBig" maxlength="200" placeholder="'+esc(gd_(H.k==='newi' ? 'iQ' : 'iWhat'))+'" aria-label="'+esc(lab)+'" value="'+esc(H.text||'')+'">'+(H.k==='newi' ? '<div class="gdF"><span>'+esc(gd_('iWho'))+'</span><div class="gdActs" id="gdIFor">'+gdIFor_().map(function(z){ return '<button class="gdPill'+((H.team||'me')===z[0] ? ' on' : '')+'" data-gda="ifor" data-gdv="'+esc(z[0])+'" aria-pressed="'+((H.team||'me')===z[0])+'">'+esc(z[1])+'</button>'; }).join('')+'</div><small class="gdIForS">'+esc(gd_((H.team||'me')==='me' ? 'iForMe' : 'iForTeam'))+'</small></div>' : '')+'<button class="btn" data-gda="'+(H.k==='newi' ? 'igo' : 'sgo')+'">'+esc(gd_(H.k==='newi' ? 'iAdd' : 'iSolved'))+'</button>'; }
  if(H.k==='swap'){ lab=gd_('full'); b='<h3>'+esc(gd_('full'))+'</h3><p class="gdLead">'+esc(gd_('fullQ'))+'</p>'+gdTop_().map(function(g, i){ return gdOpt_('swap', '★', g.text, '', 'data-gdi="'+i+'"'); }).join('')+'<button class="btn ghost" data-gda="close">'+esc(gd_('keep3'))+'</button>'; }
  if(H.k==='pick3'){ lab=gd_('top'); var used={}; gdTop_().forEach(function(g){ used[g.ref]=1; });
    var ro=gdRocks_('now').filter(function(q){ return q.status!=='done'; }).map(function(q){ return ['rock|'+q.id, '🪨', q.title, gd_('rock')]; }), po=gdProjs_().filter(function(q){ return q.status!=='done' && (q.owner===S.me.id || gdPn_(q)<3); }).map(function(q){ return ['project|'+q.id, '📁', q.title, gd_('project')]; }),
      to=gdLive_().filter(function(q){ return !q.done && gdMine_(q); }).sort(function(a, c){ return (a.learn?1:0)-(c.learn?1:0) || (a.due||'9').localeCompare(c.due||'9') || (a.pri||4)-(c.pri||4); }).slice(0, 25).map(function(q){ return ['task|'+q.id, '○', q.title, [gptWhen_(q), (gdHomeName_(q)||{ title:gd_('inbox') }).title].filter(Boolean).join(' · ')]; });
    b='<h3>'+esc(gd_('top'))+'</h3><p class="gdLead">'+esc(gd_('topQ'))+'</p>'+ro.concat(po, to).filter(function(q){ return !used[q[0]]; }).map(function(q){ return gdOpt_('star', q[1], q[2], q[3], 'data-gdref="'+esc(q[0])+'"'); }).join(''); }
  /* a sheet you type in sits at the TOP of the screen with its button in its head (30 Dec 2026, Andrew: "it pushes it up so they can't see what
     you're typing"): the keyboard comes up under it, so nothing has to move, and Add / Done is never behind the keyboard */
  if(GD_TYPE[H.k]){ var btn=''; b=b.replace(/<button class="btn"([^>]*data-gda="(?:qgo|pgo|ego|lgo|igo|sgo|close)"[^>]*)>([^<]*)<\/button>/, function(m, at, tx){ btn='<button class="btn"'+at+'>'+(/"(?:qgo|pgo|igo)"/.test(at) && !H.busy ? esc(gd_('addBtn')) : tx)+'</button>'; return ''; });
    if(!H.iss) b=b.replace(/^<h3>[^<]*<\/h3>/, ''); var tt=H.k==='newp' ? gd_(H.kind==='list' ? 'newL' : H.kind==='rock' ? 'newR' : 'newPj') : H.k==='task' ? gd_('task') : H.k==='edit' || H.k==='editl' ? gd_('editP') : H.k==='solve' ? gd_('iSolved') : lab;
    var kinds=''; if(H.k==='newp') b=b.replace(/<div class="gdKinds"[\s\S]*?<\/div>/, function(m){ kinds=m; return ''; });   // Project | Rock | List stays in the head: with the keyboard up the sheet scrolled it away
    b='<div class="gdTopH">'+(['task','edit','editl','ppl'].indexOf(H.k)>-1 ? '<span></span>' : '<button class="gdX" data-gda="close" aria-label="'+esc(gd_('cancel'))+'">✕</button>')+'<b>'+esc(tt)+'</b>'+btn+kinds+'</div>'+b; }
  return '<div class="scrim gdScrim" data-gda="close"></div><div class="gtSheet gdSheet'+(GD_TYPE[H.k]?' gdType':'')+'" id="gdSheet" role="dialog" aria-label="'+esc(lab)+'">'+b+'</div>';
}
var GD_TYPE={ ppl:1, quick:1, task:1, newp:1, edit:1, editl:1, newi:1, solve:1 };
/* a choice in the sheet (a day, a priority, a kind) while a box has the keyboard up: everything round that box is drawn again and the box itself
   is left alone — drawing it all dropped the keyboard and the sheet jumped down and up again */
function gdDraw_(){
  var sh=document.getElementById('gdSheet'), el=document.activeElement, id=el && (el.id ? '#'+el.id : el.getAttribute && el.getAttribute('data-gdf') ? '[data-gdf="'+el.getAttribute('data-gdf')+'"]' : '');
  if(!sh || !gdT_().sheet || !id || !sh.contains(el) || !/^(INPUT|TEXTAREA)$/.test(el.tagName) || /^(checkbox|date|time)$/.test(el.type) || el.closest('.ppick')) return render();
  var tmp=document.createElement('div'), top=function(n, root){ while(n && n.parentNode!==root) n=n.parentNode; return n; }, y=sh.scrollTop; tmp.innerHTML=gdSheetHtml_();
  var ns=tmp.querySelector('#gdSheet'), hit=ns && ns.querySelector(id), a=top(el, sh), b=hit && top(hit, ns); if(!b) return render();
  while(sh.firstChild!==a) sh.removeChild(sh.firstChild); while(sh.lastChild!==a) sh.removeChild(sh.lastChild);
  while(ns.firstChild!==b) sh.insertBefore(ns.firstChild, a); var sp=a!==el && a.querySelector('span'), sq=b!==hit && b.querySelector('span'); if(sp && sq && !sp.contains(el)) sp.textContent=sq.textContent; if(hit.placeholder) el.placeholder=hit.placeholder;
  ns.removeChild(b); while(ns.firstChild) sh.appendChild(ns.firstChild);
  sh.scrollTop=y; bindPeoplePick_(); }
/* the box just tapped comes up under the sheet's head at once, before the phone goes looking for room for it */
var _gdTyping=false;
function gdRoom_(el){
  var fine=!(window.matchMedia && matchMedia('(pointer: coarse)').matches);
  if(el && el.id==='gdAddIn' && !fine){ document.body.classList.add('gdTyping'); var y=el.getBoundingClientRect().top; if(y>window.innerHeight*.3 || y<60) window.scrollBy(0, y-72); return; }   // on a project's own page
  if(fine && el && el.closest && el.closest('#gdSheet.gdType') && el.scrollIntoView){ try { el.scrollIntoView({ block:'nearest' }); } catch(e){} return; }
  var sh=el && el.closest && el.closest('#gdSheet.gdType'); if(!sh || !/^(INPUT|TEXTAREA)$/.test(el.tagName) || /^(checkbox|date|time)$/.test(el.type)) return;
  document.body.classList.add('gdTyping'); var hd=sh.querySelector('.gdTopH'), gap=el.getBoundingClientRect().top-sh.getBoundingClientRect().top-(hd ? hd.offsetHeight : 0)-34; if(gap>90 || gap<0) sh.scrollTop+=gap; }
function gdPick1_(key, L, cur, pick, lb){ return '<div class="gdF"><span>'+esc(lb||gd_('who'))+'</span>'+ppickHtml_({ key:key, people:ppickPeopleFor_(L), chosen:cur ? [cur] : [], placeholder:gd_('whoPh'), onPick:pick, onRemove:function(){ pick(''); } })+'</div>'; }
/* the new sheet: a project, a rock or a list */
function gdQEnd_(r){ var Q=r && r.q ? r : rkQ_('now'), d=mondayOfWeek_(Math.min(52, Q.q*13), Q.year); d.setDate(d.getDate()+3); return d.toLocaleDateString(LANG==='km'?'km-KH':'en-GB', { month:'long' }); }
function gdTeamOpts_(cur, y){ var l=(y && y.owner && y.owner!==S.me.id && cur!=='me' ? [] : [{ key:'me', name:gd_('meP') }]).concat(pjTeams_());   /* to its owner alone: Move */ if(y && cur!=='me' && !l.some(function(o){ return o.key===cur; })) l.push({ key:cur, name:pjTeamName_(y) }); return l.map(function(o){ return '<option value="'+esc(o.key)+'"'+(o.key===cur?' selected':'')+'>'+esc(o.name)+'</option>'; }).join(''); }
function gdRockN_(key){ var Q=rkQ_('now'); return rocksAll_().filter(function(r){ return r.year===Q.year && r.q===Q.q && r.status!=='done' && pjKey_(r)===key; }).length; }
function gdShareF_(key, ids, set){ return '<div class="gdF"><span>'+esc(gd_('shareQ'))+'</span>'+ppickHtml_({ key:key, people:ppickPeopleFor_(null, true), chosen:ids, multi:true, placeholder:gd_('whoPh'), onPick:function(id){ set(ids.concat([id])); }, onRemove:function(id){ set(ids.filter(function(x){ return x!==id; })); } })+'</div><p class="gdNoteB">'+esc(gd_(ids.length ? 'shareOn' : 'shareNo'))+'</p>'; }
/* add people: to a list, a project or a rock. A private one says that they will see it */
function gdPplF_(key, ids, y, set){ var hid=[S.me.id].concat(y && y.owner ? [y.owner] : []); return '<div class="gdF"><span>'+esc(gd_('pplQ'))+'</span>'+ppickHtml_({ key:key, people:ppickPeopleFor_(null, true).filter(function(p){ return hid.indexOf(p.id)===-1 || ids.indexOf(p.id)>-1; }), chosen:ids, multi:true, placeholder:gd_('whoPh'), waiting:(y && y.invited)||[], onPick:function(id){ set(ids.concat([id])); }, onRemove:function(id){ set(ids.filter(function(x){ return x!==id; })); } })+'</div><p class="gdNoteB">'+esc(gd_('pplS'))+'</p>'; }
function gdNewSheet_(H){
  var k=H.kind||'project', ct=H.team || gdDefTeam_(), n=k==='rock' && ct!=='me' ? gdRockN_(ct) : 0, full=n>=GD_ROCKS || (k==='rock' && !gdMayRock_(ct)), v=function(id, x, ph){ return ' id="'+id+'" value="'+esc(x||'')+'" placeholder="'+esc(ph)+'"'; };
  var h='<h3>'+esc(gd_('newW'))+'</h3><div class="gdKinds" role="radiogroup">'+[['project','📁','project','projX'],['rock','🪨','rock','rockX'],['list','📝','listK','listX']].map(function(o){ return '<button class="gdBox'+(k===o[0]?' on':'')+'" data-gda="nk" data-gdv="'+o[0]+'" role="radio" aria-checked="'+(k===o[0])+'"><b>'+o[1]+' '+esc(gd_(o[2]))+'</b><small>'+esc(gd_(o[3]))+'</small></button>'; }).join('')+'</div>'+
    '<label class="gdF"><span>'+esc(k==='rock' ? gd_('rockQ',{ m:gdQEnd_() }) : gd_(k==='list' ? 'listQ' : 'pName'))+'</span><input type="text" maxlength="'+(k==='list' ? 80 : 120)+'" autocomplete="off"'+v('gdPName', H.text, gd_(k==='rock' ? 'rockPh' : k==='list' ? 'listPh' : 'projPh'))+'></label>';
  if(k==='list') return h+gdShareF_('gdn', H.ww||[], function(ids){ H.ww=ids; render(); })+'<button class="btn" data-gda="pgo"'+(H.busy?' disabled':'')+'>'+esc(gd_(H.busy ? 'saving' : 'addL'))+'</button>';
  h+='<label class="gdF"><span>'+esc(gd_('whoseIt'))+'</span><select id="gdPTeam">'+gdTeamOpts_(ct)+'</select></label>'+
    (k==='rock' ? '<p class="gdNoteB'+(full?' full':'')+'">'+esc(ct==='me' ? gd_('rockMe') : !gdMayRock_(ct) ? gd_('rockLead') : full ? gd_('rockFull',{ m:GD_ROCKS }) : gd_('rockSee',{ n:n, m:GD_ROCKS }))+'</p>' : gdWhen_(gd_('finBy'), H, 'n', H.more, ['data-gdn="due"', 'data-gdn="time"'])+gdPriDots_(H.pri, 'npri'));
  if(!full) h+=gdPplF_('gdn', H.ww||[], null, function(ids){ H.ww=ids; render(); });
  return h+(full ? '<button class="btn" data-gda="nk" data-gdv="project">'+esc(gd_('asProj'))+'</button>' : '<label class="gdF"><span>'+esc(gd_('first'))+'</span><textarea id="gdPFirst" rows="2" placeholder="'+esc(gd_('firstPh'))+'">'+esc(H.first||'')+'</textarea></label><button class="btn" data-gda="pgo"'+(H.busy?' disabled':'')+'>'+esc(gd_(H.busy ? 'saving' : k==='rock' ? 'addR' : 'addP'))+'</button>');
}
function gdDefTeam_(){ var T=gdT_(), l=pjTeams_(); if(T.kt==='own') return 'me'; if(l.some(function(o){ return o.key===T.show; })) return T.show; var own=pjOwn_()[0]; return own ? S.me.campus+'|'+own : 'me'; }

/* "Call the printer tomorrow 3pm p1 #booklet @dara" → what it says. Weekday names in full, or mon–fri; Khmer today and tomorrow. */
function gdParse_(s){
  var r={ title:String(s||''), due:'', time:'', pri:0, to:'', who:[] }, m, cut=function(x){ r.title=r.title.replace(x, ' '); }, D=['sunday','monday','tuesday','wednesday','thursday','friday','saturday'];
  if((m=/(^|\s)(today|tomorrow|tmr)(?=\s|$)/i.exec(r.title))){ r.due=gdDay_(/today/i.test(m[2]) ? 0 : 1); cut(m[0]); }
  else if((m=/ថ្ងៃស្អែក|ស្អែក/.exec(r.title))){ r.due=gdDay_(1); cut(m[0]); } else if((m=/ថ្ងៃនេះ/.exec(r.title))){ r.due=gdDay_(0); cut(m[0]); }
  else if((m=/(^|\s)(?:(?:on|next)\s+)?(sunday|monday|tuesday|wednesday|thursday|friday|saturday|mon|tue|wed|thu|fri)(?=\s|$)/i.exec(r.title))){ var w=D.map(function(d){ return d.slice(0, 3); }).indexOf(m[2].slice(0, 3).toLowerCase()), now=new Date(todayStr()+'T12:00:00').getDay(); r.due=gdDay_(((w-now+7)%7)||7); cut(m[0]); }
  if((m=/(^|\s)(?:at\s+)?(\d{1,2})(?::(\d{2}))?\s*(am|pm)(?=\s|$)/i.exec(r.title)) && +m[2]>=1 && +m[2]<=12 && +(m[3]||0)<60){ var hh=(+m[2]%12)+(/pm/i.test(m[4]) ? 12 : 0); r.time=('0'+hh).slice(-2)+':'+(m[3]||'00'); if(!r.due) r.due=gdDay_(0); cut(m[0]); }
  if((m=/(^|\s)[pP!]([1-4])(?=\s|$)/.exec(r.title))){ r.pri=+m[2]; cut(m[0]); }
  if((m=/(^|\s)#(\S+)/.exec(r.title))){ var k=m[2].toLowerCase(), c=S.gpt && pjT_().d ? gdCols_().filter(function(x){ return x.key!=='in|' && x.title.toLowerCase().indexOf(k)>-1; })[0] : null; if(c){ r.to=c.key; cut(m[0]); } }
  var re=/(^|\s)@(\S+)/g, hits=[]; while((m=re.exec(r.title))){ hits.push(m); if(re.lastIndex===m.index) re.lastIndex++; }
  hits.forEach(function(h){ var n=h[2].toLowerCase(), all=(S.roster||[]).filter(function(p){ return p.campus===S.me.campus; }), p=all.filter(function(q){ return firstName_(q.name).toLowerCase()===n; }), g=p.length===1 ? p : p.length ? [] : all.filter(function(q){ return String(q.name).toLowerCase().replace(/\s+/g,'').indexOf(n)===0; }); if(g.length===1){ r.who.push(g[0].id); cut(h[0]); } });
  r.title=r.title.replace(/\s+/g, ' ').trim(); return r;
}

/* ---------- saving ---------- */
/* one after another, and only the last answer is taken: an earlier one doesn't know the taps after it, and would put them back for a moment */
var _gdQ=[], _gdQOn=false;
function gdSave_(x, after, undo){ _gdQ.push([x, after, undo]); if(!_gdQOn) gdSaveNext_(); }
function gdSaveNext_(){
  var q=_gdQ.shift(); if(!q){ _gdQOn=false; return; } _gdQOn=true;
  var end=function(d, msg){ if(d && d.ok){ if(!_gdQ.length) gptTake_(d); if(q[1]) q[1](d); } else { if(q[2]) q[2](); showMsg(msg); } if(!_gdQ.length) gdAgain_(); gdSaveNext_(); };
  if(!S.auth || !S.auth.user){ _gdQ=[]; _gdQOn=false; return; }
  run('saveGpTask',[S.auth.user, S.auth.pin, q[0]],function(d){ end(d, gd_('notSaved')); }, function(){ end(null, t('No connection — try again when you are online.')); });
}
/* finishing something should feel good (30 Dec 2026, Uriah): sparks from the circle, the words struck through, the row slides off, and only then is
   the page drawn again. The last one for today gets confetti. Drawn outside the page, so a redraw can't cut it short. */
function gdSparks_(el){
  if(!el || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) return;
  var r=el.getBoundingClientRect(), b=document.createElement('div'), C=['var(--good)','var(--amber)','var(--accent)']; b.className='gdSparks'; b.setAttribute('aria-hidden','true'); b.style.left=(r.left+r.width/2)+'px'; b.style.top=(r.top+r.height/2)+'px';
  for(var i=0;i<10;i++){ var s=document.createElement('i'), a=i*Math.PI/5; s.style.background=C[i%3]; s.style.setProperty('--x', Math.round(Math.cos(a)*(i%2?30:42))+'px'); s.style.setProperty('--y', Math.round(Math.sin(a)*(i%2?30:42))+'px'); b.appendChild(s); }
  document.body.appendChild(b); setTimeout(function(){ b.remove(); }, 800);
}
function gdLeft_(){ var td=todayStr(); return gdLive_().filter(function(x){ return !x.done && gdMine_(x) && x.due && x.due<=td; }).length; }
function gdTick_(id){
  var x=gdTask_(id), wait=S.gdTickMs!=null ? S.gdTickMs : navigator.webdriver ? 0 : 620, ck=null, row; if(!x || x.going) return;
  if(!x.done && wait){ document.querySelectorAll('[data-gda="tick"]').forEach(function(b){ if(!ck && b.getAttribute('data-gdid')===id && b.offsetWidth) ck=b; }); }
  if(!ck) return gdTickNow_(id);
  x.going=true; ck.classList.add('on','pop'); gdSparks_(ck); row=ck.closest('.gdTask, .gdT3, .gdNdR, .gdSub'); if(row) row.classList.add('gdGone');
  setTimeout(function(){ delete x.going; var due=x.due && x.due<=todayStr() && gdMine_(x); gdTickNow_(id); if(due && !gdLeft_()){ if(typeof gpConfetti==='function') gpConfetti(); showMsg(gd_('allToday')); } }, wait);
}
function gdTickNow_(id){ var x=gdTask_(id); if(!x) return; var was=x.done, st=x.stage; gpTap(); x.done=!was; x.doneAt=x.done ? new Date().toISOString() : ''; if(x.done) x.stage='';
  if(x.done && gdTopHas_('task|'+id) && typeof gpConfetti==='function') gpConfetti();
  render(); gdSave_({ id:id, done:x.done }, null, function(){ x.done=was; x.stage=st; });
  if(x.done && !gdT_().sheet && !gpAskNative_()) gpUndo_(gd_('ticked',{ t:x.title.length>32 ? x.title.slice(0, 31)+'…' : x.title }), function(){}, function(){ var y=gdTask_(id); if(y && y.done) gdTick_(id); }); }
function gdLineGo_(){   // the box on a project's page
  var i=document.getElementById('gdAddIn'), T=gdT_(), key=i && i.getAttribute('data-gdkey'), v=i && i.value.trim(); if(!v) { if(i) i.focus(); return; }
  var r=gdParse_(v), to=r.to || key, p=ppickSplit_(to), L=gdListOf_(to), who=(gdTeamCol_(to) && !r.who.length ? [S.me.id] : []).concat(r.who); if(!r.title){ showMsg(gd_('need')); return; }
  var x={ title:r.title, due:r.due, time:r.due ? r.time||'' : '', pri:r.pri||4, assignees:who, rid:pjRid_() }; if(p[0]==='project') x.projId=p[1]; else if(p[0]==='rock') x.rockId=p[1]; else x.listId=(L || gptMain_() || {}).id;
  i.value=''; (T.line=T.line||{})[key]=''; i.focus(); gpTap();
  gdSave_(x, function(){ var o=who.filter(function(id){ return id!==S.me.id; })[0]; if(o || to!==key) showMsg(o ? gd_('addedFor',{ name:firstName_(gptPerson_(o).name) }) : gd_('added')); }, function(){ T.line[key]=v; var j=document.getElementById('gdAddIn'); if(j && !j.value) j.value=v; }); }
function gdPut_(id, key){   // a task into another column
  var x=gdTask_(id), p=ppickSplit_(key); if(!x) return; var y={ id:id, projId:'', rockId:'' }, L=gdListOf_(key), was={ projId:x.projId, rockId:x.rockId, listId:x.listId };
  if(p[0]==='project') y={ id:id, projId:p[1] }; else if(p[0]==='rock') y={ id:id, projId:'', rockId:p[1] };
  if(p[0]!=='in' && L && L.canEdit && L.id!==x.listId) y.listId=L.id;
  if(p[0]==='in' && !gdInbox_(x) && !(x.assignees||[]).length) y.assignees=[S.me.id];
  if(p[0]!=='in' && gdTeamCol_(key) && !(x.assignees||[]).length && gdMine_(x)) y.assignees=[S.me.id];   // mine stays mine when it moves into a team's project
  x.projId=y.projId||''; x.rockId=y.rockId||''; render();
  var c=gdCols_().filter(function(q){ return q.key===key; })[0];
  gdSave_(y, function(){ if(c) showMsg(gd_('moved',{ name:c.title })); }, function(){ x.projId=was.projId; x.rockId=was.rockId; });
}
function gdGoals_(items, msg){ if(S.busy) return; S.busy=true; var T=gdT_(); if(T.sheet && ['swap','pick3'].indexOf(T.sheet.k)>-1) T.sheet=null;
  gpSaveGoals_(thisWeek(), items.map(function(i){ return { text:i.text, pct:goalItemPct(i), metricKey:i.metricKey||'', ref:i.ref||'' }; }), function(ok){ S.busy=false; if(ok && msg) showMsg(msg); render(); }); }
function gdRefName_(ref){ var p=ppickSplit_(ref), y=p[0]==='task' ? gdTask_(p[1]) : p[0]==='rock' ? rkFind_(p[1]) : gdProj_(p[1]); return y ? y.title : ''; }
function gdStar_(ref){ var l=gdTop_(), n=gdRefName_(ref); gpTap();
  if(gdTopHas_(ref)) return gdGoals_(l.filter(function(i){ return i.ref!==ref; }), gd_('topOut'));
  if(!n) return; if(l.length>=3){ gdT_().sheet={ k:'swap', ref:ref }; render(); return; }
  gdGoals_(l.concat([{ text:n, pct:0, metricKey:'', ref:ref }]), gd_('topIn')); }
function gdQuickGo_(){
  var T=gdT_(), H=T.sheet; if(!H || H.busy) return; var q=gdQ_(), p=ppickSplit_(q.to); if(!q.title){ showMsg(gd_('need')); return; }
  var L=gdListOf_(q.to), x={ title:q.title, due:q.due, time:q.due ? q.time||'' : '', pri:q.pri, assignees:q.who, rid:H.rid||(H.rid=pjRid_()) };
  if(p[0]==='project') x.projId=p[1]; else if(p[0]==='rock') x.rockId=p[1]; else { if(!L) L=gptMain_(); if(!L){ showMsg(gd_('notSaved')); return; } x.listId=L.id; }
  if(H.iss && p[0]==='in'){ var I0=gdIssue_(H.iss), IL=I0 && gdListOf_iss_(I0); if(IL){ x.listId=IL.id; if(!x.assignees.length) x.assignees=[S.me.id]; } }
  H.busy=true; render(); var other=q.who.filter(function(id){ return id!==S.me.id; })[0];
  gdSave_(x, function(d){ var iss=H.iss; T.sheet=null; showMsg(iss ? gd_('iNow') : other ? gd_('addedFor',{ name:firstName_(gptPerson_(other).name) }) : gd_('added'));
      if(H.star && d.saved) setTimeout(function(){ if(!gdTopHas_('task|'+d.saved)) gdStar_('task|'+d.saved); }, 0);
      if(iss) pjCall_('saveIssue', { id:iss, status:'solved', decision:gd_('iTaskOf',{ t:q.title }) }); },   // the task is made first: a failure half way leaves the issue open, never lost
    function(){ H.busy=false; });
}
function gdListOf_iss_(i){ if(i.dept===ME_ROCK) return gptMain_(); return ((S.gpt||{}).lists||[]).filter(function(L){ return L.canEdit && L.campus===i.campus && L.dept===i.dept && (i.ministry && i.level!=='dept' ? L.scope==='ministry' && L.ministry===i.ministry : L.scope==='dept'); })[0] || gptMain_(); }
function gdMoveP_(to){   // a project to another team, or to its owner alone
  var T=gdT_(), y=T.sheet && gdProj_(ppickSplit_(T.sheet.key)[1]), k=String(to||'').split('|'); if(!y || !to) return;
  if(to==='me' && y.owner && y.owner!==S.me.id && !gpAsk_(gd_('mvAsk',{ t:y.title, name:firstName_(staffName_(y.owner)) }))) return;
  pjCall_('saveProject', Object.assign({ id:y.id }, to==='me' ? { dept:ME_ROCK } : { campus:k[0], dept:k[1], ministry:k[2]||'' }), function(){ T.sheet=null; if(!gdProj_(y.id)) T.at=''; else T.kt=to==='me' ? 'own' : 'team'; showMsg(gd_('movedT')); gptLoad_(); });
}
function gdSetPri_(v, key){   // from the sheet, or straight from the project's page (key)
  var T=gdT_(), H=T.sheet && T.sheet.k==='prio' ? T.sheet : { key:key||'' }, E=T.sheet && T.sheet.k==='edit' ? T.sheet : null, stay=function(k){ T.sheet=E ? { k:'edit', key:k, text:E.text, note:E.note } : null; }, p=ppickSplit_(H.key), Q=rkQ_('now');
  if(p[0]==='project'){ var y=gdProj_(p[1]); if(!y) return;
    if(v!=='rock'){ if(gdPri_(y)===v){ stay(H.key); return; } return pjCall_('saveProject', { id:y.id, pri:v }, function(){ stay(H.key); }); }
    var n=y.dept===ME_ROCK ? 0 : rocksAll_().filter(function(r){ return r.year===Q.year && r.q===Q.q && r.status!=='done' && rkKey_(r.campus, r.dept, r.ministry)===rkKey_(y.campus, y.dept, y.ministry); }).length;
    if(n>=GD_ROCKS){ showMsg(gd_('max',{ n:n })); return; }
    return pjCall_('projConvert', { kind:'project', id:y.id, to:'rock', year:Q.year, q:Q.q }, function(d){ gdBecame_(H.key, d); if(d.made) stay('rock|'+d.made.id); showMsg(gd_('nowRock')); }); }
  var r=rkFind_(p[1]); if(!r || v==='rock'){ if(!E) T.sheet=null; render(); return; } if(r.learn){ showMsg(gd_('learnR')); return; }
  if((!T.sheet || E) && !gpAsk_(gd_('unRock'))) return;
  pjCall_('projConvert', { kind:'rock', id:r.id, to:'project' }, function(d){ gdBecame_(H.key, d); if(d.made) stay('project|'+d.made.id); showMsg(gd_('notRock')); if(v!=='normal' && d.made) setTimeout(function(){ pjCall_('saveProject', { id:d.made.id, pri:v }); }, 0); });
}
function gdBecame_(key, d){   // a project is a rock now, or the other way: its page, its tasks and my top 3 follow
  var T=gdT_(), k=d.made ? d.made.kind+'|'+d.made.id : ''; T.sheet=null; if(T.at===key) T.at=k;
  ((S.gpt||{}).tasks||[]).forEach(function(x){ var p=ppickSplit_(key), q=ppickSplit_(k); if((p[0]==='project' ? x.projId : x.rockId)===p[1]){ x.projId=q[0]==='project' ? q[1] : ''; x.rockId=q[0]==='rock' ? q[1] : ''; } });
  if(k && gdTopHas_(key)) setTimeout(function(){ gdGoals_(gdTop_().map(function(i){ return i.ref===key ? Object.assign({}, i, { ref:k }) : i; })); }, 0);
}
function gdRun_(fn, args, after){ run(fn, [S.auth.user, S.auth.pin].concat(args), function(d){ if(d && d.ok){ if(Array.isArray(d.tasks)) gptTake_(d); if(after) after(d); } else { var H=gdT_().sheet; if(H) H.busy=false; showMsg(gd_('notSaved')); } render(); }, function(){ var H=gdT_().sheet; if(H) H.busy=false; showMsg(t('No connection — try again when you are online.')); render(); }); }
/* a project that was only ever meant to be a list (30 Dec 2026, Andrew): the list is made first, its tasks move one by one, and the project goes last —
   so a lost connection half way leaves everything somewhere */
function gdToList_(key){
  var T=gdT_(), id=ppickSplit_(key)[1], y=gdProj_(id); if(!y || T.toL || !gpAsk_(gd_('toLQ',{ t:y.title }))) return; T.toL=true;
  var had={}, off=function(){ T.toL=false; }; S.gpt.lists.forEach(function(L){ had[L.id]=1; });
  run('saveGpTaskList', [S.auth.user, S.auth.pin, { title:y.title.slice(0, 80), scope:'personal' }], function(d){
    var L=d && d.ok && d.lists.filter(function(x){ return !had[x.id] && x.ownerId===S.me.id; })[0]; if(!L){ off(); showMsg(gd_('notSaved')); return; } gptTake_(d);
    var ids=(S.gpt.tasks||[]).filter(function(x){ return x.projId===id; }).map(function(x){ return x.id; });
    var next=function(){ var t=ids.shift(); if(t) return gdSave_({ id:t, listId:L.id, projId:'', rockId:'' }, next, off);
      pjCall_('deleteProject', id, function(){ off(); T.sheet=null; T.v='projects'; T.kt='own'; T.at='list|'+L.id; showMsg(gd_('toLOk')); if(gdTopHas_(key)) setTimeout(function(){ gdGoals_(gdTop_().filter(function(g){ return g.ref!==key; })); }, 0); }); };
    next(); }, function(){ off(); showMsg(gd_('notSaved')); });
}
function gdNewProj_(){
  var T=gdT_(), H=T.sheet, n=String(H.text||'').trim(), k=H.kind||'project', tk=H.team||gdDefTeam_(), p=tk==='me' ? [S.me.campus, ME_ROCK, ''] : tk.split('|'), first=String(H.first||'').split('\n').map(function(x){ return x.trim(); }).filter(Boolean).slice(0, 20);
  if(!n){ showMsg(gd_('need')); return; } if(H.busy) return;
  if(k==='list'){ var had={}; S.gpt.lists.forEach(function(L){ had[L.id]=1; }); H.busy=true; render();
    return gdRun_('saveGpTaskList', [{ title:n, scope:'personal' }], function(d){ var L=d.lists.filter(function(x){ return !had[x.id] && x.ownerId===S.me.id; })[0]; T.sheet=null; T.kt='own'; T.v='projects'; if(L) T.at='list|'+L.id; showMsg(gd_('lAdded')); if(L && (H.ww||[]).length) setTimeout(function(){ gdRun_('shareGpTaskList', [L.id, H.ww]); }, 0); }); }
  var x={ title:n, campus:p[0], dept:p[1], ministry:p[2]||'', owner:S.me.id, rid:H.rid||(H.rid=pjRid_()) }, Q=rkQ_('now'), rock=k==='rock';
  if(H.note) x.note=H.note; if((H.ww||[]).length) x.people=H.ww;
  if(rock){ x.year=Q.year; x.q=Q.q; x.status='on'; delete x.rid; } else { if(H.rockId) x.rockId=H.rockId; x.due=H.due||''; x.time=H.due ? H.time||'' : ''; x.pri=GD_PRIK[H.pri||4]; }
  pjCall_(rock ? 'saveRock' : 'saveProject', x, function(d){ var id=d.saved && (d.saved.id||d.saved), key=(rock ? 'rock|' : 'project|')+id; T.sheet=null; T.v='projects'; T.kt=tk==='me' ? 'own' : 'team'; T.at=key; gdOpenOne_(key); showMsg(gd_(!rock ? 'pAdded' : tk==='me' ? 'rAddedMe' : 'rAdded'));
    if(H.card && typeof lkSettle_==='function') setTimeout(function(){ lkSettle_(H.card, lk_(rock ? 'dRock' : 'dProj',{ t:n })); }, 0); else if(rock && S.meet && typeof lkMeet_==='function' && S.view==='ministry') lkMeet_();
    first.forEach(function(ti){ var r=gdParse_(ti), y={ title:r.title||ti, due:r.due, time:r.due ? r.time||'' : '', pri:r.pri||4, assignees:r.who.length ? r.who : [S.me.id], rid:pjRid_() }; y[rock ? 'rockId' : 'projId']=id; gdSave_(y); }); });
}
/* ---------- binding: once, on the document ---------- */
function gdJumpMark_(){ var c=document.getElementById('gdCols'), j=document.getElementById('gdJump'); if(!c) return; gdT_().x=c.scrollLeft; if(!j) return; var i=0, best=1e9;
  [].forEach.call(c.children, function(e, n){ var d=Math.abs(e.offsetLeft-c.offsetLeft-c.scrollLeft-4); if(d<best && n<j.children.length){ best=d; i=n; } });
  if([].some.call(j.children, function(e, n){ return e.classList.contains('on') && n===i; })) return; [].forEach.call(j.children, function(e, n){ e.classList.toggle('on', n===i); }); var b=j.children[i]; if(b) j.scrollLeft=b.offsetLeft-j.offsetLeft-60; }
function bindGd_(){
  try{ bindLk_(); }catch(e){}   // leadership's board and agenda (96-leadkan.js)
  if(S.gd && S.gd.sheet && ['tasks','projects','gp4','collab'].indexOf(S.view)===-1 && !document.getElementById('lkHost') && !document.getElementById('mpHost')) S.gd.sheet=null;   // left the page with a sheet up: it isn't waiting there next time
  var kb=document.querySelector('#gdKan'), c=document.getElementById('gdCols');
  if(kb && typeof leadDrag_==='function') leadDrag_(function(key){ gdGo_('projects', key); }, gdKanMove_, { board:kb, card:'data-gdk', col:'data-gdkcol' });
  if(c){ c.onscroll=gdJumpMark_; if(gdT_().x && !c.scrollLeft){ c.style.scrollSnapType='none'; c.scrollLeft=gdT_().x; c.style.scrollSnapType=''; } gdJumpMark_(); } }
function gdFocus_(id){ var go=function(){ var i=document.getElementById(id); if(i && document.activeElement!==i){ try { i.focus({ preventScroll:true }); i.setSelectionRange(999, 999); } catch(e){} } }; go(); setTimeout(go, 40); }   // at once, inside the tap: an iPhone brings the keyboard up only then
function gdOpenSheet_(H, id){ gdT_().sheet=H; render(); if(id) gdFocus_(id); }
function gdEdit_(ch, after){ var H=gdT_().sheet, p=ppickSplit_(H.key), y=gdProj_(p[1]); if(!y) return; if(ch.time===undefined && ch.due!==undefined) ch.time=y.time||''; pjCall_('saveProject', Object.assign({ id:y.id }, ch), after); }   // one thing changed in Edit, saved at once
var _gdBound=false, _gdDragEnd=0;
function gdBind_(){ if(_gdBound) return; _gdBound=true;
  document.addEventListener('click', function(e){
    var el=e.target.closest && e.target.closest('[data-gda]'); if(!el || el.disabled) return; e.preventDefault(); e.stopPropagation(); if(Date.now()-_gdDragEnd<350) return;
    var a=el.getAttribute('data-gda'), id=el.getAttribute('data-gdid')||'', key=el.getAttribute('data-gdkey')||'', v=el.getAttribute('data-gdv')||'', i=Number(el.getAttribute('data-gdi')), T=gdT_(), H=T.sheet, x;
    if(a==='none') return;
    var fe=document.activeElement, inSh=fe && fe.closest && fe.closest('#gdSheet') && /^(INPUT|TEXTAREA)$/.test(fe.tagName);
    if(a==='close' && el.classList.contains('gdScrim') && H){ if(_gdTyping || inSh){ if(inSh) fe.blur(); return; }   // a tap beside the sheet while typing only puts the keyboard away
      if(['quick','newp','newi','solve'].indexOf(H.k)>-1 && String(H.text||'').trim()) return;   // … and never throws away what was typed: ✕ does
      if(H.k==='edit' || H.k==='editl'){ el=document.querySelector('#gdSheet [data-gda="'+(H.k==='edit' ? 'ego' : 'lgo')+'"]'); if(el) el.click(); return; } }
    if(a==='close' && inSh) fe.blur();   // an iPhone doesn't take the focus off a box when a button is tapped, so its last words weren't saved
    if(a==='tick') return gdTick_(id); if(a==='star') return gdStar_(el.getAttribute('data-gdref'));
    gpTap();
    if(a==='try'){ gdSet_(true); T.v='inbox'; T.at=''; render(); window.scrollTo(0,0); return; }
    if(a==='home'){ T.sheet=null; if(S.gptHw && typeof hwCloseApp_==='function' && typeof hwOn_==='function' && hwOn_()){ S.gptHw=false; hwCloseApp_('tasks', function(){ S.view='week'; }); return; } S.view='week'; render(); window.scrollTo(0,0); return; }
    if(a==='tab') return gdGo_(v); if(a==='go') return gdGo_('projects', key); if(a==='back') return gdGo_('projects');
    if(a==='open') return gdOpenSheet_({ k:'task', id:id }); if(a==='close'){ T.sheet=null; render(); return; }
    if(a==='look'){ T.look=v; T.x=0; lsSet('gp-gd-look2', v); render(); return; }
    if(a==='iv'){ T.iv=v; T.dn=''; render(); return; } if(a==='kt'){ T.kt=v; T.x=0; T.dn=''; render(); return; } if(a==='filt') return gdOpenSheet_({ k:'filt' });
    if(a==='show' || a==='pf'){ if(a==='pf') T.pf=v; else { T.show=v; if(!H) T.pf=''; } T.x=0; T.sheet=null; render(); return; }
    if(a==='fin' || a==='finall'){ var fk=a==='fin' ? 'fin' : 'finAll'; T[fk]=T[fk]||{}; T[fk][key]=!T[fk][key]; render(); return; } if(a==='finclear' || a==='finold') return gdFinAway_(key, a==='finclear');
    if(a==='exp'){ var opn=!T.exp[key], was0=el.getBoundingClientRect().top; if(opn) gdOpenOne_(key); else T.exp[key]=false; render();
      if(opn && GD_ONE_OPEN){ var hd=Array.prototype.filter.call(document.querySelectorAll('[data-gda="exp"]'), function(q){ return q.getAttribute('data-gdkey')===key; })[0]; if(hd) window.scrollBy(0, hd.getBoundingClientRect().top-was0); }   // it stays under the finger as the one above it folds
      return; } if(a==='golo'){ T.look='list'; T.pf=''; gdLoose_().slice(0, GD_ONE_OPEN ? 1 : 99).forEach(function(L){ gdOpenOne_('list|'+L.id); }); render(); var lo=document.querySelector('.gdLoose'); if(lo) lo.scrollIntoView({ block:'start', behavior:'smooth' }); return; }
    if(a==='putin') return gdOpenSheet_({ k:'putin', id:id }); if(a==='put'){ var pid0=H.id; T.sheet=null; gdOpenOne_(key); return gdPut_(pid0, key); }
    if(a==='ndall'){ T.ndAll=true; render(); return; } if(a==='give'){ x=gdTask_(id); if(!x) return; x.due=v; render(); gdSave_({ id:id, due:v }, function(){ showMsg(gd_('gotDay',{ d:gptWhen_({ due:v }) })); }, function(){ x.due=''; }); return; } if(a==='givep') return gdOpenSheet_({ k:'task', id:id, more:true });
    if(a==='askno') return gdRun_('gpTaskNudge', [id, S.me.id, 'no']);
    if(a==='nudge'){ var nw=el.getAttribute('data-gdwho'), nn=firstName_(gptPerson_(nw).name); el.disabled=true; return gdRun_('gpTaskNudge', [id, nw, v], function(d){ showMsg(gd_(d.did==='added' ? 'didAdd' : d.did==='asked' ? 'didAsk' : v==='top3' ? 'their3ok' : 'didRemind',{ name:nn }), 5000); }); }
    if(a==='nk'){ H.kind=v; gdDraw_(); return; } if(a==='npri'){ H.pri=i; gdDraw_(); return; } if(a==='nday'){ H.due=v; H.time=''; H.more=false; gdDraw_(); return; } if(a==='nmore' || a==='tmore' || a==='emore'){ H.more=!H.more; gdDraw_(); return; }
    if(a==='tday'){ x=gdTask_(H.id); if(!x) return; x.due=v; x.time=''; H.more=false; gdDraw_(); gdSave_({ id:x.id, due:v, time:'' }); return; }
    if(a==='eday'){ H.more=false; return gdEdit_({ due:v, time:'' }); }
    if(a==='editl') return gdOpenSheet_({ k:'editl', key:key }); if(a==='lgo'){ var lid=ppickSplit_(H.key)[1], ln=String(H.text==null ? '' : H.text).trim(), l0=gptListById_(lid); T.sheet=null; if(ln && l0 && ln!==l0.title) return gdRun_('saveGpTaskList', [{ id:lid, title:ln }]); render(); return; }
    if(a==='dell'){ var dl=gptListById_(ppickSplit_(key)[1]); if(!dl || !gpAsk_(gd_('delLQ',{ t:gptTitle_(dl) }))) return; return gdRun_('saveGpTaskList', [{ id:dl.id, remove:true }], function(){ T.at=''; showMsg(gd_('delGone')); }); } if(a==='fold'){ T.dn=T.dn===v ? '' : v; render(); return; }
    if(a==='face'){ T.face=id; render(); return; }
    if(a==='jump'){ var c=document.getElementById('gdCols'), k=c && c.children[i]; if(k) c.scrollTo({ left:k.offsetLeft-c.offsetLeft-4, behavior:'smooth' }); return; }
    if(a==='quick') return gdOpenSheet_({ k:'quick', text:'', to:key && key.indexOf('given')!==0 ? key : '', due0:T.v==='inbox' && (T.iv||'today')==='today' ? todayStr() : '' }, 'gdQ');
    if(a==='qpri'){ H.pri=i; gdDraw_(); return; } if(a==='qday'){ H.due=v; H.time=''; H.more=false; gdDraw_(); return; } if(a==='qmore'){ H.more=!H.more; gdDraw_(); return; }
    if(a==='tpri'){ x=gdTask_(H.id); if(!x || (x.pri||4)===i) return; x.pri=i; gdDraw_(); gdSave_({ id:x.id, pri:i }); return; }
    if(a==='linego') return gdLineGo_();
    if(a==='qgo') return gdQuickGo_(); if(a==='pick3') return gdOpenSheet_({ k:'pick3' });
    if(a==='swap'){ var l=gdTop_(), n=gdRefName_(H.ref); l[i]={ text:n, pct:0, metricKey:'', ref:H.ref }; return gdGoals_(l, gd_('swapped')); }
    if(a==='t3tick'){ var g=gdTop_(); if(!g[i]) return; var was=goalItemPct(g[i]); g[i]=Object.assign({}, g[i], { pct:was>=100 ? 0 : 100, done:was<100 }); if(was<100 && typeof gpConfetti==='function') gpConfetti(); return gdGoals_(g); }
    if(a==='resched'){ var late=gdLive_().filter(function(y){ return !y.done && !y.learn && y.due && y.due<todayStr() && gdMine_(y); }), next=function(){ var y=late.shift(); if(y) gdSave_({ id:y.id, due:todayStr() }, next); }; next(); return; }
    if(a==='req'){ run('respondGpTask',[S.auth.user, S.auth.pin, id, !!v],function(d){ if(d && d.ok) gptTake_(d); else showMsg(gd_('notSaved')); render(); }); return; }
    if(a==='subfold'){ H.subShut=!H.subShut; gdDraw_(); return; }
    if(a==='subadd' && !String(H.sub||'').trim()){ var sIn=document.getElementById('gdSubIn'); if(sIn) sIn.focus(); return; }   // the + with nothing typed yet: the box
    if(a==='sub' || a==='subrm' || a==='subadd'){ if(a==='subadd') H.subShut=false; x=gdTask_(H.id); var s=(x.subs||[]).slice(); if(a==='sub') s[i]=Object.assign({}, s[i], { done:!s[i].done }); else if(a==='subrm') s.splice(i, 1); else { var tx=String(H.sub||'').trim(); if(!tx) return; s.push({ text:tx, done:false }); H.sub=''; var si=document.getElementById('gdSubIn'); if(si) si.value=''; } x.subs=s; gdDraw_(); if(a==='subadd') gdFocus_('gdSubIn'); gdSave_({ id:x.id, subs:s }); return; }
    if(a==='smpown'){ x=gdProj_(ppickSplit_(T.at)[1]); if(x) pjSave_(pjProjItem_(x), { sample:false }, function(){ showMsg(gd_('smpDone')); }); return; }
    if(a==='unstuck'){ x=gdTask_(H.id); x.stage=''; gdDraw_(); gdSave_({ id:x.id, stage:'todo' }); return; }
    if(a==='stuck'){ x=gdTask_(H.id); var hm=gdHome_(x), o=hm && (hm.k==='rock' ? rkFind_(hm.id) : gdProj_(hm.id)), sl=gptListById_(x.listId), oo=o ? o.dept===ME_ROCK : !sl || sl.scope==='personal' || sl.onlyAssigned, src=o||sl||{}, pl=oo ? { dept:ME_ROCK } : { campus:src.campus, dept:src.dept, ministry:src.ministry||'' };
      if(!gpAsk_(gd_(oo ? 'stuckQMe' : 'stuckQ',{ name:oo ? '' : pjTeamName_(src) }))) return; T.sheet=null;   // a task of my own is my own issue
      pjCall_('saveIssue', Object.assign({ title:gd_('stuckOn',{ t:x.title }), rid:pjRid_() }, pl), function(){ showMsg(gd_('iAdded')); x.stage='stuck'; gdSave_({ id:x.id, stage:'stuck' }); }); return; }
    if(a==='del'){ if(!gpAsk_(gd_('delQ'))) return; x=H && gdTask_(H.id); if(!x) return; T.sheet=null; run('deleteGpTask',[S.auth.user, S.auth.pin, x.id],function(d){ if(d && d.ok) gptTake_(d); else showMsg(gd_('notSaved')); render(); }); render(); return; }
    if(a==='delp'){ var dk=ppickSplit_(key), dy=pjFind_(dk[0], dk[1]); if(!dy || !gpAsk_(gd_('delPQ',{ t:dy.title }))) return;   // its tasks stay in their lists, on their own
      return pjCall_(dk[0]==='rock' ? 'deleteRock' : 'deleteProject', dk[1], function(){ T.at=''; T.sheet=null; ((S.gpt||{}).tasks||[]).forEach(function(y){ if(dk[0]==='rock' ? y.rockId===dk[1] : y.projId===dk[1]){ y.projId=''; y.rockId=''; } });
        showMsg(gd_('delGone')); if(gdTopHas_(key)) setTimeout(function(){ gdGoals_(gdTop_().filter(function(g){ return g.ref!==key; })); }, 0); }); }
    if(a==='krs'){ if(T.krB) return; T.krB=true; run('rockNoteTasks',[S.auth.user, S.auth.pin, id],function(d){ T.krB=false; if(d && d.ok){ gptTake_(d); showMsg(gd_('krMade')); } else showMsg(gd_('notSaved')); render(); }, function(){ T.krB=false; showMsg(gd_('notSaved')); }); return; }
    if(a==='shelf') return gdOpenSheet_({ k:'shelf', kind:v }); if(a==='shgo'){ T.sheet=null; if(typeof lkHere_==='function' && lkHere_()) return lkOpen_(key); return gdGo_('projects', key); }
    if(a==='shback'){ var bk=ppickSplit_(key), bx=pjFind_(bk[0], bk[1]); if(!bx) return; if(!bx.can) return showMsg(pj_('noWay')); return pjSave_(bx, { status:'doing' }); }
    if(a==='mv') return gdOpenSheet_({ k:'mv', key:key }); if(a==='mvto') return gdMoveP_(v);
    if(a==='ppl') return gdOpenSheet_({ k:'ppl', key:key });
    if(a==='tolist') return gdToList_(key);
    if(a==='prio') return gdOpenSheet_({ k:'prio', key:key }); if(a==='setpr') return gdSetPri_(v, key); if(a==='edit') return gdOpenSheet_({ k:'edit', key:key });
    if(a==='ego'){ var z=pjFind_.apply(null, ppickSplit_(H.key)), nt=String(H.text==null ? '' : H.text).trim(), ch={}; if(z && nt && nt!==z.title) ch.title=nt; if(z && H.note!=null && String(H.note).trim()!==z.note) ch.note=H.note; if(Object.keys(ch).length) return pjSave_(z, ch, function(){ T.sheet=null; }); T.sheet=null; render(); return; }
    if(a==='finish' || a==='reopen'){ var pid=ppickSplit_(T.at)[1]; return pjCall_('saveProject', { id:pid, status:a==='finish' ? 'done' : 'todo' }, function(){ if(a==='finish'){ if(typeof gpConfetti==='function') gpConfetti(); showMsg(gd_('finished')); T.at=''; } }); }
    if(a==='newp') return gdOpenSheet_(key ? { k:'newp', kind:'project', text:'', team:key } : { k:'newp', kind:T.kt==='own' ? 'list' : 'project', text:'' }, 'gdPName'); if(a==='pgo') return gdNewProj_();
    if(a==='ifor'){ H.team=v; gdDraw_(); return; }
    if(a==='newi') return gdOpenSheet_({ k:'newi', text:'' }, 'gdIIn');
    if(a==='igo'){ var it=String(H.text||'').trim(); if(!it){ showMsg(gd_('need')); return; } var ip=(H.team||'me')==='me' ? ['', ME_ROCK, ''] : H.team.split('|'); return pjCall_('saveIssue', { title:it, campus:ip[0], dept:ip[1], ministry:ip[2]||'', rid:H.rid||(H.rid=pjRid_()) }, function(){ T.sheet=null; showMsg(gd_('iAdded')); }); }
    if(a==='isolve') return gdOpenSheet_({ k:'solve', id:id, text:'' }, 'gdIIn'); if(a==='sgo') return pjCall_('saveIssue', { id:H.id, status:'solved', decision:String(H.text||'').trim() }, function(){ T.sheet=null; showMsg(gd_('iDone')); });
    if(a==='itask') return gdOpenSheet_({ k:'quick', iss:id, text:'', to:'', who:[S.me.id], due:gdDay_(7) }, 'gdQ');
    if(a==='iproj') return pjCall_('projConvert', { kind:'issue', id:id, to:'project' }, function(d){ T.v='projects'; T.at='project|'+d.made.id; T.sheet={ k:'prio', key:T.at }; showMsg(gd_('iNowP')); });
    if(a==='iup') return pjCall_('issueMove', id, function(){ showMsg(gd_('iSent')); }, v);
    if(a==='meet'){ if(gdMeets_()==='lead') msOpenMeet_(); else dmOpen_(''); return; }
  }, true);
  document.addEventListener('input', function(e){ var H=gdT_().sheet; if(e.target.id==='gdAddIn'){ var LT=gdT_(); (LT.line=LT.line||{})[e.target.getAttribute('data-gdkey')]=e.target.value; return; } if(!H) return; var i=e.target.id;
    if(i==='gdQ'){ H.text=e.target.value; var g=document.getElementById('gdGot'); if(g) g.innerHTML=gdGotHtml_(); var q=gdQ_(), s=document.getElementById('gdQTo'); if(s) s.value=q.to; document.querySelectorAll('.gdDot[data-gda="qpri"]').forEach(function(b){ var on=Number(b.getAttribute('data-gdi'))===q.pri; b.classList.toggle('on', on); b.setAttribute('aria-checked', on); }); document.querySelectorAll('[data-gda="qday"]').forEach(function(b){ b.classList.toggle('on', !!q.due && !q.time && b.getAttribute('data-gdv')===q.due); }); s=document.getElementById('gdQDue'); if(s) s.value=q.due; s=document.getElementById('gdQTime'); if(s) s.value=q.time||''; }
    if(i==='gdPName' || i==='gdIIn' || i==='gdEName' || i==='gdLName') H.text=e.target.value; if(i==='gdPFirst') H.first=e.target.value; if(i==='gdENote') H.note=e.target.value; if(i==='gdSubIn') H.sub=e.target.value; });
  document.addEventListener('keydown', function(e){ var H=gdT_().sheet; if(e.target.id==='gdAddIn' && e.key==='Enter' && !e.isComposing){ e.preventDefault(); gdLineGo_(); return; } if(!H || !gdBeta_()) return;
    if(e.key==='Escape' && !e.target.closest('.ppick')){ if(['quick','newp','newi','solve'].indexOf(H.k)>-1 && String(H.text||'').trim() && /^(INPUT|TEXTAREA)$/.test(e.target.tagName)){ e.target.blur(); return; } gdT_().sheet=null; render(); return; } if(e.key!=='Enter') return;
    var w={ gdQ:'qgo', gdPName:'pgo', gdSubIn:'subadd', gdEName:'ego', gdLName:'lgo', gdIIn:H.k==='newi' ? 'igo' : 'sgo' }[e.target.id]; if(w){ e.preventDefault(); var b=document.querySelector('#gdSheet [data-gda="'+w+'"]'); if(b) b.click(); } });
  document.addEventListener('change', function(e){ var T=gdT_(), H=T.sheet, i=e.target.id, v=e.target.value, f=e.target.getAttribute && e.target.getAttribute('data-gdf');
    if(i==='gdMvSel') return gdMoveP_(v);
    if(i==='gdTeam'){ if(v) T.show=v; T.x=0; T.sheet=null; render(); return; } if(!H) return;
    var nb=e.target.getAttribute && e.target.getAttribute('data-gdn'), eb=e.target.getAttribute && e.target.getAttribute('data-gde'), ec={};
    if(nb){ H[nb]=v; if(nb==='time' && v && !H.due) H.due=todayStr(); render(); return; } if(eb){ ec[eb]=v; if(eb==='due' && !v) ec.time=''; return gdEdit_(ec); }
    if(i==='gdETeam'){ var ep=v==='me' ? [S.me.campus, ME_ROCK, ''] : v.split('|'); return gdEdit_({ campus:ep[0], dept:ep[1], ministry:ep[2]||'' }, function(){ showMsg(gd_('movedT')); T.kt=v==='me' ? 'own' : 'team'; gptLoad_(); }); }
    if(i==='gdQTo'){ H.to=v; render(); } if(i==='gdQDue') H.due=v; if(i==='gdQTime'){ H.time=v; if(v && !gdQ_().due) H.due=todayStr(); } if(i==='gdQStar') H.star=e.target.checked; if(i==='gdPTeam'){ H.team=v; render(); }
    if(f && H.k==='task'){ var x=gdTask_(H.id), y={ id:H.id }; if(!x) return; if(f==='to') return gdPut_(H.id, v); y[f]=v; if(f==='title' && !v.trim()) return; x[f]=y[f]; if(f==='title') x.km=''; if(f==='due' && !v) x.time=''; if(f!=='title' && f!=='notes') render(); gdSave_(y); } });
  document.addEventListener('focusin', function(e){ gdRoom_(e.target); });
  document.addEventListener('focusout', function(){ setTimeout(function(){ var a=document.activeElement; if(!(a && a.closest && a.closest('#gdSheet.gdType, #gdPage .gdAddIn') && /^(INPUT|TEXTAREA)$/.test(a.tagName))) document.body.classList.remove('gdTyping'); }, 260); });
  document.addEventListener('pointerdown', function(){ var a=document.activeElement; _gdTyping=!!(a && a.closest && a.closest('#gdSheet, #gdPage .gdAddIn') && /^(INPUT|TEXTAREA)$/.test(a.tagName)); }, true);
  document.addEventListener('mousedown', function(e){ if(_gdTyping && e.target.closest && e.target.closest('#gdSheet .gdPill, #gdSheet .gdDot, #gdSheet .gdBox, #gdPage [data-gda="linego"]')) e.preventDefault(); });   // a choice doesn't take the keyboard away from the box
  gdDrag_();
}
/* hold a task (or drag it with a mouse) into another column of the board */
function gdDrag_(){
  var st=null, tm=null, ed=null, end=function(drop){ clearTimeout(tm); clearInterval(ed); ed=null; if(!st) return; var s=st; st=null; if(!s.on) return; _gdDragEnd=Date.now(); s.g.remove(); s.row.classList.remove('gdHeld'); document.body.classList.remove('gtDragOn'); var c=document.getElementById('gdCols'); if(c) c.style.scrollSnapType='';
    document.querySelectorAll('.gdCol.drop').forEach(function(x){ x.classList.remove('drop'); }); if(drop && s.to && s.to!==s.from) gdPut_(s.id, s.to); };
  var begin=function(){ if(!st) return; st.on=true; var r=st.row.getBoundingClientRect(), g=st.row.cloneNode(true); g.className+=' gdGhost'; g.style.width=r.width+'px'; g.style.left=r.left+'px'; g.style.top=r.top+'px'; document.body.appendChild(g); st.g=g; st.dx=st.x-r.left; st.dy=st.y-r.top; st.row.classList.add('gdHeld'); document.body.classList.add('gtDragOn'); gpTap(); var c=document.getElementById('gdCols'); if(c) c.style.scrollSnapType='none';
    ed=setInterval(function(){ if(!st || !c) return; var b=c.getBoundingClientRect(); if(st.x>b.right-48) c.scrollLeft+=9; else if(st.x<b.left+48) c.scrollLeft-=9; }, 16); };
  document.addEventListener('pointerdown', function(e){ var row=e.target.closest && e.target.closest('.gdCol [data-gdrow]'); if(!row || e.button || e.target.closest('.gdCk,.gdStar')) return; var x=gdTask_(row.getAttribute('data-gdrow')); if(!x || !pjTaskItem_(x).can) return;
    st={ on:false, row:row, id:x.id, x:e.clientX, y:e.clientY, x0:e.clientX, y0:e.clientY, from:row.closest('.gdCol').getAttribute('data-gdcol'), to:'', touch:e.pointerType!=='mouse' }; if(st.touch) tm=setTimeout(begin, 380); });
  document.addEventListener('pointermove', function(e){ if(!st) return; st.x=e.clientX; st.y=e.clientY; if(!st.on){ if(Math.abs(st.x-st.x0)+Math.abs(st.y-st.y0)<8) return; if(st.touch){ end(false); return; } begin(); }
    st.g.style.left=(st.x-st.dx)+'px'; st.g.style.top=(st.y-st.dy)+'px'; var u=document.elementFromPoint(st.x, st.y), c=u && u.closest('.gdCol[data-gdcol]'); document.querySelectorAll('.gdCol.drop').forEach(function(x){ if(x!==c) x.classList.remove('drop'); }); st.to=c ? c.getAttribute('data-gdcol') : ''; if(c && st.to!==st.from) c.classList.add('drop'); });
  document.addEventListener('pointerup', function(){ end(true); }); document.addEventListener('pointercancel', function(){ end(false); });
  document.addEventListener('touchmove', function(e){ if(st && st.on && e.cancelable) e.preventDefault(); }, { passive:false });
  document.addEventListener('contextmenu', function(e){ if(st && st.touch) e.preventDefault(); });
}
gdBind_();
