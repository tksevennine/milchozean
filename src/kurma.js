// Kurma: gewölbter Panzer mit goldenen Plattenlinien, flacher keilförmiger Kopf zur Terrasse
import * as THREE from 'three';
import { MANDARA, mix, smooth } from './world.js';
import { malfarbe, tusche, bild } from './paint.js';
import { V, haut, teil, verbinde, kontur, farbe } from './geo.js';
import { panzer } from './textures.js';

const RX = 57, RZ = 62, HM = 6, HY = 20;
export const KOPF = { x: 7, z: MANDARA.z + 88 };

export function kurma() {
  const g = new THREE.Group(), reihen = [], N = 40, S = 96;
  for (let i = 0; i <= N; i++) {
    const t = i / N, th = mix(0.3, 1.86, t), r = Math.min(1, Math.sin(Math.min(th, Math.PI / 2))) * (th > Math.PI / 2 ? 1 - (th - Math.PI / 2) * 0.35 : 1);
    reihen.push(Array.from({ length: S }, (_, j) => {
      const a = (j / S) * Math.PI * 2, rand = 1 + 0.035 * smooth(0.6, 0.8, t) * (0.5 + 0.5 * Math.cos(a * 32)) + 0.05 * smooth(0.62, 0.78, t) * smooth(0.95, 0.8, t);
      return V(Math.cos(a) * r * RX * rand, HM + Math.cos(th) * HY, Math.sin(a) * r * RZ * rand);
    }));
  }
  const p = haut(reihen, { f: '#fff' }), uv = p.attributes.uv, q = p.attributes.position;
  for (let i = 0; i < uv.count; i++) { let u = q.getX(i) / RX, v = q.getZ(i) / RZ; const l = Math.hypot(u, v); // Randschilde an der Steilkante strecken
    const hoch = Math.acos(Math.min(1, Math.max(-1, (q.getY(i) - HM) / HY))) / 1.72, m = Math.min(1, mix(l, hoch, smooth(0.6, 0.95, l))) * (l > 0 ? 1 / l : 1); u *= m; v *= m; uv.setXY(i, 0.5 + u * 0.5, 0.5 + v * 0.5); }
  const mat = malfarbe({ uniforms: { uPanzer: { value: panzer() } }, frag: { kopf: 'uniform sampler2D uPanzer;', main: 'c*=texture2D(uPanzer,vec2(vUv.x,1.-vUv.y)).rgb*1.06;' } });
  g.add(bild(kontur(p), mat, { linie: tusche({ dicke: 1.7, ton: '#182a26' }) }));
  g.position.set(MANDARA.x, 0, MANDARA.z);

  // Kopf: Querschnitte von der Halswurzel bis zur Schnauze, z nach vorn
  const Q = [ // z, y, halbe Breite, oben, unten
    [-36, -5, 9.5, 5.5, 6], [-28, -1, 8.8, 5.4, 6], [-20, 3.2, 8.0, 4.8, 5.4], [-13, 6.4, 7.6, 4.3, 4.6], [-7, 8.1, 8.6, 4.4, 4.2], [-1, 8.7, 9.8, 4.6, 4.0], [5, 8.6, 9.7, 4.2, 3.7],
    [11, 8.0, 8.2, 3.3, 3.3], [16, 7.3, 6.2, 2.5, 2.7], [20, 6.7, 4.1, 1.8, 2.0], [22.4, 6.3, 2.2, 1.1, 1.3], [23.2, 6.1, 0.7, 0.4, 0.6]];
  const lagen = [], C = 40;
  const kurve = new THREE.CatmullRomCurve3(Q.map(([z, y]) => V(0, y, z))), masse = new THREE.CatmullRomCurve3(Q.map(([, , w, o, u]) => V(w, o, u)));
  for (let i = 0; i <= 60; i++) {
    const m = kurve.getPoint(i / 60), w = masse.getPoint(i / 60), kopf = smooth(-12, -2, m.z);
    lagen.push(Array.from({ length: C }, (_, j) => {
      const a = (j / C) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a);
      const x = Math.sign(c) * Math.abs(c) ** 0.8 * w.x; let y = s > 0 ? s ** mix(1, 0.72, kopf) * w.y : s * w.z;
      y += kopf * 0.9 * Math.exp(-(((m.z - 6) / 6) ** 2)) * Math.exp(-(((a - 0.95) / 0.34) ** 2)); // Brauenwulst
      y += kopf * 0.9 * Math.exp(-(((m.z - 6) / 6) ** 2)) * Math.exp(-(((a - Math.PI + 0.95) / 0.34) ** 2));
      if (kopf > 0 && Math.abs(s + 0.12) < 0.13) return V(x * (1 - 0.05 * kopf), m.y + y, m.z); // Maulspalte
      return V(x, m.y + y, m.z);
    }));
  }
  const kg = haut(lagen, { deckel: true, f: (v) => {
    const h = smooth(-14, 2, v.z);
    return new THREE.Color('#54806b').lerp(new THREE.Color('#8f9f6d'), h * 0.75).lerp(new THREE.Color('#cdbd8a'), smooth(1.4, -2.2, v.y - (v.z > -13 ? 7.6 - Math.max(0, v.z - 6) * 0.08 : 1)) * 0.85);
  } });
  const teile = [];
  for (const s of [-1, 1]) {
    // mandelförmiges, halb geschlossenes Auge, seitlich vorn unter der Braue
    const lid = new THREE.SphereGeometry(1, 20, 12);
    teile.push(teil(lid, '#5b7550', [s * 7.75, 10.05, 8.0], [0, s * 0.42, s * -0.28], [0.75, 1.25, 2.35]));
    teile.push(teil(new THREE.SphereGeometry(1, 20, 12), '#d7bd77', [s * 8.02, 9.82, 8.15], [0, s * 0.42, s * -0.28], [0.72, 0.72, 1.85]));
    teile.push(teil(new THREE.SphereGeometry(1, 14, 10), '#241c17', [s * 8.32, 9.8, 8.55], [0, s * 0.42, s * -0.28], [0.55, 0.66, 0.66]));
    teile.push(teil(new THREE.SphereGeometry(1, 8, 6), '#2b2a20', [s * 1.35, 7.35, 21.7], [0, s * 0.5, 0], [0.3, 0.26, 0.45]));
    const maul = [], k = new THREE.CatmullRomCurve3([V(s * 9.2, 7.9, 1.5), V(s * 8.75, 7.05, 6), V(s * 7.45, 6.9, 12), V(s * 5.4, 6.55, 17), V(s * 2.4, 6.0, 22.3), V(0, 5.9, 23.35)]);
    maul.push(farbe(new THREE.TubeGeometry(k, 40, 0.24, 6), '#2c2f22')); teile.push(...maul);
  }
  // goldenes Stirnzeichen
  teile.push(teil(new THREE.SphereGeometry(1, 14, 8), '#bd9040', [0, 12.55, 7.5], [0.18, 0, 0], [0.75, 0.3, 1.7]));
  const hautMat = malfarbe({ frag: { main: `
    vec2 q=vec2(atan(vO.x,vO.y-5.)*4.2,vO.z*.42); q.x+=.5*mod(floor(q.y),2.); vec2 f=fract(q)-.5; float d=length(f*vec2(1.,1.1));
    float hals=1.-smoothstep(-3.,9.,vO.z);
    c*=1.-.3*smoothstep(.40,.5,d)*(.35+.65*hals); c=mix(c,c*1.13,smoothstep(.3,.1,d)*hals);` } });
  const kopf = new THREE.Group();
  kopf.add(bild(kontur(kg), hautMat, { linie: tusche({ dicke: 1.8, ton: '#1c2a20' }) }), bild(verbinde(teile), malfarbe(), { linie: tusche({ dicke: 0.8 }) }));
  kopf.position.set(KOPF.x, 6, KOPF.z - MANDARA.z); kopf.rotation.set(-0.02, 0.2, 0);
  g.add(kopf); g.userData.kopf = kopf;
  return g;
}
