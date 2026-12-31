// Janakas offene Pfeilerhalle mit Thron, Opferfeuer, Hof, Gehege und Mangohain. Örtliches Maß: Hallenmitte im Ursprung, +z zum Betrachter.
import * as THREE from 'three';
import { JAN, rng, hofY, gelaende } from './world.js';
import { malfarbe, tusche, bild, schar, U } from './paint.js';
import { V, teil, verbinde, dreh, farbe, kontur } from './geo.js';
import { bogen, platte, kuppel, spitze, saeule, chhatri } from './palast.js';
import { krone, laubMat } from './tal.js';
import { GEHEGE } from './kuehe.js';

export const PODEST = 0.9, FEUER = [0, 3.1];
const W = '#e5cfa6', W2 = '#efe1c1', R = '#a9553f', R2 = '#7f3427', G = '#c39a4a', GR = '#5f7d5c', H = '#7c4a30';

// Höhe des Bodens unter den Figuren: Podest mit drei Stufen vorn und rechts
export function podestY(x, z) {
  const st = (d) => PODEST * Math.max(0, 1 - Math.ceil(Math.max(0, d) / 0.6) / 3);
  if (z > 8 || x > 12.5) return z > 8 && x > 12.5 ? 0 : st(Math.max(z - 8, x - 12.5));
  return x < -12.5 || z < -12 ? 0 : PODEST;
}

// Wandfeld der halben Breite B mit unten offenem Mehrpassbogen
const bogenfeld = (B, b, k, h) => new THREE.Shape([[-B, 0], [-B, 2.1], [B, 2.1], [B, 0]].map(([x, y]) => new THREE.Vector2(x, y)).concat(bogen(new THREE.Path(), b, k, h).getPoints(5).filter((p, i, l) => i < l.length - 1).reverse()));

export function halle() {
  const t = [], q = (w, h, d, x, y, z, f = W) => t.push(teil(new THREE.BoxGeometry(w, h, d), f, [x, y + h / 2, z])), P = PODEST;
  q(25, P + 1, 20, 0, -1, -2, W); q(25.2, 0.13, 20.2, 0, P - 0.13, -2, R); q(25.12, 0.12, 20.12, 0, 0.14, -2, R);
  for (let x = -11.8; x <= 11.9; x += 0.8) if (Math.abs(x) > 4.6) t.push(teil(new THREE.SphereGeometry(0.17, 8, 6), G, [x, 0.5, 8.05], [0, 0, 0], [1, 1, 0.3]));
  for (let i = 1; i <= 2; i++) { const h = P * (1 - i / 3); q(9, h + 1, 0.6, 0, -1, 8 + (i - 0.5) * 0.6, i % 2 ? W2 : W); q(0.6, h + 1, 9, 12.5 + (i - 0.5) * 0.6, -1, 2, i % 2 ? W2 : W); }
  // Teppiche für die Gelehrten und ein Läufer zum Thron
  for (const s of [-1, 1]) { q(5.2, 0.05, 10.6, s * 7.6, P, 2.1, G); q(4.9, 0.06, 10.3, s * 7.6, P, 2.1, s < 0 ? '#8f3a30' : '#43606a'); for (let i = 0; i < 5; i++) for (const a of [-1, 0, 1]) t.push(teil(new THREE.CylinderGeometry(0.42, 0.42, 0.02, 4), a ? '#d9b46a' : '#e6d4a8', [s * 7.6 + a * 1.55, P + 0.07, -2 + i * 2.05], [0, 0, 0], [0.8, 1, 1.2])); }
  q(3, 0.05, 6.2, 0, P, -2.2, G); q(2.7, 0.06, 6.2, 0, P, -2.2, '#8f3a30');
  // Halle: zwei Pfeilerreihen, vorn Mehrpassbögen, hinten eine niedrige Brüstung, damit der Hügel sichtbar bleibt
  const xs = [-10.5, -6.3, -2.1, 2.1, 6.3, 10.5], hoch = 4.4;
  for (const z of [-4, -11]) for (const x of xs) { t.push(teil(saeule(hoch), z > -5 ? W2 : W, [x, P, z], [0, 0, 0], [1.05, 1, 1.05])); t.push(teil(new THREE.BoxGeometry(0.72, 0.16, 0.72), R, [x, P + 0.08, z])); }
  for (const z of [-4, -11]) for (let i = 0; i < 5; i++) {
    const f = bogenfeld(2.1, 1.78, 0.35, 1.6);
    t.push(teil(platte(f, 0.34, 4), z > -5 ? (i % 2 ? W2 : W) : W, [xs[i] + 2.1, P + hoch - 0.35, z - 0.17]));
    if (z > -5) for (const s of [-1, 1]) t.push(teil(dreh([[0, 0], [0.2, 0.02], [0.19, 0.05], [0.07, 0.07], [0, 0.09]], 10), G, [xs[i] + 2.1 + s * 1.62, P + hoch + 1.28, z + 0.17], [Math.PI / 2, 0, 0]));
  }
  for (const s of [-1, 1]) { const f = bogenfeld(3.5, 3.1, 0.3, 1.65); t.push(teil(platte(f, 0.34, 4), W, [s * 10.5 - 0.17, P + hoch - 0.35, -7.5], [0, Math.PI / 2, 0])); }
  for (let i = 0; i < 5; i++) if (i !== 2) q(3.9, 0.8, 0.22, xs[i] + 2.1, P, -11, i % 2 ? R : GR);
  const o0 = P + hoch + 1.75;
  q(21.8, 0.1, 7.8, 0, o0 - 0.02, -7.5, '#8a4a38'); q(22.2, 0.34, 8, 0, o0, -7.5, W2); q(22.3, 0.1, 8.1, 0, o0 + 0.12, -7.5, G);
  t.push(teil(new THREE.CylinderGeometry(15.5, 17.0, 0.4, 4, 1).rotateY(Math.PI / 4), R, [0, o0 + 0.5, -7.5], [0, 0, 0], [1, 1, 0.42]));
  q(21.4, 0.62, 7.4, 0, o0 + 0.66, -7.5, W);
  const z1 = new THREE.Shape(); z1.moveTo(-0.24, 0); z1.quadraticCurveTo(-0.3, 0.32, 0, 0.6); z1.quadraticCurveTo(0.3, 0.32, 0.24, 0); z1.closePath();
  for (let x = -10.4; x <= 10.5; x += 0.8) t.push(teil(platte(z1, 0.16, 4), W2, [x, o0 + 1.26, -3.95]));
  for (const s of [-1, 1]) chhatri(t, s * 8.6, o0 + 1.2, -7.2, 0.95);
  t.push(teil(dreh([[1.9, 0], [1.9, 0.5], [2.05, 0.6], [2.05, 0.8], [1.8, 0.84]], 24), W, [0, o0 + 1.2, -7.4]), teil(kuppel(1.85), W2, [0, o0 + 2.0, -7.4]), teil(spitze(2.6), G, [0, o0 + 4.75, -7.4]));
  // Thron auf Löwenfüßen, Rückenlehne, Schirm
  q(3.3, 0.22, 2.5, 0, P, -7.6, G); q(2.9, 0.42, 2.1, 0, P + 0.22, -7.6, R2); q(3.1, 0.12, 2.3, 0, P + 0.62, -7.6, G); q(2.7, 0.2, 1.95, 0, P + 0.74, -7.55, '#4f7079');
  const l = new THREE.Shape(); l.moveTo(-1.25, 0); l.lineTo(-1.3, 1.2); l.quadraticCurveTo(-1.2, 2.2, 0, 2.7); l.quadraticCurveTo(1.2, 2.2, 1.3, 1.2); l.lineTo(1.25, 0); l.closePath(); t.push(teil(platte(l, 0.14), G, [0, P + 0.74, -8.75])); const l2 = new THREE.Shape(); l2.moveTo(-1.02, 0.1); l2.lineTo(-1.08, 1.2); l2.quadraticCurveTo(-0.95, 2.0, 0, 2.4); l2.quadraticCurveTo(0.95, 2.0, 1.08, 1.2); l2.lineTo(1.02, 0.1); l2.closePath(); t.push(teil(platte(l2, 0.06), '#8f3a30', [0, P + 0.74, -8.62]));
  for (const s of [-1, 1]) { t.push(teil(new THREE.CylinderGeometry(0.24, 0.24, 1.1, 14), '#a8402f', [s * 1.05, P + 1.14, -7.7], [Math.PI / 2, 0, 0])); for (const e of [-1, 1]) t.push(teil(new THREE.SphereGeometry(0.13, 8, 6), G, [s * 1.05, P + 1.14, -7.7 + e * 0.56])); }
  t.push(teil(new THREE.CylinderGeometry(0.045, 0.045, 4.4, 8), G, [1.05, P + 2.4, -8.9]), teil(dreh([[1.5, 0], [1.42, 0.12], [0.85, 0.42], [0.1, 0.56], [0.05, 0.75], [0.12, 0.85], [0, 1.0]], 24), '#a8402f', [0.4, P + 4.3, -8.3], [0, 0, 0.0], [1, 0.8, 1]), teil(new THREE.TorusGeometry(1.48, 0.05, 6, 28), G, [0.4, P + 4.32, -8.3], [Math.PI / 2, 0, 0]));
  // Feuerstelle aus Ziegeln, gestuft, mit Holzscheiten
  const [fx, fz] = FEUER; for (let i = 0; i < 3; i++) q(1.7 - i * 0.34, 0.16, 1.7 - i * 0.34, fx, P + i * 0.16, fz, i % 2 ? '#b8694c' : '#a0533c'); for (let i = 0; i < 6; i++) t.push(teil(new THREE.CylinderGeometry(0.05, 0.06, 0.95, 6), '#5a3a28', [fx + Math.cos(i * 1.05) * 0.14, P + 0.62, fz + Math.sin(i * 1.05) * 0.14], [Math.sin(i * 1.05) * 0.7, 0, -Math.cos(i * 1.05) * 0.7]));
  for (const [x, z, s] of [[-1.5, 4.0, 1], [1.45, 4.1, 0.85], [1.75, 2.5, 0.7]]) { t.push(teil(dreh([[0, 0], [0.22, 0.03], [0.3, 0.2], [0.24, 0.38], [0.11, 0.46], [0.18, 0.56], [0, 0.56]], 16), G, [x, P, z], [0, 0, 0], [s, s, s])); if (s > 0.8) for (let i = 0; i < 5; i++) t.push(teil(new THREE.SphereGeometry(0.12, 6, 4), '#6f8449', [x + Math.cos(i * 1.26) * 0.1 * s, P + 0.66 * s, z + Math.sin(i * 1.26) * 0.1 * s], [Math.sin(i * 1.26) * 0.5, 0, -Math.cos(i * 1.26) * 0.5], [0.5, 1.5, 0.3])); }
  // Mangoblattgirlanden zwischen den vorderen Pfeilern
  for (let i = 0; i < 5; i++) for (let k = 0; k <= 12; k++) { const u = k / 12, x = xs[i] + 4.2 * u, y = P + hoch - 0.12 - 0.55 * Math.sin(u * Math.PI); t.push(teil(new THREE.SphereGeometry(0.1, 6, 4), k % 3 ? '#7f8f45' : '#d98a2f', [x, y, -3.68], [0, 0, 0], k % 3 ? [0.55, 1.5, 0.4] : [0.9, 0.9, 0.7])); }
  return bild(verbinde(t), malfarbe({ frag: { main: 'float a=texture2D(uPig,vW.zy*.09+vW.x*.05).g; c*=.88+.22*a;' } }));
}

export function hofplatz() {
  const g = new THREE.Group(), pl = new THREE.BoxGeometry(38, 0.3, 42); farbe(pl, '#fff'); kontur(pl);
  const b = bild(pl, malfarbe({ frag: { main: `
    vec2 q=vec2(vO.x,vO.z); vec2 k=q/2.1; k.x+=.5*mod(floor(k.y),2.); vec2 f=abs(fract(k)-.5), i=floor(k); randK=.05;
    float t=fract(sin(dot(i,vec2(12.9,78.2)))*43758.5), a=texture2D(uPig,q*.05).r, fern=clamp(1.-length(cameraPosition-vW)/60.,0.,1.);
    c=mix(vec3(.83,.725,.56),vec3(.875,.785,.63),t)*(.92+.16*a); c*=1.-.22*fern*smoothstep(.478,.492,max(f.x,f.y));
    // Rangoli aus Reismehl vor den Stufen
    vec2 m=q-vec2(0.,-4.); float r=length(m), w=atan(m.y,m.x), kr=texture2D(uPig,q*.4).g; vec3 weiss=vec3(.95,.92,.84);
    float l=min(min(abs(r-5.2),abs(r-2.2-.55*cos(w*8.))),min(abs(r-3.9-.65*abs(cos(w*8.))),abs(r-.9)));
    if(r<5.6){ if(r<2.2+.55*cos(w*8.)) c=mix(c,vec3(.80,.45,.30),.6); else if(r<3.9+.65*abs(cos(w*8.))) c=mix(c,vec3(.86,.67,.33),.45); c=mix(c,weiss,smoothstep(.12,.07,l+(kr-.5)*.05)); }` } }));
  b.position.set(0, -0.12, 28.6); g.add(b);
  // Zaun des Geheges aus Pfosten und zwei Querhölzern; hinten bleibt das Tor offen
  const zaun = [], E = GEHEGE, [tx] = E.tor, strecke = (ax, az, bx, bz) => { const l = Math.hypot(bx - ax, bz - az), n = Math.round(l / 3); for (let i = 0; i <= n; i++) { const u = i / n, x = ax + (bx - ax) * u, z = az + (bz - az) * u, y = hofY(x, z) - JAN.y; zaun.push(teil(new THREE.CylinderGeometry(0.1, 0.13, 1.9, 6), H, [x, y + 0.75, z])); if (i < n) { const x2 = ax + (bx - ax) * (i + 1) / n, z2 = az + (bz - az) * (i + 1) / n, y2 = hofY(x2, z2) - JAN.y; for (const h of [0.72, 1.35]) { const v = V(x2 - x, y2 - y, z2 - z), k = new THREE.CylinderGeometry(0.06, 0.06, v.length() + 0.2, 5); k.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), v.clone().normalize())); zaun.push(teil(k, '#96603c', [(x + x2) / 2, (y + y2) / 2 + h, (z + z2) / 2])); } } } };
  strecke(E.x0 - 1.4, E.z1 + 1.4, E.x1 + 1, E.z1 + 1.4); strecke(E.x0 - 1.4, E.z1 + 1.4, E.x0 - 1.4, 12); strecke(E.x0 - 1.4, 7.5, E.x0 - 1.4, E.z0 - 2); strecke(E.x1 + 1, E.z1 + 1.4, E.x1 + 1, E.z0 - 2); strecke(E.x0 - 1.4, E.z0 - 2, tx - 9, E.z0 - 2); strecke(tx + 9, E.z0 - 2, E.x1 + 1, E.z0 - 2);
  g.add(bild(verbinde(zaun)));
  // Mangohain links der Halle und am Rand der Weide, Palmen beim Hof
  const r = rng(77), ms = [[], []], pa = [], setz = (x, z, i, gr = 1) => { const s = gr * (0.95 + r() * 0.5), y = gelaende(JAN.x - z, JAN.z + x) - JAN.y - 0.25; ms[i].push(new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), r() * 6), V(s, s * (0.9 + r() * 0.25), s))); };
  for (const [x, z] of [[-19, -14], [-26, -4], [-24, -24], [-33, -14], [-38, 2], [-31, 14], [-14, -26], [-42, -22], [-30, -38], [-46, 18], [-52, -6], [-40, 34], [-30, 44], [-18, -44], [-48, -48], [-4, -36], [-60, 26], [-62, -30], [-54, 48]]) setz(x + r() * 3, z + r() * 3, (r() * 2) | 0);
  for (const [x, z] of [[128, 22], [132, -10], [126, -44], [136, -70], [121, -96], [140, -120], [112, -150], [100, -190], [130, -170], [92, -230], [-20, -120], [-34, -150], [-28, -90], [-44, -200], [2, -96], [-60, -110], [40, 52], [66, 58], [92, 54], [118, 50]]) setz(x + r() * 4, z + r() * 4, (r() * 2) | 0, 1.05);
  const stamm = verbinde([teil(new THREE.CylinderGeometry(0.3, 0.6, 4.2, 7), '#6d503d', [0, 2, 0]), teil(new THREE.CylinderGeometry(0.13, 0.24, 2.8, 6), '#6d503d', [0.85, 3.9, 0.1], [0, 0, -0.7]), teil(new THREE.CylinderGeometry(0.12, 0.22, 2.6, 6), '#6d503d', [-0.7, 4.1, -0.2], [0.2, 0, 0.65])]), tl = tusche(), kr = krone(61, 11, 3); kr.scale(4.6, 3.6, 4.6); kr.translate(0, 6.1, 0); const kr2 = krone(64, 9, 3); kr2.scale(4.0, 4.1, 4.0); kr2.translate(0, 6.3, 0);
  g.add(schar(stamm, malfarbe(), [...ms[0], ...ms[1]], { linie: tl }), schar(kr, laubMat('#223a24', '#74864a'), ms[0], { linie: tl }), schar(kr2, laubMat('#2c4025', '#8f8f4c'), ms[1], { linie: tl }));
  // Bananenstauden: Schmuck des Opferplatzes
  const bl = [teil(new THREE.CylinderGeometry(0.13, 0.2, 2.6, 8), '#8a9a5a', [0, 1.3, 0])]; for (let i = 0; i < 8; i++) { const a = i * 0.785 + 0.2, b2 = new THREE.PlaneGeometry(0.62, 2.5, 2, 6), p = b2.attributes.position; for (let k = 0; k < p.count; k++) { const v = p.getY(k) / 2.5 + 0.5, x = p.getX(k) * Math.sin(Math.min(1, v * 1.05) * Math.PI) ** 0.5; p.setXYZ(k, x, 2.45 + 1.5 * v - 1.75 * v * v, 0.1 + 1.95 * v + Math.abs(x) * -0.2); } b2.computeVertexNormals(); const zz = b2.clone(); zz.index.array.reverse(); zz.computeVertexNormals(); bl.push(teil(b2, i % 2 ? '#6f8c4a' : '#7f9a55', [0, 0, 0], [0, a, 0]), teil(zz, '#5f7d43', [0, -0.01, 0], [0, a, 0])); }
  for (const [x, z] of [[-14.2, 9.5], [-15.5, 3], [-14.4, -3], [19, -20]]) pa.push(new THREE.Matrix4().compose(V(x, -0.05, z), new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), x + z), V(1.35, 1.35, 1.35))); g.add(schar(verbinde(bl), malfarbe(), pa, { linie: tl }));
  return g;
}

// Opferfeuer: gemalte Flammenzungen, stets zum Betrachter gedreht
export function feuer() {
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uZeit: U.uZeit, uPig: U.uPig, uK: { value: 1 } },
    vertexShader: 'varying vec2 vP; uniform float uK; void main(){ vP=position.xy; vec4 c=modelViewMatrix*vec4(0.,position.y*(.6+.4*uK)*1.9,0.,1.); c.x+=position.x*.95; gl_Position=projectionMatrix*c; }',
    fragmentShader: `varying vec2 vP; uniform float uZeit; uniform sampler2D uPig; void main(){ float y=vP.y, n=texture2D(uPig,vec2(vP.x*.35,y*.22-uZeit*.21)).g-.5, x=vP.x+n*.55*y+.06*sin(uZeit*5.+y*6.)*y;
      float zunge=.55*(1.-y)*sqrt(max(0.,y+.12))*(1.+.35*sin(x*13.+uZeit*3.)*y)*2.2, d=zunge-abs(x)*1.35; if(d<0.) discard;
      vec3 c=d<.05?vec3(.45,.18,.12):d<.20?vec3(.80,.36,.18):d<.42?vec3(.90,.62,.24):vec3(.97,.88,.60); gl_FragColor=vec4(c,.94); }` });
  const g = new THREE.PlaneGeometry(2, 1, 1, 1); g.translate(0, 0.5, 0); const o = new THREE.Mesh(g, m); o.position.set(FEUER[0], PODEST + 0.45, FEUER[1]); o.renderOrder = 11; return o;
}
