// Headless Chromium (SwiftShader WebGL) frame renderer. Usage: node render.js <f0> <f1> <outdir>
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = __dirname; const [f0, f1, outdir] = [+process.argv[2], +process.argv[3], process.argv[4]];
const types = { '.js': 'text/javascript', '.html': 'text/html', '.json': 'application/json', '.ttf': 'font/ttf', '.gltf': 'model/gltf+json', '.bin': 'application/octet-stream', '.jpg': 'image/jpeg', '.hdr': 'application/octet-stream', '.png': 'image/png', '.woff2': 'font/woff2', '.wav': 'audio/wav' };
const srv = http.createServer((q, r) => {
  let p = decodeURIComponent(q.url.split('?')[0]); if (p === '/') p = process.env.PAGEFILE || '/web/index4.html';
  const f = path.join(ROOT, p); if (!f.startsWith(ROOT) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'Content-Type': types[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
}).listen(+(process.env.PORT||8765), async () => {
  fs.mkdirSync(outdir, { recursive: true });
  const b = await chromium.launch({ args: (process.env.GLARGS || '--use-angle=swiftshader --enable-unsafe-swiftshader --ignore-gpu-blocklist').split(' ') });
  let pg = null;
  const openPage = async () => { if (pg) await pg.close().catch(() => {}); pg = await b.newPage({ viewport: { width: 1920, height: 1080 } });
    pg.on('console', m => { if (m.type() === 'error' || process.env.VERBOSE) console.log('PAGE', m.text()); }); pg.on('pageerror', e => console.log('PAGEERR', e.message, (e.stack||'').slice(0,600)));
    await pg.goto(`http://localhost:${process.env.PORT||8765}/`); await pg.waitForFunction('window.READY === true', null, { timeout: 300000 }); };
  await openPage();
  for (const f of (process.env.LIST? process.env.LIST.split(",").map(Number) : [...Array(f1-f0).keys()].map(i=>i+f0).filter(f => !process.env.STRIDE || f % +process.env.STRIDE === +process.env.OFFSET))) {
    const outF = path.join(outdir, String(f).padStart(5, '0') + (process.env.EXT || '.jpg')); if (!process.env.LIST && fs.existsSync(outF) && fs.statSync(outF).size > 10000) continue;
    const t = Date.now(); if (process.env.NOINK) await pg.evaluate(() => { window.NOINK = 1; });
    if (process.env.DBGCAM) await pg.evaluate(c => { window.DBGCAM = JSON.parse(c); }, process.env.DBGCAM);
    // a lost WebGL context (lavapipe under memory pressure) renders pure black: detect, reload the page, retry
    let buf = null; for (let attempt = 0; attempt < 4; attempt++) { let lost = false, d = null;
      try { d = await pg.evaluate(n => window.renderFrame(n), f); lost = await pg.evaluate(() => window.glLost ? window.glLost() : false); } catch (e) { console.log('RENDER-EXC', f, e.message.slice(0, 200)); lost = true; }
      buf = d ? Buffer.from(d.split(',')[1], 'base64') : null; if (!lost && buf && buf.length > 20000) break;
      console.log('RETRY', f, 'attempt', attempt, 'lost', lost, 'bytes', buf ? buf.length : 0); buf = null; await openPage(); }
    if (!buf) { console.log('FAILED', f); continue; }
    fs.writeFileSync(path.join(outdir, String(f).padStart(5, '0') + (process.env.EXT || '.jpg')), buf);
    console.log('frame', f, Date.now() - t, 'ms');
  }
  await b.close(); srv.close();
});
