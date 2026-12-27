// e2e for v71 (run after e2e.js … e2e5.js on the same server).
const { chromium, request } = require('playwright');
const OUT = process.argv[2] || '/tmp/shots'; require('fs').mkdirSync(OUT, { recursive: true });
const B = 'http://localhost:8788';
const fails = []; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails.push(m); };
const SHOTS = process.env.SHOTS !== '0';
const phone = br => br.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
const shot = async (pg, sel, name) => { if (!SHOTS) return; await pg.$eval(sel, e => e.scrollIntoView({ block: 'start' })).catch(() => {}); await pg.waitForTimeout(300); const el = await pg.$(sel); if (el) await el.screenshot({ path: OUT + '/' + name + '.png' }); };
const iso = d => new Date(Date.now() + 3 * 36e5 + d * 864e5).toISOString().slice(0, 10);
const k = new Date(Date.now() + 3 * 36e5); const lastM = new Date(Date.UTC(k.getUTCFullYear(), k.getUTCMonth() - 1, 10)).toISOString().slice(0, 10);
(async () => {
  const br = await chromium.launch();
  const ctx = await br.newContext({ viewport: { width: 1366, height: 900 }, deviceScaleFactor: SHOTS ? 2 : 1 });
  await ctx.addInitScript(() => { try { localStorage.setItem('cb_guide_seen', '1'); } catch (e) {} });
  const pg = await ctx.newPage(); const errs = []; pg.on('pageerror', e => errs.push(e.message));
  pg.on('dialog', d => d.accept());
  const go = async (cid, hash) => { await pg.evaluate(c => localStorage.setItem('cb_client', c), cid); await pg.goto(B + '/' + hash); await pg.reload(); await pg.waitForTimeout(5000); };
  await pg.goto(B + '/'); await pg.waitForTimeout(1500);
  if (await pg.$('#cbLogin input')) { await pg.fill('#cbLogin input', 'test'); await pg.click('#cbLogin button'); await pg.waitForTimeout(2500); }
  const IMG = await pg.screenshot({ clip: { x: 0, y: 0, width: 640, height: 480 } });

  /* 1) forecast math */
  const F = await pg.evaluate(() => { const f = window.__fxForecast, M = 30 * 864e5, t0 = Date.UTC(2026, 0, 15), end = t0 + 12 * M;
    const pts = a => a.map((v, i) => ({ t: t0 + i * M, v }));
    return {
      ok: f({ t: 80, now: 66, lower: false }, pts([50, 58, 66]), end).s,
      late: f({ t: 80, now: 50.5, lower: false }, pts([50, 50.2, 50.5]), end).s,
      push: f({ t: 90, now: 56, lower: false }, pts([50, 53, 56]), t0 + 9 * M).s,
      met: f({ t: 80, now: 85, lower: false }, pts([50, 70, 85]), end).s,
      lower: f({ t: 10, now: 16, lower: true }, pts([20, 18, 16]), end).s,
      na: f({ t: 80, now: 60, lower: false }, pts([50, 60]), end).s };
  });
  ok(F.ok === 'ok' && F.late === 'late' && F.push === 'push' && F.met === 'met' && F.lower === 'ok' && F.na === 'na', 'forecast statuses ' + JSON.stringify(F));

  /* forecast panel in dash */
  await pg.evaluate(async ({ s, e }) => { const db = await window.claude.use('db');
    const c = (await db.doc('config/contract').get()).data() || {}; await db.doc('config/contract').set({ ...c, start: s });
    const r = (await db.doc('config/renewal').get()).data() || {}; await db.doc('config/renewal').set({ ...r, end: e }); }, { s: iso(-120), e: iso(240) });
  await go('demo', '#dash');
  const K = await pg.evaluate(() => (window.__ux.kpis() || []).filter(k => k.t != null));
  console.log('kpis', K.length, K.slice(0, 3).map(k => k.c + ':' + k.now + '/' + k.t + ' base ' + k.base).join(' | '));
  ok(!!(await pg.$('.fx-fc')), 'forecast panel in dashboards');
  await pg.waitForTimeout(1500);
  const hist = await pg.evaluate(async () => (await (await window.claude.use('db')).doc('config/kpihist').get()).data());
  const ym = iso(0).slice(0, 7); ok(hist && hist.m && hist.m[ym] && Object.keys(hist.m[ym]).length > 0, 'this month readings saved (' + (hist && hist.m ? Object.keys(hist.m[ym] || {}).length : 0) + ')');
  /* seed two earlier months: first KPI flat (late), second KPI on track */
  const withNow = K.filter(k => k.now != null && k.base != null && !(k.lower ? k.now <= k.t : k.now >= k.t));
  if (withNow.length >= 2) {
    const [a, b] = withNow; const m1 = iso(-60).slice(0, 7), m2 = iso(-30).slice(0, 7);
    await pg.evaluate(async ({ a, b, m1, m2 }) => { const db = await window.claude.use('db'); const h = (await db.doc('config/kpihist').get()).data();
      const step = (k, f) => k.base + (k.now - k.base) * f;
      h.m[m1] = { ...(h.m[m1] || {}), [a.c]: a.now, [b.c]: step(b, 0.33) }; h.m[m2] = { ...(h.m[m2] || {}), [a.c]: a.now, [b.c]: step(b, 0.66) };
      await db.doc('config/kpihist').set(h); }, { a, b, m1, m2 });
    await pg.waitForTimeout(7000);
    const rows = await pg.$$eval('.fx-fct tbody tr', l => l.map(r => r.children[0].textContent + '=' + r.children[3].textContent));
    console.log(rows.join(' | '));
    ok(rows.length > 0 && rows.length <= K.length, 'rows for KPIs with readings (' + rows.length + ' of ' + K.length + ')');
    ok(rows.some(r => r.startsWith(a.n + '=') && !/قراءات غير كافية/.test(r)), 'forecast shown once there are 3 readings');
  } else ok(true, 'skip seeded forecast (no unmet KPIs with baseline)');
  await shot(pg, '.fx-fc', '40-forecast');

  /* 2) photo library */
  await pg.evaluate(async ({ d }) => { const db = await window.claude.use('db'); await db.doc('events/ph1').set({ name: 'يوم العائلة', date: d, invited: 80, attended: 70 }); }, { d: lastM });
  await go('demo', '#events');
  ok(!!(await pg.$('.fx-ph')), 'photo library panel');
  await pg.selectOption('.fx-ph [data-phf="eid"]', 'ph1');
  await pg.setInputFiles('.fx-ph [data-phf="files"]', [{ name: 'a.png', mimeType: 'image/png', buffer: IMG }, { name: 'b.png', mimeType: 'image/png', buffer: IMG }]);
  await pg.click('.fx-ph [data-ph="up"]'); await pg.waitForTimeout(3500);
  const P1 = await pg.evaluate(async () => (await (await window.claude.use('db')).collection('photos').get()).docs.map(d => ({ id: d.id, ...d.data() })));
  ok(P1.length === 2 && P1.every(p => p.perm === 'pending' && p.eid === 'ph1'), 'two photos uploaded, pending approval');
  ok((await pg.$$('.fx-phf')).length === 2, 'thumbnails shown');
  { const r = await pg.evaluate(async id => { const x = await fetch('/api/photo/' + id); return x.status + ' ' + x.headers.get('content-type') + ' ' + (await x.arrayBuffer()).byteLength; }, P1[0].id); ok(/^200 image\/jpeg \d{4,}/.test(r), 'team can load the photo (' + r + ')'); }
  { const rq = await request.newContext(); const r = await rq.get(B + '/api/photo/' + P1[0].id); ok(r.status() === 401 || r.status() === 403, 'anonymous cannot load a photo (' + r.status() + ')'); await rq.dispose(); }
  await pg.selectOption(`.fx-phf[data-id="${P1[0].id}"] [data-phperm]`, 'pub'); await pg.waitForTimeout(1500);
  const pm = await pg.evaluate(async id => (await (await window.claude.use('db')).doc('photos/' + id).get()).data().perm, P1[0].id); ok(pm === 'pub', 'permission saved');
  const sync = await pg.evaluate(async () => { const r = await fetch('/api/db/sync?since=0'); const t = await r.text(); return t.length; });
  ok(sync < 3e6 && !(await pg.evaluate(async () => (await (await fetch('/api/db/sync?since=0')).text()).includes('/9j/'))), 'image bytes are not in the sync payload');
  await shot(pg, '.fx-ph', '41-photos');
  /* coordinator upload */
  const links = await pg.evaluate(async () => (await (await window.claude.use('db')).doc('config/coordlinks').get()).data() || {});
  const mtok = links[Object.keys(links)[0]];
  await pg.evaluate(async ({ d }) => { const db = await window.claude.use('db'); await db.doc('events/ph2').set({ name: 'ورشة السلامة', date: d }); }, { d: iso(-3) });
  await pg.waitForTimeout(5000);
  { const c = await phone(br); const p = await c.newPage(); await p.goto(B + '/m/' + mtok);
    const inp = await p.$('input[data-ph="ph2"]'); ok(!!inp, 'coordinator page offers photo upload');
    if (inp) { await inp.setInputFiles({ name: 'c.png', mimeType: 'image/png', buffer: IMG }); await p.waitForTimeout(2500); ok(/وصلت الصور/.test(await p.textContent('.attf[data-e="ph2"] .phs')), 'coordinator upload confirmed'); }
    if (SHOTS) { await p.$eval('.attf[data-e="ph2"]', e => e.scrollIntoView()); await p.screenshot({ path: OUT + '/42-coord-photo-phone.png' }); }
    await c.close(); }
  await pg.waitForTimeout(6000);
  const P2 = await pg.evaluate(async () => (await (await window.claude.use('db')).collection('photos').get()).docs.map(d => d.data()).filter(p => p.by === 'coord'));
  ok(P2.length === 1 && P2[0].perm === 'pending' && P2[0].eid === 'ph2', 'coordinator photo saved as pending');
  /* report includes allowed photos only */
  await go('demo', '#dash');
  await pg.click('.fx-rep [data-rp="preview"]'); await pg.waitForTimeout(2500);
  const rp = await pg.$$eval('#fxRep .fx-rpph img', l => l.length); ok(rp === 1, 'monthly report shows only the allowed photo (' + rp + ')');
  if (SHOTS) { await pg.$eval('#fxRep .fx-rpph', e => e.scrollIntoView()).catch(() => {}); await pg.waitForTimeout(800); await pg.screenshot({ path: OUT + '/43-report-photos.png' }); }
  await pg.click('#fxRep [data-rp="close"]'); await pg.waitForTimeout(500);
  await pg.click('.fx-rn [data-rn="open"]'); await pg.waitForTimeout(2500);
  ok((await pg.$$('#fxRep .fx-rpph img')).length === 1, 'renewal file shows the allowed photo');
  await pg.click('#fxRep [data-rp="close"]').catch(() => {}); await pg.waitForTimeout(500);

  /* 3) client portal engagement */
  const ptok = ('pe' + Math.random().toString(36).slice(2) + Math.random().toString(36).slice(2)).replace(/[^a-z0-9]/g, '').slice(0, 28).padEnd(28, 'x');
  await pg.evaluate(async ({ t, cr, d }) => { const db = await window.claude.use('db');
    await db.doc('portal/' + t).set({ cid: 'acme', name: 'أكمي', active: true, created: cr });
    await db.doc('clients/acme/reports/' + d.slice(0, 7)).set({ approved: true, d: { ym: d.slice(0, 7), hl: ['نُفّذت فعاليتان بنسبة حضور 82%', 'مؤشر النبض 71 من 100'] }, at: new Date().toISOString() }); }, { t: ptok, cr: new Date(Date.now() - 40 * 864e5).toISOString(), d: lastM });
  await pg.waitForTimeout(5000);
  await go('acme', '#dash');
  let pe = (await pg.textContent('.fx-pe')).replace(/\s+/g, ' '); console.log(pe.slice(0, 300));
  ok(/لم يفتح العميل بوابته منذ إرسال الرابط/.test(pe) && /نُفّذت فعاليتان بنسبة حضور 82%/.test(pe), 'stale portal: warning with ready summary message');
  await shot(pg, '.fx-pe', '44-portal-stale');
  await go('demo', '#start');
  await pg.waitForTimeout(4000);
  const card = (await pg.textContent('.cc-card[data-c="acme"]')).replace(/\s+/g, ' ');
  console.log('CARD', card.slice(0, 400));
  const hs = await pg.evaluate(() => window.__fxSeenSig('acme'));
  ok(/البوابة: لم تُفتح بعد/.test(card) && hs && hs.lv === 'warn' && /لم يفتح العميل بوابته/.test(hs.why), 'command-center card shows portal line; health signal ' + JSON.stringify(hs));
  { const c = await br.newContext(); const p = await c.newPage(); await p.goto(B + '/c/' + ptok); await p.waitForTimeout(6000);
    ok(/\/client\//.test(p.url()), 'portal link opens the client app');
    const r = await p.evaluate(async m => (await fetch('/api/seen', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ k: 'report', m }) })).status, lastM.slice(0, 7)); ok(r === 200, 'report view logged');
    await c.close(); }
  await pg.waitForTimeout(6000);
  const V = await pg.evaluate(async () => (await (await window.claude.use('db')).collection('clients/acme/pvisit').get()).docs.map(d => d.data()));
  ok(V.length === 1 && V[0].n >= 1 && (V[0].rep || []).includes(lastM.slice(0, 7)), 'one visitor, open + report recorded (' + JSON.stringify(V) + ')');
  { const rq = await request.newContext(); const r = await rq.post(B + '/api/seen', { data: { k: 'open' } }); ok(r.status() === 401, 'seen requires a client session (' + r.status() + ')'); await rq.dispose(); }
  await go('acme', '#dash');
  pe = (await pg.textContent('.fx-pe')).replace(/\s+/g, ' '); console.log('PE2', pe.slice(150, 420));
  ok(/آخر دخول\s*اليوم/.test(pe) && /قرّاء تقرير/.test(pe) && !/لم يفتح العميل/.test(pe), 'after the visit: last open today, report reader counted');
  await shot(pg, '.fx-pe', '45-portal-ok');
  /* portal may see allowed photos only */
  { const c = await br.newContext(); const p = await c.newPage(); await p.goto(B + '/c/' + ptok); await p.waitForTimeout(3000);
    const s = await p.evaluate(async id => (await fetch('/api/photo/' + id)).status, P1[0].id); ok(s === 404, 'other client cannot load demo photo (' + s + ')'); await c.close(); }

  ok(errs.length === 0, 'no page errors (' + errs.join(' | ') + ')');
  await br.close();
  console.log(fails.length ? '\nFAILED ' + fails.length : '\nALL PASS'); process.exit(fails.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
