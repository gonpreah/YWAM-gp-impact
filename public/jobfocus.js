/*  What each ministry is actually for — the "job description" half of the app.

    One entry per ministry: which department it sits under, and the focus
    paragraph that says what this job is measured by. Extracted verbatim from the
    KPI guide (help.html), which is where the wording was written and reviewed.

    Used by the staff page's OKRs tab to lead with the reader's own job before
    showing the objectives their department is working on — an objective means
    little without the job it belongs to.

    Campus Leadership's "ministries" are named after the departments they oversee
    ('Community Service' as a ministry is the department leader's row, not the
    department), which is why lookups take the department too.

    help.html still carries these paragraphs inline, so it needs no script to
    render. A test asserts the two copies agree — if you edit one, edit both, and
    the test will tell you if you forget.  */
var JOB_FOCUS = {
  "Outreach Teams": { dept: "Community Service",
    focus: "You lead teams into the community to share the gospel, serve real needs, and connect new believers to a local church. Your week is measured by how many people heard the good news, were served, and took a step toward Jesus." },
  "Cafe": { dept: "Community Service",
    focus: "You run the café as both a business and a mission field — keep it financially healthy while turning everyday customer moments into gospel conversations." },
  "GP Education": { dept: "Community Service",
    focus: "You lead a school that educates children and disciples them — watch enrollment, the students you support with food, housing and finances, and those growing in faith." },
  "Ponlork School": { dept: "Community Service",
    focus: "You lead this school that educates children and disciples them — watch enrollment, the students you support, and those growing in faith." },
  "LTN": { dept: "Community Service",
    focus: "You lead this school that educates children and disciples them — watch enrollment, the students you support, and those growing in faith." },
  "Sry Noi": { dept: "Community Service",
    focus: "You lead this school that educates children and disciples them — watch enrollment, the students you support, and those growing in faith." },
  "Intercession": { dept: "Youth Education",
    focus: "You hold the spiritual foundation of the base in prayer — covering ministries in prayer hours and meetings, and celebrating answered-prayer testimonies." },
  "Sports": { dept: "Youth Education",
    focus: "You use sport to reach and disciple young people — grow participation, raise up coaches, and walk players toward Jesus." },
  "GP Media": { dept: "Youth Education",
    focus: "You are the online voice of GonPreah — grow the platforms, publish content, reply to everyone who engages, and turn followers into students and disciples." },
  "YDC": { dept: "Youth Education",
    focus: "You run classes and events that develop youth academically and spiritually, and bring them into the life of a local church." },
  "Worship": { dept: "Youth Education",
    focus: "You build a worship culture and raise musicians — host worship nights, train players, and write and record original songs that go out to the world." },
  "DTS": { dept: "Leadership Development",
    focus: "You disciple students through the training school — from enrollment to graduation, through outreach, into their calling, and some into staff." },
  "GPDTS": { dept: "Leadership Development",
    focus: "You disciple students through the training school — from enrollment to graduation, through outreach, into their calling, and some into staff." },
  "DBS": { dept: "Leadership Development",
    focus: "You lead students deep into the Word, disciple them through outreach, and help them take their next step." },
  "SMS": { dept: "Leadership Development",
    focus: "You train students to make media that carries the gospel — growing their pages, filming and content skills, and their reach." },
  "BCS": { dept: "Leadership Development",
    focus: "You disciple students while adding pastoral care, including counseling, as they grow and prepare for what's next." },
  "SOMD": { dept: "Leadership Development",
    focus: "You disciple students with a focus on language and cross-cultural readiness — tracking English and Khmer growth alongside spiritual formation." },
  "Evangelism": { dept: "Leadership Development",
    focus: "You lead the base's evangelism — sharing the gospel is at the heart of what we do, above all when teams come. You coordinate our base ministries and the local ministries outside the base with the teams coordinator, build each team's outreach schedule once they arrive, and connect the people you meet to Community Night and a local church." },
  "Church Partnerships": { dept: "Leadership Development",
    focus: "You strengthen and plant churches — support partner churches, lead congregations, and start new ones." },
  "Finances": { dept: "Skills Training",
    focus: "You steward the base's money and train others in it — deliver training, keep reports and clarity high, and consolidate finances." },
  "Hospitality": { dept: "Skills Training",
    focus: "You make guests and staff feel cared for, and train others to do the same — beds ready, guests welcomed, the base feeling like home." },
  "Technical": { dept: "Skills Training",
    focus: "You keep the base running and improving — complete and progress projects, maintain the facility, and train others in the trade." },
  "Culinary": { dept: "Skills Training",
    focus: "You feed the base well and train cooks — serve meals on time and on budget, and keep the food good." },
  "Community Night": { dept: "Leadership Development",
    focus: "You gather the community for a night of food, worship and friendship — invite neighbours and friends, welcome first-time guests, and share the gospel with those who come." },
  "HR": { dept: "Skills Training",
    focus: "You look after the people side of the base — staff contracts and renewals, following up potential staff and volunteers, interviews, and welcoming new staff well." },
  "Admin": { dept: "Skills Training",
    focus: "You keep the base's paperwork and requests moving — letters and documents, visas and permits, and the everyday admin that frees everyone else for their ministry." },
  "Community Service": { dept: "Campus Leadership",
    focus: "You disciple and support the leaders under Community Service — meet them one-on-one, connect partners, teach, and carry responsibility for staff care and funding." },
  "Youth Education": { dept: "Campus Leadership",
    focus: "You disciple and support the leaders under Youth Education — meet them one-on-one, connect partners, teach, and carry responsibility for staff care and funding." },
  "Leadership Development": { dept: "Campus Leadership",
    focus: "You disciple and support the leaders under Leadership Development — meet them one-on-one, connect partners, teach, and carry responsibility for staff care and funding." },
  "Skills Training": { dept: "Campus Leadership",
    focus: "You disciple and support the leaders under Skills Training — meet them one-on-one, connect partners, teach, and carry responsibility for staff care and funding." },
  "Campus Director": { dept: "Campus Leadership",
    focus: "Together you lead the campus, develop Cambodian leaders, care for staff and review campus health and quarterly Rocks. Each director leads onboarding and partnerships for their staff group." }
};

/* The focus for a ministry, or null when there is nothing written for it.
   `dept` is optional and only used to disambiguate the Campus Leadership rows. */
var JOB_FOCUS_ALIAS = { 'GP Music': 'Worship' };   // a ministry's new name, read as the key it is kept under (taxonomy.js MIN_DISPLAY)
function jobFocus(dept, ministry){
  var e = JOB_FOCUS[ministry] || JOB_FOCUS[JOB_FOCUS_ALIAS[ministry]];
  if(!e) return null;
  if(dept && e.dept !== dept && !(typeof MINISTRY_MOVED_AT !== 'undefined' && Object.keys(MINISTRY_MOVED_AT).some(function(c){ return MINISTRY_MOVED_AT[c][ministry] === dept; }))) return null;
  return e.focus;
}
