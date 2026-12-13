/* My YWAM GP — teams.html: call the coach (Dec 2026, Uriah).
   "Jump on a call … not even record a voice message … a phone call of what I need to do during the week with a Claude agent
   coach built into the thing, in Khmer or in English. Click a button, talk to you." A real voice call inside the app: the
   microphone stays open, the page hears when you stop talking (callFeed_: loudness against the room's own noise), sends what
   you said to be written down (callHear), asks the coach (callTurn — Claude, on the base's key) and plays its answer in a
   voice (callSay), then listens again. Hands free; tap the circle to cut the coach short, "I'm done talking" to send now.
   Two calls: 'week' (what I need to do this week — hanging up turns the call into tasks to check, through Talk it through's
   own review, 21-voice.js) and 'plan' (the year's plan — the same conversation as the typed coach, 45-coach.js, S.coach, so
   its plan and "Use this plan" are the coach's own). The screen is drawn into #callRoot outside #main, without render(), so
   a redraw of the app never touches the call. Nothing is kept on the server; the boot's `call` says whether the site has
   both keys (Claude, and one for hearing and speaking: Google's Gemini, else Azure Speech). */
S.callOn=false; S.call=null;
var CALL_ERR={ not_set_up:'Calls aren’t switched on for this app yet.', day_limit:'That’s plenty for today — carry on tomorrow.', bad_key:'The coach’s key isn’t working — tell an admin.', bad_speech_key:'The key for hearing and speaking isn’t working — tell an admin.',
  busy:'The coach is busy right now — say that again in a moment.', slow:'That took too long — say it again.', refused:'The coach can’t help with that one.',
  too_long:'That was a lot at once — say it in shorter parts.', ai_error:'Something went wrong — say that again.', hear_error:'I couldn’t hear that — say it again.',
  bad_audio:'I couldn’t hear that — say it again.', say_error:'', empty:'' };
var CALL_SILENT='data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=';
var CALL_VAD={ start:0.12, stop:1.05, min:0.3, max:50, pre:0.4, floor:0.012, over:2.6 };   // seconds; loudness (RMS) floor; how far over the room's noise counts as talking
var CALL_POLL_MS=700, CALL_BG_WAIT=60000;
function callOk_(){
  return !!(S.callOn && S.voiceOn && S.me && (typeof featureOn_!=='function' || featureOn_('call')) && !S.demo && !S.guest && !S.student && !S.stuPreview && !S.teamApp && !S.board &&
    (S.callTest || (navigator.mediaDevices && navigator.mediaDevices.getUserMedia && (window.AudioContext || window.webkitAudioContext))));
}
function callLang_(){ return typeof gvLang_==='function' ? gvLang_() : (LANG==='km' ? 'km' : 'en'); }
/* the coach's first words, said without asking Claude — the call opens at once */
function callGreeting_(K){
  var name=String((S.me && S.me.name)||'').split(' ')[0], km=K.lang==='km';
  if(K.mode==='plan'){
    if(K.msgs.length) return km ? 'សួស្តី '+name+'! តោះយើងបន្តពីកន្លែងដែលយើងឈប់។ តើអ្នកគិតយ៉ាងណាហើយ?' : 'Hi '+name+'! Let’s carry on from where we stopped. What are you thinking now?';
    var y=typeof jpYearC_==='function' ? jpYearC_() : '';
    return km ? 'សួស្តី '+name+'! តោះយើងនិយាយអំពីឆ្នាំ '+y+'។ តើមានអ្វីនៅក្នុងចិត្តអ្នកសម្រាប់ឆ្នាំខាងមុខ ហើយអ្នកចូលចិត្តធ្វើអ្វីជាងគេឥឡូវនេះ?'
              : 'Hi '+name+'! Let’s talk about '+y+'. What’s on your heart for the year ahead, and what do you love doing most right now?';
  }
  return km ? 'សួស្តី '+name+'! ខ្ញុំជាគ្រូបង្វឹករបស់អ្នក។ តើសប្ដាហ៍នេះអ្នកមានអ្វីខ្លះត្រូវធ្វើ? ប្រាប់ខ្ញុំទាំងអស់មក។'
            : 'Hi '+name+'! It’s your coach. What’s on your plate this week? Tell me everything that’s on your mind.';
}
function callOpen_(mode){
  if(!callOk_()) return;
  if(S.call && S.call.state!=='ended' && S.call.state!=='ready'){ callDraw_(); return; }
  var C=mode==='plan' && typeof coachState_==='function' ? coachState_() : null;
  S.call={ mode:mode==='plan' ? 'plan' : 'week', lang:callLang_(), state:'ready', msgs:C ? C.msgs : [], log:[], err:'', muted:false, seq:0, fails:0, empties:0,
    bg:lsGet('gp-call-bg')==='1' };
  if(mode==='plan' && S.jp && S.jp.plan===null && typeof jpLoad_==='function') jpLoad_();
  callDraw_();
}
function callRoot_(){
  var r=document.getElementById('callRoot');
  if(!r){ r=document.createElement('div'); r.id='callRoot'; document.body.appendChild(r); }
  return r;
}
function callClock_(K){ var n=K.t0 ? Math.max(0, Math.floor(((K.t1||Date.now())-K.t0)/1000)) : 0; return Math.floor(n/60)+':'+('0'+(n%60)).slice(-2); }
function callStateText_(K){
  return K.state==='starting' ? t('Connecting…') : K.state==='listening' ? (K.muted ? t('Muted') : K.talking ? t('I’m listening…') : t('Your turn — just talk')) :
    K.state==='thinking' ? t('Thinking…') : K.state==='speaking' ? t('Coach is talking — tap to cut in') : '';
}
function callLangHtml_(K){
  return '<div class="callLang" role="group" aria-label="'+esc(t('Language of the call'))+'">'+[['km','ខ្មែរ'],['en','English']].map(function(x){
    return '<button class="callLangBtn'+(K.lang===x[0] ? ' on' : '')+'" data-calllang="'+x[0]+'" aria-pressed="'+(K.lang===x[0])+'">'+x[1]+'</button>'; }).join('')+'</div>';
}
function callDraw_(){
  var K=S.call, r=callRoot_();
  if(!K){ r.innerHTML=''; document.body.classList.remove('callOn'); return; }
  document.body.classList.add('callOn');
  var yr=''; if(typeof jpYearC_==='function') yr=jpYearC_();
  var callBy=S.voiceHear ? 'Google' : 'Microsoft';   // who hears and speaks: Gemini when its key is set, else Azure
  var title=K.mode==='plan' ? gpT('Your {year} with the coach',{ year:yr }) : t('Your week with the coach');
  var h='<div class="callScreen" id="callScreen" data-callstate="'+K.state+'" data-callmode="'+K.mode+'" role="dialog" aria-modal="true" aria-label="'+esc(t('Call the coach'))+'">'+
    '<div class="callTop"><b id="callTitle">'+esc(title)+'</b>'+(K.t0 ? '<span class="callClock" id="callClock">'+callClock_(K)+'</span>' : '')+'</div>';
  if(K.state==='ready'){
    h+='<div class="callMid"><div class="callOrb idle" aria-hidden="true">📞</div>'+
      '<p class="callLead">'+esc(K.mode==='plan' ? t('Talk your year through, out loud. The coach knows your test results and every job here.') : t('Talk through what you need to do this week, out loud. When you hang up, the call becomes tasks for you to check.'))+'</p>'+
      '<p class="callSmall">'+esc(t('Which language will you talk in?'))+'</p>'+callLangHtml_(K)+
      (K.err ? '<p class="callErr" id="callErr">'+esc(K.err)+'</p>' : '')+'</div>'+
      '<div class="callBtns"><button class="callBtn go" id="callStart">📞 '+esc(t('Start the call'))+'</button>'+
      '<button class="callBtn plain" id="callClose">'+esc(t('Not now'))+'</button></div>'+
      '<p class="callFine">'+esc(gpT('What you say goes to {who} to be written down and spoken, and to Claude (on the base’s account) to answer you. Nothing is kept once it has answered.', {who:callBy}))+'</p>';
  } else if(K.state==='ended'){
    var C=K.mode==='plan' ? S.coach : null, said=K.log.filter(function(x){ return x.who==='me'; }).length;
    h+='<div class="callMid"><div class="callOrb idle" aria-hidden="true">✓</div>'+
      '<p class="callLead" id="callEnded">'+esc(gpT('Call ended · {time}',{ time:callClock_(K) }))+'</p>'+
      (K.err ? '<p class="callErr" id="callErr">'+esc(K.err)+'</p>' : '')+
      (K.mode==='week' && said ? '<p class="callSmall">'+esc(t('Next: turn what you said into tasks, and check them before they are added.'))+'</p>' : '')+
      (C && C.plan && C.plan.ready ? '<p class="callSmall">'+esc(t('Your plan is ready to look at.'))+'</p>' : '')+'</div>'+
      '<div class="callBtns">'+
      (K.mode==='week' && said ? '<button class="callBtn go" id="callTasks">✅ '+esc(t('Make my tasks from this call'))+'</button>' : '')+
      (K.mode==='plan' && said ? '<button class="callBtn go" id="callToCoach">'+esc(C && C.plan && C.plan.ready ? t('See my plan') : t('Read the conversation'))+'</button>' : '')+
      '<button class="callBtn plain" id="callAgain">📞 '+esc(t('Call again'))+'</button>'+
      '<button class="callBtn plain" id="callClose">'+esc(t('Close'))+'</button></div>';
  } else {
    h+='<div class="callMid"><button class="callOrb '+K.state+(K.talking ? ' talking' : '')+'" id="callOrb" aria-label="'+esc(K.state==='speaking' ? t('Cut in') : t('The coach'))+'"><span class="callRing" id="callRing"></span><span class="callFace" aria-hidden="true">'+(K.state==='thinking' ? '…' : K.state==='speaking' ? '🗣️' : K.muted ? '🔇' : '🎙️')+'</span></button>'+
      '<p class="callStateText" id="callState" aria-live="polite">'+esc(callStateText_(K))+'</p>'+
      (K.err ? '<p class="callErr" id="callErr">'+esc(K.err)+'</p>' : '')+
      '<div class="callLog" id="callLog">'+K.log.slice(-4).map(function(x){ return '<p class="callLine '+x.who+'"><b>'+esc(x.who==='me' ? t('You') : t('Coach'))+'</b> '+esc(x.text)+'</p>'; }).join('')+'</div></div>'+
      '<div class="callBtns row">'+
      '<button class="callRound'+(K.muted ? ' on' : '')+'" id="callMute" aria-pressed="'+(!!K.muted)+'"><span aria-hidden="true">'+(K.muted ? '🔇' : '🎙️')+'</span><small>'+esc(K.muted ? t('Unmute') : t('Mute'))+'</small></button>'+
      '<button class="callRound end" id="callEnd"><span aria-hidden="true">📞</span><small>'+esc(t('Hang up'))+'</small></button>'+
      '<button class="callRound" id="callDone"'+(K.state==='listening' && K.talking ? '' : ' disabled')+'><span aria-hidden="true">➤</span><small>'+esc(t('I’m done talking'))+'</small></button>'+
      '</div>'+callLangHtml_(K);
  }
  r.innerHTML=h+'</div>';
  callBind_();
  var lg=document.getElementById('callLog'); if(lg) lg.scrollTop=lg.scrollHeight;
}
function callBind_(){
  var K=S.call; if(!K) return;
  var on=function(id, fn){ var el=document.getElementById(id); if(el) el.onclick=fn; };
  on('callStart', function(){ gpTap(); callStart_(); });
  on('callClose', function(){ callHangup_(true); S.call=null; callDraw_(); });
  on('callAgain', function(){ var m=K.mode; S.call=null; callOpen_(m); });
  on('callEnd', function(){ gpTap(); callHangup_(); });
  on('callMute', function(){ K.muted=!K.muted; K.talking=false; callVadReset_(K); callDraw_(); });
  on('callDone', function(){ if(K.state==='listening' && K.talking) callUtter_(); });
  on('callOrb', function(){ if(K.state==='speaking') callCutIn_(); });
  on('callTasks', callToTasks_);
  on('callToCoach', function(){ S.call=null; callDraw_(); if(typeof coachOpen_==='function') coachOpen_(); });
  document.querySelectorAll('[data-calllang]').forEach(function(b){ b.onclick=function(){ var l=b.getAttribute('data-calllang'); if(l===K.lang) return; K.lang=l; lsSet('gp-gv-lang', l); callDraw_(); }; });
}
/* ---- starting: the tap that opens the call is the one that unlocks the speaker and asks for the microphone ---- */
function callStart_(){
  var K=S.call; if(!K || K.state!=='ready') return;
  K.err=''; K.state='starting'; K.t0=Date.now(); K.t1=0; callDraw_();
  K.tick=setInterval(function(){ var el=document.getElementById('callClock'); if(el && S.call===K) el.textContent=callClock_(K); }, 1000);
  var begin=function(){ if(S.call!==K || K.state!=='starting') return; var g=callGreeting_(K); K.greet=g; K.log.push({ who:'ai', text:g }); callSpeak_(g); };
  if(S.callTest){ begin(); return; }
  try{ K.audio=new Audio(); K.audio.src=CALL_SILENT; var pr=K.audio.play(); if(pr && pr.catch) pr.catch(function(){}); }catch(e){ K.audio=null; }
  var AC=window.AudioContext || window.webkitAudioContext;
  navigator.mediaDevices.getUserMedia({ audio:{ echoCancellation:true, noiseSuppression:true, autoGainControl:true } }).then(function(stream){
    if(S.call!==K || K.state!=='starting'){ stream.getTracks().forEach(function(x){ x.stop(); }); return; }
    K.stream=stream;
    try{
      K.ctx=new AC(); if(K.ctx.resume) K.ctx.resume();
      K.src=K.ctx.createMediaStreamSource(stream);
      K.proc=K.ctx.createScriptProcessor(4096, 1, 1);
      K.proc.onaudioprocess=function(e){ callFeed_(K, e.inputBuffer.getChannelData(0), K.ctx.sampleRate); };
      K.src.connect(K.proc); K.proc.connect(K.ctx.destination);
    }catch(e){ callFail_(K, t('This phone can’t open the microphone here. Try in Chrome or Safari.')); return; }
    try{ if(navigator.wakeLock && navigator.wakeLock.request) navigator.wakeLock.request('screen').then(function(w){ K.wake=w; }, function(){}); }catch(e){}
    callVadReset_(K); begin();
  }, function(){ callFail_(K, t('The app needs your microphone for a call. Allow it in your browser’s settings, then try again.')); });
}
function callFail_(K, msg){ callStop_(K); K.state='ready'; K.t0=0; K.err=msg; if(S.call===K) callDraw_(); }
function callStop_(K){
  clearInterval(K.tick); clearTimeout(K.poll); clearTimeout(K.wait); K.seq++;
  try{ if(K.audio){ K.audio.onended=null; K.audio.onerror=null; K.audio.pause(); } }catch(e){}
  try{ if(window.speechSynthesis) window.speechSynthesis.cancel(); }catch(e){}
  try{ if(K.proc){ K.proc.onaudioprocess=null; K.proc.disconnect(); } if(K.src) K.src.disconnect(); }catch(e){}
  try{ if(K.stream) K.stream.getTracks().forEach(function(x){ x.stop(); }); }catch(e){}
  try{ if(K.ctx && K.ctx.close) K.ctx.close(); }catch(e){}
  try{ if(K.wake && K.wake.release) K.wake.release(); }catch(e){}
  K.proc=K.src=K.stream=K.ctx=K.wake=null;
}
function callHangup_(quiet){
  var K=S.call; if(!K) return;
  var was=K.state; callStop_(K);
  if(was==='ready' || was==='ended'){ return; }
  K.t1=Date.now(); K.state='ended'; K.talking=false;
  if(!quiet && S.call===K) callDraw_();
}
/* ---- hearing: is someone talking? (loudness against the room's own noise) ---- */
function callVadReset_(K){ K.chunks=[]; K.pre=[]; K.preDur=0; K.voiced=0; K.silence=0; K.dur=0; K.talking=false; }
function callFeed_(K, buf, rate){
  if(S.call!==K) return;
  var sum=0; for(var i=0;i<buf.length;i++) sum+=buf[i]*buf[i];
  var rms=Math.sqrt(sum/buf.length), dur=buf.length/rate;
  K.rate=rate;
  var ring=document.getElementById('callRing'); if(ring && K.state==='listening' && !K.muted) ring.style.transform='scale('+(1+Math.min(0.6, rms*6)).toFixed(2)+')';
  if(K.state!=='listening' || K.muted) return;
  K.noise=K.noise==null ? rms : K.noise;
  var thr=Math.max(CALL_VAD.floor, K.noise*CALL_VAD.over), loud=rms>thr, copy=new Float32Array(buf);
  if(!K.talking){
    if(!loud) K.noise=K.noise*0.95+rms*0.05;
    K.pre.push(copy); K.preDur+=dur; while(K.preDur>CALL_VAD.pre+dur && K.pre.length>1){ K.preDur-=K.pre[0].length/rate; K.pre.shift(); }
    K.voiced=loud ? K.voiced+dur : 0;
    if(K.voiced>=CALL_VAD.start){ K.talking=true; K.chunks=K.pre.slice(); K.dur=K.preDur; K.pre=[]; K.preDur=0; K.silence=0; K.spoke=K.voiced; callTalkUi_(K); }
    return;
  }
  K.chunks.push(copy); K.dur+=dur;
  if(loud){ K.silence=0; K.spoke+=dur; } else K.silence+=dur;
  if((K.silence>=CALL_VAD.stop && K.spoke>=CALL_VAD.min) || K.dur>=CALL_VAD.max) callUtter_();
  else if(K.silence>=CALL_VAD.stop*2){ callVadReset_(K); callTalkUi_(K); }   // a cough, a door: nothing worth sending
}
function callTalkUi_(K){
  var st=document.getElementById('callState'); if(st) st.textContent=callStateText_(K);
  var d=document.getElementById('callDone'); if(d) d.disabled=!(K.state==='listening' && K.talking);
  var orb=document.getElementById('callOrb'); if(orb) orb.classList.toggle('talking', !!K.talking);
}
/* what was said → a 16 kHz, 16-bit WAV (what Azure's short-audio door takes), base64 */
function callWavB64_(chunks, rate){
  var n=0, i, j; for(i=0;i<chunks.length;i++) n+=chunks[i].length;
  var all=new Float32Array(n), o=0; for(i=0;i<chunks.length;i++){ all.set(chunks[i], o); o+=chunks[i].length; }
  var ratio=rate/16000, m=Math.floor(n/ratio), pcm=new Int16Array(m);
  for(i=0;i<m;i++){ var a=Math.floor(i*ratio), b=Math.min(n, Math.floor((i+1)*ratio)), s=0; for(j=a;j<b;j++) s+=all[j]; s=b>a ? s/(b-a) : 0; s=Math.max(-1, Math.min(1, s)); pcm[i]=s<0 ? s*0x8000 : s*0x7FFF; }
  var bytes=new Uint8Array(44+m*2), v=new DataView(bytes.buffer), w=function(off, str){ for(var k=0;k<str.length;k++) bytes[off+k]=str.charCodeAt(k); };
  w(0,'RIFF'); v.setUint32(4, 36+m*2, true); w(8,'WAVE'); w(12,'fmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
  v.setUint32(24, 16000, true); v.setUint32(28, 32000, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); w(36,'data'); v.setUint32(40, m*2, true);
  for(i=0;i<m;i++) v.setInt16(44+i*2, pcm[i], true);
  var bin=''; for(i=0;i<bytes.length;i+=0x8000) bin+=String.fromCharCode.apply(null, bytes.subarray(i, i+0x8000));
  return btoa(bin);
}
function callUtter_(){
  var K=S.call; if(!K || K.state!=='listening') return;
  var chunks=K.chunks, rate=K.rate||48000; callVadReset_(K);
  K.state='thinking'; K.err=''; callDraw_();
  var my=++K.seq, live=function(){ return S.call===K && K.seq===my && K.state==='thinking'; };
  var b64=''; try{ b64=callWavB64_(chunks, rate); }catch(e){}
  if(!b64){ callListen_(K); return; }
  run('callHear',[S.auth.user,S.auth.pin,b64,K.lang], function(d){
    if(!live()) return;
    if(d && d.ok && !d.text){ K.empties++; if(K.empties>=3){ K.err=t('I can’t hear you — check your microphone, or move somewhere quieter.'); K.empties=0; } callListen_(K); return; }
    if(!d || !d.ok){ callTrouble_(K, d && d.err); return; }
    K.empties=0; callHeard_(d.text);
  }, function(){ if(live()) callTrouble_(K, 'offline'); });
}
/* something went wrong with one turn: say so and keep the call going; three in a row end it */
function callTrouble_(K, err){
  K.fails++;
  K.err=err==='offline' ? t('No connection — say that again when you are online.') : t(CALL_ERR[err] || CALL_ERR.ai_error);
  if(err==='not_set_up' || err==='day_limit' || err==='bad_key' || err==='bad_speech_key' || K.fails>=3){ callHangup_(); return; }
  callListen_(K);
}
/* the words they said (from callHear, or a test): into the conversation, then ask the coach */
function callHeard_(text){
  var K=S.call; text=String(text||'').trim(); if(!K || !text) return;
  K.log.push({ who:'me', text:text }); K.msgs.push({ role:'user', content:text.slice(0,4000) });
  if(K.mode==='plan' && typeof coachKeep_==='function') coachKeep_();
  K.state='thinking'; callDraw_();
  var my=++K.seq, live=function(){ return S.call===K && K.seq===my && K.state==='thinking'; };
  var payload={ mode:K.mode, lang:K.lang, messages:K.msgs.slice(-40), greet:K.greet||'' };
  if(K.mode==='plan'){ try{ payload.context=coachContext_(); }catch(e){ payload.context=''; } payload.year=typeof jpYearC_==='function' ? jpYearC_() : 0; }
  var answer=function(d){
    if(!live()) return; clearTimeout(K.poll); clearTimeout(K.wait);
    if(!d || !d.ok){ K.msgs.pop(); K.log.pop(); if(K.mode==='plan' && typeof coachKeep_==='function') coachKeep_(); callTrouble_(K, d && d.err); return; }
    K.fails=0;
    var reply=String(d.reply||'').trim() || (K.lang==='km' ? 'សូមនិយាយម្ដងទៀត។' : 'Say that again?');
    K.msgs.push({ role:'assistant', content:reply }); K.log.push({ who:'ai', text:reply });
    if(K.mode==='plan' && S.coach){ if(d.plan && d.plan.ready) S.coach.plan=d.plan; if(typeof coachKeep_==='function') coachKeep_(); }
    K.endAfter=!!d.end;
    callSpeak_(reply);
  };
  var background=function(){
    if(!live()) return;
    var id=typeof gvJobId_==='function' ? gvJobId_() : '';
    if(!id || typeof fetch!=='function'){ answer({ ok:false, err:'slow' }); return; }
    K.wait=setTimeout(function(){ answer({ ok:false, err:'slow' }); }, S.callBgWait || CALL_BG_WAIT);
    var poll=function(){ if(!live()) return;
      run('voiceResult',[S.auth.user,S.auth.pin,id], function(r){ if(!live()) return; if(r && r.ok && r.pending){ K.poll=setTimeout(poll, S.callPollMs || CALL_POLL_MS); return; } answer(r); },
        function(){ if(live()) K.poll=setTimeout(poll, (S.callPollMs || CALL_POLL_MS)*2); }); };
    fetch('/.netlify/functions/voice-background', { method:'POST', headers:{ 'Content-Type':'application/json' }, body:JSON.stringify({ kind:'call', user:S.auth.user, pin:S.auth.pin, id:id, payload:payload }) })
      .then(function(r){ if(!live()) return; if(r.status===202 || r.ok) K.poll=setTimeout(poll, S.callPollMs || CALL_POLL_MS); else answer({ ok:false, err:'slow' }); }, function(){ answer({ ok:false, err:'slow' }); });
  };
  if(K.bg){ background(); return; }
  /* straight to the server is quickest; where the server is cut off before Claude has answered, the background door from then on */
  run('callTurn',[S.auth.user,S.auth.pin,payload], function(d){ if(d && !d.ok && d.err==='slow'){ K.bg=true; lsSet('gp-call-bg','1'); background(); return; } answer(d); },
    function(){ if(!live()) return; K.bg=true; lsSet('gp-call-bg','1'); background(); });
}
/* ---- the coach's voice ---- */
function callSpeak_(text){
  var K=S.call; if(!K) return;
  K.state='speaking'; K.talking=false; callDraw_();
  var my=++K.seq, live=function(){ return S.call===K && K.seq===my && K.state==='speaking'; };
  var next=function(){ if(!live()) return; if(K.endAfter){ callHangup_(); return; } callListen_(K); };
  var own=function(){   // the phone's own voice, when ours can't be had (English everywhere; Khmer only where the phone has one)
    try{ if(window.speechSynthesis && window.SpeechSynthesisUtterance && !S.callTest){ var u=new SpeechSynthesisUtterance(text); u.lang=K.lang==='km' ? 'km-KH' : 'en-US'; u.onend=next; u.onerror=next; window.speechSynthesis.speak(u); K.wait=setTimeout(next, Math.min(40000, 2500+text.length*90)); return; } }catch(e){}
    K.wait=setTimeout(next, S.callTest ? 30 : Math.min(12000, 1500+text.length*60));
  };
  run('callSay',[S.auth.user,S.auth.pin,text,K.lang], function(d){
    if(!live()) return;
    if(!d || !d.ok || !d.audio || !K.audio){ if(S.callTest && d && d.ok) K.spokeN=(K.spokeN||0)+1; own(); return; }
    try{
      K.audio.onended=function(){ clearTimeout(K.wait); next(); }; K.audio.onerror=function(){ clearTimeout(K.wait); own(); };
      K.audio.src='data:'+(d.mime||'audio/mpeg')+';base64,'+d.audio;
      var pr=K.audio.play(); if(pr && pr.catch) pr.catch(function(){ if(live()) own(); });
      K.wait=setTimeout(next, 90000);
    }catch(e){ own(); }
  }, function(){ if(live()) own(); });
}
function callCutIn_(){
  var K=S.call; if(!K || K.state!=='speaking') return;
  clearTimeout(K.wait);
  try{ if(K.audio){ K.audio.onended=null; K.audio.onerror=null; K.audio.pause(); } if(window.speechSynthesis) window.speechSynthesis.cancel(); }catch(e){}
  K.seq++; if(K.endAfter){ callHangup_(); return; } callListen_(K);
}
function callListen_(K){
  if(S.call!==K) return;
  callVadReset_(K); K.state='listening'; callDraw_();
}
/* ---- after a call about the week: the conversation → Talk it through's own review (tasks to check, then add) ---- */
function callTranscript_(K){
  var lines=K.log.map(function(x){ return (x.who==='me' ? 'Me: ' : 'Coach: ')+x.text; });
  var head='This is a call I just had with my coach about my week. Make tasks from what I said I need to do and what we agreed.';
  var out=lines.join('\n'); if(out.length>5800-head.length) out=out.slice(out.length-(5800-head.length));
  return head+'\n'+out;
}
function callToTasks_(){
  var K=S.call; if(!K) return;
  var text=callTranscript_(K);
  S.call=null; callDraw_();
  var go=function(){ S.gv={ text:text, listening:false, busy:false, items:null, err:'', note:'', fromCall:true }; render(); if(typeof gvGo_==='function') gvGo_(); };
  if(S.view!=='tasks'){ if(typeof gptOpenPage_==='function') gptOpenPage_('week'); else { S.view='tasks'; render(); } }
  go();
}
/* the ways in: a card on Jobs & your plan and the coach's page (plan), Talk it through's sheet and ☰ (week) */
function callBtnHtml_(mode, label){
  if(!callOk_()) return '';
  return '<button class="btn callGo" data-callgo="'+mode+'">📞 '+esc(label || t('Call the coach'))+'</button>';
}
function bindCall_(){
  document.querySelectorAll('[data-callgo]').forEach(function(b){ b.onclick=function(){ gpTap(); var m=b.getAttribute('data-callgo'); if(m==='week' && S.gv && typeof gvClose_==='function') gvClose_(); callOpen_(m); }; });
}
