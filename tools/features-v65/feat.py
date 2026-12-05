# v65 patch: client health indicator, QR instant event rating, weekly employee pulse.
# Usage: python3 feat.py <culture-impact.html in> <out>   and   python3 feat.py --worker <_worker.js>
# Adds only; every anchor is asserted so a changed source fails loudly instead of silently.
import sys, os, re
H = os.path.dirname(os.path.abspath(__file__))
rd = lambda n: open(os.path.join(H, n), encoding='utf8').read()

def page(src, out):
    s = open(src, encoding='utf8').read()
    assert 'fx-qrbox' not in s, 'already patched'
    def rep(a, b):
        nonlocal s
        assert s.count(a) == 1, ('anchor', a[:80], s.count(a)); s = s.replace(a, b)
    # event rows carry their id so the QR shortcut knows which event it belongs to
    rep("  E.forEach(({ev,m,L,st})=>{\n    const dec=L.eis!=null?decision(L.eis):null;\n    tb.append(h('tr',null,",
        "  E.forEach(({ev,m,L,st})=>{\n    const dec=L.eis!=null?decision(L.eis):null;\n    tb.append(h('tr',{'data-ev':ev.id},")
    # open the collect tool for an event from outside the main script
    rep("presShow:i=>presShow(i)};",
        "presShow:i=>presShow(i),openCollect:(id,tool,phase)=>{collectState.event=id; collectState.tool=tool||'att'; if(phase) collectState.phase=phase; if(location.hash==='#collect') route(); else location.hash='#collect';}};")
    qr = open(os.path.join(H, 'qrcode.min.js'), encoding='utf8').read()
    s = s.rstrip() + '\n<style>\n' + rd('feat.css') + '</style>\n<script>\n' + qr + '\n</script>\n<script>\n' + rd('feat.js') + '</script>\n'
    open(out, 'w', encoding='utf8').write(s)
    print('page ok', len(s))

def worker(path):
    w = open(path, encoding='utf8').read()
    assert '__cbPub' not in w, 'already patched'
    a = 'if(!r.startsWith("/api/"))return i.ASSETS.fetch(t);'
    assert w.count(a) == 1, 'worker anchor'
    w = w.replace(a, '{let _pb;try{_pb=await __cbPub(t,i,e,r)}catch(x){_pb=new Response("\u062e\u0637\u0623 \u0645\u0624\u0642\u062a\u060c \u062d\u0627\u0648\u0644 \u0645\u0631\u0629 \u0623\u062e\u0631\u0649",{status:500,headers:{"content-type":"text/plain; charset=utf-8"}})}if(_pb)return _pb}' + a)
    b = 'var _H={async fetch(t,i){'
    assert w.count(b) == 1, 'worker export anchor'
    w = w.replace(b, rd('pub.js').strip() + '\n' + b)
    open(path, 'w', encoding='utf8').write(w)
    print('worker ok', len(w))

if __name__ == '__main__':
    if sys.argv[1] == '--worker': worker(sys.argv[2])
    else: page(sys.argv[1], sys.argv[2])
