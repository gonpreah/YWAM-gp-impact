/* ==================== the school tool (YDC; Nov 2026, Uriah) ====================
   "A really good software for managing a school … add students, … grades, taking roll, testing the
   students … names, photo, keep tabs of all of their students … use their phones to take a photo of the
   student … they fill out the tests on paper … then have they paid." My Ministry for a ministry in
   SCHOOL_TOOL (taxonomy.js; YDC for now) has the tabs Today · Students · Tests · Payments · Dashboard,
   then Tasks · OKRs — no Numbers tab: every metric counts itself from what is done here (api.js, "the
   school tool", schoolSync_). Locations, classes, the fee and the pass mark are set up in the app
   (⚙️ Set up the school: the ministry's leaders, its department's director, admins).
   One schoolBoard load per open (S.sch), every save answers with the whole board again. The roll is
   kept on this phone when there is no connection (the offline queue, 01-core.js) and sent later.
   Children's details: only the ministry's own people see any of it. */
var SCH_TABS=['sctoday','scstu','sctest','scgrade','scpay','scdash'];
function isSchoolMinistry_(dept, min){ return typeof schoolToolFor==='function' && !!schoolToolFor(dept, min); }
/* a community school (SCHOOL_TOOL optIn — Ponlork School, LTN, Sry Noi, GP Education): its page still opens on the shared
   Today and keeps its Scorecard — every metric typed as before — with the school tool's tabs between them. The tool
   counts nothing until its leader switches it on (the Dashboard's #schCount). */
function schOptIn_(dept, min){ var c=typeof schoolToolFor==='function' ? schoolToolFor(dept, min) : null; return !!(c && c.optIn); }
function schTabs_(sel){
  var own=[['sctoday',t('Today')],['scstu',t('Students')],['sctest',t('Tests')],['scpay',t('Payments')],['scdash',t('Dashboard')]];
  if(sel && isYdcMin_(sel.dept, sel.min) && ydTrackOn_()) own.splice(3, 0, ['scgrade',yd_('tab')]);   // YDC's classroom tracking, in beta (end of this file)
  if(sel && isYdcMin_(sel.dept, sel.min) && ydcCanClient_()) own.splice(1, 0, ['yfin',t('Finance')]);   // YDC's finances (teams/53-ydcfin.js)
  if(!sel || !schOptIn_(sel.dept, sel.min)) return own;
  own[0]=['sctoday',t('Roll')];
  return [['mmtoday',t('Today')]].concat(own, [['numbers',t('Scorecard')]]);
}
function schScope_(){ var d=S.sch && S.sch.d; return { dept:S.mmBrowseDept, ministry:S.mmBrowseMinistry, campus:(d && d.campus) || S.me.campus }; }
function schKey_(){ return (S.mmBrowseDept||'')+'|'+(S.mmBrowseMinistry||''); }
function schD_(){ return S.sch && S.sch.key===schKey_() ? S.sch.d : null; }
function schToday_(){ var d=schD_(); return (d && d.today) || todayStr(); }
function schAddDays_(iso, n){ var x=new Date(iso+'T00:00:00Z'); x.setUTCDate(x.getUTCDate()+n); return x.toISOString().slice(0,10); }
function schMoney_(n){ n=Number(n)||0; return '$'+(Math.round(n*100)/100).toFixed(2).replace(/\.00$/,''); }
function schName_(s){ if(!s) return ''; return LANG==='km' ? (s.kh || s.en) : (s.en || s.kh); }
function schOtherName_(s){ if(!s) return ''; var a=schName_(s), b=LANG==='km' ? s.en : s.kh; return b && b!==a ? b : ''; }
function schById_(list, id){ return (list||[]).filter(function(x){ return x.id===id; })[0] || null; }
function schClass_(id){ var d=schD_(); return d ? schById_(d.data.classes, id) : null; }
function schStudent_(id){ var d=schD_(); return d ? schById_(d.data.students, id) : null; }
function schClassName_(c){ if(!c) return t('No class'); var d=schD_(), l=d ? schById_(d.data.locations, c.locationId) : null; return c.name+(l ? ' · '+l.name : ''); }
function schActiveOn_(s, day){ return !!s && (s.start||'')<=day && !(s.status==='left' && s.leftOn && s.leftOn<=day); }
function schInClass_(classId, day){ var d=schD_(); if(!d) return []; return d.data.students.filter(function(s){ return s.classId===classId && schActiveOn_(s, day); }).sort(function(a,b){ return schName_(a).localeCompare(schName_(b)); }); }
function schFace_(s){ var d=schD_(), th=d && d.thumbs && d.thumbs[s.id];
  return th ? '<img class="avatar schFaceImg" src="data:image/jpeg;base64,'+esc(th)+'" alt="">' : '<div class="avatar schFaceImg ph">'+esc(initials(schName_(s)))+'</div>'; }
function schTeacher_(c){ if(!c) return ''; if(c.teacherId){ var p=personOf(c.teacherId); return p ? p.name : ''; } return c.teacherName||''; }
var SCH_DAYS=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
function schDaysText_(c){ return (c.days||[]).map(function(n){ return t(SCH_DAYS[n]); }).join(' · '); }
function schErr_(e){
  var m={ name_needed:t('Add a name first.'), bad_class:t('Pick a class.'), bad_location:t('Pick a location.'), bad_date:t('That date can’t be used.'),
    bad_out_of:t('Say what the test is out of.'), subject_needed:t('Add the subject.'), bad_amount:t('Type the amount.'), bad_period:t('Pick what the payment is for.'),
    bad_student:t('Pick a student.'), in_use:t('That is still in use, so it can’t be deleted.'), not_setup:t('Only the ministry’s leaders can change the set-up.'),
    too_many:t('That list is full.'), too_large:t('That photo is too large.'), bad_file:t('That photo couldn’t be read.'), not_authorized:t('You can’t open this school.') };
  return m[e] || t('That didn’t save — try again.');
}
/* ---- loading and saving ---- */
function schLoad_(){
  var key=schKey_();
  S.sch={ key:key, d:null, loading:true, err:'' };
  run('schoolBoard',[S.auth.user,S.auth.pin,schScope_()],function(d){
    if(S.sch.key!==key) return;
    S.sch.loading=false;
    if(d && d.ok) S.sch.d=d; else S.sch.err=schErr_(d && d.err);
    render();
  }, function(e){ if(S.sch.key!==key) return; S.sch.loading=false; S.sch.err=(e && e.message) || t('Connection problem — try again.'); render(); });
}
function schAdopt_(d){ if(d && d.ok && S.sch && S.sch.key===d.dept+'|'+d.ministry) S.sch.d=d; }
function schCall_(fn, extra, okMsg, then){
  if(S.schBusy) return;
  S.schBusy=true; render();
  run(fn,[S.auth.user,S.auth.pin,schScope_()].concat(extra),function(d){
    S.schBusy=false;
    if(d && d.ok){ schAdopt_(d); if(okMsg) showMsg(okMsg); if(then) then(d); }
    else showMsg(schErr_(d && d.err));
    render();
  }, function(){ S.schBusy=false; showMsg(t('Connection problem — try again.')); render(); });
}
function schLoadHtml_(){
  if(S.sch && S.sch.err) return '<div class="card"><p class="sub" style="margin:0 0 8px">⚠️ '+esc(t('Couldn’t load the school.'))+'</p><p class="hint" style="margin:0 0 8px;overflow-wrap:anywhere">'+esc(S.sch.err)+'</p>'+
    '<button class="btn ghost" id="schRetry" style="margin-top:0">'+esc(t('Try again'))+'</button></div>';
  return '<div class="card"><p class="sub" style="margin:0">'+esc(t('Loading…'))+'</p></div>';
}
/* ---- the pane ---- */
function schPaneHtml_(cur){
  var d=schD_();
  if(!d) return schLoadHtml_();
  var h='';
  var pend=schPendingRolls_();
  if(pend) h+='<p class="banner" id="schPending">📡 '+esc(gpT('{n} roll saved on this phone — it will send when you’re online.',{n:pend}))+'</p>';
  var pg=S.schPage;
  if(pg){
    if(pg==='setup') return h+schSetupHtml_(d);
    if(pg==='form') return h+schFormHtml_();
    if(pg.indexOf('student:')===0) return h+schStudentHtml_(pg.slice(8));
    if(pg.indexOf('report:')===0) return h+schReportHtml_(pg.slice(7));
    if(pg.indexOf('receipt:')===0) return h+schReceiptHtml_(pg.slice(8));
  }
  if(cur==='scstu') return h+schStudentsHtml_(d);
  if(cur==='sctest') return h+schTestsHtml_(d);
  if(cur==='scgrade' && ydTrackOn_()) return h+ydGradesHtml_(d);
  if(cur==='scpay') return h+schPayHtml_(d);
  if(cur==='scdash') return h+schDashHtml_(d);
  return h+schTodayHtml_(d);
}
function schBackHtml_(){ return '<button class="linkbtn" id="schBack" style="text-align:left;text-decoration:none;padding-left:0">← '+esc(t('Back'))+'</button>'; }
function schNeedSetupHtml_(d){
  return '<div class="card" id="schNoClass"><h3 style="margin-top:0">🏫 '+esc(t('No classes yet'))+'</h3><p class="sub" style="margin:0 0 8px">'+
    esc(d.canSetup ? t('Add your locations and classes first — then students, the roll and tests.') : t('Ask the ministry’s leader to set up the locations and classes.'))+'</p>'+
    (d.canSetup ? '<button class="btn" id="schSetupGo" style="margin-top:0">⚙️ '+esc(t('Set up the school'))+'</button>' : '')+'</div>';
}
/* ---------- Today: taking roll ---------- */
var SCH_MARK_NEXT={ p:'a', a:'l', l:'p' };
function schRollFor_(classId, date){ var d=schD_(); return d ? (d.rolls||[]).filter(function(r){ return r.classId===classId && r.date===date; })[0] || null : null; }
function schRollDraft_(){
  var d=schD_(), today=schToday_();
  var R=S.schRoll;
  if(!R || R.key!==S.sch.key || !schClass_(R.classId)){
    var dow=new Date(today+'T00:00:00Z').getUTCDay();
    var todays=d.data.classes.filter(function(c){ return (c.days||[]).indexOf(dow)>-1; });
    var c=(todays[0] || d.data.classes[0]);
    R=S.schRoll={ key:S.sch.key, classId:c ? c.id : '', date:today, marks:null };
  }
  if(!R.marks){
    var had=schRollFor_(R.classId, R.date), pend=schPendingRoll_(R.classId, R.date);
    R.marks={};
    schInClass_(R.classId, R.date).forEach(function(s){ R.marks[s.id]='p'; });
    var src=pend || (had && had.marks) || null;
    if(src) Object.keys(src).forEach(function(k){ R.marks[k]=src[k]; });
    R.saved=!!(had || pend);
    var pendItem=pend ? gpQueueList_().filter(function(x){ return x.key===schQueueKey_(R.classId, R.date); })[0] : null;
    R.hw=Object.assign({}, (pendItem && pendItem.args[6]) || (had && had.hw) || {}); R.qz=Object.assign({}, (pendItem && pendItem.args[7]) || (had && had.qz) || {});
  }
  return R;
}
function schTodayHtml_(d){
  if(!d.data.classes.length) return schNeedSetupHtml_(d);
  var R=schRollDraft_(), today=schToday_();
  var dow=new Date(R.date+'T00:00:00Z').getUTCDay();
  var h='<div class="card" id="schRoll"><h3 style="margin-top:0">✅ '+esc(t('Take the roll'))+'</h3>';
  h+='<div class="schChips" id="schRollClasses">'+d.data.classes.map(function(c){
    var on=c.id===R.classId, meets=(c.days||[]).indexOf(dow)>-1;
    return '<button class="chip'+(on?' on':'')+'" data-scrollclass="'+esc(c.id)+'">'+esc(c.name)+(meets ? ' •' : '')+'</button>'; }).join('')+'</div>';
  h+='<label class="f" for="schRollDate">'+esc(t('Day'))+'</label><input type="date" id="schRollDate" value="'+esc(R.date)+'" min="'+esc(schAddDays_(today,-14))+'" max="'+esc(today)+'">';
  var c=schClass_(R.classId);
  if(c) h+='<p class="hint" style="margin:6px 0">'+esc(schClassName_(c))+(schTeacher_(c) ? ' · '+esc(schTeacher_(c)) : '')+(c.time ? ' · '+esc(c.time) : '')+'</p>';
  var kids=schInClass_(R.classId, R.date);
  if(!kids.length) h+='<p class="sub">'+esc(t('No students in this class yet.'))+'</p>';
  else {
    var n={ p:0, a:0, l:0, e:0 }, yd=ydTrackOn_(); kids.forEach(function(s){ n[R.marks[s.id]||'p']++; });
    h+='<p class="sub" id="schRollCount">'+esc(gpT('{p} here · {a} absent · {l} late',{p:n.p, a:n.a, l:n.l}))+(yd || n.e ? esc(' · '+yd_('excusedN',{n:n.e})) : '')+'</p>';
    h+='<p class="hint" style="margin:0 0 6px">'+esc(yd ? yd_('rollHint') : t('Everyone starts as here. Tap a face: absent, then late, then here again.'))+'</p>';
    h+='<div class="schGrid">'+kids.map(function(s){ var m=R.marks[s.id]||'p';
      return '<button class="schFace m-'+m+'" data-scmark="'+esc(s.id)+'">'+schFace_(s)+'<span class="schFaceName">'+esc(schName_(s))+'</span><span class="schMark">'+esc(m==='p' ? t('Here') : m==='a' ? t('Absent') : m==='e' ? yd_('excused') : t('Late'))+'</span></button>'; }).join('')+'</div>';
    if(yd) h+=ydDayScoresHtml_(R, kids);
    h+='<button class="btn" id="schRollSave"'+(S.schBusy?' disabled':'')+'>'+esc(R.saved ? t('Save the roll again') : t('Save the roll'))+'</button>';
    if(R.saved) h+='<p class="hint" id="schRollSaved">✓ '+esc(t('A roll is saved for this day — saving again replaces it.'))+'</p>';
  }
  return h+'</div>';
}
/* the roll waiting on this phone (the offline queue) */
function schQueueKey_(classId, date){ return 'school:'+(S.sch ? S.sch.key : '')+'|'+(schScope_().campus)+'|'+classId+'|'+date; }
function schPendingRoll_(classId, date){ var k=schQueueKey_(classId, date), it=gpQueueList_().filter(function(x){ return x.key===k; })[0]; return it ? it.args[5] : null; }
function schPendingRolls_(){ var p='school:'+(S.sch ? S.sch.key : '')+'|'; return gpQueueList_().filter(function(x){ return x.key.indexOf(p)===0; }).length; }
function schSaveRoll_(){
  var R=S.schRoll; if(!R || !R.classId) return;
  var marks={}; schInClass_(R.classId, R.date).forEach(function(s){ marks[s.id]=R.marks[s.id]||'p'; });
  var args=[S.auth.user,S.auth.pin,schScope_(),R.classId,R.date,marks];
  if(ydTrackOn_()){ var hw={}, qz={}; schInClass_(R.classId, R.date).forEach(function(s){ if(R.hw && R.hw[s.id]!=null && R.hw[s.id]!=='') hw[s.id]=R.hw[s.id]; if(R.qz && R.qz[s.id]!=null && R.qz[s.id]!=='') qz[s.id]=R.qz[s.id]; }); args.push(hw, qz); }
  function queue(){
    gpQueuePut_(schQueueKey_(R.classId, R.date), 'schoolRoll', args);
    R.saved=true; S.schBusy=false;
    showMsg(t('Saved on this phone — will send when online.')); render();
  }
  if(!gpOnline_()){ queue(); return; }
  S.schBusy=true; render();
  run('schoolRoll', args, function(d){
    S.schBusy=false;
    if(d && d.ok){ schAdopt_(d); R.saved=true; showMsg(t('Roll saved ✓')); }
    else showMsg(schErr_(d && d.err));
    render();
  }, queue);
}
/* ---------- Students ---------- */
function schStudentsHtml_(d){
  if(!d.data.classes.length) return schNeedSetupHtml_(d);
  var q=String(S.schFind||'').trim().toLowerCase(), cf=S.schClassF||'', lf=ydTrackOn_() ? (S.schLevelF||0) : 0;
  var list=d.data.students.filter(function(s){ return (!cf || s.classId===cf) && (!lf || ((schClass_(s.classId)||{}).level===lf)) && (!q || (s.kh+' '+s.en+' '+(s.village||'')).toLowerCase().indexOf(q)>-1); })
    .sort(function(a,b){ return schName_(a).localeCompare(schName_(b)); });
  var here=list.filter(function(s){ return s.status!=='left'; }), left=list.filter(function(s){ return s.status==='left'; });
  var h='<div class="card" id="schStudents"><div class="schHeadRow"><h3 style="margin:0">🧒 '+esc(t('Students'))+' · '+here.length+'</h3>'+
    '<button class="btn dtsAdd" id="schAddStu" style="margin:0">＋ '+esc(t('Add a student'))+'</button></div>';
  h+='<label class="gtFind">'+gptIc_('search')+'<input type="search" id="schFind" value="'+esc(S.schFind||'')+'" placeholder="'+esc(t('Search a name or village'))+'" autocomplete="off"></label>';
  h+='<div class="schChips"><button class="chip'+(!cf?' on':'')+'" data-scclassf="">'+esc(t('All classes'))+'</button>'+d.data.classes.map(function(c){
    return '<button class="chip'+(cf===c.id?' on':'')+'" data-scclassf="'+esc(c.id)+'">'+esc(c.name)+'</button>'; }).join('')+'</div>';
  if(ydTrackOn_()) h+=ydLevelChipsHtml_(d, lf);
  var grid=function(arr){ return '<div class="schGrid">'+arr.map(function(s){
    return '<button class="schFace" data-scstu="'+esc(s.id)+'">'+schFace_(s)+'<span class="schFaceName">'+esc(schName_(s))+'</span><span class="schMark">'+esc((schClass_(s.classId)||{}).name||'')+'</span></button>'; }).join('')+'</div>'; };
  h+= here.length ? grid(here) : '<p class="sub" style="margin:8px 0 0">'+esc(q ? t('Nobody by that name.') : t('No students yet — add the first one.'))+'</p>';
  if(left.length) h+='<details class="schFold"><summary>'+esc(gpT('Left the school · {n}',{n:left.length}))+'</summary>'+grid(left)+'</details>';
  return h+'</div>';
}
function schAttendance_(sid, from, to){
  var d=schD_(), n=0, here=0, late=0, absent=0;
  (d.rolls||[]).forEach(function(r){ if((from && r.date<from) || (to && r.date>to)) return; var m=r.marks && r.marks[sid]; if(!m) return; n++; if(m==='a') absent++; else { here++; if(m==='l') late++; } });
  return { n:n, here:here, late:late, absent:absent, pct: n ? Math.round(here/n*100) : null };
}
function schTestsOf_(sid, from, to){
  var d=schD_();
  return d.data.tests.filter(function(x){ return x.scores && (sid in x.scores) && (!from || x.date>=from) && (!to || x.date<=to); })
    .sort(function(a,b){ return a.date<b.date ? -1 : 1; }).map(function(x){ var pc=Math.round(x.scores[sid]/x.outOf*100); return { t:x, score:x.scores[sid], pct:pc, pass:pc>=d.data.settings.passMark }; });
}
function schStudentHtml_(id){
  var d=schD_(), s=schStudent_(id);
  if(!s) return schBackHtml_()+'<p class="sub">'+esc(t('That student isn’t here any more.'))+'</p>';
  var c=schClass_(s.classId), full=S.schPhotos && S.schPhotos[s.id];
  var h=schBackHtml_()+'<div class="card" id="schStu" data-scstuid="'+esc(s.id)+'"><div class="schStuTop">'+
    (full ? '<img class="schStuPhoto" src="data:image/jpeg;base64,'+esc(full)+'" alt="">' : schFace_(s))+
    '<div><div class="schStuName">'+esc(schName_(s))+'</div>'+(schOtherName_(s) ? '<div class="sub">'+esc(schOtherName_(s))+'</div>' : '')+
    '<div class="hint">'+esc(schClassName_(c))+(s.status==='left' ? ' · '+esc(gpT('Left {date}',{date:fmtDateNice_(s.leftOn)})) : '')+'</div></div></div>';
  h+='<label class="btn ghost schPhotoBtn" for="schPhotoIn">📷 '+esc(s.hasPhoto ? t('Take a new photo') : t('Take a photo'))+'</label>'+
    '<input type="file" id="schPhotoIn" accept="image/*" capture="environment" style="display:none">';
  var att=schAttendance_(s.id);
  h+='<div class="mmGrid schStats"><div class="mmTile"><div class="mmTileNum">'+(att.pct==null ? '—' : att.pct+'%')+'</div><div class="mmTileLbl">'+esc(t('Attendance'))+'</div></div>'+
    '<div class="mmTile"><div class="mmTileNum">'+att.absent+'</div><div class="mmTileLbl">'+esc(t('Days absent'))+'</div></div>';
  var ts=schTestsOf_(s.id), avg=ts.length ? Math.round(ts.reduce(function(a,x){ return a+x.pct; },0)/ts.length) : null;
  h+='<div class="mmTile"><div class="mmTileNum">'+(avg==null ? '—' : avg+'%')+'</div><div class="mmTileLbl">'+esc(t('Test average'))+'</div></div></div>';
  var rows=[[t('Sex'), s.sex==='m' ? t('Male') : s.sex==='f' ? t('Female') : ''],[t('Date of birth'), s.dob ? fmtDateNice_(s.dob)+' '+s.dob.slice(0,4) : ''],[t('Village'), s.village],
    [t('Parent or guardian'), s.guardian],[t('Guardian’s phone'), s.guardianPhone],[t('Started'), s.start ? fmtDateNice_(s.start)+' '+s.start.slice(0,4) : ''],
    [t('Fee'), s.fee && s.fee.mode==='free' ? t('Sponsored — free') : s.fee && s.fee.mode==='discount' ? gpT('Discount: {amt}',{amt:schMoney_(s.fee.amount)}) : t('Full fee')]];
  h+='<dl class="schDl">'+rows.filter(function(r){ return r[1]; }).map(function(r){ return '<dt>'+esc(r[0])+'</dt><dd>'+(r[0]===t('Guardian’s phone') ? '<a href="tel:'+esc(r[1].replace(/\s/g,''))+'">'+esc(r[1])+'</a>' : esc(r[1]))+'</dd>'; }).join('')+'</dl>';
  if(s.notes) h+='<p class="sub schNotes">'+esc(s.notes)+'</p>';
  h+='<div class="schBtnRow"><button class="btn ghost" data-scedit="student|'+esc(s.id)+'">✏️ '+esc(t('Edit'))+'</button>'+
    '<button class="btn ghost" data-screport="'+esc(s.id)+'">📄 '+esc(t('Report card'))+'</button></div></div>';
  // faith & life
  var f=s.faith||{};
  var FA=[['disc',t('In discipleship')],['church',t('Brought to a local church')],['salv',t('Salvation')],['bapt',t('Baptism')]];
  h+='<div class="card" id="schFaith"><h3 style="margin-top:0">🙏 '+esc(t('Faith and life'))+'</h3>'+FA.map(function(x){
    var on=!!f[x[0]];
    return '<div class="schFaithRow"><label class="schTick"><input type="checkbox" data-scfaith="'+x[0]+'"'+(on?' checked':'')+'> '+esc(x[1])+'</label>'+
      (on ? '<input type="date" data-scfaithdate="'+x[0]+'" value="'+esc(f[x[0]])+'" max="'+esc(schToday_())+'" aria-label="'+esc(x[1])+'">' : '')+'</div>';
  }).join('')+'<p class="hint" style="margin:6px 0 0">'+esc(t('Salvations, baptisms, discipleship and church count in the ministry’s numbers by these dates.'))+'</p></div>';
  // tests
  h+='<div class="card"><h3 style="margin-top:0">📝 '+esc(t('Tests'))+'</h3>'+(ts.length ? '<table class="schTbl"><tbody>'+ts.slice().reverse().map(function(x){
    return '<tr><td>'+esc(x.t.subject)+'<div class="hint">'+esc(fmtDateNice_(x.t.date))+'</div></td><td class="num">'+esc(x.score+' / '+x.t.outOf)+'</td><td class="num '+(x.pass?'ok':'bad')+'">'+x.pct+'%</td></tr>'; }).join('')+'</tbody></table>'
    : '<p class="sub" style="margin:0">'+esc(t('No test scores yet.'))+'</p>')+'</div>';
  // payments
  var pays=d.data.payments.filter(function(p){ return p.studentId===s.id; }).sort(function(a,b){ return a.date<b.date ? 1 : -1; });
  h+='<div class="card"><div class="schHeadRow"><h3 style="margin:0">💵 '+esc(t('Payments'))+'</h3><button class="btn dtsAdd" data-scpayfor="'+esc(s.id)+'" style="margin:0">＋ '+esc(t('Record a payment'))+'</button></div>'+
    (pays.length ? '<table class="schTbl"><tbody>'+pays.map(function(p){ return '<tr><td>'+esc(fmtDateNice_(p.date))+'<div class="hint">'+esc(schPeriodName_(p.period))+'</div></td><td class="num">'+esc(schMoney_(p.amount))+'</td><td><button class="linkbtn" data-screceipt="'+esc(p.id)+'">'+esc(t('Receipt'))+'</button></td></tr>'; }).join('')+'</tbody></table>'
    : '<p class="sub" style="margin:6px 0 0">'+esc(t('No payments yet.'))+'</p>')+'</div>';
  if(!pays.length) h+='<button class="linkbtn danger" data-scdel="student|'+esc(s.id)+'">'+esc(t('Delete this student'))+'</button>';
  return h;
}
/* ---------- Tests ---------- */
function schTestStats_(x){
  var d=schD_(), ids=Object.keys(x.scores||{}), pm=d.data.settings.passMark;
  if(!ids.length) return { n:0, avg:null, pass:0 };
  var pcs=ids.map(function(k){ return x.scores[k]/x.outOf*100; });
  return { n:ids.length, avg:Math.round(pcs.reduce(function(a,b){ return a+b; },0)/ids.length), pass:pcs.filter(function(p){ return p>=pm; }).length };
}
function schTestsHtml_(d){
  if(!d.data.classes.length) return schNeedSetupHtml_(d);
  var list=d.data.tests.slice().sort(function(a,b){ return a.date<b.date ? 1 : a.date>b.date ? -1 : 0; });
  var h='<div class="card" id="schTests"><div class="schHeadRow"><h3 style="margin:0">📝 '+esc(t('Tests'))+'</h3><button class="btn dtsAdd" id="schAddTest" style="margin:0">＋ '+esc(t('New test'))+'</button></div>'+
    '<p class="hint" style="margin:6px 0">'+esc(gpT('The students do the test on paper; type each score here. Pass mark: {pm}%.',{pm:d.data.settings.passMark}))+'</p>';
  if(!list.length) h+='<p class="sub" style="margin:0">'+esc(t('No tests yet.'))+'</p>';
  else h+=list.map(function(x){ var st=schTestStats_(x), c=schClass_(x.classId);
    return '<button class="schRowBtn" data-scedit="test|'+esc(x.id)+'"><span><b>'+esc(x.subject)+'</b><span class="hint"> · '+esc((c||{}).name||'')+' · '+esc(fmtDateNice_(x.date))+'</span></span>'+
      '<span class="schRowRight">'+(st.n ? esc(gpT('avg {a}% · {p} of {n} passed',{a:st.avg, p:st.pass, n:st.n})) : esc(t('No scores yet')))+((x.papers||[]).length ? ' · 📷' : '')+'</span></button>'; }).join('');
  return h+'</div>';
}
/* ---------- Payments ---------- */
function schPeriodName_(p){
  if(/^\d{4}-\d{2}$/.test(p||'')){ var dt=new Date(p+'-01T00:00:00'); return isNaN(dt) ? p : dt.toLocaleDateString(LANG==='km'?'km-KH':'en-GB', { month:'long', year:'numeric' }); }
  var d=schD_(), tm=d ? schById_(d.data.settings.terms, p) : null; return tm ? tm.name : (p||'');
}
function schCurPeriod_(){
  var d=schD_(), st=d.data.settings, today=schToday_();
  if(S.schPeriod) return S.schPeriod;
  if(st.fee.per==='term'){ var tm=st.terms.filter(function(x){ return x.from<=today && today<=x.to; })[0] || st.terms[st.terms.length-1]; if(tm) return tm.id; }
  return today.slice(0,7);
}
function schOwes_(period){
  var d=schD_(), st=d.data.settings, today=schToday_(), out=[];
  d.data.students.forEach(function(s){
    if(!schActiveOn_(s, today)) return;
    var mode=(s.fee && s.fee.mode) || 'full'; if(mode==='free') return;
    var due=mode==='discount' ? Number(s.fee.amount)||0 : Number(st.fee.amount)||0; if(!due) return;
    var paid=d.data.payments.filter(function(p){ return p.studentId===s.id && p.period===period; }).reduce(function(a,p){ return a+p.amount; },0);
    if(paid < due-0.001) out.push({ s:s, due:due, paid:paid, owes:Math.round((due-paid)*100)/100 });
  });
  return out;
}
function schPayHtml_(d){
  var st=d.data.settings, period=schCurPeriod_(), today=schToday_();
  var h='<div class="card" id="schPay"><div class="schHeadRow"><h3 style="margin:0">💵 '+esc(t('Payments'))+'</h3><button class="btn dtsAdd" id="schAddPay" style="margin:0">＋ '+esc(t('Record a payment'))+'</button></div>';
  if(!st.fee.amount) h+='<p class="hint" style="margin:6px 0">'+esc(d.canSetup ? t('Set the fee in ⚙️ Set up the school to see who still owes.') : t('The fee isn’t set yet — the ministry’s leader sets it.'))+'</p>';
  h+='<label class="f" for="schPeriod">'+esc(t('For'))+'</label>';
  if(st.fee.per==='term' && st.terms.length) h+='<select id="schPeriod">'+st.terms.map(function(x){ return '<option value="'+esc(x.id)+'"'+(x.id===period?' selected':'')+'>'+esc(x.name)+'</option>'; }).join('')+'</select>';
  else h+='<input type="month" id="schPeriod" value="'+esc(/^\d{4}-\d{2}$/.test(period) ? period : today.slice(0,7))+'">';
  var owes=schOwes_(period), total=owes.reduce(function(a,o){ return a+o.owes; },0);
  var mo=(/^\d{4}-\d{2}$/.test(period) ? period : today.slice(0,7));
  var inMonth=d.data.payments.filter(function(p){ return p.date.slice(0,7)===mo; }).reduce(function(a,p){ return a+p.amount; },0);
  h+='<div class="mmGrid schStats"><div class="mmTile"><div class="mmTileNum" id="schOwedTotal">'+esc(schMoney_(total))+'</div><div class="mmTileLbl">'+esc(t('Still owed'))+'</div></div>'+
    '<div class="mmTile"><div class="mmTileNum" id="schMonthTotal">'+esc(schMoney_(inMonth))+'</div><div class="mmTileLbl">'+esc(gpT('Paid in {month}',{month:schPeriodName_(mo)}))+'</div></div></div>';
  h+='<h4>'+esc(t('Still owes'))+' · '+owes.length+'</h4>';
  if(!owes.length) h+='<p class="sub" id="schOwesNone">'+esc(t('Nobody owes anything for this.'))+'</p>';
  else {
    var byClass={}; owes.forEach(function(o){ (byClass[o.s.classId]=byClass[o.s.classId]||[]).push(o); });
    h+='<div id="schOwes">'+Object.keys(byClass).map(function(cid){
      return '<div class="schOweClass"><div class="gtPickDept">'+esc((schClass_(cid)||{}).name||t('No class'))+'</div>'+byClass[cid].map(function(o){
        return '<div class="schOwe" data-scowe="'+esc(o.s.id)+'"><span>'+esc(schName_(o.s))+(o.paid ? '<span class="hint"> · '+esc(gpT('paid {amt}',{amt:schMoney_(o.paid)}))+'</span>' : '')+'</span>'+
          '<span class="schRowRight"><b>'+esc(schMoney_(o.owes))+'</b> <button class="linkbtn" data-scpayfor="'+esc(o.s.id)+'">'+esc(t('Record'))+'</button></span></div>'; }).join('')+'</div>'; }).join('')+'</div>';
  }
  var recent=d.data.payments.slice().sort(function(a,b){ return a.date<b.date ? 1 : a.date>b.date ? -1 : (a.at<b.at?1:-1); }).slice(0,30);
  h+='<h4>'+esc(t('Latest payments'))+'</h4>'+(recent.length ? '<table class="schTbl" id="schPayList"><tbody>'+recent.map(function(p){ var s=schStudent_(p.studentId);
    return '<tr><td>'+esc(schName_(s))+'<div class="hint">'+esc(fmtDateNice_(p.date))+' · '+esc(schPeriodName_(p.period))+'</div></td><td class="num">'+esc(schMoney_(p.amount))+'</td><td><button class="linkbtn" data-screceipt="'+esc(p.id)+'">'+esc(t('Receipt'))+'</button></td></tr>'; }).join('')+'</tbody></table>'
    : '<p class="sub">'+esc(t('No payments yet.'))+'</p>');
  return h+'</div>';
}
var SCH_METHODS=[['cash','Cash'],['aba','ABA'],['other','Other']];
function schReceiptHtml_(id){
  var d=schD_(), p=schById_(d.data.payments, id);
  if(!p) return schBackHtml_()+'<p class="sub">'+esc(t('That payment isn’t here any more.'))+'</p>';
  var s=schStudent_(p.studentId), m=SCH_METHODS.filter(function(x){ return x[0]===p.method; })[0];
  return schBackHtml_()+'<div class="card schPrint" id="schReceipt"><h3 style="margin-top:0">🧾 '+esc(t('Receipt'))+'</h3>'+
    '<p class="sub" style="margin:0">'+esc(t(S.mmBrowseMinistry))+' · '+esc(campusName(d.campus))+'</p>'+
    '<dl class="schDl"><dt>'+esc(t('Student'))+'</dt><dd>'+esc(schName_(s))+(schOtherName_(s) ? ' ('+esc(schOtherName_(s))+')' : '')+'</dd>'+
    '<dt>'+esc(t('Amount'))+'</dt><dd><b>'+esc(schMoney_(p.amount))+'</b></dd><dt>'+esc(t('For'))+'</dt><dd>'+esc(schPeriodName_(p.period))+'</dd>'+
    '<dt>'+esc(t('Paid on'))+'</dt><dd>'+esc(fmtDateNice_(p.date))+' '+esc(p.date.slice(0,4))+'</dd><dt>'+esc(t('How'))+'</dt><dd>'+esc(t(m ? m[1] : 'Cash'))+'</dd>'+
    (p.note ? '<dt>'+esc(t('Note'))+'</dt><dd>'+esc(p.note)+'</dd>' : '')+'<dt>'+esc(t('Received by'))+'</dt><dd>'+esc(nameOf(p.by)||'')+'</dd></dl>'+
    '<div class="schBtnRow noPrint"><button class="btn" id="schPrint">🖨️ '+esc(t('Print or save as PDF'))+'</button><button class="linkbtn danger" data-scdel="payment|'+esc(p.id)+'">'+esc(t('Delete this payment'))+'</button></div></div>';
}
/* ---------- Report card ---------- */
function schReportRange_(){
  var d=schD_(), today=schToday_(), tm=(d.data.settings.terms||[]).filter(function(x){ return x.from<=today && today<=x.to; })[0];
  var r=S.schReportRange || (tm ? { from:tm.from, to:tm.to } : { from:today.slice(0,4)+'-01-01', to:today });
  return r;
}
function schReportHtml_(id){
  var d=schD_(), s=schStudent_(id);
  if(!s) return schBackHtml_();
  var r=schReportRange_(), att=schAttendance_(s.id, r.from, r.to), ts=schTestsOf_(s.id, r.from, r.to);
  var avg=ts.length ? Math.round(ts.reduce(function(a,x){ return a+x.pct; },0)/ts.length) : null;
  var h=schBackHtml_()+'<div class="card noPrint"><div class="dateRow"><div><label class="f" for="schRepFrom">'+esc(t('From'))+'</label><input type="date" id="schRepFrom" value="'+esc(r.from)+'"></div>'+
    '<div><label class="f" for="schRepTo">'+esc(t('To'))+'</label><input type="date" id="schRepTo" value="'+esc(r.to)+'"></div></div>'+
    (d.data.settings.terms.length ? '<div class="schChips">'+d.data.settings.terms.map(function(x){ return '<button class="chip'+(x.from===r.from && x.to===r.to?' on':'')+'" data-scterm="'+esc(x.from+'|'+x.to)+'">'+esc(x.name)+'</button>'; }).join('')+'</div>' : '')+'</div>';
  h+='<div class="card schPrint" id="schReport"><h3 style="margin-top:0">📄 '+esc(t('Report card'))+'</h3>'+
    '<div class="schStuName">'+esc(schName_(s))+'</div>'+(schOtherName_(s) ? '<div class="sub">'+esc(schOtherName_(s))+'</div>' : '')+
    '<p class="hint">'+esc(t(S.mmBrowseMinistry))+' · '+esc(schClassName_(schClass_(s.classId)))+' · '+esc(fmtDateNice_(r.from)+' '+r.from.slice(0,4)+' – '+fmtDateNice_(r.to)+' '+r.to.slice(0,4))+'</p>'+
    '<dl class="schDl"><dt>'+esc(t('Attendance'))+'</dt><dd>'+(att.pct==null ? '—' : esc(gpT('{pct}% · here {h} of {n} days, late {l}',{pct:att.pct, h:att.here, n:att.n, l:att.late})))+'</dd>'+
    '<dt>'+esc(t('Test average'))+'</dt><dd>'+(avg==null ? '—' : avg+'%')+'</dd></dl>'+
    (ts.length ? '<table class="schTbl" id="schRepTests"><thead><tr><th>'+esc(t('Test'))+'</th><th class="num">'+esc(t('Score'))+'</th><th class="num">%</th><th></th></tr></thead><tbody>'+ts.map(function(x){
      return '<tr><td>'+esc(x.t.subject)+'<div class="hint">'+esc(fmtDateNice_(x.t.date))+'</div></td><td class="num">'+esc(x.score+' / '+x.t.outOf)+'</td><td class="num">'+x.pct+'%</td><td>'+esc(x.pass ? t('Pass') : t('Not yet'))+'</td></tr>'; }).join('')+'</tbody></table>'
      : '<p class="sub">'+esc(t('No tests in these dates.'))+'</p>')+
    '<div class="schBtnRow noPrint"><button class="btn" id="schPrint">🖨️ '+esc(t('Print or save as PDF'))+'</button></div></div>';
  return h;
}
/* ---------- Dashboard ---------- */
function schMissedRun_(s){
  var d=schD_(), rows=(d.rolls||[]).filter(function(r){ return r.marks && r.marks[s.id]; }).sort(function(a,b){ return a.date<b.date ? 1 : -1; });
  var n=0; for(var i=0;i<rows.length;i++){ if(rows[i].marks[s.id]==='a') n++; else break; } return n;
}
function schDashHtml_(d){
  var today=schToday_(), mo=today.slice(0,7), yr=today.slice(0,4);
  var active=d.data.students.filter(function(s){ return schActiveOn_(s, today); });
  var h='';
  if(d.canSetup) h+='<button class="btn ghost" id="schSetupGo" style="margin-top:0">⚙️ '+esc(t('Set up the school'))+'</button>';
  if(d.optIn){   // a community school: the tool counts nothing until its leader says so
    var on=!!d.data.settings.count, names=(d.metrics||[]).map(function(m){ return t(m); }).join(', ');
    h+='<div class="card" id="schCount" data-on="'+(on ? 1 : 0)+'"><h3 style="margin-top:0">🔢 '+esc(t('Count our numbers from the school tool'))+'</h3>'+
      '<p class="sub" style="margin:0 0 8px">'+esc(on ? gpT('On — these count themselves from the tool now: {list}. A number someone types for a week still wins for that week.',{list:names})
        : gpT('Off — your numbers are typed on the Scorecard, as before. Once every student is in the tool, switch this on and these count themselves: {list}.',{list:names}))+'</p>'+
      '<p class="hint" style="margin:0 0 8px">'+esc(gpT('The tool has {n} students right now. The other numbers stay typed on the Scorecard.',{n:active.length}))+'</p>'+
      (d.canSetup ? '<button class="btn'+(on ? ' ghost' : '')+'" id="schCountBtn" style="margin-top:0"'+(S.schBusy ? ' disabled' : '')+'>'+esc(on ? t('Switch it off — we type them again') : t('Switch it on'))+'</button>'
        : '<p class="hint" style="margin:0">'+esc(t('Only the ministry’s leaders can change the set-up.'))+'</p>')+'</div>';
  }
  // attendance this month
  var n=0, here=0; (d.rolls||[]).forEach(function(r){ if(r.date.slice(0,7)!==mo) return; Object.keys(r.marks||{}).forEach(function(k){ n++; if(r.marks[k]!=='a') here++; }); });
  var owed=schOwes_(schCurPeriod_()).reduce(function(a,o){ return a+o.owes; },0);
  h+='<div class="card" id="schDash"><h3 style="margin-top:0">📊 '+esc(t('The school at a glance'))+'</h3><div class="mmGrid schStats">'+
    '<div class="mmTile"><div class="mmTileNum" id="schDashStudents">'+active.length+'</div><div class="mmTileLbl">'+esc(t('Students'))+'</div></div>'+
    '<div class="mmTile"><div class="mmTileNum" id="schDashAtt">'+(n ? Math.round(here/n*100)+'%' : '—')+'</div><div class="mmTileLbl">'+esc(t('Attendance this month'))+'</div></div>'+
    '<div class="mmTile"><div class="mmTileNum" id="schDashOwed">'+esc(schMoney_(owed))+'</div><div class="mmTileLbl">'+esc(t('Still owed'))+'</div></div></div>';
  // by location
  h+='<h4>'+esc(t('Students by location'))+'</h4><div class="schBars">'+d.data.locations.map(function(l){
    var k=active.filter(function(s){ var c=schClass_(s.classId); return c && c.locationId===l.id; }).length, w=active.length ? Math.round(k/active.length*100) : 0;
    return '<div class="schBarRow"><span>'+esc(l.name)+'</span><span class="schBar"><i style="width:'+w+'%"></i></span><b>'+k+'</b></div>'; }).join('')+'</div></div>';
  // follow up
  var miss=active.map(function(s){ return { s:s, n:schMissedRun_(s) }; }).filter(function(x){ return x.n>=3; }).sort(function(a,b){ return b.n-a.n; });
  h+='<div class="card" id="schFollow"><h3 style="margin-top:0">📞 '+esc(t('Missed 3 classes or more in a row'))+'</h3>'+(miss.length ? miss.map(function(x){
    return '<button class="schRowBtn" data-scstu="'+esc(x.s.id)+'"><span>'+esc(schName_(x.s))+'<span class="hint"> · '+esc((schClass_(x.s.classId)||{}).name||'')+'</span></span><span class="schRowRight">'+esc(gpT('{n} in a row',{n:x.n}))+(x.s.guardianPhone ? ' · 📞' : '')+'</span></button>'; }).join('')
    : '<p class="sub" style="margin:0">'+esc(t('Nobody — everyone has been coming.'))+'</p>')+'</div>';
  // tests over time: by month
  var byMo={}; d.data.tests.forEach(function(x){ if(x.date.slice(0,4)!==yr) return; var st=schTestStats_(x); if(!st.n) return; var k=x.date.slice(0,7); byMo[k]=byMo[k]||{ s:0, n:0, p:0 }; byMo[k].s+=st.avg*st.n; byMo[k].n+=st.n; byMo[k].p+=st.pass; });
  var mos=Object.keys(byMo).sort();
  h+='<div class="card" id="schTestTrend"><h3 style="margin-top:0">📈 '+esc(t('Test results this year'))+'</h3>'+(mos.length ? '<div class="schBars">'+mos.map(function(k){ var a=Math.round(byMo[k].s/byMo[k].n);
    return '<div class="schBarRow"><span>'+esc(schPeriodName_(k))+'</span><span class="schBar"><i style="width:'+a+'%"></i></span><b>'+a+'%</b></div>'; }).join('')+'</div><p class="hint">'+esc(t('The average score each month, and how many passed.'))+'</p>'
    : '<p class="sub" style="margin:0">'+esc(t('No test scores yet.'))+'</p>')+'</div>';
  // fruit
  var cnt=function(k){ return d.data.students.filter(function(s){ return s.faith && s.faith[k] && s.faith[k].slice(0,4)===yr; }).length; };
  var lvl=function(k){ return active.filter(function(s){ return s.faith && s.faith[k]; }).length; };
  var ev=function(k){ return d.data.events.filter(function(e){ return e.kind===k && e.date.slice(0,4)===yr && e.date<=today; }).length; };
  var F=[['🙌',t('Salvations'),cnt('salv')],['💧',t('Baptisms'),cnt('bapt')],['📖',t('In discipleship'),lvl('disc')],['⛪',t('At a local church'),lvl('church')],['🎉',t('Parties'),ev('party')],['🏆',t('Competitions'),ev('competition')]];
  h+='<div class="card" id="schFruit"><h3 style="margin-top:0">🌱 '+esc(gpT('This year’s fruit · {y}',{y:yr}))+'</h3><div class="mmGrid schStats">'+F.map(function(x){
    return '<div class="mmTile"><div class="mmTileNum">'+x[2]+'</div><div class="mmTileLbl">'+x[0]+' '+esc(x[1])+'</div></div>'; }).join('')+'</div>'+
    '<p class="hint" style="margin:6px 0 0">'+esc(t('These, the days with classes, students enrolled and tests count themselves into the ministry’s numbers — nobody types them.'))+'</p></div>';
  // events
  var evs=d.data.events.slice().sort(function(a,b){ return a.date<b.date ? 1 : -1; });
  h+='<div class="card" id="schEvents"><div class="schHeadRow"><h3 style="margin:0">🎉 '+esc(t('Parties and competitions'))+'</h3><button class="btn dtsAdd" id="schAddEvent" style="margin:0">＋ '+esc(t('Add'))+'</button></div>'+
    (evs.length ? evs.slice(0,20).map(function(e){ return '<button class="schRowBtn" data-scedit="event|'+esc(e.id)+'"><span>'+(e.kind==='party' ? '🎉 ' : e.kind==='competition' ? '🏆 ' : '📌 ')+esc(e.title)+'</span><span class="schRowRight">'+esc(fmtDateNice_(e.date))+'</span></button>'; }).join('')
      : '<p class="sub" style="margin:6px 0 0">'+esc(t('None yet.'))+'</p>')+'</div>';
  return h;
}
/* ---------- Set up ---------- */
function schSetupHtml_(d){
  var st=S.schSet || (S.schSet=JSON.parse(JSON.stringify(d.data.settings)));
  var h=schBackHtml_()+'<div class="card" id="schSetup"><h3 style="margin-top:0">⚙️ '+esc(t('Set up the school'))+'</h3>';
  h+='<h4>'+esc(t('Locations'))+'</h4>'+d.data.locations.map(function(l){ return '<button class="schRowBtn" data-scedit="location|'+esc(l.id)+'"><span>📍 '+esc(l.name)+'</span><span class="schRowRight">'+esc(gpT('{n} classes',{n:d.data.classes.filter(function(c){ return c.locationId===l.id; }).length}))+'</span></button>'; }).join('')+
    '<button class="btn ghost dtsAdd" id="schAddLoc">＋ '+esc(t('Add a location'))+'</button>';
  h+='<h4>'+esc(t('Classes'))+'</h4>'+d.data.classes.map(function(c){ return '<button class="schRowBtn" data-scedit="class|'+esc(c.id)+'"><span>🏫 '+esc(schClassName_(c))+'<span class="hint"> · '+esc([schTeacher_(c), schDaysText_(c), c.time].filter(Boolean).join(' · '))+'</span></span></button>'; }).join('')+
    (d.data.locations.length ? '<button class="btn ghost dtsAdd" id="schAddClass">＋ '+esc(t('Add a class'))+'</button>' : '<p class="hint">'+esc(t('Add a location first.'))+'</p>');
  h+='<h4>'+esc(t('Fee and pass mark'))+'</h4>'+
    '<label class="f" for="scs_fee">'+esc(t('Fee (US$)'))+'</label><input type="number" id="scs_fee" min="0" step="0.5" inputmode="decimal" value="'+esc(st.fee.amount||'')+'">'+
    '<label class="f" for="scs_per">'+esc(t('The fee is for'))+'</label><select id="scs_per"><option value="month"'+(st.fee.per!=='term'?' selected':'')+'>'+esc(t('Each month'))+'</option><option value="term"'+(st.fee.per==='term'?' selected':'')+'>'+esc(t('Each term'))+'</option></select>'+
    '<label class="f" for="scs_pass">'+esc(t('Pass mark (%)'))+'</label><input type="number" id="scs_pass" min="1" max="100" inputmode="numeric" value="'+esc(st.passMark)+'">';
  h+='<h4>'+esc(t('Terms'))+'</h4>'+(st.terms||[]).map(function(x,i){
    return '<div class="schTermRow"><input type="text" data-scterm-f="'+i+'|name" value="'+esc(x.name)+'" placeholder="'+esc(t('Name'))+'" aria-label="'+esc(t('Name'))+'"><input type="date" data-scterm-f="'+i+'|from" value="'+esc(x.from)+'" aria-label="'+esc(t('From'))+'"><input type="date" data-scterm-f="'+i+'|to" value="'+esc(x.to)+'" aria-label="'+esc(t('To'))+'"><button class="gptX" data-sctermrm="'+i+'" aria-label="'+esc(t('Remove'))+'">×</button></div>'; }).join('')+
    '<button class="linkbtn" id="schAddTerm">＋ '+esc(t('Add a term'))+'</button>';
  h+='<button class="btn" id="schSaveSettings"'+(S.schBusy?' disabled':'')+'>'+esc(t('Save'))+'</button></div>';
  return h;
}
/* ---------- the one form: location, class, student, test, payment, event ---------- */
function schOpenForm_(kind, rec){ S.schForm={ kind:kind, rec:rec }; S.schPage='form'; render(); window.scrollTo(0,0); }
function schFieldHtml_(f, rec){
  var id='scf_'+f[0], v=rec[f[0]]==null ? '' : rec[f[0]], lab='<label class="f" for="'+id+'">'+esc(f[1])+'</label>';
  if(f[2]==='select') return lab+'<select id="'+id+'" data-scf="'+f[0]+'">'+f[3].map(function(o){ return '<option value="'+esc(o[0])+'"'+(String(v)===String(o[0])?' selected':'')+'>'+esc(o[1])+'</option>'; }).join('')+'</select>';
  if(f[2]==='area') return lab+'<textarea id="'+id+'" data-scf="'+f[0]+'" rows="3" maxlength="'+(f[3]||1000)+'">'+esc(v)+'</textarea>';
  return lab+'<input id="'+id+'" data-scf="'+f[0]+'" type="'+(f[2]||'text')+'" value="'+esc(v)+'"'+(f[3] ? ' '+f[3] : '')+'>';
}
function schFormHtml_(){
  var F=S.schForm, d=schD_(); if(!F) return '';
  var r=F.rec, k=F.kind, today=schToday_(), h=schBackHtml_()+'<div class="card" id="schForm" data-sckind="'+k+'">';
  var classOpts=d.data.classes.map(function(c){ return [c.id, schClassName_(c)]; });
  var titles={ location:r.id ? t('Edit the location') : t('Add a location'), class:r.id ? t('Edit the class') : t('Add a class'), student:r.id ? t('Edit the student') : t('Add a student'),
    test:r.id ? t('Test scores') : t('New test'), payment:t('Record a payment'), event:r.id ? t('Edit') : t('Add a party or competition') };
  h+='<h3 style="margin-top:0">'+esc(titles[k])+'</h3>';
  if(k==='location') h+=schFieldHtml_(['name',t('Name'),'text','maxlength="60"'], r)+schFieldHtml_(['notes',t('Notes'),'area',300], r);
  else if(k==='class'){
    h+=schFieldHtml_(['name',t('Class name or level'),'text','maxlength="60"'], r)+schFieldHtml_(['locationId',t('Location'),'select',d.data.locations.map(function(l){ return [l.id,l.name]; })], r);
    if(ydTrackOn_()) h+=schFieldHtml_(['level',yd_('level'),'select',[['',yd_('noLevel')]].concat(YD_LEVELS.map(function(n){ return [String(n), yd_('levelN',{n:n})]; }))], { level:r.level ? String(r.level) : '' });
    h+='<label class="f">'+esc(t('Teacher'))+'</label>'+ppickHtml_({ key:'sct', people:ppickPeopleFor_({ scope:'ministry', dept:S.mmBrowseDept, ministry:S.mmBrowseMinistry, campus:d.campus }), chosen:r.teacherId ? [r.teacherId] : [],
      onPick:function(id){ S.schForm.rec.teacherId=id; S.schForm.rec.teacherName=''; render(); }, onRemove:function(){ S.schForm.rec.teacherId=''; render(); } });
    if(!r.teacherId) h+=schFieldHtml_(['teacherName',t('Or type a name'),'text','maxlength="60"'], r);
    h+='<label class="f">'+esc(t('Days'))+'</label><div class="schChips">'+SCH_DAYS.map(function(x,i){ var on=(r.days||[]).indexOf(i)>-1; return '<button class="chip'+(on?' on':'')+'" data-scday="'+i+'">'+esc(t(x))+'</button>'; }).join('')+'</div>';
    h+='<div class="dateRow"><div>'+schFieldHtml_(['time',t('Starts'),'time'], r)+'</div><div>'+schFieldHtml_(['end',t('Ends'),'time'], r)+'</div></div>';
  }
  else if(k==='student'){
    h+=schFieldHtml_(['kh',t('Name in Khmer'),'text','maxlength="80"'], r)+schFieldHtml_(['en',t('Name in English letters'),'text','maxlength="80"'], r)+
      schFieldHtml_(['classId',t('Class'),'select',classOpts], r)+
      schFieldHtml_(['sex',t('Sex'),'select',[['',t('Not said')],['m',t('Male')],['f',t('Female')]]], r)+
      schFieldHtml_(['dob',t('Date of birth'),'date','max="'+today+'"'], r)+schFieldHtml_(['village',t('Village'),'text','maxlength="80"'], r)+
      schFieldHtml_(['guardian',t('Parent or guardian'),'text','maxlength="80"'], r)+schFieldHtml_(['guardianPhone',t('Guardian’s phone'),'tel','maxlength="30" inputmode="tel"'], r)+
      schFieldHtml_(['start',t('Started'),'date'], r);
    var fee=r.fee||{ mode:'full' };
    h+='<label class="f" for="scf_feemode">'+esc(t('Fee'))+'</label><select id="scf_feemode" data-scfee="mode"><option value="full"'+(fee.mode==='full'?' selected':'')+'>'+esc(t('Full fee'))+'</option><option value="discount"'+(fee.mode==='discount'?' selected':'')+'>'+esc(t('A discount'))+'</option><option value="free"'+(fee.mode==='free'?' selected':'')+'>'+esc(t('Sponsored — free'))+'</option></select>'+
      (fee.mode==='discount' ? '<label class="f" for="scf_feeamt">'+esc(t('They pay (US$)'))+'</label><input type="number" id="scf_feeamt" data-scfee="amount" min="0" step="0.5" inputmode="decimal" value="'+esc(fee.amount||'')+'">' : '');
    if(r.id) h+=schFieldHtml_(['status',t('Status'),'select',[['active',t('In the school')],['left',t('Left the school')]]], r)+(r.status==='left' ? schFieldHtml_(['leftOn',t('Left on'),'date'], r) : '');
    h+=schFieldHtml_(['notes',t('Notes'),'area',1000], r);
    if(!r.id) h+='<p class="hint">'+esc(t('Take their photo once they’re saved.'))+'</p>';
  }
  else if(k==='test'){
    var subs=[]; d.data.tests.slice().reverse().forEach(function(x){ if(subs.indexOf(x.subject)===-1) subs.push(x.subject); });
    h+=schFieldHtml_(['classId',t('Class'),'select',classOpts], r)+schFieldHtml_(['subject',t('Subject'),'text','maxlength="60" list="schSubjects"'], r)+
      '<datalist id="schSubjects">'+subs.slice(0,20).map(function(x){ return '<option value="'+esc(x)+'">'; }).join('')+'</datalist>'+
      '<div class="dateRow"><div>'+schFieldHtml_(['date',t('Day'),'date'], r)+'</div><div>'+schFieldHtml_(['outOf',t('Out of'),'number','min="1" max="1000" inputmode="numeric"'], r)+'</div></div>';
    var kids=d.data.students.filter(function(s){ return s.classId===r.classId && (schActiveOn_(s, r.date||today) || (r.scores && s.id in r.scores)); }).sort(function(a,b){ return schName_(a).localeCompare(schName_(b)); });
    h+='<h4>'+esc(t('Scores'))+'</h4><p class="hint">'+esc(t('Leave a box empty for someone who was absent.'))+'</p>';
    h+=kids.length ? '<div id="schScores">'+kids.map(function(s){ var v=r.scores && s.id in r.scores ? r.scores[s.id] : '';
      return '<div class="schScoreRow">'+schFace_(s)+'<label for="scsc_'+esc(s.id)+'">'+esc(schName_(s))+'</label><input type="number" id="scsc_'+esc(s.id)+'" data-scscore="'+esc(s.id)+'" min="0" step="0.5" inputmode="decimal" value="'+esc(v)+'"><span class="hint">/ '+esc(r.outOf||'')+'</span></div>'; }).join('')+'</div>'
      : '<p class="sub">'+esc(t('No students in this class yet.'))+'</p>';
    if(r.id){
      var test=schById_(d.data.tests, r.id)||{};
      h+='<h4>📷 '+esc(t('Photos of the marked papers'))+'</h4><div class="schPapers">'+(test.papers||[]).map(function(pid){ var img=S.schPhotos && S.schPhotos[pid];
        return '<div class="schPaper">'+(img ? '<img src="data:image/jpeg;base64,'+esc(img)+'" alt="">' : '<button class="btn ghost" data-scpaper="'+esc(pid)+'">'+esc(t('Show'))+'</button>')+'<button class="gptX" data-scpaperrm="'+esc(pid)+'" aria-label="'+esc(t('Remove'))+'">×</button></div>'; }).join('')+'</div>'+
        ((test.papers||[]).length<6 ? '<label class="btn ghost schPhotoBtn" for="schPaperIn">📷 '+esc(t('Add a photo'))+'</label><input type="file" id="schPaperIn" accept="image/*" capture="environment" style="display:none">' : '');
    }
  }
  else if(k==='payment'){
    var stOpts=d.data.students.filter(function(s){ return s.status!=='left' || s.id===r.studentId; }).sort(function(a,b){ return schName_(a).localeCompare(schName_(b)); }).map(function(s){ return [s.id, schName_(s)+' · '+((schClass_(s.classId)||{}).name||'')]; });
    h+=schFieldHtml_(['studentId',t('Student'),'select',[['','—']].concat(stOpts)], r)+schFieldHtml_(['amount',t('Amount (US$)'),'number','min="0" step="0.25" inputmode="decimal"'], r)+
      schFieldHtml_(['date',t('Paid on'),'date','max="'+today+'"'], r)+schFieldHtml_(['method',t('How'),'select',SCH_METHODS.map(function(x){ return [x[0], t(x[1])]; })], r);
    var st=d.data.settings;
    if(st.fee.per==='term' && st.terms.length) h+=schFieldHtml_(['period',t('For'),'select',st.terms.map(function(x){ return [x.id, x.name]; })], r);
    else h+=schFieldHtml_(['period',t('For the month'),'month'], r);
    h+=schFieldHtml_(['note',t('Note'),'text','maxlength="200"'], r);
  }
  else if(k==='event'){
    h+=schFieldHtml_(['title',t('What'),'text','maxlength="80"'], r)+schFieldHtml_(['kind',t('Kind'),'select',[['party',t('Party')],['competition',t('Competition')],['other',t('Other')]]], r)+
      schFieldHtml_(['date',t('Day'),'date'], r)+schFieldHtml_(['notes',t('Notes'),'area',300], r);
  }
  h+='<div class="schBtnRow"><button class="btn" id="schFormSave"'+(S.schBusy?' disabled':'')+'>'+esc(t('Save'))+'</button><button class="btn ghost" id="schFormCancel">'+esc(t('Cancel'))+'</button></div>';
  if(r.id && k!=='student' && k!=='payment') h+='<button class="linkbtn danger" data-scdel="'+k+'|'+esc(r.id)+'">'+esc(t('Delete'))+'</button>';
  return h+'</div>';
}
/* ---------- photos: taken on the phone, made small here ---------- */
function schShrink_(file, max, cb){
  var reader=new FileReader();
  reader.onload=function(e){
    var img=new Image();
    img.onload=function(){
      var w=img.width, h=img.height, k=Math.min(1, max/Math.max(w,h)); w=Math.round(w*k); h=Math.round(h*k);
      var cv=document.createElement('canvas'); cv.width=w; cv.height=h; cv.getContext('2d').drawImage(img,0,0,w,h);
      var q=0.75, data=cv.toDataURL('image/jpeg', q).split(',')[1];
      while(data.length>390*1024 && q>0.3){ q-=0.1; data=cv.toDataURL('image/jpeg', q).split(',')[1]; }
      cb(data, photoThumbOf_(img));
    };
    img.onerror=function(){ showMsg(t('That photo couldn’t be read.')); };
    img.src=e.target.result;
  };
  reader.readAsDataURL(file);
}
function schPhotoGet_(id){
  if((S.schPhotos=S.schPhotos||{})[id] || (S.schPhotoAsk=S.schPhotoAsk||{})[id]) return;
  S.schPhotoAsk[id]=true;
  run('schoolPhotoGet',[S.auth.user,S.auth.pin,schScope_(),id],function(d){ if(d && d.ok){ S.schPhotos[id]=d.data; render(); } }, function(){ S.schPhotoAsk[id]=false; });
}
/* ---------- binding ---------- */
function schGo_(page){ S.schPage=page; render(); window.scrollTo(0,0); }
function bindSchool_(){
  if(S.view!=='ministry' || !isSchoolMinistry_(S.mmBrowseDept, S.mmBrowseMinistry)) return;
  if(!S.sch || S.sch.key!==schKey_()){ S.schPage=null; S.schForm=null; S.schSet=null; schLoad_(); return; }
  var rt=document.getElementById('schRetry'); if(rt) rt.onclick=function(){ schLoad_(); render(); };
  var d=schD_(); if(!d) return;
  var on=function(id, fn){ var el=document.getElementById(id); if(el) el.onclick=fn; };
  on('schCountBtn', function(){
    var cur=!!d.data.settings.count, n=d.data.students.filter(function(x){ return schActiveOn_(x, schToday_()); }).length;
    if(!cur && !gpAsk_(gpT('Count from the school tool from now on? It has {n} students right now — that is the number the base will see for Students Enrolled.',{n:n}))) return;
    gpTap(); schCall_('schoolSave',['settings', Object.assign({}, d.data.settings, { count:!cur })], cur ? t('Switched off') : t('Switched on ✓'), function(){ S.schSet=null; });
  });
  on('schBack', function(){ gpTap(); var pg=S.schPage||''; S.schForm=null; S.schSet=null;
    S.schPage = (pg.indexOf('report:')===0) ? 'student:'+pg.slice(7) : (pg==='form' && S.schFormFrom) ? S.schFormFrom : null; S.schFormFrom=null; render(); window.scrollTo(0,0); });
  document.querySelectorAll('#schSetupGo').forEach(function(b){ b.onclick=function(){ gpTap(); S.schSet=null; schGo_('setup'); }; });
  // Today
  document.querySelectorAll('[data-scrollclass]').forEach(function(b){ b.onclick=function(){ gpTap(); S.schRoll.classId=b.getAttribute('data-scrollclass'); S.schRoll.marks=null; render(); }; });
  var rd=document.getElementById('schRollDate'); if(rd) rd.onchange=function(){ if(!rd.value) return; S.schRoll.date=rd.value; S.schRoll.marks=null; render(); };
  document.querySelectorAll('[data-scmark]').forEach(function(b){ b.onclick=function(){ gpTap(); var id=b.getAttribute('data-scmark'), R=S.schRoll; R.marks[id]=(ydTrackOn_() ? YD_MARK_NEXT : SCH_MARK_NEXT)[R.marks[id]||'p']; render(); }; });
  bindYdTrack_();
  on('schRollSave', function(){ gpTap(); schSaveRoll_(); });
  // Students
  var fd=document.getElementById('schFind'); if(fd) fd.oninput=function(){ S.schFind=fd.value; var pos=fd.selectionStart; render(); var n=document.getElementById('schFind'); if(n){ n.focus(); try { n.setSelectionRange(pos,pos); } catch(e){} } };
  document.querySelectorAll('[data-scclassf]').forEach(function(b){ b.onclick=function(){ gpTap(); S.schClassF=b.getAttribute('data-scclassf'); render(); }; });
  document.querySelectorAll('[data-scstu]').forEach(function(b){ b.onclick=function(){ gpTap(); var id=b.getAttribute('data-scstu'); var s=schStudent_(id); if(s && s.hasPhoto) schPhotoGet_(id); schGo_('student:'+id); }; });
  on('schAddStu', function(){ gpTap(); S.schFormFrom=null; schOpenForm_('student', { kh:'', en:'', classId:S.schClassF || (d.data.classes[0]||{}).id || '', start:schToday_(), fee:{ mode:'full' } }); });
  var pin=document.getElementById('schPhotoIn');
  if(pin) pin.onchange=function(){ var f=pin.files && pin.files[0]; if(!f) return; var sid=S.schPage.slice(8); showMsg(t('Uploading photo…'));
    schShrink_(f, 480, function(data, thumb){ schCall_('schoolPhoto',['student', sid, data, thumb], t('Photo saved ✓'), function(){ (S.schPhotos=S.schPhotos||{})[sid]=data; }); }); };
  document.querySelectorAll('[data-scfaith]').forEach(function(cb){ cb.onchange=function(){
    var s=schStudent_(S.schPage.slice(8)); if(!s) return; var f=Object.assign({}, s.faith||{}); f[cb.getAttribute('data-scfaith')]=cb.checked ? schToday_() : '';
    schCall_('schoolSave',['student', Object.assign({}, s, { faith:f })], t('Saved')); }; });
  document.querySelectorAll('[data-scfaithdate]').forEach(function(inp){ inp.onchange=function(){
    var s=schStudent_(S.schPage.slice(8)); if(!s || !inp.value) return; var f=Object.assign({}, s.faith||{}); f[inp.getAttribute('data-scfaithdate')]=inp.value;
    schCall_('schoolSave',['student', Object.assign({}, s, { faith:f })], t('Saved')); }; });
  document.querySelectorAll('[data-screport]').forEach(function(b){ b.onclick=function(){ gpTap(); S.schReportRange=null; schGo_('report:'+b.getAttribute('data-screport')); }; });
  document.querySelectorAll('[data-scterm]').forEach(function(b){ b.onclick=function(){ var v=b.getAttribute('data-scterm').split('|'); S.schReportRange={ from:v[0], to:v[1] }; render(); }; });
  ['schRepFrom','schRepTo'].forEach(function(id){ var el=document.getElementById(id); if(el) el.onchange=function(){ var r=schReportRange_(); if(!el.value) return; S.schReportRange={ from:id==='schRepFrom' ? el.value : r.from, to:id==='schRepTo' ? el.value : r.to }; render(); }; });
  on('schPrint', function(){ document.body.classList.add('schPrintOn'); try { window.print(); } catch(e){} setTimeout(function(){ document.body.classList.remove('schPrintOn'); }, 500); });
  // Tests
  on('schAddTest', function(){ gpTap(); S.schFormFrom=null; var c=d.data.classes[0]; schOpenForm_('test', { classId:(S.schClassF || (c||{}).id || ''), subject:'', date:schToday_(), outOf:'', scores:{} }); });
  document.querySelectorAll('[data-scscore]').forEach(function(inp){ inp.oninput=function(){ var F=S.schForm; if(!F) return; F.rec.scores=F.rec.scores||{}; var k=inp.getAttribute('data-scscore'); if(inp.value==='') delete F.rec.scores[k]; else F.rec.scores[k]=inp.value; }; });
  var ppi=document.getElementById('schPaperIn');
  if(ppi) ppi.onchange=function(){ var f=ppi.files && ppi.files[0]; if(!f) return; var tid=S.schForm.rec.id; showMsg(t('Uploading photo…'));
    schShrink_(f, 1400, function(data){ schCall_('schoolPhoto',['paper', tid, data], t('Photo saved ✓'), function(r){ (S.schPhotos=S.schPhotos||{})[r.photoId]=data; }); }); };
  document.querySelectorAll('[data-scpaper]').forEach(function(b){ b.onclick=function(){ schPhotoGet_(b.getAttribute('data-scpaper')); }; });
  document.querySelectorAll('[data-scpaperrm]').forEach(function(b){ b.onclick=function(){ if(!gpAsk_(t('Take this photo off?'))) return; schCall_('schoolPhoto',['paper', S.schForm.rec.id, null, null, b.getAttribute('data-scpaperrm')], t('Saved')); }; });
  // Payments
  var per=document.getElementById('schPeriod'); if(per) per.onchange=function(){ S.schPeriod=per.value; render(); };
  on('schAddPay', function(){ gpTap(); S.schFormFrom=null; schOpenForm_('payment', schPayDraft_('')); });
  document.querySelectorAll('[data-scpayfor]').forEach(function(b){ b.onclick=function(){ gpTap(); S.schFormFrom=S.schPage; schOpenForm_('payment', schPayDraft_(b.getAttribute('data-scpayfor'))); }; });
  document.querySelectorAll('[data-screceipt]').forEach(function(b){ b.onclick=function(){ gpTap(); S.schFormFrom=null; schGo_('receipt:'+b.getAttribute('data-screceipt')); }; });
  // Dashboard / events
  on('schAddEvent', function(){ gpTap(); S.schFormFrom=null; schOpenForm_('event', { title:'', kind:'party', date:schToday_(), notes:'' }); });
  // Set up
  on('schAddLoc', function(){ gpTap(); S.schFormFrom='setup'; schOpenForm_('location', { name:'', notes:'' }); });
  on('schAddClass', function(){ gpTap(); S.schFormFrom='setup'; schOpenForm_('class', { name:'', locationId:(d.data.locations[0]||{}).id||'', teacherId:'', teacherName:'', days:[], time:'', end:'' }); });
  var st=S.schSet;
  if(st){
    var sv=function(id, fn){ var el=document.getElementById(id); if(el) el.oninput=el.onchange=function(){ fn(el.value); }; };
    sv('scs_fee', function(v){ st.fee.amount=v; }); sv('scs_per', function(v){ st.fee.per=v; }); sv('scs_pass', function(v){ st.passMark=v; });
    document.querySelectorAll('[data-scterm-f]').forEach(function(el){ el.oninput=el.onchange=function(){ var v=el.getAttribute('data-scterm-f').split('|'); st.terms[Number(v[0])][v[1]]=el.value; }; });
    document.querySelectorAll('[data-sctermrm]').forEach(function(b){ b.onclick=function(){ st.terms.splice(Number(b.getAttribute('data-sctermrm')),1); render(); }; });
    on('schAddTerm', function(){ var today=schToday_(); st.terms.push({ name:'', from:today, to:schAddDays_(today, 90) }); render(); });
    on('schSaveSettings', function(){ gpTap(); schCall_('schoolSave',['settings', st], t('Saved ✓'), function(r){ S.schSet=JSON.parse(JSON.stringify(r.data.settings)); }); });
  }
  // the form
  document.querySelectorAll('[data-scedit]').forEach(function(b){ b.onclick=function(){
    var v=b.getAttribute('data-scedit').split('|'), list={ location:'locations', class:'classes', student:'students', test:'tests', event:'events' }[v[0]];
    var rec=schById_(d.data[list], v[1]); if(!rec) return; gpTap();
    S.schFormFrom=S.schPage; schOpenForm_(v[0], JSON.parse(JSON.stringify(rec)));
    if(v[0]==='test') (rec.papers||[]).forEach(function(p){ schPhotoGet_(p); });
  }; });
  var F=S.schForm;
  if(F && S.schPage==='form'){
    document.querySelectorAll('[data-scf]').forEach(function(el){ el.oninput=el.onchange=function(e){
      var k=el.getAttribute('data-scf'); F.rec[k]=el.value;
      if(e && e.type==='change' && (k==='classId' && F.kind==='test' || k==='status' || k==='outOf')) render();
    }; });
    document.querySelectorAll('[data-scfee]').forEach(function(el){ el.oninput=el.onchange=function(e){ F.rec.fee=F.rec.fee||{ mode:'full' }; F.rec.fee[el.getAttribute('data-scfee')]=el.value; if(e && e.type==='change' && el.getAttribute('data-scfee')==='mode') render(); }; });
    document.querySelectorAll('[data-scday]').forEach(function(b){ b.onclick=function(){ var n=Number(b.getAttribute('data-scday')), ds=F.rec.days=F.rec.days||[], i=ds.indexOf(n); if(i>-1) ds.splice(i,1); else ds.push(n); render(); }; });
    on('schFormCancel', function(){ S.schForm=null; S.schPage=S.schFormFrom||null; S.schFormFrom=null; render(); });
    on('schFormSave', function(){
      gpTap();
      var rec=F.rec;
      if(F.kind==='student' && !String(rec.kh||'').trim() && !String(rec.en||'').trim()){ showMsg(t('Add a name first.')); return; }
      if(F.kind==='test'){ var sc={}; Object.keys(rec.scores||{}).forEach(function(k){ if(rec.scores[k]!=='' && rec.scores[k]!=null){ var n=Number(rec.scores[k]); if(isFinite(n)) sc[k]=n; } });
        var over=Object.keys(sc).filter(function(k){ return sc[k]>Number(rec.outOf) || sc[k]<0; });
        if(over.length){ showMsg(gpT('{n} scores are more than the test is out of.',{n:over.length})); return; }
        rec=Object.assign({}, rec, { scores:sc }); }
      var back=S.schFormFrom;
      schCall_('schoolSave',[F.kind, rec], t('Saved ✓'), function(r){
        S.schForm=null; S.schFormFrom=null;
        if(F.kind==='student' && !F.rec.id && r.saved) S.schPage='student:'+r.saved;
        else if(F.kind==='payment' && r.saved) S.schPage='receipt:'+r.saved;
        else S.schPage=back||null;
        if(F.kind==='test' && !F.rec.id && r.saved && typeof gpConfetti==='function') try { gpConfetti(); } catch(e){}
      });
    });
  }
  document.querySelectorAll('[data-scdel]').forEach(function(b){ b.onclick=function(){
    var v=b.getAttribute('data-scdel').split('|');
    if(!gpAsk_(t('Delete this for good?'))) return;
    var from=S.schFormFrom;
    schCall_('schoolDelete',[v[0], v[1]], t('Deleted'), function(){ S.schForm=null; S.schFormFrom=null; S.schPage=(v[0]==='location'||v[0]==='class') ? 'setup' : (v[0]==='test'||v[0]==='event'||v[0]==='student'||v[0]==='payment') ? (from && from.indexOf('student:')===0 && v[0]!=='student' ? from : null) : null; });
  }; });
  bindPeoplePick_();
}
function schPayDraft_(sid){
  var d=schD_(), st=d.data.settings, s=sid ? schStudent_(sid) : null, period=schCurPeriod_();
  var due=s ? (s.fee && s.fee.mode==='discount' ? Number(s.fee.amount)||0 : s.fee && s.fee.mode==='free' ? 0 : Number(st.fee.amount)||0) : '';
  if(s){ var paid=d.data.payments.filter(function(p){ return p.studentId===s.id && p.period===period; }).reduce(function(a,p){ return a+p.amount; },0); due=Math.max(0, Math.round((due-paid)*100)/100) || ''; }
  return { studentId:sid||'', amount:due, date:schToday_(), method:'cash', period:period, note:'' };
}
/* ==================== YDC's classroom tracking, in beta (Dec 2026, from YDC's own app; beta part 'ydcgrades') ====================
   "Can you look through this file and see how you can add this into the YDC my ministry?" — YDC's Lovable app: Levels 1–12, each day's
   attendance (here · absent · excused · late) with a homework and a quiz score out of 10, the week's targets (3 quizzes, 2 homeworks),
   each month and quarter as percentages, four unit tests a quarter out of 50, and a quarter grade weighted as their app did: quiz,
   homework, attendance 10% each, listening & grammar and reading & writing 20% each, speaking 10%, the final 20% (90 A … 60 D, a pass).
   Attendance, homework, quiz and the final come in from the tracking; the teacher types the rest. Server: schoolRoll's hw / qz,
   schoolUnits, schoolGrade (api.js). A quarter is a calendar quarter. */
var YD_LEVELS=[1,2,3,4,5,6,7,8,9,10,11,12];
var YD_MARK_NEXT={ p:'a', a:'e', e:'l', l:'p' };
var YD_WEEK={ qz:3, hw:2 };
var YD_MAX={ att:30, hw:10, qz:10, lg:100, rw:100, sp:30, fin:50 };
var YD_W={ qz:10, hw:10, att:10, lg:20, rw:20, sp:10, fin:20 };
var YD_TX={
  tab:{en:'Grades',km:'ពិន្ទុ'}, excused:{en:'Excused',km:'មានច្បាប់'}, excusedN:{en:'{n} excused',km:'មានច្បាប់ {n}'},
  rollHint:{en:'Everyone starts as here. Tap a face: absent, excused, late, then here again.',km:'គ្រប់គ្នាចាប់ផ្តើមថាមានវត្តមាន។ ចុចលើមុខ៖ អវត្តមាន មានច្បាប់ យឺត រួចមានវត្តមានវិញ។'},
  level:{en:'Level',km:'កម្រិត'}, noLevel:{en:'No level',km:'គ្មានកម្រិត'}, levelN:{en:'Level {n}',km:'កម្រិត {n}'}, allLevels:{en:'All levels',km:'គ្រប់កម្រិត'},
  dayHead:{en:'Homework and quiz today (out of 10)',km:'កិច្ចការផ្ទះ និងតេស្តខ្លីថ្ងៃនេះ (ពី ១០)'},
  dayHint:{en:'Leave a box empty when there was none. Saved with the roll.',km:'ទុកប្រអប់ទទេ ពេលគ្មាន។ រក្សាទុកជាមួយវត្តមាន។'},
  hw:{en:'Homework',km:'កិច្ចការផ្ទះ'}, qz:{en:'Quiz',km:'តេស្តខ្លី'}, att:{en:'Attendance',km:'វត្តមាន'},
  lg:{en:'Listening & grammar',km:'ការស្តាប់ និងវេយ្យាករណ៍'}, rw:{en:'Reading & writing',km:'ការអាន និងការសរសេរ'}, sp:{en:'Speaking',km:'ការនិយាយ'}, fin:{en:'Final',km:'ប្រឡងចុងក្រោយ'},
  vWeek:{en:'Week',km:'សប្តាហ៍'}, vMonth:{en:'Month',km:'ខែ'}, vQuarter:{en:'Quarter',km:'ត្រីមាស'}, vUnits:{en:'Unit tests',km:'តេស្តមេរៀន'}, vGrades:{en:'Report cards',km:'ប័ណ្ណពិន្ទុ'},
  noClass:{en:'Pick a class.',km:'ជ្រើសរើសថ្នាក់មួយ។'}, noKids:{en:'No students in this class yet.',km:'មិនទាន់មានសិស្សក្នុងថ្នាក់នេះទេ។'},
  student:{en:'Student',km:'សិស្ស'}, days:{en:'Days',km:'ថ្ងៃ'},
  weekHint:{en:'Each week: 3 quizzes and 2 homeworks.',km:'រៀងរាល់សប្តាហ៍៖ តេស្តខ្លី ៣ និងកិច្ចការផ្ទះ ២។'},
  avg:{en:'Average',km:'មធ្យម'}, overall:{en:'Overall',km:'សរុប'}, letter:{en:'Grade',km:'និទ្ទេស'},
  pass:{en:'Pass',km:'ជាប់'}, fail:{en:'Not yet',km:'មិនទាន់ជាប់'},
  unitsHint:{en:'Four unit tests a quarter, each out of 50. Leave a box empty if they didn’t take it.',km:'តេស្តមេរៀនបួនក្នុងមួយត្រីមាស ម្នាក់ៗពី ៥០។ ទុកប្រអប់ទទេ បើពួកគេមិនបានប្រឡង។'},
  saveUnits:{en:'Save the unit tests',km:'រក្សាទុកតេស្តមេរៀន'}, unitsSaved:{en:'Unit tests saved ✓',km:'បានរក្សាទុកតេស្តមេរៀន ✓'},
  gradesHint:{en:'Attendance, homework, quiz and the final come from the tracking and unit tests. Tap a student to type the rest.',km:'វត្តមាន កិច្ចការផ្ទះ តេស្តខ្លី និងប្រឡងចុងក្រោយ មកពីការតាមដាន និងតេស្តមេរៀន។ ចុចលើសិស្សម្នាក់ ដើម្បីវាយបញ្ចូលផ្នែកដែលនៅសល់។'},
  weights:{en:'Quiz, homework, attendance 10% each · listening & grammar, reading & writing 20% each · speaking 10% · final 20%. 60 or more is a pass.',km:'តេស្តខ្លី កិច្ចការផ្ទះ វត្តមាន ១០% ម្នាក់ៗ · ការស្តាប់ និងវេយ្យាករណ៍ ការអាន និងការសរសេរ ២០% ម្នាក់ៗ · ការនិយាយ ១០% · ប្រឡងចុងក្រោយ ២០%។ ៦០ ឡើងទៅគឺជាប់។'},
  fromTrack:{en:'From the tracking: {v}',km:'ពីការតាមដាន៖ {v}'}, noneYet:{en:'nothing yet',km:'មិនទាន់មាន'},
  comment:{en:'Comment',km:'មតិយោបល់'}, saveGrade:{en:'Save the grade',km:'រក្សាទុកពិន្ទុ'}, gradeSaved:{en:'Grade saved ✓',km:'បានរក្សាទុកពិន្ទុ ✓'},
  clearGrade:{en:'Clear what was typed',km:'លុបអ្វីដែលបានវាយ'}, cleared:{en:'Cleared',km:'បានលុប'},
  print:{en:'Print or save as PDF',km:'បោះពុម្ព ឬរក្សាទុកជា PDF'}, printAll:{en:'Print the class',km:'បោះពុម្ពថ្នាក់'},
  card:{en:'Report card',km:'ប័ណ្ណពិន្ទុ'}, typed:{en:'typed',km:'បានវាយ'},
  bad_score:{en:'A score is more than it can be.',km:'ពិន្ទុមួយលើសពីអ្វីដែលអាចមាន។'}, bad_quarter:{en:'That quarter can’t be used.',km:'មិនអាចប្រើត្រីមាសនោះបានទេ។'}
};
function yd_(k, p){ var x=YD_TX[k]; var s=x ? ((typeof LANG!=='undefined' && LANG==='km' && x.km) ? x.km : x.en) : k; if(p) Object.keys(p).forEach(function(n){ s=s.split('{'+n+'}').join(p[n]); }); return s; }
function ydTrackOn_(){ return typeof featureOn_==='function' && featureOn_('ydcgrades') && typeof isYdcMin_==='function' && isYdcMin_(S.mmBrowseDept, S.mmBrowseMinistry); }
function ydLevelChipsHtml_(d, lf){
  var lv=[]; d.data.classes.forEach(function(c){ if(c.level && lv.indexOf(c.level)<0) lv.push(c.level); }); lv.sort(function(a,b){ return a-b; });
  if(!lv.length) return '';
  return '<div class="schChips" id="ydLevels"><button class="chip'+(!lf?' on':'')+'" data-ydlevel="0">'+esc(yd_('allLevels'))+'</button>'+lv.map(function(n){
    return '<button class="chip'+(lf===n?' on':'')+'" data-ydlevel="'+n+'">'+esc(yd_('levelN',{n:n}))+'</button>'; }).join('')+'</div>';
}
function ydDayScoresHtml_(R, kids){
  var box=function(kind, s){ var v=R[kind] && R[kind][s.id]!=null ? R[kind][s.id] : '';
    return '<input type="number" min="0" max="10" step="0.5" inputmode="decimal" data-yd'+kind+'="'+esc(s.id)+'" value="'+esc(v)+'" aria-label="'+esc(yd_(kind)+' · '+schName_(s))+'" placeholder="–">'; };
  return '<div class="ydDay" id="ydDay"><b>'+esc(yd_('dayHead'))+'</b><p class="hint" style="margin:2px 0 6px">'+esc(yd_('dayHint'))+'</p>'+
    '<div class="ydDayRow ydDayHead"><span></span><span>'+esc(yd_('hw'))+'</span><span>'+esc(yd_('qz'))+'</span></div>'+
    kids.map(function(s){ return '<div class="ydDayRow" data-ydrow="'+esc(s.id)+'"><span class="ydDayName">'+esc(schName_(s))+'</span>'+box('hw', s)+box('qz', s)+'</div>'; }).join('')+'</div>';
}
/* ---- the numbers, from the rolls ---- */
function ydQuarterOf_(day){ return day.slice(0,4)+'-Q'+(Math.floor((Number(day.slice(5,7))-1)/3)+1); }
function ydQuarterRange_(q){ var y=q.slice(0,4), n=Number(q.slice(6)), m1=(n-1)*3+1, m3=m1+2; var last=new Date(Date.UTC(Number(y), m3, 0)).getUTCDate();
  return { from:y+'-'+(m1<10?'0':'')+m1+'-01', to:y+'-'+(m3<10?'0':'')+m3+'-'+(last<10?'0':'')+last }; }
function ydMonthRange_(ym){ var last=new Date(Date.UTC(Number(ym.slice(0,4)), Number(ym.slice(5,7)), 0)).getUTCDate(); return { from:ym+'-01', to:ym+'-'+(last<10?'0':'')+last }; }
function ydMonday_(day){ var x=new Date(day+'T00:00:00Z'); x.setUTCDate(x.getUTCDate()-((x.getUTCDay()+6)%7)); return x.toISOString().slice(0,10); }
function ydTrack_(sid, from, to){
  var d=schD_(), o={ n:0, att:0, hw:[], qz:[] };
  (d.rolls||[]).forEach(function(r){ if(r.date<from || r.date>to) return; var m=r.marks && r.marks[sid];
    if(m){ o.n++; if(m!=='a') o.att++; }
    if(r.hw && r.hw[sid]!=null) o.hw.push(Number(r.hw[sid])); if(r.qz && r.qz[sid]!=null) o.qz.push(Number(r.qz[sid])); });
  var avg=function(a){ return a.length ? a.reduce(function(x,y){ return x+y; },0)/a.length : null; };
  o.attPct=o.n ? Math.round(o.att/o.n*100) : null; o.hwAvg=avg(o.hw); o.qzAvg=avg(o.qz);
  o.hwPct=o.hwAvg==null ? null : Math.round(o.hwAvg*10); o.qzPct=o.qzAvg==null ? null : Math.round(o.qzAvg*10);
  return o;
}
function ydUnits_(q, sid){ var d=schD_(), b=d.data.units && d.data.units[q]; return (b && b[sid]) || [null,null,null,null]; }
function ydUnitAvg_(q, sid){ var a=ydUnits_(q, sid).filter(function(v){ return v!=null; }); return a.length ? a.reduce(function(x,y){ return x+Number(y); },0)/a.length : null; }
function ydR1_(n){ return Math.round(n*10)/10; }
/* the quarter grade: what was typed, else the tracking and the unit tests */
function ydGrade_(q, sid){
  var d=schD_(), g=(d.data.grades && d.data.grades[q] && d.data.grades[q][sid]) || {}, R=ydQuarterRange_(q), tr=ydTrack_(sid, R.from, R.to), ua=ydUnitAvg_(q, sid);
  var auto={ att:tr.attPct==null ? null : ydR1_(tr.attPct/100*YD_MAX.att), hw:tr.hwAvg==null ? null : ydR1_(tr.hwAvg), qz:tr.qzAvg==null ? null : ydR1_(tr.qzAvg), fin:ua==null ? null : ydR1_(ua) };
  var v={}, any=false, sum=0;
  Object.keys(YD_MAX).forEach(function(k){ var x=g[k]!=null ? Number(g[k]) : (auto[k]!=null ? auto[k] : null); v[k]=x; if(x!=null){ any=true; sum+=x/YD_MAX[k]*100*YD_W[k]/100; } });
  var ov=any ? Math.round(sum*10)/10 : null;
  return { typed:g, auto:auto, v:v, overall:ov, letter:ov==null ? '' : ov>=90 ? 'A' : ov>=80 ? 'B' : ov>=70 ? 'C' : ov>=60 ? 'D' : 'F', pass:ov!=null && ov>=60, comment:g.comment||'' };
}
/* ---- the Grades tab ---- */
function ydS_(){ var d=schD_(), today=schToday_();
  var Y=S.yd || (S.yd={ view:'week', classId:'', wk:ydMonday_(today), mon:today.slice(0,7), q:ydQuarterOf_(today), edit:'' });
  if(!Y.classId || !schClass_(Y.classId)) Y.classId=(S.schRoll && schClass_(S.schRoll.classId)) ? S.schRoll.classId : ((d.data.classes[0]||{}).id||'');
  return Y; }
function ydQuarterPickHtml_(Y){
  var y=Number(Y.q.slice(0,4)), now=Number(schToday_().slice(0,4)), h='<div class="schChips ydQ" id="ydQuarter">';
  h+='<button class="chip" data-ydqy="'+(y-1)+'"'+(y-1<2024?' disabled':'')+'>‹ '+(y-1)+'</button>';
  [1,2,3,4].forEach(function(n){ var k=y+'-Q'+n; h+='<button class="chip'+(Y.q===k?' on':'')+'" data-ydq="'+k+'">Q'+n+' '+y+'</button>'; });
  if(y<now) h+='<button class="chip" data-ydqy="'+(y+1)+'">'+(y+1)+' ›</button>';
  return h+'</div>'; }
function ydGradesHtml_(d){
  if(!d.data.classes.length) return schNeedSetupHtml_(d);
  var Y=ydS_(), c=schClass_(Y.classId), h='';
  if(Y.edit) return ydGradeFormHtml_(Y);
  h+='<div class="card" id="ydGrades"><h3 style="margin-top:0">📈 '+esc(yd_('tab'))+' <span class="betaTagInline">'+(typeof betaTag_==='function' ? betaTag_() : '')+'</span></h3>';
  h+='<div class="schChips" id="ydClasses">'+d.data.classes.map(function(x){ return '<button class="chip'+(x.id===Y.classId?' on':'')+'" data-ydclass="'+esc(x.id)+'">'+esc(x.name)+(x.level ? ' · '+esc(yd_('levelN',{n:x.level})) : '')+'</button>'; }).join('')+'</div>';
  h+='<div class="schChips ydViews" id="ydViews">'+[['week','vWeek'],['month','vMonth'],['quarter','vQuarter'],['units','vUnits'],['grades','vGrades']].map(function(v){
    return '<button class="chip'+(Y.view===v[0]?' on':'')+'" data-ydview="'+v[0]+'" aria-pressed="'+(Y.view===v[0])+'">'+esc(yd_(v[1]))+'</button>'; }).join('')+'</div>';
  var kids=c ? schInClass_(c.id, schToday_()) : [];
  if(!c) return h+'<p class="sub">'+esc(yd_('noClass'))+'</p></div>';
  if(!kids.length) return h+'<p class="sub">'+esc(yd_('noKids'))+'</p></div>';
  if(Y.view==='week') h+=ydWeekHtml_(Y, kids);
  else if(Y.view==='month') h+=ydMonthHtml_(Y, kids);
  else if(Y.view==='quarter') h+=ydQuarterHtml_(Y, kids);
  else if(Y.view==='units') h+=ydUnitsHtml_(Y, kids);
  else h+=ydReportsHtml_(Y, kids, c);
  return h+'</div>';
}
function ydMonthName_(ym){ var d=new Date(ym+'-01T00:00:00'); return isNaN(d) ? ym : d.toLocaleDateString(LANG==='km'?'km-KH':'en-GB', { month:'long', year:'numeric' }); }
var ydPct_=function(v){ return v==null ? '—' : v+'%'; };
function ydWeekHtml_(Y, kids){
  var from=Y.wk, to=schAddDays_(Y.wk, 6);
  var h='<div class="ydNav"><button class="btn ghost small" data-ydwk="-7" aria-label="‹">‹</button><b>'+esc(fmtDateNice_(from)+' – '+fmtDateNice_(to))+'</b><button class="btn ghost small" data-ydwk="7" aria-label="›"'+(to>=schToday_()?' disabled':'')+'>›</button></div>';
  h+='<p class="hint">'+esc(yd_('weekHint'))+'</p><div class="ydScroll"><table class="schTbl ydTbl" id="ydWeekTbl"><thead><tr><th>'+esc(yd_('student'))+'</th><th class="num">'+esc(yd_('days'))+'</th><th class="num">'+esc(yd_('qz'))+'</th><th class="num">'+esc(yd_('hw'))+'</th></tr></thead><tbody>';
  kids.forEach(function(s){ var tr=ydTrack_(s.id, from, to), qn=tr.qz.length, hn=tr.hw.length;
    h+='<tr data-ydwrow="'+esc(s.id)+'"><td>'+esc(schName_(s))+'</td><td class="num">'+(tr.n ? tr.att+'/'+tr.n : '—')+'</td>'+
      '<td class="num'+(qn>=YD_WEEK.qz?' ydMet':'')+'">'+qn+'/'+YD_WEEK.qz+(qn>=YD_WEEK.qz?' ✓':'')+(tr.qzAvg!=null ? '<div class="hint">'+esc(yd_('avg'))+' '+ydR1_(tr.qzAvg)+'</div>' : '')+'</td>'+
      '<td class="num'+(hn>=YD_WEEK.hw?' ydMet':'')+'">'+hn+'/'+YD_WEEK.hw+(hn>=YD_WEEK.hw?' ✓':'')+(tr.hwAvg!=null ? '<div class="hint">'+esc(yd_('avg'))+' '+ydR1_(tr.hwAvg)+'</div>' : '')+'</td></tr>'; });
  return h+'</tbody></table></div>';
}
function ydMonthHtml_(Y, kids){
  var R=ydMonthRange_(Y.mon), next=schAddDays_(R.to, 1).slice(0,7), prev=schAddDays_(R.from, -1).slice(0,7);
  var h='<div class="ydNav"><button class="btn ghost small" data-ydmon="'+prev+'" aria-label="‹">‹</button><b>'+esc(ydMonthName_(Y.mon))+'</b><button class="btn ghost small" data-ydmon="'+next+'" aria-label="›"'+(next>schToday_().slice(0,7)?' disabled':'')+'>›</button></div>';
  return h+ydPctTableHtml_('ydMonthTbl', kids, R, null);
}
function ydQuarterHtml_(Y, kids){ return ydQuarterPickHtml_(Y)+ydPctTableHtml_('ydQuarterTbl', kids, ydQuarterRange_(Y.q), Y.q); }
function ydPctTableHtml_(id, kids, R, q){
  var h='<div class="ydScroll"><table class="schTbl ydTbl" id="'+id+'"><thead><tr><th>'+esc(yd_('student'))+'</th><th class="num">'+esc(yd_('att'))+'</th><th class="num">'+esc(yd_('hw'))+'</th><th class="num">'+esc(yd_('qz'))+'</th>'+
    (q ? '<th class="num">'+esc(yd_('vUnits'))+'</th><th class="num">'+esc(yd_('overall'))+'</th>' : '')+'</tr></thead><tbody>';
  kids.forEach(function(s){ var tr=ydTrack_(s.id, R.from, R.to), g=q ? ydGrade_(q, s.id) : null, ua=q ? ydUnitAvg_(q, s.id) : null;
    h+='<tr data-ydprow="'+esc(s.id)+'"><td>'+esc(schName_(s))+'</td><td class="num">'+ydPct_(tr.attPct)+(tr.n ? '<div class="hint">'+tr.att+'/'+tr.n+'</div>' : '')+'</td><td class="num">'+ydPct_(tr.hwPct)+'</td><td class="num">'+ydPct_(tr.qzPct)+'</td>'+
      (q ? '<td class="num">'+(ua==null ? '—' : ydR1_(ua)+'/50')+'</td><td class="num">'+(g.overall==null ? '—' : '<b>'+g.overall+'%</b> '+esc(g.letter)) +'</td>' : '')+'</tr>'; });
  return h+'</tbody></table></div>';
}
function ydUnitsHtml_(Y, kids){
  var U=Y.units && Y.units.q===Y.q && Y.units.cls===Y.classId ? Y.units : (Y.units={ q:Y.q, cls:Y.classId, v:{} });
  kids.forEach(function(s){ if(!U.v[s.id]) U.v[s.id]=ydUnits_(Y.q, s.id).map(function(x){ return x==null ? '' : String(x); }); });
  var h=ydQuarterPickHtml_(Y)+'<p class="hint">'+esc(yd_('unitsHint'))+'</p><div class="ydScroll"><table class="schTbl ydTbl ydUnits" id="ydUnitsTbl"><thead><tr><th>'+esc(yd_('student'))+'</th>'+
    [1,2,3,4].map(function(n){ return '<th class="num">U'+n+'</th>'; }).join('')+'<th class="num">'+esc(yd_('avg'))+'</th></tr></thead><tbody>';
  kids.forEach(function(s){ var a=U.v[s.id]; var nums=a.filter(function(x){ return x!==''; }).map(Number);
    h+='<tr data-ydurow="'+esc(s.id)+'"><td>'+esc(schName_(s))+'</td>'+[0,1,2,3].map(function(i){ return '<td><input type="number" min="0" max="50" step="0.5" inputmode="decimal" data-ydunit="'+esc(s.id)+'|'+i+'" value="'+esc(a[i])+'" aria-label="'+esc(schName_(s)+' U'+(i+1))+'"></td>'; }).join('')+
      '<td class="num" data-ydavg="'+esc(s.id)+'">'+(nums.length ? ydR1_(nums.reduce(function(x,y){ return x+y; },0)/nums.length) : '—')+'</td></tr>'; });
  return h+'</tbody></table></div><button class="btn" id="ydUnitsSave"'+(S.schBusy?' disabled':'')+'>'+esc(yd_('saveUnits'))+'</button>';
}
function ydReportsHtml_(Y, kids, c){
  var h=ydQuarterPickHtml_(Y)+'<p class="hint noPrint">'+esc(yd_('gradesHint'))+'</p>';
  h+='<div class="schPrint" id="ydReportPrint"><div class="ydPrintHead"><b>'+esc(t(S.mmBrowseMinistry))+' · '+esc(schClassName_(c))+'</b> · '+esc(Y.q.replace('-',' '))+'</div>';
  h+='<div class="ydRepList" id="ydReportTbl">';
  kids.forEach(function(s){ var g=ydGrade_(Y.q, s.id), part=function(k, lab){ var x=g.v[k]; return '<span class="ydPart'+(g.typed[k]!=null ? ' ydTyped' : '')+'">'+esc(lab)+' <b>'+(x==null ? '—' : x+'/'+YD_MAX[k])+'</b></span>'; };
    h+='<button class="ydRepRow" data-ydgrade="'+esc(s.id)+'"><span class="ydRepTop"><span class="ydRepName">'+esc(schName_(s))+'</span>'+
      (g.overall==null ? '<span class="hint">—</span>' : '<span class="ydRepOv"><b>'+g.overall+'%</b> <span class="ydLetter l-'+g.letter+'">'+esc(g.letter)+'</span> <small>'+esc(g.pass ? yd_('pass') : yd_('fail'))+'</small></span>')+'</span>'+
      '<span class="ydParts">'+part('att', yd_('att'))+part('hw', yd_('hw'))+part('qz', yd_('qz'))+part('lg', yd_('lg'))+part('rw', yd_('rw'))+part('sp', yd_('sp'))+part('fin', yd_('fin'))+'</span></button>'; });
  h+='</div><p class="hint">'+esc(yd_('weights'))+'</p></div>';
  return h+'<button class="btn ghost noPrint" id="ydPrintAll">🖨️ '+esc(yd_('printAll'))+'</button>';
}
function ydGradeFormHtml_(Y){
  var s=schStudent_(Y.edit); if(!s){ Y.edit=''; return ''; }
  var g=ydGrade_(Y.q, s.id), F=Y.form && Y.form.sid===s.id && Y.form.q===Y.q ? Y.form : (Y.form={ sid:s.id, q:Y.q, v:{}, comment:g.comment });
  Object.keys(YD_MAX).forEach(function(k){ if(!(k in F.v)) F.v[k]=g.typed[k]!=null ? String(g.typed[k]) : ''; });
  var h='<button class="linkbtn noPrint" id="ydGradeBack" style="text-align:left;text-decoration:none;padding-left:0">← '+esc(yd_('vGrades'))+'</button>';
  h+='<div class="card schPrint" id="ydGradeCard"><h3 style="margin-top:0">📄 '+esc(yd_('card'))+'</h3><div class="schStuName">'+esc(schName_(s))+'</div>'+(schOtherName_(s) ? '<div class="sub">'+esc(schOtherName_(s))+'</div>' : '')+
    '<p class="hint">'+esc(t(S.mmBrowseMinistry))+' · '+esc(schClassName_(schClass_(s.classId)))+' · '+esc(Y.q.replace('-',' '))+'</p>'+
    '<table class="schTbl" id="ydGradeSum"><tbody>'+['att','hw','qz','lg','rw','sp','fin'].map(function(k){ var x=g.v[k];
      return '<tr><td>'+esc(yd_(k))+' <span class="hint">('+YD_W[k]+'%)</span></td><td class="num">'+(x==null ? '—' : x+' / '+YD_MAX[k])+'</td></tr>'; }).join('')+
    '<tr><td><b>'+esc(yd_('overall'))+'</b></td><td class="num"><b>'+(g.overall==null ? '—' : g.overall+'% · '+esc(g.letter)+' · '+esc(g.pass ? yd_('pass') : yd_('fail')))+'</b></td></tr></tbody></table>'+
    (g.comment ? '<p id="ydGradeComment"><b>'+esc(yd_('comment'))+':</b> '+esc(g.comment)+'</p>' : '')+
    '<button class="btn ghost noPrint" id="ydPrintOne">🖨️ '+esc(yd_('print'))+'</button></div>';
  h+='<div class="card noPrint" id="ydGradeForm">'+['lg','rw','sp','fin','att','hw','qz'].map(function(k){ var au=g.auto[k];
    return '<label class="f" for="ydg_'+k+'">'+esc(yd_(k))+' <span class="hint">/ '+YD_MAX[k]+'</span></label><input type="number" id="ydg_'+k+'" data-ydg="'+k+'" min="0" max="'+YD_MAX[k]+'" step="0.5" inputmode="decimal" value="'+esc(F.v[k])+'"'+(au!=null ? ' placeholder="'+esc(String(au))+'"' : '')+'>'+
      (k in g.auto ? '<p class="hint" style="margin:2px 0 0">'+esc(yd_('fromTrack',{v:au==null ? yd_('noneYet') : au+' / '+YD_MAX[k]}))+'</p>' : ''); }).join('')+
    '<label class="f" for="ydg_comment">'+esc(yd_('comment'))+'</label><textarea id="ydg_comment" rows="3" maxlength="600">'+esc(F.comment||'')+'</textarea>'+
    '<div class="schBtnRow"><button class="btn" id="ydGradeSave"'+(S.schBusy?' disabled':'')+'>'+esc(yd_('saveGrade'))+'</button>'+
    (Object.keys(g.typed).some(function(k){ return k in YD_MAX || k==='comment'; }) ? '<button class="linkbtn danger" id="ydGradeClear">'+esc(yd_('clearGrade'))+'</button>' : '')+'</div></div>';
  return h;
}
function ydErr_(e){ return YD_TX[e] ? yd_(e) : schErr_(e); }
function ydCall_(fn, extra, okMsg, then){
  if(S.schBusy) return; S.schBusy=true; render();
  run(fn,[S.auth.user,S.auth.pin,schScope_()].concat(extra),function(d){ S.schBusy=false;
    if(d && d.ok){ schAdopt_(d); if(okMsg) showMsg(okMsg); if(then) then(d); } else showMsg(ydErr_(d && d.err)); render(); },
    function(){ S.schBusy=false; showMsg(t('Connection problem — try again.')); render(); });
}
function ydPrint_(){ document.body.classList.add('schPrintOn'); try { window.print(); } catch(e){} setTimeout(function(){ document.body.classList.remove('schPrintOn'); }, 500); }
function bindYdTrack_(){
  if(!ydTrackOn_()) return;
  document.querySelectorAll('[data-ydlevel]').forEach(function(b){ b.onclick=function(){ gpTap(); S.schLevelF=Number(b.getAttribute('data-ydlevel'))||0; render(); }; });
  document.querySelectorAll('[data-ydhw],[data-ydqz]').forEach(function(inp){ inp.oninput=function(){ var R=S.schRoll; if(!R) return; var kind=inp.hasAttribute('data-ydhw') ? 'hw' : 'qz', sid=inp.getAttribute('data-yd'+kind);
    R[kind]=R[kind]||{}; if(inp.value==='') delete R[kind][sid]; else R[kind][sid]=inp.value; }; });
  if(!document.getElementById('ydGrades') && !document.getElementById('ydGradeCard')) return;
  var Y=ydS_();
  document.querySelectorAll('[data-ydclass]').forEach(function(b){ b.onclick=function(){ gpTap(); Y.classId=b.getAttribute('data-ydclass'); Y.units=null; render(); }; });
  document.querySelectorAll('[data-ydview]').forEach(function(b){ b.onclick=function(){ gpTap(); Y.view=b.getAttribute('data-ydview'); render(); }; });
  document.querySelectorAll('[data-ydwk]').forEach(function(b){ b.onclick=function(){ gpTap(); Y.wk=schAddDays_(Y.wk, Number(b.getAttribute('data-ydwk'))); render(); }; });
  document.querySelectorAll('[data-ydmon]').forEach(function(b){ b.onclick=function(){ gpTap(); Y.mon=b.getAttribute('data-ydmon'); render(); }; });
  document.querySelectorAll('[data-ydq]').forEach(function(b){ b.onclick=function(){ gpTap(); Y.q=b.getAttribute('data-ydq'); Y.units=null; render(); }; });
  document.querySelectorAll('[data-ydqy]').forEach(function(b){ b.onclick=function(){ gpTap(); Y.q=b.getAttribute('data-ydqy')+Y.q.slice(4); Y.units=null; render(); }; });
  document.querySelectorAll('[data-ydunit]').forEach(function(inp){ inp.oninput=function(){ var p=inp.getAttribute('data-ydunit').split('|'), U=Y.units; if(!U || !U.v[p[0]]) return; U.v[p[0]][+p[1]]=inp.value;
    var nums=U.v[p[0]].filter(function(x){ return x!==''; }).map(Number), cell=document.querySelector('[data-ydavg="'+p[0]+'"]');
    if(cell) cell.textContent=nums.length ? ydR1_(nums.reduce(function(x,y){ return x+y; },0)/nums.length) : '—'; }; });
  var us=document.getElementById('ydUnitsSave'); if(us) us.onclick=function(){ gpTap(); var U=Y.units, out={};
    Object.keys(U.v).forEach(function(sid){ out[sid]=U.v[sid].map(function(x){ return x==='' ? null : Number(x); }); });
    if(Object.keys(out).some(function(sid){ return out[sid].some(function(x){ return x!=null && (!(x>=0) || x>50); }); })){ showMsg(yd_('bad_score')); return; }
    ydCall_('schoolUnits',[Y.q, Y.classId, out], yd_('unitsSaved'), function(){ Y.units=null; }); };
  document.querySelectorAll('[data-ydgrade]').forEach(function(r){ var go=function(){ gpTap(); Y.edit=r.getAttribute('data-ydgrade'); Y.form=null; render(); window.scrollTo(0,0); };
    r.onclick=go; r.onkeydown=function(e){ if(e.key==='Enter' || e.key===' '){ e.preventDefault(); go(); } }; });
  var pa=document.getElementById('ydPrintAll'); if(pa) pa.onclick=ydPrint_;
  var po=document.getElementById('ydPrintOne'); if(po) po.onclick=ydPrint_;
  var gb=document.getElementById('ydGradeBack'); if(gb) gb.onclick=function(){ gpTap(); Y.edit=''; Y.form=null; render(); };
  document.querySelectorAll('[data-ydg]').forEach(function(inp){ inp.oninput=function(){ if(Y.form) Y.form.v[inp.getAttribute('data-ydg')]=inp.value; }; });
  var gc=document.getElementById('ydg_comment'); if(gc) gc.oninput=function(){ if(Y.form) Y.form.comment=gc.value; };
  var gs=document.getElementById('ydGradeSave'); if(gs) gs.onclick=function(){ gpTap(); var F=Y.form, rec={ comment:F.comment||'' };
    for(var k in YD_MAX){ var v=F.v[k]; if(v==='' || v==null) continue; var n=Number(v); if(!(n>=0) || n>YD_MAX[k]){ showMsg(yd_('bad_score')); return; } rec[k]=n; }
    ydCall_('schoolGrade',[Y.q, F.sid, rec], yd_('gradeSaved'), function(){ Y.form=null; }); };
  var gx=document.getElementById('ydGradeClear'); if(gx) gx.onclick=function(){ if(!gpAsk_(yd_('clearGrade')+'?')) return; ydCall_('schoolGrade',[Y.q, Y.form.sid, null], yd_('cleared'), function(){ Y.form=null; }); };
}
