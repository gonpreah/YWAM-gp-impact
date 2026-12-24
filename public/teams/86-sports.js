/* ==================== Sports: Dashboard, Players, Coaches & kit (Dec 2026) ====================
   Youth Education › Sports, both campuses. The coach stands on the field with a phone: pick the team, tap who came, done — and the ministry's
   numbers count themselves. Plain script, one global scope; server: api.js "Sports" (sprGet, sprSave; sports:<campus>).
   - **Dashboard** (`sprDashHtml_`, tab `sprdash`, the first): practices waiting for "Who came?" (today's and the last week's), games coming up,
     players who have gone quiet (none of their team's last three practices), the last practices and games, the year.
   - **Players** (`sprListHtml_`, tab `sprlist`): the teams, then a card a player with a search; a player's own page.
   - **Coaches & kit** (`sprKitHtml_`, tab `sprkit`): coaches and coaches in training; the balls and goals, what to fix, what to buy.
   - A form takes the page (`sprFormHtml_`: sess | plan | team | player | kit); what is typed is in S.spr.form, so a redraw loses nothing.
   These are children: the server sends names only to the ministry's own people, its director and admins; leadership sees counts.
   The look is Church Partnerships' (.cptPage). Words {en, km} in SPR_TX; the Khmer is a draft. One listener: data-spr="op|…".
   SPR_OLD: a test browser with gp-sports-old keeps the shared Today page, which is how its older tests still run. */
var SPR_D='Youth Education', SPR_M='Sports';
var SPR_OLD=(function(){ try { return !!navigator.webdriver && localStorage.getItem('gp-sports-old')==='1'; } catch(e){ return false; } })();
var SPR_SPORT_C=[['football','⚽'],['futsal','🥅'],['basketball','🏀'],['volleyball','🏐'],['running','🏃'],['other','🏅']], SPR_KIT_C=[['ok','✓'],['fix','🔧'],['lost','❓'],['buy','🛒']];
var SPR_TX={
  dash:{en:'Dashboard',km:'ផ្ទាំងគ្រប់គ្រង'}, list:{en:'Players',km:'កីឡាករ'}, kitT:{en:'Coaches & kit',km:'គ្រូ និងឧបករណ៍'}, back:{en:'Back',km:'ត្រឡប់'}, loading:{en:'Loading…',km:'កំពុងផ្ទុក…'}, failed:{en:'This didn’t load.',km:'មិនអាចផ្ទុកបានទេ។'}, retry:{en:'Try again',km:'ព្យាយាមម្តងទៀត'},
  heroStart:{en:'Start with your first team',km:'ចាប់ផ្តើមជាមួយក្រុមដំបូងរបស់អ្នក'}, heroStartSub:{en:'Its name and the days it practises. After that, taking who came is a few taps.',km:'ឈ្មោះក្រុម និងថ្ងៃហ្វឹកហាត់។ បន្ទាប់មក ការកត់អ្នកមកគ្រាន់តែចុចពីរបីដង។'},
  heroToday:{en:'{x} practises today',km:'{x} ហ្វឹកហាត់ថ្ងៃនេះ'}, heroTodayN:{en:'{n} teams practise today',km:'ក្រុម {n} ហ្វឹកហាត់ថ្ងៃនេះ'}, heroGame:{en:'Game day: {x}',km:'ថ្ងៃប្រកួត៖ {x}'}, heroNext:{en:'Next practice: {x}, {d}',km:'ហ្វឹកហាត់បន្ទាប់៖ {x} {d}'}, heroIdle:{en:'No practice days are set yet',km:'មិនទាន់កំណត់ថ្ងៃហ្វឹកហាត់ទេ'}, heroRead:{en:'The numbers from the ministry’s own page',km:'ចំនួនពីទំព័ររបស់ផ្នែក'},
  heroSub:{en:'{t} · {p} · {c}',km:'{t} · {p} · {c}'}, nT1:{en:'1 team',km:'១ ក្រុម'}, nT:{en:'{n} teams',km:'ក្រុម {n}'}, nP1:{en:'1 player',km:'កីឡាករ ១ នាក់'}, nP:{en:'{n} players',km:'កីឡាករ {n} នាក់'}, nC1:{en:'1 coach',km:'គ្រូ ១ នាក់'}, nC:{en:'{n} coaches',km:'គ្រូ {n} នាក់'},
  who:{en:'Who came?',km:'អ្នកណាមក?'}, whoSub:{en:'Tap each one who is here.',km:'ចុចលើម្នាក់ៗដែលមក។'}, addPractice:{en:'A practice',km:'ការហ្វឹកហាត់'}, addGame:{en:'A game',km:'ការប្រកួត'}, addTeam:{en:'Add a team',km:'បន្ថែមក្រុម'}, addPlayer:{en:'Add a player',km:'បន្ថែមកីឡាករ'},
  due:{en:'Who came?',km:'អ្នកណាមក?'}, dueSub:{en:'Practice days nobody has written down yet.',km:'ថ្ងៃហ្វឹកហាត់ដែលមិនទាន់មាននរណាកត់ត្រា។'}, noPr:{en:'No practice',km:'មិនបានហ្វឹកហាត់'}, skipped:{en:'Noted: no practice that day',km:'បានកត់ត្រា៖ ថ្ងៃនោះមិនមានហ្វឹកហាត់ទេ'}, dueNo:{en:'Every practice is written down. Thank you!',km:'បានកត់ត្រារាល់ការហ្វឹកហាត់ហើយ។ សូមអរគុណ!'},
  games:{en:'Games coming up',km:'ការប្រកួតខាងមុខ'}, gamesNo:{en:'No game is planned.',km:'មិនទាន់មានផែនការប្រកួតទេ។'}, planGame:{en:'Plan a game',km:'រៀបចំការប្រកួត'}, result:{en:'How did it go?',km:'លទ្ធផលយ៉ាងម៉េច?'}, vs:{en:'{a} against {b}',km:'{a} ទល់នឹង {b}'}, someTeam:{en:'another team',km:'ក្រុមមួយទៀត'},
  quiet:{en:'Gone quiet',km:'លែងឃើញមក'}, quietSub:{en:'They missed their team’s last three practices. A message or a visit says they matter.',km:'ពួកគេអវត្តមានបីដងចុងក្រោយ។ សារមួយ ឬការទៅលេង បង្ហាញថាពួកគេសំខាន់។'}, lastCame:{en:'Last came {x}',km:'មកចុងក្រោយ {x}'}, never:{en:'Hasn’t come yet',km:'មិនទាន់ដែលមក'}, reached:{en:'I checked on them',km:'ខ្ញុំបានសួរនាំហើយ'}, reachedOk:{en:'Thank you. We’ll ask again in two weeks if they’re still away.',km:'សូមអរគុណ។ យើងនឹងសួរម្តងទៀតក្នុងពីរសប្តាហ៍ បើពួកគេនៅតែមិនមក។'}, call:{en:'Call',km:'ហៅ'},
  recent:{en:'Last practices and games',km:'ការហ្វឹកហាត់ និងប្រកួតចុងក្រោយ'}, recentNo:{en:'Nothing written down yet.',km:'មិនទាន់មានកំណត់ត្រាទេ។'}, more:{en:'Show more',km:'បង្ហាញបន្ថែម'}, came:{en:'{n} came',km:'មក {n} នាក់'}, salvN:{en:'{n} said yes to Jesus',km:'{n} នាក់បានទទួលជឿព្រះយេស៊ូ'}, practice:{en:'Practice',km:'ហ្វឹកហាត់'}, game:{en:'Game',km:'ប្រកួត'}, won:{en:'Won',km:'ឈ្នះ'}, lost:{en:'Lost',km:'ចាញ់'}, draw:{en:'Draw',km:'ស្មើ'},
  year:{en:'{y} so far',km:'{y} រហូតមកដល់ពេលនេះ'}, y_practice:{en:'practices',km:'ហ្វឹកហាត់'}, y_game:{en:'games',km:'ប្រកួត'}, y_young:{en:'different players came',km:'កីឡាករផ្សេងៗបានមក'}, y_salv:{en:'said yes to Jesus',km:'បានទទួលជឿ'},
  a0:{en:'today',km:'ថ្ងៃនេះ'}, a1:{en:'yesterday',km:'ម្សិលមិញ'}, tmr:{en:'tomorrow',km:'ស្អែក'},
  teams:{en:'Teams',km:'ក្រុម'}, find:{en:'Find a player',km:'ស្វែងរកកីឡាករ'}, noFind:{en:'No player by that name.',km:'គ្មានកីឡាករឈ្មោះនេះទេ។'}, all:{en:'Everyone',km:'ទាំងអស់'}, noTeam:{en:'No team',km:'គ្មានក្រុម'}, resting:{en:'Not playing now',km:'មិនលេងឥឡូវនេះ'}, teamOff:{en:'Teams that stopped',km:'ក្រុមដែលឈប់'}, playersNo:{en:'No players yet. Add them here, or type new names when you take who came.',km:'មិនទាន់មានកីឡាករទេ។ បន្ថែមនៅទីនេះ ឬវាយឈ្មោះថ្មីពេលកត់អ្នកមក។'},
  n90:{en:'{n} times in three months',km:'{n} ដងក្នុងបីខែ'}, disc:{en:'Being discipled',km:'កំពុងបង្កើតជាសិស្ស'}, edit:{en:'Edit',km:'កែ'}, private:{en:'Only the Sports team, its director and admins can see players.',km:'មានតែក្រុមកីឡា នាយក និងអ្នកគ្រប់គ្រងប៉ុណ្ណោះដែលឃើញកីឡាករ។'},
  days:{en:'Practice days',km:'ថ្ងៃហ្វឹកហាត់'}, noDays:{en:'No set days',km:'គ្មានថ្ងៃកំណត់'},
  d1:{en:'Mon',km:'ចន្ទ'}, d2:{en:'Tue',km:'អង្គារ'}, d3:{en:'Wed',km:'ពុធ'}, d4:{en:'Thu',km:'ព្រហ'}, d5:{en:'Fri',km:'សុក្រ'}, d6:{en:'Sat',km:'សៅរ៍'}, d7:{en:'Sun',km:'អាទិត្យ'},
  s_football:{en:'Football',km:'បាល់ទាត់'}, s_futsal:{en:'Futsal',km:'បាល់ទាត់ក្នុងសាល'}, s_basketball:{en:'Basketball',km:'បាល់បោះ'}, s_volleyball:{en:'Volleyball',km:'បាល់ទះ'}, s_running:{en:'Running',km:'រត់ប្រណាំង'}, s_other:{en:'Another sport',km:'កីឡាផ្សេងទៀត'},
  f_name:{en:'Name',km:'ឈ្មោះ'}, f_teamName:{en:'Name of the team',km:'ឈ្មោះក្រុម'}, f_teamPh:{en:'For example Girls football',km:'ឧទាហរណ៍ បាល់ទាត់នារី'}, f_sport:{en:'Which sport?',km:'កីឡាអ្វី?'}, f_days:{en:'Which days do they practise?',km:'ហ្វឹកហាត់ថ្ងៃណាខ្លះ?'}, f_daysSub:{en:'On these days the Dashboard asks who came.',km:'នៅថ្ងៃទាំងនេះ ផ្ទាំងគ្រប់គ្រងនឹងសួរថាអ្នកណាមក។'}, f_time:{en:'Time',km:'ម៉ោង'}, f_place:{en:'Where?',km:'នៅឯណា?'}, f_coaches:{en:'Who coaches them?',km:'អ្នកណាបង្វឹក?'}, f_coachNo:{en:'Add coaches under Coaches & kit, then pick them here.',km:'បន្ថែមគ្រូនៅ “គ្រូ និងឧបករណ៍” រួចជ្រើសរើសនៅទីនេះ។'},
  f_team:{en:'Which team?',km:'ក្រុមណា?'}, f_when:{en:'When?',km:'ពេលណា?'}, f_date:{en:'Day',km:'ថ្ងៃ'}, f_everyone:{en:'Everyone came',km:'មកទាំងអស់'}, f_noone:{en:'Clear',km:'សម្អាត'}, f_new:{en:'Someone new',km:'អ្នកថ្មី'}, f_newPh:{en:'Type a name',km:'វាយឈ្មោះ'}, f_add:{en:'Add',km:'បន្ថែម'}, f_newSub:{en:'New names join this team.',km:'ឈ្មោះថ្មីនឹងចូលក្រុមនេះ។'}, f_guests:{en:'Others you didn’t name',km:'អ្នកផ្សេងដែលមិនបានដាក់ឈ្មោះ'}, f_salv:{en:'Said yes to Jesus',km:'បានទទួលជឿព្រះយេស៊ូ'}, f_note:{en:'Anything to remember?',km:'មានអ្វីគួរចងចាំទេ?'}, f_noPlayers:{en:'This team has no players yet. Type the first names below.',km:'ក្រុមនេះមិនទាន់មានកីឡាករទេ។ វាយឈ្មោះដំបូងខាងក្រោម។'},
  f_opp:{en:'Who do they play against?',km:'ប្រកួតជាមួយអ្នកណា?'}, f_us:{en:'Our score',km:'ពិន្ទុយើង'}, f_them:{en:'Their score',km:'ពិន្ទុគេ'}, f_teams:{en:'Teams',km:'ក្រុម'}, f_sexM:{en:'Boy',km:'ប្រុស'}, f_sexF:{en:'Girl',km:'ស្រី'}, f_phone:{en:'Phone (theirs or a parent’s)',km:'ទូរស័ព្ទ (របស់ពួកគេ ឬឪពុកម្តាយ)'}, f_discQ:{en:'Is someone discipling them?',km:'មាននរណាកំពុងបង្កើតពួកគេជាសិស្សទេ?'}, yes:{en:'Yes',km:'បាទ/ចាស'}, notYet:{en:'Not yet',km:'មិនទាន់'}, f_noteP:{en:'Good to know',km:'គួរដឹង'},
  noSig:{en:'No signal here',km:'គ្មានសេវាទូរស័ព្ទនៅទីនេះ'}, noSigSub:{en:'You can still write down who came. It is kept on this phone and sends by itself later.',km:'អ្នកនៅតែអាចកត់អ្នកដែលមក។ វារក្សាទុកក្នុងទូរស័ព្ទនេះ ហើយផ្ញើដោយខ្លួនឯងពេលក្រោយ។'}, noSigTab:{en:'This part needs a signal.',km:'ផ្នែកនេះត្រូវការសេវាអ៊ីនធឺណិត។'},
  wait:{en:'On this phone',km:'ក្នុងទូរស័ព្ទនេះ'}, waitSub:{en:'Sends by itself when there is a signal',km:'ផ្ញើដោយខ្លួនឯងពេលមានសេវា'}, waitBad:{en:'It could not be sent.',km:'មិនអាចផ្ញើបានទេ។'}, open:{en:'Open',km:'បើក'}, savedP:{en:'Saved on this phone. It sends by itself when there is a signal.',km:'បានរក្សាទុកក្នុងទូរស័ព្ទនេះ។ វាផ្ញើដោយខ្លួនឯងពេលមានសេវា។'},
  e_not_found:{en:'Someone took it off meanwhile. Open it to save it again.',km:'មាននរណាម្នាក់បានលុបវា។ បើកដើម្បីរក្សាទុកម្តងទៀត។'},
  save:{en:'Save',km:'រក្សាទុក'}, saveN:{en:'Save · {n} came',km:'រក្សាទុក · មក {n} នាក់'}, saved:{en:'Saved',km:'បានរក្សាទុក'}, notSaved:{en:'Not saved. Check the connection and try again.',km:'មិនបានរក្សាទុកទេ។ សូមពិនិត្យអ៊ីនធឺណិត ហើយព្យាយាមម្តងទៀត។'}, savedS:{en:'Saved. Well done, coach!',km:'បានរក្សាទុក។ ល្អណាស់ គ្រូ!'},
  stopTeam:{en:'This team has stopped',km:'ក្រុមនេះឈប់ហើយ'}, startTeam:{en:'It plays again',km:'ចាប់ផ្តើមលេងវិញ'}, stopPl:{en:'Not playing now',km:'មិនលេងឥឡូវនេះ'}, startPl:{en:'Playing again',km:'លេងវិញ'}, del:{en:'Delete',km:'លុប'}, delQ:{en:'Delete {x}?',km:'លុប {x} មែនទេ?'}, sureQ:{en:'We already have a player called {x}. Add another with the same name?',km:'មានកីឡាករឈ្មោះ {x} រួចហើយ។ បន្ថែមម្នាក់ទៀតដែលមានឈ្មោះដូចគ្នាទេ?'}, stopQ:{en:'{x} has stopped? Its practices stay written down, and games planned for it go.',km:'{x} ឈប់ហើយមែនទេ? កំណត់ត្រាហ្វឹកហាត់នៅដដែល តែការប្រកួតដែលបានគ្រោងនឹងត្រូវលុប។'},
  coaches:{en:'Coaches',km:'គ្រូបង្វឹក'}, train:{en:'Learning to coach',km:'កំពុងរៀនធ្វើជាគ្រូ'}, coachNo:{en:'Nobody yet.',km:'មិនទាន់មានទេ។'}, coachAdd:{en:'Add someone',km:'បន្ថែមនរណាម្នាក់'}, coachPick:{en:'Someone on staff',km:'បុគ្គលិក'}, coachName:{en:'or type a name',km:'ឬវាយឈ្មោះ'}, asCoach:{en:'Coach',km:'គ្រូ'}, asTrain:{en:'Learning',km:'កំពុងរៀន'}, ready:{en:'Ready to coach',km:'អាចបង្វឹកបានហើយ'}, stopC:{en:'Has stopped',km:'ឈប់ហើយ'}, stopCQ:{en:'{x} no longer coaches?',km:'{x} លែងបង្វឹកហើយមែនទេ?'},
  kit:{en:'Balls and equipment',km:'បាល់ និងឧបករណ៍'}, kitNo:{en:'Write down the balls, bibs and goals, so nothing goes missing.',km:'កត់បាល់ អាវក្រុម និងទីគោល ដើម្បីកុំឲ្យបាត់។'}, kitAdd:{en:'Add equipment',km:'បន្ថែមឧបករណ៍'}, kitN:{en:'How many?',km:'ប៉ុន្មាន?'}, kitSt:{en:'How is it?',km:'ស្ថានភាព?'}, kitPh:{en:'For example Footballs, size 5',km:'ឧទាហរណ៍ បាល់ទាត់ លេខ ៥'}, k_ok:{en:'Good',km:'ល្អ'}, k_fix:{en:'Needs fixing',km:'ត្រូវជួសជុល'}, k_lost:{en:'Missing',km:'បាត់'}, k_buy:{en:'To buy',km:'ត្រូវទិញ'}, kitWait:{en:'Equipment to sort out',km:'ឧបករណ៍ត្រូវដោះស្រាយ'},
  e_no_team:{en:'Choose a team first.',km:'សូមជ្រើសរើសក្រុមជាមុន។'}, e_no_name:{en:'Write a name first.',km:'សូមសរសេរឈ្មោះជាមុន។'}, e_exists:{en:'We already have that one.',km:'មានរួចហើយ។'}, e_bad_date:{en:'Check the day.',km:'សូមពិនិត្យថ្ងៃ។'}, e_in_use:{en:'Something is written down about this already, so it stays.',km:'មានកំណត់ត្រារួចហើយ ដូច្នេះវានៅដដែល។'}, e_too_many:{en:'The list is full.',km:'បញ្ជីពេញហើយ។'}, e_nobody:{en:'Tap who came, or say how many others.',km:'ចុចអ្នកដែលមក ឬប្រាប់ចំនួនអ្នកផ្សេង។'},
};
function spr_(k, v){ var x=SPR_TX[k]||{ en:k }, s=LANG==='km' && x.km ? x.km : x.en; Object.keys(v||{}).forEach(function(i){ s=s.split('{'+i+'}').join(v[i]); }); return s; }
function isSprMin_(sel){ return !SPR_OLD && !!sel && sel.dept===SPR_D && sel.min===SPR_M; }
function sprTabs_(){ var d=S.spr && S.spr.d, full=!d || d.can.write; return [['sprdash',spr_('dash')]].concat(full ? [['sprlist',spr_('list')],['sprkit',spr_('kitT')]] : [], [['numbers',t('Scorecard')]]); }
S.spr=null;
/* kept for one person on one campus: a shared phone never shows the last one's */
function sprSt_(){ var k=((S.auth && S.auth.user)||'')+'|'+((S.me && S.me.campus)||''); if(!S.spr || S.spr.key!==k) S.spr={ key:k, d:null, err:'', busy:false, one:'', form:null, q:'', team:'', cst:'coach', cname:'', cstaff:'' }; return S.spr; }
function sprLoad_(force){
  var T=sprSt_(); if(T.loading || (!force && (T.d || T.err))) return; T.loading=true;
  var kept=function(){ if(T.d) return true; var k=sprKept_(); if(k){ T.d=k; T.err=''; } return !!k; }, show=function(){ if(S.view==='ministry') render(); };
  run('sprGet',[S.auth.user, S.auth.pin],function(d){ T.loading=false; if(d && d.ok){ T.d=d; T.err=''; sprKeep_(d); } else if(!T.d || !T.d.kept) T.err=(d && d.err)||'load'; show(); }, function(){ T.loading=false; if(!kept()) T.err='load'; show(); });
  if(!T.d) setTimeout(function(){ if(T.loading && !T.d && S.spr===T && kept()) show(); }, 4000);   // a slow signal: the phone's copy meanwhile
}
/* No signal on the field (Dec 2026): the phone keeps the teams and who plays in them — names only, never a phone number, a note or
   discipleship — for this coach alone (gpKeepPut_: another sign-in or logging out drops it), so Who came? always opens. */
function sprKeepKey_(){ return 'spr:'+((S.me && S.me.campus)||''); }
function sprKeep_(d){ if(d && d.can && d.can.write) gpKeepPut_(sprKeepKey_(), { coaches:d.counts.coaches, teams:d.teams.filter(function(x){ return !x.off; }).map(function(x){ return { id:x.id, name:x.name, sport:x.sport, days:x.days, time:x.time }; }), players:d.players.filter(function(p){ return !p.off; }).map(function(p){ return { id:p.id, name:p.name, teams:p.teams }; }) }); }
function sprKept_(){
  var e=gpKeep_(sprKeepKey_(), 45*864e5), k=e && e.d, day=gpTodayBase_(); if(!k || !k.teams || !k.teams.length) return null;
  return { ok:true, kept:true, today:day, can:{ write:true }, year:{ y:day.slice(0,4) }, counts:{ teams:k.teams.length, players:k.players.length, coaches:k.coaches||0 }, coaches:[], kit:[], games:[], sess:[], quiet:[],
    teams:k.teams.map(function(x){ return Object.assign({ place:'', coaches:[], off:false }, x); }), players:k.players.map(function(p){ return Object.assign({ sex:'', phone:'', note:'', disc:false, off:false, last:'', n90:0, reach:'' }, p); }),
    due:k.teams.filter(function(x){ return (x.days||[]).indexOf(sprDow_(day))>-1; }).map(function(x){ return { team:x.id, date:day }; }) };
}
GP_ON_SIGNAL.push(function(){ if(S.spr && S.spr.d && S.spr.d.kept && S.view==='ministry') sprLoad_(true); });
/* who came, waiting on this phone (01-core.js's queue): one a practice, or a game */
function sprWait_(){ return gpQueueMine_('spr:'+((S.me && S.me.campus)||'')+'|'); }
function sprWaitKey_(x){ return 'spr:'+((S.me && S.me.campus)||'')+'|'+(x.kind==='practice' ? x.team+'|'+x.date : 'g|'+(x.id||x.rid)); }
function sprWaitFor_(kind, team, date, id){ return sprWait_().filter(function(i){ var x=i.args[3]; return id && x.id===id ? true : kind==='practice' && x.kind==='practice' && x.team===team && x.date===date; })[0]||null; }
function sprSent_(d){ var T=S.spr; if(T && d && d.ok && d.year){ T.d=d; T.err=''; sprKeep_(d); if(S.view==='ministry') render(); } }
function sprSave_(op, x, done, bad, lost){
  var T=sprSt_(); if(T.busy) return; if(lost && !gpOnline_()){ lost(); return; } T.busy=true;
  run('sprSave',[S.auth.user, S.auth.pin, op, x],function(d){ T.busy=false;
    if(d && d.ok){ T.d=d; sprKeep_(d); if(done) done(d); render(); return; }
    if(lost && (!d || d.err==='busy')){ lost(); return; }
    if(bad && bad(d||{})) return; var e=d && d.err; showMsg(SPR_TX['e_'+e] ? spr_('e_'+e) : spr_('notSaved')); }, function(){ T.busy=false; if(lost) lost(); else showMsg(spr_('notSaved')); });
}
function sprGate_(){
  var T=sprSt_(); sprLoad_(); if(T.d) return '';
  return '<div class="card">'+(T.err ? '<p class="sub" style="margin:0 0 8px">⚠️ '+esc(spr_('failed'))+'</p><button class="btn ghost" data-spr="retry">'+esc(spr_('retry'))+'</button>' : '<p class="sub" style="margin:0">'+esc(spr_('loading'))+'</p>')+'</div>';
}

/* ---------- working things out ---------- */
function sprBy_(k, id){ return ((sprSt_().d||{})[k]||[]).filter(function(r){ return r.id===id; })[0]||null; }
function sprTeam_(id){ var x=sprBy_('teams', id); return x ? x.name : ''; }
function sprIc_(k){ return (SPR_SPORT_C.filter(function(x){ return x[0]===k; })[0]||['','🏅'])[1]; }
function sprTeamIc_(id){ var x=sprBy_('teams', id); return sprIc_(x ? x.sport : ''); }
function sprLive_(){ return sprSt_().d.teams.filter(function(x){ return !x.off; }); }
function sprDay_(iso){ var d=sprSt_().d.today, n=Math.round((Date.parse(iso)-Date.parse(d))/864e5); if(n===0) return spr_('a0'); if(n===1) return spr_('tmr'); if(n===-1) return spr_('a1');
  try { return new Date(iso+'T00:00:00Z').toLocaleDateString(LANG==='km' ? 'km-KH' : 'en-GB', Object.assign({ day:'numeric', month:'short', timeZone:'UTC' }, Math.abs(n)<60 ? { weekday:'short' } : {}, iso.slice(0,4)!==d.slice(0,4) && Math.abs(n)>90 ? { year:'numeric' } : {})); } catch(e){ return iso; } }
function sprDow_(iso){ return ((new Date(iso+'T00:00:00Z').getUTCDay()+6)%7)+1; }
function sprN_(k, n){ return n===1 ? spr_(k+'1') : spr_(k,{n:opsN_(n)}); }
function sprMates_(team){ return sprSt_().d.players.filter(function(p){ return !p.off && p.teams.indexOf(team)>-1; }).sort(function(a,b){ return a.name.localeCompare(b.name); }); }
/* the next practice of any team, from tomorrow */
function sprNext_(){ var d=sprSt_().d, L=sprLive_(); for(var i=1;i<8;i++){ var day=addDaysISO_(d.today,i), hit=L.filter(function(x){ return x.days.indexOf(sprDow_(day))>-1; })[0]; if(hit) return { t:hit, d:day }; } return null; }
function sprSumTx_(){ var c=sprSt_().d.counts; return spr_('heroSub',{ t:sprN_('nT',c.teams), p:sprN_('nP',c.players), c:sprN_('nC',c.coaches) }); }
function sprGameTx_(s){ return spr_('vs',{ a:sprTeam_(s.team), b:s.opp || spr_('someTeam') }); }
function sprWhen_(iso, tm){ return cptCap_(sprDay_(iso))+(tm ? ', '+cptTime_(tm) : ''); }

/* ---------- Dashboard ---------- */
function sprDashHtml_(){
  var g=sprGate_(); if(g) return g; var T=sprSt_(), d=T.d, can=d.can.write; if(T.form && T.form.tab==='dash' && can) return sprFormHtml_();
  var h='<div class="mdPage tcPage cptPage" id="sprDash">', year='<section class="card" id="sprYear"><h3>📈 '+esc(spr_('year',{y:d.year.y}))+'</h3><div class="tcYear">'+['practice','game','young','salv'].map(function(k){ return '<span><b>'+opsN_(d.year[k])+'</b>'+esc(spr_('y_'+k))+'</span>'; }).join('')+'</div></section>';
  if(!can) return h+'<section class="hero mdHero tcHero cptHero" id="sprHero"><div class="mdHeroIn"><small>⚽ '+esc(t(SPR_M))+'</small><p class="tcHeroT">'+esc(sprSumTx_())+'</p><small>'+esc(spr_('heroRead'))+'</small></div></section>'+year+'</div>';
  var L=sprLive_(), wt=sprWait_(), dueW=d.due.filter(function(x){ return !sprWaitFor_('practice', x.team, x.date); }), now=dueW.filter(function(x){ return x.date===d.today; }), old=dueW.filter(function(x){ return x.date!==d.today; }), today=L.filter(function(x){ return x.days.indexOf(sprDow_(d.today))>-1; }), gm=d.games.filter(function(s){ return s.date===d.today; })[0], nx=sprNext_();
  var head=!L.length ? spr_('heroStart') : gm ? spr_('heroGame',{x:sprGameTx_(gm)}) : today.length===1 ? spr_('heroToday',{x:today[0].name}) : today.length ? spr_('heroTodayN',{n:today.length}) : nx ? spr_('heroNext',{x:nx.t.name, d:sprDay_(nx.d)}) : spr_('heroIdle');
  h+='<section class="hero mdHero tcHero cptHero" id="sprHero"><div class="mdHeroIn"><small>⚽ '+esc(t(SPR_M))+'</small><p class="tcHeroT">'+esc(head)+'</p><small>'+esc(L.length ? sprSumTx_() : spr_('heroStartSub'))+'</small><div class="cptGo">'+
    (L.length ? '<button class="btn cptBig" data-spr="who|'+(now.length===1 ? esc(now[0].team) : '')+'">✓ '+esc(spr_('who'))+'</button><button class="btn cptSecond" data-spr="game">🏆 '+esc(spr_('addGame'))+'</button>' : '<button class="btn cptBig" data-spr="team">＋ '+esc(spr_('addTeam'))+'</button>')+'</div></div></section>';
  if(d.kept) h+='<section class="card cptHow" id="sprNoSig"><h3>📶 '+esc(spr_('noSig'))+'</h3><p class="hint">'+esc(spr_('noSigSub'))+'</p><button class="linkbtn inline" data-spr="retry">'+esc(spr_('retry'))+' ›</button></section>';
  if(wt.length) h+='<section class="card" id="sprWait"><h3>📱 '+esc(spr_('wait'))+' · '+wt.length+'</h3>'+wt.map(function(i, n){ var x=i.args[3]; return '<div class="mdTipRow" data-sprwait="'+n+'"><span class="mdTipIc" aria-hidden="true">'+(i.bad ? '⚠️' : x.kind==='game' ? '🏆' : sprTeamIc_(x.team))+'</span><p>'+esc(x.kind==='game' ? sprGameTx_(x) : sprTeam_(x.team))+'<small>'+esc([sprWhen_(x.date), spr_('came',{n:opsN_(sprCount_(x))})].join(' · '))+'</small><small>'+esc(i.bad ? spr_('waitBad')+' '+(SPR_TX['e_'+i.bad] ? spr_('e_'+i.bad) : '') : spr_('waitSub'))+'</small></p><button class="btn small ghost" data-spr="wOpen|'+n+'">'+esc(spr_('open'))+'</button>'+(i.bad ? '<button class="linkbtn inline danger" data-spr="wDel|'+n+'">'+esc(spr_('del'))+'</button>' : '')+'</div>'; }).join('')+'</section>';
  if(d.kept || (!L.length && !d.sess.length)) return h+'</div>';
  var ask=now.length>1 ? now.concat(old) : old;
  h+='<section class="card'+(ask.length ? ' cptHow' : '')+'" id="sprDue"><h3>✏️ '+esc(spr_('due'))+(ask.length ? ' · '+ask.length : '')+'</h3>'+(ask.length ? '<p class="hint">'+esc(spr_('dueSub'))+'</p>'+ask.slice(0, T.allD ? 99 : 5).map(function(x){ return '<div class="mdTipRow" data-sprdue="'+esc(x.team+'|'+x.date)+'"><span class="mdTipIc" aria-hidden="true">'+sprTeamIc_(x.team)+'</span><p>'+esc(sprTeam_(x.team))+'<small>'+esc(sprWhen_(x.date))+'</small></p><div class="cptActs"><button class="btn small" data-spr="who|'+esc(x.team)+'|'+x.date+'">'+esc(spr_('who'))+'</button><button class="btn small ghost" data-spr="skip|'+esc(x.team)+'|'+x.date+'">'+esc(spr_('noPr'))+'</button></div></div>'; }).join('')+(ask.length>5 && !T.allD ? '<button class="linkbtn inline" data-spr="allD">'+esc(spr_('more'))+' ›</button>' : '') : '<p class="hint">✅ '+esc(spr_('dueNo'))+'</p>')+'</section>';
  h+='<section class="card" id="sprGames"><div class="mdHd"><h3>🏆 '+esc(spr_('games'))+'</h3><button class="linkbtn inline" data-spr="plan">＋ '+esc(spr_('planGame'))+'</button></div>'+(d.games.length ? d.games.map(function(s){ var past=s.date<=d.today; return '<div class="mdTipRow cptRow"><span class="mdTipIc" aria-hidden="true">'+sprTeamIc_(s.team)+'</span><div class="cptOpen"><b>'+esc(sprGameTx_(s))+'</b><small>'+esc([sprWhen_(s.date, s.time), s.place].filter(Boolean).join(' · '))+'</small></div>'+(past ? '<button class="btn small" data-spr="ed|'+esc(s.id)+'">'+esc(spr_('result'))+'</button>' : '<button class="btn small ghost" data-spr="planEd|'+esc(s.id)+'">'+esc(spr_('edit'))+'</button>')+'</div>'; }).join('') : '<p class="hint">'+esc(spr_('gamesNo'))+'</p>')+'</section>';
  var Q=d.quiet.map(function(id){ return sprBy_('players', id); }).filter(Boolean);
  if(Q.length) h+='<section class="card" id="sprQuiet"><h3>💛 '+esc(spr_('quiet'))+' · '+Q.length+'</h3><p class="hint">'+esc(spr_('quietSub'))+'</p>'+Q.slice(0, T.allQ ? 999 : 5).map(function(p){ return '<div class="mdTipRow cptNeed"><span class="mdTipIc" aria-hidden="true">👤</span><button class="cptOpen" data-spr="open|'+esc(p.id)+'"><b>'+esc(p.name)+'</b><small>'+esc([p.teams.map(sprTeam_).join(', '), p.last ? spr_('lastCame',{x:sprDay_(p.last)}) : spr_('never')].filter(Boolean).join(' · '))+'</small></button><div class="cptActs">'+cptPhone_(p.phone)+'<button class="btn small ghost" data-spr="reached|'+esc(p.id)+'">✓ '+esc(spr_('reached'))+'</button></div></div>'; }).join('')+(Q.length>5 && !T.allQ ? '<button class="linkbtn inline" data-spr="allQ">'+esc(spr_('more'))+' ›</button>' : '')+'</section>';
  var K=d.kit.filter(function(k){ return k.st!=='ok'; });
  if(K.length) h+='<section class="card" id="sprKitWait"><div class="mdHd"><h3>🔧 '+esc(spr_('kitWait'))+' · '+K.length+'</h3><button class="linkbtn inline" data-spr="tab|sprkit">'+esc(spr_('kitT'))+' ›</button></div><p class="hint">'+esc(K.slice(0,6).map(function(k){ return k.name+' ('+spr_('k_'+k.st)+')'; }).join(' · '))+'</p></section>';
  h+='<section class="card" id="sprRecent"><h3>📋 '+esc(spr_('recent'))+'</h3>'+(d.sess.length ? d.sess.slice(0, T.allS ? 60 : 5).map(function(s){ return sprSessHtml_(s, true); }).join('')+(d.sess.length>5 && !T.allS ? '<button class="linkbtn inline" data-spr="allS">'+esc(spr_('more'))+' ›</button>' : '') : '<p class="hint">'+esc(spr_('recentNo'))+'</p>')+'</section>';
  return h+year+'</div>';
}
function sprSessHtml_(s, ed){
  var n=s.came.length+s.guests, sc=s.kind==='game' && s.us!=null && s.them!=null ? spr_(s.us>s.them ? 'won' : s.us<s.them ? 'lost' : 'draw')+' '+s.us+'–'+s.them : '';
  return '<div class="mdTipRow cptRow" data-sprsess="'+esc(s.id)+'"><span class="mdTipIc" aria-hidden="true">'+(s.kind==='game' ? '🏆' : sprTeamIc_(s.team))+'</span><div class="cptOpen"><b>'+esc(s.kind==='game' ? sprGameTx_(s) : sprTeam_(s.team))+'</b><small>'+esc([sprWhen_(s.date), sc, spr_('came',{n:opsN_(n)}), s.salv ? spr_('salvN',{n:s.salv}) : ''].filter(Boolean).join(' · '))+'</small>'+(s.note ? '<small>'+esc(s.note)+'</small>' : '')+'</div>'+(ed ? '<button class="btn small ghost" data-spr="ed|'+esc(s.id)+'">'+esc(spr_('edit'))+'</button>' : '')+'</div>';
}

/* ---------- Players ---------- */
function sprDaysTx_(x){ return x.days.length ? x.days.map(function(n){ return spr_('d'+n); }).join(', ')+(x.time ? ' · '+cptTime_(x.time) : '') : spr_('noDays'); }
function sprHit_(p){ var T=sprSt_(), q=String(T.q||'').trim().toLowerCase(); return (!q || p.name.toLowerCase().indexOf(q)>-1) && (!T.team || (T.team==='_no' ? !p.teams.length : p.teams.indexOf(T.team)>-1)); }
function sprNoSig_(){ return '<div class="card" id="sprNoSig"><p style="margin:0 0 8px">📶 '+esc(spr_('noSigTab'))+'</p><button class="btn ghost" data-spr="retry">'+esc(spr_('retry'))+'</button></div>'; }
function sprListHtml_(){
  var g=sprGate_(); if(g) return g; var T=sprSt_(), d=T.d; if(!d.can.write) return ''; if(T.form && T.form.tab==='list') return sprFormHtml_(); if(d.kept) return sprNoSig_(); if(T.one && sprBy_('players', T.one)) return sprOneHtml_(sprBy_('players', T.one));
  var P=d.players.filter(function(p){ return !p.off; }).sort(function(a,b){ return a.name.localeCompare(b.name); }), R=d.players.filter(function(p){ return p.off; }), O=d.teams.filter(function(x){ return x.off; }), L=sprLive_();
  var h='<div class="mdPage tcPage cptPage" id="sprList"><section class="card" id="sprTeams"><div class="mdHd"><h3>⚽ '+esc(spr_('teams'))+'</h3><button class="linkbtn inline" data-spr="team">＋ '+esc(spr_('addTeam'))+'</button></div>'+
    L.map(function(x){ var c=x.coaches.map(function(id){ var y=sprBy_('coaches', id); return y ? y.name.split(' ')[0] : ''; }).filter(Boolean).join(', '); return '<div class="mdTipRow cptRow"><span class="mdTipIc" aria-hidden="true">'+sprIc_(x.sport)+'</span><div class="cptOpen"><b>'+esc(x.name)+'</b><small>'+esc([sprDaysTx_(x), x.place].filter(Boolean).join(' · '))+'</small><small>'+esc([sprN_('nP',sprMates_(x.id).length), c].filter(Boolean).join(' · '))+'</small></div><button class="btn small ghost" data-spr="team|'+esc(x.id)+'">'+esc(spr_('edit'))+'</button></div>'; }).join('')+
    (L.length ? '' : '<p class="hint">'+esc(spr_('heroStartSub'))+'</p>')+(O.length ? '<details><summary>'+esc(spr_('teamOff'))+' · '+O.length+'</summary>'+O.map(function(x){ return '<div class="mdTipRow"><span class="mdTipIc" aria-hidden="true">💤</span><p>'+esc(x.name)+'</p><button class="btn small ghost" data-spr="teamOn|'+esc(x.id)+'">'+esc(spr_('startTeam'))+'</button></div>'; }).join('')+'</details>' : '')+'</section>';
  h+='<button class="btn cptWide" data-spr="player">＋ '+esc(spr_('addPlayer'))+'</button>';
  if(P.length>5) h+='<input type="search" class="cptFind" data-sprq placeholder="🔎 '+esc(spr_('find'))+'" aria-label="'+esc(spr_('find'))+'" value="'+esc(T.q)+'">';
  if(L.length>1 && P.length>5){ var f=[['',spr_('all')]].concat(L.map(function(x){ return [x.id,x.name]; }), P.some(function(p){ return !p.teams.length; }) ? [['_no',spr_('noTeam')]] : []); h+='<div class="mdChips" role="group">'+f.map(function(x){ var o=T.team===x[0]; return '<button class="chip'+(o ? ' on' : '')+'" aria-pressed="'+o+'" data-spr="flt|'+esc(x[0])+'">'+esc(x[1])+'</button>'; }).join('')+'</div>'; }
  var card=function(p){ return '<button class="card cptCard" data-spr="open|'+esc(p.id)+'" data-sprname="'+esc(p.name.toLowerCase())+'"'+(sprHit_(p) ? '' : ' hidden')+'><span class="cptCardT"><b>'+esc(p.name)+'</b>'+(d.quiet.indexOf(p.id)>-1 ? '<span class="cptTag soon"><i aria-hidden="true">💛</i> '+esc(spr_('quiet'))+'</span>' : p.disc ? '<span class="cptTag ok"><i aria-hidden="true">🌱</i> '+esc(spr_('disc'))+'</span>' : '')+'</span><small>'+esc(p.teams.map(sprTeam_).filter(Boolean).join(', ') || spr_('noTeam'))+'</small><small>'+esc(p.last ? spr_('lastCame',{x:sprDay_(p.last)}) : spr_('never'))+'</small></button>'; };
  if(P.length) h+='<div class="cptCards">'+P.map(card).join('')+'</div><p class="hint" id="sprNoFind"'+(P.some(sprHit_) ? ' hidden' : '')+'>'+esc(spr_('noFind'))+'</p>'; else h+='<section class="card"><p class="hint">'+esc(spr_('playersNo'))+'</p></section>';
  if(R.length) h+='<details class="cptRest"><summary>💤 '+esc(spr_('resting'))+' · '+R.length+'</summary><div class="cptCards">'+R.map(card).join('').split(' hidden>').join('>')+'</div></details>';
  return h+'<p class="hint">🔒 '+esc(spr_('private'))+'</p></div>';
}
function sprOneHtml_(p){
  var d=sprSt_().d, line=function(ic, x){ return x ? '<p class="cptLine"><span aria-hidden="true">'+ic+'</span><span>'+x+'</span></p>' : ''; }, V=d.sess.filter(function(s){ return s.came.indexOf(p.id)>-1; });
  return '<div class="mdPage tcPage cptPage" id="sprOne"><button class="linkbtn inline cptBack" data-spr="list">← '+esc(spr_('list'))+'</button><section class="card"><div class="cptCardT"><h2>'+esc(p.name)+'</h2>'+(p.off ? '<span class="cptTag">💤 '+esc(spr_('resting'))+'</span>' : p.disc ? '<span class="cptTag ok">🌱 '+esc(spr_('disc'))+'</span>' : '')+'</div>'+
    line('⚽', esc(p.teams.map(sprTeam_).filter(Boolean).join(', ') || spr_('noTeam')))+line('📅', esc([p.last ? spr_('lastCame',{x:sprDay_(p.last)}) : spr_('never'), p.n90 ? spr_('n90',{n:p.n90}) : ''].filter(Boolean).join(' · ')))+line('📞', p.phone ? '<span>'+esc(p.phone)+'</span>'+cptPhone_(p.phone) : '')+line('💬', p.note ? '<span class="cptNote">'+esc(p.note)+'</span>' : '')+
    '<div class="cptActs cptMain"><button class="btn" data-spr="player|'+esc(p.id)+'">✎ '+esc(spr_('edit'))+'</button><button class="btn ghost" data-spr="plOff|'+esc(p.id)+'|'+(p.off ? '' : '1')+'">'+esc(spr_(p.off ? 'startPl' : 'stopPl'))+'</button></div></section>'+
    '<section class="card"><h3>📋 '+esc(spr_('recent'))+'</h3>'+(V.length ? V.slice(0,12).map(function(s){ return sprSessHtml_(s, false); }).join('') : '<p class="hint">'+esc(spr_('never'))+'</p>')+'</section></div>';
}

/* ---------- Coaches & kit ---------- */
function sprKitHtml_(){
  var g=sprGate_(); if(g) return g; var T=sprSt_(), d=T.d; if(!d.can.write) return ''; if(T.form && T.form.tab==='kit') return sprFormHtml_();
  var row=function(c){ return '<div class="mdTipRow" data-sprcoach="'+esc(c.id)+'"><span class="mdTipIc" aria-hidden="true">'+(c.st==='coach' ? '🧢' : '🌱')+'</span><p>'+esc(c.name)+'<small>'+esc(d.teams.filter(function(x){ return !x.off && x.coaches.indexOf(c.id)>-1; }).map(function(x){ return x.name; }).join(', '))+'</small></p><div class="cptActs">'+(c.st==='train' ? '<button class="btn small ghost" data-spr="cst|'+esc(c.id)+'|coach">✓ '+esc(spr_('ready'))+'</button>' : '')+'<button class="btn small ghost" data-spr="cst|'+esc(c.id)+'|">'+esc(spr_('stopC'))+'</button></div></div>'; };
  var C=d.coaches.filter(function(c){ return c.st==='coach'; }), R=d.coaches.filter(function(c){ return c.st==='train'; }), pk=ppickHtml_({ key:'sprc', chosen:T.cstaff ? [T.cstaff] : [], placeholder:spr_('coachPick'), people:(S.roster||[]).filter(function(p){ return p.campus===S.me.campus; }).sort(function(a,b){ return String(a.name).localeCompare(String(b.name)); }).map(function(p){ return { id:p.id, name:p.name, sub:t(p.ministry||p.dept||''), first:p.dept===SPR_D && p.ministry===SPR_M, group:'' }; }), onPick:function(id){ T.cstaff=id; T.cname=''; render(); }, onRemove:function(){ T.cstaff=''; render(); } });
  var h='<div class="mdPage tcPage cptPage cptForm" id="sprKit"><section class="card" id="sprCoaches"><h3>🧢 '+esc(spr_('coaches'))+' · '+C.length+'</h3>'+(C.length ? C.map(row).join('') : '<p class="hint">'+esc(spr_('coachNo'))+'</p>')+'<h3 class="sprH">🌱 '+esc(spr_('train'))+' · '+R.length+'</h3>'+(R.length ? R.map(row).join('') : '<p class="hint">'+esc(spr_('coachNo'))+'</p>')+
    '<div class="f">＋ '+esc(spr_('coachAdd'))+'</div>'+pk+(T.cstaff ? '' : '<input type="text" class="sprNm" id="sprCName" data-sprc maxlength="80" placeholder="'+esc(spr_('coachName'))+'" aria-label="'+esc(spr_('coachName'))+'" value="'+esc(T.cname)+'">')+
    '<div class="sprLine">'+sprChips_('cas',['coach','train'],function(k){ return T.cst===k; },function(k){ return spr_(k==='coach' ? 'asCoach' : 'asTrain'); })+'<button class="btn small" data-spr="coachAdd">'+esc(spr_('f_add'))+'</button></div></section>';
  var ord={ fix:0, lost:1, buy:2, ok:3 }, K=d.kit.slice().sort(function(a,b){ return ord[a.st]-ord[b.st] || a.name.localeCompare(b.name); });
  h+='<section class="card" id="sprKitL"><div class="mdHd"><h3>🎽 '+esc(spr_('kit'))+'</h3><button class="linkbtn inline" data-spr="kit">＋ '+esc(spr_('kitAdd'))+'</button></div>'+(K.length ? K.map(function(k){ return '<div class="mdTipRow cptRow"><div class="cptOpen"><b>'+esc(k.name)+' × '+opsN_(k.n)+'</b><small><span class="cptTag '+({ ok:'ok', fix:'soon', lost:'late', buy:'plan' }[k.st])+'">'+esc(spr_('k_'+k.st))+'</span> '+esc(k.note)+'</small></div><button class="btn small ghost" data-spr="kit|'+esc(k.id)+'">'+esc(spr_('edit'))+'</button></div>'; }).join('') : '<p class="hint">'+esc(spr_('kitNo'))+'</p>')+'</section>';
  return h+'</div>';
}

/* ---------- the forms ---------- */
function sprChips_(op, list, on, label){ return '<div class="mdChips" role="group">'+list.map(function(k){ var o=on(k); return '<button type="button" class="chip'+(o ? ' on' : '')+'" aria-pressed="'+o+'" data-spr="'+op+'|'+esc(k)+'">'+esc(label(k))+'</button>'; }).join('')+'</div>'; }
function sprCount_(F){ return F.came.length+F.fresh.length+(parseInt(F.guests,10)||0); }
function sprFormHtml_(){
  var T=sprSt_(), F=T.form, d=T.d, H=function(k){ return '<div class="f">'+esc(spr_(k))+'</div>'; };
  var inp=function(f, ty, ph, mx, extra){ return '<input type="'+ty+'" id="sprf_'+f+'" data-sprf="'+f+'" value="'+esc(F[f]==null ? '' : F[f])+'"'+(ph ? ' placeholder="'+esc(ph)+'"' : '')+(mx ? ' maxlength="'+mx+'"' : '')+(ty==='number' ? ' inputmode="numeric" min="0"' : '')+(extra||'')+'>'; };
  var fld=function(k, f, html){ return '<div><label class="f" for="sprf_'+f+'">'+esc(spr_(k))+'</label>'+html+'</div>'; }, area=function(k, f, mx){ return '<label class="f" for="sprf_'+f+'">'+esc(spr_(k))+'</label><textarea id="sprf_'+f+'" data-sprf="'+f+'" rows="3" maxlength="'+mx+'">'+esc(F[f]||'')+'</textarea>'; };
  var top=function(ti){ return '<div class="mdPage tcPage cptPage cptForm" id="sprForm" data-sprform="'+F.k+'"><button class="linkbtn inline cptBack" data-spr="formNo">← '+esc(spr_('back'))+'</button><h2>'+ti+'</h2>'; }, save=function(x){ return '<div class="cptSave"><button class="btn" data-spr="save"'+(F.k==='sess' ? ' id="sprSaveB"' : '')+'>'+esc(x||spr_('save'))+'</button></div>'; };
  var teamPick=function(){ var A=sprLive_(); return F.id ? '' : H('f_team')+sprChips_('ft', A.map(function(x){ return x.id; }), function(k){ return F.team===k; }, function(k){ return sprTeamIc_(k)+' '+sprTeam_(k); }); }, h;
  if(F.k==='sess'){
    var y=addDaysISO_(d.today,-1), M=sprMates_(F.team), here={}; M.forEach(function(p){ here[p.id]=1; }); F.came.forEach(function(id){ var p=sprBy_('players', id); if(p && !here[id]) M.push(p); });
    h=top((F.kind==='game' ? '🏆 '+esc(spr_('game')) : '✓ '+esc(spr_('who')))+(F.team ? '<small>'+esc(sprTeam_(F.team))+'</small>' : ''))+'<section class="card">'+teamPick()+H('f_when')+'<div class="mdChips cptWhen">'+[[d.today,'a0'],[y,'a1']].map(function(x){ return '<button type="button" class="chip'+(F.date===x[0] ? ' on' : '')+'" aria-pressed="'+(F.date===x[0])+'" data-spr="day|'+x[0]+'">'+esc(cptCap_(spr_(x[1])))+'</button>'; }).join('')+inp('date','date','',0,' max="'+d.today+'" aria-label="'+esc(spr_('f_date'))+'"')+'</div>'+
      (F.kind==='game' ? '<label class="f" for="sprf_opp">'+esc(spr_('f_opp'))+'</label>'+inp('opp','text','',80)+'<div class="cptTwo">'+fld('f_us','us',inp('us','number','',0,' max="999"'))+fld('f_them','them',inp('them','number','',0,' max="999"'))+'</div>' : '')+'</section>';
    h+='<section class="card" id="sprWho"><h3>'+esc(spr_('who'))+'</h3>'+(!F.team ? '<p class="hint">'+esc(spr_('e_no_team'))+'</p>' : M.length ? '<p class="hint">'+esc(spr_('whoSub'))+'</p><div class="sprGrid">'+M.map(function(p){ var o=F.came.indexOf(p.id)>-1; return '<button type="button" class="sprP'+(o ? ' on' : '')+'" aria-pressed="'+o+'" data-spr="came|'+esc(p.id)+'"><i aria-hidden="true">'+(o ? '✓' : '')+'</i><span>'+esc(p.name)+'</span></button>'; }).join('')+'</div><div class="cptActs cptBtns"><button type="button" class="btn small ghost" data-spr="every">'+esc(spr_('f_everyone'))+'</button><button type="button" class="btn small ghost" data-spr="none">'+esc(spr_('f_noone'))+'</button></div>' : '<p class="hint">'+esc(spr_('f_noPlayers'))+'</p>')+
      (F.team ? '<label class="f" for="sprf_nw">'+esc(spr_('f_new'))+'</label><div class="sprLine">'+inp('nw','text',spr_('f_newPh'),80,' autocomplete="off"')+'<button type="button" class="btn small" data-spr="fresh">'+esc(spr_('f_add'))+'</button></div>'+(F.fresh.length ? '<div class="mdChips sprFresh">'+F.fresh.map(function(n,i){ return '<button type="button" class="chip on" data-spr="freshNo|'+i+'" aria-label="'+esc(spr_('del'))+': '+esc(n)+'">'+esc(n)+' ✕</button>'; }).join('')+'</div>' : '')+'<p class="hint">'+esc(spr_('f_newSub'))+'</p>' : '')+'</section>';
    h+='<section class="card"><div class="cptTwo">'+fld('f_guests','guests',inp('guests','number','0',0,' max="500"'))+fld('f_salv','salv',inp('salv','number','0',0,' max="500"'))+'</div>'+area('f_note','note',800)+'</section>'+save(spr_('saveN',{n:sprCount_(F)}));
    return h+(F.id ? '<button class="linkbtn inline danger" data-spr="sessDel">'+esc(spr_('del'))+'</button>' : '')+'</div>';
  }
  if(F.k==='plan') return top('🏆 '+esc(spr_('planGame'))+(F.id ? '<small>'+esc(sprTeam_(F.team))+'</small>' : ''))+'<section class="card">'+teamPick()+'<label class="f" for="sprf_opp">'+esc(spr_('f_opp'))+'</label>'+inp('opp','text','',80)+'<div class="cptTwo">'+fld('f_date','date',inp('date','date','',0,' min="'+d.today+'"'))+fld('f_time','time',inp('time','time'))+'</div><label class="f" for="sprf_place">'+esc(spr_('f_place'))+'</label>'+inp('place','text','',120)+'</section>'+save()+(F.id ? '<button class="linkbtn inline danger" data-spr="sessDel">'+esc(spr_('del'))+'</button>' : '')+'</div>';
  if(F.k==='team') return top(F.id ? '✎ '+esc(sprTeam_(F.id)) : '⚽ '+esc(spr_('addTeam')))+'<section class="card"><label class="f" for="sprf_name">'+esc(spr_('f_teamName'))+'</label>'+inp('name','text',spr_('f_teamPh'),60)+H('f_sport')+sprChips_('sport', SPR_SPORT_C.map(function(x){ return x[0]; }), function(k){ return F.sport===k; }, function(k){ return sprIc_(k)+' '+spr_('s_'+k); })+H('f_days')+sprChips_('dow',[1,2,3,4,5,6,7],function(k){ return F.days.indexOf(k)>-1; },function(k){ return spr_('d'+k); })+'<p class="hint">'+esc(spr_('f_daysSub'))+'</p><div class="cptTwo">'+fld('f_time','time',inp('time','time'))+fld('f_place','place',inp('place','text','',120))+'</div>'+
    H('f_coaches')+(d.coaches.some(function(c){ return c.st; }) ? sprChips_('tc', d.coaches.filter(function(c){ return c.st; }).map(function(c){ return c.id; }), function(k){ return F.coaches.indexOf(k)>-1; }, function(k){ return sprBy_('coaches', k).name; }) : '<p class="hint">'+esc(spr_('f_coachNo'))+'</p>')+'</section>'+save()+
    (F.id ? '<button class="linkbtn inline" data-spr="teamStop">💤 '+esc(spr_('stopTeam'))+'</button>' : '')+'</div>';
  if(F.k==='player') return top(F.id ? '✎ '+esc(F.was) : '👤 '+esc(spr_('addPlayer')))+'<section class="card"><label class="f" for="sprf_name">'+esc(spr_('f_name'))+'</label>'+inp('name','text','',80,' autocomplete="off"')+'<div class="sprSex">'+sprChips_('sex',['m','f'],function(k){ return F.sex===k; },function(k){ return spr_(k==='m' ? 'f_sexM' : 'f_sexF'); })+'</div>'+(sprLive_().length ? H('f_teams')+sprChips_('pt', sprLive_().map(function(x){ return x.id; }), function(k){ return F.teams.indexOf(k)>-1; }, function(k){ return sprTeamIc_(k)+' '+sprTeam_(k); }) : '')+H('f_discQ')+sprChips_('disc',['1','0'],function(k){ return (k==='1')===!!F.disc; },function(k){ return spr_(k==='1' ? 'yes' : 'notYet'); })+'</section><section class="card"><label class="f" for="sprf_phone">'+esc(spr_('f_phone'))+'</label>'+inp('phone','text','',60,' inputmode="tel" autocomplete="off"')+area('f_noteP','note',500)+'<p class="hint">🔒 '+esc(spr_('private'))+'</p></section>'+(F.ask ? '<section class="card" id="sprSame"><p>'+esc(spr_('sureQ',{x:F.name}))+'</p><button class="btn" data-spr="sure">'+esc(spr_('yes'))+'</button></section>' : save())+
    (F.id && !(sprBy_('players',F.id)||{}).last ? '<button class="linkbtn inline danger" data-spr="plDel">'+esc(spr_('del'))+'</button>' : '')+'</div>';
  return top(F.id ? '✎ '+esc(F.was) : '🎽 '+esc(spr_('kitAdd')))+'<section class="card"><label class="f" for="sprf_name">'+esc(spr_('f_name'))+'</label>'+inp('name','text',spr_('kitPh'),60)+'<label class="f" for="sprf_n">'+esc(spr_('kitN'))+'</label>'+inp('n','number','1',0,' max="9999"')+H('kitSt')+sprChips_('kst', SPR_KIT_C.map(function(x){ return x[0]; }), function(k){ return F.st===k; }, function(k){ return SPR_KIT_C.filter(function(x){ return x[0]===k; })[0][1]+' '+spr_('k_'+k); })+area('f_note','note',200)+'</section>'+save()+(F.id ? '<button class="linkbtn inline danger" data-spr="kitDel">'+esc(spr_('del'))+'</button>' : '')+'</div>';
}
function sprForm_(F){ var T=sprSt_(); F.tab=document.querySelector('#sprList,#sprOne') ? 'list' : document.querySelector('#sprKit') ? 'kit' : 'dash'; T.form=F; T.y=window.scrollY; render(); window.scrollTo(0,0); }   // a form belongs to the tab it was opened on
/* a practice already written down for that team and day is opened, never started again empty (saving would lose who came) */
function sprHad_(team, date){ return sprSt_().d.sess.filter(function(s){ return s.kind==='practice' && s.team===team && s.date===date; })[0]||null; }
function sprWas_(s){ return { came:s ? s.came.slice() : [], guests:(s && s.guests)||0, salv:(s && s.salv)||0, note:(s && s.note)||'' }; }   // as it was when opened: the server joins two people's changes by it
function sprAdopt_(F){
  if(F.k!=='sess' || F.kind!=='practice') return;
  var w=sprWaitFor_('practice', F.team, F.date);   // one waiting on this phone for that day: joined, not a second one
  if(w && F.qk!==w.key){ var x=w.args[3]; if(!F.id){ F.id=w.bad==='not_found' ? '' : x.id; F.was=x.was; } F.qk=w.key; ['came','fresh'].forEach(function(k){ x[k].forEach(function(v){ if(F[k].indexOf(v)<0) F[k].push(v); }); }); ['guests','salv','note'].forEach(function(k){ if(F[k]==='') F[k]=x[k]; }); }
  var s=!F.id ? sprHad_(F.team, F.date) : null; if(!s) return;
  F.was=sprWas_(s); F.id=s.id; s.came.forEach(function(id){ if(F.came.indexOf(id)<0) F.came.push(id); }); if(F.guests==='') F.guests=s.guests||''; if(F.salv==='') F.salv=s.salv||''; if(!F.note) F.note=s.note;
}
function sprSessForm_(kind, team, date, s){ var L=sprLive_(); if(!team && L.length===1) team=L[0].id; if(!s && kind==='practice') s=sprHad_(team, date||sprSt_().d.today);
  var w=sprWaitFor_(s ? s.kind : kind, s ? s.team : team, s ? s.date : date||sprSt_().d.today, s && s.id); if(w){ sprWaitForm_(w); return; }
  sprForm_({ k:'sess', id:s ? s.id : '', kind:s ? s.kind : kind, team:s ? s.team : team||'', date:s ? s.date : date||sprSt_().d.today, came:s ? s.came.slice() : [], fresh:[], nw:'', was:sprWas_(s), guests:s && s.guests ? s.guests : '', salv:s && s.salv ? s.salv : '', note:s ? s.note : '', opp:s ? s.opp : '', us:s && s.us!=null ? s.us : '', them:s && s.them!=null ? s.them : '', rid:cptRid_() }); }
/* one waiting on this phone, opened again as it was typed */
function sprWaitForm_(w){ var x=JSON.parse(JSON.stringify(w.args[3])); sprForm_(Object.assign({ us:'', them:'', opp:'', note:'' }, x, { k:'sess', nw:'', qk:w.key, id:w.bad==='not_found' ? '' : x.id })); }
function sprFresh_(F){ var n=String(F.nw||'').replace(/\s+/g,' ').trim(); F.nw=''; if(!n) return false;   // a name we have is ticked, not made twice
  var p=sprSt_().d.players.filter(function(x){ return x.name.toLowerCase()===n.toLowerCase(); })[0]; if(p && !p.off && p.teams.indexOf(F.team)>-1){ if(F.came.indexOf(p.id)<0) F.came.push(p.id); } else if(!F.fresh.some(function(x){ return x.toLowerCase()===n.toLowerCase(); })) F.fresh.push(n); return true; }
function sprFormSave_(sure){
  var T=sprSt_(), F=T.form; if(!F) return; var out=function(msg){ T.form=null; showMsg(spr_(msg)); setTimeout(function(){ window.scrollTo(0,0); }, 30); }, fail=function(e){ showMsg(spr_('e_'+e)); };
  if((F.k==='sess' || F.k==='plan') && !F.team) return fail('no_team');
  if((F.k==='sess' || F.k==='plan') && !F.date) return fail('bad_date');
  if(F.k==='sess'){ sprFresh_(F); sprAdopt_(F); if(!sprCount_(F)){ render(); return fail('nobody'); }
    var X={ id:F.id, kind:F.kind, team:F.team, date:F.date, came:F.came, fresh:F.fresh, guests:F.guests, salv:F.salv, note:F.note, opp:F.opp, us:F.us, them:F.them, rid:F.rid, was:F.was||sprWas_(null) }, qk=F.qk;
    sprSave_('sess', X, function(){ out('savedS'); if(qk) gpQueueRemove_(qk); if(typeof gpConfetti==='function') gpConfetti(); }, null, function(){   // no signal: on this phone, sent by itself later
      var key=sprWaitKey_(X), kept=gpQueuePut_(key, 'sprSave', [S.auth.user, S.auth.pin, 'sess', X], true); if(!kept){ showMsg(spr_('notSaved')); return; }
      if(qk && qk!==key) gpQueueRemove_(qk); out('savedP'); render(); }); return; }
  if(F.k==='plan'){ sprSave_('plan',{ id:F.id, team:F.team, date:F.date, time:F.time, place:F.place, opp:F.opp, rid:F.rid },function(){ out('saved'); }); return; }
  if(!String(F.name||'').trim()) return fail('no_name');
  if(F.k==='team') sprSave_('team',{ id:F.id, name:F.name, sport:F.sport, days:F.days, time:F.time, place:F.place, coaches:F.coaches },function(){ out('saved'); });
  else if(F.k==='player') sprSave_('player',{ id:F.id, name:F.name, sex:F.sex, teams:F.teams, phone:F.phone, note:F.note, disc:F.disc, sure:!!sure },function(d){ T.one=F.id ? d.saved : ''; out('saved'); },function(r){ if(r.err!=='exists' || F.id) return false; F.ask=true; render(); return true; });
  else sprSave_('kit',{ id:F.id, name:F.name, n:F.n, st:F.st, note:F.note },function(){ out('saved'); });
}

/* ---------- taps and typing ---------- */
document.addEventListener('input', function(e){
  var el=e.target; if(!el || !el.getAttribute || !S.spr) return; var T=S.spr, f=el.getAttribute('data-sprf');
  if(f && T.form){ T.form[f]=el.value; if(f==='name' && T.form.ask){ T.form.ask=false; var sm=document.getElementById('sprSame'); if(sm) sm.outerHTML='<div class="cptSave"><button class="btn" data-spr="save">'+esc(spr_('save'))+'</button></div>'; }
    if(f==='guests'){ var b=document.getElementById('sprSaveB'); if(b) b.textContent=spr_('saveN',{n:sprCount_(T.form)}); }
    if(f==='date') document.querySelectorAll('#sprForm .cptWhen .chip').forEach(function(c){ var on=c.getAttribute('data-spr')==='day|'+el.value; c.classList.toggle('on', on); c.setAttribute('aria-pressed', on); }); }   // no redraw: it would shut the phone's date wheel
  else if(el.hasAttribute('data-sprc')) T.cname=el.value;
  else if(el.hasAttribute('data-sprq')){ T.q=el.value; var any=false; document.querySelectorAll('#sprList > .cptCards .cptCard').forEach(function(c){ var p=sprBy_('players', c.getAttribute('data-spr').split('|')[1]), hit=!!p && sprHit_(p); c.hidden=!hit; any=any||hit; }); var n=document.getElementById('sprNoFind'); if(n) n.hidden=any; }
});
document.addEventListener('keydown', function(e){ if(e.key==='Enter' && e.target && e.target.id==='sprf_nw' && S.spr && S.spr.form){ e.preventDefault(); if(sprFresh_(S.spr.form)){ render(); var i=document.getElementById('sprf_nw'); if(i) i.focus(); } } });
document.addEventListener('click', function(e){
  var tb=e.target && e.target.closest ? e.target.closest('.mmTabs [data-mmtab="sprlist"]') : null; if(tb && S.spr && S.spr.one && !S.spr.form){ S.spr.one=''; render(); return; }   // the tab itself always shows the whole list
  var b=e.target && e.target.closest ? e.target.closest('[data-spr]') : null; if(!b || !S.me) return;
  var a=b.getAttribute('data-spr').split('|'), op=a[0], T=sprSt_(), d=T.d, F=T.form, v; gpTap();
  if(op==='retry'){ T.err=''; gpQueueFlush(); sprLoad_(true); render(); return; } if(!d) return;
  if(op==='wOpen' || op==='wDel'){ v=sprWait_()[Number(a[1])]; if(!v) return; if(op==='wOpen') sprWaitForm_(v); else if(gpAsk_(spr_('delQ',{x:sprTeam_(v.args[3].team)+', '+sprDay_(v.args[3].date)}))) gpQueueRemove_(v.key); return; }
  var tog=function(l, k){ var i=l.indexOf(k); if(i>-1) l.splice(i,1); else l.push(k); }, ok=function(){ showMsg(spr_('saved')); };
  if(op==='tab'){ S.mmTab=a[1]; T.form=null; T.one=''; render(); window.scrollTo(0,0); }
  else if(op==='open'){ S.mmTab='sprlist'; T.one=a[1]; T.form=null; render(); window.scrollTo(0,0); }
  else if(op==='list'){ T.one=''; render(); window.scrollTo(0,0); }
  else if(op==='flt'){ T.team=a[1]; render(); }
  else if(op==='allD' || op==='allQ' || op==='allS'){ T[op]=true; render(); }
  else if(op==='who') sprSessForm_('practice', a[1], a[2]);
  else if(op==='game') sprSessForm_('game', '', '');
  else if(op==='ed'){ v=sprBy_('sess', a[1])||sprBy_('games', a[1]); if(v) sprSessForm_('', '', '', v); }
  else if(op==='plan' || op==='planEd'){ v=a[1] ? sprBy_('games', a[1]) : null; var one=sprLive_(); sprForm_({ k:'plan', id:v ? v.id : '', team:v ? v.team : one.length===1 ? one[0].id : '', date:v ? v.date : '', time:v ? v.time : '', place:v ? v.place : '', opp:v ? v.opp : '', rid:cptRid_() }); }
  else if(op==='skip') sprSave_('skip',{ team:a[1], date:a[2] },function(){ showMsg(spr_('skipped')); });
  else if(op==='reached') sprSave_('reached',{ id:a[1] },function(){ showMsg(spr_('reachedOk')); });
  else if(op==='team'){ v=a[1] ? sprBy_('teams', a[1]) : null; sprForm_({ k:'team', id:v ? v.id : '', name:v ? v.name : '', sport:v ? v.sport : 'football', days:v ? v.days.slice() : [], time:v ? v.time : '', place:v ? v.place : '', coaches:v ? v.coaches.slice() : [] }); }
  else if(op==='teamOn') sprSave_('teamOff',{ id:a[1], on:false }, ok);
  else if(op==='player'){ v=a[1] ? sprBy_('players', a[1]) : null; var L1=sprLive_(); sprForm_({ k:'player', id:v ? v.id : '', was:v ? v.name : '', name:v ? v.name : '', sex:v ? v.sex : '', teams:v ? v.teams.slice() : T.team && T.team!=='_no' ? [T.team] : L1.length===1 ? [L1[0].id] : [], phone:v ? v.phone : '', note:v ? v.note : '', disc:v ? v.disc : false }); }
  else if(op==='plOff') sprSave_('playerOff',{ id:a[1], on:a[2]==='1' }, ok);
  else if(op==='cas'){ T.cst=a[1]; render(); }
  else if(op==='coachAdd'){ if(!T.cstaff && !T.cname.trim()){ showMsg(spr_('e_no_name')); return; } sprSave_('coach',{ staff:T.cstaff, name:T.cname, st:T.cst },function(){ T.cstaff=''; T.cname=''; ok(); }); }
  else if(op==='cst'){ v=sprBy_('coaches', a[1]); if(!v || (!a[2] && !gpAsk_(spr_('stopCQ',{x:v.name})))) return; sprSave_('coachSt',{ id:a[1], st:a[2] }, ok); }
  else if(op==='kit'){ v=a[1] ? sprBy_('kit', a[1]) : null; sprForm_({ k:'kit', id:v ? v.id : '', was:v ? v.name : '', name:v ? v.name : '', n:v ? v.n : '', st:v ? v.st : 'ok', note:v ? v.note : '' }); }
  else if(!F) return;
  else if(op==='formNo'){ T.form=null; render(); window.scrollTo(0, T.y||0); }
  else if(op==='save') sprFormSave_();
  else if(op==='sure') sprFormSave_(true);
  else if(op==='ft'){ if(F.team!==a[1]){ F.team=a[1]; F.came=[]; sprAdopt_(F); } render(); }
  else if(op==='day'){ F.date=a[1]; sprAdopt_(F); render(); }
  else if(op==='came'){ tog(F.came, a[1]); render(); }
  else if(op==='every'){ sprMates_(F.team).forEach(function(p){ if(F.came.indexOf(p.id)<0) F.came.push(p.id); }); render(); }
  else if(op==='none'){ F.came=[]; render(); }
  else if(op==='fresh'){ if(sprFresh_(F)) render(); var nw=document.getElementById('sprf_nw'); if(nw) nw.focus(); }
  else if(op==='freshNo'){ F.fresh.splice(Number(a[1]),1); render(); }
  else if(op==='sport' || op==='sex'){ F[op]=op==='sex' && F.sex===a[1] ? '' : a[1]; render(); }
  else if(op==='dow'){ tog(F.days, Number(a[1])); render(); }
  else if(op==='tc'){ tog(F.coaches, a[1]); render(); }
  else if(op==='pt'){ tog(F.teams, a[1]); render(); }
  else if(op==='disc'){ F.disc=a[1]==='1'; render(); }
  else if(op==='kst'){ F.st=a[1]; render(); }
  else if(op==='sessDel' || op==='plDel' || op==='kitDel'){ var nm=op==='sessDel' ? sprTeam_(F.team)+', '+sprDay_(F.date) : F.was; if(!gpAsk_(spr_('delQ',{x:nm}))) return; sprSave_(op==='plDel' ? 'playerDel' : op,{ id:F.id },function(){ T.form=null; T.one=''; ok(); }); }
  else if(op==='teamStop'){ if(!gpAsk_(spr_('stopQ',{x:sprTeam_(F.id)}))) return; sprSave_('teamOff',{ id:F.id, on:true },function(){ T.form=null; ok(); }); }
});
