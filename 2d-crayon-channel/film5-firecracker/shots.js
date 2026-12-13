// render a list of test shots with one page load: SHOTS=file.json OUT=dir PORT=.. node shots.js
// file: [{name, t, p?:[x,y,z], g?:[x,y,z], f?, eval?: "js before render"}]; writes OUT/name.jpg at 960x540
const http = require('http'), fs = require('fs'), path = require('path'); const { chromium } = require('playwright'); const ROOT = __dirname; const port = +(process.env.PORT || 8960);
const types = { '.js': 'text/javascript', '.html': 'text/html', '.json': 'application/json', '.jpg': 'image/jpeg', '.png': 'image/png', '.bin': 'application/octet-stream', '.hdr': 'application/octet-stream', '.ttf': 'font/ttf', '.woff2': 'font/woff2', '.gltf': 'model/gltf+json' };
const shots = JSON.parse(fs.readFileSync(process.env.SHOTS)); const out = process.env.OUT || 'shots'; fs.mkdirSync(out, { recursive: true });
const srv = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p === '/') p = process.env.PAGEFILE || '/web/index5.html'; const f = path.join(ROOT, p); if (!f.startsWith(ROOT) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': types[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); }).listen(port, async () => {
  const b = await chromium.launch({ args: process.env.GLARGS.split(' ') }); const pg = await b.newPage({ viewport: { width: 1920, height: 1080 } }); if (process.env.RES) { const [rw, rh] = process.env.RES.split('x').map(Number); await pg.addInitScript(`window.RES_W=${rw};window.RES_H=${rh};`); }
  pg.on('pageerror', e => console.log('ERR', e.message));
  await pg.goto(`http://localhost:${port}/`); await pg.waitForFunction('window.READY === true', null, { timeout: 400000 });
  for (const s of shots) { const d = await pg.evaluate(s => { window.DBGCAM = s.p ? { p: s.p, g: s.g, f: s.f } : null; if (s.eval) eval(s.eval); const u = window.renderFrame(Math.round(s.t * 30)); if (s.full) return u;
      const c = document.createElement('canvas'); c.width = 960; c.height = 540; const im = new Image(); return new Promise(res => { im.onload = () => { c.getContext('2d').drawImage(im, 0, 0, 960, 540); res(c.toDataURL('image/jpeg', 0.85)); }; im.src = u; }); }, s);
    fs.writeFileSync(path.join(out, s.name + (s.full ? '.png' : '.jpg')), Buffer.from(d.split(',')[1], 'base64')); console.log('shot', s.name); }
  await b.close(); srv.close(); });
