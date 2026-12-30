/* ==================== GPDTS on My Ministry (Nov 2026, Andrew) ====================
   "Instead of manually inputting numbers, I would like it to automatically track them." The DTS
   pipeline lives in the portal — DTS applications, and the people the team reaches out to and
   follows up there (＋ Add a contact, Contacts, next steps). This page is the school's home, in two
   tabs of its own (Nov 2026, Andrew: "simplify the amount of tabs"), then Tasks and OKRs:
     Dashboard  where everyone is (reaching out → contacted → applied → accepted → here → graduated,
                Khmer and international), the follow-ups due, and the school by year
     Database   one school at a time — a year and a name ("2027 · January DTS") — with four parts:
                Lectures (the speaker schedule: topic, dates, speaker, translator, MC and who is finding
                the speaker; the students, drawn from the portal, each with their details and their
                1-on-1; the events; the school policy), Outreach (teams, each with a short outreach of
                2 weeks and a long one of 8 — where, when, leaders, students, and the numbers week by
                week), Responsibilities (before school and in school, given to staff) and Resources.
   Every number counts itself — the students from the portal, the fruit from the lectures and the
   outreach weeks. Server: dtsBoard / dtsMark / dtsToStaff / dtsSaveLecture / dtsDbSave / dtsDbDelete /
   dtsStudentSave / dtsSavePast (api.js, "GPDTS"). Siem Reap's GPDTS only for now (DTS_TOOL). */
var DTS_TABS=['dtsdash','dtsdb','dtsfin'];
/* ---- The other schools, on the same page (Dec 2026, Uriah: DBS, BCS, SMS and SOMD need "the speakers, fees, budget and outreach
   tools GPDTS already has"): the very same code, with S.dtsFor saying whose school it is ('' = the DTS). Each school's state is
   put aside when another is opened (dtsSwap_), its calls go through schoolTool (run() in 01-core.js → api.js dtsScope), and words
   that say DTS say its name (dt_). A school that takes no applications in the portal (SOMD) has no students or fees of its own. */
var STT_KEYS={ DBS:'dbs', BCS:'bcs', SMS:'sms', SOMD:'somd' };
var STT_FNS_C={ dtsBoard:1, dtsMark:1, dtsSaveLecture:1, dtsDeleteLecture:1, dtsSaveOutreach:1, dtsDeleteOutreach:1, dtsSavePast:1, dtsDbSave:1, dtsDbDelete:1, dtsStudentSave:1, dtsFinSave:1, dtsFinDelete:1, dtsFinBudgetSave:1, dtsAdvSpendsSave:1, dtsToStaff:1 };
function sttKey_(min){ return Object.prototype.hasOwnProperty.call(STT_KEYS, min||'') ? STT_KEYS[min] : ''; }
function sttOn_(){ return sttKey_(S.dtsFor); }
function sttStudents_(){ return !sttOn_() || !!(S.dts && S.dts.tool && S.dts.tool.students); }   // takes applications in the portal
function dt_(s){ return sttOn_() ? String(s).replace(/GP ?DTS|DTS/g, S.dtsFor) : s; }
function dtsSwap_(min){
  var to=sttKey_(min) ? min : ''; if((S.dtsFor||'')===to) return;
  var st=S.dtsStash || (S.dtsStash={}), keys=Object.keys(S).filter(function(k){ return /^dts/.test(k) && k!=='dtsFor' && k!=='dtsStash'; }), was={};
  keys.forEach(function(k){ was[k]=S[k]; delete S[k]; }); was.dtsLoading=false; was.dtsBusy=false; st[S.dtsFor||'']=was;
  var now=st[to]||{}; Object.keys(now).forEach(function(k){ S[k]=now[k]; }); S.dtsFor=to; _dtsHere=false;
}

function isDtsMinistry_(dept, min){ return dept==='Leadership Development' && !!min && (!!sttKey_(min) || (min===dtsToolMin(S.me && S.me.campus) || (min==='GPDTS' && !(S.me && S.me.campus))) && typeof autoMetricsFor==='function' && autoMetricsFor(S.me && S.me.campus, dept, min).length>0); }
function dtsTabs_(){ return [['dtsdash',t('Dashboard')],['dtsdb',t('Database')],['dtsfin',t('Finances')]]; }
var DTS_COLS=[['lead','Reaching out','🌱'],['contacted','Contacted','💬'],['applied','Applied','📝'],['accepted','Accepted','✅'],['arrived','Here now','🏠'],['graduated','Graduated this year','🎓']];
function dtsLoadHtml_(){
  if(S.dtsErr) return '<div class="card"><p class="sub" style="margin:0 0 8px">⚠️ '+esc(t('Couldn’t load the school.'))+'</p><p class="hint" style="margin:0 0 8px;overflow-wrap:anywhere">'+esc(S.dtsErr)+'</p>'+
    '<button class="btn ghost" id="dtsRetry" style="margin-top:0">'+esc(t('Try again'))+'</button></div>';
  return '<div class="card"><p class="sub" style="margin:0">'+esc(t('Loading…'))+'</p></div>';
}
function dtsPortalUrl_(extra){ return 'portal.html?what='+(sttOn_()||'dts')+(extra||''); }
function dtsPaneHtml_(cur){
  var d=S.dts;
  if(!d) return dtsLoadHtml_();
  if(cur==='dtsdb') return dtsDbHtml_(d);
  if(cur==='dtsfin') return dtsFinHtml_(d);
  return dtsDashHtml_(d);
}
/* ---- Dashboard ---- */
function dtsDashHtml_(d){
  var c=d.counts||{};
  if(!sttStudents_()) return sttNoStudentsHtml_()+dtsYearHtml_(d)+dtsFinDashHtml_();
  var h='<div class="card dtsPipe" id="dtsPipe"><h3 style="margin-top:0">🔥 '+esc(t('Where everyone is'))+'</h3>'+
    '<div class="dtsSteps">'+DTS_COLS.map(function(x){
      var v=c[x[0]]||{ khmer:0, international:0 }, n=(v.khmer||0)+(v.international||0);
      return '<div class="dtsStep'+(n?'':' empty')+'" data-dtscol="'+x[0]+'"><div class="dtsStepTop">'+x[2]+' <span class="dtsStepNum">'+n+'</span></div>'+
        '<div class="dtsStepName">'+esc(t(x[1]))+'</div><div class="dtsStepSplit">'+esc(gpT('{k} Khmer · {i} intl',{k:v.khmer||0, i:v.international||0}))+'</div></div>';
    }).join('')+'</div>'+
    '<p class="hint" style="margin:8px 0 0">'+esc(dt_(t('From the portal: DTS applications, and the people you add there and reach out to. Applied, accepted, enrolled, graduated, potential staff and students contacted are counted from it — nobody types them.')))+'</p></div>';
  h+=dtsYearHtml_(d);
  h+=dtsFinDashHtml_();
  return h;
}
/* SOMD: its people are our own new staff, kept in HR's list — here, the school itself */
function sttNoStudentsHtml_(){
  var sch=dtsCurSchool_(), L=sch ? dtsLectsIn_(sch).filter(function(l){ return (l.end||l.date)>=((S.dts && S.dts.today)||todayStr()); }) : [], nx=L[0];
  return '<div class="card" id="sttNext"><h3 style="margin-top:0">🎤 '+esc(t('Coming up'))+'</h3>'+(nx ? '<p class="sub" style="margin:0"><b>'+esc(nx.topic||nx.speaker)+'</b><br>'+esc([fmtDayShort_(nx.date), nx.topic ? nx.speaker : ''].filter(Boolean).join(' · '))+'</p>' : '<p class="sub" style="margin:0">'+esc(t('No topics yet'))+'</p>')+
    '<div class="dtsBtns"><button class="btn small ghost" data-mmtab="dtsdb">'+esc(t('Speaker schedule'))+' ›</button></div></div>';
}
/* the follow-ups due (from the portal's next steps) — on the Database tab since Nov 2026 (Andrew: "I want the
   dashboard to only have the metric informations") */
function dtsDueHtml_(d){
  var h='';
  var due=d.due||[], today=d.today||todayStr();
  h+='<div class="card" id="dtsDue"><h3 style="margin-top:0">⏰ '+esc(t('Follow-ups due'))+(due.length ? ' · '+(due.length+(d.dueMore||0)) : '')+'</h3>';
  if(!due.length) h+='<p class="sub" style="margin:0">'+esc(t('Nothing due this week. Set a next step on each person in the portal and it shows here when it’s near.'))+'</p>';
  else h+='<div class="dtsDueList">'+due.map(function(x){
    var late=x.nextDate<today;
    var row='<span class="dtsDueName">'+esc(x.name)+'</span><span class="dtsDueStep">'+esc(x.nextStep||t('Follow up'))+'</span>'+
      '<span class="dtsDueDate'+(late?' late':'')+'">'+(late?'⏰ ':'')+esc(fmtDayShort_(x.nextDate))+'</span>';
    return d.portal ? '<a class="dtsDue" data-dtsdue="'+esc(x.id)+'" href="portal.html?open='+encodeURIComponent(x.id)+'">'+row+'</a>' : '<div class="dtsDue" data-dtsdue="'+esc(x.id)+'">'+row+'</div>';
  }).join('')+'</div>'+(d.dueMore ? '<p class="hint" style="margin:6px 0 0">'+esc(gpT('{n} more in the portal',{n:d.dueMore}))+'</p>' : '');
  h+='</div>';
  return h;
}
/* the portal's DTS list and ＋ Add a contact, at the top of the Database tab. In the same window (Dec 2026): the portal's
   “GPDTS on My Ministry” comes straight back here, so the two are one place to go round in */
function dtsPortalBarHtml_(d){
  return d.portal && sttStudents_() ? '<div class="dtsBtns dtsPortalBar" id="dtsPortalBar"><a class="btn small" id="dtsOpenPortal" href="'+esc(dtsPortalUrl_(''))+'">🛂 '+esc(dt_(t('DTS applications')))+'</a>'+
    '<a class="btn ghost small" href="'+esc(dtsPortalUrl_('&add=1'))+'">＋ '+esc(t('Add a contact'))+'</a></div>' : '';
}
/* ---- the school by year: this year from the weekly rows, earlier years typed in (dtsSavePast) ---- */
/* fees: another school sets its own prices, one a country category */
function sttPricesHtml_(){
  var p=(S.dts && S.dts.fees)||{}, F=S.dtsPrices, none=!p.A && !p.B && !p.C;
  if(!F && !none) return '<button class="linkbtn inline" id="sttPriceEdit">✏️ '+esc(t('Change the prices'))+'</button>';
  F=F||{ A:p.A||'', B:p.B||'', C:p.C||'' };
  return '<div class="dtsPastForm" id="sttPrices">'+(none ? '<p class="sub" style="margin:0 0 6px">'+esc(t('Set what this school costs for students from country A, B and C (US$). Then the total counts itself.'))+'</p>' : '')+'<div class="dtsPastGrid">'+['A','B','C'].map(function(c){ return '<label class="dtsPastBox"><span><span class="dtsCat cat'+c+'">'+c+'</span></span><input type="number" min="0" max="20000" inputmode="numeric" data-sttprice="'+c+'" value="'+esc(String(F[c]))+'" aria-label="'+esc(c+' US$')+'"></label>'; }).join('')+'</div><div class="dtsBtns"><button class="btn small" id="sttPriceSave">'+esc(t('Save'))+'</button>'+(none ? '' : '<button class="btn ghost small" id="sttPriceNo">'+esc(t('Cancel'))+'</button>')+'</div></div>';
}
function bindStt_(){
  var e=document.getElementById('sttPriceEdit'); if(e) e.onclick=function(){ var p=S.dts.fees||{}; S.dtsPrices={ A:p.A||'', B:p.B||'', C:p.C||'' }; render(); };
  var n=document.getElementById('sttPriceNo'); if(n) n.onclick=function(){ S.dtsPrices=null; render(); };
  document.querySelectorAll('[data-sttprice]').forEach(function(el){ el.oninput=function(){ (S.dtsPrices=S.dtsPrices||{ A:'', B:'', C:'' })[el.getAttribute('data-sttprice')]=el.value; }; });
  var sv=document.getElementById('sttPriceSave'); if(sv) sv.onclick=function(){ var F={}; document.querySelectorAll('[data-sttprice]').forEach(function(el){ F[el.getAttribute('data-sttprice')]=Number(el.value)||0; }); gpTap();
    run('dtsDbSave',[S.auth.user,S.auth.pin,'prices',F],function(d){ if(d && d.ok){ S.dts.fees=d.prices; S.dtsPrices=null; showMsg(t('Saved')); render(); } else showMsg(t('Could not save')); }); };
}
var DTS_STU_M=[['Local Students Contacted','Contacted (local)'],['Intl Students Contacted','Contacted (international)'],['Students Applied','Applied'],['Students Accepted','Accepted'],['Students Enrolled','Enrolled'],['Students Graduated','Graduated'],['Potential Staff','Potential staff']];
var DTS_FRUIT_M=[['People Heard the Gospel','Heard the gospel','📣','gospel'],['Healings','Healings','✨','healings'],['Salvations','Salvations','❤️','salvations'],['Baptisms','Baptisms','💧','baptisms']];
var DTS_LEVEL_M=['Students Enrolled','Potential Staff'];   // the most at once, not a sum
function dtsYearVals_(d, y){
  if(String(y)===String(d.year)){
    var e=(d.data && d.data.entries)||{}, out={};
    if(d.tool){   // another school: its students as the server counted them, what God did from its own lectures and outreach
      var src=dtsFruitSrc_(d); if(d.tool.students) Object.keys(d.tool.year||{}).forEach(function(k){ out[k]=d.tool.year[k]; });
      DTS_FRUIT_M.forEach(function(m){ out[m[0]]=(src.lect[m[3]]||0)+(src.out[m[3]]||0); });
      var en=e['Students Enrolled']||{}, ek=Object.keys(en); if(ek.length) out['Students Enrolled']=Math.max.apply(null, ek.map(function(k){ return Number(en[k])||0; }));
      if(!d.tool.students){ var gr=e['Students Graduated']||{}; out['Students Graduated']=Object.keys(gr).reduce(function(a,k){ return a+(Number(gr[k])||0); }, 0); }
      return out;
    }
    DTS_STU_M.concat(DTS_FRUIT_M).forEach(function(m){
      var w=e[m[0]]||{}, ks=Object.keys(w); if(!ks.length) return;
      out[m[0]] = DTS_LEVEL_M.indexOf(m[0])>-1 ? Math.max.apply(null, ks.map(function(k){ return Number(w[k])||0; })) : ks.reduce(function(a,k){ return a+(Number(w[k])||0); }, 0);
    });
    return out;
  }
  var p=(d.past||{})[y]; return p ? (p.values||{}) : {};
}
/* where this year's fruit came from: lectures and outreach reports, up to today */
function dtsFruitSrc_(d){
  var yr=String(d.year), today=d.today||todayStr(), src={ lect:{}, out:{} };
  (d.lectures||[]).forEach(function(l){ if(l.date && l.date.slice(0,4)===yr && l.date<=today) Object.keys(l.fruit||{}).forEach(function(k){ src.lect[k]=(src.lect[k]||0)+(Number(l.fruit[k])||0); }); });
  (d.outreaches||[]).forEach(function(o){ (o.reports||[]).forEach(function(r){ if(r.date && r.date.slice(0,4)===yr && r.date<=today) Object.keys(r.fruit||{}).forEach(function(k){ src.out[k]=(src.out[k]||0)+(Number(r.fruit[k])||0); }); }); });
  ((d.db && d.db.teams)||[]).forEach(function(tm){ ['short','long'].forEach(function(k){ var ph=tm[k]; if(!ph || !ph.from) return;
    (ph.weeks||[]).forEach(function(w, i){ var day=dtsAddDays_(ph.from, 7*i); if(day.slice(0,4)!==yr || day>today) return; Object.keys(DTS_REACH_KEY).forEach(function(rk){ var f=DTS_REACH_KEY[rk]; if(w[rk]) src.out[f]=(src.out[f]||0)+(Number(w[rk])||0); }); }); }); });
  return src;
}
function dtsYearsOf_(d){
  return [String(d.year)].concat(Object.keys(d.past||{}).filter(function(y){ return Number(y)<Number(d.year); }).sort().reverse());
}
function dtsTile_(label, n, sub, attr){
  return '<div class="mmTile'+(n?'':' empty')+'"'+(attr||'')+'><div class="mmTileName">'+esc(label)+'</div><div class="mmTileNum">'+(n===undefined ? '—' : esc(String(n)))+'</div>'+(sub?'<div class="hint" style="margin:2px 0 0">'+esc(sub)+'</div>':'')+'</div>';
}
function dtsYearHtml_(d){
  var years=dtsYearsOf_(d), y=years.indexOf(S.dtsYear)>-1 ? S.dtsYear : String(d.year), cur=y===String(d.year);
  var v=dtsYearVals_(d, y), src=cur ? dtsFruitSrc_(d) : null;
  var h='<div class="card" id="dtsYear"><h3 style="margin-top:0">📊 '+esc(t('The school by year'))+'</h3>'+
    '<div class="chips dtsYearChips">'+years.map(function(x){ return '<button class="chip'+(x===y?' on':'')+'" data-dtsyear="'+esc(x)+'">'+esc(x)+'</button>'; }).join('')+
    '<button class="chip" id="dtsPastAdd">＋ '+esc(t('Add a past year'))+'</button></div>';
  if(S.dtsPastEdit) return h+dtsPastFormHtml_(d)+'</div>';
  if(!cur){
    var p=(d.past||{})[y]||{};
    h+='<p class="hint" style="margin:4px 0 8px">'+esc(t('Typed in for a past school.'))+(p.notes?' '+esc(p.notes):'')+' <button class="linkbtn inline" id="dtsPastEditBtn" data-dtspastedit="'+esc(y)+'">'+esc(t('Edit these numbers'))+'</button></p>';
  }
  h+='<div class="dtsGroupH">🎓 '+esc(t('Students'))+'</div><div class="mmGrid dtsTiles">'+DTS_STU_M.filter(function(m){ return sttStudents_() || /Enrolled|Graduated/.test(m[0]); }).map(function(m){ return dtsTile_(t(m[1]), v[m[0]], '', ' data-dtsm="'+esc(m[0])+'"'); }).join('')+'</div>';
  h+='<div class="dtsGroupH">🙏 '+esc(t('What God did'))+'</div><div class="mmGrid dtsTiles">'+DTS_FRUIT_M.map(function(m){
    var sub = src ? gpT('Lectures {a} · Outreach {b}',{a:src.lect[m[3]]||0, b:src.out[m[3]]||0}) : '';
    return dtsTile_(m[2]+' '+t(m[1]), v[m[0]], sub, ' data-dtsm="'+esc(m[0])+'"'); }).join('')+'</div>';
  if(cur && sttStudents_()) h+='<p class="hint" style="margin:6px 0 0">'+esc(t('Students count themselves from the portal; what God did, from Lectures and Outreach. Enrolled and potential staff are the most at once.'))+'</p>';
  if(years.length>1){
    h+='<div class="dtsYearsWrap"><table class="dtsYears" id="dtsYears"><thead><tr><th></th>'+years.map(function(x){ return '<th>'+esc(x)+'</th>'; }).join('')+'</tr></thead><tbody>'+
      DTS_STU_M.concat(DTS_FRUIT_M).map(function(m){
        return '<tr><th>'+esc(t(m[1]))+'</th>'+years.map(function(x){ var n=dtsYearVals_(d, x)[m[0]]; return '<td>'+(n===undefined ? '—' : esc(String(n)))+'</td>'; }).join('')+'</tr>';
      }).join('')+'</tbody></table></div>';
  }
  return h+'</div>';
}
function dtsPastFormHtml_(d){
  var f=S.dtsPastEdit, isNew=!f.fixed;
  return '<div id="dtsPastForm" class="dtsPastForm"><p class="sub" style="margin:6px 0 8px">'+esc(t('The totals for a school before this app — leave a box empty if you don’t know it.'))+'</p>'+
    (isNew ? '<label class="f" for="dp_year">'+esc(t('Year'))+'</label><input type="number" id="dp_year" min="2000" max="'+(Number(d.year)-1)+'" value="'+esc(f.year||'')+'" placeholder="'+(Number(d.year)-1)+'">' : '<div class="dtsGroupH">'+esc(f.year)+'</div>')+
    '<div class="dtsPastGrid">'+DTS_STU_M.concat(DTS_FRUIT_M).map(function(m){
      return '<label class="dtsPastBox"><span>'+esc(t(m[1]))+'</span><input type="number" min="0" inputmode="numeric" data-dpv="'+esc(m[0])+'" value="'+esc(f.values[m[0]]!==undefined ? String(f.values[m[0]]) : '')+'"></label>'; }).join('')+'</div>'+
    '<label class="f" for="dp_notes">'+esc(t('Notes'))+'</label><input type="text" id="dp_notes" maxlength="1000" value="'+esc(f.notes||'')+'" placeholder="'+esc(t('e.g. where outreach went that year'))+'">'+
    '<div class="dtsBtns"><button class="btn small" id="dtsPastSave"'+(S.dtsBusy?' disabled':'')+'>'+esc(S.dtsBusy ? t('Saving…') : t('Save'))+'</button><button class="btn ghost small" id="dtsPastCancel">'+esc(t('Cancel'))+'</button>'+
    (isNew ? '' : '<button class="linkbtn danger" id="dtsPastDel" style="width:auto">'+esc(t('Delete this year'))+'</button>')+'</div></div>';
}
function fmtDayShort_(iso){ return iso ? fmtDateNice_(iso) : ''; }
/* a graduate marked potential staff goes on into the staff pipeline (Part 2): their staff application,
   worked by HR in the portal; once accepted, Add to the GP app there */
var DTS_STAGE_WORD={ 'new':'New inquiry', contacted:'Contacted', applied:'Applied', interview:'Interview', accepted:'Accepted', practical:'Getting ready', arrived:'Arrived' };
function dtsPipeLine_(x){
  if(x.staffCand){
    var sc=x.staffCand;
    return '<div class="dtsPipe2" data-dtspipe="'+esc(x.id)+'">'+(sc.hired ? '✅ '+esc(t('On staff — in the GP app'))
      : '👔 '+esc(t('Staff application'))+' · '+esc(t(DTS_STAGE_WORD[sc.stage]||sc.stage))+(sc.archived ? ' · '+esc(t('Closed')) : ''))+'</div>';
  }
  if(!(x.graduated && x.potentialStaff)) return '';
  return '<div class="dtsPipe2"><button class="btn small ghost" data-dtstostaff="'+esc(x.id)+'">➡️ '+esc(t('Start their staff application'))+'</button></div>';
}
/* ---- Lectures ---- */
function dtsLectFormHtml_(f){
  return '<div class="card" id="dtsLectForm"><h3 style="margin-top:0">'+esc(f.id ? t('Edit the lecture') : t('Add a topic'))+'</h3>'+
    '<label class="f" for="dl_topic">'+esc(t('Topic'))+'</label><input type="text" id="dl_topic" data-dl="topic" maxlength="160" placeholder="'+esc(t('e.g. The Father heart of God'))+'" value="'+esc(f.topic||'')+'">'+
    '<div class="dtsTwo"><div><label class="f" for="dl_date">'+esc(t('From'))+'</label><input type="date" id="dl_date" data-dl="date" value="'+esc(f.date||'')+'"></div>'+
    '<div><label class="f" for="dl_end">'+esc(t('To (optional)'))+'</label><input type="date" id="dl_end" data-dl="end" value="'+esc(f.end||'')+'"></div></div>'+
    '<label class="f" for="dl_finder">'+esc(t('Who is finding the speaker'))+'</label>'+dtsStaffSelectHtml_('dl_finder', f.finder, 'data-dl="finder"')+
    '<label class="f" for="dl_speaker">'+esc(t('Speaker'))+'</label><input type="text" id="dl_speaker" data-dl="speaker" maxlength="120" value="'+esc(f.speaker||'')+'">'+
    '<label class="f" for="dl_from">'+esc(t('Where they are from'))+'</label><input type="text" id="dl_from" data-dl="from" maxlength="160" placeholder="'+esc(t('e.g. YWAM Phnom Penh, a church in Battambang'))+'" value="'+esc(f.from||'')+'">'+
    '<label class="f" for="dl_contact">'+esc(t('How to reach them'))+'</label><input type="text" id="dl_contact" data-dl="contact" maxlength="160" placeholder="'+esc(t('Phone, email or Telegram'))+'" value="'+esc(f.contact||'')+'">'+
    '<div class="dtsTwo"><div><label class="f" for="dl_translator">'+esc(t('Translator'))+'</label><input type="text" id="dl_translator" data-dl="translator" maxlength="120" list="dtsStaffNames" value="'+esc(f.translator||'')+'"></div>'+
    '<div><label class="f" for="dl_mc">'+esc(t('MC'))+'</label><input type="text" id="dl_mc" data-dl="mc" maxlength="120" list="dtsStaffNames" value="'+esc(f.mc||'')+'"></div></div>'+dtsStaffDatalist_()+
    '<label class="dtsConf"><input type="checkbox" id="dl_confirmed"'+(f.confirmed?' checked':'')+'> '+esc(t('Confirmed — they are coming'))+'</label>'+
    '<label class="f" for="dl_notes">'+esc(t('Notes'))+'</label><textarea id="dl_notes" data-dl="notes" rows="3" maxlength="2000" placeholder="'+esc(t('Travel, where they stay, what they need…'))+'">'+esc(f.notes||'')+'</textarea>'+
    '<label class="f">'+esc(t('What God did (after the week)'))+'</label>'+dtsFruitInputs_('data-dlf', f.fruit||{})+
    '<div class="dtsBtns"><button class="btn small" id="dtsLectSave"'+(S.dtsBusy?' disabled':'')+'>'+esc(S.dtsBusy ? t('Saving…') : t('Save'))+'</button><button class="btn ghost small" id="dtsLectCancel">'+esc(t('Cancel'))+'</button>'+
    (f.id ? '<button class="linkbtn danger" id="dtsLectDel" style="width:auto">'+esc(t('Delete'))+'</button>' : '')+'</div></div>';
}
/* ---- the four numbers: inputs and a line ---- */
function dtsFruitInputs_(attr, f, prefix){
  return '<div class="dtsFruitIn">'+DTS_FRUIT_M.map(function(m){
    return '<label class="dtsPastBox"><span>'+m[2]+' '+esc(t(m[1]))+'</span><input type="number" min="0" inputmode="numeric" '+attr+'="'+(prefix||'')+m[3]+'" value="'+esc(f[m[3]] ? String(f[m[3]]) : '')+'"></label>'; }).join('')+'</div>';
}
function dtsFruitLine_(f){
  f=f||{};
  return DTS_FRUIT_M.filter(function(m){ return f[m[3]]; }).map(function(m){ return m[2]+' '+f[m[3]]; }).join('  ');
}
function dtsFruitSum_(reports){
  var s={}; (reports||[]).forEach(function(r){ Object.keys(r.fruit||{}).forEach(function(k){ s[k]=(s[k]||0)+(Number(r.fruit[k])||0); }); }); return s;
}
/* ---- loading and the taps ---- */
function dtsApply_(d){
  if(!(d && d.ok)) return false;
  S.dts=d; S.dtsErr='';
  // the Numbers tab reads the same figures (another ministry's lives in S.oversee)
  var mine=S.me.dept==='Leadership Development' && S.me.ministry===d.ministry;
  if(!mine && d.data) S.oversee[d.ministry]=d.data;
  return true;
}
function dtsLoad_(){
  if(S.dtsLoading) return;
  S.dtsLoading=true; S.dtsErr='';
  run('dtsBoard',[S.auth.user,S.auth.pin],function(d){
    S.dtsLoading=false;
    if(!dtsApply_(d)){ S.dtsErr = d && d.err==='not_authorized' ? dt_(t('Only GPDTS’s team can open this.')) : (d && d.err) || t('The server answered without the school.'); S.ovError[S.mmBrowseMinistry]=S.dtsErr; }
    render();
  }, function(e){ S.dtsLoading=false; S.dtsErr=(e && e.message) || t('Connection problem — try again.'); render(); });
}
function dtsMark_(ids, marks, msg){
  S.dtsBusy=true;
  run('dtsMark',[S.auth.user,S.auth.pin,ids,marks],function(d){
    S.dtsBusy=false;
    if(dtsApply_(d)){ S.dtsSel={}; showMsg(msg); } else showMsg(d && d.err==='future' ? t('That day hasn’t come yet.') : t('Could not save'));
    render();
  }, function(){ S.dtsBusy=false; showMsg(t('Connection problem — try again.')); render(); });
}
function dtsKeepLect_(){
  var f=S.dtsLect; if(!f) return;
  document.querySelectorAll('[data-dl]').forEach(function(el){ f[el.getAttribute('data-dl')]=el.value; });
  var c=document.getElementById('dl_confirmed'); if(c) f.confirmed=c.checked;
  f.fruit=f.fruit||{};
  document.querySelectorAll('[data-dlf]').forEach(function(el){ f.fruit[el.getAttribute('data-dlf')]=el.value; });
}
function dtsKeepPast_(){
  var f=S.dtsPastEdit; if(!f) return;
  var y=document.getElementById('dp_year'); if(y) f.year=y.value;
  var n=document.getElementById('dp_notes'); if(n) f.notes=n.value;
  document.querySelectorAll('[data-dpv]').forEach(function(el){ f.values[el.getAttribute('data-dpv')]=el.value; });
}
/* after a lecture or report changes the numbers, the board (with this year's rows) again */
function dtsRefresh_(){ run('dtsBoard',[S.auth.user,S.auth.pin],function(d){ if(dtsApply_(d)) render(); }); }
/* the board was loaded once a visit, so an advance the Finances office added or settled in the finance tool (another
   page) never showed until the app was opened again (Dec 2026). Now it is asked again, quietly, each time GPDTS's page is
   come back to, and when the app comes back to the front on it (that at most every DTS_FRESH_MS). */
var DTS_FRESH_MS=15000, _dtsHere=false, _dtsAt=0;
function dtsFreshen_(now){
  if(!S.dts || S.dtsLoading || (!now && Date.now()-_dtsAt<DTS_FRESH_MS)) return;
  _dtsAt=Date.now(); dtsRefresh_();
}
document.addEventListener('visibilitychange',function(){
  if(document.visibilityState!=='visible' || !_dtsHere) return;
  var a=document.activeElement; if(a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)) return;
  dtsFreshen_();
});
function bindDts_(){
  if(S.view==='ministry' && isDtsMinistry_(S.mmBrowseDept, S.mmBrowseMinistry)) dtsSwap_(S.mmBrowseMinistry);
  if(S.view!=='ministry' || !isDtsMinistry_(S.mmBrowseDept, S.mmBrowseMinistry)){ _dtsHere=false; return; }
  if(!_dtsHere){ _dtsHere=true; dtsFreshen_(true); }
  if(!S.dts && !S.dtsLoading && !S.dtsErr){ _dtsAt=Date.now(); dtsLoad_(); }
  var rt=document.getElementById('dtsRetry'); if(rt) rt.onclick=function(){ S.dtsErr=''; S.ovError[S.mmBrowseMinistry]=''; dtsLoad_(); render(); };
  if(!S.dts) return;
  bindStt_();
  // This school
  document.querySelectorAll('[data-dtssel]').forEach(function(cb){ cb.onchange=function(){ (S.dtsSel=S.dtsSel||{})[cb.getAttribute('data-dtssel')]=cb.checked; render(); }; });
  var all=document.getElementById('dtsSelAll');
  if(all) all.onchange=function(){ S.dtsSel={}; if(all.checked) dtsHereIn_().forEach(function(x){ S.dtsSel[x.id]=true; }); render(); };
  var gd=document.getElementById('dtsGradDate'); if(gd) gd.onchange=function(){ S.dtsGradDate=gd.value; };
  var mg=document.getElementById('dtsMarkGrad');
  if(mg) mg.onclick=function(){
    var ids=Object.keys(S.dtsSel||{}).filter(function(k){ return S.dtsSel[k]; }); if(!ids.length) return;
    var day=(document.getElementById('dtsGradDate')||{}).value||S.dts.today;
    gpTap(); dtsMark_(ids, { graduated:day }, ids.length===1 ? t('Marked graduated 🎓') : gpT('{n} marked graduated 🎓',{n:ids.length}));
    if(typeof gpConfetti==='function') try { gpConfetti(); } catch(e){}
  };
  document.querySelectorAll('[data-dtsungrad]').forEach(function(b){ b.onclick=function(){ dtsMark_([b.getAttribute('data-dtsungrad')], { graduated:'' }, t('Saved')); }; });
  document.querySelectorAll('[data-dtsstaff]').forEach(function(b){ b.onclick=function(){
    var id=b.getAttribute('data-dtsstaff'), x=dtsStudent_(id); if(!x) return;
    gpTap(); dtsMark_([id], { potentialStaff:!x.potentialStaff }, x.potentialStaff ? t('Saved') : t('Marked potential staff ⭐'));
  }; });
  // Lectures
  var la=document.getElementById('dtsLectAdd'); if(la) la.onclick=function(){ S.dtsLect={ date:'', end:'', topic:'', speaker:'', from:'', contact:'', confirmed:false, notes:'', translator:'', mc:'', finder:'', schoolId:S.dtsSchool||'' }; render(); var n=document.getElementById('dl_topic'); if(n) n.focus(); };
  document.querySelectorAll('[data-dtslect]').forEach(function(b){ b.onclick=function(){
    var x=(S.dts.lectures||[]).filter(function(l){ return l.id===b.getAttribute('data-dtslect'); })[0]; if(!x) return;
    S.dtsLect=Object.assign({}, x); if(!S.dtsLect.schoolId) S.dtsLect.schoolId=S.dtsSchool||''; render(); var f=document.getElementById('dtsLectForm'); if(f) f.scrollIntoView({ block:'start', behavior:'smooth' });
  }; });
  document.querySelectorAll('[data-dl]').forEach(function(el){ el.oninput=el.onchange=function(){ if(S.dtsLect) S.dtsLect[el.getAttribute('data-dl')]=el.value; }; });
  var lc=document.getElementById('dtsLectCancel'); if(lc) lc.onclick=function(){ S.dtsLect=null; render(); };
  var ls=document.getElementById('dtsLectSave');
  if(ls) ls.onclick=function(){
    dtsKeepLect_(); var f=S.dtsLect;
    if(!String(f.topic||'').trim() && !String(f.speaker||'').trim()){ showMsg(t('Add a topic or a speaker.')); return; }
    if(!f.date && !String(f.topic||'').trim()){ showMsg(t('Pick the day first.')); return; }
    S.dtsBusy=true; render();
    run('dtsSaveLecture',[S.auth.user,S.auth.pin,f],function(d){
      S.dtsBusy=false;
      if(d && d.ok){ S.dts.lectures=d.lectures; S.dtsLect=null; showMsg(t('Saved')); dtsRefresh_(); } else showMsg(t('Could not save'));
      render();
    }, function(){ S.dtsBusy=false; showMsg(t('Connection problem — try again.')); render(); });
  };
  var ld=document.getElementById('dtsLectDel');
  if(ld) ld.onclick=function(){
    if(!S.dtsLect || !gpAsk_(t('Delete this lecture?'))) return;
    run('dtsDeleteLecture',[S.auth.user,S.auth.pin,S.dtsLect.id],function(d){
      if(d && d.ok){ S.dts.lectures=d.lectures; S.dtsLect=null; showMsg(t('Deleted')); } else showMsg(t('Could not delete'));
      render();
    });
  };
  var pt=document.getElementById('dtsPastToggle'); if(pt) pt.onclick=function(){ S.dtsShowPast=!S.dtsShowPast; };
  document.querySelectorAll('[data-dlf]').forEach(function(el){ el.oninput=function(){ if(S.dtsLect){ S.dtsLect.fruit=S.dtsLect.fruit||{}; S.dtsLect.fruit[el.getAttribute('data-dlf')]=el.value; } }; });
  // the staff pipeline
  document.querySelectorAll('[data-dtstostaff]').forEach(function(b){ b.onclick=function(){
    var id=b.getAttribute('data-dtstostaff'), x=dtsStudent_(id); if(!x) return;
    if(!gpAsk_(gpT('Start {name}’s staff application? Their portal sign-in will open the staff application, and HR takes it from there.',{name:x.name}))) return;
    S.dtsBusy=true; b.disabled=true;
    run('dtsToStaff',[S.auth.user,S.auth.pin,[id]],function(d){
      S.dtsBusy=false;
      if(dtsApply_(d)) showMsg(d.moved ? t('Their staff application has started 👔') : t('Nothing to move — they need to be graduated and potential staff.'));
      else showMsg(t('Could not save'));
      render();
    }, function(){ S.dtsBusy=false; showMsg(t('Connection problem — try again.')); render(); });
  }; });
  // the year view and past years
  document.querySelectorAll('[data-dtsyear]').forEach(function(b){ b.onclick=function(){ S.dtsYear=b.getAttribute('data-dtsyear'); S.dtsPastEdit=null; render(); }; });
  var pa=document.getElementById('dtsPastAdd'); if(pa) pa.onclick=function(){ S.dtsPastEdit={ year:'', values:{}, notes:'' }; render(); var y=document.getElementById('dp_year'); if(y) y.focus(); };
  var pe=document.getElementById('dtsPastEditBtn'); if(pe) pe.onclick=function(){ var y=pe.getAttribute('data-dtspastedit'), p=(S.dts.past||{})[y]||{}; S.dtsPastEdit={ year:y, fixed:true, values:Object.assign({}, p.values||{}), notes:p.notes||'' }; render(); };
  var pc=document.getElementById('dtsPastCancel'); if(pc) pc.onclick=function(){ S.dtsPastEdit=null; render(); };
  var savePast=function(values){
    dtsKeepPast_(); var f=S.dtsPastEdit, y=Number(f.year);
    if(!(y>=2000 && y<Number(S.dts.year))){ showMsg(t('Pick a year before this one.')); return; }
    S.dtsBusy=true; render();
    run('dtsSavePast',[S.auth.user,S.auth.pin,y,values===null ? null : f.values,f.notes],function(d){
      S.dtsBusy=false;
      if(d && d.ok){ S.dts.past=d.past; S.dtsPastEdit=null; S.dtsYear=values===null ? String(S.dts.year) : String(y); showMsg(values===null ? t('Deleted') : t('Saved')); }
      else showMsg(t('Could not save'));
      render();
    }, function(){ S.dtsBusy=false; showMsg(t('Connection problem — try again.')); render(); });
  };
  var ps=document.getElementById('dtsPastSave'); if(ps) ps.onclick=function(){ savePast(); };
  var pd=document.getElementById('dtsPastDel'); if(pd) pd.onclick=function(){ if(gpAsk_(t('Delete this year’s numbers?'))) savePast(null); };
  bindDtsDb_();
  bindDtsFin_();
  gpSelSearch_(document.getElementById('main'));
}

/* ==================== Database (Nov 2026, Andrew) ====================
   One school at a time: year chips, then that year's schools ("January DTS"), the one coming up chosen
   by default. Under it four parts — Lectures (Speaker schedule · Students · Events · School policy),
   Outreach, Responsibilities, Resources — each showing only that school's things. */
/* The Database opens on a page of tiles, one per part, each saying where things stand (Nov 2026,
   Uriah: "make it easier to use — it's still a bit overwhelming"): one level of choosing, not tabs
   inside tabs. Andrew's grouping is kept in the order — the lecture parts first, then outreach,
   responsibilities and resources. */
var DTS_SECS=[['speakers','🎤','Speaker schedule'],['students','🎓','Students'],['fees','💰','Lecture fees'],['events','📅','Events'],['out','🌏','Outreach'],['resp','📋','Responsibilities'],['res','📚','Resources'],['policy','📜','School policy']];
var DTS_REACH=[['male','Males reached'],['female','Females reached'],['salvations','Salvations'],['healings','Healings'],['gospel','Heard the gospel']];
var DTS_REACH_KEY={ salvations:'salvations', healings:'healings', gospel:'gospel' };
var DTS_PHASE_WEEKS={ short:2, long:8 };
var DTS_COL_WORD={ applied:'Applied', accepted:'Accepted', arrived:'Here now', graduated:'Graduated' };
function dtsAddDays_(iso, n){ var d=new Date(iso+'T00:00:00Z'); d.setUTCDate(d.getUTCDate()+n); return d.toISOString().slice(0,10); }
function dtsDb_(){ return (S.dts && S.dts.db) || { schools:[], events:[], resp:[], resources:[], teams:[], policy:'' }; }
function dtsStaff_(){ return (S.roster||[]).filter(function(r){ return r && r.campus===S.me.campus; }).slice().sort(function(a,b){ return String(a.name).localeCompare(String(b.name)); }); }
function dtsStaffName_(id){ var p=personOf(id); return p ? p.name : ''; }
function dtsStaffSelectHtml_(id, cur, attr){
  return '<select id="'+id+'" '+(attr||'')+'><option value="">'+esc(t('— nobody yet —'))+'</option>'+dtsStaff_().map(function(r){ return '<option value="'+esc(r.id)+'"'+(cur===r.id?' selected':'')+'>'+esc(r.name)+'</option>'; }).join('')+'</select>';
}
function dtsStaffDatalist_(){ return '<datalist id="dtsStaffNames">'+dtsStaff_().map(function(r){ return '<option value="'+esc(r.name)+'">'; }).join('')+'</datalist>'; }
/* staff to tick (leaders, who holds a responsibility): a fold that says who is ticked */
function dtsPeopleChecks_(attr, chosen, label, fold){
  chosen=chosen||[];
  var names=chosen.map(dtsStaffName_).filter(Boolean);
  return '<details class="dtsPick"'+(fold ? ' data-dtfold="'+fold+'"'+(dtsFoldOpen_(fold)?' open':'') : '')+'><summary>'+esc(names.length ? names.join(', ') : label)+'</summary><div class="dtsPickList">'+
    dtsStaff_().map(function(r){ return '<label class="dtsPickRow"><input type="checkbox" '+attr+' value="'+esc(r.id)+'"'+(chosen.indexOf(r.id)>-1?' checked':'')+'> '+esc(r.name)+'</label>'; }).join('')+'</div></details>';
}
function dtsSchoolName_(s){ return s ? s.year+' · '+s.name : ''; }
function dtsSchoolWhen_(s){ return [fmtDayShort_(s.from), fmtDayShort_(s.to)].filter(Boolean).join(' – '); }
/* the school on show: the one picked, else the next one still to finish, else the latest */
function dtsCurSchool_(){
  var list=dtsDb_().schools||[], today=(S.dts && S.dts.today)||todayStr();
  var hit=list.filter(function(s){ return s.id===S.dtsSchool; })[0];
  if(!hit) hit=list.filter(function(s){ return (s.to || dtsAddDays_((s.from||s.year+'-01-01'), 200))>=today; })[0] || list[list.length-1] || null;
  S.dtsSchool=hit ? hit.id : '';
  return hit;
}
function dtsIn_(list){ var id=S.dtsSchool; return (list||[]).filter(function(x){ return x && x.schoolId===id; }); }
function dtsStudents_(){ return dtsIn_((S.dts && S.dts.students)||[]); }
function dtsStudent_(id){ return ((S.dts && S.dts.students)||[]).filter(function(x){ return x.id===id; })[0] || null; }
function dtsHereIn_(){ return dtsStudents_().filter(function(x){ return x.column==='arrived' || (x.arrived && !x.archived); }); }
/* a lecture is in the school it was put in; one from before schools existed, in the school of its year */
function dtsLectsIn_(sch){
  var all=(S.dts && S.dts.lectures)||[], ids=(dtsDb_().schools||[]).map(function(s){ return s.id; });
  return all.filter(function(l){ return l.schoolId ? l.schoolId===sch.id : (ids.length && l.date && Number(l.date.slice(0,4))===Number(sch.year)); });
}
function dtsDbHtml_(d){
  return dtsPortalBarHtml_(d)+dtsDbBodyHtml_(d);
}
function dtsDbBodyHtml_(d){
  var db=dtsDb_(), sch=dtsCurSchool_();
  var years=[]; (db.schools||[]).forEach(function(s){ if(years.indexOf(String(s.year))===-1) years.push(String(s.year)); });
  var yr=S.dtsDbYear && years.indexOf(S.dtsDbYear)>-1 ? S.dtsDbYear : (sch ? String(sch.year) : '');
  if(sch && String(sch.year)!==yr){ var first=(db.schools||[]).filter(function(s){ return String(s.year)===yr; })[0]; if(first){ S.dtsSchool=first.id; sch=first; } }
  var h='';
  if(!sch){
    /* no school yet: say what one is, and the one way to start */
    h+='<div class="card" id="dtsSchoolPick"><h3 style="margin-top:0">🏫 '+esc(t('Which school'))+'</h3>';
    h+=S.dtsSchoolEdit ? dtsSchoolFormHtml_(S.dtsSchoolEdit) :
      '<p class="sub" style="margin:0 0 8px">'+esc(dt_(t('Start with the school: its year and name, like 2027 · January DTS. Its lectures, students, events, outreach, responsibilities and resources all sit under it.')))+'</p><button class="btn small" id="dtsSchoolAdd">＋ '+esc(t('Add the school'))+'</button>';
    return h+'</div>'+(sttStudents_() ? dtsDueHtml_(d) : '');
  }
  /* the school, on one line; the picker only when asked for */
  var picking=S.dtsPickOpen || S.dtsSchoolEdit;
  h+='<div class="dtsSchoolBar" id="dtsSchoolPick"><div class="dtsSchoolLine" id="dtsSchoolLine"><span class="dtsSchoolIc" aria-hidden="true">🏫</span><span class="dtsSchoolTxt"><b>'+esc(dtsSchoolName_(sch))+'</b>'+
    (dtsSchoolWhen_(sch) ? '<span class="rowSub">'+esc(dtsSchoolWhen_(sch))+'</span>' : '')+'</span>'+
    '<button class="btn small ghost" id="dtsSchoolChange" aria-expanded="'+(picking?'true':'false')+'">'+esc(picking ? t('Done') : t('Change'))+'</button></div>';
  if(picking){
    h+='<div class="dtsPicker">'+(years.length>1 ? '<div class="chips" id="dtsDbYears">'+years.map(function(y){ return '<button class="chip'+(y===yr?' on':'')+'" data-dtsdbyear="'+esc(y)+'">'+esc(y)+'</button>'; }).join('')+'</div>' : '')+
      '<div class="chips" id="dtsDbSchools">'+(db.schools||[]).filter(function(s){ return String(s.year)===yr; }).map(function(s){ return '<button class="chip'+(s.id===sch.id?' on':'')+'" data-dtsschool="'+esc(s.id)+'">'+esc(s.name)+'</button>'; }).join('')+'</div>'+
      (S.dtsSchoolEdit ? dtsSchoolFormHtml_(S.dtsSchoolEdit) :
        '<div class="dtsBtns"><button class="btn small ghost" id="dtsSchoolEditBtn">✏️ '+esc(gpT('Edit {school}',{school:sch.name}))+'</button><button class="btn small ghost" id="dtsSchoolAdd">＋ '+esc(t('New school'))+'</button></div>')+'</div>';
  }
  h+='</div>';
  var sec=S.dtsSec||'';
  if(!sec) return h+dtsHomeHtml_(d, sch)+(sttStudents_() ? dtsDueHtml_(d) : '');
  var meta=DTS_SECS.filter(function(x){ return x[0]===sec; })[0]||DTS_SECS[0];
  h+='<div class="dtsPageHead"><button class="dtsBack" id="dtsHome">← '+esc(t('Back'))+'</button><h2 class="dtsPageTitle">'+meta[1]+' '+esc(t(meta[2]))+'</h2></div>';
  if(sec==='out') return h+dtsOutSecHtml_(d, sch);
  if(sec==='resp') return h+dtsRespHtml_(sch);
  if(sec==='res') return h+dtsResHtml_(sch);
  if(sec==='students') return h+(S.dtsStu ? dtsStuHtml_(dtsStudent_(S.dtsStu), sch) : dtsStudentsHtml_(d, sch));
  if(sec==='events') return h+dtsEventsHtml_(d, sch);
  if(sec==='fees') return h+dtsFeesHtml_(d, sch);
  if(sec==='policy') return h+dtsPolicyHtml_();
  return h+dtsSpeakersHtml_(d, sch);
}
/* one tile per part, each with the one line that says where it stands */
function dtsHomeHtml_(d, sch){
  var db=dtsDb_(), today=d.today||todayStr();
  var lects=dtsLectsIn_(sch), need=lects.filter(function(l){ return !l.speaker; }).length;
  var studs=dtsStudents_(), here=studs.filter(function(x){ return x.column==='arrived'; }).length;
  var evs=dtsIn_(db.events), next=evs.filter(function(e){ return (e.end||e.date)>=today; })[0];
  var teams=dtsIn_(db.teams), onTeam={}; teams.forEach(function(tm){ ['short','long'].forEach(function(k){ ((tm[k]||{}).students||[]).forEach(function(id){ onTeam[id]=1; }); }); });
  var free=studs.filter(function(x){ return !onTeam[x.id]; }).length;
  var resp=dtsIn_(db.resp), open=resp.filter(function(r){ return !r.done; }).length;
  var res=dtsIn_(db.resources).length;
  var rules=String(db.policy||'').split(/\r?\n/).filter(function(l){ return /^\s*\d+[.)]\s/.test(l); }).length;
  var line={
    speakers: !lects.length ? [t('No topics yet'), ''] : need ? [gpT('{n} need a speaker',{n:need}), 'warn'] : [gpT('{n} topics · every one has a speaker',{n:lects.length}), 'ok'],
    /* only the students accepted (Nov 2026, Andrew: "only show the number of students that has been accepted") */
    students: (function(){ var acc=studs.filter(function(x){ return ['accepted','arrived','graduated'].indexOf(x.column)>-1; }).length;
      return !studs.length ? [t('No applications yet'), ''] : !acc ? [t('Nobody accepted yet'), ''] : [gpT('{n} accepted',{n:acc})+(here ? ' · '+gpT('{n} here now',{n:here}) : ''), '']; })(),
    fees: (function(){ var f=dtsFees_(studs), n=f.A+f.B+f.C+f.unknown; return !n ? [t('Nobody accepted yet'), ''] : [gpT('{money} · {n} accepted',{money:dtsMoney_(f.total), n:n})+(f.unknown ? ' · '+gpT('{n} country not known',{n:f.unknown}) : ''), f.unknown ? 'warn' : '']; })(),
    events: next ? [gpT('Next: {what} · {when}',{what:next.title, when:fmtDayShort_(next.date)}), ''] : [t('Nothing coming up'), ''],
    out: !teams.length ? [t('No teams yet'), ''] : [gpT('{n} teams',{n:teams.length})+(free && studs.length ? ' · '+gpT('{n} not on a team yet',{n:free}) : ''), free && studs.length ? 'warn' : ''],
    resp: !resp.length ? [t('Nothing here yet.'), ''] : open ? [gpT('{n} still to do',{n:open}), 'warn'] : [t('All done'), 'ok'],
    res: [res ? gpT('{n} saved',{n:res}) : t('Nothing here yet.'), ''],
    policy: [gpT('{n} rules',{n:rules}), '']
  };
  return '<div class="dtsHome" id="dtsHome0">'+DTS_SECS.filter(function(x){ return sttStudents_() || (x[0]!=='students' && x[0]!=='fees'); }).map(function(x){
    var l=line[x[0]]||['',''];
    return '<button class="dtsTile" data-dtssec="'+x[0]+'"><span class="dtsTileIc" aria-hidden="true">'+x[1]+'</span><span class="dtsTileTxt"><b>'+esc(t(x[2]))+'</b>'+
      '<span class="dtsTileLine'+(l[1]?' '+l[1]:'')+'">'+esc(l[0])+'</span></span><span class="dtsTileGo" aria-hidden="true">›</span></button>';
  }).join('')+'</div>';
}
function dtsSchoolFormHtml_(f){
  return '<div id="dtsSchoolForm" class="dtsForm"><div class="dtsTwo"><div><label class="f" for="ds_year">'+esc(t('Year'))+'</label><input type="number" id="ds_year" data-ds="year" min="2000" max="2100" value="'+esc(f.year||'')+'"></div>'+
    '<div><label class="f" for="ds_name">'+esc(t('Name'))+'</label><input type="text" id="ds_name" data-ds="name" maxlength="80" placeholder="'+esc(dt_(t('e.g. January DTS')))+'" value="'+esc(f.name||'')+'"></div></div>'+
    '<div class="dtsTwo"><div><label class="f" for="ds_from">'+esc(t('Starts'))+'</label><input type="date" id="ds_from" data-ds="from" value="'+esc(f.from||'')+'"></div>'+
    '<div><label class="f" for="ds_to">'+esc(t('Ends'))+'</label><input type="date" id="ds_to" data-ds="to" value="'+esc(f.to||'')+'"></div></div>'+
    '<p class="hint" style="margin:6px 0 0">'+esc(t('Students who applied before it starts are put in it by themselves — you can move anyone.'))+'</p>'+
    '<div class="dtsBtns"><button class="btn small" id="dtsSchoolSave"'+(S.dtsBusy?' disabled':'')+'>'+esc(S.dtsBusy ? t('Saving…') : t('Save'))+'</button><button class="btn ghost small" id="dtsSchoolCancel">'+esc(t('Cancel'))+'</button>'+
    (f.id ? '<button class="linkbtn danger" id="dtsSchoolDel" style="width:auto">'+esc(t('Delete'))+'</button>' : '')+'</div></div>';
}
function dtsSpeakersHtml_(d, sch){
  var list=dtsLectsIn_(sch), today=d.today||todayStr(), only=S.dtsNeed;
  var need=list.filter(function(l){ return !l.speaker; });
  var h='';
  if(S.dtsLect) h+=dtsLectFormHtml_(S.dtsLect);
  else h+='<button class="btn small dtsAdd" id="dtsLectAdd">＋ '+esc(t('Add a topic'))+'</button>';
  var rows=only ? need : list;
  h+='<div class="card" id="dtsSpeakers">'+(!list.length ? '' :
    '<div class="chips"><button class="chip'+(only?'':' on')+'" data-dtsneed="0">'+esc(gpT('All ({n})',{n:list.length}))+'</button><button class="chip'+(only?' on':'')+'" data-dtsneed="1">'+esc(gpT('Speaker needed ({n})',{n:need.length}))+'</button></div>');
  if(!rows.length) h+='<p class="sub" style="margin:0">'+esc(only ? t('Every topic has a speaker.') : t('No topics yet. Add each week’s topic — and who is finding its speaker, if there isn’t one yet.'))+'</p>';
  else h+='<div class="dtsTblWrap"><table class="dtsTbl" id="dtsSpeakTbl"><thead><tr><th>'+esc(t('Dates'))+'</th><th>'+esc(t('Topic'))+'</th><th>'+esc(t('Speaker'))+'</th><th>'+esc(t('Translator'))+'</th><th>'+esc(t('MC'))+'</th></tr></thead><tbody>'+
    rows.map(function(x){
      var when=x.date ? fmtDayShort_(x.date)+(x.end && x.end!==x.date ? ' – '+fmtDayShort_(x.end) : '') : t('Dates to come');
      var past=(x.end||x.date) && (x.end||x.date)<today;
      var spk='<div>'+(x.speaker ? esc(x.speaker)+(x.confirmed ? ' ✅' : ' <span class="hint">⏳</span>') :
        '<span class="dtsNeed">'+esc(t('Speaker needed'))+'</span><span class="rowSub">'+esc(x.finder ? gpT('{name} is finding one',{name:dtsStaffName_(x.finder)||'—'}) : t('Nobody is finding one yet'))+'</span>')+'</div>';
      /* data-l: on a phone each row is a small card, every cell with its label (teams.css) */
      return '<tr class="'+(past?'past':'')+'" data-dtslect="'+esc(x.id)+'" tabindex="0"><td class="dtsWhen" data-l="'+esc(t('Dates'))+'">'+esc(when)+'</td><td data-l="'+esc(t('Topic'))+'"><b>'+esc(x.topic||'—')+'</b></td><td data-l="'+esc(t('Speaker'))+'">'+spk+'</td><td data-l="'+esc(t('Translator'))+'">'+esc(x.translator||'—')+'</td><td data-l="'+esc(t('MC'))+'">'+esc(x.mc||'—')+'</td></tr>';
    }).join('')+'</tbody></table></div><p class="hint" style="margin:6px 0 0">'+esc(t('Tap a row to change it. ✅ the speaker has said yes; ⏳ not yet.'))+'</p>';
  h+='</div>';
  return h;
}
/* ---- Lecture fees (Nov 2026, Andrew: "for our finance team and the DTS team to get more clarity and
   collaboration in setting clear and accountable budget and finances"). The lecture phase is a fixed price
   by the country a student is from — A, B or C (the server's list, DTS_FEE_LIST in api.js) — and the total
   is every student accepted for this school, from the portal. Nothing to type; it moves as students are
   accepted. The Finances office sees the same on its dashboard (finDtsHtml_). ---- */
var DTS_FEE_COLS=['accepted','arrived','graduated'];
function dtsMoney_(n){ return '$'+Math.round(Number(n)||0).toLocaleString('en-US'); }
function dtsFeePrice_(cat){ var p=(S.dts && S.dts.fees) || {}; return Number(p[cat])||0; }
function dtsFees_(list){
  var f={ A:0, B:0, C:0, unknown:0, total:0, applying:0, ifAll:0 };
  (list||[]).forEach(function(x){
    var p=dtsFeePrice_(x.feeCat);
    if(DTS_FEE_COLS.indexOf(x.column)>-1){ if(x.feeCat) f[x.feeCat]++; else f.unknown++; f.total+=p; f.ifAll+=p; }
    else if(x.column==='applied' && !x.archived){ f.applying++; f.ifAll+=p; }
  });
  return f;
}
function dtsFeesHtml_(d, sch){
  var list=dtsStudents_(), f=dtsFees_(list), acc=list.filter(function(x){ return DTS_FEE_COLS.indexOf(x.column)>-1; });
  var n=f.A+f.B+f.C+f.unknown;
  var h='<div class="card" id="dtsFees"><h3 style="margin-top:0">💰 '+esc(gpT('Lecture phase — {school}',{school:dtsSchoolName_(sch)}))+'</h3>'+
    '<div class="dtsFeeTotal"><span class="dtsFeeBig" id="dtsFeeTotal">'+esc(dtsMoney_(f.total))+'</span><span class="sub">'+esc(gpT('{n} students accepted',{n:n}))+'</span></div>'+
    '<div class="dtsTblWrap"><table class="dtsFeeTbl" id="dtsFeeTbl"><thead><tr><th>'+esc(t('Category'))+'</th><th>'+esc(t('Students'))+'</th><th>'+esc(t('Price each'))+'</th><th>'+esc(t('Total'))+'</th></tr></thead><tbody>'+
    ['A','B','C'].map(function(c){ var p=dtsFeePrice_(c);
      return '<tr data-dtsfeecat="'+c+'"><td><span class="dtsCat cat'+c+'">'+c+'</span></td><td>'+f[c]+'</td><td>'+esc(dtsMoney_(p))+'</td><td><b>'+esc(dtsMoney_(f[c]*p))+'</b></td></tr>'; }).join('')+
    (f.unknown ? '<tr class="warn" data-dtsfeecat="unknown"><td>'+esc(t('Country not known'))+'</td><td>'+f.unknown+'</td><td>—</td><td>—</td></tr>' : '')+
    '</tbody><tfoot><tr><td>'+esc(t('Total'))+'</td><td>'+n+'</td><td></td><td><b>'+esc(dtsMoney_(f.total))+'</b></td></tr></tfoot></table></div>'+
    (f.applying ? '<p class="hint" style="margin:8px 0 0" id="dtsFeeIfAll">'+esc(gpT('{n} more have applied and are waiting. If they are all accepted: {money}.',{n:f.applying, money:dtsMoney_(f.ifAll)}))+'</p>' : '')+
    '<p class="hint" style="margin:8px 0 0">'+esc(sttOn_() ? t('Counted from the portal: every student accepted for this school, at the price for the country they are from. It changes by itself as students are accepted.') : t('Counted from the portal: every student accepted for this school — accepted, getting ready, here or graduated — at the price for the country they are from (A, B or C). It changes by itself as students are accepted. The Finances office sees the same on its dashboard.'))+(sttOn_() ? '</p><p style="margin:8px 0 0">'+sttPricesHtml_() : '')+'</p></div>';
  if(f.unknown) h+='<div class="card dtsFeeWarn" id="dtsFeeUnknown"><p class="sub" style="margin:0">⚠️ '+esc(t('These students’ country isn’t on the A/B/C list, so their fee isn’t counted yet. Fix the country on their record in the portal.'))+'</p>'+
    acc.filter(function(x){ return !x.feeCat; }).map(function(x){
      var row='<b>'+esc(x.name)+'</b><span class="rowSub">'+esc(x.country || t('No country given'))+'</span>';
      return d.portal ? '<a class="dtsFeeRow" href="portal.html?open='+encodeURIComponent(x.id)+'">'+row+'</a>' : '<div class="dtsFeeRow">'+row+'</div>';
    }).join('')+'</div>';
  if(acc.length) h+='<div class="card" id="dtsFeeWho"><h3 style="margin-top:0">🎓 '+esc(t('Who is counted'))+'</h3>'+
    ['A','B','C'].filter(function(c){ return f[c]; }).map(function(c){
      return '<div class="dtsGroupH"><span class="dtsCat cat'+c+'">'+c+'</span> '+esc(f[c]+' × '+dtsMoney_(dtsFeePrice_(c)))+'</div>'+
        acc.filter(function(x){ return x.feeCat===c; }).map(function(x){
          return '<div class="dtsFeeRow" data-dtsfeestu="'+esc(x.id)+'"><b>'+esc(x.name)+'</b><span class="rowSub">'+esc([x.country || (x.audience==='khmer' ? 'Cambodia' : ''), t(DTS_COL_WORD[x.column]||x.column)].filter(Boolean).join(' · '))+'</span></div>'; }).join('');
    }).join('')+'</div>';
  return h;
}
/* the students: everyone who applied for this school, from the portal */
function dtsStudentsHtml_(d, sch){
  var list=dtsStudents_(), sel=S.dtsSel||(S.dtsSel={}), here=dtsHereIn_();
  Object.keys(sel).forEach(function(id){ if(!here.some(function(x){ return x.id===id; })) delete sel[id]; });
  var nSel=Object.keys(sel).filter(function(k){ return sel[k]; }).length;
  var groups=[['arrived','🏠'],['accepted','✅'],['applied','📝'],['graduated','🎓']];
  var h='<div class="mmGrid">'+groups.map(function(g){ return '<div class="mmTile"><div class="mmTileName">'+g[1]+' '+esc(t(DTS_COL_WORD[g[0]]))+'</div><div class="mmTileNum">'+list.filter(function(x){ return x.column===g[0]; }).length+'</div></div>'; }).join('')+'</div>';
  h+='<div class="card" id="dtsStudents"><h3 style="margin-top:0">🎓 '+esc(gpT('Students — {school}',{school:dtsSchoolName_(sch)}))+'</h3>'+
    '<p class="hint" style="margin:0 0 8px">'+esc(dt_(t('From the portal’s DTS applications. Tap a student for their details and their 1-on-1.')))+'</p>';
  if(!list.length) h+='<p class="sub" style="margin:0">'+esc(t('No applications for this school yet.'))+'</p>';
  /* graduating is for those here: say so when nobody is yet (Nov 2026, Andrew: "I don't see the option to graduate") */
  var accN=list.filter(function(x){ return x.column==='accepted'; }).length;
  if(!here.length && list.length) h+='<p class="hint dtsGradHow" id="dtsGradHow">🎓 '+esc(accN ? gpT('To graduate students, they need to be here first: mark each one Arrived in the portal ({n} accepted, not marked arrived yet). Then tick them here and tap Graduated.',{n:accN}) : t('To graduate students, they need to be here first: mark each one Arrived in the portal. Then tick them here and tap Graduated.'))+
    (d.portal ? ' <a href="'+esc(dtsPortalUrl_(''))+'" target="_blank" rel="noopener">'+esc(dt_(t('Open the DTS list in the portal')))+' ↗</a>' : '')+'</p>';
  if(here.length) h+='<div class="dtsClassBar"><label class="dtsAll"><input type="checkbox" id="dtsSelAll"'+(nSel && nSel===here.length?' checked':'')+'> '+esc(t('Select everyone here'))+'</label>'+
    (nSel ? '<span class="dtsGradBox"><input type="date" id="dtsGradDate" max="'+esc(d.today||todayStr())+'" value="'+esc(S.dtsGradDate||d.today||todayStr())+'">'+
      '<button class="btn small" id="dtsMarkGrad">🎓 '+esc(gpT('Graduated ({n})',{n:nSel}))+'</button></span>' : '<span class="hint">'+esc(t('Tick students to mark them graduated together.'))+'</span>')+'</div>';
  groups.forEach(function(g){
    var rows=list.filter(function(x){ return x.column===g[0]; }); if(!rows.length) return;
    h+='<div class="dtsGroupH">'+g[1]+' '+esc(t(DTS_COL_WORD[g[0]]))+' · '+rows.length+'</div>'+rows.map(function(x){
      var p=dtsStuVal_(x), oo=dtsOoName_(x);
      var tick=g[0]==='arrived' ? '<label class="dtsTick"><input type="checkbox" data-dtssel="'+esc(x.id)+'"'+(sel[x.id]?' checked':'')+' aria-label="'+esc(x.name)+'"></label>' : '';
      return '<div class="dtsStu'+(x.graduated?' grad':'')+'" data-dtsstu="'+esc(x.id)+'">'+tick+'<button class="dtsStuOpen" data-dtsstuopen="'+esc(x.id)+'"><b>'+esc(x.name)+'</b><span class="rowSub">'+
        esc([dtsSexWord_(p.sex), x.audience==='khmer' ? t('Khmer') : (x.country||t('International')), oo ? gpT('1-on-1: {name}',{name:oo}) : t('No 1-on-1 yet')].filter(Boolean).join(' · '))+'</span>'+
        (x.graduated ? '<span class="rowSub dtsGradLine">🎓 '+esc(gpT('Graduated {date}',{date:fmtDayShort_(x.graduated)}))+'</span>' : '')+'</button>'+
        (x.arrived ? '<button class="dtsStaff'+(x.potentialStaff?' on':'')+'" data-dtsstaff="'+esc(x.id)+'" aria-pressed="'+!!x.potentialStaff+'" title="'+esc(t('Potential staff'))+'">⭐ <span>'+esc(t('Potential staff'))+'</span></button>' : '')+
        dtsPipeLine_(x)+'</div>';
    }).join('');
  });
  var loose=((S.dts && S.dts.students)||[]).filter(function(x){ return !x.schoolId; });
  if(loose.length) h+='<details class="dtsPast" id="dtsLoose"><summary>'+esc(gpT('Not in a school yet ({n})',{n:loose.length}))+'</summary>'+loose.map(function(x){
    return '<div class="dtsStu"><button class="dtsStuOpen" data-dtsstuopen="'+esc(x.id)+'"><b>'+esc(x.name)+'</b><span class="rowSub">'+esc(x.applied ? gpT('Applied {date}',{date:fmtDayShort_(x.applied)}) : '')+'</span></button>'+
      '<button class="btn small ghost" data-dtsplace="'+esc(x.id)+'">'+esc(gpT('Put in {school}',{school:dtsSchoolName_(sch)}))+'</button></div>'; }).join('')+'</details>';
  return h+'</div>';
}
/* a student's 1-on-1: GPDTS's own people to tap (its staff, anyone with it as another ministry, its
   leaders — Nov 2026: "only show the DTS staff"), or any name typed in ("and also be able to type in the name") */
function dtsTeamStaff_(){
  var min=(S.dts && S.dts.ministry)||dtsToolMin(S.me && S.me.campus)||'GPDTS', key='Leadership Development|'+min;
  return dtsStaff_().filter(function(r){
    return (r.dept==='Leadership Development' && r.ministry===min) || (r.ministries||[]).indexOf(key)>-1 || (r.leads||[]).indexOf(key)>-1;
  });
}
function dtsOoName_(x){ return x ? (x.oneOnOne ? dtsStaffName_(x.oneOnOne) : (x.oneOnOneName||'')) : ''; }
function dtsOoPickHtml_(x){
  var cur=dtsOoName_(x), team=dtsTeamStaff_();
  var h='<div class="dtsOneOnOne" id="dtsStuOO"><div class="dtsOoHead"><span class="f">🤝 '+esc(t('Their 1-on-1'))+'</span>'+
    (cur ? '<span class="dtsOoNow"><b>'+esc(cur)+'</b> <button class="linkbtn inline" id="dtsOoClear">'+esc(t('Remove'))+'</button></span>' : '<span class="hint">'+esc(t('No 1-on-1 yet'))+'</span>')+'</div>';
  h+= team.length ? '<div class="chips dtsOoChips">'+team.map(function(r){ return '<button class="chip'+(x.oneOnOne===r.id?' on':'')+'" data-dtsoo="'+esc(r.id)+'">'+esc(r.name)+'</button>'; }).join('')+'</div>'
    : '<p class="hint" style="margin:4px 0">'+esc(dt_(t('Nobody is on GPDTS in the app yet — type a name below.')))+'</p>';
  h+='<div class="dtsOoType"><input type="text" id="dtsStuOOName" maxlength="120" placeholder="'+esc(t('Someone else? Type their name'))+'" value="'+esc(S.dtsOoType||'')+'">'+
    '<button class="btn small" id="dtsStuOOSave"'+(S.dtsBusy?' disabled':'')+'>'+esc(t('Save'))+'</button></div></div>';
  return h;
}
function dtsSexWord_(v){ v=String(v||'').toLowerCase(); return /female|ស្រី/.test(v) ? t('Female') : /male|ប្រុស/.test(v) ? t('Male') : ''; }
/* what the school has for a student: what the team typed, else what they wrote in the portal */
function dtsStuVal_(x){ var o={}, pr=(x && x.profile)||{}, po=(x && x.portal)||{}; ['sex','dob','phone','email','guardianName','guardianPhone','pastorName','pastorPhone','church','notes'].forEach(function(k){ o[k]=pr[k]||po[k]||''; }); return o; }
var DTS_STU_FIELDS=[['sex','Sex'],['dob','Date of birth'],['phone','Phone'],['email','Email'],['guardianName','Parent or guardian'],['guardianPhone','Parent or guardian’s phone'],['pastorName','Pastor'],['pastorPhone','Pastor’s phone'],['church','Church']];
function dtsTel_(v){ var d=String(v||'').replace(/[^\d+]/g,''); return d.length>=6 ? '<a href="tel:'+esc(d)+'">'+esc(v)+'</a>' : esc(v); }
function dtsStuHtml_(x, sch){
  var back='';   // the page's own ← Back goes back to the list
  if(!x) return '<div class="card">'+back+'</div>';
  var v=dtsStuVal_(x), ed=S.dtsStuEdit;
  var h='<div class="card" id="dtsStuCard">'+back+'<h2 style="margin:8px 0 2px">'+esc(x.name)+'</h2><p class="sub" style="margin:0 0 10px">'+
    esc([t(DTS_COL_WORD[x.column]||x.column), x.applied ? gpT('Applied {date}',{date:fmtDayShort_(x.applied)}) : '', x.audience==='khmer' ? t('Khmer') : (x.country||'')].filter(Boolean).join(' · '))+'</p>'+
    dtsOoPickHtml_(x);
  if(ed){
    h+='<div id="dtsStuForm">'+DTS_STU_FIELDS.map(function(f){
      return '<label class="f" for="dsp_'+f[0]+'">'+esc(t(f[1]))+'</label><input type="'+(f[0]==='email'?'email':f[0]==='dob'?'text':'text')+'" id="dsp_'+f[0]+'" data-dsp="'+f[0]+'" maxlength="200" value="'+esc(ed[f[0]]||'')+'"'+(x.portal[f[0]] ? ' placeholder="'+esc(x.portal[f[0]])+'"' : '')+'>';
    }).join('')+'<label class="f" for="dsp_notes">'+esc(t('Notes'))+'</label><textarea id="dsp_notes" data-dsp="notes" rows="3" maxlength="2000">'+esc(ed.notes||'')+'</textarea>'+
      '<div class="dtsBtns"><button class="btn small" id="dtsStuSave"'+(S.dtsBusy?' disabled':'')+'>'+esc(S.dtsBusy ? t('Saving…') : t('Save'))+'</button><button class="btn ghost small" id="dtsStuCancel">'+esc(t('Cancel'))+'</button></div></div>';
  } else {
    h+='<div class="dtsKv">'+DTS_STU_FIELDS.map(function(f){
      var val=f[0]==='sex' ? (dtsSexWord_(v.sex)||v.sex) : v[f[0]];
      return '<div class="kv"><b>'+esc(t(f[1]))+'</b><span>'+(val ? (/phone/i.test(f[0]) ? dtsTel_(val) : f[0]==='email' ? '<a href="mailto:'+esc(val)+'">'+esc(val)+'</a>' : esc(val)) : '<i>—</i>')+'</span></div>';
    }).join('')+(v.notes ? '<div class="kv"><b>'+esc(t('Notes'))+'</b><span style="white-space:pre-wrap">'+esc(v.notes)+'</span></div>' : '')+'</div>'+
      '<p class="hint" style="margin:6px 0 0">'+esc(t('From what they wrote in the portal, unless the school changed it here.'))+'</p>'+
      '<div class="dtsBtns"><button class="btn small ghost" id="dtsStuEditBtn">✏️ '+esc(t('Edit details'))+'</button>'+
      (S.dts && S.dts.portal ? '<a class="btn small ghost" href="portal.html?open='+encodeURIComponent(x.id)+'" target="_blank" rel="noopener">🛂 '+esc(t('Open in the portal'))+'</a>' : '')+'</div>';
  }
  var schools=dtsDb_().schools||[];
  h+='<label class="f" for="dtsStuSchool">🏫 '+esc(t('School'))+'</label><select id="dtsStuSchool">'+schools.map(function(s){ return '<option value="'+esc(s.id)+'"'+(x.schoolId===s.id?' selected':'')+'>'+esc(dtsSchoolName_(s))+'</option>'; }).join('')+
    (x.schoolId ? '' : '<option value="" selected>'+esc(t('— not in a school yet —'))+'</option>')+'</select>';
  /* the day they arrive (Nov 2026): SR Hospitality books their bed from it; the weekly schedules offer them from it */
  h+='<label class="f" for="dtsStuArrive">🛬 '+esc(t('Arriving'))+'</label><input type="date" id="dtsStuArrive" value="'+esc(x.arrive||'')+'">'+
    '<p class="hint" style="margin:4px 0 0">'+esc(t('For SR Hospitality’s beds and the weekly schedules. Empty: from the day the school starts.'))+'</p>';
  if(x.arrived) h+='<div class="dtsBtns"><button class="dtsStaff'+(x.potentialStaff?' on':'')+'" data-dtsstaff="'+esc(x.id)+'" aria-pressed="'+!!x.potentialStaff+'">⭐ <span>'+esc(t('Potential staff'))+'</span></button>'+
    (x.graduated ? '<span class="rowSub">🎓 '+esc(gpT('Graduated {date}',{date:fmtDayShort_(x.graduated)}))+' · <button class="linkbtn inline" data-dtsungrad="'+esc(x.id)+'">'+esc(t('Undo'))+'</button></span>' : '')+'</div>'+dtsPipeLine_(x);
  return h+'</div>';
}
/* ---- Events ---- */
function dtsEventsHtml_(d, sch){
  var list=dtsIn_(dtsDb_().events), today=d.today||todayStr(), h='';
  if(S.dtsEv) h+=dtsEventFormHtml_(S.dtsEv);
  else h+='<button class="btn small dtsAdd" id="dtsEvAdd">＋ '+esc(t('Add an event'))+'</button>';
  var up=list.filter(function(e){ return (e.end||e.date)>=today; }), past=list.filter(function(e){ return (e.end||e.date)<today; }).reverse();
  var row=function(e){ return '<button class="dtsLect" data-dtsev="'+esc(e.id)+'"><span class="dtsLectWhen">'+esc(fmtDayShort_(e.date)+(e.end && e.end!==e.date ? ' – '+fmtDayShort_(e.end) : ''))+'</span>'+
    '<span class="dtsLectText"><b>'+esc(e.title)+'</b>'+(e.notes ? '<span class="rowSub">'+esc(e.notes)+'</span>' : '')+'</span></button>'; };
  h+='<div class="card" id="dtsEvents"><h3 style="margin-top:0">📅 '+esc(t('Important dates'))+'</h3>'+(up.length ? up.map(row).join('') : '<p class="sub" style="margin:0">'+esc(t('No events coming up. Add the school’s important dates — arrival, graduation, outreach send-off.'))+'</p>')+
    (past.length ? '<details class="dtsPast"><summary>'+esc(gpT('Earlier ({n})',{n:past.length}))+'</summary>'+past.map(row).join('')+'</details>' : '')+'</div>';
  return h;
}
function dtsEventFormHtml_(f){
  return '<div class="card" id="dtsEvForm"><h3 style="margin-top:0">'+esc(f.id ? t('Edit the event') : t('Add an event'))+'</h3>'+
    '<label class="f" for="de_title">'+esc(t('What'))+'</label><input type="text" id="de_title" data-de="title" maxlength="160" placeholder="'+esc(t('e.g. Students arrive, Graduation'))+'" value="'+esc(f.title||'')+'">'+
    '<div class="dtsTwo"><div><label class="f" for="de_date">'+esc(t('From'))+'</label><input type="date" id="de_date" data-de="date" value="'+esc(f.date||'')+'"></div>'+
    '<div><label class="f" for="de_end">'+esc(t('To (optional)'))+'</label><input type="date" id="de_end" data-de="end" value="'+esc(f.end||'')+'"></div></div>'+
    '<label class="f" for="de_notes">'+esc(t('Notes'))+'</label><textarea id="de_notes" data-de="notes" rows="2" maxlength="1000">'+esc(f.notes||'')+'</textarea>'+
    dtsFormBtns_('dtsEv', f.id)+'</div>';
}
function dtsFormBtns_(p, id){
  return '<div class="dtsBtns"><button class="btn small" id="'+p+'Save"'+(S.dtsBusy?' disabled':'')+'>'+esc(S.dtsBusy ? t('Saving…') : t('Save'))+'</button><button class="btn ghost small" id="'+p+'Cancel">'+esc(t('Cancel'))+'</button>'+
    (id ? '<button class="linkbtn danger" id="'+p+'Del" style="width:auto">'+esc(t('Delete'))+'</button>' : '')+'</div>';
}
/* ---- School policy: numbered headings, "*" lines are points ---- */
function dtsPolicyBody_(text){
  var h='', open=false;
  String(text||'').split(/\r?\n/).forEach(function(line){
    var l=line.trim(); if(!l) return;
    var b=l.match(/^[*•\-]\s*(.*)$/);
    if(b){ if(!open){ h+='<ul>'; open=true; } h+='<li>'+esc(b[1])+'</li>'; return; }
    if(open){ h+='</ul>'; open=false; }
    h+=/^\d+[.)]\s/.test(l) ? '<h4>'+esc(l)+'</h4>' : '<p>'+esc(l)+'</p>';
  });
  return h+(open ? '</ul>' : '');
}
function dtsPolicyHtml_(){
  var db=dtsDb_();
  if(S.dtsPol!==undefined && S.dtsPol!==null) return '<div class="card" id="dtsPolForm"><h3 style="margin-top:0">📜 '+esc(t('School policy'))+'</h3>'+
    '<p class="hint" style="margin:0 0 6px">'+esc(t('A number starts a heading (“3. Participation”); a line starting with * is a point under it.'))+'</p>'+
    '<textarea id="dtsPolText" rows="18" maxlength="8000">'+esc(S.dtsPol)+'</textarea>'+
    '<div class="dtsBtns"><button class="btn small" id="dtsPolSave"'+(S.dtsBusy?' disabled':'')+'>'+esc(S.dtsBusy ? t('Saving…') : t('Save'))+'</button><button class="btn ghost small" id="dtsPolCancel">'+esc(t('Cancel'))+'</button></div></div>';
  return '<div class="card dtsPolicy" id="dtsPolicy"><p class="hint" style="margin:0 0 8px">'+esc(dt_(t('For every DTS on this campus.')))+'</p>'+
    dtsPolicyBody_(db.policy)+'<div class="dtsBtns"><button class="btn small ghost" id="dtsPolEdit">✏️ '+esc(t('Edit the policy'))+'</button></div></div>';
}
/* ---- Outreach: teams, each with a short (2 weeks) and a long (8 weeks) outreach ---- */
function dtsPhaseWeeks_(ph, kind){
  if(ph && ph.from && ph.to && ph.to>=ph.from){ var n=Math.ceil((Date.parse(ph.to)-Date.parse(ph.from))/86400000/7+1/7); return Math.max(1, Math.min(12, n)); }
  return DTS_PHASE_WEEKS[kind];
}
/* the long outreach's locations laid on its weeks: weeks a–b, and their days when the phase has a start */
function dtsStops_(ph, n){
  var at=0;
  return ((ph && ph.stops)||[]).filter(function(s){ return s; }).map(function(s){
    var w=Math.max(0, Math.round(Number(s.weeks)||0)), a=at+1, b=at+w; at=b;
    var from=ph.from && w ? dtsAddDays_(ph.from, 7*(a-1)) : '', to=ph.from && w ? dtsAddDays_(ph.from, 7*b-1) : '';
    if(ph.to && to>ph.to) to=ph.to;
    return { place:s.place||'', weeks:w, a:a, b:b, from:from, to:to, over:b>n };
  });
}
function dtsStopOfWeek_(stops, i){ var hit=stops.filter(function(s){ return s.weeks && i+1>=s.a && i+1<=s.b; })[0]; return hit ? hit.place : ''; }
function dtsStopsLine_(stops){ return stops.filter(function(s){ return s.place && s.weeks; }).map(function(s){ return s.place+' ('+(s.a===s.b ? gpT('wk {n}',{n:s.a}) : gpT('wk {a}–{b}',{a:s.a, b:s.b}))+')'; }).join(' → '); }
function dtsReachSum_(ph){ var s={}; ((ph && ph.weeks)||[]).forEach(function(w){ DTS_REACH.forEach(function(r){ s[r[0]]=(s[r[0]]||0)+(Number(w && w[r[0]])||0); }); }); return s; }
function dtsReachLine_(s){ return [['male','♂'],['female','♀'],['salvations','❤️'],['healings','✨'],['gospel','📣']].filter(function(x){ return s[x[0]]; }).map(function(x){ return x[1]+' '+s[x[0]]; }).join('  '); }
function dtsOutSecHtml_(d, sch){
  if(S.dtsTeam) return dtsTeamFormHtml_(S.dtsTeam, sch);
  var teams=dtsIn_(dtsDb_().teams), studs=dtsStudents_();
  var onTeam={}; teams.forEach(function(tm){ ['short','long'].forEach(function(k){ ((tm[k]||{}).students||[]).forEach(function(id){ (onTeam[id]=onTeam[id]||{})[k]=tm.name; }); }); });
  var h='<button class="btn small dtsAdd" id="dtsTeamAdd">＋ '+esc(t('Add an outreach team'))+'</button>';
  if(S.canDtsCoach && typeof dtc_==='function') h+=' <button class="btn small ghost dtsAdd" type="button" data-godtcoach>'+esc(dtc_('arrange'))+' · '+esc(dtc_('tabStr'))+'</button>';   // split the students into teams, and each team's strengths (63-dtscoach.js)
  h+='<div class="card" id="dtsTeams"><h3 style="margin-top:0">🌏 '+esc(gpT('Outreach teams — {school}',{school:dtsSchoolName_(sch)}))+'</h3>';
  if(!teams.length) h+='<p class="sub" style="margin:0">'+esc(t('No teams yet. Add each team: where the short and the long outreach go, when, who leads, which students — then its numbers week by week.'))+'</p>';
  h+=teams.map(function(tm){
    var ph=function(k, label){ var p=tm[k]||{}, s=dtsReachSum_(p);
      return '<div class="dtsPhaseLine"><b>'+esc(t(label))+'</b> '+esc([p.place, [fmtDayShort_(p.from), fmtDayShort_(p.to)].filter(Boolean).join(' – '), (p.students||[]).length ? gpT('{n} students',{n:(p.students||[]).length}) : ''].filter(Boolean).join(' · ') || t('not set yet'))+
        (dtsStopsLine_(dtsStops_(p, dtsPhaseWeeks_(p, k))) ? '<span class="rowSub dtsRoute">📍 '+esc(dtsStopsLine_(dtsStops_(p, dtsPhaseWeeks_(p, k))))+'</span>' : '')+
        (dtsReachLine_(s) ? '<span class="rowSub">'+esc(dtsReachLine_(s))+'</span>' : '')+'</div>'; };
    var leaders=((tm.short||{}).leaders||[]).concat((tm.long||{}).leaders||[]).filter(function(x, i, a){ return a.indexOf(x)===i; }).map(dtsStaffName_).filter(Boolean);
    return '<button class="dtsTeamCard" data-dtsteam="'+esc(tm.id)+'"><span class="dtsTeamName">'+esc(tm.name)+'</span>'+(leaders.length ? '<span class="rowSub">'+esc(gpT('Led by {name}',{name:leaders.join(', ')}))+'</span>' : '')+
      ph('short','Short outreach')+ph('long','Long outreach')+'</button>';
  }).join('')+'</div>';
  var free=studs.filter(function(x){ return !onTeam[x.id]; });
  h+='<div class="card" id="dtsOutStudents"><h3 style="margin-top:0">🎓 '+esc(gpT('Students for {year}',{year:sch.year}))+' · '+studs.length+'</h3>'+
    (studs.length ? '<p class="hint" style="margin:0 0 6px">'+esc(gpT('{n} not on a team yet',{n:free.length}))+'</p>'+studs.map(function(x){ var o=onTeam[x.id]||{};
      return '<div class="dtsStuMini"><span>'+esc(x.name)+'</span><span class="rowSub">'+esc(o.short||o.long ? [o.short ? t('Short')+': '+o.short : '', o.long ? t('Long')+': '+o.long : ''].filter(Boolean).join(' · ') : t('Not on a team yet'))+'</span></div>'; }).join('')
      : '<p class="sub" style="margin:0">'+esc(t('No applications for this school yet.'))+'</p>')+'</div>';
  var old=d.outreaches||[];
  if(old.length) h+='<details class="dtsPast card" id="dtsOldOut"><summary>'+esc(gpT('Earlier outreach records ({n})',{n:old.length}))+'</summary>'+old.map(function(o){
    return '<div class="dtsOut"><div class="dtsOutText"><b>'+esc(o.place)+'</b><span class="rowSub">'+esc([fmtDayShort_(o.from), fmtDayShort_(o.to)].filter(Boolean).join(' – '))+(dtsFruitLine_(dtsFruitSum_(o.reports)) ? ' · '+esc(dtsFruitLine_(dtsFruitSum_(o.reports))) : '')+'</span></div></div>'; }).join('')+'</details>';
  h+='<div class="card dtsSoon" id="dtsOutBudget"><h3 style="margin-top:0">💰 '+esc(t('Outreach budget'))+'</h3><p class="sub" style="margin:0">'+esc(t('Coming soon: each outreach’s budget beside what was spent.'))+'</p></div>';
  return h;
}
function dtsTeamFormHtml_(f, sch){
  var studs=dtsStudents_(), teams=dtsIn_(dtsDb_().teams).filter(function(x){ return x.id!==f.id; });
  var phase=function(k, label){
    var p=f[k], n=dtsPhaseWeeks_(p, k), other={};
    teams.forEach(function(tm){ ((tm[k]||{}).students||[]).forEach(function(id){ other[id]=tm.name; }); });
    var tot=dtsReachSum_({ weeks:(p.weeks||[]).slice(0,n) });
    /* folded to one line — where, when, how many students — until opened (Nov 2026: "less overwhelming") */
    var sum=[p.place, [fmtDayShort_(p.from), fmtDayShort_(p.to)].filter(Boolean).join(' – '), (p.students||[]).length ? gpT('{n} students',{n:(p.students||[]).length}) : ''].filter(Boolean).join(' · ') || t('not set yet');
    var h='<details class="dtsPhase" id="dtsPhase_'+k+'" data-dtfold="'+k+'"'+(dtsFoldOpen_(k)?' open':'')+'><summary><span class="dtsPhaseName">'+esc(t(label))+' <span class="hint">· '+esc(gpT('{n} weeks',{n:n}))+'</span></span><span class="rowSub">'+esc(sum)+'</span></summary><div class="dtsPhaseBody">'+
      '<label class="f">'+esc(t('Where'))+'</label><input type="text" data-dtp="'+k+'|place" maxlength="120" placeholder="'+esc(t('e.g. Mondulkiri'))+'" value="'+esc(p.place||'')+'">'+
      '<div class="dtsTwo"><div><label class="f">'+esc(t('From'))+'</label><input type="date" data-dtp="'+k+'|from" value="'+esc(p.from||'')+'"></div><div><label class="f">'+esc(t('To'))+'</label><input type="date" data-dtp="'+k+'|to" value="'+esc(p.to||'')+'"></div></div>'+
      (k==='long' ? dtsStopsFormHtml_(p, n) : '')+
      '<label class="f">'+esc(t('Leaders'))+'</label>'+dtsPeopleChecks_('data-dtpl="'+k+'"', p.leaders, t('Pick the leaders'), 'pl_'+k)+
      '<input type="text" data-dtp="'+k+'|others" maxlength="200" placeholder="'+esc(t('Other leaders, not on staff (optional)'))+'" value="'+esc(p.others||'')+'" style="margin-top:6px">'+
      '<label class="f">'+esc(gpT('Students ({n})',{n:(p.students||[]).length}))+'</label>'+
      (studs.length ? '<details class="dtsPick" data-dtfold="ps_'+k+'"'+(dtsFoldOpen_('ps_'+k, !(p.students||[]).length)?' open':'')+'><summary>'+esc((p.students||[]).map(function(id){ var s=dtsStudent_(id); return s ? s.name : ''; }).filter(Boolean).join(', ') || t('Pick the students'))+'</summary><div class="dtsPickList">'+
        studs.map(function(x){ return '<label class="dtsPickRow"><input type="checkbox" data-dtps="'+k+'" value="'+esc(x.id)+'"'+((p.students||[]).indexOf(x.id)>-1?' checked':'')+'> '+esc(x.name)+(other[x.id] ? ' <span class="hint">· '+esc(gpT('on {team}',{team:other[x.id]}))+'</span>' : '')+'</label>'; }).join('')+'</div></details>'
        : '<p class="hint" style="margin:0">'+esc(t('No applications for this school yet.'))+'</p>')+
      (k==='long' ? '<button class="linkbtn inline" id="dtsCopyShort" style="margin-top:4px">'+esc(t('Same leaders and students as the short outreach'))+'</button>' : '')+
      '<details class="dtsWeeksFold" data-dtfold="w_'+k+'"'+(dtsFoldOpen_('w_'+k)?' open':'')+'><summary>📊 '+esc(t('Week by week'))+(dtsReachLine_(tot) ? ' <span class="hint">· '+esc(dtsReachLine_(tot))+'</span>' : '')+'</summary>'+
      '<div class="dtsTblWrap"><table class="dtsTbl dtsWeeks" id="dtsWeeks_'+k+'"><thead><tr><th>'+esc(t('Week'))+'</th>'+DTS_REACH.map(function(r){ return '<th>'+esc(t(r[1]))+'</th>'; }).join('')+'</tr></thead><tbody>';
    for(var i=0;i<n;i++){
      var w=(p.weeks||[])[i]||{}, wd=p.from ? fmtDayShort_(dtsAddDays_(p.from, 7*i)) : '';
      var wp=k==='long' ? dtsStopOfWeek_(dtsStops_(p, n), i) : '';
      h+='<tr><th>'+esc(gpT('Week {n}',{n:i+1}))+(wd ? '<span class="rowSub">'+esc(wd)+'</span>' : '')+(k==='long' ? '<span class="rowSub dtsWeekPlace" data-dtwp="'+i+'">'+(wp ? '📍 '+esc(wp) : '')+'</span>' : '')+'</th>'+DTS_REACH.map(function(r){ return '<td><input type="number" min="0" inputmode="numeric" data-dtpw="'+k+'|'+i+'|'+r[0]+'" value="'+esc(w[r[0]] ? String(w[r[0]]) : '')+'" aria-label="'+esc(t(r[1])+' · '+gpT('Week {n}',{n:i+1}))+'"></td>'; }).join('')+'</tr>';
    }
    h+='</tbody><tfoot><tr><th>'+esc(t('Total'))+'</th>'+DTS_REACH.map(function(r){ return '<td>'+(tot[r[0]]||0)+'</td>'; }).join('')+'</tr></tfoot></table></div>'+
      (p.from ? '' : '<p class="hint" style="margin:4px 0 0">'+esc(dt_(t('Set the dates and these numbers count in GPDTS’s totals week by week.')))+'</p>')+'</details></div></details>';
    return h;
  };
  return '<div class="card" id="dtsTeamForm">'+
    '<label class="f" for="dt_name">'+esc(t('Team name'))+'</label><input type="text" id="dt_name" maxlength="80" placeholder="'+esc(t('e.g. Team Mondulkiri'))+'" value="'+esc(f.name||'')+'">'+
    phase('short','Short outreach')+phase('long','Long outreach')+
    '<label class="f" for="dt_notes">'+esc(t('Notes'))+'</label><textarea id="dt_notes" rows="2" maxlength="1000">'+esc(f.notes||'')+'</textarea>'+
    dtsFormBtns_('dtsTeam', f.id)+'</div>';
}
/* which folds of the team form are open: kept in the page, so a redraw (a tick, a date) leaves them be */
function dtsFoldOpen_(key, dflt){ var o=S.dtsTeamOpen||{}; return o[key]===undefined ? !!dflt : !!o[key]; }
function dtsNewPhase_(){ return { place:'', from:'', to:'', leaders:[], others:'', students:[], weeks:[], stops:[] }; }
function dtsStopsFormHtml_(p, n){
  var stops=dtsStops_(p, n), used=stops.reduce(function(a, s){ return a+s.weeks; }, 0);
  return '<div class="dtsStops" id="dtsStops_long"><label class="f">'+esc(t('Locations'))+' <span class="hint">· '+esc(gpT('{a} of {b} weeks placed',{a:used, b:n}))+'</span></label>'+
    (stops.length ? stops.map(function(s, i){
      var when=s.weeks ? (s.a===s.b ? gpT('Week {n}',{n:s.a}) : gpT('Weeks {a}–{b}',{a:s.a, b:s.b}))+(s.from ? ' · '+fmtDayShort_(s.from)+' – '+fmtDayShort_(s.to) : '') : '';
      return '<div class="dtsStop'+(s.over?' over':'')+'" data-dtstoprow="'+i+'"><span class="dtsStopNum">'+(i+1)+'</span>'+
        '<input type="text" data-dtstop="'+i+'|place" maxlength="120" placeholder="'+esc(t('e.g. Kampot'))+'" value="'+esc(s.place)+'" aria-label="'+esc(t('Where'))+'">'+
        '<label class="dtsStopWeeks"><input type="number" min="1" max="'+n+'" inputmode="numeric" data-dtstop="'+i+'|weeks" value="'+esc(s.weeks ? String(s.weeks) : '')+'" aria-label="'+esc(t('Weeks'))+'"> '+esc(t('wks'))+'</label>'+
        '<button type="button" class="hbtn dtsStopDel" data-dtstopdel="'+i+'" aria-label="'+esc(t('Remove'))+'">✕</button>'+
        (when ? '<span class="rowSub dtsStopWhen">'+esc(when)+(s.over ? ' · '+esc(t('more weeks than the outreach has')) : '')+'</span>' : '')+'</div>';
    }).join('') : '<p class="hint" style="margin:0 0 4px">'+esc(t('Moving around? Add each place and how many weeks there — e.g. 2 weeks in each of 4 places.'))+'</p>')+
    (used<n ? '<button type="button" class="linkbtn inline" id="dtsStopAdd">＋ '+esc(t('Add a location'))+'</button>' : '')+'</div>';
}
/* ---- Responsibilities: before school and in school, each given to staff ---- */
/* Responsibilities fold open (Nov 2026, Andrew: "a toggle dropdown to see the details … make the layout of that
   description easy to read, it just seems clumped"): each one shows its title, whether it's done and who has it;
   tapped, it opens on the description laid out as written — paragraphs, and lines starting "-", "•" or "1." as
   lists — then who it's given to and Edit. What is open stays open across a re-render (S.dtsRespOpen). */
function dtsNotesHtml_(text){
  var lines=String(text||'').replace(/\r/g,'').split('\n'), out=[], para=[], list=null;
  var flushP=function(){ if(para.length){ out.push('<p>'+para.map(esc).join('<br>')+'</p>'); para=[]; } };
  var flushL=function(){ if(list){ out.push('<'+list.tag+'>'+list.items.map(function(x){ return '<li>'+esc(x)+'</li>'; }).join('')+'</'+list.tag+'>'); list=null; } };
  lines.forEach(function(raw){
    var l=raw.trim(), b=l.match(/^[-*•–]\s+(.*)$/), n=l.match(/^\d+[.)]\s+(.*)$/);
    if(!l){ flushP(); flushL(); return; }
    if(b || n){ flushP(); var tag=b ? 'ul' : 'ol'; if(list && list.tag!==tag) flushL(); if(!list) list={ tag:tag, items:[] }; list.items.push((b||n)[1]); return; }
    flushL(); para.push(l);
  });
  flushP(); flushL();
  return out.join('');
}
function dtsRespHtml_(sch){
  var list=dtsIn_(dtsDb_().resp), h='', open=S.dtsRespOpen||(S.dtsRespOpen={});
  if(S.dtsResp) return dtsRespFormHtml_(S.dtsResp);
  h+='<button class="btn small dtsAdd" id="dtsRespAdd">＋ '+esc(t('Add a responsibility'))+'</button>';
  [['before','Before school','🧳'],['school','During school','🏫']].forEach(function(g){
    var rows=list.filter(function(r){ return r.when===g[0]; }), done=rows.filter(function(r){ return r.done; }).length;
    h+='<div class="card" id="dtsResp_'+g[0]+'"><h3 style="margin-top:0">'+g[2]+' '+esc(t(g[1]))+' · '+(rows.length ? esc(gpT('{a} of {b} done',{a:done, b:rows.length})) : '0')+'</h3>'+
      (rows.length ? rows.map(function(r){ var who=(r.staff||[]).map(dtsStaffName_).filter(Boolean);
        return '<details class="dtsRespItem'+(r.done?' done':'')+'" data-dtsrespitem="'+esc(r.id)+'"'+(open[r.id]?' open':'')+'>'+
          '<summary><span class="dtsRespMark" aria-hidden="true">'+(r.done?'✅':'⬜')+'</span><span class="dtsRespHead"><b>'+esc(r.title)+'</b>'+
            '<span class="rowSub">👤 '+esc(who.length ? who.join(', ') : t('Nobody yet'))+'</span></span><span class="dtsRespChev" aria-hidden="true">›</span></summary>'+
          '<div class="dtsRespBody">'+
            (r.notes ? '<div class="dtsRespNotes">'+dtsNotesHtml_(r.notes)+'</div>' : '<p class="hint" style="margin:0">'+esc(t('No description yet.'))+'</p>')+
            '<dl class="dtsRespFacts"><dt>'+esc(t('Who it’s given to'))+'</dt><dd>'+esc(who.length ? who.join(', ') : t('Nobody yet'))+'</dd>'+
            '<dt>'+esc(t('Status'))+'</dt><dd>'+esc(r.done ? t('Done') : t('Still to do'))+'</dd></dl>'+
            '<button class="btn small ghost" data-dtsresp="'+esc(r.id)+'">✏️ '+esc(t('Edit'))+'</button></div></details>'; }).join('')
        : '<p class="sub" style="margin:0">'+esc(t('Nothing here yet.'))+'</p>')+'</div>';
  });
  return h;
}
function dtsRespFormHtml_(f){
  return '<div class="card" id="dtsRespForm"><h3 style="margin-top:0">'+esc(f.id ? t('Edit the responsibility') : t('Add a responsibility'))+'</h3>'+
    '<div class="seg"><button data-drwhen="before" class="'+(f.when==='before'?'on':'')+'">🧳 '+esc(t('Before school'))+'</button><button data-drwhen="school" class="'+(f.when!=='before'?'on':'')+'">🏫 '+esc(t('During school'))+'</button></div>'+
    '<label class="f" for="dr_title">'+esc(t('What'))+'</label><input type="text" id="dr_title" maxlength="160" placeholder="'+esc(t('e.g. Book the speakers’ rooms'))+'" value="'+esc(f.title||'')+'">'+
    '<label class="f" for="dr_notes">'+esc(t('A short description'))+'</label><textarea id="dr_notes" rows="6" maxlength="2000" placeholder="'+esc(t('Write it as you would say it. Start a line with - for a list.'))+'">'+esc(f.notes||'')+'</textarea>'+
    '<label class="f">'+esc(t('Who it’s given to'))+'</label>'+dtsPeopleChecks_('data-drstaff', f.staff, t('Pick the staff'))+
    '<label class="dtsConf"><input type="checkbox" id="dr_done"'+(f.done?' checked':'')+'> '+esc(t('Done'))+'</label>'+
    dtsFormBtns_('dtsResp', f.id)+'</div>';
}
/* ---- Resources: links and notes the school keeps ---- */
function dtsResHtml_(sch){
  var list=dtsIn_(dtsDb_().resources), h='';
  if(S.dtsRes) return dtsResFormHtml_(S.dtsRes);
  h+='<button class="btn small dtsAdd" id="dtsResAdd">＋ '+esc(t('Add a resource'))+'</button>';
  h+='<div class="card" id="dtsResources">'+(list.length ? list.map(function(r){
    return '<div class="dtsResRow">'+(r.url ? '<a href="'+esc(r.url)+'" target="_blank" rel="noopener"><b>'+esc(r.title)+'</b> ↗</a>' : '<b>'+esc(r.title)+'</b>')+
      (r.notes ? '<span class="rowSub">'+esc(r.notes)+'</span>' : '')+'<button class="linkbtn inline" data-dtsres="'+esc(r.id)+'">'+esc(t('Edit'))+'</button></div>'; }).join('')
    : '<p class="sub" style="margin:0">'+esc(t('Nothing here yet. Add the school’s documents and links — the schedule, the curriculum, forms, a shared folder.'))+'</p>')+'</div>';
  return h;
}
function dtsResFormHtml_(f){
  return '<div class="card" id="dtsResForm"><h3 style="margin-top:0">'+esc(f.id ? t('Edit the resource') : t('Add a resource'))+'</h3>'+
    '<label class="f" for="dres_title">'+esc(t('Name'))+'</label><input type="text" id="dres_title" maxlength="160" value="'+esc(f.title||'')+'">'+
    '<label class="f" for="dres_url">'+esc(t('Link (optional)'))+'</label><input type="url" id="dres_url" maxlength="600" placeholder="https://" value="'+esc(f.url||'')+'">'+
    '<label class="f" for="dres_notes">'+esc(t('Notes'))+'</label><textarea id="dres_notes" rows="2" maxlength="1000">'+esc(f.notes||'')+'</textarea>'+
    dtsFormBtns_('dtsRes', f.id)+'</div>';
}
/* ---- saving ---- */
function dtsDbSave_(kind, rec, msg, done){
  S.dtsBusy=true; render();
  run('dtsDbSave',[S.auth.user,S.auth.pin,kind,rec],function(d){
    S.dtsBusy=false;
    if(d && d.ok){ S.dts.db=d.db; if(done) done(d); showMsg(msg||t('Saved')); if(kind==='team') dtsRefresh_(); }
    else showMsg(d && d.err==='bad_resource' ? t('A link starts with https://') : t('Could not save'));
    render();
  }, function(){ S.dtsBusy=false; showMsg(t('Connection problem — try again.')); render(); });
}
function dtsDbDel_(kind, id, done){
  run('dtsDbDelete',[S.auth.user,S.auth.pin,kind,id],function(d){
    if(d && d.ok){ S.dts.db=d.db; if(done) done(); showMsg(t('Deleted')); if(kind==='team') dtsRefresh_(); }
    else showMsg(d && d.err==='in_use' ? t('This school still has things in it — move or delete them first.') : t('Could not delete'));
    render();
  });
}
function dtsStuSave_(id, p, msg){
  S.dtsBusy=true; render();
  run('dtsStudentSave',[S.auth.user,S.auth.pin,id,p],function(d){
    S.dtsBusy=false;
    if(d && d.ok && d.student){ S.dts.students=(S.dts.students||[]).map(function(x){ return x.id===id ? d.student : x; }); S.dtsStuEdit=null; showMsg(msg||t('Saved')); }
    else showMsg(t('Could not save'));
    render();
  }, function(){ S.dtsBusy=false; showMsg(t('Connection problem — try again.')); render(); });
}
function dtsKeepTeam_(){
  var f=S.dtsTeam; if(!f) return;
  var n=document.getElementById('dt_name'); if(n) f.name=n.value;
  var no=document.getElementById('dt_notes'); if(no) f.notes=no.value;
  document.querySelectorAll('[data-dtp]').forEach(function(el){ var k=el.getAttribute('data-dtp').split('|'); f[k[0]][k[1]]=el.value; });
  ['short','long'].forEach(function(k){
    var ls=document.querySelectorAll('[data-dtpl="'+k+'"]'); if(ls.length){ f[k].leaders=[]; ls.forEach(function(c){ if(c.checked) f[k].leaders.push(c.value); }); }
  });
  document.querySelectorAll('[data-dtpw]').forEach(function(el){ var k=el.getAttribute('data-dtpw').split('|'), ph=f[k[0]], i=Number(k[1]); ph.weeks=ph.weeks||[]; ph.weeks[i]=ph.weeks[i]||{}; ph.weeks[i][k[2]]=el.value; });
  document.querySelectorAll('[data-dtstop]').forEach(function(el){ var k=el.getAttribute('data-dtstop').split('|'), st=(f.long.stops=f.long.stops||[]); st[Number(k[0])]=st[Number(k[0])]||{}; st[Number(k[0])][k[1]]=k[1]==='weeks' ? (Number(el.value)||'') : el.value; });
  ['short','long'].forEach(function(k){ var ss=document.querySelectorAll('[data-dtps="'+k+'"]'); if(ss.length){ f[k].students=[]; ss.forEach(function(c){ if(c.checked) f[k].students.push(c.value); }); } });
}
function bindDtsDb_(){
  if(!S.dts) return;
  var on=function(id, fn){ var el=document.getElementById(id); if(el) el.onclick=fn; };
  var all=function(sel, fn){ document.querySelectorAll(sel).forEach(function(el){ el.onclick=function(e){ fn(el, e); }; }); };
  // the school
  all('[data-dtsdbyear]', function(b){ S.dtsDbYear=b.getAttribute('data-dtsdbyear'); S.dtsSchool=''; S.dtsSchoolEdit=null; var first=(dtsDb_().schools||[]).filter(function(s){ return String(s.year)===S.dtsDbYear; })[0]; if(first) S.dtsSchool=first.id; dtsCloseForms_(); render(); });
  all('[data-dtsschool]', function(b){ S.dtsSchool=b.getAttribute('data-dtsschool'); S.dtsSchoolEdit=null; S.dtsPickOpen=false; dtsCloseForms_(); render(); });
  document.querySelectorAll('#dtsSchoolAdd').forEach(function(b){ b.onclick=function(){ var td=(S.dts.today||todayStr()), y=Number(td.slice(0,4))+(Number(td.slice(5,7))>=7?1:0); S.dtsSchoolEdit={ year:y, name:dt_(t('January DTS')), from:'', to:'' }; render(); var n=document.getElementById('ds_name'); if(n) n.focus(); }; });
  on('dtsSchoolEditBtn', function(){ var s=dtsCurSchool_(); if(s){ S.dtsSchoolEdit=Object.assign({}, s); render(); } });
  on('dtsSchoolCancel', function(){ S.dtsSchoolEdit=null; render(); });
  var keepSchool=function(){ document.querySelectorAll('[data-ds]').forEach(function(el){ S.dtsSchoolEdit[el.getAttribute('data-ds')]=el.value; }); };
  document.querySelectorAll('[data-ds]').forEach(function(el){ el.oninput=function(){ keepSchool(); }; });
  on('dtsSchoolSave', function(){ keepSchool(); var f=S.dtsSchoolEdit;
    if(!(Number(f.year)>=2000) || !String(f.name||'').trim()){ showMsg(t('Give the school a year and a name.')); return; }
    dtsDbSave_('school', f, t('Saved'), function(d){ S.dtsSchool=d.id; S.dtsDbYear=String(f.year); S.dtsSchoolEdit=null; S.dtsPickOpen=false; dtsRefresh_(); }); });
  on('dtsSchoolDel', function(){ var f=S.dtsSchoolEdit; if(!f || !gpAsk_(gpT('Delete {school}?',{school:dtsSchoolName_(f)}))) return; dtsDbDel_('school', f.id, function(){ S.dtsSchoolEdit=null; S.dtsSchool=''; }); });
  all('[data-dtssec]', function(b){ S.dtsSec=b.getAttribute('data-dtssec'); S.dtsPickOpen=false; dtsCloseForms_(); render(); window.scrollTo(0,0); });
  /* one way back: out of whatever is open (a student, a team, a form), then to the tiles */
  on('dtsHome', function(){
    var open=S.dtsStu || S.dtsTeam || S.dtsLect || S.dtsEv || S.dtsResp || S.dtsRes || (S.dtsPol!==undefined && S.dtsPol!==null);
    if(!open) S.dtsSec='';
    dtsCloseForms_(); render(); window.scrollTo(0,0);
  });
  on('dtsSchoolChange', function(){ S.dtsPickOpen=!S.dtsPickOpen; S.dtsSchoolEdit=null; render(); });
  // the speaker schedule
  all('[data-dtsneed]', function(b){ S.dtsNeed=b.getAttribute('data-dtsneed')==='1'; render(); });
  document.querySelectorAll('tr[data-dtslect]').forEach(function(tr){ tr.onkeydown=function(e){ if(e.key==='Enter') tr.click(); }; });
  // students
  all('[data-dtsstuopen]', function(b){ S.dtsStu=b.getAttribute('data-dtsstuopen'); S.dtsStuEdit=null; S.dtsSec='students'; render(); window.scrollTo(0,0); });
  on('dtsStuEditBtn', function(){ var x=dtsStudent_(S.dtsStu); if(!x) return; S.dtsStuEdit=Object.assign({}, x.profile||{}); var v=dtsStuVal_(x); Object.keys(v).forEach(function(k){ if(!S.dtsStuEdit[k]) S.dtsStuEdit[k]=v[k]; }); render(); });
  on('dtsStuCancel', function(){ S.dtsStuEdit=null; render(); });
  document.querySelectorAll('[data-dsp]').forEach(function(el){ el.oninput=function(){ if(S.dtsStuEdit) S.dtsStuEdit[el.getAttribute('data-dsp')]=el.value; }; });
  on('dtsStuSave', function(){ var x=dtsStudent_(S.dtsStu), ed=S.dtsStuEdit; if(!x || !ed) return;
    /* only what differs from the portal is kept, so a later change there still shows */
    var pr={}; Object.keys(ed).forEach(function(k){ var v=String(ed[k]||'').trim(); if(v && v!==String((x.portal||{})[k]||'').trim()) pr[k]=v; });
    dtsStuSave_(x.id, { profile:pr }); });
  all('[data-dtsoo]', function(b){ var id=b.getAttribute('data-dtsoo'); S.dtsOoType=''; dtsStuSave_(S.dtsStu, { oneOnOne:id }, gpT('{name} is their 1-on-1',{name:dtsStaffName_(id)})); });
  on('dtsOoClear', function(){ S.dtsOoType=''; dtsStuSave_(S.dtsStu, { oneOnOne:'' }, t('Saved')); });
  var ooIn=document.getElementById('dtsStuOOName');
  var ooSave=function(){ var nm=String((ooIn && ooIn.value)||'').trim(); if(!nm){ showMsg(t('Type their name first.')); return; }
    /* a typed name that is one of the app's people is saved as that person */
    var hit=dtsStaff_().filter(function(r){ return String(r.name).trim().toLowerCase()===nm.toLowerCase(); })[0];
    S.dtsOoType=''; dtsStuSave_(S.dtsStu, hit ? { oneOnOne:hit.id } : { oneOnOneName:nm }, gpT('{name} is their 1-on-1',{name:hit ? hit.name : nm})); };
  if(ooIn){ ooIn.oninput=function(){ S.dtsOoType=ooIn.value; }; ooIn.onkeydown=function(e){ if(e.key==='Enter'){ e.preventDefault(); ooSave(); } }; }
  on('dtsStuOOSave', ooSave);
  var ss=document.getElementById('dtsStuSchool'); if(ss) ss.onchange=function(){ if(ss.value) dtsStuSave_(S.dtsStu, { schoolId:ss.value }); };
  var sa=document.getElementById('dtsStuArrive'); if(sa) sa.onchange=function(){ if(!sa.value || /^\d{4}-\d{2}-\d{2}$/.test(sa.value)) dtsStuSave_(S.dtsStu, { arrive:sa.value }); };
  all('[data-dtsplace]', function(b){ dtsStuSave_(b.getAttribute('data-dtsplace'), { schoolId:S.dtsSchool }); });
  // events
  on('dtsEvAdd', function(){ S.dtsEv={ title:'', date:'', end:'', notes:'', schoolId:S.dtsSchool }; render(); var n=document.getElementById('de_title'); if(n) n.focus(); });
  all('[data-dtsev]', function(b){ var e=dtsIn_(dtsDb_().events).filter(function(x){ return x.id===b.getAttribute('data-dtsev'); })[0]; if(e){ S.dtsEv=Object.assign({}, e); render(); } });
  document.querySelectorAll('[data-de]').forEach(function(el){ el.oninput=el.onchange=function(){ if(S.dtsEv) S.dtsEv[el.getAttribute('data-de')]=el.value; }; });
  on('dtsEvCancel', function(){ S.dtsEv=null; render(); });
  on('dtsEvSave', function(){ var f=S.dtsEv; if(!String(f.title||'').trim() || !f.date){ showMsg(t('Give the event a name and a day.')); return; } dtsDbSave_('event', f, t('Saved'), function(){ S.dtsEv=null; }); });
  on('dtsEvDel', function(){ if(S.dtsEv && gpAsk_(t('Delete this event?'))) dtsDbDel_('event', S.dtsEv.id, function(){ S.dtsEv=null; }); });
  // the policy
  on('dtsPolEdit', function(){ S.dtsPol=dtsDb_().policy||''; render(); });
  on('dtsPolCancel', function(){ S.dtsPol=null; render(); });
  var pt=document.getElementById('dtsPolText'); if(pt) pt.oninput=function(){ S.dtsPol=pt.value; };
  on('dtsPolSave', function(){ if(!String(S.dtsPol||'').trim()){ showMsg(t('The policy can’t be empty.')); return; } dtsDbSave_('policy', { text:S.dtsPol }, t('Saved'), function(){ S.dtsPol=null; }); });
  // outreach teams
  on('dtsTeamAdd', function(){ S.dtsTeamOpen={ short:true }; S.dtsTeam={ name:'', notes:'', schoolId:S.dtsSchool, short:dtsNewPhase_(), long:dtsNewPhase_() }; render(); window.scrollTo(0,0); var n=document.getElementById('dt_name'); if(n) n.focus(); });
  all('[data-dtsteam]', function(b){ var tm=dtsIn_(dtsDb_().teams).filter(function(x){ return x.id===b.getAttribute('data-dtsteam'); })[0]; if(!tm) return;
    S.dtsTeamOpen={}; S.dtsTeam=JSON.parse(JSON.stringify(tm)); ['short','long'].forEach(function(k){ S.dtsTeam[k]=Object.assign(dtsNewPhase_(), S.dtsTeam[k]||{}); }); render(); window.scrollTo(0,0); });
  on('dtsTeamCancel', function(){ S.dtsTeam=null; render(); });
  /* dates change how many weeks there are; ticks change the names in the fold — keep what's typed and draw again */
  document.querySelectorAll('[data-dtfold]').forEach(function(d){ d.ontoggle=function(){ (S.dtsTeamOpen=S.dtsTeamOpen||{})[d.getAttribute('data-dtfold')]=d.open; }; });
  document.querySelectorAll('[data-dtp$="|from"], [data-dtp$="|to"], [data-dtps], [data-dtpl]').forEach(function(el){ el.onchange=function(){ dtsKeepTeam_(); var y=window.scrollY; render(); window.scrollTo(0,y); }; });
  document.querySelectorAll('[data-dtpw]').forEach(function(el){ el.oninput=function(){ dtsKeepTeam_(); var k=el.getAttribute('data-dtpw').split('|')[0], ph=S.dtsTeam[k], n=dtsPhaseWeeks_(ph, k), tot=dtsReachSum_({ weeks:(ph.weeks||[]).slice(0,n) });
    var cells=document.querySelectorAll('#dtsWeeks_'+k+' tfoot td'); DTS_REACH.forEach(function(r, i){ if(cells[i]) cells[i].textContent=tot[r[0]]||0; }); }; });
  on('dtsStopAdd', function(){ dtsKeepTeam_(); var ph=S.dtsTeam.long, n=dtsPhaseWeeks_(ph,'long'), st=(ph.stops=ph.stops||[]), used=st.reduce(function(a, s){ return a+(Number(s && s.weeks)||0); }, 0);
    st.push({ place:'', weeks:Math.max(1, Math.min(2, n-used)) }); render(); var ins=document.querySelectorAll('[data-dtstop$="|place"]'); if(ins.length) ins[ins.length-1].focus(); });
  all('[data-dtstopdel]', function(el){ dtsKeepTeam_(); (S.dtsTeam.long.stops||[]).splice(Number(el.getAttribute('data-dtstopdel')), 1); render(); });
  /* weeks change the ranges, so they redraw; a place only renames — kept, and the week table's labels follow in place */
  document.querySelectorAll('[data-dtstop$="|weeks"]').forEach(function(el){ el.onchange=function(){ dtsKeepTeam_(); render(); }; });
  document.querySelectorAll('[data-dtstop$="|place"]').forEach(function(el){ el.oninput=function(){ dtsKeepTeam_(); var ph=S.dtsTeam.long, st=dtsStops_(ph, dtsPhaseWeeks_(ph,'long'));
    document.querySelectorAll('[data-dtwp]').forEach(function(sp){ var w=dtsStopOfWeek_(st, Number(sp.getAttribute('data-dtwp'))); sp.textContent=w ? '📍 '+w : ''; }); }; });
  on('dtsCopyShort', function(){ dtsKeepTeam_(); var f=S.dtsTeam; f.long.leaders=(f.short.leaders||[]).slice(); f.long.others=f.short.others||''; f.long.students=(f.short.students||[]).slice(); render(); });
  on('dtsTeamSave', function(){ dtsKeepTeam_(); var f=S.dtsTeam; if(!String(f.name||'').trim()){ showMsg(t('Give the team a name.')); return; } dtsDbSave_('team', f, t('Saved'), function(){ S.dtsTeam=null; }); });
  on('dtsTeamDel', function(){ if(S.dtsTeam && gpAsk_(t('Delete this team and its numbers?'))) dtsDbDel_('team', S.dtsTeam.id, function(){ S.dtsTeam=null; }); });
  // responsibilities
  on('dtsRespAdd', function(){ S.dtsResp={ when:'before', title:'', notes:'', staff:[], done:false, schoolId:S.dtsSchool }; render(); var n=document.getElementById('dr_title'); if(n) n.focus(); });
  document.querySelectorAll('[data-dtsrespitem]').forEach(function(d){ d.ontoggle=function(){ (S.dtsRespOpen=S.dtsRespOpen||{})[d.getAttribute('data-dtsrespitem')]=d.open; }; });
  all('[data-dtsresp]', function(b){ var r=dtsIn_(dtsDb_().resp).filter(function(x){ return x.id===b.getAttribute('data-dtsresp'); })[0]; if(r){ S.dtsResp=JSON.parse(JSON.stringify(r)); render(); } });
  var keepResp=function(){ var f=S.dtsResp; if(!f) return; var g=function(id){ var el=document.getElementById(id); return el ? el.value : ''; }; f.title=g('dr_title'); f.notes=g('dr_notes'); var dn=document.getElementById('dr_done'); if(dn) f.done=dn.checked;
    var cs=document.querySelectorAll('[data-drstaff]'); if(cs.length){ f.staff=[]; cs.forEach(function(c){ if(c.checked) f.staff.push(c.value); }); } };
  all('[data-drwhen]', function(b){ keepResp(); S.dtsResp.when=b.getAttribute('data-drwhen'); render(); });
  document.querySelectorAll('[data-drstaff]').forEach(function(c){ c.onchange=function(){ keepResp(); var y=window.scrollY; render(); var dd=document.querySelector('#dtsRespForm details'); if(dd) dd.open=true; window.scrollTo(0,y); }; });
  on('dtsRespCancel', function(){ S.dtsResp=null; render(); });
  on('dtsRespSave', function(){ keepResp(); if(!String(S.dtsResp.title||'').trim()){ showMsg(t('Say what the responsibility is.')); return; } dtsDbSave_('resp', S.dtsResp, t('Saved'), function(){ S.dtsResp=null; }); });
  on('dtsRespDel', function(){ if(S.dtsResp && gpAsk_(t('Delete this responsibility?'))) dtsDbDel_('resp', S.dtsResp.id, function(){ S.dtsResp=null; }); });
  // resources
  on('dtsResAdd', function(){ S.dtsRes={ title:'', url:'', notes:'', schoolId:S.dtsSchool }; render(); var n=document.getElementById('dres_title'); if(n) n.focus(); });
  all('[data-dtsres]', function(b){ var r=dtsIn_(dtsDb_().resources).filter(function(x){ return x.id===b.getAttribute('data-dtsres'); })[0]; if(r){ S.dtsRes=Object.assign({}, r); render(); } });
  var keepRes=function(){ var f=S.dtsRes; if(!f) return; ['title','url','notes'].forEach(function(k){ var el=document.getElementById('dres_'+k); if(el) f[k]=el.value; }); };
  on('dtsResCancel', function(){ S.dtsRes=null; render(); });
  on('dtsResSave', function(){ keepRes(); var f=S.dtsRes; if(!String(f.title||'').trim()){ showMsg(t('Give it a name.')); return; } if(f.url && !/^https?:\/\//i.test(f.url)){ showMsg(t('A link starts with https://')); return; } dtsDbSave_('resource', f, t('Saved'), function(){ S.dtsRes=null; }); });
  on('dtsResDel', function(){ if(S.dtsRes && gpAsk_(t('Delete this resource?'))) dtsDbDel_('resource', S.dtsRes.id, function(){ S.dtsRes=null; }); });
}
function dtsCloseForms_(){ S.dtsLect=null; S.dtsEv=null; S.dtsTeam=null; S.dtsResp=null; S.dtsRes=null; S.dtsStu=null; S.dtsStuEdit=null; S.dtsPol=null; }

/* ==================== Finances (Nov 2026, Andrew) ====================
   "For the lecture finances, we want to track the real income and real expenses … so that the dts staff and
   leaders can see how much they have left in their lecture budget." One school at a time, lecture and
   outreach kept apart ("separate and tracked separately"):
     Income    each gift entered by hand — the day, how it came in (cash, ABA, Subsplash), for one student
               (it lowers what they still owe) or the general DTS pool, and the amount in US$
     Expenses  (lecture) the day, a category, a memo of what it was for, who made it, the amount, "has a
               receipt already"; in the list a second tick, "receipt given to the office"
     Students  each student's lecture fee (their country's A/B/C price), what has come in for them, and what
               they still owe; outreach: what has come in for each
   The budget is the lecture fees of the students accepted (Lecture fees, above); what is left is the budget
   less what has been spent. Server: dtsFinSave / dtsFinDelete, blob dtsFin:<campus> (api.js). */
/* how DTS money came in (Dec 2026): the school's own ABA and cash box — later passed to the base in one go —, money
   already handed to the base (ABA or cash), and Subsplash / the US account. Ids kept: 'aba' and 'cash' were always the
   school's own, so what was saved before reads as DTS ABA / DTS Cash. */
var DTS_FIN_METHODS=[['aba','DTS ABA'],['cash','DTS Cash'],['base','Base ABA/Cash'],['subsplash','Subsplash/US']];
var DTS_FIN_CATS=[['honorarium','Honorarium'],['supplies','Supplies'],['coffee','Coffee'],['food','Food / snacks'],['transport','Transport'],['housing','Housing / base fee'],['other','Other']];
function dtsFinWord_(list, id){ var hit=list.filter(function(x){ return x[0]===id; })[0]; return hit ? dt_(t(hit[1])) : id; }
function dtsMoney2_(n){ n=Math.round((Number(n)||0)*100)/100; return '$'+n.toLocaleString('en-US',{ minimumFractionDigits:n%1?2:0, maximumFractionDigits:2 }); }
/* what is spent from an advance is an expense the moment it is logged (18 Dec 2026, Uriah: "when i've logged an expense it should
   then go into the expenses"): each spend of an advance not yet turned into expenses (the office settles it → dtsAdvConvert_ on
   the server makes them real ones, `converted`) is listed with the school's expenses, marked as from that advance — so it counts
   in Spent, the Budget and Expenses at once and is never counted twice. It is changed on Advances. */
function dtsFinAll_(){
  var real=(S.dts && S.dts.fin) || [], out=real.slice();
  dtsAdvAll_().forEach(function(a){
    if(a.dts && a.dts.converted) return;
    var sid=null;
    dtsAdvSpends_(a).forEach(function(e){
      if(sid===null) sid=dtsAdvSchoolOf_(a);
      out.push({ id:'adv~'+a.id+'~'+e.id, adv:a.id, spendId:e.id, schoolId:sid, phase:'lecture', kind:'expense', date:e.date, amount:Number(e.amount)||0,
        category:e.category, lineId:e.lineId||'', memo:e.memo, who:'', whoName:String(a.who||''), hasReceipt:!!e.hasReceipt, toOffice:false, advanceId:a.id });
    });
  });
  return out;
}
function dtsFinIn_(phase, kind){ var id=S.dtsSchool; return dtsFinAll_().filter(function(e){ return e.schoolId===id && e.phase===phase && (!kind || e.kind===kind); }); }
function dtsFinSum_(list){ return Math.round(list.reduce(function(a, e){ return a+(Number(e.amount)||0); }, 0)*100)/100; }
function dtsFinStuName_(id){ if(!id) return dt_(t('General DTS pool')); var x=dtsStudent_(id); return x ? x.name : t('A student no longer listed'); }
/* the money of the school on show, for the tab and the dashboard's card */
function dtsFinNums_(){
  var studs=dtsStudents_(), fees=dtsFees_(studs);
  var linc=dtsFinIn_('lecture','income'), lexp=dtsFinIn_('lecture','expense'), oinc=dtsFinIn_('outreach','income');
  var spent=dtsFinSum_(lexp);
  return { budget:fees.total, received:dtsFinSum_(linc), spent:spent, left:Math.round((fees.total-spent)*100)/100, inHand:Math.round((dtsFinSum_(linc)-spent)*100)/100,
    receiptsOut:lexp.filter(function(e){ return !e.toOffice && !e.adv; }).length, noReceipt:lexp.filter(function(e){ return !e.hasReceipt; }).length,
    oReceived:dtsFinSum_(oinc), oPool:dtsFinSum_(oinc.filter(function(e){ return !e.studentId; })) };
}
function dtsFinTile_(label, money, sub, cls){
  return '<div class="mmTile'+(cls?' '+cls:'')+'"><div class="mmTileName">'+esc(label)+'</div><div class="mmTileNum">'+esc(dtsMoney2_(money))+'</div>'+(sub ? '<div class="mmTileSub">'+esc(sub)+'</div>' : '')+'</div>';
}
/* the Dashboard's card, at the bottom (Andrew: "adding in a finance dashboard into the DTS dashboard … on the bottom") */
function dtsFinDashHtml_(){
  var sch=dtsCurSchool_(); if(!sch) return '';
  var n=dtsFinNums_();
  return '<div class="card" id="dtsFinDash"><h3 style="margin-top:0">💰 '+esc(gpT('Finances — {school}',{school:dtsSchoolName_(sch)}))+'</h3>'+
    '<div class="dtsFinLabel">'+esc(t('Lecture phase'))+'</div><div class="mmGrid">'+
    dtsFinTile_(t('Budget'), n.budget, t('the fees of the students accepted'))+dtsFinTile_(t('Received'), n.received)+dtsFinTile_(t('Spent'), n.spent)+
    dtsFinTile_(t('Left in the budget'), n.left, '', n.left<0 ? 'dtsFinNeg' : '')+'</div>'+
    '<div class="dtsFinLabel">'+esc(t('Outreach'))+'</div><div class="mmGrid">'+dtsFinTile_(t('Received'), n.oReceived)+'</div>'+
    (n.receiptsOut ? '<p class="hint" style="margin:8px 0 0">🧾 '+esc(gpT('{n} receipts not given to the office yet',{n:n.receiptsOut}))+'</p>' : '')+dtsAdvDashLineHtml_()+
    '<div class="dtsBtns"><button class="btn small ghost" data-mmtab="dtsfin">'+esc(t('Open Finances'))+' ›</button></div></div>';
}
function dtsFinHtml_(d){
  var db=dtsDb_(), sch=dtsCurSchool_();
  if(!sch) return '<div class="card"><p class="sub" style="margin:0">'+esc(dt_(t('Start with the school on the Database tab: its year and name, like 2027 · January DTS. Its money is kept under it.')))+'</p></div>';
  var phase=S.dtsFinPhase==='outreach' ? 'outreach' : 'lecture';
  var secs=phase==='lecture' ? [['overview','📊','Overview'],['budget','📋','Budget'],['advances','💳','Advances'],['income','💵','Income'],['expenses','🧾','Expenses'],['students','🎓','Students']] : [['overview','📊','Overview'],['income','💵','Income'],['students','🎓','Students']];
  var sec=secs.some(function(x){ return x[0]===S.dtsFinSec; }) ? S.dtsFinSec : 'overview';
  var h='';
  if((db.schools||[]).length>1) h+='<div class="chips" id="dtsFinSchools">'+db.schools.slice().reverse().map(function(s){ return '<button class="chip'+(s.id===sch.id?' on':'')+'" data-dtsfinschool="'+esc(s.id)+'">'+esc(dtsSchoolName_(s))+'</button>'; }).join('')+'</div>';
  else h+='<p class="sub" style="margin:0 0 8px">🏫 <b>'+esc(dtsSchoolName_(sch))+'</b></p>';
  h+='<div class="seg dtsFinPhase" id="dtsFinPhase" role="tablist">'+[['lecture','📖 '+t('Lecture phase')],['outreach','🌏 '+t('Outreach')]].map(function(x){
    return '<button class="'+(x[0]===phase?'on':'')+'" data-dtsfinphase="'+x[0]+'" role="tab" aria-selected="'+(x[0]===phase)+'">'+esc(x[1])+'</button>'; }).join('')+'</div>';
  var n=dtsFinNums_();
  if(phase==='lecture') h+='<div class="mmGrid" id="dtsFinTiles">'+dtsFinTile_(t('Left in the budget'), n.left, gpT('{money} in hand',{money:dtsMoney2_(n.inHand)}), n.left<0 ? 'dtsFinNeg' : '')+
    dtsFinTile_(t('Budget'), n.budget, t('the fees of the students accepted'))+dtsFinTile_(t('Received'), n.received)+dtsFinTile_(t('Spent'), n.spent)+'</div>';
  else h+='<div class="mmGrid" id="dtsFinTiles">'+dtsFinTile_(t('Received'), n.oReceived)+dtsFinTile_(t('For students'), n.oReceived-n.oPool)+dtsFinTile_(dt_(t('General DTS pool')), n.oPool)+'</div>';
  /* where money is typed in stands apart (Nov 2026, Andrew: "separate the income and expenses a bit since they are the
     ones where you input the amount"): the pages to read in one row, then "Enter money" — Income in green, Expenses
     in red — each with its total so far */
  var look=secs.filter(function(x){ return x[0]!=='income' && x[0]!=='expenses'; }), enter=secs.filter(function(x){ return x[0]==='income' || x[0]==='expenses'; });
  var tot={ income:dtsFinSum_(dtsFinIn_(phase,'income')), expenses:dtsFinSum_(dtsFinIn_('lecture','expense')) };
  h+='<div id="dtsFinSecs"><div class="chips dtsFinLook">'+look.map(function(x){ return '<button class="chip'+(x[0]===sec?' on':'')+'" data-dtsfinsec="'+x[0]+'">'+x[1]+' '+esc(t(x[2]))+'</button>'; }).join('')+'</div>'+
    (sec==='advances' ? '' : '<div class="dtsFinLabel">✏️ '+esc(t('Enter money'))+'</div><div class="dtsFinEnter'+(enter.length===1?' one':'')+'">'+enter.map(function(x){
      return '<button class="dtsFinEnterBtn '+(x[0]==='income'?'in':'out')+(x[0]===sec?' on':'')+'" data-dtsfinsec="'+x[0]+'" aria-pressed="'+(x[0]===sec)+'">'+
        '<span class="dtsFinEnterName">'+x[1]+' '+esc(t(x[2]))+'</span><span class="dtsFinEnterSum">'+esc(dtsMoney2_(tot[x[0]]))+'</span></button>'; }).join('')+'</div>')+'</div>';
  if(sec==='expenses') return h+dtsFinExpHtml_(sch);
  if(sec==='budget') return h+dtsBudHtml_(sch);
  if(sec==='advances') return h+dtsAdvHtml_(sch);
  if(sec==='students') return h+dtsFinStuHtml_(phase, sch);
  if(sec==='income') return h+dtsFinIncHtml_(phase, sch);
  return h+dtsFinOverviewHtml_(phase);
}
/* ---- Overview: the finance dashboard with the detail (Nov 2026, Andrew: "a general overview of the finance
   dashboard in the dashboard tab, but also a finance dashboard with more details on the lecture and outreach
   finances"). Lecture: how much of the budget is spent and collected, where the money came from and where it
   went, the receipts, and who still owes. Outreach: where its money came from and for whom. ---- */
function dtsMeter_(label, part, whole, id, over){
  var pct=whole>0 ? Math.round(part/whole*100) : 0, w=Math.max(0, Math.min(100, pct));
  return '<div class="dtsMeterRow"'+(id?' id="'+id+'"':'')+'><div class="dtsMeterTop"><span>'+esc(label)+'</span><b>'+esc(gpT('{a} of {b}',{a:dtsMoney2_(part), b:dtsMoney2_(whole)}))+(whole>0 ? ' · '+pct+'%' : '')+'</b></div>'+
    '<div class="dtsMeter'+(pct>100 && over ? ' over' : '')+'" role="img" aria-label="'+esc(label+': '+pct+'%')+'"><i style="width:'+w+'%"></i></div></div>';
}
function dtsFinBars_(rows, attr){
  var top=Math.max.apply(null, rows.map(function(r){ return r[1]; }).concat([0])) || 1;
  return rows.map(function(r){ return '<div class="dtsBarRow"'+(attr ? ' '+attr+'="'+esc(r[2]||r[0])+'"' : '')+'><span class="dtsBarName">'+esc(r[0])+'</span><span class="dtsBar"><i style="width:'+Math.round(r[1]/top*100)+'%"></i></span><b>'+esc(dtsMoney2_(r[1]))+'</b></div>'; }).join('');
}
function dtsFinOverviewHtml_(phase){
  var inc=dtsFinIn_(phase,'income'), received=dtsFinSum_(inc), pool=dtsFinSum_(inc.filter(function(e){ return !e.studentId; }));
  var byMethod=DTS_FIN_METHODS.map(function(m){ return [t(m[1]), dtsFinSum_(inc.filter(function(e){ return e.method===m[0]; })), m[0]]; });
  var src='<div class="card" id="dtsFinFrom"><h3 style="margin-top:0">💵 '+esc(t('Where the money came from'))+(received ? ' · '+esc(dtsMoney2_(received)) : '')+'</h3>';
  if(!inc.length) src+='<p class="sub" style="margin:0">'+esc(t('Nothing in yet.'))+'</p>';
  else src+=dtsFinBars_(byMethod, 'data-dtsfinmethod')+'<div class="dtsFinSplit">'+dtsFinBars_([[t('For students'), Math.round((received-pool)*100)/100, 'students'],[dt_(t('General DTS pool')), pool, 'pool']], 'data-dtsfinfor')+'</div>';
  src+='</div>';
  if(phase==='outreach'){
    var given={}; inc.forEach(function(e){ if(e.studentId) given[e.studentId]=(given[e.studentId]||0)+e.amount; });
    var ids=Object.keys(given).sort(function(a, b){ return given[b]-given[a]; });
    return src+'<div class="card" id="dtsFinOStu"><h3 style="margin-top:0">🎓 '+esc(t('Students'))+'</h3>'+
      (ids.length ? '<p class="sub" style="margin:0 0 6px">'+esc(gpT('{n} students have money in for outreach.',{n:ids.length}))+'</p>'+dtsFinBars_(ids.slice(0, 6).map(function(id){ return [dtsFinStuName_(id), Math.round(given[id]*100)/100, id]; })) :
        '<p class="sub" style="margin:0">'+esc(t('Nothing in for a student yet.'))+'</p>')+
      '<div class="dtsBtns"><button class="btn small ghost" data-dtsfinsec="students">'+esc(t('See every student'))+' ›</button></div></div>';
  }
  var n=dtsFinNums_(), exp=dtsFinIn_('lecture','expense');
  var h='<div class="card" id="dtsFinBudget"><h3 style="margin-top:0">📊 '+esc(t('The lecture budget'))+'</h3>'+
    dtsMeter_(t('Spent'), n.spent, n.budget, 'dtsFinSpentMeter', true)+dtsMeter_(t('Collected'), n.received, n.budget, 'dtsFinGotMeter')+
    '<div class="cafeLine"><span>'+esc(t('Left in the budget'))+'</span><b'+(n.left<0?' class="dtsNegTxt"':'')+'>'+esc(dtsMoney2_(n.left))+'</b></div>'+
    '<div class="cafeLine"><span>'+esc(t('In hand (received less spent)'))+'</span><b'+(n.inHand<0?' class="dtsNegTxt"':'')+'>'+esc(dtsMoney2_(n.inHand))+'</b></div>'+
    '<p class="hint" style="margin:6px 0 0">'+esc(t('The budget is the lecture fees of the students accepted for this school, at their country’s price.'))+'</p>'+
    (function(){ var B=dtsBudCalc_(); if(!B) return '<div class="dtsBtns"><button class="btn small ghost" data-dtsfinsec="budget">📋 '+esc(t('Plan the budget line by line'))+' ›</button></div>';
      return '<div class="dtsFinLabel" style="margin-top:12px">'+esc(t('Against the plan'))+'</div>'+dtsMeter_(t('Spent of the planned spending'), B.spent, B.planned, 'dtsFinPlanMeter', true)+
        '<div class="dtsBtns"><button class="btn small ghost" data-dtsfinsec="budget">📋 '+esc(t('Open the budget'))+' ›</button></div>'; })()+'</div>';
  h+=src;
  var byCat=DTS_FIN_CATS.map(function(c){ return [t(c[1]), dtsFinSum_(exp.filter(function(e){ return e.category===c[0]; })), c[0]]; }).filter(function(r){ return r[1]; });
  h+='<div class="card" id="dtsFinWent"><h3 style="margin-top:0">🧾 '+esc(t('Where it went'))+(n.spent ? ' · '+esc(dtsMoney2_(n.spent)) : '')+'</h3>'+
    (exp.length ? dtsFinBars_(byCat, 'data-dtsfincat')+
      '<p class="hint" style="margin:8px 0 0" id="dtsFinReceipts">🧾 '+esc(gpT('{a} of {b} have a receipt · {c} given to the office',{a:exp.length-n.noReceipt, b:exp.length, c:exp.length-n.receiptsOut}))+'</p>' :
      '<p class="sub" style="margin:0">'+esc(t('Nothing spent yet.'))+'</p>')+'</div>';
  var rows=dtsFinStuRows_('lecture').filter(function(r){ return r.accepted; }), owing=rows.filter(function(r){ return r.owes>0; });
  var owed=Math.round(owing.reduce(function(a, r){ return a+r.owes; }, 0)*100)/100;
  h+='<div class="card" id="dtsFinOwing"><h3 style="margin-top:0">🎓 '+esc(t('Students'))+'</h3>'+
    (rows.length ? '<div class="mmGrid">'+
      '<div class="mmTile"><div class="mmTileName">'+esc(t('Paid in full'))+'</div><div class="mmTileNum">'+(rows.length-owing.length)+'</div><div class="mmTileSub">'+esc(gpT('of {n}',{n:rows.length}))+'</div></div>'+
      '<div class="mmTile"><div class="mmTileName">'+esc(t('Still owe'))+'</div><div class="mmTileNum">'+owing.length+'</div><div class="mmTileSub">'+esc(dtsMoney2_(owed))+'</div></div></div>'+
      (owing.length ? dtsFinBars_(owing.slice(0, 6).map(function(r){ return [r.name, r.owes, r.id]; })) : '') :
      '<p class="sub" style="margin:0">'+esc(t('No student accepted for this school yet.'))+'</p>')+
    '<div class="dtsBtns"><button class="btn small ghost" data-dtsfinsec="students">'+esc(t('See every student'))+' ›</button></div></div>';
  return h;
}
/* ---- income ---- */
function dtsFinIncFormHtml_(f, phase){
  var studs=dtsStudents_().filter(function(x){ return x.column!=='lead' && x.column!=='contacted'; });
  if(f.studentId && !studs.some(function(x){ return x.id===f.studentId; })){ var gone=dtsStudent_(f.studentId); if(gone) studs.push(gone); }
  return '<div class="card dtsForm" id="dtsFinIncForm"><h3 style="margin-top:0">'+esc(f.id ? t('Edit the income') : t('Add income'))+'</h3>'+
    '<div class="dtsTwo"><div><label class="f" for="dfi_date">'+esc(t('Date'))+'</label><input type="date" id="dfi_date" data-dfi="date" value="'+esc(f.date||'')+'"></div>'+
    '<div><label class="f" for="dfi_amount">'+esc(t('Amount (US$)'))+'</label><input type="number" id="dfi_amount" data-dfi="amount" min="0" step="0.01" inputmode="decimal" value="'+esc(f.amount ? String(f.amount) : '')+'"></div></div>'+
    '<label class="f">'+esc(t('Came in through'))+'</label><div class="chips" id="dfi_method">'+DTS_FIN_METHODS.map(function(m){ return '<button type="button" class="chip'+(f.method===m[0]?' on':'')+'" data-dfimethod="'+m[0]+'">'+esc(dt_(t(m[1])))+'</button>'; }).join('')+'</div>'+
    '<label class="f" for="dfi_student">'+esc(t('Who it is for'))+'</label><select id="dfi_student" data-dfi="studentId"><option value="">'+esc(dt_(t('General DTS pool')))+'</option>'+
      studs.map(function(x){ return '<option value="'+esc(x.id)+'"'+(f.studentId===x.id?' selected':'')+'>'+esc(x.name)+'</option>'; }).join('')+'</select>'+
    '<p class="hint" style="margin:4px 0 0">'+esc(phase==='lecture' ? t('Given for one student, it lowers what they still owe for the lecture phase.') : t('Given for one student, it shows against them under Students.'))+'</p>'+
    '<label class="f" for="dfi_note">'+esc(t('Note (optional)'))+'</label><input type="text" id="dfi_note" data-dfi="note" maxlength="300" placeholder="'+esc(t('e.g. from their home church'))+'" value="'+esc(f.note||'')+'">'+
    '<div class="dtsBtns"><button class="btn small" id="dtsFinSave"'+(S.dtsBusy?' disabled':'')+'>'+esc(S.dtsBusy ? t('Saving…') : t('Save'))+'</button><button class="btn ghost small" id="dtsFinCancel">'+esc(t('Cancel'))+'</button>'+
    (f.id ? '<button class="linkbtn danger" id="dtsFinDel" style="width:auto">'+esc(t('Delete'))+'</button>' : '')+'</div></div>';
}
function dtsFinIncHtml_(phase, sch){
  var list=dtsFinIn_(phase,'income'), f=S.dtsFinForm;
  var h=(f && f.kind==='income') ? dtsFinIncFormHtml_(f, phase) : '<button class="btn small dtsAdd" id="dtsFinAddInc">＋ '+esc(t('Add income'))+'</button>';
  h+='<div class="card dtsFinInCard" id="dtsFinIncome"><h3 style="margin-top:0">💵 '+esc(t('Income'))+(list.length ? ' · '+esc(dtsMoney2_(dtsFinSum_(list))) : '')+'</h3>';
  if(!list.length) return h+'<p class="sub" style="margin:0">'+esc(t('Nothing in yet. Add each gift as it comes in — the day, how it came, who it is for and how much.'))+'</p></div>';
  var by={}; DTS_FIN_METHODS.forEach(function(m){ var s=dtsFinSum_(list.filter(function(e){ return e.method===m[0]; })); if(s) by[m[0]]=s; });
  h+='<p class="hint" style="margin:0 0 6px">'+DTS_FIN_METHODS.filter(function(m){ return by[m[0]]; }).map(function(m){ return esc(dt_(t(m[1])))+' '+esc(dtsMoney2_(by[m[0]])); }).join(' · ')+'</p>';
  return h+list.map(function(e){
    return '<button class="dtsFinRow" data-dtsfinedit="'+esc(e.id)+'"><span class="dtsFinWhen">'+esc(fmtDayShort_(e.date))+'</span><span class="dtsFinTxt"><b>'+esc(dtsFinStuName_(e.studentId))+'</b>'+
      '<span class="rowSub">'+esc([dtsFinWord_(DTS_FIN_METHODS, e.method), e.note].filter(Boolean).join(' · '))+'</span></span><span class="dtsFinAmt">'+esc(dtsMoney2_(e.amount))+'</span></button>';
  }).join('')+'</div>';
}
/* ---- expenses (lecture) ---- */
function dtsFinExpFormHtml_(f){
  return '<div class="card dtsForm" id="dtsFinExpForm"><h3 style="margin-top:0">'+esc(f.id ? t('Edit the expense') : t('Add an expense'))+'</h3>'+
    '<div class="dtsTwo"><div><label class="f" for="dfe_date">'+esc(t('Date'))+'</label><input type="date" id="dfe_date" data-dfe="date" value="'+esc(f.date||'')+'"></div>'+
    '<div><label class="f" for="dfe_amount">'+esc(t('Amount (US$)'))+'</label><input type="number" id="dfe_amount" data-dfe="amount" min="0" step="0.01" inputmode="decimal" value="'+esc(f.amount ? String(f.amount) : '')+'"></div></div>'+
    '<label class="f">'+esc(t('Category'))+'</label><div class="chips" id="dfe_cat">'+DTS_FIN_CATS.map(function(c){ return '<button type="button" class="chip'+(f.category===c[0]?' on':'')+'" data-dfecat="'+c[0]+'">'+esc(t(c[1]))+'</button>'; }).join('')+'</div>'+
    dtsBudLineFieldHtml_(f)+
    '<label class="f" for="dfe_memo">'+esc(t('What it was for'))+'</label><input type="text" id="dfe_memo" data-dfe="memo" maxlength="300" placeholder="'+esc(t('e.g. Honorarium for the week 3 speaker'))+'" value="'+esc(f.memo||'')+'">'+
    '<label class="f" for="dfe_who">'+esc(t('Who made it'))+'</label>'+dtsStaffSelectHtml_('dfe_who', f.who, 'data-dfe="who"')+
    '<label class="dtsConf"><input type="checkbox" id="dfe_receipt"'+(f.hasReceipt?' checked':'')+'> 🧾 '+esc(t('Has receipt already'))+'</label>'+
    '<div class="dtsBtns"><button class="btn small" id="dtsFinSave"'+(S.dtsBusy?' disabled':'')+'>'+esc(S.dtsBusy ? t('Saving…') : t('Save'))+'</button><button class="btn ghost small" id="dtsFinCancel">'+esc(t('Cancel'))+'</button>'+
    (f.id ? '<button class="linkbtn danger" id="dtsFinDel" style="width:auto">'+esc(t('Delete'))+'</button>' : '')+'</div></div>';
}
function dtsFinExpHtml_(sch){
  var list=dtsFinIn_('lecture','expense'), f=S.dtsFinForm, n=dtsFinNums_();
  var h=(f && f.kind==='expense') ? dtsFinExpFormHtml_(f) : '<button class="btn small dtsAdd" id="dtsFinAddExp">＋ '+esc(t('Add an expense'))+'</button>';
  h+='<div class="card dtsFinOutCard" id="dtsFinExpenses"><h3 style="margin-top:0">🧾 '+esc(t('Expenses'))+(list.length ? ' · '+esc(dtsMoney2_(dtsFinSum_(list))) : '')+'</h3>';
  if(!list.length) return h+'<p class="sub" style="margin:0">'+esc(t('Nothing spent yet. Add each expense — the day, what kind, what it was for, who made it and how much.'))+'</p></div>';
  h+='<div class="dtsFinCats">'+DTS_FIN_CATS.map(function(c){ var s=dtsFinSum_(list.filter(function(e){ return e.category===c[0]; })); return s ? '<span>'+esc(t(c[1]))+' <b>'+esc(dtsMoney2_(s))+'</b></span>' : ''; }).join('')+'</div>';
  if(n.receiptsOut) h+='<p class="hint" style="margin:6px 0 0" id="dtsFinReceiptsOut">🧾 '+esc(gpT('{n} receipts not given to the office yet',{n:n.receiptsOut}))+(n.noReceipt ? ' · '+esc(gpT('{n} with no receipt',{n:n.noReceipt})) : '')+'</p>';
  h+='<div class="dtsTblWrap"><table class="dtsTbl dtsFinTbl" id="dtsFinExpTbl"><thead><tr><th>'+esc(t('Date'))+'</th><th>'+esc(t('What'))+'</th><th>'+esc(t('Amount'))+'</th><th>'+esc(t('Has receipt'))+'</th><th>'+esc(t('Receipt given to the office'))+'</th></tr></thead><tbody>'+
    list.map(function(e){
      var who=e.who ? dtsStaffName_(e.who) : (e.whoName||'');
      if(e.adv) return '<tr data-dtsfinexp="'+esc(e.id)+'" data-dtsfinadv="'+esc(e.adv)+'"><td data-l="'+esc(t('Date'))+'" class="dtsWhen">'+esc(fmtDayShort_(e.date))+'</td>'+
        '<td data-l="'+esc(t('What'))+'"><button class="dtsFinOpen" data-dtsadvgo="'+esc(e.adv+'|'+e.spendId)+'"><b>'+esc(e.memo)+'</b><span class="rowSub">'+esc([dtsBudLineName_(e.lineId) || dtsFinWord_(DTS_FIN_CATS, e.category), '🤝 '+t('From an advance'), who].filter(Boolean).join(' · '))+'</span></button></td>'+
        '<td data-l="'+esc(t('Amount'))+'" class="dtsFinAmt">'+esc(dtsMoney2_(e.amount))+'</td>'+
        '<td data-l="'+esc(t('Has receipt'))+'">'+(e.hasReceipt ? '🧾' : '<span class="dtsAdvRc none" style="padding:2px 6px">—</span>')+'</td>'+
        '<td data-l="'+esc(t('Receipt given to the office'))+'" class="rowSub">'+esc(t('With the advance'))+'</td></tr>';
      return '<tr data-dtsfinexp="'+esc(e.id)+'"><td data-l="'+esc(t('Date'))+'" class="dtsWhen">'+esc(fmtDayShort_(e.date))+'</td>'+
        '<td data-l="'+esc(t('What'))+'"><button class="dtsFinOpen" data-dtsfinedit="'+esc(e.id)+'"><b>'+esc(e.memo)+'</b><span class="rowSub">'+esc([dtsBudLineName_(e.lineId) || dtsFinWord_(DTS_FIN_CATS, e.category), who].filter(Boolean).join(' · '))+'</span></button></td>'+
        '<td data-l="'+esc(t('Amount'))+'" class="dtsFinAmt">'+esc(dtsMoney2_(e.amount))+'</td>'+
        '<td data-l="'+esc(t('Has receipt'))+'"><label class="dtsFinTick" data-l="'+esc(t('Has receipt'))+'"><input type="checkbox" data-dtsfintick="'+esc(e.id)+'|hasReceipt"'+(e.hasReceipt?' checked':'')+' aria-label="'+esc(t('Has receipt'))+'"></label></td>'+
        '<td data-l="'+esc(t('Receipt given to the office'))+'"><label class="dtsFinTick" data-l="'+esc(t('Receipt given to the office'))+'"><input type="checkbox" data-dtsfintick="'+esc(e.id)+'|toOffice"'+(e.toOffice?' checked':'')+' aria-label="'+esc(t('Receipt given to the office'))+'"></label></td></tr>';
    }).join('')+'</tbody></table></div>'+
    '<div class="dtsBtns"><button class="btn small ghost" id="dtsFinCsvExp">⬇ '+esc(t('Download (CSV)'))+'</button></div></div>';
  return h;
}
/* ---- students: each one's fee, what came in for them, what they still owe ---- */
function dtsFinStuRows_(phase){
  var inc=dtsFinIn_(phase,'income'), paid={};
  inc.forEach(function(e){ if(e.studentId) paid[e.studentId]=(paid[e.studentId]||0)+(Number(e.amount)||0); });
  var studs=dtsStudents_().filter(function(x){ return DTS_FEE_COLS.indexOf(x.column)>-1 || paid[x.id]; });
  Object.keys(paid).forEach(function(id){ if(!studs.some(function(x){ return x.id===id; })){ var x=dtsStudent_(id); studs.push(x || { id:id, name:t('A student no longer listed'), column:'' }); } });
  return studs.map(function(x){
    var fee=phase==='lecture' && DTS_FEE_COLS.indexOf(x.column)>-1 ? dtsFeePrice_(x.feeCat) : 0, p=Math.round((paid[x.id]||0)*100)/100;
    return { id:x.id, name:x.name, cat:x.feeCat||'', country:x.country||'', fee:fee, paid:p, owes:Math.max(0, Math.round((fee-p)*100)/100), accepted:DTS_FEE_COLS.indexOf(x.column)>-1 };
  }).sort(function(a, b){ return b.owes-a.owes || a.name.localeCompare(b.name); });
}
function dtsFinStuHtml_(phase, sch){
  var rows=dtsFinStuRows_(phase), pool=dtsFinSum_(dtsFinIn_(phase,'income').filter(function(e){ return !e.studentId; }));
  var h='<div class="card" id="dtsFinStudents"><h3 style="margin-top:0">🎓 '+esc(phase==='lecture' ? t('Each student’s lecture fee') : t('What came in for each student'))+'</h3>';
  if(!rows.length) return h+'<p class="sub" style="margin:0">'+esc(t('No student accepted for this school yet.'))+'</p>'+(pool ? '<p class="hint" style="margin:6px 0 0">'+esc(dt_(gpT('General DTS pool: {money}',{money:dtsMoney2_(pool)})))+'</p>' : '')+'</div>';
  var tot={ fee:0, paid:0, owes:0 }; rows.forEach(function(r){ tot.fee+=r.fee; tot.paid+=r.paid; tot.owes+=r.owes; });
  if(phase==='lecture'){
    h+='<p class="hint" style="margin:0 0 6px">'+esc(t('The fee is the lecture price for their country (A, B or C). What came in for them comes off it.'))+'</p>'+
      '<div class="dtsTblWrap"><table class="dtsFeeTbl" id="dtsFinStuTbl"><thead><tr><th>'+esc(t('Student'))+'</th><th>'+esc(t('Fee'))+'</th><th>'+esc(t('Paid'))+'</th><th>'+esc(t('Still owes'))+'</th></tr></thead><tbody>'+
      rows.map(function(r){ return '<tr data-dtsfinstu="'+esc(r.id)+'"><td><b>'+esc(r.name)+'</b> '+(r.cat ? '<span class="dtsCat cat'+r.cat+'">'+r.cat+'</span>' : (r.accepted ? '<span class="hint" style="margin:0">'+esc(t('Country not known'))+'</span>' : ''))+'</td>'+
        '<td>'+esc(r.accepted ? dtsMoney2_(r.fee) : '—')+'</td><td>'+esc(dtsMoney2_(r.paid))+'</td><td>'+(r.owes ? '<b>'+esc(dtsMoney2_(r.owes))+'</b>' : (r.accepted && r.fee ? '✅ '+esc(t('Paid')) : '—'))+'</td></tr>'; }).join('')+
      '</tbody><tfoot><tr><td>'+esc(t('Total'))+'</td><td>'+esc(dtsMoney2_(tot.fee))+'</td><td>'+esc(dtsMoney2_(tot.paid))+'</td><td>'+esc(dtsMoney2_(tot.owes))+'</td></tr></tfoot></table></div>';
  } else {
    h+='<div class="dtsTblWrap"><table class="dtsFeeTbl" id="dtsFinStuTbl"><thead><tr><th>'+esc(t('Student'))+'</th><th>'+esc(t('Came in'))+'</th></tr></thead><tbody>'+
      rows.map(function(r){ return '<tr data-dtsfinstu="'+esc(r.id)+'"><td><b>'+esc(r.name)+'</b></td><td>'+esc(dtsMoney2_(r.paid))+'</td></tr>'; }).join('')+
      '</tbody><tfoot><tr><td>'+esc(t('Total'))+'</td><td>'+esc(dtsMoney2_(tot.paid))+'</td></tr></tfoot></table></div>';
  }
  h+='<p class="hint" style="margin:8px 0 0" id="dtsFinPool">'+esc(dt_(gpT('General DTS pool: {money}',{money:dtsMoney2_(pool)})))+' — '+esc(t('given to the school, not to one student.'))+'</p>';
  return h+'<div class="dtsBtns"><button class="btn small ghost" id="dtsFinCsvStu">⬇ '+esc(t('Download (CSV)'))+'</button></div></div>';
}
function dtsFinCsv_(name, head, rows){
  var q=function(v){ v=String(v==null?'':v); return /[",\n]/.test(v) ? '"'+v.replace(/"/g,'""')+'"' : v; };
  var blob=new Blob(['﻿'+[head].concat(rows).map(function(r){ return r.map(q).join(','); }).join('\r\n')], { type:'text/csv;charset=utf-8' });
  var a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download=name.replace(/[^\w\- ]+/g,'').trim()+'.csv';
  document.body.appendChild(a); a.click(); setTimeout(function(){ URL.revokeObjectURL(a.href); a.remove(); }, 1000);
}
function dtsFinPut_(d, msg){
  S.dtsBusy=false;
  if(d && d.ok){ S.dts.fin=d.fin||[]; S.dtsFinForm=null; if(msg) showMsg(msg); return true; }
  var err=d && d.err;
  showMsg(err==='bad_amount' ? t('Put in the amount in US$.') : err==='bad_date' ? t('Pick the day first.') : err==='bad_method' ? dt_(t('Say how it came in: DTS ABA, DTS Cash, Base ABA/Cash or Subsplash/US.')) :
    err==='bad_category' ? t('Pick a category.') : err==='no_memo' ? t('Write what it was for.') : t('Could not save'));
  return false;
}
function dtsFinKeep_(){
  var f=S.dtsFinForm; if(!f) return;
  document.querySelectorAll('[data-dfi],[data-dfe]').forEach(function(el){ var k=el.getAttribute('data-dfi')||el.getAttribute('data-dfe'); f[k]=el.value; });
  var rc=document.getElementById('dfe_receipt'); if(rc) f.hasReceipt=rc.checked;
}
function bindDtsFin_(){
  var d=S.dts; if(!d) return;
  var all=function(sel, fn){ document.querySelectorAll(sel).forEach(function(b){ b.onclick=function(e){ gpTap(); fn(b, e); }; }); };
  all('[data-dtsfinschool]', function(b){ S.dtsSchool=b.getAttribute('data-dtsfinschool'); S.dtsFinForm=null; render(); });
  all('[data-dtsfinphase]', function(b){ S.dtsFinPhase=b.getAttribute('data-dtsfinphase'); S.dtsFinForm=null; render(); });
  all('[data-dtsfinsec]', function(b){ S.dtsFinSec=b.getAttribute('data-dtsfinsec'); S.dtsFinForm=null; S.dtsAdvForm=null; render(); });
  var phase=S.dtsFinPhase==='outreach' ? 'outreach' : 'lecture';
  var ai=document.getElementById('dtsFinAddInc'); if(ai) ai.onclick=function(){ gpTap(); S.dtsFinForm={ kind:'income', phase:phase, date:d.today||todayStr(), method:'', studentId:'', amount:'', note:'' }; render(); };
  var ae=document.getElementById('dtsFinAddExp'); if(ae) ae.onclick=function(){ gpTap(); S.dtsFinForm={ kind:'expense', phase:'lecture', date:d.today||todayStr(), category:'', memo:'', who:(S.me && S.me.id)||'', amount:'', hasReceipt:false }; render(); };
  all('[data-dtsadvgo]', function(b){ var p=b.getAttribute('data-dtsadvgo').split('|'), a=dtsAdvAll_().filter(function(x){ return x.id===p[0]; })[0];
    var e=a && dtsAdvSpends_(a).filter(function(x){ return x.id===p[1]; })[0]; S.dtsFinSec='advances'; S.dtsFinForm=null;
    S.dtsAdvForm=(e && !a.settled) ? { advId:a.id, id:e.id, date:e.date, amount:e.amount, memo:e.memo, lineId:e.lineId||'', category:e.category, hasReceipt:!!e.hasReceipt } : null;
    render(); window.scrollTo(0,0); });
  all('[data-dtsfinedit]', function(b){ var e=dtsFinAll_().filter(function(x){ return x.id===b.getAttribute('data-dtsfinedit'); })[0]; if(e){ S.dtsFinForm=Object.assign({}, e); render(); window.scrollTo(0,0); } });
  all('[data-dfimethod]', function(b){ dtsFinKeep_(); S.dtsFinForm.method=b.getAttribute('data-dfimethod'); render(); });
  all('[data-dfecat]', function(b){ dtsFinKeep_(); S.dtsFinForm.category=b.getAttribute('data-dfecat'); render(); });
  document.querySelectorAll('[data-dfi],[data-dfe]').forEach(function(el){ el.oninput=el.onchange=dtsFinKeep_; });
  var rc=document.getElementById('dfe_receipt'); if(rc) rc.onchange=dtsFinKeep_;
  var ln=document.getElementById('dfe_line');
  if(ln) ln.onchange=function(){ dtsFinKeep_(); var f=S.dtsFinForm, l=dtsBudLine_(f.lineId); if(l && !f.category){ f.category=DTS_BUD_CAT[l.group]||'other'; render(); } };
  bindDtsBud_();
  bindDtsAdv_();
  var cc=document.getElementById('dtsFinCancel'); if(cc) cc.onclick=function(){ S.dtsFinForm=null; render(); };
  var sv=document.getElementById('dtsFinSave');
  if(sv) sv.onclick=function(){
    dtsFinKeep_(); var f=S.dtsFinForm; if(!f || S.dtsBusy) return;
    if(!(Number(f.amount)>0)){ showMsg(t('Put in the amount in US$.')); return; }
    if(f.kind==='income' && !f.method){ showMsg(dt_(t('Say how it came in: DTS ABA, DTS Cash, Base ABA/Cash or Subsplash/US.'))); return; }
    if(f.kind==='expense' && !f.category){ showMsg(t('Pick a category.')); return; }
    if(f.kind==='expense' && !String(f.memo||'').trim()){ showMsg(t('Write what it was for.')); return; }
    var rec=Object.assign({}, f, { schoolId:S.dtsSchool, amount:Number(f.amount) });
    S.dtsBusy=true; render();
    run('dtsFinSave',[S.auth.user,S.auth.pin,rec],function(r){ dtsFinPut_(r, t('Saved')); render(); }, function(){ S.dtsBusy=false; showMsg(t('Connection problem — try again.')); render(); });
  };
  var dl=document.getElementById('dtsFinDel');
  if(dl) dl.onclick=function(){
    var f=S.dtsFinForm; if(!f || !f.id || !gpAsk_(t('Delete this entry?'))) return;
    S.dtsBusy=true; render();
    run('dtsFinDelete',[S.auth.user,S.auth.pin,f.id],function(r){ dtsFinPut_(r, t('Deleted')); render(); }, function(){ S.dtsBusy=false; showMsg(t('Connection problem — try again.')); render(); });
  };
  /* the two ticks in the list save on the spot */
  document.querySelectorAll('[data-dtsfintick]').forEach(function(cb){
    cb.onchange=function(){
      var p=cb.getAttribute('data-dtsfintick').split('|'), e=dtsFinAll_().filter(function(x){ return x.id===p[0]; })[0]; if(!e) return;
      var rec=Object.assign({}, e); rec[p[1]]=cb.checked; e[p[1]]=cb.checked;
      run('dtsFinSave',[S.auth.user,S.auth.pin,rec],function(r){ if(!dtsFinPut_(r)){ e[p[1]]=!cb.checked; } render(); }, function(){ e[p[1]]=!cb.checked; showMsg(t('Connection problem — try again.')); render(); });
    };
  });
  var sch=dtsCurSchool_(), nm=sch ? dtsSchoolName_(sch) : 'DTS';
  var ce=document.getElementById('dtsFinCsvExp');
  if(ce) ce.onclick=function(){ dtsFinCsv_(nm+' - lecture expenses', ['Date','Category','Budget line','What it was for','Who made it','Amount (US$)','Has receipt','Receipt given to the office'],
    dtsFinIn_('lecture','expense').map(function(e){ return [e.date, dtsFinWord_(DTS_FIN_CATS, e.category), dtsBudLineName_(e.lineId), e.memo, e.who ? dtsStaffName_(e.who) : (e.whoName||''), e.amount, e.hasReceipt?'yes':'no', e.toOffice?'yes':'no']; })); };
  var cs=document.getElementById('dtsFinCsvStu');
  if(cs) cs.onclick=function(){
    var rows=dtsFinStuRows_(phase);
    if(phase==='lecture') dtsFinCsv_(nm+' - lecture fees by student', ['Student','Country','Category','Fee (US$)','Paid (US$)','Still owes (US$)'], rows.map(function(r){ return [r.name, r.country, r.cat, r.fee, r.paid, r.owes]; }));
    else dtsFinCsv_(nm+' - outreach income by student', ['Student','Came in (US$)'], rows.map(function(r){ return [r.name, r.paid]; }));
  };
}
/* ==================== Advances from the Finance office (Dec 2026) ====================
   The Finance office gives the DTS team money ahead of spending it — cash, or an ABA transfer — and records it on
   its own page (finance.html → 🤝 Advances, fund 'min|DTS'). Finances → Lecture phase → 💳 Advances is the DTS
   team's side of it, and the team never makes, changes or settles an advance here: that is the office's.
   What the team does is log what it spends from each one — the day, how much, what for, the budget line or the
   category, and whether there is a receipt — and see what is left over. Each open advance is a card: who has it,
   when it was given, how many days it has been out and the office's memo; Advanced · Spent · Left over (red,
   "Over the advance", when more was spent than given); a meter; the spends with a receipt tick that saves at once
   (an unticked one is outlined in orange, with a line under the table); ＋ Log a spend, an inline form.
   Under the cards, what was spent from the open advances by budget line — not counted as spent in the Budget
   until the office settles the advance, because only then are the spends real expenses. Settled advances fold
   away at the bottom, read-only: once the office settles one, each spend logged here becomes one lecture expense
   of the school (dtsAdvConvert_ in api.js, once), so it shows under Expenses and on its budget line.
   An advance belongs to a school: the school its spends were saved under, else the school running on the day it
   was given, else the next school to start, else the latest. The whole list of spends is saved on every change
   (dtsAdvSpendsSave, kept as dtsFin:<campus>.advSpends). The Dashboard's finance card has one line while any is out. */
function dtsAdvAll_(){ return (S.dts && S.dts.finAdvances) || []; }
function dtsAdvSchoolOf_(a){
  var schools=(dtsDb_().schools||[]).slice(); if(!schools.length) return '';
  var sid=a.dts && a.dts.schoolId;
  if(sid && schools.some(function(s){ return s.id===sid; })) return sid;
  var d=a.date||'';
  var on=schools.filter(function(s){ return s.from && s.from<=d && (!s.to || s.to>=d); })[0]; if(on) return on.id;
  var next=schools.filter(function(s){ return s.from && s.from>d; }).sort(function(x, y){ return x.from<y.from ? -1 : 1; })[0]; if(next) return next.id;
  return schools.sort(function(x, y){ return (x.to||x.from||'')<(y.to||y.from||'') ? 1 : -1; })[0].id;
}
function dtsAdvFor_(sid){ return dtsAdvAll_().filter(function(a){ return dtsAdvSchoolOf_(a)===sid; }); }
function dtsAdvOpen_(sid){ return dtsAdvFor_(sid).filter(function(a){ return !a.settled; }); }
function dtsAdvSpends_(a){ return (a.dts && a.dts.spends) || []; }
function dtsAdvNums_(a){
  var sp=dtsAdvSpends_(a), spent=dtsFinSum_(sp);
  return { amt:dtsR2_(a.amt), spent:spent, left:dtsR2_(a.amt-spent), noRec:sp.filter(function(e){ return !e.hasReceipt; }).length };
}
function dtsAdvDays_(a){ var t0=Date.parse((S.dts && S.dts.today)||todayStr()), t1=Date.parse(a.date); return isFinite(t0) && isFinite(t1) ? Math.max(0, Math.round((t0-t1)/864e5)) : 0; }
function dtsAdvWhat_(e){ return dtsBudLineName_(e.lineId) || dtsFinWord_(DTS_FIN_CATS, e.category); }
function dtsAdvTblHtml_(a, edit){
  var sp=dtsAdvSpends_(a).slice().sort(function(x, y){ return x.date<y.date ? -1 : x.date>y.date ? 1 : 0; });
  if(!sp.length) return '<p class="sub" style="margin:8px 0 0">'+esc(edit ? t('Nothing logged yet. Log each thing as you buy it.') : t('Nothing was logged from it here.'))+'</p>';
  return '<div class="dtsTblWrap"><table class="dtsTbl dtsFinTbl dtsAdvTbl"><thead><tr><th>'+esc(t('Date'))+'</th><th>'+esc(t('What'))+'</th><th>'+esc(t('Amount'))+'</th><th>'+esc(t('Receipt'))+'</th></tr></thead><tbody>'+
    sp.map(function(e){
      var what='<b>'+esc(e.memo)+'</b><span class="rowSub">'+esc(dtsAdvWhat_(e))+'</span>';
      return '<tr data-dtsadvrow="'+esc(a.id+'|'+e.id)+'"><td data-l="'+esc(t('Date'))+'" class="dtsWhen">'+esc(fmtDayShort_(e.date))+'</td>'+
        '<td data-l="'+esc(t('What'))+'">'+(edit ? '<button class="dtsFinOpen" data-dtsadvedit="'+esc(a.id+'|'+e.id)+'">'+what+'</button>' : '<span class="dtsFinOpen">'+what+'</span>')+'</td>'+
        '<td data-l="'+esc(t('Amount'))+'" class="dtsFinAmt">'+esc(dtsMoney2_(e.amount))+'</td>'+
        '<td data-l="'+esc(t('Receipt'))+'">'+(edit ? '<label class="dtsFinTick dtsAdvRc'+(e.hasReceipt?'':' none')+'" data-l="'+esc(t('Receipt'))+'"><input type="checkbox" data-dtsadvrc="'+esc(a.id+'|'+e.id)+'"'+(e.hasReceipt?' checked':'')+' aria-label="'+esc(t('Has a receipt'))+'"></label>' :
          (e.hasReceipt ? '🧾' : '—'))+'</td></tr>';
    }).join('')+'</tbody></table></div>';
}
function dtsAdvFormHtml_(f){
  var hasBud=!!dtsBud_();
  return '<div class="dtsAdvForm" id="dtsAdvForm"><h4 style="margin:0 0 6px">'+esc(f.id ? t('Change this spend') : t('Log a spend'))+'</h4>'+
    '<div class="dtsTwo"><div><label class="f" for="dav_date">'+esc(t('Date'))+'</label><input type="date" id="dav_date" data-dav="date" value="'+esc(f.date||'')+'"></div>'+
    '<div><label class="f" for="dav_amount">'+esc(t('Amount (US$)'))+'</label><input type="number" id="dav_amount" data-dav="amount" min="0" step="0.01" inputmode="decimal" value="'+esc(f.amount ? String(f.amount) : '')+'"></div></div>'+
    '<label class="f" for="dav_memo">'+esc(t('What it was for'))+'</label><input type="text" id="dav_memo" data-dav="memo" maxlength="300" placeholder="'+esc(t('e.g. Snacks for the week 2 lectures'))+'" value="'+esc(f.memo||'')+'">'+
    (hasBud ? '<label class="f" for="dav_line">'+esc(t('Which part of the budget'))+'</label>'+dtsBudLineSelectHtml_(f.lineId||'', 'id="dav_line" data-dav="lineId"', t('Not on a line')) : '')+
    '<label class="f">'+esc(t('Category'))+'</label><div class="chips" id="dav_cat">'+DTS_FIN_CATS.map(function(c){ return '<button type="button" class="chip'+(f.category===c[0]?' on':'')+'" data-davcat="'+c[0]+'">'+esc(t(c[1]))+'</button>'; }).join('')+'</div>'+
    '<label class="dtsConf"><input type="checkbox" id="dav_receipt"'+(f.hasReceipt?' checked':'')+'> 🧾 '+esc(t('Has a receipt'))+'</label>'+
    '<div class="dtsBtns"><button class="btn small" id="dtsAdvSave"'+(S.dtsBusy?' disabled':'')+'>'+esc(S.dtsBusy ? t('Saving…') : t('Save'))+'</button><button class="btn ghost small" id="dtsAdvCancel">'+esc(t('Cancel'))+'</button>'+
    (f.id ? '<button class="linkbtn danger" id="dtsAdvDel" style="width:auto">'+esc(t('Delete'))+'</button>' : '')+'</div></div>';
}
function dtsAdvSumHtml_(n){
  var over=n.left<0;
  return '<div class="dtsAdvSum"><div><span>'+esc(t('Advanced'))+'</span><b>'+esc(dtsMoney2_(n.amt))+'</b></div><div><span>'+esc(t('Spent'))+'</span><b>'+esc(dtsMoney2_(n.spent))+'</b></div>'+
    '<div class="'+(over?'over':'left')+'"><span>'+esc(over ? t('Over the advance') : t('Left over'))+'</span><b>'+esc(dtsMoney2_(Math.abs(n.left)))+'</b></div></div>';
}
function dtsAdvCardHtml_(a){
  var n=dtsAdvNums_(a), f=S.dtsAdvForm, days=dtsAdvDays_(a);
  var h='<div class="card dtsAdvCard" data-dtsadv="'+esc(a.id)+'" data-dtsadvkind="'+(a.kind==='aba'?'aba':'cash')+'"><h3 style="margin:0">'+(a.kind==='aba'?'🏦 '+esc(gpT('{money} ABA advance',{money:dtsMoney2_(a.amt)})):'💵 '+esc(gpT('{money} cash advance',{money:dtsMoney2_(a.amt)})))+'</h3>'+
    '<p class="sub" style="margin:2px 0 0">'+esc([a.who, a.kind==='aba'&&a.to ? gpT('sent to {to}',{to:a.to}) : '', gpT('given {day}',{day:fmtDayShort_(a.date)}), days===1 ? t('1 day out') : gpT('{n} days out',{n:days})].filter(Boolean).join(' · '))+'</p>'+
    (a.memo ? '<p class="dtsAdvMemo">“'+esc(a.memo)+'”</p>' : '')+dtsAdvSumHtml_(n)+dtsMeter_(t('Spent from it'), n.spent, n.amt, 'dtsAdvMeter_'+a.id, true)+
    dtsAdvTblHtml_(a, true)+(dtsAdvSpends_(a).length ? '<p class="hint" id="dtsAdvEditHint_'+esc(a.id)+'" style="margin:6px 0 0">✏️ '+esc(t('Tap a spend to change or delete it.'))+'</p>' : '');
  if(n.noRec) h+='<p class="hint dtsAdvRcNote">🧾 '+esc(n.noRec===1 ? t('One spend still needs a receipt — tick its box when you have it.') : gpT('{n} spends still need a receipt — tick each box when you have it.',{n:n.noRec}))+'</p>';
  h+=(f && f.advId===a.id) ? dtsAdvFormHtml_(f) : '<div class="dtsBtns"><button class="btn small dtsAdd" data-dtsadvadd="'+esc(a.id)+'">＋ '+esc(t('Log a spend'))+'</button></div>';
  h+='<p class="hint" style="margin:8px 0 0">'+esc(n.left<0 ? gpT('You’ve spent {money} more than the advance. Bring the receipts to the Finance office — once they settle it, these spends become expenses.',{money:dtsMoney2_(-n.left)})+' '+t('That’s fine — your own money or the exchange rate. The finance office sorts it out when they settle it.') :
    n.left===0 && n.spent ? t('All of it is spent. Bring the receipts to the Finance office — once they settle it, these spends become expenses.') :
    gpT('Bring the receipts and the {money} left over to the Finance office — once they settle it, these spends become expenses.',{money:dtsMoney2_(n.left)}))+'</p>';
  return h+'</div>';
}
function dtsAdvHtml_(sch){
  var open=dtsAdvOpen_(sch.id), done=dtsAdvFor_(sch.id).filter(function(a){ return a.settled; });
  var tot={ amt:0, spent:0 }; open.forEach(function(a){ var n=dtsAdvNums_(a); tot.amt+=n.amt; tot.spent+=n.spent; });
  tot.amt=dtsR2_(tot.amt); tot.spent=dtsR2_(tot.spent); var left=dtsR2_(tot.amt-tot.spent);
  var h='<div class="mmGrid" id="dtsAdvTiles">'+dtsFinTile_(t('Advanced'), tot.amt, open.length===1 ? t('1 out now') : gpT('{n} out now',{n:open.length}))+dtsFinTile_(t('Spent'), tot.spent)+
    (left<0 ? dtsFinTile_(t('Over'), -left, t('more than the advances'), 'dtsFinNeg') : dtsFinTile_(t('Left over'), left))+'</div>';
  if(!open.length) h+='<div class="card" id="dtsAdvNone"><p class="sub" style="margin:0">'+esc(t('No advance is out right now. When the Finance office gives the school cash or an ABA transfer, it shows here — then log what you spend from it.'))+'</p></div>';
  else h+='<div id="dtsAdvOpen">'+open.map(dtsAdvCardHtml_).join('')+'</div>';
  if(open.length){
    var by={}, order=[];
    open.forEach(function(a){ dtsAdvSpends_(a).forEach(function(e){
      var k=e.lineId && dtsBudLineName_(e.lineId) ? 'l:'+e.lineId : 'c:'+e.category;
      if(!by[k]){ by[k]=[k.charAt(0)==='l' ? dtsBudLineName_(e.lineId) : gpT('{cat} · not on a line',{cat:dtsFinWord_(DTS_FIN_CATS, e.category)}), 0, k]; order.push(k); }
      by[k][1]=dtsR2_(by[k][1]+e.amount);
    }); });
    var rows=order.map(function(k){ return by[k]; }).sort(function(x, y){ return y[1]-x[1]; });
    if(rows.length) h+='<div class="card" id="dtsAdvByLine"><h3 style="margin-top:0">📋 '+esc(t('Spent from advances, by budget line'))+'</h3>'+dtsFinBars_(rows, 'data-dtsadvline')+
      '<p class="hint" style="margin:8px 0 0">'+esc(t('Counted as spent in Expenses and the Budget as soon as it is logged.'))+'</p></div>';
  }
  if(done.length){
    var ao=S.dtsAdvOpenSet||{};
    h+='<details class="card dtsAdvDone" id="dtsAdvSettled" data-dtsadvfold="_all"'+(ao._all?' open':'')+'><summary><b>✅ '+esc(gpT('Settled ({n})',{n:done.length}))+'</b></summary>'+
      done.map(function(a){
        var n=dtsAdvNums_(a), st=a.settled||{};
        return '<details class="dtsAdvOld" data-dtsadvfold="'+esc(a.id)+'"'+(ao[a.id]?' open':'')+'><summary><span class="dtsFinWhen">'+esc(fmtDayShort_(st.date))+'</span><span class="dtsFinTxt"><b>'+esc((a.kind==='aba' ? gpT('{money} ABA advance',{money:dtsMoney2_(a.amt)}) : gpT('{money} cash advance',{money:dtsMoney2_(a.amt)}))+(a.who ? ' · '+a.who : ''))+'</b>'+
          '<span class="rowSub">'+esc(gpT('Settled by the office: {spent} spent · {back} returned',{spent:dtsMoney2_(st.spent), back:dtsMoney2_(st.returned)}))+'</span>'+
          (n.spent ? '<span class="rowSub">'+esc(gpT('{money} logged here is now in Expenses',{money:dtsMoney2_(n.spent)}))+'</span>' : '')+'</span></summary>'+
          (a.memo ? '<p class="dtsAdvMemo">“'+esc(a.memo)+'”</p>' : '')+dtsAdvTblHtml_(a, false)+'</details>';
      }).join('')+'</details>';
  }
  return h;
}
/* the Dashboard's finance card: one line while anything is out */
function dtsAdvDashLineHtml_(){
  var sch=dtsCurSchool_(); if(!sch) return '';
  var open=dtsAdvOpen_(sch.id); if(!open.length) return '';
  var amt=0, spent=0; open.forEach(function(a){ var n=dtsAdvNums_(a); amt+=n.amt; spent+=n.spent; });
  var left=dtsR2_(amt-spent);
  return '<p class="hint" style="margin:8px 0 0" id="dtsFinAdvLine">🤝 '+esc(gpT('{money} out on advance from the Finance office · {spent} spent · {left}',{money:dtsMoney2_(amt), spent:dtsMoney2_(spent),
    left:left<0 ? gpT('{money} over',{money:dtsMoney2_(-left)}) : gpT('{money} left over',{money:dtsMoney2_(left)})}))+'</p>';
}
function dtsAdvKeep_(){
  var f=S.dtsAdvForm; if(!f) return;
  document.querySelectorAll('[data-dav]').forEach(function(el){ f[el.getAttribute('data-dav')]=el.value; });
  var rc=document.getElementById('dav_receipt'); if(rc) f.hasReceipt=rc.checked;
}
function dtsAdvSend_(a, spends, msg, undo){
  var sch=dtsCurSchool_(); S.dtsBusy=true;
  run('dtsAdvSpendsSave',[S.auth.user,S.auth.pin,a.id,{ schoolId:dtsAdvSchoolOf_(a) || (sch && sch.id) || '', spends:spends }],function(r){
    S.dtsBusy=false;
    if(r && r.ok){ S.dts.finAdvances=r.advances||[]; S.dtsAdvForm=null; if(msg) showMsg(msg); }
    else { if(undo) undo(); var err=r && r.err;
      showMsg(err==='settled' ? t('The Finance office has settled this advance — its spends can’t change now.') : err==='bad_amount' ? t('Put in the amount in US$.') :
        err==='no_memo' ? t('Write what it was for.') : err==='bad_category' ? t('Pick a category.') : err==='bad_date' ? t('Pick the day first.') : t('Could not save')); }
    render();
  }, function(){ S.dtsBusy=false; if(undo) undo(); showMsg(t('Connection problem — try again.')); render(); });
}
function bindDtsAdv_(){
  if(!document.getElementById('dtsAdvTiles')) return;
  var find=function(id){ return dtsAdvAll_().filter(function(a){ return a.id===id; })[0]; };
  var clean=function(e){ return { id:e.id, date:e.date, amount:e.amount, memo:e.memo, lineId:e.lineId||'', category:e.category, hasReceipt:!!e.hasReceipt }; };
  document.querySelectorAll('[data-dtsadvadd]').forEach(function(b){ b.onclick=function(){ gpTap();
    S.dtsAdvForm={ advId:b.getAttribute('data-dtsadvadd'), date:(S.dts && S.dts.today)||todayStr(), amount:'', memo:'', lineId:'', category:'', hasReceipt:true }; render(); }; });
  document.querySelectorAll('[data-dtsadvedit]').forEach(function(b){ b.onclick=function(){ gpTap();
    var p=b.getAttribute('data-dtsadvedit').split('|'), a=find(p[0]), e=a && dtsAdvSpends_(a).filter(function(x){ return x.id===p[1]; })[0];
    if(e){ S.dtsAdvForm=Object.assign({ advId:a.id }, clean(e)); render(); } }; });
  document.querySelectorAll('[data-davcat]').forEach(function(b){ b.onclick=function(){ gpTap(); dtsAdvKeep_(); S.dtsAdvForm.category=b.getAttribute('data-davcat'); render(); }; });
  document.querySelectorAll('[data-dav]').forEach(function(el){ el.oninput=el.onchange=dtsAdvKeep_; });
  var rc=document.getElementById('dav_receipt'); if(rc) rc.onchange=dtsAdvKeep_;
  var ln=document.getElementById('dav_line');
  if(ln) ln.onchange=function(){ dtsAdvKeep_(); var f=S.dtsAdvForm, l=dtsBudLine_(f.lineId); if(l){ f.category=DTS_BUD_CAT[l.group]||'other'; render(); } };
  var cc=document.getElementById('dtsAdvCancel'); if(cc) cc.onclick=function(){ S.dtsAdvForm=null; render(); };
  var sv=document.getElementById('dtsAdvSave');
  if(sv) sv.onclick=function(){
    dtsAdvKeep_(); var f=S.dtsAdvForm, a=f && find(f.advId); if(!a || S.dtsBusy) return;
    if(!(Number(f.amount)>0)){ showMsg(t('Put in the amount in US$.')); return; }
    if(!String(f.memo||'').trim()){ showMsg(t('Write what it was for.')); return; }
    if(!f.category){ showMsg(t('Pick a category.')); return; }
    var rec=clean(Object.assign({}, f, { amount:Math.round(Number(f.amount)*100)/100, memo:String(f.memo).trim() }));
    var list=dtsAdvSpends_(a).map(clean);
    if(f.id) list=list.map(function(x){ return x.id===f.id ? rec : x; }); else list.push(rec);
    dtsAdvSend_(a, list, t('Saved'));
    render();
  };
  var dl=document.getElementById('dtsAdvDel');
  if(dl) dl.onclick=function(){
    var f=S.dtsAdvForm, a=f && find(f.advId); if(!a || !f.id || !gpAsk_(t('Delete this spend?'))) return;
    dtsAdvSend_(a, dtsAdvSpends_(a).map(clean).filter(function(x){ return x.id!==f.id; }), t('Deleted')); render();
  };
  /* the receipt tick saves the moment it changes */
  document.querySelectorAll('[data-dtsadvrc]').forEach(function(cb){
    cb.onchange=function(){
      var p=cb.getAttribute('data-dtsadvrc').split('|'), a=find(p[0]); if(!a) return;
      var e=dtsAdvSpends_(a).filter(function(x){ return x.id===p[1]; })[0]; if(!e) return;
      var was=!!e.hasReceipt; e.hasReceipt=cb.checked;
      dtsAdvSend_(a, dtsAdvSpends_(a).map(clean), '', function(){ e.hasReceipt=was; }); render();
    };
  });
  document.querySelectorAll('[data-dtsadvfold]').forEach(function(d){ d.ontoggle=function(){ (S.dtsAdvOpenSet=S.dtsAdvOpenSet||{})[d.getAttribute('data-dtsadvfold')]=d.open; }; });
}
/* ==================== The lecture budget (Nov 2026, Sinin) ====================
   "This is our DTS budget from last year … incorporate this into the budget … so that we can also do
   breakdowns of material costs and honorariums … and show that we are keeping in track with our expenses."
   Finances → Lecture phase → 📋 Budget: the school's plan, line by line, in the groups of the base's own
   budget sheet (materials of training 60000, student hospitality 60100, speaker hospitality 60200, staff
   hospitality 60300, honorariums 60207, other). A line's plan is each × how many — the planned students,
   students and staff, or its own number. An expense names its line (Expenses → "Budget line"), so each
   line and each group shows planned, spent and left, and the top says how far through the school we are
   against how much of the plan is spent. Stored by dtsFinBudgetSave (api.js) on dtsFin:<campus>.budgets. */
var DTS_BUD_GROUPS=[['materials','📚','Materials of training','60000'],['students','🎓','Student hospitality','60100'],['speakers','🎤','Speaker hospitality','60200'],
  ['staff','🙌','Staff hospitality','60300'],['honoraria','💝','Honorariums','60207'],['housing','🏠','Housing & food',''],['other','🧩','Other','']];
var DTS_BUD_CAT={ materials:'supplies', students:'food', speakers:'food', staff:'food', honoraria:'honorarium', housing:'housing', other:'other' };
/* the base's January DTS budget, as it was planned: 23 students and 8 staff (amounts only — no names) */
var DTS_BUD_TEMPLATE={ students:23, staff:8, income:[['From the previous DTS',500],['Donations',0]], lines:[
  ['materials','','Whiteboard markers, ink, erasers',1,'student'],['materials','','Student journal and handbook',3.25,'student'],['materials','','Graduation supplies',3,'student'],
  ['materials','','Books / Bible (planner)',10,'student'],['materials','','Printing and copies (banners …)',7,'student'],['materials','','Bookshelf',0,'',16],
  ['students','','Lecture snacks',22.5,'student'],['students','','International student hospitality',0,'',0],['students','','Picking up students',1,'student'],
  ['students','','Welcome day (snacks, drinks)',3.5,'student'],['students','','Welcome baskets (snacks, toothpaste, toothbrush, detergent)',3,'student'],
  ['students','','T-shirts',7,'people'],['students','','Classroom decorations',1.5,'student'],['students','','Graduation night',2,'student'],
  ['students','','Love feast (sending out, week 7)',5,'people'],['students','','Graduation dinner',7,'people'],['students','','Special events',3,'student'],['students','','Sunday food',8,'student'],
  ['speakers','','Food for speakers',10,'',12],['speakers','','Meals',10,'',12],['speakers','','Gifts (welcome baskets)',5,'',12],['speakers','','Base costs ($10 a day)',60,'',10],
  ['speakers','','Transport',60,'',10],['speakers','','Snacks for speakers and translators',30,'',12],
  ['staff','','Gifts',0,'',8],['staff','','Meals',10,'',10],['staff','','Training snacks',5,'',10],['staff','','Training events',10,'',10],['staff','','Training resources',1.5,'',10],
  ['honoraria','60207','Outside speaker honorarium',200,'',4],['honoraria','60207','Cambodian speaker (from outside) honorarium',100,'',6],['honoraria','60207','Internal speaker honorarium',25,'',2],
  ['honoraria','','Translator gift',10,'',12],
  /* the base fee for housing and food, 3 months, by fee category (Khmer students are C) — paid on to the base */
  ['housing','','Base fee — Country C and Cambodia, single (3 months)',321,'C'],['housing','','Base fee — Country B, single (3 months)',495,'B'],
  ['housing','','Base fee — Country A, single (3 months)',660,'A'],['housing','','Base fee — Country C and Cambodia, married couple (3 months)',600,'',0],
  ['housing','','Base fee — Country B, married couple (3 months)',960,'',0],['housing','','Base fee — Country A, married couple (3 months)',1200,'',0],
  ['other','60130','Admin fees (course registration)',5,'student'],['other','60135','Communications',0,'student'],['other','','Skills training',5,'',22],
  ['other','','GP DTS trip',11,'',33],['other','','Deposit',20,'',18]] };
function dtsBudId_(pre){ return pre+Date.now().toString(36)+Math.random().toString(36).slice(2,6); }
function dtsBudFromTemplate_(){
  var T=DTS_BUD_TEMPLATE, acc=dtsFees_(dtsStudents_()), n=acc.A+acc.B+acc.C+acc.unknown;
  return { students:n||T.students, staff:T.staff,
    income:T.income.map(function(x){ return { id:dtsBudId_('bi'), name:x[0], amount:x[1] }; }),
    lines:T.lines.map(function(x){ return { id:dtsBudId_('bl'), group:x[0], code:x[1], name:x[2], each:x[3], per:x[4], count:x[4] ? 0 : (x[5]||0) }; }) };
}
function dtsBudOf_(id){ return ((S.dts && S.dts.finBudgets) || {})[id] || null; }
function dtsBud_(){ return dtsBudOf_(S.dtsSchool); }
function dtsBudLine_(id){ var b=dtsBud_(); return id && b ? (b.lines||[]).filter(function(l){ return l.id===id; })[0] || null : null; }
function dtsBudLineName_(id){ var l=dtsBudLine_(id); return l ? l.name : ''; }
function dtsBudCats_(){ return dtsFees_(dtsStudents_()); }
function dtsBudCount_(b, l, cats){
  if(l.per==='A' || l.per==='B' || l.per==='C') return ((cats || dtsBudCats_())[l.per])||0;
  return l.per==='student' ? (b.students||0) : l.per==='people' ? (b.students||0)+(b.staff||0) : (l.count||0);
}
function dtsR2_(n){ return Math.round((Number(n)||0)*100)/100; }
/* the plan with what has been spent: each line, each group, the whole */
function dtsBudCalc_(){
  var b=dtsBud_(); if(!b) return null;
  var exp=dtsFinIn_('lecture','expense'), spentBy={}, loose=[], cats=dtsBudCats_();
  exp.forEach(function(e){ if(e.lineId && dtsBudLine_(e.lineId)) spentBy[e.lineId]=(spentBy[e.lineId]||0)+(Number(e.amount)||0); else loose.push(e); });
  var groups=DTS_BUD_GROUPS.map(function(g){
    var lines=(b.lines||[]).filter(function(l){ return l.group===g[0]; }).map(function(l){
      var n=dtsBudCount_(b, l, cats), planned=dtsR2_(l.each*n), spent=dtsR2_(spentBy[l.id]);
      return { l:l, n:n, planned:planned, spent:spent, left:dtsR2_(planned-spent) };
    });
    var planned=dtsR2_(lines.reduce(function(a, x){ return a+x.planned; }, 0)), spent=dtsR2_(lines.reduce(function(a, x){ return a+x.spent; }, 0));
    return { id:g[0], icon:g[1], name:g[2], code:g[3], lines:lines, planned:planned, spent:spent, left:dtsR2_(planned-spent) };
  });
  var planned=dtsR2_(groups.reduce(function(a, g){ return a+g.planned; }, 0)), onLines=dtsR2_(groups.reduce(function(a, g){ return a+g.spent; }, 0));
  var looseSum=dtsFinSum_(loose), spent=dtsR2_(onLines+looseSum);
  var fees=cats.total, other=dtsR2_((b.income||[]).reduce(function(a, x){ return a+(Number(x.amount)||0); }, 0));
  /* the base fee comes in with the students and goes on to the base: income as much as it is spending */
  var hg=groups.filter(function(g){ return g.id==='housing'; })[0], baseFees=hg ? hg.planned : 0;
  return { b:b, groups:groups, planned:planned, spent:spent, left:dtsR2_(planned-spent), loose:loose, looseSum:looseSum, cats:cats, hasHousing:!!(hg && hg.lines.length),
    fees:fees, baseFees:baseFees, otherIncome:other, income:dtsR2_(fees+baseFees+other), balance:dtsR2_(fees+baseFees+other-planned) };
}
/* how far through the school we are — the dates of the school on show */
function dtsBudPace_(B){
  var sch=dtsCurSchool_(); if(!sch || !sch.from || !sch.to || !(B.planned>0)) return null;
  var day=function(d){ return Math.round(new Date(d+'T00:00:00Z').getTime()/864e5); };
  var today=(S.dts && S.dts.today) || todayStr(), a=day(sch.from), z=day(sch.to), n=day(today);
  if(!(z>a)) return null;
  var time=Math.max(0, Math.min(100, Math.round((n-a)/(z-a)*100))), money=Math.round(B.spent/B.planned*100);
  return { time:time, money:money, started:n>=a, over:money>time+10 && n>=a };
}
function dtsBudHtml_(sch){
  var B=dtsBudCalc_(), h='';
  if(!B){
    var others=((S.dts && S.dts.db && S.dts.db.schools) || []).filter(function(s){ return s.id!==sch.id && dtsBudOf_(s.id); });
    return '<div class="card" id="dtsBudStart"><h3 style="margin-top:0">📋 '+esc(gpT('A budget for {school}',{school:dtsSchoolName_(sch)}))+'</h3>'+
      '<p class="sub" style="margin:0 0 10px">'+esc(t('Plan the lecture phase line by line — materials, hospitality, honorariums and the rest — then pick the line each expense was for, to see what is left on each one.'))+'</p>'+
      '<div class="dtsBtns" style="flex-direction:column;align-items:stretch">'+
      (sttOn_() ? '' : '<button class="btn small" id="dtsBudTemplate">'+esc(t('Start from last year’s DTS budget'))+'</button>')+
      others.map(function(s){ return '<button class="btn small ghost" data-dtsbudcopy="'+esc(s.id)+'">'+esc(gpT('Copy the budget of {school}',{school:dtsSchoolName_(s)}))+'</button>'; }).join('')+
      '<button class="btn small ghost" id="dtsBudEmpty">'+esc(t('Start with an empty budget'))+'</button></div></div>';
  }
  var b=B.b, pace=dtsBudPace_(B);
  h+='<div class="card" id="dtsBudSum"><h3 style="margin-top:0">📋 '+esc(gpT('Budget — {school}',{school:dtsSchoolName_(sch)}))+'</h3>'+
    '<div class="mmGrid">'+dtsFinTile_(t('Planned spending'), B.planned)+dtsFinTile_(t('Spent'), B.spent)+dtsFinTile_(t('Left of the plan'), B.left, '', B.left<0 ? 'dtsFinNeg' : '')+'</div>'+
    dtsMeter_(t('Spent of the planned spending'), B.spent, B.planned, 'dtsBudMeter', true)+
    (pace ? '<p class="hint'+(pace.over ? ' dtsBudWarn' : '')+'" style="margin:0 0 6px" id="dtsBudPace">'+(pace.over ? '⚠️ ' : '⏱ ')+
      esc(!pace.started ? t('The school hasn’t started yet.') : gpT('{time}% of the school is done and {money}% of the budget is spent.',{time:pace.time, money:pace.money}))+
      (pace.over ? ' '+esc(t('Spending is ahead of the school — look at the groups below.')) : '')+'</p>' : '')+
    '<div class="dtsFinLabel" style="margin-top:10px">'+esc(t('The plan'))+'</div>'+
    '<div class="cafeLine"><span>'+esc(t('Fees of the students accepted'))+'</span><b>'+esc(dtsMoney2_(B.fees))+'</b></div>'+
    (B.hasHousing ? '<div class="cafeLine" id="dtsBudBaseFees"><span>'+esc(t('Base fees for housing and food (paid on to the base)'))+'</span><b>'+esc(dtsMoney2_(B.baseFees))+'</b></div>' : '')+
    (b.income||[]).map(function(x){ return '<div class="cafeLine" data-dtsbudinc="'+esc(x.id)+'"><span>'+esc(x.name)+'</span><b>'+esc(dtsMoney2_(x.amount))+'</b></div>'; }).join('')+
    '<div class="cafeLine"><span>'+esc(t('Planned spending'))+'</span><b>− '+esc(dtsMoney2_(B.planned))+'</b></div>'+
    '<div class="cafeLine" id="dtsBudBalance"><span><b>'+esc(t('Planned balance'))+'</b></span><b'+(B.balance<0?' class="dtsNegTxt"':'')+'>'+esc(dtsMoney2_(B.balance))+'</b></div>'+
    '<p class="hint" style="margin:6px 0 0" id="dtsBudPeople">'+esc(gpT('Planned for {s} students and {n} staff.',{s:b.students||0, n:b.staff||0}))+'</p>'+
    (S.dtsBudSet ? dtsBudSetHtml_(S.dtsBudSet) : '<div class="dtsBtns"><button class="btn small ghost" id="dtsBudSetOpen">✏️ '+esc(t('People and other income'))+'</button></div>')+'</div>';
  if(B.loose.length) h+='<div class="card dtsFeeWarn" id="dtsBudLoose"><h3 style="margin-top:0">🧾 '+esc(gpT('{n} expenses not on a budget line · {money}',{n:B.loose.length, money:dtsMoney2_(B.looseSum)}))+'</h3>'+
    '<p class="sub" style="margin:0 0 6px">'+esc(t('Pick the line each one was for, so it counts against it.'))+'</p>'+
    B.loose.map(function(e){ return '<div class="dtsBudLooseRow"><span><b>'+esc(e.memo)+'</b><span class="rowSub">'+esc(fmtDayShort_(e.date)+' · '+dtsMoney2_(e.amount))+'</span></span>'+
      (e.adv ? '<button class="btn small ghost" data-dtsadvgo="'+esc(e.adv+'|'+e.spendId)+'">🤝 '+esc(t('Pick its line on Advances'))+'</button>'
        : dtsBudLineSelectHtml_('', 'data-dtsbudlink="'+esc(e.id)+'" aria-label="'+esc(t('Budget line'))+'"', t('Pick a line…')))+'</div>'; }).join('')+'</div>';
  var open=S.dtsBudOpen||{};
  h+=B.groups.map(function(g){
    var pct=g.planned>0 ? Math.round(g.spent/g.planned*100) : 0, edit=S.dtsBudEdit && S.dtsBudEdit.group===g.id ? S.dtsBudEdit : null;
    return '<details class="dtsPhase dtsBudGroup" data-dtsbudgroup="'+g.id+'"'+(open[g.id] || edit ? ' open' : '')+'><summary>'+
      '<span class="dtsPhaseName">'+g.icon+' '+esc(t(g.name))+(g.code ? ' <span class="hint" style="margin:0;font-weight:400">'+esc(g.code)+'</span>' : '')+'</span>'+
      '<span class="dtsPhaseLine"><b'+(g.left<0?' class="dtsNegTxt"':'')+'>'+esc(gpT('{a} of {b}',{a:dtsMoney2_(g.spent), b:dtsMoney2_(g.planned)}))+'</b>'+(g.planned>0 ? ' · '+pct+'%' : '')+
        (g.left<0 ? ' · '+esc(gpT('over by {money}',{money:dtsMoney2_(-g.left)})) : '')+'</span>'+
      '<span class="dtsMeter'+(g.left<0 ? ' over' : '')+'" style="display:block;margin-top:4px"><i style="width:'+Math.max(0, Math.min(100, pct))+'%"></i></span></summary>'+
      '<div class="dtsPhaseBody">'+(g.id==='housing' ? '<div class="dtsBudCats" id="dtsBudCats"><span class="dtsBudCatsH">'+esc(t('Accepted for this school — counted from the portal'))+'</span>'+
        ['A','B','C'].map(function(c){ return '<span data-dtsbudcat="'+c+'"><span class="dtsCat cat'+c+'">'+c+'</span> <b>'+(B.cats[c]||0)+'</b></span>'; }).join('')+
        '</div><p class="hint" style="margin:0 0 6px" id="dtsBudHousingNote">'+esc(t('The base fee each student pays for housing and food for the 3 months, by their fee category, passed on to the base. It comes in with the students, so in the plan it balances out.'))+
        (B.cats.unknown ? ' ⚠️ '+esc(gpT('{n} accepted students have no category yet, so their base fee isn’t counted.',{n:B.cats.unknown})) : '')+'</p>' : '')+
      (!sttOn_() && !g.lines.length && DTS_BUD_TEMPLATE.lines.some(function(x){ return x[0]===g.id; }) ? '<button class="btn small dtsAdd" data-dtsbudtpl="'+g.id+'">'+esc(t('Add last year’s lines'))+'</button> ' : '')+(g.lines.length ? '<div class="dtsTblWrap"><table class="dtsTbl dtsBudTbl"><thead><tr><th>'+esc(t('Line'))+'</th><th>'+esc(t('Planned'))+'</th><th>'+esc(t('Spent'))+'</th><th>'+esc(t('Left'))+'</th></tr></thead><tbody>'+
        g.lines.map(function(x){
          return '<tr data-dtsbudline="'+esc(x.l.id)+'" tabindex="0"'+(x.left<0 ? ' class="dtsBudOver"' : '')+'><td><b>'+esc(x.l.name)+'</b><span class="rowSub">'+esc(dtsBudHow_(x.l, x.n))+'</span></td>'+
            '<td>'+esc(dtsMoney2_(x.planned))+'</td><td>'+esc(dtsMoney2_(x.spent))+'</td><td><b'+(x.left<0?' class="dtsNegTxt"':'')+'>'+esc(dtsMoney2_(x.left))+'</b></td></tr>'+
            (edit && edit.id===x.l.id ? '<tr class="dtsBudEditRow"><td colspan="4">'+dtsBudLineFormHtml_(edit)+'</td></tr>' : '');
        }).join('')+'</tbody></table></div>' : '<p class="sub" style="margin:0 0 6px">'+esc(t('No lines yet.'))+'</p>')+
      (edit && edit.isNew ? dtsBudLineFormHtml_(edit) : '<button class="btn small ghost dtsAdd" data-dtsbudadd="'+g.id+'">＋ '+esc(t('Add a line'))+'</button>')+
      '</div></details>';
  }).join('');
  h+='<div class="dtsBtns" style="margin-top:12px"><button class="btn small ghost" id="dtsBudCsv">⬇ '+esc(t('Download (CSV)'))+'</button>'+
    '<button class="linkbtn danger" id="dtsBudRemove" style="width:auto">'+esc(t('Remove this budget'))+'</button></div>';
  return h;
}
function dtsBudHow_(l, n){
  var each=dtsMoney2_(l.each);
  if(l.per==='student') return gpT('{each} × {n} students',{each:each, n:n});
  if(l.per==='people') return gpT('{each} × {n} students and staff',{each:each, n:n});
  if(l.per==='A' || l.per==='B' || l.per==='C') return gpT('{each} × {n} accepted from Country {c}',{each:each, n:n, c:l.per});
  return each+' × '+n+(l.code ? ' · '+l.code : '');
}
function dtsBudLineFormHtml_(f){
  return '<div class="dtsForm dtsBudForm" id="dtsBudForm">'+
    '<label class="f" for="dbl_name">'+esc(t('Line'))+'</label><input type="text" id="dbl_name" data-dbl="name" maxlength="120" placeholder="'+esc(t('e.g. Lecture snacks'))+'" value="'+esc(f.name||'')+'">'+
    '<div class="dtsTwo"><div><label class="f" for="dbl_each">'+esc(t('Amount each (US$)'))+'</label><input type="number" id="dbl_each" data-dbl="each" min="0" step="0.01" inputmode="decimal" value="'+esc(f.each===''||f.each==null ? '' : String(f.each))+'"></div>'+
    '<div><label class="f" for="dbl_code">'+esc(t('Account code (optional)'))+'</label><input type="text" id="dbl_code" data-dbl="code" maxlength="20" value="'+esc(f.code||'')+'"></div></div>'+
    '<label class="f">'+esc(t('How many'))+'</label><div class="chips" id="dbl_per">'+[['student','Each student'],['people','Each student and staff']].concat(f.group==='housing' || /^[ABC]$/.test(f.per||'') ? [['C','Each Country C student'],['B','Each Country B student'],['A','Each Country A student']] : []).concat([['','A number']]).map(function(x){
      return '<button type="button" class="chip'+((f.per||'')===x[0]?' on':'')+'" data-dblper="'+x[0]+'">'+esc(t(x[1]))+'</button>'; }).join('')+'</div>'+
    (f.per ? '' : '<input type="number" id="dbl_count" data-dbl="count" min="0" step="1" inputmode="numeric" aria-label="'+esc(t('How many'))+'" value="'+esc(f.count===''||f.count==null ? '' : String(f.count))+'">')+
    '<div class="dtsBtns"><button class="btn small" id="dtsBudLineSave"'+(S.dtsBusy?' disabled':'')+'>'+esc(S.dtsBusy ? t('Saving…') : t('Save'))+'</button><button class="btn ghost small" id="dtsBudLineCancel">'+esc(t('Cancel'))+'</button>'+
    (f.isNew ? '' : '<button class="linkbtn danger" id="dtsBudLineDel" style="width:auto">'+esc(t('Delete'))+'</button>')+'</div></div>';
}
function dtsBudSetHtml_(f){
  return '<div class="dtsForm" id="dtsBudSetForm" style="margin-top:10px">'+
    '<div class="dtsTwo"><div><label class="f" for="dbs_students">'+esc(t('Students planned for'))+'</label><input type="number" id="dbs_students" min="0" step="1" inputmode="numeric" value="'+esc(String(f.students||0))+'"></div>'+
    '<div><label class="f" for="dbs_staff">'+esc(t('Staff'))+'</label><input type="number" id="dbs_staff" min="0" step="1" inputmode="numeric" value="'+esc(String(f.staff||0))+'"></div></div>'+
    '<p class="hint" style="margin:4px 0 0">'+esc(gpT('{n} students are accepted so far.',{n:(function(){ var x=dtsFees_(dtsStudents_()); return x.A+x.B+x.C+x.unknown; })()}))+'</p>'+
    '<label class="f">'+esc(t('Other income (beyond the students’ fees)'))+'</label>'+
    (f.income||[]).map(function(x, i){ return '<div class="dtsTwo dtsBudIncRow"><div><input type="text" data-dbsinc="'+i+'|name" maxlength="120" aria-label="'+esc(t('Name'))+'" value="'+esc(x.name||'')+'"></div>'+
      '<div style="display:flex;gap:6px;align-items:center"><input type="number" data-dbsinc="'+i+'|amount" min="0" step="0.01" inputmode="decimal" aria-label="'+esc(t('Amount (US$)'))+'" value="'+esc(String(x.amount||0))+'">'+
      '<button type="button" class="linkbtn danger" data-dbsincdel="'+i+'" style="width:auto" aria-label="'+esc(t('Remove'))+'">✕</button></div></div>'; }).join('')+
    '<button type="button" class="linkbtn" id="dbsIncAdd" style="width:auto">＋ '+esc(t('Add income'))+'</button>'+
    '<div class="dtsBtns"><button class="btn small" id="dtsBudSetSave"'+(S.dtsBusy?' disabled':'')+'>'+esc(S.dtsBusy ? t('Saving…') : t('Save'))+'</button><button class="btn ghost small" id="dtsBudSetCancel">'+esc(t('Cancel'))+'</button></div></div>';
}
/* the select of lines, grouped — on the expense form and for an expense on no line */
function dtsBudLineSelectHtml_(cur, attr, none){
  var b=dtsBud_(); if(!b) return '';
  return '<select '+attr+'><option value="">'+esc(none)+'</option>'+DTS_BUD_GROUPS.map(function(g){
    var ls=(b.lines||[]).filter(function(l){ return l.group===g[0]; }); if(!ls.length) return '';
    return '<optgroup label="'+esc(t(g[2]))+'">'+ls.map(function(l){ return '<option value="'+esc(l.id)+'"'+(cur===l.id?' selected':'')+'>'+esc(l.name)+'</option>'; }).join('')+'</optgroup>';
  }).join('')+'</select>';
}
function dtsBudLineFieldHtml_(f){
  if(!dtsBud_()) return '';
  return '<label class="f" for="dfe_line">'+esc(t('Budget line'))+'</label>'+dtsBudLineSelectHtml_(f.lineId||'', 'id="dfe_line" data-dfe="lineId"', t('Not on a line'));
}
function dtsBudSave_(b, msg, after){
  S.dtsBusy=true; render();
  run('dtsFinBudgetSave',[S.auth.user,S.auth.pin,S.dtsSchool,b],function(r){
    S.dtsBusy=false;
    if(r && r.ok){ S.dts.finBudgets=r.budgets||{}; if(after) after(); if(msg) showMsg(msg); }
    else showMsg(t('Could not save'));
    render();
  }, function(){ S.dtsBusy=false; showMsg(t('Connection problem — try again.')); render(); });
}
function dtsBudCopy_(b){ return JSON.parse(JSON.stringify({ students:b.students||0, staff:b.staff||0, lines:b.lines||[], income:b.income||[] })); }
function dtsBudKeep_(){
  var f=S.dtsBudEdit; if(!f) return;
  document.querySelectorAll('[data-dbl]').forEach(function(el){ f[el.getAttribute('data-dbl')]=el.value; });
}
function dtsBudSetKeep_(){
  var f=S.dtsBudSet; if(!f) return;
  var st=document.getElementById('dbs_students'), sf=document.getElementById('dbs_staff');
  if(st) f.students=st.value; if(sf) f.staff=sf.value;
  document.querySelectorAll('[data-dbsinc]').forEach(function(el){ var p=el.getAttribute('data-dbsinc').split('|'); if(f.income[+p[0]]) f.income[+p[0]][p[1]]=el.value; });
}
function bindDtsBud_(){
  var all=function(sel, fn){ document.querySelectorAll(sel).forEach(function(b){ b.onclick=function(e){ gpTap(); fn(b, e); }; }); };
  var tp=document.getElementById('dtsBudTemplate'); if(tp) tp.onclick=function(){ gpTap(); dtsBudSave_(dtsBudFromTemplate_(), t('Budget started')); };
  var em=document.getElementById('dtsBudEmpty'); if(em) em.onclick=function(){ gpTap(); var x=dtsFees_(dtsStudents_()); dtsBudSave_({ students:x.A+x.B+x.C+x.unknown, staff:0, lines:[], income:[] }, t('Budget started')); };
  all('[data-dtsbudcopy]', function(b){ var src=dtsBudOf_(b.getAttribute('data-dtsbudcopy')); if(!src) return; var c=dtsBudCopy_(src);
    c.lines.forEach(function(l){ l.id=dtsBudId_('bl'); }); c.income.forEach(function(l){ l.id=dtsBudId_('bi'); }); dtsBudSave_(c, t('Budget started')); });
  document.querySelectorAll('details[data-dtsbudgroup]').forEach(function(d){ d.ontoggle=function(){ S.dtsBudOpen=S.dtsBudOpen||{}; S.dtsBudOpen[d.getAttribute('data-dtsbudgroup')]=d.open; }; });
  all('[data-dtsbudline]', function(b){ var l=dtsBudLine_(b.getAttribute('data-dtsbudline')); if(!l) return; S.dtsBudEdit=Object.assign({}, l); render(); });
  document.querySelectorAll('[data-dtsbudline]').forEach(function(r){ r.onkeydown=function(e){ if(e.key==='Enter'){ e.preventDefault(); r.click(); } }; });
  all('[data-dtsbudtpl]', function(b){
    var g=b.getAttribute('data-dtsbudtpl'), bud=dtsBud_(); if(!bud) return;
    var c=dtsBudCopy_(bud);
    DTS_BUD_TEMPLATE.lines.filter(function(x){ return x[0]===g; }).forEach(function(x){ c.lines.push({ id:dtsBudId_('bl'), group:x[0], code:x[1], name:x[2], each:x[3], per:x[4], count:x[4] ? 0 : (x[5]||0) }); });
    S.dtsBudOpen=S.dtsBudOpen||{}; S.dtsBudOpen[g]=true;
    dtsBudSave_(c, t('Saved'));
  });
  all('[data-dtsbudadd]', function(b){ S.dtsBudEdit={ isNew:true, id:dtsBudId_('bl'), group:b.getAttribute('data-dtsbudadd'), name:'', code:'', each:'', per:'student', count:'' }; render(); var n=document.getElementById('dbl_name'); if(n) n.focus(); });
  document.querySelectorAll('[data-dbl]').forEach(function(el){ el.oninput=dtsBudKeep_; });
  all('[data-dblper]', function(b){ dtsBudKeep_(); S.dtsBudEdit.per=b.getAttribute('data-dblper'); render(); });
  var lc=document.getElementById('dtsBudLineCancel'); if(lc) lc.onclick=function(){ S.dtsBudEdit=null; render(); };
  var ls=document.getElementById('dtsBudLineSave');
  if(ls) ls.onclick=function(){
    dtsBudKeep_(); var f=S.dtsBudEdit, b=dtsBud_(); if(!f || !b || S.dtsBusy) return;
    if(!String(f.name||'').trim()){ showMsg(t('Give the line a name.')); return; }
    var each=Number(f.each); if(!(each>=0) || f.each===''){ showMsg(t('Put in the amount each, in US$.')); return; }
    var line={ id:f.id, group:f.group, code:String(f.code||'').trim(), name:String(f.name).trim(), each:each, per:f.per||'', count:f.per ? 0 : Math.max(0, Math.round(Number(f.count)||0)) };
    var c=dtsBudCopy_(b), at=c.lines.findIndex(function(l){ return l.id===line.id; });
    if(at>-1) c.lines[at]=line; else c.lines.push(line);
    S.dtsBudOpen=S.dtsBudOpen||{}; S.dtsBudOpen[f.group]=true;
    dtsBudSave_(c, t('Saved'), function(){ S.dtsBudEdit=null; });
  };
  var ld=document.getElementById('dtsBudLineDel');
  if(ld) ld.onclick=function(){
    var f=S.dtsBudEdit, b=dtsBud_(); if(!f || !b) return;
    var used=dtsFinIn_('lecture','expense').filter(function(e){ return e.lineId===f.id; }).length;
    if(!gpAsk_(used ? gpT('Delete this line? Its {n} expenses will show as not on a line.',{n:used}) : t('Delete this line?'))) return;
    var c=dtsBudCopy_(b); c.lines=c.lines.filter(function(l){ return l.id!==f.id; });
    dtsBudSave_(c, t('Deleted'), function(){ S.dtsBudEdit=null; });
  };
  var so=document.getElementById('dtsBudSetOpen'); if(so) so.onclick=function(){ gpTap(); var b=dtsBud_(); if(!b) return; S.dtsBudSet=dtsBudCopy_(b); render(); };
  document.querySelectorAll('#dtsBudSetForm input').forEach(function(el){ el.oninput=dtsBudSetKeep_; });
  var ia=document.getElementById('dbsIncAdd'); if(ia) ia.onclick=function(){ dtsBudSetKeep_(); S.dtsBudSet.income.push({ id:dtsBudId_('bi'), name:'', amount:0 }); render(); };
  all('[data-dbsincdel]', function(b){ dtsBudSetKeep_(); S.dtsBudSet.income.splice(+b.getAttribute('data-dbsincdel'), 1); render(); });
  var sc=document.getElementById('dtsBudSetCancel'); if(sc) sc.onclick=function(){ S.dtsBudSet=null; render(); };
  var ss=document.getElementById('dtsBudSetSave');
  if(ss) ss.onclick=function(){
    dtsBudSetKeep_(); var f=S.dtsBudSet, b=dtsBud_(); if(!f || !b || S.dtsBusy) return;
    var c=dtsBudCopy_(b);
    c.students=Math.max(0, Math.round(Number(f.students)||0)); c.staff=Math.max(0, Math.round(Number(f.staff)||0));
    c.income=f.income.filter(function(x){ return String(x.name||'').trim(); }).map(function(x){ return { id:x.id, name:String(x.name).trim(), amount:Math.max(0, Number(x.amount)||0) }; });
    dtsBudSave_(c, t('Saved'), function(){ S.dtsBudSet=null; });
  };
  /* an expense on no line: pick its line and it saves on the spot */
  document.querySelectorAll('[data-dtsbudlink]').forEach(function(sel){
    sel.onchange=function(){
      var e=dtsFinAll_().filter(function(x){ return x.id===sel.getAttribute('data-dtsbudlink'); })[0]; if(!e || !sel.value) return;
      run('dtsFinSave',[S.auth.user,S.auth.pin,Object.assign({}, e, { lineId:sel.value })],function(r){ dtsFinPut_(r, t('Saved')); render(); }, function(){ showMsg(t('Connection problem — try again.')); render(); });
    };
  });
  var rm=document.getElementById('dtsBudRemove');
  if(rm) rm.onclick=function(){ if(!gpAsk_(t('Remove this school’s budget? The expenses stay.'))) return; dtsBudSave_(null, t('Deleted'), function(){ S.dtsBudEdit=null; S.dtsBudSet=null; }); };
  var cv=document.getElementById('dtsBudCsv');
  if(cv) cv.onclick=function(){
    var B=dtsBudCalc_(), sch=dtsCurSchool_(); if(!B) return;
    var rows=[];
    B.groups.forEach(function(g){
      g.lines.forEach(function(x){ rows.push([t(g.name), x.l.code || g.code, x.l.name, x.l.each, x.n, x.planned, x.spent, x.left]); });
      rows.push([t(g.name), g.code, t('Subtotal'), '', '', g.planned, g.spent, g.left]);
    });
    if(B.loose.length) rows.push(['', '', t('Not on a line'), '', '', '', B.looseSum, '']);
    rows.push(['', '', t('Total'), '', '', B.planned, B.spent, B.left]);
    dtsFinCsv_((sch ? dtsSchoolName_(sch) : 'DTS')+' - lecture budget', ['Group','Code','Line','Each (US$)','How many','Planned (US$)','Spent (US$)','Left (US$)'], rows);
  };
}
/* ==================== Search in long lists (Nov 2026, Sinin) ====================
   "For the budget line or for students or for drop-downs, especially ones with a lot of options, can you add in
   a search bar in it as well." Every drop-down on the GPDTS page with GP_SEL_MIN options or more, and every tick
   list (leaders, students on a team), gets a 🔎 box above it: typing narrows the list (a group's name matches all
   of it; accents and case don't matter), Enter picks the first match in a drop-down. A drop-down keeps its
   "none" option and what is picked; a tick list only hides rows, so nothing ticked is lost. What was typed stays
   through a redraw (S.gpSelQ by the list's own id). */
var GP_SEL_MIN=7;
function gpSelNorm_(s){ return String(s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,''); }
function gpSelKey_(el){
  return el.id || el.getAttributeNames().filter(function(a){ return /^data-/.test(a); }).map(function(a){ return a+'='+el.getAttribute(a); }).join('&');
}
function gpSelBox_(key, n){
  var box=document.createElement('input');
  box.type='search'; box.className='gpSelBox'; box.autocomplete='off'; box.setAttribute('data-gpselq', key);
  box.placeholder='🔎 '+gpT('Search {n}…',{n:n}); box.setAttribute('aria-label', t('Search the list'));
  box.value=(S.gpSelQ||{})[key]||'';
  return box;
}
function gpSelSearch_(root){
  root=root||document;
  S.gpSelQ=S.gpSelQ||{};
  root.querySelectorAll('select').forEach(function(sel){
    if(sel._gpSel || sel.options.length<GP_SEL_MIN) return;
    sel._gpSel=true;
    var key='s:'+gpSelKey_(sel), master=sel.cloneNode(true), real=Array.prototype.filter.call(sel.options, function(o){ return o.value; }).length;
    var wrap=document.createElement('div'); wrap.className='gpSelSearch';
    sel.parentNode.insertBefore(wrap, sel);
    var box=gpSelBox_(key, real);
    var none=document.createElement('span'); none.className='gpSelNone hint'; none.textContent=t('Nothing matches.'); none.hidden=true;
    var hitList=document.createElement('div'); hitList.className='gpSelHits'; hitList.hidden=true;
    wrap.appendChild(box); wrap.appendChild(hitList); wrap.appendChild(sel); wrap.appendChild(none);
    /* the matches as buttons under the box — one tap picks, on a phone too */
    var pick=function(v){ box.value=''; S.gpSelQ[key]=''; apply(); if(sel.value!==v){ sel.value=v; sel.dispatchEvent(new Event('change', { bubbles:true })); } };
    var apply=function(){
      var q=gpSelNorm_(box.value).trim(), cur=sel.value, hits=0;
      S.gpSelQ[key]=box.value;
      var ok=function(o, g){ return !q || gpSelNorm_(o.textContent).indexOf(q)>-1 || (g && gpSelNorm_(g.label).indexOf(q)>-1); };
      sel.innerHTML='';
      Array.prototype.forEach.call(master.children, function(n){
        if(n.tagName==='OPTGROUP'){
          var g=n.cloneNode(false);
          Array.prototype.forEach.call(n.children, function(o){ if(ok(o, n) || o.value===cur){ g.appendChild(o.cloneNode(true)); if(o.value!==cur || ok(o, n)) hits++; } });
          if(g.children.length) sel.appendChild(g);
        } else if(!n.value || ok(n) || n.value===cur){ sel.appendChild(n.cloneNode(true)); if(n.value && ok(n)) hits++; }
      });
      sel.value=cur;
      none.hidden=!(q && !hits);
      hitList.innerHTML='';
      var found=q ? Array.prototype.filter.call(sel.options, function(o){ return o.value && (gpSelNorm_(o.textContent).indexOf(q)>-1 || (o.parentNode.label && gpSelNorm_(o.parentNode.label).indexOf(q)>-1)); }) : [];
      found.slice(0, 8).forEach(function(o){
        var b=document.createElement('button'); b.type='button'; b.className='gpSelHit'+(o.value===cur?' on':''); b.setAttribute('data-gpselhit', o.value);
        b.textContent=o.textContent; if(o.parentNode.label){ var g=document.createElement('span'); g.className='rowSub'; g.textContent=o.parentNode.label; b.appendChild(g); }
        b.onclick=function(){ gpTap(); pick(o.value); };
        hitList.appendChild(b);
      });
      if(found.length>8){ var more=document.createElement('span'); more.className='hint'; more.textContent=gpT('{n} more — keep typing',{n:found.length-8}); hitList.appendChild(more); }
      hitList.hidden=!found.length;
    };
    box.oninput=apply;
    box.onkeydown=function(e){
      if(e.key!=='Enter') return;
      e.preventDefault();
      var q=gpSelNorm_(box.value).trim(); if(!q) return;
      var first=Array.prototype.filter.call(sel.options, function(o){ return o.value && (gpSelNorm_(o.textContent).indexOf(q)>-1 || (o.parentNode.label && gpSelNorm_(o.parentNode.label).indexOf(q)>-1)); })[0];
      if(first) pick(first.value);
    };
    if(box.value) apply();
  });
  root.querySelectorAll('.dtsPickList').forEach(function(list){
    var rows=list.querySelectorAll('.dtsPickRow');
    if(list._gpSel || rows.length<GP_SEL_MIN) return;
    list._gpSel=true;
    var det=list.closest('details'), key='p:'+(det && det.getAttribute('data-dtfold') || gpSelKey_(list.querySelector('input') || list));
    var box=gpSelBox_(key, rows.length);
    var none=document.createElement('span'); none.className='gpSelNone hint'; none.textContent=t('Nothing matches.'); none.hidden=true;
    list.parentNode.insertBefore(box, list); list.appendChild(none);
    var apply=function(){
      var q=gpSelNorm_(box.value).trim(), hits=0;
      S.gpSelQ[key]=box.value;
      rows.forEach(function(r){ var show=!q || gpSelNorm_(r.textContent).indexOf(q)>-1; r.hidden=!show; if(show) hits++; });
      none.hidden=!(q && !hits);
    };
    box.oninput=apply;
    box.onkeydown=function(e){ if(e.key==='Enter') e.preventDefault(); };
    if(box.value) apply();
  });
}
