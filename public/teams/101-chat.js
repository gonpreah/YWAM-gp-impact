/* ==================== Team chat (beta part 'chat', 1 Jan 2027) ====================
   Uriah: "how hard is it to build … a messaging platform within our app … like equivalent to Slack" → "start building a beta": chat inside each
   project and rock, where its tasks are, and one channel for each campus's Campus Leadership. Who is in a room is who can open that project or is on
   that team — nobody is added by hand, and the line under the title says it. No private messages for now.
   - Ways in: 💬 Chat on a project's or rock's page (chBtnHtml_ in gdOneHtml_), an icon on Campus Leadership's page, ☰ → Team chat (every room I am in),
     the bell, a phone notification (?view=chat&room=). Anything with data-chroom opens a room ('' = the list): one listener on the document.
   - It is a layer over the app (#chRoot, z 2500), drawn here and never by render(): what is being typed is never lost to a redraw, and closing it is
     being where you were. What is typed in a room is kept on this phone until it is sent (gp-chat-draft).
   - While a room is open it asks for what is new every CH_FAST ms, slower (CH_SLOW) once nothing has happened for two minutes, never while the app is
     out of sight; nothing new is a very short answer. That is the whole cost: nothing is asked when no chat is open.
   - A message: words, one photo (made small on the phone), an answer to another (↩), @names, five reactions, ✅ Make a task (into the project, or the
     Leadership team's list), ✏️ my own, 🗑 my own or an admin's to take down ("removed by" stays).
   - Quiet: a phone buzzes for an @name or an answer to me; everything else is a dot.
   Server: "Team chat" in api.js. Words {en, km}; the Khmer is a draft. */
var CH_TX={
  t:{en:'Team chat',km:'ការជជែកក្រុម'}, chat:{en:'Chat',km:'ជជែក'}, nNew:{en:'{n} new',km:'ថ្មី {n}'}, lead:{en:'Campus Leadership',km:'ថ្នាក់ដឹកនាំមូលដ្ឋាន'},
  whoLead:{en:'Campus Leadership and admins can read this.',km:'ថ្នាក់ដឹកនាំមូលដ្ឋាន និងអ្នកគ្រប់គ្រងអាចអានបាន។'}, whoProj:{en:'Everyone who can open this project can read this.',km:'អ្នកណាដែលបើកគម្រោងនេះបាន អាចអានបាន។'}, whoRock:{en:'Everyone who can work on this rock can read this.',km:'អ្នកណាដែលធ្វើការលើថ្មធំនេះបាន អាចអានបាន។'},
  beta:{en:'In beta: only leaders and admins for now.',km:'កំពុងសាកល្បង៖ សម្រាប់តែអ្នកដឹកនាំ និងអ្នកគ្រប់គ្រងសិន។'}, listSub:{en:'Each project has its own chat: open the project and tap 💬.',km:'គម្រោងនីមួយៗមានការជជែករបស់វា៖ បើកគម្រោង ហើយចុច 💬។'},
  none:{en:'No messages yet. Say hello 👋',km:'មិនទាន់មានសារទេ។ សួរសុខទុក្ខគ្នា 👋'}, quiet:{en:'No messages yet',km:'មិនទាន់មានសារទេ'}, write:{en:'Write a message',km:'សរសេរសារ'}, send:{en:'Send',km:'ផ្ញើ'}, back:{en:'Back',km:'ត្រឡប់'}, close:{en:'Close',km:'បិទ'},
  photo:{en:'Add a photo',km:'បន្ថែមរូបថត'}, older:{en:'Show earlier messages',km:'បង្ហាញសារមុនៗ'}, fresh:{en:'New',km:'ថ្មី'}, today:{en:'Today',km:'ថ្ងៃនេះ'}, yest:{en:'Yesterday',km:'ម្សិលមិញ'}, edited:{en:'edited',km:'បានកែ'},
  reply:{en:'Reply',km:'ឆ្លើយតប'}, task:{en:'Make a task',km:'ធ្វើជាកិច្ចការ'}, edit:{en:'Edit',km:'កែ'}, rm:{en:'Remove',km:'ដកចេញ'}, rmQ:{en:'Remove this message for everyone?',km:'ដកសារនេះចេញសម្រាប់ទាំងអស់គ្នា?'}, gone:{en:'Message removed by {name}',km:'សារនេះត្រូវបានដកចេញដោយ {name}'},
  me:{en:'me',km:'ខ្ញុំ'}, you:{en:'You',km:'អ្នក'}, answering:{en:'Replying to {name}',km:'ឆ្លើយតប {name}'}, editing:{en:'Editing your message',km:'កំពុងកែសាររបស់អ្នក'}, save:{en:'Save',km:'រក្សាទុក'}, cancel:{en:'Cancel',km:'បោះបង់'},
  sending:{en:'Sending…',km:'កំពុងផ្ញើ…'}, fail:{en:'Not sent. Tap to try again.',km:'មិនទាន់ផ្ញើទេ។ ចុចដើម្បីសាកម្ដងទៀត។'}, load:{en:'One moment…',km:'សូមរង់ចាំបន្តិច…'}, off:{en:'No connection. Trying again…',km:'គ្មានអ៊ីនធឺណិត។ កំពុងសាកម្ដងទៀត…'}, again:{en:'Try again',km:'សាកម្ដងទៀត'},
  closed:{en:'This chat isn’t open to you any more, or its project is gone.',km:'អ្នកមិនអាចបើកការជជែកនេះទៀតទេ ឬគម្រោងបាត់ហើយ។'}, slow:{en:'That’s a lot at once. Wait a minute.',km:'ច្រើនពេកក្នុងពេលតែមួយ។ សូមរង់ចាំមួយនាទី។'}, long:{en:'That’s too long: 2,000 letters at most.',km:'វែងពេក៖ ច្រើនបំផុត ២.០០០ អក្សរ។'}, bad:{en:'That didn’t save. Try again.',km:'មិនបានរក្សាទុកទេ។ សូមសាកម្ដងទៀត។'}, badPic:{en:'That photo couldn’t be opened.',km:'បើករូបថតនោះមិនបានទេ។'},
  taskT:{en:'What needs doing?',km:'ត្រូវធ្វើអ្វី?'}, taskWho:{en:'Who?',km:'អ្នកណា?'}, taskDue:{en:'By when? (if you like)',km:'ត្រឹមពេលណា? (បើចង់)'}, taskGo:{en:'Add the task',km:'បន្ថែមកិច្ចការ'}, taskDone:{en:'Task added',km:'បានបន្ថែមកិច្ចការ'}, taskTag:{en:'Made a task',km:'បានធ្វើជាកិច្ចការ'}, nobody:{en:'Nobody yet',km:'មិនទាន់មាននរណា'},
  atMe:{en:'{name} mentioned you in {room}',km:'{name} បានហៅឈ្មោះអ្នកក្នុង {room}'}, reMe:{en:'{name} replied to you in {room}',km:'{name} បានឆ្លើយតបអ្នកក្នុង {room}'}, open:{en:'Open',km:'បើក'}, pic:{en:'Photo',km:'រូបថត'}, opts:{en:'Message options',km:'ជម្រើសសារ'}
};
function ch_(k, v){ var x=CH_TX[k]||{en:k}, s=(LANG==='km' && x.km) ? x.km : x.en; Object.keys(v||{}).forEach(function(i){ s=s.split('{'+i+'}').join(v[i]); }); return s; }
var CH_FAST=4000, CH_SLOW=15000, CH_EMO=['👍','❤️','🙏','😂','🎉'];
function chOn_(){ return !!S.me && !S.student && !S.guest && !S.board && !S.demo && !S.teamApp && !S.stuPreview && !(typeof gpTasksApp_==='function' && gpTasksApp_()) && featureOn_('chat'); }
function chT_(){ return S.ch || (S.ch={ open:false, room:'', rooms:null, d:null, out:[], pics:{}, act:'', re:'', edit:'', pic:'', sheet:null, last:0 }); }
function chGl_(){ return S.chat || (S.chat={ rooms:{}, pings:[] }); }
function chNew_(room){ return chOn_() ? Number((chGl_().rooms||{})[room])||0 : 0; }
function chTitle_(x){ return x.kind==='lead' ? ch_('lead')+(x.campus && x.campus!==S.me.campus ? ' · '+x.campus : '') : x.title; }
function chName_(id){ var d=chT_().d; return (d && d.names && d.names[id]) || gptPerson_(id).name || ''; }
/* on a project's or rock's page: one that is only mine has nobody to talk to */
function chBtnHtml_(k, z){ if(!chOn_() || !z || (k!=='project' && k!=='rock') || (z.dept==='_me' && !(z.people||[]).length) || (k==='rock' && z.learn)) return ''; var n=chNew_(k+'|'+z.id);
  return '<button class="gdPill'+(n?' pri':'')+'" data-chroom="'+esc(k+'|'+z.id)+'">💬 '+esc(ch_('chat')+(n ? ' · '+ch_('nNew',{ n:n }) : ''))+'</button>'; }
function chNotifItems_(){ if(!chOn_()) return []; return (chGl_().pings||[]).slice(-6).map(function(p){ return { when:p.at, key:'chat:'+p.room+p.at, text:ch_(p.re ? 'reMe' : 'atMe', { name:firstName_(p.by), room:p.title||ch_('lead') }), actions:'<button class="linkbtn" style="width:auto;margin:0;padding:6px 10px" data-chroom="'+esc(p.room)+'">'+esc(ch_('open'))+'</button>' }; }); }

/* ---------- opening, closing, and asking for what is new ---------- */
function chRoot_(){ var r=document.getElementById('chRoot'); if(!r){ r=document.createElement('div'); r.id='chRoot'; document.body.appendChild(r); } return r; }
function chDraft_(room, v){ var a={}; try { a=JSON.parse(lsGet('gp-chat-draft')||'{}')||{}; } catch(e){} var k=S.auth.user+'/'+room; if(v===undefined) return a[k]||''; if(v) a[k]=v; else delete a[k]; lsSet('gp-chat-draft', JSON.stringify(a)); }
function chOpen_(room){
  if(!chOn_()) return; var T=chT_(); chStop_(); T.open=true; T.room=room||''; T.d=null; T.err=''; T.act=T.re=T.edit=T.pic=''; T.sheet=null; T.newFrom=''; T.last=Date.now(); T.from=document.activeElement;
  T.out=(T.out||[]).filter(function(m){ return m.fail; }); document.body.classList.add('chOn'); chDraw_();
  if(room) chAsk_(true); else chRooms_();
}
function chClose_(){ var T=chT_(); chStop_(); T.open=false; T.room=''; document.body.classList.remove('chOn'); chRoot_().innerHTML=''; render(); }
function chRooms_(){ run('chatRooms', [S.auth.user, S.auth.pin], function(r){ var T=chT_(); if(!T.open || T.room) return; if(r && r.ok){ T.rooms=r.rooms; var g={}; r.rooms.forEach(function(x){ if(x.unread) g[x.room]=x.unread; }); chGl_().rooms=g; T.err=''; } else T.err='bad'; chDraw_(); }, function(){ var T=chT_(); if(T.open && !T.room){ T.err='off'; chDraw_(); } }); }
function chStop_(){ var T=chT_(); clearTimeout(T.timer); T.timer=null; }
function chNext_(){ var T=chT_(); chStop_(); if(!T.open || !T.room) return; T.timer=setTimeout(function(){ if(document.hidden){ chNext_(); return; } chAsk_(); }, S.chMs || (Date.now()-T.last<120000 ? CH_FAST : CH_SLOW)); }
function chAsk_(first, more){
  var T=chT_(), room=T.room, q=first || more || !T.d ? (more ? { more:true } : {}) : { rev:T.d.rev }; if(T.more) q.more=true; if(more) T.more=true; else if(first) T.more=q.more=false;
  T.asking=(T.asking||0)+1; var n=T.asking;
  run('chatGet', [S.auth.user, S.auth.pin, room, q], function(r){ if(!T.open || T.room!==room || n!==T.asking) return; chTake_(r); chNext_(); }, function(){ if(!T.open || T.room!==room) return; if(!T.off){ T.off=true; chNote_(); } chNext_(); });
}
function chTake_(r){
  var T=chT_(), was=T.d; if(T.off){ T.off=false; chNote_(); }
  if(!r || !r.ok){ if(r && (r.err==='not_found' || r.err==='beta')){ T.err='closed'; T.d=null; chDraw_(); } else if(!T.d){ T.err='bad'; chDraw_(); } return false; }
  if(r.same) return true; if(was && r.rev<was.rev) return true;   // an older answer that came late
  if(was && was.room===r.room){ r.people=r.people||was.people; if(r.n>was.n) T.last=Date.now(); }
  else if(chNew_(r.room)){ var k=r.msgs.length-chNew_(r.room); T.newFrom=(r.msgs[Math.max(0, k)]||{}).id||''; }   // where the new ones begin, until it is closed
  var g=chGl_(); delete (g.rooms||{})[r.room]; g.pings=(g.pings||[]).filter(function(p){ return p.room!==r.room; });
  T.out=T.out.filter(function(m){ return m.room!==r.room || !r.msgs.some(function(x){ return x.rid===m.rid; }); });
  T.d=r; T.err=''; if(was) chList_(); else chDraw_(); return true;
}

/* ---------- drawing ---------- */
function chWhen_(iso){ var d=new Date(iso); return d.toLocaleTimeString(LANG==='km'?'km-KH':'en-US', { hour:'numeric', minute:'2-digit' }); }
function chDay_(iso){ var d=new Date(iso), a=new Date(), y=new Date(Date.now()-864e5), s=function(x){ return x.toDateString(); }; return s(d)===s(a) ? ch_('today') : s(d)===s(y) ? ch_('yest') : d.toLocaleDateString(LANG==='km'?'km-KH':'en-GB', { weekday:'short', day:'numeric', month:'short' }); }
function chWords_(text){   // safe words: links open, @names stand out
  var d=chT_().d||{}, names=(d.people||[]).map(function(id){ return gptPerson_(id).name; }).filter(Boolean).sort(function(a, b){ return b.length-a.length; }), h=esc(text).replace(/\bhttps?:\/\/[^\s<]+[^\s<.,;:!?)"'&]/g, function(u){ return '<a href="'+u+'" target="_blank" rel="noopener noreferrer">'+u+'</a>'; });
  names.forEach(function(n){ var e='@'+esc(n), me=n===S.me.name; h=h.split(/(<[^>]*>)/).map(function(p){ return p.charAt(0)==='<' ? p : p.split(e).join('<b class="chAt'+(me?' me':'')+'">@\u2060'+esc(n)+'</b>'); }).join(''); });
  return h.replace(/\n/g, '<br>');
}
function chDraw_(){
  var T=chT_(), h; if(!T.open) return;
  if(!T.room){
    h='<div class="chHead"><button class="chX" data-ch="close" aria-label="'+esc(ch_('close'))+'">✕</button><div class="chHT"><b>💬 '+esc(ch_('t'))+'</b><small>'+(betaOpen_('chat') ? '' : esc(ch_('beta')))+'</small></div></div><div class="chBody" id="chRooms">';
    if(T.rooms) h+=T.rooms.map(function(x){ return '<button class="chRow'+(x.unread?' new':'')+'" data-chroom="'+esc(x.room)+'"><span class="chRowIc" aria-hidden="true">'+(x.kind==='lead'?'⭐':x.kind==='rock'?'🪨':'📁')+'</span><span class="chRowT"><b>'+esc(chTitle_(x))+'</b><small>'+esc(x.at ? (x.by ? firstName_(x.by)+': ' : '')+(x.text||'') : ch_('quiet'))+'</small></span>'+(x.unread ? '<span class="chDot" aria-label="'+esc(ch_('nNew',{ n:x.unread }))+'">'+(x.unread>99?'99+':x.unread)+'</span>' : x.at ? '<span class="chRowW">'+esc(chDay_(x.at))+'</span>' : '')+'</button>'; }).join('')+'<p class="sub chSub">'+esc(ch_('listSub'))+'</p>';
    else h+=T.err ? '<p class="sub">'+esc(ch_(T.err))+'</p><button class="btn ghost" data-ch="again">'+esc(ch_('again'))+'</button>' : '<p class="sub">'+esc(ch_('load'))+'</p>';
    chRoot_().innerHTML='<div class="chPage" role="dialog" aria-modal="true" aria-label="'+esc(ch_('t'))+'">'+h+'</div></div>'; return;
  }
  var d=T.d; h='<div class="chHead"><button class="chX" data-ch="'+(T.viaList?'list':'close')+'" aria-label="'+esc(ch_('back'))+'">‹</button><div class="chHT"><b>'+esc(d ? (d.kind==='lead'?'⭐ ':d.kind==='rock'?'🪨 ':'📁 ')+chTitle_(d) : ch_('t'))+'</b><small>'+esc(d ? ch_(d.kind==='lead'?'whoLead':d.kind==='rock'?'whoRock':'whoProj') : '')+'</small></div></div><div id="chNote"></div><div class="chBody" id="chList">';
  if(!d) h+=T.err ? '<p class="sub">'+esc(ch_(T.err))+'</p>'+(T.err==='closed' ? '' : '<button class="btn ghost" data-ch="again">'+esc(ch_('again'))+'</button>') : '<p class="sub">'+esc(ch_('load'))+'</p>';
  h+='</div>'+(d ? '<div id="chAtBox" role="listbox"></div><div id="chOver"></div><div class="chIn"><button class="chIc" data-ch="pic" aria-label="'+esc(ch_('photo'))+'"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg></button>'+
    '<textarea id="chText" rows="1" maxlength="2000" placeholder="'+esc(ch_('write'))+'" aria-label="'+esc(ch_('write'))+'"></textarea><button class="chSend" data-ch="send" aria-label="'+esc(ch_('send'))+'"><svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true"><path d="M3.400 20.400 21.500 12 3.400 3.600 3.400 10.200 15 12 3.400 13.800z"/></svg></button><input type="file" id="chFile" accept="image/*" hidden></div>' : '')+'<div id="chSheet"></div>';
  chRoot_().innerHTML='<div class="chPage" role="dialog" aria-modal="true" aria-label="'+esc(ch_('t'))+'">'+h+'</div>';
  if(d){ chList_(true); chOver_(); chNote_(); var x=document.getElementById('chText'); x.value=T.edit ? T.editText||'' : chDraft_(T.room); chGrow_(); x.oninput=function(){ if(T.edit) T.editText=x.value; else chDraft_(T.room, x.value); chGrow_(); chAt_(); };
    x.onkeydown=function(e){ if(e.key==='Enter' && !e.shiftKey && !e.isComposing && window.matchMedia && matchMedia('(pointer:fine)').matches){ e.preventDefault(); var p=document.querySelector('#chAtBox [data-chat]'); if(p) chPick_(p.getAttribute('data-chat')); else chSend_(); } };
    document.getElementById('chFile').onchange=function(){ var f=this.files && this.files[0]; this.value=''; if(f) chShrink_(f, function(b){ if(!b){ showMsg(ch_('badPic')); return; } T.pic=b; chOver_(); }); }; }
}
function chNote_(){ var n=document.getElementById('chNote'); if(n) n.innerHTML=chT_().off ? '<p class="chOff" role="status">'+esc(ch_('off'))+'</p>' : ''; }
function chGrow_(){ var x=document.getElementById('chText'); if(!x) return; x.style.height='auto'; x.style.height=Math.min(x.scrollHeight, 130)+'px'; }
function chOver_(){   // above the box: what I am answering or changing, and the photo that goes with it
  var T=chT_(), o=document.getElementById('chOver'), d=T.d; if(!o || !d) return; var m=T.re && d.msgs.filter(function(x){ return x.id===T.re; })[0];
  o.innerHTML=(T.edit ? '<div class="chOn2"><span>✏️ '+esc(ch_('editing'))+'</span><button data-ch="unedit" aria-label="'+esc(ch_('cancel'))+'">✕</button></div>' : m ? '<div class="chOn2"><span><b>↩ '+esc(ch_('answering',{ name:firstName_(chName_(m.by)) }))+'</b> '+esc((m.text||'📷').slice(0, 80))+'</span><button data-ch="unre" aria-label="'+esc(ch_('cancel'))+'">✕</button></div>' : '')+
    (T.pic ? '<div class="chOn2"><img src="data:image/jpeg;base64,'+T.pic+'" alt="'+esc(ch_('pic'))+'"><button data-ch="unpic" aria-label="'+esc(ch_('cancel'))+'">✕</button></div>' : '');
}
function chMsgHtml_(m, prev){
  var T=chT_(), d=T.d, mine=m.by===S.me.id, same=prev && !prev.gone && prev.by===m.by && new Date(m.at)-new Date(prev.at)<5*60000, h='';
  if(m.gone) return '<div class="chMsg gone" data-chmsg="'+esc(m.id)+'"><span class="chGone">'+esc(ch_('gone',{ name:firstName_(chName_(m.gone)) }))+'</span></div>';
  var q=m.re ? d.msgs.filter(function(x){ return x.id===m.re; })[0] || d.quotes[m.re] : null;
  h='<div class="chMsg'+(mine?' own':'')+(same?' same':'')+(m.wait?' wait':'')+'" data-chmsg="'+esc(m.id||'')+'">'+(mine ? '' : '<span class="chFace" aria-hidden="true">'+(same ? '' : avatarHtml(gptPerson_(m.by), 'gdFace'))+'</span>')+'<div class="chBub">'+(mine || same ? '' : '<b class="chWho">'+esc(chName_(m.by))+'</b>')+
    (q ? '<span class="chQ"><b>'+esc(firstName_(chName_(q.by)))+'</b> '+esc(q.gone ? '…' : (q.text||'📷').slice(0, 90))+'</span>' : '')+
    (m.photo ? '<button class="chPic" data-chpic="'+esc(m.id||'')+'" aria-label="'+esc(ch_('pic'))+'">'+(m.b64 || T.pics[m.id] ? '<img src="data:image/jpeg;base64,'+(m.b64||T.pics[m.id])+'" alt="">' : '📷')+'</button>' : '')+
    (m.text ? '<div class="chTx">'+chWords_(m.text)+'</div>' : '')+'<span class="chMeta">'+(m.task ? '<b>✅ '+esc(ch_('taskTag'))+'</b> · ' : '')+(m.edited ? esc(ch_('edited'))+' · ' : '')+esc(m.wait ? '' : chWhen_(m.at))+'</span>'+
    (m.wait ? '<button class="chWait" data-chretry="'+esc(m.rid)+'"'+(m.fail?'':' disabled')+'>'+esc(ch_(m.fail?'fail':'sending'))+'</button>' : '<button class="chMore" data-chact="'+esc(m.id)+'" aria-expanded="'+(T.act===m.id)+'" aria-label="'+esc(ch_('opts'))+'">⋯</button>')+'</div>';
  var R=m.react||{}, ks=CH_EMO.filter(function(e){ return R[e]; });
  if(ks.length) h+='<div class="chRe">'+ks.map(function(e){ return '<button class="'+(R[e].indexOf(S.me.id)>-1?'on':'')+'" data-chre="'+esc(m.id+'|'+e)+'" aria-pressed="'+(R[e].indexOf(S.me.id)>-1)+'" title="'+esc(R[e].map(function(i){ return firstName_(chName_(i)); }).join(', '))+'">'+e+' '+R[e].length+'</button>'; }).join('')+'</div>';
  if(T.act===m.id && !m.wait) h+='<div class="chActs"><div class="chEmo">'+CH_EMO.map(function(e){ return '<button data-chre="'+esc(m.id+'|'+e)+'" aria-label="'+e+'">'+e+'</button>'; }).join('')+'</div><div class="gdActs"><button class="gdPill" data-chdo="re">↩ '+esc(ch_('reply'))+'</button><button class="gdPill" data-chdo="task">✅ '+esc(ch_('task'))+'</button>'+(mine ? '<button class="gdPill" data-chdo="edit">✏️ '+esc(ch_('edit'))+'</button>' : '')+(mine || d.canRemove ? '<button class="gdPill" data-chdo="rm">🗑 '+esc(ch_('rm'))+'</button>' : '')+'</div></div>';
  return h+'</div>';
}
function chList_(toEnd){
  var T=chT_(), d=T.d, L=document.getElementById('chList'); if(!L || !d) return; var low=toEnd || L.scrollHeight-L.scrollTop-L.clientHeight<120, was=L.scrollHeight-L.scrollTop, day='', prev=null, h='';
  if(d.older && !T.more) h+='<button class="linkbtn chOlder" data-ch="older">'+esc(ch_('older'))+'</button>';
  d.msgs.concat(T.out.filter(function(m){ return m.room===T.room; })).forEach(function(m){ var k=chDay_(m.at); if(k!==day){ h+='<div class="chDay"><span>'+esc(k)+'</span></div>'; day=k; prev=null; } if(m.id && m.id===T.newFrom){ h+='<div class="chDay fresh"><span>'+esc(ch_('fresh'))+'</span></div>'; prev=null; } h+=chMsgHtml_(m, prev); prev=m; });
  L.innerHTML=h || '<p class="sub chNone">'+esc(ch_('none'))+'</p>';
  L.scrollTop=toEnd && T.newFrom && L.querySelector('.fresh') ? Math.max(0, L.querySelector('.fresh').offsetTop-L.offsetTop-60) : low ? L.scrollHeight : L.scrollHeight-was;   // at the foot it stays at the foot; reading back, it stays where it was
  chPics_();
}
/* the photos on show, one at a time, kept for the visit */
function chPics_(){
  var T=chT_(), room=T.room; if(T.picBusy || !T.d) return; var m=T.d.msgs.filter(function(x){ return x.photo && !T.pics[x.id]; }).pop(); if(!m) return; T.picBusy=true;
  run('chatPhoto', [S.auth.user, S.auth.pin, room, m.id], function(r){ T.picBusy=false; T.pics[m.id]=r && r.ok ? r.data : ' '; if(!T.open || T.room!==room) return; var b=document.querySelector('[data-chpic="'+m.id+'"]'), L=document.getElementById('chList'), low=L.scrollHeight-L.scrollTop-L.clientHeight<120;
    if(b && r && r.ok){ b.innerHTML='<img src="data:image/jpeg;base64,'+r.data+'" alt="">'; b.firstChild.onload=function(){ if(low) L.scrollTop=L.scrollHeight; }; } chPics_(); }, function(){ T.picBusy=false; });
}
function chShrink_(file, cb){ var u=URL.createObjectURL(file), i=new Image(); i.onerror=function(){ URL.revokeObjectURL(u); cb(''); };
  i.onload=function(){ var k=Math.min(1, 1280/Math.max(i.width, i.height)), c=document.createElement('canvas'), q=0.75, b; c.width=Math.max(1, Math.round(i.width*k)); c.height=Math.max(1, Math.round(i.height*k)); var x=c.getContext('2d'); x.fillStyle='#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(i, 0, 0, c.width, c.height); URL.revokeObjectURL(u);
    do { b=c.toDataURL('image/jpeg', q).split(',')[1]||''; q-=0.12; } while(b.length>800*1024 && q>0.3); cb(b); }; i.src=u; }

/* ---------- writing ---------- */
function chAt_(){   // "@da" at the cursor: who it could be
  var T=chT_(), x=document.getElementById('chText'), b=document.getElementById('chAtBox'); if(!x || !b) return; var m=/(^|\s)@([^\s@]{0,20})$/.exec(x.value.slice(0, x.selectionStart)), w=m ? m[2].toLowerCase() : '';
  b.innerHTML=!m ? '' : (T.d.people||[]).filter(function(id){ return id!==S.me.id && (' '+gptPerson_(id).name.toLowerCase()).indexOf(' '+w)>-1; }).slice(0, 5).map(function(id){ return '<button role="option" data-chat="'+esc(id)+'">'+avatarHtml(gptPerson_(id), 'gdFace')+esc(gptPerson_(id).name)+'</button>'; }).join('');
}
function chPick_(id){ var x=document.getElementById('chText'), i=x.selectionStart, a=x.value.slice(0, i).replace(/@[^\s@]{0,20}$/, '@'+gptPerson_(id).name+' '); x.value=a+x.value.slice(i); x.focus(); x.setSelectionRange(a.length, a.length); x.oninput(); }
function chSend_(){
  var T=chT_(), x=document.getElementById('chText'), v=x ? x.value.trim() : ''; if(!T.d) return;
  if(T.edit){ var id=T.edit; if(!v) return; T.edit=''; x.value=chDraft_(T.room); chGrow_(); chOver_(); chDo_(id, 'edit', v); return; }
  if(!v && !T.pic) return;
  var m={ room:T.room, rid:pjRid_(), by:S.me.id, at:new Date().toISOString(), text:v, re:T.re, photo:!!T.pic, b64:T.pic, wait:true, atIds:(T.d.people||[]).filter(function(id){ var n=gptPerson_(id).name; return n && v.indexOf('@'+n)>-1; }) };
  T.out.push(m); T.re=T.pic=''; T.act=''; x.value=''; chDraft_(T.room, ''); chGrow_(); chAt_(); chOver_(); chList_(true); chGo_(m); x.focus();
}
function chGo_(m){ var T=chT_(); m.fail=false; T.last=Date.now();
  run('chatSend', [S.auth.user, S.auth.pin, m.room, { text:m.text, re:m.re, photo:m.b64, at:m.atIds, rid:m.rid }], function(r){ if(r && r.ok){ if(r.sent && m.b64) T.pics[r.sent]=m.b64; if(T.open && T.room===m.room) chTake_(r); else T.out=T.out.filter(function(x){ return x!==m; }); chNext_(); return; } m.fail=true; if(r && r.err==='slow') showMsg(ch_('slow')); if(r && r.err==='too_long') showMsg(ch_('long')); if(T.room===m.room) chList_(); }, function(){ m.fail=true; if(T.room===m.room) chList_(); }); }
function chDo_(id, op, v, then){ var T=chT_(), room=T.room; T.act=''; T.last=Date.now(); run('chatDo', [S.auth.user, S.auth.pin, room, id, op, v], function(r){ if(!T.open || T.room!==room) return; if(r && r.ok){ chTake_(r); if(then) then(); } else { showMsg(ch_('bad')); chList_(); } }, function(){ showMsg(t('No connection — try again when you are online.')); }); }

/* ---------- a message made into a task ---------- */
function chSheet_(){
  var T=chT_(), s=T.sheet, o=document.getElementById('chSheet'); if(!o) return; if(!s){ o.innerHTML=''; return; }
  o.innerHTML='<div class="chScrim" data-ch="unsheet"></div><div class="chForm" role="dialog" aria-label="'+esc(ch_('task'))+'"><h3>✅ '+esc(ch_('task'))+'</h3><label for="chTaskT">'+esc(ch_('taskT'))+'</label><textarea id="chTaskT" rows="2" maxlength="200">'+esc(s.title)+'</textarea>'+
    '<label for="chTaskW">'+esc(ch_('taskWho'))+'</label><select id="chTaskW"><option value="">'+esc(ch_('nobody'))+'</option>'+(T.d.people||[]).slice().sort(function(a, b){ return gptPerson_(a).name<gptPerson_(b).name?-1:1; }).map(function(id){ return '<option value="'+esc(id)+'"'+(s.who===id?' selected':'')+'>'+esc(gptPerson_(id).name)+(id===S.me.id ? ' ('+esc(ch_('me'))+')' : '')+'</option>'; }).join('')+'</select>'+
    '<label for="chTaskD">'+esc(ch_('taskDue'))+'</label><input type="date" id="chTaskD" value=""><button class="btn" data-ch="taskgo"'+(s.busy?' disabled':'')+'>'+esc(ch_('taskGo'))+'</button><button class="btn ghost" data-ch="unsheet">'+esc(ch_('cancel'))+'</button></div>';
}
function chTaskGo_(){
  var T=chT_(), s=T.sheet, d=T.d, v=document.getElementById('chTaskT').value.trim(), w=document.getElementById('chTaskW').value, due=document.getElementById('chTaskD').value; if(!v || !s || s.busy){ return; }
  s.busy=true; s.title=v; s.who=w; var b=document.querySelector('[data-ch="taskgo"]'); if(b) b.disabled=true;
  var k=T.room.split('|'), x={ title:v, notes:s.full!==v ? s.full.slice(0, 1900) : '', due:due, assignees:w ? [w] : [], rid:s.rid }; if(k[0]==='project') x.projId=k[1]; else if(k[0]==='rock') x.rockId=k[1]; else x.askMin=BL_DEPT+'|';
  run('saveGpTask', [S.auth.user, S.auth.pin, x], function(r){ if(r && r.ok){ if(typeof gptTake_==='function') gptTake_(r); T.sheet=null; chSheet_(); showMsg(ch_('taskDone')); chDo_(s.id, 'task', r.saved||'1'); return; } s.busy=false; if(b) b.disabled=false; showMsg(ch_('bad')); }, function(){ s.busy=false; if(b) b.disabled=false; showMsg(t('No connection — try again when you are online.')); });
}

/* ---------- one listener for all of it ---------- */
document.addEventListener('click', function(e){
  var c=function(s){ return e.target.closest ? e.target.closest(s) : null; }, b=c('[data-chroom]'), T;
  if(b){ if(!chOn_()) return; e.preventDefault(); gpTap(); T=chT_(); T.viaList=T.open && !T.room; chOpen_(b.getAttribute('data-chroom')); return; }
  if(!c('#chRoot')) return; T=chT_(); var a=c('[data-ch]'), k=a && a.getAttribute('data-ch');
  if(c('a[href]')) return;
  if(b=c('[data-chat]')){ chPick_(b.getAttribute('data-chat')); return; }
  if(b=c('[data-chre]')){ gpTap(); var p=b.getAttribute('data-chre').split('|'); chDo_(p[0], 'react', p[1]); return; }
  if(b=c('[data-chretry]')){ var m=T.out.filter(function(x){ return x.rid===b.getAttribute('data-chretry'); })[0]; if(m && m.fail){ chGo_(m); chList_(); } return; }
  if(b=c('[data-chpic]')){ var id=b.getAttribute('data-chpic'), d=T.pics[id]; if(d && d!==' '){ var o=document.getElementById('chSheet'); o.innerHTML='<button class="chBig" data-ch="unsheet" aria-label="'+esc(ch_('close'))+'"><img src="data:image/jpeg;base64,'+d+'" alt=""></button>'; } return; }
  if(b=c('[data-chdo]')){ gpTap(); var on=T.d.msgs.filter(function(x){ return x.id===T.act; })[0], w=b.getAttribute('data-chdo'); if(!on) return; var f=function(){ var x=document.getElementById('chText'); if(x) x.focus(); };
    if(w==='re'){ T.re=on.id; T.edit=''; T.act=''; chList_(); chOver_(); f(); }
    else if(w==='edit'){ T.edit=on.id; T.editText=on.text; T.re=''; T.act=''; chList_(); chOver_(); document.getElementById('chText').value=on.text; chGrow_(); f(); }
    else if(w==='rm'){ if(gpAsk_(ch_('rmQ'))) chDo_(on.id, 'remove'); }
    else if(w==='task'){ var full=String(on.text||'').trim(); T.sheet={ id:on.id, full:full, title:full.split('\n')[0].slice(0, 200), who:'', rid:pjRid_() }; T.act=''; chList_(); chSheet_(); }
    return; }
  if(k){ gpTap();
    if(k==='close') chClose_(); else if(k==='list'){ T.viaList=false; chOpen_(''); } else if(k==='again'){ T.err=''; chDraw_(); if(T.room) chAsk_(true); else chRooms_(); }
    else if(k==='older') chAsk_(false, true); else if(k==='send') chSend_(); else if(k==='pic') document.getElementById('chFile').click(); else if(k==='unpic'){ T.pic=''; chOver_(); } else if(k==='unre'){ T.re=''; chOver_(); }
    else if(k==='unedit'){ T.edit=''; document.getElementById('chText').value=chDraft_(T.room); chGrow_(); chOver_(); } else if(k==='unsheet'){ T.sheet=null; chSheet_(); } else if(k==='taskgo') chTaskGo_();
    return; }
  if((b=c('[data-chact]')) || (b=c('.chBub'))){ var r=b.closest('[data-chmsg]').getAttribute('data-chmsg'); if(!r || String(window.getSelection ? getSelection() : '')) return; gpTap(); T.act=T.act===r ? '' : r; chList_(); var A=document.querySelector('.chActs'); if(A && A.scrollIntoView) A.scrollIntoView({ block:'nearest' }); }
});
document.addEventListener('keydown', function(e){ if(e.key!=='Escape') return; var T=S && S.ch; if(!T || !T.open) return; if(document.getElementById('askRoot') && document.getElementById('askRoot').innerHTML) return; if(document.getElementById('chSheet') && document.getElementById('chSheet').innerHTML){ T.sheet=null; chSheet_(); } else if(T.act){ T.act=''; chList_(); } else chClose_(); });
document.addEventListener('visibilitychange', function(){ var T=S && S.ch; if(!document.hidden && T && T.open && T.room){ T.last=Date.now(); chStop_(); chAsk_(); } });
