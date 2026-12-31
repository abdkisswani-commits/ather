/* 300 years since the founding of the Saudi state: celebration 22 Feb – 31 Dec 2027 (SPA, 30 Dec 2026) */
function calIsY3(e){ return !!e.y3; }
const Y3_START='2027-02-22', Y3_END='2027-12-31';
const Y3_SRC=[['واس: المملكة تحتفل بمرور 300 عام على تأسيس الدولة السعودية من 22 فبراير حتى نهاية 2027 (30 ديسمبر 2026)','https://spa.gov.sa/N2768256'],
 ['وزارة الإعلام: موقع الاحتفالية والهوية الرسمية (الشعار والألوان والخطوط)','https://300years.media.gov.sa'],
 ['جريدة الجزيرة: الشعار اللفظي «التوحيد والعدل» ومعناه (31 ديسمبر 2026)','https://www.al-jazirah.com/2026/20261231/ln2.htm']];
const Y3_DAILY=[['الأحد','مكان من المملكة'],['الاثنين','حدث أو شخصية من تاريخ الدولة'],['الثلاثاء','مفردة من لهجات المناطق'],['الأربعاء','التوحيد أو العدل في موقف من العمل'],['الخميس','صورة قديمة من أرشيف أسر الموظفين']];
const Y3_WEEKLY=[['الأحد','سؤال الأسبوع من رابط الاختبار، ورصيد شهري للأفراد والإدارات'],['الخميس','لمسة تراث: قهوة وتمر، أو زي سعودي اختياري، أو كلمة الأسبوع']];
// a 300 touch for events already in the calendar: shown as suggestions, the events themselves are unchanged
const Y3_TOUCH=[['إفطار وسحور الموظفين','سفرة الإفطار تضم طبقاً من الدرعية، وتُقرأ قبل الأذان بطاقة اليوم من «يوم من 313».'],
 ['اليوم العالمي للكتاب ونادي القراءة','كتاب الشهر لنادي القراءة عن تاريخ الدولة السعودية، من إصدارات دارة الملك عبدالعزيز.'],
 ['موسم التمور','«نخلة 300»: النخلة في شعار الاحتفال، فيُغرس فسيل باسم الجهة وتُوزع تمور بغلاف يحمل الشعار اللفظي.'],
 ['ذكرى البيعة','بطاقة تربط البيعة بتاريخ الحكم منذ الإمام محمد بن سعود، ضمن بطاقة اليوم.'],
 ['اليوم الدولي للتطوع','«300 ساعة عطاء»: هدف جماعي للجهة بثلاثمئة ساعة تطوع حتى نهاية العام، بعدّاد على الشاشات.'],
 ['موسم الكشتات والشتاء','«كشتة على درب الأجداد»: حكاية قصيرة عند النار من تسجيلات «ذاكرة الأجداد».'],
 ['الحفل السنوي للمنظمة','ركن «جدار 300» المكتمل في الحفل، وجائزة لأكثر إدارة شاركت في البرنامج.']];
function y3Day(){ const t=new Date(), a=new Date(Y3_START+'T00:00:00'), b=new Date(Y3_END+'T23:59:59'), D=864e5, tot=Math.round((b-a)/D);
  if(t<a) return 'يبدأ الاحتفال بعد '+Math.ceil((a-t)/D)+' يوماً ويستمر '+tot+' يوماً';
  if(t>b) return 'انتهى الاحتفال في 31 ديسمبر 2027';
  return 'اليوم '+(Math.floor((t-a)/D)+1)+' من '+tot; }
function calY300(){
  const L=CAL.map((e,i)=>({e,i})).filter(({e})=>calIsY3(e)).sort((a,b)=>a.e.d.localeCompare(b.e.d));
  const nIn=L.filter(({e,i})=>calIn(e,i)).length;
  const card=({e,i})=>{ const dt=new Date(e.d+'T12:00:00'); const c=(e.idea||'').split(/[.»:]/)[0].replace('«','');
    return h('button',{type:'button',class:'spc y3c',onclick:()=>{ calF.q=0; calF.src=''; calF.ax=''; calF.her=false; calF.sp=false; calF.fam=false; calF.tb=false; calF.wy=false; calF.y3=false; renderCal(); calJump(i); }},
      h('span',{class:'spd'},dt.getDate()+' '+CAL_MONTHS[dt.getMonth()]),h('b',null,calTpl(e.n)),h('span',{class:'small muted'},c),
      h('span',{class:'row',style:'gap:4px'},h('span',{class:'chip ex'},e.ty),calIn(e,i)?h('span',{class:'chip ok'},'في السجل'):null)); };
  const touch=Y3_TOUCH.filter(([n])=>CAL.some(e=>calTpl(e.n)===n||e.n===n));
  const rhythm=(t,sub,rows)=>h('div',{class:'y3r'},h('b',null,t),h('span',{class:'small muted'},sub),h('ul',{class:'small'},...rows.map(([a,b])=>h('li',null,h('b',null,a+': '),b))));
  const monthly=L.filter(({e})=>!/رسالة يومية|تحدٍّ ممتد/.test(e.ty)).map(({e})=>{ const dt=new Date(e.d+'T12:00:00'); return [CAL_MONTHS[dt.getMonth()],calTpl(e.n)]; });
  return h('details',{class:'panel spsec y3sec',id:'calY300',open:calOpen.y3,ontoggle:ev=>{calOpen.y3=ev.currentTarget.open;}},
    h('summary',{class:'spsum'},h('b',null,'300 عام على تأسيس الدولة السعودية'),h('span',{class:'small muted'},'«التوحيد والعدل» · '+y3Day()+' · '+L.length+' فعالية بإيقاع يومي وأسبوعي وشهري')),
    h('div',{class:'row'},h('span',{style:'margin-inline-end:auto'}),
      h('button',{class:'btn sm'+(calF.y3?' primary':''),type:'button','aria-pressed':calF.y3?'true':'false',onclick:()=>{calF.y3=!calF.y3; renderCal();}},calF.y3?'عرض كل الفعاليات':'اعرض فعاليات 300 عام فقط')),
    h('p',{class:'small'},'برعاية خادم الحرمين الشريفين، وبناءً على ما اقترحه سمو ولي العهد، تحتفل المملكة من 22 فبراير حتى نهاية عام 2027 بمرور 300 عام على تأسيس الدولة السعودية على يد الإمام محمد بن سعود عام 1727، تحت شعار «التوحيد والعدل». هذا القسم يجعل المناسبة حاضرة طوال مدة الاحتفال: بطاقة كل يوم، ولمستان كل أسبوع، ومحطة كل شهر، ومعها يوم التأسيس ويوم العلم ورحلة الدرعية واليوم الوطني الموجودة في التقويم.'),
    h('div',{class:'sprow small'},h('span',null,h('b',null,'313'),' يوماً'),h('span',null,h('b',null,String(L.length)),' فعالية في التقويم'),h('span',null,h('b',null,String(nIn)),' منها في السجل')),
    h('div',{class:'y3grid'},rhythm('يومياً','«يوم من 313»: بطاقة على الشاشات والقنوات',Y3_DAILY),rhythm('أسبوعياً','«أسبوع 300»: لمستان كل أسبوع',Y3_WEEKLY),rhythm('شهرياً','محطة كل شهر تضاف لوحتها إلى «جدار 300»',monthly)),
    h('div',{class:'spgrid'},...L.map(card)),
    touch.length?h('details',{class:'calplan'},h('summary',null,'لمسات 300 عام على فعاليات قائمة في التقويم ('+touch.length+')'),
      h('p',{class:'small muted'},'اقتراحات تضاف عند تنفيذ هذه الفعاليات، دون تغيير الفعاليات نفسها.'),
      h('ul',null,...touch.map(([n,t])=>h('li',null,h('b',null,n+': '),t)))):null,
    h('details',{class:'calplan'},h('summary',null,'الهوية الرسمية وضوابط الاستخدام'),
      h('p',{class:'small'},'نشرت وزارة الإعلام الشعار والألوان (الأخضر الداكن والبني والذهبي) والخطوط في موقع الاحتفالية. لم تُنشر حتى الآن ضوابط لاستخدام الجهات والشركات للشعار، فيُستخدم كما نُشر دون تعديل أو دمج مع شعار الجهة، ويُكتفى في المواد الداخلية بالشعار اللفظي والألوان حتى تصدر الضوابط.')),
    h('details',{class:'calplan'},h('summary',null,'المصادر الرسمية'),h('ul',{class:'small'},...Y3_SRC.map(([t,u])=>h('li',null,h('a',{href:u,target:'_blank',rel:'noopener'},t))))));
}

