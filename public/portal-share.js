/* ==================== One team, two campuses (30 Dec 2026, Andrew) ====================
   "Sharing teams throughout both campuses … hey, can you take this team for these dates? … being able to see where the campuses are at and where the
   teams are going" — "I'm thinking maybe the portal would be the best way for the collaboration thing". The portal's staff side draws it here; the
   applicant's small card is portal.html's own (stopCardHtml_). Server: api.js "One team, two campuses" (teamShareBoard, teamShareDo).
   In beta (part `shareteams`): everything stands aside unless the staff boot says shareOn.
   - **Teams tab** (shrTabHtml_): what our other campus asks us (Yes / other dates / not this time), and Applications | Both campuses — the calendar, four
     weeks, a lane a campus, dashed while it is only asked. A tap on a team opens it under the calendar, a team added by hand in the GP app too.
   - **A team's record → Overview** (shrRecHtml_): Share with the other campus (split their dates, or add days, and a note), where it stands, and once
     they said yes the team at both: beds, schedule, how they travel, notes between the campuses (shrTeamHtml_).
   - portal.html?share=<id> (a phone notification, the GP app's line) opens that one. Words {en, km} in SHR_TX, the Khmer a draft. One listener on the
     document: data-sht="op|…"; its state is P.sht. Its few styles are at the end. */
var SHR_TX={
  both:{en:'Both campuses',km:'មូលដ្ឋានទាំងពីរ'}, bothS:{en:'Both',km:'ទាំងពីរ'}, siemreap:{en:'Siem Reap',km:'សៀមរាប'}, poipet:{en:'Poipet',km:'ប៉ោយប៉ែត'}, title:{en:'Teams at both campuses',km:'ក្រុមនៅមូលដ្ឋានទាំងពីរ'},
  loading:{en:'Loading…',km:'កំពុងផ្ទុក…'}, failed:{en:'This didn’t load. Check your connection.',km:'មិនអាចផ្ទុកបានទេ។ សូមពិនិត្យអ៊ីនធឺណិត។'}, retry:{en:'Try again',km:'ព្យាយាមម្តងទៀត'}, notSaved:{en:'Not saved. Try again.',km:'មិនបានរក្សាទុកទេ។ សូមព្យាយាមម្តងទៀត។'},
  share:{en:'Share with {c}',km:'ចែករំលែកជាមួយ{c}'}, shareH:{en:'Ask {c} to host {n}',km:'សុំឲ្យ{c}ទទួល {n}'}, split:{en:'Split their dates',km:'បែងចែកថ្ងៃ'}, add:{en:'Add days',km:'បន្ថែមថ្ងៃ'},
  splitSub:{en:'The same nights in all. Pick the day they move.',km:'ចំនួនយប់សរុបដដែល។ ជ្រើសថ្ងៃដែលពួកគេផ្លាស់ទី។'}, addSub:{en:'Extra nights at {c}.',km:'យប់បន្ថែមនៅ{c}។'}, first:{en:'{c} first',km:'{c}មុន'}, before:{en:'Before {c}',km:'មុន{c}'}, after:{en:'After {c}',km:'ក្រោយ{c}'},
  moveDay:{en:'They move on',km:'ពួកគេផ្លាស់ទីនៅ'}, howMany:{en:'Nights at {c}',km:'ចំនួនយប់នៅ{c}'}, n1:{en:'1 night',km:'១ យប់'}, nN:{en:'{n} nights',km:'{n} យប់'}, ppl:{en:'{n} people',km:'{n} នាក់'}, less:{en:'Fewer',km:'តិចជាង'}, more:{en:'More',km:'ច្រើនជាង'},
  noteL:{en:'A note to {c}',km:'សារទៅ{c}'}, noteP:{en:'Can you take this team for these dates?',km:'តើអ្នកអាចទទួលក្រុមនេះនៅថ្ងៃទាំងនេះបានទេ?'}, send:{en:'Ask {c}',km:'សួរ{c}'}, cancel:{en:'Cancel',km:'បោះបង់'},
  onlyYes:{en:'Our own dates change only when {c} says yes.',km:'ថ្ងៃរបស់យើងផ្លាស់ប្តូរតែពេល{c}យល់ព្រម។'}, outH:{en:'Outside our new dates:',km:'នៅក្រៅថ្ងៃថ្មីរបស់យើង៖'}, outNone:{en:'Nothing we planned falls outside our new dates.',km:'គ្មានអ្វីដែលយើងបានគ្រោងនៅក្រៅថ្ងៃថ្មីទេ។'},
  outV1:{en:'1 visit',km:'ការទៅ ១'}, outVN:{en:'{n} visits',km:'ការទៅ {n}'}, outB:{en:'{n} beds booked for {x}',km:'គ្រែ {n} បានកក់សម្រាប់ {x}'}, outYes:{en:'Still planned outside our dates. Move it or take it off:',km:'នៅតែគ្រោងនៅក្រៅថ្ងៃរបស់យើង។ សូមប្តូរ ឬដកចេញ៖'},
  asked:{en:'Asked {c}, no answer yet',km:'បានសួរ{c} មិនទាន់ឆ្លើយ'}, teamAsked:{en:'The team asked to visit {c}. No answer yet',km:'ក្រុមបានសុំទៅ{c}។ មិនទាន់ឆ្លើយ'}, back:{en:'Take it back',km:'ដកសំណើវិញ'}, backQ:{en:'Take the request back?',km:'ដកសំណើវិញឬ?'}, weKeep:{en:'If they say yes, we keep {d}',km:'បើពួកគេយល់ព្រម យើងរក្សា {d}'},
  offered:{en:'{c} offers other dates',km:'{c}ស្នើថ្ងៃផ្សេង'}, take:{en:'These dates are fine',km:'ថ្ងៃទាំងនេះល្អ'}, leave:{en:'No, leave it',km:'ទេ ទុកវាចោល'}, waitUs:{en:'We offered other dates. They haven’t answered yet',km:'យើងបានស្នើថ្ងៃផ្សេង។ ពួកគេមិនទាន់ឆ្លើយ'},
  no:{en:'{c} can’t host them this time',km:'{c}មិនអាចទទួលពួកគេលើកនេះទេ'}, noUs:{en:'We said not this time',km:'យើងបាននិយាយថា មិនមែនលើកនេះទេ'}, again:{en:'Ask again',km:'សួរម្តងទៀត'}, change:{en:'Change our answer',km:'ប្តូរចម្លើយ'},
  asksH:{en:'Can we host them?',km:'តើយើងអាចទទួលពួកគេបានទេ?'}, askFrom:{en:'{c} asks',km:'{c}សួរ'}, askTeam:{en:'The team asks. They come to {c} too',km:'ក្រុមជាអ្នកសុំ។ ពួកគេមក{c}ផងដែរ'}, free:{en:'{n} beds free those nights',km:'គ្រែទំនេរ {n} នៅយប់ទាំងនោះ'}, freeShort:{en:'Only {n} beds free those nights',km:'មានគ្រែទំនេរតែ {n} នៅយប់ទាំងនោះ'}, others:{en:'Also here then: {x}',km:'នៅទីនេះដែរពេលនោះ៖ {x}'}, noOthers:{en:'No other team here then',km:'គ្មានក្រុមផ្សេងនៅទីនេះពេលនោះទេ'}, focus:{en:'They would like: {x}',km:'ពួកគេចង់៖ {x}'},
  yes:{en:'Yes, we’ll host them',km:'បាទ/ចាស យើងទទួលពួកគេ'}, other:{en:'Offer other dates',km:'ស្នើថ្ងៃផ្សេង'}, not:{en:'Not this time',km:'មិនមែនលើកនេះទេ'}, sendOffer:{en:'Send these dates',km:'ផ្ញើថ្ងៃទាំងនេះ'}, sayNo:{en:'Send',km:'ផ្ញើ'}, whyL:{en:'A line for them (they and the team read it)',km:'សារខ្លីសម្រាប់ពួកគេ (ពួកគេ និងក្រុមនឹងអាន)'}, from:{en:'From',km:'ពី'}, to:{en:'To',km:'ដល់'},
  okAsk:{en:'Asked. {c} gets an alert',km:'បានសួរហើយ។ {c}ទទួលបានដំណឹង'}, okYes:{en:'They’re coming! Now their beds and schedule',km:'ពួកគេនឹងមក! ឥឡូវរៀបចំគ្រែ និងកាលវិភាគ'}, okAns:{en:'Sent. {c} gets an alert',km:'បានផ្ញើ។ {c}ទទួលបានដំណឹង'}, okBack:{en:'Taken back',km:'បានដកវិញ'}, saved:{en:'Saved',km:'បានរក្សាទុក'},
  yesH:{en:'Going to both campuses',km:'ទៅមូលដ្ឋានទាំងពីរ'}, beds:{en:'{a} of {b} beds booked',km:'បានកក់គ្រែ {a} ក្នុងចំណោម {b}'}, bedsAll:{en:'{a} beds booked',km:'បានកក់គ្រែ {a}'}, bedsNo:{en:'No beds booked yet',km:'មិនទាន់កក់គ្រែ'}, s_done:{en:'Outreach schedule sent',km:'បានផ្ញើកាលវិភាគបេសកកម្ម'}, s_changed:{en:'Outreach schedule changed, not sent again yet',km:'កាលវិភាគបានប្តូរ មិនទាន់ផ្ញើម្តងទៀត'}, s_draft:{en:'Outreach schedule started, not sent',km:'បានចាប់ផ្តើមកាលវិភាគ មិនទាន់ផ្ញើ'}, s_no:{en:'No outreach schedule yet',km:'មិនទាន់មានកាលវិភាគបេសកកម្ម'},
  travel:{en:'Travel',km:'ធ្វើដំណើរ'}, travelNo:{en:'How do they get there?',km:'តើពួកគេទៅដោយរបៀបណា?'}, setTravel:{en:'Plan it',km:'រៀបចំ'}, edit:{en:'Change',km:'ប្តូរ'}, tDate:{en:'Day',km:'ថ្ងៃ'}, tTime:{en:'Time',km:'ម៉ោង'}, tHow:{en:'How',km:'ដោយ'}, tHowP:{en:'Van from Siem Reap',km:'រថយន្តពីសៀមរាប'}, tWho:{en:'Who drives',km:'អ្នកណាបើក'}, drives:{en:'{x} drives',km:'{x} បើក'}, save:{en:'Save',km:'រក្សាទុក'},
  notes:{en:'Notes between campuses',km:'សាររវាងមូលដ្ឋាន'}, notesNo:{en:'What should the other campus know about them?',km:'តើមូលដ្ឋានមួយទៀតគួរដឹងអ្វីអំពីពួកគេ?'}, noteIn:{en:'Write to {c}…',km:'សរសេរទៅ{c}…'}, sendN:{en:'Send',km:'ផ្ញើ'}, open:{en:'Open application',km:'បើកពាក្យសុំ'}, cant:{en:'We can’t after all',km:'យើងមិនអាចទទួលវិញទេ'}, cantQ:{en:'Tell them you can’t host this team? It comes off our teams here.',km:'ប្រាប់ពួកគេថាអ្នកមិនអាចទទួលក្រុមនេះទេ? វានឹងចេញពីបញ្ជីក្រុមរបស់យើង។'}, datesHint:{en:'To change our days, change the team’s own dates.',km:'ដើម្បីប្តូរថ្ងៃរបស់យើង សូមកែក្រុមនៅក្នុងបញ្ជីក្រុម។'},
  weeks:{en:'{a} – {b}',km:'{a} – {b}'}, prev:{en:'Four weeks back',km:'បួនសប្តាហ៍មុន'}, next:{en:'Four weeks on',km:'បួនសប្តាហ៍បន្ទាប់'}, today:{en:'Today',km:'ថ្ងៃនេះ'}, noneW:{en:'No teams in these weeks',km:'គ្មានក្រុមក្នុងសប្តាហ៍ទាំងនេះទេ'}, dashed:{en:'A dashed bar is still being asked.',km:'របារដាច់ៗ គឺកំពុងសួរនៅឡើយ។'}, listH:{en:'Teams in these weeks',km:'ក្រុមក្នុងសប្តាហ៍ទាំងនេះ'}, pend:{en:'pending',km:'កំពុងរង់ចាំ'}, st_asked:{en:'asked',km:'បានសួរ'},
  err_already:{en:'They are asked already.',km:'បានសួររួចហើយ។'}, err_overlap:{en:'Those days are still ours. Split the dates instead.',km:'ថ្ងៃទាំងនោះនៅជារបស់យើង។ សូមបែងចែកថ្ងៃវិញ។'}, err_bad_dates:{en:'Check the dates.',km:'សូមពិនិត្យថ្ងៃ។'}, err_no_dates:{en:'Give the team its dates first.',km:'សូមដាក់ថ្ងៃឲ្យក្រុមជាមុនសិន។'}, err_been:{en:'They have been there already.',km:'ពួកគេបានទៅទីនោះហើយ។'}, err_not_authorized:{en:'Only Outreach Teams can change this.',km:'មានតែផ្នែកក្រុមបេសកកម្មទេដែលអាចប្តូរបាន។'}, err_said_yes:{en:'It is a yes already.',km:'បានយល់ព្រមរួចហើយ។'}
};
function shr_(k, v){ var x=SHR_TX[k]||{ en:k }, s=LANG==='km' && x.km ? x.km : x.en; Object.keys(v||{}).forEach(function(i){ s=s.split('{'+i+'}').join(v[i]); }); return s; }
function shrOther_(c){ return c==='poipet' ? 'siemreap' : 'poipet'; }
function shrN_(a, b){ var n=Math.round((Date.parse(b)-Date.parse(a))/864e5); return n===1 ? shr_('n1') : shr_('nN',{n:n}); }
function shrAdd_(iso, n){ var d=new Date(iso+'T00:00:00Z'); d.setUTCDate(d.getUTCDate()+n); return d.toISOString().slice(0,10); }
function shrDay_(iso, noMonth){ try { return new Date(iso+'T00:00:00Z').toLocaleDateString(LANG==='km' ? 'km-KH' : 'en-GB', noMonth ? { day:'numeric', timeZone:'UTC' } : { day:'numeric', month:'short', timeZone:'UTC' }); } catch(e){ return iso; } }
function shrRange_(a, b){ return a && b ? shrDay_(a, a.slice(0,7)===b.slice(0,7) && LANG!=='km')+(LANG==='km' ? ' – ' : '–')+shrDay_(b) : ''; }
function shrSt_(){ var k=((P.auth && P.auth.user)||''); if(!P.sht || P.sht.key!==k) P.sht={ key:k, d:null, err:'', loading:false, busy:false, camp:'all', at:'', sel:'', form:null, ans:null, hand:null, msg:{}, open:{} }; return P.sht; }
function shrLoad_(force){
  var T=shrSt_(); if(T.loading || (!force && (T.d || T.err))) return; T.loading=true;
  var bad=function(){ T.loading=false; if(!T.d) T.err='load'; if(document.querySelector('[data-shon]')) render(); };
  run('teamShareBoard',[P.auth.user, P.auth.pin],function(d){ if(!(d && d.ok && d.shares && d.run && d.teams)){ if(d && d.err==='not_authorized'){ T.loading=false; T.err='no'; return; } return bad(); } T.loading=false; T.d=d; T.err=''; shrTakeWant_(T); if(document.querySelector('[data-shon]')) render(); }, bad);
}
var _shrHere=false;
function shrBind_(){
  var on=!!document.querySelector('[data-shon]'); if(!on){ _shrHere=false; return; }
  if(!_shrHere){ _shrHere=true; shrLoad_(!!shrSt_().d); } else shrLoad_();
  var go=P.sht.goTo; if(go && P.sht.d){ P.sht.goTo=''; setTimeout(function(){ var el=document.querySelector('[data-shask="'+go+'"]')||document.getElementById('shrPick'); if(el) el.scrollIntoView({ block:'start' }); }, 40); }
}
function shrOf_(tripId){ return ((shrSt_().d||{}).shares||[]).filter(function(x){ return x.trip===tripId || x.stop===tripId; })[0]||null; }
function shrRuns_(c){ var d=shrSt_().d; return !!d && d.run.indexOf(c)>-1; }
function shrDo_(op, q, msg, after){
  var T=shrSt_(); if(T.busy) return; T.busy=true; render();
  run('teamShareDo',[P.auth.user, P.auth.pin, op, q],function(d){ T.busy=false; if(!(d && d.ok)){ showMsg(SHR_TX['err_'+(d && d.err)] ? shr_('err_'+d.err) : shr_('notSaved')); render(); return; } T.d=d; if(after) after(d); if(msg) showMsg(msg); render(); }, function(){ T.busy=false; showMsg(shr_('notSaved')); render(); });
}
/* a yes or a split changes the teams themselves: their records are asked again */
function shrRefresh_(){ boot_(); }

/* ---------- on a team ---------- */
function shrDates_(a, b){ return '<b>'+esc(shrRange_(a,b))+'</b> · '+esc(shrN_(a,b)); }
function shrHalf_(c, a, b, q){ return '<div class="shStop '+(c==='poipet' ? 'pp' : 'sr')+(q ? ' q' : '')+'"><i aria-hidden="true"></i><span>'+esc(shr_(c))+'</span><span>'+shrDates_(a,b)+'</span></div>'; }
/* tr: {id, name, campus, from, to, shareOf} */
function shrOnTeamHtml_(tr, where){
  var T=shrSt_(), x=T.d && shrOf_(tr.id); if(!tr.from || !tr.to || tr.status==='cancelled') return '';
  var h='<div class="shOn" data-shon="'+esc(tr.id)+'">', other=shrOther_(tr.campus);
  if(!T.d) return h+'</div>';
  if(T.form && T.form.trip===tr.id) return h+shrFormHtml_(tr)+'</div>';
  if(!x) return h+(!tr.shareOf && shrRuns_(tr.campus) && tr.to>T.d.today ? '<button class="btn ghost small" data-sht="form|'+esc(tr.id)+'">↔ '+esc(shr_('share',{c:shr_(other)}))+'</button>' : '')+'</div>';
  return h+shrStateHtml_(x, tr, where)+'</div>';
}
function shrStateHtml_(x, tr, where){
  var T=shrSt_(), c=shr_(x.to), me=esc(x.id), h='';
  if(x.st==='yes'){ var open=T.open[x.id]; if(where==='page') return shrTeamHtml_(x);
    return '<button type="button" class="shLine yes" data-sht="open|'+me+'" aria-expanded="'+!!open+'"><span>↔ '+esc(shr_('yesH'))+'<small>'+esc(shrOrder_(x).map(function(p){ return shr_(p.c)+' '+shrRange_(p.a,p.b); }).join(' → '))+'</small></span><i aria-hidden="true">'+(open ? '▴' : '▾')+'</i></button>'+(open ? shrTeamHtml_(x) : ''); }
  if(x.st==='asked'){
    if(x.mayAnswer && !x.mayAsk) return shrAskHtml_(x);
    h='<div class="shLine q"><span>↔ '+esc(shr_(x.via==='team' ? 'teamAsked' : 'asked',{c:c}))+'<small>'+esc(shrRange_(x.dates.from,x.dates.to)+' · '+shrN_(x.dates.from,x.dates.to))+(x.keep ? '<br>'+esc(shr_('weKeep',{d:shrRange_(x.keep.from,x.keep.to)})) : '')+'</small></span>'+(x.mayAsk ? '<button class="linkbtn inline" data-sht="back|'+me+'">'+esc(shr_('back'))+'</button>' : '')+'</div>';
    return h;
  }
  if(x.st==='offered'){
    h='<div class="shAsk" data-shask="'+me+'"><b>'+esc(x.mayAsk ? shr_('offered',{c:c}) : shr_('waitUs'))+'</b>'+shrHalf_(x.to, x.offer.from, x.offer.to, true)+(x.keep ? shrHalf_(x.from, x.keep.from, x.keep.to) : '')+(x.ans && x.ans.note ? '<p class="shSay">“'+esc(x.ans.note)+'”</p>' : '')+(x.mayAsk ? shrOutHtml_(x.loses, false) : '');
    if(x.mayAsk) h+='<div class="shActs"><button class="btn small" data-sht="take|'+me+'"'+(T.busy?' disabled':'')+'>'+esc(shr_('take'))+'</button><button class="btn small ghost" data-sht="back|'+me+'">'+esc(shr_('leave'))+'</button></div>';
    return h+'</div>';
  }
  h='<div class="shLine"><span>↔ '+esc(x.mayAsk || !x.mayAnswer ? shr_('no',{c:c}) : shr_('noUs'))+(x.ans && x.ans.note ? '<small>“'+esc(x.ans.note)+'”</small>' : '')+'</span>';
  if(x.mayAsk && tr && !tr.shareOf) h+='<button class="linkbtn inline" data-sht="form|'+esc(x.trip)+'">'+esc(shr_('again'))+'</button>';
  else if(x.mayAnswer) h+='<button class="linkbtn inline" data-sht="ansYes|'+me+'">'+esc(shr_('yes'))+'</button>';
  return h+'</div>';
}
/* ---------- asking: split their dates, or add days ---------- */
function shrTeam_(id){ var T=shrSt_(); return ((T.d||{}).teams||[]).filter(function(t){ return t.id===id; })[0]||null; }
function shrFormNew_(id){
  var T=shrSt_(), t=shrTeam_(id); if(!t) return null; var today=T.d.today, n=Math.round((Date.parse(t.to)-Date.parse(t.from))/864e5), here=t.from<=today, can=n>=2 && shrAdd_(t.to,-1)>today;
  return { trip:id, how:can ? 'split' : 'add', when:'after', day:shrAdd_(t.from, Math.max(1, Math.ceil(n*0.6))), nights:Math.min(5, Math.max(2, Math.round(n/2))), note:shr_('noteP'), can:can, here:here, out:null };
}
function shrFormDates_(F, t){
  var today=shrSt_().d.today;
  if(F.how==='split'){ var lo=shrAdd_(t.from,1), hi=shrAdd_(t.to,-1); if(F.here && lo<today) lo=today; F.lo=lo; F.hi=hi; if(F.day<lo) F.day=lo; if(F.day>hi) F.day=hi; if(F.here) F.when='after';
    return F.when==='after' ? { home:[t.from,F.day], stop:[F.day,t.to] } : { home:[F.day,t.to], stop:[t.from,F.day] }; }
  if(F.when==='before' && shrAdd_(t.from,-F.nights)<today) F.when='after';
  return { home:[t.from,t.to], stop:F.when==='after' ? [t.to, shrAdd_(t.to,F.nights)] : [shrAdd_(t.from,-F.nights), t.from] };
}
function shrFormHtml_(tr){
  var T=shrSt_(), F=T.form, t=shrTeam_(tr.id)||tr, other=shrOther_(t.campus), D=shrFormDates_(F, t), o=shr_(other), us=shr_(t.campus);
  var seg=function(k, L){ return '<div class="evenSeg shSeg" role="group">'+L.map(function(x){ return '<button type="button" class="shB'+(F[k]===x[0]?' on':'')+'" aria-pressed="'+(F[k]===x[0])+'" data-sht="set|'+k+'|'+x[0]+'"'+(x[2]?' disabled':'')+'>'+esc(x[1])+'</button>'; }).join('')+'</div>'; };
  var h='<div class="shForm" id="shForm"><b>'+esc(shr_('shareH',{c:o, n:t.name}))+'</b>'+seg('how',[['split',shr_('split'),!F.can],['add',shr_('add')]])+'<p class="hint">'+esc(F.how==='split' ? shr_('splitSub') : shr_('addSub',{c:o}))+'</p>';
  var step=function(k, label, val){ return '<div class="shStep"><span>'+esc(label)+'</span><button type="button" class="shArr" data-sht="step|'+k+'|-1" aria-label="'+esc(shr_('less'))+'">−</button>'+val+'<button type="button" class="shArr" data-sht="step|'+k+'|1" aria-label="'+esc(shr_('more'))+'">＋</button></div>'; };
  if(F.how==='split') h+=seg('when',[['after',shr_('first',{c:us})],['before',shr_('first',{c:o}),F.here]])+step('day', shr_('moveDay'), '<input type="date" id="shMove" data-shti="day" aria-label="'+esc(shr_('moveDay'))+'" min="'+F.lo+'" max="'+F.hi+'" value="'+F.day+'">');
  else h+=seg('when',[['before',shr_('before',{c:us}),shrAdd_(t.from,-F.nights)<T.d.today],['after',shr_('after',{c:us})]])+step('nights', shr_('howMany',{c:o}), '<b id="shNights">'+F.nights+'</b>');
  var halves=[[t.campus,D.home],[other,D.stop]].sort(function(a,b){ return a[1][0]<b[1][0] ? -1 : a[1][0]>b[1][0] ? 1 : a[1][1]<b[1][1] ? -1 : 1; });
  h+='<div class="shHalves" id="shHalves" aria-live="polite">'+halves.map(function(x){ return shrHalf_(x[0], x[1][0], x[1][1], x[0]===other); }).join('')+'</div>';
  if(F.how==='split'){ var key=F.when+F.day; if(F.outKey!==key){ F.outKey=key; F.out=null; clearTimeout(window._shrChk); window._shrChk=setTimeout(function(){ shrCheck_(key); }, 350); } h+=F.out ? shrOutHtml_(F.out, true) : ''; h+='<p class="hint">'+esc(shr_('onlyYes',{c:o}))+'</p>'; }
  h+='<label class="f" for="shNote">'+esc(shr_('noteL',{c:o}))+'</label><textarea id="shNote" data-shti="note" rows="2" maxlength="400">'+esc(F.note)+'</textarea>';
  return h+'<div class="shActs"><button class="btn small" data-sht="ask" id="shSend"'+(T.busy?' disabled':'')+'>'+esc(shr_('send',{c:o}))+'</button><button class="btn small ghost" data-sht="close">'+esc(shr_('cancel'))+'</button></div></div>';
}
function shrAskQ_(){ var F=shrSt_().form, D=shrFormDates_(F, shrTeam_(F.trip)); return { trip:F.trip, how:F.how, when:F.when, from:D.stop[0], to:D.stop[1], note:F.note }; }
function shrCheck_(key){ var T=shrSt_(), F=T.form; if(!F || F.outKey!==key) return; run('teamShareDo',[P.auth.user, P.auth.pin, 'check', shrAskQ_()],function(d){ if(T.form===F && F.outKey===key && d && d.ok){ F.out=d.loses; if(document.getElementById('shForm')) render(); } }, function(){}); }
function shrOutHtml_(o, always){
  if(!o || (!o.n && !o.beds)) return always ? '<p class="shOk" id="shOut">✓ '+esc(shr_('outNone'))+'</p>' : '';
  return '<div class="shOut" id="shOut"><b>'+esc(shr_('outH'))+'</b><ul>'+(o.n ? '<li>'+esc(o.n===1 ? shr_('outV1') : shr_('outVN',{n:o.n}))+': '+esc(shrVisits_(o))+'</li>' : '')+(o.beds ? '<li>'+esc(shr_('outB',{n:o.beds, x:o.nights===1 ? shr_('n1') : shr_('nN',{n:o.nights})}))+'</li>' : '')+'</ul></div>';
}
function shrTime_(v){ var p=String(v||'').split(':'), h=+p[0]; return p.length<2 ? '' : (h%12||12)+':'+p[1]+(h<12 ? ' AM' : ' PM'); }
function shrVisits_(o){ return o.visits.slice(0,4).map(function(v){ return shrDay_(v.date)+' '+t(v.name); }).join(', ')+(o.n>4 ? ' …' : ''); }

/* ---------- asked of us ---------- */
function shrAsksHtml_(){ var d=shrSt_().d; if(!d) return ''; var L=d.shares.filter(function(x){ return x.st==='asked' && x.mayAnswer; }); if(!L.length) return '';
  return '<section class="card shAsks" id="shAsks"><h3>↔ '+esc(shr_('asksH'))+'</h3>'+L.map(shrAskHtml_).join('')+'</section>'; }
function shrAskHtml_(x){
  var T=shrSt_(), A=T.ans && T.ans.id===x.id ? T.ans : null, me=esc(x.id), li=function(ok, s){ return '<li class="'+(ok ? 'ok' : 'warn')+'"><i aria-hidden="true">'+(ok ? '✓' : '!')+'</i>'+esc(s)+'</li>'; };
  var h='<div class="shAsk" data-shask="'+me+'"><small class="shTag '+(x.from==='poipet' ? 'pp' : 'sr')+'">'+esc(x.via==='team' ? shr_('askTeam',{c:shr_(x.from)}) : shr_('askFrom',{c:shr_(x.from)})+(x.byName ? ' · '+x.byName : ''))+'</small><b class="shName">'+esc(x.name)+'</b>'+
    '<p class="shWhen">'+(x.size ? esc(shr_('ppl',{n:x.size}))+' · ' : '')+shrDates_(x.dates.from, x.dates.to)+'</p>'+(x.note ? '<p class="shSay">“'+esc(x.note)+'”</p>' : '')+'<ul class="shFacts">'+
    (x.free!=null ? li(x.free>=(x.size||1), shr_(x.free>=(x.size||1) ? 'free' : 'freeShort',{n:x.free})) : '')+li(!(x.others||[]).length, (x.others||[]).length ? shr_('others',{x:x.others.join(', ')}) : shr_('noOthers'))+(x.focus ? li(true, shr_('focus',{x:x.focus})) : '')+'</ul>';
  if(!A) return h+'<div class="shActs"><button class="btn shBig" data-sht="ansYes|'+me+'"'+(T.busy?' disabled':'')+'>'+esc(shr_('yes'))+'</button><button class="btn small ghost" data-sht="ans|'+me+'|other">'+esc(shr_('other'))+'</button><button class="btn small ghost" data-sht="ans|'+me+'|no">'+esc(shr_('not'))+'</button></div></div>';
  if(A.a==='other') h+='<div class="two2 shDates"><div><label class="f" for="shOf">'+esc(shr_('from'))+'</label><input type="date" id="shOf" data-shti="a.from" min="'+T.d.today+'" value="'+esc(A.from)+'"></div><div><label class="f" for="shOt">'+esc(shr_('to'))+'</label><input type="date" id="shOt" data-shti="a.to" min="'+T.d.today+'" value="'+esc(A.to)+'"></div></div>';
  h+='<label class="f" for="shWhy">'+esc(shr_('whyL'))+'</label><textarea id="shWhy" data-shti="a.note" rows="2" maxlength="400">'+esc(A.note)+'</textarea>';
  return h+'<div class="shActs"><button class="btn small" data-sht="ansSend"'+(T.busy?' disabled':'')+'>'+esc(shr_(A.a==='other' ? 'sendOffer' : 'not'))+'</button><button class="btn small ghost" data-sht="ansX">'+esc(shr_('cancel'))+'</button></div></div>';
}

/* ---------- one team, both campuses ---------- */
function shrOrder_(x){ var L=[{ c:x.from, a:x.home.from, b:x.home.to, s:x.a },{ c:x.to, a:x.dates.from, b:x.dates.to, s:x.b }]; return L.sort(function(p,q){ return p.a<q.a ? -1 : p.a>q.a ? 1 : 0; }); }
function shrTeamHtml_(x){
  var T=shrSt_(), OO=shrOrder_(x), me=esc(x.id), may=x.mayAsk || x.mayAnswer, mineC=P.boot.me.campus===x.to ? x.to : x.from, H=T.hand && T.hand.id===x.id ? T.hand : null, tv=x.travel;
  var li=function(ok, s){ return '<li class="'+(ok ? 'ok' : 'wait')+'"><i aria-hidden="true">'+(ok ? '✓' : '○')+'</i>'+esc(s)+'</li>'; };
  var stop=function(p){ var s=p.s, n=x.size||0; return '<div class="shLeg '+(p.c==='poipet' ? 'pp' : 'sr')+'"><i class="dot" aria-hidden="true"></i><div><span class="shLegH"><b>'+esc(shr_(p.c))+'</b> <span>'+esc(shrRange_(p.a,p.b)+' · '+shrN_(p.a,p.b))+'</span></span><ul class="shFacts">'+
    (s.hosp ? li(s.beds>0 && s.beds>=n, s.beds ? (s.beds>=n ? shr_('bedsAll',{a:s.beds}) : shr_('beds',{a:s.beds, b:n})) : shr_('bedsNo')) : '')+li(s.sched==='done', shr_('s_'+(s.sched||'no')))+'</ul></div></div>'; };
  var h='<div class="shTeam" data-shteam="'+me+'">'+stop(OO[0])+'<div class="shTravel"><i aria-hidden="true">🚐</i>';
  if(H) h+='<div class="shHand"><div class="two2"><div><label class="f" for="shHd">'+esc(shr_('tDate'))+'</label><input type="date" id="shHd" data-shti="h.date" value="'+esc(H.date)+'"></div><div><label class="f" for="shHt">'+esc(shr_('tTime'))+'</label><input type="time" id="shHt" data-shti="h.time" value="'+esc(H.time)+'"></div></div><label class="f" for="shHh">'+esc(shr_('tHow'))+'</label><input type="text" id="shHh" data-shti="h.how" maxlength="80" placeholder="'+esc(shr_('tHowP'))+'" value="'+esc(H.how)+'"><label class="f" for="shHw">'+esc(shr_('tWho'))+'</label><input type="text" id="shHw" data-shti="h.who" maxlength="80" value="'+esc(H.who)+'"><div class="shActs"><button class="btn small" data-sht="handSave">'+esc(shr_('save'))+'</button><button class="btn small ghost" data-sht="handX">'+esc(shr_('cancel'))+'</button></div></div>';
  else h+='<p>'+(tv && (tv.date || tv.how || tv.who) ? '<b>'+esc(shr_('travel'))+(tv.date ? ' · '+esc(shrDay_(tv.date)) : '')+(tv.time ? ', '+esc(shrTime_(tv.time)) : '')+'</b><small>'+esc([tv.how, tv.who ? shr_('drives',{x:tv.who}) : ''].filter(Boolean).join(', '))+'</small>' : '<b>'+esc(shr_('travelNo'))+'</b>')+'</p>'+(may ? '<button class="linkbtn inline" data-sht="hand|'+me+'">'+esc(shr_(tv && (tv.date||tv.how) ? 'edit' : 'setTravel'))+'</button>' : '');
  h+='</div>'+stop(OO[1]);
  if(x.mayAsk && x.loses && x.loses.n) h+='<div class="shOut"><b>'+esc(shr_('outYes'))+'</b><ul><li>'+esc(shrVisits_(x.loses))+'</li></ul></div>';
  h+='<div class="shNotes"><b>'+esc(shr_('notes'))+'</b>'+(x.msgs.length ? x.msgs.slice(T.open['m'+x.id] ? 0 : -6).map(function(m){ return '<div class="shMsg '+(m.campus==='poipet' ? 'pp' : 'sr')+(m.campus===mineC ? ' mine' : '')+'"><small>'+esc(m.name+' · '+shr_(m.campus))+'</small>'+esc(m.text)+'</div>'; }).join('') : '<p class="hint">'+esc(shr_('notesNo'))+'</p>')+
    (may ? '<div class="shWrite"><input type="text" data-shti="m.'+me+'" maxlength="600" aria-label="'+esc(shr_('notes'))+'" placeholder="'+esc(shr_('noteIn',{c:shr_(shrOther_(mineC))}))+'" value="'+esc(T.msg[x.id]||'')+'"><button class="btn small" data-sht="msg|'+me+'">'+esc(shr_('sendN'))+'</button></div>' : '')+'</div>';
  var acts=(x.cand && P.sel!==x.cand ? '<button class="btn small ghost" data-sht="rec|'+esc(x.cand)+'">🛂 '+esc(shr_('open'))+'</button>' : '')+(x.mayAnswer && x.dates.from>T.d.today ? '<button class="btn small ghost" data-sht="cant|'+me+'">'+esc(shr_('cant'))+'</button>' : '');
  return h+(acts ? '<div class="shActs">'+acts+'</div>' : '')+(may ? '<p class="hint">'+esc(shr_('datesHint'))+'</p>' : '')+'</div>';
}

/* ---------- both campuses, four weeks ---------- */
function shrMonday_(iso){ var d=new Date(iso+'T00:00:00Z'); return shrAdd_(iso, -((d.getUTCDay()+6)%7)); }
function shrBars_(){
  var d=shrSt_().d, B=d.teams.map(function(t){ var x=shrOf_(t.id), OO=x && x.st==='yes' ? shrOrder_(x) : null; return { id:t.of || t.id, trip:t.id, c:t.campus, a:t.from, b:t.to, n:t.name, k:t.size, pend:t.pending, on:OO ? (OO[0].c===t.campus ? 1 : 2) : 0 }; });
  d.shares.forEach(function(x){ if(x.st==='asked' || x.st==='offered'){ var q=x.offer || x.dates; B.push({ id:x.trip, trip:'', c:x.to, a:q.from, b:q.to, n:x.name, k:x.size, q:true, on:0 }); } });
  return B;
}
function shrCalHtml_(){
  var T=shrSt_(), d=T.d; if(!d) return '<div class="card" data-shon="cal"><p class="sub" style="margin:0">'+(T.err ? '⚠️ '+esc(shr_('failed'))+' <button class="linkbtn inline" data-sht="retry">'+esc(shr_('retry'))+'</button>' : esc(shr_('loading')))+'</p></div>';
  var a=T.at || shrAdd_(shrMonday_(d.today), -7), z=shrAdd_(a,28), px=function(iso){ return (Date.parse(iso)-Date.parse(a))/864e5/28*100; }, all=shrBars_().filter(function(b){ return b.a<z && b.b>=a; }), sel=T.sel && all.some(function(b){ return b.id===T.sel; }) ? T.sel : '';
  var h='<div class="card shCal" data-shon="cal" id="shCal"><div class="shNav"><button class="shArr" data-sht="wk|-28" aria-label="'+esc(shr_('prev'))+'">‹</button><div class="shTitle">'+esc(shr_('weeks',{a:shrDay_(a), b:shrDay_(shrAdd_(z,-1))}))+'</div><button class="shArr" data-sht="wk|28" aria-label="'+esc(shr_('next'))+'">›</button>'+(T.at ? '<button class="linkbtn inline" data-sht="wk|0">'+esc(shr_('today'))+'</button>' : '')+'</div>';
  h+='<div class="shDays" aria-hidden="true">'+[0,7,14,21].map(function(i){ return '<span>'+esc(shrDay_(shrAdd_(a,i)))+'</span>'; }).join('')+'</div>';
  ['siemreap','poipet'].forEach(function(c){
    var rows=[], L=all.filter(function(b){ return b.c===c; }).sort(function(p,q){ return p.a<q.a ? -1 : p.a>q.a ? 1 : 0; }).map(function(b){ var r=0; while(rows[r] && rows[r]>b.a) r++; rows[r]=b.b; var l=Math.max(0,px(b.a)), w=Math.max(3.4, Math.min(100,px(b.b))-l);
      return '<button type="button" class="shBar '+(c==='poipet' ? 'pp' : 'sr')+(b.q ? ' q' : '')+(sel===b.id ? ' on' : sel ? ' dim' : '')+(b.a<a ? ' cont' : '')+(b.b>=z ? ' more' : '')+'" data-sht="sel|'+esc(b.id)+'" data-shbar="'+esc(b.id)+'|'+c+'" style="left:'+l.toFixed(2)+'%;width:'+w.toFixed(2)+'%;top:'+(6+r*40)+'px" title="'+esc(b.n+' · '+shrRange_(b.a,b.b))+'">'+(b.on===2 ? '→ ' : '')+esc(b.n)+(b.on===1 ? ' →' : '')+'<small>'+esc(b.q ? shr_('st_asked') : b.k ? shr_('ppl',{n:b.k}) : '')+'</small></button>'; }).join('');
    h+='<div class="shLane '+(c==='poipet' ? 'pp' : 'sr')+'" data-shlane="'+c+'"><b>'+esc(shr_(c))+'</b><div class="shTrack" style="height:'+(12+Math.max(1,rows.length)*40)+'px">'+(d.today>=a && d.today<z ? '<i class="shNow" style="left:'+(px(d.today)+1.8).toFixed(2)+'%" aria-hidden="true"></i>' : '')+(L || '<span class="shNone">'+esc(shr_('noneW'))+'</span>')+'</div></div>';
  });
  h+=(all.some(function(b){ return b.q; }) ? '<p class="hint" style="margin:8px 0 0">'+esc(shr_('dashed'))+'</p>' : '')+'</div>';
  if(sel) h+=shrPickHtml_(sel);
  var seen={}, L2=all.filter(function(b){ if(seen[b.id]) return false; seen[b.id]=1; return true; }).sort(function(p,q){ return p.a<q.a ? -1 : 1; });
  if(L2.length) h+='<h3>'+esc(shr_('listH'))+'</h3><div class="card" id="shList">'+L2.map(function(b){ var OO=shrBars_().filter(function(y){ return y.id===b.id; }).sort(function(p,q){ return p.a<q.a ? -1 : 1; });
    return '<button class="shRow" data-sht="sel|'+esc(b.id)+'"><span><b>'+esc(b.n)+'</b><span class="shSub" style="display:block">'+OO.map(function(y){ return '<span class="shDotT '+(y.c==='poipet' ? 'pp' : 'sr')+(y.q ? ' q' : '')+'">'+esc(shr_(y.c)+' '+shrRange_(y.a,y.b)+(y.q ? ' · '+shr_('st_asked') : ''))+'</span>'; }).join(' ')+(b.k ? ' '+esc(shr_('ppl',{n:b.k})) : '')+(OO.some(function(y){ return y.pend; }) ? ' · ⏳ '+esc(shr_('pend')) : '')+'</span></span></button>'; }).join('')+'</div>';
  return h;
}
function shrPickHtml_(id){
  var d=shrSt_().d, t=d.teams.filter(function(x){ return x.id===id; })[0], x=shrOf_(id); if(!t && !x) return '';
  var h='<section class="card shrPick" id="shrPick"><h3 style="margin-top:0">'+esc((t||x).name)+'</h3><p class="sub">'+(((t||x).size) ? esc(shr_('ppl',{n:(t||x).size}))+' · ' : '')+esc(t ? shr_(t.campus)+' '+shrRange_(t.from,t.to) : '')+'</p>';
  return h+(t ? shrOnTeamHtml_({ id:t.id, name:t.name, campus:t.campus, from:t.from, to:t.to }, 'page') : shrStateHtml_(x, null, 'page'))+'</section>';
}
/* ---------- where it shows ---------- */
function shrOn_(){ return !!(P.boot && P.boot.role!=='applicant' && P.boot.shareOn); }
/* the Teams tab: the list of applications, or both campuses' calendar */
function shrTabHtml_(){
  if(!shrOn_()) return ''; var T=shrSt_(); if(T.err==='no') return '';
  var seg=function(L, on, op){ return '<div class="evenSeg shSeg'+(L.length>2 ? '3' : '')+'" role="group">'+L.map(function(x){ return '<button type="button" class="'+(on===x[0]?'on':'')+'" aria-pressed="'+(on===x[0])+'" data-sht="'+op+'|'+x[0]+'">'+esc(x[1])+'</button>'; }).join('')+'</div>'; };
  var h='<div class="shTab" id="shTab" data-shon="tab">'+shrAsksHtml_()+seg([['0',t('Applications')],['1','↔ '+shr_('both')]], P.shrCal ? '1' : '0', 'cal');
  if(P.shrCal) h+='<div class="'+(T.camp==='all' ? '' : 'shOnly-'+T.camp)+'">'+seg(['all','siemreap','poipet'].map(function(c){ return [c, shr_(c==='all' ? 'bothS' : c)]; }), T.camp, 'camp')+shrCalHtml_()+'</div>';
  return h+'</div>';
}
/* a team's own record, first thing on Overview */
function shrRecHtml_(c){
  var tr=c.teamTrip; if(!shrOn_() || !tr || !tr.id || !tr.from) return '';
  return '<div class="shRec" id="shRec">'+shrOnTeamHtml_({ id:tr.id, name:candName_(c), campus:c.campus, from:tr.from, to:tr.to, status:tr.status })+'</div>';
}
/* portal.html?share=<id>: from openFromLink_, once the staff boot is in */
function shrWant_(){
  var w=P.shareWant; if(!w || !shrOn_()) return; P.shareWant=''; P.what='team'; P.sel=null; P.shrCal=true; if(w!=='1') shrSt_().want=w; try { history.replaceState(null, '', location.pathname); } catch(e){}
}
function shrTakeWant_(T){
  var d=T.d, x=T.want && d && d.shares.filter(function(y){ return y.id===T.want; })[0]; if(!d) return; T.want=''; if(!x) return;
  T.sel=x.trip; T.open[x.id]=true; T.goTo=x.id; var m=shrMonday_(x.dates.from<x.home.from ? x.dates.from : x.home.from); if(m>shrAdd_(d.today,14)) T.at=m;
}

/* ---------- taps ---------- */
document.addEventListener('input', function(e){ var el=e.target, k=el && el.getAttribute && el.getAttribute('data-shti'); if(!k || !P.sht) return; var T=P.sht, p=k.split('.');
  if(p.length===1){ if(T.form && k!=='day') T.form[k]=el.value; } else if(p[0]==='a'){ if(T.ans) T.ans[p[1]]=el.value; } else if(p[0]==='h'){ if(T.hand) T.hand[p[1]]=el.value; } else if(p[0]==='m') T.msg[p[1]]=el.value; });
document.addEventListener('change', function(e){ var el=e.target; if(el && el.getAttribute && el.getAttribute('data-shti')==='day' && P.sht && P.sht.form && el.value){ P.sht.form.day=el.value; render(); } });
document.addEventListener('keydown', function(e){ var el=e.target, k=el && el.getAttribute && el.getAttribute('data-shti'); if(e.key==='Enter' && k && k.indexOf('m.')===0){ e.preventDefault(); shrMsg_(k.slice(2)); } });
function shrMsg_(id){ var T=shrSt_(), v=String(T.msg[id]||'').trim(); if(!v) return; shrDo_('note', { id:id, text:v }, '', function(){ T.msg[id]=''; }); }
document.addEventListener('click', function(e){
  var b=e.target && e.target.closest ? e.target.closest('[data-sht]') : null; if(!b || !P.boot || b.closest('[inert]')) return;
  var a=b.getAttribute('data-sht').split('|'), op=a[0], T=shrSt_(), d=T.d;
  if(op==='cal'){ P.shrCal=a[1]==='1'; P.sel=null; render(); return; }
  if(op==='rec'){ if((P.boot.applicants||[]).some(function(y){ return y.id===a[1]; })){ P.shrCal=false; P.sel=a[1]; P.filter=''; P.campusFilter=''; render(); window.scrollTo(0,0); } return; }
  if(op==='retry'){ T.err=''; shrLoad_(true); render(); return; }
  if(op==='camp'){ T.camp=a[1]; render(); return; }
  if(!d) return; var x=a[1] && d.shares.filter(function(y){ return y.id===a[1]; })[0];
  if(op==='wk'){ T.at=a[1]==='0' ? '' : shrAdd_(T.at || shrAdd_(shrMonday_(d.today),-7), +a[1]); render(); }
  else if(op==='sel'){ T.sel=T.sel===a[1] && !b.closest('#shList') ? '' : a[1]; T.form=null; render(); var el=T.sel && document.getElementById('shrPick'); if(el) el.scrollIntoView({ block:'nearest', behavior:'smooth' }); }
  else if(op==='form'){ T.form=shrFormNew_(a[1]); render(); }
  else if(op==='close'){ T.form=null; render(); }
  else if(op==='set'){ T.form[a[1]]=a[2]; render(); }
  else if(op==='step'){ var F=T.form, n=+a[2]; if(a[1]==='nights') F.nights=Math.max(1, Math.min(60, F.nights+n)); else F.day=shrAdd_(F.day, n); render(); }
  else if(op==='ask'){ var q=shrAskQ_(), to=shr_(shrOther_(shrTeam_(q.trip).campus)); shrDo_('ask', q, shr_('okAsk',{c:to}), function(){ T.form=null; }); }
  else if(op==='open'){ T.open[a[1]]=!T.open[a[1]]; render(); }
  else if(op==='back'){ if(!x || !confirm(shr_('backQ'))) return; shrDo_('back', { id:a[1] }, shr_('okBack')); }
  else if(op==='take') shrDo_('take', { id:a[1] }, shr_('saved'), function(){ T.open[a[1]]=true; shrRefresh_(); });
  else if(op==='ansYes') shrDo_('answer', { id:a[1], a:'yes' }, shr_('okYes'), function(){ T.ans=null; T.open[a[1]]=true; shrRefresh_(); if(typeof portalConfetti_==='function') portalConfetti_(); });
  else if(op==='ans'){ if(!x) return; T.ans={ id:a[1], a:a[2], from:x.dates.from, to:x.dates.to, note:'' }; render(); }
  else if(op==='ansX'){ T.ans=null; render(); }
  else if(op==='ansSend'){ var A=T.ans, y=A && d.shares.filter(function(z){ return z.id===A.id; })[0]; if(!y) return; shrDo_('answer', { id:A.id, a:A.a, from:A.from, to:A.to, note:A.note }, shr_('okAns',{c:shr_(y.from)}), function(){ T.ans=null; }); }
  else if(op==='cant'){ if(!x || !confirm(shr_('cantQ'))) return; shrDo_('answer', { id:a[1], a:'no' }, shr_('okAns',{c:shr_(x.from)}), shrRefresh_); }
  else if(op==='hand'){ if(!x) return; var v=x.travel||{}, OO=shrOrder_(x); T.hand={ id:a[1], date:v.date||OO[1].a, time:v.time||'', how:v.how||'', who:v.who||'' }; render(); }
  else if(op==='handX'){ T.hand=null; render(); }
  else if(op==='handSave') shrDo_('hand', T.hand, shr_('saved'), function(){ T.hand=null; });
  else if(op==='msg') shrMsg_(a[1]);
});

/* ---------- its styles (portal.html's tokens) ---------- */
(function(){ var e=document.createElement('style'); e.textContent=["#main { --srS:#7C93FF; --ppS:#FFA24A; } .sr { --sc:#7C93FF; --si:#000; --ss:#1A2247; } .pp { --sc:#FFA24A; --si:#17150F; --ss:#3E260E; }",
".shTab { margin-top:12px; } .shRec { margin-bottom:14px; } .shRec .shOn > .btn { width:auto; } .shAsks { padding:16px; }",
".shNav { display:flex; align-items:center; gap:10px; margin-bottom:10px; } .shTitle { flex:1; text-align:center; font-weight:700; font-size:16px; } .shArr { min-width:44px; min-height:44px; border:1px solid var(--border2); border-radius:50%; background:none; color:var(--ink); font-size:18px; cursor:pointer; }",
".shCal { padding:14px; } .shRow { display:block; width:100%; text-align:left; padding:12px 14px; background:none; border:0; border-top:1px solid var(--border); color:var(--ink); font:inherit; cursor:pointer; } .shRow:first-child { border-top:0; } .shSub { font-size:14px; color:var(--muted); } #shList { padding:0; overflow:hidden; }",
".shOn { margin-top:8px; } .shOn:empty { display:none; } .shOn > .btn { margin:0; width:auto; }",
".shLine { display:flex; align-items:center; gap:10px; width:100%; min-height:44px; padding:9px 12px; border:1px solid var(--border); border-radius:12px; background:var(--surface2); color:var(--ink); font:inherit; font-size:14.5px; font-weight:700; text-align:left; line-height:1.3; }",
".shLine.q { border-style:dashed; border-color:var(--border2); background:none; } .shLine > span { flex:1; min-width:0; overflow-wrap:anywhere; } .shLine small { display:block; margin-top:2px; font-size:13px; font-weight:500; color:var(--muted); } .shLine > i { font-style:normal; color:var(--muted); } .shLine .linkbtn { flex:none; width:auto; margin:0; min-height:44px; }",
"button.shLine { cursor:pointer; }",
".shForm, .shTeam { margin-top:8px; padding:12px; border:1px solid var(--border); border-radius:14px; background:var(--bg); } .shForm > b { display:block; margin-bottom:8px; font-size:16px; line-height:1.25; }",
".evenSeg.shSeg, .evenSeg.shSeg3 { display:grid; grid-auto-flow:column; grid-auto-columns:minmax(0,1fr); width:100%; max-width:none; margin-bottom:8px; } .shSeg button, .shSeg3 button { min-height:40px; padding:6px 4px; font-size:13.5px; line-height:1.2; white-space:normal; } .shSeg button:disabled { opacity:.45; }",
".shForm .hint, .shTeam .hint { margin:0 0 8px; font-size:13px; }",
".shStep { display:flex; align-items:center; gap:8px; margin:0 0 8px; } .shStep > span { flex:1; min-width:0; font-size:14px; font-weight:600; } .shStep input[type=date] { width:auto; min-width:0; flex:0 1 146px; margin:0; padding:8px; font-size:16px; } .shStep > b { min-width:34px; text-align:center; font-size:19px; } .shStep .shArr { flex:none; }",
".shStop { display:grid; grid-template-columns:12px minmax(0,auto) minmax(0,1fr); align-items:center; gap:8px; padding:9px 11px; margin:6px 0; border-radius:11px; background:var(--ss); font-size:14.5px; } .shStop i { width:12px; height:12px; border-radius:50%; background:var(--sc); } .shStop span:last-child { text-align:right; } .shStop.q { outline:1.5px dashed var(--sc); outline-offset:-1.5px; }",
".shOk { margin:0 0 8px; font-size:13.5px; font-weight:600; color:var(--good); } .shOut { margin:8px 0; padding:9px 12px; border:1px solid var(--warn); border-radius:12px; background:rgba(251,191,36,.1); color:var(--ink); font-size:13.5px; line-height:1.4; } .shOut ul { margin:3px 0 0; padding-left:18px; }",
".shActs { display:flex; flex-wrap:wrap; gap:8px; margin-top:10px; } .shActs .btn { width:auto; flex:1 1 auto; margin:0; min-height:44px; } .shActs .btn.shBig { flex:1 1 100%; }",
".shAsk { padding:12px 0 2px; border-top:1px solid var(--border); } .shAsks h3 { margin-top:0; } .shOn .shAsk { border:1px solid var(--border); border-radius:14px; padding:12px; background:var(--bg); }",
".shTag { display:inline-block; padding:3px 10px; border-radius:99px; background:var(--ss); color:var(--sc); font-size:13px; font-weight:700; } .shName { display:block; margin-top:7px; font-size:19px; line-height:1.2; } .shWhen { margin:3px 0 0; font-size:15px; }",
".shSay { margin:7px 0 0; font-size:14.5px; line-height:1.4; overflow-wrap:anywhere; }",
".shFacts { list-style:none; margin:7px 0 0; padding:0; } .shFacts li { display:grid; grid-template-columns:18px minmax(0,1fr); gap:6px; padding:2px 0; font-size:14.5px; line-height:1.35; } .shFacts i { font-style:normal; font-weight:800; color:var(--good); } .shFacts .warn i { color:var(--bad); } .shFacts .wait i, .shFacts .wait { color:var(--muted); }",
".shLeg { display:flex; gap:10px; } .shLeg .dot { flex:none; width:14px; height:14px; margin-top:4px; border-radius:50%; background:var(--sc); } .shLeg > div { min-width:0; flex:1; } .shLegH { font-size:15px; } .shLegH b { font-size:16px; }",
".shTravel { display:flex; align-items:center; gap:8px; margin:10px 0; padding:8px 0; border-block:1px dashed var(--border2); font-size:14.5px; } .shTravel > i { font-style:normal; width:16px; flex:none; } .shTravel p { flex:1; min-width:0; margin:0; } .shTravel small { display:block; font-size:13.5px; color:var(--muted); } .shTravel .linkbtn { width:auto; margin:0; min-height:44px; } .shHand { flex:1; min-width:0; }",
".shNotes { margin-top:12px; } .shMsg { width:fit-content; max-width:88%; margin-top:7px; padding:7px 12px; border-radius:14px; background:var(--ss); font-size:14.5px; line-height:1.35; overflow-wrap:anywhere; } .shMsg.mine { margin-left:auto; } .shMsg small { display:block; font-size:12.5px; font-weight:700; color:var(--sc); }",
".shWrite { display:flex; gap:8px; margin-top:9px; } .shWrite input { flex:1; min-width:0; margin:0; font-size:16px; } .shWrite .btn { width:auto; margin:0; flex:none; min-height:44px; }",
".shDays { display:grid; grid-template-columns:repeat(4,1fr); font-size:12px; color:var(--muted); } .shDays span { padding-left:3px; border-left:1px solid var(--border); }",
".shLane { margin-top:8px; border-top:1px solid var(--border); padding-top:6px; } .shLane > b { font-size:14.5px; color:var(--sc); } .shOnly-poipet [data-shlane=\"siemreap\"], .shOnly-siemreap [data-shlane=\"poipet\"] { display:none; }",
".shTrack { position:relative; overflow:hidden; background:repeating-linear-gradient(90deg, var(--border) 0 1px, transparent 1px 25%); } .shNone { position:absolute; left:8px; top:12px; font-size:13.5px; color:var(--muted); } .shNow { position:absolute; top:0; bottom:0; width:2px; background:var(--bad); }",
".shBar { position:absolute; height:36px; border:0; border-radius:9px; padding:2px 7px; background:var(--sc); color:var(--si); font:inherit; font-size:12.5px; font-weight:700; line-height:1.15; text-align:left; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; cursor:pointer; } .shBar small { display:block; font-size:11.5px; font-weight:500; overflow:hidden; text-overflow:ellipsis; }",
".shBar.q { background:var(--ss); color:var(--sc); border:2px dashed var(--sc); padding:0 5px; } .shBar.on { outline:3px solid var(--ink); outline-offset:-1px; z-index:2; } .shBar.dim { opacity:.45; } .shBar.cont { border-radius:0 9px 9px 0; } .shBar.more { border-radius:9px 0 0 9px; } .shBar.cont.more { border-radius:0; }",
".shDotT { display:inline-block; margin:2px 4px 0 0; padding:1px 8px; border-radius:99px; background:var(--ss); color:var(--sc); font-size:12.5px; font-weight:700; } .shDotT.q { background:none; outline:1.5px dashed var(--sc); outline-offset:-1.5px; }",
".shStep { flex-wrap:wrap; } .shStep:has(input) > span { flex:1 0 100%; } .shStep input[type=date] { flex:1 1 120px; } .shTeam > .hint { margin-top:8px; } "+".shrPick h3, .shRec h3 { font-size:19px; letter-spacing:0; text-transform:none; color:var(--ink); } "+".shrPick .shTeam { padding:0; border:0; background:none; } .shDates { margin-top:10px; } #shList .shDotT { width:fit-content; } ",
"@media (max-width:340px) { .shStop { grid-template-columns:12px minmax(0,1fr); } .shStop span:last-child { grid-column:2; text-align:left; } }"].join('\n'); document.head.appendChild(e); })();
