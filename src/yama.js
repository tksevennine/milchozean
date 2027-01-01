// Katha Upanishad: Nachiketa wartet drei Nächte vor Yamas Haus und befragt den Tod über den Tod und das unsterbliche Selbst.
// Eigene Szene, eine Welt für sich: Man erreicht sie durch das Tor im Tal. Gezeichnet wird immer nur eine der beiden Welten.
import * as THREE from 'three';
import { YAMA, TERRASSE_Y as P, yamaBoden, gelaende, smooth, clamp, mix } from './world.js';
import { stimme } from './stimme.js';
import { U, bild } from './paint.js';
import { teil, verbinde, dreh } from './geo.js';
import { haus, vorhof, nachthimmel, weltentor, talTor, flammen } from './yamas-haus.js';
import { yama, yamaSitzend, nachiketa, nachiketaSitzend, hund, bueffel, taenzerin, ross, schatz, elefant, lichtwagen } from './yama-figuren.js';
import { schein, spur, wert } from './ganesha.js';

// Die Geschichte, frei nacherzählt. d: Dauer in Sekunden, vers: Stelle in der Upanishad
const KAPITEL = [
  { d: 14, titel: 'Dem Tod gegeben', vers: '1.1.1–4', text: 'Nachiketas Vater opfert alte, kraftlose Kühe. „Und wem gibst du mich?“, fragt der Junge dreimal. Da ruft der Vater im Zorn: „Dem Tod gebe ich dich!“' },
  { d: 11, titel: 'Vor Yamas Haus', vers: '1.1.5–7', text: 'Nachiketa nimmt ihn beim Wort und geht zum Haus des Todes. Doch Yama ist fort, und die Tür bleibt zu.' },
  { d: 19, titel: 'Drei Nächte', vers: '1.1.9', text: 'Drei Nächte lang wartet er dort, ohne zu essen. Er geht nicht fort.' },
  { d: 14, titel: 'Yama kehrt heim', vers: '1.1.7–8', text: 'Auf seinem Büffel kommt Yama zurück. Ein Gast, der hungrig vor der Tür sitzt, bringt Unheil über jedes Haus, auch über das des Todes.' },
  { d: 12, titel: 'Drei Wünsche', vers: '1.1.9', text: '„Verehrung dir, junger Brahmane. Drei Nächte hast du hungrig gewartet. Wähle dafür drei Wünsche.“' },
  { d: 11, titel: 'Der erste Wunsch', vers: '1.1.10–11', text: '„Mein Vater soll mir nicht mehr zürnen und mich froh empfangen, wenn ich heimkomme.“ Yama gewährt es.' },
  { d: 13, titel: 'Der zweite Wunsch', vers: '1.1.12–19', text: 'Nachiketa fragt nach dem Feuer, das zum Himmel führt. Yama zeigt es ihm Stein für Stein und nennt es nach ihm: das Nachiketa-Feuer.' },
  { d: 12, titel: 'Der dritte Wunsch', vers: '1.1.20', text: '„Ist ein Mensch gestorben, sagen die einen: Er ist. Die anderen sagen: Er ist nicht. Lehre mich, was wahr ist.“' },
  { d: 15, titel: 'Die Versuchung', vers: '1.1.21–25', text: '„Frag mich nicht nach dem Tod! Nimm Elefanten, Pferde und Gold, nimm Tänzerinnen und Musik, und lebe, so lange du willst.“' },
  { d: 12, titel: 'Nachiketa bleibt dabei', vers: '1.1.26–29', text: '„All das ist morgen vergangen. Behalte die Pferde, den Tanz und den Gesang. Kein Reichtum macht den Menschen satt.“' },
  { d: 12, titel: 'Das Gute und das Angenehme', vers: '1.2.1–4', text: '„Beides tritt an den Menschen heran. Der Weise wählt das Gute, der Tor das Angenehme. Dich konnten die Freuden nicht verlocken.“' },
  { d: 15, titel: 'Das unsterbliche Selbst', vers: '1.2.18–20', text: '„Es wird nicht geboren und stirbt nicht. Wird der Körper getötet, wird es nicht getötet. Kleiner als das Kleinste, größer als das Größte, wohnt es im Herzen.“' },
  { d: 16, titel: 'Der Wagen', vers: '1.3.3–4', text: '„Das Selbst ist der Herr des Wagens, der Körper ist der Wagen. Die Einsicht lenkt ihn, der Geist ist der Zügel, die Sinne sind die Pferde.“' },
  { d: 19, titel: 'Frei vom Tod', vers: '1.3.14 und 2.3.18', text: '„Steht auf, wacht auf!“ So lernt Nachiketa vom Tod selbst und wird frei vom Tod. Und so wird es jeder, der das Selbst erkennt.' },
];
let summe = 0; for (const k of KAPITEL) { k.t = summe; summe += k.d; }
const T = KAPITEL.map((k) => k.t), ENDE = summe;
const GRUSS = { titel: 'Jenseits des Flusses', text: 'Hinter dem Fluss Vaitarani steht das Haus Yamas, des Herrn über den Tod. Geh über die Brücke, dann beginnt die Geschichte von Nachiketa.' };
const AM_TOR = { titel: 'Das Tor zu Yama', text: 'Wer hindurchgeht, kommt vor das Haus des Todes. Der Weg zurück bleibt offen.' };

const R = Math.PI / 2, KNABE = [1.95, 3.7], THRON = [-2.35, 2.5], ALTAR = [-0.1, 2.5], LAMPEN = [2.75, 3.45, 4.15], NACHT = 6.1;
const SITZT = T[1] + 6.5, STEHT = T[3] + 9.6, SETZT = T[10] + 0.6, AUFSTEHEN = T[13] + 2.2, ABSTIEG = T[3] + 8;
export const ZEIT = { T, NACHT, ABSTIEG }; // für die Klänge
const W = {
  knabe: { weg: [[0.6, 14.5, 4.4], [9.4, 3.4, 4.2], [11, ...KNABE]], blick: [[11, -2.4], [T[1] + 5, -2.9], [SITZT, -0.35], [T[3] + 2, -0.35], [T[3] + 4, -0.95], [T[13] + 2, -0.75], [T[13] + 5, 0]] },
  yama: { weg: [[ABSTIEG + 0.4, -3.9, 4.5], [T[4] - 1.4, -2.3, 3.9]], blick: [[T[4], 0.8], [T[8] + 1, 0.8], [T[8] + 3, 0.35], [T[9], 0.35], [T[9] + 1.5, 0.8]] },
  bueffel: { weg: [[T[3] + 0.2, -19.5, 3.0], [T[3] + 7, -5.6, 3.0], [T[4] + 1, -5.6, 3.0], [T[4] + 5, -9.3, 3.0]], blick: [[T[4] - 3, R], [T[4] + 5.2, -R], [T[4] + 7.5, 0.45]] },
};
const D_NACHT = new THREE.Color('#7d6070'), D_TAG = new THREE.Color('#e3ba92'), L_NACHT = new THREE.Vector3(0.84, 0.81, 0.93), L_TAG = new THREE.Vector3(1.06, 0.99, 0.88);

// Was von Yamas Welt im Tal steht: das Tor und seine zwei Flammen
export function yamaTal() {
  const tor = talTor(), T0 = YAMA.talTor, dr = tor.rotation.y, y0 = gelaende(T0.x, T0.z);
  return { talTor: tor, talFeuer: flammen([-1, 1].map((s) => [T0.x + s * 2.5 * Math.cos(dr) + Math.sin(dr), y0 + 1.15, T0.z - s * 2.5 * Math.sin(dr) + Math.cos(dr), 0.42])) };
}

export class YamaSzene {
  constructor(tal = yamaTal()) {
    this.szene = new THREE.Scene(); this.ort = new THREE.Group(); this.ort.position.set(YAMA.x, YAMA.y, YAMA.z); this.szene.add(this.ort);
    this.himmel = nachthimmel(); this.haus = haus(); this.tor = weltentor(); this.tor.position.set(0, 0, YAMA.tor); this.tor.rotation.y = Math.PI; Object.assign(this, tal);
    const f = (this.f = { yama: yama(), thront: yamaSitzend(), knabe: nachiketa(), sitzt: nachiketaSitzend(), bueffel: bueffel(), hunde: [hund(false), hund(true)], elefant: elefant(), ross: ross(), tanz: [taenzerin(0), taenzerin(1)], schatz: schatz() });
    this.alle = [f.yama, f.thront, f.knabe, f.sitzt, f.bueffel, ...f.hunde, f.elefant, f.ross, ...f.tanz, f.schatz]; for (const a of this.alle) if (a.hoch) a.k.position.y = a.hoch * a.gross;
    const setz = (a, x, z, dr) => { a.o.position.set(x, P, z); a.o.rotation.y = dr; };
    setz(f.hunde[0], -5.3, 5.0, 0.35); setz(f.hunde[1], 5.3, 5.0, -0.35); setz(f.elefant, 8.7, 1.9, -0.75); setz(f.ross, -6.9, 1.7, 0.95); setz(f.tanz[0], -4.5, 1.6, 0.3); setz(f.tanz[1], 4.6, 1.7, -0.3); setz(f.schatz, 3.7, 4.2, -0.2);
    f.thront.o.position.set(THRON[0], P + 0.78, THRON[1]); f.thront.o.rotation.y = 0.55; f.sitzt.o.position.set(KNABE[0], P + 0.04, KNABE[1]);
    // Thron, drei Lampen, Feuerbecken, Feueraltar aus Ziegeln
    const t = [], G = '#c39a4a', k = (g, fa, ...r) => t.push(teil(g, fa, ...r)), lampe = dreh([[0.16, 0], [0.05, 0.06], [0.04, 0.28], [0.08, 0.32], [0.2, 0.4], [0.22, 0.46], [0, 0.42]], 14);
    k(new THREE.BoxGeometry(2.5, 0.16, 2.1), '#83707a', [THRON[0], P + 0.08, THRON[1]], [0, 0.55, 0]); k(new THREE.BoxGeometry(2.2, 0.42, 1.8), '#8d3a33', [THRON[0], P + 0.36, THRON[1]], [0, 0.55, 0]); k(new THREE.BoxGeometry(2.36, 0.1, 1.96), G, [THRON[0], P + 0.6, THRON[1]], [0, 0.55, 0]); k(new THREE.SphereGeometry(1, 24, 10), '#3d4a63', [THRON[0], P + 0.64, THRON[1]], [0, 0.55, 0], [1.08, 0.14, 0.9]);
    for (const x of LAMPEN) k(lampe.clone(), G, [x, P * 2 / 3, 6.3]);
    for (const x of [-6.7, 6.7]) { k(dreh([[0.34, 0], [0.34, 0.12], [0.12, 0.24], [0.1, 1.5], [0.18, 1.6], [0.1, 1.7], [0.5, 1.95], [0.55, 2.1], [0, 2.02]], 16), G, [x, P, 0.9]); }
    this.ort.add(bild(verbinde(t)));
    this.ziegel = [[2.1, 0.26, 0], [1.75, 0.26, 0.26], [1.4, 0.26, 0.52], [1.05, 0.2, 0.78]].map(([b, h, y], i) => { const n = 4 - (i >> 1), z = []; for (let a = 0; a < n; a++) for (let c = 0; c < 3; c++) z.push(teil(new THREE.BoxGeometry(b / n - 0.03, h - 0.02, (b * 0.8) / 3 - 0.03), ['#b0563c', '#9c4632', '#c26a48'][(a * 2 + c + i) % 3], [(a - (n - 1) / 2) * (b / n), h / 2, (c - 1) * ((b * 0.8) / 3)])); const g = bild(verbinde(z)); g.position.set(ALTAR[0], P + y, ALTAR[1]); this.ort.add(g); return g; });
    // Flammen: 0 bis 2 Lampen, 3 Altar, danach was immer brennt
    const fl = [...LAMPEN.map((x) => [x, P * 2 / 3 + 0.42, 6.3, 0.5]), [ALTAR[0], P + 0.94, ALTAR[1], 1.45], [-6.7, P + 2.02, 0.9, 1], [6.7, P + 2.02, 0.9, 1]];
    for (let i = 1; i < 24; i += 4) { const z = 29.8 + i * 0.63, y = yamaBoden(0, z); for (const s of [-1, 1]) fl.push([s * 2.45, y + 1.14, z, 0.42]); }
    for (const s of [-1, 1]) fl.push([s * 2.5, 1.15, YAMA.tor - 1, 0.42]); this.feuer = flammen(fl);
    this.wagen = lichtwagen(); this.licht = { selbst: schein(1.5, '#fbe0a0'), herzN: schein(0.9, '#f6cf7a'), herzY: schein(1.0, '#f6cf7a'), tuer: schein(8, '#f3cf7a'), gunst: schein(1.6, '#f6cf7a'), ab: schein(3.2, '#f3b56a') };
    // Schein ohne seitlichen Versatz: beim Vorziehen auf der Sichtlinie bleiben
    for (const l of Object.values(this.licht)) l.material.vertexShader = l.material.vertexShader.replace('c.z+=1.2;', 'c.xy*=(c.z+1.2)/c.z; c.z+=1.2;');
    this.ort.add(this.himmel, this.haus, vorhof(), this.tor, this.feuer, this.wagen, ...this.alle.map((a) => a.o), ...Object.values(this.licht));
    this.tafel = document.getElementById('tafel'); this.stimmung = new THREE.Vector3(1, 1, 1); this.drin = false; this.vonVorn(); this.laeuft = false; this.stelle(0, 0, 0, true);
  }
  // Torpfeiler in beiden Welten, Lampen und Brückengeländer sperrt die Weltgrenze
  kreise() { const T0 = YAMA.talTor, d = this.talTor.rotation.y; return [-1, 1].flatMap((s) => [{ x: T0.x + s * 2.7 * Math.cos(d), z: T0.z - s * 2.7 * Math.sin(d), r: 0.85 }, { x: YAMA.x + s * 2.7, z: YAMA.z + YAMA.tor, r: 0.85 }]); }
  vonVorn() { this.t = 0; this.fertig = false; this.laeuft = true; this.sprung = true; }
  springe(n) { this.vonVorn(); this.t = T[clamp(n, 0, T.length - 1)] + 0.01; }
  get kapitel() { let n = 0; for (let i = 0; i < T.length; i++) if (this.t >= T[i]) n = i; return n; }
  weiter() { if (!this.laeuft && !this.fertig) return this.vonVorn(); this.springe(this.fertig ? 0 : (this.kapitel + 1) % T.length); }
  zeige(x) {
    if (x === this.auf) return; this.auf = x; stimme.sage(x?.text ?? null); this.tafel.classList.toggle('da', !!x); if (!x) return; this.tafel.classList.remove('schlicht', 'schluss'); this.tafel.querySelector('h2').textContent = x.titel; this.tafel.querySelector('p').textContent = x.text;
    if (x.vers) { const s = document.createElement('small'); s.textContent = `Katha Upanishad ${x.vers}`; this.tafel.querySelector('p').append(s); }
  }
  // vor das Haus stellen
  hin(st) { st.setze(YAMA.x, YAMA.z + 16, 0, 0.1); this.vonVorn(); }
  // Durch ein Tor gegangen? Dann in die andere Welt setzen
  durchsTor(st) {
    const oben = st.pos.x < YAMA.ab, T0 = YAMA.talTor, d = oben ? this.talTor.rotation.y : 0, dx = st.pos.x - (oben ? T0.x : YAMA.x), dz = st.pos.z - (oben ? T0.z : YAMA.z + YAMA.tor), q = dx * Math.cos(d) - dz * Math.sin(d), l = dx * Math.sin(d) + dz * Math.cos(d);
    if (Math.abs(q) > 2 || Math.abs(l) > 0.7 || st.y > (oben ? gelaende(T0.x, T0.z) : YAMA.y) + 6) return false;
    if (oben) st.setze(YAMA.x, YAMA.z + YAMA.tor - 4.5, 0, 0.05); else { const e = this.talTor.rotation.y; st.setze(T0.x + Math.sin(e) * 4.5, T0.z + Math.cos(e) * 4.5, e + Math.PI, 0.02); }
    const b = document.getElementById('blende'); b.classList.add('zu'); void b.offsetWidth; b.classList.remove('zu'); return true;
  }
  amTor(p) { return Math.hypot(p.x - YAMA.talTor.x, p.z - YAMA.talTor.z) < 11 ? AM_TOR : null; }

  // nur aufgerufen, solange man in Yamas Welt ist
  schritt(dt, zeit, kam, aktiv) {
    const x = kam.position.x - YAMA.x, z = kam.position.z - YAMA.z, da = aktiv && z < FERN && Math.abs(x) < 24;
    if (da && !this.laeuft && !this.fertig) this.vonVorn();
    if (da && this.laeuft) { const k = KAPITEL[this.kapitel]; this.t += stimme.schritt(dt, k.text, k.d - 1.1, k.t + k.d - 0.6 - this.t); if (this.t >= ENDE) { this.t = ENDE; this.laeuft = false; this.fertig = true; } }
    const k = KAPITEL[this.kapitel], im = this.t - k.t; if (aktiv) this.zeige(this.laeuft && da ? (im > 0.5 && im < k.d - 0.6 ? k : null) : !this.laeuft && !this.fertig ? GRUSS : null);
    this.stelle(this.t, zeit, dt, this.sprung); this.sprung = false;
    U.uStimmung.value.copy(this.stimmung); U.uSonne.value.set(0.42, 0.6, 0.68).normalize();
  }
  verlasse() { this.zeige(null); this.laeuft = this.fertig = false; this.t = 0; this.sprung = true; }

  // Alles folgt allein aus der Zeit t der Geschichte, darum funktionieren Sprünge und Neustart
  stelle(t, zeit, dt, sofort) {
    const { yama: y, thront: ys, knabe: n, sitzt: ns, bueffel: b, hunde, elefant: e, ross: r, tanz, schatz: g } = this.f, L = this.licht, H = this.himmel.u, atem = (a) => Math.sin(zeit * 1.5 + a);
    const gehe = (f, { weg, blick }) => {
      const [x, z] = spur(t, weg), [x2, z2] = spur(t + 0.12, weg), dx = (x2 - x) / 0.12, dz = (z2 - z) / 0.12, v = Math.hypot(dx, dz), h = yamaBoden(x, z);
      f.o.position.set(x, (f.y = f.y === undefined || sofort ? h : f.y + (h - f.y) * (1 - Math.exp(-dt * 14))), z);
      const ziel = v > 0.35 ? Math.atan2(dx, dz) : wert(t, ...blick), ab = Math.atan2(Math.sin(ziel - f.o.rotation.y), Math.cos(ziel - f.o.rotation.y)); f.o.rotation.y += ab * (sofort ? 1 : 1 - Math.exp(-dt * 5));
      const gang = clamp(v / 1.8); f.u.uGang.value = sofort ? gang : f.u.uGang.value + (gang - f.u.uGang.value) * (1 - Math.exp(-dt * 8)); f.u.uTakt.value = zeit * (3.6 + 1.1 * v); return v;
    };
    const da = (f, k) => { f.o.visible = k > 0.001; f.los(1 - k); }; // aus Licht entstehen und vergehen

    // Nachiketa: kommt, wartet, steht, sitzt als Schüler, steht auf
    const w = gehe(n, W.knabe), sitz = wert(t, [SITZT, 0], [SITZT + 0.9, 1], [STEHT, 1], [STEHT + 0.9, 0], [SETZT, 0], [SETZT + 0.9, 1], [AUFSTEHEN, 1], [AUFSTEHEN + 0.9, 0]); da(n, 1 - sitz); da(ns, sitz); ns.o.rotation.y = n.o.rotation.y * 0.85;
    const fragt = wert(t, [T[5] + 0.5, 0], [T[5] + 1.8, 0.7], [T[5] + 7, 0.7], [T[5] + 8.5, 0], [T[7] + 0.5, 0], [T[7] + 2, 1], [T[7] + 9, 1], [T[8], 0]), wehrt = wert(t, [T[9] + 0.6, 0], [T[9] + 2, 1], [T[9] + 8.5, 1], [T[9] + 10, 0]), gruss = wert(t, [T[13] + 5, 0], [T[13] + 6.5, 1]);
    n.rechts.rotation.set(0.45 * clamp(w) * Math.sin(zeit * 5) - 0.75 * fragt - 0.85 * wehrt - 0.35 * gruss, 0, -0.25 * wehrt); n.links.rotation.set(-0.45 * clamp(w) * Math.sin(zeit * 5) - 0.25 * fragt - 0.6 * wehrt - 0.35 * gruss, 0, 0.3 * wehrt);
    n.kopf.rotation.set(0.012 * atem(1) - 0.2 * wert(t, [T[1], 0], [T[1] + 1.5, 1], [T[1] + 5, 1], [SITZT, 0]) - 0.16 * wert(t, [STEHT, 0], [STEHT + 2, 1], [T[13] + 3, 1], [T[13] + 5, 0]), wehrt * 0.22 * Math.sin(zeit * 2.6), 0);
    const muede = wert(t, [T[2] + 1, 0], [T[2] + 15, 1], [T[3] + 2, 1], [T[3] + 5, 0]); ns.kopf.rotation.set(0.04 + 0.3 * muede + 0.012 * atem(1) - 0.2 * wert(t, [T[3] + 3, 0], [T[3] + 5, 1]), 0, 0.08 * muede); ns.k.scale.y = ns.gross * (1 + 0.005 * atem(0));

    // Yama: auf dem Büffel, stehend, thronend
    gehe(b, W.bueffel); b.o.visible = t > T[3]; b.kopf.rotation.set(0.05 + 0.04 * Math.sin(zeit * 0.9), 0.08 * Math.sin(zeit * 0.5), 0); b.o.position.y += 0.02 * Math.sin(zeit * 5) * b.u.uGang.value;
    const reitet = t < ABSTIEG + 1 ? wert(t, [ABSTIEG, 1], [ABSTIEG + 0.8, 0]) * (t > T[3] ? 1 : 0) : 0, lehrt = wert(t, [SETZT, 0], [SETZT + 0.9, 1]); gehe(y, W.yama); da(y, t < ABSTIEG ? 0 : Math.min(smooth(ABSTIEG + 0.3, ABSTIEG + 1.1, t), 1 - lehrt)); da(ys, Math.max(reitet, lehrt));
    if (t < SETZT) { ys.o.position.set(b.o.position.x, b.o.position.y + 2.28, b.o.position.z); ys.o.rotation.y = b.o.rotation.y; } else { ys.o.position.set(THRON[0], P + 0.78, THRON[1] + 0.02); ys.o.rotation.y = 0.55; }
    const neigt = wert(t, [T[4] + 0.6, 0], [T[4] + 2.2, 1], [T[4] + 4.8, 1], [T[4] + 6.5, 0]), gibt = wert(t, [T[4] + 6.5, 0], [T[4] + 8, 0.6], [T[5] + 4.5, 0.6], [T[5] + 6, 1], [T[5] + 9, 1], [T[6], 0.3], [T[6] + 2, 1], [T[6] + 10, 1], [T[7], 0]), lockt = wert(t, [T[8] + 0.8, 0], [T[8] + 3, 1], [T[9], 1], [T[9] + 3, 0]), nach = wert(t, [T[7] + 3, 0], [T[7] + 5, 1], [T[8], 1], [T[8] + 1, 0]);
    y.k.rotation.x = 0.3 * neigt; y.links.rotation.set(-0.75 * gibt - 0.55 * lockt + 0.1 * neigt, 0, 0.75 * lockt); y.rechts.rotation.set(-0.12 * lockt, 0, 0); y.kopf.rotation.set(0.1 + 0.22 * neigt + 0.012 * atem(2) + 0.12 * gibt + 0.16 * nach, 0.12 * nach * Math.sin(zeit * 1.1) + 0.35 * lockt * Math.sin(zeit * 0.8), 0);
    const spricht = lehrt * (t > T[10] + 1 && t < T[13] + 4 ? 1 : 0), segen = wert(t, [T[13] + 4, 0], [T[13] + 6, 1]); ys.rechts.rotation.set(-0.1 * segen + 0.05 * spricht * Math.sin(zeit * 1.7), 0, 0.06 * spricht * Math.sin(zeit * 1.1)); ys.links.rotation.set(0, 0, 0); ys.kopf.rotation.set(0.08 + spricht * (0.04 * Math.sin(zeit * 2.3) + 0.03 * Math.sin(zeit * 3.7)) + 0.012 * atem(3), 0.05 * Math.sin(zeit * 0.6) * lehrt, 0); ys.k.scale.y = ys.gross * (1 + 0.004 * atem(2));

    // Die Hunde beobachten den Jungen, dann ihren Herrn
    hunde.forEach((h, i) => { const s = i ? -1 : 1, auf = wert(t, [T[3], 0], [T[3] + 2, 1], [T[4], 1], [T[4] + 4, 0]), zu = t < T[1] + 3 ? 0.8 * (i ? 0.7 : 1) : i ? -0.6 : 0.55; h.zu = h.zu === undefined || sofort ? zu : h.zu + (zu - h.zu) * (1 - Math.exp(-dt * 1.5)); h.kopf.rotation.set(0.04 * Math.sin(zeit * 0.7 + i * 2), mix(h.zu, -0.9 - (i ? -0.1 : 0.2), auf) + 0.06 * Math.sin(zeit * 0.43 + i), 0.05 * s * Math.sin(zeit * 0.31)); h.k.scale.y = h.gross * (1 + 0.008 * Math.sin(zeit * 2.2 + i)); });

    // Versuchungen: entstehen nacheinander, vergehen bei Nachiketas Antwort
    const reiz = (i) => wert(t, [T[8] + 1.5 + i * 0.9, 0], [T[8] + 3.1 + i * 0.9, 1], [T[9] + 3.4 + i * 0.7, 1], [T[9] + 5.2 + i * 0.7, 0]); [e, r, g, ...tanz].forEach((f, i) => da(f, reiz(i)));
    e.kopf.rotation.set(0.05 * Math.sin(zeit * 0.6), 0.1 * Math.sin(zeit * 0.37), 0); e.k.scale.y = 1 + 0.004 * atem(5); r.k.position.y = 0.04 * Math.abs(Math.sin(zeit * 2.2));
    tanz.forEach((f, i) => { const s = zeit * 2.4 + i * 1.6; f.k.rotation.set(0, 0.5 * Math.sin(s * 0.5), 0.05 * Math.sin(s)); f.k.position.set(0.12 * Math.sin(s * 0.5), f.hoch * f.gross + 0.07 * Math.abs(Math.sin(s)), 0); f.rechts.rotation.set(0.12 * Math.sin(s), 0, 0.18 * Math.sin(s)); f.links.rotation.set(0.18 * Math.cos(s), 0, 0.22 * Math.cos(s)); f.kopf.rotation.set(0, 0.2 * Math.sin(s + 1), 0.13 * Math.sin(s)); });

    // Lampen: für jede Nacht eine, beim gewährten Wunsch flammen sie auf
    const wunsch = [T[5] + 6, T[6] + 9.5, T[11] + 1]; LAMPEN.forEach((_, i) => { const an = smooth(T[2] + 1.2 + i * NACHT, T[2] + 2 + i * NACHT, t), hoch = smooth(wunsch[i], wunsch[i] + 0.6, t) * (1 - 0.62 * smooth(wunsch[i] + 2, wunsch[i] + 4, t)); this.feuer.staerke(i, an * (1 + 0.9 * hoch)); });
    this.ziegel.forEach((z, i) => { const k = smooth(T[6] + 2 + i * 1.4, T[6] + 3 + i * 1.4, t); z.visible = k > 0.01; z.position.y = P + [0, 0.26, 0.52, 0.78][i] + 0.7 * (1 - k); z.scale.setScalar(Math.max(0.01, k)); }); this.feuer.staerke(3, smooth(T[6] + 7.8, T[6] + 9.2, t) * (1 - 0.35 * smooth(T[7], T[7] + 2, t)));

    // Der Wagen des Gleichnisses fährt über der Terrasse
    const wk = wert(t, [T[12] + 0.6, 0], [T[12] + 5, 1], [T[12] + 13.4, 1], [T[12] + 15.6, 0]), v = this.wagen; v.setze(wk); v.position.set(mix(-3.6, -0.9, clamp((t - T[12]) / 16)), P + 3.55 + 0.08 * Math.sin(zeit * 1.6), 2.2); v.rotation.set(0, -0.2, 0.02 * Math.sin(zeit * 1.3)); v.scale.setScalar(1.08); for (const m of v.raeder) m.rotation.z = -zeit * 2.4;

    // Tür und Morgenröte
    const tag = smooth(T[13] + 1, T[13] + 12, t), offen = smooth(T[13] + 3, T[13] + 8, t); this.haus.userData.tuer.forEach((d, i) => (d.rotation.y = (i ? 1 : -1) * 1.75 * offen));
    const im = (t - T[2]) / NACHT, nr = Math.floor(im), u = im < 0 ? 0 : im >= 3 ? 0.13 : im - nr, az = mix(0.72, -0.72, u), el = 0.1 + 0.42 * Math.sin(Math.PI * clamp(u * 0.94 + 0.03)) - (im < 0 ? 0.34 * (1 - smooth(T[1], T[2], t)) : 0) - (im >= 0 && im < 3 && nr ? 0.2 * (1 - smooth(0, 0.08, u)) : 0) + (im >= 3 ? 0.14 * smooth(3, 4, im) - 0.12 : 0); H.uMond.value.set(Math.sin(az) * Math.cos(el), Math.sin(el), -Math.cos(az) * Math.cos(el)).normalize();
    const daemmer = im < 0 ? 0.42 * (1 - smooth(T[1], T[2], t)) : im < 3.12 ? 0.5 * Math.max(0, 1 - Math.min(Math.abs(im - 1), Math.abs(im - 2), Math.abs(im - 3)) / 0.13) : 0; H.uTag.value = Math.max(tag, daemmer); H.uSterne.value = 0.75 + 0.25 * lehrt;

    // Lichtschein
    const selbst = wert(t, [T[11] + 1, 0], [T[11] + 4, 1], [T[13] + 9, 1], [T[13] + 13, 0.45]), puls = 0.9 + 0.1 * Math.sin(zeit * 2);
    const kx = sitz > 0.5 ? ns : n, hoch = sitz > 0.5 ? P + 0.72 : P + 1.85; L.herzN.setze(kx.o.position.x, hoch, kx.o.position.z, 0.95 * selbst * puls); L.herzY.setze(THRON[0], P + 1.55, THRON[1], 0.8 * selbst * (1 - 0.5 * tag) * puls);
    const sp = v.localToWorld(v.selbst.clone()); this.ort.worldToLocal(sp); if (!sofort || wk > 0) L.selbst.setze(v.position.x + (sp.x - v.position.x), sp.y, sp.z, 1.3 * wk * puls); else L.selbst.setze(0, 0, 0, 0);
    L.tuer.setze(0, P + 2.6, -1.5, 0.75 * offen); L.gunst.setze(KNABE[0], P + 1.6, KNABE[1], 0.75 * Math.max(0, 1 - Math.abs(t - T[5] - 7) / 1.8)); L.ab.setze(-4.4, P + 2.4, 3.6, 0.7 * Math.max(0, 1 - Math.abs(t - ABSTIEG - 0.5) / 0.9));

    const dunkel = 1 - 0.2 * wert(t, [T[11], 0], [T[11] + 3, 0.6], [T[12] + 3, 1], [T[12] + 13, 1], [T[13] + 1, 0]), hell = Math.max(tag, daemmer * 0.6); this.stimmung.copy(L_NACHT).lerp(L_TAG, hell).multiplyScalar(dunkel); U.uDunst.value.copy(D_NACHT).lerp(D_TAG, Math.max(tag, daemmer));
  }
}
const FERN = 30.5;
