// Verhaltensprüfung der Nachiketa-Geschichte und des Tors: node scripts/pruefung-yama.mjs
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
import { createServer } from 'vite';
const { chromium, devices } = createRequire(import.meta.url)('playwright');
mkdirSync('shots', { recursive: true }); const P = +(process.env.PORT ?? 5196);
const s = await createServer({ server: { port: P }, logLevel: 'error' }); await s.listen();
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
let schlecht = 0; const ok = (n, w, i = '') => { console.log(w ? 'ok    ' : 'FEHLER', n, i); if (!w) schlecht++; };
const p = await b.newPage({ viewport: { width: 960, height: 540 } }), fehler = []; p.on('pageerror', (e) => fehler.push(e.message)); p.on('console', (m) => m.type() === 'error' && fehler.push(m.text()));
await p.goto(`http://localhost:${P}/?stumm`); await p.waitForFunction(() => window.__welt); await p.screenshot({ path: 'shots/startseite.png' });
await p.click('#los5'); await p.waitForTimeout(300); await p.evaluate(() => window.__welt.stopp());
const tafel = () => p.evaluate(() => { const t = document.querySelector('#tafel'); return t.classList.contains('da') ? t.querySelector('h2').textContent : ''; }), vor = (sek) => p.evaluate((n) => { for (let i = 0; i < n; i++) window.__welt.welt(0.1); }, sek * 10);
// gehen mit Weltlauf, damit das Tor wirkt; Koordinaten der Oberwelt oder +5000
const geh = (x, z, g, sek) => p.evaluate(([x, z, g, sek]) => { const w = window.__welt, { st } = w; st.setze(x, z, g); st.taste.clear(); st.taste.add('KeyW').add('ShiftLeft'); let sp = 0, v = { x, z }, wechsel = 0; for (let t = 0; t < sek; t += 1 / 30) { st.schritt(1 / 30); const d = Math.hypot(st.pos.x - v.x, st.pos.z - v.z); sp = Math.max(sp, d); w.welt(1 / 30); if (Math.abs(st.pos.x - v.x) > 1000) { wechsel++; break; } v = { x: st.pos.x, z: st.pos.z }; } st.taste.clear(); return { x: st.pos.x, z: st.pos.z, y: st.y, sp, wechsel, drin: w.yama.drin }; }, [x, z, g, sek]);
await vor(2); ok('Knopf auf der Startseite führt vor Yamas Haus', (await tafel()) === 'Dem Tod gegeben', await tafel());
const folge = []; for (let i = 0; i < 200; i++) { await vor(1); const t = await tafel(); if (t && t !== folge.at(-1)) folge.push(t); }
ok('vierzehn Momente der Reihe nach', folge.length === 14 && folge[2] === 'Drei Nächte' && folge[13] === 'Frei vom Tod', folge.join(' | '));
const e = await p.evaluate(() => { const y = window.__welt.yama, f = y.f; return { fertig: y.fertig, steht: f.knabe.o.visible, sitzt: f.sitzt.o.visible, thront: f.thront.o.visible, yama: f.yama.o.visible, reiz: [f.elefant, f.ross, f.schatz, ...f.tanz].some((a) => a.o.visible), tag: y.himmel.u.uTag.value }; });
ok('am Ende steht Nachiketa frei im Morgenlicht, Yama thront', e.fertig && e.steht && !e.sitzt && e.thront && !e.yama && !e.reiz && e.tag === 1, JSON.stringify(e));
await p.keyboard.press('KeyR'); await vor(2); ok('R beginnt von vorn', (await tafel()) === 'Dem Tod gegeben'); await p.keyboard.press('KeyN'); await vor(2); ok('N springt zum nächsten Moment', (await tafel()) === 'Vor Yamas Haus', await tafel());
for (const [n, x, z, g, pr] of [['Terrasse', 0, 20, 0, (r) => r.z > 5008 && r.z < 5013], ['Osten', 0, 20, -Math.PI / 2, (r) => r.x > 5013 && r.x < 5020], ['Westen', 0, 20, Math.PI / 2, (r) => r.x < 4987 && r.x > 4980], ['Fluss', 10, 20, Math.PI, (r) => r.z < 5034]]) { const r = await geh(5000 + x, 5000 + z, g, 8); ok(`Grenze ${n}`, pr(r) && r.sp < 0.7, `x ${(r.x - 5000).toFixed(0)} z ${(r.z - 5000).toFixed(0)}`); }
let r = await geh(5000, 5046, 0, 0.9); ok('Brücke ist begehbar', r.z < 5040 && r.z > 5034 && r.y > 4.4, `z ${(r.z - 5000).toFixed(0)} y ${r.y.toFixed(1)}`);
r = await geh(5000, 5046, Math.PI, 3); ok('Tor führt zurück ins Tal', r.wechsel === 1 && r.x < 60, `x ${r.x.toFixed(0)} z ${r.z.toFixed(0)}`);
await p.evaluate(() => window.__welt.welt(0.1)); const tor = await tafel(); const oben = await p.evaluate(() => { const w = window.__welt; w.zeige(); return { l: w.U.uStimmung.value.distanceTo(w.schaetze.stimmung), drin: w.yama.drin, laeuft: w.yama.laeuft }; }); ok('im Tal ist das Licht wie zuvor, die Einladung am Tor schweigt', oben.l < 1e-6 && !oben.drin && !oben.laeuft && !tor, JSON.stringify(oben));
r = await p.evaluate(() => { const { st } = window.__welt; return { x: st.pos.x, z: st.pos.z, g: st.gier }; }); r = await geh(r.x, r.z, r.g + Math.PI, 3); ok('Tor im Tal führt zu Yama', r.wechsel === 1 && r.drin, `z ${(r.z - 5000).toFixed(0)}`); await vor(1); ok('drüben begrüßt die Tafel', (await tafel()) === 'Jenseits des Flusses', await tafel());
await p.evaluate(() => window.__welt.st.setze(5000, 5018)); await vor(2); ok('hinter der Brücke beginnt die Geschichte', (await tafel()) === 'Dem Tod gegeben', await tafel());
const namen = []; for (const k of ['Digit8', 'y', 'Digit6', 'y']) { await p.keyboard.press(k); await vor(2); namen.push(await tafel()); } ok('Tasten 8, Y und 6 wechseln die Szene', namen.join() === 'Parvati formt einen Sohn,Dem Tod gegeben,Kurukshetra,Dem Tod gegeben', namen.join());
// Blicke auf das Tor im Tal
await p.addStyleTag({ content: '#start{display:none}' }); await p.evaluate(() => { const w = window.__welt; w.st.setze(27, 142, 2.05, 0.06); for (let i = 0; i < 10; i++) w.welt(0.1); }); await p.waitForTimeout(1600); await p.evaluate(() => new Promise((r) => { window.__welt.zeige(); requestAnimationFrame(r); })); await p.screenshot({ path: 'shots/taltor.png' });
ok('keine Fehler in der Konsole', !fehler.length, fehler.join(' | ').slice(0, 400)); await p.close();
const h = await (await b.newContext({ ...devices['iPhone 13'], deviceScaleFactor: 1 })).newPage(); await h.goto(`http://localhost:${P}/?stumm`); await h.waitForFunction(() => window.__welt); await h.screenshot({ path: 'shots/handy-start-yama.png' }); await h.tap('#los5'); await h.waitForFunction(() => window.__welt.lader.hat === 'yama' && !window.__welt.lader.baut); /* leichte Fassung baut die Szene erst jetzt */ await h.evaluate(() => { const w = window.__welt; w.stopp(); w.yama.springe(10); for (let i = 0; i < 40; i++) w.welt(0.1); }); await h.waitForTimeout(1500); await h.evaluate(() => new Promise((r) => { window.__welt.zeige(); requestAnimationFrame(r); })); await h.screenshot({ path: 'shots/handy-yama.png' });
await b.close(); await s.close(); process.exit(schlecht ? 1 : 0);
