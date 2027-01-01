// Figuren der Katha Upanishad: Yama, der junge Nachiketa, Yamas Hunde und Büffel, die Versuchungen und der Wagen des Gleichnisses.
// Blick nach +z, Ursprung in der Hüfte, wie in ganesha-figuren.js
import * as THREE from 'three';
import { V, dreh } from './geo.js';
import { Sammler, lage, kugel, ring, rohr } from './form.js';
import { rumpf, perlen, kette, haare, ohrschmuck, hand, handlage, arm } from './menschen.js';
import { Figur, armteil, fuss, kopfAn, FAUST, SANFT, elefant } from './ganesha-figuren.js';
import { pferd } from './tiere.js';
import { rad } from './wagen.js';
import { U } from './paint.js';

const GOLD = '#c79d49', GOLD2 = '#d9b768', ROT = '#a8402f', X = [1, 0, 0];

/* ---------- Yama ---------- */
const YH = '#5f8a80', GEWAND = '#a5352b', SAUM = '#d9a93f';
const falt = (p) => (p.y < -0.74 ? SAUM : Math.sin(p.y * 74 + p.x * 8) > 0.82 ? '#7c241f' : GEWAND);
function yamaOben(s) {
  const z = rumpf(s, YH, 0.05);
  s.K(ring(0.075, 0.012, 6, 24), GOLD, [0, 0.572, z(0.56) + 0.008], [1.25, 0, 0], [1.05, 1, 1]); s.K(ring(0.098, 0.012, 6, 28), GOLD2, [0, 0.55, z(0.55) + 0.016], [1.12, 0, 0], [1.1, 1, 1]); s.K(ring(0.122, 0.009, 6, 28), ROT, [0, 0.53, z(0.53) + 0.022], [1.05, 0, 0], [1.1, 1, 1]);
  for (let i = -4; i <= 4; i++) s.K(kugel(8, 6), i % 2 ? ROT : GOLD2, [i * 0.029, 0.43 + i * i * 0.0042, z(0.43) + 0.127 - i * i * 0.0034], undefined, [0.011, 0.018, 0.008]);
  perlen(s, kette(z, 0.142, 0.17, 0.112), 58, 0.013, (i) => ['#efe4c6', ROT, GOLD2][i % 3]);
  // dunkelroter Schal über den Schultern
  s.R([[0.23, 0.18, 0.1, 0.04, 0.009], [0.225, 0.38, 0.08, 0.04, 0.011], [0.205, 0.52, 0.02, 0.04, 0.013], [0.13, 0.585, -0.065, 0.04, 0.013], [0, 0.55, -0.115, 0.044, 0.013], [-0.13, 0.585, -0.065, 0.04, 0.013], [-0.21, 0.52, 0.0, 0.04, 0.013], [-0.24, 0.3, -0.04, 0.045, 0.01], [-0.27, 0.02, -0.1, 0.055, 0.008], [-0.29, -0.25, -0.14, 0.05, 0.006]], (p) => (p.y < -0.2 ? SAUM : '#7c241f'), { seg: 8, n: 5, seite: [0, 0.5, 1] }, (p) => Math.max(0, -p.x - 0.22) * 1.2);
  s.K(ring(0.152, 0.017, 6, 28), GOLD, [0, 0.128, 0.004], [Math.PI / 2, 0, 0], [1, 0.75, 1]); s.K(dreh([[0, 0], [0.034, 0.005], [0.026, 0.016], [0, 0.024]], 12), GOLD2, [0, 0.128, 0.115], [Math.PI / 2, 0, 0]);
  return z;
}
function yamaKopf(f, z) {
  const h = new Sammler(), kz = z(0.7) + 0.02; haare(h, kz, 11); ohrschmuck(h, kz);
  // hohe Krone mit Büffelhörnern
  h.K(dreh([[0.083, 0], [0.092, 0.012], [0.086, 0.026], [0.094, 0.042], [0.084, 0.075], [0.088, 0.088], [0.066, 0.14], [0.07, 0.152], [0.045, 0.2], [0.05, 0.212], [0.022, 0.26], [0.026, 0.272], [0, 0.325]], 24), (p) => (p.y > 0.055 && p.y < 0.075 ? ROT : GOLD), [0, 0.885, kz - 0.012], [-0.14, 0, 0], [0.98, 0.88, 1.1]);
  for (let i = -3; i <= 3; i++) h.K(dreh([[0.017, 0], [0.021, 0.018], [0.013, 0.045], [0, 0.072]], 8), i % 2 ? ROT : GOLD2, [i * 0.025, 0.902, kz + 0.083 - i * i * 0.0045], [-0.12, i * 0.27, -i * 0.05], [1, i ? 1 : 1.5, 0.45]);
  for (const a of [-1, 1]) h.R([[a * 0.07, 0.95, kz - 0.01, 0.022, 0.022], [a * 0.135, 0.965, kz - 0.005, 0.021, 0.021], [a * 0.185, 1.03, kz, 0.016, 0.016], [a * 0.18, 1.12, kz, 0.009, 0.009], [a * 0.155, 1.17, kz, 0.002, 0.002]], '#e6d8b8', { seg: 9, n: 4 });
  // Flammennimbus
  h.K(new THREE.CylinderGeometry(0.25, 0.25, 0.006, 48), '#c4693f', [0, 0.88, kz - 0.135], [Math.PI / 2, 0, 0]); h.K(new THREE.CylinderGeometry(0.205, 0.205, 0.008, 48), '#e2b45c', [0, 0.88, kz - 0.134], [Math.PI / 2, 0, 0]); h.K(ring(0.25, 0.008, 6, 48), GOLD, [0, 0.88, kz - 0.135]);
  for (let i = 0; i < 26; i++) { const a = (i / 26) * 6.283; h.K(new THREE.ConeGeometry(0.022, i % 2 ? 0.07 : 0.05, 5), i % 2 ? '#c4532f' : GOLD2, [Math.sin(a) * 0.28, 0.88 + Math.cos(a) * 0.28, kz - 0.135], [0, 0, -a], [1, 1, 0.35]); }
  kopfAn(f, h, kz, { haut: '#6a978c', dunkel: '#365a54', lippe: '#a0483c', iris: '#5a2418', bart: true, senk: 0.2 });
}
export function yama() {
  const f = new Figur(2.15), s = new Sammler(), z = yamaOben(s);
  s.R([[0, -0.1, -0.005, 0.19, 0.14], [0, -0.02, -0.01, 0.19, 0.144], [0, 0.06, 0, 0.172, 0.128], [0, 0.115, 0.004, 0.152, 0.11], [0, 0.13, 0.004, 0.14, 0.1]], GEWAND, { seg: 22, n: 4, seite: X });
  for (const a of [-1, 1]) {
    s.R([[a * 0.08, 0, 0, 0.107, 0.127], [a * 0.095, -0.2, 0.015, 0.114, 0.127], [a * 0.103, -0.43, 0.025, 0.1, 0.108], [a * 0.11, -0.6, 0.0, 0.102, 0.108], [a * 0.112, -0.77, -0.005, 0.094, 0.098], [a * 0.112, -0.81, -0.005, 0.07, 0.075]], falt, { seg: 26, n: 11, seite: X });
    s.R([[a * 0.112, -0.74, 0, 0.045, 0.048], [a * 0.112, -0.87, 0, 0.032, 0.037]], YH, { seg: 10, n: 2, seite: X }); fuss(s, YH, lage([a * 0.112, -0.9, 0], [0, a * 0.28, 0]));
  }
  for (let i = 0; i < 7; i++) s.R([[-0.018 + i * 0.006, 0.12, 0.112, 0.01, 0.008], [-0.036 + i * 0.012, -0.05, 0.148, 0.013, 0.01], [-0.054 + i * 0.018, -0.36, 0.158, 0.016, 0.011], [-0.066 + i * 0.022, -0.68, 0.128, 0.014, 0.007]], i % 2 ? SAUM : '#c48f33', { seg: 7, n: 4, seite: X }, (p) => Math.max(0, -0.2 - p.y) * 0.05);
  f.haenge(f.k, s.fertig()); yamaKopf(f, z);
  const p = [-0.185, 0.505, z(0.5)], hr = [-0.33, 0.24, 0.2];
  f.glied('rechts', armteil(p, [-0.305, 0.24, -0.02], hr, [0, 0.05, 1], [1, 0, 0], YH, 1.08, FAUST, 1), p);
  // Keule (Danda) mit Kopf aus Bronze
  const d = new Sammler(); d.R([[0, -1.1, 0, 0.016, 0.016], [0, 0.42, 0, 0.02, 0.02]], '#6d4a34', { seg: 8, n: 1, seite: X }); d.K(dreh([[0.02, 0], [0.05, 0.02], [0.035, 0.05], [0.095, 0.12], [0.11, 0.2], [0.085, 0.28], [0.03, 0.33], [0.04, 0.35], [0, 0.42]], 14), GOLD, [0, 0.4, 0]); for (let i = 0; i < 8; i++) d.K(kugel(6, 5), i % 2 ? ROT : GOLD2, [Math.cos(i * 0.785) * 0.108, 0.6, Math.sin(i * 0.785) * 0.108], undefined, [0.018, 0.035, 0.018]); for (const y of [-1.05, -0.2, 0.3]) d.K(ring(0.022, 0.008, 5, 14), GOLD, [0, y, 0], [Math.PI / 2, 0, 0]);
  f.keule = new THREE.Group(); f.keule.position.set(hr[0] - p[0] + 0.035, hr[1] - p[1], hr[2] - p[2] + 0.09); f.haenge(f.keule, d.fertig(), [0, 2, 0]); f.rechts.add(f.keule);
  f.glied('links', armteil(p, [-0.28, 0.25, 0.03], [-0.25, 0.2, 0.25], [0.1, 0.35, 1], [0.35, 1, 0], YH, 1.08, SANFT, 0.4, true), [0.185, 0.505, p[2]]);
  // Schlinge (Pasha) am Gürtel
  const w = new Sammler(); for (let i = 0; i < 3; i++) w.K(ring(0.085 + i * 0.012, 0.009, 6, 26), i % 2 ? '#b98a4a' : '#d6b070', [0.2, -0.03 - i * 0.012, 0.06 + i * 0.012], [0, 0.9, 0], [0.8, 1.25, 1]); f.haenge(f.k, w.fertig());
  f.hoch = 0.9; return f;
}
// thront: Beine verschränkt, rechte Hand lehrend
export function yamaSitzend() {
  const f = new Figur(2.15), s = new Sammler(), z = yamaOben(s);
  s.R([[0, -0.03, -0.02, 0.19, 0.15], [0, 0.05, 0, 0.19, 0.138], [0, 0.11, 0.004, 0.158, 0.116], [0, 0.125, 0.004, 0.142, 0.1]], GEWAND, { seg: 26, n: 5, seite: X });
  const st = (p) => (Math.sin(p.x * 60 + p.z * 26) > 0.8 ? '#7c241f' : GEWAND);
  for (const a of [-1, 1]) {
    s.R([[a * 0.07, 0.04, 0.02, 0.09, 0.1], [a * 0.2, 0.06, 0.17, 0.1, 0.1], [a * 0.33, 0.055, 0.29, 0.085, 0.082], [a * 0.29, 0.03, 0.385, 0.068, 0.066], [a * 0.14, 0.02 + (a > 0 ? 0.035 : 0), 0.4, 0.058, 0.055], [0, 0.015 + (a > 0 ? 0.045 : 0), 0.385, 0.05, 0.047]], st, { seg: 18, n: 8, seite: [0, 1, 0] });
    fuss(s, YH, lage([-a * 0.05, 0.02 + (a > 0 ? 0.05 : 0), 0.385], [0, -a * 1.35, a * 0.9]));
  }
  f.haenge(f.k, s.fertig()); yamaKopf(f, z); const p = [-0.185, 0.505, z(0.5)];
  f.glied('rechts', armteil(p, [-0.3, 0.27, 0.05], [-0.28, 0.4, 0.22], [0.08, 1, 0.12], [0.15, 0, 1], YH, 1.08, [1.2, 0.08, 0.05, 0.1], 1.4), p);
  f.glied('links', armteil(p, [-0.29, 0.27, 0.06], [-0.29, 0.16, 0.27], [0, -0.1, 1], [0, 1, 0.1], YH, 1.08, [0.3, 0.2, 0.2, 0.25], 0.5, true), [0.185, p[1], p[2]]);
  f.hoch = 0; return f;
}

/* ---------- Nachiketa, etwa zwölf Jahre alt ---------- */
const NH = '#cf9a6c', TUCH = '#ead9b4', TS = '#c9772f';
function knabeOben(s) {
  s.R([[0, -0.02, 0, 0.115, 0.09], [0, 0.07, 0, 0.105, 0.08], [0, 0.17, 0.004, 0.1, 0.074], [0, 0.26, 0.006, 0.118, 0.082], [0, 0.34, 0.002, 0.13, 0.08], [0, 0.39, 0, 0.122, 0.066], [0, 0.42, 0, 0.066, 0.05], [0, 0.46, 0.004, 0.037, 0.04], [0, 0.53, 0.01, 0.034, 0.037]], NH, { seg: 22, n: 5, seite: X });
  s.K(kugel(6, 4), '#8a5a3a', [0, 0.1, 0.079], undefined, [0.007, 0.009, 0.004]);
  // Opferschnur und Gebetskette
  s.R([[0.105, 0.41, 0.0, 0.0055, 0.0055], [0.075, 0.34, 0.082, 0.0055, 0.0055], [0, 0.22, 0.087, 0.0055, 0.0055], [-0.085, 0.1, 0.062, 0.0055, 0.0055], [-0.112, 0.05, 0, 0.0055, 0.0055]], '#f6efda', { seg: 6, n: 5 });
  perlen(s, new THREE.CatmullRomCurve3([V(0, 0.44, -0.045), V(-0.07, 0.41, 0), V(-0.062, 0.33, 0.082), V(0, 0.285, 0.094), V(0.062, 0.33, 0.082), V(0.07, 0.41, 0)], true), 30, 0.0085, '#6d3b28');
}
function knabeKopf(f, senk) {
  const h = new Sammler(), y = 0.595, H = '#231a1a', kz = 0.012;
  h.K(kugel(22, 16), H, [0, y + 0.03, kz - 0.02], [-0.45, 0, 0], [0.087, 0.108, 0.1]); h.K(kugel(14, 10), H, [-0.01, y + 0.145, kz - 0.045], undefined, [0.034, 0.036, 0.036]); h.K(ring(0.026, 0.008, 6, 16), TS, [-0.008, y + 0.118, kz - 0.04], [Math.PI / 2 - 0.3, 0, 0]);
  h.R([[-0.01, y + 0.16, kz - 0.06, 0.02, 0.02], [-0.03, y + 0.15, kz - 0.11, 0.018, 0.018], [-0.045, y + 0.08, kz - 0.14, 0.014, 0.014], [-0.045, y - 0.01, kz - 0.14, 0.003, 0.003]], H, { seg: 7, n: 4 }, (p) => Math.max(0, y + 0.1 - p.y) * 0.4);
  for (const a of [-1, 1]) { h.K(kugel(9, 7), '#c48e62', [a * 0.082, y - 0.012, kz + 0.002], undefined, [0.011, 0.023, 0.017]); h.K(ring(0.012, 0.004, 6, 14), GOLD, [a * 0.085, y - 0.042, kz + 0.006], [0, 1.25, 0]); h.R([[a * 0.07, y + 0.05, kz + 0.035, 0.012, 0.014], [a * 0.078, y + 0.005, kz + 0.03, 0.008, 0.01], [a * 0.077, y - 0.02, kz + 0.03, 0.002, 0.002]], H, { seg: 7, n: 3 }); }
  kopfAn(f, h, kz, { haut: '#d6a273', dunkel: '#9c6b46', lippe: '#a8513f', iris: '#3a261d', senk }, { pivot: 0.47, mitte: 0.125, mass: [1.1, 0.9, 1.04] });
  f.kopf.scale.setScalar(1.24); f.kopf.position.y -= 0.035; // größerer Kopf, kurzer Hals: ein Kind
}
const KS = [-0.128, 0.368, 0], TF = (p) => (Math.sin(p.y * 80 + p.x * 9) > 0.86 ? '#cdb98c' : TUCH);
const knabeArme = (f, ell, hg, fin, fl, finger = SANFT) => { for (const l of [false, true]) f.glied(l ? 'links' : 'rechts', armteil(KS, ell, hg, fin, fl, NH, 0.72, finger, 0.4, l), l ? [0.128, KS[1], 0] : KS); };
export function nachiketa() {
  const f = new Figur(1.86), s = new Sammler(); knabeOben(s);
  s.R([[0, 0.055, 0, 0.112, 0.088], [0, 0.0, 0, 0.125, 0.105], [0, -0.08, 0, 0.128, 0.108]], TUCH, { seg: 22, n: 4, seite: X }); s.K(ring(0.113, 0.011, 6, 24), TS, [0, 0.05, 0], [Math.PI / 2, 0, 0], [1, 0.8, 1]);
  for (const a of [-1, 1]) {
    s.R([[a * 0.055, -0.02, 0, 0.076, 0.095], [a * 0.066, -0.18, 0.006, 0.08, 0.09], [a * 0.072, -0.36, 0.006, 0.074, 0.08], [a * 0.074, -0.47, 0, 0.066, 0.072], [a * 0.074, -0.49, 0, 0.045, 0.05]], (p) => (p.y < -0.45 ? TS : TF(p)), { seg: 20, n: 8, seite: X });
    s.R([[a * 0.074, -0.4, 0, 0.038, 0.042], [a * 0.076, -0.54, -0.006, 0.034, 0.038], [a * 0.078, -0.69, 0, 0.025, 0.029]], NH, { seg: 10, n: 3, seite: X }); fuss(s, NH, lage([a * 0.078, -0.72, 0], [0, a * 0.25, 0], 0.85), false);
  }
  for (let i = 0; i < 5; i++) s.R([[-0.012 + i * 0.006, 0.045, 0.088, 0.009, 0.008], [-0.024 + i * 0.012, -0.12, 0.112, 0.012, 0.009], [-0.036 + i * 0.018, -0.4, 0.092, 0.014, 0.007]], i % 2 ? '#f5ead0' : '#d6c396', { seg: 7, n: 4, seite: X }, (p) => Math.max(0, -0.1 - p.y) * 0.08);
  f.haenge(f.k, s.fertig()); knabeKopf(f, 0.1); knabeArme(f, [-0.175, 0.185, 0.02], [-0.1, 0.2, 0.17], [0.3, 0.25, 1], [0.7, 0.7, 0]); f.hoch = 0.72; return f;
}
export function nachiketaSitzend() {
  const f = new Figur(1.86), s = new Sammler(); knabeOben(s);
  s.R([[0, -0.03, -0.015, 0.135, 0.11], [0, 0.03, 0, 0.13, 0.1], [0, 0.06, 0, 0.11, 0.086]], TUCH, { seg: 22, n: 4, seite: X }); s.K(ring(0.113, 0.011, 6, 24), TS, [0, 0.06, 0], [Math.PI / 2, 0, 0], [1, 0.8, 1]);
  for (const a of [-1, 1]) {
    s.R([[a * 0.05, 0.03, 0.01, 0.068, 0.075], [a * 0.15, 0.045, 0.12, 0.074, 0.074], [a * 0.24, 0.04, 0.205, 0.062, 0.06], [a * 0.215, 0.02, 0.275, 0.05, 0.048], [a * 0.11, 0.015 + (a > 0 ? 0.028 : 0), 0.29, 0.043, 0.041], [a * 0.02, 0.01 + (a > 0 ? 0.034 : 0), 0.28, 0.036, 0.034]], (p) => (Math.sin(p.x * 70 + p.z * 30) > 0.84 ? '#cdb98c' : TUCH), { seg: 16, n: 7, seite: [0, 1, 0] });
    fuss(s, NH, lage([-a * 0.03, 0.012 + (a > 0 ? 0.036 : 0), 0.28], [0, -a * 1.35, a * 0.9], 0.78), false);
  }
  // Matte aus Kusha-Gras
  s.K(new THREE.CylinderGeometry(0.36, 0.38, 0.03, 28), (p) => (Math.sin(p.x * 120) > 0.3 ? '#a8944f' : '#8c7a3e'), [0, -0.055, 0.12], [0, 0, 0], [1, 1, 0.85]);
  f.haenge(f.k, s.fertig()); knabeKopf(f, 0.45); knabeArme(f, [-0.175, 0.19, 0.05], [-0.07, 0.115, 0.2], [0.85, 0.05, 0.5], [0, 1, 0.1]); f.hoch = 0.07; return f;
}

/* ---------- Yamas Hunde: Shyama, der Dunkle, und Shabala, der Gefleckte. Beide haben vier Augen ---------- */
export function hund(gefleckt) {
  const F = gefleckt ? (p) => (Math.sin(p.x * 17 + 1) * Math.sin(p.y * 15 + p.z * 5) * Math.sin(p.z * 14 + 2) > 0.12 ? '#6b4634' : '#cdb48c') : (p) => (p.y > 0.3 && p.z > 0.2 && Math.abs(p.x) < 0.1 ? '#7a6470' : '#4c4150');
  const f = new Figur(1.5), s = new Sammler(), o = { seg: 14, n: 5, seite: X };
  s.R([[0, 0.12, -0.36, 0.05, 0.05], [0, 0.2, -0.28, 0.17, 0.18], [0, 0.4, -0.1, 0.165, 0.19], [0, 0.6, 0.06, 0.155, 0.17], [0, 0.76, 0.12, 0.11, 0.12], [0, 0.93, 0.16, 0.088, 0.095]], F, o);
  for (const a of [-1, 1]) {
    s.R([[a * 0.1, 0.56, 0.12, 0.07, 0.085], [a * 0.11, 0.3, 0.17, 0.05, 0.055], [a * 0.11, 0.06, 0.17, 0.04, 0.042]], F, { ...o, seg: 10, n: 3 }); s.K(kugel(10, 7), F, [a * 0.11, 0.035, 0.2], undefined, [0.052, 0.036, 0.08]);
    s.K(kugel(14, 10), F, [a * 0.15, 0.17, -0.18], [0.3, 0, 0], [0.09, 0.17, 0.2]); s.K(kugel(10, 7), F, [a * 0.17, 0.035, 0.0], undefined, [0.052, 0.036, 0.13]);
  }
  s.R([[0, 0.1, -0.4, 0.035, 0.035], [0.16, 0.05, -0.5, 0.035, 0.035], [0.34, 0.06, -0.42, 0.03, 0.03], [0.42, 0.1, -0.3, 0.004, 0.004]], F, { seg: 8, n: 4 });
  s.K(ring(0.105, 0.02, 6, 24), ROT, [0, 0.83, 0.145], [Math.PI / 2 + 0.25, 0, 0]); for (let i = -2; i <= 2; i++) s.K(kugel(8, 6), GOLD2, [i * 0.045, 0.79 + i * i * 0.004, 0.255 - i * i * 0.012], undefined, [0.02, 0.024, 0.016]);
  f.haenge(f.k, s.fertig(), [0, 2, 0]);
  const h = new Sammler(); h.K(kugel(18, 12), F, [0, 0.09, 0.03], undefined, [0.125, 0.115, 0.135]); h.R([[0, 0.07, 0.1, 0.09, 0.075], [0, 0.045, 0.2, 0.06, 0.052], [0, 0.035, 0.29, 0.046, 0.04], [0, 0.035, 0.32, 0.02, 0.02]], F, { ...o, n: 4 }); h.K(kugel(8, 6), '#241a1c', [0, 0.062, 0.315], undefined, [0.026, 0.02, 0.018]); h.R([[-0.05, 0.02, 0.24, 0.004, 0.004], [0, 0.008, 0.315, 0.005, 0.005], [0.05, 0.02, 0.24, 0.004, 0.004]], '#241a1c', { seg: 5, n: 4 });
  for (const a of [-1, 1]) { h.R([[a * 0.075, 0.17, 0.0, 0.045, 0.02], [a * 0.115, 0.27, -0.01, 0.034, 0.014], [a * 0.125, 0.34, 0.01, 0.004, 0.004]], gefleckt ? '#6b4634' : '#3d3442', { seg: 8, n: 3, seite: X });
    for (const [x, y, zz, r] of [[0.058, 0.105, 0.143, 0.024], [0.047, 0.165, 0.118, 0.019]]) { h.K(kugel(10, 8), '#231a1c', [a * x, y, zz], undefined, [r * 1.35, r * 1.05, r * 0.7]); h.K(kugel(10, 8), '#e8a93c', [a * x, y, zz + r * 0.35], undefined, [r, r * 0.8, r * 0.6]); h.K(kugel(6, 5), '#1b1416', [a * x, y, zz + r * 0.8], undefined, [r * 0.35, r * 0.55, r * 0.25]); } }
  f.kopf = new THREE.Group(); f.kopf.position.set(0, 0.93, 0.15); f.haenge(f.kopf, h.fertig(), [0, 2, 0]); f.k.add(f.kopf); f.hoch = 0; return f;
}

/* ---------- Yamas Büffel, Ursprung in Höhe des Bauchs ---------- */
export function bueffel() {
  const f = new Figur(1.3), s = new Sammler(), B = '#5b5562', o = { seg: 20, n: 5, seite: X };
  s.R([[0, 0.3, 0.98, 0.14, 0.18], [0, 0.32, 0.78, 0.3, 0.42], [0, 0.34, 0.45, 0.4, 0.5], [0, 0.26, 0, 0.45, 0.48], [0, 0.26, -0.5, 0.43, 0.46], [0, 0.26, -0.85, 0.3, 0.38], [0, 0.24, -1.0, 0.06, 0.12]], B, o);
  for (const a of [-1, 1]) for (const [z, d] of [[0.55, 1], [-0.68, 1.1]]) { s.R([[a * 0.24, 0.18, z, 0.17 * d, 0.22 * d], [a * 0.25, -0.2, z, 0.12, 0.15], [a * 0.25, -0.5, z + (z < 0 ? -0.06 : 0.02), 0.085, 0.095], [a * 0.25, -0.85, z, 0.075, 0.08], [a * 0.25, -0.96, z + 0.02, 0.09, 0.1]], B, { ...o, seg: 12, n: 3 }); s.K(dreh([[0, 0], [0.115, 0], [0.09, 0.1], [0, 0.11]], 10), '#2c2530', [a * 0.25, -1.04, z + 0.03]); }
  s.R([[0, 0.5, -0.98, 0.04, 0.04], [0, 0.1, -1.1, 0.03, 0.03], [0, -0.45, -1.08, 0.05, 0.05], [0, -0.65, -1.06, 0.005, 0.005]], B, { seg: 7, n: 3 });
  // Decke mit Goldkante, Glockenband
  const dk = (z0, z1, plus, f0) => s.K(rohr([[0, 0.3, z0, 0.42 + plus, 0.49 + plus], [0, 0.27, (z0 + z1) / 2, 0.45 + plus, 0.485 + plus], [0, 0.26, z1, 0.44 + plus, 0.475 + plus]], { ...o, seg: 24, bogen: [-0.35, Math.PI + 0.35] }), f0); dk(0.32, -0.62, 0.015, GOLD); dk(0.25, -0.55, 0.035, ROT); dk(0.32, -0.62, 0.0, GOLD); s.K(rohr([[0, 0.26, -0.62, 0.45, 0.485], [0, 0.27, -0.15, 0.462, 0.497], [0, 0.3, 0.32, 0.43, 0.5]], { ...o, seg: 24, bogen: [-0.35, Math.PI + 0.35] }), GOLD);
  s.K(rohr([[0, 0.26, -0.55, 0.475, 0.51], [0, 0.27, -0.15, 0.487, 0.522], [0, 0.3, 0.25, 0.455, 0.525]], { ...o, seg: 24, bogen: [-0.35, Math.PI + 0.35] }), ROT);
  for (let i = -4; i <= 4; i++) s.K(kugel(8, 6), i % 2 ? ROT : GOLD2, [i * 0.085, 0.02 + i * i * 0.024, 0.9 - i * i * 0.013], undefined, [0.045, 0.055, 0.04]);
  f.haenge(f.k, s.fertig());
  const h = new Sammler(); h.R([[0, 0.0, -0.1, 0.19, 0.24], [0, 0.08, 0.14, 0.17, 0.2], [0, 0.06, 0.3, 0.15, 0.16], [0, -0.08, 0.46, 0.115, 0.125], [0, -0.2, 0.58, 0.105, 0.1], [0, -0.23, 0.64, 0.05, 0.05]], B, { ...o, seg: 16 }); h.K(kugel(10, 8), '#2c2530', [0, -0.18, 0.655], undefined, [0.085, 0.06, 0.03]);
  for (const a of [-1, 1]) {
    h.R([[a * 0.09, 0.2, 0.2, 0.075, 0.06], [a * 0.3, 0.2, 0.14, 0.07, 0.055], [a * 0.5, 0.3, 0.04, 0.058, 0.045], [a * 0.56, 0.5, -0.06, 0.04, 0.032], [a * 0.45, 0.68, -0.12, 0.02, 0.018], [a * 0.38, 0.73, -0.13, 0.004, 0.004]], (p) => (Math.sin(p.x * 60 + p.y * 30) > 0.75 ? '#8d8070' : '#c9ba9c'), { seg: 10, n: 5, seite: [0, 0, 1] });
    h.K(kugel(10, 7), B, [a * 0.26, 0.07, 0.13], [0, a * 0.3, -a * 0.35], [0.15, 0.06, 0.03]); h.K(kugel(10, 8), '#1f181c', [a * 0.138, 0.06, 0.34], undefined, [0.025, 0.034, 0.045]); h.K(kugel(8, 6), '#d98f3a', [a * 0.15, 0.062, 0.35], undefined, [0.018, 0.02, 0.026]); h.K(kugel(6, 5), '#1b1416', [a * 0.165, 0.062, 0.355], undefined, [0.008, 0.012, 0.012]); h.K(kugel(6, 5), '#1b1416', [a * 0.05, -0.165, 0.682], undefined, [0.02, 0.014, 0.01]);
  }
  h.K(ring(0.03, 0.009, 6, 14), GOLD, [0, -0.225, 0.69]); h.K(kugel(10, 8), GOLD2, [0, 0.17, 0.31], undefined, [0.045, 0.055, 0.03]); h.K(kugel(8, 6), ROT, [0, 0.17, 0.335], undefined, [0.02, 0.026, 0.02]);
  f.kopf = new THREE.Group(); f.kopf.position.set(0, 0.42, 1.0); f.haenge(f.kopf, h.fertig(), [0, 2, 0]); f.k.add(f.kopf); f.hoch = 1.04; return f;
}

/* ---------- Versuchungen ---------- */
export function taenzerin(i) {
  const [ROCK, MIEDER, SCHAL, haut] = [['#b5563f', '#3f6d74', '#dba646', '#d2a078'], ['#4f7f78', '#a8402f', '#e0b9a0', '#c48f66'], ['#7d4a6b', '#c39a4a', '#a9bfae', '#cb9a72']][i], f = new Figur(1.8), s = new Sammler(), h = new Sammler(), kz = 0.03;
  s.R([[0, -0.02, 0, 0.155, 0.12], [0, 0.08, 0, 0.122, 0.096], [0, 0.18, 0.002, 0.1, 0.08], [0, 0.27, 0.008, 0.11, 0.086], [0, 0.345, 0.02, 0.134, 0.11], [0, 0.4, 0.022, 0.144, 0.115], [0, 0.455, 0.01, 0.146, 0.095], [0, 0.505, 0, 0.14, 0.075], [0, 0.54, 0, 0.085, 0.06], [0, 0.57, 0.004, 0.048, 0.049], [0, 0.65, 0.012, 0.042, 0.045], [0, 0.74, 0.024, 0.037, 0.042]], (p) => (p.y > 0.26 && p.y < 0.52 && Math.abs(p.x) < 0.2 ? (p.y < 0.285 ? GOLD2 : MIEDER) : haut), { seg: 32, n: 12, seite: X });
  const rock = rohr([[0, 0.075, 0, 0.125, 0.1], [0, -0.05, 0, 0.185, 0.155], [0, -0.3, 0, 0.27, 0.24], [0, -0.55, 0, 0.38, 0.35], [0, -0.75, 0, 0.47, 0.44], [0, -0.82, 0, 0.48, 0.45]], { seg: 80, n: 5, seite: X }), rp = rock.attributes.position; for (let k = 0; k < rp.count; k++) { const x = rp.getX(k), y = rp.getY(k), z = rp.getZ(k), w = 1 + 0.09 * Math.min(1, Math.max(0, -y * 1.6)) * Math.cos(Math.atan2(z, x) * 20); rp.setX(k, x * w); rp.setZ(k, z * w); } rock.computeVertexNormals();
  s.K(rock, (p) => (p.y < -0.76 ? GOLD : p.y < -0.71 ? '#7c2b22' : p.y < -0.68 ? GOLD : ROCK), undefined, undefined, undefined, (p) => Math.max(0, -p.y - 0.3) * 0.25);
  for (const a of [-1, 1]) fuss(s, haut, lage([a * 0.1, -0.9, 0.12 + a * 0.1], [0, a * 0.5, 0])); s.K(ring(0.13, 0.013, 6, 28), GOLD, [0, 0.075, 0.002], [Math.PI / 2, 0, 0], [1, 0.79, 1]);
  s.K(ring(0.068, 0.01, 6, 24), GOLD, [0, 0.548, 0.012], [1.25, 0, 0], [1.05, 1, 1]); s.K(ring(0.09, 0.007, 6, 26), GOLD2, [0, 0.522, 0.024], [1.1, 0, 0], [1.1, 1, 1]);
  s.R([[0.34, -0.35, 0.05, 0.05, 0.007], [0.27, 0.05, -0.08, 0.045, 0.009], [0.17, 0.4, -0.12, 0.045, 0.01], [0, 0.52, -0.1, 0.045, 0.01], [-0.17, 0.4, -0.12, 0.045, 0.01], [-0.27, 0.05, -0.08, 0.045, 0.009], [-0.36, -0.35, 0.03, 0.05, 0.007]], SCHAL, { seg: 8, n: 6, seite: [0, 0, 1] }, (p) => Math.max(0, 0.35 - p.y) * 0.5); f.haenge(f.k, s.fertig());
  haare(h, kz, 9); ohrschmuck(h, kz); h.K(ring(0.079, 0.009, 6, 28), GOLD, [0, 0.905, kz + 0.004], [Math.PI / 2 - 0.35, 0, 0], [1, 1.16, 1]); for (let k = -2; k <= 2; k++) h.K(dreh([[0.014, 0], [0.018, 0.016], [0.01, 0.04], [0, 0.06]], 8), k % 2 ? ROT : GOLD2, [k * 0.026, 0.93 - k * k * 0.002, kz + 0.082 - k * k * 0.006], [-0.2, k * 0.35, -k * 0.06], [1, 1, 0.45]); for (let k = 0; k < 7; k++) h.K(kugel(7, 5), k % 2 ? '#e0a05a' : '#f0e2c4', [(k - 3) * 0.026, 0.93, kz - 0.09 + Math.abs(k - 3) * 0.008], undefined, [0.018, 0.018, 0.018]);
  kopfAn(f, h, kz, { haut: ['#dcab84', '#cf9a70', '#d5a47c'][i], dunkel: '#a06f52', lippe: '#a8392f', iris: '#3a261d', tilak: 'punkt', senk: 0.3 }, { mass: [0.95, 0.97, 0.96] });
  const p = [-0.148, 0.488, 0]; f.glied('rechts', armteil(p, [-0.3, 0.64, 0.02], [-0.13, 0.94, 0.06], [0.7, 0.7, 0.1], [0, 0.4, 1], haut, 0.7, [0.1, 0.1, 0.9, 0.05], 1), p); f.glied('links', armteil(p, [-0.34, 0.36, 0.05], [-0.5, 0.52, 0.16], [-0.6, 0.75, 0.2], [0.3, 0, 1], haut, 0.7, [0.1, 0.1, 0.9, 0.05], 1, true), [0.148, p[1], 0]);
  f.hoch = 0.9; return f;
}
export function ross() { const f = new Figur(1.45), s = new Sammler(); pferd(s, { decke: ROT, hebt: [0, 1], busch: ROT }); const g = s.fertig(); g.rotateY(-Math.PI / 2); f.haenge(f.k, g, [0, 2, 0]); f.hoch = 0; return f; }
export function schatz() {
  const f = new Figur(1), s = new Sammler();
  for (const [x, z, g] of [[-0.55, 0, 1], [0.5, -0.1, 1.15], [0, 0.4, 0.8]]) { s.K(dreh([[0, 0], [0.2, 0.02], [0.36, 0.2], [0.38, 0.36], [0.22, 0.52], [0.2, 0.58], [0.28, 0.64], [0, 0.6]].map(([a, b]) => [a * g, b * g]), 18), GOLD, [x, 0, z]); s.K(ring(0.36 * g, 0.022, 5, 24), ROT, [x, 0.34 * g, z], [Math.PI / 2, 0, 0]); for (let i = 0; i < 12; i++) s.K(new THREE.CylinderGeometry(0.075, 0.075, 0.022, 10), i % 3 ? GOLD2 : '#e9cf84', [x + Math.cos(i * 2.4) * 0.15 * g, (0.63 + 0.012 * (i % 4)) * g, z + Math.sin(i * 2.4) * 0.15 * g], [0.3 * Math.sin(i * 5), 0, 0.4 * Math.cos(i * 3)]); }
  for (let i = 0; i < 34; i++) { const a = i * 2.4, r = 0.35 + 0.19 * Math.sqrt(i); s.K(new THREE.CylinderGeometry(0.075, 0.075, 0.022, 10), i % 3 ? GOLD2 : '#e9cf84', [Math.cos(a) * r, 0.02 + 0.02 * (i % 3), Math.sin(a) * r * 0.6 + 0.2], [0.2 * Math.sin(i * 5), 0, 0.2 * Math.cos(i * 3)]); if (i % 6 === 2) s.K(new THREE.OctahedronGeometry(0.07), i % 4 ? '#b8453a' : '#4f8a80', [Math.cos(a + 1) * r, 0.07, Math.sin(a + 1) * r * 0.6 + 0.25]); }
  f.haenge(f.k, s.fertig(), [0, 2, 0]); f.hoch = 0; return f;
}
export { elefant };

/* ---------- Der Wagen des Gleichnisses, ganz aus Licht. Fahrtrichtung +x ---------- */
export function lichtwagen() {
  const u = { uK: { value: 0 }, uZeit: U.uZeit }, o = new THREE.Group(), mat = (dach) => new THREE.ShaderMaterial({ uniforms: u, transparent: true, vertexColors: true,
    vertexShader: `varying vec3 vN,vE,vC,vP; attribute float aBone; uniform float uZeit; void main(){ vec3 p=position; float wz=uZeit*3.-p.x*1.7+p.y*2.3; p+=aBone*vec3(sin(wz)*.10,sin(wz*.7+1.)*.05,cos(wz*.8)*.12); vP=p; vC=color.rgb; vec4 w=modelViewMatrix*vec4(p,1.); vN=normalMatrix*normal; vE=-w.xyz; gl_Position=projectionMatrix*w; }`,
    fragmentShader: `varying vec3 vN,vE,vC,vP; uniform float uK,uZeit; void main(){ float r=1.-abs(dot(normalize(vN),normalize(vE))); float l=dot(vC,vec3(.3,.59,.11)); float auf=smoothstep(0.,1.,uK*2.6-(vP.x+1.8)*.24); vec3 c=mix(vec3(.74,.43,.19),vec3(1.,.88,.58),smoothstep(.45,1.05,l*.62+r*.75)); c=mix(c,vec3(1.,.97,.84),smoothstep(.55,.95,r)); gl_FragColor=vec4(c,auf*(.72+.28*r)); }` });
  const s = new Sammler(), eck = (w, h, d, x, y, z, f = GOLD) => s.K(new THREE.BoxGeometry(w, h, d), f, [x, y, z]);
  // Körper: der Wagen
  eck(1.9, 0.1, 1.2, -0.2, 0.95, 0); for (const z of [-1, 1]) { eck(1.9, 0.42, 0.06, -0.2, 1.2, z * 0.6, '#a87a34'); eck(1.95, 0.05, 0.1, -0.2, 1.43, z * 0.6, GOLD2); for (const x of [-1.05, 0.62]) s.K(dreh([[0.05, 0], [0.035, 0.2], [0.03, 1.3], [0.07, 1.5]], 8), GOLD2, [x, 1.4, z * 0.56]); }
  eck(0.06, 0.42, 1.2, 0.75, 1.2, 0, '#a87a34'); s.K(dreh([[1.12, 0], [1.06, 0.1], [0.72, 0.42], [0.2, 0.62], [0.1, 0.72], [0.14, 0.8], [0, 1.05]], 20), GOLD, [-0.2, 2.88, 0], [0, 0, 0], [1, 1, 0.72]); for (let i = 0; i < 20; i++) s.K(kugel(6, 5), GOLD2, [-0.2 + Math.cos(i * 0.314) * 1.1, 2.82, Math.sin(i * 0.314) * 0.79], undefined, [0.05, 0.08, 0.05]);
  s.R([[0.7, 0.9, 0, 0.05, 0.05], [2.0, 0.85, 0, 0.045, 0.045], [3.3, 1.15, 0, 0.04, 0.04]], GOLD, { seg: 8, n: 3 }); s.R([[3.2, 1.5, -1.5, 0.035, 0.035], [3.2, 1.36, 0, 0.05, 0.05], [3.2, 1.5, 1.5, 0.035, 0.035]], GOLD, { seg: 8, n: 4, seite: X });
  // Sinne: fünf Pferde. Geist: die Zügel
  for (let i = -2; i <= 2; i++) { const dx = 2.75 + 0.42 * (2 - Math.abs(i)), dz = i * 0.86; s.gruppe(lage([dx, 0, dz]), () => pferd(s, { fein: 1, hebt: i % 2 ? [1, 0] : [0, 1], fell: '#efe6d2' })); s.R([[0.75, 1.62, i * 0.05, 0.014, 0.014], [2.4, 1.72, dz * 0.7, 0.014, 0.014], [dx + 1.45, 1.72, dz, 0.014, 0.014]], '#fff6d8', { seg: 5, n: 5 }); }
  // Einsicht: die Wagenlenkerin
  s.gruppe(lage([0.42, 1.0, 0], [0, Math.PI / 2, 0], 1.05), () => { s.R([[0, 0, 0, 0.2, 0.18], [0, 0.3, 0, 0.17, 0.15], [0, 0.55, 0, 0.13, 0.1], [0, 0.78, 0, 0.17, 0.1], [0, 0.88, 0, 0.12, 0.07], [0, 0.93, 0, 0.045, 0.045], [0, 1.0, 0, 0.04, 0.04]], '#c98f3f', { seg: 14, n: 4, seite: X }); s.K(kugel(14, 10), '#f3dcae', [0, 1.1, 0.01], undefined, [0.09, 0.12, 0.1]); s.K(dreh([[0.09, 0], [0.1, 0.03], [0.06, 0.1], [0, 0.2]], 14), GOLD2, [0, 1.16, 0]); for (const a of [-1, 1]) arm(s, [a * 0.15, 0.8, 0], [a * 0.21, 0.6, 0.1], [a * 0.07, 0.62, 0.3], '#f3dcae', 0.8); });
  // Sitz des Herrn: Lotos, darauf das Selbst als Licht
  s.K(dreh([[0, 0], [0.3, 0.03], [0.36, 0.2], [0, 0.22]], 16), GOLD, [-0.62, 1.0, 0]); for (let i = 0; i < 10; i++) s.gruppe(lage([-0.62, 1.2, 0], [0, i * 0.628, 0]), () => s.K(kugel(8, 6), '#f3dcae', [0, 0.08, 0.27], [0.75, 0, 0], [0.09, 0.17, 0.03]));
  o.add(new THREE.Mesh(s.fertig(), mat())); o.children[0].renderOrder = 9;
  o.raeder = [-1, 1].map((z) => { const w = new Sammler(); rad(w, 0, 0, 0.72); const g = w.fertig(); g.translate(0, -0.77, 0); const m = new THREE.Mesh(g, mat()); m.position.set(-0.2, 0.77, z * 0.78); m.renderOrder = 9; o.add(m); return m; });
  o.selbst = V(-0.62, 1.75, 0); o.setze = (k) => { u.uK.value = k; o.visible = k > 0.003; }; return o;
}
