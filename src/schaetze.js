// Die vier Schätze: Ablauf, gemalte Gestalten als Ausschnitte, Schaum, Leuchten, Gift, Blütenblätter, Texttafel.
// Alles ergibt sich aus (moment, t). Deshalb kann man jederzeit springen oder von vorn beginnen.
import * as THREE from 'three';
import { stimme } from './stimme.js';
import { mix, smooth, clamp, rng } from './world.js';
import { GLSL, U, malfarbe, tusche, bild as gemalt } from './paint.js';
import { V, farbe, kontur, teil, verbinde, dreh } from './geo.js';
import { wasserY } from './meer.js';
import BILDER from 'virtual:schatzbilder';
import { EINFUEHRUNG } from './einfuehrung.js';
import { Rahu, TAFELN_RAHU, RAHU_DAUER } from './rahu.js';
import { MANDARA } from './world.js';
import { KOPF as SCHILD } from './kurma.js';
import { BAHN, punkt } from './vasuki.js';
import masse from '../schaetze/schaetze.json';

const ORT = { x: 0, z: -176 }, PAUSE = 10, WARTEN = 2;

// auf: Beginn und Ende des Aufsteigens, ab: Beginn und Ende des Gleitens. platz: x, Höhe über Null, z, Größe
const MOMENTE = [
  { bild: 'shiva', auf: [6.5, 12.5], ab: [22.5, 27], platz: [87, 13, -246, 0.92], licht: '#d9e0c8', glanz: 0.5, titel: 'Halahala, das Gift', text: 'Zuerst steigt ein Gift auf, das alles Leben bedroht. Shiva trinkt es und hält es in seiner Kehle fest, die davon blau wird.' },
  { bild: 'airavata', auf: [3, 9], ab: [17, 21.5], platz: [-53, 13, -246, 0.88], licht: '#f3e7bd', glanz: 0.75, titel: 'Airavata', text: 'Der weiße Elefant erhebt sich festlich geschmückt aus dem Milchozean. Indra, der König der Devas, wählt ihn als Reittier.' },
  { bild: 'lakshmi', auf: [3, 9], ab: [17, 21.5], platz: [66, 13, -246, 0.92], licht: '#f7d98a', glanz: 1, titel: 'Lakshmi', text: 'Auf einer Lotusblüte erscheint die Göttin des Glücks und der Fülle. Sie wählt Vishnu zu ihrem Gemahl.' },
  { bild: 'dhanvantari', auf: [3, 9], ab: [17, 21.5], platz: [46, 13, -246, 0.92], licht: '#ffeeb0', glanz: 1.35, titel: 'Dhanvantari mit dem Amrita', text: 'Der Arzt der Götter bringt den Krug mit dem Trank der Unsterblichkeit. Darauf haben alle gewartet.' },
];

// Das Finale nach den vier Momenten, Zeiten in Sekunden. Nach der Verteilung folgt Rahus Geschichte (rahu.js), dann der Ausklang
export const RAHU_AB = 49, AUSKLANG = RAHU_AB + RAHU_DAUER;
const FIN = { aufloesen: [0.5, 6], flug: [6.5, 12.5], huelle: [17, 20.5, 24.5], schweben: [33, 38.5, 48.5], ruhe: AUSKLANG, verblassen: [AUSKLANG + 2, AUSKLANG + 6.5], schluss: AUSKLANG + 13 };
const TAFELN = [
  { von: 6.5, bis: 16.5, text: 'Die Asuras reißen den Krug mit dem Amrita an sich.' },
  { von: 22, bis: 32.5, text: 'Da verwandelt sich Vishnu in die bezaubernde Mohini. Die Asuras überlassen ihr den Trank.' },
  { von: 37, bis: 48.5, text: 'Doch sie gibt ihn nur den Devas. Sie werden unsterblich.' },
  ...TAFELN_RAHU.map((x) => ({ ...x, von: x.von + RAHU_AB, bis: x.bis + RAHU_AB })),
  { von: AUSKLANG + 5.5, bis: AUSKLANG + 12, titel: 'Samudra Manthan –\nDas Quirlen des Milchozeans' },
];
// Einführung: Die Tafeln folgen mit kurzer Pause aufeinander
const EINF = EINFUEHRUNG.reduce((l, x) => { const von = l.length ? l.at(-1).bis + 0.9 : 1.2; l.push({ ...x, von, bis: von + x.dauer }); return l; }, []), EINF_ENDE = EINF.at(-1).bis + 0.3;
const RAUB = V(-36, 23, -211), KRUG = 6.4; // Krug über der Reihe der Asuras, Höhe in Metern

const lade = (url) => new Promise((ok, nein) => { const b = new Image(); b.onload = () => ok(b); b.onerror = () => nein(new Error('Bild fehlt: ' + url.slice(0, 80))); b.src = url; });
function textur(b, vormal = false) { const t = new THREE.Texture(b); t.premultiplyAlpha = vormal; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = 8; t.needsUpdate = true; return t; }
function hoehenkarte(b) { // stark verkleinerte Deckkraft gibt eine weiche Wölbung
  const c = document.createElement('canvas'); c.width = 22; c.height = 30; const g = c.getContext('2d'); g.drawImage(b, 1, 1, 20, 28);
  const d = g.getImageData(0, 0, 22, 30).data, a = new Uint8Array(22 * 30); for (let i = 0; i < a.length; i++) a[(29 - Math.floor(i / 22)) * 22 + (i % 22)] = d[i * 4 + 3];
  const t = new THREE.DataTexture(a, 22, 30, THREE.RedFormat); t.minFilter = t.magFilter = THREE.LinearFilter; t.unpackAlignment = 1; t.needsUpdate = true; return t;
}

function rahmen(b) { // sichtbarer Ausschnitt des Bildes, damit durchsichtige Ränder nicht stören
  const f = Math.min(1, 400 / b.height), w = Math.round(b.width * f), h = Math.round(b.height * f), c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(b, 0, 0, w, h); const d = g.getImageData(0, 0, w, h).data; let l = w, r = 0, o = h, u = 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] > 60) { l = Math.min(l, x); r = Math.max(r, x + 1); o = Math.min(o, y); u = Math.max(u, y + 1); }
  return r > l ? [Math.max(0, l - 2) / w, Math.max(0, o - 2) / h, Math.min(w, r + 2) / w, Math.min(h, u + 1) / h] : [0, 0, 1, 1];
}
function halsmaske(b, punkte) {
  const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = punkte ? b.width : 4; c.height = punkte ? b.height : 4; g.fillRect(0, 0, c.width, c.height);
  if (punkte) { g.filter = `blur(${b.height / 500}px)`; g.fillStyle = '#fff'; g.beginPath(); for (const [x, y] of punkte) g.lineTo(x * b.width, y * b.height); g.fill(); }
  return new THREE.CanvasTexture(c);
}

const WOELBUNG = `uniform sampler2D uHoehe; float woelbung(vec2 u){ return (texture2D(uHoehe,u).r*.5+(texture2D(uHoehe,u+vec2(.05,.0)).r+texture2D(uHoehe,u-vec2(.05,.0)).r)*.25)*1.5; }`;

class Gestalt {
  constructor(name, bild, eigenes) {
    const m = (!eigenes && masse['vorlaeufig/' + name]) || masse[name] || {}, R = (this.R = rahmen(bild)); this.name = name; this.eigenes = eigenes; this.h = m.hoehe || 25; this.m = m;
    this.b = (this.h * bild.width * (R[2] - R[0])) / (bild.height * (R[3] - R[1]));
    this.o = new THREE.Group(); this.o.visible = false;
    const sch = m.schale || [-9, -9, 1, 1];
    this.u = { uBild: { value: textur(bild, true) }, uHoehe: { value: hoehenkarte(bild) }, uNass: { value: 0 }, uWasser: { value: 0 }, uBlau: { value: 0 }, uHals: { value: halsmaske(bild, m.hals) }, uSchale: { value: new THREE.Vector4(sch[0], 1 - sch[1], sch[2], sch[3]) }, uVoll: { value: 0 }, uWeg: { value: 0 }, uBlass: { value: 0 }, uGlanz: { value: 0 }, uLicht: { value: new THREE.Color('#fff') } };
    const p = new THREE.PlaneGeometry(this.b, this.h, 30, 40); p.translate(0, this.h / 2, 0);
    for (let i = 0, u = p.attributes.uv; i < u.count; i++) u.setXY(i, mix(R[0], R[2], u.getX(i)), 1 - mix(R[3], R[1], u.getY(i)));
    const g = new THREE.InstancedBufferGeometry(); g.index = p.index; for (const k of ['position', 'uv']) g.setAttribute(k, p.attributes[k]);
    g.instanceCount = 4; g.setAttribute('aSchicht', new THREE.InstancedBufferAttribute(new Float32Array([0, 1, 2, 3]), 1));
    // vier Schichten hintereinander: vorn das Bild, dahinter die dunkle Kante des Ausschnitts
    const netz = new THREE.Mesh(g, new THREE.ShaderMaterial({
      uniforms: { ...U, ...this.u }, side: THREE.DoubleSide, alphaToCoverage: true,
      // Deckkraft der Leinwand bleibt 1. Sonst schiene am Rand der helle Seitenhintergrund durch
      blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.ZeroFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneFactor,
      vertexShader: `attribute float aSchicht; varying vec2 vUv; varying vec3 vW; varying float vS; ${WOELBUNG}
        void main(){ vUv=uv; vS=aSchicht; vec3 p=position; p.z+=woelbung(uv)-aSchicht*.16; vec4 w=modelMatrix*vec4(p,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`,
      fragmentShader: `varying vec2 vUv; varying vec3 vW; varying float vS; ${GLSL} uniform sampler2D uBild; uniform float uNass,uWasser,uBlau,uGlanz; uniform sampler2D uHals; uniform vec4 uSchale; uniform float uVoll,uWeg,uBlass; uniform vec3 uLicht;
        void main(){ vec4 t=texture2D(uBild,vUv,-.6), weich=texture2D(uBild,vUv,1.3); float a=clamp((t.a-.62)/max(fwidth(t.a),.02)+.5,0.,1.); if(a<.03) discard;
          vec3 c=t.rgb/max(t.a,.02); // vormultipliziert geladen, sonst entstünden helle Ränder
          c=clamp(c+(c-weich.rgb/max(weich.a,.02))*.35*smoothstep(.9,1.,weich.a),0.,1.); // Zeichnung nachschärfen
          float hl=dot(c,vec3(.3,.59,.11));
          vec2 e=(vUv-uSchale.xy)/uSchale.zw; float gift=smoothstep(-.02,.06,c.b-c.r)*smoothstep(1.35,1.05,length(e)); c=mix(c,vec3(.50,.40,.36)*(.8+.6*hl),gift*(1.-uVoll)); // leere Schale
          c=mix(c,mix(vec3(.09,.16,.33),vec3(.27,.41,.62),smoothstep(.2,.85,hl)),uBlau*.9*texture2D(uHals,vUv).r*smoothstep(.12,.3,hl));
          c=mix(c,c*(.8+.35*uLicht),clamp(uGlanz,0.,1.)*.6);
          vec4 n=texture2D(uPig,vec2(vUv.x*1.5,vUv.y*.5+uZeit*.13)); vec4 n2=texture2D(uPig,vec2(vUv.x*3.1+.3,vUv.y*.9+uZeit*.21));
          float guss=n.g*.6+n2.r*.4, sch=mix(.86,.45,uNass)+vUv.y*.12*uNass; float schaum=smoothstep(sch,sch+.03,guss)*step(.01,uNass);
          float d=vW.y-uWasser; schaum=max(schaum,smoothstep(.3,-.2,d-2.4*uNass*(n2.g)-.3));
          c=mix(c,mix(vec3(.93,.92,.87),vec3(.68,.78,.79),smoothstep(sch+.10,sch+.02,guss)*.7),schaum);
          if(vS>.5) c=vec3(.27,.17,.12);
          // Verblassen: feines Raster, das wie ein weicher Übergang wirkt
          if(uBlass>0.){ float r=fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584)))); a*=clamp((1.-uBlass)*1.3-.3*r,0.,1.); if(a<.03) discard; c=mix(c,vec3(1.,.95,.78),uBlass*.55); }
          // In goldenes Licht auflösen
          if(uWeg>0.){ float k=texture2D(uPig,vUv*vec2(1.7,2.6)).g*.55+texture2D(uPig,vUv*vec2(4.3,6.1)+.2).r*.45-mix(.36,.66,uWeg); a*=smoothstep(0.,.02,k); if(a<.03) discard; c=mix(c,vec3(1.,.88,.52),max(smoothstep(.16,.0,k),smoothstep(.0,.6,uWeg)*.55)); }
          vec3 st=mix(uStimmung,vec3(1.),.62);
          gl_FragColor=vec4(dunst(papier(c),length(cameraPosition-vW)*.25)*st,a); }`,
    }));
    this.koerper = netz; this.o.add(netz);
    // Glorie dahinter
    this.gu = { uFarbe: { value: new THREE.Color('#fff') }, uKraft: { value: 0 } };
    const gl = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({ uniforms: { ...U, ...this.gu }, transparent: true, depthWrite: false,
      vertexShader: 'varying vec2 vUv; void main(){ vUv=uv*2.-1.; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader: `varying vec2 vUv; ${GLSL} uniform vec3 uFarbe; uniform float uKraft; void main(){ float r=length(vUv), a=atan(vUv.y,vUv.x);
        float z=sin(a*18.+sin(a*5.+uZeit*.12)*.8+uZeit*.07), strahl=smoothstep(.25,.4,z)*.55+smoothstep(.86,.93,sin(a*36.-uZeit*.05))*.3;
        float f=smoothstep(1.,.12,r); float al=uKraft*(f*f*.78+strahl*f*.34*smoothstep(.2,.45,r)); vec3 c=mix(uFarbe,vec3(1.,.985,.92),smoothstep(.55,.0,r)*.7);
        gl_FragColor=vec4(papier(c),clamp(al,0.,.94)); }` }));
    gl.scale.setScalar(this.h * 2.3); gl.position.set(0, this.h * 0.56, -2.4); gl.renderOrder = 2; this.o.add(gl); this.glorie = gl;
  }
  armDazu(bild) { // Shivas Arm mit der Schale, 24 Felder: 12 mit Gift, 12 leer
    const R = this.R, k = this.h / (1400 * (R[3] - R[1])), geo = new THREE.PlaneGeometry(420 * k, 420 * k), u = (this.armU = { uBild: { value: textur(bild) }, uT: { value: 0 }, uLeer: { value: 0 }, uNass: this.u.uNass });
    const n = new THREE.Mesh(geo, new THREE.ShaderMaterial({ uniforms: { ...U, ...u }, transparent: true, depthWrite: false,
      vertexShader: 'varying vec2 vUv; varying vec3 vW; void main(){ vUv=uv; vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }',
      fragmentShader: `varying vec2 vUv; varying vec3 vW; ${GLSL} uniform sampler2D uBild; uniform float uT,uLeer,uNass;
        void main(){ float f=floor(uT*11.+.5)+12.*step(.5,uLeer); vec2 z=vec2(mod(f,4.),floor(f/4.)); vec2 q=clamp(vUv,.004,.996); vec2 k=vec2(.25,1./6.);
          vec4 t=textureGrad(uBild,vec2((z.x+q.x)*k.x,1.-(z.y+1.-q.y)*k.y),dFdx(vUv)*k,dFdy(vUv)*k); if(t.a<.02) discard;
          gl_FragColor=vec4(dunst(papier(t.rgb),length(cameraPosition-vW)*.45)*mix(uStimmung,vec3(1.),.62),t.a*(1.-uNass)); }` }));
    n.position.set((390 - 500 * (R[0] + R[2])) * k, (1400 * R[3] - 540) * k, 1.95); n.renderOrder = 4; this.o.add(n); this.arm = n;
  }
  punkt([x, y]) { return this.o.localToWorld(V(((x - this.R[0]) / (this.R[2] - this.R[0]) - 0.5) * this.b, ((this.R[3] - y) / (this.R[3] - this.R[1])) * this.h, 2.2)); }
}

function krug() { // einfacher Kalasha: Goldkörper, rotes Band, Deckel. Höhe 1, Ursprung in der Mitte
  const p = [[0, -0.5], [0.15, -0.5], [0.17, -0.46], [0.13, -0.42], [0.26, -0.35], [0.36, -0.22], [0.385, -0.08], [0.35, 0.06], [0.25, 0.15], [0.16, 0.19], [0.145, 0.25], [0.19, 0.3], [0.21, 0.32], [0.18, 0.34], [0, 0.345]];
  const T = [teil(dreh(p, 36), '#dba943'), teil(dreh([[0, 0.33], [0.165, 0.33], [0.15, 0.38], [0.07, 0.42], [0.035, 0.44], [0.055, 0.47], [0.03, 0.5], [0, 0.52]], 24), '#e4bd62'), teil(new THREE.TorusGeometry(0.385, 0.022, 6, 40), '#9c3a2c', [0, -0.08, 0], [Math.PI / 2, 0, 0]), teil(new THREE.TorusGeometry(0.155, 0.02, 6, 28), '#9c3a2c', [0, 0.215, 0], [Math.PI / 2, 0, 0])];
  for (let i = 0; i < 12; i++) { const w = (i / 12) * 6.2832; T.push(teil(new THREE.SphereGeometry(0.03, 7, 5), i % 2 ? '#f3e6c0' : '#2f6f6a', [Math.sin(w) * 0.375, 0.0, Math.cos(w) * 0.375]), teil(new THREE.SphereGeometry(1, 7, 6), '#c08a33', [Math.sin(w) * 0.3, -0.25, Math.cos(w) * 0.3], [0, w, 0], [0.045, 0.085, 0.035])); }
  const o = gemalt(verbinde(T), malfarbe({ frag: { main: 'c=mix(c*1.12+.05,vec3(1.,.95,.72),smoothstep(.86,.97,dot(N,normalize(uSonne+normalize(cameraPosition-vW))))*.85);' } }), { linie: tusche({ dicke: 1.1 }) });
  o.traverse((m) => (m.frustumCulled = false)); o.visible = false; return o;
}
function scheinBild() { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), v = g.createRadialGradient(64, 64, 0, 64, 64, 64); for (const [r, a] of [[0, 1], [0.22, 0.95], [0.45, 0.55], [0.7, 0.17], [1, 0]]) v.addColorStop(r, `rgba(${Math.round(255 * (1 - r * 0.8))},0,0,${a})`); g.fillStyle = v; g.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); }

function ballenBild() { // eingerollte Wolke im Miniaturstil: r Helligkeit, g Tuschelinie, a Deckkraft
  const W = 256, c = document.createElement('canvas'); c.width = c.height = W; const g = c.getContext('2d');
  for (const [x, y, r, s] of [[70, 150, 50, 1], [188, 152, 50, -1], [92, 88, 48, -1], [164, 86, 50, 1], [128, 172, 52, 1], [128, 126, 58, -1]]) {
    const v = g.createRadialGradient(x - r * 0.2, y - r * 0.3, r * 0.1, x, y, r); v.addColorStop(0, 'rgb(250,0,0)'); v.addColorStop(0.65, 'rgb(190,0,0)'); v.addColorStop(1, 'rgb(70,0,0)');
    g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = v; g.fill(); g.strokeStyle = 'rgb(60,220,0)'; g.lineWidth = 4; g.stroke();
    g.beginPath(); for (let i = 0; i <= 50; i++) { const a = 0.6 + (i / 50) * 9, q = r * 0.72 * (1 - i / 58); g[i ? 'lineTo' : 'moveTo'](x + s * Math.cos(a) * q, y + Math.sin(a) * q); } g.strokeStyle = 'rgb(110,170,0)'; g.lineWidth = 3.4; g.stroke();
  }
  const t = new THREE.CanvasTexture(c); t.anisotropy = 4; return t;
}
function schwadenBild() { // ziehender Schwaden: gebündelte Bahnen, die in einer Locke enden
  const W = 512, H = 256, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'); g.lineCap = 'round';
  const bahn = (u, v) => { // u 0..1 entlang, v -1..1 quer
    const dick = 36 * Math.sin(Math.PI * Math.min(1, u * 1.02 + 0.02)) ** 0.8 * (1 - 0.35 * u);
    if (u < 0.62) { const k = u / 0.62; return [26 + 330 * k, 190 + 22 * Math.sin(k * 4.4 + 0.4) + v * dick]; }
    const k = (u - 0.62) / 0.38, a = Math.PI / 2 - k * 5.8, r = 54 * (1 - 0.72 * k) + v * dick * (1 - 0.5 * k); return [356 + Math.cos(a) * r, 190 + 22 * Math.sin(4.8) - 54 + Math.sin(a) * r];
  };
  g.filter = 'blur(9px)'; for (let i = 0; i <= 90; i++) { const u = i / 90, [x, y] = bahn(u, 0), [x2, y2] = bahn(u, 1), r = Math.hypot(x2 - x, y2 - y) * 1.05 + 5; g.fillStyle = 'rgba(105,0,0,.5)'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
  g.filter = 'blur(1.2px)';
  for (let j = -5; j <= 5; j++) for (let i = 0; i < 70; i++) { const u = i / 70, e = Math.sin(Math.PI * u), [x, y] = bahn(u, j / 6), [x2, y2] = bahn(u + 1 / 70, j / 6); const h = 120 + ((j + 5) % 3) * 48 - Math.abs(j) * 7; g.strokeStyle = `rgba(${h},${j % 2 ? 0 : 40},0,${0.7 * e})`; g.lineWidth = 9 * e + 1; g.beginPath(); g.moveTo(x, y); g.lineTo(x2, y2); g.stroke(); }
  g.filter = 'none';
  for (const j of [-5, -1.5, 2, 5.4]) for (let i = 4; i < 66; i++) { const u = i / 70, e = Math.sin(Math.PI * u), [x, y] = bahn(u, j / 6), [x2, y2] = bahn(u + 1.1 / 70, j / 6); g.strokeStyle = `rgba(70,200,0,${0.75 * e})`; g.lineWidth = 2.6 * e; g.beginPath(); g.moveTo(x, y); g.lineTo(x2, y2); g.stroke(); }
  const t = new THREE.CanvasTexture(c); t.premultiplyAlpha = false; t.anisotropy = 4; return t;
}
class Ballen {
  constructor(n, tex, dunkel, hell, tinte, breit = 1) {
    this.n = n; const p = new THREE.PlaneGeometry(breit, 1), g = new THREE.InstancedBufferGeometry(); g.index = p.index; g.setAttribute('position', p.attributes.position); g.setAttribute('uv', p.attributes.uv);
    this.pos = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4); this.art = new THREE.InstancedBufferAttribute(new Float32Array(n * 2), 2); g.setAttribute('aPos', this.pos); g.setAttribute('aArt', this.art); g.instanceCount = n;
    this.netz = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { ...U, uTex: { value: tex }, uD: { value: new THREE.Color(dunkel) }, uH: { value: new THREE.Color(hell) }, uT: { value: new THREE.Color(tinte) }, uStark: { value: 1 } },
      vertexShader: `attribute vec4 aPos; attribute vec2 aArt; varying vec2 vUv; varying float vA; varying vec3 vW; void main(){ vUv=uv; vA=aArt.y; float c=cos(aArt.x), s=sin(aArt.x); vec4 v=viewMatrix*vec4(aPos.xyz,1.); v.xy+=mat2(c,s,-s,c)*position.xy*aPos.w; vW=aPos.xyz; gl_Position=projectionMatrix*v; }`,
      fragmentShader: `varying vec2 vUv; varying float vA; varying vec3 vW; ${GLSL} uniform sampler2D uTex; uniform vec3 uD,uH,uT; uniform float uStark; void main(){ vec4 t=texture2D(uTex,vUv); if(t.a*vA<.01) discard; vec3 c=mix(uD,uH,smoothstep(.2,.95,t.r)); c=mix(c,uT,t.g);
        gl_FragColor=vec4(dunst(papier(c),length(cameraPosition-vW)*.6)*mix(uStimmung,vec3(1.),.5),t.a*vA*uStark); }` }));
    this.netz.frustumCulled = false; this.netz.visible = false; this.netz.renderOrder = 3;
  }
  setze(i, x, y, z, gr, dreh, a) { this.pos.setXYZW(i, x, y, z, gr); this.art.setXY(i, dreh, a); }
  fertig() { this.pos.needsUpdate = this.art.needsUpdate = true; }
}

export class Schaetze {
  constructor(kamera, figuren) {
    Object.assign(this, { kamera, figuren, rast: 0, jubel: 0, schau: 0, schatten: 0, ziel: V(0, 0, 0), mohiniX: -99, flackern: 0, gruppe: new THREE.Group(), hervor: { deva: 0, asura: 0, meer: 0, berg: 0, schlange: 0, schildkroete: 0 }, erzaehlt: false, einf: EINF_ENDE, moment: -1, t: 0, lauf: false, vorbei: false, warten: 0, wild: 0, rueck: 0, ende: 0, stimmung: V(1, 1, 1), gestalten: [] });
    const r = rng(99); this.z = Array.from({ length: 90 }, () => [r(), r(), r(), r()]);
    const tex = ballenBild();
    this.schaum = new Ballen(46, tex, '#8fb0b5', '#f4efe2', '#64868f');
    this.gift = new Ballen(90, schwadenBild(), '#2b2350', '#6f62a3', '#1c1538', 2);
    this.schluck = new Ballen(5, this.gift.netz.material.uniforms.uTex.value, '#2a2150', '#6d5aa0', '#1a1236', 2); this.schluck.netz.renderOrder = 5;
    this.gruppe.add(this.schaum.netz, this.gift.netz, this.schluck.netz);
    // Finale: Krug, Lichtschein (0 Krug, 1 Hülle, 2 bis 10 Devas, danach Funken)
    this.krug = krug(); this.schein = new Ballen(56, scheinBild(), '#f3c763', '#fff6d6', '#fff'); this.schein.netz.renderOrder = 4; this.gruppe.add(this.krug, this.schein.netz);
    this.rahu = new Rahu(new Ballen(30, this.schein.netz.material.uniforms.uTex.value, '#f3c763', '#fff6d6', '#fff')); this.gruppe.add(this.rahu.gruppe);
    this.weiser = new Ballen(6, this.schein.netz.material.uniforms.uTex.value, '#f3c763', '#fff6d6', '#fff'); this.weiser.netz.renderOrder = 4; this.gruppe.add(this.weiser.netz); // Lichter der Einführung
    // Leuchten und Schaum auf dem Wasser
    this.fu = { uKraft: { value: 0 }, uFarbe: { value: new THREE.Color('#fff') }, uDreh: { value: 0 } };
    const f = new THREE.CircleGeometry(1, 72); f.rotateX(-Math.PI / 2);
    this.fleck = new THREE.Mesh(f, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { ...U, ...this.fu }, vertexShader: 'varying vec2 vP; varying vec3 vW; void main(){ vP=position.xz; vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }',
      fragmentShader: `varying vec2 vP; varying vec3 vW; ${GLSL} uniform float uKraft,uDreh; uniform vec3 uFarbe; void main(){ float r=length(vP); float ph=uDreh+5.*log(r+.03); mat2 m=mat2(cos(ph),sin(ph),-sin(ph),cos(ph)); vec2 q=m*vP;
        vec4 n=texture2D(uPig,q*.55), k=texture2D(uPig,q*1.7+.3); float rand=r+(n.r-.5)*.5+(k.g-.5)*.22; float kr=clamp(uKraft,0.,1.);
        float schaum=smoothstep(.02,.05,kr*.62-rand)*.95; float loch=smoothstep(.53,.57,k.g*.6+n.g*.4+.05*sin(r*30.-uZeit*2.));
        vec3 c=mix(vec3(.94,.925,.86),mix(uFarbe,vec3(.55,.72,.75),.25),loch); float glut=kr*smoothstep(1.,.1,r)*.8; float a=max(schaum,glut); c=mix(uFarbe,c,schaum*.72);
        gl_FragColor=vec4(papier(c)*mix(uStimmung,vec3(1.),.6),a); }` }));
    this.fleck.renderOrder = 1; this.fleck.visible = false; this.gruppe.add(this.fleck);
    // Tropfen und Blütenblätter
    const instanz = (geo, mat, n) => { const i = new THREE.InstancedMesh(geo, mat, n); i.frustumCulled = false; i.visible = false; this.gruppe.add(i); return i; };
    this.tropfen = instanz(farbe(new THREE.SphereGeometry(1, 7, 6), '#e4ebe3'), new THREE.MeshBasicMaterial({ color: '#dfe8e2' }), 64);
    const b = new THREE.PlaneGeometry(1, 1.5, 4, 6), p = b.attributes.position;
    for (let i = 0; i < p.count; i++) { const y = p.getY(i) / 1.5 + 0.5, w = Math.sin(Math.PI * y ** 0.8) ** 0.7, x = p.getX(i) * w; p.setXYZ(i, x, p.getY(i), 0.5 * x * x + 0.16 * Math.sin(y * 3)); } b.computeVertexNormals();
    this.blaetter = instanz(farbe(b, (q) => new THREE.Color('#f0d2c4').lerp(new THREE.Color('#cf7485'), clamp(q.y / 1.5 + 0.5))), malfarbe({ side: THREE.DoubleSide }), 44); kontur(b);
    this.tafel = document.getElementById('tafel'); this.tafelNr = -1; this.m4 = new THREE.Matrix4(); this.q = new THREE.Quaternion(); this.e = new THREE.Euler();
  }
  async laden() {
    const mo = lade(BILDER.mohini.url);
    this.gestalten = await Promise.all(MOMENTE.map(async ({ bild, licht }) => {
      const { url, eigen, arm } = BILDER[bild], g = new Gestalt(bild, await lade(url), eigen); if (arm) g.armDazu(await lade(arm));
      g.gu.uFarbe.value.set(licht); g.u.uLicht.value.set(licht); this.gruppe.add(g.o); return g;
    }));
    const g = (this.mohini = new Gestalt('mohini', await mo, BILDER.mohini.eigen)); g.gu.uFarbe.value.set('#f9e0b0'); g.u.uLicht.value.set('#f9e0b0'); this.gruppe.add(g.o);
  }
  get laeuft() { return this.lauf; }
  // Solange die Einführung nicht erzählt ist, ruht das Quirlen
  get wartet() { return !this.erzaehlt; }
  vonVorn() { this.lauf = true; this.vorbei = false; this.moment = -1; this.t = 0; this.warten = 0; this.einf = 0; this.erzaehlt = false; }
  weiter() { // Taste N: Einführung überspringen, sonst zum nächsten Moment
    if (!this.lauf) return; if (!this.erzaehlt) { this.einf = EINF_ENDE; this.erzaehlt = true; } else if (this.moment < 4) this.springe(this.moment + 1); else if (this.t < RAHU_AB) this.t = RAHU_AB; else if (this.t < FIN.ruhe) this.t = FIN.ruhe;
  }
  springe(n) { this.einf = EINF_ENDE; this.erzaehlt = true; this.lauf = true; this.vorbei = false; this.moment = n; this.t = 0; }

  schritt(dt, zeit, aufTerrasse, wucht) {
    if (aufTerrasse && !this.lauf && !this.vorbei) this.vonVorn();
    if (this.lauf && !this.erzaehlt) { const x = EINF.find((x) => this.einf < x.bis); this.einf += x && this.einf >= x.von ? stimme.schritt(dt, x.text, x.dauer, x.bis - this.einf) : dt; if (this.einf >= EINF_ENDE) this.erzaehlt = true; }
    else if (this.lauf && this.moment < 0) { if (wucht > 0.98) this.warten += dt; if (this.warten > WARTEN) { this.moment = 0; this.t = 0; } }
    else if (this.lauf) {
      const M = MOMENTE[Math.min(3, this.moment)], von = this.moment ? M.auf[0] : 2.5, bis = M.ab[1] - 0.6, x = this.moment < 4 ? { text: M.text, von, bis } : TAFELN.find((x) => this.t < x.bis);
      this.t += x && this.t >= x.von ? stimme.schritt(dt, x.text ?? x.titel, x.bis - x.von, x.bis - this.t) : dt;
      if (this.moment < 4 ? this.t > M.ab[1] + (this.moment < 3 ? PAUSE : 5) : this.t > FIN.schluss) { if (this.moment < 4) { this.moment++; this.t = 0; } else { this.lauf = false; this.vorbei = true; } }
    }
    const n = this.moment, t = this.vorbei ? 1e3 : this.t, M = MOMENTE[clamp(n, 0, 3)], fin = n === 4, an = n >= 0 && !fin, auf = an ? smooth(M.auf[0], M.auf[1], t) : 0, ab = an ? smooth(M.ab[0], M.ab[1], t) : 0;
    const boden = wasserY(ORT.x, ORT.z);
    // Kräfte, weich nachgeführt, damit auch Sprünge nicht rucken
    const folge = (k, ziel, sek) => { this[k] += clamp(ziel - this[k], -dt / sek, dt / sek); };
    const kocht = an ? smooth(0, 2.5, t) * (1 - smooth(M.auf[1] - 0.5, M.auf[1] + 4, t)) : 0;
    folge('wild', an ? smooth(0, 3, t) * (1 - ab) : fin && t > 6 && t < 19 ? 0.7 : 0, 1.5);
    const giftig = n === 0 ? smooth(1.2, 5, t) * (1 - smooth(17.5, 21, t)) : 0;
    folge('rueck', n === 0 && t > 2.2 && t < 21 ? 1 : 0, 2.2);
    const zu = (k, ein, rauf, runter) => folge(k, ein, ein > this[k] ? rauf : runter);
    zu('ende', fin && t > FIN.ruhe ? 1 : 0, 7, 2.2); zu('rast', fin && t > 1.5 ? 1 : 0, 3.5, 2.2);
    zu('jubel', fin && t > FIN.flug[1] - 3 && t < FIN.huelle[0] + 1.5 ? 1 : 0, 1.6, 1.6); zu('schau', fin && t > FIN.huelle[1] && t < FIN.verblassen[1] ? 1 : 0, 2.6, 2.6);
    zu('schatten', fin && t > FIN.schweben[0] + 2 ? (t > FIN.ruhe + 2 ? 0.45 : 1) : 0, 3, 3);
    const ziel = V(1, 1, 1), hell = an ? smooth(M.auf[0] - 1, M.auf[1], t) * (1 - ab * 0.75) : 0;
    if (n === 0) ziel.lerp(V(0.4, 0.37, 0.56), giftig); if (n === 2) ziel.lerp(V(1.1, 1.0, 0.8), hell); if (n === 3) ziel.lerp(V(1.17, 1.07, 0.84), hell); if (n === 1) ziel.lerp(V(1.04, 1.02, 0.95), hell);
    if (fin) {
      const raub = smooth(5.5, 8.5, t) * (1 - smooth(17.5, 20.5, t)), flackern = 0.5 + 0.28 * Math.sin(zeit * 5.1) + 0.22 * Math.sin(zeit * 8.7 + 1.3);
      ziel.set(1.04, 1.02, 0.95).lerp(V(0.99 + 0.1 * flackern, 0.74 + 0.07 * flackern, 0.7 + 0.06 * flackern), raub).lerp(V(1.07, 1.01, 0.88), smooth(20, 24, t)).lerp(V(1.0, 0.94, 0.8), smooth(35, 39, t)).lerp(V(1.17, 1.06, 0.79), smooth(FIN.ruhe, FIN.ruhe + 6, t));
    }
    this.rahu.schritt(fin && !this.vorbei ? t - RAHU_AB : -99, zeit, this.kamera, this.mohiniHand ?? RAUB); if (this.rahu.dunkel > 0) ziel.lerp(V(0.36, 0.34, 0.5), this.rahu.dunkel);
    this.stimmung.lerp(ziel, 1 - Math.exp(-dt * (fin && t < 18 ? 5 : 2.2))); U.uStimmung.value.copy(this.stimmung);

    this.einfuehrung(dt, zeit);

    // Gestalten
    const kam = this.kamera.position;
    this.gestalten.forEach((g, i) => {
      const weg = fin && i === 3 ? smooth(FIN.aufloesen[0], FIN.aufloesen[1], t) : 0; g.u.uWeg.value = weg; // Dhanvantari löst sich im Finale auf
      const da = weg < 1 && (i < n || (i === n && t > M.auf[0] - 0.4)); g.o.visible = da; if (!da) return;
      const m = MOMENTE[i], a = i < n ? 1 : auf, b = i < n ? 1 : ab, sanft = b * b * (3 - 2 * b), wo = m.platz, tief = g.h + 2.5;
      const schwebe = 0.55 * Math.sin(zeit * 0.7 + i * 1.7);
      g.o.position.set(mix(ORT.x, wo[0], sanft), mix(boden + 2.6 - tief * (1 - a), wo[1], sanft) + schwebe * a + 5 * Math.sin(Math.PI * b) * (b < 1 ? 1 : 0), mix(ORT.z, wo[2], sanft));
      g.o.scale.setScalar(mix(1, wo[3], sanft));
      g.o.rotation.y = Math.atan2(kam.x - g.o.position.x, kam.z - g.o.position.z) + 0.05 * Math.sin(zeit * 0.45 + i);
      const jetzt = i === n; g.u.uNass.value = jetzt ? 1 - smooth(M.auf[1] - 3.2, M.auf[1] + 1.8, t) : 0; g.u.uWasser.value = jetzt && a < 1 ? boden : -99;
      const glanz = jetzt ? mix(m.glanz, m.glanz * 0.34, sanft) * smooth(m.auf[0], m.auf[1], t) : m.glanz * 0.34; g.gu.uKraft.value = glanz * (1 + 0.05 * Math.sin(zeit * 1.6)) * (i === 0 && jetzt ? 1 - 0.55 * giftig : 1) * (weg ? (1 + 5 * Math.sin(Math.PI * weg)) * (1 - weg) : 1); g.u.uGlanz.value = glanz;
      if (i === 0) { g.u.uVoll.value = jetzt ? smooth(12.6, 14.4, t) * (1 - smooth(15.2, 17, t)) : 0; g.u.uBlau.value = jetzt ? smooth(16.4, 18.6, t) : 1; if (g.arm) { g.armU.uT.value = jetzt ? smooth(14.4, 16, t) * (1 - smooth(18.8, 20.4, t)) : 0; g.armU.uLeer.value = jetzt && t < 17 ? 0 : 1; } }
      g.o.updateMatrixWorld();
    });
    this.finale(fin, t, zeit, boden, kam);

    // Leuchtender, schäumender Fleck
    const F = this.fleck; F.visible = kocht > 0.01; if (F.visible) { F.position.set(ORT.x, boden + 0.5, ORT.z); F.scale.setScalar(24); this.fu.uKraft.value = kocht * (n === 3 ? 1.15 : 1); this.fu.uFarbe.value.set(n === 0 ? '#7d6bb8' : M.licht); this.fu.uDreh.value += dt * 1.1; }
    this.schaum.netz.visible = kocht > 0.01;
    if (kocht > 0.01) { for (let i = 0; i < this.schaum.n; i++) { const [a, b, c, d] = this.z[i], l = (zeit * (0.22 + 0.16 * a) + b) % 1, w = c * 6.283 + zeit * 0.5, r = mix(3, 14, d ** 0.7) * (0.6 + 0.5 * l), k = Math.sin(Math.PI * l);
      this.schaum.setze(i, ORT.x + Math.cos(w) * r, boden - 0.6 + k * (1.2 + 3.2 * (1 - d)) * kocht, ORT.z + Math.sin(w) * r * 0.8, (2.4 + 3.6 * a) * k ** 0.6 * kocht, (a - 0.5) * 1.2, 1); } this.schaum.fertig(); }

    // Halahala: Schwaden breiten sich aus und werden von Shiva eingesammelt
    const hand = n === 0 ? this.gestalten[0].punkt(this.gestalten[0].m.hand || [0.5, 0.4]) : null, sog = n === 0 ? smooth(11.8, 14.6, t) : 0;
    this.gift.netz.visible = n === 0 && t > 0.8 && t < 15;
    if (this.gift.netz.visible) { const k = smooth(0.8, 5.5, t); for (let i = 0; i < this.gift.n; i++) { const [a, b, c, d] = this.z[i], l = (t * (0.085 + 0.05 * a) + b) % 1, geb = t > b * 4 + 0.6 ? 1 : 0, w = c * 6.283 + l * 1.5, r = mix(2, 50, l ** 0.85) * (0.35 + 0.65 * d) * mix(0.4, 1, k);
      const s = smooth(0, 1, clamp(sog * 1.7 - d * 0.7)), x = ORT.x + Math.cos(w) * r, y = boden + 1 + 24 * l ** 1.15 * (0.35 + a), z = ORT.z + Math.sin(w) * r * 0.55 - 4;
      this.gift.setze(i, mix(x, hand.x, s), mix(y, hand.y, s), mix(z, hand.z, s), mix(6 + 12 * l, 0.8, s) * (0.7 + 0.6 * c), (Math.cos(w) < 0 ? Math.PI - 0.5 : 0.5) + (a - 0.5) * 1.3 + t * 0.08 * (b - 0.5), geb * k * Math.sin(Math.PI * l) ** 0.8 * 0.8 * (1 - smooth(0.9, 1, s))); } this.gift.fertig(); }
    // Bei einem eigenen Shiva-Bild wandert das Gift sichtbar von der Hand zum Mund
    this.schluck.netz.visible = n === 0 && !!this.gestalten[0]?.eigenes && t > 14.6 && t < 17.6;
    if (this.schluck.netz.visible) { const g = this.gestalten[0], mund = g.punkt(g.m.mund || [0.5, 0.27]), weit = hand.distanceTo(mund), an = smooth(14.6, 15.2, t) * (1 - smooth(16.8, 17.6, t)); // ein feiner Schwaden zieht aus der Schale zum Mund
      for (let i = 0; i < 5; i++) { const w = (t * 0.55 + i / 5) % 1; this.schluck.setze(i, mix(hand.x, mund.x, w), mix(hand.y, mund.y, w) + 0.3 * weit * Math.sin(Math.PI * w), mix(hand.z, mund.z, w) + 0.1, weit * 0.5, 0.5 - w, an * Math.sin(Math.PI * w)); } this.schluck.fertig(); }

    // Ablaufendes Wasser
    const trieft = an ? smooth(M.auf[0] + 0.8, M.auf[0] + 2, t) * (1 - smooth(M.auf[1], M.auf[1] + 2.6, t)) : 0; this.tropfen.visible = trieft > 0.01;
    if (trieft > 0.01) { const g = this.gestalten[n], unten = Math.max(boden, g.o.position.y); for (let i = 0; i < 64; i++) { const [a, b, c, d] = this.z[i], l = (zeit * (0.75 + 0.4 * a) + b) % 1, start = unten + 1 + 9 * d * d, y = start - 11 * l * l, s = y > boden ? trieft * (0.1 + 0.12 * c) : 0;
      this.m4.compose(V(ORT.x + (c - 0.5) * g.b * 0.8, y, ORT.z + 2.4 + d), this.q.identity(), V(s, s * (1.6 + 2.6 * l), s)); this.tropfen.setMatrixAt(i, this.m4); } this.tropfen.instanceMatrix.needsUpdate = true; }

    // Blütenblätter um Lakshmi
    const bl = n === 2 ? smooth(5, 8, t) * (1 - smooth(20, 25, t)) : fin ? 0.9 * smooth(20.5, 23.5, t) * (1 - smooth(FIN.ruhe, FIN.verblassen[1], t)) : 0; this.blaetter.visible = bl > 0.01;
    if (bl > 0.01) { const g = (fin ? this.mohini : this.gestalten[2]).o.position; for (let i = 0; i < 44; i++) { const [a, b, c, d] = this.z[i], l = (zeit * (0.055 + 0.03 * a) + b) % 1, s = bl * (0.6 + 0.5 * d) * Math.min(1, l * 12) * Math.min(1, (1 - l) * 10), w = zeit * (0.7 + a) + c * 9;
      this.m4.compose(V(mix(g.x, 0, 0.3) + (c - 0.5) * 58 + 2.2 * Math.sin(w), boden + 36 * (1 - l), ORT.z + 3 + d * 40 + Math.cos(w)), this.q.setFromEuler(this.e.set(w, w * 0.6, Math.sin(w))), V(s, s, s)); this.blaetter.setMatrixAt(i, this.m4); } this.blaetter.instanceMatrix.needsUpdate = true; }

    // Texttafel: vom Aufsteigen bis die Gestalt ihren Platz hat
    let nr = an && !this.vorbei && t > (n === 0 ? 2.5 : M.auf[0]) && t < M.ab[1] - 0.6 ? n : -1;
    if (fin && !this.vorbei) { nr = TAFELN.findIndex((x) => t > x.von && t < x.bis); if (nr >= 0) nr += 4; }
    const ei = this.erzaehlt ? -1 : EINF.findIndex((x) => this.einf > x.von && this.einf < x.bis); if (ei >= 0) nr = 100 + ei;
    if (nr !== this.tafelNr) { this.tafelNr = nr; const y = nr < 0 ? null : nr >= 100 ? EINF[nr - 100] : nr < 4 ? M : TAFELN[nr - 4]; stimme.sage(y ? y.text ?? y.titel : null); this.tafel.classList.toggle('da', nr >= 0); if (nr >= 0) { const x = y; this.tafel.classList.toggle('schlicht', !x.titel); this.tafel.classList.toggle('schluss', !x.text); this.tafel.querySelector('h2').textContent = x.titel ?? ''; this.tafel.querySelector('p').textContent = x.text ?? ''; } }
  }

  // Während der Einführung leuchtet auf, wovon gerade die Rede ist
  einfuehrung(dt, zeit) {
    const jetzt = this.erzaehlt ? null : EINF.find((x) => this.einf > x.von && this.einf < x.bis), h = this.hervor, L = this.weiser; for (const k in h) h[k] += clamp((jetzt?.licht.includes(k) ? 1 : 0) - h[k], -dt / 1.2, dt / 1.2);
    L.netz.visible = Object.values(h).some((v) => v > 0.01); if (!L.netz.visible) return;
    const puls = 1 + 0.05 * Math.sin(zeit * 2), reihe = (i, [a, b], v) => { const p = punkt((a + b) / 2); L.setze(i, p.x, p.y + 1, p.z - 6, 46 * puls, 0, 0.6 * v); }, k = punkt(BAHN.s1);
    reihe(0, BAHN.schwanzReihe, h.deva); reihe(1, BAHN.kopfReihe, h.asura); L.setze(2, ORT.x, wasserY(ORT.x, ORT.z) + 2, ORT.z, 52 * puls, 0, 0.75 * h.meer);
    L.setze(3, MANDARA.x, 75, MANDARA.z - 40, 200 * puls, 0, 0.75 * h.berg); L.setze(4, k.x - 13, k.y + 13, k.z - 10, 62 * puls, 0, 0.75 * h.schlange); L.setze(5, SCHILD.x, 10, SCHILD.z + 12, 50 * puls, 0, 0.4 * h.schildkroete); L.fertig();
  }

  // Wie weit ein Deva bei x schon vom Licht des Amrita beschienen ist
  gold(x) { return this.moment !== 4 ? 0 : this.vorbei || this.t > FIN.schweben[2] ? 1 : this.t > FIN.schweben[0] + 3 ? smooth(-2, 3, this.mohiniX - x) : 0; }

  // Raub, Mohini, Verteilung, Ausklang
  finale(an, t, zeit, boden, kam) {
    const K = this.krug, S = this.schein, g = this.mohini, m = g.m.krug || [0.5, 0.4]; K.visible = S.netz.visible = g.o.visible = false; if (!an) return;
    // Krug: erst in Dhanvantaris Händen, dann im Ruck zu den Asuras gezogen
    const dh = this.gestalten[3], wo = MOMENTE[3].platz, d = V(wo[0], wo[1] + wo[3] * dh.h * (1 - ((dh.m.krug || [0, 0.4])[1] - dh.R[1]) / (dh.R[3] - dh.R[1])), wo[2] + 1.5);
    const klein = smooth(FIN.huelle[0], FIN.huelle[1], t), roh = clamp((t - FIN.flug[0]) / (FIN.flug[1] - FIN.flug[0])), ruck = clamp(roh + 0.045 * Math.sin(roh * 25) * Math.sin(Math.PI * roh)), u = ruck * ruck * (3 - 2 * ruck), mitte = V(4, 34, -186);
    const oben = smooth(FIN.flug[1] - 1, FIN.flug[1] + 1, t) * (1 - smooth(FIN.huelle[0] - 1.5, FIN.huelle[0] + 1, t)), p = V(0, 0, 0).addScaledVector(d, (1 - u) ** 2).addScaledVector(mitte, 2 * u * (1 - u)).addScaledVector(RAUB, u * u);
    p.x += oben * (3.2 * Math.sin(zeit * 1.9) + 1.2 * Math.sin(zeit * 4.3)); p.y += 0.4 * Math.sin(zeit * 1.1) + oben * 1.1 * Math.sin(zeit * 3.1) + 7 * u * (1 - klein); p.x -= 5 * u * (1 - klein);
    const da = smooth(1, 3.5, t), gr = mix(mix(4.1, KRUG, smooth(4, 8, t)), 2.2, klein);
    K.visible = da > 0 && t < FIN.huelle[1]; if (K.visible) { K.position.copy(p); K.scale.setScalar(gr * (0.6 + 0.4 * da)); K.rotation.set(0.12, zeit * 0.5, (roh > 0 && roh < 1 ? 0.35 * Math.sin(roh * 25) * Math.sin(Math.PI * roh) : 0) + oben * 0.16 * Math.sin(zeit * 2.7)); }
    // Mohini: steht genau dort, wo der Krug war, gleitet vor dem Berg vorbei und über die Reihe der Devas
    const weg = Math.max(1 - smooth(FIN.huelle[1] - 0.6, FIN.huelle[1] + 1.6, t), smooth(FIN.verblassen[0], FIN.verblassen[1], t));
    const quer = smooth(FIN.schweben[0], FIN.schweben[1], t), reihe = clamp((t - FIN.schweben[1] + 0.8) / (FIN.schweben[2] - FIN.schweben[1] + 0.8)), y0 = RAUB.y - g.h * (1 - (m[1] - g.R[1]) / (g.R[3] - g.R[1]));
    const links = RAUB.x - ((m[0] - g.R[0]) / (g.R[2] - g.R[0]) - 0.5) * g.b, x = mix(links, 21, quer) + 42 * reihe * (0.7 + 0.3 * reihe);
    this.mohiniX = x; g.o.visible = weg < 1; g.u.uBlass.value = weg; g.u.uWasser.value = -99;
    g.o.position.set(x, y0 + 0.5 * Math.sin(zeit * 0.8) * smooth(FIN.huelle[2], FIN.huelle[2] + 2, t) + 1.5 * Math.sin(Math.PI * quer), RAUB.z + 13 * Math.sin(Math.PI * quer) - 2 * quer);
    g.o.rotation.y = Math.atan2(kam.x - g.o.position.x, kam.z - g.o.position.z);
    // Auf dem Weg wendet sie sich zu den Devas, ihre offene Hand weist dann zu ihnen
    const dreh = Math.cos(Math.PI * smooth(FIN.schweben[0] - 0.2, FIN.schweben[0] + 1.8, t)); g.koerper.scale.x = Math.sign(dreh || 1) * Math.max(0.04, Math.abs(dreh));
    const kraft = 0.75 * (1 - weg); g.gu.uKraft.value = kraft * (1 + 0.05 * Math.sin(zeit * 1.6)); g.u.uGlanz.value = kraft * 0.8; this.ziel.copy(g.o.position); g.o.updateMatrixWorld();
    this.mohiniHand = g.punkt([m[0], m[1]]); this.mohiniHand.x = 2 * x - this.mohiniHand.x; this.mohiniHand.z += 2;
    // Lichtschein
    S.netz.visible = true; const vor = V(0, 0, 0).subVectors(kam, p).normalize();
    S.setze(0, p.x - vor.x * 3, p.y - vor.y * 3, p.z - vor.z * 3, gr * 3.4 * (1 + 0.06 * Math.sin(zeit * 2.3)), 0, K.visible ? 0.95 * da : 0);
    const h = smooth(FIN.huelle[0], FIN.huelle[1] - 0.4, t) * (1 - smooth(FIN.huelle[1] + 0.4, FIN.huelle[2], t)), hy = mix(p.y, y0 + g.h * 0.5, klein);
    S.setze(1, p.x + vor.x * 7, hy, p.z + vor.z * 7, mix(8, 46, smooth(FIN.huelle[0], FIN.huelle[1], t)), 0, h);
    this.figuren.alle.filter((f) => f.art === 'deva').forEach((f, i) => { const go = this.gold(f.mitte.x), blitz = this.vorbei ? 0 : Math.sin(Math.PI * go); S.setze(2 + i, f.mitte.x, f.mitte.y + 1.6, f.mitte.z - 2.2, 11 + 6 * blitz, 0, go * (0.8 + 0.06 * Math.sin(zeit * 1.4 + i)) + 0.3 * blitz); });
    // Funken: steigen aus Dhanvantari auf, später rieseln sie aus Mohinis Krug zu den Devas
    const gast = smooth(RAHU_AB + 1.5, RAHU_AB + 3, t) * (1 - smooth(RAHU_AB + 8, RAHU_AB + 10, t)), f1 = smooth(1, 2.5, t) * (1 - smooth(6, 8.5, t)), f2 = smooth(FIN.schweben[1] - 1, FIN.schweben[1] + 0.5, t) * (1 - smooth(FIN.schweben[2], FIN.schweben[2] + 1.5, t)) + gast, hand = g.punkt([m[0], m[1]]); hand.x = 2 * x - hand.x;
    for (let i = 11; i < S.n; i++) { const [a, b, c, e] = this.z[i], l = (zeit * (0.22 + 0.2 * a) + b) % 1, k = Math.sin(Math.PI * l);
      if (f1 > 0) S.setze(i, d.x + (c - 0.5) * 12 + Math.sin(zeit + i) * 0.8, wo[1] + e * 20 + l * 9, d.z + 2, (0.5 + 0.9 * a) * f1, 0, k * f1);
      else S.setze(i, hand.x + (c - 0.35) * 9 * l * (1 - gast) - gast * l * (11 + 3 * c), hand.y - 13 * l * l, hand.z + 1 + 34 * gast * l, 0.5 + 0.8 * a, 0, k * f2); }
    S.fertig();
  }
}
