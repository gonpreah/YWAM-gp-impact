/* ==================== The week's board (Nov 2026, Uriah) ====================
   "Gamify the app … see how active people are … a daily driver rather than a weekly check-in thing."
   Points for the week and a day streak, worked out by the server from what is already saved (api.js "The week's
   board") and carried on the boot as `game` — nothing extra is asked for on open. Two places:
   - My Home: one line under Today (gameHomeHtml_, #gameHome) — my streak, my points, my place; tap → the board.
   - Team → 🏆 This week (gameTeamHtml_, S.teamMode 'game'): the top three, everyone, the ministries, how points
     work. Everyone active on the campus is on it. 🏆 All time (S.gameTab 'all', #gameAllTime): every week since the
     board began added up — the server banks each finished week (api.js "All time").
   Others see points, a streak and which days someone was active — never what they did. */

function gameOn_(){ return !!(S.me && !S.guest && !S.student && !S.board && !S.stuPreview && !S.awaiting && !S.worshipOnly && !S.me.setupTodo); }
function gameMine_(){ return (S.game && S.game.ok && S.game.me) || null; }
function gamePerson_(id){ return (S.roster||[]).filter(function(p){ return p.id===id; })[0] || { id:id, name:'—' }; }

/* the seven days, Monday first: active, not, today still open, days to come */
function gameDotsHtml_(week, today, from){
  var h='<span class="gameDots" aria-hidden="true">';
  for(var i=0;i<7;i++){
    var c=week.charAt(i), isToday=false;
    if(today && from){ var d=new Date(from+'T00:00:00Z'); d.setUTCDate(d.getUTCDate()+i); isToday=d.toISOString().slice(0,10)===today; }
    h+='<i class="'+(c==='1'?'on':c==='-'?'later':'off')+(isToday?' now':'')+'"></i>';
  }
  return h+'</span>';
}
function gameDaysActive_(week){ return (String(week||'').match(/1/g)||[]).length; }

/* ---------- My Home ---------- */
function gameHomeHtml_(){
  if(!gameOn_()) return '';
  var G=S.game, me=gameMine_();
  if(!G || !G.ok || !me) return '';
  /* one short line under my name on My Home (Dec 2026, Andrew: option C) — it was its own bar under the verse */
  var bits=['🔥 '+me.streak, '⭐ '+gpT('{n} pts',{n:me.pts})];
  if(me.rank) bits.push('#'+me.rank+' '+gpT('of {n}',{n:G.people.length}));
  if(me.parts && me.parts.streak) bits.push('<span class="gameBonus" id="gameBonus">+'+Math.round(100*G.pts.streakBonus)+'% '+esc(t('streak bonus'))+'</span>');
  return '<button class="gameMini" id="gameHome" data-gogame="1" aria-label="'+esc(t('This week’s board'))+'">'+bits.map(function(b){ return b.charAt(0)==='<' ? b : esc(b); }).join(' · ')+' ›</button>';
}

/* ---------- Team → This week ---------- */
function gameLoad_(campus, force){
  if(S.gameLoading) return;
  if(!force && S.game && S.game.ok && S.game.campus===campus) return;
  S.gameLoading=true; S.gameErr='';
  run('getGame',[S.auth.user,S.auth.pin,campus],function(d){
    S.gameLoading=false;
    if(d && d.ok){ if(campus===S.me.campus) S.game=d; S.gameOther=d; } else S.gameErr=t('Could not load');
    if(S.view==='team') render();
  },function(){ S.gameLoading=false; S.gameErr=t('Could not load'); if(S.view==='team') render(); });
}
function gameRowHtml_(p, G, big){
  var who=gamePerson_(p.id), mine=p.id===S.me.id;
  return '<div class="gameRow'+(mine?' me':'')+(big?' big':'')+'" data-person="'+esc(p.id)+'">'+
    '<span class="gameRank">'+(p.rank===1?'🥇':p.rank===2?'🥈':p.rank===3?'🥉':p.rank)+'</span>'+avatarHtml(who,'sm')+
    '<span class="gameWho"><b>'+esc(who.name||'—')+(mine?' <small>· '+esc(t('you'))+'</small>':'')+'</b>'+gameDotsHtml_(p.week, G.today, G.from)+'</span>'+
    (p.books?'<span class="gameStreak gameBooks">📚 '+p.books+'</span>':'')+(p.streak>=2?'<span class="gameStreak">🔥 '+p.streak+'</span>':'')+
    '<span class="gamePts">'+p.pts+'</span></div>';
}
function gamePartsHtml_(me, G){
  var P=me.parts||{}, rows=[
    ['📱', t('Opened the app'), P.open, gpT('{n} a day',{n:G.pts.open})],
    ['✅', t('Habits ticked'), P.habits, gpT('{n} each, up to {m} a day',{n:G.pts.habit, m:G.pts.habitDayCap})],
    ['🗒️', t('Weekly goals'), P.goals, gpT('{n} for setting them, up to {m} more as they move',{n:G.pts.goalsSet, m:G.pts.goalsPct})],
    ['☑️', t('GP Tasks done'), P.tasks, gpT('{n} each, up to {m}',{n:G.pts.task, m:G.pts.taskCap})],
    ['🗂️', t('Projects finished'), P.projects, gpT('{n} each, up to {m}',{n:G.pts.project, m:G.pts.projectCap})],
    ['🪨', t('Rocks finished'), P.rocks, gpT('{n} each, up to {m}',{n:G.pts.rock, m:G.pts.rockCap})],
    ['📊', t('Ministry numbers entered'), P.numbers, gpT('{n} a day, up to {m}',{n:G.pts.numbers, m:G.pts.numbersCap})],
    ['📚', t('Books finished'), P.books, gpT('{n} each, up to {m}',{n:G.pts.book, m:G.pts.bookCap})],
    ['📅', t('1-on-1s with a time set'), P.ooSet, gpT('{n} each, up to {m}',{n:G.pts.oneOnOneSet, m:G.pts.oneOnOneSetCap})],
    ['☕', t('1-on-1s held'), P.oneOnOnes, gpT('{n} each',{n:G.pts.oneOnOne})]
  ];
  if(G.fire || P.fire) rows.push(['🎆', t('Fireworks popped'), P.fire, gpT('{n} when one holds points, up to {m} a day',{n:G.pts.fire, m:G.pts.fireDayCap})]);
  if((G.swipe || P.swipe) && typeof bw_==='function') rows.push(['🍔', bw_('row'), P.swipe, bw_('rowHow',{n:G.pts.swipe, k:(G.swipe && G.swipe.min)||BW_MIN, m:G.pts.swipeDayCap})]);
  if(G.holiday || P.holiday) rows.push(['❄️', t('Snowflakes and candy canes caught'), P.holiday, gpT('{n} each, up to {m} a day',{n:G.pts.holiday, m:G.pts.holidayDayCap})]);
  if(G.santa || P.santa) rows.push(['🎅', t('Santa caught'), P.santa, gpT('{n} each time you catch him, up to {m} a day',{n:G.pts.santa, m:G.pts.santaDayCap})]);
  rows.push(['🔥', t('Streak bonus'), P.streak, gpT('+{n}% of the week while you are on a streak of {m} days or more',{n:Math.round(100*G.pts.streakBonus), m:G.pts.streakMin})]);
  return '<div class="gameParts">'+rows.map(function(r){
    return '<div class="gamePart'+(r[2]?'':' zero')+'"><span class="gamePartIc">'+r[0]+'</span><span class="gamePartText"><b>'+esc(r[1])+'</b><small>'+esc(r[3])+'</small></span><span class="gamePartN">'+(r[2]||0)+'</span></div>';
  }).join('')+'</div>';
}
function gameTeamHtml_(){
  var campus=(S.gameCampus && CAMPUSES.some(function(c){ return c.id===S.gameCampus; })) ? S.gameCampus : S.me.campus;
  var G=(campus===S.me.campus) ? S.game : (S.gameOther && S.gameOther.campus===campus ? S.gameOther : null);
  var h='<div class="campusSeg teamScopeSeg">'+CAMPUSES.map(function(c){
    return '<button class="campusBtn'+(campus===c.id?' on':'')+'" data-gamecampus="'+esc(c.id)+'">'+esc(t(c.name))+'</button>'; }).join('')+'</div>';
  if(!G || !G.ok){
    if(S.gameErr) return h+'<div class="card"><p class="sub" style="margin:0 0 8px">'+esc(S.gameErr)+'</p><button class="btn ghost" id="gameRetry">'+esc(t('Try again'))+'</button></div>';
    gameLoad_(campus);
    return h+'<div class="card"><p class="sub" style="margin:0">'+esc(t('Loading…'))+'</p></div>';
  }
  var me=(campus===S.me.campus) ? G.me : null, tab=S.gameTab==='min' ? 'min' : S.gameTab==='books' ? 'books' : (S.gameTab==='all' && G.allTime) ? 'all' : 'people';
  /* the campus together, first: this is a team's week before it is a race */
  var pct=G.of ? Math.round(100*G.active/G.of) : 0;
  h+='<div class="card gameCampus" id="gameCampus"><div class="gameCampusTop"><b>'+esc(gpT('{a} of {n} active this week',{a:G.active, n:G.of}))+'</b><span>'+esc(gpT('{n} today',{n:G.activeToday}))+'</span></div>'+
    '<div class="gameBar"><i style="width:'+pct+'%"></i></div></div>';
  if(me){
    h+='<div class="card gameMe" id="gameMe"><div class="gameMeTop">'+
      '<div class="gameStat"><b>🔥 '+me.streak+'</b><small>'+esc(me.streak===1 ? t('day in a row') : t('days in a row'))+'</small></div>'+
      '<div class="gameStat"><b>⭐ '+me.pts+'</b><small>'+esc(t('points this week'))+'</small></div>'+
      '<div class="gameStat"><b>'+(me.rank ? '#'+me.rank : '—')+'</b><small>'+esc(gpT('of {n}',{n:G.people.length}))+'</small></div></div>'+
      (G.allTime && me.all!=null ? '<button class="gameMeAll" id="gameMeAll" data-gametab="all">🏆 <b>'+me.all+'</b> '+esc(t('points all time'))+(me.allRank ? ' · <b>#'+me.allRank+'</b>' : '')+' ›</button>' : '')+
      '<details class="gameHow" id="gameHow"'+(S.gameHowOpen?' open':'')+'><summary>'+esc(t('Where my points came from'))+'</summary>'+gamePartsHtml_(me, G)+
      '<p class="sub" style="margin:8px 0 0">'+esc(t('The weekly health check-in gives no points on purpose: it is anonymous, and points would show who answered.'))+'</p></details></div>';
  }
  h+='<div class="campusSeg gameTabs"><button class="campusBtn'+(tab==='people'?' on':'')+'" data-gametab="people">👤 '+esc(t('People'))+'</button>'+
    (G.allTime ? '<button class="campusBtn'+(tab==='all'?' on':'')+'" data-gametab="all" id="gameTabAll">🏆 '+esc(t('All time'))+'</button>' : '')+
    '<button class="campusBtn'+(tab==='books'?' on':'')+'" data-gametab="books">📚 '+esc(t('Readers'))+'</button>'+
    '<button class="campusBtn'+(tab==='min'?' on':'')+'" data-gametab="min">🤝 '+esc(t('Ministries'))+'</button></div>';
  if(tab==='all'){
    /* All time: every week since the board began, this one included (api.js "All time") */
    var ap=G.people.filter(function(p){ return p.all>0; }).sort(function(a,b){ return (a.allRank||0)-(b.allRank||0) || b.pts-a.pts; });
    var arest=G.people.length-ap.length, ashow=S.gameAll ? ap : ap.slice(0, 10);
    if(me && me.allRank && !ashow.some(function(p){ return p.id===S.me.id; })){ var amine=ap.filter(function(p){ return p.id===S.me.id; })[0]; if(amine) ashow=ashow.concat([amine]); }
    h+='<div class="card gameList" id="gameAllTime"><p class="sub" style="margin:0 0 6px">'+esc(gpT('Every point since the board began on {d} — {n} weeks, this one included.',{d:fmtDateNice_(G.allTime.from), n:G.allTime.weeks}))+'</p>'+
      (ap.length ? ashow.map(function(p){
        var who=gamePerson_(p.id), mine=p.id===S.me.id, r=p.allRank;
        return '<div class="gameRow'+(mine?' me':'')+(r<=3?' big':'')+'" data-person="'+esc(p.id)+'"><span class="gameRank">'+(r===1?'🥇':r===2?'🥈':r===3?'🥉':r)+'</span>'+avatarHtml(who,'sm')+
          '<span class="gameWho"><b>'+esc(who.name||'—')+(mine?' <small>· '+esc(t('you'))+'</small>':'')+'</b><small>'+esc(gpT('{n} points this week',{n:p.pts}))+'</small></span>'+
          '<span class="gamePts">'+p.all+'</span></div>';
      }).join('') : '<p class="sub" style="margin:0">'+esc(t('Nobody has points yet. Tick a habit and be the first.'))+'</p>')+
      (ap.length>10 && !S.gameAll ? '<button class="linkbtn" id="gameMore">'+esc(gpT('Show all {n}',{n:ap.length}))+'</button>' : '')+
      (arest>0 && ap.length ? '<p class="sub" style="margin:8px 0 0">'+esc(gpT('{n} more have no points yet.',{n:arest}))+'</p>' : '')+'</div>';
  } else if(tab==='books'){
    var rd=G.people.filter(function(p){ return p.booksYear>0; }).sort(function(a,b){ return b.booksYear-a.booksYear || b.books-a.books; });
    h+='<div class="card gameList" id="gameBooks"><p class="sub" style="margin:0 0 6px">'+esc(gpT('Books finished this year. Each one is worth {n} points the week you finish it.',{n:G.pts.book}))+'</p>'+
      (rd.length ? rd.slice(0, S.gameAll ? 999 : 15).map(function(p, i){
        var who=gamePerson_(p.id), mine=p.id===S.me.id;
        return '<div class="gameRow'+(mine?' me':'')+'" data-person="'+esc(p.id)+'"><span class="gameRank">'+(i===0?'🥇':i===1?'🥈':i===2?'🥉':(i+1))+'</span>'+avatarHtml(who,'sm')+
          '<span class="gameWho"><b>'+esc(who.name||'—')+(mine?' <small>· '+esc(t('you'))+'</small>':'')+'</b>'+(p.books?'<small>'+esc(gpT('{n} this week',{n:p.books}))+'</small>':'')+'</span><span class="gamePts">📚 '+p.booksYear+'</span></div>';
      }).join('') : '<p class="sub" style="margin:0">'+esc(t('Nobody has finished a book yet this year. Be the first.'))+'</p>')+
      '<button class="btn" id="gameGoLib" data-libhome="" style="margin-top:10px">📚 '+esc(t('Open the Library'))+'</button></div>';
  } else if(tab==='min'){
    if(!G.ministries.length) h+='<div class="card"><p class="sub" style="margin:0">'+esc(t('No ministry has two people on the board yet.'))+'</p></div>';
    else h+='<div class="card gameList" id="gameMins"><p class="sub" style="margin:0 0 6px">'+esc(t('Average points a person, so a small ministry can lead.'))+'</p>'+G.ministries.map(function(m, i){
      return '<div class="gameRow min"><span class="gameRank">'+(i===0?'🥇':i===1?'🥈':i===2?'🥉':(i+1))+'</span>'+
        '<span class="gameWho"><b>'+esc(t(m.ministry))+'</b><small>'+esc(gpT('{a} of {n} active',{a:m.active, n:m.n}))+'</small></span><span class="gamePts">'+m.avg+'</span></div>';
    }).join('')+'</div>';
  } else {
    var withPts=G.people.filter(function(p){ return p.pts>0; }), rest=G.people.length-withPts.length;
    if(!withPts.length) h+='<div class="card"><p class="sub" style="margin:0">'+esc(t('Nobody has points yet this week. Tick a habit and be the first.'))+'</p></div>';
    else {
      var show=S.gameAll ? withPts : withPts.slice(0, 10);
      /* always show my own row, even when I am below the fold */
      if(me && me.rank && !show.some(function(p){ return p.id===S.me.id; })){ var mineRow=withPts.filter(function(p){ return p.id===S.me.id; })[0]; if(mineRow) show=show.concat([mineRow]); }
      h+='<div class="card gameList" id="gameList">'+show.map(function(p){ return gameRowHtml_(p, G, p.rank<=3); }).join('')+
        (withPts.length>10 && !S.gameAll ? '<button class="linkbtn" id="gameMore">'+esc(gpT('Show all {n}',{n:withPts.length}))+'</button>' : '')+
        (rest>0 ? '<p class="sub" style="margin:8px 0 0">'+esc(gpT('{n} more have no points yet this week.',{n:rest}))+'</p>' : '')+'</div>';
    }
  }
  h+='<p class="sub gameFoot">'+esc(tab==='all' ? t('All time keeps adding up. Each week still starts again on Monday.') : t('The week runs Monday to Sunday and starts again each Monday.'))+'</p>';
  return h;
}

function bindGame_(){
  xmasApply_();   // the Christmas look, in its week
  ssBindHome_();   // Secret Santa's button on My Home
  ssPopMaybe_();   // … and, once a day, the sheet by itself until they've drawn
  var root=document.getElementById('main'); if(!root) return;
  Array.prototype.forEach.call(root.querySelectorAll('[data-gogame]'), function(b){
    b.onclick=function(){ gpTap(); S.person=null; S.teamMode='game'; S.gameCampus=null; S.view='team'; render(); window.scrollTo(0,0); };
  });
  Array.prototype.forEach.call(root.querySelectorAll('[data-gamecampus]'), function(b){
    b.onclick=function(){ gpTap(); S.gameCampus=b.getAttribute('data-gamecampus'); S.gameAll=false; S.gameErr=''; render(); };
  });
  Array.prototype.forEach.call(root.querySelectorAll('[data-gametab]'), function(b){
    b.onclick=function(){ gpTap(); S.gameTab=b.getAttribute('data-gametab'); S.gameAll=false; render(); };
  });
  var more=document.getElementById('gameMore'); if(more) more.onclick=function(){ S.gameAll=true; render(); };
  var how=document.getElementById('gameHow'); if(how) how.addEventListener('toggle', function(){ S.gameHowOpen=how.open; });
  var retry=document.getElementById('gameRetry'); if(retry) retry.onclick=function(){ S.gameErr=''; render(); };
}

/* ---------- The holiday catch (Nov 2026, Andrew: "since it's the holiday season … every now and then a snowflake or a
   candy cane will fall down from the screen … tap on it and get 5 points … don't make it so often") ----------
   In the season (the server says so: the board's `holiday`, with how many are left today) a snowflake or a candy cane
   falls across the screen now and then while the app is open — the first a few minutes in, then every 4 to 10 minutes,
   none once today's are caught. A tap catches it (catchHoliday: the server keeps the count and the cap, 5 points each,
   three a day) and the points show at once. Not for guests, students, the board or a preview; not under a test browser
   unless localStorage 'gp-hol-test' is set (S.holMs sets the wait, for tests). */
var HOL_FIRST_MS=[90000, 240000], HOL_GAP_MS=[240000, 600000], HOL_FALL_MS=9000;
/* Calmer since Dec 2026 (Andrew: "Can you stop the notifications. It's becoming too much"): on each phone, Santa flies
   at most SANTA_DAY_FLIGHTS times a day, SANTA_DAY_GAP_MS apart, and at most HOL_DAY_DROPS snowflakes / candy canes fall
   a day, HOL_DAY_GAP_MS apart — counted in 'gp-fly-day' {d, santa, santaAt, hol, holAt}. The server's caps on what can be
   caught are unchanged. Under a test browser the count is skipped unless 'gp-fly-cap-test' is set. */
var SANTA_DAY_FLIGHTS=2, SANTA_DAY_GAP_MS=3*3600*1000, HOL_DAY_DROPS=3, HOL_DAY_GAP_MS=3600*1000;
function flyCapOff_(){ return navigator.webdriver && !lsGet('gp-fly-cap-test'); }
function flyDay_(){ var x={}; try{ x=JSON.parse(lsGet('gp-fly-day')||'{}')||{}; }catch(e){ x={}; } if(x.d!==todayStr()) x={d:todayStr()}; return x; }
function flyOk_(k, max, gap){ if(flyCapOff_()) return true; var x=flyDay_(); return (x[k]||0)<max && Date.now()-(x[k+'At']||0)>=gap; }
function flyMark_(k){ if(flyCapOff_()) return; var x=flyDay_(); x[k]=(x[k]||0)+1; x[k+'At']=Date.now(); lsSet('gp-fly-day', JSON.stringify(x)); }
var _hol={ timer:0, el:null, started:false, busy:false };
var HOL_CANE='<svg viewBox="0 0 40 64" width="30" height="48" aria-hidden="true"><path d="M13 60V22a9 9 0 0 1 18 0v5" fill="none" stroke="white" stroke-width="8" stroke-linecap="round"/>'+
  '<path d="M13 60V22a9 9 0 0 1 18 0v5" fill="none" stroke="crimson" stroke-width="8" stroke-dasharray="5 6"/></svg>';
/* Off for now (Dec 2026, Andrew: "lets also stop the santa and the falling snowflake and candy cane"): nothing flies or falls. The code and the
   server's catches stay; true brings them back. A test browser that sets gp-hol-test / gp-santa-test still runs them, as with the banner. */
var HOL_DROPS_ON=false, SANTA_FLY_ON=false;
function holOn_(){
  if(!HOL_DROPS_ON && !lsGet('gp-hol-test')) return false;
  var G=S.game;
  if(!gameOn_() || !S.auth || !S.auth.user || !G || !G.ok || !G.holiday || !(G.holiday.left>0)) return false;
  if(S.bootStale || S.offlineSince) return false;
  if(typeof gpTasksApp_==='function' && gpTasksApp_()) return false;
  if(navigator.webdriver && !lsGet('gp-hol-test')) return false;
  return true;
}
function holSchedule_(){
  if(_hol.timer || _hol.el || !holOn_() || !flyOk_('hol', HOL_DAY_DROPS, HOL_DAY_GAP_MS)) return;
  var r=_hol.started ? HOL_GAP_MS : HOL_FIRST_MS; _hol.started=true;
  var ms=(typeof S.holMs==='number') ? S.holMs : r[0]+Math.random()*(r[1]-r[0]);
  _hol.timer=setTimeout(function(){
    _hol.timer=0;
    if(document.hidden || S.bellOpen || !holOn_()){ _hol.started=true; holSchedule_(); return; }
    holDrop_();
  }, ms);
}
function holDrop_(){
  if(_hol.el || !holOn_() || !flyOk_('hol', HOL_DAY_DROPS, HOL_DAY_GAP_MS)) return;
  flyMark_('hol');
  var cane=Math.random()<0.4, b=document.createElement('button');
  b.className='holDrop'+(cane?' cane':'');
  b.id='holDrop';
  b.setAttribute('aria-label', cane ? t('Catch the candy cane') : t('Catch the snowflake'));
  b.innerHTML=cane ? HOL_CANE : '<span aria-hidden="true">❄️</span>';
  b.style.left=(6+Math.round(Math.random()*76))+'%';
  b.style.animationDuration=(S.holFallMs||HOL_FALL_MS)+'ms';
  b.onclick=function(e){ e.preventDefault(); e.stopPropagation(); holCatch_(b, cane); };
  b.addEventListener('animationend', function(ev){ if(ev.target===b && !b.classList.contains('caught')) holGone_(); });
  document.body.appendChild(b);
  _hol.el=b;
}
function holGone_(){
  if(_hol.el && _hol.el.parentNode) _hol.el.parentNode.removeChild(_hol.el);
  _hol.el=null;
  holSchedule_();
}
function holCatch_(b, cane){
  if(_hol.busy || b.classList.contains('caught')) return;
  _hol.busy=true; gpTap();
  var r=b.getBoundingClientRect();
  b.classList.add('caught');
  b.style.top=Math.round(r.top)+'px'; b.style.left=Math.round(r.left)+'px'; b.style.animation='holCaught .45s ease-out forwards';   // stop where it was caught
  var pop=document.createElement('div'); pop.className='holPop'; pop.textContent='+'+((S.game && S.game.pts && S.game.pts.holiday) || 5)+' ⭐';
  pop.style.left=Math.round(r.left+r.width/2)+'px'; pop.style.top=Math.round(r.top)+'px';
  document.body.appendChild(pop);
  setTimeout(function(){ if(pop.parentNode) pop.parentNode.removeChild(pop); }, 1400);
  setTimeout(function(){ if(b.parentNode) b.parentNode.removeChild(b); if(_hol.el===b) _hol.el=null; }, 450);
  run('catchHoliday',[S.auth.user,S.auth.pin],function(d){
    _hol.busy=false;
    if(d && d.ok){
      if(d.game && d.game.ok) S.game=d.game; else if(S.game && S.game.holiday) S.game.holiday.left=d.left;
      showMsg(cane ? gpT('You caught a candy cane! +{n} points',{n:d.pts}) : gpT('You caught a snowflake! +{n} points',{n:d.pts}));
      holRefresh_();
    } else if(d && d.err==='cap' && S.game && S.game.holiday){ S.game.holiday.left=0; }
    holSchedule_();
  },function(){ _hol.busy=false; holSchedule_(); });
}
/* the points line on My Home, and the board if it is open, without a full redraw (nobody loses what they typed) */
function holRefresh_(){
  var home=document.getElementById('gameHome');
  if(home){ var w=document.createElement('div'); w.innerHTML=gameHomeHtml_(); var nu=w.firstChild; if(nu){ home.parentNode.replaceChild(nu, home); bindGame_(); } }
  if(S.view==='team' && S.teamMode==='game') render();
}

/* ---------- Santa (Nov 2026, Uriah: "a little Santa Claus that flies around the screen every time you open the app,
   and when you click on him, you get … points"; then "make him fly pretty regularly") ----------
   In the holiday season (the board's `santa`, with how many are left today) Santa and his reindeer fly across the
   screen a few seconds after the app opens, then again every SANTA_GAP_MS (3–6 minutes) while it stays open, until
   today's are caught; coming back to the front after SANTA_AWAY_MS away starts over with the quick first flight (an
   iPhone Home Screen app is rarely reloaded). A tap catches him: catchSanta (the server keeps the count, santa points
   each, santaDayCap a day, not two within a minute). Not while the welcome sheet, the bell, a snowflake or another
   Santa is up; not for guests, students, the board or a preview; not under a test browser unless 'gp-santa-test' is
   set (S.santaMs sets the first wait, S.santaGapMs the ones after, S.santaFlyMs the flight). */
var SANTA_FIRST_MS=3500, SANTA_GAP_MS=[180000, 360000], SANTA_FLY_MS=8000, SANTA_AWAY_MS=10*60*1000;
var _santa={ timer:0, el:null, started:false, busy:false, hiddenAt:0 };
function santaOn_(){
  if(!SANTA_FLY_ON && !lsGet('gp-santa-test')) return false;
  var G=S.game;
  if(!gameOn_() || !S.auth || !S.auth.user || !G || !G.ok || !G.santa || !(G.santa.left>0)) return false;
  if(S.bootStale || S.offlineSince || S.view==='login') return false;
  if(typeof gpTasksApp_==='function' && gpTasksApp_()) return false;
  if(navigator.webdriver && !lsGet('gp-santa-test')) return false;
  return true;
}
/* called on every bind and after each flight: it only sets a timer when none is waiting */
function santaSchedule_(){
  if(_santa.timer || _santa.el || !santaOn_() || !flyOk_('santa', SANTA_DAY_FLIGHTS, SANTA_DAY_GAP_MS)) return;
  var ms;
  if(!_santa.started) ms=typeof S.santaMs==='number' ? S.santaMs : SANTA_FIRST_MS;
  else ms=typeof S.santaGapMs==='number' ? S.santaGapMs : SANTA_GAP_MS[0]+Math.random()*(SANTA_GAP_MS[1]-SANTA_GAP_MS[0]);
  _santa.started=true;
  _santa.timer=setTimeout(function(){
    _santa.timer=0;
    if(!santaOn_()) return;
    if(document.hidden || S.bellOpen || _hol.el || document.getElementById('gameIntro') || document.getElementById('askRoot')){
      _santa.timer=setTimeout(function(){ _santa.timer=0; santaSchedule_(); }, 5000); return;   // busy: look again shortly
    }
    santaFly_();
  }, ms);
}
/* Santa is the emoji 🎅🏻 (Dec 2026, Andrew: "the Santa looks a bit weird … get rid of the green grinch and just keep the Santa") */
function santaFaceSvg_(){ return '<span class="santaEmoji">🎅🏻</span>'; }
function santaFly_(){
  if(_santa.el || !santaOn_() || !flyOk_('santa', SANTA_DAY_FLIGHTS, SANTA_DAY_GAP_MS)) return;
  flyMark_('santa');
  var b=document.createElement('button');
  b.className='santaFly'+(Math.random()<0.5?' ltr':'');
  b.id='santaFly';
  b.setAttribute('aria-label', t('Catch Santa'));
  b.innerHTML='<span class="santaSled" aria-hidden="true"><span class="santaDeer">🦌</span><span class="santaDeer">🦌</span><span class="santaMan">'+santaFaceSvg_()+'</span><span class="santaSpark">✨</span></span>';
  b.style.top=(14+Math.round(Math.random()*46))+'%';
  b.style.animationDuration=(S.santaFlyMs||SANTA_FLY_MS)+'ms';
  b.onclick=function(e){ e.preventDefault(); e.stopPropagation(); santaCatch_(b); };
  b.addEventListener('animationend', function(ev){ if(ev.target===b && !b.classList.contains('caught')) santaGone_(); });
  document.body.appendChild(b);
  _santa.el=b;
}
function santaGone_(){
  if(_santa.el && _santa.el.parentNode) _santa.el.parentNode.removeChild(_santa.el);
  _santa.el=null;
  santaSchedule_();   // missed him: he comes round again in a few minutes
}
function santaCatch_(b){
  if(_santa.busy || b.classList.contains('caught')) return;
  _santa.busy=true; gpTap();
  var r=b.getBoundingClientRect();
  b.classList.add('caught');
  b.style.top=Math.round(r.top)+'px'; b.style.left=Math.round(r.left)+'px'; b.style.right='auto'; b.style.animation='holCaught .45s ease-out forwards';
  var pop=document.createElement('div'); pop.className='holPop'; pop.textContent='+'+((S.game && S.game.pts && S.game.pts.santa) || 5)+' ⭐';
  pop.style.left=Math.round(r.left+r.width/2)+'px'; pop.style.top=Math.round(r.top)+'px';
  document.body.appendChild(pop);
  setTimeout(function(){ if(pop.parentNode) pop.parentNode.removeChild(pop); }, 1400);
  setTimeout(function(){ if(b.parentNode) b.parentNode.removeChild(b); if(_santa.el===b) _santa.el=null; }, 450);
  if(typeof gpConfetti==='function') try { gpConfetti(b); } catch(e){}
  run('catchSanta',[S.auth.user,S.auth.pin],function(d){
    _santa.busy=false;
    if(d && d.ok){
      if(d.game && d.game.ok) S.game=d.game; else if(S.game && S.game.santa) S.game.santa.left=d.left;
      showMsg(gpT('Ho ho ho! You caught Santa! +{n} points',{n:d.pts}));
      holRefresh_();
    } else if(d && d.err==='cap' && S.game && S.game.santa){ S.game.santa.left=0; showMsg(t('Santa is all caught for today. Come back tomorrow!')); }
    else if(d && d.err==='soon') showMsg(t('Santa needs a minute to warm up — catch him next time!'));
    setTimeout(santaSchedule_, 500);
  },function(){ _santa.busy=false; setTimeout(santaSchedule_, 500); });
}
/* back to the front after a while away counts as opening the app again: the quick first flight */
document.addEventListener('visibilitychange', function(){
  if(document.hidden){ _santa.hiddenAt=Date.now(); return; }
  if(_santa.hiddenAt && Date.now()-_santa.hiddenAt>=SANTA_AWAY_MS){ clearTimeout(_santa.timer); _santa.timer=0; _santa.started=false; santaSchedule_(); }
  _santa.hiddenAt=0;
});

/* ---------- The points sheet when the app opens (Nov 2026, the rollout: "show the points when they open the app …
   that kind of explains what's what") ----------
   On My Home, on the first fresh boot of each day: my points this week, my streak and place, then what each thing is
   worth (from the server's own GAME_PTS, so it can't drift), the streak bonus, Santa and the snowflakes while it's
   the season, and a button to the board. The first time it says "Points are here!". "Don't show this when I open the
   app" turns it off on that phone (GAME_INTRO_KEY = {n, last, off}). Not under a test browser unless 'gp-intro-test'. */
var GAME_INTRO_KEY='gp-game-intro-v2';
/* Turned off (Nov 2026, Andrew: "stop the pop up about the leaderboard for points"). The code stays so it can come back:
   set this to true. How points work is still on Team → This week. */
var GAME_INTRO_ON=false;
function gameIntroState_(){
  var st={};
  try { st=JSON.parse(lsGet(GAME_INTRO_KEY)||'{}')||{}; } catch(e){ st={}; }
  return st;
}
function gameIntroOn_(){
  if(!GAME_INTRO_ON) return false;
  if(!gameOn_() || !S.auth || !S.auth.user || !S.game || !S.game.ok || !S.game.me) return false;
  if(S.bootStale || S.offlineSince || S.view!=='week') return false;
  if(typeof gpTasksApp_==='function' && gpTasksApp_()) return false;
  if(navigator.webdriver && !lsGet('gp-intro-test')) return false;
  var st=gameIntroState_();
  return !st.off && st.last!==todayStr();
}
function gameIntroHtml_(){
  var P=S.game.pts, me=S.game.me, season=!!(S.game.santa || S.game.holiday), first=!gameIntroState_().n;
  var rows=[
    ['📚', t('Finish a book'), P.book],
    ['☕', t('Hold a 1-on-1'), P.oneOnOne],
    ['🗒️', t('Set your three weekly goals'), P.goalsSet],
    ['📊', t('Enter your ministry’s numbers'), P.numbers],
    ['🗂️', t('Finish a project'), P.project],
    ['☑️', t('Finish a GP Task'), P.task],
    ['📱', t('Open the app'), P.open],
    ['✅', t('Tick a habit'), P.habit]
  ];
  if(season){
    rows.push(['❄️', t('Catch a snowflake or candy cane'), P.holiday]);
    rows.push(['🎅', t('Catch Santa when he flies by'), P.santa]);
  }
  return '<div class="gameIntroScrim" id="gameIntroScrim"></div>'+
    '<div class="gameIntro" id="gameIntro" role="dialog" aria-modal="true" aria-labelledby="gameIntroH">'+
    '<div class="gameIntroTop">🏆</div>'+
    '<h2 id="gameIntroH">'+esc(first ? t('Points are here!') : t('Your points this week'))+'</h2>'+
    '<div class="gameIntroMe" id="gameIntroMe"><span><b>⭐ '+me.pts+'</b><small>'+esc(t('points this week'))+'</small></span>'+
      '<span><b>🔥 '+me.streak+'</b><small>'+esc(me.streak===1 ? t('day in a row') : t('days in a row'))+'</small></span>'+
      '<span><b>'+(me.rank ? '#'+me.rank : '—')+'</b><small>'+esc(gpT('of {n}',{n:(S.game.people||[]).length}))+'</small></span></div>'+
    '<p class="sub">'+esc(t('Use the app every day and earn points for the good things you already do. Every Monday the week’s board starts again.'))+'</p>'+
    '<p class="gameIntroHow">'+esc(t('How to earn points'))+'</p>'+
    '<div class="gameIntroList">'+rows.map(function(r){
      return '<div class="gameIntroRow"><span class="gamePartIc">'+r[0]+'</span><span class="gameIntroWhat">'+esc(r[1])+'</span><b>+'+esc(String(r[2]))+'</b></div>';
    }).join('')+'</div>'+
    '<p class="sub gameIntroBonus">🔥 '+esc(gpT('Use the app {m} days in a row and get +{n}% on the whole week.',{m:P.streakMin, n:Math.round(100*P.streakBonus)}))+'</p>'+
    (season ? '<p class="sub gameIntroBonus">🎄 '+esc(t('It’s the holiday season: Santa flies across the screen every few minutes. Tap him to catch him!'))+'</p>' : '')+
    '<div class="gameIntroBtns"><button class="btn" id="gameIntroBoard">🏆 '+esc(t('See this week’s board'))+'</button>'+
    '<button class="btn ghost" id="gameIntroGo">'+esc(t('Let’s go!'))+'</button>'+
    '<button class="linkbtn gameIntroOff" id="gameIntroOff">'+esc(t('Don’t show this when I open the app'))+'</button></div></div>';
}
function gameIntroMaybe_(){
  if(document.getElementById('gameIntro') || !gameIntroOn_()) return;
  var root=document.createElement('div'); root.id='gameIntroRoot'; root.innerHTML=gameIntroHtml_();
  document.body.appendChild(root);
  var st=gameIntroState_();
  lsSet(GAME_INTRO_KEY, JSON.stringify({ n:(st.n||0)+1, last:todayStr(), off:!!st.off }));   // shown today: not again until tomorrow
  var close=function(toBoard, off){
    if(off){ var s2=gameIntroState_(); s2.off=true; lsSet(GAME_INTRO_KEY, JSON.stringify(s2)); }
    if(typeof gpConfetti==='function') try { gpConfetti(document.getElementById('gameIntroGo')); } catch(e){}
    if(root.parentNode) root.parentNode.removeChild(root);
    if(toBoard){ S.person=null; S.teamMode='game'; S.gameCampus=null; S.view='team'; render(); window.scrollTo(0,0); }
  };
  document.getElementById('gameIntroGo').onclick=function(){ gpTap(); close(false); };
  document.getElementById('gameIntroBoard').onclick=function(){ gpTap(); close(true); };
  document.getElementById('gameIntroScrim').onclick=function(){ close(false); };
  document.getElementById('gameIntroOff').onclick=function(){ gpTap(); close(false, true); showMsg(t('You can still see how points work on Team → This week.')); };
}

/* ---------- Secret Santa (Dec 2026, Uriah) ----------
   A big button on My Home (#ssHome, in December until Christmas, for the campuses the server names) with the days till
   Christmas. A tap opens the sheet (#ssRoot, drawn outside #main with no render): the names spin like a slot machine
   and land on the person the SERVER drew (secretSantaDraw — nobody themselves, nobody twice), confetti, and that
   person is locked in. Afterwards the button and the sheet show who it is. S.secretSanta is the boot's glance
   { on, year, max, by, total, drawn, mine:{id,name}|null, notYet? }. S.ssSpinMs sets the spin's length (tests). Not under a
   test browser unless 'gp-ss-test' is set. */
var _ss={ open:false, spinning:false, timer:0, won:false, err:'' };
/* Admin → a person: who had them (secretSantaWho), from the day the gifts are given (24 December) to the end of January */
var SSW_TX={
  q:{en:'🎅 Who had them for Secret Santa?', km:'🎅 តើអ្នកណាចាប់បានឈ្មោះគាត់?'},
  one:{en:'{who} had {name}.', km:'{who} ចាប់បានឈ្មោះ {name}។'},
  none:{en:'Nobody drew {name}.', km:'គ្មាននរណាចាប់បានឈ្មោះ {name} ទេ។'},
  old:{en:'Before the draw was started again, {who} had {name}.', km:'មុនពេលចាប់ឆ្នោតឡើងវិញ {who} ចាប់បានឈ្មោះ {name}។'},
  gone:{en:'someone no longer in the app', km:'អ្នកដែលលែងនៅក្នុងកម្មវិធី'},
  bad:{en:'Could not look it up. Try again.', km:'រកមើលមិនបានទេ។ សូមព្យាយាមម្តងទៀត។'}
};
function sswT_(k, o){ var x=SSW_TX[k], s=(LANG==='km' ? x.km : x.en); Object.keys(o||{}).forEach(function(n){ s=s.split('{'+n+'}').join(o[n]); }); return s; }
function sswShow_(){ var d=new Date(Date.now()+7*3600000).toISOString().slice(5,10); return d>='12-24' || d<='01-31'; }
function sswHtml_(x){
  if(!x || x.campus!=='siemreap' || !sswShow_()) return '';
  return '<div class="card" id="admSsWho"><button class="btn ghost" data-sswhohad="'+esc(x.id)+'">'+esc(sswT_('q'))+'</button><p class="sub" id="admSsWhoOut" role="status" style="margin:8px 0 0" hidden></p></div>';
}
document.addEventListener('click',function(e){
  var b=e.target && e.target.closest ? e.target.closest('[data-sswhohad]') : null; if(!b) return;
  var id=b.getAttribute('data-sswhohad'), x=(S.adminStaff||[]).filter(function(p){ return p.id===id; })[0], name=x ? x.name : '';
  b.disabled=true;
  run('secretSantaWho',[S.auth.user,S.auth.pin,id],function(d){
    b.disabled=false;
    var out=document.getElementById('admSsWhoOut'); if(!out || !document.contains(b)) return;
    var say=function(l){ return l.map(function(n){ return n || sswT_('gone'); }).join(', '); };
    out.hidden=false;
    out.textContent=!(d && d.ok) ? sswT_('bad') : (d.had.length ? sswT_('one',{who:say(d.had), name:name}) : sswT_('none',{name:name}))+(d.before.length ? ' '+sswT_('old',{who:say(d.before), name:name}) : '');
  });
});
function ssOn_(){
  if(navigator.webdriver && !lsGet('gp-ss-test')) return false;   // like Santa's flights: every other browser test sees My Home as it is the rest of the year
  return !!(gameOn_() && !S.demo && !S.teamApp && S.secretSanta && S.secretSanta.on);
}
function ssXmasDays_(){
  var d=new Date(Date.now()+7*3600*1000).toISOString().slice(0,10), y=Number(d.slice(0,4));
  return Math.round((Date.UTC(y,11,25)-Date.UTC(y, Number(d.slice(5,7))-1, Number(d.slice(8,10))))/86400000);
}
function ssXmasText_(){
  var n=ssXmasDays_();
  return n<=0 ? t('Merry Christmas!') : n===1 ? t('1 day till Christmas') : gpT('{n} days till Christmas',{n:n});
}
function ssByText_(){
  var G=S.secretSanta||{}, d=new Date(String(G.by||'').slice(0,10)+'T00:00:00');
  return isNaN(d) ? '' : d.toLocaleDateString(LANG==='km'?'km-KH':'en-GB', { weekday:'long', day:'numeric', month:'long' });
}
function ssHomeHtml_(){
  if(!ssOn_()) return '';
  var G=S.secretSanta;
  var line=G.soon ? gpT('Starts {date} · {n}',{date:ssStartText_(), n:ssLeftShort_()})
    : G.me===false ? t('Campus staff and YAP draw — tap to say who’s here for Christmas')
    : G.mine ? t('You’ve drawn your person — tap to see who')
    : G.redraw ? t('Your person won’t be here for Christmas — tap to draw again')
    : gpT('Tap to draw your person · a gift of ${n} at most',{n:G.max});
  return '<button type="button" class="ssHome'+(G.mine?' drawn':'')+'" id="ssHome">'
    +'<span class="ssHomeIco" aria-hidden="true">'+santaFaceSvg_()+'</span>'
    +'<span class="ssHomeTxt"><b>'+esc(t('Secret Santa'))+'</b>'
    +'<span>'+esc(line)+'</span>'
    +'<span class="ssHomeX">🎄 '+esc(ssXmasText_())+'</span></span>'
    +'<span class="ssHomeGo" aria-hidden="true">'+(G.soon?'⏳':G.mine?'🎁':'🎰')+'</span></button>';
}
function ssHomeRefresh_(){
  var el=document.getElementById('ssHome'); if(!el) return;
  var w=document.createElement('div'); w.innerHTML=ssHomeHtml_();
  if(w.firstChild){ el.parentNode.replaceChild(w.firstChild, el); ssBindHome_(); }
}
function ssBindHome_(){ var b=document.getElementById('ssHome'); if(b) b.onclick=ssOpen_; }
/* The pop-up (Dec 2026, Andrew: "a pop up for everyone that goes on the app to spin for Secret Santa"): on My Home, once a day on each
   phone, the sheet opens by itself for someone in the draw who hasn't drawn yet (or whose person won't be here). Not under a test
   browser unless 'gp-sspop-test' is set (the older tests open it with a tap). */
function ssPopMaybe_(){
  if(navigator.webdriver && !lsGet('gp-sspop-test')) return;
  if(!ssOn_() || _ss.open || S.view!=='week' || S.bootStale || S.offlineSince || S.awaiting || S.uview || !S.auth || !S.auth.user) return;
  var G=S.secretSanta; if(G.soon || G.me===false || (G.mine && !G.redraw)) return;
  var key=S.auth.user+'|'+todayStr(); if(lsGet('gp-ss-pop')===key) return;
  setTimeout(function(){
    if(_ss.open || S.view!=='week' || !document.getElementById('ssHome') || lsGet('gp-ss-pop')===key) return;
    lsSet('gp-ss-pop', key); ssOpen_();
  }, 900);
}
function ssPerson_(id, name){
  var p=(S.roster||[]).filter(function(r){ return r.id===id; })[0];
  return p || { id:id, name:name||'' };
}
function ssNames_(){
  var me=S.me||{}, pool=(S.secretSanta && S.secretSanta.pool) || null;
  var list=(S.roster||[]).filter(function(r){ return r && r.id!==me.id && r.campus===me.campus && r.name && (!pool || pool.indexOf(r.id)>-1); }).map(function(r){ return r.name; });
  for(var i=list.length-1;i>0;i--){ var j=Math.floor(Math.random()*(i+1)), x=list[i]; list[i]=list[j]; list[j]=x; }
  return list.length ? list : ['🎁','🎄','⭐'];
}
function ssHtml_(){
  var G=S.secretSanta||{}, h='<div class="ssPop" role="dialog" aria-modal="true" aria-label="'+esc(t('Secret Santa'))+'">'
    +'<button type="button" class="ssX" id="ssClose" aria-label="'+esc(t('Close'))+'">✕</button><div class="ssScroll">'
    +'<div class="ssSanta'+(_ss.spinning?' spin':'')+'" id="ssSanta" aria-hidden="true">'+santaFaceSvg_()+'</div>'
    +'<h2 class="ssTitle">'+esc(t('Secret Santa'))+'</h2>'
    +'<div class="ssXmas" id="ssXmas">🎄 '+esc(ssXmasText_())+'</div>';
  if(G.soon){
    h+='<div class="ssLead">'+esc(gpT('The draw opens {date}',{date:ssStartText_()}))+'</div>'
      +'<div class="ssCount" id="ssCount" aria-live="off">'+ssCountHtml_()+'</div>'
      +'<p class="ssLine">'+esc(t('Campus staff and YAP who are here for Christmas each draw one person to buy a small gift for. Come back then and spin!'))+'</p>'
      +'<ul class="ssRules"><li>🎁 '+esc(gpT('A gift of ${n} at most',{n:G.max}))+'</li><li>🤫 '+esc(t('Keep it a secret'))+'</li>'
      +(ssByText_() ? '<li>📅 '+esc(gpT('Draw by {date}',{date:ssByText_()}))+'</li>' : '')+'</ul>';
  } else if(G.me===false){
    h+='<p class="ssLine">'+esc(t('Campus staff and YAP draw one person each. Below, say who is here for Christmas.'))+'</p>';
  } else if(G.mine){
    var p=ssPerson_(G.mine.id, G.mine.name);
    h+='<div class="ssLead">'+esc(t('You are Secret Santa for'))+'</div>'
      +'<div class="ssWon'+(_ss.won?' pop':'')+'" id="ssWon">'+avatarHtml(p,'ssAv')+'<div class="ssWho" id="ssWho">'+esc(p.name||G.mine.name)+'</div></div>'
      +'<div class="ssLock" id="ssLock">🔒 '+esc(t('Locked in — this is your person.'))+'</div>'
      +'<p class="ssLine">'+esc(gpT('Buy them a gift of ${n} at most, and keep it a secret!',{n:G.max}))+'</p>'
      +'<button type="button" class="ssBtn" id="ssDone">'+esc(t('Done'))+'</button>';
  } else {
    h+=(G.redraw ? '<div class="ssErr" id="ssRedraw" role="status">🎄 '+esc(t('The person you drew won’t be here for Christmas — spin again for someone new.'))+'</div>' : '')
      +'<p class="ssLine">'+esc(t('Campus staff and YAP who are here for Christmas each draw one person to buy a small gift for. Spin to find out who you get!'))+'</p>'
      +'<div class="ssSlot'+(_ss.spinning?' spin':'')+'" id="ssSlot" aria-live="polite"><span class="ssName" id="ssName">🎁 ? 🎁</span></div>'
      +'<button type="button" class="ssBtn" id="ssSpin"'+(_ss.spinning?' disabled':'')+'>'+(_ss.spinning ? esc(t('Spinning…')) : '🎰 '+esc(t('Spin!')))+'</button>'
      +(_ss.err ? '<div class="ssErr" id="ssErr" role="alert">'+esc(_ss.err)+'</div>' : '')
      +'<ul class="ssRules"><li>🎁 '+esc(gpT('A gift of ${n} at most',{n:G.max}))+'</li><li>🤫 '+esc(t('Keep it a secret'))+'</li>'
      +(ssByText_() ? '<li>📅 '+esc(gpT('Draw by {date}',{date:ssByText_()}))+'</li>' : '')+'</ul>';
  }
  h+='<div class="ssTally" id="ssTally">'+esc(G.soon ? gpT('{m} people in the draw',{m:G.total||0}) : gpT('{n} of {m} have drawn',{n:G.drawn||0, m:G.total||0}))+'</div>';
  if(!G.soon && G.notYet && G.notYet.length){
    h+='<details class="ssNotYet" id="ssNotYet"><summary>'+esc(gpT('Not drawn yet ({n})',{n:G.notYet.length}))+'</summary><div>'
      +esc(G.notYet.map(function(id){ return ssPerson_(id).name; }).filter(Boolean).join(', '))+'</div></details>';
  }
  h+=ssPeopleHtml_(G);
  return h+'</div></div>';
}
/* the countdown to the draw opening (Phnom Penh midnight on the start day) */
function ssStartMs_(){ var G=S.secretSanta||{}; return G.start ? Date.parse(G.start+'T00:00:00+07:00') : 0; }
function ssStartText_(){
  var G=S.secretSanta||{}, d=new Date(String(G.start||'').slice(0,10)+'T00:00:00');
  return isNaN(d) ? '' : d.toLocaleDateString(LANG==='km'?'km-KH':'en-GB', { weekday:'long', day:'numeric', month:'long' });
}
function ssLeft_(){ return Math.max(0, ssStartMs_()-Date.now()); }
function ssLeftShort_(){
  var ms=ssLeft_(), d=Math.floor(ms/86400000), h=Math.floor(ms/3600000);
  return d>=2 ? gpT('{n} days to go',{n:d}) : d===1 ? t('1 day to go') : h>=1 ? gpT('{n} hours to go',{n:h}) : t('Almost time!');
}
function ssCountHtml_(){
  var ms=ssLeft_(), d=Math.floor(ms/86400000), h=Math.floor(ms/3600000)%24, m=Math.floor(ms/60000)%60, sec=Math.floor(ms/1000)%60;
  var box=function(n, l){ return '<span class="ssCBox"><b>'+(n<10?'0':'')+n+'</b><small>'+esc(l)+'</small></span>'; };
  return box(d, t('days'))+box(h, t('hours'))+box(m, t('minutes'))+box(sec, t('seconds'));
}
function ssTick_(){
  clearInterval(_ss.cd); if(!(S.secretSanta && S.secretSanta.soon)) return;
  _ss.cd=setInterval(function(){
    var el=document.getElementById('ssCount'); if(!el || !_ss.open){ clearInterval(_ss.cd); return; }
    if(ssLeft_()<=0){ clearInterval(_ss.cd); S.secretSanta.soon=false; ssDraw_(); ssHomeRefresh_(); return; }   // it's time: the spin button appears
    el.innerHTML=ssCountHtml_();
  }, 1000);
}
/* Campus Leadership and admins: who is here for Christmas — campus staff and YAP are in unless taken out; anyone else can be let in */
function ssPeopleHtml_(G){
  if(!G.people || !G.people.length) return '';
  var rows=G.people.map(function(x){ var p=ssPerson_(x.id); return { id:x.id, name:p.name||'', on:x.who==='type'||x.who==='in', who:x.who }; })
    .filter(function(x){ return x.name; }).sort(function(a,b){ return (b.on-a.on) || a.name.localeCompare(b.name); });
  var n=rows.filter(function(x){ return x.on; }).length;
  return '<details class="ssPeople" id="ssPeople"'+(_ss.peopleOpen?' open':'')+'><summary>🎄 '+esc(gpT('Who’s here for Christmas ({n})',{n:n}))+'</summary>'
    +'<p class="ssPeopleHint">'+esc(t('Campus staff and YAP are in. Untick anyone who won’t be here — whoever drew them draws again. Tick anyone else who should join.'))+'</p>'
    +rows.map(function(x){ return '<label class="ssPerson'+(x.on?' on':'')+'"><input type="checkbox" data-sswho="'+esc(x.id)+'"'+(x.on?' checked':'')+(_ss.busy?' disabled':'')+'><span>'+esc(x.name)+'</span>'
      +(x.who==='out' ? '<small>'+esc(t('away for Christmas'))+'</small>' : x.who==='in' ? '<small>'+esc(t('added'))+'</small>' : x.who==='no' ? '<small>'+esc(t('not campus staff or YAP'))+'</small>' : '')+'</label>'; }).join('')
    +'</details>';
}
function ssBindPeople_(){
  var d=document.getElementById('ssPeople'); if(d) d.addEventListener('toggle', function(){ _ss.peopleOpen=d.open; });
  document.querySelectorAll('[data-sswho]').forEach(function(cb){ cb.onchange=function(){
    if(_ss.busy) return; var id=cb.getAttribute('data-sswho'), on=cb.checked, name=ssPerson_(id).name||'';
    _ss.busy=true; _ss.peopleOpen=true; gpTap();
    run('secretSantaPeople',[S.auth.user,S.auth.pin,id,on],function(r){ _ss.busy=false;
      if(r && r.ok && r.secretSanta){ S.secretSanta=r.secretSanta; showMsg(on ? gpT('{name} is in',{name:name}) : gpT('{name} is out this Christmas',{name:name})); }
      else showMsg(t('Could not save — try again.'));
      ssDraw_(); ssHomeRefresh_(); },
      function(){ _ss.busy=false; showMsg(t('Could not save — try again.')); ssDraw_(); });
  }; });
}
function ssDraw_(){
  if(!_ss.open) return;
  var root=document.getElementById('ssRoot');
  if(!root){ root=document.createElement('div'); root.id='ssRoot'; document.body.appendChild(root);
    root.addEventListener('keydown', function(e){ if(e.key==='Escape') ssClose_(); }); }
  root.innerHTML=ssHtml_();
  var on=function(id, fn){ var el=document.getElementById(id); if(el) el.onclick=fn; };
  on('ssClose', ssClose_); on('ssDone', ssClose_); on('ssSpin', ssSpin_);
  ssBindPeople_(); ssTick_();
}
function ssOpen_(){
  if(!ssOn_()) return;
  _ss.open=true; _ss.won=false; _ss.err='';
  ssDraw_();
  var b=document.getElementById(S.secretSanta.mine ? 'ssDone' : 'ssSpin'); if(b) try { b.focus(); } catch(e){}
  ssFresh_();
}
/* the sheet asks for who has drawn afresh each time it opens (Dec 2026, Andrew: a leader's "not drawn yet" still named someone
   whose own phone showed the person they drew — the list was the one from whenever the app last loaded) */
function ssFresh_(){
  if(!S.auth || !S.auth.user || S.demo) return;
  run('secretSantaGlance',[S.auth.user,S.auth.pin],function(d){
    if(!d || !d.ok || !d.secretSanta || _ss.spinning) return;
    S.secretSanta=d.secretSanta;
    if(_ss.open) ssDraw_(); else ssHomeRefresh_();
  },function(){});
}
function ssClose_(){
  if(_ss.spinning) return;   // the draw is on its way: let it land
  _ss.open=false; _ss.won=false; clearTimeout(_ss.timer);
  var r=document.getElementById('ssRoot'); if(r) r.remove();
  ssHomeRefresh_();
}
function ssSpin_(){
  if(_ss.spinning || !S.auth || !S.auth.user) return;
  var calm=!!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var minMs=typeof S.ssSpinMs==='number' ? S.ssSpinMs : (calm ? 0 : 2600);
  var names=ssNames_(), i=0, start=Date.now(), got=null, failed='', slow=[110,140,180,230,300,380,480,620];
  _ss.spinning=true; _ss.err=''; gpTap(); ssDraw_();
  var show=function(text, last){
    var el=document.getElementById('ssName'); if(!el) return;
    el.textContent=text; el.classList.remove('tick'); void el.offsetWidth; el.classList.add(last?'land':'tick');
  };
  var land=function(){
    _ss.spinning=false; _ss.won=true;
    S.secretSanta=got.secretSanta || S.secretSanta;
    if(S.secretSanta && !S.secretSanta.mine && got.to) S.secretSanta.mine=got.to;
    ssDraw_(); gpTap(40);
    var who=(S.secretSanta.mine||{}).name||'';
    if(typeof gpConfetti==='function'){
      ['ssWon','ssSanta','ssLock','ssWon','ssDone'].forEach(function(id, k){ setTimeout(function(){ var el=document.getElementById(id); if(el) try { gpConfetti(el); } catch(e){} }, k*260); });
    }
    showMsg(gpT('You got {name}!',{name:who}));
  };
  var fail=function(){
    _ss.spinning=false; _ss.err=failed; ssDraw_();
  };
  var step=function(){
    if(!_ss.open){ _ss.spinning=false; return; }
    if(failed){ fail(); return; }
    if(got && Date.now()-start>=minMs){
      if(calm || minMs===0){ land(); return; }
      if(slow.length){ show(names[i++ % names.length]); _ss.timer=setTimeout(step, slow.shift()); return; }
      show((got.to||{}).name||'', true); _ss.timer=setTimeout(land, 700);   // the reel stops on the person
      return;
    }
    show(names[i++ % names.length]); _ss.timer=setTimeout(step, 75);
  };
  step();
  /* the reel keeps turning while the draw is asked for again (Dec 2026, Uriah: "it doesn't pick people's names sometimes"): when
     everyone spins at once the server can be busy, and a phone's signal can drop. Asking twice is safe — a draw already made
     answers the same person. */
  var tries=0, again=function(){ if(!_ss.open || tries>=SS_DRAW_TRIES){ failed=t('Could not draw — try again.'); return; } setTimeout(ask, 500+tries*500); };
  var ask=function(){
    tries++;
    run('secretSantaDraw',[S.auth.user,S.auth.pin],function(d){
      if(d && d.ok && d.to && d.to.name) got=d;
      else if(d && d.err==='closed') failed=t('Secret Santa isn’t open right now.');
      else if(d && d.err==='not_yet') failed=gpT('The draw opens {date}.',{date:ssStartText_()});
      else if(d && (d.err==='not_here' || d.err==='alone' || d.err==='auth' || d.err==='locked')) failed=t('Could not draw — try again.');
      else again();
    },again);
  };
  ask();
}
var SS_DRAW_TRIES=5;


/* ---------------- The Christmas look (Dec 2026, Uriah: "theme out the app with Christmas theme for the week … Santa hat on
   profile, snow falling") ----------------
   Only how the app looks, on this phone: snow drifting down, a Santa hat on my photo on My Home, pine and lights along the
   header. On by itself from XMAS_FROM to XMAS_TO each year (this phone's date); anyone can switch it off where light / dark
   is chosen (gp-xmas-off). Nothing is stored on the server. Not under a test browser unless gp-xmas-test is set, so every
   other test sees the app as it is the rest of the year. */
var XMAS_FROM='12-18', XMAS_TO='12-27', XMAS_FLAKES=26;
/* Three six-armed flakes, drawn once as one arm turned six times. Near ones are big, sharp and slow to turn; far ones small and soft. */
var XMAS_ARMS=['M0 0V-11M0-4.5l-3-3M0-4.5l3-3M0-8l-2-2M0-8l2-2', 'M0 0V-11M0-6l-3.6-2.2M0-6l3.6-2.2M-1.8-11h3.6', 'M0 0V-10.5M0-3.5l-2.4-2.4M0-3.5l2.4-2.4M0-7l-3.2-3M0-7l3.2-3'];
function xmasFlake_(k){
  var arm=XMAS_ARMS[k%XMAS_ARMS.length], g='';
  for(var a=0;a<6;a++) g+='<path transform="rotate('+(a*60)+')" d="'+arm+'"/>';
  return '<svg viewBox="-12 -12 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round">'+g+'<circle r="1.3" fill="currentColor" stroke="none"/></svg>';
}
var XM_TX={ look:{en:'🎄 Christmas look', km:'🎄 រូបរាងបុណ្យណូអែល'}, on:{en:'On', km:'បើក'}, off:{en:'Off', km:'បិទ'},
  hint:{en:'Snow, a Santa hat and lights until 27 December.', km:'ព្រិល មួកសាន់តា និងភ្លើង រហូតដល់ថ្ងៃទី ២៧ ធ្នូ។'},
  merry:{en:'Merry Christmas 🎄', km:'រីករាយបុណ្យណូអែល 🎄'} };
function xmasTx_(k){ var o=XM_TX[k]; return (typeof LANG!=='undefined' && LANG==='km' && o.km) ? o.km : o.en; }
function xmasSeason_(){
  if(navigator.webdriver && !lsGet('gp-xmas-test')) return false;
  var md=String(todayStr()).slice(5,10); return md>=XMAS_FROM && md<=XMAS_TO;
}
function xmasOn_(){ return xmasSeason_() && lsGet('gp-xmas-off')!=='1'; }
var XMAS_HAT='<svg class="xmasHatSvg" viewBox="0 0 64 52" aria-hidden="true">'+
  '<path d="M9 40C10 20 24 5 41 7c8 1 14 6 18 15l-8 3c-2-5-5-8-9-8 6 7 9 15 9 24z" fill="#d81f2c"/>'+
  '<path d="M41 7c8 1 14 6 18 15l-8 3c-2-5-5-8-9-8z" fill="#b5121f"/>'+
  '<rect x="4" y="36" width="52" height="13" rx="6.5" fill="#fff"/>'+
  '<circle cx="57" cy="25" r="6.5" fill="#fff"/></svg>';
function xmasHat_(html){ if(typeof bwOn_==='function' && bwOn_()) return '<span class="xmasHat bwHat">'+html+BW_BAND+'</span>'; if(nyOn_()) return '<span class="xmasHat nyHat">'+html+NY_HAT+'</span>'; return xmasOn_() ? '<span class="xmasHat">'+html+XMAS_HAT+'</span>' : html; }
/* On Christmas Eve and Christmas Day My Home says Merry Christmas instead of good morning. */
function xmasDay_(){ return xmasOn_() && ['12-24','12-25'].indexOf(String(todayStr()).slice(5,10))>=0; }
function xmasGreeting_(word){ if(nyDay_()) return nyTx_('happy'); return xmasDay_() ? xmasTx_('merry') : t(word); }
/* A holly sprig at each end of the string of lights: two leaves with a vein each and three berries. (The id stays
   xmasPine; hand-drawn pine needles didn't read at this size.) */
var XMAS_PINE='<svg viewBox="0 0 58 32" aria-hidden="true">'+
  '<defs><linearGradient id="xmHolly" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3f9a4a"/><stop offset="1" stop-color="#1d6b2c"/></linearGradient></defs>'+
  '<path d="M30 20 Q26 14 21 15 Q20 11 15 12 Q14 8 9 9 Q8 13 4 15 Q8 17 8 21 Q12 21 14 25 Q17 23 21 25 Q22 21 30 20Z" fill="url(#xmHolly)" stroke="#155a23" stroke-width=".8" stroke-linejoin="round"/>'+
  '<path d="M29 20 Q18 17 7 14" stroke="#a9d8a0" stroke-width=".8" fill="none" opacity=".8"/>'+
  '<path d="M30 20 Q34 13 39 13 Q40 9 45 9 Q47 5 52 5 Q52 10 56 12 Q52 15 52 19 Q48 18 45 22 Q42 20 38 22 Q37 18 30 20Z" fill="url(#xmHolly)" stroke="#155a23" stroke-width=".8" stroke-linejoin="round"/>'+
  '<path d="M31 20 Q42 14 54 9" stroke="#a9d8a0" stroke-width=".8" fill="none" opacity=".8"/>'+
  '<circle cx="27" cy="24" r="4" fill="#d0192b"/><circle cx="33" cy="25" r="4" fill="#c41226"/><circle cx="30" cy="19.5" r="4" fill="#e02236"/>'+
  '<circle cx="26" cy="22.6" r="1.1" fill="#fff" opacity=".85"/><circle cx="32" cy="23.6" r="1.1" fill="#fff" opacity=".85"/><circle cx="29" cy="18.1" r="1.1" fill="#fff" opacity=".85"/>'+
  '</svg>';
function xmasSwitchHtml_(){
  if(nySeason_()) return nySwitchHtml_();
  if(typeof bwSeason_==='function' && bwSeason_()) return bwSwitchHtml_();
  if(!xmasSeason_()) return '';
  var on=xmasOn_();
  return '<label class="f">'+esc(xmasTx_('look'))+'</label>'+
    '<div class="seg" data-xmasseg>'+
      '<button data-xmas-set="1" class="'+(on?'on':'')+'" aria-pressed="'+(on?'true':'false')+'">'+esc(xmasTx_('on'))+'</button>'+
      '<button data-xmas-set="0" class="'+(on?'':'on')+'" aria-pressed="'+(on?'false':'true')+'">'+esc(xmasTx_('off'))+'</button>'+
    '</div><div class="hint">'+esc(xmasTx_('hint'))+'</div>';
}
function xmasApply_(){
  nyApply_(); if(typeof bwApply_==='function') bwApply_();
  var on=xmasOn_(), b=document.body; if(!b) return;
  b.classList.toggle('xmas', on);
  var el=document.getElementById('xmasSnow'), li=document.getElementById('xmasLights'), hd=document.querySelector('header');
  var pine=document.getElementById('xmasPine');
  if(!on){ [el, li, pine].forEach(function(x){ if(x) x.parentNode.removeChild(x); }); return; }
  if(!li && hd){ li=document.createElement('div'); li.id='xmasLights'; li.setAttribute('aria-hidden','true'); li.innerHTML='<i class="r"></i><i class="y"></i><i class="g"></i><i class="b"></i>'; hd.appendChild(li); }
  if(!pine && hd){ pine=document.createElement('div'); pine.id='xmasPine'; pine.setAttribute('aria-hidden','true'); pine.innerHTML='<span class="l">'+XMAS_PINE+'</span><span class="r">'+XMAS_PINE+'</span>'; hd.appendChild(pine); }
  if(el) return;
  if(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  el=document.createElement('div'); el.id='xmasSnow'; el.setAttribute('aria-hidden','true');
  var h='';
  for(var i=0;i<XMAS_FLAKES;i++){
    var depth=[0,1,2,1,2][i%5];                      /* 0 near (one in five), 1 middle, 2 far */
    var left=(i*97+13)%100, size=[20,14,7][depth]+(i*7)%5, dur=[13,17,23][depth]+(i*5)%7, delay=-((i*37)%23),
        sway=((i%2)?1:-1)*(14+(i*11)%30), spin=((i%4<2)?1:-1)*(120+(i*53)%240),
        op=([0.82,0.7,0.5][depth]).toFixed(2);
    h+='<i class="d'+depth+'" style="left:'+left+'%;width:'+size+'px;height:'+size+'px;animation-duration:'+dur+'s;animation-delay:'+delay+'s;--sway:'+sway+'px;--spin:'+spin+'deg;opacity:'+op+'">'+
      (depth===2 ? '' : xmasFlake_(i))+'</i>';
  }
  el.innerHTML=h; b.insertBefore(el, b.firstChild);   /* first in the page and behind it: the cards and buttons drawn over it (#main is positioned in teams.css) */
  xmasGust_();
  if(xmasDay_()){ var yr=String(todayStr()).slice(0,4); if(lsGet('gp-xmas-day')!==yr){ lsSet('gp-xmas-day', yr); setTimeout(xmasShower_, 600); } }
}
/* Christmas Day (Dec 2026, Uriah: "a big merry Christmas pop up for today for anyone who logs in, with a reminder that Jesus loves them
   and we're so grateful for them being a part of our family YWAM GP — a splash screen at the beginning"): the whole screen, the first
   time each person opens the app on 25 December — staff, students, teams and the board; not a guest or a preview. It is under the
   launch splash, so it is what that fades into. Kept as seen (gp-xmas-card = year|who) when they close it. It isn't part of the
   Christmas look, so switching that off doesn't hide it. Not under a test browser unless gp-xmascard-test is set. */
var XC_TX={
  h:{en:'Merry Christmas', km:'រីករាយបុណ្យណូអែល'},
  love:{en:'Jesus loves you.', km:'ព្រះយេស៊ូវស្រឡាញ់អ្នក។'},
  fam:{en:'We are so grateful that you are part of our family, YWAM GP.', km:'យើងអរគុណយ៉ាងខ្លាំង ដែលអ្នកជាផ្នែកមួយនៃគ្រួសារ YWAM GP របស់យើង។'},
  ref:{en:'A Saviour has been born for you · Luke 2:11', km:'ព្រះអង្គសង្គ្រោះបានប្រសូតសម្រាប់អ្នក · លូកា ២:១១'},
  go:{en:'Merry Christmas! 🎄', km:'រីករាយបុណ្យណូអែល! 🎄'}
};
function xcT_(k){ var o=XC_TX[k]; return LANG==='km' ? o.km : o.en; }
function xmasCardKey_(){ return String(todayStr()).slice(0,4)+'|'+String((S.me && S.me.id) || ''); }
function xmasCardOn_(){
  if(navigator.webdriver && !lsGet('gp-xmascard-test')) return false;
  if(String(todayStr()).slice(5)!=='12-25') return false;
  return !!S.me && !(S.guest && !S.board) && !S.demo && !S.stuPreview && !S.tappPreview && lsGet('gp-xmas-card')!==xmasCardKey_();
}
var XC_ART='<svg viewBox="0 0 320 170" aria-hidden="true"><defs><radialGradient id="xcGlow"><stop offset="0" stop-color="lightyellow" stop-opacity=".95"/><stop offset=".35" stop-color="gold" stop-opacity=".35"/><stop offset="1" stop-color="gold" stop-opacity="0"/></radialGradient></defs>'+
  '<circle class="xcGlow" cx="160" cy="44" r="44" fill="url(#xcGlow)"/><path d="M160 48 L150 128 L170 128 Z" fill="lightyellow" opacity=".16"/>'+
  '<path class="xcStar" d="M160 8 L165 38 L190 44 L165 50 L160 92 L155 50 L130 44 L155 38 Z" fill="lightyellow"/>'+
  '<path d="M0 150 Q60 118 120 144 T240 142 T320 136 V170 H0 Z" fill="rgb(13,24,52)"/>'+
  '<path d="M104 128 L160 96 L216 128 L210 133 L160 105 L110 133 Z" fill="rgb(74,48,30)"/><path d="M116 130 V158 H122 V127 Z M198 127 V158 H204 V130 Z" fill="rgb(74,48,30)"/>'+
  '<ellipse cx="160" cy="146" rx="30" ry="16" fill="gold" opacity=".28"/>'+
  '<circle cx="138" cy="131" r="5" fill="rgb(232,196,160)"/><path d="M129 158 Q129 136 138 136 Q148 137 148 158 Z" fill="rgb(66,110,190)"/>'+
  '<circle cx="183" cy="127" r="5" fill="rgb(222,182,144)"/><path d="M174 158 Q174 132 183 132 Q193 133 193 158 Z" fill="rgb(150,84,48)"/>'+
  '<path d="M148 150 H172 L168 159 H152 Z" fill="rgb(120,78,42)"/><path d="M150 150 Q160 142 170 150 Z" fill="khaki"/><circle cx="155" cy="146.500" r="3" fill="rgb(240,208,176)"/><path d="M157 149.500 Q163 143 168 149.500 Z" fill="white"/>'+
  '<path d="M0 160 Q80 146 160 158 T320 154 V170 H0 Z" fill="rgb(20,36,74)"/></svg>';
function xmasCard_(){
  if(document.getElementById('xmasCard') || !xmasCardOn_()) return;
  var key=xmasCardKey_(), first=String((S.me && S.me.name)||'').trim().split(/\s+/)[0], h='', i, w=document.createElement('div'), prev=document.activeElement;
  for(i=0;i<34;i++) h+='<i style="left:'+((i*29+7)%100)+'%;width:'+(3+(i*5)%5)+'px;height:'+(3+(i*5)%5)+'px;animation-duration:'+(7+(i*3)%8)+'s;animation-delay:-'+((i*17)%13)+'s"></i>';
  w.id='xmasCard'; w.setAttribute('role','dialog'); w.setAttribute('aria-modal','true'); w.setAttribute('aria-labelledby','xmasCardH');
  w.innerHTML='<div class="xcSnow" aria-hidden="true">'+h+'</div><div class="xcIn">'+XC_ART+'<h1 id="xmasCardH">'+esc(xcT_('h'))+(first ? '<span>'+esc(first)+'</span>' : '')+'</h1>'+
    '<p class="xcLove">❤️ '+esc(xcT_('love'))+'</p><p class="xcFam">'+esc(xcT_('fam'))+'</p><p class="xcRef">'+esc(xcT_('ref'))+'</p>'+
    '<button type="button" id="xmasCardGo">'+esc(xcT_('go'))+'</button></div>';
  document.body.appendChild(w);
  var go=document.getElementById('xmasCardGo');
  var close=function(){
    lsSet('gp-xmas-card', key); document.removeEventListener('keydown', keys, true);
    if(typeof gpTap==='function') gpTap(); if(typeof gpConfetti==='function') gpConfetti(go);
    w.classList.add('gone'); setTimeout(function(){ if(w.parentNode) w.parentNode.removeChild(w); }, 450);
    try { if(prev && prev.focus) prev.focus({ preventScroll:true }); } catch(e){}
  };
  var keys=function(e){ if(e.key==='Escape'){ e.preventDefault(); close(); } else if(e.key==='Tab'){ e.preventDefault(); go.focus(); } };
  go.onclick=close; document.addEventListener('keydown', keys, true);
  try { go.focus({ preventScroll:true }); } catch(e){}
}
/* Now and then the wind blows all the snow sideways for a few seconds. */
var XMAS_GUST_MS=[45000, 75000], XMAS_GUST_LEN=3500;
function xmasGust_(){
  clearTimeout(window._xmasGustT);
  var wait=(S && S.xmasGustMs) || (XMAS_GUST_MS[0]+Math.random()*(XMAS_GUST_MS[1]-XMAS_GUST_MS[0]));
  window._xmasGustT=setTimeout(function(){
    var el=document.getElementById('xmasSnow'); if(!el) return;
    if(!document.hidden){ el.classList.add('gust'); setTimeout(function(){ el.classList.remove('gust'); }, XMAS_GUST_LEN); }
    xmasGust_();
  }, wait);
}
/* The first time the app opens on Christmas Eve or Day: a quick shower of flakes. */
function xmasShower_(){
  if(!document.body) return;
  var w=document.createElement('div'); w.id='xmasShower'; w.setAttribute('aria-hidden','true'); var h='';
  for(var i=0;i<40;i++){ var sz=10+(i*7)%14;
    h+='<i style="left:'+((i*37+5)%100)+'%;width:'+sz+'px;height:'+sz+'px;animation-delay:'+((i*53)%900)+'ms;--sway:'+(((i%2)?1:-1)*(10+(i*13)%40))+'px">'+xmasFlake_(i)+'</i>'; }
  w.innerHTML=h; document.body.appendChild(w);
  setTimeout(function(){ if(w.parentNode) w.parentNode.removeChild(w); }, 4600);
}
/* Tap a falling flake and it bursts into sparkles. The tap still goes through to whatever is under it. */
document.addEventListener('pointerdown', function(e){
  var sn=document.getElementById('xmasSnow'); if(!sn) return;
  var fl=sn.querySelectorAll('i.d0, i.d1'), x=e.clientX, y=e.clientY;
  var top=document.elementFromPoint ? document.elementFromPoint(x, y) : null;   /* a flake behind a card or button can't be caught */
  if(top && top!==document.body && top!==document.documentElement && top.id!=='main') return;
  for(var i=0;i<fl.length;i++){
    if(fl[i].classList.contains('caught')) continue;
    var r=fl[i].getBoundingClientRect(), pad=10;
    if(x>=r.left-pad && x<=r.right+pad && y>=r.top-pad && y<=r.bottom+pad){
      var cx=r.left+r.width/2, cy=r.top+r.height/2, f=fl[i], h='';
      for(var k=0;k<8;k++){ var a=k*Math.PI/4, d=22+(k%2)*10;
        h+='<b class="xmasSpark" style="left:'+cx+'px;top:'+cy+'px;--dx:'+(Math.cos(a)*d).toFixed(1)+'px;--dy:'+(Math.sin(a)*d).toFixed(1)+'px"></b>'; }
      var w=document.createElement('div'); w.className='xmasBurst'; w.innerHTML=h; sn.appendChild(w);
      f.classList.add('caught'); if(typeof gpTap==='function') gpTap();
      setTimeout(function(){ if(w.parentNode) w.parentNode.removeChild(w); }, 800);
      setTimeout(function(){ f.classList.remove('caught'); }, 2500);
      return;
    }
  }
}, true);
document.addEventListener('click', function(e){
  var b=e.target && e.target.closest ? e.target.closest('[data-xmas-set]') : null; if(!b) return;
  if(b.getAttribute('data-xmas-set')==='1') lsDel('gp-xmas-off'); else lsSet('gp-xmas-off','1');
  if(typeof gpTap==='function') gpTap();
  xmasApply_(); if(typeof render==='function') render();
});
/* ---------------- The New Year look (Dec 2026, Uriah: "take the Christmas theme off and make it a New Year's theme with like
   fireworks and a little 2027 thing somewhere") ----------------
   Takes over from Christmas on 28 December and goes by itself after 31 December, when the fasting look begins (102-fastgame.js, Jan 2027; it ran to 5 January before). A gold "2027"
   hangs under the header, a party hat sits on my photo, and fireworks go off quietly behind the page; the first open each day (and a
   tap on 2027) is a short show over it. Drawn on one canvas that only runs while something is in the air; none under reduced
   motion. Off is kept on the phone (gp-ny-off), in the same place as light / dark. Not under a test browser unless gp-ny-test is set. */
var NY_FROM='12-28', NY_TO='12-31', NY_EVERY_MS=[3500, 7000], NY_SHOW=9;
var NY_TX={ look:{en:'🎆 New Year look', km:'🎆 រូបរាងឆ្នាំថ្មី'},
  hint:{en:'Fireworks, a party hat and {y} until 31 December.', km:'កាំជ្រួច មួកជប់លៀង និងលេខ {y} រហូតដល់ថ្ងៃទី ៣១ ធ្នូ។'},
  happy:{en:'Happy New Year 🎆', km:'រីករាយឆ្នាំថ្មី 🎆'},
  tap:{en:'{y} — see the fireworks', km:'{y} — មើលកាំជ្រួច'},
  pop:{en:'Pop the firework', km:'បំផ្ទុះកាំជ្រួច'},
  won:{en:'You popped a lucky one! +{n} points', km:'អ្នកបំផ្ទុះត្រូវគ្រាប់សំណាង! +{n} ពិន្ទុ'},
  none:{en:'Boom! No points in that one — catch the next', km:'ប៊ុម! គ្រាប់នេះគ្មានពិន្ទុទេ — ចាប់គ្រាប់បន្ទាប់ទៀត'} };
function nyYear_(){ var d=String(todayStr()), y=Number(d.slice(0,4)); return d.slice(5,7)==='12' ? y+1 : y; }
function nyTx_(k){ var o=NY_TX[k]; return ((typeof LANG!=='undefined' && LANG==='km') ? o.km : o.en).replace('{y}', nyYear_()); }
function nySeason_(){
  if(navigator.webdriver && !lsGet('gp-ny-test')) return false;
  var md=String(todayStr()).slice(5,10); return md>=NY_FROM && md<=NY_TO;
}
function nyOn_(){ return nySeason_() && lsGet('gp-ny-off')!=='1'; }
/* New Year's Eve, New Year's Day and the day after: My Home says Happy New Year. */
function nyDay_(){ return nyOn_() && ['12-31','01-01','01-02'].indexOf(String(todayStr()).slice(5,10))>=0; }
function nyStill_(){ return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); }
var NY_HAT='<svg class="nyHatSvg" viewBox="0 0 48 56" aria-hidden="true">'+
  '<defs><clipPath id="nyCone"><path d="M24 9 L42 48 Q24 55 6 48 Z"/></clipPath></defs>'+
  '<path d="M24 9 L42 48 Q24 55 6 48 Z" fill="rgb(31,68,255)"/>'+
  '<g clip-path="url(#nyCone)"><path d="M4 34 L40 20 L43 27 L4 43 Z" fill="rgb(255,179,35)"/><path d="M8 52 L46 37 L48 44 L12 60 Z" fill="rgb(236,64,122)"/><circle cx="25" cy="18.500" r="1.800" fill="white"/><circle cx="17" cy="45" r="1.800" fill="white"/><circle cx="32" cy="34.500" r="1.800" fill="white"/></g>'+
  '<g fill="none" stroke-linecap="round" stroke-width="2.400"><path d="M24 9 L24 1" stroke="rgb(255,214,102)"/><path d="M24 9 L17 3" stroke="rgb(236,64,122)"/><path d="M24 9 L31 3" stroke="rgb(64,196,180)"/><path d="M24 9 L14.500 9" stroke="rgb(255,214,102)"/><path d="M24 9 L33.500 9" stroke="rgb(255,214,102)"/></g><circle cx="24" cy="9" r="3" fill="rgb(255,214,102)"/></svg>';
function nySwitchHtml_(){
  var on=nyOn_();
  return '<label class="f">'+esc(nyTx_('look'))+'</label>'+
    '<div class="seg" data-nyseg>'+
      '<button data-ny-set="1" class="'+(on?'on':'')+'" aria-pressed="'+(on?'true':'false')+'">'+esc(xmasTx_('on'))+'</button>'+
      '<button data-ny-set="0" class="'+(on?'':'on')+'" aria-pressed="'+(on?'false':'true')+'">'+esc(xmasTx_('off'))+'</button>'+
    '</div><div class="hint">'+esc(nyTx_('hint'))+'</div>';
}
function nyApply_(){
  var on=nyOn_(), b=document.body; if(!b) return;
  b.classList.toggle('ny', on);
  var tag=document.getElementById('nyYear'), sky=document.getElementById('nySky'), hd=document.querySelector('header');
  if(!on){ [tag, sky].forEach(function(x){ if(x) x.parentNode.removeChild(x); }); clearTimeout(_ny.t); clearTimeout(_ny.rt); _ny.t=_ny.rt=0; _ny.parts=[]; nyRocketGone_(); return; }
  if(!tag && hd){
    tag=document.createElement('button'); tag.type='button'; tag.id='nyYear';
    tag.innerHTML=String(nyYear_()).split('').map(function(c){ return '<i>'+c+'</i>'; }).join('');
    tag.onclick=function(){ if(typeof gpTap==='function') gpTap(); nyShow_(); };
    hd.appendChild(tag);
  }
  if(tag) tag.setAttribute('aria-label', nyTx_('tap'));
  if(nyStill_()) return;
  if(!sky){ sky=document.createElement('canvas'); sky.id='nySky'; sky.setAttribute('aria-hidden','true'); b.insertBefore(sky, b.firstChild); }
  if(!_ny.t) nyNext_();
  if(!_ny.rt) nyRocketNext_(true);
  /* The day's first look at the app itself (not the sign-in screen): a short show. */
  if(S.me && lsGet('gp-ny-day')!==todayStr()){ var sp=document.getElementById('splash');
    if(sp && !sp.classList.contains('gone')){ clearTimeout(_ny.wait); _ny.wait=setTimeout(nyApply_, 700); }
    else { lsSet('gp-ny-day', todayStr()); setTimeout(nyShow_, 700); } }
}
var _ny={ t:0, parts:[], raf:0, last:0, front:0 };
var NY_COL=[['255,190,40','255,226,130'],['236,64,122','255,150,190'],['60,110,255','150,185,255'],['40,180,150','140,235,205'],['160,90,240','210,170,255']];
function nyNext_(){
  clearTimeout(_ny.t);
  _ny.t=setTimeout(function(){
    if(!nyOn_()){ _ny.t=0; return; }
    if(!document.hidden && !_ny.front) nyFire_();
    nyNext_();
  }, (S && S.nyMs) || (NY_EVERY_MS[0]+Math.random()*(NY_EVERY_MS[1]-NY_EVERY_MS[0])));
}
/* One rocket: up from below, then it bursts somewhere in the upper half. */
function nyFire_(){
  var W=window.innerWidth, H=window.innerHeight, x=W*(.1+Math.random()*.8), y=H*(.12+Math.random()*.4);
  _ny.parts.push({ up:1, x:x+(Math.random()-.5)*40, y:H*.9, tx:x, ty:y, age:0, life:.75, c:Math.floor(Math.random()*NY_COL.length) });
  nyRun_();
}
function nyBurst_(p){
  var n=42, big=70+Math.random()*50, ring=Math.random()<.35, k, a, v;
  for(k=0;k<n;k++){ a=k/n*Math.PI*2+Math.random()*.1; v=big*(ring ? 1.9 : (.7+Math.random()*1.5));
    _ny.parts.push({ x:p.tx, y:p.ty, vx:Math.cos(a)*v, vy:Math.sin(a)*v, age:0, life:1.1+Math.random()*.7, c:p.c, w:k%3===0 }); }
}
/* The show: over the page (it takes no taps), nine rockets, then back behind it. */
function nyShow_(){
  var sky=document.getElementById('nySky'); if(!sky || !nyOn_()) return;
  _ny.front=NY_SHOW; sky.classList.add('front');
  for(var i=0;i<NY_SHOW;i++) setTimeout(function(){ _ny.front--; if(document.getElementById('nySky')) nyFire_(); }, 380*i+(i%2)*140);
}
/* A firework right here, over the page: a tap's own. */
function nyAt_(x, y, n){
  var sky=document.getElementById('nySky'); if(!sky) return;
  sky.classList.add('front');
  for(var i=0;i<(n||1);i++) nyBurst_({ tx:x+(i ? (Math.random()-.5)*110 : 0), ty:y+(i ? (Math.random()-.5)*90 : 0), c:Math.floor(Math.random()*NY_COL.length) });
  nyRun_();
}
/* Now and then a rocket climbs slowly over the page. Tapped, it blows up — and about half of them hold points (catchFirework: the
   server draws which, three a day). At most NY_ROCKETS a day on a phone, so it stays a treat. */
var NY_ROCKETS=10, NY_ROCKET_MS=[50000, 110000], NY_ROCKET_FIRST=[14000, 24000], NY_CLIMB_MS=7500;
var NY_ROCKET='<svg viewBox="0 0 40 92" aria-hidden="true"><path d="M20 2 L31 24 H9 Z" fill="rgb(236,64,122)"/><rect x="10" y="23" width="20" height="33" rx="2" fill="rgb(31,68,255)"/>'+
  '<path d="M10 33 L30 25 V33 L10 41 Z M10 49 L30 41 V49 L15 55.500 H10 Z" fill="rgb(255,196,64)"/><path d="M20 56 V84" stroke="rgb(150,104,60)" stroke-width="3" stroke-linecap="round"/>'+
  '<g class="nyFlame"><path d="M13 57 Q11 68 16.500 77 Q17 70 20 66 Q23 70 23.500 77 Q29 68 27 57 Z" fill="rgb(255,150,30)"/><path d="M16.500 57 Q16 64 20 70 Q24 64 23.500 57 Z" fill="rgb(255,236,150)"/></g></svg>';
function nyCount_(add){
  var c={}; try { c=JSON.parse(lsGet('gp-ny-rockets')||'{}')||{}; } catch(e){}
  if(c.d!==todayStr()) c={ d:todayStr(), n:0 };
  if(add){ c.n++; lsSet('gp-ny-rockets', JSON.stringify(c)); }
  return c.n;
}
function nyRocketNext_(first){
  clearTimeout(_ny.rt); _ny.rt=0;
  if(navigator.webdriver && !(S && S.nyRocketMs)) return;
  if(!nyOn_() || nyCount_()>=NY_ROCKETS) return;
  var r=first ? NY_ROCKET_FIRST : NY_ROCKET_MS;
  _ny.rt=setTimeout(function(){
    _ny.rt=0; var a=document.activeElement;
    if(!nyOn_()) return;
    if(document.hidden || !S.me || S.bellOpen || S.menuOpen || (a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName))) nyRocketNext_();
    else nyRocket_();
  }, (S && S.nyRocketMs) || (r[0]+Math.random()*(r[1]-r[0])));
}
function nyRocket_(){
  if(_ny.rocket) return;
  var b=document.createElement('button'); b.type='button'; b.id='nyRocket'; b.setAttribute('aria-label', nyTx_('pop')); b.innerHTML=NY_ROCKET;
  b.style.left=(8+Math.random()*70)+'%'; b.style.animationDuration=((S && S.nyClimbMs) || NY_CLIMB_MS)+'ms';
  b.onclick=function(e){ e.preventDefault(); e.stopPropagation(); nyPop_(b); };
  b.addEventListener('animationend', function(e){ if(e.target===b){ nyRocketGone_(); nyRocketNext_(); } });
  document.body.appendChild(b); _ny.rocket=b; nyCount_(true);
}
function nyRocketGone_(){ var b=_ny.rocket; _ny.rocket=null; if(b && b.parentNode) b.parentNode.removeChild(b); }
function nyPop_(b){
  if(_ny.rocket!==b) return;
  var r=b.getBoundingClientRect(), x=r.left+r.width/2, y=r.top+r.height*.3;
  nyRocketGone_(); gpTap(); nyAt_(x, y, 4);
  var F=S.game && S.game.ok && S.game.fire;
  if(!gameOn_() || !F || !(F.left>0) || !S.auth || !S.auth.user || S.bootStale || S.offlineSince){ nyRocketNext_(); return; }
  run('catchFirework',[S.auth.user,S.auth.pin],function(d){
    if(d && d.ok){
      if(d.game && d.game.ok) S.game=d.game; else F.left=d.left;
      if(d.pts){ gamePop_(d.pts, x, y); showMsg(nyTx_('won').replace('{n}', d.pts)); holRefresh_(); } else showMsg(nyTx_('none'));
    } else if(d && d.err==='cap') F.left=0;
    nyRocketNext_();
  },function(){ nyRocketNext_(); });
}
/* A tap on the empty page behind everything lights one there too (no points in those). */
document.addEventListener('click', function(e){
  var t0=e.target; if(!nyOn_() || !t0 || !(t0===document.body || t0===document.documentElement || t0.id==='main')) return;
  nyAt_(e.clientX, e.clientY, 1);
});
/* "+60 ⭐" floating up from where it was earned (or the middle of the screen). */
function gamePop_(n, x, y){
  var p=document.createElement('div'); p.className='holPop'; p.textContent='+'+n+' ⭐';
  p.style.left=Math.round(x===undefined ? window.innerWidth/2 : Math.max(40, Math.min(window.innerWidth-40, x)))+'px';
  p.style.top=Math.round(y===undefined ? window.innerHeight*.36 : Math.max(80, y))+'px';
  document.body.appendChild(p); setTimeout(function(){ if(p.parentNode) p.parentNode.removeChild(p); }, 1400);
  return p;
}
/* Finishing something (a task, a project, a rock, a 1-on-1 set or held) shows its points at once: the board is asked again a moment
   after the save, once for a run of ticks, and what it went up by floats up. Called from run() with every answer. */
function gameEarned_(fn, args, d){
  if(!d || d.ok===false || !S.game || !S.game.ok || !S.game.me || !gameOn_()) return;
  var x=args && args[2];
  var yes=fn==='saveGpTask' ? !!(x && x.done===true) : (fn==='saveProject' || fn==='saveRock') ? !!(x && x.status==='done')
    : fn==='saveOneOnOneNotes' ? !!args[5] : fn==='respondToOneOnOne' ? args[3]===true : (fn==='logOneOnOne' || fn==='setOneOnOneTime');
  if(!yes) return;
  clearTimeout(_gameEarnT);
  _gameEarnT=setTimeout(function(){
    if(!S.game || !S.game.me) return; var was=S.game.me.pts, c=S.game.campus;
    run('getGame',[S.auth.user,S.auth.pin,c],function(g){
      if(!g || !g.ok || !g.me || c!==g.campus) return;
      S.game=g; var up=g.me.pts-was; if(up>0){ var pop=gamePop_(up); if(up>=50 && typeof gpConfetti==='function') gpConfetti(pop); }
      holRefresh_();
    },function(){});
  }, (S && S.gameEarnMs) || 1200);
}
var _gameEarnT=0;
function nyRun_(){ if(!_ny.raf){ _ny.last=0; _ny.raf=requestAnimationFrame(nyStep_); } }
function nyStep_(now){
  _ny.raf=0;
  var sky=document.getElementById('nySky'); if(!sky){ _ny.parts=[]; return; }
  var W=window.innerWidth, H=window.innerHeight, dpr=Math.min(2, window.devicePixelRatio||1), g=sky.getContext('2d');
  if(sky.width!==Math.round(W*dpr) || sky.height!==Math.round(H*dpr)){ sky.width=Math.round(W*dpr); sky.height=Math.round(H*dpr); }
  var dt=Math.min(.05, _ny.last ? (now-_ny.last)/1000 : .016); _ny.last=now;
  var dark=isDarkNow_(), keep=[], i, p, q, o, drag=Math.pow(.18, dt);
  g.setTransform(dpr,0,0,dpr,0,0); g.clearRect(0,0,W,H); g.lineCap='round';
  var list=_ny.parts; _ny.parts=[];
  for(i=0;i<list.length;i++){
    p=list[i]; p.age+=dt; q=p.age/p.life;
    if(q>=1){ if(p.up) nyBurst_(p); continue; }
    var x0=p.x, y0=p.y;
    if(p.up){ var e=1-Math.pow(1-q,2.2), sy=H*.9; p.y=sy+(p.ty-sy)*e; p.x+=(p.tx-p.x)*Math.min(1,dt*4); o=.8; }
    else { p.vx*=drag; p.vy=p.vy*drag+46*dt; p.x+=p.vx*dt; p.y+=p.vy*dt; o=1-q*q; if(q>.55 && p.w) o*=.4+Math.random()*.6; }
    var c=NY_COL[p.c][dark ? 1 : 0], tl=p.up ? 16 : 4+9*(1-q), dx=p.x-x0, dy=p.y-y0, m=Math.sqrt(dx*dx+dy*dy)||1;
    g.strokeStyle='rgba('+c+','+o.toFixed(2)+')'; g.lineWidth=p.up ? 2.4 : 2.6*(1-q)+.8;
    g.beginPath(); g.moveTo(p.x-dx/m*tl, p.y-dy/m*tl); g.lineTo(p.x, p.y); g.stroke();
    if(!p.up && p.w){ g.fillStyle='rgba('+c+','+(o*.9).toFixed(2)+')'; g.beginPath(); g.arc(p.x, p.y, 2.1*(1-q)+.7, 0, 6.3); g.fill(); }
    keep.push(p);
  }
  _ny.parts=keep.concat(_ny.parts);
  if(_ny.parts.length) _ny.raf=requestAnimationFrame(nyStep_);
  else if(!_ny.front) sky.classList.remove('front');
}
function isDarkNow_(){
  var th=document.documentElement.getAttribute('data-theme');
  return th ? th==='dark' : !!(window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
}
document.addEventListener('click', function(e){
  var b=e.target && e.target.closest ? e.target.closest('[data-ny-set]') : null; if(!b) return;
  if(b.getAttribute('data-ny-set')==='1') lsDel('gp-ny-off'); else lsSet('gp-ny-off','1');
  if(typeof gpTap==='function') gpTap();
  xmasApply_(); if(typeof render==='function') render();
});
if(document.readyState==='loading') document.addEventListener('DOMContentLoaded', function(){ try{ xmasApply_(); }catch(e){} }); else { try{ xmasApply_(); }catch(e){} }
