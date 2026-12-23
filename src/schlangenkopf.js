// Vasukis Kopf: Oberkopf mit Brauen, Backen und Lippen, beweglicher Unterkiefer, gemalte Kopfschilde,
// Mandelaugen, Diadem und eine Zunge, die züngelt. Lokal: +z zur Schnauze, y oben.
import * as THREE from 'three';
import { mix, smooth, clamp } from './world.js';
import { malfarbe, tusche, bild } from './paint.js';
import { V, haut, teil, verbinde, kontur, farbe, dreh } from './geo.js';

// z, halbe Breite, Höhe des Oberkopfs, Tiefe des Unterkiefers
const PROFIL = [[-4.2, 1.45, 1.0, 1.25], [-3.2, 1.95, 1.25, 1.35], [-2, 2.6, 1.46, 1.32], [-0.8, 3.0, 1.58, 1.2], [0.4, 3.02, 1.62, 1.08], [1.6, 2.72, 1.6, 0.96],
  [2.8, 2.32, 1.46, 0.84], [4, 1.95, 1.2, 0.74], [5.2, 1.62, 0.97, 0.64], [6.3, 1.28, 0.78, 0.53], [7.1, 0.93, 0.58, 0.4], [7.6, 0.55, 0.36, 0.25], [7.8, 0.36, 0.25, 0.16]];
const Z0 = PROFIL[0][0], Z1 = PROFIL.at(-1)[0];
function werte(z) { // weiche Interpolation der Tabelle
  let i = 0; while (i < PROFIL.length - 2 && z > PROFIL[i + 1][0]) i++;
  const p = PROFIL, a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)], h = c[0] - b[0], t = clamp((z - b[0]) / h);
  return [1, 2, 3].map((k) => {
    const m0 = ((c[k] - a[k]) / (c[0] - a[0])) * h, m1 = ((d[k] - b[k]) / (d[0] - b[0])) * h, t2 = t * t, t3 = t2 * t;
    return Math.max(0.02, (2 * t3 - 3 * t2 + 1) * b[k] + (t3 - 2 * t2 + t) * m0 + (3 * t2 - 2 * t3) * c[k] + (t3 - t2) * m1);
  });
}
// Mundlinie: vorn leicht gehoben, hinten sanft hochgezogen
const lippe = (z) => 0.04 + 0.1 * smooth(4.5, 7.6, z) + 0.34 * smooth(1.6, -1.6, z) - 0.1 * Math.exp(-(((z - 2.6) / 1.8) ** 2));
const g2 = (z, a, z0, a0, dz, da) => Math.exp(-(((z - z0) / dz) ** 2) - ((a - a0) / da) ** 2);

// Oberfläche des Oberkopfs. a: 0 rechte Lippe, PI/2 Scheitel, PI linke Lippe
export function ober(z, a) {
  const [w, h] = werte(z), q = Math.min(a, Math.PI - a), c = Math.cos(a), s = Math.sin(a);
  const r = 1 + 0.12 * g2(z, q, 2.5, 0.95, 1.35, 0.2) // Brauenwulst
    + 0.07 * g2(z, q, 5, 0.86, 1.9, 0.18) // Kante zur Schnauze
    - 0.06 * g2(z, q, 2.75, 0.47, 0.95, 0.17) // Augenhöhle
    - 0.07 * g2(z, q, 4.9, 0.5, 1.2, 0.2) // Zügelgrube
    + 0.08 * g2(z, q, -0.7, 0.32, 1.5, 0.3) // Backe
    + 0.035 * Math.exp(-(((q - 0.07) / 0.09) ** 2)) // Oberlippe
    - 0.03 * g2(z, q, -1, Math.PI / 2, 2.2, 0.14); // Scheitelfurche
  return V(Math.sign(c) * Math.abs(c) ** 0.72 * w * r, lippe(z) + s ** 0.82 * h * r, z);
}
function unter(z, b) { // b: 0..PI unten herum
  const [w, , u] = werte(z), c = Math.cos(b), s = Math.sin(b);
  return V(Math.sign(c) * Math.abs(c) ** 0.7 * w * 0.955, lippe(z) - 0.03 - s ** 0.85 * u * (1 + 0.12 * g2(z, Math.min(b, Math.PI - b), -0.8, 0.5, 1.6, 0.5)), z - 0.12 * smooth(6, 7.8, z));
}

// Kopfschilde einer Kobra, abgewickelt: x = Länge, y = 0 Scheitel .. 1 Lippe, gespiegelt
function schildTextur() {
  const W = 1024, c = document.createElement('canvas'); c.width = c.height = W; const g = c.getContext('2d');
  g.fillStyle = '#5b7440'; g.fillRect(0, 0, W, W);
  const X = (z) => ((z - Z0) / (Z1 - Z0)) * W, toene = ['#6f8a48', '#64803f', '#7b9450', '#5c7a40', '#71874a'];
  let nr = 0;
  const schild = (pts, { ton, gold = true, striche = true } = {}) => {
    for (const sp of [-1, 1]) {
      const q = pts.map(([z, s]) => [X(z), W / 2 + (sp * s * W) / 2]), mx = q.reduce((a, p) => a + p[0], 0) / q.length, my = q.reduce((a, p) => a + p[1], 0) / q.length;
      const weg = (k) => { g.beginPath(); q.forEach((p, i) => { const n = q[(i + 1) % q.length], v = q[(i + q.length - 1) % q.length], P = (a) => [mx + (a[0] - mx) * k, my + (a[1] - my) * k], [A, N, L] = [p, n, v].map(P), e = 0.16;
        const ein = [A[0] + (L[0] - A[0]) * e, A[1] + (L[1] - A[1]) * e], aus = [A[0] + (N[0] - A[0]) * e, A[1] + (N[1] - A[1]) * e]; i ? g.lineTo(...ein) : g.moveTo(...ein); g.quadraticCurveTo(...A, ...aus); }); g.closePath(); };
      const f = ton || toene[nr % toene.length];
      weg(0.985); g.fillStyle = f; g.fill(); g.save(); g.clip();
      const v = g.createRadialGradient(mx, my, 4, mx, my, Math.max(...q.map((p) => Math.hypot(p[0] - mx, p[1] - my))));
      v.addColorStop(0, 'rgba(214,205,130,.30)'); v.addColorStop(0.55, 'rgba(214,205,130,.05)'); v.addColorStop(1, 'rgba(20,38,24,.42)'); g.fillStyle = v; g.fillRect(0, 0, W, W);
      if (striche) { g.strokeStyle = 'rgba(30,48,28,.35)'; g.lineWidth = 1.6; for (let i = 0; i < q.length; i++) for (const k of [0.25, 0.5, 0.75]) { const n = q[(i + 1) % q.length], x = q[i][0] + (n[0] - q[i][0]) * k, y = q[i][1] + (n[1] - q[i][1]) * k; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (mx - x) * 0.34, y + (my - y) * 0.34); g.stroke(); } }
      g.restore(); weg(0.985); g.strokeStyle = '#1f2e1d'; g.lineWidth = 6; g.stroke();
      if (gold) { weg(0.84); g.strokeStyle = 'rgba(200,163,84,.8)'; g.lineWidth = 2.6; g.stroke(); }
    }
    nr++;
  };
  // kleine Schuppen am Hinterkopf und an der Schläfe
  for (let j = 0; j < 9; j++) for (let i = 0; i < 15; i++) { const z = -4.6 + j * 0.78, s = i / 13 + (j % 2 ? 0.038 : 0), d = 0.46, e = 0.043; schild([[z - d, s], [z, s - e], [z + d, s], [z, s + e]], { gold: false, striche: false }); }
  schild([[8.9, 0], [8.9, 1.2], [7.05, 1.2], [6.95, 0.45], [7.1, 0]]); // Rostrale
  schild([[7.05, 0], [6.92, 0.44], [6.2, 0.42], [6.2, 0]]); // Internasale
  schild([[6.15, 0], [6.15, 0.43], [4.75, 0.46], [4.7, 0.2], [4.95, 0]]); // Präfrontale
  schild([[6.9, 0.47], [7, 0.8], [5.5, 0.79], [5.6, 0.47]], { ton: '#6a8244' }); // Nasale
  schild([[5.5, 0.48], [5.4, 0.79], [3.75, 0.78], [3.9, 0.48]], { ton: '#5f7a40' }); // Zügel
  schild([[4.6, 0.2], [4.65, 0.45], [3.4, 0.53], [1.7, 0.5], [1.75, 0.17]], { ton: '#54703a' }); // Braue
  schild([[1.65, 0.0], [1.7, 0.16], [1.65, 0.5], [0.3, 0.52], [-1.5, 0.3], [-1.9, 0.0]], { ton: '#738c49' }); // Parietale
  schild([[1.6, 0.53], [1.6, 0.77], [0.2, 0.78], [0.3, 0.54]]); schild([[0.15, 0.55], [0.1, 0.78], [-1.5, 0.77], [-1.2, 0.5]]);
  schild([[3.7, 0.55], [3.7, 0.78], [1.7, 0.78], [1.7, 0.54]], { ton: '#4a5f33', gold: false, striche: false }); // um das Auge
  { // Frontale in der Mitte, einmal für beide Seiten
    const p = [[4.85, 0], [4.55, 0.17], [1.72, 0.14], [1.45, 0]]; schild([...p], { ton: '#7f9653', gold: false });
    g.beginPath(); [[4.6, 0], [4.4, 0.12], [1.95, 0.1], [1.75, 0], [1.95, -0.1], [4.4, -0.12]].forEach(([z, s], i) => g[i ? 'lineTo' : 'moveTo'](X(z), W / 2 + (s * W) / 2)); g.closePath(); g.fillStyle = '#7f9653'; g.fill(); g.strokeStyle = '#c8a354'; g.lineWidth = 3; g.stroke();
    g.beginPath(); [[4.0, 0], [3.4, 0.055], [2.3, 0], [3.4, -0.055]].forEach(([z, s], i) => g[i ? 'lineTo' : 'moveTo'](X(z), W / 2 + (s * W) / 2)); g.closePath(); g.fillStyle = '#b5863c'; g.fill(); g.strokeStyle = '#5f3322'; g.lineWidth = 3; g.stroke(); // Stirnzeichen
  }
  const lab = [7.02, 6.1, 5.1, 4.0, 2.85, 1.6, 0.35, -0.9, -2.0]; // Oberlippenschilde, hell
  for (let i = 0; i < lab.length - 1; i++) schild([[lab[i], 0.815], [lab[i] - 0.04, 1.01], [lab[i + 1], 1.01], [lab[i + 1] + 0.04, 0.8]], { ton: i % 2 ? '#c9b77c' : '#d5c48b', gold: false });
  // dunkler Schläfenstrich mit Goldsaum
  for (const sp of [-1, 1]) for (const [b, f] of [[34, '#c39a4a'], [24, '#26331f']]) { g.beginPath(); g.moveTo(X(1.95), W / 2 + sp * W * 0.325); g.bezierCurveTo(X(0.6), W / 2 + sp * W * 0.33, X(-1), W / 2 + sp * W * 0.36, X(-3.9), W / 2 + sp * W * 0.335); g.strokeStyle = f; g.lineWidth = b; g.lineCap = 'round'; g.stroke(); }
  const t = new THREE.CanvasTexture(c); t.anisotropy = 8; return t;
}

export const ZUNGE = { uAus: { value: 0 }, uTanz: { value: 0 }, uHub: { value: 1 } };
const zungeVert = { kopf: 'uniform float uAus,uTanz,uHub;', main: `float t=vUv.x, sd=vUv.y; float ga=smoothstep(.58,1.,t);
  float l=t*5.4*uAus; float o=t*t*uAus;
  float hoch=o*(uHub*1.25*sin(uTanz-t*1.9)-.55*t), quer=o*.38*sin(uTanz*.37+t);
  float da=smoothstep(.0,.2,uAus);
  p=vec3(position.x*da+sd*ga*(.62+.2*sin(uTanz*.7))*uAus+quer, position.y*da+hoch-.04+ga*.22*uAus, 3.+l+uAus*4.);` };

function zunge() {
  const teile = [];
  for (const s of [-1, 1]) {
    const reihen = [];
    for (let i = 0; i <= 34; i++) {
      const t = i / 34, r = t < 0.58 ? mix(0.27, 0.2, t / 0.58) : mix(0.2, 0.035, ((t - 0.58) / 0.42) ** 0.8);
      reihen.push(Array.from({ length: 8 }, (_, j) => { const e = (j / 8) * Math.PI * 2; return V(Math.cos(e) * r, Math.sin(e) * r * 0.55, t); }));
    }
    teile.push(haut(reihen, { deckel: true, f: '#a33b30', uv: (i) => [i / 34, s] }));
  }
  const g = verbinde(teile);
  const o = bild(g, malfarbe({ vert: zungeVert, uniforms: ZUNGE, frag: { main: 'c=mix(c,vec3(.33,.12,.13),smoothstep(.45,.95,vUv.x)); c*=1.-.3*smoothstep(.05,.0,abs(vO.x))*step(0.,vO.y)*step(vUv.x,.6);' } }), { linie: tusche({ vert: zungeVert, uniforms: ZUNGE, dicke: 1.1, ton: '#3a1714' }) });
  o.traverse((m) => (m.frustumCulled = false));
  return o;
}

export function schlangenkopf() {
  const k = new THREE.Group(), kiefer = new THREE.Group(), N = 96, M = 64;
  // Oberkopf, Gaumen als flache Rückseite
  const lagen = [];
  for (let i = 0; i <= N; i++) {
    const t = i / N, z = mix(Z0, Z1, 1 - (1 - t) ** 1.12), reihe = Array.from({ length: M + 1 }, (_, j) => ober(z, (j / M) * Math.PI));
    const [w] = werte(z); for (const f of [-0.86, -0.4, 0, 0.4, 0.86]) reihe.push(V(f * w, lippe(z) + 0.1 + 0.22 * (1 - f * f), z));
    lagen.push(reihe);
  }
  const L = M + 6, og = haut(lagen, { deckel: true, uv: (i, v) => { const j = v * L; return [i < 0 ? 0 : (lagen[i][0].z - Z0) / (Z1 - Z0), j <= M + 0.01 ? j / M : 2]; } });
  const tex = schildTextur();
  k.add(bild(kontur(og), malfarbe({ uniforms: { uSchild: { value: tex } }, frag: { kopf: 'uniform sampler2D uSchild;', main: 'c=vUv.y>1.001?vec3(.47,.19,.17):texture2D(uSchild,vec2(vUv.x,1.-vUv.y)).rgb;' } }), { linie: tusche({ dicke: 1.6, ton: '#1b2618' }) }));
  // Unterkiefer
  const ul = [];
  for (let i = 0; i <= 70; i++) {
    const z = mix(Z0, Z1 - 0.12, i / 70), reihe = Array.from({ length: 41 }, (_, j) => unter(z, Math.PI - (j / 40) * Math.PI));
    const [w] = werte(z); for (const f of [0.84, 0.35, -0.35, -0.84]) reihe.push(V(f * w * 0.95, lippe(z) - 0.16 - 0.12 * (1 - f * f), z - 0.12 * smooth(6, 7.8, z)));
    ul.push(reihe);
  }
  const ug = haut(ul, { deckel: true, uv: (i, v) => { const j = v * 45; return [mix(Z0, Z1, i / 70), j <= 40.01 ? j / 40 : 2]; } });
  kiefer.add(bild(kontur(ug), malfarbe({ frag: { main: `float m=abs(vUv.y-.5)*2.;
    vec3 creme=vec3(.875,.795,.59); float lab=smoothstep(.72,.735,m);
    float a=abs(fract(vUv.x*.88)-.5), b=abs(fract(vUv.x*.62+m*m*.9)-.5);
    c=mix(creme,vec3(.80,.70,.46),lab*.7); c=mix(c,vec3(.33,.27,.17),mix(smoothstep(.455,.485,b)*.75,smoothstep(.45,.48,a),lab));
    c=mix(c,vec3(.33,.27,.17),smoothstep(.014,.006,abs(m-.73))+smoothstep(.02,.008,m)*smoothstep(1.,3.,vUv.x)*.7);
    if(vUv.y>1.001) c=vec3(.50,.20,.18);` } }), { linie: tusche({ dicke: 1.6, ton: '#1b2618' }) }));
  const angel = V(0, 0.3, -1.6); kiefer.children[0].position.copy(angel).multiplyScalar(-1); kiefer.position.copy(angel); k.add(kiefer);

  // Augen, Nüstern, Zähne, Schmuck
  const t = [], m4 = new THREE.Matrix4();
  const auf = (geo, f, z, a, { s = [1, 1, 1], roll = 0, raus = 0 } = {}) => { // Teil flach auf die Oberfläche setzen, lokal: x nach vorn, y hoch, z hinaus
    const p = ober(z, a), dz = ober(z + 0.05, a).sub(ober(z - 0.05, a)).normalize(), da = ober(z, a + 0.03).sub(ober(z, a - 0.03)), n = V().crossVectors(da, dz).normalize();
    if (n.dot(V(p.x, p.y - 0.6, 0)) < 0) n.negate();
    const hoch = V().crossVectors(n, dz).normalize(); if (hoch.y < 0) hoch.negate();
    const x = dz.clone().multiplyScalar(Math.cos(roll)).addScaledVector(hoch, Math.sin(roll)), y = V().crossVectors(n, x).normalize(); if (y.y < 0) y.negate();
    geo.scale(...s); m4.makeBasis(x, y, n).setPosition(p.addScaledVector(n, raus));
    if (m4.determinant() < 0) { const ix = geo.index.array; for (let i = 0; i < ix.length; i += 3) [ix[i], ix[i + 1]] = [ix[i + 1], ix[i]]; }
    geo.applyMatrix4(m4); if (m4.determinant() < 0) geo.computeVertexNormals(); t.push(farbe(geo, f));
  };
  const kug = (a = 20, b = 14) => new THREE.SphereGeometry(1, a, b), rohr = (p, r, n = 24) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p.map((q) => V(...q))), n, r, 6);
  for (const s of [0, 1]) {
    const A = (a) => (s ? Math.PI - a : a), o = { roll: -0.1, raus: 0.1 };
    const mandel = [[-0.86, 0.05, 0.05], [-0.5, 0.33, 0.13], [0.05, 0.43, 0.17], [0.55, 0.26, 0.13], [0.92, -0.12, 0.03]], lid = [[-0.86, 0.05, 0.05], [-0.4, -0.27, 0.14], [0.15, -0.36, 0.16], [0.6, -0.27, 0.11], [0.92, -0.12, 0.03]];
    auf(kug(), '#b9913f', 2.75, A(0.5), { ...o, s: [0.84, 0.36, 0.16] }); // Augapfel
    auf(kug(), '#6e431c', 2.8, A(0.5), { ...o, s: [0.425, 0.365, 0.19] }); // Iris mit dunklem Rand
    auf(kug(), '#dcae4e', 2.8, A(0.5), { ...o, s: [0.35, 0.31, 0.215] });
    auf(kug(), '#17110d', 2.8, A(0.5), { ...o, s: [0.085, 0.29, 0.24] }); // Schlitzpupille
    auf(kug(8, 6), '#f3ead0', 2.93, A(0.555), { ...o, s: [0.05, 0.05, 0.25] });
    auf(rohr(mandel, 0.085), '#1c1a14', 2.75, A(0.5), { ...o }); auf(rohr(lid, 0.05), '#1c1a14', 2.75, A(0.5), { ...o });
    auf(rohr(mandel.map(([x, y, z]) => [x * 1.1, y + 0.13, z + 0.02]), 0.085), '#7f9653', 2.75, A(0.5), { ...o }); // Lidfalte
    auf(rohr([[-0.86, 0.05, 0.04], [-1.25, 0.1, 0.03], [-1.7, 0.02, 0.0]], 0.045), '#1c1a14', 2.75, A(0.5), { ...o }); // Lidstrich
    auf(kug(12, 8), '#1d1a14', 6.35, A(0.56), { roll: 0.5, s: [0.2, 0.1, 0.05] }); auf(new THREE.TorusGeometry(1, 0.28, 6, 16), '#7f9653', 6.35, A(0.56), { roll: 0.5, s: [0.21, 0.125, 0.16] });
    const sx = s ? -1 : 1; // Fangzähne
    t.push(farbe(haut(Array.from({ length: 9 }, (_, i) => { const q = i / 8, r = 0.105 * (1 - q) + 0.008; return Array.from({ length: 8 }, (_, j) => { const e = -(j / 8) * 6.2832; return V(sx * 0.82 + Math.cos(e) * r, lippe(5.7) + 0.12 - q * 0.62, 5.85 - 0.2 * q * q + Math.sin(e) * r); }); }), { deckel: true }), '#efe6cc'));
  }
  // Diadem: Goldreif, Perlen, Lotosspitzen, Nagamani-Edelstein
  const reif = (z, r, h, f) => t.push(farbe(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 25 }, (_, i) => { const a = mix(0.42, Math.PI - 0.42, i / 24), p = ober(z, a); return p.add(V(p.x * 0.02, h, 0)); })), 60, r, 6), f));
  reif(-0.35, 0.13, 0.06, '#c29645'); reif(-1.05, 0.13, 0.06, '#c29645'); reif(-0.7, 0.24, 0.0, '#9d3a2c');
  for (let i = 0; i <= 18; i++) { const p = ober(-0.7, mix(0.46, Math.PI - 0.46, i / 18)); t.push(teil(kug(8, 6), i % 3 ? '#efe4c6' : '#c29645', [p.x * 1.03, p.y + 0.24, p.z], [0, 0, 0], [0.1, 0.1, 0.1])); }
  for (let i = -4; i <= 4; i++) {
    const a = Math.PI / 2 - i * 0.235, p = ober(-0.7, a), h = 1.75 - Math.abs(i) * 0.25, neig = -Math.atan2(p.x, 3.4) * 0.9;
    const blatt = dreh([[0.06, 0], [0.24, 0.12], [0.33, 0.34], [0.27, 0.6], [0.12, 0.86], [0, 1.05]], 10);
    t.push(teil(blatt, '#c89d4c', [p.x, p.y + 0.12, p.z], [-0.18, 0, neig], [1.05, h, 0.42]));
    const m = V(0, 0.42 * h, 0.13).applyEuler(new THREE.Euler(-0.18, 0, neig)).add(p); if (i) t.push(teil(kug(10, 8), i % 2 ? '#3f6f73' : '#9d3a2c', [m.x, m.y + 0.12, m.z], [-0.18, 0, neig], [0.12, 0.17, 0.07]));
  }
  { const p = ober(-0.35, Math.PI / 2); t.push(teil(kug(18, 12), '#c29645', [0, p.y + 0.72, p.z + 0.02], [-0.18, 0, 0], [0.46, 0.6, 0.16]), teil(kug(18, 12), '#a3332a', [0, p.y + 0.72, p.z + 0.1], [-0.18, 0, 0], [0.33, 0.46, 0.2]), teil(kug(8, 6), '#e9b8a0', [-0.1, p.y + 0.9, p.z + 0.25], [0, 0, 0], [0.06, 0.09, 0.05])); }
  k.add(bild(verbinde(t), malfarbe(), { linie: tusche({ dicke: 0.75, ton: '#1b2618' }) }));
  k.add(zunge());
  k.userData.kiefer = kiefer;
  return k;
}

// Züngeln: herausschnellen, mehrmals auf und ab wippen, einziehen. Kurze Pausen, beim Quirlen öfter
export class Zuengeln {
  constructor() { this.t = 1.2; this.dauer = 2.6; this.pause = 1.6; }
  schritt(dt, wucht, kiefer) {
    this.t += dt; if (this.t > this.dauer + this.pause) { this.t = 0; this.pause = mix(1.9, 0.9, wucht) * (0.7 + 0.6 * Math.random()); this.dauer = 2.2 + 0.9 * Math.random(); }
    const aus = smooth(0, 0.22, this.t) * smooth(this.dauer, this.dauer - 0.3, this.t);
    ZUNGE.uAus.value = aus; ZUNGE.uTanz.value += dt * 15; ZUNGE.uHub.value = 0.75 + 0.35 * Math.sin(this.t * 2.1);
    kiefer.rotation.x = 0.012 + 0.048 * aus;
  }
}
