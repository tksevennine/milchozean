// Shiva Purana: Wie Ganesha zu seinem Elefantenkopf kam. Schauplatz ist Parvatis Palast am Fuß des Kailash.
import * as THREE from 'three';
import { KAIL, rng, smooth, clamp, mix } from './world.js';
import { stimme } from './stimme.js';
import { U } from './paint.js';
import { palast, hof, kailash, bodenOrt, SOCKEL } from './palast.js';
import { shiva, shivaSitzend, parvati, ganesha, gana, elefant } from './ganesha-figuren.js';

// Die Geschichte, frei nacherzählt. d: Dauer in Sekunden
const KAPITEL = [
  { d: 14, titel: 'Parvati formt einen Sohn', text: 'Vor dem Bad reibt Parvati sich die Kurkumapaste von der Haut. Sie formt daraus einen Knaben und schenkt ihm Leben.' },
  { d: 12, titel: 'Der Wächter', text: '„Du bist mein Sohn. Bewache meine Tür, und lass niemanden herein, wer es auch sei.“' },
  { d: 12, titel: 'Shiva kehrt heim', text: 'Lange hat Shiva im Himalaya meditiert. Nun kommt er nach Hause, und vor der Tür steht ein Knabe, den er nicht kennt.' },
  { d: 10, titel: 'An der Tür', text: '„Halt! Meine Mutter badet. Ohne ihr Wort kommt hier niemand vorbei.“ Der Knabe weicht nicht, auch nicht vor Shiva.' },
  { d: 12, titel: 'Der Streit', text: 'Aus dem Wortwechsel wird ein Kampf. Im Zorn schlägt Shiva dem Knaben mit dem Dreizack den Kopf ab.' },
  { d: 12, titel: 'Parvatis Schmerz', text: '„Er war mein Sohn! Gib ihm das Leben zurück, oder die ganze Welt soll vergehen.“' },
  { d: 11, titel: 'Shiva schickt die Ganas aus', text: '„Geht nach Norden. Bringt mir den Kopf des ersten Wesens, dem ihr begegnet.“' },
  { d: 15, titel: 'Der Elefant', text: 'Das erste Wesen ist ein Elefant mit einem einzigen Stoßzahn. Seinen Kopf tragen die Ganas zurück zum Palast.' },
  { d: 14, titel: 'Der Knabe erwacht', text: 'Shiva setzt den Elefantenkopf auf den Leib des Knaben und ruft ihn ins Leben zurück.' },
  { d: 18, titel: 'Ganesha, Herr der Ganas', text: 'Shiva nimmt ihn als Sohn an. Von nun an wird Ganesha vor jedem Anfang als Erster verehrt.' },
];
let summe = 0; for (const k of KAPITEL) { k.t = summe; summe += k.d; }
const T = KAPITEL.map((k) => k.t), ENDE = summe;
const GRUSS = { titel: 'Parvatis Palast', text: 'Am Fuß des Kailash wohnen Parvati und Shiva. Geh näher heran, dann beginnt die Geschichte von Ganesha.' };

// Verlauf aus Stützstellen [Zeit, Wert, Wert …], weich überblendet
const spur = (t, p) => { if (t <= p[0][0]) return p[0].slice(1); for (let i = 1; i < p.length; i++) if (t < p[i][0]) { const u = smooth(p[i - 1][0], p[i][0], t); return p[i].slice(1).map((v, k) => mix(p[i - 1][k + 1], v, u)); } return p.at(-1).slice(1); };
const wert = (t, ...p) => spur(t, p)[0];

// Wege: [Zeit, x, z]; Blick: [Zeit, Winkel] im Stand, 0 zum Betrachter, positiv nach rechts
const FELS = [-15.4, 0.55], R = Math.PI / 2;
const W = {
  parvati: { weg: [[T[1] + 5, 1.75, 2.7], [T[1] + 6.2, 1.9, 1.6], [T[1] + 7.6, 0, 0.2], [T[1] + 9.6, 0, -4.2], [T[5] + 1, 0, -4.2], [T[5] + 3, 0, 0.6], [T[5] + 5, 1.6, 1.1], [T[8] + 8, 1.6, 1.1], [T[9] + 1.5, 3.0, 1.9]], blick: [[T[1] + 5, -1.0], [T[1] + 6, 0], [T[5] + 1, 0], [T[5] + 5, 0.05], [T[6], -0.55], [T[8] + 9, -0.5], [T[9] + 2, -0.35]] },
  shiva: { weg: [[T[2] + 2.5, -13.2, 2.6], [T[3] - 0.5, -3.4, 2.7], [T[4] + 2.5, -3.4, 2.7], [T[4] + 4.4, -2.4, 2.6], [T[5], -2.4, 2.6], [T[5] + 2.5, -4.2, 3.0], [T[8] + 0.5, -4.2, 3.0], [T[8] + 2.5, -2.7, 1.5], [T[8] + 9, -2.7, 1.5], [T[9] + 1.5, -3.0, 1.9]], blick: [[T[4] + 6, R], [T[5] + 3, 0.9], [T[6], 0.9], [T[6] + 1.5, -0.5], [T[7], 0.3], [T[8], 1.0], [T[8] + 8, 1.0], [T[9] + 2, 0.35]] },
};
const FALL = T[4] + 5.6, AUF = T[8] + 7.2, LIEGT = [0.2, 3.35];
export const ZEIT = { T, HIEB: T[4] + 5.05, AUF }; // für die Klänge
// Ganas: Platz beim Felsen, zu Shiva, nach rechts zum Elefanten, zurück
const ELEFANT = [14.8, 0.8];
const ganaWeg = (i) => { const v = i * 0.45, a = [-18.4 - 1.2 * i, 3.4 + 0.9 * (i % 2)], b = [-7.6 + 1.7 * i, 6.7 + 0.9 * (i % 2)], c = [[10.8, 5.6], [12.5, 6.7], [17.2, 6.0], [18.8, 4.2]][i], e = [[-2.7, 8.2], [2.6, 8.4], [4.6, 7.6], [-4.8, 7.6]][i];
  const traegt = i < 2, h = traegt ? [T[8] - 0.4, (i ? 1 : -1) * 0.95 + 0.6, 7.3] : [T[8] - 0.4 + v, ...e];
  const w = [[T[2] + 4 + v, ...a], [T[3] - 0.3 + v, ...b], [T[6] + 4 + v * 0.6, ...b], [T[6] + 8.6 + v, 5 + i, 8.2], [T[7] + 1.2 + v, ...c], [T[7] + 7, ...c]];
  if (traegt) w.push([T[7] + 8, ELEFANT[0] - 3 + i * 1.9, 5.8]); w.push(h); if (traegt) w.push([T[8] + 3.2, h[1], h[2]], [T[8] + 5.2, ...e]); return w; };

// Lichtschein, stets zum Betrachter gedreht
function schein(gr, farbe) {
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.NormalBlending, uniforms: { uK: { value: 0 }, uG: { value: gr }, uF: { value: new THREE.Color(farbe) }, uZeit: U.uZeit },
    vertexShader: 'varying vec2 vP; uniform float uG; void main(){ vP=position.xy; vec4 c=modelViewMatrix*vec4(0.,0.,0.,1.); c.xy+=position.xy*uG; c.z+=1.2; gl_Position=projectionMatrix*c; }',
    fragmentShader: 'varying vec2 vP; uniform float uK,uZeit; uniform vec3 uF; void main(){ float r=length(vP), a=atan(vP.y,vP.x); float s=.8+.2*sin(a*18.+sin(a*5.+uZeit*.3)*1.5); gl_FragColor=vec4(mix(uF,vec3(1.,.97,.86),smoothstep(.45,.0,r)*min(1.,uK)),min(1.,uK*pow(max(0.,1.-r),1.7)*mix(1.,s,smoothstep(.0,.4,r)))); }' });
  const o = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m); o.frustumCulled = false; o.renderOrder = 12; o.setze = (x, y, z, k) => { o.position.set(x, y, z); m.uniforms.uK.value = k; o.visible = k > 0.003; }; return o;
}

function blueten() {
  const n = 150, r = rng(31), g = new THREE.InstancedBufferGeometry(), e = new THREE.CircleGeometry(0.11, 6); g.index = e.index; g.setAttribute('position', e.attributes.position);
  g.setAttribute('aP', new THREE.InstancedBufferAttribute(Float32Array.from({ length: n * 4 }, (_, i) => [r() * 18 - 9, r(), r() * 9 - 1, r()][i % 4]), 4)); g.instanceCount = n;
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { uZeit: U.uZeit, uK: { value: 0 } },
    vertexShader: 'attribute vec4 aP; varying float vR,vA; uniform float uZeit; void main(){ float f=fract(aP.y+uZeit*(.05+.03*aP.w)); vR=aP.w; vA=smoothstep(0.,.1,f)*smoothstep(1.,.93,f); float w=uZeit*(1.+aP.w)+aP.y*40.; vec3 p=vec3(position.x*.7,position.y,0.); p=vec3(p.x*cos(w)-p.y*sin(w),(p.x*sin(w)+p.y*cos(w))*cos(w*.7),p.y*sin(w*.7)); gl_Position=projectionMatrix*modelViewMatrix*vec4(p+vec3(aP.x+sin(w*.6)*.5,10.*(1.-f),aP.z),1.); }',
    fragmentShader: 'varying float vR,vA; uniform float uK; void main(){ gl_FragColor=vec4(vR<.4?vec3(.86,.63,.22):vR<.7?vec3(.80,.42,.34):vec3(.95,.86,.74),vA*uK); }' });
  const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.renderOrder = 11; return o;
}

const DUNKEL = new THREE.Vector3(0.6, 0.6, 0.74), ZORN = new THREE.Vector3(0.95, 0.72, 0.64), SEGEN = new THREE.Vector3(1.08, 1.02, 0.88), EINS = new THREE.Vector3(1, 1, 1);

export class GaneshaSzene {
  constructor(berg = kailash()) {
    this.gruppe = new THREE.Group(); this.ort = new THREE.Group(); this.ort.position.set(KAIL.x, KAIL.y, KAIL.z); this.ort.rotation.y = Math.PI / 2;
    this.berg = berg; this.haus = palast();
    const f = (this.f = { sitz: shivaSitzend(), shiva: shiva(), parvati: parvati(), ganesha: ganesha(), elefant: elefant(), ganas: [0, 1, 2, 3].map(gana) });
    this.alle = [f.sitz, f.shiva, f.parvati, f.ganesha, f.elefant, ...f.ganas];
    // der getragene Kopf: gleiche Form wie auf dem Elefanten
    this.last = new THREE.Group(); for (const c of f.elefant.kopf.children) { const m = new THREE.Mesh(c.geometry, c.material.clone()); Object.assign(m.material.uniforms, c.material.uniforms, { uLos: { value: 0 }, uGang: { value: 0 } }); this.last.add(m); }
    this.licht = { form: schein(2.6, '#e9b949'), schlag: schein(9, '#fff3cf'), kopf: schein(2.4, '#f3cf7a'), tier: schein(4.4, '#f3cf7a'), wach: schein(5.5, '#f6d88a'), nimbus: schein(6, '#efc566'), hals: schein(0.8, '#f3cf7a') }; this.blueten = blueten();
    this.ort.add(this.haus, hof(), ...this.alle.map((a) => a.o), this.last, ...Object.values(this.licht), this.blueten); this.gruppe.add(this.ort);
    f.sitz.o.position.set(FELS[0], 1.62, FELS[1]); f.sitz.o.rotation.y = 0.5; f.elefant.o.position.set(ELEFANT[0], 0, ELEFANT[1]); f.elefant.o.rotation.y = -0.75;
    this.tafel = document.getElementById('tafel'); this.stimmung = new THREE.Vector3(1, 1, 1); this.tiefe = 0; this.vonVorn(); this.laeuft = false; this.stelle(0, 0, 0, true);
  }
  vonVorn() { this.t = 0; this.fertig = false; this.laeuft = true; this.sprung = true; }
  springe(n) { this.vonVorn(); this.t = T[clamp(n, 0, T.length - 1)] + 0.01; }
  get kapitel() { let n = 0; for (let i = 0; i < T.length; i++) if (this.t >= T[i]) n = i; return n; }
  weiter() { if (!this.laeuft && !this.fertig) return this.vonVorn(); this.springe(this.fertig ? 0 : (this.kapitel + 1) % T.length); }
  zeige(x) { if (x === this.auf) return; this.auf = x; stimme.sage(x?.text ?? null); this.tafel.classList.toggle('da', !!x); if (!x) return; this.tafel.classList.remove('schlicht', 'schluss'); this.tafel.querySelector('h2').textContent = x.titel; this.tafel.querySelector('p').textContent = x.text; }

  // hier: der Spieler ist westlich des Tals, die Tafel gehört dann dieser Szene
  schritt(dt, zeit, kam, hier) {
    const p = kam.position; this.ort.visible = p.x < -110 || p.y > 40; this.tiefe = smooth(-240, -285, p.x) * (p.z > 200 ? 0 : 1);
    if (!this.ort.visible) return;
    const da = hier && p.x < KAIL.x + 47 && Math.abs(p.z - KAIL.z) < 30;
    if (da && !this.laeuft && !this.fertig) this.vonVorn();
    if (hier && p.x > -230 && this.fertig) { this.fertig = false; this.laeuft = false; this.t = 0; this.sprung = true; } // wer wiederkommt, sieht die Geschichte neu
    if (da && this.laeuft) { const k = KAPITEL[this.kapitel]; this.t += stimme.schritt(dt, k.text, k.d - 1.2, k.t + k.d - 0.7 - this.t); if (this.t >= ENDE) { this.t = ENDE; this.laeuft = false; this.fertig = true; } }
    if (hier) { const k = KAPITEL[this.kapitel], im = this.t - k.t; this.zeige(this.laeuft && da ? (im > 0.5 && im < k.d - 0.7 ? k : null) : !this.laeuft && !this.fertig && p.x < -262 ? GRUSS : null); }
    this.stelle(this.t, zeit, dt, this.sprung); this.sprung = false;
  }

  // Alles folgt allein aus der Zeit t der Geschichte, darum funktionieren Sprünge und Neustart
  stelle(t, zeit, dt, sofort) {
    const { sitz, shiva: s, parvati: p, ganesha: g, elefant: e, ganas } = this.f, L = this.licht, kurz = sofort ? 1 : 1 - Math.exp(-dt * 6);
    const gehe = (f, w, blick, extra = 0) => {
      const [x, z] = spur(t, w), [x2, z2] = spur(t + 0.12, w), dx = (x2 - x) / 0.12, dz = (z2 - z) / 0.12, v = Math.hypot(dx, dz), h = bodenOrt(x, z);
      f.o.position.x = x; f.o.position.z = z; f.y = f.y === undefined || sofort ? h : f.y + (h - f.y) * (1 - Math.exp(-dt * 14)); f.o.position.y = f.y + extra;
      const ziel = v > 0.35 ? Math.atan2(dx, dz) : wert(t, ...blick), ab = Math.atan2(Math.sin(ziel - f.o.rotation.y), Math.cos(ziel - f.o.rotation.y)); f.o.rotation.y += ab * kurz;
      const gang = clamp(v / 2.2); f.u.uGang.value = sofort ? gang : f.u.uGang.value + (gang - f.u.uGang.value) * (1 - Math.exp(-dt * 8)); f.u.uTakt.value = zeit * (4.2 + 1.1 * v); return v;
    };
    for (const f of this.alle) if (f.hoch) f.k.position.y = f.hoch * f.gross;
    const atem = (a) => Math.sin(zeit * 1.5 + a);

    // Shiva meditiert, steht dann auf und kommt heim
    const auf = T[2] + 1.9; sitz.o.visible = t < auf; s.o.visible = !sitz.o.visible; sitz.kopf.rotation.x = 0.12 + 0.01 * atem(0); sitz.k.scale.y = sitz.gross * (1 + 0.004 * atem(0));
    gehe(s, W.shiva.weg, W.shiva.blick);
    const hieb = wert(t, [T[4] + 1.5, 0], [T[4] + 3.8, 1], [T[4] + 4.7, 1], [T[4] + 5.1, -1], [T[4] + 7, -1], [T[4] + 9, 0]);
    const zeig = wert(t, [T[6] + 0.5, 0], [T[6] + 2, 1], [T[6] + 5.5, 1], [T[6] + 7.5, 0]), setzt = wert(t, [T[8] + 1.8, 0], [T[8] + 3.6, 1], [T[8] + 7.5, 1], [T[8] + 9.5, 0]), segen = wert(t, [T[9] + 1.5, 0], [T[9] + 3.5, 1]);
    s.rechts.rotation.x = hieb > 0 ? -1.75 * hieb : 0.45 * hieb; s.rechts.rotation.z = -0.15 * Math.max(0, hieb); s.dreizack.rotation.x = hieb > 0 ? 1.0 * hieb : -1.35 * hieb;
    s.links.rotation.x = -1.35 * zeig - 1.15 * setzt - 1.05 * segen; s.links.rotation.z = 0.75 * zeig - 0.25 * setzt - 0.2 * segen; s.links.rotation.y = -0.1 * setzt;
    s.kopf.rotation.x = 0.03 + 0.012 * atem(1) + 0.22 * setzt + 0.14 * wert(t, [T[3], 0], [T[3] + 1, 1], [T[4] + 7, 1], [T[5] + 2, 1.6], [T[6], 0]) + 0.12 * segen;

    // Parvati formt, segnet, geht baden, kommt zurück und trauert
    gehe(p, W.parvati.weg, W.parvati.blick);
    const formt = wert(t, [0, 1], [T[0] + 10, 1], [T[0] + 12, 0]), gibt = wert(t, [T[1] + 0.5, 0], [T[1] + 2, 1], [T[1] + 4, 1], [T[1] + 5, 0]), leid = wert(t, [T[5] + 4.2, 0], [T[5] + 6.5, 1], [AUF - 0.5, 1], [AUF + 2.5, 0]);
    p.k.position.y = p.hoch * p.gross - 0.78 * leid - 0.3 * formt; p.o.visible = !(t > T[1] + 9.6 && t < T[5] + 0.9);
    const kneten = formt * Math.sin(zeit * 2.6);
    p.rechts.rotation.set(-0.2 * formt - 0.75 * gibt + 0.5 * leid - 0.62 * segen + 0.13 * kneten, 0, -0.1 * formt - 0.38 * segen + 0.1 * kneten); p.links.rotation.set(-0.2 * formt + 0.35 * leid + 0.12 * segen - 0.13 * kneten, 0, 0.1 * formt + 0.1 * kneten);
    p.kopf.rotation.x = 0.05 + 0.26 * formt + 0.12 * gibt + 0.42 * leid + 0.12 * segen + 0.012 * atem(2); p.kopf.rotation.z = 0.1 * leid;

    // Der Knabe: aus Paste geformt, wacht, fällt, erwacht mit Elefantenkopf
    const form = smooth(1.5, 9.5, t), leben = smooth(9.6, 11.8, t); g.u.uForm.value = form; g.u.uLeben.value = leben;
    const liegt = t < T[7] ? smooth(FALL, FALL + 1.5, t) ** 1.4 : 1 - smooth(AUF, AUF + 2.6, t), kopfab = T[4] + 5.05;
    const gx = wert(t, [T[1] + 5.5, 0], [T[3], 0], [T[3] + 1, 0.1], [T[8], 0.1], [T[9], 0]), gz = wert(t, [T[1] + 5.5, 2.75], [T[1] + 6.5, 2.75], [FALL, 2.75], [FALL + 1.5, LIEGT[1]], [AUF, LIEGT[1]], [AUF + 2.6, 2.9]);
    // liegt quer vor der Tür auf dem Rücken: Füße links, Hals rechts
    const quer = wert(t, [T[1] + 7, 0.0], [T[2] + 7, -0.5], [T[3], -R + 0.35], [FALL, -R + 0.35], [FALL + 1.2, -R], [AUF + 0.6, -R], [AUF + 2.6, 0]), schaut = wert(t, [T[0] + 11, 0], [T[0] + 13, 0.8], [T[1] + 5, 0.8], [T[1] + 7, 0]);
    g.o.position.set(gx - 0.75 * liegt, SOCKEL + 0.24 * liegt, gz); g.o.rotation.set(0, quer + schaut, 0); g.k.rotation.x = -R * liegt; g.k.position.y = g.hoch * g.gross * (1 - liegt); g.k.position.z = -g.hoch * g.gross * liegt;
    const trotz = wert(t, [T[2] + 7, 0], [T[3], 1], [T[4] + 4.6, 1], [FALL, 0]), rueck = wert(t, [T[4] + 2, 0], [T[4] + 4.2, 1], [FALL, 1]);
    g.o.position.x += 0.35 * rueck * (1 - liegt) * (t < T[7] ? 1 : 0);
    g.rechts.rotation.set(-0.55 * trotz + 0.6 * liegt, 0, -0.15 * liegt); g.stab.rotation.set(0.55 * trotz, 0, 0.45 * trotz); g.stab.visible = t > T[1] + 2.6 && t < kopfab; g.links.rotation.set(-0.5 * trotz + 0.5 * liegt, 0, 0.2 * trotz);
    const ab = clamp((t - kopfab) / 1.6), an = smooth(T[8] + 3.6, T[8] + 4.2, t) > 0.5; g.kopf.visible = t < kopfab + 1.6; g.kopf.children.forEach((m) => { const u = m.material.uniforms; if (u.uLos === g.u.uLos) u.uLos = { value: 0 }; u.uLos.value = ab; if (m.material.side === THREE.BackSide) m.visible = ab === 0; });
    // der Kopf löst sich, sinkt und vergeht im Licht
    g.kopf.position.set(0.16 * ab, 0.47 - 0.1 * ab * ab, 0.006 + 0.12 * ab); g.kopf.rotation.set(-0.12 * trotz + 0.01 * atem(3) + (t < T[1] + 5 ? -0.24 * schaut : 0) - 0.3 * ab, 0, -0.5 * ab);
    g.ekopf.visible = an; g.ekopf.rotation.set(0.02 * atem(3), 0.05 * Math.sin(zeit * 0.5) * (1 - liegt), 0);
    const gott = smooth(T[9] + 2, T[9] + 4.5, t); g.krone.visible = g.schale.visible = g.hinten.visible = gott > 0.02; g.krone.scale.setScalar(Math.max(0.01, gott)); g.schale.scale.setScalar(Math.max(0.01, gott)); g.hinten.scale.set(0.35 + 0.65 * gott, 0.5 + 0.5 * gott, 0.6 + 0.4 * gott);
    if (gott > 0) { g.rechts.rotation.set(-1.0 * gott, 0, -0.25 * gott); }

    // Ganas
    ganas.forEach((q, i) => { q.w ||= ganaWeg(i); const v = gehe(q, q.w, [[T[6], 1.4 - i * 0.1], [T[6] + 1, -0.4 + i * 0.2], [T[7], i < 2 ? 0.9 : -0.9], [T[7] + 3, i < 2 ? 2.4 : -2.6], [T[7] + 7, i < 2 ? 2.4 : -2.6], [T[8], Math.PI], [T[8] + 8, Math.PI], [T[9] + 1, Math.PI + (i % 2 ? -0.6 : 0.6)]], Math.abs(Math.sin(zeit * 5 + i)) * 0.0);
      const traegt = i < 2 ? wert(t, [T[7] + 7.4, 0], [T[7] + 8.2, 1], [T[8] + 2.4, 1], [T[8] + 3.6, 0]) : 0, jubel = wert(t, [T[9] + 0.6, 0], [T[9] + 1.6, 1]) * (0.85 + 0.15 * Math.sin(zeit * 4 + i * 1.7)), a = -2.0 * Math.max(traegt, jubel) - 0.25 * clamp(v / 3) * Math.sin(zeit * 8 + i);
      q.rechts.rotation.set(a, 0, -0.15 * jubel); q.links.rotation.set(-2.0 * Math.max(traegt, jubel) + 0.25 * clamp(v / 3) * Math.sin(zeit * 8 + i), 0, 0.15 * jubel); q.kopf.rotation.x = -0.12 * jubel + 0.015 * atem(i); q.k.position.y += jubel * 0.12 * Math.abs(Math.sin(zeit * 4 + i * 1.7)); });

    // Elefant: senkt den Kopf und geht in Licht auf, sein Kopf bleibt und wird getragen
    const gibtHin = smooth(T[7] + 3.2, T[7] + 5, t), los = smooth(T[7] + 5, T[7] + 7.2, t); e.o.visible = los < 1; e.los(los);
    e.kopf.rotation.set(0.05 * Math.sin(zeit * 0.6) + 0.22 * gibtHin, 0.1 * Math.sin(zeit * 0.37) * (1 - gibtHin), 0); e.kopf.visible = t < T[7] + 5; e.k.scale.y = 1 + 0.004 * atem(5);
    const l = this.last, lt = t; l.visible = lt >= T[7] + 5 && !an; if (l.visible) {
      const a = [ELEFANT[0] - Math.sin(0.75) * 1.35, 2.25, ELEFANT[1] + Math.cos(0.75) * 1.35], m = [0, 1].map((i) => ganas[i].o.position), tr = [(m[0].x + m[1].x) / 2, bodenOrt((m[0].x + m[1].x) / 2, m[0].z) + 2.6, (m[0].z + m[1].z) / 2];
      const hals = g.ekopf.getWorldPosition(new THREE.Vector3()); this.ort.worldToLocal(hals);
      const u = smooth(T[7] + 5.6, T[7] + 8, t), v = smooth(T[8] + 1.2, T[8] + 3.9, t), hoch = Math.sin(v * Math.PI) * 1.0;
      l.position.set(mix(mix(a[0], tr[0], u), hals.x, v), mix(mix(a[1], tr[1], u), hals.y, v) + hoch, mix(mix(a[2], tr[2], u), hals.z, v)); l.scale.setScalar(mix(mix(1, 0.62, u), (1.12 * g.gross) / 3.9, v));
      const zq = new THREE.Quaternion().setFromEuler(new THREE.Euler(0.22 * (1 - u), mix(-0.75, 0, u), 0)); if (v > 0) { const q2 = g.o.quaternion.clone().multiply(g.k.quaternion); zq.slerp(q2, v); } l.quaternion.copy(zq);
    }

    // Türflügel: offen, solange Parvati hindurchgeht
    const offen = wert(t, [T[1] + 8.8, 1], [T[1] + 11, 0], [T[5] - 0.6, 0], [T[5] + 0.8, 1]); this.haus.userData.tuer.forEach((d, i) => (d.rotation.y = (i ? -1 : 1) * -1.75 * offen * -1));

    // Licht
    const bl = Math.max(0, 1 - Math.abs(t - kopfab) / (t < kopfab ? 0.18 : 1.1));
    L.form.setze(0, SOCKEL + 1.3, 2.75, 0.55 * smooth(0.5, 3, t) * (1 - smooth(11.5, 13.5, t)) * (0.85 + 0.15 * Math.sin(zeit * 3)) + 0.7 * smooth(9, 10.2, t) * (1 - smooth(10.4, 12.5, t)));
    L.schlag.setze(0.2, SOCKEL + 2, 3, 1.5 * bl); L.hals.setze(gx + 0.55, SOCKEL + 0.75, gz, t > kopfab && !an ? 0.6 + 0.1 * Math.sin(zeit * 2) : 0);
    L.kopf.setze(l.position.x, l.position.y + 0.3, l.position.z, l.visible ? 0.6 * smooth(T[7] + 5, T[7] + 6.4, t) : 0); L.tier.setze(ELEFANT[0], 2, ELEFANT[1], 0.95 * smooth(T[7] + 3.4, T[7] + 5.6, t) * (1 - smooth(T[7] + 6.6, T[7] + 8.6, t)));
    L.wach.setze(0.2, SOCKEL + 1.2, 3, 1.1 * smooth(T[8] + 3.4, T[8] + 5, t) * (1 - smooth(AUF + 1.4, AUF + 4, t))); L.nimbus.setze(0, SOCKEL + 2.1, 0.4, 0.5 * gott + 0.05 * gott * Math.sin(zeit)); 
    this.blueten.visible = segen > 0; this.blueten.material.uniforms.uK.value = segen; this.blueten.position.y = SOCKEL;
    const d = wert(t, [T[3] + 2, 0], [T[4] + 3, 1], [T[5], 1], [T[5] + 3, 0]), z = wert(t, [T[5] + 1, 0], [T[5] + 4, 1], [T[6], 1], [T[7], 0]);
    this.stimmung.copy(EINS).lerp(DUNKEL, d * 0.85).lerp(ZORN, z * 0.8).lerp(SEGEN, gott);
  }
}

export { schein, spur, wert, kailash };
