// PAGE=/web/act.html?cast=prof node evalpage.js "<js expr>"
const http = require('http'), fs = require('fs'), path = require('path'); const { chromium } = require('playwright'); const ROOT = __dirname; const port = +(process.env.PORT || 8971);
const types = { '.js': 'text/javascript', '.html': 'text/html', '.json': 'application/json', '.jpg': 'image/jpeg', '.png': 'image/png', '.bin': 'application/octet-stream' };
const srv = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (!f.startsWith(ROOT) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': types[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); }).listen(port, async () => {
  const b = await chromium.launch({ args: process.env.GLARGS.split(' ') }); const pg = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  pg.on('pageerror', e => console.log('ERR', e.message)); pg.on('console', m => console.log('PAGE', m.text().slice(0, 400)));
  await pg.goto(`http://localhost:${port}${process.env.PAGE}`); await pg.waitForFunction('window.READY === true', null, { timeout: 300000 });
  for (const ex of process.argv.slice(2)) { const r = await pg.evaluate(ex); console.log(typeof r === 'string' ? r : JSON.stringify(r)); }
  await b.close(); srv.close(); });
