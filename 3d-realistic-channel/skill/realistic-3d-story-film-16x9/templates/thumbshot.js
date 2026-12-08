// PAGE=/web/thumb.html?w=960&h=540 node thumbshot.js thumbs.json outdir [names...]
const http = require('http'), fs = require('fs'), path = require('path'); const { chromium } = require('playwright'); const ROOT = __dirname; const port = 8993;
const [spec, out, ...only] = process.argv.slice(2); const S = JSON.parse(fs.readFileSync(spec, 'utf8'));
const srv = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (!f.startsWith(ROOT) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': { '.js': 'text/javascript', '.html': 'text/html', '.json': 'application/json', '.woff2': 'font/woff2' }[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); }).listen(port, async () => {
  fs.mkdirSync(out, { recursive: true }); const b = await chromium.launch({ args: process.env.GLARGS.split(' ') }); const pg = await b.newPage({ viewport: { width: 1280, height: 720 } }); pg.on('pageerror', e => console.log('ERR', e.message));
  await pg.goto(`http://localhost:${port}${process.env.PAGE}`); await pg.waitForFunction('window.READY === true', null, { timeout: 300000 });
  for (const [name, s] of Object.entries(S)) { if (only.length && !only.includes(name)) continue; await pg.evaluate(x => window.thumbShot(x), s); await new Promise(r => setTimeout(r, 1500)); const d = await pg.evaluate(x => window.thumbShot(x), s); fs.writeFileSync(path.join(out, name + '.png'), Buffer.from(d.split(',')[1], 'base64')); console.log('plate', name); }
  await b.close(); srv.close(); });
