// Uruvela am Fluss Neranjara: Himmel, Wiese, Bodhi-Baum, Sitz, Steintor und alles, was aus Licht ist.
// Örtliches Maß: der Sitz liegt im Ursprung, +z zum Betrachter.
import * as THREE from 'three';
import { BODHI, START, rng, gelaende, mix, smooth } from './world.js';
import { U, GLSL, malfarbe, tusche, bild, schar } from './paint.js';
import { V, teil, verbinde, dreh, farbe, kontur } from './geo.js';
import { rohr, Sammler, lage, kugel, ring } from './form.js';
import { krone, laubMat } from './tal.js';

const X = [1, 0, 0], G = '#c39a4a', G2 = '#d9b768', ROT = '#a8402f', STEIN = '#b9966c', STEIN2 = '#cdae82', TIEF = '#8a6a4c';
const stein = () => malfarbe({ frag: { main: 'vec2 q=abs(N.y)>.7?vW.xz:vec2(vW.x+vW.z,vW.y); float a=texture2D(uPig,q*.09).g, b=texture2D(uPig,q*.31).r; c*=.80+.26*a+.10*b;' } });

/* ---------- Himmel: Farben kommen aus dem Tagesverlauf ---------- */
export function himmel() {
  const m = new THREE.ShaderMaterial({
    uniforms: { ...U, uHor: { value: new THREE.Color() }, uMit: { value: new THREE.Color() }, uZen: { value: new THREE.Color() }, uMond: { value: V(0, 0.3, -1) }, uMondK: { value: 0 }, uSterne: { value: 0 }, uStern: { value: 0 }, uSternD: { value: V(0, 0.2, -1) }, uGold: { value: 0 } }, side: THREE.BackSide, depthWrite: false,
    vertexShader: 'varying vec3 vD; void main(){ vD=position; vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.); gl_Position=p.xyww; }',
    fragmentShader: `varying vec3 vD; uniform vec3 uHor,uMit,uZen,uMond,uSternD; uniform float uMondK,uSterne,uStern,uGold; ${GLSL}
    float huegel(float a,float s,float n){ return .5+.3*sin(a*n+s)+.2*sin(a*n*2.3+s*3.); }
    void main(){ vec3 d=normalize(vD); float h=max(d.y,0.), a=atan(d.x,-d.z), n=texture2D(uPig,vec2(a*.6366,h*1.4)).r-.5, n2=texture2D(uPig,vec2(a*.4775+.2,h*3.2)).g;
      vec3 c=mix(uHor,uMit,smoothstep(-.01,.24,h+n*.05)); c=mix(c,uZen,smoothstep(.18,.64,h+n*.06));
      // lange Wolkenbänder mit hellem Saum
      float wo=texture2D(uPig,vec2(a*.3183+.1,h*2.6+.1)).r+n2*.12, zone=smoothstep(.05,.12,h)*(1.-smoothstep(.30,.50,h)); c=mix(c,mix(uMit,uHor,.55)*1.04,smoothstep(.575,.60,wo)*zone*.7); c=mix(c,mix(uHor,vec3(1.,.95,.84),.4),.5*smoothstep(.010,.0,abs(wo-.578))*zone);
      vec2 g=vec2(a*13.,asin(d.y)*13.), z=floor(g), f=fract(g)-.5; vec2 r=fract(sin(vec2(dot(z,vec2(127.1,311.7)),dot(z,vec2(269.5,183.3))))*43758.5453); f-=(r-.5)*.6; f.x*=cos(asin(d.y)); float gr=.045+.09*r.x*r.y;
      float s=smoothstep(gr,gr*.6,pow(pow(abs(f.x),.6)+pow(abs(f.y),.6),1.667))*step(.38,r.x)*smoothstep(.10,.3,h)*(.75+.25*sin(uZeit*(1.+r.y*2.)+r.x*30.)); c=mix(c,vec3(.97,.92,.78),s*uSterne);
      float mo=distance(d,normalize(uMond)); c=mix(c,vec3(.93,.87,.70),uMondK*(.34*exp(-mo*mo*40.)+.16*smoothstep(.006,.0,abs(mo-.12)))); c=mix(c,vec3(.97,.93,.80)*(.93+.12*texture2D(uPig,d.xy*3.).g),uMondK*smoothstep(.062,.0595,mo));
      // der Morgenstern: langer vierzackiger Stern mit Hof
      vec3 sd=normalize(uSternD), sr=normalize(cross(vec3(0.,1.,0.),sd)), su=cross(sd,sr); vec2 q=vec2(dot(d,sr),dot(d,su))*step(0.,dot(d,sd)); float ql=length(q)+step(dot(d,sd),0.)*9.; q=abs(q);
      float zack=max(1.-(q.x/.075+pow(q.y/.0055,.8)),1.-(q.y/.11+pow(q.x/.0055,.8))), pu=.92+.08*sin(uZeit*2.3); c=mix(c,vec3(1.,.95,.78),uStern*min(1.,.75*exp(-ql*ql*260.)+.28*exp(-ql*ql*22.))); c=mix(c,vec3(1.,.99,.94),uStern*smoothstep(.0,.12,zack*pu)*step(ql,1.)); c=mix(c,vec3(1.),uStern*smoothstep(.0135,.011,ql));
      // Morgenrot am Ort des Sterns
      c=mix(c,vec3(1.,.86,.56),uGold*.8*exp(-pow((a-.62)/.75,2.)-pow(h/.17,2.)));
      float zk=(texture2D(uPig,vec2(a*3.1831,.37)).g-.5)*.02, b1=.028+.060*huegel(a,1.3,2.)+zk, b2=.010+.040*huegel(a,4.1,3.)-zk*.6; vec3 f1=mix(uHor,uMit*vec3(.80,.88,.86),.62), f2=mix(uHor,uMit*vec3(.66,.78,.68),.72);
      if(h<b1){ c=mix(f1,uHor,smoothstep(.06,.0,h)*.6); c=mix(c,f1*.72,.7*smoothstep(.0035,.001,b1-h)); } if(h<b2){ c=mix(f2,uHor,smoothstep(.04,.0,h)*.75); c=mix(c,f2*.68,.7*smoothstep(.0035,.001,b2-h)); }
      gl_FragColor=vec4(papier(c),1.); }` });
  m.depthFunc = THREE.LessEqualDepth; const k = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 24), m); k.frustumCulled = false; k.renderOrder = 10; k.u = m.uniforms; return k;
}

/* ---------- Wiese, Fluss, ferne Haine ---------- */
const flussX = (z) => 23 + 0.34 * z + 3 * Math.sin(z * 0.07);
export function wiese() {
  const g = new THREE.Group(), pl = new THREE.PlaneGeometry(900, 900).rotateX(-Math.PI / 2); farbe(pl, '#fff'); kontur(pl);
  const u = { uOrt: { value: new THREE.Vector2(BODHI.x, BODHI.z) }, uBeben: { value: 0 }, uSegen: { value: 0 } };
  const m = malfarbe({ uniforms: u, frag: { kopf: 'uniform vec2 uOrt; uniform float uBeben,uSegen;', main: `
    vec2 q=vW.xz-uOrt; float a=texture2D(uPig,q*.0135).r, b=texture2D(uPig,q*.05+.3).g, k=texture2D(uPig,q*.23).g, d=length(cameraPosition-vW), nah=clamp(1.-d/70.,0.,1.); randK=0.; float w=a*.72+b*.28+(k-.5)*.05;
    c=mix(vec3(.66,.665,.42),vec3(.58,.62,.39),smoothstep(.445,.46,w)); c=mix(c,vec3(.74,.70,.48),smoothstep(.565,.58,w)); c*=1.-.12*(smoothstep(.012,.0,abs(w-.452))+smoothstep(.01,.0,abs(w-.572)));
    // kurze Grasstriche
    vec2 gz=floor(q*vec2(2.6,1.5)), gf=fract(q*vec2(2.6,1.5))-.5; float gr=fract(sin(dot(gz,vec2(12.9,78.2)))*43758.5); gf.x+=(gr-.5)*.6+gf.y*.35*(gr-.5); c*=1.-.20*nah*step(.45,gr)*smoothstep(.07,.03,abs(gf.x))*smoothstep(.34,.2,abs(gf.y));
    // ausgetretener Kreis um den Baum, Weg zum Tor
    float r=length(q*vec2(.9,1.)-vec2(0.,.6))+(b-.5)*2.2, weg=min(abs(q.x-.5*sin(q.y*.25))+(b-.5)*1.6+step(q.y,4.)*9.+step(${BODHI.tor + 6}.,q.y)*9.,99.); float e=max(smoothstep(6.1,5.8,r),smoothstep(1.7,1.45,weg)); c=mix(c,mix(vec3(.80,.70,.50),vec3(.85,.76,.58),b),e); c*=1.-.16*smoothstep(.35,.0,min(abs(r-6.),abs(weg-1.6)+step(r,6.)*9.));
    // Blüten und Blätter am Boden nach dem Erwachen
    vec2 bz=floor(q*1.9), bf=fract(q*1.9)-.5; vec2 br=fract(sin(vec2(dot(bz,vec2(127.1,311.7)),dot(bz,vec2(269.5,183.3))))*43758.5); bf-=(br-.5)*.6; float bw=atan(bf.y,bf.x); c=mix(c,br.x<.4?vec3(.95,.90,.80):vec3(.90,.66,.58),step(br.y,uSegen*.62)*smoothstep(.16,.14,length(bf)/(.72+.28*abs(cos(bw*2.5))))*nah);
    // Neranjara
    float fx=q.x-(23.+.34*q.y+3.*sin(q.y*.07)), uf=abs(fx)-5.2+(b-.5)*1.4; c=mix(c,vec3(.86,.79,.62),smoothstep(1.5,1.2,uf)); c*=1.-.28*smoothstep(.35,.0,abs(uf));
    if(uf<0.){ float x=q.y+uZeit*.5, l0=fx*.95+.4*sin(x*.8+floor(fx*.95)*2.1)+.8*(a-.5), l=abs(fract(l0)-.5); vec3 wa=mix(vec3(.43,.55,.60),vec3(.52,.63,.65),smoothstep(.42,.5,a)); wa=mix(wa,vec3(.86,.88,.82),.7*smoothstep(.10,.05,l)*smoothstep(-.3,.5,sin(x*.55+floor(l0)*4.7))*clamp(1.3-d/80.,.2,1.)); c=wa; }
    // die Erde antwortet: goldene Ringe laufen vom Sitz aus
    if(uBeben>0.&&uBeben<1.){ float R=length(q)+.25*sin(atan(q.y,q.x)*9.), fr=uBeben*34.; for(int i=0;i<4;i++){ float z=fr-float(i)*3.2; c=mix(c,vec3(1.,.86,.50),step(0.,z)*(1.-uBeben)*(1.-.18*float(i))*smoothstep(.55,.0,abs(R-z))); } }
    c=mix(c,uDunst,smoothstep(45.,230.,length(q))*.9); N=vec3(0.,1.,0.);` } });
  const o = new THREE.Mesh(pl, m); g.add(o); g.u = u;
  // Bäume in der Ferne und am anderen Ufer
  const r = rng(12), ms = [[], []], st = []; for (let i = 0; i < 400 && ms[0].length + ms[1].length < 46; i++) { const a = -2.5 + r() * 5 - Math.PI / 2, d = 30 + r() * 75, x = Math.cos(a) * d, z = Math.sin(a) * d; if (Math.abs(x - flussX(z)) < 10 || (Math.abs(x) < 21 && z > -24)) continue; const s = 0.8 + r() * 0.7, k = new THREE.Matrix4().compose(V(x, 0, z), new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), r() * 6), V(s, s * (0.9 + r() * 0.3), s)); ms[i % 2].push(k); st.push(k); }
  for (const i of [0, 1]) { const k = krone(50 + i, 9, 3); k.scale(3.4, [3.0, 3.8][i], 3.4); k.translate(0, [5.4, 6.2][i], 0); g.add(schar(k, laubMat(['#2a4430', '#33482c'][i], ['#6c8450', '#869054'][i]), ms[i], { linie: tusche() })); }
  g.add(schar(verbinde([teil(new THREE.CylinderGeometry(0.22, 0.45, 4.4, 7), '#6d503d', [0, 2, 0])]), malfarbe(), st, { linie: tusche() }));
  // Schilf am Ufer, Grasbüschel, Steine
  const halm = (n, h, f1, f2, sp) => { const s = new Sammler(); for (let i = 0; i < n; i++) { const a = i * 2.4, d = sp * Math.sqrt(i / n), l = h * (0.7 + 0.3 * Math.sin(i * 5)); s.R([[Math.cos(a) * d, 0, Math.sin(a) * d, 0.022, 0.022], [Math.cos(a) * d * 1.5, l * 0.6, Math.sin(a) * d * 1.5, 0.018, 0.018], [Math.cos(a) * d * 2.6, l, Math.sin(a) * d * 2.6, 0.002, 0.002]], i % 3 ? f1 : f2, { seg: 4, n: 2 }, (p) => p.y * 0.35); } return s.fertig(); };
  const wind = { kopf: 'attribute float aBone;', main: 'p.x+=aBone*.16*sin(uZeit*1.3+p.x*3.+p.z*5.);' }, sch = [], bu = []; for (let i = 0; i < 70; i++) { const z = -60 + r() * 86, x = flussX(z) - 5.6 - r() * 1.2, s = 0.7 + r() * 0.6; sch.push(lage([x, 0, z], [0, r() * 6, 0], s)); } while (bu.length < 130) { const x = (r() - 0.5) * 44, z = -26 + r() * 54; if (Math.hypot(x, z) < 7.5 || Math.abs(x) < 2.6 || Math.abs(x - flussX(z)) < 7) continue; bu.push(lage([x, 0, z], [0, r() * 6, 0], 0.7 + r() * 0.6)); }
  g.add(schar(halm(15, 2.3, '#76853f', '#a8954f', 0.3), malfarbe({ vert: wind }), sch, { linie: tusche({ vert: wind, dicke: 0.6 }) }), schar(halm(10, 0.6, '#6f7f42', '#929a52', 0.16), malfarbe({ vert: wind }), bu));
  const t = []; for (let i = 0; i < 16; i++) { const a = r() * 6.28, d = 7.5 + r() * 10, b = 0.25 + r() * 0.4; if (Math.abs(Math.cos(a) * d) < 3) continue; t.push(teil(new THREE.IcosahedronGeometry(1, 1), i % 2 ? '#a39a86' : '#8d8674', [Math.cos(a) * d, b * 0.25, Math.sin(a) * d], [r(), r() * 6, 0], [b * 1.3, b * 0.7, b])); } g.add(bild(verbinde(t), stein()));
  return g;
}

/* ---------- Der Bodhi-Baum: Ficus religiosa mit Herzblättern ---------- */
const herz = (g, s) => { g.beginPath(); g.moveTo(0, s * 1.35); g.bezierCurveTo(s * 0.12, s * 0.85, s * 0.95, s * 0.55, s * 0.82, -s * 0.15); g.bezierCurveTo(s * 0.7, -s * 0.75, s * 0.15, -s * 0.7, 0, -s * 0.42); g.bezierCurveTo(-s * 0.15, -s * 0.7, -s * 0.7, -s * 0.75, -s * 0.82, -s * 0.15); g.bezierCurveTo(-s * 0.95, s * 0.55, -s * 0.12, s * 0.85, 0, s * 1.35); };
function herzlaub() {
  const c = document.createElement('canvas'), W = 512; c.width = c.height = W; const g = c.getContext('2d'), r = rng(4); g.fillStyle = '#303030'; g.fillRect(0, 0, W, W);
  for (let n = 0; n < 330; n++) { const x = r() * W, y = r() * W, s = 15 + r() * 8, hell = (0.3 + (n / 330) * 0.62) * 235, d = (r() - 0.5) * 1.5; for (const ox of [0, W, -W]) for (const oy of [0, W, -W]) { if (x + ox < -40 || x + ox > W + 40 || y + oy < -40 || y + oy > W + 40) continue; g.save(); g.translate(x + ox, y + oy); g.rotate(d); herz(g, s); g.fillStyle = `rgb(${hell | 0},${hell | 0},${hell | 0})`; g.fill(); g.lineWidth = 1.5; g.strokeStyle = '#1c1c1c'; g.stroke(); g.beginPath(); g.moveTo(0, -s * 0.4); g.lineTo(0, s); g.lineWidth = 1; g.stroke(); g.restore(); } }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; t.flipY = false; return t;
}
// Kronenballen: [x, y, z, Halbmesser, Höhe]
const BALLEN = [[0, 11.2, -3.6, 5.2, 3.6], [-5.4, 9.4, -2.6, 4.2, 2.9], [5.5, 9.6, -2.8, 4.3, 3.0], [-2.6, 9.0, 0.2, 3.5, 2.3], [3.0, 9.1, 0.1, 3.6, 2.3], [-8.6, 7.6, -3.6, 3.1, 2.2], [8.8, 7.9, -3.8, 3.2, 2.2], [-3.4, 9.6, -7.2, 4.4, 3.0], [4.0, 9.8, -7.0, 4.4, 3.0], [0.2, 13.9, -4.2, 3.8, 2.6]];
export function bodhibaum() {
  const o = new THREE.Group(), u = { uGlanz: { value: 0 } }, s = new Sammler(), r = rng(23), R1 = '#8b6f57', R2 = '#6d5443', rinde = (p) => (Math.sin(Math.atan2(p.z + 3.2, p.x - 0.1) * 11 + p.y * 1.3) > 0.55 ? R2 : R1), H = '#846850';
  // Stamm aus vielen verwachsenen Strängen, Brettwurzeln
  for (let i = 0; i < 13; i++) { const a = (i / 13) * 6.283 + 0.2, w = 0.82 + 0.18 * Math.sin(i * 3.1), ca = Math.cos(a), sa = Math.sin(a), dr = 0.4; s.R([[0.1 + ca * 3.0 * w, -0.25, -3.2 + sa * 2.5 * w, 0.14, 0.12], [0.1 + ca * 1.75, 0.22, -3.2 + sa * 1.6, 0.34, 0.3], [0.1 + ca * 1.05, 1.3, -3.2 + sa * 0.95, 0.44, 0.42], [0.1 + Math.cos(a + dr) * 0.78, 3.0, -3.2 + Math.sin(a + dr) * 0.72, 0.42, 0.4], [0.1 + Math.cos(a + dr * 2) * 0.78, 4.9, -3.3 + Math.sin(a + dr * 2) * 0.72, 0.4, 0.38], [0.1 + Math.cos(a + dr * 2.4) * 1.15, 6.6, -3.4 + Math.sin(a + dr * 2.4) * 1.0, 0.3, 0.3]], rinde, { seg: 9, n: 5, seite: X }); }
  s.K(new THREE.CylinderGeometry(0.85, 1.1, 6.4, 12), R2, [0.1, 3.2, -3.25]);
  for (const [x, y, z, br] of BALLEN) { const d = Math.hypot(x, z + 3.3); s.R([[0.1 + x * 0.05, 4.9, -3.3, 0.42, 0.42], [x * 0.35, 5.9 + 0.1 * d, -3.3 + (z + 3.3) * 0.35, 0.33, 0.33], [x * 0.72, mixY(y, 0.55), -3.3 + (z + 3.3) * 0.74, 0.22, 0.22], [x, y, z, 0.1, 0.1]], H, { seg: 9, n: 5, seite: [0, 0, 1] }); for (let i = 0; i < 3; i++) { const a = i * 2.1 + x; s.R([[x * 0.7, mixY(y, 0.5), -3.3 + (z + 3.3) * 0.72, 0.14, 0.14], [x + Math.cos(a) * br * 0.45, y - 0.6, z + Math.sin(a) * br * 0.4, 0.09, 0.09], [x + Math.cos(a) * br * 0.75, y + 0.2, z + Math.sin(a) * br * 0.7, 0.02, 0.02]], H, { seg: 6, n: 3 }); } }
  o.add(bild(s.fertig(), malfarbe({ frag: { main: 'c*=.82+.34*texture2D(uPig,vec2(vO.x*.5+vO.z*.5,vO.y*.09)).g;' } })));
  const tex = herzlaub(), kr = BALLEN.map(([x, y, z, a, h], i) => { const k = krone(90 + i, 10, 3); k.scale(a, h, a * 0.94); k.translate(x, y, z); return k.index ? k.toNonIndexed() : k; });
  const mat = malfarbe({ uniforms: { uLaub: { value: tex }, ...u }, frag: { kopf: 'uniform sampler2D uLaub; uniform float uGlanz;', main: `
    vec3 an=abs(vON); vec2 q=an.y>.62?vO.xz:(an.x>an.z?vO.zy:vO.xy); q.y=-q.y; float b=texture2D(uLaub,q*.235).r; vec3 t=mix(vec3(.13,.215,.145),vec3(.45,.535,.27),smoothstep(.16,.95,b)*(.42+.58*smoothstep(-.8,.7,vON.y))); c=mix(t,mix(vec3(.42,.34,.13),vec3(.93,.80,.42),smoothstep(.16,.95,b)),uGlanz*.62);` } });
  o.add(bild(verbinde(kr), mat));
  // einzelne Blätter an Rand und Unterseite, sie zittern im Wind
  const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.bezierCurveTo(0.1, 0.16, 0.5, 0.16, 0.5, -0.2); sh.bezierCurveTo(0.5, -0.62, 0.1, -0.72, 0, -1.2); sh.bezierCurveTo(-0.1, -0.72, -0.5, -0.62, -0.5, -0.2); sh.bezierCurveTo(-0.5, 0.16, -0.1, 0.16, 0, 0);
  const bl = new THREE.ShapeGeometry(sh, 4), bp = bl.attributes.position; for (let i = 0; i < bp.count; i++) bp.setZ(i, 0.5 * bp.getX(i) ** 2 + 0.06 * bp.getY(i) ** 2); bl.computeVertexNormals(); farbe(bl, '#fff');
  const ms = [], tn = [], N = 1500; for (let i = 0; i < N; i++) { const [x, y, z, a, h] = BALLEN[i % BALLEN.length], w = r() * 6.283, e = -0.75 + r() * 1.3, c = Math.cos(e), p = V(x + Math.cos(w) * c * a * 0.99, y + Math.sin(e) * h * (e < 0 ? 0.74 : 0.95), z + Math.sin(w) * c * a * 0.94), g = 0.26 + r() * 0.2; ms.push(new THREE.Matrix4().compose(p, new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.25 + r() * 0.5, Math.PI / 2 - w + (r() - 0.5) * 1.2, (r() - 0.5) * 0.9, 'YXZ')), V(g, g, g))); tn.push(new THREE.Color(['#4f6a3c', '#6f8449', '#8a9a55', '#3d5a38', '#a0a45c'][(r() * 5) | 0])); }
  const zitt = { main: 'float ph=instanceMatrix[3][0]*3.1+instanceMatrix[3][2]*2.3+instanceMatrix[3][1]; p.z+=p.y*.22*sin(uZeit*2.6+ph)+p.x*.3*sin(uZeit*3.7+ph*1.7); p.x+=p.y*.12*sin(uZeit*1.9+ph);' };
  o.add(schar(bl, malfarbe({ vert: zitt, side: THREE.DoubleSide, uniforms: u, frag: { kopf: 'uniform float uGlanz;', main: 'randK=0.; c*=1.-.35*smoothstep(.035,.015,abs(vO.x)); c=mix(c,vec3(.95,.82,.45)*(.8+.3*c.g),uGlanz*.7);' } }), ms, { toene: tn }));
  o.u = u; return o;
}
const mixY = (y, t) => 5 + (y - 5) * t;

/* ---------- Sitz ---------- */
export function sitz() {
  const t = [], k = (b, h, d, y, f) => t.push(teil(new THREE.BoxGeometry(b, h, d), f, [0, y + h / 2, 0.1])); k(4.6, 0.3, 3.6, -0.02, TIEF); k(4.3, 0.16, 3.3, 0.28, STEIN2); k(3.5, 0.62, 2.5, 0.44, STEIN); k(3.75, 0.16, 2.7, 1.06, STEIN2);
  for (let i = -4; i <= 4; i++) t.push(teil(new THREE.OctahedronGeometry(0.15), i % 2 ? '#a5794f' : '#dcc08f', [i * 0.38, 0.75, 1.36], [0, 0, 0], [1.25, 1.6, 0.25]));
  const o = bild(verbinde(t), stein()), r = rng(6), s = new Sammler();
  for (let i = 0; i < 150; i++) { const a = r() * 6.283, d = 0.25 + r() * 0.62, x = Math.cos(a) * d * 1.3, z = 0.25 + Math.sin(a) * d, w = a + (r() - 0.5) * 1.2, l = 0.3 + r() * 0.18; s.R([[x - Math.cos(w) * l, 0.745, z - Math.sin(w) * l, 0.01, 0.01], [x, 0.765 + r() * 0.04, z, 0.014, 0.014], [x + Math.cos(w) * l, 0.74 - (d > 0.7 ? 0.05 : 0), z + Math.sin(w) * l, 0.002, 0.002]], ['#8f9a4c', '#a8a458', '#76853f', '#b5ab62'][i % 4], { seg: 4, n: 2 }); }
  s.K(new THREE.CylinderGeometry(1.05, 1.12, 0.05, 30), '#8a8f48', [0, 0.745, 0.25], undefined, [1.16, 1, 0.84]); o.gras = bild(s.fertig(), null, { linie: tusche({ dicke: 0.5 }) }); o.gras.position.y = 0.5; o.add(o.gras); return o;
}

/* ---------- Steintor im Stil der Torana von Sanchi ---------- */
export function torana() {
  const t = [], q = (w, h, d, x, y, z, f = STEIN) => t.push(teil(new THREE.BoxGeometry(w, h, d), f, [x, y + h / 2, z])), rosette = (x, y, z, g) => { t.push(teil(new THREE.CylinderGeometry(g, g, 0.08, 16), G, [x, y, z], [Math.PI / 2, 0, 0])); for (let i = 0; i < 8; i++) t.push(teil(new THREE.SphereGeometry(1, 8, 5), STEIN2, [x + Math.sin(i * 0.785) * g * 0.62, y + Math.cos(i * 0.785) * g * 0.62, z + 0.04], [0, 0, -i * 0.785], [g * 0.2, g * 0.36, 0.05])); };
  q(7.0, 0.35, 1.6, 0, -0.3, 0, TIEF);
  for (const s of [-1, 1]) { q(0.9, 4.6, 0.9, s * 2.5, 0, 0); q(1.1, 0.3, 1.1, s * 2.5, 0, 0, TIEF); for (let i = 0; i < 4; i++) { q(0.68, 0.78, 0.96, s * 2.5, 0.5 + i * 0.98, 0, i % 2 ? '#a98258' : '#c4a176'); rosette(s * 2.5, 0.89 + i * 0.98, 0.5, 0.27); } q(1.15, 0.22, 1.15, s * 2.5, 4.55, 0, STEIN2); for (const a of [-1, 1]) t.push(teil(kugel(12, 8), STEIN, [s * 2.5 + a * 0.3, 4.98, 0.25], undefined, [0.3, 0.26, 0.34])); q(0.86, 3.7, 0.8, s * 2.5, 5.2, 0, STEIN); }
  // drei geschwungene Balken mit Spiralen an den Enden
  for (let i = 0; i < 3; i++) { const y = 5.5 + i * 1.28, b = 4.3 - i * 0.28; t.push(teil(rohr([[-b, y - 0.1, 0, 0.34, 0.24], [-b * 0.55, y + 0.12, 0, 0.34, 0.25], [0, y + 0.22, 0, 0.34, 0.26], [b * 0.55, y + 0.12, 0, 0.34, 0.25], [b, y - 0.1, 0, 0.34, 0.24]], { seg: 12, n: 6 }), i % 2 ? STEIN2 : STEIN)); for (const s of [-1, 1]) for (const [rr, f] of [[0.42, STEIN2], [0.27, TIEF], [0.13, G]]) t.push(teil(new THREE.TorusGeometry(rr, 0.08, 6, 20), f, [s * (b + 0.12), y - 0.04, 0.24]), teil(new THREE.CylinderGeometry(rr, rr, 0.5, 18), f, [s * (b + 0.12), y - 0.04, 0], [Math.PI / 2, 0, 0])); for (let k = -2; k <= 2; k++) rosette(k * 0.85, y + 0.2 - Math.abs(k) * 0.03, 0.32, 0.2); if (i < 2) for (let k = -1; k <= 1; k++) q(0.24, 0.8, 0.3, k * 0.95, y + 0.42, 0, TIEF); }
  for (const s of [-1, 1]) { t.push(teil(dreh([[0.3, 0], [0.34, 0.14], [0.14, 0.3], [0.2, 0.4], [0, 0.95]], 12), G, [s * 2.5, 8.9, 0])); }
  const sm = new Sammler(); sm.gruppe(lage([0, 9.35, 0], [0, 0, 0], 0.72), () => radTeile(sm, '#b98f45', G2)); t.push(...sm.t.map((g) => { g.deleteAttribute('aBone'); return g; }));
  const o = bild(verbinde(t), stein());
  const m = new THREE.ShaderMaterial({ uniforms: U, side: THREE.DoubleSide, vertexShader: 'varying vec2 vP; void main(){ vP=position.xy; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `varying vec2 vP; ${GLSL} void main(){ float r=length(vP*vec2(1.,.72)), a=atan(vP.y,vP.x); float n=texture2D(uPig,vec2(a*.318+r*.2-uZeit*.010,r*.16-uZeit*.018),-6.).r; vec3 c=mix(vec3(.35,.45,.36),vec3(.62,.66,.44),smoothstep(.44,.52,n)); c=mix(c,vec3(.95,.84,.56),.85*smoothstep(.012,.0,abs(n-.535))); c=mix(vec3(1.,.94,.74),c,smoothstep(.1,1.6,r)); gl_FragColor=vec4(papier(c),1.); }` });
  const v = new THREE.Mesh(new THREE.PlaneGeometry(4.1, 4.75), m); v.position.set(0, 2.45, 0); o.add(v); return o;
}
export function talTor() { const T = BODHI.talTor, o = torana(); o.position.set(T.x, gelaende(T.x, T.z), T.z); o.rotation.y = Math.atan2(START.x - T.x, START.z - T.z); return o; }

/* ---------- Licht ---------- */
// Rad der Lehre mit acht Speichen, Halbmesser 1
function radTeile(s, f1 = G, f2 = G2) { s.K(ring(0.86, 0.09, 8, 48), f1); s.K(ring(0.98, 0.03, 6, 48), f2); s.K(ring(0.74, 0.025, 6, 48), f2); s.K(ring(0.2, 0.05, 6, 24), f2); s.K(kugel(12, 8), ROT, [0, 0, 0], undefined, [0.13, 0.13, 0.08]); for (let i = 0; i < 8; i++) s.gruppe(lage([0, 0, 0], [0, 0, i * 0.785]), () => { s.K(dreh([[0.03, 0.18], [0.055, 0.3], [0.028, 0.42], [0.034, 0.62], [0.05, 0.8]], 8), f1); s.K(kugel(8, 6), f2, [0, 1.06, 0], undefined, [0.05, 0.08, 0.04]); s.gruppe(lage([0, 0, 0], [0, 0, 0.3927]), () => s.K(kugel(8, 6), ROT, [0, 0.86, 0.07], undefined, [0.045, 0.045, 0.03])); }); }
export function lehrrad() { const s = new Sammler(); radTeile(s); return bild(s.fertig()); }

// Kette aus zwölf Gliedern (das bedingte Entstehen): k erscheint, bruch 0..1 zerspringt
export function kette12() {
  const o = new THREE.Group(), s = new Sammler(); s.K(new THREE.TorusGeometry(0.42, 0.085, 8, 26), '#a89272', undefined, undefined, [1.45, 0.82, 1]); s.K(ring(0.42, 0.02, 5, 26), '#b59a6a', [0, 0, 0.075], undefined, [1.45, 0.82, 1]); const g = s.fertig(), R = 3.0, gl = [];
  for (let i = 0; i < 12; i++) { const b = bild(g); o.add(b); gl.push(b); }
  o.setze = (k, bruch, zeit) => { o.visible = k > 0.002 && bruch < 1; if (!o.visible) return; gl.forEach((b, i) => { const a = (i / 12) * 6.283 + zeit * 0.08, da = Math.min(1, Math.max(0, k * 2.2 - (i / 12) * 1.2)), f = Math.min(1, Math.max(0, bruch * 1.35 - 0.035 * ((i * 5) % 12))), r = R + f * 2.6 + 0.05 * Math.sin(zeit * 2 + i); b.visible = da > 0.01 && f < 1; b.position.set(Math.sin(a) * r, 2.95 + Math.cos(a) * r * 0.82 - f * f * 3.2, 1.75 + f * 1.4); b.rotation.set(f * (4 + i), (i % 2 ? 0.75 : -0.55) + f * 3, -a + f * 5); b.scale.setScalar(Math.max(0.01, da * (1 - f * f) * 0.92)); }); }; return o;
}
// Das Haus aus dem Dhammapada: Pfosten, First und Sparren aus Licht; bruch 0..1 stürzt es ein
export function lichthaus() {
  const u = { uK: { value: 0 } }, o = new THREE.Group(), m = new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, vertexShader: 'varying vec3 vN,vE; void main(){ vec4 w=modelViewMatrix*vec4(position,1.); vN=normalMatrix*normal; vE=-w.xyz; gl_Position=projectionMatrix*w; }', fragmentShader: 'varying vec3 vN,vE; uniform float uK; void main(){ float r=1.-abs(dot(normalize(vN),normalize(vE))); gl_FragColor=vec4(mix(vec3(.96,.70,.34),vec3(1.,.95,.76),smoothstep(.3,.9,r)),uK*(.62+.38*r)); }' });
  const B = [], balken = (a, b, d) => { const x = V(...a), y = V(...b), g = new THREE.BoxGeometry(d, x.distanceTo(y), d), e = new THREE.Mesh(g, m); e.position.copy(x).add(y).multiplyScalar(0.5); e.quaternion.setFromUnitVectors(V(0, 1, 0), y.clone().sub(x).normalize()); e.renderOrder = 9; o.add(e); B.push([e, e.position.clone(), e.quaternion.clone()]); };
  const b = 2.9, z0 = -0.9, z1 = 2.1, h = 3.9, f = 5.7; for (const x of [-b, b]) { for (const z of [z0, z1]) balken([x, 0, z], [x, h, z], 0.17); balken([x * 1.05, h, z0 - 0.3], [x * 1.05, h, z1 + 0.3], 0.16); for (const z of [z0, (z0 + z1) / 2, z1]) balken([x * 1.25, h - 0.35, z], [0, f, z], 0.12); } balken([0, f, z0 - 0.5], [0, f, z1 + 0.5], 0.2); for (const z of [z0, z1]) balken([-b, h, z], [b, h, z], 0.14);
  const e = new THREE.Euler(), q = new THREE.Quaternion(); o.setze = (k, bruch) => { o.visible = k > 0.002 && bruch < 1; u.uK.value = k * (1 - bruch ** 2); if (!o.visible) return; B.forEach(([g, p, w], i) => { const s = Math.min(1, Math.max(0, bruch * 1.3 - 0.03 * ((i * 7) % 10))); g.position.set(p.x * (1 + 0.55 * s), Math.max(0.1, p.y - 5 * s * s), p.z + 0.6 * s * Math.sin(i * 2)); g.quaternion.copy(w).premultiply(q.setFromEuler(e.set(s * Math.sin(i * 3) * 1.6, s * Math.cos(i * 5), s * (p.x > 0 ? -1.5 : 1.5)))); }); }; return o;
}
// Strahlenkranz des Erwachten: Mandorla in den fünf Farben und ihrer Mischung, um Kopf und Leib
export function aura() {
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uK: { value: 0 }, uS: { value: 0 }, uZeit: U.uZeit, uPig: U.uPig }, vertexShader: 'varying vec2 vP; void main(){ vP=position.xy; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `varying vec2 vP; uniform float uK,uS,uZeit; uniform sampler2D uPig;
    vec3 band(float i){ i=mod(i,6.); return i<1.?vec3(.25,.38,.56):i<2.?vec3(.91,.74,.34):i<3.?vec3(.68,.25,.18):i<4.?vec3(.96,.92,.80):i<5.?vec3(.84,.49,.24):vec3(.93,.80,.58); }
    void main(){ float g=texture2D(uPig,vP*.21).g; vec2 k=vP-vec2(0.,1.05), l=vP-vec2(0.,-.1); float rk=length(k)/(.98*max(uK,.01)), rl=length(l*vec2(1.,.92))/(1.85*max(uK,.01)), a=atan(k.y,k.x);
      vec4 c=vec4(0.); // Strahlen über allem, dann Leib, dann Kopf
      float st=.5+.5*sin(a*36.+sin(a*7.+uZeit*.35)*1.3), r=length(vP-vec2(0.,.4)); float s=uS*pow(max(0.,1.-r/7.5),1.35)*mix(.45,.95,smoothstep(.35,.65,st)); c=vec4(mix(vec3(.98,.82,.48),vec3(1.,.96,.80),smoothstep(5.,1.,r)),s*.82);
      if(rl<1.){ float i=rl*6.; vec3 b=band(floor(i)+1.); float e=min(fract(i),1.-fract(i)); b=mix(vec3(.93,.80,.48),b,smoothstep(.06,.10,e)); b*=.90+.2*g; c=vec4(b,min(1.,uK*1.2)*.93); }
      if(rk<1.){ float i=rk*6.; vec3 b=band(floor(i)+3.); float z=abs(sin(a*12.)); if(rk>.84){ b=mix(vec3(.72,.53,.24),vec3(.96,.82,.45),step(.45,z)); } else { float e=min(fract(i),1.-fract(i)); b=mix(vec3(.93,.80,.48),b,smoothstep(.06,.10,e)); } if(rk<.5) b=mix(vec3(.98,.93,.76),vec3(.93,.80,.48),smoothstep(.1,.5,rk)); b*=.90+.2*g; c=vec4(b,min(1.,uK*1.2)*.96); }
      float u=min(abs(rk-1.)*uK,step(1.,rk)*abs(rl-1.)*1.6*uK+step(rk,1.)*9.); c=mix(c,vec4(.42,.25,.14,1.),smoothstep(.03,.015,u)*min(1.,uK*1.5)); if(c.a<.004) discard; gl_FragColor=c; }` });
  const o = new THREE.Mesh(new THREE.PlaneGeometry(15, 15), m); o.renderOrder = 8; o.setze = (k, s) => { o.visible = k > 0.003 || s > 0.003; m.uniforms.uK.value = k; m.uniforms.uS.value = s; }; return o;
}
// Ein Strom von Wesen: rechts steigen sie hell auf, links sinken sie dunkel hinab
export function wesenstrom() {
  const n = 420, r = rng(41), g = new THREE.InstancedBufferGeometry(), e = new THREE.PlaneGeometry(1, 1); g.index = e.index; g.setAttribute('position', e.attributes.position); g.setAttribute('aP', new THREE.InstancedBufferAttribute(Float32Array.from({ length: n * 4 }, () => r()), 4)); g.instanceCount = n;
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uK: { value: 0 }, uZeit: U.uZeit },
    vertexShader: `attribute vec4 aP; varying vec2 vP; varying float vH,vA,vR; uniform float uK,uZeit; void main(){ float a=aP.x*6.2832+uZeit*(.20+.10*aP.y); float R=3.7+2.9*aP.z; vec3 c=vec3(cos(a)*R*1.18,3.5+sin(a)*R*.80,.4+2.4*aP.w-1.2*aP.z); vH=.5+.5*cos(a); vR=aP.y; vA=uK*smoothstep(-.1,.9,c.y)*(.6+.4*sin(uZeit*3.+aP.w*40.));
      vec2 t=normalize(vec2(-sin(a)*1.18,cos(a)*.86)); vP=position.xy*2.; float s=.22+.26*aP.w*aP.w; vec2 q=t*position.x*s*2.6+vec2(-t.y,t.x)*position.y*s; vec4 v=modelViewMatrix*vec4(c,1.); v.xy+=q; gl_Position=projectionMatrix*v; }`,
    fragmentShader: `varying vec2 vP; varying float vH,vA,vR; void main(){ float r=length(vP-vec2(.45,0.)), k=smoothstep(.36,.30,r), sch=(1.-smoothstep(.0,.9,abs(vP.y)/(.06+.34*(vP.x+1.)*.5)))*smoothstep(-1.,.4,vP.x)*step(vP.x,.5); vec3 c=mix(mix(vec3(.66,.28,.30),vec3(.40,.47,.74),step(.5,vR)),mix(vec3(.98,.82,.45),vec3(1.,.95,.80),vR),smoothstep(.3,.7,vH)); float a=max(k,sch*.55)*vA; if(a<.01) discard; gl_FragColor=vec4(mix(c,vec3(1.,.97,.86),k*.45*vH),a); }` });
  const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.renderOrder = 11; o.setze = (k) => { o.visible = k > 0.003; m.uniforms.uK.value = k; }; return o;
}
// Geschosse: fliegen von beiden Seiten an und werden vor Siddhartha zu Blüten, die zu Boden sinken. uT: Sekunden seit Beginn
export function geschosse() {
  const n = 120, r = rng(77), o = new THREE.Group(), roh = Array.from({ length: n }, (_, i) => { const s = i % 2 ? 1 : -1, x = s * (6.5 + r() * 8), z = -6 + r() * 7.5, a = s * (0.25 + r() * 1.75), R = 3.1 + r() * 1.7; return [x, 2.2 + r() * 3, z, r() * 9.2, Math.sin(a) * R * 1.1, 1.7 + Math.abs(Math.sin(a)) * 1.2 + r() * 3.1 * (0.5 + 0.5 * Math.abs(Math.sin(a))), 1.0 + Math.cos(a) * R * 0.7, r()]; });
  const at = (g) => { g.setAttribute('aV', new THREE.InstancedBufferAttribute(new Float32Array(roh.flatMap((q) => q.slice(0, 4))), 4)); g.setAttribute('aZ', new THREE.InstancedBufferAttribute(new Float32Array(roh.flatMap((q) => q.slice(4))), 4)); g.instanceCount = n; return g; }, von = (q) => { const g = new THREE.InstancedBufferGeometry(); g.index = q.index; for (const k of ['position', 'normal', 'uv', 'color']) if (q.attributes[k]) g.setAttribute(k, q.attributes[k]); return at(g); }, uT = { value: -1 };
  const s = new Sammler(); s.R([[0, 0, -0.75, 0.02, 0.02], [0, 0, 0.55, 0.02, 0.02]], '#6d4a34', { seg: 6, n: 1, seite: X }); s.R([[0, 0, 0.5, 0.03, 0.03], [0, 0, 0.58, 0.075, 0.02], [0, 0, 0.86, 0.002, 0.002]], '#d8d2c0', { seg: 6, n: 2, seite: X }); for (const a of [0, 1.57]) s.K(new THREE.BoxGeometry(0.16, 0.012, 0.24), ROT, [0, 0, -0.66], [0, 0, a]);
  const flug = 'float t=(uT-aV.w)/1.15; vec3 o1=mix(aV.xyz,aZ.xyz,clamp(t,0.,1.)); o1.y+=2.1*sin(3.1416*clamp(t,0.,1.))*(.5+aZ.w); float t2=min(t+.02,1.02); vec3 o2=mix(aV.xyz,aZ.xyz,t2); o2.y+=2.1*sin(3.1416*t2)*(.5+aZ.w);';
  const pfeil = new THREE.Mesh(von(s.fertig()), malfarbe({ uniforms: { uT }, vert: { kopf: 'attribute vec4 aV,aZ; uniform float uT;', main: `${flug} vec3 f=normalize(o2-o1), re=normalize(cross(vec3(0.,1.,0.),f)), ob=cross(f,re); mat3 B=mat3(re,ob,f); float da=step(0.,t)*step(t,1.); p=o1+B*p*da*1.15; n=B*n;` } }));
  const glut = new THREE.Mesh(von(new THREE.PlaneGeometry(1, 1)), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uT, uZeit: U.uZeit }, vertexShader: `attribute vec4 aV,aZ; uniform float uT; varying vec2 vP; varying float vK; void main(){ ${flug} vP=position.xy*2.; vK=step(0.,t)*step(t,1.)*step(.6,aZ.w); vec4 c=modelViewMatrix*vec4(o1,1.); c.xy+=position.xy*1.1*vK; gl_Position=projectionMatrix*c; }`, fragmentShader: 'varying vec2 vP; varying float vK; uniform float uZeit; void main(){ float r=length(vP)*(1.+.14*sin(atan(vP.y,vP.x)*7.+uZeit*9.)); float a=smoothstep(.62,.56,r)*.95+.4*pow(max(0.,1.-r),1.5); if(vK<.5||a<.01) discard; gl_FragColor=vec4(mix(vec3(1.,.90,.55),vec3(.84,.33,.14),smoothstep(.1,.55,r)),a); }' }));
  // Blüte aus sechs Blättern
  const b = new Sammler(); for (let i = 0; i < 6; i++) b.K(new THREE.SphereGeometry(1, 7, 4), i % 2 ? '#f1e2cf' : '#e6b3a3', [Math.cos(i * 1.047) * 0.13, Math.sin(i * 1.047) * 0.13, 0.02], [0, 0, i * 1.047], [0.12, 0.065, 0.025]); b.K(kugel(7, 5), G2, [0, 0, 0.04], undefined, [0.06, 0.06, 0.035]);
  const bluete = new THREE.Mesh(von(b.fertig()), malfarbe({ uniforms: { uT }, side: THREE.DoubleSide, vert: { kopf: 'attribute vec4 aV,aZ; uniform float uT;', main: 'float t=uT-aV.w-1.15, da=smoothstep(0.,.25,t)*smoothstep(7.5,6.,t), y=max(.06,aZ.y-.62*max(0.,t-.15)), ru=step(.07,y); float dw=t*(1.2+aZ.w)*ru+aZ.w*20., ne=mix(-1.45,0.5*sin(dw),ru); p*=da*1.05*(1.+.5*smoothstep(.3,0.,abs(t-.15))); p.xy=mat2(cos(dw),sin(dw),-sin(dw),cos(dw))*p.xy; p.yz=mat2(cos(ne),sin(ne),-sin(ne),cos(ne))*p.yz; n=vec3(0.,.5,.86); p+=vec3(aZ.x+.3*sin(dw*.8),y,aZ.z);' }, frag: { main: 'randK=0.;' } }));
  glut.renderOrder = 11; for (const m of [pfeil, glut, bluete]) { m.frustumCulled = false; o.add(m); } o.setze = (t) => { uT.value = t; o.visible = t > 0 && t < 20; }; return o;
}
// Blütenregen
export function bluetenregen() {
  const n = 260, r = rng(31), g = new THREE.InstancedBufferGeometry(), e = new THREE.CircleGeometry(0.1, 6); g.index = e.index; g.setAttribute('position', e.attributes.position); g.setAttribute('aP', new THREE.InstancedBufferAttribute(Float32Array.from({ length: n * 4 }, (_, i) => [r() * 26 - 13, r(), r() * 15 - 6, r()][i % 4]), 4)); g.instanceCount = n;
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { uZeit: U.uZeit, uK: { value: 0 } },
    vertexShader: 'attribute vec4 aP; varying float vR,vA; uniform float uZeit,uK; void main(){ float f=fract(aP.y+uZeit*(.045+.03*aP.w)); vR=aP.w; vA=smoothstep(0.,.1,f)*smoothstep(1.,.94,f)*step(fract(aP.w*7.3),uK); float w=uZeit*(1.+aP.w)+aP.y*40.; vec3 p=vec3(position.x*.7,position.y,0.); p=vec3(p.x*cos(w)-p.y*sin(w),(p.x*sin(w)+p.y*cos(w))*cos(w*.7),p.y*sin(w*.7)); gl_Position=projectionMatrix*modelViewMatrix*vec4(p+vec3(aP.x+sin(w*.6)*.5,9.5*(1.-f),aP.z),1.); }',
    fragmentShader: 'varying float vR,vA; void main(){ if(vA<.01) discard; gl_FragColor=vec4(vR<.35?vec3(.95,.90,.80):vR<.65?vec3(.90,.66,.58):vec3(.88,.68,.32),vA); }' });
  const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.renderOrder = 11; o.setze = (k) => { o.visible = k > 0.003; m.uniforms.uK.value = k; }; return o;
}
// Medaillons früherer Leben: gemalt aus echten Figuren, einmal beim Start
export class Medaillons {
  constructor(n) { this.o = new THREE.Group(); this.n = n; this.liste = []; }
  male(renderer, leben) {
    const sz = new THREE.Scene(), kam = new THREE.PerspectiveCamera(22, 1, 0.1, 60), stimm = U.uStimmung.value.clone(), duf = U.uDunst.value.clone(), auf = U.uAufl.value.clone(), str = U.uStrich.value, alt = new THREE.Color(), P = V(0, 300, 0), son = U.uSonne.value.clone(); renderer.getClearColor(alt); U.uStimmung.value.set(1.04, 1, 0.92); U.uAufl.value.set(256, 256); U.uStrich.value = 1.1; U.uSonne.value.set(-0.45, 0.55, 0.7).normalize();
    const geo = new THREE.CircleGeometry(1, 40);
    leben.forEach((mach, i) => { const [f, h, mitte, dr] = mach(); f.o.position.copy(P); f.o.rotation.y = dr; if (f.hoch) f.k.position.y = 0; sz.add(f.o); const d = h * 0.5 / Math.tan((11 * Math.PI) / 180) * 1.12; kam.position.set(0, P.y + mitte + h * 0.06, d); kam.lookAt(0, P.y + mitte, 0);
      const rt = new THREE.WebGLRenderTarget(256, 256, { samples: 4, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter }); renderer.setClearColor(['#35506a', '#8f3b2c', '#3f6257', '#b98a3e'][i % 4]); renderer.setRenderTarget(rt); renderer.clear(); renderer.render(sz, kam); sz.remove(f.o); f.o.traverse((x) => { if (x.isMesh) { x.geometry.dispose(); x.material.uniforms.uGes?.value.dispose(); x.material.dispose(); } });
      const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uB: { value: rt.texture }, uK: { value: 0 } }, vertexShader: 'varying vec2 vP; void main(){ vP=position.xy; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'varying vec2 vP; uniform sampler2D uB; uniform float uK; void main(){ float r=length(vP), a=atan(vP.y,vP.x); vec3 c=texture2D(uB,vP*.5/.80+.5).rgb; c=mix(c,vec3(.93,.80,.48),smoothstep(.77,.79,r)); c=mix(c,vec3(.55,.27,.18),smoothstep(.83,.845,r)*smoothstep(.95,.935,r)*step(.0,sin(a*24.))); c=mix(c,vec3(.30,.18,.12),smoothstep(.965,.975,r)); gl_FragColor=vec4(c,uK*smoothstep(1.,.985,r)); }' });
      const b = new THREE.Mesh(geo, m); b.renderOrder = 10; b.visible = false; this.o.add(b); this.liste.push(b); });
    renderer.setRenderTarget(null); renderer.setClearColor(alt); U.uStimmung.value.copy(stimm); U.uDunst.value.copy(duf); U.uAufl.value.copy(auf); U.uStrich.value = str; U.uSonne.value.copy(son);
  }
  // k(i): Deckkraft je Bild; sie kreisen langsam um den Sitzenden
  setze(k, zeit) { this.liste.forEach((b, i) => { const v = k(i), w = ((i / this.n + 0.1 - zeit * 0.012) % 1 + 1) % 1, a = mix(2.05, -2.05, w); b.visible = v > 0.003; if (!b.visible) return; b.material.uniforms.uK.value = v * smooth(0, 0.05, w) * smooth(1, 0.95, w); b.position.set(Math.sin(a) * 5.6, 3.0 + Math.cos(a) * 3.0, 1.1 + 0.25 * Math.sin(a * 2)); b.scale.setScalar(0.92 * (0.6 + 0.4 * v)); b.rotation.y = -Math.sin(a) * 0.25; }); }
}
