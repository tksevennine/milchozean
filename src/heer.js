// Die beiden Heere: Blöcke mit verschiedenen Waffen, Reiterei, Elefanten, Streitwagen, Banner.
// Nah ausgearbeitet, ab gut hundert Metern vereinfacht, in der Tiefe als gemalte Reihen.
import * as THREE from 'three';
import { gelaende, rng, KURU, clamp, mix } from './world.js';
import { malfarbe, tusche } from './paint.js';
import { V, dreh } from './geo.js';
import { Sammler, lage, kugel, ring } from './form.js';
import { pferd, elefant } from './tiere.js';
import { rad } from './wagen.js';
import { schlank } from './geraet.js';

const TUCH = '#fefefe', GOLD = '#c39a4a', STAHL = '#8f9296', HOLZ = '#7a5a3c';
// Pandavas im Westen hell und erdig, Kauravas im Osten dunkler
const SEITEN = [
  { art: 'pandava', s: -1, tuch: ['#d9a24a', '#e2d3ac', '#7f9a6b', '#cf7f3f', '#c9b277', '#8fa9a0', '#d4b06a'], haut: '#b98a63', kopf: '#c4553a', leder: '#96352a', decke: '#c98a35', banner: ['#d89a3c', '#e6d9b4', '#6f9170'] },
  { art: 'kaurava', s: 1, tuch: ['#8c3529', '#5b4a72', '#3f5a6b', '#7a2f45', '#58604a', '#a04c33', '#4b4f66'], haut: '#a87a58', kopf: '#3f3a46', leder: '#26201e', decke: '#7a2c3c', banner: ['#a02f25', '#4a3c60', '#8c3529'] },
];

// Krieger im langen Rock, Blick +x. waffe: speer, bogen, schwert, keule, axt, horn
function krieger(s, S, waffe, f, { sitz = false } = {}) {
  const o = { seg: f ? 8 : 5, n: f ? 2 : 1 }, haut = S.haut;
  if (!sitz) s.R(f ? [[0, 0.1, 0, 0.27, 0.27], [0, 0.45, 0, 0.21, 0.2], [0, 0.95, 0, 0.145, 0.125]] : [[0, 0, 0, 0.27, 0.27], [0, 0.95, 0, 0.15, 0.13]], TUCH, o);
  else for (const z of f ? [-1, 1] : []) s.R([[0, 0.95, z * 0.1, 0.09, 0.1], [0.16, 0.78, z * 0.32, 0.09, 0.1], [0.08, 0.4, z * 0.38, 0.055, 0.06], [0.14, 0.32, z * 0.38, 0.03, 0.03]], TUCH, { seg: 6, n: 2 });
  s.R([[0, 0.93, 0, 0.145, 0.125], [0, 1.2, 0, 0.17, 0.125], [0, 1.4, 0, 0.18, 0.1], [0, 1.47, 0, 0.07, 0.06]], TUCH, o);
  if (f) {
    s.K(ring(0.135, 0.035, 5, 12), S.kopf, [0, 0.96, 0], [Math.PI / 2, 0, 0], [0.95, 1.1, 1]); s.R([[0.12, 0.95, 0.03, 0.045, 0.02], [0.2, 0.55, 0.04, 0.055, 0.015]], S.kopf, { seg: 5, n: 1 });
    if (!sitz) for (const z of [-1, 1]) s.K(kugel(6, 4), '#5b3b2c', [0.07, 0.05, z * 0.1], undefined, [0.13, 0.05, 0.055]);
    s.K(kugel(9, 6), haut, [0.015, 1.62, 0], undefined, [0.1, 0.13, 0.085]); s.K(new THREE.ConeGeometry(0.022, 0.06, 4), haut, [0.115, 1.61, 0], [0, 0, 0.3]);
    for (const z of [-1, 1]) { s.K(kugel(6, 4), '#1e1815', [0.093, 1.635, z * 0.037], [0, -z * 0.5, 0], [0.01, 0.009, 0.02]); s.K(kugel(5, 4), '#241815', [0.098, 1.565, z * 0.028], [z * 0.3, 0, 0], [0.014, 0.01, 0.034]); }
  } else s.K(new THREE.OctahedronGeometry(1), haut, [0.01, 1.61, 0], undefined, [0.115, 0.15, 0.1]);
  // Helm mit Spitze oder Turban
  if (waffe === 'bogen' || waffe === 'horn' || waffe === 'keule') { s.K(f ? kugel(9, 6) : new THREE.OctahedronGeometry(1), S.kopf, [-0.02, 1.73, 0], [0, 0, 0.2], f ? [0.135, 0.085, 0.125] : [0.16, 0.11, 0.15]); if (f) s.K(kugel(6, 5), GOLD, [0.09, 1.77, 0], undefined, [0.025, 0.05, 0.025]); }
  else { s.K(dreh([[0.115, 0], [0.11, 0.08], [0.05, 0.16], [0.015, 0.2], [0, 0.3]], f ? 10 : 4), STAHL, [0, 1.68, 0]); if (f) s.K(ring(0.112, 0.016, 4, 14), GOLD, [0, 1.69, 0], [Math.PI / 2, 0, 0]); }
  const arm = (z, e, h) => s.R(f ? [[0, 1.38, z * 0.18, 0.055, 0.055], [...e, 0.045, 0.045], [...h, 0.032, 0.032], [h[0] * 1.08, h[1] + 0.02, h[2], 0.03, 0.03]] : [[0, 1.38, z * 0.18, 0.055, 0.055], [...h, 0.045, 0.045]], f ? (p) => (Math.hypot(p.x - h[0], p.y - h[1], p.z - h[2]) < 0.1 ? haut : TUCH_ARM) : TUCH, { seg: f ? 6 : 3, n: f ? 2 : 1, seite: [0, 0, 1] });
  const stab = (x, z, y0, y1, r = 0.017) => s.K(new THREE.CylinderGeometry(r, r, y1 - y0, f ? 5 : 3, 1, !f), HOLZ, [x, (y0 + y1) / 2, z]);
  const schild = () => { s.K(f ? dreh([[0.31, 0], [0.3, 0.02], [0.18, 0.08], [0, 0.11]], 18) : new THREE.CylinderGeometry(0.31, 0.31, 0.04, 6), S.leder, [0.24, 1.08, -0.17], [0, 0, -Math.PI / 2]); if (f) { s.K(ring(0.305, 0.018, 4, 20), GOLD, [0.245, 1.08, -0.17], [0, Math.PI / 2, 0]); for (let i = 0; i < 4; i++) s.K(kugel(6, 4), GOLD, [0.325, 1.08 + Math.cos(i * 1.571 + 0.78) * 0.12, -0.17 + Math.sin(i * 1.571 + 0.78) * 0.12], undefined, [0.02, 0.03, 0.03]); } };
  if (waffe === 'speer') { arm(1, [0.02, 1.13, 0.3], [0.22, 1.15, 0.27]); arm(-1, [0.05, 1.12, -0.28], [0.2, 1.08, -0.17]); stab(0.24, 0.27, 0.05, 2.75); s.K(new THREE.ConeGeometry(0.045, 0.24, 4), STAHL, [0.24, 2.86, 0.27]); schild(); }
  if (waffe === 'schwert') { arm(1, [0.06, 1.14, 0.3], [0.26, 1.25, 0.25]); arm(-1, [0.05, 1.12, -0.28], [0.2, 1.08, -0.17]); s.K(new THREE.BoxGeometry(0.05, 0.78, 0.014), '#a9adb0', [0.36, 1.66, 0.25], [0, 0, -0.22]); schild(); if (f) s.K(new THREE.BoxGeometry(0.14, 0.03, 0.05), GOLD, [0.275, 1.3, 0.25], [0, 0, -0.22]); }
  if (waffe === 'bogen') { arm(1, [-0.1, 1.2, 0.3], [0.05, 1.2, 0.16]); arm(-1, [0.18, 1.22, -0.24], [0.38, 1.3, -0.14]); s.R([[0.25, 0.65, -0.14, 0.01, 0.01], [0.4, 0.95, -0.14, 0.02, 0.02], [0.4, 1.3, -0.14, 0.024, 0.024], [0.4, 1.65, -0.14, 0.02, 0.02], [0.25, 1.95, -0.14, 0.01, 0.01]], '#8a5a34', { seg: f ? 5 : 3, n: f ? 3 : 1 }); if (f) { s.K(new THREE.CylinderGeometry(0.004, 0.004, 1.3, 3), '#e6dcc0', [0.25, 1.3, -0.14]); s.K(new THREE.CylinderGeometry(0.06, 0.05, 0.5, 7), S.leder, [-0.17, 1.25, 0.05], [0.25, 0, 0.1]); for (const z of [-1, 0, 1]) s.K(new THREE.BoxGeometry(0.012, 0.16, 0.03), '#e6dcc0', [-0.2, 1.57, 0.12 + z * 0.03], [0.25, 0, 0.1]); } }
  if (waffe === 'keule') { arm(1, [-0.02, 1.15, 0.31], [0.16, 1.2, 0.3]); arm(-1, [0.04, 1.12, -0.3], [0.16, 0.98, -0.2]); stab(0.17, 0.3, 1.05, 1.75, 0.022); s.K(f ? kugel(9, 7) : new THREE.OctahedronGeometry(1), GOLD, [0.17, 1.86, 0.3], undefined, [0.13, 0.16, 0.13]); }
  if (waffe === 'axt') { arm(1, [0.02, 1.13, 0.3], [0.22, 1.15, 0.27]); arm(-1, [0.05, 1.12, -0.28], [0.2, 1.0, 0.05]); stab(0.23, 0.27, 0.35, 2.05, 0.02); s.K(new THREE.CylinderGeometry(0.2, 0.2, 0.03, f ? 12 : 5, 1, false, 0, Math.PI), STAHL, [0.25, 1.9, 0.27], [Math.PI / 2, 0, 0]); }
  if (waffe === 'horn') { arm(1, [0.08, 1.2, 0.27], [0.2, 1.5, 0.1]); arm(-1, [0.05, 1.12, -0.28], [0.2, 1.42, -0.05]); s.R([[0.12, 1.56, 0, 0.012, 0.012], [0.4, 1.66, 0, 0.022, 0.022], [0.8, 1.9, 0, 0.04, 0.04], [0.98, 2.12, 0, 0.11, 0.11]], GOLD, { seg: f ? 8 : 4, n: f ? 3 : 1 }); }
}
const TUCH_ARM = '#cdbf9f';

function wagenKlein(s, S, f) {
  rad(s, -0.3, -0.85, 0.72, false, S.decke); rad(s, -0.3, 0.85, 0.72, false, S.decke);
  s.K(new THREE.BoxGeometry(1.6, 0.14, 1.3), GOLD, [-0.2, 0.86, 0]);
  for (const z of [-1, 1]) s.K(new THREE.BoxGeometry(1.5, 0.42, 0.06), S.decke, [-0.2, 1.12, z * 0.62]); s.K(new THREE.BoxGeometry(0.06, 0.55, 1.3), GOLD, [0.58, 1.18, 0]);
  s.K(new THREE.CylinderGeometry(0.03, 0.03, 2.6, 5), HOLZ, [-0.85, 2.2, 0]); s.K(dreh([[0.95, 0], [0.9, 0.1], [0.5, 0.36], [0.07, 0.48], [0, 0.72]], f ? 18 : 7), S.decke, [-0.45, 3.4, 0]); if (f) s.K(ring(0.94, 0.03, 4, 20), GOLD, [-0.45, 3.41, 0], [Math.PI / 2, 0, 0]);
  s.R([[0.5, 0.85, 0, 0.04, 0.04], [3.2, 1.25, 0, 0.04, 0.04]], HOLZ, { seg: 5, n: 1 });
  s.gruppe(lage([-0.35, 0.93, 0]), () => krieger(s, S, 'bogen', f)); s.gruppe(lage([0.3, 0.93, 0.1], [0, 0, 0], 0.92), () => krieger(s, S, 'axt', 0));
  for (const z of [-0.45, 0.45]) s.gruppe(lage([2.4, 0, z]), () => pferd(s, { fell: '#e6dac2', maehne: '#8a7660', decke: S.decke, fein: 0, hebt: [z < 0 ? 0.7 : 0, z > 0 ? 0.3 : 0] }));
}

// Gemalte Reihe für die Tiefe des Heeres
function reihenbild(S, r, nr) {
  const B = 1024, H = 256, c = document.createElement('canvas'); c.width = B; c.height = H; const g = c.getContext('2d'); g.lineJoin = g.lineCap = 'round';
  const tinte = '#38271f', K = (f, w = 2) => { g.fillStyle = f; g.fill(); if (w) { g.lineWidth = w; g.strokeStyle = tinte; g.stroke(); } };
  const mann = (x, y, h, tuch, art) => { // h Körpergröße in Bildpunkten
    const u = h / 1.8; g.lineWidth = 2.4; g.strokeStyle = tinte;
    if (art < 2) { g.beginPath(); g.moveTo(x + 0.3 * u, y); g.lineTo(x + 0.3 * u, y - 2.7 * u); g.stroke(); g.beginPath(); g.moveTo(x + 0.3 * u, y - 3.0 * u); g.lineTo(x + 0.36 * u, y - 2.7 * u); g.lineTo(x + 0.24 * u, y - 2.7 * u); g.closePath(); K('#a9adb0', 1); if (art === 1) { g.beginPath(); g.moveTo(x + 0.3 * u, y - 2.62 * u); g.lineTo(x + 0.95 * u, y - 2.45 * u); g.lineTo(x + 0.3 * u, y - 2.25 * u); K(S.banner[0], 1); } }
    g.beginPath(); g.moveTo(x - 0.3 * u, y); g.lineTo(x - 0.2 * u, y - 1.38 * u); g.quadraticCurveTo(x, y - 1.55 * u, x + 0.2 * u, y - 1.38 * u); g.lineTo(x + 0.3 * u, y); K(tuch);
    g.beginPath(); g.moveTo(x - 0.2 * u, y - 0.95 * u); g.lineTo(x + 0.2 * u, y - 0.95 * u); g.lineWidth = 4; g.strokeStyle = S.kopf; g.stroke();
    g.beginPath(); g.ellipse(x, y - 1.63 * u, 0.12 * u, 0.15 * u, 0, 0, 7); K(S.haut, 1.6); g.beginPath(); g.moveTo(x - 0.08 * u, y - 1.57 * u); g.lineTo(x + 0.08 * u, y - 1.57 * u); g.lineWidth = 1.6; g.strokeStyle = tinte; g.stroke();
    g.beginPath(); if (art === 2) g.ellipse(x, y - 1.76 * u, 0.17 * u, 0.1 * u, 0, 0, 7); else { g.moveTo(x - 0.14 * u, y - 1.67 * u); g.quadraticCurveTo(x - 0.12 * u, y - 1.86 * u, x, y - 2.0 * u); g.quadraticCurveTo(x + 0.12 * u, y - 1.86 * u, x + 0.14 * u, y - 1.67 * u); } K(art === 2 ? S.kopf : '#8f9296', 1.6);
    if (art === 0) { g.beginPath(); g.arc(x - 0.1 * u, y - 1.05 * u, 0.24 * u, 0, 7); K(S.leder); g.beginPath(); g.arc(x - 0.1 * u, y - 1.05 * u, 0.07 * u, 0, 7); K(GOLD, 0); }
    if (art === 2) { g.beginPath(); g.arc(x - 0.35 * u, y - 1.2 * u, 0.62 * u, -1.1, 1.1); g.lineWidth = 3; g.strokeStyle = '#6d4527'; g.stroke(); }
  };
  const elef = (x, y, u) => {
    g.beginPath(); g.moveTo(x - 0.75 * u, y); g.lineTo(x - 0.95 * u, y - 1.9 * u); g.quadraticCurveTo(x, y - 3.2 * u, x + 0.95 * u, y - 1.9 * u); g.lineTo(x + 0.75 * u, y); g.lineTo(x + 0.35 * u, y); g.lineTo(x + 0.3 * u, y - u); g.lineTo(x - 0.3 * u, y - u); g.lineTo(x - 0.35 * u, y); K('#8d8a86');
    g.beginPath(); g.moveTo(x - 0.85 * u, y - 2.0 * u); g.quadraticCurveTo(x, y - 3.3 * u, x + 0.85 * u, y - 2.0 * u); g.lineTo(x + 0.7 * u, y - 1.2 * u); g.lineTo(x - 0.7 * u, y - 1.2 * u); K(S.decke);
    for (const a of [-1, 1]) { g.beginPath(); g.ellipse(x + a * 0.68 * u, y - 2.15 * u, 0.38 * u, 0.52 * u, a * 0.2, 0, 7); K('#a08f86'); }
    g.beginPath(); g.ellipse(x, y - 2.3 * u, 0.5 * u, 0.58 * u, 0, 0, 7); K('#96928d'); g.beginPath(); g.moveTo(x - 0.2 * u, y - 2.0 * u); g.quadraticCurveTo(x - 0.12 * u, y - 1.1 * u, x - 0.04 * u, y - 0.45 * u); g.lineTo(x + 0.12 * u, y - 0.45 * u); g.quadraticCurveTo(x + 0.14 * u, y - 1.2 * u, x + 0.2 * u, y - 2.0 * u); K('#96928d');
    g.beginPath(); g.moveTo(x - 0.3 * u, y - 2.75 * u); g.lineTo(x + 0.3 * u, y - 2.75 * u); g.lineTo(x, y - 2.2 * u); K(GOLD); for (const a of [-1, 1]) { g.beginPath(); g.moveTo(x + a * 0.25 * u, y - 1.8 * u); g.quadraticCurveTo(x + a * 0.42 * u, y - 1.3 * u, x + a * 0.36 * u, y - 1.1 * u); g.lineWidth = 6; g.strokeStyle = tinte; g.stroke(); g.lineWidth = 3.4; g.strokeStyle = '#efe6d0'; g.stroke(); }
    mann(x, y - 2.75 * u, 1.35 * u, S.tuch[0], 2);
  };
  const reiter = (x, y, u) => { mann(x, y - 0.75 * u, 1.7 * u, S.tuch[(r() * 7) | 0], (r() * 3) | 0); const f = ['#e6dac2', '#8a6a4c', '#5d463a', '#b0a08a'][(r() * 4) | 0]; g.beginPath(); g.moveTo(x - 0.24 * u, y); g.lineTo(x - 0.3 * u, y - 1.1 * u); g.quadraticCurveTo(x, y - 1.6 * u, x + 0.3 * u, y - 1.1 * u); g.lineTo(x + 0.24 * u, y); g.lineTo(x + 0.1 * u, y); g.lineTo(x + 0.08 * u, y - 0.75 * u); g.lineTo(x - 0.08 * u, y - 0.75 * u); g.lineTo(x - 0.1 * u, y); K(f); g.beginPath(); g.moveTo(x - 0.13 * u, y - 1.75 * u); g.lineTo(x + 0.13 * u, y - 1.75 * u); g.lineTo(x + 0.08 * u, y - 1.12 * u); g.lineTo(x - 0.08 * u, y - 1.12 * u); K(f); };
  const u = 42, y = H - 2; let tuch = S.tuch[nr % 7];
  if (nr === 1) for (let i = 0; i < 5; i++) elef(B * (i + 0.5) / 5, y, u * 1.05);
  if (nr === 2) for (let i = 0; i < 14; i++) reiter(B * (i + 0.5) / 14, y, u);
  if (nr !== 2) for (const [dy, n, k] of [[-14, 27, 0.92], [0, 27, 1]]) for (let i = 0; i < n; i++) { const x = B * (i + (dy ? 0.5 : 0) + 0.25) / n; if (nr === 1 && Math.abs(((x / B) * 5) % 1 - 0.5) < 0.27) continue; if (i % 9 === 0) tuch = S.tuch[(r() * 7) | 0]; mann(x, y + dy, 1.8 * u * k * (0.97 + r() * 0.06), tuch, nr === 3 ? 2 : r() < 0.1 ? 1 : 0); }
  const t = new THREE.CanvasTexture(c); t.wrapS = THREE.RepeatWrapping; t.anisotropy = 4;
  // alphaTest braucht Farbe unter den durchsichtigen Rändern
  return t;
}

const TOENEN = { kopf: 'attribute float aBone; attribute vec3 aTuch;', main: 'vC=mix(vC,vC*aTuch,aBone); float sw=uZeit*1.15+instanceMatrix[3].x*1.7+instanceMatrix[3].z*2.3; p.x+=sin(sw)*.012*p.y; p.z+=cos(sw*.8)*.01*p.y;' };

export class Heere {
  constructor() {
    this.gruppe = new THREE.Group(); this.stuecke = [];
    this.mat = malfarbe({ vert: TOENEN }); this.linie = tusche({ vert: TOENEN, dicke: 0.8 });
    SEITEN.forEach((S, i) => { this.baue(S, rng(90 + i)); });
  }
  geo(bau, ton = TUCH) { return [1, 0].map((f) => { const s = new Sammler(ton); bau(s, f); return schlank(s.fertig()); }); }
  // Exemplare nach Abschnitten bündeln, je Abschnitt eine feine und eine grobe Fassung
  schar(geos, liste, weit) {
    const teile = new Map(); for (const e of liste) { const k = Math.floor(e.z / 45); if (!teile.has(k)) teile.set(k, []); teile.get(k).push(e); }
    for (const es of teile.values()) {
      const tuch = new THREE.InstancedBufferAttribute(new Float32Array(es.length * 3), 3), c = new THREE.Color(); es.forEach((e, i) => c.set(e.f).toArray(tuch.array, i * 3));
      const st = { mitte: V(), r: 0, fein: null, grob: null, weit };
      geos.forEach((g, k) => {
        const q = new THREE.BufferGeometry(); for (const [n, a] of Object.entries(g.attributes)) q.setAttribute(n, a); q.setIndex(g.index); // Puffer gemeinsam nutzen
        q.setAttribute('aTuch', tuch); const o = new THREE.Group();
        for (const m of k ? [this.mat] : [this.mat, this.linie]) { const I = new THREE.InstancedMesh(q, m, es.length); es.forEach((e, i) => I.setMatrixAt(i, e.m)); I.computeBoundingSphere(); o.add(I); st.mitte.copy(I.boundingSphere.center); }
        st[k ? 'grob' : 'fein'] = o; o.visible = !!k; this.gruppe.add(o);
      });
      st.ecken = es.map((e) => [e.x, e.z]); this.stuecke.push(st);
    }
  }
  baue(S, r) {
    const blick = S.s > 0 ? Math.PI : 0, listen = {}, W = 1.45, banner = [];
    const setz = (art, x, z, f, gr = W, dreh = 0) => { (listen[art] ||= []).push({ x: S.s * x, z, f, m: lage([S.s * x, gelaende(S.s * x, z) - 0.02, z], [0, blick + (r() - 0.5) * 0.16 + dreh, 0], gr * (0.96 + r() * 0.08)) }); };
    const wahl = (a) => a[(r() * a.length) | 0], fell = ['#ffffff', '#b98f68', '#7d6250', '#cfc3b2', '#a08872', '#e9c795'];
    const waffen = S.s < 0 ? ['speer', 'bogen', 'schwert', 'speer', 'keule', 'axt'] : ['schwert', 'speer', 'axt', 'bogen', 'speer', 'keule'];
    // Schlachtordnung: Fußvolk in Blöcken vorn, in den Lücken Streitwagen und Elefanten, dahinter Reiterei und weitere Blöcke
    const ENDE = 800; let z = 402, b = 0;
    while (z < ENDE) {
      const tief = 20.5, tuch = S.tuch[b % 7], wf = waffen[b % 6], bogenlinie = KURU.halb + 1.5 * Math.sin(z * 0.05);
      for (let i = 0; i < 6; i++) for (let k = 0; k < 9; k++) setz(wf, bogenlinie + i * 2.3 + (r() - 0.5) * 0.25, z + 0.8 + k * 2.22 + (r() - 0.5) * 0.25, tuch);
      setz('horn', bogenlinie - 2.4, z + tief / 2, S.tuch[(b + 3) % 7], W * 1.03);
      for (const zz of [z + 1, z + tief - 1.5]) banner.push([bogenlinie + 1, zz, 1, b]);
      const luecke = z + tief + 4.6;
      if (b % 3 === 0) setz('elefant', bogenlinie + 4.5, luecke, '#ffffff', 1.34); else if (b % 3 === 1) setz('wagen', bogenlinie + 3, luecke, '#ffffff', 1.34); else for (const [dx, dz] of [[0, -1.3], [0.8, 1.5], [4, -1.1], [4.6, 1.6]]) setz('reiter', bogenlinie + 1.5 + dx, luecke + dz, wahl(fell), 1.34);
      // zweites Treffen
      for (let i = 0; i < 2; i++) for (let k = 0; k < 8; k++) if (r() < 0.93) setz('reiter', bogenlinie + 20 + i * 5.2 + r() * 0.8, z + 1.5 + k * 3.6 + r() * 0.5, wahl(fell), 1.34);
      const wf2 = waffen[(b + 2) % 6], t2 = S.tuch[(b + 2) % 7];
      for (let i = 0; i < 6; i++) for (let k = 0; k < 11; k++) setz(wf2, bogenlinie + 34 + i * 2.6, z + 1.5 + k * 2.6 + (r() - 0.5) * 0.3, t2);
      if (b % 2 === 0) for (const dz of [4, 16]) setz('elefant', bogenlinie + 58, z + dz, '#ffffff', 1.42); else for (const dz of [4, 16]) setz('wagen', bogenlinie + 56, z + dz, '#ffffff', 1.34);
      for (let i = 0; i < 4; i++) banner.push([bogenlinie + 16 + i * 14 + r() * 5, z + r() * 24, 1.15 + r() * 0.3, b + i]);
      z += tief + 9.4; b++;
    }
    for (const w of ['speer', 'bogen', 'schwert', 'keule', 'axt', 'horn']) if (listen[w]) this.schar(this.geo((s, f) => krieger(s, S, w, f)), listen[w], 74);
    const FELL = '#fefdfc';
    this.schar(this.geo((s, f) => { pferd(s, { fell: FELL, maehne: '#5b4636', decke: S.decke, fein: f, hebt: [0.6, 0], zaum: S.kopf }); s.gruppe(lage([-0.12, 0.62, 0]), () => { const S2 = { ...S }; const ab = s.t.length; krieger(s, S2, 'speer', f, { sitz: true }); for (const g of s.t.slice(ab)) { const c = g.attributes.color, a = g.attributes.aBone, q = new THREE.Color(S.tuch[1]), w = new THREE.Color(TUCH); for (let i = 0; i < c.count; i++) { a.setX(i, 0); if (Math.abs(c.getX(i) - w.r) < 1e-3 && Math.abs(c.getZ(i) - w.b) < 1e-3) c.setXYZ(i, q.r, q.g, q.b); } } }); }, FELL), listen.reiter, 74);
    this.schar(this.geo((s, f) => elefant(s, { decke: S.decke, haut: '#8d8a86', fein: f, krieger: () => { s.gruppe(lage([0.1, 2.35, 0]), () => krieger(s, { ...S }, 'bogen', f, { sitz: true })); s.gruppe(lage([0.85, 2.1, 0], [0, 0, 0], 0.9), () => krieger(s, S, 'axt', 0, { sitz: true })); } }), '#none'), listen.elefant, 100);
    this.schar(this.geo((s, f) => wagenKlein(s, S, f), '#none'), listen.wagen, 100);
    this.banner(S, banner); this.reihen(S, r);
  }
  banner(S, liste) {
    const s = new Sammler(); s.K(new THREE.CylinderGeometry(0.035, 0.045, 5.4, 5), HOLZ, [0, 2.7, 0]); s.K(new THREE.ConeGeometry(0.09, 0.4, 5), STAHL, [0, 5.55, 0]);
    const geo = s.fertig(), tuch = new THREE.PlaneGeometry(1, 1, 9, 2), p = tuch.attributes.position;
    for (let i = 0; i < p.count; i++) { const t = p.getX(i) + 0.5; p.setXYZ(i, 0, 4.75 + p.getY(i) * 1.1 * (1 - t * 0.96), t * 2.1); }
    tuch.computeVertexNormals();
    const st = new THREE.InstancedMesh(geo, malfarbe(), liste.length), fl = new THREE.InstancedMesh(tuch, malfarbe({ farben: false, side: THREE.DoubleSide, vert: { main: 'float bt=p.z, bw=bt*2.8-uZeit*3.+instanceMatrix[3].x+instanceMatrix[3].z*.7; p.x+=sin(bw)*.16*bt*.6; p.y-=.07*bt*bt; n=normalize(vec3(1.,0.,-cos(bw)*.35));' }, frag: { main: 'randK=0.; N=normalize(N+uSonne*1.6);' } }), liste.length);
    liste.forEach(([x, z, g, n], i) => { const m = lage([S.s * x, gelaende(S.s * x, z), z], [0, 0.4, 0], g); st.setMatrixAt(i, m); fl.setMatrixAt(i, m); fl.setColorAt(i, new THREE.Color(S.banner[n % 3])); });
    st.computeBoundingSphere(); fl.computeBoundingSphere(); this.gruppe.add(st, fl);
  }
  // Tiefe des Heeres: aufgestellte gemalte Reihen, seitlich hinter den Blöcken und südlich bis in den Dunst
  reihen(S, r) {
    const B = 27, H = 6.75, texte = [0, 1, 2, 3].map((n) => reihenbild(S, r, n)), sorten = [[], [], [], []];
    const karte = (x, z, gier, gr = 1) => { const n = [0, 0, 3, 2, 0, 1][(r() * 6) | 0]; sorten[n].push(lage([S.s * x, gelaende(S.s * x, z) - 0.05, z], [0, gier, 0], [gr * (r() < 0.5 ? -1 : 1), gr, 1])); };
    for (let i = 0; i < 9; i++) for (let z = 402; z < 800; z += 8.2 + i * 0.5) karte(113 + i * 18.4, z + (r() - 0.5) * 1.5, Math.PI + S.s * 0.78);
    for (let z = 806; z < 1750; z += 6.5 + (z - 806) * 0.03) { const innen = KURU.halb + (z - 800) * -0.012; for (let x = innen + B / 2 + (r() - 0.5) * 3; x < 330 + (z - 800) * 0.35; x += B) karte(x, z + (r() - 0.5) * 2, Math.PI + S.s * 0.12); }
    const g = new THREE.PlaneGeometry(B, H); g.translate(0, H / 2, 0);
    sorten.forEach((ms, n) => {
      const mat = malfarbe({ farben: false, side: THREE.DoubleSide, uniforms: { uReihe: { value: texte[n] } }, frag: { kopf: 'uniform sampler2D uReihe;', main: 'vec4 t=texture2D(uReihe,vUv); if(t.a<.5) discard; c=t.rgb/max(t.a,.6); N=normalize(vec3(.35,.75,.55)); randK=0.;' } });
      const I = new THREE.InstancedMesh(g, mat, ms.length); ms.forEach((m, i) => I.setMatrixAt(i, m)); I.computeBoundingSphere(); this.gruppe.add(I);
    });
  }
  // nah fein, fern grob
  schritt(p) {
    for (const s of this.stuecke) {
      let d = 1e9; for (let i = 0; i < s.ecken.length; i += 6) d = Math.min(d, Math.hypot(s.ecken[i][0] - p.x, s.ecken[i][1] - p.z));
      const nah = d < (s.fein.visible ? s.weit * 0.72 : s.weit * 0.62); s.fein.visible = nah; s.grob.visible = !nah;
    }
  }
}
