// e2e for v70 (run after e2e.js … e2e4.js on the same server).
const { chromium } = require('playwright');
const OUT = process.argv[2] || '/tmp/shots'; require('fs').mkdirSync(OUT, { recursive: true });
const B = 'http://localhost:8788';
const fails = []; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails.push(m); };
const SHOTS = process.env.SHOTS !== '0';
const phone = br => br.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
const shot = async (pg, sel, name) => { if (!SHOTS) return; await pg.$eval(sel, e => e.scrollIntoView({ block: 'start' })).catch(() => {}); await pg.evaluate(() => scrollBy(0, -80)); await pg.waitForTimeout(300); const el = await pg.$(sel); if (el) await el.screenshot({ path: OUT + '/' + name + '.png' }); };
const iso = d => new Date(Date.now() + 3 * 36e5 + d * 864e5).toISOString().slice(0, 10);
(async () => {
  const br = await chromium.launch();
  const ctx = await br.newContext({ viewport: { width: 1366, height: 900 }, deviceScaleFactor: SHOTS ? 2 : 1 });
  await ctx.addInitScript(() => { try { localStorage.setItem('cb_guide_seen', '1'); } catch (e) {} });
  let wxCalls = 0;
  await ctx.route('https://api.open-meteo.com/**', r => { wxCalls++; const u = new URL(r.request().url()); const d = u.searchParams.get('start_date');
    r.fulfill({ contentType: 'application/json', body: JSON.stringify({ daily: { time: [d], temperature_2m_max: [41.3], precipitation_sum: [0], precipitation_probability_max: [5], wind_speed_10m_max: [18] } }) }); });
  await ctx.route('https://air-quality-api.open-meteo.com/**', r => r.fulfill({ contentType: 'application/json', body: JSON.stringify({ hourly: { time: ['x'], dust: [40, 220, 90] } }) }));
  const pg = await ctx.newPage(); const errs = []; pg.on('pageerror', e => errs.push(e.message));
  pg.on('dialog', d => d.accept());
  const go = async (cid, hash) => { await pg.evaluate(c => localStorage.setItem('cb_client', c), cid); await pg.goto(B + '/' + hash); await pg.reload(); await pg.waitForTimeout(5000); };
  await pg.goto(B + '/'); await pg.waitForTimeout(1500);
  if (await pg.$('#cbLogin input')) { await pg.fill('#cbLogin input', 'test'); await pg.click('#cbLogin button'); await pg.waitForTimeout(2500); }
  await pg.evaluate(async ({ d3, d12 }) => {
    const db = await window.claude.use('db');
    await db.doc('events/out1').set({ name: 'رحلة برية للموظفين', date: d3, type: 'ترفيهي' });
    await db.doc('events/in1').set({ name: 'ورشة نظام الحضور المرن', date: d12, type: 'ورشة' });
  }, { d3: iso(3), d12: iso(12) });
  await pg.waitForTimeout(5000);
  await go('demo', '#events');

  /* 1) glossary */
  ok(!!(await pg.$('.fx-gl')), 'glossary panel in events');
  await pg.fill('.fx-gl [data-gf="term"]', 'رأس المال البشري'); await pg.fill('.fx-gl [data-gf="avoid"]', 'الموارد البشرية، شؤون الموظفين'); await pg.fill('.fx-gl [data-gf="def"]', 'اسم الإدارة المعتمد');
  await pg.click('.fx-gl [data-gl="add"]'); await pg.waitForTimeout(1500);
  ok((await pg.$$('.fx-glt tbody tr')).length === 1, 'term added to glossary');
  await pg.fill('.fx-gl [data-gf="term"]', 'رأس المال البشري'); await pg.click('.fx-gl [data-gl="add"]'); await pg.waitForTimeout(1000);
  ok((await pg.$$('.fx-glt tbody tr')).length === 1, 'duplicate term refused');
  await pg.fill('.fx-cc [data-cf="text"]', 'تدعوكم الموارد البشرية إلى ورشة يوم الأحد الساعة 10 صباحاً. سجّل من الرابط.'); await pg.waitForTimeout(800);
  const gv = await pg.$$eval('.fx-cc .fx-glv', l => l.map(x => x.textContent));
  ok(gv.length === 1 && /رأس المال البشري/.test(gv[0]), 'clarity checker flags the avoided term (' + gv.join(' | ') + ')');
  const gp = await pg.evaluate(() => window.__fxGloss()); ok(/رأس المال البشري/.test(gp) && /الموارد البشرية/.test(gp), 'glossary text available to the AI prompt');
  const src = await pg.content(); ok(src.includes("(window.__fxGloss?window.__fxGloss():'')"), 'clarity AI prompt includes glossary');
  await shot(pg, '.fx-gl', '30-glossary');
  await shot(pg, '.fx-cc', '31-clarity-glossary');
  await pg.fill('.fx-cc [data-cf="text"]', 'يدعوكم رأس المال البشري إلى ورشة.'); await pg.waitForTimeout(500);
  ok((await pg.$$('.fx-cc .fx-glv')).length === 0, 'flag clears when the approved term is used');

  /* 2) comprehension quiz */
  ok(!!(await pg.$('.fx-qz')), 'quiz panel');
  await pg.click('.fx-qz [data-qz="new"]'); await pg.waitForTimeout(500);
  await pg.fill('.fx-qz [data-qf="title"]', 'نظام الحضور المرن');
  const QZ = [['متى يبدأ النظام؟', ['1 يناير', '1 فبراير', '1 مارس'], 1], ['كم ساعة مرونة يومياً؟', ['ساعة', 'ساعتان', 'ثلاث ساعات'], 1], ['أين تسجّل الحضور؟', ['تطبيق الجهة', 'البريد', 'الورق'], 0]];
  for (let i = 0; i < 3; i++) { await pg.fill(`.fx-qz [data-qf="q${i}"]`, QZ[i][0]); for (let j = 0; j < 3; j++) await pg.fill(`.fx-qz [data-qf="o${i}_${j}"]`, QZ[i][1][j]); await pg.check(`.fx-qz input[name="qzc${i}"][value="${QZ[i][2]}"]`); }
  await shot(pg, '.fx-qz', '32-quiz-form');
  await pg.click('.fx-qz [data-qz="make"]'); await pg.waitForTimeout(1500);
  const qtok = await pg.evaluate(async () => (await (await window.claude.use('db')).doc('config/quiz').get()).data().items[0].tok);
  ok(/^[a-z0-9]{22}$/.test(qtok), 'quiz link created');
  await pg.waitForTimeout(5000);
  const answers = [[1, 1, 0], [1, 0, 0], [0, 0, 0], [1, 0, 0], [1, 1, 0], [1, 0, 0]];
  for (let n = 0; n < answers.length; n++) {
    const c = n === 0 ? await phone(br) : await br.newContext(); const p = await c.newPage(); await p.goto(B + '/k/' + qtok);
    if (n === 0) { const html = await p.content(); ok(!/"a":/.test(html) && /متى يبدأ النظام/.test(html), 'public page shows questions without the answer key'); if (SHOTS) await p.screenshot({ path: OUT + '/33-quiz-phone.png' }); }
    for (let i = 0; i < 3; i++) await p.click(`.ko[data-k="${i}"] button[data-v="${answers[n][i]}"]`);
    await p.click('.go'); await p.waitForTimeout(700);
    if (n === 0) { const t = await p.textContent('body'); ok(/أصبت 3 من 3/.test(t) && /1 فبراير/.test(t), 'employee sees score and right answers'); if (SHOTS) await p.screenshot({ path: OUT + '/34-quiz-done-phone.png' });
      await p.goto(B + '/k/' + qtok); ok(!(await p.$('#f')) && /الإجابات الصحيحة/.test(await p.textContent('body')), 'second visit shows answers, no second form'); }
    await c.close();
  }
  await pg.waitForTimeout(7000);
  const qt = (await pg.textContent('.fx-qz')).replace(/\s+/g, ' '); console.log(qt.slice(0, 300));
  ok(/6 إجابات/.test(qt), 'responses counted');
  const bars = await pg.$$eval('.fx-qzbars > div', l => l.map(x => x.className + ':' + x.querySelector('b').textContent));
  ok(bars.length === 3 && bars[0] === ':83%' && bars[1] === 'low:33%' && bars[2] === ':100%', 'per-question understanding (' + bars.join(' ') + ')');
  ok((await pg.$$('.fx-qzlow')).length === 1, 'one clarification suggested (under 70%)');
  await pg.click('.fx-qz [data-qz="clar"]'); await pg.waitForTimeout(3000);
  const ai = await pg.textContent('.fx-qzai').catch(() => ''); ok(ai.length > 10, 'clarification message drafted');
  await shot(pg, '.fx-qz', '35-quiz-results');

  /* 3) readiness + weather */
  ok(!!(await pg.$('.fx-rd')), 'readiness panel');
  const rows = await pg.$$eval('.fx-rdrow', l => l.map(x => x.dataset.e)); ok(rows.includes('out1') && rows.includes('in1'), 'upcoming events listed (' + rows.join(',') + ')');
  await pg.waitForTimeout(2500);
  const r1 = (await pg.textContent('.fx-rdrow[data-e="out1"]')).replace(/\s+/g, ' '); console.log(r1.slice(0, 260));
  ok(/خارجية/.test(r1), 'outdoor type guessed from the name');
  ok(wxCalls >= 1 && /العظمى 41°/.test(r1) && /حرارة عالية متوقعة/.test(r1) && /غبار متوقع/.test(r1), 'weather fetched and heat + dust warning shown');
  const r2 = (await pg.textContent('.fx-rdrow[data-e="in1"]')).replace(/\s+/g, ' '); ok(/داخلية/.test(r2) && !/العظمى/.test(r2), 'indoor event: no weather');
  await pg.click('.fx-rdrow[data-e="out1"] [data-rd="toggle"]'); await pg.waitForTimeout(800);
  const items = await pg.$$('.fx-rdrow[data-e="out1"] [data-rdk]'); ok(items.length === 11, 'outdoor checklist has 11 items (' + items.length + ')');
  for (const k of ['date', 'msg', 'permit', 'safety']) await pg.check(`.fx-rdrow[data-e="out1"] [data-rdk="${k}"]`);
  await pg.fill('.fx-rdrow[data-e="out1"] [data-rdw="permit"]', 'أبو فهد');
  await pg.click('.fx-rdrow[data-e="out1"] [data-rd="save"]'); await pg.waitForTimeout(1500);
  const saved = await pg.evaluate(async () => (await (await window.claude.use('db')).doc('config/ready').get()).data().ev.out1);
  ok(Object.keys(saved.done).length === 4 && saved.who.permit === 'أبو فهد' && saved.type === 'out', 'checklist saved');
  ok(/36%/.test(await pg.textContent('.fx-rdrow[data-e="out1"] .fx-rdpct')), 'readiness percent 4/11 = 36%');
  await shot(pg, '.fx-rd', '36-readiness');
  await pg.selectOption('.fx-rdrow[data-e="out1"] [data-rdf="type"]', 'in'); await pg.waitForTimeout(1800);
  const t2 = await pg.evaluate(async () => (await (await window.claude.use('db')).doc('config/ready').get()).data().ev.out1.type); ok(t2 === 'in', 'type change saved');
  ok(!/حرارة عالية/.test(await pg.textContent('.fx-rdrow[data-e="out1"]')), 'weather warning hidden for indoor');
  await pg.selectOption('.fx-rdrow[data-e="out1"] [data-rdf="type"]', 'out'); await pg.waitForTimeout(1500);

  /* 4) coordinator guide */
  await go('demo', '#gov');
  const links = await pg.evaluate(async () => (await (await window.claude.use('db')).doc('config/coordlinks').get()).data() || {});
  const dept = Object.keys(links)[0], mtok = links[dept]; ok(!!mtok, 'a coordinator link exists (' + dept + ')');
  await pg.waitForTimeout(1500);
  const before = await pg.$$eval('.fx-cl .fx-gd', l => l.map(x => x.textContent)); ok(before.length >= 1 && before.every(x => /لم ينهِ/.test(x)), 'guide status shown per coordinator');
  ok(/أنهى 0 من/.test(await pg.textContent('.fx-gdsum')), 'guide summary line');
  { const c = await phone(br); const p = await c.newPage(); await p.goto(B + '/m/' + mtok);
    ok(!!(await p.$('details.gd[open]')) && (await p.$$('.gdc li')).length === 5, 'coordinator page opens the guide with 5 cards');
    if (SHOTS) await p.screenshot({ path: OUT + '/37-coord-guide-phone.png', fullPage: true });
    await p.check('input[name="g0"][value="0"]'); await p.check('input[name="g1"][value="0"]'); await p.click('#gdf .go'); await p.waitForTimeout(800);
    ok(/راجع البطاقات/.test(await p.textContent('#gdm')), 'wrong answer asks to review');
    await p.check('input[name="g0"][value="1"]'); await p.click('#gdf .go'); await p.waitForTimeout(800);
    ok(/أنهيت دليل المنسق/.test(await p.textContent('body')), 'guide completed');
    await p.goto(B + '/m/' + mtok); ok(!!(await p.$('details.gd:not([open])')) && /أنهيته/.test(await p.textContent('.gd summary')), 'guide collapsed after completion');
    ok((await p.$$('.attf')).length >= 0 && /ترتيب الإدارات/.test(await p.textContent('body')), 'rest of coordinator page intact');
    await c.close(); }
  await pg.waitForTimeout(7000);
  const after = await pg.$$eval('.fx-cl .fx-gd.done', l => l.length); ok(after === 1, 'completion shows in governance');
  ok(/أنهى 1 من/.test(await pg.textContent('.fx-gdsum')), 'summary updated');
  await shot(pg, '.fx-cl', '38-coord-guide-gov');

  /* other clients: isolated */
  ok(errs.length === 0, 'no page errors (' + errs.join(' | ') + ')');
  await br.close();
  console.log(fails.length ? '\nFAILED ' + fails.length : '\nALL PASS'); process.exit(fails.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
