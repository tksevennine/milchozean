// Was in der Welt gerade klingt. Jede Szene hat eigene Klänge und einen eigenen Grundton der Tanpura.
// Das Swar Sangam spielt überall dieselben fünf Töne. Mit dem Grundton wechselt der Raga: im Tal und beim Bodhi-Baum klingt es nach Bhupali,
// auf dem Schlachtfeld nach Madhyamavati, bei Ganesha nach Durga, an Janakas Hof nach Dhani, in Yamas Welt nach Malkauns, einem Raga der Nacht.
// Lautstärken: 1 wäre fast so laut wie der Erzähler. Üblich sind 0.1 bis 0.4.
import { smooth, clamp, YAMA, BODHI, FLUSS } from './world.js';
import { RAHU_AB, AUSKLANG } from './schaetze.js';
import { ZEIT_RAHU } from './rahu.js';
import { ZEIT as G } from './ganesha.js';
import { ZEIT as J } from './janaka.js';
import { ZEIT as Y } from './yama.js';
import { ZEIT as B } from './bodhi.js';
import QUELLEN from '../klaenge/quellen.json';

// 1 zwischen a und b, weich ein- und ausgeblendet
const von = (t, a, b, r = 2) => smooth(a, a + r, t) * (1 - smooth(b - r, b, t));
const g = G.T, j = J.T, y = Y.T, b = B.T;
const TIEF = 0.893; // Trommeln von Dis nach Cis

const R = Object.fromEntries(Object.entries(ZEIT_RAHU).map(([k, v]) => [k, v + RAHU_AB])); // Rahus Geschichte liegt im Finale

// Ereignisse: [Zeit in der Geschichte, Klang, Lautstärke, { tempo, seite }]
const MOMENTE = [
  [[0.8, 'beben', 0.45], [3.5, 'donner', 0.3], [14.8, 'schwung', 0.25, { tempo: 0.8 }], [17, 'schale', 0.35, { tempo: 0.76 }]], // Halahala
  [[6.5, 'elefant', 0.4], [9.5, 'fussglocken', 0.2], [17, 'fussglocken', 0.15]], // Airavata
  [[3.5, 'glockenspiel', 0.28], [9, 'fussglocken', 0.15]], // Lakshmi
  [[4, 'schale', 0.35, { tempo: 1.14 }], [10, 'glockenspiel', 0.2], [17, 'schale', 0.25, { tempo: 0.76 }]], // Dhanvantari
  [[0.5, 'glockenspiel', 0.25], [6, 'wirbel', 0.35, { tempo: TIEF }], [6.6, 'schwung', 0.3, { seite: -0.5 }], [20.3, 'glockenspiel', 0.25], [24.5, 'fussglocken', 0.22], [38.5, 'schale', 0.35, { tempo: 1.14 }], [44, 'fussglocken', 0.15],
    [RAHU_AB + 1, 'pauke', 0.28, { seite: 0.5 }], [R.TRINKT + 1, 'schale', 0.25, { tempo: 0.853, seite: 0.5 }], [R.ENTLARVT + 1, 'gong', 0.3, { seite: 0.4 }], [R.WURF, 'schwung', 0.45, { seite: 0.5 }], [R.SCHNITT - 0.1, 'klinge', 0.4, { seite: 0.5 }], [R.SCHNITT, 'donner', 0.4], [R.AUFSTIEG, 'wirbel', 0.3, { tempo: TIEF }], [R.JAGD, 'schwung', 0.3, { tempo: 0.7 }], [R.BISS + 0.5, 'beben', 0.45], [R.BISS + 1.5, 'gong', 0.35, { tempo: 0.84 }], [R.HERAUS, 'glockenspiel', 0.28, { seite: -0.4 }], [R.HERAUS + 2, 'schale', 0.35, { tempo: 1.14 }],
    [AUSKLANG + 2, 'schale', 0.3, { tempo: 0.76 }], [AUSKLANG + 5.5, 'muscheln', 0.25, { tempo: TIEF }]], // Finale mit Rahu
];
const E_EINFUEHRUNG = [[1, 'schale', 0.3, { tempo: 0.76 }], [13.5, 'glockenspiel', 0.18], [39, 'muscheln', 0.2, { tempo: TIEF }]];
const E_GANESHA = [[9.6, 'schale', 0.4, { tempo: 1.14 }], [g[1] + 9.2, 'tuer', 0.22], [g[2] + 2.5, 'pauke', 0.35], [g[3] + 0.4, 'pauke', 0.3], [G.HIEB - 0.15, 'klinge', 0.5], [G.HIEB, 'donner', 0.5], [G.HIEB + 0.25, 'gong', 0.4], [g[5] - 0.2, 'tuer', 0.22], [g[5] + 3.5, 'beben', 0.4], [g[5] + 6.5, 'donner', 0.3],
  [g[6] + 0.6, 'pauke', 0.35], [g[7] + 1.2, 'elefant', 0.4, { seite: 0.6 }], [g[7] + 5, 'glockenspiel', 0.22, { seite: 0.5 }], [g[8] + 3.6, 'schale', 0.42, { tempo: 1.14 }], [G.AUF + 0.8, 'elefant', 0.25, { tempo: 1.18 }], [g[9] + 1.5, 'glockenspiel', 0.28], [g[9] + 2.5, 'muscheln', 0.28], [g[9] + 7, 'fussglocken', 0.2]];
const E_JANAKA = [[1, 'muscheln', 0.22], [j[1] + 3, 'kuh', 0.22, { seite: 0.6 }], [J.AUFBRUCH + 0.6, 'kuh', 0.28, { seite: 0.6 }], [j[3] + 1, 'galopp', 0.16, { tempo: 0.75, seite: 0.5 }], [j[3] + 5, 'kuh', 0.2, { tempo: 0.92, seite: 0.3 }], [j[6] + 9, 'donner', 0.22], [j[7] + 1, 'klinge', 0.25], [J.PFEIL[0], 'schwung', 0.5], [J.PFEIL[0] + 1.5, 'schale', 0.3, { tempo: 1.14 }], [J.PFEIL[1], 'schwung', 0.5], [J.PFEIL[1] + 1.5, 'schale', 0.35, { tempo: 0.76 }],
  [j[10] + 8, 'fussglocken', 0.12], [J.LOS - 0.1, 'gong', 0.4], [J.LOS + 0.4, 'glockenspiel', 0.22], [j[12] + 8, 'schale', 0.3, { tempo: 0.76 }]];
const E_YAMA = [[10.5, 'donner', 0.25], [y[1] + 7, 'pauke', 0.3], ...[0, 1, 2].map((i) => [y[2] + 0.4 + i * Y.NACHT, 'schale', 0.35, { tempo: 0.76 * [1, 1.122, 1.26][i] }]), [y[2] + 4, 'eule', 0.2, { seite: -0.6 }], [y[2] + 14, 'eule', 0.16, { seite: 0.7 }], [y[3] + 0.4, 'gong', 0.4], [y[3] + 1.5, 'beben', 0.3], [y[3] + 3.5, 'bueffel', 0.4, { seite: -0.5 }], [y[3] + 6.5, 'hund', 0.25, { seite: -0.4 }], [Y.ABSTIEG, 'pauke', 0.35],
  [y[5] + 8, 'schale', 0.25, { tempo: 1.014 }], [y[8] + 1.5, 'fussglocken', 0.25], [y[8] + 4, 'elefant', 0.28, { seite: 0.6 }], [y[8] + 7.5, 'wiehern', 0.2, { seite: -0.6 }], [y[9] + 5, 'glockenspiel', 0.2], [y[11] + 1, 'schale', 0.35, { tempo: 0.76 }], [y[11] + 8, 'schale', 0.3, { tempo: 1.014 }], [y[12] + 2.5, 'galopp', 0.16, { tempo: 0.85 }], [y[13] + 2, 'glockenspiel', 0.25], [y[13] + 7, 'muscheln', 0.25]];
const E_BODHI = [[b[1] + 1, 'fussglocken', 0.14, { seite: -0.6 }], [b[1] + 3.5, 'kuh', 0.14, { seite: -0.8 }], [B.ISST + 1, 'schale', 0.3, { tempo: 1.14 }], [b[3] + 1.5, 'schale', 0.35, { tempo: 0.76 }], [b[4] + 0.3, 'wirbel', 0.35, { tempo: TIEF }], [b[4] + 1, 'beben', 0.4], [b[4] + 4.5, 'elefant', 0.42, { seite: -0.6 }], [b[5] + 1, 'klinge', 0.3, { seite: -0.5 }], [b[5] + 1.6, 'donner', 0.35], [b[5] + 3.2, 'klinge', 0.25, { seite: 0.5, tempo: 0.9 }], [b[5] + 5, 'schwung', 0.3], [b[5] + 7.5, 'glockenspiel', 0.25],
  [b[6] + 1, 'fussglocken', 0.2], [b[7] + 1, 'pauke', 0.35], [B.BERUEHRT, 'beben', 0.65], [B.BERUEHRT + 0.2, 'gong', 0.4, { tempo: 0.84 }], [B.BERUEHRT + 1.5, 'donner', 0.35], [b[7] + 10, 'elefant', 0.3, { tempo: 1.1, seite: -0.7 }], [b[8] + 1, 'schale', 0.35, { tempo: 0.76 }], [b[9] + 0.8, 'schale', 0.35, { tempo: 0.853 }], [b[10] + 0.8, 'schale', 0.35, { tempo: 0.958 }], [B.BRUCH, 'bruch', 0.4], [B.BRUCH + 0.1, 'gong', 0.25],
  [B.ERWACHT, 'schale', 0.4, { tempo: 1.14 }], [B.ERWACHT + 0.6, 'glockenspiel', 0.28], [B.STURZ, 'bruch', 0.35, { tempo: 0.75 }], [B.STURZ + 0.2, 'donner', 0.25], [b[13] + 2, 'fussglocken', 0.15], [b[13] + 9, 'muscheln', 0.25, { tempo: TIEF }], [b[13] + 14, 'schale', 0.3, { tempo: 0.76 }]];

// Merkt sich je Geschichte die letzte Zeit und meldet, was seither fällig wurde. Sprünge holen nichts nach.
const zuvor = {};
function faellig(wer, t, liste, aktiv = true) {
  const a = zuvor[wer]; zuvor[wer] = t; if (!aktiv || t === a) return []; const ab = a === undefined || t < a || t - a > 1 ? t - 0.06 : a; return liste.filter((e) => e[0] > ab && e[0] <= t).map((e) => e.slice(1));
}
const namen = (l) => [...new Set(l.map((e) => e[1]))];
for (const l of [E_GANESHA, E_JANAKA, E_YAMA, E_BODHI]) l.sort((a, b) => a[0] - b[0]);
export const FOLGEN = { schaetze: MOMENTE, ganesha: E_GANESHA, janaka: E_JANAKA, yama: E_YAMA, bodhi: E_BODHI }; // auch für die Prüfung
const VORRAT = { tal: ['pauke', 'kuckuck', 'pfau'], terrasse: [...new Set(['pauke', ...MOMENTE.flatMap(namen), ...namen(E_EINFUEHRUNG)])], feld: ['muscheln', 'wiehern', 'schnauben', 'galopp', 'elefant', 'klinge', 'schale'], ganesha: namen(E_GANESHA), janaka: [...namen(E_JANAKA), 'pfau'], yama: [...namen(E_YAMA), 'hund'], bodhi: namen(E_BODHI) };
let zugAlt = 0, warFeld = false;

function imTal({ st, q, schaetze: s, kuru, gan, jan }) {
  const { x, z } = st.pos, west = gan.tiefe, ost = jan.tiefe, sued = kuru.tiefe, tal = clamp(1 - west - ost - sued), ereignisse = [], streu = [], L = {};
  const plus = (name, v) => { if (v > 0.002) L[name] = (L[name] ?? 0) + v; }, hoch = smooth(25, 90, st.y - 1.7) * 0.25;
  let ort = z < -60 ? 'terrasse' : 'tal', musik = { laut: 0.28, phrasen: ['01', '02', '06', '07', '03'], pause: [7, 18] };
  // Tal und Ufer
  const ufer = smooth(70, -130, z), n = s.lauf || s.vorbei ? s.moment : -1, t = s.t;
  plus('tanpura-cis', 0.15 * tal); plus('voegel', 0.24 * tal * (1 - 0.6 * ufer)); plus('singvogel', 0.08 * tal * (1 - 0.8 * ufer)); plus('wind', tal * (0.07 + hoch));
  plus('brandung', tal * (0.03 + 0.36 * ufer) * (1 - 0.5 * smooth(0, 1, s.ende))); plus('strudel', tal * ufer * 0.34 * Math.max(0, q.wucht * (1 - s.rast * 0.8) * (1 - s.ende)));
  if (tal > 0.5) {
    streu.push(['kuckuck', 0.13, [25, 60]], ['pfau', 0.1, [55, 120]]);
    if (Math.sign(q.zug) !== Math.sign(zugAlt) && Math.abs(q.zug - zugAlt) < 0.5 && q.wucht > 0.4) ereignisse.push(['pauke', 0.26 * ufer * q.wucht, { seite: q.zug > 0 ? 0.35 : -0.35 }]); // jeder Zug an der Schlange
    if (s.lauf && s.wartet) ereignisse.push(...faellig('einfuehrung', s.einf, E_EINFUEHRUNG));
    if (s.lauf && n >= 0) {
      ereignisse.push(...faellig('schatz' + n, t, MOMENTE[n]));
      plus('dunkel', n === 0 ? 0.4 * von(t, 1, 19, 3) : n === 4 ? 0.3 * von(t, 5.5, 20, 2.5) + 0.34 * von(t, R.ENTLARVT, R.AUFSTIEG + 3, 3) + 0.42 * von(t, R.JAGD, R.HERAUS + 2, 3) : 0); plus('schimmer', n === 2 || n === 3 ? 0.3 * von(t, 3, 27, 3) : n === 4 ? 0.3 * von(t, 19, R.ENTLARVT, 4) + 0.3 * von(t, R.HERAUS, AUSKLANG + 11, 4) : n === 0 ? 0.2 * von(t, 17, 27, 3) : 0);
    }
  }
  zugAlt = q.zug;
  // Kurukshetra
  if (sued > 0) {
    const redet = kuru.an && !kuru.fertig, k = redet ? 0.45 : 1, vorn = smooth(330, 440, z);
    plus('tanpura-dis', 0.16 * sued); plus('wind', sued * (0.24 + hoch)); plus('menge', sued * (0.14 + 0.18 * vorn) * k); plus('gemurmel', sued * 0.1 * vorn * k); plus('heertrommeln', sued * 0.2 * (redet ? 0.2 : 1));
    if (redet && kuru.nr >= 3) plus('schimmer', 0.24 * sued);
    if (sued > 0.5) {
      ort = 'feld'; musik = { laut: 0.28, phrasen: ['05', '11', '08'], pause: [16, 32] };
      if (!warFeld) ereignisse.push(['muscheln', 0.32]);
      streu.push(['wiehern', 0.2 * k, [14, 34]], ['schnauben', 0.24 * k, [9, 22]], ['galopp', 0.16 * k, [22, 48]], ['elefant', 0.15 * k, [35, 75], { tempo: 0.92 }], ['klinge', 0.1 * k, [16, 40]], ['muscheln', 0.2 * k, [60, 110]]);
      ereignisse.push(...faellig('gita', kuru.t, [[3 * 11.2 + 0.3, 'schale', 0.35, { tempo: 0.853 }], [5 * 11.2 + 8, 'schale', 0.3, { tempo: 1.277 }]], redet));
    }
  } warFeld = sued > 0.5;
  // Parvatis Palast
  if (west > 0) {
    const t = gan.t, wald = von(t, g[7], g[8] + 1);
    plus('tanpura-gis', 0.17 * west); plus('bergwind', west * (0.2 + 0.12 * von(t, g[5], g[7]))); plus('voegel', west * 0.13 * (1 - von(t, g[4], g[7], 3)) + 0.15 * west * smooth(g[9], g[9] + 4, t)); plus('dschungel', 0.22 * wald * west);
    plus('dunkel', 0.3 * west * von(t, g[3] + 2, g[6] + 2, 3)); plus('heertrommeln', 0.22 * west * von(t, g[4], G.HIEB + 0.6, 1)); plus('schimmer', 0.28 * west * Math.max(von(t, 0.5, g[1] + 1), von(t, g[7] + 4.5, g[7] + 10), von(t, g[8] + 2, 999)));
    if (west > 0.5) { ort = 'ganesha'; musik = { laut: 0.28, phrasen: ['03', '09', '08'], pause: [9, 22] }; streu.push(['glockenspiel', 0.1, [30, 65]], ['kuckuck', 0.08, [40, 90]]); ereignisse.push(...faellig('ganesha', t, E_GANESHA, gan.laeuft)); }
  }
  // Janakas Hof
  if (ost > 0) {
    const t = jan.t, herde = 1 - smooth(J.AUFBRUCH + 4, j[5], t), still = 1 - smooth(j[12], j[12] + 3, t);
    plus('tanpura-ais', 0.16 * ost); plus('voegel', 0.16 * ost); plus('feuer', 0.16 * ost); plus('gemurmel', ost * still * (0.15 + 0.2 * von(t, j[3] + 3, j[4] + 1.5) + 0.12 * von(t, j[11] + 9, j[12] + 2) - 0.08 * von(t, j[8], j[10])));
    plus('kuehe', ost * (0.03 + 0.25 * herde)); plus('kuhglocken', ost * (0.02 + 0.08 * herde + 0.16 * von(t, J.AUFBRUCH, j[4] + 4))); plus('schimmer', 0.32 * ost * von(t, J.PFEIL[0], j[10] + 1, 3));
    if (ost > 0.5) { ort = 'janaka'; musik = { laut: 0.28, phrasen: ['12', '04', '10'], pause: [9, 20] }; streu.push(['pfau', 0.1, [35, 80]]); if (herde > 0.5) streu.push(['kuh', 0.16, [14, 32]]); ereignisse.push(...faellig('janaka', t, E_JANAKA, jan.laeuft)); }
  }
  return { ort, musik, schleifen: L, streu, ereignisse, vorrat: VORRAT[ort] };
}

function beiYama({ st, yama }) {
  const t = yama.t, z = st.pos.z - YAMA.z, weit = Math.max(0, FLUSS.von - z, z - FLUSS.bis), nah = smooth(34, 10, z), tag = smooth(y[13] + 3, y[13] + 10, t), tanz = von(t, y[8] + 1.5, y[9] + 5, 2);
  return { ort: 'yama', vorrat: VORRAT.yama, musik: { laut: 0.3 * (1 - 0.9 * tanz), phrasen: ['11', '08', '04'], pause: [8, 18], tempo: tag > 0.5 ? 1 : 0.5 }, // eine Oktave tiefer und halb so schnell
    schleifen: { 'tanpura-f': 0.18, dunkel: 0.15 * (1 - tag), bergwind: 0.17 * (1 - 0.6 * tag), fluss: 0.05 + 0.33 * Math.exp(-weit / 11), feuer: 0.05 + 0.14 * nah + 0.2 * von(t, y[6] + 2, y[7] + 1), grillen: 0.16 * von(t, y[2] - 1, y[3] + 1), tanz: [0.34 * tanz, 1.126], schimmer: 0.3 * von(t, y[11], y[13] + 12, 4), voegel: 0.28 * tag },
    streu: [['hund', 0.13 * (1 - tag), [20, 45]], ['eule', 0.12 * (1 - tag), [28, 60]]], ereignisse: faellig('yama', t, E_YAMA, yama.laeuft) };
}

function unterDemBaum({ st, bodhi }) {
  const t = bodhi.t, x = st.pos.x - BODHI.x, z = st.pos.z - BODHI.z, fern = Math.abs(x - 23 - 0.34 * z), mara = von(t, b[4], b[7] + 14, 3), kampf = von(t, b[4] + 2, b[6] + 1, 2), tanz = von(t, b[6] + 0.5, b[7] + 1, 2), nacht = smooth(b[2] + 4, b[3] + 5, t) * (1 - smooth(b[11] - 2, b[11] + 4, t)), morgen = smooth(b[11], b[12], t), tag = 1 - smooth(b[2], b[3], t);
  return { ort: 'bodhi', vorrat: VORRAT.bodhi, musik: { laut: 0.3 * (1 - 0.85 * mara), phrasen: ['01', '07', '02', '06'], pause: [8, 20] },
    schleifen: { 'tanpura-cis': 0.17 * (1 - 0.5 * mara), bach: 0.07 + 0.25 * Math.exp(-fern / 12), dschungel: 0.15 * tag, voegel: 0.08 * tag + 0.3 * morgen, singvogel: 0.1 * morgen, grillen: 0.17 * nacht * (1 - mara), wind: 0.06 + 0.24 * mara,
      dunkel: 0.38 * mara * (1 - 0.5 * tanz), heertrommeln: [0.3 * kampf, TIEF], gemurmel: [0.2 * kampf, 0.7], tanz: [0.3 * tanz, TIEF], schimmer: Math.max(0.2 * von(t, b[8], b[11] + 1, 4), 0.32 * smooth(B.ERWACHT, B.ERWACHT + 3, t)) },
    streu: nacht * (1 - mara) > 0.5 ? [['eule', 0.12, [20, 45]]] : tag > 0.5 ? [['pfau', 0.09, [40, 80]], ['kuckuck', 0.1, [25, 55]]] : [], ereignisse: faellig('bodhi', t, E_BODHI, bodhi.laeuft) };
}

export const klangbild = (w) => (w.andere === w.yama ? beiYama(w) : w.andere === w.bodhi ? unterDemBaum(w) : imTal(w));
const nenne = Object.entries(QUELLEN).filter(([, q]) => q.lizenz !== 'CC0 1.0').map(([nr, q]) => `„${q.titel}“ von ${q.urheber} (Nr. ${nr})`);
export const quellenText = `Musik und Geräusche beruhen auf Aufnahmen von freesound.org, geschnitten und bearbeitet. Unter CC BY 3.0 (creativecommons.org/licenses/by/3.0): ${nenne.join(', ')}. Alle übrigen sind gemeinfrei (CC0), darunter das Swar Sangam von luckylittleraven. Tanpura, Muschelhörner, Wind und Klangflächen sind selbst erzeugt.`;
