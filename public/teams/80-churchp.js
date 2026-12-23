/* ==================== Church Partnerships: Dashboard and Churches (Dec 2026) ====================
   Leadership Development › Church Partnerships, both campuses. Keeping up with our partner churches, so nobody is forgotten. Plain script, one
   global scope; server: api.js "Church Partnerships" (cptGet, cptSave; churchp:<campus>).
   - **Dashboard** (`cptDashHtml_`, tab `cptdash`, the first): the churches waiting for a visit, visits whose day has come ("How did it go?"),
     what is coming up, what the churches asked for, three churches to pray for this week (names only — it goes in a group chat), the year.
     One big button: I visited a church.
   - **Churches** (`cptListHtml_`, tab `cptlist`): a card each and a search; a church's own page (`cptOneHtml_`) has its people, visits and needs.
     Churches on the base's list (51-churches.js) become partners with a tick and stay that list's: their name, place, map and times are read
     from it, never copied.
   - A form takes the page (`cptFormHtml_`: done | plan | church | need) with one way back; what is typed is in S.cpt.form, so a redraw loses nothing.
   Words {en, km} in CPT_TX; the Khmer is a draft. One listener on the document: data-cpt="op|…". */
var CPT_D='Leadership Development', CPT_M='Church Partnerships';
var CPT_WHAT_C=[['worship','🎵'],['preach','📖'],['teach','📚'],['training','🎓'],['pray','🙏'],['team','🧭'],['encourage','💛']];
var CPT_NEED_C=[['bibles','📖'],['training','🎓'],['chairs','🪑'],['team','🧭'],['prayer','🙏'],['other','📌']];
var CPT_KIND_C=[['support','🤝'],['lead','👑'],['friend','🌱']], CPT_EVERY_C=[30,61,91,182];
var CPT_TX={
  dash:{en:'Dashboard',km:'ផ្ទាំងគ្រប់គ្រង'}, list:{en:'Churches',km:'ក្រុមជំនុំ'}, back:{en:'Back',km:'ត្រឡប់'}, loading:{en:'Loading…',km:'កំពុងផ្ទុក…'}, failed:{en:'This didn’t load. Check your connection.',km:'មិនអាចផ្ទុកបានទេ។ សូមពិនិត្យអ៊ីនធឺណិត។'}, retry:{en:'Try again',km:'ព្យាយាមម្តងទៀត'}, notSaved:{en:'Not saved. Try again.',km:'មិនបានរក្សាទុកទេ។ សូមព្យាយាមម្តងទៀត។'},
  hero1:{en:'One church is waiting for a visit',km:'ក្រុមជំនុំមួយកំពុងរង់ចាំយើងទៅលេង'}, heroN:{en:'{n} churches are waiting for a visit',km:'ក្រុមជំនុំ {n} កំពុងរង់ចាំយើងទៅលេង'}, hero0:{en:'No church is waiting for a visit',km:'គ្មានក្រុមជំនុំណារង់ចាំទេ'}, heroSub:{en:'{n} churches · about {m} people worship there',km:'ក្រុមជំនុំ {n} · មនុស្សប្រហែល {m} នាក់ថ្វាយបង្គំនៅទីនោះ'}, heroSub0:{en:'{n} churches',km:'ក្រុមជំនុំ {n}'}, heroStart:{en:'Which churches do we walk with?',km:'តើយើងដើរជាមួយក្រុមជំនុំណាខ្លះ?'}, heroStartSub:{en:'Add the first one. Then the app reminds us who to visit, so nobody is forgotten.',km:'បន្ថែមក្រុមជំនុំទីមួយ។ បន្ទាប់មកកម្មវិធីរំលឹកយើងថាត្រូវទៅលេងអ្នកណា ដើម្បីកុំឲ្យភ្លេចនរណាម្នាក់។'}, heroRead:{en:'No churches here yet.',km:'មិនទាន់មានក្រុមជំនុំនៅទីនេះទេ។'},
  iVisited:{en:'I visited a church',km:'ខ្ញុំបានទៅលេងក្រុមជំនុំ'}, plan:{en:'Plan a visit',km:'រៀបចំការទៅលេង'}, planS:{en:'Plan',km:'រៀបចំ'}, add:{en:'Add a church',km:'បន្ថែមក្រុមជំនុំ'},
  how:{en:'How did it go?',km:'តើទៅយ៉ាងម៉េចដែរ?'}, howSub:{en:'The day has come. Write it down while it is fresh.',km:'ថ្ងៃបានមកដល់ហើយ។ សូមសរសេរពេលនៅចាំ។'}, tell:{en:'Tell us',km:'ប្រាប់'},
  wait:{en:'Waiting for a visit',km:'កំពុងរង់ចាំយើងទៅលេង'}, waitNo:{en:'Every church was visited in time. Thank you!',km:'យើងបានទៅលេងគ្រប់ក្រុមជំនុំទាន់ពេល។ អរគុណ!'}, never:{en:'No visit written down yet',km:'មិនទាន់ដែលបានទៅលេង'}, last:{en:'Last visit {x}',km:'ទៅលើកចុងក្រោយ {x}'}, allN:{en:'See all {n}',km:'មើលទាំង {n}'},
  a0:{en:'today',km:'ថ្ងៃនេះ'}, a1:{en:'yesterday',km:'ម្សិលមិញ'}, aD:{en:'{n} days ago',km:'{n} ថ្ងៃមុន'}, aW:{en:'{n} weeks ago',km:'{n} សប្តាហ៍មុន'}, aM:{en:'{n} months ago',km:'{n} ខែមុន'}, tmr:{en:'tomorrow',km:'ថ្ងៃស្អែក'}, dash2:{en:'{a}, {b}',km:'{a}, {b}'},
  next:{en:'Coming up',km:'នៅខាងមុខ'}, nextNo:{en:'No visit is planned yet.',km:'មិនទាន់មានផែនការទៅលេងទេ។'}, later:{en:'{n} more after that',km:'និង {n} ទៀតក្រោយពីនោះ'},
  needs:{en:'What they asked for',km:'អ្វីដែលពួកគេបានសុំ'}, needsNo:{en:'Nothing is open. When a church asks for something, write it here so it isn’t lost.',km:'គ្មានអ្វីនៅរង់ចាំទេ។ ពេលក្រុមជំនុំសុំអ្វីមួយ សូមសរសេរនៅទីនេះ ដើម្បីកុំឲ្យភ្លេច។'}, needAdd:{en:'Add a need',km:'បន្ថែមតម្រូវការ'}, needAddS:{en:'Add a need',km:'បន្ថែម'}, f_whatN:{en:'What is it?',km:'វាជាអ្វី?'}, onIt:{en:'I’ll do it',km:'ខ្ញុំធ្វើ'}, isDone:{en:'Done',km:'រួចរាល់'}, reopen:{en:'Not done after all',km:'មិនទាន់រួចទេ'}, by:{en:'{x} is on it',km:'{x} កំពុងធ្វើ'}, askTeam:{en:'Ask Outreach Teams',km:'សុំពីផ្នែកក្រុមផ្សព្វផ្សាយ'}, askQ:{en:'Send this to Outreach Teams? They see the church’s name and what is written here.',km:'ផ្ញើទៅផ្នែកក្រុមផ្សព្វផ្សាយឬ? ពួកគេឃើញឈ្មោះក្រុមជំនុំ និងអ្វីដែលសរសេរនៅទីនេះ។'}, asked:{en:'Sent to Outreach Teams',km:'បានផ្ញើទៅផ្នែកក្រុមផ្សព្វផ្សាយ'},
  t_asked:{en:'Outreach Teams haven’t answered yet',km:'ផ្នែកក្រុមផ្សព្វផ្សាយមិនទាន់ឆ្លើយទេ'}, t_yes:{en:'Outreach Teams said yes',km:'ផ្នែកក្រុមផ្សព្វផ្សាយយល់ព្រម'}, t_done:{en:'Outreach Teams finished it',km:'ផ្នែកក្រុមផ្សព្វផ្សាយបានធ្វើរួច'}, t_no:{en:'Outreach Teams can’t this time',km:'លើកនេះផ្នែកក្រុមផ្សព្វផ្សាយមិនអាចទេ'},
  n_bibles:{en:'Bibles',km:'ព្រះគម្ពីរ'}, n_training:{en:'Training',km:'ការបណ្តុះបណ្តាល'}, n_chairs:{en:'Chairs or things',km:'កៅអី ឬឧបករណ៍'}, n_team:{en:'A team to come',km:'ក្រុមមួយមកជួយ'}, n_prayer:{en:'Prayer',km:'ការអធិស្ឋាន'}, n_other:{en:'Something else',km:'អ្វីផ្សេងទៀត'},
  pray:{en:'Pray for these three this week',km:'អធិស្ឋានសម្រាប់ក្រុមជំនុំទាំងនេះសប្តាហ៍នេះ'}, praySub:{en:'Three new churches each week, until every one has had its turn. Only names are copied.',km:'រាល់សប្តាហ៍មានក្រុមជំនុំបីថ្មី រហូតដល់គ្រប់គ្នាបានវេន។ ចម្លងតែឈ្មោះប៉ុណ្ណោះ។'}, copy:{en:'Copy for the group chat',km:'ចម្លងសម្រាប់ក្រុមឆាត'}, copied:{en:'Copied',km:'បានចម្លង'}, prayT:{en:'🙏 This week we pray for these churches:',km:'🙏 សប្តាហ៍នេះយើងអធិស្ឋានសម្រាប់ក្រុមជំនុំទាំងនេះ៖'},
  year:{en:'{y} so far',km:'{y} រហូតមកដល់ពេលនេះ'}, y_visits:{en:'visits',km:'ការទៅលេង'}, y_churches:{en:'churches visited',km:'ក្រុមជំនុំបានទៅ'}, y_needs:{en:'needs met',km:'តម្រូវការបានឆ្លើយតប'}, y_salv:{en:'salvations',km:'អ្នកទទួលជឿ'},
  find:{en:'Find a church',km:'ស្វែងរកក្រុមជំនុំ'}, noFind:{en:'No church by that name.',km:'គ្មានក្រុមជំនុំឈ្មោះនេះទេ។'}, resting:{en:'At rest',km:'សម្រាកសិន'}, restSub:{en:'Not visited for now. Their history is kept.',km:'មិនទៅលេងសិនទេ។ ប្រវត្តិរបស់ពួកគេនៅរក្សាទុក។'},
  offer:{en:'Churches our staff already go to',km:'ក្រុមជំនុំដែលបុគ្គលិកយើងទៅរួចហើយ'}, offerSub:{en:'Tap the ones we partner with. They stay on the base’s list of churches too.',km:'ចុចលើក្រុមជំនុំដែលជាដៃគូយើង។ ពួកគេនៅតែមានក្នុងបញ្ជីក្រុមជំនុំរបស់មូលដ្ឋាន។'}, offerGo:{en:'Make {n} our partners',km:'បន្ថែម {n} ជាដៃគូ'}, offerGo1:{en:'Make it our partner',km:'បន្ថែមជាដៃគូ'}, offerNo:{en:'Tap a church first',km:'ចុចលើក្រុមជំនុំជាមុនសិន'}, linkedOk:{en:'Added. Say how often to visit on each church’s page.',km:'បានបន្ថែម។ កំណត់ថាទៅញឹកញាប់ប៉ុណ្ណានៅលើទំព័រក្រុមជំនុំនីមួយៗ។'},
  s_late:{en:'Visit is due',km:'ដល់ពេលទៅ'}, s_soon:{en:'Due {d}',km:'ដល់ពេល {d}'}, s_ok:{en:'Next by {d}',km:'បន្ទាប់ត្រឹម {d}'}, s_plan:{en:'Going {d}',km:'នឹងទៅ {d}'}, s_rest:{en:'At rest',km:'សម្រាកសិន'}, s_how:{en:'How did it go?',km:'ទៅយ៉ាងម៉េចដែរ?'},
  k_support:{en:'We support them',km:'យើងគាំទ្រពួកគេ'}, k_lead:{en:'We lead it',km:'យើងដឹកនាំ'}, k_friend:{en:'New friend',km:'មិត្តថ្មី'}, kh_support:{en:'A partner church with its own leaders.',km:'ក្រុមជំនុំដៃគូដែលមានអ្នកដឹកនាំផ្ទាល់ខ្លួន។'}, kh_lead:{en:'Our own people lead this church.',km:'មនុស្សរបស់យើងដឹកនាំក្រុមជំនុំនេះ។'}, kh_friend:{en:'We are getting to know them. Not counted as a partner yet.',km:'យើងកំពុងស្គាល់គ្នា។ មិនទាន់រាប់ជាដៃគូទេ។'},
  people:{en:'about {n} people',km:'ប្រហែល {n} នាក់'}, pastor:{en:'Pastor or leader',km:'គ្រូគង្វាល ឬអ្នកដឹកនាំ'}, map:{en:'Map',km:'ផែនទី'}, call:{en:'Call',km:'ហៅ'}, care:{en:'Looks after them: {x}',km:'អ្នកមើលថែ៖ {x}'}, careNo:{en:'Nobody looks after them yet',km:'មិនទាន់មានអ្នកមើលថែទេ'}, here:{en:'From our staff, {x} worship there',km:'បុគ្គលិកយើង {x} ថ្វាយបង្គំនៅទីនោះ'}, everyL:{en:'We visit {x}',km:'យើងទៅ {x}'},
  e30:{en:'every month',km:'រាល់ខែ'}, e61:{en:'every 2 months',km:'រាល់ ២ ខែ'}, e91:{en:'every 3 months',km:'រាល់ ៣ ខែ'}, e182:{en:'twice a year',km:'២ ដងក្នុងមួយឆ្នាំ'}, l_km:{en:'Khmer',km:'ខ្មែរ'}, l_en:{en:'English',km:'អង់គ្លេស'}, l_both:{en:'Khmer and English',km:'ខ្មែរ និងអង់គ្លេស'},
  visits:{en:'Visits',km:'ការទៅលេង'}, visitsNo:{en:'No visits written down yet.',km:'មិនទាន់មានកំណត់ត្រាទេ។'}, edit:{en:'Edit',km:'កែ'}, more:{en:'Older visits',km:'ការទៅមុនៗ'}, there:{en:'about {n} there',km:'មានប្រហែល {n} នាក់'}, salvN:{en:'salvations: {n}',km:'អ្នកទទួលជឿ៖ {n}'}, baptN:{en:'baptisms: {n}',km:'ពិធីជ្រមុជទឹក៖ {n}'}, doneN:{en:'Done · {n}',km:'រួចរាល់ · {n}'},
  w_worship:{en:'Worship',km:'ថ្វាយបង្គំ'}, w_preach:{en:'Preach',km:'អធិប្បាយ'}, w_teach:{en:'Teach',km:'បង្រៀន'}, w_training:{en:'Train leaders',km:'បណ្តុះបណ្តាលអ្នកដឹកនាំ'}, w_pray:{en:'Pray together',km:'អធិស្ឋានជាមួយគ្នា'}, w_team:{en:'Bring a team',km:'នាំក្រុមទៅ'}, w_encourage:{en:'Encourage',km:'លើកទឹកចិត្ត'},
  f_which:{en:'Which church?',km:'ក្រុមជំនុំណា?'}, f_pick:{en:'Choose a church',km:'ជ្រើសរើសក្រុមជំនុំ'}, f_new:{en:'＋ A church not on our list',km:'＋ ក្រុមជំនុំដែលមិនមានក្នុងបញ្ជី'}, f_newNm:{en:'Its name',km:'ឈ្មោះរបស់វា'}, f_newSub:{en:'It joins our list as a new friend.',km:'វាចូលក្នុងបញ្ជីយើងជាមិត្តថ្មី។'}, f_when:{en:'When?',km:'ពេលណា?'}, today:{en:'Today',km:'ថ្ងៃនេះ'}, yest:{en:'Yesterday',km:'ម្សិលមិញ'}, f_time:{en:'Time (optional)',km:'ម៉ោង (មិនចាំបាច់)'}, f_date:{en:'Day',km:'ថ្ងៃ'}, f_went:{en:'Who went?',km:'អ្នកណាបានទៅ?'}, f_goes:{en:'Who goes?',km:'អ្នកណាទៅ?'}, f_did:{en:'What did you do?',km:'តើអ្នកបានធ្វើអ្វី?'}, f_for:{en:'What for?',km:'ទៅធ្វើអ្វី?'}, f_there:{en:'About how many were there?',km:'មានប្រហែលប៉ុន្មាននាក់?'}, f_thereWas:{en:'Last time we wrote {n}',km:'លើកមុនយើងសរសេរ {n}'}, f_salv:{en:'Salvations',km:'អ្នកទទួលជឿ'}, f_bapt:{en:'Baptisms',km:'ពិធីជ្រមុជទឹក'}, f_story:{en:'What happened?',km:'មានអ្វីកើតឡើង?'}, f_storyPh:{en:'A few words, so the next person knows',km:'ពាក្យខ្លីៗ ដើម្បីឲ្យអ្នកបន្ទាប់ដឹង'}, f_needs:{en:'Did they ask for something?',km:'តើពួកគេបានសុំអ្វីទេ?'}, f_needPh:{en:'Say a little more (optional)',km:'និយាយបន្ថែមបន្តិច (មិនចាំបាច់)'}, f_next:{en:'When do we go again?',km:'តើយើងទៅម្តងទៀតពេលណា?'}, f_notYet:{en:'Decide later',km:'សម្រេចពេលក្រោយ'}, in14:{en:'In 2 weeks',km:'២ សប្តាហ៍ទៀត'}, in30:{en:'In a month',km:'មួយខែទៀត'}, in61:{en:'In 2 months',km:'២ ខែទៀត'}, f_bring:{en:'Anything to bring or remember?',km:'ត្រូវយកអ្វីទៅ ឬចងចាំអ្វីទេ?'}, f_gets:{en:'Each person gets it in GP Tasks and on their Calendar.',km:'ម្នាក់ៗទទួលវានៅក្នុង GP Tasks និងប្រតិទិនរបស់គេ។'}, f_opt:{en:'If you know',km:'បើដឹង'},
  save:{en:'Save',km:'រក្សាទុក'}, savePlan:{en:'Save the plan',km:'រក្សាទុកផែនការ'}, cancel:{en:'Cancel',km:'បោះបង់'}, saved:{en:'Saved',km:'បានរក្សាទុក'}, savedV:{en:'Saved. Thank you for going!',km:'បានរក្សាទុក។ អរគុណដែលបានទៅ!'}, savedP:{en:'Planned',km:'បានរៀបចំ'}, visitDel:{en:'Remove this visit',km:'លុបការទៅនេះ'}, visitDelQ:{en:'Remove this visit? Its task goes too.',km:'លុបការទៅនេះឬ? កិច្ចការរបស់វាក៏បាត់ដែរ។'}, needDelQ:{en:'Remove “{x}”?',km:'លុប «{x}» ឬ?'}, remove:{en:'Remove',km:'លុប'},
  c_new:{en:'A new church',km:'ក្រុមជំនុំថ្មី'}, c_kind:{en:'What are we to each other?',km:'យើងជាអ្វីនឹងគ្នា?'}, c_name:{en:'Name of the church',km:'ឈ្មោះក្រុមជំនុំ'}, c_place:{en:'Where is it?',km:'វានៅឯណា?'}, c_placePh:{en:'Village, district, a landmark',km:'ភូមិ ស្រុក ចំណុចសម្គាល់'}, c_map:{en:'Map link (Google Maps, Share)',km:'តំណផែនទី (Google Maps, Share)'}, c_times:{en:'When do they worship?',km:'ពួកគេថ្វាយបង្គំពេលណា?'}, c_timesPh:{en:'Sunday 8:00',km:'ថ្ងៃអាទិត្យ 8:00'}, c_lang:{en:'Language',km:'ភាសា'}, c_every:{en:'How often do we want to visit?',km:'យើងចង់ទៅញឹកញាប់ប៉ុណ្ណា?'}, c_pastor:{en:'Pastor or leader',km:'គ្រូគង្វាល ឬអ្នកដឹកនាំ'}, c_contact:{en:'Phone or Telegram',km:'ទូរស័ព្ទ ឬ Telegram'}, c_contactSub:{en:'Only our ministry, its director and admins see this.',km:'មានតែផ្នែករបស់យើង នាយករបស់ខ្លួន និងអ្នកគ្រប់គ្រងប៉ុណ្ណោះដែលឃើញ។'}, c_care:{en:'Who of us looks after them?',km:'អ្នកណាក្នុងចំណោមយើងមើលថែពួកគេ?'}, c_size:{en:'About how many worship there?',km:'មានប្រហែលប៉ុន្មាននាក់ថ្វាយបង្គំនៅទីនោះ?'}, c_before:{en:'When did we last visit?',km:'យើងទៅលើកចុងក្រោយពេលណា?'}, c_beforeSub:{en:'A guess is fine.',km:'ប្រមាណក៏បាន។'}, c_note:{en:'Good to know',km:'គួរដឹង'}, c_linked:{en:'The name, place, map and times come from the base’s list of churches. Outreach Teams and Evangelism keep that list.',km:'ឈ្មោះ ទីកន្លែង ផែនទី និងម៉ោង មកពីបញ្ជីក្រុមជំនុំរបស់មូលដ្ឋាន។ ផ្នែកក្រុមផ្សព្វផ្សាយ និងផ្នែកផ្សាយដំណឹងល្អថែរក្សាបញ្ជីនោះ។'},
  rest:{en:'Put to rest',km:'ឲ្យសម្រាកសិន'}, restQ:{en:'Why? (they closed, moved, or have others with them now)',km:'ហេតុអ្វី? (បិទ ផ្លាស់ទី ឬមានអ្នកផ្សេងនៅជាមួយ)'}, restGo:{en:'Yes, put to rest',km:'បាទ/ចាស ឲ្យសម្រាក'}, restHow:{en:'We stop being reminded to visit. Nothing is deleted, and planned visits come off.',km:'កម្មវិធីឈប់រំលឹកឲ្យទៅ។ គ្មានអ្វីត្រូវលុបទេ ហើយផែនការទៅត្រូវដកចេញ។'}, wake:{en:'Visit them again',km:'ទៅលេងពួកគេវិញ'}, del:{en:'Added by mistake? Remove',km:'បន្ថែមដោយច្រឡំ? លុប'}, delQ:{en:'Remove {x} from our list?',km:'លុប {x} ចេញពីបញ្ជី?'},
  e_no_church:{en:'Choose a church first.',km:'សូមជ្រើសរើសក្រុមជំនុំជាមុន។'}, e_no_who:{en:'Say who goes.',km:'សូមប្រាប់ថាអ្នកណាទៅ។'}, e_bad_date:{en:'Check the day.',km:'សូមពិនិត្យថ្ងៃ។'}, e_bad_next:{en:'The next visit has to be after today.',km:'ការទៅបន្ទាប់ត្រូវតែក្រោយថ្ងៃនេះ។'}, e_no_name:{en:'Write what it is first.',km:'សូមសរសេរវាជាអ្វីជាមុន។'}, e_exists:{en:'That church is on our list already.',km:'ក្រុមជំនុំនេះមានក្នុងបញ្ជីរួចហើយ។'}, e_in_use:{en:'It has visits or needs. Put it to rest instead.',km:'វាមានការទៅ ឬតម្រូវការ។ សូមឲ្យវាសម្រាកជំនួសវិញ។'}, e_too_many:{en:'The list is full.',km:'បញ្ជីពេញហើយ។'}
};
function cpt_(k, v){ var x=CPT_TX[k]||{ en:k }, s=LANG==='km' && x.km ? x.km : x.en; Object.keys(v||{}).forEach(function(i){ s=s.split('{'+i+'}').join(v[i]); }); return s; }
function isCptMin_(sel){ return !!sel && sel.dept===CPT_D && sel.min===CPT_M; }
function cptTabs_(){ return [['cptdash',cpt_('dash')],['cptlist',cpt_('list')],['numbers',t('Scorecard')]]; }
S.cpt=null;
/* kept for one person on one campus: a shared phone never shows the last one's */
function cptSt_(){ var k=((S.auth && S.auth.user)||'')+'|'+((S.me && S.me.campus)||''); if(!S.cpt || S.cpt.key!==k) S.cpt={ key:k, d:null, err:'', busy:false, one:'', form:null, q:'', offer:{}, rest:null }; return S.cpt; }
function cptLoad_(force){
  var T=cptSt_(); if(T.loading || (!force && (T.d || T.err))) return; T.loading=true;
  run('cptGet',[S.auth.user, S.auth.pin],function(d){ T.loading=false; if(d && d.ok){ T.d=d; T.err=''; } else T.err=(d && d.err)||'load'; if(S.view==='ministry') render(); }, function(){ T.loading=false; T.err='load'; if(S.view==='ministry') render(); });
}
function cptSave_(op, x, done){
  var T=cptSt_(); if(T.busy) return; T.busy=true;
  run('cptSave',[S.auth.user, S.auth.pin, op, x],function(d){ T.busy=false;
    if(d && d.ok){ T.d=d; if(done) done(d); render(); return; }
    var e=d && d.err; showMsg(CPT_TX['e_'+e] ? cpt_('e_'+e) : cpt_('notSaved')); }, function(){ T.busy=false; showMsg(cpt_('notSaved')); });
}
function cptGate_(){
  var T=cptSt_(); cptLoad_(); if(T.d) return '';
  return '<div class="card">'+(T.err ? '<p class="sub" style="margin:0 0 8px">⚠️ '+esc(cpt_('failed'))+'</p><button class="btn ghost" data-cpt="retry">'+esc(cpt_('retry'))+'</button>' : '<p class="sub" style="margin:0">'+esc(cpt_('loading'))+'</p>')+'</div>';
}

/* ---------- working things out ---------- */
function cptDays_(a, b){ return Math.round((Date.parse(b)-Date.parse(a))/864e5); }
function cptChurch_(id){ return ((cptSt_().d||{}).churches||[]).filter(function(c){ return c.id===id; })[0]||null; }
function cptName_(id){ var c=cptChurch_(id); return c ? c.name : ''; }
function cptDay_(iso){ var d=cptSt_().d.today, n=cptDays_(d, iso); if(n===0) return cpt_('a0'); if(n===1) return cpt_('tmr'); if(n===-1) return cpt_('a1');
  try { return new Date(iso+'T00:00:00Z').toLocaleDateString(LANG==='km' ? 'km-KH' : 'en-GB', Object.assign({ day:'numeric', month:'short', timeZone:'UTC' }, n>0 && n<60 ? { weekday:'short' } : {}, iso.slice(0,4)!==d.slice(0,4) && (n<-30 || n>90) ? { year:'numeric' } : {})); } catch(e){ return iso; } }
function cptAgo_(iso){ var n=cptDays_(iso, cptSt_().d.today); return n<=0 ? cpt_('a0') : n===1 ? cpt_('a1') : n<14 ? cpt_('aD',{n:n}) : n<61 ? cpt_('aW',{n:Math.round(n/7)}) : cpt_('aM',{n:Math.round(n/30.4)}); }
function cptPlans_(id){ return cptSt_().d.planned.filter(function(v){ return !id || v.church===id; }); }
/* one word for where a church stands: rest | how (its day has come) | plan | late | soon | ok */
function cptState_(c){ var d=cptSt_().d, P=cptPlans_(c.id); if(c.rest) return { k:'rest' }; var past=P.filter(function(v){ return v.date<=d.today; })[0]; if(past) return { k:'how', v:past }; if(P.length) return { k:'plan', v:P[0], d:P[0].date }; return c.due<=d.today ? { k:'late' } : { k:cptDays_(d.today, c.due)<=14 ? 'soon' : 'ok', d:c.due }; }
function cptTag_(c){ var s=cptState_(c), ic={ rest:'💤', how:'✏️', plan:'📅', late:'⏰', soon:'🔔', ok:'✓' }[s.k]; return '<span class="cptTag '+s.k+'"><i aria-hidden="true">'+ic+'</i> '+esc(cpt_('s_'+s.k,{d:s.d ? cptDay_(s.d) : ''}))+'</span>'; }
/* never written down first, then the longest ago */
function cptWait_(){ return cptSt_().d.churches.filter(function(c){ return cptState_(c).k==='late'; }).sort(function(a,b){ return (a.last||'')<(b.last||'') ? -1 : (a.last||'')>(b.last||'') ? 1 : a.name.localeCompare(b.name); }); }
function cptActive_(){ return cptSt_().d.churches.filter(function(c){ return !c.rest; }); }
/* this week's three, round and round; the order is the order they joined us, so each one's turn comes */
function cptPray_(){ var L=cptActive_(), wk=Math.floor((Date.parse(cptSt_().d.today)/864e5+3)/7), out=[]; if(L.length<=3) return L; for(var i=0; i<3; i++) out.push(L[(wk*3+i)%L.length]); return out; }
function cptPrayText_(){ return cpt_('prayT')+'\n'+cptPray_().map(function(c){ return '⛪ '+c.name; }).join('\n'); }
function cptCap_(x){ return x.charAt(0).toUpperCase()+x.slice(1); }
function cptWhat_(l){ return CPT_WHAT_C.filter(function(x){ return (l||[]).indexOf(x[0])>-1; }).map(function(x){ return x[1]+' '+cpt_('w_'+x[0]); }).join(' · '); }
function cptFirst_(l){ return (l||[]).map(function(n){ return String(n).split(' ')[0]; }).join(', '); }
function cptTime_(v){ return v && typeof calTime_==='function' ? calTime_(v) : v||''; }
function cptNeedIc_(k){ return (CPT_NEED_C.filter(function(x){ return x[0]===k; })[0]||['','📌'])[1]; }
function cptNeedT_(n){ return n.kind==='other' ? n.text : cpt_('n_'+n.kind)+(n.text ? (LANG==='km' ? '៖ ' : ': ')+n.text : ''); }
function cptMap_(c){ return c.map || (c.place ? 'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(c.name+' '+c.place) : ''); }

/* ---------- Dashboard ---------- */
function cptDashHtml_(){
  var g=cptGate_(); if(g) return g; var T=cptSt_(), d=T.d, can=d.can.write; if(T.form && T.form.tab==='dash' && can) return cptFormHtml_();
  var A=cptActive_(), W=cptWait_(), size=A.reduce(function(n,c){ return n+(c.size||0); }, 0), h='<div class="mdPage tcPage cptPage" id="cptDash">';
  h+='<section class="hero mdHero tcHero cptHero" id="cptHero"><div class="mdHeroIn"><small>⛪ '+esc(t(CPT_M))+'</small><p class="tcHeroT">'+esc(!d.churches.length ? cpt_('heroStart') : !W.length ? cpt_('hero0') : W.length===1 ? cpt_('hero1') : cpt_('heroN',{n:W.length}))+'</p><small>'+esc(!d.churches.length ? cpt_(can ? 'heroStartSub' : 'heroRead') : cpt_(size ? 'heroSub' : 'heroSub0',{n:A.length, m:opsN_(size)}))+'</small>'+
    (can ? '<div class="cptGo">'+(d.churches.length ? '<button class="btn cptBig" data-cpt="visited">⛪ '+esc(cpt_('iVisited'))+'</button><button class="btn cptSecond" data-cpt="plan">📅 '+esc(cpt_('plan'))+'</button>' : '<button class="btn cptBig" data-cpt="add">＋ '+esc(cpt_('add'))+'</button>')+'</div>' : '')+'</div></section>';
  if(!d.churches.length) return h+cptOfferHtml_(true)+'</div>';
  var due=d.planned.filter(function(v){ return v.date<=d.today; }), next=d.planned.filter(function(v){ return v.date>d.today; }), soon=next.filter(function(v){ return cptDays_(d.today, v.date)<=14; });
  if(due.length) h+='<section class="card cptHow" id="cptHow"><h3>✏️ '+esc(cpt_('how'))+'</h3><p class="hint">'+esc(cpt_('howSub'))+'</p>'+due.map(function(v){ return '<div class="mdTipRow"><span class="mdTipIc" aria-hidden="true">⛪</span><p>'+esc(cptName_(v.church))+'<small>'+esc(cptDay_(v.date))+' · '+esc(cptFirst_(v.whoNames))+'</small></p>'+(can ? '<button class="btn small" data-cpt="tell|'+esc(v.id)+'">'+esc(cpt_('tell'))+'</button>' : '')+'</div>'; }).join('')+'</section>';
  h+='<section class="card" id="cptWait"><h3>⏰ '+esc(cpt_('wait'))+(W.length ? ' · '+W.length : '')+'</h3>'+(W.length ? W.slice(0,5).map(function(c){ return '<div class="mdTipRow cptRow"><button class="cptOpen" data-cpt="open|'+esc(c.id)+'"><b>'+esc(c.name)+'</b><small>'+esc(c.last ? cpt_('last',{x:cptAgo_(c.last)})+(c.lastWho.length ? ' · '+cptFirst_(c.lastWho) : '') : cpt_('never'))+'</small></button>'+(can ? '<button class="btn small ghost" data-cpt="plan|'+esc(c.id)+'">'+esc(cpt_('planS'))+'</button>' : '')+'</div>'; }).join('')+(W.length>5 ? '<button class="linkbtn inline" data-cpt="tab|cptlist">'+esc(cpt_('allN',{n:W.length}))+' ›</button>' : '') : '<p class="hint">✅ '+esc(cpt_('waitNo'))+'</p>')+'</section>';
  h+='<section class="card" id="cptNext"><h3>📅 '+esc(cpt_('next'))+'</h3>'+(next.length ? (soon.length ? soon : next.slice(0,1)).map(function(v){ return cptPlanRow_(v, true); }).join('') : '<p class="hint">'+esc(cpt_('nextNo'))+'</p>')+(next.length>Math.max(1,soon.length) ? '<p class="hint">'+esc(cpt_('later',{n:next.length-Math.max(1,soon.length)}))+'</p>' : '')+'</section>';
  var N=d.needs.filter(function(n){ return n.st!=='done'; });
  h+='<section class="card" id="cptNeeds"><div class="mdHd"><h3>🤲 '+esc(cpt_('needs'))+(N.length ? ' · '+N.length : '')+'</h3>'+(can ? '<button class="linkbtn inline" data-cpt="need">＋ '+esc(cpt_('needAddS'))+'</button>' : '')+'</div>'+(N.length ? N.slice(0, T.allN ? 999 : 5).map(function(n){ return cptNeedHtml_(n, true); }).join('')+(N.length>5 && !T.allN ? '<button class="linkbtn inline" data-cpt="allN">'+esc(cpt_('allN',{n:N.length}))+' ›</button>' : '') : '<p class="hint">'+esc(cpt_('needsNo'))+'</p>')+'</section>';
  if(A.length) h+='<section class="card" id="cptPray"><h3>🙏 '+esc(cpt_('pray'))+'</h3><div class="cptPray">'+cptPray_().map(function(c){ return '<span>⛪ '+esc(c.name)+'</span>'; }).join('')+'</div>'+(A.length>3 ? '<p class="hint">'+esc(cpt_('praySub'))+'</p>' : '')+'<div class="mdEnd cptBtns"><button class="btn small ghost" data-cpt="prayCopy">📋 '+esc(cpt_('copy'))+'</button><a class="btn small ghost" id="cptTg" target="_blank" rel="noopener" href="https://t.me/share/url?url=&text='+encodeURIComponent(cptPrayText_())+'">Telegram</a></div></section>';
  h+='<section class="card" id="cptYear"><h3>📈 '+esc(cpt_('year',{y:d.year.y}))+'</h3><div class="tcYear">'+['visits','churches','needs','salv'].map(function(k){ return '<span><b>'+opsN_(d.year[k])+'</b>'+esc(cpt_('y_'+k))+'</span>'; }).join('')+'</div></section>';
  return h+'</div>';
}
function cptPlanRow_(v, named){ var d=cptSt_().d, body='<b>'+esc(named ? cptName_(v.church) : cptCap_(cptDay_(v.date))+(v.time ? ', '+cptTime_(v.time) : ''))+'</b><small>'+esc([named ? cptDay_(v.date)+(v.time ? ', '+cptTime_(v.time) : '') : '', cptFirst_(v.whoNames)].filter(Boolean).join(' · '))+'</small>'+(v.what.length || v.note ? '<small>'+esc([cptWhat_(v.what), v.note].filter(Boolean).join(' · '))+'</small>' : '');
  return '<div class="mdTipRow cptRow"><span class="mdTipIc" aria-hidden="true">📅</span>'+(named ? '<button class="cptOpen" data-cpt="open|'+esc(v.church)+'">'+body+'</button>' : '<div class="cptOpen">'+body+'</div>')+(d.can.write ? '<button class="btn small ghost" data-cpt="planEd|'+esc(v.id)+'">'+esc(cpt_('edit'))+'</button>' : '')+'</div>'; }
function cptNeedHtml_(n, named){
  var can=cptSt_().d.can.write, bits=[named ? cptName_(n.church) : '', cptAgo_(cptOn_(n.at)), n.st==='doing' && !n.team && n.whoName ? cpt_('by',{x:n.whoName.split(' ')[0]}) : ''].filter(Boolean).join(' · ');
  return '<div class="mdTipRow cptNeed" data-cptneed="'+esc(n.id)+'"><span class="mdTipIc" aria-hidden="true">'+cptNeedIc_(n.kind)+'</span><p>'+esc(cptNeedT_(n))+'<small>'+esc(bits)+'</small>'+(n.team ? '<small class="cptTeam '+n.team+'">'+({ asked:'⏳', yes:'✓', done:'✓', no:'✗' }[n.team])+' '+esc(cpt_('t_'+n.team))+'</small>' : '')+'</p>'+
    (can ? '<div class="cptActs">'+(n.kind==='team' && !n.team ? '<button class="btn small ghost" data-cpt="askTeam|'+esc(n.id)+'">🧭 '+esc(cpt_('askTeam'))+'</button>' : n.st==='open' ? '<button class="btn small ghost" data-cpt="needSt|'+esc(n.id)+'|doing">'+esc(cpt_('onIt'))+'</button>' : '')+'<button class="btn small ghost" data-cpt="needSt|'+esc(n.id)+'|done">✓ '+esc(cpt_('isDone'))+'</button>'+(named ? '' : '<button class="linkbtn inline cptX" data-cpt="needDel|'+esc(n.id)+'" aria-label="'+esc(cpt_('remove'))+'">✕</button>')+'</div>' : '')+'</div>';
}
function cptOn_(iso){ var x=Date.parse(iso||''); return isNaN(x) ? cptSt_().d.today : new Date(x+7*36e5).toISOString().slice(0,10); }
/* the churches our staff already go to: tick, and they are partners — the record stays the base's */
function cptOfferHtml_(open){
  var T=cptSt_(), O=T.d.offer; if(!O.length || !T.d.can.write) return ''; var n=O.filter(function(b){ return T.offer[b.id]; }).length;
  var body='<p class="hint">'+esc(cpt_('offerSub'))+'</p><div class="mdChips cptOffer">'+O.map(function(b){ var on=!!T.offer[b.id]; return '<button class="chip'+(on ? ' on' : '')+'" aria-pressed="'+on+'" data-cpt="offer|'+esc(b.id)+'">'+(on ? '✓ ' : '')+esc(b.name)+'</button>'; }).join('')+'</div><button class="btn cptWide" data-cpt="offerGo"'+(n ? '' : ' disabled')+'>'+esc(!n ? cpt_('offerNo') : n===1 ? cpt_('offerGo1') : cpt_('offerGo',{n:n}))+'</button>';
  return '<section class="card" id="cptOffer">'+(open ? '<h3>⛪ '+esc(cpt_('offer'))+'</h3>'+body : '<details'+(n ? ' open' : '')+'><summary>⛪ '+esc(cpt_('offer'))+' · '+O.length+'</summary>'+body+'</details>')+'</section>';
}

/* ---------- Churches ---------- */
function cptListHtml_(){
  var g=cptGate_(); if(g) return g; var T=cptSt_(), d=T.d, can=d.can.write; if(T.form && T.form.tab==='list' && can) return cptFormHtml_(); if(T.one && cptChurch_(T.one)) return cptOneHtml_(cptChurch_(T.one));
  var ord={ how:0, late:1, soon:2, plan:3, ok:4 }, L=cptActive_().slice().sort(function(a,b){ return ord[cptState_(a).k]-ord[cptState_(b).k] || (a.last||'').localeCompare(b.last||'') || a.name.localeCompare(b.name); }), R=d.churches.filter(function(c){ return c.rest; });
  var h='<div class="mdPage tcPage cptPage" id="cptList">';
  if(L.length+R.length>5) h+='<input type="search" class="cptFind" data-cptq placeholder="🔎 '+esc(cpt_('find'))+'" aria-label="'+esc(cpt_('find'))+'" value="'+esc(T.q)+'">';
  if(can) h+='<button class="btn cptWide" data-cpt="add">＋ '+esc(cpt_('add'))+'</button>';
  if(!d.churches.length) h+='<section class="card"><p class="hint">'+esc(cpt_(can ? 'heroStartSub' : 'heroRead'))+'</p></section>';
  var card=function(c){ return '<button class="card cptCard" data-cpt="open|'+esc(c.id)+'" data-cptname="'+esc((c.name+' '+c.place+' '+c.pastor).toLowerCase())+'"'+(cptHit_(c) ? '' : ' hidden')+'><span class="cptCardT"><b>'+esc(c.name)+'</b>'+cptTag_(c)+'</span>'+(c.place ? '<small>📍 '+esc(c.place)+'</small>' : '')+'<small>'+[ '<u class="cptK">'+cptKindIc_(c.kind)+' '+esc(cpt_('k_'+c.kind))+'</u>', c.size!=null ? esc(cpt_('people',{n:opsN_(c.size)})) : ''].filter(Boolean).join(' · ')+'</small><small>'+esc(c.last ? cpt_('last',{x:cptAgo_(c.last)}) : cpt_('never'))+'</small></button>'; };
  h+='<div class="cptCards">'+L.map(card).join('')+'</div><p class="hint" id="cptNoFind"'+(T.q && !d.churches.some(cptHit_) ? '' : ' hidden')+'>'+esc(cpt_('noFind'))+'</p>';
  h+=cptOfferHtml_(!d.churches.length);
  if(R.length) h+='<details class="cptRest" id="cptRest"'+(T.q ? ' open' : '')+'><summary>💤 '+esc(cpt_('resting'))+' · '+R.length+'</summary><p class="hint">'+esc(cpt_('restSub'))+'</p><div class="cptCards">'+R.map(card).join('')+'</div></details>';
  return h+'</div>';
}
function cptHit_(c){ var q=String(cptSt_().q||'').trim().toLowerCase(); return !q || (c.name+' '+c.place+' '+c.pastor).toLowerCase().indexOf(q)>-1; }
function cptKindIc_(k){ return (CPT_KIND_C.filter(function(x){ return x[0]===k; })[0]||['',''])[1]; }
/* a number to call, or a Telegram name to open; anything else is only text */
function cptPhone_(v){ var m=String(v||'').match(/\+?\d[\d\s().-]{6,}\d/), g=String(v||'').match(/(?:^|\s)@([A-Za-z0-9_]{4,32})/); return (m ? ' <a class="btn small ghost" href="tel:'+esc(m[0].replace(/[^\d+]/g,''))+'">📞 '+esc(cpt_('call'))+'</a>' : '')+(g ? ' <a class="btn small ghost" href="https://t.me/'+esc(g[1])+'" target="_blank" rel="noopener">Telegram</a>' : ''); }
function cptOneHtml_(c){
  var T=cptSt_(), d=T.d, can=d.can.write, P=cptPlans_(c.id), V=d.done.filter(function(v){ return v.church===c.id; }), N=d.needs.filter(function(n){ return n.church===c.id; }), open=N.filter(function(n){ return n.st!=='done'; }), did=N.filter(function(n){ return n.st==='done'; }), ct=c.contact||c.baseContact||'';
  var line=function(ic, x){ return x ? '<p class="cptLine"><span aria-hidden="true">'+ic+'</span><span>'+x+'</span></p>' : ''; };
  var h='<div class="mdPage tcPage cptPage" id="cptOne"><button class="linkbtn inline cptBack" data-cpt="list">← '+esc(cpt_('list'))+'</button>';
  h+='<section class="card" id="cptInfo"><div class="cptCardT"><h2>'+esc(c.name)+'</h2>'+cptTag_(c)+'</div>'+(c.rest ? '<p class="hint">💤 '+esc([cptDay_(c.rest.at), c.rest.why].filter(Boolean).join(' · '))+'</p>' : '')+
    line(cptKindIc_(c.kind), esc(cpt_('k_'+c.kind))+(c.size!=null ? ' · '+esc(cpt_('people',{n:opsN_(c.size)})) : ''))+
    line('📍', c.place || c.map ? esc(c.place)+' <a class="btn small ghost" target="_blank" rel="noopener" href="'+esc(cptMap_(c))+'">🗺️ '+esc(cpt_('map'))+'</a>' : '')+
    line('🕒', esc([c.times, c.lang ? cpt_('l_'+c.lang) : ''].filter(Boolean).join(' · ')))+
    line('👤', c.pastor || ct ? esc(c.pastor)+(ct ? (c.pastor ? ' · ' : '')+'<span id="cptPhone">'+esc(ct)+'</span>'+cptPhone_(ct) : '') : '')+
    line('💛', esc(c.careName ? cpt_('care',{x:c.careName}) : cpt_('careNo')))+line('🔁', esc(cpt_('everyL',{x:cpt_('e'+c.every)})))+line('🏠', c.here.length ? esc(cpt_('here',{x:c.here.join(', ')})) : '')+line('💬', c.note ? '<span class="cptNote">'+esc(c.note)+'</span>' : '')+
    (can ? '<div class="cptActs cptMain">'+(c.rest ? '<button class="btn" data-cpt="wake|'+esc(c.id)+'">'+esc(cpt_('wake'))+'</button>' : '<button class="btn" data-cpt="visited|'+esc(c.id)+'">⛪ '+esc(cpt_('iVisited'))+'</button><button class="btn ghost" data-cpt="plan|'+esc(c.id)+'">📅 '+esc(cpt_('plan'))+'</button>')+'<button class="btn ghost" data-cpt="edit|'+esc(c.id)+'">✎ '+esc(cpt_('edit'))+'</button></div>' : '')+'</section>';
  h+='<section class="card"><div class="mdHd"><h3>🤲 '+esc(cpt_('needs'))+'</h3>'+(can ? '<button class="linkbtn inline" data-cpt="need|'+esc(c.id)+'">＋ '+esc(cpt_('needAddS'))+'</button>' : '')+'</div>'+(open.length ? open.map(function(n){ return cptNeedHtml_(n, false); }).join('') : '<p class="hint">'+esc(cpt_('needsNo'))+'</p>')+
    (did.length ? '<details><summary>'+esc(cpt_('doneN',{n:did.length}))+'</summary>'+did.slice().reverse().map(function(n){ return '<p class="tcLog">✓ '+esc(cptNeedT_(n))+' · '+esc(cptDay_(n.doneOn))+(can ? ' <button class="linkbtn inline" data-cpt="needSt|'+esc(n.id)+'|open">'+esc(cpt_('reopen'))+'</button>' : '')+'</p>'; }).join('')+'</details>' : '')+'</section>';
  var vis=function(v){ return '<div class="cptVisit"><div class="cptVisitT"><b>'+esc(cptCap_(cptDay_(v.date)))+'</b>'+(can ? '<button class="linkbtn inline" data-cpt="visitEd|'+esc(v.id)+'">'+esc(cpt_('edit'))+'</button>' : '')+'</div><small>'+esc([cptFirst_(v.whoNames), v.there!=null ? cpt_('there',{n:opsN_(v.there)}) : '', v.salv ? cpt_('salvN',{n:v.salv}) : '', v.bapt ? cpt_('baptN',{n:v.bapt}) : ''].filter(Boolean).join(' · '))+'</small>'+(v.what.length ? '<small>'+esc(cptWhat_(v.what))+'</small>' : '')+(v.did ? '<p>'+esc(v.did)+'</p>' : '')+'</div>'; };
  h+='<section class="card" id="cptVisits"><h3>⛪ '+esc(cpt_('visits'))+'</h3>'+P.map(function(v){ return cptPlanRow_(v, false); }).join('')+(V.length ? V.slice(0,4).map(vis).join('')+(V.length>4 ? '<details><summary>'+esc(cpt_('more'))+' · '+(V.length-4)+'</summary>'+V.slice(4).map(vis).join('')+'</details>' : '') : P.length ? '' : '<p class="hint">'+esc(cpt_('visitsNo'))+'</p>')+'</section>';
  return h+'</div>';
}

/* ---------- the forms ---------- */
function cptRid_(){ return 'cv'+Date.now().toString(36)+Math.random().toString(36).slice(2,10); }
function cptPicker_(key, field, multi){
  var F=cptSt_().form, camp=S.me.campus, first=function(p){ return (p.dept===CPT_D && p.ministry===CPT_M) || (p.ministries||[]).indexOf(CPT_D+'|'+CPT_M)>-1 || p.id===S.me.id; };
  return ppickHtml_({ key:key, multi:multi, chosen:multi ? F[field] : F[field] ? [F[field]] : [], placeholder:cpt_(field==='care' ? 'c_care' : F.k==='done' ? 'f_went' : 'f_goes'),
    people:(S.roster||[]).filter(function(p){ return p.campus===camp; }).sort(function(a,b){ return String(a.name).localeCompare(String(b.name)); }).map(function(p){ return { id:p.id, name:p.name, sub:t(p.ministry||p.dept||''), first:first(p), group:'' }; }),
    onPick:function(id){ if(multi){ if(F[field].indexOf(id)<0) F[field].push(id); } else F[field]=id; render(); }, onRemove:function(id){ if(multi) F[field]=F[field].filter(function(x){ return x!==id; }); else F[field]=''; render(); } });
}
function cptChips_(op, list, on, label){ return '<div class="mdChips" role="group">'+list.map(function(k){ var o=on(k); return '<button type="button" class="chip'+(o ? ' on' : '')+'" aria-pressed="'+o+'" data-cpt="'+op+'|'+k+'">'+esc(label(k))+'</button>'; }).join('')+'</div>'; }
function cptFormHtml_(){
  var T=cptSt_(), F=T.form, d=T.d, L=function(k, id){ return '<label class="f" for="'+id+'">'+esc(cpt_(k))+'</label>'; }, H=function(k){ return '<div class="f">'+esc(cpt_(k))+'</div>'; };
  var inp=function(f, ty, ph, mx, extra){ return '<input type="'+ty+'" id="cptf_'+f+'" data-cptf="'+f+'" value="'+esc(F[f]==null ? '' : F[f])+'"'+(ph ? ' placeholder="'+esc(ph)+'"' : '')+(mx ? ' maxlength="'+mx+'"' : '')+(ty==='number' ? ' inputmode="numeric" min="0"' : '')+(extra||'')+'>'; };
  var area=function(f, ph, mx){ return '<textarea id="cptf_'+f+'" data-cptf="'+f+'" rows="3" maxlength="'+mx+'"'+(ph ? ' placeholder="'+esc(ph)+'"' : '')+'>'+esc(F[f]||'')+'</textarea>'; };
  var top=function(title){ return '<div class="mdPage tcPage cptPage cptForm" id="cptForm" data-cptform="'+F.k+'"><button class="linkbtn inline cptBack" data-cpt="formNo">← '+esc(cpt_('back'))+'</button><h2>'+title+'</h2>'; };
  var emo=function(l, p){ return function(k){ var e=l.filter(function(x){ return x[0]===k; })[0]; return (e ? e[1]+' ' : '')+cpt_(p+k); }; };
  var save=function(k){ return '<div class="cptSave"><button class="btn" data-cpt="save">'+esc(cpt_(k||'save'))+'</button></div>'; };
  var which=function(){ if(F.fixed) return ''; var A=cptActive_().slice().sort(function(a,b){ return a.name.localeCompare(b.name); });
    return L('f_which','cptf_church')+'<select id="cptf_church" data-cptf="church"><option value="">'+esc(cpt_('f_pick'))+'</option>'+A.map(function(c){ return '<option value="'+esc(c.id)+'"'+(F.church===c.id ? ' selected' : '')+'>'+esc(c.name)+'</option>'; }).join('')+(F.k==='done' ? '<option value="_new"'+(F.church==='_new' ? ' selected' : '')+'>'+esc(cpt_('f_new'))+'</option>' : '')+'</select>'+(F.church==='_new' ? L('f_newNm','cptf_newName')+inp('newName','text','',80)+'<p class="hint">🌱 '+esc(cpt_('f_newSub'))+'</p>' : ''); };
  var c=cptChurch_(F.church), title=function(ic, k){ return ic+' '+esc(cpt_(k))+(F.fixed && c ? '<small>'+esc(c.name)+'</small>' : ''); }, h;
  if(F.k==='done'){
    var y=addDaysISO_(d.today, -1);
    h=top(title('⛪', F.id && F.was==='done' ? 'visits' : F.id ? 'how' : 'iVisited'))+'<section class="card">'+which()+H('f_when')+'<div class="mdChips cptWhen"><button type="button" class="chip'+(F.date===d.today ? ' on' : '')+'" aria-pressed="'+(F.date===d.today)+'" data-cpt="day|'+d.today+'">'+esc(cpt_('today'))+'</button><button type="button" class="chip'+(F.date===y ? ' on' : '')+'" aria-pressed="'+(F.date===y)+'" data-cpt="day|'+y+'">'+esc(cpt_('yest'))+'</button>'+inp('date','date','',0,' max="'+d.today+'" aria-label="'+esc(cpt_('f_date'))+'"')+'</div>'+
      H('f_went')+cptPicker_('cptwho','who',true)+H('f_did')+cptChips_('what', CPT_WHAT_C.map(function(x){ return x[0]; }), function(k){ return F.what.indexOf(k)>-1; }, emo(CPT_WHAT_C,'w_'))+'</section>'+
      '<section class="card">'+L('f_there','cptf_there')+inp('there','number','',0,' max="20000"')+(c && c.size!=null ? '<p class="hint">'+esc(cpt_('f_thereWas',{n:opsN_(c.size)}))+'</p>' : '')+'<div class="cptTwo"><div>'+L('f_salv','cptf_salv')+inp('salv','number','0')+'</div><div>'+L('f_bapt','cptf_bapt')+inp('bapt','number','0')+'</div></div>'+L('f_story','cptf_did')+area('did', cpt_('f_storyPh'), 1000)+'</section>'+
      (F.was==='done' ? '' : '<section class="card">'+H('f_needs')+cptChips_('nk', CPT_NEED_C.map(function(x){ return x[0]; }), function(k){ return F.nk.indexOf(k)>-1; }, emo(CPT_NEED_C,'n_'))+(F.nk.length ? inp('nt','text',cpt_(F.nk.indexOf('other')>-1 ? 'f_whatN' : 'f_needPh'),200,' aria-label="'+esc(cpt_('f_needPh'))+'"') : '')+
      H('f_next')+cptChips_('nx', ['0','14','30','61'], function(k){ return String(F.nx)===k; }, function(k){ return k==='0' ? cpt_('f_notYet') : cpt_('in'+k); })+(F.nx!=='0' ? inp('next','date','',0,' min="'+addDaysISO_(d.today,1)+'" aria-label="'+esc(cpt_('f_date'))+'"') : '')+'</section>')+save();
    if(F.id && F.was==='done') h+='<button class="linkbtn inline danger" data-cpt="visitDel">'+esc(cpt_('visitDel'))+'</button>';
    return h+'</div>';
  }
  if(F.k==='plan') return top(title('📅','plan'))+'<section class="card">'+which()+'<div class="cptTwo"><div>'+L('f_date','cptf_date')+inp('date','date','',0,' min="'+d.today+'"')+'</div><div>'+L('f_time','cptf_time')+inp('time','time')+'</div></div>'+H('f_goes')+cptPicker_('cptwho','who',true)+H('f_for')+cptChips_('what', CPT_WHAT_C.map(function(x){ return x[0]; }), function(k){ return F.what.indexOf(k)>-1; }, emo(CPT_WHAT_C,'w_'))+L('f_bring','cptf_note')+area('note','',400)+'<p class="hint">✅ '+esc(cpt_('f_gets'))+'</p></section>'+save('savePlan')+(F.id ? '<button class="linkbtn inline danger" data-cpt="visitDel">'+esc(cpt_('visitDel'))+'</button>' : '')+'</div>';
  if(F.k==='need') return top(title('🤲','needAdd'))+'<section class="card">'+which()+H('f_needs')+cptChips_('nk1', CPT_NEED_C.map(function(x){ return x[0]; }), function(k){ return F.kind===k; }, emo(CPT_NEED_C,'n_'))+inp('text','text',cpt_(F.kind==='other' ? 'f_whatN' : 'f_needPh'),200,' aria-label="'+esc(cpt_('f_needPh'))+'"')+'</section>'+save()+'</div>';
  /* a church */
  h=top(F.id ? '✎ '+esc(cptName_(F.id)) : '⛪ '+esc(cpt_('c_new')))+'<section class="card">'+(F.linked ? '<p class="hint">🔗 '+esc(cpt_('c_linked'))+'</p>' : L('c_name','cptf_name')+inp('name','text','',80)+L('c_place','cptf_place')+inp('place','text',cpt_('c_placePh'),160)+L('c_times','cptf_times')+inp('times','text',cpt_('c_timesPh'),120))+
    H('c_kind')+cptChips_('kind', ['support','lead','friend'], function(k){ return F.kind===k; }, emo(CPT_KIND_C,'k_'))+'<p class="hint">'+esc(cpt_('kh_'+F.kind))+'</p>'+H('c_every')+cptChips_('every', CPT_EVERY_C, function(k){ return F.every===k; }, function(k){ return cpt_('e'+k); })+'</section>';
  h+='<section class="card">'+L('c_pastor','cptf_pastor')+inp('pastor','text','',80)+(d.can.contact ? L('c_contact','cptf_contact')+inp('contact','text',F.baseContact||'',120)+'<p class="hint">🔒 '+esc(cpt_('c_contactSub'))+'</p>' : '')+H('c_care')+cptPicker_('cptcare','care',false)+'</section>';
  h+='<section class="card">'+'<div class="cptTwo"><div>'+L('c_size','cptf_size')+inp('size','number',cpt_('f_opt'),0,' max="20000"')+'</div><div>'+L('c_before','cptf_before')+inp('before','date','',0,' max="'+d.today+'"')+'</div></div><p class="hint">'+esc(cpt_('c_beforeSub'))+'</p>'+(F.linked ? '' : H('c_lang')+cptChips_('lang', ['km','en','both'], function(k){ return F.lang===k; }, function(k){ return cpt_('l_'+k); })+L('c_map','cptf_map')+inp('map','text','https://…',500,' inputmode="url"'))+L('c_note','cptf_note')+area('note','',800)+'</section>'+save();
  if(F.id){ var me=cptChurch_(F.id);
    if(!me.rest) h+=T.rest==null ? '<button class="linkbtn inline" data-cpt="rest">💤 '+esc(cpt_('rest'))+'</button>' : '<section class="card" id="cptRestAsk"><p class="hint">'+esc(cpt_('restHow'))+'</p><label class="f" for="cptRestWhy">'+esc(cpt_('restQ'))+'</label><input type="text" id="cptRestWhy" data-cptwhy maxlength="200" value="'+esc(T.rest)+'"><div class="cptActs"><button class="btn small" data-cpt="restGo">'+esc(cpt_('restGo'))+'</button><button class="btn small ghost" data-cpt="restNo">'+esc(cpt_('cancel'))+'</button></div></section>';
    if(!d.done.concat(d.planned).some(function(v){ return v.church===F.id; }) && !d.needs.some(function(n){ return n.church===F.id; })) h+='<button class="linkbtn inline danger" data-cpt="churchDel">'+esc(cpt_('del'))+'</button>'; }
  return h+'</div>';
}
function cptForm_(F){ var T=cptSt_(); F.tab=document.querySelector('#cptList,#cptOne') ? 'list' : 'dash'; T.form=F;   // a form belongs to the tab it was opened on: the other tab still opens, and it waits here
  T.rest=null; if(S.ppick){ delete S.ppick.cptwho; delete S.ppick.cptcare; } T.y=window.scrollY; render(); window.scrollTo(0,0); }
function cptVisitForm_(church, v){ cptForm_({ k:'done', id:v ? v.id : '', was:v ? v.status : '', fixed:!!church, church:church||'', newName:'', date:v ? (v.date>cptSt_().d.today ? cptSt_().d.today : v.date) : cptSt_().d.today, who:v && v.who.length ? v.who.slice() : [S.me.id], what:v ? v.what.slice() : [], there:v && v.there!=null ? v.there : '', salv:v && v.salv ? v.salv : '', bapt:v && v.bapt ? v.bapt : '', did:v ? v.did : '', nk:[], nt:'', nx:'0', next:'', rid:cptRid_() }); }
function cptPlanForm_(church, v){ var T=cptSt_(), c=cptChurch_(church); cptForm_({ k:'plan', id:v ? v.id : '', fixed:!!church, church:church||'', date:v ? v.date : '', time:v ? v.time : '', who:v ? v.who.slice() : [c && c.care ? c.care : S.me.id], what:v ? v.what.slice() : [], note:v ? v.note : '', rid:cptRid_() }); }
function cptChurchForm_(c){ cptForm_(c ? { k:'church', id:c.id, linked:c.linked, name:c.name, place:c.place, map:c.map, times:c.times, lang:c.lang, kind:c.kind, every:c.every, pastor:c.pastor, contact:c.contact||'', baseContact:c.baseContact||'', care:c.care, size:c.size==null ? '' : c.size, before:c.before||'', note:c.note } : { k:'church', id:'', linked:false, name:'', place:'', map:'', times:'', lang:'', kind:'support', every:61, pastor:'', contact:'', care:S.me.id, size:'', before:'', note:'' }); }
function cptFormSave_(){
  var T=cptSt_(), F=T.form; if(!F) return;
  var out=function(d, msg, church){ T.form=null; T.rest=null; if(church){ T.one=church; } showMsg(cpt_(msg)); setTimeout(function(){ window.scrollTo(0,0); }, 30); };
  if((F.k==='done' || F.k==='plan' || F.k==='need') && !F.church){ showMsg(cpt_('e_no_church')); return; }
  if(F.k==='done'){
    if(F.church==='_new' && !F.newName.trim()){ showMsg(cpt_('e_no_name')); return; }
    if(!F.who.length){ showMsg(cpt_('e_no_who')); return; }
    var lone=F.nk.length===1 || F.nk.indexOf('other')<0 ? F.nk[0] : 'other', needs=F.nk.map(function(k){ return { kind:k, text:k===lone ? F.nt : '' }; });   // the words go with the one need, or with "something else"
    if(F.nk.indexOf('other')>-1 && !String(F.nt).trim()){ showMsg(cpt_('e_no_name')); return; }
    cptSave_('done', { id:F.id, church:F.church==='_new' ? '' : F.church, newName:F.church==='_new' ? F.newName : '', date:F.date, who:F.who, what:F.what, there:F.there, salv:F.salv, bapt:F.bapt, did:F.did, needs:needs, next:F.nx!=='0' ? F.next : '', rid:F.rid }, function(d){ out(d,'savedV'); });
  } else if(F.k==='plan'){
    if(!F.date){ showMsg(cpt_('e_bad_date')); return; } if(!F.who.length){ showMsg(cpt_('e_no_who')); return; }
    cptSave_('plan', { id:F.id, church:F.church, date:F.date, time:F.time, who:F.who, what:F.what, note:F.note, rid:F.rid }, function(d){ out(d,'savedP'); });
  } else if(F.k==='need'){
    if(F.kind==='other' && !F.text.trim()){ showMsg(cpt_('e_no_name')); return; }
    cptSave_('need', { church:F.church, kind:F.kind, text:F.text }, function(d){ out(d,'saved'); });
  } else {
    if(!F.linked && !F.name.trim()){ showMsg(cpt_('e_no_name')); return; }
    cptSave_('church', { id:F.id, name:F.name, place:F.place, map:F.map, times:F.times, lang:F.lang, kind:F.kind, every:F.every, pastor:F.pastor, contact:T.d.can.contact ? F.contact : undefined, care:F.care, size:F.size, before:F.before, note:F.note }, function(d){ S.mmTab='cptlist'; out(d,'saved', d.saved); });
  }
}

/* ---------- taps and typing ---------- */
document.addEventListener('input', function(e){
  var el=e.target; if(!el || !el.getAttribute || !S.cpt) return; var T=S.cpt, f=el.getAttribute('data-cptf');
  if(f && T.form){ T.form[f]=el.value; if(f==='church') render();
    else if(f==='date') document.querySelectorAll('.cptWhen .chip').forEach(function(c){ var on=c.getAttribute('data-cpt')==='day|'+el.value; c.classList.toggle('on', on); c.setAttribute('aria-pressed', on); }); }   // no redraw: it would shut the phone's date wheel
  else if(el.hasAttribute('data-cptwhy')) T.rest=el.value;
  else if(el.hasAttribute('data-cptq')){ T.q=el.value; var any=false, q=T.q.trim().toLowerCase();   // no redraw: the box keeps its place
    document.querySelectorAll('.cptCard').forEach(function(c){ var hit=!q || c.getAttribute('data-cptname').indexOf(q)>-1; c.hidden=!hit; any=any||hit; }); var r=document.getElementById('cptRest'), n=document.getElementById('cptNoFind'); if(r && q) r.open=true; if(n) n.hidden=any; }
});
document.addEventListener('click', function(e){
  var tb=e.target && e.target.closest ? e.target.closest('.mmTabs [data-mmtab="cptlist"]') : null; if(tb && S.cpt && S.cpt.one && !S.cpt.form){ S.cpt.one=''; render(); return; }   // the tab itself always shows the whole list
  var b=e.target && e.target.closest ? e.target.closest('[data-cpt]') : null; if(!b || !S.me) return;
  var a=b.getAttribute('data-cpt').split('|'), op=a[0], T=cptSt_(), d=T.d, F=T.form; gpTap();
  if(op==='retry'){ T.err=''; cptLoad_(true); render(); return; } if(!d) return;
  var visit=function(id){ return d.planned.concat(d.done).filter(function(v){ return v.id===id; })[0]; }, tog=function(l, k){ var i=l.indexOf(k); if(i>-1) l.splice(i,1); else l.push(k); }, v;
  if(op==='tab'){ S.mmTab=a[1]; T.one=''; T.form=null; render(); window.scrollTo(0,0); }
  else if(op==='open'){ S.mmTab='cptlist'; T.one=a[1]; T.form=null; render(); window.scrollTo(0,0); }
  else if(op==='list'){ T.one=''; render(); window.scrollTo(0,0); }
  else if(op==='visited') cptVisitForm_(a[1]||'', null);
  else if(op==='tell' || op==='visitEd'){ if((v=visit(a[1]))) cptVisitForm_(v.church, v); }
  else if(op==='plan') cptPlanForm_(a[1]||'', null);
  else if(op==='planEd'){ if((v=visit(a[1]))) cptPlanForm_(v.church, v); }
  else if(op==='need') cptForm_({ k:'need', fixed:!!a[1], church:a[1]||'', kind:'bibles', text:'' });
  else if(op==='add') cptChurchForm_(null);
  else if(op==='edit'){ if(cptChurch_(a[1])) cptChurchForm_(cptChurch_(a[1])); }
  else if(op==='formNo'){ T.form=null; T.rest=null; render(); window.scrollTo(0, T.y||0); }
  else if(op==='save') cptFormSave_();
  else if(op==='allN'){ T.allN=true; render(); }
  else if(op==='offer'){ if(T.offer[a[1]]) delete T.offer[a[1]]; else T.offer[a[1]]=1; render(); }
  else if(op==='offerGo'){ var ids=d.offer.filter(function(x){ return T.offer[x.id]; }).map(function(x){ return x.id; }); if(ids.length) cptSave_('link', { ids:ids }, function(){ T.offer={}; showMsg(cpt_('linkedOk')); }); }
  else if(op==='prayCopy') mdCopyText_(cptPrayText_(), cpt_('copied'));
  else if(op==='needSt') cptSave_('needSt', { id:a[1], st:a[2] }, function(){ showMsg(cpt_('saved')); });
  else if(op==='needDel'){ v=d.needs.filter(function(n){ return n.id===a[1]; })[0]; if(!v || !gpAsk_(cpt_('needDelQ',{x:cptNeedT_(v)}))) return; cptSave_('needDel', { id:a[1] }); }
  else if(op==='askTeam'){ if(!gpAsk_(cpt_('askQ'))) return; cptSave_('needTeam', { id:a[1] }, function(){ showMsg(cpt_('asked')); }); }
  else if(op==='wake') cptSave_('back', { id:a[1] }, function(){ showMsg(cpt_('saved')); });
  else if(!F) return;
  else if(op==='day'){ F.date=a[1]; render(); }
  else if(op==='what'){ tog(F.what, a[1]); render(); }
  else if(op==='nk'){ tog(F.nk, a[1]); render(); }
  else if(op==='nk1'){ F.kind=a[1]; render(); }
  else if(op==='nx'){ F.nx=a[1]; F.next=a[1]==='0' ? '' : addDaysISO_(d.today, Number(a[1])); render(); }
  else if(op==='kind' || op==='lang'){ F[op]=op==='lang' && F.lang===a[1] ? '' : a[1]; render(); }
  else if(op==='every'){ F.every=Number(a[1]); render(); }
  else if(op==='rest'){ T.rest=''; render(); var w=document.getElementById('cptRestWhy'); if(w) w.focus(); }
  else if(op==='restNo'){ T.rest=null; render(); }
  else if(op==='restGo') cptSave_('rest', { id:F.id, why:T.rest||'' }, function(){ T.form=null; T.rest=null; showMsg(cpt_('saved')); });
  else if(op==='churchDel'){ if(!gpAsk_(cpt_('delQ',{x:cptName_(F.id)}))) return; cptSave_('churchDel', { id:F.id }, function(){ T.form=null; T.one=''; showMsg(cpt_('saved')); }); }
  else if(op==='visitDel'){ if(!gpAsk_(cpt_('visitDelQ'))) return; cptSave_('visitDel', { id:F.id }, function(){ T.form=null; showMsg(cpt_('saved')); }); }
});
