/* ==================== 🤝 Compare with someone (Jan 2027, Leakha) ====================
   "On each test … a button on the bottom to compare your test to another person's test, to see what's great to work together and what we
   need to work on and be aware, and what tips to help you work better with the person."
   - A button (`cmpBtnHtml_(test)`, `#cmpOpen`) at the end of your own results on five tests: Personality, Strengths, Fivefold gifts,
     Energy at work, Enneagram. It opens S.view='tests', S.tests.sub='cmp' (`cmpHtml_`; `S.cmp` = {test, id, back}).
   - Pick a person; the five tests are chips on top, so the same person can be read test by test. Three cards: great together
     (`#cmpGood`), work on and be aware (`#cmpAware`), tips for working with them (`#cmpTips`).
   - **Only what each person chose to share** — the roster's own fields (avatar.type, gstrengths, apest, wenergy, ennea), already on
     every staff phone: nothing new is fetched or sent, nobody is told, nothing is kept. Someone who has not taken a test and someone
     who keeps it private look the same (`nos`): never say which.
   - Love languages are not here: that result is private (98-couple.js), and the couple check-up already puts the two side by side.
     The language level test says nothing about working together.
   - Staff only (`cmpOn_`): not students, short-term teams or the board.
   The words are our own, [en, km] side by side (Khmer drafts, not yet read by a person); types' and strengths' own lines
   (workWith, watch, give) come from personality.js and gpstrengths.js through t(). {n} is the other person's first name.
   tests/test-compare-ui.mjs. */
var CMP_TX={
  btn:['🤝 Compare with someone','🤝 ប្រៀបធៀបជាមួយនរណាម្នាក់'],
  title:['Compare with someone','ប្រៀបធៀបជាមួយនរណាម្នាក់'],
  sub:['See what you do well together, what to be aware of, and how to work better with them.','មើលអ្វីដែលអ្នកទាំងពីរធ្វើបានល្អជាមួយគ្នា អ្វីដែលត្រូវប្រុងប្រយ័ត្ន និងរបៀបធ្វើការជាមួយគាត់ឲ្យកាន់តែល្អ។'],
  who:['Who do you want to compare with?','តើអ្នកចង់ប្រៀបធៀបជាមួយនរណា?'],
  back:['My results','លទ្ធផលរបស់ខ្ញុំ'],
  you:['You','អ្នក'],
  good:['Great together','ល្អពេលធ្វើការជាមួយគ្នា'],
  aware:['Work on and be aware','ត្រូវកែលម្អ និងប្រុងប្រយ័ត្ន'],
  tips:['Tips for working with {n}','គន្លឹះសម្រាប់ធ្វើការជាមួយ {n}'],
  nos:['{n} has not shared this test with the team.','{n} មិនទាន់បានចែករំលែកតេស្តនេះជាមួយក្រុមទេ។'],
  nosTry:['Try one of these instead:','សូមសាកល្បងមួយក្នុងចំណោមនេះជំនួសវិញ៖'],
  nosAsk:['You can ask them to take it, and to turn sharing on at the end of their results.','អ្នកអាចសុំឲ្យគាត់ធ្វើតេស្ត ហើយបើកការចែករំលែកនៅខាងចុងលទ្ធផលរបស់គាត់។'],
  mine:['You have not taken this test yet.','អ្នកមិនទាន់បានធ្វើតេស្តនេះទេ។'],
  take:['Take the test','ធ្វើតេស្ត'],
  notshared:['Not shared','មិនទាន់ចែករំលែក'],
  end:['This is a place to start talking, not a label. Read it together and ask {n}: “Is this true for you?”','នេះជាចំណុចចាប់ផ្តើមនៃការសន្ទនា មិនមែនជាស្លាកទេ។ អានវាជាមួយគ្នា ហើយសួរ {n} ថា៖ «តើនេះពិតសម្រាប់អ្នកទេ?»'],
  priv:['You see only what {n} chose to share with the team. Nobody is told that you compared.','អ្នកឃើញតែអ្វីដែល {n} បានជ្រើសរើសចែករំលែកជាមួយក្រុម។ គ្មាននរណាត្រូវបានប្រាប់ថាអ្នកបានប្រៀបធៀបទេ។'],
  t_pers:['Personality','បុគ្គលិកលក្ខណៈ'], t_str:['Strengths','ចំណុចខ្លាំង'], t_apest:['Fivefold gifts','អំណោយទានទាំងប្រាំ'], t_we:['Energy at work','ថាមពលក្នុងការងារ'], t_ennea:['Enneagram','អេនៀក្រាម'],
  /* strengths */
  s_share:['You both have {x}. You will understand each other quickly here.','អ្នកទាំងពីរមាន {x}។ អ្នកនឹងយល់គ្នាបានលឿនក្នុងចំណុចនេះ។'],
  s_brings:['{w}: {g} — {x}.','{w}៖ {g} — {x}។'],
  s_all:['Between you, all four groups of strengths are there.','រវាងអ្នកទាំងពីរ មានចំណុចខ្លាំងគ្រប់ទាំងបួនក្រុម។'],
  s_watch:['{w} ({x}): {l}','{w} ({x})៖ {l}'],
  s_same:['You share {x}, so you may both reach for the same job. Agree who takes it this time.','អ្នកទាំងពីរមាន {x} ដូច្នេះអ្នកអាចចង់ធ្វើការងារតែមួយ។ សូមព្រមព្រៀងគ្នាថានរណាធ្វើលើកនេះ។'],
  s_give:['{x}: {l}','{x}៖ {l}'],
  /* fivefold gifts */
  a_gives:['{w} ({x}): {l}','{w} ({x})៖ {l}'],
  a_miss:['Not in either of your top two: {x}. Ask someone with that gift to join you.','មិនមានក្នុងអំណោយទានពីរដំបូងរបស់អ្នកទាំងពីរ៖ {x}។ សូមអញ្ជើញអ្នកដែលមានអំណោយទាននោះមកចូលរួម។'],
  /* energy at work */
  w_both:['You both get energy from {x}. Do some of it together.','អ្នកទាំងពីរទទួលបានថាមពលពី {x}។ សូមធ្វើវាខ្លះជាមួយគ្នា។'],
  w_youfor:['You get energy from {x}, and it drains {n}. Offer to take more of it.','{x} ផ្តល់ថាមពលដល់អ្នក តែធ្វើឲ្យ {n} ហត់នឿយ។ សូមស្នើយកវាច្រើនជាង។'],
  w_theyfor:['{n} gets energy from {x}, and it drains you. Ask {n} for help with it.','{x} ផ្តល់ថាមពលដល់ {n} តែធ្វើឲ្យអ្នកហត់នឿយ។ សូមសុំជំនួយពី {n}។'],
  w_cover:['Together you have energy for {k} of the six kinds of work: {x}.','រួមគ្នា អ្នកមានថាមពលសម្រាប់ {k} ក្នុងចំណោមការងារប្រាំមួយប្រភេទ៖ {x}។'],
  w_drainboth:['You are both drained by {x}, so it may be left undone. Share it in small pieces, or ask a third person.','{x} ធ្វើឲ្យអ្នកទាំងពីរហត់នឿយ ដូច្នេះវាអាចត្រូវទុកចោល។ សូមចែកវាជាផ្នែកតូចៗ ឬសុំមនុស្សទីបីជួយ។'],
  w_none:['Neither of you gets energy from {x}. Plan who will do it before you start.','អ្នកទាំងពីរមិនទទួលបានថាមពលពី {x} ទេ។ សូមកំណត់ថានរណានឹងធ្វើវា មុនពេលចាប់ផ្តើម។'],
  w_theirdrain:['{n} is drained by {x}, even when they do it well. Notice when they have had a lot of it.','{x} ធ្វើឲ្យ {n} ហត់នឿយ ទោះបីគាត់ធ្វើបានល្អក៏ដោយ។ សូមសង្កេតពេលគាត់ធ្វើវាច្រើន។'],
  /* Enneagram */
  e_line:['{w}: {l}','{w}៖ {l}'],
  e_same:['You are the same type, so you understand each other’s heart. You may also miss the same things: ask a third person to look too.','អ្នកទាំងពីរជាប្រភេទដូចគ្នា ដូច្នេះអ្នកយល់ចិត្តគ្នា។ អ្នកក៏អាចមើលរំលងរឿងដូចគ្នាដែរ៖ សូមឲ្យមនុស្សទីបីជួយមើល។']
};
/* ---------- personality: each of the four letter pairs, the same or different ---------- */
var CMP_PSAME={
  E:{ good:['You both think by talking. Ideas come fast when you are in the same room.','អ្នកទាំងពីរគិតដោយការនិយាយ។ គំនិតកើតឡើងលឿនពេលអ្នកនៅបន្ទប់ជាមួយគ្នា។'], aware:['You may both talk and neither listen. Quieter people can get lost.','អ្នកទាំងពីរអាចនិយាយ តែគ្មាននរណាស្តាប់។ មនុស្សស្ងៀមស្ងាត់អាចត្រូវមើលរំលង។'], tip:['Take turns: one talks, the other repeats back what they heard.','ឆ្លាស់វេនគ្នា៖ ម្នាក់និយាយ ម្នាក់ទៀតនិយាយឡើងវិញនូវអ្វីដែលបានឮ។'] },
  I:{ good:['You both like quiet and time to think. Working side by side feels easy.','អ្នកទាំងពីរចូលចិត្តភាពស្ងប់ស្ងាត់ និងពេលវេលាគិត។ ការធ្វើការក្បែរគ្នាមានភាពងាយស្រួល។'], aware:['Problems can stay unsaid for a long time.','បញ្ហាអាចមិនត្រូវបាននិយាយចេញមក យូរពេក។'], tip:['Set a short time each week to say what you have each been thinking.','កំណត់ពេលខ្លីរៀងរាល់សប្តាហ៍ ដើម្បីនិយាយពីអ្វីដែលម្នាក់ៗកំពុងគិត។'] },
  S:{ good:['You are both practical. You notice details and keep plans real.','អ្នកទាំងពីរគិតជាក់ស្តែង។ អ្នកកត់សម្គាល់ព័ត៌មានលម្អិត ហើយធ្វើឲ្យផែនការអាចធ្វើទៅបាន។'], aware:['You may miss the bigger picture, or keep doing it the way it was always done.','អ្នកអាចមើលរំលងរូបភាពធំ ឬបន្តធ្វើតាមរបៀបចាស់។'], tip:['Once a month, ask each other: “Is there a better way to do this?”','ម្តងក្នុងមួយខែ សូមសួរគ្នាថា៖ «តើមានរបៀបល្អជាងនេះទេ?»'] },
  N:{ good:['You both love ideas and what could be. You will dream well together.','អ្នកទាំងពីរចូលចិត្តគំនិត និងអ្វីដែលអាចកើតមាន។ អ្នកនឹងស្រមៃបានល្អជាមួយគ្នា។'], aware:['Many ideas, few details. Small practical things can be forgotten.','គំនិតច្រើន តែព័ត៌មានលម្អិតតិច។ រឿងជាក់ស្តែងតូចៗអាចត្រូវភ្លេច។'], tip:['End each talk by writing down who does what, and by when.','បញ្ចប់ការសន្ទនានីមួយៗដោយកត់ទុកថានរណាធ្វើអ្វី និងនៅពេលណា។'] },
  T:{ good:['You can both speak plainly about a problem and fix it.','អ្នកទាំងពីរអាចនិយាយត្រង់ៗអំពីបញ្ហា ហើយដោះស្រាយវា។'], aware:['You may forget to ask how people feel, including each other.','អ្នកអាចភ្លេចសួរពីអារម្មណ៍របស់មនុស្ស រួមទាំងអារម្មណ៍របស់គ្នាទៅវិញទៅមក។'], tip:['Say thank you before you say what to improve.','និយាយអរគុណ មុននឹងនិយាយអំពីអ្វីដែលត្រូវកែលម្អ។'] },
  F:{ good:['You both care about people first, so others feel safe with you.','អ្នកទាំងពីរយកចិត្តទុកដាក់លើមនុស្សជាមុន ដូច្នេះអ្នកដទៃមានអារម្មណ៍សុវត្ថិភាពជាមួយអ្នក។'], aware:['You may both avoid a hard conversation to keep the peace.','អ្នកទាំងពីរអាចគេចពីការសន្ទនាពិបាក ដើម្បីរក្សាសន្តិភាព។'], tip:['Agree that honest words are a way to love each other, then say the hard thing gently.','ព្រមព្រៀងគ្នាថាពាក្យស្មោះត្រង់ជាវិធីស្រឡាញ់គ្នា រួចនិយាយរឿងពិបាកដោយទន់ភ្លន់។'] },
  J:{ good:['You both like a plan and keep your word. Work gets finished on time.','អ្នកទាំងពីរចូលចិត្តផែនការ ហើយរក្សាពាក្យ។ ការងារបានបញ្ចប់ទាន់ពេល។'], aware:['When plans change you can both get stressed, or each want your own plan.','ពេលផែនការផ្លាស់ប្តូរ អ្នកទាំងពីរអាចតានតឹង ឬម្នាក់ៗចង់បានផែនការរបស់ខ្លួន។'], tip:['Make one plan together, and leave some empty space in it.','ធ្វើផែនការតែមួយជាមួយគ្នា ហើយទុកពេលទំនេរខ្លះក្នុងនោះ។'] },
  P:{ good:['You are both flexible. Sudden changes do not trouble you.','អ្នកទាំងពីរបត់បែនបាន។ ការផ្លាស់ប្តូរភ្លាមៗមិនធ្វើឲ្យអ្នករំខានទេ។'], aware:['Things can be left to the last minute, or not finished.','ការងារអាចត្រូវទុកដល់នាទីចុងក្រោយ ឬមិនបានបញ្ចប់។'], tip:['Choose one date that does not move, and remind each other.','ជ្រើសរើសកាលបរិច្ឆេទមួយដែលមិនផ្លាស់ប្តូរ ហើយរំលឹកគ្នា។'] }
};
/* different: good and aware for the pair, and the tip by the letter the OTHER person has */
var CMP_PDIFF={
  EI:{ good:['One of you starts the conversation, the other thinks it through. Together you do both.','ម្នាក់ចាប់ផ្តើមការសន្ទនា ម្នាក់ទៀតគិតឲ្យជ្រៅ។ រួមគ្នា អ្នកធ្វើបានទាំងពីរ។'], aware:['Silence can look like “no”, and talking can look like “decided”. Often neither is true.','ភាពស្ងៀមស្ងាត់អាចមើលទៅដូចជា «ទេ» ហើយការនិយាយអាចមើលទៅដូចជា «សម្រេចហើយ»។ ជាញឹកញាប់ ទាំងពីរមិនពិតទេ។'],
    E:['{n} thinks by talking. Give them time to talk, and say your own thought before it is perfect.','{n} គិតដោយការនិយាយ។ ទុកពេលឲ្យគាត់និយាយ ហើយប្រាប់គំនិតរបស់អ្នក ទោះវាមិនទាន់ល្អឥតខ្ចោះក៏ដោយ។'], I:['{n} thinks before talking. Send your question ahead, then wait quietly for the answer.','{n} គិតមុននឹងនិយាយ។ ផ្ញើសំណួររបស់អ្នកជាមុន រួចរង់ចាំចម្លើយដោយស្ងៀមស្ងាត់។'] },
  SN:{ good:['One of you sees the details, the other sees where it could go. Good plans need both.','ម្នាក់មើលឃើញព័ត៌មានលម្អិត ម្នាក់ទៀតមើលឃើញទិសដៅ។ ផែនការល្អត្រូវការទាំងពីរ។'], aware:['One may feel the ideas are not real. The other may feel the questions kill the idea.','ម្នាក់អាចគិតថាគំនិតមិនជាក់ស្តែង។ ម្នាក់ទៀតអាចគិតថាសំណួរបំផ្លាញគំនិត។'],
    S:['With {n}, start with facts, steps and a real example.','ជាមួយ {n} សូមចាប់ផ្តើមដោយការពិត ជំហាន និងឧទាហរណ៍ជាក់ស្តែង។'], N:['With {n}, start with the purpose and the big picture, then the details.','ជាមួយ {n} សូមចាប់ផ្តើមដោយគោលបំណង និងរូបភាពធំ រួចទើបព័ត៌មានលម្អិត។'] },
  TF:{ good:['One of you asks “Is it right?”, the other asks “How will people feel?” Your decisions can be true and kind.','ម្នាក់សួរថា «តើវាត្រឹមត្រូវទេ?» ម្នាក់ទៀតសួរថា «តើមនុស្សនឹងមានអារម្មណ៍យ៉ាងណា?» ការសម្រេចចិត្តរបស់អ្នកអាចទាំងពិត ទាំងសប្បុរស។'], aware:['Plain words can hurt, and a gentle hint can be missed.','ពាក្យត្រង់ៗអាចធ្វើឲ្យឈឺចិត្ត ហើយការនិយាយប្រយោលអាចមិនត្រូវបានយល់។'],
    T:['Be direct with {n} and give your reason. They respect it and do not mean to be cold.','និយាយត្រង់ៗជាមួយ {n} ហើយផ្តល់ហេតុផល។ គាត់គោរពវា ហើយគាត់មិនមានចេតនាត្រជាក់ទេ។'], F:['Start with {n} the person, then the work. Be gentle when you correct.','ចាប់ផ្តើមដោយសួរសុខទុក្ខ {n} រួចទើបការងារ។ សូមទន់ភ្លន់ពេលកែតម្រូវ។'] },
  JP:{ good:['One of you keeps the plan, the other handles surprises. You can finish well and still bend.','ម្នាក់រក្សាផែនការ ម្នាក់ទៀតដោះស្រាយរឿងមិនបានរំពឹងទុក។ អ្នកអាចបញ្ចប់បានល្អ ហើយនៅតែបត់បែន។'], aware:['Time is where you may upset each other: one feels rushed, the other feels kept waiting.','ពេលវេលាជារឿងដែលអាចធ្វើឲ្យមិនសប្បាយចិត្ត៖ ម្នាក់មានអារម្មណ៍ថាត្រូវប្រញាប់ ម្នាក់ទៀតមានអារម្មណ៍ថាត្រូវរង់ចាំ។'],
    J:['Tell {n} early when something changes, and keep the dates you agreed.','ប្រាប់ {n} ឲ្យបានឆាប់ពេលមានអ្វីផ្លាស់ប្តូរ ហើយរក្សាកាលបរិច្ឆេទដែលបានព្រមព្រៀង។'], P:['Agree with {n} on the final date, then leave them free to choose how to get there.','ព្រមព្រៀងជាមួយ {n} លើថ្ងៃចុងក្រោយ រួចទុកឲ្យគាត់ជ្រើសរើសរបៀបធ្វើ។'] }
};
/* ---------- strengths: a group neither of you has ---------- */
var CMP_SMISS={
  doing:['Neither of you has a Doing strength on top. Write the list down, and agree who checks it.','អ្នកទាំងពីរគ្មានចំណុចខ្លាំងផ្នែកធ្វើការនៅលំដាប់ដំបូង។ សូមកត់បញ្ជីទុក ហើយព្រមព្រៀងថានរណាពិនិត្យវា។'],
  leading:['Neither of you has a Leading strength on top. Decide who speaks and who makes the final call.','អ្នកទាំងពីរគ្មានចំណុចខ្លាំងផ្នែកដឹកនាំនៅលំដាប់ដំបូង។ សូមកំណត់ថានរណានិយាយ និងនរណាសម្រេចចុងក្រោយ។'],
  relating:['Neither of you has a Relating strength on top. Make time to ask how the other is doing, not only about the work.','អ្នកទាំងពីរគ្មានចំណុចខ្លាំងផ្នែកទំនាក់ទំនងនៅលំដាប់ដំបូង។ សូមទុកពេលសួរសុខទុក្ខគ្នា មិនមែនតែរឿងការងារទេ។'],
  thinking:['Neither of you has a Thinking strength on top. Stop before you start, and ask someone to test the plan.','អ្នកទាំងពីរគ្មានចំណុចខ្លាំងផ្នែកគិតនៅលំដាប់ដំបូង។ សូមឈប់គិតមុនចាប់ផ្តើម ហើយសុំនរណាម្នាក់ពិនិត្យផែនការ។']
};
/* ---------- fivefold gifts: the two strongest gifts side by side (key in APEST_ORDER's order) ---------- */
var CMP_APAIR={
  aa:{ good:['Two pioneers: you will start what others only talk about.','អ្នកត្រួសត្រាយពីរនាក់៖ អ្នកនឹងចាប់ផ្តើមអ្វីដែលអ្នកដទៃគ្រាន់តែនិយាយ។'], aware:['Too many new things, and nobody left caring for what you began.','រឿងថ្មីច្រើនពេក ហើយគ្មាននរណាថែទាំអ្វីដែលអ្នកបានចាប់ផ្តើម។'] },
  ap:{ good:['One sees where to go, the other asks if God is leading there.','ម្នាក់មើលឃើញទិសដៅ ម្នាក់ទៀតសួរថាតើព្រះកំពុងនាំទៅទីនោះឬទេ។'], aware:['One wants to move, the other wants to wait and pray. Agree when you will decide.','ម្នាក់ចង់ទៅមុខ ម្នាក់ទៀតចង់រង់ចាំ និងអធិស្ឋាន។ សូមព្រមព្រៀងថានឹងសម្រេចនៅពេលណា។'] },
  ae:{ good:['One opens new places, the other brings people to Jesus there.','ម្នាក់បើកកន្លែងថ្មី ម្នាក់ទៀតនាំមនុស្សមករកព្រះយេស៊ូនៅទីនោះ។'], aware:['You are both looking outward. The team at home can feel forgotten.','អ្នកទាំងពីរមើលទៅខាងក្រៅ។ ក្រុមនៅផ្ទះអាចមានអារម្មណ៍ថាត្រូវបំភ្លេច។'] },
  as:{ good:['One moves the work forward, the other makes sure nobody is left behind.','ម្នាក់ជំរុញការងារទៅមុខ ម្នាក់ទៀតធានាថាគ្មាននរណាត្រូវទុកចោល។'], aware:['Speed is the hard part: too fast for one, too slow for the other.','ល្បឿនជារឿងពិបាក៖ លឿនពេកសម្រាប់ម្នាក់ យឺតពេកសម្រាប់ម្នាក់ទៀត។'] },
  at:{ good:['One builds something new, the other makes it clear so others can do it too.','ម្នាក់កសាងអ្វីថ្មី ម្នាក់ទៀតពន្យល់ឲ្យច្បាស់ ដើម្បីឲ្យអ្នកដទៃធ្វើបានដែរ។'], aware:['One starts before it is explained, the other explains before it is started.','ម្នាក់ចាប់ផ្តើមមុនពន្យល់ ម្នាក់ទៀតពន្យល់មុនចាប់ផ្តើម។'] },
  pp:{ good:['You will pray deeply together and keep the team close to God.','អ្នកនឹងអធិស្ឋានជ្រាលជ្រៅជាមួយគ្នា ហើយរក្សាក្រុមឲ្យនៅជិតព្រះ។'], aware:['You may both see what is wrong first. Look for what is good too.','អ្នកទាំងពីរអាចមើលឃើញអ្វីដែលខុសជាមុន។ សូមរកមើលអ្វីដែលល្អផង។'] },
  pe:{ good:['One listens to God, the other tells people. Prayer and sharing go together.','ម្នាក់ស្តាប់ព្រះ ម្នាក់ទៀតប្រាប់មនុស្ស។ ការអធិស្ឋាន និងការផ្សាយដំណឹងល្អទៅជាមួយគ្នា។'], aware:['One may find the other too serious, or too quick. Ask before you judge.','ម្នាក់អាចគិតថាម្នាក់ទៀតម៉ឺងម៉ាត់ពេក ឬលឿនពេក។ សូមសួរមុននឹងវិនិច្ឆ័យ។'] },
  ps:{ good:['One speaks truth, the other brings comfort. People need both.','ម្នាក់និយាយសេចក្តីពិត ម្នាក់ទៀតនាំការកម្សាន្តចិត្ត។ មនុស្សត្រូវការទាំងពីរ។'], aware:['Truth can sound hard to one, and kindness can look like avoiding to the other.','សេចក្តីពិតអាចស្តាប់ទៅតឹងរ៉ឹងសម្រាប់ម្នាក់ ហើយសេចក្តីសប្បុរសអាចមើលទៅដូចការគេចវេះសម្រាប់ម្នាក់ទៀត។'] },
  pt:{ good:['One hears what God is saying now, the other tests it with Scripture.','ម្នាក់ស្តាប់អ្វីដែលព្រះមានបន្ទូលឥឡូវនេះ ម្នាក់ទៀតផ្ទៀងផ្ទាត់វាជាមួយព្រះគម្ពីរ។'], aware:['You can both be very sure. Leave room to be wrong.','អ្នកទាំងពីរអាចប្រាកដណាស់។ សូមទុកកន្លែងសម្រាប់ការយល់ខុស។'] },
  ee:{ good:['You will give each other courage to share Jesus every week.','អ្នកនឹងលើកទឹកចិត្តគ្នាឲ្យចែកចាយអំពីព្រះយេស៊ូរៀងរាល់សប្តាហ៍។'], aware:['New believers need care after the first yes. Plan who will walk with them.','អ្នកជឿថ្មីត្រូវការការថែទាំក្រោយពេលជឿ។ សូមកំណត់ថានរណានឹងដើរជាមួយគេ។'] },
  es:{ good:['One brings people in, the other helps them stay and grow.','ម្នាក់នាំមនុស្សចូលមក ម្នាក់ទៀតជួយគេឲ្យនៅ និងលូតលាស់។'], aware:['One wants to go out again, the other wants to stay with those who came. Share your time between both.','ម្នាក់ចង់ចេញទៅម្តងទៀត ម្នាក់ទៀតចង់នៅជាមួយអ្នកដែលបានមក។ សូមចែកពេលសម្រាប់ទាំងពីរ។'] },
  et:{ good:['One tells the good news simply, the other helps people understand it deeply.','ម្នាក់ប្រាប់ដំណឹងល្អយ៉ាងសាមញ្ញ ម្នាក់ទៀតជួយមនុស្សឲ្យយល់កាន់តែជ្រៅ។'], aware:['Too simple for one, too long for the other. Agree who you are speaking to.','សាមញ្ញពេកសម្រាប់ម្នាក់ វែងពេកសម្រាប់ម្នាក់ទៀត។ សូមព្រមព្រៀងថាអ្នកកំពុងនិយាយទៅកាន់នរណា។'] },
  ss:{ good:['People feel loved and safe around you both.','មនុស្សមានអារម្មណ៍ថាត្រូវស្រឡាញ់ និងមានសុវត្ថិភាពនៅជិតអ្នកទាំងពីរ។'], aware:['You may carry too much, and both wait to say the hard thing. Rest, and speak.','អ្នកអាចទទួលបន្ទុកច្រើនពេក ហើយទាំងពីររង់ចាំនិយាយរឿងពិបាក។ សូមសម្រាក ហើយនិយាយ។'] },
  st:{ good:['One cares for the heart, the other feeds the mind. This is strong discipleship.','ម្នាក់ថែទាំចិត្ត ម្នាក់ទៀតចិញ្ចឹមគំនិត។ នេះជាការបង្កើតសិស្សដ៏រឹងមាំ។'], aware:['When someone is hurting, one wants to listen and the other wants to explain. Listen first.','ពេលនរណាម្នាក់ឈឺចាប់ ម្នាក់ចង់ស្តាប់ ម្នាក់ទៀតចង់ពន្យល់។ សូមស្តាប់ជាមុន។'] },
  tt:{ good:['You will study well together and make hard things clear.','អ្នកនឹងសិក្សាបានល្អជាមួយគ្នា ហើយធ្វើឲ្យរឿងពិបាកយល់ច្បាស់។'], aware:['You may talk about it longer than you do it. End with one thing to obey.','អ្នកអាចនិយាយអំពីវាយូរជាងធ្វើវា។ សូមបញ្ចប់ដោយរឿងមួយដែលត្រូវស្តាប់បង្គាប់។'] }
};
var CMP_ATIP={
  a:[['Bring {n} the goal first, then ask, “What is the next step?”','ប្រាប់គោលដៅដល់ {n} ជាមុន រួចសួរថា «តើជំហានបន្ទាប់ជាអ្វី?»'],['Remind {n} kindly who still needs time to catch up.','រំលឹក {n} ដោយសប្បុរសថានរណានៅត្រូវការពេលដើម្បីតាមទាន់។']],
  p:[['Pray with {n} before you decide, and ask what they are sensing.','អធិស្ឋានជាមួយ {n} មុនសម្រេចចិត្ត ហើយសួរថាគាត់កំពុងយល់ឃើញអ្វី។'],['When {n} raises a concern, listen to the end before you answer.','ពេល {n} លើកឡើងពីការព្រួយបារម្ភ សូមស្តាប់រហូតដល់ចប់ មុននឹងឆ្លើយ។']],
  e:[['Go out with {n}. You will know them best when you share Jesus side by side.','ចេញទៅជាមួយ {n}។ អ្នកនឹងស្គាល់គាត់ច្បាស់បំផុត ពេលចែកចាយអំពីព្រះយេស៊ូជាមួយគ្នា។'],['Help {n} follow up with the people they meet.','ជួយ {n} តាមដានមនុស្សដែលគាត់បានជួប។']],
  s:[['Ask {n} how they are, and mean it. They often care for everyone else first.','សួរសុខទុក្ខ {n} ដោយស្មោះ។ គាត់ច្រើនថែទាំអ្នកដទៃមុនខ្លួនឯង។'],['Give {n} time before a big change, and tell them how people will be cared for.','ទុកពេលឲ្យ {n} មុនការផ្លាស់ប្តូរធំ ហើយប្រាប់ពីរបៀបដែលមនុស្សនឹងត្រូវបានថែទាំ។']],
  t:[['Give {n} the reasons and time to study before they speak or teach.','ផ្តល់ហេតុផល និងពេលសិក្សាដល់ {n} មុនគាត់និយាយ ឬបង្រៀន។'],['Ask {n} to explain it. Then agree together on one thing to do.','សុំឲ្យ {n} ពន្យល់។ បន្ទាប់មក ព្រមព្រៀងជាមួយគ្នាលើរឿងមួយដែលត្រូវធ្វើ។']]
};
/* ---------- energy at work: a tip for what gives them energy, and for what drains them ---------- */
var CMP_WTIP={
  dream:{ up:['Ask {n} for ideas early, before the plan is fixed.','សុំគំនិតពី {n} ឲ្យបានឆាប់ មុនពេលផែនការត្រូវបានកំណត់។'], down:['Do not ask {n} for new ideas on the spot. Bring two choices.','កុំសុំគំនិតថ្មីពី {n} ភ្លាមៗ។ សូមយកជម្រើសពីរមក។'] },
  plan:{ up:['Give {n} the idea and let them turn it into steps.','ប្រាប់គំនិតដល់ {n} ហើយឲ្យគាត់បំប្លែងវាទៅជាជំហាន។'], down:['Come to {n} with the steps already written.','មករក {n} ដោយមានជំហានសរសេររួច។'] },
  weigh:{ up:['Ask {n}, “What could go wrong?”, and thank them for the answer.','សួរ {n} ថា «តើអ្វីអាចខុស?» ហើយអរគុណគាត់ចំពោះចម្លើយ។'], down:['Do not leave a hard choice to {n} alone. Weigh it together.','កុំទុកការសម្រេចចិត្តពិបាកឲ្យ {n} តែម្នាក់ឯង។ សូមថ្លឹងថ្លែងវាជាមួយគ្នា។'] },
  rally:{ up:['Let {n} invite people and announce it.','ឲ្យ {n} អញ្ជើញមនុស្ស និងប្រកាសវា។'], down:['Do not put {n} in front of the group without asking first.','កុំឲ្យ {n} ឈរមុខក្រុម ដោយមិនបានសួរជាមុន។'] },
  help:{ up:['Tell {n} exactly what you need. They love to help, so make sure they can also say no.','ប្រាប់ {n} ឲ្យច្បាស់ពីអ្វីដែលអ្នកត្រូវការ។ គាត់ចូលចិត្តជួយ ដូច្នេះសូមឲ្យគាត់អាចនិយាយថាទេបានដែរ។'], down:['Ask {n} for one clear thing, not for help with everything.','សុំ {n} រឿងច្បាស់លាស់មួយ មិនមែនឲ្យជួយគ្រប់យ៉ាងទេ។'] },
  finish:{ up:['Give {n} a clear finish line, and do not change it late.','ផ្តល់គោលដៅបញ្ចប់ច្បាស់លាស់ដល់ {n} ហើយកុំប្តូរវានៅពេលចុងក្រោយ។'], down:['Check in with {n} near the end, and offer to do the last steps together.','សួរនាំ {n} ពេលជិតចប់ ហើយស្នើធ្វើជំហានចុងក្រោយជាមួយគ្នា។'] }
};
/* ---------- Enneagram: what each type brings, where it gets hard, and two tips; then the two centres ---------- */
var CMP_E={
  1:{ good:['high standards, fairness and honesty.','ស្តង់ដារខ្ពស់ យុត្តិធម៌ និងភាពស្មោះត្រង់។'], aware:['can become critical when things are not done right.','អាចរិះគន់ ពេលអ្វីៗមិនត្រូវបានធ្វើត្រឹមត្រូវ។'], tips:[['Do what you told {n} you would do. If you made a mistake, say so first.','ធ្វើអ្វីដែលអ្នកបានប្រាប់ {n}។ បើអ្នកធ្វើខុស សូមនិយាយមុន។'],['Tell {n} what is already good. They see what is missing by themselves.','ប្រាប់ {n} ពីអ្វីដែលល្អរួចហើយ។ គាត់មើលឃើញអ្វីដែលខ្វះដោយខ្លួនឯង។']] },
  2:{ good:['warmth, and seeing what people need.','ភាពកក់ក្តៅ និងការមើលឃើញតម្រូវការរបស់មនុស្ស។'], aware:['can give too much and then feel hurt when nobody notices.','អាចផ្តល់ច្រើនពេក រួចឈឺចិត្តពេលគ្មាននរណាកត់សម្គាល់។'], tips:[['Thank {n} by name for what they did.','អរគុណ {n} ដោយហៅឈ្មោះ ចំពោះអ្វីដែលគាត់បានធ្វើ។'],['Ask {n}, “What do you need?”, and wait for a real answer.','សួរ {n} ថា «តើអ្នកត្រូវការអ្វី?» ហើយរង់ចាំចម្លើយពិត។']] },
  3:{ good:['energy, clear goals and getting results.','ថាមពល គោលដៅច្បាស់លាស់ និងការសម្រេចលទ្ធផល។'], aware:['can run over feelings, or hide a struggle, to reach the goal.','អាចមើលរំលងអារម្មណ៍ ឬលាក់ការលំបាក ដើម្បីសម្រេចគោលដៅ។'], tips:[['Be clear with {n} about the goal, and do not waste their time.','និយាយច្បាស់ជាមួយ {n} អំពីគោលដៅ ហើយកុំខាតពេលគាត់។'],['Tell {n} you value them on a day when nothing was achieved.','ប្រាប់ {n} ថាអ្នកឲ្យតម្លៃគាត់ នៅថ្ងៃដែលមិនបានសម្រេចអ្វីសោះ។']] },
  4:{ good:['honesty of heart, beauty and depth.','ភាពស្មោះត្រង់ក្នុងចិត្ត សម្រស់ និងជម្រៅ។'], aware:['can feel misunderstood, and pull away when moods are strong.','អាចមានអារម្មណ៍ថាគេមិនយល់ ហើយដកខ្លួនចេញពេលអារម្មណ៍ខ្លាំង។'], tips:[['Listen to what {n} feels before you offer an answer.','ស្តាប់អារម្មណ៍របស់ {n} មុននឹងផ្តល់ចម្លើយ។'],['Tell {n} what only they bring to the team.','ប្រាប់ {n} ពីអ្វីដែលមានតែគាត់ទេនាំមកក្នុងក្រុម។']] },
  5:{ good:['clear thinking, knowledge and calm.','ការគិតច្បាស់លាស់ ចំណេះដឹង និងភាពស្ងប់ស្ងាត់។'], aware:['can step back and keep thoughts and needs to themselves.','អាចដកថយ ហើយទុកគំនិត និងតម្រូវការក្នុងចិត្ត។'], tips:[['Tell {n} ahead of time what a meeting is about and how long it is.','ប្រាប់ {n} ជាមុនថាការប្រជុំអំពីអ្វី និងរយៈពេលប៉ុន្មាន។'],['Give {n} quiet time after a busy day. It is rest, not rejection.','ទុកពេលស្ងប់ស្ងាត់ឲ្យ {n} ក្រោយថ្ងៃរវល់។ វាជាការសម្រាក មិនមែនការបដិសេធទេ។']] },
  6:{ good:['loyalty, and seeing problems before they come.','ភាពស្មោះស្ម័គ្រ និងការមើលឃើញបញ្ហាមុនពេលវាមកដល់។'], aware:['can worry, or ask many questions, when the plan is not clear.','អាចព្រួយបារម្ភ ឬសួរសំណួរច្រើន ពេលផែនការមិនច្បាស់។'], tips:[['Be steady with {n}: the same words today and tomorrow.','មានភាពស្ថិតស្ថេរជាមួយ {n}៖ ពាក្យដដែលថ្ងៃនេះ និងថ្ងៃស្អែក។'],['Answer {n}’s “what if” questions. They are trying to keep the team safe.','ឆ្លើយសំណួរ «ចុះបើ» របស់ {n}។ គាត់កំពុងព្យាយាមការពារក្រុម។']] },
  7:{ good:['joy, ideas and hope on a hard day.','អំណរ គំនិត និងសេចក្តីសង្ឃឹមនៅថ្ងៃលំបាក។'], aware:['can start many things, and change the subject when it hurts.','អាចចាប់ផ្តើមរឿងច្រើន ហើយប្តូរប្រធានបទពេលវាឈឺចាប់។'], tips:[['Enjoy the ideas with {n}, then choose one together.','រីករាយនឹងគំនិតជាមួយ {n} រួចជ្រើសរើសមួយជាមួយគ្នា។'],['When {n} jokes about something hard, ask once more, gently.','ពេល {n} លេងសើចអំពីរឿងពិបាក សូមសួរម្តងទៀតដោយទន់ភ្លន់។']] },
  8:{ good:['courage, and standing up for people.','ភាពក្លាហាន និងការការពារមនុស្ស។'], aware:['can come across stronger than they mean to.','អាចមើលទៅខ្លាំងជាងអ្វីដែលខ្លួនមានបំណង។'], tips:[['Speak straight to {n}, not around them.','និយាយត្រង់ៗជាមួយ {n} កុំនិយាយក្រោយខ្នង។'],['If {n}’s words felt too strong, tell them. They would rather know.','បើពាក្យរបស់ {n} ខ្លាំងពេក សូមប្រាប់គាត់។ គាត់ចង់ដឹងជាង។']] },
  9:{ good:['peace, patience and hearing every side.','សន្តិភាព ការអត់ធ្មត់ និងការស្តាប់គ្រប់ភាគី។'], aware:['can say “it’s fine” when it is not.','អាចនិយាយថា «មិនអីទេ» ពេលវាមិនមែនដូច្នោះ។'], tips:[['Ask {n} what they want, and do not fill the silence for them.','សួរ {n} ថាគាត់ចង់បានអ្វី ហើយកុំនិយាយជំនួសគាត់។'],['Do not take {n}’s quiet as a yes. Check again the next day.','កុំយកភាពស្ងៀមស្ងាត់របស់ {n} ថាជាការយល់ព្រម។ សូមសួរម្តងទៀតនៅថ្ងៃបន្ទាប់។']] }
};
var CMP_ECENTRE={ 8:'b',9:'b',1:'b',2:'h',3:'h',4:'h',5:'m',6:'m',7:'m' };   // body, heart, mind
var CMP_EPAIR={
  bb:{ good:['You both act from a strong sense of what is right.','អ្នកទាំងពីរធ្វើសកម្មភាពដោយមានអារម្មណ៍ច្បាស់អំពីអ្វីដែលត្រឹមត្រូវ។'], aware:['Anger is near the surface for you both, spoken or held in. Name it early.','កំហឹងនៅជិតអ្នកទាំងពីរ ទោះនិយាយចេញ ឬទុកក្នុងចិត្ត។ សូមនិយាយពីវាឲ្យបានឆាប់។'] },
  hh:{ good:['You both read people well and care how they see the work.','អ្នកទាំងពីរយល់ចិត្តមនុស្សបានល្អ ហើយយកចិត្តទុកដាក់លើទស្សនៈរបស់គេ។'], aware:['You both want to be valued. Do not compete for it: say thank you to each other out loud.','អ្នកទាំងពីរចង់ឲ្យគេឲ្យតម្លៃ។ កុំប្រកួតគ្នា៖ សូមអរគុណគ្នាឲ្យឮៗ។'] },
  mm:{ good:['You both think ahead, so you will be well prepared.','អ្នកទាំងពីរគិតទុកជាមុន ដូច្នេះអ្នកនឹងត្រៀមខ្លួនបានល្អ។'], aware:['Worry can grow when you are together. Pray, then take one step.','ការព្រួយបារម្ភអាចកើនឡើងពេលអ្នកនៅជាមួយគ្នា។ សូមអធិស្ឋាន រួចដើរមួយជំហាន។'] },
  bh:{ good:['One of you moves things, the other watches over people.','ម្នាក់ធ្វើឲ្យការងារទៅមុខ ម្នាក់ទៀតមើលថែមនុស្ស។'], aware:['Strong words land harder than they were meant. Check how it was heard.','ពាក្យខ្លាំងធ្វើឲ្យឈឺចិត្តជាងអ្វីដែលមានបំណង។ សូមសួរថាគេយល់វាយ៉ាងណា។'] },
  bm:{ good:['One of you acts, the other thinks it through. You can be both brave and wise.','ម្នាក់ធ្វើសកម្មភាព ម្នាក់ទៀតគិតឲ្យបានល្អ។ អ្នកអាចទាំងក្លាហាន ទាំងមានប្រាជ្ញា។'], aware:['One is ready now, the other needs more time. Agree on a time to decide.','ម្នាក់ត្រៀមរួចហើយ ម្នាក់ទៀតត្រូវការពេលបន្ថែម។ សូមព្រមព្រៀងលើពេលសម្រេចចិត្ត។'] },
  hm:{ good:['One of you brings heart, the other brings clear thinking.','ម្នាក់នាំមកនូវចិត្ត ម្នាក់ទៀតនាំមកនូវការគិតច្បាស់លាស់។'], aware:['One wants to talk about how it feels, the other about what it means. Make time for both.','ម្នាក់ចង់និយាយពីអារម្មណ៍ ម្នាក់ទៀតចង់និយាយពីអត្ថន័យ។ សូមទុកពេលសម្រាប់ទាំងពីរ។'] }
};
var CMP_TESTS=['pers','str','apest','we','ennea'];
S.cmp=null;
function cmpSay_(a, v){ var s=a ? (LANG==='km' && a[1] ? a[1] : a[0]) : ''; if(v) Object.keys(v).forEach(function(k){ s=s.split('{'+k+'}').join(v[k]); }); return s; }
function cmp_(k, v){ return cmpSay_(CMP_TX[k], v); }
function cmpOn_(){ return !!(S.auth && S.auth.user && S.me && !S.student && !S.teamApp && !S.board); }
function cmpBtnHtml_(test){ return cmpOn_() ? '<button class="btn" id="cmpOpen" data-cmptest="'+test+'" style="margin:10px 0">'+esc(cmp_('btn'))+'</button>' : ''; }
/* one shape for both sides: mine from my own copy, theirs from what the roster shares */
function cmpMine_(test){ var x;
  if(test==='pers') return myPType() ? myPType().type : null;
  if(test==='str'){ x=myGS(); return x && x.top && x.top.length ? x.top.slice(0,5) : null; }
  if(test==='apest'){ x=myApest_(); return x ? x.top.slice(0,2) : null; }
  if(test==='we'){ x=myWE_(); return x && x.top.length===6 ? { top:x.top.slice(0,2), low:x.top.slice(4) } : null; }
  x=myEnnea_(); return x && x.type ? { type:x.type, wing:x.wing||0 } : null;
}
function cmpTheirs_(test, r){
  if(!r) return null;
  if(test==='pers') return r.avatar && GP_PTYPES[r.avatar.type] ? r.avatar.type : null;
  if(test==='str') return r.gstrengths && r.gstrengths.length ? r.gstrengths.slice(0,5).filter(gpGSById) : null;
  if(test==='apest') return r.apest && r.apest.length ? r.apest.slice(0,2) : null;
  if(test==='we') return r.wenergy && r.wenergy.top && r.wenergy.low ? r.wenergy : null;
  return r.ennea && ENNEA_TYPES[r.ennea.type] ? r.ennea : null;
}
function cmpLine_(test, x){   // the result in a few words
  if(!x) return '';
  if(test==='pers') return x+' · '+pTheName(x);
  if(test==='str') return x.map(function(id){ return t(gpGSById(id).name); }).join(' · ');
  if(test==='apest') return x.map(apestName_).join(' · ');
  if(test==='we') return '🔋 '+x.top.map(weName_).join(' · ')+'\n🪫 '+x.low.map(weName_).join(' · ');
  return enneaLine_(x);
}
/* ---------- the comparing itself: {good, aware, tips}, lists of plain text ---------- */
function cmpResult_(test, a, b, n){
  var me=cmp_('you'), G=[], W=[], T=[], v={ n:n };
  if(test==='pers'){
    var same=[], diff=[];
    ['EI','SN','TF','JP'].forEach(function(ax, i){ var x=a.charAt(i), y=b.charAt(i);
      if(x===y){ var s=CMP_PSAME[x]; G.push(cmpSay_(s.good)); W.push(cmpSay_(s.aware)); same.push(cmpSay_(s.tip)); }
      else { var d=CMP_PDIFF[ax]; G.push(cmpSay_(d.good)); W.push(cmpSay_(d.aware)); diff.push(cmpSay_(d[y], v)); } });
    T=diff.concat((GP_PTYPES[b].workWith||[]).map(function(x){ return t(x); }));
    if(T.length<4) T=T.concat(same.slice(0, 4-T.length));
  } else if(test==='str'){
    var nm=function(id){ return t(gpGSById(id).name); }, by=function(L, g){ return L.filter(function(id){ return gpGSGroup(id).id===g; }); };
    var both=a.filter(function(id){ return b.indexOf(id)>-1; }), miss=[];
    if(both.length) G.push(cmp_('s_share',{ x:both.map(nm).join(', ') }));
    GP_GSGROUPS.forEach(function(g){ var x=by(a, g.id), y=by(b, g.id);
      if(!x.length && !y.length) miss.push(g.id);
      else if(!y.length) G.push(cmp_('s_brings',{ w:me, g:t(g.name), x:x.map(nm).join(', ') }));
      else if(!x.length) G.push(cmp_('s_brings',{ w:n, g:t(g.name), x:y.map(nm).join(', ') })); });
    if(!miss.length) G.push(cmp_('s_all'));
    if(!G.length) [[me,a],[n,b]].forEach(function(p){ G.push(cmp_('s_watch',{ w:p[0], x:nm(p[1][0]), l:t(gpGSById(p[1][0]).best[0]) })); });
    if(both.length) W.push(cmp_('s_same',{ x:both.map(nm).join(', ') }));
    miss.forEach(function(g){ W.push(cmpSay_(CMP_SMISS[g])); });
    var b1=b.filter(function(id){ return id!==a[0]; })[0]||b[0];   // the same first strength: their next one, not the same line twice
    [[me,a[0]],[n,b1]].forEach(function(p){ var s=gpGSById(p[1]); W.push(cmp_('s_watch',{ w:p[0], x:t(s.name), l:t(s.watch[0]) })); });
    b.slice(0,3).forEach(function(id){ T.push(cmp_('s_give',{ x:nm(id), l:t(gpGSById(id).give) })); });
  } else if(test==='apest'){
    var k=[a[0],b[0]].sort(function(x,y){ return APEST_ORDER.indexOf(x)-APEST_ORDER.indexOf(y); }).join(''), P=CMP_APAIR[k];
    G.push(cmpSay_(P.good)); W.push(cmpSay_(P.aware));
    [[me,a[0]],[n,b[0]]].forEach(function(p){ var x=APEST_GIFTS[p[1]], o={ w:p[0], x:lx_(x.name) };
      G.push(cmp_('a_gives', Object.assign({ l:lx_(x.gives) }, o))); W.push(cmp_('a_gives', Object.assign({ l:lx_(x.watch) }, o))); });
    var no=APEST_ORDER.filter(function(g){ return a.indexOf(g)===-1 && b.indexOf(g)===-1; });
    if(no.length) W.push(cmp_('a_miss',{ x:no.map(apestName_).join(', ') }));
    CMP_ATIP[b[0]].forEach(function(x){ T.push(cmpSay_(x, v)); });
    if(b[1] && CMP_ATIP[b[1]]) T.push(cmpSay_(CMP_ATIP[b[1]][0], v));
  } else if(test==='we'){
    var inn=function(x, y){ return x.filter(function(i){ return y.indexOf(i)>-1; }); }, list=function(x){ return x.map(weName_).join(', '); };
    var bt=inn(a.top,b.top), yf=inn(a.top,b.low), tf=inn(b.top,a.low), db=inn(a.low,b.low);
    var cov=WE_ORDER.filter(function(i){ return a.top.indexOf(i)>-1 || b.top.indexOf(i)>-1; }), un=WE_ORDER.filter(function(i){ return cov.indexOf(i)===-1 && db.indexOf(i)===-1; });
    if(yf.length) G.push(cmp_('w_youfor',{ x:list(yf), n:n }));
    if(tf.length) G.push(cmp_('w_theyfor',{ x:list(tf), n:n }));
    if(bt.length) G.push(cmp_('w_both',{ x:list(bt) }));
    G.push(cmp_('w_cover',{ k:cov.length, x:list(cov) }));
    if(db.length) W.push(cmp_('w_drainboth',{ x:list(db) }));
    if(un.length) W.push(cmp_('w_none',{ x:list(un) }));
    W.push(cmp_('w_theirdrain',{ x:list(b.low), n:n }));
    b.top.forEach(function(i){ T.push(cmpSay_(CMP_WTIP[i].up, v)); }); b.low.forEach(function(i){ T.push(cmpSay_(CMP_WTIP[i].down, v)); });
  } else {
    var A=CMP_E[a.type], B=CMP_E[b.type], c=[CMP_ECENTRE[a.type],CMP_ECENTRE[b.type]].sort().join(''), C=CMP_EPAIR[c];
    G.push(cmpSay_(C.good)); W.push(cmpSay_(C.aware));
    if(a.type===b.type) W.unshift(cmp_('e_same'));
    G.push(cmp_('e_line',{ w:me, l:cmpSay_(A.good) })); G.push(cmp_('e_line',{ w:n, l:cmpSay_(B.good) }));
    W.push(cmp_('e_line',{ w:me, l:cmpSay_(A.aware) })); W.push(cmp_('e_line',{ w:n, l:cmpSay_(B.aware) }));
    T=B.tips.map(function(x){ return cmpSay_(x, v); });
  }
  return { good:G, aware:W, tips:T };
}
/* ---------- the page ---------- */
function cmpPeople_(test){
  return (S.roster||[]).filter(function(p){ return p.id!==S.me.id; }).map(function(p){ var x=cmpTheirs_(test, p);
      return { id:p.id, name:p.name, sub:x ? (test==='str' ? cmpLine_(test, x.slice(0,2)) : test==='we' ? x.top.map(weName_).join(' · ') : cmpLine_(test, x)) : cmp_('notshared'), first:!!x && p.campus===S.me.campus, group:'', has:!!x }; })
    .sort(function(a,b){ return (b.has?1:0)-(a.has?1:0) || String(a.name).localeCompare(String(b.name)); });
}
function cmpHtml_(){
  var C=S.cmp||(S.cmp={ test:'pers', id:'' }), mine=cmpMine_(C.test), r=C.id ? (S.roster||[]).filter(function(p){ return p.id===C.id; })[0] : null, n=r ? firstName_(r.name) : '';
  var h='<button class="linkbtn" style="text-align:left;text-decoration:none;padding-left:0" id="cmpBack">← '+esc(cmp_('back'))+'</button>'+
    '<h2 style="margin:6px 0 2px">🤝 '+esc(cmp_('title'))+'</h2><p class="sub" style="margin:0 0 10px">'+esc(cmp_('sub'))+'</p>'+
    '<div class="cmpTabs" role="group">'+CMP_TESTS.map(function(k){ var on=k===C.test; return '<button data-cmpt="'+k+'" aria-pressed="'+on+'" class="'+(on?'on':'')+'">'+esc(cmp_('t_'+k))+'</button>'; }).join('')+'</div>';
  if(!mine) return '<div id="cmpPage">'+h+'<div class="card"><p style="margin:0 0 8px">'+esc(cmp_('mine'))+'</p><button class="btn" id="cmpTake">'+esc(cmp_('take'))+'</button></div></div>';
  h+='<div class="card"><label class="f">'+esc(cmp_('who'))+'</label>'+
    ppickHtml_({ key:'cmpWho', people:cmpPeople_(C.test), chosen:r?[r.id]:[], placeholder:t('Type their name…'),
      onPick:function(id){ C.id=id; render(); }, onRemove:function(){ C.id=''; render(); } })+'</div>';
  if(!r) return '<div id="cmpPage">'+h+'</div>';
  var theirs=cmpTheirs_(C.test, r);
  if(!theirs){
    var can=CMP_TESTS.filter(function(k){ return cmpTheirs_(k, r) && cmpMine_(k); });
    return '<div id="cmpPage">'+h+'<div class="card" id="cmpNone"><p style="margin:0 0 6px"><b>'+esc(cmp_('nos',{ n:n }))+'</b></p>'+
      (can.length ? '<p class="sub" style="margin:0 0 6px">'+esc(cmp_('nosTry'))+'</p><div class="cmpTabs">'+can.map(function(k){ return '<button data-cmpt="'+k+'">'+esc(cmp_('t_'+k))+'</button>'; }).join('')+'</div>'
        : '<p class="sub" style="margin:0">'+esc(cmp_('nosAsk'))+'</p>')+'</div></div>';
  }
  var R=cmpResult_(C.test, mine, theirs, n);
  h+='<div class="card cmpTwo" id="cmpTwo"><div><b>'+esc(cmp_('you'))+'</b><span>'+esc(cmpLine_(C.test, mine))+'</span></div><div><b>'+esc(r.name)+'</b><span>'+esc(cmpLine_(C.test, theirs))+'</span></div></div>';
  [['good','💚','✓','var(--pGood)'],['aware','⚠️','!','var(--pBad)'],['tips','💡','→','var(--accent)']].forEach(function(s){
    h+='<h3>'+s[1]+' '+esc(cmp_(s[0],{ n:n }))+'</h3><div class="card" id="cmp'+s[0].charAt(0).toUpperCase()+s[0].slice(1)+'"><ul class="pList">'+
      R[s[0]].map(function(x){ return '<li><span class="pMark" style="background:'+s[3]+'">'+s[2]+'</span>'+esc(x)+'</li>'; }).join('')+'</ul></div>'; });
  h+='<p class="sub" id="cmpEnd">'+esc(cmp_('end',{ n:n }))+'</p><p class="pmeta">🔒 '+esc(cmp_('priv',{ n:n }))+'</p>';
  return '<div id="cmpPage">'+h+'</div>';
}
/* back to my own results for the test on screen */
function cmpResultsOpen_(test){
  if(test==='pers'){ S.ptypeOther=null; S.view='ptype'; }
  else if(test==='str'){ S.gsOther=null; S.view='gstr'; }
  else { S.view='tests'; S.tests.sub={ apest:'apestres', we:'weres', ennea:'ennres' }[test]; }
  render(); window.scrollTo(0,0);
}
function bindCompare_(){
  var o=document.getElementById('cmpOpen');
  if(o) o.onclick=function(){ S.cmp={ test:o.getAttribute('data-cmptest'), id:(S.cmp && S.cmp.id)||'' }; testsOpen_('cmp'); };
  if(!document.getElementById('cmpPage')) return;
  document.getElementById('cmpBack').onclick=function(){ if(cmpMine_(S.cmp.test)) cmpResultsOpen_(S.cmp.test); else testsOpen_('home'); };
  document.querySelectorAll('[data-cmpt]').forEach(function(b){ b.onclick=function(){ S.cmp.test=b.getAttribute('data-cmpt'); var y=window.scrollY; render(); window.scrollTo(0, Math.min(y, 200)); }; });
  var k=document.getElementById('cmpTake'); if(k) k.onclick=function(){ testsOpen_('home'); };
}
