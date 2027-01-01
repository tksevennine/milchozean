// Rahu: Ein Asura schleicht sich unter die Devas, verliert den Kopf und jagt seither Sonne und Mond.
import * as THREE from 'three';
import { V, dreh } from './geo.js';
import { Sammler, kugel, ring } from './form.js';
import { malfarbe, tusche, bild, GLSL, U } from './paint.js';
import { mix, smooth, clamp, gelaende } from './world.js';
import { gottheit } from './bodhi-figuren.js';

// Zeiten in Sekunden ab Beginn der Geschichte (RAHU_AB in schaetze.js)
export const TAFELN_RAHU = [
  { von: 1, bis: 10.5, titel: 'Der falsche Deva', text: 'Ein Asura aber, Svarbhanu, hat sich als Deva verkleidet unter sie gemischt. Auch er trinkt vom Amrita.' },
  { von: 11.5, bis: 19, text: 'Sonne und Mond durchschauen ihn und verraten ihn an Mohini.' },
  { von: 20, bis: 31, text: 'Mohini ist ja in Wahrheit Vishnu. Sofort schleudert er seinen Diskus und trennt Svarbhanu den Kopf vom Rumpf.' },
  { von: 32, bis: 44, titel: 'Rahu und Ketu', text: 'Doch das Amrita hat schon seine Kehle berührt, und er kann nicht mehr sterben. Der Kopf heißt seither Rahu, der Rumpf Ketu.' },
  { von: 45, bis: 57, titel: 'Die Finsternis', text: 'Aus Rache jagt Rahu Sonne und Mond über den Himmel. Holt er sie ein, verschlingt er sie, und die Welt wird dunkel.' },
  { von: 58, bis: 69, text: 'Aber er hat keinen Bauch, der sie festhalten könnte. Durch den Hals kommen sie wieder hervor, und es wird hell.' },
];

export const RAHU_DAUER = 70;
// Wichtige Augenblicke, auch für die Klänge
export const ZEIT_RAHU = { TRINKT: 5.5, ENTLARVT: 12, WURF: 24.5, SCHNITT: 27, AUFSTIEG: 33, JAGD: 45, BISS: 51.5, HERAUS: 60.5 };
const Z = ZEIT_RAHU, SITZ = { x: 51, z: -177 }, GR = 8.5, HAUT = '#5d6c86', X = [1, 0, 0];
// Bahnen am Himmel: [Zeit, x, y, z]
const SONNE = [[11, 24, 40, -240], [14, 28, 55, -236], [33, 28, 55, -236], [45, 20, 56, -236], [49.2, -66, 50, -218], [51, -70, 47, -212]];
const MOND = [[11.6, 106, 38, -240], [14.6, 100, 53, -236], [45, 100, 53, -236], [57, 84, 62, -240], [69, 80, 60, -240], [76, 110, 70, -250]];
const KOPFBAHN = [[33, 0, 0, 0], [39, 60, 46, -222], [45, 58, 47, -224], [50.6, -44, 48, -226], [60, -44, 49, -226], [66, -40, 50, -226], [71, -10, 62, -232], [77, 46, 72, -250]];
function bahn(B, t, ziel) { let i = 0; while (i < B.length - 2 && t > B[i + 1][0]) i++; const a = B[i], b = B[i + 1], k = smooth(a[0], b[0], t); return ziel.set(mix(a[1], b[1], k), mix(a[2], b[2], k), mix(a[3], b[3], k)); }

// Rahus Kopf nach Art der Dämonenmasken: Glotzaugen, Hauer, Flammenhaar. Der Mund geht auf, der Hals ist offen
function rahuKopf() {
  const o = new THREE.Group(), s = new Sammler(), G = '#c79d49', G2 = '#e0bd6c', R = '#a8402f', D = '#3c485e', H = '#251c20';
  const M = malfarbe(), L = tusche({ dicke: 1 });
  s.K(kugel(40, 28), HAUT, [0, 0.12, 0], undefined, [0.86, 0.92, 0.84]);
  for (const a of [-1, 1]) {
    s.K(kugel(18, 12), '#6b7b97', [a * 0.46, -0.12, 0.56], undefined, [0.27, 0.22, 0.24]); // Wangen
    s.K(kugel(22, 16), '#f3ead2', [a * 0.31, 0.27, 0.7], [0, a * 0.25, 0], [0.205, 0.175, 0.15]); s.K(kugel(16, 12), '#b4452c', [a * 0.3, 0.26, 0.806], [0, a * 0.2, 0], [0.095, 0.1, 0.06]); s.K(kugel(12, 9), '#17110f', [a * 0.298, 0.26, 0.848], undefined, [0.046, 0.055, 0.03]); s.K(kugel(8, 6), '#fff6e0', [a * 0.298 + 0.025, 0.3, 0.872], undefined, [0.016, 0.018, 0.01]);
    s.R([[a * 0.1, 0.33, 0.83, 0.03, 0.03], [a * 0.3, 0.45, 0.8, 0.045, 0.04], [a * 0.52, 0.34, 0.66, 0.02, 0.02]], D, { seg: 8, n: 5 }); // Lid
    for (let i = 0; i < 4; i++) s.R([[a * (0.12 + i * 0.12), 0.43 + i * 0.035, 0.83 - i * 0.045, 0.05, 0.035], [a * (0.18 + i * 0.14), 0.56 + i * 0.05, 0.8 - i * 0.05, 0.045, 0.03], [a * (0.28 + i * 0.15), 0.63 + i * 0.05, 0.77 - i * 0.06, 0.004, 0.004]], i % 2 ? '#c9782c' : '#b4492b', { seg: 7, n: 4 }); // Flammenbrauen
    s.K(kugel(12, 9), '#6b7b97', [a * 0.11, 0.0, 0.89], undefined, [0.095, 0.075, 0.08]); // Nasenflügel
    s.R([[a * 0.07, -0.1, 0.89, 0.035, 0.035], [a * 0.3, -0.1, 0.87, 0.055, 0.05], [a * 0.6, -0.16, 0.7, 0.05, 0.045], [a * 0.82, -0.04, 0.55, 0.035, 0.03], [a * 0.84, 0.1, 0.52, 0.005, 0.005]], H, { seg: 9, n: 5 }); // Schnurrbart
    s.K(kugel(14, 10), HAUT, [a * 0.88, 0.13, -0.02], undefined, [0.1, 0.25, 0.16]); s.K(ring(0.17, 0.04, 8, 28), G, [a * 0.95, -0.27, 0], [0, 1.25, 0]); s.K(kugel(10, 8), R, [a * 0.96, -0.47, 0], undefined, [0.05, 0.08, 0.05]);
    s.R([[a * 0.5, 0.82, 0.1, 0.13, 0.13], [a * 0.82, 1.0, 0.1, 0.115, 0.115], [a * 1.0, 1.3, 0.08, 0.075, 0.075], [a * 0.9, 1.62, 0.06, 0.006, 0.006]], (p) => (Math.sin(p.y * 42) > 0.6 ? '#b9a67c' : '#e6d8b8'), { seg: 12, n: 6 }); // Hörner
  }
  s.R([[0, 0.3, 0.8, 0.055, 0.05], [0, 0.14, 0.9, 0.075, 0.07], [0, 0.02, 0.95, 0.1, 0.09], [0, -0.04, 0.91, 0.03, 0.03]], '#6b7b97', { seg: 12, n: 4, seite: X });
  // Haar als Flammen, darüber ein Stirnreif mit Zacken
  for (let r = 0; r < 2; r++) for (let i = 0; i < 17; i++) { const a = ((i - 8) / 8) * (1.95 - r * 0.25), l = (r ? 1.75 : 1.5) + 0.16 * ((i * 7) % 3), q = -0.3 - r * 0.16, b = a + 0.14 * (i % 2 ? 1 : -1); s.R([[Math.sin(a) * 0.72, 0.12 + Math.cos(a) * 0.76, q, 0.17, 0.1], [Math.sin(a) * 1.08, 0.12 + Math.cos(a) * 1.1, q - 0.05, 0.15, 0.07], [Math.sin(b) * l, 0.12 + Math.cos(b) * l, q - 0.12, 0.006, 0.006]], r ? (i % 2 ? '#8d3527' : '#a8472b') : i % 2 ? '#c9782c' : '#b4492b', { seg: 8, n: 4, seite: X }); }
  s.K(kugel(24, 16), H, [0, 0.34, -0.14], undefined, [0.88, 0.84, 0.8]);
  s.K(ring(0.73, 0.07, 8, 44), G, [0, 0.7, 0.05], [Math.PI / 2 + 0.16, 0, 0], [1, 1, 1]); for (let i = -4; i <= 4; i++) { const a = i * 0.3; s.K(dreh([[0.1, 0], [0.13, 0.1], [0.08, 0.26], [0, i ? 0.4 : 0.58]], 10), i % 2 ? R : G2, [Math.sin(a) * 0.73, 0.72 - 0.11 * Math.cos(a), 0.05 + Math.cos(a) * 0.73], [-0.1, a, 0], [1, 1, 0.45]); }
  s.K(kugel(12, 9), '#2f6f6a', [0, 0.73, 0.83], undefined, [0.06, 0.09, 0.04]);
  // Halsöffnung mit Goldreif: hier kommen Sonne und Mond wieder heraus
  s.K(dreh([[0.36, -1.18], [0.4, -1.1], [0.38, -0.9], [0.46, -0.6], [0, -0.58]], 30), HAUT, [0, 0, -0.1]); s.K(ring(0.4, 0.05, 8, 36), G, [0, -1.14, -0.1], [Math.PI / 2, 0, 0]); s.K(ring(0.39, 0.03, 8, 36), R, [0, -1.02, -0.1], [Math.PI / 2, 0, 0]);
  const schaedel = bild(s.fertig(), M, { linie: L }); o.add(schaedel);
  // Mund: Höhle mit Lippen und Zähnen, wird beim Öffnen in die Höhe gezogen. Darunter der bewegliche Kiefer
  const m = new Sammler(); m.K(kugel(28, 18), '#3a1216', [0, 0, -0.06], undefined, [0.4, 0.34, 0.12]); m.K(ring(0.37, 0.05, 10, 40), '#a34a40', [0, 0, 0.05], undefined, [1.08, 0.94, 1]);
  const mund = new THREE.Group(); mund.add(bild(m.fertig(), M, { linie: L })); mund.position.set(0, -0.2, 0.8); o.add(mund);
  const zahn = (S, a, y, l, d, um) => S.K(new THREE.ConeGeometry(d, l, 9), '#f4ecd6', [a, y, 0.12 - Math.abs(a) * 0.14], [um ? Math.PI : 0, 0, 0]);
  const oben = new Sammler(); for (const a of [-1, 1]) zahn(oben, a * 0.24, -0.09, 0.25, 0.05, 1); for (let i = -2; i <= 2; i++) zahn(oben, i * 0.085, -0.05, 0.11, 0.042, 1); const zo = bild(oben.fertig(), M, { linie: L }); zo.position.set(0, -0.2, 0.8); o.add(zo);
  const k = new Sammler(); k.K(kugel(26, 16), HAUT, [0, -0.1, -0.24], undefined, [0.56, 0.3, 0.36]); k.K(kugel(16, 10), '#6b7b97', [0, -0.13, 0.06], undefined, [0.2, 0.14, 0.12]); for (const a of [-1, 1]) zahn(k, a * 0.28, 0.13, 0.27, 0.052); for (let i = -2; i <= 2; i++) zahn(k, i * 0.09, 0.07, 0.1, 0.042);
  for (let i = -4; i <= 4; i++) k.R([[i * 0.12, -0.12, 0.0 - i * i * 0.014, 0.085, 0.07], [i * 0.15, -0.32, 0.0 - i * i * 0.014, 0.07, 0.055], [i * 0.17 + 0.03, -0.5 + Math.abs(i) * 0.03, -0.04 - i * i * 0.014, 0.005, 0.005]], i % 2 ? H : '#3a2a2a', { seg: 8, n: 4, seite: X }); // Bart
  const kiefer = bild(k.fertig(), M, { linie: L }); o.add(kiefer);
  o.userData.auf = (v) => { mund.scale.set(0.82 + 0.3 * v, 0.28 + 1.0 * v, 1); mund.position.y = -0.24 - 0.17 * v; zo.position.y = -0.17 + 0.05 * v; kiefer.position.set(0, -0.4 - 0.4 * v, 0.72); };
  o.userData.auf(0); o.traverse((q) => (q.frustumCulled = false)); return o;
}

// Sonne und Mond als gemalte Scheiben mit Gesicht
function gestirn(sonne) {
  const S = 512, c = document.createElement('canvas'), g = c.getContext('2d'); c.width = c.height = S; g.translate(S / 2, S / 2); g.lineJoin = g.lineCap = 'round'; const T = '#4a2c1e';
  const linie = (w = 4, f = T) => { g.lineWidth = w; g.strokeStyle = f; g.stroke(); };
  if (sonne) for (let i = 0; i < 24; i++) { g.save(); g.rotate((i / 24) * Math.PI * 2); g.beginPath(); if (i % 2) { g.moveTo(-17, -150); g.quadraticCurveTo(-24, -190, 4, -212); g.quadraticCurveTo(26, -228, 8, -246); g.quadraticCurveTo(46, -216, 18, -186); g.quadraticCurveTo(10, -170, 18, -150); } else { g.moveTo(-20, -150); g.lineTo(0, -236); g.lineTo(20, -150); } g.closePath(); g.fillStyle = i % 2 ? '#c8572f' : '#e2a33c'; g.fill(); linie(3.5); g.restore(); }
  const v = g.createRadialGradient(-40, -50, 10, 0, 0, 160); v.addColorStop(0, sonne ? '#fbe08c' : '#fbf6e6'); v.addColorStop(1, sonne ? '#e9a93f' : '#cdd6d6'); g.beginPath(); g.arc(0, 0, 156, 0, 7); g.fillStyle = v; g.fill(); linie(5);
  g.beginPath(); g.arc(0, 0, 143, 0, 7); linie(3, sonne ? '#b4492b' : '#7d8f9a');
  if (!sonne) { g.save(); g.beginPath(); g.arc(0, 0, 141, 0, 7); g.clip(); g.beginPath(); g.rect(-160, -160, 320, 320); g.arc(46, -22, 148, 0, 7, true); g.fillStyle = '#a9b9c0'; g.fill('evenodd'); g.restore(); }
  for (const a of [-1, 1]) { g.save(); g.scale(a, 1); g.beginPath(); g.moveTo(18, -14); g.quadraticCurveTo(48, -44, 88, -18); g.quadraticCurveTo(52, 2, 18, -14); g.fillStyle = '#fffaf0'; g.fill(); linie(3.5); g.beginPath(); g.arc(50, -18, 11, 0, 7); g.fillStyle = '#2a1a16'; g.fill(); g.beginPath(); g.moveTo(14, -42); g.quadraticCurveTo(50, -74, 96, -42); linie(6); g.beginPath(); g.arc(78, 32, 20, 0, 7); g.fillStyle = sonne ? '#d9703a55' : '#c98a8a44'; g.fill(); g.restore(); }
  g.beginPath(); g.moveTo(-6, -30); g.quadraticCurveTo(-14, 10, -16, 26); g.quadraticCurveTo(0, 42, 16, 26); linie(3.5); g.beginPath(); g.moveTo(-36, 62); g.quadraticCurveTo(-12, 50, 0, 57); g.quadraticCurveTo(12, 50, 36, 62); g.quadraticCurveTo(0, 90, -36, 62); g.fillStyle = '#b04a38'; g.fill(); linie(3);
  g.beginPath(); g.ellipse(0, -82, 8, 18, 0, 0, 7); g.fillStyle = sonne ? '#a8301f' : '#5f7f92'; g.fill();
  const t = new THREE.CanvasTexture(c); t.anisotropy = 4; const u = { uTex: { value: t }, uDa: { value: 0 } };
  const n = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: { ...U, ...u }, transparent: true, vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `varying vec2 vUv; ${GLSL} uniform sampler2D uTex; uniform float uDa; void main(){ vec4 t=texture2D(uTex,vUv); if(t.a*uDa<.02) discard; gl_FragColor=vec4(papier(t.rgb)*mix(uStimmung,vec3(1.),.8),t.a*uDa); }` }));
  n.renderOrder = 5; n.frustumCulled = false; n.userData.u = u; return n;
}
function strahl(ton) { // Lichtbahn von a nach b, immer zur Kamera gedreht
  const u = { uTon: { value: new THREE.Color(ton) }, uDa: { value: 0 } }, n = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({ uniforms: { ...U, ...u }, transparent: true, depthWrite: false, side: THREE.DoubleSide, vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `varying vec2 vUv; ${GLSL} uniform vec3 uTon; uniform float uDa; void main(){ float q=abs(vUv.x-.5)*2.; gl_FragColor=vec4(papier(uTon),uDa*smoothstep(1.,.25,q)*(.5+.5*vUv.y)*.62); }` }));
  n.matrixAutoUpdate = false; n.frustumCulled = false; n.renderOrder = 3; n.userData.u = u; return n;
}
function diskus() { // Sudarshana Chakra
  const s = new Sammler(); s.K(ring(0.72, 0.09, 8, 48), '#dba943'); s.K(ring(0.5, 0.035, 6, 40), '#a8402f'); s.K(dreh([[0, -0.06], [0.2, -0.05], [0.2, 0.05], [0, 0.08]], 20), '#e4bd62', undefined, [Math.PI / 2, 0, 0]);
  for (let i = 0; i < 8; i++) { const a = i * 0.7854; s.K(new THREE.BoxGeometry(0.06, 0.52, 0.05), '#dba943', [Math.sin(a) * 0.45, Math.cos(a) * 0.45, 0], [0, 0, -a]); }
  for (let i = 0; i < 20; i++) { const a = (i / 20) * Math.PI * 2; s.K(new THREE.ConeGeometry(0.1, 0.3, 5), i % 2 ? '#f1dca0' : '#e4bd62', [Math.sin(a) * 0.9, Math.cos(a) * 0.9, 0], [0, 0, -a - 0.35], [1, 1, 0.4]); }
  const o = bild(s.fertig()); o.traverse((m) => (m.frustumCulled = false)); return o;
}

export class Rahu {
  // schein: weiche Lichtflecken (Ballen aus schaetze.js)
  constructor(schein) {
    this.gruppe = new THREE.Group(); this.schein = schein; this.dunkel = 0;
    const f = (this.figur = gottheit({ haut: HAUT, dunkel: '#333d52', tuch: '#8c3f2f', schal: '#c08a43', gross: GR, bartl: true })); f.o.position.set(SITZ.x, gelaende(SITZ.x, SITZ.z) + f.hoch * GR, SITZ.z);
    this.kopf = rahuKopf(); this.sonne = gestirn(true); this.mond = gestirn(false); this.diskus = diskus(); this.strahlS = strahl('#f6cf6a'); this.strahlM = strahl('#dfe8ee');
    this.gruppe.add(f.o, this.kopf, this.sonne, this.mond, this.diskus, this.strahlS, this.strahlM, schein.netz); f.o.traverse((m) => (m.frustumCulled = false));
    this.a = V(0, 0, 0); this.b = V(0, 0, 0); this.hals = V(0, 0, 0); this.aus();
  }
  aus() { for (const o of this.gruppe.children) o.visible = false; this.dunkel = 0; }
  legeStrahl(n, von, nach, breit, da, kam) {
    n.visible = da > 0.01; if (!n.visible) return; const y = V(0, 0, 0).subVectors(von, nach), x = V(0, 0, 0).subVectors(kam, nach).cross(y).normalize(), z = V(0, 0, 0).crossVectors(x, y).normalize();
    n.matrix.makeBasis(x.multiplyScalar(breit), y, z).setPosition(V(0, 0, 0).lerpVectors(von, nach, 0.5)); n.matrixWorldNeedsUpdate = true; n.userData.u.uDa.value = da;
  }
  // t: Sekunden ab Beginn der Geschichte, hand: wo Mohini den Diskus hält
  schritt(t, zeit, kamera, hand) {
    const F = this.figur, K = this.kopf, D = this.diskus, S = this.schein, kam = kamera.position, dreht = kamera.quaternion, zu = (o) => Math.atan2(kam.x - o.position.x, kam.z - o.position.z);
    if (t < -3 || t > 78) { if (this.figur.o.visible || S.netz.visible) this.aus(); return; }
    // Svarbhanu kniet am Ende der Reihe, golden wie die Devas, bis Sonne und Mond ihn entlarven
    const da = smooth(-3, 0, t), ent = smooth(Z.ENTLARVT + 1.5, Z.ENTLARVT + 4.5, t), ab = t > Z.SCHNITT, steigt = smooth(Z.AUFSTIEG, Z.AUFSTIEG + 9, t), fort = smooth(Z.AUFSTIEG + 7, Z.AUFSTIEG + 12, t);
    F.o.visible = fort < 0.99; F.los(t < 0 ? 1 - da : fort); F.u.uLeben.value = mix(0.3, 1, ent);
    const y0 = gelaende(SITZ.x, SITZ.z) + F.hoch * GR; F.o.position.set(SITZ.x + 20 * steigt, y0 + 24 * steigt + 0.4 * steigt * Math.sin(zeit), SITZ.z - 20 * steigt); F.o.rotation.set(0, zu(F.o) * 0.85, -0.25 * steigt + (ab ? 0.05 * Math.sin((t - Z.SCHNITT) * 9) * Math.exp((Z.SCHNITT - t) * 0.8) : 0));
    const trinkt = smooth(Z.TRINKT, Z.TRINKT + 1.2, t) * (1 - smooth(Z.TRINKT + 4, Z.TRINKT + 5, t)); F.kopf.rotation.x = -0.38 * trinkt - 0.3 * smooth(Z.ENTLARVT + 1, Z.ENTLARVT + 2, t) * (1 - smooth(Z.WURF, Z.WURF + 1, t));
    F.o.updateMatrixWorld(); F.k.localToWorld(this.hals.set(0, 0.66, 0.02)); const hals = this.hals, mitte = F.k.localToWorld(V(0, 0.86, 0.02));
    // Kopf: löst sich, schwebt kurz über dem Hals, wächst am Himmel und jagt
    F.kopf.visible = !ab; K.visible = ab;
    const schwebt = smooth(Z.SCHNITT, Z.SCHNITT + 2.5, t), gross = mix(GR * 0.155, 10.4, smooth(Z.AUFSTIEG, Z.AUFSTIEG + 6, t)) * (1 - 0.35 * smooth(71, 77, t)), weg = smooth(73, 77, t);
    if (ab) {
      const q = bahn(KOPFBAHN, t, K.position), los = smooth(KOPFBAHN[0][0], KOPFBAHN[1][0], t); if (t < KOPFBAHN[1][0]) q.copy(V(SITZ.x + 0.4, y0 + 0.86 * GR + 3.4 * schwebt, SITZ.z + 1)).lerp(V(...KOPFBAHN[1].slice(1)), los); q.y += 0.7 * Math.sin(zeit * 1.3) * los;
      const jagt = smooth(Z.JAGD - 1.5, Z.JAGD, t) * (1 - smooth(Z.BISS - 1.2, Z.BISS, t)), kehrt = smooth(69, 71, t); K.scale.setScalar(Math.max(0.01, gross * (1 - weg))); K.rotation.set(0, zu(K) - 0.75 * jagt + 0.75 * kehrt, 0.16 * jagt - 0.14 * kehrt + 0.05 * Math.sin(zeit * 1.9) * los);
      const auf = Math.max(0.35 * smooth(Z.SCHNITT, Z.SCHNITT + 0.4, t) * (1 - smooth(Z.SCHNITT + 2, Z.SCHNITT + 4, t)), 0.3 * smooth(44, 45, t) * (1 - smooth(52, 53, t)), smooth(Z.BISS - 2.4, Z.BISS - 0.8, t) * (1 - smooth(Z.BISS + 1.2, Z.BISS + 2, t)), 0.25 * smooth(Z.HERAUS - 1, Z.HERAUS, t) * (1 - smooth(66, 68, t))); K.userData.auf(auf); K.updateMatrixWorld();
    }
    // Sonne: wird verschluckt und fällt aus dem Hals wieder heraus
    const s = this.sonne, rein = smooth(Z.BISS - 2, Z.BISS + 0.5, t), raus = smooth(Z.HERAUS, Z.HERAUS + 2.6, t), drin = t > Z.BISS + 1.8 && t < Z.HERAUS, heim = smooth(Z.HERAUS + 2.4, Z.HERAUS + 6.5, t); bahn(SONNE, t, s.position); let gr = 7;
    if (rein > 0 && t < Z.HERAUS) { s.position.lerp(K.localToWorld(this.a.set(0, -0.42, 1.02)), rein); s.position.z += 12 * Math.sin(Math.PI * rein); gr = mix(7, 3.4, rein) * (1 - smooth(Z.BISS + 1, Z.BISS + 1.7, t)); }
    else if (t >= Z.HERAUS) { const h = K.localToWorld(this.a.set(0, -1.0 - 1.1 * raus, -0.05)), ziel = this.b.set(-87, 60, -232); s.position.copy(h).lerp(ziel, heim); s.position.y -= 3 * Math.sin(Math.PI * heim); gr = mix(mix(2.6, 5.4, raus), 7, heim); }
    const sDa = smooth(11, 13.5, t) * (1 - smooth(72, 77, t)); s.visible = sDa > 0.01 && !drin && gr > 0.05; s.scale.setScalar(Math.max(gr, 0.01)); s.userData.u.uDa.value = sDa; s.quaternion.copy(dreht);
    const m = this.mond, mDa = smooth(11.6, 14, t) * (1 - smooth(72, 77, t)); bahn(MOND, t, m.position); m.visible = mDa > 0.01; m.scale.setScalar(6.6); m.userData.u.uDa.value = mDa; m.quaternion.copy(dreht);
    this.dunkel = smooth(Z.BISS + 0.2, Z.BISS + 2, t) * (1 - smooth(Z.HERAUS + 0.3, Z.HERAUS + 3.5, t));
    const zeigt = smooth(Z.ENTLARVT + 1, Z.ENTLARVT + 2.5, t) * (1 - smooth(Z.WURF - 3, Z.WURF - 1, t)) * (0.88 + 0.12 * Math.sin(zeit * 3)); this.legeStrahl(this.strahlS, s.position, mitte, 5, zeigt, kam); this.legeStrahl(this.strahlM, m.position, mitte, 5, zeigt, kam);
    // Diskus: aus Mohinis Hand im Bogen durch den Hals und zurück
    const hin = clamp((t - Z.WURF) / (Z.SCHNITT - Z.WURF)), her = smooth(Z.SCHNITT + 0.1, Z.SCHNITT + 2.6, t), dDa = smooth(Z.WURF - 2.2, Z.WURF - 0.8, t) * (1 - smooth(Z.SCHNITT + 2.3, Z.SCHNITT + 3, t)); D.visible = dDa > 0.01;
    if (D.visible) { const ziel = t < Z.SCHNITT ? hals : this.a.copy(hals).add(V(-9, 1, 3)).lerp(hand, her), h = hin ** 1.7; D.position.copy(hand).lerp(t < Z.SCHNITT ? hals : ziel, t < Z.SCHNITT ? h : 1); D.position.y += t < Z.SCHNITT ? 9 * Math.sin(Math.PI * h) : 6 * Math.sin(Math.PI * her); D.position.x += t < Z.SCHNITT ? 8 * Math.sin(Math.PI * h) : 0; D.scale.setScalar(2.7 * dDa * (1 - 0.35 * h * (t < Z.SCHNITT))); D.rotation.set(-0.35, zu(D), zeit * -9); }
    // Licht: 0 Diskus, 1 Blitz, 2 Hals, 3 Kehle mit Amrita, 4 hinter Rahu, 5 Sonne, 6 Mond, ab 7 Schweif hinter Ketu und Rahu
    const vor = (o, d) => V(0, 0, 0).subVectors(kam, o).normalize().multiplyScalar(d).add(o), setz = (i, p, g, a) => S.setze(i, p.x, p.y, p.z, g, 0, a); S.netz.visible = true;
    setz(0, vor(D.position, -2), 13, D.visible ? 0.8 * dDa : 0); const bl = smooth(Z.SCHNITT - 0.15, Z.SCHNITT + 0.1, t) * (1 - smooth(Z.SCHNITT + 0.5, Z.SCHNITT + 2.2, t)); setz(1, vor(hals, 4), 12 + 34 * bl, bl);
    setz(2, vor(hals, 1.5), 4.6, ab ? 0.95 * (1 - fort) * smooth(Z.SCHNITT, Z.SCHNITT + 0.5, t) : 0); setz(3, vor(hals, 2), 4, 0.8 * smooth(Z.TRINKT + 1, Z.TRINKT + 2.5, t) * (1 - smooth(Z.TRINKT + 6, Z.TRINKT + 9, t)));
    setz(4, vor(K.position, -9), gross * 4.6, ab ? (0.35 * smooth(Z.AUFSTIEG, Z.AUFSTIEG + 5, t) + 0.5 * this.dunkel) * (1 - weg) : 0); setz(5, vor(s.position, -3), gr * 4.4, s.visible ? 0.6 * sDa : 0); setz(6, vor(m.position, -3), 24, 0.34 * mDa);
    for (let i = 7; i < S.n; i++) { const l = (zeit * 0.35 + i * 0.377) % 1, r = Math.sin(i * 12.9) * 1.6, k = Math.sin(Math.PI * l); S.setze(i, mix(F.o.position.x, SITZ.x + 20 * steigt - 12 * steigt, l) + r, F.o.position.y - 1 - 9 * l * steigt, F.o.position.z + r, 1 + 1.6 * k, 0, steigt > 0.02 ? 0.55 * k * (1 - fort) * smooth(0, 0.3, steigt) : 0); }
    S.fertig();
  }
}
