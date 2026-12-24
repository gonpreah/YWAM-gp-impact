/* ==================== Projects & tasks scorecard — beta part 'workscore' (Dec 2026, Uriah) ====================
   "A scorecard for … each department's ministries projects in progress … how many projects and tasks are running, and how many are completed … and
   overall base … week by week." One card (`wscHtml_({where, dept, campus})`), read only, counted by the server (getWorkScore) from the tasks, projects
   and rocks people already keep — nobody types anything:
   - on the leadership meeting's Scorecard (27-meeting.js), on every leadership role's Overview (leadBaseHtml_; a department's director has their own
     department open first) and on a department meeting's Scorecard (72-deptmeet.js, that department by ministry);
   - Projects & rocks | Tasks; four figures; two small charts, thirteen weeks each (finished in the week · still going when the week ended), a tap or a
     hover says one week in words, a table of the same under it; then a row a department with its bar, opening to its ministries.
   Asked once and kept five minutes (`S.wsc`). Words inline {en, km}, Khmer a draft. */
var WSC_TX={
  title:{en:'Projects & tasks',km:'គម្រោង និងកិច្ចការ'}, base:{en:'The whole base',km:'មណ្ឌលទាំងមូល'},
  p:{en:'Projects & rocks',km:'គម្រោង និងថ្មធំ'}, t:{en:'Tasks',km:'កិច្ចការ'},
  run:{en:'Running now',km:'កំពុងដំណើរការ'}, openT:{en:'Still to do',km:'នៅត្រូវធ្វើ'}, fin13:{en:'Finished, 13 weeks',km:'រួចរាល់ ក្នុង ១៣ សប្ដាហ៍'}, last:{en:'Finished last week',km:'រួចរាល់សប្ដាហ៍មុន'},
  stuck:{en:'Stuck',km:'ជាប់គាំង'}, late:{en:'Late',km:'យឺត'}, before:{en:'{n} the week before',km:'សប្ដាហ៍មុននោះ {n}'}, along:{en:'{n}% along on average',km:'ជាមធ្យម {n}%'}, pc:{en:'{n}% of them all',km:'{n}% នៃទាំងអស់'},
  cFin:{en:'Finished each week',km:'រួចរាល់រៀងរាល់សប្ដាហ៍'}, cRunP:{en:'Running at the week’s end',km:'កំពុងដំណើរការនៅចុងសប្ដាហ៍'}, cRunT:{en:'Still to do at the week’s end',km:'នៅត្រូវធ្វើនៅចុងសប្ដាហ៍'},
  now:{en:'this week',km:'សប្ដាហ៍នេះ'}, wk:{en:'Week of {d}: {f} finished, {m} new, {r} still going',km:'សប្ដាហ៍ {d}៖ រួចរាល់ {f} · ថ្មី {m} · នៅបន្ត {r}'}, sofar:{en:'So far this week',km:'សប្ដាហ៍នេះមកទល់ពេលនេះ'},
  table:{en:'See it as a table',km:'មើលជាតារាង'}, week:{en:'Week of',km:'សប្ដាហ៍'}, fin:{en:'Finished',km:'រួចរាល់'}, made:{en:'New',km:'ថ្មី'}, still:{en:'Still going',km:'នៅបន្ត'},
  byDept:{en:'By department',km:'តាមផ្នែក'}, byMin:{en:'By ministry',km:'តាមកិច្ចការបម្រើ'}, own:{en:'The department itself',km:'ផ្នែកផ្ទាល់'},
  rowP:{en:'{r} running',km:'កំពុងដំណើរការ {r}'}, rowT:{en:'{r} to do',km:'នៅត្រូវធ្វើ {r}'}, rowF:{en:'{f} finished',km:'រួចរាល់ {f}'}, rowS:{en:'{n} stuck',km:'ជាប់គាំង {n}'}, rowL:{en:'{n} late',km:'យឺត {n}'},
  none:{en:'Nothing yet. Projects and tasks people add in GP Tasks are counted here by themselves.',km:'មិនទាន់មានទេ។ គម្រោង និងកិច្ចការដែលគេបន្ថែមក្នុង GP Tasks នឹងរាប់នៅទីនេះដោយស្វ័យប្រវត្តិ។'},
  quiet:{en:'Nothing yet: {names}',km:'មិនទាន់មាន៖ {names}'},
  how:{en:'Counted from GP Tasks, the projects board and this quarter’s rocks. Personal lists are left out.',km:'រាប់ពី GP Tasks ក្តារគម្រោង និងថ្មធំត្រីមាសនេះ។ បញ្ជីផ្ទាល់ខ្លួនមិនរាប់ទេ។'},
  loading:{en:'Counting projects and tasks…',km:'កំពុងរាប់គម្រោង និងកិច្ចការ…'}, failed:{en:'Could not load the projects and tasks.',km:'មិនអាចផ្ទុកគម្រោង និងកិច្ចការបានទេ។'}, again:{en:'Try again',km:'ព្យាយាមម្ដងទៀត'}
};
function wsc_(k, v){ var x=WSC_TX[k]||{}, s=(typeof LANG!=='undefined' && LANG==='km' && x.km) ? x.km : (x.en||''); if(v) Object.keys(v).forEach(function(n){ s=s.split('{'+n+'}').join(v[n]); }); return s; }
var WSC_KEEP_MS=5*60*1000;
function wscT_(){ var u=(S.auth && S.auth.user)||''; if(!S.wsc || S.wsc.user!==u) S.wsc={ user:u, d:{}, at:{}, err:{}, busy:{}, k:'p', open:{}, cam:'' }; return S.wsc; }
function wscOn_(){ return typeof featureOn_==='function' && featureOn_('workscore') && !S.guest && !S.student && !S.demo; }
function wscNeed_(cam){ var T=wscT_(); if(T.busy[cam] || (T.d[cam] && Date.now()-T.at[cam]<WSC_KEEP_MS) || (T.err[cam] && !T.d[cam])) return;
  T.busy[cam]=true;
  setTimeout(function(){ run('getWorkScore', [S.auth.user, S.auth.pin, cam], function(d){ T.busy[cam]=false; T.at[cam]=Date.now(); if(d && d.ok){ T.d[cam]=d; T.err[cam]=false; } else T.err[cam]=true; if(document.querySelector('[data-wsccard]')) render(); },
    function(){ T.busy[cam]=false; T.at[cam]=Date.now(); T.err[cam]=true; if(document.querySelector('[data-wsccard]')) render(); }); }, 0); }
function wscSum_(a){ return a.reduce(function(n, x){ return n+x; }, 0); }
function wscPc_(r){ var f=wscSum_(r.fin), n=f+r.open; return n ? Math.round(100*f/n) : null; }   // of everything finished in the thirteen weeks or still going, how much is finished
function wscHas_(r){ return !!(r.open || wscSum_(r.fin) || wscSum_(r.run)); }
function wscDay_(iso){ return hospDate_(iso); }
function wscSay_(D, r, i){ return (i===0 ? wsc_('sofar')+' · ' : '')+wsc_('wk',{ d:wscDay_(D.weeks[i]), f:r.fin[i], m:r.made[i], r:r.run[i] }); }
/* thirteen columns, oldest first; one hue; the biggest and the newest finished week carry their number, the rest say it on a tap */
function wscChart_(D, r, what, label, id){
  var v=r[what], max=Math.max.apply(null, v.concat([1])), top=v.indexOf(Math.max.apply(null, v));
  return '<figure class="wscFig"><figcaption>'+esc(label)+'</figcaption><div class="wscCols" role="group" aria-label="'+esc(label)+'">'+
    v.map(function(x, i){ return i; }).reverse().map(function(i){ var n=v[i], say=wscSay_(D, r, i);
      return '<button type="button" class="wscCol'+(i===0?' now':'')+'" data-wscwk="'+id+'|'+i+'" title="'+esc(say)+'" aria-label="'+esc(say)+'"><span>'+((i===top && n) || i===1 ? n : '')+'</span><i style="height:'+(n ? Math.max(4, Math.round(52*n/max)) : 0)+'px"></i></button>'; }).join('')+
    '</div><div class="wscAx"><span>'+esc(wscDay_(D.weeks[D.weeks.length-1]))+'</span><span>'+esc(wsc_('now'))+'</span></div></figure>'; }
function wscTile_(n, label, sub, bad){ return '<div class="wscTile'+(bad?' bad':'')+'"><b>'+n+'</b><span>'+esc(label)+'</span>'+(sub ? '<small>'+esc(sub)+'</small>' : '')+'</div>'; }
function wscTop_(D, r, k, id){
  var T=wscT_(), p=k==='p', bad=p ? r.stuck : r.late, at=T.wk && T.wk.id===id ? T.wk.i : 1;
  return '<div class="wscTiles">'+wscTile_(r.open, wsc_(p?'run':'openT'), p && r.pct!=null ? wsc_('along',{n:r.pct}) : '')+wscTile_(bad, wsc_(p?'stuck':'late'), '', bad>0)+
      wscTile_(r.fin[1], wsc_('last'), wsc_('before',{n:r.fin[2]}))+wscTile_(wscSum_(r.fin), wsc_('fin13'), wscPc_(r)==null ? '' : wsc_('pc',{n:wscPc_(r)}))+'</div>'+
    '<div class="wscFigs">'+wscChart_(D, r, 'fin', wsc_('cFin'), id)+wscChart_(D, r, 'run', wsc_(p?'cRunP':'cRunT'), id)+'</div><p class="wscSay" id="wscSay_'+id+'" aria-live="polite">'+esc(wscSay_(D, r, at))+'</p>'+
    '<details class="wscTbl"><summary>'+esc(wsc_('table'))+'</summary><table><thead><tr>'+['week','fin','made','still'].map(function(x){ return '<th>'+esc(wsc_(x))+'</th>'; }).join('')+'</tr></thead><tbody>'+
      D.weeks.map(function(w, i){ return '<tr><td>'+esc(wscDay_(w))+(i===0 ? ' · '+esc(wsc_('now')) : '')+'</td><td>'+r.fin[i]+'</td><td>'+r.made[i]+'</td><td>'+r.run[i]+'</td></tr>'; }).join('')+'</tbody></table></details>'; }
function wscLine_(name, r, k){ var pc=wscPc_(r), bad=k==='p' ? r.stuck : r.late, f=wscSum_(r.fin);
  return '<span class="wscRowTop"><b>'+esc(name)+'</b><span class="wscPct">'+(pc==null ? '—' : pc+'%')+'</span></span><span class="lwoBar"><i style="width:'+(pc||0)+'%"></i></span>'+
    '<span class="wscRowSub">'+esc(wsc_(k==='p'?'rowP':'rowT',{r:r.open})+' · '+wsc_('rowF',{f:f}))+(bad ? ' · <em>⚠️ '+esc(wsc_(k==='p'?'rowS':'rowL',{n:bad}))+'</em>' : '')+'</span>'; }
function wscMins_(d, k){ var on=d.mins.filter(function(m){ return wscHas_(m[k]); }).sort(function(a, b){ return (a.min==='')-(b.min==='') || t(a.min).localeCompare(t(b.min)); });
  return on.map(function(m){ return '<div class="wscMin" data-wscmin="'+esc(d.dept+'|'+m.min)+'">'+wscLine_(m.min ? t(m.min) : wsc_('own'), m[k], k)+'</div>'; }).join(''); }
function wscHtml_(o){
  o=o||{}; if(!wscOn_()) return ''; var T=wscT_(), adm=S.me && S.me.isAdmin && !o.campus, cam=o.campus || (adm && T.cam) || S.me.campus, D=T.d[cam], k=T.k, first=o.dept||'';
  wscNeed_(cam);
  var h='<div class="card wscCard" id="wsc_'+esc(o.where||'')+'" data-wsccard="'+esc(o.where||'')+'"><div class="lmRowHead"><div class="goalCardTitle">📈 '+esc(wsc_('title'))+(typeof betaTag_==='function' ? betaTag_('workscore') : '')+'</div></div>';
  if(!D) return h+'<p class="sub" style="margin:6px 0 0">'+esc(wsc_(T.err[cam] ? 'failed' : 'loading'))+'</p>'+(T.err[cam] ? '<button class="btn small" data-wscagain="'+esc(cam)+'" style="margin-top:8px">'+esc(wsc_('again'))+'</button>' : '')+'</div>';
  if(adm) h+='<div class="campusSeg wscSeg">'+CAMPUSES.map(function(c){ return '<button class="campusBtn'+(c.id===cam?' on':'')+'" data-wsccam="'+esc(c.id)+'" aria-pressed="'+(c.id===cam)+'">'+esc(t(c.name))+'</button>'; }).join('')+'</div>';
  h+='<div class="campusSeg wscSeg" role="group">'+['p','t'].map(function(x){ return '<button class="campusBtn'+(x===k?' on':'')+'" data-wsck="'+x+'" aria-pressed="'+(x===k)+'">'+esc(wsc_(x))+'</button>'; }).join('')+'</div>';
  var one=o.only ? D.depts.filter(function(d){ return d.dept===o.only; })[0] : null, R=o.only ? (one && one[k]) : D.all && D.all[k];
  if(o.only || !D.all){ if(!R || !wscHas_(R)) return h+'<p class="sub wscNone" style="margin:8px 0 0">'+esc(wsc_('none'))+'</p></div>'; }
  h+='<div class="wscHead">'+esc(o.only ? t(o.only) : wsc_('base'))+'</div>'+(wscHas_(R) ? wscTop_(D, R, k, (o.where||'x')) : '<p class="sub wscNone">'+esc(wsc_('none'))+'</p>');
  if(o.only) h+='<div class="wscHead">'+esc(wsc_('byMin'))+'</div>'+wscMins_(one, k);
  else {
    var by={}; D.depts.forEach(function(d){ by[d.dept]=d; });
    var names=Object.keys(getDepartments(cam)); D.depts.forEach(function(d){ if(names.indexOf(d.dept)===-1) names.push(d.dept); });
    var busy=names.filter(function(d){ return by[d] && wscHas_(by[d][k]); }).sort(function(a, b){ return (b===first)-(a===first) || (a===BL_DEPT)-(b===BL_DEPT) || t(a).localeCompare(t(b)); }), quiet=names.filter(function(d){ return busy.indexOf(d)===-1; });
    h+='<div class="wscHead">'+esc(wsc_('byDept'))+'</div>'+busy.map(function(d){ var key=cam+'|'+d, op=T.open[key]!==undefined ? T.open[key] : d===first;
      return '<div class="wscDept" data-wscdept="'+esc(d)+'"><button type="button" class="wscRow" data-wscopen="'+esc(key)+'" aria-expanded="'+op+'">'+wscLine_((op?'▾ ':'▸ ')+t(d), by[d][k], k)+'</button>'+(op ? '<div class="wscMins">'+wscMins_(by[d], k)+'</div>' : '')+'</div>'; }).join('')+
      (quiet.length ? '<p class="hint" data-wscquiet style="margin:8px 0 0">'+esc(wsc_('quiet',{names:quiet.map(function(d){ return t(d); }).join(', ')}))+'</p>' : '');
  }
  return h+'<p class="hint" style="margin:10px 0 0">'+esc(wsc_('how'))+'</p></div>';
}
document.addEventListener('click', function(e){
  var el=e.target && e.target.closest ? e.target.closest('[data-wscwk],[data-wsck],[data-wscopen],[data-wsccam],[data-wscagain]') : null; if(!el) return; var T=wscT_(), v;
  if((v=el.getAttribute('data-wscwk'))){   // one week in words, with no redraw
    v=v.split('|'); var i=Number(v[1]), say=document.getElementById('wscSay_'+v[0]), card=el.closest('[data-wsccard]'); T.wk={ id:v[0], i:i };
    if(say) say.textContent=el.getAttribute('aria-label'); if(card) card.querySelectorAll('.wscCol').forEach(function(b){ b.classList.toggle('sel', b.getAttribute('data-wscwk')===v[0]+'|'+i); }); return; }
  gpTap();
  if((v=el.getAttribute('data-wsck'))) T.k=v; else if((v=el.getAttribute('data-wsccam'))) T.cam=v; else if((v=el.getAttribute('data-wscagain'))) T.err[v]=false;
  else if((v=el.getAttribute('data-wscopen'))) T.open[v]=el.getAttribute('aria-expanded')!=='true';
  render();
});
