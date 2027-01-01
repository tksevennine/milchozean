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
await p.goto('http://localhost:5197/?stumm'); await p.waitForFunction(() => window.__welt);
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
for (const [n, x, z, g, t] of [['Süden', 0, 100, 180, 40], ['Westen', -100, 20, 90, 40], ['Osten', 100, -30, -90, 40], ['Südwesten', -80, 80, 135, 40], ['Nordost am Ufer', 120, -60, -45, 40], ['Landzunge', 45, -160, 0, 30]]) {
  const r = await lauf(x, z, g, t); ok(`Grenze ${n}`, Math.abs(r.x) < 215 && r.z < 215 && r.z > -240 && r.sprung < 0.45, `x ${r.x.toFixed(0)} z ${r.z.toFixed(0)}, größter Schritt ${r.sprung.toFixed(2)} m`);
}
let r = await lauf(0, -70, 0, 1.75); ok('Terrasse vom Tal aus begehbar', r.y > 10.8, `y ${r.y.toFixed(1)} z ${r.z.toFixed(1)}`);
r = await lauf(0, -88, 0, 12); ok('Treppe führt zum Wasser', r.y < 2.5 && r.z < -105, `y ${r.y.toFixed(1)} z ${r.z.toFixed(1)}, größter Höhenschritt ${r.yy.toFixed(2)}`);
r = await lauf(0, -112, 180, 8); ok('Treppe wieder hinauf', r.z > -100, `z ${r.z.toFixed(1)}`);
// Quirlen startet und endet
const q = await p.evaluate(() => { const w = window.__welt, o = []; w.st.aktiv = false; /* ohne Schätze */ w.schaetze.erzaehlt = true; w.st.setze(46, 128); for (let i = 0; i < 200; i++) w.welt(0.05); o.push(w.q.wucht); w.st.setze(0, -92); const v = []; for (let i = 0; i < 500; i++) { w.welt(0.05); v.push(w.VU.uVersatz.value); } o.push(w.q.wucht, Math.min(...v), Math.max(...v)); w.st.setze(46, 128); for (let i = 0; i < 200; i++) w.welt(0.05); o.push(w.q.wucht); w.st.aktiv = true; return o; });
ok('Quirlen ruht im Tal', q[0] === 0); ok('Quirlen läuft an der Terrasse, beide Seiten ziehen', q[1] === 1 && q[2] < -6 && q[3] > 6, q.slice(2, 4).map((v) => v.toFixed(1)).join(' bis ')); ok('Quirlen klingt wieder ab', q[4] === 0);
// Die Schätze und Finale: Start auf der Terrasse, Reihenfolge, Ende, R und 1 bis 5
const sz = await p.evaluate(() => { const w = window.__welt, s = w.schaetze, r = {}, vor = (sek) => { for (let i = 0; i < sek * 10; i++) w.welt(0.1); }, da = () => s.gestalten.map((g) => +g.o.visible).join('');
  s.erzaehlt = false; vor(20); r.tal = s.lauf; w.st.setze(0, -93); vor(40); r.ruht = w.q.wucht === 0 && s.wartet && document.querySelector('#tafel.da h2')?.textContent; vor(40); r.quirlt = !s.wartet && w.q.wucht > 0; r.start = s.lauf; const folge = [], dauer = []; let m = -1, t = 0, platz = [0, 0, 0, 0], frei = [];
  for (let i = 0; i < 3400 && !s.vorbei; i++) { w.welt(0.1); t += 0.1; if (s.moment !== m) { m = s.moment; folge.push(m); dauer.push(t); } }
  r.folge = folge.join(''); r.dauer = dauer.map((v) => Math.round(v)).join(', '); vor(12); r.ende = s.vorbei && da() === '1110' && !s.mohini.o.visible && s.ende === 1; const v = w.VU.uVersatz.value; vor(12); r.still = Math.abs(w.VU.uVersatz.value - v) < 0.01 && w.M.uWucht.value < -0.5; vor(30); r.bleibt = !s.lauf; return r; });
ok('Schätze warten im Tal und starten auf der Terrasse', !sz.tal && sz.start); ok('erst die Einführung, dann das Quirlen', sz.ruht && sz.quirlt, sz.ruht); ok('vier Momente und Finale der Reihe nach', sz.folge === '01234', `Beginn bei ${sz.dauer} s`); ok('danach stehen Shiva, Airavata und Lakshmi am Platz', sz.ende); ok('Ziehen hört auf, Meer ruhig, kein Neustart von selbst', sz.still && sz.bleibt);
const stand = () => p.evaluate(() => { const w = window.__welt, s = w.schaetze; const k = [s.lauf, s.moment]; for (let i = 0; i < 100; i++) w.welt(0.1); return [...k, s.gestalten.map((g) => +g.o.visible).join(''), document.querySelector('#tafel.da h2')?.textContent ?? '']; });
// R nach dem Finale: Licht, Wasser, Schlange und Figuren wie bei einem frischen Lauf
const zustand = () => p.evaluate(() => { const w = window.__welt, s = w.schaetze; return { licht: s.stimmung.toArray(), wasser: [w.M.uGlatt.value, w.M.uWucht.value], kraefte: [s.ende, s.rast, s.jubel, s.schau, s.schatten], schein: Math.max(...s.figuren.alle.map((f) => Math.abs(f.u.uSchein.value))), krug: s.krug.visible, mohini: s.mohini.o.visible, amp: w.VU.uAmp.value, blaetter: s.blaetter.visible, wucht: w.q.wucht }; });
for (const wann of ['nach dem Finale', 'mitten im Raub', 'mitten in der Verteilung']) {
  if (wann !== 'nach dem Finale') { await p.keyboard.press('Digit5'); await p.evaluate((n) => { for (let i = 0; i < n; i++) window.__welt.welt(0.1); }, wann === 'mitten im Raub' ? 140 : 450); }
  const vor = await zustand(); await p.keyboard.press('KeyR'); await p.keyboard.press('KeyN'); await p.evaluate(() => { window.__welt.q.wucht = Math.min(window.__welt.q.wucht, 0.5); for (let i = 0; i < 35; i++) window.__welt.welt(0.1); }); const z = await zustand();
  ok(`R ${wann} setzt alles zurück`, vor.kraefte[1] === 1 && z.licht.every((v) => Math.abs(v - 1) < 0.01) && z.wasser[0] === 0 && z.kraefte.every((v) => v === 0) && z.schein === 0 && !z.krug && !z.mohini && !z.blaetter && z.amp > 0.35, JSON.stringify(z));
}
await p.keyboard.press('KeyR'); let x = await stand(); ok('R startet von vorn', x[0] && x[1] === -1 && x[2][1] === '0', x.join(' ')); 
for (const [n, wer, name] of [[1, '1000', 'Halahala'], [2, '1100', 'Airavata'], [3, '1110', 'Lakshmi'], [4, '1111', 'Dhanvantari'], [5, '1110', '']]) { await p.keyboard.press('Digit' + n); x = await stand(); ok(`Taste ${n} springt zum Moment`, x[1] === n - 1 && x[2] === wer && x[3].startsWith(name), x.slice(1).join(' ')); }
// Rahu nach der Verteilung, N führt durch die Geschichte
const ra = await p.evaluate(() => { const w = window.__welt, s = w.schaetze, r = s.rahu, vor = (sek) => { for (let i = 0; i < sek * 10; i++) w.welt(0.1); }, o = {}; s.springe(4); vor(46); s.weiter(); vor(8); o.kniet = r.figur.o.visible && !r.kopf.visible; vor(22); o.ab = r.kopf.visible && !r.figur.kopf.visible; vor(25); o.dunkel = r.dunkel === 1 && !r.sonne.visible && s.stimmung.x < 0.5; vor(12); o.hell = r.dunkel === 0 && r.sonne.visible; s.weiter(); vor(12); o.weg = r.gruppe.children.every((c) => !c.visible); return o; });
ok('Rahu: kniet, verliert den Kopf, verschluckt die Sonne, sie kommt wieder heraus, alles verschwindet', Object.values(ra).every(Boolean), JSON.stringify(ra));
await p.keyboard.press('KeyR'); const ne = await p.evaluate(() => window.__welt.schaetze.wartet); await p.keyboard.press('KeyN'); ok('N überspringt die Einführung', ne && !(await p.evaluate(() => window.__welt.schaetze.wartet)));
// Kurukshetra: Weg, Grenzen, Gespräch, Tasten 6 und 7, Trennung von den Schätzen
r = await lauf(46, 140, 180, 6); ok('Weg nach Süden führt in den Pass', r.z > 205 && r.sprung < 0.45, `z ${r.z.toFixed(0)}`);
r = await lauf(0, 345, 180, 5.5); ok('Pass führt hinab auf die Ebene', r.z > 405 && r.y < 9, `z ${r.z.toFixed(0)} y ${r.y.toFixed(1)}`);
r = await lauf(-14, 440, 180, 40); ok('Ebene endet im Süden weich', r.z > 640 && r.z < 765 && r.sprung < 0.45, `z ${r.z.toFixed(0)}`);
for (const [n, g] of [['Kauravas', -90], ['Pandavas', 90]]) { r = await lauf(g < 0 ? 12 : -12, 480, g, 20); ok(`vor den ${n} bleibt man stehen`, Math.abs(r.x) > 24 && Math.abs(r.x) < 33, `x ${r.x.toFixed(0)}`); }
r = await lauf(3, 436, 180, 10); ok('Wagen ist fest', r.z < 452 || Math.abs(r.x) > 4, `x ${r.x.toFixed(0)} z ${r.z.toFixed(0)}`);
const tafel = () => p.evaluate(() => { const t = document.querySelector('#tafel'); return t.classList.contains('da') ? t.querySelector('h2').textContent : ''; }), vor = (sek) => p.evaluate((n) => { for (let i = 0; i < n; i++) window.__welt.welt(0.1); }, sek * 10);
await p.keyboard.press('Digit6'); await vor(1); ok('Taste 6 zeigt das Schlachtfeld', (await tafel()) === 'Kurukshetra', await tafel());
await p.keyboard.press('Digit7'); const folge = []; for (let i = 0; i < 80; i++) { await vor(1); const t = await tafel(); if (t !== folge.at(-1)) folge.push(t); } ok('Arjuna und Krishna sprechen nacheinander', folge.filter(Boolean).join() === 'Arjuna,Arjuna,Arjuna,Krishna,Krishna,Krishna', folge.filter(Boolean).join());
const sm = await p.evaluate(() => { const w = window.__welt, m = [w.schaetze.moment, w.schaetze.t]; w.welt(0.1); const ruht = w.schaetze.moment === m[0] && w.schaetze.t === m[1]; w.st.setze(46, 128); w.welt(0.1); const l = w.U.uStimmung.value.distanceTo(w.schaetze.stimmung); return { ruht, l, da: w.kuru.auf }; });
ok('Schätze ruhen auf dem Feld, zurück im Tal ist das Licht wie zuvor', sm.ruht && sm.l < 1e-6 && !sm.da, JSON.stringify(sm));
// Ganesha: Weg nach Westen, Grenzen des Hofs, Tasten 8, 9 und R, Ablauf, Trennung von den anderen Szenen
r = await lauf(-120, 48, 90, 30); ok('Weg nach Westen führt zum Palast', r.x < -325 && r.x > -340 && r.y > 26 && r.sprung < 0.45, `x ${r.x.toFixed(0)} y ${r.y.toFixed(1)}`);
for (const [n, g] of [['Norden', 0], ['Süden', 180]]) { r = await lauf(-310, 48, g, 15); ok(`Hof endet im ${n} weich`, Math.abs(r.z - 48) > 15 && Math.abs(r.z - 48) < 27 && r.sprung < 0.45, `z ${r.z.toFixed(0)}`); }
r = await lauf(-310, 48, -90, 20); ok('vom Hof führt der Weg zurück ins Tal', r.x > -200, `x ${r.x.toFixed(0)}`);
await p.evaluate(() => { const w = window.__welt; w.st.setze(-280, 48); w.gan.fertig = false; w.gan.laeuft = false; }); await vor(1); ok('Tafel begrüßt vor dem Palast', (await tafel()) === 'Parvatis Palast', await tafel());
await p.evaluate(() => window.__welt.st.setze(-315, 48, Math.PI / 2)); const gf = []; for (let i = 0; i < 140; i++) { await vor(1); const t = await tafel(); if (t && t !== gf.at(-1)) gf.push(t); }
const ge = await p.evaluate(() => { const { gan } = window.__welt, g = gan.f.ganesha; return { fertig: gan.fertig, kopf: g.kopf.visible, ekopf: g.ekopf.visible, krone: g.krone.visible, last: gan.last.visible, elefant: gan.f.elefant.o.visible }; });
ok('zehn Momente der Reihe nach', gf.length === 10 && gf[0] === 'Parvati formt einen Sohn' && gf[9] === 'Ganesha, Herr der Ganas', gf.join(' | ')); ok('am Ende steht Ganesha mit Elefantenkopf und Krone', ge.fertig && !ge.kopf && ge.ekopf && ge.krone && !ge.last && !ge.elefant, JSON.stringify(ge));
await p.keyboard.press('KeyR'); await vor(2); const gr = await p.evaluate(() => { const g = window.__welt.gan.f.ganesha; return g.kopf.visible && !g.ekopf.visible && window.__welt.gan.stimmung.x === 1; }); ok('R beginnt die Geschichte von vorn', gr && (await tafel()) === 'Parvati formt einen Sohn', await tafel());
await p.keyboard.press('Digit9'); await vor(2); ok('Taste 9 springt weiter', (await tafel()) === 'Der Wächter', await tafel());
const gz = await p.evaluate(() => { const w = window.__welt, m = w.schaetze.t; w.welt(0.1); const ruht = w.schaetze.t === m; w.st.setze(46, 128); w.welt(0.1); return { ruht, l: w.U.uStimmung.value.distanceTo(w.schaetze.stimmung) }; }); await vor(1); ok('Schätze ruhen beim Palast, danach ist das Tal wie zuvor', gz.ruht && gz.l < 1e-6 && !(await tafel()), JSON.stringify(gz));
await p.keyboard.press('Digit8'); await vor(2); const g8 = await tafel(); await p.keyboard.press('Digit6'); await vor(1); const g6 = await tafel(); await p.keyboard.press('Digit4'); ok('Taste 8 zum Palast, 6 weiter aufs Schlachtfeld', g8 === 'Parvati formt einen Sohn' && g6 === 'Kurukshetra', `${g8}, ${g6}`);
// Janakas Hof: Weg nach Osten, Grenzen, Tasten 0, N und R, Ablauf, Herde, Trennung von den anderen Szenen
r = await lauf(150, 13, -90, 30); ok('Weg nach Osten führt zu Janakas Hof', r.x > 318 && r.x < 330 && r.y > 23 && r.sprung < 0.45, `x ${r.x.toFixed(0)} y ${r.y.toFixed(1)}`);
for (const [n, g] of [['Norden', 0], ['Süden', 180]]) { r = await lauf(306, 12, g, 15); ok(`Janakas Hof endet im ${n} weich`, Math.abs(r.z - 12) > 14 && Math.abs(r.z - 12) < 25 && r.sprung < 0.45, `z ${r.z.toFixed(0)}`); }
r = await lauf(306, 12, 90, 20); ok('vom Hof führt der Weg zurück nach Westen', r.x < 200, `x ${r.x.toFixed(0)}`);
await p.evaluate(() => { const w = window.__welt; w.st.setze(250, 12); w.jan.fertig = false; w.jan.laeuft = false; }); await vor(1); ok('Tafel begrüßt vor Janakas Hof', (await tafel()) === 'Janakas Hof in Videha', await tafel());
const herde = () => p.evaluate(() => { const h = window.__welt.jan.herde, a = {}; let n = 0; const t = window.__welt.jan.t - 36; for (const q of h.k) if (h.ort(q, Math.max(0, t) / 0.1, a)) n++; return n; });
await p.keyboard.press('Digit0'); const h0 = await herde(), jf = []; for (let i = 0; i < 182; i++) { await vor(1); const t = await tafel(); if (t && t !== jf.at(-1)) jf.push(t); }
ok('dreizehn Momente der Reihe nach', jf.length === 13 && jf[1] === 'Tausend Kühe' && jf[9] === 'Der zweite Pfeil' && jf[12] === 'Schweigen', jf.join(' | '));
await vor(40); const js = await p.evaluate(() => { const j = window.__welt.jan; return { fertig: j.fertig, sha: j.f.shakalya.o.visible, raum: j.raum.visible, pfeile: j.pfeile.some((x) => x.visible) }; }); const h1 = await herde();
ok('anfangs genau tausend Kühe, am Ende sind alle fort', h0 === 1000 && h1 === 0, `${h0} → ${h1}`); ok('am Ende: Shakalya fort, Himmel wieder klar', js.fertig && !js.sha && !js.raum && !js.pfeile, JSON.stringify(js));
await p.keyboard.press('KeyR'); await vor(2); ok('R beginnt am Hof von vorn', (await tafel()) === 'Janakas Opferfest' && (await herde()) === 1000, await tafel());
await p.keyboard.press('KeyN'); await vor(2); ok('N springt zum nächsten Moment', (await tafel()) === 'Tausend Kühe', await tafel());
const jz = await p.evaluate(() => { const w = window.__welt, m = w.schaetze.t; w.welt(0.1); const ruht = w.schaetze.t === m; w.st.setze(46, 128); w.welt(0.1); return { ruht, l: w.U.uStimmung.value.distanceTo(w.schaetze.stimmung) }; }); await vor(1); ok('Schätze ruhen am Hof, danach ist das Tal wie zuvor', jz.ruht && jz.l < 1e-6 && !(await tafel()), JSON.stringify(jz));
await p.keyboard.press('Digit0'); await vor(2); const j0 = await tafel(); await p.keyboard.press('Digit8'); await vor(2); const j8 = await tafel(); await p.keyboard.press('Digit4'); ok('Taste 0 zum Hof, 8 weiter zum Palast', j0 === 'Janakas Opferfest' && j8 === 'Parvati formt einen Sohn', `${j0}, ${j8}`);
ok('keine Fehler in der Konsole', !fehler.length, fehler.join(' | ').slice(0, 400));
await p.close();
const ctx = await b.newContext({ ...devices['iPhone 13'], deviceScaleFactor: 1 }), h = await ctx.newPage(); await h.goto('http://localhost:5197/?stumm'); await h.waitForFunction(() => window.__welt);
await h.screenshot({ path: 'shots/handy-start.png' }); await h.tap('#los'); await h.waitForTimeout(1500);
const cdp = await ctx.newCDPSession(h), t = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts });
a = await pos(h); await t('touchStart', [{ x: 90, y: 480, id: 1 }]); await t('touchMove', [{ x: 90, y: 425, id: 1 }]); await h.waitForTimeout(1200);
await t('touchStart', [{ x: 90, y: 425, id: 1 }, { x: 300, y: 400, id: 2 }]); await t('touchMove', [{ x: 90, y: 425, id: 1 }, { x: 250, y: 400, id: 2 }]); await h.waitForTimeout(800); await h.screenshot({ path: 'shots/handy.png' }); await t('touchEnd', []); c = await pos(h);
ok('Touch: Stick geht, zweiter Finger dreht', a.z - c.z > 1 && Math.abs(a.gier - c.gier) > 0.05, `${(a.z - c.z).toFixed(1)} m, ${(c.gier - a.gier).toFixed(2)}`);
await b.close(); await s.close(); process.exit(schlecht ? 1 : 0);
