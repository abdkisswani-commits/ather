# v73 patch (31 Dec: Saudi local events and seasons for 2027). Usage: python3 feat8.py <in.html (with v72)> <out>. Page only. Adds only; two corrections to existing items:
# the Riyadh Marathon team run moves to the announced race date, and the Asian Cup bank idea gets the new tournament months.
import sys, os
H = os.path.dirname(os.path.abspath(__file__))
rd = lambda n: open(os.path.join(H, n), encoding='utf8').read()
s = open(sys.argv[1], encoding='utf8').read()
assert '__fxMargin' in s, 'needs v72 base'
assert 'رحلة معرض الرياض الدولي للكتاب' not in s, 'already patched'
a = "\n];\nconst CAL_MONTHS="
assert s.count(a) == 1, 'CAL anchor'
s = s.replace(a, '\n' + rd('cal2027b.js').rstrip() + a)
def rep(old, new):
    global s
    assert s.count(old) == 1, old[:60]
    s = s.replace(old, new)
rep("{d:'2027-01-30',n:'«تحدي الشركات» للجري'", "{d:'2027-02-06',n:'«تحدي الشركات» للجري'")
rep("ماراثون الرياض الذي ينظمه الاتحاد السعودي للرياضة للجميع، ويُثبَّت التاريخ عند إعلان موعد السباق.'",
    "ماراثون الرياض الذي ينظمه الاتحاد السعودي للرياضة للجميع. النسخة السادسة يوم السبت 6 فبراير 2027 (وكالة الأنباء السعودية).'")
rep("['b080','مشاهدة جماعية لكأس آسيا 2027',0,'z','فعالية داخلية','1,2','all','s',2,'ح','S2 S4','تستضيف المملكة كأس آسيا 2027: شاشة",
    "['b080','مشاهدة جماعية لكأس آسيا 2027',0,'z','فعالية داخلية','12,1','all','s',2,'ح','S2 S4','تستضيف المملكة كأس آسيا 2027 من 23 ديسمبر 2027 إلى 21 يناير 2028 بعد تأجيلها: شاشة")
open(sys.argv[2], 'w', encoding='utf8').write(s); print('page8 ok', len(s))
