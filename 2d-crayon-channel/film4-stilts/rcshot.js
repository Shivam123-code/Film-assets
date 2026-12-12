// PAGE=/web/rctest.html node rcshot.js out.jpg '["hans","mayor"]' '[{"act":"talk"}]'
const http = require('http'), fs = require('fs'), path = require('path'); const { chromium } = require('playwright'); const ROOT = __dirname; const port = +(process.env.PORT || 8995);
const [out, who, acts] = process.argv.slice(2);
const srv = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (!f.startsWith(ROOT) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': { '.js': 'text/javascript', '.html': 'text/html', '.json': 'application/json', '.woff2': 'font/woff2' }[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); }).listen(port, async () => {
  const b = await chromium.launch({ args: process.env.GLARGS.split(' ') }); const pg = await b.newPage({ viewport: { width: 1600, height: 900 } });
  pg.on('pageerror', e => console.log('ERR', e.message)); pg.on('console', m => { if (m.type() === 'error') console.log('CONSOLE', m.text()); });
  await pg.goto(`http://localhost:${port}${process.env.PAGE}`); await pg.waitForFunction('window.READY === true', null, { timeout: 120000 });
  if (process.env.CLOSE) await pg.evaluate(() => { window.CLOSE = 1; });
  const d = await pg.evaluate(([w, a]) => window.shot(JSON.parse(w), JSON.parse(a || '[]')), [who, acts]);
  fs.writeFileSync(out, Buffer.from(d.split(',')[1], 'base64')); console.log('wrote', out); await b.close(); srv.close(); });
