// Figuren der Erleuchtungsgeschichte: Siddhartha, Sujata, Sotthiya, die fünf Gefährten, Mara mit Heer und Töchtern, die Erde, Götter, Tiere.
// Blick nach +z, Ursprung in der Hüfte, wie in ganesha-figuren.js
import * as THREE from 'three';
import { V, dreh } from './geo.js';
import { Sammler, lage, kugel, ring, rohr } from './form.js';
import { rumpf, perlen, kette, haare, ohrschmuck } from './menschen.js';
import { Figur, armteil, fuss, kopfAn, parvati, FAUST, SANFT, elefant } from './ganesha-figuren.js';
import { weiser } from './gelehrte.js';
import { taenzerin, bueffel, ross } from './yama-figuren.js';
import { U, malfarbe, tusche } from './paint.js';
import { rng } from './world.js';

const GOLD = '#c79d49', GOLD2 = '#d9b768', ROT = '#a8402f', X = [1, 0, 0];

/* ---------- Siddhartha, der Buddha ---------- */
const HAUT = '#d8a468', HELL = '#e0ae74', ROBE = '#c9782c', ROBE2 = '#a65a20', SAUM = '#e0a24a';
// Die Robe lässt die rechte Schulter frei: grenz > 0 liegt unter dem Tuch
const grenz = (p) => (p.x + 0.15) * 1.1 - (p.y - 0.33);
const falten = (p) => (Math.sin(grenz(p) * 78 + p.z * 9) > 0.74 ? ROBE2 : ROBE);

function buddhaRumpf(s, mager) {
  const m = mager ? 0.8 : 1, t = mager ? 0.62 : 1; // ausgezehrt: schmale Taille, eingefallener Bauch
  const rippen = (p) => (p.y > 0.24 && p.y < 0.47 && Math.abs(p.x) > 0.018 && Math.sin(p.y * 190 - Math.abs(p.x) * 42) > 0.35 ? '#9a6a40' : HAUT);
  s.R([[0, 0.0, 0, 0.16 * m, 0.118 * m], [0, 0.12, 0, 0.143 * m * (mager ? 0.9 : 1), 0.102 * t], [0, 0.23, 0.003, 0.138 * m, 0.097 * (mager ? 0.68 : 1)], [0, 0.35, 0.006, 0.16 * (mager ? 0.92 : 1), 0.108 * (mager ? 0.92 : 1)], [0, 0.45, 0.01, 0.18 * (mager ? 0.95 : 1), 0.113 * (mager ? 0.9 : 1)], [0, 0.525, 0.013, 0.168, 0.088], [0, 0.565, 0.015, 0.095, 0.066], [0, 0.6, 0.016, 0.058 * (mager ? 0.86 : 1), 0.055], [0, 0.67, 0.021, 0.049 * (mager ? 0.84 : 1), 0.051], [0, 0.71, 0.024, 0.049 * (mager ? 0.84 : 1), 0.052], [0, 0.76, 0.03, 0.04, 0.045]], mager ? rippen : HAUT, { seg: 40, n: 8, seite: X });
  if (mager) {
    for (const a of [-1, 1]) s.R([[a * 0.03, 0.55, 0.075, 0.008, 0.008], [a * 0.09, 0.555, 0.07, 0.01, 0.01], [a * 0.16, 0.56, 0.03, 0.008, 0.008]], '#c48f58', { seg: 6, n: 3 }); // Schlüsselbeine
    s.R([[0.17, 0.0, 0.06, 0.03, 0.01], [0.17, 0.25, 0.085, 0.035, 0.01], [0.155, 0.5, 0.085, 0.036, 0.012], [0.135, 0.585, 0, 0.036, 0.012], [0.13, 0.45, -0.1, 0.05, 0.011], [0.12, 0.1, -0.13, 0.06, 0.008]], ROBE2, { seg: 8, n: 5, seite: X });
    return 0.046;
  }
  for (const a of [-1]) s.K(kugel(14, 10), HAUT, [a * 0.07, 0.405, 0.078], [0.15, a * 0.25, 0], [0.072, 0.056, 0.038]);
  // Robe als eigene, etwas weitere Hülle: von der rechten Achsel zur linken Schulter
  const reihen = [[-0.03, 0.172, 0.13], [0.06, 0.16, 0.122], [0.16, 0.15, 0.113], [0.26, 0.151, 0.11], [0.36, 0.17, 0.12], [0.45, 0.19, 0.124], [0.53, 0.18, 0.1], [0.585, 0.1, 0.074]];
  const g = rohr(reihen.map(([y, a, b]) => [0, y, 0.004 + y * 0.02, a, b]), { seg: 64, n: 9, seite: X }), p = g.attributes.position, v = V();
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const d = grenz(v); if (d < 0) { const k = Math.min(1, -d * 16); p.setXYZ(i, v.x * (1 - 0.14 * k), v.y - 0.02 * k, v.z * (1 - 0.16 * k)); } } // unter die Haut einschlagen
  g.computeVertexNormals(); s.K(g, falten);
  s.R([[-0.178, 0.3, -0.02, 0.014, 0.011], [-0.155, 0.315, 0.066, 0.014, 0.011], [-0.08, 0.395, 0.126, 0.014, 0.011], [0.0, 0.485, 0.118, 0.014, 0.011], [0.05, 0.555, 0.085, 0.014, 0.011], [0.075, 0.6, 0.02, 0.014, 0.011], [0.04, 0.59, -0.055, 0.014, 0.011], [-0.06, 0.48, -0.105, 0.014, 0.011], [-0.15, 0.35, -0.085, 0.014, 0.011]], SAUM, { seg: 7, n: 5 });
  // Tuchbahn über der linken Schulter
  s.R([[0.2, 0.2, 0.09, 0.05, 0.012], [0.185, 0.42, 0.095, 0.056, 0.014], [0.165, 0.55, 0.05, 0.06, 0.016], [0.15, 0.575, -0.02, 0.06, 0.016], [0.14, 0.45, -0.11, 0.07, 0.014], [0.12, 0.15, -0.14, 0.085, 0.012], [0.1, -0.03, -0.15, 0.09, 0.008]], (q) => (Math.sin(q.x * 190) > 0.5 ? ROBE2 : ROBE), { seg: 14, n: 5, seite: X });
  return 0.046;
}

function buddhaKopf(f, kz, { mager, senk = 1.2 }) {
  const h = new Sammler(), H = '#29303c', H2 = '#3b4654', y = 0.848, r = [0.086, 0.113, 0.103];
  h.K(kugel(24, 18), H, [0, y, kz - 0.02], [-0.3, 0, 0], r); h.K(kugel(18, 12), H, [0, y + 0.118, kz - 0.032], undefined, [0.05, 0.048, 0.052]);
  // gedrehte Locken, in Reihen um den Kopf; die Stirn bleibt frei
  const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.3, 0, 0)), lo = (p, g) => h.K(kugel(7, 5), (w) => (w.y > p.y + g * 0.35 ? H2 : H), p.toArray(), undefined, [g, g, g]);
  for (let i = 0; i < 250; i++) { const u = 1 - (2 * (i + 0.5)) / 250, a = i * 2.39996, w = Math.sqrt(1 - u * u), p = V(Math.cos(a) * w, u, Math.sin(a) * w); if (p.y < -0.62 || (p.z > 0.05 && p.y < 0.3 + 0.25 * p.z)) continue; p.set(p.x * r[0], p.y * r[1], p.z * r[2]).multiplyScalar(1.02).applyQuaternion(q).add(V(0, y, kz - 0.02)); lo(p, 0.0135); }
  for (let i = 0; i < 46; i++) { const u = 1 - (1.25 * (i + 0.5)) / 46, a = i * 2.39996, w = Math.sqrt(1 - u * u); lo(V(Math.cos(a) * w * 0.05, y + 0.118 + u * 0.05, kz - 0.032 + Math.sin(a) * w * 0.052), 0.0115); }
  for (const a of [-1, 1]) { h.K(kugel(10, 8), HELL, [a * 0.081, 0.8, kz - 0.004], undefined, [0.012, 0.028, 0.019]); h.R([[a * 0.083, 0.785, kz, 0.01, 0.012], [a * 0.086, 0.75, kz + 0.004, 0.008, 0.011], [a * 0.085, 0.712, kz + 0.006, 0.0095, 0.012], [a * 0.085, 0.7, kz + 0.006, 0.003, 0.004]], HELL, { seg: 8, n: 4 }); } // lange Ohrläppchen
  if (mager) h.R([[0, 0.69, kz + 0.066, 0.036, 0.02], [0, 0.668, kz + 0.07, 0.034, 0.022], [0, 0.63, kz + 0.066, 0.006, 0.006]], '#3a302a', { seg: 12, n: 4, seite: X });
  kopfAn(f, h, kz, { haut: mager ? '#cf9a62' : HELL, dunkel: mager ? '#7d5232' : '#a87443', lippe: mager ? '#9a5a45' : '#b0573f', iris: '#3a261d', tilak: 'urna', senk, braue: '#2b211c' }, { mass: mager ? [0.9, 1.0, 0.98] : [1.02, 1, 1] });
}
const OHNE = [null, null, null], SR = [-0.185, 0.505, 0.018], SL = [0.185, 0.505, 0.018];
// Ärmel der Robe über dem linken Arm
function aermel(s, ell, hg, b) {
  const m = (t) => ell.map((v, i) => v + (hg[i] - v) * t);
  s.R([[0.175, 0.53, 0.01, 0.06, 0.06], [0.2, 0.47, 0.016, 0.078, 0.082], [0.245, 0.37, 0.03, 0.072, 0.082], [...ell, 0.066, 0.074], [...m(0.45), 0.06, 0.066], [...m(0.72), 0.058, 0.064], [...m(0.78), 0.044, 0.05]], (p) => (Math.sin(p.y * 62 + p.z * 46 + p.x * 20) > 0.72 ? ROBE2 : ROBE), { seg: 18, n: 6 }, b);
}

// sitzt im Lotossitz. Der rechte Arm wechselt fließend: im Schoß, zur Erde, lehrend (f.u.uHand, zwei Gewichte)
export function buddhaSitzend({ mager = false, gross = 2.2 } = {}) {
  const f = new Figur(gross), s = new Sammler(), kz = buddhaRumpf(s, mager), d = mager ? 0.72 : 1;
  const tuch = (p) => (Math.sin(p.x * 52 + p.z * 34) > 0.76 ? ROBE2 : ROBE);
  s.R([[0, -0.035, -0.02, 0.2, 0.16], [0, 0.04, 0, 0.19 * (mager ? 0.9 : 1), 0.145], [0, 0.1, 0.004, 0.16 * (mager ? 0.86 : 1), 0.12 * (mager ? 0.8 : 1)]], tuch, { seg: 30, n: 5, seite: X });
  for (const a of [-1, 1]) {
    s.R([[a * 0.07, 0.04, 0.02, 0.09 * d, 0.1 * d], [a * 0.2, 0.055, 0.17, 0.094 * d, 0.098 * d], [a * 0.345, 0.05, 0.28, 0.08 * d, 0.08 * d], [a * 0.3, 0.03, 0.385, 0.064 * d, 0.064 * d], [a * 0.15, 0.03 + (a > 0 ? 0.035 : 0), 0.4, 0.055 * d, 0.053 * d], [a * 0.02, 0.03 + (a > 0 ? 0.045 : 0), 0.385, 0.045 * d, 0.043 * d]], tuch, { seg: 20, n: 8, seite: [0, 1, 0] });
    // Fußsohlen zeigen nach oben
    s.gruppe(lage([-a * 0.06, 0.07 + (a > 0 ? 0.03 : 0), 0.35], [0, -a * 1.3, a * 2.6], 0.95), () => s.R([[0, 0.02, -0.045, 0.027, 0.03], [0, 0.026, 0, 0.034, 0.032], [0, 0.016, 0.07, 0.04, 0.024], [0, 0.008, 0.13, 0.038, 0.016], [0, 0.006, 0.155, 0.022, 0.008]], HAUT, { seg: 10, n: 3, seite: X }));
  }
  if (!mager) for (let i = 0; i < 9; i++) s.R([[(i - 4) * 0.02, 0.06, 0.24, 0.01, 0.01], [(i - 4) * 0.033, -0.01, 0.42, 0.014, 0.01], [(i - 4) * 0.05, -0.05, 0.47 - Math.abs(i - 4) * 0.008, 0.017, 0.006]], i % 2 ? ROBE2 : SAUM, { seg: 6, n: 4, seite: X });
  f.haenge(f.k, s.fertig()); buddhaKopf(f, kz, { mager, senk: 1.25 });
  const lx = [0.3, 0.255, 0.07], lh = [0.085, 0.13, 0.255];
  const links = armteil(SR, [-lx[0], lx[1], lx[2]], [-lh[0], lh[1], lh[2]], [0.96, -0.02, 0.28], [0, 1, 0.12], HAUT, mager ? 0.62 : 1, SANFT, 0.3, true, OHNE); if (!mager) aermel(links, lx, lh);
  f.glied('links', links, SL);
  const pose = (ell, hg, fin, fl, finger, daumen) => { const g = armteil(SR, ell, hg, fin, fl, HAUT, mager ? 0.62 : 1, finger, daumen, false, OHNE).fertig(); g.translate(-SR[0], -SR[1], -SR[2]); return g; };
  const A = pose([-0.3, 0.255, 0.07], [-0.085, 0.155, 0.262], [0.96, -0.02, 0.28], [0, 1, 0.12], SANFT, 0.3);
  const B = pose([-0.3, 0.27, 0.11], [-0.335, 0.185, 0.43], [0, -1, 0.06], [0.1, 0, -1], [0.05, 0.03, 0.03, 0.06], 0.2), C = pose([-0.295, 0.27, 0.06], [-0.265, 0.43, 0.2], [0.06, 1, 0.06], [0.1, 0, 1], [1.05, 0.08, 0.06, 0.1], 1.35);
  [[B, 1], [C, 2]].forEach(([g, n]) => { for (const [q, an] of [['position', 'aD'], ['normal', 'aN']]) { const a = A.attributes[q].array, b = g.attributes[q].array; A.setAttribute(an + n, new THREE.BufferAttribute(Float32Array.from(a, (v, i) => b[i] - v), 3)); } });
  f.u.uHand = { value: new THREE.Vector2(0, 0) }; f.rechts = new THREE.Group(); f.rechts.position.set(...SR); f.k.add(f.rechts);
  f.haenge(f.rechts, A, SR, { vert: { kopf: ' attribute vec3 aD1,aD2,aN1,aN2; uniform vec2 uHand;', main: 'p+=aD1*uHand.x+aD2*uHand.y; n=normalize(n+aN1*uHand.x+aN2*uHand.y);' } });
  f.hoch = 0.05; return f;
}
export function siddharthaGeht() {
  const f = new Figur(2.2), s = new Sammler(), kz = buddhaRumpf(s, false);
  const rock = rohr([[0, 0.05, 0, 0.165, 0.125], [0, -0.1, 0, 0.19, 0.15], [0, -0.35, 0.004, 0.205, 0.165], [0, -0.6, 0.006, 0.22, 0.18], [0, -0.76, 0.006, 0.235, 0.19], [0, -0.78, 0.006, 0.2, 0.16]], { seg: 72, n: 6, seite: X }), rp = rock.attributes.position;
  for (let i = 0; i < rp.count; i++) { const x = rp.getX(i), y = rp.getY(i), z = rp.getZ(i), w = 1 + 0.045 * Math.min(1, Math.max(0, -y * 1.5)) * Math.cos(Math.atan2(z, x) * 15); rp.setX(i, x * w); rp.setZ(i, z * w); } rock.computeVertexNormals();
  s.K(rock, (p) => (p.y < -0.72 ? SAUM : Math.sin(Math.atan2(p.z, p.x) * 15 + p.y * 4) > 0.7 ? ROBE2 : ROBE));
  for (const a of [-1, 1]) { s.R([[a * 0.095, -0.72, 0, 0.042, 0.046], [a * 0.1, -0.87, 0, 0.032, 0.037]], HAUT, { seg: 10, n: 2, seite: X }); fuss(s, HAUT, lage([a * 0.1, -0.9, 0], [0, a * 0.22, 0]), false); }
  f.haenge(f.k, s.fertig()); buddhaKopf(f, kz, { senk: 0.75 });
  f.glied('rechts', armteil(SR, [-0.27, 0.25, 0.03], [-0.2, 0.2, 0.25], [0.2, 0.2, 1], [0.35, 0.95, 0], HAUT, 1, SANFT, 0.4, false, OHNE), SR);
  const l = armteil(SR, [-0.27, 0.25, 0.03], [-0.19, 0.24, 0.25], [0.35, 0.3, 1], [0.6, 0.8, 0], HAUT, 1, [0.6, 0.6, 0.6, 0.6], 0.8, true, OHNE); aermel(l, [0.27, 0.25, 0.03], [0.19, 0.24, 0.25]); f.glied('links', l, SL);
  f.hoch = 0.9; return f;
}

/* ---------- Menschen ---------- */
export function schale() { const s = new Sammler(); s.K(dreh([[0, 0], [0.06, 0], [0.05, 0.02], [0.13, 0.07], [0.165, 0.15], [0.17, 0.17], [0, 0.15]], 24), (p) => (p.y > 0.13 && Math.hypot(p.x, p.z) < 0.15 ? '#f4ecd6' : GOLD2)); s.K(ring(0.168, 0.01, 6, 28), GOLD, [0, 0.168, 0], [Math.PI / 2, 0, 0]); s.K(kugel(14, 8), '#f4ecd6', [0, 0.145, 0], undefined, [0.14, 0.05, 0.14]); const f = new Figur(1.9); f.haenge(f.k, s.fertig(), [0, 2, 0]); f.hoch = 0; return f; }
export const sujata = () => parvati({ schlicht: true, haut: '#c8966c', gesichtshaut: '#d3a078', ROCK: '#4f7079', CHOLI: '#b5563f', TUCH: '#e2b9a2', TUCH2: '#cf9a86', INNEN: '#c08f80', RAND: '#2f4a55' });
export const erde = () => parvati({ haut: '#a9854f', gesichtshaut: '#b8935c', ROCK: '#5d7040', CHOLI: '#7a5a2e', TUCH: '#8fa05a', TUCH2: '#7a8a4a', INNEN: '#6f7f42', RAND: '#4a3a22' });
export function grasbuendel(g = 1) {
  const r = rng(5), s = new Sammler(); for (let i = 0; i < 90; i++) { const a = r() * 6.28, w = Math.sqrt(r()) * 0.09, l = 0.34 + r() * 0.12, sp = 0.06 + r() * 0.1; s.R([[Math.cos(a) * (w + sp), Math.sin(a) * (w + sp), -l, 0.006, 0.006], [Math.cos(a) * w, Math.sin(a) * w, 0, 0.008, 0.008], [Math.cos(a) * (w + sp * 1.3), Math.sin(a) * (w + sp * 1.3) - 0.05, l, 0.002, 0.002]], ['#8f9a4c', '#a8a458', '#76853f'][i % 3], { seg: 4, n: 2 }); }
  s.K(ring(0.1, 0.014, 6, 18), '#7a4a2c'); const f = new Figur(g); f.haenge(f.k, s.fertig(), [0, 2, 0]); f.hoch = 0; return f;
}
export function sotthiya() { const f = weiser({ gross: 1.95, haut: '#a87650', dunkel: '#754d36', tuch: '#d8c79a', schal: '#6f8449', saum: '#8f5a34', haarf: '#4a3a32', bartl: 0.1, tilak: 'punkt', senk: 0.3 }); f.gras = grasbuendel(1); f.gras.o.position.set(0.16, 0.3, 0.36); f.gras.o.rotation.set(0, Math.PI / 2, 0); f.k.add(f.gras.o); return f; }
const FUENF = [{ haut: '#b8845c', tuch: '#d9b46a', schal: '#8f5a34', haarf: '#4a3a32', bartl: 0.16 }, { haut: '#a87650', tuch: '#cfc19a', schal: '#b5762f', haarf: '#2b1f1c', bartl: 0.2, haar: 'lang' }, { haut: '#c4946c', tuch: '#c98a4a', schal: '#e6d9b8', haarf: '#8d8378', bartl: 0.25 }, { haut: '#9c6c48', tuch: '#dfd0a8', schal: '#a8633a', haarf: '#2b1f1c', bartl: 0.1, haar: 'zopf' }, { haut: '#b98760', tuch: '#d2a25a', schal: '#7a6a4a', haarf: '#5b4a3c', bartl: 0.18 }];
export const gefaehrte = (i) => weiser({ gross: 1.9 + 0.05 * (i % 3), fein: false, stab: i % 2 === 0, ...FUENF[i] });

/* ---------- Mara auf Girimekhala: sechs Arme, dunkle Krone ---------- */
export function mara() {
  const MH = '#6a5570', GR = '#37574f', GR2 = '#243d3a', f = new Figur(2.5), s = new Sammler(), z = rumpf(s, MH, 0.05), kz = z(0.7) + 0.02, st = (p) => (Math.sin(p.x * 60 + p.z * 26) > 0.8 ? GR2 : GR);
  s.R([[0, -0.03, -0.02, 0.19, 0.15], [0, 0.05, 0, 0.19, 0.138], [0, 0.11, 0.004, 0.158, 0.116], [0, 0.125, 0.004, 0.142, 0.1]], GR, { seg: 26, n: 5, seite: X });
  for (const a of [-1, 1]) { // reitet: Beine an den Seiten hinab
    s.R([[a * 0.07, 0.04, 0.02, 0.09, 0.1], [a * 0.22, 0.03, 0.14, 0.095, 0.095], [a * 0.33, -0.04, 0.24, 0.08, 0.08], [a * 0.35, -0.22, 0.24, 0.06, 0.062], [a * 0.35, -0.36, 0.22, 0.05, 0.052]], st, { seg: 16, n: 7, seite: [0, 1, 0.3] }); fuss(s, MH, lage([a * 0.35, -0.43, 0.22], [0.2, a * 0.3, 0]));
  }
  s.K(ring(0.075, 0.013, 6, 24), GOLD, [0, 0.572, z(0.56) + 0.008], [1.25, 0, 0], [1.05, 1, 1]); s.K(ring(0.1, 0.013, 6, 28), ROT, [0, 0.55, z(0.55) + 0.016], [1.12, 0, 0], [1.1, 1, 1]); s.K(ring(0.125, 0.01, 6, 28), GOLD2, [0, 0.53, z(0.53) + 0.022], [1.05, 0, 0], [1.1, 1, 1]);
  perlen(s, kette(z, 0.142, 0.17, 0.112), 40, 0.016, (i) => ['#e9dcc0', '#7d2c26'][i % 2]); s.K(ring(0.152, 0.017, 6, 28), GOLD, [0, 0.128, 0.004], [Math.PI / 2, 0, 0], [1, 0.75, 1]);
  s.R([[0.2, 0.52, 0.0, 0.04, 0.013], [0.13, 0.585, -0.065, 0.04, 0.013], [0, 0.55, -0.115, 0.05, 0.013], [-0.13, 0.585, -0.065, 0.04, 0.013], [-0.22, 0.48, -0.06, 0.05, 0.012], [-0.3, 0.25, -0.2, 0.07, 0.01], [-0.42, 0.08, -0.4, 0.08, 0.008], [-0.55, 0.05, -0.6, 0.05, 0.006]], '#7d2c26', { seg: 8, n: 5, seite: [0, 0.5, 1] }, (p) => Math.max(0, -p.x - 0.22) * 1.5);
  // hintere Arme mit Waffen
  const waffe = (m, art) => s.gruppe(m, () => { if (art === 0) { s.R([[0, -0.1, 0, 0.012, 0.012], [0, 0.03, 0, 0.014, 0.014]], GOLD, { seg: 7, n: 1, seite: X }); s.K(new THREE.BoxGeometry(0.09, 0.016, 0.03), GOLD2, [0, 0.03, 0]); s.R([[0, 0.03, 0, 0.022, 0.006], [0.01, 0.3, 0, 0.028, 0.006], [0, 0.46, 0, 0.002, 0.002]], '#d8d2c0', { seg: 8, n: 4, seite: X }); }
    else if (art === 1) { s.R([[0, -0.35, 0, 0.01, 0.01], [0, 0.45, 0, 0.01, 0.01]], '#6d4a34', { seg: 6, n: 1, seite: X }); s.R([[0, 0.44, 0, 0.012, 0.01], [0, 0.52, 0, 0.034, 0.01], [0, 0.66, 0, 0.002, 0.002]], '#d8d2c0', { seg: 8, n: 4, seite: X }); }
    else if (art === 2) { s.K(ring(0.085, 0.014, 6, 24), GOLD2, [0, 0.11, 0]); for (let i = 0; i < 8; i++) s.K(new THREE.ConeGeometry(0.014, 0.05, 5), '#d8d2c0', [Math.sin(i * 0.785) * 0.115, 0.11 + Math.cos(i * 0.785) * 0.115, 0], [0, 0, -i * 0.785]); }
    else { s.R([[0, -0.1, 0, 0.013, 0.013], [0, 0.28, 0, 0.016, 0.016]], '#6d4a34', { seg: 7, n: 1, seite: X }); s.K(kugel(12, 9), '#4a3a44', [0, 0.35, 0], undefined, [0.06, 0.085, 0.06]); s.K(ring(0.06, 0.01, 5, 18), GOLD, [0, 0.35, 0], [Math.PI / 2, 0, 0]); } });
  [[[-0.34, 0.5, -0.06], [-0.46, 0.72, 0.02], 0], [[-0.38, 0.36, -0.03], [-0.56, 0.48, 0.08], 1]].forEach(([e, hg, art], i) => { for (const l of [false, true]) { const t = armteil([-0.18, 0.5 - i * 0.03, z(0.5) - 0.02], e, hg, [-0.15, 1, 0.1], [0, 0, 1], MH, 0.95, FAUST, 1, l); s.t.push(...t.t); waffe(lage([(l ? -1 : 1) * (hg[0] - 0.012), hg[1] + 0.07, hg[2] + 0.03], [0, 0, (l ? -1 : 1) * 0.15]), art + (l ? 2 : 0)); } });
  f.haenge(f.k, s.fertig());
  const h = new Sammler(); haare(h, kz, 11); ohrschmuck(h, kz);
  h.K(dreh([[0.083, 0], [0.094, 0.012], [0.086, 0.028], [0.096, 0.046], [0.086, 0.085], [0.09, 0.1], [0.06, 0.16], [0.066, 0.172], [0.03, 0.24], [0.036, 0.25], [0, 0.35]], 24), (p) => (p.y > 0.055 && p.y < 0.08 ? '#7d2c26' : GOLD), [0, 0.885, kz - 0.012], [-0.14, 0, 0], [0.98, 0.9, 1.1]);
  for (let i = -3; i <= 3; i++) h.K(new THREE.ConeGeometry(0.016, i ? 0.08 : 0.12, 6), i % 2 ? '#7d2c26' : GOLD2, [i * 0.026, 0.935, kz + 0.08 - i * i * 0.005], [-0.1, 0, -i * 0.14], [1, 1, 0.5]);
  for (let i = 0; i < 19; i++) { const a = ((i - 9) / 9) * 2.2; h.R([[Math.sin(a) * 0.15, 0.86 + Math.cos(a) * 0.15, kz - 0.13, 0.03, 0.012], [Math.sin(a) * 0.25, 0.86 + Math.cos(a) * 0.25, kz - 0.14, 0.028, 0.01], [Math.sin(a + 0.1) * (0.33 + 0.05 * (i % 2)), 0.86 + Math.cos(a + 0.1) * (0.33 + 0.05 * (i % 2)), kz - 0.15, 0.002, 0.002]], i % 2 ? '#9c3d2a' : '#c9782c', { seg: 6, n: 3, seite: X }); }
  kopfAn(f, h, kz, { haut: '#786080', dunkel: '#443650', lippe: '#9a3a34', iris: '#8a5a1f', tilak: 'shiva', bart: true, senk: 0.1, braue: '#1b1214' });
  const p = [-0.185, 0.505, z(0.5)];
  f.glied('rechts', armteil(p, [-0.3, 0.3, 0.06], [-0.22, 0.28, 0.3], [0.15, 0.1, 1], [0.9, 0.4, 0], MH, 1.08, [0.05, 1.2, 1.3, 1.3], 1.0), p); f.glied('links', armteil(p, [-0.3, 0.27, 0.06], [-0.29, 0.14, 0.28], [0, -0.2, 1], [0, -1, 0], MH, 1.08, SANFT, 0.5, true), [0.185, p[1], p[2]]);
  f.hoch = 0; return f;
}
export function girimekhala() {
  const f = elefant(), s = new Sammler(), o = { seg: 26, n: 3, seite: X }, bg = [-0.45, Math.PI + 0.45], d = (z0, z1, plus, c) => s.K(rohr([[0, 2.1, z0, 0.72 + plus, 0.83 + plus], [0, 2.05, (z0 + z1) / 2, 0.85 + plus, 0.94 + plus], [0, 2.07, z1, 0.83 + plus, 0.92 + plus]], { ...o, bogen: bg }), c);
  d(0.66, -0.95, 0.025, GOLD); d(0.56, -0.85, 0.05, '#5b2a3a'); for (let i = -3; i <= 3; i++) for (const a of [-1, 1]) s.K(kugel(8, 6), i % 2 ? ROT : GOLD2, [a * 0.86, 1.6, -0.14 + i * 0.22], undefined, [0.05, 0.1, 0.05]);
  f.haenge(f.k, s.fertig(), [0, 2, 0]);
  const k = new Sammler(); k.K(dreh([[0, 0], [0.2, 0.02], [0.16, 0.07], [0, 0.12]], 16), GOLD, [0, 0.95, 0.42], [1.0, 0, 0]); for (let i = -2; i <= 2; i++) k.K(new THREE.ConeGeometry(0.06, 0.3, 6), i % 2 ? ROT : GOLD2, [i * 0.14, 1.12 - i * i * 0.03, 0.2], [0.1, 0, -i * 0.2]); f.haenge(f.kopf, k.fertig(), [0, 2, 0]);
  f.o.scale.setScalar(1.22); return f;
}
export const toechter = () => [0, 1, 2].map(taenzerin);

/* ---------- Maras Heer: drei Arten von Dämonen, jede ein einziges Netz ---------- */
const FELL = '#fdfcfb';
function daemon(art) {
  const s = new Sammler(FELL), o = { seg: 10, n: 2, seite: X }, TUCH = ['#7d2c26', '#8f6a2c', '#3f4f5b'][art];
  s.R([[0, 0.72, 0, 0.14, 0.13], [0, 0.85, 0.02, 0.22, 0.22], [0, 1.02, 0.04, 0.24, 0.25], [0, 1.22, 0.01, 0.2, 0.18], [0, 1.38, 0, 0.2, 0.13], [0, 1.46, 0, 0.09, 0.08], [0, 1.52, 0.02, 0.07, 0.07]], FELL, o);
  s.R([[0, 0.93, 0.02, 0.235, 0.235], [0, 0.8, 0.01, 0.235, 0.225], [0, 0.62, 0, 0.2, 0.18], [0, 0.52, 0, 0.23, 0.2]], TUCH, { ...o, n: 2 }); s.K(ring(0.235, 0.02, 5, 20), GOLD, [0, 0.92, 0.02], [Math.PI / 2, 0, 0]);
  for (const a of [-1, 1]) { s.R([[a * 0.11, 0.66, 0, 0.1, 0.11], [a * 0.16, 0.38, 0.06, 0.065, 0.07], [a * 0.15, 0.08, 0, 0.05, 0.055]], FELL, o); s.K(kugel(8, 5), FELL, [a * 0.15, 0.05, 0.07], undefined, [0.07, 0.05, 0.13]); }
  s.R([[-0.19, 1.36, 0, 0.075, 0.075], [-0.38, 1.42, 0.02, 0.058, 0.058], [-0.44, 1.72, 0.1, 0.042, 0.042]], FELL, { ...o, seg: 8 }); s.K(kugel(8, 6), FELL, [-0.45, 1.77, 0.11], undefined, [0.06, 0.06, 0.06]);
  s.R([[0.19, 1.36, 0, 0.075, 0.075], [0.36, 1.18, 0.08, 0.058, 0.058], [0.32, 1.16, 0.32, 0.042, 0.042]], FELL, { ...o, seg: 8 }); s.K(kugel(8, 6), FELL, [0.32, 1.16, 0.37], undefined, [0.06, 0.06, 0.06]);
  for (const y of [1.55, 1.62]) s.K(ring(0.055, 0.014, 5, 12), GOLD, [-0.415, y, 0.06], [1.3, 0.1, 0]);
  const auge = (x, y, z, r) => { s.K(kugel(8, 6), '#ecd9a0', [x, y, z], undefined, [r, r * 0.85, r * 0.6]); s.K(kugel(6, 4), '#231619', [x, y, z + r * 0.5], undefined, [r * 0.4, r * 0.5, r * 0.3]); };
  const Z = '#e9dfc4', M = '#5a1f22';
  if (art === 0) { // Eberkopf, Speer
    s.K(kugel(14, 10), FELL, [0, 1.7, 0.03], undefined, [0.17, 0.18, 0.19]); s.R([[0, 1.67, 0.15, 0.11, 0.1], [0, 1.63, 0.3, 0.075, 0.07], [0, 1.62, 0.36, 0.08, 0.07]], FELL, o); s.K(kugel(8, 5), '#8a4a48', [0, 1.62, 0.375], undefined, [0.065, 0.055, 0.02]);
    for (const a of [-1, 1]) { s.R([[a * 0.07, 1.58, 0.27, 0.02, 0.02], [a * 0.13, 1.63, 0.31, 0.017, 0.017], [a * 0.12, 1.74, 0.31, 0.003, 0.003]], Z, { seg: 6, n: 3 }); auge(a * 0.085, 1.76, 0.17, 0.035); s.K(new THREE.ConeGeometry(0.06, 0.2, 6), FELL, [a * 0.15, 1.88, 0], [0, 0, -a * 0.5], [1, 1, 0.5]); }
    for (let i = 0; i < 7; i++) s.K(new THREE.ConeGeometry(0.035, 0.2, 5), '#3d2a2c', [0, 1.9 - i * 0.05, -0.02 - i * 0.045], [-0.5 - i * 0.14, 0, 0]);
    s.R([[-0.5, 0.75, -0.1, 0.018, 0.018], [-0.42, 2.5, 0.25, 0.018, 0.018]], '#6d4a34', { seg: 5, n: 1, seite: X }); s.R([[-0.42, 2.48, 0.245, 0.02, 0.016], [-0.415, 2.6, 0.27, 0.06, 0.016], [-0.405, 2.84, 0.318, 0.002, 0.002]], '#cfc8b4', { seg: 6, n: 3, seite: X });
  } else if (art === 1) { // Einauge mit breitem Maul, Keule
    s.K(kugel(16, 12), FELL, [0, 1.72, 0.03], undefined, [0.23, 0.22, 0.2]); auge(0, 1.8, 0.2, 0.075); s.K(kugel(12, 6), M, [0, 1.63, 0.16], undefined, [0.15, 0.055, 0.075]);
    for (let i = -3; i <= 3; i++) s.K(new THREE.ConeGeometry(0.02, i % 3 ? 0.06 : 0.11, 5), Z, [i * 0.04, 1.665 - (i % 3 ? 0 : 0.012), 0.222 - i * i * 0.006], [Math.PI, 0, 0]);
    for (const a of [-1, 1]) { s.R([[a * 0.14, 1.88, 0, 0.045, 0.045], [a * 0.27, 1.98, 0, 0.034, 0.034], [a * 0.26, 2.14, 0.02, 0.004, 0.004]], Z, { seg: 7, n: 3 }); s.K(kugel(8, 6), FELL, [a * 0.25, 1.72, 0], undefined, [0.05, 0.09, 0.03]); s.K(ring(0.035, 0.01, 4, 10), GOLD, [a * 0.27, 1.61, 0]); }
    s.R([[-0.46, 1.66, 0.1, 0.025, 0.025], [-0.48, 2.0, 0.13, 0.05, 0.05], [-0.5, 2.38, 0.16, 0.1, 0.1], [-0.5, 2.46, 0.17, 0.02, 0.02]], '#5d4330', { seg: 8, n: 3, seite: X }); for (let i = 0; i < 9; i++) s.K(new THREE.ConeGeometry(0.025, 0.08, 5), '#cfc8b4', [-0.495 + Math.cos(i * 2.1) * 0.1, 2.16 + i * 0.028, 0.15 + Math.sin(i * 2.1) * 0.1], [0, -i * 2.1, -Math.PI / 2]);
    s.K(kugel(10, 6), M, [0, 1.02, 0.28], undefined, [0.09, 0.03, 0.02]); for (const a of [-1, 1]) auge(a * 0.08, 1.14, 0.245, 0.035); // zweites Gesicht auf dem Bauch
  } else { // Vogelkopf mit Federkamm, Krummschwert und Schild
    s.K(kugel(14, 10), FELL, [0, 1.72, 0.02], undefined, [0.15, 0.17, 0.17]); s.R([[0, 1.7, 0.13, 0.07, 0.07], [0, 1.68, 0.28, 0.045, 0.05], [0, 1.58, 0.36, 0.006, 0.01]], '#c9963f', { seg: 8, n: 4, seite: X }); for (const a of [-1, 1]) auge(a * 0.085, 1.78, 0.125, 0.045);
    for (let i = -3; i <= 3; i++) s.R([[i * 0.03, 1.86, 0, 0.03, 0.012], [i * 0.075, 2.02, -0.03, 0.035, 0.01], [i * 0.11, 2.18 - i * i * 0.012, -0.08, 0.003, 0.003]], i % 2 ? ROT : '#c9782c', { seg: 6, n: 3, seite: X });
    s.R([[-0.45, 1.68, 0.1, 0.02, 0.02], [-0.45, 1.84, 0.12, 0.03, 0.01], [-0.42, 2.08, 0.15, 0.045, 0.01], [-0.3, 2.3, 0.18, 0.045, 0.01], [-0.16, 2.38, 0.2, 0.003, 0.003]], '#cfc8b4', { seg: 7, n: 4, seite: X });
    s.K(dreh([[0, 0.06], [0.1, 0.05], [0.24, 0], [0.25, -0.02], [0, 0]], 18), ROT, [0.32, 1.16, 0.44], [Math.PI / 2, 0, 0]); s.K(kugel(8, 6), GOLD2, [0.32, 1.16, 0.5], undefined, [0.05, 0.05, 0.03]);
  }
  return s.fertig();
}
const TOENE = ['#8a7466', '#6f7f78', '#94685a', '#7a6c86', '#8f8560', '#5f6f7f', '#9a7a58', '#6a7a5c'];
// Plätze im Halbkreis hinter und neben dem Sitz; u.uDa: 0 fort, 1 angetreten; u.uWut: Toben; u.uLos: Auflösen
export class MarasHeer {
  constructor() {
    const r = rng(17), plaetze = []; for (let v = 0; v < 900 && plaetze.length < 57; v++) { const x = (r() - 0.5) * 36, z = -13 + r() * 16.5, d = Math.hypot(x, z * 1.1); if (d < 6.8 || Math.abs(x) < 3.6 || (x < -2.5 && x > -10.5 && z > -3.2) || plaetze.some((p) => Math.hypot(p[0] - x, p[1] - z) < 1.5)) continue; plaetze.push([x, z]); }
    this.u = { uDa: { value: 0 }, uWut: { value: 0 }, uLos: { value: 0 } }; this.o = new THREE.Group();
    const vert = { kopf: 'attribute float aBone; attribute float aNr; uniform float uDa,uWut;', main: `
      float ph=uZeit*(3.2+aNr*1.7)+aNr*40.; float an=smoothstep(0.,1.,clamp(uDa*1.8-aNr*.8,0.,1.)), geht=1.-an;
      p.y+=(.05+.16*uWut)*abs(sin(ph))+geht*.08*abs(sin(ph*2.)); float oben=smoothstep(.9,2.,p.y); p.x+=oben*(.05+.1*uWut)*sin(ph*.5); p.z+=oben*(.04+.18*uWut)*sin(ph+.6)-geht*9.;` };
    const los = { kopf: 'uniform float uLos,uDa;', main: 'if(uDa<.01) discard; if(uLos>.001){ float lo=texture2D(uPig,vO.xy*.5+vO.z*.4).g, th=mix(.2,.8,uLos); if(lo<th) discard; c=mix(vec3(.95,.72,.42),c,smoothstep(0.,.09,lo-th)*(1.-uLos*.5)); }' };
    this.linien = [];
    for (let art = 0; art < 3; art++) {
      const geo = daemon(art), w = plaetze.filter((_, i) => i % 3 === art), nr = new THREE.InstancedBufferAttribute(Float32Array.from(w, () => r()), 1); geo.setAttribute('aNr', nr);
      // Fell je Dämon einfärben, alles andere behält seine Farbe
      const faerbe = { kopf: vert.kopf, main: vert.main + '\n#ifdef USE_INSTANCING_COLOR\n vC*=mix(vec3(1.)/max(instanceColor,vec3(.05)),vec3(1.),aBone);\n#endif\n' };
      const mat = malfarbe({ vert: faerbe, frag: los, uniforms: this.u }), lin = tusche({ vert, uniforms: this.u, dicke: 0.8 });
      for (const m of [mat, lin]) { const i = new THREE.InstancedMesh(geo, m, w.length); w.forEach(([x, z], k) => { const g = 1.45 + 0.75 * ((k * 0.37) % 1) + (z < -7 ? 0.5 : 0); i.setMatrixAt(k, new THREE.Matrix4().compose(V(x, 0, z), new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), Math.atan2(-x, 1.6 - z)), V(g, g, g))); if (m === mat) i.setColorAt(k, new THREE.Color(TOENE[(k * 3 + art) % 8])); }); i.frustumCulled = false; this.o.add(i); if (m === lin) this.linien.push(i); }
    }
  }
  setze(da, wut, los) { this.o.visible = da > 0.002 && los < 0.998; this.u.uDa.value = da; this.u.uWut.value = wut; this.u.uLos.value = los; for (const l of this.linien) l.visible = los < 0.002; }
}

/* ---------- Götter: kniend mit gefalteten Händen ---------- */
export function gottheit({ haut = '#d9ab6c', tuch = '#e9dcba', schal = '#c77a5a', krone = GOLD, gross = 2.1, dunkel = '#a06f42', bartl = false } = {}) {
  const f = new Figur(gross), s = new Sammler(), h = new Sammler(), z = rumpf(s, haut, 0.1), kz = z(0.7) + 0.02, t2 = new THREE.Color(tuch).multiplyScalar(0.85).getStyle(), st = (p) => (Math.sin(p.x * 60 + p.z * 30) > 0.78 ? t2 : tuch);
  s.R([[0, -0.03, -0.02, 0.19, 0.15], [0, 0.06, 0, 0.19, 0.138], [0, 0.13, 0.004, 0.142, 0.1]], tuch, { seg: 20, n: 4, seite: X });
  for (const a of [-1, 1]) { s.R([[a * 0.07, 0.03, 0.0, 0.09, 0.1], [a * 0.11, 0.0, 0.2, 0.092, 0.092], [a * 0.13, -0.06, 0.4, 0.074, 0.074], [a * 0.13, -0.11, 0.36, 0.06, 0.055], [a * 0.12, -0.11, 0.1, 0.056, 0.05], [a * 0.11, -0.1, -0.12, 0.05, 0.045]], st, { seg: 14, n: 6, seite: X }); fuss(s, haut, lage([a * 0.11, -0.11, -0.14], [2.6, 0, 0], 0.9)); }
  s.K(ring(0.152, 0.015, 6, 28), GOLD, [0, 0.13, 0.004], [Math.PI / 2, 0, 0], [1, 0.75, 1]); s.K(ring(0.076, 0.012, 6, 24), GOLD, [0, 0.572, z(0.56) + 0.008], [1.25, 0, 0], [1.05, 1, 1]); s.K(ring(0.1, 0.009, 6, 28), ROT, [0, 0.55, z(0.55) + 0.018], [1.1, 0, 0], [1.08, 1, 1]); perlen(s, kette(z, 0.13, 0.3, 0.11), 36, 0.0095, '#efe4c6');
  for (const a of [-1, 1]) s.t.push(...armteil([-0.187, 0.505, z(0.5)], [-0.265, 0.27, 0.09], [-0.028, 0.43, 0.235], [0.02, 1, 0.25], [1, 0, 0], haut, 1, [0.03, 0.03, 0.03, 0.03], 0.2, a > 0).t);
  s.R([[0.3, 0.1, 0.02, 0.045, 0.008], [0.27, 0.34, -0.06, 0.04, 0.011], [0.17, 0.57, -0.06, 0.04, 0.012], [0, 0.56, -0.12, 0.045, 0.012], [-0.17, 0.57, -0.06, 0.04, 0.012], [-0.28, 0.34, -0.08, 0.04, 0.011], [-0.36, 0.1, -0.2, 0.05, 0.008], [-0.42, 0.02, -0.34, 0.03, 0.005]], schal, { seg: 8, n: 5, seite: [0, 0.5, 1] }, (p) => Math.max(0, 0.35 - p.y) * 0.6);
  f.haenge(f.k, s.fertig()); haare(h, kz, 9); ohrschmuck(h, kz);
  h.K(dreh([[0.083, 0], [0.092, 0.012], [0.086, 0.026], [0.092, 0.04], [0.08, 0.075], [0.086, 0.088], [0.06, 0.145], [0.065, 0.156], [0.03, 0.21], [0.035, 0.22], [0, 0.285]], 24), krone, [0, 0.885, kz - 0.012], [-0.14, 0, 0], [0.98, 0.9, 1.1]); for (let i = -3; i <= 3; i++) h.K(dreh([[0.016, 0], [0.02, 0.018], [0.012, 0.04], [0, 0.062]], 8), i % 2 ? ROT : GOLD2, [i * 0.024, 0.902, kz + 0.083 - i * i * 0.0045], [-0.12, i * 0.27, -i * 0.05], [1, i ? 1 : 1.5, 0.45]);
  h.K(new THREE.CylinderGeometry(0.235, 0.235, 0.006, 48), '#ead9a4', [0, 0.87, kz - 0.14], [Math.PI / 2, 0, 0]); h.K(ring(0.235, 0.0075, 6, 48), GOLD, [0, 0.87, kz - 0.14]);
  kopfAn(f, h, kz, { haut, dunkel, lippe: '#a8513f', iris: '#3a261d', tilak: 'punkt', senk: 0.7, bart: bartl }, { netz: [52, 40] }); f.hoch = 0.17; return f;
}
export function wolke() { const s = new Sammler(), r = rng(8); for (let i = 0; i < 15; i++) { const a = (i / 15) * 6.28, d = 0.5 + 0.5 * r(); s.K(kugel(14, 9), i % 3 ? '#ece4d2' : '#dfc9bd', [Math.cos(a) * d, -0.14 + r() * 0.1, Math.sin(a) * d * 0.6], undefined, [0.42 + r() * 0.2, 0.2 + r() * 0.1, 0.36]); } return s.fertig(); }

/* ---------- Tiere ---------- */
export function hirsch({ geweih = true, gross = 1.25 } = {}) {
  const f = new Figur(gross), s = new Sammler(), F = (p) => (p.y > 0.93 && Math.abs(p.z) < 0.6 && Math.sin(p.x * 60 + 1) * Math.sin(p.z * 34) > 0.45 ? '#ecd9b0' : p.y < 0.82 && p.y > 0.6 ? '#e2c79a' : '#b9783f'), o = { seg: 14, n: 5, seite: X };
  s.R([[0, 0.95, 0.5, 0.05, 0.08], [0, 0.95, 0.42, 0.13, 0.19], [0, 0.92, 0.1, 0.16, 0.2], [0, 0.94, -0.25, 0.155, 0.19], [0, 0.97, -0.46, 0.1, 0.13], [0, 0.98, -0.52, 0.02, 0.03]], F, o); s.R([[0, 1.0, 0.36, 0.1, 0.14], [0, 1.18, 0.5, 0.07, 0.095], [0, 1.38, 0.56, 0.05, 0.065], [0, 1.44, 0.57, 0.04, 0.045]], '#b9783f', o);
  for (const a of [-1, 1]) { s.R([[a * 0.08, 0.9, 0.36, 0.05, 0.08], [a * 0.085, 0.52, 0.36, 0.03, 0.034], [a * 0.085, 0.26, 0.345, 0.02, 0.022], [a * 0.085, 0.03, 0.36, 0.024, 0.028]], (p) => (p.y < 0.07 ? '#3d2c26' : '#b9783f'), { ...o, seg: 8, n: 3 }); s.R([[a * 0.08, 0.95, -0.36, 0.07, 0.12], [a * 0.09, 0.62, -0.36, 0.045, 0.06], [a * 0.09, 0.4, -0.46, 0.022, 0.028], [a * 0.09, 0.03, -0.4, 0.024, 0.028]], (p) => (p.y < 0.07 ? '#3d2c26' : '#b9783f'), { ...o, seg: 8, n: 3 }); }
  s.K(kugel(8, 6), '#ecd9b0', [0, 1.0, -0.55], [0.5, 0, 0], [0.035, 0.09, 0.03]); f.haenge(f.k, s.fertig(), [0, 2, 0]);
  const h = new Sammler(); h.R([[0, 0.02, -0.06, 0.05, 0.055], [0, 0.05, 0.03, 0.062, 0.07], [0, 0.02, 0.13, 0.045, 0.05], [0, -0.03, 0.24, 0.03, 0.032], [0, -0.035, 0.265, 0.014, 0.014]], (p) => (p.y < -0.02 ? '#e2c79a' : '#b9783f'), o); h.K(kugel(7, 5), '#2c201e', [0, -0.022, 0.262], undefined, [0.02, 0.014, 0.012]);
  for (const a of [-1, 1]) { h.K(kugel(9, 7), '#241a16', [a * 0.052, 0.062, 0.085], undefined, [0.012, 0.018, 0.024]); h.K(kugel(9, 6), '#c98f5a', [a * 0.12, 0.09, -0.03], [0, 0, a * 0.5], [0.085, 0.034, 0.02]); if (geweih) h.R([[a * 0.03, 0.1, 0.0, 0.014, 0.014], [a * 0.07, 0.24, -0.06, 0.012, 0.012], [a * 0.05, 0.4, -0.04, 0.01, 0.01], [a * 0.09, 0.56, -0.1, 0.002, 0.002]], (p) => (Math.sin(p.y * 130) > 0.3 ? '#5b4636' : '#3d2c26'), { seg: 7, n: 5 }); }
  f.kopf = new THREE.Group(); f.kopf.position.set(0, 1.42, 0.56); f.haenge(f.kopf, h.fertig(), [0, 2, 0]); f.k.add(f.kopf); f.hoch = 0; return f;
}
function schwan() { const f = new Figur(1), s = new Sammler(), W = '#f0e9d8', o = { seg: 14, n: 5, seite: X }; s.R([[0, 0.5, -0.55, 0.02, 0.02], [0, 0.42, -0.3, 0.16, 0.12], [0, 0.36, 0, 0.23, 0.2], [0, 0.38, 0.25, 0.16, 0.16], [0, 0.55, 0.38, 0.06, 0.07], [0, 0.8, 0.34, 0.045, 0.045], [0, 0.98, 0.38, 0.042, 0.042], [0, 1.0, 0.48, 0.045, 0.045]], W, o); s.K(new THREE.ConeGeometry(0.03, 0.15, 7), '#c9782c', [0, 0.98, 0.58], [1.7, 0, 0]); for (const a of [-1, 1]) { s.K(kugel(14, 8), '#ddd2ba', [a * 0.19, 0.46, -0.1], [0.25, a * 0.1, 0], [0.05, 0.16, 0.34]); s.K(kugel(6, 4), '#241a16', [a * 0.04, 1.02, 0.49], undefined, [0.01, 0.012, 0.012]); s.R([[a * 0.08, 0.2, 0.05, 0.02, 0.02], [a * 0.08, 0.02, 0.06, 0.018, 0.018]], '#c9782c', { seg: 6, n: 1, seite: X }); s.K(kugel(7, 4), '#c9782c', [a * 0.08, 0.01, 0.11], undefined, [0.06, 0.014, 0.08]); } f.haenge(f.k, s.fertig(), [0, 2, 0]); return f; }
function hase() { const f = new Figur(1), s = new Sammler(), B = '#b59c7c'; s.K(kugel(16, 11), B, [0, 0.26, -0.1], [0.3, 0, 0], [0.19, 0.24, 0.27]); s.K(kugel(14, 10), B, [0, 0.52, 0.14], undefined, [0.115, 0.115, 0.14]); s.K(kugel(8, 6), '#efe6d2', [0, 0.3, -0.38], undefined, [0.07, 0.07, 0.06]); for (const a of [-1, 1]) { s.R([[a * 0.045, 0.6, 0.08, 0.035, 0.02], [a * 0.07, 0.8, 0.03, 0.042, 0.018], [a * 0.075, 0.96, 0, 0.004, 0.004]], '#c7ae8e', { seg: 8, n: 4, seite: X }); s.K(kugel(7, 5), '#241a16', [a * 0.09, 0.55, 0.2], undefined, [0.016, 0.024, 0.02]); s.R([[a * 0.08, 0.3, 0.1, 0.05, 0.05], [a * 0.08, 0.04, 0.16, 0.035, 0.035]], B, { seg: 8, n: 2, seite: X }); s.K(kugel(9, 6), B, [a * 0.13, 0.06, 0.06], undefined, [0.06, 0.05, 0.16]); } s.K(kugel(6, 4), '#8a4a48', [0, 0.52, 0.275], undefined, [0.018, 0.014, 0.012]); f.haenge(f.k, s.fertig(), [0, 2, 0]); return f; }
function affe() { const f = new Figur(1), s = new Sammler(), B = '#8f6a48', H = '#d3a688'; s.R([[0, 0.08, 0, 0.17, 0.16], [0, 0.3, 0.02, 0.18, 0.17], [0, 0.52, 0, 0.14, 0.12], [0, 0.6, 0, 0.06, 0.06]], B, { seg: 14, n: 4, seite: X }); s.K(kugel(14, 10), B, [0, 0.74, 0.02], undefined, [0.15, 0.155, 0.14]); s.K(kugel(12, 8), H, [0, 0.72, 0.11], undefined, [0.1, 0.105, 0.07]); s.K(kugel(10, 6), H, [0, 0.67, 0.15], undefined, [0.065, 0.045, 0.05]); for (const a of [-1, 1]) { s.K(kugel(8, 6), H, [a * 0.155, 0.75, 0], undefined, [0.035, 0.05, 0.02]); s.K(kugel(6, 5), '#241a16', [a * 0.038, 0.755, 0.172], undefined, [0.015, 0.018, 0.012]); s.R([[a * 0.13, 0.52, 0, 0.055, 0.055], [a * 0.24, 0.34, 0.1, 0.04, 0.04], [a * 0.06, 0.38, 0.24, 0.03, 0.03]], B, { seg: 8, n: 4 }); s.R([[a * 0.1, 0.1, 0.05, 0.07, 0.07], [a * 0.24, 0.24, 0.18, 0.055, 0.055], [a * 0.16, 0.03, 0.26, 0.035, 0.035]], B, { seg: 8, n: 4 }); } s.K(kugel(10, 8), '#c9782c', [0, 0.42, 0.28], undefined, [0.06, 0.065, 0.06]); s.R([[0, 0.08, -0.14, 0.03, 0.03], [0.25, 0.06, -0.2, 0.026, 0.026], [0.36, 0.3, -0.12, 0.022, 0.022], [0.26, 0.42, -0.1, 0.006, 0.006]], B, { seg: 7, n: 5 }); f.haenge(f.k, s.fertig(), [0, 2, 0]); return f; }

// Gestalten früherer Leben, wie in den Jatakas: [Figur, Bildhöhe, Mitte, Drehung]
export const LEBEN = [
  () => [hirsch({ gross: 1 }), 2.3, 1.0, 1.1], () => [schwan(), 1.45, 0.55, 1.0], () => [gottheit({ gross: 1, tuch: '#a23a2c', haut: '#c99a70', schal: '#3f6d57' }), 1.6, 0.5, 0.5], () => [elefant(), 4.9, 1.95, 0.75], () => [hase(), 1.25, 0.47, 0.75],
  () => [ross(), 3.9, 1.75, 0.95], () => [weiser({ gross: 1, fein: false, haarf: '#d9d3c4', bartl: 0.25 }), 1.75, 0.68, 0.4], () => [affe(), 1.2, 0.48, 0.35], () => [bueffel(), 3.9, 0.35, 0.8], () => [parvati({ schlicht: true, ROCK: '#c77a35', CHOLI: '#7a2f3f', TUCH: '#ece0c2' }), 3.3, 0.95, -0.4],
];
