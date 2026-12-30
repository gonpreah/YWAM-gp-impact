/* ================= Parents and enrollment (YDC, Dec 2026, Uriah) =================
   "Parents have the one app … enroll their children … test automatically … then pay … a link and a scan." The parents' side is
   public/ydc.html; this is YDC's side of it, a tool on My Ministry (`scfam`, Our tools, and a card on the Dashboard while anyone waits):
   the link to send with its QR code, Telegram and a poster; children waiting, each let in once the fee is in; "I've paid" from parents
   to check; how to pay (the leader); parents with an account. A student's page has a link for their own parent (ydfStuHtml_).
   Server: api.js "YDC for parents" (ydcFam*). One ydcFamGet when the tab opens; the Dashboard's count rides on schoolBoard (famWait). */
var YDF_TX={
  tab:{en:'Parents',km:'ឪពុកម្តាយ'}, head:{en:'Parents and enrollment',km:'ឪពុកម្តាយ និងការចុះឈ្មោះ'},
  what:{en:'Send parents this link, or let them scan it. They add their child, the child takes the level test and is put in the nearest class, and they pay.',km:'ផ្ញើតំណនេះទៅឪពុកម្តាយ ឬឲ្យពួកគេស្កេន។ ពួកគេបន្ថែមកូន កូនធ្វើតេស្តកម្រិត រួចត្រូវបានដាក់ក្នុងថ្នាក់ជិតបំផុត ហើយពួកគេបង់ប្រាក់។'},
  off:{en:'Enrolling is closed. Parents with an account can still sign in.',km:'ការចុះឈ្មោះបានបិទ។ ឪពុកម្តាយដែលមានគណនីនៅតែអាចចូលបាន។'}, open:{en:'Open enrolling',km:'បើកការចុះឈ្មោះ'}, close:{en:'Close enrolling',km:'បិទការចុះឈ្មោះ'}, offLead:{en:'The YDC leader opens it.',km:'អ្នកដឹកនាំ YDC ជាអ្នកបើក។'},
  poster:{en:'Poster to print',km:'ផ្ទាំងរូបភាពសម្រាប់បោះពុម្ព'}, tgText:{en:'រៀនភាសាអង់គ្លេសនៅ YDC! ចុះឈ្មោះកូនរបស់អ្នកនៅទីនេះ · Learn English at YDC! Enroll your child here',km:'រៀនភាសាអង់គ្លេសនៅ YDC! ចុះឈ្មោះកូនរបស់អ្នកនៅទីនេះ · Learn English at YDC! Enroll your child here'},
  ready:{en:'Before you send it',km:'មុនពេលផ្ញើ'}, noTest:{en:'No level test yet, so children skip it and you pick their class.',km:'មិនទាន់មានតេស្តកម្រិត ដូច្នេះកុមាររំលងវា ហើយអ្នកជ្រើសថ្នាក់ឲ្យ។'}, noLevel:{en:'No class has a level. Give each class its level so children are placed by themselves.',km:'គ្មានថ្នាក់ណាមានកម្រិតទេ។ សូមកំណត់កម្រិតឲ្យថ្នាក់នីមួយៗ ដើម្បីដាក់កុមារដោយស្វ័យប្រវត្តិ។'}, noFee:{en:'The fee isn’t set.',km:'មិនទាន់កំណត់តម្លៃ។'}, noPay:{en:'Parents can’t see how to pay by bank yet. Add it below.',km:'ឪពុកម្តាយមិនទាន់ឃើញរបៀបបង់តាមធនាគារទេ។ សូមបន្ថែមខាងក្រោម។'},
  wait:{en:'Waiting to start · {n}',km:'រង់ចាំចាប់ផ្តើម · {n}'}, waitNone:{en:'Nobody is waiting.',km:'គ្មាននរណារង់ចាំទេ។'}, sTest:{en:'Hasn’t taken the test',km:'មិនទាន់ធ្វើតេស្ត'}, sNo:{en:'Not paid',km:'មិនទាន់បង់'}, sCash:{en:'Will pay cash here',km:'នឹងបង់សាច់ប្រាក់នៅទីនេះ'}, sAba:{en:'Says they paid by bank',km:'ប្រាប់ថាបានបង់តាមធនាគារ'},
  tested:{en:'Tested Level {q}, put in Level {n}',km:'តេស្តបានកម្រិត {q} ដាក់ក្នុងកម្រិត {n}'}, est:{en:'written answers still to mark',km:'ចម្លើយសរសេរមិនទាន់ដាក់ពិន្ទុ'}, ref:{en:'Transaction {r}',km:'ប្រតិបត្តិការ {r}'}, parent:{en:'Parent',km:'ឪពុកម្តាយ'},
  letIn:{en:'Fee received, let them in',km:'បានទទួលប្រាក់ ឲ្យចូលរៀន'}, amount:{en:'Amount each month (US$)',km:'ចំនួនក្នុងមួយខែ (US$)'}, amountT:{en:'Amount (US$)',km:'ចំនួន (US$)'}, months:{en:'Months paid',km:'ចំនួនខែដែលបានបង់'}, from:{en:'First month',km:'ខែដំបូង'}, how:{en:'Paid by',km:'បង់តាម'}, cls:{en:'Class',km:'ថ្នាក់'},
  free:{en:'Let them come free',km:'ឲ្យរៀនដោយឥតគិតថ្លៃ'}, freeQ:{en:'Let {name} start without paying?',km:'ឲ្យ {name} ចាប់ផ្តើមដោយមិនបង់ប្រាក់?'}, no:{en:'Take off the list',km:'ដកចេញពីបញ្ជី'}, noQ:{en:'Take {name} off the list?',km:'ដក {name} ចេញពីបញ្ជី?'}, inOk:{en:'They’re in ✓',km:'បានចូលរៀន ✓'},
  pays:{en:'Payments to check · {n}',km:'ការបង់ប្រាក់ត្រូវពិនិត្យ · {n}'}, payYes:{en:'Received, record it',km:'បានទទួល កត់ត្រា'}, payNo:{en:'Not received',km:'មិនបានទទួល'}, payNoQ:{en:'Take this off the list? Nothing is recorded.',km:'ដកវាចេញពីបញ្ជី? គ្មានអ្វីត្រូវបានកត់ត្រាទេ។'},
  payHow:{en:'How parents pay',km:'របៀបឪពុកម្តាយបង់ប្រាក់'}, payHint:{en:'Parents see this on the Pay page. They can always pay cash at YDC.',km:'ឪពុកម្តាយឃើញវានៅទំព័របង់ប្រាក់។ ពួកគេតែងតែអាចបង់សាច់ប្រាក់នៅ YDC។'}, pName:{en:'Account name',km:'ឈ្មោះគណនី'}, pAcct:{en:'Account number',km:'លេខគណនី'}, pLink:{en:'ABA payment link',km:'តំណបង់ប្រាក់ ABA'}, pNote:{en:'A note for parents',km:'កំណត់ចំណាំសម្រាប់ឪពុកម្តាយ'}, pQr:{en:'KHQR picture',km:'រូបភាព KHQR'}, pQrNo:{en:'Remove the picture',km:'ដករូបភាពចេញ'},
  fams:{en:'Parents with an account · {n}',km:'ឪពុកម្តាយមានគណនី · {n}'}, newPin:{en:'New PIN link',km:'តំណលេខសម្ងាត់ថ្មី'}, linkFor:{en:'Send this to {name}. It works once, for 30 days.',km:'ផ្ញើវាទៅ {name}។ ប្រើបានម្តង ក្នុងរយៈពេល ៣០ ថ្ងៃ។'}, unlink:{en:'Unlink {name}',km:'ផ្តាច់ {name}'}, unlinkQ:{en:'This parent will no longer see {name}. Go ahead?',km:'ឪពុកម្តាយនេះនឹងលែងឃើញ {name}។ បន្ត?'},
  stu:{en:'Their parent’s page',km:'ទំព័រឪពុកម្តាយ'}, stuHint:{en:'Make a link for their parent, to follow attendance and scores on their own phone.',km:'បង្កើតតំណសម្រាប់ឪពុកម្តាយ ដើម្បីតាមដានវត្តមាន និងពិន្ទុនៅលើទូរស័ព្ទ។'}, stuBtn:{en:'Make the parent’s link',km:'បង្កើតតំណឪពុកម្តាយ'}, home:{en:'Children waiting to start: {n}',km:'កុមារ {n} នាក់រង់ចាំចាប់ផ្តើម'}, homePaid:{en:'Payments to check: {n}',km:'ការបង់ប្រាក់ {n} ត្រូវពិនិត្យ'}, see:{en:'Open',km:'បើក'},
  bad_link:{en:'The link has to start with https://',km:'តំណត្រូវចាប់ផ្តើមដោយ https://'}, waiting_pay:{en:'Their parent enrolled them. Let them in from Parents once the fee is in.',km:'ឪពុកម្តាយបានចុះឈ្មោះ។ ឲ្យចូលពីផ្នែកឪពុកម្តាយ ពេលបានទទួលប្រាក់។'}, done:{en:'Somebody already did that.',km:'មាននរណាម្នាក់បានធ្វើរួចហើយ។'}
};
function ydf_(k, p){ var x=YDF_TX[k], s=x ? (LANG==='km' ? x.km : x.en) : k; if(p) Object.keys(p).forEach(function(n){ s=s.split('{'+n+'}').join(p[n]); }); return s; }
function ydfErr_(e){ return YDF_TX[e] ? ydf_(e) : e==='not_found' ? t('That isn’t here any more.') : ydErr_(e); }
function ydfS_(){ var k=(S.sch ? S.sch.key : '')+'|'+schScope_().campus; if(!S.ydf || S.ydf.key!==k) S.ydf={ key:k, data:null, busy:false, err:'', open:'', form:{}, link:null, qr:undefined }; return S.ydf; }
function ydfUrl_(more){ return location.origin+'/ydc.html?c='+schScope_().campus+(more || ''); }
function ydfTake_(r){ var F=ydfS_(); if(r.fam){ schAdopt_(r); F.data=r.fam; } else if(r.reqs) F.data=r; }
function ydfLoad_(){ var F=ydfS_(); if(F.busy) return; F.busy=true; F.err='';
  run('ydcFamGet',[S.auth.user,S.auth.pin,schScope_()], function(r){ F.busy=false; if(r && r.ok) F.data=r; else F.err=(r && r.err) || 'error'; render(); }, function(){ F.busy=false; F.err='offline'; render(); }); }
function ydfCall_(fn, extra, msg, then){ var F=ydfS_(); if(F.busy) return; F.busy=true; render();
  run(fn,[S.auth.user,S.auth.pin,schScope_()].concat(extra), function(r){ F.busy=false; if(r && r.ok){ ydfTake_(r); if(msg) showMsg(msg); if(then) then(r); } else { showMsg(ydfErr_(r && r.err)); if(r && (r.err==='done' || r.err==='not_found')) F.data=null; } render(); },
    function(){ F.busy=false; showMsg(t('No connection — try again.')); render(); }); }
function ydfName_(r){ return LANG==='km' ? (r.kh || r.en) : (r.en || r.kh); }
function ydfLinkHtml_(id, url, text){ return '<input type="text" readonly id="'+id+'Url" value="'+esc(url)+'" aria-label="'+esc(ydf_('tab'))+'"><div class="schBtnRow"><button class="btn small" data-ydfcopy="'+id+'Url">'+esc(t('Copy'))+'</button>'+(navigator.share ? '<button class="btn ghost small" data-ydfshare="'+id+'Url">'+esc(t('Share'))+'</button>' : '')+
  '<a class="btn ghost small" id="'+id+'Tg" target="_blank" rel="noopener" style="text-decoration:none" href="https://t.me/share/url?url='+encodeURIComponent(url)+'&text='+encodeURIComponent(text)+'">Telegram</a></div>'; }
function ydfFieldsHtml_(d, r, months){   // what was paid: for a child starting, or a parent's payment
  var F=ydfS_(), f=F.form, st=d.data.settings, term=st.fee.per==='term';
  var s=r.studentId ? schStudent_(r.studentId) : null, due=s && s.fee && s.fee.mode==='discount' ? s.fee.amount : st.fee.amount;
  if(f.amount===undefined) f.amount=due || ''; if(f.months===undefined) f.months=months || 1; if(f.period===undefined) f.period=term ? schCurPeriod_() : schToday_().slice(0,7);
  if(!term && s && due && !f.moved){ f.moved=1; if(!schOwes_(f.period).some(function(o){ return o.s.id===s.id; })) f.period=schAddDays_(f.period+'-28', 5).slice(0,7); }   // this month is paid: they are paying the next
  var h='<label class="f" for="ydfAmount">'+esc(ydf_(term ? 'amountT' : 'amount'))+'</label><input type="number" id="ydfAmount" data-ydff="amount" inputmode="decimal" min="0" step="0.5" value="'+esc(f.amount)+'">';
  if(!term) h+='<label class="f" for="ydfMonths">'+esc(ydf_('months'))+'</label><select id="ydfMonths" data-ydff="months">'+[1,2,3].map(function(n){ return '<option value="'+n+'"'+(Number(f.months)===n ? ' selected' : '')+'>'+n+'</option>'; }).join('')+'</select><label class="f" for="ydfPeriod">'+esc(ydf_('from'))+'</label><input type="month" id="ydfPeriod" data-ydff="period" value="'+esc(f.period)+'">';
  return h; }
function ydfReqHtml_(d, r){
  var F=ydfS_(), open=F.open===r.id, st=r.state==='test' ? 'sTest' : !r.paid ? 'sNo' : r.paid.how==='cash' ? 'sCash' : 'sAba', bits=[];
  if(r.level) bits.push(ydf_('tested',{q:r.qual || '—', n:r.level})+(r.est ? ' · '+ydf_('est') : ''));
  if(r.paid && r.paid.ref) bits.push(ydf_('ref',{r:r.paid.ref}));
  var h='<div class="ydfRow'+(open ? ' open' : '')+'" data-ydfrow="'+esc(r.id)+'"><button class="schRowBtn" data-ydfopen="'+esc(r.id)+'" aria-expanded="'+open+'"><span><b>'+esc(ydfName_(r))+'</b>'+(r.kh && r.en ? ' <span class="hint">'+esc(LANG==='km' ? r.en : r.kh)+'</span>' : '')+'<br><span class="hint">'+esc(ydf_(st))+(bits.length ? ' · '+esc(bits.join(' · ')) : '')+'</span></span><span class="schRowRight">'+(open ? '⌃' : '›')+'</span></button>';
  if(!open) return h+'</div>';
  var f=F.form, near=d.data.classes.filter(function(c){ return r.level && c.level===r.level; })[0]; if(f.classId===undefined) f.classId=r.classId || (near ? near.id : ''); if(f.how===undefined) f.how=r.paid ? r.paid.how : 'cash';
  h+='<div class="ydfForm" id="ydfForm"><p class="hint" style="margin:0">'+esc(ydf_('parent'))+': '+esc(r.parent.name)+' · <a href="tel:'+esc(r.parent.phone)+'">'+esc(r.parent.phone)+'</a> · '+esc(fmtDateNice_(r.dob))+' '+esc(r.dob.slice(0,4))+'</p>'+
    '<label class="f" for="ydfClass">'+esc(ydf_('cls'))+'</label><select id="ydfClass" data-ydff="classId"><option value="">—</option>'+d.data.classes.map(function(c){ return '<option value="'+esc(c.id)+'"'+(c.id===f.classId ? ' selected' : '')+'>'+esc(schClassName_(c))+'</option>'; }).join('')+'</select>'+
    '<label class="f" for="ydfHow">'+esc(ydf_('how'))+'</label><select id="ydfHow" data-ydff="how">'+SCH_METHODS.map(function(m){ return '<option value="'+m[0]+'"'+(f.how===m[0] ? ' selected' : '')+'>'+esc(t(m[1]))+'</option>'; }).join('')+'</select>'+ydfFieldsHtml_(d, r, r.months)+
    '<button class="btn" id="ydfIn"'+(F.busy ? ' disabled' : '')+'>'+esc(ydf_('letIn'))+'</button>'+(d.canSetup ? '<button class="linkbtn" id="ydfFree">'+esc(ydf_('free'))+'</button>' : '')+'<button class="linkbtn danger" id="ydfNo">'+esc(ydf_('no'))+'</button></div>';
  return h+'</div>'; }
function ydfHtml_(d){
  var F=ydfS_(), X=F.data;
  if(!X) return '<div class="card" id="ydfPage">'+(F.err ? '<p class="sub">'+esc(ydfErr_(F.err))+'</p><button class="btn ghost" id="ydfRetry">'+esc(t('Try again'))+'</button>' : '<p class="sub">'+esc(t('Loading…'))+'</p>')+'</div>';
  var h='<div class="card" id="ydfPage"><h3 style="margin-top:0">👨‍👩‍👧 '+esc(ydf_('head'))+'</h3><p class="sub" style="margin:0 0 10px">'+esc(ydf_('what'))+'</p>', st=d.data.settings, todo=[];
  if(X.open){ var url=ydfUrl_();
    h+='<div class="ydtLink" id="ydfLink">'+ydfLinkHtml_('ydf', url, ydf_('tgText'))+'<div class="ydtQr" id="ydfQr">'+(typeof gpQrSvg==='function' ? gpQrSvg(url, ydf_('head')) : '')+'</div><a class="btn ghost small" id="ydfPoster" target="_blank" rel="noopener" style="text-decoration:none" href="'+esc(ydfUrl_('&poster=1'))+'">🖨️ '+esc(ydf_('poster'))+'</a>'+(X.canSetup ? ' <button class="linkbtn" data-ydfset="off">'+esc(ydf_('close'))+'</button>' : '')+'</div>';
  } else h+='<p class="banner" id="ydfOff">'+esc(ydf_('off'))+(X.canSetup ? '' : ' '+esc(ydf_('offLead')))+'</p>'+(X.canSetup ? '<button class="btn" data-ydfset="on"'+(F.busy ? ' disabled' : '')+'>'+esc(ydf_('open'))+'</button>' : '');
  var T=S.ydt && S.sch && S.ydt.key===S.sch.key ? S.ydt.data : null;
  if(T && !(T.test.questions || []).length) todo.push('noTest'); if(!d.data.classes.some(function(c){ return c.level; })) todo.push('noLevel'); if(!st.fee.amount) todo.push('noFee'); if(!(X.pay.acct || X.pay.link || X.pay.qr)) todo.push('noPay');
  if(todo.length) h+='<div id="ydfTodo" style="margin-top:12px"><b>'+esc(ydf_('ready'))+'</b><ul style="margin:4px 0 0;padding-left:20px">'+todo.map(function(k){ return '<li>'+esc(ydf_(k))+'</li>'; }).join('')+'</ul></div>';
  h+='</div>';
  if(X.pays.length) h+='<div class="card" id="ydfPays"><h3 style="margin-top:0">💵 '+esc(ydf_('pays',{n:X.pays.length}))+'</h3>'+X.pays.map(function(p){ var s=schStudent_(p.studentId), open=F.open===p.id;
    return '<div class="ydfRow'+(open ? ' open' : '')+'"><button class="schRowBtn" data-ydfopen="'+esc(p.id)+'" aria-expanded="'+open+'"><span><b>'+esc(schName_(s) || '—')+'</b><br><span class="hint">'+esc([p.parent.name, ydf_(p.how==='cash' ? 'sCash' : 'sAba'), p.ref ? ydf_('ref',{r:p.ref}) : ''].filter(Boolean).join(' · '))+'</span></span><span class="schRowRight">'+(open ? '⌃' : '›')+'</span></button>'+
      (open ? '<div class="ydfForm">'+ydfFieldsHtml_(d, p, p.months)+'<button class="btn" id="ydfPayYes"'+(F.busy ? ' disabled' : '')+'>'+esc(ydf_('payYes'))+'</button><button class="linkbtn danger" id="ydfPayNo">'+esc(ydf_('payNo'))+'</button></div>' : '')+'</div>'; }).join('')+'</div>';
  var rank=function(r){ return r.state==='test' ? 3 : !r.paid ? 2 : r.paid.how==='cash' ? 1 : 0; }, reqs=X.reqs.slice().sort(function(a,b){ return rank(a)-rank(b) || (a.at<b.at ? -1 : 1); });
  h+='<div class="card" id="ydfWait"><h3 style="margin-top:0">🎒 '+esc(ydf_('wait',{n:reqs.length}))+'</h3>'+(reqs.length ? reqs.map(function(r){ return ydfReqHtml_(d, r); }).join('') : '<p class="sub" style="margin:0">'+esc(ydf_('waitNone'))+'</p>')+'</div>';
  if(X.canSetup){ var P=F.pay || (F.pay=Object.assign({}, X.pay)), qr=F.qr===undefined ? X.pay.qr : F.qr;
    h+='<details class="card schFold" id="ydfPay"'+(F.payOpen ? ' open' : '')+'><summary>🏦 '+esc(ydf_('payHow'))+'</summary><p class="hint">'+esc(ydf_('payHint'))+'</p>'+[['name','pName',80],['acct','pAcct',40],['link','pLink',300],['note','pNote',300]].map(function(x){ return '<label class="f" for="ydfp_'+x[0]+'">'+esc(ydf_(x[1]))+'</label><input type="text" id="ydfp_'+x[0]+'" data-ydfp="'+x[0]+'" maxlength="'+x[2]+'" value="'+esc(P[x[0]] || '')+'">'; }).join('')+
      '<label class="f" for="ydfQrFile">'+esc(ydf_('pQr'))+'</label>'+(qr ? '<img id="ydfQrImg" src="data:image/jpeg;base64,'+esc(qr)+'" alt="KHQR" style="display:block;max-width:180px;border-radius:12px"><button class="linkbtn" id="ydfQrNo">'+esc(ydf_('pQrNo'))+'</button>' : '')+'<input type="file" id="ydfQrFile" accept="image/*"><button class="btn" id="ydfPaySave"'+(F.busy ? ' disabled' : '')+'>'+esc(t('Save'))+'</button></details>'; }
  h+='<details class="card schFold" id="ydfFams"'+(F.famsOpen ? ' open' : '')+'><summary>'+esc(ydf_('fams',{n:X.fams.length}))+'</summary>'+X.fams.slice().sort(function(a,b){ return a.name.localeCompare(b.name); }).map(function(f){ var kids=f.kids.map(schStudent_).filter(Boolean);
    return '<div class="ydfRow" data-ydffam="'+esc(f.id)+'"><p style="margin:8px 0 0"><b>'+esc(f.name)+'</b> · <a href="tel:'+esc(f.phone)+'">'+esc(f.phone)+'</a><br><span class="hint">'+esc(kids.map(schName_).join(', '))+'</span></p><button class="linkbtn" data-ydfpin="'+esc(f.id)+'">'+esc(ydf_('newPin'))+'</button>'+kids.map(function(s){ return ' <button class="linkbtn danger" data-ydfun="'+esc(f.id+'|'+s.id)+'">'+esc(ydf_('unlink',{name:schName_(s)}))+'</button>'; }).join('')+
      (F.link && F.link.of===f.id ? '<div class="ydtLink"><p class="hint" style="margin:0 0 6px">'+esc(ydf_('linkFor',{name:f.name}))+'</p>'+ydfLinkHtml_('ydfPin', F.link.url, 'YDC')+'</div>' : '')+'</div>'; }).join('')+'</details>';
  return h; }
/* on the Dashboard, only while somebody waits */
function ydfHomeHtml_(d){ var w=d.famWait; if(!w || !(w.reqs || w.paid)) return ''; return '<button class="card schRowBtn" id="ydfHome" data-mmtab="scfam" style="width:100%"><span><b>👨‍👩‍👧 '+esc(w.reqs ? ydf_('home',{n:w.reqs}) : ydf_('homePaid',{n:w.paid}))+'</b>'+(w.reqs && w.paid ? '<br><span class="hint">'+esc(ydf_('homePaid',{n:w.paid}))+'</span>' : '')+'</span><span class="schRowRight"><span class="btn small" style="margin:0">'+esc(ydf_('see'))+'</span></span></button>'; }
/* on a student's page: a link for their own parent */
function ydfStuHtml_(s){ var F=ydfS_(), on=F.link && F.link.of===s.id; return '<div class="card" id="ydfStu"><h3 style="margin-top:0">👨‍👩‍👧 '+esc(ydf_('stu'))+'</h3>'+(on ? '<div class="ydtLink"><p class="hint" style="margin:0 0 6px">'+esc(ydf_('linkFor',{name:s.guardian || ydf_('parent')}))+'</p>'+ydfLinkHtml_('ydfStu', F.link.url, 'YDC')+'<div class="ydtQr">'+(typeof gpQrSvg==='function' ? gpQrSvg(F.link.url, 'YDC') : '')+'</div></div>' : '<p class="sub" style="margin:0 0 8px">'+esc(ydf_('stuHint'))+'</p><button class="btn ghost" id="ydfStuGo" data-ydfsid="'+esc(s.id)+'"'+(F.busy ? ' disabled' : '')+'>'+esc(ydf_('stuBtn'))+'</button>')+'</div>'; }
function bindYdf_(){
  if(!document.getElementById('ydfPage') && !document.getElementById('ydfStu')) return;
  var F=ydfS_(), on=function(id, fn){ var el=document.getElementById(id); if(el) el.onclick=function(){ gpTap(); fn(el); }; }, each=function(sel, fn){ document.querySelectorAll(sel).forEach(function(b){ b.onclick=function(){ gpTap(); fn(b.getAttribute(sel.slice(1,-1)), b); }; }); };
  if(document.querySelector('.ydtQr') && typeof gpQrLoad==='function' && !gpQrReady() && !F.qrAsked){ F.qrAsked=true; gpQrLoad(function(){ render(); }); }
  each('[data-ydfcopy]', function(id){ var u=document.getElementById(id); if(typeof gpCopyText_==='function') gpCopyText_(u.value); showMsg(t('Copied')); });
  each('[data-ydfshare]', function(id){ navigator.share({ title:'YDC', url:document.getElementById(id).value }).catch(function(){}); });
  var mk=function(x, of, more){ ydfCall_('ydcFamInvite',[x], '', function(r){ F.link={ of:of, url:ydfUrl_('&inv='+r.inv) }; if(more) more(); }); };
  on('ydfStuGo', function(el){ var id=el.getAttribute('data-ydfsid'); mk({ sid:id }, id); });
  if(!document.getElementById('ydfPage')) return;
  if(!F.data && !F.busy && !F.err) ydfLoad_();
  on('ydfRetry', function(){ F.err=''; ydfLoad_(); render(); });
  each('[data-ydfset]', function(v){ ydfCall_('ydcFamSet',[{ open:v==='on' }], t('Saved ✓')); });
  each('[data-ydfopen]', function(id){ F.open=F.open===id ? '' : id; F.form={}; render(); });
  document.querySelectorAll('[data-ydff]').forEach(function(el){ el.oninput=el.onchange=function(){ F.form[el.getAttribute('data-ydff')]=el.value; }; });
  var req=function(){ return F.data.reqs.filter(function(r){ return r.id===F.open; })[0]; }, send=function(){ var f=F.form; return { classId:f.classId, how:f.how, amount:Number(f.amount), months:Number(f.months), period:f.period }; };
  on('ydfIn', function(){ var r=req(); ydfCall_('ydcFamAccept',[r.id, Object.assign(send(), { ref:(r.paid && r.paid.ref) || '' })], ydf_('inOk'), function(){ F.open=''; F.form={}; if(S.ydt) S.ydt.data=null; }); });
  on('ydfFree', function(){ var r=req(); if(!gpAsk_(ydf_('freeQ',{name:ydfName_(r)}))) return; ydfCall_('ydcFamAccept',[r.id, { free:true, classId:F.form.classId }], ydf_('inOk'), function(){ F.open=''; F.form={}; if(S.ydt) S.ydt.data=null; }); });
  on('ydfNo', function(){ var r=req(); if(!gpAsk_(ydf_('noQ',{name:ydfName_(r)}))) return; ydfCall_('ydcFamDecline',[r.id], t('Deleted'), function(){ F.open=''; F.form={}; if(S.ydt) S.ydt.data=null; }); });
  on('ydfPayYes', function(){ ydfCall_('ydcFamPayDone',[F.open, send()], t('Saved ✓'), function(){ F.open=''; F.form={}; }); });
  on('ydfPayNo', function(){ if(!gpAsk_(ydf_('payNoQ'))) return; ydfCall_('ydcFamPayDone',[F.open, null], '', function(){ F.open=''; }); });
  var fold=function(id, k){ var el=document.getElementById(id); if(el) el.ontoggle=function(){ F[k]=el.open; }; }; fold('ydfPay','payOpen'); fold('ydfFams','famsOpen');
  document.querySelectorAll('[data-ydfp]').forEach(function(el){ el.oninput=function(){ F.pay[el.getAttribute('data-ydfp')]=el.value; }; });
  var q=document.getElementById('ydfQrFile'); if(q) q.onchange=function(){ if(!q.files || !q.files[0]) return; schShrink_(q.files[0], 900, function(b64){ if(!b64){ showMsg(t('That photo couldn’t be read.')); return; } F.qr=b64; render(); }); };
  on('ydfQrNo', function(){ F.qr=''; render(); });
  on('ydfPaySave', function(){ var P=F.pay, x={ name:P.name, acct:P.acct, link:P.link, note:P.note }; if(F.qr!==undefined) x.qr=F.qr; ydfCall_('ydcFamSet',[{ pay:x }], t('Saved ✓'), function(){ F.pay=null; F.qr=undefined; }); });
  each('[data-ydfpin]', function(id){ mk({ fam:id }, id); });
  each('[data-ydfun]', function(v){ var p=v.split('|'); if(!gpAsk_(ydf_('unlinkQ',{name:schName_(schStudent_(p[1]))}))) return; ydfCall_('ydcFamUnlink',[p[0], p[1]], t('Saved ✓')); });
}
