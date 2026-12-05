/* v65 أفكار 5 ديسمبر: مؤشر صحة العميل · تقييم فوري للفعالية برمز QR · نبض الموظفين الأسبوعي.
   Adds only: no existing tab, card or tool is removed. QR answers land in the existing «responses» collection,
   so every existing metric (الفهم، الرضا، نية التطبيق، معدل الاستجابة، EIS) updates by itself. */
(function(){
  'use strict';
  const $=(q,r)=>(r||document).querySelector(q), $$=(q,r)=>[...(r||document).querySelectorAll(q)];
  const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const T=f=>{ try{ return f(); }catch(e){ return null; } };
  const U=()=>window.__ux||{};
  const isPortal=()=>document.body.classList.contains('portal')||!!window.__PORTAL||!!window.__CLIENT_APP;
  const DAY=864e5, now=()=>Date.now();
  const toast=m=>{ let t=$('#fxToast'); if(!t){ t=document.createElement('div'); t.id='fxToast'; t.setAttribute('role','status'); document.body.append(t); } t.textContent=m; t.classList.add('on'); clearTimeout(t._h); t._h=setTimeout(()=>t.classList.remove('on'),2600); };
  const rid=n=>[...crypto.getRandomValues(new Uint8Array(n||20))].map(x=>'abcdefghijklmnopqrstuvwxyz0123456789'[x%36]).join('');
  const pd=s=>{ const m=String(s||'').match(/^(\d{4})-(\d{2})-(\d{2})/); return m?Date.UTC(+m[1],+m[2]-1,+m[3]):NaN; };
  const mean=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:null;
  const f1=v=>v==null?'—':String(Math.round(v*10)/10);
  const f0=v=>v==null?'—':String(Math.round(v));
  const pts=n=>{ n=Math.round(Math.abs(n)); return n+' '+(n>=3&&n<=10?'نقاط':'نقطة'); };
  const sunday=t=>{ const x=(t==null?now():t)+3*36e5, d=new Date(x); return new Date(x-d.getUTCDay()*DAY).toISOString().slice(0,10); };

  /* ---------- data access (same store the platform uses) ---------- */
  let raw=null;
  (async()=>{ try{ raw=window.claude&&await window.claude.use('db'); }catch(e){ raw=null; } kick(); })();
  const P=cid=>(cid||'demo')==='demo'?'':'clients/'+cid+'/';
  const cidNow=()=>T(()=>window.CBX.cid)||'demo';
  const cache={};
  function snapSync(path){ /* shim keeps everything in memory; get() resolves immediately */ return cache[path]; }
  async function coll(path){ if(!raw) return []; const s=await raw.collection(path).get(); const r=s.docs.map(d=>({id:d.id,...d.data()})); cache[path]=r; return r; }
  async function doc(path){ if(!raw) return {}; const s=await raw.doc(path).get(); const r=s.exists?s.data():{}; cache[path]=r; return r||{}; }

  /* ---------- QR ---------- */
  const qrSvg=(text,cls)=>{ const q=window.qrcode(0,'M'); q.addData(text); q.make(); return q.createSvgTag({cellSize:4,margin:2,scalable:true}).replace('<svg ','<svg class="'+(cls||'fx-qr')+'" role="img" aria-label="رمز QR" '); };
  const linkOf=(k,tok)=>location.origin+'/'+k+'/'+tok;
  function printPoster(title,sub,url){
    const w=window.open('','_blank'); if(!w){ toast('اسمح بالنوافذ المنبثقة للطباعة'); return; }
    w.document.write('<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>'+esc(title)+'</title><style>body{font-family:"IBM Plex Sans Arabic",Tahoma,sans-serif;text-align:center;color:#14202E;margin:0;padding:48px 24px}img{height:70px}h1{font-size:34px;margin:28px 0 6px}p{font-size:20px;color:#5B6878;margin:0 0 24px}.qr{width:340px;height:340px;margin:0 auto}.qr svg{width:100%;height:100%}small{display:block;margin-top:18px;color:#5B6878;font-size:14px;direction:ltr}</style></head><body>'
      +'<img src="/logo-wide.png" alt="كلتشر بلد"><h1>'+esc(title)+'</h1><p>'+esc(sub)+'</p><div class="qr">'+qrSvg(url)+'</div><small>'+esc(url)+'</small><script>setTimeout(function(){print()},400)<\/script></body></html>');
    w.document.close();
  }
  const waShare=t=>'https://wa.me/?text='+encodeURIComponent(t);
  async function copy(t){ try{ await navigator.clipboard.writeText(t); toast('نُسخ الرابط'); }catch(e){ prompt('انسخ الرابط',t); } }

  /* ================= 1) تقييم فوري للفعالية برمز QR ================= */
  function pulsePhase(){ const b=$('#cBody .seg button[aria-pressed="true"]'); return b&&/قبلي/.test(b.textContent)?'pre':'post'; }
  let qBusy=false;
  async function paintEventQr(){
    const body=$('#cBody'); if(!body||isPortal()) return;
    const h2=$$('h2',body).find(x=>x.textContent.trim()==='استبيان النبض'); const host=h2&&h2.closest('.grid2');
    if(!host){ return; }
    const eid=($('#cEvent')||{}).value, ph=pulsePhase(); if(!eid) return;
    const key=eid+'_'+ph;
    if(qBusy) return; qBusy=true;
    try{
      const cid=cidNow(), map=await doc(P(cid)+'config/qrlinks'), tok=map[key], ev=(T(()=>U().events())||{})[eid]||{};
      const R=(await coll(P(cid)+'responses')).filter(r=>r.eventId===eid&&r.phase===ph&&r.src==='qr');
      const v=stampOf(cid,key,tok,R.length,ev.name); let box=$('.fx-qrbox',body);
      if(box&&box.dataset.v===v&&box.nextElementSibling===host) return;
      if(!box){ box=document.createElement('section'); box.className='panel fx-qrbox'; }
      if(box.nextElementSibling!==host) host.before(box);
      box.dataset.k=key; box.dataset.v=v;
      const phTxt=ph==='pre'?'قبل الفعالية (خط الأساس)':'بعد الفعالية';
      if(!tok){
        box.innerHTML='<div class="fx-qrhead"><div><h2>رابط ورمز QR للمشاركين</h2><p class="small muted">يمسح الحاضرون الرمز من جوالاتهم ويجيبون '+(ph==='pre'?'عن سؤالين':'عن 4 أسئلة')+' في أقل من 30 ثانية، دون تسجيل دخول. تصل الإجابات هنا مباشرة، وتتحدّث نتائج الفهم والرضا ونية التطبيق في اللوحات تلقائياً.</p></div>'
          +'<button type="button" class="btn primary" data-fx="mkq">أنشئ رمز التقييم '+(ph==='pre'?'القبلي':'البعدي')+'</button></div>';
      } else {
        const url=linkOf('q',tok);
        box.innerHTML='<div class="fx-qrwrap"><div class="fx-qrimg">'+qrSvg(url)+'</div><div class="fx-qrinfo">'
          +'<h2>رمز التقييم '+(ph==='pre'?'القبلي':'البعدي')+' جاهز</h2><p class="small muted">'+esc(ev.name||'')+' · '+phTxt+'. اطبعه على الشاشة أو المنصة أو الطاولات، أو أرسله في مجموعة الحضور.</p>'
          +'<div class="fx-stat"><b>'+f0(R.length)+'</b><span>إجابة وصلت عبر الرمز</span></div>'
          +'<div class="fx-url" dir="ltr">'+esc(url)+'</div>'
          +'<div class="row fx-acts"><button type="button" class="btn primary" data-fx="printq">اطبع الرمز</button><button type="button" class="btn" data-fx="copyq">نسخ الرابط</button><a class="btn" target="_blank" rel="noopener" href="'+esc(waShare('شاركنا رأيك في «'+(ev.name||'الفعالية')+'» خلال 30 ثانية، وإجابتك مجهولة: '+url))+'">أرسل في واتساب</a><button type="button" class="btn fx-quiet" data-fx="stopq">إيقاف الرابط</button></div>'
          +'</div></div>';
      }
    } finally { qBusy=false; }
  }
  const stampOf=(...a)=>a.join('|');
  document.addEventListener('click',async e=>{
    const b=e.target.closest('[data-fx]'); if(!b) return; const a=b.dataset.fx;
    if(!/q$/.test(a)) return;
    const eid=($('#cEvent')||{}).value, ph=pulsePhase(), key=eid+'_'+ph, cid=cidNow();
    if(!raw){ toast('قاعدة البيانات غير متاحة'); return; }
    const map=await doc(P(cid)+'config/qrlinks'), tok=map[key], ev=(T(()=>U().events())||{})[eid]||{};
    try{
      if(a==='mkq'){ b.disabled=true; const t=rid(22);
        await raw.doc('qr/'+t).set({cid,eid,phase:ph,name:ev.name||'',active:true,created:new Date().toISOString()});
        await raw.doc(P(cid)+'config/qrlinks').set({...map,[key]:t}); toast('أُنشئ رمز التقييم'); }
      if(a==='copyq'&&tok) copy(linkOf('q',tok));
      if(a==='printq'&&tok) printPoster(ev.name||'تقييم الفعالية',ph==='pre'?'امسح الرمز وأجب عن سؤالين قبل أن نبدأ':'امسح الرمز وشاركنا رأيك في 30 ثانية',linkOf('q',tok));
      if(a==='stopq'&&tok){ if(!confirm('إيقاف هذا الرابط؟ لن يستطيع أحد الإجابة منه بعد الآن، وتبقى الإجابات السابقة محفوظة.')) return;
        await raw.doc('qr/'+tok).update({active:false}); const m2={...map}; delete m2[key]; await raw.doc(P(cid)+'config/qrlinks').set(m2); toast('أُوقف الرابط'); }
    }catch(err){ toast('تعذّر الحفظ. تحقق من الاتصال وحاول مجدداً.'); }
    const box=$('.fx-qrbox'); if(box) box.dataset.v=''; paintEventQr();
  });

  /* shortcut on every event row: one tap to the QR rating of that event */
  function paintEventRows(){
    if(isPortal()) return;
    $$('#eventsList tr[data-ev]').forEach(tr=>{
      const cell=tr.lastElementChild&&tr.lastElementChild.querySelector('.row'); if(!cell||$('.fx-qrbtn',cell)) return;
      const b=document.createElement('button'); b.type='button'; b.className='btn fx-qrbtn'; b.textContent='رمز QR';
      b.title='رمز تقييم فوري يمسحه الحضور'; b.dataset.ev=tr.dataset.ev; cell.append(b);
    });
  }
  document.addEventListener('click',e=>{ const b=e.target.closest('.fx-qrbtn'); if(!b) return; T(()=>U().openCollect(b.dataset.ev,'pulse','post')); });

  /* ================= 2) نبض الموظفين الأسبوعي ================= */
  const WQ=[['a1','الانتماء والحماس','S2'],['a2','وضوح الأولويات','S3'],['a3','الثقة وصوت الموظف','S1']];
  const sc=v=>v==null?null:(v-1)/4*100;
  let wBusy=false, wSig='', box0=null;
  async function paintWeekly(){
    const v=$('#v-dash'); if(!v||v.hidden) return; if(wBusy) return;
    const cid=cidNow(), cfg=await doc(P(cid)+'config/wpulse'), rows=await coll(P(cid)+'wpulse'), evs=Object.values(T(()=>U().events())||{});
    const sig=cid+'|'+JSON.stringify(cfg)+'|'+rows.length+'|'+evs.length+'|'+isPortal()+'|'+Math.round(((box0=$('.fx-wp',v))?box0.clientWidth:0)/80);
    let box=$('.fx-wp',v); if(box&&sig===wSig) return; wSig=sig; wBusy=true;
    try{
      if(!box){ box=document.createElement('section'); box.className='panel fx-wp'; const anchor=$('#cpWrap',v)||v.lastElementChild; anchor.before(box); }
      const on=cfg.tok&&cfg.active!==false, url=on?linkOf('p',cfg.tok):'';
      /* weekly aggregation */
      const W={}; rows.forEach(r=>{ const k=r.wk||sunday(Date.parse(r.at)); (W[k]=W[k]||[]).push(r); });
      const weeks=[]; for(let i=11;i>=0;i--) weeks.push(sunday(now()-i*7*DAY));
      const agg=weeks.map(k=>{ const L=W[k]||[], n=L.length, ok=n>=5;
        const q=WQ.map(([a])=>ok?sc(mean(L.map(r=>+r[a]).filter(x=>x>=1))):null);
        const idx=ok?mean(q.filter(x=>x!=null)):null;
        const st=pd(k), en=st+7*DAY, E=evs.filter(e=>{ const d=pd(e.date); return d>=st&&d<en; }).map(e=>e.name).filter(Boolean);
        return {k,n,ok,q,idx,E,cm:ok?L.map(r=>r.comment).filter(Boolean):[]}; });
      const firstData=agg.findIndex(a=>a.n>0), shown=firstData<0?agg.slice(-6):agg.slice(Math.min(firstData,agg.length-6));
      const done=shown.filter(a=>a.ok), cur=done[done.length-1], prev=done[done.length-2];
      /* insight in plain words */
      let ins='';
      if(cur&&prev){ const d=cur.idx-prev.idx, best=WQ.map((w,i)=>[w[1],cur.q[i]-prev.q[i]]).sort((a,b)=>Math.abs(b[1])-Math.abs(a[1]))[0];
        ins=(Math.abs(d)<2?'النبض مستقر هذا الأسبوع':(d>0?'ارتفع النبض ':'انخفض النبض ')+pts(d))+(Math.abs(best[1])>=3?'، وأكبر تغيّر في «'+best[0]+'» ('+(best[1]>0?'+':'−')+f0(Math.abs(best[1]))+')':'')+'.'
          +(cur.E.length&&d>=2?' جاء ذلك في أسبوع «'+cur.E[0]+'».':'')+(prev.E.length&&d<=-2?' راجعوا أثر «'+prev.E[0]+'» وتوقيت الرسائل.':''); }
      else if(cur) ins='أول أسبوع مكتمل: مؤشر النبض '+f0(cur.idx)+' من 100. تظهر المقارنة من الأسبوع القادم.';
      else if(on) ins='بانتظار 5 إجابات على الأقل في الأسبوع لتظهر النتيجة، حفاظاً على سرية المشاركين.';
      /* chart */
      const bw=(box.clientWidth||640)-40, cw=Math.max(320,Math.min(640,bw)), ch=cw<480?220:190, pl=34, pr=10, pt=14, pb=44, gx=16, n=shown.length, xs=i=>pl+gx+(n<2?0:i*(cw-pl-pr-2*gx)/(n-1)), ys=v=>pt+(100-v)*(ch-pt-pb)/100;
      const line=(vals,cls)=>{ let d='', pen=false; vals.forEach((v,i)=>{ if(v==null){ pen=false; return; } d+=(pen?'L':'M')+xs(i).toFixed(1)+' '+ys(v).toFixed(1); pen=true; }); return d?'<path class="'+cls+'" d="'+d+'"/>':''; };
      const svg='<svg class="fx-chart" viewBox="0 0 '+cw+' '+ch+'" role="img" aria-label="مؤشر النبض الأسبوعي لآخر '+n+' أسابيع">'
        +[0,50,100].map(g=>'<line class="fx-grid" x1="'+pl+'" x2="'+(cw-pr)+'" y1="'+ys(g)+'" y2="'+ys(g)+'"/><text class="fx-ax" x="'+(pl-6)+'" y="'+(ys(g)+4)+'" text-anchor="end">'+g+'</text>').join('')
        +shown.map((a,i)=>a.E.length?'<line class="fx-evl" x1="'+xs(i)+'" x2="'+xs(i)+'" y1="'+pt+'" y2="'+(ch-pb)+'"><title>'+esc(a.E.join('، '))+'</title></line><circle class="fx-evd" cx="'+xs(i)+'" cy="'+(pt+2)+'" r="4"><title>'+esc(a.E.join('، '))+'</title></circle>':'').join('')
        +WQ.map((w,j)=>line(shown.map(a=>a.q[j]),'fx-l fx-l'+j)).join('')+line(shown.map(a=>a.idx),'fx-l fx-li')
        +shown.map((a,i)=>a.idx!=null?'<circle class="fx-pt" cx="'+xs(i)+'" cy="'+ys(a.idx)+'" r="4"><title>'+f0(a.idx)+' من 100 · '+a.n+' إجابة</title></circle>':'').join('')
        +shown.map((a,i)=>'<text class="fx-ax" x="'+xs(i)+'" y="'+(ch-pb+16)+'" text-anchor="middle">'+a.k.slice(8,10)+'/'+a.k.slice(5,7)+'</text><text class="fx-ax fx-n" x="'+xs(i)+'" y="'+(ch-pb+31)+'" text-anchor="middle">'+(a.n?a.n:'')+'</text>').join('')
        +'</svg>';
      const tile=(lbl,v,p,code)=>'<div class="fx-tile"><span>'+lbl+(code?' <small>'+code+'</small>':'')+'</span><b>'+f0(v)+'<small> / 100</small></b>'+(p!=null&&v!=null?'<i class="'+(v-p>=0?'up':'down')+'">'+(v-p>=0?'▲ ':'▼ ')+f0(Math.abs(v-p))+'</i>':'<i class="muted">—</i>')+'</div>';
      const admin=!isPortal();
      box.innerHTML='<div class="fx-wphead"><div><h2>نبض الموظفين الأسبوعي</h2><p class="small muted">ثلاثة أسئلة كل أسبوع برابط واحد ثابت، يجيب عنها الموظف في 20 ثانية دون تسجيل دخول. يربط المنحنى كل تغيّر بالفعالية التي سبقته، فيظهر الأثر بين تشخيص وآخر. لا تظهر نتيجة أسبوع فيه أقل من 5 إجابات.</p></div>'
        +(on?'':admin?'<button type="button" class="btn primary" data-fx="wpOn">فعّل نبض الأسبوع</button>':'')+'</div>'
        +(on?'<div class="fx-wpgrid"><div class="fx-wpmain">'
          +'<div class="fx-tiles">'+tile('مؤشر النبض',cur&&cur.idx,prev&&prev.idx)+WQ.map((w,j)=>tile(w[1],cur&&cur.q[j],prev&&prev.q[j],w[2])).join('')+'</div>'
          +(ins?'<p class="fx-ins">'+esc(ins)+'</p>':'')
          +'<div class="fx-chartw">'+svg+'</div><div class="fx-leg"><span class="li">المؤشر العام</span><span class="l0">الانتماء</span><span class="l1">الوضوح</span><span class="l2">الثقة</span><span class="le">أسبوع فيه فعالية</span><span class="muted">الرقم تحت كل أسبوع = عدد الإجابات</span></div>'
          +(cur&&cur.cm.length?'<details class="fx-cm"><summary>ماذا قال الموظفون هذا الأسبوع ('+cur.cm.length+')</summary><ul>'+cur.cm.slice(-8).reverse().map(c=>'<li>'+esc(c)+'</li>').join('')+'</ul></details>':'')
          +'</div><aside class="fx-wpside"><div class="fx-qrimg">'+qrSvg(url)+'</div><div class="fx-url" dir="ltr">'+esc(url)+'</div>'
          +'<div class="fx-acts col"><a class="btn primary" target="_blank" rel="noopener" href="'+esc(waShare('نبض الأسبوع: ثلاثة أسئلة في 20 ثانية، وإجابتك مجهولة تماماً. رأيك يصنع فرقاً 👇\n'+url))+'">أرسل رابط الأسبوع في واتساب</a><button type="button" class="btn" data-fx="wpCopy">نسخ الرابط</button><button type="button" class="btn" data-fx="wpPrint">اطبع ملصق الرمز</button>'
          +(admin?'<button type="button" class="btn fx-quiet" data-fx="wpOff">إيقاف النبض</button>':'')+'</div>'
          +'<p class="small muted">الرابط ثابت لا يتغيّر. أرسله كل أحد صباحاً، ويستطيع كل موظف الإجابة مرة واحدة في الأسبوع.</p></aside></div>'
          :'<ol class="fx-how"><li><b>فعّل</b> فيُنشأ رابط ثابت ورمز QR لهذا العميل.</li><li><b>أرسل</b> الرابط كل أحد في مجموعة الموظفين أو بالبريد، أو اطبع الملصق.</li><li><b>تابع</b> المنحنى هنا وفي تطبيق العميل، مع الفعاليات على الخط نفسه.</li></ol>');
    } finally { wBusy=false; }
  }
  document.addEventListener('click',async e=>{
    const b=e.target.closest('[data-fx^="wp"]'); if(!b) return; const a=b.dataset.fx, cid=cidNow();
    if(!raw){ toast('قاعدة البيانات غير متاحة'); return; }
    const cfg=await doc(P(cid)+'config/wpulse'), url=cfg.tok?linkOf('p',cfg.tok):'';
    const nm=T(()=>(window.__ux.clientRows().find(x=>x.id===cid)||{}).name)||'';
    try{
      if(a==='wpOn'){ b.disabled=true; const t=cfg.tok||rid(22);
        await raw.doc('wp/'+t).set({cid,name:/تجريبية/.test(nm)?'':nm,active:true,created:new Date().toISOString()});
        await raw.doc(P(cid)+'config/wpulse').set({tok:t,active:true,started:cfg.started||new Date().toISOString().slice(0,10)}); toast('فُعّل نبض الأسبوع'); }
      if(a==='wpCopy'&&url) copy(url);
      if(a==='wpPrint'&&url) printPoster('نبض الأسبوع','ثلاثة أسئلة في 20 ثانية · إجابتك مجهولة',url);
      if(a==='wpOff'&&cfg.tok){ if(!confirm('إيقاف نبض الأسبوع؟ يتوقف الرابط، وتبقى النتائج السابقة محفوظة.')) return;
        await raw.doc('wp/'+cfg.tok).update({active:false}); await raw.doc(P(cid)+'config/wpulse').set({...cfg,active:false}); toast('أُوقف النبض'); }
    }catch(err){ toast('تعذّر الحفظ. تحقق من الاتصال وحاول مجدداً.'); }
    wSig=''; paintWeekly();
  });

  /* ================= 3) مؤشر صحة العميل ================= */
  const HL={ok:['سليم','ok'],warn:['يحتاج انتباهاً','warn'],bad:['في خطر','bad'],new:['بداية الرحلة','new']};
  async function healthOf(cid){
    const p=P(cid), E=await coll(p+'events'), A=await doc(p+'config/annual'), R=await coll(p+'responses'), WP=await coll(p+'wpulse');
    const t=Date.UTC(new Date().getFullYear(),new Date().getMonth(),new Date().getDate());
    const real=E.filter(e=>!e.example), past=real.filter(e=>pd(e.date)<=t).sort((a,b)=>pd(b.date)-pd(a.date)), next=real.filter(e=>pd(e.date)>t&&pd(e.date)-t<=30*DAY);
    const sig=[]; const add=(lv,why,step)=>sig.push({lv,why,step});
    const nSel=Object.keys(A.sel||{}).length;
    if(!real.length&&!nSel&&A.status!=='submitted'&&A.status!=='approved') return {s:'new',why:'لم تبدأ مرحلة التنفيذ بعد',step:'أكمل خطوات الرحلة حتى اعتماد خطة السنة',sig:[]};
    if(A.status==='submitted'){ const d=Math.floor((t-pd(A.submitted&&A.submitted.date))/DAY);
      if(d>=14) add('bad','خطة السنة بانتظار الاعتماد منذ '+d+' يوماً','اطلب اجتماعاً قصيراً مع صاحب الاعتماد واعرض الخطة من «عرض للعميل»');
      else if(d>=7) add('warn','خطة السنة بانتظار الاعتماد منذ '+d+' أيام','ذكّر صاحب الاعتماد برسالة قصيرة ورابط البوابة'); }
    const noData=past.filter(e=>t-pd(e.date)>3*DAY&&t-pd(e.date)<=60*DAY&&e.attended==null&&e.reach==null&&!R.some(r=>r.eventId===e.id));
    if(noData.length>=3) add('bad',noData.length+' فعاليات منفّذة بلا أي بيانات حضور أو تقييم','سجّل الحضور واستخدم رمز QR في الفعالية القادمة');
    else if(noData.length) add('warn','«'+noData[0].name+'» منفّذة بلا بيانات حضور أو تقييم','سجّل الحضور من «جمع البيانات»');
    if(A.status==='approved'||real.length){ const last=past[0], d=last?Math.floor((t-pd(last.date))/DAY):null;
      if(!next.length&&(d==null||d>45)) add(d!=null&&d>75?'bad':'warn',d==null?'لا فعاليات منفّذة بعد رغم اعتماد الخطة':'لا فعاليات منذ '+d+' يوماً، ولا فعالية مجدولة في الشهر القادم','جدول الفعالية القادمة من التقويم السنوي'); }
    const sat=R.filter(r=>r.phase==='post'&&+r.q3>=1&&now()-Date.parse(r.at||0)<=90*DAY).map(r=>+r.q3);
    if(sat.length>=5){ const m=mean(sat); if(m<3) add('bad','رضا الحضور منخفض: '+f1(m)+' من 5','راجع ملاحظات المشاركين وأعد تصميم الفعالية القادمة'); else if(m<3.6) add('warn','رضا الحضور متوسط: '+f1(m)+' من 5','اقرأ ملاحظات المشاركين واختر تحسيناً واحداً واضحاً'); }
    const W={}; WP.forEach(r=>{ const k=r.wk||sunday(Date.parse(r.at)); (W[k]=W[k]||[]).push(r); });
    const ks=Object.keys(W).filter(k=>W[k].length>=5&&k<sunday()).sort(), ix=k=>mean(WQ.map(([a])=>sc(mean(W[k].map(r=>+r[a]).filter(x=>x>=1)))).filter(x=>x!=null));
    if(ks.length>=2){ const c=ix(ks[ks.length-1]), b=mean(ks.slice(-4,-1).map(ix)); const d=b-c;
      if(d>=10) add('bad','نبض الموظفين انخفض '+pts(d)+' عن متوسط الأسابيع السابقة','اجتماع قصير مع القيادة لرسالة توضيحية هذا الأسبوع');
      else if(d>=5) add('warn','نبض الموظفين انخفض '+pts(d),'راجع تعليقات الموظفين في لوحة النبض'); }
    const lv=sig.some(x=>x.lv==='bad')?'bad':sig.length?'warn':'ok';
    const top=sig.sort((a,b)=>(b.lv==='bad')-(a.lv==='bad'))[0];
    const good=[]; if(next.length) good.push(next.length===1?'فعالية واحدة مجدولة هذا الشهر':next.length===2?'فعاليتان مجدولتان هذا الشهر':next.length+' فعاليات مجدولة هذا الشهر'); if(sat.length>=5) good.push('رضا '+f1(mean(sat))+' من 5'); if(A.status==='approved') good.push('الخطة معتمدة');
    return {s:lv,why:top?top.why:(good.join(' · ')||'الفعاليات والاعتمادات في وقتها'),step:top?top.step:'استمر، وراجع اللوحات نهاية الشهر',sig};
  }
  let hBusy=false, hSig='';
  async function paintHealth(){
    const g=$('#v-start .cc-grid'); if(!g||$('#v-start').hidden||isPortal()||!raw||hBusy) return;
    const cards=$$('.cc-card[data-c]',g); if(!cards.length) return;
    hBusy=true;
    try{
      const res={}; for(const c of cards) res[c.dataset.c]=await healthOf(c.dataset.c);
      const sig=JSON.stringify(res)+cards.map(c=>c.dataset.c+($('.fx-hl',c)?1:0)).join();
      if(sig===hSig&&$('.fx-hsum',g.parentNode)) return; hSig=sig;
      cards.forEach(c=>{ const r=res[c.dataset.c]; if(!r) return; let el=$('.fx-hl',c);
        if(!el){ el=document.createElement('span'); el.className='fx-hl'; const nx=$('.cc-next',c); (nx||c.lastElementChild).before(el); }
        el.className='fx-hl '+HL[r.s][1]; el.title='مؤشر صحة العميل';
        el.innerHTML='<span class="fx-hdot" aria-hidden="true"></span><span class="fx-htx"><b>'+HL[r.s][0]+'</b><small>'+esc(r.why)+'</small>'+(r.s==='ok'||r.s==='new'?'':'<small class="fx-hstep">المقترح: '+esc(r.step)+'</small>')+'</span>'; });
      const need=cards.filter(c=>res[c.dataset.c]&&/bad|warn/.test(res[c.dataset.c].s));
      let sum=$('.fx-hsum',g.parentNode);
      if(!sum){ sum=document.createElement('div'); sum.className='fx-hsum'; sum.setAttribute('role','status'); g.before(sum); }
      const nm=c=>($('.cc-nm b',c)||{}).textContent||'';
      sum.innerHTML=need.length?'<span class="fx-hdot warn" aria-hidden="true"></span><span><b>'+(need.length===1?'عميل واحد يحتاج انتباهك':need.length===2?'عميلان يحتاجان انتباهك':need.length+' عملاء يحتاجون انتباهك')+':</b> '+need.map(c=>'<button type="button" class="fx-hgo" data-c="'+esc(c.dataset.c)+'">'+esc(nm(c))+'</button>').join('، ')+'</span>'
        :'<span class="fx-hdot ok" aria-hidden="true"></span><span><b>كل العملاء على المسار.</b> مؤشر الصحة يُحسب من الاعتمادات المعلّقة، وبيانات الفعاليات، ورضا الحضور، ونبض الموظفين.</span>';
    } finally { hBusy=false; }
  }
  document.addEventListener('click',e=>{ const b=e.target.closest('.fx-hgo'); if(!b) return; const c=$('.cc-card[data-c="'+b.dataset.c+'"]'); if(c) c.click(); });

  /* ---------- scheduler ---------- */
  let q=false;
  function scan(){ T(paintEventRows); paintEventQr().catch(()=>{}); paintWeekly().catch(()=>{}); paintHealth().catch(()=>{}); }
  function kick(){ if(q) return; q=true; requestAnimationFrame(()=>{ q=false; scan(); }); }
  new MutationObserver(m=>{ if(m.every(x=>x.target.closest&&x.target.closest('.fx-wp,.fx-qrbox,.fx-hl,.fx-hsum,#fxToast'))) return; kick(); }).observe(document.documentElement,{childList:true,subtree:true});
  setInterval(kick,6000);
  window.addEventListener('hashchange',kick);
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',kick); else kick();
})();
