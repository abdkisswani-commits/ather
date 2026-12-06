// e2e for v67 (run after e2e.js on the same server): coordinator links, dept pulse + ranking, ROI.
const { chromium } = require('playwright');
const OUT = process.argv[2] || '/tmp/shots'; require('fs').mkdirSync(OUT, { recursive: true });
const B = 'http://localhost:8788';
const fails = []; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails.push(m); };
const SHOTS = process.env.SHOTS !== '0';
const phone = br => br.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
async function pulse(br, url, vals, dept) {
  const c = await phone(br); const p = await c.newPage(); await p.goto(url);
  const groups = await p.$$('.sc'); for (let i = 0; i < groups.length; i++) await (await groups[i].$$('button'))[vals[i % vals.length] - 1].click();
  if (dept) await p.selectOption('#dp', dept);
  await p.click('.go'); await p.waitForSelector('.ok', { timeout: 5000 }); await c.close();
}
(async () => {
  const br = await chromium.launch();
  const ctx = await br.newContext({ viewport: { width: 1366, height: 900 } });
  await ctx.addInitScript(() => { try { localStorage.setItem('cb_guide_seen', '1'); localStorage.setItem('cb_client', 'demo'); } catch (e) {} });
  const pg = await ctx.newPage(); const errs = []; pg.on('pageerror', e => errs.push(e.message));
  await pg.goto(B + '/'); await pg.waitForTimeout(1500);
  if (await pg.$('#cbLogin input')) { await pg.fill('#cbLogin input', 'test'); await pg.click('#cbLogin button'); }
  await pg.waitForTimeout(2500);
  await pg.evaluate(async () => {
    const iso = d => new Date(Date.now() + d * 864e5).toISOString().slice(0, 10);
    const db = await window.claude.use('db');
    const g = await db.doc('config/gov').get(); const cur = g.exists ? g.data() : {};
    await db.doc('config/gov').set({ ...cur, depts: [{ dept: 'المالية', name: 'أحمد السبيعي', note: '' }, { dept: 'التقنية', name: 'منى القحطاني', note: '' }, { dept: 'المبيعات', name: 'خالد', note: '' }] });
    await db.doc('events/upMonth').set({ name: 'لقاء الرئيس التنفيذي الفصلي', date: iso(9), type: 'لقاء قيادي', level_max: 3 });
    await db.doc('events/pastWk').set({ name: 'ورشة القيم المؤسسية', date: iso(-4), type: 'ورشة', level_max: 3 });
  });
  await pg.waitForTimeout(4500); await pg.reload(); await pg.waitForTimeout(3500);

  /* coordinator links in governance */
  await pg.evaluate(() => { location.hash = '#gov'; }); await pg.waitForTimeout(3000);
  ok(!!(await pg.$('.fx-cl')), 'coordinator links panel in governance');
  await pg.click('.fx-cl [data-cl="all"]');
  await pg.waitForFunction(() => document.querySelectorAll('.fx-cl [data-cl="copy"]').length === 3, null, { timeout: 8000 }).catch(() => {});
  ok((await pg.$$('.fx-cl [data-cl="copy"]')).length === 3, 'links created for 3 departments');
  const links = await pg.evaluate(async () => { const db = await window.claude.use('db'); return (await db.doc('config/coordlinks').get()).data(); });
  ok(links && /^[a-z0-9]{22}$/.test(links['المالية'] || ''), 'coordlinks stored');
  await pg.$eval('.fx-cl', e => e.scrollIntoView({ block: 'start' })); await pg.evaluate(() => scrollBy(0, -80));
  if (SHOTS) await pg.screenshot({ path: OUT + '/9-coord-links.png' });
  await pg.waitForTimeout(5000); // shim sync to server

  /* coordinator public page */
  for (const [d, inv, att] of [['المالية', 40, 34], ['التقنية', 50, 22], ['المبيعات', 30, 27]]) {
    const c = await phone(br); const p = await c.newPage(); p.on('pageerror', e => errs.push('coord: ' + e.message));
    await p.goto(B + '/m/' + links[d]);
    const t = await p.textContent('body');
    if (d === 'المالية') { ok(/لقاء الرئيس التنفيذي الفصلي/.test(t), 'coordinator sees upcoming event'); ok(/wa\.me/.test(await p.content()), 'WhatsApp share link'); }
    const f = await p.$('form.attf[data-e="pastWk"]');
    ok(!!f, d + ': attendance form');
    if (f) { await (await f.$('[name="i"]')).fill(String(inv)); await (await f.$('[name="a"]')).fill(String(att)); await (await f.$('button')).click(); await p.waitForTimeout(1500); ok(/محفوظ/.test(await f.textContent('.sv')), d + ': saved'); }
    if (d === 'المبيعات') { await p.reload(); const b = await p.textContent('body'); if (SHOTS) await p.screenshot({ path: OUT + '/10-coord-phone.png', fullPage: true }); ok(/90%/.test(b), 'coordinator ranking shows 90%'); }
    await c.close();
  }

  /* pulse by department */
  await pg.evaluate(() => { location.hash = '#dash'; }); await pg.waitForTimeout(5000);
  const wurl = (await pg.textContent('.fx-wp .fx-url')).trim();
  await pg.waitForTimeout(5000); // wp depts sync
  for (let i = 0; i < 5; i++) await pulse(br, wurl, [5, 4, 4], 'المالية');
  for (let i = 0; i < 6; i++) await pulse(br, wurl, [3, 2, 3], 'التقنية');
  for (let i = 0; i < 2; i++) await pulse(br, wurl, [4, 4, 4], 'المبيعات');
  await pg.waitForTimeout(9000);
  const rows = await pg.$$eval('.fx-dp tbody tr', r => r.map(x => x.innerText.replace(/\s+/g, ' ')));
  console.log(rows);
  ok(rows.length === 3, 'department table rows');
  ok(/المبيعات/.test(rows[0] || '') && /90%/.test(rows[0] || ''), 'sales ranked first by attendance');
  const sales = rows.find(r => /المبيعات/.test(r)) || '';
  ok(/أقل من 5/.test(sales), 'sales pulse hidden below 5 answers');
  const fin = rows.find(r => /المالية/.test(r)) || ''; ok(/\b(7\d|8\d)\b/.test(fin), 'finance pulse index shown');
  await pg.$eval('.fx-dp', e => e.scrollIntoView({ block: 'start' })); await pg.evaluate(() => scrollBy(0, -80));
  if (SHOTS) await pg.screenshot({ path: OUT + '/11-dept-pulse.png' });

  /* ROI */
  ok(!!(await pg.$('.fx-roi')), 'ROI card on dashboard');
  await pg.$eval('.fx-roi .fx-assume', d => d.open = true);
  await pg.fill('.fx-roi [data-roi="hc"]', '500'); await pg.fill('.fx-roi [data-roi="sal"]', '15000'); await pg.fill('.fx-roi [data-roi="cost"]', '400000');
  await pg.waitForTimeout(1500);
  const tot = await pg.textContent('.fx-roi [data-out="tot"]'), roi = await pg.textContent('.fx-roi [data-out="roi"]');
  // s1=500*.12*.1*180000*.4=432000; s2=500*5*.1*750=187500; s3=500*.6*.5*46*(180000/1840)=675000 -> 1,294,500
  console.log('ROI', tot, roi); ok(/1,294,500/.test(tot), 'ROI total computed'); ok(/\+224%/.test(roi), 'ROI percent');
  await pg.$eval('.fx-roi', e => { e.scrollIntoView({ block: 'start' }); e.querySelector('.fx-assume').open = false; e.querySelector('.fx-part').open = true; }); await pg.evaluate(() => scrollBy(0, -80));
  if (SHOTS) await pg.screenshot({ path: OUT + '/12-roi.png' });
  await pg.waitForTimeout(5000); await pg.reload(); await pg.waitForTimeout(5000);
  ok((await pg.inputValue('.fx-roi [data-roi="sal"]').catch(() => '')) === '15000', 'ROI assumptions saved');

  /* phone */
  const ph = await br.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, storageState: await ctx.storageState() });
  await ph.addInitScript(() => { try { localStorage.setItem('cb_guide_seen', '1'); } catch (e) {} });
  const pp = await ph.newPage(); pp.on('pageerror', e => errs.push('phone: ' + e.message));
  await pp.goto(B + '/#dash'); await pp.waitForTimeout(5000);
  const ov = await pp.evaluate(() => document.documentElement.scrollWidth - innerWidth); ok(ov <= 1, 'no horizontal overflow on phone dash (' + ov + ')');
  await pp.$eval('.fx-roi', e => e.scrollIntoView({ block: 'start' })).catch(() => {}); if (SHOTS) await pp.screenshot({ path: OUT + '/13-phone-roi.png' });
  await pp.goto(B + '/#gov'); await pp.waitForTimeout(4000);
  const ov2 = await pp.evaluate(() => document.documentElement.scrollWidth - innerWidth); ok(ov2 <= 1, 'no horizontal overflow on phone gov (' + ov2 + ')');

  /* client app: no ROI */
  await pg.goto(B + '/client/#dash'); await pg.waitForTimeout(4500);
  ok(!(await pg.$('.fx-roi')), 'client app hides ROI');
  ok(!errs.length, 'no page errors ' + errs.join(' | '));
  await br.close(); console.log(fails.length ? 'FAILED ' + fails.length : 'ALL PASS'); process.exit(fails.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
