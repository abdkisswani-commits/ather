# v77 patch (2 Jan 2027): «ديرتنا 2027» and the other opportunities from a full reading of the 2027 calendar PDF the user shared
# (facts and dates verified from official sources; ideas are Culture Build's). Usage: python3 feat12.py <in.html (with v76)> <out>. Page only. Adds only.
import sys, os
H = os.path.dirname(os.path.abspath(__file__))
rd = lambda n: open(os.path.join(H, n), encoding='utf8').read()
s = open(sys.argv[1], encoding='utf8').read()
assert 'fx-rfq' in s, 'needs v76 base'
assert 'calDirtna' not in s, 'already patched'
def rep(old, new, n=1):
    global s
    assert s.count(old) == n, (s.count(old), old[:70])
    s = s.replace(old, new)
a = "\n];\nconst CAL_MONTHS="
rep(a, '\n' + rd('cal2027d.js').rstrip() + a)
# tag the existing Jeddah–Taif meal as the Makkah station (flag only)
rep("{d:'2027-04-08',n:'«مائدة جدة والطائف»: منطقة طهي عالمية',s:'n',", "{d:'2027-04-08',dr:1,reg:'مكة المكرمة',n:'«مائدة جدة والطائف»: منطقة طهي عالمية',s:'n',")
# bank rows b173–b181 after b172
b = rd('bank2027d.js').rstrip().rstrip(',')
rep("أكبر فرص الخفض',22,1]\n);", "أكبر فرص الخفض',22,1],\n" + b + "\n);")
# filter state and filter line
rep("wy:false,y3:false,full:false};", "wy:false,y3:false,dr:false,full:false};")
rep("const calOpen={sp:false,fam:false,tb:false,wy:false,y3:false}", "const calOpen={sp:false,fam:false,tb:false,wy:false,y3:false,dr:false}")
rep("&&(!calF.y3||calIsY3(e));});", "&&(!calF.y3||calIsY3(e))&&(!calF.dr||calIsDr(e));});")
s = s.replace("calF.y3=false; renderCal(); calJump", "calF.y3=false; calF.dr=false; renderCal(); calJump")
rep("chip('300 عام ('+CAL.filter(calIsY3).length+')',calF.y3,()=>calF.y3=!calF.y3,CAL_TIP.y3),",
    "chip('300 عام ('+CAL.filter(calIsY3).length+')',calF.y3,()=>calF.y3=!calF.y3,CAL_TIP.y3),\n      chip('ديرتنا ('+CAL.filter(calIsDr).length+')',calF.dr,()=>calF.dr=!calF.dr,CAL_TIP.dr),")
rep("calIsY3(e)?h('span',{class:'chip y3k',title:CAL_TIP.y3},'300 عام'):null,",
    "calIsY3(e)?h('span',{class:'chip y3k',title:CAL_TIP.y3},'300 عام'):null,calIsDr(e)?h('span',{class:'chip drk',title:CAL_TIP.dr},'ديرتنا'+(e.reg?': '+e.reg:'')):null,drSch(e.d)?h('span',{class:'chip schk',title:drSch(e.d)[2]+': يسافر كثير من الموظفين مع أسرهم، فتناسبها الفعاليات الرقمية والعائلية'},'في إجازة المدارس'):null,")
rep("CAL_TIP={\n", "CAL_TIP={\n dr:'ديرتنا 2027: في أربعاء من كل شهر تحل منطقة من مناطق المملكة ضيفة على المقر، بضيافتها وحرفتها وحكايتها.',\n")
rep("calY300(),calWater(),calSport()", "calDirtna(),calY300(),calWater(),calSport()")
rep("\nfunction calTbKey(e)", "\n" + rd('secdr.js') + "function calTbKey(e)")
css = """/* ديرتنا 2027 */
.drsec{border-color:#a4532f;background:linear-gradient(180deg,rgba(164,83,47,.10),transparent 70%)}
.drsec .sprow b,.drc .spd{color:#a4532f}
.chip.drk{background:rgba(164,83,47,.12);color:#8e4424;border-color:rgba(164,83,47,.38)}
.chip.schk{background:rgba(14,110,92,.10);color:#0E6E5C;border-color:rgba(14,110,92,.32)}
.drgrid{display:grid;grid-template-columns:repeat(5,1fr);gap:8px;margin:10px 0}
.drp{border:1px solid rgba(164,83,47,.3);border-radius:12px;padding:8px 10px;display:flex;flex-direction:column;gap:2px}
.drp>b{color:#a4532f;font-size:13.5px}
.drq{border:1px solid var(--line,#E3E8EE);border-radius:12px;padding:8px 12px;margin:8px 0}
.drq.now{border-color:#a4532f;box-shadow:0 0 0 1px rgba(164,83,47,.25) inset}
.drq ol{margin:6px 0 0;padding-inline-start:20px}.drq li{margin:3px 0}
.drdest{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:10px}
.drd{border:1px solid var(--line,#E3E8EE);border-radius:12px;padding:8px 10px;display:flex;flex-direction:column;gap:2px}
.drd.home{border-color:rgba(164,83,47,.45)}
.drsec .tbl{width:100%;border-collapse:collapse;margin:8px 0}.drsec .tbl td,.drsec .tbl th{padding:6px 8px;border-bottom:1px solid var(--line,#E3E8EE);text-align:start}
@media (max-width:1100px){.drgrid{grid-template-columns:repeat(3,1fr)}}
@media (max-width:820px){.drgrid,.drdest{grid-template-columns:1fr 1fr}}
@media (max-width:560px){.drgrid,.drdest{grid-template-columns:1fr}}
:root[data-theme=dark] .drsec .sprow b,:root[data-theme=dark] .drc .spd,:root[data-theme=dark] .chip.drk,:root[data-theme=dark] .drp>b{color:#e6a47f}
:root[data-theme=dark] .chip.schk{color:#5fd3b8}
"""
rep("/* 300 years since the founding of the Saudi state */\n", css + "/* 300 years since the founding of the Saudi state */\n")
open(sys.argv[2], 'w', encoding='utf8').write(s); print('page12 ok', len(s))
