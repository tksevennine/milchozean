// Berg Mandara: verjüngter Felsturm mit Absätzen, Büschen, Zierbändern und Tempelkrone
import * as THREE from 'three';
import { noise, mix, smooth, rng, clamp } from './world.js';
import { malfarbe, tusche, bild, schar, U } from './paint.js';
import { V, haut, teil, verbinde, dreh, kontur, farbe } from './geo.js';
import { zierband } from './textures.js';
import { krone, laubMat } from './tal.js';

export const FUSS = 21, SPITZE = 90, BAND = [[34, 38], [71, 74.6]], WICKEL = [43, 65];
// mittlerer Radius in Welthöhe y
export const bergR = (y) => { const t = clamp((y - FUSS) / (SPITZE - FUSS)); return mix(27.5, 9.6, t ** 0.86) + 3.5 * (1 - smooth(0, 0.12, t)); };

const zacke = (x) => { const f = x - Math.floor(x); return Math.min(f / 0.72, (1 - f) / 0.28); };
function fels(a, y) {
  const r = bergR(y), ruhig = Math.max(0.62 * smooth(4.5, 0.5, Math.abs(y - 54) - 11), ...BAND.map(([u, o]) => smooth(3, 0.5, Math.abs(y - (u + o) / 2) - (o - u) / 2)));
  const c = Math.cos(a), s = Math.sin(a), n = (f, k) => noise(c * f + 50 + k, s * f + 50 + y * 0.02 * f + k) - 0.5;
  // senkrechte Pfeiler, gestaffelte Absätze
  const pf = Math.abs(Math.sin(a * 4.5 + n(2, 1) * 5 + Math.floor(y / 11.5 + n(1.6, 9) * 1.6) * 1.9));
  const stufe = zacke(y / 11.5 + n(1.6, 9) * 1.6);
  const wild = 1 - ruhig * 0.86;
  return r + wild * ((pf ** 0.6 - 0.62) * 4.4 + n(5, 4) * 3.2 + (0.5 - stufe) * 3.6) - ruhig * 0.6;
}

export function mandara() {
  const berg = new THREE.Group(), H = 116, S = 168, reihen = [];
  for (let i = 0; i <= H; i++) {
    const y = FUSS - 2 + ((SPITZE - FUSS + 2) * i) / H;
    reihen.push(Array.from({ length: S }, (_, j) => { const a = -(j / S) * Math.PI * 2, r = fels(a, y); return V(Math.cos(a) * r, y, Math.sin(a) * r); }));
  }
  const g = haut(reihen, { deckel: true, uv: (i, v) => [v, i / H], f: (p) => {
    const k = noise(p.x * 0.12 + 40, p.y * 0.09 + p.z * 0.1) , t = noise(p.x * 0.3 + 9, p.z * 0.3 + p.y * 0.35);
    const r = Math.hypot(p.x, p.z) - bergR(p.y);
    return new THREE.Color('#75614f').lerp(new THREE.Color(k > 0.5 ? '#97806a' : '#857a72'), 0.75).multiplyScalar(0.9 + 0.12 * t + clamp(r * 0.045, -0.24, 0.12));
  } });
  g.setAttribute('aKontur', g.attributes.normal);
  const felsMat = malfarbe({ frag: { main: `
    float a=texture2D(uPig,vec2(vUv.x*8.,vUv.y*.9)).r, b=texture2D(uPig,vec2(vUv.x*14.,vUv.y*1.6)).g;
    float st=abs(fract(vUv.x*34.+a*5.5+b*1.6)-.5);
    c*=1.-.32*smoothstep(.07,.02,st)*smoothstep(.42,.56,b);
    c=mix(c,c*1.17,smoothstep(.55,.6,a)*.6);
    c=mix(c,vec3(.42,.47,.33),smoothstep(.55,.85,vON.y)*.55);` } });
  berg.add(bild(g, felsMat, { linie: tusche({ dicke: 1.5 }) }));

  // Zierbänder
  const zb = zierband(), bandMat = malfarbe({ uniforms: { uZier: { value: zb } }, frag: { kopf: 'uniform sampler2D uZier;', main: 'c*=texture2D(uZier,vUv).rgb;' } });
  BAND.forEach(([u, o], k) => {
    const r = Math.max(bergR(u), bergR(o)) + [1.5, 1.2][k], n = [8, 5][k];
    const b = dreh([[r - 3, u - 1.1], [r + 0.9, u - 1.0], [r + 0.9, u - 0.2], [r, u], [r - 0.25, o], [r + 0.8, o + 0.3], [r + 0.8, o + 1.0], [r - 3.4, o + 1.5]], 72), uv = b.attributes.uv, vs = [0.02, 0.08, 0.14, 0.16, 0.84, 0.88, 0.95, 0.99];
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * n, vs[Math.round(uv.getY(i) * 7)]);
    berg.add(bild(kontur(farbe(b, '#fff')), bandMat, { linie: tusche({ dicke: 1.2 }) }));
  });

  // Tempelkrone: gestufte Terrassen, Pfeilerkranz, Shikhara, Kalasha
  const t = [], s1 = '#c4976a', s2 = '#d9b485', s3 = '#a97a52', gold = '#ba8b3a';
  const platte = (r, y, h, f, seg = 8) => t.push(teil(new THREE.CylinderGeometry(r * 0.97, r, h, seg), f, [0, y + h / 2, 0], [0, Math.PI / 8, 0]));
  let y = SPITZE - 2.4;
  for (const [r, h] of [[11.6, 1.6], [10.4, 1.3], [9.2, 1.3]]) { platte(r, y, h, s1); platte(r + 0.4, y + h, 0.4, s2); y += h + 0.4; }
  for (let i = 0; i < 16; i++) { const a = (i / 16) * 6.2832; t.push(teil(dreh([[0.55, 0], [0.4, 0.4], [0.36, 3.2], [0.6, 3.7]], 7), s2, [Math.cos(a) * 7.4, y, Math.sin(a) * 7.4])); }
  platte(6.3, y, 3.7, s3); y += 3.7; platte(8.9, y, 0.6, s2); platte(8.0, y + 0.6, 0.7, s1); y += 1.3;
  for (let i = 0; i < 8; i++) { // kleine Türmchen am Rand
    const a = (i / 8) * 6.2832;
    t.push(teil(dreh([[0.9, 0], [0.95, 0.5], [0.8, 1.2], [0.4, 2], [0.45, 2.15], [0.1, 2.5], [0, 3]], 8), s2, [Math.cos(a) * 6.9, y, Math.sin(a) * 6.9]));
  }
  const turm = [], n = 7;
  for (let i = 0; i < n; i++) { const q = i / n, r = 5.7 * (1 - q ** 1.6 * 0.72), h = 1.45; platte(r, y, h * 0.7, i % 2 ? s1 : s2, 16); platte(r * 0.9, y + h * 0.7, h * 0.3, s3, 16); y += h; }
  t.push(teil(dreh([[1.4, 0], [2.2, 0.4], [2.2, 0.8], [1.2, 1.2]], 20), s2, [0, y, 0]));
  t.push(teil(dreh([[0.5, 0], [1.25, 0.7], [1.2, 1.5], [0.4, 2.1], [0.7, 2.4], [0.25, 2.9], [0, 4.6]], 14), gold, [0, y + 1.1, 0]));
  berg.add(bild(verbinde(t), malfarbe({ frag: { main: 'c*=.88+.24*texture2D(uPig,vec2(vO.x+vO.z,vO.y)*.06).g;' } }), { linie: tusche({ dicke: 1.1 }) }));

  // Büsche auf den Absätzen
  const r = rng(12), ms = [], hl = [];
  for (let v = 0; v < 5000 && ms.length < 120; v++) {
    const a = r() * 6.2832, h = FUSS + 6 + r() * (SPITZE - FUSS - 9);
    if (h > WICKEL[0] - 4 && h < WICKEL[1] + 2) continue;
    if (BAND.some(([u, o]) => h > u - 3 && h < o + 1.6)) continue;
    const q = fels(a, h), oben = fels(a, h + 1.6); if (q - oben < 0.55) continue;
    const s = (1.2 + r() * 1.9) * (h > 78 ? 0.7 : 1);
    ms.push(new THREE.Matrix4().compose(V(Math.cos(a) * (q - 0.3), h + s * 0.45, Math.sin(a) * (q - 0.3)), new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), r() * 6), V(s * 1.25, s, s * 1.25)));
    if (r() < 0.6) { const k = s * 0.65, b = a + 0.09; ms.push(new THREE.Matrix4().compose(V(Math.cos(b) * q, h + k * 0.2, Math.sin(b) * q), new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), r() * 6), V(k * 1.3, k, k * 1.3))); }
  }
  const kb = krone(60, 8, 2);
  berg.add(schar(kb, laubMat('#2c4427', '#7f9450'), ms, { linie: tusche({ dicke: 0.9 }) }));
  return berg;
}
