# v72 patch (28 Dec idea: هامش ربح كل عقد). Usage: python3 feat7.py <in.html (with v71)> <out>. Page only; no worker change. Adds only.
import sys, os
H = os.path.dirname(os.path.abspath(__file__))
rd = lambda n: open(os.path.join(H, n), encoding='utf8').read()
s = open(sys.argv[1], encoding='utf8').read()
assert '__fxSeenSig' in s, 'needs v71 base'
assert '__fxMargin' not in s, 'already patched'
s = s.rstrip() + '\n<style>\n' + rd('feat7.css') + '</style>\n<script>\n' + rd('feat7.js') + '</script>\n'
open(sys.argv[2], 'w', encoding='utf8').write(s); print('page7 ok', len(s))
