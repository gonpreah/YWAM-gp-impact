/*  YWAM GP's job descriptions, and each role's ideal fit (Dec 2026, Uriah).

    Taken from Uriah's Google Doc "GonPreah Org Structure, Job Descriptions and EOS System" (30 Nov 2026):
    the campus directors, the four department directors and the ministry leaders, with the doc's own
    words, with mirrored campus leadership duties clarified in the app. The doc's "Ideal role profiles" table gives each role a fivefold gift, a Myers-Briggs leaning
    and three key strengths; the doc says its strength words were placeholders "to be swapped for GP
    strengths test categories", so `fit.strengths` holds the GP Strengths ids (gpstrengths.js) that say
    the same thing. `fit.work` (added Dec 2026) is the two kinds of work the role needs most, from the
    Energy at work test (teams/17-tests.js): dream, plan, weigh, rally, help, finish.

    Keyed by 'Dept|Ministry' exactly as taxonomy.js names them, so the 2027 plan and My Ministry can
    find a job from a ministry. The Campus Director row is two seats ('#international' / '#national').
    A ministry the doc doesn't describe has `draft: true` — written for the app from its focus in
    jobfocus.js and the doc's template for every ministry leader; the page says so.

    Each line is { en, km }: the Khmer is a draft by Claude, not yet reviewed (docs/khmer-needed.md).
    Plain script, no modules, like jobfocus.js.  */

/* the doc's "how to use these profiles" line, and the three EOS questions */
var GP_JOB_FIT_NOTE = { en: 'Use these as a guide for conversations, not a deciding score. What leaders have seen someone do counts most, then their GP Strengths and the kinds of work that give them energy; the fivefold shows calling, and Myers-Briggs only working style. Then check the EOS People Analyzer: does the person get it, want it, and have the capacity for it?', km: 'សូមប្រើចំណុចទាំងនេះជាមគ្គុទេសក៍សម្រាប់ការពិភាក្សា មិនមែនជាពិន្ទុសម្រាប់សម្រេចចិត្តទេ។ អ្វីដែលថ្នាក់ដឹកនាំបានឃើញគាត់ធ្វើ មានទម្ងន់ច្រើនជាងគេ បន្ទាប់មក GP Strengths របស់គាត់ និងប្រភេទការងារដែលផ្តល់កម្លាំងដល់គាត់។ អំណោយទានប្រាំយ៉ាងបង្ហាញពីការត្រាស់ហៅ ហើយ Myers-Briggs បង្ហាញតែពីរបៀបធ្វើការ។ បន្ទាប់មក សូមពិនិត្យតាម EOS People Analyzer៖ តើគាត់យល់ពីតួនាទីនេះ ចង់ធ្វើវា និងមានលទ្ធភាពធ្វើវាដែរឬទេ?' };

/* what every campus director and every department director is asked to carry */
var GP_JOB_SHARED = {
  campus: [
    { en: 'Hold and communicate the campus vision, in line with YWAM GP’s mission for Cambodia.', km: 'កាន់ខ្ជាប់ និងប្រាប់ចក្ខុវិស័យរបស់មូលដ្ឋានឲ្យគ្រប់គ្នាយល់ ស្របតាមបេសកកម្មរបស់ YWAM GP សម្រាប់ប្រទេសកម្ពុជា។' },
    { en: 'Attract, train and retain top talent for every department.', km: 'ទាក់ទាញ បណ្តុះបណ្តាល និងរក្សាមនុស្សដែលមានសមត្ថភាពខ្ពស់សម្រាប់គ្រប់នាយកដ្ឋាន។' },
    { en: 'Build scalable systems for people, finance, programmes and facilities.', km: 'បង្កើតប្រព័ន្ធដែលអាចពង្រីកបាន សម្រាប់បុគ្គលិក ហិរញ្ញវត្ថុ កម្មវិធី និងអគារទីកន្លែង។' },
    { en: 'Lead and coach the four department directors, with regular one-to-ones and quarterly goals.', km: 'ដឹកនាំ និងបង្វឹកនាយកនាយកដ្ឋានទាំងបួន ដោយជួបគ្នាមួយទល់មួយជាប្រចាំ និងមានគោលដៅប្រចាំត្រីមាស។' },
    { en: 'Lead together. Each director recruits, welcomes, mentors and cares for their staff group. Both develop Cambodian leaders and review campus health and quarterly Rocks together.', km: 'ដឹកនាំរួមគ្នា។ នាយកម្នាក់ៗជ្រើសរើស ទទួលស្វាគមន៍ ណែនាំ និងថែទាំក្រុមបុគ្គលិករបស់ខ្លួន។ នាយកទាំងពីរបណ្តុះអ្នកដឹកនាំខ្មែរ និងពិនិត្យសុខភាពមូលដ្ឋាន និងគោលដៅប្រចាំត្រីមាសរួមគ្នា។' },
    { en: 'Approve the campus budget and annual plan, and report to YWAM GP leadership.', km: 'អនុម័តថវិកា និងផែនការប្រចាំឆ្នាំរបស់មូលដ្ឋាន ហើយរាយការណ៍ទៅថ្នាក់ដឹកនាំ YWAM GP។' },
    { en: 'Guard the spiritual health and culture of the campus: worship, intercession, accountability and care.', km: 'ថែរក្សាសុខភាពខាងវិញ្ញាណ និងវប្បធម៌របស់មូលដ្ឋាន៖ ការថ្វាយបង្គំ ការអធិស្ឋានអង្វរករ ការទទួលខុសត្រូវចំពោះគ្នា និងការយកចិត្តទុកដាក់ថែទាំគ្នា។' },
    { en: 'Keep the campus legally compliant and safe, including child protection.', km: 'ធ្វើឲ្យមូលដ្ឋានគោរពតាមច្បាប់ និងមានសុវត្ថិភាព រួមទាំងការការពារកុមារ។' }
  ],
  director: [
    { en: 'Carry the YWAM GP vision: Cambodians transformed by God’s love and equipped to show that love in society.', km: 'កាន់ចក្ខុវិស័យរបស់ YWAM GP៖ ប្រជាជនកម្ពុជាត្រូវបានផ្លាស់ប្រែដោយសេចក្តីស្រឡាញ់របស់ព្រះ ហើយត្រូវបានបំពាក់សមត្ថភាពដើម្បីបង្ហាញសេចក្តីស្រឡាញ់នោះក្នុងសង្គម។' },
    { en: 'Attract, train and retain strong staff and volunteers, Cambodian and international.', km: 'ទាក់ទាញ បណ្តុះបណ្តាល និងរក្សាបុគ្គលិក និងអ្នកស្ម័គ្រចិត្តដែលមានសមត្ថភាព ទាំងជនជាតិខ្មែរ និងបរទេស។' },
    { en: 'Build simple, scalable systems so each ministry runs well without depending on one person.', km: 'បង្កើតប្រព័ន្ធដែលសាមញ្ញ និងអាចពង្រីកបាន ដើម្បីឲ្យកិច្ចការបម្រើនីមួយៗដំណើរការបានល្អ ដោយមិនពឹងលើមនុស្សតែម្នាក់។' },
    { en: 'Raise up a Cambodian leader for every ministry under them, and plan for handover.', km: 'បណ្តុះអ្នកដឹកនាំជនជាតិខ្មែរម្នាក់សម្រាប់កិច្ចការបម្រើនីមួយៗដែលនៅក្រោមខ្លួន ហើយរៀបផែនការប្រគល់ការងារបន្ត។' },
    { en: 'Set and track quarterly goals with each ministry leader, and report progress to the campus directors.', km: 'កំណត់ និងតាមដានគោលដៅប្រចាំត្រីមាសជាមួយអ្នកដឹកនាំកិច្ចការបម្រើម្នាក់ៗ ហើយរាយការណ៍ពីវឌ្ឍនភាពទៅនាយកមូលដ្ឋាន។' },
    { en: 'Manage the department budget with the accounting team.', km: 'គ្រប់គ្រងថវិការបស់នាយកដ្ឋានជាមួយក្រុមគណនេយ្យ។' },
    { en: 'Keep a healthy spiritual life and model YWAM values: worship, intercession, relationship and servant leadership.', km: 'រក្សាជីវិតខាងវិញ្ញាណឲ្យល្អ ហើយធ្វើជាគំរូនៃតម្លៃរបស់ YWAM៖ ការថ្វាយបង្គំ ការអធិស្ឋានអង្វរករ ទំនាក់ទំនង និងការដឹកនាំដោយចិត្តបម្រើ។' }
  ],
  leader: [
    { en: 'Report to your department director.', km: 'រាយការណ៍ទៅនាយកនាយកដ្ឋានរបស់អ្នក។' },
    { en: 'Train a successor.', km: 'បង្ហាត់អ្នកបន្តវេនម្នាក់។' },
    { en: 'Keep simple records, and meet your monthly goals.', km: 'កត់ត្រាទុកឲ្យសាមញ្ញ ហើយសម្រេចគោលដៅប្រចាំខែរបស់អ្នក។' },
    { en: 'Bring a budget request and 2–3 quarterly goals to your director.', km: 'យកសំណើថវិកា និងគោលដៅប្រចាំត្រីមាស ២–៣ ទៅជូននាយករបស់អ្នក។' },
    { en: 'Disciple your team.', km: 'បង្ហាត់បង្រៀនក្រុមរបស់អ្នកឲ្យធ្វើជាសិស្សព្រះគ្រីស្ទ។' }
  ]
};

var GP_JOBS = {
  /* ---------------- Campus Leadership ---------------- */
  'Campus Leadership|Campus Director#international': { kind: 'campus',
    title: { en: 'International Campus Director', km: 'នាយកមូលដ្ឋានអន្តរជាតិ' },
    purpose: { en: 'Co-lead the campus, care for and develop international staff, and grow international partnerships.', km: 'ដឹកនាំមូលដ្ឋានរួមគ្នា ថែទាំ និងអភិវឌ្ឍបុគ្គលិកបរទេស ហើយពង្រីកភាពជាដៃគូអន្តរជាតិ។' },
    resp: [
      { en: 'Recruit international staff and students, and oversee their arrival, visas and onboarding.', km: 'ជ្រើសរើសបុគ្គលិក និងសិស្សបរទេស ហើយមើលការខុសត្រូវលើការមកដល់ ទិដ្ឋាការ និងការទទួលពួកគេឲ្យចូលធ្វើការ។' },
      { en: 'Train internationals in Khmer language, culture and how to serve under Cambodian leadership.', km: 'បង្ហាត់បុគ្គលិកបរទេសអំពីភាសាខ្មែរ វប្បធម៌ និងរបៀបបម្រើក្រោមការដឹកនាំរបស់ជនជាតិខ្មែរ។' },
      { en: 'Provide pastoral care and development plans so internationals stay long-term and fruitful.', km: 'ផ្តល់ការមើលថែខាងវិញ្ញាណ និងផែនការអភិវឌ្ឍខ្លួន ដើម្បីឲ្យបុគ្គលិកបរទេសនៅបានយូរ និងបង្កើតផលផ្លែ។' },
      { en: 'Build and maintain partnerships with international YWAM bases, churches, donors and sending teams.', km: 'បង្កើត និងរក្សាភាពជាដៃគូជាមួយមូលដ្ឋាន YWAM នៅបរទេស ក្រុមជំនុំ អ្នកឧបត្ថម្ភ និងក្រុមដែលបញ្ជូនមនុស្សមក។' },
      { en: 'Represent the campus internationally through communication and reports to partners.', km: 'តំណាងឲ្យមូលដ្ឋាននៅកម្រិតអន្តរជាតិ តាមរយៈការទំនាក់ទំនង និងរបាយការណ៍ជូនដៃគូ។' }
    ],
    measures: { en: 'International staff retention; internationals growing in language and cultural fluency; healthy, growing international partnerships and support.', km: 'បុគ្គលិកបរទេសនៅបម្រើបានយូរ; បុគ្គលិកបរទេសកាន់តែចេះភាសា និងយល់វប្បធម៌; ភាពជាដៃគូ និងការគាំទ្រពីអន្តរជាតិល្អ និងកំពុងរីកចម្រើន។' },
    fit: { work: ['dream', 'rally'], gifts: ['a'], mbti: 'NJ', style: { en: 'Big-picture, decisive', km: 'មើលឃើញរូបភាពធំ ហ៊ានសម្រេចចិត្ត' }, strengths: ['visionary', 'friendmaker', 'mentor'] } },
  'Campus Leadership|Campus Director#national': { kind: 'campus',
    title: { en: 'National Campus Director', km: 'នាយកមូលដ្ឋានជាតិ' },
    purpose: { en: 'Co-lead the campus, care for and develop Cambodian staff, and grow national partnerships.', km: 'ដឹកនាំមូលដ្ឋានរួមគ្នា ថែទាំ និងអភិវឌ្ឍបុគ្គលិកខ្មែរ ហើយពង្រីកភាពជាដៃគូក្នុងប្រទេស។' },
    resp: [
      { en: 'Identify, disciple and mentor Cambodian staff into leadership, with a clear leadership pathway.', km: 'រកមើល បង្ហាត់បង្រៀនជាសិស្ស និងណែនាំបុគ្គលិកខ្មែរឲ្យឡើងជាអ្នកដឹកនាំ ដោយមានផ្លូវច្បាស់លាស់ទៅកាន់ភាពជាអ្នកដឹកនាំ។' },
      { en: 'Prepare Cambodian leaders to take over every ministry and department.', km: 'រៀបចំអ្នកដឹកនាំជនជាតិខ្មែរឲ្យទទួលដឹកនាំបន្តគ្រប់កិច្ចការបម្រើ និងគ្រប់នាយកដ្ឋាន។' },
      { en: 'Build and maintain partnerships with Cambodian churches, ministries, local authorities and the community.', km: 'បង្កើត និងរក្សាភាពជាដៃគូជាមួយក្រុមជំនុំខ្មែរ អង្គការបម្រើព្រះផ្សេងៗ អាជ្ញាធរមូលដ្ឋាន និងសហគមន៍។' },
      { en: 'Lead campus relationships with government and NGO requirements.', km: 'ដឹកនាំទំនាក់ទំនងរបស់មូលដ្ឋានជាមួយរដ្ឋាភិបាល និងការបំពេញតាមលក្ខខណ្ឌសម្រាប់ NGO។' },
      { en: 'Make sure campus culture and decisions are rooted in Cambodian context.', km: 'ធ្វើឲ្យប្រាកដថា វប្បធម៌ និងការសម្រេចចិត្តរបស់មូលដ្ឋានចាក់ឫសក្នុងបរិបទកម្ពុជា។' }
    ],
    measures: { en: 'Number of Cambodian leaders developed and in key roles; strong national partnerships; smooth working relationships with local authorities.', km: 'ចំនួនអ្នកដឹកនាំជនជាតិខ្មែរដែលបានអភិវឌ្ឍ និងកំពុងកាន់តួនាទីសំខាន់ៗ; ភាពជាដៃគូក្នុងប្រទេសរឹងមាំ; ទំនាក់ទំនងការងាររលូនជាមួយអាជ្ញាធរមូលដ្ឋាន។' },
    fit: { work: ['rally', 'plan'], gifts: ['a', 's'], mbti: 'NF', style: { en: 'Big-picture, relational', km: 'មើលឃើញរូបភាពធំ ពូកែទំនាក់ទំនង' }, strengths: ['takecharge', 'mentor', 'dependable'] } },
  'Campus Leadership|Community Service': { kind: 'director',
    title: { en: 'Director of Community Service', km: 'នាយកសេវាកម្មសហគមន៍' },
    purpose: { en: 'Lead the campus’s direct service to the local community, so that people meet God’s love in practical ways.', km: 'ដឹកនាំការបម្រើផ្ទាល់របស់មូលដ្ឋានដល់សហគមន៍ក្នុងតំបន់ ដើម្បីឲ្យមនុស្សបានជួបសេចក្តីស្រឡាញ់របស់ព្រះតាមរបៀបជាក់ស្តែង។' },
    oversees: { en: 'Cafe, Outreach Teams (hosting visiting teams), local outreach and the community schools.', km: 'ហាងកាហ្វេ ក្រុមចេញផ្សព្វផ្សាយ (Outreach) (ការទទួលក្រុមដែលមកលេង) ការចេញផ្សព្វផ្សាយក្នុងតំបន់ និងសាលាសហគមន៍។' },
    resp: [
      { en: 'Make sure the cafe runs as a sustainable business and a place for relationship and witness.', km: 'ធ្វើឲ្យប្រាកដថា ហាងកាហ្វេដំណើរការជាអាជីវកម្មដែលទ្រទ្រង់ខ្លួនឯងបាន និងជាកន្លែងបង្កើតទំនាក់ទំនង និងធ្វើបន្ទាល់។' },
      { en: 'Plan and host visiting teams, from first contact to follow-up, giving them meaningful ministry with local partners.', km: 'រៀបផែនការ និងទទួលក្រុមដែលមកលេង តាំងពីការទាក់ទងដំបូងរហូតដល់ការតាមដានក្រោយពេលត្រឡប់ទៅ ដោយឲ្យពួកគេមានការបម្រើដែលមានន័យជាមួយដៃគូក្នុងតំបន់។' },
      { en: 'Lead regular local outreach, including children’s ministry, in safe and well-supervised ways.', km: 'ដឹកនាំការចេញផ្សព្វផ្សាយក្នុងតំបន់ជាប្រចាំ រួមទាំងកិច្ចការបម្រើកុមារ ដោយមានសុវត្ថិភាព និងមានអ្នកមើលការខុសត្រូវត្រឹមត្រូវ។' },
      { en: 'Keep child protection and safety policies up to date and followed.', km: 'ធ្វើឲ្យគោលការណ៍ការពារកុមារ និងសុវត្ថិភាពទាន់សម័យជានិច្ច ហើយគ្រប់គ្នាអនុវត្តតាម។' },
      { en: 'Build relationships with local leaders, churches and families in the community.', km: 'បង្កើតទំនាក់ទំនងជាមួយអ្នកដឹកនាំក្នុងតំបន់ ក្រុមជំនុំ និងគ្រួសារនានាក្នុងសហគមន៍។' }
    ],
    measures: { en: 'Cafe financially healthy; visiting teams well hosted and wanting to return; steady, safe outreach with growing community relationships; trained Cambodian leaders running each ministry.', km: 'ហាងកាហ្វេមានហិរញ្ញវត្ថុល្អ; ក្រុមដែលមកលេងទទួលបានការទទួលរាក់ទាក់ល្អ ហើយចង់ត្រឡប់មកវិញ; ការចេញផ្សព្វផ្សាយទៀងទាត់ និងមានសុវត្ថិភាព ហើយទំនាក់ទំនងជាមួយសហគមន៍កាន់តែរីកចម្រើន; អ្នកដឹកនាំជនជាតិខ្មែរដែលបានទទួលការបណ្តុះបណ្តាល ដឹកនាំកិច្ចការបម្រើនីមួយៗ។' },
    fit: { work: ['plan', 'rally'], gifts: ['e', 'a'], mbti: 'EJ', style: { en: 'Outgoing, organised', km: 'រួសរាយ មានសណ្តាប់ធ្នាប់' }, strengths: ['coordinator', 'friendmaker', 'comforter'] } },
  'Campus Leadership|Youth Education': { kind: 'director',
    title: { en: 'Director of Youth Education', km: 'នាយកការអប់រំយុវជន' },
    purpose: { en: 'Invest in Cambodian young people through education, media and sport, and lead those ministries together — with the outreach teams and Community Service — into a youth movement for Jesus in our city.', km: 'វិនិយោគលើយុវជនកម្ពុជាតាមរយៈការអប់រំ មេឌៀ និងកីឡា ហើយដឹកនាំកិច្ចការបម្រើទាំងនោះឲ្យធ្វើការរួមគ្នា — ជាមួយក្រុមចេញផ្សព្វផ្សាយ និងផ្នែកសេវាកម្មសហគមន៍ — ឆ្ពោះទៅរកចលនាយុវជនសម្រាប់ព្រះយេស៊ូវនៅក្នុងទីក្រុងរបស់យើង។' },
    oversees: { en: 'YDC (Youth Development Center), GP Media, Sports, Worship and Intercession.', km: 'YDC (មជ្ឈមណ្ឌលអភិវឌ្ឍយុវជន) GP Media កីឡា ការថ្វាយបង្គំ និងការអធិស្ឋានអង្វរករ។' },
    resp: [
      { en: 'Lead YDC programmes, including after-school English, with clear curriculum, enrolment and quality standards.', km: 'ដឹកនាំកម្មវិធីរបស់ YDC រួមទាំងថ្នាក់ភាសាអង់គ្លេសក្រោយម៉ោងសាលា ដោយមានកម្មវិធីសិក្សា ការចុះឈ្មោះ និងស្តង់ដារគុណភាពច្បាស់លាស់។' },
      { en: 'Oversee the media team so it tells the YWAM GP story well and serves every department.', km: 'មើលការខុសត្រូវលើក្រុមមេឌៀ ដើម្បីឲ្យក្រុមនេះនិទានរឿងរបស់ YWAM GP បានល្អ និងបម្រើគ្រប់នាយកដ្ឋាន។' },
      { en: 'Run sports ministry as a bridge to young people, with regular programmes and events.', km: 'ដំណើរការកិច្ចការបម្រើផ្នែកកីឡា ជាស្ពានទៅរកយុវជន ដោយមានកម្មវិធី និងព្រឹត្តិការណ៍ជាប្រចាំ។' },
      { en: 'Recruit, train and support teachers, coaches and media staff.', km: 'ជ្រើសរើស បណ្តុះបណ្តាល និងគាំទ្រគ្រូ គ្រូបង្វឹក និងបុគ្គលិកមេឌៀ។' },
      { en: 'Track student progress and involve families.', km: 'តាមដានការរីកចម្រើនរបស់សិស្ស ហើយឲ្យគ្រួសារចូលរួមផង។' },
      { en: 'Bring YDC, GP Media, Sports, GP Music and Intercession together, alongside the outreach teams and Community Service, so no ministry works on its own.', km: 'នាំ YDC, GP Media, កីឡា, តន្ត្រី GP និងការអធិស្ឋានអង្វរ ឲ្យធ្វើការរួមគ្នា ជាមួយក្រុមចេញផ្សព្វផ្សាយ និងផ្នែកសេវាកម្មសហគមន៍ ដើម្បីកុំឲ្យកិច្ចការបម្រើណាមួយធ្វើការតែឯង។' },
      { en: 'With the Community Service director, set a plan and strategies each year that catalyse a youth movement: English corners, game nights, sports, worship and media that bring young people to Community Night and into discipleship.', km: 'រួមជាមួយនាយកផ្នែកសេវាកម្មសហគមន៍ រៀបផែនការ និងយុទ្ធសាស្ត្ររៀងរាល់ឆ្នាំ ដែលជំរុញឲ្យមានចលនាយុវជន៖ ក្រុមនិយាយភាសាអង់គ្លេស យប់លេងល្បែង កីឡា ការថ្វាយបង្គំ និងមេឌៀ ដែលនាំយុវជនមកកាន់យប់សហគមន៍ និងចូលក្នុងការបង្ហាត់ជាសិស្ស។' }
    ],
    measures: { en: 'Growing, well-run YDC programmes; consistent, quality media output; active sports programmes; the ministries planning and reaching out together; young people coming to Community Night and moving into discipleship and leadership.', km: 'កម្មវិធី YDC រីកចម្រើន និងដំណើរការបានល្អ; មេឌៀមានគុណភាព និងទៀងទាត់; កម្មវិធីកីឡាសកម្ម; កិច្ចការបម្រើទាំងឡាយរៀបផែនការ និងចេញផ្សព្វផ្សាយរួមគ្នា; យុវជនមកកាន់យប់សហគមន៍ ហើយចូលក្នុងការបង្ហាត់ជាសិស្ស និងការដឹកនាំ។' },
    fit: { work: ['rally', 'help'], gifts: ['t', 'a'], mbti: 'FJ', style: { en: 'Organised, people-focused', km: 'មានសណ្តាប់ធ្នាប់ យកចិត្តទុកដាក់លើមនុស្ស' }, strengths: ['mentor', 'goalsetter', 'voice'] } },
  'Campus Leadership|Leadership Development': { kind: 'director',
    title: { en: 'Director of Leadership Development', km: 'នាយកការអភិវឌ្ឍថ្នាក់ដឹកនាំ' },
    purpose: { en: 'Train and send leaders and missionaries, and strengthen the wider church in Cambodia.', km: 'បណ្តុះបណ្តាល និងចាត់បញ្ជូនអ្នកដឹកនាំ និងបេសកជន ហើយពង្រឹងក្រុមជំនុំទូទាំងប្រទេសកម្ពុជា។' },
    oversees: { en: 'All YWAM training schools (DTS and second-level schools), Evangelism, Church Partnerships and Community Night.', km: 'សាលាបណ្តុះបណ្តាលទាំងអស់របស់ YWAM (DTS និងសាលាកម្រិតទីពីរ) ការប្រកាសដំណឹងល្អ ភាពជាដៃគូជាមួយក្រុមជំនុំ និងយប់សហគមន៍។' },
    resp: [
      { en: 'Plan the yearly school calendar and make sure every school is staffed, run well and meets YWAM and University of the Nations standards.', km: 'រៀបប្រតិទិនសាលាប្រចាំឆ្នាំ ហើយធ្វើឲ្យប្រាកដថា សាលានីមួយៗមានបុគ្គលិកគ្រប់គ្រាន់ ដំណើរការបានល្អ និងបំពេញតាមស្តង់ដាររបស់ YWAM និង University of the Nations។' },
      { en: 'Recruit students and build a pipeline from schools into staff and leadership.', km: 'ជ្រើសរើសសិស្ស ហើយបង្កើតផ្លូវពីសាលាទៅកាន់ការធ្វើជាបុគ្គលិក និងអ្នកដឹកនាំ។' },
      { en: 'Lead evangelism strategy and outreach, including school outreach phases.', km: 'ដឹកនាំយុទ្ធសាស្ត្រប្រកាសដំណឹងល្អ និងការចេញផ្សព្វផ្សាយ រួមទាំងវគ្គចេញបេសកកម្មរបស់សាលា។' },
      { en: 'Build and maintain partnerships with local churches and movements, including national initiatives.', km: 'បង្កើត និងរក្សាភាពជាដៃគូជាមួយក្រុមជំនុំមូលដ្ឋាន និងចលនានានា រួមទាំងគំនិតផ្តួចផ្តើមថ្នាក់ជាតិ។' },
      { en: 'Train school leaders and staff in teaching, small groups and pastoral care.', km: 'បង្ហាត់អ្នកដឹកនាំ និងបុគ្គលិកសាលាអំពីការបង្រៀន ក្រុមតូច និងការមើលថែខាងវិញ្ញាណ។' }
    ],
    measures: { en: 'Number and quality of students trained; graduates joining staff or going into missions; strong church partnerships; fruitful evangelism.', km: 'ចំនួន និងគុណភាពនៃសិស្សដែលបានបណ្តុះបណ្តាល; អ្នកបញ្ចប់ការសិក្សាចូលធ្វើជាបុគ្គលិក ឬចេញទៅធ្វើបេសកកម្ម; ភាពជាដៃគូជាមួយក្រុមជំនុំរឹងមាំ; ការប្រកាសដំណឹងល្អបង្កើតផលផ្លែ។' },
    fit: { work: ['dream', 'plan'], gifts: ['a', 't'], mbti: 'NJ', style: { en: 'Big-picture, strategic', km: 'មើលឃើញរូបភាពធំ គិតជាយុទ្ធសាស្ត្រ' }, strengths: ['pathfinder', 'mentor', 'voice'] } },
  'Campus Leadership|Skills Training': { kind: 'director',
    title: { en: 'Director of Skills Training', km: 'នាយកការបណ្តុះបណ្តាលជំនាញ' },
    purpose: { en: 'Keep the campus running well while giving Cambodians practical, job-ready skills.', km: 'ធ្វើឲ្យមូលដ្ឋានដំណើរការបានល្អ ព្រមទាំងផ្តល់ជំនាញជាក់ស្តែងដល់ជនជាតិខ្មែរ ដែលអាចយកទៅរកការងារធ្វើបាន។' },
    oversees: { en: 'Culinary (the kitchen), Hospitality, Finances (accounting), Technical, HR and Admin.', km: 'ការចម្អិនអាហារ (ផ្ទះបាយ) បដិសណ្ឋារកិច្ច ហិរញ្ញវត្ថុ (គណនេយ្យ) បច្ចេកទេស ធនធានមនុស្ស និងរដ្ឋបាល។' },
    resp: [
      { en: 'Make sure the kitchen serves safe, good food on budget for staff, students and guests.', km: 'ធ្វើឲ្យប្រាកដថា ផ្ទះបាយផ្តល់អាហារដែលមានសុវត្ថិភាព និងឆ្ងាញ់ ក្នុងរង្វង់ថវិកា សម្រាប់បុគ្គលិក សិស្ស និងភ្ញៀវ។' },
      { en: 'Lead hospitality, including guest housing, bookings and welcome.', km: 'ដឹកនាំបដិសណ្ឋារកិច្ច រួមទាំងកន្លែងស្នាក់នៅរបស់ភ្ញៀវ ការកក់ និងការទទួលស្វាគមន៍។' },
      { en: 'Work with accounting to keep finances accurate, transparent and compliant with NGO requirements.', km: 'ធ្វើការជាមួយផ្នែកគណនេយ្យ ដើម្បីឲ្យហិរញ្ញវត្ថុត្រឹមត្រូវ មានតម្លាភាព និងស្របតាមលក្ខខណ្ឌសម្រាប់ NGO។' },
      { en: 'Oversee the technical team in maintaining buildings, equipment and utilities, with a planned maintenance schedule.', km: 'មើលការខុសត្រូវលើក្រុមបច្ចេកទេសក្នុងការថែទាំអគារ ឧបករណ៍ និងទឹកភ្លើង ដោយមានកាលវិភាគថែទាំដែលរៀបទុកជាមុន។' },
      { en: 'Turn each area into a training ground, so staff gain skills and certificates they can use for life.', km: 'ប្រែក្លាយផ្នែកនីមួយៗឲ្យទៅជាកន្លែងហ្វឹកហាត់ ដើម្បីឲ្យបុគ្គលិកទទួលបានជំនាញ និងវិញ្ញាបនបត្រដែលអាចប្រើបានពេញមួយជីវិត។' }
    ],
    measures: { en: 'Campus clean, safe and well maintained; finances in order and reported on time; good guest feedback; staff growing in practical skills.', km: 'មូលដ្ឋានស្អាត មានសុវត្ថិភាព និងបានថែទាំល្អ; ហិរញ្ញវត្ថុមានរបៀបរៀបរយ និងរាយការណ៍ទាន់ពេល; ភ្ញៀវផ្តល់មតិល្អ; បុគ្គលិករីកចម្រើនខាងជំនាញជាក់ស្តែង។' },
    fit: { work: ['plan', 'finish'], gifts: ['a'], mbti: 'SJ', style: { en: 'Practical, organised', km: 'ជាក់ស្តែង មានសណ្តាប់ធ្នាប់' }, strengths: ['orderly', 'coordinator', 'solver'] } },

  /* ---------------- Community Service ---------------- */
  'Community Service|Cafe': { kind: 'leader',
    title: { en: 'Cafe Manager', km: 'អ្នកគ្រប់គ្រងហាងកាហ្វេ' },
    resp: [
      { en: 'Run daily cafe operations: menu, stock, staff rotas, cleanliness and customer service.', km: 'ដំណើរការការងារប្រចាំថ្ងៃរបស់ហាងកាហ្វេ៖ ម៉ឺនុយ ស្តុក តារាងវេនបុគ្គលិក អនាម័យ និងការបម្រើអតិថិជន។' },
      { en: 'Keep the cafe financially sustainable, with monthly sales and cost reports.', km: 'ធ្វើឲ្យហាងកាហ្វេទ្រទ្រង់ខ្លួនឯងបានខាងហិរញ្ញវត្ថុ ដោយមានរបាយការណ៍លក់ និងចំណាយប្រចាំខែ។' },
      { en: 'Train Cambodian staff in barista, food and business skills.', km: 'បង្ហាត់បុគ្គលិកខ្មែរអំពីជំនាញឆុងកាហ្វេ ធ្វើម្ហូប និងអាជីវកម្ម។' },
      { en: 'Make the cafe a welcoming place for relationships and witness.', km: 'ធ្វើឲ្យហាងកាហ្វេជាកន្លែងកក់ក្តៅ សម្រាប់បង្កើតទំនាក់ទំនង និងធ្វើបន្ទាល់។' }
    ],
    fit: { work: ['help', 'finish'], gifts: ['e'], mbti: 'ES', style: { en: 'Outgoing, practical', km: 'រួសរាយ ជាក់ស្តែង' }, strengths: ['welcomer', 'goalsetter', 'orderly'] } },
  'Community Service|Outreach Teams': { kind: 'leader',
    title: { en: 'Teams Ministry Leader', km: 'អ្នកដឹកនាំកិច្ចការបម្រើផ្នែកក្រុម' },
    resp: [
      { en: 'Handle enquiries from visiting outreach teams and plan their schedules.', km: 'ឆ្លើយតបសំណួររបស់ក្រុមចេញផ្សព្វផ្សាយដែលចង់មក ហើយរៀបកាលវិភាគឲ្យពួកគេ។' },
      { en: 'Arrange housing, transport, meals, translators and ministry placements.', km: 'រៀបចំកន្លែងស្នាក់នៅ ការធ្វើដំណើរ អាហារ អ្នកបកប្រែ និងកន្លែងដែលក្រុមនឹងទៅបម្រើ។' },
      { en: 'Brief teams on culture, safety and child protection, and debrief them at the end.', km: 'ពន្យល់ក្រុមអំពីវប្បធម៌ សុវត្ថិភាព និងការការពារកុមារ ហើយជួបពិភាក្សាសង្ខេបជាមួយពួកគេនៅពេលចប់។' },
      { en: 'Follow up with team leaders to build lasting partnerships.', km: 'បន្តទាក់ទងជាមួយអ្នកដឹកនាំក្រុម ដើម្បីបង្កើតភាពជាដៃគូយូរអង្វែង។' }
    ],
    fit: { work: ['plan', 'help'], gifts: ['s'], mbti: 'FJ', style: { en: 'Organised, people-focused', km: 'មានសណ្តាប់ធ្នាប់ យកចិត្តទុកដាក់លើមនុស្ស' }, strengths: ['goalsetter', 'welcomer', 'careful'] } },
  'Community Service|GP Education': { kind: 'leader', draft: true,
    title: { en: 'GP Education Leader', km: 'អ្នកដឹកនាំ GP Education' },
    resp: [
      { en: 'Run the school day to day: timetable, teachers, classrooms and safety.', km: 'ដំណើរការសាលាប្រចាំថ្ងៃ៖ កាលវិភាគ គ្រូ ថ្នាក់រៀន និងសុវត្ថិភាព។' },
      { en: 'Handle enrolment, attendance, fees and progress reports, and keep in touch with families.', km: 'ចាត់ចែងការចុះឈ្មោះ វត្តមាន ថ្លៃសិក្សា និងរបាយការណ៍លទ្ធផលសិក្សា ហើយទាក់ទងជាមួយគ្រួសារជាប្រចាំ។' },
      { en: 'Recruit, train and support teachers, with child protection checks for all.', km: 'ជ្រើសរើស បណ្តុះបណ្តាល និងគាំទ្រគ្រូ ដោយមានការត្រួតពិនិត្យផ្នែកការពារកុមារសម្រាប់គ្រប់គ្នា។' },
      { en: 'Connect students and families to discipleship and a local church.', km: 'ភ្ជាប់សិស្ស និងគ្រួសារទៅនឹងការបង្ហាត់បង្រៀនជាសិស្ស និងក្រុមជំនុំមូលដ្ឋាន។' }
    ],
    fit: { work: ['help', 'finish'], gifts: ['t'], mbti: 'SJ', style: { en: 'Organised, practical', km: 'មានសណ្តាប់ធ្នាប់ ជាក់ស្តែង' }, strengths: ['mentor', 'orderly', 'dependable'] } },

  /* ---------------- Youth Education ---------------- */
  'Youth Education|YDC': { kind: 'leader',
    title: { en: 'YDC Coordinator', km: 'អ្នកសម្របសម្រួល YDC' },
    resp: [
      { en: 'Run YDC programmes, including after-school English, with a clear timetable and curriculum.', km: 'ដំណើរការកម្មវិធីរបស់ YDC រួមទាំងថ្នាក់ភាសាអង់គ្លេសក្រោយម៉ោងសាលា ដោយមានកាលវិភាគ និងកម្មវិធីសិក្សាច្បាស់លាស់។' },
      { en: 'Handle enrolment, fees, attendance and progress reports.', km: 'ចាត់ចែងការចុះឈ្មោះ ថ្លៃសិក្សា វត្តមាន និងរបាយការណ៍លទ្ធផលសិក្សា។' },
      { en: 'Recruit, train and support teachers.', km: 'ជ្រើសរើស បណ្តុះបណ្តាល និងគាំទ្រគ្រូ។' },
      { en: 'Keep in touch with parents and connect students to discipleship.', km: 'ទាក់ទងជាមួយឪពុកម្តាយជាប្រចាំ ហើយភ្ជាប់សិស្សទៅនឹងការបង្ហាត់បង្រៀនជាសិស្ស។' }
    ],
    fit: { work: ['rally', 'help'], gifts: ['t'], mbti: 'SJ', style: { en: 'Organised, practical', km: 'មានសណ្តាប់ធ្នាប់ ជាក់ស្តែង' }, strengths: ['mentor', 'orderly', 'dependable'] } },
  'Youth Education|GP Media': { kind: 'leader',
    title: { en: 'Media Leader', km: 'អ្នកដឹកនាំផ្នែកមេឌៀ' },
    resp: [
      { en: 'Produce photos, video and social content that tells the YWAM GP story.', km: 'ផលិតរូបថត វីដេអូ និងមាតិកាសម្រាប់បណ្តាញសង្គម ដែលនិទានរឿងរបស់ YWAM GP។' },
      { en: 'Serve every department with promotion for schools, events and programmes.', km: 'បម្រើគ្រប់នាយកដ្ឋាន ដោយជួយផ្សព្វផ្សាយសាលា ព្រឹត្តិការណ៍ និងកម្មវិធីនានា។' },
      { en: 'Look after media equipment and keep files organised.', km: 'ថែរក្សាឧបករណ៍មេឌៀ ហើយរៀបចំឯកសារឲ្យមានរបៀប។' },
      { en: 'Train Cambodian media staff, including in AI tools.', km: 'បង្ហាត់បុគ្គលិកមេឌៀជនជាតិខ្មែរ រួមទាំងការប្រើឧបករណ៍ AI។' }
    ],
    fit: { work: ['dream', 'finish'], gifts: ['p', 'e'], mbti: 'NP', style: { en: 'Creative, flexible', km: 'ច្នៃប្រឌិត បត់បែន' }, strengths: ['inventor', 'voice', 'solver'] } },
  'Youth Education|Sports': { kind: 'leader',
    title: { en: 'Sports Ministry Leader', km: 'អ្នកដឹកនាំកិច្ចការបម្រើផ្នែកកីឡា' },
    resp: [
      { en: 'Run regular sports programmes and tournaments for young people.', km: 'ដំណើរការកម្មវិធីកីឡា និងការប្រកួតជាប្រចាំសម្រាប់យុវជន។' },
      { en: 'Use sport as a bridge to relationships, mentoring and the gospel.', km: 'ប្រើកីឡាជាស្ពានទៅរកទំនាក់ទំនង ការណែនាំ និងដំណឹងល្អ។' },
      { en: 'Recruit and train coaches, and keep equipment safe and in good condition.', km: 'ជ្រើសរើស និងបង្ហាត់គ្រូបង្វឹក ហើយរក្សាឧបករណ៍ឲ្យមានសុវត្ថិភាព និងនៅល្អ។' },
      { en: 'Partner with schools and local churches for events.', km: 'សហការជាមួយសាលារៀន និងក្រុមជំនុំមូលដ្ឋាន ដើម្បីរៀបចំព្រឹត្តិការណ៍។' }
    ],
    fit: { work: ['rally', 'help'], gifts: ['e'], mbti: 'ES', style: { en: 'Outgoing, active', km: 'រួសរាយ សកម្ម' }, strengths: ['hardworker', 'mentor', 'coordinator'] } },
  'Youth Education|Worship': { kind: 'leader', draft: true,
    title: { en: 'Worship Leader', km: 'អ្នកដឹកនាំការថ្វាយបង្គំ' },
    resp: [
      { en: 'Lead and plan worship for the base’s gatherings, with a rota everyone can see.', km: 'ដឹកនាំ និងរៀបចំការថ្វាយបង្គំសម្រាប់ការជួបជុំរបស់មូលដ្ឋាន ដោយមានតារាងវេនដែលគ្រប់គ្នាអាចមើលឃើញ។' },
      { en: 'Train worship leaders and musicians, and raise up Cambodian worship leaders.', km: 'បង្ហាត់អ្នកដឹកនាំថ្វាយបង្គំ និងអ្នកលេងភ្លេង ហើយបណ្តុះអ្នកដឹកនាំថ្វាយបង្គំជនជាតិខ្មែរ។' },
      { en: 'Look after the instruments and sound equipment.', km: 'ថែរក្សាឧបករណ៍ភ្លេង និងឧបករណ៍សំឡេង។' },
      { en: 'Keep worship rooted in prayer and in the life of the base.', km: 'ធ្វើឲ្យការថ្វាយបង្គំចាក់ឫសក្នុងការអធិស្ឋាន និងក្នុងជីវិតរស់នៅរបស់មូលដ្ឋាន។' }
    ],
    fit: { work: ['dream', 'rally'], gifts: ['p', 's'], mbti: 'NF', style: { en: 'Creative, people-focused', km: 'ច្នៃប្រឌិត យកចិត្តទុកដាក់លើមនុស្ស' }, strengths: ['inventor', 'mentor', 'valuesdriven'] } },
  'Youth Education|Intercession': { kind: 'leader', draft: true,
    title: { en: 'Intercession Leader', km: 'អ្នកដឹកនាំការអធិស្ឋានអង្វរករ' },
    resp: [
      { en: 'Lead regular prayer and intercession for the base, its ministries and Cambodia.', km: 'ដឹកនាំការអធិស្ឋាន និងអធិស្ឋានអង្វរករជាប្រចាំ សម្រាប់មូលដ្ឋាន កិច្ចការបម្រើរបស់មូលដ្ឋាន និងប្រទេសកម្ពុជា។' },
      { en: 'Plan the base’s prayer days and fasts, and gather prayer needs from every department.', km: 'រៀបចំថ្ងៃអធិស្ឋាន និងការតមអាហាររបស់មូលដ្ឋាន ហើយប្រមូលសំណូមពរអធិស្ឋានពីគ្រប់នាយកដ្ឋាន។' },
      { en: 'Train staff and students to pray and to listen to God.', km: 'បង្ហាត់បុគ្គលិក និងសិស្សឲ្យចេះអធិស្ឋាន និងស្តាប់ព្រះ។' },
      { en: 'Keep a simple record of what we prayed for and what God answered.', km: 'កត់ត្រាទុកឲ្យសាមញ្ញនូវអ្វីដែលយើងបានអធិស្ឋាន និងអ្វីដែលព្រះបានឆ្លើយតប។' }
    ],
    fit: { work: ['weigh', 'help'], gifts: ['p', 's'], mbti: 'NF', style: { en: 'Reflective, people-focused', km: 'ចូលចិត្តគិតពិចារណា យកចិត្តទុកដាក់លើមនុស្ស' }, strengths: ['valuesdriven', 'deepthinker', 'comforter'] } },

  /* ---------------- Leadership Development ---------------- */
  'Leadership Development|GPDTS': { kind: 'leader',
    title: { en: 'Training Schools Coordinator', km: 'អ្នកសម្របសម្រួលសាលាបណ្តុះបណ្តាល' },
    resp: [
      { en: 'Coordinate the yearly calendar of YWAM schools (DTS and second-level schools).', km: 'សម្របសម្រួលប្រតិទិនប្រចាំឆ្នាំនៃសាលារបស់ YWAM (DTS និងសាលាកម្រិតទីពីរ)។' },
      { en: 'Support school leaders with staffing, speakers, budgets and registration.', km: 'ជួយអ្នកដឹកនាំសាលាក្នុងការរកបុគ្គលិក អ្នកអធិប្បាយ ថវិកា និងការចុះឈ្មោះ។' },
      { en: 'Make sure schools meet YWAM and University of the Nations standards and records.', km: 'ធ្វើឲ្យប្រាកដថា សាលានានាបំពេញតាមស្តង់ដារ និងការកត់ត្រារបស់ YWAM និង University of the Nations។' },
      { en: 'Track graduates and invite them into staff and leadership.', km: 'តាមដានអ្នកបញ្ចប់ការសិក្សា ហើយអញ្ជើញពួកគេឲ្យមកធ្វើជាបុគ្គលិក និងអ្នកដឹកនាំ។' }
    ],
    fit: { work: ['plan', 'finish'], gifts: ['t', 'a'], mbti: 'J', style: { en: 'Organised, structured', km: 'មានសណ្តាប់ធ្នាប់ មានរបៀបរបប' }, strengths: ['orderly', 'goalsetter', 'mentor'] } },
  /* the EV leader (Dec 2026, Andrew): evangelism first — "a big part of what we do here at the base … especially when teams come" —
     and the go-between of our ministries, the local ones outside, and the teams coordinator, building each team's outreach schedule */
  'Leadership Development|Evangelism': { kind: 'leader',
    title: { en: 'EV Leader (Evangelism)', km: 'អ្នកដឹកនាំ EV (ការប្រកាសដំណឹងល្អ)' },
    resp: [
      { en: 'Put evangelism first: plan and lead sharing the gospel on and off the base, week by week — above all when teams are here.', km: 'ដាក់ការប្រកាសដំណឹងល្អជាអាទិភាព៖ រៀបផែនការ និងដឹកនាំការចែកចាយដំណឹងល្អ ទាំងក្នុង និងក្រៅមូលដ្ឋាន ជារៀងរាល់សប្តាហ៍ — ជាពិសេសនៅពេលក្រុមមកដល់។' },
      { en: 'Coordinate our base ministries and the local ministries outside the base, so teams and staff know where they can serve and share the gospel.', km: 'សម្របសម្រួលកិច្ចការបម្រើរបស់មូលដ្ឋាន និងកិច្ចការបម្រើក្នុងតំបន់នៅក្រៅមូលដ្ឋាន ដើម្បីឲ្យក្រុម និងបុគ្គលិកដឹងថា ពួកគេអាចបម្រើ និងចែកចាយដំណឹងល្អនៅកន្លែងណា។' },
      { en: 'Be the bridge between the inside and outside ministries: help the outreach teams coordinator talk with the ministry leaders on the base and outside it, ask them to host teams — teaching at the schools and more — and confirm the days.', km: 'ធ្វើជាស្ពានរវាងកិច្ចការបម្រើខាងក្នុង និងខាងក្រៅ៖ ជួយអ្នកសម្របសម្រួលក្រុមចេញផ្សព្វផ្សាយ ក្នុងការនិយាយជាមួយអ្នកដឹកនាំកិច្ចការបម្រើនៅក្នុង និងក្រៅមូលដ្ឋាន ស្នើសុំឲ្យពួកគេទទួលក្រុម — បង្រៀននៅសាលា និងច្រើនទៀត — ហើយបញ្ជាក់ថ្ងៃ។' },
      { en: 'Book transport for teams going to and from the ministries, and let each team know.', km: 'កក់ការដឹកជញ្ជូនសម្រាប់ក្រុមដែលទៅ និងមកពីកិច្ចការបម្រើនានា ហើយប្រាប់ក្រុមនីមួយៗ។' },
      { en: 'Lead evangelism with our campus staff team as well as the outreach teams.', km: 'ដឹកនាំការប្រកាសដំណឹងល្អជាមួយក្រុមបុគ្គលិកមូលដ្ឋានរបស់យើង ក៏ដូចជាក្រុមចេញផ្សព្វផ្សាយ។' },
      { en: 'Work with the teams coordinator to build each team’s outreach schedule once they arrive, and keep it up to date.', km: 'ធ្វើការជាមួយអ្នកសម្របសម្រួលក្រុម ដើម្បីរៀបចំកាលវិភាគផ្សព្វផ្សាយរបស់ក្រុមនីមួយៗ នៅពេលពួកគេមកដល់ ហើយធ្វើបច្ចុប្បន្នភាពជានិច្ច។' },
      { en: 'Mobilise the outreach teams, the schools and every ministry for local outreach: parks, high schools and colleges, English corners and local churches.', km: 'កៀរគរក្រុមចេញផ្សព្វផ្សាយ សាលានានា និងកិច្ចការបម្រើទាំងអស់ សម្រាប់ការចេញផ្សព្វផ្សាយក្នុងតំបន់៖ សួនច្បារ វិទ្យាល័យ និងមហាវិទ្យាល័យ ក្រុមនិយាយភាសាអង់គ្លេស និងក្រុមជំនុំក្នុងតំបន់។' },
      { en: 'Train staff, students and teams to share the gospel well in the Khmer context.', km: 'បង្ហាត់បុគ្គលិក សិស្ស និងក្រុម ឲ្យចេះចែកចាយដំណឹងល្អបានល្អ ក្នុងបរិបទខ្មែរ។' },
      { en: 'Make sure the people we meet are followed up: invited to Community Night and connected to a local church.', km: 'ធ្វើឲ្យប្រាកដថា មនុស្សដែលយើងជួបមានអ្នកតាមដានបន្ត៖ អញ្ជើញពួកគេមកយប់សហគមន៍ និងភ្ជាប់ពួកគេទៅក្រុមជំនុំមូលដ្ឋាន។' }
    ],
    fit: { work: ['rally', 'dream'], gifts: ['e'], mbti: 'E', style: { en: 'Outgoing', km: 'រួសរាយ' }, strengths: ['confident', 'voice', 'starter'] } },
  'Leadership Development|Church Partnerships': { kind: 'leader',
    title: { en: 'Church Partnerships Leader', km: 'អ្នកដឹកនាំភាពជាដៃគូជាមួយក្រុមជំនុំ' },
    resp: [
      { en: 'Build and keep relationships with local churches, pastors and networks.', km: 'បង្កើត និងរក្សាទំនាក់ទំនងជាមួយក្រុមជំនុំមូលដ្ឋាន គ្រូគង្វាល និងបណ្តាញនានា។' },
      { en: 'Connect churches to training, outreach teams and joint projects.', km: 'ភ្ជាប់ក្រុមជំនុំទៅនឹងការបណ្តុះបណ្តាល ក្រុមចេញផ្សព្វផ្សាយ និងគម្រោងធ្វើរួមគ្នា។' },
      { en: 'Represent the campus in national initiatives and church gatherings.', km: 'តំណាងឲ្យមូលដ្ឋានក្នុងគំនិតផ្តួចផ្តើមថ្នាក់ជាតិ និងការជួបជុំរបស់ក្រុមជំនុំ។' },
      { en: 'Keep a simple record of partner churches and shared activities.', km: 'កត់ត្រាទុកឲ្យសាមញ្ញអំពីក្រុមជំនុំដែលជាដៃគូ និងសកម្មភាពដែលធ្វើរួមគ្នា។' }
    ],
    fit: { work: ['rally', 'help'], gifts: ['a', 's'], mbti: 'EF', style: { en: 'Outgoing, relational', km: 'រួសរាយ ពូកែទំនាក់ទំនង' }, strengths: ['friendmaker', 'peacemaker', 'weaver'] } },
  'Leadership Development|Community Night': { kind: 'leader', draft: true,
    title: { en: 'Community Night Leader', km: 'អ្នកដឹកនាំយប់សហគមន៍' },
    resp: [
      { en: 'Plan each Community Night: worship, the speaker, the MC and the food.', km: 'រៀបចំយប់សហគមន៍នីមួយៗ៖ ការថ្វាយបង្គំ អ្នកអធិប្បាយ ពិធីករ និងអាហារ។' },
      { en: 'Keep the rota so everyone knows their part ahead of time.', km: 'រៀបតារាងវេន ដើម្បីឲ្យគ្រប់គ្នាដឹងពីភារកិច្ចរបស់ខ្លួនជាមុន។' },
      { en: 'Welcome guests and help newcomers connect with people and a church.', km: 'ទទួលស្វាគមន៍ភ្ញៀវ ហើយជួយអ្នកមកថ្មីឲ្យស្គាល់គ្នា និងភ្ជាប់ទៅក្រុមជំនុំ។' },
      { en: 'Gather the night’s stories and numbers for the base.', km: 'ប្រមូលរឿងរ៉ាវ និងតួលេខនៃយប់នោះជូនមូលដ្ឋាន។' },
      { en: 'Help every ministry, school and outreach team invite people, and see who each one brought.', km: 'ជួយកិច្ចការបម្រើ សាលា និងក្រុមចេញផ្សព្វផ្សាយនីមួយៗ ឲ្យអញ្ជើញមនុស្ស ហើយមើលថា ពួកគេម្នាក់ៗបាននាំអ្នកណាមក។' }
    ],
    fit: { work: ['plan', 'rally'], gifts: ['e', 's'], mbti: 'EF', style: { en: 'Outgoing, people-focused', km: 'រួសរាយ យកចិត្តទុកដាក់លើមនុស្ស' }, strengths: ['welcomer', 'coordinator', 'optimist'] } },

  /* ---------------- Skills Training ---------------- */
  'Skills Training|Culinary': { kind: 'leader',
    title: { en: 'Kitchen Manager', km: 'អ្នកគ្រប់គ្រងផ្ទះបាយ' },
    resp: [
      { en: 'Plan menus and cook safe, healthy meals for staff, students and guests on budget.', km: 'រៀបម៉ឺនុយ ហើយចម្អិនអាហារដែលមានសុវត្ថិភាព និងល្អសម្រាប់សុខភាព ជូនបុគ្គលិក សិស្ស និងភ្ញៀវ ក្នុងរង្វង់ថវិកា។' },
      { en: 'Manage food buying, stock and kitchen hygiene.', km: 'គ្រប់គ្រងការទិញម្ហូបអាហារ ស្តុក និងអនាម័យផ្ទះបាយ។' },
      { en: 'Train kitchen staff in cooking, food safety and cost control.', km: 'បង្ហាត់បុគ្គលិកផ្ទះបាយអំពីការចម្អិនអាហារ សុវត្ថិភាពម្ហូបអាហារ និងការគ្រប់គ្រងចំណាយ។' }
    ],
    fit: { work: ['plan', 'finish'], gifts: ['s'], mbti: 'SJ', style: { en: 'Practical, organised', km: 'ជាក់ស្តែង មានសណ្តាប់ធ្នាប់' }, strengths: ['hardworker', 'goalsetter', 'careful'] } },
  'Skills Training|Hospitality': { kind: 'leader',
    title: { en: 'Hospitality Leader', km: 'អ្នកដឹកនាំបដិសណ្ឋារកិច្ច' },
    resp: [
      { en: 'Manage guest rooms, bookings, check-in and cleaning.', km: 'គ្រប់គ្រងបន្ទប់ភ្ញៀវ ការកក់ ការទទួលភ្ញៀវចូលស្នាក់នៅ និងការសម្អាត។' },
      { en: 'Welcome guests and teams and make sure their needs are met.', km: 'ទទួលស្វាគមន៍ភ្ញៀវ និងក្រុម ហើយធ្វើឲ្យប្រាកដថា ពួកគេមានអ្វីដែលត្រូវការ។' },
      { en: 'Train staff in hospitality skills and service.', km: 'បង្ហាត់បុគ្គលិកអំពីជំនាញបដិសណ្ឋារកិច្ច និងការបម្រើភ្ញៀវ។' }
    ],
    fit: { work: ['help', 'finish'], gifts: ['s'], mbti: 'SF', style: { en: 'People-focused, practical', km: 'យកចិត្តទុកដាក់លើមនុស្ស ជាក់ស្តែង' }, strengths: ['welcomer', 'hardworker', 'careful'] } },
  'Skills Training|Finances': { kind: 'leader',
    title: { en: 'Accountant', km: 'គណនេយ្យករ' },
    resp: [
      { en: 'Record all income and spending accurately and on time.', km: 'កត់ត្រាចំណូល និងចំណាយទាំងអស់ឲ្យត្រឹមត្រូវ និងទាន់ពេល។' },
      { en: 'Prepare monthly financial reports for the campus directors.', km: 'រៀបចំរបាយការណ៍ហិរញ្ញវត្ថុប្រចាំខែជូននាយកមូលដ្ឋាន។' },
      { en: 'Keep the campus compliant with NGO and tax requirements, and support audits.', km: 'ធ្វើឲ្យមូលដ្ឋានគោរពតាមលក្ខខណ្ឌសម្រាប់ NGO និងពន្ធដារ ហើយជួយក្នុងពេលធ្វើសវនកម្ម។' },
      { en: 'Train department leaders to manage their budgets.', km: 'បង្ហាត់អ្នកដឹកនាំនាយកដ្ឋានឲ្យចេះគ្រប់គ្រងថវិការបស់ខ្លួន។' }
    ],
    fit: { work: ['weigh', 'finish'], gifts: ['t'], mbti: 'STJ', style: { en: 'Detailed, structured', km: 'ល្អិតល្អន់ មានរបៀបរបប' }, strengths: ['careful', 'valuesdriven', 'factfinder'] } },
  'Skills Training|Technical': { kind: 'leader',
    title: { en: 'Technical Team Leader', km: 'អ្នកដឹកនាំក្រុមបច្ចេកទេស' },
    resp: [
      { en: 'Oversee facility management: buildings, power, water, internet and equipment.', km: 'មើលការខុសត្រូវលើការគ្រប់គ្រងទីកន្លែង៖ អគារ ភ្លើង ទឹក អ៊ីនធឺណិត និងឧបករណ៍។' },
      { en: 'Run a planned maintenance schedule and respond quickly to repairs.', km: 'អនុវត្តកាលវិភាគថែទាំដែលរៀបទុកជាមុន ហើយជួសជុលឲ្យបានរហ័សពេលមានអ្វីខូច។' },
      { en: 'Lead and train technicians in practical trade skills.', km: 'ដឹកនាំ និងបង្ហាត់ជាងអំពីជំនាញវិជ្ជាជីវៈជាក់ស្តែង។' },
      { en: 'Keep the campus safe, secure and well presented.', km: 'ធ្វើឲ្យមូលដ្ឋានមានសុវត្ថិភាព សន្តិសុខ និងមើលទៅស្អាតរៀបរយ។' }
    ],
    fit: { work: ['help', 'finish'], gifts: ['a', 's'], mbti: 'ST', style: { en: 'Practical, hands-on', km: 'ជាក់ស្តែង ចូលចិត្តធ្វើដោយដៃផ្ទាល់' }, strengths: ['solver', 'hardworker', 'dependable'] } },
  'Skills Training|HR': { kind: 'leader', draft: true,
    title: { en: 'HR Leader', km: 'អ្នកដឹកនាំផ្នែកធនធានមនុស្ស' },
    resp: [
      { en: 'Keep every staff member’s contract, papers and start dates up to date.', km: 'ធ្វើឲ្យកិច្ចសន្យា ឯកសារ និងថ្ងៃចាប់ផ្តើមការងាររបស់បុគ្គលិកម្នាក់ៗទាន់សម័យជានិច្ច។' },
      { en: 'Welcome new staff and walk them through their first 30 days.', km: 'ទទួលស្វាគមន៍បុគ្គលិកថ្មី ហើយដើរជាមួយពួកគេក្នុង ៣០ ថ្ងៃដំបូង។' },
      { en: 'Follow up on potential staff and volunteers until they arrive.', km: 'បន្តទាក់ទងជាមួយអ្នកដែលអាចនឹងមកធ្វើជាបុគ្គលិក និងអ្នកស្ម័គ្រចិត្ត រហូតដល់ពួកគេមកដល់។' },
      { en: 'Keep personal information private and safe.', km: 'រក្សាព័ត៌មានផ្ទាល់ខ្លួនជាការសម្ងាត់ និងមានសុវត្ថិភាព។' }
    ],
    fit: { work: ['weigh', 'help'], gifts: ['s', 't'], mbti: 'SJ', style: { en: 'Organised, caring', km: 'មានសណ្តាប់ធ្នាប់ ចេះយកចិត្តទុកដាក់' }, strengths: ['careful', 'dependable', 'welcomer'] } },
  'Skills Training|Admin': { kind: 'leader', draft: true,
    title: { en: 'Admin Leader', km: 'អ្នកដឹកនាំផ្នែករដ្ឋបាល' },
    resp: [
      { en: 'Keep the base’s records, documents and calendar in order.', km: 'រៀបចំកំណត់ត្រា ឯកសារ និងប្រតិទិនរបស់មូលដ្ឋានឲ្យមានរបៀប។' },
      { en: 'Handle visas, letters and paperwork with the right offices.', km: 'ចាត់ចែងទិដ្ឋាការ លិខិត និងឯកសារផ្សេងៗជាមួយការិយាល័យដែលពាក់ព័ន្ធ។' },
      { en: 'Help every department with the admin that keeps their ministry running.', km: 'ជួយគ្រប់នាយកដ្ឋានលើការងាររដ្ឋបាល ដែលធ្វើឲ្យកិច្ចការបម្រើរបស់ពួកគេដំណើរការបាន។' },
      { en: 'Train Cambodian staff in office and admin skills.', km: 'បង្ហាត់បុគ្គលិកខ្មែរអំពីជំនាញការិយាល័យ និងរដ្ឋបាល។' }
    ],
    fit: { work: ['plan', 'finish'], gifts: ['t'], mbti: 'SJ', style: { en: 'Detailed, organised', km: 'ល្អិតល្អន់ មានសណ្តាប់ធ្នាប់' }, strengths: ['orderly', 'careful', 'dependable'] } }
};

/* Several ministries share a description: the community schools, and the training schools besides GPDTS. */
(function () {
  var school = GP_JOBS['Community Service|GP Education'];
  ['Ponlork School', 'LTN', 'Sry Noi'].forEach(function (m) {
    GP_JOBS['Community Service|' + m] = Object.assign({}, school, { title: { en: m + ' Leader', km: 'អ្នកដឹកនាំ ' + m } });
  });
  var dts = GP_JOBS['Leadership Development|GPDTS'];
  GP_JOBS['Leadership Development|DTS'] = dts;
  var lead = { kind: 'leader', draft: true,
    resp: [
      { en: 'Plan the school with its staff: dates, speakers, budget and outreach.', km: 'រៀបផែនការសាលាជាមួយបុគ្គលិករបស់សាលា៖ កាលបរិច្ឆេទ អ្នកអធិប្បាយ ថវិកា និងការចេញបេសកកម្ម។' },
      { en: 'Recruit and follow up applicants, and welcome the students.', km: 'ជ្រើសរើស និងបន្តទាក់ទងជាមួយអ្នកដាក់ពាក្យ ហើយទទួលស្វាគមន៍សិស្ស។' },
      { en: 'Lead the school day to day, with small groups and pastoral care for every student.', km: 'ដឹកនាំសាលាប្រចាំថ្ងៃ ដោយមានក្រុមតូច និងការមើលថែខាងវិញ្ញាណសម្រាប់សិស្សគ្រប់រូប។' },
      { en: 'Keep the school’s records to YWAM and University of the Nations standards.', km: 'រក្សាកំណត់ត្រារបស់សាលាឲ្យស្របតាមស្តង់ដាររបស់ YWAM និង University of the Nations។' },
      { en: 'Invite graduates into staff and leadership.', km: 'អញ្ជើញអ្នកបញ្ចប់ការសិក្សាឲ្យមកធ្វើជាបុគ្គលិក និងអ្នកដឹកនាំ។' }
    ],
    fit: { work: ['plan', 'help'], gifts: ['t', 'a'], mbti: 'J', style: { en: 'Organised, structured', km: 'មានសណ្តាប់ធ្នាប់ មានរបៀបរបប' }, strengths: ['mentor', 'goalsetter', 'voice'] } };
  ['DBS', 'SMS', 'BCS', 'SOMD'].forEach(function (m) {
    GP_JOBS['Leadership Development|' + m] = Object.assign({}, lead, { title: { en: m + ' School Leader', km: 'អ្នកដឹកនាំសាលា ' + m } });
  });
})();

/* The job for a 'Dept|Ministry' key (or a Campus Director seat), or null. */
/* Siem Reap's outreach push (Dec 2026, Uriah): Community Night and Evangelism are in Community Service there, and the
   Community Service director leads the outreach teams in local evangelism. Laid over the shared descriptions for that campus. */
var GP_JOBS_AT = { siemreap: {
  'Campus Leadership|Community Service': {
    purpose: { en: 'Lead the campus’s outreach into the local community — mobilising the outreach teams, the schools and every ministry to win people to Jesus, so the base is a ministry hub for the city.', km: 'ដឹកនាំការចេញផ្សព្វផ្សាយរបស់មូលដ្ឋានទៅក្នុងសហគមន៍ — កៀរគរក្រុមចេញផ្សព្វផ្សាយ សាលានានា និងកិច្ចការបម្រើទាំងអស់ ឲ្យនាំមនុស្សមករកព្រះយេស៊ូវ ដើម្បីឲ្យមូលដ្ឋានក្លាយជាមជ្ឈមណ្ឌលកិច្ចការបម្រើសម្រាប់ទីក្រុង។' },
    oversees: { en: 'Outreach Teams, Evangelism, Community Night, the Cafe and the community schools.', km: 'ក្រុមចេញផ្សព្វផ្សាយ ការប្រកាសដំណឹងល្អ យប់សហគមន៍ ហាងកាហ្វេ និងសាលាសហគមន៍។' },
    respFirst: [
      { en: 'Mobilise every visiting outreach team to carry local evangelism with us — parks, high schools and colleges, English corners, game nights and local churches — not only to serve other ministries.', km: 'កៀរគរក្រុមចេញផ្សព្វផ្សាយដែលមកលេងទាំងអស់ ឲ្យរួមគ្នាជាមួយយើងក្នុងការប្រកាសដំណឹងល្អក្នុងតំបន់ — សួនច្បារ វិទ្យាល័យ និងមហាវិទ្យាល័យ ក្រុមនិយាយភាសាអង់គ្លេស យប់លេងល្បែង និងក្រុមជំនុំក្នុងតំបន់ — មិនមែនត្រឹមតែជួយកិច្ចការបម្រើផ្សេងទៀតប៉ុណ្ណោះទេ។' },
      { en: 'Lead Evangelism and Community Night as the base’s outreach engine, with the DTS, DBS, BCS and SMS joining in.', km: 'ដឹកនាំការប្រកាសដំណឹងល្អ និងយប់សហគមន៍ ជាម៉ាស៊ីននៃការចេញផ្សព្វផ្សាយរបស់មូលដ្ឋាន ដោយមាន DTS, DBS, BCS និង SMS ចូលរួមផង។' },
      { en: 'Make one outreach plan for the year with the Youth Education director, so every ministry reaches out together.', km: 'រៀបផែនការចេញផ្សព្វផ្សាយមួយសម្រាប់ឆ្នាំ ជាមួយនាយកការអប់រំយុវជន ដើម្បីឲ្យកិច្ចការបម្រើទាំងអស់ចេញផ្សព្វផ្សាយរួមគ្នា។' }
    ],
    measures: { en: 'People reached and brought to Community Night every week; outreach teams leading local evangelism and wanting to return; the cafe financially healthy; steady, safe outreach with growing community relationships; trained Cambodian leaders running each ministry.', km: 'មនុស្សត្រូវបានទាក់ទង ហើយនាំមកកាន់យប់សហគមន៍រៀងរាល់សប្តាហ៍; ក្រុមចេញផ្សព្វផ្សាយដឹកនាំការប្រកាសដំណឹងល្អក្នុងតំបន់ ហើយចង់ត្រឡប់មកវិញ; ហាងកាហ្វេមានហិរញ្ញវត្ថុល្អ; ការចេញផ្សព្វផ្សាយទៀងទាត់ និងមានសុវត្ថិភាព ជាមួយទំនាក់ទំនងសហគមន៍ដែលរីកចម្រើន; អ្នកដឹកនាំកម្ពុជាដែលបានបណ្តុះបណ្តាល ដឹកនាំកិច្ចការបម្រើនីមួយៗ។' } },
  'Campus Leadership|Leadership Development': {
    oversees: { en: 'All YWAM training schools (DTS and second-level schools) and Church Partnerships.', km: 'សាលាបណ្តុះបណ្តាលទាំងអស់របស់ YWAM (DTS និងសាលាកម្រិតទីពីរ) និងភាពជាដៃគូជាមួយក្រុមជំនុំ។' },
    respSwap: [2, { en: 'Send each school into the base’s local outreach with Community Service, as well as its own outreach phases.', km: 'បញ្ជូនសាលានីមួយៗឲ្យចូលរួមការចេញផ្សព្វផ្សាយក្នុងតំបន់របស់មូលដ្ឋាន ជាមួយផ្នែកសេវាកម្មសហគមន៍ ក៏ដូចជាវគ្គចេញបេសកកម្មរបស់សាលាផ្ទាល់។' }] }
} };
var GP_JOB_MOVED = { 'Community Service|Evangelism': 'Leadership Development|Evangelism', 'Community Service|Community Night': 'Leadership Development|Community Night' };
function gpJob(key, campus) {
  var j = GP_JOBS[key] || GP_JOBS[GP_JOB_MOVED[key]] || null;
  if (!campus && typeof S !== 'undefined' && S && S.me) campus = S.me.campus;
  var o = j && campus && GP_JOBS_AT[campus] && GP_JOBS_AT[campus][key];
  if (!o) return j;
  var out = {}; Object.keys(j).forEach(function (k) { out[k] = j[k]; });
  ['purpose', 'oversees', 'measures'].forEach(function (k) { if (o[k]) out[k] = o[k]; });
  var resp = (j.resp || []).slice();
  if (o.respSwap) resp[o.respSwap[0]] = o.respSwap[1];
  if (o.respFirst) resp = o.respFirst.concat(resp);
  out.resp = resp;
  return out;
}
