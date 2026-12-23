import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

export const V = (x, y, z) => new THREE.Vector3(x, y, z);

export function farbe(geo, f) {
  const n = geo.attributes.position.count, a = new Float32Array(n * 3), c = new THREE.Color();
  const p = geo.attributes.position, v = V();
  if (typeof f !== 'function') c.set(f);
  for (let i = 0; i < n; i++) {
    if (typeof f === 'function') c.set(f(v.fromBufferAttribute(p, i), i));
    c.toArray(a, i * 3);
  }
  geo.setAttribute('color', new THREE.BufferAttribute(a, 3));
  return geo;
}

// Teil: Geometrie färben und platzieren
export function teil(geo, f, pos = [0, 0, 0], rot = [0, 0, 0], scale = [1, 1, 1]) {
  const m = new THREE.Matrix4().compose(V(...pos), new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)), V(...scale));
  geo.applyMatrix4(m);
  return farbe(geo, f);
}

// Gemittelte Normalen für lückenlose Konturen auch an harten Kanten
export function kontur(geo) {
  const p = geo.attributes.position, n = geo.attributes.normal, sum = new Map(), keys = [];
  for (let i = 0; i < p.count; i++) {
    const k = `${Math.round(p.getX(i) * 500)},${Math.round(p.getY(i) * 500)},${Math.round(p.getZ(i) * 500)}`;
    keys.push(k);
    let s = sum.get(k); if (!s) sum.set(k, (s = [0, 0, 0]));
    s[0] += n.getX(i); s[1] += n.getY(i); s[2] += n.getZ(i);
  }
  const a = new Float32Array(p.count * 3);
  keys.forEach((k, i) => { const s = sum.get(k), l = Math.hypot(...s) || 1; a[i * 3] = s[0] / l; a[i * 3 + 1] = s[1] / l; a[i * 3 + 2] = s[2] / l; });
  geo.setAttribute('aKontur', new THREE.BufferAttribute(a, 3));
  return geo;
}

export function verbinde(teile) {
  const g = mergeGeometries(teile.map((t) => {
    const o = t.index ? t.toNonIndexed() : t;
    for (const k of Object.keys(o.attributes)) if (!['position', 'normal', 'uv', 'color', 'aBone'].includes(k)) o.deleteAttribute(k);
    return o;
  }));
  return kontur(g);
}

// Fläche aus Punktreihen. zu: Ringe schließen, deckel: Enden füllen
export function haut(reihen, { zu = true, deckel = false, uv, f = '#fff' } = {}) {
  const R = reihen.length, C = reihen[0].length, pos = [], uvs = [], idx = [];
  const c1 = zu ? C + 1 : C;
  reihen.forEach((r, i) => { for (let j = 0; j < c1; j++) { pos.push(...r[j % C].toArray()); uvs.push(...(uv ? uv(i, j / (c1 - 1)) : [j / (c1 - 1), i / (R - 1)])); } });
  for (let i = 0; i < R - 1; i++) for (let j = 0; j < c1 - 1; j++) {
    const a = i * c1 + j, b = a + 1, c = a + c1, d = c + 1;
    idx.push(a, b, c, b, d, c);
  }
  if (deckel) for (const [i, um] of [[0, 1], [R - 1, 0]]) {
    const m = reihen[i].reduce((s, p) => s.add(p), V()).multiplyScalar(1 / C), k = pos.length / 3;
    pos.push(m.x, m.y, m.z); uvs.push(...(uv ? uv(i, 0.5) : [0.5, 0]));
    for (let j = 0; j < c1 - 1; j++) { const a = i * c1 + j; um ? idx.push(k, a + 1, a) : idx.push(k, a, a + 1); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  if (zu) { // Naht glätten
    const n = g.attributes.normal, a = V(), b = V();
    for (let i = 0; i < R; i++) { const p = i * c1, q = p + c1 - 1; a.fromBufferAttribute(n, p).add(b.fromBufferAttribute(n, q)).normalize(); n.setXYZ(p, a.x, a.y, a.z); n.setXYZ(q, a.x, a.y, a.z); }
  }
  return farbe(g, f);
}

export const dreh = (pts, seg = 16) => new THREE.LatheGeometry((pts[0][1] > pts.at(-1)[1] ? [...pts].reverse() : pts).map(([r, y]) => new THREE.Vector2(r, y)), seg);
