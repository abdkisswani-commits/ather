# v75 patch (1 Jan 2027): 4 calendar entries found while reviewing a third-party 2027 calendar the user shared
# (only dates and facts, each verified from an official source; ideas are our own). Usage: python3 feat10.py <in.html (with v74)> <out>. Adds only.
import sys, os
H = os.path.dirname(os.path.abspath(__file__))
s = open(sys.argv[1], encoding='utf8').read()
assert 'calY300' in s, 'needs v74 base'
assert 'ساعة الكسوف' not in s, 'already patched'
a = "\n];\nconst CAL_MONTHS="
assert s.count(a) == 1
s = s.replace(a, '\n' + open(os.path.join(H, 'cal2027c.js'), encoding='utf8').read().rstrip() + a)
open(sys.argv[2], 'w', encoding='utf8').write(s); print('page10 ok', len(s))
