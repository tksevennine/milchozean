// Prüft die leichte Fassung wie auf einem Handy: antippen, mit dem Finger gehen und umsehen, Szenen nachladen und wieder freigeben, Ton: node scripts/pruefung-handy.mjs
// Mit SEITE=https://… auch gegen die Live-Seite
import { createRequire } from 'node:module';
import { createServer } from 'vite';
const { chromium, devices } = createRequire(import.meta.url)('playwright');
let s, seite = process.env.SEITE; if (!seite) { s = await createServer({ server: { port: 5193 }, logLevel: 'error' }); await s.listen(); seite = 'http://localhost:5193/'; }
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=user-gesture-required'] });
let schlecht = 0; const ok = (n, w, i = '') => { console.log(w ? 'ok    ' : 'FEHLER', n, i); if (!w) schlecht++; };
const c = await b.newContext({ ...devices['iPhone 13'], deviceScaleFactor: 1 }), p = await c.newPage(), fehler = [];
p.on('pageerror', (e) => fehler.push(e.message)); p.on('console', (m) => { if (['error', 'warning'].includes(m.type()) && !/GL Driver|KHR_parallel/.test(m.text())) fehler.push(m.text().slice(0, 300)); });
await p.goto(seite); await p.waitForFunction(() => window.__welt, null, { timeout: 120000 });
const lage = () => p.evaluate(() => { const w = __welt; return { x: w.st.pos.x, z: w.st.pos.z, gier: w.st.gier, hat: w.lader?.hat ?? null, baut: !!w.lader?.baut, netze: w.renderer.info.memory.geometries, bilder: w.renderer.info.memory.textures, schleier: !document.getElementById('schleier').hidden, tafel: document.querySelector('#tafel.da h2')?.textContent ?? null }; });
const fertig = () => p.waitForFunction(() => !__welt.lader.baut, null, { timeout: 60000 });
ok('leichte Fassung erkannt', await p.evaluate(() => !!__welt.lader));
await p.tap('#los'); await p.waitForTimeout(600); const a = await lage(); ok('Tal ohne ferne Szenen', a.hat === null && !a.schleier, JSON.stringify(a));
const cdp = await c.newCDPSession(p), ziehe = async (x, y, x2, y2, ms) => { const f = (type, l) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: l }); await f('touchStart', [{ x, y }]); await f('touchMove', [{ x: x2, y: y2 }]); await p.waitForTimeout(ms); await f('touchEnd', []); };
await ziehe(90, 480, 90, 430, 1500); const g = await lage(); ok('linker Finger: gehen', Math.hypot(g.x - a.x, g.z - a.z) > 0.5, Math.hypot(g.x - a.x, g.z - a.z).toFixed(1) + ' m');
await ziehe(300, 400, 220, 400, 200); const u = await lage(); ok('rechter Finger: umsehen', Math.abs(u.gier - g.gier) > 0.2);
ok('Ton läuft nach dem Antippen', await p.evaluate(() => __welt.stimme.ctx?.state === 'running'));
// zu Fuß über die Grenze, dann durch das Tor und zurück
const hin = (x, z) => p.evaluate(([x, z]) => __welt.st.setze(x, z, 0, 0), [x, z]);
for (const [n, x, z] of [['gan', -171, 49], ['jan', 171, 20], ['kuru', 46, 195]]) {
  await hin(x, z); await p.waitForTimeout(300); const v = await lage(); await hin(n === 'kuru' ? 44 : x * 1.02, n === 'kuru' ? 200 : z); await p.waitForTimeout(250); await fertig(); const d = await lage();
  await hin(46, 128); await p.waitForTimeout(400); const r = await lage(); ok(`${n}: nachgeladen und wieder frei`, v.hat === null && d.hat === n && !d.schleier && r.hat === null && r.netze <= a.netze + 3, `${a.netze} → ${d.netze} → ${r.netze} Netze, ${a.bilder} → ${d.bilder} → ${r.bilder} Bilder`);
}
for (const [n, x, z, X, Z] of [['yama', 14, 150, 5000, 5052], ['bodhi', 80, 146, 5000, 8031]]) {
  await hin(46, 90); await p.waitForTimeout(300); await hin(x + 1, z - 6); await p.waitForTimeout(400); const v = await lage(); await hin(x, z); await p.waitForTimeout(400); await fertig(); await p.waitForTimeout(500); const d = await lage();
  await hin(X, Z); await p.waitForTimeout(500); const r = await lage(); ok(`${n}: Einladung, durchs Tor, zurück`, v.tafel?.startsWith('Das Tor') && d.hat === n && d.x > 4000 && r.hat === null && r.x < 4000 && !r.tafel, JSON.stringify([v.tafel, d.tafel, r.tafel, a.netze, d.netze, r.netze]));
}
// jede Szene direkt von der Startseite, mit anlaufender Geschichte
for (const [i, n] of [[2, 'kuru'], [3, 'gan'], [4, 'jan'], [5, 'yama'], [6, 'bodhi']]) {
  await p.goto(seite); await p.waitForFunction(() => window.__welt, null, { timeout: 120000 }); await p.tap('#los' + i); await p.waitForTimeout(200); await fertig(); await p.waitForFunction(() => document.querySelector('#tafel.da'), null, { timeout: 15000 }).catch(() => {}); const d = await lage(); ok(`Startseite: ${n}`, d.hat === n && !d.schleier && !!d.tafel, d.tafel);
}
ok('keine Fehler in der Konsole', !fehler.length, [...new Set(fehler)].join(' | ')); await b.close(); await s?.close(); process.exit(schlecht ? 1 : 0);
