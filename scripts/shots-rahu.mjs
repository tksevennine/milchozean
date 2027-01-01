// Einführung (e0 bis e4) und Rahus Geschichte (Sekunde ab Beginn) von der Terrasse: node scripts/shots-rahu.mjs [e0,7,26,...]
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
import { createServer } from 'vite';
const { chromium } = createRequire(import.meta.url)('playwright');
const nur = process.argv[2]?.split(',') ?? ['e0', 'e1', 'e2', 'e3', 'e4', 7, 16, 23, 25.8, 27.2, 30, 36, 41, 48, 50.8, 51.6, 55, 61.5, 64, 68, 74], port = 5270 + Math.floor(Math.random() * 60); mkdirSync('shots', { recursive: true });
const s = await createServer({ server: { port }, logLevel: 'error' }); await s.listen();
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: +(process.env.B ?? 1280), height: +(process.env.H ?? 720) }, deviceScaleFactor: +(process.env.DPR ?? 1) });
p.on('console', (m) => ['error', 'warning'].includes(m.type()) && !/GPU|KHR/.test(m.text()) && console.log(m.type(), m.text().slice(0, 1800))); p.on('pageerror', (e) => console.log('FEHLER', e.stack));
await p.goto(`http://localhost:${port}/?stumm`); await p.waitForFunction(() => window.__welt, null, { timeout: 60000 }); await p.addStyleTag({ content: '#start{display:none!important} #tafel{transition:none!important}' });
for (const n of nur) {
  await p.evaluate(([n, zoom]) => { const w = window.__welt, S = w.schaetze; w.st.setze(0, -93, zoom ? zoom[0] : 0, zoom ? zoom[1] : 0.05); if (zoom) { w.kamera.fov = zoom[2]; w.kamera.updateProjectionMatrix(); } w.st.aktiv = false; let t;
    if (String(n)[0] === 'e') { S.vonVorn(); w.q.wucht = 0; S.stimmung.set(1, 1, 1); t = 5 + +n.slice(1) * 12.6; } else { S.springe(4); w.q.wucht = 1; S.t = 46; t = 3 + +n; }
    for (let i = 0; i < t; i += 0.05) w.welt(0.05); w.zeige(); }, [n, process.env.ZOOM?.split(',').map(Number)]);
  await p.evaluate(() => new Promise((r) => { window.__welt.zeige(); requestAnimationFrame(r); })); await p.screenshot({ path: `shots/r${n}.png` });
}
await b.close(); await s.close(); process.exit(0);
