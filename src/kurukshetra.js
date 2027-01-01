// Bhagavad Gita: Krishna und Arjuna auf dem Streitwagen zwischen den beiden Heeren
import * as THREE from 'three';
import { gelaende, wegX, smooth, clamp, KURU } from './world.js';
import { stimme } from './stimme.js';
import { U, GLSL, malfarbe, bild } from './paint.js';
import { teil, verbinde, dreh, V } from './geo.js';
import { gitaWagen, DECK } from './wagen.js';
import { Heere } from './heer.js';

const GROSS = 2, GIER = 0.42; // Maßstab und Drehung des Wagens: nach Osten, leicht zum Pass gewandt
const TOR = 300;

// Das Gespräch, frei nacherzählt. wer: wer spricht; vers: Stelle in der Gita
const GESPRAECH = [
  { wer: 'arjuna', titel: 'Arjuna', vers: '1.21', text: '„Lenke meinen Wagen zwischen die beiden Heere, Krishna. Ich will sehen, wer hier zum Kampf bereitsteht.“' },
  { wer: 'arjuna', titel: 'Arjuna', vers: '1.28–30', text: '„Lehrer, Verwandte und Freunde stehen auf beiden Seiten. Meine Glieder versagen, der Bogen gleitet mir aus der Hand.“' },
  { wer: 'arjuna', titel: 'Arjuna', vers: '2.7', text: '„Ich weiß nicht mehr, was recht ist. Ich bin dein Schüler. Lehre mich.“' },
  { wer: 'krishna', titel: 'Krishna', vers: '2.20', text: '„Das Selbst wird nie geboren und stirbt nie. Es vergeht nicht, wenn der Körper vergeht.“' },
  { wer: 'krishna', titel: 'Krishna', vers: '2.47', text: '„Dein ist das Handeln, niemals seine Früchte. Handle nicht um des Lohnes willen, und flüchte dich nicht ins Nichtstun.“' },
  { wer: 'krishna', titel: 'Krishna', vers: '2.48', text: '„Bleib gleichmütig in Erfolg und Misserfolg. Dieser Gleichmut heißt Yoga.“' },
];
const DAUER = 9, PAUSE = 2.2;

// Torana am Weg: zwei Pfeiler, geschwungene Querbalken
function tor() {
  const t = [], S = '#cda77a', S2 = '#d8b88c', x0 = wegX(TOR), y = gelaende(x0, TOR);
  for (const a of [-1, 1]) {
    t.push(teil(new THREE.BoxGeometry(1.3, 1.2, 1.3), S2, [a * 4, 0.4, 0]), teil(new THREE.BoxGeometry(0.85, 6.4, 0.85), S, [a * 4, 4.1, 0]), teil(new THREE.BoxGeometry(1.15, 0.3, 1.15), S2, [a * 4, 4.6, 0]), teil(new THREE.BoxGeometry(1.2, 0.4, 1.2), S2, [a * 4, 7.1, 0]));
    t.push(teil(dreh([[0.2, 0], [0.42, 0.2], [0.36, 0.5], [0.12, 0.7], [0.2, 0.85], [0, 1.3]], 14), '#b98d3c', [a * 4, 9.55, 0]));
  }
  for (const [h, l] of [[7.55, 11.4], [9.1, 9.8]]) for (let i = 0; i < 12; i++) { const u = ((i + 0.5) / 12) * 2 - 1; t.push(teil(new THREE.BoxGeometry(l / 12 + 0.03, 0.55, 0.62), i % 2 ? S : S2, [u * l / 2, h + 0.35 * (1 - u * u), 0], [0, 0, -u * 0.12])); }
  for (let i = -3; i <= 3; i++) t.push(teil(new THREE.BoxGeometry(0.22, 1.15, 0.3), S, [i * 1.05, 8.62 , 0]));
  const o = bild(verbinde(t), malfarbe({ frag: { main: 'float a=texture2D(uPig,vW.xy*.09).g; c*=.86+.26*a;' } })); o.position.set(x0, y, TOR); o.rotation.y = -0.2; return o;
}

// Tiefstehende Sonne hinter den Heeren: warmer Schein am Himmel über dem südlichen Horizont
function glut() {
  const m = new THREE.ShaderMaterial({
    uniforms: { ...U, uStark: { value: 0 } }, transparent: true, depthWrite: false, side: THREE.BackSide,
    vertexShader: 'varying vec3 vD; void main(){ vD=position; vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.); gl_Position=p.xyww; }',
    fragmentShader: `varying vec3 vD; uniform float uStark; ${GLSL}
    void main(){ vec3 d=normalize(vD); float h=max(d.y,0.), a=atan(d.x,d.z); float n=texture2D(uPig,vec2(a*.22,h*1.5)).r, m2=texture2D(uPig,vec2(a*.6+.3,h*4.)).g;
      float sued=smoothstep(-.35,.9,d.z);
      vec3 c=mix(vec3(.95,.72,.42),vec3(.80,.58,.47),smoothstep(.02,.34,h)); c=mix(c,vec3(.58,.57,.62),smoothstep(.26,.62,h));
      // gemalte Wolkenbänder mit hellem Saum
      float w=smoothstep(.53,.60,n*.8+m2*.2)*smoothstep(.10,.2,h)*(1.-smoothstep(.42,.62,h));
      c=mix(c,vec3(.72,.50,.44),w*.55); c=mix(c,vec3(.96,.80,.58),.4*smoothstep(.016,.0,abs(n*.8+m2*.2-.535))*smoothstep(.10,.2,h)*(1.-smoothstep(.36,.55,h)));
      float so=distance(d,normalize(vec3(-.10,.232,1.))); c=mix(c,vec3(1.,.90,.66),.75*exp(-so*so*22.)); c=mix(c,vec3(1.,.95,.80),smoothstep(.034,.031,so));
      gl_FragColor=vec4(papier(c),uStark*(.25+.75*sued)*smoothstep(-.02,.0,d.y+.02)); }` });
  m.depthFunc = THREE.LessEqualDepth;
  const k = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 24), m); k.frustumCulled = false; k.renderOrder = 11; return k;
}

// Goldener Schein um Krishna, stets zum Betrachter gedreht
function schein() {
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uK: { value: 0 }, uZeit: U.uZeit },
    vertexShader: 'varying vec2 vP; void main(){ vP=position.xy; vec4 c=modelViewMatrix*vec4(0.,0.,0.,1.); c.xy+=position.xy; gl_Position=projectionMatrix*c; }',
    fragmentShader: 'varying vec2 vP; uniform float uK,uZeit; void main(){ float r=length(vP)/1.7, a=atan(vP.y,vP.x); float s=.82+.18*sin(a*18.+sin(a*5.+uZeit*.2)*1.5); gl_FragColor=vec4(1.,.86,.52,uK*pow(max(0.,1.-r),1.9)*s); }' });
  const o = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 3.4), m); o.frustumCulled = false; o.renderOrder = 12; return o;
}

const stelleWagen = (w) => { w.scale.setScalar(GROSS); w.rotation.y = GIER; w.position.set(KURU.x, gelaende(KURU.x, KURU.z), KURU.z); return w; };
// Wagen und Torpfeiler als Hindernisse
export function feldKreise() {
  const w = stelleWagen(new THREE.Object3D()), k = [-4, 4].map((a) => ({ x: wegX(TOR) + a, z: TOR, r: 0.8 }));
  for (let x = -1.2; x <= 4.8; x += 0.75) { const p = w.localToWorld(V(x, 0, 0)); k.push({ x: p.x, z: p.z, r: x < 1.9 ? 2.4 : 3.8 }); }
  return k;
}

export class Kurukshetra {
  constructor() {
    this.gruppe = new THREE.Group(); this.heere = new Heere(); this.wagen = gitaWagen(); this.glut = glut(); this.schein = schein();
    const w = stelleWagen(this.wagen);
    this.gruppe.add(tor(), this.heere.gruppe, w, this.schein, this.glut);
    this.gruppe.updateMatrixWorld(true); this.schein.position.copy(w.localToWorld(V(1.06, DECK + 1.9, 0.1)));
    this.spricht = { krishna: 0, arjuna: 0 }; this.nr = -1; this.t = 0; this.an = false; this.tafel = document.getElementById('tafel');
    this.tiefe = 0;
  }
  // zurück an den Anfang des Gesprächs
  vonVorn() { this.nr = -1; this.t = 0; this.fertig = this.rueckweg = false; }
  zeige(x) {
    if (x === this.auf) return; this.auf = x; stimme.sage(x?.text ?? null); this.tafel.classList.toggle('da', !!x); if (!x) return;
    this.tafel.classList.remove('schlicht', 'schluss'); this.tafel.querySelector('h2').textContent = x.titel; this.tafel.querySelector('p').textContent = x.text;
    if (x.vers) { const s = document.createElement('small'); s.textContent = `Bhagavad Gita ${x.vers}`; this.tafel.querySelector('p').append(s); }
  }
  // hier: Spieler ist südlich des Tals, die Tafel gehört dann dieser Szene
  schritt(dt, zeit, kam, hier) {
    const z = kam.position.z; this.gruppe.visible = z > 120 || kam.position.y > 40;
    this.tiefe = smooth(268, 372, z); this.glut.material.uniforms.uStark.value = this.tiefe * 0.94; this.glut.visible = this.tiefe > 0;
    if (z > KURU.blick + 26) this.rueckweg = true; else if (z < TOR) this.rueckweg = false; // wer vom Feld zurückkommt, braucht keine Begrüßung mehr, erst wieder nach dem Tor
    if (!this.gruppe.visible) return;
    this.heere.schritt(kam.position);
    const d = Math.hypot(kam.position.x - KURU.x, z - KURU.z), nah = hier && d < (this.an ? 48 : 34);
    if (nah && !this.an && this.fertig) this.vonVorn(); // wer zurückkehrt, hört das Gespräch wieder
    this.an = nah;
    let x = null;
    if (nah && !this.fertig) {
      { const n = Math.floor(this.t / (DAUER + PAUSE)); this.t += stimme.schritt(dt, GESPRAECH[n]?.text, DAUER, n * (DAUER + PAUSE) + DAUER + 0.6 - this.t); }
      const n = Math.floor(this.t / (DAUER + PAUSE)), im = this.t - n * (DAUER + PAUSE);
      if (n >= GESPRAECH.length) this.fertig = true; else { this.nr = n; if (im > 0.6 && im < DAUER + 0.6) x = GESPRAECH[n]; }
    } else if (hier && !nah && !this.rueckweg && z > KURU.blick - 26 && z < KURU.blick + 26) x = GRUSS;
    if (hier) this.zeige(x);
    for (const w of ['krishna', 'arjuna']) { // Wer spricht, bewegt den Kopf; der andere hört zu
      const s = (this.spricht[w] += (((x?.wer === w) ? 1 : 0) - this.spricht[w]) * (1 - Math.exp(-dt * 2))), f = this.wagen.userData[w], k = f.userData.kopf, a = w === 'arjuna' ? 1.7 : 0;
      k.rotation.x = (a ? -0.2 : 0.16) + 0.02 * Math.sin(zeit * 0.7 + a) + s * (0.045 * Math.sin(zeit * 2.3) + 0.03 * Math.sin(zeit * 3.7));
      k.rotation.y = (a ? -0.1 : 0.06) + 0.03 * Math.sin(zeit * 0.43 + a) + s * 0.05 * Math.sin(zeit * 1.3); k.rotation.z = s * 0.03 * Math.sin(zeit * 1.7);
      f.scale.y = f.scale.x * (1 + 0.004 * Math.sin(zeit * 1.5 + a));
    }
    this.schein.material.uniforms.uK.value = 0.34 + 0.05 * Math.sin(zeit * 0.8) + 0.3 * this.spricht.krishna;
  }
}
const GRUSS = { titel: 'Kurukshetra', text: 'Links die Kauravas, rechts die Pandavas. Zwischen den Heeren hält Krishna den Wagen an und spricht mit Arjuna.' };
