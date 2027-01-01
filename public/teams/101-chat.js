/* ==================== Team chat (beta part 'chat', 1 Jan 2027) ====================
   Uriah: "how hard is it to build … a messaging platform within our app … like equivalent to Slack" → "start building a beta": chat inside each
   project and rock, where its tasks are, and one channel for each campus's Campus Leadership. Who is in a room is who can open that project or is on
   that team — nobody is added by hand, and the line under the title says it. No private messages for now.
   - Ways in: 💬 Chat on a project's or rock's page (chtBtnHtml_ in gdOneHtml_), an icon on Campus Leadership's page, ☰ → Team chat (every room I am in),
     the bell, a phone notification (?view=chat&room=). Anything with data-chtroom opens a room ('' = the list): one listener on the document.
   - It is a layer over the app (#chtRoot, z 2500), drawn here and never by render(): what is being typed is never lost to a redraw, and closing it is
     being where you were. What is typed in a room is kept on this phone until it is sent (gp-chat-draft).
   - While a room is open it asks for what is new every CHT_FAST ms, slower (CHT_SLOW) once nothing has happened for two minutes, never while the app is
     out of sight; nothing new is a very short answer. That is the whole cost: nothing is asked when no chat is open.
   - A message: words, one photo (made small on the phone), an answer to another (↩), @names, five reactions, ✅ Make a task (into the project, or the
     Leadership team's list), ✏️ my own, 🗑 my own or an admin's to take down ("removed by" stays).
   - 📌 up to three pinned on top, 🔍 words or a name in this chat, 👁 who has seen a message (asked only when looked at), @everyone.
   - Quiet: a phone buzzes for an @name, @everyone or an answer to me; everything else is a dot.
   - 2 Jan 2027, Uriah ("change the chat function to a comment button like todoist … including attachment link"): it is COMMENTS now, and every task has them.
     The bar at the foot of a task (chtBarHtml_: 📎 | Comment | how many) opens them; a project's or rock's page has 💬 Comments. Written as a list — a face,
     a name, when — not bubbles on two sides. 📎 adds a photo, a file (chatFile) or a link. A comment on a task tells the people on it.
   Server: "Team chat" in api.js. Words {en, km}; the Khmer is a draft. */
var CHT_TX={
  find:{en:'Search comments',km:'ស្វែងរកមតិ'}, findNone:{en:'Nothing found.',km:'រកមិនឃើញទេ។'}, pin:{en:'Pin',km:'ខ្ទាស់'}, unpin:{en:'Unpin',km:'ដកខ្ទាស់'}, pinned:{en:'Pinned',km:'បានខ្ទាស់'}, seen:{en:'Seen by',km:'បានឃើញដោយ'}, seenY:{en:'Seen: {n}',km:'បានឃើញ៖ {n}'}, seenN:{en:'Not yet: {n}',km:'មិនទាន់៖ {n}'}, all:{en:'everyone who can read this',km:'ទាំងអស់គ្នាដែលអាចអាន'},
  t:{en:'Comments',km:'មតិ'}, chat:{en:'Comments',km:'មតិ'}, nAll:{en:'{n} comments',km:'មតិ {n}'}, nNew:{en:'{n} new',km:'ថ្មី {n}'}, lead:{en:'Campus Leadership',km:'ថ្នាក់ដឹកនាំមូលដ្ឋាន'},
  whoLead:{en:'Campus Leadership and admins can read this.',km:'ថ្នាក់ដឹកនាំមូលដ្ឋាន និងអ្នកគ្រប់គ្រងអាចអានបាន។'}, whoProj:{en:'Everyone who can open this project can read this.',km:'អ្នកណាដែលបើកគម្រោងនេះបាន អាចអានបាន។'}, whoRock:{en:'Everyone who can work on this rock can read this.',km:'អ្នកណាដែលធ្វើការលើថ្មធំនេះបាន អាចអានបាន។'},
  beta:{en:'In beta: only leaders and admins for now.',km:'កំពុងសាកល្បង៖ សម្រាប់តែអ្នកដឹកនាំ និងអ្នកគ្រប់គ្រងសិន។'}, listSub:{en:'Every task, project and rock has its own comments: open it and tap Comment.',km:'កិច្ចការ គម្រោង និងថ្មធំនីមួយៗមានមតិរបស់វា៖ បើកវា ហើយចុច មតិ។'}, whoTask:{en:'Everyone who can open this task can read this.',km:'អ្នកណាដែលបើកកិច្ចការនេះបាន អាចអានបាន។'},
  none:{en:'No comments yet. Write the first one.',km:'មិនទាន់មានមតិទេ។ សូមសរសេរមុនគេ។'}, quiet:{en:'No comments yet',km:'មិនទាន់មានមតិទេ'}, write:{en:'Comment',km:'បញ្ចេញមតិ'}, send:{en:'Send',km:'ផ្ញើ'}, back:{en:'Back',km:'ត្រឡប់'}, close:{en:'Close',km:'បិទ'},
  photo:{en:'Add a photo',km:'បន្ថែមរូបថត'}, older:{en:'Show earlier comments',km:'បង្ហាញមតិមុនៗ'}, fresh:{en:'New',km:'ថ្មី'}, today:{en:'Today',km:'ថ្ងៃនេះ'}, yest:{en:'Yesterday',km:'ម្សិលមិញ'}, edited:{en:'edited',km:'បានកែ'},
  reply:{en:'Reply',km:'ឆ្លើយតប'}, task:{en:'Make a task',km:'ធ្វើជាកិច្ចការ'}, edit:{en:'Edit',km:'កែ'}, rm:{en:'Remove',km:'ដកចេញ'}, rmQ:{en:'Remove this comment for everyone?',km:'ដកមតិនេះចេញសម្រាប់ទាំងអស់គ្នា?'}, gone:{en:'Comment removed by {name}',km:'មតិនេះត្រូវបានដកចេញដោយ {name}'},
  me:{en:'me',km:'ខ្ញុំ'}, you:{en:'You',km:'អ្នក'}, answering:{en:'Replying to {name}',km:'ឆ្លើយតប {name}'}, editing:{en:'Editing your comment',km:'កំពុងកែមតិរបស់អ្នក'}, save:{en:'Save',km:'រក្សាទុក'}, cancel:{en:'Cancel',km:'បោះបង់'},
  sending:{en:'Sending…',km:'កំពុងផ្ញើ…'}, fail:{en:'Not sent. Tap to try again.',km:'មិនទាន់ផ្ញើទេ។ ចុចដើម្បីសាកម្ដងទៀត។'}, load:{en:'One moment…',km:'សូមរង់ចាំបន្តិច…'}, off:{en:'No connection. Trying again…',km:'គ្មានអ៊ីនធឺណិត។ កំពុងសាកម្ដងទៀត…'}, again:{en:'Try again',km:'សាកម្ដងទៀត'},
  closed:{en:'These comments aren’t open to you any more, or what they were on is gone.',km:'អ្នកមិនអាចបើកមតិទាំងនេះទៀតទេ ឬវាបាត់ហើយ។'}, slow:{en:'That’s a lot at once. Wait a minute.',km:'ច្រើនពេកក្នុងពេលតែមួយ។ សូមរង់ចាំមួយនាទី។'}, long:{en:'That’s too long: 2,000 letters at most.',km:'វែងពេក៖ ច្រើនបំផុត ២.០០០ អក្សរ។'}, bad:{en:'That didn’t save. Try again.',km:'មិនបានរក្សាទុកទេ។ សូមសាកម្ដងទៀត។'}, badPic:{en:'That photo couldn’t be opened.',km:'បើករូបថតនោះមិនបានទេ។'},
  taskT:{en:'What needs doing?',km:'ត្រូវធ្វើអ្វី?'}, taskWho:{en:'Who?',km:'អ្នកណា?'}, taskDue:{en:'By when? (if you like)',km:'ត្រឹមពេលណា? (បើចង់)'}, taskGo:{en:'Add the task',km:'បន្ថែមកិច្ចការ'}, taskDone:{en:'Task added',km:'បានបន្ថែមកិច្ចការ'}, taskTag:{en:'Made a task',km:'បានធ្វើជាកិច្ចការ'}, nobody:{en:'Nobody yet',km:'មិនទាន់មាននរណា'},
  atMe:{en:'{name} mentioned you in {room}',km:'{name} បានហៅឈ្មោះអ្នកក្នុង {room}'}, reMe:{en:'{name} replied to you in {room}',km:'{name} បានឆ្លើយតបអ្នកក្នុង {room}'}, open:{en:'Open',km:'បើក'}, pic:{en:'Photo',km:'រូបថត'}, opts:{en:'Comment options',km:'ជម្រើសមតិ'}, onMe:{en:'{name} commented on “{room}”',km:'{name} បានបញ្ចេញមតិលើ “{room}”'},
  clip:{en:'Attach',km:'ភ្ជាប់'}, aPhoto:{en:'Photo',km:'រូបថត'}, aFile:{en:'File (PDF, Word, Excel…)',km:'ឯកសារ (PDF, Word, Excel…)'}, aLink:{en:'Link',km:'តំណ'}, linkU:{en:'Paste the link',km:'បិទភ្ជាប់តំណ'}, linkN:{en:'Name it (if you like)',km:'ដាក់ឈ្មោះ (បើចង់)'}, linkGo:{en:'Add the link',km:'បន្ថែមតំណ'}, badLink:{en:'That doesn’t look like a link.',km:'នេះមិនមែនជាតំណទេ។'},
  badFile:{en:'That kind of file can’t be added. Use PDF, Word, Excel, PowerPoint, CSV or text.',km:'មិនអាចបន្ថែមឯកសារប្រភេទនេះបានទេ។ សូមប្រើ PDF, Word, Excel, PowerPoint, CSV ឬអក្សរ។'}, bigFile:{en:'That file is too big: 3.5 MB at most. Put it in Google Drive and add the link.',km:'ឯកសារធំពេក៖ ច្រើនបំផុត ៣,៥ MB។ សូមដាក់ក្នុង Google Drive ហើយបន្ថែមតំណ។'}, openF:{en:'Open',km:'បើក'}, dl:{en:'Download',km:'ទាញយក'}
};
function cht_(k, v){ var x=CHT_TX[k]||{en:k}, s=(LANG==='km' && x.km) ? x.km : x.en; Object.keys(v||{}).forEach(function(i){ s=s.split('{'+i+'}').join(v[i]); }); return s; }
var CHT_IC={ lead:'⭐', rock:'🪨', project:'📁', task:'☑️' };
var CHT_FAST=4000, CHT_SLOW=15000, CHT_EMO=['👍','❤️','🙏','😂','🎉'];
function chtOn_(){ return !!S.me && !S.student && !S.guest && !S.board && !S.demo && !S.teamApp && !S.stuPreview && !(typeof gpTasksApp_==='function' && gpTasksApp_()) && featureOn_('chat'); }
function chtT_(){   // one person's: a shared phone starts again for the next one
  var u=(S.auth||{}).user||''; if(S.cht && S.cht.user===u) return S.cht; if(S.cht) clearTimeout(S.cht.timer);
  return (S.cht={ user:u, open:false, room:'', rooms:null, d:null, out:chtOutKept_(u), pics:{}, act:'', re:'', edit:'', pic:'', sheet:null, last:0 }); }
/* what hasn't reached the server is kept on this phone too, until it has — so leaving the room or the app loses nothing (a big photo only for the visit) */
function chtOutAll_(){ var a={}; try { a=JSON.parse(lsGet('gp-chat-out')||'{}')||{}; } catch(e){} return a; }
function chtOutKept_(u){ return (Array.isArray(chtOutAll_()[u]) ? chtOutAll_()[u] : []).map(function(m){ m.fail=true; m.wait=true; return m; }); }
function chtOutKeep_(){ var T=chtT_(), a=chtOutAll_(), l=T.out.filter(function(m){ return ((m.b64||'').length+((m.file||{}).data||'').length)<400000; }); if(l.length) a[T.user]=l; else delete a[T.user]; lsSet('gp-chat-out', JSON.stringify(a)); }
function chtOutDrop_(m){ var T=chtT_(); T.out=T.out.filter(function(x){ return x.rid!==m.rid; }); chtOutKeep_(); }
/* who a text names: the longest name first, so "@Bora Leader" is not also somebody called Bora */
function chtNamed_(text){ var d=chtT_().d||{}, v=String(text||''), out=[]; (d.people||[]).map(function(id){ return { id:id, n:gptPerson_(id).name||'' }; }).filter(function(x){ return x.n; }).sort(function(a, b){ return b.n.length-a.n.length; }).forEach(function(x){ if(v.indexOf('@'+x.n)>-1){ out.push(x.id); v=v.split('@'+x.n).join(' '); } }); return out; }
function chtGl_(){ return S.chat || (S.chat={ rooms:{}, pings:[] }); }
function chtNew_(room){ return chtOn_() ? Number((chtGl_().rooms||{})[room])||0 : 0; }
function chtTitle_(x){ return x.kind==='lead' ? cht_('lead')+(x.campus && x.campus!==S.me.campus ? ' · '+x.campus : '') : x.title; }
function chtName_(id){ var d=chtT_().d; return (d && d.names && d.names[id]) || gptPerson_(id).name || ''; }
/* how many comments a task has, for its row and its bar */
function chtCount_(id){ return chtOn_() ? Number((chtGl_().tasks||{})[id])||0 : 0; }
var CHT_CLIP='<svg viewBox="0 0 24 24" width="23" height="23" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m20 11.500-8.300 8.300a5.200 5.200 0 0 1-7.400-7.400l8.800-8.800a3.500 3.500 0 0 1 5 5l-8.800 8.700a1.700 1.700 0 0 1-2.500-2.400l7.700-7.700"/></svg>';
/* the bar at the foot of a task */
function chtBarHtml_(k, x){ if(!chtOn_() || !x || !x.id) return ''; var room=k+'|'+x.id, n=chtCount_(x.id), f=chtNew_(room);
  return '<div class="gdCm"><div class="gdCmB"><button class="clip" data-chtroom="'+esc(room)+'" data-chtclip="1" aria-label="'+esc(cht_('clip'))+'">'+CHT_CLIP+'</button><button class="cm" data-chtroom="'+esc(room)+'"><span>'+esc(cht_('write'))+'</span>'+(f ? '<b class="new">'+esc(cht_('nNew',{ n:f }))+'</b>' : n ? '<b>💬 '+n+'</b>' : '')+'</button></div></div>'; }
/* on a project's or rock's page: one that is only mine has nobody to talk to */
function chtBtnHtml_(k, z){ if(!chtOn_() || !z || (k!=='project' && k!=='rock') || (z.dept==='_me' && !(z.people||[]).length) || (k==='rock' && (z.learn || !(pjLeads_() || z.owner===S.me.id || (z.people||[]).indexOf(S.me.id)>-1 || pjOwn_().indexOf(z.dept+'|'+(z.ministry||''))>-1)))) return ''; var n=chtNew_(k+'|'+z.id);
  return '<button class="gdPill'+(n?' pri':'')+'" data-chtroom="'+esc(k+'|'+z.id)+'">💬 '+esc(cht_('chat')+(n ? ' · '+cht_('nNew',{ n:n }) : ''))+'</button>'; }
function chtNotifItems_(){ if(!chtOn_()) return []; return (chtGl_().pings||[]).slice(-6).map(function(p){ return { when:p.at, key:'chat:'+p.room+p.at, text:cht_(p.cm ? 'onMe' : p.re ? 'reMe' : 'atMe', { name:firstName_(p.by), room:p.title||cht_('lead') }), actions:'<button class="linkbtn" style="width:auto;margin:0;padding:6px 10px" data-chtroom="'+esc(p.room)+'">'+esc(cht_('open'))+'</button>' }; }); }

/* ---------- opening, closing, and asking for what is new ---------- */
function chtRoot_(){ var r=document.getElementById('chtRoot'); if(!r){ r=document.createElement('div'); r.id='chtRoot'; document.body.appendChild(r); } return r; }
function chtDraft_(room, v){ var a={}; try { a=JSON.parse(lsGet('gp-chat-draft')||'{}')||{}; } catch(e){} var k=S.auth.user+'/'+room; if(v===undefined) return a[k]||''; if(v) a[k]=v; else delete a[k]; lsSet('gp-chat-draft', JSON.stringify(a)); }
function chtOpen_(room){
  if(!chtOn_()) return; var T=chtT_(); chtStop_(); T.open=true; T.room=room||''; T.d=null; T.err=''; T.act=T.re=T.edit=T.pic=T.seenOf=T.jump=''; T.sheet=T.find=T.file=T.link=null; T.clip=false; T.pinAt=0; T.newFrom=''; T.last=Date.now(); T.from=document.activeElement;
  document.body.classList.add('chtOn'); chtDraw_();
  if(room) chtAsk_(true); else chtRooms_();
}
function chtClose_(){ var T=chtT_(); chtStop_(); T.open=false; T.room=''; document.body.classList.remove('chtOn'); chtRoot_().innerHTML=''; render(); }
function chtRooms_(){ run('chatRooms', [S.auth.user, S.auth.pin], function(r){ var T=chtT_(); if(!T.open || T.room) return; if(r && r.ok){ T.rooms=r.rooms; var g={}; r.rooms.forEach(function(x){ if(x.unread) g[x.room]=x.unread; }); chtGl_().rooms=g; T.err=''; } else T.err='bad'; chtDraw_(); }, function(){ var T=chtT_(); if(T.open && !T.room){ T.err='off'; chtDraw_(); } }); }
function chtStop_(){ var T=chtT_(); clearTimeout(T.timer); T.timer=null; }
function chtNext_(){ var T=chtT_(); chtStop_(); if(!T.open || !T.room || T.err==='closed') return; T.timer=setTimeout(function(){ if(document.hidden){ chtNext_(); return; } chtAsk_(); }, S.chtMs || (Date.now()-T.last<120000 ? CHT_FAST : CHT_SLOW)); }
function chtAsk_(first, more){
  var T=chtT_(), room=T.room, q=first || more || !T.d ? (more ? { more:true } : {}) : { rev:T.d.rev }; if(T.more) q.more=true; if(more) T.more=true; else if(first) T.more=q.more=false;
  T.asking=(T.asking||0)+1; var n=T.asking;
  run('chatGet', [S.auth.user, S.auth.pin, room, q], function(r){ if(!T.open || T.room!==room || n!==T.asking) return; chtTake_(r); chtNext_(); }, function(){ if(!T.open || T.room!==room) return; if(!T.off){ T.off=true; chtNote_(); } chtNext_(); });
}
function chtTake_(r){
  var T=chtT_(), was=T.d; if(T.off){ T.off=false; chtNote_(); }
  if(!r || !r.ok){ if(r && (r.err==='not_found' || r.err==='beta')){ T.err='closed'; T.d=null; chtDraw_(); } else if(!T.d){ T.err='bad'; chtDraw_(); } return false; }
  if(r.same) return true; if(was && r.rev<was.rev) return true;   // an older answer that came late
  if(was && was.room===r.room){ r.people=r.people||was.people; if(r.n>was.n) T.last=Date.now(); }
  else if(chtNew_(r.room)){ var k=r.msgs.length-chtNew_(r.room); T.newFrom=(r.msgs[Math.max(0, k)]||{}).id||''; }   // where the new ones begin, until it is closed
  var g=chtGl_(); delete (g.rooms||{})[r.room]; g.pings=(g.pings||[]).filter(function(p){ return p.room!==r.room; });
  if(r.kind==='task' && (!r.older || T.more)){ g.tasks=g.tasks||{}; g.tasks[r.room.slice(5)]=r.msgs.filter(function(m){ return !m.gone; }).length; }
  T.out=T.out.filter(function(m){ return m.room!==r.room || !r.msgs.some(function(x){ return x.rid===m.rid; }); }); chtOutKeep_();
  T.d=r; T.err=''; if(was) chtList_(); else { chtDraw_(); if(T.clip){ T.clip=false; T.sheet={ attach:true }; chtSheet_(); } else if(r.kind==='task'){ var bx=document.getElementById('chtText'); if(bx) bx.focus(); } } if(T.jump) chtJump_(T.jump, true); return true;
}

/* ---------- drawing ---------- */
function chtWhen_(iso){ var d=new Date(iso); return d.toLocaleTimeString(LANG==='km'?'km-KH':'en-US', { hour:'numeric', minute:'2-digit' }); }
function chtDay_(iso){ var d=new Date(iso), a=new Date(), y=new Date(Date.now()-864e5), s=function(x){ return x.toDateString(); }; return s(d)===s(a) ? cht_('today') : s(d)===s(y) ? cht_('yest') : d.toLocaleDateString(LANG==='km'?'km-KH':'en-GB', { weekday:'short', day:'numeric', month:'short' }); }
function chtWords_(text){   // safe words: links open, @names stand out. Cut up first, each piece made safe on its own
  var ids=chtNamed_(text), names=ids.map(function(id){ return gptPerson_(id).name; }), h='', put=function(x){ var out=[{ s:x }]; names.concat(/@everyone\b/.test(text) ? ['everyone'] : []).forEach(function(n){ out=out.reduce(function(l, p){ if(p.h) return l.concat([p]); p.s.split('@'+n).forEach(function(q, i){ if(i) l.push({ h:'<b class="chtAt'+(n===S.me.name || n==='everyone' ? ' me' : '')+'">@'+esc(n)+'</b>' }); l.push({ s:q }); }); return l; }, []); }); return out.map(function(p){ return p.h || esc(p.s); }).join(''); };
  var re=/https?:\/\/[^\s<>"'“”]+/g, at=0, m; text=String(text||'');
  while((m=re.exec(text))){ var u=m[0].replace(/[.,;:!?)\]]+$/, ''); h+=put(text.slice(at, m.index))+'<a href="'+esc(u)+'" target="_blank" rel="noopener noreferrer">'+esc(u)+'</a>'; at=m.index+u.length; }
  return (h+put(text.slice(at))).replace(/\n/g, '<br>');
}
function chtDraw_(){
  var T=chtT_(), h; if(!T.open) return;
  if(!T.room){
    h='<div class="chtHead"><button class="chtX" data-cht="close" aria-label="'+esc(cht_('close'))+'">✕</button><div class="chtHT"><b>💬 '+esc(cht_('t'))+'</b><small>'+(betaOpen_('chat') ? '' : esc(cht_('beta')))+'</small></div></div><div class="chtBody" id="chtRooms">';
    if(T.rooms) h+=T.rooms.map(function(x){ return '<button class="chtRow'+(x.unread?' new':'')+'" data-chtroom="'+esc(x.room)+'"><span class="chtRowIc" aria-hidden="true">'+(CHT_IC[x.kind]||'📁')+'</span><span class="chtRowT"><b>'+esc(chtTitle_(x))+'</b><small>'+esc(x.at ? (x.by ? firstName_(x.by)+': ' : '')+(x.text||'') : cht_('quiet'))+'</small></span>'+(x.unread ? '<span class="chtDot" aria-label="'+esc(cht_('nNew',{ n:x.unread }))+'">'+(x.unread>99?'99+':x.unread)+'</span>' : x.at ? '<span class="chtRowW">'+esc(chtDay_(x.at))+'</span>' : '')+'</button>'; }).join('')+'<p class="sub chtSub">'+esc(cht_('listSub'))+'</p>';
    else h+=T.err ? '<p class="sub">'+esc(cht_(T.err))+'</p><button class="btn ghost" data-cht="again">'+esc(cht_('again'))+'</button>' : '<p class="sub">'+esc(cht_('load'))+'</p>';
    chtRoot_().innerHTML='<div class="chtPage" role="dialog" aria-modal="true" aria-label="'+esc(cht_('t'))+'">'+h+'</div></div>'; return;
  }
  var d=T.d; h='<div class="chtHead"><button class="chtX" data-cht="'+(T.viaList?'list':'close')+'" aria-label="'+esc(cht_('back'))+'">‹</button><div class="chtHT"><b>'+esc(d ? (CHT_IC[d.kind]||'📁')+' '+chtTitle_(d) : cht_('t'))+'</b><small>'+esc(d ? cht_({ lead:'whoLead', rock:'whoRock', task:'whoTask' }[d.kind]||'whoProj') : '')+'</small></div>'+(d ? '<button class="chtX" data-cht="find" aria-label="'+esc(cht_('find'))+'"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.400" stroke-linecap="round" aria-hidden="true"><circle cx="10.500" cy="10.500" r="6.500"/><path d="M15.500 15.500 21 21"/></svg></button>' : '')+'</div><div id="chtFind"></div><div id="chtPins"></div><div id="chtNote"></div><div class="chtBody" id="chtList">';
  if(!d) h+=T.err ? '<p class="sub">'+esc(cht_(T.err))+'</p>'+(T.err==='closed' ? '' : '<button class="btn ghost" data-cht="again">'+esc(cht_('again'))+'</button>') : '<p class="sub">'+esc(cht_('load'))+'</p>';
  h+='</div>'+(d ? '<div id="chtAtBox" role="listbox"></div><div id="chtOver"></div><div class="chtIn"><div class="chtBox"><button class="chtIc" data-cht="clip" aria-label="'+esc(cht_('clip'))+'">'+CHT_CLIP+'</button>'+
    '<textarea id="chtText" rows="1" maxlength="2000" placeholder="'+esc(cht_('write'))+'" aria-label="'+esc(cht_('write'))+'"></textarea></div><button class="chtSend" data-cht="send" aria-label="'+esc(cht_('send'))+'"><svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true"><path d="M3.400 20.400 21.500 12 3.400 3.600 3.400 10.200 15 12 3.400 13.800z"/></svg></button><input type="file" id="chtFile" accept="image/*" hidden><input type="file" id="chtDoc" accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.csv,.txt" hidden></div>' : '')+'<div id="chtSheet"></div>';
  chtRoot_().innerHTML='<div class="chtPage" role="dialog" aria-modal="true" aria-label="'+esc(cht_('t'))+'">'+h+'</div>';
  if(d){ chtList_(true); chtOver_(); chtNote_(); var x=document.getElementById('chtText'); x.value=T.edit ? T.editText||'' : chtDraft_(T.room); chtGrow_(); x.oninput=function(){ if(T.edit) T.editText=x.value; else chtDraft_(T.room, x.value); chtGrow_(); chtAt_(); };
    x.onkeydown=function(e){ if(e.key==='Enter' && !e.shiftKey && !e.isComposing && window.matchMedia && matchMedia('(pointer:fine)').matches){ e.preventDefault(); var p=document.querySelector('#chtAtBox [data-chtat]'); if(p) chtPick_(p.getAttribute('data-chtat')); else chtSend_(); } };
    document.getElementById('chtDoc').onchange=function(){ var f=this.files && this.files[0]; this.value=''; if(f) chtDoc_(f); };
    document.getElementById('chtFile').onchange=function(){ var f=this.files && this.files[0]; this.value=''; if(f) chtShrink_(f, function(b){ if(!b){ showMsg(cht_('badPic')); return; } T.pic=b; T.file=T.link=null; chtOver_(); }); }; }
}
function chtNote_(){ var n=document.getElementById('chtNote'); if(n) n.innerHTML=chtT_().off ? '<p class="chtOff" role="status">'+esc(cht_('off'))+'</p>' : ''; }
function chtGrow_(){ var x=document.getElementById('chtText'); if(!x) return; x.style.height='auto'; x.style.height=Math.min(x.scrollHeight, 130)+'px'; }
function chtOver_(){   // above the box: what I am answering or changing, and the photo that goes with it
  var T=chtT_(), o=document.getElementById('chtOver'), d=T.d; if(!o || !d) return; var m=T.re && d.msgs.filter(function(x){ return x.id===T.re; })[0];
  o.innerHTML=(T.edit ? '<div class="chtOn2"><span>✏️ '+esc(cht_('editing'))+'</span><button data-cht="unedit" aria-label="'+esc(cht_('cancel'))+'">✕</button></div>' : m ? '<div class="chtOn2"><span><b>↩ '+esc(cht_('answering',{ name:firstName_(chtName_(m.by)) }))+'</b> '+esc(chtLine_(m).slice(0, 80))+'</span><button data-cht="unre" aria-label="'+esc(cht_('cancel'))+'">✕</button></div>' : '')+
    (T.pic ? '<div class="chtOn2"><img src="data:image/jpeg;base64,'+T.pic+'" alt="'+esc(cht_('pic'))+'"><button data-cht="unpic" aria-label="'+esc(cht_('cancel'))+'">✕</button></div>' : '')+
    (T.file || T.link ? '<div class="chtOn2"><span>'+(T.file ? '📎 '+esc(T.file.name) : '🔗 '+esc(T.link.name||T.link.url))+'</span><button data-cht="unfile" aria-label="'+esc(cht_('cancel'))+'">✕</button></div>' : '');
}
/* one line that stands for a comment */
function chtLine_(m){ return m.text || (m.file ? '📎 '+m.file.name : m.link ? '🔗 '+(m.link.name||m.link.url) : '📷'); }
function chtSize_(n){ return n>=1048576 ? (n/1048576).toFixed(1)+' MB' : Math.max(1, Math.round(n/1024))+' KB'; }
function chtDoc_(f){ var T=chtT_(); if(!/\.(pdf|docx?|xlsx?|pptx?|csv|txt)$/i.test(f.name)){ showMsg(cht_('badFile'), 5000); return; } if(f.size>3.6*1048576){ showMsg(cht_('bigFile'), 6000); return; }
  var rd=new FileReader(); rd.onerror=function(){ showMsg(cht_('bad')); }; rd.onload=function(){ T.file={ name:f.name, size:f.size, data:String(rd.result).split(',')[1]||'' }; T.pic=''; T.link=null; chtOver_(); }; rd.readAsDataURL(f); }
/* a file: fetched on the tap, then real links to open or keep it (a new tab opened after a wait is blocked on an iPhone) */
function chtFileGo_(id, name){ var T=chtT_(), room=T.room; showMsg(cht_('load'));
  run('chatFile', [S.auth.user, S.auth.pin, room, id], function(r){ if(!T.open || T.room!==room) return; if(!r || !r.ok){ showMsg(cht_('bad')); return; }
    var b=atob(r.data), a=new Uint8Array(b.length); for(var i=0;i<b.length;i++) a[i]=b.charCodeAt(i); T.sheet={ file:{ name:r.name, url:URL.createObjectURL(new Blob([a], { type:r.mime })) } }; chtSheet_(); }, function(){ showMsg(t('No connection — try again when you are online.')); }); }
function chtHost_(u){ try { return new URL(u).hostname.replace(/^www\./, ''); } catch(e){ return u; } }
function chtMsgHtml_(m, prev){
  var T=chtT_(), d=T.d, mine=m.by===S.me.id, same=prev && !prev.gone && prev.by===m.by && new Date(m.at)-new Date(prev.at)<5*60000, h='';
  if(m.gone) return '<div class="chtMsg gone" data-chtmsg="'+esc(m.id)+'"><span class="chtGone">'+esc(cht_('gone',{ name:firstName_(chtName_(m.gone)) }))+'</span></div>';
  var q=m.re ? d.msgs.filter(function(x){ return x.id===m.re; })[0] || d.quotes[m.re] : null;
  h='<div class="chtMsg'+(mine?' own':'')+(same?' same':'')+(m.wait?' wait':'')+'" data-chtmsg="'+esc(m.id||'')+'">'+'<span class="chtFace" aria-hidden="true">'+(same ? '' : avatarHtml(gptPerson_(m.by), 'gdFace'))+'</span><div class="chtBub">'+(same ? '' : '<b class="chtWho">'+esc(chtName_(m.by)||S.me.name)+'<small>'+esc(m.wait ? '' : chtWhen_(m.at))+'</small></b>')+
    (q ? '<span class="chtQ"><b>'+esc(firstName_(chtName_(q.by)))+'</b> '+esc(q.gone ? '…' : chtLine_(q).slice(0, 90))+'</span>' : '')+
    (m.photo ? '<button class="chtPic" data-chtpic="'+esc(m.id||'')+'" aria-label="'+esc(cht_('pic'))+'">'+(m.b64 || T.pics[m.id] ? '<img src="data:image/jpeg;base64,'+(m.b64||T.pics[m.id])+'" alt="">' : '📷')+'</button>' : '')+
    (m.text ? '<div class="chtTx">'+chtWords_(m.text)+'</div>' : '')+
    (m.file ? '<button class="chtFile" data-chtfile="'+esc(m.id||'')+'"><i>📄</i><span><b>'+esc(m.file.name)+'</b><small>'+esc(chtSize_(m.file.size))+'</small></span></button>' : '')+
    (m.link ? '<a class="chtFile" href="'+esc(m.link.url)+'" target="_blank" rel="noopener noreferrer"><i>🔗</i><span><b>'+esc(m.link.name||chtHost_(m.link.url))+'</b><small>'+esc(chtHost_(m.link.url))+'</small></span></a>' : '')+'<span class="chtMeta">'+(m.task ? '<b>✅ '+esc(cht_('taskTag'))+'</b> ' : '')+(m.edited ? esc(cht_('edited')) : '')+'</span>'+
    (m.wait ? '<button class="chtWait" data-chtretry="'+esc(m.rid)+'"'+(m.fail?'':' disabled')+'>'+esc(cht_(m.fail?'fail':'sending'))+'</button>' : '<button class="chtMore" data-chtact="'+esc(m.id)+'" aria-expanded="'+(T.act===m.id)+'" aria-label="'+esc(cht_('opts'))+'">⋯</button>')+'</div>';
  var R=m.react||{}, ks=CHT_EMO.filter(function(e){ return R[e]; });
  if(ks.length) h+='<div class="chtRe">'+ks.map(function(e){ return '<button class="'+(R[e].indexOf(S.me.id)>-1?'on':'')+'" data-chtre="'+esc(m.id+'|'+e)+'" aria-pressed="'+(R[e].indexOf(S.me.id)>-1)+'" title="'+esc(R[e].map(function(i){ return firstName_(chtName_(i)); }).join(', '))+'">'+e+' '+R[e].length+'</button>'; }).join('')+'</div>';
  if(T.act===m.id && !m.wait) h+='<div class="chtActs"><div class="chtEmo">'+CHT_EMO.map(function(e){ return '<button data-chtre="'+esc(m.id+'|'+e)+'" aria-label="'+e+'">'+e+'</button>'; }).join('')+'</div><div class="gdActs"><button class="gdPill" data-chtdo="re">↩ '+esc(cht_('reply'))+'</button><button class="gdPill" data-chtdo="pin">📌 '+esc(cht_(chtPinned_(m.id)?'unpin':'pin'))+'</button><button class="gdPill" data-chtdo="seen">👁 '+esc(cht_('seen'))+'</button><button class="gdPill" data-chtdo="task">✅ '+esc(cht_('task'))+'</button>'+(mine ? '<button class="gdPill" data-chtdo="edit">✏️ '+esc(cht_('edit'))+'</button>' : '')+(mine || d.canRemove ? '<button class="gdPill" data-chtdo="rm">🗑 '+esc(cht_('rm'))+'</button>' : '')+'</div>'+(T.seenOf===m.id ? '<p class="chtSeen" role="status">'+(T.seen ? (T.seen.yes.length ? '👁 '+esc(cht_('seenY',{ n:T.seen.yes.map(firstName_).join(', ') })) : '')+(T.seen.no.length ? (T.seen.yes.length ? '<br>' : '')+esc(cht_('seenN',{ n:T.seen.no.map(firstName_).join(', ') })) : '') : '…')+'</p>' : '')+'</div>';
  return h+'</div>';
}
function chtList_(toEnd){
  var T=chtT_(), d=T.d, L=document.getElementById('chtList'); if(!L || !d) return; var low=toEnd || L.scrollHeight-L.scrollTop-L.clientHeight<120, hold=null, day='', prev=null, h='';
  if(!low) Array.prototype.some.call(L.querySelectorAll('.chtMsg'), function(x){ if(x.offsetTop+x.offsetHeight>L.scrollTop+L.offsetTop-L.offsetTop*(x.offsetParent===L?1:0)){ hold={ id:x.getAttribute('data-chtmsg'), y:x.getBoundingClientRect().top }; return true; } });
  chtPins_();
  if(d.older && !T.more) h+='<button class="linkbtn chtOlder" data-cht="older">'+esc(cht_('older'))+'</button>';
  d.msgs.concat(T.out.filter(function(m){ return m.room===T.room; })).forEach(function(m){ var k=chtDay_(m.at); if(k!==day){ h+='<div class="chtDay"><span>'+esc(k)+'</span></div>'; day=k; prev=null; } if(m.id && m.id===T.newFrom){ h+='<div class="chtDay fresh"><span>'+esc(cht_('fresh'))+'</span></div>'; prev=null; } h+=chtMsgHtml_(m, prev); prev=m; });
  L.innerHTML=h || '<p class="sub chtNone">'+esc(cht_('none'))+'</p>';
  L.scrollTop=toEnd && T.newFrom && L.querySelector('.fresh') ? Math.max(0, L.querySelector('.fresh').offsetTop-L.offsetTop-60) : low ? L.scrollHeight : L.scrollTop;   // at the foot it stays at the foot
  if(hold){ var hm=L.querySelector('[data-chtmsg="'+hold.id+'"]'); if(hm) L.scrollTop+=hm.getBoundingClientRect().top-hold.y; }   // reading back: the message on top of the screen stays there
  if(!L.onscroll) L.onscroll=function(){ clearTimeout(T.seeT); T.seeT=setTimeout(chtPics_, 150); };
  chtPics_();
}
/* the photos in sight (or nearly), one at a time, kept for the visit */
function chtPics_(){
  var T=chtT_(), room=T.room, L=document.getElementById('chtList'); if(T.picBusy || !T.d || !L) return; var box=L.getBoundingClientRect();
  var m=T.d.msgs.filter(function(x){ if(!x.photo || T.pics[x.id]) return false; var b=L.querySelector('[data-chtpic="'+x.id+'"]'), q=b && b.getBoundingClientRect(); return !!q && q.bottom>box.top-400 && q.top<box.bottom+400; }).pop(); if(!m) return; T.picBusy=true;
  run('chatPhoto', [S.auth.user, S.auth.pin, room, m.id], function(r){ T.picBusy=false; T.pics[m.id]=r && r.ok ? r.data : ' '; if(!T.open) return; var b=T.room===room && document.querySelector('#chtList [data-chtpic="'+m.id+'"]'), l=document.getElementById('chtList'), low=l && l.scrollHeight-l.scrollTop-l.clientHeight<120;
    if(b && r && r.ok){ b.innerHTML='<img src="data:image/jpeg;base64,'+esc(r.data)+'" alt="">'; b.firstChild.onload=function(){ if(low) l.scrollTop=l.scrollHeight; }; } chtPics_(); }, function(){ T.picBusy=false; });
}
function chtShrink_(file, cb){ var u=URL.createObjectURL(file), i=new Image(); i.onerror=function(){ URL.revokeObjectURL(u); cb(''); };
  i.onload=function(){ var k=Math.min(1, 1280/Math.max(i.width, i.height)), c=document.createElement('canvas'), q=0.75, b; c.width=Math.max(1, Math.round(i.width*k)); c.height=Math.max(1, Math.round(i.height*k)); var x=c.getContext('2d'); x.fillStyle='#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(i, 0, 0, c.width, c.height); URL.revokeObjectURL(u);
    do { b=c.toDataURL('image/jpeg', q).split(',')[1]||''; q-=0.12; } while(b.length>800*1024 && q>0.3); cb(b); }; i.src=u; }

/* ---------- pinned, search, who has seen it ---------- */
function chtPinned_(id){ return ((chtT_().d||{}).pins||[]).some(function(p){ return p.id===id; }); }
function chtPins_(){   // one line on top; a tap goes to it, and the next tap to the next one
  var T=chtT_(), o=document.getElementById('chtPins'), l=(T.d && T.d.pins)||[]; if(!o) return; var i=(T.pinAt||0)%(l.length||1), p=l[i];
  o.innerHTML=p ? '<button class="chtOn2 chtPin" id="chtPin" data-chtjump="'+esc(p.id)+'" aria-label="'+esc(cht_('pinned')+': '+p.text)+'"><span>📌 <b>'+esc(firstName_(chtName_(p.by)))+'</b> '+esc(p.text)+'</span>'+(l.length>1 ? '<small>'+(i+1)+'/'+l.length+'</small>' : '')+'</button>' : '';
}
/* to a message: further back than this phone has, the longer look back is asked for first */
function chtJump_(id, again){
  var T=chtT_(), L=document.getElementById('chtList'), m=L && L.querySelector('[data-chtmsg="'+id+'"]'); T.jump='';
  if(!m){ if(!again && T.d && T.d.older && !T.more){ T.jump=id; chtAsk_(false, true); } return; }
  chtPins_(); var r=m.getBoundingClientRect(), b=L.getBoundingClientRect(); L.scrollTop+=r.top-b.top-Math.max(20, (b.height-r.height)/3); m.classList.add('chtHit'); setTimeout(function(){ m.classList.remove('chtHit'); }, 1800);
}
function chtFindDraw_(focus){
  var T=chtT_(), o=document.getElementById('chtFind'); if(!o) return; if(!T.find){ o.innerHTML=''; return; }
  o.innerHTML='<input type="search" id="chtQ" placeholder="'+esc(cht_('find'))+'" aria-label="'+esc(cht_('find'))+'" autocomplete="off" maxlength="80"><div id="chtHits"></div>';
  var q=document.getElementById('chtQ'), tm; q.value=T.find.q; if(focus) q.focus();
  q.oninput=function(){ T.find.q=q.value; clearTimeout(tm); tm=setTimeout(chtFindAsk_, 300); };
  chtHits_();
}
function chtFindAsk_(){
  var T=chtT_(), f=T.find, room=T.room; if(!f) return; var q=f.q.trim(); if(q.length<2){ f.r=null; chtHits_(); return; }
  run('chatFind', [S.auth.user, S.auth.pin, room, q], function(r){ if(T.find!==f || T.room!==room || f.q.trim()!==q) return; f.r=r && r.ok ? r.hits : []; chtHits_(); }, function(){ if(T.find===f) showMsg(t('No connection — try again when you are online.')); });
}
function chtHits_(){
  var f=chtT_().find, o=document.getElementById('chtHits'); if(!o || !f) return;
  o.innerHTML=!f.r ? '' : f.r.length ? f.r.map(function(x){ return '<button class="chtHitRow" data-chtjump="'+esc(x.id)+'"><b>'+esc(firstName_(x.name))+'</b> <small>'+esc(chtDay_(x.at))+'</small><span>'+esc(x.text.slice(0, 160))+'</span></button>'; }).join('') : '<p class="sub" role="status">'+esc(cht_('findNone'))+'</p>';
}
function chtSeenAsk_(id){
  var T=chtT_(), room=T.room; if(T.seenOf===id){ T.seenOf=''; chtList_(); return; } T.seenOf=id; T.seen=null; chtList_();
  run('chatSeenBy', [S.auth.user, S.auth.pin, room, id], function(r){ if(T.seenOf!==id || T.room!==room) return; if(r && r.ok) T.seen=r; else { T.seenOf=''; showMsg(cht_('bad')); } chtList_(); }, function(){ if(T.seenOf===id){ T.seenOf=''; chtList_(); } showMsg(t('No connection — try again when you are online.')); });
}

/* ---------- writing ---------- */
function chtAt_(){   // "@da" at the cursor: who it could be
  var T=chtT_(), x=document.getElementById('chtText'), b=document.getElementById('chtAtBox'); if(!x || !b) return; var m=/(^|\s)@([^\s@]{0,20})$/.exec(x.value.slice(0, x.selectionStart)), w=m ? m[2].toLowerCase() : '';
  b.innerHTML=!m ? '' : (w && 'everyone'.indexOf(w)===0 || !w ? '<button role="option" data-chtat="*"><span class="chtAll" aria-hidden="true">📣</span>@everyone · '+esc(cht_('all'))+'</button>' : '')+(T.d.people||[]).filter(function(id){ return id!==S.me.id && (' '+gptPerson_(id).name.toLowerCase()).indexOf(' '+w)>-1; }).slice(0, 5).map(function(id){ return '<button role="option" data-chtat="'+esc(id)+'">'+avatarHtml(gptPerson_(id), 'gdFace')+esc(gptPerson_(id).name)+'</button>'; }).join('');
}
function chtPick_(id){ var x=document.getElementById('chtText'), i=x.selectionStart, a=x.value.slice(0, i).replace(/@[^\s@]{0,20}$/, '@'+(id==='*' ? 'everyone' : gptPerson_(id).name)+' '); x.value=a+x.value.slice(i); x.focus(); x.setSelectionRange(a.length, a.length); x.oninput(); }
function chtSend_(){
  var T=chtT_(), x=document.getElementById('chtText'), v=x ? x.value.trim() : ''; if(!T.d) return;
  if(T.edit){ var id=T.edit; if(!v) return; T.edit=''; x.value=chtDraft_(T.room); chtGrow_(); chtOver_(); chtDo_(id, 'edit', v, null, function(){ if(T.edit || !document.getElementById('chtText')) return; T.edit=id; T.editText=v; T.re=''; document.getElementById('chtText').value=v; chtGrow_(); chtOver_(); }); return; }   // not saved: the new words come back into the box
  if(!v && !T.pic && !T.file && !T.link) return;
  var m={ room:T.room, rid:pjRid_(), by:S.me.id, at:new Date().toISOString(), text:v, re:T.re, photo:!!T.pic, b64:T.pic, file:T.file, link:T.link, wait:true, atIds:chtNamed_(v) };
  T.out.push(m); chtOutKeep_(); T.re=T.pic=''; T.file=T.link=null; T.act=''; x.value=''; chtDraft_(T.room, ''); chtGrow_(); chtAt_(); chtOver_(); chtList_(true); chtGo_(m); x.focus();
}
function chtGo_(m){ var T=chtT_(), bad=function(){ m.fail=true; chtOutKeep_(); if(T.open && T.room===m.room) chtList_(); }; m.fail=false; T.last=Date.now();
  run('chatSend', [S.auth.user, S.auth.pin, m.room, { text:m.text, re:m.re, photo:m.b64, file:m.file ? { name:m.file.name, data:m.file.data } : null, link:m.link||null, at:m.atIds, rid:m.rid, more:!!T.more && T.room===m.room }], function(r){
    if(r && r.ok){ if(r.sent && m.b64) T.pics[r.sent]=m.b64; chtOutDrop_(m); if(T.open && T.room===m.room){ chtTake_(r); chtNext_(); } return; }
    if(r && r.err==='slow') showMsg(cht_('slow')); if(r && r.err==='too_long') showMsg(cht_('long')); if(r && /^(bad_link|bad_file|big_file)$/.test(r.err||'')) showMsg(cht_({ bad_link:'badLink', bad_file:'badFile', big_file:'bigFile' }[r.err]), 5000); bad(); }, bad); }
function chtDo_(id, op, v, then, lost){ var T=chtT_(), room=T.room, no=function(x){ showMsg(x); if(T.open && T.room===room){ chtList_(); if(lost) lost(); } }; T.act=''; T.last=Date.now();
  run('chatDo', [S.auth.user, S.auth.pin, room, id, op, v, !!T.more], function(r){ if(r && r.ok){ if(T.open && T.room===room) chtTake_(r); if(then) then(); } else no(cht_('bad')); }, function(){ no(t('No connection — try again when you are online.')); }); }

/* ---------- a message made into a task ---------- */
function chtSheet_(){
  var T=chtT_(), s=T.sheet, o=document.getElementById('chtSheet'); if(!o) return; if(!s){ o.innerHTML=''; return; }
  if(s.attach || s.link || s.file){ var row=function(k, ic, x){ return '<button class="chtPickR" data-cht="'+k+'"><i>'+ic+'</i>'+esc(cht_(x))+'</button>'; }, lb=s.file ? s.file.name : cht_(s.link ? 'aLink' : 'clip');
    o.innerHTML='<div class="chtScrim" data-cht="unsheet"></div><div class="chtForm" role="dialog" aria-label="'+esc(lb)+'"><h3 style="overflow-wrap:anywhere">'+(s.file ? '📄 ' : s.link ? '🔗 ' : '📎 ')+esc(lb)+'</h3>'+(s.attach ? row('pic','📷','aPhoto')+row('doc','📄','aFile')+row('link','🔗','aLink') :
      s.link ? '<label for="chtLinkU">'+esc(cht_('linkU'))+'</label><input type="url" id="chtLinkU" maxlength="1000" autocomplete="off" autocapitalize="off" inputmode="url" placeholder="https://"><label for="chtLinkN">'+esc(cht_('linkN'))+'</label><input type="text" id="chtLinkN" maxlength="120"><button class="btn" data-cht="linkgo">'+esc(cht_('linkGo'))+'</button>' :
      '<a class="btn" target="_blank" rel="noopener" href="'+s.file.url+'">'+esc(cht_('openF'))+'</a><a class="btn ghost" download="'+esc(s.file.name)+'" href="'+s.file.url+'">⬇ '+esc(cht_('dl'))+'</a>')+'<button class="btn ghost" data-cht="unsheet">'+esc(cht_(s.file ? 'close' : 'cancel'))+'</button></div>'; return; }
  o.innerHTML='<div class="chtScrim" data-cht="unsheet"></div><div class="chtForm" role="dialog" aria-label="'+esc(cht_('task'))+'"><h3>✅ '+esc(cht_('task'))+'</h3><label for="chtTaskT">'+esc(cht_('taskT'))+'</label><textarea id="chtTaskT" rows="2" maxlength="200">'+esc(s.title)+'</textarea>'+
    '<label for="chtTaskW">'+esc(cht_('taskWho'))+'</label><select id="chtTaskW"><option value="">'+esc(cht_('nobody'))+'</option>'+(T.d.people||[]).slice().sort(function(a, b){ return gptPerson_(a).name<gptPerson_(b).name?-1:1; }).map(function(id){ return '<option value="'+esc(id)+'"'+(s.who===id?' selected':'')+'>'+esc(gptPerson_(id).name)+(id===S.me.id ? ' ('+esc(cht_('me'))+')' : '')+'</option>'; }).join('')+'</select>'+
    '<label for="chtTaskD">'+esc(cht_('taskDue'))+'</label><input type="date" id="chtTaskD" value=""><button class="btn" data-cht="taskgo"'+(s.busy?' disabled':'')+'>'+esc(cht_('taskGo'))+'</button><button class="btn ghost" data-cht="unsheet">'+esc(cht_('cancel'))+'</button></div>';
}
function chtTaskGo_(){
  var T=chtT_(), s=T.sheet, d=T.d, v=document.getElementById('chtTaskT').value.trim(), w=document.getElementById('chtTaskW').value, due=document.getElementById('chtTaskD').value; if(!v || !s || s.busy){ return; }
  s.busy=true; s.title=v; s.who=w; var b=document.querySelector('[data-cht="taskgo"]'); if(b) b.disabled=true;
  var k=T.room.split('|'), x={ title:v, notes:s.full!==v ? s.full.slice(0, 1900) : '', due:due, assignees:w ? [w] : [], rid:s.rid }; if(k[0]==='project') x.projId=k[1]; else if(k[0]==='rock') x.rockId=k[1]; else if(k[0]==='task'){ var tk=gdTask_(k[1]); if(tk){ x.listId=tk.listId; if(tk.projId) x.projId=tk.projId; else if(tk.rockId) x.rockId=tk.rockId; } } else x.askMin=BL_DEPT+'|';
  run('saveGpTask', [S.auth.user, S.auth.pin, x], function(r){ if(r && r.ok){ if(typeof gptTake_==='function') gptTake_(r); T.sheet=null; chtSheet_(); showMsg(cht_('taskDone')); chtDo_(s.id, 'task', r.saved||'1'); return; } s.busy=false; if(b) b.disabled=false; showMsg(cht_('bad')); }, function(){ s.busy=false; if(b) b.disabled=false; showMsg(t('No connection — try again when you are online.')); });
}

function chtLinkGo_(){ var T=chtT_(), v=document.getElementById('chtLinkU').value.trim(), n=document.getElementById('chtLinkN').value.trim(), u; try { u=new URL(/^[a-z][a-z0-9+.-]*:/i.test(v) ? v : 'https://'+v); } catch(e){ u=null; }
  if(!v || !u || !/^https?:$/.test(u.protocol) || u.hostname.indexOf('.')<1){ showMsg(cht_('badLink')); return; } T.link={ url:u.href, name:n }; T.file=null; T.pic=''; T.sheet=null; chtSheet_(); chtOver_(); document.getElementById('chtText').focus(); }

/* ---------- one listener for all of it ---------- */
document.addEventListener('click', function(e){
  var c=function(s){ return e.target.closest ? e.target.closest(s) : null; }, b=c('[data-chtroom]'), T;
  if(b){ if(!chtOn_()) return; e.preventDefault(); gpTap(); T=chtT_(); T.viaList=T.open && !T.room; chtOpen_(b.getAttribute('data-chtroom')); if(b.hasAttribute('data-chtclip')) T.clip=true; return; }
  if(!c('#chtRoot')) return; T=chtT_(); var a=c('[data-cht]'), k=a && a.getAttribute('data-cht');
  if(c('a[href]')) return;
  if(b=c('[data-chtat]')){ chtPick_(b.getAttribute('data-chtat')); return; }
  if(b=c('[data-chtre]')){ gpTap(); var p=b.getAttribute('data-chtre').split('|'); chtDo_(p[0], 'react', p[1]); return; }
  if(b=c('[data-chtretry]')){ var m=T.out.filter(function(x){ return x.rid===b.getAttribute('data-chtretry'); })[0]; if(m && m.fail){ chtGo_(m); chtList_(); } return; }
  if(b=c('button[data-chtfile]')){ if(b.getAttribute('data-chtfile')) chtFileGo_(b.getAttribute('data-chtfile')); return; }
  if(b=c('[data-chtpic]')){ var id=b.getAttribute('data-chtpic'), d=T.pics[id]; if(d && d!==' '){ var o=document.getElementById('chtSheet'); o.innerHTML='<button class="chtBig" data-cht="unsheet" aria-label="'+esc(cht_('close'))+'"><img src="data:image/jpeg;base64,'+d+'" alt=""></button>'; } return; }
  if(b=c('[data-chtdo]')){ gpTap(); var on=T.d.msgs.filter(function(x){ return x.id===T.act; })[0], w=b.getAttribute('data-chtdo'); if(!on) return; var f=function(){ var x=document.getElementById('chtText'); if(x) x.focus(); };
    if(w==='re'){ T.re=on.id; T.edit=''; T.act=''; chtList_(); chtOver_(); f(); }
    else if(w==='edit'){ T.edit=on.id; T.editText=on.text; T.re=''; T.act=''; chtList_(); chtOver_(); document.getElementById('chtText').value=on.text; chtGrow_(); f(); }
    else if(w==='pin') chtDo_(on.id, 'pin'); else if(w==='seen') chtSeenAsk_(on.id);
    else if(w==='rm'){ if(gpAsk_(cht_('rmQ'))) chtDo_(on.id, 'remove'); }
    else if(w==='task'){ var full=String(on.text||'').trim(); T.sheet={ id:on.id, full:full, title:full.split('\n')[0].slice(0, 200), who:'', rid:pjRid_() }; T.act=''; chtList_(); chtSheet_(); }
    return; }
  if(b=c('[data-chtjump]')){ gpTap(); var j=b.getAttribute('data-chtjump'); if(b.id==='chtPin') T.pinAt=(T.pinAt||0)+1; else { T.find=null; chtFindDraw_(); } chtJump_(j); return; }
  if(k){ gpTap();
    if(k==='find'){ T.find=T.find ? null : { q:'', r:null }; chtFindDraw_(true); return; }
    if(k==='close') chtClose_(); else if(k==='list'){ T.viaList=false; chtOpen_(''); } else if(k==='again'){ T.err=''; chtDraw_(); if(T.room) chtAsk_(true); else chtRooms_(); }
    else if(k==='older') chtAsk_(false, true); else if(k==='send') chtSend_(); else if(k==='clip'){ T.sheet={ attach:true }; chtSheet_(); } else if(k==='pic' || k==='doc'){ document.getElementById(k==='pic' ? 'chtFile' : 'chtDoc').click(); T.sheet=null; chtSheet_(); }
    else if(k==='link'){ T.sheet={ link:true }; chtSheet_(); document.getElementById('chtLinkU').focus(); } else if(k==='linkgo') chtLinkGo_(); else if(k==='unfile'){ T.file=T.link=null; chtOver_(); } else if(k==='unpic'){ T.pic=''; chtOver_(); } else if(k==='unre'){ T.re=''; chtOver_(); }
    else if(k==='unedit'){ T.edit=''; document.getElementById('chtText').value=chtDraft_(T.room); chtGrow_(); chtOver_(); } else if(k==='unsheet'){ T.sheet=null; chtSheet_(); } else if(k==='taskgo') chtTaskGo_();
    return; }
  if((b=c('[data-chtact]')) || (b=c('.chtBub'))){ var r=b.closest('[data-chtmsg]').getAttribute('data-chtmsg'); if(!r || String(window.getSelection ? getSelection() : '')) return; gpTap(); T.act=T.act===r ? '' : r; T.seenOf=''; chtList_(); var A=document.querySelector('.chtActs'); if(A && A.scrollIntoView) A.scrollIntoView({ block:'nearest' }); }
});
document.addEventListener('keydown', function(e){ if(e.key!=='Escape') return; var T=S && S.cht; if(!T || !T.open) return; if(document.getElementById('askRoot') && document.getElementById('askRoot').innerHTML) return; if(document.getElementById('chtSheet') && document.getElementById('chtSheet').innerHTML){ T.sheet=null; chtSheet_(); } else if(T.act){ T.act=''; chtList_(); } else chtClose_(); });
document.addEventListener('visibilitychange', function(){ var T=S && S.cht; if(!document.hidden && T && T.open && T.room){ T.last=Date.now(); chtStop_(); chtAsk_(); } });
