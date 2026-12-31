// Die tausend Kühe mit Gold an den Hörnern (Brihadaranyaka Upanishad 3.1.1).
// Jede Kuh hat einen Platz im Gehege. Beim Forttreiben rückt die ganze Herde zum Tor hin nach und zieht dann in einem langen Zug über den Hügel.
import * as THREE from 'three';
import { rng, hofY, smooth, clamp, mix } from './world.js';
import { malfarbe, tusche } from './paint.js';
import { V, dreh } from './geo.js';
import { Sammler, kugel, ring } from './form.js';

export const GEHEGE = { x0: 26, x1: 110, z0: -76, z1: 28, tor: [62, -78] };
const ZAHL = 1000, GROSS = 1.7, TAKT = 0.1, TEMPO = 6, R0 = 9, REIHE = 7;
const FELL = '#fefdfc', GOLD = '#d2a53f', GOLD2 = '#e6c45f';

// Zebukuh, Blick nach +x, Maße in Metern. f: 0 fern, 1 mittel, 2 nah
function kuh(f) {
  const s = new Sammler(FELL), o = { seg: [5, 7, 12][f], n: [1, 1, 3][f] }, b = { seg: [3, 4, 7][f], n: [1, 1, 2][f] };
  s.R(f ? [[0.8, 1.02, 0, 0.05, 0.1], [0.7, 1.02, 0, 0.17, 0.28], [0.45, 1.0, 0, 0.25, 0.35], [0, 0.98, 0, 0.29, 0.35], [-0.42, 1.03, 0, 0.28, 0.31], [-0.72, 1.07, 0, 0.2, 0.25], [-0.86, 1.08, 0, 0.05, 0.1]] : [[0.78, 1.04, 0, 0.12, 0.2], [0.3, 1.0, 0, 0.28, 0.36], [-0.5, 1.03, 0, 0.28, 0.32], [-0.84, 1.07, 0, 0.1, 0.16]], FELL, o);
  s.K(f ? kugel(f > 1 ? 12 : 6, f > 1 ? 8 : 4) : new THREE.OctahedronGeometry(1), FELL, [0.43, 1.35, 0], [0, 0, 0.25], [0.21, 0.18, 0.11]); // Buckel
  s.R(f ? [[0.5, 1.1, 0, 0.16, 0.27], [0.82, 1.22, 0, 0.105, 0.2], [1.06, 1.4, 0, 0.085, 0.12]] : [[0.55, 1.1, 0, 0.15, 0.24], [1.06, 1.4, 0, 0.09, 0.13]], FELL, o);
  if (f) s.R([[0.42, 0.74, 0, 0.04, 0.12], [0.76, 0.86, 0, 0.026, 0.17], [1.02, 1.14, 0, 0.02, 0.1]], FELL, b); // Wamme
  s.R(f ? [[1.0, 1.47, 0, 0.06, 0.07], [1.08, 1.46, 0, 0.1, 0.11], [1.2, 1.34, 0, 0.082, 0.1], [1.34, 1.18, 0, 0.058, 0.07], [1.42, 1.09, 0, 0.055, 0.056], [1.455, 1.05, 0, 0.03, 0.03]] : [[1.02, 1.47, 0, 0.1, 0.11], [1.43, 1.08, 0, 0.055, 0.055]], f ? (p) => (p.y < 1.115 ? '#6b5148' : FELL) : FELL, o);
  for (const z of [-1, 1]) {
    if (f) s.R([[1.04, 1.45, z * 0.08, 0.04, 0.02], [1.02, 1.42, z * 0.2, 0.06, 0.018], [1.0, 1.35, z * 0.32, 0.008, 0.006]], FELL, { ...b, seite: [1, 0, 0] });
    // geschwungene Hörner, oben Gold
    const h = [[1.05, 1.53, z * 0.06, 0.034, 0.034], [1.03, 1.66, z * 0.16, 0.03, 0.03], [1.03, 1.82, z * 0.21, 0.023, 0.023], [1.06, 1.97, z * 0.17, 0.014, 0.014], [1.08, 2.06, z * 0.13, 0.004, 0.004]];
    s.R(f ? h : [[1.05, 1.52, z * 0.06, 0.05, 0.05], [1.03, 1.8, z * 0.21, 0.05, 0.05], [1.08, 2.08, z * 0.13, 0.012, 0.012]], f ? (p) => (p.y > 1.86 ? GOLD2 : '#5d4a3c') : GOLD2, { ...b, n: [1, 1, 3][f] });
    // an jedem Horn fünf Goldstücke, zusammen zehn
    if (f) for (let i = f > 1 ? 0 : 1; i < 5; i += f > 1 ? 1 : 2) { const y = 1.6 + i * 0.062, zz = 0.12 + 0.09 * Math.sin((i / 4) * 1.57), r = 0.044 - i * 0.003; s.K(f > 1 ? dreh([[0, 0], [1, 0.05], [1, 0.3], [0.5, 0.45], [0, 0.45]], 12) : new THREE.OctahedronGeometry(1.1), i % 2 ? GOLD : GOLD2, [1.035, y, z * (zz + 0.03)], [z * 1.57, 0, 0], [r * 1.25, r, r * 1.25]); }
    if (f) s.K(kugel(f > 1 ? 9 : 5, 4), '#241a16', [1.155, 1.42, z * 0.083], [0, 0, -0.9], [0.032, 0.02, 0.014]);
    const huf = (p) => (p.y < 0.09 ? '#4d3b31' : FELL);
    s.R(f ? [[0.5, 0.95, z * 0.15, 0.085, 0.14], [0.52, 0.55, z * 0.16, 0.058, 0.068], [0.5, 0.3, z * 0.16, 0.042, 0.046], [0.51, 0.08, z * 0.16, 0.05, 0.055], [0.53, 0, z * 0.16, 0.06, 0.07]] : [[0.5, 0.95, z * 0.15, 0.08, 0.12], [0.52, 0, z * 0.16, 0.055, 0.06]], huf, b);
    s.R(f ? [[-0.6, 1.0, z * 0.14, 0.11, 0.2], [-0.62, 0.66, z * 0.17, 0.075, 0.1], [-0.7, 0.42, z * 0.17, 0.045, 0.052], [-0.68, 0.1, z * 0.17, 0.05, 0.055], [-0.65, 0, z * 0.17, 0.06, 0.07]] : [[-0.62, 1.0, z * 0.14, 0.1, 0.16], [-0.67, 0, z * 0.17, 0.055, 0.06]], huf, b);
  }
  if (f) {
    s.K(kugel(8, 5), '#d9aa96', [-0.42, 0.7, 0], undefined, [0.19, 0.13, 0.13]);
    s.R([[-0.82, 1.24, 0, 0.03, 0.03], [-0.93, 1.05, 0, 0.022, 0.022], [-0.92, 0.6, 0, 0.018, 0.018], [-0.92, 0.45, 0, 0.045, 0.045], [-0.92, 0.26, 0, 0.006, 0.006]], (p) => (p.y < 0.52 ? '#4a372d' : FELL), b);
    // Blütenkranz und rote Decke
    s.K(ring(0.215, 0.034, f > 1 ? 6 : 3, f > 1 ? 20 : 7), (p) => (Math.sin(p.y * 60 + p.z * 70) > 0 ? '#d98a2f' : '#b5442f'), [0.79, 1.17, 0], [0, Math.PI / 2, 0.55], [0.72, 1.18, 1]);
  }
  if (f > 1) { s.K(ring(0.105, 0.011, 4, 14), '#a8402f', [1.13, 1.41, 0], [0, Math.PI / 2, 0.75], [0.95, 1.12, 1]); s.K(kugel(7, 5), GOLD2, [1.215, 1.46, 0], undefined, [0.022, 0.03, 0.03]); }
  // alles, was Fell ist, trägt die Farbe der einzelnen Kuh
  const g = s.fertig(), c = g.attributes.color, w = g.attributes.aBone; for (let i = 0; i < c.count; i++) w.setX(i, c.getX(i) > 0.985 && c.getZ(i) > 0.97 ? 1 : 0);
  return g;
}

const VERT = { kopf: 'attribute float aBone; attribute vec3 aTuch; attribute vec2 aGang;', main: `
  vC=mix(vC,vC*aTuch,aBone); float bein=smoothstep(.75,.05,p.y), ph=aGang.x+(p.x>0.?0.:1.7)+(p.z>0.?0.:3.1416), hals=smoothstep(.62,1.15,p.x);
  p.x+=sin(ph)*bein*aGang.y*.26; p.y+=max(0.,cos(ph))*bein*aGang.y*.1+aGang.y*.025*sin(aGang.x*2.);
  float nick=.05*sin(uZeit*.7+aGang.x*3.)*(1.-aGang.y)+.035*sin(aGang.x*2.+1.)*aGang.y; p.y+=nick*hals; p.z+=.06*sin(uZeit*.41+aGang.x*5.)*hals*(1.-aGang.y);
  if(p.x<-.88) p.z+=.11*sin(uZeit*2.1+aGang.x*4.)*smoothstep(1.1,.4,p.y);` };

const STUFEN = [{ bis: 30, max: 90, linie: true }, { bis: 62, max: 420, linie: true }, { bis: 1e9, max: ZAHL, linie: true }];

export class Herde {
  constructor() {
    this.gruppe = new THREE.Group();
    const r = rng(1008), G = GEHEGE, plaetze = [];
    const dx = 4.05, dz = 1.98;
    for (let j = 0, z = G.z1 - 1.6; z > G.z0 + 1.5; z -= dz, j++) for (let x = G.x0 + 2.4 + (j % 2) * 1.6; x < G.x1 - 2.2; x += dx) plaetze.push([x + (r() - 0.5) * 0.7, z + (r() - 0.5) * 0.35]);
    // gleichmäßig auf genau tausend ausdünnen
    while (plaetze.length > ZAHL) plaetze.splice((r() * plaetze.length) | 0, 1);
    this.zahl = plaetze.length;
    const [tx, tz] = G.tor, farben = ['#f3ead6', '#f3ead6', '#efe2c8', '#e3d6bf', '#d9c3a0', '#c9a27a', '#b98a63', '#a56f4c', '#9c968c', '#c8c2b6', '#7b5a48', '#5d4a42'];
    this.k = plaetze.map(([x, z]) => ({ x, z, d: Math.hypot(x - tx, z - tz) })).sort((a, b) => a.d - b.d).map((q, i) => ({ ...q, i, ux: (q.x - tx) / q.d, uz: (q.z - tz) / q.d, gier: (r() < 0.5 ? Math.PI : 0) + (r() - 0.5) * 0.5, f: new THREE.Color(farben[(r() * farben.length) | 0]), ph: r() * 6.28, gr: GROSS * (0.92 + r() * 0.16), seite: ((i % REIHE) - (REIHE - 1) / 2) * 1.75 + (r() - 0.5) * 0.7, gang: 0 }));
    this.R = this.k.map((q) => q.d); this.m0 = this.R.findIndex((d) => d > R0);
    this.weg = new THREE.CatmullRomCurve3([[tx, tz], [68, -92], [72, -116], [52, -142], [30, -160], [34, -186], [16, -212], [-6, -238], [-14, -280], [-16, -330]].map(([x, z]) => V(x, 0, z))); this.weg.arcLengthDivisions = 400; this.lang = this.weg.getLength();
    this.punkte = this.weg.getSpacedPoints(400);
    this.stufen = STUFEN.map((S, n) => {
      const geo = kuh(2 - n), tuch = new THREE.InstancedBufferAttribute(new Float32Array(S.max * 3), 3), gang = new THREE.InstancedBufferAttribute(new Float32Array(S.max * 2), 2);
      for (const a of [tuch, gang]) a.setUsage(THREE.DynamicDrawUsage); geo.setAttribute('aTuch', tuch); geo.setAttribute('aGang', gang);
      const netze = [new THREE.InstancedMesh(geo, malfarbe({ vert: VERT }), S.max)]; if (S.linie) netze.push(new THREE.InstancedMesh(geo, tusche({ vert: VERT, dicke: [0.9, 0.7, 0.35][n] }), S.max));
      if (netze[1]) netze[1].instanceMatrix = netze[0].instanceMatrix; netze[0].instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      for (const o of netze) { o.frustumCulled = false; this.gruppe.add(o); } return { ...S, netze, tuch, gang, n: 0 };
    });
    this.unten = 0;
  }
  // Ort einer Kuh, wenn schon n Kühe durch das Tor sind; false, wenn sie hinter dem Kamm verschwunden ist
  ort(q, n, aus) {
    const [tx, tz] = GEHEGE.tor, m = q.i - n;
    if (m >= this.m0) { const a = Math.floor(m), d = m >= this.R.length - 1 ? this.R.at(-1) : mix(this.R[a], this.R[a + 1], m - a), e = Math.min(d, q.d); aus.x = tx + q.ux * e; aus.z = tz + q.uz * e; return true; }
    const s = (this.m0 - m) * TAKT * TEMPO - R0, u = clamp(s / this.lang) * 400; if (s >= this.lang - 1) return false;
    const a = Math.min(399, Math.floor(u)), p = this.punkte[a], p2 = this.punkte[a + 1], l = Math.hypot(p2.x - p.x, p2.z - p.z), nx = -(p2.z - p.z) / l, nz = (p2.x - p.x) / l, w = smooth(-R0, 22, s), seite = q.seite * mix(0.55, 1, smooth(0, 30, s));
    // vor dem Tor auf dem eigenen Strahl, dahinter im Zug
    const g = Math.max(0, -s); aus.x = mix(p.x, p2.x, u - a) + nx * seite * w + q.ux * g; aus.z = mix(p.z, p2.z, u - a) + nz * seite * w + q.uz * g; return true;
  }
  // Abstand der letzten Kuh vom Tor, solange die Herde noch im Gehege ist, danach die Strecke auf dem Weg (negativ)
  hinten(n) { const m = this.zahl - 1 - n; return m >= this.m0 ? this.R[Math.min(this.R.length - 1, Math.floor(m))] : -((this.m0 - m) * TAKT * TEMPO - R0); }
  // seit: Sekunden seit dem Aufbruch (negativ: noch im Gehege); auge und vorn im örtlichen Maß
  schritt(seit, dt, auge, vorn, sofort) {
    const n = Math.max(0, seit) / TAKT * smooth(-1, 5, seit), zaehl = [0, 0, 0], aus = { x: 0, z: 0 }, sp = { x: 0, z: 0 }, los = seit > 0;
    for (const q of this.k) {
      if (!this.ort(q, n, aus)) continue;
      let gier = q.gier, ziel = 0;
      if (los && this.ort(q, n + 4, sp)) { const vx = sp.x - aus.x, vz = sp.z - aus.z, v = Math.hypot(vx, vz) / (4 * TAKT); if (v > 0.25) { const h = Math.atan2(-vz, vx), k = smooth(0.25, 1.4, v), ab = Math.atan2(Math.sin(h - gier), Math.cos(h - gier)); gier += ab * k; ziel = clamp(v / 3.2, 0, 1); q.ph += dt * (2.5 + 1.5 * v); } }
      q.gang = sofort ? ziel : q.gang + (ziel - q.gang) * (1 - Math.exp(-dt * 4));
      if (q.g === undefined || sofort) q.g = gier; else q.g += Math.atan2(Math.sin(gier - q.g), Math.cos(gier - q.g)) * (1 - Math.exp(-dt * 3.5));
      const rx = aus.x - auge.x, rz = aus.z - auge.z, d = Math.hypot(rx, rz); if (d > 7 && rx * vorn.x + rz * vorn.z < d * 0.35) continue; // hinter dem Betrachter
      let st = d < STUFEN[0].bis ? 0 : d < STUFEN[1].bis ? 1 : 2; while (zaehl[st] >= STUFEN[st].max) st++;
      const S = this.stufen[st], i = zaehl[st]++, c = Math.cos(q.g) * q.gr, sn = Math.sin(q.g) * q.gr, y = hofY(aus.x, aus.z);
      const steig = (hofY(aus.x + Math.cos(q.g), aus.z - Math.sin(q.g)) - y); // Körper folgt dem Hang
      const a = S.netze[0].instanceMatrix.array, j = i * 16; a[j] = c; a[j + 1] = steig * q.gr; a[j + 2] = -sn; a[j + 3] = 0; a[j + 4] = 0; a[j + 5] = q.gr; a[j + 6] = 0; a[j + 7] = 0; a[j + 8] = sn; a[j + 9] = 0; a[j + 10] = c; a[j + 11] = 0; a[j + 12] = aus.x; a[j + 13] = y - this.unten - 0.03; a[j + 14] = aus.z; a[j + 15] = 1;
      S.tuch.array[i * 3] = q.f.r; S.tuch.array[i * 3 + 1] = q.f.g; S.tuch.array[i * 3 + 2] = q.f.b; S.gang.array[i * 2] = q.ph; S.gang.array[i * 2 + 1] = q.gang;
    }
    this.stufen.forEach((S, i) => { for (const o of S.netze) { o.count = zaehl[i]; o.visible = zaehl[i] > 0; } S.netze[0].instanceMatrix.needsUpdate = S.tuch.needsUpdate = S.gang.needsUpdate = true; }); this.gezeichnet = zaehl;
  }
}
