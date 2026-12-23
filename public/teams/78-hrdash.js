/* ==================== HR on My Ministry: Dashboard and People (Dec 2026, Uriah) ====================
   Plain script, one global scope; server: api.js "HR's Dashboard on My Ministry" (getHrDash — read only, nothing typed here).
   - **Dashboard** (`hdDashHtml_`, tab `hrdash`, the first): what needs HR now, worst first — each row opens the place it is done —
     then who is away and what is coming in the next 30 days.
   - **People** (`hdPeopleHtml_`, tab `hrpeople`): who we are, everyone new and their first steps, contracts by month, what is
     missing on profiles.
   Being in the HR ministry is not HR access (`hdCan_` = the server's canHR_): someone without it keeps the shared Today, with
   `hdNoAccessHtml_` on top saying what to ask for and what anyone may open. SOMD and Needs help are 74-somd.js's, untouched.
   Words inline, {en, km}; the Khmer is a draft. */
var HD_TX={
  dash:{en:'Dashboard',km:'ផ្ទាំងគ្រប់គ្រង'}, people:{en:'People',km:'មនុស្ស'}, hr:{en:'HR',km:'ធនធានមនុស្ស'}, load:{en:'Loading…',km:'កំពុងផ្ទុក…'}, noload:{en:'Couldn’t load this just now.',km:'មិនអាចផ្ទុកបានទេឥឡូវនេះ។'}, again:{en:'Try again',km:'ព្យាយាមម្តងទៀត'},
  hero1:{en:'1 thing needs you',km:'មានរឿង ១ ត្រូវការអ្នក'}, hero:{en:'{n} things need you',km:'មានរឿង {n} ត្រូវការអ្នក'}, hero0:{en:'Nothing is waiting. Well done!',km:'គ្មានអ្វីរង់ចាំទេ។ ធ្វើបានល្អ!'}, heroSub:{en:'{a} of {b} staff have a current contract',km:'បុគ្គលិក {a} ក្នុងចំណោម {b} មានកិច្ចសន្យាដែលនៅមានសុពលភាព'}, heroNone:{en:'No staff on this campus yet',km:'មិនទាន់មានបុគ្គលិកនៅសាខានេះទេ'},
  now:{en:'Needs you now',km:'ត្រូវការអ្នកឥឡូវនេះ'}, nowSub:{en:'Tap a line to see who, then tap a name to do it.',km:'ចុចបន្ទាត់មួយដើម្បីមើលថាអ្នកណា រួចចុចឈ្មោះដើម្បីធ្វើ។'}, nowNone:{en:'Contracts, papers and new people are all up to date.',km:'កិច្ចសន្យា ឯកសារ និងមនុស្សថ្មី សុទ្ធតែរួចរាល់។'},
  n_expired:{en:'{n} contracts have run out',km:'កិច្ចសន្យា {n} ផុតកំណត់ហើយ'}, n_expired1:{en:'1 contract has run out',km:'កិច្ចសន្យា ១ ផុតកំណត់ហើយ'}, n_signups:{en:'{n} new sign-ups wait for your yes',km:'អ្នកចុះឈ្មោះថ្មី {n} នាក់ រង់ចាំការយល់ព្រមពីអ្នក'}, n_signups1:{en:'1 new sign-up waits for your yes',km:'អ្នកចុះឈ្មោះថ្មី ១ នាក់ រង់ចាំការយល់ព្រមពីអ្នក'}, signSub:{en:'Admins say yes or no, in Approvals',km:'អ្នកគ្រប់គ្រងយល់ព្រម ឬបដិសេធ ក្នុងទំព័រអនុម័ត'},
  n_none:{en:'{n} people have no contract on file',km:'មនុស្ស {n} នាក់ គ្មានកិច្ចសន្យាក្នុងប្រព័ន្ធ'}, n_none1:{en:'1 person has no contract on file',km:'មនុស្ស ១ នាក់ គ្មានកិច្ចសន្យាក្នុងប្រព័ន្ធ'}, n_apps:{en:'{n} applications wait for our answer',km:'ពាក្យសុំ {n} រង់ចាំចម្លើយពីយើង'}, n_apps1:{en:'1 application waits for our answer',km:'ពាក្យសុំ ១ រង់ចាំចម្លើយពីយើង'},
  n_follow:{en:'{n} people to contact again',km:'ត្រូវទាក់ទងមនុស្ស {n} នាក់ម្តងទៀត'}, n_follow1:{en:'1 person to contact again',km:'ត្រូវទាក់ទងមនុស្ស ១ នាក់ម្តងទៀត'}, n_soon:{en:'{n} contracts end in 90 days or less',km:'កិច្ចសន្យា {n} នឹងចប់ក្នុងរយៈពេល ៩០ ថ្ងៃ ឬតិចជាងនេះ'}, n_soon1:{en:'1 contract ends in 90 days or less',km:'កិច្ចសន្យា ១ នឹងចប់ក្នុងរយៈពេល ៩០ ថ្ងៃ ឬតិចជាងនេះ'},
  n_fresh:{en:'{n} new people still have first steps to do',km:'មនុស្សថ្មី {n} នាក់ នៅមានជំហានដំបូងត្រូវធ្វើ'}, n_fresh1:{en:'1 new person still has first steps to do',km:'មនុស្សថ្មី ១ នាក់ នៅមានជំហានដំបូងត្រូវធ្វើ'}, n_arrive:{en:'{n} accepted people arrive soon',km:'មនុស្សដែលទទួលយកហើយ {n} នាក់ នឹងមកដល់ឆាប់ៗ'}, n_arrive1:{en:'1 accepted person arrives soon',km:'មនុស្សដែលទទួលយកហើយ ១ នាក់ នឹងមកដល់ឆាប់ៗ'}, n_papers:{en:'{n} people have papers to sign',km:'មនុស្ស {n} នាក់ មានឯកសារត្រូវចុះហត្ថលេខា'}, n_papers1:{en:'1 person has papers to sign',km:'មនុស្ស ១ នាក់ មានឯកសារត្រូវចុះហត្ថលេខា'},
  more:{en:'and {n} more',km:'និង {n} នាក់ទៀត'}, ended:{en:'Ended {d}',km:'ចប់ {d}'}, ends:{en:'Ends {d}',km:'នឹងចប់ {d}'}, noC:{en:'No contract yet',km:'មិនទាន់មានកិច្ចសន្យា'}, papers1:{en:'1 paper left',km:'នៅសល់ឯកសារ ១'}, papersN:{en:'{n} papers left',km:'នៅសល់ឯកសារ {n}'}, sent:{en:'Sent in {d}',km:'បានផ្ញើ {d}'}, due:{en:'Contact them {d}',km:'ទាក់ទងគេ {d}'}, wasDue:{en:'Was due {d}',km:'គួរធ្វើតាំងពី {d}'}, left1:{en:'1 step left',km:'នៅសល់ ១ ជំហាន'}, leftN:{en:'{n} steps left',km:'នៅសល់ {n} ជំហាន'},
  all_staff:{en:'See all {n} in HR',km:'មើលទាំង {n} ក្នុង HR'}, all_cands:{en:'See all {n} in the pipeline',km:'មើលទាំង {n} ក្នុងបញ្ជីបេក្ខជន'}, all_docs:{en:'Open the papers list',km:'បើកបញ្ជីឯកសារ'}, all_list:{en:'Show all {n}',km:'បង្ហាញទាំង {n}'},
  t_staff:{en:'staff',km:'បុគ្គលិក'}, t_volunteer:{en:'volunteer',km:'អ្នកស្ម័គ្រចិត្ត'},
  away:{en:'Away today',km:'អវត្តមានថ្ងៃនេះ'}, awayNone:{en:'Nobody has leave today.',km:'ថ្ងៃនេះគ្មានអ្នកណាឈប់សម្រាកទេ។'}, until:{en:'until {d}',km:'រហូតដល់ {d}'}, awayFine:{en:'Names and dates only. Why someone is away is between them and their mentor.',km:'មានតែឈ្មោះ និងកាលបរិច្ឆេទ។ មូលហេតុនៃអវត្តមាន គឺរវាងគេ និងអ្នកណែនាំរបស់គេ។'},
  next:{en:'Coming up',km:'នឹងមកដល់'}, nextSub:{en:'The next 30 days',km:'៣០ ថ្ងៃខាងមុខ'}, nextNone:{en:'Nothing in the next 30 days.',km:'គ្មានអ្វីក្នុង ៣០ ថ្ងៃខាងមុខទេ។'}, today:{en:'Today',km:'ថ្ងៃនេះ'}, tom:{en:'Tomorrow',km:'ស្អែក'}, bday:{en:'{t}’s birthday',km:'ថ្ងៃកំណើតរបស់ {t}'}, goes:{en:'{t} is away',km:'{t} អវត្តមាន'}, arrives:{en:'{t} arrives',km:'{t} មកដល់'}, years1:{en:'{t}: 1 year with YWAM GP',km:'{t}៖ ១ ឆ្នាំជាមួយ YWAM GP'}, years:{en:'{t}: {n} years with YWAM GP',km:'{t}៖ {n} ឆ្នាំជាមួយ YWAM GP'}, thisM:{en:'This month',km:'ខែនេះ'}, noMonth:{en:'Accepted, no arrival month yet',km:'បានទទួលយក តែមិនទាន់មានខែមកដល់'},
  our:{en:'Our people',km:'មនុស្សរបស់យើង'}, staffN:{en:'staff at {c}',km:'បុគ្គលិកនៅ {c}'}, k_campus:{en:'Campus staff',km:'បុគ្គលិកសាខា'}, k_yap:{en:'YAP',km:'YAP'}, k_ministry:{en:'Ministry staff',km:'បុគ្គលិកកិច្ចការបម្រើ'}, k_unsaid:{en:'Not said yet',km:'មិនទាន់ប្រាប់'}, khmer:{en:'Khmer',km:'ខ្មែរ'}, intl:{en:'International',km:'អន្តរជាតិ'}, unsaid:{en:'Country not said',km:'មិនទាន់ប្រាប់ប្រទេស'}, joined:{en:'Joined in {y}',km:'ចូលរួមក្នុងឆ្នាំ {y}'}, left:{en:'Left in {y}',km:'ចាកចេញក្នុងឆ្នាំ {y}'}, joinFine:{en:'Someone missing from Joined? Set the month they started on their HR page.',km:'ខ្វះអ្នកណាម្នាក់ក្នុងបញ្ជីចូលរួម? ដាក់ខែដែលគេចាប់ផ្តើម លើទំព័រ HR របស់គេ។'},
  fresh:{en:'New people',km:'មនុស្សថ្មី'}, freshSub:{en:'Everyone who joined in the last 60 days. The steps tick themselves.',km:'អ្នកដែលចូលរួមក្នុង ៦០ ថ្ងៃចុងក្រោយ។ ជំហាននានាគូសដោយខ្លួនឯង។'}, freshNone:{en:'Nobody new in the last 60 days. When someone joins, their first steps show here.',km:'គ្មានមនុស្សថ្មីក្នុង ៦០ ថ្ងៃចុងក្រោយទេ។ ពេលមានអ្នកចូលរួម ជំហានដំបូងរបស់គេនឹងបង្ហាញនៅទីនេះ។'}, since:{en:'Since {d}',km:'តាំងពី {d}'}, steps:{en:'{n} of {m} steps',km:'{n} ក្នុង {m} ជំហាន'}, allDone:{en:'All done',km:'រួចរាល់ទាំងអស់'},
  s_app:{en:'Opened the app',km:'បានបើកកម្មវិធី'}, s_photo:{en:'Photo',km:'រូបថត'}, s_contract:{en:'Contract',km:'កិច្ចសន្យា'}, s_papers:{en:'Papers signed',km:'ចុះហត្ថលេខាឯកសារ'}, s_mentor:{en:'Mentor',km:'អ្នកណែនាំ'}, s_oo:{en:'First 1-on-1',km:'ការជួប ១-ទល់-១ ដំបូង'}, yes:{en:'done',km:'រួចរាល់'}, no:{en:'not yet',km:'មិនទាន់'},
  renew:{en:'Contracts ending, month by month',km:'កិច្ចសន្យានឹងចប់ តាមខែ'}, renewNone:{en:'No contract ends in the next six months.',km:'គ្មានកិច្ចសន្យាចប់ក្នុង ៦ ខែខាងមុខទេ។'}, gaps:{en:'Missing on profiles',km:'ខ្វះនៅលើប្រវត្តិរូប'}, gapsNone:{en:'Every profile is complete.',km:'ប្រវត្តិរូបទាំងអស់ពេញលេញ។'}, gapsFine:{en:'People choose their own mentor and country in Profile & settings. An admin sets the ministry and the kind of staff.',km:'មនុស្សម្នាក់ៗជ្រើសអ្នកណែនាំ និងប្រទេសរបស់ខ្លួន ក្នុងប្រវត្តិរូប និងការកំណត់។ អ្នកគ្រប់គ្រងកំណត់កិច្ចការបម្រើ និងប្រភេទបុគ្គលិក។'},
  g_mentor:{en:'{n} with no mentor yet',km:'{n} នាក់ មិនទាន់មានអ្នកណែនាំ'}, g_ministry:{en:'{n} with no ministry',km:'{n} នាក់ គ្មានកិច្ចការបម្រើ'}, g_kind:{en:'{n} with no kind of staff',km:'{n} នាក់ មិនទាន់មានប្រភេទបុគ្គលិក'}, g_country:{en:'{n} with no country',km:'{n} នាក់ មិនទាន់មានប្រទេស'},
  open:{en:'Open HR',km:'បើក HR'}, o_staff:{en:'Staff & contracts',km:'បុគ្គលិក និងកិច្ចសន្យា'}, o_cands:{en:'Pipeline',km:'ដំណើរការ'}, o_docs:{en:'Papers',km:'ឯកសារ'}, back:{en:'HR Dashboard',km:'ផ្ទាំងគ្រប់គ្រង HR'},
  lockT:{en:'HR’s Dashboard needs HR access',km:'ផ្ទាំងគ្រប់គ្រង HR ត្រូវការសិទ្ធិ HR'}, lockP:{en:'Contracts, papers and applications are private, so being in the HR ministry is not enough: an admin turns HR access on for each person. Ask an admin: Admin → Accounts → your name → HR access.',km:'កិច្ចសន្យា ឯកសារ និងពាក្យសុំ គឺឯកជន ដូច្នេះការនៅក្នុងកិច្ចការបម្រើ HR មិនទាន់គ្រប់គ្រាន់ទេ៖ អ្នកគ្រប់គ្រងបើកសិទ្ធិ HR ឱ្យម្នាក់ៗ។ សូមសួរអ្នកគ្រប់គ្រង៖ អ្នកគ្រប់គ្រង → គណនី → ឈ្មោះរបស់អ្នក → សិទ្ធិ HR។'}, lockM:{en:'What you can open now',km:'អ្វីដែលអ្នកអាចបើកឥឡូវនេះ'}, l_team:{en:'Everyone on our team',km:'មនុស្សទាំងអស់ក្នុងក្រុម'}, l_who:{en:'Who is on campus',km:'អ្នកណានៅសាខា'}, l_cal:{en:'The calendar',km:'ប្រតិទិន'}
};
function hd_(k, v){ var x=HD_TX[k]||{ en:k }, s=LANG==='km' && x.km ? x.km : x.en; Object.keys(v||{}).forEach(function(i){ s=s.split('{'+i+'}').join(v[i]); }); return s; }
var HD_STEPS=['app','photo','contract','papers','mentor','oo'], HD_SHOW=6, HD_FRESH_MS=60000;
/* this person's own copy: someone else signing in on the same phone starts again */
function hdSt_(){ var u=(S.auth||{}).user||''; if(!S.hd || S.hd.user!==u) S.hd={ user:u, camp:'', d:null, at:0, loading:false, err:false, open:{}, full:false }; return S.hd; }
function hdMin_(sel){ return sel.dept==='Skills Training' && sel.min==='HR'; }
function hdCan_(){ return !!(S.me && (S.me.isAdmin || S.me.hr)); }   // S.me.hr is the server's canHR_
function hdTabs_(){ return [['hrdash',hd_('dash')],['hrpeople',hd_('people')],['numbers',t('Scorecard')]]; }
/* "Dec 18"; in Khmer the day, then the month's name */
function hdDay_(iso){ return LANG==='km' ? Number(iso.slice(8,10))+' '+t(MONTH_SHORT[Number(iso.slice(5,7))-1]) : sdDate_(iso); }
function hdDate_(iso){ var d=hdSt_().d, td=d && d.today; return iso===td ? hd_('today') : td && iso===addDaysISO_(td, 1) ? hd_('tom') : hdDay_(iso)+(td && iso.slice(0,4)<td.slice(0,4) ? ' '+iso.slice(0,4) : ''); }
function hdNames_(l){ var n=l.slice(0,3).map(function(p){ return p.name; }).join(', '); return l.length>3 ? n+' '+hd_('more',{n:l.length-3}) : n; }

function hdLoad_(){
  var T=hdSt_(); if(T.loading) return; T.loading=true; T.err=false; var camp=T.camp;
  var bad=function(){ T.loading=false; T.err=true; T.at=Date.now(); render(); };
  run('getHrDash',[S.auth.user,S.auth.pin,camp],function(d){
    if(T!==S.hd) return; if(!d || !d.ok){ bad(); return; }
    T.loading=false; T.at=Date.now(); if(camp!==T.camp){ hdLoad_(); return; }
    T.d=d; T.camp=d.campus; if(S.view==='ministry') render();
  }, bad);
}
/* '' once there is something to draw; asked again (quietly, over what is shown) when it is a minute old or something was opened from here */
function hdGate_(){
  var T=hdSt_();
  if(!T.loading && !(T.err && T.at) && (!T.d || Date.now()-T.at>HD_FRESH_MS)) setTimeout(function(){ var x=hdSt_(); if(S.view==='ministry' && !x.loading && (!x.d || Date.now()-x.at>HD_FRESH_MS)) hdLoad_(); }, 0);
  if(T.d) return '';
  if(T.err) return '<div class="card" id="hdErr"><p>'+esc(hd_('noload'))+'</p><button class="btn ghost" data-hd="retry">'+esc(hd_('again'))+'</button></div>';
  return '<div class="card"><p class="hint">'+esc(hd_('load'))+'</p></div>';
}
function hdCampHtml_(d){ return d.both ? addCampusTabsHtml_('data-hdcamp', d.campus) : ''; }

/* ---------- rows ---------- */
/* one person: tap → the place it is done. `to` = 'person' (their HR page) | 'cand' (their HR record) | 'portal' | 'profile' */
function hdPersonHtml_(p, sub, to){
  var face=p.type ? '<span class="mdTipIc" aria-hidden="true">'+(p.type==='volunteer' ? '🤝' : '🌱')+'</span>' : avatarHtml(p,'sm'), body=face+'<span class="hdTx"><b>'+esc(p.name)+'</b><small>'+esc(sub)+'</small></span><span aria-hidden="true">›</span>';
  if(to==='portal') return '<a class="hdP" href="portal.html?open='+encodeURIComponent(p.id)+'" target="_blank" rel="noopener" data-hdp="'+esc(p.id)+'">'+body+'</a>';
  return '<button class="hdP" data-hd="'+to+'|'+esc(p.id)+'" data-hdp="'+esc(p.id)+'">'+body+'</button>';
}
/* a line that opens to its people. G: { k, ic, sev, t, s, list, sub(p), to(p), all: op, allT } */
function hdGroupHtml_(G){
  if(G.list.length===1 && !G.go && G.to){ var one=G.list[0], sb=G.sub(one); G.go=G.to(one)+'|'+one.id; if(G.s===undefined) G.s=one.name+(sb ? ' · '+sb : ''); }   // one person: straight there, nothing to open first
  var T=hdSt_(), open=!!T.open[G.k], n=G.list.length, every=open && T.open[G.k]==='all';
  var h='<div class="hdG'+(G.sev ? ' '+G.sev : '')+(open ? ' open' : '')+'" data-hdg="'+G.k+'"><button class="mdTipRow tcRow" data-hd="'+esc(G.go || 'open|'+G.k)+'"'+(G.go ? '' : ' aria-expanded="'+open+'"')+'><span class="mdTipIc" aria-hidden="true">'+G.ic+'</span><p>'+esc(G.t)+'<small>'+esc(G.s!==undefined ? G.s : hdNames_(G.list))+'</small></p><span class="hdCar" aria-hidden="true">'+(G.go ? '›' : open ? '▴' : '▾')+'</span></button>';
  if(open && !G.go){
    h+='<div class="hdL">'+G.list.slice(0, every ? n : HD_SHOW).map(function(p){ return hdPersonHtml_(p, G.sub(p), G.to(p)); }).join('');
    if(G.all) h+='<button class="linkbtn inline" data-hd="'+G.all+'">'+esc(G.allT)+' ›</button>';
    else if(!G.all && n>HD_SHOW && !every) h+='<button class="linkbtn inline" data-hd="all|'+G.k+'">'+esc(hd_('all_list',{n:n}))+'</button>';
    h+='</div>';
  }
  return h+'</div>';
}
function hdHrTo_(){ return 'person'; }
function hdLeft_(p){ return HD_STEPS.filter(function(k){ return !p.steps[k]; }).length; }
/* arriving this month or next, or a month already gone by */
function hdSoonArr_(d){ var m=addDaysISO_(d.today.slice(0,8)+'28', 10).slice(0,7); return d.arrive.filter(function(c){ return c.m && c.m<=m; }); }
/* what needs HR, worst first */
function hdNeeds_(d){
  var N=d.need, out=[], add=function(k, ic, sev, list, o){ if(list.length) out.push(Object.assign({ k:k, ic:ic, sev:sev, list:list, t:hd_('n_'+k+(list.length===1 ? '1' : ''),{n:list.length}) }, o)); };
  var month=function(p){ return hrMonthLabel_(p.ends.slice(0,7)); }, kind=function(c, s){ return [hd_('t_'+c.type), s].filter(Boolean).join(' · '); }, cand=function(){ return 'cand'; };
  add('expired','📄','bad', N.expired, { sub:function(p){ return hd_('ended',{d:month(p)}); }, to:hdHrTo_, all:'staff|expired', allT:hd_('all_staff',{n:N.expired.length}) });
  if(N.signups) out.push({ k:'signups', ic:'🙋', sev:'bad', list:[], t:hd_('n_signups'+(N.signups===1 ? '1' : ''),{n:N.signups}), s:hd_('signSub'), go:'approve' });
  add('none','✍️','bad', N.none, { sub:function(p){ return p.min ? t(p.min) : hd_('noC'); }, to:hdHrTo_, all:'staff|none', allT:hd_('all_staff',{n:N.none.length}) });
  add('apps','📨','', N.apps, { sub:function(c){ return kind(c, hd_('sent',{d:hdDate_(c.date)})); }, to:function(c){ return c.portal && canPortalClient_() ? 'portal' : 'cand'; }, all:'cands|applied', allT:hd_('all_cands',{n:N.apps.length}) });
  add('follow','☎️','', N.follow, { sub:function(c){ return kind(c, hd_(c.date<d.today ? 'wasDue' : 'due',{d:hdDate_(c.date)})); }, to:cand, all:'cands|', allT:hd_('all_cands',{n:N.follow.length}) });
  add('soon','⏳','', N.soon, { sub:function(p){ return hd_('ends',{d:month(p)}); }, to:hdHrTo_, all:'staff|due', allT:hd_('all_staff',{n:N.soon.length}) });
  add('fresh','🌱','', d.fresh.filter(function(p){ return hdLeft_(p); }), { go:'tab|hrpeople' });
  add('arrive','🛬','', hdSoonArr_(d), { sub:function(c){ return kind(c, hrMonthLabel_(c.m)); }, to:cand });
  add('papers','🖊️','', N.papers, { sub:function(p){ return hd_(p.n===1 ? 'papers1' : 'papersN',{n:p.n}); }, to:hdHrTo_, all:'docs', allT:hd_('all_docs') });
  return out;
}

/* ---------- Dashboard ---------- */
function hdDashHtml_(){
  var g=hdGate_(); if(g) return g;
  var T=hdSt_(), d=T.d, N=hdNeeds_(d), total=d.people.n, okC=total-d.need.expired.length-d.need.none.length, pct=total ? Math.round(okC/total*100) : 0;
  var h='<div class="mdPage tcPage hdPage" id="hdDash">'+hdCampHtml_(d);
  h+='<section class="hero mdHero tcHero" id="hdHero"><div class="mdHeroIn"><small>🗂️ '+esc(hd_('hr')+' · '+campusShort(d.campus))+'</small><p class="tcHeroT">'+esc(!total ? hd_('heroNone') : !N.length ? hd_('hero0') : N.length===1 ? hd_('hero1') : hd_('hero',{n:N.length}))+'</p>'+(total ? '<small>'+esc(hd_('heroSub',{a:okC, b:total}))+'</small>' : '')+'</div>'+
    (total ? '<div class="tcRing" style="--p:'+pct+'" aria-hidden="true"><b>'+pct+'<i>%</i></b></div>' : '')+'</section>';
  h+='<section class="card" id="hdNow"><h3>⚡ '+esc(hd_('now'))+'</h3>'+(N.length ? '<p class="hint">'+esc(hd_('nowSub'))+'</p>'+N.map(hdGroupHtml_).join('') : '<p class="hint">✅ '+esc(hd_('nowNone'))+'</p>')+'</section>';
  h+='<div class="mdTwo"><section class="card" id="hdAway"><h3>🧳 '+esc(hd_('away'))+(d.away.length ? ' · '+d.away.length : '')+'</h3>'+(d.away.length ? d.away.map(function(a){ return '<div class="hdLine"><b>'+esc(a.name)+'</b><small>'+esc(hd_('until',{d:hdDate_(a.to)}))+'</small></div>'; }).join('')+'<p class="hint">'+esc(hd_('awayFine'))+'</p>' : '<p class="hint">'+esc(hd_('awayNone'))+'</p>')+'</section>';
  h+=hdNextHtml_(d)+'</div>';
  return h+'</div>';
}
/* one list of what is coming: birthdays, leave, arrivals and years served, by date (a thing known by its month sits at that month's start) */
function hdNextHtml_(d){
  var T=hdSt_(), L=[], ym=d.today.slice(0,7), mo=function(m){ return m<=ym ? d.today : m+'-01'; }, mw=function(m){ return m===ym ? hd_('thisM') : hrMonthLabel_(m); };
  d.bdays.forEach(function(p){ L.push({ o:p.date, w:hdDate_(p.date), ic:'🎂', t:hd_('bday',{t:p.name}) }); });
  d.going.forEach(function(a){ L.push({ o:a.from, w:hdDate_(a.from), ic:'🧳', t:hd_('goes',{t:a.name}), s:a.to!==a.from ? hd_('until',{d:hdDate_(a.to)}) : '' }); });
  hdSoonArr_(d).forEach(function(c){ L.push({ o:mo(c.m), w:mw(c.m), ic:'🛬', t:hd_('arrives',{t:c.name}), s:hd_('t_'+c.type), go:'cand|'+c.id }); });
  d.years.forEach(function(p){ L.push({ o:mo(p.m), w:mw(p.m), ic:'🎉', t:hd_(p.years===1 ? 'years1' : 'years',{t:p.name, n:p.years}) }); });
  L.sort(function(a,b){ return a.o<b.o ? -1 : a.o>b.o ? 1 : 0; });
  var none=d.arrive.filter(function(c){ return !c.m; }), shown=T.full ? L : L.slice(0, 8);
  var h='<section class="card" id="hdNext"><div class="mdHd"><h3>📅 '+esc(hd_('next'))+'</h3><small>'+esc(hd_('nextSub'))+'</small></div>'+(L.length ? shown.map(function(x){
    var b='<span class="hdWhen">'+esc(x.w)+'</span><span class="hdTx"><b>'+x.ic+' '+esc(x.t)+'</b>'+(x.s ? '<small>'+esc(x.s)+'</small>' : '')+'</span>'; return x.go ? '<button class="hdN" data-hd="'+esc(x.go)+'">'+b+'<span aria-hidden="true">›</span></button>' : '<div class="hdN">'+b+'</div>'; }).join('') : '<p class="hint">'+esc(hd_('nextNone'))+'</p>');
  if(L.length>shown.length) h+='<button class="linkbtn inline" data-hd="full">'+esc(hd_('all_list',{n:L.length}))+'</button>';
  if(none.length) h+='<p class="hdSub">🛬 '+esc(hd_('noMonth'))+'</p><div class="hdL">'+none.map(function(c){ return hdPersonHtml_(c, hd_('t_'+c.type), 'cand'); }).join('')+'</div>';
  return h+'</section>';
}

/* ---------- People ---------- */
function hdPeopleHtml_(){
  var g=hdGate_(); if(g) return g;
  var d=hdSt_().d, P=d.people, h='<div class="mdPage tcPage hdPage" id="hdPeople">'+hdCampHtml_(d);
  var bar=function(k, n){ return n || k!=='unsaid' ? '<div class="mdRow" data-hdkind="'+k+'"><span>'+esc(hd_('k_'+k))+'</span><b>'+n+'</b><span class="mdTrack"><i style="width:'+(P.n ? n/P.n*100 : 0)+'%"></i></span></div>' : ''; };
  h+='<section class="card" id="hdOur"><h3>👥 '+esc(hd_('our'))+'</h3><p class="hdBig"><b>'+P.n+'</b> '+esc(hd_('staffN',{c:campusShort(d.campus)}))+'</p>'+['campus','yap','ministry','unsaid'].map(function(k){ return bar(k, P.kinds[k]); }).join('')+
    '<div class="tcYear hdMix"><span><b>'+P.khmer+'</b>'+esc(hd_('khmer'))+'</span><span><b>'+P.intl+'</b>'+esc(hd_('intl'))+'</span>'+(P.unsaid ? '<span><b>'+P.unsaid+'</b>'+esc(hd_('unsaid'))+'</span>' : '')+'</div>'+
    [['joined','🌱'],['left','👋']].map(function(x){ var l=P[x[0]], G={ k:x[0], ic:x[1], t:hd_(x[0],{y:d.year})+' · '+l.length, list:l, sub:function(p){ return hrMonthLabel_(p.date.slice(0,7)); }, to:hdHrTo_ };
      return l.length ? hdGroupHtml_(G) : '<div class="mdTipRow"><span class="mdTipIc" aria-hidden="true">'+x[1]+'</span><p>'+esc(G.t)+'</p></div>'; }).join('')+'<p class="hint">'+esc(hd_('joinFine'))+'</p></section>';
  h+='<section class="card" id="hdFresh"><h3>🌱 '+esc(hd_('fresh'))+(d.fresh.length ? ' · '+d.fresh.length : '')+'</h3><p class="hint">'+esc(hd_(d.fresh.length ? 'freshSub' : 'freshNone'))+'</p>'+d.fresh.map(function(p){
    var left=hdLeft_(p); return '<div class="hdF" data-hdfresh="'+esc(p.id)+'">'+hdPersonHtml_(p, [p.min ? t(p.min) : '', hd_('since',{d:p.exact ? hdDay_(p.began) : hrMonthLabel_(p.began.slice(0,7))}), left ? hd_('steps',{n:HD_STEPS.length-left, m:HD_STEPS.length}) : '🎉 '+hd_('allDone')].filter(Boolean).join(' · '), 'person')+
      '<div class="hdSteps">'+HD_STEPS.map(function(k){ var ok=p.steps[k]; return '<span class="hdS'+(ok ? ' ok' : '')+'" data-hdstep="'+k+'"><i aria-hidden="true">'+(ok ? '✓' : '○')+'</i> '+esc(hd_('s_'+k))+'<span class="hdSr">, '+esc(hd_(ok ? 'yes' : 'no'))+'</span></span>'; }).join('')+'</div></div>'; }).join('')+'</section>';
  h+='<div class="mdTwo"><section class="card" id="hdRenew"><h3>⏳ '+esc(hd_('renew'))+'</h3>'+(d.renew.map(function(m){ return m.people.length ? '<div class="hdM"><span class="hdWhen">'+esc(hrMonthLabel_(m.m))+'</span><div class="hdChips">'+m.people.map(function(p){ return '<button class="chip" data-hd="person|'+esc(p.id)+'">'+esc(p.name)+'</button>'; }).join('')+'</div></div>' : ''; }).join('') || '<p class="hint">✅ '+esc(hd_('renewNone'))+'</p>')+'</section>';
  var gaps=[['mentor','🧭'],['ministry','🏷️'],['kind','👤'],['country','🌏']].filter(function(x){ return d.gaps[x[0]].length; });
  h+='<section class="card" id="hdGaps"><h3>🧩 '+esc(hd_('gaps'))+'</h3>'+(gaps.length ? gaps.map(function(x){ var l=d.gaps[x[0]]; return hdGroupHtml_({ k:'g_'+x[0], ic:x[1], list:l, t:hd_('g_'+x[0],{n:l.length}), sub:function(p){ return p.min ? t(p.min) : ''; }, to:function(){ return 'profile'; } }); }).join('')+'<p class="hint">'+esc(hd_('gapsFine'))+'</p>' : '<p class="hint">✅ '+esc(hd_('gapsNone'))+'</p>')+'</section></div>';
  h+='<section class="card" id="hdOpen"><h3>🗂️ '+esc(hd_('open'))+'</h3><div class="hdBtns">'+[['staff|all','📄','o_staff'],['cands|','🌱','o_cands'],['docs','✍️','o_docs']].map(function(x){ return '<button class="btn ghost" data-hd="'+x[0]+'">'+x[1]+' '+esc(hd_(x[2]))+'</button>'; }).join('')+'</div></section>';
  return h+'</div>';
}

/* ---------- in HR, without HR access ---------- */
function hdNoAccessHtml_(){
  return '<section class="card hdLock" id="hdLock"><h3>🔒 '+esc(hd_('lockT'))+'</h3><p>'+esc(hd_('lockP'))+'</p><p class="hdSub">'+esc(hd_('lockM'))+'</p><div class="hdChips">'+[['see|team','👥','l_team'],['see|who','🏠','l_who'],['see|cal','📅','l_cal']].map(function(x){ return '<button class="chip" data-hd="'+x[0]+'">'+x[1]+' '+esc(hd_(x[2]))+'</button>'; }).join('')+'</div></section>';
}

/* ---------- the way there, and back ---------- */
/* HR opened from here: its ← comes back here from the page that was opened (hrBackHtml_ in 06, bindHr in 05) */
function hdBackTo_(to){ return !!S.hdFrom && S.view==='hr' && (S.hrSub===S.hdFrom || (S.hdFrom==='home' && to==='week')); }
function hdBack_(){ var T=hdSt_(); S.hdFrom=''; T.at=0; S.hrSub='home'; S.view='ministry'; render(); window.scrollTo(0, T.y||0); }
function hdHr_(tab, sub){ var T=hdSt_(); T.y=window.scrollY||0; T.at=0; S.hdFrom=sub; S.view='hr'; S.hrTab=tab; S.hrSub=sub; S.hrCampusTab=T.camp||S.hrCampusTab; S.hrContractForm=null; S.hrArchiveDraft=null; S.candForm=null; render(); window.scrollTo(0,0); }
document.addEventListener('click', function(e){   // HR opened any other way: ← is My Home, as before
  if(S.hdFrom && e.target && e.target.closest && e.target.closest('[data-menu-item],[data-gohr],nav.bottom button')) S.hdFrom='';
}, true);
document.addEventListener('click', function(e){
  var c=e.target && e.target.closest && e.target.closest('[data-hdcamp]'), b=e.target && e.target.closest && e.target.closest('button[data-hd]'); if(!S.me || (!b && !c)) return;
  var T=hdSt_(); gpTap();
  if(c){ var to=c.getAttribute('data-hdcamp'); if(to===T.camp) return; T.camp=to; T.d=null; T.open={}; T.full=false; T.err=false; hdLoad_(); render(); return; }
  var a=b.getAttribute('data-hd').split('|'), op=a[0], id=a.slice(1).join('|');
  if(op==='retry'){ T.at=0; T.err=false; hdLoad_(); render(); }
  else if(op==='open'){ T.open[id]=T.open[id] ? '' : 'some'; render(); }
  else if(op==='all'){ T.open[id]='all'; render(); }
  else if(op==='full'){ T.full=true; render(); }
  else if(op==='tab'){ S.mmTab=id; S.mmTabTouched=true; mmTabKeep_(id); render(); window.scrollTo(0,0); }
  else if(op==='person'){ S.hrPersonId=id; hdHr_('staff','person'); }
  else if(op==='cand'){ S.candPersonId=id; S.candNoteDraft=''; hdHr_('cands','cand'); }
  else if(op==='portal') window.open('portal.html?open='+encodeURIComponent(id),'_blank','noopener');
  else if(op==='staff'){ S.hrStatusF=id||'all'; S.hrGroupBy='end'; S.hrSearch=''; hdHr_('staff','home'); }
  else if(op==='cands'){ S.candStage=id; S.candType=''; S.candSearch=''; hdHr_('cands','home'); }
  else if(op==='docs'){ S.reqFilter='open'; S.reqAll=null; hdHr_('docs','home'); }
  else if(op==='approve'){ T.at=0; S.view='admin'; S.adminSub='approvals'; S.adminStaff=null; render(); window.scrollTo(0,0); }
  else if(op==='profile'){ T.at=0; if(S.me.isAdmin){ S.view='admin'; S.adminPersonFrom='accounts'; S.adminPersonId=id; S.adminSub='person'; S.adminEditId=null; S.adminEditDraft=null; render(); window.scrollTo(0,0); } else run('staffProfile',[S.auth.user,S.auth.pin,id],function(d){ if(d && d.ok){ S.person=d; S.view='team'; render(); window.scrollTo(0,0); } else showMsg(hd_('noload')); }); }
  else if(op==='see'){ if(id==='team'){ S.view='team'; S.person=null; S.teamMode='dir'; } else if(id==='who'){ S.whosFrom='week'; S.view='whoshere'; } else { S.view='calendar'; S.cal=null; S.calFrom=null; } render(); window.scrollTo(0,0); if(id==='who') whosHereLoad_(true); }
});
