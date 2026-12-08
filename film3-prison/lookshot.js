// node lookshot.js <outdir> name1 name2 ...   (renders web/look.html shots)
const http = require('http'), fs = require('fs'), path = require('path'); const { chromium } = require('playwright'); const ROOT = __dirname; const [out, ...names] = process.argv.slice(2); const port = +(process.env.PORT || 8981);
const types = { '.js': 'text/javascript', '.html': 'text/html', '.json': 'application/json', '.woff2': 'font/woff2', '.gltf': 'model/gltf+json', '.bin': 'application/octet-stream', '.jpg': 'image/jpeg', '.png': 'image/png', '.hdr': 'application/octet-stream', '.ttf': 'font/ttf' };
const srv = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]); const f = path.join(ROOT, p); if (!f.startsWith(ROOT) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': types[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); }).listen(port, async () => {
  fs.mkdirSync(out, { recursive: true }); const b = await chromium.launch({ args: process.env.GLARGS.split(' ') }); const pg = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  pg.on('pageerror', e => console.log('ERR', e.message, (e.stack || '').slice(0, 500))); pg.on('console', m => { if (m.type() === 'error') console.log('PAGE', m.text().slice(0, 300)); });
  await pg.goto(`http://localhost:${port}${process.env.PAGE || "/web/look.html"}`); await pg.waitForFunction('window.READY === true', null, { timeout: 120000 });
  for (const n of names) { const d = await pg.evaluate(x => window.shot(x), n); fs.writeFileSync(path.join(out, n.replace(/:/g, '_') + '.jpg'), Buffer.from(d.split(',')[1], 'base64')); console.log('shot', n); }
  await b.close(); srv.close(); });
