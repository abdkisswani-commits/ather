# v71 patch (27 Dec ideas). Usage: python3 feat6.py <in.html (with v70)> <out>  |  python3 feat6.py --worker <_worker.js>. Adds only; anchors asserted.
import sys, os
H = os.path.dirname(os.path.abspath(__file__))
rd = lambda n: open(os.path.join(H, n), encoding='utf8').read()
def page(src, out):
    s = open(src, encoding='utf8').read()
    assert '__fxGloss' in s, 'needs v70 base'
    assert '__fxSeenSig' not in s, 'already patched'
    def rep(o, n):
        nonlocal s
        assert s.count(o) == 1, (s.count(o), o[:70]); s = s.replace(o, n)
    rep("function openReport(d,approved){", "function openReport(d,approved){window.__fxRepCtx={kind:'m',ym:d.ym,approved:!!approved};")
    rep("function openRenewal(d){", "function openRenewal(d){window.__fxRepCtx={kind:'r',from:d.start,to:d.t};")
    rep("    const lv=sig.some(x=>x.lv==='bad')?'bad':sig.length?'warn':'ok';",
        "    if(window.__fxSeenSig){ const ps=await window.__fxSeenSig(cid); if(ps) add(ps.lv,ps.why,ps.step); }\n    const lv=sig.some(x=>x.lv==='bad')?'bad':sig.length?'warn':'ok';")
    rep("مؤشر الصحة يُحسب من الاعتمادات المعلّقة، وبيانات الفعاليات، ورضا الحضور، ونبض الموظفين.",
        "مؤشر الصحة يُحسب من الاعتمادات المعلّقة، وبيانات الفعاليات، ورضا الحضور، ونبض الموظفين، واطلاع العميل على بوابته.")
    s = s.rstrip() + '\n<style>\n' + rd('feat6.css') + '</style>\n<script>\n' + rd('feat6.js') + '</script>\n'
    open(out, 'w', encoding='utf8').write(s); print('page6 ok', len(s))
def worker(path):
    w = open(path, encoding='utf8').read()
    assert '__cbAuthed' in w, 'needs pub.js v71 in worker'
    a = 'if(!o&&!a)return D({code:"unauthenticated"},401);'
    assert w.count(a) == 1, ('worker anchor', w.count(a))
    assert 'await __cbAuthed(t,i,o,a,e,r)' not in w, 'already patched'
    w = w.replace(a, a + '{const _x=await __cbAuthed(t,i,o,a,e,r);if(_x)return _x}')
    open(path, 'w', encoding='utf8').write(w); print('worker6 ok', len(w))
if __name__ == '__main__':
    if sys.argv[1] == '--worker': worker(sys.argv[2])
    else: page(sys.argv[1], sys.argv[2])
