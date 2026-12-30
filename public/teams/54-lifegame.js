/* ============================================================================================================
   The life game (Dec 2026, Uriah) — Jobs & your plan → 🎮 My life game.
   "Turn it a bit more into a life plan … everyone clear on what they would do if they were outside of YWAM … game of life,
   pick your 2 or 3 games that you're going to level up in so that you can play these games in your 30s … a retro gamey
   vibe … a character from their personality tests … a 10-year vision … reverse engineering that … voice it in … read books
   on that subject and quarter by quarter develop themselves … each quarter's big focus clarified as to why."

   Seven screens ("levels"), LG_STEPS: start · character · the map · games · vision · the year's quests · player card.
   - The CHARACTER is worked out here from the four tests (personality, GP Strengths, the fivefold gifts, Energy at work):
     one of ten classes (LG_CLASSES) and six stat bars. Nothing of it is stored; it sharpens as more tests are taken.
   - The MAP is life by decade (LG_STAGES), after Erik Erikson's stages: identity, then the people you play with, then
     giving it away.
   - GAMES (LG_GAMES; the server's list is the same ids) are skill sets that open doors inside and outside YWAM. Up to three.
   - VISION: what I hope is said of me at the end, then 10 years, 5 years, 1 year. Each box can be spoken (the same
     recording → Gemini path as Talk it through, lgMic_).
   - QUESTS: each quarter of the plan's year — the job picked in My plan, the game it levels up, why, and a book.
   Saved with lifeGameSave (private to the person). The words here are {en, km} drafts by Claude (docs/khmer-needed.md §259),
   read through lg_() — not in km.js, so a wording change costs no phone a new dictionary.
   ============================================================================================================ */
function lgFresh_(){ return { step:0, game:null, d:null, loading:false, err:'', busy:false, saveT:null, mic:null, saved:false }; }
S.lg = lgFresh_();

var LG_TX = {
  tab:{en:'My life game',km:'ហ្គេមជីវិតរបស់ខ្ញុំ'},
  title:{en:'THE GAME OF LIFE',km:'ហ្គេមនៃជីវិត'},
  charAlt:{en:'Your character',km:'តួអង្គរបស់អ្នក'}, gearT:{en:'YOUR GEAR',km:'ឧបករណ៍របស់អ្នក'}, gearLocked:{en:'Locked: take this test to unlock it',km:'ចាក់សោ៖ ធ្វើតេស្តនេះដើម្បីដោះសោ'},
  armory:{en:'See all the gear there is',km:'មើលឧបករណ៍ទាំងអស់'}, storyT:{en:'YOUR STORY',km:'រឿងរបស់អ្នក'},
  press:{en:'▶ PRESS START',km:'▶ ចុចចាប់ផ្តើម'},
  cont:{en:'▶ CONTINUE',km:'▶ បន្ត'},
  intro1:{en:'God made you on purpose, with gifts, for good work. A good Father doesn’t leave us in the hammock — He levels us up, stage by stage.',km:'ព្រះបានបង្កើតអ្នកដោយមានគោលបំណង មានអំណោយទាន សម្រាប់កិច្ចការល្អ។ ព្រះវរបិតាដ៏ល្អមិនទុកយើងឲ្យដេកអង្រឹងទេ — ទ្រង់លើកយើងឡើងមួយកម្រិតម្តងៗ។'},
  intro2:{en:'Your twenties are about game access: build skills now, so in your thirties you play the game you want — not the one you are forced to.',km:'អាយុ ២០ គឺអំពីការបើកផ្លូវចូលហ្គេម៖ កសាងជំនាញឥឡូវនេះ ដើម្បីឲ្យនៅអាយុ ៣០ អ្នកលេងហ្គេមដែលអ្នកចង់លេង — មិនមែនហ្គេមដែលគេបង្ខំឲ្យលេងទេ។'},
  intro3:{en:'Pick your character, choose two or three games, set your 10-year vision, then plan this year’s quests.',km:'ជ្រើសតួអង្គរបស់អ្នក ជ្រើសហ្គេមពីរឬបី កំណត់ចក្ខុវិស័យ ១០ ឆ្នាំ រួចរៀបផែនការបេសកកម្មឆ្នាំនេះ។'},
  priv:{en:'👀 You, your campus leadership and HR see this — nobody else. It is saved as you go.',km:'👀 អ្នក ថ្នាក់ដឹកនាំទីតាំងរបស់អ្នក និង HR ឃើញវា — គ្មាននរណាផ្សេងទៀតទេ។ វាត្រូវបានរក្សាទុកនៅពេលអ្នកសរសេរ។'},
  allT:{en:'🎮 Life games · {n}',km:'🎮 ល្បែងជីវិត · {n}'}, allNone:{en:'Nobody has started their life game yet.',km:'មិនទាន់មាននរណាចាប់ផ្តើមល្បែងជីវិតទេ។'},
  allOut:{en:'Outside YWAM',km:'ក្រៅ YWAM'}, allLegacy:{en:'At the end',km:'នៅចុងបញ្ចប់'},
  lv:{en:'LEVEL',km:'កម្រិត'}, next:{en:'NEXT ▶',km:'បន្ទាប់ ▶'}, back:{en:'◀ BACK',km:'◀ ថយ'},
  s_char:{en:'Your character',km:'តួអង្គរបស់អ្នក'}, s_map:{en:'The map',km:'ផែនទី'}, s_games:{en:'Pick your games',km:'ជ្រើសហ្គេមរបស់អ្នក'},
  s_vision:{en:'Your vision',km:'ចក្ខុវិស័យរបស់អ្នក'}, s_year:{en:'{year} quests',km:'បេសកកម្មឆ្នាំ {year}'}, s_card:{en:'Player card',km:'កាតអ្នកលេង'},
  noTests:{en:'Take the tests to unlock your character.',km:'ធ្វើតេស្តដើម្បីបើកតួអង្គរបស់អ្នក។'},
  testsN:{en:'{n} of 4 tests done — each one sharpens your character.',km:'បានធ្វើតេស្ត {n} ក្នុងចំណោម ៤ — តេស្តនីមួយៗធ្វើឲ្យតួអង្គរបស់អ្នកកាន់តែច្បាស់។'},
  goTests:{en:'Go to the tests',km:'ទៅកាន់តេស្ត'},
  male:{en:'Male',km:'ប្រុស'}, female:{en:'Female',km:'ស្រី'},
  good:{en:'SPECIAL MOVES',km:'ជំនាញពិសេស'}, weak:{en:'WEAK SPOTS',km:'ចំណុចខ្សោយ'}, party:{en:'PARTY UP WITH',km:'ចូលក្រុមជាមួយ'},
  alsoLike:{en:'Also a lot like',km:'ស្រដៀងនឹង'},
  guide:{en:'A guide, not a box. God made you more than a class.',km:'នេះជាការណែនាំ មិនមែនជាប្រអប់ទេ។ ព្រះបានបង្កើតអ្នកធំជាងតួអង្គមួយ។'},
  mapHint:{en:'Each stage builds on the one before. You can’t skip levels — but you can play them well.',km:'ដំណាក់កាលនីមួយៗសង់លើដំណាក់កាលមុន។ អ្នកមិនអាចរំលងកម្រិតបានទេ — តែអ្នកអាចលេងវាឲ្យបានល្អ។'},
  here:{en:'YOU ARE HERE',km:'អ្នកនៅទីនេះ'},
  alone:{en:'Nobody wins alone. If you end up isolated, you lost the game — God made us to play together.',km:'គ្មាននរណាឈ្នះតែម្នាក់ឯងទេ។ បើអ្នកនៅឯកោ អ្នកចាញ់ហ្គេមហើយ — ព្រះបង្កើតយើងឲ្យលេងជាមួយគ្នា។'},
  gamesHint:{en:'A game is a skill set that opens doors — inside YWAM and outside it. Choose two or three to level up.',km:'ហ្គេមមួយគឺជាជំនាញដែលបើកទ្វារ — ទាំងក្នុង YWAM និងក្រៅ។ ជ្រើសពីរឬបីដើម្បីអភិវឌ្ឍ។'},
  forYou:{en:'★ fits your character',km:'★ សមនឹងតួអង្គរបស់អ្នក'},
  picked:{en:'{n} of 3 picked',km:'បានជ្រើស {n} ក្នុងចំណោម ៣'},
  ownGame:{en:'Add your own game',km:'បន្ថែមហ្គេមរបស់អ្នក'}, add:{en:'Add',km:'បន្ថែម'},
  max3:{en:'Three games at most — drop one first.',km:'ច្រើនបំផុតបីហ្គេម — ដកមួយចេញសិន។'},
  outside:{en:'If I were not in YWAM, I would be…',km:'បើខ្ញុំមិននៅក្នុង YWAM ខ្ញុំនឹងជា…'},
  outsidePh:{en:'e.g. a teacher who starts schools; an entrepreneur who builds media companies',km:'ឧ. គ្រូដែលបើកសាលា; សហគ្រិនដែលបង្កើតក្រុមហ៊ុនមេឌៀ'},
  playHere:{en:'Level it up here',km:'អភិវឌ្ឍវានៅទីនេះ'},
  visionHint:{en:'Start at the end, then work backwards. Talk it out or type — short is fine.',km:'ចាប់ផ្តើមពីចុងបញ្ចប់ រួចគិតថយក្រោយ។ និយាយ ឬវាយ — ខ្លីក៏បាន។'},
  legacy:{en:'🏆 Hall of fame — at the end of my life, what do I hope people say?',km:'🏆 សាលកិត្តិយស — នៅចុងបញ្ចប់ជីវិត តើខ្ញុំសង្ឃឹមថាគេនិយាយអ្វីអំពីខ្ញុំ?'},
  v10:{en:'🚀 In 10 years — where am I, what am I doing, who with?',km:'🚀 ក្នុង ១០ ឆ្នាំ — ខ្ញុំនៅឯណា ធ្វើអ្វី ជាមួយនរណា?'},
  v5:{en:'⛰️ In 5 years — what must be true to be on the way there?',km:'⛰️ ក្នុង ៥ ឆ្នាំ — អ្វីដែលត្រូវកើតឡើង ដើម្បីនៅលើផ្លូវនោះ?'},
  v1:{en:'🎯 By the end of {year} — what will I have levelled up?',km:'🎯 ត្រឹមចុងឆ្នាំ {year} — តើខ្ញុំនឹងបានអភិវឌ្ឍអ្វី?'},
  talk:{en:'Talk',km:'និយាយ'}, stop:{en:'Stop',km:'ឈប់'}, writing:{en:'Writing it down…',km:'កំពុងសរសេរ…'},
  micErr:{en:'I couldn’t write that down — try again, or type it.',km:'ខ្ញុំមិនអាចសរសេរវាបានទេ — សាកម្តងទៀត ឬវាយ។'},
  micBlock:{en:'The microphone is blocked — allow it in your browser, or type.',km:'មីក្រូហ្វូនត្រូវបានបិទ — អនុញ្ញាតក្នុងកម្មវិធីរុករក ឬវាយ។'},
  yearHint:{en:'Each quarter is a quest. Say which game it levels up, and why — so you know why you are doing it.',km:'ត្រីមាសនីមួយៗគឺជាបេសកកម្មមួយ។ ប្រាប់ថាវាអភិវឌ្ឍហ្គេមណា និងហេតុអ្វី — ដើម្បីឲ្យអ្នកដឹងថាហេតុអ្វីអ្នកធ្វើវា។'},
  noJob:{en:'No job picked yet',km:'មិនទាន់ជ្រើសការងារ'}, pickJob:{en:'Pick it in My plan',km:'ជ្រើសវាក្នុង ផែនការរបស់ខ្ញុំ'},
  levels:{en:'Levels up',km:'អភិវឌ្ឍ'}, chooseGame:{en:'Choose a game…',km:'ជ្រើសហ្គេម…'},
  awayQ:{en:'Not here this quarter? A school, our other campus, another base, time off…',km:'មិននៅទីនេះត្រីមាសនេះ? សាលា ទីតាំងមួយទៀតរបស់យើង មូលដ្ឋានផ្សេង ការឈប់សម្រាក…'},
  awayHanded:{en:'You have handed in your plan. Change Q{q}? Leadership will see the change.',km:'អ្នកបានប្រគល់ផែនការរបស់អ្នករួចហើយ។ ប្ដូរ Q{q}? ថ្នាក់ដឹកនាំនឹងឃើញការផ្លាស់ប្ដូរ។'},
  awayEmpty:{en:'Q{q} has no first choice now — pick one and hand your plan in again.',km:'Q{q} គ្មានជម្រើសទីមួយទេឥឡូវនេះ — ជ្រើសមួយ ហើយប្រគល់ផែនការម្តងទៀត។'},
  awayNote:{en:'This goes into your {year} plan, which leadership sees.',km:'វានឹងចូលក្នុងផែនការឆ្នាំ {year} របស់អ្នក ដែលថ្នាក់ដឹកនាំមើលឃើញ។'},
  why:{en:'Why this quest, this quarter?',km:'ហេតុអ្វីបេសកកម្មនេះ ក្នុងត្រីមាសនេះ?'},
  book:{en:'📚 Book to read',km:'📚 សៀវភៅត្រូវអាន'}, noBook:{en:'No book yet',km:'មិនទាន់មានសៀវភៅ'}, books:{en:'Loading the books…',km:'កំពុងផ្ទុកសៀវភៅ…'},
  pickGamesFirst:{en:'Pick your games first (level 3).',km:'ជ្រើសហ្គេមរបស់អ្នកសិន (កម្រិត ៣)។'},
  cardHint:{en:'Your save file. Come back each quarter and level up.',km:'ឯកសាររក្សាទុករបស់អ្នក។ ត្រឡប់មកវិញរៀងរាល់ត្រីមាស ហើយអភិវឌ្ឍខ្លួន។'},
  myGames:{en:'MY GAMES',km:'ហ្គេមរបស់ខ្ញុំ'}, quests:{en:'MY ROCKS · this quarter',km:'ថ្មធំរបស់ខ្ញុំ · ត្រីមាសនេះ'},
  noQuests:{en:'No rocks with your name on them this quarter.',km:'គ្មានថ្មធំដែលមានឈ្មោះអ្នកក្នុងត្រីមាសនេះទេ។'},
  toPlan:{en:'Now hand in my {year} plan ▶',km:'ឥឡូវប្រគល់ផែនការ {year} របស់ខ្ញុំ ▶'},
  saved:{en:'✓ SAVED',km:'✓ បានរក្សាទុក'}, saveErr:{en:'Could not save — check your connection.',km:'មិនអាចរក្សាទុកបានទេ — ពិនិត្យការតភ្ជាប់របស់អ្នក។'},
  loadErr:{en:'Could not load your game — check your connection and try again.',km:'មិនអាចផ្ទុកហ្គេមរបស់អ្នកបានទេ — ពិនិត្យការតភ្ជាប់ ហើយសាកម្តងទៀត។'},
  again:{en:'Try again',km:'សាកម្តងទៀត'}, loading:{en:'LOADING…',km:'កំពុងផ្ទុក…'},
  banner:{en:'🎮 New: play your life game first — your character, your games, your 10-year vision.',km:'🎮 ថ្មី៖ លេងហ្គេមជីវិតរបស់អ្នកជាមុន — តួអង្គ ហ្គេម និងចក្ខុវិស័យ ១០ ឆ្នាំរបស់អ្នក។'},
  outsideL:{en:'OUTSIDE YWAM I WOULD BE',km:'នៅក្រៅ YWAM ខ្ញុំនឹងជា'}, in10:{en:'IN 10 YEARS',km:'ក្នុង ១០ ឆ្នាំ'}
};
function lg_(k, v){ var s=lx_(LG_TX[k])||k; if(v) Object.keys(v).forEach(function(n){ s=s.split('{'+n+'}').join(v[n]); }); return s; }

/* the six stats */
var LG_STATS = [['vision','VISION',{en:'Vision',km:'ចក្ខុវិស័យ'}], ['voice','VOICE',{en:'Voice',km:'សំឡេង'}], ['heart','HEART',{en:'Heart',km:'ចិត្ត'}],
  ['wisdom','WISDOM',{en:'Wisdom',km:'ប្រាជ្ញា'}], ['order','ORDER',{en:'Order',km:'របៀបរៀបរយ'}], ['grit','GRIT',{en:'Grit',km:'ការតស៊ូ'}]];

/* ten classes: g fivefold gifts, w kinds of work, s strength groups, m letters — each a weight */
var LG_CLASSES = [
  { id:'pioneer', m_:'🧗‍♂️', f_:'🧗‍♀️', name:{en:'The Pioneer',km:'អ្នកត្រួសត្រាយ'}, tag:{en:'Goes first. Starts what isn’t there yet.',km:'ទៅមុនគេ។ ចាប់ផ្តើមអ្វីដែលមិនទាន់មាន។'},
    good:[{en:'Seeing what could be and starting it',km:'មើលឃើញអ្វីដែលអាចកើតមាន ហើយចាប់ផ្តើមវា'},{en:'Taking risks in faith',km:'ហ៊ានប្រថុយដោយជំនឿ'},{en:'Gathering people to a new thing',km:'ប្រមូលមនុស្សមកកិច្ចការថ្មី'}],
    weak:[{en:'Finishing and maintaining',km:'បញ្ចប់ និងថែរក្សា'},{en:'Slowing down for people',km:'បន្ថយល្បឿនសម្រាប់មនុស្ស'}], party:['builder','shepherd'],
    g:{a:3,p:1,e:1}, w:{dream:3,rally:2}, s:{leading:2,thinking:1}, m:'NP' },
  { id:'herald', m_:'🦸‍♂️', f_:'🦸‍♀️', name:{en:'The Herald',km:'អ្នកប្រកាស'}, tag:{en:'Carries good news and gathers a crowd.',km:'នាំដំណឹងល្អ ហើយប្រមូលមនុស្ស។'},
    good:[{en:'Sharing the gospel naturally',km:'ចែកចាយដំណឹងល្អដោយធម្មជាតិ'},{en:'Making strangers into friends',km:'ធ្វើឲ្យមនុស្សមិនស្គាល់ក្លាយជាមិត្ត'},{en:'Lifting the room’s energy',km:'លើកកម្លាំងចិត្តអ្នកដទៃ'}],
    weak:[{en:'Details and follow-up',km:'ព័ត៌មានលម្អិត និងការតាមដាន'},{en:'Quiet, hidden work',km:'កិច្ចការស្ងាត់ៗ'}], party:['shepherd','strategist'],
    g:{e:3,a:1}, w:{rally:3,help:1}, s:{relating:2,leading:1}, m:'EF' },
  { id:'shepherd', m_:'👨‍🌾', f_:'👩‍🌾', name:{en:'The Shepherd',km:'អ្នកគង្វាល'}, tag:{en:'Knows every name. Nobody gets left behind.',km:'ស្គាល់គ្រប់ឈ្មោះ។ គ្មាននរណាត្រូវគេទុកចោល។'},
    good:[{en:'Walking with people for a long time',km:'ដើរជាមួយមនុស្សយូរអង្វែង'},{en:'Noticing who is hurting',km:'កត់សម្គាល់អ្នកដែលកំពុងឈឺចាប់'},{en:'Making a team feel like family',km:'ធ្វើឲ្យក្រុមដូចជាគ្រួសារ'}],
    weak:[{en:'Hard calls and conflict',km:'ការសម្រេចចិត្តពិបាក និងជម្លោះ'},{en:'Saying no',km:'ការនិយាយថា ទេ'}], party:['captain','pioneer'],
    g:{s:3,t:1}, w:{help:3,weigh:1}, s:{relating:3}, m:'FJ' },
  { id:'sage', m_:'🧙‍♂️', f_:'🧙‍♀️', name:{en:'The Sage',km:'អ្នកប្រាជ្ញ'}, tag:{en:'Makes hard things clear so others can grow.',km:'ធ្វើឲ្យរឿងពិបាកក្លាយជាច្បាស់ ដើម្បីឲ្យអ្នកដទៃលូតលាស់។'},
    good:[{en:'Teaching so people really get it',km:'បង្រៀនឲ្យមនុស្សយល់ពិតប្រាកដ'},{en:'Studying deep',km:'សិក្សាស៊ីជម្រៅ'},{en:'Building training that lasts',km:'បង្កើតការបណ្តុះបណ្តាលដែលស្ថិតស្ថេរ'}],
    weak:[{en:'Moving before it’s perfect',km:'ចាប់ផ្តើមមុនពេលវាល្អឥតខ្ចោះ'},{en:'Small talk and crowds',km:'ការជជែកលេង និងហ្វូងមនុស្ស'}], party:['herald','captain'],
    g:{t:3,p:1}, w:{weigh:2,plan:2}, s:{thinking:3}, m:'IT' },
  { id:'watchman', m_:'🧝‍♂️', f_:'🧝‍♀️', name:{en:'The Watchman',km:'អ្នកយាម'}, tag:{en:'Listens to God and tells the truth.',km:'ស្តាប់ព្រះ ហើយនិយាយការពិត។'},
    good:[{en:'Prayer and hearing God',km:'ការអធិស្ឋាន និងការស្តាប់ព្រះ'},{en:'Seeing what’s off before others do',km:'ឃើញអ្វីដែលខុសមុនអ្នកដទៃ'},{en:'Calling people back to what matters',km:'ហៅមនុស្សត្រឡប់មករកអ្វីដែលសំខាន់'}],
    weak:[{en:'Patience with slow change',km:'ការអត់ធ្មត់នឹងការផ្លាស់ប្តូរយឺត'},{en:'Saying hard things gently',km:'និយាយរឿងពិបាកដោយទន់ភ្លន់'}], party:['shepherd','builder'],
    g:{p:3,t:1}, w:{weigh:3,dream:1}, s:{thinking:2,relating:1}, m:'IN' },
  { id:'builder', m_:'👷‍♂️', f_:'👷‍♀️', name:{en:'The Builder',km:'អ្នកសាងសង់'}, tag:{en:'Gets it done, and done right.',km:'ធ្វើឲ្យចប់ ហើយធ្វើឲ្យត្រឹមត្រូវ។'},
    good:[{en:'Finishing what was started',km:'បញ្ចប់អ្វីដែលបានចាប់ផ្តើម'},{en:'Fixing and making things work',km:'ជួសជុល និងធ្វើឲ្យអ្វីៗដំណើរការ'},{en:'Showing up every day',km:'មកធ្វើការរាល់ថ្ងៃ'}],
    weak:[{en:'Changing plans midway',km:'ការផ្លាស់ប្តូរផែនការពាក់កណ្តាលផ្លូវ'},{en:'Dreaming far ahead',km:'ការស្រមៃទៅអនាគតឆ្ងាយ'}], party:['pioneer','maker'],
    g:{s:1,t:1}, w:{finish:3,plan:1}, s:{doing:3}, m:'SJ' },
  { id:'strategist', m_:'🕵️‍♂️', f_:'🕵️‍♀️', name:{en:'The Strategist',km:'អ្នកយុទ្ធសាស្ត្រ'}, tag:{en:'Turns vision into a plan with numbers.',km:'បំប្លែងចក្ខុវិស័យទៅជាផែនការដែលមានតួលេខ។'},
    good:[{en:'Plans, budgets and systems',km:'ផែនការ ថវិកា និងប្រព័ន្ធ'},{en:'Spotting the risk early',km:'ឃើញហានិភ័យទាន់ពេល'},{en:'Keeping many things on track',km:'រក្សារឿងជាច្រើនឲ្យដើរត្រូវផ្លូវ'}],
    weak:[{en:'Trusting without all the facts',km:'ការទុកចិត្តដោយគ្មានព័ត៌មានគ្រប់គ្រាន់'},{en:'Warmth under pressure',km:'ភាពកក់ក្តៅពេលមានសម្ពាធ'}], party:['herald','host'],
    g:{t:1,a:1}, w:{plan:3,weigh:2}, s:{thinking:2,doing:1}, m:'TJ' },
  { id:'maker', m_:'👨‍🎨', f_:'👩‍🎨', name:{en:'The Maker',km:'អ្នកច្នៃប្រឌិត'}, tag:{en:'Makes beauty that carries truth.',km:'បង្កើតភាពស្រស់ស្អាតដែលនាំការពិត។'},
    good:[{en:'Music, media, design, story',km:'តន្ត្រី មេឌៀ រចនា រឿងនិទាន'},{en:'Fresh ideas',km:'គំនិតថ្មីៗ'},{en:'Feeling what an audience feels',km:'យល់អារម្មណ៍អ្នកទស្សនា'}],
    weak:[{en:'Deadlines and routine',km:'ថ្ងៃផុតកំណត់ និងទម្លាប់ប្រចាំថ្ងៃ'},{en:'Paperwork',km:'ឯកសារ'}], party:['builder','strategist'],
    g:{p:1,e:1}, w:{dream:3,finish:1}, s:{thinking:1,relating:1}, m:'NFP' },
  { id:'host', m_:'👨‍🍳', f_:'👩‍🍳', name:{en:'The Host',km:'ម្ចាស់ផ្ទះ'}, tag:{en:'Makes everyone feel at home.',km:'ធ្វើឲ្យគ្រប់គ្នាមានអារម្មណ៍ដូចនៅផ្ទះ។'},
    good:[{en:'Serving before being asked',km:'បម្រើមុនពេលគេសុំ'},{en:'Food, rooms, welcome',km:'អាហារ បន្ទប់ ការស្វាគមន៍'},{en:'Holding a team together',km:'រក្សាក្រុមឲ្យនៅជាមួយគ្នា'}],
    weak:[{en:'Asking for help',km:'ការសុំជំនួយ'},{en:'Leading from the front',km:'ការដឹកនាំពីខាងមុខ'}], party:['captain','strategist'],
    g:{s:2}, w:{help:3,finish:2}, s:{relating:2,doing:2}, m:'SF' },
  { id:'captain', m_:'👨‍✈️', f_:'👩‍✈️', name:{en:'The Captain',km:'មេក្រុម'}, tag:{en:'Sets the direction and brings the team along.',km:'កំណត់ទិសដៅ ហើយនាំក្រុមទៅជាមួយ។'},
    good:[{en:'Deciding and owning it',km:'សម្រេចចិត្ត និងទទួលខុសត្រូវ'},{en:'Getting people moving',km:'ធ្វើឲ្យមនុស្សចាប់ផ្តើមធ្វើ'},{en:'Raising up other leaders',km:'បណ្តុះអ្នកដឹកនាំផ្សេងទៀត'}],
    weak:[{en:'Listening long enough',km:'ការស្តាប់ឲ្យបានគ្រប់គ្រាន់'},{en:'Resting',km:'ការសម្រាក'}], party:['shepherd','sage'],
    g:{a:2,e:1}, w:{rally:3,plan:1}, s:{leading:3}, m:'ETJ' }
];
function lgClassById_(id){ for(var i=0;i<LG_CLASSES.length;i++) if(LG_CLASSES[i].id===id) return LG_CLASSES[i]; return null; }

/* the games: cls the classes it suits, tags the Library's topics, mins ministries where it is levelled up at the base */
var LG_GAMES = [
  ['founder','🚀',{en:'Entrepreneur',km:'សហគ្រិន'},{en:'Start things: businesses, bases, projects',km:'ចាប់ផ្តើមអ្វីៗ៖ អាជីវកម្ម មូលដ្ឋាន គម្រោង'},['pioneer','captain','strategist'],['vision','lead','money'],['Cafe','Campus Director']],
  ['teacher','🎓',{en:'Educator',km:'អ្នកអប់រំ'},{en:'Teach, train teachers, run schools',km:'បង្រៀន បណ្តុះគ្រូ គ្រប់គ្រងសាលា'},['sage','shepherd'],['growth','comm'],['YDC','GP Education','LTN','GPDTS']],
  ['admin','🗂️',{en:'Administrator',km:'អ្នករដ្ឋបាល'},{en:'Run the office, people and systems',km:'គ្រប់គ្រងការិយាល័យ មនុស្ស និងប្រព័ន្ធ'},['strategist','builder','host'],['focus','teams','eos'],['Admin','HR']],
  ['media','🎬',{en:'Media & storytelling',km:'មេឌៀ និងការនិទានរឿង'},{en:'Film, photo, social media, writing',km:'វីដេអូ រូបថត បណ្តាញសង្គម ការសរសេរ'},['maker','herald'],['create','comm'],['GP Media']],
  ['tech','💻',{en:'Technology',km:'បច្ចេកវិទ្យា'},{en:'Software, websites, IT, AI tools',km:'កម្មវិធី គេហទំព័រ អាយធី ឧបករណ៍ AI'},['strategist','maker','sage'],['create','focus'],['Technical','GP Media']],
  ['music','🎵',{en:'Music & arts',km:'តន្ត្រី និងសិល្បៈ'},{en:'Play, lead worship, write, record',km:'លេង ដឹកនាំការថ្វាយបង្គំ និពន្ធ ថត'},['maker','watchman'],['create','faith'],['Worship']],
  ['care','💛',{en:'Counsellor & care',km:'អ្នកប្រឹក្សា និងការថែទាំ'},{en:'Counselling, social work, member care',km:'ការប្រឹក្សា ការងារសង្គម ការថែទាំសមាជិក'},['shepherd','watchman'],['conflict','growth','marriage'],['HR','Sry Noi']],
  ['host','🛎️',{en:'Hospitality & events',km:'បដិសណ្ឋារកិច្ច និងព្រឹត្តិការណ៍'},{en:'Guest houses, hotels, events, tourism',km:'ផ្ទះសំណាក់ សណ្ឋាគារ ព្រឹត្តិការណ៍ ទេសចរណ៍'},['host','captain'],['teams','culture'],['Hospitality','Community Night','Outreach Teams']],
  ['food','🍳',{en:'Chef & food',km:'ចុងភៅ និងអាហារ'},{en:'Cook, run a kitchen or a cafe',km:'ចម្អិន គ្រប់គ្រងផ្ទះបាយ ឬហាងកាហ្វេ'},['host','builder','maker'],['habits','money'],['Culinary','Cafe']],
  ['build','🔧',{en:'Builder & trades',km:'ជាង និងមុខរបរ'},{en:'Construction, electrics, repairs, vehicles',km:'សំណង់ អគ្គិសនី ជួសជុល យានយន្ត'},['builder'],['habits','focus'],['Technical']],
  ['money','📊',{en:'Finance',km:'ហិរញ្ញវត្ថុ'},{en:'Accounting, budgets, running the books',km:'គណនេយ្យ ថវិកា គ្រប់គ្រងបញ្ជី'},['strategist','builder'],['money','focus'],['Finances']],
  ['health','🩺',{en:'Health',km:'សុខភាព'},{en:'Nursing, first aid, community health',km:'គិលានុបដ្ឋាក សង្គ្រោះបឋម សុខភាពសហគមន៍'},['shepherd','builder'],['habits','growth'],[]],
  ['language','🗣️',{en:'Languages',km:'ភាសា'},{en:'Translate, interpret, teach a language',km:'បកប្រែ បកប្រែផ្ទាល់មាត់ បង្រៀនភាសា'},['sage','herald'],['comm','culture'],['YDC','GP Education']],
  ['sport','⚽',{en:'Sports & coaching',km:'កីឡា និងការបង្វឹក'},{en:'Coach, run leagues, youth work',km:'បង្វឹក រៀបចំការប្រកួត ការងារយុវជន'},['captain','herald','shepherd'],['teams','habits'],['Sports']],
  ['pastor','⛪',{en:'Pastor & missions',km:'គ្រូគង្វាល និងបេសកកម្ម'},{en:'Lead a church, plant, disciple, send',km:'ដឹកនាំក្រុមជំនុំ បង្កើតក្រុមជំនុំ បង្កើតសិស្ស'},['shepherd','pioneer','herald','watchman'],['faith','mission','prayer'],['Evangelism','Church Partnerships','Intercession','DBS']],
  ['land','🌾',{en:'Land & farming',km:'ដី និងកសិកម្ម'},{en:'Grow food, care for land and animals',km:'ដាំដំណាំ ថែដី និងសត្វ'},['builder','pioneer'],['habits','vision'],[]],
  ['design','🎨',{en:'Design',km:'ការរចនា'},{en:'Graphics, brands, spaces, clothes',km:'ក្រាហ្វិក យីហោ ទីកន្លែង សម្លៀកបំពាក់'},['maker'],['create'],['GP Media']],
  ['mobilise','📣',{en:'Mobiliser',km:'អ្នកកៀរគរ'},{en:'Recruit, fundraise, sales, partnerships',km:'ជ្រើសរើស រៃអង្គាសប្រាក់ លក់ ភាពជាដៃគូ'},['herald','captain','pioneer'],['comm','vision','lead'],['Outreach Teams','Church Partnerships']]
];
function lgGame_(id){ for(var i=0;i<LG_GAMES.length;i++) if(LG_GAMES[i][0]===id) return LG_GAMES[i]; return null; }
function lgGameName_(id){ if(!id) return ''; if(id.indexOf('c:')===0) return '⭐ '+id.slice(2); var g=lgGame_(id); return g ? g[1]+' '+lx_(g[2]) : ''; }

/* life by decade (after Erik Erikson: identity → intimacy → generativity → integrity) */
var LG_STAGES = [
  [0,24,'🥚',{en:'TEENS – EARLY 20s · CHARACTER SELECT',km:'វ័យជំទង់ – ដើម ២០ · ជ្រើសតួអង្គ'},{en:'Who am I? Whose am I? Learn how God made you. Try many things.',km:'តើខ្ញុំជានរណា? ខ្ញុំជារបស់នរណា? រៀនថាព្រះបង្កើតអ្នកយ៉ាងណា។ សាកល្បងរឿងជាច្រើន។'}],
  [20,29,'🗝️',{en:'20s · UNLOCK YOUR GAMES',km:'អាយុ ២០ · បើកហ្គេមរបស់អ្នក'},{en:'Game access. Pick two or three skill sets and level them up, so money never chooses your game for you. Find your party.',km:'បើកផ្លូវចូលហ្គេម។ ជ្រើសជំនាញពីរឬបី ហើយអភិវឌ្ឍវា ដើម្បីកុំឲ្យលុយជ្រើសហ្គេមជំនួសអ្នក។ រកក្រុមរបស់អ្នក។'}],
  [30,39,'🎮',{en:'30s · PLAY YOUR GAME',km:'អាយុ ៣០ · លេងហ្គេមរបស់អ្នក'},{en:'Go deep in the game you chose, with the people you chose. Build things that last. Switching games now costs you your party.',km:'លេងឲ្យស៊ីជម្រៅក្នុងហ្គេមដែលអ្នកបានជ្រើស ជាមួយមនុស្សដែលអ្នកបានជ្រើស។ កសាងអ្វីដែលស្ថិតស្ថេរ។ ប្តូរហ្គេមពេលនេះ ធ្វើឲ្យអ្នកបាត់ក្រុម។'}],
  [40,49,'🧑‍🏫',{en:'40s · SPECIALISE · TRAIN NEW PLAYERS',km:'អាយុ ៤០ · ឯកទេស · បង្វឹកអ្នកលេងថ្មី'},{en:'Double down on your specialty and pour it into the next generation.',km:'ផ្តោតលើឯកទេសរបស់អ្នក ហើយចាក់បង្ហូរវាទៅជំនាន់ក្រោយ។'}],
  [50,59,'🕹️',{en:'50s · BUILD YOUR OWN CONSOLE',km:'អាយុ ៥០ · សង់ម៉ាស៊ីនហ្គេមផ្ទាល់ខ្លួន'},{en:'Build the platforms other people play on: schools, bases, businesses, movements.',km:'សង់វេទិកាដែលអ្នកដទៃលេងនៅលើ៖ សាលា មូលដ្ឋាន អាជីវកម្ម ចលនា។'}],
  [60,200,'🏆',{en:'60s+ · LEGEND MODE · HAND OVER THE CONTROLLER',km:'អាយុ ៦០+ · កម្រិតវីរបុរស · ប្រគល់ឧបករណ៍បញ្ជា'},{en:'Bless, advise, give it away. Finish with joy and no regrets, surrounded by people.',km:'ឲ្យពរ ផ្តល់យោបល់ ចែករំលែក។ បញ្ចប់ដោយអំណរ គ្មានការសោកស្តាយ ហើយមានមនុស្សនៅជុំវិញ។'}]
];

/* ---------- the character, from the tests ---------- */
function lgMe_(){
  var pt=typeof myPType==='function' ? myPType() : null, gs=typeof myGS==='function' ? myGS() : null,
    ap=typeof myApest_==='function' ? myApest_() : null, we=typeof myWE_==='function' ? myWE_() : null, grp=null;
  if(gs && gs.top){ grp={ doing:0, leading:0, relating:0, thinking:0 }; (typeof jpGSOrder_==='function' ? jpGSOrder_(gs) : gs.top).forEach(function(id){ var g=typeof jpGroupOf_==='function' ? jpGroupOf_(id) : ''; if(grp[g]!=null) grp[g]++; }); }
  return { type:pt && pt.type || '', ps:pt && pt.scores || null, ap:ap && ap.scores || null, we:we && we.scores || null, grp:grp,
    n:(pt&&pt.type?1:0)+(gs&&gs.top?1:0)+(ap&&ap.scores?1:0)+(we&&we.scores?1:0) };
}
function lgAvg_(a){ a=a.filter(function(x){ return x!=null && !isNaN(x); }); return a.length ? Math.round(a.reduce(function(x,y){ return x+y; },0)/a.length) : null; }
function lgStats_(me){
  var P=me.ps, A=me.ap, W=me.we, G=me.grp, gp=function(k){ return G ? Math.min(100, G[k]*25) : null; }, c=function(v){ return v==null ? null : Math.max(0, Math.min(100, v)); };
  return { vision:lgAvg_([W&&c(W.dream), A&&c(A.a), A&&c(A.p), P&&c(100-P.S)]), voice:lgAvg_([W&&c(W.rally), A&&c(A.e), P&&c(P.E), gp('leading')]),
    heart:lgAvg_([W&&c(W.help), A&&c(A.s), P&&c(100-P.T), gp('relating')]), wisdom:lgAvg_([W&&c(W.weigh), A&&c(A.t), gp('thinking')]),
    order:lgAvg_([W&&c(W.plan), P&&c(P.J)]), grit:lgAvg_([W&&c(W.finish), gp('doing'), P&&c(P.S)]) };
}
/* every class scored 0..1 over the tests the person has; best first */
function lgRank_(me){
  if(!me.n) return [];
  return LG_CLASSES.map(function(C){
    var num=0, den=0, part=function(wt, map, val){ var s=0, t=0; Object.keys(map).forEach(function(k){ t+=map[k]; s+=map[k]*Math.max(0, Math.min(1, val(k))); }); if(t){ num+=wt*s/t; den+=wt; } };
    if(me.ap) part(0.3, C.g, function(k){ return (me.ap[k]||0)/100; });
    if(me.we) part(0.3, C.w, function(k){ return (me.we[k]||0)/100; });
    if(me.grp) part(0.25, C.s, function(k){ return (me.grp[k]||0)/4; });
    if(me.type){ var hit=0; C.m.split('').forEach(function(ch){ if(me.type.indexOf(ch)>-1) hit++; }); num+=0.15*hit/C.m.length; den+=0.15; }
    return { c:C, score:den ? num/den : 0 };
  }).sort(function(a, b){ return b.score-a.score; });
}
function lgSex_(){ var d=S.lg.d; return d && d.sex ? d.sex : (typeof mySex==='function' && mySex()==='female' ? 'f' : 'm'); }
function lgFace_(C){ return lgSex_()==='f' ? C.f_ : C.m_; }
function lgAge_(){ var b=S.me && S.me.birthday; if(!b || !/^\d{4}-/.test(b)) return null; var n=new Date(), a=n.getFullYear()-Number(b.slice(0,4)); if((n.getMonth()+1)*100+n.getDate() < Number(b.slice(5,7))*100+Number(b.slice(8,10))) a--; return a>10 && a<110 ? a : null; }
function lgYear_(){ return typeof jpYearC_==='function' ? jpYearC_() : new Date().getFullYear(); }
function lgOn_(){ return typeof jpOn_==='function' && jpOn_() && !S.demo && !S.stuPreview; }

/* ---------- load and save ---------- */
function lgBlank_(){ return { sex:'', games:[], outside:'', legacy:'', v10:'', v5:'', v1:'', q:{} }; }
function lgPut_(g){ S.lg.game=g||false; var d=g ? JSON.parse(JSON.stringify(g)) : lgBlank_(); if(!d.q) d.q={}; if(!d.games) d.games=[]; S.lg.d=d; }
function lgLoad_(){
  var G=S.lg; if(G.loading || G.game!==null || G.err) return;
  G.loading=true;
  run('lifeGameGet',[S.auth.user,S.auth.pin],function(d){ G.loading=false; if(!d || !d.ok){ G.err=lg_('loadErr'); render(); return; } lgPut_(d.game); if(d.game && (d.game.games||[]).length && !G.step) G.step=0; render(); },
    function(){ G.loading=false; G.err=lg_('loadErr'); render(); });
}
function lgSave_(then){
  var G=S.lg; clearTimeout(G.saveT); G.saveT=null; if(!G.d) return;
  if(G.busy){ G.again=true; return; }
  G.busy=true;
  run('lifeGameSave',[S.auth.user,S.auth.pin,G.d],function(d){
    G.busy=false;
    if(d && d.ok){ G.game=d.game; G.saved=true; var el=document.getElementById('lgSaved'); if(el){ el.textContent=lg_('saved'); el.hidden=false; setTimeout(function(){ if(el) el.hidden=true; }, 1800); } }
    else showMsg(lg_('saveErr'));
    if(G.again){ G.again=false; lgSave_(then); return; }
    if(then) then();
  }, function(){ G.busy=false; showMsg(lg_('saveErr')); if(G.again){ G.again=false; lgSoon_(); } });
}
function lgSoon_(){ var G=S.lg; clearTimeout(G.saveT); G.saveT=setTimeout(function(){ lgSave_(); }, 900); }

/* ---------- the screens ---------- */
var LG_STEPS=['start','char','map','games','vision','year','card'];
function lgBarHtml_(k, v){ var s=LG_STATS.filter(function(x){ return x[0]===k; })[0], n=v==null ? 0 : v, cells='';
  for(var i=0;i<10;i++) cells+='<i class="'+(i<Math.round(n/10)?'on':'')+'"></i>';
  return '<div class="lgStat" data-lgstat="'+k+'"><span class="lgStatN">'+esc(lx_(s[2]))+'</span><span class="lgCells" role="img" aria-label="'+esc(lx_(s[2])+' '+(v==null?'?':v))+'">'+cells+'</span><b>'+(v==null?'?':v)+'</b></div>'; }
function lgNavHtml_(){
  var G=S.lg, i=G.step, h='<div class="lgNav">';
  h+= i>0 ? '<button class="lgBtn ghost" id="lgBack">'+esc(lg_('back'))+'</button>' : '<span></span>';
  h+='<span class="lgSaved" id="lgSaved" hidden></span>';
  h+= i<LG_STEPS.length-1 ? '<button class="lgBtn" id="lgNext">'+esc(lg_('next'))+'</button>' : '<span></span>';
  return h+'</div>';
}
function lgHeadHtml_(key, vars){
  var i=S.lg.step, dots='';
  for(var k=1;k<LG_STEPS.length;k++) dots+='<button class="lgDot'+(k===i?' on':k<i?' done':'')+'" data-lgstep="'+k+'" aria-label="'+esc(lg_('lv')+' '+k)+'">'+k+'</button>';
  return '<div class="lgDots" id="lgDots">'+dots+'</div><div class="lgLv">'+esc(lg_('lv'))+' '+i+'</div><h3 class="lgH">'+esc(lg_(key, vars))+'</h3>';
}
function lgStartHtml_(){
  var G=S.lg, has=G.game && ((G.game.games||[]).length || G.game.v10 || G.game.legacy);
  return '<div class="lgTitle"><div class="lgCoin">🎮</div><h3 class="lgLogo">'+esc(lg_('title'))+'</h3>'+
    '<p>'+esc(lg_('intro1'))+'</p><p>'+esc(lg_('intro2'))+'</p><p>'+esc(lg_('intro3'))+'</p>'+
    '<button class="lgBtn big blink" id="lgStart">'+esc(lg_(has?'cont':'press'))+'</button><p class="lgFine">'+esc(lg_('priv'))+'</p></div>';
}
function lgCharHtml_(){
  var me=lgMe_(), rank=lgRank_(me), h=lgHeadHtml_('s_char');
  h+='<div class="lgSexRow">'+[['m','male'],['f','female']].map(function(x){ return '<button class="lgChip'+(lgSex_()===x[0]?' on':'')+'" data-lgsex="'+x[0]+'">'+esc(lg_(x[1]))+'</button>'; }).join('')+'</div>';
  if(!rank.length) return h+'<div class="lgCard lgLocked" id="lgNoChar"><div class="lgSprite">❓</div><p>'+esc(lg_('noTests'))+'</p><button class="lgBtn" id="lgGoTests">'+esc(lg_('goTests'))+'</button></div>'+lgNavHtml_();
  var C=rank[0].c, st=lgStats_(me), keys=LG_STATS.map(function(x){ return x[0]; }).filter(function(k){ return st[k]!=null; }),
    low=keys.slice().sort(function(a, b){ return st[a]-st[b]; }).slice(0, 2);
  var pk=S.lg.peek && S.lg.peek!==C.id ? lgClassById_(S.lg.peek) : null;
  if(pk) return h+lgPeekHtml_(pk)+lgRosterHtml_(C, rank[1] && rank[1].c, pk.id)+lgNavHtml_();
  h+='<div class="lgCard" id="lgChar" data-lgclass="'+C.id+'"><div class="lgHero">'+lgCharSvg_(lgGearOf_(me), lgSex_(), 210, C.id, null, lgMyLook_())+'</div>'+lgCustomHtml_(C)+
    '<div class="lgName">'+esc(lx_(C.name))+'</div><div class="lgTag">'+esc(lx_(C.tag))+'</div>'+
    lgRoleHtml_(C)+lgSkillsHtml_(C, lgGearOf_(me))+lgStoryHtml_(C)+lgGearHtml_(me)+
    '<div class="lgStats" id="lgStats">'+LG_STATS.map(function(x){ return lgBarHtml_(x[0], st[x[0]]); }).join('')+'</div>'+
    '<div class="lgList"><b>'+esc(lg_('good'))+'</b>'+C.good.map(function(x){ return '<div>▸ '+esc(lx_(x))+'</div>'; }).join('')+'</div>'+
    '<div class="lgList weak"><b>'+esc(lg_('weak'))+'</b>'+C.weak.map(function(x){ return '<div>▸ '+esc(lx_(x))+'</div>'; }).join('')+
      (low.length ? '<div class="lgLow">▾ '+low.map(function(k){ return esc(lx_(LG_STATS.filter(function(x){ return x[0]===k; })[0][2])); }).join(' · ')+'</div>' : '')+'</div>'+
    '<div class="lgList"><b>'+esc(lg_('party'))+'</b><div>'+C.party.map(function(id){ var P=lgClassById_(id); return lgFace_(P)+' '+esc(lx_(P.name)); }).join(' &nbsp; ')+'</div></div>'+
    (rank[1] ? '<div class="lgAlso">'+esc(lg_('alsoLike'))+': '+lgFace_(rank[1].c)+' '+esc(lx_(rank[1].c.name))+'</div>' : '')+'</div>';
  h+=lgRosterHtml_(C, rank[1] && rank[1].c, C.id);
  h+='<p class="lgFine" id="lgTestsN">'+esc(lg_('testsN',{n:me.n}))+(me.n<4 ? ' <button class="lgLink" id="lgGoTests">'+esc(lg_('goTests'))+' ▸</button>' : '')+'</p><p class="lgFine">'+esc(lg_('guide'))+'</p>';
  return h+lgNavHtml_();
}
function lgMapHtml_(){
  var age=lgAge_(), h=lgHeadHtml_('s_map')+'<p class="lgHint">'+esc(lg_('mapHint'))+'</p><div class="lgMap" id="lgMap">';
  var cur=-1; if(age!=null) LG_STAGES.forEach(function(s, i){ if(age>=s[0] && age<=s[1]) cur=i; });
  LG_STAGES.forEach(function(s, i){
    h+='<div class="lgStage'+(i===cur?' here':'')+'" data-lgstage="'+i+'"><div class="lgStageIco">'+s[2]+'</div><div><b>'+esc(lx_(s[3]))+'</b>'+(i===cur?'<span class="lgHere">'+esc(lg_('here'))+'</span>':'')+'<p>'+esc(lx_(s[4]))+'</p></div></div>';
  });
  return h+'</div><p class="lgWarn">⚠ '+esc(lg_('alone'))+'</p>'+lgNavHtml_();
}
function lgFits_(){ var r=lgRank_(lgMe_()), ids=r.slice(0, 2).map(function(x){ return x.c.id; }); return function(g){ return g[4].some(function(c){ return ids.indexOf(c)>-1; }); }; }
function lgGamesHtml_(){
  var d=S.lg.d, fit=lgFits_(), list=LG_GAMES.slice().sort(function(a, b){ return (fit(b)?1:0)-(fit(a)?1:0); });
  var h=lgHeadHtml_('s_games')+'<p class="lgHint">'+esc(lg_('gamesHint'))+'</p><div class="lgPicked" id="lgPicked">'+esc(lg_('picked',{n:d.games.length}))+'</div><div class="lgGames" id="lgGames">';
  list.forEach(function(g){
    var on=d.games.indexOf(g[0])>-1, here=g[6].map(function(m){ return t(m); });
    h+='<button class="lgGame'+(on?' on':'')+'" data-lggame="'+g[0]+'" aria-pressed="'+(on?'true':'false')+'"><span class="lgGameIco">'+g[1]+'</span><b>'+esc(lx_(g[2]))+'</b><small>'+esc(lx_(g[3]))+'</small>'+
      (fit(g) ? '<em>'+esc(lg_('forYou'))+'</em>' : '')+(on && here.length ? '<small class="lgHereAt">'+esc(lg_('playHere'))+': '+esc(here.join(', '))+'</small>' : '')+'</button>';
  });
  d.games.filter(function(x){ return x.indexOf('c:')===0; }).forEach(function(x){ h+='<button class="lgGame on" data-lggame="'+esc(x)+'" aria-pressed="true"><span class="lgGameIco">⭐</span><b>'+esc(x.slice(2))+'</b></button>'; });
  h+='</div><div class="lgOwn"><input id="lgOwnIn" maxlength="40" placeholder="'+esc(lg_('ownGame'))+'"><button class="lgBtn ghost" id="lgOwnAdd">'+esc(lg_('add'))+'</button></div>';
  h+=lgFieldHtml_('outside', lg_('outside'), lg_('outsidePh'), 2);
  return h+lgNavHtml_();
}
function lgMicOk_(){ return typeof gvHearOk_==='function' && gvHearOk_(); }
function lgFieldHtml_(f, label, ph, rows){
  var d=S.lg.d, M=S.lg.mic, rec=M && M.f===f;
  return '<div class="lgField" data-lgfield="'+f+'"><label for="lgIn_'+f+'">'+esc(label)+'</label><textarea id="lgIn_'+f+'" data-lgin="'+f+'" rows="'+(rows||3)+'" maxlength="'+(f==='outside'?600:900)+'" placeholder="'+esc(ph||'')+'">'+esc(d[f]||'')+'</textarea>'+
    (lgMicOk_() ? '<button class="lgMic'+(rec && M.mr?' on':'')+'" data-lgmic="'+f+'"'+(rec && M.hearing?' disabled':'')+'>'+(rec && M.hearing ? '✨ '+esc(lg_('writing')) : rec && M.mr ? '⏹ '+esc(lg_('stop')) : '🎙 '+esc(lg_('talk')))+'</button>' : '')+'</div>';
}
function lgVisionHtml_(){
  return lgHeadHtml_('s_vision')+'<p class="lgHint">'+esc(lg_('visionHint'))+'</p>'+
    lgFieldHtml_('legacy', lg_('legacy'))+lgFieldHtml_('v10', lg_('v10'))+lgFieldHtml_('v5', lg_('v5'))+lgFieldHtml_('v1', lg_('v1',{year:lgYear_()}))+lgNavHtml_();
}
function lgBooksFor_(gid){
  if(typeof GP_LIBRARY==='undefined' || !GP_LIBRARY.books) return null;
  var g=lgGame_(gid), tags=g ? g[5] : [];
  var list=GP_LIBRARY.books.filter(function(b){ return !tags.length || (b.tags||[]).some(function(x){ return tags.indexOf(x)>-1; }); });
  return (list.length ? list : GP_LIBRARY.books).slice(0, 14);
}
function lgBookTitle_(id){ if(typeof GP_LIBRARY==='undefined' || !GP_LIBRARY.books) return ''; var b=GP_LIBRARY.books.filter(function(x){ return x.id===id; })[0]; return b ? (typeof libTitle_==='function' ? libTitle_(b) : b.title) : ''; }
function lgYearHtml_(){
  var d=S.lg.d, y=lgYear_(), h=lgHeadHtml_('s_year',{year:y})+'<p class="lgHint">'+esc(lg_('yearHint'))+'</p>';
  if(!d.games.length) h+='<p class="lgWarn" id="lgNoGames">⚠ '+esc(lg_('pickGamesFirst'))+'</p>';
  ['1','2','3','4'].forEach(function(k){
    var q=d.q[k]||{}, job=S.jp && S.jp.draft && S.jp.draft.q && S.jp.draft.q[k] && S.jp.draft.q[k].a, books=q.game ? lgBooksFor_(q.game) : null;
    h+='<div class="lgQuest" data-lgq="'+k+'"><div class="lgQHead"><b>Q'+k+' '+y+'</b><span>'+esc(typeof JP_QMONTHS!=='undefined' ? t(JP_QMONTHS[Number(k)-1]) : '')+'</span></div>'+
      '<div class="lgQJob">'+(job ? '⚔️ '+esc(jpLabel_(job)) : '<span class="lgDim">'+esc(lg_('noJob'))+'</span> <button class="lgLink" data-lgplan="'+k+'">'+esc(lg_('pickJob'))+' ▸</button>')+'</div>'+
      lgAwayHtml_(k, y)+
      '<label for="lgQG_'+k+'">'+esc(lg_('levels'))+'</label><select id="lgQG_'+k+'" data-lgqgame="'+k+'"><option value="">'+esc(lg_('chooseGame'))+'</option>'+
        d.games.map(function(g){ return '<option value="'+esc(g)+'"'+(q.game===g?' selected':'')+'>'+esc(lgGameName_(g))+'</option>'; }).join('')+'</select>'+
      '<label for="lgQW_'+k+'">'+esc(lg_('why'))+'</label><textarea id="lgQW_'+k+'" data-lgqwhy="'+k+'" rows="2" maxlength="300">'+esc(q.why||'')+'</textarea>'+
      (q.game ? '<label for="lgQB_'+k+'">'+esc(lg_('book'))+'</label>'+(books ? '<select id="lgQB_'+k+'" data-lgqbook="'+k+'"><option value="">'+esc(lg_('noBook'))+'</option>'+
        books.map(function(b){ return '<option value="'+esc(b.id)+'"'+(q.book===b.id?' selected':'')+'>'+esc(typeof libTitle_==='function' ? libTitle_(b) : b.title)+'</option>'; }).join('')+'</select>' : '<div class="lgDim">'+esc(lg_('books'))+'</div>') : '')+'</div>';
  });
  return h+lgNavHtml_();
}
function lgMyRocks_(){ if(typeof rocksAll_!=='function' || typeof rkQ_!=='function') return []; var Q=rkQ_(); return rocksAll_().filter(function(r){ return r.owner===S.me.id && r.year===Q.year && r.q===Q.q; }); }
function lgCardHtml_(){
  var d=S.lg.d, me=lgMe_(), rank=lgRank_(me), C=rank.length ? rank[0].c : null, st=lgStats_(me), y=lgYear_(), rocks=lgMyRocks_();
  var h=lgHeadHtml_('s_card')+'<div class="lgCard lgPlayer" id="lgPlayer"><div class="lgPTop"><div class="lgHero sm">'+(C ? lgCharSvg_(lgGearOf_(me), lgSex_(), 84, C.id, null, lgMyLook_()) : '❓')+'</div><div><div class="lgName">'+esc(S.me.name||'')+'</div><div class="lgTag">'+esc(C ? lx_(C.name) : lg_('noTests'))+'</div></div></div>';
  if(C) h+='<div class="lgStats">'+LG_STATS.map(function(x){ return lgBarHtml_(x[0], st[x[0]]); }).join('')+'</div>';
  h+='<div class="lgList"><b>'+esc(lg_('myGames'))+'</b>'+(d.games.length ? d.games.map(function(g){ return '<div>'+esc(lgGameName_(g))+'</div>'; }).join('') : '<div class="lgDim">—</div>')+'</div>';
  if(d.outside) h+='<div class="lgList"><b>'+esc(lg_('outsideL'))+'</b><div>'+esc(d.outside)+'</div></div>';
  if(d.v10) h+='<div class="lgList"><b>'+esc(lg_('in10'))+'</b><div>'+esc(d.v10)+'</div></div>';
  h+='<div class="lgList"><b>'+esc(lg_('s_year',{year:y}).toUpperCase())+'</b>'+['1','2','3','4'].map(function(k){
    var q=d.q[k]||{}, job=S.jp && S.jp.draft && S.jp.draft.q && S.jp.draft.q[k] && S.jp.draft.q[k].a, bt=q.book ? lgBookTitle_(q.book) : '';
    return '<div class="lgQLine" data-lgqline="'+k+'"><i>Q'+k+'</i> '+esc(job ? jpLabel_(job, true) : '—')+(q.game ? ' → '+esc(lgGameName_(q.game)) : '')+(bt ? ' · 📚 '+esc(bt) : '')+(q.why ? '<small>'+esc(q.why)+'</small>' : '')+'</div>'; }).join('')+'</div>';
  h+='<div class="lgList" id="lgQuests"><b>'+esc(lg_('quests'))+'</b>'+(rocks.length ? rocks.map(function(r){ var p=typeof rockPctOf_==='function' ? rockPctOf_(r) : 0;
    return '<div class="lgRock"><span>'+(r.status==='done'?'★':r.status==='off'?'✗':'▸')+' '+esc(r.title)+'</span><span class="lgXp"><i style="width:'+p+'%"></i></span><b>'+p+'%</b></div>'; }).join('') : '<div class="lgDim">'+esc(lg_('noQuests'))+'</div>')+'</div></div>';
  h+='<p class="lgFine">'+esc(lg_('cardHint'))+'</p><button class="lgBtn big" id="lgToPlan">'+esc(lg_('toPlan',{year:y}))+'</button>';
  return h+lgNavHtml_();
}
function lifeGameHtml_(){
  var G=S.lg;
  if(G.err) return '<div class="lgScreen" id="lgScreen"><p class="lgWarn">'+esc(G.err)+'</p><button class="lgBtn" id="lgRetry">'+esc(lg_('again'))+'</button></div>';
  if(G.game===null || !G.d) return '<div class="lgScreen" id="lgScreen"><div class="lgTitle"><p class="blink">'+esc(lg_('loading'))+'</p></div></div>';
  var s=LG_STEPS[G.step]||'start';
  var body=s==='char' ? lgCharHtml_() : s==='map' ? lgMapHtml_() : s==='games' ? lgGamesHtml_() : s==='vision' ? lgVisionHtml_() : s==='year' ? lgYearHtml_() : s==='card' ? lgCardHtml_() : lgStartHtml_();
  return '<div class="lgScreen" id="lgScreen" data-lgstep="'+s+'">'+body+'</div>';
}
/* the way in from My plan's first screen */
function lgBannerHtml_(){ return lgOn_() ? '<button class="lgBanner" id="lgBanner">'+esc(lg_('banner'))+' ▶</button>' : ''; }

/* ---------- speaking an answer: the same recording → voiceAudio → the background function → voiceResult ---------- */
function lgMicDrop_(G){ G=G||S.lg; var M=G.mic; if(!M) return; clearTimeout(M.max); clearTimeout(M.poll); clearTimeout(M.wait); var mr=M.mr; M.mr=null; if(mr){ try{ mr.ondataavailable=null; mr.onstop=null; mr.stop(); }catch(e){} } if(M.stream){ try{ M.stream.getTracks().forEach(function(k){ k.stop(); }); }catch(e){} } G.mic=null; }
function lgMic_(f, G0, done){   // G0, done: another page's (Annual Goals): its own {mic}, and what to do with the words
  var G=G0||S.lg, M=G.mic;
  if(M && M.f===f && M.mr){ try{ M.mr.stop(); }catch(e){ lgMicDrop_(G); render(); } return; }
  if(M) return;
  M=G.mic={ f:f, mr:null, hearing:false, G:G, done:done };
  navigator.mediaDevices.getUserMedia({ audio:true }).then(function(stream){
    if(G.mic!==M){ stream.getTracks().forEach(function(k){ k.stop(); }); return; }
    var mime=typeof gvRecMime_==='function' ? gvRecMime_() : '', mr, chunks=[], at=Date.now();
    try{ mr=new MediaRecorder(stream, mime ? { mimeType:mime, audioBitsPerSecond:32000 } : { audioBitsPerSecond:32000 }); }catch(e){ try{ mr=new MediaRecorder(stream); }catch(e2){ stream.getTracks().forEach(function(k){ k.stop(); }); G.mic=null; showMsg(lg_('micErr')); render(); return; } }
    mr.ondataavailable=function(e){ if(e.data && e.data.size) chunks.push(e.data); };
    mr.onstop=function(){
      try{ stream.getTracks().forEach(function(k){ k.stop(); }); }catch(e){}
      if(G.mic!==M) return; clearTimeout(M.max); M.mr=null; M.stream=null;
      var type=mr.mimeType||mime||'audio/webm', blob=new Blob(chunks, { type:type });
      if(!blob.size || Date.now()-at<600){ G.mic=null; showMsg(lg_('micErr')); render(); return; }
      lgHear_(M, blob, type);
    };
    M.mr=mr; M.stream=stream;
    try{ mr.start(1000); }catch(e){ lgMicDrop_(G); showMsg(lg_('micErr')); render(); return; }
    M.max=setTimeout(function(){ if(M.mr===mr){ try{ mr.stop(); }catch(e){} } }, S.lgRecMax || 120000);
    render();
  }, function(){ if(G.mic===M) G.mic=null; showMsg(lg_('micBlock')); render(); });
}
function lgHear_(M, blob, type){
  var G=M.G||S.lg, id=typeof gvJobId_==='function' ? gvJobId_() : String(Date.now())+Math.random().toString(16).slice(2), ms=S.gvPollMs || (typeof GV_POLL_MS!=='undefined' ? GV_POLL_MS : 2000);
  function live(){ return G.mic===M; }
  function fail(){ if(!live()) return; clearTimeout(M.poll); clearTimeout(M.wait); G.mic=null; showMsg(lg_('micErr')); render(); }
  M.hearing=true; render();
  M.wait=setTimeout(fail, S.gvHearWait || 95000);
  function poll(){
    if(!live()) return;
    run('voiceResult',[S.auth.user,S.auth.pin,id], function(d){
      if(!live()) return;
      if(d && d.ok && d.pending){ M.poll=setTimeout(poll, ms); return; }
      if(!(d && d.ok)){ fail(); return; }
      clearTimeout(M.wait); G.mic=null;
      if(M.done){ var said=String(d.text||'').trim(); if(said) M.done(said); else showMsg(lg_('micErr')); render(); return; }
      var w=String(d.text||'').trim(), el=document.getElementById('lgIn_'+M.f), cur=String(el ? el.value : (G.d[M.f]||'')).trim();
      if(w){ G.d[M.f]=((cur ? cur+' ' : '')+w).slice(0, M.f==='outside' ? 600 : 900); lgSoon_(); } else showMsg(lg_('micErr'));
      render();
    }, function(){ if(live()) M.poll=setTimeout(poll, ms*2); });
  }
  var fr=new FileReader(); fr.onerror=fail;
  fr.onload=function(){
    if(!live()) return;
    run('voiceAudio',[S.auth.user,S.auth.pin,id,String(fr.result||'').split(',')[1]||'',type], function(d){
      if(!live()) return; if(!(d && d.ok)){ fail(); return; }
      fetch('/.netlify/functions/voice-background', { method:'POST', headers:{ 'Content-Type':'application/json' }, body:JSON.stringify({ kind:'hear', user:S.auth.user, pin:S.auth.pin, id:id, spoke:typeof gvLang_==='function' ? gvLang_() : 'en' }) })
        .then(function(r){ if(!live()) return; if(r.status===202 || r.ok) M.poll=setTimeout(poll, ms); else fail(); }, fail);
    }, fail);
  };
  fr.readAsDataURL(blob);
}

/* ---------- binding ---------- */
function lgGo_(n){ var G=S.lg; lgMicDrop_(); G.step=Math.max(0, Math.min(LG_STEPS.length-1, n)); if(G.saveT) lgSave_(); render(); window.scrollTo(0,0); }
function bindLifeGame_(){
  var ban=document.getElementById('lgBanner'); if(ban) ban.onclick=function(){ S.jp.tab='game'; render(); window.scrollTo(0,0); };
  var scr=document.getElementById('lgScreen'); if(!scr) return;
  var G=S.lg, d=G.d, $=function(id){ return document.getElementById(id); };
  if(G.game===null && !G.err){ lgLoad_(); if(typeof jpLoad_==='function') jpLoad_(); return; }
  var re=$('lgRetry'); if(re) re.onclick=function(){ G.err=''; render(); };
  var arm=$('lgArmory'); if(arm) arm.ontoggle=function(){ G.armory=arm.open; };
  bindLgMoba_(); bindLgCustom_();
  if(!d) return;
  if(LG_STEPS[G.step]==='year' && typeof GP_LIBRARY==='undefined' && typeof libLoad_==='function' && !G.libAsked){ G.libAsked=true; libLoad_(); }
  var b=$('lgStart'); if(b) b.onclick=function(){ lgGo_(1); };
  b=$('lgNext'); if(b) b.onclick=function(){ lgGo_(G.step+1); };
  b=$('lgBack'); if(b) b.onclick=function(){ lgGo_(G.step-1); };
  scr.querySelectorAll('[data-lgstep]').forEach(function(x){ if(x.tagName==='BUTTON') x.onclick=function(){ lgGo_(Number(x.getAttribute('data-lgstep'))); }; });
  scr.querySelectorAll('[data-lgsex]').forEach(function(x){ x.onclick=function(){ d.sex=x.getAttribute('data-lgsex'); lgSoon_(); render(); }; });
  var gt=$('lgGoTests'); if(gt) gt.onclick=function(){ S.view='tests'; render(); window.scrollTo(0,0); };
  scr.querySelectorAll('[data-lggame]').forEach(function(x){ x.onclick=function(){
    var id=x.getAttribute('data-lggame'), i=d.games.indexOf(id);
    if(i>-1){ d.games.splice(i, 1); ['1','2','3','4'].forEach(function(k){ if(d.q[k] && d.q[k].game===id){ d.q[k].game=''; d.q[k].book=''; } }); }
    else { if(d.games.length>=3){ showMsg(lg_('max3')); return; } d.games.push(id); if(typeof gpTap==='function') gpTap(); }
    lgSoon_(); render();
  }; });
  var oa=$('lgOwnAdd'), oi=$('lgOwnIn');
  if(oa && oi){ var addOwn=function(){ var v=String(oi.value||'').replace(/[|\s]+/g,' ').trim().slice(0, 40); if(!v) return; if(d.games.length>=3){ showMsg(lg_('max3')); return; } if(d.games.indexOf('c:'+v)===-1) d.games.push('c:'+v); lgSoon_(); render(); };
    oa.onclick=addOwn; oi.onkeydown=function(e){ if(e.key==='Enter'){ e.preventDefault(); addOwn(); } }; }
  scr.querySelectorAll('[data-lgin]').forEach(function(x){ x.oninput=function(){ d[x.getAttribute('data-lgin')]=x.value; lgSoon_(); }; });
  scr.querySelectorAll('[data-lgmic]').forEach(function(x){ x.onclick=function(){ scr.querySelectorAll('[data-lgin]').forEach(function(a){ d[a.getAttribute('data-lgin')]=a.value; }); lgMic_(x.getAttribute('data-lgmic')); }; });
  var qOf_=function(k){ return d.q[k] || (d.q[k]={ game:'', why:'', book:'' }); };
  scr.querySelectorAll('[data-lgqgame]').forEach(function(x){ x.onchange=function(){ var q=qOf_(x.getAttribute('data-lgqgame')); q.game=x.value; q.book=''; lgSoon_(); render(); }; });
  scr.querySelectorAll('[data-lgqwhy]').forEach(function(x){ x.oninput=function(){ qOf_(x.getAttribute('data-lgqwhy')).why=x.value; lgSoon_(); }; });
  scr.querySelectorAll('[data-lgqbook]').forEach(function(x){ x.onchange=function(){ qOf_(x.getAttribute('data-lgqbook')).book=x.value; lgSoon_(); }; });
  var toPlan=function(step){ lgSave_(); S.jp.tab='plan'; if(step!=null && S.jp.plan!==null && !(S.jp.plan && S.jp.plan.submitted && !S.jp.edit)) S.jp.step=step; render(); window.scrollTo(0,0); };
  bindLgAway_(scr);
  scr.querySelectorAll('[data-lgplan]').forEach(function(x){ x.onclick=function(){ toPlan(Number(x.getAttribute('data-lgplan'))); }; });
  b=$('lgToPlan'); if(b) b.onclick=function(){ toPlan(null); };
}

/* Leadership's view (Jobs & your plan → Everyone's plans): each person's life game, read only. */
function lgAllHtml_(d){
  var games=(d && d.games) || {}, ids=(d.people||[]).filter(function(id){ return games[id]; });
  var h='<details class="card" id="lgAll"><summary><b>'+esc(lg_('allT',{n:ids.length}))+'</b></summary>';
  if(!ids.length) return h+'<p class="sub" style="margin-top:6px">'+esc(lg_('allNone'))+'</p></details>';
  ids.sort(function(a,b){ return String(nameOf(a)).localeCompare(String(nameOf(b))); });
  function line(label, text){ return text ? '<div class="pmeta" style="margin-top:4px"><b>'+esc(label)+':</b> '+esc(text)+'</div>' : ''; }
  ids.forEach(function(id){
    var g=games[id], names=(g.games||[]).map(lgGameName_).filter(Boolean).join(' · ');
    h+='<details class="lgAllOne" data-lgall="'+esc(id)+'" style="margin-top:8px;border-top:1px solid var(--line);padding-top:8px"><summary><b>'+esc(nameOf(id))+'</b>'+(names ? ' <span class="pmeta">'+esc(names)+'</span>' : '')+'</summary>'+
      line(lg_('allOut'), g.outside)+line('10', g.v10)+line('5', g.v5)+line('1', g.v1)+line(lg_('allLegacy'), g.legacy);
    ['1','2','3','4'].forEach(function(q){ var x=g.q && g.q[q]; if(x && (x.game || x.why)) h+=line('Q'+q, [lgGameName_(x.game), x.why].filter(Boolean).join(' — ')); });
    h+='</details>';
  });
  return h+'</details>';
}

/* ---------- the drawn character and its gear (Dec 2026, Uriah: "build out the characters much more … helmet personality …
   weapons … the feet being the strengths … different style of helmets, weapons, boots … little stories about them") ----------
   One layered drawing: a body (boy / girl) and four pieces of gear, each chosen by one test — so every mix of results has
   its own character and nothing is stored. A test not taken leaves its slot empty ("locked"). */
var LG_GEAR = {
  helm: { slot:{en:'HELMET',km:'មួក'}, from:{en:'Personality',km:'បុគ្គលិកលក្ខណៈ'}, items:{
    NT:{ name:{en:'Thinker’s visor',km:'មួកអ្នកគិត'}, why:{en:'You see how things work and how they could work better.',km:'អ្នកមើលឃើញរបៀបដែលអ្វីៗដំណើរការ និងរបៀបធ្វើឲ្យប្រសើរជាង។'}, who:'N + T' },
    NF:{ name:{en:'Guide’s circlet',km:'មកុដអ្នកនាំផ្លូវ'}, why:{en:'You see people and who they could become.',km:'អ្នកមើលឃើញមនុស្ស និងអ្វីដែលពួកគេអាចក្លាយជា។'}, who:'N + F' },
    SJ:{ name:{en:'Keeper’s helm',km:'មួកអ្នកថែរក្សា'}, why:{en:'You keep things steady and keep your word.',km:'អ្នករក្សាអ្វីៗឲ្យនឹងនរ ហើយរក្សាពាក្យសន្យា។'}, who:'S + J' },
    SP:{ name:{en:'Scout’s cap',km:'មួកអ្នកស៊ើបផ្លូវ'}, why:{en:'You move fast and deal with what is in front of you.',km:'អ្នកធ្វើសកម្មភាពលឿន ហើយដោះស្រាយអ្វីដែលនៅចំពោះមុខ។'}, who:'S + P' } } },
  weapon: { slot:{en:'WEAPON',km:'អាវុធ'}, from:{en:'Fivefold gift',km:'អំណោយទានប្រាំយ៉ាង'}, items:{
    a:{ name:{en:'Trailblazer’s banner',km:'ទង់អ្នកត្រួសត្រាយ'}, why:{en:'You plant a flag where nobody has gone yet.',km:'អ្នកដោតទង់នៅកន្លែងដែលគ្មាននរណាទៅដល់។'}, who:{en:'Apostle',km:'សាវក'} },
    p:{ name:{en:'Watchman’s horn',km:'ស្នែងអ្នកយាម'}, why:{en:'You hear what God is saying and sound it out.',km:'អ្នកឮអ្វីដែលព្រះមានបន្ទូល ហើយប្រកាសវា។'}, who:{en:'Prophet',km:'ហោរា'} },
    e:{ name:{en:'Herald’s torch',km:'ចន្លុះអ្នកប្រកាស'}, why:{en:'You carry the good news into dark places.',km:'អ្នកនាំដំណឹងល្អទៅកន្លែងងងឹត។'}, who:{en:'Evangelist',km:'អ្នកផ្សាយដំណឹងល្អ'} },
    s:{ name:{en:'Shepherd’s staff',km:'ដំបងអ្នកគង្វាល'}, why:{en:'You gather, guard and walk with people.',km:'អ្នកប្រមូល ការពារ និងដើរជាមួយមនុស្ស។'}, who:{en:'Shepherd',km:'គ្រូគង្វាល'} },
    t:{ name:{en:'Teacher’s sword',km:'ដាវគ្រូបង្រៀន'}, why:{en:'You handle the Word well and make it clear.',km:'អ្នកប្រើព្រះបន្ទូលបានត្រឹមត្រូវ ហើយពន្យល់ឲ្យច្បាស់។'}, who:{en:'Teacher',km:'គ្រូបង្រៀន'} } } },
  boots: { slot:{en:'BOOTS',km:'ស្បែកជើង'}, from:{en:'GP Strengths',km:'ចំណុចខ្លាំង GP'}, items:{
    doing:{ name:{en:'Work boots',km:'ស្បែកជើងការងារ'}, why:{en:'You get things done, step after step.',km:'អ្នកធ្វើកិច្ចការឲ្យសម្រេច មួយជំហានម្តងៗ។'}, who:{en:'Doing',km:'ការធ្វើ'} },
    leading:{ name:{en:'Captain’s boots',km:'ស្បែកជើងមេដឹកនាំ'}, why:{en:'You step out first and others follow.',km:'អ្នកដើរចេញមុន ហើយអ្នកដទៃដើរតាម។'}, who:{en:'Leading',km:'ការដឹកនាំ'} },
    relating:{ name:{en:'Walking sandals',km:'ស្បែកជើងសង្រែក'}, why:{en:'You walk beside people at their pace.',km:'អ្នកដើរក្បែរមនុស្ស តាមល្បឿនរបស់ពួកគេ។'}, who:{en:'Relating',km:'ទំនាក់ទំនង'} },
    thinking:{ name:{en:'Pathfinder boots',km:'ស្បែកជើងអ្នករកផ្លូវ'}, why:{en:'You find the way before you take it.',km:'អ្នករកផ្លូវមុននឹងដើរ។'}, who:{en:'Thinking',km:'ការគិត'} } } },
  shield: { slot:{en:'SHIELD',km:'ខែល'}, from:{en:'Energy at work',km:'ថាមពលក្នុងការងារ'}, items:{
    dream:{ name:{en:'Dreamer’s shield',km:'ខែលអ្នកស្រមៃ'}, why:{en:'New ideas give you energy.',km:'គំនិតថ្មីផ្តល់ថាមពលដល់អ្នក។'}, who:{en:'Dream',km:'ស្រមៃ'} },
    plan:{ name:{en:'Planner’s shield',km:'ខែលអ្នករៀបផែនការ'}, why:{en:'A clear plan gives you energy.',km:'ផែនការច្បាស់ផ្តល់ថាមពលដល់អ្នក។'}, who:{en:'Plan',km:'ផែនការ'} },
    weigh:{ name:{en:'Weigher’s shield',km:'ខែលអ្នកថ្លឹងថ្លែង'}, why:{en:'Testing an idea gives you energy.',km:'ការពិនិត្យគំនិតផ្តល់ថាមពលដល់អ្នក។'}, who:{en:'Weigh',km:'ថ្លឹងថ្លែង'} },
    rally:{ name:{en:'Rally shield',km:'ខែលអ្នកប្រមូលផ្តុំ'}, why:{en:'Getting people moving gives you energy.',km:'ការជំរុញមនុស្សឲ្យធ្វើសកម្មភាពផ្តល់ថាមពលដល់អ្នក។'}, who:{en:'Rally',km:'ប្រមូលផ្តុំ'} },
    help:{ name:{en:'Helper’s shield',km:'ខែលអ្នកជួយ'}, why:{en:'Coming alongside gives you energy.',km:'ការជួយអ្នកដទៃផ្តល់ថាមពលដល់អ្នក។'}, who:{en:'Help',km:'ជួយ'} },
    finish:{ name:{en:'Finisher’s shield',km:'ខែលអ្នកបញ្ចប់'}, why:{en:'Getting it over the line gives you energy.',km:'ការបញ្ចប់កិច្ចការផ្តល់ថាមពលដល់អ្នក។'}, who:{en:'Finish',km:'បញ្ចប់'} } } }
};
var LG_SLOTS=['helm','weapon','boots','shield'];
var LG_STORY = {
  pioneer:{en:'You grew up looking over the next hill. When others say “nobody has done that here”, you hear an invitation. Your road is the one that isn’t on the map yet.',km:'អ្នកធំឡើងដោយសម្លឹងមើលភ្នំបន្ទាប់។ ពេលគេនិយាយថា «គ្មាននរណាធ្វើបែបនេះនៅទីនេះទេ» អ្នកឮជាការអញ្ជើញ។ ផ្លូវរបស់អ្នកគឺផ្លូវដែលមិនទាន់មានក្នុងផែនទី។'},
  herald:{en:'You can’t keep good news to yourself. Give you a crowd, a street or one tired stranger, and you’ll find the words. Your road runs through every place people gather.',km:'អ្នកមិនអាចលាក់ដំណឹងល្អទុកតែម្នាក់ឯងបានទេ។ មិនថាហ្វូងមនុស្ស ផ្លូវ ឬមនុស្សចម្លែកម្នាក់ដែលនឿយហត់ អ្នកនឹងរកពាក្យបាន។ ផ្លូវរបស់អ្នកកាត់គ្រប់ទីកន្លែងដែលមនុស្សជួបជុំ។'},
  shepherd:{en:'You notice who is missing from the table. People tell you things they tell nobody else. Your road is slow on purpose, because you won’t leave anyone behind.',km:'អ្នកកត់សម្គាល់ថានរណាខ្វះពីតុ។ មនុស្សប្រាប់អ្នកនូវអ្វីដែលពួកគេមិនប្រាប់នរណាផ្សេង។ ផ្លូវរបស់អ្នកយឺតដោយចេតនា ព្រោះអ្នកមិនទុកនរណាចោលទេ។'},
  sage:{en:'You ask “but is it true?” until you get to the bottom. You love the moment a hard thing becomes clear to someone. Your road is lined with people you have taught.',km:'អ្នកសួរថា «តើវាពិតឬទេ?» រហូតដល់យល់ច្បាស់។ អ្នកស្រឡាញ់ពេលដែលរឿងពិបាកក្លាយជាច្បាស់សម្រាប់នរណាម្នាក់។ ផ្លូវរបស់អ្នកពោរពេញដោយមនុស្សដែលអ្នកបានបង្រៀន។'},
  watchman:{en:'You are awake when others sleep. You sense what is coming and you pray before you speak. Your road climbs to the high places where you can see far.',km:'អ្នកភ្ញាក់ពេលអ្នកដទៃដេក។ អ្នកដឹងអ្វីដែលនឹងមកដល់ ហើយអធិស្ឋានមុននិយាយ។ ផ្លូវរបស់អ្នកឡើងទៅទីខ្ពស់ ដែលអ្នកអាចមើលឃើញឆ្ងាយ។'},
  builder:{en:'You like it when a thing works and keeps working. While others talk, you have already started. Your road is paved, because you paved it.',km:'អ្នកចូលចិត្តពេលអ្វីមួយដំណើរការ ហើយបន្តដំណើរការ។ ពេលអ្នកដទៃនិយាយ អ្នកបានចាប់ផ្តើមរួចហើយ។ ផ្លូវរបស់អ្នកក្រាលរួច ព្រោះអ្នកជាអ្នកក្រាលវា។'},
  strategist:{en:'You see three moves ahead. A mess looks to you like a puzzle waiting to be solved. Your road is the shortest one, and you drew it first.',km:'អ្នកមើលឃើញបីជំហានទៅមុខ។ ភាពរញ៉េរញ៉ៃមើលទៅដូចល្បែងផ្គុំរូបដែលរង់ចាំដោះស្រាយ។ ផ្លូវរបស់អ្នកខ្លីបំផុត ហើយអ្នកបានគូរវាជាមុន។'},
  maker:{en:'You make things that weren’t there this morning. A song, a film, a meal, a room: you leave beauty behind you. Your road is the one people stop to look at.',km:'អ្នកបង្កើតអ្វីដែលមិនមានកាលពីព្រឹកមិញ។ ចម្រៀង វីដេអូ អាហារ បន្ទប់៖ អ្នកបន្សល់ទុកភាពស្រស់ស្អាត។ ផ្លូវរបស់អ្នកគឺផ្លូវដែលមនុស្សឈប់មើល។'},
  host:{en:'Your door is open and the kettle is on. Strangers become friends at your table, and friends become family. Your road always leads back home, with more people than you left with.',km:'ទ្វាររបស់អ្នកបើកចំហ ហើយទឹកកំពុងដាំ។ មនុស្សចម្លែកក្លាយជាមិត្តនៅតុរបស់អ្នក ហើយមិត្តក្លាយជាគ្រួសារ។ ផ្លូវរបស់អ្នកតែងនាំត្រឡប់មកផ្ទះវិញ ជាមួយមនុស្សច្រើនជាងពេលចេញទៅ។'},
  captain:{en:'When nobody knows what to do, people look at you. You carry the weight and you share the win. Your road is the one a whole team walks together.',km:'ពេលគ្មាននរណាដឹងថាត្រូវធ្វើអ្វី មនុស្សមើលមកអ្នក។ អ្នកទទួលបន្ទុក ហើយចែករំលែកជ័យជម្នះ។ ផ្លូវរបស់អ្នកគឺផ្លូវដែលក្រុមទាំងមូលដើរជាមួយគ្នា។'}
};
function lgTopKey_(o){ var best='', v=-1; if(!o) return ''; Object.keys(o).forEach(function(k){ if(typeof o[k]==='number' && o[k]>v){ v=o[k]; best=k; } }); return best; }
function lgHelmKey_(type){ if(!type) return ''; var N=type.indexOf('N')>-1; return N ? (type.indexOf('T')>-1 ? 'NT' : 'NF') : (type.indexOf('J')>-1 ? 'SJ' : 'SP'); }
/* which piece each test gives this person ('' = that test isn't taken) */
function lgGearOf_(me){
  var g={ helm:lgHelmKey_(me.type), weapon:lgTopKey_(me.ap), boots:me.grp ? lgTopKey_(me.grp) : '', shield:lgTopKey_(me.we) };
  LG_SLOTS.forEach(function(s){ if(!LG_GEAR[s].items[g[s]]) g[s]=''; });
  return g;
}
var LG_C = { ink:'#17150f', skin:'#f0c29a', skinSh:'#d99f73', hair:'#2a1d16', hairHi:'#5a4336', blue:'#1f44ff', blueSh:'#1735cc', blueHi:'#6f88ff', sky:'#b9c6ff', skySh:'#8c9df0',
  gold:'#ffb323', goldSh:'#d98a00', goldHi:'#ffe09a', steel:'#c9d2e3', steelSh:'#8f9bb5', steelHi:'#f4f7fd', wood:'#a76a00', woodSh:'#7a4d00', leather:'#6b4226', leatherSh:'#46290f',
  paper:'#fffdfa', paperSh:'#e6dccb', red:'#e0492f', redSh:'#a32d1a', blush:'#f29b8e', pants:'#2b2f45', pantsSh:'#1c1f31', ivory:'#f6ead0', ivorySh:'#d9c49a', white:'#ffffff', halo:'#f2ece3' };
/* each class wears its own cape: [colour, shade] */
var LG_CAPE = { pioneer:['#e0492f','#a32d1a'], herald:['#ffb323','#d98a00'], shepherd:['#1e7a4c','#14573a'], sage:['#6a4bd6','#4a32a3'], watchman:['#33415f','#222c44'],
  builder:['#a76a00','#7a4d00'], strategist:['#1735cc','#0f2590'], maker:['#d6408f','#a12a69'], host:['#e58a1f','#b3660d'], captain:['#8c1c2c','#5f101c'] };
function lgO_(w){ return ' stroke="'+LG_C.ink+'" stroke-width="'+(w||4)+'" stroke-linejoin="round" stroke-linecap="round"'; }
function lgP_(d, fill, w){ return '<path d="'+d+'" fill="'+fill+'"'+lgO_(w)+'/>'; }          /* an outlined shape */
function lgN_(d, fill, op){ return '<path d="'+d+'" fill="'+fill+'"'+(op?' opacity="'+op+'"':'')+'/>'; }   /* shading, no outline */
function lgS_(d, col, w){ return '<path d="'+d+'" fill="none" stroke="'+col+'" stroke-width="'+(w||3)+'" stroke-linecap="round" stroke-linejoin="round"/>'; }
function lgDot_(x, y, r, fill, w){ return '<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'"'+(w===0?'':lgO_(w||3))+'/>'; }
function lgLimb_(x1, y1, x2, y2, w, col){ var d='M'+x1+' '+y1+'L'+x2+' '+y2; return lgS_(d, LG_C.ink, w+7)+lgS_(d, col, w); }
function lgSpark_(x, y, r, fill){ var q=r*0.28; return '<path d="M'+x+' '+(y-r)+'L'+(x+q)+' '+(y-q)+'L'+(x+r)+' '+y+'L'+(x+q)+' '+(y+q)+'L'+x+' '+(y+r)+'L'+(x-q)+' '+(y+q)+'L'+(x-r)+' '+y+'L'+(x-q)+' '+(y-q)+'Z" fill="'+fill+'"/>'; }

function lgHelmSvg_(k){ var C=LG_C, s='';
  if(k==='NT'){   /* Thinker's visor: a polished dome, a raised glass visor, a gem on top */
    s+=lgP_('M70 88Q68 34 120 34Q172 34 170 88Q120 74 70 88Z', C.steel);
    s+=lgN_('M150 44Q168 60 167 84Q160 80 152 78Q156 60 150 44Z', C.steelSh)+lgS_('M88 56Q98 42 116 40', C.steelHi, 5);
    s+=lgP_('M78 66Q120 52 162 66V80Q120 66 78 80Z', C.sky, 3)+lgS_('M90 68Q104 62 116 61', C.white, 3)+lgN_('M140 62Q152 64 160 68V78Q152 73 140 71Z', C.skySh);
    s+=lgP_('M68 86Q120 70 172 86V96Q120 80 68 96Z', C.gold, 3)+lgN_('M68 92Q120 76 172 92V96Q120 80 68 96Z', C.goldSh);
    s+=lgDot_(82,88,2.200,C.goldHi,0)+lgDot_(120,80,2.200,C.goldHi,0)+lgDot_(158,88,2.200,C.goldHi,0);
    s+=lgP_('M114 34L120 22L126 34Z', C.gold, 3)+lgDot_(120,19,5,C.blue,3)+lgDot_(118.500,17.500,1.500,C.white,0);
  }
  if(k==='NF'){   /* Guide's circlet: a gold band, a blue gem, two wings and a star */
    s+=lgP_('M70 74Q60 58 46 56Q52 70 50 82Q62 84 72 82Z', C.paper, 3)+lgS_('M54 66Q62 70 68 76', C.paperSh, 2.500);
    s+=lgP_('M170 74Q180 58 194 56Q188 70 190 82Q178 84 168 82Z', C.paper, 3)+lgS_('M186 66Q178 70 172 76', C.paperSh, 2.500);
    s+=lgP_('M70 72Q120 54 170 72V84Q120 66 70 84Z', C.gold, 3.500)+lgN_('M70 80Q120 62 170 80V84Q120 66 70 84Z', C.goldSh)+lgS_('M84 68Q100 62 112 61', C.goldHi, 3);
    s+=lgP_('M120 52L131 66L120 80L109 66Z', C.blue, 3.500)+lgN_('M120 52L131 66L120 80Z', C.blueSh)+lgN_('M120 56L114 66L120 64Z', C.blueHi);
    s+=lgDot_(92,71,3,C.red,2.500)+lgDot_(148,71,3,C.red,2.500);
    s+=lgSpark_(120,34,9,C.gold)+lgSpark_(120,34,4,C.goldHi);
  }
  if(k==='SJ'){   /* Keeper's helm: a full helm with cheek guards, a nose guard and a red crest */
    s+=lgP_('M106 40Q92 4 124 8Q152 10 150 46Q136 30 120 34Q112 34 106 40Z', C.red)+lgN_('M134 14Q150 22 148 44Q140 34 132 32Q138 24 134 14Z', C.redSh)+lgS_('M112 30Q112 16 124 14', C.blush, 3);
    s+=lgP_('M68 92Q66 32 120 32Q174 32 172 92Q150 80 120 80Q90 80 68 92Z', C.steel);
    s+=lgN_('M152 42Q172 60 170 90Q162 86 154 83Q158 62 152 42Z', C.steelSh)+lgS_('M86 58Q96 44 114 40', C.steelHi, 5);
    s+=lgP_('M68 88Q64 112 76 128Q84 122 84 108V86Z', C.steel, 3.500)+lgP_('M172 88Q176 112 164 128Q156 122 156 108V86Z', C.steel, 3.500)+lgN_('M168 92Q172 110 164 124Q160 118 160 108Z', C.steelSh);
    s+=lgP_('M66 84Q120 68 174 84V94Q120 78 66 94Z', C.gold, 3)+lgN_('M66 90Q120 74 174 90V94Q120 78 66 94Z', C.goldSh);
    s+=lgP_('M115 78H125V104Q120 108 115 104Z', C.gold, 3)+lgN_('M121 80H125V104Q122 106 121 105Z', C.goldSh);
    s+=lgDot_(80,87,2.200,C.goldHi,0)+lgDot_(100,82,2.200,C.goldHi,0)+lgDot_(140,82,2.200,C.goldHi,0)+lgDot_(160,87,2.200,C.goldHi,0)+lgDot_(76,112,2,C.steelHi,0)+lgDot_(164,112,2,C.steelSh,0);
  }
  if(k==='SP'){   /* Scout's cap: a soft cap with a brim, a band and a long feather */
    s+=lgP_('M148 48Q170 8 202 6Q196 30 168 56Z', C.gold, 3.500)+lgN_('M168 56Q192 32 202 6Q190 40 172 58Z', C.goldSh)+lgS_('M154 48Q176 22 198 10', C.ink, 2)+lgN_('M196 8Q204 4 204 12Q200 14 196 8Z', C.red);
    s+=lgP_('M70 84Q70 34 122 34Q170 36 170 84Q120 66 70 84Z', C.sky)+lgN_('M150 44Q168 58 168 82Q160 78 152 76Q156 60 150 44Z', C.skySh)+lgS_('M88 56Q98 44 114 41', C.white, 5);
    s+=lgP_('M70 76Q120 58 170 76V86Q120 68 70 86Z', C.blue, 3)+lgN_('M70 82Q120 64 170 82V86Q120 68 70 86Z', C.blueSh);
    s+=lgP_('M56 90Q120 62 184 90Q186 98 178 98Q120 78 62 98Q54 98 56 90Z', C.sky, 3.500)+lgN_('M62 96Q120 76 178 96Q120 80 62 96Z', C.skySh)+lgDot_(152,74,5,C.gold,3)+lgDot_(150.500,72.500,1.500,C.goldHi,0);
  }
  return s; }

/* the weapon is held in the right hand at (182,203) */
function lgWeaponSvg_(k){ var C=LG_C, s='';
  if(k==='a'){   /* Trailblazer's banner */
    s+=lgS_('M182 44V284', C.ink, 11)+lgS_('M182 44V284', C.wood, 5.500)+lgS_('M180 60V276', C.goldHi, 1.500);
    s+=lgP_('M186 50H234L221 68L234 86H186Z', C.gold)+lgN_('M186 76H226L234 86H186Z', C.goldSh)+lgS_('M190 56H222', C.goldHi, 3);
    s+=lgSpark_(204,68,11,C.blue)+lgSpark_(204,68,4.500,C.blueHi);
    s+=lgP_('M186 90H214L208 99L214 108H186Z', C.red, 3)+lgN_('M186 102H210L214 108H186Z', C.redSh);
    s+=lgDot_(182,38,7,C.gold,3.500)+lgDot_(180,36,2,C.goldHi,0)+lgP_('M175 280H189V288H175Z', C.gold, 3);
  }
  if(k==='p'){   /* Watchman's horn */
    s+=lgS_('M180 212Q160 236 176 252', C.leather, 3);
    s+=lgP_('M170 210Q200 206 214 150L236 160Q222 226 174 230Z', C.ivory)+lgN_('M178 222Q214 214 230 162L236 160Q222 226 174 230Z', C.ivorySh)+lgS_('M184 208Q204 198 214 168', C.white, 3);
    s+=lgP_('M210 146L240 160L236 170L206 156Z', C.gold, 3.500)+lgN_('M222 160L238 168L236 170L208 158Z', C.goldSh);
    s+=lgP_('M168 206H180V232H168Z', C.gold, 3.500)+lgN_('M175 208H180V230H175Z', C.goldSh)+lgP_('M194 200L204 204L198 226L188 224Z', C.gold, 3);
    s+=lgS_('M228 138Q232 132 230 124', C.gold, 3.500)+lgS_('M238 142Q244 134 242 122', C.gold, 3.500)+lgS_('M218 136Q220 130 218 126', C.gold, 3.500);
  }
  if(k==='e'){   /* Herald's torch */
    s+=lgP_('M176 152H188L186 252Q182 256 178 252Z', C.wood)+lgN_('M183 154H188L186 252Q184 254 183 253Z', C.woodSh)+lgS_('M177 172H187M177 232H187', C.leatherSh, 3);
    s+=lgP_('M166 134H198L192 156H172Z', C.gold)+lgN_('M186 136H198L192 156H184Z', C.goldSh)+lgS_('M172 139H182', C.goldHi, 3);
    s+=lgP_('M182 62Q210 92 204 118Q200 138 182 138Q164 138 160 118Q156 98 170 84Q172 96 178 96Q174 80 182 62Z', C.red);
    s+=lgN_('M182 84Q198 104 194 120Q191 132 182 132Q173 132 170 120Q168 108 176 100Q178 108 181 106Q178 96 182 84Z', C.gold);
    s+=lgN_('M182 106Q190 116 188 124Q186 130 182 130Q178 130 176 124Q175 118 182 106Z', C.goldHi);
    s+=lgSpark_(208,70,5,C.gold)+lgSpark_(158,66,4,C.gold)+lgDot_(200,52,2,C.red,0)+lgDot_(166,48,1.800,C.gold,0);
  }
  if(k==='s'){   /* Shepherd's staff */
    s+=lgS_('M182 284V82Q182 46 206 46Q228 46 228 68Q228 84 212 84', C.ink, 13)+lgS_('M182 284V82Q182 46 206 46Q228 46 228 68Q228 84 212 84', C.wood, 6.500)+lgS_('M180 270V86Q180 52 202 49', C.goldHi, 1.800);
    s+=lgP_('M175 118H189V130H175Z', C.gold, 3)+lgP_('M175 268H189V288H175Z', C.gold, 3)+lgN_('M184 270H189V288H184Z', C.goldSh);
    s+=lgS_('M186 124Q196 132 194 144', C.leather, 2.500)+lgP_('M188 144H200L198 160Q194 164 190 160Z', C.gold, 3)+lgN_('M191 148H197V157H191Z', C.goldHi)+lgSpark_(194,152,3.500,C.red);
  }
  if(k==='t'){   /* Teacher's sword */
    s+=lgP_('M174 190V70L182 46L190 70V190Z', C.steel)+lgN_('M182 46L190 70V190H182Z', C.steelSh)+lgS_('M178 76V182', C.steelHi, 2.500)+lgS_('M182 60V186', C.ink, 1.500);
    s+=lgP_('M158 186Q182 178 206 186V198Q182 190 158 198Z', C.gold)+lgN_('M158 194Q182 186 206 194V198Q182 190 158 198Z', C.goldSh)+lgDot_(182,190,4,C.blue,2.500)+lgDot_(158,192,4.500,C.gold,3)+lgDot_(206,192,4.500,C.gold,3);
    s+=lgP_('M177 196H187V222H177Z', C.leather, 3.500)+lgS_('M177 204H187M177 212H187', C.leatherSh, 2.500)+lgDot_(182,228,7,C.gold,3.500)+lgDot_(180,226,2,C.goldHi,0);
    s+=lgSpark_(198,56,6,C.goldHi)+lgSpark_(166,84,3.500,C.goldHi);
  }
  return s; }

/* one boot: x = the leg's left edge (leg 22 wide), d = 1 toe to the right, -1 toe to the left */
function lgBoot_(k, x, d){ var C=LG_C, s='', m=x+11;
  var X=function(v){ return d>0 ? x+v : x+22-v; };           /* mirror a point for the left foot */
  var sh=function(pts){ return 'M'+pts.map(function(p){ return X(p[0])+' '+p[1]; }).join('L')+'Z'; };
  if(k==='doing'){   /* Work boots: thick sole, steel toe, laces */
    s+=lgP_(sh([[-3,240],[25,240],[25,262],[38,268],[38,280],[-3,280]]), C.leather)+lgN_(sh([[18,242],[25,242],[25,262],[38,268],[38,274],[18,274]]), C.leatherSh, .55);
    s+=lgP_(sh([[24,264],[38,268],[38,278],[24,278]]), C.steel, 3)+lgP_(sh([[-5,278],[40,278],[40,288],[-5,288]]), C.ink, 3)+lgS_(sh([[-1,283],[36,283]]).replace('Z',''), C.steelSh, 2);
    s+=lgP_(sh([[-5,236],[27,236],[27,246],[-5,246]]), C.wood, 3)+lgS_('M'+X(4)+' 252L'+X(16)+' 256M'+X(4)+' 260L'+X(16)+' 264M'+X(4)+' 268L'+X(16)+' 272', C.goldHi, 2.500);
  } else if(k==='leading'){   /* Captain's boots: tall, folded gold cuff, a star spur */
    s+=lgP_(sh([[-3,220],[25,220],[25,262],[38,268],[38,282],[-3,282]]), C.pants)+lgN_(sh([[17,222],[25,222],[25,262],[38,268],[38,276],[17,276]]), C.ink, .45)+lgS_('M'+X(3)+' 236V272', C.steelSh, 2.500);
    s+=lgP_(sh([[-6,214],[28,214],[30,232],[-8,232]]), C.gold, 3.500)+lgN_(sh([[-7,226],[29,226],[30,232],[-8,232]]), C.goldSh)+lgS_('M'+X(0)+' 219H'+X(14), C.goldHi, 2.500);
    s+=lgP_(sh([[-5,280],[40,280],[40,288],[-5,288]]), C.ink, 3)+lgP_(sh([[-3,258],[25,258],[25,265],[-3,265]]), C.gold, 2.500)+lgSpark_(X(-6),262,6,C.gold)+lgSpark_(X(-6),262,2.500,C.goldHi);
  } else if(k==='relating'){   /* Walking sandals: an open foot, crossed straps */
    s+=lgP_(sh([[0,244],[22,244],[22,264],[36,270],[36,280],[0,280]]), C.skin)+lgN_(sh([[15,246],[22,246],[22,264],[36,270],[36,276],[15,276]]), C.skinSh, .6);
    s+=lgS_('M'+X(28)+' 272V279M'+X(32)+' 273V279', C.skinSh, 1.800);
    s+=lgP_(sh([[-4,278],[40,278],[40,287],[-4,287]]), C.leather, 3)+lgN_(sh([[-2,283],[38,283],[38,286],[-2,286]]), C.leatherSh);
    s+=lgS_('M'+X(0)+' 250L'+X(22)+' 262M'+X(22)+' 250L'+X(0)+' 262M'+X(20)+' 270L'+X(34)+' 278', C.ink, 7)+lgS_('M'+X(0)+' 250L'+X(22)+' 262M'+X(22)+' 250L'+X(0)+' 262M'+X(20)+' 270L'+X(34)+' 278', C.wood, 3.500);
    s+=lgDot_(m,256,3.500,C.gold,2.500);
  } else if(k==='thinking'){   /* Pathfinder boots: soft boots, a compass at the ankle, a wing at the heel */
    s+=lgP_(sh([[-10,246],[-24,236],[-22,252],[-12,262]]), C.paper, 3)+lgS_('M'+X(-20)+' 242L'+X(-12)+' 252', C.paperSh, 2);
    s+=lgP_(sh([[-3,234],[25,234],[25,262],[38,268],[38,280],[-3,280]]), C.sky)+lgN_(sh([[17,236],[25,236],[25,262],[38,268],[38,275],[17,275]]), C.skySh)+lgS_('M'+X(3)+' 244V270', C.white, 2.500);
    s+=lgP_(sh([[-5,230],[27,230],[27,240],[-5,240]]), C.blue, 3)+lgP_(sh([[-5,278],[40,278],[40,288],[-5,288]]), C.blueSh, 3);
    s+=lgDot_(m,256,7.500,C.gold,3)+lgDot_(m,256,4,C.paper,0)+lgN_('M'+m+' 251L'+(m+2)+' 256L'+m+' 261L'+(m-2)+' 256Z', C.red);
  } else {           /* no strengths test yet: plain shoes */
    s+=lgP_(sh([[-2,256],[24,256],[24,266],[36,270],[36,282],[-2,282]]), C.leatherSh)+lgP_(sh([[-4,280],[38,280],[38,287],[-4,287]]), C.ink, 3);
  }
  return s; }
function lgBootsSvg_(k){ return lgBoot_(k, 94, -1)+lgBoot_(k, 124, 1); }

/* the shield sits on the left arm, centred on (58,198) */
function lgShieldSvg_(k){ var C=LG_C, s='', e='';
  if(!k) return '';
  s+=lgP_('M24 162Q58 152 92 162V200Q92 230 58 246Q24 230 24 200Z', C.steel)+lgN_('M58 156Q76 157 92 162V200Q92 230 58 246Z', C.steelSh, .55);
  s+=lgP_('M32 170Q58 162 84 170V199Q84 223 58 236Q32 223 32 199Z', C.blue, 3)+lgN_('M58 165Q72 166 84 170V199Q84 223 58 236Z', C.blueSh)+lgS_('M38 176Q46 172 54 171', C.blueHi, 3);
  s+=lgDot_(28,168,2,C.steelHi,0)+lgDot_(88,168,2,C.steelHi,0)+lgDot_(27,200,2,C.steelHi,0)+lgDot_(89,200,2,C.steelHi,0)+lgDot_(58,241,2,C.steelHi,0);
  if(k==='dream') e=lgSpark_(58,198,19,C.gold)+lgSpark_(58,198,8,C.goldHi)+lgSpark_(74,180,5,C.paper)+lgSpark_(42,216,4,C.paper);
  if(k==='plan') e=lgP_('M44 184H72V214H44Z', C.paper, 3)+lgS_('M49 192H67M49 199H67M49 206H60', C.blueSh, 2.500)+lgP_('M64 204L70 198L76 204L70 216Z', C.gold, 2.500);
  if(k==='weigh') e=lgS_('M58 182V216M48 216H68', C.gold, 4)+lgS_('M42 188H74', C.gold, 4)+lgP_('M36 200H48Q46 208 42 208Q38 208 36 200Z', C.paper, 2.500)+lgP_('M68 200H80Q78 208 74 208Q70 208 68 200Z', C.paper, 2.500)+lgS_('M42 188L37 200M42 188L47 200M74 188L69 200M74 188L79 200', C.goldHi, 1.500)+lgDot_(58,181,3.500,C.goldHi,2);
  if(k==='rally') e=lgS_('M46 180V220', C.paper, 4)+lgP_('M48 181H76L69 191L76 201H48Z', C.gold, 3)+lgN_('M48 195H72L76 201H48Z', C.goldSh)+lgSpark_(59,191,5,C.red);
  if(k==='help') e=lgP_('M58 220Q38 206 38 193Q38 182 47.500 182Q54 182 58 190Q62 182 68.500 182Q78 182 78 193Q78 206 58 220Z', C.red, 3)+lgN_('M58 220Q78 206 78 193Q78 186 74 183.500Q76 200 58 214Z', C.redSh)+lgS_('M45 190Q46 186 50 186', C.blush, 2.500);
  if(k==='finish') e=lgS_('M42 198L54 211L76 184', C.ink, 12)+lgS_('M42 198L54 211L76 184', C.gold, 6.500)+lgS_('M44 197L54 207', C.goldHi, 2);
  return s+e; }


/* each hero has its own look: a hairstyle for a boy and for a girl, a skin tone and a hair colour (so the roster isn't ten copies) */
var LG_SKINS = [['#f7d6b4','#dfb48b'],['#f0c29a','#d99f73'],['#e3ad7f','#c48858'],['#d39a69','#b07a4c'],['#c08350','#9b6436'],['#9a6438','#774a26']];
var LG_HAIRS = [['#2a1d16','#5a4336'],['#14100d','#3d3129'],['#4a2e1f','#7a5440'],['#6e3520','#a3583a'],['#8a5a2b','#b8844d'],['#e8c25c','#f6e2a1'],['#2f55d4','#6f8fff'],['#d6589a','#f08fc0'],['#b8bcc8','#e6e8ee']];
var LG_LOOK_OPTS = {
  hair:['spiky','crop','swoop','curly','buzz','topknot','long','bob','pony','bun','braid','puffs'],
  eyes:['round','big','happy','almond','sleepy','wink','focus'],
  brows:['soft','arched','bold','angled','kind'],
  mouth:['smile','grin','laugh','smirk','calm','cheeky'],
  extra:['none','freckles','glasses','roundGlasses','studs','mole','plaster','paint']
};
/* each hero's own look: [boy's hair, girl's hair, skin, hair colour, eyes, brows, mouth, extra, nose] */
var LG_LOOK = {
  pioneer:   ['spiky','pony',1,0,'big','angled','grin','paint','button'],
  herald:    ['swoop','long',2,2,'happy','arched','laugh','studs','dot'],
  shepherd:  ['crop','braid',3,0,'round','kind','smile','freckles','button'],
  sage:      ['curly','bun',0,3,'almond','soft','calm','roundGlasses','line'],
  watchman:  ['buzz','long',4,1,'focus','bold','calm','none','line'],
  builder:   ['curly','bob',3,4,'round','bold','grin','plaster','button'],
  strategist:['swoop','bob',2,1,'almond','angled','smirk','glasses','line'],
  maker:     ['topknot','puffs',1,7,'wink','arched','cheeky','freckles','dot'],
  host:      ['crop','pony',5,2,'happy','soft','laugh','mole','button'],
  captain:   ['topknot','braid',4,1,'focus','bold','smile','none','button']
};
/* the look: the hero's own, with what the person chose laid over it (custom: {hair, hairCol, skin, eyes, brows, mouth, extra}) */
function lgLookOf_(cls, girl, custom){ var L=LG_LOOK[cls]||LG_LOOK.pioneer, c=custom||{}, O=LG_LOOK_OPTS;
  var pick=function(k, dflt){ return c[k]!=null && c[k]!=='' && O[k].indexOf(c[k])>-1 ? c[k] : dflt; };
  var ski=c.skin!=null && c.skin!=='' && LG_SKINS[+c.skin] ? +c.skin : L[2], hci=c.hairCol!=null && c.hairCol!=='' && LG_HAIRS[+c.hairCol] ? +c.hairCol : L[3];
  return { style:pick('hair', girl ? L[1] : L[0]), skinI:ski, hairI:hci, skin:LG_SKINS[ski][0], skinSh:LG_SKINS[ski][1], hair:LG_HAIRS[hci][0], hairHi:LG_HAIRS[hci][1],
    eyes:pick('eyes', L[4]), brows:pick('brows', L[5]), mouth:pick('mouth', L[6]), extra:pick('extra', L[7]), nose:L[8] }; }
/* drawn before the body: long hair, a ponytail, a bun */
function lgHairBack_(st, C){ var s='';
  if(st==='long') s+=lgP_('M72 86Q54 150 72 190Q84 196 96 188L100 120Q150 110 144 188Q156 196 168 190Q186 150 168 86Z', C.hair)+lgS_('M70 150Q68 170 76 184M172 150Q172 170 166 184', C.hairHi, 2.500);
  if(st==='braid') s+=lgP_('M72 86Q62 120 74 136H166Q178 120 168 86Z', C.hair);
  if(st==='bob') s+=lgP_('M70 86Q60 126 74 140Q96 146 100 130H140Q144 146 166 140Q180 126 170 86Z', C.hair)+lgS_('M76 128Q78 136 86 138M164 128Q162 136 154 138', C.hairHi, 2.500);
  if(st==='pony') s+=lgP_('M146 56Q198 46 194 104Q192 136 174 150Q184 112 170 86Q162 66 146 64Z', C.hair)+lgS_('M180 70Q190 92 184 124', C.hairHi, 3)+lgDot_(156,60,6,LG_C.gold,3);
  if(st==='puffs') s+=lgDot_(80,52,17,C.hair,4)+lgDot_(160,52,17,C.hair,4)+lgS_('M72 46Q76 40 82 40M152 40Q158 40 162 44', C.hairHi, 3)+lgDot_(92,62,4,LG_C.gold,2.500)+lgDot_(148,62,4,LG_C.gold,2.500);
  if(st==='topknot') s+=lgDot_(120,36,14,C.hair,4)+lgS_('M113 30Q119 25 126 28', C.hairHi, 3)+lgP_('M112 48H128V54H112Z', LG_C.red, 2.500);
  if(st==='bun') s+=lgDot_(120,40,18,C.hair,4)+lgS_('M110 32Q118 26 128 30', C.hairHi, 3)+lgS_('M104 52Q120 56 136 52', LG_C.gold, 4);
  return s; }
/* drawn over the face: the fringe and the top of the head */
function lgHairFront_(st, C){ var s='', girlTop=lgP_('M72 96Q70 44 120 44Q170 44 168 96Q160 74 140 66Q128 80 104 80Q86 80 78 72Q74 82 72 96Z', C.hair)+lgS_('M92 58Q104 50 118 50', C.hairHi, 4);
  if(st==='spiky') s+=lgP_('M74 92Q70 44 120 44Q170 44 166 92Q160 72 146 68L138 78L128 66L116 78L106 66L94 78Q80 76 74 92Z', C.hair)+lgS_('M92 58Q104 50 118 50', C.hairHi, 4)+lgP_('M112 46Q116 30 132 34Q126 38 126 46Z', C.hair, 3.500);
  if(st==='crop') s+=lgP_('M74 90Q70 44 120 44Q170 44 166 90Q160 66 120 62Q82 64 74 90Z', C.hair)+lgS_('M90 56Q104 48 120 48', C.hairHi, 4)+lgS_('M104 50Q108 58 106 64', C.ink, 2.200);
  if(st==='swoop') s+=lgP_('M74 92Q70 44 120 44Q170 44 166 90Q164 74 150 66Q122 86 88 80Q80 82 74 92Z', C.hair)+lgS_('M92 56Q112 48 142 54', C.hairHi, 4)+lgS_('M150 66Q132 74 112 76', C.hairHi, 2);
  if(st==='curly'){ [[80,72],[86,58],[98,48],[113,43],[128,43],[143,48],[155,58],[161,72]].forEach(function(p){ s+=lgDot_(p[0],p[1],11,C.hair,3.500); });
    s+=lgN_('M82 84Q78 54 120 50Q162 54 158 84Q150 66 120 64Q90 66 82 84Z', C.hair)+lgS_('M96 50Q100 46 104 48M124 42Q128 40 132 42M146 50Q150 48 152 52', C.hairHi, 2.500); }
  if(st==='long' || st==='braid') s+=girlTop+lgP_('M72 92Q66 108 74 122Q82 112 80 94Z', C.hair, 3.500)+lgP_('M168 92Q174 108 166 122Q158 112 160 94Z', C.hair, 3.500);
  if(st==='braid'){ [[160,124],[163,138],[165,152],[166,166]].forEach(function(p){ s+='<ellipse cx="'+p[0]+'" cy="'+p[1]+'" rx="8" ry="8.500" fill="'+C.hair+'"'+lgO_(3)+'/>'; });
    s+=lgS_('M156 122Q160 128 164 124M159 136Q163 142 167 138M161 150Q165 156 169 152', C.hairHi, 2)+lgDot_(166,176,4.500,LG_C.red,2.500)+lgP_('M162 180L166 194L170 180Z', C.hair, 2.500); }
  if(st==='pony' || st==='bun' || st==='puffs') s+=girlTop;
  if(st==='buzz') s+=lgP_('M76 84Q74 48 120 48Q166 48 164 84Q158 66 120 64Q82 66 76 84Z', C.hair)+lgN_('M80 80Q82 58 120 54Q158 58 160 80Q150 66 120 66Q90 66 80 80Z', C.hairHi, .35)+lgS_('M76 84Q78 90 80 92M164 84Q162 90 160 92', C.hair, 3);
  if(st==='topknot') s+=lgP_('M74 92Q70 46 120 46Q170 46 166 92Q160 70 140 64Q120 58 100 64Q80 70 74 92Z', C.hair)+lgS_('M92 58Q104 50 118 50', C.hairHi, 4)+lgS_('M96 62Q108 54 120 52M144 62Q132 54 120 52', C.ink, 1.800);
  if(st==='bob') s+=lgP_('M72 98Q70 44 120 44Q170 44 168 98Q166 80 158 76Q120 70 82 76Q74 80 72 98Z', C.hair)+lgS_('M92 56Q106 48 122 48', C.hairHi, 4)+lgS_('M96 76V68M120 74V64M144 76V68', C.hairHi, 2);
  return s; }

/* the face: eyes, brows, nose, mouth and one extra, each from the look */
function lgPair_(f){ return f(1)+f(-1); }                 /* draw something on the left side (+1) and mirrored on the right (-1) */
function lgX_(x, d){ return d>0 ? x : 240-x; }
function lgFaceSvg_(L, C, girl){ var s='', ink=C.ink, X=lgX_;
  var lashes=function(){ return girl ? lgS_('M93 95L89 91M95 92L92 87M147 95L151 91M145 92L148 87', ink, 2.200) : ''; };
  var openEye=function(cx, rx, ry, ir, look){ return '<ellipse cx="'+cx+'" cy="100" rx="'+rx+'" ry="'+ry+'" fill="'+C.white+'"'+lgO_(3)+'/>'+lgDot_(cx+(cx<120?1:-1),102,ir,C.leatherSh,0)+lgDot_(cx+(cx<120?1:-1),102,ir/2,ink,0)+lgDot_(cx-2.500,98.500,ir*0.38,C.white,0)+(look?lgDot_(cx+2.500,105,1.100,C.white,0):''); };
  var happy=function(cx){ return lgS_('M'+(cx-9)+' 103Q'+cx+' 92 '+(cx+9)+' 103', ink, 3.800); };
  /* brows */
  var B={ soft:[92,84,101,78,110,83], arched:[91,86,101,74,111,82], bold:[91,84,101,79,111,83], angled:[92,79,102,82,111,86], kind:[92,85,101,82,110,79] }[L.brows]||[92,84,101,78,110,83];
  s+=lgPair_(function(d){ return lgS_('M'+X(B[0],d)+' '+B[1]+'Q'+X(B[2],d)+' '+B[3]+' '+X(B[4],d)+' '+B[5], C.hair, L.brows==='bold'?6:3.600); });
  /* eyes */
  if(L.eyes==='round') s+=openEye(102,8.500,10,6,1)+openEye(138,8.500,10,6,1)+lashes();
  if(L.eyes==='big') s+=openEye(102,10,12,7.500,1)+openEye(138,10,12,7.500,1)+lgDot_(105,106,1.600,C.white,0)+lgDot_(141,106,1.600,C.white,0)+lashes();
  if(L.eyes==='happy') s+=happy(102)+happy(138)+(girl?lgS_('M92 101L88 99M148 101L152 99', ink, 2.200):'');
  if(L.eyes==='almond') s+=lgPair_(function(d){ var a=X(92,d), b=X(112,d), m=X(102,d); return '<path d="M'+a+' 101Q'+m+' 91 '+b+' 101Q'+m+' 108 '+a+' 101Z" fill="'+C.white+'"'+lgO_(3)+'/>'+lgDot_(m,100.500,4.800,C.leatherSh,0)+lgDot_(m,100.500,2.400,ink,0)+lgDot_(m-1.800,98.800,1.500,C.white,0)+lgS_('M'+a+' 100Q'+m+' 90 '+b+' 100', ink, 3.800); })+(girl?lgS_('M91 99L87 96M149 99L153 96', ink, 2.200):'');
  if(L.eyes==='sleepy') s+=openEye(102,8.500,9,5.500,0)+openEye(138,8.500,9,5.500,0)+lgPair_(function(d){ var a=X(93,d), b=X(111,d), m=X(102,d); return '<path d="M'+a+' 100Q'+m+' 88 '+b+' 100Z" fill="'+C.skin+'"/>'+lgS_('M'+a+' 100Q'+m+' 98 '+b+' 100', ink, 3.200); })+lashes();
  if(L.eyes==='wink') s+=openEye(102,8.500,10,6,1)+happy(138)+(girl?lgS_('M93 95L89 91M95 92L92 87', ink, 2.200):'');
  if(L.eyes==='focus') s+=openEye(102,8.500,8,5,0)+openEye(138,8.500,8,5,0)+lgS_('M93 106Q102 109 111 106M129 106Q138 109 147 106', ink, 2.200)+lashes();
  /* blush and nose */
  s+='<ellipse cx="88" cy="114" rx="8" ry="5" fill="'+C.blush+'" opacity=".7"/><ellipse cx="152" cy="114" rx="8" ry="5" fill="'+C.blush+'" opacity=".7"/>';
  if(L.nose==='button') s+='<ellipse cx="120" cy="110" rx="4.500" ry="3.200" fill="'+C.skinSh+'"/>'+lgDot_(118.500,109,1.100,C.white,0);
  else if(L.nose==='line') s+=lgS_('M121 101L116.500 111L122 112', C.skinSh, 2.400);
  else s+=lgS_('M118 110Q120 113 123 110', C.skinSh, 2.200);
  /* mouth */
  if(L.mouth==='smile') s+=lgP_('M108 118Q120 132 132 118Q120 122 108 118Z', C.redSh, 3)+lgN_('M114 124Q120 128 126 124Q120 121 114 124Z', C.blush);
  if(L.mouth==='grin') s+=lgP_('M105 116Q120 136 135 116Q120 121 105 116Z', C.white, 3)+lgS_('M108 121Q120 124 132 121', ink, 1.600)+lgS_('M114 118V126M120 119V128M126 118V126', C.paperSh, 1.400);
  if(L.mouth==='laugh') s+=lgP_('M104 115Q120 141 136 115Z', C.redSh, 3)+lgN_('M108 117H132Q131 121 129 122H111Q109 121 108 117Z', C.white)+'<ellipse cx="120" cy="131" rx="8" ry="4.500" fill="'+C.blush+'"/>';
  if(L.mouth==='smirk') s+=lgS_('M110 122Q123 126 133 116', ink, 3.200)+lgS_('M131 113Q135 115 134 119', ink, 2);
  if(L.mouth==='calm') s+=lgS_('M112 121Q120 125 128 121', ink, 3.200);
  if(L.mouth==='cheeky') s+=lgS_('M107 118Q120 129 133 118', ink, 3.200)+lgP_('M117 123Q117 134 124 134Q130 133 128 122Z', C.blush, 2.500)+lgS_('M123 125V130', C.redSh, 1.400);
  /* one extra */
  if(L.extra==='freckles') [[84,108],[90,111],[86,114],[156,108],[150,111],[154,114],[95,107],[145,107]].forEach(function(p){ s+=lgDot_(p[0],p[1],1.400,C.skinSh,0); });
  if(L.extra==='glasses') s+='<rect x="89" y="89" width="27" height="22" rx="6" fill="'+C.sky+'" fill-opacity=".22"'+lgO_(3.200)+'/><rect x="124" y="89" width="27" height="22" rx="6" fill="'+C.sky+'" fill-opacity=".22"'+lgO_(3.200)+'/>'+lgS_('M116 98Q120 95 124 98M89 96L77 92M151 96L163 92', ink, 3)+lgS_('M93 93L99 93', C.white, 2);
  if(L.extra==='roundGlasses') s+='<circle cx="102" cy="100" r="13" fill="'+C.sky+'" fill-opacity=".2" stroke="'+C.goldSh+'" stroke-width="3.400"/><circle cx="138" cy="100" r="13" fill="'+C.sky+'" fill-opacity=".2" stroke="'+C.goldSh+'" stroke-width="3.400"/>'+lgS_('M115 99Q120 95 125 99M89 98L77 94M151 98L163 94', C.goldSh, 3)+lgS_('M95 93Q98 90 102 90', C.white, 2);
  if(L.extra==='studs') s+=lgDot_(74,108,3.600,C.gold,2.200)+lgDot_(166,108,3.600,C.gold,2.200)+lgDot_(73,107,1,C.goldHi,0)+lgDot_(165,107,1,C.goldHi,0);
  if(L.extra==='mole') s+=lgDot_(135,123,1.900,C.ink,0);
  if(L.extra==='plaster') s+='<g transform="rotate(-28 152 114)"><rect x="141" y="109" width="22" height="9" rx="3" fill="'+C.paper+'"'+lgO_(2.400)+'/><rect x="148.500" y="109" width="7" height="9" fill="'+C.paperSh+'"/>'+lgDot_(144.500,113.500,0.800,C.paperSh,0)+lgDot_(159.500,113.500,0.800,C.paperSh,0)+'</g>';
  if(L.extra==='paint') s+=lgPair_(function(d){ return lgS_('M'+X(83,d)+' 112L'+X(95,d)+' 109M'+X(84,d)+' 118L'+X(96,d)+' 115', C.gold, 3.200); });
  return s; }
/* just the head (for the customiser's small pictures and the roster) */
function lgHeadSvg_(L, girl, w){ var C=Object.assign({}, LG_C, L);
  return '<svg class="lgHead" aria-hidden="true" viewBox="44 4 152 152" width="'+(w||56)+'" height="'+(w||56)+'"><circle cx="120" cy="88" r="74" fill="'+C.halo+'"/>'+lgHairBack_(L.style, C)+
    lgP_('M110 126H130V150H110Z', C.skin, 3.500)+lgDot_(74,98,8,C.skin,3.500)+lgDot_(166,98,8,C.skin,3.500)+'<ellipse cx="120" cy="92" rx="46" ry="44" fill="'+C.skin+'"'+lgO_(4)+'/>'+
    lgN_('M82 114Q120 146 158 114Q150 134 120 136Q90 134 82 114Z', C.skinSh, .55)+lgHairFront_(L.style, C)+lgFaceSvg_(L, C, girl)+'</svg>'; }
/* the whole character: gear = {helm, weapon, boots, shield}, sex 'm' | 'f', w = width in px, cls = the class (its cape) */
function lgCharSvg_(gear, sex, w, cls, box, custom){
  var g=gear||{}, girl=sex==='f', look=lgLookOf_(cls, girl, custom), C=Object.assign({}, LG_C, look), cape=LG_CAPE[cls]||[C.red, C.redSh], W=w||200;
  var s='<svg class="lgChar" data-lgsexpic="'+(girl?'f':'m')+'" data-lglook="'+[look.style,look.skinI,look.hairI,look.eyes,look.brows,look.mouth,look.extra].join('-')+'" role="img" aria-label="'+esc(lg_('charAlt'))+'" viewBox="'+(box||'0 0 244 296')+'" width="'+W+'" height="'+(box ? W : Math.round(W*296/244))+'">';
  /* backdrop: a soft disc, sparks, the ground */
  s+='<circle cx="120" cy="150" r="112" fill="'+C.halo+'"/>'+lgSpark_(28,60,7,C.gold)+lgSpark_(216,118,5,C.gold)+lgSpark_(36,262,4,C.sky)+lgSpark_(210,30,4,C.sky);
  s+='<ellipse cx="120" cy="286" rx="78" ry="8" fill="'+C.ink+'" opacity=".16"/>';
  /* cape */
  s+=lgP_('M88 142Q56 196 60 262Q90 254 120 262Q150 254 180 262Q184 196 152 142Z', cape[0])+lgN_('M152 142Q184 196 180 262Q166 258 152 258Q162 200 140 144Z', cape[1])+lgS_('M92 232Q88 246 90 256M150 236Q152 246 150 257', cape[1], 2.500);
  /* hair behind */
  s+=lgHairBack_(look.style, C);
  /* legs and boots */
  s+=lgP_('M94 204H116V262H94Z', C.pants)+lgP_('M124 204H146V262H124Z', C.pants)+lgN_('M110 206H116V260H110ZM140 206H146V260H140Z', C.pantsSh)+lgBootsSvg_(g.boots);
  /* neck */
  s+=lgP_('M110 126H130V146H110Z', C.skin, 3.500)+lgN_('M110 134Q120 142 130 134V144H110Z', C.skinSh);
  /* tunic */
  if(girl) s+=lgP_('M84 152Q84 138 98 138H142Q156 138 156 152V200L168 226Q120 240 72 226L84 200Z', C.blue)+lgN_('M144 138Q156 139 156 152V200L168 226Q156 230 144 232Z', C.blueSh)+lgS_('M98 214L94 230M120 216V234M142 214L146 230', C.blueSh, 2.500)+lgS_('M76 226Q120 238 164 226', C.gold, 3);
  else s+=lgP_('M84 152Q84 138 98 138H142Q156 138 156 152V214Q120 224 84 214Z', C.blue)+lgN_('M144 138Q156 139 156 152V214Q150 216 144 217Z', C.blueSh)+lgS_('M86 212Q120 221 154 212', C.gold, 3);
  /* breastplate with the spark, belt, pauldrons */
  s+=lgP_('M98 142H142V168Q142 182 120 188Q98 182 98 168Z', C.steel, 3.500)+lgN_('M130 144H142V168Q142 182 120 188Q130 180 130 168Z', C.steelSh)+lgS_('M103 148V164', C.steelHi, 3)+lgSpark_(120,163,11,C.gold)+lgSpark_(120,163,4.500,C.goldHi);
  s+=lgP_('M84 190H156V202H84Z', C.leather, 3.500)+lgN_('M84 197H156V201H84Z', C.leatherSh)+lgP_('M111 187H129V205H111Z', C.gold, 3)+lgN_('M116 192H124V200H116Z', C.goldSh);
  s+=lgP_('M100 202H112L110 216H102Z', C.leather, 3)+lgDot_(106,208,1.800,C.gold,0);
  /* arms: the left holds the shield, the right the weapon */
  s+=lgLimb_(84,154,66,196,15,C.blueSh)+lgLimb_(156,154,181,198,15,C.blue);
  s+=lgS_('M71 180L77 183', C.gold, 6)+lgS_('M171 178L165 182', C.gold, 6);
  s+=lgP_('M70 146Q70 134 86 136Q98 138 98 150Q98 158 84 158Q70 158 70 146Z', C.gold, 3.500)+lgN_('M74 152Q84 158 96 152Q94 158 84 158Q76 158 74 152Z', C.goldSh)+lgS_('M76 143Q80 139 86 139', C.goldHi, 2.500);
  s+=lgP_('M170 146Q170 134 154 136Q142 138 142 150Q142 158 156 158Q170 158 170 146Z', C.gold, 3.500)+lgN_('M166 152Q156 158 144 152Q146 158 156 158Q164 158 166 152Z', C.goldSh)+lgS_('M150 141Q154 139 158 139', C.goldHi, 2.500);
  /* head */
  s+=lgDot_(74,98,8,C.skin,3.500)+lgDot_(166,98,8,C.skin,3.500)+lgS_('M72 96Q75 98 73 101M168 96Q165 98 167 101', C.skinSh, 2);
  s+='<ellipse cx="120" cy="92" rx="46" ry="44" fill="'+C.skin+'"'+lgO_(4)+'/>'+lgN_('M82 114Q120 146 158 114Q150 134 120 136Q90 134 82 114Z', C.skinSh, .55);
  /* hair in front */
  s+=lgHairFront_(look.style, C);
  /* face */
  s+=lgFaceSvg_(look, C, girl);
  /* gear */
  s+=lgHelmSvg_(g.helm)+lgWeaponSvg_(g.weapon)+lgDot_(182,203,10,C.skin,3.500)+lgS_('M177 200H187M177 205H187', C.skinSh, 1.800);
  s+=g.shield ? lgShieldSvg_(g.shield) : lgDot_(66,200,10,C.skin,3.500);
  return s+'</svg>';
}
var LG_ICON_BOX={ helm:'40 0 160 140', weapon:'146 14 100 280', boots:'66 208 108 86', shield:'16 148 84 104' };
function lgGearIcon_(slot, k){
  var inner=slot==='helm' ? '<ellipse cx="120" cy="92" rx="46" ry="44" fill="'+LG_C.halo+'" stroke="'+LG_C.ink+'" stroke-width="2.500" stroke-dasharray="6 6"/>'+lgHelmSvg_(k) : slot==='weapon' ? lgWeaponSvg_(k) : slot==='boots' ? lgBootsSvg_(k) : lgShieldSvg_(k);
  return '<svg class="lgGearPic" aria-hidden="true" viewBox="'+LG_ICON_BOX[slot]+'">'+inner+'</svg>';
}
function lgWho_(w){ return typeof w==='string' ? w : lx_(w); }
/* the four slots, each with what this person carries (or locked), then every piece there is */
function lgGearHtml_(me){
  var g=lgGearOf_(me), h='<div class="lgGear" id="lgGear"><b class="lgGearT">'+esc(lg_('gearT'))+'</b>';
  LG_SLOTS.forEach(function(s){ var G=LG_GEAR[s], it=G.items[g[s]];
    h+='<div class="lgGearRow'+(it?'':' locked')+'" data-lggear="'+s+'" data-lggearkey="'+esc(g[s]||'')+'">'+(it ? lgGearIcon_(s, g[s]) : '<span class="lgGearPic lgGearQ" aria-hidden="true">?</span>')+
      '<div class="lgGearTxt"><i>'+esc(lx_(G.slot))+' · '+esc(lx_(G.from))+'</i><b>'+esc(it ? lx_(it.name) : lg_('gearLocked'))+'</b>'+(it ? '<span>'+esc(lx_(it.why))+'</span>' : '')+'</div></div>'; });
  h+='<details class="lgArmory" id="lgArmory"'+(S.lg.armory?' open':'')+'><summary>'+esc(lg_('armory'))+'</summary>';
  LG_SLOTS.forEach(function(s){ var G=LG_GEAR[s];
    h+='<div class="lgArmSlot"><i>'+esc(lx_(G.slot))+' · '+esc(lx_(G.from))+'</i><div class="lgArmGrid">'+Object.keys(G.items).map(function(k){ var it=G.items[k];
      return '<div class="lgArmItem'+(g[s]===k?' mine':'')+'" data-lgarm="'+s+'|'+k+'">'+lgGearIcon_(s, k)+'<b>'+esc(lx_(it.name))+'</b><span>'+esc(lgWho_(it.who))+'</span></div>'; }).join('')+'</div></div>'; });
  return h+'</details></div>';
}
function lgStoryHtml_(C){ var st=LG_STORY[C.id]; return st ? '<div class="lgStory" id="lgStory"><b>'+esc(lg_('storyT'))+'</b><p>'+esc(lx_(st))+'</p></div>' : ''; }

/* ---------- squad roles, skills and the hero roster (Dec 2026, Uriah: "everyone here is really into Mobile Legends … integrate some
   Mobile Legends themes") ---------- The feel of a hero-battle game, in our own words and art: every hero has a squad ROLE, a
   SKILLS bar (a passive, three skills and an ultimate — one from each piece of gear, the ultimate from the class), and there is a
   roster of all ten heroes to look through. Nothing of that game's own heroes, names, ranks or art is used. Nothing new is stored. */
var LG_ROLES = {
  vanguard:{ ico:'🛡️', name:{en:'Vanguard',km:'ជួរមុខ'}, line:{en:'Goes in first and opens the way for the squad.',km:'ចូលមុនគេ ហើយបើកផ្លូវឲ្យក្រុម។'} },
  striker:{ ico:'⚡', name:{en:'Striker',km:'អ្នកវាយលុក'}, line:{en:'Takes new ground fast.',km:'ដណ្តើមយកទីតាំងថ្មីយ៉ាងលឿន។'} },
  support:{ ico:'💚', name:{en:'Support',km:'អ្នកគាំទ្រ'}, line:{en:'Keeps the whole squad alive and together.',km:'ថែរក្សាក្រុមទាំងមូលឲ្យរស់ និងនៅជាមួយគ្នា។'} },
  tactician:{ ico:'🧠', name:{en:'Tactician',km:'អ្នកយុទ្ធសាស្ត្រ'}, line:{en:'Reads the map and calls the play.',km:'អានផែនទី ហើយកំណត់យុទ្ធសាស្ត្រ។'} },
  sentinel:{ ico:'👁️', name:{en:'Sentinel',km:'អ្នកយាម'}, line:{en:'Watches, warns and covers the squad in prayer.',km:'យាម ព្រមាន និងគ្របបាំងក្រុមដោយការអធិស្ឋាន។'} },
  crafter:{ ico:'🔨', name:{en:'Crafter',km:'អ្នកបង្កើត'}, line:{en:'Builds what the squad needs to win.',km:'សាងសង់អ្វីដែលក្រុមត្រូវការដើម្បីឈ្នះ។'} }
};
var LG_ROLE_OF = { pioneer:'vanguard', captain:'vanguard', herald:'striker', shepherd:'support', host:'support', sage:'tactician', strategist:'tactician', watchman:'sentinel', builder:'crafter', maker:'crafter' };
var LG_SKILL = {
  'helm.NT':{en:'Clear Sight',km:'មើលឃើញច្បាស់'}, 'helm.NF':{en:'Heart Reader',km:'អានចិត្ត'}, 'helm.SJ':{en:'Steady Guard',km:'ការពារនឹងនរ'}, 'helm.SP':{en:'Quick Step',km:'ជំហានរហ័ស'},
  'weapon.a':{en:'Plant the Flag',km:'ដោតទង់'}, 'weapon.p':{en:'Sound the Horn',km:'ផ្លុំស្នែង'}, 'weapon.e':{en:'Carry the Fire',km:'នាំភ្លើង'}, 'weapon.s':{en:'Gather the Flock',km:'ប្រមូលហ្វូង'}, 'weapon.t':{en:'Sharpen the Word',km:'សំលៀងព្រះបន្ទូល'},
  'boots.doing':{en:'Second Wind',km:'កម្លាំងថ្មី'}, 'boots.leading':{en:'First Step',km:'ជំហានដំបូង'}, 'boots.relating':{en:'Walk Beside',km:'ដើរក្បែរ'}, 'boots.thinking':{en:'Find the Path',km:'រកផ្លូវ'},
  'shield.dream':{en:'Spark',km:'ផ្កាភ្លើង'}, 'shield.plan':{en:'Blueprint',km:'ប្លង់'}, 'shield.weigh':{en:'True Scale',km:'ជញ្ជីងពិត'}, 'shield.rally':{en:'Rally Cry',km:'សម្រែកប្រមូលផ្តុំ'}, 'shield.help':{en:'Lift Up',km:'លើកឡើង'}, 'shield.finish':{en:'Last Mile',km:'ជំហានចុងក្រោយ'}
};
var LG_ULT = { pioneer:{en:'New Ground',km:'ដីថ្មី'}, herald:{en:'Good News',km:'ដំណឹងល្អ'}, shepherd:{en:'No One Left Behind',km:'គ្មាននរណាត្រូវទុកចោល'}, sage:{en:'Light Bulb',km:'ពន្លឺនៃការយល់ដឹង'}, watchman:{en:'Night Watch',km:'យាមរាត្រី'},
  builder:{en:'Built to Last',km:'សង់ឲ្យគង់វង្ស'}, strategist:{en:'Three Moves Ahead',km:'បីជំហានទៅមុខ'}, maker:{en:'From Nothing',km:'ពីគ្មានទៅមាន'}, host:{en:'Open Door',km:'ទ្វារបើកចំហ'}, captain:{en:'All Together',km:'ទាំងអស់គ្នា'} };
var LG_MB = { role:{en:'ROLE',km:'តួនាទី'}, skills:{en:'SKILLS',km:'ជំនាញ'}, passive:{en:'PASSIVE',km:'ជំនាញអចិន្ត្រៃយ៍'}, skill:{en:'SKILL',km:'ជំនាញ'}, ult:{en:'ULTIMATE',km:'ជំនាញកំពូល'},
  locked:{en:'Locked',km:'ចាក់សោ'}, roster:{en:'ALL HEROES',km:'វីរបុរសទាំងអស់'}, rosterHint:{en:'Tap a hero to see who they are. Yours is marked.',km:'ចុចលើវីរបុរសដើម្បីមើល។ របស់អ្នកមានសញ្ញា។'},
  you:{en:'YOU',km:'អ្នក'}, second:{en:'2ND',km:'ទី២'}, back:{en:'◂ Back to my hero',km:'◂ ត្រឡប់ទៅវីរបុរសរបស់ខ្ញុំ'}, peek:{en:'Looking at another hero, with the gear that hero usually carries.',km:'កំពុងមើលវីរបុរសផ្សេង ជាមួយឧបករណ៍ដែលវីរបុរសនោះតែងប្រើ។'},
  tap:{en:'Tap a skill to read it.',km:'ចុចលើជំនាញដើម្បីអាន។'} };
function lgMb_(k){ return lx_(LG_MB[k]); }
/* the gear a class usually carries (for the roster and for looking at another hero) */
function lgTypicalGear_(C){ var m=C.m||'', N=m.indexOf('N')>-1, Sn=m.indexOf('S')>-1, T=m.indexOf('T')>-1, F=m.indexOf('F')>-1, J=m.indexOf('J')>-1;
  var helm=N ? (T?'NT':'NF') : Sn ? (J?'SJ':'SP') : T ? 'NT' : F ? 'NF' : J ? 'SJ' : 'SP';
  return { helm:helm, weapon:lgTopKey_(C.g), boots:lgTopKey_(C.s), shield:lgTopKey_(C.w) }; }
function lgRoleHtml_(C){ var R=LG_ROLES[LG_ROLE_OF[C.id]]; return R ? '<div class="lgRole" id="lgRole" data-lgrole="'+LG_ROLE_OF[C.id]+'"><b>'+R.ico+' '+esc(lx_(R.name))+'</b><span>'+esc(lx_(R.line))+'</span></div>' : ''; }
/* five skills: passive ← helmet, 1 ← weapon, 2 ← boots, 3 ← shield, ultimate ← the class */
function lgSkillsOf_(C, gear){
  var out=[['helm','passive'],['weapon','skill'],['boots','skill'],['shield','skill']].map(function(x, i){ var k=gear[x[0]], it=k && LG_GEAR[x[0]].items[k];
    return { slot:x[0], key:k||'', kind:lgMb_(x[1])+(x[1]==='skill'?' '+i:''), name:it ? lx_(LG_SKILL[x[0]+'.'+k]) : lgMb_('locked'), text:it ? lx_(it.why) : lg_('gearLocked'), from:lx_(LG_GEAR[x[0]].from), locked:!it }; });
  out.push({ slot:'ult', key:C.id, kind:lgMb_('ult'), name:lx_(LG_ULT[C.id]), text:lx_(C.good[0]), from:lx_(C.name), locked:false });
  return out; }
function lgSkillsHtml_(C, gear){ var G=S.lg, sk=lgSkillsOf_(C, gear), on=G.skill==null ? -1 : G.skill;
  var h='<div class="lgSkills" id="lgSkills"><b class="lgGearT">'+esc(lgMb_('skills'))+'</b><div class="lgSkillRow">'+sk.map(function(x, i){
    return '<button class="lgSkill'+(x.slot==='ult'?' ult':'')+(x.locked?' locked':'')+(i===on?' on':'')+'" data-lgskill="'+i+'" data-lgskillslot="'+x.slot+'" aria-label="'+esc(x.kind+': '+x.name)+'">'+
      (x.slot==='ult' ? '<span class="lgSkillStar" aria-hidden="true">★</span>' : x.locked ? '<span class="lgSkillStar" aria-hidden="true">?</span>' : lgGearIcon_(x.slot, x.key))+'</button>'; }).join('')+'</div>';
  var x=sk[on];
  return h+(x ? '<div class="lgSkillInfo" id="lgSkillInfo"><i>'+esc(x.kind)+' · '+esc(x.from)+'</i><b>'+esc(x.name)+'</b><span>'+esc(x.text)+'</span></div>' : '<p class="lgFine" id="lgSkillTap">'+esc(lgMb_('tap'))+'</p>')+'</div>'; }
function lgRosterHtml_(mine, second, showing){
  return '<div class="lgRoster" id="lgRoster"><b class="lgGearT">'+esc(lgMb_('roster'))+'</b><p class="lgFine">'+esc(lgMb_('rosterHint'))+'</p><div class="lgRosterGrid">'+LG_CLASSES.map(function(C){
    var R=LG_ROLES[LG_ROLE_OF[C.id]], me=mine && C.id===mine.id, sec=second && C.id===second.id;
    return '<button class="lgHeroTile'+(me?' mine':'')+(C.id===showing?' on':'')+'" data-lghero="'+C.id+'">'+lgCharSvg_(lgTypicalGear_(C), lgSex_(), 76, C.id, '40 0 160 160', me ? lgMyLook_() : null)+
      (me ? '<em>'+esc(lgMb_('you'))+'</em>' : sec ? '<em class="sec">'+esc(lgMb_('second'))+'</em>' : '')+'<b>'+esc(lx_(C.name))+'</b><span>'+(R ? R.ico+' '+esc(lx_(R.name)) : '')+'</span></button>'; }).join('')+'</div></div>'; }
/* looking at another hero */
function lgPeekHtml_(C){ var gear=lgTypicalGear_(C);
  return '<div class="lgCard" id="lgPeek" data-lgpeek="'+C.id+'"><p class="lgFine">'+esc(lgMb_('peek'))+'</p><div class="lgHero">'+lgCharSvg_(gear, lgSex_(), 210, C.id)+'</div>'+
    '<div class="lgName">'+esc(lx_(C.name))+'</div><div class="lgTag">'+esc(lx_(C.tag))+'</div>'+lgRoleHtml_(C)+lgSkillsHtml_(C, gear)+lgStoryHtml_(C)+
    '<div class="lgList"><b>'+esc(lg_('good'))+'</b>'+C.good.map(function(x){ return '<div>▸ '+esc(lx_(x))+'</div>'; }).join('')+'</div>'+
    '<div class="lgList weak"><b>'+esc(lg_('weak'))+'</b>'+C.weak.map(function(x){ return '<div>▸ '+esc(lx_(x))+'</div>'; }).join('')+'</div>'+
    '<button class="lgBtn" id="lgPeekBack">'+esc(lgMb_('back'))+'</button></div>'; }
function bindLgMoba_(){ var G=S.lg;
  document.querySelectorAll('[data-lgskill]').forEach(function(b){ b.onclick=function(){ var i=+b.getAttribute('data-lgskill'); G.skill=(G.skill===i ? null : i); render(); }; });
  document.querySelectorAll('[data-lghero]').forEach(function(b){ b.onclick=function(){ var id=b.getAttribute('data-lghero'), mine=document.getElementById('lgRoster') && b.classList.contains('mine');
    G.peek=mine ? null : id; G.skill=null; render(); var top=document.getElementById('lgScreen'); if(top && top.scrollIntoView) top.scrollIntoView(); }; });
  var bk=document.getElementById('lgPeekBack'); if(bk) bk.onclick=function(){ G.peek=null; G.skill=null; render(); };
}

/* ---------- make the hero your own: hair, colours, face (Dec 2026, Uriah: "change their hair color, skin color, face … customize
   your character") ---------- Kept as `look` on the person's life game; only their own hero wears it (the roster shows each hero's
   own look, the YOU tile theirs). */
var LG_LOOK_TX = { custom:{en:'🎨 Make it yours',km:'🎨 កែតាមចិត្ត'}, done:{en:'Done',km:'រួចរាល់'}, reset:{en:'↺ Back to the hero’s own look',km:'↺ ត្រឡប់ទៅរូបរាងដើម'},
  hair:{en:'Hair',km:'សក់'}, colour:{en:'Colours',km:'ពណ៌'}, face:{en:'Face',km:'មុខ'}, extra:{en:'Extras',km:'បន្ថែម'},
  hairCol:{en:'Hair colour',km:'ពណ៌សក់'}, skin:{en:'Skin',km:'ពណ៌ស្បែក'}, eyes:{en:'Eyes',km:'ភ្នែក'}, brows:{en:'Eyebrows',km:'ចិញ្ចើម'}, mouth:{en:'Mouth',km:'មាត់'},
  saved:{en:'Saved to your hero.',km:'បានរក្សាទុកលើវីរបុរសរបស់អ្នក។'} };
function lgLt_(k){ return lx_(LG_LOOK_TX[k]); }
function lgMyLook_(){ var d=S.lg.d; return d && d.look && typeof d.look==='object' ? d.look : null; }
function lgCustomHtml_(C){ var G=S.lg, girl=lgSex_()==='f';
  if(!G.custom) return '<button class="lgBtn lgCustomBtn" id="lgCustomOpen">'+esc(lgLt_('custom'))+'</button>';
  var mine=lgMyLook_()||{}, cur=lgLookOf_(C.id, girl, mine), part=G.cpart||'hair';
  var tile=function(k, v, label){ var c=Object.assign({}, mine); c[k]=v; var L=lgLookOf_(C.id, girl, c), on=(k==='hair'?cur.style:cur[k])===v;
    return '<button class="lgLook'+(on?' on':'')+'" data-lglk="'+k+'|'+v+'" aria-pressed="'+on+'"'+(label?' aria-label="'+esc(label)+'"':'')+'>'+lgHeadSvg_(L, girl, 58)+'</button>'; };
  var sw=function(k, list, curI){ return '<div class="lgSwatches">'+list.map(function(c, i){ return '<button class="lgSw'+(curI===i?' on':'')+'" data-lglk="'+k+'|'+i+'" style="background:'+c[0]+'" aria-label="'+esc(lgLt_(k))+' '+(i+1)+'" aria-pressed="'+(curI===i)+'"></button>'; }).join('')+'</div>'; };
  var row=function(k, opts){ return '<i class="lgLookT">'+esc(lgLt_(k))+'</i><div class="lgLookRow">'+opts.map(function(v){ return tile(k, v); }).join('')+'</div>'; };
  var h='<div class="lgCustom" id="lgCustom"><div class="lgCParts">'+['hair','colour','face','extra'].map(function(p){ return '<button class="lgChip'+(part===p?' on':'')+'" data-lgcpart="'+p+'">'+esc(lgLt_(p))+'</button>'; }).join('')+'</div>';
  if(part==='hair') h+=row('hair', LG_LOOK_OPTS.hair);
  if(part==='colour') h+='<i class="lgLookT">'+esc(lgLt_('hairCol'))+'</i>'+sw('hairCol', LG_HAIRS, cur.hairI)+'<i class="lgLookT">'+esc(lgLt_('skin'))+'</i>'+sw('skin', LG_SKINS, cur.skinI);
  if(part==='face') h+=row('eyes', LG_LOOK_OPTS.eyes)+row('brows', LG_LOOK_OPTS.brows)+row('mouth', LG_LOOK_OPTS.mouth);
  if(part==='extra') h+=row('extra', LG_LOOK_OPTS.extra);
  return h+'<div class="lgCustomFoot"><button class="lgLink" id="lgLookReset">'+esc(lgLt_('reset'))+'</button><button class="lgBtn" id="lgCustomDone">'+esc(lgLt_('done'))+'</button></div></div>'; }
function bindLgCustom_(){ var G=S.lg, d=G.d, $=function(id){ return document.getElementById(id); };
  var op=$('lgCustomOpen'); if(op) op.onclick=function(){ G.custom=true; G.cpart=G.cpart||'hair'; render(); };
  var dn=$('lgCustomDone'); if(dn) dn.onclick=function(){ G.custom=false; render(); };
  var rs=$('lgLookReset'); if(rs) rs.onclick=function(){ if(!d) return; d.look={}; lgSoon_(); render(); };
  document.querySelectorAll('[data-lgcpart]').forEach(function(b){ b.onclick=function(){ G.cpart=b.getAttribute('data-lgcpart'); render(); }; });
  document.querySelectorAll('[data-lglk]').forEach(function(b){ b.onclick=function(){ if(!d) return; var kv=b.getAttribute('data-lglk').split('|'), L=Object.assign({}, d.look||{});
    L[kv[0]]=(kv[0]==='skin' || kv[0]==='hairCol') ? +kv[1] : kv[1]; d.look=L; lgSoon_(); render(); }; });
}

/* ---------- a quarter away (Dec 2026, Uriah: "take a quarter off, or where they're not there for the quarter … and then why, like doing a
   school outside or serving in another campus") ---------- The year's plan's own away choices (JP_AWAY_C), on each quarter card;
   a pick is the plan's first choice for that quarter, and the why is its note — saved to the plan (jobPlanSave, not handed in). */
function lgAwayHtml_(k, y){ var J=S.jp; if(!J || !J.draft || typeof JP_AWAY_C==='undefined') return '';
  var x=J.draft.q[k]||{}, away=JP_AWAY_C.indexOf(x.a)>-1;
  return '<div class="lgAway'+(away?' on':'')+'" data-lgawayq="'+k+'"><i>'+esc(lg_('awayQ'))+'</i><div class="lgAwayRow">'+JP_AWAY_C.map(function(v){ var sp=jpSpecial_(v);
      return '<button class="lgChip'+(x.a===v?' on':'')+'" data-lgaway="'+k+'|'+v+'" aria-pressed="'+(x.a===v)+'">'+esc(sp[1]+' '+t(sp[2]))+'</button>'; }).join('')+'</div>'+
    (away ? '<label for="lgAN_'+k+'">'+esc(jpNoteLabel_(x.a))+'</label><textarea id="lgAN_'+k+'" data-lgawaynote="'+k+'" rows="2" maxlength="300">'+esc(x.note||'')+'</textarea><p class="lgFine">'+esc(lg_('awayNote',{year:y}))+'</p>' : '')+'</div>'; }
function lgJpSoon_(){ var J=S.jp; clearTimeout(J.lgT); J.lgT=setTimeout(function(){
  run('jobPlanSave',[S.auth.user,S.auth.pin,jpYearC_(),J.draft,false,null],function(d){ if(!d || !d.ok){ showMsg(t('Could not save — check your connection and try again.')); return; }
    J.plan=d.plan||J.plan; if(S.jpGlance) S.jpGlance=Object.assign({}, S.jpGlance, { started:true, submitted:!!(d.plan&&d.plan.submitted) }); },
    function(){ showMsg(t('Could not save — check your connection and try again.')); }); }, 900); }
function bindLgAway_(scr){ var J=S.jp; if(!J || !J.draft) return;
  var away=function(v){ return typeof JP_AWAY_C!=='undefined' && JP_AWAY_C.indexOf(v)>-1; };
  scr.querySelectorAll('[data-lgaway]').forEach(function(b){ b.onclick=function(){ var kv=b.getAttribute('data-lgaway').split('|'), x=J.draft.q[kv[0]]; if(!x) return;
    var handed=!!(J.plan && J.plan.submitted);
    if(handed && typeof gpAsk_==='function' && !gpAsk_(lg_('awayHanded',{q:kv[0]}))) return;   /* the plan was handed in: say so first */
    if(x.a===kv[1]){ x.a=''; x.note='';                     /* off again: the job that was moved to second choice comes back */
      if(x.b && !away(x.b) && String(x.b).indexOf('x:')!==0){ x.a=x.b; x.b=''; }
      if(handed && !x.a) showMsg(lg_('awayEmpty',{q:kv[0]})); }
    else { if(x.a && !away(x.a) && String(x.a).indexOf('x:')!==0 && !x.b) x.b=x.a;   /* the job picked stays, as the second choice */
      x.a=kv[1]; if(x.b===kv[1]) x.b=''; }
    if(typeof gpTap==='function') gpTap(); lgJpSoon_(); render(); }; });
  scr.querySelectorAll('[data-lgawaynote]').forEach(function(a){ a.oninput=function(){ var x=J.draft.q[a.getAttribute('data-lgawaynote')]; if(x){ x.note=a.value; lgJpSoon_(); } }; });
}
