/* ==================== GP Media's page: Dashboard, Posts, Gear (Dec 2026, Uriah: "Improve the media ministry page work hard and long") ====================
   Plain script, one global scope. Server: api.js "GP Media: its Dashboard and its Plan" (getMedia, mediaRefresh, mediaSave, mediaStory, mediaCaption).
   - **Dashboard** (`mdHtml_`, tab `mediadash`, the first): every Facebook page and Instagram of the base, or one of them (`[data-md="page|id"]`),
     over 7 · 28 · 90 days, top to bottom: how many follow us; four tiles (views, new followers, interactions, posts, each against the days
     before) — the tile picked is what the chart under them draws; **What to do next** (mdTips_: a page gone quiet, the kind, day and hour
     that do best); the best posts as pictures; what kind works; where followers live.
   - **Posts** (`mdPlanHtml_`, tab `mediaplan`): what is mine to do, the week day by day against the goal of posts a week, stories and filming
     asked for by other ministries, ideas, what is coming up at the base; one sheet for a post or a filming day (`mdSheetHtml_`): who, for
     which pages, its caption (✨ Khmer and English from Claude), and once it is up, which post it became — so its results show on the plan.
   - **Gear** (`mdKitHtml_`, tab `mediakit`): who has which camera, our links, and the words we use again and again.
   - **Tell GP Media a story** / ask them to film (`mdStoryOpen_`): ☰ → Operations, for every staff member.
   "Better" is always against that page's own usual post (the median), so a big page never drowns a small one, and nothing is said from
   fewer than MD_MIN posts. Words {en, km} in MD_TX; the Khmer is a draft. One listener on the document: data-md="op|…". */
var MD_FRESH_MS=3*60000;   // the team works on it together: what is on the phone is asked for again after three minutes, never while a sheet is open
var MD_MIN=4, MD_DAYS=[7,28,90];
var MD_TX={
  dash:{en:'Dashboard',km:'ផ្ទាំងគ្រប់គ្រង'}, plan:{en:'Posts',km:'ការបង្ហោះ'}, kit:{en:'Gear',km:'កាមេរ៉ា'}, all:{en:'All',km:'ទាំងអស់'}, loading:{en:'Loading…',km:'កំពុងផ្ទុក…'}, again:{en:'Try again',km:'ព្យាយាមម្តងទៀត'}, noload:{en:'Could not load this.',km:'មិនអាចផ្ទុកបានទេ។'}, failed:{en:'Could not save. Try again.',km:'មិនអាចរក្សាទុកទេ។ ព្យាយាមម្តងទៀត។'}, saved:{en:'Saved',km:'បានរក្សាទុក'},
  notSet:{en:'Our Facebook pages aren’t connected yet. See Our tools → Our socials.',km:'ទំព័រ Facebook មិនទាន់ភ្ជាប់ទេ។ មើល ឧបករណ៍របស់យើង → បណ្តាញសង្គមរបស់យើង។'}, first:{en:'The pages are connected. Tap below to read them for the first time.',km:'ទំព័រភ្ជាប់ហើយ។ ចុចខាងក្រោមដើម្បីអានលើកដំបូង។'}, read:{en:'Read our pages now',km:'អានទំព័ររបស់យើងឥឡូវ'}, reading:{en:'Reading our pages…',km:'កំពុងអានទំព័រ…'}, fbErr:{en:'Facebook said no. Here is what we had before.',km:'Facebook បដិសេធ។ នេះជាអ្វីដែលមានពីមុន។'},
  followers:{en:'followers',km:'អ្នកតាមដាន'}, allPages:{en:'All our pages',km:'ទំព័រទាំងអស់'}, d7:{en:'7 days',km:'៧ ថ្ងៃ'}, d28:{en:'28 days',km:'២៨ ថ្ងៃ'}, d90:{en:'90 days',km:'៩០ ថ្ងៃ'}, views:{en:'Views',km:'ការមើល'}, gained:{en:'New followers',km:'អ្នកតាមដានថ្មី'}, inter:{en:'Interactions',km:'អន្តរកម្ម'}, posts:{en:'Posts',km:'ការបង្ហោះ'}, vs:{en:'on the {n} days before',km:'ធៀបនឹង {n} ថ្ងៃមុន'}, updated:{en:'Read {when}',km:'អាន {when}'}, refresh:{en:'Read again',km:'អានម្តងទៀត'},
  perDay:{en:'a day',km:'ក្នុងមួយថ្ងៃ'}, perWeek:{en:'a week',km:'ក្នុងមួយសប្តាហ៍'}, usual:{en:'usual',km:'ធម្មតា'}, weekOf:{en:'Week of {d}',km:'សប្តាហ៍ {d}'}, table:{en:'See the numbers',km:'មើលលេខ'}, day:{en:'Day',km:'ថ្ងៃ'}, igOnly:{en:'Instagram doesn’t give daily figures to this key yet. Its posts, likes and comments are below.',km:'Instagram មិនទាន់ផ្តល់លេខប្រចាំថ្ងៃទេ។ ការបង្ហោះ ការចូលចិត្ត និងមតិនៅខាងក្រោម។'},
  next:{en:'What to do next',km:'អ្វីត្រូវធ្វើបន្ទាប់'}, tQuiet:{en:'{name} has been quiet for {n} days.',km:'{name} ស្ងាត់អស់ {n} ថ្ងៃហើយ។'}, tNone:{en:'{name} has posted nothing in five months.',km:'{name} មិនបានបង្ហោះអ្វីប្រាំខែហើយ។'}, tPlan:{en:'Plan a post',km:'រៀបផែនការបង្ហោះ'}, tKind:{en:'{kind} do best: {x}× our usual post.',km:'{kind} បានល្អបំផុត៖ {x}× នៃការបង្ហោះធម្មតា។'}, tKindLow:{en:'{kind} do least: {x}×.',km:'{kind} បានតិចបំផុត៖ {x}×។'}, tWhen:{en:'Best time to post: {day}, {hour}.',km:'ពេលល្អបំផុតដើម្បីបង្ហោះ៖ {day} {hour}។'}, tHour:{en:'Posts between {hour} do best: {x}× our usual.',km:'ការបង្ហោះ {hour} បានល្អបំផុត៖ {x}× នៃធម្មតា។'}, tDay:{en:'{day} is our best day: {x}× our usual.',km:'{day} ជាថ្ងៃល្អបំផុត៖ {x}× នៃធម្មតា។'}, tSlow:{en:'We posted {a} times in the last four weeks, {b} in the four before.',km:'យើងបង្ហោះ {a} ដងក្នុងបួនសប្តាហ៍ចុងក្រោយ {b} ដងមុននោះ។'}, tUp:{en:'We posted more: {a} times in four weeks, up from {b}. Keep going!',km:'យើងបង្ហោះច្រើនជាងមុន៖ {a} ដងក្នុងបួនសប្តាហ៍ ពី {b}។ បន្តទៅ!'}, tHit:{en:'“{t}” was seen {x}× our usual. Make another like it.',km:'«{t}» ត្រូវបានមើល {x}× នៃធម្មតា។ ធ្វើមួយទៀតដូចវា។'}, tFew:{en:'Once there are a few more posts, this will say what works best.',km:'ពេលមានការបង្ហោះច្រើនជាងនេះ វានឹងប្រាប់អ្វីដែលបានល្អ។'}, from:{en:'From {n} posts in the last five months.',km:'ពី {n} ការបង្ហោះក្នុងប្រាំខែចុងក្រោយ។'},
  kinds:{en:'What kind works',km:'ប្រភេទណាបានល្អ'}, kindsSub:{en:'Against our usual post (1×)',km:'ធៀបនឹងការបង្ហោះធម្មតា (១×)'}, k_reel:{en:'Reels and videos',km:'វីដេអូ'}, k_photo:{en:'Single photos',km:'រូបថតមួយ'}, k_album:{en:'Photo albums',km:'អាល់ប៊ុមរូប'}, k_story:{en:'Stories',km:'Story'}, k_live:{en:'Live',km:'ផ្សាយផ្ទាល់'}, k_text:{en:'Words and links',km:'អត្ថបទ និងតំណ'}, s_reel:{en:'Reel',km:'វីដេអូ'}, s_photo:{en:'Photo',km:'រូបថត'}, s_album:{en:'Album',km:'អាល់ប៊ុម'}, s_story:{en:'Story',km:'Story'}, s_live:{en:'Live',km:'ផ្ទាល់'}, s_text:{en:'Words',km:'អត្ថបទ'}, nPosts:{en:'{n} posts',km:'{n} ការបង្ហោះ'},
  best:{en:'Best posts',km:'ការបង្ហោះល្អបំផុត'}, o_best:{en:'Did best',km:'បានល្អបំផុត'}, o_share:{en:'Most shared',km:'ចែករំលែកច្រើន'}, o_new:{en:'Newest',km:'ថ្មីបំផុត'}, more:{en:'Show more',km:'បង្ហាញបន្ថែម'}, see:{en:'See it',km:'មើលវា'}, another:{en:'Make one like it',km:'ធ្វើមួយដូចវា'}, times:{en:'{x}× usual',km:'{x}× ធម្មតា'}, noPosts:{en:'No posts in these days.',km:'គ្មានការបង្ហោះក្នុងថ្ងៃទាំងនេះ។'}, noText:{en:'(no words)',km:'(គ្មានអក្សរ)'},
  where:{en:'Where our followers live',km:'អ្នកតាមដានរបស់យើងរស់នៅឯណា'}, other:{en:'Everywhere else',km:'កន្លែងផ្សេង'}, lastPost:{en:'last post {n} days ago',km:'បង្ហោះចុងក្រោយ {n} ថ្ងៃមុន'}, today:{en:'posted today',km:'បង្ហោះថ្ងៃនេះ'}, yest:{en:'posted yesterday',km:'បង្ហោះម្សិលមិញ'}, never:{en:'no posts lately',km:'គ្មានការបង្ហោះថ្មីៗ'}, copy:{en:'Copy a summary',km:'ចម្លងសេចក្តីសង្ខេប'}, copied:{en:'Copied. Paste it to your leaders or supporters.',km:'បានចម្លង។ បិទភ្ជាប់ទៅអ្នកដឹកនាំ ឬអ្នកគាំទ្រ។'},
  scLast:{en:'last week',km:'សប្តាហ៍មុន'}, scHit:{en:'{d} of {n} goals reached',km:'ដល់គោលដៅ {d} ក្នុង {n}'}, scSet:{en:'These numbers fill in your Scorecard by themselves, every week. Set a goal or two and see here if you reach them.',km:'លេខទាំងនេះបំពេញតារាងពិន្ទុដោយខ្លួនឯងរៀងរាល់សប្តាហ៍។ ដាក់គោលដៅមួយឬពីរ ហើយមើលនៅទីនេះថាដល់ឬអត់។'}, scAuto:{en:'These numbers fill in our Scorecard by themselves, every week.',km:'លេខទាំងនេះបំពេញតារាងពិន្ទុរបស់យើងដោយខ្លួនឯងរៀងរាល់សប្តាហ៍។'}, scOpen:{en:'See our Scorecard',km:'មើលតារាងពិន្ទុ'}, scGoals:{en:'Set our goals',km:'ដាក់គោលដៅ'},
  look_week:{en:'Week',km:'សប្តាហ៍'}, look_month:{en:'Month',km:'ខែ'}, nothing:{en:'Nothing planned.',km:'មិនទាន់មានអ្វីទេ។'}, days:{en:'Days worth a post',km:'ថ្ងៃគួរបង្ហោះ'}, daysSub:{en:'Plan these a week ahead.',km:'រៀបផែនការមុនមួយសប្តាហ៍។'}, planned:{en:'Planned',km:'បានគ្រោង'},
  picBtn:{en:'Picture to share',km:'រូបភាពចែករំលែក'}, picBusy:{en:'Making it…',km:'កំពុងធ្វើ…'}, picShare:{en:'Share or save',km:'ចែករំលែក ឬរក្សាទុក'}, picLast:{en:'the last {n} days',km:'{n} ថ្ងៃចុងក្រោយ'}, picNo:{en:'Could not make the picture.',km:'មិនអាចធ្វើរូបភាពទេ។'}, picThanks:{en:'Thank you for watching, sharing and praying.',km:'អរគុណដែលបានមើល ចែករំលែក និងអធិស្ឋាន។'},
  b_post:{en:'You planned to post “{t}” {d}',km:'អ្នកគ្រោងបង្ហោះ «{t}» {d}'}, b_film:{en:'You are filming “{t}” {d}',km:'អ្នកថត «{t}» {d}'}, b_late:{en:'“{t}” isn’t posted yet',km:'«{t}» មិនទាន់បង្ហោះទេ'}, b_gear:{en:'Please bring back {t}. GP Media needs it.',km:'សូមយក {t} មកវិញ។ GP Media ត្រូវការវា។'}, b_asks:{en:'{n} waiting for GP Media: stories and filming',km:'{n} រង់ចាំ GP Media៖ រឿង និងការថត'}, open:{en:'Open',km:'បើក'}, tod:{en:'today',km:'ថ្ងៃនេះ'}, tom:{en:'tomorrow',km:'ថ្ងៃស្អែក'},
  old:{en:'Facebook hasn’t answered since {when}, so these numbers are old. Tap “Read again” at the bottom; if it still won’t, tell an admin the Facebook key needs renewing.',km:'Facebook មិនឆ្លើយតាំងពី {when} ដូច្នេះលេខទាំងនេះចាស់។ ចុច «អានម្តងទៀត» នៅខាងក្រោម។ បើនៅតែមិនបាន សូមប្រាប់អ្នកគ្រប់គ្រងថាត្រូវបន្តសោ Facebook។'},
  h_how:{en:'How we are doing',km:'យើងកំពុងធ្វើយ៉ាងណា'}, pick:{en:'Tap a number to see it day by day',km:'ចុចលេខមួយដើម្បីមើលម្តងមួយថ្ងៃ'}, newOnes:{en:'{n} new in {d} days',km:'ថ្មី {n} ក្នុង {d} ថ្ងៃ'}, lessOnes:{en:'{n} fewer in {d} days',km:'តិចជាង {n} ក្នុង {d} ថ្ងៃ'}, noDaily:{en:'no daily figures',km:'គ្មានលេខប្រចាំថ្ងៃ'},
  mine:{en:'Yours to do',km:'កិច្ចការរបស់អ្នក'}, asks:{en:'Sent to us',km:'ផ្ញើមកយើង'}, asksSub:{en:'Stories and filming other ministries asked for. Tap one to take it on; they hear when you do.',km:'រឿង និងការថតដែលផ្នែកផ្សេងស្នើ។ ចុចមួយដើម្បីទទួល ពួកគេនឹងដឹង។'}, s_shoot:{en:'Filming',km:'ការថត'}, newShoot:{en:'Filming day',km:'ថ្ងៃថត'}, f_place:{en:'Where?',km:'នៅឯណា?'}, f_crew:{en:'Who is on the crew?',km:'អ្នកណានៅក្នុងក្រុមថត?'}, noCrew:{en:'needs a crew',km:'ត្រូវការក្រុម'}, st_done:{en:'Filmed',km:'ថតរួច'}, st_plan:{en:'Planned',km:'បានគ្រោង'}, useWords:{en:'Add our saved words',km:'បន្ថែមពាក្យដែលបានរក្សាទុក'},
  gear:{en:'Who has what',km:'អ្នកណាមានអ្វី'}, gearSub:{en:'Take something? Tap it, so nobody goes looking.',km:'យកអ្វីមួយ? ចុចវា ដើម្បីកុំឲ្យគេរក។'}, gearNo:{en:'List the cameras, microphones, tripods and lights here, once.',km:'សរសេរកាមេរ៉ា មីក្រូ ជើងទ្រ និងភ្លើងនៅទីនេះម្តង។'}, onShelf:{en:'On the shelf',km:'នៅលើធ្នើ'}, broken:{en:'Needs fixing',km:'ត្រូវជួសជុល'}, take:{en:'Take it',km:'យកវា'}, back:{en:'It is back',km:'យកមកវិញហើយ'}, has:{en:'{name} has it, since {d}',km:'{name} យកវា តាំងពី {d}'}, due:{en:'back by {d}',km:'ត្រឡប់ត្រឹម {d}'}, overdue:{en:'was due {d}',km:'ត្រូវត្រឡប់ {d}'}, takeWho:{en:'Who is taking it?',km:'អ្នកណាយកវា?'}, until:{en:'Back by (if you know)',km:'ត្រឡប់នៅថ្ងៃ (បើដឹង)'}, taken:{en:'Somebody already has it.',km:'មានគេយកវារួចហើយ។'}, addGear:{en:'Add gear',km:'បន្ថែមឧបករណ៍'}, gName:{en:'What is it?',km:'វាជាអ្វី?'}, gNote:{en:'Note: which lens, where it lives',km:'កំណត់ចំណាំ៖ កញ្ចក់ណា ទុកនៅឯណា'}, isBroken:{en:'It needs fixing',km:'វាត្រូវជួសជុល'},
  files:{en:'Our files and links',km:'ឯកសារ និងតំណរបស់យើង'}, filesNo:{en:'The photo folder, the logo, the Canva: put each link here so everyone finds it.',km:'ថតរូបថត ឡូហ្គោ Canva៖ ដាក់តំណនីមួយៗនៅទីនេះ។'}, addLink:{en:'Add a link',km:'បន្ថែមតំណ'}, lName:{en:'What is it?',km:'វាជាអ្វី?'}, lUrl:{en:'Paste the link',km:'បិទភ្ជាប់តំណ'}, badLink:{en:'That link doesn’t look right.',km:'តំណនេះមិនត្រឹមត្រូវទេ។'}, noPw:{en:'Never write a password here.',km:'កុំសរសេរពាក្យសម្ងាត់នៅទីនេះ។'},
  words:{en:'Words we use again',km:'ពាក្យដែលយើងប្រើម្តងទៀត'}, wordsNo:{en:'Hashtags, our address, how to join DTS: save them once, add them to any post.',km:'Hashtag អាសយដ្ឋាន របៀបចូលរួម DTS៖ រក្សាទុកម្តង ប្រើគ្រប់ការបង្ហោះ។'}, addWords:{en:'Save some words',km:'រក្សាទុកពាក្យ'}, wName:{en:'A short name',km:'ឈ្មោះខ្លី'}, wText:{en:'The words',km:'ពាក្យ'}, edit:{en:'Edit',km:'កែ'}, needAll:{en:'Fill in both first.',km:'សូមបំពេញទាំងពីរសិន។'}, delK:{en:'Take “{t}” off the list?',km:'ដក «{t}» ចេញ?'},
  sFilm:{en:'Come and film',km:'មកថត'}, sTell:{en:'Tell a story',km:'ប្រាប់រឿង'}, sFilmT:{en:'What should we film?',km:'តើយើងគួរថតអ្វី?'}, sFilmN:{en:'Tell us more: what happens, who to talk to',km:'ប្រាប់បន្ថែម៖ មានអ្វីកើតឡើង និងត្រូវនិយាយជាមួយអ្នកណា'},
  sum:{en:'GP Media, the last {n} days: {f} followers ({g} new), {v} views, {i} interactions, {p} posts.',km:'GP Media {n} ថ្ងៃចុងក្រោយ៖ អ្នកតាមដាន {f} (ថ្មី {g}) ការមើល {v} អន្តរកម្ម {i} ការបង្ហោះ {p}។'}, sumBest:{en:'Best post: {t}',km:'ការបង្ហោះល្អបំផុត៖ {t}'},
  week:{en:'This week',km:'សប្តាហ៍នេះ'}, nweek:{en:'Next week',km:'សប្តាហ៍ក្រោយ'}, prev:{en:'The week before',km:'សប្តាហ៍មុន'}, nxt:{en:'The week after',km:'សប្តាហ៍បន្ទាប់'}, goalN:{en:'{n} of {m} posts out',km:'បង្ហោះ {n} ក្នុង {m}'}, goalNo:{en:'{n} posts out',km:'បង្ហោះ {n}'}, goalMet:{en:'Goal reached!',km:'ដល់គោលដៅហើយ!'}, setGoal:{en:'Set a goal',km:'ដាក់គោលដៅ'}, chGoal:{en:'Change the goal',km:'កែគោលដៅ'}, goalQ:{en:'Posts a week, all pages together',km:'ការបង្ហោះក្នុងមួយសប្តាហ៍ ទំព័រទាំងអស់'}, toMake:{en:'{n} still to make',km:'នៅសល់ {n} ត្រូវធ្វើ'},
  newPost:{en:'New post',km:'ការបង្ហោះថ្មី'}, addDay:{en:'Plan a post for {d}',km:'រៀបផែនការបង្ហោះសម្រាប់ {d}'}, late:{en:'Not posted yet',km:'មិនទាន់បង្ហោះ'}, ideas:{en:'Ideas',km:'គំនិត'}, ideasSub:{en:'No day yet. Tap one to give it a day.',km:'មិនទាន់មានថ្ងៃ។ ចុចមួយដើម្បីដាក់ថ្ងៃ។'}, noIdeas:{en:'No ideas waiting. Start with one of these:',km:'គ្មានគំនិតរង់ចាំទេ។ ចាប់ផ្តើមដោយមួយនេះ៖'}, starters:{en:'Start from',km:'ចាប់ផ្តើមពី'}, storyBy:{en:'from {name}, {min}',km:'ពី {name} {min}'}, coming:{en:'Coming up at the base',km:'កម្មវិធីនៅមូលដ្ឋាន'}, plan1:{en:'Plan it',km:'រៀបផែនការ'}, doneT:{en:'Posted lately',km:'បានបង្ហោះថ្មីៗ'},
  st_idea:{en:'Idea',km:'គំនិត'}, st_making:{en:'Making',km:'កំពុងធ្វើ'}, st_ready:{en:'Ready',km:'រួចរាល់'}, st_posted:{en:'Posted',km:'បានបង្ហោះ'}, f_title:{en:'What is it about?',km:'វាអំពីអ្វី?'}, f_kind:{en:'Kind',km:'ប្រភេទ'}, f_pages:{en:'Where will it go?',km:'បង្ហោះនៅឯណា?'}, f_date:{en:'Day',km:'ថ្ងៃ'}, f_time:{en:'Time',km:'ម៉ោង'}, f_who:{en:'Who makes it?',km:'អ្នកណាធ្វើ?'}, nobody:{en:'Nobody yet',km:'មិនទាន់មាន'}, other2:{en:'Others at the base',km:'អ្នកផ្សេងនៅមូលដ្ឋាន'}, f_noteS:{en:'What to film, who to talk to, what to bring',km:'ថតអ្វី និយាយជាមួយអ្នកណា យកអ្វីទៅ'}, f_note:{en:'Caption and notes',km:'អត្ថបទ និងកំណត់ចំណាំ'}, f_stage:{en:'Where is it?',km:'ដល់ណាហើយ?'}, f_ok:{en:'Everyone in it said yes to being shown',km:'អ្នកទាំងអស់ក្នុងនោះយល់ព្រមឲ្យបង្ហាញ'}, okNo:{en:'Ask permission first',km:'សុំការអនុញ្ញាតសិន'}, f_post:{en:'Which post did it become?',km:'វាក្លាយជាការបង្ហោះណា?'}, f_postNo:{en:'Choose it to see how it did',km:'ជ្រើសវាដើម្បីមើលលទ្ធផល'}, child:{en:'Never a child’s full name or school.',km:'កុំដាក់ឈ្មោះពេញ ឬសាលារបស់កុមារ។'},
  save:{en:'Save',km:'រក្សាទុក'}, cancel:{en:'Cancel',km:'បោះបង់'}, close:{en:'Close',km:'បិទ'}, del:{en:'Delete',km:'លុប'}, delQ:{en:'Delete this from the plan?',km:'លុបការបង្ហោះនេះពីផែនការ?'}, needTitle:{en:'Say what it is about first.',km:'សូមប្រាប់វាអំពីអ្វីជាមុនសិន។'}, ai:{en:'✨ Write a caption',km:'✨ សរសេរអត្ថបទ'}, aiBusy:{en:'Writing…',km:'កំពុងសរសេរ…'}, aiHint:{en:'From what you wrote above, in Khmer and English. It goes to Claude to be written, so leave out private things. Read it before you post.',km:'ពីអ្វីដែលអ្នកបានសរសេរ ជាខ្មែរ និងអង់គ្លេស។ វាត្រូវបានផ្ញើទៅ Claude ដូច្នេះកុំដាក់រឿងឯកជន។ អានវាមុនបង្ហោះ។'}, aiNo:{en:'Could not write it just now. Try again.',km:'មិនអាចសរសេរឥឡូវនេះទេ។ ព្យាយាមម្តងទៀត។'}, aiDay:{en:'That is plenty for today.',km:'គ្រប់គ្រាន់សម្រាប់ថ្ងៃនេះហើយ។'}, copyCap:{en:'Copy',km:'ចម្លង'}, copiedCap:{en:'Copied',km:'បានចម្លង'},
  mStory:{en:'Tell GP Media a story',km:'ប្រាប់រឿងដល់ GP Media'}, sIntro:{en:'Did God do something? Is something coming up in your ministry? Tell GP Media, and you’ll hear when they take it on and when it is out.',km:'តើព្រះបានធ្វើអ្វីមួយទេ? មានអ្វីនឹងកើតឡើងក្នុងផ្នែករបស់អ្នកទេ? ប្រាប់ GP Media ហើយអ្នកនឹងដឹងពេលពួកគេទទួល និងពេលវាបង្ហោះ។'}, sTitle:{en:'What happened?',km:'មានអ្វីកើតឡើង?'}, sNote:{en:'Tell us more: who, where, and who has photos',km:'ប្រាប់បន្ថែម៖ អ្នកណា នៅឯណា និងអ្នកណាមានរូបថត'}, send:{en:'Send it',km:'ផ្ញើ'}, sent:{en:'Sent. Thank you! GP Media has it.',km:'បានផ្ញើ។ អរគុណ! GP Media ទទួលបានហើយ។'}, sMany:{en:'That is ten today. Send more tomorrow!',km:'ដប់ហើយថ្ងៃនេះ។ ផ្ញើបន្ថែមថ្ងៃស្អែក!'}
};
/* ideas to start from: what has done well for us, and what the base always has to say */
var MD_START=[['🇰🇭','Khmer slang or a funny word',"ពាក្យស្លោកខ្មែរកំប្លែង",'reel'],['🍜','Khmer food or a festival','ម្ហូប ឬពិធីបុណ្យខ្មែរ','reel'],['🙌','A testimony in one minute','ទីបន្ទាល់ក្នុងមួយនាទី','reel'],['🎬','A day in our ministry','មួយថ្ងៃក្នុងផ្នែករបស់យើង','reel'],['🌙','Come to Community Night','មក Community Night','photo'],['🔥','DTS: who should join?','DTS៖ អ្នកណាគួរចូលរួម?','reel'],['📖','A verse for the week','ខគម្ពីរសម្រាប់សប្តាហ៍','photo']];
var MD_KINDS=['reel','photo','album','story','live','text'], MD_STAGES=['idea','making','ready','posted'], MD_KIC={ reel:'🎬', photo:'🖼️', album:'🖼️', story:'⭕', live:'🔴', text:'📝', shoot:'🎥' };
function md_(k, v){ var x=MD_TX[k]||{ en:k }, s=LANG==='km' && x.km ? x.km : x.en; Object.keys(v||{}).forEach(function(i){ s=s.split('{'+i+'}').join(v[i]); }); return s; }
function mdFresh_(){ return { user:'', d:null, err:'', busy:'', page:'all', win:28, metric:'views', sort:'best', n:4, tip:null, wk:0, f:null, ai:'', goal:false, goalV:'', kf:null, take:null, look:'week', mo:0, day:'', pic:null }; }
S.md=mdFresh_();
function mdT_(){ var u=(S.auth && S.auth.user)||''; if(S.md.user!==u){ S.md=mdFresh_(); S.md.user=u; } return S.md; }
function mdShows_(){ return S.view==='ministry' && !!document.querySelector('.mdPage'); }
function mdCall_(fn, args, done, bad){
  var T=mdT_(); run(fn,[S.auth.user,S.auth.pin].concat(args||[]),function(d){ if(d && Array.isArray(d.pages)){ T.d=d; T.at=Date.now(); mdMineTake_(d); } done(d); if(mdShows_() || T.f) render(); }, function(){ if(bad) bad(); if(mdShows_()) render(); });
}
function mdMineTake_(d){ var t0=mdToday_(), me=S.me.id, I=d.items||[], asks=I.filter(function(x){ return x.from && x.stage==='idea'; });   // the bell and the Calendar follow without a new boot
  S.mediaMine={ mine:I.filter(function(x){ return x.stage!=='posted' && !(x.from && x.stage==='idea') && (x.who===me || (x.crew||[]).indexOf(me)>-1) && x.date && x.date>=mdAdd_(t0, -3) && x.date<=mdAdd_(t0, 45); }), gear:((d.kit||{}).gear||[]).filter(function(x){ return x.who===me && x.out && x.until && x.until<=t0; }), asks:mdOurs_(S.me) ? asks.length : 0, askAt:asks.map(function(x){ return String(x.at).slice(0,10); }).sort().pop()||'' }; }
function mdLoad_(){ var T=mdT_(); if(T.busy || (T.d && Date.now()-T.at<MD_FRESH_MS)) return; T.busy='load'; T.err=''; mdCall_('getMedia',[],function(d){ T.busy=''; if((!d || !d.ok) && !T.d) T.err='noload'; }, function(){ T.busy=''; if(!T.d) T.err='noload'; else T.at=Date.now(); }); }
function mdRefresh_(){ var T=mdT_(); if(T.busy) return; T.busy='read'; render(); mdCall_('mediaRefresh',[],function(d){ T.busy=''; if(!d || !d.ok) showMsg(d && d.say ? d.say : md_('fbErr')); }, function(){ T.busy=''; showMsg(md_('noload')); }); }

/* ---------- the figures ---------- */
function mdNum_(n){ n=Number(n)||0; var a=Math.abs(n); return a>=1e6 ? (n/1e6).toFixed(a>=1e7?0:1).replace(/\.0$/,'')+'M' : a>=1e4 ? (n/1e3).toFixed(a>=1e5?0:1).replace(/\.0$/,'')+'K' : Math.round(n).toLocaleString('en-US'); }
function mdAdd_(iso, n){ return new Date(Date.parse(iso+'T00:00:00Z')+n*864e5).toISOString().slice(0,10); }
function mdToday_(){ return mdDay_(new Date().toISOString()); }
function mdDay_(t){ return new Date(Date.parse(t)+7*36e5).toISOString().slice(0,10); }   // Cambodia's day
function mdLocale_(){ return LANG==='km' ? 'km-KH' : 'en-GB'; }
function mdDate_(iso, o){ try { return new Date(iso+'T00:00:00Z').toLocaleDateString(mdLocale_(), Object.assign({ timeZone:'UTC' }, o||{ day:'numeric', month:'short' })); } catch(e){ return iso; } }
function mdPages_(id){ var l=(mdT_().d||{}).pages||[]; return id==='all' ? l : l.filter(function(p){ return p.id===id; }); }
function mdMedian_(l){ if(!l.length) return 0; l=l.slice().sort(function(a,b){ return a-b; }); var m=l.length>>1; return l.length%2 ? l[m] : (l[m-1]+l[m])/2; }
function mdScore_(x){ return x.v!=null ? x.v : x.l+x.c; }   // Instagram's views aren't given: its likes and comments stand in, only ever against its own
/* every post of these pages, newest first, each with `x`: how many times that page's usual post */
function mdPosts_(pages){
  var out=[]; pages.forEach(function(p){ var old=(p.posts||[]).filter(function(q){ return Date.now()-Date.parse(q.t)>2*864e5; }), mid=mdMedian_(old.map(mdScore_));
    (p.posts||[]).forEach(function(q){ out.push(Object.assign({}, q, { page:p, day:mdDay_(q.t), x:mid>0 ? mdScore_(q)/mid : 0, young:Date.now()-Date.parse(q.t)<=2*864e5 })); }); });
  return out.sort(function(a,b){ return a.t<b.t ? 1 : -1; });
}
/* [{from, to, v}] over the days on show; the last day is the newest any page has */
function mdSeries_(pages, k, n, back){
  if(k==='posts'){ var c={}, e=mdAdd_(mdToday_(), -(back||0)), o=[], j; mdPosts_(pages).forEach(function(p){ c[p.day]=(c[p.day]||0)+1; }); for(j=n-1; j>=0; j--){ var x=mdAdd_(e, -j); o.push({ from:x, to:x, v:c[x]||0 }); } return o; }
  var last='', i, d, out=[]; pages.forEach(function(p){ Object.keys(p.days||{}).forEach(function(x){ if(x>last) last=x; }); }); if(!last) return null; if(last>=mdToday_()) last=mdAdd_(mdToday_(), -1);   // today isn't over
  last=mdAdd_(last, -(back||0));
  for(i=n-1; i>=0; i--){ d=mdAdd_(last, -i); out.push({ from:d, to:d, v:pages.reduce(function(s, p){ var y=(p.days||{})[d]; return s+(y ? Number(y[k])||0 : 0); }, 0) }); }
  return out;
}
var MD_K={ views:0, gained:2, inter:1, posts:'posts' };
function mdSum_(l){ return (l||[]).reduce(function(s,x){ return s+x.v; }, 0); }
function mdTotals_(pages, n){
  var o={}, last=0; Object.keys(MD_K).forEach(function(k){ var a=mdSeries_(pages, MD_K[k], n); o[k]=a ? mdSum_(a) : null; o[k+'0']=a ? mdSum_(mdSeries_(pages, MD_K[k], n, n)) : null; });
  o.n=pages.reduce(function(s,p){ return s+(Number(p.n)||0); }, 0); return o;
}
function mdDelta_(a, b){ if(a==null || !b || b<0) return null; return Math.round((a-b)/b*100); }
function mdDeltaHtml_(a, b){ var p=mdDelta_(a, b); if(p==null) return ''; return '<i class="mdDelta '+(p>0 ? 'up' : p<0 ? 'down' : '')+'">'+(p>0 ? '▲' : p<0 ? '▼' : '＝')+' '+Math.min(999, Math.abs(p))+'%</i>'; }

/* ---------- what to do next ---------- */
function mdBest_(posts, keyOf){   // [{k, x, n}] best first: the middle post of each group, against its page's usual
  var g={}; posts.forEach(function(p){ if(p.young || !p.x) return; var k=keyOf(p); (g[k]=g[k]||[]).push(p.x); });
  return Object.keys(g).map(function(k){ return { k:k, x:mdMedian_(g[k]), n:g[k].length }; }).filter(function(r){ return r.n>=MD_MIN; }).sort(function(a,b){ return b.x-a.x; });
}
function mdX_(x){ return x>=10 ? String(Math.round(x)) : (Math.round(x*10)/10).toString(); }
function mdHours_(h){ var f=function(x){ x=x%24; return (x%12||12)+' '+(x<12 ? 'am' : 'pm'); }; return f(h)+'–'+f(h+3); }
function mdDow_(i){ return mdDate_(mdAdd_('2026-01-04', Number(i)), { weekday:'long' }); }   // 4 January 2026 is a Sunday
function mdTips_(pages){
  var P=mdPosts_(pages), out=[], today=mdToday_(), D=function(d){ return Math.round((Date.parse(today)-Date.parse(d))/864e5); };
  pages.map(function(p){ var l=(p.posts||[])[0]; return { p:p, n:l ? D(mdDay_(l.t)) : 999 }; }).filter(function(x){ return x.n>=10; }).sort(function(a,b){ return b.p.n-a.p.n; }).slice(0, 2).forEach(function(x){
    out.push({ i:'😴', t:x.n===999 ? md_('tNone',{name:x.p.name}) : md_('tQuiet',{name:x.p.name, n:x.n}), b:['new|'+x.p.id, md_('tPlan')] }); });
  var hit=P.filter(function(p){ return D(p.day)<=30 && p.x>=2.5 && p.text; }).sort(function(a,b){ return b.x-a.x; })[0];
  if(hit) out.push({ i:'🔥', t:md_('tHit',{t:mdCut_(hit.text, 46), x:mdX_(hit.x)}), b:['like|'+hit.id, md_('another')] });
  var K=mdBest_(P, function(p){ return p.kind; });
  if(K.length>1 && K[0].x>=1.15*K[K.length-1].x) out.push({ i:'🎬', t:md_('tKind',{kind:md_('k_'+K[0].k), x:mdX_(K[0].x)})+' '+md_('tKindLow',{kind:md_('k_'+K[K.length-1].k), x:mdX_(K[K.length-1].x)}) });
  var at=function(p){ return new Date(Date.parse(p.t)+7*36e5); }, H=mdBest_(P, function(p){ return Math.floor(at(p).getUTCHours()/3)*3; }), W=mdBest_(P, function(p){ return at(p).getUTCDay(); });
  if(H.length>1 && H[0].x>=1.15) out.push({ i:'⏰', t:md_('tHour',{hour:mdHours_(Number(H[0].k)), x:mdX_(H[0].x)}) });
  if(W.length>1 && W[0].x>=1.15) out.push({ i:'📅', t:md_('tDay',{day:mdDow_(W[0].k), x:mdX_(W[0].x)}) });
  var a=P.filter(function(p){ return D(p.day)<28; }).length, b=P.filter(function(p){ return D(p.day)>=28 && D(p.day)<56; }).length;
  if(b>=4 && a<b*0.75) out.push({ i:'📉', t:md_('tSlow',{a:a, b:b}), b:['tab|mediaplan', md_('plan')] }); else if(a>=4 && a>b*1.3) out.push({ i:'💪', t:md_('tUp',{a:a, b:b}) });
  return { list:out, n:P.filter(function(p){ return !p.young; }).length, kinds:K };
}
function mdCut_(s, n){ s=String(s||'').replace(/[-_=~*─━—•·.]{4,}/g,' ').replace(/\s+/g,' ').trim(); var c=Array.from(s); return c.length>n ? c.slice(0, n-1).join('').trim()+'…' : s; }

/* ---------- the chart: one colour, one scale, a column a day (a week at 90) ---------- */
function mdBuckets_(l){ var out=[], i; if(l.length<=31) return l; for(i=l.length%7; i<l.length; i+=7) out.push({ from:l[i].from, to:l[i+6].to, v:mdSum_(l.slice(i, i+7)) }); return out; }
function mdTicks_(lo, hi){ var r=hi-lo||1, p=Math.pow(10, Math.max(0, Math.floor(Math.log(r/3)/Math.LN10))), s=[1,2,5,10].map(function(m){ return m*p; }).filter(function(x){ return r/x<=4; })[0]||10*p, a=[], v; if(s<1) s=1; for(v=Math.ceil(lo/s)*s; v<=hi+s*0.001; v+=s) a.push(v); return a; }
function mdChartHtml_(pages){
  var T=mdT_(), raw=mdSeries_(pages, MD_K[T.metric], T.win); if(!raw) return '<p class="hint" id="mdNoChart">'+esc(md_('igOnly'))+'</p>';
  var l=mdBuckets_(raw), W=Math.max(280, Math.min(820, (document.getElementById('main')||{}).clientWidth-64||340)), H=190, L=42, B=24, top=18, lo=Math.min(0, Math.min.apply(null, l.map(function(x){ return x.v; }))), hi=Math.max(1, Math.max.apply(null, l.map(function(x){ return x.v; }))), mid=mdMedian_(l.map(function(x){ return x.v; }));
  var y=function(v){ return top+(hi-v)/(hi-lo)*(H-B-top); }, bw=(W-L)/l.length, w=Math.max(2, Math.min(24, bw-2)), peak=l.reduce(function(m, x, i){ return x.v>l[m].v ? i : m; }, 0), lab=function(x){ return x.from===x.to ? mdDate_(x.from, { weekday:'short', day:'numeric', month:'short' }) : md_('weekOf',{d:mdDate_(x.from)}); };
  var g=mdTicks_(lo, hi).map(function(v){ return '<line x1="'+L+'" x2="'+W+'" y1="'+y(v)+'" y2="'+y(v)+'" class="mdGrid"/><text x="'+(L-6)+'" y="'+(y(v)+4)+'" text-anchor="end" class="mdAx">'+mdNum_(v)+'</text>'; }).join('');
  var bars=l.map(function(x, i){ var cx=L+bw*i+bw/2, a=y(Math.max(0, x.v)), h=Math.max(x.v ? 1.5 : 0, Math.abs(y(x.v)-y(0))), r=Math.min(4, w/2, h), t0=x.v>=0 ? a : y(0);
    var d=x.v>=0 ? 'M'+(cx-w/2)+' '+(t0+h)+'V'+(t0+r)+'Q'+(cx-w/2)+' '+t0+' '+(cx-w/2+r)+' '+t0+'H'+(cx+w/2-r)+'Q'+(cx+w/2)+' '+t0+' '+(cx+w/2)+' '+(t0+r)+'V'+(t0+h)+'Z' : 'M'+(cx-w/2)+' '+t0+'V'+(t0+h-r)+'Q'+(cx-w/2)+' '+(t0+h)+' '+(cx-w/2+r)+' '+(t0+h)+'H'+(cx+w/2-r)+'Q'+(cx+w/2)+' '+(t0+h)+' '+(cx+w/2)+' '+(t0+h-r)+'V'+t0+'Z';
    return '<path class="mdBar" data-mdi="'+i+'" d="'+d+'"/><rect class="mdHit" x="'+(L+bw*i)+'" y="0" width="'+bw+'" height="'+(H-B)+'" tabindex="0" role="img" data-mdtip="'+i+'" data-t="'+esc(lab(x)+' · '+Number(x.v).toLocaleString('en-US')+' '+md_(T.metric).toLowerCase())+'" aria-label="'+esc(lab(x)+': '+Number(x.v).toLocaleString('en-US'))+'"/>'; }).join('');
  var xs=[0, Math.floor((l.length-1)/2), l.length-1].filter(function(v, i, a){ return a.indexOf(v)===i; }).map(function(i, n, a){ return '<text x="'+(n===0 ? L : n===a.length-1 ? W : L+bw*i+bw/2)+'" y="'+(H-6)+'" text-anchor="'+(n===0 ? 'start' : n===a.length-1 ? 'end' : 'middle')+'" class="mdAx">'+esc(mdDate_(l[i].from))+'</text>'; }).join('');
  var px=Math.max(L+20, Math.min(W-20, L+bw*peak+bw/2));
  return '<div class="mdChart" id="mdChart"><svg viewBox="0 0 '+W+' '+H+'" role="group" aria-label="'+esc(md_(T.metric))+'">'+g+'<line x1="'+L+'" x2="'+W+'" y1="'+y(0)+'" y2="'+y(0)+'" class="mdBase"/>'+bars+
    (mid>0 && l.length>7 ? '<line x1="'+L+'" x2="'+W+'" y1="'+y(mid)+'" y2="'+y(mid)+'" class="mdMid"/>' : '')+(l[peak].v>0 ? '<text x="'+px+'" y="'+(y(l[peak].v)-6)+'" text-anchor="middle" class="mdPeak">'+mdNum_(l[peak].v)+'</text>' : '')+xs+'</svg><div class="mdTip" id="mdTip" hidden></div></div>'+
    '<p class="hint mdMidL">'+(mid>0 && l.length>7 ? '┄ '+esc(md_('usual'))+': '+esc(mdNum_(mid))+' '+esc(md_(raw===l ? 'perDay' : 'perWeek')) : '')+'</p>'+
    '<details class="mdTable"><summary>'+esc(md_('table'))+'</summary><table><tr><th>'+esc(md_('day'))+'</th><th>'+esc(md_(T.metric))+'</th></tr>'+l.slice().reverse().map(function(x){ return '<tr><td>'+esc(lab(x))+'</td><td>'+Number(x.v).toLocaleString('en-US')+'</td></tr>'; }).join('')+'</table></details>';
}

/* ---------- the Dashboard ---------- */
function mdGate_(){
  var T=mdT_(), wrap=function(x){ return '<div class="mdPage"><div class="card">'+x+'</div></div>'; };
  if(T.err) return wrap('<p>'+esc(md_('noload'))+'</p><button class="btn ghost" data-md="load">'+esc(md_('again'))+'</button>');
  if(!T.d){ setTimeout(mdLoad_, 0); return wrap('<p class="hint" style="margin:0">'+esc(md_('loading'))+'</p>'); }
  if(Date.now()-T.at>MD_FRESH_MS && !T.busy && !T.f && !T.kf && !T.take) setTimeout(function(){ if(mdShows_() && !T.f && !T.kf && !T.take) mdLoad_(); }, 0);
  return '';
}
function mdIcon_(p){   // which kind of page: Facebook's f, Instagram's camera, drawn here
  return p.kind==='ig' ? '<svg class="mdIc" viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><rect width="24" height="24" rx="6" fill="#C13584"/><rect x="5.5" y="5.5" width="13" height="13" rx="4" fill="none" stroke="#fff" stroke-width="1.8"/><circle cx="12" cy="12" r="3.1" fill="none" stroke="#fff" stroke-width="1.8"/><circle cx="15.8" cy="8.2" r="1" fill="#fff"/></svg>'
    : '<svg class="mdIc" viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><rect width="24" height="24" rx="6" fill="#1877F2"/><path d="M13.6 21v-7.2h2.5l.4-2.9h-2.9V9c0-.8.3-1.4 1.5-1.4h1.5V5.1c-.3 0-1.2-.1-2.2-.1-2.2 0-3.7 1.3-3.7 3.8v2.1H8.2v2.9h2.5V21z" fill="#fff"/></svg>';
}
function mdQuiet_(p){ var l=(p.posts||[])[0]; return l ? Math.round((Date.parse(mdToday_())-Date.parse(mdDay_(l.t)))/864e5) : 999; }
function mdAgo_(p){ var l=(p.posts||[])[0]; if(!l) return md_('never'); var n=Math.round((Date.parse(mdToday_())-Date.parse(mdDay_(l.t)))/864e5); return n<=0 ? md_('today') : n===1 ? md_('yest') : md_('lastPost',{n:n}); }
function mdHtml_(){
  var g=mdGate_(); if(g) return g;
  var T=mdT_(), d=T.d, h='<div class="mdPage" id="mdDash">';
  if(!d.pages.length) return h+'<div class="card" id="mdEmpty"><p>'+esc(md_(d.set ? 'first' : 'notSet'))+'</p>'+(d.set ? '<button class="btn" data-md="read"'+(T.busy ? ' disabled' : '')+'>'+esc(md_(T.busy ? 'reading' : 'read'))+'</button>' : '')+'</div>'+mdSheetHtml_()+'</div>';
  if(T.page!=='all' && !mdPages_(T.page).length) T.page='all';
  var pages=mdPages_(T.page), one=T.page!=='all' ? pages[0] : null, o=mdTotals_(pages, T.win), tips=mdTips_(pages);
  if(o[T.metric]==null) T.metric='posts';   // Instagram gives no daily figures yet: its posts can still be drawn
  if(d.at && Date.now()-Date.parse(d.at)>3*864e5) h+='<div class="card mdOld" id="mdOld">⚠️ '+esc(md_('old',{when:mdDate_(mdDay_(d.at))}))+'</div>';   // the key may have run out
  /* one row of choices, for everything under it: which days, which page */
  h+='<div class="mdSeg mdWins" role="group">'+MD_DAYS.map(function(n){ return '<button data-md="win|'+n+'" class="'+(T.win===n ? 'on' : '')+'" aria-pressed="'+(T.win===n)+'">'+esc(md_('d'+n))+'</button>'; }).join('')+'</div>';
  if(d.pages.length>1) h+='<div class="mdPages" id="mdPages" role="group"><button class="mdPg'+(one ? '' : ' on')+'" data-md="page|all" aria-pressed="'+!one+'">'+esc(md_('allPages'))+'</button>'+d.pages.map(function(p){ var quiet=mdQuiet_(p)>=10;
    return '<button class="mdPg'+(one===p ? ' on' : '')+'" data-md="page|'+esc(p.id)+'" aria-pressed="'+(one===p)+'">'+mdIcon_(p)+esc(p.name)+(quiet ? ' <span class="mdQuiet" title="'+esc(mdAgo_(p))+'" aria-label="'+esc(mdAgo_(p))+'">😴</span>' : '')+'</button>'; }).join('')+'</div>';
  var top=mdPosts_(pages).filter(function(p){ return p.pic; }).slice(0, 3);
  h+='<section class="hero mdHero" id="mdHero"><div class="mdHeroIn"><small>'+(one ? mdIcon_(one)+esc(one.name)+' · '+esc(mdAgo_(one)) : esc(md_('allPages')))+'</small><div class="mdBig"><b>'+Number(o.n).toLocaleString('en-US')+'</b><span>'+esc(md_('followers'))+'</span></div>'+
    (o.gained!=null ? '<em class="'+(o.gained<0 ? 'down' : 'up')+'">'+(o.gained<0 ? '▼ '+esc(md_('lessOnes',{n:mdNum_(-o.gained), d:T.win})) : '▲ '+esc(md_('newOnes',{n:mdNum_(o.gained), d:T.win})))+'</em>' : '')+'</div>'+
    (top.length===3 ? '<div class="mdFan" aria-hidden="true">'+top.map(function(p){ return '<img src="'+esc(p.pic)+'" alt="" referrerpolicy="no-referrer" onerror="this.remove()">'; }).join('')+'</div>' : '')+'</section>';
  /* four numbers; the one picked is the chart under them */
  h+='<section class="card mdHow" id="mdTrend"><div class="mdHd"><h3>'+esc(md_('h_how'))+'</h3><small>'+esc(md_('vs',{n:T.win}))+'</small></div><div class="mdStats" role="group" aria-label="'+esc(md_('pick'))+'">'+Object.keys(MD_K).map(function(k){ var v=o[k], on=T.metric===k;
    return '<button data-md="metric|'+k+'" data-mdstat="'+k+'" class="'+(on ? 'on' : '')+'" aria-pressed="'+on+'"'+(v==null ? ' disabled' : '')+'><small>'+esc(md_(k))+'</small><b>'+(v==null ? '—' : mdNum_(v))+'</b>'+(v==null ? '<i class="mdDelta">'+esc(md_('noDaily'))+'</i>' : mdDeltaHtml_(v, o[k+'0'])||'<i class="mdDelta">&nbsp;</i>')+'</button>'; }).join('')+'</div>'+mdChartHtml_(pages)+'</section>';
  h+=mdScoreHtml_()+'<section class="card" id="mdTips"><h3>💡 '+esc(md_('next'))+'</h3>'+(tips.list.length ? tips.list.map(function(x){ return '<div class="mdTipRow"><span class="mdTipIc" aria-hidden="true">'+x.i+'</span><p>'+esc(x.t)+'</p>'+(x.b ? '<button class="btn small ghost" data-md="'+esc(x.b[0])+'">'+esc(x.b[1])+'</button>' : '')+'</div>'; }).join('')+'<p class="hint mdFrom">'+esc(md_('from',{n:tips.n}))+'</p>' : '<p class="hint">'+esc(md_('tFew'))+'</p>')+'</section>';
  h+=mdPostsHtml_(pages)+'<div class="mdTwo">'+mdKindsHtml_(tips.kinds)+mdWhereHtml_(pages)+'</div>';
  return h+'<div class="mdEnd"><button class="btn small ghost" data-md="read"'+(T.busy ? ' disabled' : '')+'>↻ '+esc(md_(T.busy==='read' ? 'reading' : 'refresh'))+'</button><button class="btn small ghost" data-md="copy">📋 '+esc(md_('copy'))+'</button><button class="btn small ghost" data-md="pic"'+(T.pic && T.pic.busy ? ' disabled' : '')+'>🖼️ '+esc(md_(T.pic && T.pic.busy ? 'picBusy' : 'picBtn'))+'</button><small>'+esc(md_('updated',{when:new Date(d.at).toLocaleString(mdLocale_(), { day:'numeric', month:'short', hour:'numeric', minute:'2-digit' })}))+'</small></div>'+mdPicHtml_()+mdSheetHtml_()+'</div>';
}
/* our Scorecard, which this page fills in: how many of the week's goals are reached (last week's once it is Monday and nothing is in yet) */
function mdScoreHtml_(){
  var sel=tdSel_()||{ dept:'Youth Education', min:'GP Media' }, data=tdData_(sel), E=(data && data.entries)||{}, G=sbdGoals_(S.me.campus, sel.dept, sel.min), wk=Number(thisWeek()), prev=wk>1 ? wk-1 : wk, L=inputMetricsFor(S.me.campus, sel.dept, sel.min).filter(function(m){ return G[m]; });
  var chip=L.map(function(m){ var v=(E[m]||{})[String(prev)], o=sbdOn_(G[m], v); return { m:m, v:v, o:o }; }), hit=chip.filter(function(x){ return x.o===true; }).length;
  return '<section class="card mdScore" id="mdScore"><div class="mdHd"><h3>📊 '+esc(t('Scorecard'))+'</h3>'+(L.length ? '<small>'+esc(md_('scLast'))+'</small>' : '')+'</div>'+(L.length ? '<p class="mdScoreN"><b>'+esc(md_('scHit',{d:hit, n:L.length}))+'</b></p><div class="mdChips">'+chip.map(function(x){ return '<span class="mdGoalChip '+(x.o===true ? 'ok' : x.o===false ? 'no' : '')+'">'+(x.o===true ? '✓' : x.o===false ? '✗' : '–')+' '+esc(t(x.m))+(x.v!=null && x.v!=='' ? ' <b>'+esc(mdNum_(x.v))+'</b>' : '')+'</span>'; }).join('')+'</div>' : '<p class="hint">'+esc(md_(canEditMetricsClient_(S.me.campus, sel.dept, sel.min) ? 'scSet' : 'scAuto'))+'</p>')+'<button class="linkbtn inline" data-md="score">'+esc(md_(L.length || !canEditMetricsClient_(S.me.campus, sel.dept, sel.min) ? 'scOpen' : 'scGoals'))+' ›</button></section>';
}
function mdFind_(id){ return mdPosts_(mdPages_('all')).filter(function(p){ return p.id===id; })[0]||null; }
function mdNumsHtml_(p){ return '<div class="mdNums">'+(p.v!=null ? '<span>👁 '+mdNum_(p.v)+'</span>' : '')+'<span>❤️ '+mdNum_(p.l)+'</span><span>💬 '+mdNum_(p.c)+'</span>'+(p.page.kind==='fb' ? '<span>↗ '+mdNum_(p.s)+'</span>' : '')+'</div>'; }
/* a post as its picture: the first one large */
function mdPostHtml_(p, big){
  return '<article class="mdPost'+(big ? ' big' : '')+'" data-mdpost="'+esc(p.id)+'"><div class="mdPic"><span aria-hidden="true">'+(MD_KIC[p.kind]||'🖼️')+'</span>'+(p.pic ? '<img src="'+esc(p.pic)+'" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()">' : '')+
    '<b class="mdKind">'+esc(md_('s_'+p.kind))+'</b>'+(p.x>=1.5 && !p.young ? '<b class="mdHot">'+esc(md_('times',{x:mdX_(p.x)}))+'</b>' : '')+'</div>'+
    '<div class="mdPostTx"><p>'+esc(mdCut_(p.text, big ? 120 : 62)||md_('noText'))+'</p>'+mdNumsHtml_(p)+'<small>'+mdIcon_(p.page)+' '+esc(p.page.name)+' · '+esc(mdDate_(p.day))+'</small>'+
    '<div class="mdPostActs">'+(p.url ? '<a class="linkbtn inline" href="'+esc(p.url)+'" target="_blank" rel="noopener">'+esc(md_('see'))+' ↗</a>' : '')+'<button class="linkbtn inline" data-md="like|'+esc(p.id)+'">＋ '+esc(md_('another'))+'</button></div></div></article>';
}
function mdPostsHtml_(pages){
  var T=mdT_(), from=mdAdd_(mdToday_(), -T.win+1), l=mdPosts_(pages).filter(function(p){ return p.day>=from; }), mix=pages.some(function(p){ return p.kind==='ig'; }) && pages.length>1;
  if(T.sort==='best') l.sort(mix ? function(a,b){ return b.x-a.x; } : function(a,b){ return mdScore_(b)-mdScore_(a); });   // views and likes don't compare: with Instagram among them, each against its page's usual
  else if(T.sort==='share') l.sort(function(a,b){ return b.s-a.s || mdScore_(b)-mdScore_(a); });
  return '<section class="card" id="mdPosts"><h3>🏆 '+esc(md_('best'))+'</h3><div class="mdSeg" role="group">'+['best','share','new'].map(function(k){ return '<button data-md="sort|'+k+'" class="'+(T.sort===k ? 'on' : '')+'" aria-pressed="'+(T.sort===k)+'">'+esc(md_('o_'+k))+'</button>'; }).join('')+'</div>'+
    (l.length ? '<div class="mdGal">'+l.slice(0, T.n+1).map(function(p, i){ return mdPostHtml_(p, i===0); }).join('')+'</div>'+(l.length>T.n+1 ? '<button class="btn small ghost" data-md="more">'+esc(md_('more'))+'</button>' : '') : '<p class="hint">'+esc(md_('noPosts'))+'</p>')+'</section>';
}
function mdBarRow_(label, share, val){ return '<div class="mdRow"><span>'+esc(label)+'</span><span class="mdTrack"><i style="width:'+Math.max(1.5, Math.min(100, share))+'%"></i></span><b>'+esc(val)+'</b></div>'; }
function mdKindsHtml_(K){ if(K.length<2) return ''; var hi=K[0].x; return '<div class="card" id="mdKinds"><h3>🎬 '+esc(md_('kinds'))+'</h3><p class="hint" style="margin:0 0 8px">'+esc(md_('kindsSub'))+'</p>'+K.map(function(r){ return mdBarRow_(md_('k_'+r.k)+' · '+md_('nPosts',{n:r.n}), r.x/hi*100, mdX_(r.x)+'×'); }).join('')+'</div>'; }
function mdWhereHtml_(pages){
  var w={}, all=0, nm; pages.forEach(function(p){ if(!p.where || !p.where.all) return; all+=p.where.all; Object.keys(p.where).forEach(function(k){ if(k!=='all') w[k]=(w[k]||0)+p.where[k]; }); }); if(!all) return '';
  try { nm=new Intl.DisplayNames([LANG==='km' ? 'km' : 'en'], { type:'region' }); } catch(e){}
  var l=Object.keys(w).sort(function(a,b){ return w[b]-w[a]; }).slice(0, 5), rest=all-l.reduce(function(s,k){ return s+w[k]; }, 0), pc=function(n){ var x=n/all*100; return x<1 ? '<1%' : Math.round(x)+'%'; };
  return '<div class="card" id="mdWhere"><h3>🌏 '+esc(md_('where'))+'</h3>'+l.map(function(k){ return mdBarRow_(nm ? nm.of(k) : k, w[k]/all*100, pc(w[k])); }).join('')+(rest>0 ? mdBarRow_(md_('other'), rest/all*100, pc(rest)) : '')+'</div>';
}
function mdCopy_(){
  var T=mdT_(), pages=mdPages_(T.page), o=mdTotals_(pages, T.win), from=mdAdd_(mdToday_(), -T.win+1), b=mdPosts_(pages).filter(function(p){ return p.day>=from; }).sort(function(a,b){ return b.x-a.x; })[0];
  var s=md_('sum',{n:T.win, f:Number(o.n).toLocaleString('en-US'), g:Number(o.gained||0).toLocaleString('en-US'), v:Number(o.views||0).toLocaleString('en-US'), i:Number(o.inter||0).toLocaleString('en-US'), p:o.posts})+(b ? '\n'+md_('sumBest',{t:mdCut_(b.text, 90)})+(b.url ? '\n'+b.url : '') : '');
  mdCopyText_(s, md_('copied'));
}

/* ---------- the Plan ---------- */
/* days young Cambodians are already talking about: the same every year, Easter worked out, and the base's own dated holidays (Pchum Ben) */
var MD_DAYLIST=[['01-01','🎆','New Year’s Day','ចូលឆ្នាំសកល'],['02-14','💛','Valentine’s Day','ថ្ងៃនៃក្តីស្រឡាញ់'],['03-08','💐','Women’s Day','ទិវានារី'],['04-14','💦','Khmer New Year','ចូលឆ្នាំខ្មែរ'],['05-01','🛠️','Labour Day','ទិវាពលកម្ម'],['06-01','🧒','Children’s Day','ទិវាកុមារ'],['09-21','🕊️','Day of Peace','ទិវាសន្តិភាព'],['10-05','👩‍🏫','Teachers’ Day','ទិវាគ្រូបង្រៀន'],['11-09','🇰🇭','Independence Day','បុណ្យឯករាជ្យជាតិ'],['12-25','🎄','Christmas','បុណ្យណូអែល']];
function mdEaster_(y){ var a=y%19, b=Math.floor(y/100), c=y%100, d=(19*a+b-Math.floor(b/4)-Math.floor((b-Math.floor((b+8)/25)+1)/3)+15)%30, e=(32+2*(b%4)+2*Math.floor(c/4)-d-c%4)%7, f=d+e-7*Math.floor((a+11*d+22*e)/451)+114; return y+'-'+('0'+Math.floor(f/31)).slice(-2)+'-'+('0'+(f%31+1)).slice(-2); }
function mdSpecial_(from, to){
  var out=[]; [Number(from.slice(0,4)), Number(to.slice(0,4))].filter(function(y, i, l){ return l.indexOf(y)===i; }).forEach(function(y){ MD_DAYLIST.forEach(function(x){ out.push({ date:y+'-'+x[0], ic:x[1], t:LANG==='km' ? x[3] : x[2] }); }); out.push({ date:mdEaster_(y), ic:'✝️', t:LANG==='km' ? 'បុណ្យអ៊ីស្ទើរ' : 'Easter' }); });
  ((S.trips && S.trips.holidays)||[]).forEach(function(x){ if(x && x.from && !x.rule) out.push({ date:x.from, ic:'🎉', t:t(x.name) }); });
  return out.filter(function(x, i){ return x.date>=from && x.date<=to && !out.some(function(y, j){ return j<i && y.date===x.date; }); }).sort(function(a,b){ return a.date<b.date ? -1 : 1; });
}
function mdMon_(iso){ var w=new Date(iso+'T00:00:00Z').getUTCDay(); return mdAdd_(iso, -((w+6)%7)); }
function mdItem_(id){ return ((mdT_().d||{}).items||[]).filter(function(x){ return x.id===id; })[0]||null; }
function mdName_(id){ var r=personOf(id); return r ? String(r.name).split(' ')[0] : ''; }
function mdItemHtml_(x){
  var late=x.stage!=='posted' && x.date && x.date<mdToday_(), res=x.postId && mdFind_(x.postId), pg=(x.pages||[]).map(function(id){ var p=mdPages_(id)[0]; return p ? p.name : ''; }).filter(Boolean);
  return '<button class="mdItem st-'+x.stage+(late ? ' late' : '')+'" data-md="open|'+esc(x.id)+'" data-mditem="'+esc(x.id)+'"><span class="mdItemIc" aria-hidden="true">'+(x.stage==='posted' ? '✅' : MD_KIC[x.kind]||'🖼️')+'</span><span class="mdItemTx"><b>'+esc(x.title)+'</b><small>'+
    esc([x.time ? mdClock_(x.time) : '', x.from ? mdFrom_({ name:String(x.from.name).split(' ')[0], ministry:x.from.ministry }) : '', x.kind==='shoot' ? (x.place ? '📍 '+x.place : '') : '', x.kind==='shoot' ? ((x.crew||[]).length ? '👥 '+x.crew.map(mdName_).filter(Boolean).join(', ') : md_('noCrew')) : x.who ? '👤 '+mdName_(x.who) : '', pg.slice(0,2).join(', ')+(pg.length>2 ? ' +'+(pg.length-2) : '')].filter(Boolean).join(' · '))+'</small>'+
    (res ? '<small>'+(res.v!=null ? '👁 '+mdNum_(res.v)+'  ' : '')+'❤️ '+mdNum_(res.l)+'  💬 '+mdNum_(res.c)+'</small>' : '')+'</span><span class="mdSt">'+esc(x.kind==='shoot' ? md_(x.stage==='posted' ? 'st_done' : x.stage==='idea' ? 'st_idea' : 'st_plan') : late ? md_('late') : md_('st_'+x.stage))+'</span></button>';
}
function mdClock_(t){ var h=Number(t.slice(0,2)); return (h%12||12)+':'+t.slice(3)+' '+(h<12 ? 'am' : 'pm'); }
function mdPlanHtml_(){
  var g=mdGate_(); if(g) return g;
  var T=mdT_(), d=T.d, today=mdToday_(), mon=mdAdd_(mdMon_(today), T.wk*7), sun=mdAdd_(mon, 6), I=d.items||[], h='<div class="mdPage" id="mdPlan">';
  var out=mdPosts_(d.pages).filter(function(p){ return p.day>=mon && p.day<=sun; }), n=out.length, G=d.goal, open=I.filter(function(x){ return x.date>=mon && x.date<=sun && x.stage!=='posted' && x.kind!=='shoot'; }).length;
  h+='<div class="card mdGoal" id="mdGoal"><div class="mdWk"><button class="btn small ghost" data-md="wk|-1" aria-label="'+esc(md_('prev'))+'">‹</button><b>'+esc(T.wk===0 ? md_('week') : T.wk===1 ? md_('nweek') : mdDate_(mon)+' – '+mdDate_(sun))+'</b><button class="btn small ghost" data-md="wk|1" aria-label="'+esc(md_('nxt'))+'">›</button></div>'+
    (T.wk<=0 ? '<div class="mdGoalRow"><b>'+esc(G ? md_('goalN',{n:n, m:G}) : md_('goalNo',{n:n}))+'</b><span>'+esc(G && n>=G ? '🎉 '+md_('goalMet') : open ? md_('toMake',{n:open}) : '')+'</span></div>'+(G ? '<div class="mdTrack big"><i style="width:'+Math.min(100, n/G*100)+'%"></i></div>' : '') : open ? '<p class="hint" style="margin:0">'+esc(md_('toMake',{n:open}))+'</p>' : '')+
    (d.canGoal ? (T.goal ? '<div class="soRow"><input type="number" inputmode="numeric" min="0" max="50" data-mdin="goalV" value="'+esc(T.goalV!=='' ? T.goalV : G||'')+'" placeholder="'+esc(md_('goalQ'))+'" aria-label="'+esc(md_('goalQ'))+'"><button class="btn small" data-md="goalSave">'+esc(md_('save'))+'</button></div><p class="hint" style="margin:4px 0 0">'+esc(md_('goalQ'))+'</p>' : '<button class="linkbtn inline" data-md="goal">'+esc(md_(G ? 'chGoal' : 'setGoal'))+'</button>') : '')+'</div>';
  h+='<div class="mdAdd"><button class="btn" data-md="new" id="mdNew">＋ '+esc(md_('newPost'))+'</button><button class="btn ghost" data-md="shoot" id="mdShoot">🎥 '+esc(md_('newShoot'))+'</button></div>';
  var mine=I.filter(function(x){ return x.stage!=='posted' && !(x.from && x.stage==='idea') && (x.who===S.me.id || (x.crew||[]).indexOf(S.me.id)>-1) && x.date && x.date<=mdAdd_(today, 7); }).sort(function(a,b){ return a.date<b.date ? -1 : 1; });
  if(mine.length && T.wk===0 && T.look==='week') h+='<section class="card" id="mdMine"><h3>🙋 '+esc(md_('mine'))+' · '+mine.length+'</h3>'+mine.map(function(x){ return '<div class="mdWhen">'+esc(mdDate_(x.date, { weekday:'long', day:'numeric', month:'short' }))+'</div>'+mdItemHtml_(x); }).join('')+'</section>';
  var asks=I.filter(function(x){ return x.from && x.stage==='idea'; });
  if(asks.length) h+='<section class="card mdAsks" id="mdStories"><h3>💌 '+esc(md_('asks'))+' · '+asks.length+'</h3><p class="hint" style="margin:0 0 8px">'+esc(md_('asksSub'))+'</p>'+asks.map(function(x){ return (x.date ? '<div class="mdWhen">'+esc(mdDate_(x.date, { weekday:'long', day:'numeric', month:'short' }))+'</div>' : '')+mdItemHtml_(x); }).join('')+'</section>';
  h+='<div class="mdSeg" role="group">'+['week','month'].map(function(k){ return '<button data-md="look|'+k+'" class="'+(T.look===k ? 'on' : '')+'" aria-pressed="'+(T.look===k)+'">'+esc(md_('look_'+k))+'</button>'; }).join('')+'</div>';
  if(T.look==='month') h+=mdMonthHtml_(I); else { var spec=mdSpecial_(mon, sun); h+='<div class="card mdWeek" id="mdWeek">'; for(var i=0; i<7; i++){ var day=mdAdd_(mon, i), L=I.filter(function(x){ return x.date===day && !(x.from && x.stage==='idea'); }).sort(function(a,b){ return (a.time||'99')<(b.time||'99') ? -1 : 1; }), linked={}; I.forEach(function(x){ if(x.postId) linked[x.postId]=1; });
    var auto=out.filter(function(p){ return p.day===day && !linked[p.id]; });
    h+='<div class="mdDay'+(day===today ? ' today' : '')+'" data-mdday="'+day+'"><div class="mdDayH"><b>'+esc(mdDate_(day, { weekday:'long' }))+'</b><span>'+esc(mdDate_(day))+'</span>'+spec.filter(function(x){ return x.date===day; }).map(function(x){ return '<em class="mdSpec">'+x.ic+' '+esc(x.t)+'</em>'; }).join('')+(day>=today ? '<button class="mdPlus" data-md="new||'+day+'" aria-label="'+esc(md_('addDay',{d:mdDate_(day)}))+'">＋</button>' : '')+'</div>'+L.map(mdItemHtml_).join('')+
      auto.map(function(p){ return '<div class="mdAuto">✅ '+mdIcon_(p.page)+' '+esc(p.page.name)+': '+esc(mdCut_(p.text, 44)||md_('noText'))+' <small>'+(p.v!=null ? '👁 '+mdNum_(p.v) : '❤️ '+mdNum_(p.l))+'</small></div>'; }).join('')+'</div>'; }
  h+='</div>'; }
  var late=I.filter(function(x){ return x.date && x.date<mon && x.stage!=='posted' && x.kind!=='shoot' && !(x.from && x.stage==='idea') && T.wk===0; }), my=I.filter(function(x){ return !x.date && x.stage!=='posted' && !(x.from && x.stage==='idea'); });
  if(late.length) h+='<div class="card" id="mdLate"><h3>⏰ '+esc(md_('late'))+' · '+late.length+'</h3>'+late.map(mdItemHtml_).join('')+'</div>';
  h+='<div class="card" id="mdIdeas"><h3>💡 '+esc(md_('ideas'))+(my.length ? ' · '+my.length : '')+'</h3><p class="hint" style="margin:0 0 8px">'+esc(md_(my.length ? 'ideasSub' : 'noIdeas'))+'</p>'+my.map(mdItemHtml_).join('')+
    '<div class="mdStart" aria-label="'+esc(md_('starters'))+'">'+MD_START.map(function(s, i){ return '<button class="chip" data-md="start|'+i+'">'+s[0]+' '+esc(LANG==='km' ? s[2] : s[1])+'</button>'; }).join('')+'</div></div>';
  var sp=mdSpecial_(today, mdAdd_(today, 60)).slice(0, 5);
  if(sp.length) h+='<section class="card" id="mdDays"><h3>🗓️ '+esc(md_('days'))+'</h3><p class="hint">'+esc(md_('daysSub'))+'</p>'+sp.map(function(x){ var has=I.some(function(i){ return i.date && i.date>=mdAdd_(x.date, -3) && i.date<=x.date && i.kind!=='shoot' && !(i.from && i.stage==='idea'); }); return '<div class="mdTipRow"><span class="mdTipIc" aria-hidden="true">'+x.ic+'</span><p>'+esc(x.t)+'<small>'+esc(mdDate_(x.date, { weekday:'short', day:'numeric', month:'short' }))+'</small></p>'+(has ? '<small class="mdSt">✓ '+esc(md_('planned'))+'</small>' : '<button class="btn small ghost" data-md="spec|'+x.date+'">'+esc(md_('plan1'))+'</button>')+'</div>'; }).join('')+'</section>';
  if(typeof calHomeLoad_==='function') calHomeLoad_();
  var ev=((S.calHome && S.calHome.ok && S.calHome.events)||[]).filter(function(e){ return e.date>=today; }).slice(0, 6);
  if(ev.length) h+='<div class="card" id="mdComing"><h3>📅 '+esc(md_('coming'))+'</h3>'+ev.map(function(e, i){ return '<div class="mdTipRow"><p>'+esc(e.title)+' <small>'+esc(mdDate_(e.date, { weekday:'short', day:'numeric', month:'short' }))+'</small></p><button class="btn small ghost" data-md="event|'+i+'">'+esc(md_('plan1'))+'</button></div>'; }).join('')+'</div>';
  var dn=I.filter(function(x){ return x.stage==='posted' && !(x.date>=mon && x.date<=sun); }).sort(function(a,b){ return (a.date||a.updated)<(b.date||b.updated) ? 1 : -1; }).slice(0, 12);
  if(dn.length) h+='<details class="card" id="mdDone"><summary>✅ '+esc(md_('doneT'))+' · '+dn.length+'</summary>'+dn.map(mdItemHtml_).join('')+'</details>';
  return h+mdSheetHtml_()+'</div>';
}

/* a month at a glance: what is planned, what went out, and the days worth a post; a tap shows the day under it */
function mdMonthHtml_(I){
  var T=mdT_(), today=mdToday_(), y=Number(today.slice(0,4)), m=Number(today.slice(5,7))-1+T.mo, first=new Date(Date.UTC(y, m, 1)).toISOString().slice(0,10), last=new Date(Date.UTC(y, m+1, 0)).toISOString().slice(0,10), from=mdMon_(first), spec=mdSpecial_(first, last), out={}, linked={}, i, h;
  if(!(T.day>=first && T.day<=last)) T.day=today>=first && today<=last ? today : first;
  I.forEach(function(x){ if(x.postId) linked[x.postId]=1; });
  mdPosts_(T.d.pages).forEach(function(p){ if(!linked[p.id]) (out[p.day]=out[p.day]||[]).push(p); });
  var on=function(d){ return I.filter(function(x){ return x.date===d && !(x.from && x.stage==='idea'); }).sort(function(a,b){ return (a.time||'99')<(b.time||'99') ? -1 : 1; }); };
  h='<section class="card" id="mdMonth"><div class="mdWk"><button class="btn small ghost" data-md="mo|-1" aria-label="‹">‹</button><b>'+esc(mdDate_(first, { month:'long', year:'numeric' }))+'</b><button class="btn small ghost" data-md="mo|1" aria-label="›">›</button></div><div class="mdCal">';
  for(i=0; i<7; i++) h+='<small aria-hidden="true">'+esc(mdDate_(mdAdd_(from, i), { weekday:'narrow' }))+'</small>';
  for(var d=from; d<=last || new Date(d+'T00:00:00Z').getUTCDay()!==1; d=mdAdd_(d, 1)){
    if(d<first || d>last){ h+='<span></span>'; continue; }
    var L=on(d), O=out[d]||[], S0=spec.filter(function(x){ return x.date===d; })[0], n=L.length+O.length;
    h+='<button data-md="day|'+d+'" class="'+(d===today ? 'today ' : '')+(d===T.day ? 'on' : '')+'" aria-label="'+esc(mdDate_(d)+(S0 ? ', '+S0.t : '')+(n ? ', '+n : ''))+'"><b>'+Number(d.slice(8))+'</b><i>'+(S0 ? S0.ic : '')+'</i><span class="mdDots">'+L.map(function(x){ return '<u class="'+(x.kind==='shoot' ? 'film' : x.stage)+'"></u>'; }).concat(O.map(function(){ return '<u class="posted"></u>'; })).slice(0, 4).join('')+'</span></button>'; }
  h+='</div><p class="hint mdKey"><u class="making"></u> '+esc(md_('st_making'))+' <u class="ready"></u> '+esc(md_('st_ready'))+' <u class="posted"></u> '+esc(md_('st_posted'))+' <u class="film"></u> '+esc(md_('s_shoot'))+'</p>';
  var s1=spec.filter(function(x){ return x.date===T.day; })[0], a=on(T.day), b=out[T.day]||[];
  return h+'<div class="mdDay" data-mdday="'+T.day+'"><div class="mdDayH"><b>'+esc(mdDate_(T.day, { weekday:'long' }))+'</b><span>'+esc(mdDate_(T.day))+'</span>'+(s1 ? '<em class="mdSpec">'+s1.ic+' '+esc(s1.t)+'</em>' : '')+(T.day>=today ? '<button class="mdPlus" data-md="new||'+T.day+'" aria-label="'+esc(md_('addDay',{d:mdDate_(T.day)}))+'">＋</button>' : '')+'</div>'+
    (a.length+b.length ? a.map(mdItemHtml_).join('')+b.map(function(p){ return '<div class="mdAuto">✅ '+mdIcon_(p.page)+' '+esc(p.page.name)+': '+esc(mdCut_(p.text, 60)||md_('noText'))+' <small>'+(p.v!=null ? '👁 '+mdNum_(p.v) : '❤️ '+mdNum_(p.l))+'</small></div>'; }).join('') : '<p class="hint">'+esc(md_('nothing'))+'</p>')+'</div></section>';
}

/* ---------- the bell and the GP Calendar (the boot's `media`) ---------- */
function mdNotifItems_(){
  var M=S.mediaMine, today=mdToday_(), out=[]; if(!M || S.student || S.guest || S.board) return out;
  var btn='<button class="linkbtn" style="width:auto;margin:0;padding:6px 10px" data-gomedia="1">'+esc(md_('open'))+'</button>';
  (M.mine||[]).filter(function(x){ return x.date<=mdAdd_(today, 1) && !(x.kind==='shoot' && x.date<today); }).forEach(function(x){ out.push({ when:x.date<=today ? x.date : today, key:'md|'+x.id+'|'+x.date, text:x.date<today ? '📣 '+md_('b_late',{t:x.title}) : (x.kind==='shoot' ? '🎥 '+md_('b_film',{t:x.title, d:md_(x.date===today ? 'tod' : 'tom')}) : '📣 '+md_('b_post',{t:x.title, d:md_(x.date===today ? 'tod' : 'tom')}))+(x.time ? ' · '+mdClock_(x.time) : '')+(x.place ? ' · '+x.place : ''), actions:btn }); });
  (M.gear||[]).forEach(function(x){ out.push({ when:x.until, key:'mdg|'+x.id+'|'+x.until, text:'📷 '+md_('b_gear',{t:x.name}), actions:'' }); });
  if(M.asks) out.push({ when:M.askAt||today, key:'mda|'+M.asks+'|'+M.askAt, text:'💌 '+md_('b_asks',{n:M.asks}), actions:btn });
  return out;
}
function mdCalEvents_(from, to){
  var M=S.mediaMine; if(!M || S.student) return [];
  return (M.mine||[]).filter(function(x){ return x.date>=from && x.date<=to; }).map(function(x){ return { cal:'media', calName:'GP Media', color:'rose', title:(MD_KIC[x.kind]||'📣')+' '+x.title, where:x.place||'', notes:'', date:x.date, time:x.time||'', endTime:'', allDay:!x.time, endDate:'' }; });
}

/* ---------- a picture of these days, to send to leaders and supporters: drawn on the phone ---------- */
function mdPicMake_(){
  var T=mdT_(), pages=mdPages_(T.page), o=mdTotals_(pages, T.win), from=mdAdd_(mdToday_(), -T.win+1), best=mdPosts_(pages).filter(function(p){ return p.day>=from && p.pic; }).sort(function(a,b){ return b.x-a.x; })[0];
  T.pic={ busy:true }; render();
  var load=function(u){ return new Promise(function(r){ if(!u) return r(null); var i=new Image(), done=function(x){ clearTimeout(tm); r(x); }, tm=setTimeout(function(){ r(null); }, 9000); i.crossOrigin='anonymous'; i.onload=function(){ done(i); }; i.onerror=function(){ done(null); }; i.src=u; }); };
  Promise.all([load(best && best.pic), load(typeof GP_LOGO==='string' ? GP_LOGO : '')]).then(function(im){
    var W=1080, H=1350, c=document.createElement('canvas'), g; c.width=W; c.height=H; g=c.getContext('2d'); var F=getComputedStyle(document.body).fontFamily||'sans-serif', cs=getComputedStyle(document.documentElement);
    var tx=function(s, x, y, size, w, col, al){ g.font=w+' '+size+'px '+F; g.fillStyle=col; g.textAlign=al||'left'; g.fillText(s, x, y); }, box=function(x, y, w, h, r){ g.beginPath(); g.moveTo(x+r, y); g.arcTo(x+w, y, x+w, y+h, r); g.arcTo(x+w, y+h, x, y+h, r); g.arcTo(x, y+h, x, y, r); g.arcTo(x, y, x+w, y, r); g.closePath(); };
    var blue=(cs.getPropertyValue('--mdPicBlue')||'').trim()||'royalblue'; g.fillStyle=blue; g.fillRect(0, 0, W, H);
    var gl=g.createRadialGradient(120, 60, 40, 120, 60, 1100); gl.addColorStop(0, 'rgba(255,255,255,.16)'); gl.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle=gl; g.fillRect(0, 0, W, H);
    tx(T.page==='all' ? 'YWAM GP · GP Media' : pages[0].name, 70, 118, 40, 700, 'white'); tx(md_('picLast',{n:T.win}), 70, 170, 34, 400, 'rgba(255,255,255,.88)');
    if(im[1]) g.drawImage(im[1], W-170, 56, 104, 104);
    tx(Number(o.n).toLocaleString('en-US'), 64, 330, 150, 800, 'white'); tx(md_('followers')+(o.gained>0 ? '  ·  +'+o.gained.toLocaleString('en-US') : ''), 70, 392, 40, 700, 'white');
    var px=70, py=440, pw=W-140, ph=520; g.save(); box(px, py, pw, ph, 36); g.clip(); g.fillStyle='rgba(0,0,0,.2)'; g.fillRect(px, py, pw, ph);
    if(im[0]){ var k=Math.max(pw/im[0].width, ph/im[0].height), iw=im[0].width*k, ih=im[0].height*k; g.drawImage(im[0], px+(pw-iw)/2, py+(ph-ih)*0.3, iw, ih); } g.restore();
    [['views', o.views], ['inter', o.inter], ['posts', o.posts]].filter(function(x){ return x[1]!=null; }).forEach(function(x, i, l){ var w=(pw-24*(l.length-1))/l.length, X=px+i*(w+24); g.fillStyle='white'; box(X, 1000, w, 178, 28); g.fill(); tx(mdNum_(x[1]), X+w/2, 1092, 68, 800, 'rgb(23,21,15)', 'center'); tx(md_(x[0]), X+w/2, 1144, 32, 700, 'rgb(90,85,72)', 'center'); });
    tx(md_('picThanks'), W/2, 1268, 36, 700, 'white', 'center');
    c.toBlob(function(b){ if(!T.pic) return; if(!b){ T.pic=null; showMsg(md_('picNo')); render(); return; } T.pic={ blob:b, url:URL.createObjectURL(b) }; render(); }, 'image/png');
  }).catch(function(){ T.pic=null; showMsg(md_('picNo')); render(); });
}
function mdPicHtml_(){ var P=mdT_().pic; if(!P || !P.url) return ''; return '<div class="scrim" data-md="picShut"></div><div class="gtSheet mdSheet" id="mdPicSheet" role="dialog" aria-label="'+esc(md_('picBtn'))+'"><img src="'+P.url+'" alt="'+esc(md_('picBtn'))+'"><button class="btn" data-md="picShare">'+esc(md_('picShare'))+'</button><button class="btn ghost" data-md="picShut">'+esc(md_('close'))+'</button></div>'; }

/* ---------- a post's sheet ---------- */
function mdRid_(){ return 'md'+Date.now().toString(36)+Math.random().toString(36).slice(2, 8); }
function mdNew_(x){ var T=mdT_(), only=mdPages_(T.page); T.f=Object.assign({ id:'', rid:mdRid_(), title:'', note:'', kind:'reel', stage:'idea', date:'', time:'', who:S.me.id, ok:false, link:'', postId:'', place:'', crew:[], pages:T.page!=='all' && only[0] ? [only[0].id] : [] }, x||{}); T.ai=''; render(); }
function mdOurs_(r){ return r.ministry==='GP Media' || (r.ministries||[]).indexOf('Youth Education|GP Media')>-1 || (r.leads||[]).indexOf('Youth Education|GP Media')>-1; }
function mdTeam_(){ return (S.roster||[]).filter(function(r){ return r.campus===S.me.campus; }).sort(function(a,b){ return (mdOurs_(b)?1:0)-(mdOurs_(a)?1:0) || String(a.name).localeCompare(b.name); }); }
function mdPeopleOpts_(cur, none){ var l=mdTeam_(), opt=function(r){ return '<option value="'+esc(r.id)+'"'+(cur===r.id ? ' selected' : '')+'>'+esc(r.name)+'</option>'; }, a=l.filter(mdOurs_), b=l.filter(function(r){ return !mdOurs_(r); });
  return '<option value="">'+esc(none)+'</option>'+(a.length ? '<optgroup label="GP Media">'+a.map(opt).join('')+'</optgroup>' : '')+'<optgroup label="'+esc(md_('other2'))+'">'+b.map(opt).join('')+'</optgroup>'; }
function mdSheetHtml_(){
  var T=mdT_(), F=T.f; if(!F) return '';
  var film=F.kind==='shoot', lab=function(k, id){ return '<label class="f"'+(id ? ' for="'+id+'"' : '')+'>'+esc(md_(k))+'</label>'; };
  var chips=function(k, l, name){ return '<div class="mdChips" role="group">'+l.map(function(v){ return '<button class="chip'+(F[k]===v ? ' on' : '')+'" data-md="set|'+k+'|'+v+'" aria-pressed="'+(F[k]===v)+'">'+esc(typeof name==='function' ? name(v) : md_(name+v))+'</button>'; }).join('')+'</div>'; };
  var posts=F.stage==='posted' && !film ? mdPosts_(F.pages.length ? T.d.pages.filter(function(p){ return F.pages.indexOf(p.id)>-1; }) : T.d.pages).slice(0, 25) : [], res=F.postId && mdFind_(F.postId), W=(T.d.kit||{}).words||[];
  if(res && !posts.some(function(p){ return p.id===F.postId; })) posts.unshift(res);
  return '<div class="scrim" data-md="shut"></div><div class="gtSheet mdSheet" id="mdSheet" role="dialog" aria-label="'+esc(F.title||md_(film ? 'newShoot' : 'newPost'))+'"><div class="gtDetTop"><button class="gtTool" data-md="shut" aria-label="'+esc(md_('close'))+'">←</button><span class="gtDetList">'+(F.from ? '💌 '+esc(mdFrom_(F.from)) : (film ? '🎥 '+esc(md_('newShoot')) : esc(md_('newPost'))))+'</span>'+(F.id ? '<button class="gtTool" data-md="del" aria-label="'+esc(md_('del'))+'">🗑</button>' : '')+'</div>'+
    lab('f_title','mdF_title')+'<input type="text" id="mdF_title" data-mdin="title" maxlength="140" value="'+esc(F.title)+'">'+
    lab('f_stage')+(film ? chips('stage', ['idea','making','posted'], function(v){ return md_(v==='posted' ? 'st_done' : v==='idea' ? 'st_idea' : 'st_plan'); }) : chips('stage', MD_STAGES, 'st_'))+
    (posts.length ? lab('f_post','mdF_post')+'<select id="mdF_post" data-mdin="postId"><option value="">'+esc(md_('f_postNo'))+'</option>'+posts.map(function(p){ return '<option value="'+esc(p.id)+'"'+(F.postId===p.id ? ' selected' : '')+'>'+esc(mdDate_(p.day)+' · '+p.page.name+' · '+(mdCut_(p.text, 40)||md_('s_'+p.kind)))+'</option>'; }).join('')+'</select>'+(res ? '<div class="mdRes">'+mdNumsHtml_(res)+(res.x>=1.5 && !res.young ? '<b class="mdHot in">'+esc(md_('times',{x:mdX_(res.x)}))+'</b>' : '')+'</div>' : '') : '')+
    (film ? '' : lab('f_kind')+chips('kind', MD_KINDS, 's_')+(T.d.pages.length ? lab('f_pages')+'<div class="mdChips" role="group">'+T.d.pages.map(function(p){ var on=F.pages.indexOf(p.id)>-1; return '<button class="chip'+(on ? ' on' : '')+'" data-md="pg|'+esc(p.id)+'" aria-pressed="'+on+'">'+mdIcon_(p)+esc(p.name)+'</button>'; }).join('')+'</div>' : ''))+
    '<div class="dateRow"><div>'+lab('f_date','mdF_date')+'<input type="date" id="mdF_date" data-mdin="date" value="'+esc(F.date)+'"></div><div>'+lab('f_time','mdF_time')+'<input type="time" id="mdF_time" data-mdin="time" value="'+esc(F.time)+'"></div></div>'+
    (film ? lab('f_place','mdF_place')+'<input type="text" id="mdF_place" data-mdin="place" maxlength="120" value="'+esc(F.place||'')+'">'+lab('f_crew','mdF_crew')+(F.crew.length ? '<div class="mdChips">'+F.crew.map(function(id){ return '<button class="chip on" data-md="crewRm|'+esc(id)+'">'+esc(mdName_(id))+' ×</button>'; }).join('')+'</div>' : '')+'<select id="mdF_crew" data-mdin="crewAdd">'+mdPeopleOpts_('', md_('f_crew'))+'</select>'
      : lab('f_who','mdF_who')+'<select id="mdF_who" data-mdin="who">'+mdPeopleOpts_(F.who, md_('nobody'))+'</select>')+
    '<label class="f" for="mdF_note">'+esc(md_(film ? 'f_noteS' : 'f_note'))+'</label><textarea id="mdF_note" data-mdin="note" rows="'+(film ? 4 : 6)+'" maxlength="3000">'+esc(F.note)+'</textarea>'+
    (film ? '' : '<div class="mdCapRow">'+(T.d.ai ? '<button class="btn small ghost" data-md="ai"'+(T.ai==='busy' ? ' disabled' : '')+'>'+esc(md_(T.ai==='busy' ? 'aiBusy' : 'ai'))+'</button>' : '')+'<button class="btn small ghost" data-md="cap">📋 '+esc(md_('copyCap'))+'</button></div>'+(W.length ? '<div class="mdChips" aria-label="'+esc(md_('useWords'))+'">'+W.map(function(w){ return '<button class="chip" data-md="addWords|'+esc(w.id)+'">＋ '+esc(w.name)+'</button>'; }).join('')+'</div>' : '')+(T.d.ai ? '<p class="hint">'+esc(md_('aiHint'))+'</p>' : ''))+
    '<p class="hint">'+esc(md_('child'))+'</p><button class="mdOk'+(F.ok ? ' on' : '')+'" role="checkbox" aria-checked="'+!!F.ok+'" data-md="ok"><span aria-hidden="true">'+(F.ok ? '✓' : '')+'</span>'+esc(md_('f_ok'))+'</button>'+
    '<button class="btn mdSaveBtn" data-md="save"'+(T.busy==='save' ? ' disabled' : '')+'>'+esc(md_('save'))+'</button></div>';
}
function mdFrom_(f){ return md_('storyBy',{name:f.name, min:f.ministry ? t(f.ministry) : ''}).replace(/, $/,''); }

/* ---------- Gear ---------- */
function mdGearIc_(n){ n=String(n).toLowerCase(); return /mic|audio|sound|មីក្រូ/.test(n) ? '🎙️' : /drone/.test(n) ? '🚁' : /tripod|gimbal|stand|ជើង/.test(n) ? '🔭' : /light|led|ភ្លើង/.test(n) ? '💡' : /card|ssd|drive|disk/.test(n) ? '💾' : /batter|charg/.test(n) ? '🔋' : /laptop|mac|computer/.test(n) ? '💻' : /phone/.test(n) ? '📱' : /lens|កញ្ចក់/.test(n) ? '🔍' : '📷'; }
function mdKfHtml_(list){
  var F=mdT_().kf; if(!F || F.list!==list) return ''; var inp=function(k, ph, max, area){ return area ? '<textarea data-mdkf="'+k+'" rows="4" maxlength="'+max+'" placeholder="'+esc(md_(ph))+'" aria-label="'+esc(md_(ph))+'">'+esc(F[k]||'')+'</textarea>' : '<input type="text" data-mdkf="'+k+'" maxlength="'+max+'" placeholder="'+esc(md_(ph))+'" aria-label="'+esc(md_(ph))+'" value="'+esc(F[k]||'')+'">'; };
  return '<div class="mdKf" id="mdKf">'+inp('name', list==='gear' ? 'gName' : list==='links' ? 'lName' : 'wName', 80)+(list==='gear' ? inp('note','gNote',200)+'<button class="mdOk'+(F.broken ? ' on' : '')+'" role="checkbox" aria-checked="'+!!F.broken+'" data-md="kBroken"><span aria-hidden="true">'+(F.broken ? '✓' : '')+'</span>'+esc(md_('isBroken'))+'</button>' : list==='links' ? inp('url','lUrl',400)+'<p class="hint">'+esc(md_('noPw'))+'</p>' : inp('text','wText',1200,true))+
    '<div class="btnRow"><button class="btn small" data-md="kSave">'+esc(md_('save'))+'</button><button class="btn small ghost" data-md="kShut">'+esc(md_('cancel'))+'</button>'+(F.id ? '<button class="btn small ghost" data-md="kDel">🗑 '+esc(md_('del'))+'</button>' : '')+'</div></div>';
}
function mdKitHtml_(){
  var g=mdGate_(); if(g) return g;
  var T=mdT_(), K=T.d.kit||{ gear:[], links:[], words:[] }, today=mdToday_(), F=T.kf, h='<div class="mdPage" id="mdKit">';
  var add=function(list, k){ return F && F.list===list && !F.id ? mdKfHtml_(list) : '<button class="linkbtn inline mdKAdd" data-md="kNew|'+list+'">＋ '+esc(md_(k))+'</button>'; }, ed=function(list, x){ return '<button class="linkbtn inline" data-md="kEd|'+list+'|'+esc(x.id)+'">'+esc(md_('edit'))+'</button>'; };
  var out=function(x){ return x.out ? (x.until && x.until<today ? 0 : 1) : x.broken ? 2 : 3; };
  h+='<section class="card" id="mdGear"><h3>📷 '+esc(md_('gear'))+'</h3><p class="hint">'+esc(md_(K.gear.length ? 'gearSub' : 'gearNo'))+'</p>'+K.gear.slice().sort(function(a,b){ return out(a)-out(b) || String(a.name).localeCompare(b.name); }).map(function(x){
    if(F && F.id===x.id) return mdKfHtml_('gear'); var late=x.out && x.until && x.until<today, tk=T.take && T.take.id===x.id;
    return '<div class="mdGearRow'+(x.out ? ' out' : '')+(late ? ' late' : '')+'" data-mdgear="'+esc(x.id)+'"><span class="mdGearIc" aria-hidden="true">'+mdGearIc_(x.name)+'</span><div><b>'+esc(x.name)+'</b><small>'+(x.out ? esc(md_('has',{name:x.whoName, d:mdDate_(x.out)}))+(x.until ? ' · <span class="mdDue">'+esc(md_(late ? 'overdue' : 'due',{d:mdDate_(x.until)}))+'</span>' : '') : x.broken ? '<span class="mdDue">'+esc(md_('broken'))+'</span>' : esc(md_('onShelf')))+(x.note ? ' · '+esc(x.note) : '')+'</small>'+ed('gear', x)+'</div>'+
      (x.out ? '<button class="btn small" data-md="gBack|'+esc(x.id)+'">'+esc(md_('back'))+'</button>' : tk ? '' : '<button class="btn small ghost" data-md="gTake|'+esc(x.id)+'">'+esc(md_('take'))+'</button>')+
      (tk ? '<div class="mdKf mdTake"><label class="f" for="mdTakeWho">'+esc(md_('takeWho'))+'</label><select id="mdTakeWho" data-mdtk="who">'+mdPeopleOpts_(T.take.who, md_('nobody'))+'</select><label class="f" for="mdTakeUntil">'+esc(md_('until'))+'</label><input type="date" id="mdTakeUntil" data-mdtk="until" min="'+today+'" value="'+esc(T.take.until)+'"><div class="btnRow"><button class="btn small" data-md="gTakeGo">'+esc(md_('take'))+'</button><button class="btn small ghost" data-md="gTakeNo">'+esc(md_('cancel'))+'</button></div></div>' : '')+'</div>'; }).join('')+add('gear','addGear')+'</section>';
  h+='<section class="card" id="mdLinks"><h3>📁 '+esc(md_('files'))+'</h3>'+(K.links.length ? '' : '<p class="hint">'+esc(md_('filesNo'))+'</p>')+K.links.map(function(x){ if(F && F.id===x.id) return mdKfHtml_('links');
    return '<div class="mdLinkRow"><a href="'+esc(x.url)+'" target="_blank" rel="noopener noreferrer"><b>'+esc(x.name)+'</b><small>'+esc(x.url.replace(/^https:\/\/(www\.)?/,'').split('/')[0])+' ↗</small></a>'+ed('links', x)+'</div>'; }).join('')+add('links','addLink')+'</section>';
  h+='<section class="card" id="mdWords"><h3>💬 '+esc(md_('words'))+'</h3>'+(K.words.length ? '' : '<p class="hint">'+esc(md_('wordsNo'))+'</p>')+K.words.map(function(x){ if(F && F.id===x.id) return mdKfHtml_('words');
    return '<div class="mdWordRow"><b>'+esc(x.name)+'</b><p>'+esc(x.text)+'</p><button class="linkbtn inline" data-md="wCopy|'+esc(x.id)+'">📋 '+esc(md_('copyCap'))+'</button> '+ed('words', x)+'</div>'; }).join('')+add('words','addWords')+'</section>';
  return h+'</div>';
}
function mdKitCall_(x, done){
  var T=mdT_(); if(T.busy) return; T.busy='kit';
  mdCall_('mediaKit',[x],function(d){ T.busy=''; if(!d || !d.ok){ showMsg(md_(d && d.err==='bad_link' ? 'badLink' : d && d.err==='taken' ? 'taken' : d && (d.err==='no_name' || d.err==='empty') ? 'needAll' : 'failed')); if(d && d.err==='taken'){ T.take=null; T.d=null; } return; } done(); }, function(){ T.busy=''; showMsg(md_('failed')); });
}
function mdCopyText_(v, say){ v=String(v||'').trim(); if(!v) return; if(navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(v).then(function(){ showMsg(say); }, function(){ gpCopyText_(v); }); else gpCopyText_(v); }
function mdSave_(x, done){
  var T=mdT_(); if(T.busy) return; T.busy='save';
  mdCall_('mediaSave',[x],function(d){ T.busy=''; if(!d || !d.ok){ showMsg(md_('failed')); return; } done(); }, function(){ T.busy=''; showMsg(md_('failed')); });
}
function mdCaption_(){
  var T=mdT_(), F=T.f, id=Array.from(crypto.getRandomValues(new Uint8Array(16))).map(function(b){ return ('0'+b.toString(16)).slice(-2); }).join(''), t0=Date.now();
  if(!F || T.ai==='busy') return; if(!String(F.title+F.note).trim()){ showMsg(md_('needTitle')); return; }
  T.ai='busy'; render(); var p={ title:F.title, note:F.note, kind:F.kind };
  var done=function(d){ if(T.f!==F) return; T.ai=''; if(d && d.ok && (d.km || d.en)) F.note=[d.km, d.en, (d.tags||[]).join(' ')].filter(Boolean).join('\n\n')+(F.note ? '\n\n———\n'+F.note : '').slice(0, 1200); else showMsg(md_(d && d.err==='day_limit' ? 'aiDay' : 'aiNo')); render(); };
  var poll=function(){ if(T.f!==F) return; if(Date.now()-t0>75000) return done(null); run('voiceResult',[S.auth.user,S.auth.pin,id],function(d){ if(d && d.pending) setTimeout(poll, S.mdPollMs||2000); else done(d); }, function(){ setTimeout(poll, 3000); }); };
  fetch('/.netlify/functions/voice-background', { method:'POST', headers:{ 'Content-Type':'application/json' }, body:JSON.stringify({ kind:'caption', user:S.auth.user, pin:S.auth.pin, id:id, payload:p }) })
    .then(function(r){ if(r.status===202 || r.ok) setTimeout(poll, S.mdPollMs||2000); else run('mediaCaption',[S.auth.user,S.auth.pin,p], done, function(){ done(null); }); }, function(){ done(null); });
}

/* ---------- a story, from anyone ---------- */
var _mdS=null;
function mdStoryOpen_(){ _mdS=_mdS||{ title:'', note:'', ok:false, film:false, date:'', time:'', place:'', rid:mdRid_() }; mdStoryDraw_(); setTimeout(function(){ var e=document.getElementById('mdS_title'), now=document.activeElement; if(e && !(now && now.closest && now.closest('#mdStory'))) e.focus(); }, 60); }
function mdStoryDraw_(){
  var r=document.getElementById('mdRoot'); if(!r){ r=document.createElement('div'); r.id='mdRoot'; document.body.appendChild(r); } if(!_mdS){ r.innerHTML=''; return; }
  var x=_mdS, f=x.film;
  r.innerHTML='<div class="scrim" data-md="sShut"></div><div class="gtSheet" id="mdStory" role="dialog" aria-label="'+esc(md_('mStory'))+'"><h3 style="margin-top:0">🎬 GP Media</h3><p class="hint">'+esc(md_('sIntro'))+'</p><div class="mdSeg" role="group">'+[[0,'💌 '+md_('sTell')],[1,'🎥 '+md_('sFilm')]].map(function(b){ var on=!!b[0]===!!f; return '<button data-md="sFilm|'+b[0]+'" class="'+(on ? 'on' : '')+'" aria-pressed="'+on+'">'+esc(b[1])+'</button>'; }).join('')+'</div>'+
    '<label class="f" for="mdS_title">'+esc(md_(f ? 'sFilmT' : 'sTitle'))+'</label><input type="text" id="mdS_title" data-mds="title" maxlength="140" value="'+esc(x.title)+'">'+
    (f ? '<div class="dateRow"><div><label class="f" for="mdS_date">'+esc(md_('f_date'))+'</label><input type="date" id="mdS_date" data-mds="date" value="'+esc(x.date)+'"></div><div><label class="f" for="mdS_time">'+esc(md_('f_time'))+'</label><input type="time" id="mdS_time" data-mds="time" value="'+esc(x.time)+'"></div></div><label class="f" for="mdS_place">'+esc(md_('f_place'))+'</label><input type="text" id="mdS_place" data-mds="place" maxlength="120" value="'+esc(x.place)+'">' : '')+
    '<label class="f" for="mdS_note">'+esc(md_(f ? 'sFilmN' : 'sNote'))+'</label><textarea id="mdS_note" data-mds="note" rows="4" maxlength="3000">'+esc(x.note)+'</textarea><p class="hint">'+esc(md_('child'))+'</p><button class="mdOk'+(x.ok ? ' on' : '')+'" role="checkbox" aria-checked="'+x.ok+'" data-md="sOk"><span aria-hidden="true">'+(x.ok ? '✓' : '')+'</span>'+esc(md_('f_ok'))+'</button>'+
    '<div class="btnRow"><button class="btn" data-md="sSend"'+(x.busy ? ' disabled' : '')+'>'+esc(md_('send'))+'</button><button class="btn ghost" data-md="sShut">'+esc(md_('cancel'))+'</button></div></div>';
}
function mdStorySend_(){
  var x=_mdS; if(!x || x.busy) return; if(!x.title.trim()){ showMsg(md_('needTitle')); return; } x.busy=true; mdStoryDraw_();
  var bad=function(d){ x.busy=false; mdStoryDraw_(); showMsg(md_(d && d.err==='day_limit' ? 'sMany' : 'failed')); };
  run('mediaStory',[S.auth.user,S.auth.pin,{ title:x.title, note:x.note, ok:x.ok, film:x.film, date:x.date, time:x.time, place:x.place, rid:x.rid }],function(d){ if(!d || !d.ok) return bad(d); _mdS=null; mdStoryDraw_(); showMsg(md_('sent')); mdT_().d=null; }, bad);
}

/* ---------- taps and typing ---------- */
document.addEventListener('input', function(e){
  var a=e.target && e.target.getAttribute && e.target.getAttribute('data-mds'); if(a && _mdS){ _mdS[a]=e.target.value; return; }
  var T=mdT_(); a=e.target && e.target.getAttribute && e.target.getAttribute('data-mdkf'); if(a && T.kf){ T.kf[a]=e.target.value; return; } a=e.target && e.target.getAttribute && e.target.getAttribute('data-mdtk'); if(a && T.take){ T.take[a]=e.target.value; return; }
  a=e.target && e.target.getAttribute && e.target.getAttribute('data-mdin'); if(!a) return; if(a==='goalV') T.goalV=e.target.value; else if(a==='crewAdd'){ if(T.f && e.target.value && T.f.crew.indexOf(e.target.value)===-1 && T.f.crew.length<8) T.f.crew.push(e.target.value); render(); } else if(T.f){ T.f[a]=e.target.value; if(a==='postId') render(); }
});
function mdTipShow_(b){ var el=document.getElementById('mdTip'), c=document.getElementById('mdChart'); if(!el || !c) return; c.querySelectorAll('.mdBar.on').forEach(function(x){ x.classList.remove('on'); }); if(!b){ el.hidden=true; return; }
  var x=c.querySelector('.mdBar[data-mdi="'+b.getAttribute('data-mdtip')+'"]'); if(x) x.classList.add('on'); el.textContent=b.getAttribute('data-t'); el.hidden=false; var r=b.getBoundingClientRect(), C=c.getBoundingClientRect(), w=el.offsetWidth; el.style.left=Math.max(0, Math.min(C.width-w, r.left-C.left+r.width/2-w/2))+'px'; }
['pointerover','focusin','pointerdown'].forEach(function(n){ document.addEventListener(n, function(e){ var b=e.target && e.target.closest && e.target.closest('[data-mdtip]'); if(b) mdTipShow_(b); else if(n==='pointerdown' || (n==='pointerover' && !(e.target.closest && e.target.closest('#mdChart')))) { var t0=document.getElementById('mdTip'); if(t0 && !t0.hidden) mdTipShow_(null); } }); });
document.addEventListener('click', function(e){
  if(e.target && e.target.closest && e.target.closest('[data-gomedia]')){ gpTap(); S.bellOpen=false; if(typeof renderNotifPanel==='function') renderNotifPanel(); S.view='ministry'; S.mmBrowseDept='Youth Education'; S.mmBrowseMinistry='GP Media'; S.mmTab='mediaplan'; render(); window.scrollTo(0,0); return; }
  var b=e.target && e.target.closest ? e.target.closest('[data-md]') : null; if(!b) return;
  var a=b.getAttribute('data-md').split('|'), op=a[0], T=mdT_(), F=T.f, top=function(){ render(); window.scrollTo(0,0); }; gpTap();
  if(op==='load'){ T.err=''; T.d=null; render(); }
  else if(op==='read') mdRefresh_();
  else if(op==='win'){ T.win=Number(a[1]); T.n=4; render(); }
  else if(op==='page'){ T.page=a[1]; T.n=4; render(); }
  else if(op==='metric'){ T.metric=a[1]; render(); }
  else if(op==='sort'){ T.sort=a[1]; T.n=4; render(); }
  else if(op==='more'){ T.n+=6; render(); }
  else if(op==='copy') mdCopy_();
  else if(op==='tab'){ S.mmTab=a[1]; top(); }
  else if(op==='wk'){ T.wk+=Number(a[1]); render(); }
  else if(op==='goal'){ T.goal=true; T.goalV=''; render(); }
  else if(op==='goalSave') mdSave_({ goal:Number(T.goalV!=='' ? T.goalV : T.d.goal)||0 }, function(){ T.goal=false; });
  else if(op==='new') mdNew_(Object.assign({}, a[1] ? { pages:[a[1]] } : {}, a[2] ? { date:a[2], stage:'making' } : {}));
  else if(op==='score'){ S.mmTab='numbers'; top(); }
  else if(op==='look'){ T.look=a[1]; render(); }
  else if(op==='mo'){ T.mo+=Number(a[1]); render(); }
  else if(op==='day'){ T.day=a[1]; render(); }
  else if(op==='spec'){ var sx=mdSpecial_(a[1], a[1])[0]; if(sx) mdNew_({ title:sx.ic+' '+sx.t, date:sx.date, stage:'making' }); }
  else if(op==='pic') mdPicMake_();
  else if(op==='picShut'){ if(T.pic && T.pic.url) URL.revokeObjectURL(T.pic.url); T.pic=null; render(); }
  else if(op==='picShare' && T.pic && T.pic.blob) dutyShare(T.pic.blob, 'gp-media-'+mdToday_()+'.png', 'GP Media');
  else if(op==='shoot') mdNew_({ kind:'shoot', stage:'making', pages:[], crew:[S.me.id], who:'' });
  else if(op==='crewRm' && F){ F.crew=F.crew.filter(function(id){ return id!==a[1]; }); render(); }
  else if(op==='addWords' && F){ var ww=T.d.kit.words.filter(function(x){ return x.id===a[1]; })[0]; if(ww){ var pt=F.note.split('\n———\n'); pt[0]=(pt[0].trim()+'\n\n'+ww.text).trim(); F.note=pt.join('\n———\n').slice(0, 3000); render(); } }
  else if(op==='kNew'){ T.kf={ list:a[1], id:'', name:'', note:'', url:'', text:'', broken:false }; render(); var k1=document.querySelector('#mdKf input'); if(k1) k1.focus(); }
  else if(op==='kEd'){ var kx=T.d.kit[a[1]].filter(function(x){ return x.id===a[2]; })[0]; if(kx){ T.kf=Object.assign({ list:a[1] }, kx); render(); } }
  else if(op==='kShut'){ T.kf=null; render(); }
  else if(op==='kBroken' && T.kf){ T.kf.broken=!T.kf.broken; render(); }
  else if(op==='kSave' && T.kf){ var kr={ name:T.kf.name, note:T.kf.note, url:T.kf.url, text:T.kf.text, broken:T.kf.broken }; if(T.kf.id) kr.id=T.kf.id; mdKitCall_({ list:T.kf.list, rec:kr }, function(){ T.kf=null; }); }
  else if(op==='kDel' && T.kf){ if(!gpAsk_(md_('delK',{t:T.kf.name}))) return; mdKitCall_({ list:T.kf.list, rec:{ id:T.kf.id, remove:true } }, function(){ T.kf=null; }); }
  else if(op==='gTake'){ T.take={ id:a[1], who:S.me.id, until:'' }; render(); }
  else if(op==='gTakeNo'){ T.take=null; render(); }
  else if(op==='gTakeGo' && T.take) mdKitCall_({ take:T.take.id, who:T.take.who, until:T.take.until }, function(){ T.take=null; });
  else if(op==='gBack') mdKitCall_({ back:a[1] }, function(){});
  else if(op==='wCopy'){ var wc=T.d.kit.words.filter(function(x){ return x.id===a[1]; })[0]; if(wc) mdCopyText_(wc.text, md_('copiedCap')); }
  else if(op==='sFilm' && _mdS){ _mdS.film=a[1]==='1'; mdStoryDraw_(); }
  else if(op==='like'){ var p=mdFind_(a[1]); if(p) mdNew_({ title:mdCut_(p.text, 90), kind:p.kind, pages:[p.page.id], link:p.url }); }
  else if(op==='start'){ var s=MD_START[Number(a[1])]; mdNew_({ title:LANG==='km' ? s[2] : s[1], kind:s[3] }); }
  else if(op==='event'){ var ev=S.calHome.events.filter(function(x){ return x.date>=mdToday_(); })[Number(a[1])]; if(ev) mdNew_({ title:mdCut_(ev.title, 120), date:ev.date, kind:'photo', stage:'making' }); }
  else if(op==='open'){ var it=mdItem_(a[1]); if(it) mdNew_(Object.assign({}, it, { pages:(it.pages||[]).slice(), crew:(it.crew||[]).slice(), place:it.place||'' })); }
  else if(op==='shut'){ T.f=null; render(); }
  else if(op==='set' && F){ F[a[1]]=a[2]; if(a[1]==='stage' && a[2]==='posted' && !F.date) F.date=mdToday_(); render(); }
  else if(op==='pg' && F){ var i=F.pages.indexOf(a[1]); if(i>-1) F.pages.splice(i, 1); else F.pages.push(a[1]); render(); }
  else if(op==='ok' && F){ F.ok=!F.ok; render(); }
  else if(op==='ai') mdCaption_();
  else if(op==='cap' && F) mdCopyText_(F.note.split('\n———\n')[0], md_('copiedCap'));
  else if(op==='save' && F){
    if(!String(F.title).trim()){ showMsg(md_('needTitle')); return; }
    var was=F.id && mdItem_(F.id), hit=F.stage==='posted' && !(was && was.stage==='posted'), x={ title:F.title, note:F.note, kind:F.kind, stage:F.stage, date:F.date, time:F.time, who:F.who, ok:F.ok, link:F.link, postId:F.stage==='posted' ? F.postId : '', pages:F.pages, place:F.place, crew:F.crew }; if(F.id) x.id=F.id; else x.rid=F.rid;
    mdSave_(x, function(){ T.f=null; showMsg(md_('saved')); if(hit && typeof gpConfetti==='function') gpConfetti(); });
  }
  else if(op==='del' && F){ if(!gpAsk_(md_('delQ'))) return; mdSave_({ id:F.id, remove:true }, function(){ T.f=null; }); }
  else if(op==='sShut'){ _mdS=null; mdStoryDraw_(); }
  else if(op==='sOk' && _mdS){ _mdS.ok=!_mdS.ok; mdStoryDraw_(); }
  else if(op==='sSend') mdStorySend_();
});
