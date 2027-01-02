/* v76 فكرة 1 يناير: طلب عروض الأسعار من الفعالية مباشرة.
   Internal only. Requests live in top-level rfqs/<rid>, supplier links in rq/<tok>, replies in rqr/<tok>, saved suppliers in cbsup/list.
   None of them sit under clients/<cid>/, so the client portal never sees them. Adds only: a panel after «هامش العقد» in #annual. */
(function(){
  'use strict';
  const $=(q,r)=>(r||document).querySelector(q), $$=(q,r)=>[...(r||document).querySelectorAll(q)];
  const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const T=f=>{ try{ return f(); }catch(e){ return null; } };
  const U=()=>window.__ux||{};
  const isPortal=()=>document.body.classList.contains('portal')||!!window.__PORTAL||!!window.__CLIENT_APP;
  const ksa=()=>new Date(Date.now()+3*36e5), today=()=>ksa().toISOString().slice(0,10);
  const MON=['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
  const fdate=s=>{ const m=String(s||'').match(/^(\d{4})-(\d{2})-(\d{2})/); return m?(+m[3])+' '+MON[+m[2]-1]:''; };
  const num=v=>{ const s=String(v==null?'':v).replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[,،\s]/g,'').replace('٫','.'); if(s==='') return null; const n=+s; return isFinite(n)&&n>=0?n:null; };
  const sar=n=>n==null||!isFinite(n)?'—':Math.round(n).toLocaleString('en-US')+' ريال';
  const rnd=n=>{ const a=new Uint8Array(n); crypto.getRandomValues(a); return [...a].map(x=>'abcdefghijklmnopqrstuvwxyz0123456789'[x%36]).join(''); };
  const toast=m=>{ let t=$('#fxToast'); if(!t){ t=document.createElement('div'); t.id='fxToast'; t.setAttribute('role','status'); document.body.append(t); } t.textContent=m; t.classList.add('on'); clearTimeout(t._h); t._h=setTimeout(()=>t.classList.remove('on'),2600); };
  let raw=null;
  (async()=>{ try{ raw=window.claude&&await window.claude.use('db'); }catch(e){ raw=null; } kick(); })();
  const P=cid=>(cid||'demo')==='demo'?'':'clients/'+cid+'/';
  const cidNow=()=>T(()=>window.CBX.cid)||'demo';
  async function coll(path){ if(!raw) return []; const s=await raw.collection(path).get(); return s.docs.map(d=>({id:d.id,...d.data()})); }
  async function doc(path){ if(!raw) return {}; const s=await raw.doc(path).get(); return (s.exists?s.data():{})||{}; }
  const busy=box=>box&&box.contains(document.activeElement)&&/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName);
  const link=tok=>location.origin+'/r/'+tok;
  const phone=v=>{ let d=String(v||'').replace(/[٠-٩]/g,x=>'٠١٢٣٤٥٦٧٨٩'.indexOf(x)).replace(/\D/g,''); if(/^05\d{8}$/.test(d)) d='966'+d.slice(1); if(/^5\d{8}$/.test(d)) d='966'+d; return /^\d{10,15}$/.test(d)?d:''; };

  /* starting items from the event's name and size; the team edits them before sending */
  function starter(name,att){
    const n=String(name||''), a=Math.max(1,Math.round(att||50)), L=[];
    const add=(l,q,u,d)=>L.push({id:rnd(6),l,q,u,d:d||''});
    if(/زيارة|رحلة/.test(n)) add('نقل بالحافلات (ذهاب وعودة)',Math.max(1,Math.ceil(a/45)),'حافلة','سعة 45 راكباً');
    if(/كسوف/.test(n)) add('نظارات كسوف معتمدة ISO 12312-2',a,'نظارة');
    if(/كشتة|مخيم|خيم|البر/.test(n)) add('خيام وجلسات أرضية مع الإضاءة والتدفئة',1,'مجموعة');
    if(/سباق|ماراثون|جري|دراج|هرولة|بطولة|دوري/.test(n)) add('قمصان موحدة مطبوعة بهوية الجهة',a,'قميص');
    if(/مجلس|لقاء|ورشة|محاضر|مؤرخ/.test(n)) add('أتعاب متحدث أو مدرب',1,'جلسة');
    add(/غداء|إفطار|فطور|مائدة|سحور|عشاء/.test(n)?'وجبة كاملة مع التقديم':'ضيافة (قهوة وتمر ومشروبات وحلى)',a,'شخص');
    add('تصميم وطباعة اللوحات والمطبوعات',1,'مجموعة');
    add('تصوير فوتوغرافي وفيديو قصير',1,'فعالية');
    add('هدية أو تذكار للحضور',a,'قطعة');
    add('تجهيز المكان (طاولات، كراسي، صوت)',1,'مجموعة');
    return L;
  }
  function offerTotal(items,rep){ if(!rep||!rep.p) return null; let s=0, n=0; for(const x of items){ const v=num(rep.p[x.id]); if(v!=null){ s+=v*(num(x.q)||0); n++; } } return {s,n,all:n===items.length}; }

  /* ---------- data ---------- */
  async function load(cid){
    const pre=P(cid), E=(await coll(pre+'events')).filter(e=>e&&!e.example&&e.name).sort((a,b)=>String(a.date||'').localeCompare(String(b.date||'')));
    const R=(await coll('rfqs')).filter(r=>r&&r.cid===cid).sort((a,b)=>String(b.at||'').localeCompare(String(a.at||'')));
    const reps={}; for(const r of R) for(const s of (r.sups||[])) if(s.tok){ const d=await doc('rqr/'+s.tok); if(d&&d.p) reps[s.tok]=d; }
    const F=await doc('cbfin/'+cid), sup=await doc('cbsup/list'), cl=T(()=>U().prof())||{};
    return {E,R,reps,F,sups:Array.isArray(sup.items)?sup.items:[],city:cl.city||'',head:num(cl.headcount)};
  }
  let draft=null; // the request being written, kept across repaints
  let sig='', sCid='';
  async function paint(){
    const v=$('#v-annual'); if(!v||v.hidden) return;
    let box=$('.fx-rfq',v); if(isPortal()){ if(box) box.remove(); return; }
    const mg=$('.fx-mg',v); if(!mg) return; // sits right after the contract margin panel
    const cid=cidNow(), D=await load(cid);
    const s=cid+'|'+JSON.stringify([D.E.map(e=>[e.id,e.name,e.date]),D.R,D.reps,(D.F.ev||{}),D.sups.length,draft]);
    if(box&&(s===sig||busy(box))){ if(box.previousElementSibling!==mg) mg.after(box); return; }
    const open=box&&sCid===cid?$$('details',box).map(d=>d.open):null; sig=s; sCid=cid;
    if(!box){ box=document.createElement('section'); box.className='panel fx-rfq'; }
    if(box.previousElementSibling!==mg) mg.after(box);
    const evOpt=D.E.map(e=>'<option value="'+esc(e.id)+'"'+(draft&&draft.eid===e.id?' selected':'')+'>'+esc(e.name)+(e.date?' · '+esc(fdate(e.date)):'')+'</option>').join('');
    const est=eid=>num(((D.F.ev||{})[eid]||{}).c);
    const reqCard=r=>{
      const rows=(r.sups||[]).map(x=>({...x,rep:D.reps[x.tok]||null})).map(x=>({...x,tot:offerTotal(r.items||[],x.rep)}));
      const got=rows.filter(x=>x.tot), best=got.filter(x=>x.tot.all).sort((a,b)=>a.tot.s-b.tot.s)[0];
      const e0=est(r.eid), closed=r.due&&today()>r.due;
      const itemMin=(r.items||[]).map(it=>{ const vs=got.map(x=>num(x.rep.p[it.id])).filter(v=>v!=null); return vs.length?Math.min(...vs):null; });
      return '<div class="fx-rqc" data-rid="'+esc(r.id)+'"><div class="fx-rqh"><div><b>'+esc(r.ename)+'</b><small class="muted">'+(r.edate?esc(fdate(r.edate))+' · ':'')+(r.items||[]).length+' بنود · '+(r.due?(closed?'أُغلق في ':'آخر موعد ')+esc(fdate(r.due)):'بلا موعد')+'</small></div>'
        +'<span class="chip'+(got.length?' ok':'')+'">'+got.length+' من '+rows.length+' عروض</span></div>'
        +'<div class="fx-mgtw"><table class="fx-lkt fx-rqt"><thead><tr><th>المورد</th><th>الحالة</th><th>قبل الضريبة</th><th>مع الضريبة</th><th></th></tr></thead><tbody>'
        +rows.map(x=>'<tr'+(best&&best.tok===x.tok?' class="best"':'')+'><td><b>'+esc(x.n)+'</b>'+(x.rep&&x.rep.n&&x.rep.n!==x.n?'<small class="muted">'+esc(x.rep.n)+'</small>':'')+'</td>'
          +'<td>'+(x.tot?(x.tot.all?'وصل العرض':'عرض جزئي ('+x.tot.n+' من '+(r.items||[]).length+')')+(x.rep.days?'<small class="muted">صالح '+esc(x.rep.days)+' يوماً</small>':''):'<span class="muted">لم يرد بعد</span>')+'</td>'
          +'<td class="num">'+(x.tot?sar(x.tot.s):'—')+'</td><td class="num">'+(x.tot?sar(x.tot.s*1.15):'—')+'</td>'
          +'<td class="fx-rqa">'+(r.chosen===x.tok?'<span class="chip ok">معتمد</span>':x.tot?'<button type="button" class="btn sm" data-rq="pick" data-tok="'+esc(x.tok)+'">اعتمد</button>':'')
          +'<button type="button" class="btn sm ghost" data-rq="copy" data-tok="'+esc(x.tok)+'">نسخ الرابط</button>'
          +(x.ph?'<a class="btn sm ghost" target="_blank" rel="noopener" href="https://wa.me/'+esc(x.ph)+'?text='+encodeURIComponent('السلام عليكم، هذا طلب عرض سعر من كلتشر بلد لفعالية «'+r.ename+'». الرجاء تعبئة الأسعار من الرابط: '+link(x.tok))+'">واتساب</a>':'')+'</td></tr>').join('')
        +'</tbody></table></div>'
        +(got.length?'<details class="fx-rqi"><summary>مقارنة البنود</summary><div class="fx-mgtw"><table class="fx-lkt fx-rqt"><thead><tr><th>البند</th><th>الكمية</th>'+got.map(x=>'<th>'+esc(x.n)+'</th>').join('')+'</tr></thead><tbody>'
          +(r.items||[]).map((it,k)=>'<tr><td>'+esc(it.l)+'</td><td class="num">'+esc(it.q)+' '+esc(it.u||'')+'</td>'+got.map(x=>{ const v=num(x.rep.p[it.id]); return '<td class="num'+(v!=null&&v===itemMin[k]&&got.length>1?' low':'')+'">'+(v!=null?sar(v*(num(it.q)||0)):'—')+'</td>'; }).join('')+'</tr>').join('')
          +'</tbody></table></div>'+got.filter(x=>x.rep.note).map(x=>'<p class="small"><b>'+esc(x.n)+':</b> '+esc(x.rep.note)+'</p>').join('')+'</details>':'')
        +'<p class="small muted fx-rqf">'+(best?'أقل عرض كامل: <b>'+esc(best.n)+'</b> بـ'+sar(best.tot.s)+' قبل الضريبة. ':'')+(e0!=null?'التكلفة المسجلة في هامش العقد: '+sar(e0)+(best?(best.tot.s>e0?' (العرض أعلى بـ'+sar(best.tot.s-e0)+')':' (العرض أقل بـ'+sar(e0-best.tot.s)+')'):'')+'. ':'')+'اعتماد العرض يسجل مبلغه قبل الضريبة تكلفةً مباشرةً للفعالية في هامش العقد.</p>'
        +'<div class="row"><button type="button" class="btn sm ghost" data-rq="close">'+(r.closed?'أعد فتح الروابط':'أوقف الروابط')+'</button></div></div>';
    };
    const dItems=draft?draft.items.map((x,k)=>'<tr data-k="'+k+'"><td><input data-rqd="l" value="'+esc(x.l)+'" aria-label="البند"></td><td><input data-rqd="q" inputmode="decimal" value="'+esc(x.q)+'" aria-label="الكمية"></td><td><input data-rqd="u" value="'+esc(x.u)+'" aria-label="الوحدة"></td><td><button type="button" class="fx-nhdel" data-rq="rm" data-k="'+k+'">حذف</button></td></tr>').join(''):'';
    const dSups=draft?draft.sups.map((x,k)=>'<li data-k="'+k+'"><input data-rqs="n" list="fxRqSup" value="'+esc(x.n)+'" placeholder="اسم المورد" aria-label="اسم المورد"><input data-rqs="ph" inputmode="tel" value="'+esc(x.ph)+'" placeholder="جوال واتساب (اختياري)" aria-label="جوال المورد"><button type="button" class="fx-nhdel" data-rq="srm" data-k="'+k+'">حذف</button></li>').join(''):'';
    box.innerHTML='<div class="fx-wphead"><div><h3>طلبات عروض الأسعار</h3><p class="small muted">اختر الفعالية، راجع البنود والكميات، وأرسل لكل مورد رابطه الخاص. تصل الأسعار هنا مرتبة، واعتماد العرض يسجل تكلفته في هامش العقد. لا يرى العميل هذا القسم، ولا يرى أي مورد أسعار غيره.</p></div></div>'
      +'<details class="fx-mgd"'+(open?(open[0]?' open':''):(draft||!D.R.length?' open':''))+'><summary>طلب جديد</summary>'
      +(D.E.length?'<div class="fgrid fx-mgf"><label class="f"><span class="t">الفعالية</span><select data-rqf="eid"><option value="">اختر الفعالية</option>'+evOpt+'</select></label>'
        +'<label class="f"><span class="t">عدد الحضور المتوقع</span><input data-rqf="att" inputmode="numeric" value="'+esc(draft?draft.att:'')+'"'+(draft?'':' disabled')+'></label>'
        +'<label class="f"><span class="t">آخر موعد للعروض</span><input type="date" data-rqf="due" value="'+esc(draft?draft.due:'')+'"'+(draft?'':' disabled')+'></label></div>'
        +(draft?'<p class="small muted">بنود مقترحة حسب نوع الفعالية وعدد الحضور. عدّلها أو احذف ما لا يلزم قبل الإرسال.</p><div class="fx-mgtw"><table class="fx-lkt fx-rqt fx-rqe"><thead><tr><th>البند</th><th>الكمية</th><th>الوحدة</th><th></th></tr></thead><tbody>'+dItems+'</tbody></table></div>'
          +'<div class="row"><button type="button" class="btn sm ghost" data-rq="add">+ بند</button></div>'
          +'<h4 class="fx-rqs">الموردون</h4><ul class="fx-rql">'+dSups+'</ul><datalist id="fxRqSup">'+D.sups.map(x=>'<option value="'+esc(x.n)+'">').join('')+'</datalist>'
          +'<div class="row"><button type="button" class="btn sm ghost" data-rq="sadd">+ مورد</button><span style="margin-inline-start:auto"></span><button type="button" class="btn sm ghost" data-rq="cancel">إلغاء</button><button type="button" class="btn primary" data-rq="send">أنشئ روابط الموردين</button></div>':'')
        :'<p class="small muted">أضف فعاليات إلى سجل الفعاليات أولاً.</p>')+'</details>'
      +(D.R.length?'<div class="fx-rqlist">'+D.R.map(reqCard).join('')+'</div>':'');
  }

  /* ---------- actions ---------- */
  const rd=box=>{ if(!draft) return; $$('[data-rqd]',box).forEach(x=>{ const k=+x.closest('tr').dataset.k; if(draft.items[k]) draft.items[k][x.dataset.rqd]=x.value; }); $$('[data-rqs]',box).forEach(x=>{ const k=+x.closest('li').dataset.k; if(draft.sups[k]) draft.sups[k][x.dataset.rqs]=x.value; }); const a=$('[data-rqf="att"]',box), d=$('[data-rqf="due"]',box); if(a) draft.att=a.value; if(d) draft.due=d.value; };
  document.addEventListener('change',async e=>{
    const f=e.target.closest('.fx-rfq [data-rqf="eid"]'); if(!f) return; const box=f.closest('.fx-rfq'), cid=cidNow();
    if(!f.value){ draft=null; sig=''; kick(); return; }
    const D=await load(cid), ev=D.E.find(x=>x.id===f.value); if(!ev) return;
    const att=num(ev.invited)||num(ev.attended)||(D.head?Math.round(D.head*0.6):50);
    const due=ev.date&&String(ev.date).slice(0,10)>today()?new Date(Math.max(Date.parse(today())+5*864e5,Date.parse(String(ev.date).slice(0,10))-14*864e5)).toISOString().slice(0,10):new Date(Date.parse(today())+5*864e5).toISOString().slice(0,10);
    draft={eid:ev.id,ename:ev.name,edate:String(ev.date||'').slice(0,10),att:String(att),due,items:starter(ev.name,att),sups:[{n:'',ph:''},{n:'',ph:''},{n:'',ph:''}]};
    sig=''; kick();
  });
  document.addEventListener('input',e=>{ const box=e.target.closest('.fx-rfq'); if(box) rd(box); });
  document.addEventListener('click',async e=>{
    const b=e.target.closest('.fx-rfq [data-rq]'); if(!b||!raw) return; const box=b.closest('.fx-rfq'), cid=cidNow(), op=b.dataset.rq; rd(box);
    if(op==='add'){ draft.items.push({id:rnd(6),l:'',q:'1',u:''}); sig=''; kick(); return; }
    if(op==='rm'){ draft.items.splice(+b.dataset.k,1); sig=''; kick(); return; }
    if(op==='sadd'){ draft.sups.push({n:'',ph:''}); sig=''; kick(); return; }
    if(op==='srm'){ draft.sups.splice(+b.dataset.k,1); sig=''; kick(); return; }
    if(op==='cancel'){ draft=null; sig=''; kick(); return; }
    if(op==='copy'){ const u=link(b.dataset.tok); try{ await navigator.clipboard.writeText(u); toast('نُسخ رابط المورد'); }catch(x){ prompt('رابط المورد',u); } return; }
    if(op==='send'){
      const items=draft.items.map(x=>({id:x.id,l:String(x.l||'').trim().slice(0,120),q:num(x.q),u:String(x.u||'').trim().slice(0,20)})).filter(x=>x.l&&x.q>0);
      const sups=draft.sups.map(x=>({n:String(x.n||'').trim().slice(0,80),ph:phone(x.ph)})).filter(x=>x.n);
      if(!items.length){ toast('أضف بنداً واحداً على الأقل بكمية'); return; }
      if(!sups.length){ toast('أضف اسم مورد واحد على الأقل'); return; }
      b.disabled=true;
      try{
        const D=await load(cid), rid=rnd(16), city=D.city;
        const list=sups.map(x=>({...x,tok:rnd(28)}));
        for(const x of list) await raw.doc('rq/'+x.tok).set({cid,rid,ename:draft.ename,edate:draft.edate,city,items,due:draft.due,sup:x.n,active:true,at:new Date().toISOString()});
        await raw.doc('rfqs/'+rid).set({cid,eid:draft.eid,ename:draft.ename,edate:draft.edate,att:num(draft.att),items,due:draft.due,sups:list,chosen:null,at:new Date().toISOString()});
        const known=D.sups.slice(); for(const x of list){ const k=known.find(y=>y.n===x.n); if(k){ if(x.ph) k.ph=x.ph; } else known.push({n:x.n,ph:x.ph}); }
        await raw.doc('cbsup/list').set({items:known.slice(-300),at:new Date().toISOString()});
        draft=null; sig=''; toast('أُنشئت روابط '+list.length+' موردين. أرسلها من أزرار واتساب أو انسخها.'); kick();
      }catch(x){ b.disabled=false; toast('تعذّر الحفظ. تحقق من الاتصال وحاول مجدداً.'); }
      return;
    }
    const rid=b.closest('[data-rid]')&&b.closest('[data-rid]').dataset.rid; if(!rid) return;
    const r=await doc('rfqs/'+rid); if(!r||r.cid!==cid) return;
    if(op==='pick'){
      const rep=await doc('rqr/'+b.dataset.tok), tot=offerTotal(r.items||[],rep); if(!tot) return;
      try{
        const F=await doc('cbfin/'+cid), ev=Object.assign({},F.ev||{}); ev[r.eid]=Object.assign({},ev[r.eid]||{},{c:Math.round(tot.s)});
        await raw.doc('cbfin/'+cid).set({...F,ev,at:new Date().toISOString()});
        await raw.doc('rfqs/'+rid).set({...r,chosen:b.dataset.tok,chosenAt:new Date().toISOString()});
        sig=''; toast('اعتُمد العرض وسُجّلت تكلفته في هامش العقد'); kick();
      }catch(x){ toast('تعذّر الحفظ. تحقق من الاتصال وحاول مجدداً.'); }
      return;
    }
    if(op==='close'){
      const on=!!r.closed;
      try{ for(const x of (r.sups||[])){ const d=await doc('rq/'+x.tok); if(d&&d.cid) await raw.doc('rq/'+x.tok).set({...d,active:on}); }
        await raw.doc('rfqs/'+rid).set({...r,closed:!on}); sig=''; toast(on?'أُعيد فتح روابط الموردين':'أُوقفت روابط الموردين'); kick(); }catch(x){ toast('تعذّر الحفظ. تحقق من الاتصال وحاول مجدداً.'); }
    }
  });
  let q=false; function kick(){ if(q) return; q=true; requestAnimationFrame(()=>{ q=false; paint().catch(()=>{}); }); }
  setInterval(kick,6000);
  if(window.CBX&&window.CBX.onSwitch) window.CBX.onSwitch(()=>{ draft=null; sig=''; kick(); });
  window.addEventListener('hashchange',kick);
})();
