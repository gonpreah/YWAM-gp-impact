# Builds public/bible-plans.js: the year plan (every chapter, in the order things happened, split over 365 days) and the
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
def all_(b): return (b, 1, CH[b])
ORDER = [('GEN',1,11), all_('JOB'), ('GEN',12,50), all_('EXO'), all_('LEV'), all_('NUM'), all_('DEU'), ('PSA',90,90),
 all_('JOS'), all_('JDG'), all_('RUT'), all_('1SA'), ('PSA',1,41), all_('2SA'), ('PSA',42,72), all_('1CH'), ('PSA',73,89),
 ('1KI',1,11), ('2CH',1,9), all_('PRO'), all_('SNG'), all_('ECC'), ('1KI',12,22), ('2KI',1,14), all_('JON'), all_('AMO'), all_('HOS'),
 ('2KI',15,17), all_('ISA'), all_('MIC'), ('2KI',18,25), ('2CH',10,36), all_('NAM'), all_('ZEP'), all_('HAB'), all_('JOL'),
 all_('JER'), all_('LAM'), all_('OBA'), ('PSA',91,150), all_('EZK'), all_('DAN'), ('EZR',1,6), all_('HAG'), all_('ZEC'), all_('EST'),
 ('EZR',7,10), all_('NEH'), all_('MAL'),
 all_('MAT'), all_('MRK'), all_('LUK'), all_('JHN'), ('ACT',1,14), all_('JAS'), all_('GAL'), ('ACT',15,18), all_('1TH'), all_('2TH'),
 ('ACT',19,19), all_('1CO'), all_('2CO'), all_('ROM'), ('ACT',20,28), all_('EPH'), all_('PHP'), all_('COL'), all_('PHM'), all_('1TI'),
 all_('TIT'), all_('1PE'), all_('2PE'), all_('2TI'), all_('HEB'), all_('JUD'), all_('1JN'), all_('2JN'), all_('3JN'), all_('REV')]
seq = []
for b, a, z in ORDER:
  for c in range(a, z+1): seq.append((b, c))
assert len(seq) == 1189 and len(set(seq)) == 1189, len(seq)
N = 365
days = []
for i in range(N):
  lo = round(i * len(seq) / N); hi = round((i+1) * len(seq) / N)
  chunk = seq[lo:hi]; parts = []
  for b, c in chunk:
    if parts and parts[-1][0] == b and parts[-1][2] == c - 1: parts[-1][2] = c
    else: parts.append([b, c, c])
  days.append(parts)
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
     'about':'Every chapter of the Bible in 365 days, laid out in the order the events happened: Job beside Genesis, the psalms beside David’s life, the prophets beside the kings they spoke to, Paul’s letters beside his journeys in Acts. About 3 chapters a day.',
     'aboutKm':'គ្រប់ជំពូកនៃព្រះគម្ពីរក្នុងរយៈពេល ៣៦៥ ថ្ងៃ តាមលំដាប់ដែលហេតុការណ៍បានកើតឡើង ប្រហែល ៣ ជំពូកក្នុងមួយថ្ងៃ។',
     'colors':['#2B1FA8','#1F44FF','#2EE6D6'], 'read': chron},
  ] + THEMES
}
open(ARGS[1],'w',encoding='utf-8').write('/* The Bible section\'s reading plans (Dec 2026, Andrew) — built by scripts/build-bible-plans.py, never edited by hand.\n   The year plan\'s order is our own arrangement of the chapters in the order things happened; the themed plans and their\n   thoughts were written for YWAM GP (the Khmer is a draft, not yet reviewed). A part is "BOOK c", "BOOK c-c2" or\n   "BOOK c:v-v2" with USFM book codes. */\nvar GP_BIBLE = ' + json.dumps(out, ensure_ascii=False, separators=(',',':')) + ';\n')
print('ok', len(chron), 'days')
