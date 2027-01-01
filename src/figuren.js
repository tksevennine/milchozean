// Devas und Asuras: starre Glieder über elf Gelenkmatrizen, Hände und Füße per Zwei-Gelenk-IK
import * as THREE from 'three';
import { gelaende, rng, smooth, mix } from './world.js';
import { malfarbe, tusche, bild } from './paint.js';
import { V, teil, verbinde, dreh } from './geo.js';
import { BAHN, punkt, GROSS } from './vasuki.js';

const RUHIG = { jubel: 0, schau: 0, schatten: 0, gold: () => 0, hervor: { deva: 0, asura: 0 } };
const LEN = { bein: 0.45, arm: 0.31 }, N = 11;
const VERT = { kopf: `uniform mat4 uGelenk[${N}]; attribute float aBone;`, main: `mat4 G=uGelenk[int(aBone+.5)]; p=(G*vec4(p,1.)).xyz; n=mat3(G)*n;` };

function baue(art, i) {
  const T = [], deva = art === 'deva', gold = deva ? '#c39a4a' : '#a87f3c';
  const wahl = (a) => a[i % a.length];
  const haut = deva ? wahl(['#e3c39b', '#d9b48a', '#8fa9b5', '#e6cba6', '#dcb78f', '#e3c39b', '#c99f78', '#e6cba6', '#dcb78f'])
    : wahl(['#6b6a72', '#9a553c', '#55657a', '#7d4436', '#59606b', '#a0603f', '#4f5c72', '#87483a', '#66626c']);
  const tuch = deva ? wahl(['#d3a94f', '#e0cf9f', '#cf9a48', '#c98d5a', '#dcc27a', '#b9b07a', '#d8b25c', '#e3d6b0', '#cda052'])
    : wahl(['#8c3529', '#37506b', '#9a4a2f', '#5b3a4c', '#7a2c26', '#3d5c66', '#8a3f38', '#40466a', '#93502f']);
  const saum = deva ? wahl(['#8f3b2c', '#5f7a62', '#a2543a']) : wahl(['#c08a43', '#a87f3c', '#7c8a63']);
  const schal = deva ? wahl(['#7f9a80', '#a9503c', '#6f8f98', '#b4694a']) : wahl(['#3f5a55', '#a0683c', '#4a4f6e', '#7b3b30']);
  const K = (b, geo, f, p, ro, s) => { const g = teil(geo, f, p, ro, s).toNonIndexed(); g.setAttribute('aBone', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count).fill(b), 1)); T.push(g); };
  const kug = (a = 9, b = 7) => new THREE.SphereGeometry(1, a, b), ring = (R, t) => new THREE.TorusGeometry(R, t, 4, 12);
  const breit = deva ? 1 : 1.14;
  // Becken und Tuch
  K(0, dreh([[0, -0.2], [0.17, -0.2], [0.2, -0.08], [0.185, 0.04], [0.155, 0.1], [0, 0.1]], 16), tuch, [0, 0, 0], [0, 0, 0], [breit, 1, 0.88]);
  K(0, ring(0.165 * breit, 0.022), gold, [0, 0.085, 0], [Math.PI / 2, 0, 0], [1, 0.9, 1]);
  K(0, new THREE.BoxGeometry(0.1, 0.46, 0.03), saum, [0, -0.2, 0.17], [-0.1, 0, 0]); // Schärpe vorn
  K(0, new THREE.BoxGeometry(0.07, 0.34, 0.028), schal, [0.09, -0.13, 0.165], [-0.1, 0, 0.1]);
  // Rumpf
  K(1, dreh([[0, 0], [0.135, 0], [0.13, 0.1], [0.165, 0.24], [0.19, 0.36], [0.17, 0.45], [0.075, 0.5], [0.055, 0.58], [0, 0.58]], 18), haut, [0, 0, 0], [0, 0, 0], [breit * 1.05, 1, 0.7 * breit]);
  if (!deva) K(1, kug(), haut, [0, 0.13, 0.05], [0, 0, 0], [0.145, 0.13, 0.11]);
  K(1, ring(0.1, 0.02), gold, [0, 0.475, 0.025], [1.35, 0, 0], [1.1, 1, 1]);
  K(1, ring(0.14, 0.014), deva ? '#efe4c6' : gold, [0, 0.4, 0.05], [1.0, 0, 0], [0.95, 1.05, 1]);
  K(1, kug(8, 6), '#8f3226', [0, 0.315, 0.138 * breit], [0, 0, 0], [0.022, 0.03, 0.014]);
  // Schal über der Schulter, Enden wehen nach hinten
  K(1, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 10 }, (_, k) => { const e = (k / 10) * 6.2832, c = Math.cos(e); return V(-c * 0.178 * breit, 0.265 + c * 0.17, Math.sin(e) * 0.146 * breit); }), true), 26, 0.024, 5, true), schal);
  const zipf = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(-0.14, 0.44, -0.1), V(-0.2, 0.34, -0.26), V(-0.16, 0.12, -0.34), V(-0.24, -0.08, -0.5)]), 14, 0.035, 5);
  K(1, zipf, schal, [0, 0, 0], [0, 0, 0], [1, 1, 1]);
  // Kopf, Ursprung am Hals, Gesicht nach +z
  K(2, kug(14, 10), haut, [0, 0.135, 0.01], [0, 0, 0], [0.098, 0.128, 0.112]);
  K(2, kug(), haut, [0, 0.055, 0.05], [0, 0, 0], [0.066, 0.05, 0.062]);
  K(2, new THREE.ConeGeometry(0.02, 0.07, 6), haut, [0, 0.128, 0.122], [-0.28, 0, 0], [1, 1, 1.3]);
  K(2, kug(8, 6), deva ? '#a4513f' : '#6e2c24', [0, 0.073, 0.106], [0, 0, 0], [0.026, 0.009, 0.012]);
  const haar = '#2a2220';
  K(2, kug(12, 9), haar, [0, 0.165, -0.028], [0, 0, 0], [0.106, 0.118, 0.106]);
  K(2, kug(10, 8), haar, [0, 0.05, -0.095], [0.2, 0, 0], deva ? [0.07, 0.085, 0.045] : [0.115, 0.12, 0.06]);
  for (const s of [-1, 1]) {
    // lange Mandelaugen wie auf den Miniaturen
    K(2, kug(10, 6), '#efe6d0', [s * 0.05, 0.146, 0.098], [0, s * 0.62, s * 0.1], [0.036, 0.0105, 0.01]);
    K(2, kug(8, 6), '#1e1815', [s * 0.053, 0.146, 0.1035], [0, s * 0.62, 0], [0.0125, 0.0105, 0.009]);
    K(2, kug(8, 5), haar, [s * 0.05, 0.172, 0.101], [0, s * 0.62, s * (deva ? -0.12 : 0.32)], [0.038, deva ? 0.005 : 0.009, 0.01]);
    K(2, kug(8, 5), '#1e1815', [s * 0.05, 0.1555, 0.0995], [0, s * 0.62, s * 0.06], [0.04, 0.0035, 0.01]);
    K(2, ring(0.026, 0.009), gold, [s * 0.1, 0.075, 0.0], [0, 1.4, 0]);
    if (!deva) {
      K(2, new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(0.004 * s, 0.095, 0.122), V(0.05 * s, 0.088, 0.112), V(0.092 * s, 0.112, 0.085)]), 8, 0.012, 5), haar);
      if (i % 3 !== 1) K(2, new THREE.ConeGeometry(0.006, 0.03, 5), '#efe6d0', [0.022 * s, 0.056, 0.11], [Math.PI, 0, 0]);
    }
  }
  if (deva) {
    // hohe Krone (Mukuta), in drei Formen
    const h = [1, 1.2, 0.86][i % 3];
    K(2, dreh([[0.108, 0], [0.118, 0.025], [0.104, 0.05], [0.11, 0.075], [0.088, 0.13], [0.092, 0.15], [0.058, 0.215], [0.062, 0.23], [0.028, 0.29], [0.034, 0.31], [0, 0.36]], 16), gold, [0, 0.2, -0.012], [-0.08, 0, 0], [1, h, 1.05]);
    for (const x of [-1, 0, 1]) K(2, dreh([[0.03, 0], [0.034, 0.03], [0.018, 0.07], [0, 0.1]], 7), '#d3af62', [x * 0.062, 0.235, 0.096 - Math.abs(x) * 0.024], [-0.1, x * 0.5, -x * 0.12], [1, 1, 0.5]);
    K(2, kug(8, 6), '#8f3226', [0, 0.262, 0.115], [0, 0, 0], [0.013, 0.02, 0.01]);
    // blasser Nimbus in Blickrichtung des Ufers, also quer zum Gesicht
    K(2, new THREE.CylinderGeometry(0.265, 0.265, 0.008, 28), '#d9d2a0', [0, 0.2, -0.01], [0, 0, Math.PI / 2]);
    K(2, new THREE.TorusGeometry(0.262, 0.009, 4, 28), gold, [0, 0.2, -0.01], [0, Math.PI / 2, 0], [1, 1, 1]);
  } else {
    if (i % 2 === 0) for (const s of [-1, 1]) { // geschwungene Hörner
      const k = new THREE.CatmullRomCurve3([V(s * 0.07, 0.24, 0), V(s * 0.16, 0.29, 0), V(s * 0.19, 0.38, 0.01), V(s * 0.14, 0.47, 0.03)]), g = new THREE.TubeGeometry(k, 14, 0.026, 7), p = g.attributes.position, c = V(), q = V();
      for (let a = 0; a <= 14; a++) { k.getPointAt(a / 14, c); for (let b = 0; b <= 7; b++) { const m = a * 8 + b; q.fromBufferAttribute(p, m).sub(c).multiplyScalar(1 - 0.85 * (a / 14)).add(c); p.setXYZ(m, q.x, q.y, q.z); } }
      g.computeVertexNormals(); K(2, g, '#3a322e');
    } else K(2, dreh([[0.1, 0], [0.115, 0.03], [0.085, 0.09], [0.09, 0.105], [0.03, 0.17], [0, 0.21]], 12), gold, [0, 0.215, -0.012], [-0.08, 0, 0]);
    K(2, ring(0.105, 0.018), gold, [0, 0.215, -0.005], [Math.PI / 2 - 0.12, 0, 0], [1, 1.05, 1]);
  }
  // Arme: Gelenk oben, Glied entlang -y
  for (const [o, u] of [[3, 4], [5, 6]]) {
    K(o, kug(10, 8), haut, [0, 0, 0], [0, 0, 0], [0.066 * breit, 0.066, 0.064]);
    K(o, new THREE.CylinderGeometry(0.058 * breit, 0.042 * breit, LEN.arm, 8), haut, [0, -LEN.arm / 2, 0]);
    K(o, ring(0.057 * breit, 0.014), gold, [0, -0.12, 0], [Math.PI / 2, 0, 0]);
    K(u, new THREE.CylinderGeometry(0.044 * breit, 0.031, LEN.arm, 8), haut, [0, -LEN.arm / 2, 0]);
    K(u, kug(8, 6), haut, [0, 0, 0], [0, 0, 0], [0.043 * breit, 0.043, 0.043]);
    K(u, ring(0.036, 0.013), gold, [0, -LEN.arm + 0.045, 0], [Math.PI / 2, 0, 0]);
    K(u, kug(10, 8), haut, [0, -LEN.arm - 0.03, 0.008], [0, 0, 0], [0.038, 0.055, 0.045]);
  }
  // Beine: weiter Dhoti, Wade frei
  for (const [o, u] of [[7, 8], [9, 10]]) {
    K(o, dreh([[0, 0.07], [0.1, 0.06], [0.135, -0.04], [0.142, -0.2], [0.128, -0.36], [0.112, -0.47], [0, -0.48]], 14), tuch);
    if (deva) { K(u, dreh([[0, 0.06], [0.112, 0.05], [0.12, -0.08], [0.104, -0.22], [0.06, -0.23], [0, -0.22]], 14), tuch); K(u, ring(0.103, 0.014), saum, [0, -0.215, 0], [Math.PI / 2, 0, 0]); }
    else K(o, ring(0.113, 0.016), saum, [0, -0.455, 0], [Math.PI / 2, 0, 0]);
    K(u, dreh([[0, 0.05], [0.066, 0.03], [0.072, -0.1], [0.05, -0.28], [0.038, -0.42], [0, -0.44]], 12), haut);
    K(u, ring(0.046, 0.014), gold, [0, -0.39, 0], [Math.PI / 2, 0, 0]);
    K(u, kug(10, 7), haut, [0, -0.455, 0.055], [0, 0, 0], [0.047, 0.033, 0.12]);
  }
  return verbinde(T);
}

const a = V(), b = V(), c = V(), hoch = V(0, 1, 0);
function glied(m, von, nach, vorn, s) { // -y zeigt von → nach, z ungefähr nach vorn
  a.subVectors(von, nach).normalize(); b.crossVectors(a, vorn).normalize(); c.crossVectors(b, a);
  m.makeBasis(b.clone().multiplyScalar(s), a.clone().multiplyScalar(s), c.clone().multiplyScalar(s)).setPosition(von);
}
function gelenk(von, nach, l, pol, ziel) { // Knie/Ellbogen
  const d = V().subVectors(nach, von), D = Math.min(d.length(), l * 1.985); d.normalize();
  const h = Math.sqrt(Math.max(0, l * l - (D * D) / 4)), p = pol.clone().addScaledVector(d, -pol.dot(d)).normalize();
  ziel.copy(von).addScaledVector(d, D / 2).addScaledVector(p, h);
  nach.copy(von).addScaledVector(d, D);
}

// Im Finale: über 0 golden beschienen, unter 0 im Schatten
const SCHEIN = { kopf: 'uniform float uSchein;', main: 'c=uSchein>0.?mix(c,c*vec3(1.1,1.03,.84)+vec3(.13,.095,.03),uSchein):c*mix(vec3(1.),vec3(.46,.43,.52),-uSchein);' };

export class Figuren {
  constructor() {
    this.gruppe = new THREE.Group(); this.alle = []; const r = rng(31);
    for (const art of ['deva', 'asura']) {
      const [s0, s1] = art === 'deva' ? BAHN.schwanzReihe : BAHN.kopfReihe;
      for (let i = 0; i < 9; i++) {
        const G = Array.from({ length: N }, () => new THREE.Matrix4()), u = { uGelenk: { value: G }, uSchein: { value: 0 } };
        const o = bild(baue(art, i), malfarbe({ vert: VERT, uniforms: u, frag: SCHEIN }), { linie: tusche({ vert: VERT, uniforms: u, dicke: 0.85 }) });
        o.traverse((m) => (m.frustumCulled = false));
        this.gruppe.add(o);
        this.alle.push({ art, G, o, u, mitte: V(), s: mix(s0, s1, (i + 0.45) / 9), seite: i % 2 ? 1 : -1, gr: GROSS * (0.95 + r() * 0.1) * (art === 'asura' ? 1.04 : 1), ph: r() * 6.28, verz: r() * 0.35, fuss: [null, null], neig: 0 });
      }
    }
  }
  kreise() { return this.alle.map((f) => { const p = punkt(f.s); return { x: p.x, z: p.z, r: 2.4 }; }); }
  // zug: -1 Devas ziehen .. 1 Asuras ziehen
  schritt(dt, zeit, versatz, zug, wucht, sofort, rueck = 0, ruhe = 0, fin = RUHIG) {
    for (const f of this.alle) {
      const S = f.gr, deva = f.art === 'deva', p = punkt(f.s + versatz), q = punkt(f.s + versatz + 0.5);
      // vorn = Richtung Berg
      const vorn = q.sub(p).setY(0).normalize().multiplyScalar(deva ? 1 : -1), quer = V().crossVectors(hoch, vorn);
      const meins = deva ? -zug : zug, kraft = smooth(-0.35 + f.verz, 0.75 + f.verz * 0.5, meins) * wucht;
      const zl = mix(0.13, 0.52, kraft) - 0.13 * ruhe - 0.16 * smooth(0.1, 0.9, -meins) * wucht + 0.03 * Math.sin(zeit * 1.3 + f.ph) + 0.2 * rueck;
      f.neig += (zl - f.neig) * (sofort ? 1 : 1 - Math.exp(-dt * 5));
      const ne = f.neig;
      const rad = deva ? 0.85 : 1.3; // Körperradius Vasukis in der Reihe
      const stand = p.clone().addScaledVector(quer, f.seite * (rad + 0.2 * S)).addScaledVector(vorn, -0.12 * S);
      if (rueck) stand.addScaledVector(vorn, -0.62 * S * rueck).addScaledVector(quer, f.seite * 0.4 * S * rueck); // vor dem Gift zurückweichen
      const q0 = quer.clone(), gold = deva ? fin.gold(p.x) : 0; f.u.uSchein.value = (deva ? gold : -fin.schatten) + fin.hervor[f.art];
      if (fin.schau > 0) { // zu Mohini wenden
        const von = Math.atan2(vorn.x, vorn.z), d = Math.atan2(fin.ziel.x - p.x, fin.ziel.z - p.z) - von, w = von + Math.atan2(Math.sin(d), Math.cos(d)) * smooth(f.verz * 0.8, 0.7 + f.verz * 0.8, fin.schau);
        vorn.set(Math.sin(w), 0, Math.cos(w)); quer.crossVectors(hoch, vorn);
      }
      const erde = Math.max(gelaende(stand.x, stand.z), 0.35);
      const becken = stand.clone().addScaledVector(vorn, -ne * 0.62 * S); becken.y = erde + S * (0.9 - 0.2 * Math.max(0, ne) + 0.008 * Math.sin(zeit * 2.2 + f.ph));
      const up = hoch.clone().multiplyScalar(Math.cos(ne)).addScaledVector(vorn, -Math.sin(ne));
      const blick = vorn.clone().multiplyScalar(Math.cos(ne)).addScaledVector(hoch, Math.sin(ne));
      f.mitte.copy(becken); const zumSeil = q0.multiplyScalar(-f.seite);
      const tv = blick.clone().addScaledVector(zumSeil, 0.5).normalize(), mat = (m, o, u, v) => { const x = V().crossVectors(u, v).normalize(), z = V().crossVectors(x, u); m.makeBasis(x.multiplyScalar(S), u.clone().normalize().multiplyScalar(S), z.multiplyScalar(S)).setPosition(o); };
      const uB = hoch.clone().lerp(up, 0.5).normalize();
      mat(f.G[0], becken, uB, vorn);
      const rumpf = becken.clone().addScaledVector(uB, 0.07 * S); mat(f.G[1], rumpf, up, tv);
      const hals = rumpf.clone().addScaledVector(up, 0.54 * S); mat(f.G[2], hals, hoch.clone().lerp(up, 0.45).normalize(), vorn);
      const tx = V().crossVectors(up, tv).normalize();
      [[1, 3, 4], [-1, 5, 6]].forEach(([s, o, u]) => {
        const sch = rumpf.clone().addScaledVector(up, 0.42 * S).addScaledVector(tx, s * 0.2 * S * (deva ? 1 : 1.12));
        // Hände greifen oben und an der zugewandten Seite in den Körper
        const vor = (s * f.seite < 0 ? 0.36 : 0.08);
        const h = punkt(f.s + versatz + (deva ? 1 : -1) * vor * S).addScaledVector(zumSeil, -rad * 0.62); h.y += rad * 0.78;
        if (rueck) h.lerp(hals.clone().addScaledVector(vorn, 0.36 * S).addScaledVector(tx, s * 0.15 * S).addScaledVector(hoch, (0.02 + 0.02 * Math.sin(zeit * 1.7 + f.ph + s)) * S), smooth(0, 1, rueck));
        // Asuras reißen die Arme hoch, beschienene Devas legen die Hände vor der Brust zusammen
        if (!deva && fin.jubel > 0) h.lerp(hals.clone().addScaledVector(tx, s * 0.36 * S).addScaledVector(hoch, (0.44 + 0.08 * Math.sin(zeit * 3.4 + f.ph * 2 + s * 0.7)) * S), smooth(f.verz, 0.65 + f.verz, fin.jubel));
        if (gold > 0) h.lerp(rumpf.clone().addScaledVector(up, 0.4 * S).addScaledVector(vorn, 0.25 * S).addScaledVector(tx, s * 0.035 * S), smooth(0, 1, gold));
        const e = V(), l = LEN.arm * S, ziel = h.clone(); gelenk(sch, ziel, l * 1.06, hoch.clone().multiplyScalar(-1).addScaledVector(zumSeil, -0.7), e);
        glied(f.G[o], sch, e, vorn, S); glied(f.G[u], e, ziel, vorn, S);
      });
      // Füße bleiben stehen, bis der Schritt fällig ist
      [[1, 7, 8], [-1, 9, 10]].forEach(([s, o, u], k) => {
        const hf = becken.clone().addScaledVector(quer, s * 0.095 * S); hf.y -= 0.06 * S;
        const soll = stand.clone().addScaledVector(quer, s * 0.13 * S).addScaledVector(vorn, (s > 0 ? 0.27 : -0.3) * S * (1 + 0.25 * kraft - 0.6 * ruhe) - ne * 0.1 * S);
        let t = f.fuss[k]; if (!t || sofort) t = f.fuss[k] = { p: soll.clone(), von: soll.clone(), t: 1 };
        if (t.t >= 1 && t.p.distanceTo(soll) > (0.24 - 0.17 * ruhe) * S && f.fuss[1 - k]?.t !== undefined && f.fuss[1 - k].t >= 1) { t.von.copy(t.p); t.t = 0; }
        let heb = 0; if (t.t < 1) { t.t = Math.min(1, t.t + dt * 3.2); t.p.lerpVectors(t.von, soll, smooth(0, 1, t.t)); heb = Math.sin(Math.PI * t.t) * 0.09 * S; }
        const ft = t.p.clone(); ft.y = Math.max(gelaende(ft.x, ft.z), 0.1) + 0.05 * S + heb;
        const kn = V(), l = LEN.bein * S; gelenk(hf, ft, l, vorn.clone().addScaledVector(quer, s * 0.35), kn);
        glied(f.G[o], hf, kn, vorn, S); glied(f.G[u], kn, ft, vorn, S);
      });
    }
  }
}
