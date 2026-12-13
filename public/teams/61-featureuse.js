/* ==================== Admin → App use → What people use (Dec 2026, Uriah) ====================
   "Can you tell us what our most popular features are in the app?" One campus at a time (adminFeatureUse): each part of the
   app with how many of the campus's staff used it in the last 7 or 30 days and how many times, most used first. Worked out
   on the server from what is already saved; counts only. The page's words are inline {en, km} (`FU_TX`, Khmer drafts). */
var FU_TX = {
  title:{en:'What people use',km:'អ្វីដែលមនុស្សប្រើ'},
  who:{en:'Who uses it',km:'អ្នកណាប្រើ'},
  blurb:{en:'Which parts of the app people use the most',km:'ផ្នែកណានៃកម្មវិធីដែលមនុស្សប្រើច្រើនជាងគេ'},
  d7:{en:'Last 7 days',km:'៧ ថ្ងៃចុងក្រោយ'},
  d30:{en:'Last 30 days',km:'៣០ ថ្ងៃចុងក្រោយ'},
  people:{en:'{n} of {t} staff',km:'បុគ្គលិក {n} នាក់ ក្នុងចំណោម {t}'},
  times:{en:'{n} times',km:'{n} ដង'},
  checkins:{en:'{n} check-ins',km:'ការឆែកចូល {n} ដង'},
  anon:{en:'No names: the check-in is anonymous',km:'គ្មានឈ្មោះ៖ ការឆែកចូលគឺអនាមិក'},
  none:{en:'Nobody yet',km:'មិនទាន់មាននរណាម្នាក់'},
  note:{en:'Counted from what people saved. Learn Khmer and reading in the Library are kept on each phone, so they aren’t counted here. Days the app was opened are kept from {date}.',
        km:'រាប់ពីអ្វីដែលមនុស្សបានរក្សាទុក។ រៀនភាសាខ្មែរ និងការអានក្នុងបណ្ណាល័យ ត្រូវបានរក្សាទុកនៅលើទូរស័ព្ទនីមួយៗ ដូច្នេះមិនបានរាប់នៅទីនេះទេ។ ថ្ងៃដែលបានបើកកម្មវិធី ត្រូវបានរក្សាទុកចាប់ពី {date}។'},
  csv:{en:'Download (CSV)',km:'ទាញយក (CSV)'},
  f_open:{en:'Opened the app',km:'បានបើកកម្មវិធី'},
  f_habits:{en:'Habit tracker',km:'កម្មវិធីតាមដានទម្លាប់'},
  f_goals:{en:'Weekly goals',km:'គោលដៅប្រចាំសប្តាហ៍'},
  f_checkin:{en:'Weekly health check-in',km:'ការឆែកចូលសុខភាពប្រចាំសប្តាហ៍'},
  f_tasks:{en:'GP Tasks',km:'កិច្ចការ GP'},
  f_numbers:{en:'Ministry numbers',km:'លេខកិច្ចការបម្រើ'},
  f_rocks:{en:'Rocks',km:'ថ្មធំ'},
  f_oneonone:{en:'1-on-1s held',km:'ការជួបមួយទល់មួយ'},
  f_books:{en:'Books finished',km:'សៀវភៅអានចប់'},
  f_libnotes:{en:'Library highlights and notes',km:'ការគូសចំណាំ និងកំណត់ចំណាំក្នុងបណ្ណាល័យ'},
  f_bible:{en:'Bible reading plans',km:'ផែនការអានព្រះគម្ពីរ'},
  f_votd:{en:'Verse of the day comments',km:'មតិលើខគម្ពីរប្រចាំថ្ងៃ'},
  f_leave:{en:'Leave requests',km:'សំណើសុំច្បាប់'},
  f_santa:{en:'Santa and snowflakes caught',km:'ចាប់បាន Santa និងផ្កាព្រិល'}
};
var FU_EMOJI = { open:'📱', habits:'✅', goals:'🎯', checkin:'💚', tasks:'🗒️', numbers:'📊', rocks:'🪨', oneonone:'☕', books:'📚', libnotes:'🖍️', bible:'📖', votd:'💬', leave:'🧳', santa:'🎅' };
function fu_(k, v){ var x=FU_TX[k]||{}, s=(typeof LANG!=='undefined' && LANG==='km' && x.km) ? x.km : (x.en||k); if(v) Object.keys(v).forEach(function(n){ s=s.split('{'+n+'}').join(v[n]); }); return s; }

/* App use has two halves: who uses the app (adminUseHtml_) and what they use (this) */
function useViewSegHtml_(){
  var f=S.adminUseView==='feat';
  return '<div class="seg useView" id="useView"><button class="'+(f?'':'on')+'" data-useview="people">'+esc(fu_('who'))+'</button><button class="'+(f?'on':'')+'" data-useview="feat">'+esc(fu_('title'))+'</button></div>';
}
function adminFeatHtml_(){
  var C = CAMPUSES.some(function(c){ return c.id===S.adminCampusTab; }) ? S.adminCampusTab : S.me.campus;
  S.adminCampusTab=C; S.adminFeat=S.adminFeat||{};
  var h='<div class="deptChips">'+CAMPUSES.map(function(c){
    return '<button class="deptChip'+(c.id===C?' on':'')+'" data-admincampustab="'+esc(c.id)+'">'+esc(c.short)+'</button>';
  }).join('')+'</div>';
  var U=S.adminFeat[C];
  if(!U) return h+'<p class="sub">'+esc(t('Loading…'))+'</p>';
  if(!U.ok) return h+'<div class="card"><p class="sub" style="margin:0">'+esc(t('Couldn’t load this — pull down to try again.'))+'</p><button class="btn small ghost" id="fuRetry">'+esc(t('Try again'))+'</button></div>';
  var w = S.adminFeatWin==='7' ? '7' : '30', pk='p'+w, nk='n'+w;
  h+='<div class="seg useSort" id="fuWin"><button class="'+(w==='7'?'on':'')+'" data-fuwin="7">'+esc(fu_('d7'))+'</button><button class="'+(w==='30'?'on':'')+'" data-fuwin="30">'+esc(fu_('d30'))+'</button></div>';
  var F=(U.features||[]).slice().sort(function(a,b){ var ap=a.anon?a[nk]:a[pk], bp=b.anon?b[nk]:b[pk]; return (bp-ap) || (b[nk]-a[nk]); });
  var tot=Math.max(1, U.staff||0);
  h+='<div class="card fuList" id="fuList">'+F.map(function(f){
    var p=f.anon ? f[nk] : f[pk], pct=Math.min(100, Math.round(p/tot*100));
    var line = f.anon ? fu_('checkins',{n:f[nk]})+' · '+fu_('anon') : (f[pk] ? fu_('people',{n:f[pk], t:U.staff||0})+' · '+fu_('times',{n:f[nk]}) : fu_('none'));
    return '<div class="fuRow" data-furow="'+esc(f.id)+'"><div class="fuTop"><span class="fuName">'+(FU_EMOJI[f.id]||'')+' '+esc(fu_('f_'+f.id))+'</span><b class="fuPct">'+(f.anon?'':pct+'%')+'</b></div>'+
      '<div class="fuBar"><i style="width:'+(f.anon?Math.min(100, Math.round(f[nk]/tot*100)):pct)+'%"></i></div><small class="fuLine">'+esc(line)+'</small></div>';
  }).join('')+'</div>';
  var dw = U.daysFrom ? new Date(U.daysFrom+'T00:00:00').toLocaleDateString(LANG==='km'?'km-KH':'en-GB', { day:'numeric', month:'short', year:'numeric' }) : '';
  h+='<p class="hint useNote" id="fuNote">ℹ️ '+esc(fu_('note',{date:dw||'—'}))+'</p>';
  h+='<button class="btn small ghost" id="fuCsv">⬇ '+esc(fu_('csv'))+'</button>';
  return h;
}
function bindAdminFeat_(){
  document.querySelectorAll('[data-useview]').forEach(function(b){ b.onclick=function(){ gpTap(); S.adminUseView=b.getAttribute('data-useview'); render(); }; });
  if(S.view!=='admin' || S.adminSub!=='use' || S.adminUseView!=='feat') return;
  S.adminFeat=S.adminFeat||{};
  var C=CAMPUSES.some(function(c){ return c.id===S.adminCampusTab; }) ? S.adminCampusTab : S.me.campus;
  if(!S.adminFeat[C] && !S.adminFeatLoading){
    S.adminFeatLoading=true;
    run('adminFeatureUse',[S.auth.user,S.auth.pin,C],function(d){ S.adminFeatLoading=false; S.adminFeat[C]=(d && d.ok) ? d : { ok:false }; if(S.view==='admin') render(); },
      function(){ S.adminFeatLoading=false; S.adminFeat[C]={ ok:false }; if(S.view==='admin') render(); });
  }
  document.querySelectorAll('[data-fuwin]').forEach(function(b){ b.onclick=function(){ gpTap(); S.adminFeatWin=b.getAttribute('data-fuwin'); render(); }; });
  var r=document.getElementById('fuRetry'); if(r) r.onclick=function(){ delete S.adminFeat[C]; render(); };
  var c=document.getElementById('fuCsv'); if(c) c.onclick=function(){
    var U=S.adminFeat[C]; if(!U || !U.ok) return;
    dtsFinCsv_('What people use - '+campusShort(C)+' - '+U.today, ['Part of the app','People, last 7 days','Times, last 7 days','People, last 30 days','Times, last 30 days'],
      (U.features||[]).map(function(f){ return [FU_TX['f_'+f.id].en, f.anon?'':f.p7, f.n7, f.anon?'':f.p30, f.n30]; }));
  };
}
