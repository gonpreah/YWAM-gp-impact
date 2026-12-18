/* ==================== How we lead: rocks, the scorecard and the weekly meeting (Dec 2026, Uriah) ====================
   "Add a basic introduction to EOS, rocks, scorecards, with some examples of our rocks and scorecards, so we can talk to
   leadership really quick about it and how the meeting works." One page to read or walk through together:
   `S.view='eos'` (`?view=eos`, ☰ → How we lead, and a card on Campus Leadership's Meeting page, `eoCardHtml_`).
   - what it is and the six pieces (vision, rocks, scorecard, the meeting, agenda, tasks);
   - rocks: what makes a good one, examples, then **this quarter's real rocks on your campus** (`S.rocks`, read only);
   - the scorecard: what makes a good number, an example scorecard, then **leadership's real scorecard** when the meeting
     is loaded (`S.meet`, Campus Leadership only);
   - the weekly meeting: its seven parts with the minutes the campus set (`LM_PARTS`, `LM_INFO`), and how an agenda item
     is worked through.
   Reads only what the phone already holds: nothing new is fetched, nothing is written. YWAM GP's own words — never EOS
   Worldwide's materials (see "Training, in our own words" in CLAUDE.md); the fine print says we are not affiliated.
   The page's words are inline {en, km} (`EO_TX`, Khmer drafts). */
var EO_TX = {
  menu:{en:'How we lead (rocks & scorecard)',km:'របៀបដែលយើងដឹកនាំ (ថ្មធំ និងតារាងពិន្ទុ)'},
  title:{en:'📘 How we lead',km:'📘 របៀបដែលយើងដឹកនាំ'},
  sub:{en:'Rocks, the scorecard and our weekly leadership meeting — in ten minutes.',km:'ថ្មធំ តារាងពិន្ទុ និងការប្រជុំថ្នាក់ដឹកនាំប្រចាំសប្តាហ៍ — ក្នុងរយៈពេលដប់នាទី។'},
  back:{en:'← Back',km:'← ត្រឡប់'},
  whatH:{en:'What is it?',km:'តើវាជាអ្វី?'},
  what1:{en:'A simple way of running YWAM GP so that every leader knows three things: where we are going, the few things that must get done this quarter, and whether we are on track this week.',km:'វិធីសាមញ្ញមួយក្នុងការដឹកនាំ YWAM GP ដើម្បីឱ្យអ្នកដឹកនាំគ្រប់រូបដឹងរឿងបី៖ យើងកំពុងទៅណា រឿងតិចតួចដែលត្រូវធ្វើឱ្យរួចក្នុងត្រីមាសនេះ និងថាតើយើងនៅលើផ្លូវត្រូវក្នុងសប្តាហ៍នេះឬទេ។'},
  what2:{en:'It is based on EOS, a way many organisations use to get everyone rowing in the same direction. We use it in our own words, and it all lives here in the app.',km:'វាផ្អែកលើ EOS ដែលជាវិធីដែលអង្គការជាច្រើនប្រើដើម្បីឱ្យអ្នករាល់គ្នាអុំទូកទៅទិសតែមួយ។ យើងប្រើវាជាពាក្យរបស់យើងផ្ទាល់ ហើយវាទាំងអស់នៅក្នុងកម្មវិធីនេះ។'},
  piecesH:{en:'The six pieces',km:'ផ្នែកទាំងប្រាំមួយ'},
  p_vision:{en:'Vision',km:'ចក្ខុវិស័យ'}, p_visionT:{en:'Where we are going: why we exist, our 10-year target, this year’s goals.',km:'ទីដែលយើងកំពុងទៅ៖ ហេតុអ្វីយើងមាន គោលដៅ 10 ឆ្នាំ គោលដៅឆ្នាំនេះ។'},
  p_rocks:{en:'Rocks',km:'ថ្មធំ'}, p_rocksT:{en:'The 3–4 most important things each department must finish this quarter.',km:'រឿងសំខាន់បំផុត 3–4 ដែលផ្នែកនីមួយៗត្រូវបញ្ចប់ក្នុងត្រីមាសនេះ។'},
  p_score:{en:'Scorecard',km:'តារាងពិន្ទុ'}, p_scoreT:{en:'A handful of numbers we read every week to know if we are healthy.',km:'លេខមួយចំនួនតូចដែលយើងអានរៀងរាល់សប្តាហ៍ ដើម្បីដឹងថាយើងមានសុខភាពល្អឬទេ។'},
  p_meet:{en:'Weekly meeting',km:'ការប្រជុំប្រចាំសប្តាហ៍'}, p_meetT:{en:'90 minutes every Monday, the same seven parts, one screen at a time.',km:'90 នាទីរៀងរាល់ថ្ងៃច័ន្ទ ផ្នែកទាំងប្រាំពីរដដែល មួយអេក្រង់ម្តង។'},
  p_agenda:{en:'Agenda',km:'របៀបវារៈ'}, p_agendaT:{en:'Problems and topics we solve together — the heart of the meeting.',km:'បញ្ហា និងប្រធានបទដែលយើងដោះស្រាយជាមួយគ្នា — បេះដូងនៃការប្រជុំ។'},
  p_tasks:{en:'Tasks',km:'កិច្ចការ'}, p_tasksT:{en:'One thing, one person, done within seven days.',km:'រឿងមួយ មនុស្សម្នាក់ ធ្វើរួចក្នុងប្រាំពីរថ្ងៃ។'},
  rocksH:{en:'🪨 Rocks',km:'🪨 ថ្មធំ'},
  rocksWhy:{en:'Picture a jar with big rocks, pebbles and sand. Put the sand in first and the big rocks never fit. Put the big rocks in first and everything else finds its place. Rocks are our big rocks for the next 13 weeks.',km:'ស្រមៃមើលពាងមួយដែលមានថ្មធំ គ្រួស និងខ្សាច់។ ដាក់ខ្សាច់មុន នោះថ្មធំនឹងមិនអាចដាក់ចូលបានឡើយ។ ដាក់ថ្មធំមុន នោះអ្វីៗផ្សេងទៀតនឹងរកកន្លែងរបស់វាបាន។ ថ្មធំគឺជារឿងធំៗរបស់យើងសម្រាប់ 13 សប្តាហ៍ខាងមុខ។'},
  goodRock:{en:'A good rock',km:'ថ្មធំល្អ'},
  gr1:{en:'Three or four per department per quarter — never more.',km:'បី ឬបួនក្នុងមួយផ្នែក ក្នុងមួយត្រីមាស — មិនលើសពីនេះទេ។'},
  gr2:{en:'One owner. A rock everyone owns is a rock nobody owns.',km:'ម្ចាស់ម្នាក់។ ថ្មធំដែលគ្រប់គ្នាជាម្ចាស់ គឺជាថ្មធំដែលគ្មាននរណាជាម្ចាស់។'},
  gr3:{en:'Clear enough that on the last day of the quarter it is simply done or not done.',km:'ច្បាស់គ្រប់គ្រាន់ ដែលនៅថ្ងៃចុងក្រោយនៃត្រីមាស វាគ្រាន់តែរួច ឬមិនទាន់រួច។'},
  gr4:{en:'It moves us toward this year’s goals, or fixes a scorecard number that keeps going off track.',km:'វាជំរុញយើងទៅរកគោលដៅឆ្នាំនេះ ឬជួសជុលលេខតារាងពិន្ទុដែលចេះតែចេញពីផ្លូវ។'},
  gr5:{en:'Every week its owner says only “on track” or “off track”.',km:'រៀងរាល់សប្តាហ៍ ម្ចាស់របស់វានិយាយតែ «នៅលើផ្លូវ» ឬ «ចេញពីផ្លូវ» ប៉ុណ្ណោះ។'},
  notRock:{en:'Not a rock: “Do better at follow-up.” A rock: “Every first-time Community Night guest gets a visit within a week, and we track it.”',km:'មិនមែនជាថ្មធំ៖ «តាមដានឱ្យបានល្អជាងមុន»។ ថ្មធំ៖ «ភ្ញៀវមកលើកដំបូងនៃរាត្រីសហគមន៍ម្នាក់ៗ ទទួលបានការសួរសុខទុក្ខក្នុងរយៈពេលមួយសប្តាហ៍ ហើយយើងតាមដានវា»។'},
  exRocks:{en:'Example rocks',km:'ឧទាហរណ៍ថ្មធំ'},
  exNote:{en:'Examples to show the idea — not decided rocks.',km:'ឧទាហរណ៍ដើម្បីបង្ហាញគំនិត — មិនមែនជាថ្មធំដែលបានសម្រេចទេ។'},
  exNoteS:{en:'Examples to show the idea — not our decided numbers or goals.',km:'ឧទាហរណ៍ដើម្បីបង្ហាញគំនិត — មិនមែនជាលេខ ឬគោលដៅដែលយើងបានសម្រេចទេ។'},
  ourRocks:{en:'Our rocks right now · {q}',km:'ថ្មធំរបស់យើងឥឡូវនេះ · {q}'},
  ourRocksSub:{en:'This quarter’s rocks for leadership and the departments on {campus}.',km:'ថ្មធំត្រីមាសនេះសម្រាប់ថ្នាក់ដឹកនាំ និងផ្នែកនានានៅ {campus}។'},
  noRocks:{en:'No rocks written for this quarter yet. Campus Leadership adds them in My Ministry → Rocks.',km:'មិនទាន់មានថ្មធំសម្រាប់ត្រីមាសនេះនៅឡើយទេ។ ថ្នាក់ដឹកនាំទីតាំងបន្ថែមវានៅក្នុង ការបម្រើរបស់ខ្ញុំ → ថ្មធំ។'},
  onTrack:{en:'On track',km:'នៅលើផ្លូវ'}, offTrack:{en:'Off track',km:'ចេញពីផ្លូវ'}, done:{en:'Done',km:'រួចរាល់'},
  moreRocks:{en:'and {n} more',km:'និង {n} ទៀត'},
  scoreH:{en:'📊 The scorecard',km:'📊 តារាងពិន្ទុ'},
  scoreWhy:{en:'Like the dashboard of a motorbike: a few gauges tell you at a glance whether everything is fine. If a number is off, we don’t panic — we put it on the agenda and solve it.',km:'ដូចផ្ទាំងបញ្ជារបស់ម៉ូតូ៖ នាឡិកាមួយចំនួនប្រាប់អ្នកភ្លាមៗថាអ្វីៗល្អឬទេ។ ប្រសិនបើលេខមួយចេញពីផ្លូវ យើងមិនភ័យទេ — យើងដាក់វាក្នុងរបៀបវារៈ ហើយដោះស្រាយវា។'},
  goodNum:{en:'A good scorecard',km:'តារាងពិន្ទុល្អ'},
  gn1:{en:'5 to 15 numbers for the leadership team. Each ministry also has its own Scorecard of 3–4 core numbers.',km:'លេខ 5 ដល់ 15 សម្រាប់ក្រុមដឹកនាំ។ ក្រសួងនីមួយៗក៏មានតារាងពិន្ទុផ្ទាល់ខ្លួនរបស់ខ្លួន ដែលមានលេខស្នូល 3–4 ផងដែរ។'},
  gn2:{en:'Read every week, and it stays the same from quarter to quarter.',km:'អានរៀងរាល់សប្តាហ៍ ហើយវានៅដដែលពីត្រីមាសមួយទៅត្រីមាសមួយ។'},
  gn3:{en:'Each number has one owner and a goal: “at least” or “at most”.',km:'លេខនីមួយៗមានម្ចាស់ម្នាក់ និងគោលដៅមួយ៖ «យ៉ាងហោចណាស់» ឬ «យ៉ាងច្រើនបំផុត»។'},
  gn4:{en:'Most numbers count themselves from what ministries already enter in the app — nobody types them twice.',km:'លេខភាគច្រើនរាប់ដោយខ្លួនឯងពីអ្វីដែលក្រសួងបញ្ចូលក្នុងកម្មវិធីរួចហើយ — គ្មាននរណាវាយវាពីរដងទេ។'},
  gn5:{en:'Green ✓ or red ✗. A red number goes on the agenda.',km:'បៃតង ✓ ឬក្រហម ✗។ លេខក្រហមចូលក្នុងរបៀបវារៈ។'},
  exScore:{en:'An example scorecard',km:'ឧទាហរណ៍តារាងពិន្ទុ'},
  colNum:{en:'Number',km:'លេខ'}, colOwner:{en:'Owner',km:'ម្ចាស់'}, colGoal:{en:'Goal',km:'គោលដៅ'}, colLast:{en:'Last week',km:'សប្តាហ៍មុន'},
  ourScore:{en:'Leadership’s scorecard right now',km:'តារាងពិន្ទុថ្នាក់ដឹកនាំឥឡូវនេះ'},
  ourScoreSub:{en:'The numbers your leadership team reads each Monday, with last week’s figure.',km:'លេខដែលក្រុមដឹកនាំរបស់អ្នកអានរៀងរាល់ថ្ងៃច័ន្ទ ជាមួយតួលេខសប្តាហ៍មុន។'},
  scoreOpen:{en:'Open the meeting once (My Ministry → Campus Leadership → Meeting) and your real scorecard shows here too.',km:'បើកការប្រជុំម្តង (ការបម្រើរបស់ខ្ញុំ → ថ្នាក់ដឹកនាំទីតាំង → ការប្រជុំ) នោះតារាងពិន្ទុពិតរបស់អ្នកនឹងបង្ហាញនៅទីនេះផងដែរ។'},
  meetH:{en:'🗓️ The weekly meeting',km:'🗓️ ការប្រជុំប្រចាំសប្តាហ៍'},
  meetWhy:{en:'Same day, same time, same seven parts, every week. The first five parts are quick reports — just “on track” or “off track”. The real work happens in the agenda.',km:'ថ្ងៃដដែល ម៉ោងដដែល ផ្នែកទាំងប្រាំពីរដដែល រៀងរាល់សប្តាហ៍។ ផ្នែកទាំងប្រាំដំបូងគឺជារបាយការណ៍រហ័ស — គ្រាន់តែ «នៅលើផ្លូវ» ឬ «ចេញពីផ្លូវ»។ ការងារពិតប្រាកដកើតឡើងនៅក្នុងរបៀបវារៈ។'},
  min:{en:'{n} min',km:'{n} នាទី'},
  total:{en:'{n} minutes in all',km:'សរុប {n} នាទី'},
  idsH:{en:'How we work through an agenda item',km:'របៀបដែលយើងដោះស្រាយចំណុចរបៀបវារៈ'},
  ids1:{en:'Pick the three that matter most — not the ones at the top of the list.',km:'ជ្រើសរើសបីដែលសំខាន់បំផុត — មិនមែនអ្វីដែលនៅខាងលើបញ្ជីទេ។'},
  ids2:{en:'Name it: what do we really need to decide? Often the real problem is under the first one we see.',km:'ដាក់ឈ្មោះវា៖ តើយើងពិតជាត្រូវសម្រេចអ្វី? ជាញឹកញាប់បញ្ហាពិតនៅពីក្រោមបញ្ហាដំបូងដែលយើងឃើញ។'},
  ids3:{en:'Talk it through: everyone says what they think, once, honestly.',km:'ពិភាក្សាវា៖ អ្នករាល់គ្នានិយាយអ្វីដែលខ្លួនគិត ម្តង ដោយស្មោះត្រង់។'},
  ids4:{en:'Decide, and turn it into tasks: who does what by next Monday.',km:'សម្រេចចិត្ត ហើយប្រែវាជាកិច្ចការ៖ អ្នកណាធ្វើអ្វី មុនថ្ងៃច័ន្ទក្រោយ។'},
  ids5:{en:'Then the next one. One item, one decision.',km:'បន្ទាប់មកចំណុចបន្ទាប់។ ចំណុចមួយ ការសម្រេចចិត្តមួយ។'},
  rulesH:{en:'Rules of thumb',km:'ច្បាប់ងាយៗ'},
  r1:{en:'Start on time and end on time.',km:'ចាប់ផ្តើមទាន់ពេល និងបញ្ចប់ទាន់ពេល។'},
  r2:{en:'Numbers and “on / off track”, not long stories.',km:'លេខ និង «នៅ / ចេញពីផ្លូវ» មិនមែនរឿងវែងៗទេ។'},
  r3:{en:'Decide — don’t just discuss.',km:'សម្រេចចិត្ត — កុំគ្រាន់តែពិភាក្សា។'},
  r4:{en:'Nine in ten tasks done by next week is the goal.',km:'កិច្ចការប្រាំបួនក្នុងដប់ ធ្វើរួចត្រឹមសប្តាហ៍ក្រោយ គឺជាគោលដៅ។'},
  r5:{en:'What we decide, we tell our teams the same day.',km:'អ្វីដែលយើងសម្រេច យើងប្រាប់ក្រុមរបស់យើងនៅថ្ងៃដដែល។'},
  rhythmH:{en:'The rhythm',km:'ចង្វាក់'},
  rh_year:{en:'Every year — set the vision’s goals for the year.',km:'រៀងរាល់ឆ្នាំ — កំណត់គោលដៅចក្ខុវិស័យសម្រាប់ឆ្នាំ។'},
  rh_q:{en:'Every quarter — finish the rocks, look at the scorecard, pick the next 3–4 rocks per department.',km:'រៀងរាល់ត្រីមាស — បញ្ចប់ថ្មធំ មើលតារាងពិន្ទុ ជ្រើសរើសថ្មធំ 3–4 បន្ទាប់សម្រាប់ផ្នែកនីមួយៗ។'},
  rh_w:{en:'Every week — the Monday meeting: scorecard, rocks, tasks, solve the agenda.',km:'រៀងរាល់សប្តាហ៍ — ការប្រជុំថ្ងៃច័ន្ទ៖ តារាងពិន្ទុ ថ្មធំ កិច្ចការ ដោះស្រាយរបៀបវារៈ។'},
  rh_d:{en:'Every day — ministries enter their numbers in the app; the scorecard fills itself.',km:'រៀងរាល់ថ្ងៃ — ក្រសួងបញ្ចូលលេខរបស់ខ្លួនក្នុងកម្មវិធី តារាងពិន្ទុបំពេញដោយខ្លួនឯង។'},
  whereH:{en:'Where to find it in the app',km:'កន្លែងរកវានៅក្នុងកម្មវិធី'},
  w1:{en:'Rocks: My Ministry → Our plan → Rocks (leaders), and Campus Leadership → Rocks.',km:'ថ្មធំ៖ ការបម្រើរបស់ខ្ញុំ → ផែនការរបស់យើង → ថ្មធំ (អ្នកដឹកនាំ) និង ថ្នាក់ដឹកនាំទីតាំង → ថ្មធំ។'},
  w2:{en:'Scorecard: every ministry’s My Ministry → Scorecard; leadership’s in the Meeting.',km:'តារាងពិន្ទុ៖ ការបម្រើរបស់ខ្ញុំ → តារាងពិន្ទុ របស់ក្រសួងនីមួយៗ ហើយរបស់ថ្នាក់ដឹកនាំនៅក្នុងការប្រជុំ។'},
  w3:{en:'The meeting: Campus Leadership → Meeting → ▶ Start the meeting.',km:'ការប្រជុំ៖ ថ្នាក់ដឹកនាំទីតាំង → ការប្រជុំ → ▶ ចាប់ផ្តើមការប្រជុំ។'},
  w4:{en:'The vision: ☰ → YWAM GP → Our vision.',km:'ចក្ខុវិស័យ៖ ☰ → YWAM GP → ចក្ខុវិស័យរបស់យើង។'},
  vision:{en:'🧭 Open our vision',km:'🧭 បើកចក្ខុវិស័យរបស់យើង'},
  card:{en:'New to rocks and the scorecard? Our ten-minute guide',km:'ថ្មីចំពោះថ្មធំ និងតារាងពិន្ទុ? មគ្គុទ្ទេសក៍ដប់នាទីរបស់យើង'},
  cardSub:{en:'What they are, examples of ours, and how this meeting works — good to walk through with a new leader.',km:'វាជាអ្វី ឧទាហរណ៍របស់យើង និងរបៀបដែលការប្រជុំនេះដំណើរការ — ល្អសម្រាប់ពន្យល់ដល់អ្នកដឹកនាំថ្មី។'},
  fine:{en:'Our own summary. EOS® and the Level 10 Meeting™ are trademarks of EOS Worldwide; YWAM GP is not affiliated with or endorsed by them.',km:'សេចក្តីសង្ខេបផ្ទាល់ខ្លួនរបស់យើង។ EOS® និង Level 10 Meeting™ គឺជាពាណិជ្ជសញ្ញារបស់ EOS Worldwide។ YWAM GP មិនមានទំនាក់ទំនង ឬត្រូវបានគាំទ្រដោយពួកគេទេ។'}
};
function eo_(k, v){ var x=EO_TX[k]||{}, s=(typeof LANG!=='undefined' && LANG==='km' && x.km) ? x.km : (x.en||k); if(v) Object.keys(v).forEach(function(n){ s=s.split('{'+n+'}').join(v[n]); }); return s; }

/* examples to show the idea — written from YWAM GP's own 2027 plans, marked as examples on the page */
var EO_EX_ROCKS=[
  { who:{en:'Campus Leadership',km:'ថ្នាក់ដឹកនាំទីតាំង'}, t:{en:'Every ministry on both campuses has a clear job description in the app',km:'ក្រសួងនីមួយៗនៅទីតាំងទាំងពីរ មានការពិពណ៌នាការងារច្បាស់លាស់នៅក្នុងកម្មវិធី'}, st:'on', pct:60 },
  { who:{en:'Campus Leadership',km:'ថ្នាក់ដឹកនាំទីតាំង'}, t:{en:'9 in 10 staff use the app every day for their ministry',km:'បុគ្គលិក 9 ក្នុង 10 ប្រើកម្មវិធីរៀងរាល់ថ្ងៃសម្រាប់ក្រសួងរបស់ខ្លួន'}, st:'off', pct:35 },
  { who:{en:'Leadership Development',km:'ការអភិវឌ្ឍភាពជាអ្នកដឹកនាំ'}, t:{en:'Recruiting plan for 70 students in 2027 launched, and the first school full',km:'ផែនការជ្រើសរើសសិស្ស 70 នាក់សម្រាប់ឆ្នាំ 2027 ត្រូវបានចាប់ផ្តើម ហើយសាលាទីមួយពេញ'}, st:'on', pct:50 },
  { who:{en:'Skills Training · HR',km:'ការបណ្តុះបណ្តាលជំនាញ · ធនធានមនុស្ស'}, t:{en:'Every staff member has a growth plan agreed with their mentor',km:'បុគ្គលិកម្នាក់ៗមានផែនការលូតលាស់ដែលបានព្រមព្រៀងជាមួយអ្នកណែនាំរបស់ខ្លួន'}, st:'on', pct:40 },
  { who:{en:'Finances',km:'ហិរញ្ញវត្ថុ'}, t:{en:'Building fund launched toward our $200,000 goal for the Siem Reap property',km:'មូលនិធិអគារត្រូវបានចាប់ផ្តើម ឆ្ពោះទៅរកគោលដៅ $200,000 សម្រាប់អចលនទ្រព្យសៀមរាប'}, st:'done', pct:100 }
];
var EO_EX_SCORE=[
  { n:{en:'Ministries that entered their numbers by Friday',km:'ក្រសួងដែលបានបញ្ចូលលេខរបស់ខ្លួនត្រឹមថ្ងៃសុក្រ'}, o:{en:'National Campus Director',km:'នាយកទីតាំងជាតិ'}, dir:'gte', g:'90%', v:'82%', on:false },
  { n:{en:'Staff Health Score',km:'ពិន្ទុសុខភាពបុគ្គលិក'}, o:{en:'HR',km:'ធនធានមនុស្ស'}, dir:'gte', g:'7.5', v:'7.8', on:true },
  { n:{en:'Salvations',km:'ការទទួលសេចក្តីសង្គ្រោះ'}, o:{en:'Evangelism leader',km:'អ្នកដឹកនាំការផ្សាយដំណឹងល្អ'}, dir:'gte', g:'5', v:'7', on:true },
  { n:{en:'Community Night guests',km:'ភ្ញៀវរាត្រីសហគមន៍'}, o:{en:'Community Night leader',km:'អ្នកដឹកនាំរាត្រីសហគមន៍'}, dir:'gte', g:'40', v:'36', on:false },
  { n:{en:'Students in training',km:'សិស្សកំពុងបណ្តុះបណ្តាល'}, o:{en:'Director of Leadership Development',km:'នាយកការអភិវឌ្ឍភាពជាអ្នកដឹកនាំ'}, dir:'gte', g:'25', v:'27', on:true },
  { n:{en:'Cafe cups sold',km:'ពែងកាហ្វេដែលបានលក់'}, o:{en:'Cafe leader',km:'អ្នកដឹកនាំហាងកាហ្វេ'}, dir:'gte', g:'300', v:'315', on:true },
  { n:{en:'Last week’s tasks done',km:'កិច្ចការសប្តាហ៍មុនដែលបានធ្វើរួច'}, o:{en:'Whoever leads the meeting',km:'អ្នកដែលដឹកនាំការប្រជុំ'}, dir:'gte', g:'90%', v:'93%', on:true }
];
function eoL_(o){ return (typeof LANG!=='undefined' && LANG==='km' && o.km) ? o.km : o.en; }
function eoStBadge_(st){ var k=st==='done' ? 'done' : st==='off' ? 'offTrack' : 'onTrack', ic=st==='done' ? '★' : st==='off' ? '✗' : '✓';
  return '<span class="eoSt '+(st==='done'?'done':st==='off'?'off':'on')+'">'+ic+' '+esc(eo_(k))+'</span>'; }
function eoBar_(p){ p=Math.max(0, Math.min(100, Math.round(Number(p)||0))); return '<span class="eoBar" aria-hidden="true"><i style="width:'+p+'%"></i></span><span class="eoPct">'+p+'%</span>'; }
function eoRockRow_(place, title, st, pct){ return '<li class="eoRock"><div class="eoRockTop"><span class="eoPlace">'+esc(place)+'</span>'+eoStBadge_(st)+'</div><b>'+esc(title)+'</b><div class="eoRockBar">'+eoBar_(pct)+'</div></li>'; }

/* this quarter's real rocks on my campus: leadership's, the departments' and YWAM GP's (ministries' own are left out) */
function eoOurRocksHtml_(){
  if(typeof rocksAll_!=='function' || typeof rkQ_!=='function') return '';
  var Q=rkQ_('now'), campus=(S.me && S.me.campus) || '';
  var mine=rocksAll_().filter(function(r){ return r && r.year===Q.year && r.q===Q.q && !r.ministry && (r.campus===campus || r.campus==='gp'); });
  mine.sort(function(a, b){ var pa=a.campus==='gp' ? 0 : a.dept===BL_DEPT ? 1 : 2, pb=b.campus==='gp' ? 0 : b.dept===BL_DEPT ? 1 : 2; return pa-pb || String(a.dept).localeCompare(String(b.dept)); });
  var head='<h3 class="eoH3" id="eoOurRocksH">'+esc(eo_('ourRocks',{q:'Q'+Q.q+' '+Q.year}))+'</h3><p class="sub eoTight">'+esc(eo_('ourRocksSub',{campus:campus ? t(campusShort(campus)) : t('your campus')}))+'</p>';
  if(!mine.length) return head+'<p class="hint" id="eoNoRocks">'+esc(eo_('noRocks'))+'</p>';
  var shown=mine.slice(0, 10), rest=mine.length-shown.length;
  return head+'<ul class="eoRocks" id="eoOurRocks">'+shown.map(function(r){
    var place=typeof vsPlace_==='function' ? vsPlace_(r) : (r.dept||'');
    return eoRockRow_(place, r.title, r.status, typeof rockPctOf_==='function' ? rockPctOf_(r) : (r.status==='done' ? 100 : 0)); }).join('')+'</ul>'+
    (rest>0 ? '<p class="hint">'+esc(eo_('moreRocks',{n:rest}))+'</p>' : '');
}
/* leadership's real scorecard, when the meeting is already on the phone (Campus Leadership opened it this visit) */
function eoOurScoreHtml_(){
  if(!(S.me && (S.me.dept===BL_DEPT || S.me.isAdmin))) return '';
  var M=S.meet;
  if(!M || !Array.isArray(M.score)) return '<p class="hint" id="eoScoreOpen">💡 '+esc(eo_('scoreOpen'))+'</p>';
  var list=typeof lmScoreShown_==='function' ? lmScoreShown_() : M.score, wks=M.weeks||[], w1=wks[1]||wks[0];
  if(!list.length) return '';
  var rows=list.slice(0, 15).map(function(m){
    var v=m.vals && w1 ? m.vals[w1.key] : null, on=typeof lmOn_==='function' ? lmOn_(m, v) : null;
    return '<tr><td>'+esc(m.name||'')+'</td><td>'+esc(m.owner ? (typeof lmFirst_==='function' ? lmFirst_(m.owner) : '') : '')+'</td><td>'+esc(typeof lmGoalText_==='function' ? lmGoalText_(m) : '')+'</td>'+
      '<td class="eoVal '+(on===true?'on':on===false?'off':'')+'">'+esc(typeof lmNum_==='function' ? lmNum_(v) : (v==null?'—':String(v)))+(on===true?' ✓':on===false?' ✗':'')+'</td></tr>'; }).join('');
  return '<h3 class="eoH3" id="eoOurScoreH">'+esc(eo_('ourScore'))+'</h3><p class="sub eoTight">'+esc(eo_('ourScoreSub'))+'</p>'+eoTableHtml_(rows, 'eoOurScore');
}
function eoTableHtml_(rows, id){
  return '<div class="scroll"><table class="eoTable" id="'+id+'"><thead><tr><th>'+esc(eo_('colNum'))+'</th><th>'+esc(eo_('colOwner'))+'</th><th>'+esc(eo_('colGoal'))+'</th><th>'+esc(eo_('colLast'))+'</th></tr></thead><tbody>'+rows+'</tbody></table></div>';
}

function eoPageHtml_(){
  var li=function(k){ return '<li>'+esc(eo_(k))+'</li>'; };
  var h='<div class="eoPage" id="eoPage"><button class="linkbtn inline" id="eoBack">'+esc(eo_('back'))+'</button>'+
    '<div class="eoHero"><h2>'+esc(eo_('title'))+'</h2><p>'+esc(eo_('sub'))+'</p></div>';
  /* what it is */
  h+='<div class="card"><h3 class="eoH3" style="margin-top:0">'+esc(eo_('whatH'))+'</h3><p>'+esc(eo_('what1'))+'</p><p class="sub" style="margin-bottom:0">'+esc(eo_('what2'))+'</p></div>';
  /* the six pieces */
  h+='<h3 class="eoH">'+esc(eo_('piecesH'))+'</h3><div class="eoPieces" id="eoPieces">'+[['🧭','vision'],['🪨','rocks'],['📊','score'],['🗓️','meet'],['🗒️','agenda'],['☑️','tasks']].map(function(p){
    return '<div class="eoPiece" data-eopiece="'+p[1]+'"><span class="eoIc" aria-hidden="true">'+p[0]+'</span><b>'+esc(eo_('p_'+p[1]))+'</b><span>'+esc(eo_('p_'+p[1]+'T'))+'</span></div>'; }).join('')+'</div>';
  /* rocks */
  h+='<div class="card" id="eoRocksCard"><h3 class="eoH3" style="margin-top:0">'+esc(eo_('rocksH'))+'</h3><p>'+esc(eo_('rocksWhy'))+'</p>'+
    '<div class="eoLbl">'+esc(eo_('goodRock'))+'</div><ul class="eoList">'+li('gr1')+li('gr2')+li('gr3')+li('gr4')+li('gr5')+'</ul>'+
    '<p class="eoTip">💡 '+esc(eo_('notRock'))+'</p>'+
    '<h3 class="eoH3">'+esc(eo_('exRocks'))+'</h3><p class="hint eoTight">'+esc(eo_('exNote'))+'</p><ul class="eoRocks" id="eoExRocks">'+
    EO_EX_ROCKS.map(function(r){ return eoRockRow_(eoL_(r.who), eoL_(r.t), r.st, r.pct); }).join('')+'</ul>'+eoOurRocksHtml_()+'</div>';
  /* the scorecard */
  h+='<div class="card" id="eoScoreCard"><h3 class="eoH3" style="margin-top:0">'+esc(eo_('scoreH'))+'</h3><p>'+esc(eo_('scoreWhy'))+'</p>'+
    '<div class="eoLbl">'+esc(eo_('goodNum'))+'</div><ul class="eoList">'+li('gn1')+li('gn2')+li('gn3')+li('gn4')+li('gn5')+'</ul>'+
    '<h3 class="eoH3">'+esc(eo_('exScore'))+'</h3><p class="hint eoTight">'+esc(eo_('exNoteS'))+'</p>'+
    eoTableHtml_(EO_EX_SCORE.map(function(m){ return '<tr><td>'+esc(eoL_(m.n))+'</td><td>'+esc(eoL_(m.o))+'</td><td>'+(m.dir==='lte'?'≤ ':'≥ ')+esc(m.g)+'</td><td class="eoVal '+(m.on?'on':'off')+'">'+esc(m.v)+(m.on?' ✓':' ✗')+'</td></tr>'; }).join(''), 'eoExScore')+
    eoOurScoreHtml_()+'</div>';
  /* the meeting */
  var mins=(S.meet && S.meet.minutes) || { checkin:5, score:5, rocks:5, headlines:5, todos:5, issues:60, wrap:5 }, total=0;
  var parts=(typeof LM_PARTS!=='undefined' ? LM_PARTS : []).map(function(k){ var I=(typeof LM_INFO!=='undefined' && LM_INFO[k]) || { icon:'', name:k, yes:'' }, n=Number(mins[k])||0; total+=n;
    return '<li class="eoPart" data-eopart="'+k+'"><div class="eoPartTop"><b>'+I.icon+' '+esc(t(I.name))+'</b><span class="eoMin">'+esc(eo_('min',{n:n}))+'</span></div><span>'+esc(t(I.yes))+'</span></li>'; }).join('');
  h+='<div class="card" id="eoMeetCard"><h3 class="eoH3" style="margin-top:0">'+esc(eo_('meetH'))+'</h3><p>'+esc(eo_('meetWhy'))+'</p>'+
    '<ol class="eoParts" id="eoParts">'+parts+'</ol><p class="hint" id="eoTotal">⏱ '+esc(eo_('total',{n:total}))+'</p>'+
    '<div class="eoLbl">'+esc(eo_('idsH'))+'</div><ol class="eoList">'+li('ids1')+li('ids2')+li('ids3')+li('ids4')+li('ids5')+'</ol>'+
    '<div class="eoLbl">'+esc(eo_('rulesH'))+'</div><ul class="eoList">'+li('r1')+li('r2')+li('r3')+li('r4')+li('r5')+'</ul></div>';
  /* the rhythm and where it lives */
  h+='<div class="card" id="eoRhythm"><h3 class="eoH3" style="margin-top:0">'+esc(eo_('rhythmH'))+'</h3><ul class="eoList">'+li('rh_year')+li('rh_q')+li('rh_w')+li('rh_d')+'</ul>'+
    '<div class="eoLbl">'+esc(eo_('whereH'))+'</div><ul class="eoList">'+li('w1')+li('w2')+li('w3')+li('w4')+'</ul>'+
    (typeof featureOn_==='function' && featureOn_('vision') ? '<button class="btn ghost" id="eoVision" style="margin-top:8px">'+esc(eo_('vision'))+'</button>' : '')+'</div>';
  return h+'<p class="hint eoFine" id="eoFine">'+esc(eo_('fine'))+'</p></div>';
}
/* a way in from Campus Leadership's Meeting page */
function eoCardHtml_(){
  return '<button class="card eoCard" id="eoOpenCard"><span class="eoIc" aria-hidden="true">📘</span><span><b>'+esc(eo_('card'))+'</b><span class="hint">'+esc(eo_('cardSub'))+'</span></span><span class="eoGo" aria-hidden="true">›</span></button>';
}
function eoOpen_(){ if(S.view!=='eos') S.eoFrom=S.view; S.view='eos'; if(typeof render==='function') render(); window.scrollTo(0,0); }
function bindEos_(){
  var $=function(id){ return document.getElementById(id); };
  var c=$('eoOpenCard'); if(c) c.onclick=function(){ if(typeof gpTap==='function') gpTap(); eoOpen_(); };
  if(S.view!=='eos') return;
  var b=$('eoBack'); if(b) b.onclick=function(){ if(typeof gpTap==='function') gpTap(); var to=S.eoFrom && S.eoFrom!=='eos' ? S.eoFrom : 'week'; S.eoFrom=null; S.view=to; render(); window.scrollTo(0,0); };
  var v=$('eoVision'); if(v) v.onclick=function(){ if(typeof gpTap==='function') gpTap(); S.vs=null; S.view='vision'; render(); window.scrollTo(0,0); };
}
