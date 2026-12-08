# v68 patch (7 + 8 Dec ideas). Usage: python3 feat3.py <in.html (with v67)> <out>. Adds only; anchors asserted.
import sys, os
H = os.path.dirname(os.path.abspath(__file__))
rd = lambda n: open(os.path.join(H, n), encoding='utf8').read()
def page(src, out):
    s = open(src, encoding='utf8').read()
    assert 'fx-roi' in s, 'needs v67 base'
    assert 'fx-ywd' not in s and 'fx-nhrow' not in s, 'already patched'
    a = "budget:()=>{try{return anTotals(anRows()).all}catch(e){return null}}}"
    assert s.count(a) == 1, ('anchor', s.count(a))
    s = s.replace(a, a[:-1] + ",clients:()=>S.clients||{}"
        ",bankFor:(kp,n)=>{const ctx=bankCtx(),E=bankExisting();return BANK.filter(b=>b.kp.includes(kp)&&bankOk(b,ctx)&&!E.mine.has(b.id)&&!gapDup({name:b.n},E.ex)).map(b=>({b,s:bankScore(b,ctx).s})).sort((x,y)=>y.s-x.s||x.b.id.localeCompare(y.b.id)).slice(0,n||2).map(x=>({id:x.b.id,n:x.b.n,idea:x.b.idea,ax:x.b.ax}))}"
        ",bankAdd:async(id,date)=>{const b=BANK.find(q=>q.id===id);if(!b||!db)return false;const d=bankEvDoc(b,{m:+date.slice(5,7)},0);d.date=date;d.occasion='مقترحة من تنبيه النبض';await db.collection('events').add(d);return true}}")
    s = s.rstrip() + '\n<style>\n' + rd('feat3.css') + '</style>\n<script>\n' + rd('feat3.js') + '</script>\n'
    open(out, 'w', encoding='utf8').write(s); print('page3 ok', len(s))
if __name__ == '__main__': page(sys.argv[1], sys.argv[2])
