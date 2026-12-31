// Gespräch mit Tafel und Startseite in voller Schärfe: node scripts/shots-gita.mjs
import { createRequire } from 'node:module';
import { createServer } from 'vite';
const { chromium } = createRequire(import.meta.url)('playwright');
const s = await createServer({ server: { port: 5196 }, logLevel: 'error' }); await s.listen();
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const p = await b.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 2 }); p.on('pageerror', (e) => { console.log('FEHLER', e.stack); process.exit(1); });
await p.goto('http://localhost:5196/?stumm'); await p.waitForFunction(() => window.__welt, null, { timeout: 50000 });
await p.screenshot({ path: 'shots/gita-start.png' });
await p.evaluate(() => { const w = window.__welt; w.st.aktiv = true; document.getElementById('start').style.display = 'none'; });
for (const [n, taste, sek] of [['gita-feld', 'Digit6', 2], ['gita-arjuna', 'Digit7', 26], ['gita-krishna', 'Digit7', 48]]) {
  await p.keyboard.press(taste); await p.evaluate((k) => { const w = window.__welt; for (let i = 0; i < k * 10; i++) w.welt(0.1); w.zeige(); }, sek); await p.waitForTimeout(1200);
  await p.evaluate(() => new Promise((r) => { window.__welt.zeige(); requestAnimationFrame(r); })); await p.screenshot({ path: `shots/${n}.png` });
}
await b.close(); await s.close(); process.exit(0);
