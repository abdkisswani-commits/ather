// e2e for v68 (run after e2e.js and e2e2.js on the same server).
const { chromium } = require('playwright');
const OUT = process.argv[2] || '/tmp/shots'; require('fs').mkdirSync(OUT, { recursive: true });
const B = 'http://localhost:8788';
const fails = []; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails.push(m); };
const SHOTS = process.env.SHOTS !== '0';
const sunday = t => { const x = t + 3 * 36e5, d = new Date(x); return new Date(x - d.getUTCDay() * 864e5).toISOString().slice(0, 10); };
const phone = br => br.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
const shot = async (pg, sel, name) => { if (!SHOTS) return; await pg.$eval(sel, e => e.scrollIntoView({ block: 'start' })).catch(() => {}); await pg.evaluate(() => scrollBy(0, -80)); await pg.waitForTimeout(300); await pg.screenshot({ path: OUT + '/' + name + '.png' }); };
(async () => {
  const br = await chromium.launch();
  const ctx = await br.newContext({ viewport: { width: 1366, height: 900 }, acceptDownloads: true });
  await ctx.addInitScript(() => { try { localStorage.setItem('cb_guide_seen', '1'); } catch (e) {} });
  await ctx.addInitScript(() => { window.__opened = []; window.open = u => { window.__opened.push(u); return null; }; });
  const pg = await ctx.newPage(); const errs = []; pg.on('pageerror', e => errs.push(e.message));
  const go = async (cid, hash) => { await pg.evaluate(c => localStorage.setItem('cb_client', c), cid); await pg.goto(B + '/' + hash); await pg.reload(); await pg.waitForTimeout(5000); };
  await pg.goto(B + '/'); await pg.waitForTimeout(1500);
  if (await pg.$('#cbLogin input')) { await pg.fill('#cbLogin input', 'test'); await pg.click('#cbLogin button'); await pg.waitForTimeout(2500); }
  const wks = [4, 3, 2, 1].map(i => sunday(Date.now() - i * 7 * 864e5));
  await pg.evaluate(async ({ wks }) => {
    const iso = d => new Date(Date.now() + d * 864e5).toISOString().slice(0, 10);
    const db = await window.claude.use('db');
    const A = 'clients/acme/';
    const g = await db.doc('clients/acme').get(); await db.doc('clients/acme').set({ ...(g.exists ? g.data() : {}), sector: 'الطاقة', headcount: 900 });
    const add = async (pre, wk, n, v, dept) => { for (let k = 0; k < n; k++) await db.collection(pre + 'wpulse').add({ wk, a1: v[0], a2: v[1], a3: v[2], dept: dept || '', comment: '', at: new Date().toISOString() }); };
    for (let w = 0; w < 3; w++) { await add(A, wks[w], 6, [4, 4, 4], 'العمليات'); }
    await add(A, wks[3], 6, [3, 2, 3], 'العمليات');
    const peers = [['p1', [4, 4, 4], 200, 150], ['p2', [4, 3, 4], 120, 90], ['p3', [5, 4, 4], 300, 270]];
    for (const [id, v, inv, att] of peers) {
      await db.doc('clients/' + id).set({ name: 'جهة طاقة ' + id, sector: 'الطاقة' });
      for (const wk of wks.slice(1)) await add('clients/' + id + '/', wk, 3, v);
      await db.doc('clients/' + id + '/events/x1').set({ name: 'لقاء', date: iso(-15), invited: inv, attended: att, level_max: 3 });
    }
    await db.doc(A + 'events/e4').set({ name: 'يوم الأسرة', date: iso(-12), invited: 400, attended: 260, level_max: 3 });
  }, { wks });
  await pg.waitForTimeout(5000);

  /* drop alert + sector benchmark (acme) */
  await go('acme', '#dash');
  ok(!!(await pg.$('.fx-al')), 'drop alert shown');
  const alt = (await pg.textContent('.fx-al').catch(() => '')) || ''; console.log(alt.replace(/\s+/g, ' ').slice(0, 260));
  ok(/انخفض نبض الموظفين/.test(alt) && /الوضوح|وضوح/.test(alt), 'alert names the drop and weakest dimension');
  const ideas = await pg.$$('.fx-al [data-al="add"]'); ok(ideas.length >= 1, 'bank ideas suggested (' + ideas.length + ')');
  await shot(pg, '.fx-al', '14-drop-alert');
  const nEv = async () => pg.evaluate(async () => { const db = await window.claude.use('db'); return (await db.collection('clients/acme/events').get()).docs.length; });
  const before = await nEv(); if (ideas[0]) { await ideas[0].click(); await pg.waitForTimeout(1500); } ok((await nEv()) === before + 1, 'idea added to calendar as an event');
  const bench = (await pg.textContent('.fx-bench').catch(() => '')) || ''; console.log(bench.replace(/\s+/g, ' '));
  ok(/متوسط القطاع/.test(bench) && /الطاقة/.test(bench), 'sector benchmark shown');
  await shot(pg, '.fx-bench', '15-sector-bench');
  await pg.click('.fx-al [data-al="seen"]'); await pg.waitForTimeout(1500); ok(!(await pg.$('.fx-al')), 'alert dismissed');
  await pg.waitForTimeout(4500);

  /* said & did (demo) */
  await go('demo', '#dash');
  ok(!!(await pg.$('.fx-yw')), 'said & did panel');
  await pg.click('.fx-yw [data-yw="on"]'); await pg.waitForSelector('.fx-yw .fx-url', { timeout: 6000 });
  const yurl = (await pg.textContent('.fx-yw .fx-url')).trim(); ok(/\/y\/[a-z0-9]{22}$/.test(yurl), 'page link ' + yurl);
  ok((await pg.$$('.fx-yw [data-yw="pick"]')).length > 0, 'pending comments listed');
  await pg.click('.fx-yw [data-yw="pick"]'); await pg.waitForSelector('.fx-ywed');
  await pg.fill('.fx-ywed [data-yf="reply"]', 'أصبحنا نرسل أولويات الربع في رسالة واحدة أول كل شهر.'); await pg.check('.fx-ywed input[value="done"]');
  await pg.click('.fx-ywed [data-yw="save"]'); await pg.waitForTimeout(1500);
  ok(/أصبحنا نرسل/.test(await pg.textContent('.fx-yw')), 'item published');
  await shot(pg, '.fx-yw', '16-said-did');
  await pg.waitForTimeout(5000);
  { const c = await phone(br); const p = await c.newPage(); await p.goto(yurl); const t = await p.textContent('body'); ok(/أصبحنا نرسل/.test(t) && /تم ✓/.test(t), 'public said & did page'); if (SHOTS) await p.screenshot({ path: OUT + '/17-said-did-phone.png', fullPage: true });
    const wcfg = await pg.evaluate(async () => (await (await window.claude.use('db')).doc('config/wpulse').get()).data());
    await p.goto(B + '/p/' + wcfg.tok); ok(/قلتم وفعلنا/.test(await p.textContent('body')), 'pulse page links to said & did'); await c.close(); }

  /* monthly report */
  ok(!!(await pg.$('.fx-rep')), 'monthly report panel');
  const cur = new Date(Date.now() + 3 * 36e5).toISOString().slice(0, 7);
  await pg.selectOption('.fx-rep select[data-rp="month"]', cur); await pg.waitForTimeout(800);
  await pg.click('.fx-rep [data-rp="preview"]'); await pg.waitForSelector('#fxRep .rp-sheet', { timeout: 8000 });
  const rep = await pg.textContent('#fxRep .rp-sheet'); console.log(rep.replace(/\s+/g, ' ').slice(0, 300));
  ok(/الخلاصة/.test(rep) && /مؤشر النبض/.test(rep) && /قلتم وفعلنا/.test(rep), 'report has summary, pulse, said & did');
  if (SHOTS) await pg.screenshot({ path: OUT + '/18-report.png' });
  await pg.click('#fxRep [data-rp="close"]'); ok(!(await pg.$('#fxRep')), 'report closes');
  await pg.click('.fx-rep [data-rp="approve"]'); await pg.waitForTimeout(1500); ok(/معتمد/.test(await pg.textContent('.fx-rep')), 'report approved');
  await pg.waitForTimeout(5000);

  /* new hires (demo, gov) */
  await go('demo', '#gov');
  ok(!!(await pg.$('.fx-nh')), 'new-hire panel');
  await pg.click('.fx-nh [data-nh="form"]');
  const st = new Date(Date.now() + 3 * 36e5 - 31 * 864e5).toISOString().slice(0, 10);
  await pg.fill('[data-nf="name"]', 'ريم العتيبي'); await pg.selectOption('[data-nf="dept"]', 'المالية').catch(() => pg.fill('[data-nf="dept"]', 'المالية'));
  await pg.fill('[data-nf="start"]', st); await pg.fill('[data-nf="phone"]', '0551234567');
  await pg.click('.fx-nh [data-nh="add"]'); await pg.waitForTimeout(1500);
  ok((await pg.$$('.fx-nhrow')).length === 1, 'hire listed');
  ok((await pg.$$('.fx-nhs.due')).length === 3, 'days 1, 7 and 30 due');
  await pg.click('.fx-nhs.due [data-nh="send"]'); await pg.waitForTimeout(1200);
  const op = await pg.evaluate(() => window.__opened.slice(-1)[0] || ''); console.log(decodeURIComponent(op));
  ok(/wa\.me\/966551234567\?text=/.test(op) && /ريم/.test(decodeURIComponent(op)), 'welcome opens WhatsApp to the employee');
  ok((await pg.$$('.fx-nhs.sent')).length === 1, 'step marked sent');
  await shot(pg, '.fx-nh', '19-new-hires');
  await pg.waitForTimeout(5000);
  const tok = await pg.evaluate(async () => { const db = await window.claude.use('db'); return (await db.collection('hires').get()).docs[0].data().tok; });
  { const c = await phone(br); const p = await c.newPage(); await p.goto(B + '/n/' + tok); ok(/شهرك الأول/.test(await p.textContent('body')), 'new-hire day-30 page');
    if (SHOTS) await p.screenshot({ path: OUT + '/20-new-hire-phone.png', fullPage: true });
    for (const g of await p.$$('.sc')) await (await g.$$('button'))[3].click(); await p.click('.go'); await p.waitForSelector('.ok'); ok(/شكراً/.test(await p.textContent('.ok')), 'new-hire answer saved');
    await p.goto(B + '/n/' + tok); ok(!!(await p.$('.ok')), 'second visit shows thanks'); await c.close(); }
  await pg.waitForTimeout(7000); ok(/أجاب عن الأسئلة/.test(await pg.textContent('.fx-nh')), 'panel shows the hire answered');

  /* manager card */
  ok(!!(await pg.$('.fx-mg')), 'manager card panel');
  ok((await pg.$$('.fx-mgprev li')).length === 3, 'three points');
  await pg.fill('.fx-mg [data-mf="q"]', 'ما الذي نحتاج أن نتوقف عنه هذا الشهر؟'); await pg.waitForTimeout(300);
  ok(/نتوقف عنه/.test(await pg.textContent('.fx-mgprev')), 'preview follows edits');
  const [dl] = await Promise.all([pg.waitForEvent('download', { timeout: 8000 }).catch(() => null), pg.click('.fx-mg [data-mg="img"]')]);
  if (dl) { const f = OUT + '/21-manager-card.png'; await dl.saveAs(f); ok(require('fs').statSync(f).size > 20000, 'card image downloaded'); } else ok(false, 'card image downloaded');
  await shot(pg, '.fx-mg', '22-manager-card-panel');
  await pg.waitForTimeout(5000);

  /* phone */
  const ph = await br.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, storageState: await ctx.storageState() });
  await ph.addInitScript(() => { try { localStorage.setItem('cb_guide_seen', '1'); } catch (e) {} });
  const pp = await ph.newPage(); pp.on('pageerror', e => errs.push('phone: ' + e.message));
  for (const h of ['#dash', '#gov']) { await pp.goto(B + '/' + h); await pp.waitForTimeout(5500); const ov = await pp.evaluate(() => document.documentElement.scrollWidth - innerWidth); ok(ov <= 1, 'no horizontal overflow on phone ' + h + ' (' + ov + ')'); }
  await pp.$eval('.fx-nh', e => e.scrollIntoView({ block: 'start' })).catch(() => {}); if (SHOTS) await pp.screenshot({ path: OUT + '/23-phone-new-hires.png' });

  /* client app */
  await pg.goto(B + '/client/#dash'); await pg.waitForTimeout(5000);
  ok(!(await pg.$('.fx-al')) && !(await pg.$('.fx-yw [data-yw]')), 'client app: no alert, said & did read only');
  ok(/أصبحنا نرسل/.test((await pg.textContent('.fx-yw').catch(() => '')) || ''), 'client app shows said & did');
  ok(!!(await pg.$('.fx-rep [data-rp="view"]')), 'client app lists approved report');
  await pg.click('.fx-rep [data-rp="view"]'); await pg.waitForSelector('#fxRep .rp-sheet', { timeout: 5000 }).catch(() => {}); ok(!!(await pg.$('#fxRep .rp-sheet')), 'client app opens report');
  ok(!errs.length, 'no page errors ' + errs.join(' | '));
  await br.close(); console.log(fails.length ? 'FAILED ' + fails.length : 'ALL PASS'); process.exit(fails.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
