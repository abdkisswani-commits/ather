async function __cbPub6(t,i,L,tok,page,esc,J){
/* /r/<tok>: one supplier's quotation page for one event. The supplier sees only the items and their own prices, never the client's name or other suppliers. Replies go to the top-level doc rqr/<tok>, outside clients/<cid>/, so the client portal never sees them. */
if((!L||L.active===false)&&t.method==="POST") return J({ok:false,msg:"هذا الطلب غير متاح"},410);
if(!L||L.active===false) return page("الطلب غير متاح",'<div class="card ok"><b>!</b><h1>هذا الطلب غير متاح</h1><p class="sub">أُغلق طلب عرض السعر هذا أو أُلغي. شكراً لاهتمامك.</p></div>',null,"كلتشر بلد");
const items=(Array.isArray(L.items)?L.items:[]).filter(x=>x&&x.id&&x.l).slice(0,40);
const due=/^\d{4}-\d{2}-\d{2}$/.test(L.due||"")?L.due:"", today=new Date(Date.now()+3*36e5).toISOString().slice(0,10), closed=!!due&&today>due;
const MON=["يناير","فبراير","مارس","أبريل","مايو","يونيو","يوليو","أغسطس","سبتمبر","أكتوبر","نوفمبر","ديسمبر"];
const fd=s=>{const m=String(s||"").match(/^(\d{4})-(\d{2})-(\d{2})/);return m?(+m[3])+" "+MON[+m[2]-1]+" "+m[1]:"";};
const sar=n=>Math.round(n).toLocaleString("en-US");
const path="rqr/"+tok, prev=await i.DB.prepare("SELECT data FROM docs WHERE path=?1 AND deleted=0").bind(path).first(), P=prev?JSON.parse(prev.data||"{}"):null;
const foot="هذا الرابط خاص بك وحدك. لا يرى أي مورد آخر أسعارك.";
if(t.method==="POST"){
  if(closed) return J({ok:false,msg:"انتهى موعد استقبال العروض"},409);
  const b=await t.json().catch(()=>({})), p={};
  for(const x of items){ const v=b.p&&b.p[x.id]; if(v===""||v==null) continue; const n=+v; if(!(isFinite(n)&&n>=0&&n<1e8)) return J({ok:false,msg:"تحقق من الأسعار: أرقام فقط"},400); p[x.id]=n; }
  if(!Object.keys(p).length) return J({ok:false,msg:"أدخل سعر بند واحد على الأقل"},400);
  const d={p,n:String(b.n||"").slice(0,80),note:String(b.note||"").slice(0,600),days:Math.max(0,Math.min(365,Math.round(+b.days||0))),at:new Date().toISOString(),v:(P&&+P.v||0)+1};
  await i.DB.prepare("INSERT INTO docs(path,parent,data,updated,deleted) VALUES(?1,'rqr',?2,?3,0) ON CONFLICT(path) DO UPDATE SET data=?2, updated=?3, deleted=0").bind(path,JSON.stringify(d),Date.now()).run();
  return J({ok:true});
}
const title="طلب عرض سعر من كلتشر بلد";
const css='<style>.rq{width:100%;border-collapse:collapse;font-size:14px;margin-top:6px}.rq th{font-size:12px;color:var(--mut);font-weight:600;text-align:start;padding:6px 4px;border-bottom:1px solid var(--line)}.rq td{padding:8px 4px;border-bottom:1px solid var(--line);vertical-align:middle}.rq td.qt{white-space:nowrap;color:var(--mut)}.rq input{width:100%;min-width:84px;height:44px;border:1px solid var(--line);border-radius:10px;padding:0 10px;font:inherit;font-size:15px;direction:ltr;text-align:end}.rq td.ln{white-space:nowrap;text-align:end;font-variant-numeric:tabular-nums}'
 +'.tot{display:flex;justify-content:space-between;gap:8px;padding:10px 0 0;font-size:15px}.tot b{font-variant-numeric:tabular-nums}.tot.g{font-size:17px;font-weight:700;color:var(--acc)}.fl{display:block;margin-top:14px;font-size:14px;font-weight:600}.fl input{width:100%;height:46px;border:1px solid var(--line);border-radius:12px;padding:0 12px;font:inherit;font-size:15px;margin-top:6px}.fl textarea{margin-top:6px}.meta{display:flex;flex-wrap:wrap;gap:6px 14px;font-size:13px;color:var(--mut);margin:0 0 8px}.meta b{color:var(--ink)}@media (max-width:560px){.rq thead{display:none}.rq,.rq tbody{display:block}.rq tr{display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:6px 10px;align-items:center;padding:12px 0;border-bottom:1px solid var(--line)}.rq td{border:0;padding:0}.rq td:first-child{grid-column:1/-1;font-weight:600}.rq td.qt{min-width:64px}.rq input{min-width:0}.rq td.ln{min-width:84px}}.sent{background:#E9F5F2;border:1px solid #BFE3D9;border-radius:12px;padding:10px 12px;font-size:14px;color:var(--acc);margin:0 0 12px}</style>';
const meta='<p class="meta"><span>الفعالية: <b>'+esc(L.ename||"")+'</b></span>'+(L.edate?'<span>موعدها: <b>'+esc(fd(L.edate))+'</b></span>':'')+(L.city?'<span>المدينة: <b>'+esc(L.city)+'</b></span>':'')+(due?'<span>آخر موعد للعرض: <b>'+esc(fd(due))+'</b></span>':'')+'</p>';
if(closed) return page(title,css+'<div class="card"><h1>'+title+'</h1>'+meta+'<p class="sub">انتهى موعد استقبال العروض لهذا الطلب. شكراً لاهتمامك.</p>'+(P?'<p class="sent">وصل عرضك بتاريخ '+esc(fd(P.at))+'.</p>':'')+'</div>',null,foot);
const val=id=>P&&P.p&&P.p[id]!=null?String(P.p[id]):"";
const body=css+'<form class="card" id="f"><h1>'+title+'</h1>'+meta
 +(P?'<p class="sent">وصلنا عرضك بتاريخ '+esc(fd(P.at))+'. يمكنك تعديله حتى آخر موعد.</p>':'<p class="sub">اكتب سعر الوحدة لكل بند قبل الضريبة. اترك البند فارغاً إن لم يكن ضمن خدماتك.</p>')
 +'<div style="overflow-x:auto"><table class="rq"><thead><tr><th>البند</th><th>الكمية</th><th>سعر الوحدة (ريال)</th><th>الإجمالي</th></tr></thead><tbody>'
 +items.map(x=>'<tr data-q="'+(+x.q||0)+'"><td>'+esc(x.l)+(x.d?'<br><small style="color:var(--mut)">'+esc(x.d)+'</small>':'')+'</td><td class="qt">'+esc(sar(+x.q||0))+' '+esc(x.u||"")+'</td><td><input inputmode="decimal" data-id="'+esc(x.id)+'" value="'+esc(val(x.id))+'" aria-label="سعر الوحدة: '+esc(x.l)+'"></td><td class="ln">—</td></tr>').join("")
 +'</tbody></table></div><div class="tot"><span>المجموع قبل الضريبة</span><b id="s0">0</b></div><div class="tot"><span>ضريبة القيمة المضافة 15%</span><b id="s1">0</b></div><div class="tot g"><span>الإجمالي</span><b id="s2">0</b></div>'
 +'<label class="fl">اسم المنشأة ومسؤول التواصل<input id="n" maxlength="80" value="'+esc(P?P.n:(L.sup||""))+'"></label>'
 +'<label class="fl">صلاحية العرض بالأيام<input id="days" inputmode="numeric" value="'+esc(P&&P.days?P.days:"14")+'"></label>'
 +'<label class="fl">ملاحظات (مدة التنفيذ، ما يشمله السعر)<textarea id="note" maxlength="600">'+esc(P?P.note:"")+'</textarea></label>'
 +'<button class="go" type="submit">'+(P?'تحديث العرض':'إرسال العرض')+'</button><div class="msg" id="msg" role="status"></div></form>';
const js='var f=document.getElementById("f");function nm(v){v=String(v||"").replace(/[٠-٩]/g,function(d){return "٠١٢٣٤٥٦٧٨٩".indexOf(d)}).replace(/[,،\\s]/g,"").replace("٫",".");return v===""?null:+v;}'
 +'function fm(n){return Math.round(n).toLocaleString("en-US")+" ريال";}'
 +'function up(){var s=0;[].forEach.call(f.querySelectorAll("tbody tr"),function(r){var v=nm(r.querySelector("input").value),q=+r.dataset.q,c=r.querySelector(".ln");if(v!=null&&isFinite(v)){s+=v*q;c.textContent=fm(v*q);}else c.textContent="—";});document.getElementById("s0").textContent=fm(s);document.getElementById("s1").textContent=fm(s*.15);document.getElementById("s2").textContent=fm(s*1.15);}'
 +'f.addEventListener("input",up);up();'
 +'f.addEventListener("submit",function(e){e.preventDefault();var m=document.getElementById("msg"),p={},bad=false;[].forEach.call(f.querySelectorAll("tbody input"),function(x){var v=nm(x.value);if(x.value.trim()==="")return;if(v==null||!isFinite(v)||v<0){bad=true;return;}p[x.dataset.id]=v;});'
 +'if(bad){m.textContent="تحقق من الأسعار: أرقام فقط";return;}if(!Object.keys(p).length){m.textContent="أدخل سعر بند واحد على الأقل";return;}var s=f.querySelector(".go");s.disabled=true;m.textContent="";'
 +'fetch(location.pathname,{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({p:p,n:document.getElementById("n").value,days:document.getElementById("days").value,note:document.getElementById("note").value})}).then(function(r){return r.json().then(function(j){if(r.ok){f.outerHTML="<div class=\\"card ok\\"><b>✓</b><h1>وصل عرضك</h1><p class=\\"sub\\">شكراً لك. سيتواصل معك فريق كلتشر بلد عند اعتماد العرض. يمكنك فتح الرابط نفسه لتعديله حتى آخر موعد.</p></div>";}else{s.disabled=false;m.textContent=j.msg||"تعذّر الإرسال، حاول مرة أخرى";}});}).catch(function(){s.disabled=false;m.textContent="تعذّر الإرسال، تحقق من الاتصال";});});';
return page(title,body,js,foot);
}
