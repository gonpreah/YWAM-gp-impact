/* ==================== Around the department meeting (Dec 2026) — part of beta part 'deptmeet' (72-deptmeet.js) ====================
   - **What's waiting** (`dlLookHtml_`, `#dlLook`): each ministry of the department, how many things its own page is waiting on (api.js dmLook_ —
     counts only, never a name). First on the meeting's page, and read out in its Headlines part; 🗒️ puts one on the issues list.
   - **Get ready** (`dlPrepHtml_`, `#dlPrep`, My Home): the day before and the day of my own department's meeting — my late tasks, my ministry's
     numbers off track and rocks nobody has touched for a week. From the boot's `deptMeet` (dmGlance_); nothing is fetched. The bell on the day.
   - **What do I say?** (`dlSayHtml_`): a sentence to say in each part, folded in a real meeting.
   - **A practice run** (`dlDemoStart_`): the whole meeting with a made-up department, all on this phone — dmDo_, dmIssue_ and the rock line are
     answered here (`dlDemoDo_`), so nothing is sent, saved or told to anyone. Leaving it brings the real page back.
   Words {en, km} in DL_TX / DL_WAIT / DL_SAY; the Khmer is a draft. */
var DL_TX={
  title:{en:'What’s waiting in our ministries',km:'អ្វីដែលកំពុងរង់ចាំក្នុងការបម្រើរបស់យើង'}, sub:{en:'Counted from each ministry’s own page. Say it, or put it on the issues list.',km:'រាប់ពីទំព័ររបស់ការបម្រើនីមួយៗ។ និយាយប្រាប់ ឬដាក់ក្នុងបញ្ជីបញ្ហា។'},
  clear:{en:'Nothing waiting: {m}',km:'គ្មានអ្វីរង់ចាំ៖ {m}'}, none:{en:'Nothing is waiting in any ministry. Thank God!',km:'គ្មានអ្វីរង់ចាំក្នុងការបម្រើណាមួយទេ។ អរព្រះគុណ!'}, more:{en:'Show more',km:'បង្ហាញបន្ថែម'},
  prepT0:{en:'{d} meeting today',km:'ប្រជុំ{d}ថ្ងៃនេះ'}, prepT1:{en:'{d} meeting tomorrow',km:'ប្រជុំ{d}ថ្ងៃស្អែក'}, prepLate:{en:'Your late tasks',km:'កិច្ចការរបស់អ្នកដែលហួសកំណត់'}, prepOff:{en:'Numbers off track last week',km:'លេខមិនដើរតាមផែនការសប្តាហ៍មុន'}, prepRock:{en:'Rocks to update',km:'ថ្មធំដែលត្រូវធ្វើបច្ចុប្បន្នភាព'},
  prepOk:{en:'You’re ready. Think of one piece of good news to share.',km:'អ្នករួចរាល់ហើយ។ គិតពីដំណឹងល្អមួយដើម្បីចែករំលែក។'}, open:{en:'Open the meeting',km:'បើកប្រជុំ'}, going:{en:'The {d} meeting has started',km:'ប្រជុំ{d}បានចាប់ផ្តើមហើយ'}, bell:{en:'{d} meeting today',km:'ប្រជុំ{d}ថ្ងៃនេះ'},
  say:{en:'What do I say?',km:'តើខ្ញុំនិយាយអ្វី?'}, practice:{en:'Practice run',km:'សាកល្បង'}, practiceS:{en:'New to this? Walk through a made-up meeting first. Nothing is saved.',km:'ទើបចាប់ផ្តើម? សាកប្រជុំគំរូមួយសិន។ គ្មានអ្វីត្រូវបានរក្សាទុកទេ។'}, on:{en:'Practice: a made-up department. Nothing is saved or sent.',km:'សាកល្បង៖ ផ្នែកគំរូ។ គ្មានអ្វីត្រូវបានរក្សាទុក ឬផ្ញើទេ។'}, stop:{en:'Stop practising',km:'ឈប់សាកល្បង'}, over:{en:'That’s a whole meeting. You’re ready to lead one!',km:'នេះជាប្រជុំពេញលេញ។ អ្នកអាចដឹកនាំបានហើយ!'}
};
/* one | many; the same keys as DM_WAIT in api.js */
var DL_WAIT={
  tasks:['A task is late','{n} tasks are late','កិច្ចការ {n} ហួសកំណត់'], rocks:['A rock hasn’t been touched for two weeks','{n} rocks haven’t been touched for two weeks','ថ្មធំ {n} មិនបានធ្វើបច្ចុប្បន្នភាពពីរសប្តាហ៍ហើយ'],
  sp_due:['A practice isn’t written down','{n} practices aren’t written down','ការហ្វឹកហាត់ {n} មិនទាន់បានកត់ត្រា'], sp_quiet:['A player has gone quiet','{n} players have gone quiet','កីឡាករ {n} នាក់លែងឃើញមក'], sp_kit:['Something of the equipment to sort out','{n} pieces of equipment to sort out','ឧបករណ៍ {n} ត្រូវដោះស្រាយ'],
  sc_gone:['A student has stopped coming','{n} students have stopped coming','សិស្ស {n} នាក់ឈប់មករៀន'], ic_lead:['Nobody leads next Wednesday’s prayer yet','Nobody leads next Wednesday’s prayer yet','មិនទាន់មានអ្នកដឹកនាំការអធិស្ឋានថ្ងៃពុធក្រោយ'],
  me_late:['A post is late','{n} posts are late','ការបង្ហោះ {n} យឺត'], me_asks:['A story is waiting for an answer','{n} stories are waiting for an answer','រឿង {n} កំពុងរង់ចាំចម្លើយ'], mu_team:['Nobody is on next week’s worship team','Nobody is on next week’s worship team','មិនទាន់មានក្រុមថ្វាយបង្គំសម្រាប់សប្តាហ៍ក្រោយ'],
  ch_visit:['A church is due a visit','{n} churches are due a visit','ក្រុមជំនុំ {n} ដល់ពេលទៅលេង'], ch_need:['A church asked for something','{n} things churches asked for','សំណើ {n} ពីក្រុមជំនុំ'],
  cn_jobs:['A job at the next Community Night has nobody','{n} jobs at the next Community Night have nobody','ការងារ {n} នៅ Community Night ក្រោយមិនទាន់មានអ្នកធ្វើ'], cn_friend:['A new friend hasn’t been contacted','{n} new friends haven’t been contacted','មិត្តថ្មី {n} នាក់មិនទាន់បានទាក់ទង'],
  ev_told:['An outreach has no “How did it go?”','{n} outreaches have no “How did it go?”','ការផ្សព្វផ្សាយ {n} មិនទាន់ប្រាប់លទ្ធផល'], ev_lead:['An outreach in the next two weeks has no leader','{n} outreaches in the next two weeks have no leader','ការផ្សព្វផ្សាយ {n} ក្នុងពីរសប្តាហ៍ក្រោយ មិនទាន់មានអ្នកដឹកនាំ'],
  ot_team:['A team still needs something it should have by now','{n} teams still need something they should have by now','ក្រុម {n} នៅខ្វះអ្វីដែលគួរមានហើយ'], sr_quarter:['Last quarter isn’t written down','Last quarter isn’t written down','ត្រីមាសមុនមិនទាន់បានកត់ត្រា'], ca_week:['Last week’s cups and income aren’t in','Last week’s cups and income aren’t in','ចំនួនកែវ និងចំណូលសប្តាហ៍មុនមិនទាន់បានបញ្ចូល'],
  te_fix:['A repair is waiting','{n} repairs are waiting','ការជួសជុល {n} កំពុងរង់ចាំ'], te_due:['An A/C or a check is late','{n} A/Cs and checks are late','ម៉ាស៊ីនត្រជាក់ និងការត្រួតពិនិត្យ {n} យឺត'],
  ho_beds:['A group arriving within six weeks has no beds yet','{n} groups arriving within six weeks have no beds yet','ក្រុម {n} ដែលនឹងមកក្នុង ៦ សប្តាហ៍ មិនទាន់មានគ្រែ'], ho_free:['Someone cancelled and their beds are still booked','{n} cancelled groups still have beds booked','ក្រុម {n} បានលុបចោល តែគ្រែនៅកក់ទុក'],
  ho_list:['Next week’s morning chores aren’t out yet','Next week’s morning chores aren’t out yet','តារាងការងារពេលព្រឹកសប្តាហ៍ក្រោយមិនទាន់ចេញ'], cu_list:['Next week’s cooking schedule isn’t out yet','Next week’s cooking schedule isn’t out yet','តារាងធ្វើម្ហូបសប្តាហ៍ក្រោយមិនទាន់ចេញ'],
  fi_rec:['The bank hasn’t been reconciled for over a month','The bank hasn’t been reconciled for over a month','ធនាគារមិនទាន់បានផ្ទៀងផ្ទាត់លើសពីមួយខែ'], ls_speaker:['A lecture in the next two months has no speaker','{n} lectures in the next two months have no speaker','មេរៀន {n} ក្នុងពីរខែក្រោយ មិនទាន់មានវាគ្មិន']
};
var DL_SAY={
  checkin:{en:'“Welcome! One piece of good news each, from your life or your ministry. I’ll start.” Then pray together.',km:'«សូមស្វាគមន៍! ម្នាក់ៗចែករំលែកដំណឹងល្អមួយ ពីជីវិត ឬការបម្រើ។ ខ្ញុំចាប់ផ្តើមមុន។» បន្ទាប់មកអធិស្ឋានជាមួយគ្នា។'},
  score:{en:'“I’ll read each number. Just say on track or off track. If it’s off, we add it to issues and keep going.”',km:'«ខ្ញុំនឹងអានលេខនីមួយៗ។ គ្រាន់តែនិយាយថាដើរតាមផែនការ ឬមិនដើរតាមផែនការ។ បើមិនដើរតាមផែនការ យើងដាក់ក្នុងបញ្ហា ហើយបន្ត។»'},
  rocks:{en:'“These are our big things this quarter. On track or off track? We’ll talk about it later, in issues.”',km:'«ទាំងនេះជាកិច្ចការធំៗរបស់យើងក្នុងត្រីមាសនេះ។ ដើរតាមផែនការ ឬមិនដើរតាមផែនការ? យើងនឹងពិភាក្សានៅពេលក្រោយ ក្នុងផ្នែកបញ្ហា។»'},
  headlines:{en:'“Here is what’s waiting in each ministry. Is anything a problem? Any news we should all know?”',km:'«នេះជាអ្វីដែលកំពុងរង់ចាំក្នុងការបម្រើនីមួយៗ។ មានអ្វីជាបញ្ហាទេ? មានដំណឹងអ្វីដែលយើងទាំងអស់គ្នាគួរដឹង?»'},
  todos:{en:'“Last week’s tasks: done, or not done?” No long reasons. If it matters and it’s stuck, make it an issue.',km:'«កិច្ចការសប្តាហ៍មុន៖ រួច ឬមិនទាន់រួច?» មិនបាច់រៀបរាប់វែងទេ។ បើសំខាន់ ហើយជាប់គាំង ដាក់វាជាបញ្ហា។'},
  issues:{en:'“Which three matter most?” Tap them. Then for each: “What is the real problem?” Listen to everyone. “So what will we do, and who does it by when?”',km:'«បញ្ហាណាបីសំខាន់ជាងគេ?» ចុចលើវា។ បន្ទាប់មកសម្រាប់នីមួយៗ៖ «តើបញ្ហាពិតជាអ្វី?» ស្តាប់គ្រប់គ្នា។ «ដូច្នេះយើងនឹងធ្វើអ្វី អ្នកណាធ្វើ ហើយនៅពេលណា?»'},
  wrap:{en:'“Here are our new tasks. Did I miss any? Now rate the meeting from 1 to 10. If it isn’t 8 or more, tell me why.” End on time.',km:'«នេះជាកិច្ចការថ្មីរបស់យើង។ តើខ្ញុំភ្លេចអ្វីទេ? ឥឡូវដាក់ពិន្ទុប្រជុំពី ១ ដល់ ១០។ បើមិនដល់ ៨ ប្រាប់ខ្ញុំមូលហេតុ។» បញ្ចប់ឲ្យទាន់ពេល។'}
};
function dl_(k, v){ var x=DL_TX[k]||{ en:k }, s=LANG==='km' && x.km ? x.km : x.en; Object.keys(v||{}).forEach(function(i){ s=s.split('{'+i+'}').join(v[i]); }); return s; }
function dlWait_(i){ var x=DL_WAIT[i.k]; if(!x) return ''; return (LANG==='km' ? x[2] : i.n===1 ? x[0] : x[1]).split('{n}').join(i.n); }

/* ---------- what's waiting ---------- */
function dlLookHtml_(){
  var T=dmT_(), D=T.d, L=(D.look||[]).map(function(m){ return { ministry:m.ministry, items:m.items.filter(function(i){ return DL_WAIT[i.k]; }) }; }).filter(function(m){ return m.items.length; }); if(!D.look) return '';
  var has={}; L.forEach(function(m){ has[m.ministry]=1; }); var ok=Object.keys(getDepartments(D.campus)[D.dept]||{}).filter(function(m){ return !has[m]; });
  return '<div class="card" id="dlLook"><div class="goalCardTitle">🔎 '+esc(dl_('title'))+'</div>'+(L.length ? '<p class="hint" style="margin:4px 0 2px">'+esc(dl_('sub'))+'</p>'+L.slice(0, T.allLook ? 99 : 6).map(function(m){
    return '<div class="dlMin" data-dlmin="'+esc(m.ministry)+'"><b>'+dlIcon_(m.ministry)+esc(t(m.ministry))+'</b>'+m.items.map(function(i){ return '<div class="lmLine"><span class="lmLineText">'+esc(dlWait_(i))+'</span><button class="hospChip" data-dlissue="'+esc(m.ministry+'|'+i.k)+'" title="'+esc(dm_('toIssue'))+'" aria-label="'+esc(dm_('toIssue')+': '+dlWait_(i))+'">🗒️</button></div>'; }).join('')+'</div>'; }).join('')+
    (L.length>6 && !T.allLook ? '<button class="linkbtn inline" data-dlgo="more">'+esc(dl_('more'))+' ›</button>' : '')+(ok.length ? '<p class="hint" style="margin:8px 0 0">✅ '+esc(dl_('clear',{m:ok.map(function(m){ return t(m); }).join(', ')}))+'</p>' : '') : '<p class="sub" style="margin:6px 0 0">✅ '+esc(dl_('none'))+'</p>')+'</div>';
}
function dlIcon_(m){ var e=MIN_EMOJI[m]||''; return e ? '<span aria-hidden="true">'+e+'</span> ' : ''; }
function dlSayHtml_(k){ var D=dmT_().d, x=DL_SAY[k]; if(!x || !D.canRun) return ''; return '<details class="dlSay" id="dlSay"'+(dmT_().demo ? ' open' : '')+'><summary>💬 '+esc(dl_('say'))+'</summary><p>'+esc(LANG==='km' ? x.km : x.en)+'</p></details>'; }

/* ---------- getting ready, on My Home ---------- */
function dlMeets_(){ return dmOn_() && Array.isArray(S.deptMeet) ? S.deptMeet : []; }
function dlDay_(iso){ return new Date(iso+'T00:00:00Z').getUTCDay(); }
/* my meeting today (0) or tomorrow (1), or null; one that was held today is over */
function dlWhen_(m){ var today=todayStr(), d=dlDay_(today); if(m.running) return 0; if(m.last===today) return null; return m.day===d ? 0 : m.day===(d+1)%7 ? 1 : null; }
function dlMyMins_(dept){ var out=((S.me.leads)||[]).map(function(k){ return k.split('|'); }).filter(function(k){ return k[0]===dept; }).map(function(k){ return k[1]; }); return out; }
function dlPrepHtml_(){
  return dlMeets_().map(function(m){
    var w=dlWhen_(m); if(w==null) return ''; var today=todayStr(), mins=dlMyMins_(m.dept), dir=S.me.dept===BL_DEPT && S.me.ministry===m.dept, name=t(m.dept);
    var late=(((S.gpTaskInfo||{}).todo)||[]).filter(function(x){ return x.due && x.due<today; }), Q=rkQ_('now'), old=new Date(Date.parse(today)-7*864e5).toISOString().slice(0,10);
    var rocks=rocksAll_().filter(function(r){ return r.campus===S.me.campus && r.dept===m.dept && r.year===Q.year && r.q===Q.q && r.status!=='done' && String(r.updated||r.at||'').slice(0,10)<old && (r.owner ? r.owner===S.me.id : r.ministry ? mins.indexOf(r.ministry)>-1 : dir); });
    var off=typeof msRows_==='function' && S.myScore ? msRows_().filter(function(r){ return r.kind==='metric' && (dir || mins.indexOf(r.ministry)>-1) && msHit_(r, r.vals[msLastKey_()])===false; }) : [];
    var part=function(k, l, f){ return l.length ? '<div class="hmSub">'+esc(dl_(k))+' · '+l.length+'</div>'+l.slice(0,3).map(function(x){ return '<div class="msPrepLine"><span>'+f(x)+'</span></div>'; }).join('') : ''; };
    var body=part('prepLate', late, function(x){ return '✅ '+esc(x.title); })+part('prepOff', off, function(r){ return '📊 '+esc(msLabel_(r)); })+part('prepRock', rocks, function(r){ return '🪨 '+esc(r.title); });
    return '<div class="card msPrep" id="dlPrep" data-dlprep="'+(m.running ? 'going' : w)+'"><div class="goalCardTitle">🤝 '+esc(dl_(m.running ? 'going' : w ? 'prepT1' : 'prepT0',{d:name}))+'</div>'+(body || '<p class="sub" style="margin:4px 0 0">'+esc(dl_('prepOk'))+'</p>')+'<div class="btnRow" style="margin-top:10px"><button class="btn small" data-dmopen="'+esc(m.dept)+'">'+esc(dl_('open'))+'</button></div></div>';
  }).join('');
}
function dlNotifItems_(){ var today=todayStr(); return dlMeets_().filter(function(m){ return dlWhen_(m)===0; }).map(function(m){ return { when:today, key:'dm|'+m.dept+'|'+today, text:'🤝 '+dl_(m.running ? 'going' : 'bell',{d:t(m.dept)}), actions:'<button class="linkbtn" style="width:auto;margin:0;padding:6px 10px" data-dmopen="'+esc(m.dept)+'">'+esc(t('Open'))+'</button>' }; }); }

/* ---------- the practice run: a made-up department, on this phone alone ---------- */
var DL_NAMES={ dl_a:'Sokha', dl_b:'Dara', dl_c:'Bopha' };
function dlDemoStart_(){
  var T=dmT_(), R=T.d, km=LANG==='km', x=function(en, k){ return km ? k : en; }, now=new Date().toISOString(), W=[0,1,2,3,4,5].map(function(i){ return { key:'d'+i, week:9-i }; }), v=function(l){ var o={}; l.forEach(function(n,i){ o['d'+i]=n; }); return o; };
  T.demo=true; T.sec=''; T.work=''; T.t={}; T.who={};
  T.d={ ok:true, demo:true, campus:R.campus, dept:R.dept, canRun:true, can:{}, day:R.day, len:45, minutes:R.minutes, now:now, past:[], up:[], waiting:[], big3:{}, look:[{ ministry:Object.keys(getDepartments(R.campus)[R.dept]||{})[0]||'Cafe', items:[{ k:'tasks', n:2 }] }],
    team:[{ id:S.me.id, name:S.me.name, director:true, mins:[] },{ id:'dl_a', name:'Sokha', mins:[] },{ id:'dl_b', name:'Dara', mins:[] },{ id:'dl_c', name:'Bopha', mins:[] }],
    score:{ weeks:W, rows:[{ key:'a', kind:'people', what:'oo', goal:6, dir:'gte', vals:v([2,7,6,4,6,5]) },{ key:'b', kind:'people', what:'goals', goal:10, dir:'gte', vals:v([3,6,9,11,8,7]) }] },
    headlines:[{ id:'h1', text:x('Three students were baptised on Sunday','សិស្សបីនាក់បានជ្រមុជទឹកថ្ងៃអាទិត្យ'), kind:'good', by:'dl_a' }], issues:[{ id:'i1', title:x('We need two more drivers on Fridays','យើងត្រូវការអ្នកបើកបរពីរនាក់ទៀតថ្ងៃសុក្រ'), note:'', ministry:'' },{ id:'i2', title:x('The classroom is too small now','បន្ទប់រៀនតូចពេកហើយ'), note:'', ministry:'' }],
    todos:[{ id:'t1', title:x('Call the school about the hall','ទូរស័ព្ទទៅសាលាអំពីសាលប្រជុំ'), done:true, due:'', owner:'dl_b', read:true },{ id:'t2', title:x('Buy new whiteboard pens','ទិញប៊ិចក្តារខៀនថ្មី'), done:false, due:'', owner:'dl_c', read:true }],
    rocks:[{ id:'r1', campus:R.campus, dept:R.dept, ministry:'', owner:'dl_a', title:x('Train two new leaders','បណ្តុះបណ្តាលអ្នកដឹកនាំថ្មីពីរនាក់'), status:'on', pct:60, note:'' },{ id:'r2', campus:R.campus, dept:R.dept, ministry:'', owner:'dl_b', title:x('Finish the new classroom','បញ្ចប់បន្ទប់រៀនថ្មី'), status:'off', pct:20, note:'' }],
    run:{ date:todayStr(), startedAt:now, by:S.me.id, part:0, partAt:now, spent:{}, present:[S.me.id], top:[], solved:[], todos:[], ratings:{} } };
  delete T.d.rocks_; T.skew=0; render(); window.scrollTo(0,0);
}
function dlDemoStop_(say){ var T=dmT_(), dept=T.dept; T.demo=false; dmFresh_(dept); if(say) showMsg(dl_('over')); render(); window.scrollTo(0,0); }
function dlDemoRocks_(){ var Q=rkQ_('now'); return dmT_().d.rocks.map(function(r){ r.year=Q.year; r.q=Q.q; return r; }); }
function dlDemoDo_(op, x, after){
  var T=dmT_(), D=T.d, r=D.run, id=function(p){ return p+Math.random().toString(36).slice(2,8); }; x=x||{};
  if(op==='end'){ dlDemoStop_(!x.cancel); if(!x.cancel) try { gpConfetti(document.getElementById('deptMeet')); } catch(e){} return; }
  if(op==='update'){
    if(x.part!=null){ var k=DM_PARTS[r.part], n=Date.now(); r.spent[k]=(Number(r.spent[k])||0)+(n-Date.parse(r.partAt))/1000; r.part=x.part; r.partAt=new Date(n).toISOString(); }
    if(x.present) r.present=x.present; if(x.top) r.top=x.top; if(x.rating) r.ratings[S.me.id]=Number(x.rating); if(x.ratings) Object.keys(x.ratings).forEach(function(i){ r.ratings[i]=Number(x.ratings[i]); });
  }
  else if(op==='headline') D.headlines.push({ id:id('h'), text:x.text, kind:x.kind==='hard' ? 'hard' : 'good', by:S.me.id });
  else if(op==='headlineDel') D.headlines=D.headlines.filter(function(h){ return h.id!==x.id; });
  else if(op==='todo') D.todos.push({ id:id('t'), title:x.text, due:new Date(Date.parse(todayStr())+7*864e5).toISOString().slice(0,10), done:false, owner:x.owner||'', fresh:true, read:false });
  else if(op==='tick') D.todos.forEach(function(y){ if(y.id===x.id) y.done=!!x.done; });
  else if(op==='carry') D.todos.forEach(function(y){ if(y.id===x.id) y.read=false; });
  else if(op==='big3') D.big3[x.id]=!!x.on;
  else if(op==='issue'){ var it=D.issues.filter(function(i){ return i.id===x.id; })[0]; if(it){ D.issues=D.issues.filter(function(i){ return i!==it; }); r.top=r.top.filter(function(i){ return i!==it.id; }); r.solved.push({ id:it.id, title:it.title, how:x.how, decision:x.decision }); } }
  if(after) after(D); render();
}
function dlDemoIssue_(title, note){ dmT_().d.issues.push({ id:'i'+Math.random().toString(36).slice(2,8), title:title, note:note||'', ministry:'' }); }

document.addEventListener('click', function(e){
  var c=e.target && e.target.closest ? e.target.closest('[data-dlgo],[data-dlissue]') : null; if(!c || !S.me || !S.dm || !S.dm.d) return; gpTap(); var g=c.getAttribute('data-dlgo'), T=dmT_();
  if(g==='more'){ T.allLook=true; render(); } else if(g==='practice') dlDemoStart_(); else if(g==='stop') dlDemoStop_(false);
  else { var v=c.getAttribute('data-dlissue'), i=v.lastIndexOf('|'), m=v.slice(0,i), k=v.slice(i+1), M=T.d.look.filter(function(y){ return y.ministry===m; })[0], it=M && M.items.filter(function(y){ return y.k===k; })[0]; if(it) dmIssue_(t(m)+': '+dlWait_(it), ''); }
});
