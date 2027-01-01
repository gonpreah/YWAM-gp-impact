/* Worship Hub's link to the app (public/worship.html, built from docs/drafts/worship-hub.html by
   scripts/build-worship-page.mjs). The hub was written as a claude.ai page that keeps its data
   through window.claude.use('db') (Firestore-shaped documents: app/state, people/<id>,
   requests/<id>, responses/<id>, photos/<id>, charts/<id>, filechunks/<id>) and knows who is
   looking through window.claude.use('user'). This file gives it both from the app instead:
   the person is whoever is signed in to the app (gp-staff), and every document lives on the
   app's server for their campus (whubLoad / whubSet / whubDel in api.js). The hub's own code is
   unchanged; what it sees is the same shapes it was written for.

   onSnapshot: the first read is batched (everything asked for in the same moment is one call),
   a write tells the same page's listeners at once, and while the page is on screen it asks the
   server every 30 s whether anything changed (one cheap call that answers "same" when nothing
   did).

   Offline (Nov 2026: "poor Wi-Fi at the venue means no chords"): sw.js keeps worship.html and this file, so
   the hub opens with no connection; every good load is kept on the phone (`gp-whub-cache`, for whoever is
   signed in — logging out deletes it) and every chord chart is fetched into it in the background. With no
   connection the hub draws from that copy and says so ("No connection — the plans and charts as of …");
   nothing can be saved until the connection is back, and it says that too. Uploaded files stay online-only. */
(function () {
  var auth = null;
  try { auth = JSON.parse(localStorage.getItem('gp-staff') || 'null'); } catch (e) {}
  /* the app's theme and language, which the hub keeps under its own names */
  try {
    var th = localStorage.getItem('gp-theme'); localStorage.setItem('wtheme', th === 'light' || th === 'dark' ? th : 'system');
    localStorage.setItem('wlang', localStorage.getItem('gp-lang') === 'km' ? 'km' : 'en');
  } catch (e) {}
  window.__noSample = true;   // files go up in the larger parts the hub uses off claude.ai
  var EMBED = /[?&]embed=1/.test(location.search);
  if (EMBED) document.documentElement.classList.add('gpEmbed');
  /* One page, one scroll (Dec 2026): the app makes the frame as tall as the hub ({gpWs:'h'}) and scrolls its own page; it says
     which part of the frame is on screen ({gpWs:'view', top, h}) so what sits at the top or bottom of the screen stays there */
  if (EMBED && window.parent !== window) {
    var de = document.documentElement, lastH = 0;
    de.style.setProperty('--vt', '0px'); de.style.setProperty('--vh', window.innerHeight + 'px');
    window.addEventListener('message', function (e) {
      var d = e.data; if (e.source !== window.parent || !d || d.gpWs !== 'view') return;
      de.style.setProperty('--vt', Math.max(0, Math.round(+d.top || 0)) + 'px');
      de.style.setProperty('--vh', Math.max(200, Math.round(+d.h || window.innerHeight)) + 'px');
    });
    var postH = function () {
      if (!document.body) return;
      var h = Math.ceil(document.body.getBoundingClientRect().height);
      if (Math.abs(h - lastH) < 2) return; lastH = h;
      try { window.parent.postMessage({ gpWs: 'h', h: h }, '*'); } catch (e) {}
    };
    var startH = function () { postH(); if (window.ResizeObserver) try { new ResizeObserver(postH).observe(document.body); } catch (e) {} setInterval(postH, 1500); };
    if (document.body) startH(); else document.addEventListener('DOMContentLoaded', startH);
  }

  /* a request that can't reach the server (no connection, or nothing back in `ms`) fails with .offline */
  function api(fn, args, ms) {
    var ctl = window.AbortController ? new AbortController() : null, t = ctl ? setTimeout(function () { ctl.abort(); }, ms || 15000) : 0;
    return fetch('/.netlify/functions/api', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ fn: fn, args: args }), signal: ctl ? ctl.signal : undefined })
      .then(function (r) { clearTimeout(t); return r.json(); }, function (e) { clearTimeout(t); var x = new Error('offline'); x.offline = true; throw x; })
      .then(function (d) { online_(); return d; });
  }
  /* ---- the copy kept on the phone ---- */
  var CK = 'gp-whub-cache', cache = null, cacheT = null, OFF = false;
  try { var c0 = JSON.parse(localStorage.getItem(CK) || 'null'); if (c0 && auth && c0.user === auth.user && c0.docs) cache = c0; } catch (e) {}
  function keepSoon_() {
    clearTimeout(cacheT);
    cacheT = setTimeout(function () {
      if (!auth || !who) return;
      var keep = {}; Object.keys(docs).forEach(function (p) { if (!/^(filechunks|photos)\//.test(p) && docs[p] != null) keep[p] = docs[p]; });
      var kc = {}; Object.keys(colls).forEach(function (n) { if (n !== 'photos') kc[n] = colls[n]; });
      cache = { user: auth.user, at: Date.now(), rev: rev, me: who, away: away, docs: keep, colls: kc };
      try { localStorage.setItem(CK, JSON.stringify(cache)); } catch (e) { /* too big for this phone: the copy in memory still serves this visit */ }
    }, 800);
  }
  function offBar_(msg) {
    if (!document.body) { document.addEventListener('DOMContentLoaded', function () { offBar_(msg); }); return; }   // asked before the page has a body
    var b = document.getElementById('gpOff');
    if (!msg) { if (b) b.remove(); return; }
    if (!b) { b = document.createElement('div'); b.id = 'gpOff'; b.setAttribute('role', 'status');   // a strip across the top of the hub
      b.style.cssText = 'padding:8px 14px;background:var(--gp-amber,#FFB323);color:#17150F;font:600 13px/1.35 "Kantumruy Pro",system-ui,sans-serif;text-align:center';
      document.body.insertBefore(b, document.body.firstChild); }
    b.textContent = msg;
  }
  function asOf_() { var d = new Date((cache && cache.at) || Date.now()); return d.toLocaleString(undefined, { weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }); }
  function offline_() { OFF = true; offBar_(cache ? 'No connection — the plans and charts as of ' + asOf_() : 'No connection — open Worship once with a connection to keep a copy on this phone.'); }
  function online_() { if (OFF) { OFF = false; offBar_(''); } }
  function savingOff_() { offBar_('You’re offline — this can’t be saved until you’re back online.'); setTimeout(function () { if (OFF) offline_(); }, 5000); }
  /* what the copy holds for the documents and lists asked for, in whubLoad's shape */
  function fromCache_(w) {
    if (!cache) return null;
    var out = { ok: true, rev: cache.rev || 0, me: cache.me, away: cache.away || {}, docs: {}, colls: {} };
    (w.docs || []).forEach(function (p) { out.docs[p] = Object.prototype.hasOwnProperty.call(cache.docs, p) ? cache.docs[p] : null; });
    (w.colls || []).forEach(function (n) { out.colls[n] = (cache.colls[n] || []).filter(function (id) { return cache.docs[n + '/' + id] != null; }).map(function (id) { return { id: id, data: cache.docs[n + '/' + id] }; }); });
    return out;
  }
  /* every chord chart onto the phone, once a visit, while there is a connection */
  var chartsGot = false;
  function chartsSoon_() {
    if (chartsGot) return; chartsGot = true;
    setTimeout(function () {
      api('whubLoad', [auth && auth.user, auth && auth.pin, { docs: [], colls: ['charts'] }, 0], 30000)
        .then(function (d) { if (d && d.ok) { take(d, false); keepSoon_(); } }, function () { chartsGot = false; });
    }, 2500);
  }
  var who = null, rev = 0, docs = {}, colls = {}, docL = {}, collL = {}, want = { docs: {}, colls: {} }, qT = null, pollT = null, away = {};
  /* approved time off from the app (whubLoad's `away`: staff id → [[from, to], …]) shown as days the person
     can't serve — marked leave:true, so the hub can refuse a request for one, and never saved back */
  function addDay_(iso, n) { var d = new Date(iso + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); }
  function withLeave_(path, d) {
    if (d == null || path.indexOf('people/') !== 0) return d;
    var ranges = away[path.slice(7)]; if (!ranges || !ranges.length) return d;
    d.unavail = d.unavail && typeof d.unavail === 'object' ? d.unavail : {};
    ranges.forEach(function (r) { for (var k = r[0], i = 0; k <= r[1] && i < 400; k = addDay_(k, 1), i++) d.unavail[k] = { r: 'Time off', n: 'Approved time off', leave: true }; });
    return d;
  }
  function noLeave_(path, d) {
    if (path.indexOf('people/') !== 0 || !d || !d.unavail) return d;
    Object.keys(d.unavail).forEach(function (k) { if (d.unavail[k] && d.unavail[k].leave) delete d.unavail[k]; });
    return d;
  }
  function snapDoc(path) { var d = docs[path]; return { id: path.split('/').pop(), exists: d != null, data: function () { return d == null ? undefined : withLeave_(path, JSON.parse(JSON.stringify(d))); } }; }
  function snapColl(name) {
    var ids = colls[name] || [];
    return { docs: ids.map(function (id) { var p = name + '/' + id; return { id: id, exists: true, data: function () { return withLeave_(p, JSON.parse(JSON.stringify(docs[p]))); } }; }), empty: !ids.length, size: ids.length };
  }
  function tellDoc(path) { (docL[path] || []).forEach(function (cb) { try { cb(snapDoc(path)); } catch (e) { console.error(e); } }); }
  function tellColl(name) { (collL[name] || []).forEach(function (cb) { try { cb(snapColl(name)); } catch (e) { console.error(e); } }); }
  function take(d, full) {
    if (!d || !d.ok) return;
    if (d.me) who = d.me;
    var awayMoved = d.away && JSON.stringify(d.away) !== JSON.stringify(away);
    if (d.away) away = d.away;
    var changedDocs = Object.keys(d.docs || {}), changedColls = Object.keys(d.colls || {});
    /* leave approved (or taken back) in the app since the last look: every profile is shown again with it */
    if (awayMoved) {
      Object.keys(docL).forEach(function (p) { if (p.indexOf('people/') === 0 && changedDocs.indexOf(p) === -1 && Object.prototype.hasOwnProperty.call(docs, p)) changedDocs.push(p); });
      if (collL.people && changedColls.indexOf('people') === -1 && colls.people) { changedColls.push('people'); d.colls = d.colls || {}; d.colls.people = colls.people.map(function (id) { return { id: id, data: docs['people/' + id] }; }); }
    }
    changedDocs.forEach(function (p) { docs[p] = d.docs[p]; });
    changedColls.forEach(function (n) {
      var list = d.colls[n] || [];
      (colls[n] || []).forEach(function (id) { if (!list.some(function (x) { return x.id === id; })) delete docs[n + '/' + id]; });
      colls[n] = list.map(function (x) { docs[n + '/' + x.id] = x.data; return x.id; });
    });
    if (typeof d.rev === 'number') rev = d.rev;
    changedDocs.forEach(tellDoc);
    changedColls.forEach(tellColl);
    if (!d.fromCache) keepSoon_();
    if (full) { Object.keys(want.docs).forEach(function (p) { if (changedDocs.indexOf(p) === -1) tellDoc(p); }); Object.keys(want.colls).forEach(function (n) { if (changedColls.indexOf(n) === -1) tellColl(n); }); }
  }
  /* everything asked for in the same moment goes in one call */
  var pend = { docs: {}, colls: {} }, pendCbs = [];
  function ask(kind, key) {
    pend[kind][key] = true;
    return new Promise(function (res) { pendCbs.push(res); clearTimeout(qT); qT = setTimeout(flush, 25); });
  }
  function flush() {
    var w = { docs: Object.keys(pend.docs), colls: Object.keys(pend.colls) }, cbs = pendCbs;
    pend = { docs: {}, colls: {} }; pendCbs = [];
    api('whubLoad', [auth && auth.user, auth && auth.pin, w, 0], 8000).then(function (d) { take(d, true); cbs.forEach(function (f) { f(d); }); if (d && d.ok) chartsSoon_(); },
      function (e) {
        var c = e && e.offline ? fromCache_(w) : null;   // no connection: the copy on the phone
        if (c) { offline_(); c.fromCache = true; take(c, true); } else if (e && e.offline) offline_();
        cbs.forEach(function (f) { f(c); });
      });
  }
  function poll() {
    clearTimeout(pollT);
    pollT = setTimeout(function () {
      if (document.hidden) return poll();
      var w = { docs: Object.keys(want.docs), colls: Object.keys(want.colls) };
      api('whubLoad', [auth && auth.user, auth && auth.pin, w, rev]).then(function (d) { take(d, false); chartsSoon_(); poll(); }, function (e) { if (e && e.offline) offline_(); poll(); });
    }, 30000);
  }
  document.addEventListener('visibilitychange', function () { if (!document.hidden) { clearTimeout(pollT); pollT = setTimeout(function () { poll(); }, 0); var w = { docs: Object.keys(want.docs), colls: Object.keys(want.colls) }; if (w.docs.length || w.colls.length) api('whubLoad', [auth && auth.user, auth && auth.pin, w, rev]).then(function (d) { take(d, false); }); } });

  function docRef(path) {
    return {
      id: path.split('/').pop(), path: path,
      get: function () {
        var chunk = /^filechunks\//.test(path);
        /* what this visit has, else what the phone kept (a chart fetched on an earlier visit) */
        if (!chunk && !Object.prototype.hasOwnProperty.call(docs, path) && cache && Object.prototype.hasOwnProperty.call(cache.docs, path)) docs[path] = cache.docs[path];
        var have = !chunk && Object.prototype.hasOwnProperty.call(docs, path);
        if (have && OFF) return Promise.resolve(snapDoc(path));
        return api('whubLoad', [auth && auth.user, auth && auth.pin, { docs: [path], colls: [] }, 0], have ? 5000 : 15000).then(function (d) {
          if (!d || !d.ok) throw new Error((d && d.err) || 'offline');
          var v = (d.docs || {})[path]; if (!chunk) { docs[path] = v; keepSoon_(); } else return { id: path.split('/').pop(), exists: v != null, data: function () { return v; } };
          return snapDoc(path);
        }, function (e) {
          if (e && e.offline) offline_();
          if (have) return snapDoc(path);   // a chart already on the phone opens without a connection
          throw e;
        });
      },
      set: function (data) {
        var copy = noLeave_(path, JSON.parse(JSON.stringify(data)));
        return api('whubSet', [auth && auth.user, auth && auth.pin, path, copy]).catch(function (e) { if (e && e.offline) { offline_(); savingOff_(); var x = new Error('You’re offline — this can’t be saved until you’re back online.'); x.code = ''; throw x; } throw e; }).then(function (d) {
          if (!d || !d.ok) {
            var e = new Error(d && d.err === 'on_leave' ? 'They are on approved time off then (' + (d.days || []).join(', ') + ').' : (d && d.err) || 'could_not_save');
            e.code = d && d.err === 'on_leave' ? '' : d && d.err; throw e; }
          if (!/^filechunks\//.test(path)) { docs[path] = copy; var n = path.split('/')[0], id = path.split('/')[1];
            if (colls[n] && colls[n].indexOf(id) === -1) colls[n].push(id); tellDoc(path); if (colls[n]) tellColl(n); }
          if (typeof d.rev === 'number') rev = Math.max(rev, d.rev);
          /* a worship leader's save keeps only their run sheet (whubLeaderSave_): show the plan book as it was kept */
          if (path === 'app/state' && who && !who.lead) api('whubLoad', [auth && auth.user, auth && auth.pin, { docs: ['app/state'], colls: [] }, 0]).then(function (x) { take(x, false); }, function () {});
        });
      },
      delete: function () {
        return api('whubDel', [auth && auth.user, auth && auth.pin, path]).catch(function (e) { if (e && e.offline) { offline_(); savingOff_(); throw new Error('You’re offline — this can’t be saved until you’re back online.'); } throw e; }).then(function (d) {
          if (!d || !d.ok) throw new Error((d && d.err) || 'could_not_save');
          delete docs[path]; var n = path.split('/')[0], id = path.split('/')[1];
          if (colls[n]) { colls[n] = colls[n].filter(function (x) { return x !== id; }); tellColl(n); }
          tellDoc(path);
        });
      },
      onSnapshot: function (cb) {
        (docL[path] = docL[path] || []).push(cb); want.docs[path] = true;
        ask('docs', path); poll();
        return function () { docL[path] = (docL[path] || []).filter(function (f) { return f !== cb; }); };
      }
    };
  }
  function collRef(name) {
    return {
      get: function () { return api('whubLoad', [auth && auth.user, auth && auth.pin, { docs: [], colls: [name] }, 0]).then(function (d) { take(d, false); return snapColl(name); }); },
      onSnapshot: function (cb) {
        (collL[name] = collL[name] || []).push(cb); want.colls[name] = true;
        ask('colls', name); poll();
        return function () { collL[name] = (collL[name] || []).filter(function (f) { return f !== cb; }); };
      },
      doc: function (id) { return docRef(name + '/' + id); }
    };
  }
  var DB = { doc: docRef, collection: collRef };
  /* who is looking: asked once, before the hub starts */
  /* with a copy on the phone, the hub starts from it after 4 s without an answer (or at once with no connection)
     and the server's answer, when it comes, replaces it */
  var net = api('whubLoad', [auth && auth.user, auth && auth.pin, { docs: [], colls: [] }, 0], 12000).then(function (d) { if (d && d.ok) { who = d.me; rev = d.rev || 0; away = d.away || {}; } return d; },
    function (e) { if (e && e.offline && cache) { offline_(); var c = fromCache_({ docs: [], colls: [] }); who = who || c.me; away = c.away || {}; return c; } if (e && e.offline) offline_(); return null; });
  var meP = !cache ? net : Promise.race([net, new Promise(function (res) { setTimeout(function () { res(null); }, 4000); })]).then(function (d) {
    if (d) return d;
    offline_(); who = who || cache.me; away = cache.away || {};
    return fromCache_({ docs: [], colls: [] });
  });
  meP.then(function (d) { if (d && d.ok && !who) { who = d.me; away = d.away || {}; } });
  var USER = {
    id: function () { return Promise.resolve(who ? who.id : null); },
    canEdit: function () { return Promise.resolve(!!(who && who.lead)); },
    isOwner: function () { return Promise.resolve(!!(who && who.owner)); },
    name: function () { return Promise.resolve(who ? who.name : ''); }
  };
  /* people from the base, added by hand by the ministry's leader (1 Jan 2027): the list to pick from, and putting one on or off ours */
  function mine_(fn, args) { return api(fn, [auth && auth.user, auth && auth.pin].concat(args || [])).then(function (d) { if (!d || !d.ok) throw new Error((d && d.err) || 'could_not_save'); return d; }); }
  window.GP_WS = { me: function () { return who; },
    staff: function () { return mine_('whubStaff'); },
    guest: function (id, on) {
      return mine_('whubGuest', [id, !!on]).then(function () {
        return mine_('whubLoad', [{ docs: Object.keys(want.docs), colls: Object.keys(want.colls) }, rev]);
      }).then(function (d) { take(d, false); });
    } };
  /* the hub's title ("YWAM SIEM REAP"): on its own page it goes back to My Home in the app; inside My Ministry, to Plans */
  window.gpLogo = function () { if (EMBED) { if (typeof go === 'function') go('plans'); } else location.href = 'teams.html'; };
  window.GP_CLAUDE = {
    use: function (k) {
      return meP.then(function (d) {
        if (!d || !d.ok) {
          var s = document.getElementById('status');
          if (s) s.textContent = d && d.err === 'not_authorized' ? 'Worship Hub is for the Worship team.' : 'Sign in to the YWAM GP app first, then open Worship again.';
          return null;
        }
        if (k === 'db') return DB;
        if (k === 'user') return USER;
        return null;   // 'downloads' and 'sample' are claude.ai's own; the hub has its own way without them
      });
    }
  };
})();
