# v76 patch (1 Jan 2027 idea approved «اعتمد»: طلب عروض الأسعار من الفعالية مباشرة).
# Usage: python3 feat11.py <in.html (with v75)> <out>  |  python3 feat11.py --worker <_worker.js>. Adds only; anchors asserted.
import sys, os
H = os.path.dirname(os.path.abspath(__file__))
rd = lambda n: open(os.path.join(H, n), encoding='utf8').read()
def rep(s, o, n):
    assert s.count(o) == 1, (s.count(o), o[:80]); return s.replace(o, n)
def page(src, out):
    s = open(src, encoding='utf8').read()
    assert 'ساعة الكسوف' in s and '__fxMargin' in s, 'needs v75 base'
    assert 'fx-rfq' not in s, 'already patched'
    # margin panel must skip the new panel when it looks for the last block of #annual, or the two keep swapping places
    s = rep(s, "filter(x=>!x.classList.contains('fx-mg')&&!x.hidden)", "filter(x=>!x.classList.contains('fx-mg')&&!x.classList.contains('fx-rfq')&&!x.hidden)")
    s = s.rstrip() + '\n<style>\n' + rd('feat11.css') + '</style>\n<script>\n' + rd('feat11.js') + '</script>\n'
    open(out, 'w', encoding='utf8').write(s); print('page11 ok', len(s))
def worker(path):
    w = open(path, encoding='utf8').read()
    assert '__cbPub5' in w and '__cbPub6' not in w
    w = rep(w, 'q|p|m|y|n|a|s|x|l|k)\\/([a-z0-9]{8,40})', 'q|p|m|y|n|a|s|x|l|k|r)\\/([a-z0-9]{8,40})')
    w = rep(w, 'k:"kq/"}', 'k:"kq/",r:"rq/"}')
    w = rep(w, 'if(!L||L.active===false) return page("الرابط غير متاح"', 'if(kind==="r") return await __cbPub6(t,i,L,tok,page,esc,J);\nif(!L||L.active===false) return page("الرابط غير متاح"')
    w = rep(w, 'var _H={async fetch(t,i){', rd('pub11.js') + '\nvar _H={async fetch(t,i){')
    open(path, 'w', encoding='utf8').write(w); print('worker11 ok', len(w))
if __name__ == '__main__':
    if sys.argv[1] == '--worker': worker(sys.argv[2])
    else: page(sys.argv[1], sys.argv[2])
