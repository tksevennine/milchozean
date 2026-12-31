// Arjunas goldener Streitwagen mit vier weißen Pferden und dem Hanuman-Banner. Fahrtrichtung +x, Maße in Metern
import * as THREE from 'three';
import { V, dreh } from './geo.js';
import { malfarbe, tusche, bild } from './paint.js';
import { Sammler, lage, kugel, ring, rohr, WIND } from './form.js';
import { pferd } from './tiere.js';
import { krishna, arjuna } from './menschen.js';

const G = '#c99c43', G2 = '#dcb964', G3 = '#a87a34', ROT = '#96352a';
export const DECK = 1.02;

export function rad(s, x, z, r, fein = true, gold = G) {
  const a = z > 0 ? 1 : -1;
  s.K(ring(r, 0.055, fein ? 8 : 4, fein ? 44 : 14), gold, [x, r + 0.05, z]);
  s.K(ring(r + 0.045, 0.022, 4, fein ? 44 : 14), '#4a3526', [x, r + 0.05, z], undefined, [1, 1, 2.6]);
  if (fein) { s.K(ring(r * 0.86, 0.022, 6, 40), G2, [x, r + 0.05, z]); s.K(ring(r * 0.36, 0.026, 6, 28), G2, [x, r + 0.05, z]); }
  const n = fein ? 12 : 6;
  for (let i = 0; i < n; i++) {
    const w = (i / n) * Math.PI * 2;
    s.gruppe(lage([x, r + 0.05, z], [0, 0, w]), () => {
      if (!fein) return s.K(new THREE.BoxGeometry(0.05, r, 0.04), gold, [0, r / 2, 0]);
      s.K(dreh([[0.02, 0.1], [0.045, 0.2], [0.022, 0.3], [0.028, 0.5], [0.05, 0.62], [0.024, 0.72], [0.034, r - 0.03]], 8), i % 2 ? G : G2);
      s.K(kugel(7, 5), i % 2 ? ROT : G2, [Math.sin(0.26) * r * 0.93, Math.cos(0.26) * r * 0.93, a * 0.035], undefined, [0.03, 0.03, 0.02]);
    });
  }
  s.K(dreh([[0, 0.22], [0.05, 0.2], [0.075, 0.14], [0.15, 0.1], [0.17, 0.02], [0.17, -0.08], [0, -0.08]], fein ? 20 : 8), G2, [x, r + 0.05, z], [a * Math.PI / 2, 0, 0]);
}

function aufbau(s) {
  const eck = (w, h, d, x, y, z, f = G) => s.K(new THREE.BoxGeometry(w, h, d), f, [x, y, z]);
  // Wagenkasten: Boden, geschwungener Bug, Seitenwangen
  eck(3.0, 0.12, 1.56, 0.1, DECK - 0.06, 0, G3); eck(3.06, 0.07, 1.64, 0.1, DECK - 0.13, 0, G2); eck(2.8, 0.18, 1.4, 0.1, DECK - 0.24, 0, ROT); eck(2.9, 0.06, 1.5, 0.1, DECK - 0.35, 0, G);
  s.K(new THREE.CylinderGeometry(0.05, 0.05, 2.3, 10), G3, [-0.55, 0.81, 0], [Math.PI / 2, 0, 0]); eck(0.4, 0.14, 1.3, -0.55, 0.66, 0, G3);
  for (const z of [-1, 1]) {
    rad(s, -0.55, z * 1.0, 0.76);
    // Wange, hinten hoch, vorn auslaufend, mit Feldern und Knöpfen
    const form = new THREE.Shape(); form.moveTo(-1.38, 0); form.lineTo(-1.42, 0.5); form.quadraticCurveTo(-1.2, 0.62, -0.95, 0.5); form.quadraticCurveTo(-0.4, 0.36, 0.2, 0.34); form.quadraticCurveTo(0.7, 0.34, 0.95, 0.16); form.quadraticCurveTo(1.3, 0.04, 1.6, 0.16); form.lineTo(1.6, 0); form.closePath();
    s.K(new THREE.ExtrudeGeometry(form, { depth: 0.06, bevelEnabled: false, curveSegments: 10 }), G, [0, DECK, z * 0.75 - 0.03]);
    s.R([[-1.42, DECK + 0.5, z * 0.75, 0.05, 0.035], [-1.2, DECK + 0.585, z * 0.75, 0.05, 0.035], [-0.95, DECK + 0.5, z * 0.75, 0.05, 0.035], [-0.4, DECK + 0.38, z * 0.75, 0.05, 0.035], [0.2, DECK + 0.34, z * 0.75, 0.05, 0.035], [0.66, DECK + 0.31, z * 0.75, 0.05, 0.035], [0.95, DECK + 0.17, z * 0.75, 0.05, 0.035], [1.3, DECK + 0.08, z * 0.75, 0.05, 0.035], [1.62, DECK + 0.18, z * 0.75, 0.05, 0.035]], G2, { seg: 8, n: 5 });
    for (let i = 0; i < 9; i++) { const x = -1.2 + i * 0.235, y = DECK + 0.23 - i * 0.008; for (let k = 0; k < 6; k++) s.K(kugel(6, 4), G2, [x + Math.cos(k * 1.047) * 0.055, y + Math.sin(k * 1.047) * 0.055, z * 0.785], [0, 0, k * 1.047], [0.04, 0.02, 0.012]); s.K(kugel(7, 5), i % 2 ? '#3f6b5a' : ROT, [x, y, z * 0.79], undefined, [0.026, 0.026, 0.016]); }
    for (let i = 0; i < 26; i++) s.K(kugel(6, 4), G2, [-1.32 + i * 0.113, DECK + 0.035, z * 0.8], undefined, [0.024, 0.024, 0.016]);
    for (let i = 0; i < 13; i++) s.K(dreh([[0, 0], [0.018, 0.012], [0.03, 0.05], [0.012, 0.075], [0, 0.09]], 7), G2, [-1.3 + i * 0.235, DECK - 0.47, z * 0.75]);
  }
  // Bug mit eingerollter Schnecke, Deichsel
  s.R([[1.45, DECK - 0.12, 0, 0.72, 0.07], [1.68, DECK + 0.02, 0, 0.62, 0.07], [1.84, DECK + 0.24, 0, 0.45, 0.06], [1.86, DECK + 0.46, 0, 0.3, 0.05], [1.74, DECK + 0.56, 0, 0.22, 0.045], [1.64, DECK + 0.48, 0, 0.17, 0.035], [1.68, DECK + 0.41, 0, 0.1, 0.03]], G, { seg: 14, n: 5 });
  s.K(kugel(12, 8), ROT, [1.9, DECK + 0.24, 0], undefined, [0.03, 0.08, 0.08]); s.K(ring(0.1, 0.018, 6, 20), G2, [1.89, DECK + 0.24, 0], [0, Math.PI / 2, 0]);
  s.R([[1.2, 0.8, 0, 0.055, 0.055], [2.1, 0.78, 0, 0.05, 0.05], [3.0, 0.98, 0, 0.045, 0.045], [4.1, 1.32, 0, 0.045, 0.045]], G3, { seg: 8, n: 4 });
  s.R([[3.98, 1.5, -1.75, 0.035, 0.035], [3.98, 1.44, -0.9, 0.05, 0.05], [3.98, 1.36, 0, 0.06, 0.06], [3.98, 1.44, 0.9, 0.05, 0.05], [3.98, 1.5, 1.75, 0.035, 0.035]], G, { seg: 8, n: 4, seite: [1, 0, 0] });
  // Sitz mit rotem Polster und Lehne
  eck(0.9, 0.44, 1.2, -0.72, DECK + 0.22, 0, G3); eck(0.96, 0.05, 1.26, -0.72, DECK + 0.46, 0, G2);
  s.K(kugel(18, 10), ROT, [-0.72, DECK + 0.51, 0], undefined, [0.5, 0.1, 0.63]);
  const lehne = new THREE.Shape(); lehne.moveTo(-0.62, 0); lehne.lineTo(-0.62, 0.42); lehne.quadraticCurveTo(-0.42, 0.44, -0.38, 0.6); lehne.quadraticCurveTo(-0.2, 0.62, 0, 0.86); lehne.quadraticCurveTo(0.2, 0.62, 0.38, 0.6); lehne.quadraticCurveTo(0.42, 0.44, 0.62, 0.42); lehne.lineTo(0.62, 0); lehne.closePath();
  s.K(new THREE.ExtrudeGeometry(lehne, { depth: 0.07, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 2, curveSegments: 8 }), G, [-1.26, DECK + 0.45, 0], [0, Math.PI / 2, 0]);
  s.K(kugel(16, 10), ROT, [-1.13, DECK + 0.77, 0], undefined, [0.07, 0.24, 0.46]);
  s.K(kugel(16, 10), '#a8402f', [-0.98, DECK + 0.7, 0.36], [0.5, 0, 0], [0.1, 0.12, 0.24]); 
  // Baldachin: gedrehte Säulen, Zackenbögen, gewölbtes Dach mit Kuppel
  const y1 = DECK + 2.2, ecken = [[-1.3, -0.68], [-1.3, 0.68], [0.12, -0.68], [0.12, 0.68]];
  for (const [x, z] of ecken) {
    s.K(dreh([[0.075, 0], [0.08, 0.08], [0.045, 0.14], [0.07, 0.24], [0.04, 0.32], [0.036, 0.9], [0.055, 0.95], [0.036, 1.0], [0.034, 1.5], [0.06, 1.6], [0.042, 1.66], [0.085, 1.78]], 12), G, [x, DECK + 0.42, z]);
    s.K(new THREE.BoxGeometry(0.17, 0.44, 0.17), G3, [x, DECK + 0.21, z]);
    for (let i = 0; i < 9; i++) s.K(ring(0.039, 0.007, 4, 12), G2, [x, DECK + 0.8 + i * 0.062, z], [Math.PI / 2 + 0.3, 0, 0]);
  }
  const bogen = (l, m) => { for (let i = 0; i < 7; i++) { const t = i / 6, x = (t - 0.5) * l; s.gruppe(m, () => { s.K(ring(l / 13, 0.02, 5, 12), G2, [x, -0.03 - 0.17 * Math.abs(2 * t - 1) ** 2, 0]); }); } s.gruppe(m, () => s.K(new THREE.BoxGeometry(l + 0.12, 0.1, 0.07), G, [0, 0.06, 0])); };
  bogen(1.42, lage([-0.59, y1 - 0.06, -0.68])); bogen(1.42, lage([-0.59, y1 - 0.06, 0.68])); bogen(1.36, lage([-1.3, y1 - 0.06, 0], [0, Math.PI / 2, 0])); bogen(1.36, lage([0.12, y1 - 0.06, 0], [0, Math.PI / 2, 0]));
  const dach = (y, l, b, d, f) => s.R([[-0.59 - l, y + 0.16, 0, b * 0.96, d], [-0.59 - l * 0.8, y + 0.02, 0, b, d], [-0.59, y - 0.02, 0, b, d], [-0.59 + l * 0.8, y + 0.02, 0, b, d], [-0.59 + l, y + 0.16, 0, b * 0.96, d]], f, { seg: 4 * 3, n: 5 });
  dach(y1 + 0.1, 1.02, 0.98, 0.05, G2); dach(y1 + 0.18, 0.98, 0.93, 0.05, G);
  for (const z of [-1, 1]) for (let i = 0; i < 15; i++) s.K(dreh([[0, 0], [0.02, 0.015], [0.026, 0.045], [0.01, 0.08], [0.008, 0.11]], 7), i % 2 ? ROT : G2, [-1.4 + i * 0.116, y1 - 0.02, z * 0.9]);
  s.K(dreh([[0.66, 0], [0.7, 0.06], [0.64, 0.12], [0.67, 0.2], [0.74, 0.34], [0.7, 0.52], [0.52, 0.7], [0.26, 0.82], [0.12, 0.88], [0.15, 0.93], [0.07, 0.99], [0.1, 1.06], [0.04, 1.14], [0.02, 1.36], [0, 1.42]], 32), G, [-0.59, y1 + 0.18, 0]);
  for (let i = 0; i < 16; i++) { const w = (i / 16) * 6.2832; s.gruppe(lage([-0.59, y1 + 0.18, 0], [0, w, 0]), () => s.R([[0.675, 0.2, 0, 0.03, 0.02], [0.745, 0.34, 0, 0.045, 0.02], [0.705, 0.52, 0, 0.042, 0.02], [0.525, 0.7, 0, 0.03, 0.02], [0.27, 0.82, 0, 0.012, 0.015]], G2, { seg: 6, n: 3 })); }
  for (const [x, z] of ecken) s.K(dreh([[0.09, 0], [0.12, 0.06], [0.07, 0.15], [0.03, 0.2], [0, 0.32]], 12), G2, [x * 1.02, y1 + 0.24, z]);
  // Bannerstange
  s.K(new THREE.CylinderGeometry(0.028, 0.036, 5.0, 8), G3, [-1.5, DECK + 2.3, 0]); s.K(dreh([[0.05, 0], [0.09, 0.08], [0.04, 0.16], [0, 0.34]], 10), G2, [-1.5, DECK + 4.78, 0]);
  // Gandiva und zwei Köcher lehnen am Sitz: Arjuna hat den Bogen weggelegt
  s.gruppe(lage([0.3, DECK + 0.02, 0.62], [-0.05, 0.1, 0.24], 0.92), () => {
    s.R([[0.1, 0, 0, 0.012, 0.012], [0.0, 0.1, 0, 0.018, 0.018], [0.13, 0.5, 0, 0.024, 0.026], [0.05, 0.86, 0, 0.027, 0.03], [0.13, 1.22, 0, 0.024, 0.026], [0.0, 1.62, 0, 0.018, 0.018], [0.1, 1.72, 0, 0.012, 0.012]], (p) => (Math.abs(p.y - 0.86) < 0.1 ? ROT : G2), { seg: 8, n: 7 });
    s.R([[0.03, 0.06, 0, 0.004, 0.004], [-0.03, 0.86, 0, 0.004, 0.004], [0.03, 1.66, 0, 0.004, 0.004]], '#efe4c6', { seg: 4, n: 2 });
  });
  for (const z of [-0.52, 0.52]) s.gruppe(lage([-1.34, DECK + 0.4, z], [0, 0, 0.14]), () => { s.K(dreh([[0, 0], [0.07, 0.01], [0.085, 0.1], [0.075, 0.5], [0.095, 0.6], [0, 0.6]], 12), ROT); s.K(ring(0.09, 0.014, 5, 16), G2, [0, 0.58, 0], [Math.PI / 2, 0, 0]); s.K(ring(0.083, 0.01, 5, 16), G2, [0, 0.16, 0], [Math.PI / 2, 0, 0]); for (let i = 0; i < 8; i++) { const w = i * 0.785, x = Math.cos(w) * 0.05, q = Math.sin(w) * 0.05; s.K(new THREE.CylinderGeometry(0.006, 0.006, 0.4, 5), '#d8c49a', [x, 0.72, q]); s.K(new THREE.BoxGeometry(0.004, 0.13, 0.045), i % 2 ? '#efe4c6' : ROT, [x, 0.87, q], [0, w, 0]); } });
}

function bannerbild() { // Hanuman mit Keule auf Rot, goldener Saum
  const c = document.createElement('canvas'); c.width = 1024; c.height = 512; const g = c.getContext('2d');
  g.fillStyle = '#9e3527'; g.fillRect(0, 0, 1024, 512); g.strokeStyle = '#d3a94f'; g.lineWidth = 22;
  g.beginPath(); g.moveTo(0, 22); g.lineTo(985, 256); g.lineTo(0, 490); g.stroke(); g.lineWidth = 5; g.beginPath(); g.moveTo(0, 56); g.lineTo(890, 256); g.lineTo(0, 456); g.stroke();
  g.translate(255, 262); g.lineCap = g.lineJoin = 'round';
  const fell = '#e0b45c', tinte = '#3b1a12';
  const strich = (w, ...p) => { for (const [ww, f] of [[w + 9, tinte], [w, fell]]) { g.lineWidth = ww; g.strokeStyle = f; g.beginPath(); g.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 4) g.quadraticCurveTo(p[i], p[i + 1], p[i + 2], p[i + 3]); g.stroke(); } };
  strich(9, -40, 50, -120, 70, -125, -10, -128, -95, -60, -120, -20, -132, -10, -108); // Schweif
  strich(24, -15, 45, -62, 60, -70, 125); strich(20, -70, 125, -80, 128, -96, 126); strich(24, 5, 45, 62, 52, 58, 92); strich(20, 58, 92, 74, 122, 92, 118);
  strich(19, 20, -22, 62, -25, 70, -70); strich(19, -20, -20, -55, 0, -28, 22);
  g.lineWidth = 6; g.strokeStyle = tinte; g.fillStyle = fell; g.beginPath(); g.ellipse(0, 2, 33, 46, 0, 0, 7); g.fill(); g.stroke();
  g.fillStyle = '#c4523a'; g.beginPath(); g.moveTo(-34, 28); g.quadraticCurveTo(0, 46, 34, 28); g.lineTo(42, 74); g.quadraticCurveTo(0, 88, -42, 74); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = fell; g.beginPath(); g.ellipse(6, -66, 27, 25, 0, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.ellipse(24, -58, 17, 13, 0.1, 0, 7); g.fill(); g.stroke();
  g.fillStyle = '#f0d48c'; g.beginPath(); g.moveTo(-20, -82); g.lineTo(-16, -112); g.lineTo(-2, -98); g.lineTo(8, -122); g.lineTo(17, -98); g.lineTo(31, -110); g.lineTo(31, -82); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = tinte; g.beginPath(); g.arc(17, -70, 4, 0, 7); g.fill(); g.lineWidth = 4; g.beginPath(); g.moveTo(24, -50); g.lineTo(38, -52); g.stroke();
  g.lineWidth = 15; g.beginPath(); g.moveTo(66, -52); g.lineTo(84, -118); g.stroke(); g.fillStyle = '#f0d48c'; g.lineWidth = 6; g.beginPath(); g.arc(90, -138, 25, 0, 7); g.fill(); g.stroke();
  const t = new THREE.CanvasTexture(c); t.anisotropy = 8; return t;
}
function banner() {
  const g = new THREE.PlaneGeometry(1, 1, 26, 8), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const t = p.getX(i) + 0.5, y = p.getY(i); p.setXYZ(i, -t * 2.3, y * 1.15 * (1 - t * 0.97), 0); g.attributes.uv.setXY(i, t, 0.5 + y * (1 - t * 0.97)); }
  g.deleteAttribute('color');
  const m = new THREE.Mesh(g, malfarbe({ farben: false, side: THREE.DoubleSide, uniforms: { uBan: { value: bannerbild() } }, vert: { main: 'float bt=-p.x; float bw=bt*2.6-uZeit*3.1; p.z+=sin(bw)*.13*bt*.75; p.y+=sin(bw*.6+1.)*.05*bt-.05*bt*bt; n=normalize(vec3(cos(bw)*.33,0.,1.));' }, frag: { kopf: 'uniform sampler2D uBan;', main: 'c=texture2D(uBan,vUv).rgb; randK=0.; N=uSonne;' } }));
  m.position.set(-1.53, DECK + 4.15, 0); return m;
}

export function gitaWagen() {
  const g = new THREE.Group(), s = new Sammler(), mat = malfarbe({ vert: WIND }), linie = tusche({ vert: WIND, dicke: 0.85 });
  aufbau(s); g.add(bild(s.fertig(), mat, { linie }), banner());
  // vier Schimmel
  const P = new Sammler(), zs = [-1.55, -0.62, 0.62, 1.55], hebt = [[0, 0.9], [0.55, 0], [0, 0.35], [1, 0]], decken = ['#96352a', '#3f6b4a', '#3f6b4a', '#96352a'], maul = [];
  zs.forEach((z, i) => { const x = 3.42 + (i % 3 ? 0.12 : 0), neig = [0.5, -0.3, 0.2, 0][i]; P.gruppe(lage([x, 0, z], [0, [0.05, 0.02, -0.02, -0.05][i], 0], 1.05), () => pferd(P, { decke: decken[i], hebt: hebt[i], neig, busch: '#a8402f' })); maul.push([x + (1.445 + neig * 0.08) * 1.05, (1.6 - neig * 0.1) * 1.05, z]); });
  // Zügel laufen in Krishnas linker Hand zusammen
  const kr = krishna(), ar = arjuna(), KW = 1.12;
  kr.scale.setScalar(KW); kr.position.set(0.98, DECK + 0.9 * KW, 0.1); kr.rotation.y = -Math.PI / 2 - 0.62; // zu Arjuna gewandt und leicht zum Betrachter im Norden
  ar.scale.setScalar(1.08); ar.position.set(-0.6, DECK + 0.62, 0); ar.rotation.y = Math.PI / 2 + 0.38;
  g.add(kr, ar); g.updateMatrixWorld(true); const H = kr.localToWorld(V(0.27, 0.2, 0.3));
  maul.forEach(([x, y, z], i) => { for (const a of [-1, 1]) P.R([[H.x, H.y, H.z, 0.009, 0.009], [H.x + (x - H.x) * 0.35, H.y + (y - H.y) * 0.35 - 0.12, H.z + (z - H.z) * 0.5, 0.009, 0.009], [2.0 + (x - 1.9) * 0.55, 1.86, z + a * 0.1, 0.009, 0.009], [x - 0.48, y - 0.02, z + a * 0.2, 0.009, 0.009], [x, y, z + a * 0.07, 0.009, 0.009]], ROT, { seg: 4, n: 4 }); });
  g.add(bild(P.fertig(), mat, { linie }));
  g.userData = { krishna: kr, arjuna: ar }; return g;
}
