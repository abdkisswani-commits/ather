# v69 patch (9 + 10 Dec ideas). Usage: python3 feat4.py <in.html (with v68)> <out>. Adds only; anchors asserted.
import sys, os
H = os.path.dirname(os.path.abspath(__file__))
rd = lambda n: open(os.path.join(H, n), encoding='utf8').read()
def page(src, out):
    s = open(src, encoding='utf8').read()
    assert 'fx-nhrow' in s, 'needs v68 base'
    assert 'fx-lkt' not in s and '__fxClicksFor' not in s, 'already patched'
    a = "await db.collection('events').add(d);return true}}"
    assert s.count(a) == 1, ('ux anchor', s.count(a))
    s = s.replace(a, a[:-1] + ",kpis:()=>{try{const N=kpiNow(),TG=S.targets||{};return ALLK().map(k=>({c:k.c,n:k.n,u:k.u,lower:!!k.lower,t:k.t,base:TG[k.c]&&TG[k.c].base!=null?+TG[k.c].base:null,now:N[k.c]!=null&&isFinite(N[k.c])?+N[k.c]:null}))}catch(e){return []}}"
        ",contract:()=>S.contract||{}}")
    b = "    if(yw.length) hl.push('نُفّذ '+yw.length+' من اقتراحات الموظفين');"
    assert s.count(b) == 1, ('report anchor', s.count(b))
    s = s.replace(b, b + "\n    const clk=window.__fxClicksFor?await window.__fxClicksFor(cid,[...evIds]):0; if(clk) hl.push((clk===1?'ضغطة واحدة':clk===2?'ضغطتان':clk<=10?clk+' ضغطات':clk+' ضغطة')+' على روابط رسائل الفعاليات');")
    s = s.rstrip() + '\n<style>\n' + rd('feat4.css') + '</style>\n<script>\n' + rd('feat4.js') + '</script>\n'
    open(out, 'w', encoding='utf8').write(s); print('page4 ok', len(s))
if __name__ == '__main__': page(sys.argv[1], sys.argv[2])
