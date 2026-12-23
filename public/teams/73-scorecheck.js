/* Admin → 🚦 Scorecard check (Dec 2026, Uriah: "help me see the ministries where there aren't numbers for scorecards yet and how
   we could incorporate tools for them"). One campus at a time, every ministry's numbers: how many came in during the last four
   weeks, which a tool fills in but holds nothing yet, and which have no tool at all — with the tool that would give them.
   Everything is worked out on the page from what is already on the phone (S.base.entries and taxonomy.js's toolMetricsFor);
   nothing is asked of the server. Admins only. Words {en, km}; the Khmer is a draft. */
var SC_TX={
  how:{ en:'The numbers of each ministry’s Scorecard that came in during the last four weeks.', km:'ចំនួនក្នុងតារាងពិន្ទុរបស់ផ្នែកនីមួយៗ ដែលបានចូលមកក្នុងរយៈពេលបួនសប្តាហ៍ចុងក្រោយ។' },
  tNone:{ en:'Nothing coming in', km:'គ្មានអ្វីចូលមក' }, tSome:{ en:'Some numbers coming in', km:'មានចំនួនខ្លះចូលមក' }, tAll:{ en:'All coming in', km:'ចូលមកទាំងអស់' },
  of:{ en:'{n} of {m}', km:'{n} ក្នុងចំណោម {m}' },
  live:{ en:'Coming in', km:'កំពុងចូលមក' }, wait:{ en:'The app counts it — nothing entered in its tool in four weeks', km:'កម្មវិធីរាប់វា — គ្មានអ្វីបញ្ចូលក្នុងឧបករណ៍របស់វាក្នុងបួនសប្តាហ៍' },
  no:{ en:'No tool fills this in yet', km:'មិនទាន់មានឧបករណ៍ណាបំពេញចំនួននេះទេ' }, idea:{ en:'What would fill it in', km:'អ្វីដែលអាចបំពេញវា' },
  loading:{ en:'Loading the base’s numbers…', km:'កំពុងផ្ទុកចំនួន…' }
};
function sc_(k, v){ var x=SC_TX[k], s=LANG==='km' ? x.km : x.en; for(var i in (v||{})) s=s.split('{'+i+'}').join(v[i]); return s; }
/* the tool each ministry with a gap would need, or where its numbers already are */
var SC_IDEA={
  'Sports':{ en:'A practice check-in: pick the team, tap who came, note a game or a salvation. Sessions, players, games and coaches would count themselves.', km:'ការចុះវត្តមានហ្វឹកហាត់៖ ជ្រើសក្រុម ចុចអ្នកដែលមក កត់ការប្រកួត ឬអ្នកទទួលជឿ។ វគ្គ កីឡាករ ការប្រកួត និងគ្រូបង្វឹកនឹងរាប់ដោយខ្លួនឯង។' },
  'Church Partnerships':{ en:'A list of partner churches with a visit log: each visit or call, what we did together, and how big the church is.', km:'បញ្ជីក្រុមជំនុំដៃគូ ជាមួយកំណត់ត្រាទស្សនកិច្ច៖ ទស្សនកិច្ច ឬការហៅទូរស័ព្ទនីមួយៗ អ្វីដែលយើងបានធ្វើជាមួយគ្នា និងទំហំក្រុមជំនុំ។' },
  'GP Media':{ en:'Followers come in once Facebook and YouTube are connected (GP Media → Our socials). Posts and requests done on time need a small request board.', km:'អ្នកតាមដានចូលមក ពេលភ្ជាប់ Facebook និង YouTube (GP Media → បណ្តាញសង្គមរបស់យើង)។ ការបង្ហោះ និងសំណើដែលធ្វើទាន់ពេល ត្រូវការក្តារសំណើតូចមួយ។' },
  'Finances':{ en:'The finance tool already knows when the books were last reconciled and what is unsettled; it could give days since reconciling and advances still open. No money amounts.', km:'ឧបករណ៍ហិរញ្ញវត្ថុដឹងហើយថា បញ្ជីបានផ្ទៀងផ្ទាត់ចុងក្រោយនៅពេលណា និងអ្វីមិនទាន់ទូទាត់។ វាអាចផ្តល់ចំនួនថ្ងៃចាប់ពីផ្ទៀងផ្ទាត់ និងប្រាក់បុរេប្រទានដែលនៅបើក។ គ្មានចំនួនទឹកប្រាក់ទេ។' },
  'SOMD':{ en:'If the school is running, its students can apply through the portal like the other schools, and enrolled and graduated count themselves.', km:'បើសាលាកំពុងដំណើរការ សិស្សអាចដាក់ពាក្យតាមវិបផតថលដូចសាលាផ្សេង ហើយចំនួនចុះឈ្មោះ និងបញ្ចប់ការសិក្សានឹងរាប់ដោយខ្លួនឯង។' },
  'BCS':{ en:'Counseling sessions need a tick on the student’s record. On a campus without the portal school, its students can apply through the portal first.', km:'វគ្គប្រឹក្សាត្រូវការសញ្ញាធីកលើកំណត់ត្រាសិស្ស។ នៅសាខាដែលមិនទាន់មានសាលាក្នុងវិបផតថល សិស្សអាចដាក់ពាក្យតាមវិបផតថលជាមុន។' },
  'SMS':{ en:'Pages, posts and filming hours need a small log the students keep as they post.', km:'ទំព័រ ការបង្ហោះ និងម៉ោងថត ត្រូវការកំណត់ត្រាតូចមួយដែលសិស្សធ្វើពេលបង្ហោះ។' },
  'DBS':{ en:'Outreach places and salvations could come from the school’s outreach, as the DTS’s do.', km:'ទីកន្លែងផ្សព្វផ្សាយ និងអ្នកទទួលជឿ អាចមកពីការផ្សព្វផ្សាយរបស់សាលា ដូច DTS ដែរ។' },
  'Evangelism':{ en:'Baptisms and people connected to a church could be two more boxes on “How did it go?” after an outreach.', km:'ពិធីជ្រមុជទឹក និងអ្នកដែលបានភ្ជាប់ទៅក្រុមជំនុំ អាចជាប្រអប់ពីរបន្ថែមនៅ “ទៅយ៉ាងណាដែរ?” ក្រោយការផ្សព្វផ្សាយ។' },
  'Cafe':{ en:'Weekly cups and income are put in on Friday; they could come from HangPopok’s weekly export.', km:'ចំនួនកែវ និងចំណូលប្រចាំសប្តាហ៍បញ្ចូលនៅថ្ងៃសុក្រ; វាអាចមកពីការនាំចេញប្រចាំសប្តាហ៍របស់ HangPopok។' },
  'Hospitality':{ en:'A guest’s rating could be one tap in the thank-you email after they leave; training hours could come from Friday staff development.', km:'ការវាយតម្លៃរបស់ភ្ញៀវអាចជាការចុចមួយក្នុងអ៊ីមែលអរគុណ; ម៉ោងបណ្តុះបណ្តាលអាចមកពីការអភិវឌ្ឍបុគ្គលិកថ្ងៃសុក្រ។' },
  'Culinary':{ en:'Hygiene checks could use the same tick list as Technical’s maintenance; food scores could be one tap after a meal.', km:'ការត្រួតពិនិត្យអនាម័យអាចប្រើបញ្ជីធីកដូចការថែទាំរបស់ផ្នែកបច្ចេកទេស; ពិន្ទុម្ហូបអាចជាការចុចមួយក្រោយអាហារ។' },
  'Technical':{ en:'Training hours and trainees need a line on each project: who was learning.', km:'ម៉ោងបណ្តុះបណ្តាល និងសិក្ខាកាម ត្រូវការបន្ទាត់មួយលើគម្រោងនីមួយៗ៖ អ្នកណាកំពុងរៀន។' },
  'Admin':{ en:'Visas processed could be a tick on the staff record when a visa or work permit is renewed.', km:'ទិដ្ឋាការដែលបានដំណើរការ អាចជាសញ្ញាធីកលើកំណត់ត្រាបុគ្គលិក ពេលបន្តទិដ្ឋាការ ឬប័ណ្ណការងារ។' },
  'Intercession':{ en:'The director’s weekly score is a judgement, so no tool gives it.', km:'ពិន្ទុប្រចាំសប្តាហ៍របស់នាយកជាការវិនិច្ឆ័យ ដូច្នេះគ្មានឧបករណ៍ណាផ្តល់វាទេ។' },
  'Worship':{ en:'Salvations could be a box beside how many came to each service.', km:'អ្នកទទួលជឿអាចជាប្រអប់មួយក្បែរចំនួនអ្នកមកកម្មវិធីនីមួយៗ។' }
};
['Sry Noi','LTN','Ponlork School'].forEach(function(m){ SC_IDEA[m]={ en:'Their quarterly book already holds students, staff, salvations and healings by school. It could fill the Scorecard in each quarter.', km:'សៀវភៅប្រចាំត្រីមាសរបស់គេមានសិស្ស បុគ្គលិក អ្នកទទួលជឿ និងការប្រោសឲ្យជា តាមសាលារួចហើយ។ វាអាចបំពេញតារាងពិន្ទុរៀងរាល់ត្រីមាស។' }; });
SC_IDEA['GP Education']={ en:'Switch on “count our numbers” in its school tool (Dashboard) once its students are in, and enrolled, discipleship, salvations and baptisms count themselves.', km:'បើក “រាប់ចំនួនរបស់យើង” ក្នុងឧបករណ៍សាលា (ផ្ទាំងគ្រប់គ្រង) ពេលបញ្ចូលសិស្សរួច នោះចំនួនចុះឈ្មោះ ការបណ្តុះបណ្តាលសិស្ស អ្នកទទួលជឿ និងពិធីជ្រមុជទឹកនឹងរាប់ដោយខ្លួនឯង។' };
/* one row a ministry: { dept, min, live, wait, none } (metric names) */
function scRows_(campus){
  var E=((S.base && S.base.entries) || {})[campus] || {}, now=thisWeek(), D=getDepartments(campus), out=[];   // {'Dept|Ministry|Metric': {week: value}}
  var has=function(k){ var w=E[k]; if(!w) return false; for(var i=now; i>now-4; i--) if(w[i]!==undefined && w[i]!==null && w[i]!=='') return true; return false; };
  Object.keys(D).forEach(function(dept){
    if(dept===BL_DEPT) return;
    Object.keys(D[dept]).forEach(function(min){
      var tool=toolMetricsFor(campus, dept, min), r={ dept:dept, min:min, live:[], wait:[], none:[] };
      D[dept][min].forEach(function(m){ (has(dept+'|'+min+'|'+m) ? r.live : tool.indexOf(m)>-1 ? r.wait : r.none).push(m); });
      out.push(r);
    });
  });
  return out;
}
function scHtml_(){
  var c=S.scCampus || (S.me && S.me.campus) || 'siemreap', h='';
  h+=addCampusTabsHtml_('data-sccampus', c)+
    '<p class="hint" id="scHow">'+esc(sc_('how'))+'</p>';
  if(!S.base) return h+'<div class="card"><p class="hint">'+esc(sc_('loading'))+'</p></div>';
  var rows=scRows_(c), n=function(r){ return r.live.length+r.wait.length+r.none.length; };
  var list=function(k, l){ return l.length ? '<p class="scList '+k+'"><b>'+esc(sc_(k))+'</b> '+l.map(function(m){ return esc(t(m)); }).join(' · ')+'</p>' : ''; };
  [['tNone', '🔴', function(r){ return !r.live.length; }], ['tSome', '🟡', function(r){ return r.live.length && r.live.length<n(r); }], ['tAll', '🟢', function(r){ return n(r)>0 && r.live.length===n(r); }]].forEach(function(g){
    var l=rows.filter(function(r){ return n(r)>0 && g[2](r); }); if(!l.length) return;
    h+='<div class="card" data-scgroup="'+g[0]+'"><h3 style="margin:0 0 6px">'+g[1]+' '+esc(sc_(g[0]))+' · '+l.length+'</h3>'+l.map(function(r){
      var idea=r.none.length && SC_IDEA[r.min];
      return '<details class="scRow" data-scrow="'+esc(r.dept+'|'+r.min)+'"><summary><span>'+esc(t(r.min))+'<small>'+esc(t(r.dept))+'</small></span><b>'+esc(sc_('of',{ n:r.live.length, m:n(r) }))+'</b></summary>'+
        list('live', r.live)+list('wait', r.wait)+list('no', r.none)+
        (idea ? '<p class="scList idea"><b>💡 '+esc(sc_('idea'))+'</b> '+esc(LANG==='km' ? idea.km : idea.en)+'</p>' : '')+'</details>';
    }).join('')+'</div>';
  });
  return h;
}
document.addEventListener('click', function(e){
  var b=e.target && e.target.closest && e.target.closest('[data-sccampus]'); if(!b || S.view!=='admin') return;
  S.scCampus=b.getAttribute('data-sccampus'); render();
});
