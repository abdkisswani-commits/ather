// e2e for v72 هامش ربح العقد (run after e2e.js … e2e6.js on the same server).
const { chromium } = require('playwright');
const OUT = process.argv[2] || '/tmp/shots'; require('fs').mkdirSync(OUT, { recursive: true });
const B = 'http://localhost:8788';
const fails = []; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails.push(m); };
const SHOTS = process.env.SHOTS !== '0';
const shot = async (pg, sel, name) => { if (!SHOTS) return; await pg.$eval(sel, e => e.scrollIntoView({ block: 'start' })).catch(() => {}); await pg.waitForTimeout(300); const el = await pg.$(sel); if (el) await el.screenshot({ path: OUT + '/' + name + '.png' }); };
const iso = d => new Date(Date.now() + 3 * 36e5 + d * 864e5).toISOString().slice(0, 10);
(async () => {
  const br = await chromium.launch();
  const ctx = await br.newContext({ viewport: { width: 1366, height: 900 }, deviceScaleFactor: SHOTS ? 2 : 1 });
  await ctx.addInitScript(() => { try { localStorage.setItem('cb_guide_seen', '1'); } catch (e) {} });
  const pg = await ctx.newPage(); const errs = []; pg.on('pageerror', e => errs.push(e.message));
  pg.on('dialog', d => d.accept());
  const go = async (cid, hash) => { await pg.evaluate(c => localStorage.setItem('cb_client', c), cid); await pg.goto(B + '/' + hash); await pg.reload(); await pg.waitForTimeout(5000); };
  await pg.goto(B + '/'); await pg.waitForTimeout(1500);
  if (await pg.$('#cbLogin input')) { await pg.fill('#cbLogin input', 'test'); await pg.click('#cbLogin button'); await pg.waitForTimeout(2500); }

  /* seed acme: 1-year contract started 6 months ago, two past events and one upcoming */
  await pg.evaluate(async ({ s, e, p1, p2, f1 }) => { const db = await window.claude.use('db'); const A = 'clients/acme/';
    const c = (await db.doc(A + 'config/contract').get()).data() || {}; await db.doc(A + 'config/contract').set({ ...c, start: s, end: e });
    await db.doc(A + 'events/mg1').set({ name: 'ملتقى القيادات', date: p1, invited: 200, attended: 160, level_max: 3 });
    await db.doc(A + 'events/mg2').set({ name: 'يوم العافية', date: p2, invited: 300, attended: 200, level_max: 3 });
    await db.doc(A + 'events/mg3').set({ name: 'حفل التكريم', date: f1, invited: 300, level_max: 3 });
  }, { s: iso(-182), e: iso(183), p1: iso(-90), p2: iso(-30), f1: iso(40) });
  await go('acme', '#annual');
  ok(!!(await pg.$('#v-annual .fx-mg')), 'margin panel shown in the annual plan tab');
  const cntRows = await pg.$$eval('.fx-mg .fx-mgt tbody tr', r => r.length).catch(() => 0);
  ok(cntRows >= 3, 'events listed for costing (' + cntRows + ')');

  /* settings: value 300,000, rate 200, 10 h/month, floor 30% */
  const setv = async (sel, v) => { await pg.fill(sel, String(v)); await pg.press(sel, 'Tab'); };
  await setv('.fx-mg [data-mg="value"]', '300,000');
  await setv('.fx-mg [data-mg="rate"]', 200);
  await setv('.fx-mg [data-mg="mh"]', 10);
  await setv('.fx-mg [data-mg="floor"]', 30);
  const row = id => '.fx-mg tr[data-id="' + id + '"]';
  await setv(row('mg1') + ' [data-mge="c"]', 60000); await setv(row('mg1') + ' [data-mge="h"]', 100);
  await setv(row('mg2') + ' [data-mge="c"]', 40000); await setv(row('mg2') + ' [data-mge="h"]', 50);
  await pg.click('.fx-mg h2'); await pg.waitForTimeout(2500);
  const D = await pg.evaluate(() => window.__fxMargin('acme'));
  // past = 80,000 + 50,000 = 130,000 ; upcoming mg3 (+ any older seeded events without costs) estimated with the average 65,000
  ok(D.value === 300000 && D.rate === 200 && D.floor === 30, 'settings saved (' + [D.value, D.rate, D.floor] + ')');
  ok(Math.round(D.pastCost) === 130000, 'past cost = 130,000 (' + Math.round(D.pastCost) + ')');
  ok(Math.round(D.avg) === 65000, 'average past event cost = 65,000');
  const mg3 = D.rows.find(r => r.id === 'mg3'); ok(mg3 && !mg3.past && !mg3.has, 'upcoming event estimated from the average');
  const exp = D.value - D.costEnd; ok(Math.abs(D.mEnd - exp / D.value * 100) < 0.01, 'end margin formula');
  const r1 = D.rows.find(r => r.id === 'mg1'); ok(r1 && Math.round(r1.per) === 500, 'cost per attendee = 500 (' + (r1 && r1.per) + ')');
  ok(D.frac > 0.45 && D.frac < 0.55, 'half the contract elapsed (' + D.frac.toFixed(2) + ')');
  const txt = (await pg.textContent('.fx-mg')).replace(/\s+/g, ' ');
  ok(/130,000 ريال/.test(txt) || /الهامش المتوقع لنهاية العقد/.test(txt), 'panel shows the numbers');
  ok(/لا يظهر في بوابة العميل/.test(txt), 'panel states it is internal');
  ok(D.lv === (D.mEnd < 30 ? 'bad' : D.mEnd < 35 ? 'warn' : 'ok'), 'status follows the floor (' + Math.round(D.mEnd) + '% → ' + D.lv + ')');
  await shot(pg, '.fx-mg', '50-margin');

  /* other cost line + delete */
  await pg.click('.fx-mg details:nth-of-type(3) summary').catch(() => {});
  await pg.fill('.fx-mg [data-mgn="l"]', 'تصميم هوية البرنامج'); await pg.fill('.fx-mg [data-mgn="a"]', '15000');
  await pg.click('.fx-mg [data-mgo="add"]'); await pg.waitForTimeout(2000);
  let D2 = await pg.evaluate(() => window.__fxMargin('acme'));
  ok(D2.otherSum === 15000 && Math.round(D2.costEnd - D.costEnd) === 15000, 'other cost added to the total');
  await pg.click('.fx-mg [data-mgo="del"]'); await pg.waitForTimeout(2000);
  D2 = await pg.evaluate(() => window.__fxMargin('acme')); ok(D2.otherSum === 0, 'other cost deleted');

  /* push it below the floor: big cost on the upcoming event */
  await setv(row('mg3') + ' [data-mge="c"]', 150000); await pg.click('.fx-mg h2'); await pg.waitForTimeout(2500);
  D2 = await pg.evaluate(() => window.__fxMargin('acme'));
  ok(D2.lv === 'bad' && !!(await pg.$('.fx-mg .fx-ins.bad')), 'below-floor alert shown (' + Math.round(D2.mEnd) + '%)');
  await shot(pg, '.fx-mg', '51-margin-alert');

  /* stored outside clients/acme/ */
  const where = await pg.evaluate(async () => { const db = await window.claude.use('db'); return { top: (await db.doc('cbfin/acme').get()).exists, inside: (await db.doc('clients/acme/cbfin/acme').get()).exists }; });
  ok(where.top && !where.inside, 'data saved at cbfin/acme, not under the client');

  /* command center */
  await go('acme', '#start');
  const card = (await pg.textContent('#v-start .cc-card[data-c="acme"]').catch(() => '')) || '';
  ok(/هامش العقد المتوقع/.test(card) && /تحت الحد الأدنى/.test(card), 'command-center card shows margin line');
  const rk = (await pg.textContent('.fx-mgr').catch(() => '')) || '';
  ok(/هامش العقود/.test(rk) && /300,000 ريال/.test(rk), 'ranking panel lists contract values');
  await shot(pg, '.fx-mgr', '52-margin-ranking');

  /* 2027 calendar: 8 occasions added */
  await go('demo', '#cal');
  const calTxt = (await pg.textContent('#v-cal').catch(() => '')) || '';
  const NEW = ['يوم ترتيب المكتب', 'اليوم العالمي لحماية البيانات', 'يوم الأم', 'شكراً لفرق المساندة', 'اليوم العالمي للقلب', 'اليوم الدولي للتسامح', 'اليوم الدولي للأشخاص ذوي الإعاقة', 'اليوم الدولي لمكافحة الفساد'];
  const miss = NEW.filter(n => !calTxt.includes(n));
  ok(!miss.length, 'new 2027 occasions in the calendar' + (miss.length ? ' (missing: ' + miss.join('، ') + ')' : ''));
  ok(/(\d+)\s*فعالية على مدار العام/.test(calTxt) ? +calTxt.match(/(\d+)\s*فعالية على مدار العام/)[1] >= 103 : true, 'calendar count includes the new occasions');
  { const L = ['يوم في مهرجان الملك عبدالعزيز للإبل', 'أناقة الكأس', 'محطة الصيانة', 'رحلة معرض الرياض الدولي للكتاب'];
    const m2 = L.filter(n => !calTxt.includes(n));
    ok(!m2.length, 'local 2027 events in the calendar' + (m2.length ? ' (missing: ' + m2.join('، ') + ')' : ''));
    const cm = calTxt.match(/إلى السجل \((\d+)\)/); const cnt = cm ? +cm[1] : 0;
    ok(cnt >= 107, 'calendar count includes local events (' + cnt + ')');
    const mar = await pg.evaluate(() => { const s = document.documentElement.innerHTML; return /2027-02-06',n:'«تحدي الشركات»/.test(s) || /6 فبراير 2027 \(وكالة الأنباء السعودية\)/.test(document.body.textContent); });
    ok(mar, 'marathon team run moved to the announced race date');
  }
  { const sec = await pg.$('#calY300'); ok(!!sec, '300-years section in the calendar');
    const st = sec ? await sec.textContent() : '';
    ok(/التوحيد والعدل/.test(st) && /يومياً/.test(st) && /أسبوعياً/.test(st) && /شهرياً/.test(st), '300 section shows the daily, weekly and monthly rhythms');
    ok(/15 فعالية في التقويم/.test(st), '300 section lists 15 events (11 new + 4 tagged)');
    const c3 = calTxt.match(/300 عام \((\d+)\)/); ok(c3 && +c3[1] === 15, '300 filter chip count');
    const cm2 = calTxt.match(/إلى السجل \((\d+)\)/); ok(cm2 && +cm2[1] >= 118, 'calendar count includes 300 events (' + (cm2 && cm2[1]) + ')');
    const btn = await pg.$('#calY300 .btn.sm'); if (btn) { await pg.$eval('#calY300', e => e.open = true); await btn.click(); await pg.waitForTimeout(500);
      const t2 = await pg.textContent('#v-cal'); ok(/عرض كل الفعاليات/.test(t2) && !/اليوم الدولي للتسامح/.test(t2.replace(/لمسات[\s\S]*/, '')) , '300-only filter hides other events');
      await pg.click('#calY300 .btn.sm'); await pg.waitForTimeout(300); }
  }
  { const L2 = ['سلة الموسم', 'مائدة جدة والطائف', 'ساعة الكسوف', 'بينالي الفنون الإسلامية'];
    const m3 = L2.filter(n => !calTxt.includes(n)); ok(!m3.length, 'v75 entries in the calendar' + (m3.length ? ' (missing: ' + m3.join('، ') + ')' : ''));
    const cm3 = calTxt.match(/إلى السجل \((\d+)\)/); ok(cm3 && +cm3[1] >= 122, 'calendar count includes v75 entries (' + (cm3 && cm3[1]) + ')'); }
  await pg.$eval('#v-cal', e => { const x = [...e.querySelectorAll('*')].find(n => n.children.length < 3 && /اليوم الدولي لمكافحة الفساد/.test(n.textContent)); if (x) x.scrollIntoView({ block: 'center' }); }).catch(() => {});
  if (SHOTS) await pg.screenshot({ path: OUT + '/53-cal-new.png' });
  await pg.$eval('#v-cal', e => { const x = [...e.querySelectorAll('*')].find(n => n.children.length < 3 && /أناقة الكأس/.test(n.textContent)); if (x) x.scrollIntoView({ block: 'center' }); }).catch(() => {});
  if (SHOTS) await pg.screenshot({ path: OUT + '/54-cal-local.png' });

  /* portal: no panel, no data */
  const ptok = ('mg' + Math.random().toString(36).slice(2) + Math.random().toString(36).slice(2)).replace(/[^a-z0-9]/g, '').slice(0, 28).padEnd(28, 'x');
  await pg.evaluate(async t => { const db = await window.claude.use('db'); await db.doc('portal/' + t).set({ cid: 'acme', name: 'أكمي', active: true, created: new Date().toISOString() }); }, ptok);
  await pg.waitForTimeout(1500);
  { const c = await br.newContext(); const p = await c.newPage(); await p.goto(B + '/c/' + ptok); await p.waitForTimeout(5000);
    const sync = await p.evaluate(async () => (await (await fetch('/api/db/sync?since=0')).json()));
    const paths = (sync.docs || []).map(d => d.path);
    ok(paths.length > 0 && !paths.some(x => /cbfin/.test(x)), 'portal sync never returns margin data (' + paths.length + ' docs)');
    const w = await p.evaluate(async () => (await fetch('/api/db/write', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ path: 'cbfin/acme', op: 'set', data: { value: 1 } }) })).status);
    ok(w === 403, 'portal cannot write margin data (' + w + ')');
    await p.goto(B + '/client/#annual').catch(() => {}); await p.waitForTimeout(3000);
    ok(!(await p.$('.fx-mg')) && !(await p.$('.fx-mgr')) && !(await p.$('.fx-mgc')), 'no margin UI in the client app');
    await c.close(); }

  ok(!errs.length, 'no page errors ' + errs.slice(0, 3).join(' | '));
  await br.close();
  console.log(fails.length ? '\nFAILED ' + fails.length : '\nALL PASS'); process.exit(fails.length ? 1 : 0);
})();
