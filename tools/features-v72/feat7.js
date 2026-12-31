/* v72 فكرة 28 ديسمبر: هامش ربح كل عقد.
   Internal only. Data lives in the top-level doc cbfin/<cid>, outside clients/<cid>/, so the client portal sync never returns it.
   Adds only: a panel at the end of «الخطة السنوية والميزانية» (#annual), a line on command-center cards, and a ranking panel on the start page. */
(function(){
  'use strict';
  const $=(q,r)=>(r||document).querySelector(q), $$=(q,r)=>[...(r||document).querySelectorAll(q)];
  const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const T=f=>{ try{ return f(); }catch(e){ return null; } };
  const U=()=>window.__ux||{};
  const isPortal=()=>document.body.classList.contains('portal')||!!window.__PORTAL||!!window.__CLIENT_APP;
  const DAY=864e5, now=()=>Date.now();
  const pd=s=>{ const m=String(s||'').match(/^(\d{4})-(\d{2})-(\d{2})/); return m?Date.UTC(+m[1],+m[2]-1,+m[3]):NaN; };
  const ksa=t=>new Date((t==null?now():t)+3*36e5);
  const today=()=>ksa().toISOString().slice(0,10);
  const MON=['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
  const fdate=iso=>{ const t=pd(iso); if(isNaN(t)) return ''; const d=new Date(t); return d.getUTCDate()+' '+MON[d.getUTCMonth()]+' '+d.getUTCFullYear(); };
  const num=v=>{ const s=String(v==null?'':v).replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[,،\s]/g,'').replace('٫','.'); if(s==='') return null; const n=+s; return isFinite(n)&&n>=0?n:null; };
  const sar=n=>n==null||!isFinite(n)?'—':Math.round(n).toLocaleString('en-US')+' ريال';
  const pct=n=>{ if(n==null||!isFinite(n)) return '—'; const r=Math.round(n); return r<0?'\u2066\u2212'+Math.abs(r)+'%\u2069':r+'%'; };
  const toast=m=>{ let t=$('#fxToast'); if(!t){ t=document.createElement('div'); t.id='fxToast'; t.setAttribute('role','status'); document.body.append(t); } t.textContent=m; t.classList.add('on'); clearTimeout(t._h); t._h=setTimeout(()=>t.classList.remove('on'),2600); };
  let raw=null;
  (async()=>{ try{ raw=window.claude&&await window.claude.use('db'); }catch(e){ raw=null; } kick(); })();
  const P=cid=>(cid||'demo')==='demo'?'':'clients/'+cid+'/';
  const FIN=cid=>'cbfin/'+(cid||'demo');
  const cidNow=()=>T(()=>window.CBX.cid)||'demo';
  async function coll(path){ if(!raw) return []; const s=await raw.collection(path).get(); return s.docs.map(d=>({id:d.id,...d.data()})); }
  async function doc(path){ if(!raw) return {}; const s=await raw.doc(path).get(); return (s.exists?s.data():{})||{}; }
  const busy=box=>box&&box.contains(document.activeElement)&&/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName);
  const fail=()=>toast('تعذّر الحفظ. تحقق من الاتصال وحاول مجدداً.');
  const DEF_FLOOR=25;

  /* ---------- the numbers ---------- */
  function span(c,r){
    const s=/^\d{4}-\d{2}-\d{2}$/.test(r.start||'')?r.start:/^\d{4}-\d{2}-\d{2}$/.test(c.start||'')?c.start:'';
    let e=/^\d{4}-\d{2}-\d{2}$/.test(r.end||'')?r.end:/^\d{4}-\d{2}-\d{2}$/.test(c.end||'')?c.end:'';
    if(s&&!e){ const d=new Date(pd(s)); d.setUTCFullYear(d.getUTCFullYear()+1); e=d.toISOString().slice(0,10); }
    return {s,e};
  }
  async function calc(cid){
    const pre=P(cid), F=await doc(FIN(cid)), c=await doc(pre+'config/contract'), r=await doc(pre+'config/renewal');
    const E=(await coll(pre+'events')).filter(e=>e&&!e.example&&e.name);
    const {s,e}=span(c,r), t0=pd(s), t1=pd(e), tn=pd(today());
    const months=!isNaN(t0)&&!isNaN(t1)&&t1>t0?(t1-t0)/(DAY*30.4375):12;
    const frac=!isNaN(t0)&&!isNaN(t1)&&t1>t0?Math.max(0,Math.min(1,(tn-t0)/(t1-t0))):null;
    const rate=num(F.rate), value=num(F.value), mh=num(F.mh)||0, floor=num(F.floor)!=null?num(F.floor):DEF_FLOOR;
    const L=F.ev||{};
    const rows=E.map(x=>{ const l=L[x.id]||{}, cost=num(l.c), hrs=num(l.h), past=!!x.date&&String(x.date).slice(0,10)<=today();
      const has=cost!=null||hrs!=null, tot=has?(cost||0)+(hrs||0)*(rate||0):null;
      const att=num(x.attended);
      return {id:x.id,name:x.name,date:x.date||'',past,cost,hrs,tot,has,att,per:tot!=null&&att>0?tot/att:null}; })
      .sort((a,b)=>String(a.date).localeCompare(String(b.date)));
    const done=rows.filter(x=>x.past), next=rows.filter(x=>!x.past);
    const known=done.filter(x=>x.has), avg=known.length?known.reduce((a,x)=>a+x.tot,0)/known.length:null;
    const pastCost=known.reduce((a,x)=>a+x.tot,0);
    const nextCost=next.reduce((a,x)=>a+(x.has?x.tot:(avg||0)),0);
    const guessed=next.filter(x=>!x.has).length;
    const other=(Array.isArray(F.other)?F.other:[]).filter(o=>o&&num(o.a)!=null);
    const otherSum=other.reduce((a,o)=>a+num(o.a),0);
    const mgmtAll=mh*(rate||0)*months, mgmtNow=frac==null?null:mgmtAll*frac;
    const costNow=pastCost+(mgmtNow||0)+otherSum, costEnd=pastCost+nextCost+mgmtAll+otherSum;
    const revNow=value!=null&&frac!=null?value*frac:null;
    const mNow=revNow>0?(revNow-costNow)/revNow*100:null, mEnd=value>0?(value-costEnd)/value*100:null;
    const lv=mEnd==null?'na':mEnd<floor?'bad':mEnd<floor+5?'warn':'ok';
    return {F,value,rate,mh,floor,rows,done,next,known,avg,pastCost,nextCost,guessed,other,otherSum,mgmtAll,mgmtNow,costNow,costEnd,revNow,mNow,mEnd,lv,s,e,frac,
      missing:done.filter(x=>!x.has).length,noRate:!rate&&rows.some(x=>x.hrs)};
  }
  window.__fxMargin=calc;

  /* ---------- saving ---------- */
  const pend={}; let saveT=null;
  function queue(cid,patch){ const cur=pend[cid]=pend[cid]||{}; for(const [k,x] of Object.entries(patch)){ if(k==='ev'){ cur.ev=cur.ev||{}; for(const [id,y] of Object.entries(x)) cur.ev[id]=Object.assign(cur.ev[id]||{},y); } else cur[k]=x; } clearTimeout(saveT); saveT=setTimeout(flush,500); }
  async function flush(){
    for(const cid of Object.keys(pend)){ const p=pend[cid]; delete pend[cid];
      try{ const cur=await doc(FIN(cid)), ev=Object.assign({},cur.ev||{});
        if(p.ev) for(const [id,x] of Object.entries(p.ev)) ev[id]=Object.assign({},ev[id]||{},x);
        const nx={...cur,...p,ev,at:new Date().toISOString()}; await raw.doc(FIN(cid)).set(nx); mSig=''; cardSig=''; rkSig=''; kick();
      }catch(e){ fail(); } }
  }

  /* ---------- panel at the end of the annual plan & budget tab ---------- */
  const LV={ok:['فوق الحد الأدنى','ok'],warn:['قريب من الحد الأدنى','warn'],bad:['تحت الحد الأدنى','bad'],na:['أدخل قيمة العقد','na']};
  let mSig='', mCid='';
  async function paintMargin(){
    const v=$('#v-annual'); if(!v||v.hidden) return; const kids=[...v.children].filter(x=>!x.classList.contains('fx-mg')&&!x.hidden); const host=kids[kids.length-1]; if(!host) return;
    let box=$('.fx-mg',v); if(isPortal()){ if(box) box.remove(); return; }
    const cid=cidNow(), D=await calc(cid);
    const sig=cid+'|'+JSON.stringify([D.F,D.rows.map(x=>[x.id,x.name,x.date,x.att]),D.s,D.e,today()]);
    if(box&&(sig===mSig||busy(box))){ if(box.previousElementSibling!==host) host.after(box); return; }
    const open=box&&mCid===cid?$$('details',box).map(d=>d.open):null; mSig=sig; mCid=cid;
    if(!box){ box=document.createElement('section'); box.className='panel fx-mg'; }
    if(box.previousElementSibling!==host) host.after(box);
    const inp=(k,val,lab,hint)=>'<label class="f"><span class="t">'+lab+'</span><input type="text" inputmode="decimal" data-mg="'+k+'" value="'+esc(val==null?'':val)+'"'+(hint?' placeholder="'+esc(hint)+'"':'')+'></label>';
    const bud=T(()=>U().budget());
    const st=LV[D.lv];
    const evRow=x=>'<tr data-id="'+esc(x.id)+'"><td><b>'+esc(x.name)+'</b><small class="muted">'+esc(x.date?fdate(x.date):'بلا تاريخ')+(x.past?'':' · قادمة')+'</small></td>'
      +'<td><input type="text" inputmode="decimal" data-mge="c" aria-label="التكلفة المباشرة لـ'+esc(x.name)+'" value="'+esc(x.cost==null?'':x.cost)+'" placeholder="'+(x.past?'':'تقدير')+'"></td>'
      +'<td><input type="text" inputmode="decimal" data-mge="h" aria-label="ساعات الفريق لـ'+esc(x.name)+'" value="'+esc(x.hrs==null?'':x.hrs)+'"></td>'
      +'<td class="num">'+(x.tot!=null?sar(x.tot):x.past?'<span class="muted">لم تُسجّل</span>':'<span class="muted">'+(D.avg!=null?'~ '+sar(D.avg):'—')+'</span>')+'</td>'
      +'<td class="num">'+(x.per!=null?sar(x.per):'—')+'</td></tr>';
    const top=D.known.slice().sort((a,b)=>b.tot-a.tot).slice(0,3);
    box.innerHTML='<div class="fx-wphead"><div><h2>هامش ربح العقد</h2><p class="small muted">قسم داخلي لفريق كلتشر بلد فقط، لا يظهر في بوابة العميل ولا في تطبيقه ولا في عرض العميل. سجّل التكلفة المباشرة لكل فعالية (الموردون والطباعة والتنقل) وساعات الفريق فيها، فيظهر هامش العقد حتى اليوم والمتوقع لنهايته.</p></div></div>'
      +'<div class="fx-mgk"><div class="fx-tile"><span>قيمة العقد</span><b>'+sar(D.value)+'</b><i class="muted">'+(D.s?'من '+esc(fdate(D.s))+' إلى '+esc(fdate(D.e)):'حدّد بداية العقد')+'</i></div>'
      +'<div class="fx-tile"><span>التكلفة حتى اليوم</span><b>'+sar(D.costNow)+'</b><i class="muted">'+(D.frac!=null?'مضى '+Math.round(D.frac*100)+'% من مدة العقد':'')+'</i></div>'
      +'<div class="fx-tile'+(D.mNow!=null&&D.mNow<D.floor?' low':'')+'"><span>الهامش حتى اليوم</span><b>'+pct(D.mNow)+'</b><i class="muted">مقابل الإيراد المستحق عن المدة الماضية</i></div>'
      +'<div class="fx-tile big '+st[1]+'"><span>الهامش المتوقع لنهاية العقد</span><b>'+pct(D.mEnd)+'</b><i class="muted">الحد الأدنى '+pct(D.floor)+' · '+st[0]+'</i></div></div>'
      +(D.lv==='bad'?'<div class="fx-ins bad">الهامش المتوقع ('+pct(D.mEnd)+') أقل من الحد الأدنى ('+pct(D.floor)+'). '+(top.length?'أعلى الفعاليات تكلفة: '+top.map(x=>esc(x.name)+' ('+sar(x.tot)+')').join('، ')+'. ':'')+'راجع ساعات الفريق وأسعار الموردين في الفعاليات القادمة، أو ناقش توسيع النطاق في ملف التجديد.</div>'
        :D.lv==='warn'?'<div class="fx-ins">الهامش المتوقع قريب من الحد الأدنى. راقب تكلفة الفعاليات القادمة.</div>':'')
      +(D.missing?'<p class="small fx-mgmiss">'+(D.missing===1?'فعالية منفّذة واحدة':D.missing===2?'فعاليتان منفّذتان':D.missing+' فعاليات منفّذة')+' بلا تكلفة مسجّلة، فالهامش الظاهر أعلى من الحقيقي.</p>':'')
      +(D.guessed&&D.avg!=null?'<p class="small muted">'+(D.guessed===1?'فعالية قادمة واحدة':D.guessed===2?'فعاليتان قادمتان':D.guessed+' فعاليات قادمة')+' بلا تقدير، فحُسبت بمتوسط ما سبق ('+sar(D.avg)+').</p>':'')
      +(D.noRate?'<p class="small fx-mgmiss">أدخل تكلفة ساعة الفريق ليدخل وقت الفريق في الحساب.</p>':'')
      +'<details class="fx-mgd"'+(open?(open[0]?' open':''):(D.value==null?' open':''))+'><summary>إعدادات العقد</summary><div class="fgrid fx-mgf">'
        +inp('value',D.F.value,'قيمة العقد قبل الضريبة (ريال)',bud>0?'الخطة السنوية: '+Math.round(bud).toLocaleString('en-US'):'')
        +inp('rate',D.F.rate,'تكلفة ساعة الفريق (ريال)','مثال 180')
        +inp('mh',D.F.mh,'ساعات إدارة الحساب في الشهر','مثال 12')
        +inp('floor',D.F.floor,'الحد الأدنى للهامش (%)',String(DEF_FLOOR))
      +'</div><p class="small muted">تكلفة الساعة تشمل الراتب والبدلات ونصيب المكتب. ساعات إدارة الحساب هي الاجتماعات والتقارير والمتابعة خارج الفعاليات.</p></details>'
      +'<details class="fx-mgd"'+(open?(open[1]?' open':''):' open')+'><summary>تكلفة الفعاليات '+(D.rows.length?'('+D.rows.length+')':'')+'</summary>'
      +(D.rows.length?'<div class="fx-mgtw"><table class="fx-lkt fx-mgt"><thead><tr><th>الفعالية</th><th>التكلفة المباشرة (ريال)</th><th>ساعات الفريق</th><th>الإجمالي</th><th>لكل حاضر</th></tr></thead><tbody>'+D.rows.map(evRow).join('')+'</tbody></table></div>'
        :'<p class="small muted">لا فعاليات في سجل هذا العميل بعد.</p>')
      +'</details>'
      +'<details class="fx-mgd"'+(open?(open[2]?' open':''):'')+'><summary>تكاليف أخرى على العقد'+(D.other.length?' ('+sar(D.otherSum)+')':'')+'</summary>'
        +'<ul class="fx-mgo">'+D.other.map(o=>'<li><span>'+esc(o.l||'بند')+'</span><b>'+sar(num(o.a))+'</b><button type="button" class="fx-nhdel" data-mgo="del" data-i="'+esc(o.id)+'">حذف</button></li>').join('')+'</ul>'
        +'<div class="fgrid fx-mgof"><label class="f"><span class="t">البند</span><input type="text" data-mgn="l" maxlength="80" placeholder="مثال: تصميم الهوية، اشتراك أداة"></label><label class="f"><span class="t">المبلغ (ريال)</span><input type="text" inputmode="decimal" data-mgn="a"></label><button type="button" class="btn" data-mgo="add">إضافة</button></div>'
      +'</details>'
      +'<p class="small muted fx-mgfoot">الهامش = (قيمة العقد − كل التكاليف) ÷ قيمة العقد. الإيراد حتى اليوم يُحسب بنسبة المدة الماضية من العقد.</p>';
  }
  document.addEventListener('change',e=>{
    const box=e.target.closest('.fx-mg'); if(!box) return; const cid=cidNow();
    const k=e.target.dataset.mg; if(k){ const n=num(e.target.value); if(e.target.value.trim()&&n==null){ toast('أدخل رقماً صحيحاً'); return; } if(k==='floor'&&n!=null&&n>90){ toast('الحد الأدنى للهامش يكون بين 0 و90%'); return; } queue(cid,{[k]:n}); return; }
    const f=e.target.dataset.mge; if(f){ const id=e.target.closest('tr').dataset.id, n=num(e.target.value); if(e.target.value.trim()&&n==null){ toast('أدخل رقماً صحيحاً'); return; } queue(cid,{ev:{[id]:{[f]:n}}}); }
  });
  document.addEventListener('click',async e=>{
    const b=e.target.closest('.fx-mg [data-mgo]'); if(!b||!raw) return; const box=b.closest('.fx-mg'), cid=cidNow();
    const cur=await doc(FIN(cid)), O=Array.isArray(cur.other)?cur.other.slice():[];
    if(b.dataset.mgo==='add'){ const l=$('[data-mgn="l"]',box).value.trim().slice(0,80), a=num($('[data-mgn="a"]',box).value);
      if(!l||a==null){ toast('اكتب البند ومبلغه'); return; }
      O.push({id:'o'+Date.now().toString(36),l,a}); }
    else { const i=O.findIndex(o=>o.id===b.dataset.i); if(i<0) return; if(!confirm('حذف هذا البند من تكاليف العقد؟')) return; O.splice(i,1); }
    try{ await raw.doc(FIN(cid)).set({...cur,other:O,at:new Date().toISOString()}); mSig=''; cardSig=''; rkSig=''; toast(b.dataset.mgo==='add'?'أُضيف البند':'حُذف البند'); kick(); }catch(err){ fail(); }
  });

  /* ---------- command center: card line + ranking ---------- */
  let cardSig='', rkSig='';
  async function allMargins(ids){ const M={}; for(const id of ids){ if(M[id]!==undefined) continue; const F=await doc(FIN(id)); M[id]=num(F.value)>0?await calc(id):null; } return M; }
  async function paintCards(){
    const v=$('#v-start'); if(!v||v.hidden||isPortal()) return; const g=$('.cc-grid',v); if(!g) return; const cards=$$('.cc-card[data-c]',g); if(!cards.length) return;
    const M=await allMargins(cards.map(c=>c.dataset.c));
    const sig=JSON.stringify(Object.entries(M).map(([k,d])=>[k,d&&Math.round(d.mEnd),d&&d.lv]))+cards.map(c=>$('.fx-mgc',c)?1:0).join('');
    if(sig!==cardSig){ cardSig=sig;
      cards.forEach(c=>{ const d=M[c.dataset.c]; let l=$('.fx-mgc',c);
        if(!d||d.mEnd==null){ if(l) l.remove(); return; }
        const t='هامش العقد المتوقع '+pct(d.mEnd)+(d.lv==='bad'?' · تحت الحد الأدنى':'');
        if(!l){ l=document.createElement('span'); l.className='fx-mgc'; c.append(l); } if(l.textContent!==t) l.textContent=t; l.classList.toggle('bad',d.lv==='bad'); l.classList.toggle('warn',d.lv==='warn'); }); }
    /* ranking */
    const sec=g.parentNode; let box=$('.fx-mgr',v);
    const R=Object.entries(M).filter(([,d])=>d&&d.mEnd!=null).map(([id,d])=>({id,d,name:id==='demo'?'جهة تجريبية (نموذج)':((T(()=>U().clients())||{})[id]||{}).name||id})).sort((a,b)=>a.d.mEnd-b.d.mEnd);
    if(!R.length){ if(box) box.remove(); return; }
    const s2=JSON.stringify(R.map(x=>[x.id,x.name,Math.round(x.d.mEnd),Math.round(x.d.value),Math.round(x.d.costEnd)]));
    if(box&&s2===rkSig){ if(box.previousElementSibling!==sec) sec.after(box); return; } rkSig=s2;
    if(!box){ box=document.createElement('section'); box.className='panel fx-mgr'; }
    if(box.previousElementSibling!==sec) sec.after(box);
    const tv=R.reduce((a,x)=>a+x.d.value,0), tc=R.reduce((a,x)=>a+x.d.costEnd,0), tm=tv>0?(tv-tc)/tv*100:null;
    box.innerHTML='<div class="fx-wphead"><div><h2>هامش العقود</h2><p class="small muted">العملاء الذين أُدخلت قيمة عقودهم، من الأقل هامشاً إلى الأعلى. داخلي لفريق كلتشر بلد فقط.</p></div>'
      +'<div class="fx-mgk"><div class="fx-tile"><span>قيمة العقود</span><b>'+sar(tv)+'</b></div><div class="fx-tile"><span>الهامش المتوقع للمحفظة</span><b>'+pct(tm)+'</b></div></div></div>'
      +'<div class="fx-mgtw"><table class="fx-lkt fx-mgt"><thead><tr><th>العميل</th><th>قيمة العقد</th><th>التكلفة المتوقعة</th><th>الهامش المتوقع</th></tr></thead><tbody>'
      +R.map(x=>'<tr><td><a href="#annual" data-mgcid="'+esc(x.id)+'">'+esc(x.name)+'</a></td><td class="num">'+sar(x.d.value)+'</td><td class="num">'+sar(x.d.costEnd)+'</td><td><span class="fx-fcs '+LV[x.d.lv][1]+'">'+pct(x.d.mEnd)+'</span></td></tr>').join('')
      +'</tbody></table></div>';
  }
  document.addEventListener('click',e=>{ const a=e.target.closest('.fx-mgr [data-mgcid]'); if(!a) return; const id=a.dataset.mgcid;
    if(id!==cidNow()&&window.CBX&&window.CBX.switchTo){ e.preventDefault(); Promise.resolve(T(()=>window.CBX.switchTo(id))).then(()=>{ location.hash='#annual'; }); } });

  /* ---------- scheduler ---------- */
  let q=false, running=false;
  async function scan(){ if(running) return; running=true; try{ for(const f of [paintMargin,paintCards]) await f().catch(()=>{}); } finally{ running=false; } }
  function kick(){ if(q) return; q=true; requestAnimationFrame(()=>{ q=false; scan(); }); }
  new MutationObserver(m=>{ if(m.every(x=>x.target.closest&&x.target.closest('.fx-mg,.fx-mgr,.fx-mgc,#fxToast'))) return; kick(); }).observe(document.documentElement,{childList:true,subtree:true});
  setInterval(kick,6000);
  if(window.CBX&&window.CBX.onSwitch) window.CBX.onSwitch(()=>{ mSig=cardSig=rkSig=''; kick(); });
  window.addEventListener('hashchange',kick);
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',kick); else kick();
})();
