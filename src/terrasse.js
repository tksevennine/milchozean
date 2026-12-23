// Ghat: Stufen zum Wasser, kleine Plattform, Chhatri
import * as THREE from 'three';
import { TERRASSE as T } from './world.js';
import { malfarbe, bild } from './paint.js';
import { teil, verbinde, dreh } from './geo.js';

const S = '#cda77a', S2 = '#d8b88c', S3 = '#b98f66';
export const SAEULEN = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => ({ x: a * 1.95, z: -87.6 + b * 1.95, r: 0.42 }));

export function terrasse() {
  const t = [], quader = (w, h, d, x, y, z, f = S) => t.push(teil(new THREE.BoxGeometry(w, h, d), f, [x, y, z]));
  const mz = (T.zSued + T.zNord) / 2, tief = T.zSued - T.zNord;
  quader(T.halb * 2, 5, tief, 0, T.y - 2.5, mz, S);
  quader(T.halb * 2 + 0.4, 0.28, tief + 0.4, 0, T.y - 0.14, mz, S2);
  for (let i = 1; i <= T.stufen; i++) {
    const y = T.y - i * T.stufe, z = T.zNord - (i - 0.5) * T.tritt;
    quader(T.treppeHalb * 2, 1.6, T.tritt, 0, y - 0.8, z, i % 2 ? S2 : S);
  }
  // Wangen: drei Absätze je Seite, oben kleine Pfosten
  for (const s of [-1, 1]) {
    for (let k = 0; k < 4; k++) {
      const l = 8 * T.tritt, z = T.zNord - l * (k + 0.5), y = T.y - k * 8 * T.stufe - 0.2;
      quader(0.8, 5, l, s * (T.treppeHalb + 0.4), y - 2.5, z, S3);
      quader(0.95, 0.2, l + 0.1, s * (T.treppeHalb + 0.4), y, z, S2);
      t.push(teil(dreh([[0.3, 0], [0.3, 0.12], [0.18, 0.2], [0.34, 0.45], [0.3, 0.7], [0.1, 0.92], [0, 1]], 10), S2, [s * (T.treppeHalb + 0.4), y + 0.1, z - l / 2 + 0.5], [0, 0, 0], [0.72, 0.72, 0.72]));
    }
    // niedrige Brüstung an den Seiten der Plattform
    quader(0.3, 0.55, tief, s * (T.halb - 0.15), T.y + 0.27, mz, S3);
    quader(0.42, 0.14, tief + 0.1, s * (T.halb - 0.15), T.y + 0.6, mz, S2);
  }
  for (let i = 1; i <= 4; i++) quader(T.treppeHalb * 2, 1.6, 0.6, 0, T.y - i * T.stufe - 0.8, T.zSued + (i - 0.5) * 0.6, i % 2 ? S2 : S);
  // Chhatri
  const zc = -87.6, y0 = T.y;
  for (const p of SAEULEN) {
    quader(0.72, 0.4, 0.72, p.x, y0 + 0.2, p.z, S2);
    t.push(teil(dreh([[0.32, 0], [0.34, 0.1], [0.24, 0.2], [0.22, 0.35], [0.27, 0.6], [0.21, 0.8], [0.18, 1.6], [0.17, 2.3], [0.25, 2.4], [0.2, 2.5], [0.34, 2.75]], 8), S, [p.x, y0 + 0.4, p.z]));
    quader(0.7, 0.2, 0.7, p.x, y0 + 3.2, p.z, S2);
    for (const [ax, az] of [[1, 0], [0, 1]]) // Konsolen
      t.push(teil(new THREE.BoxGeometry(ax ? 0.9 : 0.16, 0.16, az ? 0.9 : 0.16), S3, [p.x - Math.sign(p.x) * ax * 0.45, y0 + 3.02, p.z - Math.sign(p.z - zc) * az * 0.45], [az * Math.sign(p.z - zc) * 0.6, 0, -ax * Math.sign(p.x) * 0.6]));
  }
  for (const s of [-1, 1]) { quader(4.6, 0.36, 0.5, 0, y0 + 3.46, zc + s * 1.95, S); quader(0.5, 0.36, 4.6, s * 1.95, y0 + 3.46, zc, S); }
  t.push(teil(new THREE.CylinderGeometry(3.15, 4.15, 0.42, 4, 1), S2, [0, y0 + 3.78, zc], [0, Math.PI / 4, 0])); // Chajja
  t.push(teil(dreh([[2.35, 0], [2.35, 0.3], [2.2, 0.36], [2.2, 0.62], [2.4, 0.7], [2.42, 0.82]], 28), S, [0, y0 + 3.95, zc]));
  t.push(teil(dreh([[2.2, 0], [2.36, 0.45], [2.3, 1.0], [2.0, 1.55], [1.45, 2.02], [0.8, 2.32], [0.42, 2.46], [0.3, 2.6]], 28), '#dcc6a2', [0, y0 + 4.75, zc]));
  const blatt = []; for (let i = 0; i < 14; i++) { const a = (i / 14) * 6.283; blatt.push(teil(new THREE.SphereGeometry(0.3, 6, 5), S, [Math.cos(a) * 0.62, y0 + 7.12, zc + Math.sin(a) * 0.62], [0, -a, 0], [1.2, 0.3, 0.62])); }
  t.push(...blatt);
  t.push(teil(dreh([[0.12, 0], [0.32, 0.12], [0.3, 0.3], [0.1, 0.42], [0.2, 0.55], [0.06, 0.72], [0, 1.15]], 12), '#b98d3c', [0, y0 + 7.25, zc]));
  const mat = malfarbe({ frag: { main: `
    vec2 q=abs(N.y)>.7?vW.xz:vec2(vW.x+vW.z,vW.y);
    float a=texture2D(uPig,q*.09).g, b=texture2D(uPig,q*vec2(.35,.05)).g;
    c*=.86+.26*a; c=mix(c,c*vec3(.72,.72,.66),smoothstep(.56,.7,b)*.6*step(abs(N.y),.7));
    c=mix(c,vec3(.50,.55,.42),smoothstep(3.,.6,vW.y+a*2.)*.55);` }, side: THREE.FrontSide });
  return bild(verbinde(t), mat);
}
