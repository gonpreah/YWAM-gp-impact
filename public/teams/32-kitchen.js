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
   Dec 2026: five parts — Overview · Budget · Expenses · Advances · Stats. Grocery bills are logged when the office pays them (no
   "paid" state); the advances are the ones the Finance office gives in the finance tool on the Kitchen fund (it settles them there),
   the kitchen logging what it spends from each, and a settled advance's spends count in Expenses in the week they were bought.
   The old in-tool cash advance still shows for a week that has one. Stats: month, quarter, year or dates of your own.
   Everything is in US dollars (a receipt in riel is divided by KF_RIEL). No money comes in here: it comes in through
   the office. One getKitchenFin when the tab opens (or the week changes); every change is one kitchenFinSave that
   answers with the whole week. Server: "Kitchen Finance" in api.js. */
var KF_RIEL = 4000;
var KF_CAT_NAMES = { food:'Food', water:'Water', gas:'Gas', supplies:'Supplies', transport:'Transport / delivery', other:'Other' };
var KF_MEALS = [['b','Breakfast'],['l','Lunch'],['d','Dinner']];
var KF_DAYS3 = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
S.kf = { week:'', data:null, loading:'', err:'', errKey:'', busy:false, open:{}, cat:{ adv:'food', other:'food', sp:'food' }, sub:'over', saveT:null };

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
    if(d && d.ok){ if(!d.here && S.kf.data && S.kf.data.week===d.week) d.here=S.kf.data.here; S.kf.data=d; if(done) done(); render(); }
    else showMsg(KF_ERR[(d && d.err)] || t('Could not save — try again.'));
  }, function(){ S.kf.busy=false; showMsg(t('Could not save — try again.')); });
}
var KF_ERR = {};
function kfErrInit_(){ KF_ERR={ bad_amount:t('Type an amount above zero.'), no_who:t('Say who bought it.'), adv_done:t('This advance has already been handed in.'),
  no_advance:t('No cash advance has been given this week.'), settled:t('The office has settled that advance — it can’t change now.'), not_found:t('That isn’t there any more — pull down to refresh.'), not_authorized:t('Only the office can do that.'), too_many:t('That list is full for this week.'), bad_week:t('That week can’t be changed yet.') }; }

/* the week's budget and spending, worked out on the page from the week as it stands (so typing shows at once) */
function kfBudget_(D, h){
  var per=KF_MEALS.map(function(m){ var n=0; (D.days[m[0]]||[]).forEach(function(i){ n+=Number(h.byDay ? h.byDay[i][m[0]] : h[m[0]])||0; }); return { id:m[0], name:m[1], n:n, cost:n*D.rates[m[0]] }; });
  return { per:per, total:Math.round(per.reduce(function(s,x){ return s+x.cost; },0)*100)/100 };
}
function kfSum_(l){ return Math.round((l||[]).reduce(function(s,x){ return s+(Number(x.amt)||0); },0)*100)/100; }
function kfTotals_(D){
  var r=D.rec, bills=kfSum_(r.bills), old=r.adv ? kfSum_(r.adv.items) : 0, fa=kfSum_(D.fromAdv), other=kfSum_(r.other), ff=kfSum_(r.ff), budget=kfBudget_(D, r.heads).total;
  var cook=D.cook ? D.cook.total : 0, inc=D.inc || {}, cash=Math.round((old+fa)*100)/100;
  return { budget:budget, bills:bills, cash:cash, other:other, ff:ff, cook:cook, spent:Math.round((bills+cash+other+(inc.cook?cook:0)+(inc.ff?ff:0))*100)/100 };
}
/* the page in five parts (Dec 2026): Overview · Budget · Expenses · Advances · Stats */
var KF_SUBS=[['over','📊','Overview'],['bud','📋','Budget'],['exp','🧾','Expenses'],['adv','💵','Advances'],['stats','📈','Stats']];
function kfAdvOpen_(D){ return (D.advances||[]).filter(function(a){ return !a.settled; }); }
function kfSubsHtml_(D){
  var n=kfAdvOpen_(D).length;
  return '<div class="kfSubs" id="kfSubs" role="tablist">'+KF_SUBS.map(function(x){ var on=(S.kf.sub||'over')===x[0];
    return '<button type="button" role="tab" data-kfsub="'+x[0]+'" class="'+(on?'on':'')+'" aria-selected="'+on+'"><span aria-hidden="true">'+x[1]+'</span> '+esc(t(x[2]))+(x[0]==='adv'&&n?' · '+n:'')+'</button>'; }).join('')+'</div>';
}
function kfTile_(lbl, v, sub, cls){ return '<div class="kfTile '+(cls||'')+'"><span>'+esc(lbl)+'</span><b>'+v+'</b>'+(sub?'<small>'+sub+'</small>':'')+'</div>'; }
/* the advance money still out, Cash and ABA each on its own line (the dashboards' advance tile) */
function kfAdvSplitHtml_(open){
  var part=function(aba){ var l=open.filter(function(a){ return (a.kind==='aba')===aba; }); return { n:l.length, v:l.reduce(function(s,a){ return s+(a.amt-a.spent); },0) }; };
  var c=part(false), b=part(true);
  return '<span class="kfAdvSplit"><span data-advsplit="cash">💵 '+esc(t('Cash'))+' <b>'+kfUsd_(c.v)+'</b> · '+esc(gpT('{n} out now',{n:c.n}))+'</span>'+
    '<span data-advsplit="aba">🏦 ABA <b>'+kfUsd_(b.v)+'</b> · '+esc(gpT('{n} out now',{n:b.n}))+'</span></span>';
}
function kfBarsHtml_(rows, id){
  var mx=Math.max.apply(null, [1].concat(rows.map(function(r){ return r[1]; })));
  return '<div class="kfBars"'+(id?' id="'+id+'"':'')+'>'+rows.map(function(r){ return '<div class="kfBarRow"><span>'+r[0]+'</span><div class="kfTr"><i style="width:'+(r[1]/mx*100)+'%"></i></div><span class="kfV">'+kfUsd_(r[1])+'</span></div>'; }).join('')+'</div>';
}
/* budget against spending, one row a week or a month: bar = spent, the dark line = the budget */
function kfVsHtml_(rows, id){
  var mx=Math.max.apply(null, [1].concat(rows.map(function(r){ return Math.max(r.b, r.s); })));
  return '<div class="kfBars kfVs" id="'+id+'">'+rows.map(function(r){ var o=r.s>r.b;
    return '<div class="kfBarRow" data-kfvs="'+esc(r.key||'')+'"><span>'+esc(r.lbl)+'</span><div class="kfTr"><i class="'+(o?'over':'')+'" style="width:'+(r.s/mx*100)+'%"></i><b style="left:calc('+(r.b/mx*100)+'% - 1px)"></b></div><span class="kfV'+(o?' neg':'')+'">'+(o?'+':'−')+kfUsd_(Math.abs(r.b-r.s))+'</span></div>'; }).join('')+'</div>'+
    '<p class="hint">'+esc(t('Bar = spent, dark line = the budget, figure = under (−) or over (+).'))+'</p>';
}
function kfWhere_(row, inc){
  var out=[['🛒 '+esc(t('Grocery bills')), row.g]];
  Object.keys(row.cats||{}).forEach(function(c){ out.push([esc(t(KF_CAT_NAMES[c]||'Other')), row.cats[c]]); });
  if(inc.cook) out.push(['👩‍🍳 '+esc(t('Cook’s pay')), row.cook]);
  if(inc.ff) out.push(['🌍 '+esc(t('Foreigner food')), row.ff]);
  return out.filter(function(x){ return x[1]>0; }).sort(function(x,y){ return y[1]-x[1]; });
}
function kfHistRow_(D, wk){
  var r=(D.hist||[]).filter(function(h){ return h.week===wk; })[0];
  return r || { week:wk, budget:0, meals:0, g:0, a:0, o:0, ff:0, cook:0, cats:{}, spent:0 };
}
function kfSpentOf_(h, inc){ return Math.round((h.g+h.a+h.o+(inc.cook?h.cook:0)+(inc.ff?h.ff:0))*100)/100; }
function kfOverHtml_(D){
  var T=kfTotals_(D), inc=D.inc||{}, out=kfAdvOpen_(D), cash=out.reduce(function(s,a){ return s+(a.amt-a.spent); },0);
  var B=kfBudget_(D, D.rec.heads), meals=B.per.reduce(function(s,x){ return s+x.n; },0);
  var row=Object.assign({}, kfHistRow_(D, D.week), { g:T.bills, o:T.other, ff:T.ff });
  var h='<div class="kfTiles" id="kfTiles">'+kfTile_(t('Budget'), kfUsd_(T.budget), esc(gpT('{n} meals this week',{n:meals})))+kfTile_(t('Spent'), kfUsd_(T.spent))+
    kfTile_(T.spent>T.budget ? t('Over') : t('Left'), kfUsd_(Math.abs(T.budget-T.spent)), '', T.spent>T.budget?'bad':'good')+
    kfTile_(t('Out on advances'), kfUsd_(cash), kfAdvSplitHtml_(out))+'</div>';
  var where=kfWhere_(row, inc);
  h+='<section class="kfCard"><h3>'+esc(t('Where it went this week'))+'</h3>'+(where.length ? kfBarsHtml_(where, 'kfWhere') : '<p class="hint" id="kfWhere">'+esc(t('Nothing spent yet this week.'))+'</p>')+
    (!inc.ff && T.ff ? '<p class="hint">'+esc(gpT('Foreigner food ({a}) isn’t counted against the budget — change that on Budget.',{a:kfUsd_(T.ff)}))+'</p>' : '')+'</section>';
  var wks=(D.hist||[]).filter(function(x){ return x.week<D.week; }).slice(-5).map(function(x){ return { key:x.week, lbl:kfDay_(x.week), b:x.budget, s:kfSpentOf_(x, inc) }; });
  wks.push({ key:D.week, lbl:kfDay_(D.week)+(D.week===D.thisWeek?' · '+t('so far'):''), b:T.budget, s:T.spent });
  h+='<section class="kfCard"><h3>'+esc(t('Budget and spending, last 6 weeks'))+'</h3>'+kfVsHtml_(wks, 'kfLast6')+'</section>';
  return kfSumHtml_(D)+h;
}
function kfBudPageHtml_(D){
  var r=D.rates, money=function(n){ return kfUsd_(n); };
  return kfHeadsHtml_(D)+kfBudgetHtml_(D)+
    '<section class="kfCard"><h3>'+esc(t('Also count against the budget'))+'</h3>'+kfIncHtml_(D)+kfCookHtml_(D)+'<p class="hint">'+esc(t('One setting for every week. The finance office sees the same.'))+'</p></section>'+
    '<section class="kfCard"><h3>'+esc(t('Rates'))+'</h3><p class="hint" id="kfRates">'+esc(gpT('Breakfast {b} a person (Mon–Fri) · Lunch {l} (Mon–Fri) · Dinner {d} (Mon–Sat).',{b:money(r.b), l:money(r.l), d:money(r.d)}))+'</p></section>';
}
function kfFromAdvHtml_(D){
  var l=D.fromAdv||[]; if(!l.length) return '';
  return kfPart_('kfFromAdv', '✅ '+esc(t('From settled advances')), '<b>'+kfUsd_(kfSum_(l))+'</b>',
    l.map(function(x){ return kfRowHtml_(esc(t(KF_CAT_NAMES[x.cat]||'Other'))+(x.memo ? ' · '+esc(x.memo) : ''), esc(kfDay_(x.date))+kfNoRec_(x), x.amt, ''); }).join('')+
    '<p class="hint">'+esc(t('Once the office settles an advance, what was logged on it counts here, in the week it was bought.'))+'</p>');
}
function kfExpPageHtml_(D){
  var T=kfTotals_(D), r=D.rec, miss=r.bills.filter(function(x){ return x.inv===false; }).length+r.other.filter(function(x){ return !x.rec; }).length+r.ff.filter(function(x){ return !x.rec; }).length;
  return '<section class="kfSec" id="kfSpend"><div class="kfTiles two">'+kfTile_(t('Spent this week'), kfUsd_(T.spent))+kfTile_(t('Receipts missing'), String(miss), '', miss?'bad':'good')+'</div>'+
    kfBillsHtml_(D)+kfOtherHtml_(D)+kfFfHtml_(D)+kfFromAdvHtml_(D)+(r.adv ? kfAdvHtml_(D) : '')+'</section>';
}
/* ---- the advances the finance office gives the kitchen in the finance tool (fund "Kitchen") ---- */
/* ---- A spend logged on an advance: change it or delete it (Dec 2026, Uriah: "if they make a mistake they can edit it or
   delete it"), shared by Kitchen, Hospitality and YDC Finance. p is the page's prefix (kf / hf / yf): S[p].open['adv:<id>']
   is true for a new spend and 'e:<spendId>' while one is being changed; the form is data-<p>spf="<advId>" with data-spid.
   A spend may take the advance over what was given — the person's own money, or the exchange rate; the office sorts it out. */
function advSpRowHtml_(p, a, x, can, catName, tick){
  var ed=S[p].open['adv:'+a.id]==='e:'+x.id;
  return '<div class="kfRow'+(ed?' editing':'')+'" data-advsprow="'+esc(a.id)+'|'+esc(x.id)+'"><div>'+esc(catName)+(x.memo?' · '+esc(x.memo):'')+'<div class="kfSub">'+esc(kfDay_(x.date))+tick+'</div></div>'+
    '<div class="kfAmt"><b>'+kfUsd_(x.amt)+'</b>'+(can ? '<span class="advSpBtns"><button type="button" class="kfDel" data-'+p+'spedit="'+esc(a.id)+'|'+esc(x.id)+'">'+esc(t('Edit'))+'</button>'+
      '<button type="button" class="kfDel" data-'+p+'spdel="'+esc(a.id)+'|'+esc(x.id)+'">'+esc(t('Delete'))+'</button></span>' : '')+'</div></div>';
}
function advSpFormHtml_(p, a, chips, today, extra){
  var st=S[p].open['adv:'+a.id], eid=typeof st==='string' && st.indexOf('e:')===0 ? st.slice(2) : '';
  var x=eid ? (a.spends||[]).filter(function(r){ return r.id===eid; })[0] : null, id=esc(a.id);
  return '<form class="kfForm kfSpF" data-'+p+'spf="'+id+'"'+(x?' data-spid="'+esc(x.id)+'"':'')+' novalidate>'+(x ? '<h4 class="advSpEditH">✏️ '+esc(t('Change this spend'))+'</h4>' : '')+chips+
    '<div class="kfTwo kfAmtRow"><input id="'+p+'SpA_'+id+'" inputmode="decimal" placeholder="'+esc(t('$ amount'))+'" aria-label="'+esc(t('Amount in US dollars'))+'" value="'+(x?esc(String(x.amt)):'')+'"><input id="'+p+'SpM_'+id+'" maxlength="80" placeholder="'+esc(t('What (optional)'))+'" aria-label="'+esc(t('What was bought'))+'" value="'+(x?esc(x.memo||''):'')+'"></div>'+
    '<div class="kfTwo"><label>'+esc(t('Day'))+'<input type="date" id="'+p+'SpD_'+id+'" value="'+esc(x?x.date:today)+'" max="'+esc(today)+'"></label><label class="kfChk"><input type="checkbox" id="'+p+'SpR_'+id+'"'+(!x||x.rec?' checked':'')+'> '+esc(t('Got a receipt'))+'</label></div>'+(extra||'')+
    '<div class="kfTwo"><button type="button" class="btn ghost" data-'+p+'close="adv:'+id+'">'+esc(t('Cancel'))+'</button><button type="submit" class="btn">'+esc(x?t('Save'):t('Add'))+'</button></div></form>';
}
function advSpOverHint_(left, aba){
  return left<0 ? gpT('You’ve spent {a} more than the advance.',{a:kfUsd_(-left)})+' '+t('That’s fine — your own money or the exchange rate. The finance office sorts it out when they settle it.')
    : aba ? gpT('Bring the receipts to the finance office; the {a} left stays in the joint ABA until they settle it.',{a:kfUsd_(left)}) : gpT('Bring the receipts and the {a} left over to the finance office.',{a:kfUsd_(left)});
}
function advSpBind_(P, p, save){
  P.querySelectorAll('[data-'+p+'spedit]').forEach(function(b){ b.onclick=function(){ var q=b.getAttribute('data-'+p+'spedit').split('|');
    var a=((S[p].data||{}).advances||[]).filter(function(r){ return r.id===q[0]; })[0], x=a && (a.spends||[]).filter(function(r){ return r.id===q[1]; })[0];
    if(!x) return; S[p].open['adv:'+q[0]]='e:'+q[1]; if(x.cat) S[p].cat.sp=x.cat; render();
    var f=document.getElementById(p+'SpA_'+q[0]); if(f){ if(f.scrollIntoView) f.scrollIntoView({ block:'center' }); f.focus(); } }; });
  P.querySelectorAll('[data-'+p+'spdel]').forEach(function(b){ b.onclick=function(){
    if(!b.getAttribute('data-sure')){ b.setAttribute('data-sure','1'); b.textContent=t('Tap again to delete'); b.classList.add('sure'); return; }
    var q=b.getAttribute('data-'+p+'spdel').split('|'); save('advSpendDel', { advanceId:q[0], id:q[1] }, function(){ if(S[p].open['adv:'+q[0]]==='e:'+q[1]) S[p].open['adv:'+q[0]]=false; }); }; });
  P.querySelectorAll('[data-'+p+'spf]').forEach(function(fm){ fm.onsubmit=function(e){ e.preventDefault(); var id=fm.getAttribute('data-'+p+'spf'), v=kfNum_(p+'SpA_'+id);
    if(!(v>0)) return kfFail_(p+'SpA_'+id, t('Type an amount above zero.'));
    var o={ advanceId:id, cat:S[p].cat.sp, amt:v, memo:kfVal_(p+'SpM_'+id), date:kfVal_(p+'SpD_'+id), rec:kfChecked_(p+'SpR_'+id) }, sid=fm.getAttribute('data-spid'); if(sid) o.id=sid;
    save('advSpend', o, function(){ S[p].open['adv:'+id]=false; }); }; });
}
/* a cash advance is handed over in cash; an ABA advance is sent to a joint ABA (e.g. the Kitchen joint ABA) — the finance tool says which */
function kfAdvAba_(a){ return a && a.kind==='aba'; }
function kfAdvTitle_(a){ return kfAdvAba_(a) ? gpT('{a} ABA advance',{a:kfUsd_(a.amt)}) : gpT('{a} cash advance',{a:kfUsd_(a.amt)}); }
function kfAdvCardHtml_(D, a){
  var can=D.can.kitchen, left=Math.round((a.amt-a.spent)*100)/100, pct=a.amt ? Math.min(100, a.spent/a.amt*100) : 0, noRec=a.spends.filter(function(x){ return !x.rec; }).length;
  var days=Math.max(0, Math.round((Date.parse(D.thisWeek)+((new Date(Date.now()+7*3600000)).getUTCDay()+6)%7*864e5-Date.parse(a.date))/864e5));
  var h='<div class="kfCard kfAdvCard'+(kfAdvAba_(a)?' aba':'')+'" data-kfadv="'+esc(a.id)+'" data-kfadvkind="'+(kfAdvAba_(a)?'aba':'cash')+'"><h3>'+(kfAdvAba_(a)?'🏦 ':'💵 ')+esc(kfAdvTitle_(a))+'</h3>'+
    '<p class="hint">🔗 '+esc(t('From the finance tool'))+(kfAdvAba_(a)&&a.to?' · '+esc(gpT('sent to {to}',{to:a.to})):'')+' · '+esc(a.who)+' · '+esc(gpT('given {date}',{date:kfDay_(a.date)}))+' · '+esc(gpT('{n} days out',{n:days}))+'</p>'+
    (a.memo ? '<p class="kfMemo">“'+esc(a.memo)+'”</p>' : '')+
    '<div class="kfSum3"><div><span>'+esc(t('Advanced'))+'</span><b>'+kfUsd_(a.amt)+'</b></div><div><span>'+esc(t('Spent'))+'</span><b>'+kfUsd_(a.spent)+'</b></div><div class="'+(left<0?'over':'left')+'"><span>'+esc(left<0?t('Over'):t('Left over'))+'</span><b>'+kfUsd_(Math.abs(left))+'</b></div></div>'+
    '<div class="kfBar"><i class="'+(left<0?'over':'')+'" style="width:'+pct+'%"></i></div>';
  h+=a.spends.slice().reverse().map(function(x){ return advSpRowHtml_('kf', a, x, can, t(KF_CAT_NAMES[x.cat]||'Other'), ' · <label class="kfRc'+(x.rec?'':' none')+'"><input type="checkbox" data-kfsprec="'+esc(a.id)+'|'+esc(x.id)+'"'+(x.rec?' checked':'')+(can?'':' disabled')+'> '+esc(t('receipt'))+'</label>'); }).join('');
  if(!a.spends.length) h+='<p class="hint">'+esc(t('Nothing logged from it yet.'))+'</p>';
  if(noRec) h+='<p class="kfWarn">🧾 '+esc(gpT('{n} without a receipt — tick it when you have it.',{n:noRec}))+'</p>';
  if(can) h+=S.kf.open['adv:'+a.id] ? advSpFormHtml_('kf', a, kfCatChips_('sp'), (new Date(Date.now()+7*3600000)).toISOString().slice(0,10), kfRielHint_())
    : '<button type="button" class="btn ghost kfAdd" data-kfopen="adv:'+esc(a.id)+'">＋ '+esc(t('Log a spend'))+'</button>';
  h+='<p class="hint">'+esc(advSpOverHint_(left, kfAdvAba_(a)))+' '+esc(t('Once they settle it, these spends count in Expenses.'))+'</p></div>';
  return h;
}
function kfAdvPageHtml_(D){
  var open=kfAdvOpen_(D), done=(D.advances||[]).filter(function(a){ return a.settled; });
  var ta=open.reduce(function(s,a){ return s+a.amt; },0), ts=open.reduce(function(s,a){ return s+a.spent; },0), l=Math.round((ta-ts)*100)/100;
  var h='<div class="kfAdvs" id="kfAdvs"><div class="kfTiles three">'+kfTile_(t('Advanced'), kfUsd_(ta), esc(gpT('{n} out now',{n:open.length})))+kfTile_(t('Spent'), kfUsd_(ts))+kfTile_(l<0?t('Over'):t('Left over'), kfUsd_(Math.abs(l)), '', l<0?'bad':'good')+'</div>';
  h+=open.length ? [['cash','💵 '+t('Cash advances')],['aba','🏦 '+t('ABA advances')]].map(function(g){ var L=open.filter(function(a){ return (kfAdvAba_(a)?'aba':'cash')===g[0]; }); if(!L.length) return '';
      var lt=Math.round(L.reduce(function(s,a){ return s+a.amt-a.spent; },0)*100)/100;
      return '<h3 class="kfAdvGroup" data-kfadvgroup="'+g[0]+'">'+esc(g[1])+' <span class="hint">· '+esc(gpT('{n} out',{n:L.length}))+' · '+esc(lt<0?gpT('{a} over',{a:kfUsd_(-lt)}):gpT('{a} left',{a:kfUsd_(lt)}))+'</span></h3>'+L.map(function(a){ return kfAdvCardHtml_(D, a); }).join(''); }).join('')
    : '<div class="kfCard"><p class="hint" id="kfNoAdv">'+esc(t('No advance is out right now. When the finance office gives the kitchen a cash advance or an ABA advance (to the kitchen’s joint ABA) in the finance tool (fund: Kitchen), it shows here by itself — then log what you spend from it.'))+'</p></div>';
  if(done.length) h+='<details class="kfCard kfDone" id="kfAdvDone"><summary>✅ '+esc(gpT('Settled ({n})',{n:done.length}))+'</summary>'+done.map(function(a){
      return '<p class="kfDoneRow"><b>'+(kfAdvAba_(a)?'🏦 ':'💵 ')+esc(kfAdvTitle_(a))+'</b> · '+esc(gpT('settled {date}',{date:kfDay_(a.settled.date)}))+'<br><span class="hint">'+esc(gpT('{s} spent · {r} returned · {n} spends logged',{s:kfUsd_(a.settled.spent), r:kfUsd_(a.settled.returned), n:a.spends.length}))+'</span></p>'; }).join('')+'</details>';
  return h+'</div>';
}
/* ---- Stats: month, quarter, year or dates of your own, over every week the book holds ---- */
var KF_MON3=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
function kfThu_(wk){ return kfAddDays_(wk, 3); }   // a week belongs to the month its Thursday is in
function kfStatsHtml_(D){
  var inc=D.inc||{}, now=D.thisWeek, st=S.kf.st || (S.kf.st={ p:'month', y:Number(kfThu_(now).slice(0,4)), i:Number(kfThu_(now).slice(5,7))-1, from:kfAddDays_(now,-35), to:kfAddDays_(now,6) });
  var all=(D.hist||[]).map(function(x){ return x.week===D.week ? Object.assign({}, x, { budget:kfTotals_(D).budget }) : x; });
  var P=st.p, inP=function(w){ var th=kfThu_(w.week), y=Number(th.slice(0,4)), m=Number(th.slice(5,7))-1;
    return P==='custom' ? (kfAddDays_(w.week,6)>=st.from && w.week<=st.to) : y!==st.y ? false : P==='year' ? true : P==='quarter' ? Math.floor(m/3)===st.i : m===st.i; };
  var ws=all.filter(inP), title=P==='custom' ? kfDay_(st.from)+' '+st.from.slice(0,4)+' – '+kfDay_(st.to)+' '+st.to.slice(0,4) : P==='year' ? String(st.y) : P==='quarter' ? 'Q'+(st.i+1)+' '+st.y : t(KF_MONTHS[st.i])+' '+st.y;
  var h='<div class="kfStats" id="kfStats"><div class="kfSeg" role="group">'+[['month','Month'],['quarter','Quarter'],['year','Year'],['custom','Custom']].map(function(x){ return '<button type="button" data-kfstp="'+x[0]+'" class="'+(P===x[0]?'on':'')+'" aria-pressed="'+(P===x[0])+'">'+esc(t(x[1]))+'</button>'; }).join('')+'</div>';
  if(P==='custom') h+='<div class="kfCard"><div class="kfTwo"><label>'+esc(t('From'))+'<input type="date" id="kfStFrom" value="'+st.from+'"></label><label>'+esc(t('To'))+'<input type="date" id="kfStTo" value="'+st.to+'"></label></div>'+
    '<p class="hint'+(st.from>st.to?' kfWarn':'')+'" id="kfStNote">'+esc(st.from>st.to ? t('The start is after the end — change one of them.') : t('Any week that touches these dates is counted.'))+'</p></div>';
  else h+='<div class="kfWeek"><button type="button" class="kfWkBtn" data-kfsti="-1" aria-label="'+esc(t('Earlier'))+'">‹</button><b class="kfStTitle" id="kfStTitle">'+esc(title)+'</b><button type="button" class="kfWkBtn" data-kfsti="1" aria-label="'+esc(t('Later'))+'">›</button></div>';
  if(!ws.length) return h+'<div class="kfCard"><p class="hint" id="kfStNone">'+esc(t('Nothing logged in this period yet.'))+'</p></div></div>';
  var sp=function(w){ return w.week===D.week ? kfTotals_(D).spent : kfSpentOf_(w, inc); };
  var byWeek=P==='month' || (P==='custom' && ws.length<=10), rows;
  if(byWeek) rows=ws.map(function(w){ return { key:w.week, lbl:kfDay_(w.week)+(w.week===now?' · '+t('so far'):''), b:w.budget, s:sp(w) }; });
  else { var ms=[]; ws.forEach(function(w){ var k=kfThu_(w.week).slice(0,7); if(ms.indexOf(k)<0) ms.push(k); });
    rows=ms.map(function(k){ var x=ws.filter(function(w){ return kfThu_(w.week).slice(0,7)===k; });
      return { key:k, lbl:t(KF_MON3[Number(k.slice(5,7))-1])+(P==='custom' && ms[0].slice(0,4)!==ms[ms.length-1].slice(0,4) ? ' '+k.slice(2,4) : ''), b:x.reduce(function(a,w){ return a+w.budget; },0), s:x.reduce(function(a,w){ return a+sp(w); },0) }; }); }
  var r2=function(n){ return Math.round(n*100)/100; }, Bt=r2(ws.reduce(function(a,w){ return a+w.budget; },0)), St=r2(ws.reduce(function(a,w){ return a+sp(w); },0)), L=r2(Bt-St), n=ws.length;
  var meals=ws.reduce(function(a,w){ return a+(w.meals||0); },0), food=ws.reduce(function(a,w){ return a+w.g+w.a+w.o; },0), over=rows.filter(function(x){ return x.s>x.b; }).length;
  var spends=ws.map(sp), pct=Bt ? Math.min(100, St/Bt*100) : (St?100:0);
  h+='<div class="kfBudget kfStHero" id="kfStHero"><small>'+esc(gpT('{n} weeks',{n:n}))+' · '+esc(title)+'</small><div class="kfBig'+(L<0?' neg':'')+'">'+kfUsd_(Math.abs(L))+'</div><small>'+esc(L<0 ? t('over the budget') : gpT('under budget, of {a}',{a:kfUsd_(Bt)}))+'</small>'+
    '<div class="kfBar"><i class="'+(St>Bt?'over':'')+'" style="width:'+pct+'%"></i></div><small>'+esc(gpT('{a} spent · {p}%',{a:kfUsd_(St), p:Bt?Math.round(St/Bt*100):0}))+'</small></div>';
  h+='<div class="kfTiles" id="kfStTiles">'+kfTile_(t('Average a week'), kfUsd_(St/n), esc(gpT('budget {a}',{a:kfUsd_(Bt/n)})))+
    kfTile_(t('Food cost a meal'), meals ? kfUsd_(food/meals) : '–', esc(gpT('{n} meals served',{n:String(meals).replace(/\B(?=(\d{3})+(?!\d))/g, ',')})))+
    kfTile_(byWeek ? t('Weeks over budget') : t('Months over budget'), esc(gpT('{a} of {b}',{a:over, b:rows.length})), '', over?'bad':'good')+
    kfTile_(t('Most in a week'), kfUsd_(Math.max.apply(null, spends)), esc(gpT('least {a}',{a:kfUsd_(Math.min.apply(null, spends))})))+'</div>';
  h+='<section class="kfCard"><h3>'+esc(byWeek ? t('Week by week') : t('Month by month'))+'</h3>'+kfVsHtml_(rows, 'kfStChart')+'</section>';
  var tot={ week:'', g:0, a:0, o:0, ff:0, cook:0, cats:{} };
  ws.forEach(function(w){ tot.g+=w.g; tot.ff+=w.ff; tot.cook+=w.cook; Object.keys(w.cats||{}).forEach(function(c){ tot.cats[c]=(tot.cats[c]||0)+w.cats[c]; }); });
  var where=kfWhere_(tot, inc);
  h+='<section class="kfCard"><h3>'+esc(t('Where it went'))+'</h3>'+(where.length ? kfBarsHtml_(where, 'kfStWhere') : '<p class="hint">'+esc(t('Nothing spent in this period.'))+'</p>')+'</section>';
  return h+'</div>';
}
function kfStStep_(dir){
  var st=S.kf.st; if(st.p==='year'){ st.y+=dir; return; }
  var max=st.p==='quarter'?3:11; st.i+=dir;
  if(st.i<0){ st.i=max; st.y--; } else if(st.i>max){ st.i=0; st.y++; }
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
/* who is on campus each day, by the app — a help in deciding, never filled in for them (api.js kfHere_, counts only) */
function kfHereHtml_(D){
  var H=D.here; if(!H || !H.length) return '';
  var K=[['staff','🧑‍💼','Staff'],['team','🧳','Teams'],['student','🎓','Students'],['volunteer','🙌','Volunteers'],['guest','🛏️','Guests']].filter(function(k){ return H.some(function(x){ return x[k[0]]; }); }), sum=function(x){ return K.reduce(function(a,k){ return a+x[k[0]]; },0); };
  var i=D.week===D.thisWeek ? (new Date(Date.now()+7*3600000).getUTCDay()+6)%7 : -1; if(i>5) i=-1;
  return '<details class="kfHere" id="kfHere"><summary>🏠 '+esc(t('On campus each day, by the app'))+(i>=0 ? ' <b>'+esc(gpT('{n} people now',{n:sum(H[i])}))+'</b>' : '')+'</summary><div class="kfGridW"><table class="kfGrid"><thead><tr><th></th>'+KF_DAYS3.slice(0, H.length).map(function(d,j){ return '<th'+(j===i?' class="on"':'')+'>'+esc(t(d))+'</th>'; }).join('')+'</tr></thead><tbody>'+
    K.map(function(k){ return '<tr><td>'+k[1]+' '+esc(t(k[2]))+'</td>'+H.map(function(x){ return '<td>'+x[k[0]]+'</td>'; }).join('')+'</tr>'; }).join('')+
    '<tr class="kfHereSum"><td><b>'+esc(t('Total'))+'</b></td>'+H.map(function(x){ return '<td><b>'+sum(x)+'</b></td>'; }).join('')+'</tr></tbody></table></div><p class="hint">'+esc(t('Staff not on leave and everyone booked in SR Hospitality. Not everyone eats every meal, so you decide.'))+'</p></details>';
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
  return '<section class="kfCard" id="kfPeople"><h3>'+esc(t('People at each meal'))+'</h3>'+
    (can ? '<div class="kfSeg" role="group" id="kfByDay"><button type="button" data-kfbyday="0" class="'+(h.byDay?'':'on')+'" aria-pressed="'+!h.byDay+'">'+esc(t('Same every day'))+'</button><button type="button" data-kfbyday="1" class="'+(h.byDay?'on':'')+'" aria-pressed="'+!!h.byDay+'">'+esc(t('Change by the day'))+'</button></div>' : '')+
    '<p class="hint">'+esc(h.byDay ? t('Type each day’s number — a day of fasting, a team arriving, a Saturday with fewer people. A dash: that meal isn’t cooked that day.') : t('How many eat at each meal — the same number every day. The budget follows as you type.'))+(D.rec.headsSaved ? '' : ' '+esc(t('Started from last week’s numbers.')))+'</p>'+rows+
    (can && h.byDay ? '<button type="button" class="btn ghost kfAdd" id="kfFillSame">'+esc(t('Fill every day with the usual numbers'))+'</button>' : '')+kfHereHtml_(D)+'</section>';
}
function kfSumHtml_(D){
  var T=kfTotals_(D), left=T.budget-T.spent, pct=T.budget ? Math.min(100, T.spent/T.budget*100) : (T.spent?100:0);
  var today=(new Date(Date.now()+7*3600000)).toISOString().slice(0,10), gone=today<D.week ? 0 : today>kfAddDays_(D.week,6) ? 7 : (Math.round((Date.parse(today)-Date.parse(D.week))/86400000)+1);
  var sp=T.budget ? Math.round(T.spent/T.budget*100) : 0, dp=Math.round(gone/7*100);
  return '<div class="kfBudget kfHero" id="kfSum"><small>'+esc(D.week===D.thisWeek ? t('This week’s food budget') : kfWeekLabel_(D.week))+'</small>'+
    '<div class="kfHeroTop"><div class="kfBig'+(left<0?' neg':'')+'">'+kfUsd_(Math.abs(left))+'</div><small>'+esc(left<0 ? t('over the budget') : gpT('left of {a}',{a:kfUsd_(T.budget)}))+'</small></div>'+
    '<div class="kfBar" role="img" aria-label="'+esc(gpT('{p}% of the week’s budget spent',{p:Math.round(pct)}))+'"><i class="'+(T.spent>T.budget?'over':'')+'" style="width:'+pct+'%"></i><s style="left:'+(gone/7*100)+'%"></s></div>'+
    '<div class="kfThree"><div><small>'+esc(t('Spent'))+'</small><b>'+kfUsd_(T.spent)+'</b></div><div class="kfLeft'+(left<0?' over':'')+'"><small>'+esc(left<0 ? t('Over by') : t('Left'))+'</small><b>'+kfUsd_(Math.abs(left))+'</b></div><div><small>'+esc(t('Budget'))+'</small><b>'+kfUsd_(T.budget)+'</b></div></div>'+
    (gone>0 && gone<7 ? '<small class="kfHeroNote">'+esc(gpT('{d}% of the week is gone and {s}% of the budget is spent.',{d:dp, s:sp}))+(sp>dp+10?' '+esc(t('Spending is running ahead.')):'')+'</small>' : '')+'</div>';
}
/* "Include in budget": the cook's pay and foreigner food count only when ticked — one setting for every week, both off to start with */
function kfIncHtml_(D){
  var inc=D.inc || {}, box=function(k, label){ return '<label class="kfIncBox"><input type="checkbox" data-kfinc="'+k+'"'+(inc[k]?' checked':'')+'> '+label+'</label>'; };
  return '<div class="kfInc" id="kfInc"><span>'+esc(t('Include in budget:'))+'</span>'+box('cook', '👩‍🍳 '+esc(t('Cook’s pay'))+' · '+kfUsd_(D.cook ? D.cook.total : 0))+box('ff', '🌍 '+esc(t('Foreigner food'))+' · '+kfUsd_(kfSum_(D.rec.ff)))+'</div>';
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
/* the receipt (or, on a grocery bill, the invoice) box on a row — ticked when it is in hand */
function kfTick_(list, x, can){ var on=list==='bills' ? x.inv!==false : !!x.rec;
  return ' · <label class="kfRc'+(on?'':' none')+'"><input type="checkbox" data-kftick="'+list+'|'+esc(x.id)+'"'+(on?' checked':'')+(can?'':' disabled')+'> '+esc(list==='bills' ? t('invoice') : t('receipt'))+'</label>'; }
function kfPart_(id, title, right, body){ return '<div class="kfPart" id="'+id+'"><div class="kfPh"><h4>'+title+'</h4>'+right+'</div><div class="kfPb">'+body+'</div></div>'; }

function kfBillsHtml_(D){
  var r=D.rec, can=D.can.kitchen, open=S.kf.open.bill;
  var list=r.bills.map(function(b){ return kfRowHtml_(esc(b.vendor), esc(kfDay_(b.date))+kfTick_('bills', b, can), b.amt, can ? 'bill|'+esc(b.id) : ''); }).join('');
  var form=!can ? '' : open ? '<form id="kfBillF" class="kfForm" novalidate><label>'+esc(t('Vendor'))+'<input id="kfBillV" maxlength="60" value="'+esc((r.bills[0]||{}).vendor||'')+'" placeholder="'+esc(t('Who sent the bill'))+'"></label>'+
      '<div class="kfTwo"><label>'+esc(t('Day'))+'<input id="kfBillD" type="date" value="'+kfAddDays_(D.week,Math.min(5, Math.max(0, Math.round((Date.parse((new Date(Date.now()+7*3600000)).toISOString().slice(0,10))-Date.parse(D.week))/864e5))))+'"></label><label>'+esc(t('Total $'))+'<input id="kfBillA" inputmode="decimal" placeholder="0.00"></label></div>'+
      '<label class="kfChk"><input type="checkbox" id="kfBillI" checked> '+esc(t('Have the invoice'))+'</label>'+
      '<div class="kfTwo"><button type="button" class="btn ghost" data-kfclose="bill">'+esc(t('Cancel'))+'</button><button type="submit" class="btn">'+esc(t('Save bill'))+'</button></div></form>'
    : '<button type="button" class="btn ghost kfAdd" data-kfopen="bill">＋ '+esc(t('Log a grocery bill'))+'</button>';
  return kfPart_('kfBills', '🛒 '+esc(t('Grocery bills')), '<b>'+kfUsd_(kfSum_(r.bills))+'</b>', list+form+'<p class="hint">'+esc(t('The vendor’s bill — log it when the office pays it. More than one a week is fine.'))+'</p>');
}
function kfAdvHtml_(D){
  var a=D.rec.adv, can=D.can.kitchen, off=D.can.office;
  if(!a) return '';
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
    r.ff.slice().reverse().map(function(x){ return kfRowHtml_(esc(x.memo || t('Foreigner food')), esc(kfDay_(x.date))+' · '+esc(gpT('bought by {name}',{name:x.who}))+kfTick_('ff', x, can), x.amt, can ? 'ff|'+esc(x.id) : ''); }).join('')+
    (!r.ff.length ? '<p class="hint">'+esc(t('Nothing bought for it yet.'))+'</p>' : '');
  if(can) body+=open ? '<form id="kfFfF" class="kfForm" novalidate><div class="kfTwo kfAmtRow"><input id="kfFfA" inputmode="decimal" placeholder="'+esc(t('$ amount'))+'" aria-label="'+esc(t('Amount in US dollars'))+'"><input id="kfFfW" maxlength="40" placeholder="'+esc(t('Bought by'))+'" aria-label="'+esc(t('Bought by'))+'"></div>'+
      '<input id="kfFfM" maxlength="80" placeholder="'+esc(t('What (e.g. cheese, tortillas)'))+'" aria-label="'+esc(t('What was bought'))+'">'+kfRielHint_()+
      '<label class="kfChk"><input type="checkbox" id="kfFfR" checked> '+esc(t('Got a receipt'))+'</label>'+
      '<div class="kfTwo"><button type="button" class="btn ghost" data-kfclose="ff">'+esc(t('Cancel'))+'</button><button type="submit" class="btn">'+esc(t('Add'))+'</button></div></form>'
    : '<button type="button" class="btn ghost kfAdd" data-kfopen="ff">＋ '+esc(t('Add a foreigner food expense'))+'</button>';
  body+='<p class="hint">'+esc(t('Kept apart from the advances — often bought by whoever is cooking it.'))+'</p>';
  return kfPart_('kfFf', '🌍 '+esc(t('Foreigner food Wednesday')), '<b>'+kfUsd_(kfSum_(r.ff))+'</b>', body);
}
function kfOtherHtml_(D){
  var r=D.rec, can=D.can.kitchen, open=S.kf.open.other;
  var body=r.other.slice().reverse().map(function(x){ return kfRowHtml_(esc(t(KF_CAT_NAMES[x.cat]||'Other'))+(x.memo ? ' · '+esc(x.memo) : ''), esc(kfDay_(x.date))+(x.where ? ' · '+esc(x.where) : '')+kfTick_('other', x, can), x.amt, can ? 'other|'+esc(x.id) : ''); }).join('');
  if(!r.other.length) body+='<p class="hint">'+esc(t('Nothing else this week.'))+'</p>';
  if(can) body+=open ? '<form id="kfOtherF" class="kfForm" novalidate>'+kfCatChips_('other')+
      '<div class="kfTwo kfAmtRow"><input id="kfOtherA" inputmode="decimal" placeholder="'+esc(t('$ amount'))+'" aria-label="'+esc(t('Amount in US dollars'))+'"><input id="kfOtherM" maxlength="80" placeholder="'+esc(t('What (optional)'))+'" aria-label="'+esc(t('What was bought'))+'"></div>'+
      '<input id="kfOtherW" maxlength="60" placeholder="'+esc(t('Paid how or by whom (optional)'))+'" aria-label="'+esc(t('Paid how or by whom'))+'">'+kfRielHint_()+
      '<label class="kfChk"><input type="checkbox" id="kfOtherR" checked> '+esc(t('Got a receipt'))+'</label>'+
      '<div class="kfTwo"><button type="button" class="btn ghost" data-kfclose="other">'+esc(t('Cancel'))+'</button><button type="submit" class="btn">'+esc(t('Add'))+'</button></div></form>'
    : '<button type="button" class="btn ghost kfAdd" data-kfopen="other">＋ '+esc(t('Add an other expense'))+'</button>';
  body+='<p class="hint">'+esc(t('Paid another way — not from an advance. These count towards the budget.'))+'</p>';
  return kfPart_('kfOther', '🧾 '+esc(t('Other expenses')), '<b>'+kfUsd_(kfSum_(r.other))+'</b>', body);
}
function kfPaneHtml_(){
  kfErrInit_();
  if(!kfHave_()){
    if(S.kf.err) return '<div class="card"><p class="sub" style="margin:0 0 8px">⚠️ '+esc(S.kf.err==='not_authorized' ? t('Kitchen Finance is for the kitchen and the office.') : t('Couldn’t load Kitchen Finance.'))+'</p><button class="btn ghost" id="kfRetry">'+esc(t('Try again'))+'</button></div>';
    return '<div class="card"><p class="sub" style="margin:0">'+esc(t('Loading…'))+'</p></div>';
  }
  var D=S.kf.data, sub=S.kf.sub||'over';
  var body=sub==='bud' ? kfBudPageHtml_(D) : sub==='exp' ? kfExpPageHtml_(D) : sub==='adv' ? kfAdvPageHtml_(D) : sub==='stats' ? kfStatsHtml_(D) : kfOverHtml_(D);
  return '<div class="kfPane" id="kfPane" data-kfsubon="'+sub+'">'+kfSubsHtml_(D)+(sub==='stats'||sub==='adv' ? '' : kfWeekBarHtml_(D))+body+'</div>';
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
  P.querySelectorAll('[data-kfsub]').forEach(function(b){ b.onclick=function(){ S.kf.sub=b.getAttribute('data-kfsub'); S.kf.open={}; render(); }; });
  var fs=document.getElementById('kfFillSame'); if(fs) fs.onclick=function(){ h.byDay=KF_DAYS3.map(function(){ return { b:h.b, l:h.l, d:h.d }; }); render(); kfHeadsChanged_(); };
  P.querySelectorAll('[data-kfbyday]').forEach(function(bb){ bb.onclick=function(){ if(!!h.byDay===(bb.getAttribute('data-kfbyday')==='1')) return;
    if(h.byDay){ KF_MEALS.forEach(function(m){ var ds=D.days[m[0]]||[]; h[m[0]]=ds.length ? Math.round(ds.reduce(function(s,i){ return s+(Number(h.byDay[i][m[0]])||0); },0)/ds.length) : 0; }); h.byDay=null; }
    else h.byDay=KF_DAYS3.map(function(){ return { b:h.b, l:h.l, d:h.d }; });
    render(); kfHeadsChanged_(); }; });
  P.querySelectorAll('[data-kftick]').forEach(function(c){ c.onchange=function(){ var p=c.getAttribute('data-kftick').split('|'); kfSave_('tick', { list:p[0], id:p[1], on:c.checked }); }; });
  P.querySelectorAll('[data-kfsprec]').forEach(function(c){ c.onchange=function(){ var p=c.getAttribute('data-kfsprec').split('|'); kfSave_('advSpendRec', { advanceId:p[0], id:p[1], on:c.checked }); }; });
  advSpBind_(P, 'kf', kfSave_);
  P.querySelectorAll('[data-kfstp]').forEach(function(b){ b.onclick=function(){ S.kf.st.p=b.getAttribute('data-kfstp'); if(S.kf.st.p==='quarter') S.kf.st.i=Math.min(S.kf.st.i, 3); if(S.kf.st.p==='month' && S.kf.st.i>11) S.kf.st.i=11; render(); }; });
  P.querySelectorAll('[data-kfsti]').forEach(function(b){ b.onclick=function(){ kfStStep_(Number(b.getAttribute('data-kfsti'))); render(); }; });
  ['kfStFrom','kfStTo'].forEach(function(id){ var el=document.getElementById(id); if(el) el.onchange=function(){ if(!el.value) return; S.kf.st[id==='kfStFrom'?'from':'to']=el.value; render(); }; });
  P.querySelectorAll('[data-kfcat]').forEach(function(b){ b.onclick=function(){ var p=b.getAttribute('data-kfcat').split('|'); S.kf.cat[p[0]]=p[1];
    b.parentNode.querySelectorAll('[data-kfcat]').forEach(function(x){ var on=x===b; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on); }); }; });
  P.querySelectorAll('[data-kfopen]').forEach(function(b){ b.onclick=function(){ var k=b.getAttribute('data-kfopen'); S.kf.open[k]=true; render(); var f=k.indexOf('adv:')===0 ? document.getElementById('kfSpA_'+k.slice(4)) : document.querySelector('#kf'+({bill:'BillA', ff:'FfA', other:'OtherA'})[k]); if(f) f.focus(); }; });
  P.querySelectorAll('[data-kfclose]').forEach(function(b){ b.onclick=function(){ S.kf.open[b.getAttribute('data-kfclose')]=false; render(); }; });
  P.querySelectorAll('[data-kfdel]').forEach(function(b){ b.onclick=function(){
    if(!b.getAttribute('data-sure')){ b.setAttribute('data-sure','1'); b.textContent=t('Tap again to delete'); b.classList.add('sure'); return; }
    var p=b.getAttribute('data-kfdel').split('|'); kfSave_({ bill:'billDel', adv:'advItemDel', ff:'ffDel', other:'otherDel' }[p[0]], { id:p[1] }); }; });
  var dish=document.getElementById('kfDish'); if(dish) dish.onchange=function(){ kfSave_('dish', { text:dish.value.trim() }); };
  var f;
  if((f=document.getElementById('kfBillF'))) f.onsubmit=function(e){ e.preventDefault(); var v=kfNum_('kfBillA'); if(!(v>0)) return kfFail_('kfBillA', t('Type the bill’s total.'));
    kfSave_('bill', { vendor:kfVal_('kfBillV'), date:kfVal_('kfBillD'), amt:v, inv:kfChecked_('kfBillI') }, function(){ S.kf.open.bill=false; }); };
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
