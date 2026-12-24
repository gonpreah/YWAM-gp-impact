/*  Shared KPI taxonomy — campuses, departments, ministries, metric lists,
    and how each metric aggregates (sum / latest / avg).

    Loaded by BOTH index.html (leadership dashboard) and teams.html (staff
    home), so a staff member sees exactly the metrics their ministry is
    measured on. Keep it dependency-free plain script — no modules, no build
    step; it just defines globals the two pages already expect.

    The metric name strings are the join keys for stored entries. Renaming one
    here orphans every number logged under the old name, so treat them as data,
    not copy.  */
var CAMPUSES = [
  { id:'poipet', name:'YWAM Poipet', short:'Poipet' },
  { id:'siemreap', name:'YWAM Siem Reap', short:'Siem Reap' }
];

var BL_DEPT = 'Campus Leadership';
var SENSITIVE = ['Base Finances ($)','Base Cash Reserve ($)'];
var PLATFORMS = ['Instagram','Facebook','YouTube','TikTok'];

/* Per-(campus,dept,ministry) diff from the baseline lists below — a metric a
   ministry has turned off, or one it added of its own. Comes from the server
   (getData's metricOverrides) and is set once at boot; getDepartments()
   below merges it in on every call, so nothing that reads getDepartments()
   — the dashboard, My Ministry, the OKR metric picker — has to know
   overrides exist. Empty until setMetricOverrides() runs, so a page that
   never calls it (a test, an old cached script) just sees the baseline. */
var _metricOverrides = {};
function setMetricOverrides(list){
  _metricOverrides = {};
  (list||[]).forEach(function(o){
    _metricOverrides[o.campus+'|'+o.dept+'|'+o.ministry] = { hidden:o.hidden||[], custom:o.custom||[], cadence:o.cadence||{} };
  });
}
/* How often a metric is entered — 'week' (the default, unset), 'month', or
   'quarter'. Admin-set per (campus,dept,ministry,metric) from the metric
   editor; only meaningful for a sum-mode count (kpiCardHtml is what actually
   reads it to decide which card a metric's input lands in). */
function cadenceOf(campus, dept, ministry, metric){
  var ov = _metricOverrides[campus+'|'+dept+'|'+ministry];
  return (ov && ov.cadence && ov.cadence[metric]) || 'week';
}

function mediaMetrics(){
  var out = [];
  PLATFORMS.forEach(function(p){
    out.push(p+' Pages', p+' Followers', p+' Views', p+' Pieces Published',
      p+' Comments Replied', p+' Messages Replied', p+' Student Leads');
  });
  out.push('Facebook Interactions', 'Facebook Followers Gained', 'Instagram Likes and Comments', 'Stories Told for Ministries', 'Days Filmed');   // counted by GP Media's own page (api.js medScore_)
  out.push('Salvations');
  return out;
}

var CS_SCHOOL_METRICS = ['Schools','Ministry Staff','Students Enrolled',
  'Students Supported Financially','Students Given Food & Housing','Students in Discipleship',
  'Salvations','Baptisms'];

var NEXT_SCHOOL = [
  'Intl Students Contacted (Next School)','Local Students Contacted (Next School)',
  'Intl Students Applied (Next School)','Local Students Applied (Next School)',
  'Intl Students Enrolled (Next School)','Local Students Enrolled (Next School)',
  'Teachers Confirmed (Next School)','Staff Confirmed (Next School)'];
var DTS_METRICS = ['Students Enrolled','Students Graduated',
  'Teacher Feedback Score (1-10)','Students Struggling','Potential Staff',
  'Outreach Locations Reached','People Heard the Gospel','Healings',
  'Salvations','Baptisms'].concat(NEXT_SCHOOL);

/* Siem Reap's GPDTS keeps its own list (Andrew, Nov 2026): most of it counts itself
   from the school's pipeline — the portal's DTS applications and the contacts the team
   works there (see "GPDTS" in api.js, DTS_AUTO), and the fruit (gospel, healings, salvations,
   baptisms) from its Lectures and Outreach tabs. None of it is typed; GPDTS has no Numbers tab. */
/* Which DTS on each campus has the GPDTS tool (api.js DTS_TOOL — keep the two the same): Siem Reap's GPDTS, and Poipet's DTS
   (Dec 2026, Uriah: "set up the GPDTS's outreach here in Poipet"). */
var DTS_TOOL_MIN = { siemreap: 'GPDTS', poipet: 'DTS' };
function dtsToolMin(campus) { return Object.prototype.hasOwnProperty.call(DTS_TOOL_MIN, campus) ? DTS_TOOL_MIN[campus] : ''; }
var GPDTS_METRICS = ['Students Applied','Students Accepted','Students Enrolled','Students Graduated',
  'Potential Staff','People Heard the Gospel','Healings','Salvations','Baptisms',
  'Local Students Contacted','Intl Students Contacted'];
var DTS_AUTO_METRICS = ['Students Applied','Students Accepted','Students Enrolled','Students Graduated',
  'Potential Staff','Local Students Contacted','Intl Students Contacted',
  'People Heard the Gospel','Healings','Salvations','Baptisms'];
/* Intercession (both campuses, Nov 2026): its Wednesdays and fast gatherings count these four
   (api.js "Intercession", ICP_METRICS — keep the two lists the same); Director Weekly Score is typed. */
var ICP_AUTO_METRICS = ['Prayer Meetings Held','Prayer Hours Covered','Ministries Covered in Prayer','Answered-Prayer Testimonies'];
/* The school tool (YDC, Nov 2026): a ministry that runs a school takes its roll, tests, payments and
   students in the app (teams/24-school.js), and these metrics count themselves from it. One line a
   ministry — the community schools later. Mirrors SCHOOL_TOOL in api.js (tests/test-school.mjs
   compares the two): change one, change both. */
var SCHOOL_TOOL = {
  'Youth Education|YDC': { metrics: { days: 'Days with Classes', enrolled: 'Youth Enrolled', tests: 'Tests Held', pass: 'Passing Rate (%)',
    parties: 'Parties Thrown', comps: 'Competitions Held', salv: 'Salvations', bapt: 'Baptisms', disc: 'Students in Discipleship', church: 'Students Brought to Local Church',
    att: 'Attendance Rate (%)', fresh: 'New Students' } },
  'Community Service|Ponlork School': { optIn: true, campuses: ['siemreap'], metrics: { enrolled: 'Students Enrolled', disc: 'Students in Discipleship', salv: 'Salvations', bapt: 'Baptisms' } },
  'Community Service|LTN': { optIn: true, campuses: ['siemreap'], metrics: { enrolled: 'Students Enrolled', disc: 'Students in Discipleship', salv: 'Salvations', bapt: 'Baptisms' } },
  'Community Service|Sry Noi': { optIn: true, campuses: ['siemreap'], metrics: { enrolled: 'Students Enrolled', disc: 'Students in Discipleship', salv: 'Salvations', bapt: 'Baptisms' } },
  'Community Service|GP Education': { optIn: true, campuses: ['poipet'], metrics: { enrolled: 'Students Enrolled', disc: 'Students in Discipleship', salv: 'Salvations', bapt: 'Baptisms' } }
};
/* The community schools (Nov 2026): optIn — the tool counts nothing until the school's leader switches it on — and only on the campus that has them. */
function schoolToolFor(dept, ministry) { var k = dept + '|' + ministry; return Object.prototype.hasOwnProperty.call(SCHOOL_TOOL, k) ? SCHOOL_TOOL[k] : null; }
/* Worship's rota counts these (Nov 2026; "Worship" in api.js, WORSHIP_AUTO — keep the two lists the same):
   services held, attendance, practice hours, musicians in training, and our own songs written, recorded and
   uploaded. Salvations stays typed on the Numbers tab. Both campuses. */
var WORSHIP_AUTO_METRICS = ['Worship Nights Hosted','Attendance at Gatherings','Musicians in Training','Hours Spent Practicing',
  'Songs Written','Songs Recorded','Songs Uploaded to Social Media'];
/* …and these come from Worship Hub's plan book, which took the rota's place (api.js WHUB_AUTO, 'tool:whub'); the rest have no tool any more */
var WHUB_AUTO_METRICS = ['Worship Nights Hosted','People Serving in Worship'];
/* GP Media's own page counts these (api.js MED_AUTO, 'tool:media') */
var MED_AUTO_METRICS = ['Facebook Views','Facebook Interactions','Facebook Followers Gained','Facebook Pieces Published','Facebook Pages','Facebook Followers',
  'Instagram Likes and Comments','Instagram Pieces Published','Instagram Pages','Stories Told for Ministries','Days Filmed'];
/* Faith numbers — salvations, baptisms, healings, the gospel heard and the rest. ONE list for the whole app: the quarterly
   report's "leave out faith numbers" tick (29-report.js) and My Ministry's Today screen (31-today.js), where they are
   counted in a plain row and are never part of the game — no tile, no ring, no celebration, no badge. */
var GP_FAITH_RE = /salvation|baptis|gospel|healing|discipl|church|prayer|testimon|worship|bible|evangel|congregation/i;
/* ---------- The core numbers (Nov 2026, Uriah: "phased rollouts of the My Ministry page … simple core metrics that we need
   to report to government and stuff … as simple as possible, as easy, fun, chill as possible") ----------
   Phase one: a ministry's page asks for these few and nothing else — who we served, what we ran, who we trained, plus
   Salvations where the ministry counts them. Every other metric is still in the taxonomy, still saved, still on the
   dashboards and in "Edit what we track"; it is only not ASKED for until its leader taps "Show all our numbers".
   Not here on purpose: the Cafe, Campus Leadership, the Finances office (their own tools) and ministries whose numbers
   count themselves (GPDTS, YDC, Worship, Intercession, Outreach Teams). To end phase one for a ministry, delete its line. */
var SCHOOL_CORE = ['Students Enrolled', 'Students Graduated', 'Outreach Locations Reached', 'Salvations'];
var COMMUNITY_SCHOOL_CORE = ['Students Enrolled', 'Students Supported Financially', 'Students Given Food & Housing', 'Salvations'];
var CORE_METRICS = {
  'Community Service|GP Education': COMMUNITY_SCHOOL_CORE, 'Community Service|Ponlork School': COMMUNITY_SCHOOL_CORE,
  'Community Service|LTN': COMMUNITY_SCHOOL_CORE, 'Community Service|Sry Noi': COMMUNITY_SCHOOL_CORE,
  'Youth Education|Sports': ['Sessions / Leagues Run', 'Youth Participating', 'Current Coaches', 'Salvations'],
  'Youth Education|GP Media': ['Facebook Followers', 'Facebook Views', 'Facebook Interactions', 'Facebook Followers Gained', 'Facebook Pieces Published', 'Instagram Followers',
    'Instagram Likes and Comments', 'Instagram Pieces Published', 'Stories Told for Ministries', 'Days Filmed', 'TikTok Followers', 'YouTube Followers', 'Salvations'],
  'Leadership Development|DTS': SCHOOL_CORE, 'Leadership Development|DBS': SCHOOL_CORE,
  'Leadership Development|BCS': SCHOOL_CORE, 'Leadership Development|SOMD': SCHOOL_CORE,
  'Leadership Development|SMS': ['Students Enrolled', 'Students Graduated', 'Content Pieces Posted', 'Salvations'],
  'Leadership Development|Evangelism': ['Evangelistic Events Held', 'People Reached with Gospel', 'Salvations'],
  'Leadership Development|Church Partnerships': ['Partner Churches Supported', 'Combined Congregation Attendance', 'Salvations'],
  'Skills Training|Hospitality': ['Guests Welcomed', 'Trainees in Track', 'Training Hours Delivered'],
  'Skills Training|Technical': ['Projects Completed', 'Repairs Completed', 'Repairs Waiting', 'Average Days to Fix', 'A/Cs Cleaned', 'A/Cs on Schedule (%)', 'Maintenance Checks Done', 'Trainees in Track', 'Training Hours Delivered'],
  'Skills Training|Culinary': ['People Cooked For', 'Trainees in Track', 'Training Hours Delivered'],
  'Leadership Development|Community Night': ['Community Nights Held', 'People Attended', 'Salvations']
};
/* Siem Reap's outreach push (Dec 2026, Uriah): Community Night and Evangelism are in Community Service there, Leadership
   Development in Poipet. MINISTRY_MOVES_AT in api.js reads their old Siem Reap rows under the new department. */
var MINISTRY_MOVED_AT = { siemreap: { 'Community Night': 'Community Service', 'Evangelism': 'Community Service' } };
CORE_METRICS['Community Service|Evangelism'] = CORE_METRICS['Leadership Development|Evangelism'];
CORE_METRICS['Community Service|Community Night'] = CORE_METRICS['Leadership Development|Community Night'];
/* the department a ministry is in on a campus — for the few places that name Community Night or Evangelism */
function deptOfMinistry(campusId, ministry, dflt){ var at = MINISTRY_MOVED_AT[campusId]; return (at && at[ministry]) || dflt; }
/* A ministry's name as people read it, where it differs from the name the data is kept under (Nov 2026, Andrew: "change
   Worship to GP Music"). The key stays 'Worship' — its numbers, people, rota, rocks and tasks are all kept under it —
   and t() shows the new name everywhere a ministry is named. */
var MIN_DISPLAY = { 'Worship': 'GP Music' };
function coreMetricsFor(dept, ministry) { var l = CORE_METRICS[dept + '|' + ministry]; return l ? l.slice() : null; }

var SOCIAL_AUTO = {};   // campus → GP Media's followers that come in by themselves (the boot's socialAuto)
/* The other schools count their students from the portal (Dec 2026; "Every other school counts its students" in api.js,
   PIPE_SCHOOLS / PIPE_ALL — keep the two the same): enrolled, graduated, and the next school's applied and contacted. */
var PIPE_ALL_METRICS = ['Students Enrolled', 'Students Graduated', 'Local Students Applied (Next School)', 'Intl Students Applied (Next School)',
  'Local Students Contacted (Next School)', 'Intl Students Contacted (Next School)'];
var PIPE_SCHOOL_MINS = { poipet: { DBS: PIPE_ALL_METRICS },
  siemreap: { DBS: PIPE_ALL_METRICS, BCS: PIPE_ALL_METRICS, SMS: ['Students Enrolled', 'Students Graduated'] } };
/* Evangelism and Community Night count these from their tools (Dec 2026; api.js "Community Service counts itself", CS_AUTO —
   keep the two the same). */
var CS_AUTO_METRICS = { Evangelism: ['Local Outreaches Held', 'People Reached in Local Outreach', 'Salvations in Local Outreach', 'Invite QR Scans', 'People Reached with Gospel'],
  'Community Night': ['People Invited', 'Invited Who Came', 'Community Nights Held', 'People Attended', 'First-Time Guests', 'Salvations'] };
/* Skills Training counts these itself (api.js ST_AUTO — keep the two the same): Kitchen Finance's meals, SR Hospitality's
   beds, guests, nights and how full it is, Technical's projects, repairs and maintenance checks, HR's contracts and
   candidates, the Admin office's tasks and documents. */
var ST_AUTO_METRICS = { Finances: ['Days Since Reconciled', 'Advances Still Open'], Culinary: ['People Cooked For', 'Breakfasts Served', 'Lunches Served', 'Dinners Served', 'New Meals Tried', 'Food Cost per Meal ($)'],
  Hospitality: ['Beds Made', 'Guests Welcomed', 'Guest Nights', 'Occupancy Rate (%)'],
  Technical: ['A/Cs Cleaned', 'A/Cs on Schedule (%)', 'Projects Completed', 'Repairs Completed', 'Projects in Process', 'Repairs Waiting', 'Average Days to Fix', 'Maintenance Checks Done'],
  HR: ['Contracts Signed', 'Candidates Followed Up', 'Interviews Held', 'New Staff Welcomed'],
  Admin: ['Visas Processed', 'Requests Handled', 'Documents Processed'] };
/* The ones added in Dec 2026 (schools, Community Service, Skills Training) are in beta (teams/59-beta.js 'autonums'): until it is
   opened to everyone, only beta testers lose those boxes; everyone else still sees them, and a typed number always wins. */
/* What a tool of the app can fill in for a ministry, whoever is looking (Admin → Scorecard check, teams/73-scorecheck.js):
   autoMetricsFor's lists without the beta switch, and the ministries whose own tools write their numbers without being on it —
   Outreach Teams (each team's weekly numbers) and the Cafe (its day, its Friday cups and income). */
var CAFE_TOOL_METRICS = ['Days Open', 'Cups Sold', 'Customers Served', 'Gospel Conversations', 'Salvations', 'Events Hosted', 'Weekly Income ($)', 'Weekly Profit ($)', 'Weekly Expenses ($)'];
/* SOMD counts who is in their first 90 days and who finished (api.js SOMD_AUTO, teams/74-somd.js) — keep the two the same */
var SOMD_AUTO_METRICS = ['Students Enrolled', 'Students Graduated'];
/* what God did at the other schools, from their lectures and outreach on GPDTS's page (api.js sttSync_, 'tool:stt') */
var STT_AUTO_METRICS = { SMS: ['Salvations'] };
['DBS', 'BCS', 'SOMD'].forEach(function (m) { STT_AUTO_METRICS[m] = ['People Heard the Gospel', 'Healings', 'Salvations', 'Baptisms', 'Outreach Locations Reached', 'Teachers Confirmed (Next School)'].concat(m === 'SOMD' ? [] : ['Potential Staff']); });
/* Church Partnerships counts its churches and visits (api.js CPT_AUTO, teams/80-churchp.js) — keep the two the same */
var CPT_AUTO_METRICS = ['Partner Churches Supported', 'Churches Being Led', 'Combined Congregation Attendance', 'Salvations', 'Baptisms'];
/* Sports counts its practices, games, players and coaches (api.js SPR_AUTO, teams/86-sports.js) — keep the two the same */
var SPR_AUTO_METRICS = ['Sessions / Leagues Run', 'Games Played', 'Games Won', 'Youth Participating', 'Current Coaches', 'Coaches in Training', 'Salvations', 'Players Being Discipled'];
function toolMetricsFor(campus, dept, ministry) {
  if (dept === 'Youth Education' && ministry === 'Worship') return WHUB_AUTO_METRICS.slice();
  if (dept === 'Youth Education' && ministry === 'GP Media') return MED_AUTO_METRICS.concat((SOCIAL_AUTO[campus] || []).filter(function (m) { return MED_AUTO_METRICS.indexOf(m) < 0; }));
  if (dept === 'Leadership Development' && STT_AUTO_METRICS[ministry]) { var pp = ministry === 'SOMD' ? SOMD_AUTO_METRICS : (PIPE_SCHOOL_MINS[campus] || {})[ministry] || []; return pp.concat(STT_AUTO_METRICS[ministry]); }
  if (dept === 'Skills Training' && ST_AUTO_METRICS[ministry]) return ST_AUTO_METRICS[ministry].slice();
  if (CS_AUTO_METRICS[ministry]) return CS_AUTO_METRICS[ministry].slice();
  if (dept === 'Community Service' && ministry === 'Cafe') return CAFE_TOOL_METRICS.slice();
  if (dept === 'Community Service' && ministry === 'Outreach Teams') return (getBaselineDepartments(campus)[dept] || {})[ministry] || [];
  var pm = dept === 'Leadership Development' && PIPE_SCHOOL_MINS[campus] && PIPE_SCHOOL_MINS[campus][ministry];
  if (pm) return pm.slice();
  var sc = schoolToolFor(dept, ministry);
  if (sc && sc.optIn && campus === 'siemreap') return [];   // the SR Ministries keep a quarterly book instead (teams/38-srmin.js)
  return sc ? Object.keys(sc.metrics).map(function (k) { return sc.metrics[k]; }) : autoMetricsFor(campus, dept, ministry);
}
function autoNumsOn_() { return typeof featureOn_ !== 'function' || featureOn_('autonums'); }
function autoMetricsFor(campus, dept, ministry) {
  if (dept === 'Leadership Development' && ministry === 'Church Partnerships') return CPT_AUTO_METRICS.slice();
  if (dept === 'Youth Education' && ministry === 'Sports') return typeof SPR_OLD !== 'undefined' && SPR_OLD ? [] : SPR_AUTO_METRICS.slice();
  if (dept === 'Skills Training' && ST_AUTO_METRICS[ministry]) return autoNumsOn_() ? ST_AUTO_METRICS[ministry].slice() : [];
  if (CS_AUTO_METRICS[ministry] && (dept === 'Community Service' || dept === 'Leadership Development')) return autoNumsOn_() ? CS_AUTO_METRICS[ministry].slice() : [];
  if (dept === 'Youth Education' && ministry === 'GP Media') return (SOCIAL_AUTO[campus] || []).slice();   // the followers its socials brought in (set from the boot; teams/31-today.js "Our socials")
  if (dept === 'Youth Education' && ministry === 'Worship') return WORSHIP_AUTO_METRICS.slice();
  if (dept === 'Youth Education' && ministry === 'Intercession') return ICP_AUTO_METRICS.slice();
  var sc = schoolToolFor(dept, ministry);
  if (sc && !sc.optIn) return Object.keys(sc.metrics).map(function (k) { return sc.metrics[k]; });   // a community school (optIn) keeps every metric on its Scorecard: typed until its leader switches the tool's count on
  if (dept === 'Leadership Development' && ministry === 'SOMD') return autoNumsOn_() ? SOMD_AUTO_METRICS.slice() : [];
  if (dept === 'Leadership Development' && ministry && ministry === dtsToolMin(campus)) return DTS_AUTO_METRICS.slice();
  var pm = dept === 'Leadership Development' && PIPE_SCHOOL_MINS[campus] && PIPE_SCHOOL_MINS[campus][ministry];
  return pm && autoNumsOn_() ? pm.slice() : [];
}

var BL_COMMON = ['One-on-Ones Held','Partner Connections','Spoke at Churches','Spoke at YWAM Bases',
  'Hours Sharing the Gospel','Department Meetings Held','Teachings Prepped','Meetings Led'];
var BL_DEPT_EXTRA = ['Total Staff','Staff Debt ($)','Funds Raised ($)'];
/* BL_COMMON figures are a leader's own week, not something that piles up
   day by day — so unlike an ordinary count metric, there's no daily "Today"
   box for these: they're entered once, for the week, the same shape as the
   health check-in. metricsFor()/kpiCardHtml() key off this list to route
   them into the weekly section instead of the daily one. */
var WEEKLY_ONLY_METRICS = BL_COMMON.slice();

/* The starting list, before any ministry's own overrides — what a fresh
   metric editor needs to tell "a hidden baseline metric" from "one this
   ministry added itself", and to offer a hidden one back. getDepartments()
   below is what everything else in the app should call; this one is for
   the editor alone. */
function getBaselineDepartments(campusId){
  var d = {
    'Community Service': {
      'Outreach Teams': ['Teams Hosted','People Heard the Gospel',
        'People Served','Volunteers Mobilized','Community Service Hours','Healings',
        'Kids Classes Run','Total Kids','Boys Reached','Girls Reached','Salvations','Baptisms','People Connected to Local Church'],
      'Cafe': ['Days Open','Cups Sold','Customers Served','Gospel Conversations','Salvations','Events Hosted',
        'Weekly Income ($)','Weekly Profit ($)','Weekly Expenses ($)','Total in Bank Account ($)'],
    },
    'Youth Education': {
      'Intercession': ['Prayer Hours Covered','Prayer Meetings Held','Ministries Covered in Prayer',
        'Answered-Prayer Testimonies','Director Weekly Score (1-10)'],
      'Sports': ['Sessions / Leagues Run','Games Played','Games Won','Youth Participating',
        'Current Coaches','Coaches in Training','Salvations','Players Being Discipled'],
      'GP Media': mediaMetrics(),
      'YDC': ['Days with Classes','Youth Enrolled','Tests Held','Passing Rate (%)',
        'Parties Thrown','Competitions Held','Salvations','Baptisms',
        'Students in Discipleship','Students Brought to Local Church','Attendance Rate (%)','New Students'],
      'Worship': ['Worship Nights Hosted','People Serving in Worship','Attendance at Gatherings','Musicians in Training',
        'Hours Spent Practicing','Songs Written','Songs Recorded','Songs Uploaded to Social Media','Salvations']
    },
    'Leadership Development': {},
    'Skills Training': {
      'Finances': ['Training Hours Delivered','Trainees in Track','Reports Submitted',
        'Financial System Clarity (1-10)','Days Since Reconciled','Advances Still Open','Finances Consolidated ($)','Base Cash Reserve ($)'],
      'Hospitality': ['Training Hours Delivered','Trainees in Track','Beds Made','Guests Welcomed','Guest Nights','Occupancy Rate (%)',
        'Welcome Gifts Given','Base Hospitality Feel (1-10)','Improvement Projects in Progress'],
      'Technical': ['Training Hours Delivered','Trainees in Track','Projects Completed',
        'Projects in Process','Repairs Completed','Repairs Waiting','Average Days to Fix','Maintenance Checks Done','A/Cs Cleaned','A/Cs on Schedule (%)','Base Upkeep Score (1-10)'],
      'Culinary': ['Training Hours Delivered','Trainees in Track','People Cooked For',
        'Breakfasts Served','Lunches Served','Dinners Served','New Meals Tried','Food Cost per Meal ($)',
        'Food Taste (1-10)','Food On Time (1-10)','Food On Budget (1-10)'],
      'HR': ["Contracts Signed","Candidates Followed Up","Interviews Held","New Staff Welcomed"],   // Nov 2026, Andrew
      'Admin': ["Requests Handled","Documents Processed","Visas Processed"]
    },
    'Campus Leadership': {
      'Community Service': BL_COMMON.concat(BL_DEPT_EXTRA),
      'Youth Education': BL_COMMON.concat(BL_DEPT_EXTRA),
      'Leadership Development': BL_COMMON.concat(BL_DEPT_EXTRA),
      'Skills Training': BL_COMMON.concat(BL_DEPT_EXTRA),
      'Campus Director': BL_COMMON.concat(['Base Vision (1-10)','Communications (1-10)',
        'Partner Relationships (1-10)','Base Plants in Planning','Base Finances ($)'])
    }
  };
  var LD = d['Leadership Development'];
  if (campusId === 'siemreap') {
    LD['GPDTS'] = GPDTS_METRICS.slice();
    LD['DBS'] = DTS_METRICS.slice();
    LD['SMS'] = ['Students Enrolled','Students Graduated',
      'New Pages Started','Follower Growth','Highest Viewed Video Views',
      'Hours Spent Filming','Content Pieces Posted','Salvations'];
    LD['BCS'] = DTS_METRICS.concat(['Counseling Sessions Completed']);
    LD['SOMD'] = DTS_METRICS.concat(['Avg English Proficiency (1-10)','Avg Khmer Proficiency (1-10)']);
  } else {
    LD['DTS'] = GPDTS_METRICS.slice();   // its GPDTS tool counts these (DTS_TOOL_MIN)
    LD['DBS'] = DTS_METRICS.slice();
    LD['SMS'] = ['Students Enrolled','Students Graduated',
      'New Pages Started','Follower Growth','Highest Viewed Video Views',
      'Hours Spent Filming','Content Pieces Posted','Salvations'];
    LD['BCS'] = DTS_METRICS.concat(['Counseling Sessions Completed']);
    LD['SOMD'] = DTS_METRICS.concat(['Avg English Proficiency (1-10)','Avg Khmer Proficiency (1-10)']);
  }
  LD['Evangelism'] = ['Evangelistic Events Held','Gospel Conversations Initiated',
    'People Reached with Gospel','Salvations','Baptisms','People Connected to Local Church',
    'Local Outreaches Held','People Reached in Local Outreach','Salvations in Local Outreach','Invite QR Scans'];
  LD['Church Partnerships'] = ['Partner Churches Supported','Churches Being Led',
    'Combined Congregation Attendance','Salvations','Baptisms','New Churches Planted'];
  LD['Community Night'] = ["Community Nights Held","People Attended","First-Time Guests","Salvations","People Invited","Invited Who Came"];   // Nov 2026, Andrew
  if (campusId === 'siemreap') {   // Siem Reap: into Community Service, right after Outreach Teams (MINISTRY_MOVED_AT)
    var CS = d['Community Service'], CS2 = {};
    Object.keys(CS).forEach(function(m){ CS2[m] = CS[m]; if (m === 'Outreach Teams') { CS2['Evangelism'] = LD['Evangelism']; CS2['Community Night'] = LD['Community Night']; } });
    delete LD['Evangelism']; delete LD['Community Night'];
    d['Community Service'] = CS2;
  }
  /* The community schools differ by campus: Poipet runs GP Education; Siem
     Reap runs Ponlork, LTN and Sry Noi (no GP Education there — Oct 2026). */
  if (campusId === 'siemreap') {
    d['Community Service']['Ponlork School'] = CS_SCHOOL_METRICS.slice();
    d['Community Service']['LTN'] = CS_SCHOOL_METRICS.slice();
    d['Community Service']['Sry Noi'] = CS_SCHOOL_METRICS.slice();
  } else {
    d['Community Service']['GP Education'] = CS_SCHOOL_METRICS.slice();
  }
  return d;
}

/* What everything else in the app should call — the baseline above, with
   every ministry's own hidden-metric/custom-metric diff folded in. */
function getDepartments(campusId){
  var d = getBaselineDepartments(campusId);
  Object.keys(d).forEach(function(dept){
    Object.keys(d[dept]).forEach(function(min){
      var ov = _metricOverrides[campusId+'|'+dept+'|'+min];
      if (!ov) return;
      var list = d[dept][min];
      if (ov.hidden.length) list = list.filter(function(m){ return ov.hidden.indexOf(m)===-1; });
      ov.custom.forEach(function(m){ if (list.indexOf(m)===-1) list = list.concat([m]); });
      d[dept][min] = list;
    });
  });
  return d;
}

var LATEST_SET = ['People Serving in Worship','Days Since Reconciled','Advances Still Open','Total Staff','Staff Debt ($)','Base Finances ($)','Total in Bank Account ($)',
  'Base Cash Reserve ($)','Finances Consolidated ($)',
  'Schools','Ministry Staff','Students Enrolled','Students Supported Financially',
  'Students Given Food & Housing','Current Coaches','Coaches in Training','Musicians in Training',
  'Students Struggling','Potential Staff','Total Kids','Boys Reached','Girls Reached','Churches Being Led',
  'Improvement Projects in Progress','Projects in Process','Repairs Waiting','Average Days to Fix','Food Cost per Meal ($)','Base Plants in Planning',
  'Youth Enrolled','Highest Viewed Video Views','Trainees in Track',
  // Ongoing headcounts, not weekly events — summing them double-counted the
  // same people every week they were re-entered.
  'Students in Discipleship','Players Being Discipled',
  // Same reason: a partner church stays a partner church week to week, and a
  // congregation's size is a level, not something you accumulate.
  'Partner Churches Supported','Combined Congregation Attendance'];

/*  Which ministries are "schools", for the dashboard roll-ups.

    Leadership Development = the YWAM training schools (a student goes through
    one of these). Community schools are split across two departments: the
    GP Education / Ponlork / LTN / Sry Noi side counts 'Students Enrolled',
    while YDC counts 'Youth Enrolled' — one school either way.

    Poipet therefore runs two community schools (GP Education + YDC); Siem Reap
    runs four (Ponlork, LTN, Sry Noi + YDC). A ministry that
    reports its own 'Schools' number contributes that instead of 1, so a
    multi-site ministry is counted honestly. */
var LD_SCHOOL_MINISTRIES = ['GPDTS','DTS','DBS','SMS','BCS','SOMD'];
var CS_SCHOOL_MINISTRIES = ['GP Education','Ponlork School','LTN','Sry Noi'];
var YE_SCHOOL_MINISTRIES = ['YDC'];

/* The edges a typed number may have. A score's name ends "(1-10)" and a
   percentage's "(%)" — the same naming rule modeOf() reads — so a new score
   gets its edges without anything else to keep in step. Counts and money have
   none: a day's count can be negative to undo a mistake, and so can a profit.
   api.js keeps its own copy (kpiRange_) — change one, change both;
   tests/test-kpi-range.mjs checks they agree. */
function kpiRange(metric){
  if (metric.indexOf('(1-10)')>-1) return { min:1, max:10 };
  if (metric.indexOf('(%)')>-1) return { min:0, max:100 };
  return null;
}

function modeOf(metric){
  if (metric.indexOf('(1-10)')>-1 || metric.indexOf('(%)')>-1) return 'avg';
  if (LATEST_SET.indexOf(metric)>-1) return 'latest';
  var parts = metric.split(' ');
  var last = parts[parts.length-1];
  if (last==='Pages' || last==='Followers') return 'latest';
  return 'sum';
}

/* Weekly health composite for one survey row. Shared so the staff page can
   show a person their own weekly score using exactly the maths the base
   dashboard uses — loneliness inverted, porn/debt count as zero. */
function compositeOf(r){
  var parts = [ 10-(Number(r.lonely)||0), Number(r.clarity)||0,
    r.porn?0:10, r.oneOnOne?10:0, r.exercise?10:0, r.quietTime?10:0, r.debt?0:10 ];
  if(r.growth!==null && r.growth!==undefined) parts.push(Number(r.growth)||0);
  if(r.sharedFaith!==null && r.sharedFaith!==undefined) parts.push(r.sharedFaith?10:0);
  if(r.sabbath!==null && r.sabbath!==undefined) parts.push(r.sabbath?10:0);
  // The month-end add-on (familyCall/lonelyMonth/ministryUpdate/twoOneOnOnes) —
  // same "count it only if it was actually asked" treatment as growth/sabbath
  // above, since these only exist on the one week a month that asks them.
  if(r.familyCall!==null && r.familyCall!==undefined) parts.push(r.familyCall?10:0);
  if(r.lonelyMonth!==null && r.lonelyMonth!==undefined) parts.push(r.lonelyMonth?0:10);
  if(r.ministryUpdate!==null && r.ministryUpdate!==undefined) parts.push(r.ministryUpdate?10:0);
  if(r.twoOneOnOnes!==null && r.twoOneOnOnes!==undefined) parts.push(r.twoOneOnOnes?10:0);
  var s=0; parts.forEach(function(p){s+=p;});
  return s/parts.length;
}

/* Emoji per department and ministry. Shared so the staff directory badges
   match the dashboard exactly. */
var MIN_EMOJI = {
  'Outreach Teams':'\ud83d\ude4c', 'Cafe':'\u2615', 'GP Education':'\ud83d\udcda',
  'Intercession':'\ud83d\ude4f', 'Ponlork School':'\ud83c\udf31', 'LTN':'\ud83d\udcda', 'Sry Noi':'\ud83d\udcda',
  'Sports':'\u26bd', 'GP Media':'\ud83c\udfac', 'YDC':'\ud83c\udf1f', 'Worship':'\ud83c\udfb5',
  'GPDTS':'\ud83d\udd25', 'DTS':'\ud83d\udd25', 'DBS':'\ud83d\udcd6', 'SMS':'\ud83d\udcf1',
  'BCS':'\ud83d\udcac', 'SOMD':'\ud83c\udf93', 'Evangelism':'\ud83d\udce2', 'Church Partnerships':'\u26ea',
  'Finances':'\ud83d\udcb0', 'Hospitality':'\ud83c\udf3a', 'Technical':'\ud83d\udd27', 'Culinary':'\ud83c\udf72',
  'Community Night':'\ud83c\udf19', 'HR':'\ud83d\uddc2\ufe0f', 'Admin':'\ud83d\udccb',
  'Community Service':'\ud83e\udd1d', 'Youth Education':'\ud83c\udf1f', 'Leadership Development':'\ud83c\udf31',
  'Skills Training':'\ud83d\udee0\ufe0f', 'Campus Leadership':'\u2726', 'Campus Director':'\u2726'
};

/*  What kind of staff a person is, and where they are from.

    Both are set when someone creates their profile and changed from Profile &
    settings afterwards. They are the only two facts the base counts people by,
    so they are stored as ids, not as typed text — "Ministry"/"ministry"/"Min."
    would be three different kinds of staff, and "Khmer"/"Cambodia"/"KH" three
    different countries, which is exactly how a headcount stops being a headcount.

    The API keeps its own copy of the three ids (it must validate what it stores
    and cannot import this file) — change one, change both. Country is validated
    differently: the API normalises whatever arrives rather than rejecting it, so
    a nationality missing from this list still lands as a usable country.  */
var STAFF_TYPES = [
  { id:'campus',   label:'Campus staff',   short:'Campus',   hint:'You serve the base itself — leadership, hospitality, finances, upkeep.' },
  { id:'yap',      label:'YAP',            short:'YAP',      hint:'You are in the Youth Apprenticeship Programme.' },
  { id:'ministry', label:'Ministry staff', short:'Ministry', hint:'You work in one of the ministries — cafe, schools, outreach, media, sports.' }
];
function staffTypeLabel(id){
  for(var i=0;i<STAFF_TYPES.length;i++) if(STAFF_TYPES[i].id===id) return STAFF_TYPES[i].label;
  return '';
}
function staffTypeShort(id){
  for(var i=0;i<STAFF_TYPES.length;i++) if(STAFF_TYPES[i].id===id) return STAFF_TYPES[i].short;
  return '';
}

/* The home country, for "how many Khmer, how many international, how many
   countries". Cambodia leads because most of the base is Khmer; the rest are
   alphabetical. Since Nov 2026 it holds every country on YWAM's A/B/C list for
   DTS fees (DTS_FEE_LIST in api.js — the portal's country picker is this list,
   and a student's country decides their lecture fee), with the older spellings
   kept ("United States"). Adding a name here is safe; renaming one orphans the
   people already stored under the old spelling. */
var HOME_COUNTRY = 'Cambodia';
var COUNTRIES = ['Cambodia',
  'Afghanistan','Albania','Algeria','American Samoa','Andorra','Angola','Anguilla',
  'Antigua and Barbuda','Argentina','Armenia','Aruba','Australia','Austria','Azerbaijan','Bahamas',
  'Bahrain','Bangladesh','Barbados','Belarus','Belgium','Belize','Benin','Bermuda','Bhutan',
  'Bolivia','Bosnia-Herzegovina','Botswana','Bougainville','Brazil',
  'British Indian Ocean Territory','British Virgin Islands','Brunei','Bulgaria','Burkina Faso',
  'Burundi','Cameroon','Canada','Cape Verde','Cayman Islands','Central African Republic','Chad',
  'Channel Islands','Chile','China','Christmas Island','Cocos (Keeling) Islands','Colombia',
  'Comoros','Congo Brazzaville','Congo Kinshasa','Cook Islands','Costa Rica','Cote d’Ivoire',
  'Croatia','Cuba','Curaçao','Cyprus','Czech Republic','Denmark','Djibouti','Dominica',
  'Dominican Republic','East Timor','Ecuador','Egypt','El Salvador','Equatorial Guinea','Eritrea',
  'Estonia','Eswatini','Ethiopia','Falkland Islands','Faroe Islands','Fiji','Finland','France',
  'French Guiana','French Polynesia','Gabon','Gambia','Georgia','Germany','Ghana','Gibraltar',
  'Greece','Greenland','Grenada','Guadeloupe','Guam','Guatemala','Guinea','Guinea-Bissau','Guyana',
  'Haiti','Honduras','Hong Kong','Hungary','Iceland','India','Indonesia','Iran','Iraq','Ireland',
  'Isle of Man','Israel','Italy','Jamaica','Japan','Jordan','Kazakhstan','Kenya','Kiribati',
  'Kosovo','Kuwait','Kyrgyzstan','Laos','Latvia','Lebanon','Lesotho','Liberia','Libya',
  'Liechtenstein','Lithuania','Luxembourg','Macau','Macedonia','Madagascar','Malawi','Malaysia',
  'Maldives','Mali','Malta','Marshall Islands','Martinique','Mauritania','Mauritius','Mayotte',
  'Mexico','Micronesia','Moldova','Monaco','Mongolia','Montenegro','Montserrat','Morocco',
  'Mozambique','Myanmar','Namibia','Nauru','Nepal','Netherlands','New Caledonia','New Zealand',
  'Nicaragua','Niger','Nigeria','Niue Island','Norfolk Island','North Korea','Northern Cyprus',
  'Northern Mariana Islands','Norway','Oman','Pakistan','Palau','Palestine','Panama',
  'Papua New Guinea','Paraguay','Peru','Philippines','Pitcairn Islands','Poland','Portugal',
  'Puerto Rico','Qatar','Reunion','Romania','Russia','Rwanda','Saint Helena',
  'Saint Kitts and Nevis','Saint Lucia','Saint Martin','Saint Pierre and Miquelon',
  'Saint Vincent and the Grenadines','Samoa','San Marino','Sao Tome and Principe','Saudi Arabia',
  'Senegal','Serbia','Seychelles','Sierra Leone','Singapore','Slovakia','Slovenia',
  'Solomon Islands','Somalia','South Africa','South Korea','South Sudan','Spain','Sri Lanka',
  'Sudan','Suriname','Svalbard and Jan Mayen Islands','Sweden','Switzerland','Syria','Taiwan',
  'Tajikistan','Tanzania','Thailand','Togo','Tokelau Islands','Tonga','Trinidad and Tobago',
  'Tunisia','Turkiye','Turkmenistan','Turks and Caicos Islands','Tuvalu','Uganda','Ukraine',
  'United Arab Emirates','United Kingdom','United States','Uruguay','US Virgin Islands',
  'Uzbekistan','Vanuatu','Vatican City','Venezuela','Vietnam','Wallis and Futuna Islands',
  'Western Sahara','Yemen','Zambia','Zimbabwe'];
