/* ==================== Outreach Teams: the Dashboard (Dec 2026) ====================
   Community Service › Outreach Teams, the first tab (its key is still `teams`). For the people who host short-term teams: which teams are here, who
   comes next, and what each one still needs — the soonest team first, the longest overdue thing first, each line a tap to where it is done.
   Server: api.js "Outreach Teams' Dashboard" (thGet) — one read when the tab opens, nothing stored. Everything on it is done in the place it always
   was (the portal, SR Hospitality, Outreach schedules, the Teams Database, GP Tasks); only "did the ministry say yes" and "is the ride booked" are
   marked here, with the call Evangelism's page uses (outreachCoord), so the two always agree.
   - A team's card (`thCardHtml_`): "6 of 11 ready · flights and rooms missing", then the lines wanted now. A thing not wanted yet is only counted
     under "Later"; the whole list opens under it. Teams here and those coming within `TH_OPEN` days are open; the rest are one line until tapped.
   - `thGo_` says where a line goes. The portal only for someone who can open that application (`open` from the server); anyone else is told who can.
   - **Write to them** (`thMsgHtml_`): the message to copy — what we still need from a team, the beds to ask Hospitality for, a thank-you after they
     leave. Nothing is sent from here. English for teams from abroad, Khmer for a team from Cambodia, and it can be changed before it is copied.
   - Today's and tomorrow's visits (orTodayComingHtml_, 36-outreach.js) are here as before.
   Words {en, km} in TH_TX; the Khmer is a draft. One listener on the document: data-th="op|…". */
var TH_OPEN=30, TH_SOON=14;
var TH_TX={
  dash:{en:'Dashboard',km:'ផ្ទាំងគ្រប់គ្រង'}, loading:{en:'Loading…',km:'កំពុងផ្ទុក…'}, failed:{en:'The teams didn’t load. Check your connection.',km:'មិនអាចផ្ទុកក្រុមបានទេ។ សូមពិនិត្យអ៊ីនធឺណិត។'}, retry:{en:'Try again',km:'ព្យាយាមម្តងទៀត'}, notSaved:{en:'Not saved. Try again.',km:'មិនបានរក្សាទុកទេ។ សូមព្យាយាមម្តងទៀត។'},
  hero1:{en:'1 thing to do now',km:'មានកិច្ចការ 1 ត្រូវធ្វើឥឡូវ'}, heroN:{en:'{n} things to do now',km:'មានកិច្ចការ {n} ត្រូវធ្វើឥឡូវ'}, hero0:{en:'Nothing is waiting for us today',km:'ថ្ងៃនេះគ្មានអ្វីរង់ចាំយើងទេ'}, heroNone:{en:'No teams here or coming yet',km:'មិនទាន់មានក្រុមនៅទីនេះ ឬនឹងមកទេ'}, heroNoneSub:{en:'Send a team the application link. When they apply, they show up here with everything they still need.',km:'ផ្ញើតំណដាក់ពាក្យទៅក្រុមមួយ។ ពេលពួកគេដាក់ពាក្យ ពួកគេនឹងបង្ហាញនៅទីនេះ ជាមួយអ្វីៗដែលនៅខ្វះ។'},
  here1:{en:'1 team here',km:'មានក្រុម 1 នៅទីនេះ'}, hereN:{en:'{n} teams here',km:'មានក្រុម {n} នៅទីនេះ'}, here0:{en:'No team here today',km:'ថ្ងៃនេះគ្មានក្រុមនៅទីនេះទេ'}, peopleN:{en:'{n} people',km:'{n} នាក់'}, person1:{en:'1 person',km:'1 នាក់'}, nextUp:{en:'Next: {x}, {d}',km:'បន្ទាប់៖ {x} {d}'}, startWith:{en:'Start with',km:'ចាប់ផ្តើមពី'},
  d0:{en:'today',km:'ថ្ងៃនេះ'}, d1:{en:'tomorrow',km:'ថ្ងៃស្អែក'}, dN:{en:'in {n} days',km:'ក្នុង {n} ថ្ងៃទៀត'}, wN:{en:'in {n} weeks',km:'ក្នុង {n} សប្តាហ៍ទៀត'}, mN:{en:'in {n} months',km:'ក្នុង {n} ខែទៀត'},
  hereH:{en:'Here now',km:'នៅទីនេះឥឡូវ'}, comingH:{en:'Coming',km:'នឹងមកដល់'}, comingNo:{en:'No other team has dates yet.',km:'មិនទាន់មានក្រុមផ្សេងដែលមានកាលបរិច្ឆេទទេ។'}, moreTeams:{en:'Show {n} more',km:'បង្ហាញ {n} ទៀត'}, comes:{en:'Comes {d}',km:'មក {d}'}, leaves:{en:'Leaves {d}',km:'ចេញ {d}'}, noSize:{en:'how many people?',km:'ប៉ុន្មាននាក់?'},
  ready:{en:'{a} of {b} ready',km:'រួច {a} ក្នុងចំណោម {b}'}, allReady:{en:'Everything is ready',km:'រួចរាល់ទាំងអស់'}, missing:{en:'{x} missing',km:'ខ្វះ {x}'}, onTrack:{en:'on time so far',km:'ទាន់ពេលមកដល់ឥឡូវ'}, and:{en:'{a} and {b}',km:'{a} និង {b}'}, andN:{en:'{a} and {n} more',km:'{a} និង {n} ទៀត'}, whole:{en:'The whole list',km:'បញ្ជីទាំងមូល'}, laterN:{en:'Later: {x}',km:'ពេលក្រោយ៖ {x}'}, nowNo:{en:'Nothing is wanted from anyone today.',km:'ថ្ងៃនេះមិនត្រូវការអ្វីពីអ្នកណាទេ។'}, moreN:{en:'{n} more',km:'{n} ទៀត'}, less:{en:'Show less',km:'បង្ហាញតិច'},
  urgent:{en:'Urgent',km:'បន្ទាន់'}, st_done:{en:'Done',km:'រួចរាល់'}, st_now:{en:'Now',km:'ឥឡូវ'}, st_later:{en:'Later',km:'ពេលក្រោយ'}, st_form:{en:'After they apply',km:'ក្រោយពេលពួកគេដាក់ពាក្យ'}, st_docs:{en:'After passports, names and flights',km:'ក្រោយលិខិតឆ្លងដែន ឈ្មោះ និងជើងហោះហើរ'}, st_invitation:{en:'After our letter',km:'ក្រោយលិខិតរបស់យើង'}, st_call1:{en:'After the first call',km:'ក្រោយការហៅលើកទី ១'},
  i_form:{en:'Their application',km:'ពាក្យសុំរបស់ពួកគេ'}, i_call1:{en:'First call with the leader',km:'ការហៅលើកទី ១ ជាមួយអ្នកដឹកនាំ'}, i_passports:{en:'Passport copies',km:'ច្បាប់ចម្លងលិខិតឆ្លងដែន'}, i_photo:{en:'Everyone’s name and photo',km:'ឈ្មោះ និងរូបថតគ្រប់គ្នា'}, i_flights:{en:'Flights',km:'ជើងហោះហើរ'}, i_invitation:{en:'Our letter of invitation',km:'លិខិតអញ្ជើញរបស់យើង'}, i_evisa:{en:'E-visas',km:'ទិដ្ឋាការអេឡិចត្រូនិក'}, i_rooms:{en:'Beds',km:'គ្រែ'}, i_schedule:{en:'Outreach schedule',km:'កាលវិភាគផ្សព្វផ្សាយ'}, i_signed:{en:'Legal papers signed',km:'ឯកសារច្បាប់ដែលបានចុះហត្ថលេខា'}, i_call2:{en:'Second call, to prepare them',km:'ការហៅលើកទី ២ ដើម្បីរៀបចំពួកគេ'}, i_joined:{en:'In the team app',km:'ចូលកម្មវិធីក្រុម'}, i_arrived:{en:'Tick “Arrived”',km:'ធីក «មកដល់ហើយ»'}, i_size:{en:'How many people',km:'ចំនួនមនុស្ស'}, i_host:{en:'Who of us hosts them',km:'អ្នកណាក្នុងចំណោមយើងទទួលពួកគេ'},
  s_form:{en:'application',km:'ពាក្យសុំ'}, s_call1:{en:'first call',km:'ការហៅទី ១'}, s_passports:{en:'passports',km:'លិខិតឆ្លងដែន'}, s_photo:{en:'names and photos',km:'ឈ្មោះ និងរូបថត'}, s_flights:{en:'flights',km:'ជើងហោះហើរ'}, s_invitation:{en:'invitation letter',km:'លិខិតអញ្ជើញ'}, s_evisa:{en:'e-visas',km:'ទិដ្ឋាការ'}, s_rooms:{en:'beds',km:'គ្រែ'}, s_schedule:{en:'schedule',km:'កាលវិភាគ'}, s_signed:{en:'signatures',km:'ហត្ថលេខា'}, s_call2:{en:'second call',km:'ការហៅទី ២'}, s_joined:{en:'team app',km:'កម្មវិធីក្រុម'}, s_arrived:{en:'“Arrived”',km:'«មកដល់ហើយ»'}, s_size:{en:'number of people',km:'ចំនួនមនុស្ស'}, s_host:{en:'host',km:'អ្នកទទួល'}, s_visits:{en:'visits',km:'ការទៅ'}, s_weeks:{en:'numbers',km:'តួលេខ'},
  w_team:{en:'We wait for the team',km:'យើងរង់ចាំក្រុម'}, w_form:{en:'They started it but haven’t sent it in',km:'ពួកគេបានចាប់ផ្តើម តែមិនទាន់ផ្ញើ'}, w_call1:{en:'Call them, then tick it in the portal',km:'ហៅពួកគេ រួចធីកនៅក្នុងផតថល'}, w_call2:{en:'Culture, weather, what to bring. Then tick it.',km:'វប្បធម៌ អាកាសធាតុ អ្វីត្រូវយកមក។ រួចធីក។'}, w_invitation:{en:'Make it and upload it, so they can get e-visas',km:'ធ្វើ ហើយបង្ហោះ ដើម្បីឲ្យពួកគេសុំទិដ្ឋាការ'}, w_rooms:{en:'Nothing is booked yet',km:'មិនទាន់កក់ទេ'}, w_roomsN:{en:'{a} of {b} beds booked',km:'បានកក់គ្រែ {a} ក្នុងចំណោម {b}'}, w_schedule:{en:'Not started yet',km:'មិនទាន់ចាប់ផ្តើម'}, w_draft:{en:'A draft. The team can’t see it yet',km:'សេចក្តីព្រាង។ ក្រុមមិនទាន់ឃើញទេ'}, w_changed:{en:'Changed. The team still sees the old one',km:'បានកែ។ ក្រុមនៅឃើញរបស់ចាស់'}, w_signed:{en:'{a} of {b} have signed everything',km:'{a} ក្នុងចំណោម {b} បានចុះហត្ថលេខាទាំងអស់'}, w_signedL:{en:'Send them the signing link',km:'ផ្ញើតំណចុះហត្ថលេខាទៅពួកគេ'}, w_joined:{en:'{a} of {b} have joined',km:'{a} ក្នុងចំណោម {b} បានចូល'}, w_joinedL:{en:'Send them the app link',km:'ផ្ញើតំណកម្មវិធីទៅពួកគេ'}, w_arrived:{en:'Then they can enter their numbers',km:'បន្ទាប់មកពួកគេអាចបញ្ចូលតួលេខ'}, w_size:{en:'So we can plan beds and food',km:'ដើម្បីយើងរៀបចំគ្រែ និងអាហារ'}, w_host:{en:'Write the name on the team',km:'សរសេរឈ្មោះលើក្រុមនេះ'},
  noPortal:{en:'This is in the portal. {x} can open it.',km:'វានៅក្នុងផតថល។ {x} អាចបើកវាបាន។'}, anAdmin:{en:'An admin',km:'អ្នកគ្រប់គ្រង'}, orAdmin:{en:'{x} or an admin',km:'{x} ឬអ្នកគ្រប់គ្រង'},
  weeks1:{en:'Numbers for week {x}',km:'តួលេខសប្តាហ៍ទី {x}'}, weeks0:{en:'Their numbers',km:'តួលេខរបស់ពួកគេ'}, weeksSub:{en:'Not in yet. The team types them in its app',km:'មិនទាន់មាន។ ក្រុមបញ្ចូលវានៅក្នុងកម្មវិធី'}, weeks0Sub:{en:'Not in yet. Type them on the team',km:'មិនទាន់មាន។ បញ្ចូលវាលើក្រុមនេះ'},
  vis1:{en:'1 visit to sort out',km:'ការទៅ 1 ត្រូវរៀបចំ'}, visN:{en:'{n} visits to sort out',km:'ការទៅ {n} ត្រូវរៀបចំ'}, visAsk:{en:'{n} to ask',km:'ត្រូវសួរ {n}'}, visNo:{en:'{n} can’t host',km:'{n} មិនអាចទទួល'}, visRide:{en:'{n} rides to book',km:'ត្រូវកក់រថយន្ត {n}'}, visRide1:{en:'1 ride to book',km:'ត្រូវកក់រថយន្ត 1'},
  a_none:{en:'Not asked yet',km:'មិនទាន់សួរ'}, a_asked:{en:'Asked, no answer yet',km:'បានសួរ មិនទាន់ឆ្លើយ'}, a_no:{en:'They can’t. Choose another place',km:'ពួកគេមិនអាច។ ជ្រើសរើសកន្លែងផ្សេង'}, a_ride:{en:'No ride booked',km:'មិនទាន់កក់រថយន្ត'}, more:{en:'and {n} more days',km:'និង {n} ថ្ងៃទៀត'}, bAsked:{en:'I asked',km:'ខ្ញុំបានសួរ'}, bYes:{en:'They said yes',km:'ពួកគេយល់ព្រម'}, bNo:{en:'They can’t',km:'ពួកគេមិនអាច'}, bRide:{en:'Ride booked',km:'បានកក់រថយន្ត'}, bNoRide:{en:'No ride needed',km:'មិនត្រូវការរថយន្ត'}, bChange:{en:'Change the visit',km:'ប្តូរការទៅ'}, marked:{en:'Marked',km:'បានកត់ត្រា'},
  bday:{en:'Birthday',km:'ខួបកំណើត'}, bdays:{en:'Birthdays',km:'ខួបកំណើត'}, sched:{en:'Schedule',km:'កាលវិភាគ'}, app:{en:'Application',km:'ពាក្យសុំ'}, inDb:{en:'In the Database',km:'ក្នុងបញ្ជី'}, writeTeam:{en:'Write to the team',km:'សរសេរទៅក្រុម'}, writeHosp:{en:'Ask Hospitality',km:'សុំផ្នែកបដិសណ្ឋារកិច្ច'},
  asksH:{en:'Ministries are asking for a team',km:'ផ្នែកនានាកំពុងសុំក្រុម'}, asksSub:{en:'Say yes and it goes on our task list.',km:'យល់ព្រម ហើយវានឹងចូលក្នុងបញ្ជីកិច្ចការរបស់យើង។'}, promisedH:{en:'We said yes to',km:'យើងបានយល់ព្រម'}, askFrom:{en:'From {x}',km:'ពី {x}'}, yes:{en:'Yes, we will',km:'បាទ/ចាស យើងនឹងធ្វើ'}, no:{en:'We can’t',km:'យើងមិនអាច'}, noQ:{en:'Tell {x} we can’t this time?',km:'ប្រាប់ {x} ថាលើកនេះយើងមិនអាចឬ?'}, them:{en:'them',km:'ពួកគេ'}, yesOk:{en:'Said yes. It is on our task list now.',km:'បានយល់ព្រម។ វានៅក្នុងបញ្ជីកិច្ចការរបស់យើងហើយ។'}, noOk:{en:'They will be told.',km:'ពួកគេនឹងដឹង។'}, openTasks:{en:'Open our tasks',km:'បើកកិច្ចការរបស់យើង'},
  leftH:{en:'Just left',km:'ទើបចេញទៅ'}, leftOn:{en:'Left {d}',km:'បានចេញ {d}'}, numsIn:{en:'Their numbers are in',km:'តួលេខរបស់ពួកគេមានហើយ'}, numsOut:{en:'Their last numbers are not in',km:'តួលេខចុងក្រោយមិនទាន់មាន'}, numsTick:{en:'Did they come? Tick “Arrived” in the portal so they can enter their numbers.',km:'តើពួកគេបានមកទេ? ធីក «មកដល់ហើយ» ក្នុងផតថល ដើម្បីឲ្យពួកគេបញ្ចូលតួលេខ។'}, thank:{en:'Write a thank-you',km:'សរសេរអរគុណ'}, thanked:{en:'Thank-you copied',km:'បានចម្លងសារអរគុណ'}, typeNums:{en:'Type their numbers',km:'បញ្ចូលតួលេខ'},
  noDateH:{en:'No dates yet',km:'មិនទាន់មានកាលបរិច្ឆេទ'}, noDateSub:{en:'They started an application but haven’t said when they come.',km:'ពួកគេបានចាប់ផ្តើមដាក់ពាក្យ តែមិនទាន់ប្រាប់ថាមកពេលណា។'}, sent:{en:'Application sent in',km:'បានផ្ញើពាក្យសុំ'}, notSent:{en:'Application not sent in yet',km:'មិនទាន់ផ្ញើពាក្យសុំ'},
  yearH:{en:'{y} so far',km:'{y} រហូតមកដល់ពេលនេះ'}, y_teams:{en:'teams came',km:'ក្រុមបានមក'}, y_people:{en:'people',km:'មនុស្ស'}, y_countries:{en:'countries',km:'ប្រទេស'}, y_gospel:{en:'heard the gospel',km:'បានឮដំណឹងល្អ'}, yearNo:{en:'The first team that leaves this year starts this count.',km:'ក្រុមទីមួយដែលចេញនៅឆ្នាំនេះ នឹងចាប់ផ្តើមការរាប់នេះ។'},
  newH:{en:'A new team?',km:'ក្រុមថ្មី?'}, newSub:{en:'Send them the application link: they fill it in themselves. Add a team by hand only if they won’t apply online.',km:'ផ្ញើតំណដាក់ពាក្យទៅពួកគេ ពួកគេបំពេញដោយខ្លួនឯង។ បន្ថែមក្រុមដោយដៃ តែពេលពួកគេមិនដាក់ពាក្យតាមអ៊ីនធឺណិត។'}, link:{en:'Copy the application link',km:'ចម្លងតំណដាក់ពាក្យ'}, linkOk:{en:'Link copied. Paste it to the team.',km:'បានចម្លងតំណ។ បិទភ្ជាប់ទៅក្រុម។'}, add:{en:'Add a team by hand',km:'បន្ថែមក្រុមដោយដៃ'},
  m_team:{en:'A message for the team’s leader',km:'សារសម្រាប់អ្នកដឹកនាំក្រុម'}, m_hosp:{en:'A message for Hospitality',km:'សារសម្រាប់ផ្នែកបដិសណ្ឋារកិច្ច'}, m_thanks:{en:'A thank-you for the team',km:'សារអរគុណសម្រាប់ក្រុម'}, m_hint:{en:'Change anything you like, then copy it.',km:'កែអ្វីក៏បាន រួចចម្លង។'}, copy:{en:'Copy',km:'ចម្លង'}, share:{en:'Share',km:'ចែករំលែក'}, close:{en:'Close',km:'បិទ'}, copied:{en:'Copied. Paste it in your chat.',km:'បានចម្លង។ បិទភ្ជាប់ក្នុងឆាតរបស់អ្នក។'}
};
/* the messages: written for whoever reads them (a team from abroad in English, a team from Cambodia and Hospitality in Khmer when the app is), not for the app's language */
var TH_MSG={
  hi:{en:'Hi! Greetings from the outreach teams staff.',km:'សួស្តី! សូមជម្រាបសួរពីបុគ្គលិកផ្នែកក្រុមផ្សព្វផ្សាយ។'}, soon:{en:'We are looking forward to {x} coming on {d}. We still need a few things from you:',km:'យើងរង់ចាំទទួល {x} នៅថ្ងៃ {d}។ យើងនៅត្រូវការរបស់មួយចំនួនពីអ្នក៖'}, soonHere:{en:'It is good to have {x} with us. We still need a few things from you:',km:'យើងរីករាយដែលមាន {x} នៅជាមួយ។ យើងនៅត្រូវការរបស់មួយចំនួនពីអ្នក៖'}, soonNo:{en:'We are looking forward to {x} coming. We still need a few things from you:',km:'យើងរង់ចាំទទួល {x}។ យើងនៅត្រូវការរបស់មួយចំនួនពីអ្នក៖'},
  form:{en:'Finish your application and send it in',km:'បំពេញពាក្យសុំឲ្យចប់ ហើយផ្ញើមក'}, passports:{en:'A passport copy for each person',km:'ច្បាប់ចម្លងលិខិតឆ្លងដែនរបស់ម្នាក់ៗ'}, photo:{en:'Everyone’s name, with a photo',km:'ឈ្មោះគ្រប់គ្នា ជាមួយរូបថត'}, flights:{en:'Your flight details',km:'ព័ត៌មានជើងហោះហើរ'}, evisa:{en:'Your approved e-visas',km:'ទិដ្ឋាការអេឡិចត្រូនិកដែលបានអនុម័ត'}, signed:{en:'Everyone to sign the legal papers, with the link we sent',km:'គ្រប់គ្នាចុះហត្ថលេខាលើឯកសារច្បាប់ តាមតំណដែលយើងផ្ញើ'}, joined:{en:'Everyone to join the team app, with the link we sent',km:'គ្រប់គ្នាចូលកម្មវិធីក្រុម តាមតំណដែលយើងផ្ញើ'}, weeks:{en:'Your numbers for the week, in the team app',km:'តួលេខប្រចាំសប្តាហ៍ ក្នុងកម្មវិធីក្រុម'}, end:{en:'Tell us if anything is hard. Thank you!',km:'សូមប្រាប់យើង បើមានអ្វីពិបាក។ អរគុណ!'},
  hosp:{en:'Hi! Could you book beds for {x}?\n📅 {a} to {b}\n👥 {n}',km:'សួស្តី! សូមជួយកក់គ្រែសម្រាប់ {x} បានទេ?\n📅 {a} ដល់ {b}\n👥 {n}'}, hospN:{en:'{n} people',km:'{n} នាក់'}, hospQ:{en:'We will tell you how many people',km:'យើងនឹងប្រាប់ចំនួនមនុស្ស'}, hospHave:{en:'{n} beds are booked already.',km:'បានកក់គ្រែ {n} រួចហើយ។'},
  t1:{en:'Dear {x},',km:'ជូនចំពោះ {x}'}, t2:{en:'Thank you for coming to serve with us in Cambodia. It was a joy to have you here.',km:'សូមអរគុណដែលបានមកបម្រើជាមួយយើងនៅកម្ពុជា។ យើងរីករាយណាស់ដែលមានអ្នកនៅទីនេះ។'}, t3:{en:'Through your team, {x}. All the glory to God!',km:'តាមរយៈក្រុមរបស់អ្នក {x}។ សូមថ្វាយសិរីល្អដល់ព្រះជាម្ចាស់!'}, tg:{en:'{n} people heard the gospel',km:'មាន {n} នាក់បានឮដំណឹងល្អ'}, ts:{en:'{n} gave their lives to Jesus',km:'{n} នាក់បានទទួលជឿព្រះយេស៊ូវ'}, tAnd:{en:'{a} and {b}',km:'{a} ហើយ {b}'}, t4:{en:'Please send us your last numbers in the team app when you can.',km:'សូមផ្ញើតួលេខចុងក្រោយក្នុងកម្មវិធីក្រុម ពេលអាច។'}, t5:{en:'We are praying for you as you go home. You are always welcome back.',km:'យើងអធិស្ឋានឲ្យអ្នកពេលត្រឡប់ទៅផ្ទះ។ យើងស្វាគមន៍អ្នកមកវិញជានិច្ច។'}
};
var TH_IC={ form:'📝', call1:'📞', passports:'🛂', photo:'📸', flights:'✈️', invitation:'✉️', evisa:'🎫', rooms:'🛏️', schedule:'📅', signed:'✍️', call2:'📞', joined:'📱', arrived:'🛬', size:'👥', host:'🤝' };
var TH_PORTAL=['form','call1','passports','photo','flights','invitation','evisa','signed','call2','arrived'];
function thSay_(D, k, v, lang){ var x=D[k]||{ en:k }, s=lang==='km' && x.km ? x.km : x.en; Object.keys(v||{}).forEach(function(i){ s=s.split('{'+i+'}').join(v[i]); }); return s; }
function th_(k, v){ return thSay_(TH_TX, k, v, LANG); }
S.th=null;
/* kept for one person on one campus: a shared phone never shows the last one's */
function thSt_(){ var k=((S.auth && S.auth.user)||'')+'|'+((S.me && S.me.campus)||''); if(!S.th || S.th.key!==k) S.th={ key:k, d:null, err:'', busy:false, open:{}, more:{}, full:{}, all:false, vis:'', why:'', msg:null, edit:'' }; return S.th; }
function thLoad_(force){
  var T=thSt_(); if(T.loading || (!force && (T.d || T.err))) return; T.loading=true;
  var bad=function(){ T.loading=false; if(!T.d) T.err='load'; if(S.view==='ministry') render(); };
  run('thGet',[S.auth.user, S.auth.pin],function(d){ if(!(d && d.ok && d.teams)) return bad(); T.loading=false; T.d=d; T.err=''; if(S.view==='ministry') render(); }, bad);
}
/* what is done elsewhere shows on coming back: asked again each time the tab is come back to, the last answer staying up meanwhile (bindTh_) */
var _thHere=false;
function bindTh_(){
  var on=!!document.getElementById('thDash');
  if(on && !_thHere){ _thHere=true; if(thSt_().d) thLoad_(true); } else if(!on) _thHere=false;
  thEditGo_();
}
document.addEventListener('visibilitychange', function(){ if(!document.hidden && _thHere && S.me && document.getElementById('thDash') && thSt_().d && !(document.activeElement && /TEXTAREA|INPUT/.test(document.activeElement.tagName))) thLoad_(true); });   // back from the portal, which opens on a page of its own

/* ---------- working things out ---------- */
function thTeam_(id){ return ((thSt_().d||{}).teams||[]).filter(function(x){ return x.id===id; })[0]||null; }
function thDays_(iso){ return Math.round((Date.parse(iso)-Date.parse(thSt_().d.today))/864e5); }
function thDay_(iso, lang){ var y=iso.slice(0,4)!==thSt_().d.today.slice(0,4); try { return new Date(iso+'T00:00:00Z').toLocaleDateString((lang||LANG)==='km' ? 'km-KH' : 'en-GB', Object.assign({ day:'numeric', month:'short', timeZone:'UTC' }, y ? { year:'numeric' } : { weekday:'short' })); } catch(e){ return iso; } }
function thIn_(iso){ var n=thDays_(iso); return n<=0 ? th_('d0') : n===1 ? th_('d1') : n<21 ? th_('dN',{n:n}) : n<61 ? th_('wN',{n:Math.round(n/7)}) : th_('mN',{n:Math.round(n/30.4)}); }
function thPeople_(n){ return n===1 ? th_('person1') : th_('peopleN',{n:opsN_(n)}); }
function thHot_(x){ return x.state==='here' || (x.state==='coming' && thDays_(x.from)<=TH_SOON); }
/* a team's lines wanted now: what holds it up most first */
function thLines_(x){
  var L=(x.items||[]).filter(function(i){ return i.now; }).map(function(i){ return { k:i.k, i:i, over:i.over, who:i.who, sub:thSub_(i) }; });
  var V=x.visits||[]; if(V.length){ var no=V.filter(function(v){ return v.ask==='no'; }).length, a=V.filter(function(v){ return v.ask && v.ask!=='no'; }).length, r=V.filter(function(v){ return v.ride; }).length;
    L.push({ k:'visits', over:no ? 900 : thDays_(V[0].date)<=3 ? 500 : 20, who:'us', sub:[no ? th_('visNo',{n:no}) : '', a ? th_('visAsk',{n:a}) : '', r ? th_(r===1 ? 'visRide1' : 'visRide',{n:r}) : ''].filter(Boolean).join(' · ') }); }
  if((x.weeks||[]).length) L.push({ k:'weeks', over:400, who:x.cand ? 'team' : 'us', sub:th_(x.cand ? 'weeksSub' : 'weeks0Sub') });
  return L.sort(function(a,b){ return b.over-a.over; });
}
/* only what can stop a team coming, sleeping or serving in the next days: with everything marked urgent, nothing is */
function thUrgent_(x, l){
  if(!thHot_(x)) return false; if(l.k==='visits') return thDays_(x.visits[0].date)<=3 || x.visits.some(function(v){ return v.ask==='no'; });
  return ['form','passports','flights','invitation','evisa','rooms','size'].indexOf(l.k)>-1 || (l.k==='schedule' && (x.state==='here' || thDays_(x.from)<=7));
}
function thSub_(i){
  if(i.k==='rooms') return i.n ? th_('w_roomsN',{a:i.n, b:i.of}) : th_('w_rooms');
  if(i.k==='schedule') return th_(i.part==='draft' ? 'w_draft' : i.part==='changed' ? 'w_changed' : 'w_schedule');
  if(i.k==='signed' || i.k==='joined') return i.part==='link' ? th_('w_'+i.k+'L') : th_('w_'+i.k,{a:i.n, b:i.of});
  return TH_TX['w_'+i.k] ? th_('w_'+i.k) : th_('w_team');
}
function thLineT_(x, l){ return l.k==='visits' ? th_(x.visits.length===1 ? 'vis1' : 'visN',{n:x.visits.length}) : l.k==='weeks' ? (x.cand ? th_('weeks1',{x:x.weeks.join(', ')}) : th_('weeks0')) : th_('i_'+l.k); }
function thList_(ks){ var N=ks.map(function(k){ return th_('s_'+k); }); return N.length<2 ? N.join('') : N.length===2 ? th_('and',{a:N[0], b:N[1]}) : th_('andN',{a:N[0]+', '+N[1], n:N.length-2}); }
function thLeaders_(){ var L=ministryLeaders_(S.me.campus,'Community Service','Outreach Teams').filter(function(p){ return p.id!==S.me.id; }).map(function(p){ return p.name; }); return L.length ? th_('orAdmin',{x:L.slice(0,2).join(', ')}) : th_('anAdmin'); }
/* where a line is done: a link to the portal for whoever can open it there, else a tap (data-th) */
function thGo_(x, k){
  if(TH_PORTAL.indexOf(k)>-1 || (k==='weeks' && x.cand)) return x.open ? { href:'portal.html?open='+encodeURIComponent(x.cand) } : { op:'why|'+x.id+'|'+k };
  if(k==='rooms') return thSt_().d.hosp ? { op:'hosp' } : { op:'msg|hosp|'+x.id };
  if(k==='schedule') return { op:'sched|'+x.id };
  if(k==='visits') return { op:'vis|'+x.id };
  if(k==='joined') return { op:'db|'+x.id };
  return { op:'edit|'+x.id };   // size, host, a hand-added team's numbers: on the team itself
}
function thTap_(x, k, cls, inner, more){ var g=thGo_(x,k); return g.href ? '<a class="'+cls+'" href="'+esc(g.href)+'" target="_blank" rel="noopener"'+(more||'')+'>'+inner+'</a>' : '<button type="button" class="'+cls+'" data-th="'+esc(g.op)+'"'+(more||'')+'>'+inner+'</button>'; }

/* ---------- the page ---------- */
function thHtml_(){
  var T=thSt_(), d=T.d; thLoad_();
  var h='<div class="mdPage tcPage thPage" id="thDash">';
  if(!d) h+='<div class="card">'+(T.err ? '<p class="sub" style="margin:0 0 8px">⚠️ '+esc(th_('failed'))+'</p><button class="btn ghost" data-th="retry">'+esc(th_('retry'))+'</button>' : '<p class="sub" style="margin:0">'+esc(th_('loading'))+'</p>')+'</div>';
  else {
    var by=function(st){ return d.teams.filter(function(x){ return x.state===st; }); }, here=by('here'), coming=by('coming'), left=by('left'), nod=by('nodate');
    h+=thHeroHtml_(here, coming)+thShareLineHtml_()+thAsksHtml_(d);
    if(here.length) h+='<h3 class="thH">'+esc(th_('hereH'))+'</h3><div class="thCards">'+here.map(thCardHtml_).join('')+'</div>';
    if(here.length) h+=thDaysHtml_();
    if(coming.length || here.length) h+='<h3 class="thH">'+esc(th_('comingH'))+'</h3>'+(coming.length ? '<div class="thCards">'+(T.all ? coming : coming.slice(0,6)).map(thCardHtml_).join('')+'</div>'+(coming.length>6 && !T.all ? '<button class="btn ghost" data-th="all">'+esc(th_('moreTeams',{n:coming.length-6}))+'</button>' : '') : '<p class="hint">'+esc(th_('comingNo'))+'</p>');
    if(!here.length && coming.length) h+=thDaysHtml_();
    h+=thPromisedHtml_(d);
    if(left.length) h+='<section class="card" id="thLeft"><h3>👋 '+esc(th_('leftH'))+'</h3>'+left.map(thLeftHtml_).join('')+'</section>';
    if(nod.length) h+='<section class="card" id="thNoDate"><h3>'+esc(th_('noDateH'))+'</h3><p class="hint">'+esc(th_('noDateSub'))+'</p>'+nod.map(function(x){ var f=(x.items||[]).filter(function(i){ return i.k==='form'; })[0];
      return thTap_(x, x.cand ? 'form' : 'size', 'mdTipRow thLine', '<span class="mdTipIc" aria-hidden="true">🗓️</span><p>'+esc(x.name)+'<small>'+esc(th_(f && f.done ? 'sent' : 'notSent'))+'</small></p><span class="thChev" aria-hidden="true">›</span>')+(T.why===x.id+'|form' ? thWhyHtml_() : ''); }).join('')+'</section>';
    h+=thYearHtml_(d.year);
    if(here.length || coming.length) h+='<section class="card" id="thNew"><h3>'+esc(th_('newH'))+'</h3><p class="hint">'+esc(th_('newSub'))+'</p>'+thNewBtns_()+'</section>';
  }
  if(h.indexOf('id="orToday"')<0) h+='<div id="orToday" class="orTodayWait"></div>';   // the schedules are read here either way: a tap on one opens at once
  return h+'</div>';
}
function thNewBtns_(big){ return '<div class="thActs"><button class="btn'+(big ? ' cptBig' : '')+'" data-th="link">🔗 '+esc(th_('link'))+'</button><button class="btn ghost'+(big ? ' cptSecond' : '')+'" data-th="add">＋ '+esc(th_('add'))+'</button></div>'; }
/* sharing teams with our other campus is on the portal (30 Dec 2026, Andrew), in beta: here one line to it, with what waits for our answer */
function thShareLineHtml_(){
  if(!featureOn_('shareteams')) return ''; var n=((S.teamShare||{}).items||[]).filter(function(i){ return i.k==='ask'; }).length;
  return '<a class="card thShare" id="thShare" href="portal.html?share=1" target="_blank" rel="noopener"><span>↔ '+esc(LANG==='km' ? 'ចែករំលែកក្រុមជាមួយមូលដ្ឋានមួយទៀត' : 'Share teams with our other campus')+(n ? ' <b>· '+esc(LANG==='km' ? 'រង់ចាំចម្លើយ '+n : n+' waiting for us')+'</b>' : '')+'</span>'+betaTag_('shareteams')+'<i aria-hidden="true">›</i></a>';
}
/* today's and tomorrow's visits, every team, as they were on the old Today */
function thDaysHtml_(){ return orHave_() ? '<div id="orToday">'+orTodayComingHtml_()+'</div>' : S.or && S.or.err ? '' : '<div id="orToday" class="card"><p class="sub" style="margin:0">'+esc(th_('loading'))+'</p></div>'; }
function thHeroHtml_(here, coming){
  var d=thSt_().d, best=null, n=0, all=here.concat(coming), nx=coming[0], ppl=here.reduce(function(a,x){ return a+x.size; }, 0);
  all.forEach(function(x){ thLines_(x).forEach(function(l){ if(l.who==='team') return; n++; if(!best || (thHot_(x) && !thHot_(best.x)) || (thHot_(x)===thHot_(best.x) && x.from===best.x.from && l.over>best.l.over)) best={ x:x, l:l }; }); });
  var waits=d.asks.filter(function(a){ return a.wait; }).length; n+=waits;
  var h='<section class="hero mdHero tcHero cptHero" id="thHero"><div class="mdHeroIn"><small>🙌 '+esc(t('Outreach Teams'))+'</small><p class="tcHeroT">'+esc(!all.length && !waits ? th_('heroNone') : !n ? th_('hero0') : n===1 ? th_('hero1') : th_('heroN',{n:n}))+'</p>';
  if(!all.length) return h+'<small>'+esc(th_('heroNoneSub'))+'</small>'+thNewBtns_(true)+'</div></section>';
  h+='<small>'+esc((here.length ? th_(here.length===1 ? 'here1' : 'hereN',{n:here.length})+(ppl ? ' · '+thPeople_(ppl) : '') : th_('here0')))+(nx ? '<br>'+esc(th_('nextUp',{x:nx.name, d:thIn_(nx.from)})) : '')+'</small>';
  if(best) h+='<div class="cptGo">'+thTap_(best.x, best.l.k, 'btn cptBig thFirst', '<span><small>'+esc(th_('startWith'))+'</small><b>'+(TH_IC[best.l.k]||'📍')+' '+esc(thLineT_(best.x, best.l))+'</b><small>'+esc(best.x.name)+'</small></span><i aria-hidden="true">›</i>', ' id="thFirst"')+'</div>';
  return h+'</div></section>';
}
function thAsksHtml_(d){
  var W=d.asks.filter(function(a){ return a.wait; }); if(!W.length) return '';
  return '<section class="card" id="thAsks"><h3>🤲 '+esc(th_('asksH'))+'</h3><p class="hint">'+esc(th_('asksSub'))+'</p>'+W.map(function(a){ return '<div class="mdTipRow thAsk" data-thask="'+esc(a.id)+'"><p><b>'+esc(a.title)+'</b>'+(a.notes ? '<span class="thNote">'+esc(a.notes)+'</span>' : '')+'<small>'+esc([a.from ? th_('askFrom',{x:t(a.from)}) : '', a.by, a.due ? thDay_(a.due) : ''].filter(Boolean).join(' · '))+'</small></p><div class="thActs"><button class="btn small" data-th="yes|'+esc(a.id)+'">✓ '+esc(th_('yes'))+'</button><button class="btn small ghost" data-th="no|'+esc(a.id)+'">'+esc(th_('no'))+'</button></div></div>'; }).join('')+'</section>';
}
function thPromisedHtml_(d){
  var Y=d.asks.filter(function(a){ return !a.wait; }); if(!Y.length) return '';
  return '<section class="card" id="thPromised"><h3>🤝 '+esc(th_('promisedH'))+'</h3>'+Y.map(function(a){ return '<div class="mdTipRow"><p>'+esc(a.title)+'<small>'+esc([a.from ? th_('askFrom',{x:t(a.from)}) : '', a.due ? thDay_(a.due) : ''].filter(Boolean).join(' · '))+'</small></p></div>'; }).join('')+'<button class="btn small ghost" data-th="tasks">'+esc(th_('openTasks'))+'</button></section>';
}
/* one team */
function thCardHtml_(x){
  var T=thSt_(), I=x.items||[], done=I.filter(function(i){ return i.done; }).length, L=thLines_(x), hot=thHot_(x), open=T.open[x.id]!==undefined ? T.open[x.id] : (x.state==='here' || thDays_(x.from)<=TH_OPEN);
  var pct=I.length ? Math.round(done/I.length*100) : 0, all=done===I.length, keys=L.map(function(l){ return l.k; });
  var say=all && !L.length ? th_('allReady') : th_('ready',{a:done, b:I.length})+' · '+(keys.length ? th_('missing',{x:thList_(keys)}) : th_('onTrack'));
  var h='<article class="card thCard'+(open ? ' open' : '')+(hot && L.length ? ' hot' : '')+'" data-thteam="'+esc(x.id)+'"><button type="button" class="thHead" data-th="card|'+esc(x.id)+'" aria-expanded="'+open+'"><span class="thName"><b>'+esc(x.name||t('Team'))+'</b><span class="thWhen'+(hot ? ' hot' : '')+'">'+esc(x.state==='here' ? th_('leaves',{d:thIn_(x.to)}) : thIn_(x.from))+'</span></span>'+
    '<small>'+esc(thDay_(x.from)+' – '+thDay_(x.to)+' · '+(x.size ? thPeople_(x.size) : th_('noSize')))+'</small>'+
    '<span class="thBar" aria-hidden="true"><i style="width:'+pct+'%"></i></span><span class="thSay">'+(all && !L.length ? '✓ ' : '')+esc(say)+'<i class="thChev" aria-hidden="true">'+(open ? '▴' : '▾')+'</i></span></button>';
  if(!open) return h+'</article>';
  var more=T.more[x.id], show=more || L.length<=4 ? L : L.slice(0,3);
  h+='<div class="thLines">'+show.map(function(l){ var urgent=thUrgent_(x, l);
    return thTap_(x, l.k, 'mdTipRow thLine', '<span class="mdTipIc" aria-hidden="true">'+(TH_IC[l.k]||(l.k==='weeks' ? '📊' : '📍'))+'</span><p>'+esc(thLineT_(x,l))+(urgent ? ' <em class="thUrg">! '+esc(th_('urgent'))+'</em>' : '')+'<small>'+esc(l.sub)+'</small></p><span class="thChev" aria-hidden="true">'+(l.k==='visits' ? (T.vis===x.id ? '▴' : '▾') : '›')+'</span>', ' data-thk="'+l.k+'"'+(l.k==='visits' ? ' aria-expanded="'+(T.vis===x.id)+'"' : ''))+
      (l.k==='visits' && T.vis===x.id ? thVisitsHtml_(x) : '')+(T.why===x.id+'|'+l.k ? thWhyHtml_() : '')+(l.k==='rooms' && T.msg && T.msg.k==='hosp' && T.msg.id===x.id ? thMsgHtml_() : ''); }).join('')+
    (show.length<L.length ? '<button type="button" class="linkbtn inline thMore" data-th="more|'+esc(x.id)+'">'+esc(th_('moreN',{n:L.length-show.length}))+' ▾</button>' : '')+'</div>';
  if(!L.length && !all) h+='<p class="hint">✓ '+esc(th_('nowNo'))+'</p>';
  if((x.bdays||[]).length) h+='<p class="thBday">🎂 '+x.bdays.map(function(b){ return '<b>'+esc(b.name)+'</b> '+esc(thDay_(b.date)); }).join(' · ')+'</p>';
  var asks=L.some(function(l){ return l.who==='team' && TH_MSG[l.k]; });
  if(T.msg && T.msg.k==='team' && T.msg.id===x.id) h+=thMsgHtml_();
  h+='<div class="thActs">'+(asks ? '<button class="btn small" data-th="msg|team|'+esc(x.id)+'">💬 '+esc(th_('writeTeam'))+'</button>' : '')+'<button class="btn small ghost" data-th="sched|'+esc(x.id)+'">📅 '+esc(th_('sched'))+'</button>'+(x.open ? '<a class="btn small ghost" href="portal.html?open='+encodeURIComponent(x.cand)+'" target="_blank" rel="noopener">🛂 '+esc(th_('app'))+'</a>' : '')+'<button class="btn small ghost" data-th="db|'+esc(x.id)+'">🗂️ '+esc(th_('inDb'))+'</button></div>';
  if(!all) h+='<details class="thAllList"'+(T.full[x.id] ? ' open' : '')+'><summary data-thall="'+esc(x.id)+'">'+esc(th_('whole'))+' · '+done+' / '+I.length+'</summary><ul>'+I.map(function(i){
    var st=i.done ? 'done' : i.wait ? i.wait : i.now ? 'now' : 'later'; return '<li class="'+(i.done ? 'ok' : i.now ? 'now' : '')+'"><i aria-hidden="true">'+(i.done ? '✓' : i.now ? '!' : '○')+'</i><span>'+esc(th_('i_'+i.k))+'</span><small>'+esc(th_('st_'+st))+'</small></li>'; }).join('')+'</ul></details>';
  return h+'</article>';
}
function thWhyHtml_(){ return '<p class="thWhy" role="status">🔒 '+esc(th_('noPortal',{x:thLeaders_()}))+'</p>'; }
function thVisitsHtml_(x){
  return '<div class="thVis">'+x.visits.map(function(v){ var id=esc(x.id+'|'+v.id);
    return '<div class="thVisit" data-thvisit="'+id+'"><p><b>'+esc(v.name)+'</b><small>'+esc(thDay_(v.date)+(v.from ? ' · '+orTime_(v.from) : '')+(v.more ? ' · '+th_('more',{n:v.more}) : ''))+'</small>'+
      (v.ask ? '<span class="thSt '+v.ask+'">'+({ none:'○', asked:'…', no:'✕' })[v.ask]+' '+esc(th_('a_'+v.ask))+'</span>' : '')+(v.ride ? '<span class="thSt">🚐 '+esc(th_('a_ride'))+'</span>' : '')+'</p><div class="thActs">'+
      (v.ask==='no' ? '<button class="btn small" data-th="visit|'+id+'|'+v.date+'">'+esc(th_('bChange'))+'</button>' : '')+
      (v.ask==='none' ? '<button class="btn small ghost" data-th="mark|'+id+'|ask|asked">'+esc(th_('bAsked'))+'</button>' : '')+
      (v.ask ? '<button class="btn small'+(v.ask==='no' ? ' ghost' : '')+'" data-th="mark|'+id+'|ask|yes">✓ '+esc(th_('bYes'))+'</button>' : '')+(v.ask && v.ask!=='no' ? '<button class="btn small ghost" data-th="mark|'+id+'|ask|no">'+esc(th_('bNo'))+'</button>' : '')+
      (v.ride && !v.ask ? '<button class="btn small" data-th="mark|'+id+'|ride|booked">🚐 '+esc(th_('bRide'))+'</button><button class="btn small ghost" data-th="mark|'+id+'|ride|none">'+esc(th_('bNoRide'))+'</button>' : '')+'</div></div>'; }).join('')+'</div>';
}
function thLeftHtml_(x){
  var T=thSt_(), out=(x.weeks||[]).length>0, said=thThanked_(x.id);
  var act=!out ? '' : x.cand ? (x.open ? '<a class="btn small ghost" href="portal.html?open='+encodeURIComponent(x.cand)+'" target="_blank" rel="noopener">🛂 '+esc(th_('app'))+'</a>' : '') : '<button class="btn small ghost" data-th="edit|'+esc(x.id)+'">'+esc(th_('typeNums'))+'</button>';
  return '<div class="mdTipRow thGone" data-thleft="'+esc(x.id)+'"><span class="mdTipIc" aria-hidden="true">'+(out ? '📊' : '💛')+'</span><p>'+esc(x.name)+'<small>'+esc(th_('leftOn',{d:thDay_(x.to)})+(x.size ? ' · '+thPeople_(x.size) : ''))+'</small><small class="'+(out ? 'thOut' : 'thOk')+'">'+(out ? '! ' : '✓ ')+esc(th_(x.tick ? 'numsTick' : out ? 'numsOut' : 'numsIn'))+'</small></p>'+
    '<div class="thActs"><button class="btn small'+(said ? ' ghost' : '')+'" data-th="msg|thanks|'+esc(x.id)+'">'+(said ? '✓ '+esc(th_('thanked')) : '💛 '+esc(th_('thank')))+'</button>'+act+'</div>'+(T.msg && T.msg.k==='thanks' && T.msg.id===x.id ? thMsgHtml_() : '')+'</div>';
}
function thYearHtml_(y){
  var C=[['teams',y.teams],['people',y.people],['countries',y.countries],['gospel',y.gospel]].filter(function(c){ return c[1] || c[0]==='teams'; });
  return '<section class="thYear" id="thYear"><h3>'+esc(th_('yearH',{y:y.y}))+'</h3>'+(y.teams ? '<div>'+C.map(function(c){ return '<span><b>'+esc(opsN_(c[1]))+'</b> '+esc(th_('y_'+c[0]))+'</span>'; }).join('')+'</div>' : '<p class="hint">'+esc(th_('yearNo'))+'</p>')+'</section>';
}

/* ---------- messages to copy ---------- */
function thThanked_(id){ try { return JSON.parse(lsGet('gp-th-thanked')||'[]').indexOf(id)>-1; } catch(e){ return false; } }   // on this phone only: we can't know that it was sent
function thMsgText_(k, x){
  var lang=k==='hosp' ? LANG : /^cambodia$/i.test(x.country) ? 'km' : 'en', m=function(q, v){ return thSay_(TH_MSG, q, v, lang); };
  if(k==='hosp'){ var r=(x.items||[]).filter(function(i){ return i.k==='rooms'; })[0]||{}; return m('hosp',{ x:x.name, a:thDay_(x.from,lang), b:thDay_(x.to,lang), n:x.size ? m('hospN',{n:x.size}) : m('hospQ') })+(r.n ? '\n'+m('hospHave',{n:r.n}) : ''); }
  if(k==='team'){ var L=thLines_(x).filter(function(l){ return l.who==='team' && TH_MSG[l.k]; }).map(function(l){ return '• '+m(l.k); });
    return m('hi')+'\n\n'+m(x.state==='here' ? 'soonHere' : x.from ? 'soon' : 'soonNo',{ x:x.name, d:x.from ? thDay_(x.from,lang) : '' })+'\n'+L.join('\n')+'\n\n'+m('end'); }
  var s=x.sums||{}, g=[s.gospel ? m('tg',{n:opsN_(s.gospel)}) : '', s.salv ? m('ts',{n:opsN_(s.salv)}) : ''].filter(Boolean);
  return m('t1',{x:x.name})+'\n\n'+m('t2')+(g.length ? ' '+m('t3',{ x:g.length===2 ? m('tAnd',{a:g[0], b:g[1]}) : g[0] }) : '')+((x.weeks||[]).length && x.cand && !x.tick ? '\n\n'+m('t4') : '')+'\n\n'+m('t5');
}
function thMsgHtml_(){ var M=thSt_().msg; return '<div class="thMsg" id="thMsg"><label class="f" for="thMsgT">'+esc(th_('m_'+M.k))+'</label><textarea id="thMsgT" data-thmsg rows="9" maxlength="2000">'+esc(M.v)+'</textarea><p class="hint">'+esc(th_('m_hint'))+'</p><div class="thActs"><button class="btn small" data-th="copy">📋 '+esc(th_('copy'))+'</button>'+(navigator.share ? '<button class="btn small ghost" data-th="share">'+esc(th_('share'))+'</button>' : '')+'<button class="btn small ghost" data-th="msgNo">'+esc(th_('close'))+'</button></div></div>'; }

/* ---------- going there ---------- */
function thTab_(k){ S.mmTab=k; S.mmTabTouched=true; mmTabKeep_(k); render(); window.scrollTo(0,0); }
/* a team's own card, or its form, in the Database tab: once that tab has its teams (bindTh_ runs after every draw) */
function thEditGo_(){
  var T=S.th; if(!T || !T.edit) return; var C=S.teamTrips[S.me.campus], p=T.edit.split('|'); if(!C || !document.getElementById('teamsPage')) return; T.edit='';
  if(p[0]==='new'){ if(C.canEdit){ S.teamForm=teamBlank_(S.me.campus); render(); } }
  else { var tr=C.trips.filter(function(x){ return x.id===p[1]; })[0]; if(!tr) return;
    if(p[0]==='edit' && C.canEdit){ S.teamForm=JSON.parse(JSON.stringify(tr)); S.teamForm.metrics=S.teamForm.metrics||{}; S.teamForm.reached=S.teamForm.reached||{ male:'', female:'' }; render(); } }
  setTimeout(function(){ var el=document.getElementById('teamFormCard')||document.querySelector('[data-teamcard="'+p[1]+'"]'); if(el) el.scrollIntoView({ block:'start' }); }, 40);
}
function thMark_(tid, vid, f, v){
  var T=thSt_(), x=thTeam_(tid), V=x && x.visits.filter(function(y){ return y.id===vid; })[0]; if(!V || T.busy) return; T.busy=true; var o={}; o[f]=v;
  run('outreachCoord',[S.auth.user, S.auth.pin, S.me.campus, tid, vid, o],function(d){ T.busy=false; if(!(d && d.ok)){ showMsg(th_('notSaved')); return; }
    if(S.or && S.or.data) S.or.data=d;   // the schedule on this phone follows, as on Evangelism's page
    if(f==='ask') V.ask=v==='yes' ? '' : v; else V.ride=false; if(!V.ask && !V.ride) x.visits=x.visits.filter(function(y){ return y!==V; });
    showMsg(th_('marked')); render(); }, function(){ T.busy=false; showMsg(th_('notSaved')); });
}
document.addEventListener('input', function(e){ var el=e.target; if(el && el.hasAttribute && el.hasAttribute('data-thmsg') && S.th && S.th.msg) S.th.msg.v=el.value; });
document.addEventListener('click', function(e){
  var c=e.target && e.target.closest ? e.target : null, su=c && c.closest('[data-thall]'); if(su && S.th){ var q=su.getAttribute('data-thall'); S.th.full[q]=!S.th.full[q]; return; }   // the browser opens it; a redraw keeps it so
  var b=c && c.closest('[data-th]'); if(!b || !S.me) return;
  var a=b.getAttribute('data-th').split('|'), op=a[0], T=thSt_(), d=T.d; gpTap();
  if(op==='retry'){ T.err=''; thLoad_(true); render(); return; } if(!d) return; var x=a[1] && thTeam_(a[1]);
  if(op==='card'){ if(!x) return; T.open[a[1]]=b.getAttribute('aria-expanded')!=='true'; T.vis=''; T.why=''; render(); }
  else if(op==='more'){ T.more[a[1]]=true; render(); }
  else if(op==='all'){ T.all=true; render(); }
  else if(op==='why'){ var w=a[1]+'|'+a[2]; T.open[a[1]]=true; T.why=T.why===w && b.id!=='thFirst' ? '' : w; if(T.why && x && x.state!=='nodate' && !document.querySelector('.thCard [data-thk="'+a[2]+'"]')) T.more[a[1]]=true; render(); thShow_('.thWhy', b); }
  else if(op==='vis'){ T.open[a[1]]=true; T.more[a[1]]=true; T.vis=T.vis===a[1] && b.id!=='thFirst' ? '' : a[1]; render(); thShow_('.thVis', b); }
  else if(op==='mark') thMark_(a[1], a[2], a[3], a[4]);
  else if(op==='visit'){ S.or=S.or||{}; S.or.view='cal'; S.or.trip=a[1]; S.or.form=null; S.or.wk=orMonday_(a[3]); thTab_('orsched'); }
  else if(op==='sched'){ S.or=S.or||{}; S.or.view='cal'; S.or.trip=a[1]; S.or.form=null; S.or.sheet=false; S.or.wk=''; thTab_('orsched'); }
  else if(op==='hosp'){ S.view='hosp'; S.hospTab='req'; S.hospForm=null; render(); window.scrollTo(0,0); }
  else if(op==='db' || op==='edit'){ T.edit=op+'|'+a[1]; S.teamView='list'; S.teamForm=null; thTab_('teamsdb'); }
  else if(op==='add'){ T.edit='new|'; S.teamView='list'; thTab_('teamsdb'); }
  else if(op==='tasks') gptOpenMinistry_('Community Service','Outreach Teams');
  else if(op==='link') mdCopyText_(location.origin+'/portal.html?campus='+S.me.campus+'&apply=team', th_('linkOk'));
  else if(op==='msg'){ var y=thTeam_(a[2]); if(!y) return; if(T.msg && T.msg.k===a[1] && T.msg.id===a[2] && b.id!=='thFirst') T.msg=null; else { T.msg={ k:a[1], id:a[2], v:thMsgText_(a[1], y) }; if(a[1]!=='thanks'){ T.open[a[2]]=true; if(a[1]==='hosp') T.more[a[2]]=true; } } render(); thShow_('.thMsg', b); }
  else if(op==='msgNo'){ T.msg=null; render(); }
  else if(op==='copy' || op==='share'){ var M=T.msg; if(!M) return; if(op==='share'){ try { navigator.share({ text:M.v }).catch(function(){}); } catch(e2){} } else mdCopyText_(M.v, th_('copied'));
    if(M.k==='thanks' && !thThanked_(M.id)){ var L=[]; try { L=JSON.parse(lsGet('gp-th-thanked')||'[]'); } catch(e3){} lsSet('gp-th-thanked', JSON.stringify(L.concat([M.id]).slice(-60))); } if(op==='copy'){ T.msg=null; render(); } }
  else if(op==='yes' || op==='no'){ var k=d.asks.filter(function(q){ return q.id===a[1]; })[0]; if(!k || T.busy) return; if(op==='no' && !gpAsk_(th_('noQ',{x:k.from ? t(k.from) : th_('them')}))) return; T.busy=true;
    run('respondGpTask',[S.auth.user, S.auth.pin, k.id, op==='yes'],function(r){ T.busy=false; if(!(r && r.ok)){ showMsg(th_('notSaved')); thLoad_(true); return; } gptTake_(r); if(op==='yes') k.wait=false; else d.asks=d.asks.filter(function(q){ return q!==k; }); showMsg(th_(op==='yes' ? 'yesOk' : 'noOk')); render(); }, function(){ T.busy=false; showMsg(th_('notSaved')); }); }
});
/* what a tap opened, brought into view when it opened somewhere else on the page (the hero's button) */
function thShow_(sel, b){ if(!b || b.id!=='thFirst') return; var el=document.querySelector(sel); if(el) el.scrollIntoView({ block:'center' }); }
