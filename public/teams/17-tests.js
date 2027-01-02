/* My YWAM GP — teams.html: Tests (Nov 2026, Uriah).
   "A lot of tests … can we make a test section." ☰ → Tests (S.view='tests'), and a tile in About me.
   One page that lists every test: Personality and Strengths (their own screens, unchanged), the
   Language level test (Learn Khmer), and two new ones, both YWAM GP's own:
   - 🔥 Fivefold gifts (APEST, Ephesians 4:11): 30 statements, 1–5, scored on the server
     (saveMyApest, api.js APEST_ITEMS — the test checks the page's order matches). Alan Hirsch's
     APEST / 5Q test is his; nothing of it is copied. Results: the five as bars, the top two
     explained; shared with the team like Strengths (a teammate sees the top two only).
   - 💍 Couple check-up: for pre-marriage counselling and married couples. PREPARE/ENRICH is a
     licensed assessment through a certified facilitator, so this is our own: 40 statements in ten
     areas, each partner on their own; one partner starts it and names the other and, if they
     like, a counsellor. Results only once both have answered: each area, and every statement as
     a strength, something to talk about, or something to grow in. Only the two of them and their
     counsellor ever see it (mcList / mcStart / mcAnswer / mcSetCounselor / mcDelete).
   The questions are data with English and Khmer side by side (like OO_VALUES), read through lx_;
   the page's own words go through t(). */
S.tests={ sub:'home', mc:null, mcLoading:false, mcErr:'', mcOpen:null, mcNew:null, mcAns:null, apAns:null, weAns:null, busy:false };
function lx_(o){ return o ? (LANG==='km' && o.km ? o.km : o.en) : ''; }

/* ---------------- the fivefold gifts ---------------- */
var APEST_GIFTS={
  a:{ emoji:'🧭', name:{en:'Apostle',km:'សាវក'}, short:{en:'The pioneer',km:'អ្នកត្រួសត្រាយ'},
    is:{en:'You are drawn to start new things and to go where the church is not yet. You see the big picture and how the parts can work together, and you build teams and ways of working so the mission keeps growing.',
        km:'អ្នកចូលចិត្តចាប់ផ្តើមរឿងថ្មីៗ ហើយទៅកន្លែងដែលមិនទាន់មានក្រុមជំនុំ។ អ្នកមើលឃើញរូបភាពធំ និងរបៀបដែលផ្នែកនីមួយៗអាចធ្វើការរួមគ្នា ហើយអ្នកកសាងក្រុម និងរបៀបធ្វើការ ដើម្បីឲ្យបេសកកម្មបន្តរីកចម្រើន។'},
    gives:{en:'Vision, courage to try, new places reached, and structures that last after you move on.',
        km:'ចក្ខុវិស័យ ភាពក្លាហានក្នុងការសាកល្បង ការទៅដល់កន្លែងថ្មីៗ និងរចនាសម្ព័ន្ធដែលនៅស្ថិតស្ថេរ ទោះបីអ្នកចាកចេញទៅហើយក៏ដោយ។'},
    watch:{en:'Moving on before others are ready, and forgetting the people while chasing the next thing.',
        km:'ការបន្តទៅមុខ មុនពេលអ្នកដទៃត្រៀមខ្លួនរួច និងការភ្លេចមនុស្ស ខណៈដែលកំពុងដេញតាមរឿងបន្ទាប់។'} },
  p:{ emoji:'🔥', name:{en:'Prophet',km:'ហោរា'}, short:{en:'The listener',km:'អ្នកស្តាប់ព្រះ'},
    is:{en:'You are tuned to what God is saying and to whether our life matches it. You notice when something is off, you care that our faith is real, and you call people back to God.',
        km:'អ្នកផ្ចង់ចិត្តទៅលើអ្វីដែលព្រះកំពុងមានបន្ទូល និងថាតើជីវិតរបស់យើងស្របនឹងបន្ទូលនោះឬទេ។ អ្នកកត់សម្គាល់ឃើញ ពេលមានអ្វីមិនត្រឹមត្រូវ អ្នកយកចិត្តទុកដាក់ថា ជំនឿរបស់យើងពិតប្រាកដ ហើយអ្នកហៅមនុស្សឲ្យត្រឡប់មករកព្រះវិញ។'},
    gives:{en:'Prayer, honesty, faithfulness to God’s call, and a team that stays close to him.',
        km:'ការអធិស្ឋាន ភាពស្មោះត្រង់ ភាពស្មោះត្រង់ចំពោះការត្រាស់ហៅរបស់ព្រះ និងក្រុមដែលនៅជិតស្និទ្ធនឹងទ្រង់។'},
    watch:{en:'Speaking truth without love, and being so sure of what you hear that you stop listening to others.',
        km:'ការនិយាយសេចក្តីពិតដោយគ្មានសេចក្តីស្រឡាញ់ និងការប្រាកដពេកលើអ្វីដែលអ្នកឮ រហូតឈប់ស្តាប់អ្នកដទៃ។'} },
  e:{ emoji:'📣', name:{en:'Evangelist',km:'អ្នកផ្សាយដំណឹងល្អ'}, short:{en:'The messenger',km:'អ្នកនាំសារ'},
    is:{en:'You love people who do not know Jesus yet, and you find it natural to tell them about him. You make friends outside the church easily and you pull the team outward.',
        km:'អ្នកស្រឡាញ់មនុស្សដែលមិនទាន់ស្គាល់ព្រះយេស៊ូវ ហើយអ្នកងាយនឹងប្រាប់ពួកគេអំពីទ្រង់។ អ្នកងាយរាប់អានមិត្តភក្តិនៅក្រៅក្រុមជំនុំ ហើយអ្នកនាំក្រុមឲ្យចេញទៅខាងក្រៅ។'},
    gives:{en:'People hearing the good news, new believers, and a church that remembers why it exists.',
        km:'មនុស្សបានឮដំណឹងល្អ អ្នកជឿថ្មី និងក្រុមជំនុំដែលចងចាំថា ហេតុអ្វីបានជាខ្លួនមាន។'},
    watch:{en:'Leaving new believers without care, and pushing others to share faith the way you do.',
        km:'ការទុកអ្នកជឿថ្មីចោលដោយគ្មានការថែទាំ និងការជំរុញអ្នកដទៃឲ្យចែកចាយជំនឿតាមរបៀបដូចអ្នក។'} },
  s:{ emoji:'🤲', name:{en:'Shepherd',km:'គ្រូគង្វាល'}, short:{en:'The carer',km:'អ្នកថែទាំ'},
    is:{en:'You notice people and you stay with them. You care for the hurting, make people feel they belong, and help them heal and grow over time.',
        km:'អ្នកកត់សម្គាល់មនុស្ស ហើយអ្នកនៅជាមួយពួកគេ។ អ្នកថែទាំអ្នកដែលឈឺចាប់ ធ្វើឲ្យមនុស្សមានអារម្មណ៍ថាពួកគេជាផ្នែកមួយ ហើយជួយពួកគេឲ្យជាសះស្បើយ និងលូតលាស់តាមពេលវេលា។'},
    gives:{en:'Belonging, safety, healing and a community where nobody is forgotten.',
        km:'ភាពជាផ្នែកមួយ សុវត្ថិភាព ការជាសះស្បើយ និងសហគមន៍ដែលគ្មាននរណាម្នាក់ត្រូវគេភ្លេច។'},
    watch:{en:'Avoiding hard change to keep everyone comfortable, and carrying what is not yours to carry.',
        km:'ការជៀសវាងការផ្លាស់ប្តូរដ៏ពិបាក ដើម្បីឲ្យមនុស្សគ្រប់គ្នាស្រួល និងការលីសែងបន្ទុកដែលមិនមែនជារបស់អ្នក។'} },
  t:{ emoji:'📖', name:{en:'Teacher',km:'គ្រូបង្រៀន'}, short:{en:'The explainer',km:'អ្នកពន្យល់'},
    is:{en:'You love God’s Word and you love to help others understand it. You explain clearly, step by step, and you help people live by what they learn.',
        km:'អ្នកស្រឡាញ់ព្រះបន្ទូល ហើយអ្នកចូលចិត្តជួយអ្នកដទៃឲ្យយល់ព្រះបន្ទូល។ អ្នកពន្យល់យ៉ាងច្បាស់ មួយជំហានម្តងៗ ហើយអ្នកជួយមនុស្សឲ្យរស់នៅតាមអ្វីដែលពួកគេរៀន។'},
    gives:{en:'Understanding, sound teaching, and people who can feed themselves from the Bible.',
        km:'ការយល់ដឹង ការបង្រៀនត្រឹមត្រូវ និងមនុស្សដែលអាចចិញ្ចឹមខ្លួនឯងពីព្រះគម្ពីរ។'},
    watch:{en:'Knowing more than you live, and making faith only about ideas.',
        km:'ការដឹងច្រើនជាងអ្វីដែលអ្នករស់នៅ និងការធ្វើឲ្យជំនឿគ្រាន់តែជាគំនិត។'} }
};
var APEST_ORDER=['a','p','e','s','t'];
/* The statements, in the order the server scores them (api.js APEST_ITEMS — each one's gift). */
var APEST_QS=[
  ['a',{en:'I love starting something new where nothing exists yet.',km:'ខ្ញុំចូលចិត្តចាប់ផ្តើមរឿងថ្មីមួយ នៅកន្លែងដែលមិនទាន់មានអ្វីសោះ។'}],
  ['p',{en:'I notice quickly when something in a group is not right with God or with each other.',km:'ខ្ញុំកត់សម្គាល់ឃើញភ្លាមៗ ពេលមានអ្វីមួយក្នុងក្រុមមិនត្រឹមត្រូវជាមួយព្រះ ឬជាមួយគ្នាទៅវិញទៅមក។'}],
  ['e',{en:'I find it easy to talk about Jesus with people who don’t know him.',km:'ខ្ញុំងាយនឹងនិយាយអំពីព្រះយេស៊ូវ ជាមួយមនុស្សដែលមិនស្គាល់ទ្រង់។'}],
  ['s',{en:'People often come to me when they are hurting.',km:'មនុស្សច្រើនតែមករកខ្ញុំ ពេលពួកគេឈឺចាប់។'}],
  ['t',{en:'I enjoy studying a subject until I can explain it clearly.',km:'ខ្ញុំចូលចិត្តសិក្សាប្រធានបទមួយ រហូតដល់ខ្ញុំអាចពន្យល់វាបានច្បាស់។'}],
  ['p',{en:'I often sense what God is saying to a person or a group.',km:'ខ្ញុំច្រើនតែដឹងក្នុងចិត្តថា ព្រះកំពុងមានបន្ទូលអ្វីទៅកាន់មនុស្សម្នាក់ ឬក្រុមមួយ។'}],
  ['a',{en:'I keep thinking about where the team should be in a few years.',km:'ខ្ញុំតែងតែគិតអំពីកន្លែងដែលក្រុមគួរតែទៅដល់ ក្នុងរយៈពេលពីរបីឆ្នាំខាងមុខ។'}],
  ['t',{en:'When someone is confused, I want to help them understand step by step.',km:'ពេលនរណាម្នាក់ច្រឡំ ខ្ញុំចង់ជួយពួកគេឲ្យយល់ មួយជំហានម្តងៗ។'}],
  ['e',{en:'I get excited when someone new comes to faith.',km:'ខ្ញុំរំភើបចិត្ត ពេលមានមនុស្សថ្មីមកជឿព្រះ។'}],
  ['s',{en:'I notice when someone on the team is left out or quiet.',km:'ខ្ញុំកត់សម្គាល់ឃើញ ពេលមាននរណាម្នាក់ក្នុងក្រុមត្រូវគេទុកចោល ឬស្ងៀមស្ងាត់។'}],
  ['e',{en:'I make friends easily with people outside the church.',km:'ខ្ញុំងាយរាប់អានមិត្តភក្តិ ជាមួយមនុស្សនៅក្រៅក្រុមជំនុំ។'}],
  ['s',{en:'I would rather care for a few people well than lead a big crowd.',km:'ខ្ញុំចូលចិត្តថែទាំមនុស្សពីរបីនាក់ឲ្យបានល្អ ជាជាងដឹកនាំហ្វូងមនុស្សធំ។'}],
  ['a',{en:'I am happy to take risks to reach a new place or people group.',km:'ខ្ញុំសុខចិត្តប្រថុយ ដើម្បីទៅដល់កន្លែងថ្មី ឬក្រុមមនុស្សថ្មី។'}],
  ['p',{en:'I am willing to say a hard truth, even when it is not welcome.',km:'ខ្ញុំសុខចិត្តនិយាយសេចក្តីពិតដែលពិបាកស្តាប់ ទោះបីគេមិនចង់ឮក៏ដោយ។'}],
  ['t',{en:'I check whether what is taught matches the Bible.',km:'ខ្ញុំពិនិត្យមើលថា តើអ្វីដែលគេបង្រៀនស្របនឹងព្រះគម្ពីរឬទេ។'}],
  ['s',{en:'I stay with people through a hard season, even when it is slow.',km:'ខ្ញុំនៅជាមួយមនុស្សក្នុងរដូវកាលដ៏លំបាក ទោះបីវាយឺតក៏ដោយ។'}],
  ['t',{en:'I like to prepare lessons, notes or studies that others can use.',km:'ខ្ញុំចូលចិត្តរៀបចំមេរៀន កំណត់ត្រា ឬការសិក្សា ដែលអ្នកដទៃអាចប្រើបាន។'}],
  ['p',{en:'I care a lot that our worship and our lives are real, not just for show.',km:'ខ្ញុំយកចិត្តទុកដាក់ខ្លាំងថា ការថ្វាយបង្គំ និងជីវិតរបស់យើងគឺពិតប្រាកដ មិនមែនគ្រាន់តែសម្រាប់បង្ហាញទេ។'}],
  ['a',{en:'I like building teams and systems so the work can grow without me.',km:'ខ្ញុំចូលចិត្តកសាងក្រុម និងប្រព័ន្ធ ដើម្បីឲ្យការងារអាចរីកចម្រើន ទោះបីគ្មានខ្ញុំក៏ដោយ។'}],
  ['e',{en:'I look for ways to bring people who don’t know God to what we do.',km:'ខ្ញុំរកវិធីនាំមនុស្សដែលមិនស្គាល់ព្រះ ឲ្យមកចូលរួមក្នុងអ្វីដែលយើងធ្វើ។'}],
  ['t',{en:'I enjoy helping people learn to read and use the Bible for themselves.',km:'ខ្ញុំចូលចិត្តជួយមនុស្សឲ្យរៀនអាន និងប្រើព្រះគម្ពីរដោយខ្លួនឯង។'}],
  ['e',{en:'I tell people what God has done in my life, even people I have just met.',km:'ខ្ញុំប្រាប់មនុស្សអំពីអ្វីដែលព្រះបានធ្វើក្នុងជីវិតខ្ញុំ សូម្បីតែមនុស្សដែលខ្ញុំទើបតែជួប។'}],
  ['s',{en:'I make sure the people around me feel they belong.',km:'ខ្ញុំធ្វើឲ្យប្រាកដថា មនុស្សនៅជុំវិញខ្ញុំមានអារម្មណ៍ថា ពួកគេជាផ្នែកមួយនៃក្រុម។'}],
  ['p',{en:'I spend long times in prayer, listening for God’s direction.',km:'ខ្ញុំចំណាយពេលយូរក្នុងការអធិស្ឋាន ដើម្បីស្តាប់ការដឹកនាំរបស់ព្រះ។'}],
  ['a',{en:'I get restless when things stay the same for too long.',km:'ខ្ញុំអន្ទះសា ពេលអ្វីៗនៅដដែលយូរពេក។'}],
  ['a',{en:'I can see how different ministries could work together toward one goal.',km:'ខ្ញុំអាចមើលឃើញថា កិច្ចការបម្រើផ្សេងៗអាចធ្វើការរួមគ្នា ឆ្ពោះទៅគោលដៅតែមួយ។'}],
  ['p',{en:'I speak up when we drift from what God has called us to do.',km:'ខ្ញុំនិយាយឡើង ពេលយើងរសាត់ចេញពីអ្វីដែលព្រះបានត្រាស់ហៅយើងឲ្យធ្វើ។'}],
  ['e',{en:'I often think about people who have never heard the good news.',km:'ខ្ញុំច្រើនតែគិតអំពីមនុស្សដែលមិនដែលបានឮដំណឹងល្អ។'}],
  ['s',{en:'I enjoy having people in my home, sharing meals and making them feel welcome.',km:'ខ្ញុំចូលចិត្តទទួលមនុស្សមកផ្ទះ ហូបបាយជាមួយគ្នា និងធ្វើឲ្យពួកគេមានអារម្មណ៍ថាត្រូវគេស្វាគមន៍។'}],
  ['t',{en:'I like to explain the why behind what we believe and do.',km:'ខ្ញុំចូលចិត្តពន្យល់ពីមូលហេតុនៅពីក្រោយអ្វីដែលយើងជឿ និងធ្វើ។'}]
];
var APEST_SCALE=[[1,{en:'Not like me',km:'មិនដូចខ្ញុំ'}],[2,{en:'A little',km:'បន្តិច'}],[3,{en:'Sometimes',km:'ពេលខ្លះ'}],[4,{en:'Mostly',km:'ភាគច្រើន'}],[5,{en:'Very like me',km:'ដូចខ្ញុំណាស់'}]];
var APEST_DRAFT='gp-apest-draft';
function myApest_(){ return (S.profile && S.profile.apest) || null; }
function apestName_(g){ var x=APEST_GIFTS[g]; return x ? x.emoji+' '+lx_(x.name) : ''; }

/* ---------------- Energy at work (Dec 2026, Uriah: "create a free Working Genius equivalent") ----------------
   Six kinds of work every ministry needs, and which ones give a person energy and which drain them. YWAM GP's own:
   the names, statements and descriptions are ours, and nothing of the Working Genius® assessment is copied. 30
   statements, 1–5, scored on the server (saveMyWEnergy, api.js WE_ITEMS — the test checks the page's order matches).
   Results: the first two give energy, the middle two you can do, the last two drain. The Jobs page uses them for fit. */
var WE_KINDS={
  dream:{ emoji:'💡', name:{en:'Dream',km:'ស្រមៃ'}, short:{en:'Imagining what could be',km:'ស្រមៃពីអ្វីដែលអាចកើតមាន'},
    is:{en:'You come alive imagining how things could be better. You ask “why?” and “what if?”, and new ideas come easily.',km:'អ្នកមានកម្លាំងចិត្ត ពេលស្រមៃថា អ្វីៗអាចប្រសើរជាងនេះ។ អ្នកសួរថា «ហេតុអ្វី?» និង «ចុះបើ?» ហើយគំនិតថ្មីៗកើតឡើងយ៉ាងងាយ។'},
    drain:{en:'Ask a dreamer on your team for ideas instead of forcing them.',km:'សុំគំនិតពីអ្នកស្រមៃនៅក្នុងក្រុមរបស់អ្នក ជាជាងបង្ខំខ្លួនឯង។'} },
  plan:{ emoji:'🗺️', name:{en:'Plan',km:'រៀបផែនការ'}, short:{en:'Turning ideas into steps',km:'បំប្លែងគំនិតទៅជាជំហាន'},
    is:{en:'You love turning a good idea into a real plan — the steps, the people, the times and the money — so it can actually happen.',km:'អ្នកចូលចិត្តបំប្លែងគំនិតល្អមួយ ទៅជាផែនការពិតប្រាកដ — ជំហាន មនុស្ស ពេលវេលា និងលុយ — ដើម្បីឲ្យវាអាចកើតឡើងមែន។'},
    drain:{en:'Partner with a planner, and ask them to map out the steps with you.',km:'ធ្វើការជាមួយអ្នករៀបផែនការ ហើយសុំឲ្យគាត់ជួយគូសជំហានជាមួយអ្នក។'} },
  weigh:{ emoji:'⚖️', name:{en:'Weigh',km:'ថ្លឹងថ្លែង'}, short:{en:'Testing what will work',km:'សាកល្បងមើលអ្វីដែលនឹងដំណើរការ'},
    is:{en:'You sense whether an idea will work, and help the team choose well through honest feedback, listening and prayer.',km:'អ្នកដឹងថា តើគំនិតមួយនឹងដំណើរការឬអត់ ហើយជួយក្រុមឲ្យជ្រើសរើសបានល្អ តាមរយៈមតិស្មោះត្រង់ ការស្តាប់ និងការអធិស្ឋាន។'},
    drain:{en:'Ask someone you trust to look over an idea before you commit to it.',km:'សុំឲ្យអ្នកដែលអ្នកទុកចិត្ត ពិនិត្យមើលគំនិតមួយ មុនពេលអ្នកសម្រេចធ្វើវា។'} },
  rally:{ emoji:'📣', name:{en:'Rally',km:'ជំរុញមនុស្ស'}, short:{en:'Getting people moving',km:'ធ្វើឲ្យមនុស្សចាប់ផ្តើមធ្វើ'},
    is:{en:'You light a fire in people. You invite, inspire and get a group moving, and you lift them up when they lose heart.',km:'អ្នកដុតភ្លើងក្នុងចិត្តមនុស្ស។ អ្នកអញ្ជើញ បំផុសគំនិត និងធ្វើឲ្យក្រុមចាប់ផ្តើមធ្វើ ហើយអ្នកលើកទឹកចិត្តពួកគេពេលពួកគេបាក់ទឹកចិត្ត។'},
    drain:{en:'Let someone who loves it do the inviting, and you bring the substance.',km:'ទុកឲ្យអ្នកដែលចូលចិត្តវាធ្វើការអញ្ជើញ ហើយអ្នកនាំខ្លឹមសារមក។'} },
  help:{ emoji:'🤝', name:{en:'Help',km:'ជួយ'}, short:{en:'Supporting others',km:'គាំទ្រអ្នកដទៃ'},
    is:{en:'You love helping other people’s work succeed. You notice what is needed, say yes when asked, and serve in practical ways.',km:'អ្នកចូលចិត្តជួយឲ្យការងាររបស់អ្នកដទៃទទួលបានជោគជ័យ។ អ្នកកត់សម្គាល់ឃើញអ្វីដែលត្រូវការ ឆ្លើយថាបាទ/ចាស ពេលគេសុំ ហើយបម្រើតាមរបៀបជាក់ស្តែង។'},
    drain:{en:'Say clearly what you can take on, and don’t feel guilty passing the rest on.',km:'និយាយឲ្យច្បាស់ពីអ្វីដែលអ្នកអាចទទួលធ្វើបាន ហើយកុំមានអារម្មណ៍ខុស ពេលប្រគល់អ្វីដែលនៅសល់ទៅអ្នកផ្សេង។'} },
  finish:{ emoji:'✅', name:{en:'Finish',km:'បញ្ចប់'}, short:{en:'Getting it done',km:'ធ្វើឲ្យរួចរាល់'},
    is:{en:'You carry work all the way to done — the details, the follow-up and the last part others leave behind.',km:'អ្នកនាំការងាររហូតដល់រួចរាល់ — លម្អិតតូចៗ ការតាមដាន និងផ្នែកចុងក្រោយដែលអ្នកដទៃទុកចោល។'},
    drain:{en:'Hand the last steps to a finisher, and set a check-in so nothing is dropped.',km:'ប្រគល់ជំហានចុងក្រោយទៅអ្នកដែលចូលចិត្តបញ្ចប់ ហើយកំណត់ពេលពិនិត្យ ដើម្បីកុំឲ្យភ្លេចអ្វី។'} }
};
var WE_ORDER=['dream','plan','weigh','rally','help','finish'];
/* The statements, in the order the server scores them (api.js WE_ITEMS — each one's kind). */
var WE_QS=[
  ['dream',{en:'I come alive when I get to imagine how things could be better.',km:'ខ្ញុំមានកម្លាំងចិត្ត ពេលខ្ញុំបានស្រមៃថា អ្វីៗអាចប្រសើរជាងនេះយ៉ាងដូចម្តេច។'}],
  ['plan',{en:'I enjoy turning a big idea into clear steps.',km:'ខ្ញុំចូលចិត្តបំប្លែងគំនិតធំ ទៅជាជំហានច្បាស់លាស់។'}],
  ['weigh',{en:'I enjoy testing an idea to see if it will really work.',km:'ខ្ញុំចូលចិត្តសាកល្បងគំនិតមួយ ដើម្បីមើលថាវាពិតជាដំណើរការឬអត់។'}],
  ['rally',{en:'I love getting people excited about something new.',km:'ខ្ញុំចូលចិត្តធ្វើឲ្យមនុស្សរំភើបចំពោះរឿងថ្មី។'}],
  ['help',{en:'I come alive when I can help someone else’s idea succeed.',km:'ខ្ញុំមានកម្លាំងចិត្ត ពេលខ្ញុំអាចជួយឲ្យគំនិតរបស់អ្នកដទៃទទួលបានជោគជ័យ។'}],
  ['finish',{en:'I love ticking the last item off the list.',km:'ខ្ញុំចូលចិត្តគូសធីកកិច្ចការចុងក្រោយក្នុងបញ្ជី។'}],
  ['rally',{en:'I enjoy standing up front and getting a group moving.',km:'ខ្ញុំចូលចិត្តឈរនៅខាងមុខ ហើយធ្វើឲ្យក្រុមចាប់ផ្តើមធ្វើសកម្មភាព។'}],
  ['finish',{en:'I keep going until a job is fully done, even when it gets boring.',km:'ខ្ញុំបន្តធ្វើរហូតដល់ការងាររួចរាល់ទាំងស្រុង ទោះបីវាគួរឲ្យធុញក៏ដោយ។'}],
  ['dream',{en:'I love a blank page and a brand-new idea.',km:'ខ្ញុំចូលចិត្តក្រដាសទទេ និងគំនិតថ្មីស្រឡាង។'}],
  ['help',{en:'I like being asked, “Can you give me a hand?”',km:'ខ្ញុំចូលចិត្តពេលគេសួរថា «អាចជួយខ្ញុំបន្តិចបានទេ?»'}],
  ['plan',{en:'Working out who does what, and by when, gives me energy.',km:'ការរៀបចំថា នរណាធ្វើអ្វី និងត្រូវរួចពេលណា ផ្តល់កម្លាំងដល់ខ្ញុំ។'}],
  ['weigh',{en:'People ask me for honest feedback, and I like giving it.',km:'មនុស្សសុំមតិស្មោះត្រង់ពីខ្ញុំ ហើយខ្ញុំចូលចិត្តផ្តល់វា។'}],
  ['help',{en:'I notice what someone needs and I want to meet it.',km:'ខ្ញុំកត់សម្គាល់ឃើញអ្វីដែលនរណាម្នាក់ត្រូវការ ហើយខ្ញុំចង់ជួយបំពេញវា។'}],
  ['weigh',{en:'I often sense early whether something will go well or badly.',km:'ខ្ញុំច្រើនតែដឹងមុន ថាអ្វីមួយនឹងទៅបានល្អ ឬអាក្រក់។'}],
  ['finish',{en:'I enjoy the details that make work excellent.',km:'ខ្ញុំចូលចិត្តលម្អិតតូចៗ ដែលធ្វើឲ្យការងារល្អឥតខ្ចោះ។'}],
  ['plan',{en:'I like making a timetable, a budget or a checklist.',km:'ខ្ញុំចូលចិត្តធ្វើកាលវិភាគ ថវិកា ឬបញ្ជីត្រួតពិនិត្យ។'}],
  ['rally',{en:'Inviting people to join in gives me energy.',km:'ការអញ្ជើញមនុស្សឲ្យមកចូលរួម ផ្តល់កម្លាំងដល់ខ្ញុំ។'}],
  ['dream',{en:'I enjoy asking “what if…?” and “why do we do it this way?”',km:'ខ្ញុំចូលចិត្តសួរថា «ចុះបើ…?» និង «ហេតុអ្វីបានជាយើងធ្វើបែបនេះ?»'}],
  ['plan',{en:'I enjoy thinking ahead about what we will need.',km:'ខ្ញុំចូលចិត្តគិតទុកជាមុនអំពីអ្វីដែលយើងនឹងត្រូវការ។'}],
  ['dream',{en:'Sharing ideas freely with others gives me energy.',km:'ការបញ្ចេញគំនិតដោយសេរីជាមួយអ្នកដទៃ ផ្តល់កម្លាំងដល់ខ្ញុំ។'}],
  ['rally',{en:'When a team loses heart, I want to lift them up and push on.',km:'ពេលក្រុមបាក់ទឹកចិត្ត ខ្ញុំចង់លើកទឹកចិត្តពួកគេ ហើយបន្តទៅមុខ។'}],
  ['finish',{en:'It bothers me to leave something half-finished.',km:'ខ្ញុំមិនស្រួលចិត្ត ពេលទុករឿងអ្វីមួយធ្វើបានតែពាក់កណ្តាល។'}],
  ['weigh',{en:'I enjoy listening to many views and helping choose the best way.',km:'ខ្ញុំចូលចិត្តស្តាប់យោបល់ច្រើន ហើយជួយជ្រើសរើសផ្លូវល្អបំផុត។'}],
  ['help',{en:'I would rather support the team than be the one in front.',km:'ខ្ញុំចូលចិត្តគាំទ្រក្រុម ជាជាងធ្វើជាអ្នកនៅខាងមុខ។'}],
  ['weigh',{en:'I like to pray and think something through before we decide.',km:'ខ្ញុំចូលចិត្តអធិស្ឋាន និងគិតឲ្យល្អិតល្អន់ មុនពេលយើងសម្រេចចិត្ត។'}],
  ['help',{en:'Serving people in practical ways gives me energy.',km:'ការបម្រើមនុស្សតាមរបៀបជាក់ស្តែង ផ្តល់កម្លាំងដល់ខ្ញុំ។'}],
  ['plan',{en:'I feel good when a messy situation has a clear plan.',km:'ខ្ញុំមានអារម្មណ៍ល្អ ពេលស្ថានភាពរញ៉េរញ៉ៃមានផែនការច្បាស់លាស់។'}],
  ['dream',{en:'I get bored when nothing new is being tried.',km:'ខ្ញុំធុញទ្រាន់ ពេលគ្មានអ្វីថ្មីត្រូវបានសាកល្បង។'}],
  ['finish',{en:'I like following up to make sure what we decided really happened.',km:'ខ្ញុំចូលចិត្តតាមដាន ដើម្បីប្រាកដថា អ្វីដែលយើងសម្រេចពិតជាបានកើតឡើង។'}],
  ['rally',{en:'I enjoy speaking about a vision until others want to join.',km:'ខ្ញុំចូលចិត្តនិយាយអំពីចក្ខុវិស័យ រហូតដល់អ្នកដទៃចង់ចូលរួម។'}]
];
var WE_DRAFT='gp-we-draft';
function myWE_(){ return (S.profile && S.profile.wenergy) || null; }
function weName_(k){ var x=WE_KINDS[k]; return x ? x.emoji+' '+lx_(x.name) : ''; }

/* ---------------- Enneagram (Dec 2026, Uriah: "add enneagram test to the app") ----------------
   Nine ways people see the world. YWAM GP's own: the nine names, the 45 statements (five a type, never two of a type in a
   row) and the descriptions are ours — nothing of the RHETI® or any published Enneagram test or book is copied. 1–5, scored
   on the server (saveMyEnnea, api.js ENNEA_ITEMS — the test checks the page's order matches). Results: the type that scored
   highest, its wing (the stronger neighbour), all nine as bars, and the next two to read. */
var ENNEA_TYPES={
  1:{ emoji:'🛠️', name:{en:'Improver',km:'អ្នកកែលម្អ'}, short:{en:'Wants things to be right and good',km:'ចង់ឲ្យអ្វីៗត្រឹមត្រូវ និងល្អ'},
    is:{en:'You see how things could be better and you work hard to make them right. You care about doing what is good and fair, and you keep your word.',km:'អ្នកមើលឃើញថាអ្វីៗអាចប្រសើរជាងនេះ ហើយអ្នកខំប្រឹងធ្វើឲ្យវាត្រឹមត្រូវ។ អ្នកយកចិត្តទុកដាក់លើការធ្វើអ្វីដែលល្អ និងយុត្តិធម៌ ហើយអ្នករក្សាពាក្យសម្តី។'},
    best:{en:'Wise, fair and honest. You lift the standard for everyone, with patience and grace.',km:'មានប្រាជ្ញា យុត្តិធម៌ និងស្មោះត្រង់។ អ្នកលើកកម្ពស់ស្តង់ដារសម្រាប់មនុស្សគ្រប់គ្នា ដោយអត់ធ្មត់ និងព្រះគុណ។'},
    watch:{en:'Being hard on yourself and on others. Anger that you hold inside. Feeling that nothing is ever good enough.',km:'ការតឹងរ៉ឹងពេកចំពោះខ្លួនឯង និងអ្នកដទៃ។ កំហឹងដែលអ្នកទុកក្នុងចិត្ត។ អារម្មណ៍ថាគ្មានអ្វីល្អគ្រប់គ្រាន់។'},
    grow:{en:'Let “good enough” be enough this week. Rest and play without earning it first. God’s love for you is a gift, not a grade.',km:'សប្តាហ៍នេះ ទុកឲ្យ «ល្អគ្រប់គ្រាន់» គឺគ្រប់គ្រាន់។ សម្រាក និងលេងដោយមិនចាំបាច់ធ្វើអ្វីមួយឲ្យសមនឹងទទួលជាមុន។ សេចក្តីស្រឡាញ់របស់ព្រះចំពោះអ្នកជាអំណោយ មិនមែនជាពិន្ទុទេ។'} },
  2:{ emoji:'💗', name:{en:'Carer',km:'អ្នកយកចិត្តទុកដាក់'}, short:{en:'Wants to love and be needed',km:'ចង់ស្រឡាញ់ និងចង់ឲ្យគេត្រូវការ'},
    is:{en:'You are warm and you notice people. You see what others need and you give your time and heart to meet it.',km:'អ្នកមានចិត្តកក់ក្តៅ ហើយយកចិត្តទុកដាក់លើមនុស្ស។ អ្នកមើលឃើញអ្វីដែលអ្នកដទៃត្រូវការ ហើយអ្នកផ្តល់ពេលវេលា និងចិត្តរបស់អ្នកដើម្បីជួយ។'},
    best:{en:'Generous and kind with no strings attached. People feel truly loved around you.',km:'មានចិត្តសប្បុរស និងសប្បុរសធម៌ដោយមិនរំពឹងអ្វីមកវិញ។ មនុស្សមានអារម្មណ៍ថាត្រូវបានស្រឡាញ់ពិតប្រាកដ ពេលនៅជិតអ្នក។'},
    watch:{en:'Giving in order to be loved. Not knowing your own needs. Feeling hurt when your help is not noticed.',km:'ការផ្តល់ឲ្យដើម្បីឲ្យគេស្រឡាញ់។ ការមិនដឹងពីតម្រូវការរបស់ខ្លួនឯង។ ការឈឺចិត្ត ពេលគេមិនឃើញជំនួយរបស់អ្នក។'},
    grow:{en:'Ask one person for help this week. Say what you need out loud. You are loved before you do anything for anyone.',km:'សប្តាហ៍នេះ សុំជំនួយពីមនុស្សម្នាក់។ និយាយចេញមកពីអ្វីដែលអ្នកត្រូវការ។ អ្នកត្រូវបានស្រឡាញ់ មុនពេលអ្នកធ្វើអ្វីឲ្យនរណាម្នាក់។'} },
  3:{ emoji:'🚀', name:{en:'Go-getter',km:'អ្នកសម្រេចគោលដៅ'}, short:{en:'Wants to succeed and be valued',km:'ចង់ជោគជ័យ និងចង់ឲ្យគេឲ្យតម្លៃ'},
    is:{en:'You set goals and reach them. You work hard, learn fast and help a team believe it can win.',km:'អ្នកដាក់គោលដៅ ហើយសម្រេចវា។ អ្នកធ្វើការខ្លាំង រៀនលឿន ហើយជួយក្រុមឲ្យជឿថាអាចឈ្នះបាន។'},
    best:{en:'Honest, hard-working and inspiring. You help others become their best.',km:'ស្មោះត្រង់ ឧស្សាហ៍ និងបំផុសគំនិត។ អ្នកជួយអ្នកដទៃឲ្យក្លាយជាមនុស្សល្អបំផុតរបស់ពួកគេ។'},
    watch:{en:'Thinking your worth is what you achieve. Caring too much how you look. Working without rest.',km:'ការគិតថាតម្លៃរបស់អ្នកគឺអ្វីដែលអ្នកសម្រេចបាន។ ការខ្វល់ពេកពីរបៀបដែលគេមើលអ្នក។ ការធ្វើការដោយគ្មានសម្រាក។'},
    grow:{en:'Tell someone about a time you failed. Take a real day of rest. You are valued for who you are, not for what you get done.',km:'ប្រាប់នរណាម្នាក់អំពីពេលដែលអ្នកបរាជ័យ។ យកថ្ងៃសម្រាកពិតប្រាកដមួយថ្ងៃ។ អ្នកមានតម្លៃដោយសារអ្នកជានរណា មិនមែនដោយសារអ្វីដែលអ្នកធ្វើបានទេ។'} },
  4:{ emoji:'🎨', name:{en:'Original',km:'អ្នកមានលក្ខណៈពិសេស'}, short:{en:'Wants to be truly themselves',km:'ចង់ធ្វើជាខ្លួនឯងពិតប្រាកដ'},
    is:{en:'You feel deeply and you see beauty and meaning that others miss. You want to be real, and you help others be real too.',km:'អ្នកមានអារម្មណ៍ជ្រាលជ្រៅ ហើយមើលឃើញសម្រស់ និងអត្ថន័យដែលអ្នកដទៃមើលរំលង។ អ្នកចង់រស់នៅដោយពិតត្រង់ ហើយជួយអ្នកដទៃឲ្យពិតត្រង់ដែរ។'},
    best:{en:'Creative, honest and tender. You can sit with people in their pain without running away.',km:'ច្នៃប្រឌិត ស្មោះត្រង់ និងទន់ភ្លន់។ អ្នកអាចនៅជាមួយមនុស្សក្នុងការឈឺចាប់របស់គេ ដោយមិនរត់គេច។'},
    watch:{en:'Feeling that something is missing in you. Comparing yourself with others. Being carried away by your moods.',km:'អារម្មណ៍ថាមានអ្វីមួយខ្វះក្នុងខ្លួនអ្នក។ ការប្រៀបធៀបខ្លួនជាមួយអ្នកដទៃ។ ការបណ្តោយឲ្យអារម្មណ៍នាំអ្នកទៅ។'},
    grow:{en:'Each day, thank God for three ordinary things. Do the next small task even when you don’t feel like it. Nothing is missing: you are already whole in Him.',km:'រៀងរាល់ថ្ងៃ អរព្រះគុណព្រះសម្រាប់រឿងធម្មតាបីយ៉ាង។ ធ្វើកិច្ចការតូចបន្ទាប់ ទោះបីអ្នកមិនមានអារម្មណ៍ចង់ធ្វើក៏ដោយ។ គ្មានអ្វីខ្វះទេ៖ អ្នកពេញលេញរួចហើយក្នុងទ្រង់។'} },
  5:{ emoji:'🔎', name:{en:'Thinker',km:'អ្នកគិត'}, short:{en:'Wants to understand and be able',km:'ចង់យល់ និងចង់មានសមត្ថភាព'},
    is:{en:'You watch, read and think until you understand. You are calm, careful with words, and you see what others have not thought about.',km:'អ្នកមើល អាន និងគិត រហូតដល់អ្នកយល់។ អ្នកស្ងប់ស្ងាត់ ប្រុងប្រយ័ត្នក្នុងការនិយាយ ហើយមើលឃើញអ្វីដែលអ្នកដទៃមិនបានគិតដល់។'},
    best:{en:'Wise, clear and generous with what you know. You bring light to hard questions.',km:'មានប្រាជ្ញា ច្បាស់លាស់ និងចែករំលែកអ្វីដែលអ្នកដឹងដោយសប្បុរស។ អ្នកនាំពន្លឺដល់សំណួរពិបាកៗ។'},
    watch:{en:'Pulling away from people. Holding on to your time and energy. Thinking instead of doing.',km:'ការដកខ្លួនចេញពីមនុស្ស។ ការរក្សាពេលវេលា និងកម្លាំងទុកសម្រាប់តែខ្លួនឯង។ ការគិតជំនួសឲ្យការធ្វើ។'},
    grow:{en:'Share one thought before it feels finished. Stay ten minutes longer with people. God gives enough strength for each day.',km:'ចែករំលែកគំនិតមួយ មុនពេលវាហាក់ដូចជាពេញលេញ។ នៅជាមួយមនុស្សឲ្យបានយូរជាងនេះដប់នាទី។ ព្រះប្រទានកម្លាំងគ្រប់គ្រាន់សម្រាប់ថ្ងៃនីមួយៗ។'} },
  6:{ emoji:'🛡️', name:{en:'Guardian',km:'អ្នកថែរក្សា'}, short:{en:'Wants to be safe and to belong',km:'ចង់មានសុវត្ថិភាព និងចង់មានកន្លែងរបស់ខ្លួន'},
    is:{en:'You are loyal and you think ahead. You see the risks, ask the hard questions and keep your people safe.',km:'អ្នកស្មោះត្រង់ ហើយគិតទុកជាមុន។ អ្នកមើលឃើញហានិភ័យ សួរសំណួរពិបាកៗ ហើយថែរក្សាមនុស្សរបស់អ្នកឲ្យមានសុវត្ថិភាព។'},
    best:{en:'Brave, faithful and steady. A team can lean on you when things are hard.',km:'ក្លាហាន ស្មោះត្រង់ និងនឹងនរ។ ក្រុមអាចពឹងផ្អែកលើអ្នក ពេលមានការលំបាក។'},
    watch:{en:'Worry and expecting the worst. Doubting yourself and others. Waiting too long to decide.',km:'ការព្រួយបារម្ភ និងការរំពឹងថានឹងមានរឿងអាក្រក់បំផុត។ ការសង្ស័យខ្លួនឯង និងអ្នកដទៃ។ ការរង់ចាំយូរពេកមុននឹងសម្រេចចិត្ត។'},
    grow:{en:'Name the fear, pray about it, then take one small step. Trust your own judgment once this week. God is with you and will not leave.',km:'ប្រាប់ឈ្មោះការភ័យខ្លាចនោះ អធិស្ឋានអំពីវា រួចដើរមួយជំហានតូច។ សប្តាហ៍នេះ ទុកចិត្តលើការវិនិច្ឆ័យរបស់ខ្លួនឯងម្តង។ ព្រះគង់ជាមួយអ្នក ហើយនឹងមិនចាកចេញឡើយ។'} },
  7:{ emoji:'🎈', name:{en:'Adventurer',km:'អ្នកផ្សងព្រេង'}, short:{en:'Wants to be free and happy',km:'ចង់មានសេរីភាព និងសប្បាយចិត្ត'},
    is:{en:'You are full of ideas, joy and energy. You see what is possible and you bring fun and hope wherever you go.',km:'អ្នកពោរពេញដោយគំនិត អំណរ និងកម្លាំង។ អ្នកមើលឃើញអ្វីដែលអាចទៅរួច ហើយនាំភាពសប្បាយ និងក្តីសង្ឃឹមទៅគ្រប់ទីកន្លែង។'},
    best:{en:'Joyful, grateful and present. You help people believe that good things are ahead.',km:'រីករាយ ដឹងគុណ និងនៅជាមួយពេលបច្ចុប្បន្ន។ អ្នកជួយមនុស្សឲ្យជឿថា មានរឿងល្អៗនៅខាងមុខ។'},
    watch:{en:'Running from pain and from boring work. Starting much and finishing little. Always wanting more.',km:'ការរត់គេចពីការឈឺចាប់ និងការងារគួរឲ្យធុញ។ ការចាប់ផ្តើមច្រើន តែបញ្ចប់តិច។ ការចង់បានច្រើនជាងនេះជានិច្ច។'},
    grow:{en:'Finish one thing before you start the next. When something hurts, stay with it and tell God. Joy is deeper than fun.',km:'បញ្ចប់រឿងមួយ មុនពេលចាប់ផ្តើមរឿងបន្ទាប់។ ពេលមានអ្វីឈឺចាប់ នៅជាមួយវា ហើយទូលព្រះ។ អំណរជ្រៅជាងភាពសប្បាយ។'} },
  8:{ emoji:'🦁', name:{en:'Defender',km:'អ្នកការពារ'}, short:{en:'Wants to be strong and to protect',km:'ចង់រឹងមាំ និងចង់ការពារ'},
    is:{en:'You are strong, direct and brave. You take charge, say the truth and stand between the weak and whatever would hurt them.',km:'អ្នករឹងមាំ និយាយត្រង់ និងក្លាហាន។ អ្នកដឹកនាំ និយាយការពិត ហើយឈរការពារមនុស្សទន់ខ្សោយពីអ្វីដែលអាចធ្វើបាបគេ។'},
    best:{en:'Strong and gentle together. You use your strength to lift others up.',km:'រឹងមាំ និងទន់ភ្លន់ក្នុងពេលតែមួយ។ អ្នកប្រើកម្លាំងរបស់អ្នកដើម្បីលើកអ្នកដទៃឡើង។'},
    watch:{en:'Pushing too hard. Needing to control. Hiding when you are hurt or weak.',km:'ការជំរុញខ្លាំងពេក។ ការចង់គ្រប់គ្រង។ ការលាក់បាំង ពេលអ្នកឈឺចាប់ ឬខ្សោយ។'},
    grow:{en:'Let someone you trust see where you are weak. Ask before you decide for others. God’s strength shows best in weakness.',km:'អនុញ្ញាតឲ្យអ្នកដែលអ្នកទុកចិត្ត ឃើញកន្លែងដែលអ្នកខ្សោយ។ សួរជាមុន មុនពេលសម្រេចជំនួសអ្នកដទៃ។ ព្រះចេស្តារបស់ព្រះបង្ហាញច្បាស់បំផុតក្នុងភាពទន់ខ្សោយ។'} },
  9:{ emoji:'🌉', name:{en:'Bridge-builder',km:'អ្នកសាងស្ពាន'}, short:{en:'Wants peace inside and around them',km:'ចង់បានសន្តិភាពក្នុងចិត្ត និងជុំវិញខ្លួន'},
    is:{en:'You are calm and easy to be with. You see every side, bring people together and make room for everyone.',km:'អ្នកស្ងប់ស្ងាត់ ហើយងាយនៅជាមួយ។ អ្នកមើលឃើញគ្រប់ជ្រុង នាំមនុស្សមកជួបជុំគ្នា ហើយផ្តល់កន្លែងសម្រាប់មនុស្សគ្រប់គ្នា។'},
    best:{en:'Steady, accepting and wise. You make real peace, not only quiet.',km:'នឹងនរ ចេះទទួលយក និងមានប្រាជ្ញា។ អ្នកបង្កើតសន្តិភាពពិតប្រាកដ មិនមែនត្រឹមតែភាពស្ងៀមស្ងាត់ទេ។'},
    watch:{en:'Avoiding conflict. Losing what you want in what others want. Putting off what matters.',km:'ការគេចពីជម្លោះ។ ការបាត់អ្វីដែលអ្នកចង់បាន ក្នុងអ្វីដែលអ្នកដទៃចង់បាន។ ការពន្យារពេលរឿងសំខាន់។'},
    grow:{en:'Say what you want, even in small things like where to eat. Do the most important thing first today. Your voice matters to God and to us.',km:'និយាយអ្វីដែលអ្នកចង់បាន សូម្បីតែរឿងតូចៗដូចជាទៅញ៉ាំនៅណា។ ថ្ងៃនេះ ធ្វើរឿងសំខាន់បំផុតមុនគេ។ សំឡេងរបស់អ្នកសំខាន់ចំពោះព្រះ និងចំពោះយើង។'} }
};
/* The statements, in the order the server scores them (api.js ENNEA_ITEMS — each one's type). */
var ENNEA_QS=[
  [1,{en:'I notice quickly when something is not done the right way.',km:'ខ្ញុំកត់សម្គាល់ឃើញភ្លាម ពេលអ្វីមួយមិនត្រូវបានធ្វើត្រឹមត្រូវ។'}],
  [2,{en:'I often know what someone needs before they say it.',km:'ខ្ញុំច្រើនតែដឹងថានរណាម្នាក់ត្រូវការអ្វី មុនពេលគេនិយាយ។'}],
  [3,{en:'I feel best about myself when I reach a goal.',km:'ខ្ញុំមានអារម្មណ៍ល្អបំផុតចំពោះខ្លួនឯង ពេលខ្ញុំសម្រេចគោលដៅ។'}],
  [4,{en:'I often feel that I am different from other people.',km:'ខ្ញុំច្រើនតែមានអារម្មណ៍ថា ខ្ញុំខុសពីមនុស្សដទៃ។'}],
  [5,{en:'I need a lot of time alone to think and get my strength back.',km:'ខ្ញុំត្រូវការពេលនៅម្នាក់ឯងច្រើន ដើម្បីគិត និងយកកម្លាំងមកវិញ។'}],
  [6,{en:'I often think ahead about what could go wrong.',km:'ខ្ញុំច្រើនតែគិតទុកជាមុន អំពីអ្វីដែលអាចខុស។'}],
  [7,{en:'I am always looking forward to the next fun or exciting thing.',km:'ខ្ញុំតែងតែទន្ទឹងរង់ចាំរឿងសប្បាយ ឬរំភើបបន្ទាប់។'}],
  [8,{en:'I say what I think directly, even if people don’t like it.',km:'ខ្ញុំនិយាយអ្វីដែលខ្ញុំគិតដោយត្រង់ៗ ទោះបីគេមិនចូលចិត្តក៏ដោយ។'}],
  [9,{en:'I like people to get along, and I will give way to keep the peace.',km:'ខ្ញុំចូលចិត្តឲ្យមនុស្សចុះសម្រុងគ្នា ហើយខ្ញុំសុខចិត្តបន្ទន់ខ្លួនដើម្បីរក្សាសន្តិភាព។'}],
  [4,{en:'My feelings go deep, and I stay with them for a long time.',km:'អារម្មណ៍របស់ខ្ញុំជ្រាលជ្រៅ ហើយខ្ញុំនៅជាមួយវាយូរ។'}],
  [7,{en:'I like to keep many options open and not be tied down.',km:'ខ្ញុំចូលចិត្តមានជម្រើសច្រើន ហើយមិនចង់ជាប់ចំណង។'}],
  [1,{en:'I hold myself to a high standard, and it is hard to let small mistakes go.',km:'ខ្ញុំដាក់ស្តង់ដារខ្ពស់សម្រាប់ខ្លួនឯង ហើយពិបាកបណ្តោយកំហុសតូចៗឲ្យកន្លងទៅ។'}],
  [8,{en:'I stand up for people who are being treated unfairly.',km:'ខ្ញុំក្រោកឈរការពារមនុស្សដែលត្រូវគេធ្វើមិនយុត្តិធម៌។'}],
  [2,{en:'I feel most loved when people need me.',km:'ខ្ញុំមានអារម្មណ៍ថាគេស្រឡាញ់ខ្ញុំបំផុត ពេលមនុស្សត្រូវការខ្ញុំ។'}],
  [5,{en:'I like to understand something well before I speak or act.',km:'ខ្ញុំចូលចិត្តយល់រឿងអ្វីមួយឲ្យបានច្បាស់ មុនពេលខ្ញុំនិយាយ ឬធ្វើ។'}],
  [9,{en:'I can see every side of an argument, so choosing one is hard.',km:'ខ្ញុំអាចមើលឃើញគ្រប់ជ្រុងនៃការជជែក ដូច្នេះការជ្រើសរើសមួយពិបាក។'}],
  [3,{en:'I care how other people see me, and I want to look successful.',km:'ខ្ញុំខ្វល់ពីរបៀបដែលអ្នកដទៃមើលខ្ញុំ ហើយខ្ញុំចង់មើលទៅជោគជ័យ។'}],
  [6,{en:'I am loyal to my people and my team, and I stay when it gets hard.',km:'ខ្ញុំស្មោះត្រង់ចំពោះមនុស្ស និងក្រុមរបស់ខ្ញុំ ហើយខ្ញុំនៅជាប់ ពេលមានការលំបាក។'}],
  [8,{en:'I like to be in charge, and I don’t like being controlled.',km:'ខ្ញុំចូលចិត្តជាអ្នកដឹកនាំ ហើយមិនចូលចិត្តឲ្យគេគ្រប់គ្រងខ្ញុំ។'}],
  [3,{en:'I can change how I come across to fit the people I am with.',km:'ខ្ញុំអាចប្តូររបៀបបង្ហាញខ្លួន ឲ្យសមនឹងមនុស្សដែលខ្ញុំនៅជាមួយ។'}],
  [6,{en:'It takes time before I fully trust someone, especially a leader.',km:'ត្រូវការពេលវេលា មុនពេលខ្ញុំទុកចិត្តនរណាម្នាក់ទាំងស្រុង ជាពិសេសអ្នកដឹកនាំ។'}],
  [9,{en:'I often go along with what others want and forget what I want.',km:'ខ្ញុំច្រើនតែធ្វើតាមអ្វីដែលអ្នកដទៃចង់បាន ហើយភ្លេចអ្វីដែលខ្ញុំចង់បាន។'}],
  [1,{en:'I feel responsible to fix what is wrong, even when nobody asked me.',km:'ខ្ញុំមានអារម្មណ៍ថាត្រូវទទួលខុសត្រូវកែអ្វីដែលខុស ទោះបីគ្មាននរណាសុំខ្ញុំក៏ដោយ។'}],
  [4,{en:'I want what I do to show who I really am.',km:'ខ្ញុំចង់ឲ្យអ្វីដែលខ្ញុំធ្វើ បង្ហាញថាខ្ញុំពិតជានរណា។'}],
  [2,{en:'It is easier for me to give help than to ask for it.',km:'សម្រាប់ខ្ញុំ ការជួយអ្នកដទៃងាយស្រួលជាងការសុំជំនួយ។'}],
  [7,{en:'When things get sad or heavy, I look for the bright side or something else to do.',km:'ពេលមានរឿងសោកសៅ ឬធ្ងន់ធ្ងរ ខ្ញុំរកមើលផ្នែកល្អ ឬរករឿងផ្សេងធ្វើ។'}],
  [5,{en:'I keep my thoughts and feelings to myself unless someone asks.',km:'ខ្ញុំរក្សាគំនិត និងអារម្មណ៍ទុកក្នុងចិត្ត លុះត្រាតែមានគេសួរ។'}],
  [2,{en:'I put my own needs aside to care for other people.',km:'ខ្ញុំទុកតម្រូវការរបស់ខ្លួនឯងមួយឡែក ដើម្បីមើលថែអ្នកដទៃ។'}],
  [9,{en:'I stay calm when others are upset, and people feel at ease with me.',km:'ខ្ញុំនៅស្ងប់ ពេលអ្នកដទៃមិនសប្បាយចិត្ត ហើយមនុស្សមានអារម្មណ៍ធូរស្រាលពេលនៅជាមួយខ្ញុំ។'}],
  [5,{en:'When people need a lot from me, I pull back.',km:'ពេលមនុស្សត្រូវការពីខ្ញុំច្រើន ខ្ញុំដកខ្លួនថយ។'}],
  [3,{en:'I stay busy, and resting without getting something done is hard for me.',km:'ខ្ញុំតែងតែរវល់ ហើយការសម្រាកដោយមិនបានធ្វើអ្វីឲ្យរួច ពិបាកសម្រាប់ខ្ញុំ។'}],
  [7,{en:'I start new things easily, but finishing them is harder.',km:'ខ្ញុំចាប់ផ្តើមរឿងថ្មីបានយ៉ាងងាយ តែការបញ្ចប់វាពិបាកជាង។'}],
  [1,{en:'A voice inside me often tells me how I could have done better.',km:'សំឡេងក្នុងចិត្តខ្ញុំ ច្រើនតែប្រាប់ថាខ្ញុំគួរតែធ្វើបានល្អជាងនេះ។'}],
  [6,{en:'I feel safer when I know the plan and what is expected of me.',km:'ខ្ញុំមានអារម្មណ៍សុវត្ថិភាពជាង ពេលខ្ញុំដឹងផែនការ និងអ្វីដែលគេរំពឹងពីខ្ញុំ។'}],
  [4,{en:'I notice what is missing in my life more than what I have.',km:'ខ្ញុំកត់សម្គាល់អ្វីដែលខ្វះក្នុងជីវិតខ្ញុំ ច្រើនជាងអ្វីដែលខ្ញុំមាន។'}],
  [8,{en:'I don’t easily show people when I am weak or hurt.',km:'ខ្ញុំមិនងាយបង្ហាញឲ្យគេឃើញ ពេលខ្ញុំខ្សោយ ឬឈឺចាប់។'}],
  [6,{en:'I ask a lot of questions before I say yes to something new.',km:'ខ្ញុំសួរសំណួរច្រើន មុនពេលខ្ញុំយល់ព្រមនឹងរឿងថ្មី។'}],
  [1,{en:'Doing what is right matters more to me than doing what is easy.',km:'ការធ្វើអ្វីដែលត្រឹមត្រូវ សំខាន់សម្រាប់ខ្ញុំជាងការធ្វើអ្វីដែលងាយស្រួល។'}],
  [9,{en:'I put off things that might cause conflict.',km:'ខ្ញុំពន្យារពេលរឿងដែលអាចបង្កជម្លោះ។'}],
  [7,{en:'I get bored when life becomes the same every day.',km:'ខ្ញុំធុញទ្រាន់ ពេលជីវិតដូចគ្នារាល់ថ្ងៃ។'}],
  [3,{en:'I like being known as someone who gets results.',km:'ខ្ញុំចូលចិត្តឲ្យគេស្គាល់ថា ជាមនុស្សដែលធ្វើការបានលទ្ធផល។'}],
  [8,{en:'When there is a problem, I face it head on rather than avoid it.',km:'ពេលមានបញ្ហា ខ្ញុំប្រឈមមុខនឹងវាដោយផ្ទាល់ ជាជាងគេចវេះ។'}],
  [5,{en:'I would rather watch and learn than be in the middle of things.',km:'ខ្ញុំចូលចិត្តមើល និងរៀន ជាជាងនៅកណ្តាលសកម្មភាព។'}],
  [2,{en:'I feel hurt when what I do for others is not noticed.',km:'ខ្ញុំឈឺចិត្ត ពេលអ្វីដែលខ្ញុំធ្វើសម្រាប់អ្នកដទៃមិនត្រូវបានគេឃើញ។'}],
  [4,{en:'Beauty and meaning matter a lot to me, and ordinary things can feel empty.',km:'សម្រស់ និងអត្ថន័យសំខាន់ណាស់សម្រាប់ខ្ញុំ ហើយរឿងធម្មតាអាចមានអារម្មណ៍ថាទទេ។'}]
];
var ENNEA_DRAFT='gp-ennea-draft';
function myEnnea_(){ return (S.profile && S.profile.ennea) || null; }
function enneaName_(k){ var x=ENNEA_TYPES[k]; return x ? x.emoji+' '+lx_(x.name) : ''; }
function enneaLine_(e){ return e && e.type ? gpT('Type {n}',{n:e.type})+' · '+enneaName_(e.type)+(e.wing ? ' · '+gpT('wing {n}',{n:e.wing}) : '') : ''; }

/* ---------------- the couple check-up ---------------- */
var MC_AREAS=[
  ['comm','💬',{en:'Talking and listening',km:'ការនិយាយ និងការស្តាប់'},{en:'When do you feel most heard by each other? When do you feel least heard?',km:'តើពេលណាដែលអ្នកមានអារម្មណ៍ថា គ្នាទៅវិញទៅមកស្តាប់អ្នកច្រើនបំផុត? ពេលណាតិចបំផុត?'}],
  ['conflict','🤝',{en:'Disagreements',km:'ការមិនយល់ស្របគ្នា'},{en:'Think of your last disagreement. What helped, and what made it worse?',km:'គិតអំពីការមិនយល់ស្របគ្នាចុងក្រោយរបស់អ្នក។ តើអ្វីបានជួយ ហើយអ្វីធ្វើឲ្យកាន់តែអាក្រក់?'}],
  ['money','💵',{en:'Money',km:'លុយកាក់'},{en:'What did money look like in each of your families growing up? What do you want to keep or change?',km:'កាលនៅតូច តើលុយកាក់ក្នុងគ្រួសាររបស់អ្នកនីមួយៗយ៉ាងដូចម្តេច? តើអ្នកចង់រក្សា ឬផ្លាស់ប្តូរអ្វីខ្លះ?'}],
  ['home','🏠',{en:'Home and roles',km:'ផ្ទះ និងតួនាទី'},{en:'Who will do what at home? How will you decide when you disagree?',km:'តើនរណានឹងធ្វើអ្វីនៅផ្ទះ? តើអ្នកនឹងសម្រេចចិត្តដោយរបៀបណា ពេលមិនយល់ស្របគ្នា?'}],
  ['family','👨‍👩‍👧',{en:'Our families',km:'គ្រួសាររបស់យើង'},{en:'What do your parents expect of you once you are married? How will you honour them and still put your marriage first?',km:'តើឪពុកម្តាយរបស់អ្នករំពឹងអ្វីពីអ្នក ពេលអ្នករៀបការរួច? តើអ្នកនឹងគោរពពួកគាត់ ហើយនៅតែដាក់អាពាហ៍ពិពាហ៍ជាមុនដោយរបៀបណា?'}],
  ['faith','🙏',{en:'Faith together',km:'ជំនឿជាមួយគ្នា'},{en:'How will you pray, read the Bible and serve God together, not only side by side?',km:'តើអ្នកនឹងអធិស្ឋាន អានព្រះគម្ពីរ និងបម្រើព្រះជាមួយគ្នាដោយរបៀបណា មិនមែនគ្រាន់តែនៅក្បែរគ្នា?'}],
  ['intimacy','❤️',{en:'Affection and intimacy',km:'ការស្រឡាញ់ និងភាពស្និទ្ធស្នាល'},{en:'What makes you feel loved? What helps you feel safe to talk about this?',km:'តើអ្វីធ្វើឲ្យអ្នកមានអារម្មណ៍ថាត្រូវគេស្រឡាញ់? តើអ្វីជួយឲ្យអ្នកមានអារម្មណ៍សុវត្ថិភាព ក្នុងការនិយាយអំពីរឿងនេះ?'}],
  ['children','👶',{en:'Children',km:'កូន'},{en:'When, how many, and how will you raise them — and in which language and culture?',km:'តើពេលណា ប៉ុន្មាននាក់ ហើយអ្នកនឹងចិញ្ចឹមពួកគេដោយរបៀបណា — ហើយជាភាសា និងវប្បធម៌ណា?'}],
  ['future','🧭',{en:'Calling and the future',km:'ការត្រាស់ហៅ និងអនាគត'},{en:'Where do you see yourselves in five years? How will ministry and marriage share your time?',km:'តើអ្នកឃើញខ្លួនឯងនៅឯណា ក្នុងរយៈពេលប្រាំឆ្នាំទៀត? តើកិច្ចការបម្រើ និងអាពាហ៍ពិពាហ៍នឹងចែកពេលវេលារបស់អ្នកដោយរបៀបណា?'}],
  ['friend','😄',{en:'Friendship and fun',km:'មិត្តភាព និងការសប្បាយ'},{en:'What do you most enjoy doing together? When did you last do it?',km:'តើអ្នកចូលចិត្តធ្វើអ្វីជាមួយគ្នាជាងគេ? តើអ្នកបានធ្វើវាចុងក្រោយនៅពេលណា?'}]
];
/* Forty statements, four for each area in order; the server checks there are MC_N (api.js). */
var MC_QS=[
  ['comm',{en:'I feel listened to when I share something that matters to me.',km:'ខ្ញុំមានអារម្មណ៍ថាត្រូវគេស្តាប់ ពេលខ្ញុំចែកចាយរឿងដែលសំខាន់សម្រាប់ខ្ញុំ។'}],
  ['comm',{en:'We can talk about our feelings openly.',km:'យើងអាចនិយាយអំពីអារម្មណ៍របស់យើងដោយបើកចំហ។'}],
  ['comm',{en:'My partner understands me well.',km:'ដៃគូរបស់ខ្ញុំយល់ពីខ្ញុំបានល្អ។'}],
  ['comm',{en:'I find it easy to tell my partner what I need.',km:'ខ្ញុំងាយនឹងប្រាប់ដៃគូរបស់ខ្ញុំ ពីអ្វីដែលខ្ញុំត្រូវការ។'}],
  ['conflict',{en:'When we disagree, we talk it through calmly.',km:'ពេលយើងមិនយល់ស្របគ្នា យើងនិយាយគ្នាដោយស្ងប់ស្ងាត់។'}],
  ['conflict',{en:'We say sorry and forgive each other quickly.',km:'យើងសុំទោស និងអត់ទោសឲ្យគ្នាទៅវិញទៅមកយ៉ាងឆាប់។'}],
  ['conflict',{en:'Our arguments do not leave lasting hurt.',km:'ការឈ្លោះប្រកែករបស់យើង មិនបន្សល់ទុកនូវការឈឺចាប់យូរអង្វែងទេ។'}],
  ['conflict',{en:'We solve problems together, as a team.',km:'យើងដោះស្រាយបញ្ហាជាមួយគ្នា ដូចជាក្រុមមួយ។'}],
  ['money',{en:'We agree on how to spend and save money.',km:'យើងយល់ស្របគ្នាអំពីរបៀបចាយ និងសន្សំលុយ។'}],
  ['money',{en:'We are open with each other about what we earn, owe and give.',km:'យើងបើកចំហជាមួយគ្នា អំពីអ្វីដែលយើងរកបាន ជំពាក់ និងឲ្យ។'}],
  ['money',{en:'We have a plan for living on support or on a salary.',km:'យើងមានផែនការសម្រាប់ការរស់នៅដោយការគាំទ្រ ឬដោយប្រាក់ខែ។'}],
  ['money',{en:'We agree on how much to give to God and to our families.',km:'យើងយល់ស្របគ្នាថា តើត្រូវថ្វាយព្រះ និងជួយគ្រួសាររបស់យើងប៉ុន្មាន។'}],
  ['home',{en:'We agree on who does which jobs at home.',km:'យើងយល់ស្របគ្នាថា តើនរណាធ្វើការងារអ្វីនៅផ្ទះ។'}],
  ['home',{en:'We share the work at home in a way that feels fair to both of us.',km:'យើងចែកការងារនៅផ្ទះ តាមរបៀបដែលយើងទាំងពីរមានអារម្មណ៍ថាយុត្តិធម៌។'}],
  ['home',{en:'We agree on how decisions are made in our home.',km:'យើងយល់ស្របគ្នាអំពីរបៀបសម្រេចចិត្តនៅក្នុងផ្ទះរបស់យើង។'}],
  ['home',{en:'I respect the way my partner does things, even when it is different from me.',km:'ខ្ញុំគោរពរបៀបដែលដៃគូរបស់ខ្ញុំធ្វើអ្វីៗ ទោះបីវាខុសពីខ្ញុំក៏ដោយ។'}],
  ['family',{en:'We agree on how much time to spend with each other’s families.',km:'យើងយល់ស្របគ្នាថា តើត្រូវចំណាយពេលប៉ុន្មានជាមួយគ្រួសាររបស់គ្នាទៅវិញទៅមក។'}],
  ['family',{en:'We agree on how much to help our families with money.',km:'យើងយល់ស្របគ្នាថា តើត្រូវជួយគ្រួសាររបស់យើងផ្នែកលុយកាក់ប៉ុន្មាន។'}],
  ['family',{en:'I feel accepted by my partner’s family.',km:'ខ្ញុំមានអារម្មណ៍ថា គ្រួសាររបស់ដៃគូខ្ញុំទទួលយកខ្ញុំ។'}],
  ['family',{en:'We put our marriage first, even when our families want something else.',km:'យើងដាក់អាពាហ៍ពិពាហ៍របស់យើងជាមុន ទោះបីគ្រួសាររបស់យើងចង់បានអ្វីផ្សេងក៏ដោយ។'}],
  ['faith',{en:'We pray together.',km:'យើងអធិស្ឋានជាមួយគ្នា។'}],
  ['faith',{en:'We share the same beliefs about God and the Bible.',km:'យើងមានជំនឿដូចគ្នាអំពីព្រះ និងព្រះគម្ពីរ។'}],
  ['faith',{en:'We agree about our calling and our part in ministry.',km:'យើងយល់ស្របគ្នាអំពីការត្រាស់ហៅ និងចំណែករបស់យើងក្នុងកិច្ចការបម្រើ។'}],
  ['faith',{en:'My partner helps me grow closer to God.',km:'ដៃគូរបស់ខ្ញុំជួយខ្ញុំឲ្យកាន់តែជិតស្និទ្ធនឹងព្រះ។'}],
  ['intimacy',{en:'I feel loved and cared for by my partner.',km:'ខ្ញុំមានអារម្មណ៍ថា ដៃគូរបស់ខ្ញុំស្រឡាញ់ និងយកចិត្តទុកដាក់លើខ្ញុំ។'}],
  ['intimacy',{en:'We can talk openly about affection and sex.',km:'យើងអាចនិយាយដោយបើកចំហអំពីការបង្ហាញក្តីស្រឡាញ់ និងការរួមភេទ។'}],
  ['intimacy',{en:'We agree on the boundaries for our physical relationship.',km:'យើងយល់ស្របគ្នាអំពីព្រំដែនសម្រាប់ទំនាក់ទំនងខាងរូបកាយរបស់យើង។'}],
  ['intimacy',{en:'I feel safe and respected with my partner.',km:'ខ្ញុំមានអារម្មណ៍សុវត្ថិភាព និងត្រូវគេគោរព នៅពេលនៅជាមួយដៃគូរបស់ខ្ញុំ។'}],
  ['children',{en:'We agree on whether and when to have children.',km:'យើងយល់ស្របគ្នាថា តើគួរមានកូនឬអត់ ហើយនៅពេលណា។'}],
  ['children',{en:'We agree on how to teach and correct children.',km:'យើងយល់ស្របគ្នាអំពីរបៀបបង្រៀន និងកែតម្រូវកូន។'}],
  ['children',{en:'We agree on the schooling, language and culture our children will grow up in.',km:'យើងយល់ស្របគ្នាអំពីការសិក្សា ភាសា និងវប្បធម៌ដែលកូនរបស់យើងនឹងធំឡើងនៅក្នុងនោះ។'}],
  ['children',{en:'We agree on how to balance children and ministry.',km:'យើងយល់ស្របគ្នាអំពីរបៀបរក្សាតុល្យភាពរវាងកូន និងកិច្ចការបម្រើ។'}],
  ['future',{en:'We agree on where we want to live in the coming years.',km:'យើងយល់ស្របគ្នាអំពីកន្លែងដែលយើងចង់រស់នៅ ក្នុងប៉ុន្មានឆ្នាំខាងមុខ។'}],
  ['future',{en:'We have talked about what we each expect marriage to be like.',km:'យើងបាននិយាយគ្នាអំពីអ្វីដែលយើងម្នាក់ៗរំពឹងថា អាពាហ៍ពិពាហ៍នឹងទៅជាយ៉ាងណា។'}],
  ['future',{en:'We agree on how much time goes to ministry and how much to each other.',km:'យើងយល់ស្របគ្នាថា តើពេលវេលាប៉ុន្មានសម្រាប់កិច្ចការបម្រើ ហើយប៉ុន្មានសម្រាប់គ្នាទៅវិញទៅមក។'}],
  ['future',{en:'I feel confident about our future together.',km:'ខ្ញុំមានទំនុកចិត្តលើអនាគតរបស់យើងជាមួយគ្នា។'}],
  ['friend',{en:'We enjoy spending free time together.',km:'យើងចូលចិត្តចំណាយពេលទំនេរជាមួយគ្នា។'}],
  ['friend',{en:'We laugh together often.',km:'យើងសើចជាមួយគ្នាជាញឹកញាប់។'}],
  ['friend',{en:'My partner is a close friend to me.',km:'ដៃគូរបស់ខ្ញុំជាមិត្តជិតស្និទ្ធរបស់ខ្ញុំ។'}],
  ['friend',{en:'We have friends and mentors who support our relationship.',km:'យើងមានមិត្តភក្តិ និងអ្នកណែនាំ ដែលគាំទ្រទំនាក់ទំនងរបស់យើង។'}]
];
var MC_SCALE=[[1,{en:'Not true',km:'មិនពិត'}],[2,{en:'A little true',km:'ពិតបន្តិច'}],[3,{en:'Partly',km:'ពិតខ្លះ'}],[4,{en:'Mostly true',km:'ពិតភាគច្រើន'}],[5,{en:'Very true',km:'ពិតណាស់'}]];
var MC_STAGES=[['dating','Dating'],['engaged','Engaged'],['married','Married']];
/* ---- version 2 (Dec 2026, Uriah: "it's too easy to pass a perfect score in the marriage test") ----
   Every statement used to be a good thing, so two people tapping "Very true" forty times got a perfect result. A check-up
   started now has fifty: three of each area's good statements (MC_KEEP) and two worded as something hard (MC_REV), mixed.
   A hard one is keyed the other way (Not true is the good answer), so agreeing with everything lands in the middle and
   opens things to talk about. An area is as strong as the partner who feels it least (the lower of the two answers), and the
   result says so when one of them marked nearly everything as perfect. Check-ups started before keep their forty (r.v 1).
   The server holds only how many (MC_N2). Khmer: drafts, like the rest of this file. */
var MC_KEEP={ comm:[0,1,2], conflict:[0,1,3], money:[0,1,3], home:[1,2,3], family:[0,1,3], faith:[0,2,3], intimacy:[0,2,3], children:[0,1,2], future:[1,2,3], friend:[0,2,3] };
var MC_REV={
  comm:[{en:'I often keep quiet about what I really think, to keep the peace.',km:'ជាញឹកញាប់ ខ្ញុំនៅស្ងៀមមិននិយាយពីអ្វីដែលខ្ញុំគិតពិតប្រាកដ ដើម្បីកុំឲ្យមានរឿង។'},
    {en:'When I talk, my partner is often busy with a phone or something else.',km:'ពេលខ្ញុំនិយាយ ដៃគូរបស់ខ្ញុំច្រើនតែជាប់ដៃនឹងទូរស័ព្ទ ឬរឿងផ្សេង។'}],
  conflict:[{en:'One of us usually gives in just to end the argument.',km:'ជាធម្មតា យើងម្នាក់តែងតែបណ្តោយតាម គ្រាន់តែដើម្បីបញ្ចប់ការឈ្លោះ។'},
    {en:'There are subjects we avoid because they always end in a fight.',km:'មានរឿងខ្លះដែលយើងចៀសវាងមិននិយាយ ព្រោះវាតែងតែបញ្ចប់ដោយការឈ្លោះ។'}],
  money:[{en:'I sometimes spend money without telling my partner.',km:'ពេលខ្លះ ខ្ញុំចាយលុយដោយមិនប្រាប់ដៃគូរបស់ខ្ញុំ។'},
    {en:'Money is a subject that makes us tense.',km:'លុយកាក់ជារឿងដែលធ្វើឲ្យយើងតានតឹង។'}],
  home:[{en:'One of us carries most of the work at home and is tired of it.',km:'យើងម្នាក់ទទួលបន្ទុកការងារផ្ទះភាគច្រើន ហើយនឿយណាយនឹងវា។'},
    {en:'One of us usually decides, and the other just goes along.',km:'ជាធម្មតា យើងម្នាក់ជាអ្នកសម្រេចចិត្ត ហើយម្នាក់ទៀតគ្រាន់តែធ្វើតាម។'}],
  family:[{en:'One of our families has too much say in our decisions.',km:'គ្រួសារខាងណាមួយរបស់យើង មានសំឡេងច្រើនពេកក្នុងការសម្រេចចិត្តរបស់យើង។'},
    {en:'I feel I have to choose between my partner and my own family.',km:'ខ្ញុំមានអារម្មណ៍ថា ខ្ញុំត្រូវជ្រើសរើសរវាងដៃគូរបស់ខ្ញុំ និងគ្រួសារខ្ញុំផ្ទាល់។'}],
  faith:[{en:'One of us is much more serious about faith than the other.',km:'យើងម្នាក់យកចិត្តទុកដាក់លើជំនឿ ខ្លាំងជាងម្នាក់ទៀតឆ្ងាយ។'},
    {en:'We rarely talk about what God is saying to each of us.',km:'យើងកម្រនិយាយគ្នាណាស់ អំពីអ្វីដែលព្រះកំពុងមានបន្ទូលមកកាន់យើងម្នាក់ៗ។'}],
  intimacy:[{en:'I find it hard to say what I like or don’t like in how we show affection.',km:'ខ្ញុំពិបាកនឹងនិយាយថា ខ្ញុំចូលចិត្ត ឬមិនចូលចិត្តអ្វី ក្នុងរបៀបដែលយើងបង្ហាញក្តីស្រឡាញ់។'},
    {en:'I sometimes feel pressured by my partner.',km:'ពេលខ្លះ ខ្ញុំមានអារម្មណ៍ថា ដៃគូរបស់ខ្ញុំដាក់សម្ពាធលើខ្ញុំ។'}],
  children:[{en:'We have not really talked about how many children we hope for.',km:'យើងមិនទាន់បាននិយាយគ្នាឲ្យច្បាស់ទេ ថាយើងចង់បានកូនប៉ុន្មាននាក់។'},
    {en:'I worry we will disagree about how to raise children.',km:'ខ្ញុំបារម្ភថា យើងនឹងមិនយល់ស្របគ្នាអំពីរបៀបចិញ្ចឹមកូន។'}],
  future:[{en:'I have dreams for the future that I have not told my partner.',km:'ខ្ញុំមានក្តីស្រមៃសម្រាប់អនាគត ដែលខ្ញុំមិនទាន់បានប្រាប់ដៃគូរបស់ខ្ញុំ។'},
    {en:'I worry that ministry will leave too little time for the two of us.',km:'ខ្ញុំបារម្ភថា កិច្ចការបម្រើនឹងទុកពេលតិចពេកសម្រាប់យើងទាំងពីរ។'}],
  friend:[{en:'We are often too busy or too tired to enjoy time together.',km:'ជាញឹកញាប់ យើងរវល់ពេក ឬហត់ពេក មិនអាចរីករាយនឹងពេលវេលាជាមួយគ្នាបានទេ។'},
    {en:'My partner doesn’t get along well with my friends.',km:'ដៃគូរបស់ខ្ញុំមិនសូវចុះសម្រុងនឹងមិត្តភក្តិរបស់ខ្ញុំទេ។'}]
};
/* fifty, in area order: good, hard, good, hard, good. [area, text, hard?] */
var MC_QS2=(function(){
  var out=[];
  MC_AREAS.forEach(function(a){
    var own=MC_QS.filter(function(q){ return q[0]===a[0]; }), k=MC_KEEP[a[0]], r=MC_REV[a[0]];
    out.push(own[k[0]], [a[0], r[0], true], own[k[1]], [a[0], r[1], true], own[k[2]]);
  });
  return out;
})();
function mcQs_(r){ return r && r.v===3 ? mcSeasonQs_(r) : r && r.v===2 ? MC_QS2 : MC_QS; }   // v3: the season's own fifty (98-couple.js)
function mcAreas_(r){ return r && r.v===3 ? mcSeason_(r).areas : MC_AREAS; }
/* an answer as the good-to-bad scale reads it: a hard statement the other way round */
function mcKey_(q, v){ return q[2] ? 6-v : v; }
function mcArea_(id, r){ return mcAreas_(r).filter(function(a){ return a[0]===id; })[0]; }
/* A statement, once both have answered: both 4+ → a strength; 2 or more apart → talk about it; else
   (both 3 or less) → something to grow in together. */
function mcKind_(x, y){ if(Math.abs(x-y)>=2) return 'talk'; if(x>=4 && y>=4) return 'strength'; if(x<=3 && y<=3) return 'grow'; return 'ok'; }
function mcResult_(r){
  var A=r.answers.a, B=r.answers.b, areas=mcAreas_(r).map(function(a){ return { id:a[0], sum:0, n:0, items:[] }; });
  var v2=r.v>=2;
  mcQs_(r).forEach(function(q, i){
    var x=Number(A['q'+i]), y=Number(B['q'+i]), kx=mcKey_(q, x), ky=mcKey_(q, y), ar=areas.filter(function(z){ return z.id===q[0]; })[0];
    /* version 2: an area is as strong as the one who feels it least */
    if(v2){ ar.sum+=Math.min(kx, ky); ar.n+=1; } else { ar.sum+=x+y; ar.n+=2; }
    ar.items.push({ i:i, a:x, b:y, hard:!!q[2], kind:mcKind_(kx, ky) });
  });
  areas.forEach(function(ar){ ar.pct=Math.round((ar.sum/ar.n-1)/4*100); });
  return areas;
}
/* who answered as if nearly everything were perfect (nine in ten at the very best), or gave one answer to nearly everything */
function mcTooGood_(r){
  var qs=mcQs_(r), out={ a:'', b:'' };
  ['a','b'].forEach(function(w){
    var A=r.answers[w], best=0, same={}, top=0;
    qs.forEach(function(q, i){ var v=Number(A['q'+i]); if(mcKey_(q, v)===5) best++; same[v]=(same[v]||0)+1; });
    Object.keys(same).forEach(function(k){ top=Math.max(top, same[k]); });
    out[w] = best>=qs.length*0.9 ? 'best' : top>=qs.length*0.9 ? 'same' : '';
  });
  return out;
}

/* ---------------- loading, saving ---------------- */
function mcLoad_(force){
  var T=S.tests; if(T.mcLoading || (T.mc && !force)) return;
  T.mcLoading=true; T.mcErr='';
  run('mcList',[S.auth.user,S.auth.pin],function(d){ T.mcLoading=false; if(d && d.ok){ T.mc=d.list||[]; } else T.mcErr=t('Could not load'); if(S.view==='tests') render(); },
    function(){ T.mcLoading=false; T.mcErr=t('Could not load'); if(S.view==='tests') render(); });
}
function mcTake_(d, after){
  var T=S.tests; T.busy=false;
  if(!d || !d.ok){
    var why={ bad_partner:t('Pick your partner from the list.'), bad_counselor:t('Pick someone else as your counsellor.'), too_many:t('You already have three check-ups waiting to be finished.'), incomplete:t('Answer every statement first.') }[d && d.err];
    showMsg(why || t('Could not save — check your connection and try again.')); render(); return;
  }
  if(d.asked) showMsg(t('Asked — your partner needs to choose the same counsellor too, since they will see both your answers.'));
  T.mc=d.list||[]; if(after) after(d); render(); window.scrollTo(0,0);
}
function apestSave_(payload, then){
  S.tests.busy=true;
  run('saveMyApest',[S.auth.user,S.auth.pin,payload],function(d){
    S.tests.busy=false;
    if(!d || !d.ok){ showMsg(d && d.err==='incomplete' ? t('Answer every statement first.') : t('Could not save — check your connection and try again.')); render(); return; }
    S.profile=Object.assign({}, S.profile||{}, { apest:d.apest });
    (S.roster||[]).forEach(function(r){ if(r.id===S.me.id){ if(d.staff && d.staff.apest) r.apest=d.staff.apest; else delete r.apest; } });
    if(then) then(d); render(); window.scrollTo(0,0);
  }, function(){ S.tests.busy=false; showMsg(t('Could not save — check your connection and try again.')); render(); });
}
function weSave_(payload, then){
  S.tests.busy=true;
  run('saveMyWEnergy',[S.auth.user,S.auth.pin,payload],function(d){
    S.tests.busy=false;
    if(!d || !d.ok){ showMsg(d && d.err==='incomplete' ? t('Answer every statement first.') : t('Could not save — check your connection and try again.')); render(); return; }
    S.profile=Object.assign({}, S.profile||{}, { wenergy:d.wenergy });
    (S.roster||[]).forEach(function(r){ if(r.id===S.me.id){ if(d.staff && d.staff.wenergy) r.wenergy=d.staff.wenergy; else delete r.wenergy; } });
    if(then) then(d); render(); window.scrollTo(0,0);
  }, function(){ S.tests.busy=false; showMsg(t('Could not save — check your connection and try again.')); render(); });
}
function enneaSave_(payload, then){
  S.tests.busy=true;
  run('saveMyEnnea',[S.auth.user,S.auth.pin,payload],function(d){
    S.tests.busy=false;
    if(!d || !d.ok){ showMsg(d && d.err==='incomplete' ? t('Answer every statement first.') : t('Could not save — check your connection and try again.')); render(); return; }
    S.profile=Object.assign({}, S.profile||{}, { ennea:d.ennea });
    (S.roster||[]).forEach(function(r){ if(r.id===S.me.id){ if(d.staff && d.staff.ennea) r.ennea=d.staff.ennea; else delete r.ennea; } });
    if(then) then(d); render(); window.scrollTo(0,0);
  }, function(){ S.tests.busy=false; showMsg(t('Could not save — check your connection and try again.')); render(); });
}
function testsOpen_(sub){ S.view='tests'; S.tests.sub=sub||'home'; render(); window.scrollTo(0,0); }

/* ---------------- the page ---------------- */
function testsHtml_(){
  var T=S.tests;
  if(T.sub==='apest') return apestTestHtml_();
  if(T.sub==='apestres') return apestResHtml_();
  if(T.sub==='we') return weTestHtml_();
  if(T.sub==='weres') return weResHtml_();
  if(T.sub==='ennea') return enneaTestHtml_();
  if(T.sub==='ennres') return enneaResHtml_();
  if(T.sub==='love') return loveTestHtml_();
  if(T.sub==='loveres') return loveResHtml_();
  if(T.sub==='cmp') return cmpHtml_();
  if(T.sub==='mcnew') return mcNewHtml_();
  if(T.sub==='mcans') return mcAnsHtml_();
  if(T.sub==='mcres') return mcResHtml_();
  mcLoad_();
  var h='<button class="linkbtn" style="text-align:left;text-decoration:none;padding-left:0" id="testsBack">← '+esc(t('My Home'))+'</button>'+
    '<h2 style="margin:6px 0 2px">🧪 '+esc(t('Tests'))+'</h2>'+
    '<p class="sub" style="margin:0 0 12px">'+esc(t('Get to know how God made you, and the people you do life with.'))+'</p>';
  var tile=function(id, icon, title, sub, done){ return '<button class="card testRow" id="'+id+'"><span class="testIcon">'+icon+'</span>'+
    '<span style="flex:1;min-width:0"><span class="testTitle">'+esc(title)+'</span><span class="testSub">'+sub+'</span></span>'+
    (done ? '<span class="testDone">✓</span>' : '')+PCHEV+'</button>'; };
  h+='<h3>'+esc(t('About you'))+'</h3>';
  if(pOK()){ var p=myPType(); h+=tile(p?'pSeeMine':'pStart', '🧭', t('Personality'), esc(p ? p.type+' · '+pTheName(p.type) : t('40 quick statements · about 5 minutes')), !!p); }
  if(gsOK()){ var g=myGS(); h+=tile(g?'gsSeeMine':'gsStart', '💪', t('Strengths'), g ? '<span class="sChips homeTileChips">'+g.top.map(function(id,i){ return gsChipHtml(id,i+1); }).join('')+'</span>' : esc(t('Find your top 5 strengths')), !!g); }
  var ap=myApest_();
  h+=tile('testApest', '🔥', t('Fivefold gifts (APEST)'), esc(ap ? ap.top.slice(0,2).map(apestName_).join(' · ') : t('30 statements · about 5 minutes')), !!ap);
  var we=myWE_();
  h+=tile('testWE', '⚡', t('Energy at work'), esc(we ? t('Energy from')+': '+we.top.slice(0,2).map(weName_).join(' · ') : t('Which kinds of work give you energy · about 5 minutes')), !!we);
  if(S.auth && S.auth.user && !S.student && !S.teamApp){ var en9=myEnnea_(); h+=tile('testEnnea', '🔢', t('Enneagram'), esc(en9 ? enneaLine_(en9) : t('Nine ways people see the world · 45 statements · about 7 minutes')), !!en9); }
  if(S.auth && S.auth.user && !S.student && !S.teamApp) h+=tile('testLove', '💞', ll_('name'), esc(llTileSub_()), !!myLove_());
  h+=tile('testLang', '🗣️', t('Language level test'), esc(t('Khmer or English — where you are, and what to learn next')), !!(S.me && S.me.langLevel && S.me.langLevel.latest));
  /* not tests, so under their own heading after them (Leakha, Jan 2027: "move all the testing up in one category"); the couple check-up is last */
  var g4='';
  if(typeof jpOn_==='function' && jpOn_()){ var jg=S.jpGlance||{}; g4+=tile('testJobPlan', '📝', gpT('My {year} plan',{year:jpYearC_()}), esc(jg.submitted ? t('Handed in — see or change it') : t('Your first and second choice of job for each quarter')), !!jg.submitted); }
  if(S.auth && S.auth.user && !S.student && typeof uoTileSub_==='function') g4+=tile('testUofn', '🎓', t('My UofN degree'), esc(uoTileSub_()), !!(S.uo && S.uo.d && S.uo.d.schools && S.uo.d.schools.length));
  /* 360 reviews live here too (Uriah, Dec 2026: "put 360 review in the tests page"); its ← comes back */
  if(S.auth && S.auth.user && !S.student && !S.teamApp && !S.board){ var g3=S.p3Glance||{}; g4+=tile('test360', '🪞', t('360 reviews'), esc(g3.asked ? gpT(g3.asked===1 ? '1 waiting for your feedback' : '{n} waiting for your feedback',{n:g3.asked}) : g3.reviewDue ? gpT('Your plan’s {q} review is due',{q:p3QName_(g3.quarter)}) : g3.open ? t('Answers coming in') : t('Feedback from the people you serve with')), false); }
  if(g4) h+='<h3 id="testsPlans">'+esc(t('Plans & reviews'))+'</h3>'+g4;
  h+='<h3>💍 '+esc(t('Couple check-up'))+'</h3>'+
    '<p class="sub" style="margin:0 0 8px">'+esc(mc3_('intro'))+'</p>';
  if(T.mcLoading && !T.mc) h+='<div class="card sub">'+esc(t('Loading…'))+'</div>';
  else if(T.mcErr && !T.mc) h+='<div class="card"><p class="sub">'+esc(T.mcErr)+'</p><button class="btn ghost" id="mcRetry">'+esc(t('Try again'))+'</button></div>';
  else {
    (T.mc||[]).forEach(function(r){ h+=mcRowHtml_(r); });
    h+='<button class="btn" id="mcStartNew" style="margin-top:6px">＋ '+esc(t('Start a couple check-up'))+'</button>';
  }
  h+='<p class="pmeta" style="margin-top:16px">'+esc(t('These tests are YWAM GP’s own. They are not the official MBTI®, PREPARE/ENRICH, APEST or Working Genius® assessments.'))+'</p>';
  return '<div id="testsPage">'+h+'</div>';
}
function mcOther_(r){ var me=S.me.id; return r.role==='counselor' ? null : (r.a && r.a.id===me ? r.b : r.a); }
function mcMineDone_(r){ var me=S.me.id; return (r.a && r.a.id===me && r.doneA) || (r.b && r.b.id===me && r.doneB); }
var MC_HAD={en:'You two already have a check-up going — this is it.',km:'អ្នកទាំងពីរមានការពិនិត្យដែលកំពុងដំណើរការរួចហើយ — នេះហើយ។'};   // one for the two of them, whoever started it
function mcRowHtml_(r){
  var me=S.me.id, other=mcOther_(r), line, act='';
  var stage=t((MC_STAGES.filter(function(x){ return x[0]===r.stage; })[0]||['','Engaged'])[1]);
  var title = r.role==='counselor' ? gpT('{a} & {b}',{a:firstName_(r.a&&r.a.name), b:firstName_(r.b&&r.b.name)}) : gpT('With {name}',{name:(other&&other.name)||''});
  if(r.both){ line=t('You have both answered — see your results'); act='<button class="btn" data-mcres="'+esc(r.id)+'">'+esc(t('See the results'))+'</button>'; }
  else if(r.role==='counselor'){ line=gpT('{n} of 2 have answered',{n:(r.doneA?1:0)+(r.doneB?1:0)}); }
  else if(mcMineDone_(r)){ line=gpT('Waiting for {name} to answer',{name:firstName_(other&&other.name)}); act='<button class="btn ghost" data-mcans="'+esc(r.id)+'">'+esc(t('Change my answers'))+'</button>'; }
  else { line=gpT('Your turn — answer the {n} statements',{n:mcQs_(r).length}); act='<button class="btn" data-mcans="'+esc(r.id)+'">'+esc(t('Answer now'))+'</button>'; }
  var counsel = r.counselor ? (r.role==='counselor' ? t('You are their counsellor') : gpT('Counsellor: {name}',{name:r.counselor.name})) : (r.role==='counselor' ? '' : t('No counsellor yet'));
  return '<div class="card mcRow" data-mcrow="'+esc(r.id)+'"><div style="display:flex;gap:8px;align-items:baseline;flex-wrap:wrap"><b style="font-size:15px">'+esc(title)+'</b><span class="pill">'+esc(stage)+'</span></div>'+
    '<div class="pmeta" style="margin:4px 0">'+esc(line)+(counsel?' · '+esc(counsel):'')+'</div>'+(act?'<div style="display:flex;gap:8px;flex-wrap:wrap">'+act+'</div>':'')+'</div>';
}

/* ---- the fivefold gifts: test and results ---- */
function apestTestHtml_(){
  var T=S.tests; if(!T.apAns){ try{ T.apAns=JSON.parse(localStorage.getItem(APEST_DRAFT)||'null')||{}; }catch(e){ T.apAns={}; } }
  var A=T.apAns, n=Object.keys(A).length;
  var h='<button class="linkbtn" style="text-align:left;text-decoration:none;padding-left:0" id="testsHome">← '+esc(t('Tests'))+'</button>'+
    '<h2 style="margin:6px 0 2px">🔥 '+esc(t('Fivefold gifts (APEST)'))+'</h2>'+
    '<p class="sub" style="margin:0 0 6px">'+esc(t('Ephesians 4:11–13 names five gifts Jesus gave his church — apostles, prophets, evangelists, shepherds and teachers — to build up his people. Every one of us carries something of all five, and most of us lean towards one or two.'))+'</p>'+
    '<p class="sub" style="margin:0 0 10px">'+esc(t('Answer as you really are, not as you wish you were.'))+'</p>'+
    '<div class="testProg"><span style="width:'+Math.round(n/APEST_QS.length*100)+'%"></span></div><div class="pmeta" id="apProg">'+gpT('{n} of {total}',{n:n,total:APEST_QS.length})+'</div>';
  APEST_QS.forEach(function(q, i){
    h+='<div class="card testQ'+(A['q'+i]?' done':'')+'" id="apQ'+i+'"><div class="testQText">'+(i+1)+'. '+esc(lx_(q[1]))+'</div><div class="testScale">'+
      APEST_SCALE.map(function(s){ return '<button class="testOpt'+(A['q'+i]===s[0]?' on':'')+'" data-apq="'+i+'|'+s[0]+'">'+esc(lx_(s[1]))+'</button>'; }).join('')+'</div></div>';
  });
  h+='<button class="btn" id="apSubmit"'+(n<APEST_QS.length||T.busy?' disabled':'')+'>'+esc(T.busy?t('Saving…'):t('See my gifts'))+'</button>';
  return '<div id="apestTest">'+h+'</div>';
}
function apestResHtml_(){
  var ap=myApest_();
  var h='<button class="linkbtn" style="text-align:left;text-decoration:none;padding-left:0" id="testsHome">← '+esc(t('Tests'))+'</button>';
  if(!ap) return h+'<p class="sub">'+esc(t('You haven’t taken this test yet.'))+'</p><button class="btn" id="apRetake">'+esc(t('Take the test'))+'</button>';
  h+='<h2 style="margin:6px 0 10px">🔥 '+esc(t('Your fivefold gifts'))+'</h2><div class="card" id="apBars">';
  APEST_ORDER.slice().sort(function(x,y){ return ap.top.indexOf(x)-ap.top.indexOf(y); }).forEach(function(g){
    var v=ap.scores[g]||0, top=ap.top.indexOf(g)<2;
    h+='<div class="apBar'+(top?' top':'')+'"><div class="apBarHead"><span>'+esc(apestName_(g))+'</span><b>'+v+'%</b></div><div class="apTrack"><span style="width:'+Math.max(2,v)+'%"></span></div></div>';
  });
  h+='</div>';
  ap.top.slice(0,2).forEach(function(g, i){
    var x=APEST_GIFTS[g];
    h+='<div class="card apGift"><div class="pmeta">'+esc(i===0?t('Your strongest gift'):t('Your second gift'))+'</div>'+
      '<h3 style="margin:2px 0 6px">'+x.emoji+' '+esc(lx_(x.name))+' · <span class="sub">'+esc(lx_(x.short))+'</span></h3>'+
      '<p style="margin:0 0 8px">'+esc(lx_(x.is))+'</p>'+
      '<p style="margin:0 0 6px"><b>'+esc(t('What you bring:'))+'</b> '+esc(lx_(x.gives))+'</p>'+
      '<p style="margin:0"><b>'+esc(t('Watch out for:'))+'</b> '+esc(lx_(x.watch))+'</p></div>';
  });
  h+='<p class="sub">'+esc(t('No gift is better than another. A healthy team needs all five, so notice who on your team is strong where you are not.'))+'</p>'+
    '<div class="card"><label style="display:flex;gap:10px;align-items:center"><input type="checkbox" id="apShare"'+(ap.share?' checked':'')+'> '+esc(t('Show my top two gifts to the team'))+'</label></div>'+
    '<button class="btn ghost" id="apRetake">'+esc(t('Take it again'))+'</button>'+cmpBtnHtml_('apest');
  return '<div id="apestRes">'+h+'</div>';
}

/* ---- Enneagram: test and results ---- */
function enneaTestHtml_(){
  var T=S.tests; if(!T.enAns){ try{ T.enAns=JSON.parse(localStorage.getItem(ENNEA_DRAFT)||'null')||{}; }catch(e){ T.enAns={}; } }
  var A=T.enAns, n=Object.keys(A).length;
  var h='<button class="linkbtn" style="text-align:left;text-decoration:none;padding-left:0" id="testsHome">← '+esc(t('Tests'))+'</button>'+
    '<h2 style="margin:6px 0 2px">🔢 '+esc(t('Enneagram'))+'</h2>'+
    '<p class="sub" style="margin:0 0 6px">'+esc(t('The Enneagram describes nine ways people see the world — what drives them, what they are afraid of, and how they grow. Nobody is only one number, but one usually feels most like home.'))+'</p>'+
    '<p class="sub" style="margin:0 0 10px">'+esc(t('Answer by how you have been most of your life, not how you wish you were.'))+'</p>'+
    '<div class="testProg"><span style="width:'+Math.round(n/ENNEA_QS.length*100)+'%"></span></div><div class="pmeta" id="enProg">'+gpT('{n} of {total}',{n:n,total:ENNEA_QS.length})+'</div>';
  ENNEA_QS.forEach(function(q, i){
    h+='<div class="card testQ'+(A['q'+i]?' done':'')+'" id="enQ'+i+'"><div class="testQText">'+(i+1)+'. '+esc(lx_(q[1]))+'</div><div class="testScale">'+
      APEST_SCALE.map(function(s){ return '<button class="testOpt'+(A['q'+i]===s[0]?' on':'')+'" data-enq="'+i+'|'+s[0]+'">'+esc(lx_(s[1]))+'</button>'; }).join('')+'</div></div>';
  });
  h+='<button class="btn" id="enSubmit"'+(n<ENNEA_QS.length||T.busy?' disabled':'')+'>'+esc(T.busy?t('Saving…'):t('See my results'))+'</button>'+
    '<p class="pmeta" style="margin-top:14px">'+esc(t('These statements are YWAM GP’s own. This is not the RHETI® or any other published Enneagram test.'))+'</p>';
  return '<div id="enTest">'+h+'</div>';
}
function enneaTypeCardHtml_(k, id){
  var x=ENNEA_TYPES[k]; if(!x) return '';
  var row=function(label, v){ return '<div class="weKind"><b>'+esc(label)+'</b><p style="margin:4px 0 0">'+esc(lx_(v))+'</p></div>'; };
  return '<div class="card weGroup"'+(id?' id="'+id+'"':'')+' data-entype="'+k+'"><h3 style="margin:0 0 2px">'+x.emoji+' '+esc(gpT('Type {n}',{n:k}))+' · '+esc(lx_(x.name))+'</h3>'+
    '<p class="sub" style="margin:0">'+esc(lx_(x.short))+'</p>'+row(t('What it is like'), x.is)+row('🌟 '+t('At your best'), x.best)+row('⚠️ '+t('Watch out for'), x.watch)+row('🌱 '+t('To grow'), x.grow)+'</div>';
}
function enneaResHtml_(){
  var e=myEnnea_(), T=S.tests;
  var h='<button class="linkbtn" style="text-align:left;text-decoration:none;padding-left:0" id="testsHome">← '+esc(t('Tests'))+'</button>';
  if(!e) return h+'<p class="sub">'+esc(t('You haven’t taken this test yet.'))+'</p><button class="btn" id="enRetake">'+esc(t('Take the test'))+'</button>';
  h+='<h2 style="margin:6px 0 2px">🔢 '+esc(t('Your Enneagram'))+'</h2><p class="sub" id="enLine" style="margin:0 0 10px"><b>'+esc(enneaLine_(e))+'</b></p>';
  h+=enneaTypeCardHtml_(e.type, 'enMine');
  if(e.wing && ENNEA_TYPES[e.wing]) h+='<p class="sub" id="enWing">'+esc(gpT('Your wing is {n} ({name}): the type next to yours that colours it most.',{n:e.wing, name:lx_(ENNEA_TYPES[e.wing].name)}))+'</p>';
  h+='<div class="card" id="enBars">';
  e.top.forEach(function(k, i){
    var v=e.scores[k]||0, cls=i<1?' top':(i>5?' low':'');
    h+='<div class="apBar'+cls+'" data-enbar="'+k+'"><div class="apBarHead"><span>'+k+' · '+esc(enneaName_(k))+'</span><b>'+v+'%</b></div><div class="apTrack"><span style="width:'+Math.max(2,v)+'%"></span></div></div>';
  });
  h+='</div><h3>'+esc(t('Also strong in you'))+'</h3>'+
    '<p class="sub" style="margin:0 0 8px">'+esc(t('A short test can’t see your heart. Read these too and ask which one is really you — and ask someone who knows you well.'))+'</p>';
  e.top.slice(1,3).forEach(function(k){
    var open=T.enOpen===k, x=ENNEA_TYPES[k];
    h+=open ? enneaTypeCardHtml_(k) : '<button class="card testRow" data-enopen="'+k+'"><span class="testIcon">'+x.emoji+'</span><span style="flex:1;min-width:0"><span class="testTitle">'+esc(gpT('Type {n}',{n:k}))+' · '+esc(lx_(x.name))+'</span><span class="testSub">'+esc(lx_(x.short))+'</span></span>'+PCHEV+'</button>';
  });
  h+='<div class="card"><label style="display:flex;gap:10px;align-items:center"><input type="checkbox" id="enShare"'+(e.share?' checked':'')+'> '+esc(t('Show my Enneagram type to the team'))+'</label></div>'+
    '<button class="btn ghost" id="enRetake">'+esc(t('Take it again'))+'</button>'+cmpBtnHtml_('ennea')+
    '<p class="pmeta" style="margin-top:14px">'+esc(t('These statements are YWAM GP’s own. This is not the RHETI® or any other published Enneagram test.'))+'</p>';
  return '<div id="enRes">'+h+'</div>';
}
/* ---- Energy at work: test and results ---- */
function weTestHtml_(){
  var T=S.tests; if(!T.weAns){ try{ T.weAns=JSON.parse(localStorage.getItem(WE_DRAFT)||'null')||{}; }catch(e){ T.weAns={}; } }
  var A=T.weAns, n=Object.keys(A).length;
  var h='<button class="linkbtn" style="text-align:left;text-decoration:none;padding-left:0" id="testsHome">← '+esc(t('Tests'))+'</button>'+
    '<h2 style="margin:6px 0 2px">⚡ '+esc(t('Energy at work'))+'</h2>'+
    '<p class="sub" style="margin:0 0 6px">'+esc(t('Every ministry needs six kinds of work: dreaming, planning, weighing, rallying people, helping and finishing. You can do all six — but some give you energy and some wear you out. This finds out which.'))+'</p>'+
    '<p class="sub" style="margin:0 0 10px">'+esc(t('Answer by what gives you energy, not by what you are good at.'))+'</p>'+
    '<div class="testProg"><span style="width:'+Math.round(n/WE_QS.length*100)+'%"></span></div><div class="pmeta" id="weProg">'+gpT('{n} of {total}',{n:n,total:WE_QS.length})+'</div>';
  WE_QS.forEach(function(q, i){
    h+='<div class="card testQ'+(A['q'+i]?' done':'')+'" id="weQ'+i+'"><div class="testQText">'+(i+1)+'. '+esc(lx_(q[1]))+'</div><div class="testScale">'+
      APEST_SCALE.map(function(s){ return '<button class="testOpt'+(A['q'+i]===s[0]?' on':'')+'" data-weq="'+i+'|'+s[0]+'">'+esc(lx_(s[1]))+'</button>'; }).join('')+'</div></div>';
  });
  h+='<button class="btn" id="weSubmit"'+(n<WE_QS.length||T.busy?' disabled':'')+'>'+esc(T.busy?t('Saving…'):t('See my results'))+'</button>';
  return '<div id="weTest">'+h+'</div>';
}
function weResHtml_(){
  var we=myWE_();
  var h='<button class="linkbtn" style="text-align:left;text-decoration:none;padding-left:0" id="testsHome">← '+esc(t('Tests'))+'</button>';
  if(!we) return h+'<p class="sub">'+esc(t('You haven’t taken this test yet.'))+'</p><button class="btn" id="weRetake">'+esc(t('Take the test'))+'</button>';
  h+='<h2 style="margin:6px 0 10px">⚡ '+esc(t('Your energy at work'))+'</h2><div class="card" id="weBars">';
  we.top.forEach(function(k, i){
    var v=we.scores[k]||0, cls=i<2?' top':(i>3?' low':'');
    h+='<div class="apBar'+cls+'" data-wekind="'+k+'"><div class="apBarHead"><span>'+esc(weName_(k))+'</span><b>'+v+'%</b></div><div class="apTrack"><span style="width:'+Math.max(2,v)+'%"></span></div></div>';
  });
  h+='</div>';
  var group=function(id, title, ks, note, drain){
    return '<div class="card weGroup" id="'+id+'"><h3 style="margin:0 0 4px">'+esc(title)+'</h3>'+(note?'<p class="sub" style="margin:0 0 8px">'+esc(note)+'</p>':'')+
      ks.map(function(k){ var x=WE_KINDS[k];
        return '<div class="weKind"><b>'+x.emoji+' '+esc(lx_(x.name))+'</b> · <span class="sub">'+esc(lx_(x.short))+'</span><p style="margin:4px 0 0">'+esc(lx_(drain ? x.drain : x.is))+'</p></div>'; }).join('')+'</div>';
  };
  h+=group('weEnergy', '🔋 '+t('Gives you energy'), we.top.slice(0,2), t('Look for work with plenty of these. This is where you will last the longest and enjoy it most.'), false);
  h+=group('weCan', '👍 '+t('You can do it'), we.top.slice(2,4), t('Fine for a while, and you may be good at them — but they won’t fill you up.'), false);
  h+=group('weDrain', '🪫 '+t('Drains you'), we.top.slice(4), t('A drain isn’t a weakness — you may be good at it. Doing a lot of it will wear you out, so share it with someone it gives energy to.'), true);
  h+='<p class="sub">'+esc(t('A healthy team has people who get energy from each of the six. Notice who on your team loves the work that drains you.'))+'</p>'+
    '<div class="card"><label style="display:flex;gap:10px;align-items:center"><input type="checkbox" id="weShare"'+(we.share?' checked':'')+'> '+esc(t('Show what gives me energy and what drains me to the team'))+'</label></div>'+
    '<button class="btn ghost" id="weRetake">'+esc(t('Take it again'))+'</button>'+cmpBtnHtml_('we');
  return '<div id="weRes">'+h+'</div>';
}

/* ---- the couple check-up: start, answer, results ---- */
function mcPeople_(exclude){
  return (S.roster||[]).filter(function(p){ return exclude.indexOf(p.id)===-1; })
    .sort(function(a,b){ return String(a.name).localeCompare(String(b.name)); })
    .map(function(p){ return { id:p.id, name:p.name, sub:t(p.ministry||p.dept||''), first:p.campus===S.me.campus, group:'' }; });
}
function mcNewHtml_(){
  var N=S.tests.mcNew||(S.tests.mcNew={ partner:'', counselor:'', stage:'' });
  var h='<button class="linkbtn" style="text-align:left;text-decoration:none;padding-left:0" id="testsHome">← '+esc(t('Tests'))+'</button>'+
    '<h2 style="margin:6px 0 10px">💍 '+esc(t('Start a couple check-up'))+'</h2>';
  h+='<div class="card"><label class="f">'+esc(t('Who is your partner?'))+'</label>'+
    ppickHtml_({ key:'mcPartner', people:mcPeople_([S.me.id, N.counselor]), chosen:N.partner?[N.partner]:[], placeholder:t('Type their name…'),
      onPick:function(id){ N.partner=id; render(); }, onRemove:function(){ N.partner=''; render(); } })+
    '<p class="pmeta" style="margin:6px 0 0">'+esc(t('They need a profile in the app. They will be asked to answer too.'))+'</p></div>';
  h+='<div class="card"><label class="f">'+esc(t('Where are you now?'))+'</label><p class="pmeta" style="margin:0 0 6px">'+esc(mc3_('pick'))+'</p>'+
    MC_STAGES.map(function(s){ var on=N.stage===s[0]; return '<button class="testOpt mcSeason'+(on?' on':'')+'" aria-pressed="'+on+'" data-mcstage="'+s[0]+'"><b>'+esc(t(s[1]))+'</b><span>'+esc(lx_(MC_SEASON[s[0]].about))+'</span></button>'; }).join('')+'</div>';
  h+='<div class="card"><label class="f">'+esc(t('A counsellor (optional)'))+'</label>'+
    '<p class="pmeta" style="margin:0 0 6px">'+esc(t('Someone who walks with you through pre-marriage or marriage counselling. They will see your results once you have both answered.'))+'</p>'+
    ppickHtml_({ key:'mcCounsel', people:mcPeople_([S.me.id, N.partner]), chosen:N.counselor?[N.counselor]:[], placeholder:t('Type their name…'),
      onPick:function(id){ N.counselor=id; render(); }, onRemove:function(){ N.counselor=''; render(); } })+'</div>';
  h+='<button class="btn" id="mcCreate"'+(!N.partner||!N.stage||S.tests.busy?' disabled':'')+'>'+esc(S.tests.busy?t('Saving…'):t('Start and answer my part'))+'</button>';
  return '<div id="mcNew">'+h+'</div>';
}
function mcAnsHtml_(){
  var T=S.tests, r=(T.mc||[]).filter(function(x){ return x.id===T.mcOpen; })[0];
  var h='<button class="linkbtn" style="text-align:left;text-decoration:none;padding-left:0" id="testsHome">← '+esc(t('Tests'))+'</button>';
  if(!r) return h+'<p class="sub">'+esc(t('Could not load'))+'</p>';
  if(!T.mcAns) T.mcAns=Object.assign({}, r.mine||{});
  var MC_QS=mcQs_(r);   // this check-up's own statements (forty before Dec 2026, fifty since)
  var A=T.mcAns, n=Object.keys(A).length, other=mcOther_(r);
  h+='<h2 style="margin:6px 0 2px">💍 '+esc(t('Couple check-up'))+'</h2>'+
    (r.v===3 ? '<p id="mcSeasonLine" style="margin:0 0 4px">'+esc(mc3_('set'))+' <b>'+esc(mc3_(MC_SEASON[r.stage]?r.stage:'engaged'))+'</b></p>' : '')+
    '<p class="sub" style="margin:0 0 6px">'+esc(gpT('Answer on your own, honestly — not what you think {name} will say. They won’t see your answers until you have both finished.',{name:firstName_(other&&other.name)}))+'</p>'+
    (r.v>=2 ? '<p class="hint" id="mcHardNote" style="margin:0 0 8px">⚠️ '+esc(t('Read each one carefully: some are about good things, and some are about what is hard. A true answer helps you far more than a good-looking one.'))+'</p>' : '')+
    (r.v===3 ? '<p class="hint" id="mcSafe" style="margin:0 0 8px">'+esc(mc3_('safe'))+'</p>' : '')+
    '<div class="testProg"><span style="width:'+Math.round(n/MC_QS.length*100)+'%"></span></div><div class="pmeta" id="mcProg">'+gpT('{n} of {total}',{n:n,total:MC_QS.length})+'</div>';
  var last='';
  MC_QS.forEach(function(q, i){
    if(q[0]!==last){ var ar=mcArea_(q[0], r); h+='<h3 style="margin:14px 0 6px">'+ar[1]+' '+esc(lx_(ar[2]))+'</h3>'; last=q[0]; }
    h+='<div class="card testQ'+(A['q'+i]?' done':'')+'" id="mcQ'+i+'"><div class="testQText">'+esc(lx_(q[1]))+'</div><div class="testScale">'+
      MC_SCALE.map(function(s){ return '<button class="testOpt'+(A['q'+i]===s[0]?' on':'')+'" data-mcq="'+i+'|'+s[0]+'">'+esc(lx_(s[1]))+'</button>'; }).join('')+'</div></div>';
  });
  h+='<button class="btn" id="mcSubmit"'+(n<MC_QS.length||T.busy?' disabled':'')+'>'+esc(T.busy?t('Saving…'):t('Send my answers'))+'</button>';
  if(r.v===3 && !r.doneA && !r.doneB && r.role!=='counselor') h+=' <button class="linkbtn" id="mcDelete">'+esc(mc3_('wrong'))+'</button>';
  return '<div id="mcAns">'+h+'</div>';
}
function mcResHtml_(){
  var T=S.tests, r=(T.mc||[]).filter(function(x){ return x.id===T.mcOpen; })[0];
  var h='<button class="linkbtn" style="text-align:left;text-decoration:none;padding-left:0" id="testsHome">← '+esc(t('Tests'))+'</button>';
  if(!r || !r.both) return h+'<p class="sub">'+esc(t('Could not load'))+'</p>';
  var an=firstName_(r.a.name), bn=firstName_(r.b.name), areas=mcResult_(r), MC_QS=mcQs_(r), tg=mcTooGood_(r);
  var count=function(k){ return areas.reduce(function(s,ar){ return s+ar.items.filter(function(x){ return x.kind===k; }).length; },0); };
  h+='<h2 style="margin:6px 0 2px">💍 '+esc(gpT('{a} & {b}',{a:an,b:bn}))+'</h2>'+
    '<p class="sub" style="margin:0 0 10px">'+esc(t('This is a place to start talking, not a grade. Go through it together — with your counsellor if you have one.'))+'</p>'+
    '<div class="mcTiles"><div class="mcTile ok"><b>'+count('strength')+'</b><span>'+esc(t('Strengths'))+'</span></div>'+
    '<div class="mcTile talk"><b>'+count('talk')+'</b><span>'+esc(t('To talk about'))+'</span></div>'+
    '<div class="mcTile grow"><b>'+count('grow')+'</b><span>'+esc(t('To grow in'))+'</span></div></div>';
  ['a','b'].forEach(function(w){ if(!tg[w]) return; var nm=w==='a'?an:bn;
    h+='<div class="card mcHonest" id="mcHonest_'+w+'">🤔 '+esc(tg[w]==='best' ? gpT('{name} marked almost everything as perfect. Every couple has a few things to work on — go through the answers together and ask, “Is this how it really is?”',{name:nm})
      : gpT('{name} gave the same answer to almost every statement. Go through them together, one at a time.',{name:nm}))+'</div>'; });
  if(r.v===3) h+='<p class="sub" id="mcSeasonRes" style="margin:0 0 8px">'+esc(lx_(mcSeason_(r).res))+'</p>';
  if(r.v>=2) h+='<p class="hint" id="mcHow" style="margin:0 0 8px">'+esc(t('Each area shows the lower of your two answers: an area is as strong as the one who feels it least.'))+'</p>';
  h+='<div class="card" id="mcAreas">'+areas.map(function(ar){ var m=mcArea_(ar.id, r);
    return '<div class="apBar"><div class="apBarHead"><span>'+m[1]+' '+esc(lx_(m[2]))+'</span><b>'+ar.pct+'%</b></div><div class="apTrack"><span style="width:'+Math.max(2,ar.pct)+'%"></span></div></div>'; }).join('')+'</div>';
  var mark={ strength:['✓', t('Strength')], talk:['💬', t('Talk about it')], grow:['🌱', t('Grow in it')], ok:['', ''] };
  areas.forEach(function(ar){
    var m=mcArea_(ar.id, r);
    h+='<details class="card mcArea" data-mcarea="'+ar.id+'"'+(ar.items.some(function(x){ return x.kind==='talk'; })?' open':'')+'><summary><b>'+m[1]+' '+esc(lx_(m[2]))+'</b> <span class="pmeta">'+ar.pct+'%</span></summary>'+
      ar.items.map(function(x){ var k=mark[x.kind];
        return '<div class="mcItem '+x.kind+(x.hard?' hard':'')+'"><div>'+esc(lx_(MC_QS[x.i][1]))+(x.hard?' <span class="pmeta mcHardTag">· '+esc(t('something hard'))+'</span>':'')+'</div><div class="pmeta">'+esc(an)+': '+esc(lx_(MC_SCALE[x.a-1][1]))+' · '+esc(bn)+': '+esc(lx_(MC_SCALE[x.b-1][1]))+(k[0]?' · <b>'+k[0]+' '+esc(k[1])+'</b>':'')+'</div></div>'; }).join('')+
      '<div class="mcTalk"><b>'+esc(t('Talk together:'))+'</b> '+esc(lx_(m[3]))+'</div></details>';
  });
  h+=mcLoveHtml_(r, an, bn)+mcBooksHtml_(r);
  if(r.role!=='counselor'){
    h+='<div class="card"><label class="f">'+esc(t('Counsellor'))+'</label>'+
      ppickHtml_({ key:'mcCounselSet', people:mcPeople_([r.a.id, r.b.id]), chosen:r.counselor?[r.counselor.id]:[], placeholder:t('Type their name…'),
        onPick:function(id){ S.tests.busy=true; run('mcSetCounselor',[S.auth.user,S.auth.pin,r.id,id],function(d){ mcTake_(d); }); },
        onRemove:function(){ run('mcSetCounselor',[S.auth.user,S.auth.pin,r.id,''],function(d){ mcTake_(d); }); } })+'</div>'+
      '<button class="btn ghost" data-mcans="'+esc(r.id)+'">'+esc(t('Change my answers'))+'</button> '+
      '<button class="btn ghost" id="mcDelete">'+esc(t('Delete this check-up'))+'</button>';
  }
  return '<div id="mcRes">'+h+'</div>';
}

/* ---------------- binding ---------------- */
function bindTests_(){
  var T=S.tests, on=function(id, f){ var e=document.getElementById(id); if(e) e.onclick=f; };
  bindCompare_();
  on('testsTile', function(){ gpTap(); T.mc=null; testsOpen_('home'); });
  if(S.view!=='tests') return;
  on('testsBack', function(){ S.view='week'; render(); window.scrollTo(0,0); });
  on('testsHome', function(){ T.mcAns=null; T.weAns=null; T.enAns=null; T.llAns=null; testsOpen_('home'); });
  bindLove_();
  on('mcRetry', function(){ mcLoad_(true); });
  on('testApest', function(){ testsOpen_(myApest_() ? 'apestres' : 'apest'); });
  on('apRetake', function(){ T.apAns={}; testsOpen_('apest'); });
  on('testJobPlan', function(){ jpOpen_('plan'); S.jpFrom='tests'; render(); });
  on('test360', function(){ S.view='p360'; S.p3Sub='home'; S.p3=null; S.p3From='tests'; render(); window.scrollTo(0,0); });
  on('testUofn', function(){ uoOpen_('tests'); });
  on('testEnnea', function(){ T.enOpen=null; testsOpen_(myEnnea_() ? 'ennres' : 'ennea'); });
  on('enRetake', function(){ T.enAns={}; testsOpen_('ennea'); });
  document.querySelectorAll('[data-enq]').forEach(function(b){ b.onclick=function(){
    var v=b.getAttribute('data-enq').split('|'); T.enAns['q'+v[0]]=Number(v[1]);
    try{ localStorage.setItem(ENNEA_DRAFT, JSON.stringify(T.enAns)); }catch(e){}
    var y=window.scrollY; render(); window.scrollTo(0,y);
  }; });
  on('enSubmit', function(){ enneaSave_({ answers:T.enAns }, function(){ try{ localStorage.removeItem(ENNEA_DRAFT); }catch(e){} T.enAns=null; T.enOpen=null; T.sub='ennres'; if(typeof gpConfetti==='function') gpConfetti(); }); });
  document.querySelectorAll('[data-enopen]').forEach(function(b){ b.onclick=function(){ T.enOpen=Number(b.getAttribute('data-enopen')); var y=window.scrollY; render(); window.scrollTo(0,y); }; });
  var esh=document.getElementById('enShare'); if(esh) esh.onchange=function(){ enneaSave_({ share:esh.checked }); };
  on('testWE', function(){ testsOpen_(myWE_() ? 'weres' : 'we'); });
  on('weRetake', function(){ T.weAns={}; testsOpen_('we'); });
  document.querySelectorAll('[data-weq]').forEach(function(b){ b.onclick=function(){
    var v=b.getAttribute('data-weq').split('|'); T.weAns['q'+v[0]]=Number(v[1]);
    try{ localStorage.setItem(WE_DRAFT, JSON.stringify(T.weAns)); }catch(e){}
    var y=window.scrollY; render(); window.scrollTo(0,y);
  }; });
  on('weSubmit', function(){ weSave_({ answers:T.weAns }, function(){ try{ localStorage.removeItem(WE_DRAFT); }catch(e){} T.weAns=null; T.sub='weres'; if(typeof gpConfetti==='function') gpConfetti(); }); });
  var wsh=document.getElementById('weShare'); if(wsh) wsh.onchange=function(){ weSave_({ share:wsh.checked }); };
  on('testLang', function(){ if(typeof khOpen_==='function'){ khOpen_(); S.khTests=true; if(S.kh){ S.kh.area='test'; } render(); } });
  on('mcStartNew', function(){ T.mcNew=null; testsOpen_('mcnew'); });
  document.querySelectorAll('[data-apq]').forEach(function(b){ b.onclick=function(){
    var v=b.getAttribute('data-apq').split('|'); T.apAns['q'+v[0]]=Number(v[1]);
    try{ localStorage.setItem(APEST_DRAFT, JSON.stringify(T.apAns)); }catch(e){}
    var y=window.scrollY; render(); window.scrollTo(0,y);
  }; });
  on('apSubmit', function(){ apestSave_({ answers:T.apAns }, function(){ try{ localStorage.removeItem(APEST_DRAFT); }catch(e){} T.apAns=null; T.sub='apestres'; if(typeof gpConfetti==='function') gpConfetti(); }); });
  var sh=document.getElementById('apShare'); if(sh) sh.onchange=function(){ apestSave_({ share:sh.checked }); };
  document.querySelectorAll('[data-mcstage]').forEach(function(b){ b.onclick=function(){ T.mcNew.stage=b.getAttribute('data-mcstage'); render(); }; });
  on('mcCreate', function(){ var N=T.mcNew; if(!N.partner||!N.stage) return; T.busy=true; render();
    run('mcStart',[S.auth.user,S.auth.pin,{ partnerId:N.partner, counselorId:N.counselor, stage:N.stage, v:3 }],function(d){ mcTake_(d, function(dd){ T.mcOpen=dd.id; T.mcAns=dd.had ? null : {}; T.sub='mcans'; if(dd.had){ var h=(T.mc||[]).filter(function(x){ return x.id===dd.id; })[0]; showMsg(lx_(MC_HAD)); if(h && mcMineDone_(h)) T.sub='home'; } }); }); });
  document.querySelectorAll('[data-mcans]').forEach(function(b){ b.onclick=function(){ T.mcOpen=b.getAttribute('data-mcans'); T.mcAns=null; testsOpen_('mcans'); }; });
  document.querySelectorAll('[data-mcres]').forEach(function(b){ b.onclick=function(){ T.mcOpen=b.getAttribute('data-mcres'); testsOpen_('mcres'); }; });
  document.querySelectorAll('[data-mcq]').forEach(function(b){ b.onclick=function(){
    var v=b.getAttribute('data-mcq').split('|'); T.mcAns['q'+v[0]]=Number(v[1]);
    var y=window.scrollY; render(); window.scrollTo(0,y);
  }; });
  on('mcSubmit', function(){ T.busy=true; render();
    run('mcAnswer',[S.auth.user,S.auth.pin,T.mcOpen,T.mcAns],function(d){ mcTake_(d, function(){ T.mcAns=null; var r=(T.mc||[]).filter(function(x){ return x.id===T.mcOpen; })[0]; T.sub = r && r.both ? 'mcres' : 'home'; if(r && r.both && typeof gpConfetti==='function') gpConfetti(); }); }); });
  document.querySelectorAll('[data-mcbook]').forEach(function(b){ b.onclick=function(){ gpTap(); var id=b.getAttribute('data-mcbook'); libOpen_(); S.libBook=id; render(); window.scrollTo(0,0); }; });
  on('mcDelete', function(){ if(!gpAsk_(t('Delete this check-up and both sets of answers? This can’t be undone.'))) return;
    run('mcDelete',[S.auth.user,S.auth.pin,T.mcOpen],function(d){ mcTake_(d, function(){ T.sub='home'; T.mcOpen=null; }); }); });
  if(typeof bindPeoplePick_==='function') bindPeoplePick_();
}
