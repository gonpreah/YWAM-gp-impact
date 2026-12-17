/* ==================== The Admin office — Skills Training › Admin (Dec 2026, Uriah) ====================
   "Admin is a very separate, different job that we run here … don't follow the thing of what we've been doing with other
   ministries, but make it separate to its own thing. And right now, just leadership and admin can access this, and Vichet."
   Built from "The Admin Year" booklet — three things tracked: monthly legal compliance, quarterly program reports (SVI · YDC ·
   YLT · YAP) and letters & MOUs every three years. One page, its own tabs:
     🗓️ This month   what is due and what to start preparing (ticked off), deadlines and expiring letters, "what good looks like";
     📅 The year      the booklet's month by month, and the five areas of compliance;
     📊 Reports       each program for a quarter or the year, drawn from what the app gathers, with the booklet's own items, its goal,
                      budget and actual, and challenges & solutions — exported as a PDF (print) or copied as text;
     📁 Documents     every document filed by program (SVI, YLT, YDC, YAP, general) — a shared drive for leadership and admin;
     ✉️ Letters & MOUs Province → Ministry of Education → MOFA for each program, renewed every three years, with what expires soon.
   Where: ☰ → 🗂️ Admin office (S.view='adminoffice'), and the Admin ministry's My Ministry is this page.
   Who (aoCan_; the server's govAuth_): admins (any campus), Campus Leadership of the campus, the Admin ministry's people.
   Server: "The Admin office" in api.js. Words inline {en, km} (GOV_TX), Khmer a draft. */
S.ao = { tab:'month', data:null, loading:false, err:'', campus:'', ym:'', key:'' };
S.gov = { data:null, key:'', loading:false, err:'', per:'', year:0, open:{}, saving:{} };
S.aod = { prog:'all', q:'', form:null, busy:false };
S.aos = { data:null, key:'', loading:false, err:'', grp:'all', q:'', open:null, busy:false, capsEdit:false };
MM_SHELL_KEYS.push('gov');
var GOV_TX = {
  'Could not open':'មិនអាចបើកបាន',
  "Staff":"បុគ្គលិក",
  "Organization":"អង្គការ",
  "Project agreement":"កិច្ចព្រមព្រៀងគម្រោង",
  "Registration & tax":"ការចុះបញ្ជី និងពន្ធ",
  "What goes where":"ដាក់អ្វីនៅកន្លែងណា",
  "MOU with the Government (MOFA)":"MOU ជាមួយរាជរដ្ឋាភិបាល (ក្រសួងការបរទេស)",
  "Project agreement with the Ministry of Education (SVI, YLT…)":"កិច្ចព្រមព្រៀងគម្រោងជាមួយក្រសួងអប់រំ (SVI, YLT…)",
  "That program":"កម្មវិធីនោះ",
  "Tax certificate, NGO registration":"វិញ្ញាបនបត្រពន្ធ ការចុះបញ្ជីអង្គការ",
  "Support letter (Province, Ministry, MOFA)":"លិខិតគាំទ្រ (ខេត្ត ក្រសួង ក្រសួងការបរទេស)",
  "Quarterly or annual report we sent":"របាយការណ៍ត្រីមាស ឬប្រចាំឆ្នាំដែលយើងបានផ្ញើ",
  "Staff list sent to MOFA, work permits, contracts":"បញ្ជីបុគ្គលិកផ្ញើទៅក្រសួងការបរទេស ប័ណ្ណការងារ កិច្ចសន្យា",
  "NSSF, labor, payroll and tax receipts":"បង្កាន់ដៃ ប.ស.ស ការងារ ប្រាក់បៀវត្ស និងពន្ធ",
  "Teams' and staff's own legal forms are signed in the app — nothing to upload for those.":"ឯកសារច្បាប់របស់ក្រុម និងបុគ្គលិក ត្រូវបានចុះហត្ថលេខាក្នុងកម្មវិធី — មិនចាំបាច់ផ្ទុកឡើងទេ។",
  "Our agreements with the government":"កិច្ចព្រមព្រៀងរបស់យើងជាមួយរដ្ឋាភិបាល",
  "Ask to renew by {d}":"ស្នើបន្តមុន {d}",
  "Add the MOU, the project agreements and the tax certificate under Documents and they show here with their end dates.":"បន្ថែម MOU កិច្ចព្រមព្រៀងគម្រោង និងវិញ្ញាបនបត្រពន្ធ នៅក្នុងឯកសារ ហើយវានឹងបង្ហាញនៅទីនេះជាមួយថ្ងៃផុតកំណត់។",
  "Everyone":"ទាំងអស់គ្នា",
  "Campus staff":"បុគ្គលិកមូលដ្ឋាន",
  "YAP":"YAP",
  "Ministry staff":"បុគ្គលិកកិច្ចការបម្រើ",
  "SR ministries":"កិច្ចការបម្រើ SR",
  "Kind not set":"មិនទាន់កំណត់ប្រភេទ",
  "Base support":"ជំនួយមូលដ្ឋាន",
  "No contract":"គ្មានកិច្ចសន្យា",
  "Contract ended {d}":"កិច្ចសន្យាបានបញ្ចប់ {d}",
  "Contract to {d}":"កិច្ចសន្យាដល់ {d}",
  "Work permit not entered":"មិនទាន់បញ្ចូលប័ណ្ណការងារ",
  "Work permit ended {d}":"ប័ណ្ណការងារបានផុត {d}",
  "Work permit to {d}":"ប័ណ្ណការងារដល់ {d}",
  "Country not set":"មិនទាន់កំណត់ប្រទេស",
  "Staff on each program":"បុគ្គលិកក្នុងកម្មវិធីនីមួយៗ",
  "Set the limits":"កំណត់ចំនួន",
  "Done":"រួចរាល់",
  "Each project agreement allows a number of expatriate and local staff. Who counts where is set on each person below.":"កិច្ចព្រមព្រៀងគម្រោងនីមួយៗអនុញ្ញាតចំនួនបុគ្គលិកបរទេស និងក្នុងស្រុក។ អ្នកណារាប់នៅកន្លែងណា កំណត់លើម្នាក់ៗខាងក្រោម។",
  "Expatriate":"បរទេស",
  "Local":"ក្នុងស្រុក",
  "Save the limits":"រក្សាចំនួន",
  "{n} people need a contract or work permit looked at":"មនុស្ស {n} នាក់ត្រូវពិនិត្យកិច្ចសន្យា ឬប័ណ្ណការងារ",
  "Show them":"បង្ហាញ",
  "Find someone":"ស្វែងរកនរណាម្នាក់",
  "Download (CSV)":"ទាញយក (CSV)",
  "Print or PDF":"បោះពុម្ព ឬ PDF",
  "Nobody here.":"គ្មាននរណាម្នាក់នៅទីនេះទេ។",
  "From their profile and HR: phone, contract, ministry. Kept here for the government: the rest.":"ពីប្រវត្តិរូប និង HR៖ ទូរស័ព្ទ កិច្ចសន្យា កិច្ចការបម្រើ។ រក្សាទុកនៅទីនេះសម្រាប់រដ្ឋាភិបាល៖ ផ្សេងទៀត។",
  "Call":"ហៅ",
  "Counts under":"រាប់ក្នុង",
  "Auto":"ស្វ័យប្រវត្តិ",
  "Position":"តួនាទី",
  "Passport or ID number":"លេខលិខិតឆ្លងដែន ឬអត្តសញ្ញាណប័ណ្ណ",
  "Started work":"ចាប់ផ្តើមការងារ",
  "Work permit until":"ប័ណ្ណការងារដល់",
  "Visa until":"ទិដ្ឋាការដល់",
  "Family with them in Cambodia":"គ្រួសារនៅជាមួយនៅកម្ពុជា",
  "Address in Cambodia":"អាសយដ្ឋាននៅកម្ពុជា",
  "Close":"បិទ",
  "Last saved by {name}":"រក្សាទុកចុងក្រោយដោយ {name}",
  "Full name":"ឈ្មោះពេញ",
  "Nationality":"សញ្ជាតិ",
  "Kind of staff":"ប្រភេទបុគ្គលិក",
  "Program":"កម្មវិធី",
  "Contract ends":"កិច្ចសន្យាបញ្ចប់",
  "Phone":"ទូរស័ព្ទ",
  "Email":"អ៊ីមែល",
  "Staff list":"បញ្ជីបុគ្គលិក",
  "people":"នាក់",
  'Admin office':'ការិយាល័យរដ្ឋបាល', 'Legal compliance, program reports, letters & MOUs, and our documents.':'ការអនុលោមតាមច្បាប់ របាយការណ៍កម្មវិធី លិខិត និង MOU និងឯកសាររបស់យើង។',
  'This month':'ខែនេះ', 'The year':'ពេញមួយឆ្នាំ', 'Reports':'របាយការណ៍', 'Documents':'ឯកសារ', 'Letters & MOUs':'លិខិត និង MOU',
  'Due this month':'ត្រូវធ្វើខែនេះ', 'Start preparing':'ចាប់ផ្តើមរៀបចំ', 'Every month':'រៀងរាល់ខែ', 'Coming up':'នឹងមកដល់',
  'done':'រួចរាល់', 'Done by {name}':'ធ្វើរួចដោយ {name}', 'Nothing else due this month.':'គ្មានអ្វីផ្សេងទៀតត្រូវធ្វើខែនេះទេ។',
  'What good looks like':'លទ្ធផលដែលយើងចង់បាន', 'At any moment we should be able to open a folder and find these six things current.':'គ្រប់ពេល យើងគួរតែអាចបើកថតមួយ ហើយរកឃើញរឿងទាំងប្រាំមួយនេះទាន់សម័យ។',
  'Updated staff records':'កំណត់ត្រាបុគ្គលិកថ្មី', 'Program statistics':'ស្ថិតិកម្មវិធី', 'Budgets and expenses':'ថវិកា និងចំណាយ', 'Government reports':'របាយការណ៍រដ្ឋាភិបាល', 'Ministry documents':'ឯកសារក្រសួង', 'Compliance files':'ឯកសារអនុលោមភាព',
  'Letters expiring within a year':'លិខិតដែលផុតកំណត់ក្នុងមួយឆ្នាំ', 'Documents expiring soon':'ឯកសារជិតផុតកំណត់', 'Start the renewal a year early.':'ចាប់ផ្តើមបន្តមុនមួយឆ្នាំ។',
  'Month':'ខែ', 'Area':'ផ្នែក', 'What it covers':'អ្វីដែលវាគ្របដណ្តប់', 'When':'ពេលណា', 'Government and legal compliance':'ការអនុលោមតាមច្បាប់រដ្ឋាភិបាល',
  'Quarterly rhythm: the form opens on the 1st of the last month of the quarter and closes on the 10th of the following month.':'ចង្វាក់ប្រចាំត្រីមាស៖ ទម្រង់បើកនៅថ្ងៃទី១ នៃខែចុងក្រោយនៃត្រីមាស ហើយបិទនៅថ្ងៃទី១០ នៃខែបន្ទាប់។',
  'Year':'ឆ្នាំ', 'Export PDF':'នាំចេញ PDF', 'Copy as text':'ចម្លងជាអក្សរ', 'Copied':'បានចម្លង',
  'Loading…':'កំពុងផ្ទុក…', "Couldn't load it.":'មិនអាចផ្ទុកបាន។', 'Try again':'ព្យាយាមម្តងទៀត',
  'Drawn from what the app already gathers. Type the rest, then export the PDF.':'ទាញពីអ្វីដែលកម្មវិធីប្រមូលរួចហើយ។ វាយបញ្ចូលអ្វីដែលនៅសល់ រួចនាំចេញ PDF។',
  'Student Volunteer Internship':'គម្រោងកម្មសិក្សាស្ម័គ្រចិត្ត', 'Youth Development Center':'មជ្ឈមណ្ឌលអភិវឌ្ឍន៍យុវជន', 'Youth Leadership Training':'ការបណ្តុះបណ្តាលភាពជាអ្នកដឹកនាំ', 'Youth Assistant Project':'គម្រោងជំនួយការយុវជន',
  'All outreach teams from other YWAM bases, churches and organizations.':'ក្រុមបេសកកម្មទាំងអស់ពីមូលដ្ឋាន YWAM ផ្សេងៗ ព្រះវិហារ និងអង្គការ។',
  'Educational and youth programs across our ministries.':'កម្មវិធីអប់រំ និងយុវជននៅទូទាំងកិច្ចការបម្រើរបស់យើង។',
  'DTS, DBS and other leadership schools.':'DTS DBS និងសាលាដឹកនាំផ្សេងៗ។',
  'Our pathway for young people becoming staff.':'ផ្លូវរបស់យើងសម្រាប់យុវជនដែលកំពុងក្លាយជាបុគ្គលិក។',
  'Goal {n} volunteers':'គោលដៅ {n} នាក់ស្ម័គ្រចិត្ត', 'Goal {n} students':'គោលដៅ សិស្ស {n} នាក់', 'Goal {n} participants':'គោលដៅ អ្នកចូលរួម {n} នាក់',
  'Total teams':'ក្រុមសរុប', 'Total individuals':'មនុស្សសរុប', 'Male':'ប្រុស', 'Female':'ស្រី', 'Countries':'ប្រទេស', 'Service hours':'ម៉ោងបម្រើ',
  'Each team':'ក្រុមនីមួយៗ', 'No teams in this period.':'គ្មានក្រុមក្នុងរយៈពេលនេះទេ។',
  'Activities and communities served':'សកម្មភាព និងសហគមន៍ដែលបានបម្រើ', 'Budget ($)':'ថវិកា ($)', 'Actual expenses ($)':'ចំណាយជាក់ស្តែង ($)',
  'Locations':'ទីតាំង', 'Total classes':'ថ្នាក់សរុប', 'Total students':'សិស្សសរុប', 'Teachers':'គ្រូ', 'Staff running it':'បុគ្គលិកដែលដំណើរការ',
  'By level':'តាមកម្រិត', 'Level':'កម្រិត', 'Level not set':'មិនទាន់កំណត់កម្រិត', 'Quarter book':'សៀវភៅប្រចាំត្រីមាស', 'Passed':'ជាប់', 'Failed':'ធ្លាក់', 'Attendance':'វត្តមាន',
  'The school tool has no students yet.':'ឧបករណ៍សាលាមិនទាន់មានសិស្សនៅឡើយទេ។',
  'Students':'សិស្ស', 'Staff':'បុគ្គលិក', 'Khmer':'ខ្មែរ', 'International':'អន្តរជាតិ', 'Graduations':'ការបញ្ចប់ការសិក្សា', 'Outreach locations':'ទីតាំងបេសកកម្ម',
  'Applied':'បានដាក់ពាក្យ', 'Accepted':'បានទទួល', 'School':'សាលា', 'No training school students in this period.':'គ្មានសិស្សសាលាបណ្តុះបណ្តាលក្នុងរយៈពេលនេះទេ។',
  'Total participants':'អ្នកចូលរួមសរុប', 'Joined':'ចូលថ្មី', 'Left':'បានចាកចេញ', 'Support provided for sponsor families':'ជំនួយដែលបានផ្តល់ដល់គ្រួសារឧបត្ថម្ភ',
  'Development plans, mentoring and training given':'ផែនការអភិវឌ្ឍន៍ ការណែនាំ និងការបណ្តុះបណ្តាល', 'Everyone':'ទាំងអស់គ្នា',
  'Staff marked YAP on their profile. {n} staff have no kind of staff set.':'បុគ្គលិកដែលបានសម្គាល់ YAP លើប្រវត្តិរូប។ បុគ្គលិក {n} នាក់មិនទាន់កំណត់ប្រភេទ។',
  'Challenges and solutions':'បញ្ហាប្រឈម និងដំណោះស្រាយ', 'Name it · say what you tried · say what you still need · say whether it is improving.':'ដាក់ឈ្មោះវា · ប្រាប់អ្វីដែលបានព្យាយាម · ប្រាប់អ្វីដែលនៅត្រូវការ · ប្រាប់ថាវាកំពុងប្រសើរឡើងឬអត់។',
  'Not "we need more staff" — say what you are actually facing.':'កុំសរសេរ «យើងត្រូវការបុគ្គលិកបន្ថែម» — ប្រាប់អ្វីដែលអ្នកកំពុងជួបពិតៗ។',
  'Saved':'បានរក្សាទុក', 'Saving…':'កំពុងរក្សាទុក…', 'Last saved by {name}':'រក្សាទុកចុងក្រោយដោយ {name}',
  'All':'ទាំងអស់', 'General':'ទូទៅ', 'Find a document':'ស្វែងរកឯកសារ', 'Add a document':'បន្ថែមឯកសារ', 'Name':'ឈ្មោះ', 'Program':'កម្មវិធី', 'Kind':'ប្រភេទ',
  'Letter':'លិខិត', 'MOU':'MOU', 'Report':'របាយការណ៍', 'Compliance':'អនុលោមភាព', 'Staff record':'កំណត់ត្រាបុគ្គលិក', 'Other':'ផ្សេងៗ',
  'Date':'កាលបរិច្ឆេទ', 'Expires':'ផុតកំណត់', 'Note':'កំណត់ចំណាំ', 'File':'ឯកសារ', 'Save':'រក្សាទុក', 'Cancel':'បោះបង់', 'Open':'បើក', 'Edit':'កែ', 'Delete':'លុប',
  'Delete this document?':'លុបឯកសារនេះ?', 'No documents here yet.':'មិនទាន់មានឯកសារនៅទីនេះទេ។', 'Give it a name.':'ដាក់ឈ្មោះឲ្យវា។',
  'That file is too big (4 MB at most).':'ឯកសារនោះធំពេក (យ៉ាងច្រើន 4 MB)។', "That kind of file can't be kept here.":'ប្រភេទឯកសារនោះមិនអាចរក្សាទុកនៅទីនេះបានទេ។',
  'Expired':'ផុតកំណត់ហើយ', 'Expires {d}':'ផុតកំណត់ {d}',
  'Support letters are renewed every three years for all four programs. Start a year early; each step depends on the one before it.':'លិខិតគាំទ្រត្រូវបន្តរៀងរាល់បីឆ្នាំសម្រាប់កម្មវិធីទាំងបួន។ ចាប់ផ្តើមមុនមួយឆ្នាំ; ជំហាននីមួយៗពឹងលើជំហានមុន។',
  'Province':'ខេត្ត', 'Ministry of Education':'ក្រសួងអប់រំ', 'MOFA':'ក្រសួងការបរទេស', 'Received':'បានទទួល', 'Not yet':'មិនទាន់', 'Their letters and MOUs':'លិខិត និង MOU របស់វា'
};
function gT_(s, p){ var k=(typeof LANG!=='undefined' && LANG==='km' && GOV_TX[s]) ? GOV_TX[s] : s; if(p) Object.keys(p).forEach(function(x){ k=k.split('{'+x+'}').join(p[x]); }); return k; }
function isAdminMin_(sel){ return !!sel && sel.dept==='Skills Training' && sel.min==='Admin'; }
function aoCan_(){ return !!(S.me && !S.student && !S.guest && (S.me.isAdmin || S.me.dept==='Campus Leadership' || (typeof canLogForClient_==='function' && canLogForClient_('Skills Training','Admin')))); }
var govCan_=aoCan_;
var GOV_MON=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
var GOV_MON_KM=['មករា','កុម្ភៈ','មីនា','មេសា','ឧសភា','មិថុនា','កក្កដា','សីហា','កញ្ញា','តុលា','វិច្ឆិកា','ធ្នូ'];
function aoMon_(i){ return (typeof LANG!=='undefined' && LANG==='km') ? GOV_MON_KM[i] : GOV_MON[i]; }
function aoToday_(){ return new Date(Date.now()+7*3600000).toISOString().slice(0,10); }
/* the booklet's year: what is due each month (ticked off, by id) and what to start preparing */
var AO_EVERY=[['pay','Payroll computed and tax filed by the 20th','គណនាប្រាក់បៀវត្ស និងដាក់ពន្ធមុនថ្ងៃទី២០'],['nss','NSS contribution paid','បង់ NSS'],['rent','Rent tax payment and receipt filed','បង់ពន្ធជួល និងរក្សាបង្កាន់ដៃ'],['staff','Staff list updated (joiners, leavers, work books)','ធ្វើបច្ចុប្បន្នភាពបញ្ជីបុគ្គលិក (ចូលថ្មី ចាកចេញ សៀវភៅការងារ)']];
var AO_YEAR={
  1:{ due:[['q4rep','Q4 program report due by the 10th (Oct–Dec)','របាយការណ៍កម្មវិធី Q4 ត្រូវផ្ញើមុនថ្ងៃទី១០'],['stamped','Collect stamped / approved copies from ministries','យកច្បាប់ចម្លងដែលបានបោះត្រា ពីក្រសួង'],['annual','Confirm annual staff numbers for the new year','បញ្ជាក់ចំនួនបុគ្គលិកប្រចាំឆ្នាំ']], prep:['Compare last year’s totals against your year goals. Write the one-page year summary for your location.','ប្រៀបធៀបលេខសរុបឆ្នាំមុនជាមួយគោលដៅ។ សរសេរសេចក្តីសង្ខេបមួយទំព័រ។'] },
  2:{ due:[], note:['Monthly items only. Good month to fix anything the Q4 report showed was missing.','មានតែកិច្ចការប្រចាំខែ។ ខែល្អដើម្បីជួសជុលអ្វីដែលបាត់ក្នុង Q4។'], prep:['FPCS check: is every foreign staff member, volunteer and long-term visitor registered and current?','ពិនិត្យ FPCS៖ តើបុគ្គលិក អ្នកស្ម័គ្រចិត្ត និងភ្ញៀវបរទេសទាំងអស់បានចុះឈ្មោះហើយឬនៅ?'] },
  3:{ due:[], prep:['Open the Q1 form on the 1st and fill it in as the month goes. Do not wait for April.','បើកទម្រង់ Q1 នៅថ្ងៃទី១ ហើយបំពេញតាមខែ។ កុំរង់ចាំដល់មេសា។'] },
  4:{ due:[['q1rep','Q1 program report due by the 10th (Jan–Mar)','របាយការណ៍កម្មវិធី Q1 ត្រូវផ្ញើមុនថ្ងៃទី១០']], prep:['Begin the June SICMS pack: work books, workplace safety, first aid, fire safety.','ចាប់ផ្តើមកញ្ចប់ SICMS ខែមិថុនា៖ សៀវភៅការងារ សុវត្ថិភាព ជំនួយបឋម អគ្គីភ័យ។'] },
  5:{ due:[['minrep','Ministry reports drafted and sent for review','សេចក្តីព្រាងរបាយការណ៍ក្រសួង ហើយផ្ញើពិនិត្យ']], prep:['Finish the SICMS pack. Walk your site: extinguishers in date, first aid kits stocked, exits clear, photos taken.','បញ្ចប់កញ្ចប់ SICMS។ ដើរពិនិត្យទីតាំង៖ បំពង់ពន្លត់អគ្គីភ័យ ប្រអប់ជំនួយបឋម ផ្លូវចេញ ថតរូប។'] },
  6:{ due:[['sicms','SICMS report submitted by the last day of the month','ដាក់របាយការណ៍ SICMS មុនថ្ងៃចុងខែ'],['minsub','Ministry reports submitted','ដាក់របាយការណ៍ក្រសួង']], prep:['Open the Q2 form on the 1st. Also check which support letters expire this year.','បើកទម្រង់ Q2 នៅថ្ងៃទី១។ ពិនិត្យលិខិតគាំទ្រណាដែលផុតកំណត់ឆ្នាំនេះ។'] },
  7:{ due:[['q2rep','Q2 program report due by the 10th (Apr–Jun)','របាយការណ៍កម្មវិធី Q2 ត្រូវផ្ញើមុនថ្ងៃទី១០'],['stamped','Pick up approved and stamped ministry copies · file them and send a photo to central admin','យកច្បាប់ចម្លងដែលបានបោះត្រា · រក្សាទុក ហើយផ្ញើរូបថតទៅរដ្ឋបាលកណ្តាល']], prep:['If a support letter is due for renewal, start the Province request now — it takes months.','បើលិខិតគាំទ្រត្រូវបន្ត ចាប់ផ្តើមស្នើខេត្តឥឡូវ — វាចំណាយពេលច្រើនខែ។'] },
  8:{ due:[['follow','Follow up with any ministry that has not returned a stamped copy','តាមដានក្រសួងណាដែលមិនទាន់ប្រគល់ច្បាប់ចម្លងបោះត្រា']], prep:['Employee records audit: contract, ID, work book, NSS number on file for every person.','ត្រួតពិនិត្យកំណត់ត្រាបុគ្គលិក៖ កិច្ចសន្យា អត្តសញ្ញាណ សៀវភៅការងារ លេខ NSS។'] },
  9:{ due:[], prep:['Open the Q3 form on the 1st. Start next year’s budget lines for each program.','បើកទម្រង់ Q3 នៅថ្ងៃទី១។ ចាប់ផ្តើមថវិកាឆ្នាំក្រោយសម្រាប់កម្មវិធីនីមួយៗ។'] },
  10:{ due:[['q3rep','Q3 program report due by the 10th (Jul–Sep)','របាយការណ៍កម្មវិធី Q3 ត្រូវផ្ញើមុនថ្ងៃទី១០']], prep:['Begin the December SICMS pack — same four areas as June.','ចាប់ផ្តើមកញ្ចប់ SICMS ខែធ្នូ — ដូចខែមិថុនា។'] },
  11:{ due:[['minrep','Ministry reports drafted and sent for review','សេចក្តីព្រាងរបាយការណ៍ក្រសួង ហើយផ្ញើពិនិត្យ']], prep:['Finish the SICMS pack and the ministry reports.','បញ្ចប់កញ្ចប់ SICMS និងរបាយការណ៍ក្រសួង។'] },
  12:{ due:[['sicms','SICMS report submitted by the last day of the month','ដាក់របាយការណ៍ SICMS មុនថ្ងៃចុងខែ'],['minsub','Ministry reports submitted','ដាក់របាយការណ៍ក្រសួង']], prep:['Open the Q4 form on the 1st — this is also your year-end report, so leave time for the challenges and solutions section.','បើកទម្រង់ Q4 នៅថ្ងៃទី១ — នេះជារបាយការណ៍ចុងឆ្នាំ ទុកពេលសម្រាប់ផ្នែកបញ្ហាប្រឈម។'] }
};
var AO_COMPLY=[
  ['FPCS','បុគ្គលិកបរទេស','Registration and documentation for foreign staff, volunteers and visitors. Every arrival registered, every document current.','On arrival, then reviewed monthly'],
  ['Labor compliance','ច្បាប់ការងារ','Staff numbers reporting · work books through the Ministry of Labor online system · payroll reporting · NSS · employee records.','Monthly, plus annual staff numbers in January'],
  ['SICMS','សុវត្ថិភាពការងារ','Staff numbers · work books · workplace safety · first aid · fire safety.','Twice a year — by the end of June and the end of December'],
  ['Payroll and tax','ប្រាក់បៀវត្ស និងពន្ធ','Payroll computed and reported · rent tax documentation and payment, receipts filed.','Monthly, by the 20th'],
  ['Ministry reports','របាយការណ៍ក្រសួង','Prepare and submit required reports · follow up with the ministries · pick up approved and stamped copies and file them.','Submitted June and December · stamped copies collected July and January']
];
var AO_GOOD=[['good1','Updated staff records'],['good2','Program statistics'],['good3','Budgets and expenses'],['good4','Government reports'],['good5','Ministry documents'],['good6','Compliance files']];
var AO_PROG=[['svi','SVI','Student Volunteer Internship','All outreach teams from other YWAM bases, churches and organizations.',250,'Goal {n} volunteers'],
  ['ydc','YDC','Youth Development Center','Educational and youth programs across our ministries.',500,'Goal {n} students'],
  ['ylt','YLT','Youth Leadership Training','DTS, DBS and other leadership schools.',35,'Goal {n} students'],
  ['yap','YAP','Youth Assistant Project','Our pathway for young people becoming staff.',25,'Goal {n} participants']];
var AO_KIND=[['letter','Letter'],['mou','MOU'],['agreement','Project agreement'],['registration','Registration & tax'],['report','Report'],['compliance','Compliance'],['staff','Staff record'],['other','Other']];
/* what goes where — so anyone filing a document finds its place */
var AO_WHERE=[['MOU with the Government (MOFA)','Organization','MOU'],['Project agreement with the Ministry of Education (SVI, YLT…)','That program','Project agreement'],['Tax certificate, NGO registration','Organization','Registration & tax'],['Support letter (Province, Ministry, MOFA)','That program','Letter'],['Quarterly or annual report we sent','That program','Report'],['Staff list sent to MOFA, work permits, contracts','Organization','Staff record'],['NSSF, labor, payroll and tax receipts','Organization','Compliance']];
var AO_SK=[['all','Everyone'],['campus','Campus staff'],['yap','YAP'],['ministry','Ministry staff'],['srmin','SR ministries'],['unset','Kind not set']];
var AO_PJ=[['svi','SVI'],['ylt','YLT'],['ydc','YDC'],['yap','YAP'],['base','Base support']];
var AO_STEPS=[['province','Province'],['moeys','Ministry of Education'],['mofa','MOFA']];
function aoTx_(pair){ return (typeof LANG!=='undefined' && LANG==='km' && pair[2]) ? pair[2] : pair[1]; }
function aoTxt_(pair){ return (typeof LANG!=='undefined' && LANG==='km' && pair[1]) ? pair[1] : pair[0]; }
function aoCampusName_(id){ var c=CAMPUSES.filter(function(x){ return x.id===id; })[0]; return c ? c.name : id; }

/* ---------- loading ---------- */
function aoLoad_(){
  var A=S.ao, key=A.campus;
  if(A.loading || (A.key===key && (A.data || A.err))) return;
  A.loading=true; A.key=key; A.err=''; A.data=null;
  run('aoGet',[S.auth.user,S.auth.pin,A.campus],function(d){ if(A.key!==key) return; A.loading=false; if(d && d.ok){ d.ticks=d.ticks||{}; d.letters=d.letters||{}; d.docs=d.docs||[]; A.data=d; } else A.err=(d && d.err) || 'load'; render(); },
    function(e){ if(A.key!==key) return; A.loading=false; A.err=(e && e.message) || 'load'; render(); });
}
function aoInit_(){
  var A=S.ao, G=S.gov, d=aoToday_();
  if(!A.campus) A.campus=S.me.campus;
  if(!A.ym) A.ym=d.slice(0,7);
  if(!G.year) G.year=Number(d.slice(0,4));
  if(!G.per) G.per='q'+Math.max(1, Math.ceil(Number(d.slice(5,7))/3)-(Number(d.slice(8,10))<=10 && Number(d.slice(5,7))%3===1 ? 1 : 0));
}
function aoOpen_(){ S.view='adminoffice'; render(); window.scrollTo(0,0); }

/* ---------- the page ---------- */
function aoHtml_(embed){
  aoInit_();
  var A=S.ao, tabs=[['month','🗓️','This month'],['year','📅','The year'],['reports','📊','Reports'],['staff','👥','Staff'],['docs','📁','Documents'],['letters','✉️','Letters & MOUs']];
  var h='<div class="aoPage" id="aoPage">'+(embed ? '' : '<button type="button" class="linkbtn aoBack" data-aoback>← '+esc(t('My Home'))+'</button>')+
    '<div class="aoHead"><span class="aoEyebrow">YWAM GP · '+esc(aoCampusName_(A.campus))+'</span><h2>🗂️ '+esc(gT_('Admin office'))+'</h2><p class="hint">'+esc(gT_('Legal compliance, program reports, letters & MOUs, and our documents.'))+'</p></div>'+
    (S.me.isAdmin ? '<div class="chips aoChips">'+CAMPUSES.map(function(c){ return '<button type="button" class="chip'+(A.campus===c.id?' on':'')+'" data-aocampus="'+esc(c.id)+'" aria-pressed="'+(A.campus===c.id)+'">'+esc(c.short)+'</button>'; }).join('')+'</div>' : '')+
    '<div class="aoTabs" role="tablist">'+tabs.map(function(x){ return '<button type="button" role="tab" class="aoTab'+(A.tab===x[0]?' on':'')+'" data-aotab="'+x[0]+'" aria-selected="'+(A.tab===x[0])+'"><span aria-hidden="true">'+x[1]+'</span>'+esc(gT_(x[2]))+'</button>'; }).join('')+'</div>';
  var body='';
  if(A.tab==='reports') body=govHtml_();
  else if(A.tab==='staff') body=aosHtml_();
  else if(A.err && !A.data) body='<div class="card"><p>'+esc(gT_("Couldn't load it."))+' <small>'+esc(A.err)+'</small></p><button type="button" class="btn" id="aoRetry">'+esc(gT_('Try again'))+'</button></div>';
  else if(!A.data){ aoLoad_(); body='<p class="hint" id="aoLoading">'+esc(gT_('Loading…'))+'</p>'; }
  else if(A.tab==='month') body=aoMonthHtml_();
  else if(A.tab==='year') body=aoYearHtml_();
  else if(A.tab==='docs') body=aoDocsHtml_();
  else if(A.tab==='letters') body=aoLettersHtml_();
  return h+'<div class="aoBody" id="aoBody">'+body+'</div></div>';
}
function aoTickRow_(ym, pair){
  var tk=((S.ao.data.ticks||{})[ym]||{})[pair[0]];
  return '<label class="aoTick'+(tk?' done':'')+'" data-aoitem="'+esc(pair[0])+'"><input type="checkbox" data-aotick="'+esc(ym+'|'+pair[0])+'"'+(tk?' checked':'')+'><span><b>'+esc(aoTx_(pair))+'</b>'+(tk ? '<small>✓ '+esc(gT_('Done by {name}',{name:tk.byName||''}))+'</small>' : '')+'</span></label>';
}
function aoMonthItems_(m){ var Y=AO_YEAR[m]||{ due:[] }; return { due:Y.due||[], note:Y.note, prep:Y.prep }; }
function aoMonthHtml_(){
  var A=S.ao, ym=A.ym, y=Number(ym.slice(0,4)), m=Number(ym.slice(5,7)), M=aoMonthItems_(m), D=A.data;
  var h='<div class="aoMonthBar"><button type="button" class="btn ghost sm" data-aomon="-1" aria-label="'+esc(t('Previous'))+'">‹</button><b id="aoMonthName">'+esc(aoMon_(m-1)+' '+y)+'</b><button type="button" class="btn ghost sm" data-aomon="1" aria-label="'+esc(t('Next'))+'">›</button></div>';
  var all=M.due.concat(AO_EVERY), doneN=all.filter(function(x){ return ((D.ticks||{})[ym]||{})[x[0]]; }).length;
  h+='<section class="card aoCard" id="aoDue"><div class="aoCardHead"><b>'+esc(gT_('Due this month'))+'</b><span class="aoCount">'+doneN+' / '+all.length+' '+esc(gT_('done'))+'</span></div>'+
    M.due.map(function(x){ return aoTickRow_(ym, x); }).join('')+(M.note ? '<p class="hint">'+esc(aoTxt_(M.note))+'</p>' : '')+
    '<div class="aoSubHead">'+esc(gT_('Every month'))+'</div>'+AO_EVERY.map(function(x){ return aoTickRow_(ym, x); }).join('')+'</section>';
  if(M.prep) h+='<section class="card aoCard aoPrep" id="aoPrep"><div class="aoCardHead"><b>'+esc(gT_('Start preparing'))+'</b></div>'+aoTickRow_(ym, ['prep', M.prep[0], M.prep[1]])+'</section>';
  /* letters expiring within a year, documents within 60 days */
  var today=D.today||aoToday_(), soon=[], docSoon=[];
  AO_PROG.forEach(function(p){ AO_STEPS.forEach(function(st){ var L=(D.letters[p[0]]||{})[st[0]]; if(L && L.expires && L.expires<=aoAddDays_(today, 365)) soon.push({ p:p[1], step:gT_(st[1]), exp:L.expires }); }); });
  (D.docs||[]).forEach(function(d){ if(d.expires && d.expires<=aoAddDays_(today, d.kind==='mou' || d.kind==='agreement' ? 180 : 60)) docSoon.push(d); });
  if(soon.length) h+='<section class="card aoCard aoWarn" id="aoLetSoon"><div class="aoCardHead"><b>⚠️ '+esc(gT_('Letters expiring within a year'))+'</b></div>'+soon.map(function(x){ return '<p class="aoLine"><b>'+esc(x.p)+'</b> · '+esc(x.step)+' · '+aoExpHtml_(x.exp, today)+'</p>'; }).join('')+'<p class="hint">'+esc(gT_('Start the renewal a year early.'))+'</p></section>';
  if(docSoon.length) h+='<section class="card aoCard aoWarn" id="aoDocSoon"><div class="aoCardHead"><b>📁 '+esc(gT_('Documents expiring soon'))+'</b></div>'+docSoon.map(function(d){ return '<p class="aoLine"><b>'+esc(d.name)+'</b> · '+aoExpHtml_(d.expires, today)+'</p>'; }).join('')+'</section>';
  h+='<section class="card aoCard" id="aoGood"><div class="aoCardHead"><b>✅ '+esc(gT_('What good looks like'))+'</b></div><p class="hint">'+esc(gT_('At any moment we should be able to open a folder and find these six things current.'))+'</p><div class="aoGoodGrid">'+
    AO_GOOD.map(function(x){ return aoTickRow_(ym, [x[0], gT_(x[1])]); }).join('')+'</div></section>';
  return h;
}
function aoAddDays_(d, n){ var x=new Date(d+'T00:00:00Z'); x.setUTCDate(x.getUTCDate()+n); return x.toISOString().slice(0,10); }
function aoFmtD_(d){ return d ? Number(d.slice(8,10))+' '+aoMon_(Number(d.slice(5,7))-1)+' '+d.slice(0,4) : ''; }
function aoExpHtml_(d, today){ if(!d) return ''; var gone=d<today; return '<span class="aoExp'+(gone?' gone':'')+'">'+esc(gone ? gT_('Expired')+' · '+aoFmtD_(d) : gT_('Expires {d}',{d:aoFmtD_(d)}))+'</span>'; }
function aoYearHtml_(){
  var A=S.ao, y=Number(A.ym.slice(0,4)), curM=Number(aoToday_().slice(5,7)), curY=Number(aoToday_().slice(0,4)), D=A.data;
  var rows=[0].concat([1,2,3,4,5,6,7,8,9,10,11,12]).map(function(m){
    if(!m) return '<tr class="aoEvery"><th>'+esc(gT_('Every month'))+'</th><td>'+AO_EVERY.map(function(x){ return esc(aoTx_(x)); }).join(' · ')+'</td><td></td></tr>';
    var M=aoMonthItems_(m), ym=y+'-'+(m<10?'0':'')+m, tk=(D.ticks||{})[ym]||{}, done=M.due.filter(function(x){ return tk[x[0]]; }).length;
    return '<tr data-aoyrow="'+m+'"'+(y===curY && m===curM ? ' class="now"' : '')+'><th><button type="button" class="linkbtn" data-aogomon="'+ym+'">'+esc(aoMon_(m-1))+'</button>'+(M.due.length ? '<small>'+done+'/'+M.due.length+'</small>' : '')+'</th><td>'+
      (M.due.length ? M.due.map(function(x){ return (/rep$/.test(x[0]) || x[0]==='sicms' ? '<b class="aoKey">'+esc(aoTx_(x))+'</b>' : esc(aoTx_(x))); }).join(' · ') : '<span class="hint">'+esc(M.note ? aoTxt_(M.note) : '—')+'</span>')+'</td><td>'+(M.prep ? esc(aoTxt_(M.prep)) : '')+'</td></tr>';
  }).join('');
  return '<div class="aoMonthBar"><button type="button" class="btn ghost sm" data-aoyear="-1">‹</button><b>'+y+'</b><button type="button" class="btn ghost sm" data-aoyear="1">›</button></div>'+
    '<div class="aoTblWrap"><table class="aoTbl" id="aoYearTbl"><thead><tr><th>'+esc(gT_('Month'))+'</th><th>'+esc(gT_('Due this month'))+'</th><th>'+esc(gT_('Start preparing'))+'</th></tr></thead><tbody>'+rows+'</tbody></table></div>'+
    '<p class="hint">'+esc(gT_('Quarterly rhythm: the form opens on the 1st of the last month of the quarter and closes on the 10th of the following month.'))+'</p>'+
    '<section class="card aoCard" id="aoComply"><div class="aoCardHead"><b>⚖️ '+esc(gT_('Government and legal compliance'))+'</b></div>'+AO_COMPLY.map(function(c){
      return '<div class="aoComply"><b>'+esc(c[0])+'</b><small>'+esc(c[1])+'</small><p>'+esc(c[2])+'</p><span class="aoWhen">🕒 '+esc(c[3])+'</span></div>'; }).join('')+'</section>';
}

/* ---------- reports ---------- */
var GOV_PERS=[['q1','Q1'],['q2','Q2'],['q3','Q3'],['q4','Q4'],['y','Year']];
function govRange_(){
  var G=S.gov, y=G.year, p=G.per, pad=function(n){ return (n<10?'0':'')+n; };
  var m={ q1:[1,3], q2:[4,6], q3:[7,9], q4:[10,12], y:[1,12] }[p] || [1,12];
  var last=new Date(Date.UTC(y, m[1], 0)).getUTCDate();
  return { from:y+'-'+pad(m[0])+'-01', to:y+'-'+pad(m[1])+'-'+pad(last), label:(p==='y' ? gT_('Year')+' '+y : p.toUpperCase()+' '+y)+' · '+aoMon_(m[0]-1)+' – '+aoMon_(m[1]-1) };
}
function govLoad_(){
  var G=S.gov, R=govRange_(), key=S.ao.campus+'|'+R.from+'|'+R.to;
  if(G.loading || (G.key===key && (G.data || G.err))) return;
  G.loading=true; G.key=key; G.err=''; G.data=null;
  run('govReport',[S.auth.user,S.auth.pin,S.ao.campus,R.from,R.to],function(d){ if(G.key!==key) return; G.loading=false; if(d && d.ok && d.svi && d.ylt && d.ydc && d.yap){ d.notes=d.notes||{}; G.data=d; } else if(d && d.ok) G.err='load'; else G.err=(d && d.err) || 'load'; render(); },
    function(e){ if(G.key!==key) return; G.loading=false; G.err=(e && e.message) || 'load'; render(); });
}
function govN_(n){ return n==null ? '—' : Number(n).toLocaleString('en-US'); }
function govRow_(lab, val){ return '<tr><td>'+esc(gT_(lab))+'</td><td>'+val+'</td></tr>'; }
function govMF_(o){ return o ? esc(gT_('Male'))+' '+govN_(o.male!=null?o.male:o.m)+' · '+esc(gT_('Female'))+' '+govN_(o.female!=null?o.female:o.f) : '—'; }
function govKI_(o){ return o ? esc(gT_('Khmer'))+' '+govN_(o.khmer)+' · '+esc(gT_('International'))+' '+govN_(o.intl) : '—'; }
function govField_(part, f, lab, money){
  var G=S.gov, n=(G.data && G.data.notes && G.data.notes[part]) || {}, v=n[f]||'';
  return '<div class="govField"><label class="f" for="gov_'+part+'_'+f+'">'+esc(gT_(lab))+'</label>'+(money ?
    '<input id="gov_'+part+'_'+f+'" data-govf="'+part+'|'+f+'" inputmode="decimal" value="'+esc(v)+'" placeholder="0">' :
    '<textarea id="gov_'+part+'_'+f+'" data-govf="'+part+'|'+f+'" rows="3">'+esc(v)+'</textarea>')+'</div>';
}
function govSt_(part){ var G=S.gov, st=G.saving[part], n=(G.data && G.data.notes && G.data.notes[part]) || {};
  return '<small class="govSt" id="govSt_'+part+'">'+(st==='saving' ? esc(gT_('Saving…')) : st==='saved' ? '✓ '+esc(gT_('Saved')) : n.byName ? esc(gT_('Last saved by {name}',{name:n.byName})) : '')+'</small>'; }
function govGoal_(P, n){ var pct=P[4] ? Math.min(100, Math.round((Number(n)||0)/P[4]*100)) : 0;
  return '<div class="govGoal" data-govgoal="'+P[0]+'"><span class="govGoalTag">'+esc(gT_(P[5],{n:P[4]}))+'</span><div class="govBar"><i style="width:'+pct+'%"></i></div><small>'+govN_(n)+' / '+govN_(P[4])+'</small></div>'; }
function govProgHtml_(P){
  var G=S.gov, d=G.data, part=P[0], v=d[part], rows='', extra='', goalN=0;
  if(part==='svi'){
    v=v||{}; goalN=v.people||0;
    rows=govRow_('Total teams', govN_(v.teams))+govRow_('Total individuals', govN_(v.people))+govRow_('Male', govN_(v.men))+govRow_('Female', govN_(v.women))+govRow_('Countries', govN_((v.countries||[]).length)+((v.countries||[]).length ? ' <small>'+esc(v.countries.join(', '))+'</small>' : ''))+govRow_('Service hours', govN_(v.hours));
    extra=(v.list && v.list.length) ? '<details class="govFold" data-govfold="sviList"'+(G.open.sviList?' open':'')+'><summary>'+esc(gT_('Each team'))+' ('+v.list.length+')</summary><table class="govTbl govGrid"><tbody>'+v.list.map(function(x){ return '<tr data-govteam><td><b>'+esc(x.name)+'</b><br><small>'+esc(x.country)+'</small></td><td>'+govN_(x.size)+'<br><small>'+esc(gT_('Male'))+' '+govN_(x.males)+' · '+esc(gT_('Female'))+' '+govN_(x.females)+'</small></td><td>'+esc(aoFmtD_(x.from))+' –<br>'+esc(aoFmtD_(x.to))+'</td></tr>'; }).join('')+'</tbody></table></details>' : '<p class="hint" id="govSviNone">'+esc(gT_('No teams in this period.'))+'</p>';
    extra+=govField_(part,'activities','Activities and communities served');
  } else if(part==='ydc'){
    v=v||{}; var T=v.tool||{}; goalN=T.students||0;
    rows=govRow_('Locations', govN_(v.locations))+govRow_('Total classes', govN_(v.classes))+govRow_('Total students', govN_(T.students)+' <small>'+govMF_(v.sex)+'</small>')+govRow_('Teachers', govN_(v.teachers))+govRow_('Staff running it', govN_(v.team && v.team.total)+' <small>'+govMF_(v.team && v.team.sex)+'</small>')+
      (T.attendance!=null ? govRow_('Attendance', T.attendance+'%') : '');
    extra=(!v.tool ? '<p class="hint" id="govYdcNone">'+esc(gT_('The school tool has no students yet.'))+'</p>' : '')+
      (v.levels && v.levels.length ? '<details class="govFold" data-govfold="ydcLv"'+(G.open.ydcLv?' open':'')+'><summary>'+esc(gT_('By level'))+'</summary><table class="govTbl"><tbody>'+v.levels.map(function(l){ return '<tr><td>'+esc(l.level ? gT_('Level')+' '+l.level : gT_('Level not set'))+'</td><td>'+govN_(l.n)+'</td></tr>'; }).join('')+'</tbody></table></details>' : '')+
      (v.quarters && v.quarters.length ? '<div class="govSub"><b>'+esc(gT_('Quarter book'))+'</b><table class="govTbl govGrid"><thead><tr><th></th><th>'+esc(gT_('Students'))+'</th><th>'+esc(gT_('Passed'))+'</th><th>'+esc(gT_('Failed'))+'</th></tr></thead><tbody>'+v.quarters.map(function(q){ return '<tr data-govq="'+esc(q.q)+'"><td><b>'+esc(q.q)+'</b></td><td>'+govN_(q.students)+'</td><td>'+govN_(q.passed)+'</td><td>'+govN_(q.failed)+'</td></tr>'; }).join('')+'</tbody></table></div>' : '');
    if(!goalN && v.quarters && v.quarters.length) goalN=v.quarters[v.quarters.length-1].students||0;
  } else if(part==='ylt'){
    v=v||{}; var Sc=v.schools||[], sum=function(k){ return Sc.reduce(function(a,x){ return a+(Number(x[k])||0); },0); }, o=v.outreach;
    goalN=sum('students');
    rows=govRow_('Students', govN_(sum('students'))+' <small>'+esc(gT_('Male'))+' '+govN_(sum('male'))+' · '+esc(gT_('Female'))+' '+govN_(sum('female'))+'</small><br><small>'+govKI_({ khmer:sum('khmer'), intl:sum('intl') })+'</small>')+
      govRow_('Staff', govN_(v.staff && v.staff.total)+' <small>'+govMF_(v.staff && v.staff.sex)+'</small><br><small>'+govKI_(v.staff && v.staff.from)+'</small>')+
      govRow_('Outreach locations', o ? govN_((o.places||[]).length)+((o.places||[]).length ? ' <small>'+esc(o.places.join(', '))+'</small>' : '') : '—')+
      govRow_('Graduations', govN_(sum('graduated')));
    extra=Sc.length ? '<table class="govTbl govGrid" id="govYltTbl"><thead><tr><th>'+esc(gT_('School'))+'</th><th>'+esc(gT_('Students'))+'</th><th>'+esc(gT_('Graduations'))+'</th><th>'+esc(gT_('Applied'))+'</th><th>'+esc(gT_('Accepted'))+'</th></tr></thead><tbody>'+
      Sc.map(function(x){ return '<tr data-govschool="'+esc(x.school)+'"><td><b>'+esc(x.school)+'</b></td><td>'+govN_(x.students)+'</td><td>'+govN_(x.graduated)+'</td><td>'+govN_(x.applied)+'</td><td>'+govN_(x.accepted)+'</td></tr>'; }).join('')+'</tbody></table>' : '<p class="hint" id="govYltNone">'+esc(gT_('No training school students in this period.'))+'</p>';
  } else if(part==='yap'){
    v=v||{}; goalN=v.total||0;
    rows=govRow_('Locations', esc(aoCampusName_(S.ao.campus)))+govRow_('Total participants', govN_(v.total)+' <small>'+govMF_(v.sex)+'</small><br><small>'+govKI_(v.from)+'</small>')+govRow_('Joined', govN_(v.joined))+govRow_('Left', govN_(v.left));
    extra=(v.list && v.list.length ? '<details class="govFold" data-govfold="yapList"'+(G.open.yapList?' open':'')+'><summary>'+esc(gT_('Everyone'))+' ('+v.list.length+')</summary><table class="govTbl"><tbody>'+v.list.map(function(x){ return '<tr><td><b>'+esc(x.name)+'</b><br><small>'+esc(x.ministry ? t(x.ministry) : t(x.dept))+'</small></td></tr>'; }).join('')+'</tbody></table></details>' : '')+
      '<p class="hint">'+esc(gT_('Staff marked YAP on their profile. {n} staff have no kind of staff set.',{n:v.unsetType||0}))+'</p>'+
      govField_(part,'sponsor','Support provided for sponsor families')+govField_(part,'plans','Development plans, mentoring and training given');
  }
  return '<section class="card govSec" id="govSec_'+part+'" data-govsec="'+part+'"><div class="govSecHead"><span class="govCode">'+esc(P[1])+'</span><div><b>'+esc(gT_(P[2]))+'</b><small>'+esc(gT_(P[3]))+'</small></div></div>'+
    govGoal_(P, goalN)+'<table class="govTbl govRep"><tbody>'+rows+'</tbody></table>'+extra+
    '<div class="govMoney">'+govField_(part,'budget','Budget ($)',true)+govField_(part,'actual','Actual expenses ($)',true)+'</div>'+
    '<div class="govChal"><b>'+esc(gT_('Challenges and solutions'))+'</b><p class="hint">'+esc(gT_('Name it · say what you tried · say what you still need · say whether it is improving.'))+' '+esc(gT_('Not "we need more staff" — say what you are actually facing.'))+'</p>'+govField_(part,'challenges','Challenges and solutions')+'</div>'+govSt_(part)+'</section>';
}
function govHtml_(){
  var G=S.gov, R=govRange_(), yNow=Number(aoToday_().slice(0,4)), years=[]; for(var y=2025; y<=yNow; y++) years.push(y);
  var h='<p class="hint">'+esc(gT_('Drawn from what the app already gathers. Type the rest, then export the PDF.'))+'</p>'+
    '<div class="chips aoChips" id="govYears">'+years.map(function(y){ return '<button type="button" class="chip'+(G.year===y?' on':'')+'" data-govyear="'+y+'" aria-pressed="'+(G.year===y)+'">'+y+'</button>'; }).join('')+'</div>'+
    '<div class="chips aoChips" id="govPers">'+GOV_PERS.map(function(p){ return '<button type="button" class="chip'+(G.per===p[0]?' on':'')+'" data-govper="'+p[0]+'" aria-pressed="'+(G.per===p[0])+'">'+esc(p[0]==='y' ? gT_('Year') : p[1])+'</button>'; }).join('')+'</div>'+
    '<div class="govTop"><b id="govRange">'+esc(R.label)+'</b><span><button type="button" class="btn sm" id="govPdf">📄 '+esc(gT_('Export PDF'))+'</button><button type="button" class="btn ghost sm" id="govCopy">📋 '+esc(gT_('Copy as text'))+'</button></span></div>';
  if(G.err && !G.data) return h+'<div class="card"><p>'+esc(gT_("Couldn't load it."))+' <small>'+esc(G.err)+'</small></p><button type="button" class="btn" id="govRetry">'+esc(gT_('Try again'))+'</button></div>';
  if(!G.data){ govLoad_(); return h+'<p class="hint" id="govLoading">'+esc(gT_('Loading…'))+'</p>'; }
  return h+'<div id="govProgs">'+AO_PROG.map(govProgHtml_).join('')+'</div>';
}
/* the report as text, and as a page to print (Save as PDF) */
function govText_(){
  var G=S.gov, d=G.data, R=govRange_(); if(!d) return '';
  var L=['YWAM GP · '+aoCampusName_(d.campus)+' · '+gT_('Reports'), R.label, ''];
  AO_PROG.forEach(function(P){
    var p=P[0], v=d[p]||{}, n=d.notes[p]||{};
    L.push(P[1]+' — '+gT_(P[2]));
    if(p==='svi') L.push(gT_('Total teams')+': '+govN_(v.teams), gT_('Total individuals')+': '+govN_(v.people)+' ('+gT_('Male')+' '+govN_(v.men)+', '+gT_('Female')+' '+govN_(v.women)+')', gT_('Countries')+': '+(v.countries||[]).join(', '));
    if(p==='svi') (v.list||[]).forEach(function(x){ L.push('  · '+x.name+' ('+x.country+') — '+x.size+' ['+x.males+'/'+x.females+'] '+x.from+' → '+x.to); });
    if(p==='ydc'){ var T=v.tool||{}; L.push(gT_('Locations')+': '+govN_(v.locations), gT_('Total classes')+': '+govN_(v.classes), gT_('Total students')+': '+govN_(T.students)+' ('+gT_('Male')+' '+govN_(v.sex&&v.sex.m)+', '+gT_('Female')+' '+govN_(v.sex&&v.sex.f)+')', gT_('Teachers')+': '+govN_(v.teachers)+' · '+gT_('Staff running it')+': '+govN_(v.team&&v.team.total)); }
    if(p==='ylt'){ (v.schools||[]).forEach(function(x){ L.push(x.school+': '+gT_('Students')+' '+x.students+' ('+gT_('Male')+' '+x.male+', '+gT_('Female')+' '+x.female+'; '+gT_('Khmer')+' '+x.khmer+', '+gT_('International')+' '+x.intl+') · '+gT_('Graduations')+' '+x.graduated); });
      if(v.staff) L.push(gT_('Staff')+': '+v.staff.total+' ('+gT_('Male')+' '+v.staff.sex.male+', '+gT_('Female')+' '+v.staff.sex.female+'; '+gT_('Khmer')+' '+v.staff.from.khmer+', '+gT_('International')+' '+v.staff.from.intl+')');
      if(v.outreach) L.push(gT_('Outreach locations')+': '+(v.outreach.places||[]).join(', ')); }
    if(p==='yap') L.push(gT_('Total participants')+': '+govN_(v.total)+' ('+gT_('Male')+' '+govN_(v.sex&&v.sex.male)+', '+gT_('Female')+' '+govN_(v.sex&&v.sex.female)+')');
    [['activities','Activities and communities served'],['sponsor','Support provided for sponsor families'],['plans','Development plans, mentoring and training given'],['budget','Budget ($)'],['actual','Actual expenses ($)'],['challenges','Challenges and solutions']].forEach(function(f){ if(n[f[0]]) L.push(gT_(f[1])+': '+n[f[0]]); });
    L.push('');
  });
  return L.join('\n');
}
function govPrintHtml_(){
  var d=S.gov.data, R=govRange_(), card=document.getElementById('govProgs');
  var html=card ? card.cloneNode(true) : null;
  if(html){ html.querySelectorAll('textarea,input').forEach(function(x){ var p=document.createElement('p'); p.className='govPrintText'; p.textContent=x.value||'—'; x.parentNode.replaceChild(p, x); });
    html.querySelectorAll('details').forEach(function(x){ x.setAttribute('open',''); }); html.querySelectorAll('.govSt').forEach(function(x){ x.remove(); }); }
  return '<div class="govPrintHead"><b>YWAM GP · '+esc(aoCampusName_(d.campus))+'</b><h1>'+esc(gT_('Reports'))+' · '+esc(R.label)+'</h1><small>'+esc(aoFmtD_(R.from))+' – '+esc(aoFmtD_(R.to))+'</small></div>'+(html ? html.innerHTML : '');
}
function govSave_(part, field, value){
  var G=S.gov, R=govRange_(), key=G.key; G.saving[part]='saving';
  var st=document.getElementById('govSt_'+part); if(st) st.textContent=gT_('Saving…');
  run('govReportSet',[S.auth.user,S.auth.pin,S.ao.campus,R.from,R.to,part,field,value],function(d){
    if(G.key!==key) return;
    if(d && d.ok){ if(G.data && G.data.notes) G.data.notes[part]=d.note; G.saving[part]='saved'; } else { G.saving[part]=''; showMsg(t('Could not save')); }
    var s2=document.getElementById('govSt_'+part); if(s2) s2.textContent=G.saving[part]==='saved' ? '✓ '+gT_('Saved') : '';
  }, function(){ G.saving[part]=''; showMsg(t('Could not save')); });
}

/* ---------- documents ---------- */
function aoDocsHtml_(){
  var A=S.ao, F=S.aod, D=A.data, today=D.today||aoToday_(), q=(F.q||'').toLowerCase();
  var progs=[['all','All']].concat(AO_PROG.map(function(p){ return [p[0], p[1]]; }), [['general','Organization']]);
  var list=(D.docs||[]).filter(function(d){ return (F.prog==='all' || d.prog===F.prog) && (!q || (d.name+' '+d.note+' '+(d.file?d.file.name:'')).toLowerCase().indexOf(q)>-1); });
  var count=function(k){ return (D.docs||[]).filter(function(d){ return k==='all' || d.prog===k; }).length; };
  var h='<div class="chips aoChips" id="aoDocProgs">'+progs.map(function(p){ return '<button type="button" class="chip'+(F.prog===p[0]?' on':'')+'" data-aodprog="'+p[0]+'" aria-pressed="'+(F.prog===p[0])+'">'+esc(p[0]==='all'||p[0]==='general' ? gT_(p[1]) : p[1])+' <small>'+count(p[0])+'</small></button>'; }).join('')+'</div>'+
    '<div class="aoDocBar"><input type="search" id="aoDocFind" placeholder="🔎 '+esc(gT_('Find a document'))+'" value="'+esc(F.q||'')+'"><button type="button" class="btn sm" id="aoDocAdd">＋ '+esc(gT_('Add a document'))+'</button></div>';
  h+='<details class="card aoWhere" id="aoWhere"><summary>🧭 '+esc(gT_('What goes where'))+'</summary><table class="aoWhereTbl">'+AO_WHERE.map(function(w){ return '<tr><td>'+esc(gT_(w[0]))+'</td><td><b>'+esc(gT_(w[1]))+'</b> · '+esc(gT_(w[2]))+'</td></tr>'; }).join('')+'</table><p class="hint">'+esc(gT_("Teams' and staff's own legal forms are signed in the app — nothing to upload for those."))+'</p></details>';
  if(F.form) h+=aoDocFormHtml_();
  h+=list.length ? '<div class="aoDocs" id="aoDocs">'+list.map(function(d){
    var kind=(AO_KIND.filter(function(k){ return k[0]===d.kind; })[0]||AO_KIND[AO_KIND.length-1]);
    return '<div class="aoDoc" data-aodoc="'+esc(d.id)+'"><div class="aoDocIc" aria-hidden="true">'+(d.file && /^image\//.test(d.file.mime) ? '🖼️' : d.file && /pdf/.test(d.file.mime) ? '📄' : d.file ? '📎' : '🗒️')+'</div><div class="aoDocMain"><b>'+esc(d.name)+'</b><small>'+
      esc([d.prog==='general' ? gT_('Organization') : d.prog.toUpperCase(), gT_(kind[1]), d.date ? aoFmtD_(d.date) : ''].filter(Boolean).join(' · '))+'</small>'+(d.expires ? aoExpHtml_(d.expires, today) : '')+(d.note ? '<p>'+esc(d.note)+'</p>' : '')+'</div>'+
      '<div class="aoDocBtns">'+(d.file ? '<button type="button" class="btn sm" data-aodopen="'+esc(d.id)+'">'+esc(gT_('Open'))+'</button>' : '')+'<button type="button" class="btn ghost sm" data-aodedit="'+esc(d.id)+'">'+esc(gT_('Edit'))+'</button></div></div>'; }).join('')+'</div>' :
    '<p class="hint" id="aoDocNone">'+esc(gT_('No documents here yet.'))+'</p>';
  return h;
}
function aoDocFormHtml_(){
  var f=S.aod.form;
  return '<form class="card aoDocForm" id="aoDocForm"><div class="govField"><label class="f" for="aodName">'+esc(gT_('Name'))+'</label><input id="aodName" value="'+esc(f.name||'')+'" maxlength="140"></div>'+
    '<div class="aoTwo"><div class="govField"><label class="f" for="aodProg">'+esc(gT_('Program'))+'</label><select id="aodProg">'+AO_PROG.map(function(p){ return '<option value="'+p[0]+'"'+(f.prog===p[0]?' selected':'')+'>'+p[1]+' · '+esc(gT_(p[2]))+'</option>'; }).join('')+'<option value="general"'+(f.prog==='general'?' selected':'')+'>'+esc(gT_('Organization'))+'</option></select></div>'+
    '<div class="govField"><label class="f" for="aodKind">'+esc(gT_('Kind'))+'</label><select id="aodKind">'+AO_KIND.map(function(k){ return '<option value="'+k[0]+'"'+(f.kind===k[0]?' selected':'')+'>'+esc(gT_(k[1]))+'</option>'; }).join('')+'</select></div></div>'+
    '<div class="aoTwo"><div class="govField"><label class="f" for="aodDate">'+esc(gT_('Date'))+'</label><input type="date" id="aodDate" value="'+esc(f.date||'')+'"></div><div class="govField"><label class="f" for="aodExp">'+esc(gT_('Expires'))+'</label><input type="date" id="aodExp" value="'+esc(f.expires||'')+'"></div></div>'+
    '<div class="govField"><label class="f" for="aodNote">'+esc(gT_('Note'))+'</label><textarea id="aodNote" rows="2">'+esc(f.note||'')+'</textarea></div>'+
    '<div class="govField"><label class="f" for="aodFile">'+esc(gT_('File'))+(f.fileName ? ' · <small>'+esc(f.fileName)+'</small>' : '')+'</label><input type="file" id="aodFile" accept=".pdf,image/*,.doc,.docx,.xls,.xlsx,.csv,.txt"></div>'+
    '<div class="aoFormBtns"><button type="submit" class="btn" id="aodSave"'+(S.aod.busy?' disabled':'')+'>'+esc(S.aod.busy ? gT_('Saving…') : gT_('Save'))+'</button><button type="button" class="btn ghost" id="aodCancel">'+esc(gT_('Cancel'))+'</button>'+(f.id ? '<button type="button" class="btn ghost danger" id="aodDel">'+esc(gT_('Delete'))+'</button>' : '')+'</div></form>';
}

/* ---------- letters & MOUs ---------- */
function aoLettersHtml_(){
  var D=S.ao.data, today=D.today||aoToday_();
  var ag=(D.docs||[]).filter(function(d){ return d.kind==='mou' || d.kind==='agreement' || d.kind==='registration'; });
  var agH='<section class="card aoCard" id="aoAgree"><div class="aoCardHead"><b>🏛️ '+esc(gT_('Our agreements with the government'))+'</b></div>'+(ag.length ? ag.map(function(d){ var kind=(AO_KIND.filter(function(k){ return k[0]===d.kind; })[0]||AO_KIND[AO_KIND.length-1]);
    return '<p class="aoLine" data-aoagree="'+esc(d.id)+'">'+(d.file ? '<button type="button" class="linkbtn" data-aodopen="'+esc(d.id)+'">📄 '+esc(d.name)+'</button>' : '<b>'+esc(d.name)+'</b>')+' · '+esc(gT_(kind[1]))+(d.date ? ' · '+esc(aoFmtD_(d.date)) : '')+(d.expires ? ' · '+aoExpHtml_(d.expires, today)+(d.kind!=='registration' ? ' <small>'+esc(gT_('Ask to renew by {d}',{d:aoFmtD_(aoAddDays_(d.expires,-90))}))+'</small>' : '') : '')+'</p>'; }).join('') :
    '<p class="hint">'+esc(gT_('Add the MOU, the project agreements and the tax certificate under Documents and they show here with their end dates.'))+'</p>')+'</section>';
  return agH+'<p class="hint">'+esc(gT_('Support letters are renewed every three years for all four programs. Start a year early; each step depends on the one before it.'))+'</p>'+
    AO_PROG.map(function(P){
      var L=D.letters[P[0]]||{}, docs=(D.docs||[]).filter(function(d){ return d.prog===P[0] && (d.kind==='letter' || d.kind==='mou'); });
      return '<section class="card aoLet" data-aolet="'+P[0]+'"><div class="govSecHead"><span class="govCode">'+esc(P[1])+'</span><div><b>'+esc(gT_(P[2]))+'</b></div></div><div class="aoSteps">'+
        AO_STEPS.map(function(st, i){ var x=L[st[0]]||{};
          return (i ? '<span class="aoArrow" aria-hidden="true">→</span>' : '')+'<div class="aoStep'+(x.date?' got':'')+(x.expires && x.expires<today ? ' gone' : x.expires && x.expires<=aoAddDays_(today,365) ? ' soon' : '')+'" data-aostep="'+P[0]+'|'+st[0]+'"><small>'+(i+1)+' · '+esc(gT_(st[1]))+'</small>'+
            '<label>'+esc(gT_('Received'))+'<input type="date" data-aolf="'+P[0]+'|'+st[0]+'|date" value="'+esc(x.date||'')+'"></label><label>'+esc(gT_('Expires'))+'<input type="date" data-aolf="'+P[0]+'|'+st[0]+'|expires" value="'+esc(x.expires||'')+'"></label>'+
            (x.expires ? aoExpHtml_(x.expires, today) : '')+'</div>'; }).join('')+'</div>'+
        (docs.length ? '<div class="aoLetDocs"><small>'+esc(gT_('Their letters and MOUs'))+'</small>'+docs.map(function(d){ return d.file ? '<button type="button" class="linkbtn" data-aodopen="'+esc(d.id)+'">📄 '+esc(d.name)+'</button>' : '<span>🗒️ '+esc(d.name)+'</span>'; }).join('')+'</div>' : '')+'</section>';
    }).join('');
}

/* ---------- staff (everyone on the campus, for the government's staff list) ---------- */
function aosLoad_(){
  var A=S.ao, T=S.aos, key=A.campus;
  if(T.loading || (T.key===key && (T.data || T.err))) return;
  T.loading=true; T.key=key; T.err=''; T.data=null;
  run('aoStaff',[S.auth.user,S.auth.pin,A.campus],function(d){ if(T.key!==key) return; T.loading=false; if(d && d.ok){ d.people=d.people||[]; d.caps=d.caps||{}; T.data=d; } else T.err=(d && d.err) || 'load'; render(); },
    function(e){ if(T.key!==key) return; T.loading=false; T.err=(e && e.message) || 'load'; render(); });
}
function aosProj_(p){ return p.rec.project || p.auto; }
function aosLocal_(p){ return p.khmer===true; }
function aosContract_(p, today){
  var c=p.contract||{};
  if(c.state==='none') return { cls:'bad', t:gT_('No contract') };
  if(c.state==='expired') return { cls:'bad', t:gT_('Contract ended {d}',{d:aoFmtD_(c.ends)}) };
  return { cls:c.soon ? 'soon' : 'ok', t:gT_('Contract to {d}',{d:aoFmtD_(c.ends)}) };
}
function aosPermit_(p, today){
  if(p.khmer!==false) return null;
  var d=p.rec.permit; if(!d) return { cls:'soon', t:gT_('Work permit not entered') };
  if(d<today) return { cls:'bad', t:gT_('Work permit ended {d}',{d:aoFmtD_(d)}) };
  return { cls:d<=aoAddDays_(today,60) ? 'soon' : 'ok', t:gT_('Work permit to {d}',{d:aoFmtD_(d)}) };
}
function aosKindName_(k){ var x=AO_SK.filter(function(a){ return a[0]===k; })[0]; return x ? gT_(x[1]) : k; }
function aosPjName_(k){ var x=AO_PJ.filter(function(a){ return a[0]===k; })[0]; return x ? gT_(x[1]) : k; }
function aosHtml_(){
  var A=S.ao, T=S.aos;
  if(T.err && !T.data) return '<div class="card"><p>'+esc(gT_("Couldn't load it."))+' <small>'+esc(T.err)+'</small></p><button type="button" class="btn" id="aosRetry">'+esc(gT_('Try again'))+'</button></div>';
  if(!T.data){ aosLoad_(); return '<p class="hint" id="aosLoading">'+esc(gT_('Loading…'))+'</p>'; }
  var D=T.data, P=D.people||[], today=D.today||aoToday_(), q=(T.q||'').toLowerCase();
  var n=function(k){ return P.filter(function(p){ return k==='all' || p.kind===k; }).length; };
  var kh=P.filter(aosLocal_).length, intl=P.filter(function(p){ return p.khmer===false; }).length;
  var h='<div class="aosTiles" id="aosTiles">'+AO_SK.map(function(k){ var c=n(k[0]); if(k[0]==='unset' && !c) return '';
      return '<button type="button" class="aosTile'+(T.grp===k[0]?' on':'')+'" data-aosgrp="'+k[0]+'" aria-pressed="'+(T.grp===k[0])+'"><b>'+c+'</b><span>'+esc(gT_(k[1]))+'</span></button>'; }).join('')+'</div>'+
    '<p class="hint" id="aosMix">'+esc(gT_('Khmer'))+' '+kh+' · '+esc(gT_('International'))+' '+intl+(P.length-kh-intl ? ' · '+esc(gT_('Country not set'))+' '+(P.length-kh-intl) : '')+'</p>';
  /* for the government: expatriate and local staff on each program, against the agreement */
  var caps=D.caps||{};
  h+='<section class="card aoCard" id="aosGov"><div class="aoCardHead"><b>🏛️ '+esc(gT_('Staff on each program'))+'</b><button type="button" class="linkbtn" id="aosCapsEdit">'+esc(T.capsEdit ? gT_('Done') : gT_('Set the limits'))+'</button></div>'+
    '<p class="hint">'+esc(gT_('Each project agreement allows a number of expatriate and local staff. Who counts where is set on each person below.'))+'</p>'+
    '<table class="aosGovTbl"><thead><tr><th></th><th>'+esc(gT_('Expatriate'))+'</th><th>'+esc(gT_('Local'))+'</th></tr></thead><tbody>'+AO_PJ.map(function(pj){
      var on=P.filter(function(p){ return aosProj_(p)===pj[0]; }), ex=on.filter(function(p){ return p.khmer===false; }).length, lo=on.filter(aosLocal_).length, c=caps[pj[0]]||{};
      var cell=function(v, cap, f){ return T.capsEdit && pj[0]!=='base' ? '<td>'+v+' / <input type="number" min="0" max="999" inputmode="numeric" class="aosCap" data-aoscap="'+pj[0]+'|'+f+'" value="'+(cap||'')+'" aria-label="'+esc(pj[1]+' '+f)+'"></td>' : '<td class="'+(cap && v>cap ? 'over' : '')+'">'+v+(cap ? ' / '+cap : '')+'</td>'; };
      return '<tr data-aospj="'+pj[0]+'"><td><b>'+esc(gT_(pj[1]))+'</b></td>'+cell(ex, c.expat, 'expat')+cell(lo, c.local, 'local')+'</tr>'; }).join('')+'</tbody></table>'+
    (T.capsEdit ? '<button type="button" class="btn sm" id="aosCapsSave">'+esc(gT_('Save the limits'))+'</button>' : '')+'</section>';
  /* needs attention */
  var att=P.filter(function(p){ var c=aosContract_(p, today), w=aosPermit_(p, today); return c.cls==='bad' || (w && w.cls!=='ok'); });
  if(att.length) h+='<p class="aosAtt" id="aosAtt">⚠️ '+esc(gT_('{n} people need a contract or work permit looked at',{n:att.length}))+' <button type="button" class="linkbtn" data-aosgrp="att">'+esc(gT_('Show them'))+'</button></p>';
  h+='<div class="aoDocBar aosBar"><input type="search" id="aosFind" placeholder="🔎 '+esc(gT_('Find someone'))+'" value="'+esc(T.q||'')+'"><button type="button" class="btn ghost sm" id="aosCsv">⬇ '+esc(gT_('Download (CSV)'))+'</button><button type="button" class="btn ghost sm" id="aosPrint">🖨 '+esc(gT_('Print or PDF'))+'</button></div>';
  var list=P.filter(function(p){ if(T.grp==='att') return att.indexOf(p)>-1; return T.grp==='all' || p.kind===T.grp; });
  h+=list.length ? '<div class="aosList" id="aosList">'+list.map(function(p){
    var c=aosContract_(p, today), w=aosPermit_(p, today), open=T.open===p.id;
    var hay=(p.name+' '+p.dept+' '+p.ministry+' '+p.country+' '+p.phone).toLowerCase();
    return '<div class="aosRow'+(open?' open':'')+'" data-aosrow="'+esc(p.id)+'"'+(q && hay.indexOf(q)<0 ? ' style="display:none"' : '')+'><button type="button" class="aosHead" data-aosopen="'+esc(p.id)+'" aria-expanded="'+open+'">'+
      '<span class="aosName"><b>'+esc(p.name)+'</b><small>'+esc([p.title || p.ministry, p.dept].filter(Boolean).filter(function(x, i, a){ return a.indexOf(x)===i; }).join(' · '))+'</small></span>'+
      '<span class="aosTags"><span class="aosTag k-'+p.kind+'">'+esc(aosKindName_(p.kind))+'</span><span class="aosTag">'+esc(p.khmer===true ? gT_('Khmer') : p.khmer===false ? (p.country || gT_('International')) : gT_('Country not set'))+'</span><span class="aosTag pj">'+esc(aosPjName_(aosProj_(p)))+'</span></span>'+
      '<span class="aosFacts">'+(p.phone ? '<span>📞 '+esc(p.phone)+'</span>' : '<span class="aosNo">📞 —</span>')+'<span class="aosC '+c.cls+'">'+esc(c.t)+'</span>'+(w ? '<span class="aosC '+w.cls+'">'+esc(w.t)+'</span>' : '')+'</span></button>'+
      (open ? aosFormHtml_(p) : '')+'</div>'; }).join('')+'</div>' : '<p class="hint" id="aosNone">'+esc(gT_('Nobody here.'))+'</p>';
  return h;
}
function aosFormHtml_(p){
  var r=p.rec, f=function(id, lab, v, type, ph){ return '<div class="govField"><label class="f" for="'+id+'">'+esc(gT_(lab))+'</label><input id="'+id+'"'+(type ? ' type="'+type+'"' : '')+' value="'+esc(v||'')+'"'+(ph ? ' placeholder="'+esc(ph)+'"' : '')+'></div>'; };
  return '<form class="aosForm" id="aosForm">'+
    '<p class="hint">'+esc(gT_('From their profile and HR: phone, contract, ministry. Kept here for the government: the rest.'))+(p.phone ? ' · <a href="tel:'+esc(p.phone.replace(/[^\d+]/g,''))+'">'+esc(gT_('Call'))+'</a>' : '')+'</p>'+
    '<div class="aoTwo"><div class="govField"><label class="f" for="aosProj">'+esc(gT_('Counts under'))+'</label><select id="aosProj"><option value="">'+esc(gT_('Auto'))+' · '+esc(aosPjName_(p.auto))+'</option>'+AO_PJ.map(function(x){ return '<option value="'+x[0]+'"'+(r.project===x[0]?' selected':'')+'>'+esc(gT_(x[1]))+'</option>'; }).join('')+'</select></div>'+
    f('aosPos', 'Position', r.position, '', p.title || p.ministry)+'</div>'+
    '<div class="aoTwo">'+f('aosPass', 'Passport or ID number', r.passport)+f('aosStart', 'Started work', r.start || (p.contract.first ? p.contract.first+'-01' : ''), 'date')+'</div>'+
    '<div class="aoTwo">'+f('aosPermit', 'Work permit until', r.permit, 'date')+f('aosVisa', 'Visa until', r.visa, 'date')+'</div>'+
    '<div class="govField"><label class="f" for="aosFam">'+esc(gT_('Family with them in Cambodia'))+'</label><input id="aosFam" value="'+esc(r.family||'')+'" maxlength="300"></div>'+
    '<div class="govField"><label class="f" for="aosAddr">'+esc(gT_('Address in Cambodia'))+'</label><input id="aosAddr" value="'+esc(r.address||'')+'" maxlength="300"></div>'+
    '<div class="govField"><label class="f" for="aosNote">'+esc(gT_('Note'))+'</label><textarea id="aosNote" rows="2" maxlength="500">'+esc(r.note||'')+'</textarea></div>'+
    '<div class="aoFormBtns"><button type="submit" class="btn" id="aosSave"'+(S.aos.busy?' disabled':'')+'>'+esc(S.aos.busy ? gT_('Saving…') : gT_('Save'))+'</button><button type="button" class="btn ghost" data-aosopen="'+esc(p.id)+'">'+esc(gT_('Close'))+'</button>'+(r.byName ? '<small class="hint">'+esc(gT_('Last saved by {name}',{name:r.byName}))+'</small>' : '')+'</div></form>';
}
function aosRows_(){
  var D=S.aos.data, P=(D && D.people)||[];
  return P.map(function(p){ var r=p.rec, c=p.contract||{};
    return { name:p.name, country:p.country || '', passport:r.passport, position:r.position || p.title || p.ministry, kind:aosKindName_(p.kind), yap:p.kind==='yap' ? 'Yes' : 'No',
      program:aosPjName_(aosProj_(p)), start:r.start || (c.first ? c.first+'-01' : ''), ends:c.ends || '', permit:r.permit, visa:r.visa, family:r.family, address:r.address, phone:p.phone, email:p.email }; });
}
var AOS_COLS=[['name','Full name'],['country','Nationality'],['passport','Passport or ID number'],['position','Position'],['kind','Kind of staff'],['yap','YAP'],['program','Program'],['start','Started work'],['ends','Contract ends'],['permit','Work permit until'],['visa','Visa until'],['family','Family with them in Cambodia'],['address','Address in Cambodia'],['phone','Phone'],['email','Email']];
function aosCsv_(){
  var q=function(v){ v=String(v==null?'':v); return /[",\n]/.test(v) ? '"'+v.replace(/"/g,'""')+'"' : v; };
  return [AOS_COLS.map(function(c){ return q(c[1]); }).join(',')].concat(aosRows_().map(function(r){ return AOS_COLS.map(function(c){ return q(r[c[0]]); }).join(','); })).join('\n');
}
function aosPrintHtml_(){
  var cols=AOS_COLS.filter(function(c){ return c[0]!=='email'; });
  return '<div class="govPrint"><h1>'+esc(gT_('Staff list'))+' · YWAM GP '+esc(aoCampusName_(S.ao.campus))+'</h1><p>'+esc(aoFmtD_(aoToday_()))+' · '+aosRows_().length+' '+esc(gT_('people'))+'</p>'+
    '<table class="aosPrintTbl"><thead><tr>'+cols.map(function(c){ return '<th>'+esc(gT_(c[1]))+'</th>'; }).join('')+'</tr></thead><tbody>'+
    aosRows_().map(function(r){ return '<tr>'+cols.map(function(c){ return '<td>'+esc(r[c[0]]||'')+'</td>'; }).join('')+'</tr>'; }).join('')+'</tbody></table></div>';
}
function bindAos_(P){
  var A=S.ao, T=S.aos;
  var rt=document.getElementById('aosRetry'); if(rt) rt.onclick=function(){ T.err=''; T.key=''; render(); };
  P.querySelectorAll('[data-aosgrp]').forEach(function(b){ b.onclick=function(){ var g=b.getAttribute('data-aosgrp'); T.grp=(T.grp===g && g!=='all') ? 'all' : g; render(); }; });
  P.querySelectorAll('[data-aosopen]').forEach(function(b){ b.onclick=function(){ var id=b.getAttribute('data-aosopen'); T.open=T.open===id ? null : id; render(); var f=document.getElementById('aosForm'); if(f && f.scrollIntoView) f.scrollIntoView({ block:'nearest' }); }; });
  var fd=document.getElementById('aosFind'); if(fd) fd.oninput=function(){ T.q=fd.value; var q=fd.value.toLowerCase();
    P.querySelectorAll('[data-aosrow]').forEach(function(x){ x.style.display=!q || x.querySelector('.aosHead').textContent.toLowerCase().indexOf(q)>-1 ? '' : 'none'; }); };
  var ce=document.getElementById('aosCapsEdit'); if(ce) ce.onclick=function(){ T.capsEdit=!T.capsEdit; render(); };
  var cs=document.getElementById('aosCapsSave'); if(cs) cs.onclick=function(){ var caps={};
    P.querySelectorAll('[data-aoscap]').forEach(function(i){ var k=i.getAttribute('data-aoscap').split('|'); caps[k[0]]=caps[k[0]]||{}; caps[k[0]][k[1]]=i.value; });
    run('aoCapsSet',[S.auth.user,S.auth.pin,A.campus,caps],function(d){ if(d && d.ok){ T.data.caps=d.caps; T.capsEdit=false; showMsg(gT_('Saved')); } else showMsg(t('Could not save')); render(); }); };
  var cv=document.getElementById('aosCsv'); if(cv) cv.onclick=function(){
    var blob=new Blob(['\ufeff'+aosCsv_()], { type:'text/csv' }), a=document.createElement('a');
    a.href=URL.createObjectURL(blob); a.download='staff-list-'+A.campus+'-'+aoToday_()+'.csv'; document.body.appendChild(a); a.click(); setTimeout(function(){ URL.revokeObjectURL(a.href); a.remove(); }, 500); };
  var pr=document.getElementById('aosPrint'); if(pr) pr.onclick=function(){
    var root=document.getElementById('govPrintRoot'); if(!root){ root=document.createElement('div'); root.id='govPrintRoot'; document.body.appendChild(root); }
    root.innerHTML=aosPrintHtml_();
    var off=function(){ document.body.classList.remove('govPrintOn'); root.innerHTML=''; window.removeEventListener('afterprint', off); };
    document.body.classList.add('govPrintOn'); window.addEventListener('afterprint', off);
    setTimeout(function(){ window.print(); }, 60);
  };
  var fm=document.getElementById('aosForm');
  if(fm) fm.onsubmit=function(e){ e.preventDefault(); var id=T.open, v=function(x){ return (document.getElementById(x)||{}).value||''; };
    var rec={ project:v('aosProj'), position:v('aosPos'), passport:v('aosPass'), start:v('aosStart'), permit:v('aosPermit'), visa:v('aosVisa'), family:v('aosFam'), address:v('aosAddr'), note:v('aosNote') };
    T.busy=true; render();
    run('aoStaffSet',[S.auth.user,S.auth.pin,A.campus,id,rec],function(d){ T.busy=false;
      if(d && d.ok){ var p=(T.data.people||[]).filter(function(x){ return x.id===id; })[0]; if(p) p.rec=d.rec; T.open=null; showMsg(gT_('Saved')); } else showMsg(t('Could not save'));
      render(); }, function(){ T.busy=false; showMsg(t('Could not save')); render(); }); };
}

/* ---------- binding ---------- */
function aoReloadReport_(){ var G=S.gov; G.data=null; G.err=''; G.key=''; render(); }
function bindAo_(){
  var P=document.getElementById('aoPage'); if(!P) return;
  var A=S.ao, G=S.gov, F=S.aod;
  P.querySelectorAll('[data-aoback]').forEach(function(b){ b.onclick=function(){ S.view='week'; render(); }; });
  P.querySelectorAll('[data-aotab]').forEach(function(b){ b.onclick=function(){ A.tab=b.getAttribute('data-aotab'); render(); }; });
  P.querySelectorAll('[data-aocampus]').forEach(function(b){ b.onclick=function(){ A.campus=b.getAttribute('data-aocampus'); S.aos.data=null; S.aos.key=''; S.aos.err=''; A.data=null; A.err=''; A.key=''; G.data=null; G.key=''; G.err=''; render(); }; });
  var rt=document.getElementById('aoRetry'); if(rt) rt.onclick=function(){ A.err=''; A.key=''; render(); };
  bindAos_(P);
  P.querySelectorAll('[data-aomon]').forEach(function(b){ b.onclick=function(){ var y=Number(A.ym.slice(0,4)), m=Number(A.ym.slice(5,7))+Number(b.getAttribute('data-aomon')); if(m<1){ m=12; y--; } if(m>12){ m=1; y++; } A.ym=y+'-'+(m<10?'0':'')+m; render(); }; });
  P.querySelectorAll('[data-aoyear]').forEach(function(b){ b.onclick=function(){ A.ym=(Number(A.ym.slice(0,4))+Number(b.getAttribute('data-aoyear')))+A.ym.slice(4); render(); }; });
  P.querySelectorAll('[data-aogomon]').forEach(function(b){ b.onclick=function(){ A.ym=b.getAttribute('data-aogomon'); A.tab='month'; render(); }; });
  P.querySelectorAll('[data-aotick]').forEach(function(c){ c.onchange=function(){
    var p=c.getAttribute('data-aotick').split('|'), on=c.checked, ym=p[0], id=p[1];
    run('aoTick',[S.auth.user,S.auth.pin,A.campus,ym,id,on],function(d){ if(d && d.ok && A.data){ A.data.ticks[ym]=A.data.ticks[ym]||{}; if(d.tick) A.data.ticks[ym][id]=d.tick; else delete A.data.ticks[ym][id]; if(on) try { gpConfetti(); } catch(e){} } else { showMsg(t('Could not save')); c.checked=!on; } render(); },
      function(){ c.checked=!on; showMsg(t('Could not save')); });
  }; });
  /* reports */
  P.querySelectorAll('[data-govyear]').forEach(function(b){ b.onclick=function(){ G.year=Number(b.getAttribute('data-govyear')); aoReloadReport_(); }; });
  P.querySelectorAll('[data-govper]').forEach(function(b){ b.onclick=function(){ G.per=b.getAttribute('data-govper'); aoReloadReport_(); }; });
  var gr=document.getElementById('govRetry'); if(gr) gr.onclick=aoReloadReport_;
  P.querySelectorAll('[data-govfold]').forEach(function(x){ x.addEventListener('toggle', function(){ G.open[x.getAttribute('data-govfold')]=x.open; }); });
  P.querySelectorAll('[data-govf]').forEach(function(el){ var was=el.value, p=el.getAttribute('data-govf').split('|');
    el.onblur=function(){ if(el.value!==was){ was=el.value; govSave_(p[0], p[1], el.value); } }; });
  var cp=document.getElementById('govCopy'); if(cp) cp.onclick=function(){ var s=govText_(); if(!s) return; gpCopyText_(s); showMsg(gT_('Copied')); };
  var pdf=document.getElementById('govPdf'); if(pdf) pdf.onclick=function(){
    if(!G.data) return;
    var root=document.getElementById('govPrintRoot'); if(!root){ root=document.createElement('div'); root.id='govPrintRoot'; document.body.appendChild(root); }
    root.innerHTML=govPrintHtml_();
    var off=function(){ document.body.classList.remove('govPrintOn'); root.innerHTML=''; window.removeEventListener('afterprint', off); };
    document.body.classList.add('govPrintOn'); window.addEventListener('afterprint', off);
    setTimeout(function(){ window.print(); }, 60);
  };
  /* documents */
  P.querySelectorAll('[data-aodprog]').forEach(function(b){ b.onclick=function(){ F.prog=b.getAttribute('data-aodprog'); render(); }; });
  var fd=document.getElementById('aoDocFind'); if(fd) fd.oninput=function(){ F.q=fd.value; var q=fd.value.toLowerCase();
    P.querySelectorAll('[data-aodoc]').forEach(function(x){ x.style.display=!q || x.textContent.toLowerCase().indexOf(q)>-1 ? '' : 'none'; }); };
  var ad=document.getElementById('aoDocAdd'); if(ad) ad.onclick=function(){ F.form={ prog:F.prog==='all' ? 'general' : F.prog, kind:'other' }; render(); var n=document.getElementById('aodName'); if(n) n.focus(); };
  P.querySelectorAll('[data-aodedit]').forEach(function(b){ b.onclick=function(){ var d=(A.data.docs||[]).filter(function(x){ return x.id===b.getAttribute('data-aodedit'); })[0]; if(!d) return;
    F.form={ id:d.id, name:d.name, prog:d.prog, kind:d.kind, date:d.date, expires:d.expires, note:d.note, fileName:d.file ? d.file.name : '' }; render(); var f=document.getElementById('aoDocForm'); if(f && f.scrollIntoView) f.scrollIntoView({ block:'center' }); }; });
  P.querySelectorAll('[data-aodopen]').forEach(function(b){ b.onclick=function(){ var id=b.getAttribute('data-aodopen'); b.disabled=true;
    run('aoDocFile',[S.auth.user,S.auth.pin,A.campus,id],function(d){ b.disabled=false; if(d && d.ok){ var url='data:'+d.mime+';base64,'+d.data; if(typeof hrOpenDataUrl_==='function') hrOpenDataUrl_(url, d.name); else window.open(url); } else showMsg(gT_('Could not open')); },
      function(){ b.disabled=false; showMsg(gT_('Could not open')); }); }; });
  var fm=document.getElementById('aoDocForm');
  if(fm){
    var keep=function(){ var f=F.form; if(!f) return; f.name=(document.getElementById('aodName')||{}).value||''; f.prog=(document.getElementById('aodProg')||{}).value; f.kind=(document.getElementById('aodKind')||{}).value; f.date=(document.getElementById('aodDate')||{}).value||''; f.expires=(document.getElementById('aodExp')||{}).value||''; f.note=(document.getElementById('aodNote')||{}).value||''; };
    var cn=document.getElementById('aodCancel'); if(cn) cn.onclick=function(){ F.form=null; render(); };
    var dl=document.getElementById('aodDel'); if(dl) dl.onclick=function(){ if(!gpAsk_(gT_('Delete this document?'))) return; var id=F.form.id;
      run('aoDocDelete',[S.auth.user,S.auth.pin,A.campus,id],function(d){ if(d && d.ok){ A.data.docs=(A.data.docs||[]).filter(function(x){ return x.id!==id; }); F.form=null; } else showMsg(t('Could not save')); render(); }); };
    fm.onsubmit=function(e){ e.preventDefault(); keep(); var f=F.form; if(!f.name.trim()) return showMsg(gT_('Give it a name.'));
      var fileEl=document.getElementById('aodFile'), file=fileEl && fileEl.files && fileEl.files[0];
      var send=function(fileObj){ F.busy=true; render();
        run('aoDocSave',[S.auth.user,S.auth.pin,A.campus,{ id:f.id||'', name:f.name, prog:f.prog, kind:f.kind, date:f.date, expires:f.expires, note:f.note }, fileObj],function(d){
          F.busy=false;
          if(d && d.ok){ var l=A.data.docs||[], i=l.findIndex(function(x){ return x.id===d.doc.id; }); if(i>-1) l[i]=d.doc; else l.unshift(d.doc); A.data.docs=l; F.form=null; showMsg(gT_('Saved')); }
          else showMsg(d && d.err==='too_big' ? gT_('That file is too big (4 MB at most).') : d && d.err==='bad_type' ? gT_("That kind of file can't be kept here.") : t('Could not save'));
          render(); }, function(){ F.busy=false; showMsg(t('Could not save')); render(); }); };
      if(!file) return send(null);
      if(file.size>4.1*1024*1024) return showMsg(gT_('That file is too big (4 MB at most).'));
      var rd=new FileReader(); rd.onload=function(){ send({ name:file.name, mime:file.type||'application/octet-stream', data:String(rd.result||'') }); }; rd.readAsDataURL(file);
    };
  }
  /* letters */
  P.querySelectorAll('[data-aolf]').forEach(function(el){ el.onchange=function(){
    var p=el.getAttribute('data-aolf').split('|'), x=((A.data.letters[p[0]]||{})[p[1]])||{}, rec={ date:x.date||'', expires:x.expires||'', note:x.note||'' }; rec[p[2]]=el.value;
    run('aoLetter',[S.auth.user,S.auth.pin,A.campus,p[0],p[1],rec],function(d){ if(d && d.ok){ A.data.letters[p[0]]=A.data.letters[p[0]]||{}; A.data.letters[p[0]][p[1]]=d.letter; render(); } else showMsg(t('Could not save')); });
  }; });
}
var bindGov_=bindAo_;
