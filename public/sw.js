/* The app's offline copy: lets teams.html — and portal.html, the YWAM GP Portal — open with no connection.

   Network first, always: a push to main goes live at once, and a phone running
   yesterday's page against today's server is a worse bug than a slow load. So
   every page and script is fetched from the network, and the copy kept here is
   only used when the network fails or takes more than NET_WAIT_MS — then the last
   copy that loaded is served, and the network answer, if it comes, refreshes the
   copy for next time. The data itself is not here: the page keeps its last
   getMyBoot (gp-boot-cache in localStorage) and shows that, marked as offline.

   Only same-origin GETs. The API is a POST and is never touched, cached or
   answered from here; nor are Google Fonts (the page has fallbacks).

   Bump SHELL when the list changes; old caches are dropped on activate. */
var SHELL = 'gp-shell-v124';   // v124: comments on tasks, sub-tasks, apps open like on an iPhone; v123: compare your tests with someone's (teams/103-compare.js); v121: the fasting look (teams/102-fastlook.js); v120: team chat, in beta (teams/101-chat.js); v118: Campus Collab (teams/100-collab.js); v117: Fix a name for a short-term team (teamfix.js); v115: YWAM GP's goals for the year (teams/99-yeargoals.js); v114: the couple check-up by season (teams/98-couple.js); v113: one team, two campuses (portal-share.js, beta), Teams on campus for both; v112: Our year for everyone; v110: the portal for both campuses and its simpler staff list; v109: SR Hospitality's four tabs, the app guide as a rock; v108: YDC for parents (teams/95-ydcfam.js, ydc.html); v107: Projects on every ministry's page (teams/97-minproj.js); v106: leadership's board and agenda (teams/96-leadkan.js); v105: the guide, Learn the YWAM GP app (teams/95-guide.js); v104: GP Tasks, the simple way, in beta (teams/94-gptodo.js); v103: the L10 meeting, in beta (teams/94-l10.js); v102: tasks inside projects taken out again (Andrew's GP Tasks is the one); v101: the intercession words board (pray.html); v100: tasks inside projects, in beta (teams/92-onelist.js); v99: smooth motion, in beta (teams/91-motion.js); v98: GP Tasks with four tabs (teams/90-gptabs.js); v96: projects & tasks scorecard (teams/89-workscore.js); v95: teach a Library book (teams/88-teach.js; library-teach.js is kept once opened); v94: around the department meeting (teams/87-deptlook.js); v93: Sports (teams/86-sports.js); v92: Dashboards for Outreach Teams, Culinary, Intercession and a community school (teams/82–85); v91: HR, Community Night and Church Partnerships (teams/78, 79, 80) and the Scorecard that counts itself (teams/81-scorecard.js); v90: Technical's Dashboard, every A/C and Tools (teams/77-tech.js); v89: GP Media's Dashboard, Posts and Gear (teams/76-media.js); v85: department meetings (teams/72-deptmeet.js); v84: projects and issues (teams/71-projects.js); v83: Admin → App problems (teams/70-problems.js); v82: rocks and tasks, joined (teams/69-rocktasks.js); v81: the scavenger hunt with a link (teams/68-huntevent.js, hunt.html); v80: the Admin office (teams/67-govreport.js); v79: merged v77 (teams/65-ops.js) and v78; v78: the Cafe's day, one step at a time (teams/66-cafeday.js); v76: the student app's Share, Learn and Team tabs (teams/64-stuapp.js); v75: the good news in four steps (gospel.html); v74: DTS outreach teams and their strengths (teams/63-dtscoach.js); v73: students added by an admin, their school's staff, their class (teams/62-students.js); v72: Admin → What people use (teams/61-featureuse.js); v71: My Home with four widgets, in beta (teams/60-homew.js); v70: beta, new parts for leaders and admins first (teams/59-beta.js); v69: our vision, one plan for all of YWAM GP (teams/58-vision.js); v68: accomplishments from finished tasks (teams/57-taskwins.js); v67: My Home's three horizons (teams/56-home.js); v66: my UofN degree (teams/55-uofn.js); v65: the life game (teams/54-lifegame.js); v64: YDC's finances (teams/53-ydcfin.js); v63: Hospitality's finances (teams/52-hospfin.js); v62: one address — on the old Netlify address the worker moves people to impact.gonpreah.org; v61: merged with v58, GPDTS → Finances → Advances (teams/16-dts.js, teams.css); v60: the Cafe's events and who will join (teams/50-cafeev.js); v59: the churches we go to (teams/51-churches.js); v57: Evangelism's week, the bridge to the ministries (teams/49-evhub.js); v56: call the coach, a voice call in the app (teams/48-call.js); v55: the invite QR (teams/47-invite.js, go.html); v52: local outreach, the campus's outreach calendar (teams/44-localout.js); v54: Community Night invites (teams/46-cninvite.js); v51: our socials with QR codes and Learn Khmer in a team's view (socials.js, vendor/qrcode.js); v50: a short-term team's own view of the app (teams/43-teamapp.js); v49: the sign-up's four parts, the access code, Getting set up and the tour (teams/42-tour.js); v48: Train's and the Cafe's numbers month by month (teams/41-mbook.js); v47: the Community Night and Friday staff development rotas (teams/40-rota.js); v46: jobs and the year's plan (teams/39-jobs.js, jobs.js); v45: SR Ministries' quarter book (teams/38-srmin.js); v44: the Bible's reading plans (bible-plans.js); v43: the verse of the day (teams/37-bible.js); v42: Outreach Teams' schedules and the ministries directory (teams/36-outreach.js); v41: Worship Hub on My Ministry (teams/35-worshiphub.js, worship.html, worship-shim.js — it opens offline); v40: My finances (teams/34-myfinance.js); v39: performance improvement plans (teams/33-pip.js); v38: Culinary's Kitchen Finance (teams/32-kitchen.js); v37: My Ministry opens on Today (teams/31-today.js); v36: the Advisory Board's invite, oversight and room (teams/30-boardroom.js); v35: the quarterly report, ministry by ministry (teams/29-report.js); v34: Rocks and the Scorecard (teams/28-rocks.js); v33: the leadership meeting (teams/27-meeting.js); v32: the Worship rota (teams/26-worship.js); v31: Intercession's Wednesdays and the fast (teams/25-intercession.js); v30: the school tool (teams/24-school.js); v29: the structure whiteboard (teams/23-structure.js); v28: the steps after sign-up (teams/22-setup.js); v27: Santa and the welcome to points (teams/20-game.js); v26: talk it through → tasks (teams/21-voice.js); v25: the week's board (teams/20-game.js); v24: Today, search and the app's own sheets (teams/19-ux.js); v23: the Library together (teams/18-library-plus.js); v22: Tests (teams/17-tests.js); v21: GP Tasks as an app of its own (tasks.html); v20: GPDTS on My Ministry (teams/16-dts.js); v19: Learn Khmer's grammar (khmer-grammar.js); v18: Learn Khmer (teams/15-khmer.js, khmer-vocab.js); v17: GP Tasks and the Calendar redone; v16: student preview + student portal; v15: the Calendar (teams/13-calendar.js); v14: GP Tasks (teams/12-tasks.js); v2: the portal is in the shell too; v3: the Library; v4: its Khmer; v5: the letterhead;
                              // v6: the Library's Khmer is kept the first time it's read, not downloaded on install;
                              // v7: the legal documents' Khmer (legal-km.js); v8: teams.html's code in teams/; v9: the dashboard joins it; v10: and goes (numbers are My Ministry's); v11: the finance tool (finance.js, teams/09-finance.js); v12: the app's own fonts (fonts/); v13: 360 reviews (teams/10-review360.js)
/* Filled in at deploy (scripts/stamp-assets.mjs, swStamp): each kept file's version, and the files sent in parts. With it a
   release costs a phone only what changed: install keeps the files it has in GP_FILES (a SHELL bump used to fetch all of
   PRECACHE again, 3.3 MB). Empty — in the repository, or if that step failed — install fetches everything, as before. */
var GP_VERS = {}, GP_SPLIT = {};
var NET_WAIT_MS = 4000;
/* A reload the page asked for to pick up a new version (pull to refresh adds
   ?fresh=) waits longer for the network — falling back to the old copy after 4s
   would just reload yesterday's page again. */
var FRESH_WAIT_MS = 15000;
var PRECACHE = [
  'teams.html', 'teams/teams.css', 'teams/01-core.js', 'teams/02-goals-okrs.js', 'teams/03-library-org.js', 'teams/04-ministry-strengths.js', 'teams/66-cafeday.js', 'teams/05-admin-hr.js', 'teams/06-numbers-contract.js', 'teams/07-health-leave.js', 'teams/08-team-profile.js', 'teams/09-finance.js', 'teams/10-review360.js', 'teams/12-tasks.js', 'teams/13-calendar.js', 'teams/15-khmer.js', 'teams/16-dts.js', 'teams/17-tests.js', 'teams/18-library-plus.js', 'teams/19-ux.js', 'teams/20-game.js', 'teams/21-voice.js', 'teams/22-setup.js', 'teams/23-structure.js', 'teams/24-school.js', 'teams/25-intercession.js', 'teams/26-worship.js', 'teams/27-meeting.js', 'teams/28-rocks.js', 'teams/11-bind-boot.js', 'teams/29-report.js', 'teams/30-boardroom.js', 'teams/31-today.js', 'teams/32-kitchen.js','teams/33-pip.js','teams/34-myfinance.js','teams/35-worshiphub.js','teams/36-outreach.js','teams/37-bible.js','bible-plans.js','teams/38-srmin.js','worship.html','worship-shim.js', 'teams/39-jobs.js', 'teams/40-rota.js','teams/41-mbook.js','teams/42-tour.js','teams/43-teamapp.js','teams/46-cninvite.js', 'teams/47-invite.js','teams/48-call.js','teams/51-churches.js','teams/50-cafeev.js','teams/49-evhub.js','teams/45-coach.js','teams/44-localout.js','teams/52-hospfin.js','teams/53-ydcfin.js','teams/54-lifegame.js', 'teams/55-uofn.js', 'teams/56-home.js', 'teams/57-taskwins.js', 'teams/58-vision.js', 'teams/59-beta.js', 'teams/60-homew.js', 'teams/61-featureuse.js', 'teams/62-students.js', 'teams/63-dtscoach.js', 'teams/64-stuapp.js', 'teams/65-ops.js', 'teams/67-govreport.js', 'teams/68-huntevent.js', 'teams/69-rocktasks.js', 'teams/70-problems.js', 'teams/71-projects.js', 'teams/72-deptmeet.js', 'teams/73-scorecheck.js', 'teams/74-somd.js', 'teams/75-learn.js', 'teams/76-media.js', 'teams/77-tech.js', 'teams/78-hrdash.js', 'teams/79-cnight.js', 'teams/80-churchp.js', 'teams/86-sports.js', 'teams/87-deptlook.js', 'teams/88-teach.js', 'teams/89-workscore.js', 'teams/90-gptabs.js', 'teams/91-motion.js', 'teams/84-prayhub.js', 'teams/93-praywords.js', 'teams/94-gptodo.js', 'teams/95-guide.js', 'teams/96-leadkan.js', 'teams/97-minproj.js', 'teams/98-couple.js', 'teams/99-yeargoals.js', 'teams/100-collab.js', 'teams/101-chat.js', 'teams/102-fastlook.js', 'teams/103-compare.js','teams/95-ydcfam.js', 'teams/94-l10.js', 'teams/83-cuhome.js', 'teams/82-teamhub.js', 'teams/81-scorecard.js', 'teams/85-schoolhome.js', 'gospel.html', 'jobs.js',
  'manifest.json', 'km.js', 'taxonomy.js', 'rollup.js', 'finance.js', 'logo.js', 'duty.js', 'socials.js', 'teamfix.js', 'vendor/qrcode.js',
  'jobfocus.js', 'personality.js', 'gpstrengths.js', 'kpiguide.js', 'sr-checkin-history.js',
  'icon-180.png', 'icon-512.png', 'icon-maskable-512.png', 'ywam-logo.png', 'library.js', 'khmer-vocab.js', 'khmer-grammar.js',
  /* the app's own fonts (v12) */
  'fonts/kantumruy-latin.woff2', 'fonts/kantumruy-latin-ext.woff2', 'fonts/kantumruy-khmer.woff2', 'fonts/koulen-latin.woff2', 'fonts/koulen-khmer.woff2',
  /* the YWAM GP Portal installs as its own app (portal-manifest.json) off the same worker */
  'portal.html', 'portal-share.js', 'portal-manifest.json', 'outreach-guide.js', 'letterhead.jpg', 'legal-km.js',
  /* GP Tasks installs as its own app too (tasks-manifest.json): the same code as teams.html */
  'tasks.html', 'tasks-manifest.json', 'tasks-180.png', 'tasks-512.png'
];

/* One address (Dec 2026). The app lives at impact.gonpreah.org; the site's own Netlify address served it a second time,
   and every phone that added it to the Home Screen from there kept a copy of all its files there too. netlify.toml now
   sends that address to the new one, except this file and the server calls — so a phone installed from the old address
   gets this worker, and on that address it keeps nothing and opens every page on the new address instead (gpMoveHtml_),
   bringing the phone's sign-in and anything not yet sent along (the page there takes it only when it came from here). */
var GP_OLD_HOST = 'transcendent-crostata-c9b7f4.netlify.app', GP_HOME = 'https://impact.gonpreah.org';
var GP_MOVING = self.location.hostname === GP_OLD_HOST;
var GP_MOVE_PAGES = { '/teams.html': 1, '/tasks.html': 1, '/portal.html': 1, '/help.html': 1, '/go.html': 1, '/ydctest.html': 1, '/ydc.html': 1, '/hunt.html': 1, '/pray.html': 1 };
function gpMoveTo_(url) {
  var path = GP_MOVE_PAGES[url.pathname] ? url.pathname : '/teams.html';   // '/', index.html and the rest open the app
  return GP_HOME + path + url.search;
}
function gpMoveHtml_(url) {
  var dest = JSON.stringify(gpMoveTo_(url)).replace(/</g, '\\u003c');
  return new Response('<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
    '<title>YWAM GP</title></head><body style="margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;' +
    'background:#17150F;color:#FAF6F0;font:16px/1.5 system-ui,sans-serif;text-align:center;padding:24px;box-sizing:border-box">' +
    '<div id="m">Opening YWAM GP at its new address&hellip;<br><small>impact.gonpreah.org</small></div><script>(function(){' +
    /* carried ONCE (gp-moved): after that the new address is the truth, so logging out there stays logged out. The
       smallest keys first (the sign-in is one of them), 60 KB in all, so the address never gets too long for a phone. */
    'var dest=' + dest + ',carry={},n=0,first=false;' +
    'try{first=!localStorage.getItem(\'gp-moved\');if(first){var ks=[];for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i);' +
    'if(!/^gp-/.test(k)||/boot-cache|-test$|^gp-ggl-redirect$|^gp-moved$|^gp-keep$/.test(k))continue;var v=localStorage.getItem(k);' +
    'if(v==null||v.length>20000)continue;ks.push([k,v]);}ks.sort(function(a,b){return a[1].length-b[1].length;});' +
    'for(var j=0;j<ks.length;j++){if(n+ks[j][1].length>60000)break;carry[ks[j][0]]=ks[j][1];n+=ks[j][1].length;}' +
    'if(navigator.onLine!==false)localStorage.setItem(\'gp-moved\',String(Date.now()));}}catch(e){}' +
    'var h=\'\';try{if(Object.keys(carry).length)h=\'#gpmove=\'+encodeURIComponent(JSON.stringify(carry));}catch(e){}' +
    'function go(){location.replace(dest+h);}' +
    /* offline: try anyway (the new address may already open offline on this phone); the words are there if it can't */
    'if(navigator.onLine===false){document.getElementById(\'m\').innerHTML=\'YWAM GP has moved to impact.gonpreah.org.<br>Connect to the internet to open it.\';' +
    'window.addEventListener(\'online\',go);}go();})();<\/script></body></html>',
    { headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' } });
}

function face_(req) {
  return caches.open('gp-faces').then(function (c) {
    return c.match(req).then(function (hit) {
      if (hit) return hit;
      return fetch(req).then(function (res) {
        if (res && res.ok) {
          c.put(req, res.clone()).then(function () { return c.keys(); }).then(function (ks) {
            if (ks.length > 500) ks.slice(0, 150).forEach(function (k) { c.delete(k); });   // old pictures go, the oldest first
          }).catch(function () {});
        }
        return res;
      });
    });
  });
}

self.addEventListener('install', function (e) {
  if (GP_MOVING) { e.waitUntil(self.skipWaiting()); return; }   // nothing to keep on the old address
  e.waitUntil(caches.open(SHELL).then(function (c) {
    // one missing file must not stop the rest from being kept
    return caches.open(GP_FILES).then(function (files) {
      var known = Object.keys(GP_VERS).map(function (u) {   // by version: kept already, or fetched once
        var req = new Request(u + '?v=' + GP_VERS[u], { cache: 'no-cache' });   // the name is the contents: a copy the page just fetched will do
        return files.match(req).then(function (hit) { return hit ? null : files.add(req); }).catch(function () {});
      });
      return Promise.all(known.concat(PRECACHE.filter(function (u) { return !GP_VERS[u] && !GP_SPLIT[u]; }).map(function (u) {
        return c.add(new Request(u, { cache: 'reload' })).catch(function () {}); })));
    });
  }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return GP_MOVING || (k.indexOf('gp-shell-') === 0 && k !== SHELL); })
      .map(function (k) { return caches.delete(k); }));
  }).then(oldFiles_).catch(function () {}).then(function () { return self.clients.claim(); }));
});

/* versions of the kept files no page asks for any more: a file's older ones, and parts that are gone */
function oldFiles_() {
  if (GP_MOVING || !Object.keys(GP_VERS).length) return;
  return caches.open(GP_FILES).then(function (c) { return c.keys().then(function (ks) {
    var base = new URL(self.registration.scope).pathname;
    return Promise.all(ks.map(function (k) {
      var u = new URL(k.url), f = u.pathname.slice(base.length), part = /(^|\/)(km-p|css)-[0-9a-f]{12}\.(js|css)$/.test(f);
      return (GP_VERS[f] ? u.searchParams.get('v') !== GP_VERS[f] : (GP_SPLIT[f] || part)) ? c.delete(k) : null;
    }));
  }); });
}

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (GP_MOVING) { if (req.mode === 'navigate' && req.destination === 'document') e.respondWith(gpMoveHtml_(url)); return; }
  /* a face in a list is a link named by the picture itself (api?p=<id>&h=<hash>): kept the first time, then never asked
     for again, so faces show offline too */
  if (url.pathname === '/.netlify/functions/api' && url.searchParams.get('p') && /^[0-9a-f]{16}$/.test(url.searchParams.get('h') || '')) { e.respondWith(face_(req)); return; }
  if (url.pathname.indexOf('/.netlify/') === 0) return;
  if (url.pathname === '/connect.html' || url.pathname === '/mcp') return;   // letting Claude in (the connector): always the network, and its address is never kept
  if (/^[0-9a-f]{12}$/.test(url.searchParams.get('v') || '') && /\.(js|css|woff2)$/.test(url.pathname)) { e.respondWith(versioned_(req, url)); return; }
  e.respondWith(networkFirst_(req, e));
});

/* A file named with its version (Nov 2026). At deploy, scripts/stamp-assets.mjs rewrites
   teams.html so each script, the stylesheet and the fonts are asked for as
   `file?v=<hash of its contents>` — a name that can never mean other contents. So the
   first time a version is asked for it is fetched and kept, and from then on it is served
   from here at once, with no network on the way in: an open waits on the network for the
   page alone (still network first, above), not for twenty-odd files that hadn't changed.
   A change to a file is a new hash in the new page, so the new page asks for it. Kept in
   their own cache, GP_FILES, which a SHELL bump leaves alone (unchanged files aren't
   downloaded again); keeping a new version of a file drops its older ones. With no
   network and no copy of this version, any copy of the file will do. */
var GP_FILES = 'gp-files';
function versioned_(req, url) {
  return caches.open(GP_FILES).then(function (c) {
    return c.match(req).then(function (hit) {
      if (hit) return hit;
      return fetch(req).then(function (res) {
        if (res && res.ok && res.type === 'basic') {
          var copy = res.clone();
          c.put(req, copy).then(function () { return c.keys(); }).then(function (keys) {
            keys.forEach(function (k) { var u = new URL(k.url); if (u.pathname === url.pathname && u.search !== url.search) c.delete(k); });
          }).catch(function () {});
        }
        return res;
      }, function () {
        return caches.match(req, { ignoreSearch: true }).then(function (old) { return old || Response.error(); });
      });
    });
  });
}

function networkFirst_(req, e) {
  /* ignoreSearch: teams.html?reg=1 and teams.html are the same page offline */
  var cached = function () { return caches.match(req, { ignoreSearch: true }); };
  var net = fetch(req).then(function (res) {
    if (res && res.ok && res.type === 'basic') {
      var copy = res.clone();
      e.waitUntil(caches.open(SHELL).then(function (c) { return c.put(stripSearch_(req), copy); }));
    }
    return res;
  });
  var isPage = req.mode === 'navigate';
  return new Promise(function (resolve) {
    var done = false;
    var fallback = function () {
      if (done) return;
      cached().then(function (hit) {
        if (!hit || done) return;
        done = true;
        /* the page will want to know it is running the kept copy: its next pull
           that reaches the server reloads it (gpVerInit_ in teams.html) */
        if (isPage) e.waitUntil(noteServedFromCache_());
        resolve(hit);
      });
    };
    var timer = setTimeout(fallback, (isPage && /[?&]fresh=/.test(req.url)) ? FRESH_WAIT_MS : NET_WAIT_MS);
    net.then(function (res) {
      clearTimeout(timer);
      if (done) return;
      if (res && res.ok) { done = true; if (isPage) e.waitUntil(caches.open('gp-meta').then(function (c) { return c.delete('served-from-cache'); })); resolve(res); return; }
      // a 404 or 500 from the network: the kept copy if there is one, else the error as it was
      cached().then(function (hit) { if (!done) { done = true; resolve(hit || res); } });
    }, function () {
      clearTimeout(timer);
      cached().then(function (hit) {
        if (done) return;
        done = true;
        if (hit && isPage) e.waitUntil(noteServedFromCache_());
        resolve(hit || new Response('Offline — this page has not been opened on this phone before.',
          { status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' } }));
      });
    });
  });
}

function stripSearch_(req) {
  var u = new URL(req.url); u.search = '';
  return new Request(u.toString());
}

function noteServedFromCache_() {
  return caches.open('gp-meta').then(function (c) { return c.put('served-from-cache', new Response(String(Date.now()))); }).catch(function () {});
}

/* Reminders (web push): the server sends { title, body, tag, url }, encrypted to this
   phone; one notification, replacing the last one with the same tag. Tapping it opens
   the app, or brings an open copy to the front. */
self.addEventListener('push', function (e) {
  var d = {};
  try { d = e.data ? e.data.json() : {}; } catch (err) { d = { body: e.data ? e.data.text() : '' }; }
  /* Several of one kind (three tasks in a row) become one notification with the newest lines, and only the first buzzes
     (1 Jan 2027, Uriah: "less annoying"). The daily reminder replaces yesterday's and does buzz. */
  var tag = d.tag || 'gp-reminder', daily = tag === 'gp-reminder', reg = self.registration;
  var was = daily || !reg.getNotifications ? Promise.resolve([]) : reg.getNotifications({ tag: tag }).catch(function () { return []; });
  e.waitUntil(was.then(function (l) {
    var lines = ((l && l[0] && l[0].body) || '').split('\n').filter(function (x) { return x && x !== d.body; });
    return reg.showNotification(d.title || 'My YWAM GP', {
      body: [d.body || ''].concat(lines).slice(0, 4).join('\n'), tag: tag, renotify: daily,
      icon: 'icon-512.png', badge: 'icon-180.png', data: { url: d.url || 'teams.html' }
    });
  }));
});
self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  var url = new URL((e.notification.data && e.notification.data.url) || 'teams.html', self.registration.scope).href;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (list) {
    for (var i = 0; i < list.length; i++) { if (list[i].url.indexOf(self.registration.scope) === 0 && 'focus' in list[i]) return list[i].focus(); }
    return self.clients.openWindow(url);
  }));
});
