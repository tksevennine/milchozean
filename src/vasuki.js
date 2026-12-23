// Vasuki: ein durchgehender Körper entlang einer Spline-Kurve, die als Textur in den Vertex-Shader geht.
// Der Körper gleitet beim Ziehen auf dieser Kurve hin und her.
import * as THREE from 'three';
import { MANDARA, KOPFSEITE, meerY, gelaende, mix, smooth, clamp } from './world.js';
import { malfarbe, tusche, bild } from './paint.js';
import { V, haut, teil, verbinde, kontur, farbe, dreh } from './geo.js';
import { schuppen } from './textures.js';
import { bergR, WICKEL } from './mandara.js';

export const GROSS = 3.9; // Maßstab der Götter und Dämonen
const WINDUNGEN = 2.5, N = 2048;
// Reihen auf den beiden Landzungen, Seite: 1 = Schwanz, -1 = Kopf (vor Spiegelung)
export const REIHE = { x0: 27, z0: -212, x1: 58, z1: -205 };
const griff = (x, z) => Math.max(gelaende(x, z), 0.6) + 0.98 * GROSS;

const radius = (u) => { // u: 0 Schwanzspitze, 1 Halsansatz
  const a = mix(0.16, 0.8, smooth(0, 0.035, u)), b = mix(a, 2.75, smooth(0.05, 0.42, u));
  return u < 0.05 ? a : mix(b, 1.3, smooth(0.64, 0.9, u));
};

function ende(seite) { // vom Berg zum Ufer, dann entlang der Reihe und auslaufend
  const y0 = seite > 0 ? WICKEL[0] : WICKEL[1], r = bergR(y0) + 2.1, p = [], n = 22;
  for (let i = 1; i <= n; i++) {
    const t = i / n, z = mix(MANDARA.z, REIHE.z0, t), x = mix(r, REIHE.x0, t ** 1.7) + 5 * Math.sin(Math.PI * t) ** 2;
    const w = meerY(z), g = griff(REIHE.x0, REIHE.z0), basis = mix(w + 6.5, g, smooth(0.72, 1, t));
    const abst = (y0 - meerY(MANDARA.z) - 6.5) * (1 - t) ** 2.5;
    p.push(V(x, basis + abst + 3.1 * Math.sin(t * Math.PI * 2 * 2.5 + 2.2) * smooth(0.22, 0.45, t) * smooth(1, 0.8, t), z));
  }
  for (let i = 1; i <= 5; i++) { const x = mix(REIHE.x0, REIHE.x1, i / 5), z = mix(REIHE.z0, REIHE.z1, i / 5); p.push(V(x, griff(x, z), z)); }
  const aus = seite > 0 ? [[66, -201, 0.8], [73, -193, 0.5], [76, -182, 0.38], [74, -171, 0.36], [67, -164, 0.36], [60, -162, 0.36]] : [[68, -203, 1], [78, -201, 1], [88, -199, 1]];
  for (const [x, z, k] of aus) p.push(V(x, seite > 0 ? Math.max(gelaende(x, z), 0.6) + (griff(x, z) - gelaende(x, z)) * (k - 0.25) + 0.3 : griff(62, -204), z));
  for (const q of p) q.x *= seite * -KOPFSEITE;
  return p;
}

const S = {};
function bahn() {
  const h = -KOPFSEITE, wick = [], n = 60;
  for (let i = 0; i <= n; i++) {
    const t = i / n, a = -t * WINDUNGEN * Math.PI * 2, y = mix(WICKEL[0], WICKEL[1], smooth(-0.08, 1.08, t) * 0.5 + t * 0.5), r = bergR(y) + 2.1;
    wick.push(V(MANDARA.x + h * Math.cos(a) * r, y, MANDARA.z + Math.sin(a) * r));
  }
  const pts = [...ende(1).reverse(), ...wick, ...ende(-1)];
  const k = new THREE.CatmullRomCurve3(pts, false, 'centripetal'); k.arcLengthDivisions = 8000;
  S.laenge = k.getLength();
  S.p = k.getSpacedPoints(N - 1);
  // letzte Unruhe herausnehmen
  for (let w = 0; w < 14; w++) { const q = S.p.map((x) => x.clone()); for (let i = 1; i < N - 1; i++) S.p[i].copy(q[i - 1]).add(q[i + 1]).multiplyScalar(0.25).addScaledVector(q[i], 0.5); }
  const d = new Float32Array(N * 4); S.p.forEach((q, i) => q.toArray(d, i * 4));
  S.tex = new THREE.DataTexture(d, N, 1, THREE.RGBAFormat, THREE.FloatType); S.tex.needsUpdate = true;
  const naechst = (x, z) => { let b = 0, m = 1e9; S.p.forEach((q, i) => { const e = (q.x - x) ** 2 + (q.z - z) ** 2; if (e < m) { m = e; b = i; } }); return (b / (N - 1)) * S.laenge; };
  S.schwanzReihe = [naechst(h * REIHE.x1, REIHE.z1), naechst(h * REIHE.x0, REIHE.z0)];
  S.kopfReihe = [naechst(-h * REIHE.x0, REIHE.z0), naechst(-h * REIHE.x1, REIHE.z1)];
  S.s0 = S.schwanzReihe[0] - 30; S.s1 = S.kopfReihe[1] + 5;
}
bahn();
export const BAHN = S;

export const VU = { uKurve: { value: S.tex }, uVersatz: { value: 0 }, uSchlaengel: { value: 0 }, uAmp: { value: 0.35 } };
// freie Strecken über dem Wasser wogen leicht
const frei = (s) => smooth(S.schwanzReihe[1], S.schwanzReihe[1] + 60, s) * (1 - smooth(S.schwanzReihe[1] + 90, S.schwanzReihe[1] + 150, s))
  + smooth(S.kopfReihe[0] - 150, S.kopfReihe[0] - 90, s) * (1 - smooth(S.kopfReihe[0] - 60, S.kopfReihe[0], s));
export function punkt(s, ziel = V()) {
  const f = clamp(s / S.laenge) * (N - 1), i = Math.min(N - 2, Math.floor(f));
  ziel.lerpVectors(S.p[i], S.p[i + 1], f - i);
  ziel.y += frei(s) * VU.uAmp.value * Math.sin(s * 0.1 - VU.uSchlaengel.value);
  return ziel;
}

const VERT = {
  kopf: `uniform sampler2D uKurve; uniform float uVersatz,uSchlaengel,uAmp; attribute vec2 aLage;
  float frei(float s){ return smoothstep(${S.schwanzReihe[1].toFixed(2)},${(S.schwanzReihe[1] + 60).toFixed(2)},s)*(1.-smoothstep(${(S.schwanzReihe[1] + 90).toFixed(2)},${(S.schwanzReihe[1] + 150).toFixed(2)},s))
    +smoothstep(${(S.kopfReihe[0] - 150).toFixed(2)},${(S.kopfReihe[0] - 90).toFixed(2)},s)*(1.-smoothstep(${(S.kopfReihe[0] - 60).toFixed(2)},${S.kopfReihe[0].toFixed(2)},s)); }
  vec3 bahn(float s){ float f=clamp(s/${S.laenge.toFixed(3)},0.,1.)*${N - 1}.; float i=min(floor(f),${N - 2}.);
    vec3 a=texelFetch(uKurve,ivec2(int(i),0),0).xyz, b=texelFetch(uKurve,ivec2(int(i)+1,0),0).xyz; vec3 q=mix(a,b,f-i);
    q.y+=frei(s)*uAmp*sin(s*.1-uSchlaengel); return q; }`,
  // aLage: Bogenlänge am Körper, Radius. position: Querschnittsrichtung
  main: `float s=aLage.x+uVersatz; vec3 q=bahn(s), T=normalize(bahn(s+.9)-bahn(s-.9)), B=normalize(cross(T,vec3(0.,1.,0.))), Q=cross(B,T);
    vec3 dir=B*position.x+Q*position.y; p=q+dir*aLage.y; n=normalize(dir+T*position.z);`,
};
const FRAG = { kopf: 'uniform sampler2D uSchuppen;', main: `
    // vUv.x: Meter am Körper, vUv.y: 0..1 um den Querschnitt, 0.5 = Bauchmitte
    float bauch=abs(vUv.y-.5)*2., rk=max(vC.r,.05);
    float grenze=.34;
    vec3 t=texture2D(uSchuppen,vec2(vUv.x*.155,vUv.y*3.)).rgb;
    vec3 gruen=mix(vec3(.225,.315,.185),vec3(.485,.565,.30),smoothstep(.2,.95,t.r));
    gruen=mix(gruen,vec3(.70,.545,.27),t.b*step(.6,t.r+.35)*.8);
    gruen=mix(gruen,vec3(.135,.19,.135),t.g*.85);
    gruen=mix(gruen,gruen*.8,smoothstep(.75,1.,bauch));
    float pl=abs(fract(vUv.x*.95+bauch*bauch*1.1)-.5);
    vec3 creme=mix(vec3(.885,.80,.585),vec3(.80,.685,.455),smoothstep(.12,.5,pl)); creme=mix(creme,vec3(.44,.34,.21),smoothstep(.46,.485,pl)*.8);
    c=mix(creme,gruen,smoothstep(grenze-.012,grenze+.012,bauch));
    c=mix(c,vec3(.69,.53,.25),smoothstep(.028,.018,abs(bauch-grenze-.012)));` };

export function koerper() {
  const L = S.s1 - S.s0, A = 1100, R = 18, pos = [], nor = [], uv = [], lage = [], idx = [], col = [];
  for (let i = 0; i <= A; i++) {
    const u = i / A, r = radius(u), dr = (radius(Math.min(1, u + 0.002)) - radius(Math.max(0, u - 0.002))) / (0.004 * L);
    for (let j = 0; j <= R; j++) {
      const w = j / R, a = Math.PI / 2 + w * Math.PI * 2; // w=0.5 ist unten
      pos.push(Math.cos(a), Math.sin(a) * (Math.sin(a) < 0 ? 0.88 : 1), -dr); nor.push(Math.cos(a), Math.sin(a), 0); uv.push(u * L, w); lage.push(S.s0 + u * L, r); col.push(1, 1, 1);
      if (i < A && j < R) { const q = i * (R + 1) + j; idx.push(q, q + R + 1, q + 1, q + 1, q + R + 1, q + R + 2); }
    }
  }
  const g = new THREE.BufferGeometry(), f = (a, n) => new THREE.Float32BufferAttribute(a, n);
  g.setAttribute('position', f(pos, 3)); g.setAttribute('normal', f(nor, 3)); g.setAttribute('aKontur', f(nor, 3)); g.setAttribute('uv', f(uv, 2)); g.setAttribute('aLage', f(lage, 2)); g.setAttribute('color', f(col, 3));
  g.setIndex(idx);
  const o = bild(g, malfarbe({ vert: VERT, frag: FRAG, uniforms: { ...VU, uSchuppen: { value: schupp() } } }), { linie: tusche({ vert: VERT, uniforms: VU, dicke: 1.5, ton: '#20291c' }) });
  o.traverse((m) => (m.frustumCulled = false));
  return o;
}
let sTex; const schupp = () => (sTex ||= schuppen());

// Aufgerichteter Hals mit Haube und Kopf. Lokal: +x = Bahnrichtung nach außen, y oben, F = Blickrichtung
export function kopf() {
  const g = new THREE.Group(), a = punkt(S.s1 - 1), b = punkt(S.s1 + 1), T = b.sub(a).setY(0).normalize();
  const F = V(0, 0, -98).sub(punkt(S.s1)).setY(0).normalize(), O = V(0, 1, 0);
  const am = (t, y, f) => V().addScaledVector(T, t).addScaledVector(O, y).addScaledVector(F, f);
  const mitte = new THREE.CatmullRomCurve3([am(-2, 0, 0), am(2, 0.1, 0), am(5.2, 1.6, 0), am(6.6, 5.4, -0.6), am(5.6, 10, -1.6), am(4, 14.5, -1.9), am(3, 18.6, -0.8), am(2.7, 21.2, 1.0)], false, 'centripetal');
  const L = mitte.getLength(), A = 110, C = 56, lagen = [], dunkel = [];
  for (let i = 0; i <= A; i++) {
    const t = i / A, q = mitte.getPointAt(t), tg = mitte.getTangentAt(t), n = O.clone().multiplyScalar(-1).lerp(F, smooth(0.08, 0.42, t));
    n.addScaledVector(tg, -n.dot(tg)).normalize(); const w = V().crossVectors(tg, n).normalize();
    const h = smooth(0.36, 0.70, t) * (1 - smooth(0.74, 0.985, t) ** 1.25), br = mix(1.3, 7.0, h) + 0.45 * smooth(0, 0.35, t) * (1 - h), di = mix(1.24, 0.8, h) + 0.4 * smooth(0, 0.35, t) * (1 - h);
    lagen.push(Array.from({ length: C }, (_, j) => {
      const e = Math.PI - (j / C) * Math.PI * 2, c = Math.cos(e), s = Math.sin(e); // j=C/2: vorn (Bauch)
      const seit = s, vorn = -c;
      return q.clone().addScaledVector(w, seit * br).addScaledVector(n, -vorn * di * (1 - 0.55 * h * seit * seit) + h * 1.9 * seit * seit);
    }));
    dunkel.push(h);
  }
  const hut = haut(lagen, { uv: (i, v) => [S.s1 - S.s0 + (i / A) * L, v], f: '#fff' });
  const hf = [], cnt = hut.attributes.position.count, cl = C + 1; for (let i = 0; i < cnt; i++) hf.push(dunkel[Math.min(A, Math.floor(i / cl))], i % cl / C, 0);
  hut.setAttribute('color', new THREE.Float32BufferAttribute(hf, 3)); kontur(hut);
  const hutMat = malfarbe({ uniforms: { uSchuppen: { value: schupp() } }, side: THREE.DoubleSide, frag: { kopf: FRAG.kopf, main: `float h=clamp(vC.r,0.,1.);
    float bauch=abs(vUv.y-.5)*2., seit=sin(min(bauch,.5)*3.14159);
    vec3 t=texture2D(uSchuppen,vec2(vUv.x*.155,vUv.y*3.*(1.+h*1.4))).rgb;
    vec3 gruen=mix(vec3(.225,.315,.185),vec3(.485,.565,.30),smoothstep(.2,.95,t.r)); gruen=mix(gruen,vec3(.135,.19,.135),t.g*.85);
    float g=mix(.34,.165,h);
    float pl=abs(fract(vUv.x*.95+bauch*bauch*2.)-.5);
    vec3 creme=mix(vec3(.885,.80,.585),vec3(.80,.685,.455),smoothstep(.12,.5,pl)); creme=mix(creme,vec3(.44,.34,.21),smoothstep(.46,.485,pl)*.8);
    // Haubeninnenseite: ockerrot mit Schuppenzeichnung und dunklem Rand
    vec3 innen=mix(vec3(.60,.40,.235),vec3(.76,.585,.34),smoothstep(.2,.95,t.r)); innen=mix(innen,vec3(.38,.235,.15),t.g*.6);
    innen=mix(innen,vec3(.23,.31,.19),smoothstep(.40,.43,bauch));
    vec3 ausen=mix(gruen,innen,smoothstep(.15,.5,h)*step(bauch,.52));
    c=mix(creme,ausen,smoothstep(g-.01,g+.01,bauch));
    c=mix(c,vec3(.71,.55,.26),smoothstep(.022,.014,abs(bauch-g-.01))+smoothstep(.15,.5,h)*smoothstep(.016,.009,abs(bauch-.415)));
    // Brillenzeichnung: je ein Auge aus Blau und Gold
    float y=(vUv.x-${(S.s1 - S.s0 + L * 0.735).toFixed(2)})/2.5, x=(seit-.68)/.19; float e=length(vec2(x,y));
    if(h>.5&&bauch<.5){ c=mix(c,vec3(.74,.58,.28),smoothstep(1.02,.98,e)); c=mix(c,vec3(.17,.22,.27),smoothstep(.84,.8,e)); c=mix(c,vec3(.36,.54,.60),smoothstep(.6,.56,e)); c=mix(c,vec3(.15,.19,.24),smoothstep(.27,.23,e)); }` } });
  g.add(bild(hut, hutMat, { linie: tusche({ dicke: 1.7, ton: '#20291c' }) }));

  // Kopf: flache Keilform, eigene Gruppe mit +z nach vorn
  const k = new THREE.Group(), Q = [[-3.2, 0.2, 1.7, 1.2, 1.3], [-1.8, 0.6, 2.35, 1.35, 1.35], [0, 0.8, 2.95, 1.45, 1.3], [2, 0.75, 2.85, 1.4, 1.2], [4, 0.5, 2.25, 1.2, 1.05], [5.8, 0.2, 1.6, 0.9, 0.85], [7.0, 0, 1.0, 0.6, 0.6], [7.5, -0.1, 0.35, 0.25, 0.3]];
  const kk = new THREE.CatmullRomCurve3(Q.map(([z, y]) => V(0, y, z))), km = new THREE.CatmullRomCurve3(Q.map(([, , w, o, u]) => V(w, o, u))), kl = [];
  for (let i = 0; i <= 44; i++) {
    const m = kk.getPoint(i / 44), w = km.getPoint(i / 44);
    kl.push(Array.from({ length: 36 }, (_, j) => { const e = (j / 36) * 6.28318, c = Math.cos(e), s = Math.sin(e); return V(Math.sign(c) * Math.abs(c) ** 0.75 * w.x, m.y + (s > 0 ? s ** 0.8 * w.y : s * w.z), m.z); }));
  }
  const schaedel = haut(kl, { deckel: true, f: (p) => (p.y < 0.05 - Math.max(0, p.z - 3) * 0.05 ? '#dcc793' : p.y > 1.4 ? '#5d7040' : '#6f8349') });
  const t = [], sp = (f, p, r, s) => t.push(teil(new THREE.SphereGeometry(1, 16, 10), f, p, r, s));
  for (const s of [-1, 1]) {
    sp('#4a5c34', [s * 2.05, 1.62, 2.7], [0.1, s * 0.34, s * -0.45], [0.42, 0.26, 1.75]); // Braue
    sp('#cda24c', [s * 2.52, 1.02, 2.95], [0.08, s * 0.34, s * -0.3], [0.2, 0.25, 0.95]);
    sp('#1d1712', [s * 2.66, 1.02, 3.1], [0.08, s * 0.34, s * -0.3], [0.12, 0.25, 0.2]);
    sp('#2b2a1c', [s * 0.62, 0.42, 6.75], [0, s * 0.6, 0], [0.12, 0.1, 0.2]);
    t.push(farbe(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(s * 2.95, 0.35, 0.2), V(s * 2.88, -0.02, 2), V(s * 2.3, -0.12, 4), V(s * 1.65, -0.18, 5.8), V(s * 0.95, -0.22, 7.05), V(0, -0.22, 7.6)]), 30, 0.085, 5), '#2c2a1a'));
    t.push(farbe(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(0, -0.25, 7.4), V(s * 0.05, -0.35, 8.7), V(s * 0.12, -0.75, 9.7), V(s * 0.62, -0.9, 10.7)]), 14, 0.05, 5), '#9c3b2e'));
  }
  // schmales Diadem mit Edelstein
  t.push(teil(new THREE.TorusGeometry(1.95, 0.2, 6, 28, Math.PI), '#bd9040', [0, 0.95, -0.5], [-0.25, 0, 0], [1.28, 0.78, 1]));
  for (const [x, h] of [[0, 2.0], [-0.75, 1.5], [0.75, 1.5], [-1.4, 1.15], [1.4, 1.15], [-1.95, 0.85], [1.95, 0.85]]) t.push(teil(dreh([[0.42, 0], [0.5, 0.25], [0.3, 0.55], [0.12, 0.85], [0, 1]], 8), '#c29645', [x, 2.35 - x * x * 0.16, -0.7], [-0.25, 0, -x * 0.22], [1, h, 0.7]));
  sp('#8f3226', [0, 2.75, -0.15], [0, 0, 0], [0.34, 0.45, 0.25]);
  const sk = malfarbe({ frag: { main: `vec2 q=vec2(vO.x*1.5,vO.z*1.05); q.x+=.5*mod(floor(q.y),2.); float d=length(fract(q)-.5); c*=1.-.28*smoothstep(.40,.5,d)*smoothstep(.75,1.2,vO.y);` } });
  k.add(bild(kontur(schaedel), sk, { linie: tusche({ dicke: 1.6, ton: '#20291c' }) }), bild(verbinde(t), malfarbe(), { linie: tusche({ dicke: 0.8, ton: '#20291c' }) }));
  k.scale.setScalar(1.45); k.position.copy(mitte.getPointAt(1)).addScaledVector(F, 0.6);
  k.rotation.order = 'YXZ'; k.rotation.set(0.2, Math.atan2(F.x, F.z) + 0.3, 0);
  g.add(k); g.userData.kopf = k; g.userData.gier = k.rotation.y;
  return g;
}
