// Parvatis Palast, Vorhof, Meditationsfelsen und der Berg Kailash. Örtliches Maß: Türschwelle im Ursprung, +z zum Betrachter, +x nach Norden.
import * as THREE from 'three';
import { KAIL, rng, fbm, noise, smooth, gelaende } from './world.js';
import { malfarbe, tusche, bild, schar } from './paint.js';
import { V, teil, verbinde, dreh, farbe, kontur } from './geo.js';
import { krone, laubMat } from './tal.js';

export const SOCKEL = 1.05;
const W = '#e8dcc3', W2 = '#f0e7d2', R = '#a9553f', R2 = '#8a3b2c', G = '#c39a4a', BLAU = '#4f7079';

// Höhe des Bodens unter den Figuren
export function bodenOrt(x, z) {
  const treppe = (d) => SOCKEL * Math.max(0, 1 - Math.ceil(Math.max(0, d) / 0.6) / 3);
  if (z > 5) return Math.abs(x) < 4 ? treppe(z - 5) : 0;
  return Math.abs(x) <= 11 ? SOCKEL : treppe(Math.abs(x) - 11);
}

// Mehrpassbogen: halbe Breite b, Kämpferhöhe k, Scheitel h
export function bogen(P, b, k, h, unten = 0) {
  const n = 4; P.moveTo(-b, unten); P.lineTo(-b, k);
  const pkt = (i) => { const u = i / n; return [-b * Math.cos((u * Math.PI) / 2) ** 0.85, k + (h - k) * Math.sin((u * Math.PI) / 2) ** 1.1]; };
  const l = []; for (let i = 0; i <= n; i++) l.push(pkt(i)); for (let i = n - 1; i >= 0; i--) l.push([-pkt(i)[0], pkt(i)[1]]);
  for (let i = 1; i < l.length; i++) { const [ax, ay] = l[i - 1], [cx, cy] = l[i], mx = (ax + cx) / 2, my = (ay + cy) / 2, lx = cx - ax, ly = cy - ay; P.quadraticCurveTo(mx - ly * 0.42, my + lx * 0.42, cx, cy); }
  P.lineTo(b, unten); P.closePath(); return P;
}
export const platte = (form, tief, seg = 6) => new THREE.ExtrudeGeometry(form, { depth: tief, bevelEnabled: false, curveSegments: seg });
export const kuppel = (r) => dreh([[0.86, 0], [0.98, 0.18], [1.0, 0.42], [0.92, 0.72], [0.7, 1.02], [0.4, 1.25], [0.16, 1.4], [0.09, 1.55]].map(([a, b]) => [a * r, b * r]), 28);
export const spitze = (r) => dreh([[0.05, 0], [0.16, 0.05], [0.13, 0.14], [0.04, 0.2], [0.1, 0.27], [0.03, 0.36], [0, 0.62]].map(([a, b]) => [a * r, b * r]), 12);
export const saeule = (h) => dreh([[0.32, 0], [0.34, 0.12], [0.22, 0.22], [0.27, 0.5], [0.19, 0.75], [0.17, h * 0.6], [0.16, h - 0.5], [0.24, h - 0.38], [0.18, h - 0.28], [0.32, h]], 12);

export function chhatri(t, x, y, z, s) {
  for (const a of [-1, 1]) for (const b of [-1, 1]) t.push(teil(saeule(2.1), W, [x + a * 0.8 * s, y, z + b * 0.8 * s], [0, 0, 0], [s * 0.7, s, s * 0.7]));
  t.push(teil(new THREE.CylinderGeometry(1.25, 1.75, 0.22, 4, 1), R, [x, y + 2.2 * s, z], [0, Math.PI / 4, 0], [s, s, s]), teil(kuppel(1), W2, [x, y + 2.3 * s, z], [0, 0, 0], [s, s, s]), teil(spitze(1.5), G, [x, y + 3.82 * s, z], [0, 0, 0], [s, s, s]));
}

export function palast() {
  const t = [], q = (w, h, d, x, y, z, f = W) => t.push(teil(new THREE.BoxGeometry(w, h, d), f, [x, y + h / 2, z])), P = SOCKEL;
  // Sockel mit Fries, Stufen vorn und an beiden Seiten
  q(22, P + 2, 13, 0, -2, -1.5, W); q(22.3, 0.16, 13.3, 0, P - 0.15, -1.5, R); q(22.24, 0.14, 13.24, 0, 0.16, -1.5, R);
  for (let x = -10.4; x <= 10.5; x += 0.8) if (Math.abs(x) > 4.2) t.push(teil(new THREE.SphereGeometry(0.2, 8, 6), G, [x, 0.6, 5.0], [0, 0, 0], [1, 1, 0.3]));
  for (let i = 1; i <= 2; i++) { const h = P * (1 - i / 3); q(8, h + 1, 0.6, 0, -1, 5 + (i - 0.5) * 0.6, i % 2 ? W2 : W); for (const s of [-1, 1]) q(0.6, h + 1, 5, s * (11 + (i - 0.5) * 0.6), -1, 2.5, i % 2 ? W2 : W); }
  // Hauptbau: Wände um die Öffnung, dahinter der dunkle Raum
  for (const s of [-1, 1]) { q(4.7, 7.2, 8, s * 4.15, P, -4); q(0.5, 7.2, 0.3, s * 6.35, P, 0.12, W2); }
  q(4, 2.2, 8, 0, P + 5, -4); q(3.8, 5.2, 0.3, 0, P, -6.4, '#6d3428'); q(3.7, 0.1, 6.4, 0, P - 0.06, -3.2, R2); q(3.9, 0.1, 6.3, 0, P + 4.92, -3.25, '#5a2a20'); for (const s of [-1, 1]) q(0.1, 5, 6.2, s * 1.76, P, -3.3, '#7a3a2c');
  const form = new THREE.Shape(); form.moveTo(-2.75, 0); form.lineTo(-2.75, 6.5); form.lineTo(2.75, 6.5); form.lineTo(2.75, 0); form.closePath(); form.holes.push(bogen(new THREE.Path(), 1.6, 2.9, 4.7, 0));
  t.push(teil(platte(form, 0.4), R, [0, P, 0]));
  const rand = new THREE.Shape(); bogen(rand, 1.78, 2.95, 4.95, 0); rand.holes.push(bogen(new THREE.Path(), 1.6, 2.9, 4.7, 0)); t.push(teil(platte(rand, 0.1), G, [0, P, 0.4]));
  for (const [w, h, x, y] of [[5.7, 0.2, 0, 6.42], [5.7, 0.1, 0, 5.62]]) q(w, h, 0.56, x, P + y, 0.22, G);
  for (let i = -5; i <= 5; i++) { t.push(teil(new THREE.SphereGeometry(0.17, 10, 6), i % 2 ? W2 : G, [i * 0.46, P + 6.06, 0.4], [0, 0, 0], [1, 1, 0.4])); }
  for (const s of [-1, 1]) t.push(teil(dreh([[0, 0], [0.42, 0.03], [0.4, 0.07], [0.12, 0.1], [0, 0.12]], 12), G, [s * 2.1, P + 4.75, 0.38], [Math.PI / 2, 0, 0]));
  // Nischen mit blauem Grund
  const nische = (x, y, z, s) => { t.push(teil(platte(bogen(new THREE.Shape(), 0.85, 1.6, 2.6), 0.1), G, [x, y, z], [0, 0, 0], [s, s, 1]), teil(platte(bogen(new THREE.Shape(), 0.7, 1.5, 2.38, 0.14), 0.14), BLAU, [x, y, z], [0, 0, 0], [s, s, 1]));
    for (let k = 0; k < 6; k++) { const a = k * 1.047; t.push(teil(new THREE.SphereGeometry(0.11, 7, 5), '#d9b9a0', [x + Math.cos(a) * 0.17 * s, y + (1.75 + Math.sin(a) * 0.17) * s, z + 0.15], [0, 0, 0], [s, s, 0.3])); }
    t.push(teil(dreh([[0, 0], [0.2, 0.04], [0.1, 0.12], [0.28, 0.3], [0.22, 0.55], [0.1, 0.65], [0.16, 0.75], [0, 0.76]], 12), G, [x, y + 0.2 * s, z + 0.14], [0, 0, 0], [s, s, 0.35])); };
  for (const s of [-1, 1]) { nische(s * 4.5, P + 0.7, 0, 1); nische(s * 4.5, P + 4.1, 0, 0.85); }
  // Flügel
  for (const s of [-1, 1]) { q(4.2, 4.6, 6.4, s * 8.5, P, -4.4); nische(s * 8.5, P + 0.8, -1.2, 1.05); q(4.7, 0.2, 7.2, s * 8.55, P + 4.5, -4.4, R); q(4.3, 0.55, 6.5, s * 8.5, P + 4.7, -4.4, W2); chhatri(t, s * 8.7, P + 5.2, -3.6, 1.05); }
  // Traufe, Brüstung mit Zinnen, Kuppeln
  t.push(teil(new THREE.CylinderGeometry(9.4, 10.4, 0.35, 4, 1).rotateY(Math.PI / 4), R, [0, P + 7.3, -4], [0, 0, 0], [1, 1, 0.64])); q(13.2, 0.75, 8.2, 0, P + 7.4, -4, W2);
  const z1 = new THREE.Shape(); z1.moveTo(-0.24, 0); z1.quadraticCurveTo(-0.3, 0.32, 0, 0.6); z1.quadraticCurveTo(0.3, 0.32, 0.24, 0); z1.closePath();
  for (let x = -6.3; x <= 6.35; x += 0.7) t.push(teil(platte(z1, 0.16, 4), W, [x, P + 8.15, -0.1]));
  for (const s of [-1, 1]) for (let x = -1.75; x <= 1.8; x += 0.7) t.push(teil(platte(z1, 0.16, 4), W, [s * 8.5 + x, P + 5.25, -1.35]));
  t.push(teil(dreh([[2.7, 0], [2.7, 0.9], [2.9, 1.0], [2.9, 1.25], [2.6, 1.3]], 28), W, [0, P + 8.1, -4.2]), teil(dreh([[2.95, 0], [2.95, 0.16]], 28), G, [0, P + 9.15, -4.2]), teil(kuppel(2.75), W2, [0, P + 9.35, -4.2]), teil(spitze(3.6), G, [0, P + 13.4, -4.2]));
  for (let i = 0; i < 16; i++) { const a = (i / 16) * 6.283; t.push(teil(new THREE.SphereGeometry(0.42, 7, 5), G, [Math.cos(a) * 0.85, P + 12.95, -4.2 + Math.sin(a) * 0.85], [0, -a, 0.5], [1, 0.3, 0.5])); }
  for (const s of [-1, 1]) chhatri(t, s * 4.9, P + 8.1, -2.4, 0.95);
  // Ringelblumengirlande über der Tür
  for (let b = -2; b < 2; b++) for (let i = 0; i <= 8; i++) { const u = i / 8, x = (b + u) * 1.25; t.push(teil(new THREE.SphereGeometry(0.115, 7, 5), i % 3 ? '#dba233' : '#c8662f', [x, P + 5.5 - 0.42 * (1 - (2 * u - 1) ** 2), 0.62])); }
  // Lichtersäulen am Rand des Sockels
  for (const s of [-1, 1]) { t.push(teil(saeule(1.9), R, [s * 4.6, P, 4.3]), teil(dreh([[0.06, 0], [0.4, 0.16], [0.44, 0.24], [0.1, 0.2], [0, 0.2]], 16), G, [s * 4.6, P + 1.9, 4.3]), teil(dreh([[0.02, 0], [0.12, 0.14], [0.07, 0.34], [0, 0.55]], 8), '#e8b455', [s * 4.6, P + 2.1, 4.3])); }
  const o = bild(verbinde(t), malfarbe({ frag: { main: 'vec2 q=abs(N.y)>.7?vW.xz:vec2(vW.x+vW.z,vW.y); float a=texture2D(uPig,q*.09).g; c*=.88+.22*a;' } }));
  // Türflügel, an den Außenseiten angeschlagen
  o.userData.tuer = [-1, 1].map((s) => {
    const f = new THREE.Shape(); f.moveTo(0, 0); f.lineTo(0, 4.72); f.lineTo(-s * 1.64, 4.72); f.lineTo(-s * 1.64, 0); f.closePath(); const b = [teil(platte(f, 0.14), '#7c4a30', [0, 0, 0])];
    for (let j = 0; j < 4; j++) for (let i = 0; i < 2; i++) b.push(teil(new THREE.BoxGeometry(0.62, 0.92, 0.08), '#96603c', [-s * (0.42 + i * 0.76), 0.62 + j * 1.08, 0.15]), teil(new THREE.SphereGeometry(0.11, 8, 6), G, [-s * (0.42 + i * 0.76), 0.62 + j * 1.08, 0.2], [0, 0, 0], [1, 1, 0.6]));
    b.push(teil(new THREE.TorusGeometry(0.15, 0.035, 6, 16), G, [-s * 1.42, 2.1, 0.2]));
    const g = bild(verbinde(b)); g.position.set(s * 1.64, P, -0.2); o.add(g); return g;
  });
  return o;
}

export function hof() {
  const g = new THREE.Group(), pl = new THREE.BoxGeometry(48, 0.3, 46); farbe(pl, '#fff'); kontur(pl);
  const boden = bild(pl, malfarbe({ frag: { main: `
    vec2 q=vec2(vO.x,vO.z); float r=length(q-vec2(0.,2.)); vec2 k=q/1.9; k.x+=.5*mod(floor(k.y),2.); vec2 f=abs(fract(k)-.5), i=floor(k);
    float t=fract(sin(dot(i,vec2(12.9,78.2)))*43758.5), a=texture2D(uPig,q*.05).r; randK=.05;
    c=mix(vec3(.82,.765,.66),vec3(.87,.82,.72),t)*(.92+.16*a); float fern=clamp(1.-length(cameraPosition-vW)/70.,0.,1.);
    c*=1.-.24*fern*smoothstep(.476,.492,max(f.x,f.y));
    // eingelegter Lotos in der Mitte
    float w=atan(q.y-2.,q.x), bl=6.+1.5*abs(cos(w*8.)); if(r<8.6){ vec3 m=mix(vec3(.72,.43,.33),vec3(.90,.84,.72),step(bl,r)); m=mix(m,vec3(.80,.65,.36),step(r,3.6+.8*abs(cos(w*4.)))); m=mix(m,vec3(.72,.43,.33),step(r,1.3)); c=mix(c,m*(.92+.14*a),.8); c*=1.-.3*fern*smoothstep(.07,.03,min(abs(r-bl),abs(r-8.55))); }
    c=mix(c,vec3(.91,.92,.89),smoothstep(.56,.58,texture2D(uPig,q*.013+.2).r)*.85*smoothstep(9.5,10.5,r+(a-.5)*6.));` } }));
  boden.position.set(0, -0.1, 28); g.add(boden);
  // Meditationsfelsen
  const f = new THREE.IcosahedronGeometry(1, 5), p = f.attributes.position, v = V();
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const n = 0.8 + 0.45 * noise(v.x * 2 + 5, v.z * 2 + v.y * 1.5); p.setXYZ(i, v.x * 2.5 * n, Math.min(1.45, v.y * 2.3 * n), v.z * 2 * n); }
  f.computeVertexNormals(); const t = [teil(f, '#9b9384')];
  const fell = new THREE.CylinderGeometry(1.35, 1.45, 0.08, 24); t.push(teil(fell, '#c98f3f', [0, 1.49, 0.05], [0, 0, 0], [1.15, 1, 0.95]));
  for (let i = 0; i < 16; i++) { const a = i * 0.785 + (i > 7 ? 0.39 : 0), r = i > 7 ? 0.8 : 1.15; t.push(teil(new THREE.SphereGeometry(0.2, 6, 4), '#4a2f22', [Math.cos(a) * r * 1.15, 1.53, 0.05 + Math.sin(a) * r * 0.95], [0, -a, 0], [1, 0.12, 0.28])); }
  const fels = bild(verbinde(t), malfarbe({ frag: { main: 'float a=texture2D(uPig,vW.xy*.13+vW.z*.07).g; c*=.8+.4*a; if(vW.y<.0)c=c;' } })); fels.position.set(-15.4, 0, 0.5); g.add(fels);
  // Bäume am Rand: Zedern und runde Kronen
  const r = rng(5), ms = [[], []], setz = (x, z, i) => { const w = V(x, 0, z), h = gelaende(KAIL.x + z, KAIL.z - x) - KAIL.y, s = 0.8 + r() * 0.5; w.y = h - 0.2; ms[i].push(new THREE.Matrix4().compose(w, new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), r() * 6), V(s, s * (0.9 + r() * 0.3), s))); };
  for (const s of [-1, 1]) { for (let i = 0; i < 13; i++) setz(s * (27 + r() * 13), 52 - i * 4.4, i % 3 === 1 ? 1 : 0); for (let i = 0; i < 7; i++) setz(s * (14 + i * 2.8 + r() * 2), -11 - r() * 9, i % 3 === 2 ? 1 : 0); }
  const ze = []; for (let i = 0; i < 6; i++) { const k = krone(70 + i, 9, 2), b = 2.7 - i * 0.42; k.scale(b, 0.95, b); k.translate(0, 2.4 + i * 1.35, 0); ze.push(k); }
  const kr = krone(81, 10, 3); kr.scale(3.4, 3.1, 3.4); kr.translate(0, 4.9, 0);
  const st = verbinde([teil(new THREE.CylinderGeometry(0.2, 0.42, 4.6, 7), '#6d503d', [0, 2.2, 0])]), tl = tusche();
  g.add(schar(st, malfarbe(), [...ms[0], ...ms[1]], { linie: tl }), schar(verbinde(ze), laubMat('#1f3a30', '#58785a'), ms[0], { linie: tl }), schar(kr, laubMat('#2a4028', '#7f8a50'), ms[1], { linie: tl }));
  return g;
}

// Kailash: weiße Pyramide mit waagrechten Felsbändern, Weltmaß
export function kailash() {
  const N = 150, M = 46, pos = [], uv = [], idx = [], H = 262, B = 330, cx = -905, cz = 205;
  for (let j = 0; j <= M; j++) for (let i = 0; i <= N; i++) {
    const u = j / M, a = (i / N) * Math.PI * 2, eck = 1 / Math.max(Math.abs(Math.cos(a)), Math.abs(Math.sin(a))) ** 0.55;
    const grat = 1 + 0.1 * (fbm(Math.cos(a) * 3 + 9, Math.sin(a) * 3 + u * 2) - 0.5) * 2, r = B * (1 - u) ** 0.82 * eck * grat * (1 + 0.02 * Math.sin(u * 60));
    const y = H * (u < 0.86 ? u : 0.86 + 0.14 * Math.sin(((u - 0.86) / 0.14) * 1.57));
    pos.push(cx + Math.cos(a + 0.5) * r, y + 10 * (noise(a * 9, u * 14) - 0.5), cz + Math.sin(a + 0.5) * r); uv.push(a, u);
    if (j < M && i < N) { const k = j * (N + 1) + i; idx.push(k, k + N + 1, k + 1, k + 1, k + N + 1, k + N + 2); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); farbe(g, '#fff'); kontur(g);
  return bild(g, malfarbe({ frag: { main: `
    float n=texture2D(uPig,vec2(vUv.x*.6,vW.y*.004)).r, m=texture2D(uPig,vec2(vUv.x*2.4,vW.y*.011)).g; float u=vUv.y;
    float band=smoothstep(.36,.42,abs(fract(vW.y*.026+n*1.3)-.5)+(m-.5)*.35);
    vec3 schnee=mix(vec3(.80,.86,.89),vec3(.95,.95,.92),smoothstep(.42,.5,n)), fels=mix(vec3(.50,.56,.60),vec3(.60,.63,.63),m);
    float s=smoothstep(.10,.34,u+(n-.5)*.5); c=mix(fels,schnee,max(s*(1.-band*.85),smoothstep(.74,.84,u+(m-.5)*.2))); randK=.12;` } }), { linie: tusche({ dicke: 1.3, ton: '#5d6a72' }) });
}
