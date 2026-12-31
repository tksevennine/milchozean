// Yamas Welt: das Haus des Todes, Terrasse, Vorhof, der Fluss Vaitarani, Nachthimmel und das Tor. Örtliches Maß: Türschwelle im Ursprung, +z zum Betrachter.
import * as THREE from 'three';
import { TERRASSE_Y, FLUSS, YAMA, START, rng, gelaende, yamaBoden } from './world.js';
import { U, GLSL, malfarbe, tusche, bild } from './paint.js';
import { V, teil, verbinde, dreh, farbe, kontur } from './geo.js';
import { rohr } from './form.js';

const S = '#6b5a68', S2 = '#83707a', S3 = '#54465a', R = '#8d3a33', R2 = '#6d2a2a', G = '#c39a4a', G2 = '#d9b768', K = '#ded0b0', NACHT = '#2a2233';
const X = [1, 0, 0], P = TERRASSE_Y;
const kasten = (t) => (w, h, d, x, y, z, f = S) => t.push(teil(new THREE.BoxGeometry(w, h, d), f, [x, y + h / 2, z]));
const stein = () => malfarbe({ frag: { main: 'vec2 q=abs(N.y)>.7?vW.xz:vec2(vW.x+vW.z,vW.y); float a=texture2D(uPig,q*.09).g, b=texture2D(uPig,q*.31).r; c*=.80+.26*a+.10*b;' } });
const pfeiler = (h, f = 1) => dreh([[0.46, 0], [0.46, 0.25], [0.34, 0.34], [0.3, 0.7], [0.4, 0.82], [0.3, 0.94], [0.27, h * 0.55], [0.38, h * 0.6], [0.27, h * 0.65], [0.25, h - 0.55], [0.42, h - 0.36], [0.3, h - 0.26], [0.5, h]].map(([a, b]) => [a * f, b]), 10);
// Büffelhorn als Dachzier, s: Seite
const horn = (s, x, y, z, g, f = K) => teil(rohr([[0, 0, 0, 0.16], [s * 0.45, 0.12, 0, 0.15], [s * 0.85, 0.55, 0, 0.11], [s * 0.82, 1.1, 0, 0.06], [s * 0.62, 1.4, 0, 0.008]], { seg: 8, n: 4 }), f, [x, y, z], [0, 0, 0], [g, g, g]);

// Kirtimukha: das Gesicht der verschlingenden Zeit über der Tür
function kirtimukha(t, y, z) {
  const k = (r, f, p, s, w = [0, 0, 0]) => t.push(teil(new THREE.SphereGeometry(r, 16, 10), f, [p[0], y + p[1], z + p[2]], w, s));
  k(1, G, [0, 0, 0], [1.05, 0.72, 0.34]); k(1, R, [0, -0.36, 0.2], [0.74, 0.26, 0.2]); k(1, NACHT, [0, -0.38, 0.3], [0.6, 0.15, 0.14]); k(0.2, G2, [0, -0.02, 0.38], [1.1, 0.9, 1]);
  for (const s of [-1, 1]) {
    k(0.27, K, [s * 0.42, 0.18, 0.22], [1.1, 1, 0.7]); k(0.13, R, [s * 0.4, 0.17, 0.38], [1, 1, 0.6]); k(0.06, NACHT, [s * 0.4, 0.17, 0.46], [1, 1, 0.5]); k(0.3, G2, [s * 0.45, 0.45, 0.2], [1.25, 0.32, 0.7], [0, 0, s * 0.35]);
    t.push(horn(s, s * 0.55, y + 0.4, z, 0.85)); for (let i = 0; i < 3; i++) t.push(teil(new THREE.TorusGeometry(0.2 - i * 0.03, 0.07, 6, 14), i % 2 ? G2 : G, [s * (1.1 + i * 0.26), y - 0.2 - i * 0.2, z + 0.05]));
  }
  for (let i = -3; i <= 3; i++) t.push(teil(new THREE.ConeGeometry(0.065, i % 3 ? 0.18 : 0.32, 6), K, [i * 0.155, y - 0.32 - (i % 3 ? 0 : 0.06), z + 0.4], [Math.PI, 0, 0]));
}

export function haus() {
  const t = [], q = kasten(t);
  // lange Terrasse mit Fries und Stufen
  q(37, P + 2, 14, 0, -2, -1, S2); q(37.3, 0.16, 14.3, 0, P - 0.15, -1, R); q(37.2, 0.12, 14.2, 0, 0.14, -1, R2);
  for (let i = 1; i <= 2; i++) q(37, P * (1 - i / 3) + 1, 0.62, 0, -1, 6 + (i - 0.5) * 0.6, i % 2 ? S : S2);
  // Hauptbau mit tiefer Türnische
  for (const s of [-1, 1]) { q(3.7, 7.2, 8, s * 4.05, P, -4); q(0.55, 7.2, 0.35, s * 5.75, P, 0.12, S3); q(0.42, 6.1, 0.42, s * 2.45, P, 0.2, R); q(0.24, 5.7, 0.3, s * 2.08, P, 0.1, G); q(0.1, 5.4, 6, s * 2.2, P, -3.2, '#c08a45'); }
  q(4.5, 1.7, 8, 0, P + 5.5, -4); q(4.6, 5.5, 0.3, 0, P, -6.2, '#e6b45c'); q(5.4, 0.4, 0.6, 0, P + 5.7, 0.2, R); q(4.4, 0.22, 0.4, 0, P + 5.46, 0.16, G);
  kirtimukha(t, P + 6.85, 0.35);
  // Schädelgirlande
  for (let i = -5; i <= 5; i++) { const x = i * 0.42, y = P + 5.32 - 0.3 * Math.cos((i / 5) * 1.5); t.push(teil(new THREE.SphereGeometry(0.135, 10, 8), K, [x, y, 0.5], [0, 0, 0], [0.9, 1, 0.9]), teil(new THREE.BoxGeometry(0.13, 0.08, 0.12), K, [x, y - 0.13, 0.52])); for (const s of [-1, 1]) t.push(teil(new THREE.SphereGeometry(0.035, 6, 5), NACHT, [x + s * 0.05, y, 0.61])); }
  // Nischen mit Flammenscheibe
  for (const s of [-1, 1]) { q(1.7, 3.6, 0.14, s * 4.15, P + 1.0, 0.04, R2); q(1.4, 3.2, 0.16, s * 4.15, P + 1.2, 0.08, '#3d4a63'); q(1.9, 0.18, 0.3, s * 4.15, P + 4.6, 0.1, G); q(1.9, 0.18, 0.3, s * 4.15, P + 0.85, 0.1, G);
    for (let i = 0; i < 10; i++) { const a = i * 0.628; t.push(teil(new THREE.ConeGeometry(0.1, 0.42, 5), i % 2 ? G : R, [s * 4.15 + Math.sin(a) * 0.42, P + 2.9 + Math.cos(a) * 0.42, 0.2], [0, 0, -a], [1, 1, 0.4])); } t.push(teil(new THREE.SphereGeometry(0.28, 14, 8), G2, [s * 4.15, P + 2.9, 0.18], [0, 0, 0], [1, 1, 0.35])); }
  // Stufenturm
  let y = P + 7.2, b = 12.6, d = 8.8; q(b + 0.9, 0.32, d + 0.9, 0, y, -4, R); y += 0.32;
  for (let i = 0; i < 5; i++) { b -= 2.05; d -= 1.35; const h = 1.35 - i * 0.12; q(b, h, d, 0, y, -4, i % 2 ? S : S2); q(b + 0.5, 0.2, d + 0.5, 0, y + h, -4, i % 2 ? G : R);
    const n = Math.max(2, 6 - i); for (let k = 0; k < n; k++) { const x = ((k + 0.5) / n - 0.5) * (b - 0.6); q(0.62, h * 0.66, 0.16, x, y + 0.14, -4 + d / 2, '#e0a14d'); q(0.12, h * 0.66, 0.2, x, y + 0.14, -4 + d / 2, S3); q(0.82, 0.12, 0.26, x, y + 0.14 + h * 0.66, -4 + d / 2, G); }
    for (const s of [-1, 1]) t.push(horn(s, s * (b / 2 - 0.1), y + h + 0.15, -4 + d / 2, 0.75 - i * 0.05)); y += h + 0.2; }
  t.push(teil(dreh([[1.25, 0], [1.4, 0.3], [1.3, 0.7], [0.85, 1.15], [0.3, 1.4], [0.42, 1.55], [0.14, 1.75], [0.2, 1.95], [0, 2.7]], 24), G, [0, y, -4])); for (const s of [-1, 1]) t.push(horn(s, s * 0.7, y + 0.7, -4, 1.15, G2));
  // Seitenflügel: dunkle Wandelhallen
  for (const s of [-1, 1]) {
    q(9.6, 4.5, 0.4, s * 10.7, P, -6.2, '#3a3047'); q(9.6, 0.5, 6.2, s * 10.7, P + 4.4, -4.0, S2); q(10.1, 0.24, 6.8, s * 10.7, P + 4.9, -4.0, R); q(0.6, 4.4, 5.6, s * 15.3, P, -4.0);
    for (let i = 0; i < 4; i++) t.push(teil(pfeiler(4.4), S2, [s * (7.1 + i * 2.5), P, -1.4])); for (let i = 0; i < 4; i++) t.push(horn(s, s * (7.1 + i * 2.5), P + 5.1, -1.0, 0.6));
    for (let i = 0; i < 3; i++) { q(1.05, 2.3, 0.1, s * (8.35 + i * 2.5), P + 0.9, -5.98, '#c97f3f'); q(0.1, 2.3, 0.14, s * (8.35 + i * 2.5), P + 0.9, -5.96, S3); q(1.05, 0.1, 0.14, s * (8.35 + i * 2.5), P + 2.0, -5.96, S3); }
    // Turm am Ende
    q(3.4, 6.4, 3.6, s * 16.6, P, -3.9, S); q(3.9, 0.26, 4.1, s * 16.6, P + 6.4, -3.9, R); t.push(teil(dreh([[1.6, 0], [1.75, 0.5], [1.5, 1.3], [0.7, 2], [0.2, 2.3], [0.3, 2.5], [0, 3.4]], 20), S3, [s * 16.6, P + 6.6, -3.9])); q(0.9, 2, 0.12, s * 16.6, P + 2.6, -2.08, '#c97f3f');
  }
  const o = bild(verbinde(t), stein());
  // Bronzetür, an den Außenseiten angeschlagen
  o.userData.tuer = [-1, 1].map((s) => {
    const b = [teil(new THREE.BoxGeometry(2.06, 5.42, 0.16), '#7d5230', [-s * 1.03, 2.71, 0])];
    for (let j = 0; j < 5; j++) for (let i = 0; i < 2; i++) b.push(teil(new THREE.BoxGeometry(0.8, 0.86, 0.08), '#9a6a3a', [-s * (0.55 + i * 0.95), 0.62 + j * 1.04, 0.1]), teil(new THREE.ConeGeometry(0.15, 0.26, 8), G, [-s * (0.55 + i * 0.95), 0.62 + j * 1.04, 0.22], [Math.PI / 2, 0, 0]));
    b.push(teil(new THREE.TorusGeometry(0.24, 0.05, 6, 18), G2, [-s * 1.82, 2.2, 0.24])); const g = bild(verbinde(b), stein()); g.position.set(s * 2.06, P, -0.3); o.add(g); return g;
  });
  return o;
}

// Boden bis zum Horizont, Pflaster des Hofs, Fluss mit Wellenlinien, Brücke, kahle Bäume
export function vorhof() {
  const g = new THREE.Group(), pl = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2); farbe(pl, '#fff'); kontur(pl);
  const land = (x, z, w, t) => { const o = new THREE.Mesh(pl, grund); o.position.set(x, 0, z); o.scale.set(w, 1, t); g.add(o); };
  const grund = malfarbe({ uniforms: { uOrt: { value: new THREE.Vector2(YAMA.x, YAMA.z) } }, frag: { kopf: 'uniform vec2 uOrt;', main: `
    vec2 q=vW.xz-uOrt; float a=texture2D(uPig,q*.019).r, b=texture2D(uPig,q*.07+.3).g; randK=.04; float d=length(cameraPosition-vW), nah=clamp(1.-d/60.,0.,1.);
    c=mix(vec3(.45,.40,.47),vec3(.53,.46,.50),smoothstep(.44,.47,a)); c=mix(c,vec3(.40,.42,.42),smoothstep(.56,.575,a)); c*=1.-.13*smoothstep(.012,.0,abs(a-.455));
    // Pflaster mit Mandala in der Mitte
    float hof=smoothstep(.6,-.2,max(abs(q.x)-20.,max(7.-q.y,q.y-29.5))+(b-.5)*2.); vec2 k=q/1.8; k.x+=.5*mod(floor(k.y),2.); vec2 f=abs(fract(k)-.5), i=floor(k); float t=fract(sin(dot(i,vec2(12.9,78.2)))*43758.5);
    vec3 pf=mix(vec3(.56,.50,.55),vec3(.64,.57,.60),t)*(.9+.2*b); pf*=1.-.28*nah*smoothstep(.474,.49,max(f.x,f.y));
    float r=length(q-vec2(0.,18.)), w=atan(q.y-18.,q.x); if(r<7.){ float bl=5.+1.1*abs(cos(w*6.)); vec3 m=r<bl?vec3(.52,.27,.27):vec3(.66,.59,.58); m=r<3.4+.6*abs(cos(w*4.))?vec3(.74,.60,.36):m; m=r<2.6?vec3(.30,.27,.38):m; m=r<1.1?vec3(.74,.60,.36):m; pf=mix(pf,m*(.88+.2*b),.85); pf*=1.-.35*nah*smoothstep(.07,.03,min(abs(r-bl),abs(r-6.95))); }
    c=mix(c,pf,hof);
    // Weg von der Brücke zum Tor, Uferrand
    float dw=abs(q.x)+(b-.5)*1.6; float weg=(1.-smoothstep(2.,2.3,dw))*step(${FLUSS.bis}.,q.y)*step(q.y,54.); c=mix(c,vec3(.66,.58,.57),weg);
    float u=min(abs(q.y-${FLUSS.von}.),abs(q.y-${FLUSS.bis}.)); c=mix(c,vec3(.66,.60,.58),smoothstep(1.3,1.1,u+(b-.5)*1.5)); c*=1.-.3*smoothstep(1.1,.0,u);
    c=mix(c,uDunst,smoothstep(40.,210.,length(q-vec2(0.,20.)))*.92);` } });
  land(0, (FLUSS.von - 300) / 2, 900, 300 + FLUSS.von); land(0, FLUSS.bis + 200, 900, 400);
  const wasser = new THREE.Mesh(pl, malfarbe({ uniforms: { uOrt: grund.uniforms.uOrt }, frag: { kopf: 'uniform vec2 uOrt;', main: `
    vec2 q=vW.xz-uOrt; randK=0.; float a=texture2D(uPig,q*vec2(.02,.05)+vec2(uZeit*.006,0.)).r; float d=length(cameraPosition-vW);
    c=mix(vec3(.30,.20,.29),vec3(.42,.24,.30),smoothstep(.42,.5,a)); float x=q.x+uZeit*.55; float f=q.y*1.25+.45*sin(x*.9+floor(q.y*1.25)*2.1)+.8*(a-.5); float l=abs(fract(f)-.5);
    c=mix(c,vec3(.72,.52,.50),.75*smoothstep(.10,.045,l)*smoothstep(-.35,.5,sin(x*.62+floor(f)*4.7))*clamp(1.3-d/75.,.15,1.));
    c=mix(c,uDunst,smoothstep(40.,210.,abs(q.x))*.92);` } })); wasser.position.set(0, -0.5, (FLUSS.von + FLUSS.bis) / 2); wasser.scale.set(900, 1, FLUSS.bis - FLUSS.von + 0.4); g.add(wasser);
  const t = [], q = kasten(t); for (const z of [FLUSS.von - 0.15, FLUSS.bis + 0.15]) q(260, 1.2, 0.5, 0, -1.12, z, S2);
  for (let i = 0; i < 24; i++) { const z = 29.7 + i * 0.63 + 0.1, y = yamaBoden(0, z); q(5.0, 0.5, 0.66, 0, y - 0.5, z, i % 2 ? S : S2); for (const s of [-1, 1]) { q(0.4, 0.34, 0.66, s * 2.45, y, z, R); if (i % 4 === 1) { q(0.5, 1.0, 0.5, s * 2.45, y, z, S2); t.push(teil(dreh([[0.05, 0], [0.3, 0.12], [0.34, 0.2], [0, 0.17]], 12), G, [s * 2.45, y + 1, z])); } } }
  for (const z of [34.3, 39.7]) q(4.4, 1.6, 0.9, 0, -0.9, z, S3);
  // kahle Bäume
  const r = rng(9), baum = (x, z, g0) => { const st = (p, a, h, l, d) => { const e = [p[0] + Math.sin(a) * Math.sin(h) * l, p[1] + Math.cos(h) * l, p[2] + Math.cos(a) * Math.sin(h) * l], m = p.map((v, i) => (v + e[i]) / 2 + (i === 1 ? 0 : (r() - 0.5) * l * 0.25)); t.push(teil(rohr([[...p, d, d], [...m, d * 0.8, d * 0.8], [...e, d * 0.55, d * 0.55]], { seg: 6, n: 2, seite: X }), '#4d3f4a')); if (l > 0.8 * g0) for (let i = 0; i < 3; i++) st(e, a + i * 2.1 + r(), h * 0.6 + 0.4 + r() * 0.35, l * (0.58 + r() * 0.12), d * 0.55); }; st([x, -0.3, z], r() * 6, 0.12, 2.9 * g0, 0.34 * g0); };
  for (const [x, z, s] of [[-24, 12, 1.5], [25, 15, 1.35], [-23, 26, 1.1], [27, 27, 1.2], [-13, 49, 1.2], [14, 47, 1.35], [-31, 2, 1.7], [33, 4, 1.6]]) baum(x, z, s);
  g.add(bild(verbinde(t), stein())); return g;
}

// Nachthimmel mit Mond, Sternen und gemaltem Gebirge; uTag färbt ihn zur Morgenröte
export function nachthimmel() {
  const m = new THREE.ShaderMaterial({
    uniforms: { ...U, uMond: { value: V(0, 0.3, -1) }, uTag: { value: 0 }, uSterne: { value: 1 } }, side: THREE.BackSide, depthWrite: false,
    vertexShader: 'varying vec3 vD; void main(){ vD=position; vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.); gl_Position=p.xyww; }',
    fragmentShader: `varying vec3 vD; uniform vec3 uMond; uniform float uTag,uSterne; ${GLSL}
    float berg(float a,float s,float n){ float x=a*n+s; float i=floor(x), f=fract(x); float h0=fract(sin(i*91.7+s)*4375.5), h1=fract(sin((i+1.)*91.7+s)*4375.5); return mix(h0,h1,f)*.65+.35*abs(fract(x*2.3+h0)-.5)*2.; }
    void main(){ vec3 d=normalize(vD); float h=max(d.y,0.), a=atan(d.x,-d.z), n=texture2D(uPig,vec2(a*.6366,h*1.4)).r-.5, n2=texture2D(uPig,vec2(a*.4775+.2,h*3.2)).g;
      vec3 nacht=mix(vec3(.60,.42,.47),vec3(.33,.31,.47),smoothstep(-.01,.22,h+n*.05)); nacht=mix(nacht,vec3(.17,.19,.33),smoothstep(.16,.62,h+n*.06));
      vec3 tag=mix(vec3(.97,.80,.52),vec3(.86,.60,.50),smoothstep(.0,.2,h+n*.05)); tag=mix(tag,vec3(.50,.56,.68),smoothstep(.18,.6,h+n*.06));
      vec3 c=mix(nacht,tag,uTag);
      // Wolkenbänder mit hellem Saum
      float wo=n*.8+.4+n2*.2, zone=smoothstep(.05,.14,h)*(1.-smoothstep(.34,.56,h)); c=mix(c,mix(vec3(.44,.34,.46),vec3(.93,.70,.56),uTag),smoothstep(.55,.60,wo)*zone*.6); c=mix(c,mix(vec3(.66,.54,.58),vec3(1.,.88,.66),uTag),.5*smoothstep(.014,.0,abs(wo-.552))*zone);
      // Sterne als kleine vierzackige Blüten
      vec2 g=vec2(a*13.,asin(d.y)*13.), z=floor(g), f=fract(g)-.5; vec2 r=fract(sin(vec2(dot(z,vec2(127.1,311.7)),dot(z,vec2(269.5,183.3))))*43758.5453); f-=(r-.5)*.6; f.x*=cos(asin(d.y)); float gr=.05+.10*r.x*r.y;
      float s=smoothstep(gr,gr*.6,pow(pow(abs(f.x),.6)+pow(abs(f.y),.6),1.667))*step(.35,r.x)*smoothstep(.12,.3,h)*(.75+.25*sin(uZeit*(1.+r.y*2.)+r.x*30.)); c=mix(c,vec3(.97,.90,.72),s*uSterne*(1.-uTag*.9));
      float mo=distance(d,normalize(uMond)), k=step(0.,uMond.y+.12); c=mix(c,vec3(.93,.84,.66),k*(1.-uTag)*(.38*exp(-mo*mo*42.)+.16*smoothstep(.006,.0,abs(mo-.105)))); c=mix(c,vec3(.96,.91,.77)*(.94+.1*texture2D(uPig,d.xy*3.).g),k*smoothstep(.060,.0575,mo));
      float zack=(texture2D(uPig,vec2(a*3.1831,.37)).g-.5)*.05; float b1=.055+.20*berg(a,3.,3.4)*smoothstep(3.1,1.6,abs(a))+zack, b2=.02+.12*berg(a,8.,5.7)-zack*.7;
      vec3 f1=mix(vec3(.34,.28,.40),vec3(.70,.50,.52),uTag), f2=mix(vec3(.28,.23,.33),vec3(.55,.40,.45),uTag);
      if(h<b1){ c=mix(f1,uDunst,smoothstep(.13,.0,h)*.7); c=mix(c,f1*.7,.7*smoothstep(.004,.001,b1-h)); } if(h<b2){ c=mix(f2,uDunst,smoothstep(.09,.0,h)*.85); c=mix(c,f2*.65,.7*smoothstep(.004,.001,b2-h)); }
      gl_FragColor=vec4(papier(c),1.); }` });
  m.depthFunc = THREE.LessEqualDepth; const k = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 24), m); k.frustumCulled = false; k.renderOrder = 10; k.u = m.uniforms; return k;
}

// Das Tor zwischen den Welten: steht einmal im Tal und einmal jenseits des Flusses
export function weltentor() {
  const t = [], q = kasten(t);
  for (const s of [-1, 1]) { q(1.5, 0.7, 1.5, s * 2.5, -0.3, 0, S2); t.push(teil(pfeiler(5, 1.5), S, [s * 2.5, 0.3, 0])); t.push(horn(s, s * 3.0, 6.5, 0, 1.1)); t.push(teil(dreh([[0.05, 0], [0.3, 0.12], [0.34, 0.2], [0, 0.17]], 12), G, [s * 2.5, 1.0, 1.0])); q(0.3, 1.3, 0.3, s * 2.5, -0.3, 1.0, S2); }
  q(7.4, 0.5, 1.5, 0, 5.3, 0, R); q(6.6, 0.75, 1.1, 0, 5.8, 0, S2); q(5.4, 0.3, 1.3, 0, 6.55, 0, G); q(5, 0.4, 2.2, 0, -0.33, 0, S2);
  t.push(teil(dreh([[0.5, 0], [0.6, 0.2], [0.3, 0.6], [0.36, 0.7], [0, 1.3]], 14), G, [0, 6.8, 0])); kirtimukha(t, 6.05, 0.6);
  const o = bild(verbinde(t), stein());
  const m = new THREE.ShaderMaterial({ uniforms: U, side: THREE.DoubleSide, vertexShader: 'varying vec2 vP; void main(){ vP=position.xy; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `varying vec2 vP; ${GLSL} void main(){ float r=length(vP*vec2(1.,.72)), a=atan(vP.y,vP.x); float n=texture2D(uPig,vec2(a*.318+r*.22-uZeit*.012,r*.16-uZeit*.02),-6.).r; vec3 c=mix(vec3(.15,.13,.25),vec3(.36,.24,.38),smoothstep(.44,.52,n)); c=mix(c,vec3(.80,.62,.52),.8*smoothstep(.012,.0,abs(n-.535))); c=mix(vec3(.95,.84,.62),c,smoothstep(.1,1.2,r)); gl_FragColor=vec4(papier(c),1.); }` });
  const v = new THREE.Mesh(new THREE.PlaneGeometry(3.9, 5.1), m); v.position.set(0, 2.75, 0); o.add(v); return o;
}
export function talTor() { const T = YAMA.talTor, o = weltentor(); o.position.set(T.x, gelaende(T.x, T.z), T.z); o.rotation.y = Math.atan2(START.x - T.x, START.z - T.z); return o; }

// Gemalte Flammen: alle in einem Aufruf. liste: [x, y, z, Größe]
export function flammen(liste) {
  const g = new THREE.InstancedBufferGeometry(), e = new THREE.PlaneGeometry(1, 1.7).translate(0, 0.72, 0); g.index = e.index; g.setAttribute('position', e.attributes.position); g.setAttribute('uv', e.attributes.uv);
  const s = new THREE.InstancedBufferAttribute(new Float32Array(liste.length).fill(1), 1); s.setUsage(THREE.DynamicDrawUsage); g.setAttribute('aP', new THREE.InstancedBufferAttribute(new Float32Array(liste.flat()), 4)); g.setAttribute('aS', s); g.instanceCount = liste.length;
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uZeit: U.uZeit },
    vertexShader: 'attribute vec4 aP; attribute float aS; varying vec2 vP; varying float vR; void main(){ vP=position.xy; vR=aP.x*3.7+aP.z*1.9; vec4 c=modelViewMatrix*vec4(aP.xyz,1.); c.xy+=position.xy*aP.w*aS; c.z+=.05; gl_Position=projectionMatrix*c; }',
    fragmentShader: `varying vec2 vP; varying float vR; uniform float uZeit; void main(){ vec2 p=vP; float y=clamp(p.y/1.35,0.,1.); p.x+=.16*y*sin(uZeit*5.+vR+p.y*4.)+.05*y*sin(uZeit*11.+vR*2.); float b=.30*pow(max(0.,sin(3.1416*pow(y,.55))),.8)*(1.-.35*y); float d=b-abs(p.x); if(vP.y<-.02) d=-1.;
      float schein=.34*pow(max(0.,1.-length((vP-vec2(0.,.42))*vec2(2.,1.15))),1.6); vec3 c=mix(vec3(.62,.18,.12),vec3(.90,.42,.16),smoothstep(.02,.05,d)); c=mix(c,vec3(.97,.72,.28),smoothstep(.07,.10,d+.05*(1.-y))); c=mix(c,vec3(1.,.95,.74),smoothstep(.13,.16,d+.05*(1.-y)-.02)); float a=smoothstep(.0,.012,d); gl_FragColor=vec4(mix(vec3(.96,.62,.30),c,a),max(a,schein)); }` });
  const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.renderOrder = 11; o.staerke = (i, v) => { s.array[i] = v; s.needsUpdate = true; }; return o;
}
