/* ==================== Operations: Kitchen, Hospitality and Technical (Dec 2026, Andrew) ====================
   "Make it as automated as we can … as long as they're doing their jobs and as long as they're using the app for their ministries,
   it'll automatically track everything … simplify it, very simple, easy to use … reduce the amount of tabs."
   Skills Training's three ministries get one simple page each, and fewer tabs (mmTabsFor_ in 06-numbers-contract.js):
   - Kitchen: Today (meals prepared, counted from the calendar; new dishes, one tap; the cooking schedule) · Kitchen Finance.
   - Hospitality: Today (beds made — the bookings, and an estimate for the time before them; birthdays celebrated; events hosted; the
     birthdays coming; SR Hospitality and the morning chores) · Finance.
   - Technical: Projects (a goal for the year; the team's projects, Campus Leadership's and Technical's tasks; finished with a photo and
     the hours) · Maintenance (routine checks, due when their time comes round).
   Server: opsGet / opsSave / opsPhoto (api.js "Operations"). Words inline {en, km} (OPS_TX); Khmer a draft. */
var OPS_KEYS_C={ 'Skills Training|Culinary':'kitchen', 'Skills Training|Hospitality':'hosp', 'Skills Training|Technical':'tech' };
var OPS_TX={
  tabProjects:{en:'Projects',km:'គម្រោង'}, tabMaint:{en:'Maintenance',km:'ការថែទាំ'},
  meals:{en:'Meals prepared',km:'អាហារដែលបានរៀបចំ'}, mealsHow:{en:'Breakfast, lunch and dinner Monday to Friday, and dinner on Sunday — none on a national holiday. Counted from the calendar.',km:'អាហារពេលព្រឹក ថ្ងៃត្រង់ និងពេលល្ងាច ពីថ្ងៃច័ន្ទដល់សុក្រ និងអាហារពេលល្ងាចថ្ងៃអាទិត្យ — គ្មាននៅថ្ងៃបុណ្យជាតិ។ រាប់ពីប្រតិទិន។'},
  holLeft:{en:'{n} days left out for national holidays',km:'ដកចេញ {n} ថ្ងៃ សម្រាប់ថ្ងៃបុណ្យជាតិ'},
  today:{en:'Today',km:'ថ្ងៃនេះ'},
  b:{en:'breakfast',km:'អាហារពេលព្រឹក'}, l:{en:'lunch',km:'អាហារថ្ងៃត្រង់'}, d:{en:'dinner',km:'អាហារពេលល្ងាច'},
  dishes:{en:'New dishes',km:'មុខម្ហូបថ្មី'}, dishAdd:{en:'＋ A new dish we made',km:'＋ មុខម្ហូបថ្មីដែលយើងបានធ្វើ'}, dishName:{en:'What was it?',km:'តើជាអ្វី?'},
  dishNone:{en:'No new dishes yet this year — add one the day you try it.',km:'មិនទាន់មានមុខម្ហូបថ្មីនៅឆ្នាំនេះទេ — បន្ថែមនៅថ្ងៃដែលអ្នកសាកល្បង។'},
  add:{en:'Add',km:'បន្ថែម'}, save:{en:'Save',km:'រក្សាទុក'}, cancel:{en:'Cancel',km:'បោះបង់'}, del:{en:'Remove',km:'ដកចេញ'}, edit:{en:'Edit',km:'កែ'},
  byMonth:{en:'Month by month',km:'ខែនីមួយៗ'},
  beds:{en:'Beds made',km:'គ្រែដែលបានរៀបចំ'}, bedsBooked:{en:'{n} from SR Hospitality’s bookings',km:'{n} ពីការកក់របស់ SR Hospitality'},
  bedsTeams:{en:'{n} for {c} teams before they were booked there (their people)',km:'{n} សម្រាប់ក្រុម {c} មុនពេលកក់នៅទីនោះ (សមាជិករបស់ពួកគេ)'},
  bedsSchools:{en:'{n} for the training schools’ students (estimate)',km:'{n} សម្រាប់សិស្សសាលាបណ្ដុះបណ្ដាល (ប្រមាណ)'},
  bedsExtra:{en:'{n} others we hosted, typed in',km:'{n} អ្នកផ្សេងទៀតដែលយើងបានស្វាគមន៍ បានវាយបញ្ចូល'},
  bedsHow:{en:'Every booking that isn’t staff counts its beds in the month it arrives. Before the booking system, it is an estimate.',km:'ការកក់នីមួយៗដែលមិនមែនបុគ្គលិក រាប់គ្រែរបស់វានៅខែដែលមកដល់។ មុនប្រព័ន្ធកក់ វាជាការប្រមាណ។'},
  bedsOther:{en:'Others we hosted before the booking system (guests, speakers…)',km:'អ្នកផ្សេងទៀតដែលយើងបានស្វាគមន៍ មុនប្រព័ន្ធកក់ (ភ្ញៀវ អ្នកអធិប្បាយ…)'},
  bedsOtherNote:{en:'Who, roughly (optional)',km:'នរណា ប្រហែល (មិនចាំបាច់)'},
  birthdays:{en:'Birthdays celebrated',km:'ថ្ងៃកំណើតដែលបានអបអរ'}, bdSplit:{en:'{s} staff · {t} on teams',km:'បុគ្គលិក {s} · ក្នុងក្រុម {t}'},
  bdSoon:{en:'🎂 Birthdays in the next 30 days',km:'🎂 ថ្ងៃកំណើតក្នុង ៣០ ថ្ងៃខាងមុខ'}, bdNone:{en:'No birthdays in the next 30 days.',km:'គ្មានថ្ងៃកំណើតក្នុង ៣០ ថ្ងៃខាងមុខទេ។'},
  bdHow:{en:'From staff birthdays on their profiles and the teams’ passports.',km:'ពីថ្ងៃកំណើតបុគ្គលិកក្នុងប្រវត្តិរូប និងលិខិតឆ្លងដែនរបស់ក្រុម។'},
  events:{en:'Events hosted',km:'កម្មវិធីដែលបានរៀបចំ'}, evAdd:{en:'＋ An event we hosted',km:'＋ កម្មវិធីដែលយើងបានរៀបចំ'}, evName:{en:'What was it?',km:'តើជាអ្វី?'}, evPeople:{en:'People',km:'មនុស្ស'},
  evNone:{en:'No events yet this year — add one the day it happens.',km:'មិនទាន់មានកម្មវិធីនៅឆ្នាំនេះទេ — បន្ថែមនៅថ្ងៃដែលវាកើតឡើង។'},
  openHosp:{en:'🏨 Open SR Hospitality (bookings)',km:'🏨 បើក SR Hospitality (ការកក់)'},
  goal:{en:'{d} of {g} projects this year',km:'គម្រោង {d} ក្នុងចំណោម {g} ឆ្នាំនេះ'}, goalNone:{en:'{d} projects finished this year',km:'គម្រោង {d} បានបញ្ចប់ឆ្នាំនេះ'},
  goalSet:{en:'Goal for the year',km:'គោលដៅប្រចាំឆ្នាំ'}, hoursAll:{en:'{h} hours of work',km:'ការងារ {h} ម៉ោង'},
  projAdd:{en:'＋ New project',km:'＋ គម្រោងថ្មី'}, projTitle:{en:'What needs doing? e.g. Fix the gate',km:'តើត្រូវធ្វើអ្វី? ឧ. ជួសជុលទ្វារធំ'}, projNotes:{en:'Details (optional)',km:'ព័ត៌មានលម្អិត (មិនចាំបាច់)'}, projDue:{en:'Finish by (optional)',km:'បញ្ចប់មុន (មិនចាំបាច់)'},
  projAddLead:{en:'＋ A project for Technical',km:'＋ គម្រោងសម្រាប់ផ្នែកបច្ចេកទេស'},
  projOpen:{en:'To do',km:'ត្រូវធ្វើ'}, projDone:{en:'Finished this year',km:'បានបញ្ចប់ឆ្នាំនេះ'}, projNone:{en:'Nothing to do right now. Type a project in the box above — Campus Leadership can give you one too.',km:'ឥឡូវនេះគ្មានអ្វីត្រូវធ្វើទេ។ វាយគម្រោងនៅក្នុងប្រអប់ខាងលើ — ក្រុមដឹកនាំក៏អាចផ្ដល់ឲ្យអ្នកដែរ។'},
  fromLead:{en:'From Campus Leadership',km:'ពីក្រុមដឹកនាំ'}, fromTask:{en:'From Tasks',km:'ពីកិច្ចការ'}, request:{en:'Asked by {who}',km:'ស្នើដោយ {who}'},
  finish:{en:'✓ Done',km:'✓ រួចរាល់'}, finishTitle:{en:'Nice work! Finished',km:'ល្អណាស់! បានបញ្ចប់'}, hours:{en:'How long did it take?',km:'ចំណាយពេលប៉ុន្មាន?'}, doneOn:{en:'When',km:'ពេលណា'},
  photo:{en:'📷 A photo of it finished',km:'📷 រូបថតនៅពេលបញ្ចប់'}, photoSee:{en:'📷 See the photo',km:'📷 មើលរូបថត'}, photoSaved:{en:'Photo ready',km:'រូបថតរួចរាល់'},
  reopen:{en:'Not finished after all',km:'មិនទាន់បញ្ចប់ទេ'}, hShort:{en:'{h} h',km:'{h} ម៉ោង'}, due:{en:'by {d}',km:'មុន {d}'},
  hOther:{en:'Other',km:'ផ្សេងទៀត'}, yesterday:{en:'Yesterday',km:'ម្សិលមិញ'}, photoQ:{en:'A photo of the work',km:'រូបថតការងារ'},
  photoTake:{en:'Take a photo',km:'ថតរូប'}, photoAnother:{en:'Take another photo',km:'ថតរូបមួយទៀត'}, photoOpt:{en:'Optional — the camera opens',km:'មិនចាំបាច់ — កាមេរ៉ានឹងបើក'},
  photoHave:{en:'A photo is already saved',km:'មានរូបថតរក្សាទុករួចហើយ'}, retake:{en:'📷 Take it again',km:'📷 ថតម្ដងទៀត'}, markDone:{en:'Mark finished',km:'សម្គាល់ថាបានបញ្ចប់'},
  photoBtn:{en:'📷 Photo',km:'📷 រូបថត'}, photoAdd:{en:'📷 Add a photo',km:'📷 បន្ថែមរូបថត'}, photoHide:{en:'Hide the photo',km:'លាក់រូបថត'}, photoUp:{en:'Photo saved',km:'បានរក្សាទុករូបថត'},
  photoBad:{en:'Couldn’t read that photo. Try again.',km:'មិនអាចអានរូបថតនោះបានទេ។ សូមព្យាយាមម្តងទៀត។'},
  goalSetBtn:{en:'Set a goal',km:'កំណត់គោលដៅ'}, goalChange:{en:'Change the goal',km:'ប្ដូរគោលដៅ'}, openN:{en:'{n} to do',km:'{n} ត្រូវធ្វើ'},
  looking:{en:'Looking at {y}.',km:'កំពុងមើលឆ្នាំ {y}។'}, backYear:{en:'Back to this year',km:'ត្រឡប់ទៅឆ្នាំនេះ'}, earlier:{en:'See another year',km:'មើលឆ្នាំផ្សេង'},
  projTitleLead:{en:'A project for Technical — what needs doing?',km:'គម្រោងសម្រាប់ផ្នែកបច្ចេកទេស — តើត្រូវធ្វើអ្វី?'}, projMore:{en:'Add a date or details',km:'បន្ថែមកាលបរិច្ឆេទ ឬព័ត៌មានលម្អិត'},
  kRepair:{en:'🔧 Repair',km:'🔧 ការជួសជុល'}, kProject:{en:'🏗️ Project',km:'🏗️ គម្រោង'}, kFlip:{en:'tap to change it',km:'ចុចដើម្បីប្តូរ'},
  split:{en:'{p} projects · {r} repairs',km:'គម្រោង {p} · ការជួសជុល {r}'},
  projDoneIn:{en:'Finished in {y}',km:'បានបញ្ចប់ក្នុងឆ្នាំ {y}'}, overdue:{en:'was due {d}',km:'ត្រូវបញ្ចប់ {d}'}, added:{en:'Added — it’s in Technical’s tasks too',km:'បានបន្ថែម — វាក៏នៅក្នុងកិច្ចការរបស់ផ្នែកបច្ចេកទេសដែរ'},
  dueN:{en:'{n} due now',km:'{n} ដល់ពេលហើយ'}, nextN:{en:'{n} coming up',km:'{n} នឹងមកដល់'}, lateBy:{en:'{n} days late',km:'យឺត {n} ថ្ងៃ'}, inDays:{en:'In {n} days',km:'ក្នុងរយៈពេល {n} ថ្ងៃ'},
  maintAddT:{en:'A new check',km:'ការត្រួតពិនិត្យថ្មី'}, maintSug:{en:'Or tap one of the usual ones',km:'ឬចុចលើមួយក្នុងចំណោមការត្រួតពិនិត្យធម្មតា'}, maintAddAll:{en:'Add all {n}',km:'បន្ថែមទាំង {n}'},
  maintHow:{en:'Routine checks — tick one when it’s done. It comes round again when it’s due.',km:'ការត្រួតពិនិត្យជាប្រចាំ — គូសធីកនៅពេលធ្វើរួច។ វានឹងត្រឡប់មកវិញពេលដល់ពេល។'},
  maintDue:{en:'Due now',km:'ដល់ពេលហើយ'}, maintNext:{en:'Coming up',km:'នឹងមកដល់'}, maintNone:{en:'No checks yet. Add one below, or tap the usual ones.',km:'មិនទាន់មានការត្រួតពិនិត្យទេ។ បន្ថែមមួយខាងក្រោម ឬចុចលើការត្រួតពិនិត្យធម្មតា។'},
  maintAdd:{en:'＋ A check',km:'＋ ការត្រួតពិនិត្យ'}, maintName:{en:'What needs checking? e.g. Water pump',km:'ត្រូវពិនិត្យអ្វី? ឧ. ម៉ាស៊ីនបូមទឹក'}, maintArea:{en:'Where (optional)',km:'នៅឯណា (មិនចាំបាច់)'}, maintEvery:{en:'How often',km:'ញឹកញាប់ប៉ុណ្ណា'},
  maintCommon:{en:'✨ Add the usual checks (ACs, lights, water filter…)',km:'✨ បន្ថែមការត្រួតពិនិត្យធម្មតា (ម៉ាស៊ីនត្រជាក់ ភ្លើង តម្រងទឹក…)'},
  checked:{en:'✓ Done',km:'✓ រួចរាល់'}, lastDone:{en:'Last done {d} · {who}',km:'ធ្វើចុងក្រោយ {d} · {who}'}, never:{en:'Not done yet',km:'មិនទាន់ធ្វើ'}, nextOn:{en:'Next {d}',km:'បន្ទាប់ {d}'},
  checksYear:{en:'{n} checks done this year',km:'បានត្រួតពិនិត្យ {n} ដងឆ្នាំនេះ'}, checksYear1:{en:'1 check done this year',km:'បានត្រួតពិនិត្យ ១ ដងឆ្នាំនេះ'},
  e7:{en:'Every week',km:'រៀងរាល់សប្តាហ៍'}, e14:{en:'Every 2 weeks',km:'រៀងរាល់ ២ សប្តាហ៍'}, e30:{en:'Every month',km:'រៀងរាល់ខែ'}, e90:{en:'Every 3 months',km:'រៀងរាល់ ៣ ខែ'}, e182:{en:'Every 6 months',km:'រៀងរាល់ ៦ ខែ'}, e365:{en:'Every year',km:'រៀងរាល់ឆ្នាំ'},
  tabDash:{en:'Dashboard',km:'ផ្ទាំងគ្រប់គ្រង'}, srBooking:{en:'SR Booking',km:'ការកក់ SR'}, chores:{en:'Morning chores',km:'កិច្ចការពេលព្រឹក'}, choresShort:{en:'Chores',km:'កិច្ចការ'},
  tonight:{en:'Tonight',km:'យប់នេះ'}, bedsFilled:{en:'Beds filled',km:'គ្រែមានមនុស្ស'}, bedsFree:{en:'Beds free',km:'គ្រែទំនេរ'}, arriving:{en:'Arriving',km:'មកដល់'}, leaving:{en:'Leaving',km:'ចាកចេញ'},
  ofCap:{en:'{n} of {cap} beds filled tonight · {free} free',km:'គ្រែ {n} ក្នុងចំណោម {cap} មានមនុស្សយប់នេះ · ទំនេរ {free}'},
  noRooms:{en:'No rooms set up in SR Booking yet.',km:'មិនទាន់មានបន្ទប់ក្នុងការកក់ SR ទេ។'},
  requests:{en:'Requests',km:'សំណើ'}, addEvent:{en:'Event',km:'កម្មវិធី'}, bedBoard:{en:'Bed board',km:'ផ្ទាំងគ្រែ'},
  thisYear:{en:'{y} so far',km:'{y} រហូតមកដល់ពេលនេះ'}, howBeds:{en:'Where the beds made come from',km:'គ្រែដែលបានរៀបចំ មកពីណា'},
  loading:{en:'Loading…',km:'កំពុងផ្ទុក…'}, failed:{en:'Couldn’t load this. Try again.',km:'មិនអាចផ្ទុកបានទេ។ សូមព្យាយាមម្តងទៀត។'}, retry:{en:'Try again',km:'ព្យាយាមម្តងទៀត'},
  saved:{en:'Saved',km:'បានរក្សាទុក'}, notSaved:{en:'Could not save',km:'មិនអាចរក្សាទុកបានទេ'}, readOnly:{en:'Read only — the team enters these.',km:'អានប៉ុណ្ណោះ — ក្រុមបញ្ចូលទាំងនេះ។'},
  askDel:{en:'Remove this?',km:'ដកចេញនេះ?'}, yearSoFar:{en:'{y} so far',km:'{y} រហូតមកដល់ពេលនេះ'}
};
var OPS_COMMON=[['Lights and switches','Every room',30],['Water filter changed','Kitchen',90],['Fire extinguishers','Every building',365],['Generator run','',30],['Water pump','',90],['Roof and gutters','',182]];
function op_(k, p){ var x=OPS_TX[k]; var s=x ? (LANG==='km' && x.km ? x.km : x.en) : k; if(p) Object.keys(p).forEach(function(n){ s=s.split('{'+n+'}').join(p[n]); }); return s; }
function opsKind_(sel){ return sel ? OPS_KEYS_C[sel.dept+'|'+sel.min] || '' : ''; }
/* for everyone (Dec 2026, Andrew: "no need to put it in beta"); a test browser keeps the old pages unless it sets gp-ops-test, as
   gpNoTyping_ does, so the tests written for them still test them */
function opsOn_(sel){ if(!opsKind_(sel)) return false; try { if(navigator.webdriver && lsGet('gp-ops-test')!=='1') return false; } catch(e){} return true; }
/* the tabs, fewest possible: the home, then the money last; Technical: Projects · Maintenance */
function opsTabs_(sel){
  var k=opsKind_(sel);
  if(k==='tech') return tcTabs_();   // Dashboard · Jobs · Schedule · Tools · the Scorecard (teams/77-tech.js)
  if(k==='kitchen') return [['opshome',t('Today')],['cumenu',cuh_('menuTab')],['kfin',t('Kitchen Finance')],['numbers',t('Scorecard')]];   // teams/83-cuhome.js
  /* Hospitality (Dec 2026, Andrew: "add a dashboard … not the today thing … have all the things … dashboard, our tools, our plan,
     finance at the end"): Dashboard · Our tools (SR Booking, the morning chores) · Our plan (the Scorecard, as it is) · Finance */
  var out=[['opsdash',op_('tabDash')]];
  if(canHospClient_()) out.push(['goHosp',op_('srBooking'),'id']);
  if(typeof schedMinistryHtml_==='function' && schedMinistryHtml_(sel.dept, sel.min)) out.push(['sched',op_('chores')]);
  out.push(['numbers',t('Scorecard')]);
  return out.concat(hfCanClient_() ? [['hfin',t('Finance')]] : []);
}
/* tabs that go after Our plan: Hospitality's Finance */
function opsEndTabs_(sel){ return opsOn_(sel) && opsKind_(sel)==='hosp' ? ['hfin'] : []; }
function opsSel_(){ return { dept:S.mmBrowseDept, min:S.mmBrowseMinistry }; }
function opsSt_(){ S.ops=S.ops||{}; var sel=opsSel_(), k=(S.me && S.me.campus)+'|'+sel.dept+'|'+sel.min; S.ops[k]=S.ops[k]||{ y:0, f:{} }; return S.ops[k]; }
function opsLoad_(force){
  var st=opsSt_(), sel=opsSel_();
  if(st.loading || (!force && (st.d || st.err))) return;
  st.loading=true; var tech=opsKind_(sel)==='tech', show=function(){ if(S.view==='ministry') render(); }, kept=function(){ if(st.d) return true; var k=tech && tcKept_(); if(k){ st.d=k; st.err=''; } return !!k; };
  run('opsGet',[S.auth.user,S.auth.pin,sel.dept,sel.min,st.y||0],function(d){ st.loading=false; if(d && d.ok){ st.d=d; st.err=''; if(!st.y) st.y=d.year; if(tech) tcKeep_(d); } else if(!st.d || !st.d.kept) st.err=(d && d.err)||'load'; show(); },
    function(){ st.loading=false; if(!kept()) st.err='load'; show(); });
  if(tech && !st.d) setTimeout(function(){ if(st.loading && !st.d && kept()) show(); }, 4000);   // a slow signal: the phone's copy meanwhile
}
function opsSave_(op, x, done, lost){
  var st=opsSt_(), sel=opsSel_();
  if(st.saving) return; if(lost && !gpOnline_()){ lost(); return; } st.saving=true;
  run('opsSave',[S.auth.user,S.auth.pin,sel.dept,sel.min,op,x,st.y||0],function(d){
    st.saving=false; if(lost && (!d || d.err==='busy')){ lost(); return; }
    if(d && d.ok){ st.d=d; if(done) done(d); render(); return; }
    showMsg(op_('notSaved')+(d && d.err && d.err!=='load' ? ' ('+d.err+')' : ''));
  }, function(){ st.saving=false; if(lost) lost(); else showMsg(op_('notSaved')); });
}
function opsN_(n){ return Math.round(+n||0).toLocaleString('en-US'); }
function opsDate_(iso){ if(!iso) return ''; try { return new Date(iso+'T00:00:00Z').toLocaleDateString(LANG==='km' ? 'km-KH' : 'en-GB', { day:'numeric', month:'short', timeZone:'UTC' }); } catch(e){ return iso; } }
function opsGate_(){
  var st=opsSt_(); opsLoad_();
  if(st.d) return '';
  if(st.err) return '<div class="card" id="opsErr"><p class="sub" style="margin:0 0 8px">⚠️ '+esc(op_('failed'))+'</p><button class="btn ghost" id="opsRetry">'+esc(op_('retry'))+'</button></div>';
  return '<div class="card"><p class="sub" style="margin:0">'+esc(op_('loading'))+'</p></div>';
}
function opsYears_(d){ var out=[], now=+String(d.today).slice(0,4); for(var y=now; y>=d.from; y--) out.push(y); return '<div class="srqChips opsYears">'+out.map(function(y){ return '<button class="srqChip'+(y===d.year?' on':'')+'" data-opsy="'+y+'">'+y+'</button>'; }).join('')+'</div>'; }
function opsTile_(id, ic, n, label, sub){ return '<div class="opsTile" data-opstile="'+id+'"><span class="opsIc" aria-hidden="true">'+ic+'</span><b>'+esc(n)+'</b><span class="opsLbl">'+esc(label)+'</span>'+(sub ? '<small>'+esc(sub)+'</small>' : '')+'</div>'; }
/* a one-line add: a name, a day, (people), Add */
function opsQuickAdd_(id, label, place, withPeople){
  var st=opsSt_(), f=st.f[id]||{};
  if(!f.open) return '<button class="btn ghost opsAddBtn" data-opsopen="'+id+'">'+esc(label)+'</button>';
  return '<div class="opsForm" id="opsForm_'+id+'"><input type="text" id="opsName_'+id+'" maxlength="120" placeholder="'+esc(place)+'" value="'+esc(f.name||'')+'">'+
    '<div class="dateRow"><input type="date" id="opsDate_'+id+'" value="'+esc(f.date||opsSt_().d.today)+'" max="'+esc(opsSt_().d.today)+'">'+
    (withPeople ? '<input type="number" inputmode="numeric" min="0" id="opsPeople_'+id+'" placeholder="'+esc(op_('evPeople'))+'" value="'+esc(f.people||'')+'">' : '')+'</div>'+
    '<div class="btnRow"><button class="btn" data-opsadd="'+id+'">'+esc(op_('add'))+'</button><button class="linkbtn" data-opsclose="'+id+'">'+esc(op_('cancel'))+'</button></div></div>';
}
function opsLogList_(list, kind, can){
  return '<div class="opsList">'+list.map(function(x){
    return '<div class="opsItem" data-ops'+kind+'="'+esc(x.id)+'"><div><b>'+esc(x.name)+'</b><small>'+esc(opsDate_(x.date))+(x.people ? ' · '+opsN_(x.people)+' '+esc(op_('evPeople').toLowerCase()) : '')+(x.byName ? ' · '+esc(String(x.byName).split(' ')[0]) : '')+'</small></div>'+
      (can && !x.fromMenu ? '<button class="linkbtn danger" data-opsdel="'+kind+'|'+esc(x.id)+'" aria-label="'+esc(op_('del'))+'">✕</button>' : '')+'</div>';
  }).join('')+'</div>';
}
/* ---------- the kitchen's and hospitality's Today ---------- */
function opsHomeHtml_(sel){
  var g=opsGate_(); if(g) return g;
  var st=opsSt_(), d=st.d, can=d.can.write, h='<div class="opsPage" id="opsPage" data-opskind="'+d.kind+'">'+opsYears_(d);
  if(d.kind==='kitchen'){   // the kitchen's year, folded at the foot of its Today (83-cuhome.js), which has the day and the cooking schedule
    var M=d.meals;
    h+='<div class="opsTiles">'+opsTile_('meals','🍲',opsN_(M.n),op_('meals'), M.off ? op_('holLeft',{n:M.off}) : '')+opsTile_('dishes','✨',opsN_(d.dishes.length),op_('dishes'))+'</div>';
    h+='<p class="hint">'+esc(op_('mealsHow'))+'</p>';
    var mons=Object.keys(M.byMonth).sort();
    if(mons.length) h+='<details class="opsMonths"><summary>'+esc(op_('byMonth'))+'</summary><div class="opsMonthRow">'+mons.map(function(m){ return '<span><b>'+opsN_(M.byMonth[m])+'</b><small>'+esc(mbMonthName_(m).slice(0,3))+'</small></span>'; }).join('')+'</div></details>';
    h+='<section class="opsSec" id="opsDishes"><h3>✨ '+esc(op_('dishes'))+'</h3>'+(can ? opsQuickAdd_('dish', op_('dishAdd'), op_('dishName'), false) : '')+
      (d.dishes.length ? opsLogList_(d.dishes, 'dish', can) : '<p class="hint">'+esc(op_('dishNone'))+'</p>')+'</section>';
  } else {
    var B=d.beds, BD=d.birthdays;
    h+='<div class="opsTiles">'+opsTile_('beds','🛏️',opsN_(B.total),op_('beds'))+opsTile_('birthdays','🎂',opsN_(BD.n),op_('birthdays'),op_('bdSplit',{s:BD.staff,t:BD.teams}))+opsTile_('events','🎉',opsN_(d.events.length),op_('events'))+'</div>';
    h+='<section class="opsSec" id="opsBeds"><h3>🛏️ '+esc(op_('beds'))+'</h3><ul class="opsBreak">'+
      '<li data-opsbeds="booked">'+esc(op_('bedsBooked',{n:opsN_(B.booked.n)}))+'</li>'+
      (B.teams.n ? '<li data-opsbeds="teams">'+esc(op_('bedsTeams',{n:opsN_(B.teams.n),c:B.teams.count}))+'</li>' : '')+
      (B.schools.n ? '<li data-opsbeds="schools">'+esc(op_('bedsSchools',{n:opsN_(B.schools.n)}))+' <small>('+esc(B.schools.list.map(function(x){ return x.min+' '+x.n; }).join(', '))+')</small></li>' : '')+
      (B.extra ? '<li data-opsbeds="extra">'+esc(op_('bedsExtra',{n:opsN_(B.extra)}))+(B.extraNote ? ' <small>'+esc(B.extraNote)+'</small>' : '')+'</li>' : '')+
      '</ul><p class="hint">'+esc(op_('bedsHow'))+'</p>';
    if(can){ var fx=st.f.extra||{};
      h+='<details class="opsMore" id="opsExtra"'+(fx.open?' open':'')+'><summary>'+esc(op_('bedsOther'))+'</summary><div class="opsForm"><div class="dateRow"><input type="number" inputmode="numeric" min="0" id="opsExtraN" value="'+esc(fx.n!=null ? fx.n : (B.extra||''))+'" placeholder="0">'+
        '<input type="text" id="opsExtraNote" maxlength="200" placeholder="'+esc(op_('bedsOtherNote'))+'" value="'+esc(fx.note!=null ? fx.note : (B.extraNote||''))+'"></div><button class="btn" id="opsExtraSave">'+esc(op_('save'))+'</button></div></details>';
    }
    h+='</section>';
    h+='<section class="opsSec" id="opsBdays"><h3>'+esc(op_('bdSoon'))+'</h3>'+(BD.soon.length ? '<div class="opsList">'+BD.soon.map(function(b){ return '<div class="opsItem" data-opsbday><div><b>'+esc(b.name)+'</b><small>'+esc(opsDate_(b.date))+(b.team ? ' · '+esc(b.team) : '')+'</small></div></div>'; }).join('')+'</div>' : '<p class="hint">'+esc(op_('bdNone'))+'</p>')+
      '<p class="hint">'+esc(op_('bdHow'))+'</p></section>';
    h+='<section class="opsSec" id="opsEvents"><h3>🎉 '+esc(op_('events'))+'</h3>'+(can ? opsQuickAdd_('event', op_('evAdd'), op_('evName'), true) : '')+
      (d.events.length ? opsLogList_(d.events, 'event', can) : '<p class="hint">'+esc(op_('evNone'))+'</p>')+'</section>';
    h+='<div class="btnRow opsGo">'+(canHospClient_() ? '<button class="btn ghost" id="goHosp">'+esc(op_('openHosp'))+'</button>' : '')+'</div>';
    if(typeof schedMinistryHtml_==='function') h+=schedMinistryHtml_(sel.dept, sel.min);
  }
  if(!can) h+='<p class="hint">'+esc(op_('readOnly'))+'</p>';
  return h+'</div>';
}
/* ---------- Technical: projects ---------- */
/* Technical's Projects (Dec 2026, Andrew: "polish it up … I don't really see how to add in projects … I don't know how to take the
   photo … very simple, very easy to use"): what the year looks like on top, one box to add a project (Enter adds), each project a
   card with 📷 Photo and ✓ Done side by side, and finishing in a sheet — how long (a tap), when (a tap), the photo, Finished. */
function addDaysISO_(iso, n){ var x=new Date(Date.parse(iso+'T00:00:00Z')+n*86400000); return x.toISOString().slice(0,10); }
function opsDaysTo_(a, b){ return Math.round((Date.parse(b+'T00:00:00Z')-Date.parse(a+'T00:00:00Z'))/86400000); }
function opsPhotoIn_(key, label, cls){ var id='opsPh_'+String(key).replace(/[^a-z0-9]/gi,'_');
  return '<label class="btn ghost opsCam'+(cls?' '+cls:'')+'" for="'+id+'">'+esc(label)+'</label><input type="file" id="'+id+'" data-opsphotoin="'+esc(key)+'" accept="image/*" capture="environment" hidden>'; }
function opsFinSheetHtml_(d, o){
  var st=opsSt_(), F=st.f.fin, x=o.x, hrs=String(F.hours||''), on=F.on||d.today, yest=addDaysISO_(d.today,-1);
  var chip=function(v){ return '<button type="button" class="opsChip'+(hrs===String(v)?' on':'')+'" data-opshrs="'+v+'">'+esc(op_('hShort',{h:v}))+'</button>'; };
  return '<div class="opsScrim" id="opsFinScrim"></div><div class="opsSheet" id="opsFinForm" role="dialog" aria-modal="true" aria-label="'+esc(op_('finishTitle'))+'">'+
    '<div class="opsSheetHead"><span aria-hidden="true">🎉</span><div><b>'+esc(op_('finishTitle'))+'</b><small>'+esc(x.title)+'</small></div><button class="linkbtn" id="opsFinX" aria-label="'+esc(op_('cancel'))+'">✕</button></div>'+
    '<div class="opsQ"><span class="opsQL">⏱ '+esc(op_('hours'))+'</span><div class="opsChips">'+[1,2,3,4,6,8].map(chip).join('')+
      '<input type="number" inputmode="decimal" min="0" step="0.5" id="opsFinHours" class="opsChipIn" placeholder="'+esc(op_('hOther'))+'" value="'+esc(hrs)+'" aria-label="'+esc(op_('hours'))+'"></div></div>'+
    '<div class="opsQ"><span class="opsQL">📅 '+esc(op_('doneOn'))+'</span><div class="opsChips">'+
      '<button type="button" class="opsChip'+(on===d.today?' on':'')+'" data-opson="'+d.today+'">'+esc(op_('today'))+'</button>'+
      '<button type="button" class="opsChip'+(on===yest?' on':'')+'" data-opson="'+yest+'">'+esc(op_('yesterday'))+'</button>'+
      '<input type="date" id="opsFinOn" class="opsChipIn" value="'+esc(on)+'" max="'+esc(d.today)+'" aria-label="'+esc(op_('doneOn'))+'"></div></div>'+
    '<div class="opsQ"><span class="opsQL">📷 '+esc(op_('photoQ'))+'</span>'+
      (F.photo ? '<div class="opsShot"><img alt="" src="data:image/jpeg;base64,'+F.photo+'"><span>✓ '+esc(op_('photoSaved'))+'</span></div>'+opsPhotoIn_('fin', op_('retake'))
        : (x.photo ? '<p class="hint" style="margin:0">✓ '+esc(op_('photoHave'))+'</p>' : '')+'<label class="opsCamBig" for="opsFinPhoto"><span aria-hidden="true">📷</span><b>'+esc(x.photo ? op_('photoAnother') : op_('photoTake'))+'</b><small>'+esc(op_('photoOpt'))+'</small></label>')+
      '<input type="file" id="opsFinPhoto" accept="image/*" capture="environment" hidden></div>'+
    '<button class="btn opsBig" id="opsFinSave">✓ '+esc(op_('markDone'))+'</button></div>';
}
/* a repair or a project — the app's guess (asked for by another ministry = a repair), changed with a tap; the Scorecard counts them apart */
function opsKindChip_(key, x, can){
  var txt=op_(x.kind==='repair' ? 'kRepair' : 'kProject');
  return can ? '<button type="button" class="opsKind'+(x.kind==='repair' ? ' rep' : '')+'" data-opskindset="'+esc(key)+'|'+(x.kind==='repair' ? 'project' : 'repair')+'" aria-label="'+esc(txt+' — '+op_('kFlip'))+'">'+esc(txt)+'</button>'
    : '<span class="opsKind'+(x.kind==='repair' ? ' rep' : '')+'">'+esc(txt)+'</span>';
}
function opsProjHtml_(){
  var g=opsGate_(); if(g) return g;
  var st=opsSt_(), d=st.d, can=d.can.write, lead=d.can.lead, thisYear=+String(d.today).slice(0,4), h='<div class="opsPage opsTech" id="opsPage" data-opskind="tech">';
  var open=d.projects.filter(function(p){ return p.status!=='done'; }).map(function(p){ return { k:'p', x:p }; })
    .concat(d.tasks.filter(function(t){ return !t.done; }).map(function(t){ return { k:'t', x:t }; }))
    .sort(function(a,b){ var A=a.x.due||'9999', B=b.x.due||'9999'; return A<B ? -1 : A>B ? 1 : 0; });
  var pct=d.goal ? Math.min(100, Math.round(d.done/d.goal*100)) : 0, gf=st.f.goal||{};
  /* the year at a glance */
  h+='<section class="opsTechHead" id="opsGoal">'+
    (d.year!==thisYear ? '<div class="opsYearNote">'+esc(op_('looking',{y:d.year}))+' <button class="linkbtn" data-opsy="'+thisYear+'">'+esc(op_('backYear'))+'</button></div>' : '')+
    '<b class="opsTHTitle">'+esc(d.goal ? op_('goal',{d:d.done,g:d.goal}) : op_('goalNone',{d:d.done}))+'</b>'+
    (d.goal ? '<div class="opsBar" role="progressbar" aria-valuenow="'+pct+'" aria-valuemin="0" aria-valuemax="100"><i style="width:'+pct+'%"></i></div>' : '')+
    '<div class="opsTHStats"><span>⏱ '+esc(op_('hoursAll',{h:opsN_(d.hours)}))+'</span><span>🔧 '+esc(op_('openN',{n:open.length}))+'</span>'+
      (d.done ? '<span id="opsSplit">'+esc(op_('split',{p:d.done-(d.repairs||0), r:d.repairs||0}))+'</span>' : '')+
      ((can || lead) && !gf.open ? '<button class="linkbtn" id="opsGoalEdit">🎯 '+esc(d.goal ? op_('goalChange') : op_('goalSetBtn'))+'</button>' : '')+'</div>'+
    ((can || lead) && gf.open ? '<div class="opsGoalSet"><label class="f" for="opsGoalIn">'+esc(op_('goalSet'))+'</label><input type="number" inputmode="numeric" min="0" id="opsGoalIn" value="'+esc(gf.n!=null ? gf.n : (d.goal||''))+'" placeholder="0">'+
      '<button class="btn" id="opsGoalSave">'+esc(op_('save'))+'</button><button class="linkbtn" id="opsGoalCancel">'+esc(op_('cancel'))+'</button></div>' : '')+'</section>';
  /* add a project: one box, always there */
  var f=st.f.proj||{};
  if(can || lead){
    h+='<section class="opsAddCard" id="opsForm_proj"><div class="opsQuick"><input type="text" id="opsProjTitle" maxlength="120" enterkeyhint="done" autocomplete="off" placeholder="'+esc(can ? op_('projTitle') : op_('projTitleLead'))+'" value="'+esc(f.title||'')+'" aria-label="'+esc(can ? op_('projAdd') : op_('projAddLead'))+'">'+
      '<button class="opsQuickBtn" id="opsProjSave" aria-label="'+esc(op_('add'))+'">＋</button></div>'+
      (f.more ? '<textarea id="opsProjNotes" maxlength="600" rows="2" placeholder="'+esc(op_('projNotes'))+'">'+esc(f.notes||'')+'</textarea>'+
        '<div class="opsDueRow"><label class="f" for="opsProjDue">'+esc(op_('projDue'))+'</label><input type="date" id="opsProjDue" value="'+esc(f.due||'')+'"></div>'
        : '<button class="linkbtn opsMore" id="opsProjMore">＋ '+esc(op_('projMore'))+'</button>')+'</section>';
  }
  /* to do */
  h+='<section class="opsSec" id="opsOpen"><h3>🔧 '+esc(op_('projOpen'))+' · '+open.length+'</h3>';
  if(!open.length) h+='<div class="opsEmpty"><span aria-hidden="true">🧰</span><p>'+esc(op_('projNone'))+'</p></div>';
  open.forEach(function(o){
    var x=o.x, key=o.k+':'+x.id, ed=o.k==='p' && st.f.edit && st.f.edit.id===x.id;
    var tag=o.k==='t' ? (x.request ? op_('request',{who:x.from||'?'}) : op_('fromTask')) : x.from==='lead' ? op_('fromLead') : x.from==='task' ? op_('fromTask') : '';
    var late=x.due && x.due<d.today, soon=x.due && !late && opsDaysTo_(d.today, x.due)<=3;
    if(ed){ var E=st.f.edit;
      h+='<div class="opsProj editing" data-opsproj="'+esc(key)+'"><input type="text" id="opsEditTitle" maxlength="120" value="'+esc(E.title)+'" aria-label="'+esc(op_('projTitle'))+'">'+
        '<textarea id="opsEditNotes" maxlength="600" rows="2" placeholder="'+esc(op_('projNotes'))+'">'+esc(E.notes||'')+'</textarea>'+
        '<div class="opsDueRow"><label class="f" for="opsEditDue">'+esc(op_('projDue'))+'</label><input type="date" id="opsEditDue" value="'+esc(E.due||'')+'"></div>'+
        '<div class="btnRow"><button class="btn" id="opsEditSave">'+esc(op_('save'))+'</button><button class="linkbtn" id="opsEditCancel">'+esc(op_('cancel'))+'</button><button class="linkbtn danger" data-opsdel="proj|'+esc(x.id)+'">'+esc(op_('del'))+'</button></div></div>';
      return;
    }
    h+='<div class="opsProj'+(late?' late':'')+'" data-opsproj="'+esc(key)+'"><div class="opsProjHead"><div><b>'+esc(x.title)+'</b>'+
      '<small>'+[tag, x.due ? (late ? '⚠️ '+op_('overdue',{d:opsDate_(x.due)}) : op_('due',{d:opsDate_(x.due)})) : ''].filter(Boolean).map(esc).join(' · ')+(x.photo ? ' · 📷' : '')+'</small>'+opsKindChip_(key, x, can)+
      (x.notes ? '<p class="opsNote">'+esc(x.notes)+'</p>' : '')+(x.askPhoto ? taskPhotoBtn_(x.id) : '')+'</div>'+
      (o.k==='p' && can ? '<button class="linkbtn opsEdit" data-opsedit="'+esc(x.id)+'" aria-label="'+esc(op_('edit'))+'">✏️</button>' : '')+'</div>'+
      (st.f.ph && st.f.ph.id===x.id && st.f.ph.data ? '<img class="opsPhotoImg" alt="" src="data:image/jpeg;base64,'+st.f.ph.data+'">' : '')+
      (can ? '<div class="opsProjBtns">'+(x.photo ? '<button class="btn ghost opsCam" data-opsphoto="'+esc(x.id)+'">'+esc(st.f.ph && st.f.ph.id===x.id ? op_('photoHide') : op_('photoSee'))+'</button>' : opsPhotoIn_(key, op_('photoBtn')))+
        '<button class="btn opsFin" data-opsfin="'+esc(key)+'">'+esc(op_('finish'))+'</button></div>' : '')+'</div>';
  });
  h+='</section>';
  /* finished */
  var done=d.projects.filter(function(p){ return p.status==='done'; }).map(function(p){ return { k:'p', x:p }; })
    .concat(d.tasks.filter(function(t){ return t.done; }).map(function(t){ return { k:'t', x:t }; }))
    .sort(function(a,b){ return (a.x.doneOn||'')<(b.x.doneOn||'') ? 1 : -1; });
  if(done.length){
    h+='<section class="opsSec" id="opsDone"><h3>✅ '+esc(d.year===thisYear ? op_('projDone') : op_('projDoneIn',{y:d.year}))+' · '+done.length+'</h3><div class="opsList">';
    done.forEach(function(o){ var x=o.x, show=st.f.ph && st.f.ph.id===x.id && st.f.ph.data;
      h+='<div class="opsItem opsDoneItem" data-opsdone="'+esc(x.id)+'"><span class="opsTick" aria-hidden="true">✓</span><div><b>'+esc(x.title)+'</b><small>'+esc(opsDate_(x.doneOn))+(x.hours ? ' · '+esc(op_('hShort',{h:x.hours})) : '')+(x.doneByName ? ' · '+esc(String(x.doneByName).split(' ')[0]) : '')+'</small>'+opsKindChip_(o.k+':'+x.id, x, can)+
        '<div class="opsDoneBtns">'+(x.photo ? '<button class="linkbtn" data-opsphoto="'+esc(x.id)+'">'+esc(show ? op_('photoHide') : op_('photoSee'))+'</button>' : (o.k==='p' && can ? opsPhotoIn_('p:'+x.id, op_('photoAdd'), 'opsCamLink') : ''))+
        (o.k==='p' && can ? '<button class="linkbtn" data-opsreopen="'+esc(x.id)+'">'+esc(op_('reopen'))+'</button>' : '')+'</div>'+
        (show ? '<img class="opsPhotoImg" alt="" src="data:image/jpeg;base64,'+st.f.ph.data+'">' : '')+'</div></div>';
    });
    h+='</div></section>';
  }
  if(!can && !lead) h+='<p class="hint">'+esc(op_('readOnly'))+'</p>';
  h+='<div class="opsYearsFoot"><span>'+esc(op_('earlier'))+'</span>'+opsYears_(d)+'</div>';
  var fo=st.f.fin && open.filter(function(o){ return o.k+':'+o.x.id===st.f.fin.key; })[0];
  if(fo && can) h+=opsFinSheetHtml_(d, fo);
  return h+'</div>';
}
/* ---------- Technical: maintenance ---------- */
function opsMaintHtml_(){
  var g=opsGate_(); if(g) return g;
  var st=opsSt_(), d=st.d, can=d.can.write, h='<div class="opsPage opsTech" id="opsPage" data-opskind="maint">';
  var late=d.maint.filter(function(m){ return m.late; }), next=d.maint.filter(function(m){ return !m.late; });
  h+='<section class="opsTechHead"><b class="opsTHTitle" id="opsChecks">🧰 '+esc(d.checks===1 ? op_('checksYear1') : op_('checksYear',{n:d.checks}))+'</b>'+
    '<div class="opsTHStats"><span>⏰ '+esc(op_('dueN',{n:late.length}))+'</span><span>📅 '+esc(op_('nextN',{n:next.length}))+'</span></div><small class="opsTHHow">'+esc(op_('maintHow'))+'</small></section>';
  var row=function(m){
    var when=m.late ? (m.last ? op_('lateBy',{n:Math.max(0, opsDaysTo_(m.due, d.today))}) : op_('never')) : op_('inDays',{n:opsDaysTo_(d.today, m.due)});
    return '<div class="opsItem opsMaint'+(m.late?' late':'')+'" data-opsmaint="'+esc(m.id)+'"><div><b>'+esc(m.name)+'</b><small>'+[m.area, op_('e'+m.every), m.last ? op_('lastDone',{d:opsDate_(m.last),who:String(m.lastBy||'').split(' ')[0]}) : ''].filter(Boolean).map(esc).join(' · ')+'</small>'+
      '<span class="opsPill'+(m.late?' late':'')+'">'+esc(when)+'</span></div>'+
      (can ? '<div class="opsMaintBtns"><button class="btn'+(m.late?'':' ghost')+'" data-opscheck="'+esc(m.id)+'">'+esc(op_('checked'))+'</button><button class="linkbtn danger" data-opsdel="maint|'+esc(m.id)+'" aria-label="'+esc(op_('del'))+'">✕</button></div>' : '')+'</div>'; };
  if(late.length) h+='<section class="opsSec" id="opsLate"><h3>⏰ '+esc(op_('maintDue'))+' · '+late.length+'</h3><div class="opsList">'+late.map(row).join('')+'</div></section>';
  if(next.length) h+='<section class="opsSec" id="opsNext"><h3>📅 '+esc(op_('maintNext'))+'</h3><div class="opsList">'+next.map(row).join('')+'</div></section>';
  if(!d.maint.length) h+='<div class="opsEmpty"><span aria-hidden="true">🧰</span><p>'+esc(op_('maintNone'))+'</p></div>';
  if(can){
    var f=st.f.maint||{}, every=+f.every||30, have={}; d.maint.forEach(function(m){ have[String(m.name).toLowerCase()]=1; });
    var sug=OPS_COMMON.map(function(c, i){ return { c:c, i:i }; }).filter(function(o){ return !have[o.c[0].toLowerCase()]; });
    h+='<section class="opsAddCard" id="opsForm_maint"><h3>＋ '+esc(op_('maintAddT'))+'</h3><div class="opsQuick"><input type="text" id="opsMaintName" maxlength="120" enterkeyhint="done" autocomplete="off" placeholder="'+esc(op_('maintName'))+'" value="'+esc(f.name||'')+'" aria-label="'+esc(op_('maintName'))+'">'+
      '<button class="opsQuickBtn" id="opsMaintSave" aria-label="'+esc(op_('add'))+'">＋</button></div>'+
      '<input type="text" id="opsMaintArea" maxlength="120" placeholder="'+esc(op_('maintArea'))+'" value="'+esc(f.area||'')+'">'+
      '<div class="opsQ"><span class="opsQL">'+esc(op_('maintEvery'))+'</span><div class="opsChips">'+[7,14,30,90,182,365].map(function(n){ return '<button type="button" class="opsChip'+(every===n?' on':'')+'" data-opsevery="'+n+'">'+esc(op_('e'+n))+'</button>'; }).join('')+'</div>'+
      '<input type="hidden" id="opsMaintEvery" value="'+every+'"></div>'+
      (sug.length ? '<div class="opsQ"><span class="opsQL">✨ '+esc(op_('maintSug'))+'</span><div class="opsChips">'+sug.map(function(o){ return '<button type="button" class="opsChip sug" data-opssug="'+o.i+'">＋ '+esc(o.c[0])+'</button>'; }).join('')+'</div>'+
        (sug.length>1 ? '<button class="btn ghost" id="opsMaintCommon">'+esc(d.maint.length ? op_('maintAddAll',{n:sug.length}) : op_('maintCommon'))+'</button>' : '')+'</div>' : '')+'</section>';
  }
  if(!can) h+='<p class="hint">'+esc(op_('readOnly'))+'</p>';
  return h+'</div>';
}
/* ---------- Hospitality's Dashboard: everything in one place, like My Home ---------- */
function opsHospLoad_(){
  if(!canHospClient_() || S.hosp || S.hospLoading || S.hospError) return;
  S.hospLoading=true;
  run('getHospitality',[S.auth.user,S.auth.pin],function(d){ S.hospLoading=false; if(d && d.ok){ S.hosp=d; S.hospNews=(d.changes||[]).slice(0,10); } else S.hospError=hospErr_(d); if(S.view==='ministry') render(); },
    function(e){ S.hospLoading=false; S.hospError=(e && e.message) || t('Connection problem — try again.'); if(S.view==='ministry') render(); });
}
function opsHospDashHtml_(sel){
  opsHospLoad_();
  var st=opsSt_(); opsLoad_();
  var H=S.hosp, d=st.d, today=todayStr(), can=d ? d.can.write : canLogForClient_(sel.dept, sel.min);
  var cap=0, held=0, arr=0, lv=0, waiting=0;
  if(H && H.rooms){
    cap=hospCap_(H); held=hospDaily_(H.bookings, today, hospAdd_(today, 1))[0] || 0;
    H.bookings.forEach(function(k){ if(k.from===today) arr+=Number(k.count)||0; if(!k.permanent && k.to===today) lv+=Number(k.count)||0; });
    waiting=hospOpenReqs_(H).length+hospGoneReqs_(H).length;
  }
  var free=Math.max(0, cap-held), w=function(id, inner, label, attrs){ return '<button class="heroW" data-opsw="'+id+'" '+(attrs||'')+' aria-label="'+esc(label)+'">'+inner+'<span class="heroWLabel">'+esc(label)+'</span></button>'; };
  var num=function(n, ic){ return '<span class="heroWRing heroWIcon opsWNum" aria-hidden="true">'+esc(String(n))+'<small>'+ic+'</small></span>'; };
  var h='<div class="opsPage opsDash" id="opsPage" data-opskind="hospdash">';
  /* the card: tonight, then the buttons used every day */
  h+='<div class="hero opsHero" id="opsHero"><div class="opsHeroHead"><b>🛏 '+esc(op_('tonight'))+'</b><span>'+esc(opsDate_(today))+'</span></div>';
  if(!H) h+='<p class="opsHeroNote">'+esc(S.hospError ? S.hospError : op_('loading'))+'</p>';
  else if(!cap) h+='<p class="opsHeroNote">'+esc(op_('noRooms'))+'</p>';
  else h+='<div class="heroWidgets opsWidgets" id="opsWidgets">'+
    w('filled', dashRing_(held/cap*100, held+'/'+cap, op_('bedsFilled')), op_('bedsFilled'), 'data-opsgo="cal"')+
    w('free', dashRing_(free/cap*100, String(free), op_('bedsFree')), op_('bedsFree'), 'data-opsgo="cal"')+
    w('arr', num(arr, '🛬'), op_('arriving'), 'data-opsgo="book"')+
    w('lv', num(lv, '🛫'), op_('leaving'), 'data-opsgo="book"')+'</div>'+
    '<p class="opsHeroNote" id="opsTonight">'+esc(op_('ofCap',{n:held, cap:cap, free:free}))+'</p>';
  var qa=function(id, ic, label, attrs, badge){ return '<div class="qaItem"><button class="qaBtn" data-opsqa="'+id+'" '+(attrs||'')+' aria-label="'+esc(label)+'"><span class="qaIc">'+ic+(badge ? '<span class="gtBadge heroWBadge">'+badge+'</span>' : '')+'</span><span class="qaLabel">'+esc(label)+'</span></button></div>'; };
  h+='<div class="qaBar opsQa" id="opsQa">'+
    (canHospClient_() ? qa('booking', '🏨', op_('srBooking'), 'id="goHosp"') + qa('req', '👥', op_('requests'), 'data-opsgo="req"', waiting) + qa('board', '🛏️', op_('bedBoard'), 'data-opsgo="cal"') : '')+
    (typeof schedMinistryHtml_==='function' && schedMinistryHtml_(sel.dept, sel.min) ? qa('chores', '🧹', op_('choresShort'), 'data-opsgo="chores"') : '')+
    (can ? qa('event', '🎉', op_('addEvent'), 'data-opsopen="event"') : '')+'</div>';
  /* the year at the foot of the card */
  if(d && d.beds){
    h+='<div class="opsHeroStats" id="opsYearStats"><span class="opsHeroYear">'+esc(op_('thisYear',{y:d.year}))+'</span>'+
      '<span data-opstile="beds"><b>'+opsN_(d.beds.total)+'</b> '+esc(op_('beds'))+'</span>'+
      '<span data-opstile="birthdays"><b>'+opsN_(d.birthdays.n)+'</b> '+esc(op_('birthdays'))+'</span>'+
      '<span data-opstile="events"><b>'+opsN_(d.events.length)+'</b> '+esc(op_('events'))+'</span></div>';
  }
  h+='</div>';
  /* what needs doing and who comes and goes — SR Booking's own (the same counts) */
  if(H && H.rooms) h+='<div class="opsAttn" id="opsAttn">'+hospAttnHtml_(H, { noChanges:true, noBdays:true })+'</div>';
  if(d && d.beds){
    var B=d.beds, BD=d.birthdays;
    if(can && (st.f.event||{}).open) h+='<section class="opsSec" id="opsEvents"><h3>🎉 '+esc(op_('events'))+'</h3>'+opsQuickAdd_('event', op_('evAdd'), op_('evName'), true)+(d.events.length ? opsLogList_(d.events.slice(0,5), 'event', can) : '')+'</section>';
    h+='<section class="opsSec card slim" id="opsBdays"><b>'+esc(op_('bdSoon'))+'</b>'+(BD.soon.length ? '<div class="opsList">'+BD.soon.map(function(b){ return '<div class="opsItem" data-opsbday><div><b>'+esc(b.name)+'</b><small>'+esc(opsDate_(b.date))+(b.team ? ' · '+esc(b.team) : '')+'</small></div></div>'; }).join('')+'</div>' : '<p class="hint">'+esc(op_('bdNone'))+'</p>')+'</section>';
    h+='<details class="opsMore card slim" id="opsBeds"><summary>'+esc(op_('howBeds'))+' · '+opsN_(B.total)+'</summary><ul class="opsBreak">'+
      '<li data-opsbeds="booked">'+esc(op_('bedsBooked',{n:opsN_(B.booked.n)}))+'</li>'+
      (B.teams.n ? '<li data-opsbeds="teams">'+esc(op_('bedsTeams',{n:opsN_(B.teams.n),c:B.teams.count}))+'</li>' : '')+
      (B.schools.n ? '<li data-opsbeds="schools">'+esc(op_('bedsSchools',{n:opsN_(B.schools.n)}))+'</li>' : '')+
      (B.extra ? '<li data-opsbeds="extra">'+esc(op_('bedsExtra',{n:opsN_(B.extra)}))+'</li>' : '')+'</ul><p class="hint">'+esc(op_('bedsHow'))+'</p>';
    if(can){ var fx=st.f.extra||{};
      h+='<div class="opsForm" id="opsExtra"><b>'+esc(op_('bedsOther'))+'</b><div class="dateRow"><input type="number" inputmode="numeric" min="0" id="opsExtraN" value="'+esc(fx.n!=null ? fx.n : (B.extra||''))+'" placeholder="0">'+
        '<input type="text" id="opsExtraNote" maxlength="200" placeholder="'+esc(op_('bedsOtherNote'))+'" value="'+esc(fx.note!=null ? fx.note : (B.extraNote||''))+'"></div><button class="btn" id="opsExtraSave">'+esc(op_('save'))+'</button></div>';
    }
    h+='</details>';
    if(d.events.length && !(st.f.event||{}).open) h+='<details class="opsMore card slim" id="opsEventsDone"><summary>🎉 '+esc(op_('events'))+' · '+d.events.length+'</summary>'+opsLogList_(d.events, 'event', can)+'</details>';
    h+=opsYears_(d);
  } else h+=opsGate_();
  return h+'</div>';
}
function bindOpsDash_(){
  var root=document.getElementById('opsHero'); if(!root) return;
  var page=document.getElementById('opsPage');
  page.querySelectorAll('[data-opsgo]').forEach(function(b){ b.onclick=function(){ gpTap();
    var g=b.getAttribute('data-opsgo');
    if(g==='chores'){ var k=document.getElementById('goSchedEdit'); if(k){ k.click(); return; } schedOpen_('chores', true, 'ministry'); return; }
    S.view='hosp'; S.hospTab=g; S.hospForm=null; render(); window.scrollTo(0,0); }; });
  /* the rows SR Booking draws open it where the job is done */
  page.querySelectorAll('#opsAttn [data-hosptab]').forEach(function(b){ b.onclick=function(){ gpTap(); S.view='hosp'; S.hospTab=b.getAttribute('data-hosptab'); if(b.getAttribute('data-hospnight')){ S.hospCalMode='board'; S.hospBoardDay=b.getAttribute('data-hospnight'); S.hospMove=null; } render(); window.scrollTo(0,0); }; });
  page.querySelectorAll('#opsAttn [data-hospedit]').forEach(function(b){ b.onclick=function(){
    var k=(S.hosp && S.hosp.bookings || []).filter(function(x){ return x.id===b.getAttribute('data-hospedit'); })[0]; if(!k) return;
    gpTap(); S.view='hosp'; S.hospTab='book'; S.hospForm=JSON.parse(JSON.stringify(k)); S.hospBedPick=null; render(); window.scrollTo(0,0); }; });
  if(typeof bindHospBdays_==='function') bindHospBdays_();
}
function opsShrink_(file, cb){ if(typeof huntShrink_==='function') return huntShrink_(file, cb); cb(''); }
function bindOps_(){
  bindOpsDash_();
  var root=document.getElementById('opsPage'), err=document.getElementById('opsRetry');
  if(err) err.onclick=function(){ var st=opsSt_(); st.err=''; opsLoad_(true); render(); };
  if(!root) return;
  var st=opsSt_(), d=st.d || { today:todayStr(), year:new Date().getFullYear(), tasks:[] }, val=function(id){ var el=document.getElementById(id); return el ? el.value : ''; };
  var keep=function(key, map){ st.f[key]=st.f[key]||{}; Object.keys(map).forEach(function(k){ var el=document.getElementById(map[k]); if(el) el.oninput=function(){ st.f[key][k]=el.value; }; }); };
  root.querySelectorAll('[data-opsy]').forEach(function(b){ b.onclick=function(){ st.y=+b.getAttribute('data-opsy'); st.d=null; st.f={}; opsLoad_(true); render(); }; });
  root.querySelectorAll('[data-opsopen]').forEach(function(b){ b.onclick=function(){ var k=b.getAttribute('data-opsopen'); st.f[k]=Object.assign(st.f[k]||{}, { open:true }); render(); setTimeout(function(){ var i=document.querySelector('#opsForm_'+k+' input'); if(i) i.focus(); }, 30); }; });
  root.querySelectorAll('[data-opsclose]').forEach(function(b){ b.onclick=function(){ st.f[b.getAttribute('data-opsclose')]={}; render(); }; });
  ['dish','event'].forEach(function(k){ keep(k, { name:'opsName_'+k, date:'opsDate_'+k, people:'opsPeople_'+k }); });
  root.querySelectorAll('[data-opsadd]').forEach(function(b){ b.onclick=function(){
    var k=b.getAttribute('data-opsadd'), name=val('opsName_'+k).trim(); if(!name){ var i=document.getElementById('opsName_'+k); if(i) i.focus(); return; }
    opsSave_(k, { name:name, date:val('opsDate_'+k), people:val('opsPeople_'+k) }, function(){ st.f[k]={}; showMsg(op_('saved')); if(typeof gpConfetti==='function') gpConfetti(); });
  }; });
  root.querySelectorAll('[data-opsdel]').forEach(function(b){ b.onclick=function(){
    if(!gpAsk_(op_('askDel'))) return;
    var p=b.getAttribute('data-opsdel').split('|'), op={ dish:'dishDel', event:'eventDel', proj:'projectDel', maint:'maintDel' }[p[0]];
    opsSave_(op, { id:p[1] }, function(){ st.f.fin=null; });
  }; });
  var ex=document.getElementById('opsExtraSave'); if(ex){ keep('extra', { n:'opsExtraN', note:'opsExtraNote' });
    var det=document.getElementById('opsExtra'); if(det) det.ontoggle=function(){ st.f.extra=Object.assign(st.f.extra||{}, { open:det.open }); };
    ex.onclick=function(){ opsSave_('bedsExtra', { year:st.y||d.year, n:val('opsExtraN'), note:val('opsExtraNote') }, function(){ st.f.extra={}; showMsg(op_('saved')); }); }; }
  /* Technical */
  var byId=function(id){ return document.getElementById(id); };
  var findOpen=function(key){ var k=key.split(':'), id=k.slice(1).join(':');
    return k[0]==='t' ? { k:'t', x:(d.tasks||[]).filter(function(t){ return t.id===id; })[0] } : { k:'p', x:(d.projects||[]).filter(function(p){ return p.id===id; })[0] }; };
  var ge=byId('opsGoalEdit'); if(ge) ge.onclick=function(){ st.f.goal={ open:true }; render(); setTimeout(function(){ var i=byId('opsGoalIn'); if(i){ i.focus(); i.select(); } }, 30); };
  var gc=byId('opsGoalCancel'); if(gc) gc.onclick=function(){ st.f.goal={}; render(); };
  keep('goal', { n:'opsGoalIn' });
  var gs=byId('opsGoalSave'); if(gs) gs.onclick=function(){ opsSave_('goal', { year:st.y||d.year, n:val('opsGoalIn') }, function(){ st.f.goal={}; showMsg(op_('saved')); }); };
  var gi=byId('opsGoalIn'); if(gi) gi.onkeydown=function(e){ if(e.key==='Enter'){ e.preventDefault(); gs.click(); } };
  keep('proj', { title:'opsProjTitle', notes:'opsProjNotes', due:'opsProjDue' });
  var pm=byId('opsProjMore'); if(pm) pm.onclick=function(){ st.f.proj=Object.assign(st.f.proj||{}, { more:true, title:val('opsProjTitle') }); render(); setTimeout(function(){ var n=byId('opsProjNotes'); if(n) n.focus(); }, 30); };
  var ps=byId('opsProjSave'), addProj=function(){
    var title=val('opsProjTitle').trim(); if(!title){ var ti=byId('opsProjTitle'); if(ti) ti.focus(); return; }
    opsSave_('project', { title:title, notes:val('opsProjNotes'), due:val('opsProjDue') }, function(){ st.f.proj={}; showMsg(op_('added')); if(typeof gpTap==='function') gpTap(); setTimeout(function(){ var ti=byId('opsProjTitle'); if(ti) ti.focus(); }, 40); });
  };
  if(ps) ps.onclick=addProj;
  var pt=byId('opsProjTitle'); if(pt) pt.onkeydown=function(e){ if(e.key==='Enter'){ e.preventDefault(); addProj(); } };
  root.querySelectorAll('[data-opskindset]').forEach(function(b){ b.onclick=function(){ var p=b.getAttribute('data-opskindset').split('|'), x={ kind:p[1] }; x[p[0].charAt(0)==='t' ? 'taskId' : 'id']=p[0].slice(2);
    opsSave_('kind', x, function(){}); }; });
  /* change a project */
  root.querySelectorAll('[data-opsedit]').forEach(function(b){ b.onclick=function(){ var p=(d.projects||[]).filter(function(x){ return x.id===b.getAttribute('data-opsedit'); })[0]; if(!p) return;
    st.f.edit={ id:p.id, title:p.title, notes:p.notes||'', due:p.due||'' }; render(); setTimeout(function(){ var i=byId('opsEditTitle'); if(i) i.focus(); }, 30); }; });
  if(st.f.edit){ keep('edit', { title:'opsEditTitle', notes:'opsEditNotes', due:'opsEditDue' });
    var ec=byId('opsEditCancel'); if(ec) ec.onclick=function(){ st.f.edit=null; render(); };
    var es=byId('opsEditSave'); if(es) es.onclick=function(){ var title=val('opsEditTitle').trim(); if(!title){ byId('opsEditTitle').focus(); return; }
      opsSave_('project', { id:st.f.edit.id, title:title, notes:val('opsEditNotes'), due:val('opsEditDue') }, function(){ st.f.edit=null; showMsg(op_('saved')); }); }; }
  /* a photo on its own: before it's finished, or a finished one that has none */
  root.querySelectorAll('[data-opsphotoin]').forEach(function(inp){ inp.onchange=function(){
    var file=inp.files && inp.files[0], key=inp.getAttribute('data-opsphotoin'); if(!file) return;
    opsShrink_(file, function(b64){
      if(!b64){ showMsg(op_('photoBad')); return; }
      if(key==='fin'){ if(st.f.fin){ st.f.fin.photo=b64; render(); } return; }
      var o=findOpen(key), x={ photo:b64 }; if(!o.x) return;
      if(o.k==='t'){ x.taskId=o.x.id; x.title=o.x.title; x.due=o.x.due||''; } else x.id=o.x.id;
      opsSave_('projectPhoto', x, function(){ showMsg('📷 '+op_('photoUp')); });
    });
  }; });
  /* finishing: the sheet */
  root.querySelectorAll('[data-opsfin]').forEach(function(b){ b.onclick=function(){ st.f.fin={ key:b.getAttribute('data-opsfin'), on:d.today }; render(); }; });
  if(st.f.fin){
    keep('fin', { hours:'opsFinHours', on:'opsFinOn' });
    var close=function(){ st.f.fin=null; render(); };
    ['opsFinX','opsFinScrim'].forEach(function(id){ var el=byId(id); if(el) el.onclick=close; });
    root.querySelectorAll('[data-opshrs]').forEach(function(b){ b.onclick=function(){ var v=b.getAttribute('data-opshrs'); st.f.fin.hours=st.f.fin.hours===v ? '' : v; render(); }; });
    root.querySelectorAll('[data-opson]').forEach(function(b){ b.onclick=function(){ st.f.fin.on=b.getAttribute('data-opson'); render(); }; });
    var fp=byId('opsFinPhoto'); if(fp) fp.onchange=function(){ var file=fp.files && fp.files[0]; if(!file) return; opsShrink_(file, function(b64){ if(b64){ st.f.fin.photo=b64; render(); } else showMsg(op_('photoBad')); }); };
    var fs=byId('opsFinSave'); if(fs) fs.onclick=function(){
      var F=st.f.fin, o=findOpen(F.key), x={ hours:val('opsFinHours'), doneOn:val('opsFinOn')||F.on||d.today, photo:F.photo||'' }; if(!o.x) return close();
      if(o.k==='t'){ x.taskId=o.x.id; x.title=o.x.title; } else x.id=o.x.id;
      fs.disabled=true;
      opsSave_(o.k==='t' ? 'taskDone' : 'projectDone', x, function(){ st.f.fin=null; showMsg(op_('saved')); if(typeof gpConfetti==='function') gpConfetti(); });
      setTimeout(function(){ if(fs.isConnected) fs.disabled=false; }, 4000);
    };
    if(!S._opsEsc){ S._opsEsc=1; document.addEventListener('keydown', function(e){ var s2=S.ops && opsSt_(); if(e.key==='Escape' && s2 && s2.f && s2.f.fin && document.getElementById('opsFinForm')){ s2.f.fin=null; render(); } }); }
  }
  root.querySelectorAll('[data-opsreopen]').forEach(function(b){ b.onclick=function(){ opsSave_('projectOpen', { id:b.getAttribute('data-opsreopen') }); }; });
  root.querySelectorAll('[data-opsphoto]').forEach(function(b){ b.onclick=function(){
    var id=b.getAttribute('data-opsphoto'), sel=opsSel_();
    if(st.f.ph && st.f.ph.id===id){ st.f.ph=null; render(); return; }
    b.disabled=true;
    run('opsPhoto',[S.auth.user,S.auth.pin,sel.dept,sel.min,id],function(r){ if(r && r.ok){ st.f.ph={ id:id, data:r.data }; render(); } else b.disabled=false; }, function(){ b.disabled=false; });
  }; });
  /* maintenance */
  root.querySelectorAll('[data-opscheck]').forEach(function(b){ b.onclick=function(){ b.disabled=true; opsSave_('maintCheck', { id:b.getAttribute('data-opscheck'), date:d.today }, function(){ showMsg(op_('saved')); if(typeof gpTap==='function') gpTap(); }); }; });
  keep('maint', { name:'opsMaintName', area:'opsMaintArea' });
  root.querySelectorAll('[data-opsevery]').forEach(function(b){ b.onclick=function(){ st.f.maint=Object.assign(st.f.maint||{}, { every:b.getAttribute('data-opsevery'), name:val('opsMaintName'), area:val('opsMaintArea') }); render(); }; });
  var ms=byId('opsMaintSave'), addMaint=function(){
    var name=val('opsMaintName').trim(); if(!name){ byId('opsMaintName').focus(); return; }
    opsSave_('maint', { name:name, area:val('opsMaintArea'), every:val('opsMaintEvery') }, function(){ st.f.maint={ every:(st.f.maint||{}).every }; showMsg(op_('saved')); });
  };
  if(ms) ms.onclick=addMaint;
  var mn=byId('opsMaintName'); if(mn) mn.onkeydown=function(e){ if(e.key==='Enter'){ e.preventDefault(); addMaint(); } };
  root.querySelectorAll('[data-opssug]').forEach(function(b){ b.onclick=function(){ var c=OPS_COMMON[+b.getAttribute('data-opssug')]; if(!c) return; b.disabled=true;
    opsSave_('maint', { name:c[0], area:c[1], every:c[2] }, function(){ showMsg(op_('saved')); }); }; });
  var mc=byId('opsMaintCommon'); if(mc) mc.onclick=function(){
    mc.disabled=true; var have={}; (d.maint||[]).forEach(function(m){ have[String(m.name).toLowerCase()]=1; });
    var list=OPS_COMMON.filter(function(c){ return !have[c[0].toLowerCase()]; }), i=0, sel=opsSel_();
    var next=function(){ if(i>=list.length){ opsLoad_(true); return; } var c=list[i++];
      run('opsSave',[S.auth.user,S.auth.pin,sel.dept,sel.min,'maint',{ name:c[0], area:c[1], every:c[2] },st.y||0],function(r){ if(r && r.ok) st.d=r; next(); }, next); };
    next();
  };
}
