// node exp2.js <outdir> <tests json>: each test {name, f (frame), n, p0, g0, dp:[dx,dy,dz] per step, df: frames per step, follow, exp}
const http = require('http'), fs = require('fs'), path = require('path'); const { chromium } = require('playwright'); const ROOT = __dirname;
const [out, tj] = process.argv.slice(2); const TS = JSON.parse(tj); const port = +(process.env.PORT || 8976);
const types = { '.js': 'text/javascript', '.html': 'text/html', '.json': 'application/json', '.woff2': 'font/woff2', '.gltf': 'model/gltf+json', '.bin': 'application/octet-stream', '.jpg': 'image/jpeg', '.png': 'image/png', '.hdr': 'application/octet-stream' };
const srv = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p === '/') p = '/web/index.html'; const f = path.join(ROOT, p); if (!f.startsWith(ROOT) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': types[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); }).listen(port, async () => {
  const b = await chromium.launch({ args: process.env.GLARGS.split(' ') }); const pg = await b.newPage({ viewport: { width: 1920, height: 1080 } }); if (process.env.RES) { const [rw, rh] = process.env.RES.split('x').map(Number); await pg.addInitScript(`window.RES_W=${rw};window.RES_H=${rh};`); } pg.on('pageerror', e => console.log('ERR', e.message));
  await pg.goto(`http://localhost:${port}/`); await pg.waitForFunction('window.READY === true', null, { timeout: 300000 });
  for (const T of TS) { const d = path.join(out, T.name); fs.mkdirSync(d, { recursive: true });
    for (let i = 0; i < T.n; i++) { const p = T.p0.map((v, k) => v + (T.dp || [0, 0, 0])[k] * i), g = T.g0.map((v, k) => v + (T.dp || [0, 0, 0])[k] * i);
      const u = await pg.evaluate(([cam, exp, f]) => { window.EXP = exp; window.NOCAP = 1; window.DBGCAM = cam; return window.renderFrame(f); }, [{ p, g, f: T.fov || 40, follow: !!T.follow }, T.exp || {}, T.f + (T.df || 0) * i]);
      fs.writeFileSync(path.join(d, String(i).padStart(3, '0') + '.jpg'), Buffer.from(u.split(',')[1], 'base64')); } console.log('done', T.name); }
  await b.close(); srv.close(); });
