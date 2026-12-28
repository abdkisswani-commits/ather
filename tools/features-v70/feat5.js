/* v70 أفكار 23 و24 ديسمبر: قائمة جاهزية الفعالية مع تنبيه الطقس · اختبار الفهم بعد الإعلانات المهمة · قاموس مصطلحات كل عميل · دليل المنسق المصغّر.
   Adds only. Builds on v67 (coordinator links), v69 (clarity checker). */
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
  const ksa=t=>new Date((t==null?now():t)+3*36e5);
  const today=()=>ksa().toISOString().slice(0,10);
  const MON=['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
  const fdate=iso=>{ const t=pd(iso); if(isNaN(t)) return ''; const d=new Date(t); return d.getUTCDate()+' '+MON[d.getUTCMonth()]; };
  const cnt=(n,f)=>n===1?f[0]:n===2?f[1]:n>=3&&n<=10?n+' '+f[2]:n+' '+f[3];
  const days=n=>n===0?'اليوم':n===1?'غداً':n===2?'بعد يومين':n>=3&&n<=10?'بعد '+n+' أيام':'بعد '+n+' يوماً';
  const toast=m=>{ let t=$('#fxToast'); if(!t){ t=document.createElement('div'); t.id='fxToast'; t.setAttribute('role','status'); document.body.append(t); } t.textContent=m; t.classList.add('on'); clearTimeout(t._h); t._h=setTimeout(()=>t.classList.remove('on'),2600); };
  let raw=null, smp=null;
  (async()=>{ try{ raw=window.claude&&await window.claude.use('db'); }catch(e){ raw=null; } try{ smp=window.claude&&await window.claude.use('sample'); }catch(e){ smp=null; } kick(); })();
  const P=cid=>(cid||'demo')==='demo'?'':'clients/'+cid+'/';
  const cidNow=()=>T(()=>window.CBX.cid)||'demo';
  async function coll(path){ if(!raw) return []; const s=await raw.collection(path).get(); return s.docs.map(d=>({id:d.id,...d.data()})); }
  async function doc(path){ if(!raw) return {}; const s=await raw.doc(path).get(); return (s.exists?s.data():{})||{}; }
  const cname=()=>{ const p=T(()=>U().prof())||{}; return String(p.name||'').trim()||'الجهة'; };
  const pubName=()=>/تجريبية/.test(cname())?'':cname();
  const busy=box=>box&&box.contains(document.activeElement)&&/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName);
  const place=(box,ref)=>{ if(box.previousElementSibling!==ref) ref.after(box); };
  const copy=async u=>{ try{ await navigator.clipboard.writeText(u); toast('نُسخ'); }catch(e){ prompt('انسخ',u); } };
  const wa=text=>'https://wa.me/?text='+encodeURIComponent(text);
  const evList=()=>Object.entries(T(()=>U().events())||{}).map(([id,e])=>({id,...(e||{})})).filter(e=>e&&!e.example&&e.name);
  const evName=id=>{ const e=(T(()=>U().events())||{})[id]; return e&&e.name||''; };
  const evPick=(sel,attr,emptyLabel)=>{ const E=evList().sort((a,b)=>String(b.date||'').localeCompare(String(a.date||''))).slice(0,60);
    return '<select '+attr+'>'+(emptyLabel!=null?'<option value="">'+esc(emptyLabel)+'</option>':'')+E.map(e=>'<option value="'+esc(e.id)+'"'+(e.id===sel?' selected':'')+'>'+esc(e.name)+(e.date?' · '+esc(fdate(e.date)):'')+'</option>').join('')+'</select>'; };
  const ev=cls=>{ const b=document.createElement('section'); b.className='panel '+cls; return b; };
  const fail=()=>toast('تعذّر الحفظ. تحقق من الاتصال وحاول مجدداً.');

  /* ============ 1) قاموس مصطلحات كل عميل ============ */
  const splitAv=s=>String(s||'').split(/[،,\n]+/).map(x=>x.trim()).filter(Boolean).slice(0,8);
  let gl={cid:null,items:[]}, glSig='';
  async function glLoad(){ const cid=cidNow(); const d=await doc(P(cid)+'config/glossary'); gl={cid,items:(d.items||[]).filter(x=>x&&x.term)}; return gl.items; }
  /* used by the clarity checker's AI prompt (v69) and by the quiz clarification below */
  window.__fxGloss=()=>{ if(gl.cid!==cidNow()||!gl.items.length) return ''; return '\nمصطلحات الجهة المعتمدة (التزم بها ولا تستخدم الصيغ المرفوضة): '+gl.items.slice(0,30).map(x=>'«'+x.term+'»'+(x.avoid&&x.avoid.length?' بدل '+x.avoid.map(a=>'«'+a+'»').join(' أو '):'')).join('؛ ')+'.'; };
  const glHits=txt=>{ const t=String(txt||''), out=[]; if(gl.cid!==cidNow()) return out; gl.items.forEach(x=>(x.avoid||[]).forEach(a=>{ if(a&&t.includes(a)) out.push({a,term:x.term}); })); return out; };
  async function paintGl(){
    const v=$('#v-events'); if(!v||v.hidden) return; const host=$('.fx-cc',v); if(!host) return;
    let box=$('.fx-gl',v); if(isPortal()){ if(box) box.remove(); return; }
    const cid=cidNow(), items=await glLoad();
    const sig=cid+'|'+JSON.stringify(items);
    if(box&&(sig===glSig||busy(box))){ place(box,host); return; } glSig=sig;
    if(!box) box=ev('fx-gl'); place(box,host);
    box.innerHTML='<div class="fx-wphead"><div><h2>قاموس مصطلحات '+esc(cname())+'</h2><p class="small muted">المصطلحات المعتمدة لدى الجهة والصيغ التي تُتجنب. ينبّه عليها مدقّق الوضوح أعلاه، ويلتزم بها الاقتراح الذكي عند صياغة الرسائل.</p></div><div class="fx-tile"><span>مصطلحات معتمدة</span><b>'+items.length+'</b></div></div>'
      +'<div class="fgrid fx-glform"><label class="f">المصطلح المعتمد<input type="text" data-gf="term" maxlength="60" placeholder="مثال: رأس المال البشري"></label>'
        +'<label class="f">صيغ تُتجنب (افصل بينها بفاصلة)<input type="text" data-gf="avoid" maxlength="200" placeholder="الموارد البشرية، شؤون الموظفين"></label>'
        +'<label class="f">شرح في سطر (اختياري)<input type="text" data-gf="def" maxlength="140"></label>'
        +'<div class="fx-lkgo"><button type="button" class="btn primary" data-gl="add">أضف</button></div></div>'
      +(items.length?'<table class="fx-lkt fx-glt"><thead><tr><th>المعتمد</th><th>يُتجنب</th><th>الشرح</th><th><span class="fx-sr">حذف</span></th></tr></thead><tbody>'
          +items.map(x=>'<tr><td><b>'+esc(x.term)+'</b></td><td>'+((x.avoid||[]).map(a=>'<span class="fx-glav">'+esc(a)+'</span>').join(' ')||'<span class="muted">—</span>')+'</td><td class="small">'+esc(x.def||'')+'</td><td><button type="button" class="fx-nhdel" data-gl="del" data-id="'+esc(x.id)+'" aria-label="حذف '+esc(x.term)+'">حذف</button></td></tr>').join('')
          +'</tbody></table>'
        :'<p class="small muted">لا مصطلحات بعد. أضف أسماء برامج الجهة وقيمها وإداراتها كما تكتبها هي.</p>');
  }
  /* glossary notes inside the clarity checker list (idempotent) */
  function glCheck(){
    const box=$('#v-events .fx-cc'); if(!box) return; const ul=$('[data-cc="list"]',box), ta=$('[data-cf="text"]',box); if(!ul||!ta) return;
    const hits=ta.value.trim()?glHits(ta.value):[], want=hits.map(h=>'استخدم «'+h.term+'» بدل «'+h.a+'» حسب قاموس الجهة.').join('|');
    const cur=$$('.fx-glv',ul).map(li=>li.dataset.t).join('|'); if(cur===want) return;
    $$('.fx-glv',ul).forEach(li=>li.remove());
    hits.forEach(h=>{ const li=document.createElement('li'), t='استخدم «'+h.term+'» بدل «'+h.a+'» حسب قاموس الجهة.'; li.className='no fx-glv'; li.dataset.t=t; li.innerHTML='<span aria-hidden="true">!</span>'+esc(t); ul.append(li); });
  }
  document.addEventListener('input',e=>{ if(e.target.closest('.fx-cc [data-cf="text"]')) glCheck(); });
  document.addEventListener('click',async e=>{
    const b=e.target.closest('[data-gl]'); if(!b) return; const a=b.dataset.gl, pre=P(cidNow());
    if(!raw){ toast('قاعدة البيانات غير متاحة'); return; }
    try{ const d=await doc(pre+'config/glossary'), items=(d.items||[]).filter(x=>x&&x.term);
      if(a==='add'){ const box=b.closest('.fx-gl'), term=$('[data-gf="term"]',box).value.trim(), avoid=splitAv($('[data-gf="avoid"]',box).value).filter(x=>x!==term), def=$('[data-gf="def"]',box).value.trim();
        if(!term){ toast('اكتب المصطلح المعتمد'); return; }
        if(items.some(x=>x.term===term)){ toast('المصطلح موجود في القاموس'); return; }
        await raw.doc(pre+'config/glossary').set({...d,items:[...items,{id:rid(8),term,avoid,def}]}); toast('أُضيف إلى القاموس'); }
      if(a==='del'){ const x=items.find(x=>x.id===b.dataset.id); if(!x||!confirm('حذف «'+x.term+'» من القاموس؟')) return;
        await raw.doc(pre+'config/glossary').set({...d,items:items.filter(y=>y.id!==x.id)}); }
    }catch(err){ fail(); }
    glSig=''; await paintGl(); glCheck();
  });

  /* ============ 2) اختبار الفهم بعد الإعلانات المهمة ============ */
  let qzSig='', qzForm=false, qzAI={};
  const QN=3, ON=3;
  async function paintQz(){
    const v=$('#v-events'); if(!v||v.hidden) return; const host=$('.fx-gl',v); if(!host) return;
    let box=$('.fx-qz',v); if(isPortal()){ if(box) box.remove(); return; }
    const cid=cidNow(), pre=P(cid), cfg=await doc(pre+'config/quiz'), R=await coll(pre+'quiz'), L=(cfg.items||[]).filter(x=>!x.off);
    const sig=cid+'|'+JSON.stringify(cfg)+'|'+JSON.stringify(R)+'|'+qzForm+'|'+JSON.stringify(qzAI)+'|'+evList().length;
    if(box&&(sig===qzSig||busy(box))){ place(box,host); return; } qzSig=sig;
    if(!box) box=ev('fx-qz'); place(box,host);
    const url=t=>location.origin+'/k/'+t;
    const form=!qzForm?'':'<div class="fx-qzform"><div class="fgrid fx-qzhead"><label class="f">عنوان الإعلان<input type="text" data-qf="title" maxlength="90" placeholder="مثال: نظام الحضور المرن الجديد"></label><label class="f">الفعالية المرتبطة (اختياري)'+evPick('','data-qf="eid"','بلا فعالية')+'</label></div>'
      +Array.from({length:QN},(_,i)=>'<fieldset class="fx-qzq"><legend>السؤال '+(i+1)+'</legend><label class="f">نص السؤال<input type="text" data-qf="q'+i+'" maxlength="160"></label>'
        +'<div class="fx-qzo">'+Array.from({length:ON},(_,j)=>'<label class="fx-qzopt"><input type="radio" name="qzc'+i+'" value="'+j+'"'+(j===0?' checked':'')+' aria-label="الخيار '+(j+1)+' هو الصحيح"><input type="text" data-qf="o'+i+'_'+j+'" maxlength="90" placeholder="الخيار '+(j+1)+'"></label>').join('')+'</div>'
        +'<p class="small muted">اختر الدائرة بجانب الإجابة الصحيحة.</p></fieldset>').join('')
      +'<div class="row fx-qzbtn"><button type="button" class="btn primary" data-qz="make">أنشئ رابط الاختبار</button><button type="button" class="btn fx-quiet" data-qz="cancel">إلغاء</button></div></div>';
    const block=l=>{ const rs=R.filter(r=>r.tok===l.tok), n=rs.length, show=n>=5;
      const per=(l.qs||[]).map((q,i)=>{ const ok=rs.filter(r=>Array.isArray(r.ok)&&r.ok[i]).length; return {q,i,p:n?Math.round(ok/n*100):null}; });
      const low=show?per.filter(x=>x.p<70):[];
      return '<div class="fx-lkg"><div class="fx-lkgh"><b>'+esc(l.title||'اختبار فهم')+'</b><small class="muted">'+(n?cnt(n,['إجابة واحدة','إجابتان','إجابات','إجابة']):'لا إجابات بعد')+(l.eid&&evName(l.eid)?' · '+esc(evName(l.eid)):'')+'</small><button type="button" class="fx-nhdel" data-qz="off" data-t="'+esc(l.tok)+'">إيقاف الرابط</button></div>'
        +'<div class="fx-url">'+esc(url(l.tok))+'</div><div class="row fx-aqact"><button type="button" class="btn" data-qz="copy" data-t="'+esc(l.tok)+'">نسخ الرابط</button><a class="btn" target="_blank" rel="noopener" href="'+esc(url(l.tok))+'">فتح الصفحة</a><a class="btn" target="_blank" rel="noopener" href="'+esc(wa('ثلاثة أسئلة سريعة للتأكد أن إعلان «'+(l.title||'')+'» وصل واضحاً (دقيقة واحدة، دون اسم) 👇\n'+url(l.tok)))+'">أرسل للموظفين</a></div>'
        +(show?'<div class="rp-bars fx-qzbars">'+per.map(x=>'<div class="'+(x.p<70?'low':'')+'"><span>'+esc(x.q.q)+'</span><i><em style="width:'+Math.max(2,x.p)+'%"></em></i><b>'+x.p+'%</b></div>').join('')+'</div>'
            +(low.length?low.map(x=>{ const k=l.tok+'_'+x.i, ai=qzAI[k];
                return '<div class="fx-ins fx-qzlow"><p>فهم '+x.p+'% فقط إجابة «'+esc(x.q.q)+'». أرسل توضيحاً قصيراً عن هذه النقطة.</p>'
                  +(ai&&ai.text?'<p class="fx-qzai">'+esc(ai.text)+'</p><div class="row fx-aqact"><button type="button" class="btn" data-qz="ccopy" data-k="'+esc(k)+'">نسخ التوضيح</button><a class="btn primary" target="_blank" rel="noopener" href="'+esc(wa(ai.text))+'">أرسل بالواتساب</a></div>'
                    :'<button type="button" class="btn" data-qz="clar" data-t="'+esc(l.tok)+'" data-i="'+x.i+'"'+(ai&&ai.busy?' disabled':'')+'>'+(ai&&ai.busy?'جارٍ الصياغة…':'اقترح رسالة توضيح')+'</button>')+'</div>'; }).join('')
              :'<p class="small muted fx-qzgood">كل النقاط فُهمت بنسبة 70% أو أكثر.</p>')
          :'<p class="small muted">تظهر نسب الفهم بعد 5 إجابات'+(n?' ('+n+' الآن)':'')+'.</p>')+'</div>'; };
    box.innerHTML='<div class="fx-wphead"><div><h2>اختبار الفهم بعد الإعلانات المهمة</h2><p class="small muted">بعد إعلان مهم (نظام جديد، تغيير في المزايا، هيكل جديد) أرسل رابطاً بثلاثة أسئلة اختيار عن مضمونه، دون أسماء. تعرض المنصة نسبة الفهم لكل نقطة، وإذا قلّت عن 70% تقترح رسالة توضيح عنها. المدقّق أعلاه يعمل قبل الإرسال، وهذا يقيس ما وصل بعده.</p></div>'
      +(qzForm?'':'<div class="fx-acts row"><button type="button" class="btn primary" data-qz="new">اختبار جديد</button></div>')+'</div>'
      +form+(L.length?L.slice().reverse().map(block).join(''):(qzForm?'':'<p class="small muted">لا اختبارات بعد.</p>'));
  }
  document.addEventListener('click',async e=>{
    const b=e.target.closest('[data-qz]'); if(!b||b.tagName==='A') return; const a=b.dataset.qz, cid=cidNow(), pre=P(cid);
    if(a==='copy') return copy(location.origin+'/k/'+b.dataset.t);
    if(a==='ccopy'){ const x=qzAI[b.dataset.k]; if(x&&x.text) copy(x.text); return; }
    if(a==='new'){ qzForm=true; qzSig=''; await paintQz(); const f=$('.fx-qz [data-qf="title"]'); if(f) f.focus(); return; }
    if(a==='cancel'){ qzForm=false; qzSig=''; return paintQz(); }
    if(!raw){ toast('قاعدة البيانات غير متاحة'); return; }
    try{
      const cfg=await doc(pre+'config/quiz'), items=cfg.items||[];
      if(a==='make'){ const box=b.closest('.fx-qz'), g=k=>($('[data-qf="'+k+'"]',box)||{}).value||'';
        const title=g('title').trim(); if(!title){ toast('اكتب عنوان الإعلان'); return; }
        const qs=[]; for(let i=0;i<QN;i++){ const q=g('q'+i).trim(), o=Array.from({length:ON},(_,j)=>g('o'+i+'_'+j).trim()), c=+(($('input[name="qzc'+i+'"]:checked',box)||{}).value||0);
          if(!q&&o.every(x=>!x)) continue;
          if(!q||o.some(x=>!x)){ toast('أكمل السؤال '+(i+1)+' وخياراته الثلاثة'); return; }
          if(new Set(o).size<ON){ toast('خيارات السؤال '+(i+1)+' متكررة'); return; }
          qs.push({q,o,a:c}); }
        if(qs.length<2){ toast('اكتب سؤالين على الأقل'); return; }
        b.disabled=true; const tok=rid(22), eid=g('eid');
        await raw.doc('kq/'+tok).set({cid,eid,title,name:pubName(),qs,active:true,created:new Date().toISOString()});
        await raw.doc(pre+'config/quiz').set({...cfg,items:[...items,{tok,eid,title,qs:qs.map(x=>({q:x.q,right:x.o[x.a]})),at:new Date().toISOString()}]});
        qzForm=false; toast('أُنشئ رابط الاختبار. أرسله للموظفين'); }
      if(a==='off'){ if(!confirm('إيقاف رابط هذا الاختبار؟ تبقى النتائج محفوظة.')) return; await raw.doc('kq/'+b.dataset.t).update({active:false}).catch(()=>{});
        await raw.doc(pre+'config/quiz').set({...cfg,items:items.map(x=>x.tok===b.dataset.t?{...x,off:1}:x)}); }
      if(a==='clar'){ const l=items.find(x=>x.tok===b.dataset.t), i=+b.dataset.i, q=l&&l.qs[i]; if(!q) return; const k=l.tok+'_'+i;
        const fallback='توضيح بخصوص «'+l.title+'»: لاحظنا أن نقطة «'+q.q+'» تحتاج توضيحاً. الصحيح هو: '+q.right+'. لأي استفسار تواصلوا مع فريق التواصل الداخلي.';
        if(!smp){ qzAI[k]={text:fallback}; }
        else { qzAI[k]={busy:true}; qzSig=''; await paintQz();
          try{ const o=await smp.json('أنت محرر تواصل داخلي في جهة سعودية. بعد إعلان «'+l.title+'» أجاب كثير من الموظفين خطأً عن السؤال: «'+q.q+'». الإجابة الصحيحة: «'+q.right+'». اكتب رسالة توضيح قصيرة للموظفين بالعربية الفصحى البسيطة (60 كلمة أو أقل) تشرح هذه النقطة فقط بلطف ودون لوم، وبلا اختلاق أي معلومة أخرى.'+window.__fxGloss()+'\nأعد JSON فقط بالشكل {"text":"الرسالة"}.',{modelTier:'quick'});
            qzAI[k]={text:o&&o.text?String(o.text).slice(0,800):fallback}; }catch(err){ qzAI[k]={text:fallback}; } } }
    }catch(err){ b.disabled=false; fail(); }
    qzSig=''; paintQz();
  });

  /* ============ 3) قائمة جاهزية الفعالية مع تنبيه الطقس ============ */
  const TYPES=[['in','داخلية'],['out','خارجية'],['rem','عن بُعد']];
  const ITEMS={
    all:[['date','تأكيد الموعد والمكان مع الجهة'],['msg','اعتماد رسالة الدعوة'],['inv','إرسال الدعوة والتذكير قبل يوم'],['qr','تجهيز رمز QR لتقييم الحضور'],['own','تحديد مسؤول يوم الفعالية ورقم التواصل']],
    in:[['hall','حجز القاعة وتجهيز الصوت والعرض'],['food','الضيافة'],['print','المطبوعات والهدايا']],
    out:[['permit','التصاريح وموافقة إدارة الموقع'],['vendor','تأكيد المورد (خيام، تجهيزات، إضاءة)'],['safety','الإسعاف وخطة السلامة'],['plan','خطة بديلة للطقس (مكان مغلق أو موعد آخر)'],['move','النقل والمواقف'],['water','المياه والظل والضيافة']],
    rem:[['link','رابط الاجتماع واختباره قبل يوم'],['tech','مسؤول تقني لإدارة الجلسة'],['rec','تسجيل الجلسة ومشاركته بعدها']]};
  const listFor=t=>[...ITEMS.all,...(ITEMS[t]||ITEMS.in)];
  const CITIES={'الرياض':[24.71,46.68],'جدة':[21.54,39.17],'مكة المكرمة':[21.39,39.86],'المدينة المنورة':[24.47,39.61],'الدمام':[26.43,50.10],'الخبر':[26.28,50.21],'الظهران':[26.29,50.11],'الجبيل':[27.01,49.66],'الأحساء':[25.38,49.59],'بريدة':[26.33,43.97],'عنيزة':[26.08,43.99],'حائل':[27.52,41.69],'تبوك':[28.38,36.57],'أبها':[18.22,42.51],'خميس مشيط':[18.31,42.73],'جازان':[16.89,42.55],'نجران':[17.49,44.13],'الطائف':[21.27,40.42],'الباحة':[20.01,41.47],'العلا':[26.61,37.92],'ينبع':[24.09,38.06],'سكاكا':[29.97,40.21],'عرعر':[30.98,41.04],'حفر الباطن':[28.43,45.96],'نيوم':[28.00,35.20]};
  const guessType=e=>/رقمي|افتراضي|عن بعد|عن بُعد|أونلاين|ويبينار/.test((e.mode||'')+' '+(e.type||'')+' '+(e.name||''))?'rem':/رحلة|مخيم|بر[ّ]?ية|مشي|ماراثون|دوري|شاطئ|حديقة|خارجي|كشتة|تخييم|هايكنج|دراجات|صحراء|مزرعة|ملعب/.test((e.name||'')+' '+(e.type||'')+' '+(e.mode||''))?'out':'in';
  const WX={}; /* city|date -> {st:'wait'|'ok'|'err', tmax, rain, wind, dust} */
  async function wxGet(city,date){
    const k=city+'|'+date; if(WX[k]&&(WX[k].st!=='err'||now()-WX[k].t<6e5)) return WX[k];
    const c=CITIES[city]; if(!c) return null; WX[k]={st:'wait',t:now()};
    try{
      const q='latitude='+c[0]+'&longitude='+c[1]+'&timezone=Asia%2FRiyadh&start_date='+date+'&end_date='+date;
      const f=await fetch('https://api.open-meteo.com/v1/forecast?'+q+'&daily=temperature_2m_max,precipitation_sum,precipitation_probability_max,wind_speed_10m_max').then(r=>r.ok?r.json():null);
      const d=f&&f.daily; if(!d||!d.time||!d.time.length) throw 0;
      let dust=null; try{ const a=await fetch('https://air-quality-api.open-meteo.com/v1/air-quality?'+q+'&hourly=dust').then(r=>r.ok?r.json():null); const h=a&&a.hourly&&a.hourly.dust; if(h&&h.length){ const v=h.filter(x=>x!=null); if(v.length) dust=Math.max(...v); } }catch(e){}
      WX[k]={st:'ok',t:now(),tmax:d.temperature_2m_max[0],rain:d.precipitation_sum[0],pp:d.precipitation_probability_max?d.precipitation_probability_max[0]:null,wind:d.wind_speed_10m_max[0],dust};
    }catch(e){ WX[k]={st:'err',t:now()}; }
    rdSig=''; kick(); return WX[k];
  }
  const wxWarn=w=>{ if(!w||w.st!=='ok') return []; const o=[];
    if(w.tmax!=null&&w.tmax>=38) o.push('حرارة عالية متوقعة ('+Math.round(w.tmax)+'°)');
    if((w.rain!=null&&w.rain>=1)||(w.pp!=null&&w.pp>=60)) o.push('أمطار متوقعة'+(w.pp!=null?' ('+w.pp+'%)':''));
    if((w.dust!=null&&w.dust>=150)||(w.wind!=null&&w.wind>=40)) o.push(w.dust!=null&&w.dust>=150?'غبار متوقع':'رياح قوية ('+Math.round(w.wind)+' كم/س)');
    return o; };
  let rdSig='', rdOpen=null;
  async function paintRd(){
    const v=$('#v-events'); if(!v||v.hidden) return; const host=$('.fx-qz',v); if(!host) return;
    let box=$('.fx-rd',v); if(isPortal()){ if(box) box.remove(); return; }
    const cid=cidNow(), pre=P(cid), cfg=await doc(pre+'config/ready'), R=cfg.ev||{}, t=today(), defCity=cfg.city&&CITIES[cfg.city]?cfg.city:'الرياض';
    const E=evList().filter(e=>e.date>=t&&pd(e.date)-pd(t)<=30*DAY).sort((a,b)=>String(a.date).localeCompare(String(b.date)));
    const rows=E.map(e=>{ const r=R[e.id]||{}, type=r.type||guessType(e), city=r.city&&CITIES[r.city]?r.city:defCity, L=listFor(type), done=L.filter(([k])=>r.done&&r.done[k]).length, n=Math.round((pd(e.date)-pd(t))/DAY);
      const w=type==='out'&&n<=5?(WX[city+'|'+e.date]||null):null; return {e,r,type,city,L,done,pct:Math.round(done/L.length*100),n,w}; });
    rows.forEach(x=>{ if(x.type==='out'&&x.n<=5&&!WX[x.city+'|'+x.e.date]) wxGet(x.city,x.e.date); });
    const sig=cid+'|'+JSON.stringify(cfg)+'|'+JSON.stringify(rows.map(x=>[x.e.id,x.e.date,x.e.name,x.w]))+'|'+rdOpen+'|'+t;
    if(box&&(sig===rdSig||busy(box))){ place(box,host); return; } rdSig=sig;
    if(!box) box=ev('fx-rd'); place(box,host);
    const warnN=rows.filter(x=>wxWarn(x.w).length).length, lowN=rows.filter(x=>x.n<=7&&x.pct<80).length;
    const wxLine=x=>{ if(x.type!=='out') return ''; if(x.n>5) return '<small class="muted fx-rdwx">تظهر توقعات الطقس قبل الفعالية بخمسة أيام</small>'; const w=x.w;
      if(!w||w.st==='wait') return '<small class="muted fx-rdwx">جارٍ جلب توقعات الطقس…</small>'; if(w.st==='err') return '<small class="muted fx-rdwx">تعذّر جلب توقعات الطقس الآن</small>';
      const ws=wxWarn(w); return '<small class="fx-rdwx'+(ws.length?' bad':'')+'">'+esc(x.city)+': العظمى '+Math.round(w.tmax)+'°'+(w.pp!=null?' · احتمال المطر '+w.pp+'%':'')+(w.dust!=null?' · الغبار '+Math.round(w.dust)+' ميكروغرام/م³':'')+'</small>'; };
    const row=x=>{ const open=rdOpen===x.e.id, ws=wxWarn(x.w), st=x.pct>=100?'ok':x.n<=7&&x.pct<80?'bad':x.pct>=50?'mid':'';
      return '<div class="fx-rdrow'+(open?' open':'')+'" data-e="'+esc(x.e.id)+'"><div class="fx-rdmain"><div class="fx-rdnm"><b>'+esc(x.e.name)+'</b><small class="muted">'+esc(fdate(x.e.date))+' · '+esc(days(x.n))+' · '+esc((TYPES.find(y=>y[0]===x.type)||[])[1]||'')+'</small>'+wxLine(x)+'</div>'
        +'<div class="fx-rdpct '+st+'"><span class="fx-lkbar"><i style="width:'+x.pct+'%"></i></span><b>'+x.pct+'%</b></div>'
        +'<button type="button" class="btn" data-rd="toggle" aria-expanded="'+open+'">'+(open?'إغلاق':'القائمة')+'</button></div>'
        +(ws.length?'<div class="fx-ins fx-rdwarn">'+esc(ws.join('، '))+' يوم الفعالية. نقترح نقلها إلى مكان مغلق، أو تغيير الموعد، أو تفعيل الخطة البديلة.</div>':'')
        +(open?'<div class="fx-rdbody"><div class="fgrid fx-rdset"><label class="f">نوع الفعالية<select data-rdf="type">'+TYPES.map(([k,l])=>'<option value="'+k+'"'+(k===x.type?' selected':'')+'>'+l+'</option>').join('')+'</select></label>'
            +(x.type==='rem'?'':'<label class="f">المدينة<select data-rdf="city">'+Object.keys(CITIES).map(c=>'<option'+(c===x.city?' selected':'')+'>'+esc(c)+'</option>').join('')+'</select></label>')+'</div>'
          +'<ul class="fx-rdlist">'+x.L.map(([k,l])=>{ const d=!!(x.r.done&&x.r.done[k]), who=(x.r.who&&x.r.who[k])||'';
              return '<li class="'+(d?'done':'')+'"><label class="fx-rdck"><input type="checkbox" data-rdk="'+k+'"'+(d?' checked':'')+'><span>'+esc(l)+'</span></label><input type="text" class="fx-rdwho" data-rdw="'+k+'" value="'+esc(who)+'" maxlength="40" placeholder="المسؤول" aria-label="المسؤول عن: '+esc(l)+'"></li>'; }).join('')+'</ul>'
          +'<div class="row"><button type="button" class="btn primary" data-rd="save">حفظ القائمة</button></div></div>':'')+'</div>'; };
    box.innerHTML='<div class="fx-wphead"><div><h2>جاهزية الفعاليات القادمة</h2><p class="small muted">قائمة تحقق قصيرة لكل فعالية في الثلاثين يوماً القادمة، تتغير حسب نوعها (داخلية، خارجية، عن بُعد)، مع المسؤول عن كل بند. وقبل الفعالية الخارجية بخمسة أيام تعرض المنصة توقعات الطقس لمدينتها وتنبّه إلى الحر الشديد أو الغبار أو المطر.</p></div>'
      +'<div class="fx-rdk"><div class="fx-tile"><span>فعاليات قادمة</span><b>'+rows.length+'</b><i class="muted">خلال 30 يوماً</i></div><div class="fx-tile'+(lowN?' low':'')+'"><span>تحتاج متابعة</span><b>'+lowN+'</b><i class="muted">خلال أسبوع وجاهزيتها أقل من 80%</i></div><div class="fx-tile'+(warnN?' low':'')+'"><span>تنبيهات الطقس</span><b>'+warnN+'</b></div></div></div>'
      +(rows.length?'<div class="fx-rdl">'+rows.map(row).join('')+'</div>':'<p class="small muted">لا فعاليات في الثلاثين يوماً القادمة.</p>')
      +'<p class="small muted fx-rdsrc">مصدر توقعات الطقس والغبار: Open-Meteo.</p>';
  }
  document.addEventListener('change',e=>{ const s=e.target.closest('.fx-rd [data-rdf]'); if(!s) return; rdSave(s.closest('.fx-rdrow'),true); });
  document.addEventListener('change',e=>{ const c=e.target.closest('.fx-rd [data-rdk]'); if(c) c.closest('li').classList.toggle('done',c.checked); });
  async function rdSave(rowEl,quiet){
    if(!rowEl) return; if(!raw){ toast('قاعدة البيانات غير متاحة'); return; } const pre=P(cidNow()), id=rowEl.dataset.e;
    try{ const cfg=await doc(pre+'config/ready'), R={...(cfg.ev||{})}, cur=R[id]||{};
      const ty=$('[data-rdf="type"]',rowEl), ci=$('[data-rdf="city"]',rowEl), done={...(cur.done||{})}, who={...(cur.who||{})};
      $$('[data-rdk]',rowEl).forEach(c=>{ if(c.checked) done[c.dataset.rdk]=true; else delete done[c.dataset.rdk]; });
      $$('[data-rdw]',rowEl).forEach(i=>{ const v=i.value.trim(); if(v) who[i.dataset.rdw]=v; else delete who[i.dataset.rdw]; });
      R[id]={...cur,type:ty?ty.value:cur.type,city:ci?ci.value:cur.city,done,who,at:new Date().toISOString()};
      await raw.doc(pre+'config/ready').set({...cfg,ev:R}); if(!quiet) toast('حُفظت القائمة');
    }catch(err){ fail(); }
    rdSig=''; paintRd();
  }
  document.addEventListener('click',e=>{
    const b=e.target.closest('[data-rd]'); if(!b) return; const r=b.closest('.fx-rdrow');
    if(b.dataset.rd==='toggle'){ rdOpen=rdOpen===r.dataset.e?null:r.dataset.e; rdSig=''; return paintRd(); }
    if(b.dataset.rd==='save') return rdSave(r,false);
  });

  /* ============ 4) دليل المنسق المصغّر: حالته في روابط المنسقين ============ */
  let gdSig='';
  async function paintGd(){
    const v=$('#v-gov'); if(!v||v.hidden||isPortal()) return; const box=$('.fx-cl',v); if(!box) return;
    const rows=$$('.fx-clrow',box); if(!rows.length) return;
    const cid=cidNow(), links=await doc(P(cid)+'config/coordlinks'), G={}; (await coll(P(cid)+'coordguide')).forEach(g=>G[g.id]=g);
    const sig=cid+'|'+JSON.stringify(links)+'|'+JSON.stringify(G)+'|'+rows.length;
    const ok=rows.every(r=>!!$('.fx-gd',r)===!!links[r.dataset.d])&&$('.fx-gdsum',box); if(ok&&sig===gdSig) return; gdSig=sig;
    let withL=0, fin=0;
    rows.forEach(r=>{ const tok=links[r.dataset.d], nm=$('.fx-clnm',r); let s=$('.fx-gd',r);
      if(!tok){ if(s) s.remove(); return; } withL++; const g=G[tok]; if(g&&g.done) fin++;
      const t=g&&g.done?'أنهى دليل المنسق ✓':'لم ينهِ دليل المنسق بعد';
      if(!s){ s=document.createElement('span'); s.className='fx-gd'; nm.append(s); } if(s.textContent!==t){ s.textContent=t; } s.classList.toggle('done',!!(g&&g.done)); });
    let p=$('.fx-gdsum',box); if(!p){ p=document.createElement('p'); p.className='small fx-gdsum'; const h=$('h2',box).nextElementSibling; (h||$('h2',box)).after(p); }
    const t=withL?'أنهى '+fin+' من '+withL+' منسقين «دليل المنسق المصغّر»: خمس بطاقات قصيرة تفتح من رابط المنسق نفسه وتشرح دوره قبل الفعالية ويومها وبعدها.':'يحتوي رابط كل منسق «دليل المنسق المصغّر»: خمس بطاقات قصيرة تشرح دوره، وتظهر هنا حالة إنهائه.';
    if(p.textContent!==t) p.textContent=t;
  }

  /* ---------- scheduler ---------- */
  let q=false, running=false;
  async function scan(){ if(running) return; running=true; try{ for(const f of [paintGl,paintQz,paintRd,paintGd]) await f().catch(()=>{}); glCheck(); } finally{ running=false; } }
  function kick(){ if(q) return; q=true; requestAnimationFrame(()=>{ q=false; scan(); }); }
  new MutationObserver(m=>{ if(m.every(x=>x.target.closest&&x.target.closest('.fx-gl,.fx-qz,.fx-rd,.fx-gd,.fx-gdsum,.fx-glv,#fxToast'))) return; kick(); }).observe(document.documentElement,{childList:true,subtree:true});
  setInterval(kick,6000);
  if(window.CBX&&window.CBX.onSwitch) window.CBX.onSwitch(()=>{ glSig=qzSig=rdSig=gdSig=''; qzForm=false; qzAI={}; rdOpen=null; gl={cid:null,items:[]}; kick(); });
  window.addEventListener('hashchange',kick);
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',kick); else kick();
})();
