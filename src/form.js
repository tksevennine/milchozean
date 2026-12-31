// Bausteine für Tiere und Menschen: Körper aus Querschnitten entlang einer Kurve
import * as THREE from 'three';
import { V, haut, teil, verbinde } from './geo.js';

const cr = (a, b, c, d, t) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);

// st: [[x, y, z, Halbmesser seitlich, Halbmesser hoch], …]; seite: Richtung des ersten Halbmessers
export function rohr(st, { seg = 10, n = 4, seite = [0, 0, 1], bogen } = {}) {
  const S = V(...seite), L = st.length, reihen = [], P = [], R = [];
  for (let i = 0; i < L - 1; i++) for (let k = 0; k < n + (i === L - 2 ? 1 : 0); k++) {
    const q = [st[Math.max(0, i - 1)], st[i], st[i + 1], st[Math.min(L - 1, i + 2)]], w = [0, 1, 2, 3, 4].map((j) => cr(...q.map((s) => s[j] ?? s[3]), k / n));
    P.push(V(w[0], w[1], w[2])); R.push([Math.max(0.002, w[3]), Math.max(0.002, w[4])]);
  }
  const [b0, b1] = bogen || [0, Math.PI * 2], zu = !bogen, m = zu ? seg : seg + 1;
  P.forEach((p, i) => {
    const t = V().subVectors(P[Math.min(P.length - 1, i + 1)], P[Math.max(0, i - 1)]).normalize();
    const s = S.clone().addScaledVector(t, -S.dot(t)).normalize(), u = V().crossVectors(t, s).normalize();
    reihen.push(Array.from({ length: m }, (_, j) => { const a = b0 + ((b1 - b0) * j) / seg; return p.clone().addScaledVector(s, Math.cos(a) * R[i][0]).addScaledVector(u, Math.sin(a) * R[i][1]); }));
  });
  return haut(reihen, { zu, deckel: zu });
}

// Sammelt gefärbte Teile. w: wie stark das Teil im Wind weht (nutzt das Attribut aBone)
export class Sammler {
  // toenbar: diese Farbe lässt sich je Exemplar einfärben (dann trägt aBone die Einfärbung statt des Windes)
  constructor(toenbar) { this.t = []; this.toenbar = toenbar; }
  K(geo, f, pos, rot, scale, w = 0) {
    let g = teil(geo, f, pos, rot, scale); if (g.index) g = g.toNonIndexed();
    const p = g.attributes.position, a = new Float32Array(p.count), v = V();
    if (this.toenbar) w = f === this.toenbar ? 1 : 0;
    for (let i = 0; i < p.count; i++) a[i] = typeof w === 'function' ? w(v.fromBufferAttribute(p, i)) : w;
    g.setAttribute('aBone', new THREE.BufferAttribute(a, 1)); this.t.push(g); return g;
  }
  R(st, f, opt, w) { return this.K(rohr(st, opt), f, undefined, undefined, undefined, w); }
  // alles, was bau() erzeugt, gemeinsam versetzen
  gruppe(m, bau) { const ab = this.t.length; bau(); for (const g of this.t.slice(ab)) g.applyMatrix4(m); return this; }
  fertig() { return verbinde(this.t); }
}
export const lage = (p = [0, 0, 0], r = [0, 0, 0], s = 1) => new THREE.Matrix4().compose(V(...p), new THREE.Quaternion().setFromEuler(new THREE.Euler(...r)), Array.isArray(s) ? V(...s) : V(s, s, s));
export const kugel = (a = 10, b = 7) => new THREE.SphereGeometry(1, a, b);
export const ring = (R, t, a = 5, b = 16) => new THREE.TorusGeometry(R, t, a, b);
export const WIND = { kopf: 'attribute float aBone;', main: 'float wz=uZeit*1.9-p.x*1.7+p.y*2.3; p+=aBone*vec3(sin(wz)*.10,sin(wz*.7+1.)*.05,cos(wz*.8)*.12);' };
