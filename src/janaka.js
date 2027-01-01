// Brihadaranyaka Upanishad, Buch 3: Yajnavalkya am Hof König Janakas, die tausend Kühe und das Streitgespräch.
import * as THREE from 'three';
import { JAN, smooth, clamp, mix, hofY } from './world.js';
import { stimme } from './stimme.js';
import { U, GLSL } from './paint.js';
import { teil, verbinde } from './geo.js';
import { Herde, GEHEGE } from './kuehe.js';
import { halle, hofplatz, feuer, podestY, PODEST, FEUER } from './halle.js';
import { yajnavalkya, schueler, janaka, ashvala, shakalya, gargi, gelehrter } from './gelehrte.js';

// Die Geschichte, frei nacherzählt. d: Dauer in Sekunden, vers: Stelle in der Upanishad
const KAPITEL = [
  { d: 12, vers: '3.1.1', titel: 'Janakas Opferfest', text: 'König Janaka von Videha hat die Gelehrten der Kuru und Panchala an seinen Hof geladen. Er will wissen, wer von ihnen der weiseste ist.' },
  { d: 13, vers: '3.1.1–2', titel: 'Tausend Kühe', text: 'An den Hörnern jeder Kuh hängen zehn Goldstücke. „Wer von euch Brahman am besten kennt, der treibe diese Kühe heim.“ Keiner wagt es.' },
  { d: 12, vers: '3.1.2', titel: 'Yajnavalkya', text: 'Da sagt Yajnavalkya zu seinem Schüler: „Samashravas, mein Lieber, treib sie nach Hause!“' },
  { d: 13, vers: '3.1.2', titel: 'Die Herde zieht davon', text: 'Samashravas treibt alle tausend Kühe fort. Die Gelehrten sind empört: „Wie kann er sich den Weisesten nennen?“' },
  { d: 12, vers: '3.1.2', titel: 'Ashvala', text: '„Bist du wirklich der Weiseste von uns?“ – „Vor dem Weisesten verneige ich mich. Ich wollte nur die Kühe haben.“' },
  { d: 14, vers: '3.1–3.5', titel: 'Einer nach dem anderen', text: 'Ashvala, Artabhaga, Bhujyu, Ushasta und Kahola fragen nach Tod, Atem und Selbst. Yajnavalkya antwortet, und einer nach dem anderen verstummt.' },
  { d: 14, vers: '3.6', titel: 'Gargi fragt', text: '„Worauf ist das Wasser gewebt? Und worauf der Wind, die Sterne, die Welt der Götter?“ – „Frag nicht zu weit, Gargi, sonst zerspringt dir der Kopf!“' },
  { d: 12, vers: '3.8.2', titel: 'Gargis zwei Pfeile', text: '„Wie ein Krieger mit zwei Pfeilen in der Hand, so trete ich dir mit zwei Fragen entgegen. Beantworte sie mir!“' },
  { d: 14, vers: '3.8.3–7', titel: 'Der erste Pfeil', text: '„Was über dem Himmel ist und unter der Erde, was war und was sein wird: Worauf ist das alles gewebt?“ – „Auf den Raum, Gargi.“' },
  { d: 17, vers: '3.8.7–9', titel: 'Der zweite Pfeil', text: '„Und worauf ist der Raum gewebt?“ – „Auf das Unvergängliche. Es ist weder grob noch fein, weder kurz noch lang. Auf sein Geheiß stehen Sonne und Mond an ihrem Platz.“' },
  { d: 12, vers: '3.8.12', titel: 'Gargis Urteil', text: '„Ehrwürdige, seid froh, wenn ihr mit einer Verneigung davonkommt. Keiner von euch wird ihn je besiegen.“' },
  { d: 14, vers: '3.9.26', titel: 'Shakalya', text: 'Shakalya fragt trotzdem weiter. „Das Selbst ist nicht dies, nicht das“, sagt Yajnavalkya und fragt zurück. Shakalya weiß keine Antwort, und das kostet ihn den Kopf.' },
  { d: 16, vers: '3.9.27–28', titel: 'Schweigen', text: '„Wer noch fragen will, der frage, oder fragt mich alle zusammen.“ Keiner wagt es mehr. Die Kühe sind längst über den Hügel.' },
];
let summe = 0; for (const k of KAPITEL) { k.t = summe; summe += k.d; }
const T = KAPITEL.map((k) => k.t), ENDE = summe;
const GRUSS = { titel: 'Janakas Hof in Videha', text: 'Rechts stehen tausend Kühe mit Gold an den Hörnern. Geh näher zur Halle, dann beginnt das Streitgespräch.' };

const spur = (t, p) => { if (t <= p[0][0]) return p[0].slice(1); for (let i = 1; i < p.length; i++) if (t < p[i][0]) { const u = smooth(p[i - 1][0], p[i][0], t); return p[i].slice(1).map((v, k) => mix(p[i - 1][k + 1], v, u)); } return p.at(-1).slice(1); };
const wert = (t, ...p) => spur(t, p)[0];
// 1 zwischen a und b, weich ein- und ausgeblendet
const von = (t, a, b, r = 0.8) => smooth(a, a + r, t) * (1 - smooth(b - r, b, t));

const AUFBRUCH = T[3] - 1, LUECKE = [24.6, 10]; // hier tritt der Schüler ins Gehege
// Wege [Zeit, x, z]; Blick [Zeit, Winkel], 0 zum Betrachter, positiv nach rechts
const YP = [-3.3, 5.3], FP = [3.4, 5.3];
const W = {
  yajna: { weg: [[0, ...YP]], blick: [[0, 0.5], [T[2] - 1, 0.5], [T[2], -0.75], [T[2] + 5, -0.7], [T[2] + 7, 0.7], [T[12], 1.0], [T[12] + 2, 0.35]] },
  schueler: { weg: [[0, -5.0, 6.7], [T[2] + 3.6, -5.0, 6.7], [T[2] + 5.4, -2.6, 10.6], [T[2] + 9.4, 12, 13.5], [AUFBRUCH + 1.6, ...LUECKE]], blick: [[0, 0.5], [T[2], 0.9], [T[3] - 1, 2.6]] },
  ashvala: { weg: [[0, 2.7, 0.2], [T[4] - 1.5, 2.7, 0.2], [T[4] + 1, ...FP], [T[5] + 3.2, ...FP], [T[5] + 5.6, 2.7, 0.2]], blick: [[0, -0.3], [T[4], -1.0], [T[5] + 5, -1.0], [T[5] + 7, -0.4]] },
  gargi: { weg: [[0, 10.4, -0.9], [T[6] - 2.6, 10.4, -0.9], [T[6] - 1.2, 4.3, -0.9], [T[6] + 0.6, ...FP], [T[11] - 1.6, ...FP], [T[11] + 1, 5.8, -1.8]], blick: [[0, -0.5], [T[6], -1.0], [T[10], -1.0], [T[10] + 1.2, 0.35], [T[10] + 9, 0.35], [T[11], -0.6]] },
  shakalya: { weg: [[0, 11.3, 6.9], [T[11] - 1, 11.3, 6.9], [T[11] + 1.8, FP[0] + 0.5, FP[1] + 0.5]], blick: [[0, -0.6], [T[11], -1.0]] },
};
const PFEIL = [T[8] + 4.2, T[9] + 2.6], FLUG = 1.5, LOS = T[11] + 8.6;
export const ZEIT = { T, AUFBRUCH, PFEIL, LOS }; // für die Klänge
// Wer spricht wann
const REDE = {
  janaka: [[T[1] + 3.5, T[1] + 9]], schueler: [[T[3] + 1, T[4] + 4]],
  yajna: [[T[2] + 1, T[2] + 5.5], [T[4] + 5.5, T[4] + 11], [T[5] + 3, T[5] + 13], [T[6] + 8, T[6] + 13], [T[8] + 7.5, T[8] + 13], [T[9] + 5, T[9] + 15.5], [T[11] + 4, T[11] + 9], [T[12] + 1.5, T[12] + 7]],
  ashvala: [[T[4] + 1, T[4] + 5.5], [T[5], T[5] + 2.6]], gargi: [[T[6] + 1, T[6] + 8], [T[7] + 1, T[7] + 10], [T[8] + 1, T[8] + 6], [T[9] + 0.5, T[9] + 4], [T[10] + 1.2, T[10] + 10]], shakalya: [[T[11] + 1.6, T[11] + 4.5]],
};
// Sitzplätze der Gelehrten: x, z
const PLATZ = [[-6.1, 4.7], [-8.9, 5.8], [-6.1, 1.3], [-8.9, 2.4], [6.1, 3.4], [8.9, 4.7], [6.3, 0.2], [8.9, 1.4]];

// Lichtschein, stets zum Betrachter gedreht
function schein(gr, farbe) {
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uK: { value: 0 }, uG: { value: gr }, uF: { value: new THREE.Color(farbe) }, uZeit: U.uZeit },
    vertexShader: 'varying vec2 vP; uniform float uG; void main(){ vP=position.xy; vec4 c=modelViewMatrix*vec4(0.,0.,0.,1.); c.xy+=position.xy*uG; c.z-=.8; gl_Position=projectionMatrix*c; }',
    fragmentShader: 'varying vec2 vP; uniform float uK,uZeit; uniform vec3 uF; void main(){ float r=length(vP), a=atan(vP.y,vP.x); float s=.8+.2*sin(a*18.+sin(a*5.+uZeit*.3)*1.5); gl_FragColor=vec4(mix(uF,vec3(1.,.97,.86),smoothstep(.45,.0,r)*min(1.,uK)),min(1.,uK*pow(max(0.,1.-r),1.7)*mix(1.,s,smoothstep(.0,.4,r)))); }' });
  const o = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m); o.frustumCulled = false; o.renderOrder = 12; o.setze = (x, y, z, k) => { o.position.set(x, y, z); m.uniforms.uK.value = k; o.visible = k > 0.003; }; return o;
}

// Pfeil aus Licht, Spitze nach +x
function pfeil() {
  const g = verbinde([teil(new THREE.CylinderGeometry(0.035, 0.035, 2.1, 6).rotateZ(Math.PI / 2), '#7a2f22'), teil(new THREE.ConeGeometry(0.1, 0.36, 4).rotateZ(-Math.PI / 2), '#fff3cf', [1.2, 0, 0]), ...[0, 1, 2].map((i) => teil(new THREE.BoxGeometry(0.42, 0.24, 0.015), '#e2a03a', [-0.86, 0, 0], [i * 1.047, 0, 0]))]);
  return new THREE.Mesh(g, new THREE.ShaderMaterial({ vertexShader: 'attribute vec3 color; varying vec3 vC; void main(){ vC=color; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'varying vec3 vC; void main(){ gl_FragColor=vec4(vC,1.); }' }));
}

// Der gewebte Himmel: Kette und Schuss aus Gold, dahinter Nacht mit Sternen, links die Sonne, rechts der Mond
function raum() {
  const m = new THREE.ShaderMaterial({ uniforms: { ...U, uNacht: { value: 0 }, uWeb: { value: 0 }, uLichter: { value: 0 } }, transparent: true, depthWrite: false, side: THREE.BackSide,
    vertexShader: 'varying vec3 vD; void main(){ vD=position; vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.); gl_Position=p.xyww; }',
    fragmentShader: `varying vec3 vD; uniform float uNacht,uWeb,uLichter; ${GLSL}
    float h1(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
    void main(){ vec3 d=normalize(vD); float h=d.y, a=atan(d.z,d.x); vec2 q=vec2(a,h*1.15); float n=texture2D(uPig,q*.35).r;
      vec3 c=mix(vec3(.40,.42,.54),vec3(.17,.21,.36),smoothstep(.0,.42,h+(n-.5)*.12)); float al=uNacht;
      vec2 z=q*26., i=floor(z), f=fract(z)-.5; float r=h1(i); if(r>.62){ vec2 v=f-(vec2(h1(i+3.),h1(i+7.))-.5)*.6; float g=.05+.09*h1(i+11.), w=atan(v.y,v.x), l=length(v)*(1.+.45*cos(w*4.)); c=mix(c,vec3(.96,.90,.72),smoothstep(g,g*.6,l)*(.65+.35*sin(uZeit*1.3+r*60.))); }
      // Gewebe: abwechselnd liegt der eine oder der andere Faden oben
      vec2 w=vec2(q.x+q.y*.35,q.y-q.x*.0)*15.+.09*vec2(sin(q.y*21.+uZeit*.5),sin(q.x*19.+uZeit*.4)); vec2 k=floor(w), e=abs(fract(w)-.5); float ob=mod(k.x+k.y,2.);
      float k1=smoothstep(.15,.11,e.x), s1=smoothstep(.15,.11,e.y); float wo=smoothstep(uWeb*1.25,uWeb*1.25-.25,abs(a)*.55+abs(h-.18)*.5)*step(.001,uWeb);
      vec3 gold=vec3(.88,.70,.36), rot=vec3(.72,.40,.29); vec3 fa=ob>.5?mix(rot,gold,k1):mix(gold,rot,s1); if(max(k1,s1)<.01) fa=gold; float da=max(k1,s1)*wo*.62; fa*=1.-.35*smoothstep(.07,.13,ob>.5?mix(e.y,e.x,k1):mix(e.x,e.y,s1));
      c=mix(c,fa,da/max(.001,da+al*(1.-da))); al=da+al*(1.-da);
      for(int j=0;j<2;j++){ vec2 v=q-vec2(j==0?-.34:.52,.43); float l=length(v), t=atan(v.y,v.x);
        if(j==0){ float st=.082+.026*abs(fract(t*16./6.2832+uZeit*.03)-.5)*2.; float x=smoothstep(st,st-.004,l)*uLichter; c=mix(c,vec3(.83,.55,.26),x); al=max(al,x); float y=smoothstep(.066,.062,l)*uLichter; c=mix(c,vec3(.95,.80,.45),y); c=mix(c,vec3(.55,.27,.18),smoothstep(.004,.0,abs(l-.064))*uLichter*.8); }
        else { float x=smoothstep(.068,.064,l)*uLichter; c=mix(c,vec3(.93,.91,.83),x); c=mix(c,vec3(.80,.80,.78),x*smoothstep(.5,.54,texture2D(uPig,q*2.2).g)*.6); al=max(al,x); c=mix(c,vec3(.35,.36,.45),smoothstep(.004,.0,abs(l-.066))*uLichter*.8); }
        c+=vec3(.9,.75,.45)*exp(-l*l*60.)*.22*uLichter*(j==0?1.:.6); }
      gl_FragColor=vec4(papier(c),al*smoothstep(-.02,.02,d.y+.02)); }` });
  m.depthFunc = THREE.LessEqualDepth; const k = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 28), m); k.frustumCulled = false; k.renderOrder = 11; return k;
}

const EINS = new THREE.Vector3(1, 1, 1), DUNKEL = new THREE.Vector3(0.66, 0.68, 0.86), GOLDEN = new THREE.Vector3(1.05, 1.0, 0.9);

export class JanakaSzene {
  constructor() {
    this.gruppe = new THREE.Group(); this.ort = new THREE.Group(); this.ort.position.set(JAN.x, JAN.y, JAN.z); this.ort.rotation.y = -Math.PI / 2;
    this.herde = new Herde(); this.herde.unten = JAN.y;
    const f = (this.f = { yajna: yajnavalkya(), schueler: schueler(), janaka: janaka(), ashvala: ashvala(), gargi: gargi(), shakalya: shakalya(), reihe: PLATZ.map((_, i) => gelehrter(i)) });
    this.alle = [f.yajna, f.schueler, f.janaka, f.ashvala, f.gargi, f.shakalya, ...f.reihe];
    this.pfeile = [pfeil(), pfeil()]; this.raum = raum(); this.feuer = feuer();
    this.licht = { yajna: schein(4.2, '#f3cf7a'), treff: schein(3.4, '#fff3cf'), glut: schein(2.4, '#e9a24a'), ende: schein(3.2, '#f3cf7a') };
    this.ort.add(halle(), hofplatz(), this.feuer, this.herde.gruppe, ...this.alle.map((a) => a.o), ...this.pfeile, ...Object.values(this.licht)); this.gruppe.add(this.ort, this.raum);
    f.janaka.o.position.set(0, PODEST + 0.98, -7.45); f.reihe.forEach((g, i) => { const [x, z] = PLATZ[i]; g.o.position.set(x, PODEST + 0.12, z); g.gier = x < 0 ? 0.75 : -0.75; g.o.rotation.y = g.gier; });
    this.tafel = document.getElementById('tafel'); this.stimmung = new THREE.Vector3(1, 1, 1); this.tiefe = 0; this.auge = new THREE.Vector3(); this.vorn = new THREE.Vector3();
    this.vonVorn(); this.laeuft = false; this.auge.set(2, 1.7, 25); this.vorn.set(0, 0, -1); this.stelle(0, 0, 0, true);
  }
  vonVorn() { this.t = 0; this.fertig = false; this.laeuft = true; this.sprung = true; }
  springe(n) { this.vonVorn(); this.t = T[clamp(n, 0, T.length - 1)] + 0.01; }
  get kapitel() { let n = 0; for (let i = 0; i < T.length; i++) if (this.t >= T[i]) n = i; return n; }
  weiter() { if (!this.laeuft && !this.fertig) return this.vonVorn(); this.springe(this.fertig ? 0 : (this.kapitel + 1) % T.length); }
  zeige(x) {
    if (x === this.auf) return; this.auf = x; stimme.sage(x?.text ?? null); this.tafel.classList.toggle('da', !!x); if (!x) return;
    this.tafel.classList.remove('schlicht', 'schluss'); this.tafel.querySelector('h2').textContent = x.titel; this.tafel.querySelector('p').textContent = x.text;
    if (x.vers) { const s = document.createElement('small'); s.textContent = `Brihadaranyaka Upanishad ${x.vers}`; this.tafel.querySelector('p').append(s); }
  }

  // hier: der Spieler ist östlich des Tals, die Tafel gehört dann dieser Szene
  schritt(dt, zeit, kam, hier) {
    const p = kam.position; this.ort.visible = p.x > 95 || p.y > 40; this.tiefe = smooth(215, 285, p.x) * (p.z > 200 ? 0 : 1);
    this.raum.visible = false; if (!this.ort.visible) return;
    const da = hier && p.x > JAN.x - 62 && Math.abs(p.z - JAN.z) < 30;
    if (da && !this.laeuft && !this.fertig) this.vonVorn();
    if (hier && p.x < 215 && this.fertig) { this.fertig = false; this.laeuft = false; this.t = 0; this.sprung = true; } // wer wiederkommt, sieht alles neu
    if (da && this.laeuft) { const k = KAPITEL[this.kapitel]; this.t += stimme.schritt(dt, k.text, k.d - 1.1, k.t + k.d - 0.6 - this.t); if (this.t >= ENDE) { this.t = ENDE; this.laeuft = false; this.fertig = true; } }
    if (this.fertig) this.t += dt * (this.t < ENDE + 60 ? 1 : 0); // die letzten Kühe ziehen noch über den Kamm
    if (hier) { const k = KAPITEL[this.kapitel], im = this.t - k.t; this.zeige(this.laeuft && da ? (im > 0.5 && im < k.d - 0.6 ? k : null) : !this.laeuft && !this.fertig && p.x > 225 ? GRUSS : null); }
    this.auge.set(p.z - JAN.z, p.y - JAN.y, JAN.x - p.x); kam.getWorldDirection(this.vorn); this.vorn.set(this.vorn.z, 0, -this.vorn.x).normalize();
    this.stelle(this.t, zeit, dt, this.sprung); this.sprung = false;
  }

  // Alles folgt aus der Zeit t der Geschichte, darum funktionieren Sprünge und Neustart
  stelle(t, zeit, dt, sofort) {
    const { yajna, schueler: sam, janaka: jan, ashvala: ash, gargi: gar, shakalya: sha, reihe } = this.f, L = this.licht, kurz = sofort ? 1 : 1 - Math.exp(-dt * 6);
    const rede = (wer) => { let s = 0; for (const [a, b] of REDE[wer]) s = Math.max(s, von(t, a, b)); return s; }, atem = (a) => Math.sin(zeit * 1.5 + a);
    const setze = (f, x, z, v, dx, dz, blick, h) => {
      f.o.position.x = x; f.o.position.z = z; f.y = f.y === undefined || sofort ? h : f.y + (h - f.y) * (1 - Math.exp(-dt * 14)); f.o.position.y = f.y;
      const ziel = v > 0.35 ? Math.atan2(dx, dz) : blick, ab = Math.atan2(Math.sin(ziel - f.o.rotation.y), Math.cos(ziel - f.o.rotation.y)); f.o.rotation.y += ab * kurz;
      const gang = clamp(v / 2.4); f.u.uGang.value = sofort ? gang : f.u.uGang.value + (gang - f.u.uGang.value) * (1 - Math.exp(-dt * 8)); f.u.uTakt.value = zeit * (4 + 0.9 * Math.min(v, 5));
    };
    const gehe = (f, w) => { const [x, z] = spur(t, w.weg), [x2, z2] = spur(t + 0.12, w.weg), dx = (x2 - x) / 0.12, dz = (z2 - z) / 0.12; setze(f, x, z, Math.hypot(dx, dz), dx, dz, wert(t, ...w.blick), x > 15 ? hofY(x, z) - JAN.y : podestY(x, z)); };
    // Sprechen: Unterarm hebt sich im Takt der Rede, der Kopf geht mit
    const sprich = (f, s, hoch = 0.75, phase = 0) => { f.rechts.rotation.x = -s * (hoch + 0.13 * Math.sin(zeit * 2.1 + phase) + 0.07 * Math.sin(zeit * 3.7 + phase)); f.rechts.rotation.z = -0.12 * s; f.rechts.rotation.y = 0.18 * s * Math.sin(zeit * 1.3 + phase);
      f.kopf.rotation.x = 0.02 + 0.012 * atem(phase) + s * 0.05 * Math.sin(zeit * 2.3 + phase); f.kopf.rotation.y = 0.05 * Math.sin(zeit * 0.43 + phase) + s * 0.06 * Math.sin(zeit * 1.4 + phase); f.kopf.rotation.z = s * 0.03 * Math.sin(zeit * 1.7 + phase); };
    for (const f of this.alle) if (f.hoch) f.k.position.y = f.hoch * f.gross;

    // Yajnavalkya
    const ry = rede('yajna'), verneigt = von(t, T[4] + 6.5, T[4] + 9.5, 0.9); gehe(yajna, W.yajna); sprich(yajna, ry, 0.42); yajna.k.rotation.x = 0.26 * verneigt; yajna.kopf.rotation.x += 0.2 * verneigt; yajna.links.rotation.x = -0.25 * ry;
    // Samashravas geht los, treibt die Herde und zieht hinter ihr über den Hügel
    const seit = t - AUFBRUCH, kopfn = Math.max(0, seit) / 0.1 * smooth(-1, 5, seit), hin = this.herde.hinten(kopfn), [tx, tz] = GEHEGE.tor, rd = Math.hypot(LUECKE[0] - tx, LUECKE[1] - tz), folgt = hin + 5 < rd && seit > 3;
    sam.o.visible = true; sam.stabHoch = rede('schueler');
    if (!folgt) gehe(sam, W.schueler);
    else {
      const ortVon = (h) => { const d = h + 5; if (d > 9) { const e = Math.min(d, rd); return [tx + ((LUECKE[0] - tx) / rd) * e, tz + ((LUECKE[1] - tz) / rd) * e]; } const s = clamp((9 - d) / this.herde.lang) * 400, a = Math.min(399, Math.floor(s)), p = this.herde.punkte[a], p2 = this.herde.punkte[a + 1], g = Math.max(0, d) / 9; return [mix(mix(p.x, p2.x, s - a), tx + ((LUECKE[0] - tx) / rd) * d, g * 0), mix(p.z, p2.z, s - a) + 6 * g]; };
      const [x, z] = ortVon(hin), [x2, z2] = ortVon(this.herde.hinten(kopfn + 5)), dx = (x2 - x) / 0.5, dz = (z2 - z) / 0.5; sam.o.visible = hin > -this.herde.lang + 8; setze(sam, x, z, Math.hypot(dx, dz), dx, dz, 2.6, hofY(x, z) - JAN.y);
    }
    const treibt = seit > 0 ? 1 : 0, wink = treibt * (0.75 + 0.25 * Math.sin(zeit * 3.2)); sam.rechts.rotation.x = -1.15 * wink; sam.stab.rotation.x = 0.75 * wink; sam.links.rotation.x = -1.7 * treibt * (0.6 + 0.4 * Math.sin(zeit * 2.6 + 1)); sam.kopf.rotation.x = 0.02 * atem(3); sam.k.rotation.x = 0.22 * von(t, T[2] + 2.6, T[2] + 4.2, 0.6);
    this.herde.schritt(seit, dt, this.auge, this.vorn, sofort);

    // Janaka: fragt, zeigt auf die Herde, hört zu
    const rj = rede('janaka'); sprich(jan, rj, 0.8, 2); jan.rechts.rotation.z = -0.5 * rj; jan.kopf.rotation.y = 0.35 * von(t, T[1] + 1.5, T[1] + 6) + 0.3 * von(t, T[3], T[4], 1.5) + 0.12 * Math.sin(zeit * 0.31); jan.k.scale.y = jan.gross * (1 + 0.004 * atem(2));
    // Ashvala, Gargi, Shakalya
    gehe(ash, W.ashvala); sprich(ash, Math.max(rede('ashvala'), 0.8 * von(t, T[3] + 2, T[4] - 1)), 0.5, 1);
    const rg = rede('gargi'), dank = von(t, T[10] - 1.5, T[10] + 0.9, 0.8); gehe(gar, W.gargi); sprich(gar, rg, 0.55, 4); gar.links.rotation.x = -0.35 * rg; gar.k.rotation.x = 0.16 * dank; gar.kopf.rotation.x += 0.16 * dank;
    const weg = smooth(LOS, LOS + 3, t); gehe(sha, W.shakalya); sprich(sha, rede('shakalya'), 0.5, 5); sha.kopf.rotation.x += 0.4 * smooth(T[11] + 7, T[11] + 8.4, t); sha.los(weg); sha.o.visible = weg < 1;
    // die sitzende Reihe: ratlos, empört, fragt der Reihe nach, verneigt sich zum Schluss
    const FRAGT = [6, 4, 2, 0]; // Artabhaga, Bhujyu, Ushasta, Kahola
    reihe.forEach((g, i) => {
      const empoert = von(t, T[3] + 1.5 + (i % 3) * 0.5, T[4] - 0.5 - (i % 2) * 0.6), n = FRAGT.indexOf(i), fragt = n < 0 ? 0 : von(t, T[5] + 2.6 + n * 2.6, T[5] + 5 + n * 2.6, 0.6), still = Math.max(von(t, T[1] + 8.5, T[2] + 1.5, 1), smooth(T[10] + 4 + (i % 4) * 0.5, T[10] + 6.5 + (i % 4) * 0.5, t) * (1 - 0.6 * von(t, T[11], T[12]))), s = Math.max(empoert * (0.75 + 0.25 * Math.sin(zeit * 3 + i * 2)), fragt);
      sprich(g, s, 1.15, i * 1.3); g.kopf.rotation.x += 0.34 * still; g.k.rotation.x = 0.16 * smooth(T[10] + 4, T[10] + 7, t) - 0.03 * s; g.k.scale.y = g.gross * (1 + 0.005 * atem(i));
      // Blick zur Herde, solange sie aufbricht, sonst zu den Redenden
      const zurHerde = von(t, T[1] + 1.5, T[1] + 6 + (i % 3) * 0.6, 1) + von(t, T[2] + 8, T[3] + 2 + (i % 4) * 0.7, 1.2); g.kopf.rotation.y += clamp(zurHerde) * (i < 4 ? 0.35 : 0.8);
    });

    // Gargis Pfeile: schweben neben ihr, dann fliegt einer nach dem anderen
    const hand = [FP[0] - 1.2, PODEST + 3.7, FP[1] + 1.4], ziel = [YP[0] + 0.7, PODEST + 2.6, YP[1] + 0.2]; let treff = 0;
    this.pfeile.forEach((p, i) => {
      const da = smooth(T[7] + 3.2 + i * 1.1, T[7] + 4.4 + i * 1.1, t), u = clamp((t - PFEIL[i]) / FLUG), v = u * u * (3 - 2 * u); p.visible = da > 0.01 && u < 1; p.scale.setScalar(Math.max(0.01, 1.7 * da));
      const y = hand[1] + i * 0.5 + 0.06 * Math.sin(zeit * 1.8 + i * 2); p.position.set(mix(hand[0] + 0.1 * i, ziel[0], v), mix(y, ziel[1], v) + 1.5 * Math.sin(v * Math.PI), mix(hand[2], ziel[2], v)); p.rotation.z = Math.PI - (v > 0 ? 0.62 * Math.cos(v * Math.PI) : 0.62 * smooth(PFEIL[i] - 1, PFEIL[i], t));
      const q = t - PFEIL[i] - FLUG; if (q > -0.12) treff = Math.max(treff, q < 0 ? 1 + q / 0.12 : Math.exp(-q * 1.7));
    });
    L.treff.setze(...ziel, treff > 0.01 ? 1.2 * treff : 0);

    // Himmel: erst Fäden, dann der gewebte Raum, dann Nacht mit Sonne und Mond
    const nacht = Math.max(0.75 * wert(t, [PFEIL[0] + FLUG, 0], [PFEIL[0] + FLUG + 3, 1]), wert(t, [PFEIL[1] + FLUG, 0], [PFEIL[1] + FLUG + 2.5, 1])) * (1 - smooth(T[10] - 0.5, T[10] + 4, t)), web = Math.max(0.42 * von(t, T[6] + 2, T[6] + 11, 2.5), wert(t, [PFEIL[0] + FLUG, 0], [PFEIL[0] + FLUG + 4, 1], [PFEIL[1] + FLUG, 1], [PFEIL[1] + FLUG + 3, 0]));
    const u = this.raum.material.uniforms; u.uNacht.value = nacht; u.uWeb.value = web; u.uLichter.value = von(t, PFEIL[1] + FLUG + 1, T[10] + 3, 2.2); this.raum.visible = this.tiefe > 0.5 && nacht + web > 0.002;
    const klar = Math.max(nacht, 0.8 * smooth(T[12], T[12] + 4, t)); L.yajna.setze(YP[0], PODEST + 2.2, YP[1], 0.62 * klar + 0.04 * klar * Math.sin(zeit)); L.ende.setze(FP[0] + 0.5, PODEST + 2, FP[1] + 0.5, 0.95 * von(t, LOS - 0.6, LOS + 3.8, 1.4));
    this.feuer.material.uniforms.uK.value = 0.8 + 0.2 * Math.sin(zeit * 1.1) + 0.5 * treff; L.glut.setze(FEUER[0], PODEST + 1, FEUER[1], 0.28 + 0.05 * Math.sin(zeit * 7) + 0.3 * nacht);
    this.stimmung.copy(EINS).lerp(DUNKEL, nacht).lerp(GOLDEN, smooth(T[12], T[12] + 5, t));
  }
}
