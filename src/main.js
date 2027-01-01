import * as THREE from 'three';
import { U, initPaint, DUNST } from './paint.js';
import { rahmenBild } from './textures.js';
import { himmel, boden3d, himalaya, baeume, bueschel } from './tal.js';
import { terrasse, SAEULEN } from './terrasse.js';
import { meer, Kaemme, M, wasserY } from './meer.js';
import { mandara, bergR } from './mandara.js';
import { kurma, KOPF } from './kurma.js';
import { koerper, kopf, VU, BAHN, punkt } from './vasuki.js';
import { Zuengeln } from './schlangenkopf.js';
import { Schaetze } from './schaetze.js';
import { Figuren } from './figuren.js';
import { stimme } from './stimme.js';
import { klang } from './klang.js';
import { klangbild, quellenText, FOLGEN } from './klangbild.js';
import { Steuerung } from './steuerung.js';
import { LEICHT, erleichtere } from './geraet.js';
import { Nachlader, platzhalter } from './nachlader.js';
import { Kurukshetra, feldKreise } from './kurukshetra.js';
import { GaneshaSzene, kailash } from './ganesha.js';
import { YamaSzene, yamaTal } from './yama.js';
import { BodhiSzene, bodhiTal } from './bodhi.js';
import { JanakaSzene } from './janaka.js';
import { MANDARA, START, KOPFSEITE, KURU, KAIL, JAN, YAMA, BODHI, clamp, smooth } from './world.js';

const flaeche = document.getElementById('bild'), knopf = document.getElementById('los');
document.getElementById('rahmen').style.borderImage = `url(${rahmenBild()}) 60 round`;
const renderer = new THREE.WebGLRenderer({ canvas: flaeche, antialias: true, powerPreference: 'high-performance' });
renderer.outputColorSpace = THREE.LinearSRGBColorSpace; // Farben sind bereits sRGB
renderer.setClearColor(DUNST);
const szene = new THREE.Scene(), kamera = new THREE.PerspectiveCamera(50, 1, 0.15, 6000);

initPaint();
const wald = baeume(), berg = mandara(), schild = kurma(), drehpunkt = new THREE.Group();
drehpunkt.position.set(MANDARA.x, 0, MANDARA.z); drehpunkt.add(berg);
const wasser = meer(), kaemme = new Kaemme(), schlange = kopf(), figuren = new Figuren(), zuengeln = new Zuengeln();
const berge = himalaya();
szene.add(boden3d(), berge, wald.gruppe, bueschel(), terrasse(), wasser, kaemme.gruppe, drehpunkt, schild, koerper(), schlange, figuren.gruppe, himmel());
const schaetze = new Schaetze(kamera, figuren); szene.add(schaetze.gruppe);
// Yamas Welt und der Bodhi-Baum sind eigene Szenen, im Tal stehen nur ihre Tore
const kailashBerg = kailash(), torYama = yamaTal(), torBodhi = bodhiTal(); szene.add(kailashBerg, torYama.talTor, torYama.talFeuer, torBodhi.talTor);
const BAU = { kuru: () => new Kurukshetra(), gan: () => new GaneshaSzene(kailashBerg), yama: () => new YamaSzene(torYama), bodhi: () => { const s = new BodhiSzene(torBodhi); s.vorbereiten(renderer); return s; }, jan: () => new JanakaSzene() };
let kuru, gan, yama, bodhi, jan, lader = null;
if (LEICHT) { // Handy: Platzhalter, bis man hingeht. Die Tore im Tal wirken schon
  const { zeige, hin, durchsTor, amTor, kreise } = YamaSzene.prototype, B = BodhiSzene.prototype, tafel = document.getElementById('tafel');
  kuru = platzhalter(); gan = platzhalter(); jan = platzhalter(); yama = platzhalter({ ...torYama, tafel, zeige, hin, durchsTor, amTor, kreise }); bodhi = platzhalter({ ...torBodhi, tafel, zeige: B.zeige, hin: B.hin, durchsTor: B.durchsTor, amTor: B.amTor, kreise: B.kreise });
  const leer = { kuru, gan, jan, yama, bodhi }, schleier = document.getElementById('schleier');
  const zeigeSchleier = (an, fehler) => { schleier.hidden = !an; if (fehler) { schleier.firstElementChild.textContent = 'Das hat nicht geklappt. Bitte lade die Seite neu.'; schleier.lastElementChild.hidden = false; } };
  schleier.lastElementChild.addEventListener('click', () => location.reload());
  flaeche.addEventListener('webglcontextlost', () => { laeuft = false; zeigeSchleier(true, true); });
  lader = new Nachlader({ bau: BAU, bleibt: [szene], schleier: zeigeSchleier, zeichne: (s, ort) => waerme([s ?? szene], [ort]),
    setze: (name, neu) => {
      const s = neu ?? leer[name]; if (name === 'kuru') kuru = s; else if (name === 'gan') gan = s; else if (name === 'jan') jan = s; else if (name === 'yama') yama = s; else bodhi = s;
      if (!['yama', 'bodhi'].includes(name)) { if (neu) szene.add((lader.netz = neu.gruppe)); else szene.remove(lader.netz); }
    } });
} else { kuru = BAU.kuru(); gan = BAU.gan(); yama = BAU.yama(); bodhi = BAU.bodhi(); jan = BAU.jan(); szene.add(kuru.gruppe, gan.gruppe, jan.gruppe); }
wasser.material.uniforms.uKopf.value.set(KOPF.x, KOPF.z);

const st = new Steuerung(kamera, flaeche, [...wald.kreise, ...SAEULEN, ...figuren.kreise(), ...feldKreise(), ...yama.kreise(), ...bodhi.kreise()]);
const blickZu = (x, z, vx, vz) => Math.atan2(-(x - vx), -(z - vz));
st.setze(START.x, START.z, blickZu(MANDARA.x, MANDARA.z, START.x, START.z) , 0.02);

// Auflösung passt sich an, damit ältere Grafikchips flüssig bleiben
const VOLL = Math.min(devicePixelRatio || 1, 2); // volle Auflösung, auch auf Retina
let schaerfe = VOLL, sperre = 0;
function groesse() {
  renderer.setPixelRatio(schaerfe); renderer.setSize(innerWidth, innerHeight, false);
  kamera.aspect = innerWidth / innerHeight;
  // im Hochformat das Sichtfeld weiten, sonst sähe man nur einen Streifen
  kamera.fov = kamera.aspect < 1 ? Math.min(72, 50 / Math.sqrt(kamera.aspect)) : 50; kamera.updateProjectionMatrix();
  renderer.getDrawingBufferSize(U.uAufl.value); U.uStrich.value = clamp(U.uAufl.value.y / 620, 1, 2.6);
}
addEventListener('resize', groesse); groesse();

const q = { zeit: 0, wucht: 0, takt: 0, an: false, zug: 0 };
const TAKT = 9.5, WEG = 7;
const tmpA = new THREE.Vector3(), tmpB = new THREE.Vector3();
const ABEND = new THREE.Vector3(1.05, 0.985, 0.9), STAUB = new THREE.Color('#dcc39a'), SONNE = U.uSonne.value.clone(), SONNE_FELD = new THREE.Vector3(0.1, 0.6, -0.72), SONNE_HOF = new THREE.Vector3(-0.6, 0.62, 0.42); let warSued = false, warWest = false, warOst = false;
let zurueck = false; // gerade durch ein Tor ins Tal zurückgekehrt: Die Einladung am Tor schweigt, bis man sich entfernt hat
let andere = null; // die abgetrennte Welt, in der man gerade ist: Yamas Haus oder der Bodhi-Baum
const tafelWeg = () => { document.getElementById('tafel').classList.remove('da'); stimme.sage(null); };
function welt(dt, sofort) { weltlauf(dt, sofort); if (klang.ctx && !lader?.baut) klang.schritt(dt, klangbild({ dt, st, q, schaetze, kuru, gan, jan, yama, bodhi, andere }), stimme.spricht); }
function weltlauf(dt, sofort) {
  q.zeit += dt; U.uZeit.value = q.zeit;
  if (st.aktiv && !((st.pos.x < YAMA.ab || st.pos.z < BODHI.abZ) && yama.durchsTor(st))) bodhi.durchsTor(st);
  if (lader?.pruefe(st.pos)) return; // die Szene wird erst gebaut
  const drueben = st.pos.x < YAMA.ab ? null : st.pos.z > BODHI.abZ ? bodhi : yama;
  if (drueben !== andere) { // Weltenwechsel: Die Tafel gehört dann der anderen Seite
    tafelWeg(); zurueck = !drueben; if (andere) { andere.drin = false; andere.verlasse(); } andere = drueben; yama.auf = bodhi.auf = null;
    if (andere) andere.drin = true; else { schaetze.tafelNr = -1; kuru.auf = gan.auf = jan.auf = null; }
  }
  if (andere) return andere.schritt(dt, q.zeit, kamera, st.aktiv);
  // Nähe: Terrasse und Landzungen. Hysterese, damit es am Rand nicht flackert
  const reihe = Math.hypot(Math.abs(st.pos.x) - 60, st.pos.z + 185) - 25, nah = Math.min(Math.hypot(st.pos.x, st.pos.z + 95), reihe), beiReihe = reihe < 0;
  const terr = Math.abs(st.pos.x) < 5 && st.pos.z < -82 && st.pos.z > -114;
  // Südlich des Tals: die Schatzfolge ruht, bis man zurückkommt. Der Himalaya bleibt fern, auch wenn man auf ihn zugeht
  const suedlich = st.pos.z > 200; berge.position.z = Math.max(0, st.pos.z - 150);
  const westlich = !suedlich && st.pos.x < -190; // im Westen gehört die Tafel der Ganesha-Geschichte
  const oestlich = !suedlich && st.pos.x > 195; // im Osten gehört sie Yajnavalkya an Janakas Hof
  if (warOst && !oestlich) { jan.zeige(null); schaetze.tafelNr = -1; kuru.auf = null; gan.auf = null; }
  if (warWest && !westlich) { gan.zeige(null); schaetze.tafelNr = -1; kuru.auf = null; }
  if (westlich) { if (!warWest) { tafelWeg(); gan.auf = null; } }
  else if (oestlich) { if (!warOst) { tafelWeg(); jan.auf = null; } }
  else if (!suedlich) { if (warSued) { kuru.zeige(null); schaetze.tafelNr = -1; } schaetze.schritt(dt, q.zeit, (terr || beiReihe) && !st.flug && st.aktiv, q.wucht); }
  else if (!warSued) tafelWeg();
  warSued = suedlich; warWest = westlich; warOst = oestlich; jan.schritt(dt, q.zeit, kamera, oestlich && st.aktiv); gan.schritt(dt, q.zeit, kamera, westlich && st.aktiv); kuru.schritt(dt, q.zeit, kamera, suedlich && st.aktiv);
  if (zurueck && [YAMA, BODHI].every(({ talTor: a }) => Math.hypot(st.pos.x - a.x, st.pos.z - a.z) > 14)) zurueck = false;
  if (!suedlich && !westlich && !oestlich && schaetze.tafelNr < 0) yama.zeige(st.aktiv && !zurueck ? yama.amTor(st.pos) ?? bodhi.amTor(st.pos) : null); else yama.auf = null;
  U.uStimmung.value.copy(schaetze.stimmung).lerp(ABEND, kuru.tiefe); if (gan.tiefe > 0) U.uStimmung.value.multiply(tmpA.set(1, 1, 1).lerp(gan.stimmung, gan.tiefe)); if (jan.tiefe > 0) U.uStimmung.value.multiply(tmpA.set(1, 1, 1).lerp(jan.stimmung, jan.tiefe)); U.uDunst.value.set(DUNST).lerp(STAUB, kuru.tiefe);
  U.uSonne.value.copy(SONNE).lerp(SONNE_FELD, kuru.tiefe).lerp(SONNE_HOF, jan.tiefe).normalize(); // auf dem Feld kommt das Mallicht von vorn, damit Gesichter lesbar bleiben
  berge.scale.y = 1 - 0.36 * kuru.tiefe; berge.children.forEach((b, i) => (b.material.uniforms.uFern.value = [0.6, 0.75][i] * (1 - 0.48 * kuru.tiefe)));
  const { wild, rueck, ende, rast } = schaetze, glatt = smooth(0, 1, ende);
  q.an = !schaetze.wartet && (schaetze.laeuft || (q.an ? nah < 75 : nah < 42)); // erst die Einführung, dann das Quirlen
  const ziel = q.an ? 1 : 0; q.wucht += clamp(ziel - q.wucht, -dt / 6, dt / 4.5);
  const grund = smooth(0, 1, q.wucht), w = grund * (1 - rueck) * (1 - rast);
  // Meer: beim Aufschäumen wilder, im Ausklang des Finales löst sich der Strudel auf
  const see = grund * (1 - ende) + 0.45 * wild - 0.6 * ende;
  if (q.wucht > 0) q.takt += dt * (Math.PI * 2 / TAKT) * (0.35 + 0.65 * grund) * (1 - rueck) * (1 - rast); else q.takt = 0;
  // Ziehen: kräftig anfangen, kurz halten, dann wechselt die Seite
  const s = Math.sin(q.takt), form = Math.sin((Math.PI / 2) * s) * 0.65 + s * 0.35;
  const versatz = -form * WEG * w; // positiv: Richtung Kopf, die Asuras ziehen. Die Devas beginnen
  q.zug = -Math.cos(q.takt) * w;
  VU.uVersatz.value = versatz; VU.uSchlaengel.value += dt * (0.5 + 1.1 * w) * (1 - 0.92 * glatt); VU.uAmp.value = (0.35 + 0.55 * w) * (1 - 0.6 * glatt);
  drehpunkt.rotation.y = (-KOPFSEITE * versatz) / (bergR(54) + 2);
  M.uGlatt.value = glatt; M.uWucht.value = see; M.uWirbel.value += dt * Math.max(0.05, 0.22 + 0.75 * see);
  schild.position.y = 0.35 * Math.sin(q.zeit * 0.5) + 0.35 * w * Math.sin(q.takt * 2); schild.rotation.z = 0.007 * w * s;
  schild.userData.kopf.rotation.x = -0.02 + 0.02 * Math.sin(q.zeit * 0.37); schild.userData.kopf.rotation.y = 0.2 + 0.04 * Math.sin(q.zeit * 0.21);
  punkt(BAHN.s1 + versatz, schlange.position);
  const k = schlange.userData.kopf; k.rotation.y = schlange.userData.gier + 0.12 * Math.sin(q.zeit * 0.4); k.rotation.x = 0.2 + 0.05 * Math.sin(q.zeit * 0.63);
  zuengeln.schritt(dt, w, k.userData.kiefer);
  kaemme.schritt(dt);
  figuren.gruppe.visible = kamera.position.z < 300; // jenseits der Hügel unsichtbar klein
  if (!suedlich || sofort) figuren.schritt(dt, q.zeit, versatz, q.zug, w, sofort, rueck, rast, schaetze);
}

const male = () => renderer.render(andere ? andere.szene : szene, kamera);
let vorher = 0, laeuft = false; const messung = [];
function bildlauf(t) {
  if (!laeuft) return;
  requestAnimationFrame(bildlauf);
  if (lader?.baut) { vorher = t; return; }
  const roh = (t - vorher) / 1000; vorher = t; const dt = clamp(roh, 0, 0.05);
  st.schritt(dt); welt(dt); if (lader?.baut) return; male();
  if (roh < 0.25) messung.push(roh);
  if (messung.length >= 80) {
    const m = messung.sort((a, b) => a - b)[40]; messung.length = 0;
    // Zu langsam: gröber rechnen. Läuft es danach 15 Sekunden flüssig, vorsichtig wieder schärfer
    let neu = schaerfe;
    if (m > 1 / 48) { neu = Math.max(Math.min(VOLL, 0.8), schaerfe * clamp(Math.sqrt(1 / 55 / m), 0.65, 0.9)); sperre = t + 15000; }
    else if (m < 1 / 56 && t > sperre) neu = Math.min(VOLL, schaerfe * 1.12);
    if (neu !== schaerfe) { schaerfe = neu; groesse(); }
  }
}

async function vorbereiten() {
  await schaetze.laden();
  erleichtere(szene); welt(0, true);
  await waerme(LEICHT ? [szene] : [szene, yama.szene, bodhi.szene], LEICHT ? [schaetze.gruppe] : [schaetze.gruppe, kuru.gruppe, gan.gruppe, jan.gruppe, yama.ort, bodhi.ort]);
  renderer.render(szene, kamera);
}
async function waerme(szenen, verborgen) {
  // Einmal alles ungeklippt und mit den noch verborgenen Schätzen zeichnen: lädt Geometrien und Texturen vorab in die Grafikkarte
  const ziel = new THREE.WebGLRenderTarget(64, 64), merk = [];
  for (const s of szenen) s.traverse((o) => { if (o.isMesh) { merk.push([o, o.frustumCulled]); o.frustumCulled = false; } });
  for (const g of verborgen) g.traverse((o) => { if (!o.visible) { merk.push([o, o.frustumCulled, 1]); o.visible = true; } });
  for (const s of szenen) await renderer.compileAsync(s, kamera);
  renderer.setRenderTarget(ziel); for (const s of szenen) renderer.render(s, kamera); renderer.setRenderTarget(null); ziel.dispose();
  for (const [o, f, aus] of merk) { o.frustumCulled = f; if (aus) o.visible = false; }
}
vorbereiten().then(() => {
  knopf.disabled = false; knopf.textContent = 'Das Tal betreten';
  const los = () => {
    if (laeuft) return;
    document.getElementById('start').classList.add('weg'); knopf.blur(); st.aktiv = true; if (!matchMedia('(pointer: coarse)').matches) st.fange();
    stimme.wecke(); klang.wecke(stimme.ctx); ton.hidden = !stimme.gibtEs; klangKnopf.hidden = !klang.ctx;
    laeuft = true; vorher = performance.now(); requestAnimationFrame(bildlauf);
  };
  const ton = document.getElementById('ton'), tonText = () => { ton.firstChild.textContent = stimme.an ? 'Stimme an' : 'Stimme aus'; ton.setAttribute('aria-pressed', stimme.an); };
  stimme.beiWechsel = tonText; tonText(); ton.addEventListener('click', () => { stimme.schalte(); ton.blur(); });
  const klangKnopf = document.getElementById('klang'), klangText = () => { klangKnopf.firstChild.textContent = klang.an ? 'Klänge an' : 'Klänge aus'; klangKnopf.setAttribute('aria-pressed', klang.an); };
  klang.beiWechsel = klangText; klangText(); klangKnopf.addEventListener('click', () => { klang.schalte(); klangKnopf.blur(); });
  document.getElementById('quellen').lastElementChild.textContent = quellenText;
  const zumFeld = () => { st.setze(KURU.x, KURU.blick, Math.PI, -0.09); kuru.vonVorn(); };
  const knopf2 = document.getElementById('los2'); knopf2.hidden = false; knopf2.addEventListener('click', () => { zumFeld(); los(); });
  const zumPalast = () => { st.setze(KAIL.x + 24, KAIL.z, Math.PI / 2, 0.045); gan.vonVorn(); };
  const knopf3 = document.getElementById('los3'); knopf3.hidden = false; knopf3.addEventListener('click', () => { zumPalast(); los(); });
  const zuYama = () => yama.hin(st);
  const knopf5 = document.getElementById('los5'); knopf5.hidden = false; knopf5.addEventListener('click', () => { zuYama(); los(); });
  const zumBaum = () => bodhi.hin(st);
  const knopf6 = document.getElementById('los6'); knopf6.hidden = false; knopf6.addEventListener('click', () => { zumBaum(); los(); });
  const zumHof = () => { st.setze(JAN.x - 26, JAN.z + 3.5, -Math.PI / 2 - 0.18, 0.06); jan.vonVorn(); };
  const knopf4 = document.getElementById('los4'); knopf4.hidden = false; knopf4.addEventListener('click', () => { zumHof(); los(); });
  knopf.addEventListener('click', los);
  addEventListener('keydown', (e) => {
    if (!st.aktiv || e.repeat || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key.toLowerCase() === 'm') stimme.schalte();
    if (e.key.toLowerCase() === 'k') klang.schalte();
    if (e.code === 'KeyR') { if (andere) andere.vonVorn(); else if (st.pos.z > 200) kuru.vonVorn(); else if (st.pos.x < -190) gan.vonVorn(); else if (st.pos.x > 195) jan.vonVorn(); else schaetze.vonVorn(); }
    if (e.key.toLowerCase() === 'y') zuYama(); // e.key, damit es auf deutscher Tastatur die Taste Y ist
    if (e.key.toLowerCase() === 'b') zumBaum();
    if (e.code === 'KeyN' && andere) andere.weiter();
    if (/^(?:Digit|Numpad)8$/.test(e.code)) zumPalast();
    if (/^(?:Digit|Numpad)9$/.test(e.code)) { if (st.pos.x > -285 || st.pos.z > 200) zumPalast(); else gan.weiter(); }
    if (/^(?:Digit|Numpad)0$/.test(e.code)) zumHof();
    if (e.code === 'KeyN' && !andere && Math.abs(st.pos.x) < 190 && st.pos.z < 200) schaetze.weiter();
    if (e.code === 'KeyN' && !andere && st.pos.x > 195 && st.pos.z < 200) { if (st.pos.x < 275) zumHof(); else jan.weiter(); }
    if (/^(?:Digit|Numpad)6$/.test(e.code)) zumFeld();
    if (/^(?:Digit|Numpad)7$/.test(e.code)) { st.setze(KURU.huegel.x, KURU.huegel.z, Math.PI + 0.4, 0.07); kuru.vonVorn(); }
    const n = /^(?:Digit|Numpad)([1-5])$/.exec(e.code); if (n) schaetze.springe(+n[1] - 1);
  });
  // Haken für die Screenshot-Prüfung
  window.__welt = { THREE, stimme, klang, FOLGEN, U, schaetze, lader, get kuru() { return kuru; }, get gan() { return gan; }, get jan() { return jan; }, get yama() { return yama; }, get bodhi() { return bodhi; }, st, q, welt, renderer, szene, kamera, los, stopp: () => (laeuft = false), zeige: male, schaerfe: () => schaerfe, M, VU, wasserY };
});
