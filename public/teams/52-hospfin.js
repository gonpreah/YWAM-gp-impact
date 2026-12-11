/* ==================== Hospitality Finance (Skills Training › Hospitality) — Dec 2026 ====================
   Uriah: "a finance and advance section … for the hospitality ministry … keep it monthly … for now set it so it has no budget".
   A tab of its own on Hospitality's My Ministry beside Today ('hfin'), a month at a time, in four parts:
     📊 Overview — spent this month against last month, guest-nights hosted (from SR Hospitality's bookings — nothing to type),
        what a guest-night cost, what is still out on advances, receipts missing, and where the money went;
     🧾 Expenses — what Hospitality bought (cleaning supplies, laundry, linens & towels, guest welcome, repairs, other), each
        with a receipt tick, and the spends of settled advances;
     💵 Advances — the ones the Finance office gives in the finance tool on fund "Hospitality" (cash, or sent to a joint ABA),
        shown apart; Hospitality logs what it spends from each, and once the office settles one its spends count in Expenses
        in the month they were bought;
     📈 Stats — a quarter, a year or months of your own: month by month, cost a guest-night, where it went.
   No budget yet. Everything is in US dollars. Reuses Kitchen Finance's look (kf* classes, kfUsd_, kfTile_, kfBarsHtml_).
   One getHospFin when the tab opens (or the month changes); every change is one hospFinSave answering with the whole month.
   Server: "Hospitality Finance" in api.js. */
S.hf = { month:'', data:null, loading:'', err:'', errKey:'', busy:false, open:{}, cat:{ exp:'clean', sp:'clean' }, sub:'over', st:null };
var HF_CAT_NAMES = { clean:'🧽 Cleaning supplies', laundry:'🧺 Laundry', linen:'🛏️ Linens & towels', welcome:'💧 Guest welcome', repair:'🔧 Repairs', other:'📦 Other' };
var HF_SUBS = [['over','📊','Overview'],['exp','🧾','Expenses'],['adv','💵','Advances'],['stats','📈','Stats']];
function isHospMin_(dept, min){ return dept==='Skills Training' && min==='Hospitality'; }
function hfCanClient_(){ return canHospClient_() || !!(S.me && (S.me.isAdmin || S.me.dept==='Campus Leadership')) || (typeof finCanEditClient_==='function' && finCanEditClient_()); }
function hfCat_(c){ return t(HF_CAT_NAMES[c] || HF_CAT_NAMES.other); }
function hfMonthName_(m){ return t(KF_MONTHS[Number(m.slice(5,7))-1])+' '+m.slice(0,4); }
function hfAddMonths_(m, n){ var d=new Date(m+'-01T00:00:00Z'); d.setUTCMonth(d.getUTCMonth()+n); return d.toISOString().slice(0,7); }
function hfToday_(){ return (new Date(Date.now()+7*3600000)).toISOString().slice(0,10); }
function hfLoad_(month){
  var key=S.me.campus+'|'+(month||'');
  if(S.hf.loading===key) return;
  if(S.hf.err && S.hf.errKey===key) return;   // it failed: wait for Try again, not a redraw loop
  S.hf.loading=key; S.hf.err=''; S.hf.errKey=key;
  run('getHospFin',[S.auth.user,S.auth.pin,month||''],function(d){
    if(S.hf.loading!==key) return; S.hf.loading='';
    if(d && d.ok){ S.hf.data=d; S.hf.month=d.month; S.hf.campus=S.me.campus; } else S.hf.err=(d && d.err) || 'load';
    render();
  }, function(e){ S.hf.loading=''; S.hf.err=(e && e.message) || 'load'; render(); });
}
function hfHave_(){
  var D=S.hf.data;
  if(D && S.hf.campus===S.me.campus && (!S.hf.month || D.month===S.hf.month)) return true;
  hfLoad_(S.hf.month); return false;
}
function hfSave_(op, x, done){
  if(S.hf.busy) return;
  S.hf.busy=true;
  run('hospFinSave',[S.auth.user,S.auth.pin,S.hf.data.month,op,x||{}],function(d){
    S.hf.busy=false;
    if(d && d.ok){ S.hf.data=d; if(done) done(); render(); }
    else showMsg(d && d.err==='settled' ? t('This advance has already been settled.') : d && d.err==='bad_amount' ? t('Type an amount above zero.') : t('Could not save — try again.'));
  }, function(){ S.hf.busy=false; showMsg(t('Could not save — try again.')); });
}
function hfOpenAdv_(D){ return (D.advances||[]).filter(function(a){ return !a.settled; }); }
function hfRows_(D){ return (D.rec.exp||[]).concat(D.fromAdv||[]); }
function hfSpent_(D){ return kfSum_(hfRows_(D)); }
function hfHist_(D, m){ return (D.hist||[]).filter(function(h){ return h.month===m; })[0] || { month:m, spent:0, cats:{}, nights:0 }; }
function hfWhere_(cats){ return Object.keys(cats||{}).filter(function(c){ return cats[c]>0; }).sort(function(a,b){ return cats[b]-cats[a]; }).map(function(c){ return [esc(hfCat_(c)), cats[c]]; }); }
function hfSubsHtml_(D){
  var n=hfOpenAdv_(D).length;
  return '<div class="kfSubs" id="hfSubs" role="tablist">'+HF_SUBS.map(function(x){ var on=(S.hf.sub||'over')===x[0];
    return '<button type="button" role="tab" data-hfsub="'+x[0]+'" class="'+(on?'on':'')+'" aria-selected="'+on+'"><span aria-hidden="true">'+x[1]+'</span> '+esc(t(x[2]))+(x[0]==='adv'&&n?' · '+n:'')+'</button>'; }).join('')+'</div>';
}
function hfMonthBarHtml_(D){
  var cur=D.month===D.thisMonth;
  return '<div class="kfWeek" id="hfMonthBar"><button type="button" class="kfWkBtn" data-hfmo="-1" aria-label="'+esc(t('Earlier month'))+'"'+(D.month<=D.from?' disabled':'')+'>‹</button>'+
    '<b id="hfMonthName">'+esc(hfMonthName_(D.month))+(cur?' · '+esc(t('this month')):'')+'</b>'+
    '<button type="button" class="kfWkBtn" data-hfmo="1" aria-label="'+esc(t('Later month'))+'"'+(cur?' disabled':'')+'>›</button></div>'+
    (cur ? '' : '<button type="button" class="linkbtn" id="hfThisMonth">'+esc(t('Back to this month'))+'</button>');
}
function hfOverHtml_(D){
  var sp=hfSpent_(D), prev=hfHist_(D, hfAddMonths_(D.month,-1)), N=D.nights||{}, n=N.total||0;
  var open=hfOpenAdv_(D), out=open.reduce(function(s,a){ return s+(a.amt-a.spent); },0);
  var noRec=hfRows_(D).filter(function(x){ return !x.rec; }).length+open.reduce(function(s,a){ return s+a.spends.filter(function(x){ return !x.rec; }).length; },0);
  var diff=Math.round((sp-prev.spent)*100)/100;
  var h='<div class="kfBudget kfHero" id="hfSum"><small>'+esc(D.month===D.thisMonth ? t('Spent this month') : gpT('Spent in {m}',{m:hfMonthName_(D.month)}))+'</small>'+
    '<div class="kfHeroTop"><div class="kfBig">'+kfUsd_(sp)+'</div><small>'+esc(prev.spent ? (diff>0 ? gpT('{a} more than last month',{a:kfUsd_(diff)}) : diff<0 ? gpT('{a} less than last month',{a:kfUsd_(-diff)}) : t('the same as last month')) : t('No budget yet — this is what was spent.'))+'</small></div></div>';
  h+='<div class="kfTiles" id="hfTiles">'+kfTile_(t('Guest-nights hosted'), String(n))+kfTile_(t('Cost a guest-night'), n ? kfUsd_(sp/n) : '–')+
    kfTile_(t('Still out on advances'), kfUsd_(out), esc(gpT('{n} out now',{n:open.length})))+kfTile_(t('Receipts missing'), String(noRec), '', noRec?'bad':'good')+'</div>';
  h+='<section class="kfCard" id="hfNights"><h3>🛏️ '+esc(t('Guest-nights this month'))+'</h3><p class="hint">'+esc(t('From SR Hospitality’s bookings — nothing to type. People living here are not counted.'))+'</p>'+
    '<div class="hfNights">'+[['teams','Teams'],['guests','Guests'],['speakers','Speakers'],['students','Students'],['volunteers','Volunteers']].map(function(k){ return '<div data-hfnight="'+k[0]+'"><b>'+(N[k[0]]||0)+'</b><span>'+esc(t(k[1]))+'</span></div>'; }).join('')+'</div></section>';
  var where=hfWhere_(hfHist_(D, D.month).cats);
  h+='<section class="kfCard"><h3>'+esc(t('Where it went'))+'</h3>'+(where.length ? kfBarsHtml_(where, 'hfWhere') : '<p class="hint" id="hfWhere">'+esc(t('Nothing spent yet this month.'))+'</p>')+'</section>';
  return h;
}
function hfCatChips_(which){
  return '<div class="kfChips">'+HF_CATS_C.map(function(id){ return '<button type="button" data-hfcat="'+which+'|'+id+'" class="'+(S.hf.cat[which]===id?'on':'')+'" aria-pressed="'+(S.hf.cat[which]===id)+'">'+esc(hfCat_(id))+'</button>'; }).join('')+'</div>';
}
var HF_CATS_C=['clean','laundry','linen','welcome','repair','other'];
function hfRowHtml_(x, sub, tick, del){
  return '<div class="kfRow"><div>'+esc(hfCat_(x.cat))+(x.memo ? ' · '+esc(x.memo) : '')+'<div class="kfSub">'+esc(kfDay_(x.date))+sub+tick+'</div></div>'+
    '<div class="kfAmt"><b>'+kfUsd_(x.amt)+'</b>'+(del ? '<button type="button" class="kfDel" data-hfdel="'+del+'">'+esc(t('Delete'))+'</button>' : '')+'</div></div>';
}
function hfTick_(attr, x, can){ return ' · <label class="kfRc'+(x.rec?'':' none')+'"><input type="checkbox" '+attr+(x.rec?' checked':'')+(can?'':' disabled')+'> '+esc(t('receipt'))+'</label>'; }
function hfExpHtml_(D){
  var can=D.can.write, L=D.rec.exp||[], fa=D.fromAdv||[], noRec=hfRows_(D).filter(function(x){ return !x.rec; }).length;
  var h='<div class="kfTiles two">'+kfTile_(t('Spent this month'), kfUsd_(hfSpent_(D)))+kfTile_(t('Receipts missing'), String(noRec), '', noRec?'bad':'good')+'</div>';
  var body=L.slice().reverse().map(function(x){ return hfRowHtml_(x, x.byName ? ' · '+esc(x.byName) : '', hfTick_('data-hftick="'+esc(x.id)+'"', x, can), can ? esc(x.id) : ''); }).join('');
  if(!L.length) body+='<p class="hint" id="hfNoExp">'+esc(t('Nothing logged this month yet.'))+'</p>';
  if(can) body+=S.hf.open.exp ? '<form id="hfExpF" class="kfForm" novalidate>'+hfCatChips_('exp')+
      '<div class="kfTwo kfAmtRow"><input id="hfExpA" inputmode="decimal" placeholder="'+esc(t('$ amount'))+'" aria-label="'+esc(t('Amount in US dollars'))+'"><input id="hfExpM" maxlength="80" placeholder="'+esc(t('What (optional)'))+'" aria-label="'+esc(t('What was bought'))+'"></div>'+
      '<div class="kfTwo"><label>'+esc(t('Day'))+'<input type="date" id="hfExpD" value="'+(D.month===D.thisMonth ? hfToday_() : D.month+'-01')+'" min="'+D.month+'-01" max="'+(D.month===D.thisMonth ? hfToday_() : D.month+'-31')+'"></label><label class="kfChk"><input type="checkbox" id="hfExpR" checked> '+esc(t('Got a receipt'))+'</label></div>'+kfRielHint_()+
      '<div class="kfTwo"><button type="button" class="btn ghost" data-hfclose="exp">'+esc(t('Cancel'))+'</button><button type="submit" class="btn">'+esc(t('Add'))+'</button></div></form>'
    : '<button type="button" class="btn ghost kfAdd" id="hfExpOpen" data-hfopen="exp">＋ '+esc(t('Log an expense'))+'</button>';
  h+=kfPart_('hfExp', '🧾 '+esc(t('Expenses')), '<b>'+kfUsd_(kfSum_(L))+'</b>', body+'<p class="hint">'+esc(t('What Hospitality bought this month — not from an advance. Tick the receipt when it’s in hand.'))+'</p>');
  if(fa.length) h+=kfPart_('hfFromAdv', '✅ '+esc(t('From settled advances')), '<b>'+kfUsd_(kfSum_(fa))+'</b>',
    fa.map(function(x){ return hfRowHtml_(x, x.rec ? '' : ' · <span class="kfWarn">'+esc(t('no receipt'))+'</span>', '', ''); }).join('')+
    '<p class="hint">'+esc(t('Once the office settles an advance, what was logged on it counts here, in the month it was bought.'))+'</p>');
  return '<section id="hfSpend">'+h+'</section>';
}
function hfAdvCardHtml_(D, a){
  var can=D.can.write, aba=a.kind==='aba', left=Math.round((a.amt-a.spent)*100)/100, pct=a.amt ? Math.min(100, a.spent/a.amt*100) : 0, noRec=a.spends.filter(function(x){ return !x.rec; }).length;
  var h='<div class="kfCard kfAdvCard'+(aba?' aba':'')+'" data-hfadv="'+esc(a.id)+'" data-hfadvkind="'+(aba?'aba':'cash')+'"><h3>'+(aba?'🏦 ':'💵 ')+esc(aba ? gpT('{a} ABA advance',{a:kfUsd_(a.amt)}) : gpT('{a} cash advance',{a:kfUsd_(a.amt)}))+'</h3>'+
    '<p class="hint">🔗 '+esc(t('From the finance tool'))+(aba&&a.to?' · '+esc(gpT('sent to {to}',{to:a.to})):'')+' · '+esc(a.who)+' · '+esc(gpT('given {date}',{date:kfDay_(a.date)}))+'</p>'+
    (a.memo ? '<p class="kfMemo">“'+esc(a.memo)+'”</p>' : '')+
    '<div class="kfSum3"><div><span>'+esc(t('Advanced'))+'</span><b>'+kfUsd_(a.amt)+'</b></div><div><span>'+esc(t('Spent'))+'</span><b>'+kfUsd_(a.spent)+'</b></div><div class="'+(left<0?'over':'left')+'"><span>'+esc(left<0?t('Over'):t('Left over'))+'</span><b>'+kfUsd_(Math.abs(left))+'</b></div></div>'+
    '<div class="kfBar"><i class="'+(left<0?'over':'')+'" style="width:'+pct+'%"></i></div>';
  h+=a.spends.slice().reverse().map(function(x){ return hfRowHtml_(x, '', hfTick_('data-hfsprec="'+esc(a.id)+'|'+esc(x.id)+'"', x, can), ''); }).join('');
  if(!a.spends.length) h+='<p class="hint">'+esc(t('Nothing logged from it yet.'))+'</p>';
  if(noRec) h+='<p class="kfWarn">🧾 '+esc(gpT('{n} without a receipt — tick it when you have it.',{n:noRec}))+'</p>';
  if(can) h+=S.hf.open['adv:'+a.id] ? '<form class="kfForm" data-hfspf="'+esc(a.id)+'" novalidate>'+hfCatChips_('sp')+
      '<div class="kfTwo kfAmtRow"><input id="hfSpA_'+esc(a.id)+'" inputmode="decimal" placeholder="'+esc(t('$ amount'))+'" aria-label="'+esc(t('Amount in US dollars'))+'"><input id="hfSpM_'+esc(a.id)+'" maxlength="80" placeholder="'+esc(t('What (optional)'))+'" aria-label="'+esc(t('What was bought'))+'"></div>'+
      '<div class="kfTwo"><label>'+esc(t('Day'))+'<input type="date" id="hfSpD_'+esc(a.id)+'" value="'+hfToday_()+'" max="'+hfToday_()+'"></label><label class="kfChk"><input type="checkbox" id="hfSpR_'+esc(a.id)+'" checked> '+esc(t('Got a receipt'))+'</label></div>'+
      '<div class="kfTwo"><button type="button" class="btn ghost" data-hfclose="adv:'+esc(a.id)+'">'+esc(t('Cancel'))+'</button><button type="submit" class="btn">'+esc(t('Add'))+'</button></div></form>'
    : '<button type="button" class="btn ghost kfAdd" data-hfopen="adv:'+esc(a.id)+'">＋ '+esc(t('Log a spend'))+'</button>';
  h+='<p class="hint">'+esc(left<0 ? gpT('You’ve spent {a} more than the advance.',{a:kfUsd_(-left)}) : aba ? gpT('Bring the receipts to the finance office; the {a} left stays in the joint ABA until they settle it.',{a:kfUsd_(left)}) : gpT('Bring the receipts and the {a} left over to the finance office.',{a:kfUsd_(left)}))+' '+esc(t('Once they settle it, these spends count in Expenses.'))+'</p></div>';
  return h;
}
function hfAdvHtml_(D){
  var open=hfOpenAdv_(D), done=(D.advances||[]).filter(function(a){ return a.settled; });
  var ta=open.reduce(function(s,a){ return s+a.amt; },0), ts=open.reduce(function(s,a){ return s+a.spent; },0), l=Math.round((ta-ts)*100)/100;
  var h='<div class="kfAdvs" id="hfAdvs"><div class="kfTiles three">'+kfTile_(t('Advanced'), kfUsd_(ta), esc(gpT('{n} out now',{n:open.length})))+kfTile_(t('Spent'), kfUsd_(ts))+kfTile_(l<0?t('Over'):t('Left over'), kfUsd_(Math.abs(l)), '', l<0?'bad':'good')+'</div>';
  h+=open.length ? [['cash','💵 '+t('Cash advances')],['aba','🏦 '+t('ABA advances')]].map(function(g){ var L=open.filter(function(a){ return (a.kind==='aba'?'aba':'cash')===g[0]; }); if(!L.length) return '';
      var lt=Math.round(L.reduce(function(s,a){ return s+a.amt-a.spent; },0)*100)/100;
      return '<h3 class="kfAdvGroup" data-hfadvgroup="'+g[0]+'">'+esc(g[1])+' <span class="hint">· '+esc(gpT('{n} out',{n:L.length}))+' · '+esc(lt<0?gpT('{a} over',{a:kfUsd_(-lt)}):gpT('{a} left',{a:kfUsd_(lt)}))+'</span></h3>'+L.map(function(a){ return hfAdvCardHtml_(D, a); }).join(''); }).join('')
    : '<div class="kfCard"><p class="hint" id="hfNoAdv">'+esc(t('No advance is out right now. When the finance office gives Hospitality a cash advance or an ABA advance in the finance tool (fund: Hospitality), it shows here by itself — then log what you spend from it.'))+'</p></div>';
  if(done.length) h+='<details class="kfCard kfDone" id="hfAdvDone"><summary>✅ '+esc(gpT('Settled ({n})',{n:done.length}))+'</summary>'+done.map(function(a){
      return '<p class="kfDoneRow"><b>'+(a.kind==='aba'?'🏦 ':'💵 ')+esc(a.kind==='aba' ? gpT('{a} ABA advance',{a:kfUsd_(a.amt)}) : gpT('{a} cash advance',{a:kfUsd_(a.amt)}))+'</b> · '+esc(gpT('settled {date}',{date:kfDay_(a.settled.date)}))+'<br><span class="hint">'+esc(gpT('{s} spent · {r} returned · {n} spends logged',{s:kfUsd_(a.settled.spent), r:kfUsd_(a.settled.returned), n:a.spends.length}))+'</span></p>'; }).join('')+'</details>';
  return h+'</div>';
}
/* Stats: a quarter, a year, or months of your own */
function hfStatsHtml_(D){
  var now=D.thisMonth, st=S.hf.st || (S.hf.st={ p:'quarter', y:Number(now.slice(0,4)), i:Math.floor((Number(now.slice(5,7))-1)/3), from:hfAddMonths_(now,-5), to:now });
  var P=st.p, inP=function(m){ var y=Number(m.slice(0,4)), q=Math.floor((Number(m.slice(5,7))-1)/3); return P==='custom' ? (m>=st.from && m<=st.to) : y===st.y && (P==='year' || q===st.i); };
  var title=P==='custom' ? hfMonthName_(st.from)+' – '+hfMonthName_(st.to) : P==='year' ? String(st.y) : 'Q'+(st.i+1)+' '+st.y;
  var h='<div class="kfStats" id="hfStats"><div class="kfSeg" role="group">'+[['quarter','Quarter'],['year','Year'],['custom','Custom']].map(function(x){ return '<button type="button" data-hfstp="'+x[0]+'" class="'+(P===x[0]?'on':'')+'" aria-pressed="'+(P===x[0])+'">'+esc(t(x[1]))+'</button>'; }).join('')+'</div>';
  if(P==='custom') h+='<div class="kfCard"><div class="kfTwo"><label>'+esc(t('From'))+'<input type="month" id="hfStFrom" value="'+st.from+'" min="'+D.from+'" max="'+now+'"></label><label>'+esc(t('To'))+'<input type="month" id="hfStTo" value="'+st.to+'" min="'+D.from+'" max="'+now+'"></label></div>'+
    (st.from>st.to ? '<p class="hint kfWarn" id="hfStNote">'+esc(t('The start is after the end — change one of them.'))+'</p>' : '')+'</div>';
  else h+='<div class="kfWeek"><button type="button" class="kfWkBtn" data-hfsti="-1" aria-label="'+esc(t('Earlier'))+'">‹</button><b class="kfStTitle" id="hfStTitle">'+esc(title)+'</b><button type="button" class="kfWkBtn" data-hfsti="1" aria-label="'+esc(t('Later'))+'">›</button></div>';
  var ms=(D.hist||[]).filter(function(x){ return inP(x.month) && (x.spent>0 || x.nights>0); });
  if(!ms.length) return h+'<div class="kfCard"><p class="hint" id="hfStNone">'+esc(t('Nothing logged in this period yet.'))+'</p></div></div>';
  var St=Math.round(ms.reduce(function(a,x){ return a+x.spent; },0)*100)/100, Nt=ms.reduce(function(a,x){ return a+x.nights; },0);
  var busy=ms.reduce(function(a,x){ return x.nights>a.nights ? x : a; }, ms[0]), most=ms.reduce(function(a,x){ return x.spent>a.spent ? x : a; }, ms[0]);
  var mon=function(m){ return t(KF_MON3[Number(m.slice(5,7))-1])+(P==='custom' && st.from.slice(0,4)!==st.to.slice(0,4) ? ' '+m.slice(2,4) : ''); };
  h+='<div class="kfBudget kfStHero" id="hfStHero"><small>'+esc(title)+'</small><div class="kfBig">'+kfUsd_(St)+'</div><small>'+esc(gpT('spent · {n} guest-nights',{n:String(Nt).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}))+'</small></div>';
  h+='<div class="kfTiles" id="hfStTiles">'+kfTile_(t('Average a month'), kfUsd_(St/ms.length), esc(gpT('{n} months',{n:ms.length})))+kfTile_(t('Cost a guest-night'), Nt ? kfUsd_(St/Nt) : '–')+
    kfTile_(t('Busiest month'), esc(mon(busy.month)), esc(gpT('{n} guest-nights',{n:busy.nights})))+kfTile_(t('Most spent'), kfUsd_(most.spent), esc(mon(most.month)))+'</div>';
  h+='<section class="kfCard"><h3>'+esc(t('Month by month'))+'</h3>'+kfBarsHtml_(ms.map(function(x){ return [esc(mon(x.month))+(x.month===now?' · '+esc(t('so far')):'')+' <small class="hint">· '+esc(gpT('{n} guest-nights',{n:x.nights}))+'</small>', x.spent]; }), 'hfStChart')+'</section>';
  var tot={}; ms.forEach(function(x){ Object.keys(x.cats||{}).forEach(function(c){ tot[c]=Math.round(((tot[c]||0)+x.cats[c])*100)/100; }); });
  var where=hfWhere_(tot);
  h+='<section class="kfCard"><h3>'+esc(t('Where it went'))+'</h3>'+(where.length ? kfBarsHtml_(where, 'hfStWhere') : '<p class="hint">'+esc(t('Nothing spent in this period.'))+'</p>')+'</section>';
  return h+'</div>';
}
function hfStStep_(dir){ var st=S.hf.st; if(st.p==='year'){ st.y+=dir; return; } st.i+=dir; if(st.i<0){ st.i=3; st.y--; } else if(st.i>3){ st.i=0; st.y++; } }
function hfPaneHtml_(){
  if(!hfHave_()){
    if(S.hf.err) return '<div class="card"><p class="sub" style="margin:0 0 8px">⚠️ '+esc(S.hf.err==='not_authorized' ? t('Hospitality’s finances are for Hospitality and the office.') : t('Couldn’t load Hospitality’s finances.'))+'</p><button class="btn ghost" id="hfRetry">'+esc(t('Try again'))+'</button></div>';
    return '<div class="card"><p class="sub" style="margin:0">'+esc(t('Loading…'))+'</p></div>';
  }
  var D=S.hf.data, sub=S.hf.sub||'over';
  var body=sub==='exp' ? hfExpHtml_(D) : sub==='adv' ? hfAdvHtml_(D) : sub==='stats' ? hfStatsHtml_(D) : hfOverHtml_(D);
  return '<div class="kfPane" id="hfPane" data-hfsubon="'+sub+'">'+hfSubsHtml_(D)+(sub==='stats'||sub==='adv' ? '' : hfMonthBarHtml_(D))+body+'</div>';
}
function hfNum_(id){ var el=document.getElementById(id); return el ? parseFloat(String(el.value).replace(/[$,\s]/g,'')) : NaN; }
function bindHf_(){
  var rt=document.getElementById('hfRetry'); if(rt) rt.onclick=function(){ S.hf.err=''; S.hf.errKey=''; render(); };
  var P=document.getElementById('hfPane'); if(!P) return;
  var D=S.hf.data;
  var go=function(m){ S.hf.month=m; S.hf.open={}; render(); };
  P.querySelectorAll('[data-hfmo]').forEach(function(b){ b.onclick=function(){ go(hfAddMonths_(D.month, Number(b.getAttribute('data-hfmo')))); }; });
  var tm=document.getElementById('hfThisMonth'); if(tm) tm.onclick=function(){ go(D.thisMonth); };
  P.querySelectorAll('[data-hfsub]').forEach(function(b){ b.onclick=function(){ S.hf.sub=b.getAttribute('data-hfsub'); S.hf.open={}; render(); }; });
  P.querySelectorAll('[data-hfcat]').forEach(function(b){ b.onclick=function(){ var p=b.getAttribute('data-hfcat').split('|'); S.hf.cat[p[0]]=p[1];
    b.parentNode.querySelectorAll('[data-hfcat]').forEach(function(x){ var on=x===b; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on); }); }; });
  P.querySelectorAll('[data-hfopen]').forEach(function(b){ b.onclick=function(){ var k=b.getAttribute('data-hfopen'); S.hf.open[k]=true; render();
    var f=document.getElementById(k==='exp' ? 'hfExpA' : 'hfSpA_'+k.slice(4)); if(f) f.focus(); }; });
  P.querySelectorAll('[data-hfclose]').forEach(function(b){ b.onclick=function(){ S.hf.open[b.getAttribute('data-hfclose')]=false; render(); }; });
  P.querySelectorAll('[data-hftick]').forEach(function(c){ c.onchange=function(){ hfSave_('tick', { id:c.getAttribute('data-hftick'), on:c.checked }); }; });
  P.querySelectorAll('[data-hfsprec]').forEach(function(c){ c.onchange=function(){ var p=c.getAttribute('data-hfsprec').split('|'); hfSave_('advSpendRec', { advanceId:p[0], id:p[1], on:c.checked }); }; });
  P.querySelectorAll('[data-hfdel]').forEach(function(b){ b.onclick=function(){
    if(!b.getAttribute('data-sure')){ b.setAttribute('data-sure','1'); b.textContent=t('Tap again to delete'); b.classList.add('sure'); return; }
    hfSave_('expDel', { id:b.getAttribute('data-hfdel') }); }; });
  var f=document.getElementById('hfExpF'); if(f) f.onsubmit=function(e){ e.preventDefault(); var v=hfNum_('hfExpA'); if(!(v>0)) return kfFail_('hfExpA', t('Type an amount above zero.'));
    hfSave_('exp', { cat:S.hf.cat.exp, amt:v, memo:kfVal_('hfExpM'), date:kfVal_('hfExpD'), rec:kfChecked_('hfExpR') }, function(){ S.hf.open.exp=false; }); };
  P.querySelectorAll('[data-hfspf]').forEach(function(fm){ fm.onsubmit=function(e){ e.preventDefault(); var id=fm.getAttribute('data-hfspf'), v=hfNum_('hfSpA_'+id);
    if(!(v>0)) return kfFail_('hfSpA_'+id, t('Type an amount above zero.'));
    hfSave_('advSpend', { advanceId:id, cat:S.hf.cat.sp, amt:v, memo:kfVal_('hfSpM_'+id), date:kfVal_('hfSpD_'+id), rec:kfChecked_('hfSpR_'+id) }, function(){ S.hf.open['adv:'+id]=false; }); }; });
  P.querySelectorAll('[data-hfstp]').forEach(function(b){ b.onclick=function(){ S.hf.st.p=b.getAttribute('data-hfstp'); render(); }; });
  P.querySelectorAll('[data-hfsti]').forEach(function(b){ b.onclick=function(){ hfStStep_(Number(b.getAttribute('data-hfsti'))); render(); }; });
  ['hfStFrom','hfStTo'].forEach(function(id){ var el=document.getElementById(id); if(el) el.onchange=function(){ if(!el.value) return; S.hf.st[id==='hfStFrom'?'from':'to']=el.value; render(); }; });
}
