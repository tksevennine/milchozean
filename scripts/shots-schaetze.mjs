// Jeder Moment von der Terrasse aus: node scripts/shots-schaetze.mjs [1a,1b,...]
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
import { createServer } from 'vite';
const { chromium } = createRequire(import.meta.url)('playwright');
// Name: Moment (ab 0), Sekunde
const B = { '1f': [0, 15.9], '1a': [0, 5], '1b': [0, 9.5], '1c': [0, 13.2], '1d': [0, 16.4], '1e': [0, 21.5], '2a': [1, 2.8], '2b': [1, 6], '2c': [1, 13], '2d': [1, 24], '3a': [2, 6.5], '3b': [2, 13], '4a': [3, 6], '4b': [3, 13], '4c': [3, 34] };
const nur = process.argv[2]?.split(',') ?? Object.keys(B), port = 5210 + Math.floor(Math.random() * 60); mkdirSync('shots', { recursive: true });
const s = await createServer({ server: { port }, logLevel: 'error' }); await s.listen();
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: +(process.env.DPR ?? 1) });
p.on('console', (m) => ['error', 'warning'].includes(m.type()) && !/GPU|KHR/.test(m.text()) && console.log(m.type(), m.text().slice(0, 1800))); p.on('pageerror', (e) => console.log('FEHLER', e.stack));
await p.goto(`http://localhost:${port}/`); await p.waitForFunction(() => window.__welt, null, { timeout: 60000 }); await p.addStyleTag({ content: '#start{display:none!important} #tafel{transition:none!important}' });
for (const n of nur) {
  await p.evaluate(([m, t]) => { const w = window.__welt; w.st.setze(0, -93, 0, 0.05); w.q.wucht = 1; w.q.takt = 0; w.schaetze.springe(m); w.schaetze.ende = 0; w.schaetze.rueck = 0; w.schaetze.stimmung.set(1, 1, 1); w.welt(0, true); for (let i = 0; i < t; i += 0.05) w.welt(0.05); w.zeige(); }, B[n]);
  await p.evaluate(() => new Promise((r) => { window.__welt.zeige(); requestAnimationFrame(r); })); await p.screenshot({ path: `shots/s${n}${process.env.ZUSATZ ?? ''}.png` });
}
await b.close(); await s.close(); process.exit(0);
