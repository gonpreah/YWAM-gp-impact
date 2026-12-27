/* ==================== SOMD: my first 90 days, the skill beside every name, and HR's two lists — beta part 'somd' ====================
   Dec 2026, Uriah: "they will have a 90 day onboarding plan … a checklist … every staff profile to boldly display next to their name what
   their current primary ministry role is and what marketable skill set they're picking … The HR role will monitor who is falling
   short … a most struggling staff list based on app usage and financial debt." api.js "SOMD".
   - My plan (`S.view='somd'`, somdHtml_): seventeen steps in four parts (the first is the rock they learn the app with, 75-learn.js), most ticked by the app itself; the skill plan and the
     fundraising plan are written here. The same page is a mentor's (from the mentee's page) and HR's view of one person (S.so.who).
   - My Home: one card while I'm in it (somdHomeHtml_), in place of "Your first 30 days".
   - HR: My Ministry → HR, and ☰ → HR: **SOMD** (somdHrHtml_) and **Needs help most** (helpHtml_).
   - skTagHtml_(person): their role and the skill they are growing, wherever a name is shown on a page of its own.
   One listener on the document; typing is kept in S.so.d. Words {en, km}; the Khmer is a draft. */
var SK_LIST=[['education','📚','Education','អប់រំ'],['business','💼','Business Management','គ្រប់គ្រងអាជីវកម្ម'],['orgmanagement','🏢','Organizational Management','គ្រប់គ្រងអង្គការ'],['entrepreneurship','🚀','Entrepreneurship','សហគ្រិនភាព'],
  ['accounting','🧮','Accounting','គណនេយ្យ'],['hr','🤝','Human Resources','ធនធានមនុស្ស'],['publicadmin','🏛️','Public Administration','រដ្ឋបាលសាធារណៈ'],['culinary','🍳','Culinary','ធ្វើម្ហូប'],['hospitality','🛏️','Hospitality','បដិសណ្ឋារកិច្ច'],
  ['technician','🔧','Technician','ជាងបច្ចេកទេស'],['music','🎵','Musical Arts','សិល្បៈតន្ត្រី'],['media','🎬','Marketing & Media','ទីផ្សារ និងមេឌៀ'],['intlcomms','🌏','International Communications','ទំនាក់ទំនងអន្តរជាតិ'],['translation','💬','Translation & Interpreting','បកប្រែ និងបកប្រែផ្ទាល់មាត់'],
  ['pastoral','✝️','Pastoral Ministry','ការបម្រើជាគ្រូគង្វាល'],['counseling','🫂','Counseling & Care','ប្រឹក្សា និងការថែទាំ'],['coaching','⚽','Sports Coaching','បង្វឹកកីឡា'],['events','🎪','Event Management','គ្រប់គ្រងកម្មវិធី'],['it','💻','Computers & IT','កុំព្យូទ័រ និងព័ត៌មានវិទ្យា'],['development','🌱','Community Development','អភិវឌ្ឍន៍សហគមន៍']];
var SO_TX={
  title:{en:'My first 90 days',km:'៩០ ថ្ងៃដំបូងរបស់ខ្ញុំ'}, titleOf:{en:'{name}’s first 90 days',km:'៩០ ថ្ងៃដំបូងរបស់ {name}'}, school:{en:'School of Ministry Development (SOMD)',km:'សាលាអភិវឌ្ឍន៍ការបម្រើ (SOMD)'},
  day:{en:'Day {n} of {m}',km:'ថ្ងៃទី {n} នៃ {m}'}, ends:{en:'until {d}',km:'ដល់ {d}'}, done:{en:'{n} of {m} done',km:'រួចរាល់ {n} ក្នុង {m}'}, late:{en:'{n} behind',km:'យឺត {n}'}, ontrack:{en:'On track',km:'ដើរតាមផែនការ'}, by:{en:'by {d}',km:'មុន {d}'}, wasBy:{en:'was due {d}',km:'ត្រូវរួច {d}'},
  p1:{en:'Weeks 1–2 · Get set up',km:'សប្តាហ៍ ១–២ · រៀបចំ'}, p2:{en:'By day 30 · Know where you’re going',km:'ត្រឹមថ្ងៃទី ៣០ · ដឹងទិសដៅ'}, p3:{en:'By day 60 · Learn',km:'ត្រឹមថ្ងៃទី ៦០ · រៀន'}, p4:{en:'By day 90 · Lead',km:'ត្រឹមថ្ងៃទី ៩០ · ដឹកនាំ'},
  i_app:{en:'Your first rock: learn the app',km:'ថ្មធំដំបូង៖ រៀនប្រើកម្មវិធី'}, h_app:{en:'It is on your Projects board and in this week’s goals, with a task for each part of the app. Do each one and tick it yourself.',km:'វានៅលើក្តារគម្រោង និងក្នុងគោលដៅសប្តាហ៍នេះ មានកិច្ចការសម្រាប់ផ្នែកនីមួយៗ។ ធ្វើនីមួយៗ ហើយគូសវាដោយខ្លួនឯង។'}, notSelf:{en:'Someone else has to do this for you.',km:'អ្នកផ្សេងត្រូវធ្វើវាឲ្យអ្នក។'},
  i_skill:{en:'Pick the skill you’re growing here',km:'ជ្រើសជំនាញដែលអ្នកអភិវឌ្ឍនៅទីនេះ'}, i_mentor:{en:'Have a mentor for your 1-on-1s',km:'មានអ្នកណែនាំសម្រាប់ការជួប ១ ទល់ ១'}, i_contract:{en:'Sign your staff contract with HR',km:'ចុះហត្ថលេខាលើកិច្ចសន្យាបុគ្គលិកជាមួយ HR'}, i_papers:{en:'Read and sign every staff paper',km:'អាន និងចុះហត្ថលេខាលើឯកសារបុគ្គលិកទាំងអស់'},
  i_lang:{en:'Take the language level test',km:'ធ្វើតេស្តកម្រិតភាសា'}, i_tests:{en:'Take the four tests: personality, strengths, gifts, energy at work',km:'ធ្វើតេស្តបួន៖ បុគ្គលិកលក្ខណៈ ចំណុចខ្លាំង អំណោយទាន និងថាមពលពេលធ្វើការ'}, i_skillplan:{en:'Write your skill development plan',km:'សរសេរផែនការអភិវឌ្ឍជំនាញរបស់អ្នក'}, i_goals:{en:'Set three goals for the year',km:'ដាក់គោលដៅបីសម្រាប់ឆ្នាំនេះ'},
  i_life:{en:'Finish your life plan',km:'បញ្ចប់ផែនការជីវិតរបស់អ្នក'}, i_fund:{en:'Make your fundraising plan',km:'ធ្វើផែនការរកថវិការបស់អ្នក'}, i_money:{en:'Set up your budget and enter this month',km:'រៀបចំថវិការបស់អ្នក ហើយបញ្ចូលខែនេះ'}, i_read:{en:'Read the books every staff member reads',km:'អានសៀវភៅដែលបុគ្គលិកទាំងអស់អាន'}, i_eos:{en:'EOS training: how we plan, meet and use the app',km:'ការបណ្តុះបណ្តាល EOS៖ របៀបយើងរៀបផែនការ ប្រជុំ និងប្រើកម្មវិធី'},
  i_manage:{en:'Management training',km:'ការបណ្តុះបណ្តាលគ្រប់គ្រង'}, i_project:{en:'Plan and finish one real project',km:'រៀបផែនការ និងបញ្ចប់គម្រោងពិតមួយ'}, i_meet:{en:'Meet your mentor twice a month',km:'ជួបអ្នកណែនាំពីរដងក្នុងមួយខែ'},
  h_life:{en:'Your games, what you hope for at the end, and your 10, 5 and 1 year pictures.',km:'ហ្គេមរបស់អ្នក ក្តីសង្ឃឹមនៅចុងបញ្ចប់ និងរូបភាព ១០ ៥ និង ១ ឆ្នាំ។'}, h_quiz:{en:'Read each one, then get at least two of its three quiz questions right.',km:'អានសៀវភៅនីមួយៗ រួចឆ្លើយត្រូវយ៉ាងតិចពីរក្នុងសំណួរបី។'},
  h_project:{en:'On the Projects board: your own project, with at least three tasks finished, marked done. Then your mentor signs it off.',km:'លើក្តារគម្រោង៖ គម្រោងរបស់អ្នក ដែលមានកិច្ចការយ៉ាងតិចបីបានបញ្ចប់ ហើយសម្គាល់ថារួច។ បន្ទាប់មកអ្នកណែនាំបញ្ជាក់។'}, h_meet:{en:'Six in ninety days. This month: {n} of 2.',km:'ប្រាំមួយដងក្នុងកៅសិបថ្ងៃ។ ខែនេះ៖ {n} ក្នុង ២។'}, h_fund:{en:'Three parts: a monthly goal, ten people to ask, and how you’ll ask them.',km:'បីផ្នែក៖ គោលដៅប្រចាំខែ មនុស្សដប់នាក់ដែលត្រូវសុំ និងរបៀបសុំពួកគេ។'}, h_money:{en:'At least three budget lines, and what you really spent this month. Only you see the amounts.',km:'យ៉ាងតិចបីបន្ទាត់ថវិកា និងអ្វីដែលអ្នកពិតជាចំណាយខែនេះ។ មានតែអ្នកឃើញចំនួន។'},
  goSup:{en:'Goal and people to ask',km:'គោលដៅ និងមនុស្សដែលត្រូវសុំ'}, open:{en:'Open',km:'បើក'}, write:{en:'Write it',km:'សរសេរ'}, change:{en:'Change it',km:'កែ'}, projOn:{en:'“{t}” is on its way',km:'“{t}” កំពុងដំណើរការ'}, projReady:{en:'“{t}” is finished — waiting for your mentor to sign it off',km:'“{t}” បានបញ្ចប់ — រង់ចាំអ្នកណែនាំបញ្ជាក់'}, projSigned:{en:'Signed off by {name}',km:'បញ្ជាក់ដោយ {name}'},
  sign:{en:'Sign off “{t}”',km:'បញ្ជាក់ “{t}”'}, unsign:{en:'Take the sign-off back',km:'ដកការបញ្ជាក់វិញ'}, hand:{en:'ticked by {name}',km:'គូសដោយ {name}'}, tick:{en:'Tick by hand',km:'គូសដោយដៃ'}, untick:{en:'Take the tick off',km:'ដកការគូស'},
  f_now:{en:'Where am I with this skill now?',km:'ឥឡូវនេះខ្ញុំនៅត្រង់ណាជាមួយជំនាញនេះ?'}, f_goal:{en:'What will I be able to do in 90 days?',km:'ក្នុង ៩០ ថ្ងៃ ខ្ញុំនឹងអាចធ្វើអ្វី?'}, f_year:{en:'And in a year?',km:'ហើយក្នុងមួយឆ្នាំ?'}, f_how:{en:'How will I learn it? Which ministry work will I practise it in?',km:'ខ្ញុំនឹងរៀនវាយ៉ាងណា? ខ្ញុំនឹងហ្វឹកហាត់ក្នុងការងារបម្រើណា?'}, f_who:{en:'Who will train me?',km:'អ្នកណានឹងបង្រៀនខ្ញុំ?'},
  g_how:{en:'How will I ask people, and what will I tell them?',km:'ខ្ញុំនឹងសុំមនុស្សយ៉ាងណា ហើយនឹងប្រាប់គេអ្វី?'}, g_who:{en:'Who will I ask first?',km:'អ្នកណាខ្ញុំនឹងសុំមុនគេ?'}, g_when:{en:'By when, and what will I do each week?',km:'មុនពេលណា ហើយខ្ញុំនឹងធ្វើអ្វីរៀងរាល់សប្តាហ៍?'}, sees:{en:'You, your mentor and HR can read this.',km:'អ្នក អ្នកណែនាំរបស់អ្នក និង HR អាចអានវា។'},
  save:{en:'Save',km:'រក្សាទុក'}, cancel:{en:'Cancel',km:'បោះបង់'}, saved:{en:'Saved',km:'បានរក្សាទុក'}, fill:{en:'Answer the questions first.',km:'សូមឆ្លើយសំណួរជាមុនសិន។'}, failed:{en:'Could not save. Try again.',km:'មិនអាចរក្សាទុកបានទេ។ សូមព្យាយាមម្តងទៀត។'},
  loading:{en:'Loading…',km:'កំពុងផ្ទុក…'}, noload:{en:'Could not load this.',km:'មិនអាចផ្ទុកបានទេ។'}, again:{en:'Try again',km:'ព្យាយាមម្តងទៀត'}, none:{en:'There is no 90-day plan for you right now. HR can start one.',km:'ឥឡូវនេះមិនមានផែនការ ៩០ ថ្ងៃសម្រាប់អ្នកទេ។ HR អាចចាប់ផ្តើមបាន។'}, back:{en:'Back',km:'ត្រឡប់'}, next:{en:'Next: {t}',km:'បន្ទាប់៖ {t}'},
  allDone:{en:'Everything is done. HR will finish it with you.',km:'អ្វីៗរួចរាល់ហើយ។ HR នឹងបញ្ចប់វាជាមួយអ្នក។'}, overMine:{en:'Your 90 days are over. HR will talk with you about what is left.',km:'៩០ ថ្ងៃរបស់អ្នកបានចប់។ HR នឹងនិយាយជាមួយអ្នកអំពីអ្វីដែលនៅសល់។'}, fin:{en:'Finished on {d}. Well done!',km:'បានបញ្ចប់នៅ {d}។ ធ្វើបានល្អ!'},
  skill:{en:'The skill I’m growing',km:'ជំនាញដែលខ្ញុំកំពុងអភិវឌ្ឍ'}, skillHint:{en:'One skill you can carry into any job. Your team sees it beside your name.',km:'ជំនាញមួយដែលអ្នកអាចយកទៅប្រើក្នុងការងារណាក៏បាន។ ក្រុមរបស់អ្នកឃើញវានៅក្បែរឈ្មោះអ្នក។'}, pick:{en:'Pick one…',km:'ជ្រើសមួយ…'}, other:{en:'Another skill…',km:'ជំនាញផ្សេង…'}, otherIn:{en:'Name the skill',km:'ដាក់ឈ្មោះជំនាញ'}, noSkill:{en:'No skill picked yet',km:'មិនទាន់ជ្រើសជំនាញ'}, leads:{en:'Leads {m}',km:'ដឹកនាំ {m}'},
  hrTitle:{en:'SOMD: the first 90 days',km:'SOMD៖ ៩០ ថ្ងៃដំបូង'}, hrSub:{en:'New staff start by themselves on their first day. Add anyone else who needs it.',km:'បុគ្គលិកថ្មីចាប់ផ្តើមដោយខ្លួនឯងនៅថ្ងៃដំបូង។ បន្ថែមអ្នកផ្សេងដែលត្រូវការ។'}, decide:{en:'Waiting for your decision',km:'រង់ចាំការសម្រេចរបស់អ្នក'}, going:{en:'In their 90 days',km:'ក្នុង ៩០ ថ្ងៃ'}, finished:{en:'Finished',km:'បានបញ្ចប់'}, nobody:{en:'Nobody is in it yet.',km:'មិនទាន់មានអ្នកណានៅក្នុងនោះទេ។'},
  s_over:{en:'90 days are over',km:'៩០ ថ្ងៃបានចប់'}, s_ready:{en:'Everything done',km:'រួចរាល់ទាំងអស់'}, add:{en:'Add someone',km:'បន្ថែមមនុស្ស'}, addWho:{en:'Who?',km:'អ្នកណា?'}, addFrom:{en:'First day',km:'ថ្ងៃដំបូង'}, addGo:{en:'Start their 90 days',km:'ចាប់ផ្តើម ៩០ ថ្ងៃរបស់គេ'}, inSomd:{en:'In SOMD on the structure',km:'ក្នុង SOMD លើរចនាសម្ព័ន្ធ'},
  extend:{en:'Give 30 more days',km:'ផ្តល់ ៣០ ថ្ងៃទៀត'}, pip:{en:'Start an improvement plan',km:'ចាប់ផ្តើមផែនការកែលម្អ'}, finish:{en:'Finish it 🎓',km:'បញ្ចប់វា 🎓'}, reopen:{en:'Open it again',km:'បើកវាវិញ'}, remove:{en:'Take them out',km:'ដកគេចេញ'}, removeAsk:{en:'Take {name} out of SOMD? What they wrote is kept.',km:'ដក {name} ចេញពី SOMD? អ្វីដែលគេបានសរសេរនៅតែរក្សាទុក។'}, finAsk:{en:'{n} steps are not done. Finish it anyway?',km:'{n} ជំហានមិនទាន់រួច។ បញ្ចប់វាទោះយ៉ាងណា?'}, hrBox:{en:'HR',km:'HR'},
  books:{en:'Books everyone reads',km:'សៀវភៅដែលអ្នកទាំងអស់អាន'}, b_read:{en:'Reading',km:'ការអាន'}, b_eos:{en:'EOS training',km:'ការបណ្តុះបណ្តាល EOS'}, b_manage:{en:'Management training',km:'ការបណ្តុះបណ្តាលគ្រប់គ្រង'}, bAdd:{en:'Add a book…',km:'បន្ថែមសៀវភៅ…'},
  helpTab:{en:'Needs help',km:'ត្រូវជំនួយ'}, helpTitle:{en:'Needs help most',km:'ត្រូវការជំនួយបំផុត'}, helpSub:{en:'Staff who have hardly used the app in the last 30 days, or who owe the base money. Use it to know who to go and see.',km:'បុគ្គលិកដែលស្ទើរតែមិនប្រើកម្មវិធីក្នុង ៣០ ថ្ងៃចុងក្រោយ ឬជំពាក់ប្រាក់មូលដ្ឋាន។ ប្រើវាដើម្បីដឹងថាត្រូវទៅជួបអ្នកណា។'}, sBoth:{en:'Both',km:'ទាំងពីរ'}, sUse:{en:'App use',km:'ការប្រើកម្មវិធី'}, sDebt:{en:'Money owed',km:'ប្រាក់ជំពាក់'},
  use:{en:'{n} of 30 days in the app',km:'{n} ក្នុង ៣០ ថ្ងៃក្នុងកម្មវិធី'}, never:{en:'Not in the app for 30 days',km:'មិនបានប្រើកម្មវិធី ៣០ ថ្ងៃ'}, owes:{en:'Owes {a}',km:'ជំពាក់ {a}'}, old:{en:'{a} of it over 3 months',km:'{a} លើសពី ៣ ខែ'}, oo:{en:'{n} 1-on-1s in 30 days',km:'ជួប ១ ទល់ ១ {n} ដងក្នុង ៣០ ថ្ងៃ'}, noMentor:{en:'No mentor',km:'គ្មានអ្នកណែនាំ'}, hasMentor:{en:'Mentor: {name}',km:'អ្នកណែនាំ៖ {name}'}, somdLate:{en:'{n} behind in SOMD',km:'យឺត {n} ក្នុង SOMD'}, fresh:{en:'New here',km:'ថ្មីនៅទីនេះ'},
  ok:{en:'Doing fine',km:'ល្អ'}, note:{en:'What did you talk about, and what happens next?',km:'អ្នកបាននិយាយអំពីអ្វី ហើយអ្វីបន្ទាប់?'}, noteSave:{en:'Save the note',km:'រក្សាទុកកំណត់ចំណាំ'}, profile:{en:'Open their profile',km:'បើកប្រវត្តិរូប'}, asOf:{en:'Money owed is from the finance tool’s report of {d}.',km:'ប្រាក់ជំពាក់មកពីរបាយការណ៍ហិរញ្ញវត្ថុ {d}។'}, noReport:{en:'The finance tool has no report of what people owe yet, so only app use counts.',km:'ឧបករណ៍ហិរញ្ញវត្ថុមិនទាន់មានរបាយការណ៍ប្រាក់ជំពាក់ ដូច្នេះរាប់តែការប្រើកម្មវិធី។'},
  helpFine:{en:'🔒 HR, this campus’s leadership and admins only. Health check-ins are private and are never part of this. A low number can have a good reason, like being away or having a broken phone — ask first.',km:'🔒 សម្រាប់តែ HR ថ្នាក់ដឹកនាំសាខានេះ និងអ្នកគ្រប់គ្រង។ ការពិនិត្យសុខភាពជារឿងឯកជន ហើយមិនដែលរាប់បញ្ចូលទេ។ លេខទាបអាចមានហេតុផលល្អ ដូចជាមិននៅ ឬទូរស័ព្ទខូច — សូមសួរជាមុន។'}, noHr:{en:'Ask an admin to tick “HR access” on your account to see SOMD and who needs help.',km:'សូមសុំអ្នកគ្រប់គ្រងគូស “HR access” លើគណនីរបស់អ្នក ដើម្បីមើល SOMD និងអ្នកដែលត្រូវការជំនួយ។'},
  bell:{en:'{n} people have reached day 90 in SOMD. Decide what happens next.',km:'មនុស្ស {n} នាក់បានដល់ថ្ងៃទី ៩០ ក្នុង SOMD។ សម្រេចអ្វីបន្ទាប់។'}, bellMine:{en:'{n} steps of your first 90 days are behind. Next: {t}',km:'{n} ជំហាននៃ ៩០ ថ្ងៃដំបូងរបស់អ្នកយឺត។ បន្ទាប់៖ {t}'}, mentee:{en:'Their first 90 days',km:'៩០ ថ្ងៃដំបូងរបស់គេ'}
};
/* growing that skill, quarter by quarter (Dec 2026, Uriah). Khmer drafts. */
var SKQ_TX={
  t:{en:'Growing it',km:'អភិវឌ្ឍវា'}, grow:{en:'In {q}, I’ll grow it by…',km:'ក្នុង {q} ខ្ញុំនឹងអភិវឌ្ឍវាដោយ…'}, ph:{en:'One thing you will really do. For example: edit one video every week.',km:'រឿងមួយដែលអ្នកនឹងធ្វើពិតប្រាកដ។ ឧទាហរណ៍៖ កាត់តវីដេអូមួយរៀងរាល់សប្តាហ៍។'},
  rate:{en:'How strong am I at it now?',km:'ឥឡូវនេះខ្ញុំខ្លាំងប៉ុណ្ណាក្នុងជំនាញនេះ?'}, lo:{en:'1 = just starting',km:'១ = ទើបចាប់ផ្តើម'}, hi:{en:'10 = I could teach it',km:'១០ = ខ្ញុំអាចបង្រៀនបាន'},
  did:{en:'Did I do it?',km:'តើខ្ញុំបានធ្វើវាទេ?'}, yes:{en:'Done',km:'បានធ្វើ'}, no:{en:'Not done',km:'មិនបានធ្វើ'}, see:{en:'You and your mentor see this.',km:'អ្នក និងអ្នកណែនាំរបស់អ្នកឃើញវា។'},
  hist:{en:'Quarter by quarter',km:'ពីមួយត្រីមាសទៅមួយត្រីមាស'}, ofT:{en:'The skill they’re growing',km:'ជំនាញដែលគេកំពុងអភិវឌ្ឍ'}, none:{en:'Nothing written for {q} yet. A good thing to talk about in your next 1-on-1.',km:'មិនទាន់មានអ្វីសរសេរសម្រាប់ {q} ទេ។ ជារឿងល្អសម្រាប់និយាយក្នុងការជួប ១ ទល់ ១ លើកក្រោយ។'}, open:{en:'Not marked yet',km:'មិនទាន់គូស'}, need:{en:'Write what you will do, or pick a number.',km:'សូមសរសេរអ្វីដែលអ្នកនឹងធ្វើ ឬជ្រើសលេខមួយ។'}
};
var SO_PARTS=[['p1',['app','skill','mentor','contract','papers','lang','tests']],['p2',['skillplan','goals','life','fund','money']],['p3',['read','eos']],['p4',['manage','project','meet']]];
var SO_FORMS={ skillplan:[['now','f_now'],['goal','f_goal'],['year','f_year'],['how','f_how'],['who','f_who']], fund:[['how','g_how'],['who','g_who'],['when','g_when']] };
function so_(k, v){ var x=SO_TX[k]||{en:k}, s=LANG==='km' && x.km ? x.km : x.en; Object.keys(v||{}).forEach(function(i){ s=s.split('{'+i+'}').join(v[i]); }); return s; }
function soOn_(){ return typeof featureOn_==='function' && featureOn_('somd') && !!S.me && !S.guest && !S.student && !S.board && !S.teamApp && !S.demo; }
S.somd=null;   // the boot's glance: {mine, over}
function soFresh_(){ return { who:'', from:'week', plan:undefined, err:false, busy:false, form:'', d:{}, camp:'', hr:null, hrErr:false, help:null, helpErr:false, sort:'both', user:'' }; }
S.so=soFresh_();
function soT_(){ var u=(S.auth&&S.auth.user)||''; if(S.so.user!==u){ S.so=soFresh_(); S.so.user=u; } return S.so; }   // a shared phone never shows the last person's
function sdDate_(iso){ return iso ? shortDay_(new Date(iso.slice(0,10)+'T12:00:00')) : ''; }

/* ---------- the skill, and the role beside a name ---------- */
function skName_(v){
  v=String(v||''); if(v.indexOf('c:')===0) return '⭐ '+v.slice(2);
  var x=SK_LIST.filter(function(s){ return s[0]===v; })[0]; return x ? x[1]+' '+(LANG==='km' ? x[3] : x[2]) : '';
}
function skRole_(p){
  if(!p) return '';
  if(gpHomeIs_(p)) return gpHomeLine_(p);
  var ti=orgTitleOf_(p); if(ti) return orgTitleText_(ti);
  var m=p.ministry || p.dept; if(!m) return '';
  return (p.leads||[]).indexOf(p.dept+'|'+p.ministry)>-1 ? so_('leads',{m:t(m)}) : t(m);
}
function skTagHtml_(p, small){
  if(!soOn_() || !p) return '';
  var r=skRole_(p), s=skName_(p.skill);
  return '<div class="skTag'+(small ? ' small' : '')+'">'+(r ? '<b class="skRole">'+esc(r)+'</b>' : '')+(s ? '<b class="skSkill">'+esc(s)+'</b>' : small ? '' : '<span class="skNone">'+esc(so_('noSkill'))+'</span>')+'</div>';
}
function skPickHtml_(id){
  var v=S.me.skill||'', T=soT_(), typed=T.d.skOther!==undefined ? T.d.skOther : v.indexOf('c:')===0 ? v.slice(2) : null, open=typed!==null;
  return '<select id="'+id+'" data-soskill aria-label="'+esc(so_('skill'))+'"><option value="">'+esc(so_('pick'))+'</option>'+SK_LIST.map(function(s){ return '<option value="'+s[0]+'"'+(v===s[0] && T.d.skOther===undefined ? ' selected' : '')+'>'+esc(s[1]+' '+(LANG==='km' ? s[3] : s[2]))+'</option>'; }).join('')+
    '<option value="c:"'+(open ? ' selected' : '')+'>'+esc(so_('other'))+'</option></select>'+
    (open ? '<div class="soRow"><input type="text" maxlength="40" data-sod="skOther" value="'+esc(typed)+'" placeholder="'+esc(so_('otherIn'))+'" aria-label="'+esc(so_('otherIn'))+'"><button class="btn small" data-so="skillOther">'+esc(so_('save'))+'</button></div>' : '');
}
function skCardHtml_(){   // Profile & settings
  if(!soOn_()) return '';
  return '<div class="card" id="skCard"><b>🎯 '+esc(so_('skill'))+'</b>'+betaTag_('somd')+'<p class="hint" style="margin:4px 0 8px">'+esc(so_('skillHint'))+'</p>'+skPickHtml_('skSel')+skqHtml_()+'</div>';
}
/* ---------- growing it, quarter by quarter: what I will do, my own 1-10, and done or not (saveMySkillQuarter) ----------
   S.me.skillQ = {'2027-Q1': {skill, grow, rate, done}}; typing is kept in S.so.d until it is saved. */
function skq_(k, v){ var x=SKQ_TX[k], s=LANG==='km' && x.km ? x.km : x.en; Object.keys(v||{}).forEach(function(i){ s=s.split('{'+i+'}').join(v[i]); }); return s; }
function skqKey_(Q){ return Q.year+'-Q'+Q.q; }
function skqPrev_(){ var Q=rkQ_('now'); return Q.q===1 ? { year:Q.year-1, q:4 } : { year:Q.year, q:Q.q-1 }; }
function skqName_(k){ var a=String(k).split('-Q'); return 'Q'+a[1]+' '+a[0]; }
function skqMarkHtml_(k, r){
  return '<div class="skqDid"><span>'+esc(skq_('did'))+'</span>'+[['yes','✓ '],['no','']].map(function(o){ var on=r.done===o[0]; return '<button class="skqBtn '+o[0]+(on ? ' on' : '')+'" aria-pressed="'+on+'" data-so="skqDone|'+k+'|'+(on ? '' : o[0])+'">'+o[1]+esc(skq_(o[0]))+'</button>'; }).join('')+'</div>';
}
function skqHistHtml_(all, skip){   // the quarters already written, the newest first
  var ks=Object.keys(all||{}).filter(function(k){ return k!==skip && (all[k].grow || all[k].rate); }).sort().reverse(); if(!ks.length) return '';
  return '<div class="skqHist"><b>'+esc(skq_('hist'))+'</b>'+ks.map(function(k){ var r=all[k];
    return '<div class="skqRow" data-skqrow="'+esc(k)+'"><div class="skqTop"><b>'+esc(skqName_(k))+'</b><span>'+esc(skName_(r.skill))+'</span>'+(r.rate ? '<b class="skqN">'+r.rate+'/10</b>' : '')+'</div>'+
      (r.rate ? '<div class="skqBar"><i style="width:'+r.rate*10+'%"></i></div>' : '')+
      (r.grow ? '<p>'+(r.done==='yes' ? '✓ ' : '')+esc(r.grow)+(r.done==='no' ? ' <small>· '+esc(skq_('no'))+'</small>' : '')+'</p>' : '')+'</div>'; }).join('')+'</div>';
}
function skqHtml_(){
  if(!S.me.skill) return '';
  var T=soT_(), all=S.me.skillQ||{}, now=skqKey_(rkQ_('now')), nxt=skqKey_(rkQ_('next')), prev=skqKey_(skqPrev_()), k=T.skq===nxt ? nxt : now, r=all[k]||{}, p=all[prev];
  var grow=T.d['skq.grow.'+k]!==undefined ? T.d['skq.grow.'+k] : r.grow||'', rate=T.d['skq.rate.'+k]!==undefined ? T.d['skq.rate.'+k] : r.rate||0;
  var h='<div class="skq" id="skQuarter"><b>🌱 '+esc(skq_('t'))+'</b>';
  if(p && p.grow && !p.done) h+='<div class="skqLast" id="skqLast"><small>'+esc(skqName_(prev))+'</small><p>'+esc(p.grow)+'</p>'+skqMarkHtml_(prev, p)+'</div>';   // last quarter's, still to mark
  h+='<div class="campusSeg">'+[now,nxt].map(function(x){ return '<button class="campusBtn'+(x===k ? ' on' : '')+'" aria-pressed="'+(x===k)+'" data-so="skq|'+x+'">'+esc(skqName_(x))+'</button>'; }).join('')+'</div>'+
    '<label class="f" for="skqGrow">'+esc(skq_('grow',{q:skqName_(k)}))+'</label><textarea id="skqGrow" rows="2" maxlength="300" data-sod="skq.grow.'+k+'" placeholder="'+esc(skq_('ph'))+'">'+esc(grow)+'</textarea>'+
    '<div class="f skqLbl" id="skqRateL">'+esc(skq_('rate'))+'</div><div class="skqRate" role="group" aria-labelledby="skqRateL">'+[1,2,3,4,5,6,7,8,9,10].map(function(n){ return '<button class="'+(n===rate ? 'on' : n<rate ? 'in' : '')+'" aria-pressed="'+(n===rate)+'" data-so="skqRate|'+k+'|'+n+'">'+n+'</button>'; }).join('')+'</div>'+
    '<div class="skqEnds"><small>'+esc(skq_('lo'))+'</small><small>'+esc(skq_('hi'))+'</small></div>'+
    '<button class="btn small" data-so="skqSave|'+k+'">'+esc(so_('save'))+'</button>'+
    (k===now && r.grow ? skqMarkHtml_(k, r) : '')+'<p class="hint">🔒 '+esc(skq_('see'))+'</p>';
  return h+skqHistHtml_(all, k)+'</div>';
}
function skqSend_(k, x, then){
  var T=soT_(), a=k.split('-Q'), body={ year:Number(a[0]), q:Number(a[1]) }; if(T.skqBusy) return; T.skqBusy=true; Object.keys(x).forEach(function(f){ body[f]=x[f]; });
  run('saveMySkillQuarter',[S.auth.user,S.auth.pin,body],function(d){ T.skqBusy=false; if(!d || !d.ok){ showMsg(so_('failed')); return; } S.me.skillQ=d.skillQ; if(then) then(); showMsg(so_('saved')); render(); }, function(){ T.skqBusy=false; showMsg(so_('failed')); });
}
/* a mentor's look at it, on their mentee's page */
function skqMenteeHtml_(m){
  if(!soOn_() || !m) return ''; var all=m.skillQ||{}, now=skqKey_(rkQ_('now')), nxt=skqKey_(rkQ_('next')), sk=m.skill||(personOf(m.id)||{}).skill; if(!sk) return '';
  var blank=!(all[now]&&all[now].grow) && !(all[nxt]&&all[nxt].grow);
  return '<div class="card" id="skqMentee"><b>🌱 '+esc(skq_('ofT'))+'</b>'+betaTag_('somd')+'<p class="sub" style="margin:4px 0 0">'+esc(skName_(sk))+'</p>'+(blank ? '<p class="hint">'+esc(skq_('none',{q:skqName_(now)}))+'</p>' : '')+skqHistHtml_(all, '')+'</div>';
}
function skSave_(v){
  run('saveMySkill',[S.auth.user,S.auth.pin,v],function(d){
    if(!d || !d.ok){ showMsg(so_('failed')); return; }
    S.me.skill=d.skill; var r=personOf(S.me.id); if(r) r.skill=d.skill; delete soT_().d.skOther; showMsg(so_('saved'));
    if(S.view==='somd') soLoad_(); render();
  }, function(){ showMsg(so_('failed')); });
}

/* ---------- one person's plan ---------- */
function soLoad_(){
  var T=soT_(); T.err=false;
  var who=T.who; T.loading=true;
  run('somdGet',[S.auth.user,S.auth.pin,who],function(d){ T.loading=false; if(T.who!==who) return; if(d && d.ok) soTake_(d); else T.err=true; if(S.view==='somd') render(); },
    function(){ T.loading=false; T.err=true; if(S.view==='somd') render(); });
}
function soTake_(d){ var T=soT_(); T.plan=d.plan; if(d.plan && d.plan.self && S.somd && S.somd.mine){ var p=d.plan; S.somd.mine={ day:p.day, end:p.end, extra:p.extra, learn:{ made:p.learn.made, n:p.learn.n, of:p.learn.of }, done:p.done, total:p.total, late:p.late, state:p.state, next:(p.items.filter(function(i){ return !i.done; })[0]||{}).id||'' }; } }
function soOpen_(who, from){ var T=soT_(); if(from==='hr') T.hrView=S.view; T.who=who||''; T.from=from||'week'; T.plan=undefined; T.err=false; T.form=''; S.view='somd'; soLoad_(); render(); window.scrollTo(0,0); }
function soBarHtml_(p){
  var pc=Math.round(p.done/p.total*100);
  return '<div class="pBar"><div class="pBarTop"><b>'+esc(so_('done',{n:p.done,m:p.total}))+'</b><span>'+pc+'%</span></div><div class="pTrack"><div class="pFill" style="left:0;width:'+pc+'%;background:var(--accent)"></div></div></div>';
}
function soDayLine_(p){ return so_('day',{ n:Math.min(p.day, 90+(p.extra||0)), m:90+(p.extra||0) })+' · '+so_('ends',{d:sdDate_(p.end)}); }
var _soLibT=null;
function soLib_(){   // the books' names: load the Library once, and draw again when it is here (it only redraws its own pages)
  if(typeof GP_LIBRARY!=='undefined') return true;
  libLoad_();
  if(!_soLibT) _soLibT=setInterval(function(){ if(typeof GP_LIBRARY==='undefined' && !S.libError) return; clearInterval(_soLibT); _soLibT=null; if(typeof GP_LIBRARY!=='undefined' && !document.getElementById('soForm') && document.querySelector('.soPart,#soHr')) render(); }, 250);
  return false;
}
function soBooksHtml_(ids, open){
  if(!soLib_()) return '';
  var read=open ? libRead_() : null;
  return '<div class="soBooks">'+ids.map(function(id){ var b=GP_LIBRARY.books.filter(function(x){ return x.id===id; })[0]; if(!b) return '';
    return open ? '<button class="chip" data-so="book|'+esc(id)+'">'+(read && read[id] ? '✓ ' : '📖 ')+esc(libTitle_(b))+'</button>' : '<span class="chip">'+esc(libTitle_(b))+'</span>'; }).join('')+'</div>';
}
function soFormHtml_(id, rec){
  var T=soT_(), h='<div class="soForm" id="soForm">';
  SO_FORMS[id].forEach(function(f){ var k=id+'.'+f[0]; h+='<label class="f" for="so_'+f[0]+'">'+esc(so_(f[1]))+'</label><textarea id="so_'+f[0]+'" rows="2" maxlength="1200" data-sod="'+k+'">'+esc(T.d[k]!==undefined ? T.d[k] : (rec && rec[f[0]])||'')+'</textarea>'; });
  return h+'<p class="hint">👁 '+esc(so_('sees'))+'</p><div class="btnRow"><button class="btn" data-so="formSave|'+id+'">'+esc(so_('save'))+'</button><button class="btn ghost" data-so="formOff">'+esc(so_('cancel'))+'</button></div></div>';
}
function soReadHtml_(id, rec){
  return '<div class="soText">'+SO_FORMS[id].map(function(f){ return rec[f[0]] ? '<div><small>'+esc(so_(f[1]))+'</small><p>'+esc(rec[f[0]])+'</p></div>' : ''; }).join('')+'</div>';
}
function soItemHtml_(p, i){
  var T=soT_(), id=i.id, me=p.self, h='', rec=p.texts[id], note='';
  var cnt=i.of>1 && !i.done && id!=='project' ? ' · '+i.n+'/'+i.of : '';
  h+='<div class="soItem'+(i.done ? ' done' : i.late ? ' late' : '')+'" data-soitem="'+id+'"><span class="f30Tick" aria-hidden="true">'+(i.done ? '✓' : '')+'</span><div class="soBody"><b>'+esc(so_('i_'+id))+'</b>'+
    '<small>'+esc(i.done ? (i.hand ? so_('hand',{name:i.hand}) : id==='skill' ? skName_(p.skill) : id==='mentor' && p.mentor ? p.mentor.name : '') : (i.late ? '⚠️ '+so_('wasBy',{d:sdDate_(i.by)}) : so_('by',{d:sdDate_(i.by)}))+cnt)+'</small>';
  if(id==='meet') note=so_('h_meet',{n:p.meetsMonth});
  else if(!i.done && SO_TX['h_'+id]) note=so_('h_'+id);
  else if(!i.done && (id==='eos' || id==='manage')) note=so_('h_quiz');
  if(note) h+='<p class="hint">'+esc(note)+'</p>';
  if(id==='app' && !i.done && typeof learnPlanHtml_==='function') h+=learnPlanHtml_(p);
  if(id==='skill' && me && !i.done) h+=skPickHtml_('soSkill');
  if(id==='read' || id==='eos' || id==='manage') h+=soBooksHtml_(p.books[id], me);
  if(id==='project' && p.project && !i.done) h+='<p class="soLine">'+esc(so_(p.project.ready ? 'projReady' : 'projOn',{t:p.project.title}))+'</p>';
  if(id==='project' && p.signed) h+='<p class="soLine">✍️ '+esc(so_('projSigned',{name:p.signed.byName}))+'</p>';
  if(SO_FORMS[id]){ if(me && T.form===id) h+=soFormHtml_(id, rec); else if(rec) h+='<details class="soMore"><summary>'+esc(so_('open'))+'</summary>'+soReadHtml_(id, rec)+'</details>'; }
  h+='<div class="sdActs">';
  if(me){
    if(SO_FORMS[id] && T.form!==id) h+='<button class="btn small'+(rec ? ' ghost' : '')+'" data-so="form|'+id+'">'+esc(so_(rec ? 'change' : 'write'))+'</button>';
    if(id==='fund') h+='<button class="btn small ghost" data-so="go|support">'+esc(so_('goSup'))+'</button>';
    if(!i.done && ['mentor','contract','papers','lang','tests','goals','life','money','project','meet'].indexOf(id)>-1) h+='<button class="btn small ghost" data-so="go|'+id+'">'+esc(so_('open'))+' ›</button>';
  }
  if(id==='project' && p.canSign){
    if(p.signed) h+='<button class="linkbtn inline" data-so="sign|0">'+esc(so_('unsign'))+'</button>';
    else if(p.project && p.project.ready) h+='<button class="btn small" data-so="sign|1">✍️ '+esc(so_('sign',{t:p.project.title}))+'</button>';
  }
  if(p.hr && (i.hand!==undefined || !i.done)) h+='<button class="linkbtn inline" data-so="hand|'+id+'|'+(i.hand!==undefined ? 0 : 1)+'">'+esc(so_(i.hand!==undefined ? 'untick' : 'tick'))+'</button>';
  return h+'</div></div></div>';
}
function somdHtml_(){
  var T=soT_(), back='<button class="linkbtn" data-so="back" style="text-align:left;text-decoration:none">← '+esc(so_('back'))+'</button>';
  if(T.err) return back+'<div class="card"><p>'+esc(so_('noload'))+'</p><button class="btn ghost" data-so="reload">'+esc(so_('again'))+'</button></div>';
  if(T.plan===undefined){ if(!T.loading) setTimeout(function(){ if(S.view==='somd' && soT_().plan===undefined && !soT_().loading) soLoad_(); }, 0); return back+'<div class="card"><p class="hint">'+esc(so_('loading'))+'</p></div>'; }
  var p=T.plan; if(!p) return back+'<div class="card" id="soNone"><p>'+esc(so_('none'))+'</p></div>';
  var by={}; p.items.forEach(function(i){ by[i.id]=i; });
  var h=back+'<h2>🎓 '+esc(p.self ? so_('title') : so_('titleOf',{name:p.name.split(' ')[0]}))+'</h2><p class="sub">'+esc(so_('school'))+betaTag_('somd')+'</p><div class="card" id="soHead" data-sostate="'+p.state+'">'+
    (p.self ? '' : '<div class="pcard">'+avatarHtml(p)+'<div><div class="pname">'+esc(p.name)+'</div>'+skTagHtml_(personOf(p.id)||p)+'</div></div>')+
    '<div class="soDay"><b>'+esc(soDayLine_(p))+'</b>'+(p.finishedAt ? '' : '<span class="soPill'+(p.late ? ' late' : '')+'">'+esc(p.late ? so_('late',{n:p.late}) : so_('ontrack'))+'</span>')+'</div>'+soBarHtml_(p)+
    (p.finishedAt ? '<p>🎓 '+esc(so_('fin',{d:sdDate_(p.finishedAt)}))+'</p>' : p.self && p.state==='ready' ? '<p>🎉 '+esc(so_('allDone'))+'</p>' : p.self && p.state==='over' ? '<p>'+esc(so_('overMine'))+'</p>' : '')+(p.hr ? soHrActsHtml_(p) : '')+'</div>';
  SO_PARTS.forEach(function(g){ h+='<h3>'+esc(so_(g[0]))+'</h3><div class="card soPart">'+g[1].map(function(id){ return soItemHtml_(p, by[id]); }).join('')+'</div>'; });
  return h;
}
function soGo_(k){
  var to=function(v){ S.view=v; render(); window.scrollTo(0,0); };
  if(k==='mentor'){ to('profile'); var e=document.getElementById('p_mentor'); if(e) e.scrollIntoView({ block:'center' }); }
  else if(k==='contract' || k==='papers'){ S.myc=null; to('mycontract'); }
  else if(k==='lang'){ S.kh.area='test'; khOpen_(); }
  else if(k==='tests') to('tests');
  else if(k==='goals'){ S.goalsTab='goals'; to('goals'); }
  else if(k==='life') jpOpen_('game');
  else if(k==='support') mfOpen_('support');
  else if(k==='money') mfOpen_('budget');
  else if(k==='project'){ if(featureOn_('projects')) pjOpen_('projects','me'); else to('tasks'); }
  else if(k==='meet'){ S.mentee=null; to('mentor'); }
}
/* My Home: one card while I'm in it */
function somdHomeHtml_(){
  var g=soOn_() && S.somd && S.somd.mine; if(!g) return '';
  return '<button class="card soHome" id="soHome" data-so="mine"><span class="soHomeTop"><b>🎓 '+esc(so_('title'))+'</b><span class="soPill'+(g.late ? ' late' : '')+'">'+esc(g.late ? so_('late',{n:g.late}) : so_('ontrack'))+'</span></span>'+
    '<span class="hint">'+esc(soDayLine_(g))+'</span>'+soBarHtml_(g)+(g.next ? '<span>'+esc(so_('next',{t:so_('i_'+g.next)}))+' ›</span>' : '')+'</button>';
}
function somdMenteeHtml_(m){   // a mentor's page of someone: a way into their plan (the plan itself is asked for when opened)
  if(!soOn_()) return '';
  return '<button class="btn ghost" data-so="who|'+esc(m.id)+'|mentor">🎓 '+esc(so_('mentee'))+' ›</button>';
}
function somdNotifItems_(){
  var out=[], g=soOn_() && S.somd; if(!g) return out;
  var btn=function(op){ return '<button class="linkbtn" style="width:auto;margin:0;padding:6px 10px" data-so="'+op+'">'+esc(so_('open'))+'</button>'; };
  if(g.over) out.push({ when:todayStr(), text:'🎓 '+so_('bell',{n:g.over}), actions:btn('hr'), bellOnly:true });
  if(g.mine && g.mine.late && g.mine.next) out.push({ when:todayStr(), text:'🎓 '+so_('bellMine',{n:g.mine.late,t:so_('i_'+g.mine.next)}), actions:btn('mine'), bellOnly:true });
  return out;
}

function soBell_(){ if(S.bellOpen){ S.bellOpen=false; if(typeof renderNotifPanel==='function') renderNotifPanel(); } }

/* ---------- HR: everyone in it ---------- */
function soHrCampHtml_(d){ return d && d.both ? addCampusTabsHtml_('data-socamp', d.campus) : ''; }
function soHrLoad_(what){
  var T=soT_(), fn=what==='help' ? 'staffHelp' : 'somdBoard'; if(T[what+'L']) return; T[what+'L']=true; T[what+'Err']=false;
  run(fn,[S.auth.user,S.auth.pin,T.camp],function(d){ T[what+'L']=false; if(d && d.ok) T[what]=d; else T[what+'Err']=true; render(); }, function(){ T[what+'L']=false; T[what+'Err']=true; render(); });
}
function soGate_(what){
  if(!(S.me.isAdmin || S.me.hr)) return '<div class="card" id="soNoHr"><p>🔒 '+esc(so_('noHr'))+'</p></div>';
  var T=soT_();
  if(T[what+'Err']) return '<div class="card"><p>'+esc(so_('noload'))+'</p><button class="btn ghost" data-so="hrReload|'+what+'">'+esc(so_('again'))+'</button></div>';
  if(!T[what]){ setTimeout(function(){ if(!soT_()[what]) soHrLoad_(what); }, 0); return '<div class="card"><p class="hint">'+esc(so_('loading'))+'</p></div>'; }
  return '';
}
function soHrActsHtml_(p){
  var h='<div class="soHrActs"><small>'+esc(so_('hrBox'))+'</small>';
  if(p.finishedAt) return h+'<button class="btn small ghost" data-so="hr1|reopen">'+esc(so_('reopen'))+'</button></div>';
  if(p.state==='over') h+='<button class="btn small" data-so="hr1|extend">⏳ '+esc(so_('extend'))+'</button>'+(pipHr_() || pipClFor_(personOf(p.id)||p) ? '<button class="btn small ghost" data-so="pip|'+esc(p.id)+'">📋 '+esc(so_('pip'))+'</button>' : '');
  h+='<button class="btn small'+(p.state==='ready' ? '' : ' ghost')+'" data-so="hr1|finish">'+esc(so_('finish'))+'</button>'+(p.state==='on' ? '<button class="btn small ghost" data-so="hr1|extend">⏳ '+esc(so_('extend'))+'</button>' : '');
  return h+'<button class="linkbtn inline danger" data-so="hr1|remove">'+esc(so_('remove'))+'</button></div>';
}
function soRowHtml_(p){
  var late=p.items.filter(function(i){ return i.late; }).map(function(i){ return so_('i_'+i.id); });
  return '<button class="sdPerson" data-so="who|'+esc(p.id)+'|hr" data-soperson="'+esc(p.id)+'">'+avatarHtml(p)+'<span class="soPBody"><span class="pname">'+esc(p.name)+'</span>'+skTagHtml_(personOf(p.id)||p, true)+
    '<small>'+esc(p.finishedAt ? so_('fin',{d:sdDate_(p.finishedAt)}) : p.state==='over' ? so_('s_over') : p.state==='ready' ? so_('s_ready') : soDayLine_(p))+' · '+esc(so_('done',{n:p.done,m:p.total}))+'</small>'+
    (late.length && !p.finishedAt ? '<small class="soLate">⚠️ '+esc(late.slice(0,2).join(' · ')+(late.length>2 ? ' +'+(late.length-2) : ''))+'</small>' : '')+'</span>'+(p.late && !p.finishedAt ? '<span class="soPill late">'+esc(so_('late',{n:p.late}))+'</span>' : '')+'</button>';
}
function somdHrHtml_(){
  var g=soGate_('hr'); if(g) return g;
  var T=soT_(), d=T.hr, h='<div id="soHr"><h3 style="margin-top:0">🎓 '+esc(so_('hrTitle'))+betaTag_('somd')+'</h3><p class="sub">'+esc(so_('hrSub'))+'</p>'+soHrCampHtml_(d);
  var L={ dec:[], on:[], fin:[] }; d.people.forEach(function(p){ (p.finishedAt ? L.fin : p.state==='on' ? L.on : L.dec).push(p); });
  L.on.sort(function(a,b){ return b.late-a.late || (a.start<b.start ? -1 : 1); });
  if(!d.people.length) h+='<div class="card"><p class="sub" style="margin:0">'+esc(so_('nobody'))+'</p></div>';
  if(L.dec.length) h+='<h3>⏰ '+esc(so_('decide'))+' · '+L.dec.length+'</h3><div class="card soList" id="soDecide">'+L.dec.map(soRowHtml_).join('')+'</div>';
  if(L.on.length) h+='<h3>'+esc(so_('going'))+' · '+L.on.length+'</h3><div class="card soList" id="soGoing">'+L.on.map(soRowHtml_).join('')+'</div>';
  var sg=d.others.slice().sort(function(a,b){ return (b.somd?1:0)-(a.somd?1:0) || (a.name<b.name ? -1 : 1); });
  h+='<div class="card" id="soAdd"><b>＋ '+esc(so_('add'))+'</b><label class="f" for="soWho">'+esc(so_('addWho'))+'</label><select id="soWho" data-sod="who"><option value="">—</option>'+sg.map(function(o){ return '<option value="'+esc(o.id)+'"'+(T.d.who===o.id ? ' selected' : '')+'>'+esc(o.name+(o.somd ? ' · '+so_('inSomd') : o.ministry ? ' · '+t(o.ministry) : ''))+'</option>'; }).join('')+'</select>'+
    '<label class="f" for="soFrom">'+esc(so_('addFrom'))+'</label><input type="date" id="soFrom" data-sod="from" value="'+esc(T.d.from||d.today)+'"><button class="btn" data-so="add">'+esc(so_('addGo'))+'</button></div>';
  if(L.fin.length) h+='<details class="card soList"><summary>🎓 '+esc(so_('finished'))+' · '+L.fin.length+'</summary>'+L.fin.map(soRowHtml_).join('')+'</details>';
  h+='<details class="card" id="soBooks"'+(T.booksOpen ? ' open' : '')+'><summary>📚 '+esc(so_('books'))+'</summary>';
  if(typeof GP_LIBRARY==='undefined') h+='<p class="hint">'+esc(so_('loading'))+'</p>';
  else ['read','eos','manage'].forEach(function(k){
    h+='<label class="f" for="soB_'+k+'">'+esc(so_('b_'+k))+'</label><div class="soBooks">'+d.books[k].map(function(id){ var b=GP_LIBRARY.books.filter(function(x){ return x.id===id; })[0]; return '<button class="chip" data-so="bookOff|'+k+'|'+esc(id)+'">'+esc(b ? libTitle_(b) : id)+' ✕</button>'; }).join('')+'</div>'+
      '<select id="soB_'+k+'" data-sobook="'+k+'"><option value="">'+esc(so_('bAdd'))+'</option>'+GP_LIBRARY.books.filter(function(b){ return d.books[k].indexOf(b.id)<0 && (k==='read' || (b.quiz||[]).length); }).map(function(b){ return '<option value="'+esc(b.id)+'">'+esc(libTitle_(b))+'</option>'; }).join('')+'</select>'; });
  return h+'</details></div>';
}
function soHr_(op, x, done){
  var T=soT_(); if(T.busy) return; T.busy=true;
  run('somdHr',[S.auth.user,S.auth.pin,x && x.staffId && S.view==='somd' && T.plan ? T.plan.campus : T.camp,op,x],function(d){ T.busy=false; if(!d || !d.ok){ showMsg(so_(d && d.err==='not_self' ? 'notSelf' : 'failed')); return; } T.hr=d;
    if(S.somd) S.somd.over=d.campus===S.me.campus ? d.people.filter(function(p){ return !p.finishedAt && p.end<d.today; }).length : S.somd.over;
    showMsg(so_('saved')); if(done) done(d); render(); }, function(){ T.busy=false; showMsg(so_('failed')); });
}

/* ---------- HR: who needs help most ---------- */
function helpRowHtml_(p){
  var T=soT_(), chips=[];
  if(p.fresh) chips.push(['',so_('fresh')]);
  else chips.push([p.use>=25 ? 'late' : '', p.d30 ? so_('use',{n:p.d30}) : so_('never')]);
  if(p.debt>0) chips.push([p.owe>=15 ? 'late' : '', so_('owes',{a:'$'+p.debt.toLocaleString('en-US')})]);
  if(p.somdLate) chips.push(['late', so_('somdLate',{n:p.somdLate})]);
  if(!p.mentor) chips.push(['', so_('noMentor')]);
  var open=T.helpOpen===p.id;
  return '<details class="soHelp" data-sohelp="'+esc(p.id)+'"'+(open ? ' open' : '')+'><summary>'+avatarHtml(p)+'<span class="soPBody"><span class="pname">'+esc(p.name)+'</span>'+skTagHtml_(personOf(p.id)||p, true)+
    '<span class="soChips">'+chips.map(function(c){ return '<span class="soPill '+c[0]+'">'+esc(c[1])+'</span>'; }).join('')+'</span></span></summary><div class="soHelpIn">'+
    '<p class="hint">'+esc([p.old>0 ? so_('old',{a:'$'+p.old.toLocaleString('en-US')}) : '', so_('oo',{n:p.oo30}), p.mentor ? so_('hasMentor',{name:p.mentor}) : ''].filter(Boolean).join(' · '))+'</p>'+
    p.care.map(function(c){ return '<p class="sdNote"><small>'+esc(sdDate_(c.at)+' · '+c.byName)+'</small><br>'+esc(c.note)+'</p>'; }).join('')+
    '<textarea rows="2" maxlength="600" data-sod="note:'+esc(p.id)+'" placeholder="'+esc(so_('note'))+'" aria-label="'+esc(so_('note'))+'">'+esc(T.d['note:'+p.id]||'')+'</textarea>'+
    '<div class="sdActs"><button class="btn small" data-so="note|'+esc(p.id)+'">'+esc(so_('noteSave'))+'</button><button class="btn small ghost" data-person="'+esc(p.id)+'">'+esc(so_('profile'))+'</button>'+
    (p.id!==S.me.id && (pipHr_() || pipClFor_(personOf(p.id)||p)) ? '<button class="btn small ghost" data-so="pip|'+esc(p.id)+'">📋 '+esc(so_('pip'))+'</button>' : '')+'</div></div></details>';
}
function helpHtml_(){
  var g=soGate_('help'); if(g) return g;
  var T=soT_(), d=T.help, k=T.sort==='use' ? 'use' : T.sort==='debt' ? 'debt' : 'score';
  var bad=function(p){ return k==='debt' ? p.debt>0 : k==='use' ? p.use>=20 : p.score>=20; };
  var l=d.people.slice().sort(function(a,b){ return b[k]-a[k] || (a.name<b.name ? -1 : 1); }), top=l.filter(bad), rest=l.filter(function(p){ return !bad(p); });
  return '<div id="soHelpPage"><h3 style="margin-top:0">🫶 '+esc(so_('helpTitle'))+betaTag_('somd')+'</h3><p class="sub">'+esc(so_('helpSub'))+'</p>'+soHrCampHtml_(d)+
    '<div class="campusSeg soSort">'+[['both','sBoth'],['use','sUse'],['debt','sDebt']].map(function(x){ return '<button class="campusBtn'+(T.sort===x[0] ? ' on' : '')+'" aria-pressed="'+(T.sort===x[0])+'" data-so="sort|'+x[0]+'">'+esc(so_(x[1]))+'</button>'; }).join('')+'</div>'+
    '<div class="card soList" id="soHelpTop">'+(top.length ? top.map(helpRowHtml_).join('') : '<p class="sub" style="margin:0">✓ '+esc(so_('ok'))+'</p>')+'</div>'+
    (rest.length ? '<details class="card soList" id="soHelpRest"><summary>✓ '+esc(so_('ok'))+' · '+rest.length+'</summary>'+rest.map(helpRowHtml_).join('')+'</details>' : '')+
    '<p class="hint">'+esc(d.debtAsOf ? so_('asOf',{d:sdDate_(d.debtAsOf)}) : so_('noReport'))+'</p><p class="hint">'+esc(so_('helpFine'))+'</p></div>';
}

/* ---------- taps and typing ---------- */
document.addEventListener('input', function(e){ var k=e.target && e.target.getAttribute && e.target.getAttribute('data-sod'); if(k) soT_().d[k]=e.target.value; });
document.addEventListener('change', function(e){
  var el=e.target; if(!el || !el.getAttribute || !S.me) return; var T=soT_();
  if(el.hasAttribute('data-soskill')){ if(el.value==='c:'){ T.d.skOther=''; render(); } else { delete T.d.skOther; skSave_(el.value); } return; }
  var bk=el.getAttribute('data-sobook'); if(bk && el.value){ var b=JSON.parse(JSON.stringify(T.hr.books)); b[bk].push(el.value); T.booksOpen=true; soHr_('books', b); }
});
document.addEventListener('toggle', function(e){
  var el=e.target; if(!el || !el.getAttribute) return; var T=S.so;
  if(el.id==='soBooks'){ T.booksOpen=el.open; if(el.open) soLib_(); }
  else if(el.getAttribute('data-sohelp')){ if(el.open) T.helpOpen=el.getAttribute('data-sohelp'); else if(T.helpOpen===el.getAttribute('data-sohelp')) T.helpOpen=''; }
}, true);
document.addEventListener('click', function(e){
  var c=e.target && e.target.closest && e.target.closest('[data-socamp]'), b=e.target && e.target.closest && e.target.closest('[data-so]'); if(!S.me || (!b && !c)) return;
  var T=soT_();
  if(c){ gpTap(); T.camp=c.getAttribute('data-socamp'); T.hr=null; T.help=null; T.helpOpen=''; render(); return; }
  var a=b.getAttribute('data-so').split('|'), op=a[0], p=T.plan;
  if(op==='hr1' && a[1]==='remove' && !gpAsk_(so_('removeAsk',{name:p.name}))) return;
  if(op==='hr1' && a[1]==='finish' && p.done<p.total && !gpAsk_(so_('finAsk',{n:p.total-p.done}))) return;
  gpTap();
  var after=function(){ soLoad_(); };
  if(op==='mine'){ soBell_(); soOpen_('', 'week'); }
  else if(op==='who') soOpen_(a[1], a[2]);
  else if(op==='hr'){ soBell_(); T.hr=null; S.view='hr'; S.hrTab='somd'; S.hrSub='home'; render(); window.scrollTo(0,0); }
  else if(op==='back'){ if(T.from==='mentor' || T.from==='week'){ S.view=T.from; } else { S.view=T.hrView||'hr'; T.hr=null; } T.plan=undefined; T.who=''; render(); window.scrollTo(0,0); }
  else if(op==='reload'){ soLoad_(); render(); }
  else if(op==='hrReload'){ soHrLoad_(a[1]); render(); }
  else if(op==='form'){ T.form=a[1]; render(); var f=document.getElementById('soForm'); if(f) f.scrollIntoView({ block:'nearest' }); }
  else if(op==='formOff'){ Object.keys(T.d).forEach(function(k){ if(k.indexOf(T.form+'.')===0) delete T.d[k]; }); T.form=''; render(); }
  else if(op==='formSave'){
    var x={}, id=a[1]; SO_FORMS[id].forEach(function(f){ var el=document.getElementById('so_'+f[0]); x[f[0]]=el ? el.value : ''; });
    if(T.busy) return; T.busy=true;
    run('somdSave',[S.auth.user,S.auth.pin,id,x],function(d){ T.busy=false; if(!d || !d.ok){ showMsg(so_(d && d.err==='incomplete' ? 'fill' : 'failed')); return; } SO_FORMS[id].forEach(function(f){ delete T.d[id+'.'+f[0]]; }); T.form=''; soTake_(d); showMsg(so_('saved')); render(); }, function(){ T.busy=false; showMsg(so_('failed')); });
  }
  else if(op==='sign') run('somdSign',[S.auth.user,S.auth.pin,p.id,a[1]==='1'],function(d){ if(!d || !d.ok){ showMsg(so_('failed')); return; } soTake_(d); showMsg(so_('saved')); render(); }, function(){ showMsg(so_('failed')); });
  else if(op==='hand') soHr_('hand', { staffId:p.id, item:a[1], on:a[2]==='1' }, after);
  else if(op==='hr1') soHr_(a[1], { staffId:p.id }, function(){ if(a[1]==='remove'){ S.view=T.hrView||'hr'; T.plan=undefined; T.who=''; } else soLoad_(); });
  else if(op==='pip') pipStart_(a[1]);
  else if(op==='add'){ var w=document.getElementById('soWho'), fr=document.getElementById('soFrom'); if(!w || !w.value){ if(w) w.focus(); return; } soHr_('add', { staffId:w.value, start:fr ? fr.value : '' }, function(){ delete T.d.who; delete T.d.from; }); }
  else if(op==='bookOff'){ var bk=JSON.parse(JSON.stringify(T.hr.books)); bk[a[1]]=bk[a[1]].filter(function(q){ return q!==a[2]; }); T.booksOpen=true; soHr_('books', bk); }
  else if(op==='book'){ S.view='library'; S.libBook=a[1]; S.libStep=null; libLoad_(); render(); window.scrollTo(0,0); }
  else if(op==='go') soGo_(a[1]);
  else if(op==='skillOther'){ var v=String(T.d.skOther!==undefined ? T.d.skOther : (S.me.skill||'').slice(2)).trim(); if(v) skSave_('c:'+v); }
  else if(op==='skq'){ T.skq=a[1]; render(); }
  else if(op==='skqRate'){ T.d['skq.rate.'+a[1]]=Number(a[2]); render(); }
  else if(op==='skqDone') skqSend_(a[1], { done:a[2] });
  else if(op==='skqSave'){ var gk='skq.grow.'+a[1], rk='skq.rate.'+a[1], sx={}; if(T.d[gk]!==undefined) sx.grow=T.d[gk].trim(); if(T.d[rk]) sx.rate=T.d[rk];
    if(sx.grow===undefined && !sx.rate){ showMsg(skq_('need')); return; } skqSend_(a[1], sx, function(){ delete T.d[gk]; delete T.d[rk]; }); }
  else if(op==='sort'){ T.sort=a[1]; render(); }
  else if(op==='note'){ var n=String(T.d['note:'+a[1]]||'').trim(); if(!n) return;
    run('staffHelpNote',[S.auth.user,S.auth.pin,T.camp,a[1],n],function(d){ if(!d || !d.ok){ showMsg(so_('failed')); return; } delete T.d['note:'+a[1]]; T.help=d; showMsg(so_('saved')); render(); }, function(){ showMsg(so_('failed')); }); }
});
