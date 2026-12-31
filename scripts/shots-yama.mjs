// Die Momente der Nachiketa-Geschichte: node scripts/shots-yama.mjs [Sekunde,Sekunde] [--b=1280] [--x2] [--von=x,z,gier,nick] (örtlich, Türschwelle im Ursprung)
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
import { createServer } from 'vite';
const { chromium } = createRequire(import.meta.url)('playwright');
const arg = process.argv.slice(2), opt = (n) => arg.find((a) => a.startsWith(`--${n}=`))?.slice(n.length + 3), B = +(opt('b') ?? 1280);
const zeiten = arg.find((a) => !a.startsWith('--'))?.split(',').map(Number) ?? [6, 20, 38, 49, 61, 76, 87, 99, 113, 122, 139, 153, 168, 190], von = opt('von')?.split(',').map(Number);
mkdirSync('shots', { recursive: true });
const s = await createServer({ server: { port: +(process.env.PORT ?? 5198) }, logLevel: 'error' }); await s.listen();
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const p = await b.newPage({ viewport: { width: B, height: Math.round((B * 9) / 16) }, deviceScaleFactor: arg.includes('--x2') ? 2 : 1 });
p.on('console', (m) => ['error', 'warning'].includes(m.type()) && console.log(m.type(), m.text().slice(0, 1500))); p.on('pageerror', (e) => { console.log('FEHLER', e.stack); process.exit(1); });
const t0 = Date.now(); await p.goto(`http://localhost:${process.env.PORT ?? 5198}/?stumm`); await p.waitForFunction(() => window.__welt, null, { timeout: 120000 }); console.log('bereit nach', Date.now() - t0, 'ms');
await p.evaluate(() => { window.__welt.st.aktiv = true; document.getElementById('start').style.display = 'none'; });
if (arg.includes('--ohne')) await p.addStyleTag({ content: '#tafel{display:none}' }); await p.keyboard.press('y');
for (const t of zeiten) {
  const i = await p.evaluate(([t, von]) => { const w = window.__welt; w.yama.hin(w.st); w.yama.t = Math.max(0, t - 1.5); if (von) { const [x, z, g, n, h] = von; w.st.setze(5000 + x, 5000 + z, (g * Math.PI) / 180, (n * Math.PI) / 180, h); } for (let k = 0; k < 30; k++) w.welt(0.05); w.zeige(); return w.renderer.info.render.calls + ' Aufrufe, ' + w.renderer.info.render.triangles + ' Dreiecke'; }, [t, von]);
  await p.waitForTimeout(1000); await p.evaluate(() => new Promise((r) => { window.__welt.zeige(); requestAnimationFrame(r); })); await p.screenshot({ path: `shots/${opt('n') ?? 'y'}${String(t).padStart(3, '0')}.png` }); console.log(t, i);
}
await b.close(); await s.close(); process.exit(0);
