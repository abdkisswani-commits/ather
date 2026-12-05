async function __cbPub(t,i,u,r){
/* public pages: /q/<tok> event rating (QR) · /p/<tok> weekly employee pulse. No login; each link writes only answers for its own client. */
const m=r.match(/^\/(q|p)\/([a-z0-9]{12,40})\/?$/); if(!m) return null;
const kind=m[1], tok=m[2];
const H=(b,s)=>new Response(b,{status:s||200,headers:{"content-type":"text/html; charset=utf-8","cache-control":"no-store","x-robots-tag":"noindex"}});
const J=(o,s,h)=>new Response(JSON.stringify(o),{status:s||200,headers:Object.assign({"content-type":"application/json; charset=utf-8","cache-control":"no-store"},h||{})});
const esc=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
await i.DB.prepare("CREATE TABLE IF NOT EXISTS docs (path TEXT PRIMARY KEY, parent TEXT NOT NULL, data TEXT, updated INTEGER NOT NULL, deleted INTEGER NOT NULL DEFAULT 0)").run();
const row=await i.DB.prepare("SELECT data,deleted FROM docs WHERE path=?1").bind((kind==="q"?"qr/":"wp/")+tok).first();
const L=row&&!row.deleted?JSON.parse(row.data||"{}"):null;
const page=(title,body,script)=>H('<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>'+esc(title)+'</title><style>'
+':root{--ink:#14202E;--mut:#5B6878;--line:#E3E8EE;--acc:#0E6E5C;--red:#E31B23}*{box-sizing:border-box}body{margin:0;background:#F3F5F7;color:var(--ink);font-family:"IBM Plex Sans Arabic",Tahoma,system-ui,sans-serif;line-height:1.6}'
+'main{max-width:520px;margin:0 auto;padding:20px 16px 40px}.top{display:flex;justify-content:center;padding:6px 0 14px}.top img{height:44px}'
+'.card{background:#fff;border:1px solid var(--line);border-radius:18px;padding:20px 18px;box-shadow:0 8px 24px rgba(20,32,46,.06)}h1{font-size:20px;margin:0 0 4px}.sub{color:var(--mut);font-size:14px;margin:0 0 16px}'
+'.q{padding:14px 0;border-top:1px solid var(--line)}.q p{margin:0 0 10px;font-weight:600;font-size:15px}.sc{display:grid;grid-template-columns:repeat(5,1fr);gap:8px}'
+'.sc button{height:52px;border:1px solid var(--line);border-radius:12px;background:#fff;font:inherit;font-size:22px;cursor:pointer;color:var(--ink)}.sc button[aria-pressed=true]{background:var(--acc);border-color:var(--acc);color:#fff}'
+'.lg{display:flex;justify-content:space-between;color:var(--mut);font-size:12px;margin-top:6px}textarea{width:100%;min-height:76px;border:1px solid var(--line);border-radius:12px;padding:10px;font:inherit;font-size:15px}'
+'.go{width:100%;height:52px;border:0;border-radius:14px;background:var(--acc);color:#fff;font:inherit;font-size:17px;font-weight:700;margin-top:16px;cursor:pointer}.go:disabled{opacity:.5}'
+'.msg{color:var(--red);font-size:14px;min-height:20px;margin-top:8px;text-align:center}.ok{text-align:center;padding:30px 10px}.ok b{display:block;font-size:44px;color:var(--acc)}.foot{text-align:center;color:var(--mut);font-size:12px;margin-top:16px}'
+'</style></head><body><main><div class="top"><img src="/logo-wide.png" alt="كلتشر بلد"></div>'+body+'<p class="foot">إجاباتك مجهولة الهوية، ولا تُعرض أي نتيجة لأقل من 5 مشاركين.</p></main>'+(script?'<script>'+script+'</script>':'')+'</body></html>');
if(!L||L.active===false) return page("الرابط غير متاح",'<div class="card ok"><b>!</b><h1>هذا الرابط غير متاح</h1><p class="sub">انتهى وقت هذا الاستبيان أو أُوقف. شكراً لك.</p></div>');
const cid=String(L.cid||"demo"); if(!/^[A-Za-z0-9_-]{1,80}$/.test(cid)) return page("خطأ",'<div class="card ok"><h1>الرابط غير صالح</h1></div>');
const pre=cid==="demo"?"":"clients/"+cid+"/";
const sunday=()=>{const x=Date.now()+3*36e5, d=new Date(x); return new Date(x-d.getUTCDay()*864e5).toISOString().slice(0,10);};
const ck=n=>{const mm=(t.headers.get("cookie")||"").match(new RegExp("(?:^|;\\s*)"+n+"=([^;]+)")); return mm?decodeURIComponent(mm[1]):null;};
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
  else { Object.assign(d,{wk:sunday(),comment:cm}); path=pre+"wpulse/"; }
  const a=crypto.getRandomValues(new Uint8Array(20)); path+=[...a].map(x=>"abcdefghijklmnopqrstuvwxyz0123456789"[x%36]).join("");
  await i.DB.prepare("INSERT INTO docs(path,parent,data,updated,deleted) VALUES(?1,?2,?3,?4,0)").bind(path,path.split("/").slice(0,-1).join("/"),JSON.stringify(d),Date.now()).run();
  return J({ok:true},200,{"set-cookie":cname+"="+cval+"; Path=/"+kind+"/"+tok+"; Max-Age="+(kind==="q"?30*86400:8*86400)+"; Secure; SameSite=Lax"});
}
const done=ck(cname)===cval;
const title=kind==="q"?(L.name||"تقييم الفعالية"):"نبض الأسبوع";
const sub=kind==="q"?(L.phase==="pre"?"سؤالان قبل الفعالية، أقل من 20 ثانية.":"أربعة أسئلة سريعة، أقل من 30 ثانية."):("ثلاثة أسئلة كل أسبوع"+(L.name?" لموظفي "+esc(L.name):"")+"، أقل من 20 ثانية.");
const okHtml='<div class="card ok"><b>✓</b><h1>شكراً لك</h1><p class="sub">'+(kind==="q"?"وصل تقييمك، ويساعدنا على تحسين الفعاليات القادمة.":"وصلت إجابتك لهذا الأسبوع. نلقاك الأسبوع القادم.")+'</p></div>';
if(done) return page(title,okHtml);
const body='<form class="card" id="f"><h1>'+esc(title)+'</h1><p class="sub">'+sub+'</p>'
 +Q.map(([k,q])=>'<div class="q"><p>'+esc(q)+'</p><div class="sc" role="group" aria-label="'+esc(q)+'" data-k="'+k+'">'
   +(k==="q3"?["😞","🙁","😐","🙂","😍"]:["1","2","3","4","5"]).map((e,n)=>'<button type="button" data-v="'+(n+1)+'" aria-pressed="false" aria-label="'+(n+1)+' من 5">'+e+'</button>').join("")
   +'</div><div class="lg"><span>'+(k==="q3"?"سيئة":"لا أوافق")+'</span><span>'+(k==="q3"?"ممتازة":"أوافق تماماً")+'</span></div></div>').join("")
 +'<div class="q"><p>'+(kind==="q"?"ملاحظة أو اقتراح (اختياري)":"شيء تود أن تعرفه الإدارة؟ (اختياري)")+'</p><textarea id="cm" maxlength="400"></textarea></div>'
 +'<button class="go" type="submit">إرسال</button><div class="msg" id="msg" role="status"></div></form>';
const js='var A={},f=document.getElementById("f"),K='+JSON.stringify(Q.map(x=>x[0]))+',OK='+JSON.stringify(okHtml)+';'
 +'f.addEventListener("click",function(e){var b=e.target.closest("button[data-v]");if(!b)return;var g=b.parentNode;A[g.dataset.k]=+b.dataset.v;[].forEach.call(g.children,function(x){x.setAttribute("aria-pressed",x===b?"true":"false")});});'
 +'f.addEventListener("submit",function(e){e.preventDefault();var m=document.getElementById("msg");for(var j=0;j<K.length;j++)if(!A[K[j]]){m.textContent="أجب عن كل الأسئلة من فضلك";return;}'
 +'var s=f.querySelector(".go");s.disabled=true;m.textContent="";var d=Object.assign({comment:document.getElementById("cm").value},A);'
 +'fetch(location.pathname,{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify(d)}).then(function(r){if(r.ok||r.status===409){f.outerHTML=OK;}else{s.disabled=false;m.textContent="تعذّر الإرسال، حاول مرة أخرى";}}).catch(function(){s.disabled=false;m.textContent="تعذّر الإرسال، تحقق من الاتصال";});});';
return page(title,body,js);
}
