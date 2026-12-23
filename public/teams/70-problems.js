/* Admin → 🩺 App problems (Dec 2026, Uriah: "start on the lost saves and error list"). What broke on people's phones (sent by the
   error boundary in teams.html), what crashed on the server, and saves turned away because too many came at once
   (api.js "App problems"). One row a problem, newest first: what, where, how many times, how many people — never who.
   "Fixed" takes a row off; it comes back if it happens again. Admins only. Words {en, km}; the Khmer is a draft. */
var AP_TX={
  loading:{ en:'Loading…', km:'កំពុងផ្ទុក…' },
  fail:{ en:'Could not load the list.', km:'មិនអាចផ្ទុកបញ្ជីបានទេ។' },
  again:{ en:'Try again', km:'ព្យាយាមម្តងទៀត' },
  none:{ en:'No problems in the last {n} days.', km:'គ្មានបញ្ហាក្នុងរយៈពេល {n} ថ្ងៃចុងក្រោយទេ។' },
  k_page:{ en:'📱 On a phone', km:'📱 លើទូរស័ព្ទ' },
  k_server:{ en:'🖥️ On the server', km:'🖥️ លើម៉ាស៊ីនមេ' },
  k_busy:{ en:'⏳ Save turned away', km:'⏳ ការរក្សាទុកត្រូវបានបដិសេធ' },
  times:{ en:'{n} times', km:'{n} ដង' }, once:{ en:'Once', km:'ម្តង' },
  people:{ en:'{n} people', km:'មនុស្ស {n} នាក់' }, person:{ en:'1 person', km:'មនុស្ស ១ នាក់' },
  last:{ en:'last {date}', km:'ចុងក្រោយ {date}' },
  fixed:{ en:'Fixed — take it off', km:'ដោះស្រាយរួច — ដកចេញ' },
  copy:{ en:'Copy the list', km:'ចម្លងបញ្ជី' },
  clear:{ en:'Clear all', km:'សម្អាតទាំងអស់' },
  sure:{ en:'Clear the whole list?', km:'សម្អាតបញ្ជីទាំងមូលឬ?' },
  how:{ en:'Copy the list and send it to whoever fixes the app. It says what broke and where, never who it happened to. A problem you take off comes back if it happens again.',
    km:'ចម្លងបញ្ជីនេះ ហើយផ្ញើទៅអ្នកដែលជួសជុលកម្មវិធី។ វាប្រាប់ថាអ្វីខូច និងនៅកន្លែងណា ប៉ុន្តែមិនប្រាប់ថាកើតលើនរណាទេ។ បញ្ហាដែលអ្នកដកចេញនឹងត្រឡប់មកវិញ បើវាកើតឡើងម្តងទៀត។' }
};
function ap_(k, v){ var x=AP_TX[k], s=(LANG==='km' ? x.km : x.en); for(var i in (v||{})) s=s.split('{'+i+'}').join(v[i]); return s; }
S.ap={ d:null, busy:false, err:false };
function apLoad_(op, key){
  if(S.ap.busy) return; S.ap.busy=true; S.ap.err=false;
  run('adminProblems', [S.auth.user, S.auth.pin, op||'', key||''], function(d){
    S.ap.busy=false; if(d && d.ok) S.ap.d=d; else S.ap.err=true;
    if(S.view==='admin') render();
  }, function(){ S.ap.busy=false; S.ap.err=true; if(S.view==='admin') render(); });
}
function apWhen_(iso){ var d=new Date(iso); return shortDay_(d)+', '+('0'+d.getHours()).slice(-2)+':'+('0'+d.getMinutes()).slice(-2); }
function apLine_(r){
  return [r.n>1 ? ap_('times',{n:r.n}) : ap_('once'), r.people>1 ? ap_('people',{n:r.people}) : r.people ? ap_('person') : '', ap_('last',{date:apWhen_(r.last)})].filter(Boolean).join(' · ');
}
function apHtml_(){
  var A=S.ap;
  if(A.err) return '<div class="card" id="apErr"><p>'+esc(ap_('fail'))+'</p><button class="btn ghost" data-ap="load">'+esc(ap_('again'))+'</button></div>';
  if(!A.d){ setTimeout(function(){ if(!S.ap.d) apLoad_(); }, 0); return '<div class="card"><p class="hint">'+esc(ap_('loading'))+'</p></div>'; }
  var rows=A.d.rows||[];
  if(!rows.length) return '<div class="card" id="apNone"><p>✓ '+esc(ap_('none',{n:A.d.keepDays}))+'</p><button class="btn small ghost" data-ap="load">↻</button></div>';
  return '<p class="hint" id="apHow">'+esc(ap_('how'))+'</p>'+
    '<div class="btnRow" style="margin:10px 0 12px"><button class="btn small ghost" data-ap="copy">📋 '+esc(ap_('copy'))+'</button><button class="btn small ghost" data-ap="load" aria-label="'+esc(ap_('again'))+'">↻</button><button class="btn small ghost" data-ap="clear">'+esc(ap_('clear'))+'</button></div>'+
    '<div id="apList">'+rows.map(function(r){
      return '<div class="card" data-aprow="'+esc(r.key)+'"><b>'+esc(ap_('k_'+(AP_TX['k_'+r.kind] ? r.kind : 'page')))+'</b>'+
        '<p style="margin:6px 0 2px;overflow-wrap:anywhere">'+esc(r.msg)+'</p>'+
        '<p class="hint" style="margin:0 0 6px;overflow-wrap:anywhere">'+esc([r.at, r.page].filter(Boolean).join(' · '))+'</p>'+
        '<p class="hint" style="margin:0 0 8px">'+esc(apLine_(r))+'</p>'+
        '<button class="btn small ghost" data-ap="fixed" data-apkey="'+esc(r.key)+'">✓ '+esc(ap_('fixed'))+'</button></div>';
    }).join('')+'</div>';
}
document.addEventListener('click', function(e){
  var b=e.target && e.target.closest && e.target.closest('[data-ap]'); if(!b || S.view!=='admin') return;
  var op=b.getAttribute('data-ap');
  if(op==='clear' && !gpAsk_(ap_('sure'))) return;
  gpTap();
  if(op==='copy'){
    gpCopyText_(((S.ap.d && S.ap.d.rows)||[]).map(function(r){ return '['+r.kind+'] '+r.msg+'\n  '+[r.at, r.page].filter(Boolean).join(' · ')+'\n  '+r.n+' times, '+r.people+' people, first '+r.first+', last '+r.last; }).join('\n\n'));
    return;
  }
  apLoad_(op==='load' ? '' : op, b.getAttribute('data-apkey')||'');
});
