// Yajnavalkya, sein Schüler, König Janaka, Gargi und die Gelehrten der Kuru und Panchala.
import * as THREE from 'three';
import { V, dreh } from './geo.js';
import { Sammler, lage, kugel, ring, rohr } from './form.js';
import { rumpf, perlen, kette, haare, ohrschmuck } from './menschen.js';
import { Figur, armteil, fuss, kopfAn, parvati, FAUST } from './ganesha-figuren.js';

const X = [1, 0, 0], GOLD = '#c79d49', GOLD2 = '#d9b768', PERLE = '#6d3b28';

// Bart aus Strähnen, am Kinn angesetzt. l: Länge in Metern
function bart(h, kz, l, f) {
  const f2 = new THREE.Color(f).multiplyScalar(0.8).getStyle(), st = (p) => (Math.sin(p.x * 420 + p.y * 24) > 0.45 ? f2 : f);
  h.R([[0, 0.688, kz + 0.066, 0.044, 0.026], [0, 0.66, kz + 0.076, 0.056, 0.033], [0, 0.65 - l * 0.35, kz + 0.086, 0.05, 0.032], [0, 0.65 - l * 0.75, kz + 0.092, 0.03, 0.022], [0.004, 0.65 - l, kz + 0.09, 0.004, 0.004]], st, { seg: 22, n: 6, seite: X }, (p) => Math.max(0, 0.62 - p.y) * 0.12);
  for (const a of [-1, 1]) {
    h.R([[a * 0.076, 0.775, kz + 0.022, 0.008, 0.016], [a * 0.071, 0.725, kz + 0.036, 0.016, 0.022], [a * 0.055, 0.68, kz + 0.058, 0.022, 0.024], [a * 0.03, 0.645, kz + 0.078, 0.022, 0.022], [a * 0.02, 0.61, kz + 0.086, 0.006, 0.006]], st, { seg: 9, n: 4 });
    h.R([[a * 0.003, 0.7195, kz + 0.0955, 0.0035, 0.004], [a * 0.02, 0.717, kz + 0.092, 0.0055, 0.006], [a * 0.036, 0.703, kz + 0.081, 0.005, 0.006], [a * 0.046, 0.676, kz + 0.071, 0.002, 0.003]], f, { seg: 7, n: 4 });
  }
}

// sitz: mit verschränkten Beinen; bartl: Bartlänge; haar: 'knoten' hochgebunden, 'lang' offen, 'zopf' geschoren mit Haarsträhne
export function weiser({ sitz = false, gross = 1.95, haut = '#c4946c', gesichtshaut, dunkel = '#8c5f45', tuch = '#e6d9b8', saum = '#a8402f', schal = '#c9862f', haarf = '#2b1f1c', bartl = 0.2, haar = 'knoten', tilak = 'shiva', senk = 0.2, koenig = false, fein = true, stab = false, pothi = false } = {}) {
  const f = new Figur(gross), s = new Sammler(), h = new Sammler(), z = rumpf(s, haut, 0.05), kz = z(0.7) + 0.02;
  const tuch2 = new THREE.Color(tuch).multiplyScalar(0.84).getStyle(), falte = (p) => (Math.sin(p.y * 70 + p.x * 20) > 0.72 ? tuch2 : tuch);
  if (sitz) {
    s.R([[0, -0.03, -0.02, 0.19, 0.15], [0, 0.05, 0, 0.19, 0.138], [0, 0.11, 0.004, 0.158, 0.116], [0, 0.125, 0.004, 0.142, 0.1]], tuch, { seg: 22, n: 4, seite: X });
    for (const a of [-1, 1]) {
      s.R([[a * 0.07, 0.04, 0.02, 0.09, 0.1], [a * 0.2, 0.06, 0.17, 0.1, 0.1], [a * 0.33, 0.055, 0.29, 0.085, 0.082], [a * 0.29, 0.03, 0.385, 0.066, 0.064], [a * 0.14, 0.02 + (a > 0 ? 0.035 : 0), 0.4, 0.056, 0.053], [0, 0.015 + (a > 0 ? 0.045 : 0), 0.385, 0.046, 0.043]], falte, { seg: 14, n: 5, seite: [0, 1, 0] });
      fuss(s, haut, lage([-a * 0.05, 0.02 + (a > 0 ? 0.05 : 0), 0.385], [0, -a * 1.35, a * 0.9]), koenig);
    }
  } else {
    // Dhoti: weites Tuch, vorn Faltenbahn, Saum über den Knöcheln
    s.R([[0, -0.1, -0.005, 0.185, 0.135], [0, -0.02, -0.01, 0.188, 0.142], [0, 0.06, 0, 0.172, 0.128], [0, 0.115, 0.004, 0.15, 0.108], [0, 0.13, 0.004, 0.14, 0.1]], tuch, { seg: 22, n: 4, seite: X });
    for (const a of [-1, 1]) {
      s.K(rohr([[a * 0.08, 0, 0, 0.108, 0.128], [a * 0.095, -0.22, 0.01, 0.116, 0.128], [a * 0.1, -0.45, 0.012, 0.106, 0.114], [a * 0.104, -0.64, 0, 0.1, 0.108], [a * 0.106, -0.74, 0, 0.098, 0.104], [a * 0.106, -0.755, 0, 0.06, 0.064]], { seg: 22, n: 9, seite: X }), (p) => (p.y < -0.7 ? saum : falte(p)));
      s.R([[a * 0.107, -0.7, 0, 0.04, 0.045], [a * 0.109, -0.8, -0.004, 0.032, 0.036], [a * 0.11, -0.87, 0, 0.031, 0.037]], haut, { seg: 10, n: 3, seite: X }); fuss(s, haut, lage([a * 0.11, -0.9, 0], [0, a * 0.28, 0]), koenig);
    }
    for (let i = 0; i < 7; i++) s.R([[-0.018 + i * 0.006, 0.12, 0.11, 0.01, 0.008], [-0.036 + i * 0.012, -0.05, 0.146, 0.013, 0.01], [-0.05 + i * 0.017, -0.36, 0.15, 0.015, 0.011], [-0.06 + i * 0.02, -0.68, 0.125, 0.013, 0.007]], i % 2 ? tuch : tuch2, { seg: 7, n: 4, seite: X }, (p) => Math.max(0, -0.25 - p.y) * 0.05);
  }
  s.K(ring(0.15, 0.013, 6, 28), saum, [0, 0.125, 0.004], [Math.PI / 2, 0, 0], [1, 0.75, 1]);
  // Schultertuch über der linken Schulter, Opferschnur, Gebetskette
  s.R([[-0.13, 0.13, 0.05, 0.03, 0.012], [-0.05, 0.22, 0.122, 0.045, 0.012], [0.06, 0.36, 0.136, 0.05, 0.013], [0.135, 0.5, 0.1, 0.05, 0.014], [0.15, 0.575, 0.0, 0.05, 0.014], [0.12, 0.5, -0.1, 0.055, 0.013], [0.1, 0.3, -0.13, 0.065, 0.012], [0.1, 0.06, -0.165, 0.07, 0.008]], (p) => (Math.sin((p.x * 0.75 - p.y * 0.66) * 160) > 0.8 ? saum : schal), { seg: 10, n: 6, seite: [0.75, -0.66, 0] });
  if (!koenig) { s.R([[0.14, 0.5, 0.095, 0.005, 0.005], [0.04, 0.33, 0.115, 0.005, 0.005], [-0.08, 0.19, 0.1, 0.005, 0.005], [-0.135, 0.13, 0.05, 0.005, 0.005]], '#f3ead2', { seg: 5, n: 4 }); perlen(s, kette(z, 0.115, 0.38, 0.106), fein ? 38 : 22, fein ? 0.0105 : 0.015, PERLE); }
  else {
    s.K(ring(0.076, 0.012, 6, 24), GOLD, [0, 0.572, z(0.56) + 0.008], [1.25, 0, 0], [1.05, 1, 1]); s.K(ring(0.098, 0.01, 6, 28), '#a8402f', [0, 0.552, z(0.55) + 0.018], [1.1, 0, 0], [1.08, 1, 1]); s.K(ring(0.115, 0.01, 6, 28), GOLD2, [0, 0.535, z(0.53) + 0.024], [1.05, 0, 0], [1.1, 1, 1]);
    perlen(s, kette(z, 0.118, 0.36, 0.112), 46, 0.0085, '#efe4c6'); perlen(s, kette(z, 0.142, 0.2, 0.116), 50, 0.0105, (i) => (i % 5 ? GOLD2 : '#3f6d57'));
    s.K(dreh([[0, 0], [0.032, 0.004], [0.026, 0.014], [0, 0.022]], 14), '#a8402f', [0, 0.355, z(0.36) + 0.118], [Math.PI / 2, 0, 0]);
  }
  f.haenge(f.k, s.fertig());
  // Kopf
  if (haar === 'zopf') { h.K(kugel(16, 12), haarf, [0, 0.875, kz - 0.055], [-0.7, 0, 0], [0.06, 0.055, 0.06]); h.R([[0, 0.9, kz - 0.1, 0.02, 0.02], [0.012, 0.84, kz - 0.135, 0.016, 0.016], [0.02, 0.74, kz - 0.13, 0.012, 0.012], [0.02, 0.66, kz - 0.12, 0.003, 0.003]], haarf, { seg: 7, n: 4 }); }
  else {
    const ab = h.t.length; haare(h, kz, fein ? 9 : 5, 0.016);
    if (haarf !== '#231a1a') { const c = new THREE.Color(haarf); for (const g of h.t.slice(ab)) { const a = g.attributes.color; for (let i = 0; i < a.count; i++) a.setXYZ(i, c.r, c.g, c.b); } }
    if (haar === 'knoten') { h.R([[0, 0.93, kz - 0.03, 0.05, 0.055], [0, 0.965, kz - 0.03, 0.04, 0.042], [0, 1.0, kz - 0.03, 0.056, 0.055], [0, 1.045, kz - 0.032, 0.05, 0.05], [0, 1.085, kz - 0.036, 0.012, 0.012]], haarf, { seg: 14, n: 4, seite: X }); h.K(ring(0.044, 0.01, 6, 20), koenig ? GOLD : PERLE, [0, 0.962, kz - 0.03], [Math.PI / 2 - 0.1, 0, 0]); }
  }
  if (bartl) bart(h, kz, bartl, haarf);
  if (koenig) {
    ohrschmuck(h, kz);
    h.K(dreh([[0.083, 0], [0.092, 0.012], [0.086, 0.026], [0.092, 0.04], [0.082, 0.08], [0.088, 0.092], [0.062, 0.15], [0.067, 0.16], [0.032, 0.215], [0.037, 0.225], [0, 0.275]], 24), (p) => (p.y > 0.05 && p.y < 0.07 ? '#a8402f' : GOLD), [0, 0.885, kz - 0.012], [-0.14, 0, 0], [0.98, 0.9, 1.1]);
    for (let i = -3; i <= 3; i++) h.K(dreh([[0.016, 0], [0.02, 0.018], [0.012, 0.04], [0, 0.062]], 8), i % 2 ? '#3f6d57' : GOLD2, [i * 0.024, 0.902, kz + 0.083 - i * i * 0.0045], [-0.12, i * 0.27, -i * 0.05], [1, i === 0 ? 1.5 : 1, 0.45]);
  }
  kopfAn(f, h, kz, { haut: gesichtshaut || haut, dunkel, lippe: '#9c4f41', iris: '#3a261d', tilak: koenig ? 'vishnu' : tilak, senk, bart: koenig, braue: haarf }, { netz: fein ? [60, 46] : [38, 30] });
  // Arme: rechts vorgestreckt zum Sprechen, links gelöst oder auf dem Knie
  const p = [-0.185, 0.505, z(0.5)], q = [0.185, 0.505, z(0.5)], sm = koenig ? undefined : [PERLE, PERLE, haut];
  if (stab) f.glied('rechts', armteil(p, [-0.3, 0.25, -0.01], [-0.31, 0.33, 0.21], [0, 0.05, 1], X, haut, 0.95, FAUST, 1, false, sm), p);
  else f.glied('rechts', armteil(p, [-0.27, 0.26, 0.05], [-0.2, 0.22, 0.27], [0.12, 0.25, 1], [0.55, 0.85, 0], haut, 1, [0.12, 0.2, 0.5, 0.7], 0.7, false, sm), p);
  if (sitz) f.glied('links', armteil(p, [-0.28, 0.27, 0.05], [-0.27, 0.16, 0.26], [0.1, -0.2, 1], [0, -1, -0.2], haut, 1, [0.25, 0.2, 0.2, 0.28], 0.4, true, sm), q);
  else f.glied('links', armteil(p, [-0.265, 0.24, 0.02], [-0.245, 0.03, 0.12], [0.05, -1, 0.25], [1, 0, 0.1], haut, 1, [0.25, 0.2, 0.2, 0.28], 0.4, true, sm), q);
  if (stab) { const d = new Sammler(); d.R([[0, -1.21, 0, 0.013, 0.013], [0.006, 0, 0, 0.012, 0.012], [0, 0.55, 0, 0.012, 0.012]], '#8a5a36', { seg: 7, n: 2, seite: X }); const g = new THREE.Group(); g.position.set(-0.31 - p[0] + 0.035, 0.33 - p[1], 0.21 - p[2] + 0.09); f.haenge(g, d.fertig(), [0, 2, 0]); f.rechts.add(g); f.stab = g; }
  if (pothi) { const d = new Sammler(); d.K(new THREE.BoxGeometry(0.3, 0.012, 0.075), '#6d3b28', [0, 0, 0]); d.K(new THREE.BoxGeometry(0.285, 0.016, 0.068), '#e6d6ae', [0, 0.012, 0]); d.K(new THREE.BoxGeometry(0.02, 0.002, 0.07), '#a8402f', [0, 0.022, 0]); const g = new THREE.Group(); g.position.set(0, 0.105, 0.33); g.rotation.x = 0.12; f.haenge(g, d.fertig(), [0, 2, 0]); f.k.add(g); }
  f.hoch = sitz ? 0 : 0.9; return f;
}

export const yajnavalkya = () => weiser({ gross: 2.05, haut: '#c99a70', dunkel: '#94654a', tuch: '#e9dcba', schal: '#cf8b34', saum: '#a8402f', haarf: '#d9d3c4', bartl: 0.27, senk: 0.12 });
export const schueler = () => weiser({ gross: 1.75, haut: '#c08d62', tuch: '#eee3c8', schal: '#e6d4a4', saum: '#c98f34', bartl: 0, haar: 'zopf', tilak: 'punkt', senk: 0, stab: true });
export const janaka = () => weiser({ sitz: true, gross: 2.1, haut: '#b98760', dunkel: '#80553c', tuch: '#a23a2c', schal: '#d9a93f', saum: GOLD, haarf: '#2b1f1c', bartl: 0.1, haar: 'lang', koenig: true, senk: 0.15 });
export const ashvala = () => weiser({ haut: '#b8845c', tuch: '#d9a24a', schal: '#8f3226', saum: '#7a2f22', haarf: '#4a3a32', bartl: 0.2 });
export const shakalya = () => weiser({ haut: '#a87650', dunkel: '#754d36', tuch: '#8fa9a0', schal: '#5b4a72', saum: '#3f4f5b', haarf: '#2b1f1c', bartl: 0.14, haar: 'lang' });
export const gargi = () => parvati({ schlicht: true, haut: '#c8966c', gesichtshaut: '#d3a078', ROCK: '#c77a35', CHOLI: '#7a2f3f', TUCH: '#ece0c2', TUCH2: '#d6c6a0', INNEN: '#cbb98f', RAND: '#7a2f22' });

// die Reihe der sitzenden Gelehrten
const REIHE = [
  { haut: '#c4946c', tuch: '#e6d9b8', schal: '#c9862f', haarf: '#cfc8b8', bartl: 0.24, pothi: true }, { haut: '#a87650', tuch: '#d9b46a', schal: '#4f7079', haarf: '#2b1f1c', bartl: 0.16, haar: 'lang' },
  { haut: '#b8845c', tuch: '#e9dfc6', schal: '#a8402f', haarf: '#7d7268', bartl: 0.2, haar: 'zopf', tilak: 'vishnu' }, { haut: '#cf9f78', tuch: '#c98a4a', schal: '#ece0c2', haarf: '#3a2a22', bartl: 0.12, pothi: true },
  { haut: '#9c6c48', tuch: '#dfd0a8', schal: '#6f8449', haarf: '#dcd6c8', bartl: 0.27 }, { haut: '#bd8b62', tuch: '#b9cbb8', schal: '#8f5a34', haarf: '#4a3a32', bartl: 0.18, haar: 'lang', tilak: 'vishnu' },
  { haut: '#c4946c', tuch: '#e0b45c', schal: '#7a2f3f', haarf: '#a39a8c', bartl: 0.22, pothi: true }, { haut: '#a87650', tuch: '#ebe0c6', schal: '#c77a35', haarf: '#2b1f1c', bartl: 0, haar: 'zopf', tilak: 'punkt' },
];
export const gelehrter = (i) => weiser({ sitz: true, gross: 1.85 + 0.05 * (i % 3), fein: false, ...REIHE[i % REIHE.length] });
