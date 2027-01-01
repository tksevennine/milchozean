// Krishna und Arjuna: ausgearbeitete Figuren mit gemaltem Gesicht. Blick nach +z, Maße in Metern, Ursprung in der Sitzfläche.
import { LEICHT } from './geraet.js';
import * as THREE from 'three';
import { V, dreh, farbe, kontur } from './geo.js';
import { malfarbe, tusche, bild } from './paint.js';
import { Sammler, lage, kugel, ring, rohr, WIND } from './form.js';

const G = (x, m, s) => Math.exp(-(((x - m) / s) ** 2));
const GOLD = '#c79d49', GOLD2 = '#d9b768';

// Kopf: verformte Kugel mit Nase, Lippen, Kinn; das Gesicht wird von vorn aufgemalt
export function kopfnetz(a = 72, b = 56) {
  const g = new THREE.SphereGeometry(1, a, b), p = g.attributes.position, uv = g.attributes.uv, v = V();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i); const { x, y, z } = v, vorn = Math.max(0, z);
    let X = x * 0.076, Y = y * 0.114, Z = z * (z > 0 ? 0.088 : 0.098);
    const u = Math.max(0, -y); X *= 1 - 0.36 * u ** 1.6; Z *= 1 - (z > 0 ? 0.06 : 0.42) * u ** 1.5; // Kiefer
    const m = G(x, 0, 0.13), ny = y;
    // gerader Nasenrücken, feine Spitze
    const ruecken = ny > -0.2 ? Math.max(0, 1 - (ny + 0.2) / 0.55) : Math.max(0, 1 - (-0.2 - ny) / 0.09);
    Z += vorn * m * 0.029 * ruecken ** 0.85 + vorn * 0.006 * (G(x, 0.13, 0.07) + G(x, -0.13, 0.07)) * G(ny, -0.21, 0.07);
    Z -= vorn * 0.007 * (G(x, 0.4, 0.2) + G(x, -0.4, 0.2)) * G(ny, 0.1, 0.13); // Augenhöhlen
    Z += vorn * 0.005 * (G(x, 0.36, 0.26) + G(x, -0.36, 0.26)) * G(ny, 0.27, 0.07); // Brauen
    Z += vorn * 0.0085 * G(x, 0, 0.2) * (G(ny, -0.395, 0.045) + 1.1 * G(ny, -0.5, 0.055)); // Lippen
    Z += vorn * 0.011 * G(x, 0, 0.24) * G(ny, -0.8, 0.14); // Kinn
    Z += vorn * 0.004 * (G(x, 0.5, 0.2) + G(x, -0.5, 0.2)) * G(ny, -0.22, 0.2); // Wangen
    p.setXYZ(i, X, Y, Z); uv.setXY(i, 0.5 + X / 0.18, 0.5 + Y / 0.25);
  }
  g.computeVertexNormals(); farbe(g, '#fff'); return kontur(g);
}

export function gesicht({ haut, dunkel, lippe, iris, bart, tilak, senk = 0, braue = '#241815' }) {
  const c = document.createElement('canvas'), S = LEICHT ? 512 : 1024; c.width = c.height = S; const g = c.getContext('2d');
  // Einheit Meter, Ursprung Kopfmitte
  g.fillStyle = haut; g.fillRect(0, 0, S, S); g.translate(S / 2, S / 2); g.scale(S / 0.18, -S / 0.25); g.lineCap = g.lineJoin = 'round';
  const fleck = (x, y, r, f, a) => { const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, f); q.addColorStop(1, f.length > 7 ? f.slice(0, 7) + '00' : f + '00'); g.globalAlpha = a; g.fillStyle = q; g.fillRect(x - r, y - r, 2 * r, 2 * r); g.globalAlpha = 1; };
  const zug = (pts, w, f) => { g.beginPath(); g.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 4) g.quadraticCurveTo(pts[i], pts[i + 1], pts[i + 2], pts[i + 3]); g.lineWidth = w; g.strokeStyle = f; g.stroke(); };
  for (const s of [-1, 1]) {
    fleck(s * 0.034, -0.03, 0.026, '#b8553f', 0.22); fleck(s * 0.03, 0.015, 0.024, dunkel, 0.35); fleck(s * 0.062, -0.05, 0.03, dunkel, 0.4);
    // lange Lotusaugen
    g.save(); g.translate(s * 0.0305, 0.0105); g.scale(s, 1); g.rotate(0.06);
    const oben = 0.0088 * (1 - senk * 0.45), auge = () => { g.beginPath(); g.moveTo(-0.0165, -0.0022); g.quadraticCurveTo(-0.004, oben * 1.75, 0.021, 0.0012); g.quadraticCurveTo(0.004, -0.0115, -0.0165, -0.0022); };
    auge(); g.fillStyle = '#f1e8d3'; g.fill(); g.save(); auge(); g.clip();
    const iy = 0.0002 - senk * 0.0035; g.beginPath(); g.arc(0.0012, iy, 0.0068, 0, 7); g.fillStyle = iris; g.fill(); g.beginPath(); g.arc(0.0012, iy, 0.0036, 0, 7); g.fillStyle = '#17110f'; g.fill(); g.beginPath(); g.arc(0.0034, iy + 0.0024, 0.0013, 0, 7); g.fillStyle = '#f7f0df'; g.fill();
    fleck(0.001, 0.0095, 0.011, '#4a2f26', 0.5); g.restore();
    zug([-0.0168, -0.0026, -0.004, oben * 1.8, 0.0215, 0.0015, 0.025, 0.0028, 0.0275, 0.0052], 0.0021, '#1b1311'); // Lidstrich
    zug([-0.0165, -0.0024, 0.004, -0.0118, 0.021, 0.0012], 0.0009, '#3a251e'); zug([-0.012, oben + 0.0042, 0.002, oben * 1.55 + 0.0052, 0.02, 0.0072], 0.0009, dunkel);
    zug([-0.0165, 0.0165, -0.001, 0.0268, 0.0145, 0.0205, 0.021, 0.0175, 0.0262, 0.0128], 0.0031, braue); g.restore(); // Braue
    zug([s * 0.0085, 0.012, s * 0.0052, -0.002, s * 0.0062, -0.014], 0.0011, dunkel); // Nasenrücken
    zug([s * 0.0118, -0.0195, s * 0.0135, -0.0265, s * 0.0082, -0.0268], 0.0012, dunkel); g.beginPath(); g.ellipse(s * 0.0053, -0.0282, 0.0026, 0.0011, 0, 0, 7); g.fillStyle = '#4a2a22'; g.fill();
  }
  // Mund mit leisem Lächeln
  g.beginPath(); g.moveTo(-0.0175, -0.0478); g.quadraticCurveTo(-0.006, -0.041, 0, -0.0445); g.quadraticCurveTo(0.006, -0.041, 0.0175, -0.0478); g.quadraticCurveTo(0, -0.0645, -0.0175, -0.0478); g.fillStyle = lippe; g.fill();
  zug([-0.0192, -0.0466, -0.009, -0.0515, 0, -0.0493, 0.009, -0.0515, 0.0192, -0.0466], 0.0011, '#5a221c'); fleck(0, -0.0665, 0.009, dunkel, 0.45); fleck(0, -0.0555, 0.006, '#f3d3b8', 0.3);
  if (bart) { for (const s of [-1, 1]) zug([s * 0.0015, -0.0385, s * 0.012, -0.0365, s * 0.021, -0.0415, s * 0.026, -0.0395, s * 0.028, -0.035], 0.0032, '#241815'); }
  if (tilak === 'vishnu') { for (const s of [-1, 1]) zug([0, 0.0235, s * 0.0062, 0.026, s * 0.0068, 0.058], 0.0022, '#e6cf86'); zug([0, 0.03, 0, 0.04, 0, 0.056], 0.0022, '#a8402f'); }
  else if (tilak === 'shiva') { for (const y of [0.034, 0.042, 0.05]) zug([-0.03, y - 0.002, 0, y + 0.004, 0.03, y - 0.002], 0.003, '#eee6d2'); // Aschestreifen und drittes Auge
    g.beginPath(); g.ellipse(0, 0.043, 0.0052, 0.0125, 0, 0, 7); g.fillStyle = '#f1e8d3'; g.fill(); g.lineWidth = 0.0013; g.strokeStyle = '#3a251e'; g.stroke(); g.beginPath(); g.arc(0, 0.043, 0.0036, 0, 7); g.fillStyle = '#7a2f22'; g.fill(); }
  else if (tilak === 'punkt') { g.beginPath(); g.arc(0, 0.033, 0.0052, 0, 7); g.fillStyle = '#a8301f'; g.fill(); }
  else if (tilak === 'urna') { g.beginPath(); g.arc(0, 0.031, 0.0042, 0, 7); g.fillStyle = '#f3e2b4'; g.fill(); g.lineWidth = 0.0009; g.strokeStyle = dunkel; g.stroke(); }
  else zug([0, 0.028, 0, 0.038, 0, 0.05], 0.0036, '#a8402f');
  const t = new THREE.CanvasTexture(c); t.anisotropy = 8; return t;
}

export function hand(s, m, haut, { finger = [0.1, 0.1, 0.1, 0.1], daumen = 0.5, gold = GOLD } = {}) {
  // Ursprung Handgelenk, Finger nach +y, Handfläche nach +z; finger: Beugung in rad je Glied
  s.gruppe(m, () => {
    s.R([[0, -0.03, 0, 0.026, 0.02], [0, 0.02, 0, 0.03, 0.019], [0, 0.06, 0.002, 0.04, 0.0165], [0, 0.092, 0.002, 0.037, 0.0135], [0, 0.1, 0.002, 0.02, 0.007]], haut, { seg: 12, n: 3, seite: [1, 0, 0] });
    finger.forEach((b, i) => {
      const x = (i - 1.5) * 0.0185, l = [0.03, 0.034, 0.032, 0.025][i], st = [[x, 0.088, 0.002, 0.0093, 0.0092]]; let a = b * 0.6, y = 0.092, z = 0.002;
      for (let k = 0; k < 3; k++) { y += Math.cos(a) * l * (1 - k * 0.15); z += Math.sin(a) * l * (1 - k * 0.15); st.push([x * (1 + 0.05 * k), y, z, 0.0088 - k * 0.0011, 0.0085 - k * 0.0011]); a += b; }
      st.push([st.at(-1)[0], y + Math.cos(a) * 0.004, z + Math.sin(a) * 0.004, 0.003, 0.003]); s.R(st, haut, { seg: 7, n: 2, seite: [1, 0, 0] });
      if (i === 2) s.K(ring(0.0098, 0.0028, 4, 10), gold, [x, 0.106, 0.004], [Math.PI / 2, 0, 0]);
    });
    s.R([[0.028, 0.025, 0.006, 0.013, 0.013], [0.048, 0.052, 0.012 + daumen * 0.01, 0.0115, 0.0115], [0.053 - daumen * 0.012, 0.08, 0.016 + daumen * 0.02, 0.0095, 0.0095], [0.05 - daumen * 0.03, 0.102, 0.02 + daumen * 0.026, 0.004, 0.004]], haut, { seg: 8, n: 3 });
  });
}
// Lage der Hand: Handgelenk, Fingerrichtung, Handflächenrichtung
export const handlage = (p, fin, fl) => { const y = V(...fin).normalize(), z = V(...fl).addScaledVector(y, -V(...fl).dot(y)).normalize(), x = V().crossVectors(y, z); return new THREE.Matrix4().makeBasis(x, y, z).setPosition(V(...p)); };

export function arm(s, schulter, ell, hg, haut, dick = 1, [GOLD, GOLD2, BAND] = ['#c79d49', '#d9b768', '#8f3226']) {
  const m = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t), vek = V(...ell).sub(V(...schulter));
  s.R([[...m(schulter, ell, -0.2), 0.012, 0.012], [...m(schulter, ell, -0.13), 0.042 * dick, 0.044], [...schulter, 0.061 * dick, 0.063], [...m(schulter, ell, 0.45), 0.05 * dick, 0.052], [...m(schulter, ell, 0.9), 0.038, 0.038], [...m(ell, hg, 0.12), 0.041, 0.041], [...m(ell, hg, 0.4), 0.038, 0.038], [...m(ell, hg, 0.85), 0.026, 0.024], [...hg, 0.025, 0.021]], haut, { seg: 12, n: 4 });
  if (!GOLD) return; // ohne Schmuck
  const q = new THREE.Quaternion().setFromUnitVectors(V(0, 0, 1), vek.normalize()), e = new THREE.Euler().setFromQuaternion(q), p = m(schulter, ell, 0.48);
  s.K(ring(0.053 * dick, 0.009, 5, 18), GOLD, p, [e.x, e.y, e.z]); s.K(ring(0.053 * dick, 0.005, 5, 18), BAND, m(schulter, ell, 0.54), [e.x, e.y, e.z]);
  const q2 = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 0, 1), V(...hg).sub(V(...ell)).normalize()));
  for (const [t, d] of [[0.86, 0.008], [0.93, 0.006]]) s.K(ring(0.0285, d, 5, 16), GOLD2, m(ell, hg, t), [q2.x, q2.y, q2.z]);
}

// Oberkörper bis Hals, sitzend; leicht vorgebeugt über vor
export function rumpf(s, haut, vor) {
  const z = (y) => vor * y * y;
  s.R([[0, 0.02, 0, 0.16, 0.115], [0, 0.12, z(0.12), 0.142, 0.1], [0, 0.23, z(0.23), 0.13, 0.092], [0, 0.35, z(0.35), 0.158, 0.106], [0, 0.45, z(0.45), 0.178, 0.112], [0, 0.525, z(0.52), 0.165, 0.088], [0, 0.565, z(0.56), 0.095, 0.066], [0, 0.6, z(0.6), 0.058, 0.055], [0, 0.67, z(0.65), 0.049, 0.052], [0, 0.71, z(0.68), 0.049, 0.053], [0, 0.76, z(0.7) + 0.004, 0.04, 0.045]], haut, { seg: 22, n: 5, seite: [1, 0, 0] });
  for (const x of [-1, 1]) s.K(kugel(14, 10), haut, [x * 0.068, 0.4, z(0.4) + 0.071], [0.15, x * 0.25, 0], [0.072, 0.056, 0.04]);
  s.K(kugel(6, 4), '#6d4a3c', [0, 0.17, z(0.17) + 0.097], undefined, [0.007, 0.009, 0.004]);
  return z;
}
export const perlen = (s, kurve, n, r, f) => { for (let i = 0; i < n; i++) { const p = kurve.getPointAt(i / (n - 1)); s.K(kugel(7, 5), typeof f === 'function' ? f(i) : f, p.toArray(), undefined, [r, r, r]); } };
// Kette um den Hals, die vorn bis y tief hängt
export const kette = (z, breit, y, aus) => new THREE.CatmullRomCurve3([V(0, 0.6, z(0.6) - 0.062), V(-breit * 0.75, 0.575, z(0.56) - 0.02), V(-breit, 0.5, z(0.5) + aus * 0.82), V(-breit * 0.62, (0.5 + y) / 2 - 0.02, z(0.4) + aus * 1.12), V(0, y, z(y) + aus * 1.14), V(breit * 0.62, (0.5 + y) / 2 - 0.02, z(0.4) + aus * 1.12), V(breit, 0.5, z(0.5) + aus * 0.82), V(breit * 0.75, 0.575, z(0.56) - 0.02)], true);

export function haare(s, z0, lang, zurueck = 0) { // zurueck: Haaransatz höher, Stirn frei
  const h = '#231a1a', y = 0.83;
  s.K(kugel(22, 16), h, [0, y + 0.018, z0 - 0.017 - zurueck], [-0.32, 0, 0], [0.0835, 0.112, 0.101]);
  for (let i = 0; i < lang; i++) {
    const t = (i / (lang - 1)) * 2 - 1, x = t * 0.09, hin = -0.1 + 0.075 * t * t;
    s.R([[x * 0.8, y + 0.03, z0 + hin * 0.75, 0.024, 0.024], [x * 1.05, y - 0.08, z0 + hin, 0.028, 0.026], [x * 1.4 + 0.012 * Math.sin(i * 2), y - 0.16, z0 + hin - 0.03, 0.03, 0.022], [x * 1.6 - 0.012 * Math.sin(i * 2), y - 0.24, z0 + hin - 0.036, 0.025, 0.02], [x * 1.65 + 0.014, y - 0.31 + 0.02 * Math.cos(i * 3), z0 + hin - 0.012, 0.005, 0.005]], h, { seg: 8, n: 4, seite: [1, 0, 0] }, (p) => Math.max(0, y - 0.12 - p.y) * 0.25);
  }
  for (const a of [-1, 1]) s.R([[a * 0.075, y + 0.03, z0 + 0.024, 0.011, 0.014], [a * 0.084, y - 0.04, z0 + 0.03, 0.01, 0.012], [a * 0.08, y - 0.1, z0 + 0.035, 0.008, 0.009], [a * 0.088, y - 0.135, z0 + 0.043, 0.003, 0.003]], h, { seg: 7, n: 4 });
}
export function ohrschmuck(s, z0) { for (const a of [-1, 1]) { s.K(kugel(9, 7), GOLD2, [a * 0.081, 0.795, z0 + 0.004], undefined, [0.01, 0.012, 0.012]); s.K(ring(0.02, 0.0062, 6, 16), GOLD, [a * 0.085, 0.768, z0 + 0.006], [0, 1.25, 0]); s.K(kugel(7, 5), '#a8402f', [a * 0.085, 0.746, z0 + 0.006], undefined, [0.007, 0.01, 0.007]); } }

function figur(teile, kopfteile, kz, farben) {
  const gr = new THREE.Group(), mat = malfarbe({ vert: WIND }), linie = tusche({ vert: WIND, dicke: 0.8 });
  gr.add(bild(teile.fertig(), mat, { linie }));
  const k = bild(kopfnetz(), malfarbe({ uniforms: { uGes: { value: gesicht(farben) } }, frag: { kopf: 'uniform sampler2D uGes;', main: 'c=vO.z>-.01?texture2D(uGes,vUv).rgb:texture2D(uGes,vec2(.5,.97)).rgb; randK=.22;' } }), { linie: tusche({ dicke: 0.7 }) });
  // Kopf mit Haar und Krone dreht sich um den Hals
  const kopf = new THREE.Group(), geo = kopfteile.fertig(); geo.translate(0, -0.7, -kz); kopf.position.set(0, 0.632, kz); k.position.y = 0.125;
  kopf.add(k, bild(geo, mat, { linie })); gr.add(kopf); gr.userData.kopf = kopf; return gr;
}

const FEDER = (s, p, rz, gr = 1) => s.gruppe(lage(p, [-0.12, 0, rz], gr), () => { // Pfauenfeder
  s.R([[0, 0, 0, 0.004, 0.004], [0, 0.1, 0, 0.004, 0.004]], '#8c7a3e', { seg: 5, n: 1, seite: [1, 0, 0] });
  const o = (y, a, b, f, z) => { for (const v of [1, -1]) s.K(kugel(16, 8), f, [0, y, v * z], undefined, [a, b, 0.004]); };
  for (let i = -5; i <= 5; i++) s.R([[0, 0.09, 0, 0.004, 0.003], [Math.sin(i * 0.3) * 0.05, 0.13 + Math.cos(i * 0.3) * 0.045, 0, 0.0085, 0.003], [Math.sin(i * 0.3) * 0.078, 0.14 + Math.cos(i * 0.3) * 0.088, 0, 0.002, 0.002]], i % 2 ? '#5f7d43' : '#7d8f4a', { seg: 5, n: 2, seite: [1, 0, 0] });
  o(0.15, 0.047, 0.057, '#4f7a4c', 0.002); o(0.146, 0.034, 0.041, '#b58f3e', 0.005); o(0.143, 0.025, 0.03, '#3f8486', 0.008); o(0.139, 0.0155, 0.018, '#22335e', 0.011);
});

export function krishna() {
  const s = new Sammler(), h = new Sammler(), haut = '#6f92ad', gelb = '#d9a93f', saum = '#a8402f', z = rumpf(s, haut, 0.05), kz = z(0.7) + 0.02;
  // steht, das gelbe Gewand (Pitambara) fällt in weiten Falten; Sohlen bei y = -0.9
  s.R([[0, -0.1, -0.005, 0.185, 0.135], [0, -0.02, -0.01, 0.188, 0.142], [0, 0.06, 0, 0.172, 0.128], [0, 0.115, 0.004, 0.152, 0.11], [0, 0.13, 0.004, 0.14, 0.1]], gelb, { seg: 22, n: 4, seite: [1, 0, 0] });
  const falten = (g, tief) => { const p = g.attributes.position, n = g.attributes.normal; for (let i = 0; i < p.count; i++) { const k = Math.sin(p.getY(i) * 74 + p.getX(i) * 6) * tief; p.setXYZ(i, p.getX(i) + n.getX(i) * k, p.getY(i), p.getZ(i) + n.getZ(i) * k); } g.computeVertexNormals(); return g; };
  s.K(falten(rohr([[-0.08, 0, 0, 0.105, 0.125], [-0.095, -0.2, 0.025, 0.112, 0.125], [-0.105, -0.43, 0.05, 0.097, 0.105], [-0.115, -0.6, 0.02, 0.1, 0.105], [-0.12, -0.76, 0.005, 0.092, 0.095], [-0.12, -0.8, 0.005, 0.07, 0.075]], { seg: 30, n: 12, seite: [1, 0, 0] }), 0.0018), (p) => (Math.sin(p.y * 74) > 0.8 ? '#b98229' : gelb));
  s.K(falten(rohr([[0.08, 0, 0, 0.105, 0.125], [0.09, -0.2, 0.01, 0.112, 0.125], [0.095, -0.43, 0.015, 0.097, 0.105], [0.1, -0.6, -0.01, 0.1, 0.105], [0.105, -0.76, -0.02, 0.092, 0.095], [0.105, -0.8, -0.02, 0.07, 0.075]], { seg: 30, n: 12, seite: [1, 0, 0] }), 0.0018), (p) => (Math.sin(p.y * 74) > 0.8 ? '#b98229' : gelb));
  for (const [x, zz] of [[-0.12, 0.005], [0.105, -0.02]]) { s.K(ring(0.088, 0.009, 5, 22), saum, [x, -0.775, zz], [Math.PI / 2, 0, 0]); s.R([[x, -0.74, zz, 0.045, 0.048], [x, -0.83, zz - 0.004, 0.031, 0.035], [x, -0.875, zz, 0.031, 0.037]], haut, { seg: 10, n: 3, seite: [1, 0, 0] }); }
  const fuss = (m) => s.gruppe(m, () => { s.R([[0, 0.02, -0.045, 0.027, 0.03], [0, 0.03, 0, 0.034, 0.036], [0, 0.016, 0.07, 0.04, 0.026], [0, 0.008, 0.13, 0.038, 0.017], [0, 0.006, 0.155, 0.022, 0.009]], haut, { seg: 10, n: 3, seite: [1, 0, 0] }); for (let i = 0; i < 5; i++) s.K(kugel(7, 5), haut, [(i - 2) * 0.0155, 0.006, 0.152 - Math.abs(i - 1) * 0.005], undefined, [0.0085, 0.0085, 0.016]); s.K(ring(0.037, 0.007, 5, 16), GOLD, [0, 0.055, 0], [Math.PI / 2, 0, 0]); });
  fuss(lage([-0.12, -0.9, 0.01], [0, -0.35, 0])); fuss(lage([0.105, -0.9, -0.015], [0, 0.3, 0]));
  // Faltenbahn vorn, rote Schärpe mit Goldsaum
  for (let i = 0; i < 7; i++) s.R([[-0.018 + i * 0.006, 0.12, 0.112, 0.01, 0.008], [-0.036 + i * 0.012, -0.05, 0.142, 0.013, 0.01], [-0.054 + i * 0.018, -0.36, 0.158, 0.015, 0.011], [-0.066 + i * 0.022, -0.66 - 0.018 * (3 - Math.abs(i - 3)), 0.128, 0.013, 0.007]], i % 2 ? '#e5bd5e' : '#c48f33', { seg: 7, n: 4, seite: [1, 0, 0] }, (p) => Math.max(0, -0.25 - p.y) * 0.05);
  s.R([[0.09, 0.115, 0.105, 0.022, 0.009], [0.115, -0.05, 0.142, 0.034, 0.009], [0.13, -0.28, 0.146, 0.042, 0.007], [0.135, -0.45, 0.135, 0.046, 0.006]], (p) => (p.y < -0.41 ? GOLD : saum), { seg: 8, n: 7, seite: [1, 0, 0] }, (p) => Math.max(0, -p.y) * 0.1);
  s.R([[-0.15, 0.09, 0.03, 0.035, 0.014], [-0.09, 0.055, 0.115, 0.036, 0.014], [0.02, 0.045, 0.14, 0.036, 0.014], [0.12, 0.075, 0.09, 0.036, 0.014], [0.16, 0.1, 0.02, 0.034, 0.013]], saum, { seg: 8, n: 4, seite: [0, 1, 0] });
  s.K(ring(0.15, 0.013, 6, 28), GOLD, [0, 0.128, 0.004], [Math.PI / 2, 0, 0], [1, 0.74, 1]); s.K(dreh([[0, 0], [0.028, 0.005], [0.02, 0.014], [0, 0.02]], 10), GOLD2, [0, 0.128, 0.115], [Math.PI / 2, 0, 0]);
  // rechte Hand lehrend erhoben, linke hält die Zügel
  arm(s, [-0.185, 0.505, z(0.5)], [-0.3, 0.27, 0.03], [-0.385, 0.495, 0.11], haut); hand(s, handlage([-0.385, 0.495, 0.11], [-0.08, 1, 0.1], [0.1, 0, 1]), haut, { finger: [1.35, 1.3, 1.25, 0.03], daumen: 1.5 });
  arm(s, [0.185, 0.505, z(0.5)], [0.285, 0.26, -0.02], [0.27, 0.2, 0.22], haut); hand(s, handlage([0.27, 0.2, 0.22], [-0.05, 0.15, 1], [-1, 0, 0]), haut, { finger: [1.25, 1.25, 1.25, 1.25], daumen: 1.2 });
  // Schmuck, Waldblumenkranz
  s.K(ring(0.075, 0.011, 6, 24), GOLD, [0, 0.572, z(0.56) + 0.008], [1.25, 0, 0], [1.05, 1, 1]); s.K(dreh([[0, 0], [0.02, 0.004], [0.012, 0.012], [0, 0.016]], 10), '#a8402f', [0, 0.502, z(0.5) + 0.1], [Math.PI / 2 - 0.3, 0, 0]);
  perlen(s, kette(z, 0.1, 0.46, 0.104), 40, 0.0072, '#efe4c6');
  perlen(s, kette(z, 0.142, 0.15, 0.112), 62, 0.0155, (i) => ['#e9ddc0', '#c65f48', '#e2b84f', '#6f8449', '#e9ddc0', '#d98a76'][i % 6]);
  // roter Schal, weht nach hinten
  s.R([[0.2, 0.36, 0.09, 0.03, 0.01], [0.215, 0.5, 0.03, 0.036, 0.012], [0.16, 0.57, -0.055, 0.036, 0.012], [0, 0.545, -0.12, 0.04, 0.012], [-0.16, 0.57, -0.055, 0.036, 0.012], [-0.225, 0.5, 0.0, 0.034, 0.012], [-0.27, 0.38, -0.08, 0.04, 0.01], [-0.32, 0.2, -0.18, 0.05, 0.008], [-0.38, 0.07, -0.36, 0.06, 0.007], [-0.45, 0.03, -0.52, 0.045, 0.006], [-0.49, 0.02, -0.6, 0.006, 0.004]], '#b04a35', { seg: 8, n: 5, seite: [0, 0.5, 1] }, (p) => Math.max(0, -p.x - 0.26) * 1.8);
  haare(h, kz, 9); ohrschmuck(h, kz);
  // Krone mit Pfauenfeder
  h.K(dreh([[0.083, 0], [0.09, 0.012], [0.085, 0.024], [0.09, 0.036], [0.078, 0.06], [0.083, 0.072], [0.056, 0.125], [0.06, 0.134], [0.03, 0.18], [0.034, 0.19], [0, 0.225]], 24), (p) => (p.y > 0.055 && p.y < 0.07 ? '#a8402f' : GOLD), [0, 0.885, kz - 0.012], [-0.14, 0, 0], [0.98, 0.85, 1.1]);
  for (let i = -2; i <= 2; i++) h.K(dreh([[0.02, 0], [0.024, 0.02], [0.014, 0.045], [0, 0.07]], 8), GOLD2, [i * 0.031, 0.902 - Math.abs(i) * 0.001, kz + 0.082 - i * i * 0.0068], [-0.12, i * 0.35, -i * 0.06], [1, i === 0 ? 1.35 : 1, 0.45]);
  h.K(kugel(9, 7), '#a8402f', [0, 0.922, kz + 0.092], undefined, [0.009, 0.013, 0.006]);
  FEDER(h, [0.035, 0.97, kz + 0.04], -0.32, 1.05); FEDER(h, [0.01, 0.985, kz + 0.035], 0.02, 1.15); FEDER(h, [-0.015, 0.97, kz + 0.04], 0.36, 1.0);
  // zarter Nimbus
  h.K(new THREE.CylinderGeometry(0.235, 0.235, 0.006, 48), '#e0cf94', [0, 0.87, kz - 0.125], [Math.PI / 2, 0, 0]); h.K(ring(0.235, 0.0075, 6, 48), GOLD, [0, 0.87, kz - 0.125]); h.K(ring(0.212, 0.003, 5, 48), '#b98d3c', [0, 0.87, kz - 0.121]);
  return figur(s, h, kz, { haut: '#7497b1', dunkel: '#47657f', lippe: '#a4574c', iris: '#4a2f22', tilak: 'vishnu', senk: 0.15 });
}

export function arjuna() {
  const s = new Sammler(), h = new Sammler(), haut = '#c99a72', tuch = '#e4d6b4', saum = '#8f3226', z = rumpf(s, haut, 0.16), kz = z(0.7) + 0.02;
  // sitzt mit untergeschlagenen Beinen
  s.R([[0, -0.03, -0.02, 0.19, 0.15], [0, 0.06, 0, 0.19, 0.138], [0, 0.115, 0.004, 0.16, 0.118], [0, 0.13, 0.004, 0.142, 0.1]], tuch, { seg: 20, n: 4, seite: [1, 0, 0] });
  for (const a of [-1, 1]) {
    s.R([[a * 0.07, 0.04, 0.02, 0.09, 0.1], [a * 0.2, 0.06, 0.17, 0.1, 0.1], [a * 0.33, 0.055, 0.29, 0.085, 0.082], [a * 0.29, 0.03, 0.385, 0.068, 0.066], [a * 0.14, 0.02 + (a > 0 ? 0.035 : 0), 0.4, 0.058, 0.055], [a * 0.0, 0.015 + (a > 0 ? 0.045 : 0), 0.385, 0.048, 0.045]], tuch, { seg: 14, n: 5, seite: [0, 1, 0] });
    s.gruppe(lage([-a * 0.03, 0.02 + (a > 0 ? 0.045 : 0), 0.385], [0, -a * 1.35, a * 0.9]), () => { s.R([[0, 0.02, -0.045, 0.027, 0.03], [0, 0.03, 0, 0.034, 0.036], [0, 0.016, 0.07, 0.04, 0.026], [0, 0.008, 0.13, 0.038, 0.017], [0, 0.006, 0.155, 0.022, 0.009]], haut, { seg: 10, n: 3, seite: [1, 0, 0] }); s.K(ring(0.037, 0.007, 5, 16), GOLD, [0, 0.058, 0], [Math.PI / 2, 0, 0]); });
  }
  for (let i = 0; i < 7; i++) s.R([[-0.036 + i * 0.012, 0.11, 0.09, 0.012, 0.012], [-0.06 + i * 0.02, 0.07, 0.24, 0.015, 0.014], [-0.09 + i * 0.03, 0.03, 0.42, 0.017, 0.012], [-0.1 + i * 0.034, -0.05, 0.47, 0.015, 0.008]], i % 2 ? '#efe3c6' : '#cdbb92', { seg: 7, n: 4, seite: [1, 0, 0] });
  s.K(ring(0.152, 0.016, 6, 28), saum, [0, 0.13, 0.004], [Math.PI / 2, 0, 0], [1, 0.75, 1]); s.K(ring(0.153, 0.006, 6, 28), GOLD, [0, 0.147, 0.004], [Math.PI / 2, 0, 0], [0.98, 0.73, 1]);
  // Brustschmuck eines Kriegers: gekreuzte Goldbänder, breiter Halskragen
  for (const a of [-1, 1]) s.R([[a * 0.13, 0.53, z(0.53) + 0.055, 0.013, 0.005], [a * 0.08, 0.43, z(0.43) + 0.115, 0.013, 0.005], [0, 0.32, z(0.32) + 0.108, 0.013, 0.005], [-a * 0.09, 0.21, z(0.21) + 0.077, 0.013, 0.005], [-a * 0.135, 0.15, 0.02, 0.013, 0.005]], '#8f3226', { seg: 8, n: 5, seite: [0.7, a * 0.7, 0] });
  s.K(dreh([[0, 0], [0.034, 0.004], [0.03, 0.014], [0.012, 0.02], [0, 0.024]], 14), GOLD2, [0, 0.325, z(0.32) + 0.104], [Math.PI / 2, 0, 0]);
  s.K(ring(0.076, 0.012, 6, 24), GOLD, [0, 0.572, z(0.56) + 0.008], [1.25, 0, 0], [1.05, 1, 1]); s.K(ring(0.094, 0.009, 6, 28), '#a8402f', [0, 0.555, z(0.55) + 0.016], [1.12, 0, 0], [1.08, 1, 1]); s.K(ring(0.11, 0.009, 6, 28), GOLD2, [0, 0.54, z(0.53) + 0.022], [1.05, 0, 0], [1.1, 1, 1]);
  perlen(s, kette(z, 0.115, 0.38, 0.11), 46, 0.007, '#efe4c6');
  // Hände vor der Brust zusammengelegt (Anjali)
  const hy = 0.4, hz = 0.235;
  for (const a of [-1, 1]) { arm(s, [a * 0.187, 0.505, z(0.5)], [a * 0.265, 0.245, 0.09], [a * 0.03, hy, hz], haut, 1.1); hand(s, handlage([a * 0.021, hy, hz], [0, 1, 0.25], [-a, 0, 0]), haut, { finger: [0.03, 0.03, 0.03, 0.03], daumen: 0.2 }); }
  s.R([[0.13, 0.4, 0.13, 0.006, 0.005], [0.15, 0.5, 0.1, 0.032, 0.01], [0.13, 0.575, 0.02, 0.036, 0.012], [0.07, 0.575, -0.06, 0.036, 0.012], [0, 0.54, -0.085, 0.04, 0.012], [-0.08, 0.5, -0.1, 0.04, 0.012], [-0.17, 0.36, -0.14, 0.045, 0.01], [-0.25, 0.2, -0.22, 0.05, 0.008], [-0.34, 0.1, -0.36, 0.05, 0.006], [-0.4, 0.07, -0.44, 0.006, 0.004]], '#4f7079', { seg: 8, n: 5, seite: [0, 0.5, 1] }, (p) => Math.max(0, -p.x - 0.26) * 1.6);
  haare(h, kz, 9); ohrschmuck(h, kz);
  h.K(dreh([[0.083, 0], [0.091, 0.012], [0.085, 0.024], [0.091, 0.038], [0.086, 0.07], [0.07, 0.105], [0.074, 0.116], [0.045, 0.15], [0.02, 0.17], [0.024, 0.18], [0, 0.215]], 24), GOLD, [0, 0.885, kz - 0.012], [-0.14, 0, 0], [0.98, 0.9, 1.1]);
  for (let i = -3; i <= 3; i++) h.K(dreh([[0.016, 0], [0.02, 0.018], [0.012, 0.04], [0, 0.062]], 8), i % 2 ? '#a8402f' : GOLD2, [i * 0.024, 0.902, kz + 0.083 - i * i * 0.0045], [-0.12, i * 0.27, -i * 0.05], [1, i === 0 ? 1.4 : 1, 0.45]);
  return figur(s, h, kz, { haut: '#cd9f78', dunkel: '#94654a', lippe: '#a4513f', iris: '#3a261d', bart: true, senk: 0.8 });
}
