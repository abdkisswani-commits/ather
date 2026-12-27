async function __cbPub(t,i,u,r){
/* public pages: /q/<tok> event rating (QR) · /p/<tok> weekly employee pulse · /m/<tok> department coordinator page. No login; each link writes only to its own client. */
const m=r.match(/^\/(q|p|m|y|n|a|s|x|l|k)\/([a-z0-9]{8,40})\/?$/); if(!m) return null;
const kind=m[1], tok=m[2];
const H=(b,s)=>new Response(b,{status:s||200,headers:{"content-type":"text/html; charset=utf-8","cache-control":"no-store","x-robots-tag":"noindex"}});
const J=(o,s,h)=>new Response(JSON.stringify(o),{status:s||200,headers:Object.assign({"content-type":"application/json; charset=utf-8","cache-control":"no-store"},h||{})});
const esc=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
await i.DB.prepare("CREATE TABLE IF NOT EXISTS docs (path TEXT PRIMARY KEY, parent TEXT NOT NULL, data TEXT, updated INTEGER NOT NULL, deleted INTEGER NOT NULL DEFAULT 0)").run();
const row=await i.DB.prepare("SELECT data,deleted FROM docs WHERE path=?1").bind(({q:"qr/",p:"wp/",m:"mc/",y:"yw/",n:"nh/",a:"aq/",s:"sc/",x:"ex/",l:"ln/",k:"kq/"})[kind]+tok).first();
const L=row&&!row.deleted?JSON.parse(row.data||"{}"):null;
const page=(title,body,script,foot)=>H('<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>'+esc(title)+'</title><style>'
+':root{--ink:#14202E;--mut:#5B6878;--line:#E3E8EE;--acc:#0E6E5C;--red:#E31B23}*{box-sizing:border-box}body{margin:0;background:#F3F5F7;color:var(--ink);font-family:"IBM Plex Sans Arabic",Tahoma,system-ui,sans-serif;line-height:1.6}'
+'main{max-width:520px;margin:0 auto;padding:20px 16px 40px}.top{display:flex;justify-content:center;padding:6px 0 14px}.top img{height:44px}'
+'.card{background:#fff;border:1px solid var(--line);border-radius:18px;padding:20px 18px;box-shadow:0 8px 24px rgba(20,32,46,.06)}h1{font-size:20px;margin:0 0 4px}.sub{color:var(--mut);font-size:14px;margin:0 0 16px}'
+'.q{padding:14px 0;border-top:1px solid var(--line)}.q p{margin:0 0 10px;font-weight:600;font-size:15px}.sc{display:grid;grid-template-columns:repeat(5,1fr);gap:8px}'
+'.sc button{height:52px;border:1px solid var(--line);border-radius:12px;background:#fff;font:inherit;font-size:22px;cursor:pointer;color:var(--ink)}.sc button[aria-pressed=true]{background:var(--acc);border-color:var(--acc);color:#fff}'
+'.lg{display:flex;justify-content:space-between;color:var(--mut);font-size:12px;margin-top:6px}select.sel{width:100%;height:48px;border:1px solid var(--line);border-radius:12px;padding:0 12px;font:inherit;font-size:15px;background:#fff;color:var(--ink)}textarea{width:100%;min-height:76px;border:1px solid var(--line);border-radius:12px;padding:10px;font:inherit;font-size:15px}'
+'.go{width:100%;height:52px;border:0;border-radius:14px;background:var(--acc);color:#fff;font:inherit;font-size:17px;font-weight:700;margin-top:16px;cursor:pointer}.go:disabled{opacity:.5}'
+'.msg{color:var(--red);font-size:14px;min-height:20px;margin-top:8px;text-align:center}.ok{text-align:center;padding:30px 10px}.ok b{display:block;font-size:44px;color:var(--acc)}.foot{text-align:center;color:var(--mut);font-size:12px;margin-top:16px}.ywb{display:flex;flex-direction:column;gap:2px;text-decoration:none;color:var(--ink);background:#E9F5F2;border:1px solid #BFE3D9;border-radius:14px;padding:12px 14px;margin:0 0 12px}.ywb b{color:var(--acc)}.ywb span{font-size:14px}'
+'</style></head><body><main><div class="top"><img src="/logo-wide.png" alt="كلتشر بلد"></div>'+body+'<p class="foot">'+(foot||'إجاباتك مجهولة الهوية، ولا تُعرض أي نتيجة لأقل من 5 مشاركين.')+'</p></main>'+(script?'<script>'+script+'</script>':'')+'</body></html>');
if(!L||L.active===false) return page("الرابط غير متاح",'<div class="card ok"><b>!</b><h1>هذا الرابط غير متاح</h1><p class="sub">انتهى وقت هذا الاستبيان أو أُوقف. شكراً لك.</p></div>');
const cid=String(L.cid||"demo"); if(!/^[A-Za-z0-9_-]{1,80}$/.test(cid)) return page("خطأ",'<div class="card ok"><h1>الرابط غير صالح</h1></div>');
const pre=cid==="demo"?"":"clients/"+cid+"/";
const sunday=()=>{const x=Date.now()+3*36e5, d=new Date(x); return new Date(x-d.getUTCDay()*864e5).toISOString().slice(0,10);};
const ck=n=>{const mm=(t.headers.get("cookie")||"").match(new RegExp("(?:^|;\\s*)"+n+"=([^;]+)")); return mm?decodeURIComponent(mm[1]):null;};
if(kind==="m") return await __cbCoord(t,i,L,tok,pre,page,esc,J,ck,sunday);
if(kind==="y"||kind==="n") return await __cbPub3(kind,t,i,L,tok,pre,page,esc,J,ck);
if(kind==="a"||kind==="s"||kind==="x"||kind==="l") return await __cbPub4(kind,t,i,L,tok,pre,page,esc,J,ck,H);
if(kind==="k") return await __cbPub5(t,i,L,tok,pre,page,esc,J,ck);
let ywB="";if(kind==="p"){try{const yc=await i.DB.prepare("SELECT data FROM docs WHERE path=?1 AND deleted=0").bind(pre+"config/ywd").first(),yt=yc&&JSON.parse(yc.data||"{}").tok;if(yt){const yl=await i.DB.prepare("SELECT data FROM docs WHERE path=?1 AND deleted=0").bind("yw/"+yt).first();if(yl&&JSON.parse(yl.data||"{}").active!==false){const {results}=await i.DB.prepare("SELECT data FROM docs WHERE parent=?1 AND deleted=0").bind(pre+"ywd").all();const n=results.map(x=>JSON.parse(x.data||"{}")).filter(x=>x.pub!==false&&x.status==="done").length;ywB='<a class="ywb" href="/y/'+yt+'"><b>قلتم وفعلنا</b><span>'+(n?n+" من اقتراحاتكم نُفّذت. اطّلع عليها":"اطّلع على ما نعمل عليه من اقتراحاتكم")+' ←</span></a>';}}}catch(e){ywB="";}}
const Q=kind==="q"
 ?(L.phase==="pre"
   ?[["q1","أفهم بوضوح الرسالة المحورية لهذه الفعالية وما المطلوب مني."],["q2","أنا مقتنع بأهمية هذه الرسالة لعملي."]]
   :[["q3","قيّم تجربتك في الفعالية بشكل عام."],["q1","أفهم بوضوح الرسالة المحورية لهذه الفعالية وما المطلوب مني."],["q2","أنا مقتنع بأهمية هذه الرسالة لعملي."],["q4","أنوي تطبيق السلوك المستهدف خلال الأسبوعين القادمين."]])
 :[["a1","أشعر بالحماس والانتماء لجهة عملي هذا الأسبوع."],["a2","أعرف أولويات عملي وما يحدث في الجهة هذا الأسبوع."],["a3","أشعر أن صوتي مسموع وأثق بما يُقال لنا."]];
const cname=kind==="q"?(L.phase==="pre"?"q_"+tok+"_pre":"q_"+tok):"w_"+tok, cval=kind==="q"?"1":sunday();
if(t.method==="POST"){
  if(ck(cname)===cval) return J({ok:false,dup:true},409);
  const b=await t.json().catch(()=>({})), d={at:new Date().toISOString(),src:kind==="q"?"qr":"link"};
  for(const [k] of Q){const v=Math.round(+b[k]); if(!(v>=1&&v<=5)) return J({ok:false,msg:"أجب عن كل الأسئلة"},400); d[k]=v;}
  const cm=String(b.comment||"").replace(/[\u0000-\u001f]/g," ").trim().slice(0,400);
  let path;
  if(kind==="q"){ Object.assign(d,{eventId:String(L.eid||""),phase:L.phase==="pre"?"pre":"post",comment:cm}); path=pre+"responses/"; }
  else { const dp=String(b.dept||"").trim().slice(0,120); Object.assign(d,{wk:sunday(),comment:cm}); if(dp&&Array.isArray(L.depts)&&L.depts.includes(dp)) d.dept=dp; path=pre+"wpulse/"; }
  const a=crypto.getRandomValues(new Uint8Array(20)); path+=[...a].map(x=>"abcdefghijklmnopqrstuvwxyz0123456789"[x%36]).join("");
  await i.DB.prepare("INSERT INTO docs(path,parent,data,updated,deleted) VALUES(?1,?2,?3,?4,0)").bind(path,path.split("/").slice(0,-1).join("/"),JSON.stringify(d),Date.now()).run();
  return J({ok:true},200,{"set-cookie":cname+"="+cval+"; Path=/"+kind+"/"+tok+"; Max-Age="+(kind==="q"?30*86400:8*86400)+"; Secure; SameSite=Lax"});
}
const done=ck(cname)===cval;
const title=kind==="q"?(L.name||"تقييم الفعالية"):"نبض الأسبوع";
const sub=kind==="q"?(L.phase==="pre"?"سؤالان قبل الفعالية، أقل من 20 ثانية.":"أربعة أسئلة سريعة، أقل من 30 ثانية."):("ثلاثة أسئلة كل أسبوع"+(L.name?" لموظفي "+esc(L.name):"")+"، أقل من 20 ثانية.");
const okHtml='<div class="card ok"><b>✓</b><h1>شكراً لك</h1><p class="sub">'+(kind==="q"?"وصل تقييمك، ويساعدنا على تحسين الفعاليات القادمة.":"وصلت إجابتك لهذا الأسبوع. نلقاك الأسبوع القادم.")+'</p></div>'+ywB;
if(done) return page(title,okHtml);
const body=ywB+'<form class="card" id="f"><h1>'+esc(title)+'</h1><p class="sub">'+sub+'</p>'
 +Q.map(([k,q])=>'<div class="q"><p>'+esc(q)+'</p><div class="sc" role="group" aria-label="'+esc(q)+'" data-k="'+k+'">'
   +(k==="q3"?["😞","🙁","😐","🙂","😍"]:["1","2","3","4","5"]).map((e,n)=>'<button type="button" data-v="'+(n+1)+'" aria-pressed="false" aria-label="'+(n+1)+' من 5">'+e+'</button>').join("")
   +'</div><div class="lg"><span>'+(k==="q3"?"سيئة":"لا أوافق")+'</span><span>'+(k==="q3"?"ممتازة":"أوافق تماماً")+'</span></div></div>').join("")
 +(kind==="p"&&Array.isArray(L.depts)&&L.depts.length?'<div class="q"><p>إدارتك (اختياري)</p><select id="dp" class="sel"><option value="">أفضّل عدم الذكر</option>'+L.depts.map(x=>'<option>'+esc(x)+'</option>').join("")+'</select><div class="lg"><span>تظهر نتيجة أي إدارة فقط إذا أجاب منها 5 موظفين أو أكثر.</span></div></div>':"")
 +'<div class="q"><p>'+(kind==="q"?"ملاحظة أو اقتراح (اختياري)":"شيء تود أن تعرفه الإدارة؟ (اختياري)")+'</p><textarea id="cm" maxlength="400"></textarea></div>'
 +'<button class="go" type="submit">إرسال</button><div class="msg" id="msg" role="status"></div></form>';
const js='var A={},f=document.getElementById("f"),K='+JSON.stringify(Q.map(x=>x[0]))+',OK='+JSON.stringify(okHtml)+';'
 +'f.addEventListener("click",function(e){var b=e.target.closest("button[data-v]");if(!b)return;var g=b.parentNode;A[g.dataset.k]=+b.dataset.v;[].forEach.call(g.children,function(x){x.setAttribute("aria-pressed",x===b?"true":"false")});});'
 +'f.addEventListener("submit",function(e){e.preventDefault();var m=document.getElementById("msg");for(var j=0;j<K.length;j++)if(!A[K[j]]){m.textContent="أجب عن كل الأسئلة من فضلك";return;}'
 +'var s=f.querySelector(".go");s.disabled=true;m.textContent="";var dpe=document.getElementById("dp"),d=Object.assign({comment:document.getElementById("cm").value,dept:dpe?dpe.value:""},A);'
 +'fetch(location.pathname,{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify(d)}).then(function(r){if(r.ok||r.status===409){f.outerHTML=OK;}else{s.disabled=false;m.textContent="تعذّر الإرسال، حاول مرة أخرى";}}).catch(function(){s.disabled=false;m.textContent="تعذّر الإرسال، تحقق من الاتصال";});});';
return page(title,body,js);
}
async function __cbCoord(t,i,L,tok,pre,page,esc,J,ck,sunday){
/* /m/<tok>: a department coordinator sees the events to pass on, records the department's attendance, and sees a friendly ranking of departments. */
const DAY=864e5, now=Date.now(), pd=s=>{const m=String(s||"").match(/^(\d{4})-(\d{2})-(\d{2})/);return m?Date.UTC(+m[1],+m[2]-1,+m[3]):NaN;};
const today=(()=>{const d=new Date(now+3*36e5);return Date.UTC(d.getUTCFullYear(),d.getUTCMonth(),d.getUTCDate());})();
const rows=async parent=>{const {results}=await i.DB.prepare("SELECT path,data FROM docs WHERE parent=?1 AND deleted=0").bind(parent).all();return results.map(r=>({id:r.path.split("/").pop(),...JSON.parse(r.data||"{}")}));};
const dept=String(L.dept||"").slice(0,120);
if(t.method==="POST"){
  const b=await t.json().catch(()=>({}));
  if(b.op==="photo"){
    const pe=String(b.eid||"").replace(/[^A-Za-z0-9_-]/g,"").slice(0,80), mm=String(b.data||"").match(/^data:image\/jpeg;base64,([A-Za-z0-9+/=]+)$/);
    if(!pe||!mm||mm[1].length>760000) return J({ok:false,msg:"الصورة كبيرة أو غير صالحة"},400);
    const pev=await i.DB.prepare("SELECT data FROM docs WHERE path=?1 AND deleted=0").bind(pre+"events/"+pe).first(); if(!pev) return J({ok:false,msg:"الفعالية غير موجودة"},404);
    const pday=new Date(Date.now()+3*36e5).toISOString().slice(0,10), pc=(ck("ph_"+tok)||"").split(":"), pn=pc[0]===pday?+pc[1]||0:0;
    if(pn>=30) return J({ok:false,msg:"وصلت إلى 30 صورة اليوم. شكراً لك"},429);
    await __cbPhotoTable(i); const pid=[...crypto.getRandomValues(new Uint8Array(20))].map(x=>"abcdefghijklmnopqrstuvwxyz0123456789"[x%36]).join("");
    await i.DB.prepare("INSERT INTO photos(id,cid,ct,data,at) VALUES(?1,?2,?3,?4,?5)").bind(pid,String(L.cid||"demo"),"image/jpeg",mm[1],Date.now()).run();
    await i.DB.prepare("INSERT INTO docs(path,parent,data,updated,deleted) VALUES(?1,?2,?3,?4,0)").bind(pre+"photos/"+pid,pre+"photos",JSON.stringify({eid:pe,perm:"pending",by:"coord",dept,at:new Date().toISOString()}),Date.now()).run();
    return J({ok:true},200,{"set-cookie":"ph_"+tok+"="+pday+":"+(pn+1)+"; Path=/m/"+tok+"; Max-Age=172800; Secure; SameSite=Lax"});
  }
  if(b.op==="guide"){
    const GA=[1,0], ans=Array.isArray(b.a)?b.a.map(x=>Math.round(+x)):[], score=GA.filter((x,n)=>ans[n]===x).length;
    if(ans.length!==GA.length) return J({ok:false,msg:"أجب عن السؤالين"},400);
    if(score<GA.length) return J({ok:false,score,msg:"راجع البطاقات وحاول مرة أخرى"},200);
    const gp=pre+"coordguide/"+tok, gd=JSON.stringify({dept,done:true,score,at:new Date().toISOString()});
    await i.DB.prepare("INSERT INTO docs(path,parent,data,updated,deleted) VALUES(?1,?2,?3,?4,0) ON CONFLICT(path) DO UPDATE SET data=?3, updated=?4, deleted=0").bind(gp,pre+"coordguide",gd,Date.now()).run();
    return J({ok:true,score});
  }
  const eid=String(b.eid||"").replace(/[^A-Za-z0-9_-]/g,"").slice(0,80);
  const inv=Math.round(+b.invited), att=Math.round(+b.attended);
  if(!eid||!(inv>=1&&inv<=100000)||!(att>=0&&att<=inv)) return J({ok:false,msg:"تحقق من الأرقام: الحضور لا يزيد عن المدعوين"},400);
  const ev=await i.DB.prepare("SELECT data FROM docs WHERE path=?1 AND deleted=0").bind(pre+"events/"+eid).first();
  if(!ev) return J({ok:false,msg:"الفعالية غير موجودة"},404);
  const path=pre+"deptatt/"+eid+"_"+tok, data=JSON.stringify({eid,dept,invited:inv,attended:att,at:new Date().toISOString(),src:"coord"});
  await i.DB.prepare("INSERT INTO docs(path,parent,data,updated,deleted) VALUES(?1,?2,?3,?4,0) ON CONFLICT(path) DO UPDATE SET data=?3, updated=?4, deleted=0").bind(path,pre+"deptatt",data,Date.now()).run();
  return J({ok:true});
}
const E=(await rows(pre+"events")).filter(e=>!e.example&&!isNaN(pd(e.date)));
const A=await rows(pre+"deptatt"), WP=await rows(pre+"wpulse");
const fd=s=>{try{return new Date(pd(s)).toLocaleDateString("ar-SA-u-nu-latn-ca-gregory",{weekday:"long",day:"numeric",month:"long",timeZone:"UTC"});}catch(e){return s;}};
const up=E.filter(e=>pd(e.date)>=today&&pd(e.date)-today<=60*DAY).sort((a,b)=>pd(a.date)-pd(b.date));
const past=E.filter(e=>pd(e.date)<today&&today-pd(e.date)<=45*DAY).sort((a,b)=>pd(b.date)-pd(a.date));
const mine=Object.fromEntries(A.filter(a=>a.id.endsWith("_"+tok)).map(a=>[a.eid,a]));
/* ranking: attendance over the last 120 days + pulse answers over the last 4 weeks */
const evDate=Object.fromEntries(E.map(e=>[e.id,pd(e.date)])), R={};
A.forEach(a=>{const d=evDate[a.eid]; if(!(d>=today-120*DAY)) return; const r=R[a.dept]=R[a.dept]||{inv:0,att:0,n:0,pw:0}; r.inv+=+a.invited||0; r.att+=+a.attended||0; r.n++;});
const from=sunday(now-21*DAY); const myP=[];
WP.forEach(w=>{ if(!w.dept||!(w.wk>=from)) return; const r=R[w.dept]=R[w.dept]||{inv:0,att:0,n:0,pw:0}; r.pw++; if(w.dept===dept) myP.push(w); });
const rank=Object.entries(R).map(([d,r])=>({d,rate:r.inv?r.att/r.inv*100:null,pw:r.pw})).sort((a,b)=>((b.rate??-1)-(a.rate??-1))||(b.pw-a.pw));
const sc=v=>(v-1)/4*100, mean=a=>a.reduce((x,y)=>x+y,0)/a.length;
const myIdx=myP.length>=5?Math.round(mean(myP.map(w=>mean([+w.a1,+w.a2,+w.a3].filter(x=>x>=1).map(sc))))):null;
const wa=e=>"https://wa.me/?text="+encodeURIComponent("فريقنا العزيز 👋\n«"+(e.name||"فعالية")+"» يوم "+fd(e.date)+"."+(e.message?"\n"+e.message:"")+"\nننتظر مشاركتكم!");
const css='<style>.sec{margin-top:16px}.sec h2{font-size:17px;margin:0 0 10px}.ev{border:1px solid var(--line);border-radius:14px;padding:12px 14px;margin-bottom:10px;background:#fff}.ev b{display:block;font-size:15.5px}.ev small{color:var(--mut);display:block}.ev p{margin:6px 0 0;font-size:14px}.wa{display:inline-flex;align-items:center;justify-content:center;margin-top:10px;height:42px;padding:0 16px;border-radius:12px;background:#1FAF6B;color:#fff;text-decoration:none;font-weight:700;font-size:14.5px}'
 +'.att{display:grid;grid-template-columns:1fr 1fr auto;gap:8px;align-items:end;margin-top:10px}.att label{font-size:12.5px;color:var(--mut);display:flex;flex-direction:column;gap:4px}.att input{height:44px;border:1px solid var(--line);border-radius:10px;padding:0 10px;font:inherit;font-size:16px;width:100%}.att button{height:44px;border:0;border-radius:10px;background:var(--acc);color:#fff;font:inherit;font-weight:700;padding:0 14px}.sv{font-size:12.5px;color:var(--acc);min-height:18px;margin-top:4px}'
 +'.rk{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:6px}.rk li{display:grid;grid-template-columns:28px 1fr auto;gap:10px;align-items:center;padding:10px 12px;border:1px solid var(--line);border-radius:12px;background:#fff;font-size:14.5px}.rk li.me{border-color:var(--acc);background:#E9F5F2}.rk i{font-style:normal;font-weight:700;text-align:center}.rk small{color:var(--mut);display:block;font-size:12px}.rk em{font-style:normal;font-weight:700;color:var(--acc)}.empty{color:var(--mut);font-size:14px}.kpi{display:flex;align-items:baseline;gap:8px}.kpi b{font-size:30px;color:var(--acc)}.gd{border:1px solid var(--line);border-radius:14px;margin:4px 0 12px;background:#FAFBFC}.gd summary{cursor:pointer;padding:12px 14px;display:flex;flex-direction:column;gap:2px;list-style:none}.gd summary::-webkit-details-marker{display:none}.gd summary b{color:var(--acc)}.gd summary span{font-size:13px;color:var(--mut)}.gdc{list-style:none;margin:0;padding:0 14px 6px;display:flex;flex-direction:column;gap:8px}.gdc li{display:grid;grid-template-columns:30px 1fr;gap:10px;align-items:start;background:#fff;border:1px solid var(--line);border-radius:12px;padding:10px}.gdc i{font-style:normal;font-weight:700;width:28px;height:28px;border-radius:50%;background:#E9F5F2;color:var(--acc);display:flex;align-items:center;justify-content:center}.gdc p{margin:2px 0 0;font-size:14px}#gdf{padding:4px 14px 14px}.gdq{border:0;margin:10px 0 0;padding:0}.gdq legend{font-weight:600;font-size:14.5px;margin-bottom:6px}.phup{display:inline-flex;align-items:center;gap:6px;margin-top:8px;font-size:13.5px;color:var(--acc);font-weight:600;cursor:pointer}.phup input{position:absolute;width:1px;height:1px;opacity:0}.phs{font-size:12.5px;color:var(--mut);min-height:16px}.gdq label{display:flex;align-items:center;gap:8px;min-height:40px;font-size:14.5px;border:1px solid var(--line);border-radius:10px;padding:0 10px;margin-top:6px;background:#fff}</style>';
const evCard=e=>'<div class="ev"><b>'+esc(e.name||"فعالية")+'</b><small>'+esc(fd(e.date))+(e.type?' · '+esc(e.type):'')+'</small>'+(e.message?'<p>'+esc(e.message)+'</p>':'')+'<a class="wa" target="_blank" rel="noopener" href="'+esc(wa(e))+'">أرسل لفريقك في واتساب</a></div>';
const attCard=e=>{const m=mine[e.id]||{};return '<form class="ev attf" data-e="'+esc(e.id)+'"><b>'+esc(e.name||"فعالية")+'</b><small>'+esc(fd(e.date))+'</small><label class="phup">📷 أضف صوراً من الفعالية<input type="file" accept="image/*" multiple data-ph="'+esc(e.id)+'"></label><div class="phs" role="status"></div><div class="att"><label>المدعوون من إدارتك<input type="number" inputmode="numeric" min="1" name="i" value="'+(m.invited??"")+'"></label><label>الحاضرون<input type="number" inputmode="numeric" min="0" name="a" value="'+(m.attended??"")+'"></label><button type="submit">حفظ</button></div><div class="sv" role="status">'+(m.at?"محفوظ ✓":"")+'</div></form>';};
const G=await i.DB.prepare("SELECT data FROM docs WHERE path=?1 AND deleted=0").bind(pre+"coordguide/"+tok).first(), gDone=!!(G&&JSON.parse(G.data||"{}").done);
const GC=[["دورك","أنت حلقة الوصل بين فريق التواصل وزملائك في "+(dept||"إدارتك")+". تنقل لهم الفعاليات والرسائل بلغتهم، وتنقل لنا رأيهم."],["قبل الفعالية","أرسل الفعالية لفريقك من زر الواتساب أدناه قبلها بأسبوع، وذكّرهم قبلها بيوم. اعرف عدد المدعوين من إدارتك."],["يوم الفعالية","احضر مبكراً إن استطعت، وشجّع زملاءك على مسح رمز التقييم في آخرها. ملاحظة صغيرة منك تصنع فرقاً."],["بعد الفعالية","سجّل في هذه الصفحة عدد المدعوين والحاضرين من إدارتك خلال يومين. بهذا يظهر حضور إدارتك في ترتيب الإدارات."],["النبض الأسبوعي","ذكّر فريقك بنبض الأسبوع، فهو ثلاثة أسئلة في 20 ثانية ودون أسماء. لا تظهر نتيجة الإدارة قبل 5 إجابات."]];
const GQ=[["متى تسجّل حضور إدارتك؟",["قبل الفعالية","خلال يومين بعد الفعالية","آخر الشهر"]],["هل يرى أحد إجابة موظف بعينه في النبض؟",["لا، الإجابات دون أسماء","نعم، يراها المنسق","نعم، يراها المدير"]]];
const guide='<details class="gd"'+(gDone?'':' open')+'><summary><b>دليل المنسق المصغّر</b><span>'+(gDone?'أنهيته ✓ اضغط لمراجعته':'5 بطاقات قصيرة وسؤالان، دقيقتان')+'</span></summary><ol class="gdc">'+GC.map((c,n)=>'<li><i>'+(n+1)+'</i><div><b>'+esc(c[0])+'</b><p>'+esc(c[1])+'</p></div></li>').join("")+'</ol>'
 +(gDone?'':'<form id="gdf">'+GQ.map((q,n)=>'<fieldset class="gdq"><legend>'+esc(q[0])+'</legend>'+q[1].map((o,j)=>'<label><input type="radio" name="g'+n+'" value="'+j+'"> '+esc(o)+'</label>').join("")+'</fieldset>').join("")+'<button class="go" type="submit">أنهيت الدليل</button><div class="msg" id="gdm" role="status"></div></form>')+'</details>';
const medal=n=>n===0?"🥇":n===1?"🥈":n===2?"🥉":String(n+1);
const body=css+'<div class="card"><h1>مرحباً'+(L.name?" "+esc(String(L.name).split(/[،,(]/)[0]):"")+'</h1><p class="sub">منسق التواصل في <b>'+esc(dept||"إدارتك")+'</b>. هنا ما تحتاجه لتنقل فعاليات الجهة إلى فريقك وتتابع أثرها.</p>'
 +guide+(myIdx!=null?'<div class="kpi"><b>'+myIdx+'</b><span>نبض إدارتك من 100 (آخر 4 أسابيع، '+myP.length+' إجابة)</span></div>':'')+'</div>'
 +'<div class="sec"><h2>فعاليات قادمة لتنقلها لفريقك</h2>'+(up.length?up.map(evCard).join(""):'<p class="empty">لا فعاليات مجدولة في الشهرين القادمين.</p>')+'</div>'
 +'<div class="sec"><h2>سجّل حضور إدارتك</h2>'+(past.length?past.map(attCard).join(""):'<p class="empty">ستظهر هنا الفعاليات بعد تنفيذها لتسجّل حضور إدارتك.</p>')+'</div>'
 +'<div class="sec"><h2>ترتيب الإدارات</h2>'+(rank.length?'<ol class="rk">'+rank.map((r,n)=>'<li class="'+(r.d===dept?'me':'')+'"><i>'+medal(n)+'</i><span>'+esc(r.d)+(r.d===dept?' <small>إدارتك</small>':'')+'<small>'+r.pw+' إجابة في نبض الأسبوع</small></span><em>'+(r.rate==null?'—':Math.round(r.rate)+'%')+'</em></li>').join("")+'</ol><p class="empty" style="margin-top:8px">الترتيب حسب نسبة حضور الفعاليات في آخر 4 أشهر، ثم المشاركة في نبض الأسبوع.</p>':'<p class="empty">يظهر الترتيب بعد أن تسجّل الإدارات حضورها.</p>')+'</div>';
const js='document.addEventListener("change",function(e){var x=e.target.closest("input[data-ph]");if(!x)return;var st=x.closest("form").querySelector(".phs"),fs=[].slice.call(x.files||[]).slice(0,10),ok=0,dn=0;if(!fs.length)return;st.textContent="جارٍ رفع "+fs.length+"…";'
 +'fs.forEach(function(f){var u=URL.createObjectURL(f),im=new Image();im.onload=function(){var s=Math.min(1,1600/Math.max(im.naturalWidth,im.naturalHeight)),c=document.createElement("canvas");c.width=Math.round(im.naturalWidth*s);c.height=Math.round(im.naturalHeight*s);var cx=c.getContext("2d");cx.fillStyle="#fff";cx.fillRect(0,0,c.width,c.height);cx.drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(u);var q=0.82,d=c.toDataURL("image/jpeg",q);while(d.length>540000&&q>0.4){q-=0.12;d=c.toDataURL("image/jpeg",q);}'
 +'fetch(location.pathname,{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({op:"photo",eid:x.dataset.ph,data:d})}).then(function(r){if(r.ok)ok++;}).catch(function(){}).then(function(){dn++;if(dn===fs.length){st.textContent=ok===fs.length?"وصلت الصور ✓ شكراً لك":"وصلت "+ok+" من "+fs.length;x.value="";}});};im.onerror=function(){dn++;};im.src=u;});});'
 +'document.addEventListener("submit",function(e){var g=e.target.closest("#gdf");if(!g)return;e.preventDefault();var m=document.getElementById("gdm"),a=[];for(var n=0;n<2;n++){var c=g.querySelector("input[name=g"+n+"]:checked");if(!c){m.textContent="أجب عن السؤالين";return;}a.push(+c.value);}var b=g.querySelector("button");b.disabled=true;m.textContent="";'
 +'fetch(location.pathname,{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({op:"guide",a:a})}).then(function(r){return r.json().then(function(j){b.disabled=false;if(j.ok){g.outerHTML="<p class=\\"sv\\" style=\\"padding:0 14px 14px;font-size:15px\\">أحسنت! أنهيت دليل المنسق ✓</p>";}else{m.textContent=j.msg||"تعذّر الحفظ";}});}).catch(function(){b.disabled=false;m.textContent="تعذّر الحفظ، تحقق من الاتصال";});});'
 +'document.addEventListener("submit",function(e){var f=e.target.closest(".attf");if(!f)return;e.preventDefault();var s=f.querySelector(".sv"),b=f.querySelector("button");b.disabled=true;s.textContent="";'
 +'fetch(location.pathname,{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({eid:f.dataset.e,invited:f.i.value,attended:f.a.value})}).then(function(r){return r.json().then(function(j){b.disabled=false;s.textContent=r.ok?"محفوظ ✓":(j.msg||"تعذّر الحفظ");});}).catch(function(){b.disabled=false;s.textContent="تعذّر الحفظ، تحقق من الاتصال";});});';
return page("منسق "+(dept||"الإدارة"),body,js,"هذا الرابط خاص بك، فلا تشاركه. نتائج النبض تظهر للإدارة فقط إذا أجاب منها 5 موظفين أو أكثر.");
}
async function __cbPub3(kind,t,i,L,tok,pre,page,esc,J,ck){
/* /y/<tok> «قلتم وفعلنا»: what the organisation did with employees' suggestions (read only).
   /n/<tok> new-hire check-in at day 30 and day 90 (one per stage, shown to the team only as an average of 5+ answers). */
const rows=async parent=>{const {results}=await i.DB.prepare("SELECT path,data FROM docs WHERE parent=?1 AND deleted=0").bind(parent).all();return results.map(r=>({id:r.path.split("/").pop(),...JSON.parse(r.data||"{}")}));};
const one=async path=>{const r=await i.DB.prepare("SELECT data FROM docs WHERE path=?1 AND deleted=0").bind(path).first();return r?JSON.parse(r.data||"{}"):null;};
const fd=s=>{try{return new Date(s).toLocaleDateString("ar-SA-u-nu-latn-ca-gregory",{day:"numeric",month:"long",year:"numeric",timeZone:"Asia/Riyadh"});}catch(e){return "";}};
if(kind==="y"){
  if(t.method!=="GET") return J({ok:false},405);
  const L2=(await rows(pre+"ywd")).filter(x=>x.pub!==false&&(x.status==="done"||x.status==="doing")&&x.reply).sort((a,b)=>(a.status===b.status?0:a.status==="done"?-1:1)||String(b.at||"").localeCompare(String(a.at||"")));
  const nd=L2.filter(x=>x.status==="done").length;
  const css='<style>.yi{background:#fff;border:1px solid var(--line);border-radius:16px;padding:14px 16px;margin-top:10px}.yi .st{display:inline-block;font-size:12px;font-weight:700;border-radius:999px;padding:2px 10px;background:#FFF4D6;color:#8A5B00}.yi.done .st{background:#E3F4EE;color:var(--acc)}.yi h3{font-size:12.5px;color:var(--mut);margin:10px 0 2px;font-weight:600}.yi p{margin:0;font-size:15px}.yi small{display:block;color:var(--mut);font-size:12px;margin-top:8px}.cnt{display:flex;gap:10px;margin-top:4px}.cnt div{flex:1;background:#F3F5F7;border-radius:12px;padding:8px 10px;text-align:center}.cnt b{display:block;font-size:22px;color:var(--acc)}.cnt span{font-size:12.5px;color:var(--mut)}</style>';
  const body=css+'<div class="card"><h1>قلتم وفعلنا</h1><p class="sub">ما وصلنا من اقتراحاتكم في نبض الأسبوع وتقييم الفعاليات، وما فعلناه به'+(L.name?" في "+esc(L.name):"")+'.</p><div class="cnt"><div><b>'+nd+'</b><span>نُفّذ</span></div><div><b>'+(L2.length-nd)+'</b><span>نعمل عليه</span></div></div></div>'
   +(L2.length?L2.map(x=>'<div class="yi '+(x.status==="done"?"done":"")+'"><span class="st">'+(x.status==="done"?"تم ✓":"نعمل عليه")+'</span><h3>قلتم</h3><p>'+esc(x.text)+'</p><h3>'+(x.status==="done"?"فعلنا":"ما نفعله")+'</h3><p>'+esc(x.reply)+'</p>'+(x.at?'<small>'+esc(fd(x.at))+'</small>':'')+'</div>').join(""):'<div class="yi"><p>نراجع اقتراحاتكم الآن، وستظهر هنا قريباً.</p></div>');
  return page("قلتم وفعلنا",body,"","شاركنا اقتراحك في نبض الأسبوع. لا تُنشر أسماء أصحاب الاقتراحات.");
}
/* n: new hire */
const hid=String(L.hid||"").replace(/[^A-Za-z0-9_-]/g,"").slice(0,80), hire=hid?await one(pre+"hires/"+hid):null;
if(!hire) return page("الرابط غير متاح",'<div class="card ok"><b>!</b><h1>هذا الرابط غير متاح</h1></div>');
const st=Date.parse(String(hire.start||"")+"T00:00:00+03:00"), days=isNaN(st)?0:Math.floor((Date.now()-st)/864e5), stage=days<60?30:90;
const Q=[["n1","أعرف بوضوح ما هو مطلوب مني في دوري."],["n2","شعرت بالترحيب وأني جزء من الفريق."],["n3","أعرف لمن أتوجه عندما أحتاج معلومة أو مساعدة."]];
const cname="n_"+tok+"_"+stage;
if(t.method==="POST"){
  if(ck(cname)==="1") return J({ok:false,dup:true},409);
  const b=await t.json().catch(()=>({})), d={hid,stage,at:new Date().toISOString(),dept:String(hire.dept||"").slice(0,120)};
  for(const [k] of Q){const v=Math.round(+b[k]); if(!(v>=1&&v<=5)) return J({ok:false,msg:"أجب عن كل الأسئلة"},400); d[k]=v;}
  d.comment=String(b.comment||"").replace(/[\u0000-\u001f]/g," ").trim().slice(0,400);
  const path=pre+"nhpulse/"+hid+"_"+stage;
  await i.DB.prepare("INSERT INTO docs(path,parent,data,updated,deleted) VALUES(?1,?2,?3,?4,0) ON CONFLICT(path) DO UPDATE SET data=?3, updated=?4, deleted=0").bind(path,pre+"nhpulse",JSON.stringify(d),Date.now()).run();
  return J({ok:true},200,{"set-cookie":cname+"=1; Path=/n/"+tok+"; Max-Age="+(60*86400)+"; Secure; SameSite=Lax"});
}
const first=esc(String(hire.name||"").trim().split(/\s+/)[0]||"");
const okHtml='<div class="card ok"><b>✓</b><h1>شكراً لك'+(first?" يا "+first:"")+'</h1><p class="sub">وصلت إجابتك، وتساعدنا على تحسين استقبال الزملاء الجدد.</p></div>';
const prev=await one(pre+"nhpulse/"+hid+"_"+stage);
if(ck(cname)==="1"||prev) return page("أهلاً بك",okHtml);
const body='<form class="card" id="f"><h1>'+(stage===30?"شهرك الأول معنا":"أول 90 يوماً معنا")+(first?"، "+first:"")+'</h1><p class="sub">ثلاثة أسئلة عن تجربتك كموظف جديد'+(L.name?" في "+esc(L.name):"")+'، أقل من دقيقة.</p>'
 +Q.map(([k,q])=>'<div class="q"><p>'+esc(q)+'</p><div class="sc" role="group" aria-label="'+esc(q)+'" data-k="'+k+'">'+[1,2,3,4,5].map(n=>'<button type="button" data-v="'+n+'" aria-pressed="false" aria-label="'+n+' من 5">'+n+'</button>').join("")+'</div><div class="lg"><span>لا أوافق</span><span>أوافق تماماً</span></div></div>').join("")
 +'<div class="q"><p>ما الذي كان سيجعل بدايتك أسهل؟ (اختياري)</p><textarea id="cm" maxlength="400"></textarea></div><button class="go" type="submit">إرسال</button><div class="msg" id="msg" role="status"></div></form>';
const js='var A={},f=document.getElementById("f"),K='+JSON.stringify(Q.map(x=>x[0]))+',OK='+JSON.stringify(okHtml)+';'
 +'f.addEventListener("click",function(e){var b=e.target.closest("button[data-v]");if(!b)return;var g=b.parentNode;A[g.dataset.k]=+b.dataset.v;[].forEach.call(g.children,function(x){x.setAttribute("aria-pressed",x===b?"true":"false")});});'
 +'f.addEventListener("submit",function(e){e.preventDefault();var m=document.getElementById("msg");for(var j=0;j<K.length;j++)if(!A[K[j]]){m.textContent="أجب عن كل الأسئلة من فضلك";return;}var s=f.querySelector(".go");s.disabled=true;m.textContent="";'
 +'fetch(location.pathname,{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify(Object.assign({comment:document.getElementById("cm").value},A))}).then(function(r){if(r.ok||r.status===409){f.outerHTML=OK;}else{s.disabled=false;m.textContent="تعذّر الإرسال، حاول مرة أخرى";}}).catch(function(){s.disabled=false;m.textContent="تعذّر الإرسال، تحقق من الاتصال";});});';
return page("أهلاً بك",body,js,"تصل إجابتك لفريق التواصل الداخلي فقط، وتظهر في التقارير ضمن متوسط 5 موظفين جدد أو أكثر.");
}
async function __cbPub4(kind,t,i,L,tok,pre,page,esc,J,ck,H){
/* /a/<tok> questions to leadership with votes · /s/<tok> screen mode · /x/<tok> exit survey · /l/<code> counted link per channel */
const rows=async parent=>{const {results}=await i.DB.prepare("SELECT path,data FROM docs WHERE parent=?1 AND deleted=0").bind(parent).all();return results.map(r=>({id:r.path.split("/").pop(),...JSON.parse(r.data||"{}")}));};
const one=async path=>{const r=await i.DB.prepare("SELECT data FROM docs WHERE path=?1 AND deleted=0").bind(path).first();return r?JSON.parse(r.data||"{}"):null;};
const rnd=n=>[...crypto.getRandomValues(new Uint8Array(n))].map(x=>"abcdefghijklmnopqrstuvwxyz0123456789"[x%36]).join("");
const pd=s=>{const m=String(s||"").match(/^(\d{4})-(\d{2})-(\d{2})/);return m?Date.UTC(+m[1],+m[2]-1,+m[3]):NaN;};
const today=(()=>{const d=new Date(Date.now()+3*36e5);return Date.UTC(d.getUTCFullYear(),d.getUTCMonth(),d.getUTCDate());})();
const fd=s=>{try{return new Date(pd(s)).toLocaleDateString("ar-SA-u-nu-latn-ca-gregory",{weekday:"long",day:"numeric",month:"long",timeZone:"UTC"});}catch(e){return s;}};
const clean=(v,n)=>String(v||"").replace(/[\u0000-\u001f]/g," ").replace(/\s+/g," ").trim().slice(0,n);
const ins=(path,d)=>i.DB.prepare("INSERT INTO docs(path,parent,data,updated,deleted) VALUES(?1,?2,?3,?4,0)").bind(path,path.split("/").slice(0,-1).join("/"),JSON.stringify(d),Date.now()).run();
if(kind==="l"){
  const code=tok, u=ck("lc_"+code)?0:1, now=new Date().toISOString(), path=pre+"clicks/"+code;
  await i.DB.prepare("INSERT INTO docs(path,parent,data,updated,deleted) VALUES(?1,?2,?3,?4,0) ON CONFLICT(path) DO UPDATE SET data=json_set(docs.data,'$.n',coalesce(json_extract(docs.data,'$.n'),0)+1,'$.u',coalesce(json_extract(docs.data,'$.u'),0)+?5,'$.last',?6), updated=?4, deleted=0")
    .bind(path,pre+"clicks",JSON.stringify({eid:String(L.eid||""),ch:String(L.ch||""),n:1,u:1,first:now,last:now}),Date.now(),u,now).run();
  const sc="lc_"+code+"=1; Path=/l/"+code+"; Max-Age="+(365*86400)+"; Secure; SameSite=Lax";
  const dest=String(L.url||"");
  if(/^https:\/\/[^\s"<>]+$/i.test(dest)) return new Response(null,{status:302,headers:{location:dest,"set-cookie":sc,"cache-control":"no-store","x-robots-tag":"noindex"}});
  const ev=L.eid?await one(pre+"events/"+String(L.eid).replace(/[^A-Za-z0-9_-]/g,"")):null;
  const r=page(ev?ev.name||"فعالية":"رسالة",'<div class="card"><h1>'+esc(ev?ev.name||"فعالية":"رسالة من فريق التواصل")+'</h1>'+(ev&&ev.date?'<p class="sub">'+esc(fd(ev.date))+(ev.type?" · "+esc(ev.type):"")+'</p>':"")+(ev&&ev.message?'<p style="white-space:pre-line;margin:0">'+esc(ev.message)+'</p>':"")+'</div>',"","");
  const h=new Headers(r.headers); h.set("set-cookie",sc); return new Response(r.body,{status:200,headers:h});
}
if(kind==="a"){
  const ev=L.eid?await one(pre+"events/"+String(L.eid).replace(/[^A-Za-z0-9_-]/g,"")):null;
  if(t.method==="POST"){
    const b=await t.json().catch(()=>({}));
    if(b.op==="vote"){
      const id=String(b.id||"").replace(/[^a-z0-9]/g,"").slice(0,40), voted=(ck("av_"+tok)||"").split(".").filter(Boolean);
      if(!id) return J({ok:false},400); if(voted.includes(id)) return J({ok:false,dup:true},409);
      const q=await one(pre+"askq/"+id); if(!q||q.tok!==tok||q.hidden) return J({ok:false},404);
      await i.DB.prepare("UPDATE docs SET data=json_set(data,'$.votes',coalesce(json_extract(data,'$.votes'),0)+1), updated=?2 WHERE path=?1 AND deleted=0").bind(pre+"askq/"+id,Date.now()).run();
      return J({ok:true,votes:(+q.votes||0)+1},200,{"set-cookie":"av_"+tok+"="+[...voted,id].slice(-150).join(".")+"; Path=/a/"+tok+"; Max-Age="+(120*86400)+"; Secure; SameSite=Lax"});
    }
    const txt=clean(b.text,300); if(txt.length<5) return J({ok:false,msg:"اكتب سؤالك (5 أحرف على الأقل)"},400);
    const day=new Date(Date.now()+3*36e5).toISOString().slice(0,10), cnt=(ck("aq_"+tok)||"").split(":"), n=cnt[0]===day?+cnt[1]||0:0;
    if(n>=3) return J({ok:false,msg:"وصلت إلى 3 أسئلة اليوم. شكراً لمشاركتك"},429);
    const id=rnd(20); await ins(pre+"askq/"+id,{tok,text:txt,votes:1,at:new Date().toISOString()});
    const hh=new Headers({"content-type":"application/json; charset=utf-8","cache-control":"no-store"}), mine=(ck("av_"+tok)||"").split(".").filter(Boolean);
    hh.append("set-cookie","aq_"+tok+"="+day+":"+(n+1)+"; Path=/a/"+tok+"; Max-Age=172800; Secure; SameSite=Lax");
    hh.append("set-cookie","av_"+tok+"="+[...mine,id].slice(-150).join(".")+"; Path=/a/"+tok+"; Max-Age="+(120*86400)+"; Secure; SameSite=Lax");
    return new Response(JSON.stringify({ok:true,id}),{status:200,headers:hh});
  }
  const voted=(ck("av_"+tok)||"").split(".");
  const Q=(await rows(pre+"askq")).filter(x=>x.tok===tok&&!x.hidden).sort((a,b)=>(!!b.answer-!!a.answer)||((+b.votes||0)-(+a.votes||0))||String(b.at).localeCompare(String(a.at)));
  const title=L.title||(ev?"أسئلتكم في «"+(ev.name||"اللقاء")+"»":"أسئلتكم للقيادة");
  const css='<style>.aq{background:#fff;border:1px solid var(--line);border-radius:16px;padding:12px 14px;margin-top:10px;display:grid;grid-template-columns:1fr auto;gap:8px 12px;align-items:start}.aq p{margin:0;font-size:15px}.aq .an{grid-column:1/-1;background:#E9F5F2;border-radius:12px;padding:8px 10px;font-size:14.5px}.aq .an b{color:var(--acc);display:block;font-size:12.5px}.vb{min-width:64px;height:44px;border:1px solid var(--line);border-radius:12px;background:#fff;font:inherit;font-size:15px;font-weight:700;color:var(--ink);cursor:pointer}.vb[aria-pressed=true]{background:var(--acc);border-color:var(--acc);color:#fff}.hd{display:flex;justify-content:space-between;align-items:baseline;margin:18px 2px 0}.hd h2{font-size:16px;margin:0}.hd small{color:var(--mut)}</style>';
  const body=css+'<form class="card" id="f"><h1>'+esc(title)+'</h1><p class="sub">'+(ev&&ev.date?esc(fd(ev.date))+". ":"")+'اكتب سؤالك دون اسم، وصوّت على أسئلة زملائك. تجيب القيادة على الأسئلة الأعلى تصويتاً.</p><textarea id="tx" maxlength="300" placeholder="سؤالك للقيادة"></textarea><button class="go" type="submit">أرسل سؤالي</button><div class="msg" id="msg" role="status"></div></form>'
   +'<div class="hd"><h2>الأسئلة</h2><small>'+(Q.length===1?'سؤال واحد':Q.length===2?'سؤالان':Q.length<=10?Q.length+' أسئلة':Q.length+' سؤالاً')+'</small></div><div id="ql">'+(Q.length?Q.map(x=>'<div class="aq"><p>'+esc(x.text)+'</p><button type="button" class="vb" data-id="'+esc(x.id)+'" aria-pressed="'+(voted.includes(x.id)?"true":"false")+'" aria-label="تصويت، '+(+x.votes||0)+' صوت"'+(voted.includes(x.id)?" disabled":"")+'>👍 '+(+x.votes||0)+'</button>'+(x.answer?'<div class="an"><b>إجابة القيادة</b>'+esc(x.answer)+'</div>':"")+'</div>').join(""):'<p class="sub">كن أول من يسأل.</p>')+'</div>';
  const js='var f=document.getElementById("f");f.addEventListener("submit",function(e){e.preventDefault();var m=document.getElementById("msg"),t=document.getElementById("tx").value.trim(),b=f.querySelector(".go");if(t.length<5){m.textContent="اكتب سؤالك أولاً";return;}b.disabled=true;m.textContent="";'
   +'fetch(location.pathname,{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({op:"ask",text:t})}).then(function(r){return r.json().then(function(j){if(r.ok){location.reload();}else{b.disabled=false;m.textContent=j.msg||"تعذّر الإرسال";}});}).catch(function(){b.disabled=false;m.textContent="تعذّر الإرسال، تحقق من الاتصال";});});'
   +'document.addEventListener("click",function(e){var v=e.target.closest(".vb");if(!v||v.disabled)return;v.disabled=true;fetch(location.pathname,{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({op:"vote",id:v.dataset.id})}).then(function(r){return r.json().then(function(j){if(r.ok){v.textContent="👍 "+j.votes;v.setAttribute("aria-pressed","true");}});});});';
  return page(title,body,js,"لا نعرض أي اسم. نحذف الأسئلة المسيئة أو التي تذكر أشخاصاً بأسمائهم.");
}
if(kind==="x"){
  const Q=[["e1","كنت أعرف أولويات عملي وما يحدث في الجهة."],["e2","كنت أشعر أن صوتي مسموع."],["e3","كنت أحصل على التقدير على عملي."]];
  const RS=["الراتب والمزايا","فرصة نمو أفضل","المدير المباشر","ضعف التواصل ووضوح الأولويات","بيئة العمل وضغطه","أسباب شخصية أو عائلية","سبب آخر"];
  if(t.method==="POST"){
    if(ck("x_"+tok)) return J({ok:false,dup:true},409);
    const b=await t.json().catch(()=>({})), d={at:new Date().toISOString()};
    for(const [k] of Q){const v=Math.round(+b[k]); if(!(v>=1&&v<=5)) return J({ok:false,msg:"أجب عن كل الأسئلة"},400); d[k]=v;}
    if(!RS.includes(b.reason)) return J({ok:false,msg:"اختر السبب الرئيسي"},400); d.reason=b.reason; d.comment=clean(b.comment,400);
    await ins(pre+"exits/"+rnd(20),d);
    return J({ok:true},200,{"set-cookie":"x_"+tok+"=1; Path=/x/"+tok+"; Max-Age="+(365*86400)+"; Secure; SameSite=Lax"});
  }
  const okHtml='<div class="card ok"><b>✓</b><h1>شكراً لك</h1><p class="sub">وصلت إجابتك. نتمنى لك التوفيق في خطوتك القادمة.</p></div>';
  if(ck("x_"+tok)) return page("شكراً لك",okHtml,"","");
  const body='<form class="card" id="f"><h1>قبل أن تغادر</h1><p class="sub">أربعة أسئلة عن تجربتك'+(L.name?" في "+esc(L.name):"")+'، أقل من دقيقة. إجاباتك تساعد زملاءك الباقين.</p>'
   +Q.map(([k,q])=>'<div class="q"><p>'+esc(q)+'</p><div class="sc" role="group" aria-label="'+esc(q)+'" data-k="'+k+'">'+[1,2,3,4,5].map(n=>'<button type="button" data-v="'+n+'" aria-pressed="false" aria-label="'+n+' من 5">'+n+'</button>').join("")+'</div><div class="lg"><span>لا أوافق</span><span>أوافق تماماً</span></div></div>').join("")
   +'<div class="q"><p>ما السبب الرئيسي لمغادرتك؟</p><select id="rs" class="sel"><option value="">اختر</option>'+RS.map(x=>'<option>'+esc(x)+'</option>').join("")+'</select></div>'
   +'<div class="q"><p>ما الذي كان سيجعلك تبقى؟ (اختياري)</p><textarea id="cm" maxlength="400"></textarea></div><button class="go" type="submit">إرسال</button><div class="msg" id="msg" role="status"></div></form>';
  const js='var A={},f=document.getElementById("f"),K='+JSON.stringify(Q.map(x=>x[0]))+',OK='+JSON.stringify(okHtml)+';'
   +'f.addEventListener("click",function(e){var b=e.target.closest("button[data-v]");if(!b)return;var g=b.parentNode;A[g.dataset.k]=+b.dataset.v;[].forEach.call(g.children,function(x){x.setAttribute("aria-pressed",x===b?"true":"false")});});'
   +'f.addEventListener("submit",function(e){e.preventDefault();var m=document.getElementById("msg");for(var j=0;j<K.length;j++)if(!A[K[j]]){m.textContent="أجب عن كل الأسئلة من فضلك";return;}var rs=document.getElementById("rs").value;if(!rs){m.textContent="اختر السبب الرئيسي";return;}var s=f.querySelector(".go");s.disabled=true;m.textContent="";'
   +'fetch(location.pathname,{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify(Object.assign({reason:rs,comment:document.getElementById("cm").value},A))}).then(function(r){if(r.ok||r.status===409){f.outerHTML=OK;}else{s.disabled=false;m.textContent="تعذّر الإرسال، حاول مرة أخرى";}}).catch(function(){s.disabled=false;m.textContent="تعذّر الإرسال، تحقق من الاتصال";});});';
  return page("قبل أن تغادر",body,js,"إجاباتك مجهولة الهوية، ولا تُعرض أي نتيجة لأقل من 5 مشاركين.");
}
/* s: screen mode */
const E=(await rows(pre+"events")).filter(e=>!e.example&&pd(e.date)>=today&&pd(e.date)-today<=14*864e5).sort((a,b)=>pd(a.date)-pd(b.date)).slice(0,6);
const YW=(await rows(pre+"ywd")).filter(x=>x.pub!==false&&x.status==="done"&&x.reply).sort((a,b)=>String(b.at||"").localeCompare(String(a.at||""))).slice(0,4);
let ptok=null; try{const c=await one(pre+"config/wpulse"); if(c&&c.tok){const w=await one("wp/"+c.tok); if(w&&w.active!==false) ptok=c.tok;}}catch(e){}
const origin=new URL(t.url).origin, slides=[];
E.forEach(e=>slides.push('<section class="sl"><small>قريباً</small><h1>'+esc(e.name||"فعالية")+'</h1><p class="dt">'+esc(fd(e.date))+'</p>'+(e.message?'<p class="tx">'+esc(String(e.message).slice(0,180))+'</p>':"")+'</section>'));
YW.forEach(x=>slides.push('<section class="sl"><small>قلتم وفعلنا</small><h2>«'+esc(String(x.text).slice(0,120))+'»</h2><p class="tx"><b>فعلنا:</b> '+esc(String(x.reply).slice(0,200))+'</p></section>'));
if(ptok) slides.push('<section class="sl qr"><div><small>نبض الأسبوع</small><h1>رأيك يهمنا</h1><p class="tx">امسح الرمز وأجب عن 3 أسئلة في 20 ثانية. إجابتك مجهولة.</p></div><div class="qb" data-qr="'+esc(origin+"/p/"+ptok)+'"></div></section>');
if(!slides.length) slides.push('<section class="sl"><small>'+esc(L.name||"")+'</small><h1>أهلاً بكم</h1><p class="tx">تظهر هنا فعاليات الأسبوعين القادمين وأخبار «قلتم وفعلنا».</p></section>');
const html='<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>'+esc(L.name||"شاشة التواصل")+'</title><style>'
 +'*{box-sizing:border-box}html,body{margin:0;height:100%;background:#0B1118;color:#fff;font-family:"IBM Plex Sans Arabic",Tahoma,system-ui,sans-serif;overflow:hidden}'
 +'.top{position:fixed;top:0;inset-inline:0;display:flex;justify-content:space-between;align-items:center;padding:3vh 5vw}.top img{height:6vh;filter:brightness(0) invert(1)}.top span{font-size:2.2vh;opacity:.7}'
 +'.sl{position:absolute;inset:0;display:flex;flex-direction:column;justify-content:center;padding:14vh 8vw 10vh;opacity:0;transition:opacity .8s}.sl.on{opacity:1}.sl small{color:#3DDBB0;font-size:3vh;font-weight:700}.sl h1{font-size:8vh;line-height:1.25;margin:1vh 0}.sl h2{font-size:6vh;line-height:1.35;margin:1vh 0}.sl .dt{font-size:4vh;color:#F2B84B;margin:0 0 2vh}.sl .tx{font-size:3.4vh;line-height:1.6;max-width:70vw;opacity:.9;margin:0}.sl .tx b{color:#3DDBB0}'
 +'.sl.qr{flex-direction:row;align-items:center;gap:6vw}.sl.qr>div:first-child{flex:1}.qb{background:#fff;border-radius:3vh;padding:2.5vh;width:42vh;height:42vh}.qb svg{width:100%;height:100%;display:block}'
 +'.bar{position:fixed;bottom:0;inset-inline:0;height:.8vh;background:#E31B23;transform-origin:right;animation:p 12s linear infinite}@keyframes p{from{transform:scaleX(0)}to{transform:scaleX(1)}}'
 +'</style></head><body><div class="top"><img src="/logo-wide.png" alt="كلتشر بلد"><span>'+esc(L.name||"")+'</span></div>'+slides.join("")+'<div class="bar"></div>'
 +'<script>'+__QRLIB+'</script><script>(function(){var q=document.querySelectorAll(".qb");for(var k=0;k<q.length;k++){var g=qrcode(0,"M");g.addData(q[k].dataset.qr);g.make();q[k].innerHTML=g.createSvgTag({cellSize:4,margin:0,scalable:true});}'
 +'var s=document.querySelectorAll(".sl"),n=0;s[0].classList.add("on");if(s.length>1)setInterval(function(){s[n].classList.remove("on");n=(n+1)%s.length;s[n].classList.add("on");},12000);setTimeout(function(){location.reload();},600000);})();</script></body></html>';
return H(html);
}
async function __cbPub5(t,i,L,tok,pre,page,esc,J,ck){
/* /k/<tok>: three multiple-choice questions after an important announcement. Answers are anonymous; the employee sees the right answers after sending. */
const QS=(Array.isArray(L.qs)?L.qs:[]).filter(q=>q&&q.q&&Array.isArray(q.o)&&q.o.length>=2).slice(0,5);
const title=String(L.title||"اختبار فهم الإعلان").slice(0,90);
const res=a=>'<div class="card"><h1>شكراً لك</h1><p class="sub">'+(a?'أصبت '+a.filter(Boolean).length+' من '+QS.length+'. ':'')+'هذه الإجابات الصحيحة للرجوع إليها:</p>'
 +QS.map((q,n)=>'<div class="q"><p>'+esc(q.q)+'</p><div class="kr'+(a&&!a[n]?' no':'')+'">✓ '+esc(q.o[q.a]||"")+'</div></div>').join("")+'</div>';
const css='<style>.ko{display:flex;flex-direction:column;gap:8px}.ko button{min-height:48px;text-align:start;border:1px solid var(--line);border-radius:12px;background:#fff;font:inherit;font-size:15px;padding:8px 12px;cursor:pointer;color:var(--ink)}.ko button[aria-pressed=true]{background:var(--acc);border-color:var(--acc);color:#fff}.kr{background:#E9F5F2;border-radius:10px;padding:8px 10px;font-size:14.5px;color:var(--acc);font-weight:600}.kr.no{background:#FDECEC;color:#9B1C1C}</style>';
if(t.method==="POST"){
  if(ck("k_"+tok)) return J({ok:false,dup:true},409);
  const b=await t.json().catch(()=>({})), a=Array.isArray(b.a)?b.a.map(x=>Math.round(+x)):[];
  if(a.length!==QS.length||a.some((x,n)=>!(x>=0&&x<QS[n].o.length))) return J({ok:false,msg:"أجب عن كل الأسئلة"},400);
  const ok=a.map((x,n)=>x===+QS[n].a), path=pre+"quiz/"+[...crypto.getRandomValues(new Uint8Array(20))].map(x=>"abcdefghijklmnopqrstuvwxyz0123456789"[x%36]).join("");
  await i.DB.prepare("INSERT INTO docs(path,parent,data,updated,deleted) VALUES(?1,?2,?3,?4,0)").bind(path,pre+"quiz",JSON.stringify({tok,a,ok,at:new Date().toISOString()}),Date.now()).run();
  return J({ok:true,html:css+res(ok)},200,{"set-cookie":"k_"+tok+"=1; Path=/k/"+tok+"; Max-Age="+(180*86400)+"; Secure; SameSite=Lax"});
}
if(ck("k_"+tok)) return page(title,css+res(null));
const body=css+'<form class="card" id="f"><h1>'+esc(title)+'</h1><p class="sub">'+cntQ(QS.length)+' عن الإعلان'+(L.name?' من '+esc(L.name):'')+'، أقل من دقيقة. ليس امتحاناً، بل لنعرف هل كانت رسالتنا واضحة.</p>'
 +QS.map((q,n)=>'<div class="q"><p>'+esc(q.q)+'</p><div class="ko" role="group" aria-label="'+esc(q.q)+'" data-k="'+n+'">'+q.o.map((o,j)=>'<button type="button" data-v="'+j+'" aria-pressed="false">'+esc(o)+'</button>').join("")+'</div></div>').join("")
 +'<button class="go" type="submit">إرسال</button><div class="msg" id="msg" role="status"></div></form>';
function cntQ(n){return n===2?"سؤالان":n===3?"ثلاثة أسئلة":n+" أسئلة";}
const js='var A={},f=document.getElementById("f"),N='+QS.length+';'
 +'f.addEventListener("click",function(e){var b=e.target.closest("button[data-v]");if(!b)return;var g=b.parentNode;A[g.dataset.k]=+b.dataset.v;[].forEach.call(g.children,function(x){x.setAttribute("aria-pressed",x===b?"true":"false")});});'
 +'f.addEventListener("submit",function(e){e.preventDefault();var m=document.getElementById("msg"),a=[];for(var j=0;j<N;j++){if(A[j]==null){m.textContent="أجب عن كل الأسئلة من فضلك";return;}a.push(A[j]);}var s=f.querySelector(".go");s.disabled=true;m.textContent="";'
 +'fetch(location.pathname,{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({a:a})}).then(function(r){return r.json().then(function(j){if(r.ok&&j.html){f.outerHTML=j.html;}else if(r.status===409){location.reload();}else{s.disabled=false;m.textContent=j.msg||"تعذّر الإرسال، حاول مرة أخرى";}});}).catch(function(){s.disabled=false;m.textContent="تعذّر الإرسال، تحقق من الاتصال";});});';
return page(title,body,js,"إجاباتك مجهولة الهوية، ولا تُعرض النتائج قبل 5 مشاركين.");
}
async function __cbPhotoTable(i){ await i.DB.prepare("CREATE TABLE IF NOT EXISTS photos (id TEXT PRIMARY KEY, cid TEXT NOT NULL, ct TEXT NOT NULL, data TEXT NOT NULL, at INTEGER NOT NULL)").run(); }
async function __cbAuthed(t,i,o,a,e,r){
/* signed-in routes added in v71: /api/seen (client portal visit log) · /api/photo (event photos, kept outside the docs table so sync stays light) */
const J=(x,s,h)=>new Response(JSON.stringify(x),{status:s||200,headers:Object.assign({"content-type":"application/json; charset=utf-8","cache-control":"no-store"},h||{})});
const rnd=n=>[...crypto.getRandomValues(new Uint8Array(n))].map(x=>"abcdefghijklmnopqrstuvwxyz0123456789"[x%36]).join("");
if(r==="/api/seen"){
  if(!a) return J({ok:true,skip:true});
  if(t.method!=="POST") return J({code:"method"},405);
  const b=await t.json().catch(()=>({})), k=b.k==="report"?"report":"open", m=String(b.m||"").match(/^\d{4}-\d{2}$/)?String(b.m):"";
  const ck=(t.headers.get("cookie")||"").match(/(?:^|;\s*)cb_v=([a-z0-9]{12,24})/); const vid=ck?ck[1]:rnd(16);
  const day=new Date(Date.now()+3*36e5).toISOString().slice(0,10), pre="clients/"+a.cid+"/", path=pre+"pvisit/"+day+"_"+vid;
  const row=await i.DB.prepare("SELECT data FROM docs WHERE path=?1 AND deleted=0").bind(path).first(), d=row?JSON.parse(row.data||"{}"):{day,vid,n:0,rep:[]};
  d.n=(+d.n||0)+(k==="open"?1:0); d.last=new Date().toISOString(); if(k==="report"&&m&&!(d.rep||[]).includes(m)) d.rep=[...(d.rep||[]),m].slice(-24);
  await i.DB.prepare("INSERT INTO docs(path,parent,data,updated,deleted) VALUES(?1,?2,?3,?4,0) ON CONFLICT(path) DO UPDATE SET data=?3, updated=?4, deleted=0").bind(path,pre+"pvisit",JSON.stringify(d),Date.now()).run();
  return J({ok:true},200,ck?null:{"set-cookie":"cb_v="+vid+"; Path=/api/seen; Max-Age="+(400*86400)+"; HttpOnly; Secure; SameSite=Lax"});
}
if(r==="/api/photo"||r.startsWith("/api/photo/")){
  await __cbPhotoTable(i);
  if(t.method==="GET"){
    const id=decodeURIComponent(r.slice(11)).replace(/[^a-z0-9]/g,""); if(!id) return J({code:"not_found"},404);
    const p=await i.DB.prepare("SELECT cid,ct,data FROM photos WHERE id=?1").bind(id).first(); if(!p) return new Response("",{status:404});
    if(a){ if(a.cid!==p.cid) return new Response("",{status:404}); const pre="clients/"+p.cid+"/", m=await i.DB.prepare("SELECT data FROM docs WHERE path=?1 AND deleted=0").bind(pre+"photos/"+id).first(), perm=m&&JSON.parse(m.data||"{}").perm; if(perm!=="pub"&&perm!=="client") return new Response("",{status:404}); }
    else if(!o) return new Response("",{status:401});
    const bin=Uint8Array.from(atob(p.data),c=>c.charCodeAt(0));
    return new Response(bin,{headers:{"content-type":p.ct,"cache-control":"private, max-age=86400","x-content-type-options":"nosniff"}});
  }
  if(!o) return J({code:"not_granted"},403);
  if(t.method!=="POST") return J({code:"method"},405);
  const b=await t.json().catch(()=>({}));
  if(b.op==="del"){ const id=String(b.id||"").replace(/[^a-z0-9]/g,""); if(id) await i.DB.prepare("DELETE FROM photos WHERE id=?1").bind(id).run(); return J({ok:true}); }
  const cid=String(b.cid||"demo"); if(!/^[A-Za-z0-9_-]{1,80}$/.test(cid)) return J({code:"invalid_argument"},400);
  const mm=String(b.data||"").match(/^data:(image\/jpeg|image\/png|image\/webp);base64,([A-Za-z0-9+/=]+)$/); if(!mm||mm[2].length>760000) return J({code:"invalid_argument",message:"الصورة كبيرة أو غير صالحة"},400);
  const id=rnd(20); await i.DB.prepare("INSERT INTO photos(id,cid,ct,data,at) VALUES(?1,?2,?3,?4,?5)").bind(id,cid,mm[1],mm[2],Date.now()).run();
  return J({ok:true,id});
}
return null;
}
