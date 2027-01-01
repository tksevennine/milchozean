// Prüft Musik und Klänge: node scripts/pruefung-klang.mjs [szene ...] nimmt je Szene 30 Sekunden auf und misst die Lautstärke gegen den Erzähler.
// Ohne Szene: Ablauf aller Ereignisse im Schnelldurchlauf, Übergänge, Abschalten. AUFNAHME=ordner behält die Aufnahmen.
import { createRequire } from 'node:module';
import { spawnSync } from 'node:child_process';
import { mkdirSync, writeFileSync, mkdtempSync } from 'node:fs';
import { createServer } from 'vite';
const { chromium } = createRequire(import.meta.url)('playwright'), namen = process.argv.slice(2), PORT = 5300 + Math.floor(Math.random() * 400), ordner = process.env.AUFNAHME ?? mkdtempSync('/tmp/klang-'); mkdirSync(ordner, { recursive: true });
const s = process.env.SEITE ? null : await createServer({ server: { port: PORT }, logLevel: 'error' }); await s?.listen();
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=user-gesture-required'] });
let schlecht = 0; const ok = (n, w, i = '') => { console.log(w ? 'ok    ' : 'FEHLER', n, i); if (!w) schlecht++; }, fehler = [];
async function auf(knopf) {
  const p = await b.newPage({ viewport: { width: 480, height: 270 } }); p.on('pageerror', (e) => fehler.push(e.message)); p.on('console', (m) => /error|warning/.test(m.type()) && !/GL|GPU/.test(m.text()) && fehler.push(m.text()));
  await p.goto(process.env.SEITE ?? `http://localhost:${PORT}/`); await p.waitForFunction(() => window.__welt, null, { timeout: 120000 }); ok('vor dem Betreten kein Ton', await p.evaluate(() => !window.__welt.klang.ctx)); await p.click('#' + knopf); await p.evaluate(() => window.__welt.stopp()); return p;
}
const ECHT = () => { const w = window.__welt; let v = performance.now(); setInterval(() => { const t = performance.now(); w.welt(Math.min(0.1, (t - v) / 1000)); v = t; }, 33); };
const ORTE = { tal: ['los'], terrasse: ['los', () => { const w = window.__welt; w.st.setze(0, -93); w.q.wucht = 0.9; w.schaetze.springe(1); }], feld: ['los2'], gespraech: ['los2', () => { const w = window.__welt, o = w.kuru.wagen.position; w.st.setze(o.x, o.z - 18); }], ganesha: ['los3', () => window.__welt.gan.springe(4)], janaka: ['los4', () => window.__welt.jan.springe(3)], yama: ['los5', () => window.__welt.yama.springe(8)], mara: ['los6', () => window.__welt.bodhi.springe(5)], bodhi: ['los6', () => window.__welt.bodhi.springe(11)] };
const laut = (f) => +(/I:\s+(-?[\d.]+) LUFS\s+Threshold/.exec(spawnSync('ffmpeg', ['-i', f, '-af', 'ebur128=peak=true', '-f', 'null', '-']).stderr.toString().split('Summary').pop())?.[1] ?? NaN);
async function messe(n) {
  const [knopf, dazu] = ORTE[n], p = await auf(knopf); if (dazu) await p.evaluate(dazu); await p.evaluate(ECHT); await p.waitForTimeout(2500);
  const r = await p.evaluate(async () => { const { klang, stimme } = window.__welt, c = klang.ctx, nimm = (k) => { const d = c.createMediaStreamDestination(); k.connect(d); const m = new MediaRecorder(d.stream, { mimeType: 'audio/webm;codecs=opus', audioBitsPerSecond: 160000 }), t = []; m.ondataavailable = (e) => t.push(e.data); const fertig = new Promise((r) => (m.onstop = async () => { const a = new Uint8Array(await new Blob(t).arrayBuffer()); let s = ''; for (let i = 0; i < a.length; i += 8192) s += String.fromCharCode(...a.subarray(i, i + 8192)); r(btoa(s)); })); m.start(); return () => (m.stop(), fertig); };
    const a = nimm(klang.haupt), v = nimm(stimme.laut); await new Promise((r) => setTimeout(r, 30000)); return { k: await a(), v: await v(), ort: klang.ort, schleifen: [...klang.schleifen.values()].filter((s) => s.wert).map((s) => `${s.name} ${s.wert.toFixed(2)}`), gespielt: klang.protokoll.map((e) => e[0]), speicher: klang.puffer.size }; });
  await p.close(); const f = (k) => `${ordner}/${n}-${k}.webm`; writeFileSync(f('klang'), Buffer.from(r.k, 'base64')); writeFileSync(f('stimme'), Buffer.from(r.v, 'base64')); const k = laut(f('klang')), v = laut(f('stimme'));
  ok(`${n}: leise, aber hörbar`, k < -27 && k > -42, `Klänge ${k} LUFS, Erzähler ${v} LUFS`); if (v > -40) ok(`${n}: Erzähler steht deutlich darüber`, v - k > 9, `${(v - k).toFixed(1)} dB`); console.log('      ', r.ort, '|', r.schleifen.join(', '), '|', r.gespielt.join(' ')); 
}
for (let i = 0; i < namen.length; i += 3) await Promise.all(namen.slice(i, i + 3).map(messe));
if (!namen.length) {
  const p = await auf('los');
  const r = await p.evaluate(async () => { const w = window.__welt, { klang } = w, aus = {}; w.stimme.schalte(false); const zeiten = (l) => l.map((e) => e[1]);
    const lauf = (wer, hin, folge, fertig) => { hin(); const von = klang.protokoll.length = 0; for (let i = 0; i < 9000 && !fertig(); i++) w.welt(0.05); const da = klang.protokoll.map((e) => e[0]), soll = zeiten(folge); let k = 0; for (const n of da) if (n === soll[k]) k++; aus[wer] = `${k}/${soll.length}`; return von; };
    const orte = []; const ort = () => orte.push(klang.ort);
    w.st.setze(0, -93); w.q.wucht = 1; lauf('schaetze', () => w.schaetze.springe(0), w.FOLGEN.schaetze.flat(), () => w.schaetze.vorbei); ort();
    lauf('ganesha', () => { w.st.setze(-321, 48, Math.PI / 2); w.gan.vonVorn(); w.gan.t = -0.01; }, w.FOLGEN.ganesha, () => w.gan.fertig); ort();
    lauf('janaka', () => { w.st.setze(309, 15); w.jan.vonVorn(); w.jan.t = -0.01; }, w.FOLGEN.janaka, () => w.jan.fertig); ort();
    lauf('yama', () => w.yama.hin(w.st), w.FOLGEN.yama, () => w.yama.fertig); ort(); lauf('bodhi', () => w.bodhi.hin(w.st), w.FOLGEN.bodhi, () => w.bodhi.fertig); ort();
    w.st.setze(0, 430); w.welt(0.05); ort(); w.st.setze(46, 128); w.welt(0.05); ort(); return { aus, orte }; });
  for (const [n, v] of Object.entries(r.aus)) ok(`${n}: alle Ereignisse der Reihe nach`, v.split('/')[0] === v.split('/')[1], v); ok('jede Szene hat ihren eigenen Klangort', r.orte.join() === 'terrasse,ganesha,janaka,yama,bodhi,feld,tal', r.orte.join());
  await p.evaluate(ECHT); await p.waitForTimeout(9000); const im = await p.evaluate(() => window.__welt.klang.schleifen.size > 2 && [...window.__welt.klang.schleifen.keys()].join()); ok('im Tal klingen Vögel und Tanpura', /voegel/.test(im) && /tanpura-cis/.test(im), im); await p.waitForTimeout(4000); const nur = await p.evaluate(() => [...window.__welt.klang.schleifen.keys()].join()); ok('Klänge der verlassenen Szenen enden', !/feuer|fluss|menge|bach/.test(nur), nur);
  await p.keyboard.press('k'); await p.waitForTimeout(1500); ok('K schaltet die Klänge aus, die Stimme bleibt unberührt', await p.evaluate(() => { const w = window.__welt; return !w.klang.an && !w.klang.schleifen.size && w.klang.haupt.gain.value < 0.01 && document.querySelector('#klang').textContent.startsWith('Klänge aus') && document.querySelector('#ton').textContent.startsWith('Stimme aus'); }));
  await p.evaluate(() => document.exitPointerLock()); await p.click('#klang'); await p.waitForTimeout(2500); ok('der Knopf schaltet sie wieder ein', await p.evaluate(() => window.__welt.klang.an && window.__welt.klang.schleifen.size > 2)); await p.close();
}
ok('keine Fehler in der Konsole', !fehler.length, [...new Set(fehler)].join(' | ').slice(0, 400)); await b.close(); await s?.close(); process.exit(schlecht ? 1 : 0);
