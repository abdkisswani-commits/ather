# v67 patch (6 Dec ideas): ROI in riyals, department coordinator links + ranking, pulse by department.
# Usage: python3 feat2.py <culture-impact.html (v66, already has v65)> <out>. Adds only; anchors asserted.
import sys, os
H = os.path.dirname(os.path.abspath(__file__))
rd = lambda n: open(os.path.join(H, n), encoding='utf8').read()
def page(src, out):
    s = open(src, encoding='utf8').read()
    assert 'fx-qrbox' in s, 'needs v65 base'
    assert 'fx-roi' not in s, 'already patched'
    a = "if(location.hash==='#collect') route(); else location.hash='#collect';}}"
    assert s.count(a) == 1, ('anchor', s.count(a))
    s = s.replace(a, a[:-1] + ",gov:()=>S.gov||{},prof:()=>prof(),budget:()=>{try{return anTotals(anRows()).all}catch(e){return null}}}")
    s = s.rstrip() + '\n<style>\n' + rd('feat2.css') + '</style>\n<script>\n' + rd('feat2.js') + '</script>\n'
    open(out, 'w', encoding='utf8').write(s); print('page2 ok', len(s))
if __name__ == '__main__': page(sys.argv[1], sys.argv[2])
