/* ==================== YDC Finance (Youth Education › YDC, the English classes) — Dec 2026 ====================
   Uriah: "a finance page for our YDC … how many students total, and how much they paid, but we don't need to track their
   names … expenses, similar to DTS … YDC ABA … send it to the base … expenses are currently paid for by base money … a
   hybrid between the DTS system with the advances … a lot more simple … no budget … rent to the base … 2 classrooms 5 days
   a week … a monthly view or a quarter view". Built from the demo he approved (income starts from the term's students;
   a payment covers this month, two months or the whole quarter; transfers to the base — storing funds, and the rent once a
   quarter; YDC's funds = YDC ABA + YDC Cash + Base ABA/Cash; expenses Books · Supplies · Snacks · Transport / delivery ·
   Printing · Other).
   A tab of its own on YDC's My Ministry ('yfin'), Month | Quarter (calendar quarters = YDC's terms), five parts:
     📊 Overview — came in less spent, the students (total / paid / not paid), advance money out, receipts missing, YDC's
        funds, month by month in a quarter, where it went;
     💵 Income — the term's number of students, and fees collected (how many students, for how many months, how much, where
        it went) — never a name;
     🧾 Expenses — paid by the base for now, each with a receipt tick, and the spends of settled advances;
     🤝 Advances — the finance tool's on fund YDC (cash or ABA), YDC logs what it spends from each;
     ➡️ Transfers — YDC's funds, this term's rent (classrooms × a month × 3) and the transfers to the base.
   One getYdcFin when the tab opens (the whole book — it is small); every change is one ydcFinSave answering with all of it.
   Reuses Kitchen Finance's look (kf* classes and helpers). Server: "YDC Finance" in api.js. */
S.yf = { data:null, loading:false, err:'', busy:false, view:'month', m:'', sub:'over', open:{}, cat:{ exp:'books', sp:'books' }, inc:{ months:1, into:'aba' }, sk:'store', sf:'aba' };
var YF_CAT_NAMES = { books:'📚 Books', supplies:'✏️ Supplies', snacks:'☕ Snacks', transport:'🚐 Transport / delivery', print:'🖨️ Printing', other:'📦 Other' };
var YF_CATS_C = ['books','supplies','snacks','transport','print','other'];
var YF_SUBS = [['over','📊','Overview'],['inc','💵','Income'],['exp','🧾','Expenses'],['adv','🤝','Advances'],['xfer','➡️','Transfers']];
var YF_FROM = { aba:'🏦 YDC ABA', cash:'💵 YDC Cash', base:'🏠 Base ABA/Cash' };
function isYdcMin_(dept, min){ return dept==='Youth Education' && min==='YDC'; }
function ydcCanClient_(){ return canLogForClient_('Youth Education','YDC') || !!(S.me && (S.me.isAdmin || S.me.dept==='Campus Leadership')) || (typeof finCanEditClient_==='function' && finCanEditClient_()); }
function yfUsd_(n){ n=Math.round((Number(n)||0)*100)/100; return (n<0?'−':'')+kfUsd_(Math.abs(n)); }
function yfCat_(c){ return t(YF_CAT_NAMES[c] || YF_CAT_NAMES.other); }
function yfQOf_(m){ return m.slice(0,4)+'-Q'+(Math.floor((Number(m.slice(5,7))-1)/3)+1); }
function yfQMonths_(q){ var y=q.slice(0,4), n=Number(q.slice(6)); return [0,1,2].map(function(i){ var mm=(n-1)*3+i+1; return y+'-'+(mm<10?'0':'')+mm; }); }
function yfQLabel_(q){ return q.slice(5)+' '+q.slice(0,4); }
function yfQName_(q){ var ms=yfQMonths_(q); return yfQLabel_(q)+' · '+t(KF_MON3[Number(ms[0].slice(5,7))-1])+' – '+t(KF_MON3[Number(ms[2].slice(5,7))-1]); }
function yfMon3_(m){ return t(KF_MON3[Number(m.slice(5,7))-1]); }
function yfMonths_(){ var D=S.yf.data, m=S.yf.m||D.thisMonth; return S.yf.view==='quarter' ? yfQMonths_(yfQOf_(m)) : [m]; }
function yfMonthOf_(x){ return String(x.date||'').slice(0,7); }
function yfStudents_(D, q){ return Number((D.students||{})[q])||0; }
/* an entry covers its first month and the ones after it, as many as it paid for */
function yfCovers_(x, m){ var a=Number(x.m.slice(0,4))*12+Number(x.m.slice(5,7)), b=Number(m.slice(0,4))*12+Number(m.slice(5,7)); return b>=a && b<a+(Number(x.months)||1); }
function yfPaid_(D, m){ var n=(D.income||[]).filter(function(x){ return yfCovers_(x, m); }).reduce(function(s,x){ return s+(Number(x.n)||0); },0), tot=yfStudents_(D, yfQOf_(m)); return tot ? Math.min(tot, n) : n; }
function yfInc_(D, ms){ return (D.income||[]).filter(function(x){ return ms.indexOf(x.m)>-1; }); }
function yfOther_(D, ms){ return (D.other||[]).filter(function(x){ return ms.indexOf(String(x.date||'').slice(0,7))>-1; }); }
function yfExp_(D, ms){ return (D.exp||[]).concat(D.fromAdv||[]).filter(function(x){ return ms.indexOf(yfMonthOf_(x))>-1; }); }
function yfBal_(D){
  var I=(D.income||[]).concat(D.other||[]), X=D.sent||[], sum=function(l){ return kfSum_(l); };
  var aba=sum(I.filter(function(x){ return x.into==='aba'; }))-sum(X.filter(function(x){ return x.from==='aba'; }));
  var cash=sum(I.filter(function(x){ return x.into==='cash'; }))-sum(X.filter(function(x){ return x.from==='cash'; }));
  var base=sum(I.filter(function(x){ return x.into==='base'; }))+sum(X.filter(function(x){ return x.kind==='store'; }))-sum(X.filter(function(x){ return x.kind==='rent' && x.from==='base'; }));
  var r=function(n){ return Math.round(n*100)/100; };
  return { aba:r(aba), cash:r(cash), base:r(base), total:r(aba+cash+base) };
}
function yfRentQ_(D){ return Math.round((D.rent.per||0)*(D.rent.rooms||0)*3*100)/100; }
function yfLoad_(){
  if(S.yf.loading || S.yf.err) return;
  S.yf.loading=true;
  run('getYdcFin',[S.auth.user,S.auth.pin],function(d){
    S.yf.loading=false;
    if(d && d.ok){ S.yf.data=d; S.yf.campus=S.me.campus; if(!S.yf.m) S.yf.m=d.thisMonth; } else S.yf.err=(d && d.err) || 'load';
    render();
  }, function(e){ S.yf.loading=false; S.yf.err=(e && e.message) || 'load'; render(); });
}
function yfHave_(){ if(S.yf.data && S.yf.campus===S.me.campus) return true; yfLoad_(); return false; }
function yfSave_(op, x, done){
  if(S.yf.busy) return;
  S.yf.busy=true;
  run('ydcFinSave',[S.auth.user,S.auth.pin,op,x||{}],function(d){
    S.yf.busy=false;
    if(d && d.ok){ S.yf.data=d; if(done) done(); render(); }
    else showMsg(d && d.err==='settled' ? t('This advance has already been settled.') : d && d.err==='bad_amount' ? t('Type an amount above zero.') : t('Could not save — try again.'));
  }, function(){ S.yf.busy=false; showMsg(t('Could not save — try again.')); });
}
function yfOpenAdv_(D){ return (D.advances||[]).filter(function(a){ return !a.settled; }); }
function yfSubsHtml_(D){
  var n=yfOpenAdv_(D).length;
  return '<div class="kfSubs yfSubs" id="yfSubs" role="tablist">'+YF_SUBS.map(function(x){ var on=(S.yf.sub||'over')===x[0];
    return '<button type="button" role="tab" data-yfsub="'+x[0]+'" class="'+(on?'on':'')+'" aria-selected="'+on+'"><span aria-hidden="true">'+x[1]+'</span> '+esc(t(x[2]))+(x[0]==='adv'&&n?' · '+n:'')+'</button>'; }).join('')+'</div>';
}
function yfPeriodHtml_(D){
  var m=S.yf.m||D.thisMonth, q=S.yf.view==='quarter', cur=q ? yfQOf_(m)===yfQOf_(D.thisMonth) : m===D.thisMonth;
  var first=q ? yfQMonths_(yfQOf_(m))[0]<=D.from : m<=D.from;
  var title=q ? yfQName_(yfQOf_(m))+(cur?' · '+t('this term'):'') : t(KF_MONTHS[Number(m.slice(5,7))-1])+' '+m.slice(0,4)+(cur?' · '+t('this month'):'');
  return '<div class="kfSeg" role="group" id="yfView">'+[['month','Month'],['quarter','Quarter (term)']].map(function(x){ var on=S.yf.view===x[0]; return '<button type="button" data-yfview="'+x[0]+'" class="'+(on?'on':'')+'" aria-pressed="'+on+'">'+esc(t(x[1]))+'</button>'; }).join('')+'</div>'+
    '<div class="kfWeek" id="yfPeriod"><button type="button" class="kfWkBtn" data-yfstep="-1" aria-label="'+esc(t('Earlier'))+'"'+(first?' disabled':'')+'>‹</button><b id="yfTitle">'+esc(title)+'</b>'+
    '<button type="button" class="kfWkBtn" data-yfstep="1" aria-label="'+esc(t('Later'))+'"'+(cur?' disabled':'')+'>›</button></div>'+
    (cur ? '' : '<button type="button" class="linkbtn" id="yfNow">'+esc(q ? t('Back to this term') : t('Back to this month'))+'</button>');
}
function yfStudentsHtml_(D){
  var ms=yfMonths_(), q=yfQOf_(ms[0]), tot=yfStudents_(D, q);
  if(!tot) return '<section class="kfCard" id="yfStu"><h3>🎓 '+esc(t('Students'))+'</h3><p class="hint" id="yfStuNone">'+esc(t('How many students are in this term? Set it under Income, then fees show as paid and not paid.'))+'</p>'+
    (ms.length===1 ? '<p class="hint">'+esc(gpT('{n} students paid for this month.',{n:yfPaid_(D, ms[0])}))+'</p>' : '')+'</section>';
  if(ms.length===1){ var p=yfPaid_(D, ms[0]);
    return '<section class="kfCard" id="yfStu"><h3>🎓 '+esc(gpT('Students · {m}',{m:t(KF_MONTHS[Number(ms[0].slice(5,7))-1])}))+'</h3><div class="yfStu3">'+
      '<div><b>'+tot+'</b><span>'+esc(t('Total students'))+'</span></div><div class="ok" data-yfpaid="'+p+'"><b>'+p+'</b><span>'+esc(t('Paid'))+'</span></div><div class="no" data-yfnot="'+(tot-p)+'"><b>'+(tot-p)+'</b><span>'+esc(t('Not paid yet'))+'</span></div></div>'+
      '<div class="yfBar"><i style="width:'+(p/tot*100)+'%"></i></div></section>'; }
  return '<section class="kfCard" id="yfStu"><h3>🎓 '+esc(gpT('Students this term · {n}',{n:tot}))+'</h3>'+ms.map(function(m){ var p=yfPaid_(D, m);
    return '<div class="yfMrow" data-yfstum="'+m+'"><b>'+esc(yfMon3_(m))+'</b><div class="yfBar"><i style="width:'+(p/tot*100)+'%"></i></div><span>'+esc(gpT('{p} paid · {n} not',{p:p, n:tot-p}))+'</span></div>'; }).join('')+'</section>';
}
function yfFundsHtml_(D){
  var b=yfBal_(D), w=function(v){ return b.total>0 ? Math.max(0,v)/b.total*100 : 0; };
  return '<section class="kfCard yfFunds" id="yfFunds"><h3>💰 '+esc(t('YDC’s funds'))+'</h3><div class="kfBig" id="yfFundsTotal">'+yfUsd_(b.total)+'</div>'+
    '<div class="yfFbar"><i class="a" style="width:'+w(b.aba)+'%"></i><i class="c" style="width:'+w(b.cash)+'%"></i><i class="b" style="width:'+w(b.base)+'%"></i></div>'+
    [['aba',b.aba,'a'],['cash',b.cash,'c'],['base',b.base,'b']].map(function(r){ return '<div class="yfFrow" data-yffund="'+r[0]+'"><span><i class="'+r[2]+'"></i>'+esc(t(YF_FROM[r[0]]))+'</span><b>'+yfUsd_(r[1])+'</b></div>'; }).join('')+
    '<p class="hint">'+esc(t('Base ABA/Cash is YDC’s money kept by the base — fees paid straight to the base, and funds YDC stored there. Rent sent to the base isn’t YDC’s any more.'))+'</p></section>';
}
function yfOverHtml_(D){
  var ms=yfMonths_(), I=yfInc_(D, ms), E=yfExp_(D, ms), inn=Math.round((kfSum_(I)+kfSum_(yfOther_(D, ms)))*100)/100, out=kfSum_(E), net=Math.round((inn-out)*100)/100, q=yfQOf_(ms[0]);
  var rentSent=kfSum_((D.sent||[]).filter(function(x){ return x.kind==='rent' && x.for===q; })), rq=yfRentQ_(D);
  var open=yfOpenAdv_(D), advOut=open.reduce(function(s,a){ return s+(a.amt-a.spent); },0);
  var noRec=E.filter(function(x){ return !x.rec; }).length+open.reduce(function(s,a){ return s+a.spends.filter(function(x){ return !x.rec; }).length; },0);
  var foot=S.yf.view==='quarter' ? (rentSent ? gpT('After this term’s rent ({r}): {a}',{r:kfUsd_(rentSent), a:yfUsd_(net-rentSent)}) : rq ? gpT('This term’s rent ({r}) isn’t sent yet — after it: {a}',{r:kfUsd_(rq), a:yfUsd_(net-rq)}) : t('No rent is set yet — see Transfers.')) : t('Rent is sent once a term — see Transfers.');
  var h='<div class="kfBudget kfHero" id="yfSum"><small>'+esc(net<0 ? t('Spent more than came in') : t('Came in, less what was spent'))+'</small><div class="kfHeroTop"><div class="kfBig'+(net<0?' neg':'')+'" id="yfNet">'+yfUsd_(net)+'</div></div>'+
    '<div class="yfInOut"><div><span>💵 '+esc(t('Came in'))+'</span><b id="yfIn">'+kfUsd_(inn)+'</b></div><div><span>🧾 '+esc(t('Spent'))+'</span><b id="yfOut">'+kfUsd_(out)+'</b></div></div><small id="yfRentLine">'+esc(foot)+'</small></div>';
  h+=yfStudentsHtml_(D);
  h+='<div class="kfTiles two" id="yfTiles">'+kfTile_(t('Advance money still out'), kfUsd_(advOut), esc(gpT('{n} out now',{n:open.length})))+kfTile_(t('Receipts missing'), String(noRec), '', noRec?'bad':'good')+'</div>';
  h+=yfFundsHtml_(D);
  if(S.yf.view==='quarter') h+='<section class="kfCard"><h3>'+esc(t('Month by month this term'))+'</h3><div class="kfBars" id="yfMonths">'+ms.map(function(m){
      var a=kfSum_(yfInc_(D,[m]))+kfSum_(yfOther_(D,[m])), b=kfSum_(yfExp_(D,[m])); return '<div class="kfBarRow" data-yfmon="'+m+'"><span>'+esc(yfMon3_(m))+'</span><div class="yfTr2"><i class="in" style="width:'+Math.min(100,a/Math.max(1,inn,out)*100)+'%"></i><i class="out" style="width:'+Math.min(100,b/Math.max(1,inn,out)*100)+'%"></i></div><span class="kfV">'+kfUsd_(a)+' / '+kfUsd_(b)+'</span></div>'; }).join('')+'</div>'+
    '<p class="hint yfKey"><span class="in"></span>'+esc(t('Came in'))+' <span class="out"></span>'+esc(t('Spent'))+'</p></section>';
  var by={}; E.forEach(function(e){ var c=YF_CATS_C.indexOf(e.cat)>-1?e.cat:'other'; by[c]=Math.round(((by[c]||0)+(Number(e.amt)||0))*100)/100; });
  var where=YF_CATS_C.filter(function(c){ return by[c]>0; }).sort(function(a,b){ return by[b]-by[a]; }).map(function(c){ return [esc(yfCat_(c)), by[c]]; });
  h+='<section class="kfCard"><h3>'+esc(t('Where it went'))+'</h3>'+(where.length ? kfBarsHtml_(where, 'yfWhere') : '<p class="hint" id="yfWhere">'+esc(t('Nothing spent yet.'))+'</p>')+'</section>';
  return h;
}
function yfForTxt_(x){
  var n=Number(x.months)||1, ms=[0,1,2].slice(0,n).map(function(i){ var d=new Date(x.m+'-01T00:00:00Z'); d.setUTCMonth(d.getUTCMonth()+i); return d.toISOString().slice(0,7); });
  return n===3 ? t('three months') : n===2 ? yfMon3_(ms[0])+' – '+yfMon3_(ms[1]) : t(KF_MONTHS[Number(x.m.slice(5,7))-1]);
}
function yfIncHtml_(D){
  var can=D.can.write, ms=yfMonths_(), q=yfQOf_(ms[0]), I=yfInc_(D, ms), tot=yfStudents_(D, q);
  var h=yfStudentsHtml_(D);
  h+='<section class="kfCard" id="yfStuSet"><h3>✏️ '+esc(gpT('Number of students in {q}',{q:yfQLabel_(q)}))+'</h3><p class="hint">'+esc(t('Everyone enrolled this term. Change it when someone joins or leaves.'))+'</p>'+
    (can ? '<div class="kfTwo"><label>'+esc(t('Total students'))+'<input id="yfStuN" inputmode="numeric" value="'+(tot||'')+'" data-yfq="'+q+'"></label><span></span></div>' : '<b>'+tot+'</b>')+'</section>';
  var body=I.slice().sort(function(a,b){ return a.date<b.date?1:-1; }).map(function(x){
    var tag=x.into==='base' ? t('🏠 Paid to the base') : x.into==='cash' ? t('💵 YDC Cash') : t('🏦 Into the YDC ABA');
    return '<div class="kfRow" data-yfinc="'+esc(x.id)+'"><div>'+esc(gpT('{n} students paid for {f}',{n:x.n, f:yfForTxt_(x)}))+'<div class="kfSub">'+esc(kfDay_(x.date))+' · '+esc(tag)+(x.note?' · '+esc(x.note):'')+'</div></div>'+
      '<div class="kfAmt"><b>'+kfUsd_(x.amt)+'</b><small class="hint">'+esc(gpT('{a} a month each',{a:kfUsd_(x.amt/(x.n||1)/(x.months||1))}))+'</small>'+(can?'<button type="button" class="kfDel" data-yfdel="incDel|'+esc(x.id)+'">'+esc(t('Delete'))+'</button>':'')+'</div></div>'; }).join('');
  if(!I.length) body+='<p class="hint" id="yfNoInc">'+esc(t('No fees logged in this period yet.'))+'</p>';
  if(can) body+=S.yf.open.inc ? yfIncFormHtml_(D) : '<button type="button" class="btn ghost kfAdd" id="yfIncOpen" data-yfopen="inc">＋ '+esc(t('Log fees collected'))+'</button>';
  h+=kfPart_('yfIncList', '💵 '+esc(t('Fees collected')), '<b>'+kfUsd_(kfSum_(I))+'</b>', body+'<p class="hint">'+esc(t('How many students paid, for which months, and how much — no names.'))+'</p>');
  h+=yfOtherHtml_(D, ms);
  return h;
}
function yfOtherHtml_(D, ms){
  var can=D.can.write, O=yfOther_(D, ms), F=S.yf.oinc||(S.yf.oinc={into:'aba'});
  var body=O.slice().sort(function(a,b){ return a.date<b.date?1:-1; }).map(function(x){
    return '<div class="kfRow" data-yfother="'+esc(x.id)+'"><div>'+esc(x.from)+'<div class="kfSub">'+esc(kfDay_(x.date))+' · '+esc(t(YF_FROM[x.into]||YF_FROM.aba))+(x.note?' · '+esc(x.note):'')+'</div></div>'+
      '<div class="kfAmt"><b>'+kfUsd_(x.amt)+'</b>'+(can?'<button type="button" class="kfDel" data-yfdel="oincDel|'+esc(x.id)+'">'+esc(t('Delete'))+'</button>':'')+'</div></div>'; }).join('');
  if(!O.length) body+='<p class="hint" id="yfNoOther">'+esc(t('No other income in this period.'))+'</p>';
  if(can) body+=S.yf.open.other ? '<form id="yfOtherF" class="kfForm" novalidate>'+
      '<label>'+esc(t('Where did it come from?'))+'<input id="yfOthFrom" maxlength="80" placeholder="'+esc(t('e.g. a gift from a church, a fundraiser'))+'"></label>'+
      '<label>'+esc(t('Total ($)'))+'<input id="yfOthA" inputmode="decimal"></label>'+
      '<label>'+esc(t('Where did it go?'))+'</label><div class="kfChips">'+['aba','cash','base'].map(function(k){ return '<button type="button" data-yfointo="'+k+'" class="'+(F.into===k?'on':'')+'" aria-pressed="'+(F.into===k)+'">'+esc(t(YF_FROM[k]))+'</button>'; }).join('')+'</div>'+
      '<div class="kfTwo"><label>'+esc(t('Day'))+'<input type="date" id="yfOthD" value="'+D.today+'" max="'+D.today+'"></label><label>'+esc(t('Note (optional)'))+'<input id="yfOthNote" maxlength="80"></label></div>'+kfRielHint_()+
      '<div class="kfTwo"><button type="button" class="btn ghost" data-yfclose="other">'+esc(t('Cancel'))+'</button><button type="submit" class="btn">'+esc(t('Add'))+'</button></div></form>'
    : '<button type="button" class="btn ghost kfAdd" id="yfOtherOpen" data-yfopen="other">＋ '+esc(t('Log other income'))+'</button>';
  return kfPart_('yfOtherList', '➕ '+esc(t('Other income')), '<b>'+kfUsd_(kfSum_(O))+'</b>', body+'<p class="hint">'+esc(t('Gifts, donations, a fundraiser or anything else that isn’t class fees.'))+'</p>');
}
function yfIncFormHtml_(D){
  var m=S.yf.view==='quarter' ? (yfQOf_(D.thisMonth)===yfQOf_(yfMonths_()[0]) ? D.thisMonth : yfMonths_()[0]) : (S.yf.m||D.thisMonth);
  var qm=yfQMonths_(yfQOf_(m)), left=3-qm.indexOf(m), F=S.yf.inc; if(F.months>left) F.months=left;
  var nx=qm[qm.indexOf(m)+1];
  var opts=[[1,gpT('This month · {m}',{m:yfMon3_(m)})],[2,gpT('2 months · {a} – {b}',{a:yfMon3_(m), b:nx?yfMon3_(nx):''})],[3,t('The whole quarter')]].filter(function(o){ return o[0]<=left; });
  var today=D.today, max=m===D.thisMonth ? today : (m<D.thisMonth ? m+'-28' : today);
  return '<form id="yfIncF" class="kfForm" novalidate data-yfm="'+m+'"><label>'+esc(t('Paying for'))+'</label><div class="kfChips">'+opts.map(function(o){ return '<button type="button" data-yfmonths="'+o[0]+'" class="'+(F.months===o[0]?'on':'')+'" aria-pressed="'+(F.months===o[0])+'">'+esc(o[1])+'</button>'; }).join('')+'</div>'+
    '<div class="kfTwo"><label>'+esc(t('How many students paid'))+'<input id="yfIncN" inputmode="numeric"></label><label>'+esc(t('Total ($)'))+'<input id="yfIncA" inputmode="decimal"></label></div><p class="hint" id="yfIncEach"></p>'+
    '<label>'+esc(t('Where did it go?'))+'</label><div class="kfChips">'+['aba','cash','base'].map(function(k){ return '<button type="button" data-yfinto="'+k+'" class="'+(F.into===k?'on':'')+'" aria-pressed="'+(F.into===k)+'">'+esc(t(YF_FROM[k]))+'</button>'; }).join('')+'</div>'+
    '<div class="kfTwo"><label>'+esc(t('Day'))+'<input type="date" id="yfIncD" value="'+(m===D.thisMonth?today:m+'-01')+'" max="'+today+'"></label><label>'+esc(t('Note (optional)'))+'<input id="yfIncNote" maxlength="80"></label></div>'+kfRielHint_()+
    '<div class="kfTwo"><button type="button" class="btn ghost" data-yfclose="inc">'+esc(t('Cancel'))+'</button><button type="submit" class="btn">'+esc(t('Add'))+'</button></div></form>';
}
function yfCatChips_(which){
  return '<div class="kfChips">'+YF_CATS_C.map(function(id){ return '<button type="button" data-yfcat="'+which+'|'+id+'" class="'+(S.yf.cat[which]===id?'on':'')+'" aria-pressed="'+(S.yf.cat[which]===id)+'">'+esc(yfCat_(id))+'</button>'; }).join('')+'</div>';
}
function yfTick_(attr, x, can){ return ' · <label class="kfRc'+(x.rec?'':' none')+'"><input type="checkbox" '+attr+(x.rec?' checked':'')+(can?'':' disabled')+'> '+esc(t('receipt'))+'</label>'; }
function yfExpHtml_(D){
  var can=D.can.write, ms=yfMonths_(), E=yfExp_(D, ms), noRec=E.filter(function(x){ return !x.rec; }).length;
  var h='<div class="kfTiles two">'+kfTile_(t('Spent'), kfUsd_(kfSum_(E)))+kfTile_(t('Receipts missing'), String(noRec), '', noRec?'bad':'good')+'</div>';
  var body=E.slice().sort(function(a,b){ return a.date<b.date?1:-1; }).map(function(x){ var adv=!!x.fromAdv;
    return '<div class="kfRow" data-yfexp="'+esc(x.id)+'"><div>'+esc(yfCat_(x.cat))+(x.memo?' · '+esc(x.memo):'')+'<div class="kfSub">'+esc(kfDay_(x.date))+' · '+esc(adv ? t('From an advance') : t('Paid by the base'))+
      (adv ? (x.rec ? '' : ' · <span class="kfWarn">'+esc(t('no receipt'))+'</span>') : yfTick_('data-yftick="'+esc(x.id)+'"', x, can))+'</div></div>'+
      '<div class="kfAmt"><b>'+kfUsd_(x.amt)+'</b>'+(can && !adv?'<button type="button" class="kfDel" data-yfdel="expDel|'+esc(x.id)+'">'+esc(t('Delete'))+'</button>':'')+'</div></div>'; }).join('');
  if(!E.length) body+='<p class="hint" id="yfNoExp">'+esc(t('Nothing in this period.'))+'</p>';
  if(can) body+=S.yf.open.exp ? '<form id="yfExpF" class="kfForm" novalidate>'+yfCatChips_('exp')+
      '<div class="kfTwo kfAmtRow"><input id="yfExpA" inputmode="decimal" placeholder="'+esc(t('$ amount'))+'" aria-label="'+esc(t('Amount in US dollars'))+'"><input id="yfExpM" maxlength="80" placeholder="'+esc(t('What (optional)'))+'" aria-label="'+esc(t('What was bought'))+'"></div>'+
      '<div class="kfTwo"><label>'+esc(t('Day'))+'<input type="date" id="yfExpD" value="'+D.today+'" max="'+D.today+'"></label><label class="kfChk"><input type="checkbox" id="yfExpR" checked> '+esc(t('Got a receipt'))+'</label></div>'+kfRielHint_()+
      '<div class="kfTwo"><button type="button" class="btn ghost" data-yfclose="exp">'+esc(t('Cancel'))+'</button><button type="submit" class="btn">'+esc(t('Add'))+'</button></div></form>'
    : '<button type="button" class="btn ghost kfAdd" id="yfExpOpen" data-yfopen="exp">＋ '+esc(t('Log an expense'))+'</button>';
  h+=kfPart_('yfExpList', '🧾 '+esc(t('Expenses')), '<b>'+kfUsd_(kfSum_(E))+'</b>', body+'<p class="hint">'+esc(t('Paid with base money for now, or from a settled advance. Tick the receipt when it’s in hand.'))+'</p>');
  return h;
}
function yfAdvCardHtml_(D, a){
  var can=D.can.write, aba=a.kind==='aba', left=Math.round((a.amt-a.spent)*100)/100, pct=a.amt ? Math.min(100, a.spent/a.amt*100) : 0;
  var h='<div class="kfCard kfAdvCard'+(aba?' aba':'')+'" data-yfadv="'+esc(a.id)+'" data-yfadvkind="'+(aba?'aba':'cash')+'"><h3>'+(aba?'🏦 ':'💵 ')+esc(aba ? gpT('{a} ABA advance',{a:kfUsd_(a.amt)}) : gpT('{a} cash advance',{a:kfUsd_(a.amt)}))+'</h3>'+
    '<p class="hint">🔗 '+esc(t('From the finance tool'))+(aba&&a.to?' · '+esc(gpT('sent to {to}',{to:a.to})):'')+' · '+esc(a.who)+' · '+esc(gpT('given {date}',{date:kfDay_(a.date)}))+'</p>'+
    (a.memo ? '<p class="kfMemo">“'+esc(a.memo)+'”</p>' : '')+
    '<div class="kfSum3"><div><span>'+esc(t('Advanced'))+'</span><b>'+kfUsd_(a.amt)+'</b></div><div><span>'+esc(t('Spent'))+'</span><b>'+kfUsd_(a.spent)+'</b></div><div class="'+(left<0?'over':'left')+'"><span>'+esc(left<0?t('Over'):t('Left over'))+'</span><b>'+kfUsd_(Math.abs(left))+'</b></div></div>'+
    '<div class="kfBar"><i class="'+(left<0?'over':'')+'" style="width:'+pct+'%"></i></div>';
  h+=a.spends.slice().reverse().map(function(x){ return '<div class="kfRow"><div>'+esc(yfCat_(x.cat))+(x.memo?' · '+esc(x.memo):'')+'<div class="kfSub">'+esc(kfDay_(x.date))+yfTick_('data-yfsprec="'+esc(a.id)+'|'+esc(x.id)+'"', x, can)+'</div></div><div class="kfAmt"><b>'+kfUsd_(x.amt)+'</b></div></div>'; }).join('');
  if(!a.spends.length) h+='<p class="hint">'+esc(t('Nothing logged from it yet.'))+'</p>';
  if(can) h+=S.yf.open['adv:'+a.id] ? '<form class="kfForm" data-yfspf="'+esc(a.id)+'" novalidate>'+yfCatChips_('sp')+
      '<div class="kfTwo kfAmtRow"><input id="yfSpA_'+esc(a.id)+'" inputmode="decimal" placeholder="'+esc(t('$ amount'))+'" aria-label="'+esc(t('Amount in US dollars'))+'"><input id="yfSpM_'+esc(a.id)+'" maxlength="80" placeholder="'+esc(t('What (optional)'))+'" aria-label="'+esc(t('What was bought'))+'"></div>'+
      '<div class="kfTwo"><label>'+esc(t('Day'))+'<input type="date" id="yfSpD_'+esc(a.id)+'" value="'+D.today+'" max="'+D.today+'"></label><label class="kfChk"><input type="checkbox" id="yfSpR_'+esc(a.id)+'" checked> '+esc(t('Got a receipt'))+'</label></div>'+
      '<div class="kfTwo"><button type="button" class="btn ghost" data-yfclose="adv:'+esc(a.id)+'">'+esc(t('Cancel'))+'</button><button type="submit" class="btn">'+esc(t('Add'))+'</button></div></form>'
    : '<button type="button" class="btn ghost kfAdd" data-yfopen="adv:'+esc(a.id)+'">＋ '+esc(t('Log a spend'))+'</button>';
  h+='<p class="hint">'+esc(left<0 ? gpT('You’ve spent {a} more than the advance.',{a:kfUsd_(-left)}) : aba ? gpT('Bring the receipts to the finance office; the {a} left stays in the joint ABA until they settle it.',{a:kfUsd_(left)}) : gpT('Bring the receipts and the {a} left over to the finance office.',{a:kfUsd_(left)}))+' '+esc(t('Once they settle it, these spends count in Expenses.'))+'</p></div>';
  return h;
}
function yfAdvHtml_(D){
  var open=yfOpenAdv_(D), done=(D.advances||[]).filter(function(a){ return a.settled; });
  var ta=open.reduce(function(s,a){ return s+a.amt; },0), ts=open.reduce(function(s,a){ return s+a.spent; },0);
  var h='<div class="kfAdvs" id="yfAdvs"><div class="kfTiles two">'+kfTile_(t('Advanced, out now'), kfUsd_(ta), esc(gpT('{n} out now',{n:open.length})))+kfTile_(t('Spent from them'), kfUsd_(ts))+'</div>';
  h+=open.length ? [['cash','💵 '+t('Cash advances')],['aba','🏦 '+t('ABA advances')]].map(function(g){ var L=open.filter(function(a){ return (a.kind==='aba'?'aba':'cash')===g[0]; }); if(!L.length) return '';
      return '<h3 class="kfAdvGroup" data-yfadvgroup="'+g[0]+'">'+esc(g[1])+' <span class="hint">· '+esc(gpT('{n} out',{n:L.length}))+'</span></h3>'+L.map(function(a){ return yfAdvCardHtml_(D, a); }).join(''); }).join('')
    : '<div class="kfCard"><p class="hint" id="yfNoAdv">'+esc(t('No advance is out right now. When the finance office gives YDC a cash advance or an ABA advance in the finance tool (fund: YDC), it shows here by itself — then log what you spend from it.'))+'</p></div>';
  if(done.length) h+='<details class="kfCard kfDone" id="yfAdvDone"><summary>✅ '+esc(gpT('Settled ({n})',{n:done.length}))+'</summary>'+done.map(function(a){
      return '<p class="kfDoneRow"><b>'+(a.kind==='aba'?'🏦 ':'💵 ')+esc(a.kind==='aba' ? gpT('{a} ABA advance',{a:kfUsd_(a.amt)}) : gpT('{a} cash advance',{a:kfUsd_(a.amt)}))+'</b> · '+esc(gpT('settled {date}',{date:kfDay_(a.settled.date)}))+'<br><span class="hint">'+esc(gpT('{s} spent · {r} returned · {n} spends logged',{s:kfUsd_(a.settled.spent), r:kfUsd_(a.settled.returned), n:a.spends.length}))+'</span></p>'; }).join('')+'</details>';
  return h+'</div>';
}
function yfXferHtml_(D){
  var can=D.can.write, R=D.rent, q=yfQOf_(S.yf.view==='quarter' ? yfMonths_()[0] : (S.yf.m||D.thisMonth)), rq=yfRentQ_(D);
  var X=D.sent||[], rentQ=X.filter(function(x){ return x.kind==='rent' && x.for===q; }), store=X.filter(function(x){ return x.kind==='store'; });
  var qn=yfQLabel_(q);
  var h=yfFundsHtml_(D);
  h+='<div class="kfTiles two">'+kfTile_(t('Stored at the base'), kfUsd_(kfSum_(store)), esc(t('kept for YDC')))+kfTile_(t('Rent sent'), kfUsd_(kfSum_(X.filter(function(x){ return x.kind==='rent'; }))), esc(t('once a term')))+'</div>';
  h+='<section class="kfCard yfRent" id="yfRent"><h3>🏫 '+esc(gpT('Rent for {q}',{q:qn}))+'</h3>'+
    (rq ? '<p class="yfCalc">'+esc(gpT('{r} classrooms × {p} a month × 3 months = {q} for the term',{r:R.rooms, p:kfUsd_(R.per), q:kfUsd_(rq)}))+'<br><span class="hint">'+esc(gpT('{d} days a week · about {a} a classroom per teaching day.',{d:R.days, a:kfUsd_(R.per/(R.days*4.33))}))+'</span></p>' : '<p class="hint" id="yfRentNone">'+esc(t('No rent set yet. Set what a classroom costs a month below.'))+'</p>')+
    (rentQ.length ? '<p id="yfRentSent"><span class="yfOk">✓ '+esc(gpT('Sent {date}',{date:kfDay_(rentQ[0].date)}))+'</span></p>' : rq ? '<p id="yfRentNot"><b>'+esc(t('Not sent yet'))+'</b> <span class="hint">· '+esc(t('sent once a term'))+'</span></p>'+(can?'<button type="button" class="btn kfAdd" id="yfSendRent">'+esc(gpT('Send this term’s rent · {a}',{a:kfUsd_(rq)}))+'</button>':'') : '')+
    (can ? '<details class="yfRentSet" id="yfRentSet"'+(rq?'':' open')+'><summary>'+esc(t('Change the rent'))+'</summary><div class="kfTwo"><label>'+esc(t('Per classroom, a month ($)'))+'<input id="yfRentPer" inputmode="decimal" value="'+(R.per||'')+'"></label><label>'+esc(t('Classrooms'))+'<input id="yfRentRooms" inputmode="numeric" value="'+R.rooms+'"></label></div>'+
      '<div class="kfTwo"><label>'+esc(t('Days a week they’re used'))+'<input id="yfRentDays" inputmode="numeric" value="'+R.days+'"></label><button type="button" class="btn ghost" id="yfRentSave">'+esc(t('Save'))+'</button></div></details>' : '')+'</section>';
  var L=X.slice().sort(function(a,b){ return a.date<b.date?1:-1; });
  var body=L.map(function(x){ return '<div class="kfRow" data-yfsent="'+esc(x.id)+'"><div>'+esc(x.kind==='rent' ? '🏫 '+(x.for ? gpT('Rent for {q}',{q:yfQLabel_(x.for)}) : t('Rent')) : '🏦 '+t('Storing funds'))+
      '<div class="kfSub">'+esc(kfDay_(x.date))+' · '+esc(gpT('from {f}',{f:t(YF_FROM[x.from]||YF_FROM.aba)}))+(x.note?' · '+esc(x.note):'')+'</div></div><div class="kfAmt"><b>'+kfUsd_(x.amt)+'</b>'+(can?'<button type="button" class="kfDel" data-yfdel="sentDel|'+esc(x.id)+'">'+esc(t('Delete'))+'</button>':'')+'</div></div>'; }).join('');
  if(!L.length) body+='<p class="hint" id="yfNoSent">'+esc(t('Nothing sent to the base yet.'))+'</p>';
  if(can){
    if(S.yf.open.sent){ var rent=S.yf.sk==='rent', froms=rent ? ['aba','cash','base'] : ['aba','cash']; if(froms.indexOf(S.yf.sf)<0) S.yf.sf='aba';
      body+='<form id="yfSentF" class="kfForm" novalidate data-yfq="'+q+'"><div class="kfChips"><button type="button" data-yfsk="store" class="'+(rent?'':'on')+'" aria-pressed="'+!rent+'">🏦 '+esc(t('Storing funds'))+'</button><button type="button" data-yfsk="rent" class="'+(rent?'on':'')+'" aria-pressed="'+rent+'">🏫 '+esc(gpT('Rent for {q}',{q:qn}))+'</button></div>'+
        '<label>'+esc(t('From'))+'</label><div class="kfChips">'+froms.map(function(k){ return '<button type="button" data-yfsf="'+k+'" class="'+(S.yf.sf===k?'on':'')+'" aria-pressed="'+(S.yf.sf===k)+'">'+esc(t(YF_FROM[k]))+'</button>'; }).join('')+'</div>'+
        '<div class="kfTwo"><label>'+esc(t('Amount ($)'))+'<input id="yfSentA" inputmode="decimal" value="'+(rent && rq && !rentQ.length ? rq : '')+'"></label><label>'+esc(t('Day'))+'<input type="date" id="yfSentD" value="'+D.today+'" max="'+D.today+'"></label></div>'+
        '<div class="kfTwo"><button type="button" class="btn ghost" data-yfclose="sent">'+esc(t('Cancel'))+'</button><button type="submit" class="btn">'+esc(t('Add'))+'</button></div></form>'; }
    else body+='<button type="button" class="btn ghost kfAdd" id="yfSentOpen" data-yfopen="sent">＋ '+esc(t('Log a transfer to the base'))+'</button>';
  }
  h+=kfPart_('yfSentList', '➡️ '+esc(t('Transfers to the base')), '<b>'+kfUsd_(kfSum_(X))+'</b>', body+'<p class="hint">'+esc(t('Storing funds keeps YDC’s money at the base (it stays in YDC’s funds, under Base ABA/Cash). Rent is paid to the base. Neither is an expense.'))+'</p>');
  return h;
}
function yfPaneHtml_(){
  if(!yfHave_()){
    if(S.yf.err) return '<div class="card"><p class="sub" style="margin:0 0 8px">⚠️ '+esc(S.yf.err==='not_authorized' ? t('YDC’s finances are for YDC and the office.') : t('Couldn’t load YDC’s finances.'))+'</p><button class="btn ghost" id="yfRetry">'+esc(t('Try again'))+'</button></div>';
    return '<div class="card"><p class="sub" style="margin:0">'+esc(t('Loading…'))+'</p></div>';
  }
  var D=S.yf.data, sub=S.yf.sub||'over';
  var body=sub==='inc' ? yfIncHtml_(D) : sub==='exp' ? yfExpHtml_(D) : sub==='adv' ? yfAdvHtml_(D) : sub==='xfer' ? yfXferHtml_(D) : yfOverHtml_(D);
  return '<div class="kfPane" id="yfPane" data-yfsubon="'+sub+'">'+yfSubsHtml_(D)+(sub==='adv' ? '' : yfPeriodHtml_(D))+body+'</div>';
}
function yfNum_(id){ var el=document.getElementById(id); return el ? parseFloat(String(el.value).replace(/[$,\s]/g,'')) : NaN; }
function yfAddMonths_(m, n){ var d=new Date(m+'-01T00:00:00Z'); d.setUTCMonth(d.getUTCMonth()+n); return d.toISOString().slice(0,7); }
function bindYf_(){
  var rt=document.getElementById('yfRetry'); if(rt) rt.onclick=function(){ S.yf.err=''; render(); };
  var P=document.getElementById('yfPane'); if(!P) return;
  var D=S.yf.data;
  var pick=function(sel, key, val){ P.querySelectorAll(sel).forEach(function(x){ var on=x.getAttribute(key)===val; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on); }); };
  P.querySelectorAll('[data-yfsub]').forEach(function(b){ b.onclick=function(){ S.yf.sub=b.getAttribute('data-yfsub'); S.yf.open={}; render(); }; });
  P.querySelectorAll('[data-yfview]').forEach(function(b){ b.onclick=function(){ S.yf.view=b.getAttribute('data-yfview'); S.yf.open={}; render(); }; });
  P.querySelectorAll('[data-yfstep]').forEach(function(b){ b.onclick=function(){ var n=Number(b.getAttribute('data-yfstep')), m=S.yf.m||D.thisMonth;
    m=yfAddMonths_(S.yf.view==='quarter' ? yfQMonths_(yfQOf_(m))[0] : m, S.yf.view==='quarter' ? 3*n : n);
    if(m>D.thisMonth) m=D.thisMonth; if(m<D.from) m=D.from; S.yf.m=m; S.yf.open={}; render(); }; });
  var nw=document.getElementById('yfNow'); if(nw) nw.onclick=function(){ S.yf.m=D.thisMonth; S.yf.open={}; render(); };
  P.querySelectorAll('[data-yfopen]').forEach(function(b){ b.onclick=function(){ var k=b.getAttribute('data-yfopen'); S.yf.open[k]=true; if(k==='sent'){ S.yf.sk='store'; S.yf.sf='aba'; } render();
    var f=document.getElementById(k==='exp' ? 'yfExpA' : k==='inc' ? 'yfIncN' : k==='other' ? 'yfOthFrom' : k==='sent' ? 'yfSentA' : 'yfSpA_'+k.slice(4)); if(f) f.focus(); }; });
  P.querySelectorAll('[data-yfclose]').forEach(function(b){ b.onclick=function(){ S.yf.open[b.getAttribute('data-yfclose')]=false; render(); }; });
  P.querySelectorAll('[data-yfcat]').forEach(function(b){ b.onclick=function(){ var p=b.getAttribute('data-yfcat').split('|'); S.yf.cat[p[0]]=p[1];
    b.parentNode.querySelectorAll('[data-yfcat]').forEach(function(x){ var on=x===b; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on); }); }; });
  P.querySelectorAll('[data-yfmonths]').forEach(function(b){ b.onclick=function(){ S.yf.inc.months=Number(b.getAttribute('data-yfmonths')); pick('[data-yfmonths]','data-yfmonths',b.getAttribute('data-yfmonths')); yfEach_(); }; });
  P.querySelectorAll('[data-yfointo]').forEach(function(b){ b.onclick=function(){ S.yf.oinc=S.yf.oinc||{}; S.yf.oinc.into=b.getAttribute('data-yfointo'); pick('[data-yfointo]','data-yfointo',S.yf.oinc.into); }; });
  P.querySelectorAll('[data-yfinto]').forEach(function(b){ b.onclick=function(){ S.yf.inc.into=b.getAttribute('data-yfinto'); pick('[data-yfinto]','data-yfinto',S.yf.inc.into); }; });
  P.querySelectorAll('[data-yfsk]').forEach(function(b){ b.onclick=function(){ S.yf.sk=b.getAttribute('data-yfsk'); render(); }; });
  P.querySelectorAll('[data-yfsf]').forEach(function(b){ b.onclick=function(){ S.yf.sf=b.getAttribute('data-yfsf'); pick('[data-yfsf]','data-yfsf',S.yf.sf); }; });
  var yfEach_=function(){ var el=document.getElementById('yfIncEach'); if(!el) return; var n=yfNum_('yfIncN'), a=yfNum_('yfIncA'); el.textContent=n>0 && a>0 ? gpT('{a} a student a month',{a:kfUsd_(a/n/(S.yf.inc.months||1))}) : ''; };
  ['yfIncN','yfIncA'].forEach(function(id){ var el=document.getElementById(id); if(el) el.oninput=yfEach_; });
  var sn=document.getElementById('yfStuN'); if(sn) sn.onchange=function(){ var v=parseInt(sn.value,10); if(!(v>=0)) return; yfSave_('students', { q:sn.getAttribute('data-yfq'), n:v }); };
  P.querySelectorAll('[data-yftick]').forEach(function(c){ c.onchange=function(){ yfSave_('tick', { id:c.getAttribute('data-yftick'), on:c.checked }); }; });
  P.querySelectorAll('[data-yfsprec]').forEach(function(c){ c.onchange=function(){ var p=c.getAttribute('data-yfsprec').split('|'); yfSave_('advSpendRec', { advanceId:p[0], id:p[1], on:c.checked }); }; });
  P.querySelectorAll('[data-yfdel]').forEach(function(b){ b.onclick=function(){
    if(!b.getAttribute('data-sure')){ b.setAttribute('data-sure','1'); b.textContent=t('Tap again to delete'); b.classList.add('sure'); return; }
    var p=b.getAttribute('data-yfdel').split('|'); yfSave_(p[0], { id:p[1] }); }; });
  var fi=document.getElementById('yfIncF'); if(fi) fi.onsubmit=function(e){ e.preventDefault(); var n=parseInt(kfVal_('yfIncN'),10), a=yfNum_('yfIncA');
    if(!(n>0)) return kfFail_('yfIncN', t('How many students paid?')); if(!(a>0)) return kfFail_('yfIncA', t('Type an amount above zero.'));
    yfSave_('inc', { m:fi.getAttribute('data-yfm'), n:n, amt:a, months:S.yf.inc.months, into:S.yf.inc.into, date:kfVal_('yfIncD'), note:kfVal_('yfIncNote') }, function(){ S.yf.open.inc=false; }); };
  var fo=document.getElementById('yfOtherF'); if(fo) fo.onsubmit=function(e){ e.preventDefault(); var from=kfVal_('yfOthFrom').trim(), a=yfNum_('yfOthA');
    if(!from) return kfFail_('yfOthFrom', t('Where did it come from?')); if(!(a>0)) return kfFail_('yfOthA', t('Type an amount above zero.'));
    yfSave_('oinc', { from:from, amt:a, into:(S.yf.oinc||{}).into||'aba', date:kfVal_('yfOthD'), note:kfVal_('yfOthNote') }, function(){ S.yf.open.other=false; }); };
  var fe=document.getElementById('yfExpF'); if(fe) fe.onsubmit=function(e){ e.preventDefault(); var v=yfNum_('yfExpA'); if(!(v>0)) return kfFail_('yfExpA', t('Type an amount above zero.'));
    yfSave_('exp', { cat:S.yf.cat.exp, amt:v, memo:kfVal_('yfExpM'), date:kfVal_('yfExpD'), rec:kfChecked_('yfExpR') }, function(){ S.yf.open.exp=false; }); };
  P.querySelectorAll('[data-yfspf]').forEach(function(fm){ fm.onsubmit=function(e){ e.preventDefault(); var id=fm.getAttribute('data-yfspf'), v=yfNum_('yfSpA_'+id);
    if(!(v>0)) return kfFail_('yfSpA_'+id, t('Type an amount above zero.'));
    yfSave_('advSpend', { advanceId:id, cat:S.yf.cat.sp, amt:v, memo:kfVal_('yfSpM_'+id), date:kfVal_('yfSpD_'+id), rec:kfChecked_('yfSpR_'+id) }, function(){ S.yf.open['adv:'+id]=false; }); }; });
  var fs=document.getElementById('yfSentF'); if(fs) fs.onsubmit=function(e){ e.preventDefault(); var v=yfNum_('yfSentA'); if(!(v>0)) return kfFail_('yfSentA', t('Type an amount above zero.'));
    yfSave_('sent', { kind:S.yf.sk, from:S.yf.sf, amt:v, date:kfVal_('yfSentD'), for:fs.getAttribute('data-yfq') }, function(){ S.yf.open.sent=false; }); };
  var sr=document.getElementById('yfSendRent'); if(sr) sr.onclick=function(){ S.yf.open.sent=true; S.yf.sk='rent'; S.yf.sf='aba'; render(); var f=document.getElementById('yfSentF'); if(f && f.scrollIntoView) f.scrollIntoView({ block:'center' }); };
  var rs=document.getElementById('yfRentSave'); if(rs) rs.onclick=function(){ var per=yfNum_('yfRentPer'), rooms=parseInt(kfVal_('yfRentRooms'),10), days=parseInt(kfVal_('yfRentDays'),10);
    if(!(per>=0) || !(rooms>=1) || !(days>=1 && days<=7)) return showMsg(t('Check the rent, classrooms and days.'));
    yfSave_('rent', { per:per, rooms:rooms, days:days }); };
}
