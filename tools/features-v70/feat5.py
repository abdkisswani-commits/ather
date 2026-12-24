# v70 patch (23 + 24 Dec ideas). Usage: python3 feat5.py <in.html (with v69)> <out>. Adds only; anchors asserted.
import sys, os
H = os.path.dirname(os.path.abspath(__file__))
rd = lambda n: open(os.path.join(H, n), encoding='utf8').read()
def page(src, out):
    s = open(src, encoding='utf8').read()
    assert '__fxClicksFor' in s, 'needs v69 base'
    assert '__fxGloss' not in s, 'already patched'
    a = r"""ملاحظات المدقق: '+(miss||'لا شيء')+'\nأعد JSON"""
    assert s.count(a) == 1, ('clarity prompt anchor', s.count(a))
    s = s.replace(a, r"""ملاحظات المدقق: '+(miss||'لا شيء')+(window.__fxGloss?window.__fxGloss():'')+'\nأعد JSON""")
    s = s.rstrip() + '\n<style>\n' + rd('feat5.css') + '</style>\n<script>\n' + rd('feat5.js') + '</script>\n'
    open(out, 'w', encoding='utf8').write(s); print('page5 ok', len(s))
if __name__ == '__main__': page(sys.argv[1], sys.argv[2])
