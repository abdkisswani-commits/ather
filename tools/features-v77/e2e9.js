// e2e for v77 «ديرتنا 2027» (calendar section, filter, chips, quiz, trips, school holidays, employee calendar, bank rows).
const { chromium } = require('playwright');
const OUT = process.argv[2] || '/tmp/shots'; require('fs').mkdirSync(OUT, { recursive: true });
const B = 'http://localhost:8788';
const fails = []; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails.push(m); };
const SHOTS = process.env.SHOTS !== '0';
(async () => {
  const br = await chromium.launch();
  const ctx = await br.newContext({ viewport: { width: 1366, height: 900 }, deviceScaleFactor: SHOTS ? 2 : 1 });
  await ctx.addInitScript(() => { try { localStorage.setItem('cb_guide_seen', '1'); } catch (e) {} });
  const pg = await ctx.newPage(); const errs = []; pg.on('pageerror', e => errs.push(e.message));
  await pg.goto(B + '/'); await pg.waitForTimeout(1500);
  if (await pg.$('#cbLogin input')) { await pg.fill('#cbLogin input', 'test'); await pg.click('#cbLogin button'); await pg.waitForTimeout(2500); }
  await pg.goto(B + '/#cal'); await pg.reload(); await pg.waitForTimeout(5000);
  ok(!!(await pg.$('#calDirtna')), 'ديرتنا section present');
  const order = await pg.$$eval('.calsecs > details', d => d.map(x => x.id));
  ok(order[0] === 'calDirtna' && order.includes('calY300'), 'section order keeps all sections: ' + order.join(','));
  const cards = await pg.$$eval('#calDirtna .drc', c => c.length);
  ok(cards === 13, 'stations in section (' + cards + ')');
  const chipTxt = await pg.$$eval('button, .chip', b => b.map(x => x.textContent).filter(t => /^ديرتنا \(\d+\)$/.test(t)));
  ok(chipTxt.length === 1 && chipTxt[0] === 'ديرتنا (13)', 'filter chip ' + chipTxt);
  const y3 = await pg.$$eval('button, .chip', b => b.map(x => x.textContent).filter(t => /^300 عام \(\d+\)$/.test(t)));
  ok(y3[0] === '300 عام (15)', '300 chip count unchanged ' + y3);
  const n = await pg.evaluate(() => CAL.length).catch(() => null);
  const total = await pg.$$eval('.calcard, [data-cal]', c => c.length).catch(() => 0);
  // open section, filter on
  await pg.click('#calDirtna > summary'); await pg.waitForTimeout(300);
  await pg.click('#calDirtna .row .btn'); await pg.waitForTimeout(800);
  const pressed = await pg.$eval('#calDirtna .row .btn', b => b.getAttribute('aria-pressed'));
  ok(pressed === 'true', 'filter toggled from section');
  const drk = await pg.$$eval('.chip.drk', c => c.length);
  ok(drk >= 13, 'card chips ديرتنا shown (' + drk + ')');
  await pg.click('#calDirtna .row .btn'); await pg.waitForTimeout(800);
  const sch = await pg.$$eval('.chip.schk', c => c.length);
  ok(sch > 0, 'school-holiday chips on cards (' + sch + ')');
  // quiz
  await pg.$$eval('#calDirtna details.calplan', d => d.forEach(x => x.open = true));
  const q = await pg.$$eval('#calDirtna .drq li', l => l.length);
  ok(q === 39, 'quiz questions (' + q + ')');
  const dest0 = await pg.$$eval('#calDirtna .drd', d => d.length);
  ok(dest0 >= 5, 'trips for Riyadh + neighbours (' + dest0 + ')');
  await pg.selectOption('#calDirtna select', 'عسير'); await pg.waitForTimeout(800);
  await pg.$$eval('#calDirtna details', d => d.forEach(x => x.open = true));
  const home = await pg.$$eval('#calDirtna .drd.home b', d => d.map(x => x.textContent));
  ok(home.includes('رجال ألمع'), 'region selector switches trips: ' + home.join('،'));
  ok(await pg.evaluate(() => Object.keys(localStorage).some(k => k.startsWith('cb_dr_reg_') && localStorage[k] === 'عسير')), 'region saved per client');
  const rows = await pg.$$eval('#calDirtna .tbl tbody tr', r => r.length);
  ok(rows === 6, 'school holiday table rows (' + rows + ')');
  // employee calendar
  const [pop] = await Promise.all([ctx.waitForEvent('page'), pg.click('#calDirtna button.primary:has-text("افتح تقويم الموظفين")')]);
  await pop.waitForTimeout(800);
  const secs = await pop.$$eval('section.m', s => s.length);
  ok(secs === 12, 'employee calendar has 12 months (' + secs + ')');
  const txt = await pop.textContent('body');
  ok(/إجازة منتصف العام الدراسي/.test(txt) && /جمعة خامسة/.test(txt) && /ديرتنا هذا الشهر/.test(txt), 'employee calendar carries holidays, fifth Fridays and regions');
  ok(!/Claude/i.test(txt), 'no Claude mention in employee calendar');
  if (SHOTS) await pop.screenshot({ path: OUT + '/82-dr-empcal.png', fullPage: true });
  await pop.close();
  // bank rows
  await pg.evaluate(() => localStorage.setItem('cb_client', 'acme')); await pg.goto(B + '/#bank'); await pg.reload(); await pg.waitForTimeout(5000);
  const bt = await pg.evaluate(() => document.querySelector('#v-bank') ? document.querySelector('#v-bank').innerText : '');
  await pg.fill('#v-bank input[placeholder^="ابحث"]', 'السدو'); await pg.waitForTimeout(800);
  const m181 = /181\s*فكرة/.test(bt) && /0\s*تكرار مع فعاليات التقويم الـ140/.test(bt), sadu = (await pg.evaluate(() => document.querySelector('#v-bank').innerText)).includes('ورشة السدو');
  ok(m181 && sadu, 'bank shows 181 ideas incl. new rows (181:' + m181 + ', السدو:' + sadu + ')');
  if (SHOTS) {
    await pg.evaluate(() => localStorage.setItem('cb_client', 'acme')); await pg.goto(B + '/#cal'); await pg.reload(); await pg.waitForTimeout(4500);
    await pg.addStyleTag({ content: '.top{position:static!important}' });
    await pg.$eval('#calDirtna', d => d.open = true); await pg.waitForTimeout(400);
    await (await pg.$('#calDirtna')).screenshot({ path: OUT + '/80-dr-section.png' });
    const m = await br.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
    await m.addInitScript(() => { try { localStorage.setItem('cb_guide_seen', '1'); } catch (e) {} });
    const mp = await m.newPage(); await mp.goto(B + '/');
    await mp.waitForTimeout(1500); if (await mp.$('#cbLogin input')) { await mp.fill('#cbLogin input', 'test'); await mp.click('#cbLogin button'); await mp.waitForTimeout(2500); }
    await mp.goto(B + '/#cal'); await mp.reload(); await mp.waitForTimeout(5000);
    await mp.addStyleTag({ content: '.top{position:static!important}' });
    await mp.click('#calDirtna > summary'); await mp.waitForTimeout(400);
    await (await mp.$('#calDirtna')).screenshot({ path: OUT + '/81-dr-phone.png' });
  }
  ok(errs.length === 0, 'no page errors ' + errs.join(' | '));
  console.log(fails.length ? 'FAILED ' + fails.length : 'ALL PASS'); await br.close(); process.exit(fails.length ? 1 : 0);
})();
