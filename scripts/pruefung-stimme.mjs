// Prüft in Echtzeit, dass die Stimme zu den Tafeln passt, die Szene auf sie wartet und sie sich abschalten lässt: node scripts/pruefung-stimme.mjs [milchozean|kurukshetra|ganesha|janaka|yama|bodhi]
// Beim Milchozean beginnt AB=anfang mit der Einführung, AB=rahu mit Rahu. SEK setzt die Dauer
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { createServer } from 'vite';
const name = process.argv[2] ?? 'janaka', KNOPF = { milchozean: 'los', kurukshetra: 'los2', ganesha: 'los3', janaka: 'los4', yama: 'los5', bodhi: 'los6' }[name], PORT = 5180 + +(KNOPF.slice(3) || 1);
const { chromium } = createRequire(import.meta.url)('playwright');
const s = await createServer({ server: { port: PORT }, logLevel: 'error' }); await s.listen();
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=user-gesture-required'] });
let schlecht = 0; const ok = (n, w, i = '') => { console.log(w ? 'ok    ' : 'FEHLER', n, i); if (!w) schlecht++; };
const p = await b.newPage({ viewport: { width: 960, height: 540 } }), fehler = []; p.on('pageerror', (e) => fehler.push(e.message)); p.on('console', (m) => /error|warning/.test(m.type()) && !/GL|GPU/.test(m.text()) && fehler.push(m.text()));
await p.goto(process.env.SEITE ?? `http://localhost:${PORT}/`); await p.waitForFunction(() => window.__welt, null, { timeout: 120000 });
ok('vor dem Betreten kein Ton', await p.evaluate(() => !window.__welt.stimme.ctx)); await p.click('#' + KNOPF); if (name === 'milchozean') { if (process.env.AB === 'rahu') { await p.keyboard.press('Digit5'); await p.evaluate(() => { window.__welt.schaetze.t = 48; }); } else if (process.env.AB) await p.evaluate(() => window.__welt.st.setze(0, -93)); else await p.keyboard.press('Digit5'); } if (name === 'kurukshetra') await p.evaluate(() => { const w = window.__welt, o = w.kuru.wagen.position; w.st.setze(o.x, o.z - 18); }); await p.waitForTimeout(200);
// Zeichnen kostet ohne Grafikkarte zu viel, darum die Welt in Echtzeit ohne Bild weiterlaufen lassen
await p.evaluate(() => { const w = window.__welt; w.stopp(); let v = performance.now(); w.uhr = setInterval(() => { const t = performance.now(); w.welt(Math.min(0.1, (t - v) / 1000)); v = t; }, 33);
  w.log = []; let alt = null; setInterval(() => { const { stimme: s } = w, da = document.querySelector('#tafel').classList.contains('da'), txt = document.querySelector('#tafel p').firstChild?.data; const z = { tafel: da ? txt?.slice(0, 24) : null, passt: !da || s.text === txt, spricht: s.spricht, zeit: performance.now() / 1000, rest: s.ende ? s.ende - s.ctx.currentTime : 0 }; if (!alt || alt.tafel !== z.tafel || alt.spricht !== z.spricht) w.log.push(z); alt = z; }, 30); });
await p.waitForTimeout(+(process.env.SEK ?? 30) * 1000);
const log = await p.evaluate(() => window.__welt.log); let schnitt = 0, folge = [];
log.forEach((z, i) => { const v = log[i - 1]; if (z.tafel && z.tafel !== folge.at(-1)) folge.push(z.tafel); if (v?.spricht && v.tafel && z.tafel !== v.tafel) schnitt++; });
ok('mindestens zwei Momente laufen durch', folge.length >= 2, folge.join(' | ')); ok('kein Satz wird abgeschnitten', schnitt === 0, `${schnitt} Schnitte`); ok('zu jeder Tafel wird gesprochen', folge.every((t) => log.some((z) => z.tafel === t && z.spricht))); ok('die Stimme liest den gezeigten Text', log.every((z) => z.passt));
const js = JSON.parse(readFileSync('stimme/stimmen.json', 'utf8')), datei = { milchozean: 'schaetze' }[name] ?? name, texte = [...[datei, ...(name === 'milchozean' ? ['einfuehrung', 'rahu'] : [])].map((d) => readFileSync(`src/${d}.js`, 'utf8')).join('\n').matchAll(/text: '((?:[^'\\]|\\.)*)'/g)].map((m) => m[1]);
ok('jede Tafel hat eine Aufnahme', texte.every((t) => js[t]) && (name !== 'milchozean' || js['Samudra Manthan –\nDas Quirlen des Milchozeans']), `${texte.length} Texte`);
if (name === 'janaka') {
await p.keyboard.press('KeyN'); await p.waitForTimeout(1500); ok('N wechselt zur Stimme des nächsten Moments', await p.evaluate(() => { const w = window.__welt; return w.stimme.spricht && w.stimme.text === w.jan.auf?.text; }));
await p.keyboard.press('KeyM'); await p.waitForTimeout(100); ok('M schaltet stumm', await p.evaluate(() => !window.__welt.stimme.spricht && document.querySelector('#ton').textContent.startsWith('Stimme aus')));
const lauf = await p.evaluate(async () => { const { jan } = window.__welt, a = jan.t, z = performance.now(); await new Promise((r) => setTimeout(r, 3000)); return (jan.t - a) / ((performance.now() - z) / 1000); }); ok('ohne Stimme läuft die Szene im alten Tempo', Math.abs(lauf - 1) < 0.06, lauf.toFixed(2));
await p.evaluate(() => document.exitPointerLock()); await p.waitForTimeout(100); await p.click('#ton'); await p.waitForTimeout(1200); ok('Knopf schaltet wieder ein', await p.evaluate(() => { const w = window.__welt; return w.stimme.an && (!w.jan.auf || w.stimme.spricht); }));
await p.keyboard.press('Digit8'); await p.waitForTimeout(700); ok('beim Verlassen verstummt sie', await p.evaluate(() => { const w = window.__welt.stimme; return !w.spricht || w.text !== window.__welt.jan.auf?.text; }));
}
ok('keine Fehler in der Konsole', !fehler.length, fehler.join(' | ').slice(0, 300)); await b.close(); await s.close(); process.exit(schlecht ? 1 : 0);
