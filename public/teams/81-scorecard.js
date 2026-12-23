/* A ministry's Scorecard now that nobody types numbers to report them (Dec 2026, Uriah: "great scorecards"). scoreBoardHtml_ (28-rocks.js)
   hands over to liveScoreHtml_ while gpNoTyping_() is true: on a ministry's Scorecard, its Today, My Home's widget, and the Advisory Board.
   - Only numbers that live: one the app counts, one with a figure in the last 26 weeks, or one with a goal. A number nobody fills in is not
     shown; one the app counts that has nothing yet waits, folded, under what would fill it.
   - A row: the figure, 13 weeks as bars with the goal as a line, and in words how it is doing. A tap opens 26 weeks (across New Year, from
     `last` in the ministry's answer), this quarter against the last, the best week, the usual week and where the figure comes from.
   - A week still going on is never "missed": it says how much is left to go.
   Goals are the same ones, set the same way (sbdGoals_, #sbdEdit); this only draws them. Words {en, km}; the Khmer is a draft.
   One listener on the document: data-lsc="open|metric" · "bar|week" · "copy". */
var LSC_TX={
  onNow:{ en:'{d} of {n} on target so far this week', km:'សម្រេចគោលដៅ {d} ក្នុងចំណោម {n} រហូតមកដល់ពេលនេះក្នុងសប្តាហ៍' }, onPast:{ en:'{d} of {n} on target in week {w}', km:'សម្រេចគោលដៅ {d} ក្នុងចំណោម {n} នៅសប្តាហ៍ទី {w}' },
  lastWas:{ en:'last week {d} of {n}', km:'សប្តាហ៍មុន {d} ក្នុងចំណោម {n}' },
  move:{ en:'Last week: {u} up, {d} down, {s} the same', km:'សប្តាហ៍មុន៖ កើន {u} · ថយ {d} · ដដែល {s}' }, moveNone:{ en:'The first weeks are coming in.', km:'សប្តាហ៍ដំបូងៗកំពុងចូលមក។' },
  soFar:{ en:'so far', km:'រហូតមកដល់ពេលនេះ' }, now:{ en:'now', km:'ឥឡូវ' }, wk:{ en:'week {w}', km:'សប្តាហ៍ទី {w}' }, asOf:{ en:'from week {w}', km:'ពីសប្តាហ៍ទី {w}' },
  hit:{ en:'On target', km:'សម្រេចគោលដៅ' }, miss:{ en:'Off target', km:'មិនទាន់ដល់គោលដៅ' }, toGo:{ en:'{n} to go this week', km:'នៅសល់ {n} ក្នុងសប្តាហ៍នេះ' }, over:{ en:'Over the limit by {n}', km:'លើសកម្រិត {n}' },
  goal:{ en:'Goal', km:'គោលដៅ' }, perWk:{ en:'a week', km:'ក្នុងមួយសប្តាហ៍' },
  upOn:{ en:'up {p}% on the week before', km:'កើន {p}% ធៀបនឹងសប្តាហ៍មុននោះ' }, downOn:{ en:'down {p}% on the week before', km:'ថយ {p}% ធៀបនឹងសប្តាហ៍មុននោះ' }, sameOn:{ en:'the same as the week before', km:'ដដែលដូចសប្តាហ៍មុននោះ' }, newOn:{ en:'nothing the week before', km:'គ្មានអ្វីនៅសប្តាហ៍មុននោះ' },
  lastWk:{ en:'Last week {v}', km:'សប្តាហ៍មុន {v}' }, noLast:{ en:'Nothing last week', km:'គ្មានអ្វីនៅសប្តាហ៍មុន' },
  streak:{ en:'{n} weeks in a row', km:'{n} សប្តាហ៍ជាប់គ្នា' },
  thisQ:{ en:'This quarter', km:'ត្រីមាសនេះ' }, lastQ:{ en:'Last quarter', km:'ត្រីមាសមុន' }, best:{ en:'Best week', km:'សប្តាហ៍ល្អបំផុត' }, low:{ en:'Lowest week', km:'សប្តាហ៍ទាបបំផុត' }, usual:{ en:'A usual week', km:'សប្តាហ៍ធម្មតា' },
  from:{ en:'What it counts', km:'អ្វីដែលវារាប់' }, w26:{ en:'The last 26 weeks. Tap a bar to see its week.', km:'២៦ សប្តាហ៍ចុងក្រោយ។ ប៉ះរបារមួយ ដើម្បីមើលសប្តាហ៍នោះ។' }, noneWk:{ en:'nothing', km:'គ្មាន' },
  wait:{ en:'Waiting for their first number', km:'កំពុងរង់ចាំចំនួនដំបូង' }, waitHint:{ en:'These fill in by themselves the first time it happens in the app.', km:'ចំនួនទាំងនេះបំពេញដោយខ្លួនឯង នៅពេលវាកើតឡើងលើកដំបូងក្នុងកម្មវិធី។' },
  empty:{ en:'Nothing has come in yet. Numbers show here as this ministry uses the app.', km:'មិនទាន់មានអ្វីចូលមកទេ។ ចំនួននឹងបង្ហាញនៅទីនេះ ពេលផ្នែកនេះប្រើកម្មវិធី។' },
  noGoals:{ en:'Set a goal and each week shows if you reached it.', km:'កំណត់គោលដៅ ហើយសប្តាហ៍នីមួយៗនឹងបង្ហាញថាបានសម្រេចឬអត់។' },
  copy:{ en:'Copy for the group chat', km:'ចម្លងសម្រាប់ក្រុមជជែក' }, title:{ en:'{m}: our week ({r})', km:'{m}៖ សប្តាហ៍របស់យើង ({r})' }, usually:{ en:'usually {n}', km:'ធម្មតា {n}' },
  more:{ en:'Tap a number to see more.', km:'ប៉ះចំនួនមួយ ដើម្បីមើលបន្ថែម។' }
};
function lsc_(k, v){ var x=LSC_TX[k]||{ en:k }, s=LANG==='km' && x.km ? x.km : x.en; Object.keys(v||{}).forEach(function(i){ s=s.split('{'+i+'}').join(v[i]); }); return s; }
var LSC_BACK=26, LSC_ROW=13, LSC_SHOW=6;
/* money under ten keeps its cents ("$0.62 a meal"), an average its tenth */
function lscFmt_(v, m){ if(v==null) return '—'; v=Number(v); if(m.indexOf('($)')>-1 && Math.abs(v)<10 && v%1) return '$'+v.toFixed(2); if(!/\((\$|%|1-10)\)/.test(m) && Math.abs(v)<20 && Math.abs(v%1)>.04) return v.toFixed(1); return fmt(v, m); }
/* the figure of week w (0 and under: last year's), or null. A week that is over with nothing in it is a 0 for something the app adds up,
   once it has started counting. */
function lscAt_(R, w){ var x=w>0 ? R.w[w] : R.l[52+w]; if(x!=null && x!=='' && !isNaN(Number(x))) return Number(x); return R.auto && R.mode==='sum' && R.first!=null && w>R.first && w<R.now ? 0 : null; }
function lscRow_(m, data, wk, goals, auto){
  var R={ m:m, w:(data.entries||{})[m]||{}, l:(data.last||{})[m]||{}, mode:modeOf(m), g:goals[m]||null, auto:auto, first:null, low:!!LOWER_BETTER[m], now:Number(thisWeek()), wk:wk };
  Object.keys(R.w).forEach(function(k){ k=Number(k); if(R.first==null || k<R.first) R.first=k; }); Object.keys(R.l).forEach(function(k){ k=Number(k)-52; if(R.first==null || k<R.first) R.first=k; });
  R.live=false; for(var i=wk; i>wk-LSC_BACK; i--) if(lscAt_(R, i)!=null){ R.live=true; break; }
  R.cur=wk===R.now; R.v=lscAt_(R, wk); R.at=wk;
  if(R.v==null && R.mode!=='sum') for(var j=wk-1; j>wk-5 && R.v==null; j--){ R.v=lscAt_(R, j); if(R.v!=null) R.at=j; }   // a level or a score still stands until the next one
  R.a=lscAt_(R, wk-1); R.b=lscAt_(R, wk-2);
  /* open: the week isn't over and a sum can still grow, so short of the goal is "to go", not missed */
  R.open=R.cur && R.mode==='sum'; R.on=sbdOn_(R.g, R.v==null && R.open ? 0 : R.v); if(R.open && R.g && R.g.dir!=='lte' && R.on===false) R.on=null;
  R.lastOn=R.g ? sbdOn_(R.g, R.a) : null;
  /* what is compared: for a sum, the last week that is over with the one before; for a level, now with last week */
  var p=R.open ? [R.b, R.a] : [R.a, R.at===wk ? R.v : null]; R.prev=p[0]; R.new_=p[1];
  R.dir=p[0]==null || p[1]==null ? null : p[1]>p[0] ? 1 : p[1]<p[0] ? -1 : 0;
  return R;
}
function lscModel_(campus, dept, ministry, data, wk){
  var auto=toolMetricsFor(campus, dept, ministry).concat(autoMetricsFor(campus, dept, ministry)), goals=sbdGoals_(campus, dept, ministry); wk=Number(wk);
  var all=metricsFor(campus, dept, ministry).map(function(m){ return lscRow_(m, data||{}, wk, goals, auto.indexOf(m)>-1); });
  var live=all.filter(function(r){ return r.live || r.g; }), recent=function(r){ return (r.g?4:0)+((r.v||r.a) ? 2 : 0)+(r.live?1:0); };
  live=live.map(function(r,i){ return [r,i]; }).sort(function(a,b){ return recent(b[0])-recent(a[0]) || a[1]-b[1]; }).map(function(x){ return x[0]; });
  return { live:live, wait:all.filter(function(r){ return !r.live && !r.g && r.auto; }), goals:live.filter(function(r){ return r.g; }), wk:wk, cur:wk===Number(thisWeek()) };
}
function lscHead_(M){
  var c=function(k, v){ return M.goals.filter(function(r){ return r[k]===v; }).length; };
  if(M.goals.length) return '<b>'+esc(lsc_(M.cur?'onNow':'onPast',{ d:c('on',true), n:M.goals.length, w:M.wk }))+'</b>'+(M.cur && M.goals.some(function(r){ return r.lastOn!=null; }) ? ' <span class="hint">· '+esc(lsc_('lastWas',{ d:c('lastOn',true), n:M.goals.length }))+'</span>' : '');
  var n=function(d){ return M.live.filter(function(r){ return r.dir===d; }).length; };
  if(!M.live.length) return '';
  return '<span class="hint">'+esc(n(1)+n(-1)+n(0) ? lsc_('move',{ u:n(1), d:n(-1), s:n(0) }) : lsc_('moveNone'))+'</span>';
}
function lscCmp_(R){
  if(R.dir==null) return '';
  var p=pctChange(R.prev, R.new_), good=R.dir===0 ? '' : (R.dir>0)!==R.low ? ' good' : ' bad', w=R.dir===0 ? lsc_('sameOn') : p==null ? lsc_('newOn') : lsc_(R.dir>0?'upOn':'downOn',{ p:Math.abs(p) });
  return '<span class="lscCmp'+(p==null ? '' : good)+'">'+(R.dir>0?'▲ ':R.dir<0?'▼ ':'')+esc(w)+'</span>';
}
/* one line of words under the name: against the goal, else how it moves */
function lscSay_(R){
  var g=R.g, gap;
  if(g){
    if(R.on===true){ var n=lscStreak_(R); return '<span class="lscSt on">✓ '+esc(lsc_('hit'))+'</span>'+(n>1 ? ' · '+esc(lsc_('streak',{ n:n })) : ''); }
    if(R.on===null && R.open && g.dir!=='lte'){ gap=g.goal-(R.v||0); return '<span class="lscSt go">'+esc(lsc_('toGo',{ n:lscFmt_(gap, R.m) }))+'</span>'+(R.a!=null ? ' · '+esc(lsc_('lastWk',{ v:lscFmt_(R.a, R.m) }))+(R.lastOn===true?' ✓':R.lastOn===false?' ✗':'') : ''); }
    if(R.on===false) return '<span class="lscSt off">✗ '+esc(g.dir==='lte' ? lsc_('over',{ n:lscFmt_(R.v-g.goal, R.m) }) : lsc_('miss'))+'</span>'+(lscCmp_(R) ? ' · '+lscCmp_(R) : '');
  }
  if(R.open) return (R.a!=null ? esc(lsc_('lastWk',{ v:lscFmt_(R.a, R.m) })) : '')+(lscCmp_(R) ? (R.a!=null?' · ':'')+lscCmp_(R) : '');
  return lscCmp_(R);
}
function lscStreak_(R){ var n=0, w=R.wk; if(R.cur && R.on!==true) w--; for(; w>R.wk-LSC_BACK; w--){ if(sbdOn_(R.g, lscAt_(R, w))!==true) break; n++; } return n; }
function lscWkName_(w){ var y=thisWeekYear(); return w>0 ? weekRange_(w, y).short : weekRange_(52+w, y-1).short; }
/* n weeks of bars. The goal is a line across them, so which side a bar is on is seen without its colour; `big` bars can be tapped. */
function lscBars_(R, n, big){
  var vs=[], w, top=R.g ? Number(R.g.goal) : 0, i;
  for(w=R.wk-n+1; w<=R.wk; w++){ var v=lscAt_(R, w); vs.push([w, v]); if(v>top) top=v; } if(R.m.indexOf('(%)')>-1) top=Math.max(top, 100); top=top||1;
  var say=vs.filter(function(x){ return x[1]!=null; }).map(function(x){ return lscWkName_(x[0])+': '+lscFmt_(x[1], R.m); }).join('; ');
  var h='<div class="lscBars'+(big?' big':'')+'"'+(big ? '' : ' role="img" aria-label="'+esc(t(R.m)+'. '+say)+'"')+'>'+(R.g ? '<i class="lscGoal" style="bottom:'+(Math.min(1, R.g.goal/top)*100).toFixed(1)+'%"></i>' : '');
  for(i=0; i<vs.length; i++){ var x=vs[i], o=sbdOn_(R.g, x[1]), open=R.open && x[0]===R.wk, cls=(o===true?' on':o===false && !open?' off':'')+(open?' open':'')+(x[1]==null?' none':'');
    var bar='<i style="height:'+(x[1]>0 ? Math.max(5, x[1]/top*100).toFixed(1) : 0)+'%"></i>';
    h+=big ? '<button type="button" class="lscB'+cls+'" data-lsc="bar|'+x[0]+'" aria-label="'+esc(lscWkName_(x[0])+': '+(x[1]==null ? lsc_('noneWk') : lscFmt_(x[1], R.m)))+'">'+bar+'</button>' : '<span class="lscB'+cls+'">'+bar+'</span>'; }
  return h+'</div>';
}
function lscMore_(R){
  var q=qOf(R.wk), tot=function(o, k){ return aggregate(o, R.mode, k); }, a=tot(R.w, q), b=q>0 ? tot(R.w, q-1) : tot(R.l, 3), vs=[], w;
  for(w=R.wk-(R.open?1:0); w>R.wk-LSC_BACK; w--){ var v=lscAt_(R, w); if(v!=null) vs.push([w, v]); }
  var best=vs.slice().sort(function(x,y){ return R.low ? x[1]-y[1] : y[1]-x[1]; })[0], avg=vs.length ? vs.reduce(function(s,x){ return s+x[1]; },0)/vs.length : null, gl=kpiGloss(R.m);
  var tile=function(k, v, sub){ return '<div class="lscTile"><b>'+esc(v)+'</b><span>'+esc(lsc_(k))+'</span>'+(sub ? '<small>'+esc(sub)+'</small>' : '')+'</div>'; };
  var from=lscWkName_(R.wk-LSC_BACK+1).split(' – ')[0], to=lscWkName_(R.wk).split(' – ')[0];
  return '<div class="lscMore">'+lscBars_(R, LSC_BACK, true)+'<div class="lscAxis"><span>'+esc(from)+'</span><span>'+esc(to)+'</span></div><p class="lscPick" aria-live="polite">'+esc(lsc_('w26'))+'</p>'+
    '<div class="lscTiles">'+tile('thisQ', lscFmt_(a, R.m))+tile('lastQ', lscFmt_(b, R.m))+(best ? tile(R.low?'low':'best', lscFmt_(best[1], R.m), lscWkName_(best[0])) : '')+(avg!=null && vs.length>1 ? tile('usual', lscFmt_(avg, R.m)) : '')+'</div>'+
    (gl ? '<p class="lscFrom"><b>'+esc(lsc_('from'))+'</b> '+esc(t(gl))+'</p>' : '')+'</div>';
}
function lscRowHtml_(R, key){
  var open=(S.lscOpen||{})[key+'|'+R.m], sub=R.v==null && !R.open ? '' : R.at!==R.wk ? lsc_('asOf',{ w:R.at>0?R.at:52+R.at }) : R.open ? lsc_('soFar') : R.cur ? lsc_('now') : lsc_('wk',{ w:R.wk }), say=lscSay_(R);
  return '<div class="lscRow'+(open?' open':'')+'" data-sbdrow="'+esc(R.m)+'"><button type="button" class="lscTop" data-lsc="open|'+esc(R.m)+'" aria-expanded="'+(open?'true':'false')+'">'+
    '<span class="lscName">'+esc(t(R.m))+(R.g ? '<small>🎯 '+esc(sbdGoalText_(R.g, R.m))+' '+esc(R.mode==='sum' ? lsc_('perWk') : '')+'</small>' : '')+'</span>'+
    '<span class="lscVal"><b class="sbdVal">'+esc(R.v==null ? (R.open ? '0' : '—') : lscFmt_(R.v, R.m))+'</b>'+(sub ? '<small>'+esc(sub)+'</small>' : '')+'</span></button>'+
    (open ? '' : lscBars_(R, LSC_ROW))+(say ? '<div class="lscSay">'+say+'</div>' : '')+(open ? lscMore_(R) : '')+'</div>';
}
/* what goes to the group chat: the last week that is over */
function lscText_(key){
  var p=key.split('|'), data=lscData_[key]; if(!data) return '';
  var now=Number(thisWeek()), wk=Number(data.wk)===now && now>1 ? now-1 : Number(data.wk), M=lscModel_(p[0], p[1], p[2], data.d, wk);
  return '📊 '+lsc_('title',{ m:t(p[2]), r:lscWkName_(wk) })+'\n'+M.live.filter(function(r){ return r.v!=null && (r.v || r.g); }).map(function(r){
    return (r.on===true?'✅ ':r.on===false?'🔸 ':'• ')+t(r.m)+': '+lscFmt_(r.v, r.m)+(r.g ? ' ('+lsc_('goal')+' '+sbdGoalText_(r.g, r.m)+')' : '')+(r.dir ? ' '+(r.dir>0?'▲':'▼') : ''); }).join('\n');
}
var lscData_={};
function liveScoreHtml_(campus, dept, ministry, data, wk, readOnly){
  var M=lscModel_(campus, dept, ministry, data, wk), key=rkKey_(campus, dept, ministry); if(!M.live.length && !M.wait.length && readOnly) return '';
  lscData_[key]={ d:data||{}, wk:Number(wk) };
  var canSet=!readOnly && canEditMetricsClient_(campus, dept, ministry), all=S.sbdAll===key, max=Math.max(LSC_SHOW, M.goals.length), list=all ? M.live : M.live.slice(0, max);
  var h='<div class="card sbd lsc" id="scoreBoard" data-sbd="'+esc(key)+'"><div class="lmRowHead sbdHead"><div style="min-width:0"><div class="goalCardTitle">📊 '+esc(t('Scorecard'))+'</div><div class="sbdLine" id="sbdHeadline">'+lscHead_(M)+'</div></div>'+
    (canSet && M.live.length+M.wait.length ? '<button class="linkbtn inline" id="sbdEdit">🎯 '+esc(M.goals.length ? t('Goals') : t('Set goals'))+'</button>' : '')+'</div>';
  if(canSet && !M.goals.length && M.live.length) h+='<p class="hint" style="margin:0 0 6px">'+esc(lsc_('noGoals'))+'</p>';
  if(!M.live.length) h+='<p class="sub" id="lscEmpty" style="margin:4px 0 8px">'+esc(lsc_('empty'))+'</p>';
  h+=list.map(function(r){ return lscRowHtml_(r, key); }).join('');
  if(M.live.length>max) h+='<button class="linkbtn inline" id="sbdAll">'+esc(all ? t('Show fewer') : gpT('Show all {n} numbers',{ n:M.live.length }))+'</button>';
  if(M.wait.length) h+='<details class="lscWait" id="lscWait"><summary>⏳ '+esc(lsc_('wait'))+' · '+M.wait.length+'</summary><p class="hint" style="margin:4px 0">'+esc(lsc_('waitHint'))+'</p>'+M.wait.map(function(r){ var g=kpiGloss(r.m); return '<p class="lscW"><b>'+esc(t(r.m))+'</b>'+(g ? ' '+esc(t(g)) : '')+'</p>'; }).join('')+'</details>';
  if(!readOnly && M.live.some(function(r){ return r.v||r.a; })) h+='<button type="button" class="btn ghost small lscCopy" data-lsc="copy">📋 '+esc(lsc_('copy'))+'</button>';
  return h+'</div>';
}
/* the goals form offers the numbers that live (or already have a goal), with what a usual week looks like */
function lscGoalMetrics_(campus, dept, ministry, data, wk){ var M=lscModel_(campus, dept, ministry, data, wk); return M.live.concat(M.wait).map(function(r){ return r.m; }); }
function lscUsual_(campus, dept, ministry, data, wk, m){
  var R=lscRow_(m, data||{}, Number(wk), {}, true), s=0, n=0; for(var w=R.wk-1; w>R.wk-LSC_ROW; w--){ var v=lscAt_(R, w); if(v!=null){ s+=v; n++; } }
  return n>1 ? lsc_('usually',{ n:lscFmt_(s/n>=20 ? Math.round(s/n) : s/n, m) }) : '';
}
document.addEventListener('click', function(e){
  var b=e.target && e.target.closest && e.target.closest('[data-lsc]'); if(!b) return;
  var a=b.getAttribute('data-lsc'), i=a.indexOf('|'), op=i<0 ? a : a.slice(0, i), x=a.slice(i+1), card=b.closest('.lsc'); if(!card) return; var key=card.getAttribute('data-sbd');
  if(op==='open'){ S.lscOpen=S.lscOpen||{}; S.lscOpen[key+'|'+x]=!S.lscOpen[key+'|'+x]; gpTap(); render(); }
  else if(op==='copy'){ gpTap(); gpCopyText_(lscText_(key)); }
  else if(op==='bar'){ card.querySelectorAll('.lscB.pick').forEach(function(o){ o.classList.remove('pick'); }); b.classList.add('pick'); var p=b.closest('.lscMore').querySelector('.lscPick'); if(p) p.textContent=b.getAttribute('aria-label'); }
});
