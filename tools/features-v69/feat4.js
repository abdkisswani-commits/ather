/* v69 أفكار 9 و10 ديسمبر: روابط قابلة للقياس لكل قناة · مدقّق وضوح الرسالة · ملف التجديد السنوي · أسئلة الموظفين للقيادة · وضع الشاشات · استبيان المغادرة.
   Adds only. Builds on v65 (pulse), v67 (ROI), v68 (said & did, report overlay). */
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
  const ksa=t=>new Date((t==null?now():t)+3*36e5);
  const today=()=>ksa().toISOString().slice(0,10);
  const MON=['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
  const fdate=iso=>{ const t=pd(iso); if(isNaN(t)) return ''; const d=new Date(t); return d.getUTCDate()+' '+MON[d.getUTCMonth()]; };
  const fdateY=iso=>{ const t=pd(iso); if(isNaN(t)) return ''; const d=new Date(t); return d.getUTCDate()+' '+MON[d.getUTCMonth()]+' '+d.getUTCFullYear(); };
  const sar=v=>v==null||!isFinite(v)?'—':Math.round(v).toLocaleString('en-US')+' ريال';
  const cnt=(n,f)=>n===1?f[0]:n===2?f[1]:n>=3&&n<=10?n+' '+f[2]:n+' '+f[3];
  const days=n=>n===1?'يوم واحد':n===2?'يومان':n>=3&&n<=10?n+' أيام':n+' يوماً';
  const toast=m=>{ let t=$('#fxToast'); if(!t){ t=document.createElement('div'); t.id='fxToast'; t.setAttribute('role','status'); document.body.append(t); } t.textContent=m; t.classList.add('on'); clearTimeout(t._h); t._h=setTimeout(()=>t.classList.remove('on'),2600); };
  let raw=null, smp=null;
  (async()=>{ try{ raw=window.claude&&await window.claude.use('db'); }catch(e){ raw=null; } try{ smp=window.claude&&await window.claude.use('sample'); }catch(e){ smp=null; } kick(); })();
  const P=cid=>(cid||'demo')==='demo'?'':'clients/'+cid+'/';
  const cidNow=()=>T(()=>window.CBX.cid)||'demo';
  async function coll(path){ if(!raw) return []; const s=await raw.collection(path).get(); return s.docs.map(d=>({id:d.id,...d.data()})); }
  async function doc(path){ if(!raw) return {}; const s=await raw.doc(path).get(); return (s.exists?s.data():{})||{}; }
  const cname=()=>{ const p=T(()=>U().prof())||{}; return String(p.name||'').trim()||'الجهة'; };
  const pubName=()=>/تجريبية/.test(cname())?'':cname();
  const sc=v=>(v-1)/4*100;
  const busy=box=>box&&box.contains(document.activeElement)&&/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName);
  const place=(box,ref,how)=>{ if(how==='after'){ if(box.previousElementSibling!==ref) ref.after(box); } else { if(box.nextElementSibling!==ref) ref.before(box); } };
  const copy=async u=>{ try{ await navigator.clipboard.writeText(u); toast('نُسخ'); }catch(e){ prompt('انسخ',u); } };
  const wa=text=>'https://wa.me/?text='+encodeURIComponent(text);
  const evList=()=>Object.entries(T(()=>U().events())||{}).map(([id,e])=>({id,...(e||{})})).filter(e=>e&&!e.example&&e.name);
  const evPick=(sel,attr,emptyLabel)=>{ const E=evList().sort((a,b)=>String(b.date||'').localeCompare(String(a.date||''))).slice(0,60);
    return '<select '+attr+'>'+(emptyLabel!=null?'<option value="">'+esc(emptyLabel)+'</option>':'')+E.map(e=>'<option value="'+esc(e.id)+'"'+(e.id===sel?' selected':'')+'>'+esc(e.name)+(e.date?' · '+esc(fdate(e.date)):'')+'</option>').join('')+'</select>'; };
  const evName=id=>{ const e=(T(()=>U().events())||{})[id]; return e&&e.name||''; };
  const ev=(cls)=>{ const b=document.createElement('section'); b.className='panel '+cls; return b; };
  const fail=()=>toast('تعذّر الحفظ. تحقق من الاتصال وحاول مجدداً.');

  /* ============ 1) روابط قابلة للقياس لكل قناة ============ */
  const CH=[['mail','البريد الإلكتروني'],['wa','الواتساب'],['scr','الشاشات ورمز QR'],['oth','قناة أخرى']];
  const chName=k=>(CH.find(c=>c[0]===k)||[k,k])[1];
  let lSig='', lEv='';
  window.__fxClicksFor=async(cid,eids)=>{ const S=new Set(eids||[]); return (await coll(P(cid)+'clicks')).filter(c=>S.has(c.eid)).reduce((a,c)=>a+(+c.n||0),0); };
  async function paintLk(){
    const v=$('#v-events'); if(!v||v.hidden) return; const host=$('#colWrap',v); if(!host) return;
    let box=$('.fx-lk',v); if(isPortal()){ if(box) box.remove(); return; }
    const cid=cidNow(), pre=P(cid), cfg=await doc(pre+'config/links'), C=await coll(pre+'clicks'), items=(cfg.items||[]).filter(x=>!x.off);
    const sig=cid+'|'+JSON.stringify(cfg)+'|'+JSON.stringify(C)+'|'+evList().length+'|'+lEv;
    if(box&&(sig===lSig||busy(box))){ place(box,host,'after'); return; } lSig=sig;
    if(!box) box=ev('fx-lk'); place(box,host,'after');
    const CK={}; C.forEach(c=>CK[c.id]=c);
    const G={}; items.forEach(x=>(G[x.eid]=G[x.eid]||[]).push(x));
    const groups=Object.entries(G).sort((a,b)=>String(b[1][0].at).localeCompare(String(a[1][0].at)));
    const url=c=>location.origin+'/l/'+c;
    box.innerHTML='<div class="fx-wphead"><div><h2>وصول الرسائل: رابط لكل قناة</h2><p class="small muted">أنشئ لكل فعالية رابطاً مختلفاً لكل قناة (البريد، الواتساب، الشاشات، غيرها)، واستخدمه في رسالة تلك القناة. تعدّ المنصة الضغطات على كل رابط، فتعرف أي قناة توصل رسالتك فعلاً.</p></div></div>'
      +'<div class="fgrid fx-lkform"><label class="f">الفعالية'+evPick(lEv,'data-lf="eid"','اختر الفعالية')+'</label>'
        +'<label class="f">صفحة التسجيل أو التفاصيل (اختياري)<input type="url" data-lf="url" dir="ltr" placeholder="https://" maxlength="400"></label>'
        +'<div class="fx-lkgo"><button type="button" class="btn primary" data-lk="make">أنشئ روابط القنوات</button></div></div>'
      +'<p class="small muted fx-lknote">إن تركت الصفحة فارغة، يفتح الرابط صفحة قصيرة باسم الفعالية وموعدها ورسالتها.</p>'
      +(groups.length?groups.map(([eid,L])=>{ const rows=CH.map(([k])=>L.find(x=>x.ch===k)).filter(Boolean), tot=rows.reduce((a,x)=>a+(+(CK[x.code]||{}).n||0),0);
          const best=tot?rows.map(x=>({x,n:+(CK[x.code]||{}).n||0})).sort((a,b)=>b.n-a.n)[0]:null;
          return '<div class="fx-lkg"><div class="fx-lkgh"><b>'+esc(evName(eid)||'فعالية محذوفة')+'</b><small class="muted">'+(tot?cnt(tot,['ضغطة واحدة','ضغطتان','ضغطات','ضغطة'])+' · الأعلى: '+esc(chName(best.x.ch)):'لا ضغطات بعد')+'</small><button type="button" class="fx-nhdel" data-lk="off" data-e="'+esc(eid)+'">إيقاف الروابط</button></div>'
            +'<table class="fx-lkt"><thead><tr><th>القناة</th><th>الرابط</th><th>الضغطات</th><th>أشخاص</th><th><span class="fx-sr">نسخ</span></th></tr></thead><tbody>'
            +rows.map(x=>{ const c=CK[x.code]||{}, n=+c.n||0, w=tot?Math.round(n/tot*100):0;
              return '<tr><td>'+esc(chName(x.ch))+'</td><td dir="ltr" class="fx-lku">'+esc(url(x.code).replace(/^https?:\/\//,''))+'</td><td><span class="fx-lkbar"><i style="width:'+w+'%"></i></span>'+n+'</td><td>'+(+c.u||0)+'</td><td><button type="button" class="btn" data-lk="copy" data-c="'+esc(x.code)+'">نسخ</button></td></tr>'; }).join('')
            +'</tbody></table></div>'; }).join('')
        :'<p class="small muted">لا روابط بعد. اختر فعالية وأنشئ روابطها.</p>');
  }
  document.addEventListener('change',e=>{ const s=e.target.closest('[data-lf="eid"]'); if(s) lEv=s.value; });
  document.addEventListener('click',async e=>{
    const b=e.target.closest('[data-lk]'); if(!b) return; const a=b.dataset.lk, cid=cidNow(), pre=P(cid);
    if(a==='copy') return copy(location.origin+'/l/'+b.dataset.c);
    if(!raw){ toast('قاعدة البيانات غير متاحة'); return; }
    try{
      const cfg=await doc(pre+'config/links'), items=cfg.items||[];
      if(a==='make'){ const box=b.closest('.fx-lk'), eid=$('[data-lf="eid"]',box).value, u=$('[data-lf="url"]',box).value.trim();
        if(!eid){ toast('اختر الفعالية'); return; }
        if(u&&!/^https:\/\/[^\s"<>]+$/i.test(u)){ toast('اكتب رابطاً يبدأ بـ https://'); return; }
        b.disabled=true; const old=items.filter(x=>x.eid===eid&&!x.off);
        for(const x of old){ await raw.doc('ln/'+x.code).update({active:false}).catch(()=>{}); x.off=1; }
        const add=[]; for(const [k] of CH){ const code=rid(10); await raw.doc('ln/'+code).set({cid,eid,ch:k,url:u,active:true,created:new Date().toISOString()}); add.push({code,eid,ch:k,url:u,at:new Date().toISOString()}); }
        await raw.doc(pre+'config/links').set({...cfg,items:[...items,...add]}); lEv=''; toast(old.length?'أُنشئت روابط جديدة وأُوقفت السابقة':'أُنشئت 4 روابط، انسخ كل رابط إلى قناته'); }
      if(a==='off'){ if(!confirm('إيقاف روابط هذه الفعالية؟ تبقى أرقام الضغطات محفوظة.')) return;
        for(const x of items.filter(x=>x.eid===b.dataset.e&&!x.off)){ await raw.doc('ln/'+x.code).update({active:false}).catch(()=>{}); x.off=1; }
        await raw.doc(pre+'config/links').set({...cfg,items}); }
    }catch(err){ fail(); }
    lSig=''; paintLk();
  });

  /* ============ 2) مدقّق وضوح الرسالة ============ */
  const JARGON=['تفعيل','تعزيز','تمكين','مواءمة','حوكمة','استراتيجي','منظومة','آليات','مخرجات','ممكنات','مستهدفات','التحول المؤسسي','الاستدامة المؤسسية','أصحاب المصلحة','التميز المؤسسي'];
  const RX_DATE=/\d{1,2}\s*(يناير|فبراير|مارس|أبريل|ابريل|مايو|يونيو|يوليو|أغسطس|اغسطس|سبتمبر|أكتوبر|اكتوبر|نوفمبر|ديسمبر)|\d{4}-\d{2}-\d{2}|\d{1,2}\/\d{1,2}|اليوم|غداً|غدا|الأحد|الاثنين|الإثنين|الثلاثاء|الأربعاء|الخميس|الجمعة|السبت/;
  const RX_TIME=/الساعة|\d{1,2}[:٫]\d{2}|صباحاً|صباحا|مساءً|مساء|الظهر|العصر/;
  const RX_CTA=/سجّل|سجل|احضر|احضروا|شارك|شاركوا|انضم|انضموا|اضغط|ادخل|أرسل|ارسل|أكّد|أكد|اختر|أجب|امسح|بادر|احجز|زوروا|تابع|اقرأ|املأ|صوّت/;
  function clarity(t){
    const txt=String(t||'').trim(), words=txt.split(/\s+/).filter(Boolean), sents=txt.split(/[.!؟?\n]+/).map(s=>s.trim()).filter(s=>s.split(/\s+/).length>=2);
    const avg=sents.length?words.length/sents.length:words.length, jar=JARGON.filter(j=>txt.includes(j)), en=(txt.match(/[A-Za-z]{3,}/g)||[]).filter(w=>!/^https?$|^www$/i.test(w)&&!/https?:\/\/\S*/.test(w));
    const C=[
      {k:'len',ok:words.length>0&&words.length<=90,w:20,t:'الطول مناسب للجوال ('+words.length+' كلمة)',f:'الرسالة طويلة ('+words.length+' كلمة). اختصرها إلى 90 كلمة أو أقل، وضع التفاصيل في رابط.'},
      {k:'sent',ok:avg<=18,w:15,t:'الجمل قصيرة',f:'متوسط الجملة '+Math.round(avg)+' كلمة. قسّم الجمل الطويلة إلى جمل من 18 كلمة أو أقل.'},
      {k:'date',ok:RX_DATE.test(txt),w:15,t:'فيها اليوم أو التاريخ',f:'أضف اليوم والتاريخ صراحة.'},
      {k:'time',ok:RX_TIME.test(txt),w:10,t:'فيها الوقت',f:'أضف الوقت (مثلاً: الساعة 10 صباحاً).'},
      {k:'cta',ok:RX_CTA.test(txt),w:20,t:'تطلب من الموظف فعلاً واضحاً',f:'اختم بفعل واحد واضح: سجّل، احضر، شارك، أجب.'},
      {k:'jar',ok:jar.length<=1,w:12,t:'لغة بسيطة بلا مصطلحات ثقيلة',f:'مصطلحات ثقيلة: '+jar.slice(0,4).join('، ')+'. استبدلها بكلمات يومية.'},
      {k:'en',ok:en.length<=2,w:8,t:'بلا كلمات إنجليزية كثيرة',f:'كلمات إنجليزية: '+en.slice(0,4).join(', ')+'. اكتبها بالعربية إن أمكن.'}];
    return {score:words.length?C.reduce((a,c)=>a+(c.ok?c.w:0),0):0,C,words:words.length};
  }
  let cSig='', cAI=null, cBusy=false;
  async function paintCc(){
    const v=$('#v-events'); if(!v||v.hidden) return; const host=$('.fx-lk',v); if(!host) return;
    let box=$('.fx-cc',v); if(isPortal()){ if(box) box.remove(); return; }
    const sig=cidNow()+'|'+evList().length+'|'+JSON.stringify(cAI)+'|'+cBusy;
    if(box&&(sig===cSig||busy(box))){ place(box,host,'after'); return; } cSig=sig;
    const keep=box?{t:($('[data-cf="text"]',box)||{}).value||'',e:($('[data-cf="eid"]',box)||{}).value||''}:{t:'',e:''};
    if(!box) box=ev('fx-cc'); place(box,host,'after');
    box.innerHTML='<div class="fx-wphead"><div><h2>مدقّق وضوح الرسالة</h2><p class="small muted">الصق نص الرسالة قبل إرسالها، فتقيس المنصة وضوحها من 100: الطول، وقِصر الجمل، والتاريخ والوقت، والفعل المطلوب من الموظف، وبساطة اللغة. ثم اطلب صياغة أوضح بضغطة.</p></div><div class="fx-tile fx-ccscore"><span>درجة الوضوح</span><b data-cc="score">—</b><i class="muted" data-cc="lvl">الصق الرسالة</i></div></div>'
      +'<div class="fx-ccgrid"><div><label class="f">نص الرسالة<textarea data-cf="text" rows="7" maxlength="3000" placeholder="مثال: يسعدنا دعوتكم إلى لقاء الرئيس التنفيذي يوم الأحد 14 ديسمبر الساعة 10 صباحاً في القاعة الكبرى. سجّل حضورك من الرابط.">'+esc(keep.t)+'</textarea></label>'
        +'<div class="row fx-ccact"><button type="button" class="btn primary" data-cc="ai"'+(cBusy?' disabled':'')+'>'+(cBusy?'جارٍ الاقتراح…':'اقترح صياغة أوضح')+'</button><button type="button" class="btn" data-cc="copy">نسخ النص</button></div></div>'
        +'<div><ul class="fx-cclist" data-cc="list" aria-live="polite"></ul></div></div>'
      +(cAI?'<div class="fx-ccai"><h3>الصياغة المقترحة</h3><p class="fx-ccaitx">'+esc(cAI.text)+'</p>'+(cAI.why?'<p class="small muted">'+esc(cAI.why)+'</p>':'')+'<div class="row"><button type="button" class="btn" data-cc="use">ضعها في المربع</button><button type="button" class="btn fx-quiet" data-cc="drop">تجاهل</button></div></div>':'')
      +'<div class="fgrid fx-ccsave"><label class="f">احفظها رسالةً لفعالية'+evPick(keep.e,'data-cf="eid"','اختر الفعالية')+'</label><div class="fx-lkgo"><button type="button" class="btn" data-cc="save">احفظ في الفعالية</button></div></div>';
    ccScore(box);
  }
  function ccScore(box){
    const t=($('[data-cf="text"]',box)||{}).value||'', r=clarity(t), s=$('[data-cc="score"]',box), l=$('[data-cc="lvl"]',box), ul=$('[data-cc="list"]',box);
    if(!s) return; s.textContent=r.words?r.score:'—';
    const tile=s.closest('.fx-tile'); tile.classList.toggle('good',r.words&&r.score>=80); tile.classList.toggle('mid',r.words&&r.score>=55&&r.score<80); tile.classList.toggle('low',r.words&&r.score<55);
    l.textContent=!r.words?'الصق الرسالة':r.score>=80?'واضحة وجاهزة':r.score>=55?'تحتاج تحسيناً بسيطاً':'غير واضحة بعد';
    ul.innerHTML=r.words?r.C.map(c=>'<li class="'+(c.ok?'ok':'no')+'"><span aria-hidden="true">'+(c.ok?'✓':'!')+'</span>'+esc(c.ok?c.t:c.f)+'</li>').join(''):'<li class="muted">تظهر هنا ملاحظات الوضوح فور لصق الرسالة.</li>';
  }
  document.addEventListener('input',e=>{ const t=e.target.closest('[data-cf="text"]'); if(t) ccScore(t.closest('.fx-cc')); });
  document.addEventListener('click',async e=>{
    const b=e.target.closest('[data-cc]'); if(!b||b.tagName!=='BUTTON') return; const a=b.dataset.cc, box=b.closest('.fx-cc'), ta=$('[data-cf="text"]',box), txt=ta.value.trim();
    if(a==='copy'){ if(txt) copy(txt); return; }
    if(a==='drop'){ cAI=null; cSig=''; return paintCc(); }
    if(a==='use'){ ta.value=cAI.text; cAI=null; cSig=''; await paintCc(); const t=$('.fx-cc [data-cf="text"]'); if(t) t.focus(); return; }
    if(a==='ai'){ if(!txt){ toast('الصق الرسالة أولاً'); return; } if(!smp){ toast('الاقتراح الذكي غير متاح الآن. استخدم الملاحظات لتحسين الرسالة.'); return; }
      const r=clarity(txt), miss=r.C.filter(c=>!c.ok).map(c=>c.f).join(' | ');
      cBusy=true; cSig=''; await paintCc();
      try{ const o=await smp.json('أنت محرر تواصل داخلي في جهة سعودية. أعد صياغة الرسالة التالية للموظفين بالعربية الفصحى البسيطة لتكون أوضح: جمل قصيرة، والتاريخ والوقت صريحان إن وُجدا، وفعل واحد واضح في آخرها، بلا مصطلحات ثقيلة، وبلا اختلاق أي معلومة غير موجودة في النص (إن غاب التاريخ أو الوقت اكتب [التاريخ] أو [الوقت]). لا تتجاوز 90 كلمة. ملاحظات المدقق: '+(miss||'لا شيء')+'\nأعد JSON فقط بالشكل {"text":"الرسالة المقترحة","why":"سطر واحد يشرح أهم تغيير"}.\nالرسالة:\n'+txt,{modelTier:'quick'});
        if(o&&o.text) cAI={text:String(o.text).slice(0,1500),why:String(o.why||'').slice(0,200)}; else toast('لم يصل اقتراح. حاول مرة أخرى.');
      }catch(err){ toast('تعذّر الاقتراح الآن. حاول بعد قليل.'); }
      cBusy=false; cSig=''; return paintCc(); }
    if(a==='save'){ const id=$('[data-cf="eid"]',box).value; if(!txt||!id){ toast('اكتب الرسالة واختر الفعالية'); return; } if(!raw){ toast('قاعدة البيانات غير متاحة'); return; }
      const old=((T(()=>U().events())||{})[id]||{}).message;
      if(!confirm(old?'تستبدل هذه الرسالة الرسالة الحالية لفعالية «'+evName(id)+'». متابعة؟':'حفظ الرسالة في فعالية «'+evName(id)+'»؟')) return;
      try{ await raw.doc(P(cidNow())+'events/'+id).update({message:txt}); toast('حُفظت الرسالة في الفعالية'); }catch(err){ fail(); } }
  });

  /* ============ 3) ملف التجديد السنوي ============ */
  const endOf=(c,r)=>/^\d{4}-\d{2}-\d{2}$/.test(r.end||'')?r.end:/^\d{4}-\d{2}-\d{2}$/.test(c.end||'')?c.end:'';
  const left=end=>end?Math.round((pd(end)-pd(today()))/DAY):null;
  let rnSig='', rnEdit=false;
  async function paintRn(){
    const v=$('#v-dash'); if(!v||v.hidden) return; const host=$('.fx-rep',v)||$('.fx-yw',v)||$('.fx-roi',v); if(!host) return;
    let box=$('.fx-rn',v); if(isPortal()){ if(box) box.remove(); return; }
    const cid=cidNow(), pre=P(cid), c=await doc(pre+'config/contract'), r=await doc(pre+'config/renewal'), end=endOf(c,r), n=left(end);
    const sig=cid+'|'+JSON.stringify(c)+JSON.stringify(r)+'|'+today()+'|'+rnEdit;
    if(box&&(sig===rnSig||busy(box))){ place(box,host,'after'); return; } rnSig=sig;
    if(!box) box=ev('fx-rn'); place(box,host,'after');
    const st=n==null?'':n<0?'bad':n<=30?'bad':n<=90?'warn':'ok';
    const lbl=n==null?'—':n<0?'انتهى':String(n);
    box.innerHTML='<div class="fx-wphead"><div><h2>ملف التجديد السنوي</h2><p class="small muted">قبل نهاية العقد تجمع المنصة سنة العمل في ملف واحد للعميل: المستهدفات مقابل المتحقق، وأرقام السنة، والعائد التقديري، وأفضل الفعاليات، وما فعلته الجهة باقتراحات الموظفين، ومقترحات السنة القادمة للمؤشرات التي لم تبلغ هدفها.</p></div>'
      +'<div class="fx-tile fx-rntile '+st+'"><span>المتبقي على نهاية العقد</span><b>'+lbl+'</b><i class="muted">'+(n==null?'حدّد تاريخ النهاية':n<0?'منذ '+days(-n):days(n)+' · '+esc(fdateY(end)))+'</i></div></div>'
      +(n!=null&&n>=0&&n<=60?'<div class="fx-ins">اقترب موعد التجديد. جهّز الملف وناقشه مع العميل قبل '+esc(fdate(end))+'.</div>':'')
      +((!end||rnEdit)?'<div class="fgrid fx-rnform"><label class="f">تاريخ نهاية العقد<input type="date" data-rnf="end" value="'+esc(end)+'"></label><div class="fx-lkgo"><button type="button" class="btn primary" data-rn="saveend">حفظ</button>'+(end?'<button type="button" class="btn fx-quiet" data-rn="cancel">إلغاء</button>':'')+'</div></div>'
        +(c.end?'':'<p class="small muted">لم يُحدَّد تاريخ النهاية في صفحة العقد، فاكتبه هنا.</p>'):'')
      +'<div class="row fx-rnact"><button type="button" class="btn primary" data-rn="open">معاينة ملف التجديد وطباعته</button>'+(end&&!rnEdit?'<button type="button" class="btn fx-quiet" data-rn="edit">تعديل تاريخ النهاية</button>':'')+'</div>';
  }
  async function buildRenewal(cid){
    const pre=P(cid), c=await doc(pre+'config/contract'), r=await doc(pre+'config/renewal'), end=endOf(c,r), t=today();
    const start=/^\d{4}-\d{2}-\d{2}$/.test(c.start||'')?c.start:new Date(pd(end||t)-365*DAY).toISOString().slice(0,10);
    const inP=d=>String(d||'')>=start&&String(d||'')<=t;
    const E=(await coll(pre+'events')).filter(e=>!e.example&&inP(e.date));
    let inv=0, att=0; E.forEach(e=>{ if(+e.invited>0){ inv+=+e.invited; att+=Math.min(+e.attended||0,+e.invited); } });
    const R=(await coll(pre+'responses')).filter(x=>x.phase==='post'), S={}; R.forEach(x=>{ if(+x.q3>=1) (S[x.eventId]=S[x.eventId]||[]).push(+x.q3); });
    const top=E.map(e=>({n:e.name,d:e.date,rate:+e.invited>0?Math.min(+e.attended||0,+e.invited)/+e.invited*100:null,sat:S[e.id]&&S[e.id].length>=3?mean(S[e.id]):null}))
      .filter(e=>e.rate!=null||e.sat!=null).sort((a,b)=>((b.sat||0)*20+(b.rate||0))-((a.sat||0)*20+(a.rate||0))).slice(0,3);
    const K=(T(()=>U().kpis())||[]).filter(k=>k.now!=null);
    const met=k=>k.lower?k.now<=k.t:k.now>=k.t;
    const roiCfg=await doc(pre+'config/roi'), roi=roiCfg&&roiCfg.hc!=null&&window.__fxRoi?T(()=>window.__fxRoi(roiCfg)):null;
    const yw=(await coll(pre+'ywd')).filter(x=>x.status==='done'&&x.pub!==false);
    const WP=(await coll(pre+'wpulse')).filter(x=>inP(x.wk||String(x.at||'').slice(0,10)));
    const clicks=await window.__fxClicksFor(cid,E.map(e=>e.id));
    const ideas=[], seen=new Set();
    K.filter(k=>!met(k)).slice(0,6).forEach(k=>{ (T(()=>U().bankFor(k.c,2))||[]).forEach(b=>{ if(ideas.length<5&&!seen.has(b.id)){ seen.add(b.id); ideas.push({n:b.n,idea:b.idea,k:k.n}); } }); });
    return {client:cname(),start,end,t,ev:E.length,inv,att,resp:R.filter(x=>E.some(e=>e.id===x.eventId)).length,wp:WP.length,clicks,K:K.map(k=>({n:k.n,u:k.u,t:k.t,b:k.base,now:k.now,ok:met(k)})),
      roi:roi&&roi.tot!=null?{tot:roi.tot,roi:roi.roi}:null,top,yw:yw.slice(0,6).map(x=>({t:x.text,r:x.reply})),ywN:yw.length,ideas};
  }
  const fmtK=(v,u)=>v==null||!isFinite(v)?'—':(Math.abs(v)<10&&v%1?(+v).toFixed(1):Math.round(v))+(u==='%'?'%':'');
  function renewalHtml(d){
    const tile=(l,v,s)=>'<div class="rp-t"><span>'+l+'</span><b>'+v+'</b>'+(s?'<i>'+s+'</i>':'')+'</div>', okN=d.K.filter(k=>k.ok).length;
    return '<article class="rp-sheet" dir="rtl"><header class="rp-h"><img src="/logo-wide.png" alt="كلتشر بلد"><div><small>ملف التجديد السنوي لبرنامج التواصل الداخلي</small><div class="rp-title">'+esc(d.client)+'</div><small>من '+esc(fdateY(d.start))+' إلى '+esc(fdateY(d.t))+(d.end?' · نهاية العقد '+esc(fdateY(d.end)):'')+'</small></div></header>'
      +'<section class="rp-s"><h2>الخلاصة</h2><ul>'
        +(d.K.length?'<li>بلغ '+okN+' من '+d.K.length+' مؤشرات مستهدفاتها.</li>':'')
        +(d.ev?'<li>نُفّذ'+(d.ev===1?'ت فعالية واحدة':d.ev===2?'ت فعاليتان':'ت '+cnt(d.ev,['','','فعاليات','فعالية']))+(d.inv?' بنسبة حضور '+Math.round(d.att/d.inv*100)+'%':'')+'.</li>':'')
        +(d.ywN?'<li>نُفّذ '+(d.ywN===1?'اقتراح واحد':d.ywN===2?'اقتراحان':cnt(d.ywN,['','','اقتراحات','اقتراحاً']))+' من اقتراحات الموظفين وأُعلن لهم في «قلتم وفعلنا».</li>':'')
        +(d.roi?'<li>العائد السنوي التقديري '+sar(d.roi.tot)+(d.roi.roi!=null?' بعائد على الاستثمار '+(d.roi.roi>=0?'+':'')+Math.round(d.roi.roi)+'%':'')+'.</li>':'')
      +'</ul></section>'
      +'<div class="rp-tiles">'+tile('الفعاليات',d.ev)+tile('نسبة الحضور',d.inv?Math.round(d.att/d.inv*100)+'%':'—',d.inv?d.att+' من '+d.inv:'')+tile('تقييمات الحضور',d.resp)+tile('إجابات النبض',d.wp,d.clicks?cnt(d.clicks,['ضغطة واحدة','ضغطتان','ضغطات','ضغطة'])+' على روابط الرسائل':'')+'</div>'
      +(d.K.length?'<section class="rp-s"><h2>المستهدفات مقابل المتحقق</h2><table><thead><tr><th>المؤشر</th><th>خط الأساس</th><th>المستهدف</th><th>الآن</th><th>الحالة</th></tr></thead><tbody>'
        +d.K.map(k=>'<tr><td>'+esc(k.n)+'</td><td>'+fmtK(k.b,k.u)+'</td><td>'+fmtK(k.t,k.u)+'</td><td>'+fmtK(k.now,k.u)+'</td><td>'+(k.ok?'✓ تحقق':'لم يتحقق بعد')+'</td></tr>').join('')+'</tbody></table></section>':'')
      +(d.top.length?'<section class="rp-s"><h2>أفضل الفعاليات</h2><ul>'+d.top.map(e=>'<li><b>'+esc(e.n||'')+'</b> ('+esc(fdate(e.d))+')'+(e.rate!=null?' · حضور '+Math.round(e.rate)+'%':'')+(e.sat!=null?' · رضا '+e.sat.toFixed(1)+' من 5':'')+'</li>').join('')+'</ul></section>':'')
      +(d.yw.length?'<section class="rp-s"><h2>قلتم وفعلنا</h2><ul>'+d.yw.map(x=>'<li><b>'+esc(x.t)+'</b>: '+esc(x.r)+'</li>').join('')+'</ul></section>':'')
      +(d.roi?'<section class="rp-s"><h2>العائد التقديري</h2><p>العائد السنوي التقديري للبرنامج <b>'+sar(d.roi.tot)+'</b>'+(d.roi.roi!=null?'، والعائد على الاستثمار <b>'+(d.roi.roi>=0?'+':'')+Math.round(d.roi.roi)+'%</b>':'')+'. التقدير مبني على افتراضات متحفّظة معتمدة مع الجهة.</p></section>':'')
      +'<section class="rp-s"><h2>مقترحات السنة القادمة</h2>'+(d.ideas.length?'<p>للمؤشرات التي لم تبلغ مستهدفها، نقترح من بنك الفعاليات:</p><ul>'+d.ideas.map(x=>'<li><b>'+esc(x.n)+'</b> (لرفع «'+esc(x.k)+'»): '+esc(String(x.idea||'').slice(0,160))+'</li>').join('')+'</ul>':'<p>نبني خطة السنة القادمة مع الجهة على ما تحقق، مع رفع المستهدفات التي بُلغت.</p>')+'</section>'
      +'<footer class="rp-f">أُعدّ بواسطة منصة أثر من كلتشر بلد</footer></article>';
  }
  function openRenewal(d){
    let o=$('#fxRep'); if(o) o.remove(); o=document.createElement('div'); o.id='fxRep'; o.setAttribute('role','dialog'); o.setAttribute('aria-modal','true'); o.setAttribute('aria-label','ملف التجديد السنوي');
    o.innerHTML='<div class="rp-bar"><b>ملف التجديد السنوي</b><span class="fx-chip warn">للمراجعة قبل الإرسال</span><span class="rp-sp"></span><button type="button" class="btn primary" data-rp="print">طباعة أو حفظ PDF</button><button type="button" class="btn" data-rp="close">إغلاق</button></div><div class="rp-scroll">'+renewalHtml(d)+'</div>';
    document.body.append(o); document.body.classList.add('fx-rpopen'); document.documentElement.classList.add('fx-rpopen'); $('[data-rp="close"]',o).focus();
  }
  document.addEventListener('click',async e=>{
    const b=e.target.closest('[data-rn]'); if(!b) return; const a=b.dataset.rn, cid=cidNow(), pre=P(cid);
    try{
      if(a==='open'){ b.disabled=true; openRenewal(await buildRenewal(cid)); b.disabled=false; return; }
      if(a==='edit'){ rnEdit=true; }
      if(a==='cancel'){ rnEdit=false; }
      if(a==='saveend'){ const v=$('[data-rnf="end"]',b.closest('.fx-rn')).value; if(!/^\d{4}-\d{2}-\d{2}$/.test(v)){ toast('اختر التاريخ'); return; } if(!raw){ toast('قاعدة البيانات غير متاحة'); return; }
        const r=await doc(pre+'config/renewal'); await raw.doc(pre+'config/renewal').set({...r,end:v}); rnEdit=false; toast('حُفظ تاريخ النهاية'); }
    }catch(err){ b.disabled=false; fail(); }
    rnSig=''; paintRn();
  });
  /* سطر التجديد على بطاقات الجهات في البداية */
  let ccSig='';
  async function paintRnl(){
    const v=$('#v-start'); if(!v||v.hidden||isPortal()) return; const cards=$$('.cc-card[data-c]',v); if(!cards.length) return;
    const M={}; for(const c of cards){ const id=c.dataset.c; if(M[id]!==undefined) continue; const k=await doc(P(id)+'config/contract'), r=await doc(P(id)+'config/renewal'); M[id]=left(endOf(k,r)); }
    cards.forEach(c=>{ const n=M[c.dataset.c]; let l=$('.fx-rnl',c);
      if(n==null||n<0||n>60){ if(l) l.remove(); return; }
      const t='التجديد بعد '+days(n); if(!l){ l=document.createElement('span'); l.className='fx-rnl'; c.append(l); } if(l.textContent!==t) l.textContent=t; });
  }

  /* ============ 4) أسئلة الموظفين للقيادة ============ */
  let aSig='', aOpen=null;
  async function paintAq(){
    const v=$('#v-gov'); if(!v||v.hidden) return; const host=$('.fx-mg',v)||$('.fx-nh',v); if(!host) return;
    let box=$('.fx-aq',v); if(isPortal()){ if(box) box.remove(); return; }
    const cid=cidNow(), pre=P(cid), cfg=await doc(pre+'config/askq'), Q=await coll(pre+'askq'), L=(cfg.links||[]).filter(x=>!x.off);
    const sig=cid+'|'+JSON.stringify(cfg)+'|'+JSON.stringify(Q)+'|'+evList().length+'|'+aOpen;
    if(box&&(sig===aSig||busy(box))){ place(box,host,'after'); return; } aSig=sig;
    if(!box) box=ev('fx-aq'); place(box,host,'after');
    const url=t=>location.origin+'/a/'+t;
    box.innerHTML='<div class="fx-wphead"><div><h2>أسئلة الموظفين للقيادة</h2><p class="small muted">قبل اللقاء المفتوح أو لقاء الرئيس التنفيذي، أرسل رابطاً يكتب فيه الموظفون أسئلتهم دون أسماء ويصوّتون على أسئلة زملائهم. تصل للقيادة الأسئلة الأعلى تصويتاً، وتُنشر إجاباتها في الصفحة نفسها.</p></div></div>'
      +'<div class="fgrid fx-lkform"><label class="f">اللقاء'+evPick('','data-af="eid"','لقاء عام بلا فعالية محددة')+'</label><label class="f">عنوان الصفحة (اختياري)<input type="text" data-af="title" maxlength="80" placeholder="أسئلتكم للرئيس التنفيذي"></label><div class="fx-lkgo"><button type="button" class="btn primary" data-aq="make">أنشئ رابط الأسئلة</button></div></div>'
      +(L.length?L.slice().reverse().map(l=>{ const qs=Q.filter(q=>q.tok===l.tok).sort((a,b)=>(+b.votes||0)-(+a.votes||0)||String(b.at).localeCompare(String(a.at))), vis=qs.filter(q=>!q.hidden), ans=vis.filter(q=>q.answer).length;
          const ttl=l.title||(l.eid&&evName(l.eid)?'أسئلة «'+evName(l.eid)+'»':'أسئلتكم للقيادة');
          return '<div class="fx-lkg"><div class="fx-lkgh"><b>'+esc(ttl)+'</b><small class="muted">'+(vis.length===1?'سؤال واحد':vis.length===2?'سؤالان':cnt(vis.length,['','','أسئلة','سؤالاً']))+' · '+ans+' مُجاب</small><button type="button" class="fx-nhdel" data-aq="off" data-t="'+esc(l.tok)+'">إيقاف الرابط</button></div>'
            +'<div class="fx-url">'+esc(url(l.tok))+'</div><div class="row fx-aqact"><button type="button" class="btn" data-aq="copy" data-t="'+esc(l.tok)+'">نسخ الرابط</button><a class="btn" target="_blank" rel="noopener" href="'+esc(url(l.tok))+'">فتح الصفحة</a><a class="btn" target="_blank" rel="noopener" href="'+esc(wa('عندك سؤال للقيادة؟ اكتبه دون اسم وصوّت على أسئلة زملائك 👇\n'+url(l.tok)))+'">أرسل للموظفين</a></div>'
            +(vis.length?'<ol class="fx-aql">'+vis.slice(0,aOpen===l.tok?50:8).map(q=>'<li class="fx-aqi'+(q.answer?' done':'')+'"><div class="fx-aqq"><span class="fx-aqv" aria-label="'+(+q.votes||0)+' صوت">👍 '+(+q.votes||0)+'</span><p>'+esc(q.text)+'</p></div>'
                +'<label class="f fx-aqa">إجابة القيادة<textarea data-aqa="'+esc(q.id)+'" rows="2" maxlength="600">'+esc(q.answer||'')+'</textarea></label>'
                +'<div class="row fx-aqb"><button type="button" class="btn'+(q.answer?'':' primary')+'" data-aq="ans" data-id="'+esc(q.id)+'">'+(q.answer?'تحديث الإجابة':'انشر الإجابة')+'</button><button type="button" class="btn fx-quiet" data-aq="hide" data-id="'+esc(q.id)+'">إخفاء السؤال</button></div></li>').join('')+'</ol>'
              +(vis.length>8&&aOpen!==l.tok?'<button type="button" class="btn fx-quiet" data-aq="more" data-t="'+esc(l.tok)+'">عرض كل الأسئلة ('+vis.length+')</button>':'')
              :'<p class="small muted">لم تصل أسئلة بعد.</p>')+'</div>'; }).join('')
        :'');
  }
  document.addEventListener('click',async e=>{
    const b=e.target.closest('[data-aq]'); if(!b) return; const a=b.dataset.aq, cid=cidNow(), pre=P(cid);
    if(a==='copy') return copy(location.origin+'/a/'+b.dataset.t);
    if(a==='more'){ aOpen=b.dataset.t; aSig=''; return paintAq(); }
    if(!raw){ toast('قاعدة البيانات غير متاحة'); return; }
    try{
      const cfg=await doc(pre+'config/askq'), links=cfg.links||[];
      if(a==='make'){ const box=b.closest('.fx-aq'), eid=$('[data-af="eid"]',box).value, title=$('[data-af="title"]',box).value.trim(); b.disabled=true;
        const tok=rid(22); await raw.doc('aq/'+tok).set({cid,eid,title,name:pubName(),active:true,created:new Date().toISOString()});
        await raw.doc(pre+'config/askq').set({...cfg,links:[...links,{tok,eid,title,at:new Date().toISOString()}]}); toast('أُنشئ الرابط. أرسله للموظفين'); }
      if(a==='off'){ if(!confirm('إيقاف هذا الرابط؟ لن يستطيع الموظفون إضافة أسئلة أو رؤيتها.')) return; await raw.doc('aq/'+b.dataset.t).update({active:false}).catch(()=>{});
        await raw.doc(pre+'config/askq').set({...cfg,links:links.map(l=>l.tok===b.dataset.t?{...l,off:1}:l)}); }
      if(a==='ans'){ const t=$('[data-aqa="'+b.dataset.id+'"]',b.closest('.fx-aqi')).value.trim(); if(!t){ toast('اكتب الإجابة'); return; }
        await raw.doc(pre+'askq/'+b.dataset.id).update({answer:t,ansAt:new Date().toISOString()}); toast('نُشرت الإجابة في صفحة الموظفين'); }
      if(a==='hide'){ if(!confirm('إخفاء هذا السؤال من صفحة الموظفين؟')) return; await raw.doc(pre+'askq/'+b.dataset.id).update({hidden:true}); }
    }catch(err){ fail(); }
    aSig=''; paintAq();
  });

  /* ============ 5) وضع الشاشات ============ */
  let sSig='';
  async function paintScr(){
    const v=$('#v-gov'); if(!v||v.hidden) return; const host=$('.fx-aq',v); if(!host) return;
    let box=$('.fx-scr',v); if(isPortal()){ if(box) box.remove(); return; }
    const cid=cidNow(), pre=P(cid), cfg=await doc(pre+'config/screen'), wp=await doc(pre+'config/wpulse'), yw=(await coll(pre+'ywd')).filter(x=>x.status==='done'&&x.pub!==false&&x.reply).length;
    const t=today(), up=evList().filter(e=>e.date>=t&&pd(e.date)-pd(t)<=14*DAY).length;
    const sig=cid+'|'+JSON.stringify(cfg)+'|'+!!wp.tok+'|'+yw+'|'+up;
    if(box&&(sig===sSig||busy(box))){ place(box,host,'after'); return; } sSig=sig;
    if(!box) box=ev('fx-scr'); place(box,host,'after');
    const url=cfg.tok?location.origin+'/s/'+cfg.tok:'';
    box.innerHTML='<div class="fx-wphead"><div><h2>وضع الشاشات</h2><p class="small muted">رابط واحد يُفتح على شاشات المكاتب والاستقبال بملء الشاشة. يعرض بالتناوب فعاليات الأسبوعين القادمين، وأخبار «قلتم وفعلنا»، ورمز QR لنبض الأسبوع، ويتحدّث تلقائياً كل 10 دقائق.</p></div>'
      +'<div class="fx-acts row">'+(url?'<button type="button" class="btn" data-scr="copy">نسخ الرابط</button><a class="btn primary" target="_blank" rel="noopener" href="'+esc(url)+'">فتح الشاشة</a>':'<button type="button" class="btn primary" data-scr="on">أنشئ رابط الشاشات</button>')+'</div></div>'
      +(url?'<div class="fx-url">'+esc(url)+'</div>':'')
      +'<div class="fx-scrk"><div class="fx-tile"><span>فعاليات قادمة</span><b>'+up+'</b><i class="muted">خلال 14 يوماً</i></div><div class="fx-tile"><span>قلتم وفعلنا</span><b>'+Math.min(yw,4)+'</b><i class="muted">آخر ما نُفّذ</i></div><div class="fx-tile"><span>رمز النبض</span><b>'+(wp.tok?'✓':'—')+'</b><i class="muted">'+(wp.tok?'يظهر على الشاشة':'فعّل نبض الأسبوع أولاً')+'</i></div></div>'
      +(url?'<div class="row"><button type="button" class="fx-nhdel" data-scr="off">إيقاف رابط الشاشات</button></div>':'');
  }
  document.addEventListener('click',async e=>{
    const b=e.target.closest('[data-scr]'); if(!b) return; const a=b.dataset.scr, cid=cidNow(), pre=P(cid);
    if(!raw){ toast('قاعدة البيانات غير متاحة'); return; }
    try{ const cfg=await doc(pre+'config/screen');
      if(a==='copy'){ if(cfg.tok) copy(location.origin+'/s/'+cfg.tok); return; }
      if(a==='on'){ b.disabled=true; const t=rid(22); await raw.doc('sc/'+t).set({cid,name:pubName(),active:true,created:new Date().toISOString()}); await raw.doc(pre+'config/screen').set({...cfg,tok:t}); toast('أُنشئ رابط الشاشات'); }
      if(a==='off'){ if(!confirm('إيقاف رابط الشاشات؟ ستتوقف الشاشات التي تعرضه.')) return; if(cfg.tok) await raw.doc('sc/'+cfg.tok).update({active:false}).catch(()=>{}); await raw.doc(pre+'config/screen').set({...cfg,tok:null}); }
    }catch(err){ fail(); }
    sSig=''; paintScr();
  });

  /* ============ 6) استبيان المغادرة القصير ============ */
  const XQ=[['e1','وضوح الأولويات وما يحدث في الجهة'],['e2','الشعور بأن صوته مسموع'],['e3','التقدير على العمل']];
  const XR=['الراتب والمزايا','فرصة نمو أفضل','المدير المباشر','ضعف التواصل ووضوح الأولويات','بيئة العمل وضغطه','أسباب شخصية أو عائلية','سبب آخر'];
  let xSig='';
  async function paintEx(){
    const v=$('#v-gov'); if(!v||v.hidden) return; const host=$('.fx-scr',v); if(!host) return;
    let box=$('.fx-ex',v); if(isPortal()){ if(box) box.remove(); return; }
    const cid=cidNow(), pre=P(cid), cfg=await doc(pre+'config/exit'), X=await coll(pre+'exits');
    const sig=cid+'|'+JSON.stringify(cfg)+'|'+JSON.stringify(X);
    if(box&&(sig===xSig||busy(box))){ place(box,host,'after'); return; } xSig=sig;
    if(!box) box=ev('fx-ex'); place(box,host,'after');
    const url=cfg.tok?location.origin+'/x/'+cfg.tok:'', n=X.length, ok=n>=5;
    const dims=XQ.map(([k,l])=>{ const a=X.map(r=>+r[k]).filter(x=>x>=1); return {l,v:a.length?sc(mean(a)):null}; });
    const R={}; X.forEach(r=>{ if(r.reason) R[r.reason]=(R[r.reason]||0)+1; }); const rs=Object.entries(R).sort((a,b)=>b[1]-a[1]);
    const comm=X.filter(r=>/المدير المباشر|ضعف التواصل/.test(r.reason||'')).length;
    const cm=X.filter(r=>String(r.comment||'').trim()).sort((a,b)=>String(b.at).localeCompare(String(a.at))).slice(0,4);
    box.innerHTML='<div class="fx-wphead"><div><h2>استبيان المغادرة القصير</h2><p class="small muted">أرسل للموظف المغادر رابطاً من أربعة أسئلة في أقل من دقيقة: الوضوح، وسماع الصوت، والتقدير، والسبب الرئيسي. الإجابات مجهولة، ولا تظهر النتائج قبل 5 مشاركين حمايةً للخصوصية.</p></div>'
      +'<div class="fx-acts row">'+(url?'<button type="button" class="btn" data-ex="copy">نسخ الرابط</button><a class="btn primary" target="_blank" rel="noopener" href="'+esc(wa('شكراً لك على وقتك معنا. نرجو مساعدتنا بأربعة أسئلة قصيرة عن تجربتك (أقل من دقيقة، دون اسم):\n'+url))+'">أرسل للمغادر بالواتساب</a>':'<button type="button" class="btn primary" data-ex="on">أنشئ رابط الاستبيان</button>')+'</div></div>'
      +(url?'<div class="fx-url">'+esc(url)+'</div>':'')
      +(ok?'<div class="fx-exgrid"><div><h3>تجربة المغادرين <small class="muted">('+cnt(n,['إجابة واحدة','إجابتان','إجابات','إجابة'])+')</small></h3><div class="rp-bars fx-exbars">'+dims.map(d=>'<div><span>'+esc(d.l)+'</span><i><em style="width:'+Math.max(2,Math.round(d.v||0))+'%"></em></i><b>'+(d.v==null?'—':Math.round(d.v))+'</b></div>').join('')+'</div></div>'
          +'<div><h3>السبب الرئيسي للمغادرة</h3><div class="rp-bars fx-exbars">'+rs.map(([r,c])=>'<div><span>'+esc(r)+'</span><i><em style="width:'+Math.round(c/n*100)+'%"></em></i><b>'+Math.round(c/n*100)+'%</b></div>').join('')+'</div></div></div>'
          +(comm?'<div class="fx-ins">'+Math.round(comm/n*100)+'% من المغادرين ذكروا المدير المباشر أو ضعف التواصل سبباً رئيسياً، وهي أسباب يعالجها برنامج التواصل الداخلي مباشرة.</div>':'')
          +(cm.length?'<h3>ما الذي كان سيُبقيهم</h3><ul class="fx-excm">'+cm.map(r=>'<li>«'+esc(r.comment)+'»</li>').join('')+'</ul>':'')
        :'<p class="small muted">'+(url?'تظهر النتائج بعد 5 إجابات ('+n+' الآن).':'أنشئ الرابط، ثم أرسله لكل موظف في آخر أسبوع له.')+'</p>')
      +(url?'<div class="row"><button type="button" class="fx-nhdel" data-ex="off">إيقاف الرابط</button></div>':'');
  }
  document.addEventListener('click',async e=>{
    const b=e.target.closest('[data-ex]'); if(!b) return; const a=b.dataset.ex, cid=cidNow(), pre=P(cid);
    if(!raw){ toast('قاعدة البيانات غير متاحة'); return; }
    try{ const cfg=await doc(pre+'config/exit');
      if(a==='copy'){ if(cfg.tok) copy(location.origin+'/x/'+cfg.tok); return; }
      if(a==='on'){ b.disabled=true; const t=rid(22); await raw.doc('ex/'+t).set({cid,name:pubName(),active:true,created:new Date().toISOString()}); await raw.doc(pre+'config/exit').set({...cfg,tok:t}); toast('أُنشئ رابط الاستبيان'); }
      if(a==='off'){ if(!confirm('إيقاف رابط استبيان المغادرة؟ تبقى الإجابات السابقة محفوظة.')) return; if(cfg.tok) await raw.doc('ex/'+cfg.tok).update({active:false}).catch(()=>{}); await raw.doc(pre+'config/exit').set({...cfg,tok:null}); }
    }catch(err){ fail(); }
    xSig=''; paintEx();
  });

  /* ---------- scheduler ---------- */
  let q=false, running=false;
  async function scan(){ if(running) return; running=true; try{ for(const f of [paintLk,paintCc,paintRn,paintRnl,paintAq,paintScr,paintEx]) await f().catch(()=>{}); } finally{ running=false; } }
  function kick(){ if(q) return; q=true; requestAnimationFrame(()=>{ q=false; scan(); }); }
  new MutationObserver(m=>{ if(m.every(x=>x.target.closest&&x.target.closest('.fx-lk,.fx-cc,.fx-rn,.fx-rnl,.fx-aq,.fx-scr,.fx-ex,#fxRep,#fxToast'))) return; kick(); }).observe(document.documentElement,{childList:true,subtree:true});
  setInterval(kick,6000);
  if(window.CBX&&window.CBX.onSwitch) window.CBX.onSwitch(()=>{ lSig=cSig=rnSig=aSig=sSig=xSig=ccSig=''; lEv=''; cAI=null; rnEdit=false; aOpen=null; kick(); });
  window.addEventListener('hashchange',kick);
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',kick); else kick();
})();
