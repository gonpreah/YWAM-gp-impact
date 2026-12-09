# Builds public/bible-plans.js: the year plan (scripts/bible/year.txt: every chapter, in the order things happened, a line a day) and the
# themed plans from scripts/bible/themes.json. Run: python3 scripts/build-bible-plans.py
import json, sys, os
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ARGS = sys.argv[1:] or [os.path.join(ROOT, 'scripts/bible/themes.json'), os.path.join(ROOT, 'public/bible-plans.js')]
BOOKS = [
 ('GEN','Genesis','លោកុប្បត្តិ',50),('EXO','Exodus','និក្ខមនំ',40),('LEV','Leviticus','លេវីវិន័យ',27),('NUM','Numbers','ជនគណនា',36),
 ('DEU','Deuteronomy','ចោទិយកថា',34),('JOS','Joshua','យ៉ូស្វេ',24),('JDG','Judges','ពួកចៅហ្វាយ',21),('RUT','Ruth','នាងរស់',4),
 ('1SA','1 Samuel','សាំយូអែលទី១',31),('2SA','2 Samuel','សាំយូអែលទី២',24),('1KI','1 Kings','ពង្សាវតារក្សត្រទី១',22),('2KI','2 Kings','ពង្សាវតារក្សត្រទី២',25),
 ('1CH','1 Chronicles','របាក្សត្រទី១',29),('2CH','2 Chronicles','របាក្សត្រទី២',36),('EZR','Ezra','អែសរ៉ា',10),('NEH','Nehemiah','នេហេមា',13),
 ('EST','Esther','នាងអេសធើរ',10),('JOB','Job','យ៉ូប',42),('PSA','Psalms','ទំនុកតម្កើង',150),('PRO','Proverbs','សុភាសិត',31),
 ('ECC','Ecclesiastes','សាស្ដា',12),('SNG','Song of Songs','បទចម្រៀង',8),('ISA','Isaiah','អេសាយ',66),('JER','Jeremiah','យេរេមា',52),
 ('LAM','Lamentations','បរិទេវ',5),('EZK','Ezekiel','អេសេគាល',48),('DAN','Daniel','ដានីយ៉ែល',12),('HOS','Hosea','ហូសេ',14),
 ('JOL','Joel','យ៉ូអែល',3),('AMO','Amos','អាម៉ុស',9),('OBA','Obadiah','អូបាឌា',1),('JON','Jonah','យ៉ូណាស',4),('MIC','Micah','មីកា',7),
 ('NAM','Nahum','ណាហ៊ុម',3),('HAB','Habakkuk','ហាបាគុក',3),('ZEP','Zephaniah','សេផានា',3),('HAG','Haggai','ហាកាយ',2),
 ('ZEC','Zechariah','សាការី',14),('MAL','Malachi','ម៉ាឡាគី',4),
 ('MAT','Matthew','ម៉ាថាយ',28),('MRK','Mark','ម៉ាកុស',16),('LUK','Luke','លូកា',24),('JHN','John','យ៉ូហាន',21),('ACT','Acts','កិច្ចការ',28),
 ('ROM','Romans','រ៉ូម',16),('1CO','1 Corinthians','កូរិនថូសទី១',16),('2CO','2 Corinthians','កូរិនថូសទី២',13),('GAL','Galatians','កាឡាទី',6),
 ('EPH','Ephesians','អេភេសូរ',6),('PHP','Philippians','ភីលីព',4),('COL','Colossians','កូល៉ុស',4),('1TH','1 Thessalonians','ថែស្សាឡូនីចទី១',5),
 ('2TH','2 Thessalonians','ថែស្សាឡូនីចទី២',3),('1TI','1 Timothy','ធីម៉ូថេទី១',6),('2TI','2 Timothy','ធីម៉ូថេទី២',4),('TIT','Titus','ទីតុស',3),
 ('PHM','Philemon','ភីលេម៉ូន',1),('HEB','Hebrews','ហេព្រើរ',13),('JAS','James','យ៉ាកុប',5),('1PE','1 Peter','ពេត្រុសទី១',5),
 ('2PE','2 Peter','ពេត្រុសទី២',3),('1JN','1 John','យ៉ូហានទី១',5),('2JN','2 John','យ៉ូហានទី២',1),('3JN','3 John','យ៉ូហានទី៣',1),
 ('JUD','Jude','យូដាស',1),('REV','Revelation','វិវរណៈ',22)]
CH = {b[0]: b[3] for b in BOOKS}
# The year plan is scripts/bible/year.txt: one line a day, the order The Bible Recap reads in (our staff read along with it).
ABBR = {'Gen':'GEN','Exo':'EXO','Lev':'LEV','Num':'NUM','Deut':'DEU','Josh':'JOS','Jdg':'JDG','Ruth':'RUT','1 Sam':'1SA','2 Sam':'2SA',
 '1 Kgs':'1KI','2 Kgs':'2KI','1 Ch':'1CH','2 Ch':'2CH','Ezra':'EZR','Neh':'NEH','Esther':'EST','Job':'JOB','Ps':'PSA','Prov':'PRO','Ecc':'ECC',
 'Song':'SNG','Isa':'ISA','Jer':'JER','Lam':'LAM','Ezek':'EZK','Dan':'DAN','Hosea':'HOS','Joel':'JOL','Amos':'AMO','Oba':'OBA','Jonah':'JON',
 'Micah':'MIC','Nahum':'NAM','Hab':'HAB','Zeph':'ZEP','Hag':'HAG','Zec':'ZEC','Mal':'MAL','Matt':'MAT','Mark':'MRK','Luke':'LUK','John':'JHN',
 'Acts':'ACT','Rom':'ROM','1 Cor':'1CO','2 Cor':'2CO','Gal':'GAL','Eph':'EPH','Php':'PHP','Col':'COL','1 Th':'1TH','2 Th':'2TH','1 Tim':'1TI',
 '2 Tim':'2TI','Tit':'TIT','Phm':'PHM','Heb':'HEB','Jas':'JAS','1 Pet':'1PE','2 Pet':'2PE','1 John':'1JN','2 John':'2JN','3 John':'3JN',
 'Jude':'JUD','Rev':'REV'}
YEAR = os.path.join(os.path.dirname(ARGS[0]), 'year.txt')
days = []; seen = {}
for n, line in enumerate([l.strip() for l in open(YEAR, encoding='utf-8') if l.strip() and not l.startswith('#')]):
  parts = []
  for grp in line.split(';'):
    grp = grp.strip(); name, _, chs = grp.rpartition(' ') if ',' not in grp else (grp[:grp.index(' ', 2 if grp[0].isdigit() else 0)], '', grp[grp.index(' ', 2 if grp[0].isdigit() else 0)+1:])
    assert name in ABBR, (n+1, grp)
    b = ABBR[name]
    for r in chs.split(','):
      r = r.strip(); lo, _, hi = r.partition('-'); lo = int(lo); hi = int(hi or lo)
      assert 1 <= lo <= hi <= CH[b], (n+1, grp)
      for c in range(lo, hi+1):
        assert (b, c) not in seen, ('twice', b, c, seen.get((b, c)), n+1)
        seen[(b, c)] = n+1
      parts.append([b, lo, hi])
  days.append(parts)
assert len(days) == 365, len(days)
missing = [(b[0], c) for b in BOOKS for c in range(1, b[3]+1) if (b[0], c) not in seen]
assert not missing and len(seen) == 1189, missing[:10]
assert max(len(d) for d in days) <= 6   # BIBLE_PARTS_MAX in api.js
# a part is "BOOK c" or "BOOK c-c2"; a themed part may carry verses "BOOK c:v-v2"
def pstr(p): return p[0] + ' ' + (str(p[1]) if p[1] == p[2] else str(p[1]) + '-' + str(p[2]))
chron = [[pstr(p) for p in d] for d in days]
THEMES = json.load(open(ARGS[0], encoding='utf-8'))
for T in THEMES:
  T['days'] = len(T['read'])
  assert len(T['notes']) == T['days'], T['id']
out = {
  'books': [[b[0], b[1], b[2], b[3]] for b in BOOKS],
  'plans': [
    {'id':'chron','kind':'year','days':len(chron),'name':'The Bible in a year — in the order it happened','km':'ព្រះគម្ពីរក្នុងមួយឆ្នាំ — តាមលំដាប់ដែលបានកើតឡើង',
     'about':'Every chapter of the Bible in 365 days, in the order the events happened: Job beside Genesis, the psalms beside David’s life, the prophets beside the kings they spoke to, Paul’s letters beside his journeys in Acts. It is the same day-by-day order as The Bible Recap, so you can listen along. Day 1 is 1 January.',
     'aboutKm':'គ្រប់ជំពូកនៃព្រះគម្ពីរក្នុងរយៈពេល ៣៦៥ ថ្ងៃ តាមលំដាប់ដែលហេតុការណ៍បានកើតឡើង។ វាជាលំដាប់ប្រចាំថ្ងៃដូចគ្នានឹង The Bible Recap ដូច្នេះអ្នកអាចស្ដាប់តាមបាន។ ថ្ងៃទី ១ គឺថ្ងៃទី ១ ខែមករា។',
     'colors':['#2B1FA8','#1F44FF','#2EE6D6'], 'read': chron},
  ] + THEMES
}
open(ARGS[1],'w',encoding='utf-8').write('/* The Bible section\'s reading plans (Dec 2026, Andrew) — built by scripts/build-bible-plans.py, never edited by hand.\n   The year plan is scripts/bible/year.txt, the 365-day chronological order The Bible Recap reads in; the themed plans and their\n   thoughts were written for YWAM GP (the Khmer is a draft, not yet reviewed). A part is "BOOK c", "BOOK c-c2" or\n   "BOOK c:v-v2" with USFM book codes. */\nvar GP_BIBLE = ' + json.dumps(out, ensure_ascii=False, separators=(',',':')) + ';\n')
print('ok', len(chron), 'days')
