/* ==================== A scavenger hunt with a link: the admin's side (Dec 2026, Andrew) ====================
   "Create a one-time link for everybody to play together with … whether staff, student, whoever … a waiting room … generate the teams …
   an animal team … begin scavenger hunt … another QR code … end race" — and a Christmas list. Admin → 🗺️ Scavenger hunt has two halves:
   👥 Staff race (the staff race, as it was) | 🎟️ With a link (this). A game: its settings and its own list (🎄 Christmas or our usual list,
   changed freely), the join QR (big on a screen), the waiting room, Make the teams (animals; move someone by tapping them then a team),
   Begin, the clock (+5 min), the finish QR, the scores with lateness, Mark back, the live feed, End, Play again. The server is api.js
   huntEvent (admins); the players' page is public/hunt.html (huntPlay). S.hev = {mode, list, game, d (drafts), pick, big, pics}. */
var HEV_TX = {
  seg_staff:{en:'👥 Staff race',km:'👥 ការប្រណាំងបុគ្គលិក'}, seg_link:{en:'🎟️ With a link',km:'🎟️ ជាមួយតំណ'},
  intro:{en:'A game anyone can play — staff, students, visitors. They scan a QR code, type their name, and wait in the waiting room. No account needed.',km:'ហ្គេមដែលអ្នកណាក៏អាចលេងបាន — បុគ្គលិក សិស្ស ភ្ញៀវ។ ពួកគេស្កេនកូដ QR វាយឈ្មោះ ហើយរង់ចាំក្នុងបន្ទប់រង់ចាំ។ មិនត្រូវការគណនីទេ។'},
  newT:{en:'＋ A new hunt',km:'＋ ការស្វែងរកថ្មី'}, title:{en:'Name of the game',km:'ឈ្មោះហ្គេម'}, titlePh:{en:'e.g. Christmas scavenger hunt',km:'ឧ. ការស្វែងរកបុណ្យណូអែល'},
  xmas:{en:'🎄 Christmas list',km:'🎄 បញ្ជីបុណ្យណូអែល'}, plain:{en:'🗺️ Our usual list',km:'🗺️ បញ្ជីធម្មតារបស់យើង'}, create:{en:'Make the game',km:'បង្កើតហ្គេម'},
  games:{en:'Your hunts',km:'ការស្វែងរករបស់អ្នក'}, none:{en:'No hunts yet.',km:'មិនទាន់មានការស្វែងរកទេ។'}, back:{en:'← All hunts',km:'← ការស្វែងរកទាំងអស់'},
  s_lobby:{en:'Waiting room',km:'បន្ទប់រង់ចាំ'}, s_teams:{en:'Teams made',km:'បានបង្កើតក្រុម'}, s_live:{en:'Hunt on',km:'កំពុងស្វែងរក'}, s_done:{en:'Finished',km:'បានបញ្ចប់'},
  st1:{en:'Set up',km:'រៀបចំ'}, st2:{en:'Scan in',km:'ស្កេនចូល'}, st3:{en:'Teams',km:'ក្រុម'}, st4:{en:'Hunt',km:'ស្វែងរក'}, st5:{en:'Results',km:'លទ្ធផល'},
  setT:{en:'⚙️ Settings',km:'⚙️ ការកំណត់'}, mins:{en:'How long',km:'រយៈពេល'}, minsN:{en:'{n} min',km:'{n} នាទី'}, late:{en:'Points lost for each minute late',km:'ពិន្ទុដែលបាត់សម្រាប់យឺតមួយនាទី'},
  photo:{en:'A team photo is needed for each find',km:'ត្រូវការរូបថតក្រុមសម្រាប់ការរកឃើញនីមួយៗ'}, city:{en:'Include the city ones (going into town)',km:'រួមទាំងកិច្ចការក្នុងទីក្រុង (ទៅទីក្រុង)'},
  rules:{en:'Your own rules (optional, one a line)',km:'ច្បាប់ផ្ទាល់ខ្លួន (មិនចាំបាច់ មួយបន្ទាត់មួយ)'}, rulesPh:{en:'e.g. Stay inside the base gate and the village road',km:'ឧ. នៅខាងក្នុងរបងមូលដ្ឋាន និងផ្លូវភូមិ'},
  save:{en:'Save',km:'រក្សាទុក'}, saved:{en:'Saved',km:'បានរក្សាទុក'}, failed:{en:'Could not save — try again.',km:'មិនអាចរក្សាទុកបានទេ — សូមព្យាយាមម្តងទៀត។'},
  listT:{en:'📋 The list · {n}',km:'📋 បញ្ជី · {n}'}, item:{en:'What to find or do',km:'អ្វីដែលត្រូវរក ឬធ្វើ'}, tip:{en:'A hint (optional)',km:'តម្រុយ (មិនចាំបាច់)'}, pts:{en:'Points',km:'ពិន្ទុ'},
  bonus:{en:'Bonus',km:'បន្ថែម'}, cityT:{en:'City',km:'ទីក្រុង'}, addItem:{en:'＋ Add one',km:'＋ បន្ថែមមួយ'}, saveList:{en:'Save the list',km:'រក្សាទុកបញ្ជី'},
  useX:{en:'🎄 Start again from the Christmas list',km:'🎄 ចាប់ផ្ដើមម្ដងទៀតពីបញ្ជីបុណ្យណូអែល'}, useP:{en:'🗺️ Start again from our usual list',km:'🗺️ ចាប់ផ្ដើមម្ដងទៀតពីបញ្ជីធម្មតា'},
  useAsk:{en:'Replace this game’s list?',km:'ជំនួសបញ្ជីរបស់ហ្គេមនេះ?'}, locked:{en:'The list can’t change once the hunt has begun.',km:'បញ្ជីមិនអាចផ្លាស់ប្ដូរបានទេ ពេលការស្វែងរកបានចាប់ផ្ដើម។'},
  joinT:{en:'📲 Scan to join',km:'📲 ស្កេនដើម្បីចូលរួម'}, joinHow:{en:'Show this on a screen or pass a phone round. Everyone scans it and types their name.',km:'បង្ហាញវានៅលើអេក្រង់ ឬហុចទូរសព្ទជុំវិញ។ គ្រប់គ្នាស្កេន ហើយវាយឈ្មោះ។'},
  copy:{en:'Copy the link',km:'ចម្លងតំណ'}, copied:{en:'Copied',km:'បានចម្លង'}, share:{en:'Share',km:'ចែករំលែក'}, bigBtn:{en:'⛶ Show big on a screen',km:'⛶ បង្ហាញធំលើអេក្រង់'}, close:{en:'Close',km:'បិទ'},
  roomT:{en:'🙋 Waiting room · {n}',km:'🙋 បន្ទប់រង់ចាំ · {n}'}, roomNone:{en:'Nobody yet — as people scan in, their names show here.',km:'មិនទាន់មាននរណាម្នាក់ទេ — ពេលគេស្កេនចូល ឈ្មោះរបស់ពួកគេនឹងបង្ហាញនៅទីនេះ។'},
  kickAsk:{en:'Take {n} out of the game?',km:'ដក {n} ចេញពីហ្គេម?'},
  makeTeams:{en:'🎲 Make the teams',km:'🎲 បង្កើតក្រុម'}, makeHow:{en:'Teams of 4 or 5, mixed at random, each an animal. Each phone shows only its own animal — they find their team by the noise!',km:'ក្រុម ៤ ឬ ៥ នាក់ ចម្រុះដោយចៃដន្យ ក្រុមនីមួយៗជាសត្វមួយ។ ទូរសព្ទនីមួយៗបង្ហាញតែសត្វរបស់ខ្លួន — ពួកគេរកក្រុមតាមសំឡេង!'},
  few:{en:'At least two people need to be in the waiting room.',km:'ត្រូវមានយ៉ាងហោចណាស់ពីរនាក់នៅក្នុងបន្ទប់រង់ចាំ។'},
  teamsT:{en:'🐾 The teams · {n}',km:'🐾 ក្រុម · {n}'}, teamsHow:{en:'Tell everyone: hold your phone to see your animal, don’t show anyone, make the noise and find your team. Tap a name, then a team, to move someone.',km:'ប្រាប់គ្រប់គ្នា៖ ចុចឲ្យជាប់ដើម្បីមើលសត្វរបស់អ្នក កុំបង្ហាញនរណា ធ្វើសំឡេង ហើយរកក្រុមរបស់អ្នក។ ចុចឈ្មោះ រួចចុចក្រុម ដើម្បីផ្លាស់ប្ដូរនរណាម្នាក់។'},
  moveTo:{en:'Move {n} to…',km:'ផ្លាស់ {n} ទៅ…'}, shuffle:{en:'🔀 Mix the teams again',km:'🔀 ចម្រុះក្រុមម្ដងទៀត'}, toLobby:{en:'Back to the waiting room',km:'ត្រឡប់ទៅបន្ទប់រង់ចាំ'},
  start:{en:'🏁 Begin the scavenger hunt',km:'🏁 ចាប់ផ្ដើមការស្វែងរក'}, startAsk:{en:'Begin now? The {n}-minute clock starts on every phone.',km:'ចាប់ផ្ដើមឥឡូវនេះ? នាឡិកា {n} នាទីចាប់ផ្ដើមលើទូរសព្ទទាំងអស់។'},
  readT:{en:'📜 Read the rules out',km:'📜 អានច្បាប់ឲ្យឮ'},
  r1:{en:'Everyone in your team must be in every photo.',km:'គ្រប់គ្នាក្នុងក្រុមត្រូវនៅក្នុងរូបថតនីមួយៗ។'}, r2:{en:'Stay together as a team the whole time.',km:'នៅជាមួយគ្នាជាក្រុមពេញមួយពេល។'},
  r3:{en:'Be back in {m} minutes. Every minute late costs {p} points.',km:'ត្រឡប់មកវិញក្នុងរយៈពេល {m} នាទី។ យឺតមួយនាទីដក {p} ពិន្ទុ។'},
  r4:{en:'When your whole team is back, scan the finish QR code and tap End our race.',km:'ពេលក្រុមទាំងមូលត្រឡប់មកវិញ ស្កេនកូដ QR បញ្ចប់ ហើយចុច បញ្ចប់ការប្រណាំងរបស់យើង។'},
  r5:{en:'Be kind and safe: ask before you photograph anyone, and watch the road.',km:'ចូរមានចិត្តល្អ និងសុវត្ថិភាព៖ សុំមុនពេលថតរូបនរណាម្នាក់ ហើយប្រយ័ត្នផ្លូវ។'},
  r6:{en:'Bonus ones are worth extra points.',km:'កិច្ចការបន្ថែមមានពិន្ទុច្រើនជាង។'},
  left:{en:'{t} left',km:'នៅសល់ {t}'}, over:{en:'Time’s up · {t} over',km:'អស់ម៉ោង · លើស {t}'}, extend:{en:'+5 min',km:'+៥ នាទី'},
  finT:{en:'🏁 The finish QR',km:'🏁 កូដ QR បញ្ចប់'}, finHow:{en:'Put this where teams come back. When a whole team is here, one of them scans it and taps End our race.',km:'ដាក់វានៅកន្លែងដែលក្រុមត្រឡប់មកវិញ។ ពេលក្រុមទាំងមូលនៅទីនេះ ម្នាក់ក្នុងចំណោមពួកគេស្កេន ហើយចុច បញ្ចប់ការប្រណាំងរបស់យើង។'},
  scoreT:{en:'🏆 Scores',km:'🏆 ពិន្ទុ'}, found:{en:'{n} found',km:'រកឃើញ {n}'}, backAt:{en:'back {t}',km:'ត្រឡប់មក {t}'}, lateBy:{en:'{m} min late −{p}',km:'យឺត {m} នាទី −{p}'},
  out:{en:'still out',km:'នៅខាងក្រៅ'}, markBack:{en:'Mark back',km:'សម្គាល់ថាត្រឡប់មកវិញ'}, unmark:{en:'Undo',km:'មិនធ្វើវិញ'},
  feedT:{en:'📸 Live feed',km:'📸 ព័ត៌មានផ្ទាល់'}, feedNone:{en:'No photos yet.',km:'មិនទាន់មានរូបថតទេ។'},
  end:{en:'End the game',km:'បញ្ចប់ហ្គេម'}, endAsk:{en:'End the game for everyone? Teams not back yet are counted late until now.',km:'បញ្ចប់ហ្គេមសម្រាប់គ្រប់គ្នា? ក្រុមដែលមិនទាន់ត្រឡប់មកវិញត្រូវរាប់ថាយឺតរហូតដល់ពេលនេះ។'},
  winner:{en:'🏆 Team {a} wins with {p} points!',km:'🏆 ក្រុម{a} ឈ្នះដោយ {p} ពិន្ទុ!'}, again:{en:'▶ Play again (new link, same list)',km:'▶ លេងម្ដងទៀត (តំណថ្មី បញ្ជីដដែល)'},
  againAsk:{en:'Start a new round? The players, teams and photos of this one are cleared, and there’s a new QR code.',km:'ចាប់ផ្ដើមជុំថ្មី? អ្នកលេង ក្រុម និងរូបថតនៃជុំនេះនឹងត្រូវលុប ហើយមានកូដ QR ថ្មី។'},
  del:{en:'Delete this game',km:'លុបហ្គេមនេះ'}, delAsk:{en:'Delete this game and its photos?',km:'លុបហ្គេមនេះ និងរូបថតរបស់វា?'},
  players:{en:'{n} playing',km:'កំពុងលេង {n} នាក់'}, tvT:{en:'📺 The TV view',km:'📺 ទិដ្ឋភាពទូរទស្សន៍'}, tvHow:{en:'Open this link in the TV’s browser (or a laptop on the projector): it shows the join QR and who is in, then the live leaderboard and photos, then the winner — by itself, no sign-in. Run the game from your phone.',km:'បើកតំណនេះក្នុងកម្មវិធីរុករករបស់ទូរទស្សន៍ (ឬកុំព្យូទ័រលើម៉ាស៊ីនបញ្ចាំង)៖ វាបង្ហាញកូដ QR ចូលរួម និងអ្នកដែលបានចូល រួចតារាងពិន្ទុ និងរូបថតផ្ទាល់ រួចអ្នកឈ្នះ — ដោយខ្លួនឯង មិនចាំបាច់ចូលគណនី។ ដំណើរការហ្គេមពីទូរសព្ទរបស់អ្នក។'}, tvOpen:{en:'Open the TV view',km:'បើកទិដ្ឋភាពទូរទស្សន៍'}, boardBtn:{en:'📺 Live board on a screen',km:'📺 ផ្ទាំងផ្ទាល់លើអេក្រង់'}, boardLive:{en:'● LIVE',km:'● ផ្ទាល់'},
  boardPics:{en:'📸 Latest photos',km:'📸 រូបថតចុងក្រោយ'}, boardNone:{en:'The first photos will appear here.',km:'រូបថតដំបូងនឹងបង្ហាញនៅទីនេះ។'}, loading:{en:'Loading…',km:'កំពុងផ្ទុក…'}
};
function hv_(k, p){ var x=HEV_TX[k]; var s=x ? (LANG==='km' && x.km ? x.km : x.en) : k; if(p) Object.keys(p).forEach(function(n){ s=s.split('{'+n+'}').join(p[n]); }); return s; }
function hevS_(){ S.hev=S.hev||{ mode:'staff', d:{}, pics:{} }; return S.hev; }
function hevUrl_(g, fin){ return location.origin+'/hunt.html?g='+encodeURIComponent(g.join)+(fin ? '&end='+encodeURIComponent(g.fin) : ''); }
function hevCall_(op, args, ok, bad){
  var H=hevS_(); args=Object.assign({ campus:S.sh && S.sh.campus }, args||{});
  run('huntEvent',[S.auth.user,S.auth.pin,op,args],function(d){ if(d && d.ok){ if(d.game){ hevTake_(d.game); if(/^(save|template|create|get|reset)$/.test(op)) H.d={}; } if(ok) ok(d); } else { if(bad) bad(d); else showMsg(hv_('failed')+(d && d.err ? ' ('+d.err+')' : '')); } if(S.view==='shunt') render(); },
    function(){ if(bad) bad(null); else showMsg(hv_('failed')); if(S.view==='shunt') render(); });
}
function hevLoadList_(){ var H=hevS_(); if(H.loadingList) return; H.loadingList=true; run('huntEvent',[S.auth.user,S.auth.pin,'list',{ campus:S.sh && S.sh.campus }],function(d){ H.loadingList=false; H.list=d && d.ok ? d.list : []; H.listFor=S.sh && S.sh.campus; if(S.view==='shunt') render(); }, function(){ H.loadingList=false; H.list=[]; }); }
/* the game from the server, and how far this phone's clock is from the server's (the clock on the page counts from the server's) */
function hevTake_(g){ var H=hevS_(); H.game=g; if(g && g.now) H.skew=g.now-Date.now(); }
function hevNow_(){ return Date.now()+(hevS_().skew||0); }
function hevPoll_(){
  var H=hevS_(); clearTimeout(H.t); H.t=0;   // 0 when nothing is waiting, so coming back to the page starts it again (bindHev_)
  if(S.view!=='shunt' || H.mode!=='link' || !H.game || (H.game.status==='done' && H.big!=='board')) return;
  H.t=setTimeout(function(){
    H.t=0;
    if(S.view!=='shunt' || H.mode!=='link' || !H.game) return;
    if(document.hidden && H.big!=='board'){ hevPoll_(); return; }
    run('huntEvent',[S.auth.user,S.auth.pin,'get',{ id:H.game.id }],function(d){
      if(d && d.ok && d.game && H.game && d.game.id===H.game.id){ hevTake_(d.game); var a=document.activeElement, typing=a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName) && a.closest && a.closest('#hevPage'); if(!typing && S.view==='shunt') render(); }
      hevPoll_(); }, function(){ hevPoll_(); });
  }, H.big==='board' ? 4000 : H.game.status==='live' ? 8000 : 3000);
}
function hevStatusTag_(st){ return '<span class="hevTag s-'+esc(st)+'">'+esc(hv_('s_'+st))+'</span>'; }
function hevQrHtml_(url, label){ if(typeof gpQrSvg!=='function' || typeof gpQrReady!=='function' || !gpQrReady()){ if(typeof gpQrLoad==='function' && !hevS_().qrAsked){ hevS_().qrAsked=true; gpQrLoad(function(){ if(S.view==='shunt') render(); }); } return '<div class="hevQr hevQrWait">…</div>'; } return '<div class="hevQr">'+gpQrSvg(url, label||'')+'</div>'; }
function hevListHtml_(){
  var H=hevS_(), d=H.d;
  if(!H.list || H.listFor!==(S.sh && S.sh.campus)) { hevLoadList_(); }
  var h='<p class="hint" style="margin:4px 2px 12px">'+esc(hv_('intro'))+'</p>';
  h+='<section class="card" id="hevNew"><b>'+esc(hv_('newT'))+'</b><label class="f" for="hevTitle">'+esc(hv_('title'))+'</label><input type="text" id="hevTitle" maxlength="80" placeholder="'+esc(hv_('titlePh'))+'" value="'+esc(d.title||'')+'">'+
    '<div class="opsChips" style="margin:10px 0">'+['xmas','plain'].map(function(k){ return '<button type="button" class="opsChip'+((d.theme||'xmas')===k?' on':'')+'" data-hevtheme="'+k+'">'+esc(hv_(k))+'</button>'; }).join('')+'</div>'+
    '<button class="btn" id="hevCreate">'+esc(hv_('create'))+'</button></section>';
  h+='<section class="opsSec" id="hevGames"><h3>'+esc(hv_('games'))+'</h3>';
  if(!H.list) h+='<p class="hint">'+esc(hv_('loading'))+'</p>';
  else if(!H.list.length) h+='<p class="hint">'+esc(hv_('none'))+'</p>';
  else h+='<div class="opsList">'+H.list.map(function(x){ return '<button class="opsItem hevRow" data-hevopen="'+esc(x.id)+'"><div><b>'+(x.theme==='xmas'?'🎄 ':'🗺️ ')+esc(x.title)+'</b><small>'+esc(hevDateShort_(String(x.at||'').slice(0,10)))+(x.by ? ' · '+esc(String(x.by).split(' ')[0]) : '')+'</small></div>'+hevStatusTag_(x.status)+'</button>'; }).join('')+'</div>';
  return h+'</section>';
}
function hevDateShort_(iso){ if(!iso) return ''; try { return new Date(iso+'T00:00:00Z').toLocaleDateString(LANG==='km' ? 'km-KH' : 'en-GB', { day:'numeric', month:'short', timeZone:'UTC' }); } catch(e){ return iso; } }
function hevStepsHtml_(st){ var at={ lobby:2, teams:3, live:4, done:5 }[st]||1;
  return '<ol class="hevSteps">'+['st1','st2','st3','st4','st5'].map(function(k,i){ return '<li class="'+(i+1<at?'done':i+1===at?'now':'')+'">'+esc(hv_(k))+'</li>'; }).join('')+'</ol>'; }
function hevSettingsHtml_(g){
  var H=hevS_(), d=H.d, lock=g.status==='live' || g.status==='done', items=d.items || g.items;
  var h='<details class="card hevSet" id="hevSet"'+(((g.status==='lobby' || g.status==='teams') && H.setOpen) || (g.status==='lobby' && !g.players.length) ? ' open' : '')+'><summary><b>'+esc(hv_('setT'))+'</b> <span class="rowSub">'+esc(hv_('minsN',{n:g.mins}))+' · −'+g.late+'/min · '+esc(hv_('listT',{n:g.items.filter(function(x){ return g.city || !x.city; }).length}).replace('📋 ',''))+'</span></summary>';
  h+='<label class="f" for="hevSTitle">'+esc(hv_('title'))+'</label><input type="text" id="hevSTitle" maxlength="80" value="'+esc(d.title!=null ? d.title : g.title)+'">';
  if(!lock){
    h+='<div class="opsQ" style="margin-top:10px"><span class="opsQL">'+esc(hv_('mins'))+'</span><div class="opsChips">'+[30,45,60,90,120].map(function(n){ var on=(d.mins||g.mins)===n; return '<button type="button" class="opsChip'+(on?' on':'')+'" data-hevmins="'+n+'">'+esc(hv_('minsN',{n:n}))+'</button>'; }).join('')+'</div></div>'+
      '<label class="f" for="hevLate">'+esc(hv_('late'))+'</label><input type="number" inputmode="numeric" min="0" max="50" id="hevLate" value="'+esc(d.late!=null ? d.late : g.late)+'" style="max-width:120px">'+
      '<label class="hevTick"><input type="checkbox" id="hevPhoto"'+((d.photoNeed!=null ? d.photoNeed : g.photoNeed) ? ' checked' : '')+'> '+esc(hv_('photo'))+'</label>'+
      (items.some(function(x){ return x.city; }) ? '<label class="hevTick"><input type="checkbox" id="hevCity"'+((d.city!=null ? d.city : g.city) ? ' checked' : '')+'> '+esc(hv_('city'))+'</label>' : '');   // only when the list has city ones
  }
  h+='<label class="f" for="hevRules">'+esc(hv_('rules'))+'</label><textarea id="hevRules" rows="2" maxlength="600" placeholder="'+esc(hv_('rulesPh'))+'">'+esc(d.rules!=null ? d.rules : g.rules)+'</textarea>'+
    '<button class="btn" id="hevSaveSet">'+esc(hv_('save'))+'</button>';
  h+='<details class="hevList" id="hevList"'+(H.listOpen?' open':'')+'><summary><b>'+esc(hv_('listT',{n:items.length}))+'</b></summary>';
  if(lock) h+='<p class="hint">'+esc(hv_('locked'))+'</p>'+items.map(function(x){ return '<div class="hevIRow ro"><span>'+esc(x.icon||'📍')+'</span><span>'+esc(x.en)+'</span><b>'+(x.bonus?'⭐':'')+'+'+x.pts+'</b></div>'; }).join('');
  else {
    h+=items.map(function(x,i){ return '<div class="hevIRow" data-hevrow="'+i+'"><input type="text" class="hevIc" maxlength="8" value="'+esc(x.icon||'')+'" data-hevi="'+i+'|icon" aria-label="icon">'+
      '<div class="hevIMain"><input type="text" value="'+esc(x.en)+'" maxlength="140" placeholder="'+esc(hv_('item'))+'" data-hevi="'+i+'|en"><input type="text" value="'+esc(x.tip||'')+'" maxlength="200" placeholder="'+esc(hv_('tip'))+'" data-hevi="'+i+'|tip" class="hevTipIn">'+
      '<div class="hevIOpts"><label>'+esc(hv_('pts'))+' <input type="number" min="1" max="100" value="'+esc(x.pts)+'" data-hevi="'+i+'|pts"></label><label><input type="checkbox" data-hevi="'+i+'|bonus"'+(x.bonus?' checked':'')+'> ⭐ '+esc(hv_('bonus'))+'</label><label><input type="checkbox" data-hevi="'+i+'|city"'+(x.city?' checked':'')+'> 🏙️ '+esc(hv_('cityT'))+'</label></div></div>'+
      '<button class="linkbtn danger" data-hevirm="'+i+'" aria-label="✕">✕</button></div>'; }).join('')+
      '<div class="btnRow" style="margin-top:8px"><button class="btn ghost" id="hevIAdd">'+esc(hv_('addItem'))+'</button><button class="btn" id="hevSaveList">'+esc(hv_('saveList'))+'</button></div>'+
      '<div class="btnRow"><button class="linkbtn" data-hevtpl="xmas">'+esc(hv_('useX'))+'</button><button class="linkbtn" data-hevtpl="plain">'+esc(hv_('useP'))+'</button></div>';
  }
  return h+'</details></details>';
}
function hevJoinHtml_(g){
  var url=hevUrl_(g);
  return '<section class="card hevJoin" id="hevJoin"><b>'+esc(hv_('joinT'))+'</b><p class="hint" style="margin:4px 0 8px">'+esc(hv_('joinHow'))+'</p>'+hevQrHtml_(url, g.title)+
    '<input type="text" class="hevUrl" id="hevUrl" readonly value="'+esc(url)+'"><div class="btnRow"><button class="btn ghost" data-hevcopy="'+esc(url)+'">'+esc(hv_('copy'))+'</button>'+(navigator.share ? '<button class="btn ghost" data-hevshare="'+esc(url)+'">'+esc(hv_('share'))+'</button>' : '')+
    '<button class="btn" data-hevbig="join">'+esc(hv_('bigBtn'))+'</button></div></section>';
}
function hevTvHtml_(g){ var u=hevUrl_(g)+'&tv=1';
  return '<section class="card" id="hevTv"><b>'+esc(hv_('tvT'))+'</b><p class="hint" style="margin:4px 0 8px">'+esc(hv_('tvHow'))+'</p><div class="btnRow"><a class="btn" id="hevTvOpen" href="'+esc(u)+'" target="_blank" rel="noopener">'+esc(hv_('tvOpen'))+'</a><button class="btn ghost" data-hevcopy="'+esc(u)+'">'+esc(hv_('copy'))+'</button></div></section>'; }
function hevRoomHtml_(g){
  var h='<section class="card" id="hevRoom"><b>'+esc(hv_('roomT',{n:g.players.length}))+'</b>';
  if(!g.players.length) return h+'<p class="hint">'+esc(hv_('roomNone'))+'</p></section>';
  return h+'<div class="hevChips">'+g.players.map(function(p){ return '<span class="hevP">'+esc(p.name)+'<button class="linkbtn" data-hevkick="'+esc(p.pid)+'" data-hevname="'+esc(p.name)+'" aria-label="✕">✕</button></span>'; }).join('')+'</div></section>';
}
function hevRulesHtml_(g){ return '<details class="card" id="hevRead"><summary><b>'+esc(hv_('readT'))+'</b></summary><ol class="hevRules">'+['r1','r2','r3','r4','r5','r6'].map(function(k){ return '<li>'+esc(hv_(k,{m:g.mins,p:g.late}))+'</li>'; }).join('')+
  hevOwnRules_(g.rules)+'</ol></details>'; }
function hevTeamsHtml_(g){
  var H=hevS_(), pick=H.pick, pickName='';
  g.players.forEach(function(p){ if(p.pid===pick) pickName=p.name; });
  var h='<section class="card" id="hevTeamsCard"><b>'+esc(hv_('teamsT',{n:g.teams.length}))+'</b><p class="hint" style="margin:4px 0 10px">'+esc(hv_('teamsHow'))+'</p>'+(pick ? '<p class="hevPickNote">'+esc(hv_('moveTo',{n:pickName}))+'</p>' : '')+'<div class="hevTeams">';
  g.teams.forEach(function(t){ h+='<div class="hevTeam'+(pick?' can':'')+'" data-hevteam="'+esc(t.id)+'"><div class="hevTeamHead"><span>'+t.emoji+'</span><b>'+esc(LANG==='km' ? t.km : t.animal)+'</b><small>'+esc(t.noise)+'</small></div>'+
    '<div class="hevChips">'+t.members.map(function(m){ return '<button class="hevP'+(pick===m.pid?' on':'')+'" data-hevpick="'+esc(m.pid)+'">'+esc(m.name)+'</button>'; }).join('')+'</div></div>'; });
  return h+'</div>'+(g.status==='teams' ? '<div class="btnRow"><button class="btn ghost" id="hevTeams">'+esc(hv_('shuffle'))+'</button><button class="linkbtn" id="hevLobby">'+esc(hv_('toLobby'))+'</button></div>' : '')+'</section>';
}
function hevClock_(g){ var rem=g.end-hevNow_(); var t=function(ms){ var s=Math.round(Math.abs(ms)/1000); return Math.floor(s/60)+':'+String(s%60).padStart(2,'0'); }; return rem>=0 ? hv_('left',{t:t(rem)}) : hv_('over',{t:t(rem)}); }
function hevScoresHtml_(g){
  var live=g.status==='live';
  return '<section class="card" id="hevScores"><b>'+esc(hv_('scoreT'))+'</b><div class="hevScoreList">'+g.scores.map(function(s,i){
    var t=(g.teams||[]).filter(function(x){ return x.id===s.id; })[0]||{ members:[] };
    var state=s.back ? hv_('backAt',{t:new Date(s.backAt).toLocaleTimeString(LANG==='km'?'km-KH':'en-GB',{hour:'numeric',minute:'2-digit',timeZone:'Asia/Phnom_Penh'})}) : (live && hevNow_()>g.end ? hv_('out') : '');
    return '<div class="hevScore" data-hevscore="'+esc(s.id)+'"><span class="rk">'+(i+1)+'</span><span class="em">'+s.emoji+'</span><div><b>'+esc(LANG==='km'?s.km:s.animal)+'</b><small>'+esc(t.members.map(function(m){ return m.name.split(' ')[0]; }).join(', '))+'</small>'+
      '<small>'+esc(hv_('found',{n:s.found}))+(state ? ' · '+esc(state) : '')+(s.pen ? ' · '+esc(hv_('lateBy',{m:s.late,p:s.pen})) : '')+'</small></div><span class="p">'+s.pts+'</span>'+
      (live ? '<button class="linkbtn" data-hevback="'+esc(s.id)+'"'+(s.back?' data-hevundo="1"':'')+'>'+esc(s.back ? hv_('unmark') : hv_('markBack'))+'</button>' : '')+'</div>'; }).join('')+'</div></section>';
}
function hevFeedHtml_(g){
  var H=hevS_();
  if(!g.feed.length) return '<section class="card" id="hevFeed"><b>'+esc(hv_('feedT'))+'</b><p class="hint">'+esc(hv_('feedNone'))+'</p></section>';
  return '<section class="card" id="hevFeed"><b>'+esc(hv_('feedT'))+'</b><div class="hevFeed">'+g.feed.map(function(x){ var k=x.team+'|'+x.item, p=H.pics[k];
    return '<div class="hevFd" data-hevfeed="'+esc(k)+'">'+(p ? '<img alt="" src="data:image/jpeg;base64,'+p+'">' : '<span>'+esc(x.icon||x.emoji)+'</span>')+'<small>'+x.emoji+' '+esc(x.itemName)+'</small></div>'; }).join('')+'</div></section>';
}
/* the live board for a screen in the room: the leaderboard and the newest photos, asking again every few seconds */
function hevBoardHtml_(g){
  var H=hevS_(), top=Math.max.apply(null,[1].concat(g.scores.map(function(s){ return s.pts; })));
  H.ranks=H.ranks||{}; var moved={}; g.scores.forEach(function(s,i){ var was=H.ranks[s.id]; if(was!=null && was!==i) moved[s.id]=was-i; H.ranks[s.id]=i; });
  return '<div class="hevBig hevBoard" id="hevBig"><button class="hevBigX" id="hevBigX">✕ '+esc(hv_('close'))+'</button>'+
    '<div class="hbTop"><h2>'+(g.theme==='xmas'?'🎄 ':'🗺️ ')+esc(g.title)+'</h2><span class="hbLive">'+esc(hv_('boardLive'))+'</span><span class="hbClock" id="hevBoardClock">⏱ '+esc(g.status==='live' ? hevClock_(g) : hv_('s_'+g.status))+'</span></div>'+
    '<div class="hbGrid"><div class="hbRank">'+g.scores.map(function(s,i){ var mv=moved[s.id]||0;
      return '<div class="hbRow'+(mv?' moved':'')+'" style="--w:'+Math.max(0,Math.round(s.pts/top*100))+'%"><span class="rk">'+(['🥇','🥈','🥉'][i]||(i+1))+'</span><span class="em">'+s.emoji+'</span><b>'+esc(LANG==='km'?s.km:s.animal)+'</b>'+
        (mv ? '<i class="hbMv '+(mv>0?'up':'down')+'">'+(mv>0?'▲':'▼')+Math.abs(mv)+'</i>' : '')+'<small>'+esc(hv_('found',{n:s.found}))+(s.back?' · 🏁':'')+(s.pen?' · −'+s.pen:'')+'</small><span class="p">'+s.pts+'</span></div>'; }).join('')+'</div>'+
    '<div class="hbPics"><b>'+esc(hv_('boardPics'))+'</b>'+(g.feed.length ? '<div class="hbFeed">'+g.feed.slice(0,12).map(function(x){ var k=x.team+'|'+x.item, p=H.pics[k];
      return '<div class="hbFd">'+(p ? '<img alt="" src="data:image/jpeg;base64,'+p+'">' : '<span>'+esc(x.icon||x.emoji)+'</span>')+'<small>'+x.emoji+' '+esc(LANG==='km'?x.km:x.animal)+' · '+esc(x.itemName)+'</small></div>'; }).join('')+'</div>' : '<p>'+esc(hv_('boardNone'))+'</p>')+'</div></div></div>';
}
function hevBigHtml_(g){
  var H=hevS_(); if(!H.big) return '';
  if(H.big==='board') return hevBoardHtml_(g);
  var fin=H.big==='fin', url=hevUrl_(g, fin);
  return '<div class="hevBig" id="hevBig"><button class="hevBigX" id="hevBigX">✕ '+esc(hv_('close'))+'</button><h2>'+(g.theme==='xmas'?'🎄 ':'🗺️ ')+esc(g.title)+'</h2><p>'+esc(fin ? hv_('finHow') : hv_('joinHow'))+'</p>'+hevQrHtml_(url, '')+
    (fin ? '' : '<div class="hevBigCount">'+esc(hv_('roomT',{n:g.players.length}))+'</div><div class="hevChips center">'+g.players.slice(-40).map(function(p){ return '<span class="hevP">'+esc(p.name.split(' ')[0])+'</span>'; }).join('')+'</div>')+'</div>';
}
function hevGameHtml_(){
  var H=hevS_(), g=H.game;
  var h='<div id="hevPage" data-hevst="'+esc(g.status)+'"><button class="linkbtn" id="hevBack" style="padding-left:0;text-decoration:none;text-align:left;width:auto;display:block">'+esc(hv_('back'))+'</button>'+
    '<div class="hevHead"><b>'+(g.theme==='xmas'?'🎄 ':'🗺️ ')+esc(g.title)+'</b>'+hevStatusTag_(g.status)+'</div>'+hevStepsHtml_(g.status);
  if(g.status==='live') h+='<div class="hevClock" id="hevClock">⏱ <b>'+esc(hevClock_(g))+'</b><span>'+esc(hv_('players',{n:g.players.length}))+'</span><button class="btn ghost" id="hevExtend">'+esc(hv_('extend'))+'</button></div>';
  if(g.status==='done'){ var w=g.scores[0]; h+='<section class="card hevWin">'+(w ? '<div class="podium">🏆</div><b>'+esc(hv_('winner',{a:LANG==='km'?w.km:w.animal,p:w.pts}))+'</b>' : '')+'</section>'; }
  var early=g.status==='lobby' || g.status==='teams';
  if(early) h+=hevSettingsHtml_(g)+hevJoinHtml_(g)+hevTvHtml_(g);
  if(g.status==='lobby'){ h+=hevRoomHtml_(g)+'<section class="card"><p class="hint" style="margin-top:0">'+esc(hv_('makeHow'))+'</p><button class="btn opsBig" id="hevTeams"'+(g.players.length<2?' disabled':'')+'>'+esc(hv_('makeTeams'))+'</button>'+(g.players.length<2 ? '<p class="hint">'+esc(hv_('few'))+'</p>' : '')+'</section>'; }
  if(g.status==='teams'){ h+=hevTeamsHtml_(g)+hevRulesHtml_(g)+'<button class="btn opsBig" id="hevStart">'+esc(hv_('start'))+'</button>'; }
  if(g.status==='live'){ var fu=hevUrl_(g, true);
    h+='<button class="btn opsBig" data-hevbig="board" id="hevBoardGo">'+esc(hv_('boardBtn'))+'</button>'+hevScoresHtml_(g)+'<section class="card hevJoin" id="hevFin"><b>'+esc(hv_('finT'))+'</b><p class="hint" style="margin:4px 0 8px">'+esc(hv_('finHow'))+'</p>'+hevQrHtml_(fu, '')+
      '<div class="btnRow"><button class="btn ghost" data-hevcopy="'+esc(fu)+'">'+esc(hv_('copy'))+'</button><button class="btn" data-hevbig="fin">'+esc(hv_('bigBtn'))+'</button></div></section>'+
      hevFeedHtml_(g)+hevTvHtml_(g)+hevTeamsHtml_(g)+hevRulesHtml_(g)+'<button class="btn ghost" id="hevEnd" style="margin-top:8px">'+esc(hv_('end'))+'</button>'; }
  if(g.status==='done'){ h+='<button class="btn ghost" data-hevbig="board">'+esc(hv_('boardBtn'))+'</button>'+hevScoresHtml_(g)+hevFeedHtml_(g)+'<button class="btn" id="hevReset">'+esc(hv_('again'))+'</button><button class="linkbtn danger" id="hevDel" style="margin-top:10px">'+esc(hv_('del'))+'</button>'; }
  if(!early) h+='<div style="margin-top:14px">'+hevSettingsHtml_(g)+'</div>';
  return h+hevBigHtml_(g)+'</div>';
}
function hevHtml_(){ var H=hevS_(); return H.game ? hevGameHtml_() : '<div id="hevPage">'+hevListHtml_()+'</div>'; }
function hevSegHtml_(){ var H=hevS_(); return '<div class="campusSeg hevSeg" style="max-width:none" id="hevSeg">'+['staff','link'].map(function(k){ return '<button class="campusBtn'+(H.mode===k?' on':'')+'" data-shmode="'+k+'">'+esc(hv_('seg_'+k))+'</button>'; }).join('')+'</div>'; }
function hevPics_(){
  var H=hevS_(), g=H.game; if(!g || !g.feed) return;
  g.feed.filter(function(x){ return x.photo; }).map(function(x){ return x.team+'|'+x.item; }).filter(function(k){ return !H.pics[k] && !(H.asked||{})[k]; }).slice(0,12).forEach(function(k){
    H.asked=H.asked||{}; H.asked[k]=1; var p=k.split('|');
    run('huntEvent',[S.auth.user,S.auth.pin,'photoGet',{ id:g.id, team:p[0], item:p[1], thumb:true }],function(d){ if(d && d.ok && d.data){ H.pics[k]=d.data; if(S.view==='shunt') render(); } });
  });
}
function bindHev_(){
  var H=hevS_(), root=document.getElementById('hevPage'); if(!root) return;
  var $=function(id){ return document.getElementById(id); }, ask=function(m){ return gpAsk_(m); };
  root.querySelectorAll('[data-hevtheme]').forEach(function(b){ b.onclick=function(){ H.d.theme=b.getAttribute('data-hevtheme'); H.d.title=$('hevTitle') ? $('hevTitle').value : H.d.title; render(); }; });
  var ti=$('hevTitle'); if(ti) ti.oninput=function(){ H.d.title=ti.value; };
  var cr=$('hevCreate'); if(cr) cr.onclick=function(){ cr.disabled=true; hevCall_('create',{ title:($('hevTitle')||{}).value||'', theme:H.d.theme||'xmas' }, function(){ H.list=null; H.setOpen=true; hevPoll_(); }); };
  root.querySelectorAll('[data-hevopen]').forEach(function(b){ b.onclick=function(){ hevCall_('get',{ id:b.getAttribute('data-hevopen') }, function(){ hevPoll_(); }); }; });
  var bk=$('hevBack'); if(bk) bk.onclick=function(){ clearTimeout(H.t); H.t=0; H.game=null; H.d={}; H.pick=''; H.big=''; H.list=null; render(); };
  if(!H.game) return;
  var g=H.game, id=g.id;
  var st=$('hevSet'); if(st) st.ontoggle=function(){ H.setOpen=st.open; };
  var ls=$('hevList'); if(ls) ls.ontoggle=function(){ H.listOpen=ls.open; };
  /* settings */
  root.querySelectorAll('[data-hevmins]').forEach(function(b){ b.onclick=function(){ H.d.mins=+b.getAttribute('data-hevmins'); render(); }; });
  [['hevSTitle','title'],['hevLate','late'],['hevRules','rules']].forEach(function(p){ var el=$(p[0]); if(el) el.oninput=function(){ H.d[p[1]]=el.value; }; });
  [['hevPhoto','photoNeed'],['hevCity','city']].forEach(function(p){ var el=$(p[0]); if(el) el.onchange=function(){ H.d[p[1]]=el.checked; }; });
  var ss=$('hevSaveSet'); if(ss) ss.onclick=function(){ var x={ id:id, title:($('hevSTitle')||{}).value, rules:($('hevRules')||{}).value };
    if($('hevLate')){ x.late=$('hevLate').value; x.photoNeed=$('hevPhoto').checked; if($('hevCity')) x.city=$('hevCity').checked; x.mins=H.d.mins||g.mins; }
    hevCall_('save', x, function(){ showMsg(hv_('saved')); }); };
  /* the list */
  var items=function(){ if(!H.d.items) H.d.items=JSON.parse(JSON.stringify(g.items)); return H.d.items; };
  root.querySelectorAll('[data-hevi]').forEach(function(el){ var p=el.getAttribute('data-hevi').split('|'), i=+p[0], f=p[1];
    var put=function(){ var it=items()[i]; if(!it) return; it[f]=el.type==='checkbox' ? el.checked : f==='pts' ? (+el.value||10) : el.value; };
    el.oninput=put; el.onchange=put; });
  root.querySelectorAll('[data-hevirm]').forEach(function(b){ b.onclick=function(){ items().splice(+b.getAttribute('data-hevirm'),1); H.listOpen=true; render(); }; });
  var ia=$('hevIAdd'); if(ia) ia.onclick=function(){ items().push({ id:'', icon:'📍', en:'', tip:'', pts:10, bonus:false, city:false }); H.listOpen=true; render(); setTimeout(function(){ var r=root.querySelectorAll('[data-hevi$="|en"]'); if(r.length) r[r.length-1].focus(); }, 30); };
  var sl=$('hevSaveList'); if(sl) sl.onclick=function(){ var list=items().filter(function(x){ return String(x.en||'').trim(); }); hevCall_('save',{ id:id, items:list }, function(){ showMsg(hv_('saved')); H.listOpen=true; }); };
  root.querySelectorAll('[data-hevtpl]').forEach(function(b){ b.onclick=function(){ if(!ask(hv_('useAsk'))) return; hevCall_('template',{ id:id, theme:b.getAttribute('data-hevtpl') }, function(){ H.listOpen=true; showMsg(hv_('saved')); }); }; });
  /* the links */
  root.querySelectorAll('[data-hevcopy]').forEach(function(b){ b.onclick=function(){ gpCopyText_(b.getAttribute('data-hevcopy')); showMsg(hv_('copied')); }; });
  root.querySelectorAll('[data-hevshare]').forEach(function(b){ b.onclick=function(){ try { navigator.share({ title:g.title, url:b.getAttribute('data-hevshare') }); } catch(e){} }; });
  root.querySelectorAll('[data-hevbig]').forEach(function(b){ b.onclick=function(){ H.big=b.getAttribute('data-hevbig'); render(); }; });
  var bx=$('hevBigX'); if(bx) bx.onclick=function(){ H.big=''; render(); };
  /* the waiting room and the teams */
  root.querySelectorAll('[data-hevkick]').forEach(function(b){ b.onclick=function(){ if(!ask(hv_('kickAsk',{n:b.getAttribute('data-hevname')}))) return; hevCall_('kick',{ id:id, pid:b.getAttribute('data-hevkick') }); }; });
  var mt=$('hevTeams'); if(mt) mt.onclick=function(){ mt.disabled=true; H.pick=''; hevCall_('teams',{ id:id, act:'make' }, function(){ gpTap(); }, function(d){ showMsg(d && d.err==='few' ? hv_('few') : hv_('failed')); }); };
  var lb=$('hevLobby'); if(lb) lb.onclick=function(){ hevCall_('lobby',{ id:id }); };
  root.querySelectorAll('[data-hevpick]').forEach(function(b){ b.onclick=function(e){ e.stopPropagation(); var p=b.getAttribute('data-hevpick'); H.pick=H.pick===p ? '' : p; render(); }; });
  root.querySelectorAll('[data-hevteam]').forEach(function(el){ el.onclick=function(){ if(!H.pick) return; var p=H.pick; H.pick=''; hevCall_('teams',{ id:id, act:'move', pid:p, team:el.getAttribute('data-hevteam') }); }; });
  var sb=$('hevStart'); if(sb) sb.onclick=function(){ if(!ask(hv_('startAsk',{n:g.mins}))) return; sb.disabled=true; hevCall_('start',{ id:id }, function(){ gpTap(); if(typeof gpConfetti==='function') gpConfetti(); hevPoll_(); }); };
  /* the hunt */
  var ex=$('hevExtend'); if(ex) ex.onclick=function(){ hevCall_('extend',{ id:id, mins:5 }); };
  root.querySelectorAll('[data-hevback]').forEach(function(b){ b.onclick=function(){ hevCall_('back',{ id:id, team:b.getAttribute('data-hevback'), undo:!!b.getAttribute('data-hevundo') }); }; });
  var en=$('hevEnd'); if(en) en.onclick=function(){ if(!ask(hv_('endAsk'))) return; hevCall_('end',{ id:id }, function(){ if(typeof gpConfetti==='function') gpConfetti(); }); };
  var rs=$('hevReset'); if(rs) rs.onclick=function(){ if(!ask(hv_('againAsk'))) return; H.pics={}; H.asked={}; hevCall_('reset',{ id:id }, function(){ hevPoll_(); }); };
  var dl=$('hevDel'); if(dl) dl.onclick=function(){ if(!ask(hv_('delAsk'))) return; run('huntEvent',[S.auth.user,S.auth.pin,'delete',{ id:id }],function(d){ if(d && d.ok){ H.game=null; H.list=null; render(); } else showMsg(hv_('failed')); }); };
  hevPics_();
  if(g.status!=='done' && !H.t) hevPoll_();
  if(g.status==='live' && !H.clockT){ H.clockT=setInterval(function(){ var c=document.getElementById('hevClock'); if(!c || !H.game || H.game.status!=='live'){ clearInterval(H.clockT); H.clockT=0; return; } c.querySelector('b').textContent=hevClock_(H.game); var bc=document.getElementById('hevBoardClock'); if(bc) bc.textContent='⏱ '+hevClock_(H.game); }, 1000); }
}

/* our own rules, an English line with its Khmer as one rule (as hunt.html's ownRulesHtml) */
function hevOwnRules_(txt){
  var L=String(txt||'').split(/\n+/).map(function(l){ return l.trim(); }).filter(Boolean), out='', i=0, km=(typeof LANG!=='undefined' && LANG==='km');
  function isKm(l){ return /[\u1780-\u17FF]/.test(l); }
  while(i<L.length){
    var E=[], K=[];
    while(i<L.length && !isKm(L[i])) E.push(L[i++]);
    while(i<L.length && isKm(L[i])) K.push(L[i++]);
    if(E.length && E.length===K.length) out+=E.map(function(e,j){ return '<li>'+(km ? esc(K[j]) : esc(e)+'<br><small>'+esc(K[j])+'</small>')+'</li>'; }).join('');
    else out+=E.concat(K).map(function(l){ return '<li>'+esc(l)+'</li>'; }).join('');
  }
  return out;
}
