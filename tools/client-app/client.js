/* ================= أثر – بوابة العميل (client app layer) =================
   Runs inside the platform's main scope, so it reads the same live data (S, prof, stages…). */
(function(){
if(!window.__CLIENT_APP) return;
document.body.classList.add('capp','portal');
const tr=f=>{ try{ return f(); }catch(e){ return null; } };
const AP={}; let apDb=null, apSub=false;
function apStart(){ if(apSub||!rawDb||!window.CBX) return; apSub=true; apDb=CBX.wrap(rawDb);
  apDb.doc('config/approvals').onSnapshot(d=>{ for(const k in AP) delete AP[k]; Object.assign(AP,d.exists?d.data():{}); paint(); },()=>{}); }
const nameOf=()=>{ const p=prof(); return (p.name&&!/تجريبية/.test(p.name))?p.name:(window.__PORTAL_NAME||'جهتكم'); };
const todayISO=()=>new Date().toISOString().slice(0,10);
const arDate=s=>{ if(!s) return '—'; try{ return new Date(String(s).slice(0,10)+'T00:00:00Z').toLocaleDateString('ar-SA-u-ca-gregory-nu-latn',{year:'numeric',month:'long',day:'numeric'}); }catch(e){ return s; } };
const money=v=>v==null?'—':Math.round(v).toLocaleString('en-US')+' ر.س';
const sigT=T=>JSON.stringify(Object.keys(T||{}).sort().map(k=>[k,(T[k]||{}).v]));
const stat=(v,l,sub)=>h('div',{class:'cstat'},h('b',null,String(v)),h('span',null,l),sub?h('small',null,sub):null);
const sec=(title,...kids)=>h('div',{class:'panel'},title?h('h2',null,title):null,...kids);
const empty=t=>h('p',{class:'muted',style:'margin:0'},t);

/* ---------- what is waiting on the client ---------- */
function pending(){
  const out=[], T=S.targets||{}, nT=Object.keys(T).length, g=S.gov||{}, A=tr(anS)||{};
  if(nT){ const a=AP.targets; out.push({k:'targets',n:'اعتماد المؤشرات والمستهدفات',d:nT+' مستهدفاً لمؤشرات الثقافة والتواصل',done:a&&a.sig===sigT(T)?a:null,inline:true,href:'#targets'}); }
  if(g.v||g.approved) out.push({k:'gov',n:'اعتماد حوكمة التواصل الداخلي',d:'من يعتمد ماذا ومتى، ومنسقو الإدارات',done:g.approved?{by:g.approved.by||'',date:g.approved.date||''}:null,href:'#gov',act:'راجعوا الحوكمة واعتمدوها'});
  if(A.status==='submitted'||A.status==='approved') out.push({k:'annual',n:'اعتماد الخطة السنوية والميزانية',d:(tr(()=>anRows().length)||0)+' فعالية مختارة',done:A.status==='approved'?(A.approval||{by:'',date:''}):null,href:'#annual',act:'راجعوا الخطة واعتمدوها'});
  return out;
}
function paintBadge(){ const n=pending().filter(x=>!x.done).length, b=$('#cInboxN'); if(b){ b.textContent=n; b.hidden=!n; } }

/* ---------- الرئيسية ---------- */
function journey(){
  const L=tr(stages)||[], st=k=>(L.find(x=>x.k===k)||{}).s||'todo', A=tr(anS)||{}, ev=Object.values(S.events||{}).filter(Boolean);
  return [
    {n:'تشخيص الثقافة',s:st('diag'),h:'#diag'},
    {n:'الدراسة المعيارية',s:st('study'),h:'#study'},
    {n:'المستهدفات',s:st('targets')==='done'&&AP.targets?'done':st('targets')==='todo'?'todo':'part',h:'#targets'},
    {n:'الحوكمة',s:st('gov'),h:'#gov'},
    {n:'الخطة السنوية',s:A.status==='approved'?'done':(A.status||tr(()=>anRows().length))?'part':'todo',h:'#annual'},
    {n:'التنفيذ وقياس الأثر',s:ev.some(e=>(e.date||'')<=todayISO())?'part':'todo',h:'#dash'}];
}
const SLBL={done:'مكتملة',part:'جارية',todo:'لم تبدأ'};
function renderMy(){
  const box=$('#cMy'); if(!box||$('#v-my').hidden) return;
  const dg=tr(()=>window.__diagBaseline&&window.__diagBaseline()), T=S.targets||{}, P=pending().filter(x=>!x.done), J=journey(), nx=J.find(x=>x.s!=='done');
  const ev=Object.values(S.events||{}).filter(Boolean), up=ev.filter(e=>(e.date||'')>=todayISO()).sort((a,b)=>(a.date||'').localeCompare(b.date||'')).slice(0,4);
  const R=tr(anRows)||[], Tt=tr(()=>anTotals(R))||{}, A=tr(anS)||{};
  const calUp=up.length?null:R.filter(r=>r.e.d>=todayISO()).slice(0,4);
  const wa=window.__CB_WA;
  box.replaceChildren(...[
    h('div',{class:'chero'},h('div',null,h('p',{class:'kick'},'بوابة العميل'),h('h1',null,'أهلاً بكم، ',h('span',null,nameOf())),
      h('p',{class:'lead'},'هنا تتابعون برنامج الثقافة والتواصل الداخلي مع كلتشر بلد: أين نقف اليوم، وإلى أين نتجه، وما أثر كل فعالية.')),
      P.length?h('a',{class:'cnext',href:P[0].inline?'#inbox':P[0].href},h('small',null,'الخطوة الوحيدة المطلوبة منكم الآن'),h('b',null,P[0].n),h('span',null,'ابدأ ←'))
        :nx?h('a',{class:'cnext',href:nx.h},h('small',null,'لا شيء مطلوب منكم الآن · نعمل على'),h('b',null,nx.n),h('span',null,'اطّلع ←')):h('a',{class:'cnext',href:'#dash'},h('small',null,'البرنامج'),h('b',null,'في مرحلة قياس الأثر'),h('span',null,'لوحة الأثر ←'))),
    P.length>1?h('a',{class:'cwait',href:'#inbox'},h('b',null,P.length),h('div',null,h('strong',null,P.length===1?'بند واحد بانتظار اعتمادكم':P.length+' بنود بانتظار اعتمادكم'),h('span',null,P.map(x=>x.n).join('، '))),h('em',null,'راجعوا الآن ←')):null,
    sec('رحلتنا معكم',h('ol',{class:'cjour'},...J.map((x,i)=>h('li',{class:'js-'+x.s},h('a',{href:x.h},h('i',null,x.s==='done'?'✓':String(i+1)),h('b',null,x.n),h('span',null,SLBL[x.s])))))),
    h('div',{class:'cstats'},
      stat(dg?fmt(dg.idx,0):'—','مؤشر الثقافة من 100',dg?('خط الأساس من '+dg.n+' مشاركاً'):'يظهر بعد التشخيص'),
      stat(Object.keys(T).length||'—','مستهدفاً للمؤشرات',AP.targets?'معتمدة منكم':Object.keys(T).length?'بانتظار اعتمادكم':''),
      stat(R.length||'—','فعالية في خطة السنة',A.status==='approved'?'الخطة معتمدة':R.length?'مسودة':''),
      stat(Tt.all?money(Tt.all):'—','الميزانية التقديرية',A.status==='approved'?'معتمدة':'')),
    sec('الفعاليات القادمة',(up.length||(calUp&&calUp.length))?h('ul',{class:'clist'},...(up.length?up.map(e=>h('li',null,h('b',null,e.name||'فعالية'),h('span',null,arDate(e.date)))):calUp.map(r=>h('li',null,h('b',null,r.e.n),h('span',null,arDate(r.e.d)))))):empty('تظهر هنا الفعاليات بعد اعتماد الخطة السنوية.'),
      h('a',{class:'btn ghost',href:'#cal',style:'align-self:flex-start'},'التقويم كاملاً')),
    sec('تواصل مع فريق كلتشر بلد',h('p',{class:'muted',style:'margin:0'},'لأي سؤال أو طلب تعديل، تواصلوا مع مدير حسابكم مباشرة.'),
      wa?h('a',{class:'btn primary',href:'https://wa.me/'+String(wa).replace(/\D/g,'')+'?text='+encodeURIComponent('مرحباً فريق كلتشر بلد، معكم '+nameOf()+' من بوابة أثر.'),target:'_blank',rel:'noopener',style:'align-self:flex-start'},'راسلونا على واتساب'):null)].filter(Boolean));
}

/* ---------- بانتظار اعتمادكم ---------- */
let apBusy=false;
function renderInbox(){
  const box=$('#cInbox'); if(!box||$('#v-inbox').hidden) return;
  if(box.contains(document.activeElement)&&document.activeElement.tagName==='INPUT') return;
  const L=pending(), todo=L.filter(x=>!x.done), done=L.filter(x=>x.done);
  const T=S.targets||{}, B=tr(baselines)||{};
  const card=x=>{
    const kids=[h('div',{class:'row',style:'justify-content:space-between'},h('div',null,h('h3',{style:'margin:0'},x.n),h('p',{class:'small muted',style:'margin:2px 0 0'},x.d)),h('span',{class:'chip warn'},'بانتظار اعتمادكم'))];
    if(x.inline){
      const tbl=L2=>h('div',{class:'tblw'},h('table',null,h('thead',null,h('tr',null,h('th',null,'المؤشر'),h('th',null,'نقطة البداية'),h('th',null,'المستهدف'))),
        h('tbody',null,...L2.map(k=>h('tr',null,h('td',null,k.n),h('td',{class:'n'},B[k.c]!=null?fmt(B[k.c],1):'—'),h('td',{class:'n'},h('b',null,fmt(T[k.c].v,1)+' '+(k.u||'')))))) ));
      const e1=EXEC.filter(k=>T[k.c]), o1=OPS.filter(k=>T[k.c]);
      kids.push(h('h4',{class:'csub'},'مؤشرات الثقافة والتواصل'),tbl(e1));
      if(o1.length) kids.push(h('details',{class:'cmore'},h('summary',null,'المؤشرات التشغيلية ('+o1.length+')'),tbl(o1)));
      const nm=h('input',{type:'text',placeholder:'الاسم',maxlength:80,required:true}), ti=h('input',{type:'text',placeholder:'المنصب',maxlength:80});
      const f=h('form',{class:'capf'},h('label',{class:'f'},'اسم المعتمِد',nm),h('label',{class:'f'},'المنصب',ti),h('button',{class:'btn primary',type:'submit'},'اعتماد المستهدفات'));
      f.addEventListener('submit',async e=>{ e.preventDefault(); if(apBusy) return; if(!apDb) return toast('تعذّر الحفظ، أعد تحميل الصفحة');
        apBusy=true; try{ await apDb.doc('config/approvals').set({...AP,targets:{by:nm.value.trim(),title:ti.value.trim(),date:todayISO(),sig:sigT(T)}}); toast('شكراً، اعتُمدت المستهدفات'); }catch(err){ writeFail(err); } apBusy=false; });
      kids.push(h('p',{class:'small muted',style:'margin:0'},'باعتمادكم توافقون على هذه المستهدفات أساساً لقياس البرنامج خلال السنة. يمكنكم الاطلاع على التفاصيل في ',h('a',{href:x.href},'صفحة المؤشرات'),'.'),f);
    } else kids.push(h('a',{class:'btn primary',href:x.href,style:'align-self:flex-start'},x.act+' ←'));
    return h('div',{class:'panel capc'},...kids); };
  box.replaceChildren(...[
    h('div',null,h('h1',null,'بانتظار اعتمادكم'),h('p',{class:'lead'},'كل ما يحتاج موافقتكم في مكان واحد. بعد اعتماد أي بند يُبلَّغ فريق كلتشر بلد تلقائياً ويبدأ العمل عليه.')),
    ...(todo.length?todo.map(card):[h('div',{class:'panel cok'},h('b',null,'✓ لا يوجد ما ينتظر اعتمادكم الآن'),h('span',{class:'muted'},'سنُظهر هنا أي بند جديد يحتاج موافقتكم.'))]),
    done.length?sec('اعتُمد سابقاً',h('ul',{class:'clist'},...done.map(x=>h('li',null,h('b',null,'✓ '+x.n),h('span',null,[x.done.by,x.done.title].filter(Boolean).join('، ')+(x.done.date?' · '+arDate(x.done.date):'')))))):null].filter(Boolean));
}

/* ---------- خلاصة الدراسة المعيارية (no competitor names, figures or sources) ---------- */
function redact(t){
  const p=prof(), st=S.study||{}, names=new Set();
  CLEVELS.forEach(([l])=>((p.comp||{})[l]||[]).forEach(n=>n&&names.add(String(n).trim())));
  Object.values(st.kpiRefs||{}).forEach(x=>x&&x.comp&&names.add(String(x.comp).trim()));
  let s=String(t||'');
  [...names].filter(n=>n.length>1).sort((a,b)=>b.length-a.length).forEach(n=>{ s=s.split(n).join('إحدى الجهات المقارنة'); const re=new RegExp(n.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),'gi'); s=s.replace(re,'إحدى الجهات المقارنة'); });
  return s.replace(/https?:\/\/\S+/g,'').trim();
}
let stK='';
window.__cStudy=function(){
  const box=$('#stBody'); if(!box||$('#v-study').hidden) return;
  const p=prof(), st=S.study||{}, syn=st.synth||{}, key=CBX.cid+'|'+(st.v||0)+'|'+JSON.stringify(st.approved||0)+'|'+JSON.stringify(syn).length;
  if(stK===key&&box.childElementCount) return; stK=key;
  const cnt=CLEVELS.map(([l,ln])=>[ln,((p.comp||{})[l]||[]).length]);
  const para=(t,v)=>v&&String(v).trim()?h('div',{class:'csyn'},h('h3',null,t),...redact(v).split(/\n+/).filter(Boolean).map(x=>h('p',null,x.replace(/^[-•·]\s*/,'')))):null;
  const parts=[para('الأنماط المشتركة لدى الجهات المقارنة',syn.patterns),para('الفرص أمام '+nameOf(),syn.opps),para('أثرها على المؤشرات والمستهدفات',syn.kpiImpl)].filter(Boolean);
  box.replaceChildren(
    sec('كيف أعددنا الدراسة',h('p',{style:'margin:0'},'قارنّا ممارسات التواصل الداخلي والثقافة لدى جهات تقدم الخدمة نفسها وبحجم مماثل أو أكبر، على ثلاثة مستويات، ومعها المراجع الدولية المنشورة (مثل Gallup وEdelman وGartner). ثم اخترنا لكل مؤشر المرجع الأعلى بين المعيار الدولي وأفضل جهة مقارنة، وبنينا عليه المستهدف.'),
      h('div',{class:'cstats'},...cnt.map(([ln,n])=>stat(n||'—','جهة مقارنة على المستوى ال'+ln)),stat(st.approved?'معتمدة':'قيد الإعداد','حالة الدراسة',st.approved&&st.approved.date?arDate(st.approved.date):''))),
    st.approved&&parts.length?sec('خلاصة الدراسة',...parts):sec('خلاصة الدراسة',empty(st.approved?'تُضاف الخلاصة قريباً.':'تظهر خلاصة الدراسة هنا بعد اعتمادها من فريق كلتشر بلد.')),
    h('p',{class:'small muted'},'أسماء الجهات المقارنة وأرقامها ومصادرها التفصيلية محفوظة لدى فريق كلتشر بلد، ويمكن مناقشتها في الاجتماع الدوري.'));
};

/* ---------- التقارير الربعية ---------- */
let rpQ=null;
function renderReports(){
  const box=$('#cReports'); if(!box||$('#v-reports').hidden) return;
  const R=tr(anRows)||[], ev=Object.values(S.events||{}).filter(Boolean);
  const years=[...new Set([...R.map(r=>r.e.d.slice(0,4)),...ev.map(e=>(e.date||'').slice(0,4)).filter(Boolean),todayISO().slice(0,4)])].sort();
  const nowQ=todayISO().slice(0,4)+'-Q'+(Math.floor((+todayISO().slice(5,7)-1)/3)+1);
  const QS=years.flatMap(y=>[1,2,3,4].map(q=>y+'-Q'+q)).filter(k=>k<=nowQ||R.some(r=>qOf(r.e.d)===k));
  if(!rpQ||!QS.includes(rpQ)) rpQ=QS.includes(nowQ)?nowQ:QS[QS.length-1];
  const sel=h('select',{onchange:e=>{ rpQ=e.target.value; renderReports(); }},...QS.map(k=>h('option',{value:k,selected:k===rpQ},qName(k))));
  box.replaceChildren(
    h('div',null,h('h1',null,'التقارير'),h('p',{class:'lead'},'تقرير لكل ربع يلخّص المؤشرات والفعاليات والميزانية. احفظوه PDF وشاركوه مع الإدارة.')),
    h('div',{class:'panel row noprint'},h('label',{class:'f',style:'flex-direction:row;align-items:center;gap:10px'},'الربع',sel),
      h('button',{class:'btn primary',type:'button',onclick:()=>{ document.body.classList.add('cprint'); setTimeout(()=>{ window.print(); setTimeout(()=>document.body.classList.remove('cprint'),400); },50); }},'تنزيل التقرير (PDF)')),
    reportDoc(rpQ));
}
const qOf=d=>d?d.slice(0,4)+'-Q'+(Math.floor((+d.slice(5,7)-1)/3)+1):'';
const qName=k=>['الربع الأول','الربع الثاني','الربع الثالث','الربع الرابع'][+k.slice(-1)-1]+' '+k.slice(0,4);
function reportDoc(k){
  const T=S.targets||{}, B=tr(baselines)||{}, V=tr(kpiNow)||{}, dg=tr(()=>window.__diagBaseline&&window.__diagBaseline());
  const R=tr(anRows)||[], Tt=tr(()=>anTotals(R))||{}, A=tr(anS)||{}, qi=+k.slice(-1)-1, y=k.slice(0,4);
  const ev=Object.values(S.events||{}).filter(e=>e&&qOf(e.date)===k).sort((a,b)=>(a.date||'').localeCompare(b.date||''));
  const plan=R.filter(r=>qOf(r.e.d)===k), nextK=qi===3?(+y+1)+'-Q1':y+'-Q'+(qi+2), nextP=R.filter(r=>qOf(r.e.d)===nextK).slice(0,6);
  const kp=[...EXEC,...OPS].filter(x=>T[x.c]||V[x.c]!=null);
  const logo=(document.querySelector('img.lg-ink')||{}).src||'';
  const qBud=Tt.q&&y===(R[0]&&R[0].e.d.slice(0,4))?Tt.q[qi]:null;
  return h('div',{id:'rpDoc',class:'panel rpdoc'},
    h('div',{class:'rphead'},logo?h('img',{src:logo,alt:'Culture Build'}):null,h('div',null,h('b',null,'تقرير الأثر الربعي'),h('span',null,nameOf()+' · '+qName(k)))),
    h('div',{class:'cstats'},stat(dg?fmt(dg.idx,0):'—','مؤشر الثقافة (خط الأساس)'),stat(ev.length,'فعالية مسجّلة في الربع'),stat(plan.length,'فعالية مخططة في الربع'),stat(qBud!=null?money(qBud):'—','ميزانية الربع التقديرية',A.status==='approved'?'من الخطة المعتمدة':'')),
    h('h3',null,'1. المؤشرات والمستهدفات'),
    kp.length?h('div',{class:'tblw'},h('table',null,h('thead',null,h('tr',null,...['المؤشر','نقطة البداية','الوضع الحالي','المستهدف'].map(x=>h('th',null,x)))),
      h('tbody',null,...kp.map(x=>h('tr',null,h('td',null,x.n),h('td',{class:'n'},B[x.c]!=null?fmt(B[x.c],1):'—'),h('td',{class:'n'},V[x.c]!=null?h('b',null,fmt(V[x.c],1)):'—'),h('td',{class:'n'},T[x.c]?fmt(T[x.c].v,1)+' '+(x.u||''):'—')))))):empty('تُضاف المؤشرات بعد اعتماد المستهدفات.'),
    h('h3',null,'2. فعاليات الربع'),
    ev.length?h('ul',{class:'clist'},...ev.map(e=>h('li',null,h('b',null,e.name||'فعالية'),h('span',null,arDate(e.date))))):(plan.length?h('ul',{class:'clist'},...plan.map(r=>h('li',null,h('b',null,r.e.n),h('span',null,arDate(r.e.d)+' · مخططة')))):empty('لا توجد فعاليات في هذا الربع.')),
    h('h3',null,'3. الربع القادم'),
    nextP.length?h('ul',{class:'clist'},...nextP.map(r=>h('li',null,h('b',null,r.e.n),h('span',null,arDate(r.e.d))))):empty('تُحدَّد فعاليات الربع القادم في الخطة السنوية.'),
    h('p',{class:'small muted rpfoot'},'أُعدّ هذا التقرير من منصة أثر – كلتشر بلد بتاريخ '+arDate(todayISO())+'.'));
}

/* ---------- المؤشرات والمستهدفات (client view: no competitor figures, no editing) ---------- */
function renderTargetsC(){
  const box=$('#cTargets'); if(!box||$('#v-targets').hidden) return;
  const T=S.targets||{}, B=tr(baselines)||{}, V=tr(kpiNow)||{}, a=AP.targets, ok=a&&a.sig===sigT(T), nT=Object.keys(T).length;
  const tbl=(title,L)=>{ const rows=L.filter(k=>T[k.c]); return rows.length?sec(title,h('div',{class:'tblw'},h('table',null,
    h('thead',null,h('tr',null,...['المؤشر','نقطة البداية','الوضع الحالي','المستهدف','كيف حُدّد المستهدف'].map(x=>h('th',null,x)))),
    h('tbody',null,...rows.map(k=>h('tr',null,h('td',null,h('b',null,k.n),h('div',{class:'small muted'},k.u||'')),h('td',{class:'n'},B[k.c]!=null?fmt(B[k.c],1):'—'),
      h('td',{class:'n'},V[k.c]!=null?fmt(V[k.c],1):'—'),h('td',{class:'n'},h('b',null,fmt(T[k.c].v,1))),h('td',{class:'small'},redact(T[k.c].how||'')))))))):null; };
  box.replaceChildren(...[
    h('div',null,h('h1',null,'المؤشرات والمستهدفات'),h('p',{class:'lead'},'لكل مؤشر نقطة بداية من التشخيص، ومستهدف مبني على أفضل المراجع الدولية وأفضل الممارسات المقارنة، ويتحدّث الوضع الحالي تلقائياً مع كل قياس.')),
    nT?h('div',{class:'panel '+(ok?'cok':'capc'),style:'flex-direction:row;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px'},
      ok?h('span',null,h('b',null,'✓ معتمدة منكم'),' · '+[a.by,a.title].filter(Boolean).join('، ')+' · '+arDate(a.date)):h('b',null,'المستهدفات بانتظار اعتمادكم'),
      ok?null:h('a',{class:'btn primary',href:'#inbox'},'اعتماد المستهدفات ←')):sec(null,empty('تظهر المستهدفات هنا بعد التشخيص وإعدادها من فريق كلتشر بلد.')),
    tbl('مؤشرات الثقافة والتواصل',EXEC), tbl('المؤشرات التشغيلية',OPS)].filter(Boolean));
}

/* ---------- paint ---------- */
function paint(){
  apStart();
  const t=(location.hash||'#my').slice(1);
  if(t==='my') tr(renderMy); if(t==='inbox') tr(renderInbox); if(t==='reports') tr(renderReports); if(t==='targets') tr(renderTargetsC);
  paintBadge();
  const b=$('#brandClient'); if(b&&window.__CPREVIEW&&!$('.cprev')) b.after(h('span',{class:'cprev'},'معاينة الفريق: هكذا يرى العميل البوابة'));
}
let pr=0; window.__cRender=()=>{ if(pr) return; pr=requestAnimationFrame(()=>{ pr=0; paint(); }); };
if(!location.hash||location.hash==='#start'||location.hash==='#home') history.replaceState(null,'','#my');
})();
