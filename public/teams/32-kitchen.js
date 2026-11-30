/* ==================== Kitchen Finance (Skills Training › Culinary) — Nov 2026 ====================
   A tab of its own on Culinary's My Ministry, between Today and Our tools. Weekly, and for typing in, not reports:
     1. the week's people at breakfast, lunch and dinner — they make the week's budget (the rates and the days each meal
        is cooked come from the server, KF_RATES / KF_DAYS in api.js: breakfast $0.50, lunch and dinner $1 a person;
        breakfast and lunch Monday–Friday, dinner Monday–Saturday);
     2. what was spent against it: the grocery vendor's bill, the cash advance (the office gives it → the kitchen records
        each thing it buys → hands in the receipts and the cash left → the office checks it), and other expenses;
     3. the cook's pay ($180 a month, spread over the month day by day) and foreigner food Wednesday — new dishes we are
        trying, often bought by whoever cooks them — count only when their "Include in budget" tick is on (both off
        to start with, one setting for every week).
   Everything is in US dollars (a receipt in riel is divided by KF_RIEL). No money comes in here: it comes in through
   the office. One getKitchenFin when the tab opens (or the week changes); every change is one kitchenFinSave that
   answers with the whole week. Server: "Kitchen Finance" in api.js. */
var KF_RIEL = 4000;
var KF_CAT_NAMES = { food:'Food', water:'Water', gas:'Gas', supplies:'Supplies', transport:'Transport / delivery', other:'Other' };
var KF_MEALS = [['b','Breakfast'],['l','Lunch'],['d','Dinner']];
var KF_DAYS3 = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
S.kf = { week:'', data:null, loading:'', err:'', errKey:'', busy:false, open:{}, cat:{ adv:'food', other:'food' }, saveT:null };

function isKitchenMin_(dept, min){ return dept==='Skills Training' && min==='Culinary'; }
function kfUsd_(n){ n=Math.round((Number(n)||0)*100)/100; return '$'+n.toLocaleString('en-US',{ minimumFractionDigits:n%1?2:0, maximumFractionDigits:2 }); }
function kfAddDays_(iso, n){ var d=new Date(iso+'T00:00:00Z'); d.setUTCDate(d.getUTCDate()+n); return d.toISOString().slice(0,10); }
function kfDay_(iso){ var m=Number(iso.slice(5,7)), d=Number(iso.slice(8,10)); return d+' '+t(MONTH_SHORT[m-1]||''); }
function kfWeekNo_(monday){ return isoWeekOf(new Date(monday+'T12:00:00')); }
function kfWeekLabel_(monday){ return gpT('Week {n}',{n:kfWeekNo_(monday)})+' · '+kfDay_(monday)+' – '+kfDay_(kfAddDays_(monday,6)); }

function kfLoad_(week){
  var key=S.me.campus+'|'+(week||'');
  if(S.kf.loading===key) return;
  if(S.kf.err && S.kf.errKey===key) return;   // it failed: wait for Try again, not a redraw loop
  S.kf.loading=key; S.kf.err=''; S.kf.errKey=key;
  run('getKitchenFin',[S.auth.user,S.auth.pin,week||''],function(d){
    if(S.kf.loading!==key) return; S.kf.loading='';
    if(d && d.ok){ S.kf.data=d; S.kf.week=d.week; S.kf.campus=S.me.campus; } else S.kf.err=(d && d.err) || 'load';
    render();
  }, function(e){ S.kf.loading=''; S.kf.err=(e && e.message) || 'load'; render(); });
}
function kfHave_(){
  var D=S.kf.data;
  if(D && S.kf.campus===S.me.campus && (!S.kf.week || D.week===S.kf.week)) return true;
  kfLoad_(S.kf.week); return false;
}
function kfSave_(op, x, done){
  if(S.kf.busy) return;
  S.kf.busy=true;
  run('kitchenFinSave',[S.auth.user,S.auth.pin,S.kf.data.week,op,x||{}],function(d){
    S.kf.busy=false;
    if(d && d.ok){ S.kf.data=d; if(done) done(); render(); }
    else showMsg(KF_ERR[(d && d.err)] || t('Could not save — try again.'));
  }, function(){ S.kf.busy=false; showMsg(t('Could not save — try again.')); });
}
var KF_ERR = {};
function kfErrInit_(){ KF_ERR={ bad_amount:t('Type an amount above zero.'), no_who:t('Say who bought it.'), adv_done:t('This advance has already been handed in.'),
  no_advance:t('No cash advance has been given this week.'), not_authorized:t('Only the office can do that.'), too_many:t('That list is full for this week.'), bad_week:t('That week can’t be changed yet.') }; }

/* the week's budget and spending, worked out on the page from the week as it stands (so typing shows at once) */
function kfBudget_(D, h){
  var per=KF_MEALS.map(function(m){ var n=0; (D.days[m[0]]||[]).forEach(function(i){ n+=Number(h.byDay ? h.byDay[i][m[0]] : h[m[0]])||0; }); return { id:m[0], name:m[1], n:n, cost:n*D.rates[m[0]] }; });
  return { per:per, total:Math.round(per.reduce(function(s,x){ return s+x.cost; },0)*100)/100 };
}
function kfSum_(l){ return Math.round((l||[]).reduce(function(s,x){ return s+(Number(x.amt)||0); },0)*100)/100; }
function kfTotals_(D){
  var r=D.rec, bills=kfSum_(r.bills), cash=r.adv ? kfSum_(r.adv.items) : 0, other=kfSum_(r.other), ff=kfSum_(r.ff), budget=kfBudget_(D, r.heads).total;
  var cook=D.cook ? D.cook.total : 0, inc=D.inc || {};
  return { budget:budget, bills:bills, cash:cash, other:other, ff:ff, cook:cook, spent:Math.round((bills+cash+other+(inc.cook?cook:0)+(inc.ff?ff:0))*100)/100 };
}

function kfWeekBarHtml_(D){
  var opts=[], top=kfAddDays_(D.thisWeek, 7);
  for(var i=0;i<27;i++){ var m=kfAddDays_(top, -7*i); opts.push('<option value="'+m+'"'+(m===D.week?' selected':'')+'>'+esc(kfWeekLabel_(m))+(m===D.thisWeek?' · '+esc(t('this week')):'')+'</option>'); }
  if(opts.join('').indexOf('value="'+D.week+'"')===-1) opts.push('<option value="'+D.week+'" selected>'+esc(kfWeekLabel_(D.week))+'</option>');
  return '<div class="kfWeek" id="kfWeek"><button type="button" class="kfWkBtn" data-kfwk="-7" aria-label="'+esc(t('Last week'))+'">‹</button>'+
    '<select id="kfWeekSel" aria-label="'+esc(t('Which week'))+'">'+opts.join('')+'</select>'+
    '<button type="button" class="kfWkBtn" data-kfwk="7" aria-label="'+esc(t('Next week'))+'"'+(D.week>=top?' disabled':'')+'>›</button></div>'+
    (D.week!==D.thisWeek ? '<button type="button" class="linkbtn kfThis" id="kfThisWeek">'+esc(t('Back to this week'))+'</button>' : '');
}
function kfBudgetHtml_(D){
  var B=kfBudget_(D, D.rec.heads);
  return '<div class="kfBudget" id="kfBudget"><small>'+esc(t('Budget this week'))+'</small><div class="kfBig">'+kfUsd_(B.total)+'</div>'+
    '<div class="kfBudRows">'+B.per.map(function(x){ return '<span>'+esc(t(x.name))+'</span><span>'+esc(gpT('{n} meals × {price}',{n:x.n, price:kfUsd_(D.rates[x.id])}))+'</span><span>'+kfUsd_(x.cost)+'</span>'; }).join('')+'</div></div>';
}
function kfHeadsHtml_(D){
  var h=D.rec.heads, can=D.can.kitchen, rows;
  var span=function(id){ var ds=D.days[id]||[]; return ds.length ? KF_DAYS3[ds[0]]+'–'+KF_DAYS3[ds[ds.length-1]] : ''; };
  if(!h.byDay){
    rows=KF_MEALS.map(function(m){ var id=m[0];
      return '<div class="kfMeal"><div><b>'+esc(t(m[1]))+'</b><small>'+esc(gpT('{price} a person · {n} days ({from})',{price:kfUsd_(D.rates[id]), n:(D.days[id]||[]).length, from:t(span(id))}))+'</small></div>'+
        (can ? '<div class="kfStep"><button type="button" data-kfstep="'+id+'|-1" aria-label="'+esc(gpT('One fewer at {meal}',{meal:t(m[1])}))+'">−</button><input id="kfH_'+id+'" inputmode="numeric" data-kfhead="'+id+'" value="'+(h[id]||0)+'" aria-label="'+esc(gpT('People at {meal}',{meal:t(m[1])}))+'"><button type="button" data-kfstep="'+id+'|1" aria-label="'+esc(gpT('One more at {meal}',{meal:t(m[1])}))+'">＋</button></div>'
          : '<b class="kfNum">'+(h[id]||0)+'</b>')+'</div>'; }).join('');
  } else {
    rows='<div class="kfGridW"><table class="kfGrid"><thead><tr><th></th>'+KF_MEALS.map(function(m){ return '<th>'+esc(t(m[1]))+'</th>'; }).join('')+'</tr></thead><tbody>'+
      KF_DAYS3.map(function(d,i){ return '<tr><td>'+esc(t(d))+' '+Number(kfAddDays_(D.week,i).slice(8,10))+'</td>'+KF_MEALS.map(function(m){ var id=m[0];
        if((D.days[id]||[]).indexOf(i)===-1) return '<td class="kfOff" title="'+esc(t('Not cooked'))+'">—</td>';
        return '<td>'+(can ? '<input inputmode="numeric" data-kfcell="'+i+'|'+id+'" value="'+(h.byDay[i][id]||0)+'" aria-label="'+esc(t(m[1]))+' '+esc(t(d))+'">' : (h.byDay[i][id]||0))+'</td>'; }).join('')+'</tr>'; }).join('')+'</tbody></table></div>';
  }
  return '<section class="kfSec" id="kfPeople"><h3><span class="kfNo">1</span>'+esc(t('People this week'))+'</h3>'+
    '<p class="hint">'+esc(h.byDay ? t('How many eat at each meal, day by day.') : t('How many eat at each meal — the same number every day.'))+(D.rec.headsSaved ? '' : ' '+esc(t('Started from last week’s numbers.')))+'</p>'+rows+
    (can ? '<button type="button" class="linkbtn" id="kfByDay">'+esc(h.byDay ? t('← Same number every day') : t('Numbers change by day →'))+'</button>' : '')+'</section>';
}
function kfSumHtml_(D){
  var T=kfTotals_(D), left=T.budget-T.spent, pct=T.budget ? Math.min(100, T.spent/T.budget*100) : (T.spent?100:0);
  var today=(new Date(Date.now()+7*3600000)).toISOString().slice(0,10), gone=today<D.week ? 0 : today>kfAddDays_(D.week,6) ? 7 : (Math.round((Date.parse(today)-Date.parse(D.week))/86400000)+1);
  return '<div id="kfSum"><div class="kfBar" role="img" aria-label="'+esc(gpT('{p}% of the week’s budget spent',{p:Math.round(pct)}))+'"><i class="'+(T.spent>T.budget?'over':'')+'" style="width:'+pct+'%"></i><s style="left:'+(gone/7*100)+'%"></s></div>'+
    '<div class="kfThree"><div><small>'+esc(t('Spent'))+'</small><b>'+kfUsd_(T.spent)+'</b></div><div class="kfLeft'+(left<0?' over':'')+'"><small>'+esc(left<0 ? t('Over by') : t('Left'))+'</small><b>'+kfUsd_(Math.abs(left))+'</b></div><div><small>'+esc(t('Budget'))+'</small><b>'+kfUsd_(T.budget)+'</b></div></div>'+
    '<p class="hint">👩‍🍳 '+esc(gpT('Cook {a}',{a:kfUsd_(T.cook)}))+(D.inc && D.inc.cook ? '' : ' ('+esc(t('not counted'))+')')+' · '+esc(gpT('Groceries {a} · cash advance {b} · other {c}',{a:kfUsd_(T.bills), b:kfUsd_(T.cash), c:kfUsd_(T.other)}))+
    (T.ff ? ' · 🌍 '+esc(gpT('Foreigner food {a}',{a:kfUsd_(T.ff)}))+(D.inc && D.inc.ff ? '' : ' ('+esc(t('not counted'))+')') : '')+'</p></div>';
}
/* "Include in budget": the cook's pay and foreigner food count only when ticked — one setting for every week, both off to start with */
function kfIncHtml_(D){
  var inc=D.inc || {}, box=function(k, label){ return '<label class="kfIncBox"><input type="checkbox" data-kfinc="'+k+'"'+(inc[k]?' checked':'')+'> '+label+'</label>'; };
  return '<div class="kfInc" id="kfInc"><span>'+esc(t('Include in budget:'))+'</span>'+box('cook', '👩‍🍳 '+esc(t('Cook’s pay')))+box('ff', '🌍 '+esc(t('Foreigner food')))+'</div>';
}
/* the cook's pay: one line, the breakdown on a tap */
function kfCookHtml_(D){
  var C=D.cook || { parts:[], total:0, month:0 };
  return '<details class="kfPart kfCook" id="kfCook"'+(S.kf.cookOpen?' open':'')+'><summary class="kfPh"><h4>👩‍🍳 '+esc(t('Cook’s pay'))+'</h4><b>'+kfUsd_(C.total)+' <span class="kfChev" aria-hidden="true">▸</span></b></summary><div class="kfPb">'+
    C.parts.map(function(p){ return kfRowHtml_(esc(t(KF_MONTHS[Number(p.month.slice(5,7))-1]||'')), esc(gpT('{d} of {n} days · {amt} a month',{d:p.days, n:p.inMonth, amt:kfUsd_(C.month)})), p.amt, ''); }).join('')+
    '<p class="hint">'+esc(gpT('{amt} a month, spread day by day.',{amt:kfUsd_(C.month)}))+'</p></div></details>';
}
var KF_MONTHS=['January','February','March','April','May','June','July','August','September','October','November','December'];
function kfCatChips_(which){
  return '<div class="kfChips">'+Object.keys(KF_CAT_NAMES).map(function(id){ return '<button type="button" data-kfcat="'+which+'|'+id+'" class="'+(S.kf.cat[which]===id?'on':'')+'" aria-pressed="'+(S.kf.cat[which]===id)+'">'+esc(t(KF_CAT_NAMES[id]))+'</button>'; }).join('')+'</div>';
}
var KF_RIEL_TXT='4,000';   // KF_RIEL, written out
function kfRielHint_(){ return '<p class="hint kfRiel">'+esc(gpT('In US$. Receipt in riel? Divide by {rate} (40,000 ៛ = $10).',{rate:KF_RIEL_TXT}))+'</p>'; }
function kfRowHtml_(main, sub, amt, del){
  return '<div class="kfRow"><div>'+main+'<div class="kfSub">'+sub+'</div></div><div class="kfAmt"><b>'+kfUsd_(amt)+'</b>'+(del ? '<button type="button" class="kfDel" data-kfdel="'+del+'">'+esc(t('Delete'))+'</button>' : '')+'</div></div>';
}
function kfNoRec_(x){ return x.rec ? '' : ' · <span class="kfWarn">'+esc(t('no receipt'))+'</span>'; }
function kfPart_(id, title, right, body){ return '<div class="kfPart" id="'+id+'"><div class="kfPh"><h4>'+title+'</h4>'+right+'</div><div class="kfPb">'+body+'</div></div>'; }

function kfBillsHtml_(D){
  var r=D.rec, can=D.can.kitchen, off=D.can.office, open=S.kf.open.bill;
  var list=r.bills.map(function(b){
    var paid='<button type="button" class="kfPill '+(b.paid?'ok':'wait')+'" data-kfpaid="'+esc(b.id)+'"'+(off?'':' disabled')+'>'+esc(b.paid ? t('✓ Paid') : t('Not paid yet'))+'</button>';
    return kfRowHtml_(esc(b.vendor), esc(gpT('Bill of {date}',{date:kfDay_(b.date)}))+' · '+paid, b.amt, can ? 'bill|'+esc(b.id) : ''); }).join('');
  var form=!can ? '' : open ? '<form id="kfBillF" class="kfForm" novalidate><label>'+esc(t('Vendor'))+'<input id="kfBillV" maxlength="60" value="'+esc((r.bills[0]||{}).vendor||'')+'" placeholder="'+esc(t('Who sent the bill'))+'"></label>'+
      '<div class="kfTwo"><label>'+esc(t('Bill date'))+'<input id="kfBillD" type="date" value="'+kfAddDays_(D.week,5)+'"></label><label>'+esc(t('Total $'))+'<input id="kfBillA" inputmode="decimal" placeholder="0.00"></label></div>'+
      '<div class="kfTwo"><button type="button" class="btn ghost" data-kfclose="bill">'+esc(t('Cancel'))+'</button><button type="submit" class="btn">'+esc(t('Save bill'))+'</button></div></form>'
    : '<button type="button" class="btn ghost kfAdd" data-kfopen="bill">＋ '+esc(r.bills.length ? t('Add another bill') : t('Add this week’s grocery bill'))+'</button>';
  return kfPart_('kfBills', '🛒 '+esc(t('Grocery payment')), '<b>'+kfUsd_(kfSum_(r.bills))+'</b>', list+form+'<p class="hint">'+esc(t('The vendor adds up the week’s order and sends one bill.'))+'</p>');
}
function kfAdvHtml_(D){
  var a=D.rec.adv, can=D.can.kitchen, off=D.can.office;
  if(!a) return kfPart_('kfAdv', '💵 '+esc(t('Cash advance')), '<span class="kfPill wait">'+esc(t('None yet'))+'</span>',
    off ? '<form id="kfGiveF" class="kfForm" novalidate><label>'+esc(t('Give the kitchen $'))+'<input id="kfGiveA" inputmode="decimal" value="100"></label><button type="submit" class="btn">'+esc(t('Give cash advance'))+'</button></form>'
        : '<p class="hint">'+esc(t('No advance for this week yet. It shows here once the office gives it.'))+'</p>');
  var spent=kfSum_(a.items), left=Math.round((a.amt-spent)*100)/100, out=a.status==='out', noRec=a.items.filter(function(x){ return !x.rec; }).length;
  var pill={ out:['wait',t('Kitchen has it')], handed:['wait',t('Receipts handed in')], closed:['ok',t('Checked ✓')] }[a.status] || ['wait',''];
  var diff=a.back==null ? 0 : Math.round((left-a.back)*100)/100;
  var diffTxt=diff ? ' <span class="kfWarn">'+esc(diff>0 ? gpT('{a} short',{a:kfUsd_(diff)}) : gpT('{a} over',{a:kfUsd_(-diff)}))+'</span>' : '';
  var body='<div class="kfAdvLine"><span><b>'+kfUsd_(a.amt)+'</b> '+esc(t('given'))+'</span><span><b>'+kfUsd_(spent)+'</b> '+esc(t('spent'))+'</span><span><b class="'+(left<0?'neg':'pos')+'">'+kfUsd_(left)+'</b> '+esc(t('left'))+'</span></div>'+
    '<p class="hint">'+esc(gpT('Given by {name} on {date}.',{name:a.givenByName||'', date:kfDay_(a.given)}))+'</p>';
  if(out && can) body+='<form id="kfAdvF" class="kfForm" novalidate>'+kfCatChips_('adv')+
    '<div class="kfTwo kfAmtRow"><input id="kfAdvA" inputmode="decimal" placeholder="'+esc(t('$ amount'))+'" aria-label="'+esc(t('Amount in US dollars'))+'"><input id="kfAdvM" maxlength="80" placeholder="'+esc(t('What (optional)'))+'" aria-label="'+esc(t('What was bought'))+'"></div>'+kfRielHint_()+
    '<label class="kfChk"><input type="checkbox" id="kfAdvR" checked> '+esc(t('Got a receipt'))+'</label><button type="submit" class="btn kfGo">'+esc(t('Add'))+'</button></form>';
  body+=a.items.slice().reverse().map(function(x){ return kfRowHtml_(esc(t(KF_CAT_NAMES[x.cat]||'Other'))+(x.memo ? ' · '+esc(x.memo) : ''), esc(kfDay_(x.date))+kfNoRec_(x), x.amt, out && can ? 'adv|'+esc(x.id) : ''); }).join('');
  if(out && can){
    if(noRec) body+='<p class="kfWarn">'+esc(gpT('{n} without a receipt.',{n:noRec}))+'</p>';
    body+='<form id="kfHandF" class="kfForm kfHand" novalidate><label>'+esc(t('Cash giving back $'))+'<input id="kfHandB" inputmode="decimal" value="'+Math.max(0,left)+'"></label><button type="submit" class="btn">'+esc(t('Hand in receipts'))+'</button></form>';
  } else if(out) body+='<p class="hint">'+esc(t('The kitchen is spending it. It comes to you to check once the receipts are handed in.'))+'</p>';
  if(a.status==='handed') body+='<p class="hint">'+esc(gpT('{cash} cash and {n} receipts handed in.',{cash:kfUsd_(a.back), n:a.items.length}))+(diffTxt || ' '+esc(t('It adds up.')))+'</p>'+
    (off ? '<div class="kfTwo"><button type="button" class="btn ghost" id="kfReopen">'+esc(t('Send back'))+'</button><button type="button" class="btn" id="kfCheck">'+esc(t('✓ Checked'))+'</button></div>' : '<p class="hint">'+esc(t('Waiting for the office to check it.'))+'</p>');
  if(a.status==='closed') body+='<p class="hint">'+esc(gpT('Checked {date} by {name} · {cash} cash came back.',{date:kfDay_(a.checked||a.given), name:a.checkedByName||'', cash:kfUsd_(a.back)}))+diffTxt+'</p>';
  return kfPart_('kfAdv', '💵 '+esc(t('Cash advance')), '<span class="kfPill '+pill[0]+'">'+esc(pill[1])+'</span>', body);
}
function kfFfHtml_(D){
  var r=D.rec, can=D.can.kitchen, open=S.kf.open.ff;
  var body=(can ? '<label>'+esc(gpT('Dish on {date}',{date:kfDay_(kfAddDays_(D.week,2))}))+'<input id="kfDish" maxlength="60" value="'+esc(r.dish||'')+'" placeholder="'+esc(t('e.g. Mexican tacos'))+'"></label>'
      : (r.dish ? '<p><b>'+esc(r.dish)+'</b></p>' : ''))+
    r.ff.slice().reverse().map(function(x){ return kfRowHtml_(esc(x.memo || t('Foreigner food')), esc(kfDay_(x.date))+' · '+esc(gpT('bought by {name}',{name:x.who}))+kfNoRec_(x), x.amt, can ? 'ff|'+esc(x.id) : ''); }).join('')+
    (!r.ff.length ? '<p class="hint">'+esc(t('Nothing bought for it yet.'))+'</p>' : '');
  if(can) body+=open ? '<form id="kfFfF" class="kfForm" novalidate><div class="kfTwo kfAmtRow"><input id="kfFfA" inputmode="decimal" placeholder="'+esc(t('$ amount'))+'" aria-label="'+esc(t('Amount in US dollars'))+'"><input id="kfFfW" maxlength="40" placeholder="'+esc(t('Bought by'))+'" aria-label="'+esc(t('Bought by'))+'"></div>'+
      '<input id="kfFfM" maxlength="80" placeholder="'+esc(t('What (e.g. cheese, tortillas)'))+'" aria-label="'+esc(t('What was bought'))+'">'+kfRielHint_()+
      '<label class="kfChk"><input type="checkbox" id="kfFfR" checked> '+esc(t('Got a receipt'))+'</label>'+
      '<div class="kfTwo"><button type="button" class="btn ghost" data-kfclose="ff">'+esc(t('Cancel'))+'</button><button type="submit" class="btn">'+esc(t('Add'))+'</button></div></form>'
    : '<button type="button" class="btn ghost kfAdd" data-kfopen="ff">＋ '+esc(t('Add a foreigner food expense'))+'</button>';
  body+='<p class="hint">'+esc(t('Separate from the cash advance — often bought by whoever is cooking it.'))+'</p>';
  return kfPart_('kfFf', '🌍 '+esc(t('Foreigner food Wednesday')), '<b>'+kfUsd_(kfSum_(r.ff))+'</b>', body);
}
function kfOtherHtml_(D){
  var r=D.rec, can=D.can.kitchen, open=S.kf.open.other;
  var body=r.other.slice().reverse().map(function(x){ return kfRowHtml_(esc(t(KF_CAT_NAMES[x.cat]||'Other'))+(x.memo ? ' · '+esc(x.memo) : ''), esc(kfDay_(x.date))+(x.where ? ' · '+esc(x.where) : '')+kfNoRec_(x), x.amt, can ? 'other|'+esc(x.id) : ''); }).join('');
  if(!r.other.length) body+='<p class="hint">'+esc(t('Nothing else this week.'))+'</p>';
  if(can) body+=open ? '<form id="kfOtherF" class="kfForm" novalidate>'+kfCatChips_('other')+
      '<div class="kfTwo kfAmtRow"><input id="kfOtherA" inputmode="decimal" placeholder="'+esc(t('$ amount'))+'" aria-label="'+esc(t('Amount in US dollars'))+'"><input id="kfOtherM" maxlength="80" placeholder="'+esc(t('What (optional)'))+'" aria-label="'+esc(t('What was bought'))+'"></div>'+
      '<input id="kfOtherW" maxlength="60" placeholder="'+esc(t('Paid how or by whom (optional)'))+'" aria-label="'+esc(t('Paid how or by whom'))+'">'+kfRielHint_()+
      '<label class="kfChk"><input type="checkbox" id="kfOtherR" checked> '+esc(t('Got a receipt'))+'</label>'+
      '<div class="kfTwo"><button type="button" class="btn ghost" data-kfclose="other">'+esc(t('Cancel'))+'</button><button type="submit" class="btn">'+esc(t('Add'))+'</button></div></form>'
    : '<button type="button" class="btn ghost kfAdd" data-kfopen="other">＋ '+esc(t('Add an other expense'))+'</button>';
  body+='<p class="hint">'+esc(t('Kitchen expenses not paid from the cash advance. These count towards the budget.'))+'</p>';
  return kfPart_('kfOther', '🧾 '+esc(t('Other expenses')), '<b>'+kfUsd_(kfSum_(r.other))+'</b>', body);
}
function kfPaneHtml_(){
  kfErrInit_();
  if(!kfHave_()){
    if(S.kf.err) return '<div class="card"><p class="sub" style="margin:0 0 8px">⚠️ '+esc(S.kf.err==='not_authorized' ? t('Kitchen Finance is for the kitchen and the office.') : t('Couldn’t load Kitchen Finance.'))+'</p><button class="btn ghost" id="kfRetry">'+esc(t('Try again'))+'</button></div>';
    return '<div class="card"><p class="sub" style="margin:0">'+esc(t('Loading…'))+'</p></div>';
  }
  var D=S.kf.data;
  return '<div class="kfPane" id="kfPane">'+kfWeekBarHtml_(D)+kfBudgetHtml_(D)+kfHeadsHtml_(D)+
    '<section class="kfSec" id="kfSpend"><h3><span class="kfNo">2</span>'+esc(t('Spending'))+'</h3>'+kfIncHtml_(D)+kfSumHtml_(D)+kfCookHtml_(D)+kfBillsHtml_(D)+kfAdvHtml_(D)+kfFfHtml_(D)+kfOtherHtml_(D)+'</section></div>';
}

/* after typing a number of people: the budget and the bar follow at once, without a redraw (the box keeps its focus);
   the save goes 700 ms after the last change */
function kfHeadsChanged_(){
  var D=S.kf.data, b=document.getElementById('kfBudget'), s=document.getElementById('kfSum');
  if(b) b.outerHTML=kfBudgetHtml_(D); if(s) s.outerHTML=kfSumHtml_(D);
  clearTimeout(S.kf.saveT);
  S.kf.saveT=setTimeout(function(){ var h=D.rec.heads, wk=D.week;
    run('kitchenFinSave',[S.auth.user,S.auth.pin,wk,'heads',h],function(d){
      if(!(d && d.ok)){ showMsg(t('Could not save — try again.')); return; }
      if(S.kf.data && S.kf.data.week===wk){ S.kf.data.rec.headsSaved=true; S.kf.data.can=d.can; }
    }, function(){ showMsg(t('Could not save — try again.')); });
  }, 700);
}
function kfFail_(id, msg){ var el=document.getElementById(id); if(!el) return; var f=el.closest('form'), w=f.querySelector('.kfFormErr');
  if(!w){ w=document.createElement('p'); w.className='kfWarn kfFormErr'; f.insertBefore(w, f.querySelector('button[type=submit]').closest('.kfTwo') || f.querySelector('button[type=submit]')); }
  w.textContent=msg; el.focus(); }
function kfNum_(id){ var el=document.getElementById(id); return el ? parseFloat(String(el.value).replace(/[$,\s]/g,'')) : NaN; }
function kfVal_(id){ var el=document.getElementById(id); return el ? el.value.trim() : ''; }
function kfChecked_(id){ var el=document.getElementById(id); return !el || el.checked; }

function bindKf_(){
  var P=document.getElementById('kfPane');
  var rt=document.getElementById('kfRetry'); if(rt) rt.onclick=function(){ S.kf.err=''; S.kf.errKey=''; render(); };
  if(!P) return;
  var D=S.kf.data, h=D.rec.heads;
  var go=function(week){ S.kf.week=week; S.kf.open={}; render(); };
  var sel=document.getElementById('kfWeekSel'); if(sel) sel.onchange=function(){ go(sel.value); };
  var tw=document.getElementById('kfThisWeek'); if(tw) tw.onclick=function(){ go(D.thisWeek); };
  P.querySelectorAll('[data-kfwk]').forEach(function(b){ b.onclick=function(){ go(kfAddDays_(D.week, Number(b.getAttribute('data-kfwk')))); }; });
  P.querySelectorAll('[data-kfstep]').forEach(function(b){ b.onclick=function(){ var p=b.getAttribute('data-kfstep').split('|'), id=p[0];
    h[id]=Math.max(0,(Number(h[id])||0)+Number(p[1])); var inp=document.getElementById('kfH_'+id); if(inp) inp.value=h[id]; kfHeadsChanged_(); }; });
  P.querySelectorAll('[data-kfhead]').forEach(function(inp){ inp.oninput=function(){ h[inp.getAttribute('data-kfhead')]=Math.max(0, parseInt(inp.value,10)||0); kfHeadsChanged_(); }; });
  P.querySelectorAll('[data-kfcell]').forEach(function(inp){ inp.oninput=function(){ var p=inp.getAttribute('data-kfcell').split('|'); h.byDay[p[0]][p[1]]=Math.max(0, parseInt(inp.value,10)||0); kfHeadsChanged_(); }; });
  var bd=document.getElementById('kfByDay'); if(bd) bd.onclick=function(){
    if(h.byDay){ KF_MEALS.forEach(function(m){ var ds=D.days[m[0]]||[]; h[m[0]]=ds.length ? Math.round(ds.reduce(function(s,i){ return s+(Number(h.byDay[i][m[0]])||0); },0)/ds.length) : 0; }); h.byDay=null; }
    else h.byDay=KF_DAYS3.map(function(){ return { b:h.b, l:h.l, d:h.d }; });
    render(); kfHeadsChanged_(); };
  P.querySelectorAll('[data-kfcat]').forEach(function(b){ b.onclick=function(){ var p=b.getAttribute('data-kfcat').split('|'); S.kf.cat[p[0]]=p[1];
    b.parentNode.querySelectorAll('[data-kfcat]').forEach(function(x){ var on=x===b; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on); }); }; });
  P.querySelectorAll('[data-kfopen]').forEach(function(b){ b.onclick=function(){ var k=b.getAttribute('data-kfopen'); S.kf.open[k]=true; render(); var f=document.querySelector('#kf'+({bill:'BillA', ff:'FfA', other:'OtherA'})[k]); if(f) f.focus(); }; });
  P.querySelectorAll('[data-kfclose]').forEach(function(b){ b.onclick=function(){ S.kf.open[b.getAttribute('data-kfclose')]=false; render(); }; });
  P.querySelectorAll('[data-kfpaid]').forEach(function(b){ b.onclick=function(){ var id=b.getAttribute('data-kfpaid'), bill=D.rec.bills.filter(function(x){ return x.id===id; })[0]; if(bill) kfSave_('billPaid', { id:id, paid:!bill.paid }); }; });
  P.querySelectorAll('[data-kfdel]').forEach(function(b){ b.onclick=function(){
    if(!b.getAttribute('data-sure')){ b.setAttribute('data-sure','1'); b.textContent=t('Tap again to delete'); b.classList.add('sure'); return; }
    var p=b.getAttribute('data-kfdel').split('|'); kfSave_({ bill:'billDel', adv:'advItemDel', ff:'ffDel', other:'otherDel' }[p[0]], { id:p[1] }); }; });
  var dish=document.getElementById('kfDish'); if(dish) dish.onchange=function(){ kfSave_('dish', { text:dish.value.trim() }); };
  var f;
  if((f=document.getElementById('kfBillF'))) f.onsubmit=function(e){ e.preventDefault(); var v=kfNum_('kfBillA'); if(!(v>0)) return kfFail_('kfBillA', t('Type the bill’s total.'));
    kfSave_('bill', { vendor:kfVal_('kfBillV'), date:kfVal_('kfBillD'), amt:v }, function(){ S.kf.open.bill=false; }); };
  if((f=document.getElementById('kfGiveF'))) f.onsubmit=function(e){ e.preventDefault(); var v=kfNum_('kfGiveA'); if(!(v>0)) return kfFail_('kfGiveA', t('Type an amount above zero.')); kfSave_('advGive', { amt:v }); };
  if((f=document.getElementById('kfAdvF'))) f.onsubmit=function(e){ e.preventDefault(); var v=kfNum_('kfAdvA'); if(!(v>0)) return kfFail_('kfAdvA', t('Type an amount above zero.'));
    kfSave_('advItem', { cat:S.kf.cat.adv, amt:v, memo:kfVal_('kfAdvM'), rec:kfChecked_('kfAdvR') }); };
  if((f=document.getElementById('kfHandF'))) f.onsubmit=function(e){ e.preventDefault(); var v=kfNum_('kfHandB'); if(!(v>=0)) return kfFail_('kfHandB', t('Type the cash you’re giving back (0 if none).')); kfSave_('advHand', { back:v }); };
  if((f=document.getElementById('kfFfF'))) f.onsubmit=function(e){ e.preventDefault(); var v=kfNum_('kfFfA'); if(!(v>0)) return kfFail_('kfFfA', t('Type an amount above zero.'));
    if(!kfVal_('kfFfW')) return kfFail_('kfFfW', t('Say who bought it.'));
    kfSave_('ff', { amt:v, who:kfVal_('kfFfW'), memo:kfVal_('kfFfM'), rec:kfChecked_('kfFfR') }, function(){ S.kf.open.ff=false; }); };
  if((f=document.getElementById('kfOtherF'))) f.onsubmit=function(e){ e.preventDefault(); var v=kfNum_('kfOtherA'); if(!(v>0)) return kfFail_('kfOtherA', t('Type an amount above zero.'));
    kfSave_('other', { cat:S.kf.cat.other, amt:v, memo:kfVal_('kfOtherM'), where:kfVal_('kfOtherW'), rec:kfChecked_('kfOtherR') }, function(){ S.kf.open.other=false; }); };
  P.querySelectorAll('[data-kfinc]').forEach(function(b){ b.onchange=function(){ var k=b.getAttribute('data-kfinc'), x={}; x[k]=b.checked; D.inc=D.inc||{}; D.inc[k]=b.checked; render(); kfSave_('inc', x); }; });
  var cookD=document.getElementById('kfCook'); if(cookD) cookD.ontoggle=function(){ S.kf.cookOpen=cookD.open; };
  var ck=document.getElementById('kfCheck'); if(ck) ck.onclick=function(){ kfSave_('advClose', {}); };
  var ro=document.getElementById('kfReopen'); if(ro) ro.onclick=function(){ kfSave_('advReopen', {}); };
}
