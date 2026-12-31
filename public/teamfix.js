/* Shared by teams.html (the Teams Database card) and portal.html (a team's record). */
/* Fix a name (31 Dec 2026): each Google account that joined and the name it has; the right one can be given to it (teamAppFixName; two swap). Staff only. */
function teamFixHtml_(id, L){
  var A=L.accounts||[]; if(!A.length) return '';
  if(!L.fix) return '<button class="linkbtn" data-tfixopen="'+esc(id)+'">✏️ '+esc(t('Names mixed up? Fix a name'))+'</button>';
  return '<div class="tFix" data-tfix="'+esc(id)+'"><b>'+esc(t('Fix a name'))+'</b><p class="hint">'+esc(t('Each Google account and the name it has. Choose the right name and save. If someone else has that name, the two swap.'))+'</p>'+
    A.map(function(a){
      return '<div class="tFixRow"><span class="tFixMail">'+esc(a.email)+'</span><select data-tfixsel="'+esc(a.id)+'" aria-label="'+esc(gpT('Name for {email}',{email:a.email}))+'">'+
        (L.people||[]).filter(function(p){ return p.role!=='leader'; }).map(function(p){ return '<option value="'+esc(p.key)+'"'+(p.key===a.key?' selected':'')+'>'+esc(p.name)+'</option>'; }).join('')+'</select>'+
        '<button class="btn small" data-tfixsave="'+esc(id)+'" data-acct="'+esc(a.id)+'"'+(L.fixing?' disabled':'')+'>'+esc(t('Save'))+'</button></div>'; }).join('')+
    '<button class="linkbtn" data-tfixclose="'+esc(id)+'">'+esc(t('Done'))+'</button></div>';
}
function bindTeamFix_(find, auth){
  var each=function(q, f){ document.querySelectorAll('['+q+']').forEach(function(b){ b.onclick=function(){ var L=find(b.getAttribute(q)); if(L) f(L, b); }; }); };
  each('data-tfixopen', function(L){ L.fix=true; render(); });
  each('data-tfixclose', function(L){ L.fix=false; render(); });
  each('data-tfixsave', function(L, b){
    if(L.fixing) return;
    var id=b.getAttribute('data-tfixsave'), acct=b.getAttribute('data-acct'), sel=document.querySelector('[data-tfixsel="'+acct+'"]');
    L.fixing=true; b.disabled=true;
    run('teamAppFixName',[auth.user, auth.pin, id, acct, sel ? sel.value : ''], function(d){
      L.fixing=false;
      if(d && d.ok){ L.people=d.people; L.accounts=d.accounts; showMsg(t('Fixed. Ask them to pull down in their app to refresh it.')); }
      else showMsg(t('Could not change the name. Try again.'));
      render();
    }, function(){ L.fixing=false; showMsg(t('No connection — try again when you are online.')); render(); });
  });
}
