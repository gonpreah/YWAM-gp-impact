/* The couple check-up by season (30 Dec 2026, Andrew: "the questions in married are different to the questions about dating …
   make it fit based on which relational situation you're in"). A check-up started now is version 3: fifty statements that belong to
   where the couple is — dating, engaged or married — each season with ten areas of its own and a question to talk over in each.
   - In every area the five go good, hard, good, hard, good (MC_HARD3); a hard one is keyed the other way, as in version 2.
   - Check-ups started before keep the statements they were answered on (17-tests.js mcQs_).
   - The server holds only the count (MC_N2) and which version (tests/test-tests.mjs keeps them the same).
   - Our own words. The themes (repair after a fight, limits, expectations, in-laws, how love is felt) are ones our Library's marriage
     books teach; nothing is copied from them or from PREPARE/ENRICH. Khmer: drafts, not yet read by a native speaker.
   Loaded before 11-bind-boot.js; one global scope. */
var MC_HARD3={ 1:1, 3:1 };
var MC_SEASON={
dating:{
  about:{en:'Getting to know each other: character, clear limits, and where this is going.',km:'ស្គាល់គ្នាឲ្យកាន់តែច្បាស់៖ អត្តចរិត ព្រំដែនច្បាស់លាស់ និងទំនាក់ទំនងនេះកំពុងទៅណា។'},
  res:{en:'You are still deciding. A “not yet” or a “no” found now is a good result too.',km:'អ្នកនៅតែកំពុងសម្រេចចិត្ត។ ការដឹងថា «មិនទាន់» ឬ «ទេ» នៅពេលនេះ ក៏ជាលទ្ធផលល្អដែរ។'},
  books:['the-5-love-languages','things-i-wish-id-known-before-we-got-married'],
  areas:[
  ['faith','🙏',{en:'Faith',km:'ជំនឿ'},{en:'How is each of you following Jesus right now, apart from the other?',km:'តើអ្នកម្នាក់ៗកំពុងដើរតាមព្រះយេស៊ូវយ៉ាងណា ដោយមិនពឹងលើម្នាក់ទៀត?'},[
    {en:'My partner has their own walk with God, not only because of me.',km:'ដៃគូរបស់ខ្ញុំមានទំនាក់ទំនងផ្ទាល់ខ្លួនជាមួយព្រះ មិនមែនដោយសារតែខ្ញុំទេ។'},
    {en:'Since we started dating, I spend less time with God.',km:'ចាប់តាំងពីយើងចាប់ផ្តើមទាក់ទងគ្នា ខ្ញុំចំណាយពេលជាមួយព្រះតិចជាងមុន។'},
    {en:'We have each asked God about this relationship.',km:'យើងម្នាក់ៗបានទូលសួរព្រះអំពីទំនាក់ទំនងនេះ។'},
    {en:'We believe different things about God, and we have not talked about it.',km:'យើងមានជំនឿខុសគ្នាអំពីព្រះ ហើយយើងមិនទាន់បាននិយាយគ្នាអំពីរឿងនេះទេ។'},
    {en:'Being with my partner makes me want to follow Jesus more.',km:'ការនៅជាមួយដៃគូរបស់ខ្ញុំ ធ្វើឲ្យខ្ញុំចង់ដើរតាមព្រះយេស៊ូវកាន់តែខ្លាំង។'}]],
  ['char','🌱',{en:'Character',km:'អត្តចរិត'},{en:'What have you seen in each other on a bad day? What did you respect, and what worried you?',km:'តើអ្នកបានឃើញអ្វីពីគ្នាទៅវិញទៅមក នៅថ្ងៃដែលមិនល្អ? តើអ្វីដែលអ្នកគោរព ហើយអ្វីដែលធ្វើឲ្យអ្នកបារម្ភ?'},[
    {en:'My partner does what they say they will do.',km:'ដៃគូរបស់ខ្ញុំធ្វើតាមអ្វីដែលគាត់និយាយ។'},
    {en:'There is something about my partner that worries me, and I hope it will change later.',km:'មានរឿងមួយអំពីដៃគូរបស់ខ្ញុំដែលធ្វើឲ្យខ្ញុំបារម្ភ ហើយខ្ញុំសង្ឃឹមថាវានឹងផ្លាស់ប្តូរនៅពេលក្រោយ។'},
    {en:'My partner is kind to people who can do nothing for them.',km:'ដៃគូរបស់ខ្ញុំមានចិត្តល្អចំពោះមនុស្សដែលមិនអាចតបស្នងអ្វីដល់គាត់វិញ។'},
    {en:'My partner finds it hard to say “I was wrong”.',km:'ដៃគូរបស់ខ្ញុំពិបាកនឹងនិយាយថា «ខ្ញុំខុសហើយ»។'},
    {en:'I have seen my partner tired, stressed and angry, and I still respect them.',km:'ខ្ញុំធ្លាប់ឃើញដៃគូរបស់ខ្ញុំហត់ តានតឹង និងខឹង ហើយខ្ញុំនៅតែគោរពគាត់។'}]],
  ['self','🪞',{en:'Being myself',km:'ការធ្វើជាខ្លួនឯង'},{en:'What have you been afraid to tell each other?',km:'តើមានរឿងអ្វីដែលអ្នកខ្លាចមិនហ៊ានប្រាប់គ្នាទៅវិញទៅមក?'},[
    {en:'I can be myself with my partner. I do not have to pretend.',km:'ខ្ញុំអាចធ្វើជាខ្លួនឯង ពេលនៅជាមួយដៃគូរបស់ខ្ញុំ។ ខ្ញុំមិនចាំបាច់ធ្វើពុតទេ។'},
    {en:'There is something important about my past that I have not told my partner.',km:'មានរឿងសំខាន់មួយអំពីអតីតកាលរបស់ខ្ញុំ ដែលខ្ញុំមិនទាន់បានប្រាប់ដៃគូរបស់ខ្ញុំ។'},
    {en:'I could say no to my partner and they would respect it.',km:'ខ្ញុំអាចនិយាយថា «ទេ» ទៅកាន់ដៃគូរបស់ខ្ញុំ ហើយគាត់នឹងគោរពពាក្យនោះ។'},
    {en:'My partner gets jealous or checks who I am with.',km:'ដៃគូរបស់ខ្ញុំប្រច័ណ្ឌ ឬតាមពិនិត្យថា ខ្ញុំនៅជាមួយនរណា។'},
    {en:'If this ended, I know I would still be okay, because my worth is in God.',km:'ប្រសិនបើទំនាក់ទំនងនេះបញ្ចប់ ខ្ញុំដឹងថាខ្ញុំនឹងនៅតែមិនអីទេ ព្រោះតម្លៃរបស់ខ្ញុំនៅក្នុងព្រះ។'}]],
  ['comm','💬',{en:'Talking and listening',km:'ការនិយាយ និងការស្តាប់'},{en:'What do you talk about most? What do you never talk about?',km:'តើអ្នកនិយាយគ្នាអំពីអ្វីច្រើនជាងគេ? តើមានរឿងអ្វីដែលអ្នកមិនដែលនិយាយ?'},[
    {en:'We talk about real things, not only what happened today.',km:'យើងនិយាយគ្នាអំពីរឿងជ្រៅៗ មិនមែនតែអ្វីដែលកើតឡើងថ្ងៃនេះទេ។'},
    {en:'We talk more by message than face to face.',km:'យើងនិយាយគ្នាតាមសារ ច្រើនជាងនិយាយគ្នាផ្ទាល់។'},
    {en:'My partner asks me questions and remembers the answers.',km:'ដៃគូរបស់ខ្ញុំសួរខ្ញុំ ហើយចាំចម្លើយរបស់ខ្ញុំ។'},
    {en:'I often have to guess what my partner is feeling.',km:'ជាញឹកញាប់ ខ្ញុំត្រូវទាយថា ដៃគូរបស់ខ្ញុំកំពុងមានអារម្មណ៍យ៉ាងណា។'},
    {en:'I can tell my partner when something they did hurt me.',km:'ខ្ញុំអាចប្រាប់ដៃគូរបស់ខ្ញុំ ពេលអ្វីដែលគាត់ធ្វើធ្វើឲ្យខ្ញុំឈឺចិត្ត។'}]],
  ['conflict','🤝',{en:'When we disagree',km:'ពេលយើងមិនយល់ស្របគ្នា'},{en:'What was your first real disagreement? What did you learn about each other?',km:'តើការមិនយល់ស្របគ្នាលើកដំបូងរបស់អ្នកគឺអំពីអ្វី? តើអ្នកបានរៀនអ្វីអំពីគ្នាទៅវិញទៅមក?'},[
    {en:'We have disagreed about something real and worked it out.',km:'យើងធ្លាប់មិនយល់ស្របគ្នាអំពីរឿងធំមួយ ហើយបានដោះស្រាយវា។'},
    {en:'I hide it when I disagree, because I am afraid to lose my partner.',km:'ខ្ញុំលាក់ពេលខ្ញុំមិនយល់ស្រប ព្រោះខ្ញុំខ្លាចបាត់បង់ដៃគូរបស់ខ្ញុំ។'},
    {en:'When we are upset, we come back and talk about it.',km:'ពេលយើងអន់ចិត្ត យើងត្រឡប់មកនិយាយគ្នាអំពីរឿងនោះវិញ។'},
    {en:'When we are upset, one of us goes silent for days or talks about breaking up.',km:'ពេលយើងអន់ចិត្ត ម្នាក់ក្នុងចំណោមយើងនៅស្ងៀមច្រើនថ្ងៃ ឬនិយាយអំពីការបែកគ្នា។'},
    {en:'My partner speaks to me with respect, even when they are angry.',km:'ដៃគូរបស់ខ្ញុំនិយាយមកខ្ញុំដោយការគោរព ទោះបីពេលគាត់ខឹងក៏ដោយ។'}]],
  ['limits','🚦',{en:'Physical limits',km:'ព្រំដែនខាងរូបកាយ'},{en:'What are your limits, in clear words? Who can ask you both how it is going?',km:'តើព្រំដែនរបស់អ្នកមានអ្វីខ្លះ ដោយពាក្យច្បាស់លាស់? តើនរណាអាចសួរអ្នកទាំងពីរថាវាយ៉ាងណាហើយ?'},[
    {en:'We have said clearly to each other where our physical limits are.',km:'យើងបាននិយាយប្រាប់គ្នាច្បាស់ៗ អំពីព្រំដែនខាងរូបកាយរបស់យើង។'},
    {en:'We are often alone together in places where it is hard to keep our limits.',km:'ជាញឹកញាប់ យើងនៅតែពីរនាក់ ក្នុងកន្លែងដែលពិបាករក្សាព្រំដែនរបស់យើង។'},
    {en:'We both help keep our limits. It is not only one person’s job.',km:'យើងទាំងពីរជួយគ្នារក្សាព្រំដែនរបស់យើង។ វាមិនមែនជាការងាររបស់មនុស្សតែម្នាក់ទេ។'},
    {en:'I have felt pushed to go further than I wanted.',km:'ខ្ញុំធ្លាប់មានអារម្មណ៍ថា ត្រូវគេជំរុញឲ្យទៅឆ្ងាយជាងអ្វីដែលខ្ញុំចង់បាន។'},
    {en:'Someone we trust asks us honestly how we are doing in this.',km:'មានមនុស្សដែលយើងទុកចិត្តម្នាក់ សួរយើងដោយស្មោះត្រង់អំពីរឿងនេះ។'}]],
  ['open','👥',{en:'Friends and leaders',km:'មិត្តភក្តិ និងអ្នកដឹកនាំ'},{en:'What do the people who love you say about the two of you?',km:'តើមនុស្សដែលស្រឡាញ់អ្នក និយាយយ៉ាងណាអំពីអ្នកទាំងពីរ?'},[
    {en:'Our leaders or mentors know about our relationship.',km:'អ្នកដឹកនាំ ឬអ្នកណែនាំរបស់យើង ដឹងអំពីទំនាក់ទំនងរបស់យើង។'},
    {en:'Someone who loves me is worried about this relationship.',km:'មានមនុស្សម្នាក់ដែលស្រឡាញ់ខ្ញុំ កំពុងបារម្ភអំពីទំនាក់ទំនងនេះ។'},
    {en:'I still make time for my own friends.',km:'ខ្ញុំនៅតែទុកពេលសម្រាប់មិត្តភក្តិរបស់ខ្ញុំ។'},
    {en:'We are hiding this relationship from someone who should know.',km:'យើងកំពុងលាក់ទំនាក់ទំនងនេះ ពីមនុស្សម្នាក់ដែលគួរតែដឹង។'},
    {en:'My partner and I enjoy being with other people together.',km:'ដៃគូរបស់ខ្ញុំ និងខ្ញុំ រីករាយនៅជាមួយអ្នកដទៃជាមួយគ្នា។'}]],
  ['family','👨‍👩‍👧',{en:'Our families and cultures',km:'គ្រួសារ និងវប្បធម៌របស់យើង'},{en:'What would each of your parents say about this? What does dating mean in each of your cultures?',km:'តើឪពុកម្តាយរបស់អ្នកម្នាក់ៗនឹងនិយាយយ៉ាងណាអំពីរឿងនេះ? តើការទាក់ទងគ្នាមានន័យយ៉ាងណា ក្នុងវប្បធម៌របស់អ្នកម្នាក់ៗ?'},[
    {en:'I know my partner’s family, or we have a plan for me to meet them.',km:'ខ្ញុំស្គាល់គ្រួសាររបស់ដៃគូខ្ញុំ ឬយើងមានផែនការឲ្យខ្ញុំជួបពួកគាត់។'},
    {en:'My family would not accept my partner.',km:'គ្រួសាររបស់ខ្ញុំនឹងមិនទទួលយកដៃគូរបស់ខ្ញុំទេ។'},
    {en:'We are learning about each other’s culture and way of doing things.',km:'យើងកំពុងរៀនអំពីវប្បធម៌ និងរបៀបធ្វើអ្វីៗរបស់គ្នាទៅវិញទៅមក។'},
    {en:'Our families expect different things from dating and marriage, and we have not talked about it.',km:'គ្រួសាររបស់យើងរំពឹងខុសគ្នាអំពីការទាក់ទងគ្នា និងអាពាហ៍ពិពាហ៍ ហើយយើងមិនទាន់បាននិយាយគ្នាអំពីរឿងនេះទេ។'},
    {en:'I like how my partner treats their own family.',km:'ខ្ញុំចូលចិត្តរបៀបដែលដៃគូរបស់ខ្ញុំប្រព្រឹត្តចំពោះគ្រួសាររបស់គាត់។'}]],
  ['going','🧭',{en:'Where this is going',km:'ទំនាក់ទំនងនេះកំពុងទៅណា'},{en:'Why are you dating? When will you talk again about whether to go on?',km:'ហេតុអ្វីបានជាអ្នកទាក់ទងគ្នា? តើពេលណាអ្នកនឹងនិយាយគ្នាម្តងទៀត ថាតើគួរបន្តឬអត់?'},[
    {en:'We both know why we are dating and where we hope it will lead.',km:'យើងទាំងពីរដឹងថា ហេតុអ្វីយើងទាក់ទងគ្នា ហើយយើងសង្ឃឹមថាវានឹងទៅដល់ណា។'},
    {en:'One of us is much more serious about this than the other.',km:'យើងម្នាក់គិតពិតប្រាកដលើទំនាក់ទំនងនេះ ខ្លាំងជាងម្នាក់ទៀតឆ្ងាយ។'},
    {en:'The speed of our relationship feels right to me.',km:'ល្បឿននៃទំនាក់ទំនងរបស់យើង សមស្របសម្រាប់ខ្ញុំ។'},
    {en:'I am staying partly because I am afraid to be alone or to hurt my partner.',km:'ខ្ញុំនៅបន្ត មួយផ្នែកដោយសារខ្ញុំខ្លាចនៅម្នាក់ឯង ឬខ្លាចធ្វើឲ្យដៃគូរបស់ខ្ញុំឈឺចិត្ត។'},
    {en:'I could imagine building a life with my partner as they are today.',km:'ខ្ញុំអាចស្រមៃថា ខ្ញុំកសាងជីវិតជាមួយដៃគូរបស់ខ្ញុំ ដូចដែលគាត់ជានៅថ្ងៃនេះ។'}]],
  ['life','🌏',{en:'Calling, money and dreams',km:'ការត្រាស់ហៅ លុយកាក់ និងក្តីស្រមៃ'},{en:'Where does each of you hope to be in five years? Do the two pictures fit together?',km:'តើអ្នកម្នាក់ៗសង្ឃឹមនៅឯណា ក្នុងរយៈពេលប្រាំឆ្នាំទៀត? តើរូបភាពទាំងពីរនោះស៊ីគ្នាទេ?'},[
    {en:'I know what my partner feels God is calling them to.',km:'ខ្ញុំដឹងថា ដៃគូរបស់ខ្ញុំមានអារម្មណ៍ថាព្រះកំពុងត្រាស់ហៅគាត់ឲ្យធ្វើអ្វី។'},
    {en:'We want to live in different countries or do very different things.',km:'យើងចង់រស់នៅប្រទេសផ្សេងគ្នា ឬចង់ធ្វើរឿងខុសគ្នាឆ្ងាយ។'},
    {en:'My partner is careful and honest with money.',km:'ដៃគូរបស់ខ្ញុំប្រុងប្រយ័ត្ន និងស្មោះត្រង់ក្នុងរឿងលុយកាក់។'},
    {en:'We have not talked about whether we each hope to have children.',km:'យើងមិនទាន់បាននិយាយគ្នាទេ ថាតើយើងម្នាក់ៗសង្ឃឹមចង់មានកូនឬអត់។'},
    {en:'My partner is glad about what God is calling me to do.',km:'ដៃគូរបស់ខ្ញុំរីករាយចំពោះអ្វីដែលព្រះកំពុងត្រាស់ហៅខ្ញុំឲ្យធ្វើ។'}]]
  ]},
engaged:{
  about:{en:'Getting ready: what you each expect, money, families, intimacy, and your first year.',km:'ការត្រៀមខ្លួន៖ អ្វីដែលអ្នកម្នាក់ៗរំពឹង លុយកាក់ គ្រួសារ ភាពស្និទ្ធស្នាល និងឆ្នាំដំបូងរបស់អ្នក។'},
  res:{en:'Talk through each open one before the wedding, not after it. It is never too late to slow down.',km:'និយាយគ្នាអំពីរឿងនីមួយៗដែលនៅសល់ មុនថ្ងៃរៀបការ មិនមែនក្រោយពីនោះទេ។ វាមិនយឺតពេលទេក្នុងការបន្ថយល្បឿន។'},
  books:['things-i-wish-id-known-before-we-got-married','the-meaning-of-marriage','boundaries-in-marriage'],
  areas:[
  ['ready','💍',{en:'Ready to marry',km:'ត្រៀមខ្លួនរៀបការ'},{en:'Why this person, and why now? What do you each think marriage is for?',km:'ហេតុអ្វីមនុស្សម្នាក់នេះ ហើយហេតុអ្វីឥឡូវនេះ? តើអ្នកម្នាក់ៗគិតថា អាពាហ៍ពិពាហ៍មានគោលបំណងអ្វី?'},[
    {en:'I am choosing this marriage freely. Nobody is pushing me.',km:'ខ្ញុំជ្រើសរើសអាពាហ៍ពិពាហ៍នេះដោយសេរី។ គ្មាននរណាបង្ខំខ្ញុំទេ។'},
    {en:'I have doubts that I have not told my partner.',km:'ខ្ញុំមានការសង្ស័យខ្លះ ដែលខ្ញុំមិនទាន់បានប្រាប់ដៃគូរបស់ខ្ញុំ។'},
    {en:'We both see marriage as a promise before God for our whole life.',km:'យើងទាំងពីរមើលឃើញអាពាហ៍ពិពាហ៍ ជាការសន្យានៅចំពោះព្រះ ពេញមួយជីវិត។'},
    {en:'I expect some of our problems will go away once we are married.',km:'ខ្ញុំរំពឹងថា បញ្ហាខ្លះរបស់យើងនឹងបាត់ទៅវិញ ពេលយើងរៀបការរួច។'},
    {en:'I accept my partner as they are, not as I hope they will become.',km:'ខ្ញុំទទួលយកដៃគូរបស់ខ្ញុំដូចដែលគាត់ជា មិនមែនដូចដែលខ្ញុំសង្ឃឹមថាគាត់នឹងក្លាយជាទេ។'}]],
  ['past','📖',{en:'What we have told each other',km:'អ្វីដែលយើងបានប្រាប់គ្នា'},{en:'Is there anything your partner should hear from you before the wedding day?',km:'តើមានរឿងអ្វីដែលដៃគូរបស់អ្នកគួរតែឮពីអ្នក មុនថ្ងៃរៀបការ?'},[
    {en:'We have told each other about our past relationships.',km:'យើងបានប្រាប់គ្នាអំពីទំនាក់ទំនងពីមុនរបស់យើង។'},
    {en:'There is a debt, a habit or a health problem I have not told my partner about.',km:'មានបំណុល ទម្លាប់ ឬបញ្ហាសុខភាព ដែលខ្ញុំមិនទាន់បានប្រាប់ដៃគូរបស់ខ្ញុំ។'},
    {en:'We have talked about hurts from our childhood and how they still touch us.',km:'យើងបាននិយាយគ្នាអំពីរបួសចិត្តពីកុមារភាព និងរបៀបដែលវានៅតែប៉ះពាល់យើង។'},
    {en:'Something from my partner’s past still bothers me.',km:'មានរឿងខ្លះពីអតីតកាលរបស់ដៃគូខ្ញុំ ដែលនៅតែរំខានចិត្តខ្ញុំ។'},
    {en:'When I told my partner hard things, they listened with grace.',km:'ពេលខ្ញុំប្រាប់រឿងពិបាកៗដល់ដៃគូរបស់ខ្ញុំ គាត់បានស្តាប់ដោយព្រះគុណ។'}]],
  ['conflict','🤝',{en:'Working through conflict',km:'ការដោះស្រាយជម្លោះ'},{en:'How did your parents fight? What will you do the same, and what will you do differently?',km:'តើឪពុកម្តាយរបស់អ្នកឈ្លោះគ្នារបៀបណា? តើអ្នកនឹងធ្វើអ្វីដូចពួកគាត់ ហើយធ្វើអ្វីខុសពីពួកគាត់?'},[
    {en:'Each of us knows what the other needs when they are upset.',km:'យើងម្នាក់ៗដឹងថា ម្នាក់ទៀតត្រូវការអ្វី ពេលគាត់អន់ចិត្ត។'},
    {en:'We keep having the same argument.',km:'យើងឈ្លោះគ្នាអំពីរឿងដដែលៗ។'},
    {en:'We can both say sorry without being asked.',km:'យើងទាំងពីរអាចសុំទោស ដោយមិនបាច់ឲ្យគេទារ។'},
    {en:'My partner brings up old mistakes when we argue.',km:'ដៃគូរបស់ខ្ញុំរំលឹកកំហុសចាស់ៗ ពេលយើងឈ្លោះគ្នា។'},
    {en:'We have agreed who we will ask for help when we are stuck.',km:'យើងបានព្រមព្រៀងគ្នាថា នឹងសុំជំនួយពីនរណា ពេលយើងជាប់គាំង។'}]],
  ['money','💵',{en:'Our money plan',km:'ផែនការលុយកាក់របស់យើង'},{en:'Write your first month’s budget together. What surprised you?',km:'សរសេរថវិកាខែដំបូងរបស់អ្នកជាមួយគ្នា។ តើអ្វីធ្វើឲ្យអ្នកភ្ញាក់ផ្អើល?'},[
    {en:'We each know what the other earns, owes and gives.',km:'យើងម្នាក់ៗដឹងថា ម្នាក់ទៀតរកបាន ជំពាក់ និងឲ្យប៉ុន្មាន។'},
    {en:'We are spending more on the wedding than we can really afford.',km:'យើងកំពុងចាយលើពិធីរៀបការ ច្រើនជាងអ្វីដែលយើងមានលទ្ធភាពពិតប្រាកដ។'},
    {en:'We have made a budget for our first year of marriage.',km:'យើងបានធ្វើថវិកាសម្រាប់ឆ្នាំដំបូងនៃអាពាហ៍ពិពាហ៍របស់យើង។'},
    {en:'I worry about how we will live on what we have.',km:'ខ្ញុំបារម្ភថា យើងនឹងរស់នៅដោយអ្វីដែលយើងមានយ៉ាងដូចម្តេច។'},
    {en:'We agree on what we will each decide alone and what we will decide together about money.',km:'យើងយល់ស្របគ្នាថា រឿងលុយអ្វីដែលម្នាក់ៗសម្រេចខ្លួនឯង ហើយអ្វីដែលយើងសម្រេចជាមួយគ្នា។'}]],
  ['home','🏠',{en:'Home and roles',km:'ផ្ទះ និងតួនាទី'},{en:'Describe a normal Tuesday in your first year. Who does what?',km:'ពិពណ៌នាអំពីថ្ងៃអង្គារធម្មតាមួយ ក្នុងឆ្នាំដំបូងរបស់អ្នក។ តើនរណាធ្វើអ្វី?'},[
    {en:'We have talked about who will cook, clean and look after things at home.',km:'យើងបាននិយាយគ្នាថា នរណានឹងធ្វើម្ហូប សម្អាត និងមើលថែអ្វីៗនៅផ្ទះ។'},
    {en:'We picture the roles of a husband and a wife very differently.',km:'យើងស្រមៃឃើញតួនាទីរបស់ប្តី និងប្រពន្ធ ខុសគ្នាឆ្ងាយ។'},
    {en:'We know where we will live after the wedding.',km:'យើងដឹងថា យើងនឹងរស់នៅឯណាក្រោយរៀបការ។'},
    {en:'My partner has habits I think will be hard to live with.',km:'ដៃគូរបស់ខ្ញុំមានទម្លាប់ខ្លះ ដែលខ្ញុំគិតថាពិបាករស់នៅជាមួយ។'},
    {en:'We agree on how we will make a big decision when we see it differently.',km:'យើងយល់ស្របគ្នាអំពីរបៀបសម្រេចរឿងធំ ពេលយើងមើលឃើញខុសគ្នា។'}]],
  ['family','👨‍👩‍👧',{en:'Parents and in-laws',km:'ឪពុកម្តាយ និងឪពុកម្តាយក្មេក'},{en:'What do your parents expect once you are married: money, visits, where you live? What will you say yes and no to?',km:'តើឪពុកម្តាយរបស់អ្នករំពឹងអ្វី ពេលអ្នករៀបការរួច៖ លុយ ការទៅលេង កន្លែងរស់នៅ? តើអ្នកនឹងយល់ព្រម ឬបដិសេធអ្វីខ្លះ?'},[
    {en:'Both our families give us their blessing.',km:'គ្រួសារទាំងសងខាងរបស់យើង ឲ្យពរដល់យើង។'},
    {en:'Our families disagree about the wedding, the gifts or the dowry.',km:'គ្រួសាររបស់យើងមិនចុះសម្រុងគ្នាអំពីពិធីរៀបការ ជំនូន ឬថ្លៃបណ្ណាការ។'},
    {en:'We agree on how much we will help our parents with money after we marry.',km:'យើងយល់ស្របគ្នាថា នឹងជួយឪពុកម្តាយរបស់យើងផ្នែកលុយកាក់ប៉ុន្មាន ក្រោយរៀបការ។'},
    {en:'My partner tells their family things about us that I wish stayed between us.',km:'ដៃគូរបស់ខ្ញុំប្រាប់គ្រួសារគាត់នូវរឿងរបស់យើង ដែលខ្ញុំចង់ទុកតែរវាងយើងពីរនាក់។'},
    {en:'My partner would stand with me if our families put pressure on us.',km:'ដៃគូរបស់ខ្ញុំនឹងឈរខាងខ្ញុំ ប្រសិនបើគ្រួសាររបស់យើងដាក់សម្ពាធលើយើង។'}]],
  ['faith','🙏',{en:'Faith together',km:'ជំនឿជាមួយគ្នា'},{en:'What will you do together with God in your first month: when, and how long?',km:'តើអ្នកនឹងធ្វើអ្វីជាមួយគ្នាជាមួយព្រះ ក្នុងខែដំបូង៖ ពេលណា និងយូរប៉ុណ្ណា?'},[
    {en:'We already pray together regularly.',km:'យើងអធិស្ឋានជាមួយគ្នាជាប្រចាំរួចហើយ។'},
    {en:'We have not agreed on which church will be ours.',km:'យើងមិនទាន់យល់ស្របគ្នាថា ព្រះវិហារមួយណានឹងក្លាយជាព្រះវិហាររបស់យើង។'},
    {en:'We agree on what the Bible teaches about marriage.',km:'យើងយល់ស្របគ្នាអំពីអ្វីដែលព្រះគម្ពីរបង្រៀនអំពីអាពាហ៍ពិពាហ៍។'},
    {en:'The wedding takes so much of our time that we have stopped seeking God together.',km:'ការរៀបចំពិធីរៀបការយកពេលយើងច្រើនណាស់ រហូតដល់យើងឈប់ស្វែងរកព្រះជាមួយគ្នា។'},
    {en:'A pastor, a leader or an older couple is walking with us before the wedding.',km:'មានគ្រូគង្វាល អ្នកដឹកនាំ ឬគូស្វាមីភរិយាចាស់ទុំ កំពុងដើរជាមួយយើងមុនថ្ងៃរៀបការ។'}]],
  ['intimacy','❤️',{en:'Intimacy',km:'ភាពស្និទ្ធស្នាល'},{en:'What did you each learn about sex growing up? What do you hope for, and what are you nervous about?',km:'តើអ្នកម្នាក់ៗបានរៀនអ្វីអំពីការរួមភេទ កាលនៅក្មេង? តើអ្នកសង្ឃឹមអ្វី ហើយបារម្ភអំពីអ្វី?'},[
    {en:'We have talked about what we each expect about sex in marriage.',km:'យើងបាននិយាយគ្នាអំពីអ្វីដែលយើងម្នាក់ៗរំពឹង អំពីការរួមភេទក្នុងអាពាហ៍ពិពាហ៍។'},
    {en:'I am worried about this part of marriage and have not said so.',km:'ខ្ញុំបារម្ភអំពីផ្នែកនេះនៃអាពាហ៍ពិពាហ៍ ហើយខ្ញុំមិនទាន់បាននិយាយចេញមកទេ។'},
    {en:'We agree on our limits until the wedding, and we are keeping them.',km:'យើងយល់ស្របគ្នាអំពីព្រំដែនរបស់យើងរហូតដល់ថ្ងៃរៀបការ ហើយយើងកំពុងរក្សាវា។'},
    {en:'Pornography or something from the past could hurt us here, and we have not faced it.',km:'រូបភាពអាសអាភាស ឬរឿងពីអតីតកាល អាចធ្វើឲ្យយើងឈឺចាប់ក្នុងរឿងនេះ ហើយយើងមិនទាន់បានប្រឈមមុខនឹងវាទេ។'},
    {en:'I know what makes my partner feel loved.',km:'ខ្ញុំដឹងថា អ្វីធ្វើឲ្យដៃគូរបស់ខ្ញុំមានអារម្មណ៍ថាត្រូវគេស្រឡាញ់។'}]],
  ['children','👶',{en:'Children',km:'កូន'},{en:'When, how many, and in which language and culture? What if children do not come?',km:'ពេលណា ប៉ុន្មាននាក់ ហើយជាភាសា និងវប្បធម៌ណា? ចុះបើមិនមានកូន?'},[
    {en:'We agree on whether we want children, and about when.',km:'យើងយល់ស្របគ្នាថា ចង់មានកូនឬអត់ ហើយប្រហែលនៅពេលណា។'},
    {en:'We have not talked about family planning.',km:'យើងមិនទាន់បាននិយាយគ្នាអំពីការធ្វើផែនការគ្រួសារទេ។'},
    {en:'We have talked about what we would do if we could not have children.',km:'យើងបាននិយាយគ្នាថា នឹងធ្វើអ្វី ប្រសិនបើយើងមិនអាចមានកូន។'},
    {en:'We were raised very differently, and I worry about how we will raise ours.',km:'យើងត្រូវបានចិញ្ចឹមមកខុសគ្នាឆ្ងាយ ហើយខ្ញុំបារម្ភអំពីរបៀបដែលយើងនឹងចិញ្ចឹមកូនរបស់យើង។'},
    {en:'We agree on how work and ministry would change if we had a baby.',km:'យើងយល់ស្របគ្នាថា ការងារ និងកិច្ចការបម្រើនឹងផ្លាស់ប្តូរយ៉ាងណា ប្រសិនបើយើងមានកូន។'}]],
  ['first','🧭',{en:'Calling and our first year',km:'ការត្រាស់ហៅ និងឆ្នាំដំបូងរបស់យើង'},{en:'What will you say no to in your first year, so your marriage has room to grow?',km:'តើអ្នកនឹងបដិសេធអ្វីខ្លះក្នុងឆ្នាំដំបូង ដើម្បីឲ្យអាពាហ៍ពិពាហ៍របស់អ្នកមានកន្លែងលូតលាស់?'},[
    {en:'We both feel called to the same place, or one of us is glad to follow the other.',km:'យើងទាំងពីរមានអារម្មណ៍ថាត្រូវបានត្រាស់ហៅទៅកន្លែងតែមួយ ឬម្នាក់រីករាយទៅតាមម្នាក់ទៀត។'},
    {en:'One of us is giving up a dream for this marriage and is sad about it.',km:'យើងម្នាក់កំពុងលះបង់ក្តីស្រមៃសម្រាប់អាពាហ៍ពិពាហ៍នេះ ហើយសោកស្តាយវា។'},
    {en:'We have agreed how much ministry we will each do in our first year.',km:'យើងបានព្រមព្រៀងគ្នាថា យើងម្នាក់ៗនឹងធ្វើកិច្ចការបម្រើប៉ុន្មាន ក្នុងឆ្នាំដំបូង។'},
    {en:'We talk about the wedding day much more than about the marriage.',km:'យើងនិយាយអំពីថ្ងៃរៀបការ ច្រើនជាងនិយាយអំពីជីវិតអាពាហ៍ពិពាហ៍ឆ្ងាយ។'},
    {en:'I look forward to our ordinary days together.',km:'ខ្ញុំទន្ទឹងរង់ចាំថ្ងៃធម្មតាៗរបស់យើងជាមួយគ្នា។'}]]
  ]},
married:{
  about:{en:'How it is now: time for each other, repair after a fight, trust, home, children and rest.',km:'ស្ថានភាពឥឡូវនេះ៖ ពេលវេលាសម្រាប់គ្នា ការផ្សះផ្សាក្រោយឈ្លោះ ទំនុកចិត្ត ផ្ទះ កូន និងការសម្រាក។'},
  res:{en:'Pick one thing to work on this month, not ten. Then take this again in a few months.',km:'ជ្រើសរើសរឿងតែមួយដើម្បីធ្វើក្នុងខែនេះ មិនមែនដប់ទេ។ រួចធ្វើតេស្តនេះម្តងទៀត ក្នុងប៉ុន្មានខែក្រោយ។'},
  books:['the-seven-principles-for-making-marriage-work','sacred-marriage','boundaries-in-marriage'],
  areas:[
  ['friend','😄',{en:'Friendship',km:'មិត្តភាព'},{en:'What did you love doing together when you first met? When could you do it again?',km:'តើអ្នកចូលចិត្តធ្វើអ្វីជាមួយគ្នា កាលទើបស្គាល់គ្នា? តើពេលណាអ្នកអាចធ្វើវាម្តងទៀត?'},[
    {en:'I know what is worrying my partner this week.',km:'ខ្ញុំដឹងថា អ្វីកំពុងធ្វើឲ្យដៃគូរបស់ខ្ញុំបារម្ភក្នុងសប្តាហ៍នេះ។'},
    {en:'We live more like people sharing a house than like husband and wife.',km:'យើងរស់នៅដូចមនុស្សចែកផ្ទះគ្នាស្នាក់នៅ ជាងជាប្តីប្រពន្ធ។'},
    {en:'My partner thanks me for the small things I do.',km:'ដៃគូរបស់ខ្ញុំអរគុណខ្ញុំ សម្រាប់រឿងតូចៗដែលខ្ញុំធ្វើ។'},
    {en:'It has been more than a month since we did something fun, just the two of us.',km:'លើសពីមួយខែហើយ ដែលយើងមិនបានធ្វើអ្វីសប្បាយៗតែពីរនាក់។'},
    {en:'My partner is still one of my closest friends.',km:'ដៃគូរបស់ខ្ញុំនៅតែជាមិត្តជិតស្និទ្ធបំផុតម្នាក់របស់ខ្ញុំ។'}]],
  ['comm','💬',{en:'Talking and listening',km:'ការនិយាយ និងការស្តាប់'},{en:'When in the day can you give each other fifteen minutes with no phone?',km:'តើពេលណាក្នុងមួយថ្ងៃ ដែលអ្នកអាចឲ្យពេលគ្នាដប់ប្រាំនាទី ដោយគ្មានទូរស័ព្ទ?'},[
    {en:'We talk most days about more than jobs, money and children.',km:'ស្ទើររាល់ថ្ងៃ យើងនិយាយគ្នាអំពីរឿងលើសពីការងារ លុយ និងកូន។'},
    {en:'When I start to talk about a problem, my partner gets defensive or walks away.',km:'ពេលខ្ញុំចាប់ផ្តើមនិយាយអំពីបញ្ហា ដៃគូរបស់ខ្ញុំការពារខ្លួន ឬដើរចេញ។'},
    {en:'My partner listens before trying to fix it.',km:'ដៃគូរបស់ខ្ញុំស្តាប់សិន មុននឹងព្យាយាមដោះស្រាយ។'},
    {en:'I have stopped telling my partner some things because it does not help.',km:'ខ្ញុំបានឈប់ប្រាប់ដៃគូរបស់ខ្ញុំនូវរឿងខ្លះ ព្រោះវាមិនបានជួយអ្វីទេ។'},
    {en:'I feel my partner still wants to know me.',km:'ខ្ញុំមានអារម្មណ៍ថា ដៃគូរបស់ខ្ញុំនៅតែចង់ស្គាល់ខ្ញុំ។'}]],
  ['conflict','🤝',{en:'Conflict and forgiveness',km:'ជម្លោះ និងការអត់ទោស'},{en:'Is there something you have not truly forgiven? What would help?',km:'តើមានរឿងអ្វីដែលអ្នកមិនទាន់បានអត់ទោសពិតប្រាកដ? តើអ្វីនឹងជួយ?'},[
    {en:'After a fight, one of us soon reaches out to make peace.',km:'ក្រោយពេលឈ្លោះគ្នា ម្នាក់ក្នុងចំណោមយើងឆាប់មកផ្សះផ្សា។'},
    {en:'When we fight, we insult, mock or shout at each other.',km:'ពេលយើងឈ្លោះគ្នា យើងជេរប្រមាថ ចំអក ឬស្រែកដាក់គ្នា។'},
    {en:'When we forgive something, we let it go.',km:'ពេលយើងអត់ទោសរឿងអ្វីមួយ យើងលែងប្រកាន់វាទៀត។'},
    {en:'I am still carrying a hurt from earlier in our marriage.',km:'ខ្ញុំនៅតែផ្ទុករបួសចិត្តមួយ ពីពេលមុនក្នុងអាពាហ៍ពិពាហ៍របស់យើង។'},
    {en:'We can live in peace with the things we will never agree on.',km:'យើងអាចរស់នៅដោយសុខសាន្ត ជាមួយរឿងដែលយើងនឹងមិនដែលយល់ស្របគ្នា។'}]],
  ['trust','🔐',{en:'Trust and faithfulness',km:'ទំនុកចិត្ត និងភាពស្មោះត្រង់'},{en:'What helps you trust each other? What would you want to know, even if it hurts?',km:'តើអ្វីជួយឲ្យអ្នកទុកចិត្តគ្នា? តើអ្នកចង់ដឹងអ្វី ទោះបីវាធ្វើឲ្យឈឺចាប់ក៏ដោយ?'},[
    {en:'I trust my partner completely.',km:'ខ្ញុំទុកចិត្តដៃគូរបស់ខ្ញុំទាំងស្រុង។'},
    {en:'There is something I am hiding from my partner.',km:'មានរឿងមួយដែលខ្ញុំកំពុងលាក់ពីដៃគូរបស់ខ្ញុំ។'},
    {en:'We are both careful with friendships with the opposite sex.',km:'យើងទាំងពីរប្រុងប្រយ័ត្នក្នុងមិត្តភាពជាមួយភេទផ្ទុយ។'},
    {en:'Pornography, or closeness with someone else, is hurting our marriage.',km:'រូបភាពអាសអាភាស ឬភាពជិតស្និទ្ធជាមួយអ្នកផ្សេង កំពុងធ្វើឲ្យអាពាហ៍ពិពាហ៍របស់យើងឈឺចាប់។'},
    {en:'I would be happy for my partner to look at my phone.',km:'ខ្ញុំគ្មានបញ្ហាទេ បើដៃគូរបស់ខ្ញុំមើលទូរស័ព្ទរបស់ខ្ញុំ។'}]],
  ['money','💵',{en:'Money',km:'លុយកាក់'},{en:'What is one money goal you both want to reach this year?',km:'តើគោលដៅលុយកាក់មួយណា ដែលអ្នកទាំងពីរចង់សម្រេចឆ្នាំនេះ?'},[
    {en:'We look at our money together at least once a month.',km:'យើងមើលលុយកាក់របស់យើងជាមួយគ្នា យ៉ាងហោចណាស់មួយខែម្តង។'},
    {en:'One of us does not know how much we really have or owe.',km:'យើងម្នាក់មិនដឹងថា យើងពិតជាមាន ឬជំពាក់ប៉ុន្មានទេ។'},
    {en:'We agree before we make a big purchase, or lend or give money to family.',km:'យើងព្រមព្រៀងគ្នា មុនពេលទិញរបស់ថ្លៃ ឬឲ្យលុយ ឬឲ្យគ្រួសារខ្ចីលុយ។'},
    {en:'We often argue about money.',km:'យើងឈ្លោះគ្នាជាញឹកញាប់អំពីលុយ។'},
    {en:'We are saving something, even if it is small.',km:'យើងកំពុងសន្សំលុយខ្លះ ទោះបីតិចក៏ដោយ។'}]],
  ['home','🏠',{en:'Work at home',km:'ការងារនៅផ្ទះ'},{en:'Name one job you would love help with. What could change this week?',km:'ប្រាប់ការងារមួយដែលអ្នកចង់ឲ្យគេជួយ។ តើអ្វីអាចផ្លាស់ប្តូរក្នុងសប្តាហ៍នេះ?'},[
    {en:'The way we share the work at home feels fair to me.',km:'របៀបដែលយើងចែកការងារនៅផ្ទះ មានអារម្មណ៍ថាយុត្តិធម៌សម្រាប់ខ្ញុំ។'},
    {en:'I have to ask again and again before my partner helps.',km:'ខ្ញុំត្រូវសុំម្តងហើយម្តងទៀត ទើបដៃគូរបស់ខ្ញុំជួយ។'},
    {en:'My partner asks what I think before deciding something that touches both of us.',km:'ដៃគូរបស់ខ្ញុំសួរយោបល់ខ្ញុំ មុនសម្រេចរឿងដែលប៉ះពាល់យើងទាំងពីរ។'},
    {en:'My partner does not see how tired I am.',km:'ដៃគូរបស់ខ្ញុំមិនឃើញថា ខ្ញុំហត់ប៉ុណ្ណាទេ។'},
    {en:'Our home is a place where I can rest.',km:'ផ្ទះរបស់យើងជាកន្លែងដែលខ្ញុំអាចសម្រាកបាន។'}]],
  ['family','👨‍👩‍👧',{en:'Parents and relatives',km:'ឪពុកម្តាយ និងសាច់ញាតិ'},{en:'Where do you need a kinder, clearer limit with one of your families? Who will say it?',km:'តើត្រង់ណាដែលអ្នកត្រូវការព្រំដែនច្បាស់ និងទន់ភ្លន់ជាមួយគ្រួសារខាងណាមួយ? តើនរណានឹងនិយាយវា?'},[
    {en:'My partner takes my side with kindness when their family is hard on me.',km:'ដៃគូរបស់ខ្ញុំឈរខាងខ្ញុំដោយទន់ភ្លន់ ពេលគ្រួសារគាត់តឹងតែងនឹងខ្ញុំ។'},
    {en:'Relatives living with us or asking for money puts strain on our marriage.',km:'សាច់ញាតិដែលរស់នៅជាមួយយើង ឬសុំលុយ ធ្វើឲ្យអាពាហ៍ពិពាហ៍របស់យើងតានតឹង។'},
    {en:'We decide together how to help our families.',km:'យើងសម្រេចជាមួយគ្នា អំពីរបៀបជួយគ្រួសាររបស់យើង។'},
    {en:'My partner tells a parent about our problems before telling me.',km:'ដៃគូរបស់ខ្ញុំប្រាប់ឪពុកម្តាយអំពីបញ្ហារបស់យើង មុននឹងប្រាប់ខ្ញុំ។'},
    {en:'I feel at home with my partner’s family.',km:'ខ្ញុំមានអារម្មណ៍កក់ក្តៅជាមួយគ្រួសាររបស់ដៃគូខ្ញុំ។'}]],
  ['faith','🙏',{en:'Faith together',km:'ជំនឿជាមួយគ្នា'},{en:'What is one small thing you could do with God together this week?',km:'តើមានរឿងតូចមួយអ្វី ដែលអ្នកអាចធ្វើជាមួយគ្នាជាមួយព្រះក្នុងសប្តាហ៍នេះ?'},[
    {en:'We pray together, not only at meals.',km:'យើងអធិស្ឋានជាមួយគ្នា មិនមែនតែពេលញ៉ាំអាហារទេ។'},
    {en:'We look strong in front of others, but at home it is different.',km:'យើងមើលទៅរឹងមាំនៅមុខអ្នកដទៃ ប៉ុន្តែនៅផ្ទះវាខុសគ្នា។'},
    {en:'My partner encourages me when my faith is weak.',km:'ដៃគូរបស់ខ្ញុំលើកទឹកចិត្តខ្ញុំ ពេលជំនឿរបស់ខ្ញុំខ្សោយ។'},
    {en:'We serve God a lot, but rarely meet God together.',km:'យើងបម្រើព្រះច្រើន ប៉ុន្តែកម្រជួបព្រះជាមួយគ្នា។'},
    {en:'Another couple or a leader knows how our marriage really is.',km:'មានគូស្វាមីភរិយាផ្សេង ឬអ្នកដឹកនាំម្នាក់ ដឹងថាអាពាហ៍ពិពាហ៍របស់យើងពិតជាយ៉ាងណា។'}]],
  ['intimacy','❤️',{en:'Affection and intimacy',km:'ការស្រឡាញ់ និងភាពស្និទ្ធស្នាល'},{en:'What helps you feel wanted and close? What gets in the way right now?',km:'តើអ្វីជួយឲ្យអ្នកមានអារម្មណ៍ថាត្រូវគេចង់បាន និងជិតស្និទ្ធ? តើអ្វីកំពុងរារាំងនៅពេលនេះ?'},[
    {en:'We show each other affection every day, in words or touch.',km:'យើងបង្ហាញក្តីស្រឡាញ់ដល់គ្នារាល់ថ្ងៃ តាមពាក្យសម្តី ឬការប៉ះ។'},
    {en:'One of us often feels turned away.',km:'ជាញឹកញាប់ ម្នាក់ក្នុងចំណោមយើងមានអារម្មណ៍ថាត្រូវគេបដិសេធ។'},
    {en:'We can talk about sex without shame or blame.',km:'យើងអាចនិយាយអំពីការរួមភេទ ដោយគ្មានការខ្មាស ឬការបន្ទោស។'},
    {en:'I sometimes agree to intimacy only because I feel I must.',km:'ពេលខ្លះ ខ្ញុំយល់ព្រមនឹងភាពស្និទ្ធស្នាល គ្រាន់តែព្រោះខ្ញុំមានអារម្មណ៍ថាខ្ញុំត្រូវតែធ្វើ។'},
    {en:'I am content with our physical relationship.',km:'ខ្ញុំពេញចិត្តនឹងទំនាក់ទំនងខាងរូបកាយរបស់យើង។'}]],
  ['rest','⚖️',{en:'Children, ministry and rest',km:'កូន កិច្ចការបម្រើ និងការសម្រាក'},{en:'Who gets your best energy, and who gets what is left? What will you change?',km:'តើនរណាទទួលបានកម្លាំងល្អបំផុតរបស់អ្នក ហើយនរណាទទួលបានអ្វីដែលនៅសល់? តើអ្នកនឹងផ្លាស់ប្តូរអ្វី?'},[
    {en:'We are a team about children: raising them, hoping for them, or being without them.',km:'យើងជាក្រុមតែមួយក្នុងរឿងកូន៖ ការចិញ្ចឹម ការសង្ឃឹមចង់មាន ឬការមិនមានកូន។'},
    {en:'Ministry gets the best of us, and our marriage gets what is left.',km:'កិច្ចការបម្រើទទួលបានផ្នែកល្អបំផុតរបស់យើង ហើយអាពាហ៍ពិពាហ៍របស់យើងទទួលបានអ្វីដែលនៅសល់។'},
    {en:'We take a day of rest together most weeks.',km:'ភាគច្រើនរាល់សប្តាហ៍ យើងសម្រាកជាមួយគ្នាមួយថ្ងៃ។'},
    {en:'One of us feels that their own calling has been put aside.',km:'យើងម្នាក់មានអារម្មណ៍ថា ការត្រាស់ហៅរបស់ខ្លួនត្រូវបានទុកមួយឡែក។'},
    {en:'We are both glad about where we are serving now.',km:'យើងទាំងពីររីករាយនឹងកន្លែងដែលយើងកំពុងបម្រើឥឡូវនេះ។'}]]
  ]}
};
/* The fifty for a season, in area order: [area, text, hard?] — made once. */
var _mcSeasonQs={};
function mcSeason_(r){ return MC_SEASON[r && r.stage] || MC_SEASON.engaged; }
function mcSeasonQs_(r){
  var k=MC_SEASON[r && r.stage] ? r.stage : 'engaged';
  if(!_mcSeasonQs[k]){ var out=[]; MC_SEASON[k].areas.forEach(function(a){ a[4].forEach(function(q, i){ out.push([a[0], q, !!MC_HARD3[i]]); }); }); _mcSeasonQs[k]=out; }
  return _mcSeasonQs[k];
}
/* books to read together, once the Library is on the phone or not: the title comes from here so nothing has to load */
var MC_BOOKS={
  'the-5-love-languages':{en:'The 5 Love Languages',km:'ភាសាស្រឡាញ់ទាំងប្រាំ'},
  'things-i-wish-id-known-before-we-got-married':{en:'Things I Wish I’d Known Before We Got Married',km:'អ្វីដែលខ្ញុំប្រាថ្នាថាបានដឹង មុនពេលយើងរៀបការ'},
  'the-meaning-of-marriage':{en:'The Meaning of Marriage',km:'អត្ថន័យនៃអាពាហ៍ពិពាហ៍'},
  'boundaries-in-marriage':{en:'Boundaries in Marriage',km:'ព្រំដែនក្នុងជីវិតអាពាហ៍ពិពាហ៍'},
  'the-seven-principles-for-making-marriage-work':{en:'The Seven Principles for Making Marriage Work',km:'គោលការណ៍ប្រាំពីរ សម្រាប់អាពាហ៍ពិពាហ៍ដែលរឹងមាំ'},
  'sacred-marriage':{en:'Sacred Marriage',km:'អាពាហ៍ពិពាហ៍ដ៏បរិសុទ្ធ'}
};
var MC3_TX={
  intro:{en:'For couples who are dating, engaged or married: each has its own questions. You each answer on your own, then see together where you are strong and what to talk about. Only the two of you, and a counsellor if you choose one, ever see it.',km:'សម្រាប់គូដែលកំពុងទាក់ទងគ្នា ភ្ជាប់ពាក្យ ឬរៀបការហើយ៖ នីមួយៗមានសំណួរផ្ទាល់ខ្លួន។ អ្នកម្នាក់ៗឆ្លើយដោយខ្លួនឯង រួចមើលជាមួយគ្នាថា អ្នករឹងមាំត្រង់ណា ហើយគួរនិយាយគ្នាអំពីអ្វី។ មានតែអ្នកទាំងពីរ និងអ្នកប្រឹក្សា ប្រសិនបើអ្នកជ្រើសរើស ដែលអាចឃើញវា។'},
  pick:{en:'Each season has its own fifty statements. Pick the one you are in.',km:'រដូវកាលនីមួយៗមានប្រយោគហាសិបផ្ទាល់ខ្លួន។ ជ្រើសរើសមួយដែលអ្នកកំពុងនៅ។'},
  set:{en:'These statements are for couples who are',km:'ប្រយោគទាំងនេះសម្រាប់គូដែលកំពុង'},
  dating:{en:'dating',km:'ទាក់ទងគ្នា'}, engaged:{en:'engaged',km:'ភ្ជាប់ពាក្យ'}, married:{en:'married',km:'រៀបការហើយ'},
  safe:{en:'If your partner scares you or hurts you, don’t write it here: they will see your answers. Tell a leader you trust, or in danger call the police on 117.',km:'ប្រសិនបើដៃគូរបស់អ្នកធ្វើឲ្យអ្នកភ័យខ្លាច ឬធ្វើបាបអ្នក កុំសរសេរវានៅទីនេះ៖ គាត់នឹងឃើញចម្លើយរបស់អ្នក។ ប្រាប់អ្នកដឹកនាំដែលអ្នកទុកចិត្ត ឬបើមានគ្រោះថ្នាក់ សូមទូរស័ព្ទទៅប៉ូលិស ១១៧។'},
  read:{en:'Read together',km:'អានជាមួយគ្នា'},
  wrong:{en:'Not your season? Delete this and start again',km:'មិនមែនរដូវកាលរបស់អ្នក? លុបនេះ ហើយចាប់ផ្តើមម្តងទៀត'}
};
function mc3_(k){ return lx_(MC3_TX[k]); }
function mcBooksHtml_(r){
  if(!r || r.v!==3 || typeof libOpen_!=='function') return '';
  return '<div class="card" id="mcBooks"><label class="f">📚 '+esc(mc3_('read'))+'</label>'+mcSeason_(r).books.map(function(id){
    return '<button class="linkbtn" style="display:block;text-align:left;margin:0;padding:8px 0" data-mcbook="'+esc(id)+'">'+esc(lx_(MC_BOOKS[id]))+' ›</button>'; }).join('')+'</div>';
}

/* ---------------- 💞 Love languages (30 Dec 2026, Andrew: "can you throw in a love language test") ----------------
   Our own short test of how someone feels loved: kind words, time together, practical help, small gifts, a warm touch. The idea that
   people feel love in different ways is Gary Chapman's (his book is in our Library, and linked); his quiz is his and nothing of it is
   copied. Twenty pairs, "which means more to you?": each way is in eight, against every other twice; each statement is used twice.
   The server scores it (api.js loveScore_, the same LL_PAIRS — tests/test-tests.mjs). Private: nobody sees it but the person, and,
   once both have answered a couple check-up, their partner and their counsellor (mcOut_ → love). For anyone, single too. */
var LL_PAIRS='wt hg pw th gp wh tg ph gw tp pt wg hp gt hw pg ht wp gh tw'.split(' ');
var LL_KINDS={
  w:{ emoji:'💬', name:{en:'Kind words',km:'ពាក្យសម្តីល្អៗ'}, is:{en:'You feel loved when someone says it: thank you, well done, I’m proud of you.',km:'អ្នកមានអារម្មណ៍ថាត្រូវគេស្រឡាញ់ ពេលមានគេនិយាយវាចេញមក៖ អរគុណ ធ្វើបានល្អ ខ្ញុំមានមោទនភាពចំពោះអ្នក។'},
    do:{en:'Say one true, specific thing you are thankful for each day. Watch your tone: hard words hurt this person deeply.',km:'និយាយរឿងពិតជាក់លាក់មួយដែលអ្នកអរគុណ រាល់ថ្ងៃ។ ប្រយ័ត្នសំនៀងរបស់អ្នក៖ ពាក្យធ្ងន់ៗធ្វើឲ្យមនុស្សនេះឈឺចាប់ខ្លាំង។'} },
  t:{ emoji:'⏰', name:{en:'Time together',km:'ពេលវេលាជាមួយគ្នា'}, is:{en:'You feel loved when someone gives you their full attention.',km:'អ្នកមានអារម្មណ៍ថាត្រូវគេស្រឡាញ់ ពេលមានគេយកចិត្តទុកដាក់លើអ្នកទាំងស្រុង។'},
    do:{en:'Put the phone away for fifteen minutes a day. A walk or a coffee is enough. Keep the time you promised.',km:'ដាក់ទូរស័ព្ទចោលដប់ប្រាំនាទីក្នុងមួយថ្ងៃ។ ដើរលេង ឬផឹកកាហ្វេជាមួយគ្នាគឺគ្រប់គ្រាន់ហើយ។ រក្សាពេលដែលអ្នកបានសន្យា។'} },
  h:{ emoji:'🧺', name:{en:'Practical help',km:'ការជួយធ្វើការងារ'}, is:{en:'You feel loved when someone makes your load lighter.',km:'អ្នកមានអារម្មណ៍ថាត្រូវគេស្រឡាញ់ ពេលមានគេធ្វើឲ្យបន្ទុករបស់អ្នកស្រាលជាងមុន។'},
    do:{en:'Ask, “What one thing can I do for you today?”, and do it without being reminded.',km:'សួរថា «តើថ្ងៃនេះខ្ញុំអាចធ្វើរឿងមួយអ្វីជូនអ្នក?» ហើយធ្វើវាដោយមិនបាច់ឲ្យគេរំលឹក។'} },
  g:{ emoji:'🎁', name:{en:'Small gifts',km:'កាដូតូចៗ'}, is:{en:'You feel loved when someone was thinking of you and brought something back.',km:'អ្នកមានអារម្មណ៍ថាត្រូវគេស្រឡាញ់ ពេលមានគេនឹកដល់អ្នក ហើយយកអ្វីមួយមកជូន។'},
    do:{en:'It is not about the price. A favourite snack or a flower says, “I remembered you.” Don’t forget the big days.',km:'វាមិនមែនអំពីតម្លៃទេ។ នំដែលគាត់ចូលចិត្ត ឬផ្កាមួយទង មានន័យថា «ខ្ញុំនឹកដល់អ្នក»។ កុំភ្លេចថ្ងៃសំខាន់ៗ។'} },
  p:{ emoji:'🤗', name:{en:'A warm touch',km:'ការប៉ះដ៏កក់ក្តៅ'}, is:{en:'You feel loved through a hug, a hand held, someone sitting close.',km:'អ្នកមានអារម្មណ៍ថាត្រូវគេស្រឡាញ់ តាមរយៈការឱប ការកាន់ដៃ ឬមានគេអង្គុយក្បែរ។'},
    do:{en:'A hug hello and goodbye goes a long way. Always within the limits you have agreed, and what feels right in your culture.',km:'ការឱបពេលជួប និងពេលលា មានន័យច្រើនណាស់។ ត្រូវនៅក្នុងព្រំដែនដែលអ្នកបានព្រមព្រៀងគ្នាជានិច្ច និងសមស្របតាមវប្បធម៌របស់អ្នក។'} }
};
/* four for each way; the n-th time a way comes up in LL_PAIRS it says its (n mod 4)th */
var LL_SAY={
  w:[{en:'They tell me exactly what they appreciate about me.',km:'គាត់ប្រាប់ខ្ញុំច្បាស់ៗ ថាគាត់កោតសរសើរអ្វីពីខ្ញុំ។'},{en:'They send me an encouraging message on a hard day.',km:'គាត់ផ្ញើសារលើកទឹកចិត្តមកខ្ញុំ នៅថ្ងៃដែលពិបាក។'},{en:'They speak well of me in front of others.',km:'គាត់និយាយល្អអំពីខ្ញុំនៅមុខអ្នកដទៃ។'},{en:'They say, “I’m glad you are in my life.”',km:'គាត់និយាយថា «ខ្ញុំរីករាយដែលមានអ្នកក្នុងជីវិតខ្ញុំ»។'}],
  t:[{en:'They put their phone away and really listen.',km:'គាត់ដាក់ទូរស័ព្ទចោល ហើយស្តាប់ខ្ញុំពិតប្រាកដ។'},{en:'We take a long walk, just talking.',km:'យើងដើរលេងយូរៗ ហើយនិយាយគ្នា។'},{en:'They keep an evening free only for me.',km:'គាត់ទុកពេលល្ងាចមួយសម្រាប់តែខ្ញុំ។'},{en:'We do something we both enjoy, side by side.',km:'យើងធ្វើអ្វីមួយដែលយើងទាំងពីរចូលចិត្ត ជាមួយគ្នា។'}],
  h:[{en:'They do a job I was dreading.',km:'គាត់ធ្វើការងារមួយដែលខ្ញុំមិនចង់ធ្វើ។'},{en:'They bring me food when I am too busy to eat.',km:'គាត់យកអាហារមកឲ្យខ្ញុំ ពេលខ្ញុំរវល់មិនបានញ៉ាំ។'},{en:'They fix something of mine that was broken.',km:'គាត់ជួសជុលរបស់ខ្ញុំដែលខូច។'},{en:'They see I am tired and take over.',km:'គាត់ឃើញខ្ញុំហត់ ហើយធ្វើជំនួសខ្ញុំ។'}],
  g:[{en:'They bring me a small something from their trip.',km:'គាត់យកអ្វីតូចមួយមកជូនខ្ញុំ ពីដំណើររបស់គាត់។'},{en:'They remember my birthday with a gift they chose carefully.',km:'គាត់ចាំថ្ងៃកំណើតខ្ញុំ ដោយមានកាដូដែលគាត់ជ្រើសរើសយ៉ាងយកចិត្តទុកដាក់។'},{en:'They buy my favourite snack for no reason.',km:'គាត់ទិញនំដែលខ្ញុំចូលចិត្ត ដោយគ្មានហេតុផលអ្វី។'},{en:'They make something with their own hands for me.',km:'គាត់ធ្វើអ្វីមួយដោយដៃផ្ទាល់សម្រាប់ខ្ញុំ។'}],
  p:[{en:'They give me a hug when we meet.',km:'គាត់ឱបខ្ញុំពេលយើងជួបគ្នា។'},{en:'They sit close beside me.',km:'គាត់អង្គុយក្បែរខ្ញុំ។'},{en:'They hold my hand when I am worried.',km:'គាត់កាន់ដៃខ្ញុំ ពេលខ្ញុំបារម្ភ។'},{en:'They put an arm around my shoulders.',km:'គាត់ដាក់ដៃលើស្មាខ្ញុំ។'}]
};
var LL_TX={
  name:{en:'Love languages',km:'ភាសានៃសេចក្តីស្រឡាញ់'},
  sub:{en:'How you feel loved · 20 quick choices · 3 minutes',km:'របៀបដែលអ្នកមានអារម្មណ៍ថាត្រូវគេស្រឡាញ់ · ជម្រើស ២០ · ៣ នាទី'},
  ask:{en:'Think of someone you love. Which of the two means more to you?',km:'គិតអំពីមនុស្សដែលអ្នកស្រឡាញ់។ ក្នុងចំណោមទាំងពីរ តើមួយណាមានន័យច្រើនជាងសម្រាប់អ្នក?'},
  who:{en:'Only you see your result. If you do a couple check-up, your partner and your counsellor see it there once you have both answered.',km:'មានតែអ្នកទេដែលឃើញលទ្ធផលរបស់អ្នក។ ប្រសិនបើអ្នកធ្វើតេស្តសម្រាប់គូ ដៃគូ និងអ្នកប្រឹក្សារបស់អ្នកនឹងឃើញវានៅទីនោះ ពេលអ្នកទាំងពីរបានឆ្លើយរួច។'},
  see:{en:'See my result',km:'មើលលទ្ធផលរបស់ខ្ញុំ'},
  first:{en:'You feel loved most through',km:'អ្នកមានអារម្មណ៍ថាត្រូវគេស្រឡាញ់បំផុតតាមរយៈ'},
  then:{en:'and then',km:'ហើយបន្ទាប់មក'},
  tell:{en:'What helps the people who love you',km:'អ្វីដែលជួយមនុស្សដែលស្រឡាញ់អ្នក'},
  note:{en:'YWAM GP’s own short test, not the official 5 Love Languages® quiz.',km:'នេះជាតេស្តខ្លីផ្ទាល់របស់ YWAM GP មិនមែនជាតេស្តផ្លូវការ 5 Love Languages® ទេ។'},
  each:{en:'How each of you feels loved',km:'របៀបដែលអ្នកម្នាក់ៗមានអារម្មណ៍ថាត្រូវគេស្រឡាញ់'},
  same:{en:'You feel loved in the same way first. That makes it easier, so don’t take it for granted.',km:'អ្នកទាំងពីរមានអារម្មណ៍ថាត្រូវគេស្រឡាញ់តាមរបៀបដំបូងដូចគ្នា។ វាធ្វើឲ្យងាយស្រួលជាង ដូច្នេះកុំមើលរំលង។'},
  diff:{en:'You feel loved in different ways. It is easy to give what you would like yourself, so try the other’s way this week.',km:'អ្នកទាំងពីរមានអារម្មណ៍ថាត្រូវគេស្រឡាញ់តាមរបៀបខុសគ្នា។ យើងងាយនឹងឲ្យអ្វីដែលខ្លួនឯងចូលចិត្ត ដូច្នេះសាកល្បងរបៀបរបស់ម្នាក់ទៀតក្នុងសប្តាហ៍នេះ។'},
  notyet:{en:'hasn’t taken the love languages test yet',km:'មិនទាន់បានធ្វើតេស្តភាសានៃសេចក្តីស្រឡាញ់នៅឡើយទេ'},
  take:{en:'Take the love languages test',km:'ធ្វើតេស្តភាសានៃសេចក្តីស្រឡាញ់'}
};
var LL_DRAFT='gp-love-draft';
function ll_(k){ return lx_(LL_TX[k]); }
function llName_(k){ return LL_KINDS[k].emoji+' '+lx_(LL_KINDS[k].name); }
function myLove_(){ return (S.profile && S.profile.love) || null; }
function llQs_(){ var n={}; return LL_PAIRS.map(function(p){ return p.split('').map(function(k){ var i=n[k]||0; n[k]=i+1; return { k:k, say:LL_SAY[k][i%4] }; }); }); }
function llTileSub_(){ var L=myLove_(); return L ? L.top.slice(0,2).map(llName_).join(' · ') : ll_('sub'); }
function llBack_(){ return '<button class="linkbtn" style="text-align:left;text-decoration:none;padding-left:0" id="testsHome">← '+esc(t('Tests'))+'</button>'; }
function llBarsHtml_(L){ return L.top.map(function(k, i){ return '<div class="apBar'+(i<2?' top':'')+'"><div class="apBarHead"><span>'+esc(llName_(k))+'</span><b>'+L.scores[k]+'%</b></div><div class="apTrack"><span style="width:'+Math.max(2,L.scores[k])+'%"></span></div></div>'; }).join(''); }
function loveTestHtml_(){
  var T=S.tests; if(!T.llAns){ T.llAns={}; try{ T.llAns=JSON.parse(localStorage.getItem(LL_DRAFT)||'{}')||{}; }catch(e){} }
  var A=T.llAns, qs=llQs_(), n=qs.filter(function(q, i){ return A['q'+i]===0 || A['q'+i]===1; }).length;
  var h=llBack_()+'<h2 style="margin:6px 0 2px">💞 '+esc(ll_('name'))+'</h2><p class="sub" style="margin:0 0 6px">'+esc(ll_('ask'))+'</p>'+
    '<div class="testProg"><span style="width:'+Math.round(n/qs.length*100)+'%"></span></div><div class="pmeta" id="llProg">'+gpT('{n} of {total}',{n:n,total:qs.length})+'</div>';
  qs.forEach(function(q, i){
    h+='<div class="card testQ'+(A['q'+i]===0||A['q'+i]===1?' done':'')+'" id="llQ'+i+'">'+q.map(function(o, w){
      return '<button class="testOpt llOpt'+(A['q'+i]===w?' on':'')+'" aria-pressed="'+(A['q'+i]===w)+'" data-llq="'+i+'|'+w+'">'+esc(lx_(o.say))+'</button>'; }).join('')+'</div>'; });
  return '<div id="llTest">'+h+'<button class="btn" id="llSubmit"'+(n<qs.length||T.busy?' disabled':'')+'>'+esc(T.busy?t('Saving…'):ll_('see'))+'</button><p class="hint" style="margin-top:10px">'+esc(ll_('who'))+'</p></div>';
}
function loveResHtml_(){
  var L=myLove_(); if(!L) return loveTestHtml_();
  var a=LL_KINDS[L.top[0]], b=LL_KINDS[L.top[1]];
  return '<div id="llRes">'+llBack_()+'<h2 style="margin:6px 0 8px">💞 '+esc(ll_('name'))+'</h2>'+
    '<div class="card" id="llTop"><div class="pmeta">'+esc(ll_('first'))+'</div><div style="font-size:22px;font-weight:800;margin:2px 0 6px">'+esc(llName_(L.top[0]))+'</div><p style="margin:0 0 8px">'+esc(lx_(a.is))+'</p>'+
      '<div class="pmeta">'+esc(ll_('then'))+' <b>'+esc(llName_(L.top[1]))+'</b></div></div>'+
    '<div class="card" id="llBars">'+llBarsHtml_(L)+'</div>'+
    '<div class="card"><label class="f">'+esc(ll_('tell'))+'</label><p style="margin:0 0 8px">'+a.emoji+' '+esc(lx_(a.do))+'</p><p style="margin:0">'+b.emoji+' '+esc(lx_(b.do))+'</p></div>'+
    '<button class="linkbtn" style="text-align:left" data-mcbook="the-5-love-languages">📚 '+esc(lx_(MC_BOOKS['the-5-love-languages']))+' ›</button>'+
    '<p class="hint">'+esc(ll_('who'))+'</p><button class="btn ghost" id="llRetake">'+esc(t('Take it again'))+'</button><p class="pmeta" style="margin-top:12px">'+esc(ll_('note'))+'</p></div>';
}
/* in the couple's results: both, side by side, and how to love each one */
function mcLoveHtml_(r, an, bn){
  var V=r.love||{}, h='<div class="card" id="mcLove"><label class="f">💞 '+esc(ll_('each'))+'</label>', me=S.me.id;
  [['a',an],['b',bn]].forEach(function(x){ var L=V[x[0]], mine=r[x[0]] && r[x[0]].id===me;
    h+='<div class="mcItem" data-mclove="'+x[0]+'"><b>'+esc(x[1])+'</b> '+(L ? esc(L.top.slice(0,2).map(llName_).join(' · '))+'<div class="pmeta">'+esc(lx_(LL_KINDS[L.top[0]].do))+'</div>'
      : '<span class="pmeta">'+esc(ll_('notyet'))+'</span>'+(mine ? '<div><button class="btn ghost" id="mcLoveTake" style="margin-top:6px">'+esc(ll_('take'))+'</button></div>' : ''))+'</div>'; });
  if(V.a && V.b) h+='<div class="mcTalk">'+esc(ll_(V.a.top[0]===V.b.top[0] ? 'same' : 'diff'))+'</div>';
  return h+'</div>';
}
function bindLove_(){
  var T=S.tests, on=function(id, f){ var e=document.getElementById(id); if(e) e.onclick=f; };
  on('testLove', function(){ testsOpen_(myLove_() ? 'loveres' : 'love'); });
  on('mcLoveTake', function(){ T.llAns=null; testsOpen_('love'); });
  on('llRetake', function(){ T.llAns={}; testsOpen_('love'); });
  document.querySelectorAll('[data-llq]').forEach(function(b){ b.onclick=function(){
    var v=b.getAttribute('data-llq').split('|'); T.llAns['q'+v[0]]=Number(v[1]);
    try{ localStorage.setItem(LL_DRAFT, JSON.stringify(T.llAns)); }catch(e){}
    var y=window.scrollY; render(); window.scrollTo(0,y);
  }; });
  on('llSubmit', function(){
    if(T.busy) return; T.busy=true; render();
    var fail=function(d){ T.busy=false; showMsg(d && d.err==='incomplete' ? t('Answer every statement first.') : t('Could not save — check your connection and try again.')); render(); };
    run('saveMyLove',[S.auth.user,S.auth.pin,{ answers:T.llAns }],function(d){
      if(!d || !d.ok) return fail(d);
      T.busy=false; S.profile=Object.assign({}, S.profile||{}, { love:d.love }); try{ localStorage.removeItem(LL_DRAFT); }catch(e){}
      T.llAns=null; T.mc=null; T.sub='loveres'; if(typeof gpConfetti==='function') gpConfetti(); render(); window.scrollTo(0,0);
    }, function(){ fail(); });
  });
}
