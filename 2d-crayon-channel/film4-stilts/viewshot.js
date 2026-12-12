// PAGE=/web/index4.html node viewshot.js views.json outdir   (views: {name: {p, g, f, t, cast}})
const http = require('http'), fs = require('fs'), path = require('path'); const { chromium } = require('playwright'); const ROOT = __dirname; const port = +(process.env.PORT || 8996);
const [spec, out] = process.argv.slice(2); const S = JSON.parse(fs.readFileSync(spec, 'utf8'));
const srv = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (!f.startsWith(ROOT) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': { '.js': 'text/javascript', '.html': 'text/html', '.json': 'application/json', '.woff2': 'font/woff2' }[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); }).listen(port, async () => {
  fs.mkdirSync(out, { recursive: true }); const b = await chromium.launch({ args: process.env.GLARGS.split(' ') }); const pg = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  pg.on('pageerror', e => console.log('ERR', e.message)); pg.on('console', m => { if (m.type() === 'error' || m.text().startsWith('LOG')) console.log('CONSOLE', m.text()); });
  await pg.goto(`http://localhost:${port}${process.env.PAGE}`); await pg.waitForFunction('window.READY === true', null, { timeout: 300000 });
  if (process.env.INFO) console.log(JSON.stringify(await pg.evaluate(() => window.INFO())));
  for (const [name, v] of Object.entries(S)) { const t0 = Date.now(); const d = await pg.evaluate(v => window.view(v.p, v.g, v.f, v.t ?? 2, v.cast ?? null, v.test ?? null, v.sky ?? null), v); fs.writeFileSync(path.join(out, name + '.jpg'), Buffer.from(d.split(',')[1], 'base64')); console.log('view', name, Date.now() - t0, 'ms'); if (process.env.WINFO) console.log(JSON.stringify(await pg.evaluate(() => window.WINFO()))); }
  await b.close(); srv.close(); });
