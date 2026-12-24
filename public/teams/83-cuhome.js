/* ==================== The kitchen: Today and the Menu (Skills Training › Culinary, Dec 2026) ====================
   Culinary's My Ministry opened on a year's count of meals. Now it is a page for the cooks, every day:
   **Today** (`opshome`): what is next and the one thing to do; today's meals — the dishes, how many to cook for, who cooks and who washes up;
   getting ready for tomorrow (what a dish needs the day before); what to buy; the kitchen checks; and the year's figures, folded (65-ops.js).
   **Menu** (`cumenu`): the week's dishes, a tap a meal, from the dishes the kitchen already knows; copy the last week, send it, show it to
   everyone on Weekly schedules; the kitchen's own note; and every dish we make.
   Nothing is typed to be reported: New Meals Tried counts a dish marked new from the menu, meals still come from Kitchen Finance.
   Server: api.js "The kitchen's day" (cuhGet / cuhSave). Words {en, km} in CUH_TX; the Khmer is a draft. One listener on the document:
   data-cuh="op|…", typing in data-cuhin (kept in S.cuh.f). Taps show at once and are sent one after another (cuhDo_). */
var CUH_TX={
  menuTab:{en:'Menu',km:'ម៉ឺនុយ'}, loading:{en:'Loading…',km:'កំពុងបើក…'}, failed:{en:'Could not load. Check your connection.',km:'បើកមិនបាន។ សូមពិនិត្យអ៊ីនធឺណិត។'}, retry:{en:'Try again',km:'ព្យាយាមម្តងទៀត'}, notSaved:{en:'Could not save. Try again.',km:'រក្សាទុកមិនបាន។ សូមព្យាយាមម្តងទៀត។'}, saved:{en:'Saved',km:'បានរក្សាទុក'}, save:{en:'Save',km:'រក្សាទុក'}, cancel:{en:'Cancel',km:'បោះបង់'}, done:{en:'Done',km:'រួចរាល់'}, add:{en:'Add',km:'បន្ថែម'}, edit:{en:'Edit',km:'កែ'}, readOnly:{en:'You can read this page. The kitchen team changes it.',km:'អ្នកអាចអានទំព័រនេះ។ ក្រុមផ្ទះបាយជាអ្នកកែ។'},
  b:{en:'Breakfast',km:'អាហារពេលព្រឹក'}, l:{en:'Lunch',km:'អាហារថ្ងៃត្រង់'}, d:{en:'Dinner',km:'អាហារពេលល្ងាច'},
  kitchen:{en:'Kitchen',km:'ផ្ទះបាយ'}, next:{en:'Next: {m}',km:'បន្ទាប់៖ {m}'}, heroNone:{en:'Nothing chosen yet',km:'មិនទាន់ជ្រើសម្ហូប'}, rest:{en:'No cooking today',km:'ថ្ងៃនេះមិនចម្អិនទេ'}, restDay:{en:'Rest day',km:'ថ្ងៃសម្រាក'}, after:{en:'Today’s meals are done',km:'អាហារថ្ងៃនេះរួចរាល់ហើយ'}, thanks:{en:'Thank you for cooking for everyone.',km:'អរគុណដែលចម្អិនអាហារសម្រាប់ទាំងអស់គ្នា។'}, thenNext:{en:'Next: {m}, {d}',km:'បន្ទាប់៖ {m} {d}'},
  a_pick:{en:'Choose what to cook',km:'ជ្រើសម្ហូបត្រូវចម្អិន'}, a_week0:{en:'Plan this week’s menu',km:'រៀបចំម៉ឺនុយសប្តាហ៍នេះ'}, a_week:{en:'Finish this week’s menu ({n} left)',km:'បំពេញម៉ឺនុយសប្តាហ៍នេះ (នៅសល់ {n})'}, a_nextw:{en:'Plan next week’s menu',km:'រៀបចំម៉ឺនុយសប្តាហ៍ក្រោយ'}, a_checks:{en:'Do today’s kitchen checks',km:'ពិនិត្យផ្ទះបាយថ្ងៃនេះ'}, a_buy:{en:'See what to buy ({n})',km:'មើលអ្វីត្រូវទិញ ({n})'}, a_none:{en:'✓ Everything is planned',km:'✓ រៀបចំរួចរាល់ហើយ'},
  today:{en:'Today’s meals',km:'អាហារថ្ងៃនេះ'}, forN:{en:'Cook for about {n}',km:'ចម្អិនសម្រាប់ប្រហែល {n} នាក់'}, cooks:{en:'Cooking: {x}',km:'ចម្អិន៖ {x}'}, start:{en:'from {t}',km:'ចាប់ពី {t}'}, washes:{en:'Dishes: {x}',km:'លាងចាន៖ {x}'}, choose:{en:'Choose',km:'ជ្រើស'}, change:{en:'Change',km:'ប្តូរ'}, mealOver:{en:'Done',km:'រួចហើយ'},
  overNone:{en:'Not written down',km:'មិនបានសរសេរ'}, onCampus1:{en:'1 person on campus today',km:'មានមនុស្ស ១ នាក់នៅមូលដ្ឋានថ្ងៃនេះ'}, onCampus:{en:'{n} people on campus today',km:'មានមនុស្ស {n} នាក់នៅមូលដ្ឋានថ្ងៃនេះ'}, k_staff:{en:'{n} staff',km:'បុគ្គលិក {n}'}, k_team:{en:'{n} on teams',km:'ក្រុមបេសកកម្ម {n}'}, k_student:{en:'{n} students',km:'សិស្ស {n}'}, k_volunteer:{en:'{n} volunteers',km:'អ្នកស្ម័គ្រចិត្ត {n}'}, k_guest:{en:'{n} guests',km:'ភ្ញៀវ {n}'}, setHeads:{en:'Change how many eat',km:'ប្តូរចំនួនអ្នកញ៉ាំ'}, noHeads:{en:'How many eat? Put it in Kitchen Finance once, and it shows here.',km:'មានអ្នកញ៉ាំប៉ុន្មាន? សរសេរម្តងក្នុងហិរញ្ញវត្ថុផ្ទះបាយ នោះវានឹងបង្ហាញនៅទីនេះ។'},
  s_published:{en:'The cooking schedule is out.',km:'កាលវិភាគចម្អិនបានចេញហើយ។'}, s_draft:{en:'This week’s cooking schedule is still a draft, so names don’t show here yet.',km:'កាលវិភាគចម្អិនសប្តាហ៍នេះនៅជាសេចក្តីព្រាង ដូច្នេះឈ្មោះមិនទាន់បង្ហាញទេ។'}, s_none:{en:'This week’s cooking schedule isn’t made yet, so names don’t show here.',km:'មិនទាន់ធ្វើកាលវិភាគចម្អិនសប្តាហ៍នេះទេ ដូច្នេះឈ្មោះមិនបង្ហាញ។'}, sSee:{en:'See the cooking schedule',km:'មើលកាលវិភាគចម្អិន'}, sMake:{en:'Make the cooking schedule',km:'ធ្វើកាលវិភាគចម្អិន'}, sChange:{en:'Change the cooking schedule',km:'ប្តូរកាលវិភាគចម្អិន'},
  tomorrow:{en:'Get ready for tomorrow',km:'រៀបចំសម្រាប់ថ្ងៃស្អែក'}, readyFor:{en:'Get ready for {d}',km:'រៀបចំសម្រាប់ {d}'}, tomNone:{en:'Nothing is chosen for that day yet.',km:'មិនទាន់ជ្រើសម្ហូបសម្រាប់ថ្ងៃនោះទេ។'}, prepT:{en:'Do it the day before',km:'ធ្វើមុនមួយថ្ងៃ'}, prepTip:{en:'Does a dish need something the day before, like soaking beans? Write it once in “Every dish we make” and it shows here each time.',km:'តើម្ហូបណាត្រូវធ្វើអ្វីមុនមួយថ្ងៃ ដូចជាត្រាំសណ្តែក? សរសេរម្តងក្នុង “ម្ហូបទាំងអស់របស់យើង” នោះវានឹងបង្ហាញនៅទីនេះរាល់ពេល។'},
  buy:{en:'Running low · to buy',km:'ជិតអស់ · ត្រូវទិញ'}, buyPh:{en:'e.g. rice, eggs, dish soap',km:'ឧ. អង្ករ ស៊ុត សាប៊ូលាងចាន'}, buyNone:{en:'Nothing to buy. When something runs low, write it here so whoever shops sees it.',km:'គ្មានអ្វីត្រូវទិញទេ។ ពេលអ្វីមួយជិតអស់ សូមសរសេរនៅទីនេះ ដើម្បីឲ្យអ្នកទិញឃើញ។'}, buyN:{en:'{n} to buy',km:'ត្រូវទិញ {n}'}, buyFor:{en:'For this menu',km:'សម្រាប់ម៉ឺនុយនេះ'}, again:{en:'Buy again',km:'ទិញម្តងទៀត'}, boughtBy:{en:'bought by {who}',km:'ទិញដោយ {who}'}, seeAll:{en:'See all {n}',km:'មើលទាំង {n}'}, rm:{en:'Take off {x}',km:'ដក {x} ចេញ'}, spent:{en:'Write what it cost',km:'សរសេរតម្លៃដែលបានចំណាយ'}, addedN:{en:'Added',km:'បានបន្ថែម'},
  checks:{en:'Kitchen checks',km:'ពិនិត្យផ្ទះបាយ'}, ckN:{en:'{a} of {b} today',km:'ថ្ងៃនេះ {a} ក្នុង {b}'}, ckAll:{en:'✓ All done today',km:'✓ រួចរាល់ថ្ងៃនេះ'}, ckFresh:{en:'The ticks start again each day.',km:'ការគូសធីកចាប់ផ្តើមថ្មីរាល់ថ្ងៃ។'}, ckEdit:{en:'Change the list',km:'ប្តូរបញ្ជី'}, ckAdd:{en:'Add one',km:'បន្ថែមមួយ'}, ckDays:{en:'All done on {n} of the last 7 days',km:'រួចរាល់ {n} ថ្ងៃ ក្នុង ៧ ថ្ងៃចុងក្រោយ'}, takeOff:{en:'Take off',km:'ដកចេញ'},
  c_fridge:{en:'Fridge and freezer are cold',km:'ទូទឹកកក និងទូក្លាស្សេត្រជាក់ល្អ'}, c_food:{en:'Leftovers covered, with the day on them',km:'អាហារសល់គ្របជិត និងសរសេរថ្ងៃ'}, c_surfaces:{en:'Tables, boards and stove wiped',km:'ជូតតុ ជ្រញ់ និងចង្ក្រាន'}, c_floor:{en:'Floor swept and mopped',km:'បោស និងជូតឥដ្ឋ'}, c_bins:{en:'Bins emptied',km:'ចាក់សំរាមចោល'}, c_gas:{en:'Gas turned off',km:'បិទហ្គាស'},
  year:{en:'Our year: meals and new dishes',km:'ឆ្នាំរបស់យើង៖ អាហារ និងម្ហូបថ្មី'},
  thisW:{en:'This week',km:'សប្តាហ៍នេះ'}, nextW:{en:'Next week',km:'សប្តាហ៍ក្រោយ'}, prevA:{en:'Week before',km:'សប្តាហ៍មុន'}, nextA:{en:'Week after',km:'សប្តាហ៍បន្ទាប់'}, planned:{en:'{a} of {b} meals chosen',km:'បានជ្រើស {a} ក្នុង {b} ពេល'}, allPl:{en:'✓ The whole week is chosen',km:'✓ បានជ្រើសពេញមួយសប្តាហ៍'}, empty0:{en:'Tap a meal and choose the dish. The kitchen’s dishes are remembered, so it gets quicker every week.',km:'ចុចលើពេលអាហារ ហើយជ្រើសម្ហូប។ កម្មវិធីចងចាំម្ហូបរបស់ផ្ទះបាយ ដូច្នេះកាន់តែលឿនរាល់សប្តាហ៍។'}, copyW:{en:'Copy the last menu',km:'ចម្លងម៉ឺនុយមុន'}, copyHow:{en:'Fills only the empty meals.',km:'បំពេញតែពេលដែលនៅទទេ។'}, copied:{en:'{n} meals filled in',km:'បានបំពេញ {n} ពេល'}, noMeal:{en:'No cooking',km:'មិនចម្អិន'}, anyway:{en:'Plan it anyway',km:'រៀបចំទោះយ៉ាងណា'}, earlier:{en:'Earlier this week',km:'ដើមសប្តាហ៍នេះ'}, wasToday:{en:'Today',km:'ថ្ងៃនេះ'},
  find:{en:'Find or write a dish',km:'រក ឬសរសេរម្ហូប'}, addD:{en:'Add “{x}”',km:'បន្ថែម “{x}”'}, addNew:{en:'✨ It’s new for us',km:'✨ ម្ហូបថ្មីសម្រាប់យើង'}, addNewHow:{en:'New for us: it also counts as a new dish we tried.',km:'ម្ហូបថ្មី៖ រាប់ជាម្ហូបថ្មីដែលយើងសាកល្បងផងដែរ។'}, noDish:{en:'Write the first dish. Next time it will be here to tap.',km:'សូមសរសេរម្ហូបដំបូង។ លើកក្រោយវានឹងនៅទីនេះសម្រាប់ចុច។'}, nextMeal:{en:'Next: {m}',km:'បន្ទាប់៖ {m}'}, rmD:{en:'Take {x} off this meal',km:'ដក {x} ចេញពីពេលនេះ'}, noMatch:{en:'No dish by that name yet.',km:'មិនទាន់មានម្ហូបឈ្មោះនេះទេ។'},
  w_never:{en:'not cooked yet',km:'មិនទាន់ចម្អិន'}, w_today:{en:'today',km:'ថ្ងៃនេះ'}, w_1:{en:'yesterday',km:'ម្សិលមិញ'}, w_n:{en:'{n} days ago',km:'{n} ថ្ងៃមុន'}, w_w:{en:'{n} weeks ago',km:'{n} សប្តាហ៍មុន'}, w_long:{en:'a long time ago',km:'យូរមកហើយ'}, soon:{en:'also {d}',km:'មាន {d} ដែរ'},
  note:{en:'Notes for the cooks',km:'កំណត់ចំណាំសម្រាប់អ្នកចម្អិន'}, notePh:{en:'e.g. 3 don’t eat pork, 1 can’t eat peanuts',km:'ឧ. ៣ នាក់មិនញ៉ាំសាច់ជ្រូក ១ នាក់មិនអាចញ៉ាំសណ្តែកដី'}, noteHow:{en:'Numbers only, no names. Only the kitchen and Campus Leadership see it.',km:'សរសេរតែចំនួន កុំសរសេរឈ្មោះ។ មានតែផ្ទះបាយ និងអ្នកដឹកនាំមូលដ្ឋានឃើញ។'}, noteAdd:{en:'Add a note (e.g. 3 don’t eat pork)',km:'បន្ថែមកំណត់ចំណាំ (ឧ. ៣ នាក់មិនញ៉ាំសាច់ជ្រូក)'}, noteLast:{en:'Use last week’s: “{x}”',km:'ប្រើរបស់សប្តាហ៍មុន៖ “{x}”'},
  tell:{en:'Share the menu',km:'ចែករំលែកម៉ឺនុយ'}, copy:{en:'Copy',km:'ចម្លង'}, share:{en:'Share',km:'ចែករំលែក'}, see:{en:'See the message',km:'មើលសារ'}, pubOff:{en:'Show it to all staff',km:'បង្ហាញដល់បុគ្គលិកទាំងអស់'}, pubOn:{en:'All staff can see this menu',km:'បុគ្គលិកទាំងអស់អាចឃើញម៉ឺនុយនេះ'}, pubHow:{en:'It shows under the cooking schedule on Weekly schedules. Your notes are never shown.',km:'វាបង្ហាញក្រោមកាលវិភាគចម្អិន ក្នុងកាលវិភាគប្រចាំសប្តាហ៍។ កំណត់ចំណាំរបស់អ្នកមិនបង្ហាញទេ។'}, msgT:{en:'🍲 The menu, {d}',km:'🍲 ម៉ឺនុយ {d}'}, shareNone:{en:'Choose a meal first, then you can send the menu.',km:'សូមជ្រើសម្ហូបជាមុន រួចអាចផ្ញើម៉ឺនុយបាន។'},
  book:{en:'Every dish we make',km:'ម្ហូបទាំងអស់របស់យើង'}, bookNone:{en:'The dishes you put on the menu are kept here.',km:'ម្ហូបដែលអ្នកដាក់ក្នុងម៉ឺនុយ ត្រូវរក្សាទុកនៅទីនេះ។'}, dName:{en:'Name',km:'ឈ្មោះ'}, dPrep:{en:'What to do the day before',km:'ត្រូវធ្វើអ្វីមុនមួយថ្ងៃ'}, dPrepPh:{en:'e.g. Soak the beans, take the chicken out',km:'ឧ. ត្រាំសណ្តែក យកសាច់មាន់ចេញ'}, dNeeds:{en:'What to buy for it',km:'ត្រូវទិញអ្វីខ្លះ'}, dNeedsPh:{en:'e.g. fish, coconut milk, lemongrass',km:'ឧ. ត្រី ខ្ទិះដូង ស្លឹកគ្រៃ'}, dNeedsHow:{en:'With a comma between. When the dish is on the menu, a tap puts them on the list to buy.',km:'ដាក់សញ្ញាក្បៀសនៅចន្លោះ។ ពេលម្ហូបនៅក្នុងម៉ឺនុយ ចុចម្តងដើម្បីដាក់ក្នុងបញ្ជីទិញ។'}, dOff:{en:'We don’t make it any more',km:'យើងលែងធ្វើម្ហូបនេះ'}, dOn:{en:'We make it again',km:'យើងធ្វើវាម្តងទៀត'}, dOffQ:{en:'Take “{x}” off the dishes to choose from? Past menus keep it.',km:'ដក “{x}” ចេញពីបញ្ជីម្ហូប? ម៉ឺនុយចាស់នៅតែរក្សាទុក។'}, dOffT:{en:'Not any more',km:'លែងធ្វើ'},
  sTitle:{en:'What’s to eat this week',km:'សប្តាហ៍នេះញ៉ាំអ្វី'},
  e_exists:{en:'There is already a dish with that name.',km:'មានម្ហូបឈ្មោះនេះរួចហើយ។'}, e_no_name:{en:'Write a name first.',km:'សូមសរសេរឈ្មោះជាមុន។'}, e_too_many:{en:'That list is full.',km:'បញ្ជីពេញហើយ។'}, e_nothing:{en:'There is no earlier menu to copy into the empty meals.',km:'គ្មានម៉ឺនុយមុនសម្រាប់ចម្លងទេ។'}, e_bad_date:{en:'That day can’t be changed any more.',km:'ថ្ងៃនោះមិនអាចកែបានទៀតទេ។'}, e_not_authorized:{en:'Only the kitchen team can change this.',km:'មានតែក្រុមផ្ទះបាយទេដែលអាចកែ។'}
};
function cuh_(k, v){ var x=CUH_TX[k]||{ en:k }, s=LANG==='km' && x.km ? x.km : x.en; Object.keys(v||{}).forEach(function(i){ s=s.split('{'+i+'}').join(v[i]); }); return s; }
var CUH_M=['b','l','d'], CUH_IC={ b:'🍳', l:'🍛', d:'🍲' };
/* pick = the meal being chosen {date, meal}, f = what is being typed (by box), dish = the dish open in the book, list = the checks being changed */
function cuhState_(who){ return { who:who||'', d:null, at:0, err:'', loading:false, q:[], busy:false, week:'', pick:null, any:{}, dish:'', list:null, note:false, all:false, f:{} }; }
S.cuh=cuhState_();
function cuhLoad_(){
  var C=S.cuh; if(C.loading) return; C.loading=true; C.err='';
  run('cuhGet',[S.auth.user,S.auth.pin],function(d){ C.loading=false; if(S.cuh!==C) return; if(d && d.ok){ if(!C.q.length) cuhTake_(d); } else C.err=(d && d.err)||'x'; C.at=Date.now(); cuhDraw_(); },
    function(){ C.loading=false; if(S.cuh!==C) return; C.err='x'; C.at=Date.now(); cuhDraw_(); });
}
function cuhTake_(d){ var C=S.cuh; if(!d.around && C.d) d.around=C.d.around; C.d=d; C.at=Date.now(); }
/* draw again, keeping the box being typed in, and where in it */
function cuhDraw_(){
  if(S.view!=='ministry') return;
  var el=document.activeElement, k=el && el.getAttribute && el.getAttribute('data-cuhin'), p=0; try{ p=el.selectionStart; }catch(e){}
  render();
  if(k){ var n=document.querySelector('[data-cuhin="'+k+'"]'); if(n){ n.focus({ preventScroll:true }); try{ n.setSelectionRange(p, p); }catch(e){} } }
}
/* a change shows at once (local), and goes after the ones before it; the last answer is the page */
function cuhDo_(op, x, local, done){
  var C=S.cuh; if(!C.d || !C.d.can.write) return;
  if(local) local(C.d); C.q.push({ op:op, x:x, done:done }); cuhDraw_(); cuhPump_();
}
function cuhPump_(){
  var C=S.cuh, j=C.q[0]; if(C.busy || !j) return; C.busy=true;
  var bad=function(d){ C.busy=false; C.q=[]; if(S.cuh!==C) return; showMsg(d && CUH_TX['e_'+d.err] ? cuh_('e_'+d.err) : cuh_('notSaved')); cuhLoad_(); };
  run('cuhSave',[S.auth.user,S.auth.pin,j.op,j.x],function(d){
    if(!d || !d.ok) return bad(d);
    C.busy=false; C.q.shift(); if(S.cuh!==C) return; if(!C.q.length) cuhTake_(d); if(j.done) j.done(d); cuhDraw_(); cuhPump_();
  }, bad);
}
function cuhGate_(){
  var id=(S.me && S.me.id)||''; if(S.cuh.who!==id) S.cuh=cuhState_(id);   // another person on this phone starts afresh
  var C=S.cuh; if(C.d){ if(Date.now()-C.at>90000 && !C.q.length && !C.loading){ C.at=Date.now(); setTimeout(cuhLoad_,0); } return ''; }
  if(!C.err) setTimeout(cuhLoad_,0);
  return '<div class="card"><p class="sub" style="margin:0">'+esc(cuh_(C.err ? 'failed' : 'loading'))+'</p>'+(C.err ? '<button class="btn ghost" data-cuh="retry">'+esc(cuh_('retry'))+'</button>' : '')+'</div>';
}
document.addEventListener('visibilitychange', function(){ if(!document.hidden && S.cuh.d && document.querySelector('.cuhPage') && Date.now()-S.cuh.at>60000 && !S.cuh.q.length) cuhLoad_(); });

/* ---------- what is cooked when ---------- */
function cuhWk_(iso){ return orAddDays_(iso, -orWd_(iso)); }
function cuhIds_(d, day, m){ return ((d.menu[day]||{})[m])||[]; }
function cuhDish_(d, id){ return d.book.filter(function(x){ return x.id===id; })[0]||{ id:id, name:'…', needs:[], n:{} }; }
function cuhNames_(d, day, m){ return cuhIds_(d, day, m).map(function(id){ return cuhDish_(d, id).name; }); }
/* the meals of a day: the base's own week (none on a holiday), and any the kitchen planned anyway */
function cuhMeals_(d, day){ var w=orWd_(day); return CUH_M.filter(function(m){ return (!d.off[day] && d.served[m].indexOf(w)>-1) || cuhIds_(d, day, m).length; }); }
function cuhTime_(d, day, m){ var A=d.around||{}, o=((A.duty||{})[day]||{})[m]; return (o && o.at) || (A.at||{})[m] || ''; }
function cuhGaps_(d, wk, from){ var out=[]; for(var i=0;i<7;i++){ var day=orAddDays_(wk,i); if(day<from) continue; cuhMeals_(d, day).forEach(function(m){ if(!cuhIds_(d, day, m).length) out.push({ date:day, meal:m }); }); } return out; }
function cuhPlanned_(d, wk){ var a=0, b=0; for(var i=0;i<7;i++){ var day=orAddDays_(wk,i); cuhMeals_(d, day).forEach(function(m){ b++; if(cuhIds_(d, day, m).length) a++; }); } return { a:a, b:b }; }
function cuhMin_(hm){ var p=String(hm||'').split(':'); return (Number(p[0])||0)*60+(Number(p[1])||0); }
/* the meal that comes next: until an hour after it is served, it is still the one being cooked */
function cuhNext_(d){
  var now=cuhMin_(nowHm_()), l=cuhMeals_(d, d.today).filter(function(m){ return cuhMin_(cuhTime_(d, d.today, m))+60>now; });
  if(l.length) return { date:d.today, meal:l[0] };
  for(var i=1;i<15;i++){ var day=orAddDays_(d.today,i), k=cuhMeals_(d, day); if(k.length) return { date:day, meal:k[0] }; }
  return null;
}
function cuhHeads_(d, day, m){ return (((d.around||{}).heads||{})[day]||{})[m]||0; }
function cuhDay_(d, day){ var n=cnhDays_(d.today, day); return n===0 ? cuh_('wasToday') : n===1 ? cnh_('tomorrow') : orDay_(day); }
function cuhAgo_(d, x){
  if(!x.last) return cuh_('w_never'); var n=cnhDays_(x.last, d.today);
  return n<=0 ? cuh_('w_today') : n===1 ? cuh_('w_1') : n<14 ? cuh_('w_n',{ n:n }) : n<120 ? cuh_('w_w',{ n:Math.round(n/7) }) : cuh_('w_long');
}
/* the nearest other day this dish is on the menu, if it is close (three days) — breakfast repeats, and that is fine */
function cuhSoon_(d, id, day, m){
  if(m==='b') return '';
  var on3=0; for(var j=-6;j<7;j++) if(j && ['l','d'].some(function(k){ return cuhIds_(d, orAddDays_(day,j), k).indexOf(id)>-1; })) on3++; if(on3>2) return '';   // rice and the like: every day is right
  for(var i=1;i<=3;i++){ var a=orAddDays_(day,-i), b=orAddDays_(day,i), on=function(x){ return ['l','d'].some(function(k){ return cuhIds_(d, x, k).indexOf(id)>-1; }); }; if(on(a)) return a; if(on(b)) return b; }
  return '';
}

/* ---------- Today ---------- */
function cuhHtml_(sel){
  var g=cuhGate_(); if(g) return g;
  var d=S.cuh.d, can=d.can.write, meals=cuhMeals_(d, d.today), nx=cuhNext_(d), isNow=nx && nx.date===d.today, wk=d.week, A=d.around||{};
  var h='<div class="mdPage tcPage cuhPage" id="cuhPage">';
  /* the head: what is next, and the one thing to do */
  var names=nx ? cuhNames_(d, nx.date, nx.meal) : [], heads=nx ? cuhHeads_(d, nx.date, nx.meal) : 0, big, sub;
  if(isNow){ big=cuh_('next',{ m:cuh_(nx.meal) })+' · '+calTime_(cuhTime_(d, nx.date, nx.meal)); sub=(names.join(', ')||cuh_('heroNone'))+(heads ? '\n'+cuh_('forN',{ n:heads }) : ''); }
  else { big=meals.length ? cuh_('after') : cuh_('rest'); sub=(meals.length ? cuh_('thanks')+' ' : d.off[d.today] ? d.off[d.today]+'. ' : '')+(nx ? cuh_('thenNext',{ m:cuh_(nx.meal), d:cuhDay_(d, nx.date) }) : ''); }
  var left=cuhGaps_(d, wk, d.today), wd=orWd_(d.today), nw=orAddDays_(wk,7), gapNow=isNow && !names.length, open=d.buy.filter(function(b){ return !b.done; }).length, ck=d.checks.filter(function(c){ return !d.ticks[c.id]; }).length, act='';
  if(can){
    if(gapNow && cuhPlanned_(d, wk).a) act=['pickT|'+nx.date+'|'+nx.meal,'a_pick'];
    else if(left.length) act=['goMenu|'+wk, cuhPlanned_(d, wk).a ? 'a_week' : 'a_week0',{ n:left.length }];
    else if(wd>3 && cuhGaps_(d, nw, d.today).length) act=['goMenu|'+nw,'a_nextw'];
    else if(meals.length && ck && cuhMin_(nowHm_())>=13*60) act=['to|cuhChecks','a_checks'];
    else if(open) act=['to|cuhBuy','a_buy',{ n:open }];
  }
  h+='<section class="hero mdHero cuhHero" id="cuhHero"><div class="mdHeroIn"><small>🍳 '+esc(cuh_('kitchen'))+' · '+esc(orDay_(d.today, true))+'</small><p class="tcHeroT">'+esc(big)+'</p><small class="cuhHeroS">'+esc(sub)+'</small>'+
    (act ? '<button class="btn tcHeroB" id="cuhAct" data-cuh="'+act[0]+'">'+esc(cuh_(act[1], act[2]))+' ›</button>' : can ? '<p class="cuhAll">'+esc(cuh_('a_none'))+'</p>' : '')+'</div></section>';
  /* today's meals */
  if(meals.length){
    var now=cuhMin_(nowHm_());
    h+='<section class="card" id="cuhToday"><h3>🍽️ '+esc(cuh_('today'))+'</h3>'+cuhNoteHtml_(d, wk, can, true);
    h+=meals.map(function(m){
      var o=((A.duty||{})[d.today]||{})[m]||{ cook:[], wash:[] }, l=cuhNames_(d, d.today, m), n=cuhHeads_(d, d.today, m), over=cuhMin_(cuhTime_(d, d.today, m))+60<=now, tag=can ? 'button data-cuh="pickT|'+d.today+'|'+m+'"' : 'div';
      var who=[n ? '👥 '+cuh_('forN',{ n:n }) : '', o.cook.length ? '👩‍🍳 '+cuh_('cooks',{ x:o.cook.join(', ') })+(o.start ? ' ('+cuh_('start',{ t:calTime_(o.start) })+')' : '') : '', o.wash.length ? '🧽 '+cuh_('washes',{ x:o.wash.join(', ') }) : ''].filter(Boolean);
      return '<'+tag+' class="mdTipRow tcRow cuhMeal'+(over ? ' over' : '')+(l.length ? '' : ' gap')+'" data-cuhmeal="'+m+'"><span class="mdTipIc" aria-hidden="true">'+CUH_IC[m]+'</span><p><i>'+esc(cuh_(m))+' · '+esc(calTime_(cuhTime_(d, d.today, m)))+(over ? ' · ✓ '+esc(cuh_('mealOver')) : '')+'</i>'+esc(l.join(', ')||cuh_(over ? 'overNone' : 'heroNone'))+(who.length ? '<small>'+who.map(esc).join('<br>')+'</small>' : '')+'</p>'+(can ? '<span class="cnhGo">'+esc(cuh_(l.length ? 'change' : 'choose'))+' ›</span>' : '')+'</'+(can ? 'button' : 'div')+'>';
    }).join('');
    var H=(A.here||{})[d.today], tot=H ? Object.keys(H).reduce(function(s,k){ return s+H[k]; },0) : 0;
    if(tot) h+='<p class="hint cuhHere" id="cuhHere">🏠 <b>'+esc(cuh_(tot===1 ? 'onCampus1' : 'onCampus',{ n:tot }))+'</b><br>'+esc(['staff','team','student','volunteer','guest'].filter(function(k){ return H[k]; }).map(function(k){ return cuh_('k_'+k,{ n:H[k] }); }).join(' · '))+'</p>';
    if(!meals.some(function(m){ return cuhHeads_(d, d.today, m); })) h+='<p class="hint">'+esc(cuh_('noHeads'))+'</p>';
    if(can) h+='<button class="linkbtn inline" data-cuh="heads">👥 '+esc(cuh_('setHeads'))+' ›</button>';
    h+='</section>';
  }
  /* the day after */
  var tm=''; for(var i=1;i<8 && !tm;i++){ if(cuhMeals_(d, orAddDays_(d.today,i)).length) tm=orAddDays_(d.today,i); }
  if(tm){
    var tl=cuhMeals_(d, tm), any=tl.some(function(m){ return cuhIds_(d, tm, m).length; }), prep=[], seen={};
    tl.forEach(function(m){ cuhIds_(d, tm, m).forEach(function(id){ var x=cuhDish_(d, id); if(x.prep && !seen[id]){ seen[id]=1; prep.push(x); } }); });
    h+='<section class="card" id="cuhTom"><h3>🌙 '+esc(cnhDays_(d.today, tm)===1 ? cuh_('tomorrow') : cuh_('readyFor',{ d:orDay_(tm) }))+'</h3>'+
      (prep.length ? '<div class="cuhPrep"><b>'+esc(cuh_('prepT'))+'</b>'+prep.map(function(x){ return '<p>'+esc(x.prep)+' <small>'+esc(x.name)+'</small></p>'; }).join('')+'</div>' : '')+
      (any ? '<div class="cuhTomL">'+tl.map(function(m){ var l=cuhNames_(d, tm, m), n=cuhHeads_(d, tm, m); return '<p><span aria-hidden="true">'+CUH_IC[m]+'</span><span><b>'+esc(cuh_(m))+'</b> '+esc(l.join(', ')||cuh_('heroNone'))+(n ? ' <small>'+esc(cuh_('forN',{ n:n }))+'</small>' : '')+'</span></p>'; }).join('')+'</div>'+(!prep.length && can ? '<p class="hint">'+esc(cuh_('prepTip'))+'</p>' : '')
        : '<p class="hint">'+esc(cuh_('tomNone'))+'</p>'+(can ? '<button class="linkbtn inline" data-cuh="goMenu|'+cuhWk_(tm)+'">🍲 '+esc(cuh_('choose'))+' ›</button>' : ''))+'</section>';
  }
  h+='<div class="cuhCols">'+cuhBuyHtml_(d, can)+cuhChecksHtml_(d, can)+'</div>';
  /* the cooking schedule: made on its own page (07-health-leave.js); goSchedEdit is bound there */
  var st=(A.sched||{})[wk]||'none', mk=can && canLogForClient_(sel.dept, sel.min);
  h+='<section class="card cuhSched" id="cuhSched"><p>📋 '+esc(cuh_('s_'+st))+'</p><div class="cnhBtns">'+(st==='published' ? '<button class="btn small ghost" data-cuh="sched">'+esc(cuh_('sSee'))+'</button>' : '')+(mk ? '<button class="btn small'+(st==='published' ? ' ghost' : '')+'" id="goSchedEdit" data-schedkind-edit="kitchen">🗓️ '+esc(cuh_(st==='published' ? 'sChange' : 'sMake'))+'</button>' : '')+'</div></section>';
  if(!can) h+='<p class="hint">'+esc(cuh_('readOnly'))+'</p>';
  h+='<details class="card cuhYear" id="cuhYear"'+(S.cuh.year ? ' open' : '')+'><summary>📈 '+esc(cuh_('year'))+'</summary>'+(S.cuh.year ? opsHomeHtml_(sel) : '')+'</details>';
  return h+'</div>';
}
/* the kitchen's own note for the week. On Today only when there is one, or one line to add it */
function cuhNoteHtml_(d, wk, can, small){
  var C=S.cuh, N=(d.notes[wk]||{}).text||'', last=(d.notes[orAddDays_(wk,-7)]||{}).text||'';
  if(C.note===wk && can) return '<div class="cuhNote ed" id="cuhNote"><label class="f" for="cuhNoteIn">⚠️ '+esc(cuh_('note'))+'</label><input type="text" id="cuhNoteIn" data-cuhin="note" maxlength="200" autocomplete="off" placeholder="'+esc(cuh_('notePh'))+'" value="'+esc(C.f.note!=null ? C.f.note : N)+'">'+(last && !N ? '<button class="linkbtn inline" data-cuh="noteLast">↩︎ '+esc(cuh_('noteLast',{ x:last }))+'</button>' : '')+'<p class="hint">'+esc(cuh_('noteHow'))+'</p><div class="btnRow"><button class="btn small" data-cuh="noteSave">'+esc(cuh_('save'))+'</button><button class="btn small ghost" data-cuh="noteNo">'+esc(cuh_('cancel'))+'</button></div></div>';
  if(N) return '<div class="cuhNote" id="cuhNote"><p>⚠️ '+esc(N)+'</p>'+(can ? '<button class="linkbtn inline" data-cuh="note|'+wk+'">'+esc(cuh_('edit'))+'</button>' : '')+'</div>';
  return can ? '<button class="linkbtn inline" data-cuh="note|'+wk+'">＋ '+esc(cuh_('noteAdd'))+'</button>' : '';
}
function cuhBuyHtml_(d, can){
  var C=S.cuh, open=d.buy.filter(function(b){ return !b.done; }), got=d.buy.filter(function(b){ return b.done; }), low=function(s){ return String(s).trim().toLowerCase(); }, have={}, want=[], end=orAddDays_(d.today,7);
  open.forEach(function(b){ have[low(b.name)]=1; }); d.bought.forEach(function(n){ have[n]=1; });
  Object.keys(d.menu).sort().forEach(function(day){ if(day<d.today || day>end) return; CUH_M.forEach(function(m){ cuhIds_(d, day, m).forEach(function(id){ cuhDish_(d, id).needs.forEach(function(n){ if(!have[low(n)]){ have[low(n)]=1; want.push(n); } }); }); }); });
  var again=d.usual.filter(function(n){ return !got.some(function(b){ return low(b.name)===low(n); }) && !want.some(function(w){ return low(w)===low(n); }); }).slice(0,8), show=C.all ? open : open.slice(0,8);
  var chips=function(id, lbl, l){ return l.length ? '<div class="cuhSugs" id="'+id+'"><small>'+esc(cuh_(lbl))+'</small><div class="mdChips">'+l.map(function(n){ return '<button class="chip" data-cuh="buyAdd|'+esc(encodeURIComponent(n))+'">＋ '+esc(n)+'</button>'; }).join('')+'</div></div>' : ''; };
  var row=function(b){ return '<div class="cuhBuyR'+(b.done ? ' got' : '')+'" data-cuhbuy="'+esc(b.id)+'"><button class="mdOk'+(b.done ? ' on' : '')+'" data-cuh="buyTick|'+esc(b.id)+'" role="checkbox" aria-checked="'+(!!b.done)+'"'+(can ? '' : ' disabled')+'><span aria-hidden="true">'+(b.done ? '✓' : '')+'</span><em><i class="nm">'+esc(b.name)+'</i><small>'+esc(b.done ? cuh_('boughtBy',{ who:String(b.doneByName||S.me.name||'').split(' ')[0] }) : String(b.byName||S.me.name||'').split(' ')[0])+'</small></em></button>'+(can && !b.done ? '<button class="lwDel" data-cuh="buyDel|'+esc(b.id)+'" aria-label="'+esc(cuh_('rm',{ x:b.name }))+'">×</button>' : '')+'</div>'; };
  return '<section class="card" id="cuhBuy"><div class="mdHd"><h3>🛒 '+esc(cuh_('buy'))+'</h3>'+(open.length ? '<small>'+esc(cuh_('buyN',{ n:open.length }))+'</small>' : '')+'</div>'+
    (can ? '<div class="cuhAdd"><input type="text" id="cuhBuyIn" data-cuhin="buy" maxlength="300" autocomplete="off" enterkeyhint="done" aria-label="'+esc(cuh_('buy'))+'" placeholder="'+esc(cuh_('buyPh'))+'" value="'+esc(C.f.buy||'')+'"><button class="btn" data-cuh="buyGo">'+esc(cuh_('add'))+'</button></div>' : '')+
    (show.length || got.length ? show.map(row).join('')+(open.length>show.length ? '<button class="linkbtn inline" data-cuh="all">'+esc(cuh_('seeAll',{ n:open.length }))+' ›</button>' : '')+got.map(row).join('') : '<p class="hint">'+esc(cuh_('buyNone'))+'</p>')+
    (can ? chips('cuhWant','buyFor',want.slice(0,12))+chips('cuhAgain','again',again) : '')+(can && got.length ? '<button class="linkbtn inline" data-cuh="spent">💵 '+esc(cuh_('spent'))+' ›</button>' : '')+'</section>';
}
function cuhCkName_(c){ return c.name || cuh_('c_'+c.id); }
function cuhChecksHtml_(d, can){
  var C=S.cuh, n=d.checks.filter(function(c){ return d.ticks[c.id]; }).length, b=d.checks.length, full=d.days.filter(function(x){ return b && x.n>=b; }).length;
  var h='<section class="card" id="cuhChecks"><div class="mdHd"><h3>🧼 '+esc(cuh_('checks'))+'</h3><small class="'+(n===b ? 'cnhGood' : '')+'">'+esc(n===b ? cuh_('ckAll') : cuh_('ckN',{ a:n, b:b }))+'</small></div>';
  if(C.list && can) return h+C.list.map(function(c,i){ return '<div class="cnhLi"><input type="text" maxlength="60" data-cuhin="ck|'+i+'" value="'+esc(cuhCkName_(c))+'" aria-label="'+esc(cuh_('checks'))+' '+(i+1)+'"><button class="lwDel" data-cuh="ckDel|'+i+'" aria-label="'+esc(cuh_('takeOff'))+'">×</button></div>'; }).join('')+
    (C.list.length<20 ? '<button class="linkbtn inline" data-cuh="ckAdd">＋ '+esc(cuh_('ckAdd'))+'</button>' : '')+'<div class="btnRow"><button class="btn" data-cuh="ckSave">'+esc(cuh_('save'))+'</button><button class="btn ghost" data-cuh="ckNo">'+esc(cuh_('cancel'))+'</button></div></section>';
  return h+'<div class="cnhTicks">'+d.checks.map(function(c){ var x=d.ticks[c.id]; return '<button class="mdOk'+(x ? ' on' : '')+'" data-cuh="check|'+esc(c.id)+'" role="checkbox" aria-checked="'+(!!x)+'"'+(can ? '' : ' disabled')+'><span aria-hidden="true">'+(x ? '✓' : '')+'</span><em>'+esc(cuhCkName_(c))+(x && x.byName ? '<small>'+esc(String(x.byName).split(' ')[0])+'</small>' : '')+'</em></button>'; }).join('')+'</div>'+
    '<p class="hint">'+esc(full ? cuh_('ckDays',{ n:full }) : cuh_('ckFresh'))+'</p>'+(can ? '<button class="linkbtn inline" data-cuh="ckEdit">✏️ '+esc(cuh_('ckEdit'))+'</button>' : '')+'</section>';
}

/* ---------- Menu ---------- */
function cuhMenuHtml_(){
  var g=cuhGate_(); if(g) return g;
  var C=S.cuh, d=C.d, can=d.can.write, wk=C.week||d.week, P=cuhPlanned_(d, wk), gaps=cuhGaps_(d, wk, d.today), n=cnhDays_(d.week, wk)/7, past=wk<d.week;
  var h='<div class="mdPage tcPage cuhPage" id="cuhMenu">';
  h+='<div class="cuhWk"><button class="btn ghost" data-cuh="wk|'+orAddDays_(wk,-7)+'" aria-label="'+esc(cuh_('prevA'))+'"'+(n<=-8 ? ' disabled' : '')+'>‹</button><div><b id="cuhWkT">'+esc(n===0 ? cuh_('thisW') : n===1 ? cuh_('nextW') : cuhRange_(wk))+'</b><small>'+(n===0 || n===1 ? esc(cuhRange_(wk))+'<br>' : '')+'<span class="'+(P.b && P.a===P.b ? 'cnhGood' : '')+'">'+esc(P.b && P.a===P.b ? cuh_('allPl') : cuh_('planned',P))+'</span></small></div><button class="btn ghost" data-cuh="wk|'+orAddDays_(wk,7)+'" aria-label="'+esc(cuh_('nextA'))+'"'+(n>=5 ? ' disabled' : '')+'>›</button></div>';
  var before=Object.keys(d.menu).some(function(x){ return x<wk; });
  if(can && gaps.length && before && !past && !C.pick) h+='<div class="card cuhCopy"><button class="btn small" data-cuh="copyW">📋 '+esc(cuh_('copyW'))+'</button><small>'+esc(cuh_('copyHow'))+'</small></div>';
  else if(can && !P.a && !past && !C.pick) h+='<p class="card mdOld" id="cuhHow">🍲 '+esc(cuh_('empty0'))+'</p>';
  h+='<section class="card cuhDays" id="cuhDays">';
  /* the days already gone fold to one line */
  var gone=[], shown=''; for(var i=0;i<7;i++){ var dy=orAddDays_(wk,i); if(wk===d.week && dy<d.today) gone.push(dy); else shown+=cuhDayHtml_(d, dy, can); }
  if(gone.length) h+=C.gone || (C.pick && C.pick.date<d.today) ? gone.map(function(x){ return cuhDayHtml_(d, x, can); }).join('') : '<button class="linkbtn inline cuhGone" data-cuh="gone">▸ '+esc(cuh_('earlier'))+' · '+esc(orDay_(gone[0]))+(gone.length>1 ? ' – '+esc(orDay_(gone[gone.length-1])) : '')+'</button>';
  h+=shown;
  h+='</section>';
  h+='<section class="card" id="cuhWkNote"><h3>⚠️ '+esc(cuh_('note'))+'</h3>'+(cuhNoteHtml_(d, wk, can)||'<p class="hint">–</p>')+(C.note===wk ? '' : '<p class="hint">'+esc(cuh_('noteHow'))+'</p>')+'</section>';
  /* send it, and show it to everyone */
  var m=cuhMsg_(d, wk), pub=!!d.pub[wk];
  h+='<section class="card" id="cuhShare"><h3>📣 '+esc(cuh_('tell'))+'</h3>'+(!P.a ? '<p class="hint">'+esc(cuh_('shareNone'))+'</p>' : (can ? '<button class="cuhPub'+(pub ? ' on' : '')+'" role="switch" aria-checked="'+pub+'" data-cuh="pub|'+wk+'"><span class="cuhSw" aria-hidden="true"><i></i></span><em>'+esc(cuh_(pub ? 'pubOn' : 'pubOff'))+'<small>'+esc(cuh_('pubHow'))+'</small></em></button>' : '')+
    '<details class="cnhSee"><summary>'+esc(cuh_('see'))+'</summary><p class="cnhMsgTx" id="cuhMsgTx">'+esc(m)+'</p></details><div class="cnhBtns"><button class="btn small" data-cuh="copy">📋 '+esc(cuh_('copy'))+'</button><a class="btn small ghost" id="cuhTg" href="https://t.me/share/url?url=&text='+encodeURIComponent(m)+'" target="_blank" rel="noopener">✈️ Telegram</a>'+(navigator.share ? '<button class="btn small ghost" data-cuh="share">📤 '+esc(cuh_('share'))+'</button>' : '')+'</div>')+'</section>';
  return h+cuhBookHtml_(d, can)+'</div>';
}
function cuhRange_(wk){ var o={ day:'numeric', month:'short' }, f=function(x){ return new Date(x+'T00:00:00').toLocaleDateString(CAL_LOC(), o); }; return f(wk)+' – '+f(orAddDays_(wk,6)); }
function cuhDayHtml_(d, day, can){
  var C=S.cuh, meals=C.any[day] ? CUH_M : cuhMeals_(d, day), ed=can && day>=orAddDays_(d.today,-14), h='<div class="cuhDay'+(day===d.today ? ' today' : day<d.today ? ' past' : '')+'" data-cuhday="'+day+'"><h4>'+esc(orDay_(day))+(day===d.today ? ' <span>'+esc(cuh_('wasToday'))+'</span>' : '')+'</h4>';
  if(!meals.length) return h+'<p class="hint cuhOff">'+esc(d.off[day] ? cuh_('noMeal')+' · '+d.off[day] : cuh_('restDay'))+(ed && day>=d.today ? ' <button class="linkbtn inline" data-cuh="any|'+day+'">'+esc(cuh_('anyway'))+'</button>' : '')+'</p></div>';
  meals.forEach(function(m){
    var ids=cuhIds_(d, day, m), on=C.pick && C.pick.date===day && C.pick.meal===m, tag=ed ? 'button data-cuh="pick|'+day+'|'+m+'" aria-expanded="'+(!!on)+'"' : 'div';
    var near=day<d.today ? [] : ids.map(function(id){ var s=cuhSoon_(d, id, day, m); return s ? cuhDish_(d, id).name+' · '+cuh_('soon',{ d:orDay_(s) }) : ''; }).filter(Boolean);
    h+='<'+tag+' class="cuhSlot'+(ids.length ? '' : ' gap')+(on ? ' on' : '')+'" data-cuhslot="'+day+'|'+m+'"><span aria-hidden="true">'+CUH_IC[m]+'</span><p><i>'+esc(cuh_(m))+'</i>'+(ids.length ? esc(cuhNames_(d, day, m).join(', ')) : ed ? '＋ '+esc(cuh_('choose')) : '–')+(near.length ? '<small>↻ '+esc(near.join(', '))+'</small>' : '')+'</p>'+(ed && ids.length ? '<b aria-hidden="true">'+(on ? '▴' : '›')+'</b>' : '')+'</'+(ed ? 'button' : 'div')+'>';
    if(on && ed) h+=cuhPickHtml_(d, day, m);
  });
  return h+'</div>';
}
function cuhPickHtml_(d, day, m){
  var C=S.cuh, ids=cuhIds_(d, day, m), nx=cuhAfter_(d, day, m);
  return '<div class="cuhPick" id="cuhPick">'+(ids.length ? '<div class="mdChips cuhOn">'+ids.map(function(id){ var n=cuhDish_(d, id).name; return '<button class="chip on" data-cuh="off|'+esc(id)+'" aria-label="'+esc(cuh_('rmD',{ x:n }))+'">'+esc(n)+' ×</button>'; }).join('')+'</div>' : '')+
    '<input type="text" id="cuhFind" data-cuhin="find" maxlength="60" autocomplete="off" enterkeyhint="done" aria-label="'+esc(cuh_('find'))+'" placeholder="🔎 '+esc(cuh_('find'))+'" value="'+esc(C.f.find||'')+'"><div id="cuhSug">'+cuhSugHtml_()+'</div>'+
    '<div class="btnRow">'+(nx ? '<button class="btn small" data-cuh="pick|'+nx.date+'|'+nx.meal+'">'+esc(cuh_('nextMeal',{ m:cuh_(nx.meal)+(nx.date!==day ? ', '+orDay_(nx.date) : '') }))+' ›</button>' : '')+'<button class="btn small ghost" data-cuh="pickNo">'+esc(cuh_('done'))+'</button></div></div>';
}
/* the next meal with nothing on it, after this one */
function cuhAfter_(d, day, m){ var wk=cuhWk_(day); return cuhGaps_(d, wk, day).filter(function(x){ return x.date>day || CUH_M.indexOf(x.meal)>CUH_M.indexOf(m); })[0]||null; }
/* the dishes to tap: what this meal usually is first, one we had in the last days further down */
function cuhSugHtml_(){
  var C=S.cuh, d=C.d, p=C.pick; if(!d || !p) return '';
  var q=String(C.f.find||'').trim(), low=q.toLowerCase(), ids=cuhIds_(d, p.date, p.meal);
  var L=d.book.filter(function(x){ return !x.off && ids.indexOf(x.id)<0 && (!low || x.name.toLowerCase().indexOf(low)>-1); }).map(function(x){ var s=cuhSoon_(d, x.id, p.date, p.meal), all=x.n.b+x.n.l+x.n.d; return { x:x, s:s, k:(s ? -1000 : 0)+(x.n[p.meal]||0)*10-(all && !x.n[p.meal] ? 5 : 0) }; });
  L.sort(function(a,b){ return b.k-a.k || a.x.name.localeCompare(b.x.name); });
  var h=L.slice(0, low ? 12 : 10).map(function(o){ return '<button class="cuhD" data-cuh="on|'+esc(o.x.id)+'"><b>'+esc(o.x.name)+'</b><small'+(o.s ? ' class="soon"' : '')+'>'+esc(o.s ? '↻ '+cuh_('soon',{ d:orDay_(o.s) }) : cuhAgo_(d, o.x))+'</small></button>'; }).join('');
  if(low && !d.book.some(function(x){ return x.name.trim().toLowerCase()===low; })) h+=(L.length ? '' : '<p class="hint">'+esc(cuh_('noMatch'))+'</p>')+'<div class="cuhNew"><button class="btn small" data-cuh="addD|0">＋ '+esc(cuh_('addD',{ x:q }))+'</button><button class="btn small ghost" data-cuh="addD|1">'+esc(cuh_('addNew'))+'</button></div><p class="hint">'+esc(cuh_('addNewHow'))+'</p>';
  return h || (d.book.length ? '' : '<p class="hint">'+esc(cuh_('noDish'))+'</p>');
}
function cuhMsg_(d, wk){
  var out=[cuh_('msgT',{ d:cuhRange_(wk) })];
  for(var i=0;i<7;i++){ var day=orAddDays_(wk,i), l=cuhMeals_(d, day).filter(function(m){ return cuhIds_(d, day, m).length; }); if(l.length) out.push('\n'+orDay_(day, true)+'\n'+l.map(function(m){ return CUH_IC[m]+' '+cuh_(m)+': '+cuhNames_(d, day, m).join(', '); }).join('\n')); }
  return out.join('\n');
}
/* every dish: when it was last cooked, what it needs the day before and from the market */
function cuhBookHtml_(d, can){
  var C=S.cuh, L=d.book.slice().sort(function(a,b){ return (a.off ? 1 : 0)-(b.off ? 1 : 0) || a.name.localeCompare(b.name); }), on=L.filter(function(x){ return !x.off; }).length;
  return '<details class="card cuhBook" id="cuhBook"'+(C.book ? ' open' : '')+'><summary>📖 '+esc(cuh_('book'))+(on ? ' · '+on : '')+'</summary>'+(L.length ? L.map(function(x){
    var op=C.dish===x.id && can, sub=[x.off ? cuh_('dOffT') : cuhAgo_(d, x), x.prep ? '🌙 '+x.prep : '', x.needs.length ? '🛒 '+x.needs.join(', ') : ''].filter(Boolean).join(' · ');
    var h='<'+(can ? 'button data-cuh="dish|'+esc(x.id)+'" aria-expanded="'+op+'"' : 'div')+' class="mdTipRow tcRow cuhBk'+(x.off ? ' off' : '')+'" data-cuhdish="'+esc(x.id)+'"><p>'+esc(x.name)+(x.isNew ? ' ✨' : '')+'<small>'+esc(sub)+'</small></p>'+(can ? '<span class="cnhGo">'+(op ? '▴' : esc(cuh_('edit'))+' ›')+'</span>' : '')+'</'+(can ? 'button' : 'div')+'>';
    if(op){ var inp=function(k, lbl, ph, max){ return '<label class="f" for="cuhD_'+k+'">'+esc(cuh_(lbl))+'</label><input type="text" id="cuhD_'+k+'" data-cuhin="d_'+k+'" maxlength="'+max+'" autocomplete="off" placeholder="'+(ph ? esc(cuh_(ph)) : '')+'" value="'+esc(C.f['d_'+k]||'')+'">'; };
      h+='<div class="cuhDF" id="cuhDF">'+inp('name','dName','',60)+inp('prep','dPrep','dPrepPh',120)+inp('needs','dNeeds','dNeedsPh',300)+'<p class="hint">'+esc(cuh_('dNeedsHow'))+'</p><div class="btnRow"><button class="btn small" data-cuh="dSave">'+esc(cuh_('save'))+'</button><button class="btn small ghost" data-cuh="dish|'+esc(x.id)+'">'+esc(cuh_('cancel'))+'</button></div><button class="linkbtn inline" data-cuh="dOff|'+esc(x.id)+'">'+esc(cuh_(x.off ? 'dOn' : 'dOff'))+'</button></div>'; }
    return h; }).join('') : '<p class="hint">'+esc(cuh_('bookNone'))+'</p>')+'</details>';
}
/* on Weekly schedules, under the cooking schedule: the week's menu, once the kitchen shows it (getDuty's menu — dish names only) */
function cuhStaffMenuHtml_(menu){
  var days=Object.keys(menu||{}).sort(); if(!days.length) return '';
  return '<section class="card cuhStaff" id="cuhStaff"><h3>🍲 '+esc(cuh_('sTitle'))+'</h3>'+days.map(function(day){ return '<div class="cuhDay'+(day===todayStr() ? ' today' : '')+'"><h4>'+esc(orDay_(day))+(day===todayStr() ? ' <span>'+esc(cuh_('wasToday'))+'</span>' : '')+'</h4>'+CUH_M.filter(function(m){ return menu[day][m]; }).map(function(m){ return '<p class="cuhLine"><span aria-hidden="true">'+CUH_IC[m]+'</span><span><i>'+esc(cuh_(m))+'</i> '+esc(menu[day][m].join(', '))+'</span></p>'; }).join('')+'</div>'; }).join('')+'</section>';
}

/* ---------- taps and typing ---------- */
function cuhList_(v){ return String(v||'').split(/[,\n،，、;]+/).map(function(x){ return x.trim(); }).filter(Boolean); }
function cuhTo_(id, box){ setTimeout(function(){ var el=document.getElementById(id); if(el) el.scrollIntoView({ block:box||'start' }); }, 40); }
function cuhBuy_(names){
  var now=new Date().toISOString(); cuhDo_('buy',{ names:names },function(d){ names.forEach(function(n){ if(!d.buy.some(function(b){ return !b.done && b.name.toLowerCase()===n.toLowerCase(); })) d.buy.push({ id:'', name:n, byName:S.me.name||'', at:now, done:'' }); d.usual=d.usual.filter(function(u){ return u.toLowerCase()!==n.toLowerCase(); }); }); });
}
function cuhMeal_(ids, add){
  var p=S.cuh.pick; S.cuh.f.find='';
  cuhDo_('meal',{ date:p.date, meal:p.meal, ids:ids, add:add||null },function(d){
    if(add){ var old=d.book.filter(function(x){ return x.name.trim().toLowerCase()===add.name.toLowerCase(); })[0];   // a dish written in shows at once, under the id it will keep
      if(old) old.off=false; else { old={ id:add.id, name:add.name, prep:'', needs:[], isNew:add.isNew, off:false, last:'', n:{ b:0, l:0, d:0 } }; d.book.push(old); }
      ids=ids.filter(function(id){ return id!==old.id; }).concat([old.id]); }
    (d.menu[p.date]=d.menu[p.date]||{})[p.meal]=ids;
  });
}
function cuhGoTab_(tab){ S.mmTab=tab; S.mmTabTouched=true; if(typeof mmTabKeep_==='function') mmTabKeep_(tab); }
document.addEventListener('toggle', function(e){ var x=e.target; if(!x || !x.id) return; if(x.id==='cuhYear' && !!S.cuh.year!==x.open){ S.cuh.year=x.open; if(x.open) render(); } if(x.id==='cuhBook') S.cuh.book=x.open; }, true);
document.addEventListener('input', function(e){
  var k=e.target.getAttribute && e.target.getAttribute('data-cuhin'); if(!k) return;
  var C=S.cuh; if(k.indexOf('ck|')===0){ var c=C.list && C.list[Number(k.slice(3))]; if(c) c.name=e.target.value; return; }
  C.f[k]=e.target.value;
  if(k==='find'){ var s=document.getElementById('cuhSug'); if(s) s.innerHTML=cuhSugHtml_(); }
});
document.addEventListener('keydown', function(e){
  if(e.key!=='Enter' || !e.target.getAttribute || e.isComposing) return; var k=e.target.getAttribute('data-cuhin'); if(!k) return;
  var go={ buy:'buyGo', note:'noteSave', d_name:'dSave', d_prep:'dSave', d_needs:'dSave' }[k];
  if(k==='find'){ var one=document.querySelector('#cuhSug [data-cuh^="on|"]'), nw=document.querySelector('#cuhSug [data-cuh="addD|0"]'); (nw || one) && String(S.cuh.f.find||'').trim() && (nw || one).click(); e.preventDefault(); return; }
  if(go){ e.preventDefault(); var b=document.querySelector('[data-cuh="'+go+'"]'); if(b) b.click(); }
});
document.addEventListener('click', function(e){
  var b=e.target.closest && e.target.closest('[data-cuh]'); if(!b || b.disabled) return;
  var a=b.getAttribute('data-cuh').split('|'), op=a[0], C=S.cuh, d=C.d;
  if(op==='retry'){ C.err=''; render(); return; }
  if(!d) return; gpTap();
  var dish=function(id){ return d.book.filter(function(x){ return x.id===id; })[0]; }, item=function(id){ return d.buy.filter(function(x){ return x.id===id; })[0]; }, scroll=function(id){ cuhTo_(id,'center'); };
  if(op==='goMenu'){ cuhGoTab_('cumenu'); C.week=a[1]; C.pick=null; render(); window.scrollTo(0,0); }
  else if(op==='pickT'){ cuhGoTab_('cumenu'); C.week=cuhWk_(a[1]); C.pick={ date:a[1], meal:a[2] }; C.f.find=''; render(); scroll('cuhPick'); }
  else if(op==='to') cuhTo_(a[1]);
  else if(op==='heads'){ cuhGoTab_('kfin'); S.kf.sub='bud'; render(); window.scrollTo(0,0); }
  else if(op==='spent'){ cuhGoTab_('kfin'); S.kf.sub='exp'; render(); window.scrollTo(0,0); }
  else if(op==='sched') schedOpen_('kitchen', false, 'ministry');
  else if(op==='wk'){ C.week=a[1]; C.pick=null; C.note=false; render(); }
  else if(op==='gone'){ C.gone=true; render(); }
  else if(op==='any'){ C.any[a[1]]=true; render(); }
  else if(op==='pick'){ var same=C.pick && C.pick.date===a[1] && C.pick.meal===a[2]; C.pick=same ? null : { date:a[1], meal:a[2] }; C.f.find=''; render(); if(C.pick) scroll('cuhPick'); }
  else if(op==='pickNo'){ C.pick=null; render(); }
  else if(op==='on' && C.pick) cuhMeal_(cuhIds_(d, C.pick.date, C.pick.meal).concat([a[1]]));
  else if(op==='off' && C.pick) cuhMeal_(cuhIds_(d, C.pick.date, C.pick.meal).filter(function(id){ return id!==a[1]; }));
  else if(op==='addD' && C.pick) cuhMeal_(cuhIds_(d, C.pick.date, C.pick.meal).slice(), { id:'ds'+Date.now().toString(36)+Math.random().toString(36).slice(2,8), name:String(C.f.find||'').trim(), isNew:a[1]==='1' });
  else if(op==='copyW') cuhDo_('copy',{ week:C.week||d.week }, null, function(r){ showMsg(cuh_('copied',{ n:r.added })); });
  else if(op==='pub') cuhDo_('pub',{ week:a[1], on:!d.pub[a[1]] },function(x){ if(x.pub[a[1]]) delete x.pub[a[1]]; else x.pub[a[1]]={}; });
  else if(op==='copy') gpCopyText_(document.getElementById('cuhMsgTx').textContent);
  else if(op==='share'){ try{ navigator.share({ text:document.getElementById('cuhMsgTx').textContent }).catch(function(){}); }catch(er){} }
  else if(op==='note'){ C.note=a[1]; delete C.f.note; render(); var ni=document.getElementById('cuhNoteIn'); if(ni) ni.focus({ preventScroll:true }); }
  else if(op==='noteLast'){ C.f.note=((d.notes[orAddDays_(C.note,-7)]||{}).text)||''; render(); }
  else if(op==='noteNo'){ C.note=false; delete C.f.note; render(); }
  else if(op==='noteSave'){ var w=C.note, tx=C.f.note!=null ? C.f.note.trim() : ((d.notes[w]||{}).text||''); C.note=false; delete C.f.note; cuhDo_('note',{ week:w, text:tx },function(x){ if(tx) x.notes[w]={ text:tx }; else delete x.notes[w]; }); }
  else if(op==='buyGo'){ var l=cuhList_(C.f.buy), bi=document.getElementById('cuhBuyIn'); if(!l.length){ if(bi) bi.focus(); return; } C.f.buy=''; cuhBuy_(l.slice(0,20)); }
  else if(op==='buyAdd') cuhBuy_([decodeURIComponent(a[1])]);
  else if(op==='all'){ C.all=true; render(); }
  else if(op==='buyTick'){ var it=item(a[1]); if(!it || !a[1]) return; cuhDo_('buyTick',{ id:a[1], on:!it.done },function(){ it.done=it.done ? '' : new Date().toISOString(); it.doneByName=S.me.name||''; }); }
  else if(op==='buyDel'){ if(a[1]) cuhDo_('buyDel',{ id:a[1] },function(x){ x.buy=x.buy.filter(function(y){ return y.id!==a[1]; }); }); }
  else if(op==='check'){ var was=!!d.ticks[a[1]]; cuhDo_('check',{ id:a[1], on:!was },function(x){ if(was) delete x.ticks[a[1]]; else x.ticks[a[1]]={ byName:S.me.name||'' }; }); if(!was && d.checks.every(function(c){ return d.ticks[c.id]; }) && typeof gpConfetti==='function') gpConfetti(document.getElementById('cuhChecks')); }
  else if(op==='ckEdit'){ C.list=d.checks.map(function(c){ return { id:c.id, name:c.name }; }); render(); }
  else if(op==='ckAdd'){ C.list.push({ id:'', name:'' }); render(); var ls=document.querySelectorAll('[data-cuhin^="ck|"]'); if(ls.length) ls[ls.length-1].focus(); }
  else if(op==='ckDel'){ C.list.splice(Number(a[1]),1); render(); }
  else if(op==='ckNo'){ C.list=null; render(); }
  else if(op==='ckSave'){ var L=C.list; C.list=null; cuhDo_('checks',{ list:L.map(function(c){ return { id:c.id, name:c.name }; }) }); }
  else if(op==='dish'){ var x=dish(a[1]); if(!x) return; C.dish=C.dish===a[1] ? '' : a[1]; C.f.d_name=x.name; C.f.d_prep=x.prep; C.f.d_needs=x.needs.join(', '); render(); }
  else if(op==='dSave'){ var nm=String(C.f.d_name||'').trim(); if(!nm){ showMsg(cuh_('e_no_name')); return; } cuhDo_('dish',{ id:C.dish, name:nm, prep:C.f.d_prep, needs:cuhList_(C.f.d_needs) }, null, function(){ C.dish=''; showMsg(cuh_('saved')); }); }
  else if(op==='dOff'){ var y=dish(a[1]); if(!y || (!y.off && !gpAsk_(cuh_('dOffQ',{ x:y.name })))) return; C.dish=''; cuhDo_('dishOff',{ id:a[1], on:!y.off }); }
});
