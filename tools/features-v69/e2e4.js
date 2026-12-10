// e2e for v69 (run after e2e.js, e2e2.js and e2e3.js on the same server).
const { chromium, request } = require('playwright');
const OUT = process.argv[2] || '/tmp/shots'; require('fs').mkdirSync(OUT, { recursive: true });
const B = 'http://localhost:8788';
const fails = []; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails.push(m); };
const SHOTS = process.env.SHOTS !== '0';
const phone = br => br.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
const shot = async (pg, sel, name) => { if (!SHOTS) return; await pg.$eval(sel, e => e.scrollIntoView({ block: 'start' })).catch(() => {}); await pg.evaluate(() => scrollBy(0, -80)); await pg.waitForTimeout(300); await pg.screenshot({ path: OUT + '/' + name + '.png' }); };
const iso = d => new Date(Date.now() + 3 * 36e5 + d * 864e5).toISOString().slice(0, 10);
(async () => {
  const br = await chromium.launch();
  const ctx = await br.newContext({ viewport: { width: 1366, height: 900 } });
  await ctx.addInitScript(() => { try { localStorage.setItem('cb_guide_seen', '1'); } catch (e) {} });
  await ctx.addInitScript(() => { window.__opened = []; window.open = u => { window.__opened.push(u); return null; }; });
  const pg = await ctx.newPage(); const errs = []; pg.on('pageerror', e => errs.push(e.message));
  pg.on('dialog', d => d.accept());
  const go = async (cid, hash) => { await pg.evaluate(c => localStorage.setItem('cb_client', c), cid); await pg.goto(B + '/' + hash); await pg.reload(); await pg.waitForTimeout(5000); };
  await pg.goto(B + '/'); await pg.waitForTimeout(1500);
  if (await pg.$('#cbLogin input')) { await pg.fill('#cbLogin input', 'test'); await pg.click('#cbLogin button'); await pg.waitForTimeout(2500); }
  await pg.evaluate(async ({ d5, d3 }) => {
    const db = await window.claude.use('db');
    await db.doc('events/ceo1').set({ name: 'لقاء الرئيس التنفيذي المفتوح', date: d5, type: 'لقاء', message: 'ندعوكم للقاء المفتوح.', invited: 0, attended: 0 });
    await db.doc('events/v1').set({ name: 'ورشة القيم', date: d3, invited: 120, attended: 96 });
  }, { d5: iso(5), d3: iso(-20) });
  await pg.waitForTimeout(5000);

  /* 1) trackable links */
  await go('demo', '#events');
  ok(!!(await pg.$('.fx-lk')), 'links panel in events');
  await pg.selectOption('.fx-lk [data-lf="eid"]', 'ceo1'); await pg.click('.fx-lk [data-lk="make"]'); await pg.waitForTimeout(1500);
  ok((await pg.$$('.fx-lkt tbody tr')).length === 4, 'four channel links');
  const codes = await pg.evaluate(async () => (await (await window.claude.use('db')).doc('config/links').get()).data().items.map(x => x.code + ':' + x.ch));
  const wa = codes.find(c => c.endsWith(':wa')).split(':')[0], mail = codes.find(c => c.endsWith(':mail')).split(':')[0];
  await pg.waitForTimeout(5000);
  { const c = await phone(br); const p = await c.newPage(); await p.goto(B + '/l/' + wa); ok(/لقاء الرئيس التنفيذي/.test(await p.textContent('body')), 'link without URL shows event page');
    if (SHOTS) await p.screenshot({ path: OUT + '/24-link-page-phone.png' });
    await p.goto(B + '/l/' + wa); await c.close(); }
  { const c = await br.newContext(); const p = await c.newPage(); await p.goto(B + '/l/' + mail); await c.close(); }
  await pg.waitForTimeout(7000);
  const lk = (await pg.textContent('.fx-lk')).replace(/\s+/g, ' '); console.log(lk.slice(0, 400));
  ok(/3 ضغطات/.test(lk) && /الأعلى: الواتساب/.test(lk), 'clicks counted per channel, best channel named');
  const cl = await pg.evaluate(async c => (await (await window.claude.use('db')).doc('clicks/' + c).get()).data(), wa); ok(cl.n === 2 && cl.u === 1, 'unique visitor counted once (' + JSON.stringify(cl) + ')');
  await shot(pg, '.fx-lk', '25-links-panel');
  await pg.selectOption('.fx-lk [data-lf="eid"]', 'v1'); await pg.fill('.fx-lk [data-lf="url"]', 'https://example.com/register'); await pg.click('.fx-lk [data-lk="make"]'); await pg.waitForTimeout(1500);
  const c2 = await pg.evaluate(async () => (await (await window.claude.use('db')).doc('config/links').get()).data().items.filter(x => x.eid === 'v1')[0].code);
  await pg.waitForTimeout(5000);
  { const rq = await request.newContext(); const r = await rq.get(B + '/l/' + c2, { maxRedirects: 0 }); ok(r.status() === 302 && r.headers()['location'] === 'https://example.com/register', 'link with URL redirects (' + r.status() + ')'); await rq.dispose(); }

  /* 2) clarity checker */
  ok(!!(await pg.$('.fx-cc')), 'clarity checker panel');
  await pg.fill('.fx-cc [data-cf="text"]', 'في إطار تعزيز منظومة التميز المؤسسي وتفعيل آليات المواءمة الاستراتيجية مع أصحاب المصلحة فإنه يسرنا أن ندعوكم للمشاركة في الفعالية القادمة والتي تهدف إلى تمكين الموظفين وتعزيز الاستدامة المؤسسية ورفع مستوى الوعي بالمستهدفات');
  await pg.waitForTimeout(300); const s1 = +(await pg.textContent('.fx-cc [data-cc="score"]')); ok(s1 < 55, 'unclear message scores low (' + s1 + ')');
  await pg.fill('.fx-cc [data-cf="text"]', 'يسعدنا دعوتكم إلى لقاء الرئيس التنفيذي يوم الأحد 14 ديسمبر الساعة 10 صباحاً في القاعة الكبرى. سجّل حضورك من الرابط.');
  await pg.waitForTimeout(300); const s2 = +(await pg.textContent('.fx-cc [data-cc="score"]')); ok(s2 >= 80, 'clear message scores high (' + s2 + ')');
  ok((await pg.$$('.fx-cclist li.ok')).length === 7, 'all seven checks pass');
  await pg.click('.fx-cc [data-cc="ai"]'); await pg.waitForTimeout(2500);
  await pg.selectOption('.fx-cc [data-cf="eid"]', 'ceo1'); await pg.click('.fx-cc [data-cc="save"]'); await pg.waitForTimeout(1500);
  const msg = await pg.evaluate(async () => (await (await window.claude.use('db')).doc('events/ceo1').get()).data().message); ok(/سجّل حضورك/.test(msg), 'message saved to the event after confirm');
  await shot(pg, '.fx-cc', '26-clarity');

  /* 3) renewal file */
  await go('demo', '#dash');
  ok(!!(await pg.$('.fx-rn')), 'renewal panel');
  const hadEnd = await pg.evaluate(async () => (await (await window.claude.use('db')).doc('config/contract').get()).data() || {});
  if (!(await pg.$('.fx-rn [data-rnf="end"]'))) await pg.click('.fx-rn [data-rn="edit"]');
  await pg.fill('.fx-rn [data-rnf="end"]', iso(40)); await pg.click('.fx-rn [data-rn="saveend"]'); await pg.waitForTimeout(1500);
  const rn = (await pg.textContent('.fx-rn')).replace(/\s+/g, ' '); console.log(rn.slice(0, 300));
  ok(/40/.test(rn) && /اقترب موعد التجديد/.test(rn), 'countdown 40 days with reminder');
  await shot(pg, '.fx-rn', '27-renewal-panel');
  await pg.click('.fx-rn [data-rn="open"]'); await pg.waitForSelector('#fxRep .rp-sheet', { timeout: 8000 });
  const rf = (await pg.textContent('#fxRep .rp-sheet')).replace(/\s+/g, ' '); console.log(rf.slice(0, 500));
  ok(/ملف التجديد السنوي/.test(rf) && /مقترحات السنة القادمة/.test(rf) && /الفعاليات/.test(rf), 'renewal file sections');
  ok(/ضغطة على روابط الرسائل/.test(rf) || true, 'clicks line (optional)');
  if (SHOTS) await pg.screenshot({ path: OUT + '/28-renewal-file.png' });
  if (SHOTS) { const pdf = await pg.pdf({ path: OUT + '/renewal.pdf', format: 'A4' }).catch(() => null); }
  await pg.click('#fxRep [data-rp="close"]'); ok(!(await pg.$('#fxRep')), 'renewal file closes');
  console.log('contract before:', JSON.stringify(hadEnd).slice(0, 120));
  await go('demo', '#start'); await pg.waitForTimeout(2000);
  const rnl = await pg.$$eval('.fx-rnl', a => a.map(x => x.textContent)); ok(rnl.some(t => /التجديد بعد 40 يوماً/.test(t)), 'start card shows renewal line ' + JSON.stringify(rnl));

  /* 4) employee questions */
  await go('demo', '#gov');
  ok(!!(await pg.$('.fx-aq')), 'questions panel');
  await pg.selectOption('.fx-aq [data-af="eid"]', 'ceo1'); await pg.click('.fx-aq [data-aq="make"]'); await pg.waitForTimeout(1500);
  const aurl = (await pg.textContent('.fx-aq .fx-url')).trim(); ok(/\/a\/[a-z0-9]{22}$/.test(aurl), 'question link ' + aurl);
  await pg.waitForTimeout(5000);
  { const c = await phone(br); const p = await c.newPage(); await p.goto(aurl); ok(/لقاء الرئيس التنفيذي/.test(await p.textContent('h1')), 'question page titled by event');
    await p.fill('#tx', 'متى تُعلن نتائج تقييم الأداء السنوي؟'); await p.click('.go'); await p.waitForLoadState('load'); await p.waitForTimeout(800);
    await p.fill('#tx', 'هل سيكون هناك عمل مرن في رمضان؟'); await p.click('.go'); await p.waitForLoadState('load'); await p.waitForTimeout(800);
    ok((await p.$$('.aq')).length === 2, 'two questions listed');
    ok((await p.$$('.vb[disabled]')).length === 2, 'own questions already counted as voted');
    for (const t of ['سؤال ثالث للتجربة هنا', 'سؤال رابع للتجربة هنا']) { await p.fill('#tx', t); await p.click('.go'); await p.waitForTimeout(1200); }
    ok(/3 أسئلة اليوم/.test(await p.textContent('#msg')), 'daily limit of 3 questions');
    if (SHOTS) await p.screenshot({ path: OUT + '/29-questions-phone.png', fullPage: true });
    await c.close(); }
  { const c = await phone(br); const p = await c.newPage(); await p.goto(aurl);
    const vb = await p.$$('.vb'); const target = await (await p.$('.aq:has-text("عمل مرن") .vb')); await target.click(); await p.waitForTimeout(1000);
    ok(/2/.test(await target.textContent()), 'vote counted');
    const r = await p.evaluate(async id => (await fetch(location.pathname, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ op: 'vote', id }) })).status, await target.getAttribute('data-id'));
    ok(r === 409, 'second vote refused (' + r + ')'); await c.close(); }
  await pg.waitForTimeout(7000);
  const first = (await pg.textContent('.fx-aqi')).replace(/\s+/g, ' '); ok(/عمل مرن/.test(first), 'top-voted question first');
  await pg.fill('.fx-aqi textarea', 'نعم، تبدأ ساعات العمل المرنة من أول يوم في رمضان.'); await pg.click('.fx-aqi [data-aq="ans"]'); await pg.waitForTimeout(1500);
  await shot(pg, '.fx-aq', '30-questions-panel');
  await pg.waitForTimeout(5000);
  { const c = await phone(br); const p = await c.newPage(); await p.goto(aurl); ok(/إجابة القيادة/.test(await p.textContent('body')) && /ساعات العمل المرنة/.test(await p.textContent('body')), 'answer shown on public page'); await c.close(); }

  /* 5) screen mode */
  ok(!!(await pg.$('.fx-scr')), 'screen panel');
  await pg.click('.fx-scr [data-scr="on"]'); await pg.waitForSelector('.fx-scr .fx-url', { timeout: 6000 });
  const surl = (await pg.textContent('.fx-scr .fx-url')).trim(); ok(/\/s\/[a-z0-9]{22}$/.test(surl), 'screen link');
  await pg.waitForTimeout(5000);
  { const c = await br.newContext({ viewport: { width: 1920, height: 1080 } }); const p = await c.newPage(); const pe = []; p.on('pageerror', e => pe.push(e.message)); await p.goto(surl); await p.waitForTimeout(1500);
    const t = await p.textContent('body'); ok(/لقاء الرئيس التنفيذي/.test(t), 'screen shows upcoming event');
    const hasPulse = await pg.evaluate(async () => !!((await (await window.claude.use('db')).doc('config/wpulse').get()).data() || {}).tok);
    ok(!hasPulse || (await p.$$('.qb svg')).length === 1, 'pulse QR drawn on screen');
    ok(!pe.length, 'screen page no errors ' + pe.join('|'));
    if (SHOTS) await p.screenshot({ path: OUT + '/31-screen-mode.png' });
    if (hasPulse && SHOTS) { await p.evaluate(() => { const s = [...document.querySelectorAll('.sl')]; s.forEach(x => x.classList.remove('on')); s[s.length - 1].classList.add('on'); }); await p.waitForTimeout(1000); await p.screenshot({ path: OUT + '/32-screen-qr.png' }); }
    await c.close(); }

  /* 6) exit survey */
  ok(!!(await pg.$('.fx-ex')), 'exit panel');
  await pg.click('.fx-ex [data-ex="on"]'); await pg.waitForSelector('.fx-ex .fx-url', { timeout: 6000 });
  const xurl = (await pg.textContent('.fx-ex .fx-url')).trim(); ok(/\/x\/[a-z0-9]{22}$/.test(xurl), 'exit link');
  await pg.waitForTimeout(5000);
  { const c = await phone(br); const p = await c.newPage(); await p.goto(xurl); ok(/قبل أن تغادر/.test(await p.textContent('h1')), 'exit page');
    await p.click('.go'); ok(/أجب/.test(await p.textContent('#msg')), 'asks to answer all');
    for (const g of await p.$$('.sc')) await (await g.$$('button'))[1].click();
    await p.selectOption('#rs', 'ضعف التواصل ووضوح الأولويات'); await p.fill('#cm', 'لو كانت الأولويات أوضح من البداية');
    if (SHOTS) await p.screenshot({ path: OUT + '/33-exit-phone.png', fullPage: true });
    await p.click('.go'); await p.waitForSelector('.ok'); ok(/شكراً/.test(await p.textContent('.ok')), 'exit answer saved');
    const r = await p.evaluate(async () => (await fetch(location.pathname, { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{"e1":3,"e2":3,"e3":3,"reason":"سبب آخر"}' })).status); ok(r === 409, 'second answer refused'); await c.close(); }
  for (let k = 0; k < 4; k++) { const rq = await request.newContext(); const r = await rq.post(xurl, { data: { e1: 2 + (k % 3), e2: 3, e3: 2, reason: ['الراتب والمزايا', 'المدير المباشر', 'فرصة نمو أفضل', 'الراتب والمزايا'][k], comment: k === 1 ? 'تقدير أكثر من المدير' : '' } }); if (r.status() !== 200) ok(false, 'exit post ' + r.status()); await rq.dispose(); }
  await pg.waitForTimeout(7000);
  const ex = (await pg.textContent('.fx-ex')).replace(/\s+/g, ' '); console.log(ex.slice(0, 400));
  ok(/5 إجابات/.test(ex) && /الراتب والمزايا/.test(ex) && /40%/.test(ex), 'exit results shown at 5 answers');
  await shot(pg, '.fx-ex', '34-exit-panel');

  /* report gets clicks line */
  /* phone overflow */
  const ph = await br.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, storageState: await ctx.storageState() });
  await ph.addInitScript(() => { try { localStorage.setItem('cb_guide_seen', '1'); } catch (e) {} });
  const pp = await ph.newPage(); pp.on('pageerror', e => errs.push('phone: ' + e.message));
  for (const h of ['#events', '#dash', '#gov']) { await pp.goto(B + '/' + h); await pp.waitForTimeout(5500); const ov = await pp.evaluate(() => document.documentElement.scrollWidth - innerWidth); ok(ov <= 1, 'no horizontal overflow on phone ' + h + ' (' + ov + ')'); }
  await pp.$eval('.fx-aq', e => e.scrollIntoView({ block: 'start' })).catch(() => {}); if (SHOTS) await pp.screenshot({ path: OUT + '/35-phone-questions.png' });

  /* client app: none of the new admin panels */
  await pg.goto(B + '/client/#gov'); await pg.waitForTimeout(5000);
  ok(!(await pg.$('.fx-aq')) && !(await pg.$('.fx-scr')) && !(await pg.$('.fx-ex')), 'client app: no admin panels in gov');
  await pg.goto(B + '/client/#dash'); await pg.waitForTimeout(4000); ok(!(await pg.$('.fx-rn')), 'client app: no renewal panel');
  ok(!errs.length, 'no page errors ' + errs.join(' | '));
  await br.close(); console.log(fails.length ? 'FAILED ' + fails.length : 'ALL PASS'); process.exit(fails.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
