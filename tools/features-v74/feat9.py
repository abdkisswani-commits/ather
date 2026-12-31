# v74 patch (31 Dec: 300 years since the founding of the Saudi state, 22 Feb – 31 Dec 2027).
# Usage: python3 feat9.py <in.html (with v73)> <out>. Page only. Adds only: 11 calendar entries, a calendar section,
# a filter chip and a card chip; four existing events get the y3 tag so they appear in the section.
import sys, os
H = os.path.dirname(os.path.abspath(__file__))
rd = lambda n: open(os.path.join(H, n), encoding='utf8').read()
s = open(sys.argv[1], encoding='utf8').read()
assert 'رحلة معرض الرياض الدولي للكتاب' in s, 'needs v73 base'
assert 'calY300' not in s, 'already patched'
def rep(old, new, n=1):
    global s
    assert s.count(old) == n, (s.count(old), old[:70])
    s = s.replace(old, new)
a = "\n];\nconst CAL_MONTHS="
rep(a, '\n' + rd('cal300.js').rstrip() + a)
# tag existing national events (add a flag only)
rep("{d:'2027-02-22',n:'يوم التأسيس',s:'n',k:'z',ty:'مناسبة وطنية أو دينية',ax:'العلاقات',lv:4,her:1,", "{d:'2027-02-22',n:'يوم التأسيس',s:'n',k:'z',ty:'مناسبة وطنية أو دينية',ax:'العلاقات',lv:4,her:1,y3:1,")
rep("{d:'2027-03-11',n:'يوم العلم',s:'n',k:'z',ty:'مناسبة وطنية أو دينية',ax:'المصداقية',lv:3,her:1,", "{d:'2027-03-11',n:'يوم العلم',s:'n',k:'z',ty:'مناسبة وطنية أو دينية',ax:'المصداقية',lv:3,her:1,y3:1,")
rep("{d:'2027-08-19',n:'رحلة البحث عن الكنز في الدرعية',", "{d:'2027-08-19',y3:1,n:'رحلة البحث عن الكنز في الدرعية',")
rep("{d:'2027-09-23',n:'اليوم الوطني',", "{d:'2027-09-23',y3:1,n:'اليوم الوطني',")
# filter state
rep("tb:false,wy:false,full:false};", "tb:false,wy:false,y3:false,full:false};")
rep("const calOpen={sp:false,fam:false,tb:false,wy:false};", "const calOpen={sp:false,fam:false,tb:false,wy:false,y3:false};")
rep("&&(!calF.wy||calIsWy(e));});", "&&(!calF.wy||calIsWy(e))&&(!calF.y3||calIsY3(e));});")
s = s.replace("calF.wy=false; renderCal(); calJump", "calF.wy=false; calF.y3=false; renderCal(); calJump")
rep("chip('عام الماء ('+CAL.filter(calIsWy).length+')',calF.wy,()=>calF.wy=!calF.wy,CAL_TIP.wy),",
    "chip('عام الماء ('+CAL.filter(calIsWy).length+')',calF.wy,()=>calF.wy=!calF.wy,CAL_TIP.wy),\n      chip('300 عام ('+CAL.filter(calIsY3).length+')',calF.y3,()=>calF.y3=!calF.y3,CAL_TIP.y3),")
rep("calIsWy(e)?h('span',{class:'chip wyk',title:CAL_TIP.wy},'عام الماء'):null,",
    "calIsWy(e)?h('span',{class:'chip wyk',title:CAL_TIP.wy},'عام الماء'):null,calIsY3(e)?h('span',{class:'chip y3k',title:CAL_TIP.y3},'300 عام'):null,")
rep("CAL_TIP={\n", "CAL_TIP={\n y3:'300 عام على تأسيس الدولة السعودية: الاحتفال الرسمي من 22 فبراير حتى نهاية 2027 تحت شعار «التوحيد والعدل».',\n")
rep("calWater(),calSport()", "calY300(),calWater(),calSport()")
rep("\nfunction calTbKey(e)", "\n" + rd('sec300.js') + "function calTbKey(e)")
css = """/* 300 years since the founding of the Saudi state */
.y3sec{border-color:#a8843f;background:linear-gradient(180deg,rgba(168,132,63,.11),transparent 70%)}
.y3sec .sprow b,.y3c .spd{color:#8a6a2c}
.chip.y3k{background:rgba(168,132,63,.14);color:#7a5c22;border-color:rgba(168,132,63,.4)}
.y3grid{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin:10px 0}
.y3r{border:1px solid rgba(168,132,63,.35);border-radius:14px;padding:10px 12px;display:flex;flex-direction:column;gap:4px}
.y3r>b{color:#8a6a2c}.y3r ul{margin:4px 0 0;padding-inline-start:18px}.y3r li{margin:2px 0}
@media (max-width:820px){.y3grid{grid-template-columns:1fr}}
:root[data-theme=dark] .y3sec .sprow b,:root[data-theme=dark] .y3c .spd,:root[data-theme=dark] .chip.y3k,:root[data-theme=dark] .y3r>b{color:#e2c27e}
@media (prefers-color-scheme:dark){.y3sec .sprow b,.y3c .spd,.chip.y3k,.y3r>b{color:#e2c27e}}
"""
rep("/* Saudi Year of Water 2027 */\n", css + "/* Saudi Year of Water 2027 */\n")
open(sys.argv[2], 'w', encoding='utf8').write(s); print('page9 ok', len(s))
