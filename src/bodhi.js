// Siddharthas Erwachen unter dem Bodhi-Baum bei Uruvela, nach dem Palikanon, der Nidanakatha und dem Lalitavistara.
// Wie Yamas Haus eine eigene Szene: Man erreicht sie durch das Steintor im Tal. Gezeichnet wird immer nur eine der Welten.
import * as THREE from 'three';
import { BODHI, YAMA, gelaende, smooth, clamp, mix } from './world.js';
import { stimme } from './stimme.js';
import { U, bild, malfarbe } from './paint.js';
import { schein, spur, wert } from './ganesha.js';
import { himmel, wiese, bodhibaum, sitz, torana, talTor, lehrrad, kette12, lichthaus, aura, wesenstrom, geschosse, bluetenregen, Medaillons } from './bodhi-ort.js';
import { buddhaSitzend, siddharthaGeht, schale, sujata, sotthiya, gefaehrte, mara, girimekhala, toechter, erde, MarasHeer, gottheit, wolke, hirsch, LEBEN } from './bodhi-figuren.js';

// Die Geschichte, frei nacherzählt. d: Dauer in Sekunden, vers: Quelle
const KAPITEL = [
  { d: 14, titel: 'Sechs Jahre Hunger', vers: 'Majjhima Nikaya 36', text: 'Sechs Jahre lang hat Siddhartha gehungert und seinen Körper gequält, bis er nur noch Haut und Knochen war. Die Befreiung vom Leiden hat er so nicht gefunden.' },
  { d: 17, titel: 'Sujatas Milchreis', vers: 'Nidanakatha', text: 'Da bringt ihm die junge Sujata eine goldene Schale mit Milchreis. Er isst, und seine Kraft kehrt zurück. Seine fünf Gefährten wenden sich enttäuscht von ihm ab.' },
  { d: 17, titel: 'Acht Hände voll Gras', vers: 'Nidanakatha', text: 'Am Abend schenkt ihm der Grasschneider Sotthiya acht Hände voll Gras. Siddhartha breitet es unter dem Bodhi-Baum aus und setzt sich, das Gesicht nach Osten.' },
  { d: 11, titel: 'Das Gelübde', vers: 'Nidanakatha', text: '„Mögen Haut, Sehnen und Knochen verdorren: Ich stehe von diesem Platz nicht auf, bevor ich erwacht bin.“' },
  { d: 13, titel: 'Mara kommt', vers: 'Nidanakatha', text: 'Mara, der Herr über Begehren und Tod, will ihn vertreiben. Er reitet auf dem Elefanten Girimekhala heran, und ihm folgt ein Heer von Dämonen.' },
  { d: 13, titel: 'Der Angriff', vers: 'Nidanakatha', text: 'Sie schleudern Speere, Pfeile und glühende Kohlen. Doch alles, was Siddhartha nahe kommt, wird zu Blüten.' },
  { d: 14, titel: 'Maras Töchter', vers: 'Lalitavistara 21', text: 'Nun schickt Mara seine drei Töchter: Begehren, Unzufriedenheit und Lust. Sie tanzen und locken. Siddhartha bleibt still.' },
  { d: 17, titel: 'Die Erde als Zeugin', vers: 'Lalitavistara 21', text: '„Wer bezeugt, dass dir dieser Platz zusteht?“, ruft Mara. Siddhartha berührt mit der rechten Hand die Erde. Da bebt sie und antwortet: „Ich bin seine Zeugin.“ Mara flieht.' },
  { d: 15, titel: 'Die erste Nachtwache', vers: 'Majjhima Nikaya 36', text: 'Stille kehrt ein. In der ersten Nachtwache erinnert er sich an seine früheren Leben, an eines, an hundert, an hunderttausend.' },
  { d: 14, titel: 'Die zweite Nachtwache', vers: 'Majjhima Nikaya 36', text: 'In der zweiten Nachtwache sieht er, wie die Wesen vergehen und wiedergeboren werden, glücklich oder leidend, je nach ihren Taten.' },
  { d: 15, titel: 'Die dritte Nachtwache', vers: 'Majjhima Nikaya 36', text: 'In der dritten Nachtwache erkennt er das Leiden, seinen Ursprung, sein Ende und den Weg dorthin. Die Kette von Gier und Unwissenheit zerbricht.' },
  { d: 15, titel: 'Der Morgenstern', vers: 'Lalitavistara 22 und ostasiatische Überlieferung', text: 'Als der Morgenstern aufgeht, ist er erwacht. Von nun an heißt er der Buddha, der Erwachte.' },
  { d: 15, titel: 'Der Erbauer des Hauses', vers: 'Dhammapada 153–154', text: '„Erbauer des Hauses, du bist durchschaut! Nie wieder baust du ein Haus. Die Balken sind zerbrochen, der First ist gestürzt. Das Begehren ist erloschen.“' },
  { d: 19, titel: 'Die Tore stehen offen', vers: 'Samyutta Nikaya 6.1', text: 'Brahma bittet ihn zu lehren: „Es gibt Wesen mit wenig Staub in den Augen.“ Der Buddha willigt ein: „Offen stehen die Tore zum Todlosen.“' },
];
let summe = 0; for (const k of KAPITEL) { k.t = summe; summe += k.d; }
const T = KAPITEL.map((k) => k.t), ENDE = summe;
const GRUSS = { titel: 'Am Ufer der Neranjara', text: 'Nahe dem Dorf Uruvela steht am Fluss Neranjara ein großer Feigenbaum. Geh näher heran, dann beginnt die Geschichte von Buddhas Erwachen.' };
const AM_TOR = { titel: 'Das Tor nach Uruvela', text: 'Wer hindurchgeht, kommt an den Fluss Neranjara, zum Baum der Erleuchtung. Der Weg zurück bleibt offen.' };

const R = Math.PI / 2, BODEN = [-3.9, 3.4], ISST = T[1] + 7.5, STEHT = T[1] + 14, SETZT = T[2] + 10.6, BERUEHRT = T[7] + 6.4, BRUCH = T[10] + 9.2, ERWACHT = T[11] + 3.2, STURZ = T[12] + 7.5;
export const ZEIT = { T, ISST, BERUEHRT, BRUCH, ERWACHT, STURZ }; // für die Klänge
const W = {
  sujata: { weg: [[T[1] - 0.5, -13.5, 5.6], [T[1] + 2.6, -5.5, 5.6], [T[1] + 4.6, -1.75, 3.7], [T[2] - 1.4, -1.75, 3.7], [T[2] + 4.5, -14, 6.4]], blick: [[0, -1.3], [T[2], -1.3]] },
  geht: { weg: [[STEHT, ...BODEN], [T[2] + 1, ...BODEN], [T[2] + 4, -0.9, 3.9], [T[2] + 7.4, -0.9, 3.9], [T[2] + 9.8, 0, 2.3]], blick: [[STEHT, 0.3], [T[2], 0.6], [T[2] + 4, R], [T[2] + 9.6, R], [T[2] + 10.6, 0]] },
  gras: { weg: [[T[2] - 3.5, 14, 6.6], [T[2] + 3.2, 1.5, 4.0], [T[2] + 9.6, 1.5, 4.0], [T[2] + 15.5, 14.5, 7.2]], blick: [[0, -R], [T[2] + 8, -R]] },
  mara: { weg: [[T[4] + 0.4, -20, -0.6], [T[4] + 7, -7.4, 0.3], [T[7] + 9.6, -7.4, 0.3], [T[7] + 15, -21, -2.4]], blick: [[0, R], [T[4] + 7.5, 0.95], [T[7] + 9, 0.95]] },
};
const FUENF = [[-7.6, 1.6, 0.9], [-9.4, 2.9, 1.15], [-8.9, 0.1, 0.8], [-6.5, -0.6, 0.55], [-10.7, 1.2, 1.1]];
// Tagesverlauf: Horizont, Himmelsmitte, Zenit, Licht
const C = (h) => new THREE.Color(h), TAG = {
  mittag: [C('#e3d6b0'), C('#bccdc2'), C('#8fb0ba'), [1.05, 1.0, 0.92]], abend: [C('#efb075'), C('#c99488'), C('#6f7395'), [1.03, 0.86, 0.75]], nacht: [C('#5a6583'), C('#36456b'), C('#1f2b4b'), [0.66, 0.72, 0.93]],
  mara: [C('#7a4648'), C('#452c42'), C('#21192f'), [0.84, 0.66, 0.7]], tief: [C('#46557a'), C('#283659'), C('#151f3c'), [0.6, 0.67, 0.92]], frueh: [C('#c9a08e'), C('#66789a'), C('#2b4068'), [0.84, 0.84, 0.92]], morgen: [C('#fbd28c'), C('#dfbfa2'), C('#88a9b8'), [1.08, 1.0, 0.88]],
};
const VERLAUF = [[0, 'mittag'], [T[1] + 9, 'mittag'], [T[2] + 4, 'abend'], [T[2] + 12, 'abend'], [T[3] + 8, 'nacht'], [T[4] + 2, 'nacht'], [T[4] + 7, 'mara'], [T[7] + 10, 'mara'], [T[8] + 2, 'nacht'], [T[9], 'tief'], [T[10] + 9, 'tief'], [T[11] + 1.5, 'frueh'], [T[12] + 2, 'frueh'], [T[13] + 5, 'morgen'], [ENDE, 'morgen']];
const MITTE = 2.5; // Brusthöhe des Sitzenden

export const bodhiTal = () => ({ talTor: talTor() });

export class BodhiSzene {
  constructor(tal = bodhiTal()) {
    this.szene = new THREE.Scene(); this.ort = new THREE.Group(); this.ort.position.set(BODHI.x, BODHI.y, BODHI.z); this.szene.add(this.ort);
    this.himmel = himmel(); this.wiese = wiese(); this.baum = bodhibaum(); this.sitz = sitz(); this.tor = torana(); this.tor.position.set(0, 0, BODHI.tor); this.tor.rotation.y = Math.PI; this.talTor = tal.talTor;
    const f = (this.f = { mager: buddhaSitzend({ mager: true }), isst: buddhaSitzend(), geht: siddharthaGeht(), sitzt: buddhaSitzend({ gross: 2.8 }), schale: schale(), sujata: sujata(), gras: sotthiya(), fuenf: [0, 1, 2, 3, 4].map(gefaehrte), elefant: girimekhala(), mara: mara(), toechter: toechter(), erde: erde(), brahma: gottheit({ tuch: '#e9dcba', schal: '#c77a5a' }), sakka: gottheit({ haut: '#c9a06c', tuch: '#3f6d74', schal: '#d9a93f' }), goetter: [gottheit({ tuch: '#b5563f', schal: '#e6d4a4', gross: 1.5 }), gottheit({ haut: '#d2a078', tuch: '#6f8449', schal: '#e0b9a0', gross: 1.5 }), gottheit({ tuch: '#d9a93f', schal: '#4f7079', gross: 1.5 }), gottheit({ haut: '#d2a078', tuch: '#8d6f93', schal: '#e9dcba', gross: 1.5 })], hirsche: [hirsch(), hirsch({ geweih: false, gross: 1.1 })] });
    this.alle = [f.mager, f.isst, f.geht, f.sitzt, f.schale, f.sujata, f.gras, ...f.fuenf, f.elefant, f.mara, ...f.toechter, f.erde, f.brahma, f.sakka, ...f.goetter, ...f.hirsche]; for (const a of this.alle) if (a.hoch) a.k.position.y = a.hoch * a.gross;
    const setz = (a, x, y, z, dr) => { a.o.position.set(x, y, z); a.o.rotation.y = dr; };
    for (const a of [f.mager, f.isst]) setz(a, BODEN[0], 0.02, BODEN[1], 0.5); setz(f.sitzt, 0, 1.24, 0.1, 0); setz(f.erde, -3.3, 0, 2.5, 0.35); setz(f.brahma, 3.7, 0, 2.9, -2.0); setz(f.sakka, -3.9, 0, 2.7, 2.0); f.fuenf.forEach((a, i) => setz(a, FUENF[i][0], 0, FUENF[i][1], FUENF[i][2]));
    [[-3.3, 3.5, 0.45], [3.3, 3.4, -0.45], [5.3, 1.9, -0.75]].forEach(([x, z, d], i) => setz(f.toechter[i], x, 0, z, d)); setz(f.hirsche[0], 6.9, 0, 1.3, -1.2); setz(f.hirsche[1], 8.3, 0, 2.7, -2.3);
    const wg = wolke(); this.wolken = f.goetter.map((a, i) => { const s = i % 2 ? 1 : -1, u = { uLos: { value: 1 } }, g = bild(wg, malfarbe({ uniforms: u, frag: { kopf: 'uniform float uLos;', main: 'if(uLos>.001&&texture2D(uPig,vO.xy*.5+vO.z).g<mix(.2,.8,uLos)) discard;' } })); g.scale.setScalar(1.05); setz(a, s * (i < 2 ? 5.6 : 8.6), 0, i < 2 ? 2.2 : 0.8, -s * (i < 2 ? 0.9 : 1.1)); g.u = u; this.ort.add(g); return g; });
    this.heer = new MarasHeer(); this.rad = lehrrad(); this.kette = kette12(); this.haus = lichthaus(); this.aura = aura(); this.aura.position.set(0, 2.42, -0.55); this.aura.scale.setScalar(1.15); this.strom = wesenstrom(); this.geschosse = geschosse(); this.blueten = bluetenregen(); this.leben = new Medaillons(LEBEN.length);
    this.licht = { kraft: schein(2.2, '#f6cf7a'), hand: schein(1.5, '#fbdc8c'), erde: schein(3.4, '#e6c25c'), herz: schein(1.4, '#fbe0a0'), wach: schein(13, '#fbe3a4'), brahma: schein(3.2, '#f6d88a'), schutz: schein(5.2, '#f3cf8a') }; for (const l of Object.values(this.licht)) l.material.vertexShader = l.material.vertexShader.replace('c.z+=1.2;', 'c.xy*=(c.z+1.2)/c.z; c.z+=1.2;');
    this.ort.add(this.himmel, this.wiese, this.baum, this.sitz, this.tor, this.heer.o, this.rad, this.kette, this.haus, this.aura, this.strom, this.geschosse, this.blueten, this.leben.o, ...this.alle.map((a) => a.o), ...Object.values(this.licht));
    this.tafel = document.getElementById('tafel'); this.stimmung = new THREE.Vector3(1, 1, 1); this.drin = false; this.vonVorn(); this.laeuft = false; this.stelle(0, 0, 0, true);
  }
  // Bilder der früheren Leben, einmal vor dem ersten Bild
  vorbereiten(renderer) { this.leben.male(renderer, LEBEN); }
  kreise() { const T0 = BODHI.talTor, d = this.talTor.rotation.y; return [-1, 1].flatMap((s) => [{ x: T0.x + s * 2.6 * Math.cos(d), z: T0.z - s * 2.6 * Math.sin(d), r: 0.85 }, { x: BODHI.x + s * 2.6, z: BODHI.z + BODHI.tor, r: 0.85 }]); }
  vonVorn() { this.t = 0; this.fertig = false; this.laeuft = true; this.sprung = true; }
  springe(n) { this.vonVorn(); this.t = T[clamp(n, 0, T.length - 1)] + 0.01; }
  get kapitel() { let n = 0; for (let i = 0; i < T.length; i++) if (this.t >= T[i]) n = i; return n; }
  weiter() { if (!this.laeuft && !this.fertig) return this.vonVorn(); this.springe(this.fertig ? 0 : (this.kapitel + 1) % T.length); }
  zeige(x) {
    if (x === this.auf) return; this.auf = x; stimme.sage(x?.text ?? null); this.tafel.classList.toggle('da', !!x); if (!x) return; this.tafel.classList.remove('schlicht', 'schluss'); this.tafel.querySelector('h2').textContent = x.titel; this.tafel.querySelector('p').textContent = x.text;
    if (x.vers) { const s = document.createElement('small'); s.textContent = x.vers; this.tafel.querySelector('p').append(s); }
  }
  hin(st) { st.setze(BODHI.x, BODHI.z + 13, 0, 0.015); this.vonVorn(); }
  durchsTor(st) {
    const oben = st.pos.x < YAMA.ab; if (!oben && st.pos.z < BODHI.abZ) return false; const T0 = BODHI.talTor, e = this.talTor.rotation.y, d = oben ? e : 0, dx = st.pos.x - (oben ? T0.x : BODHI.x), dz = st.pos.z - (oben ? T0.z : BODHI.z + BODHI.tor), q = dx * Math.cos(d) - dz * Math.sin(d), l = dx * Math.sin(d) + dz * Math.cos(d);
    if (Math.abs(q) > 2 || Math.abs(l) > 0.7 || st.y > (oben ? gelaende(T0.x, T0.z) : BODHI.y) + 6) return false;
    if (oben) st.setze(BODHI.x, BODHI.z + BODHI.tor - 4, 0, 0.05); else st.setze(T0.x + Math.sin(e) * 4.5, T0.z + Math.cos(e) * 4.5, e + Math.PI, 0.02);
    const b = document.getElementById('blende'); b.classList.add('zu'); void b.offsetWidth; b.classList.remove('zu'); return true;
  }
  amTor(p) { return Math.hypot(p.x - BODHI.talTor.x, p.z - BODHI.talTor.z) < 11 ? AM_TOR : null; }

  // nur aufgerufen, solange man in dieser Welt ist
  schritt(dt, zeit, kam, aktiv) {
    const x = kam.position.x - BODHI.x, z = kam.position.z - BODHI.z, da = aktiv && z < 23 && Math.abs(x) < 24;
    if (da && !this.laeuft && !this.fertig) this.vonVorn();
    if (da && this.laeuft) { const k = KAPITEL[this.kapitel]; this.t += stimme.schritt(dt, k.text, k.d - 1.1, k.t + k.d - 0.6 - this.t); if (this.t >= ENDE) { this.t = ENDE; this.laeuft = false; this.fertig = true; } }
    const k = KAPITEL[this.kapitel], im = this.t - k.t; if (aktiv) this.zeige(this.laeuft && da ? (im > 0.5 && im < k.d - 0.6 ? k : null) : !this.laeuft && !this.fertig ? GRUSS : null);
    this.stelle(this.t, zeit, dt, this.sprung); this.sprung = false;
    const H = this.himmel.u, s = this.stimmung; U.uStimmung.value.copy(s); U.uDunst.value.setRGB(H.uHor.value.r / s.x, H.uHor.value.g / s.y, H.uHor.value.b / s.z); U.uSonne.value.set(0.45, 0.58, 0.68).normalize();
  }
  verlasse() { this.zeige(null); this.laeuft = this.fertig = false; this.t = 0; this.sprung = true; }

  // Alles folgt allein aus der Zeit t der Geschichte, darum funktionieren Sprünge und Neustart
  stelle(t, zeit, dt, sofort) {
    const f = this.f, L = this.licht, H = this.himmel.u, atem = (a) => Math.sin(zeit * 1.5 + a), weich = (k) => (sofort ? 1 : 1 - Math.exp(-dt * k));
    const da = (g, k) => { g.o.visible = k > 0.001; if (g.o.visible) g.los(1 - k); };
    const gehe = (g, { weg, blick }) => {
      const [x, z] = spur(t, weg), [x2, z2] = spur(t + 0.12, weg), dx = (x2 - x) / 0.12, dz = (z2 - z) / 0.12, v = Math.hypot(dx, dz); g.o.position.x = x; g.o.position.z = z;
      const ziel = v > 0.35 ? Math.atan2(dx, dz) : wert(t, ...blick), ab = Math.atan2(Math.sin(ziel - g.o.rotation.y), Math.cos(ziel - g.o.rotation.y)); g.o.rotation.y += ab * weich(5);
      const gang = clamp(v / 1.8); g.u.uGang.value += (gang - g.u.uGang.value) * weich(8); g.u.uTakt.value = zeit * (3.6 + 1.1 * v); return v;
    };

    // Siddhartha: ausgezehrt, gestärkt, auf dem Weg zum Baum, sitzend
    const satt = smooth(ISST, ISST + 2.4, t), auf = smooth(STEHT, STEHT + 1, t), sz = smooth(SETZT, SETZT + 1.1, t); da(f.mager, 1 - satt); da(f.isst, satt * (1 - auf)); const v = gehe(f.geht, W.geht); da(f.geht, auf * (1 - sz)); da(f.sitzt, sz);
    for (const a of [f.mager, f.isst, f.sitzt]) a.k.scale.y = a.gross * (1 + 0.005 * atem(0));
    const sieht = wert(t, [T[1] + 2, 0], [T[1] + 4, 1], [T[1] + 7, 1], [T[1] + 9, 0]); f.mager.kopf.rotation.set(0.2 - 0.18 * sieht + 0.012 * atem(1), 0.42 * sieht, 0); f.isst.kopf.rotation.set(0.16 + 0.012 * atem(1), 0, 0);
    const nimmt = wert(t, [T[2] + 4.2, 0], [T[2] + 5.4, 1], [T[2] + 7.6, 1], [T[2] + 9.2, 0.5]); f.geht.rechts.rotation.set(0.3 * clamp(v) * Math.sin(zeit * 5) - 0.4 * nimmt, 0, 0); f.geht.kopf.rotation.set(0.08 + 0.14 * nimmt + 0.012 * atem(1), 0, 0);
    const erdeK = wert(t, [T[7] + 4.2, 0], [BERUEHRT, 1], [T[8] - 0.5, 1], [T[8] + 2.5, 0]), lehrt = wert(t, [T[13] + 8.6, 0], [T[13] + 10.8, 1]); f.sitzt.u.uHand.value.set(erdeK, lehrt);
    const stern = wert(t, [T[11] + 0.4, 0], [T[11] + 2.6, 1], [T[11] + 9, 1], [T[11] + 12, 0]); f.sitzt.kopf.rotation.set(0.1 + 0.012 * atem(1) - 0.16 * stern + 0.05 * erdeK, 0.16 * stern + 0.12 * wert(t, [T[13] + 3, 0], [T[13] + 5, 1], [T[13] + 11, 1], [T[13] + 13, 0]), 0);

    // Sujata bringt die Schale, danach ruht sie in seinem Schoß
    const vs = gehe(f.sujata, W.sujata); f.sujata.o.visible = t > T[1] - 0.5 && t < T[2] + 4.6; const reicht = wert(t, [T[1] + 4.8, 0], [T[1] + 6, 1], [T[1] + 7, 1], [T[1] + 8.4, 0]), kniet = wert(t, [T[1] + 4.6, 0], [T[1] + 5.8, 1], [T[1] + 9.5, 1], [T[1] + 11, 0]);
    f.sujata.k.position.y = f.sujata.hoch * f.sujata.gross - 0.85 * kniet; f.sujata.kopf.rotation.set(0.1 + 0.2 * kniet, 0, 0); for (const a of ['rechts', 'links']) f.sujata[a].rotation.set(-0.18 * reicht + 0.02 * Math.sin(zeit * 3) * clamp(vs), 0, 0);
    const uebergabe = smooth(T[1] + 6.4, T[1] + 7.6, t), s = f.sujata.o, sn = Math.sin(s.rotation.y), cs = Math.cos(s.rotation.y), sy = 1.88 * 0.27 + f.sujata.k.position.y + 0.3 * reicht; f.schale.o.visible = t > T[1] - 0.5 && t < STEHT + 0.4; const bn = Math.sin(0.5) * 0.66, bc = Math.cos(0.5) * 0.66; f.schale.o.position.set(mix(s.position.x + sn * 0.62, BODEN[0] + bn, uebergabe), mix(sy, 0.42, uebergabe), mix(s.position.z + cs * 0.62, BODEN[1] + bc, uebergabe)); f.schale.los(t > ISST + 2 ? clamp((t - STEHT + 0.6) / 1) : 0);

    // Die fünf Gefährten sehen zu, schütteln den Kopf und gehen
    f.fuenf.forEach((a, i) => { const t0 = T[1] + 10.2 + i * 0.35, [x, z, b] = FUENF[i]; a.o.visible = t < t0 + 6.4; if (!a.o.visible) return; gehe(a, { weg: [[t0, x, z], [t0 + 6.5, x - 13, z + (i - 2) * 0.8]], blick: [[0, b]] }); const nein = wert(t, [T[1] + 7.5, 0], [T[1] + 8.3, 1], [t0, 1], [t0 + 1, 0]); a.kopf.rotation.set(0.06 + 0.012 * atem(i), nein * 0.3 * Math.sin(zeit * 4.5 + i), 0); });

    // Sotthiya und das Gras
    gehe(f.gras, W.gras); f.gras.o.visible = t > T[2] - 3.5 && t < T[2] + 15.6; f.gras.gras.o.visible = t < T[2] + 6.6; const gibt = wert(t, [T[2] + 3.6, 0], [T[2] + 5, 1], [T[2] + 6.6, 1], [T[2] + 8, 0]); f.gras.rechts.rotation.set(-0.35 * gibt, 0, 0); f.gras.gras.o.position.z = 0.36 + 0.1 * gibt; f.gras.kopf.rotation.set(0.08 + 0.2 * gibt, 0, 0); f.gras.k.rotation.x = 0.12 * gibt;
    const matte = smooth(T[2] + 8.6, T[2] + 10.4, t); this.sitz.gras.visible = matte > 0.01; this.sitz.gras.scale.set(0.2 + 0.8 * matte, 1, 0.2 + 0.8 * matte);

    // Mara auf Girimekhala, das Heer, die Geschosse
    const ve = gehe(f.elefant, W.mara), e = f.elefant.o, mv = t > T[4] && t < T[7] + 15; e.visible = f.mara.o.visible = mv; e.position.y = 0.04 * Math.abs(Math.sin(zeit * 3)) * clamp(ve); f.mara.o.position.set(e.position.x - Math.sin(e.rotation.y) * 0.05, e.position.y + 3.66, e.position.z - Math.cos(e.rotation.y) * 0.05); f.mara.o.rotation.y = e.rotation.y;
    const fort = smooth(T[7] + 11, T[7] + 14.4, t); f.elefant.los(fort); f.mara.los(fort); const zeigt = wert(t, [T[5] + 0.5, 0], [T[5] + 1.5, 1], [T[5] + 10, 1], [T[5] + 12, 0.1], [T[6] + 1, 0.9], [T[6] + 5, 0.2], [T[7] + 0.4, 0.2], [T[7] + 1.4, 1.15], [T[7] + 6, 1.15], [T[7] + 8, 0]), schreck = wert(t, [T[7] + 7.4, 0], [T[7] + 8.6, 1], [T[7] + 12, 1]);
    f.mara.rechts.rotation.set(-0.55 * zeigt - 1.3 * schreck, 0, -0.15 * zeigt); f.mara.links.rotation.set(-1.1 * schreck, 0, 0); f.mara.k.rotation.x = -0.18 * schreck; f.mara.kopf.rotation.set(0.16 + 0.02 * atem(3) - 0.15 * schreck, 0.06 * Math.sin(zeit * 0.9), 0); f.elefant.kopf.rotation.set(0.05 * Math.sin(zeit * 0.8) - 0.28 * schreck, 0.09 * Math.sin(zeit * 0.5), 0); f.elefant.k.rotation.x = -0.07 * schreck;
    this.heer.setze(wert(t, [T[4] + 2.5, 0], [T[4] + 11, 1]), wert(t, [T[4] + 8, 0.2], [T[5] + 0.5, 1], [T[5] + 11, 1], [T[6] + 1, 0], [T[7], 0.1], [BERUEHRT + 0.5, 0.5], [T[7] + 9, 1]), smooth(T[7] + 8.6, T[7] + 14.4, t)); this.geschosse.setze(t - T[5] - 0.8);
    f.toechter.forEach((g, i) => { da(g, wert(t, [T[6] + 1 + i * 0.7, 0], [T[6] + 2.7 + i * 0.7, 1], [T[6] + 11.3 + i * 0.3, 1], [T[6] + 13 + i * 0.3, 0])); const q = zeit * 2.3 + i * 1.6; g.k.rotation.set(0, 0.5 * Math.sin(q * 0.5), 0.05 * Math.sin(q)); g.k.position.set(0.12 * Math.sin(q * 0.5), g.hoch * g.gross + 0.07 * Math.abs(Math.sin(q)), 0); g.rechts.rotation.set(0.12 * Math.sin(q), 0, 0.18 * Math.sin(q)); g.links.rotation.set(0.18 * Math.cos(q), 0, 0.22 * Math.cos(q)); g.kopf.rotation.set(0, 0.2 * Math.sin(q + 1), 0.13 * Math.sin(q)); });

    // Die Erde steigt als Göttin empor
    const zeugin = wert(t, [BERUEHRT + 0.8, 0], [BERUEHRT + 3.4, 1], [T[8] - 0.2, 1], [T[8] + 2.6, 0]); f.erde.o.visible = zeugin > 0.01; f.erde.o.position.y = -3.9 + 3.0 * zeugin; f.erde.kopf.rotation.set(-0.06, 0.25, 0); for (const a of ['rechts', 'links']) f.erde[a].rotation.set(-0.5 * zeugin, 0, 0); this.wiese.u.uBeben.value = clamp((t - BERUEHRT) / 5.5);
    const beb = t > BERUEHRT && t < BERUEHRT + 3.4 ? Math.sin(Math.PI * clamp((t - BERUEHRT) / 3.4)) : 0; this.baum.position.set(0.035 * beb * Math.sin(zeit * 31), 0.03 * beb * Math.sin(zeit * 37), 0); this.sitz.position.y = 0;

    // Drei Nachtwachen: frühere Leben, der Strom der Wesen, die zerbrechende Kette
    this.leben.setze((i) => smooth(T[8] + 1 + i * 0.5, T[8] + 2.2 + i * 0.5, t) * (1 - smooth(T[9] - 0.8 + i * 0.12, T[9] + 0.8 + i * 0.12, t)), t - T[8]); this.strom.setze(wert(t, [T[9] + 0.6, 0], [T[9] + 3, 1], [T[10] - 0.3, 1], [T[10] + 2.2, 0]));
    this.kette.setze(smooth(T[10] + 1.4, T[10] + 5.5, t), clamp((t - BRUCH) / 3), t - T[10]); const rk = wert(t, [BRUCH + 0.6, 0], [BRUCH + 3.4, 1], [T[11] + 2.2, 1], [ERWACHT + 1, 0]); this.rad.visible = rk > 0.01; this.rad.position.set(0, 3.55, -0.45); this.rad.scale.setScalar(Math.max(0.01, 1.45 * rk)); this.rad.rotation.z = -0.25 * (t - BRUCH);

    // Erwachen: Strahlenkranz, goldenes Laub, Blütenregen, Götter in den Wolken
    const wach = smooth(ERWACHT, ERWACHT + 3, t), blitz = wert(t, [ERWACHT - 0.4, 0], [ERWACHT + 0.9, 1], [ERWACHT + 2, 0.8], [ERWACHT + 5.5, 0]); this.aura.setze(wach, wach * (0.72 + 0.05 * atem(0)) * (1 - 0.35 * smooth(T[13], T[13] + 5, t))); this.baum.u.uGlanz.value = wach * (1 - 0.45 * smooth(T[13], T[13] + 8, t)); this.blueten.setze(wert(t, [ERWACHT + 0.5, 0], [ERWACHT + 3.5, 1], [T[13] + 6, 1], [ENDE, 0.45])); this.wiese.u.uSegen.value = smooth(ERWACHT + 2, T[12] + 6, t);
    f.goetter.forEach((g, i) => { const k = smooth(ERWACHT + 2 + i * 0.5, ERWACHT + 4.2 + i * 0.5, t) * (1 - smooth(T[13] + 12 + i * 0.3, T[13] + 15 + i * 0.3, t)), y = (i < 2 ? 4.3 : 2.1) + 0.12 * Math.sin(zeit * 0.7 + i * 1.7) + 1.2 * (1 - k); da(g, k); g.o.position.y = y; g.kopf.rotation.set(0.14 + 0.012 * atem(i), 0, 0); const w = this.wolken[i]; w.visible = k > 0.001; w.u.uLos.value = 1 - k; w.children[1].visible = k > 0.998; w.position.set(g.o.position.x, y - 0.1, g.o.position.z); });

    // Das Haus aus dem Dhammapada steht kurz als Licht um ihn und stürzt ein
    this.haus.setze(wert(t, [T[12] + 0.6, 0], [T[12] + 3, 1]), clamp((t - STURZ) / 2.6));
    // Brahma und Sakka knien nieder
    const bitt = smooth(T[13] + 0.6, T[13] + 2.8, t); for (const [g, s1] of [[f.brahma, 1], [f.sakka, 0.7]]) { da(g, clamp(bitt * 1.3 - (1 - s1))); g.k.rotation.x = 0.16 * wert(t, [T[13] + 3, 0], [T[13] + 5, 1], [T[13] + 8, 1], [T[13] + 10, 0.3], [T[13] + 13, 0.3], [T[13] + 15, 1]); g.kopf.rotation.set(0.02 + 0.012 * atem(s1 * 5), 0, 0); }

    // Rehe: am Anfang und wieder am Morgen
    f.hirsche.forEach((g, i) => { da(g, Math.max(1 - smooth(T[3] + 2 + i, T[3] + 4 + i, t), smooth(T[12] + 9 + i, T[12] + 11 + i, t))); const fr = smooth(0.2, 0.6, Math.sin(zeit * 0.33 + i * 2.4)); g.kopf.rotation.set(0.5 * fr + 0.04 * Math.sin(zeit * 2.1 + i), 0.35 * Math.sin(zeit * 0.47 + i * 3) * (1 - fr), 0); });

    // Himmel
    let a = 0; while (a < VERLAUF.length - 2 && t >= VERLAUF[a + 1][0]) a++; const u = smooth(VERLAUF[a][0], VERLAUF[a + 1][0], t), p = TAG[VERLAUF[a][1]], n = TAG[VERLAUF[a + 1][1]]; H.uHor.value.copy(p[0]).lerp(n[0], u); H.uMit.value.copy(p[1]).lerp(n[1], u); H.uZen.value.copy(p[2]).lerp(n[2], u); this.stimmung.set(...p[3].map((x, i) => mix(x, n[3][i], u)));
    this.stimmung.multiplyScalar(1 + 0.16 * blitz);
    const nacht = wert(t, [T[3], 0], [T[3] + 7, 1], [T[10] + 11, 1], [T[12] + 1, 0]), mt = clamp((t - T[3]) / (T[11] - T[3])), az = mix(-0.42, -0.86, mt), el = 0.2 + 0.26 * Math.sin(Math.PI * Math.min(1, 0.12 + mt * 0.9)); H.uSterne.value = nacht; H.uMondK.value = nacht * (1 - 0.55 * wert(t, [T[4] + 2, 0], [T[4] + 7, 1], [T[7] + 10, 1], [T[8] + 2, 0])); H.uMond.value.set(Math.sin(az) * Math.cos(el), Math.sin(el), -Math.cos(az) * Math.cos(el));
    H.uStern.value = wert(t, [T[10] + 11, 0], [T[11] + 2.6, 1], [T[12] + 8, 0.9], [T[13] + 4, 0]); const sa = 0.62, se = 0.17 + 0.06 * smooth(T[10] + 11, T[12], t); H.uSternD.value.set(Math.sin(sa) * Math.cos(se), Math.sin(se), -Math.cos(sa) * Math.cos(se)); H.uGold.value = smooth(T[11] + 4, T[13] + 5, t);

    // Lichtschein
    const puls = 0.9 + 0.1 * Math.sin(zeit * 2), glocke = (m, b) => Math.max(0, 1 - Math.abs(t - m) / b); L.kraft.setze(BODEN[0], 1.1, BODEN[1], 0.8 * glocke(ISST + 1.2, 1.9)); L.hand.setze(-0.94, 1.45, 1.35, 0.6 * erdeK * smooth(BERUEHRT - 0.4, BERUEHRT + 0.2, t) * puls); L.erde.setze(-3.3, 1.5, 2.1, 0.6 * zeugin * puls);
    L.herz.setze(0, MITTE, 0.5, 0.55 * wert(t, [T[8] + 0.5, 0], [T[8] + 3, 1], [ERWACHT, 1], [ERWACHT + 2, 0]) * puls); L.wach.setze(0, 3.3, 0.2, 0.95 * blitz); L.brahma.setze(3.7, 1.4, 2.7, 0.55 * bitt * (1 - smooth(T[13] + 4, T[13] + 8, t))); L.schutz.setze(0, 2.2, -0.2, 0.42 * wert(t, [T[5], 0], [T[5] + 1.5, 1], [T[5] + 11.5, 1], [T[6] + 1, 0]) * puls);
  }
}
