/* ===== Talk it through → tasks (Nov 2026, Uriah: "voice stream of consciousness into our tasks app and then
   have Claude build out tasks and calendar dates") =====
   GP Tasks has a microphone above the round ＋. Say (or type) everything on your mind; the words go to the
   server's `voiceTasks`, which asks Claude for tasks with days, times, lists and people; they come back as a
   list to check — untick, reword, change a day — and only "Add n tasks" saves anything, one saveGpTask each.
   Tasks with a day then show on the Calendar like any other.
   Speech becomes words on the phone (the browser's SpeechRecognition, where it has one); everywhere else the
   keyboard's own microphone does the same job in the box. Shown only when the site has its key (boot `voice`). */
S.voiceOn=false; S.voiceHear=false; S.gv=null;
function gvOn_(){ return !!S.voiceOn && !S.guest && !S.student && !S.stuPreview; }
/* The browser's own listening. Not offered in an iPhone / iPad Home Screen app, where it starts and then hangs
   without a word or an end (what "it just freezes" was): the keyboard's microphone works there instead. */
/* Wispr-Flow-style (Dec 2026, Uriah): where the site has its Gemini key (boot `voiceHear`), the microphone RECORDS instead, the
   recording is written down and tidied on the server (fillers, false starts and repeats out; Khmer stays Khmer) and the
   clean words land in the box to read before Claude makes the tasks. MediaRecorder works in an iPhone Home Screen app too. */
function gvHearOk_(){
  return !!S.voiceHear && !S.demo && typeof window.MediaRecorder==='function' && !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia);
}
function gvRec_(){
  var R=window.SpeechRecognition || window.webkitSpeechRecognition || null;
  if(R && gpIos_() && gpStandalone_()) return null;
  return R;
}
/* the language they talk in — its own choice, not the app's: people often run the app in English and think out loud
   in Khmer, or mix the two. Kept on this phone. */
function gvLang_(){ var v=lsGet('gp-gv-lang'); return v==='km' || v==='en' ? v : (LANG==='km' ? 'km' : 'en'); }
var GV_LISTEN_WAIT=9000;   // nothing heard this long after starting → stop and say so, never "Listening…" for ever
var GV_ASK_WAIT=30000;     // the answer: past this the button comes back
var GV_MIC='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>';
function gvFabHtml_(){
  if(!gvOn_() || S.gtMenu) return '';
  return '<button class="gtFab gvFab" id="gvOpen" aria-label="'+esc(t('Talk it through'))+'">'+GV_MIC+'</button>';
}
function gvLists_(){ return ((S.gpt && S.gpt.lists)||[]).filter(function(L){ return L.canEdit && !L.onlyAssigned; }); }
function gvHtml_(){
  var V=S.gv; if(!V) return '';
  var h='<div class="scrim" id="gvScrim"></div><div class="gtSheet gvSheet" id="gvSheet" role="dialog" aria-label="'+esc(V.page?gaLabel_():t('Talk it through'))+'">';
  if(V.review) return h+gaResult_(V)+'</div>';
  if(V.items){
    var n=V.items.filter(function(x){ return x.on; }).length, lists=gvLists_();
    h+='<div class="gtSheetHead"><b>'+esc(V.items.length ? t('Here is what I heard') : t('I didn’t hear anything to do'))+'</b></div>';
    if(V.reflect) h+='<p class="gvReflect" id="gvReflect">💛 '+esc(V.reflect)+'</p>';
    if(V.note) h+='<p class="hint gvNote" id="gvNote">'+esc(V.note)+'</p>';
    h+=gvFocusHtml_();
    if(V.items.length) h+='<p class="hint">'+esc(t('Check each one. Nothing is saved until you tap Add.'))+'</p>';
    h+='<div class="gvItems" id="gvItems">'+V.items.map(function(x, i){
      return '<div class="gvItem'+(x.on?'':' off')+'" data-gvitem="'+i+'">'+
        '<button class="gvTick'+(x.on?' on':'')+'" data-gvon="'+i+'" role="checkbox" aria-checked="'+(x.on?'true':'false')+'" aria-label="'+esc(t('Add this one'))+'">'+(x.on?'✓':'')+'</button>'+
        '<button class="gvStar'+(x.star?' on':'')+'" data-gvstar="'+i+'" aria-pressed="'+(x.star?'true':'false')+'" aria-label="'+esc(t('Focus on it today'))+'">'+(x.star?'★':'☆')+'</button>'+
        '<div class="gvBody"><input type="text" class="gvTitle" data-gvf="'+i+'|title" maxlength="200" value="'+esc(x.title)+'" aria-label="'+esc(t('Task'))+'">'+
          (x.notes ? '<div class="gvNotes">'+esc(x.notes)+'</div>' : '')+
          (x.steps.length ? '<ul class="gvSteps">'+x.steps.map(function(s){ return '<li>'+esc(s)+'</li>'; }).join('')+'</ul>' : '')+
          '<div class="gvMeta"><input type="date" data-gvf="'+i+'|due" value="'+esc(x.due)+'" aria-label="'+esc(t('Set date'))+'">'+
            '<input type="time" step="900" data-gvf="'+i+'|time" value="'+esc(x.time)+'" aria-label="'+esc(t('Set time'))+'"'+(x.due?'':' disabled')+'>'+
            (lists.length>1 ? '<select data-gvf="'+i+'|listId" aria-label="'+esc(t('List'))+'">'+lists.map(function(L){ return '<option value="'+esc(L.id)+'"'+(L.id===x.listId?' selected':'')+'>'+esc(gptChipName_(L))+'</option>'; }).join('')+'</select>' : '')+'</div>'+
          (x.assignees.length ? '<div class="gvWho">'+x.assignees.map(function(id){ return '<button class="chip gvPerson" data-gvrm="'+i+'|'+esc(id)+'" aria-label="'+esc(gpT('Take {name} off',{name:gptPerson_(id).name}))+'">👤 '+esc(firstName_(gptPerson_(id).name))+' ✕</button>'; }).join('')+'</div>' : '')+
        '</div></div>';
    }).join('')+'</div>';
    h+='<div class="gtTools"><button class="gtTool gvBack" id="gvBack">← '+esc(t('Say more'))+'</button><span style="flex:1"></span>'+
      '<button class="btn" id="gvAdd"'+((!(n || gvHasDay_()) || V.saving)?' disabled':'')+'>'+esc(V.saving ? t('Saving…') : !n ? t('Plan my day') : n===1 ? t('Add 1 task') : gpT('Add {n} tasks',{n:n}))+'</button></div>';
    return h+'</div>';
  }
  h+='<div class="gtSheetHead"><b>🎙 '+esc(V.page?gaLabel_():t('Talk it through'))+'</b></div>'+
    (V.page ? '<p>'+esc(V.page.info.summary && !V.page.fields.length ? gaText_('What would you like to know about this page?', 'តើអ្នកចង់ដឹងអ្វីអំពីទំព័រនេះ?') : V.page.fields.length ? gaText_('Describe the changes. Review each suggestion before filling the form.','ប្រាប់ពីអ្វីដែលត្រូវកែ។ ពិនិត្យមុនបំពេញទម្រង់។') : gaText_('Ask a question or open a project, Rock, daily check-in or weekly form to fill it.','សួរសំណួរ ឬបើកគម្រោង គោលដៅ ទម្រង់ប្រចាំថ្ងៃ ឬប្រចាំសប្តាហ៍ដើម្បីបំពេញ។'))+'</p>' : '<p class="hint">'+esc(t('Say everything on your mind — how your week is going, what needs doing, by when, and who should do it. I’ll turn it into tasks, pick your focus for today and lay out your day for you to check.'))+'</p>')+
    (!V.page && typeof callBtnHtml_==='function' && callOk_() && !V.fromCall ? '<div class="gvCall" id="gvCall">'+callBtnHtml_('week', t('Call the coach instead'))+'<p class="hint" style="margin:4px 0 0">'+esc(t('A real conversation, out loud — the coach asks, you answer, and the call becomes your tasks.'))+'</p></div>' : '')+
    gvLangHtml_()+
    '<textarea id="gvText" rows="6" maxlength="6000" placeholder="'+esc(V.page ? gaText_('What changed today?', 'ថ្ងៃនេះមានអ្វីផ្លាស់ប្តូរ?') : t('“This week has been heavy. Today I have staff meeting at nine, then I need to finish the budget. Tomorrow call the plumber, and Friday at two we meet about the outreach — ask Sokha to book the room…”'))+'">'+esc(V.text||'')+'</textarea>'+
    (gvHearOk_() ? gvRecBtnHtml_() : gvRec_() ? '<button class="gvMic'+(V.listening?' on':'')+'" id="gvMic">'+GV_MIC+'<span id="gvMicText">'+esc(V.listening ? t('Listening… tap to stop') : t('Tap to talk'))+'</span></button>'
              : '<p class="hint" id="gvKeyHint">🎙 '+esc(t('Tap the box, then the microphone on your keyboard, and talk.'))+'</p>')+
    gvKmHintHtml_()+
    (V.err ? '<p class="hint gvErr" id="gvErr">'+esc(V.err)+'</p>' : '')+
    (gvHearOk_() ? '<p class="hint gvFine" id="gvHearFine">'+esc(t('Your recording is sent to Google (Gemini) to be written down and tidied up, then deleted.'))+'</p>' : '')+
    (V.page ? '<details class="hint gvFine"><summary>'+esc(gaText_('Claude receives your words and this page context','Claude ទទួលពាក្យរបស់អ្នក និងព័ត៌មានខាងក្រោម'))+'</summary>'+esc([V.page.info.screen,V.page.info.summary].concat(V.page.info.fields.map(function(f){return f.label;})).filter(Boolean).join(' · '))+'</details>' :
    '<p class="hint gvFine">'+esc(t('Your words are sent to Claude (Anthropic) to be turned into tasks, with the names of your lists, your open tasks and your campus’s staff.'))+'</p>')+
    (V.page && !V.busy && !V.mr && !V.hearing ? '<button class="linkbtn inline" id="gaTasks">'+esc(t('Make my tasks'))+' →</button>' : '')+
    '<div class="gtTools"><button class="gtTool" id="gvClose">'+esc(t('Cancel'))+'</button><span style="flex:1"></span>'+
      '<button class="btn" id="gvGo"'+((V.busy || V.mr || V.hearing)?' disabled':'')+'>'+esc(V.busy ? t('Working it out…') : V.page ? gaLabel_() : t('Make my tasks'))+'</button></div>';
  return h+'</div>';
}
/* today's focus and the day's plan, as Claude laid them out — a star on a new task above, the open tasks it picked here */
function gvStarCount_(){ var V=S.gv; return V ? V.items.filter(function(x){ return x.on && x.star; }).length + (V.focusOld||[]).length : 0; }
function gvHasDay_(){ var V=S.gv; return !!(V && (gvStarCount_() || (V.plan||[]).length || V.reflect)); }
function gvFocusHtml_(){
  var V=S.gv, old=(V.focusOld||[]).map(function(id){ return ((S.gpt && S.gpt.tasks)||[]).filter(function(x){ return x.id===id; })[0]; }).filter(Boolean);
  var h='<div class="gvDay" id="gvDay"><b>☀️ '+esc(t('Focus today'))+'</b> <span class="hint">'+esc(gpT('{n} of {max} — tap ☆ to change',{n:gvStarCount_(), max:3}))+'</span>';
  if(old.length) h+=old.map(function(x){ return '<div class="gvOld"><span>★ '+esc(x.title)+'</span><button class="linkbtn inline" data-gvoldrm="'+esc(x.id)+'" aria-label="'+esc(t('Not today'))+'">✕</button></div>'; }).join('');
  if((V.plan||[]).length) h+='<div class="gvPlan" id="gvPlan"><b>🗓 '+esc(t('Your day'))+'</b>'+V.plan.map(function(r, i){
    return '<div class="gvPlanRow"><span class="gvPlanTime">'+esc(r.time||'·')+'</span><span>'+esc(r.text)+'</span><button class="linkbtn inline" data-gvplanrm="'+i+'" aria-label="'+esc(t('Take this off'))+'">✕</button></div>'; }).join('')+'</div>';
  return h+'</div>';
}
function gvLangHtml_(){
  var l=gvLang_();
  return '<div class="gvLang" role="group" aria-label="'+esc(t('I’m talking in'))+'"><span>'+esc(t('I’m talking in'))+'</span>'+
    '<button class="chip'+(l==='km'?' on':'')+'" data-gvlang="km" aria-pressed="'+(l==='km')+'">ខ្មែរ</button>'+
    '<button class="chip'+(l==='en'?' on':'')+'" data-gvlang="en" aria-pressed="'+(l==='en')+'">English</button></div>';
}
/* Khmer on an iPhone: Apple's dictation has no Khmer, so the way to talk Khmer into the box is Gboard's microphone. */
function gvKmHintHtml_(){
  if(gvHearOk_()) return '<p class="hint gvKmHint" id="gvHearHint">✨ '+esc(t('Talk freely, in Khmer, English or both — the ums, repeats and corrections are cleaned up for you.'))+'</p>';
  if(gvLang_()!=='km') return '';
  if(gpIos_()) return '<p class="hint gvKmHint" id="gvKmHint">🇰🇭 '+esc(t('iPhone dictation has no Khmer. Install the Gboard keyboard, add Khmer to it, then tap the box and Gboard’s microphone, and talk.'))+'</p>';
  return '<p class="hint gvKmHint" id="gvKmHint">'+esc(t('Mixing Khmer and English is fine. Say names and times the way you normally would.'))+'</p>';
}
function gvStop_(){ var V=S.gv; if(V) clearTimeout(V.watch); if(V && V.rec){ try{ V.rec.onend=null; V.rec.stop(); }catch(e){} V.rec=null; } if(V) V.listening=false; }
function gvClose_(){ var page=S.gv && S.gv.page; gvStop_(); if(S.gv){ gvRecDrop_(S.gv); clearTimeout(S.gv.askTimer); clearTimeout(S.gv.poll); clearTimeout(S.gv.hearTimer); clearTimeout(S.gv.hearPoll); } S.gv=null;
  if(page){ var layer=document.getElementById('gaLayer'); if(layer) layer.remove(); }
  else render();
}
/* ---- recording, and the words written down and tidied (gvHearOk_) ---- */
var GV_REC_MAX=180000;   // three minutes at most, then it stops by itself and is written down
var GV_HEAR_ERR={ hear_error:'I couldn’t write that down — try again, or type it.', bad_audio:'I couldn’t write that down — try again, or type it.',
  too_long:'That recording is too long — say it in two parts.', day_limit:'That’s enough recordings for today — type the rest, or use the microphone on your keyboard.',
  bad_key:'The key for writing down your words isn’t working — tell an admin.', busy:'It’s busy right now — try again in a moment.' };
function gvRecBtnHtml_(){
  var V=S.gv;
  if(V.hearing) return '<button class="gvMic" id="gvMic" disabled>✨ <span id="gvMicText">'+esc(t('Cleaning up your words…'))+'</span></button>';
  if(V.mr) return '<button class="gvMic on" id="gvMic">'+GV_MIC+'<span id="gvMicText">'+esc(t('Recording — tap to stop'))+' <b id="gvRecTime">'+gvRecClock_()+'</b></span></button>';
  return '<button class="gvMic" id="gvMic">'+GV_MIC+'<span id="gvMicText">'+esc(t('Tap to talk'))+'</span></button>';
}
function gvRecClock_(){ var V=S.gv, n=V && V.mr ? Math.max(0, Math.floor((Date.now()-V.recAt)/1000)) : 0; return Math.floor(n/60)+':'+('0'+(n%60)).slice(-2); }
function gvRecMime_(){
  var c=['audio/webm;codecs=opus','audio/mp4','audio/ogg;codecs=opus','audio/webm','audio/aac'];
  for(var i=0;i<c.length;i++){ try{ if(MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(c[i])) return c[i]; }catch(e){} }
  return '';
}
function gvRecDrop_(V){
  if(!V) return; clearInterval(V.recTick); clearTimeout(V.recMax);
  var mr=V.mr; V.mr=null;
  if(mr){ try{ mr.ondataavailable=null; mr.onstop=null; mr.stop(); }catch(e){} }
  if(V.stream){ try{ V.stream.getTracks().forEach(function(k){ k.stop(); }); }catch(e){} V.stream=null; }
}
function gvRecord_(){
  var V=S.gv; if(!V || V.hearing) return;
  if(V.mr){ try{ V.mr.stop(); }catch(e){ gvRecDrop_(V); gvPaint_(); } return; }
  V.err=''; gvStop_();
  navigator.mediaDevices.getUserMedia({ audio:true }).then(function(stream){
    if(S.gv!==V || V.mr){ stream.getTracks().forEach(function(k){ k.stop(); }); return; }
    var mime=gvRecMime_(), mr;
    try{ mr=new MediaRecorder(stream, mime ? { mimeType:mime, audioBitsPerSecond:32000 } : { audioBitsPerSecond:32000 }); }
    catch(e){ try{ mr=new MediaRecorder(stream); }catch(e2){ stream.getTracks().forEach(function(k){ k.stop(); }); V.err=t('This phone can’t record here. Tap the box, then the microphone on your keyboard, and talk.'); gvPaint_(); return; } }
    var chunks=[];
    mr.ondataavailable=function(e){ if(e.data && e.data.size) chunks.push(e.data); };
    mr.onstop=function(){
      try{ stream.getTracks().forEach(function(k){ k.stop(); }); }catch(e){}
      if(S.gv!==V || V.mr!==mr) return;
      clearInterval(V.recTick); clearTimeout(V.recMax); V.mr=null; V.stream=null;
      var type=mr.mimeType || mime || 'audio/webm', blob=new Blob(chunks, { type:type });
      if(!blob.size || Date.now()-V.recAt<600){ V.err=t('I couldn’t hear anything. Tap to talk again, or use the microphone on your keyboard.'); gvPaint_(); return; }
      gvHearSend_(blob, type);
    };
    V.mr=mr; V.stream=stream; V.recAt=Date.now();
    try{ mr.start(1000); }catch(e){ gvRecDrop_(V); V.err=t('This phone can’t record here. Tap the box, then the microphone on your keyboard, and talk.'); gvPaint_(); return; }
    V.recTick=setInterval(function(){ var el=document.getElementById('gvRecTime'); if(el && S.gv===V) el.textContent=gvRecClock_(); }, 500);
    V.recMax=setTimeout(function(){ if(V.mr===mr){ try{ mr.stop(); }catch(e){} } }, S.gvRecMax || GV_REC_MAX);
    gvPaint_();
  }, function(e){
    if(S.gv!==V) return;
    V.err=e && (e.name==='NotAllowedError' || e.name==='SecurityError') ? t('The microphone is blocked for this app. Allow it in your browser’s settings, or use the microphone on your keyboard.')
      : t('This phone can’t record here. Tap the box, then the microphone on your keyboard, and talk.');
    gvPaint_();
  });
}
/* the recording → voiceAudio (kept for this person alone) → the background function writes it down → voiceResult */
function gvHearSend_(blob, type){
  var V=S.gv; if(!V) return;
  V.hearing=true; V.err=''; gvPaint_();
  var n=V.hearN=(V.hearN||0)+1, id=gvJobId_();
  function live(){ return S.gv===V && V.hearN===n && V.hearing; }
  function fail(msg){ if(!live()) return; clearTimeout(V.hearTimer); clearTimeout(V.hearPoll); V.hearing=false; V.err=msg; gvPaint_(); }
  function errOf(d){ var e=d && d.err; return t(GV_HEAR_ERR[e] || GV_ERR[e] || GV_HEAR_ERR.hear_error); }
  var offline=function(){ fail(t('No connection — try again when you are online.')); };
  V.hearTimer=setTimeout(function(){ if(live()){ fail(t(GV_ERR.slow)); V.hearN++; } }, S.gvHearWait || GV_JOB_WAIT);
  function poll(){
    if(!live()) return;
    run('voiceResult',[S.auth.user,S.auth.pin,id], function(d){
      if(!live()) return;
      if(d && d.ok && d.pending){ V.hearPoll=setTimeout(poll, S.gvPollMs || GV_POLL_MS); return; }
      if(!(d && d.ok)){ fail(errOf(d)); return; }
      clearTimeout(V.hearTimer); V.hearing=false;
      var w=String(d.text||'').trim();
      if(!w) V.err=t('I couldn’t hear anything. Tap to talk again, or use the microphone on your keyboard.');
      else { var el=document.getElementById('gvText'), cur=String(el ? el.value : (V.text||'')).trim(); V.text=((cur ? cur+'\n\n' : '')+w).slice(0, 6000); }
      gvPaint_();
      var tx=document.getElementById('gvText'); if(tx) tx.scrollTop=tx.scrollHeight;
    }, function(){ if(live()) V.hearPoll=setTimeout(poll, (S.gvPollMs || GV_POLL_MS)*2); });
  }
  var fr=new FileReader();
  fr.onerror=function(){ fail(t(GV_HEAR_ERR.hear_error)); };
  fr.onload=function(){
    if(!live()) return;
    var b64=String(fr.result||'').split(',')[1] || '';
    run('voiceAudio',[S.auth.user,S.auth.pin,id,b64,type], function(d){
      if(!live()) return;
      if(!(d && d.ok)){ fail(errOf(d)); return; }
      fetch('/.netlify/functions/voice-background', { method:'POST', headers:{ 'Content-Type':'application/json' },
        body:JSON.stringify({ kind:'hear', user:S.auth.user, pin:S.auth.pin, id:id, spoke:gvLang_() }) })
        .then(function(r){ if(!live()) return; if(r.status===202 || r.ok) V.hearPoll=setTimeout(poll, S.gvPollMs || GV_POLL_MS); else fail(t(GV_HEAR_ERR.hear_error)); }, offline);
    }, offline);
  };
  fr.readAsDataURL(blob);
}
function gvListen_(){
  var V=S.gv, R=gvRec_(); if(!V || !R) return;
  if(V.listening){ gvStop_(); gvPaint_(); return; }
  if(V.mr || V.hearing) return;
  var rec; try{ rec=new R(); }catch(e){ V.err=t('This phone can’t listen here. Tap the box, then the microphone on your keyboard, and talk.'); gvPaint_(); return; }
  rec.lang=gvLang_()==='km' ? 'km-KH' : 'en-US'; rec.continuous=true; rec.interimResults=true;
  var base=(V.text||'').trim(), heard=false;
  clearTimeout(V.watch);
  V.watch=setTimeout(function(){
    if(S.gv!==V || V.rec!==rec || heard) return;
    gvStop_(); V.err=t('I couldn’t hear anything. Tap to talk again, or use the microphone on your keyboard.'); gvPaint_();
  }, S.gvListenWait || GV_LISTEN_WAIT);
  rec.onresult=function(ev){
    heard=true;
    var fin='', live='';
    for(var i=0;i<ev.results.length;i++){ var r=ev.results[i]; if(r.isFinal) fin+=r[0].transcript+' '; else live+=r[0].transcript; }
    V.text=((base ? base+' ' : '')+fin+live).replace(/\s+/g,' ').trim().slice(0, 6000);
    var el=document.getElementById('gvText'); if(el){ el.value=V.text; el.scrollTop=el.scrollHeight; }   // no redraw while talking
  };
  rec.onerror=function(ev){
    if(ev && (ev.error==='not-allowed' || ev.error==='service-not-allowed')) V.err=t('The microphone is blocked for this app. Allow it in your browser’s settings, or use the microphone on your keyboard.');
    else if(ev && ev.error==='language-not-supported') V.err=gvLang_()==='km' ? t('This phone can’t listen in Khmer. Use the Gboard keyboard’s microphone, or switch to English.') : t('This phone can’t listen in this language. Use the microphone on your keyboard.');
    else if(ev && ev.error==='no-speech') V.err=t('I couldn’t hear anything. Tap to talk again, or use the microphone on your keyboard.');
    else if(ev && (ev.error==='network' || ev.error==='audio-capture')) V.err=t('Listening stopped. Tap to talk again, or use the microphone on your keyboard.');
    if(ev && ev.error!=='aborted' && S.gv===V){ clearTimeout(V.watch); try{ rec.onend=null; rec.abort(); }catch(e){} V.rec=null; V.listening=false; gvPaint_(); }
  };
  rec.onend=function(){ clearTimeout(V.watch); if(S.gv===V && V.rec===rec){ V.listening=false; V.rec=null; gvPaint_(); } };
  try{ rec.start(); V.rec=rec; V.listening=true; V.err=''; }catch(e){ V.listening=false; }
  gvPaint_();
}
var GV_ERR={ empty:'Say or type something first.', too_long:'That is a lot at once — send it in two parts.', day_limit:'That’s enough for today — try again tomorrow, or add the tasks by hand.',
  not_set_up:'This isn’t set up yet — an admin needs to add the key.', bad_key:'The key for this isn’t working — tell an admin.', busy:'Claude is busy right now — try again in a moment.',
  slow:'That took too long — try again, or say a little less at once.', refused:'I couldn’t make tasks from that.', ai_error:'Something went wrong making the tasks — try again.' };
/* Claude's answer often takes longer than the ~10 seconds Netlify gives the API function (Dec 2026: "that didn't work
   at all"), so the words go to the background function voice-background.js and the page asks voiceResult for the
   answer every two seconds. Where that door isn't there (a test server, an old deploy) it asks voiceTasks directly. */
var GV_JOB_WAIT=95000, GV_POLL_MS=2000;
function gvJobId_(){
  var a=new Uint8Array(16), h='';
  try{ crypto.getRandomValues(a); }catch(e){ for(var i=0;i<16;i++) a[i]=Math.floor(Math.random()*256); }
  for(var j=0;j<16;j++) h+=(a[j]<16 ? '0' : '')+a[j].toString(16);
  return h;
}
function gvGo_(){
  var V=S.gv; if(!V || V.busy) return;
  gvStop_();
  var el=document.getElementById('gvText'); if(el) V.text=el.value;
  var said=(V.text||'').trim(); if(said.length<3){ V.err=t(GV_ERR.empty); gvPaint_(); return; }
  V.busy=true; V.err=''; gvPaint_();
  var ask=V.ask=(V.ask||0)+1, opts={ lang:LANG, spoke:gvLang_() };
  if(V.page) opts.page=V.page.info;
  function live(){ return S.gv===V && V.ask===ask && V.busy; }
  function fail(msg){ if(!live()) return; clearTimeout(V.askTimer); clearTimeout(V.poll); V.busy=false; V.err=msg; gvPaint_(); }
  function answer(d){
    if(!live()) return;
    clearTimeout(V.askTimer); clearTimeout(V.poll); V.busy=false;
    if(d && d.ok){
      if(V.page){ gaReview_(V,d); gvPaint_(); return; }
      var open=S.gptList && gptListById_(S.gptList), main=gptMain_();
      V.note=d.note||''; V.reflect=d.reflect||''; V.plan=Array.isArray(d.plan) ? d.plan : [];
      var stars={}; V.focusOld=[]; (d.focus||[]).forEach(function(f){ if(f && typeof f.n==='number') stars[f.n]=1; else if(f && f.id) V.focusOld.push(f.id); });
      V.items=(d.tasks||[]).map(function(x, i){ return { on:true, star:!!stars[i], title:x.title, notes:x.notes||'', due:x.due||'', time:x.time||'', steps:x.steps||[], assignees:x.assignees||[],
        listId:(x.listId && gptListById_(x.listId) && !(main && x.listId===main.id)) ? x.listId : (S.gptPageScope && open && open.canEdit ? open.id : (x.listId || (main && main.id) || '')) }; });
    } else V.err=t(GV_ERR[d && d.err] || GV_ERR.ai_error);
    gvPaint_();
  }
  function offline(e){ fail(t(e && /abort|time/i.test(String(e.message||e)) ? GV_ERR.slow : 'No connection — try again when you are online.')); }
  function direct(){
    if(!live()) return;
    clearTimeout(V.askTimer);
    V.askTimer=setTimeout(function(){ if(live()){ fail(t(GV_ERR.slow)); V.ask++; } }, S.gvAskWait || GV_ASK_WAIT);
    run('voiceTasks',[S.auth.user,S.auth.pin,said,opts], answer, offline);
  }
  if(S.demo || S.gvDirect || typeof fetch!=='function'){ direct(); return; }
  var id=gvJobId_();
  V.askTimer=setTimeout(function(){ if(live()){ fail(t(GV_ERR.slow)); V.ask++; } }, S.gvAskWait || GV_JOB_WAIT);
  function poll(){
    if(!live()) return;
    run('voiceResult',[S.auth.user,S.auth.pin,id], function(d){
      if(!live()) return;
      if(d && d.ok && d.pending){ V.poll=setTimeout(poll, S.gvPollMs || GV_POLL_MS); return; }
      answer(d);
    }, function(){ if(live()) V.poll=setTimeout(poll, (S.gvPollMs || GV_POLL_MS)*2); });
  }
  fetch('/.netlify/functions/voice-background', { method:'POST', headers:{ 'Content-Type':'application/json' },
    body:JSON.stringify({ user:S.auth.user, pin:S.auth.pin, id:id, text:said, opts:opts }) })
    .then(function(r){
      if(!live()) return;
      if(r.status===202 || r.ok) V.poll=setTimeout(poll, S.gvPollMs || GV_POLL_MS);
      else direct();   // no background door here: ask directly
    }, function(e){ if(live()) offline(e); });
}
/* one at a time, in order: each save reads and writes the whole task store */
function gvAdd_(){
  var V=S.gv; if(!V || !V.items || V.saving) return;
  var todo=V.items.filter(function(x){ return x.on && (x.title||'').trim() && !x.saved; }); if(!todo.length && !gvHasDay_()) return;
  V.saving=true; render();
  var made=0, last=null;
  var finish=function(){
    S.gv=null; if(typeof gpConfetti==='function') try{ gpConfetti(); }catch(e){}
    showMsg(!made ? t('Your day is planned') : made===1 ? t('Added 1 task') : gpT('Added {n} tasks',{n:made})); render();
  };
  var done=function(failed){
    V.saving=false;
    if(last) gptTake_(last);
    if(failed){ showMsg(made ? gpT('Added {n} — the rest could not be saved. Try again.',{n:made}) : t('Could not save')); render(); return; }
    if(!gvHasDay_()){ finish(); return; }
    /* the day: the starred new tasks (now saved, with their ids) and the open ones it picked */
    var focus=V.items.filter(function(x){ return x.star && x.savedId; }).map(function(x){ return x.savedId; }).concat(V.focusOld||[]).slice(0, 3);
    run('saveDayPlan',[S.auth.user,S.auth.pin,{ focus:focus, plan:V.plan||[], reflect:V.reflect||'' }],function(d){
      if(d && d.ok) gptTake_(d); finish();
    }, function(){ showMsg(t('Your tasks are saved, but today’s plan could not be — try again.')); finish(); });
  };
  var next=function(){
    var x=todo.shift(); if(!x){ done(false); return; }
    x.rid=x.rid || ('v'+Date.now().toString(36)+Math.random().toString(36).slice(2, 10));
    run('saveGpTask',[S.auth.user,S.auth.pin,{ rid:x.rid, listId:x.listId, title:x.title.trim(), notes:x.notes, due:x.due||'', time:x.due ? (x.time||'') : '', assignees:x.assignees,
      subs:x.steps.map(function(s){ return { id:'', text:s, done:false }; }) }],function(d){
        if(d && d.ok){ x.saved=true; x.savedId=d.saved||''; x.on=false; made++; last=d; next(); } else done(true);
      }, function(){ done(true); });
  };
  next();
}
function bindVoice_(){
  var on=function(id, fn){ var el=document.getElementById(id); if(el) el.onclick=fn; };
  var openIt=function(){ gpTap(); S.gv={ text:'', listening:false, busy:false, items:null, err:'', note:'' }; render(); if(!gvRec_() && !gvHearOk_()){ var el=document.getElementById('gvText'); if(el) el.focus(); } };
  on('gvOpen', openIt);
  bindGvToday_();
  var V=S.gv; if(!V) return;
  on('gvScrim', function(){ if(!V.saving) gvClose_(); });
  on('gvClose', gvClose_);
  on('gvMic', function(){ gpTap(); if(gvHearOk_()) gvRecord_(); else gvListen_(); });
  document.querySelectorAll('[data-gvlang]').forEach(function(b){ b.onclick=function(){
    var l=b.getAttribute('data-gvlang'); if(l===gvLang_()) return;
    lsSet('gp-gv-lang', l); var was=V.listening; gvStop_(); gvPaint_(); if(was) gvListen_();
  }; });
  on('gvGo', gvGo_);
  document.querySelectorAll('[data-ga]').forEach(function(box){
    box.onchange=function(){ V.review.changes[Number(box.dataset.ga)].skip=!box.checked; };
  });
  on('gaBack',function(){ V.review=null; gvPaint_(); });
  on('gaApply',function(){ gaApply_(V); });
  on('gaTasks',function(){
    var text=V.text; gvClose_();
    S.gv={text:text,items:null,err:'',note:''};
    gptOpenPage_('week');
  });
  var tx=document.getElementById('gvText'); if(tx) tx.oninput=function(){ V.text=tx.value; };
  on('gvBack', function(){ V.items=null; V.note=''; render(); });
  on('gvAdd', gvAdd_);
  document.querySelectorAll('[data-gvstar]').forEach(function(b){ b.onclick=function(){ var x=V.items[+b.getAttribute('data-gvstar')]; if(!x) return;
    if(!x.star && gvStarCount_()>=3){ showMsg(t('Three is enough for one day — take one off first.')); return; } x.star=!x.star; if(x.star) x.on=true; render(); }; });
  document.querySelectorAll('[data-gvoldrm]').forEach(function(b){ b.onclick=function(){ var id=b.getAttribute('data-gvoldrm'); V.focusOld=(V.focusOld||[]).filter(function(x){ return x!==id; }); render(); }; });
  document.querySelectorAll('[data-gvplanrm]').forEach(function(b){ b.onclick=function(){ V.plan.splice(+b.getAttribute('data-gvplanrm'), 1); render(); }; });
  document.querySelectorAll('[data-gvon]').forEach(function(b){ b.onclick=function(){ var x=V.items[+b.getAttribute('data-gvon')]; if(x){ x.on=!x.on; render(); } }; });
  document.querySelectorAll('[data-gvf]').forEach(function(inp){
    var p=inp.getAttribute('data-gvf').split('|'), x=V.items && V.items[+p[0]]; if(!x) return;
    inp.oninput=inp.onchange=function(){ x[p[1]]=inp.value; if(p[1]==='due'){ if(!inp.value) x.time=''; var tm=document.querySelector('[data-gvf="'+p[0]+'|time"]'); if(tm){ tm.disabled=!inp.value; if(!inp.value) tm.value=''; } } };
  });
  document.querySelectorAll('[data-gvrm]').forEach(function(b){ b.onclick=function(){ var p=b.getAttribute('data-gvrm').split('|'), x=V.items[+p[0]]; if(x){ x.assignees=x.assignees.filter(function(id){ return id!==p[1]; }); render(); } }; });
}

/* ---- The morning brain dump, in the Inbox (Dec 2026, Uriah: "the very central thing of the app is a brain dump … dump the
   things they need to do, how they're doing on their week … push things into tasks … put it on other people's tasks …
   automatically assign to-do lists and to focus today … a day thing … add to calendar events"). Try it in the to-do list
   first, then move it to the main page. The microphone by the ＋ opens it on every list, the Inbox too (Dec 2026, Andrew: no
   separate Brain dump button); what it
   keeps for the day (saveDayPlan → the person's own record, `dayPlan`, only today's) shows as the Today card above the
   Inbox: the three focus tasks (tick them right there), the day's plan, and the line it said back. Tasks with a day and a
   time are on the GP Calendar like any other. ---- */
function gvTodayHtml_(L){
  var P=S.gpt && S.gpt.dayPlan; if(!P) return '';
  var byId={}; (S.gpt.tasks||[]).forEach(function(x){ byId[x.id]=x; });
  var tasks=(P.focus||[]).map(function(id){ return byId[id]; }).filter(Boolean);
  var doneN=tasks.filter(function(x){ return x.done; }).length;
  var h='<div class="gvToday" id="gvToday"><div class="gvTodayHead"><b>☀️ '+esc(t('Today'))+'</b>'+
    (tasks.length ? '<span class="hint">'+esc(gpT('{n} of {m} done',{n:doneN, m:tasks.length}))+'</span>' : '')+
    '<button class="linkbtn inline" id="gvTodayClear">'+esc(t('Clear'))+'</button></div>';
  if(P.reflect) h+='<p class="gvReflect">💛 '+esc(P.reflect)+'</p>';
  if(tasks.length) h+='<div class="gvTodayTasks">'+tasks.map(function(x){ return gtItemHtml_(x, gptListById_(x.listId)||L, { noDrag:true }); }).join('')+'</div>';
  if((P.plan||[]).length) h+='<div class="gvPlan">'+P.plan.map(function(r){ return '<div class="gvPlanRow"><span class="gvPlanTime">'+esc(r.time||'·')+'</span><span>'+esc(r.text)+'</span></div>'; }).join('')+'</div>';
  return h+'</div>';
}
function bindGvToday_(){
  var b=document.getElementById('gvTodayClear'); if(!b) return;
  b.onclick=function(){ gpTap(); run('saveDayPlan',[S.auth.user,S.auth.pin,null],function(d){ if(d && d.ok){ gptTake_(d); render(); } }, function(){ showMsg(t('Could not save')); }); };
}

/* Page mode uses the existing recorder, polling and staff-only voice service.
   Only named, unsaved form controls participate. Never scrape a whole page. */
function gaText_(en,km){ return LANG==='km'?km:en; }
function gaLabel_(){ return gaText_('Ask GP','សួរ GP'); }
function gaPage_(){
  var fields=[], form=null, summary='', screen=S.view, day=S.leadDay;
  function add(selector,label,type){
    var el=document.querySelector(selector);
    if(el && !el.disabled && el.getClientRects().length) fields.push({el:el,label:label,type:type,old:el.value});
  }
  if(document.getElementById('rkForm')){
    form=rkT_().form; screen='Quarterly Rock';
    add('[data-rkf="title"]',t('The rock'),'text');
    add('[data-rkfpct]',t('How far along?'),'percent');
    add('[data-rkf="note"]',t('Notes'),'append');
  } else if(document.getElementById('leadSave') && S.leadForm && S.leadForm.type==='project'){
    form=S.leadForm; screen='Project';
    add('[data-lf="title"]',t('Title'),'text');
    add('[data-lf="notes"]',t('Notes'),'append');
  } else if(document.getElementById('daySave') && day && day.data && !day.busy){
    form=day; screen='Daily check-in';
    [['oneonone','One-on-ones'],['partner','Partner conversations']].forEach(function(x){
      var counted=day.data.counted[x[0]];
      fields.push({key:x[0],label:t(x[1]),type:'total',base:counted,old:String(counted+day.draft[x[0]])});
    });
  } else if(S.view==='jobs' && document.getElementById('jpJob')){
    var job=jpJob_(S.jp.job);
    if(job) summary=[job.title,job.purpose].concat(job.resp||[]).filter(Boolean).map(function(line){return line.en;}).join(' · ');
  } else if(S.view==='ministry'){
    document.querySelectorAll('[data-tdweek],[data-kpiweek]').forEach(function(el){
      if(fields.length<40 && !el.disabled && !el.readOnly && el.getClientRects().length)
        fields.push({el:el,label:el.dataset.tdweek||el.dataset.kpiweek,type:'weekly',old:el.value});
    });
    if(fields.length) screen='Weekly scorecard';
    else add('#tdWinText',t('Something good that happened today'),'text');
    if(document.querySelector('.schoolWeek')){
      screen='YDC weekly scorecard';
      summary=Array.from(document.querySelectorAll('.schoolWeek .schoolMetric')).map(function(el){return el.innerText;}).join(' · ');
    }
    if(document.querySelector('#leadBase #lbReview') && ['icd','ncd'].indexOf(lwRole_())>=0){
      screen='Campus director overview';
      summary=Array.from(document.querySelectorAll('#leadBase .lbGlance .mmTile, #lbReview [data-review="score"]')).map(function(el){return el.innerText;}).join(' · ').slice(0,900);
    }
  }
  if(form && form.title) summary=screen+' · '+String(form.title).slice(0,160);
  if(fields.length && fields[0].type!=='text') summary+=fields.map(function(f){return ' · '+f.label+' '+(f.old||'—');}).join('');
  if(screen==='Quarterly Rock') summary+=' · '+(form.pct||0)+'%';
  return {form:form,fields:fields,info:{screen:screen,summary:summary.slice(0,900),fields:fields.map(function(f){return {label:f.label,type:f.type};})}};
}
function gaMount_(m){
  if(!gvOn_() || !S.me || S.board || S.demo || S.view==='tasks' || S.view==='coach' || S.view==='required') return;
  var btn=document.createElement('button');
  btn.type='button'; btn.className='btn ghost gaBtn'; btn.id='gaOpen'; btn.textContent='✦ '+gaLabel_();
  var target=m.querySelector('#daySave,#rkSave,#leadSave,#tdWrapSave');
  if(target) target.before(btn); else m.appendChild(btn);
  btn.onclick=function(){
    if(S.gv) return;
    S.gv={page:gaPage_(),user:S.me.id,view:S.view,text:'',err:''};
    gvPaint_();
  };
  if(S.gv && S.gv.page) gaDraw_();
}
function gvPaint_(){
  if(S.gv && S.gv.page){ gaDraw_(); bindVoice_(); }
  else render();
}
function gaDraw_(){
  var m=document.getElementById('main'), root=document.getElementById('gaLayer');
  if(!root){ root=document.createElement('div'); root.id='gaLayer'; m.appendChild(root); }
  root.innerHTML=gvHtml_();
}
function gaReview_(V,d){
  var changes=[];
  (d.edits||[]).forEach(function(x){
    var f=V.page.fields[x.index], v=x.value;
    if(!f || typeof v!=='string' || !v.trim()) return;
    if(['weekly','percent','total'].indexOf(f.type)>=0){
      if(!/^\d{1,7}(\.\d{1,2})?$/.test(v)) return;
      if(f.type==='total' && (!Number.isInteger(+v) || +v<f.base || +v>f.base+99)) return;
      if(f.type==='percent' && (+v>100 || +v%5)) return;
      if(f.type==='weekly'){
        var copy=f.el.cloneNode(); copy.value=v;
        if(!copy.checkValidity()) return;
      }
    } else {
      if(f.type==='append' && f.old) v=f.old+'\n'+v;
      if(v.length>f.el.maxLength) return;
    }
    if(v!==f.old) changes.push({f:f,value:v});
  });
  V.review={reply:d.reply||'',changes:changes,skipped:changes.length<(d.edits||[]).length};
}
function gaResult_(V){
  var R=V.review;
  return '<div class="gtSheetHead"><b>✦ '+esc(gaLabel_())+'</b></div><p>'+esc(R.reply)+'</p>'+
    R.changes.map(function(c,i){
      return '<label class="gaChange"><input type="checkbox" data-ga="'+i+'"'+(c.skip?'':' checked')+'><span><b>'+esc(c.f.label)+'</b><br>'+esc(c.f.old||'—')+' → '+esc(c.value)+'</span></label>';
    }).join('')+
    (R.skipped?'<p>'+esc(gaText_('Some values were unchanged or outside the form limits. Check them manually.','តម្លៃខ្លះដដែល ឬហួសកម្រិត។ សូមពិនិត្យម្តងទៀត។'))+'</p>':'')+
    '<p class="hint">'+esc(gaText_('Nothing saved. Check the form before saving.','មិនទាន់បានរក្សាទុកទេ។ សូមពិនិត្យមើលមុនរក្សាទុក។'))+'</p>'+
    '<div class="gtTools"><button class="gtTool" id="gvClose">'+esc(t('Cancel'))+'</button><button class="gtTool" id="gaBack">'+esc(t('Edit'))+'</button>'+
    (R.changes.length?'<button class="btn" id="gaApply">'+esc(gaText_('Fill draft','បំពេញសេចក្ដីព្រាង'))+'</button>':'')+'</div>';
}
function gaApply_(V){
  var now=gaPage_(), before=V.page;
  if(S.gv!==V || S.me.id!==V.user || S.view!==V.view || now.form!==before.form ||
     JSON.stringify(now.info)!==JSON.stringify(before.info) || now.fields.some(function(f,i){return f.el!==before.fields[i].el || f.old!==before.fields[i].old;})){
    gvClose_(); showMsg(gaText_('The form changed. Please try again.','ទម្រង់បានផ្លាស់ប្តូរ។ សូមព្យាយាមម្តងទៀត។')); return;
  }
  var first;
  V.review.changes.forEach(function(c,i){
    if(!document.querySelector('[data-ga="'+i+'"]').checked) return;
    var f=c.f;
    if(f.key){ before.form.draft[f.key]=Number(c.value)-f.base; return; }
    f.el.value=c.value;
    f.el.dispatchEvent(new Event('input',{bubbles:true}));
    first=first||f.el;
  });
  gvClose_();
  if(first) first.scrollIntoView({block:'center'});
  else if(before.info.screen==='Daily check-in') render();
}
