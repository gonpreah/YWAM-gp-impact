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
S.lg = { step:0, game:null, d:null, loading:false, err:'', busy:false, saveT:null, mic:null, saved:false };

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
  priv:{en:'👀 You and your campus leadership see this — nobody else. It is saved as you go.',km:'👀 អ្នក និងក្រុមដឹកនាំទីតាំងរបស់អ្នកឃើញវា — គ្មានអ្នកផ្សេងទេ។ វារក្សាទុកដោយស្វ័យប្រវត្តិ។'},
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
  why:{en:'Why this quest, this quarter?',km:'ហេតុអ្វីបេសកកម្មនេះ ក្នុងត្រីមាសនេះ?'},
  book:{en:'📚 Book to read',km:'📚 សៀវភៅត្រូវអាន'}, noBook:{en:'No book yet',km:'មិនទាន់មានសៀវភៅ'}, books:{en:'Loading the books…',km:'កំពុងផ្ទុកសៀវភៅ…'},
  pickGamesFirst:{en:'Pick your games first (level 3).',km:'ជ្រើសហ្គេមរបស់អ្នកសិន (កម្រិត ៣)។'},
  cardHint:{en:'Your save file. Come back each quarter and level up.',km:'ឯកសាររក្សាទុករបស់អ្នក។ ត្រឡប់មកវិញរៀងរាល់ត្រីមាស ហើយអភិវឌ្ឍខ្លួន។'},
  myGames:{en:'MY GAMES',km:'ហ្គេមរបស់ខ្ញុំ'}, quests:{en:'MY MAIN QUESTS · this quarter',km:'បេសកកម្មចម្បងរបស់ខ្ញុំ · ត្រីមាសនេះ'},
  noQuests:{en:'No main quests with your name on them this quarter.',km:'គ្មានបេសកកម្មចម្បងដែលមានឈ្មោះអ្នកក្នុងត្រីមាសនេះទេ។'},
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
  }, function(){ G.busy=false; showMsg(lg_('saveErr')); });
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
  h+='<div class="lgCard" id="lgChar" data-lgclass="'+C.id+'"><div class="lgHero">'+lgCharSvg_(lgGearOf_(me), lgSex_(), 150)+'</div>'+
    '<div class="lgName">'+esc(lx_(C.name))+'</div><div class="lgTag">'+esc(lx_(C.tag))+'</div>'+
    lgStoryHtml_(C)+lgGearHtml_(me)+
    '<div class="lgStats" id="lgStats">'+LG_STATS.map(function(x){ return lgBarHtml_(x[0], st[x[0]]); }).join('')+'</div>'+
    '<div class="lgList"><b>'+esc(lg_('good'))+'</b>'+C.good.map(function(x){ return '<div>▸ '+esc(lx_(x))+'</div>'; }).join('')+'</div>'+
    '<div class="lgList weak"><b>'+esc(lg_('weak'))+'</b>'+C.weak.map(function(x){ return '<div>▸ '+esc(lx_(x))+'</div>'; }).join('')+
      (low.length ? '<div class="lgLow">▾ '+low.map(function(k){ return esc(lx_(LG_STATS.filter(function(x){ return x[0]===k; })[0][2])); }).join(' · ')+'</div>' : '')+'</div>'+
    '<div class="lgList"><b>'+esc(lg_('party'))+'</b><div>'+C.party.map(function(id){ var P=lgClassById_(id); return lgFace_(P)+' '+esc(lx_(P.name)); }).join(' &nbsp; ')+'</div></div>'+
    (rank[1] ? '<div class="lgAlso">'+esc(lg_('alsoLike'))+': '+lgFace_(rank[1].c)+' '+esc(lx_(rank[1].c.name))+'</div>' : '')+'</div>';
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
  var h=lgHeadHtml_('s_card')+'<div class="lgCard lgPlayer" id="lgPlayer"><div class="lgPTop"><div class="lgHero sm">'+(C ? lgCharSvg_(lgGearOf_(me), lgSex_(), 62) : '❓')+'</div><div><div class="lgName">'+esc(S.me.name||'')+'</div><div class="lgTag">'+esc(C ? lx_(C.name) : lg_('noTests'))+'</div></div></div>';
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
function lgMicDrop_(){ var M=S.lg.mic; if(!M) return; clearTimeout(M.max); clearTimeout(M.poll); clearTimeout(M.wait); var mr=M.mr; M.mr=null; if(mr){ try{ mr.ondataavailable=null; mr.onstop=null; mr.stop(); }catch(e){} } if(M.stream){ try{ M.stream.getTracks().forEach(function(k){ k.stop(); }); }catch(e){} } S.lg.mic=null; }
function lgMic_(f){
  var G=S.lg, M=G.mic;
  if(M && M.f===f && M.mr){ try{ M.mr.stop(); }catch(e){ lgMicDrop_(); render(); } return; }
  if(M) return;
  M=G.mic={ f:f, mr:null, hearing:false };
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
    try{ mr.start(1000); }catch(e){ lgMicDrop_(); showMsg(lg_('micErr')); render(); return; }
    M.max=setTimeout(function(){ if(M.mr===mr){ try{ mr.stop(); }catch(e){} } }, S.lgRecMax || 120000);
    render();
  }, function(){ if(G.mic===M) G.mic=null; showMsg(lg_('micBlock')); render(); });
}
function lgHear_(M, blob, type){
  var G=S.lg, id=typeof gvJobId_==='function' ? gvJobId_() : String(Date.now())+Math.random().toString(16).slice(2), ms=S.gvPollMs || (typeof GV_POLL_MS!=='undefined' ? GV_POLL_MS : 2000);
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
var LG_C = { ink:'#17150f', ink2:'#2a2721', skin:'#e9b98a', blue:'#1f44ff', blue7:'#1735cc', sky:'#b9c6ff', gold:'#ffb323', wood:'#a76a00', paper:'#fffdfa', red:'#c0341c' };
function lgO_(){ return ' stroke="'+LG_C.ink+'" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"'; }
function lgHelmSvg_(k){ var C=LG_C, o=lgO_();
  if(k==='NT') return '<path d="M34 44Q34 14 60 14Q86 14 86 44Z" fill="'+C.gold+'"'+o+'/><rect x="34" y="36" width="52" height="9" rx="3" fill="'+C.sky+'"'+o+'/>';
  if(k==='NF') return '<rect x="35" y="27" width="50" height="9" rx="4" fill="'+C.gold+'"'+o+'/><circle cx="60" cy="31" r="6" fill="'+C.blue+'"'+o+'/>';
  if(k==='SJ') return '<path d="M33 46Q33 14 60 14Q87 14 87 46Z" fill="'+C.gold+'"'+o+'/><rect x="31" y="42" width="9" height="18" rx="3" fill="'+C.gold+'"'+o+'/><rect x="80" y="42" width="9" height="18" rx="3" fill="'+C.gold+'"'+o+'/><rect x="57" y="38" width="6" height="14" rx="2" fill="'+C.gold+'"'+o+'/>';
  if(k==='SP') return '<path d="M35 40Q40 12 66 17Q89 22 85 40Z" fill="'+C.sky+'"'+o+'/><path d="M78 22q15-16 4-23q-1 13-11 19z" fill="'+C.gold+'"'+o+'/>';
  return ''; }
function lgWeaponSvg_(k){ var C=LG_C, o=lgO_();
  if(k==='a') return '<path d="M96 28V150" fill="none"'+o+' stroke-width="5"/><path d="M98 30h22l-7 9l7 9h-22z" fill="'+C.gold+'"'+o+'/>';
  if(k==='p') return '<path d="M86 112q16-3 24-24l9 5q-9 28-31 28z" fill="'+C.gold+'"'+o+'/><path d="M110 88l9 5" fill="none"'+o+'/>';
  if(k==='e') return '<rect x="92" y="84" width="7" height="42" rx="2" fill="'+C.wood+'"'+o+'/><path d="M95 56q13 13 7 24q-7 9-14 0q-6-11 7-24z" fill="'+C.gold+'"'+o+'/><path d="M95 68q5 6 2 10q-3 3-5 0q-2-4 3-10z" fill="'+C.red+'"/>';
  if(k==='s') return '<path d="M95 150V50q0-16 12-16q10 0 10 11" fill="none" stroke="'+C.ink+'" stroke-width="9" stroke-linecap="round"/><path d="M95 150V50q0-16 12-16q10 0 10 11" fill="none" stroke="'+C.wood+'" stroke-width="4" stroke-linecap="round"/>';
  if(k==='t') return '<path d="M91 104V52l4-8l4 8v52z" fill="'+C.paper+'"'+o+'/><rect x="83" y="102" width="24" height="6" rx="2" fill="'+C.gold+'"'+o+'/><rect x="92" y="108" width="6" height="12" rx="2" fill="'+C.wood+'"'+o+'/>';
  return ''; }
function lgBootsSvg_(k){ var C=LG_C, o=lgO_(), two=function(f){ return f(38)+f(62); };
  if(k==='doing') return two(function(x){ return '<rect x="'+x+'" y="140" width="20" height="15" rx="4" fill="'+C.wood+'"'+o+'/><path d="M'+x+' 151h20" fill="none"'+o+'/>'; });
  if(k==='leading') return two(function(x){ return '<rect x="'+(x+2)+'" y="128" width="16" height="27" rx="4" fill="'+C.ink2+'"'+o+'/><rect x="'+x+'" y="126" width="20" height="8" rx="3" fill="'+C.gold+'"'+o+'/>'; });
  if(k==='relating') return two(function(x){ return '<rect x="'+(x+3)+'" y="140" width="14" height="10" rx="4" fill="'+C.skin+'"'+o+'/><rect x="'+x+'" y="150" width="20" height="5" rx="2" fill="'+C.wood+'"'+o+'/><path d="M'+(x+4)+' 150l6-9l6 9" fill="none"'+o+'/>'; });
  if(k==='thinking') return two(function(x){ return '<rect x="'+x+'" y="137" width="20" height="18" rx="5" fill="'+C.sky+'"'+o+'/><circle cx="'+(x+10)+'" cy="146" r="4" fill="'+C.gold+'"'+o+' stroke-width="2"/>'; });
  return two(function(x){ return '<rect x="'+(x+3)+'" y="144" width="14" height="10" rx="4" fill="'+C.skin+'"'+o+'/>'; }); }
function lgShieldSvg_(k){ var C=LG_C, o=lgO_(), e='';
  if(!k) return '';
  if(k==='dream') e='<path d="M27 90l3 7h7l-6 5l2 7l-6-4l-6 4l2-7l-6-5h7z" fill="'+C.gold+'"'+o+' stroke-width="2"/>';
  if(k==='plan') e='<path d="M19 93h16M19 101h16M19 109h16M23 89v24M31 89v24" fill="none"'+o+' stroke-width="2"/>';
  if(k==='weigh') e='<path d="M27 90v20M18 96h18M18 96l-3 9h6zM36 96l-3 9h6z" fill="'+C.gold+'"'+o+' stroke-width="2"/>';
  if(k==='rally') e='<path d="M22 90v22" fill="none"'+o+' stroke-width="2.5"/><path d="M23 91h13l-4 5l4 5h-13z" fill="'+C.gold+'"'+o+' stroke-width="2"/>';
  if(k==='help') e='<path d="M27 111q-11-8-11-14q0-6 5.500-6q3.500 0 5.500 4q2-4 5.500-4q5.500 0 5.500 6q0 6-11 14z" fill="'+C.red+'"'+o+' stroke-width="2"/>';
  if(k==='finish') e='<path d="M18 100l6 7l12-14" fill="none" stroke="'+C.blue+'" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>';
  return '<path d="M10 82h34v18q0 15-17 22q-17-7-17-22z" fill="'+C.paper+'"'+o+'/>'+e; }
/* the whole character: gear = {helm, weapon, boots, shield}, sex 'm' | 'f' */
function lgCharSvg_(gear, sex, w){
  var C=LG_C, o=lgO_(), g=gear||{}, girl=sex==='f';
  var s='<svg class="lgChar" data-lgsexpic="'+(girl?'f':'m')+'" role="img" aria-label="'+esc(lg_('charAlt'))+'" viewBox="0 0 124 160" width="'+(w||124)+'" height="'+Math.round((w||124)*160/124)+'">';
  if(girl) s+='<rect x="32" y="34" width="12" height="44" rx="6" fill="'+C.ink2+'"'+o+'/><rect x="76" y="34" width="12" height="44" rx="6" fill="'+C.ink2+'"'+o+'/>';
  s+='<rect x="44" y="116" width="13" height="30" fill="'+C.ink2+'"'+o+'/><rect x="63" y="116" width="13" height="30" fill="'+C.ink2+'"'+o+'/>'+lgBootsSvg_(g.boots);
  s+='<rect x="80" y="76" width="14" height="36" rx="7" fill="'+C.blue7+'"'+o+'/><rect x="26" y="76" width="14" height="36" rx="7" fill="'+C.blue7+'"'+o+'/>';
  s+=(girl ? '<path d="M38 82q0-10 10-10h24q10 0 10 10v30l6 14h-56l6-14z" fill="'+C.blue+'"'+o+'/>' : '<rect x="38" y="72" width="44" height="50" rx="10" fill="'+C.blue+'"'+o+'/>')+'<rect x="38" y="103" width="44" height="7" fill="'+C.ink+'"/><rect x="55" y="101" width="10" height="11" rx="2" fill="'+C.gold+'"'+o+' stroke-width="2"/>';
  s+='<circle cx="60" cy="46" r="24" fill="'+C.skin+'"'+o+'/><path d="M37 44Q38 20 60 20Q82 20 83 44Q72 33 60 33Q48 33 37 44Z" fill="'+C.ink2+'"'+o+'/>';
  s+='<circle cx="51" cy="49" r="2.800" fill="'+C.ink+'"/><circle cx="69" cy="49" r="2.800" fill="'+C.ink+'"/><path d="M52 58Q60 64 68 58" fill="none"'+o+' stroke-width="2.500"/>';
  s+=lgHelmSvg_(g.helm)+lgWeaponSvg_(g.weapon)+'<circle cx="89" cy="112" r="6.500" fill="'+C.skin+'"'+o+'/>'+lgShieldSvg_(g.shield)+(g.shield ? '' : '<circle cx="31" cy="112" r="6.500" fill="'+C.skin+'"'+o+'/>');
  return s+'</svg>';
}
var LG_ICON_BOX={ helm:'26 6 68 62', weapon:'74 20 52 136', boots:'32 120 60 40', shield:'4 76 46 52' };
function lgGearIcon_(slot, k){
  var inner=slot==='helm' ? '<circle cx="60" cy="46" r="24" fill="none" stroke="'+LG_C.ink+'" stroke-width="2" stroke-dasharray="4 4"/>'+lgHelmSvg_(k) : slot==='weapon' ? lgWeaponSvg_(k) : slot==='boots' ? lgBootsSvg_(k) : lgShieldSvg_(k);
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
