// Prüft die Tafeln an den beiden Toren im Tal und am Tor nach Kurukshetra: beim Hingehen da, nach der Rückkehr still, nach dem Weggehen wieder da: node scripts/pruefung-tore.mjs
import { createRequire } from 'node:module';
import { createServer } from 'vite';
const { chromium } = createRequire(import.meta.url)('playwright');
let s, seite = process.env.SEITE; if (!seite) { s = await createServer({ server: { port: 5190 }, logLevel: 'error' }); await s.listen(); seite = 'http://localhost:5190/'; }
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
let schlecht = 0; const ok = (n, w, i = '') => { console.log(w ? 'ok    ' : 'FEHLER', n, i); if (!w) schlecht++; };
const p = await b.newPage({ viewport: { width: 640, height: 360 } }), fehler = []; p.on('pageerror', (e) => fehler.push(e.message));
await p.goto(seite); await p.waitForFunction(() => window.__welt, null, { timeout: 120000 }); await p.click('#los'); await p.waitForTimeout(200);
for (const [name, x, z, hx, hz] of [['yama', 14, 150, 5000, 5052], ['bodhi', 80, 146, 5000, 8031]]) {
  const e = await p.evaluate(([name, x, z, hx, hz]) => {
    const w = window.__welt, { st } = w; w.stopp(); st.aktiv = true; const d = w[name].talTor.rotation.y, v = [Math.sin(d), Math.cos(d)];
    const tafel = () => { for (let i = 0; i < 5; i++) w.welt(0.03); return document.querySelector('#tafel').classList.contains('da') ? document.querySelector('#tafel h2').textContent : null; };
    const vor = (l) => { st.setze(x + v[0] * l, z + v[1] * l, 0, 0); return tafel(); }, durch = (a, b) => { st.setze(a, b, 0, 0); w.welt(0.01); return st.pos.x > 4000; };
    const gesprochen = []; const sage = w.stimme.sage.bind(w.stimme); w.stimme.sage = (t) => { if (t) gesprochen.push(t); return sage(t); };
    const r = { weit: vor(40), hin: vor(6), drin: durch(x, z), drinnen: tafel() }; gesprochen.length = 0;
    r.draussen = !durch(hx, hz); r.abstand = Math.hypot(st.pos.x - x, st.pos.z - z); r.zurueck = [tafel(), vor(8), vor(10.5), vor(12), vor(9)]; r.stimme = [...gesprochen];
    r.weg = vor(20); r.wieder = vor(6); r.nochmal = durch(x, z); durch(hx, hz); r.zweimal = tafel(); w.stimme.sage = sage; return r;
  }, [name, x, z, hx, hz]);
  ok(`${name}: Einladung beim Hingehen`, !e.weit && e.hin?.startsWith('Das Tor'), e.hin); ok(`${name}: hinein, Begrüßung drüben`, e.drin && !!e.drinnen, e.drinnen);
  ok(`${name}: zurück im Tal, keine Tafel und keine Stimme`, e.draussen && e.abstand < 6 && e.zurueck.every((t) => !t) && !e.stimme.length, JSON.stringify([e.zurueck, e.stimme]));
  ok(`${name}: nach dem Weggehen wieder da`, !e.weg && e.wieder === e.hin); ok(`${name}: auch bei der zweiten Rückkehr still`, e.nochmal && !e.zweimal);
}
const k = await p.evaluate(() => {
  const w = window.__welt, { st } = w, gesprochen = []; w.stimme.sage = (t) => { if (t) gesprochen.push(t); };
  const gehe = (von, bis) => { const t = new Set(); for (let z = von; von < bis ? z <= bis : z >= bis; z += von < bis ? 2 : -2) { st.setze(0, z, 0, 0); w.welt(0.03); if (document.querySelector('#tafel').classList.contains('da')) t.add(document.querySelector('#tafel h2').textContent); } return [...t]; };
  w.kuru.vonVorn(); gehe(150, 290); const hin = gehe(290, 418); gehe(418, 440); gesprochen.length = 0; const her = gehe(418, 210), stimme = [...gesprochen], wieder = gehe(210, 380);
  gehe(380, 440); document.dispatchEvent(new KeyboardEvent('keydown', { code: 'Digit6', bubbles: true })); for (let i = 0; i < 5; i++) w.welt(0.03); return { hin, her, stimme, wieder, taste6: document.querySelector('#tafel h2').textContent, z: st.pos.z, da: document.querySelector('#tafel').classList.contains('da') };
});
ok('kurukshetra: Begrüßung auf dem Hinweg', k.hin.includes('Kurukshetra')); ok('kurukshetra: auf dem Rückweg keine Tafel und keine Stimme', !k.her.length && !k.stimme.length, JSON.stringify([k.her, k.stimme]));
ok('kurukshetra: beim nächsten Hinweg wieder da', k.wieder.includes('Kurukshetra')); ok('kurukshetra: Taste 6 zeigt sie', k.da && k.taste6 === 'Kurukshetra', JSON.stringify(k));
ok('keine Fehler in der Konsole', !fehler.length, fehler.join(' | ')); await b.close(); await s?.close(); process.exit(schlecht ? 1 : 0);
