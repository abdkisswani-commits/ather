import sys
# Adds the «فسحة» (formerly ويكندك) tab, view, presentation slide and search entry. Additive only.
# Usage: python3 patch_wk.py path/to/index.html  (images live in athar-app/weekend/)
p=sys.argv[1] if len(sys.argv)>1 else 'athar-app/index.html'; s=open(p,encoding='utf8').read()
def rep(old,new,cnt=1):
    global s
    n=s.count(old); assert n==cnt,(n,old[:80]); s=s.replace(old,new)
# 1 nav
rep('''<a href="#awards" data-tab="awards" data-g="exec"><span class="nl">جوائز بيئة العمل</span><small>جاهزية العميل لكل جائزة</small></a>''',
'''<a href="#awards" data-tab="awards" data-g="exec"><span class="nl">جوائز بيئة العمل</span><small>جاهزية العميل لكل جائزة</small></a>
    <a href="#weekend" data-tab="weekend" data-g="exec"><span class="nl">فسحة</span><small>ملف أسبوعي للعروض والمباريات والويكند</small></a>''')
# 2 view
AUD=[('للجميع','#E9E9EC'),('عائلي','#F2B544'),('لها','#F48FB8'),('للشباب','#4AA8FF')]
comps=[('الغلاف','صورة المدينة، تواريخ الويكند، الجو، وأرقام العدد'),('اختيار الأسبوع','أبرز ثلاث فعاليات بصور وقصص قصيرة'),('محفظة العروض','9 قسائم بخصم وطريقة استفادة وتاريخ انتهاء'),('خطط جاهزة (1)','ويكند العائلة وويكند المغامرة'),('خطط جاهزة (2)','ويكندها للموظفات وويكند الهدوء'),('أجندة المدينة','الخميس والجمعة والسبت يوماً بيوم'),('مباريات الويكند','دوري روشن والدوريات الأوروبية بتوقيت السعودية، ومباراة الأسبوع'),('قبل الخميس','قائمة تخطيط، تصويت للعدد الجاي، «قريباً في جهتكم»')]
cards=''.join(f'<figure class="wk-pg"><a href="/weekend/p{i+1}.jpg" target="_blank" rel="noopener"><img loading="lazy" src="/weekend/p{i+1}.jpg" alt="{t}"></a><figcaption><b>{i+1:02d} · {t}</b><span>{d}</span></figcaption></figure>' for i,(t,d) in enumerate(comps))
aud=''.join(f'<span class="wk-chip"><i style="background:{c}"></i>{a}</span>' for a,c in AUD)
view=f'''
  <section class="view" id="v-weekend" hidden>
    <div><h1>فسحة: الملف الأسبوعي للموظفين</h1><p class="lead">مجلة رقمية من 8 صفحات تصل لموظفي الجهة كل أربعاء: عروض مختارة، وخطط ويكند جاهزة بالتوقيت والتكلفة، وأجندة المدينة يوماً بيوم، ومباريات الويكند المحلية والعالمية. تصدر بهوية العميل وشعاره، والنموذج أدناه بهوية كلتشر بلد كمثال.</p></div>
    <div class="wk">
      <div class="wk-top">
        <div class="panel wk-k"><b>كل أربعاء 10 ص</b><span>واتساب · بريد · الشاشات الداخلية</span></div>
        <div class="panel wk-k"><b>8 صفحات</b><span>صور جاهزة 1080×1350 + ملف PDF</span></div>
        <div class="panel wk-k"><b>4 فئات</b><span>{aud}</span></div>
        <div class="panel wk-k"><b>هوية العميل</b><span>الألوان والخط والشعار تتبدل لكل جهة</span></div>
      </div>
      <div class="wk-grid">{cards}</div>
      <div class="panel wk-ops"><h2>التشغيل الأسبوعي</h2>
        <ol><li><b>الأحد</b>جمع الفعاليات والعروض وجدول المباريات من مصادرها الرسمية، والتحقق من التواريخ والأسعار</li><li><b>الاثنين</b>بناء العدد لكل مدينة وعميل بهوية الجهة، ومراجعة جودة داخلية</li><li><b>الثلاثاء</b>اعتماد منسق الجهة</li><li><b>الأربعاء 10 ص</b>الإرسال للموظفين، وجمع ردود التصويت لتوجيه العدد التالي</li></ol>
        <p class="pmeta">التنوع إلزامي في كل عدد: نشاط عائلي، ونشاط للموظفات، ونشاط للشباب، وخيار مجاني واحد على الأقل. العروض عامة منشورة من مصادرها وليست اتفاقيات، ولا تتكرر فعاليات تقويم أثر داخل الملف بل يُشار إليها في «قريباً في جهتكم».</p>
        <p><a class="btn primary" href="/weekend/fusha-issue-01.pdf" target="_blank" rel="noopener">افتح العدد الأول (PDF)</a></p>
      </div>
    </div>
  </section>
'''
rep('''  <section class="view" id="v-annual" hidden>''', view+'''  <section class="view" id="v-annual" hidden>''')
# css
css='''
#v-weekend .wk{display:flex;flex-direction:column;gap:20px}
#v-weekend .wk-top{display:grid;grid-template-columns:repeat(4,1fr);gap:14px}
#v-weekend .wk-k{display:flex;flex-direction:column;gap:6px}
#v-weekend .wk-k b{font-size:1.15rem}
#v-weekend .wk-k span{opacity:.75;font-size:.9rem;display:flex;flex-wrap:wrap;gap:6px}
#v-weekend .wk-chip{display:inline-flex;align-items:center;gap:6px;border:1px solid rgba(127,127,127,.35);border-radius:999px;padding:2px 10px;font-size:.8rem}
#v-weekend .wk-chip i{width:8px;height:8px;border-radius:50%}
#v-weekend .wk-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:14px}\n@media(max-width:820px){#v-weekend .wk-grid{grid-template-columns:1fr 1fr}}
#v-weekend .wk-pg{margin:0;border-radius:16px;overflow:hidden;border:1px solid rgba(127,127,127,.25);background:rgba(127,127,127,.06)}
#v-weekend .wk-pg img{display:block;width:100%;aspect-ratio:4/5;object-fit:cover}
#v-weekend .wk-pg figcaption{padding:10px 12px;display:flex;flex-direction:column;gap:2px}
#v-weekend .wk-pg figcaption span{font-size:.82rem;opacity:.7}
#v-weekend .wk-ops ol{margin:10px 0 0;padding:0;list-style:none;display:grid;grid-template-columns:repeat(4,1fr);gap:12px}
#v-weekend .wk-ops li{border-top:2px solid var(--accent,#E31B23);padding-top:8px;font-size:.92rem}
#v-weekend .wk-ops li b{display:block;margin-bottom:4px}
@media(max-width:820px){#v-weekend .wk-top,#v-weekend .wk-ops ol{grid-template-columns:1fr 1fr}}
.wk-strip{display:grid;grid-template-columns:repeat(8,1fr);gap:8px;margin:10px 0}
.wk-strip img{width:100%;aspect-ratio:4/5;object-fit:cover;border-radius:8px;display:block}
'''
i=s.find('</style>'); assert i>0; s=s[:i]+css+s[i:]
# 3 tabs
rep("const EXEC_TABS=['cal','annual','partners','awards','events','dash','plan'];","const EXEC_TABS=['cal','annual','partners','awards','weekend','events','dash','plan'];")
rep("const TABS=['start','home','onboard','study','diag','targets','gov','cal','bank','annual','partners','awards','events','dash','plan'];","const TABS=['start','home','onboard','study','diag','targets','gov','cal','bank','annual','partners','awards','weekend','events','dash','plan'];")
# 4 step map + tip
rep("partners:[0,'إضافات'],awards:[0,'إضافات']};","partners:[0,'إضافات'],awards:[0,'إضافات'],weekend:[0,'إضافات']};")
rep("awards:'اعرف مدى جاهزية العميل لكل جائزة من جوائز بيئة العمل وما ينقصه.'};","awards:'اعرف مدى جاهزية العميل لكل جائزة من جوائز بيئة العمل وما ينقصه.',\n    weekend:'استعرض مكونات «فسحة» الثمانية وافتح العدد الأول، واعرضه على العميل كخدمة إضافية.'};")
# 5 search
rep("run:()=>go('awards')},","run:()=>go('awards')},\n    {k:'weekend',l:'فسحة: الملف الأسبوعي',      d:'عروض وخطط ويكند أسبوعية لموظفي الجهة.', w:['ويكند','ويكندك','فسحة','فسحه','مباريات','دوري','عروض','خصومات','نهايه الاسبوع','نشره اسبوعيه'], run:()=>go('weekend')},")
# 6 journey
rep("['partners','شركاء أثر'],['awards','جوائز بيئة العمل']]}];","['partners','شركاء أثر'],['awards','جوائز بيئة العمل'],['weekend','فسحة']]}];")
# 7
rep("if(['cal','bank','annual','events','dash','plan','partners','awards'].includes(k))","if(['cal','bank','annual','events','dash','plan','partners','awards','weekend'].includes(k))")
# 8 presentation slide
old="  if(typeof AW!=='undefined'){ const E=tr(awEval); if(E) out.push({k:'awards'"
new='''  out.push({k:'weekend',g:'القيمة المضافة',t:'فسحة: ملف أسبوعي لموظفيكم',b:h('div',null,
      h('div',{class:'wk-strip'},...[1,2,3,4,5,6,7,8].map(i=>h('img',{src:'/weekend/p'+i+'.jpg',alt:'',loading:'lazy'}))),
      h('div',{class:'pgrid'},stat('كل أربعاء','يصل الموظفين قبل الويكند'),stat('8 صفحات','عروض وخطط وأجندة ومباريات'),stat('4 فئات','للعائلة وللموظفات وللشباب وللجميع')),
      note('مجلة رقمية بهوية جهتكم: عروض مختارة بتاريخ انتهائها، وخطط ويكند جاهزة بالتوقيت والتكلفة، وتصويت أسبوعي يوجّه العدد التالي.'),
      h('p',{class:'pmeta'},'تصل عبر واتساب والبريد والشاشات، وتعزز الانتماء وتوازن الحياة والعمل خارج الدوام.'))});
'''+old
rep(old,new)
open(p,'w',encoding='utf8').write(s)
print('ok')
