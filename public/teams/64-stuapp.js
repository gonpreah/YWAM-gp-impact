/* The student app's own tabs (Dec 2026, Uriah: "an evangelism tab on the bottom … the link with the Jesus film and the QR …
   the 4 spiritual truths … little tools for evangelism … their English Khmer language tool … their team tool … their school
   breakdown of how their strengths are … their outreach team … very friendly … the 3 months they're in class, not only outreach").
   Tabs: My Home · 📣 Share · 🇰🇭 Learn (15-khmer.js, as it is) · 👥 Team · Library.
   - Share (`stushare`, stuShareHtml_): three big doors — the good news in four steps (gospel.html in a sheet, `#saGospel`), the
     JESUS film (the campus invite page's video link, else jesusfilm.org's Khmer page, `#saFilm`), my QR code (evOpenMine_,
     `#saQr`) — then this week's counts and four small tools: my story, conversation starters, people I'm praying for, a
     prayer to pray with someone, when someone says yes. The story and the names are kept on the phone only
     (`gp-stu-share:<id>`), never sent; the outreach counters are the school's to see (the end of this file).
   - Team (`stuteam`, stuTeamHtml_): me (personality, strengths), then My class | My outreach team (`[data-saseg]`): the class's
     strengths together (stuClassHtml_, 62-students.js) and the outreach team (stuOutreachHtml_, 63-dtscoach.js) — or a line
     saying it shows here once the leaders make the teams — and 🏆 Together, every team's outreach numbers (the end of this file).
   The words are inline {en, km} (SA_TX); the Khmer is a draft, unreviewed. */
var SA_TX = {
  shareTitle:{ en:'Share Jesus', km:'ចែកចាយអំពីព្រះយេស៊ូវ' },
  shareSub:{ en:'Every day, wherever you are — in class, at the market, with a friend, on outreach.', km:'រៀងរាល់ថ្ងៃ គ្រប់ទីកន្លែង — នៅក្នុងថ្នាក់ នៅផ្សារ ជាមួយមិត្តភក្តិ ឬពេលចេញផ្សាយដំណឹងល្អ។' },
  gospel:{ en:'The good news in 4 steps', km:'ដំណឹងល្អ ៤ ជំហាន' },
  gospelSub:{ en:'Tap through it together with someone', km:'ចុចមើលម្តងមួយជំហាន ជាមួយនរណាម្នាក់' },
  film:{ en:'The JESUS film', km:'ខ្សែភាពយន្តព្រះយេស៊ូវ' },
  filmSub:{ en:'Watch it in Khmer, or send the link', km:'មើលជាភាសាខ្មែរ ឬផ្ញើតំណ' },
  qr:{ en:'My QR code', km:'កូដ QR របស់ខ្ញុំ' },
  qrSub:{ en:'They scan it and see our links and Community Night', km:'គេស្កេន ហើយឃើញតំណ និងរាត្រីសហគមន៍' },
  shareFilm:{ en:'Send the film link', km:'ផ្ញើតំណខ្សែភាពយន្ត' },
  week:{ en:'This week', km:'សប្តាហ៍នេះ' },
  weekSub:{ en:'Tap + each time. Only you see this — it stays on your phone.', km:'ចុច + រាល់ពេល។ មានតែអ្នកទេដែលឃើញ — វានៅលើទូរស័ព្ទរបស់អ្នក។' },
  cTalk:{ en:'Talked about Jesus', km:'បាននិយាយអំពីព្រះយេស៊ូវ' },
  cPray:{ en:'Prayed with someone', km:'បានអធិស្ឋានជាមួយនរណាម្នាក់' },
  cGospel:{ en:'Shared the good news', km:'បានចែកចាយដំណឹងល្អ' },
  oTitle:{ en:'My outreach count', km:'ចំនួនការចេញផ្សាយរបស់ខ្ញុំ' },
  oSub:{ en:'Tap + each time — one person, one tap. It adds up for the day, the week and all time.', km:'ចុច + រាល់ពេល — មនុស្សម្នាក់ ចុចម្តង។ វាបូកសរុបសម្រាប់ថ្ងៃ សប្តាហ៍ និងទាំងអស់។' },
  oSeen:{ en:'Your school sees these numbers, so we can cheer each other on. Count honestly — every one is a person God loves.', km:'សាលារបស់អ្នកឃើញលេខទាំងនេះ ដើម្បីយើងលើកទឹកចិត្តគ្នា។ សូមរាប់ដោយស្មោះត្រង់ — ម្នាក់ៗជាមនុស្សដែលព្រះស្រឡាញ់។' },
  oPray:{ en:'Prayed for', km:'បានអធិស្ឋានឲ្យ' },
  oHeal:{ en:'Saw healed', km:'បានឃើញជាសះស្បើយ' },
  oGospel:{ en:'Shared the gospel', km:'បានចែកចាយដំណឹងល្អ' },
  oSalv:{ en:'Said yes to Jesus', km:'បានទទួលព្រះយេស៊ូវ' },
  oToday:{ en:'Today', km:'ថ្ងៃនេះ' },
  oYesterday:{ en:'Yesterday', km:'ម្សិលមិញ' },
  oPrevDay:{ en:'The day before', km:'ថ្ងៃមុន' },
  oNextDay:{ en:'The day after', km:'ថ្ងៃបន្ទាប់' },
  oWk:{ en:'this week', km:'សប្តាហ៍នេះ' },
  oAll:{ en:'in all', km:'សរុប' },
  oSeenStaff:{ en:'Only you see your own numbers. Everyone on staff sees the campus total. Count honestly — every one is a person God loves.', km:'មានតែអ្នកទេដែលឃើញលេខរបស់អ្នក។ បុគ្គលិកទាំងអស់ឃើញតែលេខសរុបរបស់សាខា។ សូមរាប់ដោយស្មោះត្រង់ — ម្នាក់ៗជាមនុស្សដែលព្រះស្រឡាញ់។' },
  shareSubStaff:{ en:'Every day, wherever you are — at the market, with a friend, on outreach.', km:'រៀងរាល់ថ្ងៃ គ្រប់ទីកន្លែង — នៅផ្សារ ជាមួយមិត្តភក្តិ ឬពេលចេញផ្សាយដំណឹងល្អ។' },
  oCampus:{ en:'All of us on campus', km:'យើងទាំងអស់គ្នានៅសាខា' },
  oLoad:{ en:'Loading your numbers…', km:'កំពុងផ្ទុកលេខរបស់អ្នក…' },
  oLoadErr:{ en:'Your numbers did not load. The tools above and below still work.', km:'លេខរបស់អ្នកមិនបានផ្ទុកទេ។ ឧបករណ៍ខាងលើ និងខាងក្រោមនៅតែប្រើបាន។' },
  oRetry:{ en:'Try again', km:'ព្យាយាមម្តងទៀត' },
  home:{ en:'My Home', km:'ទំព័រដើមរបស់ខ្ញុំ' },
  oSaved:{ en:'✓ Saved', km:'✓ បានរក្សាទុក' },
  oPhone:{ en:'Saved on this phone — it will send when you are online.', km:'បានរក្សាទុកលើទូរស័ព្ទនេះ — វានឹងផ្ញើពេលអ្នកមានអ៊ីនធឺណិត។' },
  oTryAgain:{ en:'That did not save. Please try again.', km:'មិនបានរក្សាទុកទេ។ សូមព្យាយាមម្តងទៀត។' },
  saving:{ en:'Saving…', km:'កំពុងរក្សាទុក…' },
  cancel:{ en:'Cancel', km:'បោះបង់' },
  loading:{ en:'Loading…', km:'កំពុងផ្ទុក…' },
  retry:{ en:'Try again', km:'ព្យាយាមម្តងទៀត' },
  mOpen:{ en:'Add a team moment', km:'បន្ថែមពេលវេលារបស់ក្រុម' },
  mWhy:{ en:'A group heard together? One of you adds it once as a team moment — it counts for the team, not for each person.', km:'មនុស្សមួយក្រុមបានស្តាប់ជាមួយគ្នា? ម្នាក់ក្នុងចំណោមអ្នកបន្ថែមវាម្តង ជាពេលវេលារបស់ក្រុម — វារាប់សម្រាប់ក្រុម មិនមែនសម្រាប់ម្នាក់ៗទេ។' },
  mTitle:{ en:'A team moment', km:'ពេលវេលារបស់ក្រុម' },
  mSub:{ en:'When a group heard together — a kids’ club, a class, a village meeting. Only one person on the team adds it.', km:'ពេលមនុស្សមួយក្រុមបានស្តាប់ជាមួយគ្នា — ក្លឹបកុមារ ថ្នាក់រៀន ឬការជួបជុំក្នុងភូមិ។ មានតែម្នាក់ក្នុងក្រុមប៉ុណ្ណោះដែលបន្ថែមវា។' },
  mTeam:{ en:'Which team', km:'ក្រុមណា' },
  mWhat:{ en:'What was it?', km:'តើវាជាអ្វី?' },
  mWhatPh:{ en:'Kids’ club, school visit, house church…', km:'ក្លឹបកុមារ ទៅសាលារៀន ក្រុមជំនុំតាមផ្ទះ…' },
  mWhere:{ en:'Where? (optional)', km:'នៅឯណា? (មិនចាំបាច់)' },
  mDate:{ en:'Which day', km:'ថ្ងៃណា' },
  mSave:{ en:'Add it for the team', km:'បន្ថែមសម្រាប់ក្រុម' },
  mNeed:{ en:'Put in at least one number.', km:'សូមដាក់យ៉ាងហោចណាស់មួយលេខ។' },
  mNoTeam:{ en:'You are not on an outreach team yet.', km:'អ្នកមិនទាន់នៅក្នុងក្រុមចេញផ្សាយនៅឡើយទេ។' },
  mBadDate:{ en:'Pick a day in the last two weeks.', km:'សូមជ្រើសរើសថ្ងៃមួយក្នុងពីរសប្តាហ៍ចុងក្រោយ។' },
  mDone:{ en:'✓ Added for your team', km:'✓ បានបន្ថែមសម្រាប់ក្រុមរបស់អ្នក' },
  mRemove:{ en:'Remove this team moment', km:'លុបពេលវេលារបស់ក្រុមនេះ' },
  mRemoveAsk:{ en:'Remove this team moment? Its numbers come off the team’s total.', km:'លុបពេលវេលារបស់ក្រុមនេះ? លេខរបស់វានឹងត្រូវដកចេញពីសរុបរបស់ក្រុម។' },
  bGo:{ en:'See all the teams', km:'មើលក្រុមទាំងអស់' },
  segBoard:{ en:'Together', km:'ជាមួយគ្នា' },
  bHeartT:{ en:'Why we count', km:'ហេតុអ្វីយើងរាប់' },
  bHeart:{ en:'To celebrate what God is doing and to keep going — never to compare. A team with small numbers this week may be sowing the seeds another team harvests. Cheer each other on, and pray for each other.', km:'ដើម្បីអបអរអ្វីដែលព្រះកំពុងធ្វើ និងដើម្បីបន្តទៅមុខ — មិនមែនដើម្បីប្រៀបធៀបទេ។ ក្រុមដែលមានលេខតិចសប្តាហ៍នេះ ប្រហែលជាកំពុងសាបព្រោះគ្រាប់ពូជដែលក្រុមមួយទៀតនឹងច្រូត។ សូមលើកទឹកចិត្តគ្នា និងអធិស្ឋានឲ្យគ្នា។' },
  bAll:{ en:'All', km:'ទាំងអស់' },
  bAllOfUs:{ en:'All of us together', km:'យើងទាំងអស់គ្នា' },
  bMyTeam:{ en:'My team', km:'ក្រុមខ្ញុំ' },
  bMe:{ en:'me', km:'ខ្ញុំ' },
  bNotIn:{ en:'not in the app yet', km:'មិនទាន់ចូលកម្មវិធី' },
  bTogether:{ en:'As a team', km:'ជាក្រុម' },
  bShow:{ en:'Who is on it ({n}) ▾', km:'អ្នកណានៅក្នុងក្រុម ({n}) ▾' },
  bHide:{ en:'Hide the people ▴', km:'លាក់មនុស្ស ▴' },
  bNoPeople:{ en:'No students on this team yet.', km:'មិនទាន់មានសិស្សក្នុងក្រុមនេះទេ។' },
  bMoments:{ en:'Team moments', km:'ពេលវេលារបស់ក្រុម' },
  bLoose:{ en:'Not on a team yet', km:'មិនទាន់មានក្រុម' },
  bNone:{ en:'Nobody is on the board yet. Start counting on the Share tab.', km:'មិនទាន់មាននរណាម្នាក់នៅលើក្តារទេ។ ចាប់ផ្តើមរាប់នៅផ្ទាំង ចែកចាយ។' },
  bCheer:{ en:'Well done!', km:'ល្អណាស់!' },
  bPrayed:{ en:'I prayed for you', km:'ខ្ញុំបានអធិស្ឋានឲ្យអ្នក' },
  bCheerMsg:{ en:'🙌 Sent — they will see it.', km:'🙌 បានផ្ញើ — គេនឹងឃើញ។' },
  bPrayedMsg:{ en:'🙏 They will see you prayed.', km:'🙏 គេនឹងឃើញថាអ្នកបានអធិស្ឋាន។' },
  bFoot:{ en:'🙌 = well done · 🙏 = I prayed for you — counted over the last 7 days.', km:'🙌 = ល្អណាស់ · 🙏 = ខ្ញុំបានអធិស្ឋានឲ្យអ្នក — រាប់ក្នុង ៧ ថ្ងៃចុងក្រោយ។' },
  bErr:{ en:'The board did not load.', km:'ក្តារមិនបានផ្ទុកទេ។' },
  bPreview:{ en:'The teams’ numbers show here in the student’s own app.', km:'លេខរបស់ក្រុមនឹងបង្ហាញនៅទីនេះ ក្នុងកម្មវិធីរបស់សិស្សផ្ទាល់។' },
  tYes:{ en:'When someone says yes', km:'ពេលនរណាម្នាក់ទទួលជឿ' },
  tYesSub:{ en:'What to do next, and who to follow up', km:'អ្វីដែលត្រូវធ្វើបន្ទាប់ និងអ្នកដែលត្រូវតាមដាន' },
  yIntro:{ en:'Someone wants to follow Jesus — wonderful! Saying yes is the start, not the finish. Here is what to do next.', km:'មាននរណាម្នាក់ចង់ដើរតាមព្រះយេស៊ូវ — អស្ចារ្យណាស់! ការទទួលជឿគឺជាការចាប់ផ្តើម មិនមែនជាទីបញ្ចប់ទេ។ នេះជាអ្វីដែលត្រូវធ្វើបន្ទាប់។' },
  yList:{ en:'People to follow up', km:'អ្នកដែលត្រូវតាមដាន' },
  yListSub:{ en:'First name and how to reach them. This list stays on your phone — nobody else sees it.', km:'ឈ្មោះដំបូង និងរបៀបទាក់ទងគេ។ បញ្ជីនេះនៅលើទូរស័ព្ទរបស់អ្នក — គ្មាននរណាផ្សេងឃើញទេ។' },
  yName:{ en:'First name', km:'ឈ្មោះដំបូង' },
  yHow:{ en:'Telegram, phone, where you met', km:'តេឡេក្រាម ទូរស័ព្ទ កន្លែងដែលបានជួប' },
  yNone:{ en:'Nobody yet. When someone says yes, write their name here.', km:'មិនទាន់មាននរណាម្នាក់ទេ។ ពេលនរណាម្នាក់ទទួលជឿ សូមសរសេរឈ្មោះគេនៅទីនេះ។' },
  yMark:{ en:'I followed up', km:'ខ្ញុំបានតាមដាន' },
  yDone:{ en:'Followed up ✓', km:'បានតាមដាន ✓' },
  yDays:{ en:'{d} days — send them a message', km:'{d} ថ្ងៃហើយ — សូមផ្ញើសារទៅគេ' },
  yNudge:{ en:'Praise God! See what to do next', km:'សរសើរតម្កើងព្រះ! មើលអ្វីដែលត្រូវធ្វើបន្ទាប់' },
  yDueOne:{ en:'Follow up with {name}', km:'តាមដាន {name}' },
  yDueMany:{ en:'Follow up with {name} and {n} more', km:'តាមដាន {name} និង {n} នាក់ទៀត' },
  yDueSub:{ en:'It has been {d} days — a short message means a lot.', km:'{d} ថ្ងៃហើយ — សារខ្លីមួយមានន័យខ្លាំងណាស់។' },
  tools:{ en:'Tools', km:'ឧបករណ៍' },
  tStory:{ en:'My story', km:'រឿងរបស់ខ្ញុំ' },
  tStorySub:{ en:'Your story with Jesus, in one minute', km:'រឿងរបស់អ្នកជាមួយព្រះយេស៊ូវ ក្នុងមួយនាទី' },
  tAsk:{ en:'Conversation starters', km:'សំណួរចាប់ផ្តើមការសន្ទនា' },
  tAskSub:{ en:'Easy questions to start talking', km:'សំណួរងាយៗ ដើម្បីចាប់ផ្តើមនិយាយ' },
  tPray:{ en:'People I’m praying for', km:'អ្នកដែលខ្ញុំកំពុងអធិស្ឋានឲ្យ' },
  tPraySub:{ en:'Pray for them, then share', km:'អធិស្ឋានឲ្យពួកគេ រួចចែកចាយ' },
  tPrayer:{ en:'A prayer to pray together', km:'សេចក្តីអធិស្ឋានដើម្បីអធិស្ឋានជាមួយគ្នា' },
  tPrayerSub:{ en:'When someone wants to follow Jesus', km:'ពេលនរណាម្នាក់ចង់ដើរតាមព្រះយេស៊ូវ' },
  back:{ en:'Share', km:'ចែកចាយ' },
  storyIntro:{ en:'Three short parts. Keep it simple and true — about one minute out loud.', km:'បីផ្នែកខ្លីៗ។ សូមនិយាយឲ្យសាមញ្ញ និងពិត — ប្រហែលមួយនាទី។' },
  s1:{ en:'My life before I knew Jesus', km:'ជីវិតខ្ញុំ មុនពេលស្គាល់ព្រះយេស៊ូវ' },
  s2:{ en:'How I met Jesus', km:'របៀបដែលខ្ញុំបានជួបព្រះយេស៊ូវ' },
  s3:{ en:'How my life is different now', km:'ជីវិតខ្ញុំខុសគ្នាយ៉ាងណាឥឡូវនេះ' },
  saved:{ en:'Saved on this phone', km:'បានរក្សាទុកលើទូរស័ព្ទនេះ' },
  copy:{ en:'Copy', km:'ចម្លង' },
  copied:{ en:'Copied', km:'បានចម្លង' },
  share:{ en:'Share', km:'ចែករំលែក' },
  next:{ en:'Another question', km:'សំណួរមួយទៀត' },
  askTip:{ en:'Listen more than you talk. Ask a second question about their answer.', km:'ស្តាប់ច្រើនជាងនិយាយ។ សួរសំណួរទីពីរអំពីចម្លើយរបស់គេ។' },
  prayIntro:{ en:'Write first names only. They stay on your phone.', km:'សរសេរតែឈ្មោះដំបូង។ វានៅលើទូរស័ព្ទរបស់អ្នក។' },
  prayAdd:{ en:'Add', km:'បន្ថែម' },
  prayName:{ en:'A friend’s name', km:'ឈ្មោះមិត្តម្នាក់' },
  prayNone:{ en:'Nobody yet. Who comes to mind?', km:'មិនទាន់មាននរណាម្នាក់ទេ។ តើអ្នកនឹកឃើញនរណា?' },
  prayShared:{ en:'Shared Jesus ✓', km:'បានចែកចាយ ✓' },
  prayMark:{ en:'I shared with them', km:'ខ្ញុំបានចែកចាយជាមួយគេ' },
  prayerIntro:{ en:'Pray it out loud, a line at a time, and let them say it after you — in their own words is good too.', km:'អធិស្ឋានឲ្យឮៗ ម្តងមួយឃ្លា ហើយឲ្យគេនិយាយតាមអ្នក — និយាយតាមពាក្យរបស់គេផ្ទាល់ក៏ល្អដែរ។' },
  prayerNext:{ en:'Then: help them tell a believing friend, find a church, and start reading the Gospel of John.', km:'បន្ទាប់មក៖ ជួយគេប្រាប់មិត្តដែលជឿ រកក្រុមជំនុំ ហើយចាប់ផ្តើមអានដំណឹងល្អយ៉ូហាន។' },
  close:{ en:'Close', km:'បិទ' },
  team:{ en:'Team', km:'ក្រុម' },
  teamSub:{ en:'How God made you, your class, and your outreach team.', km:'របៀបដែលព្រះបានបង្កើតអ្នក ថ្នាក់របស់អ្នក និងក្រុមចេញផ្សាយរបស់អ្នក។' },
  segClass:{ en:'My class', km:'ថ្នាក់របស់ខ្ញុំ' },
  segOut:{ en:'Outreach team', km:'ក្រុមចេញផ្សាយ' },
  noClass:{ en:'Your classmates show here once they join the app.', km:'មិត្តរួមថ្នាក់របស់អ្នកនឹងបង្ហាញនៅទីនេះ ពេលពួកគេចូលកម្មវិធី។' },
  noOut:{ en:'Your outreach team shows here once your leaders make the teams — then you will see who is on it and how your strengths fit together.', km:'ក្រុមចេញផ្សាយរបស់អ្នកនឹងបង្ហាញនៅទីនេះ ពេលអ្នកដឹកនាំបង្កើតក្រុម — ពេលនោះអ្នកនឹងឃើញអ្នកណានៅក្នុងក្រុម និងរបៀបដែលចំណុចខ្លាំងរបស់អ្នកស៊ីគ្នា។' }
};
function sa_(k){ var x=SA_TX[k]||{}; return (typeof LANG!=='undefined' && LANG==='km' && x.km) ? x.km : (x.en||k); }
var SA_ASK=[
  { en:'What do you hope for in your life?', km:'តើអ្នកសង្ឃឹមអ្វីសម្រាប់ជីវិតរបស់អ្នក?' },
  { en:'Who has been the biggest help in your life?', km:'តើនរណាជាអ្នកជួយអ្នកច្រើនបំផុតក្នុងជីវិត?' },
  { en:'What do you think happens after we die?', km:'តើអ្នកគិតថាមានអ្វីកើតឡើងក្រោយពេលយើងស្លាប់?' },
  { en:'Have you ever prayed? What happened?', km:'តើអ្នកធ្លាប់អធិស្ឋានទេ? តើមានអ្វីកើតឡើង?' },
  { en:'What makes you feel at peace?', km:'តើអ្វីធ្វើឲ្យអ្នកមានអារម្មណ៍សុខសាន្ត?' },
  { en:'What do you know about Jesus?', km:'តើអ្នកដឹងអ្វីខ្លះអំពីព្រះយេស៊ូវ?' },
  { en:'If God is real, what would you ask Him?', km:'បើព្រះមានពិតមែន តើអ្នកនឹងសួរទ្រង់អ្វី?' },
  { en:'Is there something I can pray for you today?', km:'តើមានអ្វីដែលខ្ញុំអាចអធិស្ឋានឲ្យអ្នកថ្ងៃនេះទេ?' },
  { en:'What is the hardest thing in your life right now?', km:'តើអ្វីជារឿងពិបាកបំផុតក្នុងជីវិតអ្នកឥឡូវនេះ?' },
  { en:'Can I tell you how Jesus changed my life? It takes one minute.', km:'តើខ្ញុំអាចប្រាប់អ្នកពីរបៀបដែលព្រះយេស៊ូវបានផ្លាស់ប្តូរជីវិតខ្ញុំបានទេ? វាត្រូវការតែមួយនាទី។' }
];
var SA_PRAYER=[
  { en:'Jesus, thank you that you love me.', km:'ព្រះយេស៊ូវអើយ សូមអរព្រះគុណដែលទ្រង់ស្រឡាញ់ទូលបង្គំ។' },
  { en:'I have done wrong, and I am sorry. Please forgive me.', km:'ទូលបង្គំបានធ្វើខុស ហើយទូលបង្គំសោកស្តាយ។ សូមអត់ទោសឲ្យទូលបង្គំ។' },
  { en:'Thank you for dying on the cross for me and rising again.', km:'សូមអរព្រះគុណដែលទ្រង់បានសុគតនៅលើឈើឆ្កាងជំនួសទូលបង្គំ ហើយបានរស់ឡើងវិញ។' },
  { en:'I want to follow you. Come into my life and be my Lord.', km:'ទូលបង្គំចង់ដើរតាមទ្រង់។ សូមយាងចូលក្នុងជីវិតទូលបង្គំ ហើយធ្វើជាព្រះអម្ចាស់របស់ទូលបង្គំ។' },
  { en:'Fill me with your Holy Spirit. Amen.', km:'សូមបំពេញទូលបង្គំដោយព្រះវិញ្ញាណបរិសុទ្ធរបស់ទ្រង់។ អាម៉ែន។' }
];
var SA_FILM_URL='https://www.jesusfilm.org/watch/jesus.html/khmer.html';
var SA={ tool:null, ask:0, ev:null, evBusy:false, seg:null };
/* what stays on the phone: {story:{s1,s2,s3}, pray:[{n, done}], follow:[{n, c, at, done}]} (wk: the old phone-only counts, no longer shown) */
function saKey_(){ return 'gp-stu-share:'+((S.me && S.me.id) || 'me'); }
function saGet_(){ var d=null; try { d=JSON.parse(localStorage.getItem(saKey_())||'null'); } catch(e){} d=d && typeof d==='object' ? d : {}; d.wk=d.wk||{}; d.story=d.story||{}; d.pray=Array.isArray(d.pray)?d.pray:[]; d.follow=Array.isArray(d.follow)?d.follow:[]; return d; }
function saPut_(d){ try { localStorage.setItem(saKey_(), JSON.stringify(d)); } catch(e){} }
function saWk_(){ return (typeof thisWeekYear==='function' ? thisWeekYear() : new Date().getFullYear())+'-'+thisWeek(); }
function saLx_(o){ return (typeof LANG!=='undefined' && LANG==='km') ? o.km : o.en; }
function saFilm_(){ var p=SA.ev && SA.ev.page, L=(p && p.links) || []; for(var i=0;i<L.length;i++){ if(L[i] && L[i].kind==='video' && L[i].url) return L[i].url; } return SA_FILM_URL; }

/* Share Jesus for every staff member (Dec 2026, Uriah: "bring that tool over to all of our staff … as an evangelism app"): the same page,
   from ☰ and My Home's apps (`evang`). Their numbers are the staff's own (staffOutGet / staffOutSave, asked for when the page opens —
   nothing on boot); a person sees theirs and the campus's total (`#soCampus`). No teams, moments or board. */
function saStaff_(){ return !S.student && !S.stuPreview; }
function evangOpen_(){ SA.tool=null; S.view='stushare'; S.person=null; S.mentee=null; S.stuOut=null; SO.err=''; render(); window.scrollTo(0,0); }
function staffOutLoad_(){
  if(SO.busy || !S.auth || !S.auth.user) return;
  if(SO.sending){ setTimeout(staffOutLoad_, 400); return; }
  SO.busy=true; SO.err='';
  var here=function(){ if(S.view==='stushare' && !SA.tool) render(); };
  run('staffOutGet',[S.auth.user,S.auth.pin],function(d){ SO.busy=false; if(d && d.ok){ S.stuOut=d.stuOut; SO.campus=d.campus; staffOutKeep_(d); } else SO.err='oLoadErr'; here(); },
    function(){ SO.busy=false; if(!staffOutKept_()) SO.err='oLoadErr'; here(); });   // no signal: count on from what this phone last had
}
function staffOutKeep_(d){ try { localStorage.setItem('gp-staff-out:'+((S.me && S.me.id) || 'me'), JSON.stringify({ stuOut:d.stuOut, campus:d.campus })); } catch(e){} }
function staffOutKept_(){
  var d=null; try { d=JSON.parse(localStorage.getItem('gp-staff-out:'+((S.me && S.me.id) || 'me'))||'null'); } catch(e){} if(!d || !d.stuOut) return false;
  var td=new Date(Date.now()+7*3600000).toISOString().slice(0,10), wf=soMonday_(td), b=d.stuOut;
  if(b.weekFrom!==wf){ b.week=soZ_(); if(d.campus) d.campus.week=soZ_(); } b.today=td; b.weekFrom=wf;
  S.stuOut=b; SO.campus=d.campus; return true;
}
function soCampusHtml_(){
  var w=(SO.campus && SO.campus.week) || soZ_();
  return SO_K.map(function(c){ return '<span>'+c[1]+' <b>'+(w[c[0]]||0)+'</b> '+esc(sa_(c[2]))+'</span>'; }).join(' · ');
}
function stuShareHtml_(){
  if(!SA.ev && !SA.evBusy && S.auth && S.auth.user && !S.stuPreview) setTimeout(saLoadEv_, 0);
  if(SA.tool) return saToolHtml_();
  var h='<div class="saHero" id="saHero"><div class="saHeroTitle">📣 '+esc(sa_('shareTitle'))+'</div><p class="saHeroSub">'+esc(sa_(saStaff_() ? 'shareSubStaff' : 'shareSub'))+'</p>'+
    '<div class="saDoors">'+
      '<button type="button" class="saDoor" id="saGospel"><span class="saDoorIc">📖</span><span><b>'+esc(sa_('gospel'))+'</b><small>'+esc(sa_('gospelSub'))+'</small></span></button>'+
      '<a class="saDoor" id="saFilm" href="'+esc(saFilm_())+'" target="_blank" rel="noopener"><span class="saDoorIc">🎬</span><span><b>'+esc(sa_('film'))+'</b><small>'+esc(sa_('filmSub'))+'</small></span></a>'+
      '<button type="button" class="saDoor" id="saQr"><span class="saDoorIc">📱</span><span><b>'+esc(sa_('qr'))+'</b><small>'+esc(sa_('qrSub'))+'</small></span></button>'+
    '</div><button type="button" class="saFilmShare" id="saFilmShare">🔗 '+esc(sa_('shareFilm'))+'</button></div>';
  if(saStaff_() && !S.stuOut && !SO.err) setTimeout(staffOutLoad_, 0);
  h+=soFollowDueHtml_()+(saStaff_() && !S.stuOut   // never count before the day's numbers are here: a day is sent whole
    ? '<div class="card" id="soWait"><p class="hint" style="margin:0">'+esc(sa_(SO.err || 'oLoad'))+'</p>'+(SO.err ? '<button type="button" class="btn" id="soRetry" style="margin-top:8px">'+esc(sa_('oRetry'))+'</button>' : '')+'</div>'
    : soCountsHtml_());
  h+='<h3>'+esc(sa_('tools'))+'</h3><div class="saTools" id="saTools">'+
    [['story','🙋','tStory','tStorySub'],['ask','💬','tAsk','tAskSub'],['pray','🙏','tPray','tPraySub'],['prayer','✨','tPrayer','tPrayerSub'],['yes','🎉','tYes','tYesSub']].map(function(x){
      return '<button type="button" class="card saTool" data-satool="'+x[0]+'"><span class="saToolIc">'+x[1]+'</span><b>'+esc(sa_(x[2]))+'</b><small>'+esc(sa_(x[3]))+'</small></button>'; }).join('')+'</div>';
  return '<div id="saPage">'+(saStaff_() ? '<button class="linkbtn" id="saHome" style="text-align:left;text-decoration:none;padding-left:0">← '+esc(sa_('home'))+'</button>' : '')+h+'</div>';
}
function saToolHtml_(){
  var d=saGet_(), k=SA.tool;
  var h='<button class="linkbtn" id="saBack" style="text-align:left;text-decoration:none;padding-left:0">← '+esc(sa_('back'))+'</button>';
  if(k==='story'){
    h+='<h2>🙋 '+esc(sa_('tStory'))+'</h2><p class="sub">'+esc(sa_('storyIntro'))+'</p><div class="card" id="saStory">'+
      ['s1','s2','s3'].map(function(s,i){ return '<label class="f" for="saS_'+s+'">'+(i+1)+'. '+esc(sa_(s))+'</label><textarea id="saS_'+s+'" data-sastory="'+s+'" rows="3">'+esc(d.story[s]||'')+'</textarea>'; }).join('')+
      '<p class="hint" id="saStorySaved" style="min-height:1.2em"></p><div class="saRow"><button class="btn" id="saStoryCopy" type="button">'+esc(sa_('copy'))+'</button>'+
      (navigator.share ? '<button class="btn ghost" id="saStoryShare" type="button">'+esc(sa_('share'))+'</button>' : '')+'</div></div>';
  } else if(k==='ask'){
    var q=SA_ASK[SA.ask % SA_ASK.length], other=(typeof LANG!=='undefined' && LANG==='km') ? q.en : q.km;
    h+='<h2>💬 '+esc(sa_('tAsk'))+'</h2><div class="saAsk" id="saAsk"><div class="saAskN">'+((SA.ask % SA_ASK.length)+1)+' / '+SA_ASK.length+'</div>'+
      '<div class="saAskQ" id="saAskQ">'+esc(saLx_(q))+'</div><div class="saAskO">'+esc(other)+'</div></div>'+
      '<button class="btn" id="saAskNext" type="button">'+esc(sa_('next'))+' →</button><p class="hint" style="margin-top:10px">💡 '+esc(sa_('askTip'))+'</p>';
  } else if(k==='pray'){
    h+='<h2>🙏 '+esc(sa_('tPray'))+'</h2><p class="sub">'+esc(sa_('prayIntro'))+'</p><div class="card"><div class="saRow"><input id="saPrayIn" maxlength="40" placeholder="'+esc(sa_('prayName'))+'" style="flex:1">'+
      '<button class="btn" id="saPrayAdd" type="button" style="width:auto">'+esc(sa_('prayAdd'))+'</button></div><div id="saPrayList">'+
      (d.pray.length ? d.pray.map(function(p,i){ return '<div class="saPrayRow'+(p.done?' done':'')+'" data-saprayrow="'+i+'"><b>'+esc(p.n)+'</b>'+
        '<button type="button" class="saPrayMark'+(p.done?' on':'')+'" data-saprayone="'+i+'">'+esc(p.done ? sa_('prayShared') : sa_('prayMark'))+'</button>'+
        '<button type="button" class="saPrayX" data-saprayx="'+i+'" aria-label="✕">✕</button></div>'; }).join('') : '<p class="hint" id="saPrayNone">'+esc(sa_('prayNone'))+'</p>')+'</div></div>';
  } else if(k==='prayer'){
    h+='<h2>✨ '+esc(sa_('tPrayer'))+'</h2><p class="sub">'+esc(sa_('prayerIntro'))+'</p><div class="card saPrayer" id="saPrayer">'+
      SA_PRAYER.map(function(l){ var o=(typeof LANG!=='undefined' && LANG==='km') ? l.en : l.km; return '<p><b>'+esc(saLx_(l))+'</b><span>'+esc(o)+'</span></p>'; }).join('')+'</div>'+
      '<p class="hint">➡️ '+esc(sa_('prayerNext'))+'</p>';
  } else if(k==='yes'){ h+=soYesHtml_(); }
  return '<div id="saPage" data-satoolon="'+esc(k)+'">'+h+'</div>';
}
function saLoadEv_(){
  if(SA.evBusy || SA.ev) return; SA.evBusy=true;
  run('evMyRef',[S.auth.user,S.auth.pin],function(d){ SA.evBusy=false; SA.ev=(d && d.ok) ? d : { ok:false };
    var a=document.getElementById('saFilm'); if(a) a.setAttribute('href', saFilm_()); }, function(){ SA.evBusy=false; SA.ev={ ok:false }; });
}
function saGospelOpen_(){
  var r=document.getElementById('saGospelRoot'); if(r) r.remove();
  r=document.createElement('div'); r.id='saGospelRoot'; r.className='saGospelRoot';
  r.innerHTML='<div class="saGospelBar"><b>📖 '+esc(sa_('gospel'))+'</b><button type="button" class="hbtn" id="saGospelClose">'+esc(sa_('close'))+' ✕</button></div><iframe src="gospel.html" title="'+esc(sa_('gospel'))+'"></iframe>';
  document.body.appendChild(r); document.body.classList.add('saGospelOn');
  document.getElementById('saGospelClose').onclick=function(){ gpTap(); r.remove(); document.body.classList.remove('saGospelOn'); };
}
function saCopy_(text, btn){
  var done=function(){ if(btn){ var o=btn.textContent; btn.textContent=sa_('copied'); setTimeout(function(){ btn.textContent=o; }, 1400); } };
  if(typeof gpCopyText_==='function') { gpCopyText_(text); done(); return; }
  try { navigator.clipboard.writeText(text).then(done, done); } catch(e){ done(); }
}
function saStoryText_(){ var d=saGet_(); return ['s1','s2','s3'].map(function(s){ return (d.story[s]||'').trim(); }).filter(Boolean).join('\n\n'); }
function bindStuShare_(){
  var pg=document.getElementById('saPage'); if(!pg) return;
  var on=function(id, f){ var b=document.getElementById(id); if(b) b.onclick=f; };
  on('saGospel', function(){ gpTap(); saGospelOpen_(); });
  on('saQr', function(){ gpTap(); if(typeof evOpenMine_==='function') evOpenMine_(); });
  on('saFilmShare', function(){ gpTap(); var u=saFilm_(), txt=sa_('film')+' — '+u;
    if(navigator.share){ navigator.share({ title:sa_('film'), text:sa_('film'), url:u }).catch(function(){}); } else saCopy_(txt, document.getElementById('saFilmShare')); });
  on('saHome', function(){ gpTap(); S.view='week'; render(); window.scrollTo(0,0); });
  on('soRetry', function(){ gpTap(); SO.err=''; render(); });
  bindSoShare_(pg);
  pg.querySelectorAll('[data-satool]').forEach(function(b){ b.onclick=function(){ gpTap(); SA.tool=b.getAttribute('data-satool'); render(); window.scrollTo(0,0); }; });
  on('saBack', function(){ gpTap(); SA.tool=null; render(); window.scrollTo(0,0); });
  var tmr=null;
  pg.querySelectorAll('[data-sastory]').forEach(function(tx){ tx.oninput=function(){ var d=saGet_(); d.story[tx.getAttribute('data-sastory')]=tx.value.slice(0,1500); saPut_(d);
    clearTimeout(tmr); var s=document.getElementById('saStorySaved'); if(s){ s.textContent=''; tmr=setTimeout(function(){ s.textContent='✓ '+sa_('saved'); }, 500); } }; });
  on('saStoryCopy', function(){ gpTap(); saCopy_(saStoryText_(), document.getElementById('saStoryCopy')); });
  on('saStoryShare', function(){ gpTap(); var t=saStoryText_(); if(t && navigator.share) navigator.share({ text:t }).catch(function(){}); });
  on('saAskNext', function(){ gpTap(); SA.ask++; render(); });
  var add=function(){ var i=document.getElementById('saPrayIn'), v=i ? i.value.trim().slice(0,40) : ''; if(!v) return; var d=saGet_(); if(d.pray.length>=40) return; d.pray.push({ n:v, done:false }); saPut_(d); render(); var j=document.getElementById('saPrayIn'); if(j) j.focus(); };
  on('saPrayAdd', function(){ gpTap(); add(); });
  var pin=document.getElementById('saPrayIn'); if(pin) pin.onkeydown=function(e){ if(e.key==='Enter'){ e.preventDefault(); add(); } };
  pg.querySelectorAll('[data-saprayone]').forEach(function(b){ b.onclick=function(){ gpTap(); var d=saGet_(), p=d.pray[+b.getAttribute('data-saprayone')]; if(!p) return; p.done=!p.done; saPut_(d); if(p.done && typeof gpConfetti==='function') gpConfetti(); render(); }; });
  pg.querySelectorAll('[data-saprayx]').forEach(function(b){ b.onclick=function(){ gpTap(); var d=saGet_(); d.pray.splice(+b.getAttribute('data-saprayx'),1); saPut_(d); render(); }; });
}

/* ---- 👥 Team ---- */
function stuTeamHtml_(){
  var hasOut=!!(S.outreachTeams && S.outreachTeams.length), seg=SA.seg || (hasOut ? 'out' : 'class');
  if(seg==='board' && !sOn_('share')) seg=hasOut ? 'out' : 'class';
  var h='<h2>👥 '+esc(sa_('team'))+'</h2><p class="sub" style="margin:-4px 0 10px">'+esc(sa_('teamSub'))+'</p>';
  if(sOn_('aboutme')) h+=aboutMeHtml_();
  h+=stuWheelCardHtml_();   // my two wheels of life
  h+='<div class="ctSeg saSeg" id="saSeg"><button type="button" class="ctTab'+(seg==='class'?' on':'')+'" data-saseg="class">🎓 '+esc(sa_('segClass'))+'</button>'+
    '<button type="button" class="ctTab'+(seg==='out'?' on':'')+'" data-saseg="out">🧭 '+esc(sa_('segOut'))+'</button>'+
    (sOn_('share') ? '<button type="button" class="ctTab'+(seg==='board'?' on':'')+'" data-saseg="board">🏆 '+esc(sa_('segBoard'))+'</button>' : '')+'</div>';
  if(seg==='class'){ var c=sOn_('class') && typeof stuClassHtml_==='function' ? stuClassHtml_() : ''; h+=c || '<div class="card" id="saNoClass"><p class="sub" style="margin:0">'+esc(sa_('noClass'))+'</p></div>'; }
  else if(seg==='board') h+=soBoardHtml_();
  else { var o=typeof stuOutreachHtml_==='function' ? stuOutreachHtml_() : ''; h+=o || '<div class="card saNoOut" id="saNoOut"><span class="saToolIc">🧭</span><p class="sub" style="margin:6px 0 0">'+esc(sa_('noOut'))+'</p></div>'; }
  return '<div id="saTeam">'+h+'</div>';
}
function bindStuTeam_(){
  document.querySelectorAll('[data-saseg]').forEach(function(b){ b.onclick=function(){ gpTap(); SA.seg=b.getAttribute('data-saseg'); render(); }; });
  bindSoBoard_();
}
function bindStuApp_(){ if(!S.student){ if(S.view==='stushare') bindStuShare_(); return; } if(S.view==='stushare') bindStuShare_(); if(S.view==='stuteam') bindStuTeam_(); if(S.view==='stuwheel') bindStuWheel_(); }

/* ==================== My outreach numbers, team moments and the scoreboard (Dec 2026, Uriah) ====================
   "A daily counter and then weekly totals … how many people did they pray for … see get healed … share the gospel with …
   accepted Jesus … one person to put in that 20 … their own personal numbers, team numbers, and then the other team and
   personal numbers … a fun game … encouraging one another, praying for one another … still keeping the right heart."
   - Share: four counters for the day shown (`#soCounts`, `[data-socount="key|±1"]`, `[data-son]`), ‹ › back six days
     (`#soPrev` / `#soNext`), this week and all time under each. A tap paints at once and the DAY's numbers go to the
     server 800 ms after the last tap (stuOutSave — absolute, so a resend changes nothing); what hasn't arrived waits on the
     phone (`gp-stu-out:<id>`) and goes when it can. The whole school sees these (the page says so).
   - ＋ Team moment (`#soMomOpen` → `#soMomForm`): a group that heard together, logged once by one member — it counts for
     the team only, never for a person.
   - Team → 🏆 Together (`[data-saseg="board"]`, `#soBoard`): Today | This week | All (`[data-soscope]`), the school
     together, a card a team (mine first, then by name — never ranked), each person's numbers, the team's moments, and two
     taps for a team or a person: 🙌 Well done and 🙏 I prayed for you (`[data-socheer="target|kind"]`).
   - Tool "When someone says yes" (`yes`): what to do next, and a follow-up list kept on the phone only (`d.follow`), with a
     reminder on Share after two days (`#soFollowDue`). */
var SO_K=[['pray','🙏','oPray'],['heal','✨','oHeal'],['gospel','✝️','oGospel'],['salv','🎉','oSalv']];
var SO={ date:'', tmr:null, sending:false, note:'', board:null, busy:false, at:0, err:'', scope:'week', mom:null, open:{} };
var SO_SAVE_MS=800, SO_BOARD_MS=60000, SO_FOLLOW_DAYS=2;
function soToday_(){ return (S.stuOut && S.stuOut.today) || new Date(Date.now()+7*3600000).toISOString().slice(0,10); }
function soAddDays_(iso, n){ var d=new Date(iso+'T00:00:00Z'); d.setUTCDate(d.getUTCDate()+n); return d.toISOString().slice(0,10); }
function soMonday_(iso){ var d=new Date(iso+'T00:00:00Z'); d.setUTCDate(d.getUTCDate()-((d.getUTCDay()+6)%7)); return d.toISOString().slice(0,10); }
function soZ_(){ return { pray:0, heal:0, gospel:0, salv:0 }; }
function soPendKey_(){ return 'gp-stu-out:'+((S.me && S.me.id) || 'me'); }
function soPend_(){ var p=null; try { p=JSON.parse(localStorage.getItem(soPendKey_())||'null'); } catch(e){} return p && typeof p==='object' && !Array.isArray(p) ? p : {}; }
function soPendPut_(p){ try { localStorage.setItem(soPendKey_(), JSON.stringify(p)); } catch(e){} }
function soDate_(){ var td=soToday_(); if(!SO.date || SO.date>td || SO.date<soAddDays_(td,-6)) SO.date=td; return SO.date; }
function soDay_(date){ var p=soPend_(); if(p[date]) return Object.assign(soZ_(), p[date]); return Object.assign(soZ_(), (S.stuOut && S.stuOut.days && S.stuOut.days[date]) || {}); }
function soTot_(scope, k){
  var b=S.stuOut||{}, n=((b[scope]||{})[k])||0, p=soPend_(), td=soToday_(), wf=b.weekFrom || soMonday_(td);
  Object.keys(p).forEach(function(date){ if(scope==='week' && (date<wf || date>td)) return; n+=(p[date][k]||0)-((((b.days||{})[date])||{})[k]||0); });
  return Math.max(0, n);
}
function soDayLabel_(date){
  var td=soToday_(); if(date===td) return sa_('oToday'); if(date===soAddDays_(td,-1)) return sa_('oYesterday');
  var d=new Date(date+'T00:00:00Z'); try { return d.toLocaleDateString((typeof LANG!=='undefined' && LANG==='km') ? 'km-KH' : 'en-GB', { weekday:'short', day:'numeric', month:'short', timeZone:'UTC' }); } catch(e){ return date; }
}
function soCountsHtml_(){
  var date=soDate_(), td=soToday_(), day=soDay_(date), myTeam=!!(S.outreachTeams && S.outreachTeams.length);
  var h='<div class="soHead"><h3 style="margin:0">'+esc(sa_('oTitle'))+'</h3><span class="soDayNav">'+
    '<button type="button" class="soNavBtn" id="soPrev" aria-label="'+esc(sa_('oPrevDay'))+'"'+(date<=soAddDays_(td,-6)?' disabled':'')+'>‹</button>'+
    '<b id="soDayLbl">'+esc(soDayLabel_(date))+'</b>'+
    '<button type="button" class="soNavBtn" id="soNext" aria-label="'+esc(sa_('oNextDay'))+'"'+(date>=td?' disabled':'')+'>›</button></span></div>'+
    '<p class="sub" style="margin:2px 0 8px">'+esc(sa_('oSub'))+'</p>';
  h+='<div class="saCounts soCounts" id="soCounts" data-sodate="'+esc(date)+'">'+SO_K.map(function(c){
    return '<div class="saCount" data-socard="'+c[0]+'"><span class="saCountIc">'+c[1]+'</span><b class="saCountN" data-son="'+c[0]+'">'+(day[c[0]]||0)+'</b><small>'+esc(sa_(c[2]))+'</small>'+
      '<div class="saCountBtns"><button type="button" class="saMinus" data-socount="'+c[0]+'|-1" aria-label="−1 '+esc(sa_(c[2]))+'">−</button><button type="button" class="saPlus" data-socount="'+c[0]+'|1" aria-label="+1 '+esc(sa_(c[2]))+'">+</button></div>'+
      '<span class="soTot"><span data-sowk="'+c[0]+'">'+soTot_('week',c[0])+'</span> '+esc(sa_('oWk'))+' · <span data-soall="'+c[0]+'">'+soTot_('all',c[0])+'</span> '+esc(sa_('oAll'))+'</span></div>'; }).join('')+'</div>';
  h+='<p class="hint soNote" id="soNote" aria-live="polite">'+esc(SO.note ? sa_(SO.note) : '')+'</p>';
  h+='<p class="hint" style="margin:0 0 10px">👀 '+esc(sa_(saStaff_() ? 'oSeenStaff' : 'oSeen'))+'</p>';
  if(saStaff_()) return h+'<div class="card" id="soCampusCard"><b>🌏 '+esc(sa_('oCampus'))+' · '+esc(sa_('oWk'))+'</b><p style="margin:6px 0 0" id="soCampus">'+soCampusHtml_()+'</p></div>';
  if(SO.mom) h+=soMomFormHtml_();
  else h+='<div class="soActs">'+(myTeam ? '<button type="button" class="btn" id="soMomOpen">👥 '+esc(sa_('mOpen'))+'</button>' : '')+
    '<button type="button" class="btn ghost" id="soBoardGo">🏆 '+esc(sa_('bGo'))+'</button></div>'+
    (myTeam ? '<p class="hint" style="margin:6px 0 0">'+esc(sa_('mWhy'))+'</p>' : '');
  return h;
}
function soMomFormHtml_(){
  var m=SO.mom, td=soToday_(), teams=S.outreachTeams||[];
  return '<div class="card soMom" id="soMomForm"><div class="goalCardTitle">👥 '+esc(sa_('mTitle'))+'</div><p class="sub" style="margin:2px 0 10px">'+esc(sa_('mSub'))+'</p>'+
    (teams.length>1 ? '<label class="f" for="soMomTeam">'+esc(sa_('mTeam'))+'</label><select id="soMomTeam">'+teams.map(function(t){ return '<option value="'+esc(t.id)+'"'+(m.teamId===t.id?' selected':'')+'>'+esc(t.name)+'</option>'; }).join('')+'</select>' : '')+
    '<label class="f" for="soMomWhat">'+esc(sa_('mWhat'))+'</label><input id="soMomWhat" maxlength="120" value="'+esc(m.what||'')+'" placeholder="'+esc(sa_('mWhatPh'))+'">'+
    '<label class="f" for="soMomWhere">'+esc(sa_('mWhere'))+'</label><input id="soMomWhere" maxlength="80" value="'+esc(m.where||'')+'">'+
    '<label class="f" for="soMomDate">'+esc(sa_('mDate'))+'</label><input type="date" id="soMomDate" value="'+esc(m.date||td)+'" min="'+esc(soAddDays_(td,-14))+'" max="'+esc(td)+'">'+
    '<div class="soMomNums">'+SO_K.map(function(c){ return '<label class="soMomNum"><span>'+c[1]+' '+esc(sa_(c[2]))+'</span><input type="number" inputmode="numeric" min="0" max="5000" data-somomn="'+c[0]+'" value="'+esc(m.nums && m.nums[c[0]] ? m.nums[c[0]] : '')+'" placeholder="0"></label>'; }).join('')+'</div>'+
    '<p class="err" id="soMomErr" style="min-height:1.2em">'+esc(m.err ? sa_(m.err) : '')+'</p>'+
    '<div class="saRow"><button type="button" class="btn" id="soMomSave"'+(m.busy?' disabled':'')+'>'+esc(sa_(m.busy ? 'saving' : 'mSave'))+'</button><button type="button" class="btn ghost" id="soMomCancel">'+esc(sa_('cancel'))+'</button></div></div>';
}
function soMomRead_(){
  var m=SO.mom; if(!m) return; var g=function(id){ var e=document.getElementById(id); return e ? e.value : undefined; };
  var v; if((v=g('soMomTeam'))!==undefined) m.teamId=v; if((v=g('soMomWhat'))!==undefined) m.what=v; if((v=g('soMomWhere'))!==undefined) m.where=v; if((v=g('soMomDate'))!==undefined) m.date=v;
  m.nums=m.nums||{}; document.querySelectorAll('[data-somomn]').forEach(function(i){ m.nums[i.getAttribute('data-somomn')]=Math.max(0, Math.round(Number(i.value)||0)); });
}
function soPaint_(){
  var box=document.getElementById('soCounts'); if(!box) return; var day=soDay_(soDate_());
  SO_K.forEach(function(c){ var k=c[0], set=function(sel, v){ var e=box.querySelector(sel); if(e && e.textContent!==String(v)) e.textContent=v; };
    set('[data-son="'+k+'"]', day[k]||0); set('[data-sowk="'+k+'"]', soTot_('week',k)); set('[data-soall="'+k+'"]', soTot_('all',k)); });
  var cp=document.getElementById('soCampus'); if(cp) cp.innerHTML=soCampusHtml_();
}
function soNote_(k){ SO.note=k||''; var n=document.getElementById('soNote'); if(n) n.textContent=k ? sa_(k) : ''; }
function soFlush_(){
  if(SO.sending || S.stuPreview || !S.auth || !S.auth.user) return;
  var p=soPend_(), dates=Object.keys(p).sort(); if(!dates.length) return;
  var date=dates[0], sent=JSON.stringify(p[date]); SO.sending=true;
  var drop=function(){ var q=soPend_(); if(q[date] && JSON.stringify(q[date])===sent){ delete q[date]; soPendPut_(q); } };
  run(saStaff_() ? 'staffOutSave' : 'stuOutSave',[S.auth.user,S.auth.pin,date,p[date]],function(d){ SO.sending=false;
    if(d && d.ok){ S.stuOut=d.stuOut; if(d.campus){ SO.campus=d.campus; staffOutKeep_(d); } drop(); SO.at=0; soPaint_(); if(Object.keys(soPend_()).length) soFlush_(); else soNote_('oSaved'); }
    else if(d && (d.err==='bad_date' || d.err==='off')){ drop(); soPaint_(); soFlush_(); }
    else soNote_('oPhone');
  }, function(){ SO.sending=false; soNote_('oPhone'); });
}
function soTap_(k, by){
  if(S.stuPreview){ showMsg(t('Just a preview — nothing is saved.')); return; }
  var date=soDate_(), p=soPend_(), day=soDay_(date); day[k]=Math.max(0, Math.min(500, (day[k]||0)+by)); p[date]=day; soPendPut_(p); soPaint_();
  var n=document.querySelector('#soCounts [data-son="'+k+'"]'); if(n){ n.classList.remove('pop'); void n.offsetWidth; n.classList.add('pop'); }
  if(by>0 && k==='salv'){ if(typeof gpConfetti==='function') gpConfetti(); soYesNudge_(); }
  soNote_(''); clearTimeout(SO.tmr); SO.tmr=setTimeout(soFlush_, SO_SAVE_MS);
}
function soYesNudge_(){
  if(document.getElementById('soYesNudge')) return; var n=document.getElementById('soNote'); if(!n) return;
  n.insertAdjacentHTML('afterend','<button type="button" class="soNudge" id="soYesNudge" data-satool="yes">🎉 '+esc(sa_('yNudge'))+' →</button>');
  var b=document.getElementById('soYesNudge'); if(b) b.onclick=function(){ gpTap(); SA.tool='yes'; render(); window.scrollTo(0,0); };
}
/* the follow-up list (on the phone): who is waiting to hear from me */
function soFollowDue_(){
  var d=saGet_(), now=Date.now(); return (d.follow||[]).filter(function(f){ return f && !f.done && f.at && (now-Date.parse(f.at)) >= SO_FOLLOW_DAYS*86400000; });
}
function soFollowDueHtml_(){
  var due=soFollowDue_(); if(!due.length) return '';
  var days=Math.floor((Date.now()-Date.parse(due[0].at))/86400000);
  return '<button type="button" class="card soFollowDue" id="soFollowDue" data-satool="yes"><span class="saToolIc">💛</span><span><b>'+esc(sa_(due.length>1 ? 'yDueMany' : 'yDueOne').replace('{name}', due[0].n).replace('{n}', due.length-1))+'</b>'+
    '<small>'+esc(sa_('yDueSub').replace('{d}', days))+'</small></span><span class="signDueGo">→</span></button>';
}
var SO_YES=[
  { ic:'🙏', en:'Pray with them right there', km:'អធិស្ឋានជាមួយគេនៅទីនោះតែម្តង', sen:'Use “A prayer to pray together”, a line at a time. Then thank God out loud for them.', skm:'ប្រើ «សេចក្តីអធិស្ឋានដើម្បីអធិស្ឋានជាមួយគ្នា» ម្តងមួយឃ្លា។ រួចអរព្រះគុណព្រះឲ្យឮៗសម្រាប់គេ។' },
  { ic:'📱', en:'Ask how to stay in touch', km:'សួររបៀបទាក់ទងគ្នា', sen:'Telegram, Facebook or a phone number — and write their name below so you remember.', skm:'តេឡេក្រាម ហ្វេសប៊ុក ឬលេខទូរស័ព្ទ — ហើយសរសេរឈ្មោះគេខាងក្រោម ដើម្បីកុំឲ្យភ្លេច។' },
  { ic:'🌙', en:'Invite them — this week', km:'អញ្ជើញគេ — សប្តាហ៍នេះ', sen:'To Community Night or a church near them. Offer to go with them the first time. Show them your QR code.', skm:'ទៅរាត្រីសហគមន៍ ឬក្រុមជំនុំដែលនៅជិតគេ។ ស្នើទៅជាមួយគេលើកដំបូង។ បង្ហាញកូដ QR របស់អ្នក។' },
  { ic:'📖', en:'Give them one thing to read', km:'ឲ្យគេអានអ្វីមួយ', sen:'The Gospel of John, a chapter a day — or send the JESUS film link.', skm:'ដំណឹងល្អយ៉ូហាន មួយជំពូកក្នុងមួយថ្ងៃ — ឬផ្ញើតំណខ្សែភាពយន្តព្រះយេស៊ូវ។' },
  { ic:'🤝', en:'Tell your team leader', km:'ប្រាប់អ្នកដឹកនាំក្រុមរបស់អ្នក', sen:'So someone nearby can keep walking with them after your outreach is over.', skm:'ដើម្បីឲ្យមាននរណាម្នាក់នៅជិតបន្តដើរជាមួយគេ ក្រោយពេលអ្នកចប់ការចេញផ្សាយ។' },
  { ic:'💬', en:'Message them within two days', km:'ផ្ញើសារទៅគេក្នុងរយៈពេលពីរថ្ងៃ', sen:'A short hello and “I am praying for you” means a lot. The list below reminds you.', skm:'ពាក្យសួរសុខទុក្ខខ្លីៗ និង «ខ្ញុំកំពុងអធិស្ឋានឲ្យអ្នក» មានន័យខ្លាំងណាស់។ បញ្ជីខាងក្រោមនឹងរំលឹកអ្នក។' }
];
function soYesHtml_(){
  var d=saGet_(), L=d.follow||[], km=(typeof LANG!=='undefined' && LANG==='km');
  var h='<h2>🎉 '+esc(sa_('tYes'))+'</h2><p class="sub">'+esc(sa_('yIntro'))+'</p><div class="card soYes" id="soYes">'+
    SO_YES.map(function(s,i){ return '<div class="soYesStep"><span class="soYesIc">'+s.ic+'</span><span><b>'+(i+1)+'. '+esc(km ? s.km : s.en)+'</b><small>'+esc(km ? s.skm : s.sen)+'</small></span></div>'; }).join('')+'</div>';
  h+='<h3>💛 '+esc(sa_('yList'))+'</h3><p class="sub" style="margin:-4px 0 8px">'+esc(sa_('yListSub'))+'</p><div class="card"><div class="soFollowAdd">'+
    '<input id="soFolName" maxlength="40" placeholder="'+esc(sa_('yName'))+'"><input id="soFolHow" maxlength="60" placeholder="'+esc(sa_('yHow'))+'">'+
    '<button class="btn" id="soFolAdd" type="button">'+esc(sa_('prayAdd'))+'</button></div><div id="soFolList">'+
    (L.length ? L.map(function(f,i){ var days=f.at ? Math.floor((Date.now()-Date.parse(f.at))/86400000) : 0;
      return '<div class="saPrayRow'+(f.done?' done':'')+'" data-sofolrow="'+i+'"><span class="soFolWho"><b>'+esc(f.n)+'</b>'+(f.c ? '<small>'+esc(f.c)+'</small>' : '')+
        (!f.done && days>=SO_FOLLOW_DAYS ? '<small class="soFolLate">'+esc(sa_('yDays').replace('{d}', days))+'</small>' : '')+'</span>'+
        '<button type="button" class="saPrayMark'+(f.done?' on':'')+'" data-sofoldone="'+i+'">'+esc(sa_(f.done ? 'yDone' : 'yMark'))+'</button>'+
        '<button type="button" class="saPrayX" data-sofolx="'+i+'" aria-label="✕">✕</button></div>'; }).join('') : '<p class="hint" id="soFolNone">'+esc(sa_('yNone'))+'</p>')+'</div></div>';
  return h;
}
/* ---- 🏆 Together: the school's board ---- */
function soBoardLoad_(force){
  if(SO.busy || S.stuPreview || !S.student || !S.auth || !S.auth.user) return;
  if(!force && SO.board && (Date.now()-SO.at) < SO_BOARD_MS) return;
  SO.busy=true; SO.err='';
  run('stuOutBoard',[S.auth.user,S.auth.pin],function(d){ SO.busy=false; soBoardTake_(d); if(!(d && d.ok)) SO.err='bErr'; if(S.view==='stuteam' && SA.seg==='board') render(); },
    function(){ SO.busy=false; SO.err='bErr'; if(S.view==='stuteam' && SA.seg==='board') render(); });
}
function soBoardTake_(d){ if(d && d.ok && d.board){ SO.board=d.board; SO.at=Date.now(); if(d.stuOut) S.stuOut=d.stuOut; } }
function soNumsHtml_(n, cls){ return '<span class="soNums'+(cls?' '+cls:'')+'">'+SO_K.map(function(c){ return '<span class="soNum" data-sonum="'+c[0]+'" title="'+esc(sa_(c[2]))+'"><i>'+c[1]+'</i><b>'+((n && n[c[0]])||0)+'</b></span>'; }).join('')+'</span>'; }
function soCheerHtml_(target, c){
  if(!c) return '';
  return '<span class="soCheers"><button type="button" class="soCheer'+(c.iCheer?' on':'')+'" data-socheer="'+esc(target)+'|cheer" aria-pressed="'+(c.iCheer?'true':'false')+'" aria-label="'+esc(sa_('bCheer'))+'">🙌'+(c.cheer ? ' <b>'+c.cheer+'</b>' : '')+'</button>'+
    '<button type="button" class="soCheer'+(c.iPray?' on':'')+'" data-socheer="'+esc(target)+'|pray" aria-pressed="'+(c.iPray?'true':'false')+'" aria-label="'+esc(sa_('bPrayed'))+'">🙏'+(c.pray ? ' <b>'+c.pray+'</b>' : '')+'</button></span>';
}
function soPersonHtml_(p, sc){
  return '<div class="soPerson'+(p.me?' me':'')+(p.joined?'':' off')+'" data-soperson="'+esc(p.key||'')+'"><span class="soPName"><b>'+esc(p.name)+'</b>'+(p.me ? ' <small>'+esc(sa_('bMe'))+'</small>' : '')+
    (p.joined ? '' : ' <small>'+esc(sa_('bNotIn'))+'</small>')+'</span>'+soNumsHtml_(p.n[sc], 'sm')+
    (p.me || !p.key ? (p.me && p.cheers && (p.cheers.cheer || p.cheers.pray) ? '<span class="soGot" data-sogot="1">'+(p.cheers.cheer ? '🙌 '+p.cheers.cheer+' ' : '')+(p.cheers.pray ? '🙏 '+p.cheers.pray : '')+'</span>' : '') : soCheerHtml_('p:'+p.key, p.cheers))+'</div>';
}
function soBoardHtml_(){
  if(S.stuPreview) return '<div class="card" id="soBoard"><p class="sub" style="margin:0">'+esc(sa_('bPreview'))+'</p></div>';
  setTimeout(function(){ soBoardLoad_(false); }, 0);
  var B=SO.board, sc=SO.scope;
  if(!B) return '<div class="card" id="soBoard"><p class="sub" style="margin:0">'+esc(sa_(SO.err ? 'bErr' : 'loading'))+'</p>'+(SO.err ? '<button type="button" class="btn small" id="soBoardRetry" style="margin-top:8px">'+esc(sa_('retry'))+'</button>' : '')+'</div>';
  var h='<div class="card soHeart" id="soHeart"><b>💛 '+esc(sa_('bHeartT'))+'</b><p>'+esc(sa_('bHeart'))+'</p></div>';
  h+='<div class="soScopeRow"><span class="soScope" id="soScope">'+[['today','oToday'],['week','week'],['all','bAll']].map(function(x){ return '<button type="button" class="soScopeBtn'+(sc===x[0]?' on':'')+'" data-soscope="'+x[0]+'" aria-pressed="'+(sc===x[0]?'true':'false')+'">'+esc(sa_(x[1]))+'</button>'; }).join('')+'</span>'+
    '<button type="button" class="soNavBtn" id="soBoardRefresh" aria-label="'+esc(sa_('retry'))+'">↻</button></div>';
  h+='<div class="card soAll" id="soAll"><div class="soAllT">'+esc(sa_('bAllOfUs'))+'</div>'+soNumsHtml_(B.all[sc], 'big')+'</div>';
  if(!B.teams.length && !B.loose.length) h+='<div class="card"><p class="sub" style="margin:0">'+esc(sa_('bNone'))+'</p></div>';
  B.teams.forEach(function(tm){
    var open=SO.open[tm.id]!==undefined ? SO.open[tm.id] : tm.mine, tg=tm.together[sc], anyTg=SO_K.some(function(c){ return tg[c[0]]>0; });
    h+='<div class="card soTeam'+(tm.mine?' mine':'')+'" data-soteam="'+esc(tm.id)+'"><div class="soTeamHead"><span class="soTeamName">🧭 <b>'+esc(tm.name)+'</b>'+(tm.mine ? ' <small class="soMine">'+esc(sa_('bMyTeam'))+'</small>' : '')+'</span>'+soCheerHtml_('t:'+tm.id, tm.cheers)+'</div>'+
      soNumsHtml_(tm.total[sc], 'big')+
      (anyTg ? '<p class="soTogether" data-sotogether="1">👥 '+esc(sa_('bTogether'))+': '+SO_K.filter(function(c){ return tg[c[0]]>0; }).map(function(c){ return c[1]+' '+tg[c[0]]; }).join(' · ')+'</p>' : '')+
      '<button type="button" class="linkbtn soOpen" data-soopen="'+esc(tm.id)+'" aria-expanded="'+(open?'true':'false')+'">'+esc(sa_(open ? 'bHide' : 'bShow').replace('{n}', tm.people.length))+'</button>';
    if(open){
      h+='<div class="soPeople">'+(tm.people.length ? tm.people.map(function(p){ return soPersonHtml_(p, sc); }).join('') : '<p class="hint">'+esc(sa_('bNoPeople'))+'</p>')+'</div>';
      if(tm.moments.length) h+='<div class="soMoms"><div class="soMomsT">👥 '+esc(sa_('bMoments'))+'</div>'+tm.moments.map(function(m){
        return '<div class="soMomRow" data-somom="'+esc(m.id)+'"><span><b>'+esc(m.what || sa_('mTitle'))+'</b><small>'+esc([soDayLabel_(m.date), m.where, m.byName].filter(Boolean).join(' · '))+'</small></span>'+soNumsHtml_(m.nums, 'sm nz')+
          (m.mine ? '<button type="button" class="saPrayX" data-somomx="'+esc(m.id)+'" aria-label="'+esc(sa_('mRemove'))+'">✕</button>' : '')+'</div>'; }).join('')+'</div>';
    }
    h+='</div>';
  });
  if(B.loose.length) h+='<div class="card soTeam" data-soteam="_loose"><div class="soTeamHead"><span class="soTeamName">🎓 <b>'+esc(sa_(B.teams.length ? 'bLoose' : 'segClass'))+'</b></span></div><div class="soPeople">'+B.loose.map(function(p){ return soPersonHtml_(p, sc); }).join('')+'</div></div>';
  h+='<p class="hint" style="text-align:center;margin-top:10px">'+esc(sa_('bFoot'))+'</p>';
  return '<div id="soBoard" data-soscopeon="'+esc(sc)+'">'+h+'</div>';
}
function bindSoShare_(pg){
  pg.querySelectorAll('[data-socount]').forEach(function(b){ b.onclick=function(){ gpTap(); var p=b.getAttribute('data-socount').split('|'); soTap_(p[0], Number(p[1])); }; });
  var on=function(id, f){ var b=document.getElementById(id); if(b) b.onclick=f; };
  on('soPrev', function(){ gpTap(); SO.date=soAddDays_(soDate_(), -1); render(); });
  on('soNext', function(){ gpTap(); SO.date=soAddDays_(soDate_(), 1); render(); });
  on('soBoardGo', function(){ gpTap(); SA.seg='board'; S.view='stuteam'; render(); window.scrollTo(0,0); });
  on('soMomOpen', function(){ gpTap(); if(S.stuPreview){ showMsg(t('Just a preview — nothing is saved.')); return; } var T=S.outreachTeams||[]; SO.mom={ teamId:T[0] ? T[0].id : '', what:'', where:'', date:soToday_(), nums:{} }; render(); var w=document.getElementById('soMomWhat'); if(w) w.focus(); });
  on('soMomCancel', function(){ gpTap(); SO.mom=null; render(); });
  on('soMomSave', function(){ gpTap(); soMomRead_(); var m=SO.mom; if(!m || m.busy) return;
    if(!SO_K.some(function(c){ return m.nums[c[0]]>0; })){ m.err='mNeed'; render(); return; }
    m.busy=true; m.err=''; render();
    run('stuOutMoment',[S.auth.user,S.auth.pin,{ teamId:m.teamId, what:m.what, where:m.where, date:m.date, nums:m.nums }, ''],function(d){
      if(d && d.ok){ soBoardTake_(d); SO.mom=null; SO.note='mDone'; if(typeof gpConfetti==='function') gpConfetti(); }
      else { m.busy=false; m.err=(d && d.err==='no_team') ? 'mNoTeam' : (d && d.err==='bad_date') ? 'mBadDate' : 'oTryAgain'; }
      render(); }, function(){ m.busy=false; m.err='oTryAgain'; render(); }); });
  on('soFolAdd', function(){ gpTap(); var n=document.getElementById('soFolName'), c=document.getElementById('soFolHow'), v=n ? n.value.trim().slice(0,40) : ''; if(!v){ if(n) n.focus(); return; }
    var d=saGet_(); d.follow=d.follow||[]; if(d.follow.length>=60) return; d.follow.unshift({ n:v, c:c ? c.value.trim().slice(0,60) : '', at:new Date().toISOString(), done:false }); saPut_(d); render(); });
  pg.querySelectorAll('[data-sofoldone]').forEach(function(b){ b.onclick=function(){ gpTap(); var d=saGet_(), f=(d.follow||[])[+b.getAttribute('data-sofoldone')]; if(!f) return; f.done=!f.done; saPut_(d); if(f.done && typeof gpConfetti==='function') gpConfetti(); render(); }; });
  pg.querySelectorAll('[data-sofolx]').forEach(function(b){ b.onclick=function(){ gpTap(); var d=saGet_(); (d.follow||[]).splice(+b.getAttribute('data-sofolx'),1); saPut_(d); render(); }; });
  if(Object.keys(soPend_()).length && !SO.sending){ clearTimeout(SO.tmr); SO.tmr=setTimeout(soFlush_, SO_SAVE_MS); }
}
function bindSoBoard_(){
  var bd=document.getElementById('soBoard'); if(!bd) return;
  var on=function(id, f){ var b=document.getElementById(id); if(b) b.onclick=f; };
  on('soBoardRetry', function(){ gpTap(); soBoardLoad_(true); render(); });
  on('soBoardRefresh', function(){ gpTap(); soBoardLoad_(true); });
  bd.querySelectorAll('[data-soscope]').forEach(function(b){ b.onclick=function(){ gpTap(); SO.scope=b.getAttribute('data-soscope'); render(); }; });
  bd.querySelectorAll('[data-soopen]').forEach(function(b){ b.onclick=function(){ gpTap(); var id=b.getAttribute('data-soopen'); SO.open[id]=b.getAttribute('aria-expanded')!=='true'; render(); }; });
  bd.querySelectorAll('[data-socheer]').forEach(function(b){ b.onclick=function(){ gpTap(); if(b.disabled) return; var p=b.getAttribute('data-socheer').split('|'), wasOn=b.classList.contains('on'); b.disabled=true;
    run('stuOutCheer',[S.auth.user,S.auth.pin,p[0],p[1]],function(d){ if(d && d.ok){ soBoardTake_(d); if(!wasOn) showMsg(sa_(p[1]==='pray' ? 'bPrayedMsg' : 'bCheerMsg')); } render(); }, function(){ render(); }); }; });
  bd.querySelectorAll('[data-somomx]').forEach(function(b){ b.onclick=function(){ if(!gpAsk_(sa_('mRemoveAsk'))) return;
    run('stuOutMoment',[S.auth.user,S.auth.pin,null,b.getAttribute('data-somomx')],function(d){ soBoardTake_(d); render(); }, function(){ render(); }); }; });
}


/* ==================== My two wheels of life (Dec 2026, Uriah) ====================
   "Put in the Wheel of Life … where they're able to measure … where they're strong, in the areas of their internal and external
   wheels of life, how they're doing." From his "Called" course, Day 4 (Mark 12:30): the OUTER wheel — life you can see, where a
   coach helps — and the INNER one — the heart, where a counselor or pastor helps. Nine parts each, 1 (really hard) to 10 (thriving).
   - My Home and the Team tab have one card to it (`stuWheelCardHtml_`, `#swGo`); the page is view `stuwheel` (`stuWheelHtml_`,
     `#swPage`): the form (`#swForm`: Outer | Inner `[data-swtab]`, a row a part `[data-swrow="o|faith"]` with ten taps
     `[data-swv]`, "n of 18", who may see it `[data-swshare]`, `#swSave`) and the result (`#swResult`: both wheels drawn, where I'm
     strong `#swStrong`, where to start `#swLow`, every part as a bar with the change since last time, `#swAgain`, `#swShareLine`).
   - A tap paints with no redraw; the check is sent whole (studentCall stuWheelSave); one a day, the last twelve kept.
   - Private unless the student says their leaders may see: then the DTS staff and their outreach team's leaders see the last
     check in ☰ → Outreach teams (63-dtscoach.js). Classmates and teammates never do.
   The ids are the server's (STU_WHEEL in api.js, test-compared). Words inline {en, km}; the Khmer is a draft. */
/* [id, icon, name, the question to score it by] */
var SW_OUT=[
  ['faith','🙏',{en:'Faith',km:'ជំនឿ'},{en:'How close and alive is your walk with God?',km:'តើការដើរជាមួយព្រះរបស់អ្នកជិតស្និទ្ធ និងរស់រវើកយ៉ាងណា?'}],
  ['family','🏠',{en:'Family & marriage',km:'គ្រួសារ និងអាពាហ៍ពិពាហ៍'},{en:'How are things with the people closest to you at home?',km:'តើទំនាក់ទំនងជាមួយមនុស្សជិតស្និទ្ធបំផុតនៅផ្ទះរបស់អ្នក យ៉ាងដូចម្តេចដែរ?'}],
  ['friends','🤝',{en:'Friends & community',km:'មិត្តភក្តិ និងសហគមន៍'},{en:'Do you have friends who really know you?',km:'តើអ្នកមានមិត្តភក្តិដែលស្គាល់អ្នកពិតប្រាកដទេ?'}],
  ['health','💪',{en:'Health & body',km:'សុខភាព និងរាងកាយ'},{en:'Sleep, food, exercise — how is your body doing?',km:'ការគេង អាហារ ការហាត់ប្រាណ — តើរាងកាយរបស់អ្នកយ៉ាងដូចម្តេចដែរ?'}],
  ['money','💵',{en:'Money',km:'ប្រាក់កាស'},{en:'Do you spend, save and give wisely?',km:'តើអ្នកចំណាយ សន្សំ និងថ្វាយដោយប្រាជ្ញាទេ?'}],
  ['work','💼',{en:'Work & ministry',km:'ការងារ និងការបម្រើ'},{en:'Does your work or ministry fit how God made you?',km:'តើការងារ ឬការបម្រើរបស់អ្នក សមនឹងរបៀបដែលព្រះបានបង្កើតអ្នកទេ?'}],
  ['learn','📚',{en:'Learning',km:'ការរៀនសូត្រ'},{en:'Are you growing — a skill, a language, your studies?',km:'តើអ្នកកំពុងលូតលាស់ទេ — ជំនាញ ភាសា ការសិក្សារបស់អ្នក?'}],
  ['rest','🎉',{en:'Rest & fun',km:'ការសម្រាក និងការកម្សាន្ត'},{en:'Do you rest, keep a sabbath and have fun?',km:'តើអ្នកសម្រាក រក្សាថ្ងៃឈប់សម្រាក និងមានការកម្សាន្តទេ?'}],
  ['home','🏡',{en:'My home',km:'ផ្ទះរបស់ខ្ញុំ'},{en:'Is where you live a place you can rest?',km:'តើកន្លែងដែលអ្នករស់នៅ ជាកន្លែងដែលអ្នកអាចសម្រាកបានទេ?'}]];
var SW_IN=[
  ['joy','😊',{en:'Joy',km:'អំណរ'},{en:'Is there joy in your days, even when it’s hard?',km:'តើមានអំណរក្នុងថ្ងៃរបស់អ្នកទេ ទោះបីពេលពិបាកក៏ដោយ?'}],
  ['peace','🕊️',{en:'Peace',km:'សេចក្តីសុខសាន្ត'},{en:'Is your heart mostly at peace, or anxious?',km:'តើចិត្តរបស់អ្នកភាគច្រើនមានសេចក្តីសុខសាន្ត ឬព្រួយបារម្ភ?'}],
  ['focus','🎯',{en:'Focus',km:'ផ្ដោតអារម្មណ៍'},{en:'Can you keep your mind on what matters?',km:'តើអ្នកអាចផ្តោតគំនិតលើអ្វីដែលសំខាន់បានទេ?'}],
  ['identity','💛',{en:'Identity',km:'អត្តសញ្ញាណ'},{en:'Do you know you’re God’s child, loved before you do anything?',km:'តើអ្នកដឹងថាអ្នកជាកូនរបស់ព្រះ ដែលទ្រង់ស្រឡាញ់មុនពេលអ្នកធ្វើអ្វីទាំងអស់ទេ?'}],
  ['secure','⚓',{en:'Secure attachment',km:'ការភ្ជាប់ចិត្តដែលមានសុវត្ថិភាព'},{en:'Can you trust people, and let them close?',km:'តើអ្នកអាចទុកចិត្តមនុស្ស ហើយឲ្យពួកគេនៅជិតបានទេ?'}],
  ['self','⭕',{en:'Being yourself with others',km:'នៅតែជាខ្លួនឯង ពេលនៅជាមួយអ្នកដទៃ'},{en:'Can you stay close to people and still be yourself — and say no?',km:'តើអ្នកអាចនៅជិតមនុស្ស ហើយនៅតែជាខ្លួនឯង — និងហ៊ានបដិសេធបានទេ?'}],
  ['healing','🩹',{en:'Healing',km:'ការជាសះស្បើយ'},{en:'Are old hurts healing, or still pulling you back?',km:'តើរបួសចិត្តចាស់ៗកំពុងជាសះស្បើយ ឬនៅតែទាញអ្នកថយក្រោយ?'}],
  ['forgive','🤲',{en:'Forgiveness',km:'ការអភ័យទោស'},{en:'Have you forgiven the people who hurt you — and yourself?',km:'តើអ្នកបានអភ័យទោសដល់មនុស្សដែលធ្វើឲ្យអ្នកឈឺចាប់ — និងខ្លួនឯងហើយឬនៅ?'}],
  ['hope','🌅',{en:'Hope',km:'សេចក្តីសង្ឃឹម'},{en:'Do you look ahead with hope?',km:'តើអ្នកមើលទៅអនាគតដោយសេចក្តីសង្ឃឹមទេ?'}]];
var SW_TX = {
  title:{en:'My two wheels of life',km:'កង់ជីវិតទាំងពីររបស់ខ្ញុំ'},
  sub:{en:'God wants all of you — heart, soul, mind and strength (Mark 12:30). Score each part from 1 (really hard) to 10 (thriving). Be honest: the shape matters more than the total.',km:'ព្រះចង់បានអ្នកទាំងមូល — ចិត្ត ព្រលឹង គំនិត និងកម្លាំង (ម៉ាកុស ១២:៣០)។ ដាក់ពិន្ទុផ្នែកនីមួយៗពី ១ (ពិបាកខ្លាំង) ដល់ ១០ (រីកចម្រើន)។ សូមស្មោះត្រង់៖ រូបរាងរបស់កង់សំខាន់ជាងពិន្ទុសរុប។'},
  outer:{en:'Outer wheel',km:'កង់ខាងក្រៅ'}, inner:{en:'Inner wheel',km:'កង់ខាងក្នុង'},
  outerSub:{en:'The life people can see. This is where a coach helps: a goal, practice, the next step.',km:'ជីវិតដែលអ្នកដទៃមើលឃើញ។ នេះជាកន្លែងដែលអ្នកបង្វឹកជួយ៖ គោលដៅ ការអនុវត្ត និងជំហានបន្ទាប់។'},
  innerSub:{en:'The life of your heart. This is where a counselor or pastor helps: understanding and healing what is inside.',km:'ជីវិតក្នុងចិត្តរបស់អ្នក។ នេះជាកន្លែងដែលអ្នកប្រឹក្សា ឬគ្រូគង្វាលជួយ៖ ការយល់ និងការព្យាបាលអ្វីដែលនៅខាងក្នុង។'},
  cardNew:{en:'Measure how you are doing, outside and inside — 18 quick taps.',km:'វាស់ថាអ្នកកំពុងយ៉ាងណា ទាំងខាងក្រៅ និងខាងក្នុង — ចុច ១៨ ដងយ៉ាងរហ័ស។'},
  cardHas:{en:'Outer {o} · Inner {i} · lowest: {low}',km:'ខាងក្រៅ {o} · ខាងក្នុង {i} · ទាបបំផុត៖ {low}'},
  cardDue:{en:'A month has passed — check again and see what changed.',km:'មួយខែបានកន្លងផុត — ពិនិត្យម្តងទៀត ហើយមើលថាមានអ្វីផ្លាស់ប្តូរ។'},
  back:{en:'Back',km:'ត្រឡប់'}, done:{en:'{n} of 18 scored',km:'បានដាក់ពិន្ទុ {n} ក្នុងចំណោម ១៨'},
  low1:{en:'1 = really hard',km:'១ = ពិបាកខ្លាំង'}, hi10:{en:'10 = thriving',km:'១០ = រីកចម្រើន'},
  next:{en:'Next: the inner wheel →',km:'បន្ទាប់៖ កង់ខាងក្នុង →'},
  who:{en:'Who can see your wheels?',km:'តើនរណាអាចមើលកង់របស់អ្នក?'},
  whoMe:{en:'🔒 Only me',km:'🔒 តែខ្ញុំប៉ុណ្ណោះ'}, whoLead:{en:'🤝 My leaders too',km:'🤝 អ្នកដឹកនាំរបស់ខ្ញុំផង'},
  whoHint:{en:'“My leaders” are the DTS staff and your outreach team’s leaders, so they can walk with you. Your classmates and your team never see it. You can change this any time.',km:'«អ្នកដឹកនាំរបស់ខ្ញុំ» គឺបុគ្គលិក DTS និងអ្នកដឹកនាំក្រុមចេញផ្សាយរបស់អ្នក ដើម្បីឲ្យពួកគេដើរជាមួយអ្នក។ មិត្តរួមថ្នាក់ និងក្រុមរបស់អ្នកមិនដែលឃើញវាទេ។ អ្នកអាចប្តូរវាបានគ្រប់ពេល។'},
  save:{en:'Save my wheels',km:'រក្សាទុកកង់របស់ខ្ញុំ'}, saving:{en:'Saving…',km:'កំពុងរក្សាទុក…'}, cancel:{en:'Cancel',km:'បោះបង់'},
  needAll:{en:'{n} still to score — they are outlined.',km:'នៅសល់ {n} ដែលត្រូវដាក់ពិន្ទុ — វាត្រូវបានគូសបញ្ជាក់។'},
  needShare:{en:'Choose who can see your wheels first.',km:'សូមជ្រើសរើសជាមុនថានរណាអាចមើលកង់របស់អ្នក។'},
  saved:{en:'Saved. Start with your lowest part.',km:'បានរក្សាទុក។ ចាប់ផ្តើមពីផ្នែកទាបបំផុតរបស់អ្នក។'},
  fail:{en:'Could not save. Try again in a moment.',km:'មិនអាចរក្សាទុកបាន។ សូមសាកម្តងទៀតបន្តិចក្រោយ។'},
  strong:{en:'💪 Where you are strong',km:'💪 កន្លែងដែលអ្នកខ្លាំង'}, strongSub:{en:'Thank God for these — and use them to help someone else.',km:'សូមអរព្រះគុណព្រះសម្រាប់ចំណុចទាំងនេះ — ហើយប្រើវាដើម្បីជួយអ្នកដទៃ។'},
  low:{en:'🌱 Start with your lowest',km:'🌱 ចាប់ផ្តើមពីផ្នែកទាបបំផុត'}, lowSub:{en:'A wheel rolls badly where it is flat. Pick one of these, pray about it, and talk with someone this week.',km:'កង់វិលមិនល្អនៅកន្លែងដែលវាសំប៉ែត។ ជ្រើសរើសមួយក្នុងចំណោមនេះ អធិស្ឋានអំពីវា ហើយនិយាយជាមួយនរណាម្នាក់ក្នុងសប្តាហ៍នេះ។'},
  tipO:{en:'Outer: ask your mentor or leader to help you set one small goal.',km:'ខាងក្រៅ៖ សុំឲ្យអ្នកណែនាំ ឬអ្នកដឹកនាំជួយអ្នកកំណត់គោលដៅតូចមួយ។'},
  tipI:{en:'Inner: this needs a safe person, not a plan. Talk with your mentor, a leader or a counselor.',km:'ខាងក្នុង៖ នេះត្រូវការមនុស្សដែលអ្នកទុកចិត្ត មិនមែនផែនការទេ។ សូមនិយាយជាមួយអ្នកណែនាំ អ្នកដឹកនាំ ឬអ្នកប្រឹក្សា។'},
  all:{en:'Every part',km:'គ្រប់ផ្នែក'}, avg:{en:'average {n}',km:'មធ្យម {n}'},
  again:{en:'Check again',km:'ពិនិត្យម្តងទៀត'}, checked:{en:'Checked {d} · {n} checks so far. Once a month is a good rhythm.',km:'បានពិនិត្យ {d} · {n} ដងមកហើយ។ ម្តងក្នុងមួយខែជាចង្វាក់ល្អ។'},
  checked1:{en:'Checked {d}. Once a month is a good rhythm.',km:'បានពិនិត្យ {d}។ ម្តងក្នុងមួយខែជាចង្វាក់ល្អ។'},
  line:{en:'The line is last time.',km:'បន្ទាត់គឺលើកមុន។'},
  seeLead:{en:'🤝 Your leaders can see your wheels.',km:'🤝 អ្នកដឹកនាំរបស់អ្នកអាចមើលកង់របស់អ្នក។'}, seeMe:{en:'🔒 Only you can see your wheels.',km:'🔒 មានតែអ្នកប៉ុណ្ណោះដែលអាចមើលកង់របស់អ្នក។'},
  makeMe:{en:'Make it only me',km:'ឲ្យតែខ្ញុំមើល'}, makeLead:{en:'Let my leaders see',km:'ឲ្យអ្នកដឹកនាំរបស់ខ្ញុំមើល'},
  hidden:{en:'This student keeps their wheels of life private.',km:'សិស្សនេះរក្សាកង់ជីវិតរបស់ពួកគេជាឯកជន។'}
};
function sw_(k, v){ var x=SW_TX[k]||{}, s=(typeof LANG!=='undefined' && LANG==='km' && x.km) ? x.km : (x.en||k); if(v) Object.keys(v).forEach(function(n){ s=s.split('{'+n+'}').join(v[n]); }); return s; }
function swLx_(o){ return (typeof LANG!=='undefined' && LANG==='km' && o.km) ? o.km : o.en; }
var SW={ tab:'o', form:null, busy:false, miss:false };
function swData_(){ var w=S.stuWheel; return w && typeof w==='object' ? w : { checks:[], share:null }; }
function swLast_(){ var c=swData_().checks||[]; return c[c.length-1]||null; }
function swPrev_(){ var c=swData_().checks||[]; return c.length>1 ? c[c.length-2] : null; }
function swList_(w){ return w==='o' ? SW_OUT : SW_IN; }
function swSpoke_(w, id){ return swList_(w).filter(function(s){ return s[0]===id; })[0] || null; }
function swAvg_(side){ var v=Object.keys(side||{}).map(function(k){ return side[k]; }); if(!v.length) return 0; return Math.round(v.reduce(function(a,b){ return a+b; },0)/v.length*10)/10; }
/* every part of a check, lowest first (the outer wheel first on a tie) — also used by the coach view */
function swRank_(c){ var out=[]; if(!c) return out;
  ['o','i'].forEach(function(w){ swList_(w).forEach(function(s, n){ var v=(c[w]||{})[s[0]]; if(v) out.push({ w:w, id:s[0], v:v, n:(w==='o'?0:20)+n }); }); });
  return out.sort(function(a,b){ return a.v-b.v || a.n-b.n; }); }
function swName_(r){ var s=swSpoke_(r.w, r.id); return s ? s[1]+' '+swLx_(s[2]) : r.id; }
function swTone_(v){ return v>=8 ? 'hi' : v>=5 ? 'mid' : 'lo'; }
function swDay_(iso){ return typeof shortDay_==='function' ? shortDay_(new Date(iso+'T00:00:00')) : iso; }
/* a wheel drawn: nine spokes, the scores now (filled) and last time (a line) */
function swSvg_(w, now, before){
  var L=swList_(w), R=104, cx=150, cy=150, n=L.length, pt=function(i, v){ var a=-Math.PI/2+i*2*Math.PI/n, r=R*v/10; return [cx+r*Math.cos(a), cy+r*Math.sin(a)]; };
  var poly=function(vals){ return L.map(function(s, i){ return pt(i, Math.max(0.4, vals[s[0]]||0)).map(function(x){ return x.toFixed(1); }).join(','); }).join(' '); };
  var h='<svg class="swSvg" viewBox="0 0 300 300" role="img" aria-label="'+esc(sw_(w==='o'?'outer':'inner'))+'">';
  [2.5,5,7.5,10].forEach(function(v){ h+='<circle cx="'+cx+'" cy="'+cy+'" r="'+(R*v/10)+'" class="swRing"/>'; });
  L.forEach(function(s, i){ var p=pt(i,10), q=pt(i,12.2); h+='<line x1="'+cx+'" y1="'+cy+'" x2="'+p[0].toFixed(1)+'" y2="'+p[1].toFixed(1)+'" class="swSpokeLn"/><text x="'+q[0].toFixed(1)+'" y="'+(q[1]+7).toFixed(1)+'" text-anchor="middle" class="swIc">'+s[1]+'</text>'; });
  if(before && Object.keys(before).length) h+='<polygon points="'+poly(before)+'" class="swBefore"/>';
  if(now && Object.keys(now).length) h+='<polygon points="'+poly(now)+'" class="swNow"/>';
  return h+'</svg>';
}
function swBarsHtml_(w, c, was){
  var side=(c && c[w])||{}, old=(was && was[w])||{};
  return swList_(w).slice().sort(function(a,b){ return (side[a[0]]||0)-(side[b[0]]||0); }).map(function(s){ var v=side[s[0]]||0, d=old[s[0]] ? v-old[s[0]] : 0;
    return '<div class="swBar" data-swbar="'+w+'|'+s[0]+'"><span class="swBarName">'+s[1]+' '+esc(swLx_(s[2]))+'</span><span class="swTrack"><i class="'+swTone_(v)+'" style="width:'+(v*10)+'%"></i></span><b>'+v+'</b>'+
      '<span class="swD'+(d>0?' up':d<0?' down':'')+'">'+(d>0 ? '▲'+d : d<0 ? '▼'+(-d) : '')+'</span></div>'; }).join('');
}
function swDue_(){ var c=swLast_(); if(!c) return false; var t0=new Date(c.d+'T00:00:00').getTime(); return (Date.now()-t0) > 30*86400000; }
/* the one card on My Home and on the Team tab */
function stuWheelCardHtml_(){
  if(typeof sOn_==='function' && !sOn_('wheel')) return '';
  var W=swData_(), c=swLast_(), sub;
  if(W.hidden) sub=sw_('hidden');
  else if(!c) sub=sw_('cardNew');
  else if(swDue_()) sub=sw_('cardDue');
  else { var r=swRank_(c)[0]; sub=sw_('cardHas',{ o:swAvg_(c.o), i:swAvg_(c.i), low:r ? swName_(r)+' '+r.v : '' }); }
  return '<button type="button" class="card saHomeGo swGo" id="swGo" data-tab="stuwheel"><span class="saToolIc">🎡</span><span><b>'+esc(sw_('title'))+'</b><small>'+esc(sub)+'</small></span><span class="signDueGo">→</span></button>';
}
function swFormStart_(){ var c=swLast_(), W=swData_(); SW.form={ o:Object.assign({}, c ? c.o : {}), i:Object.assign({}, c ? c.i : {}), share:W.share, fresh:{} }; SW.tab='o'; SW.miss=false;
  /* a new check starts empty to look at, with last time's score marked faintly, so each part is scored afresh */
  SW.form.was={ o:SW.form.o, i:SW.form.i }; SW.form.o={}; SW.form.i={}; }
function swCount_(){ var f=SW.form||{ o:{}, i:{} }; return Object.keys(f.o).length+Object.keys(f.i).length; }
function swFormHtml_(){
  var f=SW.form, w=SW.tab, L=swList_(w), vals=f[w], was=(f.was||{})[w]||{};
  var h='<div id="swForm"><div class="ctSeg saSeg swSeg"><button type="button" class="ctTab'+(w==='o'?' on':'')+'" data-swtab="o">'+esc(sw_('outer'))+' <small data-swn="o">'+Object.keys(f.o).length+'/9</small></button>'+
    '<button type="button" class="ctTab'+(w==='i'?' on':'')+'" data-swtab="i">'+esc(sw_('inner'))+' <small data-swn="i">'+Object.keys(f.i).length+'/9</small></button></div>'+
    '<p class="sub" style="margin:10px 0 6px">'+esc(sw_(w==='o'?'outerSub':'innerSub'))+'</p><div class="swKey"><span>'+esc(sw_('low1'))+'</span><span>'+esc(sw_('hi10'))+'</span></div>';
  h+=L.map(function(s){ var v=vals[s[0]]||0, miss=SW.miss && !v;
    var btns=''; for(var n=1;n<=10;n++) btns+='<button type="button" class="swB'+(v===n?' on':'')+(was[s[0]]===n && !v?' was':'')+'" data-swv="'+n+'" aria-pressed="'+(v===n)+'">'+n+'</button>';
    return '<div class="card swRow'+(miss?' swMissing':'')+'" data-swrow="'+w+'|'+s[0]+'"><b>'+s[1]+' '+esc(swLx_(s[2]))+'</b><div class="pmeta">'+esc(swLx_(s[3]))+'</div><div class="swBtns" role="group" aria-label="'+esc(swLx_(s[2]))+'">'+btns+'</div></div>'; }).join('');
  if(w==='o') h+='<button class="btn" id="swNext" type="button">'+esc(sw_('next'))+'</button>';
  else {
    h+='<div class="card swWho" id="swWho"><b>'+esc(sw_('who'))+'</b><div class="swWhoBtns"><button type="button" class="btn ghost'+(f.share===false?' on':'')+'" data-swshare="0" aria-pressed="'+(f.share===false)+'">'+esc(sw_('whoMe'))+'</button>'+
      '<button type="button" class="btn ghost'+(f.share===true?' on':'')+'" data-swshare="1" aria-pressed="'+(f.share===true)+'">'+esc(sw_('whoLead'))+'</button></div><p class="hint" style="margin:8px 0 0">'+esc(sw_('whoHint'))+'</p></div>'+
      '<button class="btn" id="swSave" type="button"'+(SW.busy?' disabled':'')+'>'+esc(SW.busy ? sw_('saving') : sw_('save'))+'</button>';
  }
  h+='<p class="hint" id="swProg" style="text-align:center">'+esc(sw_('done',{n:swCount_()}))+'</p><p class="hint swErr" id="swErr" role="status"></p>';
  if(swLast_()) h+='<button class="btn ghost small" id="swCancel" type="button">'+esc(sw_('cancel'))+'</button>';
  return h+'</div>';
}
function swResultHtml_(){
  var W=swData_(), c=swLast_(), was=swPrev_(), R=swRank_(c), low=R.slice(0,3), strong=R.slice().reverse().slice(0,3);
  var item=function(r){ var o=was && (was[r.w]||{})[r.id], d=o ? r.v-o : 0;
    return '<div class="swItem '+swTone_(r.v)+'" data-switem="'+r.w+'|'+r.id+'"><span>'+esc(swName_(r))+' <small>'+esc(sw_(r.w==='o'?'outer':'inner'))+'</small></span><b>'+r.v+'<small>/10</small></b>'+(d ? '<span class="swD '+(d>0?'up':'down')+'">'+(d>0?'▲'+d:'▼'+(-d))+'</span>' : '')+'</div>'; };
  var h='<div id="swResult"><div class="swWheels">'+['o','i'].map(function(w){ return '<div class="card swWheel" data-swwheel="'+w+'"><b>'+esc(sw_(w==='o'?'outer':'inner'))+'</b><div class="pmeta">'+esc(sw_('avg',{n:swAvg_(c[w])}))+'</div>'+swSvg_(w, c[w], was ? was[w] : null)+'</div>'; }).join('')+'</div>'+
    (was ? '<p class="hint" style="text-align:center;margin-top:-4px">'+esc(sw_('line'))+'</p>' : '');
  h+='<div class="card" id="swLow"><b>'+esc(sw_('low'))+'</b><p class="pmeta" style="margin:2px 0 8px">'+esc(sw_('lowSub'))+'</p>'+low.map(item).join('')+
    (low.some(function(r){ return r.w==='o'; }) ? '<p class="hint" style="margin:8px 0 0">'+esc(sw_('tipO'))+'</p>' : '')+
    (low.some(function(r){ return r.w==='i'; }) ? '<p class="hint" style="margin:6px 0 0">'+esc(sw_('tipI'))+'</p>' : '')+'</div>';
  h+='<div class="card" id="swStrong"><b>'+esc(sw_('strong'))+'</b><p class="pmeta" style="margin:2px 0 8px">'+esc(sw_('strongSub'))+'</p>'+strong.map(item).join('')+'</div>';
  h+='<details class="card swAll" id="swAll"><summary><b>'+esc(sw_('all'))+'</b></summary><div class="dtcSec">'+esc(sw_('outer'))+'</div>'+swBarsHtml_('o', c, was)+'<div class="dtcSec">'+esc(sw_('inner'))+'</div>'+swBarsHtml_('i', c, was)+'</details>';
  h+='<div class="card swShareLine" id="swShareLine"><span>'+esc(sw_(W.share===true ? 'seeLead' : 'seeMe'))+'</span><button class="btn ghost small" type="button" id="swShareFlip" data-swflip="'+(W.share===true?'0':'1')+'">'+esc(sw_(W.share===true ? 'makeMe' : 'makeLead'))+'</button></div>';
  h+='<button class="btn" id="swAgain" type="button">'+esc(sw_('again'))+'</button><p class="hint" style="text-align:center">'+esc(sw_((W.checks||[]).length>1 ? 'checked' : 'checked1',{ d:swDay_(c.d), n:(W.checks||[]).length }))+'</p>';
  return h+'</div>';
}
function stuWheelHtml_(){
  var W=swData_(), h='<button class="btn ghost small" data-tab="stuteam" style="margin:0 0 8px">← '+esc(sw_('back'))+'</button><h2>🎡 '+esc(sw_('title'))+'</h2><p class="sub" style="margin:-4px 0 10px">'+esc(sw_('sub'))+'</p>';
  if(W.hidden) return '<div id="swPage">'+h+'<div class="card"><p class="sub" style="margin:0" id="swHidden">'+esc(sw_('hidden'))+'</p></div></div>';
  if(!swLast_() && !SW.form) swFormStart_();
  return '<div id="swPage">'+h+(SW.form ? swFormHtml_() : swResultHtml_())+'</div>';
}
function swSend_(payload, onOk){
  if(S.stuPreview){ showMsg(t('Just a preview — nothing is saved.')); return; }
  if(SW.busy) return; SW.busy=true;
  var fail=function(k){ SW.busy=false; render(); var e=document.getElementById('swErr'); if(e) e.textContent=sw_(k||'fail'); else showMsg(sw_(k||'fail')); };
  run('stuWheelSave',[S.auth.user, S.auth.pin, payload], function(d){ if(d && d.ok && d.wheel){ SW.busy=false; S.stuWheel=d.wheel; onOk(); } else fail(d && d.err==='need_share' ? 'needShare' : 'fail'); }, function(){ fail('fail'); });
}
function bindStuWheel_(){
  var pg=document.getElementById('swPage'); if(!pg) return;
  var err=function(s){ var e=document.getElementById('swErr'); if(e) e.textContent=s||''; };
  pg.querySelectorAll('[data-swtab]').forEach(function(b){ b.onclick=function(){ gpTap(); SW.tab=b.getAttribute('data-swtab'); render(); window.scrollTo(0,0); }; });
  pg.querySelectorAll('[data-swrow]').forEach(function(row){ var k=row.getAttribute('data-swrow').split('|');
    row.querySelectorAll('[data-swv]').forEach(function(b){ b.onclick=function(){ gpTap(); var v=+b.getAttribute('data-swv'); SW.form[k[0]][k[1]]=v;
      /* painted in place: a redraw would move the page under the finger */
      row.querySelectorAll('[data-swv]').forEach(function(x){ var on=x===b; x.classList.toggle('on', on); x.classList.remove('was'); x.setAttribute('aria-pressed', String(on)); });
      row.classList.remove('swMissing');
      var n=pg.querySelector('[data-swn="'+k[0]+'"]'); if(n) n.textContent=Object.keys(SW.form[k[0]]).length+'/9';
      var p=document.getElementById('swProg'); if(p) p.textContent=sw_('done',{n:swCount_()}); err(''); }; }); });
  var nx=document.getElementById('swNext'); if(nx) nx.onclick=function(){ gpTap(); SW.tab='i'; render(); window.scrollTo(0,0); };
  pg.querySelectorAll('[data-swshare]').forEach(function(b){ b.onclick=function(){ gpTap(); SW.form.share=b.getAttribute('data-swshare')==='1';
    pg.querySelectorAll('[data-swshare]').forEach(function(x){ var on=x===b; x.classList.toggle('on', on); x.setAttribute('aria-pressed', String(on)); }); err(''); }; });
  var sv=document.getElementById('swSave'); if(sv) sv.onclick=function(){ gpTap(); var f=SW.form, left=18-swCount_();
    if(left>0){ SW.miss=true; if(Object.keys(f.o).length<9) SW.tab='o'; render(); err(sw_('needAll',{n:left})); var m=document.querySelector('.swMissing'); if(m && m.scrollIntoView) m.scrollIntoView({ block:'center' }); return; }
    if(f.share!==true && f.share!==false){ err(sw_('needShare')); var w=document.getElementById('swWho'); if(w){ w.classList.add('swMissing'); if(w.scrollIntoView) w.scrollIntoView({ block:'center' }); } return; }
    swSend_({ o:f.o, i:f.i, share:f.share }, function(){ SW.form=null; render(); window.scrollTo(0,0); showMsg(sw_('saved')); if(typeof gpConfetti==='function') gpConfetti(); }); };
  var cn=document.getElementById('swCancel'); if(cn) cn.onclick=function(){ gpTap(); SW.form=null; render(); window.scrollTo(0,0); };
  var ag=document.getElementById('swAgain'); if(ag) ag.onclick=function(){ gpTap(); swFormStart_(); render(); window.scrollTo(0,0); };
  var fl=document.getElementById('swShareFlip'); if(fl) fl.onclick=function(){ gpTap(); swSend_({ share:fl.getAttribute('data-swflip')==='1' }, function(){ render(); }); };
}
