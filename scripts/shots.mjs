// Screenshots fester Blickpunkte: node scripts/shots.mjs [name,name] [--zeit=20]
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
import { createServer } from 'vite';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
// x, z, Gier°, Nick°, Augenhöhe (leer = zu Fuß), Vorlauf in s
const B = {
  start: [46, 128, 6, 1, , 0], terrasse: [0, -93, 0, 3, , 14], terrasse2: [0, -93, 0, 3, , 18.6], chhatri: [16, -58, 22, 4, , 0], ghat: [-20, -126, -140, 4, 9, 0], kobra: [-44, -180, 38, 8, 15, 14], kobraweit: [-30, -150, 30, 4, 10, 17], devagesicht: [38, -203, -40, 0, 7.5, 14], asuragesicht: [-36, -203, 40, 0, 7.5, 14], kopfvorn: [-46, -174, 38, 5, 23, 14.4], kopfseite: [-36, -206, 82, 1, 26, 14.4], kopfdrei: [-40, -188, 60, 5, 24, 15.6], hoch: [0, -93, 0, 3, , 14],
  strudel: [0, -200, 0, -14, 70, 14], kurma: [22, -235, 9, -2, 17, 14], berg: [30, -240, 13, 8, 50, 14], krone: [20, -310, 18, 5, 88, 0], wickel: [26, -290, 18, 0, 58, 14],
  kopf: [-46, -160, 24, 10, , 14], asuras: [-34, -176, 14, 7, , 16.5], devas: [42, -170, 0, 6, , 14], devasnah: [44, -194, -5, 7, , 14],
  tor: [37, 240, 160, 3, , 0], pass: [0, 357, 180, -7, , 0], sieben: [-5.5, 439, 203, 4, , 0], wagen: [3.2, 437.5, 180, 5, , 0], beide: [0.5, 446, 180, 0, 6.8, 0], krishnag: [-2.4, 449.6, 222, 6, 7.4, 0], kopfk: [-0.4, 451.4, 209, 0, 8.7, 0], kopfa: [1.3, 453.1, 128, 3, 8, 0], arjunag: [2.2, 450.8, 136, -3, 7.2, 0], pferde: [13, 441, 152, 0, 5, 0], heerlinks: [22, 440, 245, 2, , 0], heerrechts: [-22, 440, 115, 2, , 0], blickheer: [0, 500, 180, 0, , 0], vomwagen: [0, 463, 180, -2, 9, 0], rueck: [0, 520, 0, 3, , 0],
  aufstieg: [-150, 50, 90, 4, , 0], sattel: [-235, 48, 90, 4, , 0], hofrand: [-296, 48, 90, 5, , 0], zurueck: [-300, 48, -70, 0, , 0], palastoben: [-250, 48, 90, -14, 75, 0],
  west: [0, 20, 90, 3, , 0], sued: [0, 20, 180, 4, , 0], ost: [0, 20, -90, 3, , 0], oben: [0, 60, 0, -30, 190, 0],
};
const arg = process.argv.slice(2), nur = arg.find((a) => !a.startsWith('--'))?.split(',') ?? Object.keys(B);
const W = +(arg.find((a) => a.startsWith('--b='))?.slice(4) ?? 1280), H = Math.round((W * 9) / 16);
mkdirSync('shots', { recursive: true });
const s = await createServer({ server: { port: +(process.env.PORT ?? 5199) }, logLevel: 'error' }); await s.listen();
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const p = await b.newPage({ viewport: { width: W, height: H } });
p.on('console', (m) => ['error', 'warning'].includes(m.type()) && console.log(m.type(), m.text().slice(0, 1800)));
p.on('pageerror', (e) => { console.log('FEHLER', e.stack); process.exit(1); });
const t0 = Date.now(); await p.goto(`http://localhost:${process.env.PORT ?? 5199}/?stumm`); await p.waitForFunction(() => window.__welt, null, { timeout: 120000 }); console.log('bereit nach', Date.now() - t0, 'ms');
await p.addStyleTag({ content: '#start{display:none!important}' });
for (const n of nur) {
  const info = await p.evaluate(([x, z, g, k, h, v]) => {
    const w = window.__welt; w.st.setze(x, z, (g * Math.PI) / 180, (k * Math.PI) / 180, h ?? undefined);
    w.q.takt = 0; w.q.wucht = v ? 1 : 0; const p = w.st.pos.clone(); if (v) w.st.pos.set(0, 0, -95);
    w.welt(0, true); for (let t = 0; t < v; t += 0.05) w.welt(0.05); w.st.pos.copy(p); w.zeige();
    return w.renderer.info.render.calls + ' Aufrufe, ' + w.renderer.info.render.triangles + ' Dreiecke';
  }, B[n]);
  await p.evaluate(() => new Promise((r) => { window.__welt.zeige(); requestAnimationFrame(r); }));
  await p.screenshot({ path: `shots/${n}.png` }); console.log(n, info);
}
await b.close(); await s.close(); process.exit(0);
