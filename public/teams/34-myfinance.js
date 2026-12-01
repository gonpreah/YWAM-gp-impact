/* My YWAM GP — teams.html: My finances (Dec 2026, Uriah: "make one of the main buttons on the home dashboard … a finance one,
   and put the support tracker in there … a place where they can pay the base for their staff fees, and also how much they owe,
   and they can see who gave them support each month … eventually … a personal budget … income, expense, support, who gave, who
   didn't … easy click here to pay the base, where it'll go to … ABA").
   One page, S.view='finance', five tabs (S.mfTab): Overview · Support (the support raising tracker, supportHtml_(true), as it was)
   · Who gave (each month, partner by partner) · Budget (a plan a month, and what really came in and went out) · Pay the base
   (what the finance office's last A/R Ageing report says is owed, how to pay — the base's ABA account, the link ABA gives, a
   KHQR — and "I've paid", which tells the office). One getMyFinance call per open (api.js "My finances"): the support answer
   (S.sup, so the Support tab is the old page) plus owed, pay, myReports and, for the finance office, office. Who gave and the
   budget are saved through saveMySupport with the rest of the support record, so a husband and wife who share the tracker
   share them too. Everything here is as private as the support list: only the person (and their husband or wife) sees it. */
S.mf=null; S.mfErr=''; S.mfTab='home'; S.mfMonth=''; S.mfBusy=false; S.mfLineEdit=null; S.mfPayForm=false; S.mfOfficeOpen=false;
var MF_TABS=[['home','🏠','Overview'],['support','🤝','Support'],['gave','📅','Who gave'],['budget','📊','Budget'],['base','🏦','Pay the base']];
var MF_BUCKETS=['Current','1 month','2 months','3 months','Over 3 months'];
var MF_STARTER=[['out','Food'],['out','Rent and housing'],['out','Transport'],['out','Phone and internet'],['out','Staff fees to the base'],['out','Giving and tithe'],['out','Health'],['out','Savings'],['in','Other income']];
function mfThisMonth_(){ return todayStr().slice(0,7); }
function mfMonth_(){ return S.mfMonth || mfThisMonth_(); }
function mfMonthAdd_(ym, n){ var y=Number(ym.slice(0,4)), m=Number(ym.slice(5,7))-1+n; y+=Math.floor(m/12); m=((m%12)+12)%12; return y+'-'+('0'+(m+1)).slice(-2); }
function mfMonthName_(ym){ return t(MONTH_SHORT[Number(ym.slice(5,7))-1]||'')+' '+ym.slice(0,4); }
function mfMoney_(n){ var v=Math.round((Number(n)||0)*100)/100, a=Math.abs(v); return (v<0?'−':'')+'$'+(a%1 ? a.toFixed(2) : fmt(a)); }
function mfOpen_(tab){ S.view='finance'; S.mfTab=tab||'home'; S.mf=null; S.mfErr=''; S.sup=null; S.supErr=''; S.supEdit=null; S.supGEdit=null; S.mfPayForm=false; render(); window.scrollTo(0,0); }
function mfLoad_(){
  if(S.mfLoading) return; S.mfLoading=true;
  run('getMyFinance',[S.auth.user,S.auth.pin],function(d){
    S.mfLoading=false;
    if(d && d.ok){ S.mf=d; S.sup=d; S.supSum=d.summary; } else S.mfErr=t('Could not load');
    if(S.view==='finance' || S.view==='support') render();
  }, function(){ S.mfLoading=false; S.mfErr=t('Could not load'); if(S.view==='finance' || S.view==='support') render(); });
}
/* every save answers with the whole page again (or the support answer, from saveMySupport) */
function mfTake_(d){ if(!d) return; if(d.owed!==undefined) S.mf=d; S.sup=d; S.supSum=d.summary; }
function mfRun_(fn, args, msg, after){
  S.mfBusy=true;
  run(fn, [S.auth.user, S.auth.pin].concat(args||[]), function(d){
    S.mfBusy=false;
    if(d && d.ok){ mfTake_(d); if(after) after(); render(); if(msg) showMsg(msg); }
    else { render(); showMsg(mfErr_(d && d.err)); }
  }, function(){ S.mfBusy=false; render(); showMsg(t('No connection — try again when you’re back online.')); });
}
function mfErr_(e){
  return e==='bad_amount' ? t('Type an amount more than 0.') : e==='bad_date' ? t('Pick a day in the last year, not in the future.') : e==='too_many' ? t('You have 10 payments waiting for the office already.') :
    e==='bad_account' ? t('An account number has only digits, spaces and dashes.') : e==='bad_link' ? t('The payment link must start with https://') :
    e==='bad_qr' ? t('That picture is too big — try a smaller one.') : t('Could not save');
}
/* the support record with a change, saved whole (as the Support tab does) */
function mfSupSave_(fn, msg){ var c=JSON.parse(JSON.stringify(S.sup.support)); fn(c); supSave_(c, msg); }
/* each partner: what they are expected to give a month (giving, monthly or yearly ÷ 12) */
function mfExpect_(p){ return p.status==='giving' ? supMonthly_(p) : 0; }
function mfMonthTotals_(sup, ym){
  var rc=(sup.received||{})[ym]||{}, got=0, exp=0, gave=0, notYet=0;
  sup.partners.forEach(function(p){ var e=mfExpect_(p), r=Number(rc[p.id])||0; got+=r; exp+=e; if(r>0) gave++; else if(e>0) notYet++; });
  return { got:got, exp:exp, gave:gave, notYet:notYet };
}
function mfBudgetTotals_(sup, ym){
  var B=sup.budget||{lines:[]}, act=(B.actual||{})[ym]||{}, rc=mfMonthTotals_(sup, ym);
  var T={ planIn:0, planOut:0, actIn:rc.got, actOut:0, support:rc.got, pledged:rc.exp };
  T.planIn+=rc.exp;   // support you expect is planned income
  B.lines.forEach(function(l){ if(l.kind==='in'){ T.planIn+=l.amount; T.actIn+=Number(act[l.id])||0; } else { T.planOut+=l.amount; T.actOut+=Number(act[l.id])||0; } });
  return T;
}

function financeHtml_(){
  if(S.view==='support'){ S.view='finance'; S.mfTab='support'; }   // the old address (a phone notification, a link)
  var h='<button class="linkbtn" id="mfBack" style="text-align:left;text-decoration:none;padding-left:0">← '+esc(t('My Home'))+'</button>'+
    '<h2>💰 '+esc(t('My finances'))+'</h2>'+
    '<div class="mfTabs" role="tablist">'+MF_TABS.map(function(x){
      return '<button class="mfTab'+(S.mfTab===x[0]?' on':'')+'" role="tab" aria-selected="'+(S.mfTab===x[0])+'" data-mftab="'+x[0]+'"><span aria-hidden="true">'+x[1]+'</span> '+esc(t(x[2]))+'</button>';
    }).join('')+'</div>';
  if(!S.mf){ mfLoad_(); return h+'<div class="card"><p class="sub" style="margin:0">'+esc(S.mfErr||t('Loading…'))+'</p>'+(S.mfErr ? '<button class="btn ghost" id="mfRetry">'+esc(t('Try again'))+'</button>' : '')+'</div>'; }
  var body = S.mfTab==='support' ? supportHtml_(true) : S.mfTab==='gave' ? mfGaveHtml_() : S.mfTab==='budget' ? mfBudgetHtml_() : S.mfTab==='base' ? mfBaseHtml_() : mfHomeHtml_();
  return h+'<div id="mfPage" data-mftab="'+esc(S.mfTab)+'">'+body+'</div>'+
    '<p class="hint">🔒 '+esc(S.sup.share && S.sup.share.state==='on' ? gpT('Only you and {name} see this page.',{name:S.sup.share.with.name}) : t('Only you see this page.'))+'</p>';
}

/* ---- Overview ---- */
function mfHomeHtml_(){
  var sup=S.sup.support, sm=S.sup.summary, ym=mfThisMonth_(), mt=mfMonthTotals_(sup, ym), bt=mfBudgetTotals_(sup, ym), O=S.mf.owed||{};
  var h='<div class="mfGrid">';
  /* what is owed to the base */
  h+='<button class="mfTile'+(O.total>0?' owe':'')+'" data-mfgo="base" id="mfOwedTile"><small>'+esc(t('Owed to the base'))+'</small><b>'+esc(O.report ? mfMoney_(O.total) : '—')+'</b>'+
    '<span>'+esc(!O.report ? t('The finance office hasn’t put balances in yet.') : O.total>0 ? (S.mf.pay ? t('Tap to pay the base') : gpT('As of {date}',{date:O.asOf||''})) : t('Nothing owed ✓'))+'</span></button>';
  /* this month's support */
  h+='<button class="mfTile" data-mfgo="gave" id="mfGaveTile"><small>'+esc(gpT('Support in {month}',{month:mfMonthName_(ym)}))+'</small><b>'+esc(mfMoney_(mt.got))+'</b>'+
    '<span>'+esc(mt.exp ? gpT('of {money} expected · {a} gave, {b} not yet',{money:mfMoney_(mt.exp), a:mt.gave, b:mt.notYet}) : t('Mark who gave this month'))+'</span></button>';
  /* the budget */
  var left=bt.actIn-bt.actOut;
  h+='<button class="mfTile" data-mfgo="budget" id="mfBudTile"><small>'+esc(t('This month so far'))+'</small><b class="'+(left<0?'finBad':'')+'">'+esc(mfMoney_(left))+'</b>'+
    '<span>'+esc((sup.budget && sup.budget.lines.length) ? gpT('{a} in · {b} out · plan {c} out',{a:mfMoney_(bt.actIn), b:mfMoney_(bt.actOut), c:mfMoney_(bt.planOut)}) : t('Make a simple budget'))+'</span></button>';
  /* support raising */
  h+='<button class="mfTile" data-mfgo="support" id="mfSupTile"><small>'+esc(t('Support raising'))+'</small><b>'+esc(gpT('${n} a month',{n:fmt(sm.pledged)}))+'</b>'+
    '<span>'+esc((sm.goal ? gpT('{pct}% of your goal',{pct:sm.pct})+' · ' : '')+gpT('{n} giving',{n:sm.giving})+(sm.followUp ? ' · '+gpT('{n} to thank or follow up',{n:sm.followUp}) : ''))+'</span></button>';
  h+='</div>';
  if(O.total>0 && S.mf.pay) h+='<button class="btn" id="mfPayNow">🏦 '+esc(gpT('Pay the base {money}',{money:mfMoney_(O.total)}))+'</button>';
  /* the last six months of support at a glance */
  h+=mfMonthsStripHtml_(sup);
  return h;
}
function mfMonthsStripHtml_(sup){
  var cur=mfThisMonth_(), months=[]; for(var i=5;i>=0;i--) months.push(mfMonthAdd_(cur, -i));
  var vals=months.map(function(m){ return mfMonthTotals_(sup, m); });
  var max=Math.max.apply(null, vals.map(function(v){ return Math.max(v.got, v.exp); }).concat([1]));
  return '<div class="card mfStrip" id="mfStrip"><div class="goalCardTitle" style="margin-bottom:6px">'+esc(t('Support, month by month'))+'</div><div class="mfBars">'+
    months.map(function(m, i){ var v=vals[i], hGot=Math.round(v.got/max*100), hExp=Math.round(v.exp/max*100);
      return '<button class="mfBar'+(m===mfMonth_()?' on':'')+'" data-mfbar="'+m+'" aria-label="'+esc(mfMonthName_(m)+': '+mfMoney_(v.got))+'">'+
        '<span class="mfBarBox"><span class="mfBarExp" style="height:'+hExp+'%"></span><span class="mfBarGot" style="height:'+hGot+'%"></span></span>'+
        '<small>'+esc(t(MONTH_SHORT[Number(m.slice(5,7))-1]))+'</small><b>'+esc(v.got ? '$'+fmt(Math.round(v.got)) : '–')+'</b></button>';
    }).join('')+'</div><p class="hint" style="margin:6px 0 0">'+esc(t('The light bar is what your giving partners pledge; the dark bar is what came in.'))+'</p></div>';
}
function mfMonthPickHtml_(){
  var ym=mfMonth_(), cur=mfThisMonth_();
  return '<div class="mfMonthPick"><button class="kfWkBtn" id="mfPrevM" aria-label="'+esc(t('Last month'))+'">‹</button><b id="mfMonthName">'+esc(mfMonthName_(ym))+'</b>'+
    '<button class="kfWkBtn" id="mfNextM" aria-label="'+esc(t('Next month'))+'"'+(ym>=cur?' disabled':'')+'>›</button>'+
    (ym!==cur ? '<button class="linkbtn inline" id="mfThisM">'+esc(t('This month'))+'</button>' : '')+'</div>';
}

/* ---- Who gave ---- */
function mfGaveHtml_(){
  var sup=S.sup.support, ym=mfMonth_(), rc=(sup.received||{})[ym]||{}, mt=mfMonthTotals_(sup, ym);
  var h=mfMonthPickHtml_();
  h+='<div class="card"><div class="mfBig"><b id="mfGot">'+esc(mfMoney_(mt.got))+'</b> <span>'+esc(mt.exp ? gpT('of {money} expected',{money:mfMoney_(mt.exp)}) : t('came in'))+'</span></div>'+
    '<div class="supStats"><span><b>'+mt.gave+'</b> '+esc(t('gave'))+'</span><span'+(mt.notYet?' class="supDue"':'')+'><b>'+mt.notYet+'</b> '+esc(t('not yet'))+'</span></div></div>';
  var list=sup.partners.filter(function(p){ return p.status==='giving' || Number(rc[p.id])>0; });
  if(!list.length) return h+'<div class="card"><p class="sub" style="margin:0">'+esc(t('Your giving partners show here. Add them on the Support tab and mark them “Giving”.'))+'</p><button class="btn" data-mfgo="support">🤝 '+esc(t('Go to Support'))+'</button></div>';
  list.sort(function(a,b){ var ga=Number(rc[a.id])>0?1:0, gb=Number(rc[b.id])>0?1:0; return (ga-gb) || String(a.name).localeCompare(String(b.name)); });   // not yet first
  h+='<p class="hint">'+esc(t('Type what each partner gave this month, or tap ✓ for the amount they pledged.'))+'</p><div class="card" id="mfGaveList">';
  h+=list.map(function(p){
    var e=mfExpect_(p), r=Number(rc[p.id])||0;
    return '<div class="mfGRow'+(r>0?' gave':'')+'" data-mfgrow="'+esc(p.id)+'"><span class="supName">'+esc(p.name)+'<small>'+esc(e ? gpT('pledged {money}',{money:mfMoney_(e)}) : (p.channel||''))+(p.channel && e ? ' · '+esc(p.channel) : '')+'</small></span>'+
      (e && !r ? '<button class="mfTick" data-mfgave="'+esc(p.id)+'" aria-label="'+esc(gpT('{name} gave {money}',{name:p.name, money:mfMoney_(e)}))+'">✓ '+esc(mfMoney_(e))+'</button>' : '')+
      '<input class="mfAmt" type="number" inputmode="decimal" min="0" step="0.01" data-mfrcv="'+esc(p.id)+'" value="'+(r||'')+'" placeholder="0" aria-label="'+esc(gpT('What {name} gave',{name:p.name}))+'"></div>';
  }).join('')+'</div>';
  return h+'<p class="hint">'+esc(t('Someone not on your list gave? Add them on the Support tab first.'))+'</p>';
}

/* ---- Budget ---- */
function mfBudgetHtml_(){
  var sup=S.sup.support, B=sup.budget||{ lines:[], actual:{} }, ym=mfMonth_(), act=(B.actual||{})[ym]||{}, T=mfBudgetTotals_(sup, ym);
  var h=mfMonthPickHtml_();
  var left=T.actIn-T.actOut;
  h+='<div class="card mfBudTop"><div class="supMoneyRow"><span><small>'+esc(t('Came in'))+'</small><b>'+esc(mfMoney_(T.actIn))+'</b></span>'+
    '<span><small>'+esc(t('Went out'))+'</small><b>'+esc(mfMoney_(T.actOut))+'</b></span>'+
    '<span><small>'+esc(t('Left'))+'</small><b id="mfLeft" class="'+(left<0?'finBad':'')+'">'+esc(mfMoney_(left))+'</b></span></div>'+
    '<p class="hint" style="margin:4px 0 0">'+esc(gpT('Your plan: {a} in, {b} out a month.',{a:mfMoney_(T.planIn), b:mfMoney_(T.planOut)}))+(T.planIn-T.planOut<0 ? ' <b class="finBad">'+esc(t('You plan to spend more than comes in.'))+'</b>' : '')+'</p></div>';
  var row=function(l){
    var a=Number(act[l.id])||0, over=l.kind==='out' && l.amount>0 && a>l.amount;
    if(S.mfLineEdit===l.id) return mfLineFormHtml_(l);
    return '<div class="mfBRow" data-mfbrow="'+esc(l.id)+'"><button class="mfBName" data-mfline="'+esc(l.id)+'">'+esc(l.name)+'<small>'+esc(gpT('plan {money}',{money:mfMoney_(l.amount)}))+'</small></button>'+
      '<input class="mfAmt'+(over?' over':'')+'" type="number" inputmode="decimal" min="0" step="0.01" data-mfact="'+esc(l.id)+'" value="'+(a||'')+'" placeholder="0" aria-label="'+esc(gpT('{name} this month',{name:l.name}))+'"></div>';
  };
  var ins=B.lines.filter(function(l){ return l.kind==='in'; }), outs=B.lines.filter(function(l){ return l.kind!=='in'; });
  h+='<div class="mfBHead"><b>⬇️ '+esc(t('Coming in'))+'</b><span>'+esc(t('Plan'))+' / '+esc(t('This month'))+'</span></div><div class="card" id="mfIn">'+
    '<div class="mfBRow auto"><span class="mfBName">'+esc(t('Support from your partners'))+'<small>'+esc(gpT('pledged {money}',{money:mfMoney_(T.pledged)}))+'</small></span><button class="mfAuto" data-mfgo="gave">'+esc(mfMoney_(T.support))+' ›</button></div>'+
    ins.map(row).join('')+(S.mfLineEdit==='new:in' ? mfLineFormHtml_({ id:'', kind:'in', name:'', amount:'' }) : '')+
    '<button class="linkbtn inline" data-mfaddline="in">＋ '+esc(t('Add income'))+'</button></div>';
  var O=S.mf.owed||{};
  h+='<div class="mfBHead"><b>⬆️ '+esc(t('Going out'))+'</b><span>'+esc(t('Plan'))+' / '+esc(t('This month'))+'</span></div><div class="card" id="mfOut">'+
    outs.map(row).join('')+(S.mfLineEdit==='new:out' ? mfLineFormHtml_({ id:'', kind:'out', name:'', amount:'' }) : '')+
    '<button class="linkbtn inline" data-mfaddline="out">＋ '+esc(t('Add spending'))+'</button>'+
    (O.total>0 ? '<p class="hint" style="margin:6px 0 0">'+esc(gpT('You owe the base {money} — put it in your plan.',{money:mfMoney_(O.total)}))+'</p>' : '')+'</div>';
  if(!B.lines.length) h+='<button class="btn ghost" id="mfStarter">✨ '+esc(t('Start with the usual lines'))+'</button>';
  return h+'<p class="hint">'+esc(t('Tap a line’s name to change its plan or take it off. Type what really came in or went out each month.'))+'</p>';
}
function mfLineFormHtml_(l){
  return '<div class="mfLineForm" id="mfLineForm"><input type="text" id="mfLineName" maxlength="60" value="'+esc(l.name)+'" placeholder="'+esc(l.kind==='in' ? t('e.g. Part-time work') : t('e.g. Food'))+'">'+
    '<input type="number" id="mfLineAmt" inputmode="decimal" min="0" step="0.01" value="'+(l.amount||'')+'" placeholder="'+esc(t('Plan a month (US$)'))+'">'+
    '<div class="btnRow"><button class="btn" id="mfLineSave" data-kind="'+l.kind+'" data-id="'+esc(l.id)+'"'+(S.supBusy?' disabled':'')+'>'+esc(t('Save'))+'</button>'+
    '<button class="btn ghost" id="mfLineCancel">'+esc(t('Cancel'))+'</button>'+(l.id ? '<button class="supRemove" id="mfLineDel" data-id="'+esc(l.id)+'">🗑 '+esc(t('Take it off'))+'</button>' : '')+'</div></div>';
}

/* ---- Pay the base ---- */
function mfBaseHtml_(){
  var O=S.mf.owed||{}, P=S.mf.pay, h='';
  h+='<div class="card mfOwe'+(O.total>0?' owe':'')+'" id="mfOwe"><small>'+esc(t('Owed to the base'))+'</small><div class="mfBig"><b id="mfOweTotal">'+esc(O.report ? mfMoney_(O.total) : '—')+'</b></div>';
  if(!O.report) h+='<p class="hint" style="margin:0">'+esc(t('The finance office hasn’t put balances in yet.'))+'</p>';
  else {
    h+='<p class="hint" style="margin:0">'+esc(O.asOf ? gpT('From the finance office’s report as of {date}.',{date:O.asOf}) : t('From the finance office’s last report.'))+' '+esc(t('A payment shows here once the office records it.'))+'</p>';
    (O.people||[]).forEach(function(p){
      if(!(p.tot>0)) return;
      h+='<div class="mfOwePerson">'+((O.people.length>1) ? '<b>'+esc(p.name)+'</b> · '+esc(mfMoney_(p.tot)) : '')+'<div class="mfBuckets">'+
        p.b.map(function(v, i){ return v ? '<span class="'+(i>=2?'old':'')+'"><small>'+esc(t(MF_BUCKETS[i]))+'</small>'+esc(mfMoney_(v))+'</span>' : ''; }).join('')+'</div></div>';
    });
    if(!(O.total>0)) h+='<p style="margin:6px 0 0"><b>'+esc(t('Nothing owed ✓'))+'</b> <span class="hint">'+esc(t('If that looks wrong, ask the finance office.'))+'</span></p>';
  }
  h+='</div>';
  /* how to pay */
  if(!P) h+='<div class="card"><p class="sub" style="margin:0">'+esc(t('The finance office hasn’t added how to pay yet. Ask them, or pay at the office.'))+'</p></div>';
  else {
    h+='<div class="card mfPay" id="mfPay"><div class="goalCardTitle" style="margin-bottom:6px">🏦 '+esc(t('Pay the base'))+'</div>';
    if(P.link) h+='<a class="btn mfAbaBtn" id="mfAbaLink" href="'+esc(P.link)+'" target="_blank" rel="noopener">'+esc(t('Pay with ABA'))+' ↗</a>';
    if(P.acct) h+='<div class="mfAcct"><span><small>'+esc(t('ABA account'))+'</small><b id="mfAcct">'+esc(P.acct)+'</b>'+(P.name ? '<small>'+esc(P.name)+'</small>' : '')+'</span>'+
      '<button class="btn ghost" data-mfcopy="'+esc(P.acct)+'">'+esc(t('Copy'))+'</button></div>';
    if(P.qr) h+='<div class="mfQr"><img src="'+esc(P.qr)+'" alt="'+esc(t('The base’s KHQR code'))+'" id="mfQrImg"><a class="linkbtn inline" href="'+esc(P.qr)+'" download="ywam-gp-khqr.png">⬇ '+esc(t('Save the QR picture'))+'</a>'+
      '<p class="hint" style="margin:4px 0 0">'+esc(t('In ABA Mobile: Scan → the picture icon → choose the saved QR.'))+'</p></div>';
    if(P.note) h+='<p class="mfNote">'+esc(P.note)+'</p>';
    h+='</div>';
  }
  /* I've paid */
  if(S.mfPayForm){
    h+='<div class="card" id="mfPaidForm"><div class="goalCardTitle" style="margin-bottom:6px">✅ '+esc(t('Tell the office you paid'))+'</div>'+
      '<label class="f" for="mfPaidAmt">'+esc(t('How much (US$)'))+'</label><input type="number" id="mfPaidAmt" inputmode="decimal" min="0" step="0.01" value="'+(O.total>0?O.total:'')+'">'+
      '<label class="f" for="mfPaidDate">'+esc(t('The day you paid'))+'</label><input type="date" id="mfPaidDate" value="'+todayStr()+'" max="'+todayStr()+'">'+
      '<label class="f" for="mfPaidHow">'+esc(t('How'))+'</label><select id="mfPaidHow"><option value="aba">ABA</option><option value="cash">'+esc(t('Cash at the office'))+'</option><option value="other">'+esc(t('Another way'))+'</option></select>'+
      '<label class="f" for="mfPaidRef">'+esc(t('Reference or note (optional)'))+'</label><input type="text" id="mfPaidRef" maxlength="80" placeholder="'+esc(t('e.g. the ABA transaction number'))+'">'+
      '<div class="btnRow"><button class="btn" id="mfPaidSend"'+(S.mfBusy?' disabled':'')+'>'+esc(t('Send to the office'))+'</button><button class="btn ghost" id="mfPaidCancel">'+esc(t('Cancel'))+'</button></div></div>';
  } else h+='<button class="btn ghost" id="mfPaidOpen">✅ '+esc(t('I’ve paid — tell the office'))+'</button>';
  var mine=S.mf.myReports||[];
  if(mine.length) h+='<div class="mfBHead"><b>'+esc(t('Payments you told the office about'))+'</b></div><div class="card" id="mfMine">'+mine.map(function(r){
    return '<div class="mfRep"><span>'+esc(mfMoney_(r.amount))+' · '+esc(teamDate_(r.date))+' · '+esc(r.how==='cash' ? t('Cash at the office') : r.how==='other' ? t('Another way') : 'ABA')+(r.ref ? '<small>'+esc(r.ref)+'</small>' : '')+'</span>'+
      '<span class="mfRepR">'+(r.done ? '<span class="mfOk">✓ '+esc(gpT('Recorded by {name}',{name:r.done.byName||''}))+'</span>' : '<span class="mfWait">'+esc(t('Waiting for the office'))+'</span><button class="kfDel" data-mfrepdel="'+esc(r.id)+'">'+esc(t('Take back'))+'</button>')+'</span></div>';
  }).join('')+'</div>';
  if(S.mf.office) h+=mfOfficeHtml_();
  return h;
}
/* the finance office: how staff pay, and the payments they told us about */
function mfOfficeHtml_(){
  var F=S.mf.office, st=F.settings||{}, reps=F.reports||[], open=reps.filter(function(r){ return !r.done; });
  var h='<div class="mfOffice" id="mfOffice"><div class="mentorLabel">🧾 '+esc(t('For the finance office'))+'</div>';
  h+='<div class="mfBHead"><b>'+esc(t('Payments staff told us about'))+(open.length ? ' · '+open.length : '')+'</b></div>';
  h+= reps.length ? '<div class="card" id="mfOfficeReps">'+reps.map(function(r){
    return '<div class="mfRep'+(r.done?' done':'')+'"><span><b>'+esc(r.name)+'</b> · '+esc(mfMoney_(r.amount))+'<small>'+esc(teamDate_(r.date))+' · '+esc(r.how==='cash' ? t('Cash at the office') : r.how==='other' ? t('Another way') : 'ABA')+(r.ref ? ' · '+esc(r.ref) : '')+'</small></span>'+
      '<button class="btn '+(r.done?'ghost':'')+'" data-mfmark="'+esc(r.id)+'" data-done="'+(r.done?'0':'1')+'">'+esc(r.done ? t('Recorded ✓') : t('Mark recorded'))+'</button></div>';
  }).join('')+'</div>' : '<div class="card"><p class="sub" style="margin:0">'+esc(t('Nothing yet.'))+'</p></div>';
  if(!S.mfOfficeOpen) return h+'<button class="btn ghost" id="mfOfficeOpen">⚙️ '+esc(st.acct||st.link||st.qr ? t('Change how staff pay') : t('Set up how staff pay the base'))+'</button></div>';
  h+='<div class="card" id="mfPayForm"><div class="goalCardTitle" style="margin-bottom:6px">⚙️ '+esc(t('How staff pay the base'))+'</div>'+
    '<label class="f" for="mfSetName">'+esc(t('Account name'))+'</label><input type="text" id="mfSetName" maxlength="80" value="'+esc(st.name||'')+'">'+
    '<label class="f" for="mfSetAcct">'+esc(t('ABA account number'))+'</label><input type="text" id="mfSetAcct" inputmode="numeric" maxlength="40" value="'+esc(st.acct||'')+'">'+
    '<label class="f" for="mfSetLink">'+esc(t('ABA payment link (optional)'))+'</label><input type="url" id="mfSetLink" maxlength="400" value="'+esc(st.link||'')+'" placeholder="https://pay.ababank.com/…">'+
    '<p class="hint" style="margin:2px 0 8px">'+esc(t('In ABA Mobile, a payment link (or “Pay me” link) opens the app straight to the base’s account.'))+'</p>'+
    '<label class="f">'+esc(t('KHQR picture (optional)'))+'</label>'+(st.qr ? '<img class="mfQrSmall" src="'+esc(st.qr)+'" alt="">' : '')+
    '<input type="file" id="mfSetQr" accept="image/*">'+(st.qr ? '<button class="linkbtn inline" id="mfSetQrDel">'+esc(t('Take the picture off'))+'</button>' : '')+
    '<label class="f" for="mfSetNote">'+esc(t('A note for staff (optional)'))+'</label><textarea id="mfSetNote" maxlength="400" rows="2" placeholder="'+esc(t('e.g. Put your name in the remark.'))+'">'+esc(st.note||'')+'</textarea>'+
    '<div class="btnRow"><button class="btn" id="mfSetSave"'+(S.mfBusy?' disabled':'')+'>'+esc(t('Save'))+'</button><button class="btn ghost" id="mfOfficeClose">'+esc(t('Cancel'))+'</button></div>'+
    (st.at ? '<p class="hint" style="margin:6px 0 0">'+esc(gpT('Last changed by {name}',{name:st.byName||''}))+'</p>' : '')+'</div></div>';
  return h;
}
/* a KHQR picture made small enough to keep, sharp enough to scan */
function mfQrRead_(file, done){
  var rd=new FileReader();
  rd.onload=function(){
    var img=new Image();
    img.onload=function(){
      var k=Math.min(1, 700/Math.max(img.width, img.height)), c=document.createElement('canvas');
      c.width=Math.round(img.width*k); c.height=Math.round(img.height*k);
      var x=c.getContext('2d'); x.fillStyle='#fff'; x.fillRect(0,0,c.width,c.height); x.drawImage(img, 0, 0, c.width, c.height);
      var out=c.toDataURL('image/png'); if(out.length>390000) out=c.toDataURL('image/jpeg', 0.9);
      done(out);
    };
    img.onerror=function(){ showMsg(t('Couldn’t read that file.')); };
    img.src=rd.result;
  };
  rd.readAsDataURL(file);
}

function bindMyFinance_(){
  if(S.view!=='finance') return;
  var on=function(id, fn){ var el=document.getElementById(id); if(el) el.onclick=fn; };
  var val=function(id){ var el=document.getElementById(id); return el ? el.value : ''; };
  on('mfBack', function(){ S.view='week'; render(); window.scrollTo(0,0); });
  on('mfRetry', function(){ S.mfErr=''; render(); });
  document.querySelectorAll('[data-mftab]').forEach(function(b){ if(b.id==='mfPage') return; b.onclick=function(){ gpTap(); S.mfTab=b.getAttribute('data-mftab'); S.mfLineEdit=null; S.supEdit=null; S.supGEdit=null; render(); window.scrollTo(0,0); }; });
  document.querySelectorAll('[data-mfgo]').forEach(function(b){ b.onclick=function(){ gpTap(); S.mfTab=b.getAttribute('data-mfgo'); render(); window.scrollTo(0,0); }; });
  document.querySelectorAll('[data-mfbar]').forEach(function(b){ b.onclick=function(){ S.mfMonth=b.getAttribute('data-mfbar'); S.mfTab='gave'; render(); window.scrollTo(0,0); }; });
  on('mfPayNow', function(){ S.mfTab='base'; render(); window.scrollTo(0,0); });
  on('mfPrevM', function(){ S.mfMonth=mfMonthAdd_(mfMonth_(), -1); S.mfLineEdit=null; render(); });
  on('mfNextM', function(){ var n=mfMonthAdd_(mfMonth_(), 1); if(n<=mfThisMonth_()){ S.mfMonth=n; S.mfLineEdit=null; render(); } });
  on('mfThisM', function(){ S.mfMonth=''; render(); });
  if(!S.mf || !S.sup) return;
  var ym=mfMonth_();
  /* who gave */
  var setRcv=function(pid, amt){ mfSupSave_(function(c){ c.received=c.received||{}; var m=c.received[ym]=c.received[ym]||{}; if(amt>0) m[pid]=amt; else delete m[pid]; }, t('Saved')); };
  document.querySelectorAll('[data-mfgave]').forEach(function(b){ b.onclick=function(){
    var p=S.sup.support.partners.filter(function(x){ return x.id===b.getAttribute('data-mfgave'); })[0]; if(!p) return;
    gpTap(); setRcv(p.id, Math.round(mfExpect_(p)*100)/100); }; });
  document.querySelectorAll('[data-mfrcv]').forEach(function(inp){ inp.onchange=function(){ setRcv(inp.getAttribute('data-mfrcv'), Math.max(0, Math.round((Number(inp.value)||0)*100)/100)); }; });
  /* budget */
  document.querySelectorAll('[data-mfact]').forEach(function(inp){ inp.onchange=function(){
    var id=inp.getAttribute('data-mfact'), v=Math.max(0, Math.round((Number(inp.value)||0)*100)/100);
    mfSupSave_(function(c){ c.budget=c.budget||{ lines:[], actual:{} }; c.budget.actual=c.budget.actual||{}; var m=c.budget.actual[ym]=c.budget.actual[ym]||{}; if(v>0) m[id]=v; else delete m[id]; }, t('Saved'));
  }; });
  document.querySelectorAll('[data-mfline]').forEach(function(b){ b.onclick=function(){ S.mfLineEdit=b.getAttribute('data-mfline'); render(); var n=document.getElementById('mfLineName'); if(n) n.focus(); }; });
  document.querySelectorAll('[data-mfaddline]').forEach(function(b){ b.onclick=function(){ S.mfLineEdit='new:'+b.getAttribute('data-mfaddline'); render(); var n=document.getElementById('mfLineName'); if(n) n.focus(); }; });
  on('mfLineCancel', function(){ S.mfLineEdit=null; render(); });
  on('mfLineSave', function(){
    var b=document.getElementById('mfLineSave'), name=val('mfLineName').trim(), amt=Math.max(0, Number(val('mfLineAmt'))||0);
    if(!name){ showMsg(t('Give it a name.')); return; }
    var id=b.getAttribute('data-id'), kind=b.getAttribute('data-kind');
    S.mfLineEdit=null;
    mfSupSave_(function(c){ c.budget=c.budget||{ lines:[], actual:{} };
      if(id) c.budget.lines=c.budget.lines.map(function(l){ return l.id===id ? { id:id, kind:l.kind, name:name, amount:amt } : l; });
      else c.budget.lines.push({ id:'', kind:kind, name:name, amount:amt }); }, t('Saved'));
  });
  on('mfLineDel', function(){
    var id=document.getElementById('mfLineDel').getAttribute('data-id');
    if(!gpAsk_(t('Take this line off your budget?'))) return;
    S.mfLineEdit=null;
    mfSupSave_(function(c){ c.budget.lines=c.budget.lines.filter(function(l){ return l.id!==id; }); }, t('Removed'));
  });
  on('mfStarter', function(){ mfSupSave_(function(c){ c.budget=c.budget||{ lines:[], actual:{} }; MF_STARTER.forEach(function(x){ c.budget.lines.push({ id:'', kind:x[0], name:t(x[1]), amount:0 }); }); }, t('Saved')); });
  /* pay the base */
  document.querySelectorAll('[data-mfcopy]').forEach(function(b){ b.onclick=function(){ gpCopyText_(b.getAttribute('data-mfcopy')); }; });
  on('mfPaidOpen', function(){ S.mfPayForm=true; render(); var a=document.getElementById('mfPaidAmt'); if(a) a.focus(); });
  on('mfPaidCancel', function(){ S.mfPayForm=false; render(); });
  on('mfPaidSend', function(){
    var amt=Number(val('mfPaidAmt'));
    if(!(amt>0)){ showMsg(t('Type an amount more than 0.')); return; }
    mfRun_('basePayReport', [{ amount:amt, date:val('mfPaidDate'), how:val('mfPaidHow'), ref:val('mfPaidRef') }], t('Sent — the office will record it.'), function(){ S.mfPayForm=false; });
  });
  document.querySelectorAll('[data-mfrepdel]').forEach(function(b){ b.onclick=function(){ if(!gpAsk_(t('Take this back?'))) return; mfRun_('basePayDelete', [b.getAttribute('data-mfrepdel')], t('Removed')); }; });
  /* the office */
  document.querySelectorAll('[data-mfmark]').forEach(function(b){ b.onclick=function(){ mfRun_('basePayMark', [b.getAttribute('data-mfmark'), b.getAttribute('data-done')==='1'], t('Saved')); }; });
  on('mfOfficeOpen', function(){ S.mfOfficeOpen=true; S.mfQr=undefined; render(); });
  on('mfOfficeClose', function(){ S.mfOfficeOpen=false; S.mfQr=undefined; render(); });
  var qf=document.getElementById('mfSetQr'); if(qf) qf.onchange=function(){ if(qf.files && qf.files[0]) mfQrRead_(qf.files[0], function(d){ S.mfQr=d; showMsg(t('Picture ready — tap Save.')); }); };
  on('mfSetQrDel', function(){ S.mfQr=''; var im=document.querySelector('.mfQrSmall'); if(im) im.remove(); });
  on('mfSetSave', function(){
    var st=(S.mf.office && S.mf.office.settings) || {};
    mfRun_('basePaySave', [{ name:val('mfSetName'), acct:val('mfSetAcct'), link:val('mfSetLink'), note:val('mfSetNote'), qr:S.mfQr!==undefined ? S.mfQr : (st.qr||'') }], t('Saved'),
      function(){ S.mfOfficeOpen=false; S.mfQr=undefined; });
  });
}
