/* ==================== Technical: Dashboard, the cleaning and maintenance schedule with every A/C, and Tools (Dec 2026, Uriah) ====================
   "Now work on the technical teams ministry page … Include all a/cs in the base cleaning and maintenance schedule." Plain script, one global
   scope; server: api.js "Technical: every A/C on the base" (opsSave's ac… / tool… / buy ops, opsGet). Data and saving are 65-ops.js's (opsSt_,
   opsSave_, opsGate_); its Projects page stays as it was, and its routine checks are drawn under the A/Cs.
   - **Dashboard** (`tcDashHtml_`, tab `techdash`, the first): what needs someone now, this week's cleaning, the year.
   - **Schedule** (`tcSchedHtml_`, tab `opsmaint`): every A/C as a tile, by place, for one of its two jobs — rinse the filter or a full clean —
     coloured by when it is due; tap as many as were cleaned, then one Done. The next eight weeks, how often, adding A/Cs (the rooms of SR
     Hospitality to tick, or a place and how many), printing it for the wall. Then the routine checks.
   - **Rooms** (`tcRoomsHtml_`, tab `techrooms`): every room SR Hospitality has (its list, never typed again), and in each the toilet, sink and
     drains, and everything electric — lights, fan, plugs and switches, water heater. Seven figures on top (tap one to see it across the base), a
     tile a room, and a room's check: working / fix it / hasn't one, or one tap for "everything works". What needs fixing becomes a repair.
   - **Tools** (`tcToolsHtml_`, tab `techtools`): every power tool and its status (working · needs a service · broken · missing), what to buy, the
     other tools, and who has which.
   Words {en, km} in TC_TX; the Khmer is a draft. One listener on the document: data-tc="op|…". */
var TC_K=['filter','clean'], TC_K_IC={ filter:'💨', clean:'🧼' };
var TC_TX={
  dash:{en:'Dashboard',km:'ផ្ទាំងគ្រប់គ្រង'}, sched:{en:'Schedule',km:'កាលវិភាគ'}, tools:{en:'Tools',km:'ឧបករណ៍'}, jobs:{en:'Jobs',km:'ការងារ'},
  t_jobs:{en:'Jobs to do',km:'ការងារត្រូវធ្វើ'}, t_broken:{en:'A/Cs not working',km:'ម៉ាស៊ីនត្រជាក់ខូច'}, t_week:{en:'A/Cs to clean this week',km:'ម៉ាស៊ីនត្រជាក់ត្រូវលាងសប្តាហ៍នេះ'}, t_checks:{en:'Checks this week',km:'ការត្រួតពិនិត្យសប្តាហ៍នេះ'}, lateN:{en:'{n} late',km:'យឺត {n}'}, onTrack:{en:'on track',km:'ដើរតាមផែនការ'}, allWork:{en:'all working',km:'ដំណើរការទាំងអស់'},
  hero:{en:'{n}% of our A/Cs are on schedule',km:'ម៉ាស៊ីនត្រជាក់ {n}% ទាន់កាលវិភាគ'}, heroSub:{en:'{a} of {b} A/Cs',km:'{a} ក្នុង {b}'}, heroNone:{en:'Let’s put every A/C on the schedule',km:'ដាក់ម៉ាស៊ីនត្រជាក់ទាំងអស់លើកាលវិភាគ'}, heroNoneSub:{en:'Tick the rooms that have one. It takes two minutes.',km:'គូសបន្ទប់ដែលមាន។ ចំណាយតែពីរនាទី។'},
  now:{en:'Needs someone now',km:'ត្រូវការគេឥឡូវ'}, nowNone:{en:'Nothing is waiting. Well done!',km:'គ្មានអ្វីរង់ចាំទេ។ ល្អណាស់!'}, asked:{en:'{who} asked',km:'{who} ស្នើ'}, late:{en:'late by {n} days',km:'យឺត {n} ថ្ងៃ'}, late1:{en:'late by a day',km:'យឺតមួយថ្ងៃ'}, notWork:{en:'A/C not working: {t}',km:'ម៉ាស៊ីនត្រជាក់ខូច៖ {t}'}, since:{en:'since {d}',km:'តាំងពី {d}'}, moreN:{en:'and {n} more',km:'និង {n} ទៀត'}, open:{en:'Open',km:'បើក'}, addJob:{en:'Add a job',km:'បន្ថែមការងារ'},
  week:{en:'This week’s cleaning',km:'ការលាងសប្តាហ៍នេះ'}, weekNone:{en:'No A/C is due this week.',km:'គ្មានម៉ាស៊ីនត្រជាក់ដល់ពេលសប្តាហ៍នេះទេ។'}, seeAll:{en:'Open the schedule',km:'បើកកាលវិភាគ'},
  year:{en:'{y} so far',km:'{y} រហូតមកដល់ពេលនេះ'}, y_done:{en:'jobs finished',km:'ការងារបានបញ្ចប់'}, y_hours:{en:'hours of work',km:'ម៉ោងធ្វើការ'}, y_ac:{en:'A/C cleanings',km:'ការលាងម៉ាស៊ីនត្រជាក់'}, y_checks:{en:'checks',km:'ការត្រួតពិនិត្យ'}, buyN:{en:'{n} to buy',km:'ត្រូវទិញ {n}'}, lentN:{en:'tools lent out: {n}',km:'ឧបករណ៍ឲ្យគេខ្ចី៖ {n}'},
  acs:{en:'Every A/C on the base',km:'ម៉ាស៊ីនត្រជាក់ទាំងអស់នៅមូលដ្ឋាន'}, acsHow:{en:'Tap the ones you cleaned, then tap Done.',km:'ចុចលើអ្វីដែលអ្នកបានលាង រួចចុចរួចរាល់។'}, filter:{en:'Rinse the filter',km:'លាងតម្រង'}, clean:{en:'Full clean',km:'លាងទាំងស្រុង'}, filterDone:{en:'filters rinsed',km:'តម្រងបានលាង'}, due:{en:'due',km:'ដល់ពេល'}, lateK:{en:'Late',km:'យឺត'}, soonK:{en:'This week',km:'សប្តាហ៍នេះ'}, okK:{en:'Fine',km:'ល្អ'}, brokenK:{en:'Not working',km:'ខូច'}, d0:{en:'today',km:'ថ្ងៃនេះ'}, dn:{en:'in {n} d',km:'{n} ថ្ងៃទៀត'}, dl:{en:'{n} d late',km:'យឺត {n} ថ្ងៃ'}, noPlace:{en:'Other places',km:'កន្លែងផ្សេង'}, pickLate:{en:'Pick all that are due ({n})',km:'ជ្រើសទាំងអស់ដែលដល់ពេល ({n})'},
  doneN:{en:'Done: {n} A/Cs',km:'រួចរាល់៖ {n}'}, done1:{en:'Done: 1 A/C',km:'រួចរាល់៖ ១'}, today:{en:'Today',km:'ថ្ងៃនេះ'}, yest:{en:'Yesterday',km:'ម្សិលមិញ'}, clear:{en:'Clear',km:'សម្អាត'}, saved:{en:'Saved. Next time it is due is on the schedule.',km:'បានរក្សាទុក។ ពេលបន្ទាប់មាននៅលើកាលវិភាគ។'}, undo:{en:'Undo',km:'មិនធ្វើវិញ'}, undone:{en:'Taken back',km:'បានដកវិញ'}, lastN:{en:'Last: {d}, {who}',km:'ចុងក្រោយ៖ {d}, {who}'}, neverN:{en:'Not done yet. First due {d}',km:'មិនទាន់ធ្វើ។ ដល់ពេលដំបូង {d}'}, nextN:{en:'next {d}',km:'បន្ទាប់ {d}'},
  broke:{en:'It isn’t working',km:'វាមិនដំណើរការ'}, brokeQ:{en:'What is wrong? (water dripping, no cold air…)',km:'មានបញ្ហាអ្វី? (ទឹកស្រក់ មិនត្រជាក់…)'}, brokeGo:{en:'Make it a repair',km:'បង្កើតការជួសជុល'}, brokeYes:{en:'It is in Jobs now',km:'វានៅក្នុងការងារហើយ'}, works:{en:'It works again',km:'វាដំណើរការវិញហើយ'}, edit:{en:'Edit',km:'កែ'}, save:{en:'Save',km:'រក្សាទុក'}, cancel:{en:'Cancel',km:'បោះបង់'}, del:{en:'Take off the list',km:'ដកចេញពីបញ្ជី'}, delQ:{en:'Take {t} off the list? Its history goes too.',km:'ដក {t} ចេញ? ប្រវត្តិរបស់វាក៏បាត់ដែរ។'}, nm:{en:'Name or room',km:'ឈ្មោះ ឬបន្ទប់'}, pl:{en:'Building or place',km:'អគារ ឬកន្លែង'}, nt:{en:'Note: brand, size, where the switch is',km:'កំណត់ចំណាំ៖ ម៉ាក ទំហំ កុងតាក់នៅឯណា'}, hist:{en:'What was done',km:'អ្វីដែលបានធ្វើ'},
  noSig:{en:'No signal here',km:'គ្មានសេវាទូរស័ព្ទនៅទីនេះ'}, noSigSub:{en:'You can still check rooms. They are kept on this phone and send by themselves later. This page is as it was last time.',km:'អ្នកនៅតែអាចពិនិត្យបន្ទប់បាន។ វារក្សាទុកក្នុងទូរស័ព្ទនេះ ហើយផ្ញើដោយខ្លួនឯងពេលក្រោយ។ ទំព័រនេះគឺដូចលើកមុន។'}, wait:{en:'On this phone',km:'ក្នុងទូរស័ព្ទនេះ'}, wait1:{en:'1 room waits for a signal',km:'បន្ទប់ 1 កំពុងរង់ចាំសេវា'}, waitN:{en:'{n} rooms wait for a signal',km:'បន្ទប់ {n} កំពុងរង់ចាំសេវា'},
  badNewer:{en:'Someone checked this room after you, so theirs was kept. Look at it again if something needs fixing.',km:'មាននរណាម្នាក់បានពិនិត្យបន្ទប់នេះក្រោយអ្នក ដូច្នេះរក្សារបស់គេ។ សូមមើលម្តងទៀតបើមានអ្វីត្រូវជួសជុល។'}, badGone:{en:'This room is no longer on Hospitality’s list.',km:'បន្ទប់នេះលែងមានក្នុងបញ្ជីផ្នែកទទួលភ្ញៀវហើយ។'}, badSent:{en:'This check could not be sent. Please check the room again.',km:'មិនអាចផ្ញើការពិនិត្យនេះបានទេ។ សូមពិនិត្យបន្ទប់ម្តងទៀត។'}, gotIt:{en:'Got it',km:'យល់ហើយ'}, tryNow:{en:'Try now',km:'សាកល្បងឥឡូវ'}, trying:{en:'Trying…',km:'កំពុងសាកល្បង…'}, savedP:{en:'{t} is saved on this phone. It sends by itself when there is a signal.',km:'បានរក្សាទុក {t} ក្នុងទូរស័ព្ទនេះ។ វាផ្ញើដោយខ្លួនឯងពេលមានសេវា។'},
  rooms:{en:'Rooms',km:'បន្ទប់'}, rTitle:{en:'Every room on the base',km:'បន្ទប់ទាំងអស់នៅមូលដ្ឋាន'}, rHow:{en:'Tap a room to check it. The rooms come from SR Hospitality.',km:'ចុចលើបន្ទប់ដើម្បីពិនិត្យ។ បន្ទប់មកពី SR Hospitality។'}, rNone:{en:'No rooms yet. Once Hospitality adds its rooms in SR Hospitality, they show here.',km:'មិនទាន់មានបន្ទប់ទេ។ ពេលផ្នែកបដិសណ្ឋារកិច្ចបន្ថែមបន្ទប់ក្នុង SR Hospitality វានឹងបង្ហាញនៅទីនេះ។'},
  toilet:{en:'Toilet',km:'បង្គន់'}, sink:{en:'Sink',km:'ឡាបូ'}, drain:{en:'Drains',km:'លូបង្ហូរទឹក'}, light:{en:'Lights',km:'អំពូលភ្លើង'}, fan:{en:'Fan',km:'កង្ហារ'}, plug:{en:'Plugs and switches',km:'ព្រីភ្លើង និងកុងតាក់'}, heater:{en:'Water heater',km:'ម៉ាស៊ីនទឹកក្តៅ'}, water:{en:'Water',km:'ទឹក'}, elec:{en:'Electric',km:'អគ្គិសនី'},
  r_ok:{en:'Working',km:'ដំណើរការ'}, r_fix:{en:'Fix it',km:'ត្រូវជួសជុល'}, r_none:{en:'Hasn’t one',km:'គ្មាន'}, rFixN:{en:'{n} to fix',km:'ត្រូវជួសជុល {n}'}, rOkN:{en:'{n} working',km:'ដំណើរការ {n}'}, rOf:{en:'{a} of {b} checked',km:'បានពិនិត្យ {a} ក្នុង {b}'}, rNew:{en:'not checked',km:'មិនទាន់ពិនិត្យ'}, rNewK:{en:'Not checked yet',km:'មិនទាន់ពិនិត្យ'}, rDue:{en:'check again',km:'ពិនិត្យម្តងទៀត'}, rFixK:{en:'Needs fixing',km:'ត្រូវជួសជុល'}, rNa:{en:'none here',km:'គ្មាននៅទីនេះ'}, rAll:{en:'Show everything',km:'បង្ហាញទាំងអស់'},
  rEmpty:{en:'Its beds are free tonight',km:'គ្រែទំនេរយប់នេះ'}, rFull:{en:'Someone is staying here. Knock first.',km:'មានគេស្នាក់នៅ។ សូមគោះទ្វារជាមុន។'}, rWhat:{en:'What is wrong with it?',km:'មានបញ្ហាអ្វី?'}, rGood:{en:'Everything works',km:'ដំណើរការទាំងអស់'}, rSave:{en:'Save this room',km:'រក្សាទុកបន្ទប់នេះ'}, rNext:{en:'Save, next room',km:'រក្សាទុក បន្ទប់បន្ទាប់'}, rLeft:{en:'{n} not answered yet',km:'មិនទាន់ឆ្លើយ {n}'}, rLast:{en:'Last checked {d} by {who}',km:'ពិនិត្យចុងក្រោយ {d} ដោយ {who}'}, rSaved:{en:'{t}: saved',km:'{t}៖ បានរក្សាទុក'}, rSavedFix:{en:'{t}: saved. {n} in Jobs to fix',km:'{t}៖ បានរក្សាទុក។ ត្រូវជួសជុល {n} នៅក្នុងការងារ'}, rNothing:{en:'Say how something is first.',km:'សូមប្រាប់ស្ថានភាពអ្វីមួយជាមុនសិន។'}, rEvery:{en:'How often should each room be checked?',km:'គួរពិនិត្យបន្ទប់នីមួយៗញឹកញាប់ប៉ុណ្ណា?'}, rWeek:{en:'Room checks',km:'ការពិនិត្យបន្ទប់'}, rClear:{en:'nothing wrong',km:'គ្មានបញ្ហា'}, rFixT:{en:'{t}: {s}',km:'{t}៖ {s}'}, rCopy:{en:'Copy what needs fixing',km:'ចម្លងអ្វីដែលត្រូវជួសជុល'}, y_rooms:{en:'rooms to fix',km:'បន្ទប់ត្រូវជួសជុល'},
  weeks:{en:'The next eight weeks',km:'ប្រាំបីសប្តាហ៍ខាងមុខ'}, wk0:{en:'This week',km:'សប្តាហ៍នេះ'}, wkOf:{en:'Week of {d}',km:'សប្តាហ៍ {d}'}, wkNone:{en:'Nothing due',km:'គ្មានអ្វីដល់ពេល'}, how:{en:'How often',km:'ញឹកញាប់ប៉ុណ្ណា'}, print:{en:'Print for the wall',km:'បោះពុម្ពបិទជញ្ជាំង'}, printT:{en:'A/C cleaning and maintenance schedule',km:'កាលវិភាគលាង និងថែទាំម៉ាស៊ីនត្រជាក់'}, printed:{en:'Printed {d}',km:'បោះពុម្ព {d}'}, col_ac:{en:'A/C',km:'ម៉ាស៊ីនត្រជាក់'}, col_last:{en:'Last',km:'ចុងក្រោយ'}, col_next:{en:'Next',km:'បន្ទាប់'}, col_sign:{en:'Done (sign)',km:'រួចរាល់ (ហត្ថលេខា)'},
  add:{en:'Add A/Cs',km:'បន្ថែមម៉ាស៊ីនត្រជាក់'}, addRooms:{en:'Rooms from SR Hospitality. Untick any without an A/C.',km:'បន្ទប់ពី SR Hospitality។ ដោះធីកបន្ទប់ដែលគ្មាន។'}, addAll:{en:'All',km:'ទាំងអស់'}, addNone:{en:'None',km:'គ្មាន'}, addPlace:{en:'Another place (office, cafe, chapel…)',km:'កន្លែងផ្សេង (ការិយាល័យ ហាងកាហ្វេ…)'}, addHow:{en:'How many there?',km:'មានប៉ុន្មាន?'}, addGo:{en:'Add {n} A/Cs',km:'បន្ថែម {n}'}, addGo1:{en:'Add 1 A/C',km:'បន្ថែម ១'}, addSpread:{en:'The first cleanings are spread out over the weeks, so they never all come at once.',km:'ការលាងដំបូងត្រូវបានចែកតាមសប្តាហ៍ ដើម្បីកុំឲ្យមកព្រមគ្នា។'}, added:{en:'Added. They are on the schedule.',km:'បានបន្ថែម។ វានៅលើកាលវិភាគ។'},
  e14:{en:'2 weeks',km:'២ សប្តាហ៍'}, e30:{en:'Every month',km:'រាល់ខែ'}, e60:{en:'2 months',km:'២ ខែ'}, e90:{en:'3 months',km:'៣ ខែ'}, e182:{en:'6 months',km:'៦ ខែ'}, e365:{en:'Every year',km:'រាល់ឆ្នាំ'}, checks:{en:'Other checks around the base',km:'ការត្រួតពិនិត្យផ្សេងទៀតនៅមូលដ្ឋាន'},
  lentSub:{en:'Lending one? Tap it, so nobody goes looking.',km:'ឲ្យគេខ្ចី? ចុចវា ដើម្បីកុំឲ្យគេរក។'}, lentNo:{en:'Ladders, hammers, keys: list them here, once.',km:'ជណ្តើរ ញញួរ សោ៖ សរសេរនៅទីនេះម្តង។'}, shelf:{en:'In the workshop',km:'នៅរោងជាង'}, has:{en:'{name} has it, since {d}',km:'{name} យកវា តាំងពី {d}'}, by:{en:'back by {d}',km:'ត្រឡប់ត្រឹម {d}'}, was:{en:'was due {d}',km:'ត្រូវត្រឡប់ {d}'}, lend:{en:'Lend it',km:'ឲ្យខ្ចី'}, back:{en:'It is back',km:'យកមកវិញហើយ'}, who:{en:'Who is taking it?',km:'អ្នកណាយកវា?'}, nobody:{en:'Choose someone',km:'ជ្រើសម្នាក់'}, until:{en:'Back by (if you know)',km:'ត្រឡប់នៅថ្ងៃ (បើដឹង)'}, taken:{en:'Somebody already has it.',km:'មានគេយកវារួចហើយ។'}, toolNew:{en:'Add a tool',km:'បន្ថែមឧបករណ៍'}, toolNm:{en:'Which tool?',km:'ឧបករណ៍ណា?'}, toolNt:{en:'Note (where it lives)',km:'កំណត់ចំណាំ (ទុកនៅឯណា)'},
  power:{en:'Power tools',km:'ឧបករណ៍ប្រើភ្លើង'}, powerNo:{en:'Tap each one we have. Then every tool shows if it works.',km:'ចុចលើអ្វីដែលយើងមាន។ រួចឧបករណ៍នីមួយៗបង្ហាញថាវាដំណើរការឬអត់។'}, powerSum:{en:'{a} of {b} working',km:'ដំណើរការ {a} ក្នុង {b}'}, powerAdd:{en:'Tap to add one we have',km:'ចុចដើម្បីបន្ថែមអ្វីដែលយើងមាន'}, hand:{en:'Other tools',km:'ឧបករណ៍ផ្សេងទៀត'}, isPower:{en:'It is a power tool',km:'វាជាឧបករណ៍ប្រើភ្លើង'}, st:{en:'Status',km:'ស្ថានភាព'},
  s_ok:{en:'Working',km:'ដំណើរការ'}, s_service:{en:'Needs a service',km:'ត្រូវថែទាំ'}, s_broken:{en:'Broken',km:'ខូច'}, s_lost:{en:'Missing',km:'បាត់'}, stSince:{en:'since {d}, {who}',km:'តាំងពី {d}, {who}'}, toolBad:{en:'{t}: {s}',km:'{t}៖ {s}'},
  buy:{en:'To buy',km:'ត្រូវទិញ'}, buyNo:{en:'Nothing to buy. Add bulbs, pipes or gas the moment you run low.',km:'គ្មានអ្វីត្រូវទិញ។ បន្ថែមអំពូល បំពង់ ឬហ្គាស ពេលជិតអស់។'}, buyNm:{en:'What do we need?',km:'យើងត្រូវការអ្វី?'}, buyQ:{en:'How many',km:'ប៉ុន្មាន'}, bought:{en:'Bought lately',km:'បានទិញថ្មីៗ'}, needNm:{en:'Write what it is first.',km:'សូមសរសេរវាជាអ្វីជាមុនសិន។'}, copyBuy:{en:'Copy the list',km:'ចម្លងបញ្ជី'}, copied:{en:'Copied',km:'បានចម្លង'}, delT:{en:'Take “{t}” off?',km:'ដក «{t}» ចេញ?'}, add1:{en:'Add',km:'បន្ថែម'}
};
function tc_(k, v){ var x=TC_TX[k]||{ en:k }, s=LANG==='km' && x.km ? x.km : x.en; Object.keys(v||{}).forEach(function(i){ s=s.split('{'+i+'}').join(v[i]); }); return s; }
var TC_POWER=[['Drill','ម៉ាស៊ីនខួង'],['Impact driver','ម៉ាស៊ីនមួលវីស'],['Hammer drill','ម៉ាស៊ីនខួងបេតុង'],['Angle grinder','ម៉ាស៊ីនកាត់ដែក'],['Circular saw','រណារវង់'],['Jigsaw','រណារឆ្គង'],['Mitre saw','រណារកាត់មុំ'],['Sander','ម៉ាស៊ីនខាត់'],['Welder','ម៉ាស៊ីនផ្សារ'],['Air compressor','ម៉ាស៊ីនខ្យល់'],['Pressure washer','ម៉ាស៊ីនបាញ់ទឹក'],['Generator','ម៉ាស៊ីនភ្លើង'],['Chainsaw','រណារយន្ត'],['Grass cutter','ម៉ាស៊ីនកាត់ស្មៅ'],['Vacuum','ម៉ាស៊ីនបូមធូលី']];
S.tc={ st:'', k:'filter', sel:{}, on:'', one:'', ed:null, add:null, take:null, tf:null, bn:'', bq:'', why:null, ri:'', rc:null };
function tcTabs_(){ return [['techdash',tc_('dash')],['opsproj',tc_('jobs')],['opsmaint',tc_('sched')],['techrooms',tc_('rooms')],['techtools',tc_('tools')],['numbers',t('Scorecard')]]; }
function tcAdd_(iso, n){ return addDaysISO_(iso, n); }
function tcDays_(a, b){ return Math.round((Date.parse(b)-Date.parse(a))/864e5); }
function tcMon_(iso){ return tcAdd_(iso, -((new Date(iso+'T00:00:00Z').getUTCDay()+6)%7)); }
function tcState_(u, k, today){ if(u.broken) return 'broken'; var n=tcDays_(today, u.due[k]); return n<0 ? 'late' : u.due[k]<=tcAdd_(tcMon_(today), 6) ? 'soon' : 'ok'; }
function tcAcs_(d){ return d.acs||[]; }
function tcCan_(){ var d=opsSt_().d; return !!(d && d.can.write); }
function tcName_(u){ return u.name+(u.place ? ', '+u.place : ''); }
function tcWeekAcs_(d){ var end=tcAdd_(tcMon_(d.today), 6), out=[]; TC_K.forEach(function(k){ tcAcs_(d).forEach(function(u){ if(!u.broken && u.due[k]<=end) out.push({ u:u, k:k, late:u.due[k]<d.today }); }); }); return out; }
/* a name list by place: "Old Base: 101, 102 · Cafe: 1" */
function tcGroup_(l){ var g={}, o=[]; l.forEach(function(u){ var p=u.place||tc_('noPlace'); if(!g[p]){ g[p]=[]; o.push(p); } g[p].push(u.name); }); return o.map(function(p){ return p+': '+g[p].join(', '); }).join(' · '); }

/* ---------- Dashboard ---------- */
function tcDashHtml_(){
  var g=opsGate_(); if(g) return g;
  var d=opsSt_().d, A=tcAcs_(d), today=d.today, wkEnd=tcAdd_(tcMon_(today), 6), W=tcWeekAcs_(d), can=d.can.write;
  var jobs=d.projects.filter(function(p){ return p.status!=='done'; }).concat(d.tasks.filter(function(x){ return !x.done; })), lateJ=jobs.filter(function(x){ return x.due && x.due<today; }).length, broken=A.filter(function(u){ return u.broken; });
  var checks=d.maint.filter(function(m){ return m.due<=wkEnd; }), lateC=checks.filter(function(m){ return m.due<today; }).length, uniq={}; W.forEach(function(x){ uniq[x.u.id]=x.late||uniq[x.u.id]||false; });
  var nW=Object.keys(uniq).length, lateA=A.filter(function(u){ return !u.broken && TC_K.some(function(k){ return u.due[k]<today; }); }).length, okA=A.filter(function(u){ return !u.broken && TC_K.every(function(k){ return u.due[k]>=today; }); }).length, pct=A.length ? Math.round(okA/A.length*100) : 0;
  var h='<div class="mdPage tcPage" id="tcDash">'+tcNoSigHtml_(d);
  h+='<section class="hero mdHero tcHero" id="tcHero"><div class="mdHeroIn"><small>🔧 '+esc(t('Technical'))+'</small>'+(A.length ? '<p class="tcHeroT">'+esc(tc_('hero',{n:pct}))+'</p><small>'+esc(tc_('heroSub',{a:okA, b:A.length}))+'</small>' : '<p class="tcHeroT">'+esc(tc_('heroNone'))+'</p><small>'+esc(tc_('heroNoneSub'))+'</small>'+(can ? '<button class="btn tcHeroB" data-tc="goAdd">❄️ '+esc(tc_('add'))+'</button>' : ''))+'</div>'+
    (A.length ? '<div class="tcRing" style="--p:'+pct+'" aria-hidden="true"><b>'+pct+'<i>%</i></b></div>' : '')+'</section>';
  var tile=function(k, ic, n, sub, bad, go){ return '<button data-tc="go|'+go+'" data-tctile="'+k+'" class="'+(bad ? 'bad' : '')+'"><small>'+ic+' '+esc(tc_('t_'+k))+'</small><b>'+n+'</b><i class="mdDelta '+(bad ? 'down' : 'up')+'">'+esc(sub)+'</i></button>'; };
  h+='<div class="mdStats tcTiles">'+tile('jobs','🔨', jobs.length, lateJ ? tc_('lateN',{n:lateJ}) : tc_('onTrack'), lateJ, 'opsproj')+tile('broken','❄️', broken.length, broken.length ? tc_('since',{d:opsDate_(broken.map(function(u){ return u.broken.at; }).sort()[0])}) : tc_('allWork'), broken.length, 'opsproj')+
    tile('week','🧼', nW, lateA ? tc_('lateN',{n:lateA}) : tc_('onTrack'), lateA, 'opsmaint')+tile('checks','📋', checks.length, lateC ? tc_('lateN',{n:lateC}) : tc_('onTrack'), lateC, 'opsmaint')+'</div>';
  /* what needs someone, worst first */
  var N=[], lateTxt=function(x){ var n=tcDays_(x, today); return n===1 ? tc_('late1') : tc_('late',{n:n}); };
  broken.forEach(function(u){ N.push({ o:0, ic:'❄️', t:tc_('notWork',{t:tcName_(u)}), s:tc_('since',{d:opsDate_(u.broken.at)})+(u.broken.note ? ' · '+u.broken.note : ''), go:'opsproj' }); });
  tcRooms_(d).forEach(function(r){ var l=tcRFix_(r); if(l.length) N.push({ o:0.5, ic:TC_RI_IC[l[0]], t:tc_('rFixT',{t:tcName_({ name:r.name, place:r.place }), s:l.map(function(k){ return tc_(k).toLowerCase(); }).join(', ')}), s:tc_('since',{d:opsDate_(l.map(function(k){ return r.items[k].at; }).sort()[0])})+(r.items[l[0]].note ? ' · '+r.items[l[0]].note : ''), room:r.id }); });
  jobs.filter(function(x){ return !/^A\/C not working:/.test(x.title||''); }).forEach(function(x){ if(x.request) N.push({ o:1, ic:'🙋', t:x.title, s:tc_('asked',{who:x.from||'?'}), go:'opsproj' }); else if(x.due && x.due<today) N.push({ o:2, ic:'🔨', t:x.title, s:lateTxt(x.due), go:'opsproj' }); });
  d.maint.filter(function(m){ return m.last && m.due<today; }).forEach(function(m){ N.push({ o:3, ic:'📋', t:m.name, s:lateTxt(m.due)+(m.area ? ' · '+m.area : ''), go:'opsmaint' }); });
  (d.tools||[]).filter(function(x){ return x.out && x.until && x.until<today; }).forEach(function(x){ N.push({ o:4, ic:'🧰', t:x.name, s:x.whoName+' · '+tc_('was',{d:opsDate_(x.until)}), go:'techtools' }); });
  (d.tools||[]).filter(function(x){ return x.st && x.st!=='ok'; }).forEach(function(x){ N.push({ o:x.power ? 3.5 : 5, ic:tcToolIc_(x.name), t:tc_('toolBad',{t:x.name, s:tc_('s_'+x.st).toLowerCase()}), s:tc_('stSince',{d:opsDate_(x.stAt), who:String(x.stBy||'').split(' ')[0]}), go:'techtools' }); });
  N.sort(function(a,b){ return a.o-b.o; });
  h+='<section class="card" id="tcNow"><div class="mdHd"><h3>⚡ '+esc(tc_('now'))+'</h3>'+(can ? '<button class="linkbtn inline" data-tc="go|opsproj">＋ '+esc(tc_('addJob'))+'</button>' : '')+'</div>'+(N.length ? N.slice(0,6).map(function(x){ return '<button class="mdTipRow tcRow" data-tc="'+(x.room ? 'goRoom|'+esc(x.room) : 'go|'+x.go)+'"><span class="mdTipIc" aria-hidden="true">'+x.ic+'</span><p>'+esc(x.t)+'<small>'+esc(x.s)+'</small></p><span aria-hidden="true">›</span></button>'; }).join('')+(N.length>6 ? '<p class="hint">'+esc(tc_('moreN',{n:N.length-6}))+'</p>' : '') : '<p class="hint">✅ '+esc(tc_('nowNone'))+'</p>')+'</section>';
  if(A.length) h+='<section class="card" id="tcWeek"><h3>🧼 '+esc(tc_('week'))+'</h3>'+(W.length ? TC_K.map(function(k){ var l=W.filter(function(x){ return x.k===k; }).map(function(x){ return x.u; }); return l.length ? '<div class="mdTipRow"><span class="mdTipIc" aria-hidden="true">'+TC_K_IC[k]+'</span><p>'+esc(tc_(k))+' · '+l.length+'<small>'+esc(tcGroup_(l))+'</small></p></div>' : ''; }).join('') : '<p class="hint">✅ '+esc(tc_('weekNone'))+'</p>')+'<button class="btn small ghost" data-tc="go|opsmaint">'+esc(tc_('seeAll'))+'</button></section>';
  if(tcRooms_(d).length) h+='<section class="card" id="tcRoomsCard"><div class="mdHd"><h3>🚪 '+esc(tc_('rooms'))+'</h3><small>'+esc(tc_('rOf',{a:tcRooms_(d).filter(function(r){ return r.last; }).length, b:tcRooms_(d).length}))+'</small></div>'+tcRSumHtml_(d)+'</section>';
  var buy=(d.buy||[]).filter(function(b){ return !b.done; }).length, out=(d.tools||[]).filter(function(x){ return x.out; }).length;
  h+=mdScoreHtml_()+'<section class="card" id="tcYear"><h3>📈 '+esc(tc_('year',{y:d.year}))+'</h3><div class="tcYear">'+[[d.done,'y_done'],[d.hours,'y_hours'],[d.acDone||0,'y_ac'],[d.checks,'y_checks']].map(function(x){ return '<span><b>'+opsN_(x[0])+'</b>'+esc(tc_(x[1]))+'</span>'; }).join('')+'</div>'+(d.goal ? '<p class="hint">'+esc(op_('goal',{d:d.done, g:d.goal}))+'</p><div class="mdTrack big"><i style="width:'+Math.min(100, d.done/d.goal*100)+'%"></i></div>' : '')+
    (buy || out ? '<button class="linkbtn inline" data-tc="go|techtools">🛒 '+esc([buy ? tc_('buyN',{n:buy}) : '', out ? tc_('lentN',{n:out}) : ''].filter(Boolean).join(' · '))+' ›</button>' : '')+'</section>';
  return h+'</div>';
}

/* ---------- Schedule: the A/Cs ---------- */
function tcSchedHtml_(){
  var g=opsGate_(); if(g) return g;
  var T=S.tc, d=opsSt_().d, A=tcAcs_(d), k=T.k, can=d.can.write, today=d.today, h='<div class="mdPage tcPage" id="tcSched">';
  h+='<section class="card" id="tcAcs"><div class="mdHd"><h3>❄️ '+esc(tc_('acs'))+(A.length ? ' · '+A.length : '')+'</h3></div>';
  if(!A.length) h+='<p class="hint">'+esc(tc_('heroNoneSub'))+'</p>';
  else {
    h+='<div class="mdSeg" role="group">'+TC_K.map(function(x){ var n=A.filter(function(u){ return tcState_(u, x, today)==='late'; }).length; return '<button data-tc="k|'+x+'" class="'+(k===x ? 'on' : '')+'" aria-pressed="'+(k===x)+'">'+TC_K_IC[x]+' '+esc(tc_(x))+(n ? ' <b class="tcN">'+n+'</b>' : '')+'</button>'; }).join('')+'</div>'+
      (can ? '<p class="hint tcHow">'+esc(tc_('acsHow'))+'</p>' : '')+'<p class="hint tcKey">'+[['late','lateK'],['soon','soonK'],['ok','okK'],['broken','brokenK']].map(function(x){ return '<u class="'+x[0]+'"></u> '+esc(tc_(x[1])); }).join(' ')+'</p>';
    var P=[], by={}; A.forEach(function(u){ var p=u.place||''; if(!by[p]){ by[p]=[]; P.push(p); } by[p].push(u); });
    P.sort(function(a,b){ return a===b ? 0 : !a ? 1 : !b ? -1 : a.localeCompare(b); }).forEach(function(p){
      h+='<div class="tcPlace"><b>'+esc(p||tc_('noPlace'))+'</b><div class="tcGrid">'+by[p].sort(function(a,b){ return a.name.localeCompare(b.name, undefined, { numeric:true }); }).map(function(u){ var s=tcState_(u, k, today), n=tcDays_(today, u.due[k]), on=!!T.sel[u.id];
        return '<button class="tcAc '+s+(on ? ' on' : '')+'" data-tc="pick|'+esc(u.id)+'" aria-pressed="'+on+'" data-tcac="'+esc(u.id)+'"><b>'+esc(u.name)+'</b><small>'+(on ? '✓' : s==='broken' ? '🔧' : esc(n===0 ? tc_('d0') : n<0 ? tc_('dl',{n:-n}) : tc_('dn',{n:n})))+'</small></button>'; }).join('')+'</div></div>'; });
    var sel=A.filter(function(u){ return T.sel[u.id]; }), dueL=A.filter(function(u){ var s=tcState_(u, k, today); return s==='late' || s==='soon'; });
    if(can && !sel.length && dueL.length>1) h+='<button class="btn small ghost" data-tc="pickDue">'+esc(tc_('pickLate',{n:dueL.length}))+'</button>';
    if(sel.length===1) h+=tcOneHtml_(sel[0], d, can);
    if(can && sel.length){ var yes=tcAdd_(today, -1), on=T.on||today; h+='<div class="tcBar" id="tcBar"><div class="mdChips"><button class="chip'+(on===today ? ' on' : '')+'" data-tc="on|'+today+'">'+esc(tc_('today'))+'</button><button class="chip'+(on===yes ? ' on' : '')+'" data-tc="on|'+yes+'">'+esc(tc_('yest'))+'</button><input type="date" aria-label="'+esc(tc_('today'))+'" data-tcin="on" max="'+today+'" value="'+esc(on)+'"></div><div class="tcBarGo"><button class="btn" data-tc="done">'+TC_K_IC[k]+' '+esc(sel.length===1 ? tc_('done1') : tc_('doneN',{n:sel.length}))+'</button><button class="btn ghost" data-tc="clear" aria-label="'+esc(tc_('clear'))+'">✕</button></div></div>'; }
  }
  h+=(can ? tcAddHtml_(d) : '')+'</section>';
  if(A.length){
    /* the weeks ahead, each job laid out by when it comes round again */
    var mon=tcMon_(today); h+='<section class="card" id="tcWeeks"><h3>📅 '+esc(tc_('weeks'))+'</h3>';
    for(var i=0; i<8; i++){ var a=tcAdd_(mon, i*7), b=tcAdd_(a, 6), rows=TC_K.map(function(x){ var l=A.filter(function(u){ if(u.broken) return false; var due=u.due[x]<today ? today : u.due[x]; while(due<a) due=tcAdd_(due, d.acEvery[x]); return due<=b; }); return l.length ? '<p>'+TC_K_IC[x]+' '+esc(tc_(x))+' · '+l.length+'<small>'+esc(tcGroup_(l))+'</small></p>' : ''; }).join('')+
        [tcRooms_(d).filter(function(r){ if(!r.last) return false; var due=r.due<today ? today : r.due; while(due<a) due=tcAdd_(due, d.roomEvery); return due<=b; })].map(function(l){ return l.length ? '<p>🚪 '+esc(tc_('rWeek'))+' · '+l.length+'<small>'+esc(tcGroup_(l))+'</small></p>' : ''; }).join('')+
        d.maint.filter(function(m){ var due=m.due<today ? today : m.due; while(due<a) due=tcAdd_(due, m.every); return due<=b; }).map(function(m){ return '<p>📋 '+esc(m.name)+(m.area ? '<small>'+esc(m.area)+'</small>' : '')+'</p>'; }).join('');
      h+='<div class="tcWk"><b>'+esc(i===0 ? tc_('wk0') : tc_('wkOf',{d:opsDate_(a)}))+'</b><div>'+(rows || '<p class="hint">'+esc(tc_('wkNone'))+'</p>')+'</div></div>'; }
    h+='<button class="btn small ghost" data-tc="print">🖨️ '+esc(tc_('print'))+'</button></section>';
    if(can) h+='<section class="card" id="tcEvery"><h3>🔁 '+esc(tc_('how'))+'</h3>'+[['filter',[14,30,60,90]],['clean',[90,182,365]]].map(function(x){ return '<label class="f">'+TC_K_IC[x[0]]+' '+esc(tc_(x[0]))+'</label><div class="mdChips" role="group">'+x[1].map(function(n){ var on=d.acEvery[x[0]]===n; return '<button class="chip'+(on ? ' on' : '')+'" data-tc="every|'+x[0]+'|'+n+'" aria-pressed="'+on+'">'+esc(tc_('e'+n))+'</button>'; }).join('')+'</div>'; }).join('')+'</section>';
  }
  return h+'<h3 class="tcMore">📋 '+esc(tc_('checks'))+'</h3>'+opsMaintHtml_()+(A.length ? tcPrintHtml_(d) : '')+'</div>';
}
/* one A/C: when each job was last done, its history, and what to do when it breaks */
function tcOneHtml_(u, d, can){
  var T=S.tc, E=T.ed && T.ed.id===u.id ? T.ed : null, inp=function(k, ph, n){ return '<input type="text" data-tced="'+k+'" maxlength="'+n+'" placeholder="'+esc(tc_(ph))+'" aria-label="'+esc(tc_(ph))+'" value="'+esc(E[k]||'')+'">'; };
  if(E) return '<div class="mdKf" id="tcOne">'+inp('name','nm',40)+inp('place','pl',60)+inp('note','nt',300)+'<div class="btnRow"><button class="btn small" data-tc="edSave">'+esc(tc_('save'))+'</button><button class="btn small ghost" data-tc="edNo">'+esc(tc_('cancel'))+'</button><button class="btn small ghost" data-tc="acDel">🗑 '+esc(tc_('del'))+'</button></div></div>';
  var h='<div class="mdKf" id="tcOne"><b class="tcOneT">'+esc(tcName_(u))+'</b>'+(u.note ? '<p class="hint">'+esc(u.note)+'</p>' : '')+TC_K.map(function(k){ return '<p>'+TC_K_IC[k]+' <b>'+esc(tc_(k))+'</b><small>'+esc(u.last[k] ? tc_('lastN',{d:opsDate_(u.last[k]), who:String(u.lastBy[k]||'').split(' ')[0]})+' · '+tc_('nextN',{d:opsDate_(u.due[k])}) : tc_('neverN',{d:opsDate_(u.due[k])}))+'</small></p>'; }).join('');
  if(u.broken) h+='<p>🔧 <b>'+esc(tc_('brokenK'))+'</b><small>'+esc(tc_('since',{d:opsDate_(u.broken.at)})+(u.broken.note ? ' · '+u.broken.note : ''))+'</small></p>';
  if(u.log.length) h+='<details><summary>'+esc(tc_('hist'))+' · '+u.log.length+'</summary>'+u.log.map(function(l){ return '<p class="tcLog">'+TC_K_IC[l.k]+' '+esc(opsDate_(l.date))+' · '+esc(l.byName||'')+'</p>'; }).join('')+'</details>';
  if(can) h+=T.why!=null && !u.broken ? '<input type="text" data-tcin="why" maxlength="300" placeholder="'+esc(tc_('brokeQ'))+'" aria-label="'+esc(tc_('brokeQ'))+'" value="'+esc(T.why)+'"><div class="btnRow"><button class="btn small" data-tc="brokeGo">'+esc(tc_('brokeGo'))+'</button><button class="btn small ghost" data-tc="brokeNo">'+esc(tc_('cancel'))+'</button></div>'
    : '<div class="btnRow">'+(u.broken ? '<button class="btn small" data-tc="fixed">✓ '+esc(tc_('works'))+'</button>' : '<button class="btn small ghost" data-tc="broke">🔧 '+esc(tc_('broke'))+'</button>')+'<button class="btn small ghost" data-tc="ed">'+esc(tc_('edit'))+'</button></div>';
  return h+'</div>';
}
function tcAddList_(d){ var F=S.tc.add, out=(d.rooms||[]).filter(function(r){ return F.off.indexOf(r.id)===-1; }).map(function(r){ return { name:r.name, place:r.place, roomId:r.id }; }), p=String(F.place||'').trim(), n=Math.max(1, Math.min(20, Math.round(Number(F.n)||1))); if(p) for(var i=1; i<=n; i++) out.push({ name:n===1 ? p : p+' '+i, place:'', roomId:'' }); return out; }
function tcAddHtml_(d){
  var F=S.tc.add; if(!F) return '<button class="'+(tcAcs_(d).length ? 'linkbtn inline mdKAdd' : 'btn')+'" data-tc="add" id="tcAddOpen">＋ '+esc(tc_('add'))+'</button>';
  var R=d.rooms||[], P=[], n=tcAddList_(d).length; R.forEach(function(r){ if(P.indexOf(r.place)===-1) P.push(r.place); });
  return '<div class="mdKf" id="tcAdd">'+(R.length ? '<p class="hint">'+esc(tc_('addRooms'))+'</p><div class="mdChips"><button class="linkbtn inline" data-tc="addAll">'+esc(tc_('addAll'))+'</button><button class="linkbtn inline" data-tc="addNone">'+esc(tc_('addNone'))+'</button></div>'+P.map(function(p){ return '<b>'+esc(p||tc_('noPlace'))+'</b><div class="mdChips">'+R.filter(function(r){ return r.place===p; }).map(function(r){ var on=F.off.indexOf(r.id)===-1; return '<button class="chip'+(on ? ' on' : '')+'" data-tc="room|'+esc(r.id)+'" aria-pressed="'+on+'">'+(on ? '✓ ' : '')+esc(r.name)+'</button>'; }).join('')+'</div>'; }).join('') : '')+
    '<label class="f" for="tcAddPl">'+esc(tc_('addPlace'))+'</label><input type="text" id="tcAddPl" data-tcadd="place" maxlength="40" value="'+esc(F.place)+'"><label class="f" for="tcAddN">'+esc(tc_('addHow'))+'</label><input type="number" id="tcAddN" inputmode="numeric" min="1" max="20" data-tcadd="n" value="'+esc(F.n)+'">'+
    '<p class="hint">'+esc(tc_('addSpread'))+'</p><div class="btnRow"><button class="btn small" id="tcAddGo" data-tc="addGo"'+(n ? '' : ' disabled')+'>'+esc(n===1 ? tc_('addGo1') : tc_('addGo',{n:n}))+'</button><button class="btn small ghost" data-tc="addShut">'+esc(tc_('cancel'))+'</button></div></div>';
}
/* for the wall: on paper only */
function tcPrintHtml_(d){
  return '<div class="tcPrint" id="tcPrint" aria-hidden="true"><h2>'+esc(tc_('printT'))+'</h2><p>'+esc(((CAMPUSES.filter(function(c){ return c.id===S.me.campus; })[0])||{}).name||'')+' · '+esc(tc_('printed',{d:opsDate_(d.today)}))+' · '+TC_K.map(function(k){ return esc(tc_(k))+': '+esc(tc_('e'+d.acEvery[k])); }).join(' · ')+'</p><table><tr><th>'+esc(tc_('col_ac'))+'</th>'+TC_K.map(function(k){ return '<th>'+esc(tc_(k))+'<br>'+esc(tc_('col_last'))+'</th><th>'+esc(tc_('col_next'))+'</th><th>'+esc(tc_('col_sign'))+'</th>'; }).join('')+'</tr>'+
    tcAcs_(d).slice().sort(function(a,b){ return (a.place||'~').localeCompare(b.place||'~') || a.name.localeCompare(b.name, undefined, { numeric:true }); }).map(function(u){ return '<tr><td>'+esc(tcName_(u))+(u.broken ? ' 🔧' : '')+'</td>'+TC_K.map(function(k){ return '<td>'+esc(u.last[k] ? opsDate_(u.last[k]) : '—')+'</td><td>'+esc(opsDate_(u.due[k]))+'</td><td></td>'; }).join('')+'</tr>'; }).join('')+'</table></div>';
}

/* ---------- Rooms ---------- */
var TC_RI=['toilet','sink','drain','light','fan','plug','heater'], TC_RI_IC={ toilet:'🚽', sink:'🚰', drain:'🌀', light:'💡', fan:'🪭', plug:'🔌', heater:'🚿' }, TC_RG=[['water','💧',['toilet','sink','drain']],['elec','⚡',['light','fan','plug','heater']]];
/* No signal in the back rooms (Dec 2026): the page as it was is kept on the phone (tcKeep_), a check is saved there and sends by
   itself (01-core.js's queue, one a room) and shows on the wall at once. If someone checked the room after it, it says so instead of
   writing over theirs. */
function tcKeepKey_(){ return 'tech:'+((S.me && S.me.campus)||''); }
function tcKeep_(d){ if(d.can && d.can.write) gpKeepPut_(tcKeepKey_(), d); }
function tcKept_(){ var e=gpKeep_(tcKeepKey_(), 45*864e5), d=e && e.d; return d && d.roomChecks ? Object.assign({}, d, { kept:true, today:gpTodayBase_() }) : null; }
GP_ON_SIGNAL.push(function(){ if(S.view!=='ministry' || !S.ops || opsKind_(opsSel_())!=='tech') return; var st=opsSt_(); if(st.d && st.d.kept) opsLoad_(true); });
function tcWait_(){ return gpQueueMine_('room:'+((S.me && S.me.campus)||'')+'|'); }
function tcSent_(d){ if(!d || !d.ok || !d.roomChecks || !S.ops || opsKind_(opsSel_())!=='tech') return; opsSt_().d=d; tcKeep_(d); if(S.view==='ministry') render(); }
function tcWaitDay_(x){ return new Date(Date.parse(x.when)+7*36e5).toISOString().slice(0,10); }
function tcRooms_(d){
  var L=d.roomChecks||[], W=tcWait_().filter(function(i){ return !i.bad; }); if(!W.length) return L;
  return L.map(function(r){ var w=W.filter(function(i){ return i.args[5].roomId===r.id; })[0]; if(!w) return r; var x=w.args[5], day=tcWaitDay_(x), it=Object.assign({}, r.items);
    Object.keys(x.items).forEach(function(k){ var was=r.items[k]; it[k]={ st:x.items[k], at:was && was.st===x.items[k] ? was.at : day, note:x.notes[k]||'' }; });
    return Object.assign({}, r, { items:it, wait:true }, TC_RI.every(function(k){ return x.items[k]; }) ? { last:day, lastBy:S.me.name||'', due:tcAdd_(day, d.roomEvery) } : {}); });
}
function tcNoSigHtml_(d){
  var W=tcWait_(), nm=function(i){ var r=(d.roomChecks||[]).filter(function(x){ return x.id===i.args[5].roomId; })[0]; return r ? tcName_(r) : '?'; }, B=W.filter(function(i){ return i.bad; }), n=W.length-B.length; if(!d.kept && !W.length) return '';
  return '<section class="card" id="tcNoSig"><h3>📶 '+esc(d.kept ? tc_('noSig') : tc_('wait'))+'</h3>'+(d.kept ? '<p class="hint">'+esc(tc_('noSigSub'))+'</p>' : '')+(n ? '<p>📱 '+esc(tc_(n===1 ? 'wait1' : 'waitN',{n:n}))+'</p>' : '')+
    B.map(function(i){ return '<div class="mdTipRow" data-tcbad><span class="mdTipIc" aria-hidden="true">⚠️</span><p>'+esc(nm(i))+'<small>'+esc(tc_(i.bad==='newer' ? 'badNewer' : i.bad==='not_found' ? 'badGone' : 'badSent'))+'</small></p><button class="btn small ghost" data-tc="wOk|'+W.indexOf(i)+'">'+esc(tc_('gotIt'))+'</button></div>'; }).join('')+
    '<button class="linkbtn inline" data-tc="wGo">'+esc(tc_('tryNow'))+' ›</button></section>';
}
function tcRFix_(r){ return TC_RI.filter(function(k){ return r.items[k] && r.items[k].st==='fix'; }); }
function tcRSort_(l){ return l.slice().sort(function(a,b){ return String(a.place).localeCompare(b.place) || a.name.localeCompare(b.name, undefined, { numeric:true }); }); }
/* a room's colour: for one thing (k), or for the room */
function tcRState_(r, k, today){ if(k){ var i=r.items[k]; return !i ? 'none' : i.st==='fix' ? 'late' : i.st==='none' ? 'none' : 'ok'; } return tcRFix_(r).length ? 'late' : !r.last ? 'none' : r.due<today ? 'soon' : 'ok'; }
/* the seven things across the base */
function tcRSumHtml_(d){
  var R=tcRooms_(d);
  return TC_RG.map(function(g){ return '<div class="tcRG"><b>'+g[1]+' '+esc(tc_(g[0]))+'</b><div class="tcRS">'+g[2].map(function(k){
    var c={ ok:0, fix:0 }; R.forEach(function(r){ var i=r.items[k]; if(i && c[i.st]!=null) c[i.st]++; }); var on=S.mmTab==='techrooms' && S.tc.ri===k, st=c.fix ? 'broken' : c.ok ? 'ok' : 'none';
    return '<button class="'+st+(on ? ' on' : '')+'" data-tc="ri|'+k+'" data-tcri="'+k+'" aria-pressed="'+on+'"><i aria-hidden="true">'+TC_RI_IC[k]+'</i><span>'+esc(tc_(k))+'<small>'+esc(c.fix ? tc_('rFixN',{n:c.fix}) : c.ok ? tc_('rOkN',{n:c.ok}) : tc_('rNew'))+'</small></span></button>'; }).join('')+'</div></div>'; }).join('');
}
function tcRoomsHtml_(){
  var g=opsGate_(); if(g) return g;
  var T=S.tc, d=opsSt_().d, R=tcRSort_(tcRooms_(d)), can=d.can.write, today=d.today, k=T.ri, h='<div class="mdPage tcPage" id="tcRooms">';
  if(!R.length) return h+'<section class="card"><h3>🚪 '+esc(tc_('rTitle'))+'</h3><p class="hint">'+esc(tc_('rNone'))+'</p></section></div>';
  var bad=R.filter(function(r){ return tcRFix_(r).length; });
  h+=tcNoSigHtml_(d)+'<section class="card" id="tcRSum"><div class="mdHd"><h3>🚪 '+esc(tc_('rTitle'))+'</h3><small>'+esc(tc_('rOf',{a:R.filter(function(r){ return r.last; }).length, b:R.length}))+'</small></div>'+tcRSumHtml_(d)+'</section>';
  h+='<section class="card" id="tcRWall"><div class="mdHd"><h3>'+(k ? TC_RI_IC[k]+' '+esc(tc_(k)) : esc(tc_('rooms'))+' · '+R.length)+'</h3>'+(k ? '<button class="linkbtn inline" data-tc="ri|">'+esc(tc_('rAll'))+'</button>' : bad.length ? '<button class="linkbtn inline" data-tc="rCopy">📋 '+esc(tc_('rCopy'))+'</button>' : '')+'</div>'+(can ? '<p class="hint">'+esc(tc_('rHow'))+'</p>' : '')+
    '<p class="hint tcKey">'+[['late','rFixK']].concat(k ? [] : [['soon','rDue']]).concat([['ok','okK'],['none','rNewK']]).map(function(x){ return '<u class="'+x[0]+'"></u> '+esc(tc_(x[1])); }).join(' ')+'</p>';
  var P=[]; R.forEach(function(r){ if(P.indexOf(r.place)===-1) P.push(r.place); });
  P.forEach(function(p){ var L=R.filter(function(r){ return r.place===p; }), open=L.filter(function(r){ return T.rc && T.rc.id===r.id; })[0];
    h+='<div class="tcPlace"><b>'+esc(p||tc_('noPlace'))+'</b><div class="tcGrid">'+L.map(function(r){ var s=tcRState_(r, k, today), F=tcRFix_(r), i=k && r.items[k];
      var sub=k ? (!i ? tc_('rNew') : i.st==='fix' ? tc_('rFixK') : i.st==='none' ? tc_('rNa') : '✓') : F.length ? F.map(function(x){ return TC_RI_IC[x]; }).join('') : s==='none' ? tc_('rNew') : s==='soon' ? tc_('rDue') : '✓';
      return '<button class="tcAc '+s+(open===r ? ' on' : '')+'" data-tc="rOpen|'+esc(r.id)+'" data-tcroom="'+esc(r.id)+'" aria-expanded="'+(open===r)+'" aria-label="'+esc(r.name+': '+(F.length && !k ? F.map(function(x){ return tc_(x); }).join(', ')+' — '+tc_('rFixK') : sub==='✓' ? tc_('okK') : sub))+'"><b>'+esc(r.name)+'</b><small>'+esc(sub)+'</small></button>'; }).join('')+'</div>'+(open ? tcRoomHtml_(open, d, can) : '')+'</div>'; });
  h+='</section>';
  if(can) h+='<section class="card" id="tcREvery"><h3>🔁 '+esc(tc_('rEvery'))+'</h3><div class="mdChips" role="group">'+[30,90,182].map(function(n){ var on=d.roomEvery===n; return '<button class="chip'+(on ? ' on' : '')+'" data-tc="rEvery|'+n+'" aria-pressed="'+on+'">'+esc(tc_('e'+n))+'</button>'; }).join('')+'</div></section>';
  return h+'</div>';
}
/* one room: each thing with its three answers; what was said last time is filled in */
function tcRoomHtml_(r, d, can){
  var C=S.tc.rc, left=TC_RI.filter(function(k){ return !C.items[k]; }).length;
  var h='<div class="mdKf tcRoom" id="tcRoom"><b class="tcOneT">'+esc(tcName_(r))+'</b><p class="hint">'+[r.notes ? esc(r.notes) : '', r.last ? esc(tc_('rLast',{d:opsDate_(r.last), who:String(r.lastBy).split(' ')[0]})) : ''].filter(Boolean).join(' · ')+'</p>'+(d.kept ? '' : '<p class="hint" id="tcRStay">'+(r.empty ? '🟢 '+esc(tc_('rEmpty')) : '🛏️ '+esc(tc_('rFull')))+'</p>');
  if(can) h+='<button class="btn" data-tc="rGood">✓ '+esc(tc_('rGood'))+'</button>';
  h+=TC_RG.map(function(g){ return '<b class="tcRGt">'+g[1]+' '+esc(tc_(g[0]))+'</b>'+g[2].map(function(k){ var v=C.items[k]||'';
    return '<div class="tcRI" data-tcrow="'+k+'"><span>'+TC_RI_IC[k]+' '+esc(tc_(k))+'</span><div role="group" aria-label="'+esc(tc_(k))+'">'+['ok','fix','none'].map(function(s){ var on=v===s; return '<button class="'+s+(on ? ' on' : '')+'" data-tc="rSet|'+k+'|'+s+'" aria-pressed="'+on+'"'+(can ? '' : ' disabled')+'>'+esc(tc_('r_'+s))+'</button>'; }).join('')+'</div>'+
      (v==='fix' ? '<input type="text" data-tcrn="'+k+'" maxlength="200" placeholder="'+esc(tc_('rWhat'))+'" aria-label="'+esc(tc_(k)+': '+tc_('rWhat'))+'" value="'+esc(C.notes[k]||'')+'"'+(can ? '' : ' disabled')+'>' : '')+'</div>'; }).join(''); }).join('');
  if(can) h+='<div class="tcBarGo"><button class="btn" data-tc="rSave|1">'+esc(tc_('rNext'))+' ›</button><button class="btn ghost" data-tc="rOpen|'+esc(r.id)+'" aria-label="'+esc(tc_('cancel'))+'">✕</button></div>'+(left ? '<p class="hint" id="tcRLeft">'+esc(tc_('rLeft',{n:left}))+'</p>' : '');
  if(r.log && r.log.length) h+='<details><summary>'+esc(tc_('hist'))+' · '+r.log.length+'</summary>'+r.log.map(function(l){ return '<p class="tcLog">'+esc(opsDate_(l.date))+' · '+esc(String(l.byName||'').split(' ')[0])+' · '+esc((l.bad||[]).length ? l.bad.map(function(k){ return tc_(k); }).join(', ') : tc_('rClear'))+'</p>'; }).join('')+'</details>';
  return h+'</div>';
}
function tcROpen_(id){
  var d=opsSt_().d, r=tcRooms_(d).filter(function(x){ return x.id===id; })[0]; if(!r){ S.tc.rc=null; return; }
  var it={}, no={}; TC_RI.forEach(function(k){ if(r.items[k]){ it[k]=r.items[k].st; if(r.items[k].note) no[k]=r.items[k].note; } }); S.tc.rc={ id:id, items:it, notes:no };
}
function tcRSave_(){
  var T=S.tc, C=T.rc, d=opsSt_().d, r=tcRooms_(d).filter(function(x){ return C && x.id===C.id; })[0]; if(!r) return;
  if(!Object.keys(C.items).length){ showMsg(tc_('rNothing')); return; }
  var x={ roomId:C.id, items:C.items, notes:C.notes }, key='room:'+(S.me.campus||'')+'|'+C.id, next=function(nd, msg){
    showMsg(msg);
    /* the next room in order that still waits for a check */
    var L=tcRSort_(tcRooms_(nd)), at=L.map(function(x){ return x.id; }).indexOf(C.id), nx=L.slice(at+1).concat(L.slice(0, at)).filter(function(x){ return !x.last || x.due<=nd.today; })[0];
    T.rc=null; if(nx){ opsSt_().d=nd; tcROpen_(nx.id); setTimeout(tcRShow_, 60); } else if(typeof gpConfetti==='function') gpConfetti();
  };
  opsSave_('roomCheck', x, function(nd){ var n=TC_RI.filter(function(k){ return C.items[k]==='fix'; }).length; gpQueueRemove_(key); tcKeep_(nd); next(nd, n ? tc_('rSavedFix',{t:r.name, n:n}) : tc_('rSaved',{t:r.name})); },
    function(){ x.when=new Date().toISOString(); if(gpQueuePut_(key, 'opsSave', [S.auth.user, S.auth.pin, opsSel_().dept, opsSel_().min, 'roomCheck', x, 0], true)){ next(d, tc_('savedP',{t:r.name})); render(); } else showMsg(op_('notSaved')); });
}
function tcRShow_(){ var el=document.getElementById('tcRoom'); if(el && el.scrollIntoView) el.scrollIntoView({ block:'start', behavior:'smooth' }); }

/* ---------- Tools ---------- */
function tcToolsHtml_(){
  var g=opsGate_(); if(g) return g;
  var T=S.tc, d=opsSt_().d, can=d.can.write, today=d.today, L=d.tools||[], B=(d.buy||[]).filter(function(b){ return !b.done; }), BD=(d.buy||[]).filter(function(b){ return b.done; });
  var form=function(){ var F=T.tf; return '<div class="mdKf" id="tcTf"><input type="text" data-tctf="name" maxlength="80" placeholder="'+esc(tc_('toolNm'))+'" aria-label="'+esc(tc_('toolNm'))+'" value="'+esc(F.name||'')+'"><input type="text" data-tctf="note" maxlength="200" placeholder="'+esc(tc_('toolNt'))+'" aria-label="'+esc(tc_('toolNt'))+'" value="'+esc(F.note||'')+'"><button class="mdOk'+(F.power ? ' on' : '')+'" role="checkbox" aria-checked="'+!!F.power+'" data-tc="tfPower"><span aria-hidden="true">'+(F.power ? '✓' : '')+'</span>'+esc(tc_('isPower'))+'</button><div class="btnRow"><button class="btn small" data-tc="tfSave">'+esc(tc_('save'))+'</button><button class="btn small ghost" data-tc="tfNo">'+esc(tc_('cancel'))+'</button>'+(F.id ? '<button class="btn small ghost" data-tc="tfDel">🗑</button>' : '')+'</div></div>'; };
  var ORD={ broken:0, lost:1, service:2, ok:3 }, stOf=function(x){ return x.st||'ok'; };
  var row=function(x){
    if(T.tf && T.tf.id===x.id) return form(); var s1=stOf(x), late=x.out && x.until && x.until<today, tk=T.take && T.take.id===x.id, bad=s1==='broken' || s1==='lost';
    return '<div class="mdGearRow'+(x.out ? ' out' : '')+(late ? ' late' : '')+'" data-tctool="'+esc(x.id)+'"><span class="mdGearIc" aria-hidden="true">'+tcToolIc_(x.name)+'</span><div><b>'+esc(x.name)+'</b><button class="tcSt '+s1+'" data-tc="st|'+esc(x.id)+'"'+(can ? '' : ' disabled')+' aria-expanded="'+(T.st===x.id)+'" aria-label="'+esc(tc_('st')+': '+tc_('s_'+s1))+'"><u></u>'+esc(tc_('s_'+s1))+(can ? ' ▾' : '')+'</button>'+
      '<small>'+[x.out ? esc(tc_('has',{name:x.whoName, d:opsDate_(x.out)}))+(x.until ? ' · <span class="mdDue">'+esc(tc_(late ? 'was' : 'by',{d:opsDate_(x.until)}))+'</span>' : '') : s1!=='ok' && x.stAt ? esc(tc_('stSince',{d:opsDate_(x.stAt), who:String(x.stBy||'').split(' ')[0]})) : bad ? '' : esc(tc_('shelf')), esc(x.note||'')].filter(Boolean).join(' · ')+'</small>'+(can ? '<button class="linkbtn inline" data-tc="tfEd|'+esc(x.id)+'">'+esc(tc_('edit'))+'</button>' : '')+'</div>'+
      (!can ? '' : x.out ? '<button class="btn small" data-tc="back|'+esc(x.id)+'">'+esc(tc_('back'))+'</button>' : tk || bad ? '' : '<button class="btn small ghost" data-tc="lend|'+esc(x.id)+'">'+esc(tc_('lend'))+'</button>')+
      (T.st===x.id ? '<div class="mdKf tcStPick"><div class="mdChips" role="group">'+['ok','service','broken','lost'].map(function(v){ return '<button class="chip'+(v===s1 ? ' on' : '')+'" data-tc="setSt|'+esc(x.id)+'|'+v+'" aria-pressed="'+(v===s1)+'">'+esc(tc_('s_'+v))+'</button>'; }).join('')+'</div></div>' : '')+
      (tk ? '<div class="mdKf"><label class="f" for="tcTakeWho">'+esc(tc_('who'))+'</label><select id="tcTakeWho" data-tctk="who">'+'<option value="">'+esc(tc_('nobody'))+'</option>'+(S.roster||[]).filter(function(r){ return r.campus===S.me.campus; }).sort(function(a,b){ return String(a.name).localeCompare(b.name); }).map(function(r){ return '<option value="'+esc(r.id)+'"'+(T.take.who===r.id ? ' selected' : '')+'>'+esc(r.name)+'</option>'; }).join('')+'</select><label class="f" for="tcTakeUntil">'+esc(tc_('until'))+'</label><input type="date" id="tcTakeUntil" data-tctk="until" min="'+today+'" value="'+esc(T.take.until)+'"><div class="btnRow"><button class="btn small" data-tc="lendGo">'+esc(tc_('lend'))+'</button><button class="btn small ghost" data-tc="lendNo">'+esc(tc_('cancel'))+'</button></div></div>' : '')+'</div>'; };
  var sorted=function(l){ return l.slice().sort(function(a,b){ return ORD[stOf(a)]-ORD[stOf(b)] || (b.out ? 1 : 0)-(a.out ? 1 : 0) || a.name.localeCompare(b.name, undefined, { numeric:true }); }); };
  var PW=L.filter(function(x){ return x.power; }), HT=L.filter(function(x){ return !x.power; }), addBtn=function(pw){ return can ? (T.tf && !T.tf.id && !!T.tf.power===pw ? form() : '<button class="linkbtn inline mdKAdd" data-tc="tfNew|'+(pw ? 1 : 0)+'">＋ '+esc(tc_('toolNew'))+'</button>') : ''; };
  var pow='<section class="card" id="tcPower"><div class="mdHd"><h3>⚡ '+esc(tc_('power'))+(PW.length ? ' · '+PW.length : '')+'</h3>'+(PW.length ? '<small>'+esc(tc_('powerSum',{a:PW.filter(function(x){ return stOf(x)==='ok'; }).length, b:PW.length}))+'</small>' : '')+'</div>'+
    (PW.length ? '<div class="tcStSum">'+['ok','service','broken','lost'].map(function(v){ var n=PW.filter(function(x){ return stOf(x)===v; }).length; return n ? '<span class="tcSt '+v+'"><u></u>'+n+' '+esc(tc_('s_'+v))+'</span>' : ''; }).join('')+'</div>' : '<p class="hint">'+esc(tc_('powerNo'))+'</p>')+sorted(PW).map(row).join('')+
    (can ? '<details class="tcPowAdd"'+(PW.length && !T.pa ? '' : ' open')+'><summary data-tc="pa">＋ '+esc(tc_('powerAdd'))+'</summary><div class="mdChips">'+TC_POWER.map(function(p, i){ return '<button class="chip" data-tc="pow|'+i+'">'+tcToolIc_(p[0])+' '+esc(LANG==='km' ? p[1] : p[0])+'</button>'; }).join('')+'</div></details>' : '')+addBtn(true)+'</section>';
  var h='<div class="mdPage tcPage" id="tcTools">'+pow+'<section class="card" id="tcBuy"><div class="mdHd"><h3>🛒 '+esc(tc_('buy'))+(B.length ? ' · '+B.length : '')+'</h3>'+(B.length ? '<button class="linkbtn inline" data-tc="buyCopy">📋 '+esc(tc_('copyBuy'))+'</button>' : '')+'</div>'+(B.length ? '' : '<p class="hint">'+esc(tc_('buyNo'))+'</p>')+
    B.map(function(b){ return '<div class="tcBuyRow"><button class="mdOk" role="checkbox" aria-checked="false" data-tc="buyDone|'+esc(b.id)+'"'+(can ? '' : ' disabled')+'><span aria-hidden="true"></span><i>'+esc(b.name)+(b.qty ? ' <b>'+esc(b.qty)+'</b>' : '')+'<small>'+esc(String(b.byName||'').split(' ')[0])+' · '+esc(opsDate_(String(b.at).slice(0,10)))+'</small></i></button>'+(can ? '<button class="linkbtn inline" data-tc="buyDel|'+esc(b.id)+'" aria-label="'+esc(tc_('del'))+'">✕</button>' : '')+'</div>'; }).join('')+
    (can ? '<div class="tcBuyAdd"><input type="text" data-tcin="bn" maxlength="80" placeholder="'+esc(tc_('buyNm'))+'" aria-label="'+esc(tc_('buyNm'))+'" value="'+esc(T.bn)+'"><input type="text" data-tcin="bq" maxlength="30" placeholder="'+esc(tc_('buyQ'))+'" aria-label="'+esc(tc_('buyQ'))+'" value="'+esc(T.bq)+'"><button class="btn small" data-tc="buyAdd">'+esc(tc_('add1'))+'</button></div>' : '')+
    (BD.length ? '<details><summary>'+esc(tc_('bought'))+' · '+BD.length+'</summary>'+BD.map(function(b){ return '<p class="tcLog">✓ '+esc(b.name)+(b.qty ? ' '+esc(b.qty) : '')+' · '+esc(opsDate_(b.done))+'</p>'; }).join('')+'</details>' : '')+'</section>';
  h+='<section class="card" id="tcLent"><h3>🧰 '+esc(tc_('hand'))+(HT.length ? ' · '+HT.length : '')+'</h3><p class="hint">'+esc(tc_(HT.length ? 'lentSub' : 'lentNo'))+'</p>'+sorted(HT).map(row).join('')+addBtn(false)+'</section>';
  return h+'</div>';
}
function tcToolIc_(n){ n=String(n).toLowerCase(); return /compressor|air/.test(n) ? '💨' : /washer|hose|pump/.test(n) ? '🚿' : /generator|welder/.test(n) ? '⚡' : /grinder|sander/.test(n) ? '⚙️' : /grass/.test(n) ? '🌿' : /vacuum/.test(n) ? '🧹' : /driver|drill|ខួង/.test(n) ? '🔩' : /ladder|ជណ្តើរ/.test(n) ? '🪜' : /saw|រណារ/.test(n) ? '🪚' : /hammer|ញញួរ/.test(n) ? '🔨' : /paint|brush|ថ្នាំ/.test(n) ? '🖌️' : /tape|measure|ម៉ែត្រ/.test(n) ? '📏' : /pump|hose|water|ទឹក/.test(n) ? '🚿' : /meter|electric|ភ្លើង/.test(n) ? '⚡' : /key|សោ/.test(n) ? '🔑' : '🧰'; }

/* ---------- taps and typing ---------- */
document.addEventListener('input', function(e){
  var el=e.target; if(!el || !el.getAttribute) return; var T=S.tc, a;
  if((a=el.getAttribute('data-tcin'))){ T[a]=el.value; if(a==='on') render(); }
  else if((a=el.getAttribute('data-tced')) && T.ed) T.ed[a]=el.value;
  else if((a=el.getAttribute('data-tcrn')) && T.rc) T.rc.notes[a]=el.value;
  else if((a=el.getAttribute('data-tctf')) && T.tf) T.tf[a]=el.value;
  else if((a=el.getAttribute('data-tctk')) && T.take) T.take[a]=el.value;
  else if((a=el.getAttribute('data-tcadd')) && T.add){ T.add[a]=el.value; var b=document.getElementById('tcAddGo'), n=tcAddList_(opsSt_().d).length; if(b){ b.disabled=!n; b.textContent=n===1 ? tc_('addGo1') : tc_('addGo',{n:n}); } }   // no redraw: the box keeps its place
});
document.addEventListener('keydown', function(e){ if(e.key==='Enter' && e.target && e.target.getAttribute && /^b[nq]$/.test(e.target.getAttribute('data-tcin')||'')){ e.preventDefault(); var b=document.querySelector('[data-tc="buyAdd"]'); if(b) b.click(); } });
document.addEventListener('click', function(e){
  var b=e.target && e.target.closest ? e.target.closest('[data-tc]') : null; if(!b) return;
  var a=b.getAttribute('data-tc').split('|'), op=a[0], T=S.tc, d=opsSt_().d; if(!d) return; var A=tcAcs_(d), sel=A.filter(function(u){ return T.sel[u.id]; }), one=sel.length===1 ? sel[0] : null; gpTap();
  if(op==='go'){ S.mmTab=a[1]; render(); window.scrollTo(0,0); }
  else if(op==='goRoom'){ S.mmTab='techrooms'; T.ri=''; tcROpen_(a[1]); render(); setTimeout(tcRShow_, 60); }
  else if(op==='ri'){ var here=S.mmTab==='techrooms'; T.ri=here && T.ri===a[1] ? '' : a[1]; S.mmTab='techrooms'; T.rc=null; render(); if(!here) window.scrollTo(0,0); }
  else if(op==='rOpen'){ if(T.rc && T.rc.id===a[1]) T.rc=null; else { tcROpen_(a[1]); setTimeout(tcRShow_, 60); } render(); }
  else if(op==='rSet' && T.rc){ if(T.rc.items[a[1]]===a[2]) delete T.rc.items[a[1]]; else T.rc.items[a[1]]=a[2]; render(); if(T.rc.items[a[1]]==='fix'){ var ni=document.querySelector('[data-tcrn="'+a[1]+'"]'); if(ni) ni.focus(); } }
  else if(op==='rGood' && T.rc){ TC_RI.forEach(function(k){ if(T.rc.items[k]!=='none') T.rc.items[k]='ok'; }); tcRSave_(); }
  else if(op==='rSave') tcRSave_();
  else if(op==='wOk'){ var wi=tcWait_()[Number(a[1])]; if(wi && wi.bad) gpQueueRemove_(wi.key); }
  else if(op==='wGo'){ gpQueueFlush(); opsLoad_(true); showMsg(tc_('trying')); }
  else if(op==='rEvery') opsSave_('roomEvery', { n:Number(a[1]) });
  else if(op==='rCopy') mdCopyText_(tcRSort_(tcRooms_(d)).filter(function(r){ return tcRFix_(r).length; }).map(function(r){ return '• '+tcName_(r)+': '+tcRFix_(r).map(function(k){ return tc_(k)+(r.items[k].note ? ' ('+r.items[k].note+')' : ''); }).join(', '); }).join('\n'), tc_('copied'));
  else if(op==='goAdd'){ S.mmTab='opsmaint'; T.add={ off:[], place:'', n:1 }; render(); window.scrollTo(0,0); }
  else if(op==='k'){ T.k=a[1]; T.sel={}; T.ed=null; T.why=null; render(); }
  else if(op==='pick'){ if(T.sel[a[1]]) delete T.sel[a[1]]; else T.sel[a[1]]=1; T.ed=null; T.why=null; render(); }
  else if(op==='pickDue'){ A.forEach(function(u){ var s=tcState_(u, T.k, d.today); if(s==='late' || s==='soon') T.sel[u.id]=1; }); render(); }
  else if(op==='clear'){ T.sel={}; T.on=''; render(); }
  else if(op==='on'){ T.on=a[1]; render(); }
  else if(op==='done' && sel.length){ var x={ ids:sel.map(function(u){ return u.id; }), k:T.k, date:T.on||d.today }; opsSave_('acDone', x, function(){ T.sel={}; T.on=''; tcToast_(x); if(typeof gpConfetti==='function') gpConfetti(); }); }
  else if(op==='undo'){ var y=T.last; T.last=null; tcToast_(null); if(y) opsSave_('acUndo', y, function(){ showMsg(tc_('undone')); }); }
  else if(op==='every'){ var ev={}; ev[a[1]]=Number(a[2]); opsSave_('acEvery', ev); }
  else if(op==='print'){ document.body.classList.add('tcPrintOn'); setTimeout(function(){ window.print(); setTimeout(function(){ document.body.classList.remove('tcPrintOn'); }, 500); }, 60); }
  else if(op==='add'){ T.add={ off:[], place:'', n:1 }; render(); }
  else if(op==='addShut'){ T.add=null; render(); }
  else if(op==='addAll'){ T.add.off=[]; render(); }
  else if(op==='addNone'){ T.add.off=(d.rooms||[]).map(function(r){ return r.id; }); render(); }
  else if(op==='room'){ var i=T.add.off.indexOf(a[1]); if(i>-1) T.add.off.splice(i, 1); else T.add.off.push(a[1]); render(); }
  else if(op==='addGo'){ var l=tcAddList_(d); if(l.length) opsSave_('acAdd', { list:l }, function(){ T.add=null; showMsg(tc_('added')); }); }
  else if(op==='ed' && one){ T.ed={ id:one.id, name:one.name, place:one.place, note:one.note }; render(); }
  else if(op==='edNo'){ T.ed=null; render(); }
  else if(op==='edSave' && T.ed){ if(!T.ed.name.trim()){ showMsg(tc_('needNm')); return; } opsSave_('acSet', T.ed, function(){ T.ed=null; T.sel={}; }); }
  else if(op==='acDel' && T.ed){ if(!gpAsk_(tc_('delQ',{t:T.ed.name}))) return; opsSave_('acDel', { id:T.ed.id }, function(){ T.ed=null; T.sel={}; }); }
  else if(op==='broke'){ T.why=''; render(); var w=document.querySelector('[data-tcin="why"]'); if(w) w.focus(); }
  else if(op==='brokeNo'){ T.why=null; render(); }
  else if(op==='brokeGo' && one) opsSave_('acBroken', { id:one.id, note:T.why||'' }, function(){ T.why=null; T.sel={}; showMsg(tc_('brokeYes')); });
  else if(op==='fixed' && one) opsSave_('acFixed', { id:one.id }, function(){ T.sel={}; });
  else if(op==='buyAdd'){ if(!T.bn.trim()){ showMsg(tc_('needNm')); return; } opsSave_('buy', { name:T.bn, qty:T.bq }, function(){ T.bn=''; T.bq=''; setTimeout(function(){ var n=document.querySelector('[data-tcin="bn"]'); if(n) n.focus(); }, 30); }); }
  else if(op==='buyDone') opsSave_('buyDone', { id:a[1] });
  else if(op==='buyDel') opsSave_('buyDel', { id:a[1] });
  else if(op==='buyCopy') mdCopyText_((d.buy||[]).filter(function(x){ return !x.done; }).map(function(x){ return '• '+x.name+(x.qty ? ': '+x.qty : ''); }).join('\n'), tc_('copied'));
  else if(op==='tfNew'){ T.tf={ id:'', name:'', note:'', power:a[1]==='1' }; render(); }
  else if(op==='pa'){ T.pa=!document.querySelector('.tcPowAdd').open; }
  else if(op==='pow'){ var pn=TC_POWER[Number(a[1])], base=LANG==='km' ? pn[1] : pn[0], k0=(d.tools||[]).filter(function(x){ return x.name===base || x.name.indexOf(base+' ')===0; }).length; T.pa=true; opsSave_('tool', { name:k0 ? base+' '+(k0+1) : base, power:true }); }
  else if(op==='st'){ T.st=T.st===a[1] ? '' : a[1]; render(); }
  else if(op==='setSt') opsSave_('toolSt', { id:a[1], st:a[2] }, function(){ T.st=''; });
  else if(op==='tfEd'){ var o=(d.tools||[]).filter(function(x){ return x.id===a[1]; })[0]; if(o){ T.tf={ id:o.id, name:o.name, note:o.note, power:o.power }; render(); } }
  else if(op==='tfNo'){ T.tf=null; render(); }
  else if(op==='tfPower' && T.tf){ T.tf.power=!T.tf.power; render(); }
  else if(op==='tfSave' && T.tf){ if(!String(T.tf.name).trim()){ showMsg(tc_('needNm')); return; } opsSave_('tool', T.tf, function(){ T.tf=null; }); }
  else if(op==='tfDel' && T.tf){ if(!gpAsk_(tc_('delT',{t:T.tf.name}))) return; opsSave_('toolDel', { id:T.tf.id }, function(){ T.tf=null; }); }
  else if(op==='lend'){ T.take={ id:a[1], who:'', until:'' }; render(); }
  else if(op==='lendNo'){ T.take=null; render(); }
  else if(op==='lendGo' && T.take){ if(!T.take.who){ showMsg(tc_('nobody')); return; } opsSave_('toolTake', T.take, function(){ T.take=null; }); }
  else if(op==='back') opsSave_('toolBack', { id:a[1] });
});
/* "Saved" with an Undo for a few seconds: a wrong tap on a wall of tiles is easy */
var _tcToastT=0;
function tcToast_(x){ var r=document.getElementById('tcToast'); if(!r){ r=document.createElement('div'); r.id='tcToast'; document.body.appendChild(r); } clearTimeout(_tcToastT); if(!x){ r.innerHTML=''; return; } S.tc.last=x; r.innerHTML='<span>'+esc(tc_('saved'))+'</span><button data-tc="undo">'+esc(tc_('undo'))+'</button>'; _tcToastT=setTimeout(function(){ r.innerHTML=''; S.tc.last=null; }, 7000); }
