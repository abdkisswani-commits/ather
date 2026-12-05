// mock of the platform worker: static files + /api/me, /api/db/sync, /api/db/write (in-memory, optional seed + portal)
const http=require('http'),fs=require('fs'),path=require('path');
const ROOT=process.argv[2], PORT=+process.argv[3]||8787, SEED=process.argv[4];
let docs=new Map(); if(SEED&&fs.existsSync(SEED)) for(const [k,v] of Object.entries(JSON.parse(fs.readFileSync(SEED)))) docs.set(k,{data:v,t:1});
const T={'.html':'text/html; charset=utf-8','.js':'text/javascript','.png':'image/png','.webmanifest':'application/manifest+json','.css':'text/css','.json':'application/json'};
const cookie=(req,n)=>((req.headers.cookie||'').match(new RegExp('(?:^|; )'+n+'=([^;]+)'))||[])[1];
http.createServer((req,res)=>{ const u=new URL(req.url,'http://x'), p=u.pathname;
  const J=(o,s=200,h={})=>{res.writeHead(s,{'content-type':'application/json',...h});res.end(JSON.stringify(o));};
  const m=p.match(/^\/c\/([a-z0-9]+)\/?$/); if(m){ const d=docs.get('portal/'+m[1]); if(!d) {res.writeHead(404);return res.end('no');} res.writeHead(302,{location:(process.env.TARGET||'/client/')+'?p='+d.data.cid,'set-cookie':'cb_c='+m[1]+'; Path=/'}); return res.end(); }
  if(p.startsWith('/api/')){ const tok=cookie(req,'cb_c'), pd=tok&&docs.get('portal/'+tok), team=cookie(req,'cb_s')||process.env.TEAM;
    if(p==='/api/login'){ return J({ok:true},200,{'set-cookie':'cb_s=1; Path=/'}); }
    if(!pd&&!team) return J({code:'auth'},401);
    if(p==='/api/me') return J(pd?{ok:true,portal:{cid:pd.data.cid,name:pd.data.name}}:{ok:true,ai:false,jotform:false});
    const pre=pd?'clients/'+pd.data.cid+'/':'';
    if(p==='/api/db/sync'){ const since=+u.searchParams.get('since')||0; const out=[]; for(const [k,v] of docs){ if(v.t<since) continue; if(pre&&!k.startsWith(pre)&&!(k==='clients/'+pd.data.cid)) continue; out.push({path:k,data:v.data,deleted:!!v.del}); } return J({docs:out,now:Date.now()}); }
    if(p==='/api/db/write'){ let b='';req.on('data',c=>b+=c);req.on('end',()=>{ const {op,path:pp,data}=JSON.parse(b);
      if(pd&&!(pp.startsWith(pre)&&/^(config\/(annual|targets|study|gov|approvals)|events\/|requests\/)/.test(pp.slice(pre.length)))) return J({code:'forbidden'},403);
      if(op==='delete'){ if(pd) return J({code:'forbidden'},403); docs.set(pp,{data:null,del:1,t:Date.now()}); } else if(op==='update') docs.set(pp,{data:{...(docs.get(pp)||{}).data,...data},t:Date.now()}); else docs.set(pp,{data,t:Date.now()});
      if(process.env.DUMP) fs.writeFileSync(process.env.DUMP,JSON.stringify(Object.fromEntries([...docs].filter(([k,v])=>!v.del).map(([k,v])=>[k,v.data])),null,1));
      J({ok:true}); }); return; }
    return J({code:'not_configured',message:'mock'},503); }
  let f=path.join(ROOT,decodeURIComponent(p)); if(fs.existsSync(f)&&fs.statSync(f).isDirectory()) f=path.join(f,'index.html');
  if(!fs.existsSync(f)){res.writeHead(404);return res.end('404');} res.writeHead(200,{'content-type':T[path.extname(f)]||'application/octet-stream'}); fs.createReadStream(f).pipe(res);
}).listen(PORT,()=>console.log('mock on',PORT));
