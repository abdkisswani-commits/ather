// e2e for v65: health indicator, QR rating, weekly pulse. node test/e2e.js <outdir>
const { chromium } = require('playwright');
const OUT = process.argv[2] || '/tmp/shots'; require('fs').mkdirSync(OUT, { recursive: true });
const B = 'http://localhost:8788';
const sunday = t => { const x = t + 3 * 36e5, d = new Date(x); return new Date(x - d.getUTCDay() * 864e5).toISOString().slice(0, 10); };
const fails = []; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails.push(m); };
const SHOTS = process.env.SHOTS !== '0';
async function answer(br, url, vals, comment) {
  const c = await br.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const p = await c.newPage(); await p.goto(url);
  const groups = await p.$$('.sc'); for (let i = 0; i < groups.length; i++) await (await groups[i].$$('button'))[vals[i % vals.length] - 1].click();
  if (comment) await p.fill('#cm', comment);
  await p.click('.go'); await p.waitForSelector('.ok', { timeout: 5000 });
  const txt = await p.textContent('.ok');
  await p.goto(url); const again = await p.$('.ok') ? (await p.textContent('.ok')) : '';
  await c.close(); return { txt, again };
}
(async () => {
  const br = await chromium.launch();
  const ctx = await br.newContext({ viewport: { width: 1366, height: 900 } });
  await ctx.addInitScript(()=>{try{localStorage.setItem('cb_guide_seen','1')}catch(e){}});
  const pg = await ctx.newPage(); const errs = []; pg.on('pageerror', e => errs.push(e.message));
  await pg.goto(B + '/'); await pg.fill('#cbLogin input', 'test'); await pg.click('#cbLogin button'); await pg.waitForTimeout(2500);
  const wks = [6, 5, 4, 3, 2, 1].map(i => sunday(Date.now() - i * 7 * 864e5));
  await pg.evaluate(async ({ wks }) => {
    const iso = d => new Date(Date.now() + d * 864e5).toISOString().slice(0, 10);
    const db = await window.claude.use('db');
    await db.doc('clients/acme').set({ name: 'شركة النخبة للطاقة', sector: 'الطاقة', city: 'الرياض' });
    await db.doc('clients/nour').set({ name: 'مجموعة نور الصحية', sector: 'الصحة', city: 'جدة' });
    const A = 'clients/acme/', N = 'clients/nour/';
    await db.doc(A + 'config/annual').set({ status: 'submitted', sel: { a: 1, b: 1 }, submitted: { by: 'سارة', title: 'مديرة الموارد البشرية', date: iso(-16) } });
    await db.doc(A + 'events/e1').set({ name: 'يوم التأسيس', date: iso(-10), type: 'مناسبة وطنية أو دينية', level_max: 3 });
    await db.doc(A + 'events/e2').set({ name: 'لقاء الرئيس التنفيذي المفتوح', date: iso(-20), type: 'لقاء قيادي', level_max: 3 });
    await db.doc(A + 'events/e3').set({ name: 'تحدي الخطوات', date: iso(-30), type: 'تحدٍّ ممتد', level_max: 3 });
    await db.doc(N + 'config/annual').set({ status: 'approved', sel: { a: 1 } });
    await db.doc(N + 'events/n1').set({ name: 'يوم الصحة العالمي', date: iso(-6), type: 'يوم عالمي', invited: 200, attended: 160, interacted: 90, level_max: 3 });
    await db.doc(N + 'events/n2').set({ name: 'ليلة رمضانية للموظفين', date: iso(12), type: 'فعالية داخلية', level_max: 3 });
    for (let i = 0; i < 8; i++) await db.collection(N + 'responses').add({ eventId: 'n1', phase: 'post', q1: 4, q2: 5, q3: 4 + (i % 2), q4: 4, at: new Date().toISOString(), src: 'qr' });
    const base = [[3.4, 3.1, 3.0], [3.5, 3.2, 3.1], [3.3, 3.3, 3.0], [3.9, 3.6, 3.4], [4.0, 3.8, 3.5], [4.1, 3.7, 3.6]];
    const cm = ['نحتاج وضوحاً أكثر في أولويات الربع', 'شكراً على لقاء الرئيس التنفيذي', 'أتمنى رسائل أقل وأوضح', 'فعالية التأسيس كانت رائعة', 'الإدارة أصبحت أقرب', 'نحتاج متابعة لمقترحاتنا'];
    for (let w = 0; w < wks.length; w++) for (let k = 0; k < 7 + w; k++) {
      const j = v => Math.max(1, Math.min(5, Math.round(v + ((k * 7 + w) % 3 - 1) * 0.6)));
      await db.collection('wpulse').add({ wk: wks[w], a1: j(base[w][0]), a2: j(base[w][1]), a3: j(base[w][2]), comment: k < 2 ? cm[(w + k) % 6] : '', at: new Date().toISOString() });
    }
    await db.doc('events/demoTasis').set({ name: 'احتفال يوم التأسيس', date: wks[3], type: 'مناسبة وطنية أو دينية', level_max: 3, invited: 300, attended: 240 });
    localStorage.setItem('cb_guide_seen', '1');
  }, { wks });
  await pg.waitForTimeout(800);

  /* 1) health on command center */
  await pg.evaluate(() => { location.hash = '#start'; }); await pg.waitForTimeout(2500);
  const hl = await pg.$$eval('.cc-card', cs => cs.map(c => ({ n: (c.querySelector('.cc-nm b') || {}).textContent, h: c.querySelector('.fx-hl') ? c.querySelector('.fx-hl').className + ' | ' + c.querySelector('.fx-hl').innerText.replace(/\s+/g, ' ') : null })));
  console.log(JSON.stringify(hl, null, 1));
  const acme = hl.find(x => /النخبة/.test(x.n)), nour = hl.find(x => /نور/.test(x.n));
  ok(acme && /bad/.test(acme.h) && /16 يوماً/.test(acme.h), 'acme flagged red for approval waiting 16 days');
  ok(nour && /\bok\b/.test(nour.h), 'nour is green');
  ok(!!(await pg.$('.fx-hsum')), 'summary line present');
  if (SHOTS) await pg.screenshot({ path: OUT + '/1-health.png', fullPage: false });

  /* 2) QR rating for demo event via the row shortcut */
  await pg.evaluate(() => { localStorage.setItem('cb_client', 'demo'); }); await pg.goto(B + '/#events'); await pg.waitForTimeout(3000);
  const qb = await pg.$('#eventsList tr[data-ev="demoTasis"] .fx-qrbtn'); ok(!!qb, 'QR shortcut on event row');
  await qb.click(); await pg.waitForTimeout(1500);
  ok(!!(await pg.$('.fx-qrbox [data-fx="mkq"]')), 'QR create button in pulse tool');
  await pg.click('.fx-qrbox [data-fx="mkq"]'); await pg.waitForSelector('.fx-qrbox .fx-qr', { timeout: 6000 });
  const url = await pg.textContent('.fx-qrbox .fx-url'); ok(/\/q\/[a-z0-9]{22}$/.test(url.trim()), 'QR link ' + url.trim());
  await pg.$eval('.fx-qrbox', e => e.scrollIntoView({ block: 'center' })); await pg.waitForTimeout(2500);
  if (SHOTS) await pg.screenshot({ path: OUT + '/2-qr-panel.png' });
  const r1 = await answer(br, url.trim(), [5, 4, 4, 5], 'التنظيم ممتاز والوقت مناسب');
  ok(/شكراً/.test(r1.txt), 'public QR answer accepted'); ok(/شكراً/.test(r1.again), 'second visit shows already answered');
  for (const v of [[4, 4, 3, 4], [3, 5, 4, 4], [5, 5, 5, 5], [4, 3, 4, 3]]) await answer(br, url.trim(), v);
  await pg.waitForTimeout(6000);
  const cnt = await pg.textContent('.fx-qrbox .fx-stat b'); ok(cnt.trim() === '5', 'platform shows 5 QR answers, got ' + cnt);
  const live = await pg.$eval('#live-pulse', e => e.innerText).catch(() => ''); console.log('live box:', live.replace(/\s+/g, ' ').slice(0, 200));
  // public page screenshot
  { const c = await br.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true }); const p = await c.newPage(); await p.goto(url.trim()); if (SHOTS) await p.screenshot({ path: OUT + '/3-qr-public-phone.png', fullPage: true }); await c.close(); }

  /* 3) weekly pulse */
  await pg.goto(B + '/#dash'); await pg.waitForTimeout(3000);
  ok(!!(await pg.$('.fx-wp [data-fx="wpOn"]')), 'weekly pulse enable button');
  await pg.click('.fx-wp [data-fx="wpOn"]'); await pg.waitForSelector('.fx-wp .fx-chart', { timeout: 6000 });
  const wurl = (await pg.textContent('.fx-wp .fx-url')).trim(); ok(/\/p\/[a-z0-9]{22}$/.test(wurl), 'pulse link ' + wurl);
  for (const v of [[4, 4, 4], [5, 4, 3], [4, 5, 4], [3, 4, 4], [5, 5, 4]]) { const r = await answer(br, wurl, v); if (!/شكراً/.test(r.txt)) ok(false, 'pulse answer'); }
  await pg.waitForTimeout(7000);
  const tiles = await pg.$$eval('.fx-wp .fx-tile', t => t.map(x => x.innerText.replace(/\s+/g, ' ')));
  console.log(tiles); ok(tiles.length === 4 && !/^مؤشر النبض —/.test(tiles[0]), 'tiles show values');
  const ins = await pg.textContent('.fx-wp .fx-ins').catch(() => ''); console.log('insight:', ins); ok(!!ins, 'insight line');
  await pg.$eval('.fx-wp', e => e.scrollIntoView({ block: 'start' })); await pg.evaluate(() => scrollBy(0, -80));
  if (SHOTS) await pg.screenshot({ path: OUT + '/4-weekly-pulse.png' });
  { const c = await br.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true }); const p = await c.newPage(); await p.goto(wurl); if (SHOTS) await p.screenshot({ path: OUT + '/5-pulse-public-phone.png', fullPage: true }); await c.close(); }

  /* 4) phone view of the platform */
  const ph = await br.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, storageState: await ctx.storageState() });
  await ph.addInitScript(()=>{try{localStorage.setItem('cb_guide_seen','1')}catch(e){}});
  const pp = await ph.newPage(); pp.on('pageerror', e => errs.push('phone: ' + e.message));
  await pp.goto(B + '/#dash'); await pp.waitForTimeout(4000); await pp.$eval('.fx-wp', e => e.scrollIntoView({ block: 'start' })).catch(() => {});
  const ov = await pp.evaluate(() => document.documentElement.scrollWidth - innerWidth); ok(ov <= 1, 'no horizontal overflow on phone dash (' + ov + ')');
  if (SHOTS) await pp.screenshot({ path: OUT + '/6-phone-pulse.png' });
  await pp.goto(B + '/#start'); await pp.waitForTimeout(3500); await pp.$eval('.fx-hsum', e => e.scrollIntoView({ block: 'start' })).catch(() => {});
  if (SHOTS) await pp.screenshot({ path: OUT + '/7-phone-health.png' });

  /* 5) client app preview shows the pulse read-only */
  await pg.goto(B + '/client/#dash'); await pg.waitForTimeout(4000);
  const cl = await pg.$('.fx-wp'); ok(!!cl, 'client app shows weekly pulse');
  ok(!(await pg.$('.fx-wp [data-fx="wpOff"]')), 'client app has no stop button');
  if (cl && SHOTS) { await cl.scrollIntoViewIfNeeded(); await pg.screenshot({ path: OUT + '/8-client-app-pulse.png' }); }

  ok(!errs.length, 'no page errors ' + errs.join(' | '));
  await br.close();
  console.log(fails.length ? 'FAILED ' + fails.length : 'ALL PASS');
  process.exit(fails.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
