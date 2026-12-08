/* v67 أفكار 6 ديسمبر: حاسبة العائد بالريال · روابط منسقي الإدارات وترتيب الإدارات · النبض حسب الإدارة.
   Adds only. Builds on v65 (weekly pulse) and the governance coordinators list. */
(function(){
  'use strict';
  const $=(q,r)=>(r||document).querySelector(q), $$=(q,r)=>[...(r||document).querySelectorAll(q)];
  const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const T=f=>{ try{ return f(); }catch(e){ return null; } };
  const U=()=>window.__ux||{};
  const isPortal=()=>document.body.classList.contains('portal')||!!window.__PORTAL||!!window.__CLIENT_APP;
  const DAY=864e5, now=()=>Date.now();
  const rid=n=>[...crypto.getRandomValues(new Uint8Array(n||20))].map(x=>'abcdefghijklmnopqrstuvwxyz0123456789'[x%36]).join('');
  const pd=s=>{ const m=String(s||'').match(/^(\d{4})-(\d{2})-(\d{2})/); return m?Date.UTC(+m[1],+m[2]-1,+m[3]):NaN; };
  const mean=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:null;
  const sunday=t=>{ const x=(t==null?now():t)+3*36e5, d=new Date(x); return new Date(x-d.getUTCDay()*DAY).toISOString().slice(0,10); };
  const sar=v=>v==null||!isFinite(v)?'—':Math.round(v).toLocaleString('en-US')+' ريال';
  const num=v=>{ const s=String(v==null?'':v).replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[,،\s]/g,'').replace('٫','.'); if(s==='') return null; const n=+s; return isFinite(n)?n:null; };
  const toast=m=>{ let t=$('#fxToast'); if(!t){ t=document.createElement('div'); t.id='fxToast'; t.setAttribute('role','status'); document.body.append(t); } t.textContent=m; t.classList.add('on'); clearTimeout(t._h); t._h=setTimeout(()=>t.classList.remove('on'),2600); };
  let raw=null; (async()=>{ try{ raw=window.claude&&await window.claude.use('db'); }catch(e){ raw=null; } kick(); })();
  const P=cid=>(cid||'demo')==='demo'?'':'clients/'+cid+'/';
  const cidNow=()=>T(()=>window.CBX.cid)||'demo';
  async function coll(path){ if(!raw) return []; const s=await raw.collection(path).get(); return s.docs.map(d=>({id:d.id,...d.data()})); }
  async function doc(path){ if(!raw) return {}; const s=await raw.doc(path).get(); return (s.exists?s.data():{})||{}; }
  const WQ=[['a1','الانتماء'],['a2','الوضوح'],['a3','الثقة']];
  const sc=v=>(v-1)/4*100;
  const deptsOf=g=>[...new Set((g.depts||[]).map(d=>String(d.dept||'').trim()).filter(Boolean))];
  const qrSvg=t=>{ const q=window.qrcode(0,'M'); q.addData(t); q.make(); return q.createSvgTag({cellSize:3,margin:1,scalable:true}).replace('<svg ','<svg class="fx-qr" role="img" aria-label="رمز QR" '); };

  /* ================= 1) النبض حسب الإدارة ================= */
  let dSig='';
  async function syncPulseDepts(cid,g){ /* the public pulse page lists the client's departments */
    if(isPortal()||!raw) return; const cfg=await doc(P(cid)+'config/wpulse'); if(!cfg.tok) return;
    const w=await doc('wp/'+cfg.tok), D=deptsOf(g);
    if(JSON.stringify(w.depts||[])!==JSON.stringify(D)&&w.cid) T(()=>raw.doc('wp/'+cfg.tok).update({depts:D}));
  }
  async function paintDepts(){
    const v=$('#v-dash'); if(!v||v.hidden) return; const wp=$('.fx-wp',v); if(!wp) return;
    const cid=cidNow(), g=T(()=>U().gov())||{}, D=deptsOf(g);
    const rows=await coll(P(cid)+'wpulse'), att=await coll(P(cid)+'deptatt'), E=await coll(P(cid)+'events'), links=await doc(P(cid)+'config/coordlinks');
    syncPulseDepts(cid,g);
    const sig=cid+'|'+rows.length+'|'+JSON.stringify(att.map(a=>[a.id,a.attended,a.invited]))+'|'+D.join(',')+'|'+isPortal()+'|'+Object.keys(links).length;
    let box=$('.fx-dp',v); if(box&&sig===dSig&&box.previousElementSibling===wp) return; dSig=sig;
    if(!box){ box=document.createElement('section'); box.className='panel fx-dp'; }
    if(box.previousElementSibling!==wp) wp.after(box);
    const from=sunday(now()-21*DAY), recent=rows.filter(r=>(r.wk||'')>=from);
    const by={}; recent.forEach(r=>{ if(!r.dept) return; (by[r.dept]=by[r.dept]||[]).push(r); });
    const evD=Object.fromEntries(E.map(e=>[e.id,pd(e.date)])), t0=now()-120*DAY, A={};
    att.forEach(a=>{ if(!(evD[a.eid]>=t0)) return; const r=A[a.dept]=A[a.dept]||{inv:0,att:0}; r.inv+=+a.invited||0; r.att+=+a.attended||0; });
    const all=[...new Set([...D,...Object.keys(by),...Object.keys(A)])];
    const L=all.map(d=>{ const R=by[d]||[], ok=R.length>=5; const q=WQ.map(([k])=>ok?sc(mean(R.map(r=>+r[k]).filter(x=>x>=1))):null);
      return {d,n:R.length,ok,q,idx:ok?mean(q):null,rate:A[d]&&A[d].inv?A[d].att/A[d].inv*100:null}; })
      .sort((a,b)=>((b.rate??-1)-(a.rate??-1))||((b.idx??-1)-(a.idx??-1))||(b.n-a.n));
    const cell=v=>v==null?'<td class="fx-hm na">—</td>':'<td class="fx-hm" style="--h:'+Math.round(v)+'"><b>'+Math.round(v)+'</b></td>';
    const nDeptAnswers=recent.filter(r=>r.dept).length, hidden=L.filter(x=>x.n>0&&!x.ok).length;
    const medal=n=>n===0?'🥇':n===1?'🥈':n===2?'🥉':String(n+1);
    box.innerHTML='<div class="fx-dphead"><div><h2>الإدارات: النبض والحضور</h2><p class="small muted">النبض من سؤال «إدارتك» الاختياري في رابط نبض الأسبوع (آخر 4 أسابيع). الحضور يسجّله منسق كل إدارة من رابطه الخاص. لا يظهر نبض إدارة أجاب منها أقل من 5 موظفين.</p></div></div>'
      +(L.length?'<div class="tblw fx-dptbl"><table class="tbl"><thead><tr><th>الترتيب</th><th>الإدارة</th><th>نسبة الحضور</th><th>مؤشر النبض</th>'+WQ.map(w=>'<th>'+w[1]+'</th>').join('')+'<th>إجابات النبض</th></tr></thead><tbody>'
        +L.map((x,i)=>'<tr><td class="n">'+(x.rate!=null||x.idx!=null?medal(i):'—')+'</td><td><b>'+esc(x.d)+'</b>'+(links[x.d]||isPortal()?'':' <small class="muted">بلا رابط منسق</small>')+'</td><td class="n">'+(x.rate==null?'—':Math.round(x.rate)+'%')+'</td>'+cell(x.idx)+x.q.map(cell).join('')+'<td class="n">'+x.n+(x.n&&!x.ok?' <small class="muted">(أقل من 5)</small>':'')+'</td></tr>').join('')
        +'</tbody></table></div>'
        +'<p class="small muted fx-dpnote">'+(nDeptAnswers?nDeptAnswers+' إجابة حدّدت إدارتها في آخر 4 أسابيع'+(hidden?'، و'+hidden+' إدارات لم تبلغ 5 إجابات بعد':'')+'.':'لم تصل إجابات تحدّد إدارتها بعد. يظهر سؤال «إدارتك» في رابط النبض تلقائياً بعد إضافة الإدارات في «الحوكمة».')+'</p>'
        :'<p class="small muted">أضف الإدارات ومنسقيها في صفحة «الحوكمة» لتظهر هنا.</p>');
  }

  /* ================= 2) روابط منسقي الإدارات ================= */
  let gSig='';
  async function paintCoord(){
    const v=$('#v-gov'); if(!v||v.hidden||isPortal()) return;
    const h2=$$('#gvBody h2',v).find(x=>x.textContent.trim()==='منسقو التواصل في الإدارات'); const host=h2&&h2.closest('.panel'); if(!host) return;
    const cid=cidNow(), g=T(()=>U().gov())||{}, L=(g.depts||[]).filter(d=>String(d.dept||'').trim()), links=await doc(P(cid)+'config/coordlinks');
    const sig=cid+'|'+JSON.stringify(L)+'|'+JSON.stringify(links);
    let box=$('.fx-cl',v); if(box&&sig===gSig&&box.previousElementSibling===host) return; gSig=sig;
    if(!box){ box=document.createElement('section'); box.className='panel fx-cl'; }
    if(box.previousElementSibling!==host) host.after(box);
    const row=d=>{ const k=String(d.dept).trim(), tok=links[k], url=tok?location.origin+'/m/'+tok:'';
      const nm=String(d.name||'').trim();
      return '<div class="fx-clrow" data-d="'+esc(k)+'"><div class="fx-clnm"><b>'+esc(k)+'</b><small>'+(nm?esc(nm):'لم يُعيَّن منسق بعد')+'</small></div>'
        +(tok?'<div class="fx-clact"><button type="button" class="btn" data-cl="copy">نسخ الرابط</button><a class="btn primary" target="_blank" rel="noopener" href="'+esc('https://wa.me/?text='+encodeURIComponent('مرحباً'+(nm?' '+nm.split(/[،,(]/)[0]:'')+'، هذا رابطك الخاص كمنسق التواصل في '+k+': فعاليات الشهر لتنقلها لفريقك، وتسجيل حضور إدارتك، وترتيب الإدارات.\n'+url))+'">أرسل للمنسق</a><button type="button" class="btn fx-quiet" data-cl="stop">إيقاف</button></div>'
          :'<div class="fx-clact"><button type="button" class="btn primary" data-cl="make">أنشئ رابط المنسق</button></div>')+'</div>'; };
    box.innerHTML='<h2>روابط منسقي الإدارات</h2><p class="small muted">لكل منسق رابط خاص يفتحه من جواله دون تسجيل دخول: يرى فعاليات الشهرين القادمين ويرسلها لفريقه بالواتساب، ويسجّل حضور إدارته بعد كل فعالية، ويرى ترتيب الإدارات. تظهر النتائج في «اللوحات».</p>'
      +(L.length?'<div class="fx-cllist">'+L.map(row).join('')+'</div>'+(L.length>1&&L.some(d=>!links[String(d.dept).trim()])?'<div class="row"><button type="button" class="btn" data-cl="all">أنشئ روابط كل الإدارات</button></div>':'')
        :'<p class="small muted">أضف الإدارات في الجدول أعلاه واحفظ الحوكمة، ثم أنشئ رابطاً لكل منسق.</p>');
  }
  document.addEventListener('click',async e=>{
    const b=e.target.closest('[data-cl]'); if(!b) return; const a=b.dataset.cl, r=b.closest('.fx-clrow'), cid=cidNow();
    if(!raw){ toast('قاعدة البيانات غير متاحة'); return; }
    const links=await doc(P(cid)+'config/coordlinks'), g=T(()=>U().gov())||{};
    const mk=async k=>{ const d=(g.depts||[]).find(x=>String(x.dept||'').trim()===k)||{}; const t=rid(22);
      await raw.doc('mc/'+t).set({cid,dept:k,name:String(d.name||'').trim(),active:true,created:new Date().toISOString()}); links[k]=t; };
    try{
      if(a==='make'&&r){ b.disabled=true; await mk(r.dataset.d); await raw.doc(P(cid)+'config/coordlinks').set(links); toast('أُنشئ رابط المنسق'); }
      if(a==='all'){ b.disabled=true; for(const d of deptsOf(g)) if(!links[d]) await mk(d); await raw.doc(P(cid)+'config/coordlinks').set(links); toast('أُنشئت الروابط'); }
      if(a==='copy'&&r&&links[r.dataset.d]){ const u=location.origin+'/m/'+links[r.dataset.d]; try{ await navigator.clipboard.writeText(u); toast('نُسخ الرابط'); }catch(err){ prompt('انسخ الرابط',u); } }
      if(a==='stop'&&r&&links[r.dataset.d]){ if(!confirm('إيقاف رابط منسق «'+r.dataset.d+'»؟ تبقى البيانات التي سجّلها محفوظة.')) return;
        await raw.doc('mc/'+links[r.dataset.d]).update({active:false}); delete links[r.dataset.d]; await raw.doc(P(cid)+'config/coordlinks').set(links); toast('أُوقف الرابط'); }
    }catch(err){ toast('تعذّر الحفظ. تحقق من الاتصال وحاول مجدداً.'); }
    gSig=''; dSig=''; paintCoord();
  });

  /* ================= 3) حاسبة العائد بالريال ================= */
  const F=[ // key, label, hint, default
    ['hc','عدد الموظفين','من بيانات العميل',null],
    ['sal','متوسط الراتب الشهري (ريال)','شامل البدلات',null],
    ['to','نسبة الدوران السنوية %','الاستقالات ÷ متوسط عدد الموظفين',12],
    ['rc','تكلفة استبدال الموظف % من راتبه السنوي','Gallup: من 40% للوظائف الأمامية إلى 200% للقيادات',40],
    ['ti','انخفاض الدوران المنسوب للبرنامج %','تقدير متحفظ',10],
    ['ab','أيام الغياب للموظف سنوياً','',5],
    ['ai','انخفاض الغياب المنسوب للبرنامج %','تقدير متحفظ',10],
    ['kw','نسبة الموظفين المكتبيين %','من يبحثون عن المعلومات يومياً',60],
    ['hs','ساعات موفّرة أسبوعياً لكل موظف مكتبي','McKinsey: 8.8 ساعات أسبوعياً في البحث عن المعلومات',0.5],
    ['cost','تكلفة البرنامج السنوية (ريال)','من «الخطة والميزانية» إن وُجدت',null]];
  let rCid=null, rSave=null, rSig='';
  window.__fxRoi=v=>calc(v);
  function calc(v){
    const hc=v.hc, ann=v.sal!=null?v.sal*12:null, day=ann!=null?ann/240:null, hour=ann!=null?ann/(46*40):null, pc=x=>x==null?null:x/100;
    const ok=x=>x!=null&&isFinite(x);
    const s1=[hc,ann,v.to,v.rc,v.ti].every(ok)?hc*pc(v.to)*pc(v.ti)*ann*pc(v.rc):null;
    const s2=[hc,v.ab,v.ai,day].every(ok)?hc*v.ab*pc(v.ai)*day:null;
    const s3=[hc,v.kw,v.hs,hour].every(ok)?hc*pc(v.kw)*v.hs*46*hour:null;
    const parts=[s1,s2,s3].filter(ok), tot=parts.length?parts.reduce((a,b)=>a+b,0):null;
    const roi=ok(tot)&&v.cost>0?(tot-v.cost)/v.cost*100:null, pay=ok(tot)&&tot>0&&v.cost>0?v.cost/(tot/12):null;
    return {s1,s2,s3,tot,roi,pay,left:hc!=null&&ok(v.to)&&ok(v.ti)?hc*pc(v.to)*pc(v.ti):null};
  }
  function readForm(box){ const v={}; F.forEach(([k])=>{ const el=$('[data-roi="'+k+'"]',box); v[k]=el?num(el.value):null; }); return v; }
  function paintResult(box){
    const v=readForm(box), r=calc(v), set=(k,t)=>{ const el=$('[data-out="'+k+'"]',box); if(el) el.textContent=t; };
    set('s1',sar(r.s1)); set('s2',sar(r.s2)); set('s3',sar(r.s3)); set('tot',sar(r.tot));
    set('roi',r.roi==null?'—':(r.roi>=0?'+':'')+Math.round(r.roi)+'%'); set('pay',r.pay==null?'—':(r.pay<1?'أقل من شهر':Math.round(r.pay*10)/10+' شهر'));
    set('left',r.left==null?'':'≈ '+(Math.round(r.left*10)/10)+' استقالة أقل في السنة');
    const miss=!v.hc||!v.sal; const m=$('.fx-roimiss',box); if(m) m.hidden=!miss;
    return v;
  }
  async function paintRoi(){
    const v=$('#v-dash'); if(!v||v.hidden||isPortal()) { return; }
    const anchor=$('.fx-dp',v)||$('.fx-wp',v); if(!anchor) return;
    const cid=cidNow(); let box=$('.fx-roi',v);
    const saved=await doc(P(cid)+'config/roi'), pf=T(()=>U().prof())||{}, bud=T(()=>U().budget());
    const sig=cid+'|'+JSON.stringify(saved)+'|'+pf.headcount+'|'+bud;
    /* re-render when the data arrives or changes elsewhere, never while someone is typing in it */
    if(box&&(rCid===cid&&(sig===rSig||box.contains(document.activeElement)))){ if(box.previousElementSibling!==anchor) anchor.after(box); return; }
    rCid=cid; rSig=sig;
    const val=k=>saved[k]!=null?saved[k]:k==='hc'?(num(pf.headcount)):k==='cost'?(bud>0?bud:null):(F.find(f=>f[0]===k)||[])[3];
    const wasOpen=box?$$('details',box).map(d=>d.open):null;
    if(!box){ box=document.createElement('section'); box.className='panel fx-roi'; }
    anchor.after(box);
    const inp=([k,l,hint])=>'<label class="f fx-rf"><span class="t">'+l+'</span><input type="text" inputmode="decimal" data-roi="'+k+'" value="'+esc(val(k)==null?'':val(k))+'"><span class="h">'+esc(hint||'')+'</span></label>';
    box.innerHTML='<div class="fx-wphead"><div><h2>العائد بالريال</h2><p class="small muted">يجيب عن سؤال الإدارة العليا «كم وفّرنا؟». الأرقام تقديرات متحفّظة من افتراضات واضحة يمكنك تعديلها، ولكل افتراض مصدره. لا تظهر هذه البطاقة في تطبيق العميل.</p></div></div>'
      +'<div class="fx-roires"><div class="fx-tile big"><span>العائد السنوي التقديري</span><b data-out="tot">—</b><i data-out="left"></i></div><div class="fx-tile"><span>العائد على الاستثمار</span><b data-out="roi">—</b><i class="muted">(العائد − التكلفة) ÷ التكلفة</i></div><div class="fx-tile"><span>استرداد التكلفة خلال</span><b data-out="pay">—</b><i class="muted">التكلفة ÷ العائد الشهري</i></div></div>'
      +'<p class="fx-roimiss small" hidden>أدخل عدد الموظفين ومتوسط الراتب ليظهر الحساب.</p>'
      +'<div class="fx-roiparts">'
        +'<details class="fx-part"><summary><b>تجنّب تكلفة الاستقالات</b><span data-out="s1">—</span></summary><p>الموظفون × نسبة الدوران × الانخفاض المنسوب للبرنامج × الراتب السنوي × تكلفة الاستبدال.</p><p class="small muted">المصادر: تكلفة الاستبدال من نصف إلى ضعفي الراتب السنوي (<a href="https://www.gallup.com/workplace/247391/employee-turnover-costs-companies.aspx" target="_blank" rel="noopener">Gallup 2019</a>)، و50% إلى 200% حسب المستوى (SHRM 2025). الفرق الأعلى ارتباطاً أقل دوراناً بنسبة 21% إلى 51% (<a href="https://www.gallup.com/workplace/321725/gallup-q12-meta-analysis-2024.aspx" target="_blank" rel="noopener">Gallup Q12 Meta-Analysis 2024</a>)، ونفترض نسبة أقل بكثير.</p></details>'
        +'<details class="fx-part"><summary><b>أيام غياب أقل</b><span data-out="s2">—</span></summary><p>الموظفون × أيام الغياب × الانخفاض المنسوب للبرنامج × تكلفة اليوم (الراتب السنوي ÷ 240 يوم عمل).</p><p class="small muted">المصدر: الفرق الأعلى ارتباطاً أقل غياباً بنسبة 78% (<a href="https://www.gallup.com/workplace/321725/gallup-q12-meta-analysis-2024.aspx" target="_blank" rel="noopener">Gallup Q12 Meta-Analysis 2024</a>)، ونفترض 10% فقط.</p></details>'
        +'<details class="fx-part"><summary><b>وقت أقل في البحث عن المعلومات</b><span data-out="s3">—</span></summary><p>الموظفون المكتبيون × الساعات الموفّرة أسبوعياً × 46 أسبوع عمل × تكلفة الساعة (الراتب السنوي ÷ 1,840 ساعة).</p><p class="small muted">المصدر: الموظف المكتبي يقضي نحو 19% من أسبوعه (8.8 ساعات) في البحث عن المعلومات، ويمكن توفير 30% إلى 35% منها بتواصل داخلي أفضل (<a href="https://www.mckinsey.com/capabilities/people-and-organizational-performance/our-insights/the-social-economy" target="_blank" rel="noopener">McKinsey Global Institute 2012</a>)، ونفترض نصف ساعة فقط.</p></details>'
      +'</div>'
      +'<details class="fx-part fx-assume"'+(val('hc')&&val('sal')?'':' open')+'><summary><b>الافتراضات</b><span class="muted small">عدّلها لتناسب العميل، وتُحفظ تلقائياً</span></summary><div class="fgrid">'+F.map(inp).join('')+'</div></details>';
    if(wasOpen) $$('details',box).forEach((d,i)=>{ if(wasOpen[i]) d.open=true; });
    paintResult(box);
  }
  document.addEventListener('input',e=>{ const el=e.target.closest('[data-roi]'); if(!el) return; const box=el.closest('.fx-roi'); const v=paintResult(box); const cid=cidNow();
    clearTimeout(rSave); rSave=setTimeout(()=>{ if(!raw) return; const d={...v,updated:new Date().toISOString()}; rSig=cid+'|'+JSON.stringify(d)+'|'+(T(()=>U().prof())||{}).headcount+'|'+T(()=>U().budget()); raw.doc(P(cid)+'config/roi').set(d).catch(()=>toast('تعذّر حفظ الافتراضات')); },700); });

  /* ---------- scheduler ---------- */
  let q=false;
  function scan(){ paintDepts().catch(()=>{}); paintCoord().catch(()=>{}); paintRoi().catch(()=>{}); }
  function kick(){ if(q) return; q=true; requestAnimationFrame(()=>{ q=false; scan(); }); }
  new MutationObserver(m=>{ if(m.every(x=>x.target.closest&&x.target.closest('.fx-dp,.fx-cl,.fx-roi,#fxToast'))) return; kick(); }).observe(document.documentElement,{childList:true,subtree:true});
  setInterval(kick,6000);
  if(window.CBX&&window.CBX.onSwitch) window.CBX.onSwitch(()=>{ rCid=null; dSig=''; gSig=''; kick(); });
  window.addEventListener('hashchange',kick);
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',kick); else kick();
})();
