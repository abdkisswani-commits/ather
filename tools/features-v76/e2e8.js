// e2e for v76 طلب عروض الأسعار (run after e2e.js … e2e7.js on the same server).
const { chromium } = require('playwright');
const OUT = process.argv[2] || '/tmp/shots'; require('fs').mkdirSync(OUT, { recursive: true });
const B = 'http://localhost:8788';
const fails = []; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails.push(m); };
const SHOTS = process.env.SHOTS !== '0';
const shot = async (pg, sel, name) => { if (!SHOTS) return; await pg.$eval(sel, e => window.scrollTo(0, e.getBoundingClientRect().top + scrollY - 90)).catch(() => {}); await pg.waitForTimeout(300); const el = await pg.$(sel); if (el) await el.screenshot({ path: OUT + '/' + name + '.png' }); };
(async () => {
  const br = await chromium.launch();
  const ctx = await br.newContext({ viewport: { width: 1366, height: 900 }, deviceScaleFactor: SHOTS ? 2 : 1 });
  await ctx.addInitScript(() => { try { localStorage.setItem('cb_guide_seen', '1'); } catch (e) {} });
  const pg = await ctx.newPage(); const errs = []; pg.on('pageerror', e => errs.push(e.message));
  pg.on('dialog', d => d.accept());
  const go = async (cid, hash) => { await pg.evaluate(c => localStorage.setItem('cb_client', c), cid); await pg.goto(B + '/' + hash); await pg.reload(); await pg.waitForTimeout(5000); };
  await pg.goto(B + '/'); await pg.waitForTimeout(1500);
  if (await pg.$('#cbLogin input')) { await pg.fill('#cbLogin input', 'test'); await pg.click('#cbLogin button'); await pg.waitForTimeout(2500); }
  await go('acme', '#annual');
  if (SHOTS) await pg.addStyleTag({ content: '.top{position:static!important}' });
  ok(!!(await pg.$('#v-annual .fx-rfq')), 'quotation panel shown in the annual plan tab');
  ok(await pg.evaluate(() => { const r = document.querySelector('.fx-rfq'); return !!r && r.previousElementSibling && r.previousElementSibling.classList.contains('fx-mg'); }), 'panel sits right after the contract margin panel');

  /* new request for «حفل التكريم» (invited 300) */
  await pg.selectOption('.fx-rfq [data-rqf="eid"]', 'mg3'); await pg.waitForTimeout(800);
  ok((await pg.inputValue('.fx-rfq [data-rqf="att"]')) === '300', 'attendees prefilled from the event (300)');
  const labels = await pg.$$eval('.fx-rfq [data-rqd="l"]', x => x.map(i => i.value));
  ok(labels.some(l => /ضيافة/.test(l)) && labels.some(l => /تصوير/.test(l)) && labels.length >= 5, 'starter items suggested (' + labels.length + ')');
  ok((await pg.$$eval('.fx-rfq [data-rqd="q"]', x => x.map(i => i.value))).includes('300'), 'per-person items use the attendee count');
  const due = await pg.inputValue('.fx-rfq [data-rqf="due"]'); ok(/^\d{4}-\d{2}-\d{2}$/.test(due), 'due date suggested (' + due + ')');
  await pg.click('.fx-rfq [data-rq="add"]'); await pg.waitForTimeout(300);
  const L = (await pg.$$('.fx-rfq [data-rqd="l"]')).length;
  await pg.fill(`.fx-rfq tr[data-k="${L - 1}"] [data-rqd="l"]`, 'منصة مسرح 6×4'); await pg.fill(`.fx-rfq tr[data-k="${L - 1}"] [data-rqd="q"]`, '1'); await pg.fill(`.fx-rfq tr[data-k="${L - 1}"] [data-rqd="u"]`, 'منصة');
  await pg.fill('.fx-rfq li[data-k="0"] [data-rqs="n"]', 'مؤسسة الضيافة الأولى'); await pg.fill('.fx-rfq li[data-k="0"] [data-rqs="ph"]', '0551234567');
  await pg.fill('.fx-rfq li[data-k="1"] [data-rqs="n"]', 'شركة ركن الحدث');
  if (SHOTS) { await pg.$eval('.fx-rfq', e => window.scrollTo(0, e.getBoundingClientRect().top + scrollY - 90)); await pg.waitForTimeout(300); await (await pg.$('.fx-rfq')).screenshot({ path: OUT + '/70-rfq-new.png' }); }
  await pg.click('.fx-rfq [data-rq="send"]'); await pg.waitForTimeout(2500);
  const R = await pg.evaluate(async () => { const db = await window.claude.use('db'); const s = await db.collection('rfqs').get(); return s.docs.map(d => ({ id: d.id, ...d.data() })).filter(r => r.cid === 'acme'); });
  ok(R.length === 1 && R[0].sups.length === 2 && R[0].eid === 'mg3', 'request saved with 2 suppliers (empty third row dropped)');
  const rq = R[0]; ok(rq.sups[0].ph === '966551234567', 'phone normalised for WhatsApp (' + rq.sups[0].ph + ')');
  ok(rq.items.some(x => x.l === 'منصة مسرح 6×4'), 'custom item kept');
  ok(!!(await pg.$('.fx-rfq a[href^="https://wa.me/966551234567"]')), 'WhatsApp button for the supplier with a phone');
  const sumQ = rq.items.reduce((a, x) => a + x.q, 0);
  const known = await pg.evaluate(async () => { const db = await window.claude.use('db'); return ((await db.doc('cbsup/list').get()).data() || {}).items || []; });
  ok(known.length >= 2, 'suppliers remembered for next time');

  /* supplier pages (no login) */
  const sup = await br.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: SHOTS ? 2 : 1, isMobile: true });
  const sp = await sup.newPage(); const perr = []; sp.on('pageerror', e => perr.push(e.message));
  await sp.goto(B + '/r/' + rq.sups[0].tok); await sp.waitForTimeout(1200);
  const body = await sp.textContent('body');
  ok(/طلب عرض سعر/.test(body) && /حفل التكريم/.test(body), 'supplier page shows the request and event');
  ok(!/أكمي|acme/i.test(body), 'client name is never shown to the supplier');
  ok((await sp.$$('tbody input')).length === rq.items.length, 'one price box per item');
  for (const i of await sp.$$('tbody input')) await i.fill('١٠');
  await sp.waitForTimeout(300);
  const tot = await sp.textContent('#s0'); ok(tot.replace(/\D/g, '') === String(sumQ * 10), 'live total with Arabic digits (' + tot + ')');
  ok((await sp.textContent('#s2')).replace(/\D/g, '') === String(Math.round(sumQ * 10 * 1.15)), 'total with 15% VAT');
  if (SHOTS) await sp.screenshot({ path: OUT + '/71-rfq-supplier.png', fullPage: true });
  await sp.fill('#note', 'التنفيذ خلال 3 أيام من التعميد'); await sp.click('.go'); await sp.waitForTimeout(1500);
  ok(/وصل عرضك/.test(await sp.textContent('body')), 'supplier sees the confirmation');
  const bad = await sp.evaluate(async () => (await fetch(location.pathname, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ p: {} }) })).status);
  ok(bad === 400, 'empty offer rejected (' + bad + ')');
  await sp.goto(B + '/r/' + rq.sups[0].tok); await sp.waitForTimeout(800);
  ok(/وصلنا عرضك/.test(await sp.textContent('body')) && (await sp.inputValue('tbody input')) === '10', 'reopening the link shows the saved offer for editing');
  await sp.goto(B + '/r/' + rq.sups[1].tok); await sp.waitForTimeout(800);
  for (const i of await sp.$$('tbody input')) await i.fill('12');
  await sp.click('.go'); await sp.waitForTimeout(1500);
  ok(!perr.length, 'no errors on the supplier page ' + perr.join(' | '));

  /* back in the platform: compare and approve */
  await go('acme', '#annual'); await pg.waitForTimeout(2000); if (SHOTS) await pg.addStyleTag({ content: '.top{position:static!important}' });
  const card = (await pg.textContent('.fx-rqc')).replace(/\s+/g, ' ');
  ok(/2 من 2 عروض/.test(card), 'both offers arrived (' + (card.match(/\d+ من \d+ عروض/) || [''])[0] + ')');
  ok(/مؤسسة الضيافة الأولى/.test(await pg.textContent('.fx-rqt tr.best')), 'cheapest full offer highlighted');
  ok(/أقل عرض كامل/.test(card) && /هامش العقد/.test(card), 'summary compares with the margin cost');
  await pg.click('.fx-rqi summary'); await pg.waitForTimeout(300);
  ok((await pg.$$('.fx-rqi td.low')).length >= rq.items.length, 'lowest price per item marked');
  await shot(pg, '.fx-rfq', '72-rfq-compare');
  await pg.click('.fx-rqt tr.best [data-rq="pick"]'); await pg.waitForTimeout(2500);
  const F = await pg.evaluate(async () => { const db = await window.claude.use('db'); return (await db.doc('cbfin/acme').get()).data(); });
  ok(F && F.ev && F.ev.mg3 && F.ev.mg3.c === sumQ * 10, 'approved offer written as the event cost in the contract margin (' + (F && F.ev && F.ev.mg3 && F.ev.mg3.c) + ')');
  ok(F.value === 300000 && F.ev.mg1 && F.ev.mg1.c === 60000, 'other margin data kept');
  ok(/معتمد/.test(await pg.textContent('.fx-rqc')), 'approved badge shown');
  await pg.waitForTimeout(7000);
  ok(await pg.evaluate(() => document.querySelector('.fx-rfq').previousElementSibling.classList.contains('fx-mg')), 'panels keep their order after repaint');

  /* stop the links */
  await pg.click('.fx-rqc [data-rq="close"]'); await pg.waitForTimeout(2000);
  await sp.goto(B + '/r/' + rq.sups[1].tok); await sp.waitForTimeout(600);
  ok(/غير متاح/.test(await sp.textContent('body')), 'stopped link shows «غير متاح»');
  const st = await sp.evaluate(async () => (await fetch(location.pathname, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ p: { a: 1 } }) })).status);
  ok(st !== 200, 'stopped link refuses new offers (' + st + ')');
  await sp.goto(B + '/r/zzzzzzzzzzzzzzzzzzzz'); ok(/غير متاح/.test(await sp.textContent('body')), 'unknown link handled');
  await sup.close();

  /* portal: no panel, no data */
  const ptok = ('rq' + Math.random().toString(36).slice(2) + Math.random().toString(36).slice(2)).replace(/[^a-z0-9]/g, '').slice(0, 28).padEnd(28, 'x');
  await pg.evaluate(async t => { const db = await window.claude.use('db'); await db.doc('portal/' + t).set({ cid: 'acme', name: 'أكمي', active: true, created: new Date().toISOString() }); }, ptok);
  await pg.waitForTimeout(1500);
  { const c = await br.newContext(); const p = await c.newPage(); await p.goto(B + '/c/' + ptok); await p.waitForTimeout(5000);
    const sync = await p.evaluate(async () => (await (await fetch('/api/db/sync?since=0')).json()));
    const paths = (sync.docs || []).map(d => d.path);
    ok(paths.length > 0 && !paths.some(x => /^(rfqs|rq|rqr|cbsup)\//.test(x)), 'portal sync never returns quotation data (' + paths.length + ' docs)');
    const w = await p.evaluate(async () => (await fetch('/api/db/write', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ path: 'rfqs/x', op: 'set', data: { a: 1 } }) })).status);
    ok(w === 403, 'portal cannot write quotation data (' + w + ')');
    await p.goto(B + '/client/#annual').catch(() => {}); await p.waitForTimeout(3000);
    ok(!(await p.$('.fx-rfq')), 'no quotation UI in the client app');
    await c.close(); }
  ok(!errs.length, 'no page errors ' + errs.slice(0, 3).join(' | '));
  await br.close();
  console.log(fails.length ? '\nFAILED ' + fails.length : '\nALL PASS'); process.exit(fails.length ? 1 : 0);
})();
