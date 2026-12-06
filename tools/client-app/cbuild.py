# Builds the client app (athar-app/client/) from the built platform (athar-app/index.html),
# and patches the main app + worker so a client's private link opens the client app.
# Usage: CB_WHATSAPP=966535357333 python3 cbuild.py <athar-app dir>   (idempotent: re-run after every platform rebuild)
import os, sys, json, re
H = os.path.dirname(os.path.abspath(__file__)); A = sys.argv[1]
src = open(os.path.join(A, 'index.html'), encoding='utf8').read()
s = src
def rep(a, b, count=1):
    global s
    assert a in s, 'missing: ' + a[:100]
    s = s.replace(a, b, count)

# ---- head: own name, icon set, manifest; client flag right after the data layer (shim)
rep('<meta name="apple-mobile-web-app-title" content="منصة أثر">', '<meta name="apple-mobile-web-app-title" content="أثر للعملاء">')
rep('<link rel="manifest" href="/manifest.webmanifest">', '<link rel="manifest" href="/client/manifest.webmanifest">')
rep('<title>منصة أثر كلتشر بلد</title>', '<title>أثر – بوابة العميل | كلتشر بلد</title>')
rep("<h1>منصة أثر</h1><p>أدخل كلمة مرور الفريق</p>", "<h1>أثر – بوابة العميل</h1><p>افتحوا الرابط الخاص الذي أرسلته لكم كلتشر بلد.</p><p style=\"font-size:12px\">فريق كلتشر بلد: أدخل كلمة المرور لمعاينة البوابة كما يراها العميل.</p>")
early = ("<script>window.__CLIENT_APP=1;window.__CB_WA=" + json.dumps(os.environ.get('CB_WHATSAPP', '')) + ";"
         "if(!window.__PORTAL){try{var c=localStorage.getItem('cb_client');if(c&&c!=='demo'){window.__PORTAL=c;window.__CPREVIEW=1;}}catch(e){}}"
         "try{localStorage.setItem('cb_diag_step','report');localStorage.setItem('cb_guide_seen','1');sessionStorage.setItem('cb_mode','cur');}catch(e){}"
         "window.__CTIP=" + json.dumps({
    'my': 'هنا ملخص برنامجكم: أين وصلنا، وما الذي ينتظر قراركم، وأهم الأرقام.',
    'inbox': 'كل ما يحتاج موافقتكم في مكان واحد. راجعوا البند ثم اضغطوا <strong>اعتماد</strong>.',
    'study': 'خلاصة ما تعلمناه من أفضل الممارسات لدى جهات مشابهة، وكيف بنينا عليه مستهدفاتكم.',
    'diag': 'نتائج استبيان ثقافة المنظمة الذي أجاب عنه موظفوكم: مؤشر الثقافة، ونقاط القوة، وأولويات التحسين.',
    'targets': 'لكل مؤشر نقطة بداية ومستهدف، ويتحدّث الوضع الحالي تلقائياً مع كل قياس.',
    'gov': 'من يعتمد ماذا ومتى، ومنسقو التواصل في إداراتكم. راجعوها واعتمدوها.',
    'cal': 'فعاليات السنة شهراً بشهر. اضغطوا على أي فعالية لتروا فكرتها وتفاصيلها.',
    'annual': 'اختاروا الفعاليات التي تريدونها، وتظهر الميزانية التقديرية مباشرة، ثم اعتمدوا الخطة.',
    'events': 'حالة كل فعالية ونتائجها بعد تنفيذها.',
    'dash': 'أثر البرنامج بالأرقام، والقرارات المقترحة على الإدارة.',
    'reports': 'اختاروا الربع، ثم اضغطوا <strong>تنزيل التقرير</strong> لحفظه PDF أو مشاركته.',
    'awards': 'مدى جاهزيتكم لكل جائزة من جوائز بيئة العمل وما ينقصكم.'}, ensure_ascii=False) + ";</script>\n")
i = s.index('</script>', s.index('<script>/* منصة أثر – طبقة التشغيل المستقل')) + len('</script>')
s = s[:i] + '\n' + early + s[i:]

# ---- side menu: the client's sections only
n0 = s.index('<nav class="tabs" aria-label="الأقسام">'); n1 = s.index('</nav>', n0) + len('</nav>')
def it(t, n, sm, g=''):
    return '    <a href="#%s" data-tab="%s"%s><span class="nl">%s</span><small>%s</small></a>\n' % (t, t, ' data-g="exec"' if g else '', n, sm)
def ng(i, n): return '    <span class="ng"><i>%s</i>%s</span>\n' % (i, n)
nav = ('<nav class="tabs" aria-label="الأقسام">\n'
       '    <div class="navhead"><b>بوابة العميل</b><button type="button" class="navx" aria-label="إغلاق القائمة">×</button></div>\n'
       + it('my', 'الرئيسية', 'أين وصلنا وما الخطوة التالية')
       + it('inbox', 'بانتظار اعتمادكم', 'كل ما ينتظر موافقتكم').replace('</span>', '</span><em class="cbadge" id="cInboxN" hidden></em>', 1)
       + ng(1, 'أين نقف اليوم')
       + it('diag', 'نتائج التشخيص', 'ثقافة موظفيكم اليوم')
       + it('study', 'خلاصة الدراسة المعيارية', 'ما تعلمناه من أفضل الممارسات')
       + ng(2, 'أهدافنا')
       + it('targets', 'المؤشرات والمستهدفات', 'إلى أين نريد أن نصل، بالأرقام')
       + it('gov', 'الحوكمة', 'من يعتمد ماذا، ومتى')
       + ng(3, 'خطة السنة')
       + it('cal', 'التقويم', 'فعاليات السنة شهراً بشهر', 1)
       + it('annual', 'الخطة والميزانية', 'اختاروا الفعاليات واعتمدوا الخطة', 1)
       + ng(4, 'الأثر')
       + it('events', 'الفعاليات', 'حالة كل فعالية ونتائجها', 1)
       + it('dash', 'لوحة الأثر', 'النتائج والأثر بالأرقام', 1)
       + it('reports', 'التقارير', 'تقارير ربعية جاهزة للتنزيل', 1)
       + it('awards', 'جوائز بيئة العمل', 'جاهزيتكم لكل جائزة', 1)
       + '    <a href="#" id="navAll" hidden>عرض كل الأقسام</a>\n    <a href="#" id="navShow" hidden>عرض</a>\n    <a href="#" id="navGuide" hidden>دليل</a>\n'
       + '    <a href="#" id="navTheme">الوضع الداكن</a>\n  </nav>')
s = s[:n0] + nav + s[n1:]

# ---- new pages
rep('</main>', '  <section class="view" id="v-my" hidden><div class="cph"></div><div id="cMy"></div></section>\n'
               '  <section class="view" id="v-inbox" hidden><div class="cph"></div><div id="cInbox"></div></section>\n'
               '  <section class="view" id="v-reports" hidden><div class="cph"></div><div id="cReports"></div></section>\n</main>')

# ---- routing: client pages, and internal pages are never reachable
rep("const TABS=['start','home','onboard','study','diag','targets','gov','cal','bank','annual','partners','awards','events','dash','plan'];",
    "const TABS=['start','home','onboard','study','diag','targets','gov','cal','bank','annual','partners','awards','events','dash','plan','my','inbox','reports'];")
rep("if(PORTAL&&['start','onboard','diag','bank'].includes(t)){ location.replace('#home'); return; }",
    "if(PORTAL&&['start','home','onboard','bank','plan','partners'].includes(t)){ location.replace('#my'); return; }")
rep("render(); window.scrollTo(0,0);}\nwindow.addEventListener('hashchange',route);",
    "render(); if(window.__cRender) window.__cRender(); window.scrollTo(0,0);}\nwindow.addEventListener('hashchange',route);")
rep("renderClientViews,syncEventSelect].forEach(", "renderClientViews,syncEventSelect,()=>window.__cRender&&window.__cRender()].forEach(")
# study: the client sees a summary only (no competitor names, figures or sources)
rep("function renderStudy(){", "function renderStudy(){ if(window.__cStudy) return window.__cStudy();")
# diagnostic: report only, no campaign tools
rep("function go(st){D.step=st;", "function go(st){ st='report'; D.step=st;")
rep("({setup:viewSetup,form:viewForm,data:viewData,report:viewReport,fill:viewFill}[D.step]||viewSetup)(body,c);",
    "if(!c||!rowsOf(c.id).length){ body.replaceChildren(h('div',{class:'panel'},h('h2',null,'التشخيص قيد التنفيذ'),h('p',{class:'muted'},'تظهر هنا نتائج استبيان ثقافة المنظمة فور اكتمال إجابات موظفيكم.'))); return; } D.step='report'; viewReport(body,c);")
rep("if(!c&&D.step!=='setup'){D.step='setup';}", "")
# page tips and step chips speak to the client
rep("const STEP={", "const STEP=window.__CLIENT_APP?{}:{")
rep("const TIP={", "const TIP=window.__CLIENT_APP?window.__CTIP:{")

# diagnostic report: client sees the report with download/print only
rep("    aiBtn,\n    h('button',{class:'btn',type:'button',onclick:async()=>{const ok=await saveFile('تقرير تشخيص", "    window.__CLIENT_APP?null:aiBtn,\n    h('button',{class:'btn',type:'button',onclick:async()=>{const ok=await saveFile('تقرير تشخيص")
rep("window.__journeyFromDiag?h('button',{class:'btn primary',type:'button',style:'margin-inline-start:auto',onclick:()=>window.__journeyFromDiag(A)}", "window.__journeyFromDiag&&!window.__CLIENT_APP?h('button',{class:'btn primary',type:'button',style:'margin-inline-start:auto',onclick:()=>window.__journeyFromDiag(A)}")
rep("body.replaceChildren(...[jfStatusBar(c),tools,buildReport(c,A),", "body.replaceChildren(...[window.__CLIENT_APP?null:jfStatusBar(c),tools,buildReport(c,A),window.__CLIENT_APP?null:")
rep('<h1>تشخيص ثقافة المنظمة</h1>\n        <p class="lead">استبيان مجهول الهوية يُرسل برابط لفئات الموظفين، وتتحوّل إجاباته تلقائياً إلى تقرير فيه الخلاصة والفجوات وخطة تواصل قابلة للقياس.</p>',
    '<h1>نتائج تشخيص ثقافة المنظمة</h1>\n        <p class="lead">ما قاله موظفوكم في استبيان مجهول الهوية: مؤشر الثقافة، ونقاط القوة، والفجوات، وخطة تواصل قابلة للقياس.</p>')
# governance: no AI tailoring for the client; annual plan: pricing basis stays internal; targets: client view
rep("if(!smp||gvRun) aiBtn.disabled=true;", "if(!smp||gvRun) aiBtn.disabled=true; if(window.__CLIENT_APP) aiBtn.hidden=true;")
rep("const pp=h('details',{class:'panel'},h('summary',null,h('b',null,'أسس التقدير والسقف')", "const pp=h('details',{class:'panel cint'},h('summary',null,h('b',null,'أسس التقدير والسقف')")
rep('<section class="view" id="v-targets" hidden>', '<section class="view" id="v-targets" hidden><div id="cTargets"></div>')
rep('<div><h1>لوحات المتابعة</h1><p class="lead">خمسة أنماط بديلة للوحتين. اختر النمط لمعاينته، ثم اعتمده ليكون النمط الرسمي لكل من يفتح المنصة.</p></div>',
    '<div><h1>لوحة الأثر</h1><p class="lead">أثر برنامج الثقافة والتواصل بالأرقام: للإدارة العليا ولإدارة التواصل الداخلي، وتتحدّث تلقائياً مع كل قياس.</p></div>')
rep('<details class="panel" id="cpWrap" open>', '<details class="panel" id="cpWrap">')
rep('<section class="view" id="v-targets" hidden><div id="cTargets"></div>', '<section class="view" id="v-targets" hidden><div class="cph"></div><div id="cTargets"></div>')
rep('<h1>سجل الفعاليات</h1><p class="lead">كل فعالية تبدأ ببطاقة. المرحلة والخطوة التالية تُحسبان من التاريخ والبيانات المجمّعة.</p>',
    '<h1>الفعاليات</h1><p class="lead">كل فعالية نفّذناها أو نخطط لها معكم، ومرحلة قياس أثرها ونتيجتها.</p>')
# ---- client layer
css = open(os.path.join(H, 'client.css'), encoding='utf8').read()
js = open(os.path.join(H, 'client.js'), encoding='utf8').read()
rep('  subscribe();\n})();\n', '  subscribe();\n})();\n' + js + '\n')
k = s.rindex('</body></html>'); s = s[:k] + '<style>\n' + css + '\n</style>\n' + s[k:]
rep('<a class="brand" href="#start" style="text-decoration:none;color:inherit"><img class="lg lg-ink" alt="Culture Build"><img class="lg lg-white" alt="Culture Build"><b>منصة أثر</b>',
    '<a class="brand" href="#my" style="text-decoration:none;color:inherit"><img class="lg lg-ink" alt="Culture Build"><img class="lg lg-white" alt="Culture Build"><b>أثر</b>')
assert 'Claude' not in s and 'claude.ai' not in s

D = os.path.join(A, 'client'); os.makedirs(D, exist_ok=True)
open(os.path.join(D, 'index.html'), 'w', encoding='utf8').write(s)
json.dump({"name": "أثر – بوابة العميل | كلتشر بلد", "short_name": "أثر للعملاء", "lang": "ar", "dir": "rtl",
           "start_url": "/client/", "scope": "/client/", "display": "standalone", "background_color": "#F6F8F8", "theme_color": "#0E7A66",
           "icons": [{"src": "/icon-192.png", "sizes": "192x192", "type": "image/png"}, {"src": "/icon-512.png", "sizes": "512x512", "type": "image/png"},
                     {"src": "/icon-maskable-512.png", "sizes": "512x512", "type": "image/png", "purpose": "maskable"}]},
          open(os.path.join(D, 'manifest.webmanifest'), 'w', encoding='utf8'), ensure_ascii=False, indent=1)

# ---- main app: a client's link (portal cookie) always lands in the client app
m = src
hook = "window.__PORTAL_NAME = j.portal ? j.portal.name : '';"
if 'location.replace(\'/client/\'' not in m:
    assert hook in m
    m = m.replace(hook, "if (j.portal && !window.__CLIENT_APP) { location.replace('/client/' + (location.hash || '')); return; }\n    " + hook, 1)
# ---- main app: pinned «رابط العميل» button in the header (copy / email / WhatsApp the client's private link)
if 'id:\'cbShare\'' not in m:
    sj = open(os.path.join(H, 'share.js'), encoding='utf8').read(); sc = open(os.path.join(H, 'share.css'), encoding='utf8').read()
    mk = '  subscribe();\n})();\n})();\n</script>'; assert mk in m
    m = m.replace(mk, '  subscribe();\n})();\n' + sj + '\n})();\n</script>', 1)
    k = m.rindex('</body></html>'); m = m[:k] + '<style>\n' + sc + '\n</style>\n' + m[k:]
open(os.path.join(A, 'index.html'), 'w', encoding='utf8').write(m)

# ---- worker: /c/<token> opens the client app; the client may also record its approvals
w = open(os.path.join(A, '_worker.js'), encoding='utf8').read()
w = w.replace('location:"/?p="+encodeURIComponent', 'location:"/client/?p="+encodeURIComponent')
w = w.replace('/^config\\/(annual|targets|study|gov)$/', '/^config\\/(annual|targets|study|gov|approvals)$/')
assert 'location:"/client/?p="' in w and 'gov|approvals)$/' in w
open(os.path.join(A, '_worker.js'), 'w', encoding='utf8').write(w)
print('client app:', len(s), 'bytes')
