// Local stand-in for Cloudflare Pages: the real _worker.js + D1 emulated with node:sqlite + static assets.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
const DIST = process.argv[2], PORT = +process.argv[3] || 8788;
const W = (await import(path.resolve(DIST, '_worker.js'))).default;
const sq = new DatabaseSync(':memory:');
const stmt = (sql) => { let args = []; const o = {
  bind(...a) { args = a; return o; },
  _sql() { return sql.replace(/\?(\d+)/g, '?'); },
  _args() { const m = [...sql.matchAll(/\?(\d+)/g)].map(x => +x[1]); return m.length ? m.map(i => args[i - 1]) : args; },
  async run() { sq.prepare(o._sql()).run(...o._args()); return { success: true }; },
  async first() { return sq.prepare(o._sql()).get(...o._args()) || null; },
  async all() { return { results: sq.prepare(o._sql()).all(...o._args()) }; },
}; return o; };
const DB = { prepare: stmt, async batch(L) { for (const s of L) await s.run(); return []; } };
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
const ASSETS = { async fetch(req) { const u = new URL(req.url); let p = decodeURIComponent(u.pathname); if (p.endsWith('/')) p += 'index.html';
  const f = path.join(path.resolve(DIST), p); if (!f.startsWith(path.resolve(DIST)) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) return new Response('nf', { status: 404 });
  return new Response(fs.readFileSync(f), { headers: { 'content-type': types[path.extname(f)] || 'application/octet-stream' } }); } };
const env = { DB, ASSETS, APP_PASSWORD: 'test' };
http.createServer(async (req, res) => {
  const chunks = []; for await (const c of req) chunks.push(c);
  const body = chunks.length ? Buffer.concat(chunks) : undefined;
  const r = new Request('http://localhost:' + PORT + req.url, { method: req.method, headers: req.headers, body: ['GET', 'HEAD'].includes(req.method) ? undefined : body });
  try { const out = await W.fetch(r, env);
    const h = {}; out.headers.forEach((v, k) => { if (k === 'set-cookie') return; h[k] = v; });
    const sc = out.headers.getSetCookie ? out.headers.getSetCookie() : []; if (sc.length) h['set-cookie'] = sc.map(c => c.replace(/; Secure/i, ''));
    res.writeHead(out.status, h); res.end(Buffer.from(await out.arrayBuffer()));
  } catch (e) { console.error(e); res.writeHead(500); res.end(String(e)); }
}).listen(PORT, () => console.log('up', PORT));
