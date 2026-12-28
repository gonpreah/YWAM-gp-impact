/* ==================== Prayer hub: Intercession's Dashboard (Dec 2026) ====================
   Youth Education › Intercession, both campuses. Its first tab used to be a list of eight Wednesdays reading "Not planned yet"; this is the page
   that helps the team lead the base in prayer. It changes with the moment (`prhPart_`, on Cambodia's clock; the three buttons go to any of them):
   - **Getting ready** (`prhReadyHtml_`): the next Wednesday, planned in one tap (`prhIdea_`: whoever led the longest ago, a focus with its
     reference, the four ministries waiting longest), each part changed in its place; the message for the group chat; every ministry in turn;
     needs waiting; what God did; the fast when it is near or it is time to plan it; who came over twelve weeks; the year at the foot.
   - **Praying now** (`prhNowHtml_`): the whole screen to lead from — the focus big, each ministry and need to tick as prayed for. Begin and
     Finish keep the time, so nobody types hours. Ticks show at once and go one after another (`prhTick_`), from as many phones as like.
   - **How it went** (`prhWentHtml_`): happened, how many came, how long, what God did.
   Everything is the data 25-intercession.js already keeps (S.icp, icp:<campus>): that file's form, Requests, the fast and the year are the
   tools beside it, and S.view='icp' for everyone on staff is as it was. Server: intercessionDo (api.js "Prayer hub").
   Never in the message or on a screen others may see by accident: who sent a need, or a private need (those are folded under a lock).
   Words {en, km} in PRH_TX; the Khmer is a draft. One listener on the document: data-prh="op|…", typing in data-prhf. */
var PRH_D='Youth Education', PRH_M='Intercession', PRH_PICK=4;   // how many ministries a plan takes from the turn
var PRH_TX={
  title:{en:'Wednesday intercession',km:'ការអធិស្ឋានអង្វរថ្ងៃពុធ'}, p_ready:{en:'Getting ready',km:'រៀបចំ'}, p_now:{en:'Praying now',km:'កំពុងអធិស្ឋាន'}, p_went:{en:'How it went',km:'លទ្ធផល'},
  today:{en:'Today',km:'ថ្ងៃនេះ'}, tomorrow:{en:'Tomorrow',km:'ថ្ងៃស្អែក'}, inN:{en:'In {n} days',km:'{n} ថ្ងៃទៀត'}, was1:{en:'Yesterday',km:'ម្សិលមិញ'}, wasN:{en:'{n} days ago',km:'{n} ថ្ងៃមុន'},
  none:{en:'Nothing is planned yet.',km:'មិនទាន់មានផែនការទេ។'}, make:{en:'Plan it for me',km:'រៀបចំផែនការឲ្យខ្ញុំ'}, makeHow:{en:'It picks who leads, a focus and the ministries waiting longest for prayer. Then change anything you like.',km:'វាជ្រើសអ្នកដឹកនាំ ប្រធានបទ និងកិច្ចការបម្រើដែលរង់ចាំការអធិស្ឋានយូរជាងគេ។ បន្ទាប់មក អ្នកអាចប្តូរអ្វីក៏បាន។'},
  made:{en:'Planned. Change anything you like.',km:'រៀបចំរួចហើយ។ អ្នកអាចប្តូរអ្វីក៏បាន។'},
  plan:{en:'The plan',km:'ផែនការ'}, allSet:{en:'Ready',km:'រួចរាល់'}, gapN:{en:'{n} to fill',km:'នៅខ្វះ {n}'}, who:{en:'Who leads',km:'អ្នកដឹកនាំ'}, noWho:{en:'Nobody yet',km:'មិនទាន់មាននរណា'},
  focus:{en:'What we pray about',km:'យើងអធិស្ឋានអំពីអ្វី'}, noFocus:{en:'No focus yet',km:'មិនទាន់មានប្រធានបទ'}, mins:{en:'Ministries we pray for',km:'កិច្ចការបម្រើដែលយើងអធិស្ឋានឲ្យ'}, noMins:{en:'None chosen yet',km:'មិនទាន់ជ្រើសទេ'},
  time:{en:'When and where',km:'ពេលណា និងកន្លែងណា'}, noTime:{en:'No time set yet',km:'មិនទាន់កំណត់ម៉ោង'}, change:{en:'Change',km:'ប្តូរ'}, fill:{en:'Fill in',km:'បំពេញ'}, more:{en:'Worship team, notes and other needs',km:'ក្រុមថ្វាយបង្គំ កំណត់ចំណាំ និងសេចក្តីត្រូវការផ្សេងៗ'},
  guest:{en:'…or type a guest’s name',km:'…ឬវាយឈ្មោះភ្ញៀវ'}, save:{en:'Save',km:'រក្សាទុក'}, cancel:{en:'Cancel',km:'បោះបង់'}, saved:{en:'Saved',km:'បានរក្សាទុក'}, close:{en:'Done',km:'រួចរាល់'},
  f_focus:{en:'The focus',km:'ប្រធានបទ'}, f_ref:{en:'Bible reference',km:'ខគម្ពីរ (លេខយោង)'}, f_refPh:{en:'e.g. Isaiah 62:6-7',km:'ឧ. Isaiah 62:6-7'}, idea:{en:'Another idea',km:'គំនិតផ្សេងទៀត'},
  f_from:{en:'Starts',km:'ចាប់ផ្តើម'}, f_to:{en:'Ends',km:'បញ្ចប់'}, f_place:{en:'Where',km:'កន្លែង'}, f_placePh:{en:'e.g. the prayer room',km:'ឧ. បន្ទប់អធិស្ឋាន'}, everyWed:{en:'The same every Wednesday.',km:'ដូចគ្នារៀងរាល់ថ្ងៃពុធ។'}, badTime:{en:'Check the time: it ends after it starts.',km:'សូមពិនិត្យម៉ោង៖ ត្រូវបញ្ចប់ក្រោយពេលចាប់ផ្តើម។'},
  pickHow:{en:'The ones waiting longest are first.',km:'កិច្ចការដែលរង់ចាំយូរជាងគេនៅខាងមុខ។'}, all:{en:'All the ministries',km:'កិច្ចការបម្រើទាំងអស់'}, chosen:{en:'{n} chosen',km:'បានជ្រើស {n}'},
  ask:{en:'How was {d}?',km:'{d} យ៉ាងម៉េចដែរ?'}, askSub:{en:'Tell us in three taps, and everything is counted.',km:'ប្រាប់យើងដោយចុចបីដង ហើយអ្វីៗនឹងត្រូវបានរាប់។'}, tell:{en:'Tell',km:'ប្រាប់'},
  msg:{en:'Invite everyone to pray',km:'អញ្ជើញគ្រប់គ្នាមកអធិស្ឋាន'}, msgHow:{en:'Ready to send to the group chat. It never says who sent a need, or what a need is.',km:'រួចរាល់សម្រាប់ផ្ញើទៅក្រុម។ វាមិនប្រាប់ថាអ្នកណាផ្ញើសំណូមពរ ឬសំណូមពរនោះជាអ្វីទេ។'}, see:{en:'See the message',km:'មើលសារ'}, copy:{en:'Copy',km:'ចម្លង'}, copied:{en:'Copied',km:'បានចម្លង'},
  m_focus:{en:'We pray about: {x}',km:'យើងអធិស្ឋានអំពី៖ {x}'}, m_mins:{en:'For: {x}',km:'សម្រាប់៖ {x}'}, m_who:{en:'Led by {x}',km:'ដឹកនាំដោយ {x}'}, m_come:{en:'Come and pray with us! Do you need prayer? Open the app, search for “intercession” and tell us.',km:'សូមមកអធិស្ឋានជាមួយយើង! តើអ្នកត្រូវការការអធិស្ឋានទេ? បើកកម្មវិធី ស្វែងរក “intercession” ហើយប្រាប់យើង។'},
  turn:{en:'Every ministry in turn',km:'គ្រប់កិច្ចការបម្រើតាមវេន'}, turnN:{en:'{a} of {b} prayed for in the last 12 weeks',km:'បានអធិស្ឋានឲ្យ {a} ក្នុង {b} ក្នុង ១២ សប្តាហ៍ចុងក្រោយ'}, turnHow:{en:'These have waited longest.',km:'ទាំងនេះរង់ចាំយូរជាងគេ។'}, never:{en:'Not yet',km:'មិនទាន់'}, thisWk:{en:'This week',km:'សប្តាហ៍នេះ'}, wk1:{en:'1 week ago',km:'១ សប្តាហ៍មុន'}, wkN:{en:'{n} weeks ago',km:'{n} សប្តាហ៍មុន'},
  addWed:{en:'Add',km:'បន្ថែម'}, added:{en:'On the plan',km:'ក្នុងផែនការ'}, turnAll:{en:'See every ministry',km:'មើលកិច្ចការបម្រើទាំងអស់'},
  needs:{en:'Needs waiting for prayer',km:'សំណូមពររង់ចាំការអធិស្ឋាន'}, noNeeds:{en:'No needs waiting. Anyone on staff can send one: open the app, search for “intercession”.',km:'គ្មានសំណូមពររង់ចាំទេ។ បុគ្គលិកម្នាក់ៗអាចផ្ញើបាន៖ បើកកម្មវិធី រួចស្វែងរក “intercession”។'}, needAdd:{en:'Write one',km:'សរសេរមួយ'}, needAll:{en:'See all',km:'មើលទាំងអស់'}, since:{en:'since {d}',km:'តាំងពី {d}'}, priv:{en:'Only our team',km:'តែក្រុមយើងទេ'},
  god:{en:'What God did',km:'អ្វីដែលព្រះបានធ្វើ'}, godNone:{en:'When God answers a prayer, write it here. It helps us keep praying.',km:'ពេលព្រះឆ្លើយការអធិស្ឋាន សូមសរសេរនៅទីនេះ។ វាជួយយើងបន្តអធិស្ឋាន។'}, tesAdd:{en:'Write what God did',km:'សរសេរអ្វីដែលព្រះបានធ្វើ'}, tesPh:{en:'e.g. rain came for the farms',km:'ឧ. មានភ្លៀងសម្រាប់ចម្ការ'}, answeredQ:{en:'Did God answer?',km:'តើព្រះបានឆ្លើយទេ?'}, prayedOn:{en:'prayed for {d}',km:'បានអធិស្ឋាន {d}'}, yesAns:{en:'Yes!',km:'បាទ/ចាស!'}, needWas:{en:'We prayed: {x}',km:'យើងបានអធិស្ឋាន៖ {x}'},
  fPlan:{en:'Time to plan the January fast',km:'ដល់ពេលរៀបចំការតមអាហារខែមករា'}, fPlanSub:{en:'21 days of fasting and prayer to start the year. Our 21 themes are ready to use.',km:'តមអាហារ និងអធិស្ឋាន ២១ ថ្ងៃ ដើម្បីចាប់ផ្តើមឆ្នាំ។ ប្រធានបទ ២១ របស់យើងរួចរាល់សម្រាប់ប្រើ។'}, fPlanB:{en:'Plan the fast',km:'រៀបចំការតមអាហារ'}, fDay:{en:'Day {n} of {m}',km:'ថ្ងៃទី {n} ក្នុង {m}'}, fIn:{en:'Starts in {n} days',km:'ចាប់ផ្តើម {n} ថ្ងៃទៀត'}, fIn1:{en:'Starts tomorrow',km:'ចាប់ផ្តើមថ្ងៃស្អែក'}, fJoin:{en:'{n} joined',km:'{n} នាក់ចូលរួម'}, fToday:{en:'{n} prayed today',km:'{n} នាក់បានអធិស្ឋានថ្ងៃនេះ'}, fOpen:{en:'Open the fast',km:'បើកការតមអាហារ'}, fAsk:{en:'{n} times of praying together to write down',km:'ការអធិស្ឋានរួមគ្នា {n} ដងត្រូវកត់ត្រា'},
  chart:{en:'Who came, the last 12 Wednesdays',km:'អ្នកមក ១២ ថ្ងៃពុធចុងក្រោយ'}, chartNone:{en:'After the first Wednesday you tell us about, it shows here.',km:'ក្រោយថ្ងៃពុធដំបូងដែលអ្នកប្រាប់យើង វានឹងបង្ហាញនៅទីនេះ។'}, avg:{en:'About {n} people each time.',km:'ប្រហែល {n} នាក់ក្នុងមួយដង។'}, key:{en:'✓ we prayed, not counted · ✗ no meeting · – not told',km:'✓ បានអធិស្ឋាន មិនបានរាប់ · ✗ គ្មានការជួបជុំ · – មិនទាន់ប្រាប់'}, c_n:{en:'{d}: {n} people',km:'{d}៖ {n} នាក់'}, c_held:{en:'{d}: we prayed, nobody counted',km:'{d}៖ បានអធិស្ឋាន មិនបានរាប់'}, c_off:{en:'{d}: no meeting',km:'{d}៖ គ្មានការជួបជុំ'}, c_no:{en:'{d}: not told',km:'{d}៖ មិនទាន់ប្រាប់'},
  year:{en:'{y} so far',km:'ឆ្នាំ {y} មកទល់ពេលនេះ'}, y_w:{en:'Wednesdays',km:'ថ្ងៃពុធ'}, y_h:{en:'hours of prayer',km:'ម៉ោងនៃការអធិស្ឋាន'}, y_m:{en:'ministries prayed for',km:'កិច្ចការបម្រើ'}, y_a:{en:'answered prayers',km:'ការអធិស្ឋានដែលបានឆ្លើយ'}, yearAll:{en:'The whole year',km:'មើលពេញមួយឆ្នាំ'}, weds:{en:'All the Wednesdays',km:'ថ្ងៃពុធទាំងអស់'},
  n_led:{en:'Led by {x}',km:'ដឹកនាំដោយ {x}'}, begin:{en:'Begin',km:'ចាប់ផ្តើម'}, beginHow:{en:'Tap Begin when you start and Finish at the end. The app keeps the time for you.',km:'ចុច ចាប់ផ្តើម ពេលអ្នកចាប់ផ្តើម និង បញ្ចប់ ពេលចប់។ កម្មវិធីនឹងរាប់ម៉ោងឲ្យអ្នក។'}, notDay:{en:'This is the list for {d}. You can tick it on the day.',km:'នេះជាបញ្ជីសម្រាប់ {d}។ អ្នកអាចគូសនៅថ្ងៃនោះ។'}, since2:{en:'Since {t}',km:'តាំងពី {t}'}, minN:{en:'{n} min',km:'{n} នាទី'}, leave:{en:'Leave this screen (the prayer time keeps going)',km:'ចាកចេញពីអេក្រង់នេះ (ការអធិស្ឋាននៅតែបន្ត)'},
  ourMins:{en:'Our ministries',km:'កិច្ចការបម្រើរបស់យើង'}, prayWith:{en:'Pray for {x} and the team',km:'អធិស្ឋានឲ្យ {x} និងក្រុម'}, ourNeeds:{en:'Needs people sent',km:'សំណូមពរដែលគេផ្ញើមក'}, privN:{en:'Only for our team · {n}',km:'សម្រាប់តែក្រុមយើង · {n}'}, privHow:{en:'Pray quietly. Please don’t read these out if others are in the room.',km:'សូមអធិស្ឋានស្ងាត់ៗ។ សូមកុំអានឮៗ បើមានអ្នកផ្សេងនៅក្នុងបន្ទប់។'}, other:{en:'Also',km:'ផងដែរ'}, doneN:{en:'{a} of {b} prayed for',km:'បានអធិស្ឋាន {a} ក្នុង {b}'}, finish:{en:'Amen, finish',km:'អាម៉ែន បញ្ចប់'}, thanks:{en:'Thank you for praying 🙏',km:'អរគុណសម្រាប់ការអធិស្ឋាន 🙏'}, again:{en:'Not finished? Go on praying',km:'មិនទាន់ចប់? បន្តអធិស្ឋាន'}, empty:{en:'Nothing on the list yet.',km:'មិនទាន់មានអ្វីក្នុងបញ្ជីទេ។'}, unsent:{en:'Not saved yet. It goes as soon as there is a connection.',km:'មិនទាន់រក្សាទុកទេ។ វានឹងផ្ញើពេលមានអ៊ីនធឺណិត។'},
  w_did:{en:'Did we pray?',km:'តើយើងបានអធិស្ឋានទេ?'}, yes:{en:'Yes',km:'បាទ/ចាស'}, no:{en:'No, not this time',km:'ទេ មិនមែនលើកនេះ'}, w_came:{en:'About how many came?',km:'មកប្រហែលប៉ុន្មាននាក់?'}, w_long:{en:'How long?',km:'យូរប៉ុណ្ណា?'}, w_kept:{en:'The app kept the time.',km:'កម្មវិធីបានរាប់ម៉ោង។'}, w_usual:{en:'Your usual time.',km:'ពេលធម្មតារបស់អ្នក។'}, h_n:{en:'{n} h',km:'{n} ម៉ោង'}, h_half:{en:'{n}½ h',km:'{n} ម៉ោងកន្លះ'}, h_nm:{en:'{n} h {m} min',km:'{n} ម៉ោង {m} នាទី'}, h_m:{en:'{m} min',km:'{m} នាទី'},
  w_mins:{en:'Which ministries did we pray for?',km:'យើងបានអធិស្ឋានឲ្យកិច្ចការបម្រើណាខ្លះ?'}, w_others:{en:'Another ministry',km:'កិច្ចការបម្រើផ្សេងទៀត'}, w_god:{en:'What did God do?',km:'តើព្រះបានធ្វើអ្វី?'}, w_godHow:{en:'An answered prayer, big or small. No child’s full name.',km:'ការអធិស្ឋានដែលបានឆ្លើយ តូចឬធំ។ កុំដាក់ឈ្មោះពេញរបស់កុមារ។'}, w_people:{en:'{n} people came',km:'មក {n} នាក់'}, w_nobody:{en:'Nobody counted',km:'មិនបានរាប់'}, w_minsN:{en:'{n} ministries',km:'កិច្ចការបម្រើ {n}'}, w_yes:{en:'We prayed',km:'យើងបានអធិស្ឋាន'}, w_off:{en:'We did not meet this time.',km:'លើកនេះយើងមិនបានជួបគ្នាទេ។'}, remove:{en:'Remove',km:'ដកចេញ'}, removeQ:{en:'Take this off?',km:'ដកវាចេញមែនទេ?'}, less:{en:'One less',km:'ដកមួយ'}, plus:{en:'One more',km:'បន្ថែមមួយ'}
};
function prh_(k, v){ var x=PRH_TX[k]||{ en:k }, s=LANG==='km' && x.km ? x.km : x.en; Object.keys(v||{}).forEach(function(i){ s=s.split('{'+i+'}').join(v[i]); }); return s; }

S.prh=null;
/* one person's page: a shared phone never shows the last one's needs or half-typed words */
function prhSt_(){
  var k=((S.auth && S.auth.user)||'')+'|'+((S.me && S.me.campus)||'');
  if(!S.prh || S.prh.key!==k){ if(S.prh) S.icp=null; S.prh={ key:k, part:'', date:'', open:'', f:{}, went:null, tes:'', tesOpen:false, th:0, lang:'', priv:false, all:false, q:[], sending:false, stuck:false, at:0 }; }
  return S.prh;
}
function prhTabs_(){ if(prhSimple_()) return [['prhdash',t('Dashboard')]];   // one page: the rest opens from its foot
  return [['prhdash',t('Dashboard')],['icwed',t('Wednesdays')],['icfast',t('21-day fast')],['icreq',t('Requests')],['icdash',t('This year')]]; }

/* ---------- days and the clock (Cambodia's, wherever the phone is) ---------- */
function prhClock_(){ return new Date(Date.now()+7*36e5).toISOString().slice(11,16); }
function prhMin_(hm){ return Number(hm.slice(0,2))*60+Number(hm.slice(3,5)); }
function prhApart_(a, b){ return Math.round((Date.parse(b)-Date.parse(a))/864e5); }
function prhDay_(iso, long){ try { return new Date(iso+'T00:00:00Z').toLocaleDateString(LANG==='km' ? 'km-KH' : 'en-GB', long ? { weekday:'long', day:'numeric', month:'long', timeZone:'UTC' } : { day:'numeric', month:'short', timeZone:'UTC' }); } catch(e){ return iso; } }
function prhWhen_(iso){ var n=prhApart_(S.icp.today, iso); return n===0 ? prh_('today') : n===1 ? prh_('tomorrow') : n===-1 ? prh_('was1') : n>0 ? prh_('inN',{n:n}) : prh_('wasN',{n:-n}); }
function prhHours_(tm){ return tm && tm.from ? calTime_(tm.from)+(tm.to ? '–'+calTime_(tm.to) : '') : ''; }
function prhLong_(h){ h=Number(h)||0; if(h<1) return prh_('h_m',{m:Math.round(h*60)}); var m=Math.round((h%1)*60); return m===30 ? prh_('h_half',{n:Math.floor(h)}) : m ? prh_('h_nm',{n:Math.floor(h),m:m}) : prh_('h_n',{n:h}); }
function prhLastWed_(){ var I=S.icp; return I.nextWed===I.today ? I.today : addDaysISO_(I.nextWed, -7); }
function prhNextWed_(){ var I=S.icp, w=icpWedOf_(I.today); return I.nextWed===I.today && w && w.held!=null ? addDaysISO_(I.nextWed, 7) : I.nextWed; }   // today's is told: on to next week
/* which of the three the page opens on */
function prhPart_(){
  var T=prhSt_(), I=S.icp; if(T.part) return T.part;
  if(I.nextWed===I.today){
    var w=icpWedOf_(I.today), tm=I.time||{}, now=prhMin_(prhClock_()), a=prhMin_(tm.from||'08:30'), b=tm.to ? prhMin_(tm.to) : a+60;
    if(w && w.held!=null) return 'went'; if(w && w.startAt && !w.endAt) return 'now';
    return now<a-45 ? 'ready' : now<=b+45 ? 'now' : 'went';
  }
  /* the day or two after, a Wednesday that was planned and nobody told us about comes first */
  var l=prhLastWed_(), lw=icpWedOf_(l); return lw && lw.held==null && prhApart_(l, I.today)<=2 ? 'went' : 'ready';
}
function prhDate_(part){ var T=prhSt_(), I=S.icp; return part==='went' ? (T.date || prhLastWed_()) : part==='now' ? I.nextWed : prhNextWed_(); }

/* ---------- every ministry in turn ---------- */
/* the campus's ministries; Campus Leadership once, as the people who lead us */
function prhMins_(){ return icpCampusMins_().filter(function(m){ return m.dept!==BL_DEPT || m.min==='Campus Director'; }); }
function prhName_(k){ return k===BL_DEPT+'|Campus Director' ? t('Campus Leadership') : icpMinName_(k); }
function prhEmoji_(k){ return MIN_EMOJI[k.slice(k.lastIndexOf('|')+1)]||'⛪'; }
function prhCovered_(w){ return Array.isArray(w.ticks) ? w.ticks.filter(function(k){ return k.slice(0,2)!=='i:'; }) : w.mins||[]; }   // api.js icpCovered_
function prhLast_(){
  var out={}, put=function(k, d){ if(!out[k] || out[k]<d) out[k]=d; };
  (S.icp.weds||[]).forEach(function(w){ if(w.held===true) prhCovered_(w).forEach(function(k){ put(k, w.date); }); });
  (S.icp.needs||[]).forEach(function(n){ if(n.ministry && n.status!=='open' && n.wed<=S.icp.today) put(n.ministry, n.wed); });
  return out;
}
/* waiting longest first (never yet before all), leaving out what a coming Wednesday or a waiting need already carries */
function prhTurn_(all){
  var last=prhLast_(), skip={}; if(!all){ (S.icp.weds||[]).forEach(function(w){ if(w.date>=S.icp.today && w.held==null) w.mins.forEach(function(k){ skip[k]=1; }); }); (S.icp.needs||[]).forEach(function(n){ if(n.status==='open' && n.ministry) skip[n.ministry]=1; }); }
  return prhMins_().map(function(m,i){ return { key:m.key, last:last[m.key]||'', i:i }; }).filter(function(m){ return !skip[m.key]; }).sort(function(a,b){ return a.last<b.last ? -1 : a.last>b.last ? 1 : a.i-b.i; });
}
function prhAgo_(d){ if(!d) return prh_('never'); var n=Math.floor(prhApart_(d, S.icp.today)/7); return n<1 ? prh_('thisWk') : n===1 ? prh_('wk1') : prh_('wkN',{n:n}); }
/* whoever has led before and led the longest ago; nobody has: the ministry's leader, else me */
function prhLeader_(){
  var seen={}, order=[];
  (S.icp.weds||[]).forEach(function(w){ if(w.held!==false && w.leaderId && !seen[w.leaderId] && prhApart_(w.date, S.icp.today)<=200){ seen[w.leaderId]=1; var p=personOf(w.leaderId); if(p && p.campus===S.me.campus) order.push(w.leaderId); } });   // newest first
  if(order.length) return order[order.length-1];
  var l=ministryLeaders_(S.me.campus, PRH_D, PRH_M)[0]; return l ? l.id : S.me.id;
}
/* our own themes (25-intercession.js), the next one not used lately */
function prhThemes_(){ var used={}; (S.icp.weds||[]).slice(0,20).forEach(function(w){ if(w.scripture) used[w.scripture]=1; }); var l=ICP_FAST_TPL.filter(function(x){ return !used[x.ref]; }); return l.length ? l : ICP_FAST_TPL; }
function prhIdea_(){ var x=prhThemes_()[0]; return { leaderId:prhLeader_(), focus:LANG==='km' ? x.km : x.en, scripture:x.ref, mins:prhTurn_().slice(0, PRH_PICK).map(function(m){ return m.key; }) }; }

/* ---------- saving ---------- */
function prhDo_(op, x, then){ icpCall_('intercessionDo',[op, x], function(d){ prhSt_().at=Date.now(); if(then) then(d); }); }
/* Ticks: shown at once, then sent one after another; one that can't go waits and is tried again. */
function prhTick_(date, kind, id, on){
  var T=prhSt_(); T.q=T.q.filter(function(q){ return !(q.date===date && q.kind===kind && q.id===id) || q.out; }); T.q.push({ date:date, kind:kind, id:id, on:on }); prhLay_(); prhSend_();
}
/* what is still on its way, laid over the answer in hand */
function prhLay_(){
  var T=prhSt_(); if(!S.icp) return;
  T.q.forEach(function(q){
    if(q.kind==='need'){ var n=(S.icp.needs||[]).filter(function(x){ return x.id===q.id; })[0]; if(n && n.status!=='answered'){ n.status=q.on ? 'prayed' : 'open'; if(q.on) n.wed=q.date; } return; }
    var w=icpWedOf_(q.date); if(!w) return; var l=(w.ticks||[]).filter(function(k){ return k!==q.id; }); if(q.on) l.push(q.id); w.ticks=l.length || w.held===true ? l : null;
  });
}
function prhSend_(){
  var T=prhSt_(); if(T.sending || !T.q.length || !S.auth || !S.auth.user) return; var q=T.q[0]; T.sending=true; q.out=true;
  var fail=function(){ T.sending=false; q.out=false; T.stuck=true; prhNote_(); clearTimeout(T.retry); T.retry=setTimeout(prhSend_, 9000); };
  run('intercessionDo',[S.auth.user, S.auth.pin, q.kind==='need' ? 'need' : 'tick', { date:q.date, id:q.id, key:q.id, on:q.on }], function(d){
    if(!d || (!d.ok && (d.err==='busy' || !d.err))){ fail(); return; }
    T.sending=false; T.stuck=false; T.q=T.q.filter(function(x){ return x!==q; });
    if(d.ok){ S.icp=d; T.at=Date.now(); prhLay_(); } else showMsg(t('Could not save — try again.'));
    if(T.q.length) prhSend_(); else if(document.getElementById('prhNow')) render(); else prhNote_();
    if(!T.q.length && T.after){ var f=T.after; T.after=null; f(); }
  }, fail);
}
function prhNote_(){ var el=document.getElementById('prhUnsent'); if(el) el.hidden=!prhSt_().stuck; }
window.addEventListener('online', function(){ if(S.prh && S.prh.q.length) prhSend_(); });

/* ---------- the page ---------- */
function prhDashHtml_(sel){
  var T=prhSt_(); if(!S.icp) return icpLoadHtml_(); if(!T.at) T.at=Date.now(); prhLay_();
  var I=S.icp; if(!I.canEdit) return icpWedCardHtml_(I.nextWed, icpWedOf_(I.nextWed), false);
  if(prhSimple_()) return prhSimpleHtml_(sel);
  var part=prhPart_(), date=prhDate_(part), h='<div class="mdPage tcPage prhPage" id="prhDash" data-prhpart="'+part+'">';
  h+='<div class="mdSeg prhSeg" role="group">'+['ready','now','went'].map(function(k){ return '<button data-prh="part|'+k+'" class="'+(part===k ? 'on' : '')+'" aria-pressed="'+(part===k)+'">'+esc(prh_('p_'+k))+'</button>'; }).join('')+'</div>';
  return h+(part==='ready' ? prhReadyHtml_(date, sel) : part==='now' ? prhNowHtml_(date) : prhWentHtml_(date))+(typeof icwCardHtml_==='function' ? icwCardHtml_(date) : '')+'</div>';   // the words board for the big screen (93-praywords.js)
}

/* ---------- Getting ready ---------- */
function prhLeadName_(w){ var n=!w ? '' : w.leaderId ? nameOf(w.leaderId) : w.leaderName; return n==='—' ? (w.leaderName||'') : n; }
function prhReadyHtml_(date, sel){
  var T=prhSt_(), I=S.icp, w=icpWedOf_(date), tm=I.time||{}, some=w && (w.leaderId || w.leaderName || w.focus || w.mins.length), h='';
  h+='<section class="hero mdHero prhHero" id="prhHero"><div class="mdHeroIn"><small>🙏 '+esc(prh_('title'))+' · '+esc(prhWhen_(date))+'</small><p class="prhBig">'+esc(prhDay_(date, true))+'</p>'+
    (tm.from ? '<small>'+esc([prhHours_(tm), tm.place].filter(Boolean).join(' · '))+'</small>' : '')+
    (some ? (w.focus || w.scripture ? '<div class="prhTheme">'+(w.focus ? '<b>'+esc(w.focus)+'</b>' : '')+(w.scripture ? '<span>📖 '+esc(w.scripture)+'</span>' : '')+'</div>' : '') :
      '<p class="prhNone">'+esc(prh_('none'))+'</p><button class="btn prhBigB" data-prh="make">✨ '+esc(prh_('make'))+'</button><p class="prhSub">'+esc(prh_('makeHow'))+'</p>')+'</div></section>';
  /* Wednesdays gone by that were planned and never told; the last one, planned or not, once this has been used */
  var miss=(I.weds||[]).filter(function(x){ return x.date<I.today && x.held==null && prhApart_(x.date, I.today)<=28; }).map(function(x){ return x.date; }), lw=prhLastWed_();
  if((I.weds||[]).some(function(x){ return x.date<lw; }) && !icpWedOf_(lw) && lw<I.today) miss.unshift(lw);
  if(miss.length) h+='<section class="card prhAsk" id="prhAsk">'+miss.slice(0,3).map(function(d){ return '<div class="mdTipRow"><span class="mdTipIc" aria-hidden="true">✏️</span><p><b>'+esc(prh_('ask',{d:prhDay_(d, true)}))+'</b><small>'+esc(prh_('askSub'))+'</small></p><button class="btn small" data-prh="tell|'+d+'">'+esc(prh_('tell'))+'</button></div>'; }).join('')+'</section>';
  h+='<div class="prhCols"><div class="prhCol">'+prhPlanHtml_(date, w, tm)+prhNeedsHtml_()+(some ? prhMsgHtml_(date) : '')+prhFastHtml_()+'</div><div class="prhCol">'+prhTurnHtml_(date, w)+prhGodHtml_()+prhChartHtml_()+prhYearHtml_()+'</div></div>';
  h+='<button class="btn ghost prhWeds" data-prh="go|icwed">📅 '+esc(prh_('weds'))+'</button>';
  return h+(typeof todayStripHtml_==='function' ? todayStripHtml_(sel) : '');   // the team's streak, wins and badges, at the foot instead of on top
}
function prhRow_(k, ic, label, value, gap){
  var open=prhSt_().open===k;
  return '<button class="mdTipRow tcRow prhRow'+(gap ? ' gap' : '')+(open ? ' open' : '')+'" data-prh="open|'+k+'" aria-expanded="'+open+'"><span class="mdTipIc" aria-hidden="true">'+ic+'</span><p>'+value+'<small>'+esc(prh_(label))+'</small></p><span class="prhGo">'+esc(open ? prh_('close') : prh_(gap ? 'fill' : 'change'))+'</span></button>'+(open ? '<div class="prhEd" id="prhEd">'+prhEdHtml_(k)+'</div>' : '');
}
function prhPlanHtml_(date, w, tm){
  var who=prhLeadName_(w), mins=(w && w.mins)||[], gaps=[!who, !(w && w.focus), !mins.length, !tm.from].filter(Boolean).length;
  return '<section class="card" id="prhPlan"><div class="mdHd"><h3>📋 '+esc(prh_('plan'))+'</h3><small class="'+(gaps ? 'prhBad' : 'prhGood')+'">'+esc(gaps ? prh_('gapN',{n:gaps}) : '✓ '+prh_('allSet'))+'</small></div>'+
    prhRow_('who','👤','who', esc(who || prh_('noWho')), !who)+
    prhRow_('focus','🎯','focus', esc(w && w.focus || prh_('noFocus'))+(w && w.scripture ? ' <span class="prhRef">📖 '+esc(w.scripture)+'</span>' : ''), !(w && w.focus))+
    prhRow_('mins','⛪','mins', esc(mins.length ? mins.map(prhName_).join(', ') : prh_('noMins')), !mins.length)+
    prhRow_('time','🕗','time', esc(tm.from ? [prhHours_(tm), tm.place].filter(Boolean).join(' · ') : prh_('noTime')), !tm.from)+
    '<button class="linkbtn inline" data-prh="full|'+date+'">'+esc(prh_('more'))+' ›</button></section>';
}
/* one part of the plan, changed in its place */
function prhEdHtml_(k){
  var T=prhSt_(), F=T.f, date=prhNextWed_(), w=icpWedOf_(date)||{}, acts='<div class="mdEnd"><button class="btn small" data-prh="edSave|'+k+'">'+esc(prh_('save'))+'</button><button class="btn small ghost" data-prh="open|">'+esc(prh_('cancel'))+'</button></div>';
  if(k==='who'){
    var mine=function(p){ return (p.dept===PRH_D && p.ministry===PRH_M) || (p.ministries||[]).indexOf(PRH_D+'|'+PRH_M)>-1; };
    return ppickHtml_({ key:'prhl', chosen:w.leaderId ? [w.leaderId] : [], placeholder:t('Type a name…'), people:(S.roster||[]).filter(function(p){ return p.campus===S.me.campus; }).sort(function(a,b){ return String(a.name).localeCompare(String(b.name)); }).map(function(p){ return { id:p.id, name:p.name, sub:t(p.ministry||p.dept||''), first:mine(p), group:'' }; }),
        onPick:function(id){ prhDo_('set', { date:date, leaderId:id }, function(){ prhSt_().open=''; showMsg(prh_('saved')); }); }, onRemove:function(){ prhDo_('set', { date:date, leaderId:'', leaderName:'' }); } })+
      '<label class="f" for="prhf_guest">'+esc(prh_('guest'))+'</label><input type="text" id="prhf_guest" data-prhf="guest" maxlength="80" value="'+esc(F.guest||'')+'">'+acts;
  }
  if(k==='focus') return '<label class="f" for="prhf_focus">'+esc(prh_('f_focus'))+'</label><input type="text" id="prhf_focus" data-prhf="focus" maxlength="200" value="'+esc(F.focus||'')+'"><label class="f" for="prhf_ref">'+esc(prh_('f_ref'))+'</label><input type="text" id="prhf_ref" data-prhf="ref" maxlength="120" placeholder="'+esc(prh_('f_refPh'))+'" value="'+esc(F.ref||'')+'"><button class="btn small ghost prhIdea" data-prh="idea">🎲 '+esc(prh_('idea'))+'</button>'+acts;
  if(k==='time') return '<div class="prhTwo"><div><label class="f" for="prhf_from">'+esc(prh_('f_from'))+'</label><input type="time" id="prhf_from" data-prhf="from" value="'+esc(F.from||'')+'"></div><div><label class="f" for="prhf_to">'+esc(prh_('f_to'))+'</label><input type="time" id="prhf_to" data-prhf="to" value="'+esc(F.to||'')+'"></div></div><label class="f" for="prhf_place">'+esc(prh_('f_place'))+'</label><input type="text" id="prhf_place" data-prhf="place" maxlength="80" placeholder="'+esc(prh_('f_placePh'))+'" value="'+esc(F.place||'')+'"><p class="hint">'+esc(prh_('everyWed'))+'</p>'+acts;
  var on=F.mins||[], order=prhTurn_(true), first=order.filter(function(m,i){ return on.indexOf(m.key)>-1 || i<8; }), rest=order.filter(function(m){ return first.indexOf(m)<0; });
  var chip=function(m){ var o=on.indexOf(m.key)>-1; return '<button type="button" class="chip'+(o ? ' on' : '')+'" aria-pressed="'+o+'" data-prh="min|'+esc(m.key)+'">'+prhEmoji_(m.key)+' '+esc(prhName_(m.key))+' <small>'+esc(prhAgo_(m.last))+'</small></button>'; };
  return '<p class="hint">'+esc(prh_('pickHow'))+' <b id="prhMinN">'+esc(prh_('chosen',{n:on.length}))+'</b></p><div class="mdChips prhMins">'+first.map(chip).join('')+'</div>'+(rest.length ? '<details class="prhFold"'+(T.allMins ? ' open' : '')+' data-prhfold="allMins"><summary>'+esc(prh_('all'))+' · '+rest.length+'</summary><div class="mdChips prhMins">'+rest.map(chip).join('')+'</div></details>' : '')+acts;
}
function prhOpen_(k){
  var T=prhSt_(), w=icpWedOf_(prhNextWed_())||{}, tm=S.icp.time||{}; T.open=T.open===k ? '' : k; T.th=0; if(S.ppick) delete S.ppick.prhl;
  T.f={ guest:w.leaderId ? '' : w.leaderName||'', focus:w.focus||'', ref:w.scripture||'', mins:(w.mins||[]).slice(), from:tm.from||'', to:tm.to||'', place:tm.place||'' };
}

/* the group chat's message: the day, the time, the focus — never a need, and never who sent one */
function prhMsgText_(date, lang){
  return qrIn_(lang, function(){ var w=icpWedOf_(date)||{}, tm=S.icp.time||{}, who=prhLeadName_(w);
    return ['🙏 '+prh_('title'), '📅 '+[prhDay_(date, true), prhHours_(tm)].filter(Boolean).join(' · '), tm.place ? '📍 '+tm.place : '', w.focus ? '🎯 '+prh_('m_focus',{x:w.focus}) : '', w.scripture ? '📖 '+w.scripture : '',
      (w.mins||[]).length ? '⛪ '+prh_('m_mins',{x:w.mins.map(prhName_).join(', ')}) : '', who ? '👤 '+prh_('m_who',{x:who}) : '', '', prh_('m_come')].filter(function(x,i){ return x || i===7; }).join('\n').replace(/\n{3,}/g,'\n\n'); });
}
function prhMsgHtml_(date){
  var T=prhSt_(), L=T.lang||(LANG==='km' ? 'km' : 'en'), m=prhMsgText_(date, L);
  return '<section class="card" id="prhMsg"><div class="mdHd"><h3>📣 '+esc(prh_('msg'))+'</h3></div><p class="hint">'+esc(prh_('msgHow'))+'</p>'+
    '<div class="mdSeg prhLang" role="group">'+[['en','English'],['km','ខ្មែរ']].map(function(x){ return '<button data-prh="lang|'+x[0]+'" class="'+(L===x[0] ? 'on' : '')+'" aria-pressed="'+(L===x[0])+'">'+x[1]+'</button>'; }).join('')+'</div>'+
    '<details class="prhFold" data-prhfold="see"'+(T.see ? ' open' : '')+'><summary>'+esc(prh_('see'))+'</summary><p class="prhMsgTx" id="prhMsgTx">'+esc(m)+'</p></details>'+
    '<div class="mdEnd prhBtns"><button class="btn small" data-prh="copy">📋 '+esc(prh_('copy'))+'</button><a class="btn small ghost" id="prhTg" target="_blank" rel="noopener" href="https://t.me/share/url?url=&text='+encodeURIComponent(m)+'">✈️ Telegram</a></div></section>';
}
function prhTurnHtml_(date, w){
  var T=prhSt_(), L=prhTurn_(true), on=(w && w.mins)||[], done=L.filter(function(m){ return m.last && prhApart_(m.last, S.icp.today)<=84; }).length, show=T.all ? L : L.slice(0, on.length ? 5 : 3);
  return '<section class="card" id="prhTurn"><h3>🔄 '+esc(prh_('turn'))+'</h3><p class="hint">'+esc(prh_('turnN',{a:done,b:L.length}))+'</p><span class="mdTrack big" aria-hidden="true"><i style="width:'+Math.round(done/Math.max(1,L.length)*100)+'%"></i></span><p class="hint prhGap">'+esc(prh_('turnHow'))+'</p>'+
    show.map(function(m){ var o=on.indexOf(m.key)>-1; return '<div class="mdTipRow prhTurnRow"><span class="mdTipIc" aria-hidden="true">'+prhEmoji_(m.key)+'</span><p>'+esc(prhName_(m.key))+'<small>'+esc(prhAgo_(m.last))+'</small></p>'+(o ? '<span class="prhOn">✓ '+esc(prh_('added'))+'</span>' : '<button class="btn small ghost" data-prh="add|'+esc(m.key)+'" aria-label="'+esc(prh_('addWed')+': '+prhName_(m.key))+'">＋ '+esc(prh_('addWed'))+'</button>')+'</div>'; }).join('')+
    (L.length>show.length ? '<button class="linkbtn inline" data-prh="all">'+esc(prh_('turnAll'))+' · '+L.length+'</button>' : '')+'</section>';
}
function prhNeedsHtml_(){
  var N=(S.icp.needs||[]).filter(function(n){ return n.status==='open'; }).sort(function(a,b){ return a.at<b.at ? -1 : 1; });
  return '<section class="card" id="prhNeeds"><div class="mdHd"><h3>🤲 '+esc(prh_('needs'))+(N.length ? ' · '+N.length : '')+'</h3><button class="linkbtn inline" data-prh="go|icreq">'+(N.length>3 ? esc(prh_('needAll'))+' ›' : '＋ '+esc(prh_('needAdd')))+'</button></div>'+
    (N.length ? N.slice(0,3).map(function(n){ return '<div class="mdTipRow prhNeed" data-prhneed="'+esc(n.id)+'"><span class="mdTipIc" aria-hidden="true">'+(n.private ? '🔒' : n.ministry ? prhEmoji_(n.ministry) : '🙏')+'</span><p>'+esc(n.text)+'<small>'+esc([n.ministry ? prhName_(n.ministry) : '', prh_('since',{d:prhDay_(prhOn_(n.at))}), n.private ? prh_('priv') : ''].filter(Boolean).join(' · '))+'</small></p></div>'; }).join('') : '<p class="hint">'+esc(prh_('noNeeds'))+'</p>')+'</section>';
}
function prhOn_(iso){ var x=Date.parse(iso||''); return isNaN(x) ? S.icp.today : new Date(x+7*36e5).toISOString().slice(0,10); }
/* thanks: testimonies and needs God answered (a private one stays private), then the ones worth asking about */
function prhGodHtml_(but){
  var T=prhSt_(), I=S.icp, L=[], held=(I.weds||[]).filter(function(w){ return w.held===true; })[0];
  (I.weds||[]).forEach(function(w){ if(w.date!==but) (w.testimonies||[]).forEach(function(x){ L.push({ d:w.date, text:x.text, sub:'' }); }); });
  (I.needs||[]).forEach(function(n){ if(n.status==='answered' && !n.private) L.push({ d:n.wed, text:n.answer||n.text, sub:n.answer ? prh_('needWas',{x:n.text}) : '' }); });
  L.sort(function(a,b){ return a.d<b.d ? 1 : -1; });
  var askN=(I.needs||[]).filter(function(n){ return n.status==='prayed' && !n.private && prhApart_(n.wed, I.today)>=7 && prhApart_(n.wed, I.today)<=120; }).slice(0,2);
  return '<section class="card prhGod" id="prhGod"><h3>🎉 '+esc(prhSimple_() ? prhs_('godS') : prh_('god'))+'</h3>'+(L.length ? L.slice(0,3).map(function(x){ return '<div class="prhTes"><p>'+esc(x.text)+'</p><small>'+esc([x.sub, prhDay_(x.d)].filter(Boolean).join(' · '))+'</small></div>'; }).join('') : '<p class="hint">'+esc(prh_('godNone'))+'</p>')+
    (held ? (T.tesOpen ? '<div class="prhEd"><label class="f" for="prhf_tes">'+esc(prh_('w_god'))+'</label><textarea id="prhf_tes" data-prhf="tes" rows="2" maxlength="400" placeholder="'+esc(prh_('tesPh'))+'">'+esc(T.f.tes||'')+'</textarea><p class="hint">'+esc(prh_('w_godHow'))+'</p><div class="mdEnd"><button class="btn small" data-prh="tesSave|'+held.date+'">'+esc(prh_('save'))+'</button><button class="btn small ghost" data-prh="tesOpen">'+esc(prh_('cancel'))+'</button></div></div>' : '<button class="btn small ghost" data-prh="tesOpen">＋ '+esc(prh_('tesAdd'))+'</button>') : '')+
    (askN.length ? '<div class="prhAnsQ"><b>'+esc(prh_('answeredQ'))+'</b>'+askN.map(function(n){ return '<div class="mdTipRow"><p>'+esc(n.text)+'<small>'+esc(prh_('prayedOn',{d:prhDay_(n.wed)}))+'</small></p><button class="btn small ghost" data-icpneed="'+esc(n.id)+'|answered">🎉 '+esc(prh_('yesAns'))+'</button></div>'; }).join('')+'</div>' : '')+'</section>';
}
/* the fast: running or near, or — from mid-November until January is out — time to plan it */
function prhFastHtml_(){
  var I=S.icp, f=(I.fasts||[]).filter(function(x){ return x.state==='running'; })[0]||(I.fasts||[]).filter(function(x){ return x.state==='coming'; }).sort(function(a,b){ return a.start<b.start ? -1 : 1; })[0], md=I.today.slice(5);
  if(!f){
    if(!(md>='11-15' || md<='01-31') || (I.fasts||[]).some(function(x){ return prhApart_(x.end, I.today)<60; })) return '';
    return '<section class="card prhFast" id="prhFast"><h3>🕊️ '+esc(prh_('fPlan'))+'</h3><p class="hint">'+esc(prh_('fPlanSub'))+'</p><button class="btn small" data-prh="fastNew">'+esc(prh_('fPlanB'))+'</button></section>';
  }
  var n=prhApart_(I.today, f.start), p=(f.plan||[])[f.state==='running' ? f.day-1 : 0]||{}, c=f.counts||{}, late=(f.gatherings||[]).filter(function(g){ return g.held==null && addDaysISO_(f.start, g.day-1)<I.today; }).length;
  return '<section class="card prhFast" id="prhFast"><div class="mdHd"><h3>🕊️ '+esc(f.title)+'</h3><small>'+esc(f.state==='running' ? prh_('fDay',{n:f.day,m:f.days}) : n===1 ? prh_('fIn1') : prh_('fIn',{n:n}))+'</small></div>'+
    (f.state==='running' && (p.focus || p.ref) ? '<p class="prhFastF"><b>'+esc(p.focus||'')+'</b>'+(p.ref ? ' 📖 '+esc(p.ref) : '')+'</p>' : '')+'<p class="hint">'+esc([prh_('fJoin',{n:c.joined||0}), f.state==='running' ? prh_('fToday',{n:c.today||0}) : ''].filter(Boolean).join(' · '))+'</p>'+(late ? '<p class="hint">✏️ '+esc(prh_('fAsk',{n:late}))+'</p>' : '')+
    '<button class="btn small ghost" data-prh="go|icfast">'+esc(prh_('fOpen'))+' ›</button></section>';
}
function prhChartHtml_(){
  var I=S.icp, end=prhLastWed_(), R=[]; if(end===I.today && !(icpWedOf_(end)||{}).held) end=addDaysISO_(end, -7);
  for(var i=11;i>=0;i--){ var d=addDaysISO_(end, -7*i), w=icpWedOf_(d); R.push({ d:d, n:w && w.held===true && w.came!=null ? w.came : null, k:!w || w.held==null ? 'no' : w.held===false ? 'off' : 'held' }); }
  var C=R.filter(function(r){ return r.n!=null; }), max=Math.max.apply(null, [1].concat(C.map(function(r){ return r.n; })));
  var h='<section class="card" id="prhChart"><h3>👥 '+esc(prh_('chart'))+'</h3>'; if(!R.some(function(r){ return r.k!=='no'; })) return h+'<p class="hint">'+esc(prh_('chartNone'))+'</p></section>';
  if(C.length) h+='<p class="hint">'+esc(prh_('avg',{n:Math.round(C.reduce(function(a,r){ return a+r.n; }, 0)/C.length)}))+'</p>';
  h+='<div class="prhBars" role="list">'+R.map(function(r,i){ var D=prhDay_(r.d), m=!i || R[i-1].d.slice(0,7)!==r.d.slice(0,7);
    return '<span class="prhBar '+(r.n!=null ? 'n' : r.k)+'" role="listitem" aria-label="'+esc(prh_(r.n!=null ? 'c_n' : 'c_'+r.k,{d:D,n:r.n}))+'"><b aria-hidden="true">'+(r.n!=null ? r.n : r.k==='held' ? '✓' : r.k==='off' ? '✗' : '–')+'</b><i style="height:'+(r.n!=null ? Math.max(4, Math.round(r.n/max*84)) : 2)+'px"></i><small aria-hidden="true">'+Number(r.d.slice(8))+(m ? '<br>'+esc(t(MONTH_SHORT[Number(r.d.slice(5,7))-1])) : '')+'</small></span>'; }).join('')+'</div>';
  return h+(R.some(function(r){ return r.n==null; }) ? '<p class="hint prhKey">'+esc(prh_('key'))+'</p>' : '')+'</section>';
}
function prhYearHtml_(){
  var D=S.icp.dash||{}; if(!D.wedsHeld && !D.gatheringsHeld && !D.answered) return '';
  return '<section class="card" id="prhYear"><h3>📈 '+esc(prh_('year',{y:D.year}))+'</h3><div class="tcYear">'+[['y_w',D.wedsHeld],['y_h',D.hours],['y_m',D.ministries],['y_a',(D.testimonies||0)+(D.answered||0)]].map(function(x){ return '<span><b>'+esc(String(x[1]||0))+'</b>'+esc(prh_(x[0]))+'</span>'; }).join('')+'</div><button class="linkbtn inline" data-prh="go|icdash">'+esc(prh_('yearAll'))+' ›</button></section>';
}

/* ---------- Praying now ---------- */
function prhList_(date){
  var w=icpWedOf_(date)||{ mins:[], items:[] }, tk=w.ticks||[], N=(S.icp.needs||[]).filter(function(n){ return (n.status==='open' && n.wed<=date) || (n.status!=='open' && n.wed===date); }).sort(function(a,b){ return a.at<b.at ? -1 : 1; });
  return { w:w, mins:w.mins.map(function(k){ return { id:k, on:tk.indexOf(k)>-1 }; }), items:(w.items||[]).map(function(x){ return { id:'i:'+x, text:x, on:tk.indexOf('i:'+x)>-1 }; }),
    needs:N.filter(function(n){ return !n.private; }), priv:N.filter(function(n){ return n.private; }) };
}
function prhTickHtml_(kind, id, on, ic, title, sub, can){
  return '<button class="prhTick'+(on ? ' on' : '')+'" aria-pressed="'+on+'"'+(can ? '' : ' disabled')+' data-prh="tick" data-prhkind="'+kind+'" data-prhid="'+esc(id)+'"><i aria-hidden="true">'+(on ? '✓' : '')+'</i><span><b>'+(ic ? ic+' ' : '')+esc(title)+'</b>'+(sub ? '<small>'+esc(sub)+'</small>' : '')+'</span></button>';
}
function prhNowHtml_(date){
  var T=prhSt_(), I=S.icp, L=prhList_(date), w=L.w, can=date===I.today, live=can && w.startAt && !w.endAt, who=prhLeadName_(w), all=L.mins.concat(L.items, L.needs.concat(L.priv).map(function(n){ return { on:n.status!=='open' }; })), did=all.filter(function(x){ return x.on; }).length;
  var need=function(n){ return prhTickHtml_('need', n.id, n.status!=='open', '', n.text, n.ministry ? prhName_(n.ministry) : '', can && n.status!=='answered'); };
  var h='<section class="prhNow'+(live ? ' live' : '')+'" id="prhNow">';
  if(live) h+='<button class="linkbtn inline prhLeave" data-prh="part|ready">← '+esc(prh_('leave'))+'</button>';
  h+='<div class="prhFocus"><small>'+(live ? '<span class="prhDot" aria-hidden="true"></span> '+esc(prh_('since2',{t:calTime_(prhAt_(w.startAt))}))+' · <span id="prhRan">'+esc(prhRan_(w.startAt))+'</span>' : '🙏 '+esc(prhDay_(date, true)))+'</small><h2>'+esc(w.focus || prh_('title'))+'</h2>'+(w.scripture ? '<p class="prhBigRef">📖 '+esc(w.scripture)+'</p>' : '')+(who ? '<p>'+esc(prh_('n_led',{x:who}))+'</p>' : '')+(w.worship ? '<p>🎵 '+esc(w.worship)+'</p>' : '')+
    (can && !live ? (w.endAt ? '<button class="btn small ghost" data-prh="start">'+esc(prh_('again'))+'</button>' : '<button class="btn prhStart" data-prh="start">▶ '+esc(prh_('begin'))+'</button><p class="hint">'+esc(prh_('beginHow'))+'</p>') : '')+'</div>';
  if(!can) h+='<p class="hint prhCenter">'+esc(prh_('notDay',{d:prhDay_(date, true)}))+'</p>';
  if(!all.length) h+='<section class="card prhEmpty"><p>'+esc(prh_('empty'))+'</p><button class="btn small" data-prh="make">✨ '+esc(prh_('make'))+'</button></section>';
  if(L.mins.length) h+='<h3>'+esc(prh_('ourMins'))+'</h3>'+L.mins.map(function(m){ var i=m.id.lastIndexOf('|'), ld=ministryLeaders_(S.me.campus, m.id.slice(0,i), m.id.slice(i+1)).slice(0,2).map(function(p){ return String(p.name).split(' ')[0]; }).join(', '); return prhTickHtml_('min', m.id, m.on, prhEmoji_(m.id), prhName_(m.id), ld ? prh_('prayWith',{x:ld}) : '', can); }).join('');
  if(L.needs.length) h+='<h3>'+esc(prh_('ourNeeds'))+'</h3>'+L.needs.map(need).join('');
  if(L.items.length) h+='<h3>'+esc(prh_('other'))+'</h3>'+L.items.map(function(x){ return prhTickHtml_('min', x.id, x.on, '', x.text, '', can); }).join('');
  if(L.priv.length) h+='<details class="prhFold prhPriv" data-prhfold="priv"'+(T.priv ? ' open' : '')+'><summary>🔒 '+esc(prh_('privN',{n:L.priv.length}))+'</summary><p class="hint">'+esc(prh_('privHow'))+'</p>'+L.priv.map(need).join('')+'</details>';
  h+='<p class="hint prhCenter" id="prhUnsent"'+(T.stuck ? '' : ' hidden')+'>📴 '+esc(prh_('unsent'))+'</p>';
  if(can && (live || did) && !w.endAt) h+='<div class="prhFoot"><div><b id="prhDid">'+esc(prh_('doneN',{a:did,b:all.length}))+'</b><span class="mdTrack" aria-hidden="true"><i id="prhDidBar" style="width:'+Math.round(did/Math.max(1,all.length)*100)+'%"></i></span></div><button class="btn" data-prh="finish">🙏 '+esc(prh_('finish'))+'</button></div>';
  return h+'</section>';
}
function prhAt_(iso){ return new Date(Date.parse(iso)+7*36e5).toISOString().slice(11,16); }
function prhRan_(iso){ return prh_('minN',{n:Math.max(0, Math.floor((Date.now()-Date.parse(iso))/6e4))}); }
/* a tick painted where it stands: no redraw, so the list never jumps under a finger */
function prhPaint_(b, on){
  b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); b.querySelector('i').textContent=on ? '✓' : '';
  var a=document.querySelectorAll('#prhNow .prhTick'), n=document.querySelectorAll('#prhNow .prhTick.on').length, d=document.getElementById('prhDid'), r=document.getElementById('prhDidBar');
  if(d) d.textContent=prh_('doneN',{a:n,b:a.length}); if(r) r.style.width=Math.round(n/Math.max(1,a.length)*100)+'%';
}

/* ---------- How it went ---------- */
function prhWentDraft_(date){
  var T=prhSt_(); if(T.went && T.went.date===date) return T.went;
  var w=icpWedOf_(date)||{ mins:[] }, tm=S.icp.time||{}, u=tm.from && tm.to ? (prhMin_(tm.to)-prhMin_(tm.from))/60 : null, began=!!w.startAt;
  return T.went={ date:date, held:w.held!=null ? w.held : began ? true : null, came:w.came==null ? null : w.came, hours:w.hours!=null ? w.hours : u, kept:began && w.hours!=null, usual:w.hours==null && u!=null, ticks:w.ticks ? prhCovered_(w) : w.mins.slice(), mins:w.mins.slice(), tes:'', tid:'t'+Date.now().toString(36)+Math.random().toString(36).slice(2,8) };
}
function prhWentHtml_(date){
  var T=prhSt_(), w=icpWedOf_(date), told=w && w.held!=null, edit=!told || T.edit===date, h='<section class="card prhWent" id="prhWent" data-prhdate="'+date+'"><small class="prhWhen">'+esc(prhWhen_(date))+'</small><h2>'+esc(told && !edit ? prhDay_(date, true) : prh_('ask',{d:prhDay_(date, true)}))+'</h2>';
  if(!edit){
    if(w.held===false) h+='<p>'+esc(prh_('w_off'))+'</p>';
    else h+='<p class="prhSum">✓ '+esc([prh_('w_yes'), w.came!=null ? prh_('w_people',{n:w.came}) : '', w.hours ? prhLong_(w.hours) : '', prhCovered_(w).length ? prh_('w_minsN',{n:prhCovered_(w).length}) : ''].filter(Boolean).join(' · '))+'</p>'+
      (w.testimonies||[]).map(function(x){ return '<div class="prhTes"><p>🎉 '+esc(x.text)+'</p><button class="linkbtn inline" data-prh="tesDel|'+date+'|'+esc(x.id)+'">'+esc(prh_('remove'))+'</button></div>'; }).join('');
    h+='<div class="mdEnd"><button class="btn small ghost" data-prh="edit|'+date+'">✎ '+esc(prh_('change'))+'</button></div></section>';
    return h+(w.held===true ? '<div class="prhCols"><div class="prhCol">'+prhGodHtml_(date)+'</div><div class="prhCol">'+prhChartHtml_()+'</div></div>' : prhChartHtml_())+'<button class="btn ghost prhWeds" data-prh="go|icwed">📅 '+esc(prh_('weds'))+'</button>';
  }
  var F=prhWentDraft_(date), q=function(k){ return '<div class="f">'+esc(prh_(k))+'</div>'; };
  h+=q('w_did')+'<div class="mdChips prhYN" role="group"><button class="chip'+(F.held===true ? ' on' : '')+'" aria-pressed="'+(F.held===true)+'" data-prh="held|1">🙏 '+esc(prh_('yes'))+'</button><button class="chip'+(F.held===false ? ' on' : '')+'" aria-pressed="'+(F.held===false)+'" data-prh="held|0">'+esc(prh_('no'))+'</button></div>';
  if(F.held===true){
    h+=q('w_came')+'<div class="prhStep"><button data-prh="came|-1" aria-label="'+esc(prh_('less'))+'"'+(F.came ? '' : ' disabled')+'>−</button><b id="prhCame" aria-live="polite">'+(F.came==null ? '?' : F.came)+'</b><button data-prh="came|1" aria-label="'+esc(prh_('plus'))+'">＋</button></div><div class="mdChips prhNear six">'+[5,10,15,20,30,40].map(function(n){ return '<button class="chip'+(F.came===n ? ' on' : '')+'" aria-pressed="'+(F.came===n)+'" data-prh="cameSet|'+n+'">'+n+'</button>'; }).join('')+'</div>';
    var hs=[0.5,0.75,1,1.5,2]; if(F.hours && hs.indexOf(F.hours)<0) hs=hs.concat([F.hours]).sort(function(a,b){ return a-b; });
    h+=q('w_long')+'<div class="mdChips prhNear">'+hs.map(function(n){ return '<button class="chip'+(F.hours===n ? ' on' : '')+'" aria-pressed="'+(F.hours===n)+'" data-prh="hours|'+n+'">'+esc(prhLong_(n))+'</button>'; }).join('')+'</div>'+(F.kept || F.usual ? '<p class="hint">⏱ '+esc(prh_(F.kept ? 'w_kept' : 'w_usual'))+'</p>' : '');
    var chip=function(k){ var o=F.ticks.indexOf(k)>-1; return '<button class="chip'+(o ? ' on' : '')+'" aria-pressed="'+o+'" data-prh="wmin|'+esc(k)+'">'+(o ? '✓ ' : '')+prhEmoji_(k)+' '+esc(prhName_(k))+'</button>'; }, mine=F.mins, oth=prhMins_().map(function(m){ return m.key; }).filter(function(k){ return mine.indexOf(k)<0; });
    if(!prhSimple_()) h+=q('w_mins')+(mine.length ? '<div class="mdChips prhMins">'+mine.map(chip).join('')+'</div>' : '')+'<details class="prhFold" data-prhfold="wall"'+(T.wall ? ' open' : '')+'><summary>＋ '+esc(prh_('w_others'))+'</summary><div class="mdChips prhMins">'+oth.map(chip).join('')+'</div></details>';
    h+='<label class="f" for="prhf_wtes">🎉 '+esc(prh_('w_god'))+'</label>'+((w && w.testimonies)||[]).map(function(x){ return '<div class="prhTes"><p>'+esc(x.text)+'</p></div>'; }).join('')+'<textarea id="prhf_wtes" data-prhf="wtes" rows="3" maxlength="400" placeholder="'+esc(prh_('tesPh'))+'">'+esc(F.tes)+'</textarea><p class="hint">'+esc(prh_('w_godHow'))+'</p>';
  }
  h+='<div class="prhSave"><button class="btn" data-prh="wentSave"'+(F.held==null ? ' disabled' : '')+'>'+esc(prh_('save'))+'</button>'+(told ? '<button class="btn ghost" data-prh="wentNo">'+esc(prh_('cancel'))+'</button>' : '')+'</div>';
  if(date===S.icp.today && w && w.endAt) h+='<button class="linkbtn inline" data-prh="start">'+esc(prh_('again'))+'</button>';
  return h+'</section>';
}

/* ---------- after a draw: the clock, other phones, the screen kept on ---------- */
var _prhLive=0, _prhWake=null;
function bindPrh_(){
  clearTimeout(_prhLive); var pg=document.getElementById('prhDash'), live=document.querySelector('#prhNow.live');
  if(!live && _prhWake){ try { _prhWake.release(); } catch(e){} _prhWake=null; }
  if(!pg) return;
  if(live && !_prhWake) try { if(navigator.wakeLock && navigator.wakeLock.request) navigator.wakeLock.request('screen').then(function(x){ if(document.querySelector('#prhNow.live')) _prhWake=x; else x.release(); }, function(){}); } catch(e){}
  _prhLive=setTimeout(function(){
    var T=prhSt_(), el=document.activeElement, typing=(el && /^(INPUT|SELECT|TEXTAREA)$/.test(el.tagName)) || T.open || T.went || T.tesOpen || T.ed || T.filling, r=document.getElementById('prhRan'), w=S.icp && icpWedOf_(S.icp.today);
    if(r && w && w.startAt) r.textContent=prhRan_(w.startAt);
    /* others tick on their own phones: look again every half minute while praying, and when the page has sat for five */
    if(!document.hidden && !typing && !T.q.length && !S.icpBusy && Date.now()-T.at>(live ? 28e3 : 3e5)){ T.at=Date.now(); icpLoad_(); } bindPrh_();
  }, live ? 15e3 : 6e4);
}
document.addEventListener('visibilitychange', function(){
  if(document.hidden){ _prhWake=null; return; }   // the phone lets go of it by itself
  if(document.getElementById('prhDash') && S.prh && !S.prh.open && !S.prh.went && !S.prh.tesOpen && !S.prh.q.length && Date.now()-S.prh.at>2e4){ S.prh.at=Date.now(); icpLoad_(); }
});

/* ---------- taps and typing ---------- */
document.addEventListener('input', function(e){
  var f=e.target && e.target.getAttribute && e.target.getAttribute('data-prhf'); if(!f || !S.prh) return;
  if(f==='wtes'){ if(S.prh.went) S.prh.went.tes=e.target.value; } else S.prh.f[f]=e.target.value;
});
document.addEventListener('toggle', function(e){ var k=e.target && e.target.getAttribute && e.target.getAttribute('data-prhfold'); if(k && S.prh) S.prh[k]=e.target.open; }, true);
document.addEventListener('click', function(e){
  /* the Dashboard's own tab comes back to the right moment */
  var tb=e.target && e.target.closest ? e.target.closest('.mmTabs [data-mmtab="prhdash"]') : null; if(tb && S.prh){ S.prh.part=''; S.prh.date=''; S.prh.open=''; S.prh.sub=''; S.prh.ed=null; if(document.getElementById('prhDash')) render(); return; }
  var b=e.target && e.target.closest ? e.target.closest('[data-prh]') : null; if(!b || !S.me || !S.icp || b.disabled) return;
  var v=b.getAttribute('data-prh'), a=v.split('|'), op=a[0], rest=v.slice(op.length+1), T=prhSt_(), F=T.went, part=prhPart_(), date=prhDate_(part), top=function(){ window.scrollTo(0,0); }; gpTap();
  if(op==='part'){ T.part=rest; T.date=''; T.open=''; T.went=null; T.edit=''; render(); top(); }
  else if(op==='go'){ S.mmTab=rest; render(); top(); }
  else if(op==='tell'){ T.part='went'; T.date=rest; T.went=null; render(); top(); }
  else if(op==='make'){ var P=prhIdea_(); P.date=date; prhDo_('set', P, function(){ showMsg(prh_('made')); }); }
  else if(op==='open'){ prhOpen_(rest); render(); var ed=document.getElementById('prhEd'); if(ed && ed.scrollIntoView) ed.scrollIntoView({ block:'nearest' }); }
  else if(op==='idea'){ var L=prhThemes_(), x=L[T.th++%L.length]; if(x.ref===T.f.ref) x=L[T.th++%L.length]; T.f.focus=LANG==='km' ? x.km : x.en; T.f.ref=x.ref; render(); }
  else if(op==='min'){ var i=T.f.mins.indexOf(rest); if(i>-1) T.f.mins.splice(i,1); else T.f.mins.push(rest); b.classList.toggle('on', i<0); b.setAttribute('aria-pressed', i<0); var mn=document.getElementById('prhMinN'); if(mn) mn.textContent=prh_('chosen',{n:T.f.mins.length}); }
  else if(op==='edSave'){
    var done=function(){ T.open=''; showMsg(prh_('saved')); };
    if(rest==='time'){ if(!T.f.from || (T.f.to && T.f.to<=T.f.from)){ showMsg(prh_('badTime')); return; } prhDo_('time', { from:T.f.from, to:T.f.to, place:T.f.place }, done); }
    else if(rest==='who'){ var g=String(T.f.guest||'').trim(); if(!g){ T.open=''; render(); return; } prhDo_('set', { date:date, leaderName:g }, done); }
    else prhDo_('set', rest==='focus' ? { date:date, focus:T.f.focus, scripture:T.f.ref } : { date:date, mins:T.f.mins }, done);
  }
  else if(op==='full'){ S.mmTab='icwed'; icpStartEdit_(rest); render(); var fm=document.getElementById('icpForm'); if(fm && fm.scrollIntoView) fm.scrollIntoView({ block:'start' }); }
  else if(op==='add'){ var w=icpWedOf_(date); prhDo_('set', { date:date, mins:((w && w.mins)||[]).concat([rest]) }, function(){ showMsg(prh_('added')); }); }
  else if(op==='all'){ T.all=true; render(); }
  else if(op==='lang'){ T.lang=rest; render(); }
  else if(op==='copy') mdCopyText_(prhMsgText_(date, T.lang||(LANG==='km' ? 'km' : 'en')), prh_('copied'));
  else if(op==='fastNew'){ S.mmTab='icfast'; fastStartEdit_(''); render(); top(); }
  else if(op==='tesOpen'){ T.tesOpen=!T.tesOpen; if(T.tesOpen) T.f.tes=T.f.tes||''; else T.f.tes=''; render(); }
  else if(op==='tesSave'){ var tx=String(T.f.tes||'').trim(); if(!tx) return; prhDo_('set', { date:rest, tes:tx }, function(){ T.tesOpen=false; T.f.tes=''; showMsg(prh_('saved')); prhParty_('prhGod'); }); }
  else if(op==='tesDel'){ if(!gpAsk_(prh_('removeQ'))) return; prhDo_('tesDel', { date:a[1], id:a[2] }); }
  else if(op==='tick'){ var on=!b.classList.contains('on'); prhPaint_(b, on); prhTick_(date, b.getAttribute('data-prhkind'), b.getAttribute('data-prhid'), on); if(!document.querySelector('.prhFoot') && on) render(); }
  else if(op==='start') prhDo_('start', { date:S.icp.today }, function(){ T.part='now'; T.date=''; T.went=null; T.edit=''; setTimeout(top, 20); });
  else if(op==='finish'){
    var fin=function(){ prhDo_('finish', { date:date }, function(){ T.part='went'; T.date=''; T.went=null; T.edit=date; showMsg(prh_('thanks')); setTimeout(top, 20); prhParty_('prhWent'); }); };
    if(T.q.length){ T.after=fin; prhSend_(); } else fin();   // the last ticks first
  }
  else if(op==='edit'){ T.edit=rest; T.went=null; render(); }
  else if(op==='wentNo'){ T.edit=''; T.went=null; render(); }
  else if(!F) return;
  else if(op==='held'){ F.held=rest==='1'; render(); }
  else if(op==='came'){ F.came=Math.max(0, Math.min(2000, (F.came||0)+Number(rest))); render(); }
  else if(op==='cameSet'){ F.came=Number(rest); render(); }
  else if(op==='hours'){ F.hours=Number(rest); F.kept=F.usual=false; render(); }
  else if(op==='wmin'){ var j=F.ticks.indexOf(rest); if(j>-1) F.ticks.splice(j,1); else { F.ticks.push(rest); if(F.mins.indexOf(rest)<0) F.mins.push(rest); } render(); }
  else if(op==='wentSave'){
    var y={ date:F.date, held:F.held }; if(F.held){ var ow=icpWedOf_(F.date); y.came=F.came; y.hours=F.hours; y.ticks=F.ticks.concat(((ow && ow.ticks)||[]).filter(function(k){ return k.slice(0,2)==='i:'; })); if(F.tes.trim()){ y.tes=F.tes.trim(); y.tesId=F.tid; } }
    prhDo_('set', y, function(){ T.part='went'; T.date=F.date; T.went=null; T.edit=''; showMsg(prh_(y.held ? 'thanks' : 'saved')); setTimeout(top, 20); if(y.tes) prhParty_('prhWent'); });
  }
});
function prhParty_(id){ setTimeout(function(){ var el=document.getElementById(id); if(el && typeof gpConfetti==='function') gpConfetti(el); }, 60); }

/* ==================== The simpler Dashboard (Dec 2026, Andrew) ====================
   "I'm confused by the plan, every ministry in turn … we're praying for like usually a nation or a conflict. Sometimes we
   pray for our base … a rotation of who leads (monthly or quarterly, set by the ministry leader) … whoever leads plans the
   topic … the steps of intercession … keep the QR thing easy to find as a main part … just a dashboard, it'll have
   everything … What God spoke … and then our plan."
   One page, no moments and no Our tools: this Wednesday (who leads, what we pray for), the words board with its QR, who
   leads the coming weeks, the steps, what God spoke. The fast, the needs, the year and every Wednesday open from the foot
   of it, under ← Dashboard. The older three-moment page stays for a test browser without `gp-prh-simple`. */
function prhSimple_(){ return !navigator.webdriver || lsGet('gp-prh-simple')==='1'; }
var PRH_STEPS=[
  { en:'Worship. Thank God and turn our eyes to Him.', km:'ថ្វាយបង្គំ។ អរព្រះគុណព្រះ ហើយបែរភ្នែកទៅរកទ្រង់។' },
  { en:'Clean hearts. Confess what is in the way, and forgive.', km:'ចិត្តស្អាត។ សារភាពអ្វីដែលរារាំង ហើយអត់ទោស។' },
  { en:'Listen. Ask the Holy Spirit how to pray, and wait quietly.', km:'ស្ដាប់។ សុំព្រះវិញ្ញាណបរិសុទ្ធបង្ហាញពីរបៀបអធិស្ឋាន ហើយរង់ចាំដោយស្ងៀមស្ងាត់។' },
  { en:'Pray what He shows — out loud, one thing at a time, agreeing together.', km:'អធិស្ឋានអ្វីដែលទ្រង់បង្ហាញ — ឮៗ ម្ដងមួយរឿង ដោយយល់ស្របជាមួយគ្នា។' },
  { en:'Pray God’s word over it.', km:'អធិស្ឋានដោយប្រើព្រះបន្ទូលរបស់ព្រះ។' },
  { en:'Write down what God spoke (scan the QR), and end with thanks.', km:'សរសេរអ្វីដែលព្រះមានបន្ទូល (ស្កេន QR) ហើយបញ្ចប់ដោយការអរព្រះគុណ។' }
];
var PRHS_TX={
  thisWed:{en:'This Wednesday',km:'ថ្ងៃពុធនេះ'}, leads:{en:'Leads',km:'អ្នកដឹកនាំ'}, topic:{en:'We pray for',km:'យើងអធិស្ឋានសម្រាប់'},
  noLead:{en:'Nobody yet — tap to choose',km:'មិនទាន់មាន — ចុចដើម្បីជ្រើស'}, noTopic:{en:'No topic yet — tap to write it',km:'មិនទាន់មានប្រធានបទ — ចុចដើម្បីសរសេរ'},
  topicL:{en:'What are we praying for?',km:'តើយើងអធិស្ឋានសម្រាប់អ្វី?'}, topicPh:{en:'A nation, a conflict, our base…',km:'ប្រទេសមួយ ជម្លោះមួយ មូលដ្ឋានរបស់យើង…'},
  topicHow:{en:'Whoever leads that week chooses the topic.',km:'អ្នកដែលដឹកនាំសប្ដាហ៍នោះ ជាអ្នកជ្រើសប្រធានបទ។'},
  kNation:{en:'🌏 A nation',km:'🌏 ប្រទេសមួយ'}, kConflict:{en:'🕊️ A conflict',km:'🕊️ ជម្លោះមួយ'}, kBase:{en:'🏠 Our base',km:'🏠 មូលដ្ឋានរបស់យើង'},
  refL:{en:'A Bible passage (if you like)',km:'អត្ថបទគម្ពីរ (បើចង់)'}, whoL:{en:'Who leads?',km:'តើអ្នកណាដឹកនាំ?'}, guestL:{en:'Or type a name (a guest)',km:'ឬវាយឈ្មោះ (ភ្ញៀវ)'},
  rota:{en:'Who leads · the coming weeks',km:'អ្នកដឹកនាំ · សប្ដាហ៍ខាងមុខ'}, rotaHow:{en:'Tap a week to choose who leads it and what we pray for.',km:'ចុចលើសប្ដាហ៍មួយ ដើម្បីជ្រើសអ្នកដឹកនាំ និងអ្វីដែលយើងអធិស្ឋាន។'},
  rotaQ:{en:'Show the whole quarter',km:'បង្ហាញពេញមួយត្រីមាស'}, rotaLess:{en:'Show fewer',km:'បង្ហាញតិចជាងនេះ'},
  fill:{en:'🔁 Fill the empty weeks in turn',km:'🔁 បំពេញសប្ដាហ៍ទំនេរតាមវេន'}, fillHow:{en:'Takes the intercession team in turn. Change any week after.',km:'យកក្រុមអធិស្ឋានតាមវេន។ អាចប្ដូរសប្ដាហ៍ណាមួយក្រោយមក។'}, filled:{en:'Filled in — change any week you like',km:'បំពេញរួច — ប្ដូរសប្ដាហ៍ណាក៏បាន'},
  open:{en:'Not chosen',km:'មិនទាន់ជ្រើស'}, steps:{en:'How we pray together',km:'របៀបដែលយើងអធិស្ឋានជាមួយគ្នា'}, stepsEdit:{en:'Change the steps',km:'ប្ដូរជំហាន'},
  stepsL:{en:'One step on each line',km:'មួយជំហានក្នុងមួយបន្ទាត់'}, stepsBack:{en:'Back to the starting steps',km:'ត្រឡប់ទៅជំហានដើម'}, stepsNone:{en:'Write at least one step.',km:'សូមសរសេរយ៉ាងហោចណាស់មួយជំហាន។'},
  godS:{en:'What God spoke',km:'អ្វីដែលព្រះមានបន្ទូល'}, more:{en:'More',km:'ផ្សេងទៀត'}, mFast:{en:'21-day fast',km:'ការតមអាហារ ២១ ថ្ងៃ'}, mNeeds:{en:'Prayer needs',km:'សំណូមពរអធិស្ឋាន'}, mYear:{en:'This year',km:'ឆ្នាំនេះ'}, mWeds:{en:'Every Wednesday',km:'រាល់ថ្ងៃពុធ'},
  time:{en:'Change the time or place',km:'ប្ដូរម៉ោង ឬទីកន្លែង'}, setTime:{en:'Set the time and place',km:'កំណត់ម៉ោង និងទីកន្លែង'}, done:{en:'Done',km:'រួចរាល់'}
};
function prhs_(k){ var x=PRHS_TX[k]||{ en:k }; return LANG==='km' && x.km ? x.km : x.en; }
function prhsTeam_(){
  return (S.roster||[]).filter(function(p){ return p.campus===S.me.campus && ((p.dept===PRH_D && p.ministry===PRH_M) || (p.ministries||[]).indexOf(PRH_D+'|'+PRH_M)>-1 || (p.leads||[]).indexOf(PRH_D+'|'+PRH_M)>-1); })
    .sort(function(a,b){ return String(a.name).localeCompare(String(b.name)); });
}
function prhsOpen_(date, k){
  var T=prhSt_(), w=icpWedOf_(date)||{}, tm=S.icp.time||{}, same=T.ed && T.ed.date===date && T.ed.k===k; if(S.ppick) delete S.ppick.prhl;
  T.ed=same ? null : { date:date, k:k };
  T.f={ guest:w.leaderId ? '' : w.leaderName||'', focus:w.focus||'', ref:w.scripture||'', mins:(w.mins||[]).slice(), from:tm.from||'', to:tm.to||'', place:tm.place||'',
    steps:(S.icp.steps && S.icp.steps.length ? S.icp.steps : PRH_STEPS.map(function(x){ return LANG==='km' ? x.km : x.en; })).join('\n') };
}
function prhsActs_(k, extra){ return '<div class="mdEnd">'+(extra||'')+'<button class="btn small" data-prh="ssave|'+k+'">'+esc(prh_('save'))+'</button><button class="btn small ghost" data-prh="sclose">'+esc(prh_('cancel'))+'</button></div>'; }
/* one week's plan, changed in its place: who leads it, and what we pray for */
function prhsPlanEd_(date){
  var T=prhSt_(), F=T.f, w=icpWedOf_(date)||{}, team=prhsTeam_().map(function(p){ return p.id; });
  return '<div class="prhEd prhsEd" id="prhsEd" data-prhsdate="'+date+'"><div class="f">'+esc(prhs_('whoL'))+'</div>'+
    ppickHtml_({ key:'prhl', chosen:w.leaderId ? [w.leaderId] : [], placeholder:t('Type a name…'), people:(S.roster||[]).filter(function(p){ return p.campus===S.me.campus; }).sort(function(a,b){ return String(a.name).localeCompare(String(b.name)); }).map(function(p){ return { id:p.id, name:p.name, sub:t(p.ministry||p.dept||''), first:team.indexOf(p.id)>-1, group:'' }; }),
      onPick:function(id){ prhDo_('set', { date:date, leaderId:id }, function(){ showMsg(prh_('saved')); }); }, onRemove:function(){ prhDo_('set', { date:date, leaderId:'', leaderName:'' }); } })+
    '<label class="f" for="prhf_guest">'+esc(prhs_('guestL'))+'</label><input type="text" id="prhf_guest" data-prhf="guest" maxlength="80" value="'+esc(F.guest||'')+'">'+
    '<label class="f" for="prhf_focus">'+esc(prhs_('topicL'))+'</label><input type="text" id="prhf_focus" data-prhf="focus" maxlength="200" placeholder="'+esc(prhs_('topicPh'))+'" value="'+esc(F.focus||'')+'">'+
    '<p class="hint">'+esc(prhs_('topicHow'))+'</p>'+
    '<label class="f" for="prhf_ref">'+esc(prhs_('refL'))+'</label><input type="text" id="prhf_ref" data-prhf="ref" maxlength="120" placeholder="'+esc(prh_('f_refPh'))+'" value="'+esc(F.ref||'')+'">'+prhsActs_('plan')+'</div>';
}
function prhsTimeEd_(){
  var F=prhSt_().f;
  return '<div class="prhEd prhsEd" id="prhsEd"><div class="prhTwo"><div><label class="f" for="prhf_from">'+esc(prh_('f_from'))+'</label><input type="time" id="prhf_from" data-prhf="from" value="'+esc(F.from||'')+'"></div><div><label class="f" for="prhf_to">'+esc(prh_('f_to'))+'</label><input type="time" id="prhf_to" data-prhf="to" value="'+esc(F.to||'')+'"></div></div><label class="f" for="prhf_place">'+esc(prh_('f_place'))+'</label><input type="text" id="prhf_place" data-prhf="place" maxlength="80" placeholder="'+esc(prh_('f_placePh'))+'" value="'+esc(F.place||'')+'"><p class="hint">'+esc(prh_('everyWed'))+'</p>'+prhsActs_('time')+'</div>';
}
function prhsWedRow_(date, hero){
  var T=prhSt_(), w=icpWedOf_(date), who=prhLeadName_(w), open=!!(T.ed && T.ed.k==='plan' && T.ed.date===date);
  if(hero) return '<button class="prhsLine'+(who ? '' : ' gap')+'" data-prh="sed|'+date+'|plan" aria-expanded="'+open+'"><small>👤 '+esc(prhs_('leads'))+'</small><b>'+esc(who || prhs_('noLead'))+'</b></button>'+
    '<button class="prhsLine'+(w && w.focus ? '' : ' gap')+'" data-prh="sed|'+date+'|plan" aria-expanded="'+open+'"><small>🙏 '+esc(prhs_('topic'))+'</small><b>'+esc((w && w.focus) || prhs_('noTopic'))+'</b>'+(w && w.scripture ? '<span class="prhRef">📖 '+esc(w.scripture)+'</span>' : '')+'</button>';
  return '<button class="mdTipRow tcRow prhRow prhsWk'+(who ? '' : ' gap')+(open ? ' open' : '')+'" data-prhswk="'+date+'" data-prh="sed|'+date+'|plan" aria-expanded="'+open+'"><span class="prhsDate"><b>'+esc(prhDay_(date))+'</b></span><p>'+esc(who || prhs_('open'))+'<small>'+esc((w && w.focus) || '—')+'</small></p><span class="prhGo">'+esc(open ? prh_('close') : prh_(who ? 'change' : 'fill'))+'</span></button>'+(open ? prhsPlanEd_(date) : '');
}
function prhsFilling_(){ var T=prhSt_(); return !!T.filling && Date.now()-(T.fillAt||0)<9000; }   // a save that failed never leaves the button dead
function prhsRotaDates_(){ var T=prhSt_(), d=addDaysISO_(prhNextWed_(), 7), n=T.rotAll ? 13 : 5, L=[]; for(var i=0;i<n;i++){ L.push(d); d=addDaysISO_(d, 7); } return L; }
function prhsStepsHtml_(){
  var T=prhSt_(), I=S.icp, own=I.steps && I.steps.length ? I.steps : null, L=own || PRH_STEPS.map(function(x){ return LANG==='km' ? x.km : x.en; }), open=!!(T.ed && T.ed.k==='steps');
  return '<section class="card prhsSteps" id="prhsSteps"><div class="mdHd"><h3>🪜 '+esc(prhs_('steps'))+'</h3><button class="linkbtn inline" data-prh="sed||steps">'+esc(open ? prh_('close') : prhs_('stepsEdit'))+'</button></div>'+
    (open ? '<div class="prhEd prhsEd" id="prhsEd"><label class="f" for="prhf_steps">'+esc(prhs_('stepsL'))+'</label><textarea id="prhf_steps" data-prhf="steps" rows="8" maxlength="1600">'+esc(T.f.steps||'')+'</textarea>'+prhsActs_('steps', own ? '<button class="linkbtn inline" data-prh="ssave|stepsBack">'+esc(prhs_('stepsBack'))+'</button>' : '')+'</div>' :
      '<ol class="prhsOl">'+L.map(function(x){ return '<li>'+esc(x)+'</li>'; }).join('')+'</ol>')+'</section>';
}
function prhSimpleHtml_(sel){
  var T=prhSt_(), I=S.icp, sub=T.sub||'', went=T.part==='went', h='<div class="mdPage tcPage prhPage prhSimple" id="prhDash" data-prhpart="simple" data-prhsub="'+esc(went ? 'went' : sub)+'">';
  var back='<div class="mmToolBack prhsBack"><button class="linkbtn" id="prhsBack" data-prh="sub|">← '+esc(t('Dashboard'))+'</button></div>';
  if(went) return h+back+prhWentHtml_(T.date || prhLastWed_())+'</div>';
  if(sub && ICP_TABS.indexOf(sub)>-1) return h+back+icpPaneHtml_(sub)+'</div>';
  var date=prhNextWed_(), tm=I.time||{}, edT=!!(T.ed && T.ed.k==='time'), edP=!!(T.ed && T.ed.k==='plan' && T.ed.date===date);
  h+='<section class="hero mdHero prhHero prhsHero" id="prhHero"><div class="mdHeroIn"><small>🙏 '+esc(prh_('title'))+' · '+esc(prhWhen_(date))+'</small><p class="prhBig">'+esc(prhDay_(date, true))+'</p>'+
    '<button class="prhsTime" data-prh="sed||time" aria-expanded="'+edT+'">'+esc(tm.from ? [prhHours_(tm), tm.place].filter(Boolean).join(' · ') : prhs_('setTime'))+' <span aria-hidden="true">✎</span></button>'+
    '<div class="prhsLines">'+prhsWedRow_(date, true)+'</div></div></section>';
  if(edT) h+='<section class="card">'+prhsTimeEd_()+'</section>';
  if(edP) h+='<section class="card">'+prhsPlanEd_(date)+'</section>';
  /* Wednesdays gone by that nobody told us about: who came, how long */
  var miss=(I.weds||[]).filter(function(x){ return x.date<I.today && x.held==null && prhApart_(x.date, I.today)<=28; }).map(function(x){ return x.date; }), lw=prhLastWed_();
  if(lw<I.today && !icpWedOf_(lw) && miss.indexOf(lw)<0 && (I.weds||[]).some(function(x){ return x.date<lw; })) miss.unshift(lw);
  if(I.nextWed===I.today && !(icpWedOf_(I.today) && icpWedOf_(I.today).held!=null) && prhMin_(prhClock_())>=prhMin_(tm.to || tm.from || '09:30')) miss.unshift(I.today);
  if(miss.length) h+='<section class="card prhAsk" id="prhAsk">'+miss.slice(0,3).map(function(d){ return '<div class="mdTipRow"><span class="mdTipIc" aria-hidden="true">✏️</span><p><b>'+esc(prh_('ask',{d:prhDay_(d, true)}))+'</b><small>'+esc(prh_('askSub'))+'</small></p><button class="btn small" data-prh="tell|'+d+'">'+esc(prh_('tell'))+'</button></div>'; }).join('')+'</section>';
  h+=(typeof icwCardHtml_==='function' ? icwCardHtml_(date) : '');   // the words board and its QR: a main part of the page (93-praywords.js)
  var dates=prhsRotaDates_(), empty=dates.filter(function(d){ var w=icpWedOf_(d); return !(w && (w.leaderId || w.leaderName)); }), team=prhsTeam_();
  h+='<section class="card prhsRota" id="prhsRota"><div class="mdHd"><h3>🗓️ '+esc(prhs_('rota'))+'</h3></div><p class="hint">'+esc(prhs_('rotaHow'))+'</p>'+dates.map(function(d){ return prhsWedRow_(d, false); }).join('')+
    '<div class="mdEnd prhsRotaEnd"><button class="linkbtn inline" data-prh="srot">'+esc(prhs_(T.rotAll ? 'rotaLess' : 'rotaQ'))+'</button>'+(empty.length && team.length>1 ? '<button class="btn small ghost" id="prhsFill" data-prh="sfill"'+(prhsFilling_() ? ' disabled' : '')+'>'+esc(prhs_('fill'))+'</button>' : '')+'</div>'+
    (empty.length && team.length>1 ? '<p class="hint">'+esc(prhs_('fillHow'))+'</p>' : '')+'</section>';
  h+=prhsStepsHtml_()+prhGodHtml_();
  var nN=(I.needs||[]).filter(function(n){ return n.status==='open'; }).length, mb=function(k, ic, label, n){ return '<button class="chip prhsMore" data-prh="sub|'+k+'">'+ic+' '+esc(label)+(n ? ' · '+n : '')+'</button>'; };
  h+='<section class="card prhsMoreCard" id="prhsMore"><h3>'+esc(prhs_('more'))+'</h3><div class="mdChips">'+mb('icreq','🤲',prhs_('mNeeds'),nN)+mb('icfast','🕊️',prhs_('mFast'))+mb('icdash','📈',prhs_('mYear'))+mb('icwed','📅',prhs_('mWeds'))+'</div></section>';
  return h+'</div>';
}
/* its own taps, ahead of the older page's (which read the moment of the day): each names the week it is for */
document.addEventListener('click', function(e){
  var b=e.target && e.target.closest ? e.target.closest('[data-prh]') : null; if(!b || !S.me || !S.icp || b.disabled || !prhSimple_() || !document.getElementById('prhDash')) return;
  var v=b.getAttribute('data-prh'), a=v.split('|'), op=a[0], T=prhSt_(), top=function(){ window.scrollTo(0,0); }, own=['sub','sed','sclose','ssave','srot','sfill','go','full','fastNew','tell','wentNo','part'];
  if(own.indexOf(op)<0) return;
  if(op==='wentNo' || op==='tell') return;   // the older handler's own
  e.stopImmediatePropagation(); gpTap();
  if(op==='sub' || op==='go' || op==='part'){ T.sub=op==='part' ? '' : (a[1]||''); T.part=''; T.date=''; T.went=null; T.edit=''; T.ed=null; render(); top(); }
  else if(op==='full'){ T.sub='icwed'; T.ed=null; icpStartEdit_(a[1]); render(); var fm=document.getElementById('icpForm'); if(fm && fm.scrollIntoView) fm.scrollIntoView({ block:'start' }); }
  else if(op==='fastNew'){ T.sub='icfast'; T.ed=null; fastStartEdit_(''); render(); top(); }
  else if(op==='sed'){ prhsOpen_(a[1]||'', a[2]); render(); var ed=document.getElementById('prhsEd'); if(ed && ed.scrollIntoView) ed.scrollIntoView({ block:'nearest' }); }
  else if(op==='sclose'){ T.ed=null; render(); }
  else if(op==='srot'){ T.rotAll=!T.rotAll; render(); }
  else if(op==='ssave'){
    var F=T.f, k=a[1], done=function(){ T.ed=null; showMsg(prh_('saved')); };
    if(k==='time'){ if(!F.from || (F.to && F.to<=F.from)){ showMsg(prh_('badTime')); return; } prhDo_('time', { from:F.from, to:F.to, place:F.place }, done); }
    else if(k==='stepsBack') prhDo_('steps', { steps:null }, done);
    else if(k==='steps'){ var L=String(F.steps||'').split('\n').map(function(x){ return x.replace(/^\s*(\d+[.)]|[-•*])\s*/, '').trim(); }).filter(Boolean); if(!L.length){ showMsg(prhs_('stepsNone')); return; } prhDo_('steps', { steps:L.slice(0,10) }, done); }
    else if(k==='plan' && T.ed){ var y={ date:T.ed.date, focus:String(F.focus||'').trim(), scripture:String(F.ref||'').trim() }, g=String(F.guest||'').trim(), w=icpWedOf_(T.ed.date)||{}; if(g) y.leaderName=g; else if(!w.leaderId && w.leaderName) y.leaderName=''; prhDo_('set', y, done); }
  }
  else if(op==='sfill'){
    var team=prhsTeam_().map(function(p){ return p.id; }), dates=prhsRotaDates_().filter(function(d){ var w=icpWedOf_(d); return !(w && (w.leaderId || w.leaderName)); }); if(team.length<2 || !dates.length || prhsFilling_()) return;
    /* each empty week takes whoever comes after the leader of the week before it, so nobody leads two weeks running */
    var first=prhNextWed_(), after=function(d){ for(var x=addDaysISO_(d, -7); x>=first; x=addDaysISO_(x, -7)){ var w=icpWedOf_(x); if(w && w.leaderId && team.indexOf(w.leaderId)>-1) return team[(team.indexOf(w.leaderId)+1)%team.length]; } return team[0]; };
    var step=function(){ if(!dates.length){ T.filling=false; showMsg(prhs_('filled')); render(); return; } var d=dates.shift(); T.fillAt=Date.now(); prhDo_('set', { date:d, leaderId:after(d) }, step); };
    T.filling=true; T.fillAt=Date.now(); step();
  }
}, true);
