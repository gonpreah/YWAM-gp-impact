#!/usr/bin/env python3
"""Builds public/bible/bsb/<BOOK>.json, the whole Berean Standard Bible for the app's reader (teams/37-bible.js).

Text: https://bereanbible.com/bsb_usfm.zip (the official download, berean.bible/downloads.htm). Its licence,
https://berean.bible/terms.htm: "The Berean Bible and Majority Bible texts are officially dedicated to the public domain
as of April 30, 2023. All uses are freely permitted."
Audio: Barry Hays' reading, streamed by the phone from https://openbible.com/audio/hays/ (never copied here).
https://bereanbible.com/audio/: "These audio versions of God's Word have been dedicated to the public domain (CC0 1.0)";
the terms page says the same of every file on OpenBible.com, "audio files" included.

  curl -o bsb_usfm.zip https://bereanbible.com/bsb_usfm.zip
  curl -o hays.html https://openbible.com/audio/hays/
  python3 scripts/build-bsb.py bsb_usfm.zip hays.html

A book: {"b": "JON", "a": "BSB_32_Jon_", "c": ["[1] Now the word…\\n\\n[3] Jonah, however…", …]} — `a` the start of its
recordings' names, `c` a text for each chapter: "[n] " before a verse, a blank line between paragraphs, a single line break
in poetry. The words are as published; footnotes, cross-references and the editors' headings are left out."""
import json, os, re, sys, zipfile

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'public', 'bible', 'bsb')
DROP = {'id', 'h', 'toc1', 'toc2', 'toc3', 'mt1', 's1', 's2', 'r', 'ms', 'qa'}
LINE = {'q1', 'q2', 'qr', 'li1', 'li2', 'lf', 'pc'}

def chapter(t):
    out = []; book_head = False
    for raw in t.split('\n'):
        for bit in re.split(r'(?=\\(?:%s)(?:\s|$))' % '|'.join(sorted(DROP | LINE | {'p', 'b', 'd'}, key=len, reverse=True)), raw):
            m = re.match(r'\\([a-z]+\d*)(?:\s|$)', bit)
            tag = m.group(1) if m else ''
            if tag in DROP: book_head = tag == 'ms'; continue
            if tag == 'd' and book_head: book_head = False; continue   # "BOOK I / Psalms 1–41"
            known = tag in LINE or tag in ('p', 'b', 'd')
            words = bit[m.end():] if known else bit
            words = re.sub(r'\\v (\d+)\s*', r'[\1] ', words)
            words = re.sub(r'\\(?:add|wj)(?:\*| )', '', words)
            assert '\\' not in words, words
            words = re.sub(r'\s+', ' ', words).strip()
            if tag in ('p', 'b', 'd'): out.append('\n\n')
            elif tag in LINE: out.append('\n')
            else: out.append(' ')
            out.append(words)
            if tag == 'd': out.append('\n\n')
    s = ''.join(out)
    s = re.sub(r' *\n *', '\n', re.sub(r' {2,}', ' ', s))
    # slips of the export, put as the publisher's own plain text (bereanbible.com/bsb.txt) has them
    s = s.replace(' . . .', '').replace('’’’', '\0').replace('’’', '').replace('\0', '’')
    s = re.sub(r'(?<=\w) (?=[.,;?])', '', re.sub(r'(?<=[,?]) (?=”)|(?<=[“‘]) ', '', s)).replace('evenif', 'even if')
    s = re.sub(r'(?<=[a-z])([.,:])(?=[A-Za-z])', r'\1 ', s)
    return re.sub(r'\n{3,}', '\n\n', s).strip()

def main(zip_path, index_path):
    z = zipfile.ZipFile(zip_path)
    names = sorted(set(re.findall(r'(BSB_\d\d_[A-Za-z0-9]+_)(\d{3})_H\.mp3', open(index_path, encoding='latin-1').read())))
    audio = {}
    for a, c in names: audio.setdefault(a, set()).add(int(c))
    order = [l.strip() for l in '''GEN EXO LEV NUM DEU JOS JDG RUT 1SA 2SA 1KI 2KI 1CH 2CH EZR NEH EST JOB PSA PRO ECC SNG ISA JER LAM EZK DAN HOS JOL
        AMO OBA JON MIC NAM HAB ZEP HAG ZEC MAL MAT MRK LUK JHN ACT ROM 1CO 2CO GAL EPH PHP COL 1TH 2TH 1TI 2TI TIT PHM HEB JAS 1PE 2PE 1JN 2JN 3JN JUD REV'''.split()]
    os.makedirs(OUT, exist_ok=True)
    for i, b in enumerate(order):
        t = z.read(b + '.usfm').decode('utf8')
        t = re.sub(r'\\f \+.*?\\f\*', '', t, flags=re.S)
        chs = [chapter(x) for x in re.split(r'\\c \d+\s*\n?', t)[1:]]
        a = [k for k in audio if k.startswith('BSB_%02d_' % (i + 1))]
        assert len(a) == 1 and audio[a[0]] == set(range(1, len(chs) + 1)), (b, a)
        with open(os.path.join(OUT, b + '.json'), 'w', encoding='utf8') as f:
            json.dump({'b': b, 'a': a[0], 'c': chs}, f, ensure_ascii=False, separators=(',', ':'))
            f.write('\n')

if __name__ == '__main__':
    main(*sys.argv[1:3])
