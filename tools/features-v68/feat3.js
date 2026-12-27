/* v68 أفكار 7 و8 ديسمبر: قلتم وفعلنا · التقرير الشهري · تنبيه انخفاض النبض · رحلة الموظف الجديد · بطاقة المدير الأسبوعية · المقارنة مع متوسط القطاع.
   Adds only. Builds on v65 (weekly pulse, QR) and v67 (departments, ROI). */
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
  const addDays=(iso,n)=>new Date(pd(iso)+n*DAY).toISOString().slice(0,10);
  const sunday=t=>{ const d=ksa(t); return new Date(d.getTime()-d.getUTCDay()*DAY).toISOString().slice(0,10); };
  const MON=['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
  const monName=ym=>MON[+ym.slice(5,7)-1]+' '+ym.slice(0,4);
  const fdate=iso=>{ const t=pd(iso); if(isNaN(t)) return ''; const d=new Date(t); return d.getUTCDate()+' '+MON[d.getUTCMonth()]; };
  const sar=v=>v==null||!isFinite(v)?'—':Math.round(v).toLocaleString('en-US')+' ريال';
  const toast=m=>{ let t=$('#fxToast'); if(!t){ t=document.createElement('div'); t.id='fxToast'; t.setAttribute('role','status'); document.body.append(t); } t.textContent=m; t.classList.add('on'); clearTimeout(t._h); t._h=setTimeout(()=>t.classList.remove('on'),2600); };
  let raw=null; (async()=>{ try{ raw=window.claude&&await window.claude.use('db'); }catch(e){ raw=null; } kick(); })();
  const P=cid=>(cid||'demo')==='demo'?'':'clients/'+cid+'/';
  const cidNow=()=>T(()=>window.CBX.cid)||'demo';
  async function coll(path){ if(!raw) return []; const s=await raw.collection(path).get(); return s.docs.map(d=>({id:d.id,...d.data()})); }
  async function doc(path){ if(!raw) return {}; const s=await raw.doc(path).get(); return (s.exists?s.data():{})||{}; }
  const cname=()=>{ const p=T(()=>U().prof())||{}; return String(p.name||'').trim()||'الجهة'; };
  const sc=v=>(v-1)/4*100;
  const WQ=[['a1','الانتماء','S2'],['a2','الوضوح','S3'],['a3','الثقة','S1']];
  const WQL={a1:'الانتماء والحماس',a2:'وضوح الأولويات',a3:'الثقة وصوت الموظف'};
  const idx=R=>{ const q=WQ.map(([k])=>{ const v=R.map(r=>+r[k]).filter(x=>x>=1); return v.length?sc(mean(v)):null; }).filter(x=>x!=null); return q.length?mean(q):null; };
  const dimOf=R=>WQ.map(([k,n,kp])=>{ const v=R.map(r=>+r[k]).filter(x=>x>=1); return {k,n,kp,v:v.length?sc(mean(v)):null}; });
  const weeks=R=>{ const W={}; R.forEach(r=>{ const k=r.wk||sunday(Date.parse(r.at)); (W[k]=W[k]||[]).push(r); }); return W; };
  const busy=box=>box&&box.contains(document.activeElement)&&/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName);
  const keepOpen=(box,f)=>{ const o=box?$$('details',box).map(d=>d.open):[]; f(); $$('details',box).forEach((d,i)=>{ if(o[i]) d.open=true; }); };
  const place=(box,ref,how)=>{ if(how==='after'){ if(box.previousElementSibling!==ref) ref.after(box); } else { if(box.nextElementSibling!==ref) ref.before(box); } };
  const copy=async u=>{ try{ await navigator.clipboard.writeText(u); toast('نُسخ'); }catch(e){ prompt('انسخ',u); } };
  const waLink=(phone,text)=>'https://wa.me/'+String(phone||'').replace(/\D/g,'').replace(/^0(5\d{8})$/,'966$1')+'?text='+encodeURIComponent(text);

  /* ============ 3) من المؤشر إلى الفعل: تنبيه الانخفاض مع فعاليات مقترحة ============ */
  let aSig='';
  async function paintAlert(){
    const v=$('#v-dash'); if(!v||v.hidden||isPortal()) return; const wp=$('.fx-wp',v); if(!wp) return;
    const cid=cidNow(), rows=await coll(P(cid)+'wpulse'), seen=await doc(P(cid)+'config/pulsealert');
    const W=weeks(rows), cur=sunday(), ks=Object.keys(W).filter(k=>W[k].length>=5&&k<cur).sort();
    let al=null;
    if(ks.length>=2){
      const last=ks[ks.length-1], prev=ks.slice(-4,-1), c=idx(W[last]), b=mean(prev.map(k=>idx(W[k])));
      const dl=dimOf(W[last]), dp=WQ.map(([k])=>mean(prev.map(w=>{ const x=W[w].map(r=>+r[k]).filter(z=>z>=1); return x.length?sc(mean(x)):null; }).filter(z=>z!=null)));
      const drops=dl.map((d,i)=>({...d,d:dp[i]!=null&&d.v!=null?dp[i]-d.v:0})).sort((x,y)=>y.d-x.d||(x.v-y.v));
      const D={}; [...ks.slice(-2)].forEach(k=>W[k].forEach(r=>{ if(r.dept) (D[r.dept]=D[r.dept]||{n:[],o:[]}).n.push(r); }));
      ks.slice(-4,-2).forEach(k=>W[k].forEach(r=>{ if(r.dept) (D[r.dept]=D[r.dept]||{n:[],o:[]}).o.push(r); }));
      const dd=Object.entries(D).filter(([,x])=>x.n.length>=5&&x.o.length>=5).map(([d,x])=>({d,drop:idx(x.o)-idx(x.n)})).filter(x=>x.drop>=10).sort((a,b)=>b.drop-a.drop);
      if((b-c>=10)||dd.length) al={wk:last,org:b-c>=10?Math.round(b-c):0,cur:Math.round(c),dim:drops[0],depts:dd};
    }
    const sig=cid+'|'+JSON.stringify(al)+'|'+JSON.stringify(seen)+'|'+Object.keys(T(()=>U().events())||{}).length;
    let box=$('.fx-al',v);
    if(!al||seen.wk===al.wk){ if(box) box.remove(); aSig=''; return; }
    if(box&&sig===aSig){ place(box,wp,'before'); return; } aSig=sig;
    if(!box){ box=document.createElement('section'); box.className='panel fx-al'; box.setAttribute('role','alert'); }
    place(box,wp,'before');
    const ideas=T(()=>U().bankFor(al.dim.kp,2))||[];
    const what=al.org?'انخفض نبض الموظفين '+al.org+' نقطة عن متوسط الأسابيع السابقة (الآن '+al.cur+' من 100)':'انخفض نبض '+(al.depts.length===1?'إدارة':'إدارات')+' '+al.depts.map(x=>'«'+esc(x.d)+'»').join(' و');
    box.innerHTML='<div class="fx-alhead"><span class="fx-hdot bad" aria-hidden="true"></span><div><h2>'+what+'</h2>'
      +'<p class="small">أضعف بُعد: <b>'+esc(WQL[al.dim.k])+'</b>'+(al.dim.v!=null?' ('+Math.round(al.dim.v)+' من 100'+(al.dim.d>0?'، انخفض '+Math.round(al.dim.d):'')+')':'')
      +(al.org&&al.depts.length?'. الإدارات الأكثر انخفاضاً: '+al.depts.slice(0,3).map(x=>esc(x.d)+' (−'+Math.round(x.drop)+')').join('، '):'')+'.</p></div></div>'
      +(ideas.length?'<p class="small muted fx-alsub">فعاليتان من بنك الفعاليات تعالجان هذا البُعد ولم تُضافا بعد:</p><div class="fx-alideas">'+ideas.map(b=>'<div class="fx-alidea"><b>'+esc(b.n)+'</b><small>'+esc(b.ax||'')+'</small><p>'+esc(String(b.idea||'').slice(0,170))+(String(b.idea||'').length>170?'…':'')+'</p><button type="button" class="btn primary" data-al="add" data-id="'+esc(b.id)+'">أضف للتقويم بعد 10 أيام</button></div>').join('')+'</div>'
        :'<p class="small muted fx-alsub">كل فعاليات البنك المناسبة لهذا البُعد مضافة من قبل. راجع تعليقات الموظفين في لوحة النبض.</p>')
      +'<div class="row fx-alfoot"><button type="button" class="btn fx-quiet" data-al="seen">تم التعامل معه</button></div>';
  }
  document.addEventListener('click',async e=>{
    const b=e.target.closest('[data-al]'); if(!b||!raw) return; const cid=cidNow();
    if(b.dataset.al==='add'){ b.disabled=true; const ok=await T(()=>U().bankAdd(b.dataset.id,addDays(today(),10))); if(ok){ b.textContent='أُضيفت ✓'; toast('أُضيفت الفعالية إلى التقويم'); } else { b.disabled=false; toast('تعذّرت الإضافة'); } aSig=''; }
    if(b.dataset.al==='seen'){ const box=b.closest('.fx-al'); const rows=await coll(P(cid)+'wpulse'); const W=weeks(rows), ks=Object.keys(W).filter(k=>W[k].length>=5&&k<sunday()).sort(); await raw.doc(P(cid)+'config/pulsealert').set({wk:ks[ks.length-1]||'',at:new Date().toISOString()}); if(box) box.remove(); toast('سيظهر التنبيه مجدداً إذا انخفض النبض في أسبوع قادم'); }
  });

  /* ============ 6) المقارنة مع متوسط القطاع ============ */
  let bSig='', bAt=0, bCache=null;
  const secOf=c=>String((c&&(c.sector||c.industry))||'').trim();
  async function metricsOf(cid){
    const pre=P(cid), rows=await coll(pre+'wpulse'), E=await coll(pre+'events');
    const from=sunday(now()-28*DAY), cur=sunday(), R=rows.filter(r=>(r.wk||'')>=from&&(r.wk||'')<cur);
    const t0=now()-120*DAY; let inv=0, att=0; E.forEach(e=>{ const t=pd(e.date); if(e.example||!(t>=t0&&t<=now())) return; if(+e.invited>0&&+e.attended>=0){ inv+=+e.invited; att+=Math.min(+e.attended,+e.invited); } });
    return {pulse:R.length>=5?idx(R):null,att:inv?att/inv*100:null};
  }
  async function paintBench(){
    const v=$('#v-dash'); if(!v||v.hidden) return; const wp=$('.fx-wp',v); if(!wp) return; const cid=cidNow();
    let B;
    if(isPortal()) B=await doc(P(cid)+'config/bench');
    else {
      if(bCache&&bCache.cid===cid&&now()-bAt<60000) B=bCache.B;
      else {
        const all=T(()=>U().clients())||{}, me=all[cid]||T(()=>U().prof())||{}, sec=secOf(me);
        const peers=Object.entries(all).filter(([id,c])=>id!==cid&&id!=='demo'&&c&&!c.archived&&sec&&secOf(c)===sec).map(([id])=>id);
        const M=[]; for(const id of peers) M.push(await metricsOf(id));
        const own=await metricsOf(cid), avg=k=>{ const x=M.map(m=>m[k]).filter(z=>z!=null); return {n:x.length,v:x.length>=3?mean(x):null}; };
        B={sector:sec,peers:peers.length,pulse:{own:own.pulse,...avg('pulse')},att:{own:own.att,...avg('att')}};
        if(sec){ bCache={cid,B}; bAt=now(); }
        const pub={sector:sec,pulse:B.pulse.v!=null?{own:B.pulse.own,v:B.pulse.v,n:B.pulse.n}:null,att:B.att.v!=null?{own:B.att.own,v:B.att.v,n:B.att.n}:null};
        const old=await doc(P(cid)+'config/bench'); const rd=x=>x==null?null:Math.round(x);
        const k=o=>JSON.stringify([o.sector,o.pulse&&[rd(o.pulse.own),rd(o.pulse.v),o.pulse.n],o.att&&[rd(o.att.own),rd(o.att.v),o.att.n]]);
        if(raw&&k(old)!==k(pub)) T(()=>raw.doc(P(cid)+'config/bench').set({...pub,at:new Date().toISOString()}));
      }
    }
    const ok=B&&((B.pulse&&B.pulse.v!=null)||(B.att&&B.att.v!=null));
    let box=$('.fx-bench',v);
    if(isPortal()&&!ok){ if(box) box.remove(); return; }
    const sig=cid+JSON.stringify(B); if(box&&sig===bSig){ place(box,wp,'before'); return; } bSig=sig;
    if(!box){ box=document.createElement('section'); box.className='panel fx-bench'; }
    place(box,wp,'before');
    const tile=(lab,x,u)=>{ if(!x||x.v==null) return ''; const d=x.own!=null?x.own-x.v:null;
      return '<div class="fx-tile"><span>'+lab+'</span><b>'+(x.own==null?'—':Math.round(x.own)+u)+'</b><i class="'+(d==null?'muted':d>=0?'up':'down')+'">متوسط القطاع '+Math.round(x.v)+u+(d==null?'':' · '+(d>=0?'أعلى بـ ':'أقل بـ ')+Math.abs(Math.round(d)))+'</i></div>'; };
    box.innerHTML='<div class="fx-benchhead"><h2>المقارنة مع متوسط القطاع</h2><p class="small muted">'+(B&&B.sector?'متوسط جهات قطاع «'+esc(B.sector)+'» من عملاء كلتشر بلد، دون أي أسماء. النبض لآخر 4 أسابيع، والحضور لآخر 4 أشهر.':'')+'</p></div>'
      +(ok?'<div class="fx-benchtiles">'+tile('مؤشر النبض',B.pulse,'')+tile('نسبة حضور الفعاليات',B.att,'%')+'</div>'
        :'<p class="small muted">'+(!B||!B.sector?'أضف قطاع العميل في «الاستقبال» لتظهر المقارنة.':'تظهر المقارنة عندما يكون في قطاع «'+esc(B.sector)+'» 3 جهات أخرى على الأقل لديها بيانات، حفاظاً على سرية كل جهة. الآن: '+Math.max(B.pulse.n,B.att.n)+' من 3.')+'</p>');
  }

  /* ============ 1) قلتم وفعلنا ============ */
  let yEdit=null, ySig='';
  async function ywData(cid){
    const pre=P(cid), cfg=await doc(pre+'config/ywd'), items=await coll(pre+'ywd');
    let pending=[];
    if(!isPortal()){
      const t0=new Date(now()-90*DAY).toISOString(), done=new Set(items.map(x=>x.ref).filter(Boolean)), skip=cfg.skip||{};
      const E=Object.fromEntries((await coll(pre+'events')).map(e=>[e.id,e.name]));
      (await coll(pre+'wpulse')).forEach(r=>{ if(r.comment&&String(r.comment).trim().length>=4&&(r.at||'')>=t0) pending.push({ref:'w:'+r.id,text:String(r.comment).trim(),src:'نبض الأسبوع'+(r.dept?' · '+r.dept:''),at:r.at}); });
      (await coll(pre+'responses')).forEach(r=>{ if(r.comment&&String(r.comment).trim().length>=4&&(r.at||'')>=t0) pending.push({ref:'r:'+r.id,text:String(r.comment).trim(),src:'تقييم «'+(E[r.eventId]||'فعالية')+'»',at:r.at}); });
      pending=pending.filter(x=>!done.has(x.ref)&&!skip[x.ref]).sort((a,b)=>String(b.at).localeCompare(String(a.at)));
    }
    return {cfg,items:items.sort((a,b)=>String(b.at||'').localeCompare(String(a.at||''))),pending};
  }
  async function paintYw(){
    const v=$('#v-dash'); if(!v||v.hidden) return;
    const anchor=$('.fx-roi',v)||$('.fx-dp',v)||$('.fx-wp',v); if(!anchor) return;
    const cid=cidNow(), D=await ywData(cid), pub=D.items.filter(x=>x.pub!==false&&x.reply);
    let box=$('.fx-yw',v);
    if(isPortal()&&!pub.length){ if(box) box.remove(); return; }
    const sig=cid+'|'+JSON.stringify(D)+'|'+yEdit+'|'+isPortal();
    if(box&&(sig===ySig||busy(box))){ place(box,anchor,'after'); return; } ySig=sig;
    if(!box){ box=document.createElement('section'); box.className='panel fx-yw'; }
    place(box,anchor,'after');
    const url=D.cfg.tok?location.origin+'/y/'+D.cfg.tok:'';
    const st=x=>x.status==='done'?'<span class="fx-chip ok">تم ✓</span>':'<span class="fx-chip warn">نعمل عليه</span>';
    const editor=(x,ref)=>'<div class="fx-ywed" data-ref="'+esc(ref)+'"><label class="f">قلتم (صياغة مختصرة دون أي اسم)<textarea data-yf="text" rows="2" maxlength="300">'+esc(x.text||'')+'</textarea></label>'
      +'<label class="f">فعلنا / ما نفعله<textarea data-yf="reply" rows="2" maxlength="400" placeholder="مثال: أصبحنا نرسل أولويات الأسبوع كل أحد في رسالة واحدة">'+esc(x.reply||'')+'</textarea></label>'
      +'<div class="row fx-ywact"><label class="row fx-ywst"><input type="radio" name="yst" value="doing"'+(x.status!=='done'?' checked':'')+'> نعمل عليه</label><label class="row fx-ywst"><input type="radio" name="yst" value="done"'+(x.status==='done'?' checked':'')+'> تم التنفيذ</label>'
      +'<button type="button" class="btn primary" data-yw="save">حفظ ونشر</button><button type="button" class="btn fx-quiet" data-yw="cancel">إلغاء</button></div></div>';
    if(isPortal()){
      box.innerHTML='<h2>قلتم وفعلنا</h2><p class="small muted">ما فعلته الجهة باقتراحات الموظفين.</p><div class="fx-ywlist">'+pub.map(x=>'<div class="fx-ywi">'+st(x)+'<p><b>قلتم:</b> '+esc(x.text)+'</p><p><b>'+(x.status==='done'?'فعلنا':'ما نفعله')+':</b> '+esc(x.reply)+'</p></div>').join('')+'</div>';
      return;
    }
    box.innerHTML='<div class="fx-wphead"><div><h2>قلتم وفعلنا</h2><p class="small muted">تعليقات الموظفين في نبض الأسبوع وتقييم الفعاليات تتجمع هنا. اختر ما ستعمل عليه واكتب الرد، فيظهر للموظفين في صفحة عامة برابط واحد، ويُعلن في رابط النبض كل أسبوع. الموظف الذي يرى أثر صوته يستمر في المشاركة.</p></div>'
      +'<div class="fx-acts row">'+(url?'<button type="button" class="btn" data-yw="copy">نسخ رابط الصفحة</button><a class="btn" target="_blank" rel="noopener" href="'+esc(url)+'">فتح الصفحة</a><a class="btn primary" target="_blank" rel="noopener" href="'+esc('https://wa.me/?text='+encodeURIComponent('قلتم وفعلنا: هذا ما فعلناه باقتراحاتكم 👇\n'+url))+'">أرسل للموظفين</a>':'<button type="button" class="btn primary" data-yw="on">أنشئ صفحة «قلتم وفعلنا»</button>')+'</div></div>'
      +(url?'<div class="fx-url">'+esc(url)+'</div>':'')
      +'<div class="fx-ywcols"><div><h3>بانتظار قرارك <small class="muted">('+D.pending.length+')</small></h3>'
        +(D.pending.length?'<div class="fx-ywlist">'+D.pending.slice(0,8).map(x=>yEdit===x.ref?editor({text:x.text},x.ref):'<div class="fx-ywi"><p>'+esc(x.text)+'</p><small class="muted">'+esc(x.src)+(x.at?' · '+esc(fdate(String(x.at).slice(0,10))):'')+'</small><div class="row fx-ywact"><button type="button" class="btn" data-yw="pick" data-ref="'+esc(x.ref)+'">سنعمل عليه</button><button type="button" class="btn fx-quiet" data-yw="skip" data-ref="'+esc(x.ref)+'">تجاهل</button></div></div>').join('')+'</div>'+(D.pending.length>8?'<p class="small muted">و'+(D.pending.length-8)+' تعليقات أخرى تظهر بعد التعامل مع هذه.</p>':'')
          :'<p class="small muted">لا تعليقات جديدة من آخر 90 يوماً.</p>')
        +(yEdit==='new'?editor({},'new'):'<button type="button" class="btn fx-quiet fx-ywnew" data-yw="new">أضف اقتراحاً وصل من قناة أخرى</button>')+'</div>'
      +'<div><h3>المنشور للموظفين <small class="muted">('+pub.length+')</small></h3>'
        +(D.items.length?'<div class="fx-ywlist">'+D.items.map(x=>yEdit===x.id?editor(x,x.id):'<div class="fx-ywi'+(x.pub===false?' off':'')+'">'+st(x)+(x.pub===false?' <span class="fx-chip">مخفي</span>':'')+'<p><b>قلتم:</b> '+esc(x.text)+'</p><p><b>'+(x.status==='done'?'فعلنا':'ما نفعله')+':</b> '+esc(x.reply||'—')+'</p><div class="row fx-ywact"><button type="button" class="btn" data-yw="edit" data-id="'+esc(x.id)+'">تعديل</button>'+(x.status!=='done'?'<button type="button" class="btn" data-yw="done" data-id="'+esc(x.id)+'">تم التنفيذ</button>':'')+'<button type="button" class="btn fx-quiet" data-yw="hide" data-id="'+esc(x.id)+'">'+(x.pub===false?'إظهار':'إخفاء من الصفحة')+'</button></div></div>').join('')+'</div>'
          :'<p class="small muted">لم يُنشر شيء بعد. ابدأ بتعليق واحد من القائمة.</p>')+'</div></div>';
  }
  document.addEventListener('click',async e=>{
    const b=e.target.closest('[data-yw]'); if(!b) return; if(!raw){ toast('قاعدة البيانات غير متاحة'); return; }
    const a=b.dataset.yw, cid=cidNow(), pre=P(cid);
    try{
      if(a==='on'){ b.disabled=true; const t=rid(22); await raw.doc('yw/'+t).set({cid,name:/تجريبية/.test(cname())?'':cname(),active:true,created:new Date().toISOString()}); const c=await doc(pre+'config/ywd'); await raw.doc(pre+'config/ywd').set({...c,tok:t}); toast('أُنشئت الصفحة'); }
      if(a==='copy'){ const c=await doc(pre+'config/ywd'); if(c.tok) copy(location.origin+'/y/'+c.tok); return; }
      if(a==='pick'||a==='new'){ yEdit=a==='new'?'new':b.dataset.ref; }
      if(a==='edit'){ yEdit=b.dataset.id; }
      if(a==='cancel'){ yEdit=null; }
      if(a==='skip'){ const c=await doc(pre+'config/ywd'); await raw.doc(pre+'config/ywd').set({...c,skip:{...(c.skip||{}),[b.dataset.ref]:1}}); }
      if(a==='done'){ await raw.doc(pre+'ywd/'+b.dataset.id).update({status:'done',at:new Date().toISOString()}); toast('أصبح «تم» في صفحة الموظفين'); }
      if(a==='hide'){ const x=await doc(pre+'ywd/'+b.dataset.id); await raw.doc(pre+'ywd/'+b.dataset.id).update({pub:x.pub===false}); }
      if(a==='save'){ const ed=b.closest('.fx-ywed'), ref=ed.dataset.ref, g=k=>String($('[data-yf="'+k+'"]',ed).value||'').trim(), s=($('input[name="yst"]:checked',ed)||{}).value||'doing';
        if(!g('text')||!g('reply')){ toast('اكتب الاقتراح والرد'); return; }
        const d={text:g('text'),reply:g('reply'),status:s,pub:true,at:new Date().toISOString()};
        if(ref==='new') await raw.collection(pre+'ywd').add({...d,src:'manual'});
        else if(/^[wr]:/.test(ref)) await raw.collection(pre+'ywd').add({...d,ref,src:ref[0]==='w'?'wpulse':'qr'});
        else await raw.doc(pre+'ywd/'+ref).update(d);
        yEdit=null; toast('نُشر في صفحة الموظفين'); }
    }catch(err){ toast('تعذّر الحفظ. تحقق من الاتصال وحاول مجدداً.'); }
    ySig=''; paintYw().then(()=>{ const t=$('.fx-ywed textarea'); if(t&&(a==='pick'||a==='new'||a==='edit')) t.focus(); });
  });

  /* ============ 2) التقرير الشهري للإدارة العليا ============ */
  const ymOf=t=>ksa(t).toISOString().slice(0,7);
  const prevYm=ym=>{ const y=+ym.slice(0,4), m=+ym.slice(5,7)-1; return m===0?(y-1)+'-12':y+'-'+String(m).padStart(2,'0'); };
  const nextYm=ym=>{ const y=+ym.slice(0,4), m=+ym.slice(5,7)+1; return m===13?(y+1)+'-01':y+'-'+String(m).padStart(2,'0'); };
  async function buildReport(cid,ym){
    const pre=P(cid), E=(await coll(pre+'events')).filter(e=>!e.example), inM=e=>String(e.date||'').slice(0,7)===ym;
    const ev=E.filter(e=>inM(e)&&String(e.date)<=today()).sort((a,b)=>String(a.date).localeCompare(String(b.date)));
    let inv=0, att=0; ev.forEach(e=>{ if(+e.invited>0){ inv+=+e.invited; att+=Math.min(+e.attended||0,+e.invited); } });
    const evIds=new Set(ev.map(e=>e.id)), R=(await coll(pre+'responses')).filter(r=>r.phase==='post'&&(evIds.has(r.eventId)||String(r.at||'').slice(0,7)===ym));
    const sat=R.map(r=>+r.q3).filter(x=>x>=1);
    const WP=await coll(pre+'wpulse'), pm=WP.filter(r=>String(r.wk||'').slice(0,7)===ym), pp=WP.filter(r=>String(r.wk||'').slice(0,7)===prevYm(ym));
    const pI=pm.length>=5?idx(pm):null, pP=pp.length>=5?idx(pp):null, dims=pm.length>=5?dimOf(pm):null;
    const A=(await coll(pre+'deptatt')).filter(a=>evIds.has(a.eid)), DA={};
    A.forEach(a=>{ const r=DA[a.dept]=DA[a.dept]||{i:0,a:0}; r.i+=+a.invited||0; r.a+=+a.attended||0; });
    const top=Object.entries(DA).filter(([,r])=>r.i>0).map(([d,r])=>({d,rate:r.a/r.i*100})).sort((a,b)=>b.rate-a.rate)[0]||null;
    const roiCfg=await doc(pre+'config/roi'), roi=roiCfg&&roiCfg.hc!=null&&window.__fxRoi?T(()=>window.__fxRoi(roiCfg)):null;
    const yw=(await coll(pre+'ywd')).filter(x=>x.status==='done'&&x.pub!==false&&String(x.at||'').slice(0,7)===ym);
    const nm=nextYm(ym), up=E.filter(e=>String(e.date||'').slice(0,7)===nm).sort((a,b)=>String(a.date).localeCompare(String(b.date))).slice(0,6).map(e=>({n:e.name,d:e.date}));
    const hl=[];
    if(ev.length) hl.push('نُفّذت '+(ev.length===1?'فعالية واحدة':ev.length===2?'فعاليتان':ev.length+' فعاليات')+(inv?' بنسبة حضور '+Math.round(att/inv*100)+'%':''));
    if(pI!=null) hl.push('مؤشر النبض '+Math.round(pI)+' من 100'+(pP!=null?(pI>=pP?'، أعلى بـ ':'، أقل بـ ')+Math.abs(Math.round(pI-pP))+' عن الشهر السابق':''));
    if(top) hl.push('الإدارة الأعلى حضوراً: '+top.d+' ('+Math.round(top.rate)+'%)');
    if(yw.length) hl.push('نُفّذ '+yw.length+' من اقتراحات الموظفين');
    return {ym,client:cname(),ev:ev.map(e=>({n:e.name,d:e.date,i:+e.invited||0,a:+e.attended||0})),inv,att,sat:sat.length>=5?mean(sat):null,satN:sat.length,
      pI,pP,pN:pm.length,dims:dims&&dims.map(d=>({n:WQL[d.k],v:d.v})),top,roi:roi&&roi.tot!=null?{tot:roi.tot,roi:roi.roi}:null,yw:yw.map(x=>({t:x.text,r:x.reply})),up,hl,made:new Date().toISOString()};
  }
  function reportHtml(d){
    const r=x=>x==null?'—':Math.round(x);
    const tile=(l,v,s)=>'<div class="rp-t"><span>'+l+'</span><b>'+v+'</b>'+(s?'<i>'+s+'</i>':'')+'</div>';
    return '<article class="rp-sheet" dir="rtl"><header class="rp-h"><img src="/logo-wide.png" alt="كلتشر بلد"><div><small>تقرير التواصل الداخلي الشهري</small><div class="rp-title">'+esc(d.client)+' · '+esc(monName(d.ym))+'</div></div></header>'
      +(d.hl.length?'<section class="rp-s"><h2>الخلاصة</h2><ul>'+d.hl.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul></section>':'')
      +'<div class="rp-tiles">'+tile('الفعاليات المنفّذة',d.ev.length)+tile('نسبة الحضور',d.inv?Math.round(d.att/d.inv*100)+'%':'—',d.inv?d.att+' من '+d.inv:'')
        +tile('رضا الحضور',d.sat==null?'—':d.sat.toFixed(1)+' من 5',d.satN?d.satN+' تقييم':'')+tile('مؤشر النبض',r(d.pI),d.pP!=null&&d.pI!=null?(d.pI>=d.pP?'▲ ':'▼ ')+Math.abs(Math.round(d.pI-d.pP))+' عن الشهر السابق':d.pN?d.pN+' إجابة':'')+'</div>'
      +(d.dims?'<section class="rp-s"><h2>أبعاد النبض</h2><div class="rp-bars">'+d.dims.map(x=>'<div><span>'+esc(x.n)+'</span><i><em style="width:'+Math.max(2,Math.round(x.v||0))+'%"></em></i><b>'+r(x.v)+'</b></div>').join('')+'</div></section>':'')
      +(d.ev.length?'<section class="rp-s"><h2>فعاليات الشهر</h2><table><thead><tr><th>الفعالية</th><th>التاريخ</th><th>الحضور</th></tr></thead><tbody>'+d.ev.map(e=>'<tr><td>'+esc(e.n||'')+'</td><td>'+esc(fdate(e.d))+'</td><td>'+(e.i?e.a+' من '+e.i:'—')+'</td></tr>').join('')+'</tbody></table></section>':'')
      +(d.top?'<section class="rp-s"><h2>الإدارة الأعلى حضوراً</h2><p><b>'+esc(d.top.d)+'</b> بنسبة '+Math.round(d.top.rate)+'%.</p></section>':'')
      +(d.yw.length?'<section class="rp-s"><h2>قلتم وفعلنا</h2><ul>'+d.yw.map(x=>'<li><b>'+esc(x.t)+'</b>: '+esc(x.r)+'</li>').join('')+'</ul></section>':'')
      +(d.roi?'<section class="rp-s"><h2>العائد التقديري</h2><p>العائد السنوي التقديري للبرنامج <b>'+sar(d.roi.tot)+'</b>'+(d.roi.roi!=null?'، والعائد على الاستثمار <b>'+(d.roi.roi>=0?'+':'')+Math.round(d.roi.roi)+'%</b>':'')+'. التقدير مبني على افتراضات متحفّظة معتمدة مع الجهة.</p></section>':'')
      +'<section class="rp-s"><h2>الشهر القادم</h2>'+(d.up.length?'<ul>'+d.up.map(e=>'<li>'+esc(e.n||'')+' · '+esc(fdate(e.d))+'</li>').join('')+'</ul>':'<p>لا فعاليات مجدولة بعد.</p>')+'</section>'
      +'<footer class="rp-f">أُعدّ بواسطة منصة أثر من كلتشر بلد</footer></article>';
  }
  function openReport(d,approved){
    let o=$('#fxRep'); if(o) o.remove(); o=document.createElement('div'); o.id='fxRep'; o.setAttribute('role','dialog'); o.setAttribute('aria-modal','true'); o.setAttribute('aria-label','التقرير الشهري');
    o.innerHTML='<div class="rp-bar"><b>تقرير '+esc(monName(d.ym))+'</b>'+(approved?'<span class="fx-chip ok">معتمد</span>':'<span class="fx-chip warn">مسودة للمراجعة</span>')+'<span class="rp-sp"></span><button type="button" class="btn primary" data-rp="print">طباعة أو حفظ PDF</button><button type="button" class="btn" data-rp="close">إغلاق</button></div><div class="rp-scroll">'+reportHtml(d)+'</div>';
    document.body.append(o); document.body.classList.add('fx-rpopen'); document.documentElement.classList.add('fx-rpopen'); $('[data-rp="close"]',o).focus();
  }
  let rSig='', rYm=null;
  async function paintRep(){
    const v=$('#v-dash'); if(!v||v.hidden) return;
    const anchor=$('.fx-yw',v)||$('.fx-roi',v)||$('.fx-dp',v)||$('.fx-wp',v); if(!anchor) return;
    const cid=cidNow(), saved=(await coll(P(cid)+'reports')).sort((a,b)=>b.id.localeCompare(a.id));
    const ok=saved.filter(x=>x.approved);
    let box=$('.fx-rep',v);
    if(isPortal()&&!ok.length){ if(box) box.remove(); return; }
    const cur=ymOf(), last=prevYm(cur); if(!rYm) rYm=last;
    const months=[cur,last]; for(let i=0;i<5;i++) months.push(prevYm(months[months.length-1]));
    const sig=cid+'|'+JSON.stringify(saved.map(x=>[x.id,x.approved]))+'|'+rYm+'|'+isPortal();
    if(box&&(sig===rSig||busy(box))){ place(box,anchor,'after'); return; } rSig=sig;
    if(!box){ box=document.createElement('section'); box.className='panel fx-rep'; }
    place(box,anchor,'after');
    if(isPortal()){
      box.innerHTML='<h2>التقارير الشهرية</h2><p class="small muted">تقرير شهري معتمد من فريق كلتشر بلد عن أثر التواصل الداخلي.</p><div class="fx-replist">'+ok.map(x=>'<div class="fx-repi"><b>'+esc(monName(x.id))+'</b><button type="button" class="btn primary" data-rp="view" data-m="'+esc(x.id)+'">عرض التقرير</button></div>').join('')+'</div>';
      return;
    }
    const st=saved.find(x=>x.id===rYm), ready=ksa().getUTCDate()<=10&&!saved.some(x=>x.id===last&&x.approved);
    box.innerHTML='<div class="fx-wphead"><div><h2>التقرير الشهري للإدارة العليا</h2><p class="small muted">تجهّزه المنصة تلقائياً من الفعاليات والحضور ورضا الحضور والنبض والإدارات والعائد و«قلتم وفعلنا». راجعه، ثم اعتمده ليظهر للعميل في تطبيقه.</p></div></div>'
      +(ready?'<div class="fx-ins">تقرير '+esc(monName(last))+' جاهز للمراجعة.</div>':'')
      +'<div class="row fx-repbar"><label class="f fx-repm">الشهر<select data-rp="month">'+months.map(m=>'<option value="'+m+'"'+(m===rYm?' selected':'')+'>'+esc(monName(m))+(m===cur?' (حتى الآن)':'')+'</option>').join('')+'</select></label>'
        +'<button type="button" class="btn" data-rp="preview">معاينة وطباعة</button>'
        +(st&&st.approved?'<span class="fx-chip ok">معتمد ويظهر للعميل</span><button type="button" class="btn fx-quiet" data-rp="pull">سحبه من تطبيق العميل</button>':'<button type="button" class="btn primary" data-rp="approve">اعتمد وأظهره للعميل</button>')+'</div>'
      +(ok.length?'<p class="small muted">المعتمد: '+ok.map(x=>esc(monName(x.id))).join('، ')+'.</p>':'');
  }
  document.addEventListener('change',e=>{ const s=e.target.closest('select[data-rp="month"]'); if(!s) return; rYm=s.value; rSig=''; s.blur(); paintRep(); });
  document.addEventListener('click',async e=>{
    const b=e.target.closest('[data-rp]'); if(!b||b.tagName==='SELECT') return; const a=b.dataset.rp, cid=cidNow(), pre=P(cid);
    if(a==='close'){ const o=$('#fxRep'); if(o) o.remove(); document.body.classList.remove('fx-rpopen'); document.documentElement.classList.remove('fx-rpopen'); return; }
    if(a==='print'){ window.print(); return; }
    try{
      if(a==='preview'){ b.disabled=true; const s=await doc(pre+'reports/'+rYm); openReport(s.approved&&s.d?s.d:await buildReport(cid,rYm),!!s.approved); b.disabled=false; }
      if(a==='view'){ const s=await doc(pre+'reports/'+b.dataset.m); if(s.d) openReport(s.d,true); }
      if(a==='approve'){ b.disabled=true; const d=await buildReport(cid,rYm); await raw.doc(pre+'reports/'+rYm).set({approved:true,d,at:new Date().toISOString()}); toast('اعتُمد التقرير ويظهر الآن في تطبيق العميل'); }
      if(a==='pull'){ await raw.doc(pre+'reports/'+rYm).update({approved:false}); toast('سُحب التقرير من تطبيق العميل'); }
    }catch(err){ b.disabled=false; toast('تعذّر تجهيز التقرير'); }
    rSig=''; paintRep();
  });
  document.addEventListener('keydown',e=>{ if(e.key==='Escape'&&$('#fxRep')){ $('#fxRep').remove(); document.body.classList.remove('fx-rpopen'); document.documentElement.classList.remove('fx-rpopen'); } });

  /* ============ 4) رحلة الموظف الجديد (أول 90 يوماً) ============ */
  const STEPS=[['d1',0,'يوم المباشرة'],['d7',7,'اليوم 7'],['d30',30,'اليوم 30'],['d90',90,'اليوم 90']];
  function nhMsg(k,h,ctx){
    const first=String(h.name||'').trim().split(/\s+/)[0]||'', org=ctx.org, link=h.tok?location.origin+'/n/'+h.tok:'';
    if(k==='d1') return 'أهلاً '+first+' في '+org+' 👋\nيسعدنا انضمامك'+(h.dept?' إلى '+h.dept:'')+'. ستصلك منا رسائل قصيرة في أول 90 يوماً لتتعرف على الجهة.'+(ctx.coord?'\nأي سؤال؟ منسق التواصل في إدارتك '+ctx.coord+' في خدمتك.':'');
    if(k==='d7') return first+'، أكملت أسبوعك الأول 👏'+(ctx.next?'\nأقرب فعالية للموظفين: «'+ctx.next.name+'» يوم '+fdate(ctx.next.date)+'، ونتمنى أن نراك فيها.':'')+'\nإن احتجت أي معلومة عن الجهة وأولوياتها فاسأل منسق إدارتك.';
    if(k==='d30') return first+'، مرّ شهر على انضمامك 🌱\nساعدنا في تحسين استقبال الزملاء الجدد بثلاثة أسئلة (أقل من دقيقة):\n'+link;
    return first+'، أتممت 90 يوماً معنا 🎉 شكراً لك.\nثلاثة أسئلة أخيرة عن تجربتك:\n'+link;
  }
  let nSig='', nForm=false;
  async function paintNh(){
    const v=$('#v-gov'); if(!v||v.hidden||isPortal()) return; const host=$('.fx-cl',v); if(!host) return;
    const cid=cidNow(), pre=P(cid), H=await coll(pre+'hires'), NP=await coll(pre+'nhpulse'), g=T(()=>U().gov())||{};
    const sig=cid+'|'+JSON.stringify(H)+'|'+NP.length+'|'+nForm+'|'+today()+'|'+JSON.stringify(g.depts||[]);
    let box=$('.fx-nh',v); if(box&&(sig===nSig||busy(box))){ place(box,host,'after'); return; } nSig=sig;
    if(!box){ box=document.createElement('section'); box.className='panel fx-nh'; }
    place(box,host,'after');
    const t=today(), act=H.filter(h=>pd(h.start)>=pd(t)-120*DAY).sort((a,b)=>String(b.start).localeCompare(String(a.start)));
    const due=[]; act.forEach(h=>STEPS.forEach(([k,n])=>{ if(!(h.sent||{})[k]&&addDays(h.start,n)<=t) due.push(k); }));
    const ix=NP.length>=5?mean(NP.map(r=>mean(['n1','n2','n3'].map(k=>+r[k]).filter(x=>x>=1).map(sc)))):null;
    const depts=[...new Set((g.depts||[]).map(d=>String(d.dept||'').trim()).filter(Boolean))];
    const chip=(h,[k,n,l])=>{ const d=addDays(h.start,n), s=(h.sent||{})[k], dueNow=!s&&d<=t;
      return '<div class="fx-nhs'+(s?' sent':dueNow?' due':'')+'"><span>'+l+'</span><small>'+esc(fdate(d))+'</small>'+(s?'<b>أُرسلت ✓</b>':'<button type="button" class="btn'+(dueNow?' primary':'')+'" data-nh="send" data-id="'+esc(h.id)+'" data-k="'+k+'">'+(dueNow?'أرسل الآن':'أرسل مبكراً')+'</button>')+'</div>'; };
    box.innerHTML='<div class="fx-wphead"><div><h2>رحلة الموظف الجديد</h2><p class="small muted">أضف الموظف الجديد وتاريخ مباشرته، فتجهّز المنصة رسائل ترحيب بالواتساب لأيام 1 و7 و30 و90، مع ثلاثة أسئلة قصيرة في اليوم 30 و90. الأشهر الأولى هي الأعلى خطراً للاستقالة.</p></div>'
      +'<div class="fx-nhkpi fx-tile"><span>مؤشر اندماج الجدد</span><b>'+(ix==null?'—':Math.round(ix))+'</b><i class="muted">'+(ix==null?'يظهر بعد 5 إجابات ('+NP.length+' الآن)':NP.length+' إجابة')+'</i></div></div>'
      +(due.length?'<div class="fx-ins">'+(due.length===1?'رسالة واحدة مستحقة اليوم':due.length===2?'رسالتان مستحقتان اليوم':due.length+' رسائل مستحقة اليوم')+'.</div>':'')
      +(nForm?'<div class="fx-nhform fgrid"><label class="f">الاسم<input type="text" data-nf="name" maxlength="80"></label>'
          +'<label class="f">الإدارة'+(depts.length?'<select data-nf="dept"><option value="">—</option>'+depts.map(d=>'<option>'+esc(d)+'</option>').join('')+'</select>':'<input type="text" data-nf="dept" maxlength="80">')+'</label>'
          +'<label class="f">تاريخ المباشرة<input type="date" data-nf="start" value="'+t+'"></label><label class="f">جوال الموظف (اختياري)<input type="tel" inputmode="tel" data-nf="phone" placeholder="05xxxxxxxx" maxlength="20"></label>'
          +'<div class="row fx-nhfact"><button type="button" class="btn primary" data-nh="add">إضافة</button><button type="button" class="btn fx-quiet" data-nh="cancel">إلغاء</button></div></div>'
        :'<div class="row"><button type="button" class="btn primary" data-nh="form">أضف موظفاً جديداً</button></div>')
      +(act.length?'<div class="fx-nhlist">'+act.map(h=>'<div class="fx-nhrow"><div class="fx-nhnm"><b>'+esc(h.name)+'</b><small>'+esc([h.dept,'باشر '+fdate(h.start)].filter(Boolean).join(' · '))+'</small>'
          +(NP.some(r=>r.hid===h.id)?'<small class="fx-nhans">أجاب عن الأسئلة ✓</small>':'')+'<button type="button" class="fx-nhdel" data-nh="del" data-id="'+esc(h.id)+'" aria-label="إزالة '+esc(h.name)+'">إزالة</button></div><div class="fx-nhsteps">'+STEPS.map(s=>chip(h,s)).join('')+'</div></div>').join('')+'</div>'
        :'<p class="small muted">لا موظفين جدد في آخر 4 أشهر.</p>');
  }
  document.addEventListener('click',async e=>{
    const b=e.target.closest('[data-nh]'); if(!b) return; if(!raw){ toast('قاعدة البيانات غير متاحة'); return; }
    const a=b.dataset.nh, cid=cidNow(), pre=P(cid);
    try{
      if(a==='form'){ nForm=true; nSig=''; await paintNh(); const i=$('[data-nf="name"]'); if(i) i.focus(); return; }
      if(a==='cancel'){ nForm=false; }
      if(a==='add'){ const box=b.closest('.fx-nh'), g=k=>String(($('[data-nf="'+k+'"]',box)||{}).value||'').trim();
        if(!g('name')||!/^\d{4}-\d{2}-\d{2}$/.test(g('start'))){ toast('اكتب الاسم وتاريخ المباشرة'); return; }
        b.disabled=true; const tok=rid(22), ref=await raw.collection(pre+'hires').add({name:g('name'),dept:g('dept'),start:g('start'),phone:g('phone'),tok,sent:{},at:new Date().toISOString()});
        const hid=ref&&ref.id; await raw.doc('nh/'+tok).set({cid,hid,name:/تجريبية/.test(cname())?'':cname(),active:true,created:new Date().toISOString()});
        nForm=false; toast('أُضيف. أرسل رسالة الترحيب في يوم المباشرة'); }
      if(a==='send'){ const h=await doc(pre+'hires/'+b.dataset.id); const gv=T(()=>U().gov())||{}, cd=(gv.depts||[]).find(d=>String(d.dept||'').trim()===h.dept);
        const evs=Object.values(T(()=>U().events())||{}).filter(x=>x&&!x.example&&x.date>=today()).sort((x,y)=>String(x.date).localeCompare(String(y.date)));
        const msg=nhMsg(b.dataset.k,{...h,id:b.dataset.id},{org:/تجريبية/.test(cname())?'الجهة':cname(),coord:cd&&String(cd.name||'').trim(),next:evs[0]});
        window.open(waLink(h.phone,msg),'_blank','noopener');
        await raw.doc(pre+'hires/'+b.dataset.id).update({sent:{...(h.sent||{}),[b.dataset.k]:new Date().toISOString()}}); }
      if(a==='del'){ if(!confirm('إزالة هذا الموظف من رحلة الموظف الجديد؟')) return; const h=await doc(pre+'hires/'+b.dataset.id); if(h.tok) await raw.doc('nh/'+h.tok).update({active:false}); await raw.doc(pre+'hires/'+b.dataset.id).delete(); }
    }catch(err){ toast('تعذّر الحفظ. تحقق من الاتصال وحاول مجدداً.'); }
    nSig=''; paintNh();
  });

  /* ============ 5) بطاقة المدير الأسبوعية ============ */
  const TIP={a1:'اشكر زميلاً أمام الفريق على عمل محدد هذا الأسبوع.',a2:'ابدأ اجتماع الفريق بأهم 3 أولويات للأسبوع.',a3:'اسأل فريقك عن اقتراح واحد، وأخبرهم بما ستفعله به.'};
  const QS={a1:['ما أكثر لحظة شعرت فيها بالفخر بعملك هذا الشهر؟','من الزميل الذي تودّ شكره هذا الأسبوع، ولماذا؟'],a2:['ما الأولوية التي تحتاج توضيحاً أكثر لتنجزها؟','ما الذي يشغل وقتك ولا يخدم أهدافنا؟'],a3:['ما الشيء الذي تتمنى أن تعرفه الإدارة عن عملنا؟','ما القرار الأخير الذي تحتاج أن تفهم سببه أكثر؟']};
  async function genCard(cid){
    const pre=P(cid), wk=sunday(), E=Object.values(T(()=>U().events())||{}).filter(x=>x&&!x.example&&x.date>=today()&&pd(x.date)<=pd(today())+14*DAY).sort((a,b)=>String(a.date).localeCompare(String(b.date)));
    const WP=await coll(pre+'wpulse'), W=weeks(WP), ks=Object.keys(W).filter(k=>W[k].length>=5&&k<wk).sort(), last=ks[ks.length-1];
    const dl=last?dimOf(W[last]).filter(d=>d.v!=null).sort((a,b)=>a.v-b.v)[0]:null, weak=dl?dl.k:['a2','a1','a3'][Math.floor(pd(wk)/(7*DAY))%3];
    const yw=(await coll(pre+'ywd')).filter(x=>x.status==='done'&&x.pub!==false&&x.reply).sort((a,b)=>String(b.at||'').localeCompare(String(a.at||'')))[0];
    const wpc=await doc(pre+'config/wpulse');
    const p1=E.length?'«'+E[0].name+'» يوم '+fdate(E[0].date)+': شجّع فريقك على الحضور، واذكر لهم سبب أهميتها.':'لا فعاليات في الأسبوعين القادمين: ذكّر فريقك بأولويات الشهر وما ينتظرهم.';
    const p2=dl?'أضعف بُعد في نبض الأسبوع الماضي «'+WQL[dl.k]+'» ('+Math.round(dl.v)+' من 100). '+TIP[dl.k]:TIP[weak];
    const p3=yw?'قلتم «'+String(yw.text).slice(0,70)+'» وفعلنا: '+String(yw.reply).slice(0,90).replace(/[.،؛\s]+$/,'')+'. شارك هذا مع فريقك.':(wpc.tok?'اطلب من فريقك الإجابة عن نبض الأسبوع (20 ثانية): '+location.origin+'/p/'+wpc.tok:'خصص 5 دقائق في اجتماعك لسماع ملاحظات الفريق.');
    return {wk,p1,p2,p3,q:QS[weak][Math.floor(pd(wk)/(7*DAY))%2]};
  }
  let mSig='';
  async function paintMg(){
    const v=$('#v-gov'); if(!v||v.hidden||isPortal()) return; const host=$('.fx-nh',v); if(!host) return;
    const cid=cidNow(), pre=P(cid), saved=await doc(pre+'config/mgrcard');
    const c=saved.wk===sunday()?saved:await genCard(cid);
    const sig=cid+'|'+JSON.stringify(c);
    let box=$('.fx-mg',v); if(box&&(sig===mSig||busy(box))){ place(box,host,'after'); return; } mSig=sig;
    if(!box){ box=document.createElement('section'); box.className='panel fx-mg'; }
    place(box,host,'after');
    const ta=(k,l,rows)=>'<label class="f">'+l+'<textarea data-mf="'+k+'" rows="'+rows+'" maxlength="260">'+esc(c[k]||'')+'</textarea></label>';
    box.innerHTML='<div class="fx-wphead"><div><h2>بطاقة المدير الأسبوعية</h2><p class="small muted">المدير المباشر أقرب قناة للموظف. كل أحد تجهّز المنصة بطاقة قصيرة للمديرين من التقويم والنبض و«قلتم وفعلنا»: ثلاث نقاط وسؤال واحد لاجتماع الفريق. عدّلها إن شئت، ثم أرسلها صورةً أو نصاً.</p></div></div>'
      +'<div class="fx-mggrid"><div class="fx-mgform">'+ta('p1','النقطة الأولى: الفعالية القادمة',2)+ta('p2','النقطة الثانية: من نبض الموظفين',2)+ta('p3','النقطة الثالثة',2)+ta('q','سؤال الأسبوع لاجتماع الفريق',2)
        +'</div>'
      +'<div class="fx-mgside"><div class="fx-mgprev" aria-label="معاينة البطاقة"><small>رسالة الأسبوع للمديرين · '+esc(fdate(c.wk))+'</small><ol><li>'+esc(c.p1)+'</li><li>'+esc(c.p2)+'</li><li>'+esc(c.p3)+'</li></ol><p><b>سؤال الأسبوع:</b> '+esc(c.q)+'</p></div>'
        +'<div class="fx-acts col"><button type="button" class="btn primary" data-mg="img">تنزيل صورة للواتساب</button><button type="button" class="btn" data-mg="wa">أرسل نصاً بالواتساب</button><button type="button" class="btn" data-mg="copy">نسخ النص</button><button type="button" class="btn fx-quiet" data-mg="regen">أعد التجهيز من البيانات</button></div></div></div>';
  }
  const cardText=c=>'رسالة الأسبوع للمديرين ('+fdate(c.wk)+')\n\n1. '+c.p1+'\n2. '+c.p2+'\n3. '+c.p3+'\n\nسؤال الأسبوع لاجتماع فريقك: '+c.q;
  function readCard(){ const box=$('.fx-mg'); const c={wk:sunday()}; ['p1','p2','p3','q'].forEach(k=>{ const t=$('[data-mf="'+k+'"]',box); c[k]=t?t.value.trim():''; }); return c; }
  let mSave=null;
  document.addEventListener('input',e=>{ const t=e.target.closest('[data-mf]'); if(!t) return; const c=readCard(), cid=cidNow();
    const pv=$('.fx-mgprev'); if(pv){ const li=$$('li',pv); li[0].textContent=c.p1; li[1].textContent=c.p2; li[2].textContent=c.p3; $('p',pv).innerHTML='<b>سؤال الأسبوع:</b> '+esc(c.q); }
    clearTimeout(mSave); mSave=setTimeout(()=>{ if(raw) raw.doc(P(cid)+'config/mgrcard').set({...c,edited:new Date().toISOString()}).catch(()=>toast('تعذّر الحفظ')); },700); });
  async function cardPng(c){
    const W=1080, H=1350, cv=document.createElement('canvas'); cv.width=W; cv.height=H; const x=cv.getContext('2d');
    const ff=getComputedStyle(document.body).fontFamily||'Tahoma,sans-serif';
    x.fillStyle='#F6F7F9'; x.fillRect(0,0,W,H); x.fillStyle='#FFFFFF'; x.fillRect(48,48,W-96,H-96); x.fillStyle='#E31B23'; x.fillRect(W-48-14,48,14,H-96);
    try{ const im=new Image(); im.src='/logo-wide.png'; await im.decode(); const h=70, w=im.width*h/im.height; x.drawImage(im,96,96,w,h); }catch(e){}
    x.direction='rtl'; x.textAlign='right'; const R=W-110; let y=230;
    const wrap=(t,size,wt,col,lh,maxW,dry)=>{ x.font=wt+' '+size+'px '+ff; x.fillStyle=col; const words=String(t).split(/\s+/); let line='', n=0; const out=l=>{ if(!dry) x.fillText(l,R-(maxW===800?60:0),y); y+=lh; n++; };
      for(const w of words){ const tst=line?line+' '+w:w; if(x.measureText(tst).width>maxW&&line){ out(line); line=w; } else line=tst; }
      if(line) out(line); return n; };
    wrap('رسالة الأسبوع للمديرين',58,'700','#14202E',70,860); wrap(cname()+' · '+fdate(c.wk),30,'400','#5B6878',60,860); y+=20;
    [c.p1,c.p2,c.p3].forEach((p,i)=>{ x.fillStyle='#0E6E5C'; x.beginPath(); x.arc(R-22,y-14,26,0,7); x.fill(); x.fillStyle='#fff'; x.font='700 30px '+ff; x.textAlign='center'; x.fillText(String(i+1),R-22,y-3); x.textAlign='right'; wrap(p,34,'500','#14202E',52,800); y+=26; });
    y+=20; const y0=y; wrap('سؤال الأسبوع لاجتماع فريقك',30,'700','#0E6E5C',50,860,1); wrap(c.q,40,'700','#14202E',58,860,1); const hgt=y-y0; y=y0;
    x.fillStyle='#E9F5F2'; x.fillRect(96,y0-56,W-192,hgt+40);
    wrap('سؤال الأسبوع لاجتماع فريقك',30,'700','#0E6E5C',50,860); wrap(c.q,40,'700','#14202E',58,860);
    x.font='400 24px '+ff; x.fillStyle='#5B6878'; x.textAlign='center'; x.fillText('منصة أثر · كلتشر بلد',W/2,H-80);
    return await new Promise(r=>cv.toBlob(r,'image/png'));
  }
  document.addEventListener('click',async e=>{
    const b=e.target.closest('[data-mg]'); if(!b) return; const a=b.dataset.mg, cid=cidNow();
    try{
      if(a==='regen'){ const c=await genCard(cid); if(raw) await raw.doc(P(cid)+'config/mgrcard').set({...c,edited:null}); mSig=''; paintMg(); return; }
      const c=readCard();
      if(a==='copy') return copy(cardText(c));
      if(a==='wa') return window.open('https://wa.me/?text='+encodeURIComponent(cardText(c)),'_blank','noopener');
      if(a==='img'){ b.disabled=true; const bl=await cardPng(c), f=new File([bl],'manager-card-'+c.wk+'.png',{type:'image/png'});
        if(navigator.canShare&&navigator.canShare({files:[f]})){ try{ await navigator.share({files:[f],title:'رسالة الأسبوع للمديرين'}); }catch(err){} }
        else { const u=URL.createObjectURL(bl), l=document.createElement('a'); l.href=u; l.download=f.name; document.body.append(l); l.click(); l.remove(); setTimeout(()=>URL.revokeObjectURL(u),4000); toast('نُزّلت الصورة'); }
        b.disabled=false; }
    }catch(err){ b.disabled=false; toast('تعذّر التجهيز'); }
  });

  /* ---------- scheduler ---------- */
  let q=false, running=false;
  async function scan(){ if(running) return; running=true; try{ for(const f of [paintAlert,paintBench,paintYw,paintRep,paintNh,paintMg]) await f().catch(()=>{}); } finally{ running=false; } }
  function kick(){ if(q) return; q=true; requestAnimationFrame(()=>{ q=false; scan(); }); }
  new MutationObserver(m=>{ if(m.every(x=>x.target.closest&&x.target.closest('.fx-al,.fx-bench,.fx-yw,.fx-rep,.fx-nh,.fx-mg,#fxRep,#fxToast'))) return; kick(); }).observe(document.documentElement,{childList:true,subtree:true});
  setInterval(kick,6000);
  if(window.CBX&&window.CBX.onSwitch) window.CBX.onSwitch(()=>{ aSig=bSig=ySig=rSig=nSig=mSig=''; bCache=null; yEdit=null; nForm=false; kick(); });
  window.addEventListener('hashchange',kick);
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',kick); else kick();
})();
