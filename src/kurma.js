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
    [-36, -5, 9.5, 5.5, 6], [-28, -1, 8.8, 5.4, 6], [-20, 3.2, 8.0, 4.8, 5.4], [-13, 6.4, 7.4, 4.0, 4.4], [-7, 8.1, 8.8, 3.9, 3.7], [-1, 8.7, 10.4, 3.9, 3.3], [5, 8.6, 10.0, 3.6, 3.1],
    [11, 8.1, 8.0, 3.0, 2.8], [16, 7.5, 5.8, 2.3, 2.4], [20, 6.9, 3.7, 1.7, 1.9], [22.8, 6.4, 1.9, 1.0, 1.3], [24, 6.1, 0.6, 0.35, 0.7]];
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
    return new THREE.Color('#6c8a62').lerp(new THREE.Color('#a3a167'), h * 0.75).lerp(new THREE.Color('#cdbd8a'), smooth(1.4, -2.2, v.y - (v.z > -13 ? 7.6 - Math.max(0, v.z - 6) * 0.08 : 1)) * 0.85);
  } });
  const teile = [];
  for (const s of [-1, 1]) {
    // mandelförmiges, halb geschlossenes Auge, seitlich vorn unter der Braue
    const lid = new THREE.SphereGeometry(1, 20, 12);
    teile.push(teil(lid, '#5b7550', [s * 7.75, 9.95, 8.6], [0, s * -0.38, s * 0.3], [0.95, 1.2, 2.7]));
    teile.push(teil(new THREE.SphereGeometry(1, 20, 12), '#d7bd77', [s * 8.2, 9.75, 8.9], [0, s * -0.38, s * 0.3], [0.8, 0.72, 2.0]));
    teile.push(teil(new THREE.SphereGeometry(1, 14, 10), '#241c17', [s * 8.62, 9.72, 9.3], [0, s * -0.38, s * 0.3], [0.5, 0.64, 0.7]));
    teile.push(teil(new THREE.SphereGeometry(1, 8, 6), '#2b2a20', [s * 1.25, 7.15, 22.3], [0, s * -0.5, 0], [0.3, 0.26, 0.45]));
    const maul = [], k = new THREE.CatmullRomCurve3([V(s * 10.1, 8.3, 1), V(s * 9.6, 7.4, 6), V(s * 7.7, 7.15, 12), V(s * 5.2, 6.7, 17), V(s * 2.1, 6.05, 22.8), V(0, 5.85, 24.1)]);
    maul.push(farbe(new THREE.TubeGeometry(k, 40, 0.15, 6), '#2c2f22')); teile.push(...maul);
  }
  const hautMat = malfarbe({ frag: { main: `
    vec2 q=vec2(atan(vO.x,vO.y-5.)*4.2,vO.z*.42); q.x+=.5*mod(floor(q.y),2.); vec2 f=fract(q)-.5; float d=length(f*vec2(1.,1.1));
    float hals=1.-smoothstep(-3.,9.,vO.z);
    c*=1.-.3*smoothstep(.40,.5,d)*(.35+.65*hals); c=mix(c,c*1.13,smoothstep(.3,.1,d)*hals);
    // gemalte Streifen vom Auge zum Hals und Linien auf dem Schnabel
    float w=abs(atan(vO.x,vO.y-8.)); float z=vO.z;
    for(int i=0;i<3;i++){ float y=w-(.62+float(i)*.36)-.05*sin(z*.3+float(i)); float b=.085*smoothstep(-30.,-4.,z)*smoothstep(7.-float(i)*1.5,1.,z); c=mix(c,vec3(.80,.70,.42),smoothstep(b+.012,b-.012,abs(y))*step(.01,b)); c=mix(c,vec3(.18,.24,.17),smoothstep(.02,.008,abs(abs(y)-b-.012))*step(.012,b)*.7); }
    float m=abs(fract(w*3.2)-.5); c*=1.-.25*smoothstep(.05,.02,m)*smoothstep(10.,15.,z)*step(7.,vO.y);` } });
  const kopf = new THREE.Group();
  kopf.add(bild(kontur(kg), hautMat, { linie: tusche({ dicke: 1.8, ton: '#1c2a20' }) }), bild(verbinde(teile), malfarbe(), { linie: tusche({ dicke: 0.8 }) }));
  kopf.position.set(KOPF.x, 6, KOPF.z - MANDARA.z); kopf.rotation.set(-0.02, 0.2, 0);
  g.add(kopf); g.userData.kopf = kopf;
  return g;
}
