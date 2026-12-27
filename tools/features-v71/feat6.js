/* v71 أفكار 27 ديسمبر: توقّع بلوغ المستهدف قبل نهاية العقد · مكتبة صور الفعاليات مع الموافقة · تفاعل العميل مع بوابته وتقاريره.
   Adds only. Builds on v67 (coordinator links), v68 (monthly report), v69 (renewal file), v65 (client health). */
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
  const thisYm=()=>today().slice(0,7);
  const MON=['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
  const fdate=iso=>{ const t=pd(iso); if(isNaN(t)) return ''; const d=new Date(t); return d.getUTCDate()+' '+MON[d.getUTCMonth()]; };
  const monY=t=>{ const d=new Date(t); return MON[d.getUTCMonth()]+' '+d.getUTCFullYear(); };
  const monName=ym=>{ const m=String(ym||'').match(/^(\d{4})-(\d{2})/); return m?MON[+m[2]-1]+' '+m[1]:''; };
  const cnt=(n,f)=>n===1?f[0]:n===2?f[1]:n>=3&&n<=10?n+' '+f[2]:n+' '+f[3];
  const ago=n=>n<=0?'اليوم':n===1?'أمس':n===2?'قبل يومين':n<=10?'قبل '+n+' أيام':'قبل '+n+' يوماً';
  const toast=m=>{ let t=$('#fxToast'); if(!t){ t=document.createElement('div'); t.id='fxToast'; t.setAttribute('role','status'); document.body.append(t); } t.textContent=m; t.classList.add('on'); clearTimeout(t._h); t._h=setTimeout(()=>t.classList.remove('on'),2600); };
  let raw=null;
  (async()=>{ try{ raw=window.claude&&await window.claude.use('db'); }catch(e){ raw=null; } kick(); })();
  const P=cid=>(cid||'demo')==='demo'?'':'clients/'+cid+'/';
  const cidNow=()=>T(()=>window.CBX.cid)||'demo';
  async function coll(path){ if(!raw) return []; const s=await raw.collection(path).get(); return s.docs.map(d=>({id:d.id,...d.data()})); }
  async function doc(path){ if(!raw) return {}; const s=await raw.doc(path).get(); return (s.exists?s.data():{})||{}; }
  const cname=()=>{ const p=T(()=>U().prof())||{}; return String(p.name||'').trim()||'الجهة'; };
  const busy=box=>box&&box.contains(document.activeElement)&&/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName);
  const place=(box,ref)=>{ if(box.previousElementSibling!==ref) ref.after(box); };
  const copy=async u=>{ try{ await navigator.clipboard.writeText(u); toast('نُسخ'); }catch(e){ prompt('انسخ',u); } };
  const wa=text=>'https://wa.me/?text='+encodeURIComponent(text);
  const evList=()=>Object.entries(T(()=>U().events())||{}).map(([id,e])=>({id,...(e||{})})).filter(e=>e&&!e.example&&e.name);
  const evName=id=>{ const e=(T(()=>U().events())||{})[id]; return e&&e.name||''; };
  const ev=cls=>{ const b=document.createElement('section'); b.className='panel '+cls; return b; };
  const fail=()=>toast('تعذّر الحفظ. تحقق من الاتصال وحاول مجدداً.');
  const endOf=(c,r)=>/^\d{4}-\d{2}-\d{2}$/.test(r.end||'')?r.end:/^\d{4}-\d{2}-\d{2}$/.test(c.end||'')?c.end:'';

  /* ============ 1) توقّع بلوغ المستهدف ============ */
  const FC={ok:['في الطريق','ok'],push:['يحتاج دفعة','warn'],late:['لن يبلغه بالوتيرة الحالية','bad'],met:['بلغ المستهدف','ok'],na:['قراءات غير كافية','na']};
  function forecast(k,pts,endT){
    const good=k.lower?(v=>v<=k.t):(v=>v>=k.t);
    if(k.now!=null&&good(k.now)) return {s:'met'};
    if(pts.length<3||!endT) return {s:'na',n:pts.length};
    const n=pts.length, mx=pts.reduce((a,p)=>a+p.t,0)/n, my=pts.reduce((a,p)=>a+p.v,0)/n;
    const sxx=pts.reduce((a,p)=>a+(p.t-mx)**2,0); if(!sxx) return {s:'na',n};
    const b=pts.reduce((a,p)=>a+(p.t-mx)*(p.v-my),0)/sxx, a0=my-b*mx, at=t=>a0+b*t;
    const last=pts[pts.length-1], cur=k.now!=null?k.now:last.v, projEnd=at(endT);
    const toward=k.lower?b<0:b>0;
    let when=null; if(toward){ const tt=(k.t-a0)/b; if(isFinite(tt)&&tt>=last.t) when=tt; }
    if(when!=null&&when<=endT) return {s:'ok',when,proj:projEnd};
    const gap=Math.abs(k.t-cur), cover=toward?Math.abs(projEnd-cur):0;
    return {s:gap&&cover/gap>=0.6?'push':'late',when,proj:projEnd};
  }
  window.__fxForecast=forecast;
  async function kpiPoints(cid){
    const pre=P(cid), c=await doc(pre+'config/contract'), r=await doc(pre+'config/renewal'), h=await doc(pre+'config/kpihist');
    const K=(T(()=>U().kpis())||[]).filter(k=>k&&k.c&&k.t!=null&&isFinite(k.t));
    const start=/^\d{4}-\d{2}-\d{2}$/.test(c.start||'')?pd(c.start):null, end=endOf(c,r), endT=end?pd(end):null;
    const M=h.m||{};
    return {K,start,end,endT,M,pts:k=>{ const o=[]; if(k.base!=null&&isFinite(k.base)&&start!=null) o.push({t:start,v:+k.base});
      Object.keys(M).sort().forEach(ym=>{ const v=M[ym]&&M[ym][k.c]; if(v!=null&&isFinite(v)){ const t=Date.UTC(+ym.slice(0,4),+ym.slice(5,7)-1,15); if(start==null||t>start) o.push({t,v:+v}); } }); return o; }};
  }
  /* snapshot this month's KPI readings (team view only) */
  async function snap(cid){
    if(isPortal()||!raw) return; const K=(T(()=>U().kpis())||[]).filter(k=>k&&k.c&&k.now!=null&&isFinite(k.now)); if(!K.length) return;
    const pre=P(cid), h=await doc(pre+'config/kpihist'), m={...(h.m||{})}, ym=thisYm(), row={}; K.forEach(k=>row[k.c]=Math.round(k.now*100)/100);
    if(JSON.stringify(m[ym]||{})===JSON.stringify(row)) return; m[ym]=row;
    await raw.doc(pre+'config/kpihist').set({...h,m});
  }
  let fcSig='';
  async function paintFc(){
    const v=$('#v-dash'); if(!v||v.hidden) return; const host=$('.fx-rn',v)||$('.fx-rep',v)||$('.fx-roi',v); if(!host) return;
    let box=$('.fx-fc',v); if(isPortal()){ if(box) box.remove(); return; }
    const cid=cidNow(); await snap(cid).catch(()=>{});
    const D=await kpiPoints(cid), all=D.K.map(k=>{ const pts=D.pts(k); return {k,pts,f:forecast(k,pts,D.endT)}; }), rows=all.filter(x=>x.k.now!=null||x.pts.length), idle=all.length-rows.length;
    const late=rows.filter(x=>x.f.s==='late'||x.f.s==='push');
    const sum={late:rows.filter(x=>x.f.s==='late').length,push:rows.filter(x=>x.f.s==='push').length,at:today()};
    const h=await doc(P(cid)+'config/kpihist'); if(raw&&JSON.stringify({l:(h.sum||{}).late,p:(h.sum||{}).push})!==JSON.stringify({l:sum.late,p:sum.push})) await raw.doc(P(cid)+'config/kpihist').set({...h,sum}).catch(()=>{});
    const sig=cid+'|'+idle+'|'+JSON.stringify(rows.map(x=>[x.k.c,x.k.now,x.k.t,x.f.s,x.f.when&&Math.round(x.f.when/DAY)]))+'|'+D.end;
    if(box&&(sig===fcSig||busy(box))){ place(box,host); return; } fcSig=sig;
    if(!box) box=ev('fx-fc'); place(box,host);
    const fmt=(v,u)=>v==null||!isFinite(v)?'—':(Math.abs(v)<10&&v%1?(+v).toFixed(1):Math.round(v))+(u==='%'?'%':'');
    const ideas=x=>(T(()=>U().bankFor(x.k.c,2))||[]).slice(0,2);
    box.innerHTML='<div class="fx-wphead"><div><h2>توقّع بلوغ المستهدفات قبل نهاية العقد</h2><p class="small muted">تحفظ المنصة قراءة كل مؤشر مرة في الشهر، وترسم منها مع خط الأساس اتجاهاً يبيّن هل سيبلغ المؤشر مستهدفه بالوتيرة الحالية قبل '+(D.end?'نهاية العقد في '+esc(fdate(D.end))+' '+D.end.slice(0,4):'نهاية العقد')+'. لا يظهر توقع لمؤشر قراءاته أقل من ثلاث.</p></div>'
      +'<div class="fx-fck"><div class="fx-tile'+(sum.late?' low':'')+'"><span>لن تبلغ مستهدفها</span><b>'+sum.late+'</b></div><div class="fx-tile'+(sum.push?' mid':'')+'"><span>تحتاج دفعة</span><b>'+sum.push+'</b></div></div></div>'
      +(!D.end?'<div class="fx-ins">حدّد تاريخ نهاية العقد في «ملف التجديد السنوي» أعلاه ليبدأ التوقع.</div>':'')
      +(rows.length?'<table class="fx-lkt fx-fct"><thead><tr><th>المؤشر</th><th>الآن</th><th>المستهدف</th><th>التوقع</th><th>متى يبلغه</th></tr></thead><tbody>'
          +rows.map(x=>{ const st=FC[x.f.s]; return '<tr><td>'+esc(x.k.n)+'</td><td>'+fmt(x.k.now,x.k.u)+'</td><td>'+fmt(x.k.t,x.k.u)+'</td><td><span class="fx-fcs '+st[1]+'">'+st[0]+'</span>'+(x.f.s==='na'?'<small class="muted"> ('+x.f.n+' من 3)</small>':'')+'</td><td>'+(x.f.s==='met'?'—':x.f.when!=null?esc(monY(x.f.when)):x.f.s==='na'?'—':'خارج مدة العقد')+'</td></tr>'; }).join('')
          +'</tbody></table>'+(idle?'<p class="small muted fx-fcidle">'+(idle===1?'مؤشر واحد':idle===2?'مؤشران':idle+' مؤشرات')+' بلا أي قراءة بعد، فلا يظهر لها توقع حتى تُجمع بياناتها.</p>':'')
        :'<p class="small muted">'+(idle?'لا قراءات للمؤشرات بعد. يظهر التوقع بعد جمع بياناتها ثلاثة أشهر.':'حدّد المؤشرات ومستهدفاتها أولاً، ثم تبدأ المنصة حفظ قراءاتها الشهرية.')+'</p>')
      +(late.length?'<div class="fx-fcl"><h3>اقتراحات لرفع المؤشرات المتأخرة</h3>'+late.map(x=>{ const I=ideas(x); return '<div class="fx-fcli"><b>'+esc(x.k.n)+'</b>'+(I.length?'<ul>'+I.map(b=>'<li><b>'+esc(b.n)+'</b>: '+esc(String(b.idea||'').slice(0,150))+'</li>').join('')+'</ul>':'<p class="small muted">لا اقتراح مناسب في بنك الفعاليات لهذا المؤشر.</p>')+'</div>'; }).join('')+'</div>':'');
  }
  /* line on command-center cards */
  let fcCardSig='';
  async function paintFcCards(){
    const v=$('#v-start'); if(!v||v.hidden||isPortal()) return; const cards=$$('.cc-card[data-c]',v); if(!cards.length) return;
    const S={}; for(const c of cards){ const id=c.dataset.c; if(S[id]!==undefined) continue; S[id]=(await doc(P(id)+'config/kpihist')).sum||null; }
    const sig=JSON.stringify(S)+cards.map(c=>$('.fx-fcc',c)?1:0).join(''); if(sig===fcCardSig) return; fcCardSig=sig;
    cards.forEach(c=>{ const s=S[c.dataset.c]; let l=$('.fx-fcc',c); const n=s?(s.late||0)+(s.push||0):0;
      if(!n){ if(l) l.remove(); return; }
      const t=(n===1?'مؤشر واحد':n===2?'مؤشران':n+' مؤشرات')+' متأخر'+(n===2?'ان':n>2?'ة':'')+' عن مسار المستهدف';
      if(!l){ l=document.createElement('span'); l.className='fx-fcc'; c.append(l); } if(l.textContent!==t) l.textContent=t; l.classList.toggle('bad',!!(s.late)); });
  }

  /* ============ 2) مكتبة صور الفعاليات ============ */
  const PERM=[['pub','للنشر الداخلي'],['client','للعميل فقط'],['no','لا تُنشر'],['pending','تحتاج موافقة']];
  const permName=k=>(PERM.find(p=>p[0]===k)||PERM[3])[1];
  const phUrl=id=>'/api/photo/'+encodeURIComponent(id);
  async function shrink(file,max){
    const url=URL.createObjectURL(file);
    try{ const img=await new Promise((ok,no)=>{ const i=new Image(); i.onload=()=>ok(i); i.onerror=no; i.src=url; });
      const s=Math.min(1,max/Math.max(img.naturalWidth,img.naturalHeight)), w=Math.round(img.naturalWidth*s), h=Math.round(img.naturalHeight*s);
      const cv=document.createElement('canvas'); cv.width=w; cv.height=h; const cx=cv.getContext('2d'); cx.fillStyle='#fff'; cx.fillRect(0,0,w,h); cx.drawImage(img,0,0,w,h);
      let q=0.82, d=cv.toDataURL('image/jpeg',q); while(d.length>540000&&q>0.4){ q-=0.12; d=cv.toDataURL('image/jpeg',q); }
      return {data:d,w,h}; } finally { URL.revokeObjectURL(url); }
  }
  let phSig='', phEv='', phBusy=false, phOpen=null;
  async function paintPh(){
    const v=$('#v-events'); if(!v||v.hidden) return; const host=$('.fx-rd',v)||$('.fx-qz',v)||$('.fx-cc',v); if(!host) return;
    let box=$('.fx-ph',v); if(isPortal()){ if(box) box.remove(); return; }
    const cid=cidNow(), pre=P(cid), Ph=(await coll(pre+'photos')).sort((a,b)=>String(b.at).localeCompare(String(a.at)));
    const sig=cid+'|'+JSON.stringify(Ph)+'|'+phEv+'|'+phBusy+'|'+phOpen+'|'+evList().length;
    if(box&&(sig===phSig||busy(box))){ place(box,host); return; } phSig=sig;
    if(!box) box=ev('fx-ph'); place(box,host);
    const G={}; Ph.forEach(p=>(G[p.eid]=G[p.eid]||[]).push(p));
    const pend=Ph.filter(p=>p.perm==='pending').length, t=today();
    const E=evList().filter(e=>e.date&&e.date<=t).sort((a,b)=>String(b.date).localeCompare(String(a.date))).slice(0,60);
    const tile=p=>'<figure class="fx-phf'+(p.perm==='pending'?' pend':p.perm==='no'?' no':'')+'" data-id="'+esc(p.id)+'"><a href="'+phUrl(p.id)+'" target="_blank" rel="noopener"><img loading="lazy" src="'+phUrl(p.id)+'" alt="صورة من فعالية '+esc(evName(p.eid))+'"></a>'
      +'<figcaption><select data-phperm aria-label="إذن نشر الصورة">'+PERM.map(([k,l])=>'<option value="'+k+'"'+(k===(p.perm||'pending')?' selected':'')+'>'+l+'</option>').join('')+'</select>'
      +'<small class="muted">'+(p.by==='coord'?'من منسق '+esc(p.dept||'الإدارة'):'من الفريق')+'</small><button type="button" class="fx-nhdel" data-ph="del">حذف</button></figcaption></figure>';
    box.innerHTML='<div class="fx-wphead"><div><h2>مكتبة صور الفعاليات</h2><p class="small muted">مكان واحد لصور كل فعالية، يرفع فيه الفريق والمنسقون من روابطهم. لكل صورة إذن نشر، ويأخذ التقرير الشهري وملف التجديد ما أُذن بعرضه فقط («للنشر الداخلي» أو «للعميل فقط»). كل صورة تبدأ «تحتاج موافقة» حتى يختار الفريق إذنها، خصوصاً الصور التي تظهر فيها وجوه.</p></div>'
      +'<div class="fx-fck"><div class="fx-tile"><span>صور</span><b>'+Ph.length+'</b></div><div class="fx-tile'+(pend?' mid':'')+'"><span>تحتاج موافقة</span><b>'+pend+'</b></div></div></div>'
      +'<div class="fgrid fx-phform"><label class="f">الفعالية<select data-phf="eid"><option value="">اختر الفعالية</option>'+E.map(e=>'<option value="'+esc(e.id)+'"'+(e.id===phEv?' selected':'')+'>'+esc(e.name)+' · '+esc(fdate(e.date))+'</option>').join('')+'</select></label>'
        +'<label class="f">الصور<span class="fx-phpick"><input type="file" data-phf="files" accept="image/*" multiple><b>اختر الصور</b><i data-phf="cnt">لم تختر صوراً بعد</i></span></label>'
        +'<div class="fx-lkgo"><button type="button" class="btn primary" data-ph="up"'+(phBusy?' disabled':'')+'>'+(phBusy?'جارٍ الرفع…':'ارفع الصور')+'</button></div></div>'
      +(Object.keys(G).length?Object.entries(G).sort((a,b)=>String(b[1][0].at).localeCompare(String(a[1][0].at))).map(([eid,L])=>{ const open=phOpen===eid, show=open?L:L.slice(0,6);
          return '<div class="fx-lkg"><div class="fx-lkgh"><b>'+esc(evName(eid)||'فعالية محذوفة')+'</b><small class="muted">'+cnt(L.length,['صورة واحدة','صورتان','صور','صورة'])+'</small></div><div class="fx-phg">'+show.map(tile).join('')+'</div>'
            +(L.length>6?'<button type="button" class="btn fx-quiet" data-ph="more" data-e="'+esc(eid)+'">'+(open?'عرض أقل':'عرض كل الصور ('+L.length+')')+'</button>':'')+'</div>'; }).join('')
        :'<p class="small muted">لا صور بعد. اختر فعالية منفّذة وارفع صورها، أو اطلب من المنسقين رفعها من روابطهم.</p>');
  }
  document.addEventListener('change',e=>{ const s=e.target.closest('[data-phf="eid"]'); if(s) phEv=s.value; });
  document.addEventListener('change',e=>{ const f=e.target.closest('[data-phf="files"]'); if(!f) return; const n=(f.files||[]).length, c=f.parentNode.querySelector('[data-phf="cnt"]'); if(c) c.textContent=!n?'لم تختر صوراً بعد':n===1?'صورة واحدة':n===2?'صورتان':n<=10?n+' صور':n+' صورة'; });
  document.addEventListener('change',async e=>{
    const s=e.target.closest('.fx-ph [data-phperm]'); if(!s) return; const id=s.closest('.fx-phf').dataset.id;
    if(!raw){ toast('قاعدة البيانات غير متاحة'); return; }
    try{ await raw.doc(P(cidNow())+'photos/'+id).update({perm:s.value,permAt:new Date().toISOString()}); toast('حُفظ الإذن: '+permName(s.value)); }catch(err){ fail(); }
    phSig=''; paintPh();
  });
  document.addEventListener('click',async e=>{
    const b=e.target.closest('[data-ph]'); if(!b) return; const a=b.dataset.ph, cid=cidNow(), pre=P(cid);
    if(a==='more'){ phOpen=phOpen===b.dataset.e?null:b.dataset.e; phSig=''; return paintPh(); }
    if(!raw){ toast('قاعدة البيانات غير متاحة'); return; }
    if(a==='up'){ const box=b.closest('.fx-ph'), eid=$('[data-phf="eid"]',box).value, files=[...($('[data-phf="files"]',box).files||[])].filter(f=>/^image\//.test(f.type)).slice(0,20);
      if(!eid){ toast('اختر الفعالية'); return; } if(!files.length){ toast('اختر صورة واحدة على الأقل'); return; }
      phBusy=true; phSig=''; await paintPh(); let n=0;
      for(const f of files){ try{ const s=await shrink(f,1600);
          const r=await fetch('/api/photo',{method:'POST',headers:{'content-type':'application/json'},credentials:'same-origin',body:JSON.stringify({cid,data:s.data})}); const j=await r.json().catch(()=>({}));
          if(!r.ok||!j.id) throw 0; await raw.doc(pre+'photos/'+j.id).set({eid,perm:'pending',by:'team',w:s.w,h:s.h,at:new Date().toISOString()}); n++; }catch(err){} }
      phBusy=false; phEv=eid; toast(n===files.length?(n===1?'رُفعت الصورة':'رُفعت '+cnt(n,['','','صور','صورة'])):'رُفعت '+n+' من '+files.length+'. تعذّر رفع بعضها.'); }
    if(a==='del'){ const id=b.closest('.fx-phf').dataset.id; if(!confirm('حذف هذه الصورة نهائياً؟')) return;
      try{ await fetch('/api/photo',{method:'POST',headers:{'content-type':'application/json'},credentials:'same-origin',body:JSON.stringify({op:'del',id})}); await raw.doc(pre+'photos/'+id).delete(); }catch(err){ fail(); } }
    phSig=''; paintPh();
  });
  /* photos inside the monthly report and the renewal file (only allowed ones) */
  async function repPhotos(){
    const o=$('#fxRep'); if(!o||o.dataset.ph) return; const ctx=window.__fxRepCtx; if(!ctx) return; o.dataset.ph='1';
    const cid=cidNow(), pre=P(cid), E=await coll(pre+'events'), inR=d=>ctx.kind==='m'?String(d||'').slice(0,7)===ctx.ym:String(d||'')>=ctx.from&&String(d||'')<=ctx.to;
    const ids=new Set(E.filter(e=>!e.example&&inR(e.date)).map(e=>e.id)), nm={}; E.forEach(e=>nm[e.id]=e.name);
    const Ph=(await coll(pre+'photos')).filter(p=>ids.has(p.eid)&&(p.perm==='pub'||p.perm==='client')).sort((a,b)=>String(a.at).localeCompare(String(b.at))).slice(0,ctx.kind==='m'?6:9);
    if(ctx.kind==='m'&&isPortal()&&ctx.approved) seen('report',ctx.ym);
    const f=$('.rp-sheet .rp-f',o); if(!Ph.length||!f) return;
    const s=document.createElement('section'); s.className='rp-s fx-rpph'; s.innerHTML='<h2>صور من الفعاليات</h2><div class="fx-rpphg">'+Ph.map(p=>'<figure><img src="'+phUrl(p.id)+'" alt="'+esc(nm[p.eid]||'')+'"><figcaption>'+esc(nm[p.eid]||'')+'</figcaption></figure>').join('')+'</div>';
    f.before(s);
  }

  /* ============ 3) تفاعل العميل مع بوابته وتقاريره ============ */
  const seenOnce={};
  function seen(k,m){ const key=k+'|'+(m||''); if(seenOnce[key]) return; seenOnce[key]=1;
    fetch('/api/seen',{method:'POST',headers:{'content-type':'application/json'},credentials:'same-origin',body:JSON.stringify({k,m:m||''})}).catch(()=>{}); }
  async function engage(cid){
    const pre=P(cid), V=await coll(pre+'pvisit'), R=(await coll(pre+'reports')).filter(r=>r.approved).sort((a,b)=>b.id.localeCompare(a.id));
    const Ptok=(await coll('portal')).filter(p=>p.cid===cid&&p.active);
    const last=V.reduce((a,x)=>String(x.last||'')>a?String(x.last||''):a,''), lastT=last?Date.parse(last):null, days=lastT?Math.floor((now()-lastT)/DAY):null;
    const v30=new Set(V.filter(x=>pd(x.day)>=pd(today())-30*DAY).map(x=>x.vid)).size;
    const rep=R[0]||null, readers=rep?new Set(V.filter(x=>(x.rep||[]).includes(rep.id)).map(x=>x.vid)).size:0;
    const created=Ptok.map(p=>Date.parse(p.created||p.changed||0)).filter(isFinite).sort()[0]||null;
    const stale=Ptok.length&&((days!=null&&days>=30)||(days==null&&created&&now()-created>=30*DAY));
    return {has:!!Ptok.length,tok:Ptok[0]&&Ptok[0].id,days,v30,rep,readers,stale,never:days==null};
  }
  /* signal for the client-health index (v65) */
  window.__fxSeenSig=async cid=>{ try{ const g=await engage(cid); if(!g.has||!g.stale) return null;
    const bad=g.days!=null&&g.days>=60;
    return {lv:bad?'bad':'warn',why:g.never?'لم يفتح العميل بوابته منذ إرسال الرابط':'لم يفتح العميل بوابته منذ '+g.days+' يوماً',step:'أرسل له ملخص أرقام الشهر من «تفاعل العميل مع بوابته» في اللوحات'}; }catch(e){ return null; } };
  let peSig='';
  async function paintPe(){
    const v=$('#v-dash'); if(!v||v.hidden) return; const host=$('.fx-fc',v); if(!host) return;
    let box=$('.fx-pe',v); if(isPortal()){ if(box) box.remove(); return; }
    const cid=cidNow(), g=await engage(cid);
    const sig=cid+'|'+JSON.stringify(g);
    if(box&&(sig===peSig||busy(box))){ place(box,host); return; } peSig=sig;
    if(!box) box=ev('fx-pe'); place(box,host);
    const url=g.tok?location.origin+'/c/'+g.tok:'';
    const hl=g.rep&&g.rep.d&&Array.isArray(g.rep.d.hl)?g.rep.d.hl.slice(0,3):[];
    const msg='السلام عليكم، هذه أبرز أرقام برنامج التواصل الداخلي'+(g.rep?' لشهر '+monName(g.rep.id):'')+' في '+cname()+':\n'+(hl.length?hl.map(x=>'• '+x).join('\n'):'• تجدون آخر النتائج والفعاليات في بوابتكم')+(url?'\nالتفاصيل والتقرير كاملاً في بوابتكم: '+url:'');
    box.innerHTML='<div class="fx-wphead"><div><h2>تفاعل العميل مع بوابته وتقاريره</h2><p class="small muted">متى فتح فريق العميل بوابته، وكم شخصاً قرأ آخر تقرير شهري. قلة الاطلاع إشارة مبكرة على ضعف التجديد، وتدخل في مؤشر صحة العميل في مركز القيادة.</p></div></div>'
      +(!g.has?'<p class="small muted">لم يُنشأ رابط للعميل بعد. أنشئه من زر «رابط العميل» أعلى الصفحة.</p>'
        :'<div class="fx-pek"><div class="fx-tile'+(g.stale?' low':'')+'"><span>آخر دخول</span><b>'+(g.days==null?'—':esc(ago(g.days)))+'</b><i class="muted">'+(g.never?'لم يفتح البوابة بعد':'')+'</i></div>'
          +'<div class="fx-tile"><span>زوار آخر 30 يوماً</span><b>'+g.v30+'</b></div>'
          +'<div class="fx-tile'+(g.rep&&!g.readers?' mid':'')+'"><span>'+(g.rep?'قرّاء تقرير '+esc(monName(g.rep.id)):'التقرير الشهري')+'</span><b>'+(g.rep?g.readers:'—')+'</b><i class="muted">'+(g.rep?(g.readers?'':'لم يُفتح بعد'):'لا تقرير معتمد بعد')+'</i></div></div>'
          +(g.stale?'<div class="fx-ins fx-pewarn"><p>'+(g.never?'لم يفتح العميل بوابته منذ إرسال الرابط.':'لم يفتح العميل بوابته منذ '+g.days+' يوماً.')+' أرسل له ملخصاً قصيراً بأبرز أرقام الشهر:</p><p class="fx-qzai">'+esc(msg)+'</p><div class="row fx-aqact"><button type="button" class="btn" data-pe="copy">نسخ الرسالة</button><a class="btn primary" target="_blank" rel="noopener" href="'+esc(wa(msg))+'">أرسل بالواتساب</a></div></div>':''));
    box.dataset.msg=msg;
  }
  document.addEventListener('click',e=>{ const b=e.target.closest('[data-pe="copy"]'); if(b) copy(b.closest('.fx-pe').dataset.msg||''); });
  let peCardSig='';
  async function paintPeCards(){
    const v=$('#v-start'); if(!v||v.hidden||isPortal()) return; const cards=$$('.cc-card[data-c]',v); if(!cards.length) return;
    const S={}; for(const c of cards){ const id=c.dataset.c; if(S[id]!==undefined||id==='demo') continue; S[id]=await engage(id); }
    const sig=JSON.stringify(S)+cards.map(c=>$('.fx-pec',c)?1:0).join(''); if(sig===peCardSig) return; peCardSig=sig;
    cards.forEach(c=>{ const g=S[c.dataset.c]; let l=$('.fx-pec',c);
      if(!g||!g.has){ if(l) l.remove(); return; }
      const t='البوابة: '+(g.never?'لم تُفتح بعد':'آخر دخول '+ago(g.days))+(g.rep?' · قرأ تقرير '+monName(g.rep.id)+' '+(g.readers===0?'لا أحد':g.readers===1?'شخص واحد':g.readers===2?'شخصان':g.readers+' أشخاص'):'');
      if(!l){ l=document.createElement('span'); l.className='fx-pec'; c.append(l); } if(l.textContent!==t) l.textContent=t; l.classList.toggle('bad',!!g.stale); });
  }
  /* the client's own visit */
  function portalOpen(){ if(isPortal()&&!window.__fxNoSeen) seen('open'); }

  /* ---------- scheduler ---------- */
  let q=false, running=false;
  async function scan(){ if(running) return; running=true; try{ portalOpen(); for(const f of [paintFc,paintPe,paintFcCards,paintPeCards,paintPh,repPhotos]) await f().catch(()=>{}); } finally{ running=false; } }
  function kick(){ if(q) return; q=true; requestAnimationFrame(()=>{ q=false; scan(); }); }
  new MutationObserver(m=>{ if(m.every(x=>x.target.closest&&x.target.closest('.fx-fc,.fx-pe,.fx-ph,.fx-fcc,.fx-pec,.fx-rpph,#fxToast'))) return; kick(); }).observe(document.documentElement,{childList:true,subtree:true});
  setInterval(kick,6000);
  if(window.CBX&&window.CBX.onSwitch) window.CBX.onSwitch(()=>{ fcSig=peSig=phSig=fcCardSig=peCardSig=''; phEv=''; phOpen=null; kick(); });
  window.addEventListener('hashchange',kick);
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',kick); else kick();
})();
