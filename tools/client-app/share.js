/* ---------- pinned «رابط العميل» button: open, copy and send the client's private link from anywhere ---------- */
(function(){
if(window.__CLIENT_APP||PORTAL||!window.__STANDALONE) return;
const wrap=document.querySelector('header.top .wrap'); if(!wrap||document.getElementById('cbShare')) return;
const btn=h('button',{type:'button',id:'cbShare',class:'cbshare',title:'رابط المشاركة مع العميل'},h('span',{'aria-hidden':'true'},'🔗'),h('span',{class:'t'},'رابط العميل'));
const brand=wrap.querySelector('.brand'); if(brand) brand.after(btn); else wrap.append(btn);
let dlg=null, sig='', tm=0;
function body(){
  if(CBX.cid==='demo'||!prof().name) return h('div',null,h('p',{style:'margin:0'},'اختر عميلاً أولاً من «الرئيسية» أو من قائمة العملاء، ثم افتح هذا الزر لتنشئ رابطه الخاص وترسله.'),
    h('a',{class:'btn primary',href:'#start',style:'align-self:flex-start;margin-top:12px'},'اختيار العميل'));
  return portalPanel()||h('p',{class:'muted'},'يحمّل…');
}
function draw(){ if(!dlg) return; const s=JSON.stringify([CBX.cid,prof().name,ptCache]); if(s===sig) return; sig=s; dlg.querySelector('.cbsbody').replaceChildren(body()); }
function close(){ if(!dlg) return; dlg.remove(); dlg=null; clearInterval(tm); }
function open(){ if(dlg) return; if(ptCache===null) ptLoad();
  dlg=h('div',{class:'cbsdlg',role:'dialog','aria-modal':'true','aria-label':'رابط المشاركة مع العميل'},
    h('div',{class:'cbsbox'},h('div',{class:'cbshead'},h('b',null,'رابط المشاركة مع '+(prof().name&&CBX.cid!=='demo'?prof().name:'العميل')),h('button',{type:'button',class:'btn ghost','aria-label':'إغلاق',onclick:close},'×')),
      h('div',{class:'cbsbody'})));
  dlg.addEventListener('click',e=>{ if(e.target===dlg) close(); });
  document.body.append(dlg); sig=''; draw(); tm=setInterval(draw,700); }
btn.addEventListener('click',open);
document.addEventListener('keydown',e=>{ if(e.key==='Escape') close(); });
const paint=()=>{ const n=prof().name; btn.querySelector('.t').textContent=n&&CBX.cid!=='demo'?'رابط '+n:'رابط العميل'; };
paint(); setInterval(paint,1500);
})();
