// node tools/shot.cjs outdir name=query ...
const { puppeteer, URL_ } = require('./browser.cjs');
(async () => { const [dir, ...jobs] = process.argv.slice(2); const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle', '--use-angle=gl-egl', '--ignore-gpu-blocklist', '--no-sandbox'] });
  for (const j of jobs) { const i = j.indexOf('='), n = j.slice(0, i), q = j.slice(i + 1), p = await b.newPage(); const mob = n.startsWith('m_'); await p.setViewport(mob ? { width: 390, height: 844 } : { width: 1280, height: 760 }); p.on('console', (m) => ['error', 'warn'].includes(m.type()) && console.log(n, m.text().slice(0, 1500))); p.on('pageerror', (e) => console.log(n, 'ERR', e.message, e.stack?.slice(0, 400)));
    await p.goto(URL_ + '' + (q.startsWith('/') ? q.slice(1) : '?' + q)); await p.waitForFunction('window.READY', { timeout: 30000 }).catch(() => console.log(n, 'not ready')); await new Promise((r) => setTimeout(r, 1300)); await p.screenshot({ path: `${dir}/${n}.png` });
    console.log(n, await p.evaluate(() => window.METRO && JSON.stringify(METRO.renderer.info.render))); await p.close(); } await b.close(); })();
