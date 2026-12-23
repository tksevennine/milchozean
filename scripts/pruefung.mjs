// Verhaltensprüfung mit echter Tastatur und Touch: node scripts/pruefung.mjs
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
import { createServer } from 'vite';
const { chromium, devices } = createRequire(import.meta.url)('playwright');
mkdirSync('shots', { recursive: true });
const s = await createServer({ server: { port: 5197 }, logLevel: 'error' }); await s.listen();
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
let schlecht = 0; const ok = (n, w, i = '') => { console.log(w ? 'ok    ' : 'FEHLER', n, i); if (!w) schlecht++; };
const p = await b.newPage({ viewport: { width: 640, height: 360 } }); const fehler = [];
p.on('pageerror', (e) => fehler.push(e.message)); p.on('console', (m) => m.type() === 'error' && fehler.push(m.text()));
await p.goto('http://localhost:5197/'); await p.waitForFunction(() => window.__welt);
await p.screenshot({ path: 'shots/startseite.png' });
await p.click('#los'); await p.waitForTimeout(500);
const pos = (q = p) => q.evaluate(() => { const w = window.__welt; return { x: w.st.pos.x, z: w.st.pos.z, y: w.st.y, gier: w.st.gier, wucht: w.q.wucht, flug: w.st.flug, dy: 0 }; });
let a = await pos(); await p.keyboard.down('KeyW'); await p.waitForTimeout(2500); await p.keyboard.up('KeyW'); let c = await pos();
ok('W geht nach Norden', c.z < a.z - 1, `${a.z.toFixed(1)} → ${c.z.toFixed(1)}`);
a = c; await p.mouse.move(300, 180); await p.mouse.down(); await p.mouse.move(420, 180, { steps: 6 }); await p.mouse.up(); await p.waitForTimeout(300); c = await pos();
ok('Maus dreht den Blick', Math.abs(c.gier - a.gier) > 0.05, (c.gier - a.gier).toFixed(2));
await p.keyboard.press('KeyF'); await p.waitForTimeout(200); ok('F schaltet Flug ein', (await pos()).flug); await p.keyboard.press('KeyF');
await p.evaluate(() => window.__welt.stopp()); await p.waitForTimeout(400);
// Schnelle Simulation mit gesetzten Tasten: Grenzen in alle Richtungen
const lauf = (x, z, g, sek) => p.evaluate(([x, z, g, sek]) => { const { st } = window.__welt; st.setze(x, z, (g * Math.PI) / 180); st.taste.clear(); st.taste.add('KeyW'); st.taste.add('ShiftLeft');
  let sprung = 0, yy = 0, y = st.y, v = { x, z }; for (let t = 0; t < sek; t += 1 / 60) { st.schritt(1 / 60); sprung = Math.max(sprung, Math.hypot(st.pos.x - v.x, st.pos.z - v.z)); v = { x: st.pos.x, z: st.pos.z }; yy = Math.max(yy, Math.abs(st.y - y)); y = st.y; }
  const r = { x: st.pos.x, z: st.pos.z, v: Math.hypot(st.v.x, st.v.z), sprung, yy, y: st.y }; st.taste.clear(); return r; }, [x, z, g, sek]);
for (const [n, x, z, g, t] of [['Süden', 0, 100, 180, 40], ['Westen', -100, 20, 90, 40], ['Osten', 100, 20, -90, 40], ['Südwesten', -80, 80, 135, 40], ['Nordost am Ufer', 120, -60, -45, 40], ['Landzunge', 45, -160, 0, 30]]) {
  const r = await lauf(x, z, g, t); ok(`Grenze ${n}`, Math.abs(r.x) < 215 && r.z < 215 && r.z > -240 && r.sprung < 0.45, `x ${r.x.toFixed(0)} z ${r.z.toFixed(0)}, größter Schritt ${r.sprung.toFixed(2)} m`);
}
let r = await lauf(0, -70, 0, 1.75); ok('Terrasse vom Tal aus begehbar', r.y > 10.8, `y ${r.y.toFixed(1)} z ${r.z.toFixed(1)}`);
r = await lauf(0, -88, 0, 12); ok('Treppe führt zum Wasser', r.y < 2.5 && r.z < -105, `y ${r.y.toFixed(1)} z ${r.z.toFixed(1)}, größter Höhenschritt ${r.yy.toFixed(2)}`);
r = await lauf(0, -112, 180, 8); ok('Treppe wieder hinauf', r.z > -100, `z ${r.z.toFixed(1)}`);
// Quirlen startet und endet
const q = await p.evaluate(() => { const w = window.__welt, o = []; w.st.setze(46, 128); for (let i = 0; i < 200; i++) w.welt(0.05); o.push(w.q.wucht); w.st.setze(0, -92); const v = []; for (let i = 0; i < 500; i++) { w.welt(0.05); v.push(w.VU.uVersatz.value); } o.push(w.q.wucht, Math.min(...v), Math.max(...v)); w.st.setze(46, 128); for (let i = 0; i < 200; i++) w.welt(0.05); o.push(w.q.wucht); return o; });
ok('Quirlen ruht im Tal', q[0] === 0); ok('Quirlen läuft an der Terrasse, beide Seiten ziehen', q[1] === 1 && q[2] < -6 && q[3] > 6, q.slice(2, 4).map((v) => v.toFixed(1)).join(' bis ')); ok('Quirlen klingt wieder ab', q[4] === 0);
ok('keine Fehler in der Konsole', !fehler.length, fehler.join(' | ').slice(0, 400));
await p.close();
const ctx = await b.newContext({ ...devices['iPhone 13'], deviceScaleFactor: 1 }), h = await ctx.newPage(); await h.goto('http://localhost:5197/'); await h.waitForFunction(() => window.__welt);
await h.screenshot({ path: 'shots/handy-start.png' }); await h.tap('#los'); await h.waitForTimeout(1500);
const cdp = await ctx.newCDPSession(h), t = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts });
a = await pos(h); await t('touchStart', [{ x: 90, y: 480, id: 1 }]); await t('touchMove', [{ x: 90, y: 425, id: 1 }]); await h.waitForTimeout(1200);
await t('touchStart', [{ x: 90, y: 425, id: 1 }, { x: 300, y: 400, id: 2 }]); await t('touchMove', [{ x: 90, y: 425, id: 1 }, { x: 250, y: 400, id: 2 }]); await h.waitForTimeout(800); await h.screenshot({ path: 'shots/handy.png' }); await t('touchEnd', []); c = await pos(h);
ok('Touch: Stick geht, zweiter Finger dreht', a.z - c.z > 1 && Math.abs(a.gier - c.gier) > 0.05, `${(a.z - c.z).toFixed(1)} m, ${(c.gier - a.gier).toFixed(2)}`);
await b.close(); await s.close(); process.exit(schlecht ? 1 : 0);
