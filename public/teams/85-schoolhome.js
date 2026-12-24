/* A community school's Dashboard (GP Education in Poipet; Dec 2026, Uriah: "keep improving the other ministry pages") — the first tab of the
   school tool (24-school.js), so a teacher opens on what to do today instead of a line saying the tool is ready:
     today's classes and their roll · children who have stopped coming, with who called and what they said · what else waits · how each class
     is coming · birthdays · eight weeks of attendance.
   All from what the school tool already holds (S.sch.d, one schoolBoard): nothing new is asked. The one thing written is a follow-up on a
   student who missed classes (schoolCheck). YDC's own dashboard has the same follow-up card.
   Children's details stay in the school tool: nothing here is copied, sent or shared. Words {en, km}; the Khmer is a draft.
   One listener on the document: data-skh="op|…". */
var SKH_TX={
  tab:{ en:'Dashboard', km:'ផ្ទាំងគ្រប់គ្រង' }, more:{ en:'Year and set-up', km:'ឆ្នាំ និងការរៀបចំ' },
  h0:{ en:'Let’s set up your school', km:'តោះរៀបចំសាលារបស់អ្នក' }, h0s:{ en:'Three steps, once. Then the roll takes a minute a class.', km:'បីជំហាន តែម្ដង។ បន្ទាប់មក ការស្រង់វត្តមានចំណាយតែមួយនាទីក្នុងមួយថ្នាក់។' },
  hRoll1:{ en:'One roll to take today', km:'ថ្ងៃនេះត្រូវស្រង់វត្តមានមួយថ្នាក់' }, hRoll:{ en:'{n} rolls to take today', km:'ថ្ងៃនេះត្រូវស្រង់វត្តមាន {n} ថ្នាក់' }, hGo:{ en:'Take the roll', km:'ស្រង់វត្តមាន' },
  hDone:{ en:'Every roll is in today', km:'បានស្រង់វត្តមានគ្រប់ថ្នាក់ហើយថ្ងៃនេះ' }, hCame:{ en:'{a} of {b} children came', km:'កុមារ {a} ក្នុងចំណោម {b} បានមក' },
  hOff:{ en:'No class today', km:'ថ្ងៃនេះគ្មានថ្នាក់ទេ' }, hNext:{ en:'Next: {d}', km:'បន្ទាប់៖ {d}' }, kids:{ en:'{n} children', km:'កុមារ {n} នាក់' }, kid1:{ en:'One child', km:'កុមារម្នាក់' }, month:{ en:'came this month', km:'បានមកខែនេះ' },
  today:{ en:'Today’s classes', km:'ថ្នាក់ថ្ងៃនេះ' }, take:{ en:'Take', km:'ស្រង់' }, notYet:{ en:'Not taken yet', km:'មិនទាន់ស្រង់' }, came:{ en:'{a} here, {b} missing', km:'មក {a} អវត្តមាន {b}' },
  fu:{ en:'Who has stopped coming?', km:'តើអ្នកណាឈប់មករៀន?' }, fuSub:{ en:'Missed three classes or more in a row. A call can bring a child back.', km:'អវត្តមានបីដងជាប់គ្នា ឬច្រើនជាងនេះ។ ការហៅទូរសព្ទមួយអាចនាំកុមារត្រឡប់មកវិញ។' }, fuNone:{ en:'Nobody. Everyone has been coming.', km:'គ្មានទេ។ គ្រប់គ្នាមករៀនទៀងទាត់។' },
  row:{ en:'{n} in a row', km:'{n} ដងជាប់គ្នា' }, call:{ en:'Call', km:'ហៅ' }, noPhone:{ en:'No phone number yet', km:'មិនទាន់មានលេខទូរសព្ទ' }, checked:{ en:'I checked', km:'ខ្ញុំបានសួរហើយ' }, what:{ en:'What did you find out?', km:'តើអ្នកបានដឹងអ្វី?' },
  c_sick:{ en:'Sick', km:'ឈឺ' }, c_work:{ en:'Helping at home', km:'ជួយការងារផ្ទះ' }, c_moved:{ en:'Family moved away', km:'គ្រួសារផ្លាស់ទៅឆ្ងាយ' }, c_back:{ en:'Coming back soon', km:'នឹងត្រឡប់មកវិញឆាប់ៗ' }, c_no:{ en:'No answer yet', km:'មិនទាន់មានអ្នកឆ្លើយ' },
  ph:{ en:'or in your own words', km:'ឬសរសេរដោយខ្លួនឯង' }, save:{ en:'Save', km:'រក្សាទុក' }, cancel:{ en:'Cancel', km:'បោះបង់' }, by:{ en:'{n} checked on {d}', km:'{n} បានសួរនៅថ្ងៃ {d}' }, saved:{ en:'Saved. Thank you for looking after them.', km:'បានរក្សាទុក។ អរគុណដែលបានយកចិត្តទុកដាក់លើពួកគេ។' }, doneN:{ en:'Already checked · {n}', km:'បានសួររួច · {n}' },
  need:{ en:'Also waiting', km:'កំពុងរង់ចាំផងដែរ' }, nOwe1:{ en:'One child’s fee isn’t paid', km:'កុមារម្នាក់មិនទាន់បង់ថ្លៃសិក្សា' }, nOwe:{ en:'{n} children’s fees aren’t paid', km:'កុមារ {n} នាក់មិនទាន់បង់ថ្លៃសិក្សា' }, nPhone1:{ en:'One child has no family phone number', km:'កុមារម្នាក់មិនមានលេខទូរសព្ទគ្រួសារ' }, nPhone:{ en:'{n} children have no family phone number', km:'កុមារ {n} នាក់មិនមានលេខទូរសព្ទគ្រួសារ' }, nClass1:{ en:'One child isn’t in a class', km:'កុមារម្នាក់មិនទាន់មានថ្នាក់' }, nClass:{ en:'{n} children aren’t in a class', km:'កុមារ {n} នាក់មិនទាន់មានថ្នាក់' }, nCount:{ en:'Let the app count your numbers', km:'ឲ្យកម្មវិធីរាប់ចំនួនរបស់អ្នក' }, nCountS:{ en:'Once every child is in, the Scorecard fills itself in', km:'ពេលបញ្ចូលកុមារគ្រប់គ្នាហើយ តារាងពិន្ទុនឹងបំពេញដោយខ្លួនឯង' },
  cls:{ en:'How each class is coming', km:'ការមករៀនតាមថ្នាក់' }, clsSub:{ en:'The share of children who came, this month', km:'ភាគរយកុមារដែលបានមករៀនក្នុងខែនេះ' }, trend:{ en:'Eight weeks of coming to class', km:'ការមករៀនប្រាំបីសប្ដាហ៍' }, trendSub:{ en:'Every child on every roll taken that week', km:'កុមារទាំងអស់ក្នុងបញ្ជីវត្តមានក្នុងសប្ដាហ៍នោះ' },
  bd:{ en:'Birthdays coming up', km:'ថ្ងៃកំណើតខាងមុខ' }, turns:{ en:'turns {n}', km:'គ្រប់ {n} ឆ្នាំ' }, bdT:{ en:'today', km:'ថ្ងៃនេះ' },
  who:{ en:'Our children', km:'កុមាររបស់យើង' }, w_n:{ en:'children', km:'កុមារ' }, w_spon:{ en:'sponsored', km:'មានអ្នកឧបត្ថម្ភ' }, w_new:{ en:'new this month', km:'ថ្មីក្នុងខែនេះ' }, w_disc:{ en:'in discipleship', km:'កំពុងរៀនធ្វើជាសិស្សព្រះយេស៊ូវ' },
  s1:{ en:'Add where you teach, and your classes', km:'បន្ថែមទីកន្លែងបង្រៀន និងថ្នាក់' }, s2:{ en:'Add the children, a name is enough to start', km:'បន្ថែមកុមារ គ្រាន់តែឈ្មោះក៏អាចចាប់ផ្ដើមបាន' }, s3:{ en:'Take your first roll', km:'ស្រង់វត្តមានលើកដំបូង' }, go:{ en:'Start', km:'ចាប់ផ្ដើម' }, ask:{ en:'Your ministry’s leader sets up the classes first.', km:'អ្នកដឹកនាំកិច្ចការបម្រើរបស់អ្នករៀបចំថ្នាក់ជាមុនសិន។' }, addKid:{ en:'Add a child', km:'បន្ថែមកុមារ' }
};
function skh_(k, v){ var x=SKH_TX[k]||{ en:k }, s=LANG==='km' && x.km ? x.km : x.en; Object.keys(v||{}).forEach(function(i){ s=s.split('{'+i+'}').join(v[i]); }); return s; }
function skhN_(k, n, v){ return n===1 ? skh_(k+'1', v) : skh_(k, Object.assign({ n:n }, v||{})); }
function skhActive_(d){ var today=schToday_(); return d.data.students.filter(function(s){ return schActiveOn_(s, today); }); }
/* { here, n } over the rolls of a stretch of days, for one class or all */
function skhCame_(d, from, to, classId){ var o={ here:0, n:0 }; (d.rolls||[]).forEach(function(r){ if(r.date<from || r.date>to || (classId && r.classId!==classId)) return; Object.keys(r.marks||{}).forEach(function(k){ o.n++; if(r.marks[k]!=='a') o.here++; }); }); return o; }
/* a child who missed three or more in a row waits until someone has checked — and again if two more are missed after that */
function skhMissed_(d){
  return skhActive_(d).map(function(s){ var c=s.check && s.check.date ? s.check : null, n=schMissedRun_(s);
    var since=c ? (d.rolls||[]).filter(function(r){ return r.date>c.date && r.marks && r.marks[s.id]==='a'; }).length : 0;
    return { s:s, n:n, check:c, wait:!c || since>=2 }; }).filter(function(x){ return x.n>=3; }).sort(function(a,b){ return b.n-a.n; });
}
function skhFollowHtml_(d){
  var L=skhMissed_(d), F=S.skh=S.skh||{}, W=L.filter(function(x){ return x.wait; }), done=L.filter(function(x){ return !x.wait; });
  var one=function(x){ var s=x.s, ph=String(s.guardianPhone||'').replace(/[^\d+]/g,''), open=F.id===s.id;
    return '<div class="skhF" data-skhf="'+esc(s.id)+'"><button class="skhWho" data-scstu="'+esc(s.id)+'">'+schFace_(s)+'<span><b>'+esc(schName_(s))+'</b><small>'+esc([(schClass_(s.classId)||{}).name, skh_('row',{ n:x.n })].filter(Boolean).join(' · '))+'</small></span></button>'+
      (x.check ? '<p class="skhSaid">✓ '+esc(skh_('by',{ n:nameOf(x.check.by)||'', d:fmtDateNice_(x.check.date) }))+(x.check.note ? ': “'+esc(x.check.note)+'”' : '')+'</p>' : '')+
      (open ? '<div class="skhForm"><label class="f" for="skhNote">'+esc(skh_('what'))+'</label><div class="mdChips">'+['c_sick','c_work','c_moved','c_back','c_no'].map(function(k){ return '<button type="button" class="chip'+(F.note===skh_(k)?' on':'')+'" data-skh="say|'+k+'">'+esc(skh_(k))+'</button>'; }).join('')+'</div>'+
        '<input id="skhNote" maxlength="200" value="'+esc(F.note||'')+'" placeholder="'+esc(skh_('ph'))+'"><div class="btnRow"><button class="btn" data-skh="save|'+esc(s.id)+'"'+(S.schBusy?' disabled':'')+'>'+esc(skh_('save'))+'</button><button class="btn ghost" data-skh="shut">'+esc(skh_('cancel'))+'</button></div></div>'
      : '<div class="skhAct">'+(ph ? '<a class="btn ghost" href="tel:'+esc(ph)+'">📞 '+esc(skh_('call'))+(s.guardian ? ' '+esc(s.guardian) : '')+'</a>' : '<small>'+esc(skh_('noPhone'))+'</small>')+(x.wait ? '<button class="btn ghost" data-skh="open|'+esc(s.id)+'">✓ '+esc(skh_('checked'))+'</button>' : '')+'</div>')+'</div>'; };
  return '<section class="card" id="schFollow"><h3 style="margin-top:0">📞 '+esc(skh_('fu'))+(W.length ? ' · '+W.length : '')+'</h3>'+(L.length ? '<p class="hint">'+esc(skh_('fuSub'))+'</p>'+W.map(one).join('')+
    (done.length ? '<details class="skhDone"'+(W.length ? '' : ' open')+'><summary>'+esc(skh_('doneN',{ n:done.length }))+'</summary>'+done.map(one).join('')+'</details>' : '') : '<p class="hint">✅ '+esc(skh_('fuNone'))+'</p>')+'</section>';
}
function skhBirthdays_(d){
  var today=schToday_(), y=Number(today.slice(0,4)), out=[];
  skhActive_(d).forEach(function(s){ if(!s.dob) return; for(var i=0; i<=14; i++){ var day=schAddDays_(today, i); if(day.slice(5)===s.dob.slice(5) || (s.dob.slice(5)==='02-29' && day.slice(5)==='02-28' && schAddDays_(day,1).slice(5)==='03-01')){ out.push({ s:s, day:day, i:i, age:Number(day.slice(0,4))-Number(s.dob.slice(0,4)) }); break; } } });
  return out.sort(function(a,b){ return a.i-b.i; });
}
function skhHtml_(d){
  var today=schToday_(), mo=today.slice(0,7), cls=d.data.classes||[], kids=skhActive_(d), dow=function(iso){ return new Date(iso+'T00:00:00Z').getUTCDay(); };
  var on=function(iso){ return cls.filter(function(c){ return (c.days||[]).indexOf(dow(iso))>-1; }); }, T=on(today), marks=function(c){ var r=schRollFor_(c.id, today); return schPendingRoll_(c.id, today) || (r && r.marks) || null; };
  var todo=T.filter(function(c){ return !marks(c) && schInClass_(c.id, today).length; }), M=skhCame_(d, mo+'-01', today), pct=M.n ? Math.round(M.here/M.n*100) : null, h='<div class="mdPage tcPage skhPage" id="skhHome">';
  var hero=function(title, sub, btn){ return '<section class="hero mdHero tcHero" id="skhHero"><div class="mdHeroIn"><small>🏫 '+esc(t(S.mmBrowseMinistry))+' · '+esc(skhN_(kids.length===1?'kid':'kids', kids.length))+'</small><p class="tcHeroT">'+esc(title)+'</p>'+(sub ? '<small>'+esc(sub)+'</small>' : '')+(btn||'')+'</div>'+
    (pct==null ? '' : '<div class="tcRing" style="--p:'+pct+'" role="img" aria-label="'+esc(pct+'% '+skh_('month'))+'"><b>'+pct+'<i>%</i></b></div>')+'</section>'; };
  if(!cls.length || !kids.length){   // the first three steps, until they are done
    var step=function(done, label, op){ return '<li class="'+(done?'done':'')+'"><span>'+(done?'✅ ':'⬜ ')+esc(label)+'</span>'+(done || !op ? '' : '<button class="btn small" data-skh="'+op+'" style="margin:0">'+esc(skh_('go'))+'</button>')+'</li>'; };
    return h+hero(skh_('h0'), skh_('h0s'))+'<section class="card" id="skhStart">'+(d.canSetup || cls.length ? '<ol class="ydStartList">'+step(!!cls.length, skh_('s1'), d.canSetup ? 'setup' : '')+step(!!kids.length, skh_('s2'), cls.length ? 'add' : '')+step(false, skh_('s3'), '')+'</ol>' : '<p class="hint">'+esc(skh_('ask'))+'</p>')+'</section></div>';
  }
  if(todo.length) h+=hero(skhN_('hRoll', todo.length), todo.map(function(c){ return c.name+(c.time ? ' '+calTime_(c.time) : ''); }).join(' · '), '<button class="btn tcHeroB" data-skh="roll|'+esc(todo[0].id)+'">✅ '+esc(skh_('hGo'))+'</button>');
  else if(T.length){ var a=0, b=0; T.forEach(function(c){ var m=marks(c)||{}; Object.keys(m).forEach(function(k){ b++; if(m[k]!=='a') a++; }); }); h+=hero(skh_('hDone'), b ? skh_('hCame',{ a:a, b:b }) : ''); }
  else { var nx=''; for(var i=1; i<8 && !nx; i++) if(on(schAddDays_(today, i)).length) nx=schAddDays_(today, i); h+=hero(skh_('hOff'), nx ? skh_('hNext',{ d:t(SCH_DAYS[dow(nx)])+' '+fmtDateNice_(nx) }) : ''); }
  if(T.length) h+='<section class="card" id="skhToday"><h3>✅ '+esc(skh_('today'))+'</h3>'+T.map(function(c){ var m=marks(c), n=schInClass_(c.id, today).length, x={ p:0, a:0 }; if(m) Object.keys(m).forEach(function(k){ if(m[k]==='a') x.a++; else x.p++; });
    return '<button class="hdN skhC'+(m?' done':'')+'" data-skh="roll|'+esc(c.id)+'"><span class="hdTx"><b>'+esc(c.name)+'</b><small>'+esc([c.time ? calTime_(c.time) : '', schTeacher_(c), skhN_(n===1?'kid':'kids', n)].filter(Boolean).join(' · '))+'</small><small class="'+(m?'skhOk':'')+'">'+(m ? '✓ '+esc(skh_('came',{ a:x.p, b:x.a })) : esc(skh_('notYet')))+'</small></span>'+(m ? '<span aria-hidden="true">›</span>' : '<span class="btn small" style="margin:0">'+esc(skh_('take'))+'</span>')+'</button>'; }).join('')+'</section>';
  h+=skhFollowHtml_(d);
  var N=[], owe=schOwes_(schCurPeriod_()).length, noPh=kids.filter(function(s){ return !String(s.guardianPhone||'').trim(); }).length, noC=kids.filter(function(s){ return !schClass_(s.classId); }).length;
  if(owe) N.push(['💵', skhN_('nOwe', owe), '', 'tab|scpay']); if(noC) N.push(['🏫', skhN_('nClass', noC), '', 'tab|scstu']); if(noPh) N.push(['☎️', skhN_('nPhone', noPh), '', 'tab|scstu']);
  if(d.optIn && d.canSetup && !d.data.settings.count) N.push(['🔢', skh_('nCount'), skh_('nCountS'), 'tab|scdash']);
  if(N.length) h+='<section class="card" id="skhNeed"><h3>⚡ '+esc(skh_('need'))+'</h3>'+N.map(function(x){ return '<button class="hdN" data-skh="'+x[3]+'"><span class="skhI" aria-hidden="true">'+x[0]+'</span><span class="hdTx"><b>'+esc(x[1])+'</b>'+(x[2] ? '<small>'+esc(x[2])+'</small>' : '')+'</span><span aria-hidden="true">›</span></button>'; }).join('')+'</section>';
  h+='<div class="mdTwo">';
  var C=cls.map(function(c){ var o=skhCame_(d, mo+'-01', today, c.id); return { c:c, p:o.n ? Math.round(o.here/o.n*100) : null }; }).filter(function(x){ return x.p!=null; }).sort(function(x,y){ return x.p-y.p; });
  if(C.length) h+='<section class="card" id="skhClasses"><h3>🏫 '+esc(skh_('cls'))+'</h3><p class="hint">'+esc(skh_('clsSub'))+'</p><div class="schBars">'+C.map(function(x){ return '<div class="schBarRow"><span>'+esc(x.c.name)+'</span><span class="schBar"><i style="width:'+x.p+'%"></i></span><b>'+x.p+'%</b></div>'; }).join('')+'</div></section>';
  var W=[], mon=schAddDays_(today, -((dow(today)+6)%7)); for(var w=7; w>=0; w--){ var f=schAddDays_(mon, -7*w), o=skhCame_(d, f, schAddDays_(f, 6)); W.push({ f:f, p:o.n ? Math.round(o.here/o.n*100) : null }); }
  if(W.filter(function(x){ return x.p!=null; }).length>1) h+='<section class="card" id="skhTrend"><h3>📈 '+esc(skh_('trend'))+'</h3><p class="hint">'+esc(skh_('trendSub'))+'</p><div class="skhBars" role="img" aria-label="'+esc(W.filter(function(x){ return x.p!=null; }).map(function(x){ return fmtDateNice_(x.f)+': '+x.p+'%'; }).join('; '))+'">'+W.map(function(x){ return '<span><b>'+(x.p==null ? '–' : x.p+'%')+'</b><i style="height:'+(x.p==null ? 0 : Math.max(3, x.p*.9))+'px"></i><small>'+esc(x.f.slice(8)*1+'/'+x.f.slice(5,7)*1)+'</small></span>'; }).join('')+'</div></section>';
  var B=skhBirthdays_(d); if(B.length) h+='<section class="card" id="skhBdays"><h3>🎂 '+esc(skh_('bd'))+'</h3>'+B.slice(0,8).map(function(x){ return '<div class="hdLine"><b>'+esc(schName_(x.s))+'</b><small>'+esc((x.i ? fmtDateNice_(x.day) : skh_('bdT'))+' · '+skh_('turns',{ n:x.age }))+'</small></div>'; }).join('')+'</section>';
  var tile=function(k, n){ return !n && k!=='n' ? '' : '<div><b>'+n+'</b><span>'+esc(skh_('w_'+k))+'</span></div>'; }, spon=kids.filter(function(s){ return s.fee && s.fee.mode==='free'; }).length;
  h+='<section class="card" id="skhKids"><h3>🎒 '+esc(skh_('who'))+'</h3><div class="tcYear">'+tile('n', kids.length)+(spon ? tile('spon', spon) : '')+tile('new', kids.filter(function(s){ return String(s.start||'').slice(0,7)===mo; }).length)+tile('disc', kids.filter(function(s){ return s.faith && s.faith.disc; }).length)+'</div><button class="btn ghost" data-skh="add">＋ '+esc(skh_('addKid'))+'</button></section>';
  return h+'</div></div>';
}
document.addEventListener('click', function(e){
  var b=e.target && e.target.closest && e.target.closest('[data-skh]'); if(!b) return; var d=schD_(); if(!d) return;
  var a=b.getAttribute('data-skh').split('|'), op=a[0], x=a[1], F=S.skh=S.skh||{}; gpTap();
  var tab=function(k){ S.mmTab=k; S.mmTabTouched=true; S.schPage=null; mmTabKeep_(k); render(); window.scrollTo(0,0); };
  if(op==='roll'){ S.schRoll={ key:S.sch.key, classId:x, date:schToday_(), marks:null }; tab('sctoday'); }
  else if(op==='tab') tab(x);
  else if(op==='setup'){ S.schSet=null; schGo_('setup'); }
  else if(op==='add'){ S.mmTab='scstu'; S.mmTabTouched=true; S.schFormFrom=null; schOpenForm_('student', { kh:'', en:'', classId:(d.data.classes[0]||{}).id||'', start:schToday_(), fee:{ mode:'full' } }); }
  else if(op==='open'){ F.id=x; F.note=''; render(); }
  else if(op==='shut'){ F.id=''; F.note=''; render(); }
  else if(op==='say'){ F.note=skh_(x); render(); }
  else if(op==='save'){ var i=document.getElementById('skhNote'); F.note=i ? i.value : F.note; schCall_('schoolCheck', [x, F.note||''], skh_('saved'), function(){ F.id=''; F.note=''; }); }
});
document.addEventListener('input', function(e){ if(e.target && e.target.id==='skhNote' && S.skh) S.skh.note=e.target.value; });   // kept across a redraw
