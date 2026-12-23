/* ==================== Community Night: this week's night, the door, following up new friends (Dec 2026) ====================
   Community Night's My Ministry (Community Service in Siem Reap, Leadership Development in Poipet). The pieces were apart — the rota
   (40-rota.js), the invites and the door (46-cninvite.js), the invite QR (47-invite.js) — and this is the one page of the week, which
   changes with the moment (`cnhPart_`): **Getting ready** (who does each job, with the rota's own form in place; who is invited; what to
   get ready; the message for the team) · **The door** (one big count, the invited to tick, a new friend in a few seconds) · **How it went**
   (came, new, said yes, a line). Friends nobody is following up, or late, lead it all week. Under it, the last twelve nights.
   **Follow up** (tab `cnfollow`): each new friend, who contacts them, by when, and where it stands; and `cnfriend`, the page of whoever
   was given one (a GP Task opens it). Server: api.js "Community Night's own page" (cnhGet / cnhSave / cnhMine), which holds the rules
   about guests' details; ticks of invites go through cnInvCame, jobs through rotaSaveDate.
   Words {en, km} in CNH_TX; the Khmer is a draft. One listener on the document: data-cnh="op|…", typing in data-cnhin. */
var CNH_TX={
  tab:{en:'This {day}',km:'ថ្ងៃ{day}នេះ'}, fTab:{en:'Follow up',km:'តាមដាន'}, loading:{en:'Loading…',km:'កំពុងបើក…'}, failed:{en:'Could not load. Check your connection.',km:'បើកមិនបាន។ សូមពិនិត្យអ៊ីនធឺណិត។'}, retry:{en:'Try again',km:'ព្យាយាមម្តងទៀត'}, only:{en:'This page is for the Community Night team. It has guests’ details on it. The rota and the invites are on the other tabs.',km:'ទំព័រនេះសម្រាប់ក្រុមយប់សហគមន៍ ព្រោះមានព័ត៌មានភ្ញៀវ។ តារាងវេន និងការអញ្ជើញនៅផ្ទាំងផ្សេង។'},
  tonight:{en:'Tonight',km:'យប់នេះ'}, tomorrow:{en:'Tomorrow',km:'ថ្ងៃស្អែក'}, inN:{en:'In {n} days',km:'{n} ថ្ងៃទៀត'}, was1:{en:'Last night',km:'យប់មិញ'}, wasN:{en:'{n} days ago',km:'{n} ថ្ងៃមុន'}, offNow:{en:'There is no Community Night on {d}. The next one is above.',km:'គ្មានយប់សហគមន៍នៅ {d} ទេ។ យប់បន្ទាប់នៅខាងលើ។'}, noNight:{en:'No Community Night is planned. Set one in the Rota.',km:'មិនទាន់មានយប់សហគមន៍ទេ។ សូមកំណត់ក្នុងតារាងវេន។'},
  p_ready:{en:'Getting ready',km:'រៀបចំ'}, p_door:{en:'The door',km:'មាត់ទ្វារ'}, p_after:{en:'How it went',km:'លទ្ធផល'},
  lead:{en:'New friends waiting for us',km:'មិត្តថ្មីកំពុងរង់ចាំយើង'}, nobody:{en:'Nobody is contacting them yet',km:'មិនទាន់មានអ្នកទាក់ទងទេ'}, lateBy:{en:'{who} was going to by {d}',km:'{who} ត្រូវទាក់ទងត្រឹម {d}'}, moreN:{en:'See all {n}',km:'មើលទាំង {n}'},
  jobs:{en:'Who does what',km:'អ្នកណាធ្វើអ្វី'}, gap:{en:'Nobody yet',km:'មិនទាន់មាននរណា'}, fill:{en:'Fill',km:'បំពេញ'}, change:{en:'Change',km:'ប្តូរ'}, gapN:{en:'{n} still to fill',km:'នៅខ្វះ {n}'}, gap0:{en:'✓ All filled',km:'✓ គ្រប់ហើយ'}, theme:{en:'Theme: {x}',km:'ប្រធានបទ៖ {x}'}, addTheme:{en:'Add a theme',km:'បន្ថែមប្រធានបទ'},
  invT:{en:'Invited so far',km:'បានអញ្ជើញ'}, invN:{en:'{n} people',km:'{n} នាក់'}, inv1:{en:'1 person',km:'១ នាក់'}, inv0:{en:'Nobody is invited yet. Who could you bring?',km:'មិនទាន់អញ្ជើញនរណាទេ។ តើអ្នកអាចនាំអ្នកណាមក?'}, iInv:{en:'I invited someone',km:'ខ្ញុំបានអញ្ជើញគេ'}, myQr:{en:'My QR',km:'QR របស់ខ្ញុំ'}, noMin:{en:'Ministry not said',km:'មិនបានប្រាប់ផ្នែក'},
  ready:{en:'Get ready',km:'ត្រូវរៀបចំ'}, readyN:{en:'{a} of {b} ready',km:'រួចរាល់ {a} ក្នុង {b}'}, editL:{en:'Change the list',km:'ប្តូរបញ្ជី'}, addL:{en:'Add one',km:'បន្ថែមមួយ'}, save:{en:'Save',km:'រក្សាទុក'}, cancel:{en:'Cancel',km:'បោះបង់'}, takeOff:{en:'Take off',km:'ដកចេញ'}, fresh:{en:'The ticks start again every week.',km:'ការគូសធីកចាប់ផ្តើមថ្មីរាល់សប្តាហ៍។'},
  r_sound:{en:'Sound and microphones',km:'សំឡេង និងមីក្រូហ្វូន'}, r_screen:{en:'Screen and song words',km:'អេក្រង់ និងទំនុកចម្រៀង'}, r_chairs:{en:'Chairs',km:'កៅអី'}, r_welcome:{en:'Welcome table',km:'តុទទួលភ្ញៀវ'}, r_kids:{en:'Kids’ room',km:'បន្ទប់កុមារ'}, r_food:{en:'Food and water',km:'អាហារ និងទឹក'}, r_pray:{en:'Pray together before we open',km:'អធិស្ឋានជាមួយគ្នាមុនបើក'}, r_clean:{en:'Who cleans up after',km:'អ្នកសម្អាតក្រោយកម្មវិធី'},
  msg:{en:'Tell the team',km:'ប្រាប់ក្រុម'}, msgHow:{en:'A message with every job, ready to send.',km:'សារដែលមានការងារទាំងអស់ រួចរាល់សម្រាប់ផ្ញើ។'}, see:{en:'See the message',km:'មើលសារ'}, copy:{en:'Copy',km:'ចម្លង'}, share:{en:'Share',km:'ចែករំលែក'}, worship:{en:'The worship plan',km:'ផែនការថ្វាយបង្គំ'},
  m_hi:{en:'🌙 Community Night, {d}, {h}',km:'🌙 យប់សហគមន៍ {d} {h}'}, m_gap:{en:'we still need someone 🙏',km:'នៅត្រូវការម្នាក់ 🙏'}, m_ty:{en:'Thank you for serving! Please come a little early to set up and pray.',km:'អរគុណដែលបម្រើ! សូមមកមុនបន្តិច ដើម្បីរៀបចំ និងអធិស្ឋាន។'},
  count:{en:'people here',km:'នាក់នៅទីនេះ'}, count1:{en:'person here',km:'នាក់នៅទីនេះ'}, tapIn:{en:'Someone came in',km:'មានគេចូលមក'}, oneOff:{en:'Take one off',km:'ដកមួយ'}, countHow:{en:'One tap for everyone who walks in. Two phones can count at the same time.',km:'ចុចម្តងសម្រាប់មនុស្សម្នាក់ៗដែលចូលមក។ ទូរសព្ទពីរអាចរាប់ព្រមគ្នា។'}, notSent:{en:'Not sent yet. It is kept on this phone.',km:'មិនទាន់ផ្ញើ។ រក្សាទុកក្នុងទូរសព្ទនេះ។'},
  invited:{en:'Invited tonight',km:'អ្នកត្រូវបានអញ្ជើញ'}, invCame:{en:'{a} of {b} came',km:'មក {a} ក្នុង {b}'}, invBy:{en:'invited by {who}',km:'អញ្ជើញដោយ {who}'}, invNone:{en:'Nobody told the app they invited someone. That is fine: count them above.',km:'គ្មាននរណាប្រាប់កម្មវិធីថាបានអញ្ជើញទេ។ មិនអីទេ៖ រាប់ពួកគេខាងលើ។'}, came:{en:'Came',km:'បានមក'}, cameQ:{en:'Came?',km:'មកទេ?'}, fewer:{en:'One fewer',km:'តិចជាងមួយ'}, more:{en:'One more',km:'ច្រើនជាងមួយ'}, left:{en:'Someone who has left',km:'អ្នកដែលបានចាកចេញ'},
  newF:{en:'New friend',km:'មិត្តថ្មី'}, addF:{en:'Add a new friend',km:'បន្ថែមមិត្តថ្មី'}, editF:{en:'Change their details',km:'កែព័ត៌មាន'}, addHow:{en:'First time here? A name is enough.',km:'មកលើកដំបូង? គ្រាន់តែឈ្មោះក៏បាន។'}, nm:{en:'What do they like to be called?',km:'គេចូលចិត្តឲ្យហៅថាម៉េច?'}, minorQ:{en:'Are they under 18?',km:'តើគេអាយុក្រោម ១៨ ទេ?'}, yes:{en:'Yes, under 18',km:'បាទ/ចាស ក្រោម ១៨'}, no:{en:'No, 18 or older',km:'ទេ ១៨ ឡើង'}, contact:{en:'Phone or Telegram, if they want to share it',km:'លេខទូរសព្ទ ឬ Telegram បើគេចង់ប្រាប់'}, guardian:{en:'A parent’s or guardian’s contact (not the child’s own)',km:'លេខឪពុកម្តាយ ឬអាណាព្យាបាល (មិនមែនរបស់កុមារ)'}, by:{en:'Who brought them?',km:'អ្នកណានាំមក?'}, byNo:{en:'Not sure, or came alone',km:'មិនដឹង ឬមកតែឯង'}, notes:{en:'Anything to remember (no phone numbers)',km:'អ្វីត្រូវចងចាំ (កុំសរសេរលេខទូរសព្ទ)'}, who:{en:'Who will contact them?',km:'អ្នកណានឹងទាក់ទង?'}, whoNo:{en:'Decide later',km:'សម្រេចពេលក្រោយ'}, due:{en:'By when?',km:'ត្រឹមពេលណា?'}, more2:{en:'More, if there is time',km:'បន្ថែម បើមានពេល'}, saveF:{en:'Save this friend',km:'រក្សាទុកមិត្តនេះ'}, savedF:{en:'{t} is on the list',km:'{t} មានក្នុងបញ្ជីហើយ'}, needNm:{en:'Write a name first.',km:'សូមសរសេរឈ្មោះជាមុន។'}, needAge:{en:'Say if they are under 18.',km:'សូមប្រាប់ថាគេក្រោម ១៨ ឬអត់។'},
  care:{en:'Under 18: talk with the parent or guardian first. A leader of the same sex, or two adults together, makes contact. Never one adult alone.',km:'ក្រោម ១៨៖ និយាយជាមួយឪពុកម្តាយ ឬអាណាព្យាបាលជាមុន។ អ្នកដឹកនាំភេទដូចគ្នា ឬមនុស្សធំពីរនាក់ជាអ្នកទាក់ទង។ កុំឲ្យមនុស្សធំម្នាក់ឯង។'}, u18:{en:'Under 18',km:'ក្រោម ១៨'}, parent:{en:'Parent or guardian: {x}',km:'ឪពុកម្តាយ ឬអាណាព្យាបាល៖ {x}'}, private1:{en:'Only the Community Night team, and the person contacting them, can see this.',km:'មានតែក្រុមយប់សហគមន៍ និងអ្នកទាក់ទងប៉ុណ្ណោះដែលឃើញ។'},
  backT:{en:'Friends who came back',km:'មិត្តដែលត្រឡប់មកវិញ'}, backHow:{en:'Tap a friend from before when you see them tonight.',km:'ចុចលើមិត្តពីមុន ពេលអ្នកឃើញគេយប់នេះ។'}, metOn:{en:'met {d}',km:'ជួប {d}'},
  howT:{en:'How was {d}?',km:'{d} យ៉ាងម៉េចដែរ?'}, n_total:{en:'People who came',km:'បានមក'}, n_new:{en:'Here for the first time',km:'មកលើកដំបូង'}, n_salv:{en:'Said yes to Jesus',km:'ទទួលព្រះយេស៊ូវ'}, line:{en:'One line on how it went',km:'មួយបន្ទាត់អំពីកម្មវិធី'}, lineEg:{en:'e.g. Two families stayed late to talk',km:'ឧ. គ្រួសារពីរនៅនិយាយយូរ'}, saveN:{en:'Save the night',km:'រក្សាទុក'}, savedN:{en:'Saved. Thank you for serving!',km:'បានរក្សាទុក។ អរគុណដែលបម្រើ!'}, fuN:{en:'{n} new friends from this night',km:'មិត្តថ្មី {n} ពីយប់នេះ'}, fu1:{en:'1 new friend from this night',km:'មិត្តថ្មី ១ ពីយប់នេះ'}, fu0:{en:'No new friend is written down from this night. Did someone come for the first time?',km:'មិនទាន់មានមិត្តថ្មីពីយប់នេះទេ។ មានអ្នកមកលើកដំបូងទេ?'}, openF:{en:'Open Follow up',km:'បើកតាមដាន'},
  time:{en:'The last 12 nights',km:'១២ យប់ចុងក្រោយ'}, noChart:{en:'Once the door has counted a night, it shows here.',km:'ពេលមាត់ទ្វាររាប់យប់មួយ វានឹងបង្ហាញនៅទីនេះ។'}, avg:{en:'About {n} people a night',km:'ប្រហែល {n} នាក់ក្នុងមួយយប់'}, ago:{en:'{n} new friends · {m} came again',km:'មិត្តថ្មី {n} · មកម្តងទៀត {m}'}, table:{en:'See the numbers',km:'មើលលេខ'}, c_n:{en:'Night',km:'យប់'}, c_t:{en:'Came',km:'មក'}, c_f:{en:'New',km:'ថ្មី'}, c_s:{en:'Said yes',km:'ទទួលព្រះ'}, notCounted:{en:'not counted',km:'មិនបានរាប់'}, brings:{en:'Who brings people',km:'អ្នកណានាំមនុស្សមក'}, bringsN:{en:'{n} invited people came',km:'អ្នកអញ្ជើញមក {n} នាក់'}, chartL:{en:'People at each of the last 12 nights',km:'ចំនួនមនុស្សរាល់យប់ ១២ ចុងក្រោយ'},
  fTitle:{en:'New friends',km:'មិត្តថ្មី'}, fNone:{en:'No new friends written down yet. When someone comes for the first time, add their name at the door. Then someone here makes sure they are not forgotten.',km:'មិនទាន់មានមិត្តថ្មីទេ។ ពេលមានគេមកលើកដំបូង សូមបន្ថែមឈ្មោះនៅមាត់ទ្វារ។ រួចនឹងមានគេតាមដានកុំឲ្យភ្លេច។'}, g_none:{en:'Needs someone',km:'ត្រូវការអ្នកទាក់ទង'}, g_late:{en:'Late',km:'យឺត'}, g_todo:{en:'To contact',km:'ត្រូវទាក់ទង'}, g_touch:{en:'Staying in touch',km:'កំពុងទាក់ទងគ្នា'}, g_done:{en:'In a church, or finished',km:'នៅក្រុមជំនុំ ឬបានបញ្ចប់'},
  s_todo:{en:'To contact',km:'ត្រូវទាក់ទង'}, s_contacted:{en:'Contacted',km:'បានទាក់ទង'}, s_again:{en:'Came again',km:'មកម្តងទៀត'}, s_church:{en:'In a church',km:'នៅក្រុមជំនុំ'}, s_stop:{en:'No more contact',km:'ឈប់ទាក់ទង'}, stopQ:{en:'{t} doesn’t want more contact? Their contact details are taken off now.',km:'{t} មិនចង់ឲ្យទាក់ទងទៀត? ព័ត៌មានទំនាក់ទំនងនឹងត្រូវលុបឥឡូវ។'}, whereQ:{en:'Where does it stand?',km:'ដល់ណាហើយ?'}, dueBy:{en:'by {d}',km:'ត្រឹម {d}'}, sBroughtBy:{en:'brought by {who}',km:'នាំមកដោយ {who}'}, sSince:{en:'since {d}',km:'តាំងពី {d}'}, noContact:{en:'No contact details',km:'គ្មានព័ត៌មានទំនាក់ទំនង'}, edit:{en:'Edit',km:'កែ'}, del:{en:'Delete',km:'លុប'}, delQ:{en:'Delete {t} from the list? Everything about them goes.',km:'លុប {t} ចេញពីបញ្ជី? ព័ត៌មានទាំងអស់នឹងបាត់។'}, cameBackN:{en:'came again: {d}',km:'មកម្តងទៀត៖ {d}'}, fadeN:{en:'Contact details are taken off by themselves 90 days after a friend is in a church.',km:'ព័ត៌មានទំនាក់ទំនងត្រូវលុបដោយខ្លួនឯង ៩០ ថ្ងៃក្រោយមិត្តនៅក្រុមជំនុំ។'}, wasGone:{en:'The person following up has left',km:'អ្នកតាមដានបានចាកចេញ'}, ourTeam:{en:'Community Night team',km:'ក្រុមយប់សហគមន៍'}, everyone:{en:'Everyone else',km:'អ្នកផ្សេងទៀត'}, d_in2:{en:'in 2 days',km:'២ ថ្ងៃទៀត'}, d_wk:{en:'in a week',km:'មួយសប្តាហ៍ទៀត'},
  mTitle:{en:'My new friends',km:'មិត្តថ្មីរបស់ខ្ញុំ'}, mSub:{en:'You were asked to contact them. A short, kind message is enough: say you were glad they came, and that they are welcome next time.',km:'អ្នកត្រូវបានស្នើឲ្យទាក់ទងគេ។ សារខ្លីៗសមរម្យគ្រប់គ្រាន់ហើយ៖ ប្រាប់ថាអ្នករីករាយដែលគេបានមក ហើយសូមស្វាគមន៍លើកក្រោយ។'}, mNone:{en:'Nobody to contact right now.',km:'ឥឡូវគ្មានអ្នកត្រូវទាក់ទងទេ។'}, mDone:{en:'I contacted them',km:'ខ្ញុំបានទាក់ទងហើយ'}, whoIs:{en:'Who is it?',km:'នរណា?'}, home:{en:'My Home',km:'ទំព័រដើម'}, thanks:{en:'Thank you!',km:'អរគុណ!'}, saved:{en:'Saved',km:'បានរក្សាទុក'}, notSaved:{en:'Could not save. Try again.',km:'រក្សាទុកមិនបាន។ សូមព្យាយាមម្តងទៀត។'},
  e_no_number:{en:'Put the phone number in its own box, not in the name or the notes.',km:'សូមដាក់លេខទូរសព្ទក្នុងប្រអប់របស់វា កុំដាក់ក្នុងឈ្មោះ ឬកំណត់ចំណាំ។'}, e_bad_night:{en:'That is not a Community Night.',km:'ថ្ងៃនោះមិនមែនជាយប់សហគមន៍ទេ។'}, e_bad_person:{en:'Choose someone on our campus.',km:'សូមជ្រើសម្នាក់ក្នុងមូលដ្ឋានយើង។'}, e_bad_date:{en:'Choose a real day.',km:'សូមជ្រើសថ្ងៃត្រឹមត្រូវ។'}, e_not_authorized:{en:'Only the Community Night team can change that.',km:'មានតែក្រុមយប់សហគមន៍ទេដែលអាចប្តូរ។'}, e_not_yet:{en:'That night hasn’t come yet.',km:'យប់នោះមិនទាន់មកដល់ទេ។'}, e_busy:{en:'Many people are saving. Try again.',km:'មានគេកំពុងរក្សាទុកច្រើន។ សូមព្យាយាមម្តងទៀត។'}
};
function cnh_(k, v){ var x=CNH_TX[k]||{ en:k }, s=LANG==='km' && x.km ? x.km : x.en; Object.keys(v||{}).forEach(function(i){ s=s.split('{'+i+'}').join(v[i]); }); return s; }
var CNH_IC={ kids:'🧒', welcome:'👋', worship:'🎵', mc:'🎤', speaker:'📖' };
/* f = the friend being written ({id…}), open = the friend open on Follow up, list = the getting-ready list being changed, n = How it went being typed */
function cnhState_(){ return { d:null, at:0, err:'', loading:false, saving:false, part:'', f:null, open:'', list:null, n:null, g:null, pend:null, mine:null, mineErr:false }; }
S.cnh=cnhState_();
function isCnhMin_(sel){ return !!sel && sel.min==='Community Night' && (sel.dept==='Community Service' || sel.dept==='Leadership Development'); }
/* the tab's name: the night's own weekday, from the rota */
function cnhTabName_(){ var R=(S.cnh.d && S.cnh.d.rota) || S.rota.cn; return cnh_('tab',{ day:t(ROTA_DAYS[R ? R.day : 4]) }); }
function cnhLoad_(){
  var C=S.cnh; if(C.loading) return; C.loading=true; C.err='';
  run('cnhGet',[S.auth.user,S.auth.pin,S.me.campus],function(d){ C.loading=false; if(d && d.ok) cnhTake_(d); else { C.err=(d && d.err)||'x'; C.at=Date.now(); } if(S.view==='ministry') render(); },
    function(){ C.loading=false; C.err='x'; C.at=Date.now(); if(S.view==='ministry') render(); });
}
/* the page follows the other phones: asked again every 45 seconds while it is open and nobody is writing in it */
var _cnhLive=0;
function bindCnh_(){
  clearTimeout(_cnhLive); if(!document.getElementById('cnhPage') && !document.getElementById('cnhFollow')) return;
  _cnhLive=setTimeout(function(){ var C=S.cnh, el=document.activeElement, typing=el && /^(INPUT|SELECT|TEXTAREA)$/.test(el.tagName); if(!document.hidden && !typing && !C.f && !C.list && !C.g && !(C.n && C.n.typed) && !S.rotaOpen && !cnhPend_().length){ C.n=null; cnhLoad_(); } else bindCnh_(); }, Math.max(1500, 45000-(Date.now()-S.cnh.at)));
}
function cnhTake_(d){ S.cnh.d=d; S.cnh.at=Date.now(); S.rota.cn=d.rota; S.cni.data=d.board; }   // the rota's and the invites' own pages read the same answer
function cnhSave_(op, x, done){
  var C=S.cnh; if(C.saving) return; C.saving=true;
  run('cnhSave',[S.auth.user,S.auth.pin,S.me.campus,op,x],function(d){ C.saving=false; if(d && d.ok){ cnhTake_(d); if(done) done(d); render(); } else showMsg(cnhErr_(d)); }, function(){ C.saving=false; showMsg(cnh_('notSaved')); });
}
function cnhErr_(d){ return d && CNH_TX['e_'+d.err] ? cnh_('e_'+d.err) : d && d.err==='no_name' ? cnh_('needNm') : cnh_('notSaved'); }
function cnhGate_(){
  var C=S.cnh; if(C.d) return ''; if(!C.err) cnhLoad_();
  if(C.err==='not_authorized') return '<div class="card" id="cnhOnly"><p class="sub" style="margin:0">🔒 '+esc(cnh_('only'))+'</p></div>';
  return '<div class="card"><p class="sub" style="margin:0">'+esc(cnh_(C.err ? 'failed' : 'loading'))+'</p>'+(C.err ? '<button class="btn ghost" data-cnh="retry">'+esc(cnh_('retry'))+'</button>' : '')+'</div>';
}
function cnhNext_(d){ return d.board.nights.filter(function(n){ return n>=d.today; })[0]||''; }
function cnhLast_(d){ var l=d.board.nights.filter(function(n){ return n<=d.today; }); return l[l.length-1]||''; }
function cnhMin_(hm){ var p=String(hm||'').split(':'); return (Number(p[0])||0)*60+(Number(p[1])||0); }
/* the moment: before the night, at the door (from 45 minutes before it opens to half an hour after it ends), or the two days after */
function cnhPart_(d){
  if(S.cnh.part) return S.cnh.part;
  var last=cnhLast_(d), R=d.rota, now=cnhMin_(nowHm_()), start=cnhMin_(R.time);
  if(last===d.today){ var end=R.end ? cnhMin_(R.end) : start+120; return now<start-45 ? 'ready' : now<=end+30 ? 'door' : 'after'; }
  return last && last>=orAddDays_(d.today,-2) ? 'after' : 'ready';
}
function cnhNight_(d){ return cnhPart_(d)==='ready' ? cnhNext_(d) : cnhLast_(d); }
function cnhDays_(a, b){ return Math.round((Date.parse(b)-Date.parse(a))/864e5); }
function cnhHours_(R){ return calTime_(R.time)+(R.end ? '–'+calTime_(R.end) : ''); }
function cnhWho_(id){ return staffName_(id)||cnh_('left'); }
function cnhFirst_(id){ return String(cnhWho_(id)).split(' ')[0]; }
function cnhLate_(f, today){ return f.st==='todo' && !!f.who && !!f.due && f.due<today; }
function cnhWaits_(d){ return d.friends.filter(function(f){ return f.st==='todo' && (!f.who || cnhLate_(f, d.today)); }).sort(function(a,b){ return (a.who ? 1 : 0)-(b.who ? 1 : 0) || (a.due||a.date).localeCompare(b.due||b.date); }); }
function cnhWaitTx_(f){ return f.left ? cnh_('wasGone') : !f.who ? cnh_('nobody') : cnh_('lateBy',{ who:cnhFirst_(f.who), d:orDay_(f.due) }); }

/* ---------- This Thursday ---------- */
function cnhHtml_(sel){
  var g=cnhGate_(); if(g) return g;
  var d=S.cnh.d, part=cnhPart_(d), night=cnhNight_(d), R=d.rota, rec=(R.dates||{})[night]||{}, h='<div class="mdPage cnhPage" id="cnhPage" data-cnhpart="'+part+'">';
  var n=night ? cnhDays_(d.today, night) : 0, when=!night ? '' : n===0 ? cnh_('tonight') : n===1 ? cnh_('tomorrow') : n===-1 ? cnh_('was1') : n>0 ? cnh_('inN',{ n:n }) : cnh_('wasN',{ n:-n });
  h+='<section class="hero mdHero cnhHero" id="cnhHero"><div class="mdHeroIn"><small>🌙 '+esc(t('Community Night'))+(when ? ' · '+esc(when) : '')+'</small>'+(night ? '<p class="cnhBig">'+esc(orDay_(night, true))+'</p><small>'+esc(cnhHours_(R))+(rec.topic ? ' · '+esc(rec.topic) : '')+'</small>' : '<p class="cnhBig">'+esc(cnh_('noNight'))+'</p>')+'</div></section>';
  h+='<div class="mdSeg cnhSeg" role="group">'+['ready','door','after'].map(function(k){ return '<button data-cnh="part|'+k+'" class="'+(part===k ? 'on' : '')+'" aria-pressed="'+(part===k)+'">'+esc(cnh_('p_'+k))+'</button>'; }).join('')+'</div>';
  var off=orAddDays_(d.today, (R.day-orWd_(d.today)+7)%7); if(part==='ready' && ((R.dates||{})[off]||{}).off) h+='<p class="card mdOld" id="cnhOff">'+esc(cnh_('offNow',{ d:orDay_(off) }))+'</p>';
  var W=cnhWaits_(d);
  if(W.length && part!=='door') h+='<section class="card cnhLead" id="cnhLead"><h3>💛 '+esc(cnh_('lead'))+'</h3>'+W.slice(0,3).map(function(f){ return '<button class="mdTipRow tcRow" data-cnh="goF|'+esc(f.id)+'"><span class="mdTipIc" aria-hidden="true">'+(f.who ? '⏰' : '🙋')+'</span><p>'+esc(f.name)+'<small>'+esc(cnhWaitTx_(f))+'</small></p><span aria-hidden="true">›</span></button>'; }).join('')+(W.length>3 ? '<button class="btn small ghost" data-cnh="goFollow">'+esc(cnh_('moreN',{ n:W.length }))+'</button>' : '')+'</section>';
  if(!night) return h+'</div>';
  h+=part==='ready' ? cnhReadyHtml_(d, night, rec) : part==='door' ? cnhDoorHtml_(d, night) : cnhAfterHtml_(d, night);
  if(part!=='door') h+=cnhTimeHtml_(d);
  return h+'</div>';
}
function cnhReadyHtml_(d, night, rec){
  var C=S.cnh, R=S.rota.cn||d.rota, who=rec.who||{}, h='';
  rec=(R.dates||{})[night]||{}; who=rec.who||{};
  var gaps=R.roles.filter(function(r){ return !(who[r.id]||[]).length; }).length;
  h+='<section class="card" id="cnhJobs"><div class="mdHd"><h3>🙌 '+esc(cnh_('jobs'))+'</h3><small class="'+(gaps ? 'cnhBad' : 'cnhGood')+'">'+esc(gaps ? cnh_('gapN',{ n:gaps }) : cnh_('gap0'))+'</small></div>';
  if(S.rotaOpen===night && R.canEdit) h+='<div id="rotaPage" data-rotakind="cn">'+rotaFormHtml_('cn', R, night, rec)+'</div>';   // the rota's own form, its own save (40-rota.js)
  else {
    h+=R.roles.map(function(r){ var l=who[r.id]||[], tag=R.canEdit ? 'button data-cnh="job|'+esc(r.id)+'"' : 'div', end=R.canEdit ? 'button' : 'div';
      return '<'+tag+' class="mdTipRow tcRow cnhJob'+(l.length ? '' : ' gap')+'" data-cnhjob="'+esc(r.id)+'"><span class="mdTipIc" aria-hidden="true">'+(CNH_IC[r.id]||'⭐')+'</span><p>'+esc(l.length ? l.map(rotaWho_).join(', ') : cnh_('gap'))+'<small>'+esc(t(r.name))+'</small></p>'+(R.canEdit ? '<span class="cnhGo">'+esc(cnh_(l.length ? 'change' : 'fill'))+' ›</span>' : '')+'</'+end+'>'; }).join('');
    if(rec.note) h+='<p class="hint">📝 '+esc(rec.note)+'</p>';
    if(!rec.topic && R.canEdit) h+='<button class="linkbtn inline" data-cnh="job|">＋ '+esc(cnh_('addTheme'))+'</button>';
  }
  if((typeof mmOptions_==='function' ? mmOptions_() : []).some(function(o){ return o.min==='Worship'; })) h+='<button class="linkbtn inline" data-cnh="worship">🎵 '+esc(cnh_('worship'))+' ›</button>';
  h+='</section>';
  /* who is invited */
  var inv=d.board.inv.filter(function(x){ return x.date===night; }), n=inv.reduce(function(s,x){ return s+x.count; },0);
  h+='<section class="card" id="cnhInv"><div class="mdHd"><h3>💌 '+esc(cnh_('invT'))+'</h3>'+(n ? '<b class="cnhNum">'+n+'</b>' : '')+'</div>'+(n ? '<div class="mdChips">'+cnhByMin_(inv, 'count').map(function(x){ return '<span class="mdGoalChip">'+esc(x.name)+' <b>'+x.n+'</b></span>'; }).join('')+'</div>' : '<p class="hint">'+esc(cnh_('inv0'))+'</p>')+
    '<div class="cnhBtns"><button class="btn small" data-cnh="invite">＋ '+esc(cnh_('iInv'))+'</button><button class="btn small ghost" data-cnh="qr">📲 '+esc(cnh_('myQr'))+'</button></div></section>';
  /* what to get ready */
  var T=d.ticks[night]||{}, done=d.ready.filter(function(r){ return T[r.id]; }).length;
  h+='<section class="card" id="cnhReady"><div class="mdHd"><h3>✅ '+esc(cnh_('ready'))+'</h3><small>'+esc(cnh_('readyN',{ a:done, b:d.ready.length }))+'</small></div>';
  if(C.list) h+=C.list.map(function(r, i){ return '<div class="cnhLi"><input type="text" maxlength="60" data-cnhin="li|'+i+'" value="'+esc(r.text)+'" aria-label="'+esc(cnh_('ready'))+' '+(i+1)+'"><button class="lwDel" data-cnh="liDel|'+i+'" aria-label="'+esc(cnh_('takeOff'))+'">×</button></div>'; }).join('')+
    (C.list.length<20 ? '<button class="linkbtn inline" data-cnh="liAdd">＋ '+esc(cnh_('addL'))+'</button>' : '')+'<div class="btnRow"><button class="btn" data-cnh="liSave">'+esc(cnh_('save'))+'</button><button class="btn ghost" data-cnh="liNo">'+esc(cnh_('cancel'))+'</button></div>';
  else h+='<div class="mdTrack big"><i style="width:'+(d.ready.length ? Math.round(done/d.ready.length*100) : 0)+'%"></i></div><div class="cnhTicks">'+d.ready.map(function(r){ var x=T[r.id]; return '<button class="mdOk'+(x ? ' on' : '')+'" data-cnh="tick|'+esc(r.id)+'" role="checkbox" aria-checked="'+(!!x)+'"><span aria-hidden="true">'+(x ? '✓' : '')+'</span><em>'+esc(cnhReadyTx_(r))+(x ? '<small>'+esc(cnhFirst_(x.by))+'</small>' : '')+'</em></button>'; }).join('')+'</div><button class="linkbtn inline" data-cnh="list">✏️ '+esc(cnh_('editL'))+'</button><p class="hint">'+esc(cnh_('fresh'))+'</p>';
  h+='</section>';
  var m=cnhMsg_(R, night, rec);
  return h+'<section class="card" id="cnhMsg"><h3>📣 '+esc(cnh_('msg'))+'</h3><p class="hint">'+esc(cnh_('msgHow'))+'</p><details class="cnhSee"><summary>'+esc(cnh_('see'))+'</summary><p class="cnhMsgTx" id="cnhMsgTx">'+esc(m)+'</p></details><div class="cnhBtns"><button class="btn small" data-cnh="copy">📋 '+esc(cnh_('copy'))+'</button><a class="btn small ghost" id="cnhTg" href="https://t.me/share/url?url=&text='+encodeURIComponent(m)+'" target="_blank" rel="noopener">✈️ Telegram</a>'+(navigator.share ? '<button class="btn small ghost" data-cnh="share">📤 '+esc(cnh_('share'))+'</button>' : '')+'</div></section>';
}
/* a line the team hasn't reworded reads in the app's language */
function cnhReadyTx_(r){ var x=CNH_TX['r_'+r.id]; return x && r.text===x.en ? cnh_('r_'+r.id) : r.text; }
function cnhMsg_(R, night, rec){
  var who=rec.who||{};
  return cnh_('m_hi',{ d:orDay_(night, true), h:cnhHours_(R) })+(rec.topic ? '\n'+cnh_('theme',{ x:rec.topic }) : '')+'\n\n'+R.roles.map(function(r){ var l=who[r.id]||[]; return '• '+t(r.name)+': '+(l.length ? l.map(rotaWho_).join(', ') : cnh_('m_gap')); }).join('\n')+(rec.note ? '\n\n'+rec.note : '')+'\n\n'+cnh_('m_ty');
}
function cnhByMin_(inv, k){ var g={}; inv.forEach(function(x){ var n=x[k]||0; if(n) g[x.min||'']=(g[x.min||'']||0)+n; }); return Object.keys(g).sort(function(a,b){ return g[b]-g[a]; }).map(function(m){ return { name:m ? t(m.split('|')[1]) : cnh_('noMin'), n:g[m] }; }); }

/* ---------- The door ---------- */
/* taps waiting to be sent, kept on the phone: {night, add, rid} — the server adds them up, and the same rid twice counts once */
var CNH_PEND='gp-cnh-count', _cnhT=0, _cnhBusy=false;
function cnhPend_(){ if(S.cnh.pend===null){ var l=[]; try{ l=JSON.parse(localStorage.getItem(CNH_PEND)||'[]'); }catch(e){} S.cnh.pend=(Array.isArray(l) ? l : []).filter(function(x){ return x && x.user===S.auth.user; }); } return S.cnh.pend; }
function cnhPendKeep_(){ try{ localStorage.setItem(CNH_PEND, JSON.stringify(S.cnh.pend)); }catch(e){} }
function cnhTotal_(d, night){ return Math.max(0, ((d.board.doorLog[night]||{}).total||0)+cnhPend_().reduce(function(s,x){ return s+(x.night===night ? x.add : 0); },0)); }
function cnhTap_(n){
  var d=S.cnh.d, night=cnhNight_(d), P=cnhPend_(); if(n<0 && !cnhTotal_(d, night)) return;
  var o=P[P.length-1]; if(!o || o.sent || o.night!==night) P.push(o={ user:S.auth.user, night:night, add:0, rid:'c'+Date.now().toString(36)+Math.random().toString(36).slice(2,8), sent:false });
  o.add+=n; if(!o.add) P.splice(P.indexOf(o),1);
  cnhPendKeep_(); cnhPaint_(); clearTimeout(_cnhT); _cnhT=setTimeout(cnhFlush_, 700);
}
function cnhPaint_(){
  var d=S.cnh.d, b=document.getElementById('cnhCount'); if(!b || !d) return; var n=cnhTotal_(d, cnhNight_(d));
  b.textContent=n; document.getElementById('cnhCountL').textContent=cnh_(n===1 ? 'count1' : 'count');
  var w=document.getElementById('cnhWaitN'); if(w) w.hidden=!cnhPend_().some(function(x){ return x.failed; });
}
function cnhFlush_(){
  var P=cnhPend_(), o=P[0]; if(!o || _cnhBusy) return; _cnhBusy=true; o.sent=true; cnhPendKeep_();
  var again=function(){ _cnhBusy=false; o.failed=true; cnhPendKeep_(); cnhPaint_(); clearTimeout(_cnhT); _cnhT=setTimeout(cnhFlush_, 8000); };
  run('cnhSave',[S.auth.user,S.auth.pin,S.me.campus,'count',{ date:o.night, add:o.add, rid:o.rid }],function(d){
    if(!d || (!d.ok && d.err!=='bad_night' && d.err!=='bad_count' && d.err!=='not_authorized')){ again(); return; }
    _cnhBusy=false; P.splice(P.indexOf(o),1); cnhPendKeep_(); if(d.ok) cnhTake_(d); else showMsg(cnhErr_(d)); cnhPaint_(); if(P.length) cnhFlush_();
  }, again);
}
window.addEventListener('online', function(){ if(S.me && S.cnh.d && cnhPend_().length) cnhFlush_(); });
function cnhDoorHtml_(d, night){
  var n=cnhTotal_(d, night), inv=d.board.inv.filter(function(x){ return x.date===night; }), came=inv.reduce(function(s,x){ return s+(x.came||0); },0), all=inv.reduce(function(s,x){ return s+x.count; },0);
  if(cnhPend_().length && !_cnhBusy){ clearTimeout(_cnhT); _cnhT=setTimeout(cnhFlush_, 700); }
  var h='<section class="card cnhDoor" id="cnhDoor"><div class="cnhCountB" aria-live="polite"><b id="cnhCount">'+n+'</b><span id="cnhCountL">'+esc(cnh_(n===1 ? 'count1' : 'count'))+'</span></div><div class="cnhPlus"><button class="btn ghost" data-cnh="tap|-1" aria-label="'+esc(cnh_('oneOff'))+'">−</button><button class="btn" data-cnh="tap|1">＋ '+esc(cnh_('tapIn'))+'</button></div><p class="hint">'+esc(cnh_('countHow'))+'</p><p class="hint cnhBad" id="cnhWaitN"'+(cnhPend_().some(function(x){ return x.failed; }) ? '' : ' hidden')+'>⏳ '+esc(cnh_('notSent'))+'</p></section>';
  h+=cnhFormOrAdd_(d, night);
  h+='<section class="card" id="cnhInvited"><div class="mdHd"><h3>💌 '+esc(cnh_('invited'))+'</h3>'+(all ? '<small>'+esc(cnh_('invCame',{ a:came, b:all }))+'</small>' : '')+'</div>'+(inv.length ? inv.map(cnhInvRow_).join('') : '<p class="hint">'+esc(cnh_('invNone'))+'</p>')+'</section>';
  /* friends from before, seen again tonight */
  var F=d.friends.filter(function(f){ return f.date<night && f.st!=='stop' && f.date>=orAddDays_(night,-120); }).sort(function(a,b){ return a.name.localeCompare(b.name); });
  if(F.length) h+='<section class="card" id="cnhBackT"><h3>🔁 '+esc(cnh_('backT'))+'</h3><p class="hint">'+esc(cnh_('backHow'))+'</p><div class="mdChips">'+F.map(function(f){ var on=f.back.indexOf(night)>-1; return '<button class="chip'+(on ? ' on' : '')+'" data-cnh="back|'+esc(f.id)+'" aria-pressed="'+on+'">'+(on ? '✓ ' : '')+esc(f.name)+' <small>'+esc(cnh_('metOn',{ d:orDay_(f.date) }))+'</small></button>'; }).join('')+'</div></section>';
  return h;
}
function cnhInvRow_(x){
  var c=x.came||0, nm=x.names||cnh_(x.count===1 ? 'inv1' : 'invN',{ n:x.count });
  return '<div class="cnhInvR" data-cnhinv="'+esc(x.id)+'"><div><b>'+esc(nm)+'</b><small>'+esc(cnh_('invBy',{ who:cnhFirst_(x.by) }))+(x.note ? ' · '+esc(x.note) : '')+'</small></div>'+
    (x.count===1 ? '<button class="cnhCame'+(c ? ' on' : '')+'" data-cnh="came|'+esc(x.id)+'|'+(c ? 0 : 1)+'" aria-pressed="'+(!!c)+'">'+(c ? '✓ '+esc(cnh_('came')) : esc(cnh_('cameQ')))+'</button>'
      : '<span class="cnhStep"><button data-cnh="came|'+esc(x.id)+'|'+Math.max(0,c-1)+'"'+(c ? '' : ' disabled')+' aria-label="'+esc(cnh_('fewer'))+'">−</button><b>'+c+'<i>/'+x.count+'</i></b><button data-cnh="came|'+esc(x.id)+'|'+Math.min(x.count,c+1)+'"'+(c<x.count ? '' : ' disabled')+' aria-label="'+esc(cnh_('more'))+'">＋</button></span>')+'</div>';
}

/* ---------- A new friend ---------- */
function cnhFormOrAdd_(d, night){
  var F=S.cnh.f; if(F && !F.id) return cnhFormHtml_(d);
  return '<section class="card" id="cnhAdd"><button class="btn cnhAddB" data-cnh="new|'+esc(night)+'">💛 '+esc(cnh_('addF'))+'</button><p class="hint">'+esc(cnh_('addHow'))+'</p></section>';
}
function cnhPeople_(sel, none, id){
  var mine=function(p){ return ['Community Service','Leadership Development'].some(function(x){ var k=x+'|Community Night'; return (p.dept===x && p.ministry==='Community Night') || (p.leads||[]).indexOf(k)>-1 || (p.ministries||[]).indexOf(k)>-1; }); };
  var P=(S.roster||[]).filter(function(p){ return p.campus===S.me.campus && p.name; }).slice().sort(function(a,b){ return String(a.name).localeCompare(String(b.name)); }), o=function(p){ return '<option value="'+esc(p.id)+'"'+(sel===p.id ? ' selected' : '')+'>'+esc(p.name)+'</option>'; }, A=P.filter(mine), B=P.filter(function(p){ return !mine(p); });
  return '<select id="'+id+'" data-cnhin="'+id.slice(3).toLowerCase()+'"><option value="">'+esc(cnh_(none))+'</option>'+(A.length ? '<optgroup label="'+esc(cnh_('ourTeam'))+'">'+A.map(o).join('')+'</optgroup>' : '')+(B.length ? '<optgroup label="'+esc(cnh_('everyone'))+'">'+B.map(o).join('')+'</optgroup>' : '')+'</select>';
}
function cnhFormHtml_(d){
  var F=S.cnh.f, inp=function(k, lbl, max, type){ return '<label class="f" for="cnhI_'+k+'">'+esc(cnh_(lbl))+'</label><input type="'+(type||'text')+'" id="cnhI_'+k+'" data-cnhin="'+k+'" maxlength="'+max+'" autocomplete="off" value="'+esc(F[k]||'')+'">'; };
  var h='<section class="card cnhForm" id="cnhForm"><h3>💛 '+esc(cnh_(F.id ? 'editF' : 'newF'))+'</h3>'+inp('name','nm',40);
  h+='<span class="f cnhQ" id="cnhMinorQ">'+esc(cnh_('minorQ'))+'</span><div class="cnhTwo" role="group" aria-labelledby="cnhMinorQ"><button data-cnh="minor|0" class="'+(F.minor===false ? 'on' : '')+'" aria-pressed="'+(F.minor===false)+'">'+esc(cnh_('no'))+'</button><button data-cnh="minor|1" class="'+(F.minor===true ? 'on' : '')+'" aria-pressed="'+(F.minor===true)+'">'+esc(cnh_('yes'))+'</button></div>';
  if(F.minor===true) h+='<p class="card mdOld cnhCare">🛡️ '+esc(cnh_('care'))+'</p>'+inp('guardian','guardian',80);
  else if(F.minor===false) h+=inp('contact','contact',80);
  h+='<details class="cnhMore"'+(F.more || F.id ? ' open' : '')+' id="cnhMore"><summary>'+esc(cnh_('more2'))+'</summary><label class="f" for="cnhBy">'+esc(cnh_('by'))+'</label>'+cnhPeople_(F.by, 'byNo', 'cnhBy')+inp('notes','notes',200)+'<label class="f" for="cnhWho">'+esc(cnh_('who'))+'</label>'+cnhPeople_(F.who, 'whoNo', 'cnhWho')+inp('due','due',10,'date')+'</details>';
  return h+'<p class="hint">🔒 '+esc(cnh_('private1'))+'</p><div class="btnRow"><button class="btn" data-cnh="saveF">'+esc(cnh_('saveF'))+'</button><button class="btn ghost" data-cnh="noF">'+esc(cnh_('cancel'))+'</button></div></section>';
}

/* ---------- How it went ---------- */
function cnhMet_(d, night){ return d.friends.filter(function(f){ return f.date===night; }).length; }
function cnhNums_(d, night){ var o=d.board.doorLog[night]||{}, N=S.cnh.n; if(N && N.night===night) return N; return S.cnh.n={ night:night, total:cnhTotal_(d, night)||'', guests:Math.max(o.guests||0, cnhMet_(d, night))||'', salv:o.salv||'', note:o.note||'' }; }
function cnhAfterHtml_(d, night){
  var N=cnhNums_(d, night), met=cnhMet_(d, night);
  var row=function(k, ic, lbl){ return '<div class="cnhNRow"><span class="mdTipIc" aria-hidden="true">'+ic+'</span><label for="cnhN_'+k+'">'+esc(cnh_(lbl))+'</label><span class="cnhStep"><button data-cnh="n|'+k+'|-1" aria-label="'+esc(cnh_('fewer'))+'">−</button><input id="cnhN_'+k+'" type="text" inputmode="numeric" maxlength="4" data-cnhin="n_'+k+'" placeholder="0" value="'+esc(N[k])+'"><button data-cnh="n|'+k+'|1" aria-label="'+esc(cnh_('more'))+'">＋</button></span></div>'; };
  var h='<section class="card" id="cnhAfter"><h3>✨ '+esc(cnh_('howT',{ d:orDay_(night) }))+'</h3>'+row('total','🚪','n_total')+row('guests','💛','n_new')+row('salv','🙏','n_salv')+
    '<label class="f" for="cnhLine">'+esc(cnh_('line'))+'</label><input type="text" id="cnhLine" maxlength="400" data-cnhin="n_note" placeholder="'+esc(cnh_('lineEg'))+'" value="'+esc(N.note)+'"><button class="btn" data-cnh="saveN">'+esc(cnh_('saveN'))+'</button></section>';
  if(S.cnh.f && !S.cnh.f.id) return h+cnhFormHtml_(d);
  return h+'<section class="card" id="cnhMetT"><h3>💛 '+esc(met ? cnh_(met===1 ? 'fu1' : 'fuN',{ n:met }) : cnh_('fTitle'))+'</h3>'+(met ? '<p class="hint">'+esc(d.friends.filter(function(f){ return f.date===night; }).map(function(f){ return f.name; }).join(', '))+'</p>' : '<p class="hint">'+esc(cnh_('fu0'))+'</p>')+'<div class="cnhBtns"><button class="btn small'+(met ? ' ghost' : '')+'" data-cnh="new|'+esc(night)+'">＋ '+esc(cnh_('newF'))+'</button>'+(met ? '<button class="btn small" data-cnh="goFollow">'+esc(cnh_('openF'))+'</button>' : '')+'</div></section>';
}

/* ---------- Over time ---------- */
function cnhTimeHtml_(d){
  var L=d.board.nights.filter(function(n){ return n<d.today || (n===d.today && cnhPart_(d)==='after' && (d.board.doorLog[n]||{}).total); }).slice(-12);
  while(L.length && !(d.board.doorLog[L[0]]||{}).total) L.shift();   // the weeks before the first night anyone counted
  var rows=L.map(function(n){ var o=d.board.doorLog[n]||{}; return { n:n, t:o.total||0, f:Math.max(o.guests||0, cnhMet_(d, n)), s:o.salv||0 }; }), got=rows.filter(function(r){ return r.t; });
  var h='<section class="card" id="cnhTime"><h3>📈 '+esc(cnh_('time'))+'</h3>';
  if(!got.length) return h+'<p class="hint">'+esc(cnh_('noChart'))+'</p></section>';
  var max=Math.max.apply(null, got.map(function(r){ return r.t; })), avg=Math.round(got.reduce(function(s,r){ return s+r.t; },0)/got.length), from=L[0], F=d.friends.filter(function(f){ return f.date>=from; }), again=F.filter(function(f){ return f.back.length || f.st==='again'; }).length;
  var seen='';
  h+='<p class="cnhSum"><b>'+esc(cnh_('avg',{ n:avg }))+'</b>'+(F.length ? '<small>'+esc(cnh_('ago',{ n:F.length, m:again }))+'</small>' : '')+'</p><div class="cnhChart" role="img" aria-label="'+esc(cnh_('chartL')+': '+got.map(function(r){ return orDay_(r.n)+' '+r.t; }).join(', '))+'">'+rows.map(function(r){ var m=r.n.slice(0,7), first=m!==seen; seen=m;
    return '<span class="cnhCol'+(r.t ? '' : ' none')+'"><b>'+(r.t||'–')+'</b><i style="height:'+(r.t ? Math.max(3, Math.round(r.t/max*96)) : 2)+'px"></i><small>'+Number(r.n.slice(8))+(first ? '<br>'+esc(t(MONTH_SHORT[Number(r.n.slice(5,7))-1])) : '')+'</small></span>'; }).join('')+'</div>';
  h+='<details class="mdTable"><summary>'+esc(cnh_('table'))+'</summary><table><tr><th>'+['c_n','c_t','c_f','c_s'].map(function(k){ return esc(cnh_(k)); }).join('</th><th>')+'</th></tr>'+rows.slice().reverse().map(function(r){ return '<tr><td>'+esc(orDay_(r.n))+'</td><td>'+(r.t || '<small>'+esc(cnh_('notCounted'))+'</small>')+'</td><td>'+(r.f||'–')+'</td><td>'+(r.s||'–')+'</td></tr>'; }).join('')+'</table></details>';
  var B=cnhByMin_(d.board.inv.filter(function(x){ return x.date>=from && x.date<=d.today; }), 'came'), top=B.length ? B[0].n : 0;
  if(B.length) h+='<h3 class="cnhH">'+esc(cnh_('brings'))+'</h3>'+B.slice(0,6).map(function(x){ return '<div class="mdRow"><span>'+esc(x.name)+'</span><b>'+x.n+'</b><span class="mdTrack"><i style="width:'+Math.round(x.n/top*100)+'%"></i></span></div>'; }).join('')+'<p class="hint">'+esc(cnh_('bringsN',{ n:B.reduce(function(s,x){ return s+x.n; },0) }))+'</p>';
  return h+'</section>';
}

/* ---------- Follow up ---------- */
function cnhFollowHtml_(){
  var g=cnhGate_(); if(g) return g;
  var d=S.cnh.d, F=d.friends.slice().sort(function(a,b){ return a.date<b.date ? 1 : a.date>b.date ? -1 : a.name.localeCompare(b.name); }), h='<div class="mdPage cnhPage" id="cnhFollow">';
  if(S.cnh.f && !S.cnh.f.id) h+=cnhFormHtml_(d);
  else h+='<section class="card"><div class="mdHd"><h3>💛 '+esc(cnh_('fTitle'))+'</h3>'+(cnhLast_(d) ? '<button class="btn small cnhNewB" data-cnh="new|'+esc(cnhLast_(d))+'">＋ '+esc(cnh_('newF'))+'</button>' : '')+'</div><p class="hint">'+(F.length ? '🔒 '+esc(cnh_('private1')) : esc(cnh_('fNone')))+'</p></section>';
  var G={ none:[], late:[], todo:[], touch:[], done:[] };
  F.forEach(function(f){ G[f.st==='church' || f.st==='stop' ? 'done' : f.st!=='todo' ? 'touch' : !f.who ? 'none' : cnhLate_(f, d.today) ? 'late' : 'todo'].push(f); });
  ['none','late','todo','touch'].forEach(function(k){ if(G[k].length) h+='<section class="card" data-cnhgroup="'+k+'"><h3>'+({ none:'🙋', late:'⏰', todo:'📱', touch:'🌱' }[k])+' '+esc(cnh_('g_'+k))+' · '+G[k].length+'</h3>'+G[k].map(function(f){ return cnhCardHtml_(f, d); }).join('')+'</section>'; });
  if(G.done.length) h+='<details class="card cnhDone" data-cnhgroup="done"'+(G.done.some(function(f){ return f.id===S.cnh.open; }) ? ' open' : '')+'><summary>⛪ '+esc(cnh_('g_done'))+' · '+G.done.length+'</summary>'+G.done.map(function(f){ return cnhCardHtml_(f, d); }).join('')+'<p class="hint">'+esc(cnh_('fadeN'))+'</p></details>';
  return h+'</div>';
}
/* a contact: a phone number is a tap to call, a Telegram name a tap to write */
function cnhContact_(f){
  var v=f.minor ? f.guardian : f.contact; if(!v) return '';
  var tel=/^\+?[\d\s().-]{6,}$/.test(v), tg=/^@[a-z0-9_]{4,}$/i.test(v), a=tel ? '<a class="cnhTel" href="tel:'+esc(v.replace(/[^\d+]/g,''))+'">📞 '+esc(v)+'</a>' : tg ? '<a class="cnhTel" href="https://t.me/'+esc(v.slice(1))+'" target="_blank" rel="noopener">✈️ '+esc(v)+'</a>' : '<span class="cnhTel">'+esc(v)+'</span>';
  return f.minor ? '<p class="cnhPar">'+esc(cnh_('parent',{ x:'' }))+' '+a+'</p>' : a;
}
function cnhMeta_(f){ return [cnh_('metOn',{ d:orDay_(f.date) }), f.by ? cnh_('sBroughtBy',{ who:cnhFirst_(f.by) }) : '', f.back.length ? cnh_('cameBackN',{ d:orDay_(f.back[f.back.length-1]) }) : ''].filter(Boolean).join(' · '); }
function cnhStHtml_(f, op){ return '<span class="f cnhQ">'+esc(cnh_('whereQ'))+'</span><div class="mdChips cnhSt" role="group">'+['todo','contacted','again','church','stop'].map(function(s){ return '<button class="chip'+(f.st===s ? ' on' : '')+'" data-cnh="'+op+'|'+esc(f.id)+'|'+s+'" aria-pressed="'+(f.st===s)+'">'+(f.st===s ? '✓ ' : '')+esc(cnh_('s_'+s))+'</button>'; }).join('')+'</div>'; }
function cnhCardHtml_(f, d){
  var C=S.cnh, open=C.open===f.id, sub=f.st==='todo' ? (f.who ? cnhFirst_(f.who)+(f.due ? ' · '+cnh_('dueBy',{ d:orDay_(f.due) }) : '') : cnhWaitTx_(f)) : cnh_('s_'+f.st)+(f.stAt ? ' · '+orDay_(f.stAt) : '');
  var h='<article class="cnhF" data-cnhf="'+esc(f.id)+'"><button class="mdTipRow tcRow" data-cnh="open|'+esc(f.id)+'" aria-expanded="'+open+'"><span class="cnhAv" aria-hidden="true">'+esc(Array.from(f.name)[0]||'?')+'</span><p>'+esc(f.name)+(f.minor ? ' <span class="cnhU18">'+esc(cnh_('u18'))+'</span>' : '')+'<small>'+esc(sub)+'</small></p><span aria-hidden="true">'+(open ? '⌃' : '›')+'</span></button>';
  if(!open) return h+'</article>';
  if(C.f && C.f.id===f.id) return h+cnhFormHtml_(d)+'</article>';
  h+='<div class="cnhIn">'+(f.minor ? '<p class="card mdOld cnhCare">🛡️ '+esc(cnh_('care'))+'</p>' : '')+(cnhContact_(f)||'<p class="hint">'+esc(cnh_('noContact'))+'</p>')+'<p class="hint">'+esc(cnhMeta_(f))+'</p>'+(f.notes ? '<p class="cnhNote">'+esc(f.notes)+'</p>' : '');
  if(f.st!=='church' && f.st!=='stop'){ C.g=C.g && C.g.id===f.id ? C.g : { id:f.id, who:f.who, due:f.due||orAddDays_(d.today,2) };
    h+='<label class="f" for="cnhGw">'+esc(cnh_('who'))+'</label>'+cnhPeople_(C.g.who, 'whoNo', 'cnhGw')+(C.g.who ? '<span class="f cnhQ">'+esc(cnh_('due'))+'</span><div class="mdChips"><button class="chip'+(C.g.due===orAddDays_(d.today,2) ? ' on' : '')+'" data-cnh="gd|2">'+esc(cnh_('d_in2'))+'</button><button class="chip'+(C.g.due===orAddDays_(d.today,7) ? ' on' : '')+'" data-cnh="gd|7">'+esc(cnh_('d_wk'))+'</button><input type="date" data-cnhin="gdue" aria-label="'+esc(cnh_('due'))+'" value="'+esc(C.g.due)+'"></div>' : '')+
      ((C.g.who!==f.who || (C.g.who && C.g.due!==f.due)) ? '<button class="btn" data-cnh="give|'+esc(f.id)+'">'+esc(cnh_('save'))+'</button>' : ''); }
  return h+cnhStHtml_(f, 'st')+'<div class="cnhEnd"><button class="linkbtn inline" data-cnh="editF|'+esc(f.id)+'">✏️ '+esc(cnh_('edit'))+'</button><button class="linkbtn inline cnhBad" data-cnh="delF|'+esc(f.id)+'">'+esc(cnh_('del'))+'</button></div></div></article>';
}

/* ---------- My new friends: whoever was given one, on the team or not ---------- */
function cnhMineLoad_(id, st){
  var C=S.cnh; if(C.mineBusy) return; C.mineBusy=true; if(!id) C.mineErr=false;
  run('cnhMine',[S.auth.user,S.auth.pin].concat(id ? [id, st] : []),function(d){ C.mineBusy=false; if(d && d.ok){ C.mine=d; if(id){ C.d=null; S.gpt=null; showMsg(cnh_(st==='todo' ? 'saved' : 'thanks')); } } else if(id) showMsg(cnhErr_(d)); else C.mineErr=true; render(); },
    function(){ C.mineBusy=false; if(id) showMsg(cnh_('notSaved')); else C.mineErr=true; render(); });
}
function cnhMineOpen_(){ S.view='cnfriend'; S.cnh.mine=null; S.cnh.mineErr=false; render(); window.scrollTo(0,0); }
function cnhMineHtml_(){
  var C=S.cnh, h='<button class="linkbtn" data-cnh="home" style="text-align:left;text-decoration:none;padding-left:0">← '+esc(cnh_('home'))+'</button><h2>💛 '+esc(cnh_('mTitle'))+'</h2><div class="mdPage cnhPage" id="cnhMine">';
  if(!C.mine){ if(!C.mineErr) cnhMineLoad_(); return h+'<div class="card"><p class="sub" style="margin:0">'+esc(cnh_(C.mineErr ? 'failed' : 'loading'))+'</p>'+(C.mineErr ? '<button class="btn ghost" data-cnh="mineRetry">'+esc(cnh_('retry'))+'</button>' : '')+'</div></div>'; }
  var F=C.mine.friends.slice().sort(function(a,b){ return (a.st==='todo' ? 0 : 1)-(b.st==='todo' ? 0 : 1) || (a.due||'9').localeCompare(b.due||'9'); });
  h+='<p class="hint">'+esc(cnh_(F.length ? 'mSub' : 'mNone'))+'</p>';
  return h+F.map(function(f){ return '<section class="card cnhIn" data-cnhmine="'+esc(f.id)+'"><h3>'+esc(f.name)+(f.minor ? ' <span class="cnhU18">'+esc(cnh_('u18'))+'</span>' : '')+'</h3><p class="hint">'+esc(cnhMeta_(f))+(f.due && f.st==='todo' ? ' · '+esc(cnh_('dueBy',{ d:orDay_(f.due) })) : '')+'</p>'+(f.minor ? '<p class="card mdOld cnhCare">🛡️ '+esc(cnh_('care'))+'</p>' : '')+(cnhContact_(f)||'<p class="hint">'+esc(cnh_('noContact'))+'</p>')+(f.notes ? '<p class="cnhNote">'+esc(f.notes)+'</p>' : '')+(f.st==='todo' ? '<button class="btn" data-cnh="mSt|'+esc(f.id)+'|contacted">✓ '+esc(cnh_('mDone'))+'</button>' : '')+cnhStHtml_(f, 'mSt')+'</section>'; }).join('')+'</div>';
}
/* on the task itself (12-tasks.js): it carries no name, only the way here — for the one it was given to */
function cnhTaskHtml_(x){ return x && x.cnh && (x.assignees||[]).indexOf(S.me.id)>-1 ? '<button class="btn small ghost cnhTaskB" data-cnh="mine">💛 '+esc(cnh_('whoIs'))+'</button>' : ''; }

/* ---------- taps and typing ---------- */
document.addEventListener('input', function(e){
  var el=e.target, k=el && el.getAttribute && el.getAttribute('data-cnhin'); if(!k) return; var C=S.cnh, v=el.value;
  if(k.indexOf('li|')===0){ if(C.list) C.list[Number(k.slice(3))].text=v; }
  else if(k.indexOf('n_')===0){ if(C.n){ C.n[k.slice(2)]=v; C.n.typed=true; } }
  else if(k==='gw'){ if(C.g){ C.g.who=v; render(); } }
  else if(k==='gdue'){ if(C.g && v){ C.g.due=v; render(); } }
  else if(C.f) C.f[k]=v;
});
document.addEventListener('toggle', function(e){ if(e.target && e.target.id==='cnhMore' && S.cnh.f) S.cnh.f.more=e.target.open; }, true);
document.addEventListener('keydown', function(e){ if(e.key==='Enter' && e.target && e.target.id==='cnhI_name'){ e.preventDefault(); e.target.blur(); } });
function cnhGoto_(id){ setTimeout(function(){ var el=document.getElementById(id); if(el) el.scrollIntoView({ block:'start' }); }, 30); }
document.addEventListener('click', function(e){
  var b=e.target.closest && e.target.closest('[data-cnh]'); if(!b || b.disabled) return;
  var a=b.getAttribute('data-cnh').split('|'), op=a[0], C=S.cnh, d=C.d, find=function(id){ return ((d && d.friends)||[]).filter(function(f){ return f.id===id; })[0]; };
  if(op==='tap'){ gpTap(); cnhTap_(Number(a[1])); return; }
  if(op==='retry'){ C.err=''; render(); return; }
  if(op==='mine'){ S.gptOpen=null; S.gptDraft=null; cnhMineOpen_(); return; }
  if(op==='mineRetry'){ C.mineErr=false; render(); return; }
  if(op==='home'){ S.view='week'; render(); window.scrollTo(0,0); return; }
  if(op==='mSt'){ var m=((C.mine||{}).friends||[]).filter(function(f){ return f.id===a[1]; })[0]; if(!m || m.st===a[2]) return; if(a[2]==='stop' && !gpAsk_(cnh_('stopQ',{ t:m.name }))) return; cnhMineLoad_(a[1], a[2]); return; }
  if(!d) return;
  gpTap();
  var night=cnhNight_(d);
  if(op==='part'){ C.part=a[1]; C.f=null; C.n=null; S.rotaOpen=null; render(); }
  else if(op==='goFollow' || op==='goF'){ S.mmTab='cnfollow'; S.mmTabTouched=true; C.open=a[1]||''; C.f=null; render(); window.scrollTo(0,0); if(a[1]) setTimeout(function(){ var el=document.querySelector('[data-cnhf="'+a[1]+'"]'); if(el) el.scrollIntoView({ block:'center' }); }, 40); }
  else if(op==='job'){ S.rotaOpen=night; S.rotaDraft=null; render(); setTimeout(function(){ var el=document.querySelector(a[1] ? '[data-rotarole="'+a[1]+'"]' : '#rotaTopic'); if(el) el.scrollIntoView({ block:'center' }); }, 30); }
  else if(op==='worship'){ var w=mmOptions_().filter(function(o){ return o.min==='Worship'; })[0]; if(w){ S.mmBrowseDept=w.dept; S.mmBrowseMinistry=w.min; S.mmTab='ministry'; S.mmTabTouched=false; render(); window.scrollTo(0,0); } }
  else if(op==='invite'){ S.mmTab='cninv'; S.mmTabTouched=true; S.cni.tab='mine'; S.cni.form={ id:'', date:night, count:1, names:'', min:S.me.dept && S.me.ministry && S.me.dept!==BL_DEPT ? S.me.dept+'|'+S.me.ministry : '', note:'' }; render(); window.scrollTo(0,0); }
  else if(op==='qr') evOpenMine_();
  else if(op==='tick') cnhSave_('tick',{ date:night, id:a[1], on:!(d.ticks[night]||{})[a[1]] });
  else if(op==='list'){ C.list=d.ready.map(function(r){ return { id:r.id, text:r.text }; }); render(); }
  else if(op==='liAdd'){ C.list.push({ id:'', text:'' }); render(); var l=document.querySelectorAll('[data-cnhin^="li|"]'); if(l.length) l[l.length-1].focus(); }
  else if(op==='liDel'){ C.list.splice(Number(a[1]),1); render(); }
  else if(op==='liNo'){ C.list=null; render(); }
  else if(op==='liSave') cnhSave_('ready',{ list:C.list },function(){ C.list=null; });
  else if(op==='copy') gpCopyText_(document.getElementById('cnhMsgTx').textContent);
  else if(op==='share'){ try{ navigator.share({ text:document.getElementById('cnhMsgTx').textContent }).catch(function(){}); }catch(er){} }
  else if(op==='came'){ if(C.saving) return; C.saving=true; run('cnInvCame',[S.auth.user,S.auth.pin,S.me.campus,a[1],Number(a[2])],function(r){ C.saving=false; if(r && r.ok){ d.board=r; S.cni.data=r; } else showMsg(cnhErr_(r)); render(); },function(){ C.saving=false; showMsg(cnh_('notSaved')); }); }
  else if(op==='back'){ var f0=find(a[1]); if(f0) cnhSave_('back',{ id:a[1], date:night, on:f0.back.indexOf(night)<0 }); }
  else if(op==='new'){ C.f={ id:'', rid:'f'+Date.now().toString(36)+Math.random().toString(36).slice(2,8), date:a[1], name:'', minor:null, contact:'', guardian:'', by:'', notes:'', who:'', due:orAddDays_(d.today,2), more:false }; render(); cnhGoto_('cnhForm'); var i=document.getElementById('cnhI_name'); if(i) i.focus({ preventScroll:true }); }
  else if(op==='editF'){ var f=find(a[1]); if(f){ C.f={ id:f.id, date:f.date, name:f.name, minor:f.minor, contact:f.contact, guardian:f.guardian, by:f.by, notes:f.notes, who:f.who, due:f.due }; render(); } }
  else if(op==='minor'){ C.f.minor=a[1]==='1'; render(); var g=document.getElementById(C.f.minor ? 'cnhI_guardian' : 'cnhI_contact'); if(g) g.focus({ preventScroll:true }); }
  else if(op==='noF'){ C.f=null; render(); }
  else if(op==='saveF'){ var x=C.f; if(!String(x.name).trim()){ showMsg(cnh_('needNm')); return; } if(x.minor===null){ showMsg(cnh_('needAge')); return; }
    cnhSave_('friend',{ id:x.id, rid:x.rid, date:x.date, name:x.name, minor:x.minor, contact:x.minor ? '' : x.contact, guardian:x.minor ? x.guardian : '', by:x.by, notes:x.notes, who:x.who, due:x.who ? x.due : '' },function(){ C.f=null; C.n=null; C.g=null; showMsg(cnh_('savedF',{ t:x.name })); }); }
  else if(op==='open'){ C.open=C.open===a[1] ? '' : a[1]; C.g=null; C.f=null; render(); }
  else if(op==='gd'){ C.g.due=orAddDays_(d.today, Number(a[1])); render(); }
  else if(op==='give') cnhSave_('give',{ id:a[1], who:C.g.who, due:C.g.who ? C.g.due : '' },function(){ C.g=null; showMsg(cnh_('saved')); });
  else if(op==='st'){ var s=find(a[1]); if(!s || s.st===a[2]) return; if(a[2]==='stop' && !gpAsk_(cnh_('stopQ',{ t:s.name }))) return; cnhSave_('st',{ id:a[1], st:a[2] },function(){ C.g=null; showMsg(cnh_('saved')); }); }
  else if(op==='delF'){ var k=find(a[1]); if(!k || !gpAsk_(cnh_('delQ',{ t:k.name }))) return; cnhSave_('friendDel',{ id:a[1] },function(){ C.open=''; C.n=null; showMsg(cnh_('saved')); }); }
  else if(op==='n'){ var N=C.n; N[a[1]]=Math.max(0, Math.min(2000, (Math.round(Number(N[a[1]]))||0)+Number(a[2]))); N.typed=true; var el=document.getElementById('cnhN_'+a[1]); if(el) el.value=N[a[1]]; }
  else if(op==='saveN'){ var Q=C.n, num=function(v){ return Math.max(0, Math.round(Number(v))||0); };
    C.pend=cnhPend_().filter(function(p){ return p.night!==Q.night; }); cnhPendKeep_();   // the number saved is the whole night's: taps still waiting are in it
    cnhSave_('nums',{ date:Q.night, total:num(Q.total), guests:num(Q.guests), salv:num(Q.salv), note:Q.note },function(){ C.n=null; showMsg(cnh_('savedN')); if(typeof gpConfetti==='function') gpConfetti(b); }); }
});
