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
  today:{en:'Today',km:'ថ្ងៃនេះ'}, todayMeals:{en:'Today: {m}',km:'ថ្ងៃនេះ៖ {m}'}, noMeals:{en:'No cooking today',km:'ថ្ងៃនេះមិនចម្អិនទេ'}, holToday:{en:'No cooking today — {h}',km:'ថ្ងៃនេះមិនចម្អិនទេ — {h}'},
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
  projAdd:{en:'＋ New project',km:'＋ គម្រោងថ្មី'}, projTitle:{en:'What is the project?',km:'តើគម្រោងអ្វី?'}, projNotes:{en:'Details (optional)',km:'ព័ត៌មានលម្អិត (មិនចាំបាច់)'}, projDue:{en:'Finish by (optional)',km:'បញ្ចប់មុន (មិនចាំបាច់)'},
  projAddLead:{en:'＋ A project for Technical',km:'＋ គម្រោងសម្រាប់ផ្នែកបច្ចេកទេស'},
  projOpen:{en:'To do',km:'ត្រូវធ្វើ'}, projDone:{en:'Finished this year',km:'បានបញ្ចប់ឆ្នាំនេះ'}, projNone:{en:'Nothing to do — add a project, or Campus Leadership can give you one.',km:'គ្មានអ្វីត្រូវធ្វើទេ — បន្ថែមគម្រោង ឬក្រុមដឹកនាំអាចផ្ដល់ឲ្យអ្នក។'},
  fromLead:{en:'From Campus Leadership',km:'ពីក្រុមដឹកនាំ'}, fromTask:{en:'From Tasks',km:'ពីកិច្ចការ'}, request:{en:'Asked by {who}',km:'ស្នើដោយ {who}'},
  finish:{en:'✓ Finish',km:'✓ បញ្ចប់'}, finishTitle:{en:'Finished — how did it go?',km:'បានបញ្ចប់ — តើវាយ៉ាងម៉េច?'}, hours:{en:'Hours it took',km:'ម៉ោងដែលប្រើ'}, doneOn:{en:'Finished on',km:'បានបញ្ចប់នៅ'},
  photo:{en:'📷 A photo of it finished',km:'📷 រូបថតនៅពេលបញ្ចប់'}, photoSee:{en:'📷 See the photo',km:'📷 មើលរូបថត'}, photoSaved:{en:'Photo ready',km:'រូបថតរួចរាល់'},
  reopen:{en:'Not finished after all',km:'មិនទាន់បញ្ចប់ទេ'}, hShort:{en:'{h} h',km:'{h} ម៉ោង'}, due:{en:'by {d}',km:'មុន {d}'},
  maintHow:{en:'Routine checks — tick one when it’s done. It comes round again when it’s due.',km:'ការត្រួតពិនិត្យជាប្រចាំ — គូសធីកនៅពេលធ្វើរួច។ វានឹងត្រឡប់មកវិញពេលដល់ពេល។'},
  maintDue:{en:'Due now',km:'ដល់ពេលហើយ'}, maintNext:{en:'Coming up',km:'នឹងមកដល់'}, maintNone:{en:'No checks yet.',km:'មិនទាន់មានការត្រួតពិនិត្យទេ។'},
  maintAdd:{en:'＋ A check',km:'＋ ការត្រួតពិនិត្យ'}, maintName:{en:'What is checked?',km:'ពិនិត្យអ្វី?'}, maintArea:{en:'Where (optional)',km:'នៅឯណា (មិនចាំបាច់)'}, maintEvery:{en:'How often',km:'ញឹកញាប់ប៉ុណ្ណា'},
  maintCommon:{en:'✨ Add the usual checks (ACs, lights, water filter…)',km:'✨ បន្ថែមការត្រួតពិនិត្យធម្មតា (ម៉ាស៊ីនត្រជាក់ ភ្លើង តម្រងទឹក…)'},
  checked:{en:'✓ Done',km:'✓ រួចរាល់'}, lastDone:{en:'Last done {d} · {who}',km:'ធ្វើចុងក្រោយ {d} · {who}'}, never:{en:'Not done yet',km:'មិនទាន់ធ្វើ'}, nextOn:{en:'Next {d}',km:'បន្ទាប់ {d}'},
  checksYear:{en:'{n} checks done this year',km:'បានត្រួតពិនិត្យ {n} ដងឆ្នាំនេះ'},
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
var OPS_COMMON=[['AC filters cleaned','Every room',30],['Lights and switches','Every room',30],['Water filter changed','Kitchen',90],['Fire extinguishers','Every building',365],['Generator run','',30],['Water pump','',90],['Roof and gutters','',182]];
function op_(k, p){ var x=OPS_TX[k]; var s=x ? (LANG==='km' && x.km ? x.km : x.en) : k; if(p) Object.keys(p).forEach(function(n){ s=s.split('{'+n+'}').join(p[n]); }); return s; }
function opsKind_(sel){ return sel ? OPS_KEYS_C[sel.dept+'|'+sel.min] || '' : ''; }
/* for everyone (Dec 2026, Andrew: "no need to put it in beta"); a test browser keeps the old pages unless it sets gp-ops-test, as
   gpNoTyping_ does, so the tests written for them still test them */
function opsOn_(sel){ if(!opsKind_(sel)) return false; try { if(navigator.webdriver && lsGet('gp-ops-test')!=='1') return false; } catch(e){} return true; }
/* the tabs, fewest possible: the home, then the money last; Technical: Projects · Maintenance */
function opsTabs_(sel){
  var k=opsKind_(sel);
  if(k==='tech') return [['opsproj',op_('tabProjects')],['opsmaint',op_('tabMaint')]];
  if(k==='kitchen') return [['opshome',t('Today')],['kfin',t('Kitchen Finance')]];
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
  st.loading=true;
  run('opsGet',[S.auth.user,S.auth.pin,sel.dept,sel.min,st.y||0],function(d){ st.loading=false; if(d && d.ok){ st.d=d; st.err=''; if(!st.y) st.y=d.year; } else st.err=(d && d.err)||'load'; if(S.view==='ministry') render(); },
    function(){ st.loading=false; st.err='load'; if(S.view==='ministry') render(); });
}
function opsSave_(op, x, done){
  var st=opsSt_(), sel=opsSel_();
  if(st.saving) return; st.saving=true;
  run('opsSave',[S.auth.user,S.auth.pin,sel.dept,sel.min,op,x,st.y||0],function(d){
    st.saving=false;
    if(d && d.ok){ st.d=d; if(done) done(d); render(); return; }
    showMsg(op_('notSaved')+(d && d.err && d.err!=='load' ? ' ('+d.err+')' : ''));
  }, function(){ st.saving=false; showMsg(op_('notSaved')); });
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
  return '<div class="opsForm" id="opsForm_'+id+'"><input id="opsName_'+id+'" maxlength="120" placeholder="'+esc(place)+'" value="'+esc(f.name||'')+'">'+
    '<div class="dateRow"><input type="date" id="opsDate_'+id+'" value="'+esc(f.date||opsSt_().d.today)+'" max="'+esc(opsSt_().d.today)+'">'+
    (withPeople ? '<input type="number" inputmode="numeric" min="0" id="opsPeople_'+id+'" placeholder="'+esc(op_('evPeople'))+'" value="'+esc(f.people||'')+'">' : '')+'</div>'+
    '<div class="btnRow"><button class="btn" data-opsadd="'+id+'">'+esc(op_('add'))+'</button><button class="linkbtn" data-opsclose="'+id+'">'+esc(op_('cancel'))+'</button></div></div>';
}
function opsLogList_(list, kind, can){
  return '<div class="opsList">'+list.map(function(x){
    return '<div class="opsItem" data-ops'+kind+'="'+esc(x.id)+'"><div><b>'+esc(x.name)+'</b><small>'+esc(opsDate_(x.date))+(x.people ? ' · '+opsN_(x.people)+' '+esc(op_('evPeople').toLowerCase()) : '')+(x.byName ? ' · '+esc(String(x.byName).split(' ')[0]) : '')+'</small></div>'+
      (can ? '<button class="linkbtn danger" data-opsdel="'+kind+'|'+esc(x.id)+'" aria-label="'+esc(op_('del'))+'">✕</button>' : '')+'</div>';
  }).join('')+'</div>';
}
/* ---------- the kitchen's and hospitality's Today ---------- */
function opsHomeHtml_(sel){
  var g=opsGate_(); if(g) return g;
  var st=opsSt_(), d=st.d, can=d.can.write, h='<div class="opsPage" id="opsPage" data-opskind="'+d.kind+'">'+opsYears_(d);
  if(d.kind==='kitchen'){
    var M=d.meals, thisYear=d.year===+String(d.today).slice(0,4);
    if(thisYear) h+='<p class="opsToday" id="opsToday">🍳 '+esc(M.holidayToday ? op_('holToday',{h:M.holidayToday}) : M.today.length ? op_('todayMeals',{m:M.today.map(function(k){ return op_(k); }).join(', ')}) : op_('noMeals'))+'</p>';
    h+='<div class="opsTiles">'+opsTile_('meals','🍲',opsN_(M.n),op_('meals'), M.off ? op_('holLeft',{n:M.off}) : '')+opsTile_('dishes','✨',opsN_(d.dishes.length),op_('dishes'))+'</div>';
    h+='<p class="hint">'+esc(op_('mealsHow'))+'</p>';
    var mons=Object.keys(M.byMonth).sort();
    if(mons.length) h+='<details class="opsMonths"><summary>'+esc(op_('byMonth'))+'</summary><div class="opsMonthRow">'+mons.map(function(m){ return '<span><b>'+opsN_(M.byMonth[m])+'</b><small>'+esc(mbMonthName_(m).slice(0,3))+'</small></span>'; }).join('')+'</div></details>';
    h+='<section class="opsSec" id="opsDishes"><h3>✨ '+esc(op_('dishes'))+'</h3>'+(can ? opsQuickAdd_('dish', op_('dishAdd'), op_('dishName'), false) : '')+
      (d.dishes.length ? opsLogList_(d.dishes, 'dish', can) : '<p class="hint">'+esc(op_('dishNone'))+'</p>')+'</section>';
    if(typeof schedMinistryHtml_==='function') h+=schedMinistryHtml_(sel.dept, sel.min);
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
        '<input id="opsExtraNote" maxlength="200" placeholder="'+esc(op_('bedsOtherNote'))+'" value="'+esc(fx.note!=null ? fx.note : (B.extraNote||''))+'"></div><button class="btn" id="opsExtraSave">'+esc(op_('save'))+'</button></div></details>';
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
function opsProjHtml_(){
  var g=opsGate_(); if(g) return g;
  var st=opsSt_(), d=st.d, can=d.can.write, lead=d.can.lead, h='<div class="opsPage" id="opsPage" data-opskind="tech">'+opsYears_(d);
  var pct=d.goal ? Math.min(100, Math.round(d.done/d.goal*100)) : 0;
  h+='<section class="opsGoal" id="opsGoal"><b>'+esc(d.goal ? op_('goal',{d:d.done,g:d.goal}) : op_('goalNone',{d:d.done}))+'</b>'+
    (d.goal ? '<div class="opsBar"><i style="width:'+pct+'%"></i></div>' : '')+
    '<small>'+esc(op_('hoursAll',{h:opsN_(d.hours)}))+'</small>'+
    ((can || lead) ? '<div class="dateRow opsGoalSet"><label class="f" for="opsGoalIn">'+esc(op_('goalSet'))+'</label><input type="number" inputmode="numeric" min="0" id="opsGoalIn" value="'+esc(d.goal||'')+'" placeholder="0"><button class="btn ghost" id="opsGoalSave">'+esc(op_('save'))+'</button></div>' : '')+'</section>';
  var f=st.f.proj||{};
  if(can || lead){
    if(!f.open) h+='<button class="btn opsAddBtn" data-opsopen="proj">'+esc(can ? op_('projAdd') : op_('projAddLead'))+'</button>';
    else h+='<div class="opsForm" id="opsForm_proj"><input id="opsProjTitle" maxlength="120" placeholder="'+esc(op_('projTitle'))+'" value="'+esc(f.title||'')+'">'+
      '<textarea id="opsProjNotes" maxlength="600" rows="2" placeholder="'+esc(op_('projNotes'))+'">'+esc(f.notes||'')+'</textarea>'+
      '<label class="f" for="opsProjDue">'+esc(op_('projDue'))+'</label><input type="date" id="opsProjDue" value="'+esc(f.due||'')+'">'+
      '<div class="btnRow"><button class="btn" id="opsProjSave">'+esc(op_('save'))+'</button><button class="linkbtn" data-opsclose="proj">'+esc(op_('cancel'))+'</button></div></div>';
  }
  var open=d.projects.filter(function(p){ return p.status!=='done'; }).map(function(p){ return { k:'p', x:p }; })
    .concat(d.tasks.filter(function(t){ return !t.done; }).map(function(t){ return { k:'t', x:t }; }));
  h+='<section class="opsSec" id="opsOpen"><h3>🔧 '+esc(op_('projOpen'))+' · '+open.length+'</h3>';
  if(!open.length) h+='<p class="hint">'+esc(op_('projNone'))+'</p>';
  open.forEach(function(o){
    var x=o.x, key=o.k+':'+x.id, fin=st.f.fin && st.f.fin.key===key;
    var tag=o.k==='t' ? (x.request ? op_('request',{who:x.from||'?'}) : op_('fromTask')) : x.from==='lead' ? op_('fromLead') : '';
    h+='<div class="opsProj" data-opsproj="'+esc(key)+'"><div class="opsProjHead"><div><b>'+esc(x.title)+'</b><small>'+[tag, x.due ? op_('due',{d:opsDate_(x.due)}) : ''].filter(Boolean).map(esc).join(' · ')+'</small>'+(x.notes ? '<p class="opsNote">'+esc(x.notes)+'</p>' : '')+'</div>'+
      (can && !fin ? '<button class="btn opsFin" data-opsfin="'+esc(key)+'">'+esc(op_('finish'))+'</button>' : '')+'</div>';
    if(fin){ var F=st.f.fin;
      h+='<div class="opsForm opsFinForm" id="opsFinForm"><b>'+esc(op_('finishTitle'))+'</b><div class="dateRow"><label class="f" for="opsFinHours">'+esc(op_('hours'))+'</label><input type="number" inputmode="decimal" min="0" step="0.5" id="opsFinHours" value="'+esc(F.hours||'')+'">'+
        '<label class="f" for="opsFinOn">'+esc(op_('doneOn'))+'</label><input type="date" id="opsFinOn" value="'+esc(F.on||d.today)+'" max="'+esc(d.today)+'"></div>'+
        '<label class="btn ghost opsPhotoBtn" for="opsFinPhoto">'+esc(F.photo ? '✓ '+op_('photoSaved') : op_('photo'))+'</label><input type="file" id="opsFinPhoto" accept="image/*" capture="environment" hidden>'+
        '<div class="btnRow"><button class="btn" id="opsFinSave">'+esc(op_('save'))+'</button><button class="linkbtn" id="opsFinCancel">'+esc(op_('cancel'))+'</button>'+
        (o.k==='p' && can ? '<button class="linkbtn danger" data-opsdel="proj|'+esc(x.id)+'">'+esc(op_('del'))+'</button>' : '')+'</div></div>';
    }
    h+='</div>';
  });
  h+='</section>';
  var done=d.projects.filter(function(p){ return p.status==='done'; }).map(function(p){ return { k:'p', x:p }; })
    .concat(d.tasks.filter(function(t){ return t.done; }).map(function(t){ return { k:'t', x:t }; }))
    .sort(function(a,b){ return (a.x.doneOn||'')<(b.x.doneOn||'') ? 1 : -1; });
  if(done.length){
    h+='<section class="opsSec" id="opsDone"><h3>✅ '+esc(op_('projDone'))+' · '+done.length+'</h3><div class="opsList">';
    done.forEach(function(o){ var x=o.x;
      h+='<div class="opsItem" data-opsdone="'+esc(x.id)+'"><div><b>'+esc(x.title)+'</b><small>'+esc(opsDate_(x.doneOn))+(x.hours ? ' · '+esc(op_('hShort',{h:x.hours})) : '')+'</small>'+
        (x.photo ? '<button class="linkbtn" data-opsphoto="'+esc(x.id)+'">'+esc(op_('photoSee'))+'</button>' : '')+
        (st.f.ph && st.f.ph.id===x.id && st.f.ph.data ? '<img class="opsPhotoImg" alt="" src="data:image/jpeg;base64,'+st.f.ph.data+'">' : '')+'</div>'+
        (o.k==='p' && can ? '<button class="linkbtn" data-opsreopen="'+esc(x.id)+'">'+esc(op_('reopen'))+'</button>' : '')+'</div>';
    });
    h+='</div></section>';
  }
  if(!can && !lead) h+='<p class="hint">'+esc(op_('readOnly'))+'</p>';
  return h+'</div>';
}
/* ---------- Technical: maintenance ---------- */
function opsMaintHtml_(){
  var g=opsGate_(); if(g) return g;
  var st=opsSt_(), d=st.d, can=d.can.write, h='<div class="opsPage" id="opsPage" data-opskind="maint"><p class="hint" style="margin-top:0">'+esc(op_('maintHow'))+'</p>';
  h+='<p class="opsToday" id="opsChecks">🧰 '+esc(op_('checksYear',{n:d.checks}))+'</p>';
  var late=d.maint.filter(function(m){ return m.late; }), next=d.maint.filter(function(m){ return !m.late; });
  var row=function(m){ return '<div class="opsItem opsMaint'+(m.late?' late':'')+'" data-opsmaint="'+esc(m.id)+'"><div><b>'+esc(m.name)+'</b><small>'+[m.area, op_('e'+m.every), m.last ? op_('lastDone',{d:opsDate_(m.last),who:String(m.lastBy||'').split(' ')[0]}) : op_('never'), !m.late ? op_('nextOn',{d:opsDate_(m.due)}) : ''].filter(Boolean).map(esc).join(' · ')+'</small></div>'+
    (can ? '<div class="opsMaintBtns"><button class="btn'+(m.late?'':' ghost')+'" data-opscheck="'+esc(m.id)+'">'+esc(op_('checked'))+'</button><button class="linkbtn danger" data-opsdel="maint|'+esc(m.id)+'" aria-label="'+esc(op_('del'))+'">✕</button></div>' : '')+'</div>'; };
  if(!d.maint.length) h+='<p class="hint">'+esc(op_('maintNone'))+'</p>'+(can ? '<button class="btn" id="opsMaintCommon">'+esc(op_('maintCommon'))+'</button>' : '');
  if(late.length) h+='<section class="opsSec" id="opsLate"><h3>⏰ '+esc(op_('maintDue'))+' · '+late.length+'</h3><div class="opsList">'+late.map(row).join('')+'</div></section>';
  if(next.length) h+='<section class="opsSec" id="opsNext"><h3>📅 '+esc(op_('maintNext'))+'</h3><div class="opsList">'+next.map(row).join('')+'</div></section>';
  var f=st.f.maint||{};
  if(can){
    if(!f.open) h+='<button class="btn ghost opsAddBtn" data-opsopen="maint">'+esc(op_('maintAdd'))+'</button>';
    else h+='<div class="opsForm" id="opsForm_maint"><input id="opsMaintName" maxlength="120" placeholder="'+esc(op_('maintName'))+'" value="'+esc(f.name||'')+'">'+
      '<input id="opsMaintArea" maxlength="120" placeholder="'+esc(op_('maintArea'))+'" value="'+esc(f.area||'')+'">'+
      '<label class="f" for="opsMaintEvery">'+esc(op_('maintEvery'))+'</label><select id="opsMaintEvery">'+[7,14,30,90,182,365].map(function(n){ return '<option value="'+n+'"'+((+f.every||30)===n?' selected':'')+'>'+esc(op_('e'+n))+'</option>'; }).join('')+'</select>'+
      '<div class="btnRow"><button class="btn" id="opsMaintSave">'+esc(op_('save'))+'</button><button class="linkbtn" data-opsclose="maint">'+esc(op_('cancel'))+'</button></div></div>';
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
        '<input id="opsExtraNote" maxlength="200" placeholder="'+esc(op_('bedsOtherNote'))+'" value="'+esc(fx.note!=null ? fx.note : (B.extraNote||''))+'"></div><button class="btn" id="opsExtraSave">'+esc(op_('save'))+'</button></div>';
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
  page.querySelectorAll('#opsAttn [data-hosptab]').forEach(function(b){ b.onclick=function(){ gpTap(); S.view='hosp'; S.hospTab=b.getAttribute('data-hosptab'); render(); window.scrollTo(0,0); }; });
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
  var gs=document.getElementById('opsGoalSave'); if(gs) gs.onclick=function(){ opsSave_('goal', { year:st.y||d.year, n:val('opsGoalIn') }, function(){ showMsg(op_('saved')); }); };
  keep('proj', { title:'opsProjTitle', notes:'opsProjNotes', due:'opsProjDue' });
  var ps=document.getElementById('opsProjSave'); if(ps) ps.onclick=function(){
    var title=val('opsProjTitle').trim(); if(!title){ document.getElementById('opsProjTitle').focus(); return; }
    opsSave_('project', { title:title, notes:val('opsProjNotes'), due:val('opsProjDue') }, function(){ st.f.proj={}; showMsg(op_('saved')); });
  };
  root.querySelectorAll('[data-opsfin]').forEach(function(b){ b.onclick=function(){ st.f.fin={ key:b.getAttribute('data-opsfin') }; render(); }; });
  if(st.f.fin){
    keep('fin', { hours:'opsFinHours', on:'opsFinOn' });
    var fc=document.getElementById('opsFinCancel'); if(fc) fc.onclick=function(){ st.f.fin=null; render(); };
    var fp=document.getElementById('opsFinPhoto'); if(fp) fp.onchange=function(){ var file=fp.files && fp.files[0]; if(!file) return; opsShrink_(file, function(b64){ if(b64){ st.f.fin.photo=b64; render(); } }); };
    var fs=document.getElementById('opsFinSave'); if(fs) fs.onclick=function(){
      var F=st.f.fin, k=F.key.split(':'), x={ hours:val('opsFinHours'), doneOn:val('opsFinOn'), photo:F.photo||'' };
      if(k[0]==='t'){ var t2=(d.tasks||[]).filter(function(t){ return t.id===k.slice(1).join(':'); })[0]; x.taskId=k.slice(1).join(':'); x.title=t2 ? t2.title : ''; }
      else x.id=k.slice(1).join(':');
      opsSave_(k[0]==='t' ? 'taskDone' : 'projectDone', x, function(){ st.f.fin=null; showMsg(op_('saved')); if(typeof gpConfetti==='function') gpConfetti(); });
    };
  }
  root.querySelectorAll('[data-opsreopen]').forEach(function(b){ b.onclick=function(){ opsSave_('projectOpen', { id:b.getAttribute('data-opsreopen') }); }; });
  root.querySelectorAll('[data-opsphoto]').forEach(function(b){ b.onclick=function(){
    var id=b.getAttribute('data-opsphoto'), sel=opsSel_();
    if(st.f.ph && st.f.ph.id===id){ st.f.ph=null; render(); return; }
    run('opsPhoto',[S.auth.user,S.auth.pin,sel.dept,sel.min,id],function(r){ if(r && r.ok){ st.f.ph={ id:id, data:r.data }; render(); } });
  }; });
  /* maintenance */
  root.querySelectorAll('[data-opscheck]').forEach(function(b){ b.onclick=function(){ opsSave_('maintCheck', { id:b.getAttribute('data-opscheck'), date:d.today }, function(){ showMsg(op_('saved')); }); }; });
  keep('maint', { name:'opsMaintName', area:'opsMaintArea', every:'opsMaintEvery' });
  var ms=document.getElementById('opsMaintSave'); if(ms) ms.onclick=function(){
    var name=val('opsMaintName').trim(); if(!name){ document.getElementById('opsMaintName').focus(); return; }
    opsSave_('maint', { name:name, area:val('opsMaintArea'), every:val('opsMaintEvery') }, function(){ st.f.maint={}; showMsg(op_('saved')); });
  };
  var mc=document.getElementById('opsMaintCommon'); if(mc) mc.onclick=function(){
    mc.disabled=true; var i=0, sel=opsSel_();
    var next=function(){ if(i>=OPS_COMMON.length){ opsLoad_(true); return; } var c=OPS_COMMON[i++];
      run('opsSave',[S.auth.user,S.auth.pin,sel.dept,sel.min,'maint',{ name:c[0], area:c[1], every:c[2] },st.y||0],function(r){ if(r && r.ok) st.d=r; next(); }, next); };
    next();
  };
}
